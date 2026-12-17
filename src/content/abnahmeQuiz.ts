import type { McQuestion } from './mcQuestions';
import { mcQuestions } from './mcQuestions';
import type { OpenQuestion, OpenQuestionStep } from './open';
import { openQuestions } from './open';

export type AbnahmeTask =
  | { kind: 'input'; id: string; chapter: string; parent: OpenQuestion; step: OpenQuestionStep; stepIndex: number; stepCount: number }
  | { kind: 'mc'; id: string; chapter: string; parent: OpenQuestion; question: McQuestion };

/** Wählt reproduzierbar eine automatisch bewertbare Wissensfrage zum Thema. */
export function mcForAbnahme(question: OpenQuestion): McQuestion {
  const sameTopic = mcQuestions.filter((item) => item.topicId === question.topicId && !item.multi);
  const sameChapter = mcQuestions.filter((item) => item.chapter === question.chapter && !item.multi);
  const choices = sameTopic.length ? sameTopic : sameChapter;
  if (!choices.length) throw new Error(`Keine bewertbare Multiple-Choice-Frage für ${question.id}`);
  const hash = [...question.id].reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 7);
  return choices[hash % choices.length];
}

/** Erst kurze, bewertbare Eingabeschritte; für reine Wissensfragen gibt es eine Auswahlfrage. */
export function abnahmeTaskPool(): AbnahmeTask[] {
  return openQuestions.reduce<AbnahmeTask[]>((all, parent) => {
    if (parent.steps?.length) {
      parent.steps.forEach((step, index) => all.push({ kind: 'input', id: `${parent.id}:step:${index}`, chapter: parent.chapter, parent, step, stepIndex: index + 1, stepCount: parent.steps!.length }));
    } else {
      all.push({ kind: 'mc', id: `${parent.id}:mc`, chapter: parent.chapter, parent, question: mcForAbnahme(parent) });
    }
    return all;
  }, []);
}

export function abnahmeTaskForQuestion(parent: OpenQuestion): AbnahmeTask[] {
  return parent.steps?.length
    ? parent.steps.map((step, index) => ({ kind: 'input' as const, id: `${parent.id}:step:${index}`, chapter: parent.chapter, parent, step, stepIndex: index + 1, stepCount: parent.steps!.length }))
    : [{ kind: 'mc', id: `${parent.id}:mc`, chapter: parent.chapter, parent, question: mcForAbnahme(parent) }];
}
