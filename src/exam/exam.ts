// Prüfungsmodus: Zusammenstellung, Speicherung und Bewertung einer Probeklausur.
// Alle Aufgaben stammen aus den Übungspools; bewertet wird mit denselben Prüfern.

import { calcKinds, calcTask, calcTasks, fieldRight, VARIANTS, type CalcTask } from '../content/calc';
import { mcQuestions, type Chapter, type McQuestion } from '../content/mcQuestions';
import { topicById } from '../content/topics';

export type ExamItem =
  | { kind: 'mc'; id: string; chapter: Chapter; points: number; q: McQuestion }
  /** Richtig/Falsch-Tabelle aus den Aussagen einer Mehrfachauswahl */
  | { kind: 'tf'; id: string; chapter: Chapter; points: number; q: McQuestion }
  | { kind: 'calc'; id: string; chapter: Chapter; points: number; task: CalcTask };

export type Answer = number[] | { tf: (boolean | null)[] } | { fields: string[] };

export interface ExamConfig {
  /** 'online': wie der Online-Test, eine Frage pro Seite */
  format?: 'online';
  /** Online-Test: Fragen nach Kapiteln oder gemischt */
  order?: 'chapter' | 'mixed';
  /** Automatisch bewertete Fallfragen als Teil der Probeklausur aufnehmen. */
  includeCases?: boolean;
  /** zuletzt benutzte Aufgaben (älteste zuerst), damit sie nicht ständig wiederkommen */
  avoid?: string[];
  chapters: Chapter[];
  minutes: number;
  seed: number;
}

export interface ExamState extends ExamConfig {
  startedAt: number;
  answers: Record<string, Answer>;
  submittedAt?: number;
}

/** Fragen je Kapitel im Online-Test (zusammen 41 mit Rechen- und Tabellenaufgaben) */
const WEIGHT: Record<string, number> = { '01': 6, '02': 8, '03': 7, '04': 7, '05': 2, '06': 3, '07': 3, '08': 5, '09': 1, '10': 1, '11': 4 };

/* ---------------- Zufall mit Seed (gleiche Klausur nach Reload) ---------------- */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(list: T[], n: number, r: () => number): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.max(0, Math.min(n, copy.length)));
}

/** Wie pick, bevorzugt aber Einträge, die nicht oder am längsten nicht vorkamen. */
function fresh<T>(list: T[], n: number, r: () => number, key: (t: T) => string, seen: string[]): T[] {
  return pick(list, list.length, r)
    .map((t, i) => ({ t, i, k: seen.lastIndexOf(key(t)) }))
    .sort((a, b) => a.k - b.k || a.i - b.i)
    .map((x) => x.t)
    .slice(0, Math.max(0, Math.min(n, list.length)));
}

/** Mischt Antwortpositionen und passt die Indizes der richtigen Antworten an. */
function shuffleAnswers(q: McQuestion, r: () => number): McQuestion {
  const order = pick(q.options.map((_, i) => i), q.options.length, r);
  const newIndex = new Map(order.map((oldIndex, i) => [oldIndex, i]));
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    correct: q.correct.map((i) => newIndex.get(i)!).sort((a, b) => a - b),
    optionFeedback: q.optionFeedback ? order.map((i) => q.optionFeedback![i]) : undefined,
  };
}

/* ---------------- Zusammenstellung ---------------- */

export const tableCandidates = mcQuestions.filter((q) => q.multi && q.options.length >= 4 && !q.examStyle);

const mcItem = (q: McQuestion, points = q.multi ? 2 : 1): ExamItem => ({ kind: 'mc', id: `mc:${q.id}`, chapter: q.chapter, points, q });
const tfItem = (q: McQuestion): ExamItem => ({ kind: 'tf', id: `tf:${q.id}`, chapter: q.chapter, points: 2, q });
const calcItem = (task: CalcTask): ExamItem => ({
  kind: 'calc',
  id: `calc:${task.id}`,
  chapter: topicById(task.topicId)!.chapter,
  points: task.fields.length,
  task,
});

export function buildExam(cfg: ExamConfig): ExamItem[] {
  const r = rng(cfg.seed);
  const online = cfg.format === 'online';
  const f = online ? (cfg.minutes || 45) / 45 : (cfg.minutes || 60) / 60;
  const n = (base: number) => Math.max(1, Math.round(base * f));
  const seen = cfg.avoid ?? [];
  const has = (c: Chapter) => cfg.chapters.includes(c);
  const chapterOfKind = (topicId: string) => topicById(topicId)!.chapter;

  // Rechenaufgaben: je Art höchstens eine
  const kinds = pick(calcKinds.filter((k) => has(chapterOfKind(k.topicId))), n(online ? 5 : 6), r);
  const calc = kinds.map((k) => {
    const variants = Array.from({ length: VARIANTS }, (_, i) => calcTask(k, i + 1));
    return calcItem(fresh(variants, 1, r, (t) => `calc:${t.id}`, seen)[0]);
  });
  const tables = fresh(tableCandidates.filter((q) => has(q.chapter)), n(online ? 5 : 4), r, (q) => `mc:${q.id}`, seen);
  const used = new Set(tables.map((q) => q.id));
  const cases = cfg.includeCases
    ? fresh(mcQuestions.filter((q) => q.examStyle && has(q.chapter)), n(4), r, (q) => `mc:${q.id}`, seen)
    : [];
  cases.forEach((q) => used.add(q.id));

  // Wissensfragen reihum nach Gewicht der Kapitel
  const total = Math.max(1, n(online ? 41 : 25) - (online ? calc.length + tables.length : 0) - cases.length);
  const queues = cfg.chapters.map((c) => ({
    c,
    quota: (WEIGHT[c] ?? 1) - tables.filter((q) => q.chapter === c).length - calc.filter((i) => i.chapter === c).length,
    list: fresh(mcQuestions.filter((q) => q.chapter === c && !q.examStyle && !used.has(q.id)), 999, r, (q) => `mc:${q.id}`, seen),
  }));
  const chosen: McQuestion[] = [];
  while (chosen.length < total && queues.some((q) => q.list.length)) {
    // zuerst die Kapitel, denen noch am meisten fehlt
    const next = [...queues].filter((q) => q.list.length).sort((a, b) => b.quota - a.quota)[0];
    next.quota -= 1;
    chosen.push(next.list.shift()!);
  }

  const items = [
    ...chosen.map((q) => mcItem(shuffleAnswers(q, r), online ? 2 : undefined)),
    ...cases.map((q) => mcItem(shuffleAnswers(q, r), online ? 2 : undefined)),
    ...tables.map((q) => tfItem(shuffleAnswers(q, r))),
    ...calc,
  ];
  const mixed = pick(items, items.length, r);
  return online && cfg.order === 'chapter' ? mixed.sort((a, b) => a.chapter.localeCompare(b.chapter)) : mixed;
}

