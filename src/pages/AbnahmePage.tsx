import { useEffect, useState } from 'react';
import { CHAPTER_NAME } from '../content/mcQuestions';
import { abnahmeTaskPool, type AbnahmeTask } from '../content/abnahmeQuiz';
import { topicById } from '../content/topics';
import { freshPick, touchSeen } from '../logic/seen';
import { markDone, useProgress } from '../progress';
import { McInput, McReview } from './Items';

const btn = 'rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast disabled:opacity-50';
const btnGhost = 'rounded-lg border border-line bg-surface px-4 py-2 font-semibold';
const tasks = abnahmeTaskPool();

function normalized(value: string) {
  return value.trim().replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').toLowerCase();
}

function isCorrect(task: Extract<AbnahmeTask, { kind: 'input' }>, value: string) {
  const entered = normalized(value);
  return task.step.acceptedInputs.some((input) => normalized(input) === entered);
}

function linkFor(task: AbnahmeTask) {
  return `#/abnahme/${task.id}`;
}

export function AbnahmeList() {
  const progress = useProgress();
  const open = tasks.filter((task) => !progress.done.includes(`ab:${task.id}`));
  const random = () => {
    const task = freshPick(open.length ? open : tasks, (x) => `ab:${x.id}`);
    location.hash = linkFor(task).slice(1);
  };
  return (
    <>
      <a href="#/" className="inline-block py-2 text-sm underline">← Übersicht</a>
      <h1 className="mt-2 text-3xl font-bold">Praktikumsabnahme</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Befehle und Wireshark-Filter gibst du kurz ein; Wissens-, Rechen- und Ablauffragen sind Multiple Choice. Erklärung und Auswertung erscheinen erst nach deiner Antwort.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button className={btn} onClick={random}>Zufällige Frage</button>
        <a href="#/abnahme/simulation" className={btnGhost + ' no-underline'}>Abnahme auf Zeit üben</a>
        <span className="text-sm text-muted">{tasks.length} bewertbare Aufgaben, davon {tasks.length - open.length} sicher</span>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {tasks.map((task) => {
          const title = task.kind === 'input'
            ? `Schritt ${task.stepIndex} von ${task.stepCount}: ${task.step.prompt}`
            : task.step
              ? `Schritt ${task.stepIndex} von ${task.stepCount}: ${task.step.prompt}`
              : task.question.question;
          return (
            <li key={task.id}>
              <a href={linkFor(task)} className="desktop-hover-border-brand flex h-full flex-col rounded-card border border-line bg-surface p-4 no-underline">
                <span className="text-xs font-semibold text-muted">
                  {CHAPTER_NAME[task.chapter] ?? task.chapter} · {task.kind === 'input' ? 'Kurzeingabe' : 'Multiple Choice'}
                  {progress.done.includes(`ab:${task.id}`) && <span className="ml-2 text-ok">✓ sicher</span>}
                </span>
                <span className="mt-2 font-bold">{title}</span>
                <span className="mt-2 text-sm text-muted">Thema: {topicById(task.kind === 'input' ? task.parent.topicId : task.question.topicId)?.title ?? '–'}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function AbnahmePage({ id }: { id: string }) {
  const task = tasks.find((item) => item.id === id);
  const [text, setText] = useState('');
  const [checked, setChecked] = useState(false);
  const [answer, setAnswer] = useState<number[]>([]);
  const [correct, setCorrect] = useState(false);
  useEffect(() => {
    setText('');
    setChecked(false);
    setAnswer([]);
    setCorrect(false);
  }, [id]);

  if (!task)
    return <p>Frage nicht gefunden. <a href="#/abnahme" className="underline">Zur Aufgabenliste</a></p>;

  const topic = topicById(task.kind === 'input' ? task.parent.topicId : task.question.topicId);
  const mcItem = task.kind === 'mc' ? { kind: 'mc' as const, id: task.id, chapter: task.question.chapter, points: 1, q: task.question } : null;
  const check = () => {
    if (task.kind === 'input') {
      const result = isCorrect(task, text);
      setCorrect(result);
      setChecked(true);
      touchSeen(`ab:${task.id}`);
      if (result) markDone(`ab:${task.id}`);
    } else if (mcItem && answer.length) {
      const result = answer.length === task.question.correct.length && answer.every((value) => task.question.correct.includes(value));
      setCorrect(result);
      setChecked(true);
      touchSeen(`ab:${task.id}`);
      if (result) markDone(`ab:${task.id}`);
    }
  };

  return (
    <>
      <a href="#/abnahme" className="inline-block py-2 text-sm underline">← Praktikumsabnahme</a>
      <h1 className="mt-2 text-2xl font-bold">{task.kind === 'input' || task.step ? task.parent.question : 'Praktikumsabnahme'}</h1>
      <p className="mt-1 text-sm text-muted">{topic?.title}</p>
      {(task.parent.captureUrl || task.parent.fallbackCaptureUrl) && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
          {task.parent.captureUrl && <a className="underline" href={task.parent.captureUrl} download>{task.parent.captureLabel ?? 'Beispielmitschnitt öffnen oder herunterladen'}</a>}
          {task.parent.fallbackCaptureUrl && <a className="underline" href={task.parent.fallbackCaptureUrl} download>Synthetischen Übungsmitschnitt öffnen</a>}
        </div>
      )}
      <section className="mt-4 rounded-card border border-line bg-surface p-5">
        {task.kind === 'input' ? (
          <>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">Eingabeschritt {task.stepIndex} von {task.stepCount}</span>
              <span className="font-semibold">{task.step.prompt}</span>
              {task.step.expectedInput.includes('\n') ? (
                <textarea
                  className="mt-2 block min-h-28 w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-base"
                  rows={4}
                  value={text}
                  placeholder={task.step.placeholder}
                  disabled={checked}
                  onChange={(event) => setText(event.target.value)}
                />
              ) : (
                <input
                  className="mt-2 block w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-base"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={text}
                  placeholder={task.step.placeholder}
                  disabled={checked}
                  onChange={(event) => setText(event.target.value)}
                />
              )}
            </label>
            {checked && (
              <div role="status" className={`mt-4 rounded-lg border p-4 ${correct ? 'border-ok bg-ok-bg' : 'border-bad bg-bad-bg'}`}>
                <strong>{correct ? 'Richtig.' : 'Noch nicht richtig.'}</strong>
                {!correct && task.step.commonMistakes?.find((mistake) => normalized(text).includes(normalized(mistake.contains))) && (
                  <p className="mt-2">{task.step.commonMistakes.find((mistake) => normalized(text).includes(normalized(mistake.contains)))?.feedback}</p>
                )}
                <p className="mt-2"><strong>Erwartete Eingabe:</strong> <code className="break-all">{task.step.expectedInput}</code></p>
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded bg-bg p-3 font-mono text-sm">{task.step.output}</pre>
                <p className="mt-2 text-sm"><strong>Erklärung:</strong> {task.step.explanation}</p>
                {task.parent.sources && <p className="mt-3 text-xs text-muted">Bezug: {task.parent.sources.join(' · ')}</p>}
              </div>
            )}
            {!checked && <button className={btn + ' mt-4'} disabled={!text.trim()} onClick={check}>Antwort prüfen</button>}
          </>
        ) : (
          <>
            {mcItem && <McInput item={mcItem} value={answer} onChange={setAnswer} boxed disabled={checked} />}
            {!checked && <button className={btn + ' mt-4'} disabled={!answer.length} onClick={check}>Antwort prüfen</button>}
            {checked && mcItem && (
              <div role="status" className={`mt-4 rounded-lg border p-4 ${correct ? 'border-ok bg-ok-bg' : 'border-bad bg-bad-bg'}`}>
                <strong>{correct ? 'Richtig.' : 'Diese Auswahl ist noch nicht richtig.'}</strong>
                <div className="mt-3"><McReview item={mcItem} answer={answer} review /></div>
                {task.kind === 'mc' && task.step && (
                  <>
                    <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded bg-bg p-3 font-mono text-sm">{task.step.output}</pre>
                    {task.parent.sources && <p className="mt-3 text-xs text-muted">Bezug: {task.parent.sources.join(' · ')}</p>}
                  </>
                )}
              </div>
            )}
          </>
        )}
        {checked && (
          <div className="mt-4 flex flex-wrap gap-3">
            <a href="#/abnahme" className={btnGhost + ' no-underline'}>Zur Aufgabenliste</a>
            <button
              className={btn}
              onClick={() => {
                const remaining = tasks.filter((item) => item.id !== task.id);
                const next = freshPick(remaining.length ? remaining : tasks, (item) => `ab:${item.id}`);
                location.hash = `#/abnahme/${next.id}`;
              }}
            >
              Nächste Frage
            </button>
          </div>
        )}
      </section>
    </>
  );
}
