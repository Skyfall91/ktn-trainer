// Welche Übungen und Wissensfragen gehören zu welchem Kapitel und Thema?
import { calcTasks } from './content/calc';
import { FULL_EXAM_CHAPTERS, mcQuestions, type Chapter } from './content/mcQuestions';
import { openQuestions } from './content/open';
import { topicById, topics } from './content/topics';

export const CHAPTERS: Chapter[] = FULL_EXAM_CHAPTERS;

/** Alle Fortschritts-IDs mit Thema (Übungen und Wissensfragen) */
export const catalog: { id: string; topicId: string; kind: 'uebung' | 'frage' }[] = [
  ...mcQuestions.map((q) => ({ id: `mc:${q.id}`, topicId: q.topicId, kind: 'frage' as const })),
  ...calcTasks.map((t) => ({ id: `calc:${t.id}`, topicId: t.topicId, kind: 'uebung' as const })),
  ...openQuestions.map((q) => ({ id: `ab:${q.id}`, topicId: q.topicId, kind: 'uebung' as const })),
];

const chapterOf = (topicId: string) => topicById(topicId)?.chapter;

export const practiceIds: Record<string, string[]> = {};
export const questionIds: Record<string, string[]> = {};
for (const c of CHAPTERS) {
  practiceIds[c] = catalog.filter((i) => i.kind === 'uebung' && chapterOf(i.topicId) === c).map((i) => i.id);
  questionIds[c] = catalog.filter((i) => i.kind === 'frage' && chapterOf(i.topicId) === c).map((i) => i.id);
}

export const itemsOfTopic = (topicId: string) => catalog.filter((i) => i.topicId === topicId);

/** Wo übt man ein Thema? Mit Rechenaufgaben dort, sonst die Wissensfragen */
export function topicHref(topicId: string): string {
  const calc = calcTasks.find((t) => t.topicId === topicId);
  return calc ? `#/rechnen/${calc.kind}` : `#/lernen/${topicId}`;
}

export const practiceHref: Record<string, string> = Object.fromEntries(CHAPTERS.map((c) => [c, '#/lernen']));

export { topics };
