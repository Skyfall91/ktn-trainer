import type { McQuestion } from './mcQuestions';
import { mcQuestions } from './mcQuestions';
import type { ChoiceQuestionStep, CommandQuestionStep, OpenQuestion } from './open';
import { openQuestions } from './open';

export type AbnahmeTask =
  | { kind: 'input'; id: string; chapter: string; parent: OpenQuestion; step: CommandQuestionStep; stepIndex: number; stepCount: number }
  | { kind: 'mc'; id: string; chapter: string; parent: OpenQuestion; question: McQuestion; step?: ChoiceQuestionStep; stepIndex?: number; stepCount?: number };

function questionFromStep(parent: OpenQuestion, step: ChoiceQuestionStep, index: number): McQuestion {
  return {
    id: `${parent.id}-step-${index}`,
    chapter: parent.chapter,
    topicId: parent.topicId,
    question: step.prompt,
    options: step.options,
    correct: step.correctOptions,
    multi: step.correctOptions.length > 1,
    explanation: step.explanation,
    optionFeedback: step.optionFeedback,
  };
}

function tasksFor(parent: OpenQuestion): AbnahmeTask[] {
  if (!parent.steps?.length) {
    return [{ kind: 'mc', id: `${parent.id}:mc`, chapter: parent.chapter, parent, question: mcForAbnahme(parent) }];
  }
  return parent.steps.map((step, index) => {
    const shared = { id: `${parent.id}:step:${index}`, chapter: parent.chapter, parent, stepIndex: index + 1, stepCount: parent.steps!.length };
    return step.answerMode === 'mc'
      ? { kind: 'mc' as const, ...shared, step, question: questionFromStep(parent, step, index) }
      : { kind: 'input' as const, ...shared, step };
  });
}

/** Wählt reproduzierbar eine automatisch bewertbare Wissensfrage zum Thema. */
export function mcForAbnahme(question: OpenQuestion): McQuestion {
  const sameTopic = mcQuestions.filter((item) => item.topicId === question.topicId && !item.multi);
  const sameChapter = mcQuestions.filter((item) => item.chapter === question.chapter && !item.multi);
  const choices = sameTopic.length ? sameTopic : sameChapter;
  if (!choices.length) throw new Error(`Keine bewertbare Multiple-Choice-Frage für ${question.id}`);
  const hash = [...question.id].reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 7);
  return choices[hash % choices.length];
}

/** Befehle/Filter bleiben Eingaben; Wissens- und Rechenschritte werden als MC-Aufgaben geprüft. */
export function abnahmeTaskPool(): AbnahmeTask[] {
  return openQuestions.flatMap(tasksFor);
}

export function abnahmeTaskForQuestion(parent: OpenQuestion): AbnahmeTask[] {
  return tasksFor(parent);
}