/* ---------------- Zufallsmodus: alle Aufgaben, alle Schwierigkeitsgrade ---------------- */

export type Level = 1 | 2 | 3;
export const LEVEL_NAME: Record<Level, string> = { 1: 'Leicht', 2: 'Mittel', 3: 'Schwer' };

/** Alle Aufgaben und Fragen als Prüfungsaufgaben (gleiche Prüfer wie in der Probeklausur). */
export function buildPool(): ExamItem[] {
  return [...mcQuestions.map((q) => mcItem(q)), ...tableCandidates.map(tfItem), ...calcTasks.map(calcItem)];
}

export function difficultyOf(item: ExamItem): Level {
  switch (item.kind) {
    case 'mc':
      return item.q.multi ? 2 : 1;
    case 'tf':
      return 2;
    case 'calc':
      return item.task.level;
  }
}

export interface RandomOptions {
  levels: Level[];
  /** Rechenaufgaben einbeziehen */
  calculations: boolean;
}

/**
 * Nächste Zufallsaufgabe: erst eine Aufgabenart gleichverteilt, dann ein Schwierigkeitsgrad,
 * dann eine Aufgabe, die nicht zu den zuletzt gezeigten gehört.
 */
export function pickRandom(pool: ExamItem[], opts: RandomOptions, history: string[], rnd: () => number = Math.random): ExamItem | null {
  const ok = pool.filter((i) => opts.levels.includes(difficultyOf(i)) && (opts.calculations || i.kind !== 'calc'));
  if (!ok.length) return null;
  const kinds = [...new Set(ok.map((i) => i.kind))];
  const lastKind = pool.find((i) => i.id === history[history.length - 1])?.kind;
  const kindChoices = kinds.length > 1 ? kinds.filter((k) => k !== lastKind) : kinds;
  const kind = kindChoices[Math.floor(rnd() * kindChoices.length)];
  const ofKind = ok.filter((i) => i.kind === kind);
  const levels = [...new Set(ofKind.map(difficultyOf))];
  const level = levels[Math.floor(rnd() * levels.length)];
  const ofLevel = ofKind.filter((i) => difficultyOf(i) === level);
  const recent = new Set(history.slice(-Math.floor(ok.length / 2)));
  const unseen = ofLevel.filter((i) => !recent.has(i.id));
  const from = unseen.length ? unseen : ofLevel;
  return from[Math.floor(rnd() * from.length)];
}

/* ---------------- Bewertung ---------------- */

const half = (x: number) => Math.round(x * 2) / 2;

export interface ItemResult {
  points: number;
  max: number;
}

export function gradeItem(item: ExamItem, answer: Answer | undefined): ItemResult {
  const max = item.points;
  switch (item.kind) {
    case 'mc': {
      const a = Array.isArray(answer) ? answer : [];
      const wrong = item.q.correct.filter((c) => !a.includes(c)).length + a.filter((c) => !item.q.correct.includes(c)).length;
      return { max, points: wrong === 0 ? max : item.q.multi && wrong === 1 ? 1 : 0 };
    }
    case 'tf': {
      const a = (answer as { tf?: (boolean | null)[] } | undefined)?.tf ?? [];
      const right = item.q.options.filter((_, i) => a[i] === item.q.correct.includes(i)).length;
      return { max, points: half((max * right) / item.q.options.length) };
    }
    case 'calc': {
      const a = (answer as { fields?: string[] } | undefined)?.fields ?? [];
      return { max, points: item.task.fields.filter((f, i) => fieldRight(f, a[i])).length };
    }
  }
}

/** Notenorientierung (nicht die offizielle Bewertung) */
export function gradeEstimate(percent: number): string {
  const table: [number, string][] = [
    [95, '1,0'],
    [90, '1,3'],
    [85, '1,7'],
    [80, '2,0'],
    [75, '2,3'],
    [70, '2,7'],
    [65, '3,0'],
    [60, '3,3'],
    [55, '3,7'],
    [50, '4,0'],
  ];
  return table.find(([p]) => percent >= p)?.[1] ?? '5,0';
}

/* ---------------- Speicherung ---------------- */

const KEY = 'ktn:exam';
export function loadExam(): ExamState | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ExamState) : null;
  } catch {
    return null;
  }
}
export function saveExam(s: ExamState | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {
    /* ignorieren */
  }
}
