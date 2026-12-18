import { describe, expect, it } from 'vitest';
import { aiPrompt } from '../aiPrompt';
import { buildExam, buildPool, gradeItem, type Answer, type ExamItem } from '../exam/exam';
import { calcKinds, calcTasks, fieldRight, shortIpv6, VARIANTS } from './calc';
import { FULL_EXAM_CHAPTERS, mcQuestions } from './mcQuestions';
import { openQuestions } from './open';
import { abnahmeTaskPool } from './abnahmeQuiz';
import { topicById, topics } from './topics';
import { recordWorkedExampleView, workedExampleAccess, workedExamples, type WorkedExampleUsage } from './learningGuides';
import { abnahmeSteps } from './abnahmeSteps';

const rightAnswer = (i: ExamItem): Answer =>
  i.kind === 'mc' ? i.q.correct : i.kind === 'tf' ? { tf: i.q.options.map((_, k) => i.q.correct.includes(k)) } : { fields: i.task.fields.map((f) => f.answer) };

describe('Inhalte', () => {
  it('Fragen sind eindeutig und vollständig', () => {
    expect(new Set(mcQuestions.map((q) => q.id)).size).toBe(mcQuestions.length);
    for (const q of mcQuestions) {
      expect(q.options.length).toBeGreaterThan(q.correct.length);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(topicById(q.topicId)?.chapter).toBe(q.chapter);
    }
    for (const q of openQuestions) expect(topicById(q.topicId)?.chapter).toBe(q.chapter);
    for (const t of topics) expect(mcQuestions.some((q) => q.topicId === t.id)).toBe(true);
  });

  it('Rechenaufgaben haben richtige Lösungen und wechselnde Zahlen', () => {
    for (const t of calcTasks) for (const f of t.fields) expect(fieldRight(f, f.answer), t.id).toBe(true);
    for (const t of calcTasks) for (const f of t.fields) if (f.options) expect(f.options).toContain(f.answer);
    for (const k of calcKinds) expect(new Set(calcTasks.filter((t) => t.kind === k.id).map((t) => JSON.stringify([t.text, t.code]))).size, k.id).toBeGreaterThan(VARIANTS / 2);
  });

  it('kürzt IPv6 und prüft Eingaben tolerant', () => {
    expect(shortIpv6('2001:0db8:0000:0000:0000:0000:0000:0001')).toBe('2001:db8::1');
    expect(shortIpv6('2001:0db8:0000:0001:0000:0000:0000:0001')).toBe('2001:db8:0:1::1');
    expect(fieldRight({ label: '', answer: '2,5' }, ' 2.5 ms')).toBe(true);
    expect(fieldRight({ label: '', answer: '10.0.0.0' }, '10.0.0.1')).toBe(false);
  });

  it('bietet für jede Rechenart ein separates Schrittbeispiel mit Tageslimit', () => {
    for (const kind of calcKinds) {
      expect(workedExamples[kind.id]?.steps.length, kind.id).toBeGreaterThanOrEqual(3);
      expect(workedExamples[kind.id]?.result, kind.id).toBeTruthy();
    }
    expect(workedExamples['subnet-tool']?.steps.length).toBeGreaterThanOrEqual(3);

    const firstUse: WorkedExampleUsage = { seen: [], lastViewedDay: {} };
    expect(workedExampleAccess(firstUse, 'frag', '2026-12-17')).toEqual({ firstVisit: true, availableToday: true });
    const afterUse = recordWorkedExampleView(firstUse, 'frag', '2026-12-17');
    expect(workedExampleAccess(afterUse, 'frag', '2026-12-17')).toEqual({ firstVisit: false, availableToday: false });
    expect(workedExampleAccess(afterUse, 'frag', '2026-12-18')).toEqual({ firstVisit: false, availableToday: true });
    expect(workedExampleAccess(afterUse, 'netz', '2026-12-17')).toEqual({ firstVisit: true, availableToday: true });
  });

  it('alle Abnahmeaufgaben haben eine automatisch prüfbare Antwort und Erklärung nach der Abgabe', () => {
    const tasks = abnahmeTaskPool();
    expect(tasks.length).toBeGreaterThan(openQuestions.length);
    for (const task of tasks) {
      if (task.kind === 'input') {
        expect(task.step.acceptedInputs.length, task.id).toBeGreaterThan(0);
        expect(task.step.explanation.length, task.id).toBeGreaterThan(20);
      } else {
        expect(task.question.multi, task.id).not.toBe(true);
        expect(task.question.correct).toHaveLength(1);
        expect(task.question.optionFeedback).toHaveLength(task.question.options.length);
      }
    }
  });

  it('akzeptiert gleichwertige Befehle zum Anzeigen der Schnittstellenadressen', () => {
    const expectedAliases = ['ip addr', 'ip address', 'ifconfig'];
    const addressSteps = [abnahmeSteps['ab-ip-zwei-netze'][0], abnahmeSteps['o03-1pqle2w'][0]];
    for (const step of addressSteps) {
      expect(step.acceptedInputs).toEqual(expect.arrayContaining(expectedAliases));
    }
  });
});

