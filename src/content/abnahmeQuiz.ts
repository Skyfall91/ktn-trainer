import type { McQuestion } from './mcQuestions';
import type { ChoiceQuestionStep, CommandQuestionStep, OpenQuestion } from './open';
import { openQuestions } from './open';
import { abnahmeQuestionFor } from './abnahmeAssignments';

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
    return [{ kind: 'mc', id: `${parent.id}:mc`, chapter: parent.chapter, parent, question: abnahmeQuestionFor(parent) }];
  }
  return parent.steps.map((step, index) => {
    const shared = { id: `${parent.id}:step:${index}`, chapter: parent.chapter, parent, stepIndex: index + 1, stepCount: parent.steps!.length };
    return step.answerMode === 'mc'
      ? { kind: 'mc' as const, ...shared, step, question: questionFromStep(parent, step, index) }
      : { kind: 'input' as const, ...shared, step };
  });
}

/** Befehle/Filter bleiben Eingaben; Wissens- und Rechenschritte werden als MC-Aufgaben geprüft. */
export function abnahmeTaskPool(): AbnahmeTask[] {
  return openQuestions.flatMap(tasksFor);
}

export function abnahmeTaskForQuestion(parent: OpenQuestion): AbnahmeTask[] {
  return tasksFor(parent);
}
