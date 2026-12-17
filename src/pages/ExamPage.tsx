import { archiveExam, loadArchive } from '../examArchive';
import { PastExams } from '../components/PastExams';
import { aiPrompt } from '../aiPrompt';
import { AiPrompt } from '../components/AiPrompt';
import { ErrorReportButton } from '../components/ErrorReportButton';
import { useEffect, useMemo, useState } from 'react';
import { CHAPTER_NAME, FULL_EXAM_CHAPTERS, type Chapter } from '../content/mcQuestions';
import { buildExam, gradeEstimate, gradeItem, loadExam, saveExam, type Answer, type ExamItem, type ExamState, type ItemResult } from '../exam/exam';
import { topicById } from '../content/topics';
import { track } from '../analytics';
import { markDone, recordExam, type ExamAttempt, type ExamMistakeResult } from '../progress';
import { reportScore } from '../scorm';
import { CalcInput, CalcSolution, McInput, McReview, TfInput, TfReview } from './Items';

const SEEN_KEY = 'ktn:exam-seen';
const loadSeen = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
};
const saveSeen = (l: string[]) => {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set(l.reverse())].reverse().slice(-400)));
  } catch {
    /* ignorieren */
  }
};

export const topicOfExamItem = (item: ExamItem): string => (item.kind === 'calc' ? item.task.topicId : item.q.topicId);
const seenId = (i: ExamItem) => (i.kind === 'tf' ? `mc:${i.q.id}` : i.id);

const btn = 'rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast disabled:opacity-50';
const btnGhost = 'rounded-lg border border-line bg-surface px-4 py-2 font-semibold';
const allChapters = () => FULL_EXAM_CHAPTERS;

/* ======================= Start ======================= */

