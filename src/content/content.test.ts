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
import { assignedAbnahmeParentIds } from './abnahmeAssignments';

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
        const firstLine = task.step.expectedInput.split('\n')[0].trim();
        expect(/^(ip(?:\s|\.)|ifconfig\b|ping\b|traceroute\b|tracepath\b|getent\b|nslookup\b|dig\b|host\b|tcp\.|tcp\s|ip\.|icmpv6\.|icmp\.|arp\b|tls\b|dhcp\b|bootp\b|smtp\b|telnet\b|nc\b|python3\b|curl\b|ehlo\b|helo\b|mail from:|rcpt to:|data\b|user\b)/i.test(firstLine), task.id).toBe(true);
      } else {
        expect(task.question.options.length, task.id).toBeGreaterThan(task.question.correct.length);
        expect(task.question.correct.length, task.id).toBeGreaterThan(0);
        expect(new Set(task.question.correct).size, task.id).toBe(task.question.correct.length);
        expect(task.question.correct.every((index) => index >= 0 && index < task.question.options.length), task.id).toBe(true);
        expect(task.question.optionFeedback).toHaveLength(task.question.options.length);
        if (task.step) {
          expect(task.question.options.length, task.id).toBeGreaterThanOrEqual(4);
          expect(task.step.answerMode, task.id).toBe('mc');
          expect(task.step.explanation.length, task.id).toBeGreaterThan(20);
          expect(task.question.question, task.id).toBe(task.step.prompt);
        }
      }
    }
  });

  it('jede Abnahmefrage ohne eigene Schrittfolge hat eine fest zugeordnete passende Bewertungsfrage', () => {
    const parentsWithoutSteps = openQuestions.filter((question) => !question.steps?.length);
    const assigned = assignedAbnahmeParentIds();
    expect([...assigned].sort()).toEqual(parentsWithoutSteps.map((question) => question.id).sort());

    const tasks = abnahmeTaskPool();
    const customAnswerPositions: number[] = [];
    for (const parent of parentsWithoutSteps) {
      const task = tasks.find((item) => item.id === `${parent.id}:mc`);
      expect(task?.kind, parent.id).toBe('mc');
      if (task?.kind !== 'mc') throw new Error(`Abnahmefrage ${parent.id} muss automatisch bewertet werden`);
      expect(task.question.chapter, parent.id).toBe(parent.chapter);
      expect(task.question.topicId, parent.id).toBe(parent.topicId);
      expect(task.question.optionFeedback, parent.id).toHaveLength(task.question.options.length);
      expect(task.question.explanation.length, parent.id).toBeGreaterThan(40);
      if (task.question.id.startsWith('abnahme-')) customAnswerPositions.push(task.question.correct[0]);
    }
    expect(new Set(customAnswerPositions).size).toBeGreaterThan(1);
  });

  it('akzeptiert gleichwertige Befehle zum Anzeigen der Schnittstellenadressen', () => {
    const expectedAliases = ['ip addr', 'ip address', 'ifconfig'];
    const addressSteps = [abnahmeSteps['ab-ip-zwei-netze'][0], abnahmeSteps['o03-1pqle2w'][0]];
    for (const step of addressSteps) {
      expect(step.answerMode).not.toBe('mc');
      if (step.answerMode === 'mc') throw new Error('Adressbefehle müssen kurze Befehls-Eingaben bleiben');
      expect(step.acceptedInputs).toEqual(expect.arrayContaining(expectedAliases));
    }
  });

  it('nennt bei DNS-Kurzeingaben Abfragetyp, Zone und Resolver-Rolle', () => {
    const records = abnahmeSteps['o07-64ruur'];
    for (const [index, type] of ['SOA', 'NS', 'MX'].entries()) {
      const step = records[index];
      expect(step.answerMode).not.toBe('mc');
      if (step.answerMode === 'mc') throw new Error('DNS-Abfragen müssen Befehls-Eingaben bleiben');
      expect(step.prompt).toContain('example.test');
      expect(step.prompt).toContain(type);
      expect(step.prompt).toContain('DNS-Übungsserver');
      expect(step.prompt).toContain('192.0.2.53');
      expect(step.acceptedInputs.every((input) => input.includes('192.0.2.53')), type).toBe(true);
      expect(step.acceptedInputs).toContain(`dig @192.0.2.53 example.test ${type}`);
      expect(step.acceptedInputs).toContain(`dig @192.0.2.53 -t ${type} example.test`);
      expect(step.acceptedInputs).not.toContain(`dig @192.0.2.53 ${type} example.test`);
    }
    const mx = abnahmeSteps['ab-dns-records'][0];
    if (mx.answerMode === 'mc') throw new Error('DNS-Abfragen müssen Befehls-Eingaben bleiben');
    expect(mx.prompt).toContain('example.test');
    expect(mx.prompt).toContain('192.0.2.53');
    expect(mx.acceptedInputs).toContain('dig @192.0.2.53 example.test MX');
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
