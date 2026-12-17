// Abnahme-Simulation: erst selbst erklären, dann mit der Musterantwort vergleichen.
import { useState } from 'react';
import { openQuestions } from '../content/open';
import { CHAPTER_NAME } from '../content/mcQuestions';
import { topicById } from '../content/topics';
import { freshPick, touchSeen } from '../logic/seen';
import { markDone, useProgress } from '../progress';

const btn = 'rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast disabled:opacity-50';
const btnGhost = 'rounded-lg border border-line bg-surface px-4 py-2 font-semibold';

function originName(sourceType: (typeof openQuestions)[number]['sourceType']) {
  if (sourceType === 'checkliste') return 'Checkliste oder Aufgabe';
  if (sourceType === 'ableitung') return 'Mögliche Anschlussfrage';
  if (sourceType === 'ergänzung') return 'Ergänzung aus Vorlesungsfolien';
  return 'Frage aus dem Fragenbestand';
}

export function AbnahmeList() {
  const d = useProgress();
  const open = openQuestions.filter((q) => !d.done.includes(`ab:${q.id}`));
  const random = () => {
    const q = freshPick(open.length ? open : openQuestions, (x) => `ab:${x.id}`);
    location.hash = `#/abnahme/${q.id}`;
  };
  return (
    <>
      <a href="#/" className="inline-block py-2 text-sm underline">
        ← Übersicht
      </a>
      <h1 className="mt-2 text-3xl font-bold">Praktikumsabnahme</h1>
      <p className="mt-2 max-w-2xl text-muted">Wie beim Betreuer: Antworte laut oder schriftlich und vergleiche danach mit der Musterantwort.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button className={btn} onClick={random}>Zufällige Frage</button>
        <a href="#/abnahme/simulation" className={btnGhost + ' no-underline'}>Abnahme auf Zeit üben</a>
        <span className="text-sm text-muted">
          {openQuestions.length} Fragen, davon {openQuestions.length - open.length} sicher
        </span>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {openQuestions.map((q) => (
          <li key={q.id}>
            <a href={`#/abnahme/${q.id}`} className="flex h-full flex-col rounded-card border border-line bg-surface p-4 no-underline hover:border-brand">
              <span className="text-xs font-semibold text-muted">
                {CHAPTER_NAME[q.chapter]}
                {d.done.includes(`ab:${q.id}`) && <span className="ml-2 text-ok">✓ sicher</span>}
              </span>
              {q.sourceType && <span className="mt-1 text-xs text-muted">{originName(q.sourceType)}</span>}
              <span className="mt-1 font-bold">{q.question}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

export function AbnahmePage({ id }: { id: string }) {
  const q = openQuestions.find((x) => x.id === id);
  const [text, setText] = useState('');
  const [shown, setShown] = useState(false);
  if (!q)
    return (
      <p>
        Frage nicht gefunden. <a href="#/abnahme" className="underline">Zur Liste</a>
      </p>
    );
  const next = () => {
    touchSeen(`ab:${q.id}`);
    const rest = openQuestions.filter((x) => x.id !== q.id);
    location.hash = `#/abnahme/${freshPick(rest, (x) => `ab:${x.id}`).id}`;
  };
  return (
    <>
      <a href="#/abnahme" className="inline-block py-2 text-sm underline">
        ← Praktikumsabnahme
      </a>
      <h1 className="mt-2 text-2xl font-bold">{q.question}</h1>
      <p className="mt-1 text-sm text-muted">{topicById(q.topicId)?.title}</p>
      {q.sources && <p className="mt-2 text-xs text-muted">Bezug: {q.sources.join(' · ')}</p>}
      <section className="mt-4 rounded-card border border-line bg-surface p-5">
        {q.followUps && (
          <div className="mb-4 rounded-lg border border-line bg-bg p-4">
            <strong>Mögliche Prüfer-Nachfragen</strong>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {q.followUps.map((followUp) => <li key={followUp}>{followUp}</li>)}
            </ul>
          </div>
        )}
        {q.captureUrl && (
          <a className="mb-4 inline-block text-sm font-semibold underline" href={q.captureUrl} download>
            {q.captureLabel ?? 'Synthetischen Mitschnitt in Wireshark öffnen oder herunterladen'}
          </a>
        )}
        {q.fallbackCaptureUrl && (
          <a className="mb-4 ml-4 inline-block text-sm font-semibold underline" href={q.fallbackCaptureUrl} download>
            Synthetischen Übungsmitschnitt öffnen oder herunterladen
          </a>
        )}
        <label className="block">
          <span className="font-semibold">Deine Antwort (wird nicht bewertet)</span>
          <textarea className="mt-1 block min-h-32 w-full rounded-lg border border-line bg-surface px-3 py-2" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        {shown && (
          <div role="status" className="mt-4 rounded-lg bg-bg p-4">
            <strong>Musterantwort</strong>
            <p className="mt-1 whitespace-pre-line">{q.answer}</p>
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          {!shown ? (
            <button className={btn} onClick={() => setShown(true)}>Musterantwort zeigen</button>
          ) : (
            <>
              <button className={btn} onClick={() => (markDone(`ab:${q.id}`), next())}>Konnte ich</button>
              <button className={btnGhost} onClick={next}>Noch nicht</button>
            </>
          )}
        </div>
      </section>
    </>
  );
}
