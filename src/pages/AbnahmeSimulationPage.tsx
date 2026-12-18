import { useEffect, useMemo, useState } from 'react';
import { abnahmeTaskPool, type AbnahmeTask } from '../content/abnahmeQuiz';
import { CHAPTER_NAME } from '../content/mcQuestions';
import { topicById } from '../content/topics';
import { markDone } from '../progress';
import { touchSeen } from '../logic/seen';
import { McInput, McReview } from './Items';

const button = 'rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast disabled:opacity-50';
const buttonGhost = 'rounded-lg border border-line bg-surface px-4 py-2 font-semibold';
const durations = [20, 30, 40] as const;
type Duration = (typeof durations)[number];
const taskPool = abnahmeTaskPool();

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function questionCount(minutes: Duration) {
  return minutes === 20 ? 8 : minutes === 30 ? 12 : 16;
}

function buildPlan(minutes: Duration): AbnahmeTask[] {
  const count = questionCount(minutes);
  const pool = shuffle(taskPool);
  const plan: AbnahmeTask[] = [];
  const chapterCounts = new Map<string, number>();
  const maxPerChapter = Math.ceil(count / 7);
  const add = (task?: AbnahmeTask) => {
    if (!task || plan.length >= count || plan.some((item) => item.id === task.id)) return;
    const inChapter = chapterCounts.get(task.chapter) ?? 0;
    if (inChapter >= maxPerChapter) return;
    plan.push(task);
    chapterCounts.set(task.chapter, inChapter + 1);
  };

  const inputs = shuffle(pool.filter((task) => task.kind === 'input'));
  const choices = shuffle(pool.filter((task) => task.kind === 'mc'));
  inputs.slice(0, Math.max(2, Math.floor(count / 3))).forEach(add);
  choices.slice(0, Math.max(2, Math.floor(count / 3))).forEach(add);
  shuffle(pool).forEach(add);
  return plan;
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return String(minutes).padStart(2, '0') + ':' + String(remainder).padStart(2, '0');
}

function normalizeInput(value: string) {
  return value.trim().replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').toLowerCase();
}

function taskTopic(task: AbnahmeTask) {
  return topicById(task.kind === 'input' ? task.parent.topicId : task.question.topicId)?.title ?? '–';
}

