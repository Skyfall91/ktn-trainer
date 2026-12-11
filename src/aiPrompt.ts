// Baut aus den nicht voll gelösten Aufgaben einen Lern-Prompt zum Einfügen in einen KI-Chat.
import type { Answer, ExamItem, ItemResult } from './exam/exam';

const truth = (b: boolean | null) => (b === null ? 'nichts gewählt' : b ? 'trifft zu' : 'trifft nicht zu');

function describe(item: ExamItem, answer: Answer | undefined): string {
  if (item.kind === 'calc') {
    const mine = (answer as { fields?: string[] } | undefined)?.fields ?? [];
    return [
      item.task.text,
      item.task.code ?? '',
      ...item.task.fields.map((f, i) => `- ${f.label}: meine Antwort "${mine[i] || 'keine'}", richtig "${f.answer}${f.unit ? ` ${f.unit}` : ''}"`),
    ]
      .filter(Boolean)
      .join('\n');
  }
  const { question, options, correct } = item.q;
  if (item.kind === 'tf') {
    const mine = (answer as { tf?: (boolean | null)[] } | undefined)?.tf ?? [];
    return [
      question,
      ...options.map((o, i) => `- ${o}: meine Wahl "${truth(mine[i] ?? null)}", richtig "${truth(correct.includes(i))}"`),
    ].join('\n');
  }
  const mine = Array.isArray(answer) ? answer : [];
  return [
    question,
    `Auswahl: ${options.join(' | ')}`,
    `Meine Antwort: ${mine.map((i) => options[i]).join('; ') || 'keine'}`,
    `Richtig: ${correct.map((i) => options[i]).join('; ')}`,
  ].join('\n');
}

/** Leerer String, wenn alles richtig war. */
export function aiPrompt(items: ExamItem[], results: ItemResult[], answers: Record<string, Answer>): string {
  const wrong = items.filter((item, k) => results[k] && results[k].points < item.points);
  if (!wrong.length) return '';
  return [
    'Ich lerne für Kommunikationstechnik und Netze. Diese Aufgaben hatte ich nicht ganz richtig.',
    'Erkläre mir jede kurz und einfach: warum die richtige Antwort stimmt und wo mein Denkfehler lag. Falls eine vorgegebene Lösung falsch ist, sag es.',
    '',
    ...wrong.map((item, n) => `${n + 1}) ${describe(item, answers[item.id])}\n`),
  ].join('\n');
}
