// Offene Fragen zur Praktikumsabnahme: selbst erklären, dann mit der Musterantwort vergleichen.
import data from './open.json';

export interface OpenQuestion {
  id: string;
  chapter: string;
  topicId: string;
  question: string;
  answer: string;
}

export const openQuestions: OpenQuestion[] = data;
