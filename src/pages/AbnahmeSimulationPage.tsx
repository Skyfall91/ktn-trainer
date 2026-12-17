import { useEffect, useMemo, useState } from 'react';
import { openQuestions, type OpenQuestion } from '../content/open';
import { markDone } from '../progress';
import { touchSeen } from '../logic/seen';
import { t } from '../i18n';

const button = 'rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast disabled:opacity-50';
const buttonGhost = 'rounded-lg border border-line bg-surface px-4 py-2 font-semibold';
const durations = [20, 30, 40] as const;
type Duration = (typeof durations)[number];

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

function buildPlan(minutes: Duration): OpenQuestion[] {
  const count = questionCount(minutes);
  const pool = shuffle(openQuestions);
  const plan: OpenQuestion[] = [];
  const chapterCounts = new Map<string, number>();
  const maxPerChapter = Math.ceil(count / 7);
  const add = (question?: OpenQuestion) => {
    if (!question || plan.length >= count || plan.some((x) => x.id === question.id)) return;
    const inChapter = chapterCounts.get(question.chapter) ?? 0;
    if (inChapter >= maxPerChapter) return;
    plan.push(question);
    chapterCounts.set(question.chapter, inChapter + 1);
  };

  const practical = shuffle(pool.filter((q) => q.kind === 'praktisch'));
  const checklist = shuffle(pool.filter((q) => q.sourceType === 'checkliste'));
  const calculations = shuffle(pool.filter((q) => q.kind === 'rechnen'));
  practical.slice(0, Math.max(2, Math.floor(count / 4))).forEach(add);
  add(checklist[0]);
  add(calculations[0]);

  const priority = (q: OpenQuestion) =>
    q.sourceType === 'checkliste' ? 0 : q.sourceType === 'ableitung' ? 1 : q.sourceType === 'ergänzung' ? 2 : 3;
  const preferred = shuffle(pool).sort((a, b) => priority(a) - priority(b));
  preferred.forEach(add);
  if (plan.length < count) pool.forEach((q) => {
    if (!plan.some((x) => x.id === q.id) && plan.length < count) plan.push(q);
  });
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

function originName(sourceType: OpenQuestion['sourceType']) {
  if (sourceType === 'checkliste') return t('Direkt aus Checkliste oder Aufgabe');
  if (sourceType === 'ableitung') return t('Mögliche Anschlussfrage');
  if (sourceType === 'ergänzung') return t('Ergänzung aus Vorlesungsfolien');
  return t('Frage aus dem Fragenbestand');
}

export function AbnahmeSimulationPage() {
  const initialMinutes = Number(new URLSearchParams(location.hash.split('?')[1] ?? '').get('minuten'));
  const [duration, setDuration] = useState<Duration>(
    durations.includes(initialMinutes as Duration) ? (initialMinutes as Duration) : 20,
  );
  const [plan, setPlan] = useState<OpenQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(duration * 60);
  const [active, setActive] = useState(false);
  const [finished, setFinished] = useState(false);
  const [answerShown, setAnswerShown] = useState(false);
  const [followUpsShown, setFollowUpsShown] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [stepValue, setStepValue] = useState('');
  const [stepResult, setStepResult] = useState<'correct' | 'wrong' | null>(null);
  const [stepSolutionShown, setStepSolutionShown] = useState(false);
  const [explained, setExplained] = useState(0);
  const [review, setReview] = useState(0);
  const current = plan[index];
  const currentStep = current?.steps?.[stepIndex];
  const progress = useMemo(() => plan.length ? Math.round((index / plan.length) * 100) : 0, [index, plan.length]);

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
    setAnswerShown(false);
    setFollowUpsShown(false);
    setStepIndex(0);
    setStepValue('');
    setStepResult(null);
    setStepSolutionShown(false);
    setExplained(0);
    setReview(0);
    setFinished(false);
    setActive(true);
  };

  const advance = (understood: boolean) => {
    if (!current) return;
    touchSeen('ab:' + current.id);
    if (understood) {
      markDone('ab:' + current.id);
      setExplained((n) => n + 1);
    } else {
      setReview((n) => n + 1);
    }
    if (index + 1 >= plan.length) {
      setActive(false);
      setFinished(true);
      return;
    }
    setIndex((n) => n + 1);
    setAnswerShown(false);
    setFollowUpsShown(false);
    setStepIndex(0);
    setStepValue('');
    setStepResult(null);
    setStepSolutionShown(false);
  };

  const checkStep = () => {
    if (!currentStep) return;
    const entered = normalizeInput(stepValue);
    const accepted = currentStep.acceptedInputs.some((value) => normalizeInput(value) === entered);
    setStepResult(accepted ? 'correct' : 'wrong');
  };

  const nextStep = () => {
    if (!current?.steps || stepIndex + 1 >= current.steps.length) return;
    setStepIndex((n) => n + 1);
    setStepValue('');
    setStepResult(null);
    setStepSolutionShown(false);
  };

  return (
    <>
      <a href="#/abnahme" className="inline-block py-2 text-sm underline">
        ← {t('Praktikumsabnahme')}
      </a>
      <h1 className="mt-2 text-3xl font-bold">{t('Abnahme-Simulation')}</h1>
      <p className="mt-2 max-w-2xl text-muted">
        {t('Die mündliche Antwort wird weder aufgezeichnet noch automatisch bewertet. Vergleiche sie mit der Musterlösung; Befehls- und Filtereingaben werden geprüft. Diese Eingaben werden nur mit festen Beispieldaten verglichen und nie ausgeführt. Antworten werden nicht gespeichert. Die aktuelle Workshop-Präsentation beschreibt eine Abnahme von 20 Minuten; 30 und 40 Minuten sind längere Übungsvarianten.')}
      </p>

      {!active && !finished && (
        <section className="mt-6 rounded-card border border-line bg-surface p-5">
          <h2 className="text-lg font-bold">{t('Dauer wählen')}</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {durations.map((minutes) => (
              <button
                key={minutes}
                type="button"
                aria-pressed={duration === minutes}
                className={duration === minutes ? button : buttonGhost}
                onClick={() => setDuration(minutes)}
              >
                {minutes} {t('Minuten')}{minutes === 20 ? ' · ' + t('Originalformat') : ''}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">
            {t('Geplant sind ungefähr {n} Fragen mit wechselnden Theorie- und Praxisanteilen.', { n: questionCount(duration) })}
          </p>
          <button type="button" className={button + ' mt-4'} onClick={start}>
            {t('Abnahme starten')}
          </button>
        </section>
      )}

      {active && current && (
        <section className="mt-6 rounded-card border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted">
              {t('Frage {n} von {total}', { n: index + 1, total: plan.length })}
            </p>
            <p className="rounded-lg border border-line px-3 py-1 font-mono text-lg font-bold tabular-nums" aria-live="polite">
              {t('Noch')} {formatTime(remaining)}
            </p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-bg" aria-label={t('Fortschritt')}>
            <div className="h-full bg-brand transition-all" style={{ width: progress + '%' }} />
          </div>
          {current.sourceType && (
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">
              {originName(current.sourceType)}
            </p>
          )}
          <h2 className="mt-2 text-xl font-bold">{current.question}</h2>
          <p className="mt-2 text-sm text-muted">{t('Erkläre erst frei. Nutze eine Nachfrage, wenn du weiterüben willst.')}</p>

          {currentStep && (
            <div className="mt-4 rounded-lg border border-line bg-bg p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                {t('Eingabeschritt {n} von {total}', { n: stepIndex + 1, total: current.steps?.length ?? 0 })}
              </p>
              <label className="mt-2 block">
                <span className="font-semibold">{currentStep.prompt}</span>
                {currentStep.expectedInput.includes('\n') ? (
                  <textarea
                    className="mt-2 block min-h-28 w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-sm"
                    rows={4}
                    value={stepValue}
                    placeholder={currentStep.placeholder}
                    onChange={(event) => {
                      setStepValue(event.target.value);
                      setStepResult(null);
                    }}
                  />
                ) : (
                  <input
                    className="mt-2 block w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-sm"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    value={stepValue}
                    placeholder={currentStep.placeholder}
                    onChange={(event) => {
                      setStepValue(event.target.value);
                      setStepResult(null);
                    }}
                  />
                )}
              </label>
              {stepResult === 'correct' && (
                <p role="status" className="mt-3 font-semibold text-ok">{t('Eingabe richtig. Vergleiche sie mit der Beispielausgabe.')}</p>
              )}
              {stepResult === 'wrong' && (
                <p role="status" className="mt-3 text-sm text-bad">
                  <strong>{t('Noch nicht ganz.')}</strong>{' '}
                  {currentStep.commonMistakes?.find((mistake) => normalizeInput(stepValue).includes(normalizeInput(mistake.contains)))?.feedback
                    ?? t('Prüfe Schreibweise und Bedeutung. Die Eingabe wird nicht ausgeführt; du kannst sie ändern oder die Erklärung öffnen.')}
                </p>
              )}
              {(stepResult === 'correct' || stepSolutionShown) && (
                <div className="mt-3 rounded-lg border border-line bg-surface p-3">
                  {stepSolutionShown && <p className="mb-2 text-sm"><strong>{t('Erwartete Eingabe')}:</strong> <code className="break-all">{currentStep.expectedInput}</code></p>}
                  <pre className="overflow-x-auto whitespace-pre-wrap rounded bg-bg p-3 font-mono text-sm">{currentStep.output}</pre>
                  <p className="mt-3 text-sm"><strong>{t('Warum')}:</strong> {currentStep.explanation}</p>
                </div>
              )}
              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" className={button} disabled={!stepValue.trim()} onClick={checkStep}>{t('Eingabe prüfen')}</button>
                {!stepSolutionShown && (
                  <button type="button" className={buttonGhost} onClick={() => setStepSolutionShown(true)}>{t('Lösung und Erklärung zeigen')}</button>
                )}
                {current.steps && stepIndex + 1 < current.steps.length && (stepResult === 'correct' || stepSolutionShown) && (
                  <button type="button" className={buttonGhost} onClick={nextStep}>{t('Nächster Eingabeschritt')}</button>
                )}
              </div>
            </div>
          )}

          {followUpsShown && current.followUps && (
            <div className="mt-4 rounded-lg border border-line bg-bg p-4">
              <strong>{t('Mögliche Prüfer-Nachfragen')}</strong>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {current.followUps.map((question) => <li key={question}>{question}</li>)}
              </ul>
            </div>
          )}
          {answerShown && (
            <div role="status" className="mt-4 rounded-lg border border-line bg-bg p-4">
              <strong>{t('Musterlösung und Erklärung')}</strong>
              <p className="mt-1 whitespace-pre-line">{current.answer}</p>
              {current.sources && (
                <p className="mt-3 text-xs text-muted">
                  {t('Bezug')}: {current.sources.join(' · ')}
                </p>
              )}
              {current.captureUrl && (
                <a className="mt-3 inline-block text-sm font-semibold underline" href={current.captureUrl} download>
                  {t(current.captureLabel ?? 'Synthetischen Mitschnitt in Wireshark öffnen oder herunterladen')}
                </a>
              )}
              {current.fallbackCaptureUrl && (
                <a className="mt-3 ml-4 inline-block text-sm font-semibold underline" href={current.fallbackCaptureUrl} download>
                  {t('Synthetischen Übungsmitschnitt öffnen oder herunterladen')}
                </a>
              )}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            {!followUpsShown && current.followUps && (
              <button type="button" className={buttonGhost} onClick={() => setFollowUpsShown(true)}>
                {t('Nachfrage anzeigen')}
              </button>
            )}
            {!answerShown ? (
              <button type="button" className={button} onClick={() => setAnswerShown(true)}>
                {t('Kernpunkte anzeigen')}
              </button>
            ) : (
              <>
                <button type="button" className={button} onClick={() => advance(true)}>{t('Konnte ich erklären')}</button>
                <button type="button" className={buttonGhost} onClick={() => advance(false)}>{t('Muss ich üben')}</button>
              </>
            )}
          </div>
        </section>
      )}

      {finished && (
        <section className="mt-6 rounded-card border border-line bg-surface p-5">
          <h2 className="text-xl font-bold">{remaining === 0 ? t('Zeit ist um') : t('Simulation beendet')}</h2>
          <p className="mt-2 text-muted">
            {t('{done} Fragen sicher erklärt; {review} Fragen für die Wiederholung markiert.', { done: explained, review })}
          </p>
          <p className="mt-2 text-sm text-muted">{t('Das ist eine Selbstkontrolle, keine Benotung. Öffne die Fragenliste, um einzelne Themen erneut zu üben.')}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className={button} onClick={start}>{t('Neue Simulation')}</button>
            <a href="#/abnahme" className={buttonGhost + ' no-underline'}>{t('Zur Fragenliste')}</a>
          </div>
        </section>
      )}
    </>
  );
}
