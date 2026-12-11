// Themen je Kapitel. Jede Aufgabe und jede Wissensfrage gehört zu genau einem Thema.
import data from './topics.json';
import type { Chapter } from './mcQuestions';

export interface Topic {
  id: string;
  chapter: Chapter;
  title: string;
  /** Stichworte zum Thema */
  slides: string;
}

export const topics: Topic[] = data;
export const topicById = (id: string) => topics.find((t) => t.id === id);
export const topicsOf = (c: Chapter) => topics.filter((t) => t.chapter === c);