function Setup({ onStart }: { onStart: (s: ExamState) => void }) {
  const [format, setFormat] = useState<'klausur' | 'online'>('klausur');
  const [chapters, setChapters] = useState<Chapter[]>(allChapters);
  const [minutes, setMinutes] = useState(60);
  const [order, setOrder] = useState<'chapter' | 'mixed'>('mixed');
  const [includeCases, setIncludeCases] = useState(true);
  const online = format === 'online';
  return (
    <section className="rounded-card border border-line bg-surface p-5">
      <h2 className="text-lg font-bold">Probeklausur zusammenstellen</h2>
      <fieldset className="mt-4">
        <legend className="font-semibold">Format</legend>
        <label className="mt-2 flex items-start gap-2">
          <input type="radio" className="mt-1" name="fmt" checked={!online} onChange={() => (setFormat('klausur'), setMinutes(60))} />
          <span>
            Probeklausur
            <span className="block text-sm text-muted">Alle Aufgabentypen, auch Rechnen und Ausgaben lesen, alle Aufgaben auf einer Seite.</span>
          </span>
        </label>
        <label className="mt-2 flex items-start gap-2">
          <input type="radio" className="mt-1" name="fmt" checked={online} onChange={() => (setFormat('online'), setMinutes(45))} />
          <span>
            Online-Test (41 Fragen)
            <span className="block text-sm text-muted">
              Wie die Prüfung: 45 Minuten, eine Frage pro Seite, mit Zurück und Weiter. Auswahlfragen, Richtig/Falsch-Tabellen und kurze Rechenaufgaben.
            </span>
          </span>
        </label>
      </fieldset>
      {online && (
        <fieldset className="mt-4">
          <legend className="font-semibold">Fragenreihenfolge</legend>
          <label className="mt-2 flex items-start gap-2">
            <input type="radio" className="mt-1" name="order" checked={order === 'mixed'} onChange={() => setOrder('mixed')} />
            <span>
              Komplett gemischt
              <span className="block text-sm text-muted">Fragen aus allen Kapiteln in zufälliger Reihenfolge.</span>
            </span>
          </label>
          <label className="mt-2 flex items-start gap-2">
            <input type="radio" className="mt-1" name="order" checked={order === 'chapter'} onChange={() => setOrder('chapter')} />
            <span>
              Nach Kapiteln
              <span className="block text-sm text-muted">Kapitel bleiben der Reihenfolge des Skripts nach sortiert.</span>
            </span>
          </label>
        </fieldset>
      )}
      {!online && (
        <fieldset className="mt-4">
          <legend className="font-semibold">Kapitel</legend>
          <div className="mt-2 grid gap-1 sm:grid-cols-2">
            {allChapters().map((c) => (
              <label key={c} className="flex items-center gap-2">
                <input type="checkbox" checked={chapters.includes(c)} onChange={(e) => setChapters(e.target.checked ? [...chapters, c].sort() : chapters.filter((x) => x !== c))} />
                {c} {CHAPTER_NAME[c]}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <label className="mt-4 flex items-start gap-2">
        <input type="checkbox" className="mt-1" checked={includeCases} onChange={(e) => setIncludeCases(e.target.checked)} />
        <span>
          Fallfragen in die Probeklausur aufnehmen
          <span className="block text-sm text-muted">Zusätzliche praxisnahe Multiple-Choice-Fragen. Automatische Bewertung; Lösungen und Erklärungen erscheinen erst nach der Abgabe.</span>
        </span>
      </label>
      <label className="mt-4 block">
        <span className="font-semibold">Bearbeitungszeit</span>
        <select className="mt-1 block rounded-lg border border-line bg-surface px-3 py-2" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
          {online && <option value={30}>30 Minuten (knapp)</option>}
          {online && <option value={45}>45 Minuten (wie in der Prüfung)</option>}
          {online && <option value={60}>60 Minuten (mit Reserve)</option>}
          {!online && <option value={30}>30 Minuten (kurz)</option>}
          {!online && <option value={60}>60 Minuten</option>}
          {!online && <option value={90}>90 Minuten (lang)</option>}
          <option value={0}>Ohne Zeitlimit (zählt nicht für die Prüfungsreife)</option>
        </select>
      </label>
      <p className="mt-4 text-sm text-muted">
        Während der Klausur gibt es keine Rückmeldung. Die Antworten werden lokal in deinem Browser zwischengespeichert, ein Neuladen der
        Seite ist also unkritisch. Die Notenangabe am Ende ist nur eine Orientierung.
      </p>
      <button
        className={`${btn} mt-4`}
        disabled={!online && chapters.length === 0}
        onClick={() =>
          onStart({
            ...(online ? { format: 'online' as const, order } : {}),
            includeCases,
            avoid: loadSeen(),
            chapters: online ? allChapters() : chapters,
            minutes,
            seed: Math.floor(Math.random() * 2 ** 31),
            startedAt: Date.now(),
            answers: {},
          })
        }
      >
        Probeklausur starten
      </button>
    </section>
  );
}

/* ======================= Aufgaben ======================= */

export function ItemInput({ item, answer, set, boxed }: { item: ExamItem; answer?: Answer; set: (a: Answer) => void; boxed?: boolean }) {
  switch (item.kind) {
    case 'mc':
      return <McInput item={item} value={answer as number[] | undefined} onChange={set} boxed={boxed} />;
    case 'tf':
      return <TfInput item={item} value={(answer as { tf?: (boolean | null)[] } | undefined)?.tf} onChange={set} />;
    case 'calc':
      return <CalcInput task={item.task} value={(answer as { fields?: string[] } | undefined)?.fields} onChange={set} />;
  }
}

export const itemTitle = (item: ExamItem) =>
  item.kind === 'calc' ? item.task.title : item.kind === 'tf' ? 'Aussagen beurteilen' : 'Wissensfrage';

export function Solution({ item, answer, review }: { item: ExamItem; answer?: Answer; review?: boolean; result?: ItemResult }) {
  switch (item.kind) {
    case 'mc':
      return <McReview item={item} answer={review ? (answer as number[] | undefined) : undefined} review={review} />;
    case 'tf':
      return <TfReview item={item} answer={review ? (answer as { tf?: (boolean | null)[] } | undefined)?.tf : undefined} review={review} />;
    case 'calc':
      return <CalcSolution task={item.task} answer={review ? (answer as { fields?: string[] } | undefined)?.fields : undefined} review={review} />;
  }
}

const practiceHref = (item: ExamItem) => (item.kind === 'calc' ? `#/rechnen/${item.task.kind}` : `#/lernen/${item.q.topicId}`);

/* ======================= Seite ======================= */

function useNow(active: boolean) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

export function ExamPage({ archiveId }: { archiveId?: string }) {
  const [archived] = useState(() => loadArchive().find((a) => a.id === archiveId));
  const [state, setState] = useState<ExamState | null>(() => (archiveId ? (archived?.state ?? null) : loadExam()));
  const [confirm, setConfirm] = useState(false);
  const [step, setStep] = useState(0);
  const built = useMemo(() => (state ? buildExam(state) : []), [state?.seed, state?.chapters.join(), state?.minutes, state?.format, state?.order, state?.includeCases, state?.avoid?.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const items = useMemo(() => (archived ? built.filter((i) => archived.results[i.id]) : built), [built, archived]);
  const running = !!state && !state.submittedAt;
  const now = useNow(running);
  const timed = !!state && state.minutes > 0;
  const left = timed ? state!.startedAt + state!.minutes * 60_000 - now : Infinity;

  const update = (s: ExamState | null) => {
    if (!s) (setStep(0), setConfirm(false));
    // neue Klausur: benutzte Aufgaben merken, damit die naechste andere Fragen bringt
    if (s && !state) saveSeen([...(s.avoid ?? []), ...buildExam(s).map(seenId)]);
    setState(s);
    saveExam(s);
  };
  const submit = () => state && update({ ...state, submittedAt: Date.now() });

  useEffect(() => {
    if (running && timed && left <= 0) submit();
  }, [running, left <= 0]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auswertung immer oben beginnen, nicht dort, wo die letzte Aufgabe stand
  useEffect(() => {
    if (state?.submittedAt) window.scrollTo(0, 0);
  }, [state?.submittedAt]);

  const results = useMemo(
    () => (!state?.submittedAt ? [] : items.map((i) => archived?.results[i.id] ?? gradeItem(i, state.answers[i.id]))),
    [state?.submittedAt, items], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Ergebnis an die Lernplattform melden (nur im SCORM-Paket aktiv)
  useEffect(() => {
    if (archiveId || !state?.submittedAt || !results.length) return;
    const max = items.reduce((s, i) => s + i.points, 0);
    const got = results.reduce((s, r) => s + r.points, 0);
    reportScore(max ? (100 * got) / max : 0);
    archiveExam({ id: `${state.seed}-${state.startedAt}`, state, results: Object.fromEntries(items.map((it, i) => [it.id, results[i]])) });
    // Ins Fortschrittsverzeichnis eintragen (einmalig je Klausur)
    const k: ExamAttempt['k'] = {};
    items.forEach((it, i) => {
      const [p, x] = k[it.chapter] ?? [0, 0];
      k[it.chapter] = [p + results[i].points, x + it.points];
    });
    const fresh = recordExam(
      {
        id: `${state.seed}-${state.startedAt}`,
        t: Math.floor(state.submittedAt / 1000),
        m: state.minutes,
        c: state.chapters,
        p: got,
        x: max,
        k,
      },
      items.flatMap((it, i) => {
        const right = results[i].points === it.points;
        return it.kind === 'calc' ? [{ id: it.id, right }] : [{ id: seenId(it), right }];
      }),
      items.map((it, i): ExamMistakeResult => ({
        id: it.id,
        right: results[i].points === it.points,
        topicId: topicOfExamItem(it),
        chapter: it.chapter,
        kind: it.kind,
      })),
    );
    if (fresh) {
      items.forEach((it, i) => {
        const right = results[i].points === it.points;
        if (it.kind === 'calc' && right) markDone(it.id);
        track({ k: 'i', i: it.id, tp: topicOfExamItem(it), ch: it.chapter, ok: right ? 1 : 0, s: 0, a: 1, h: 0, src: 'k' });
      });
      track({ k: 'e', p: Math.round(got * 2) / 2, x: max, m: Math.max(1, state.minutes), ch: state.chapters, kc: Object.fromEntries(Object.entries(k).map(([c, v]) => [c, v as [number, number]])) });
    }
  }, [state?.submittedAt, results]); // eslint-disable-line react-hooks/exhaustive-deps

  if (archiveId && !state)
    return (
      <p>
        Diese Klausur ist nicht mehr gespeichert.{' '}
        <a href="#/pruefung" className="underline">
          Zum Prüfungsmodus
        </a>
      </p>
    );

  if (!state)
    return (
      <>
        <a href="#/" className="inline-block py-2 text-sm underline">
          ← Übersicht
        </a>
        <h1 className="mt-2 text-3xl font-bold">Prüfungsmodus</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Eine Probeklausur aus allen Aufgabentypen: Wissensfragen, Richtig/Falsch-Tabellen, Subnetze, Fragmentierung, Übertragungszeit und Ausgaben lesen.
          Mit Zeitlimit, ohne Hilfen, mit Auswertung nach Kapiteln.
        </p>
        <div className="mt-6 max-w-2xl">
          <Setup onStart={update} />
        </div>
        <PastExams />
      </>
    );

  const total = items.reduce((s, i) => s + i.points, 0);

  if (state.submittedAt) {
    const got = results.reduce((s, r) => s + r.points, 0);
    const percent = total ? (100 * got) / total : 0;
    const byChapter = state.chapters.map((c) => {
      const idx = items.map((it, k) => (it.chapter === c ? k : -1)).filter((k) => k >= 0);
      const max = idx.reduce((s, k) => s + items[k].points, 0);
      const pts = idx.reduce((s, k) => s + results[k].points, 0);
      return { c, max, pts };
    });
    return (
      <>
        <h1 className="text-3xl font-bold">Auswertung</h1>
        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-sm text-muted">Punkte</p>
            <p className="text-3xl font-bold">
              {got.toLocaleString('de-DE')} / {total}
            </p>
          </div>
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-sm text-muted">Anteil</p>
            <p className="text-3xl font-bold">{percent.toFixed(0)} %</p>
          </div>
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-sm text-muted">Notenorientierung*</p>
            <p className="text-3xl font-bold">{gradeEstimate(percent)}</p>
          </div>
        </section>
        <p className="mt-2 text-xs text-muted">* Lineare Skala ab 50 %. Keine offizielle Bewertung.</p>
        {results.some((r, k) => r.points < items[k].points) && <AiPrompt text={aiPrompt(items, results, state.answers)} />}
        <a
          href="#/fortschritt"
          className={`mt-4 block rounded-card border-2 p-4 no-underline ${percent >= 50 ? 'border-ok bg-ok-bg' : 'border-line bg-surface'}`}
        >
          <strong>{percent >= 50 ? '✓ Bestanden.' : '✗ Diesmal nicht bestanden.'}</strong>{' '}
          {FULL_EXAM_CHAPTERS.every((c) => state.chapters.includes(c)) && state.minutes >= 45
            ? 'Diese vollständige Probeklausur zählt für deine Prüfungsreife.'
            : 'Teilklausuren zählen nicht für die Prüfungsreife, aber für deine Fragenstatistik.'}{' '}
          <span className="underline">Fortschritt ansehen →</span>
        </a>

        <section className="mt-6 rounded-card border border-line bg-surface p-5">
          <h2 className="mb-3 font-bold">Nach Kapiteln</h2>
          <ul className="space-y-2">
            {byChapter.map(({ c, max, pts }) => {
              const p = max ? (100 * pts) / max : 0;
              return (
                <li key={c}>
                  <div className="flex justify-between text-sm">
                    <span>{CHAPTER_NAME[c]}</span>
                    <span className="tabular-nums">
                      {pts.toLocaleString('de-DE')} / {max} ({p.toFixed(0)} %)
                    </span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-bg" aria-hidden>
                    <div className={`h-2 rounded-full ${p >= 50 ? 'bg-ok' : 'bg-bad'}`} style={{ width: `${p}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mt-6 space-y-4">
          {items.map((item, k) => (
            <article key={item.id} className="rounded-card border border-line bg-surface p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-bold">
                  {k + 1}. {itemTitle(item)}
                </h3>
                <span className={`font-semibold tabular-nums ${results[k]?.points === item.points ? 'text-ok' : 'text-bad'}`}>
                  {(results[k]?.points ?? 0).toLocaleString('de-DE')} / {item.points} P.
                </span>
              </div>
              <p className="text-xs text-muted">
                {CHAPTER_NAME[item.chapter]} · Thema: {topicById(topicOfExamItem(item))?.title ?? '–'}
              </p>
              {item.kind !== 'calc' && <p className="mt-1 whitespace-pre-line text-sm">{item.q.question}</p>}
              <div className="mt-2 space-y-2 text-sm">
                <Solution item={item} answer={state.answers[item.id]} review result={results[k]} />
                {results[k].points < item.points && (
                  <ErrorReportButton itemId={item.id} topic={topicById(topicOfExamItem(item))?.title ?? CHAPTER_NAME[item.chapter]} area="Probeklausur" />
                )}
              </div>
              <a href={practiceHref(item)} className="mt-1 inline-block py-2 text-sm underline">
                Dazu üben →
              </a>
            </article>
          ))}
        </section>
        {archiveId ? (
          <a href="#/pruefung" className={`${btn} mt-6 inline-block no-underline`}>
            Zurück zum Prüfungsmodus
          </a>
        ) : (
          <button className={`${btn} mt-6`} onClick={() => update(null)}>
          Neue Probeklausur
        </button>
        )}
      </>
    );
  }

  const mm = timed ? Math.max(0, Math.floor(left / 60000)) : 0;
  const ss = timed ? Math.max(0, Math.floor((left % 60000) / 1000)) : 0;
  const answered = items.filter((i) => state.answers[i.id] !== undefined).length;

  if (state.format) {
    const cur = Math.min(step, items.length - 1);
    const item = items[cur];
    const isAnswered = (id: string) => state.answers[id] !== undefined;
    return (
      <>
        <div className="sticky top-0 z-10 -mx-4 mb-4 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-bold">Online-Test</span>
            <span className={`font-mono text-lg font-bold tabular-nums ${timed && left < 3 * 60000 ? 'text-bad' : ''}`} role="timer" aria-live="off">
              {timed ? `Es verbleiben noch ${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : 'ohne Zeitlimit'}
            </span>
          </div>
          <nav aria-label="Fragen" className="mt-2 flex flex-wrap gap-1">
            {items.map((it, k) => (
              <button
                key={it.id}
                onClick={() => setStep(k)}
                aria-current={k === cur ? 'step' : undefined}
                aria-label={`Frage ${k + 1}${isAnswered(it.id) ? ', beantwortet' : ', offen'}`}
                className={`h-9 w-9 rounded-lg border text-sm font-semibold ${
                  k === cur ? 'border-brand bg-brand text-brand-contrast' : isAnswered(it.id) ? 'border-ok bg-ok-bg' : 'border-line bg-surface'
                }`}
              >
                {k + 1}
              </button>
            ))}
          </nav>
        </div>
        <article className="rounded-card border border-line bg-surface p-5">
          <h2 className="text-lg font-bold">
            Frage {cur + 1} von {items.length}{' '}
            <span className="text-sm font-normal text-muted">
              ({item.points} {item.points === 1 ? 'Punkt' : 'Punkte'}) · {itemTitle(item)}
            </span>
          </h2>
          <div className="mt-4">
            <ItemInput
              key={item.id}
              boxed
              item={item}
              answer={state.answers[item.id]}
              set={(a) => update({ ...state, answers: { ...state.answers, [item.id]: a } })}
            />
          </div>
        </article>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button className={btnGhost} disabled={cur === 0} onClick={() => setStep(cur - 1)}>
            ← Zurück
          </button>
          <button className={btn} disabled={cur === items.length - 1} onClick={() => setStep(cur + 1)}>
            Weiter →
          </button>
          <span className="text-sm text-muted">
            {answered} von {items.length} beantwortet
          </span>
          {!confirm ? (
            <button className={`${btnGhost} ml-auto`} onClick={() => setConfirm(true)}>
              Test beenden
            </button>
          ) : (
            <span className="ml-auto flex flex-wrap items-center gap-2">
              <span className="text-sm">
                {answered < items.length ? `${items.length - answered} Frage(n) sind noch offen. ` : ''}Wirklich beenden?
              </span>
              <button className={btn} onClick={submit}>
                Ja, beenden
              </button>
              <button className={btnGhost} onClick={() => setConfirm(false)}>
                Weiter bearbeiten
              </button>
            </span>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur">
        <span className="font-bold">Probeklausur</span>
        <span className="text-sm text-muted">
          {answered} von {items.length} bearbeitet · {total} Punkte
        </span>
        <span className={`font-mono text-lg font-bold tabular-nums ${timed && left < 5 * 60000 ? 'text-bad' : ''}`} aria-live="off">
          {timed ? `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : 'ohne Zeitlimit'}
        </span>
      </div>
      <div className="space-y-4">
        {items.map((item, k) => (
          <article key={item.id} className="rounded-card border border-line bg-surface p-5">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-bold">
                Aufgabe {k + 1}: {itemTitle(item)}
              </h2>
              <span className="text-sm text-muted">
                {item.points} {item.points === 1 ? 'Punkt' : 'Punkte'} · {CHAPTER_NAME[item.chapter]}
              </span>
            </div>
            <ItemInput
              item={item}
              answer={state.answers[item.id]}
              set={(a) => update({ ...state, answers: { ...state.answers, [item.id]: a } })}
            />
          </article>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {!confirm ? (
          <button className={btn} onClick={() => setConfirm(true)}>
            Abgeben
          </button>
        ) : (
          <>
            <span className="text-sm">Wirklich abgeben? Danach sind keine Änderungen mehr möglich.</span>
            <button className={btn} onClick={submit}>
              Ja, abgeben
            </button>
            <button className={btnGhost} onClick={() => setConfirm(false)}>
              Weiter bearbeiten
            </button>
          </>
        )}
        <button
          className="ml-auto text-sm text-muted underline"
          onClick={() => {
            if (window.confirm('Probeklausur abbrechen? Alle Antworten gehen verloren.')) update(null);
          }}
        >
          Abbrechen
        </button>
      </div>
    </>
  );
}