describe('Prüfung', () => {
  const online = { format: 'online' as const, chapters: FULL_EXAM_CHAPTERS, minutes: 45 };

  it('Online-Test hat 41 Aufgaben ohne Doppelte und ist reproduzierbar', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const items = buildExam({ ...online, seed });
      expect(items).toHaveLength(41);
      expect(new Set(items.map((i) => (i.kind === 'calc' ? i.id : i.q.id))).size).toBe(41);
      expect(buildExam({ ...online, seed }).map((i) => i.id)).toEqual(items.map((i) => i.id));
    }
  });

  it('Fallfragen sind optional und automatisch bewertet', () => {
    const disabled = buildExam({ ...online, seed: 77 });
    const enabled = buildExam({ ...online, seed: 77, includeCases: true });
    const cases = enabled.filter((i) => i.kind === 'mc' && i.q.examStyle);
    expect(cases).toHaveLength(4);
    expect(enabled).toHaveLength(41);
    expect(disabled.some((i) => i.kind === 'mc' && i.q.examStyle)).toBe(false);
    for (const item of cases) {
      if (item.kind !== 'mc') throw new Error('Fallfrage muss Multiple Choice sein');
      expect(item.q.correct).toHaveLength(1);
      expect(gradeItem(item, item.q.correct).points).toBe(item.points);
      expect(gradeItem(item, undefined).points).toBe(0);
      expect(item.q.optionFeedback).toHaveLength(item.q.options.length);
    }
  });

  it('Probeklausur enthält nur gewählte Kapitel', () => {
    const items = buildExam({ chapters: ['03', '04'], minutes: 60, seed: 3 });
    expect(items.length).toBeGreaterThan(10);
    expect(items.every((i) => i.chapter === '03' || i.chapter === '04')).toBe(true);
  });

  it('volle Punkte für richtige, keine für leere Antworten', () => {
    for (const i of buildPool()) {
      expect(gradeItem(i, rightAnswer(i)).points, i.id).toBe(i.points);
      expect(gradeItem(i, undefined).points, i.id).toBe(0);
    }
  });
});

describe('KI-Prompt', () => {
  it('enthält nur die falschen Aufgaben', () => {
    const items = buildExam({ chapters: FULL_EXAM_CHAPTERS, minutes: 60, seed: 1 });
    const answers = Object.fromEntries(items.slice(1).map((i) => [i.id, rightAnswer(i)]));
    const grade = (a: Record<string, Answer>) => items.map((i) => gradeItem(i, a[i.id]));
    expect(aiPrompt(items, grade(answers), answers)).toContain('1) ');
    expect(aiPrompt(items, grade(answers), answers)).not.toContain('2) ');
    const all = { ...answers, [items[0].id]: rightAnswer(items[0]) };
    expect(aiPrompt(items, grade(all), all)).toBe('');
  });
});