export function AbnahmeSimulationPage() {
  const initialMinutes = Number(new URLSearchParams(location.hash.split('?')[1] ?? '').get('minuten'));
  const [duration, setDuration] = useState<Duration>(durations.includes(initialMinutes as Duration) ? (initialMinutes as Duration) : 20);
  const [plan, setPlan] = useState<AbnahmeTask[]>([]);
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(duration * 60);
  const [active, setActive] = useState(false);
  const [finished, setFinished] = useState(false);
  const [input, setInput] = useState('');
  const [answer, setAnswer] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const current = plan[index];
  const progress = useMemo(() => plan.length ? Math.round((index / plan.length) * 100) : 0, [index, plan.length]);
  const mcItem = current?.kind === 'mc'
    ? { kind: 'mc' as const, id: current.id, chapter: current.question.chapter, points: 1, q: current.question }
    : null;

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setRemaining((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [active]);

  useEffect(() => {
    if (active && remaining === 0) {
      setActive(false);
      setFinished(true);
    }
  }, [active, remaining]);

  const start = () => {
    const questions = buildPlan(duration);
    setPlan(questions);
    setIndex(0);
    setRemaining(duration * 60);
    setInput('');
    setAnswer([]);
    setChecked(false);
    setCorrect(false);
    setResults({});
    setFinished(false);
    setActive(true);
  };

  const checkAnswer = () => {
    if (!current) return;
    const isRight = current.kind === 'input'
      ? current.step.acceptedInputs.some((value) => normalizeInput(value) === normalizeInput(input))
      : answer.length === current.question.correct.length && answer.every((value) => current.question.correct.includes(value));
    setCorrect(isRight);
    setChecked(true);
    setResults((previous) => ({ ...previous, [current.id]: isRight }));
    touchSeen(`ab:${current.id}`);
    if (isRight) markDone(`ab:${current.id}`);
  };

  const next = () => {
    if (!current || !checked) return;
    if (index + 1 >= plan.length) {
      setActive(false);
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setInput('');
    setAnswer([]);
    setChecked(false);
    setCorrect(false);
  };

  const score = Object.values(results).filter(Boolean).length;

  return (
    <>
      <a href="#/abnahme" className="inline-block py-2 text-sm underline">← Praktikumsabnahme</a>
      <h1 className="mt-2 text-3xl font-bold">Abnahme-Simulation</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Befehle und Wireshark-Filter sind kurze Eingaben; Wissens-, Rechen- und Ablauffragen sind Multiple Choice. Jede Aufgabe wird automatisch bewertet; die Erklärung erscheint danach.
      </p>

      {!active && !finished && (
        <section className="mt-6 rounded-card border border-line bg-surface p-5">
          <h2 className="text-lg font-bold">Dauer wählen</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {durations.map((minutes) => (
              <button key={minutes} type="button" aria-pressed={duration === minutes} className={duration === minutes ? button : buttonGhost} onClick={() => setDuration(minutes)}>
                {minutes} Minuten{minutes === 20 ? ' · Originalformat' : ''}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">Geplant sind {questionCount(duration)} bewertete Aufgaben mit Theorie- und Praxisteilen.</p>
          <button type="button" className={button + ' mt-4'} onClick={start}>Abnahme starten</button>
        </section>
      )}

      {active && current && (
        <section className="mt-6 rounded-card border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted">Frage {index + 1} von {plan.length} · {CHAPTER_NAME[current.chapter] ?? current.chapter}</p>
            <p className="rounded-lg border border-line px-3 py-1 font-mono text-lg font-bold tabular-nums" aria-live="polite">Noch {formatTime(remaining)}</p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-bg" aria-label="Fortschritt">
            <div className="h-full bg-brand transition-all" style={{ width: progress + '%' }} />
          </div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted">Thema: {taskTopic(current)}</p>
          {(current.parent.captureUrl || current.parent.fallbackCaptureUrl) && (
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
              {current.parent.captureUrl && <a className="underline" href={current.parent.captureUrl} download>{current.parent.captureLabel ?? 'Beispielmitschnitt öffnen oder herunterladen'}</a>}
              {current.parent.fallbackCaptureUrl && <a className="underline" href={current.parent.fallbackCaptureUrl} download>Synthetischen Übungsmitschnitt öffnen</a>}
            </div>
          )}

          {current.kind === 'input' ? (
            <>
              <p className="mt-4 text-sm text-muted">Ausgangsfrage: {current.parent.question}</p>
              <label className="mt-3 block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">Eingabeschritt {current.stepIndex} von {current.stepCount}</span>
                <span className="font-semibold">{current.step.prompt}</span>
                {current.step.expectedInput.includes('\n') ? (
                  <textarea className="mt-2 block min-h-28 w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-base" rows={4} value={input} placeholder={current.step.placeholder} disabled={checked} onChange={(event) => setInput(event.target.value)} />
                ) : (
                  <input className="mt-2 block w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-base" type="text" autoComplete="off" spellCheck={false} value={input} placeholder={current.step.placeholder} disabled={checked} onChange={(event) => setInput(event.target.value)} />
                )}
              </label>
              {checked && (
                <div role="status" className={`mt-4 rounded-lg border p-4 ${correct ? 'border-ok bg-ok-bg' : 'border-bad bg-bad-bg'}`}>
                  <strong>{correct ? 'Richtig.' : 'Noch nicht richtig.'}</strong>
                  {!correct && current.step.commonMistakes?.find((mistake) => normalizeInput(input).includes(normalizeInput(mistake.contains))) && (
                    <p className="mt-2">{current.step.commonMistakes.find((mistake) => normalizeInput(input).includes(normalizeInput(mistake.contains)))?.feedback}</p>
                  )}
                  <p className="mt-2"><strong>Erwartete Eingabe:</strong> <code className="break-all">{current.step.expectedInput}</code></p>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded bg-bg p-3 font-mono text-sm">{current.step.output}</pre>
                  <p className="mt-2 text-sm"><strong>Erklärung:</strong> {current.step.explanation}</p>
                </div>
              )}
            </>
          ) : (
            <>
              {mcItem && <div className="mt-4"><McInput item={mcItem} value={answer} onChange={setAnswer} boxed disabled={checked} /></div>}
              {checked && mcItem && (
                <div role="status" className={`mt-4 rounded-lg border p-4 ${correct ? 'border-ok bg-ok-bg' : 'border-bad bg-bad-bg'}`}>
                  <strong>{correct ? 'Richtig.' : 'Diese Auswahl ist noch nicht richtig.'}</strong>
                  <div className="mt-3"><McReview item={mcItem} answer={answer} review /></div>
                  {current.kind === 'mc' && current.step && (
                    <>
                      <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded bg-bg p-3 font-mono text-sm">{current.step.output}</pre>
                      {current.parent.sources && <p className="mt-3 text-xs text-muted">Bezug: {current.parent.sources.join(' · ')}</p>}
                    </>
                  )}
                </div>
              )}
            </>
          )}

          {!checked ? (
            <button type="button" className={button + ' mt-4'} disabled={current.kind === 'input' ? !input.trim() : !answer.length} onClick={checkAnswer}>Antwort prüfen</button>
          ) : (
            <button type="button" className={button + ' mt-4'} onClick={next}>{index + 1 === plan.length ? 'Auswertung anzeigen' : 'Nächste Frage'}</button>
          )}
        </section>
      )}

      {finished && (
        <section className="mt-6 rounded-card border border-line bg-surface p-5">
          <h2 className="text-xl font-bold">{remaining === 0 ? 'Zeit ist um' : 'Simulation beendet'}</h2>
          <p className="mt-2 text-2xl font-bold">Richtig beantwortet: {score} / {plan.length}</p>
          <p className="mt-2 text-sm text-muted">Jede Antwort wurde automatisch geprüft. Öffne eine Aufgabe aus der Liste, um die Erklärung erneut anzusehen.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className={button} onClick={start}>Neue Simulation</button>
            <a href="#/abnahme" className={buttonGhost + ' no-underline'}>Zur Aufgabenliste</a>
          </div>
        </section>
      )}
    </>
  );
}
