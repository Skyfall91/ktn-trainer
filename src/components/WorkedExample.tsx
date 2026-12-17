import { useEffect, useState } from 'react';
import {
  getWorkedExampleAccess,
  workedExamples,
  recordWorkedExampleUse,
  type WorkedExampleAccess,
} from '../content/learningGuides';

export function WorkedExample({ id }: { id: string }) {
  const example = workedExamples[id];
  const [access, setAccess] = useState<WorkedExampleAccess>(() => getWorkedExampleAccess(id));
  const [open, setOpen] = useState(() => access.firstVisit);

  useEffect(() => {
    if (access.firstVisit && access.availableToday) setAccess(recordWorkedExampleUse(id));
  }, [access.availableToday, access.firstVisit, id]);

  if (!example) return null;

  const showAgain = () => {
    const latest = getWorkedExampleAccess(id);
    if (!latest.availableToday) {
      setAccess(latest);
      return;
    }
    setAccess(recordWorkedExampleUse(id));
    setOpen(true);
  };

  return (
    <section className="mb-4 rounded-card border border-data/40 bg-data/5 p-4 sm:p-5" aria-labelledby={`example-${id}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-data">Schrittfolge am separaten Beispiel</p>
          <h2 id={`example-${id}`} className="mt-1 text-lg font-bold">{example.title}</h2>
        </div>
        {open ? (
          <button type="button" className="rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold" onClick={() => setOpen(false)}>
            Beispiel schließen
          </button>
        ) : access.availableToday ? (
          <button type="button" className="rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold" onClick={showAgain}>
            Beispielweg öffnen
          </button>
        ) : null}
      </div>

      {open ? (
        <div className="mt-3">
          <p className="text-sm text-muted">{example.intro}</p>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            {example.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <p className="mt-3 rounded-lg bg-surface p-3 text-sm">
            <strong>Ergebnis des Beispiels:</strong> {example.result}
          </p>
          <p className="mt-2 text-xs text-muted">Den Beispielweg kannst du pro Aufgabentyp höchstens einmal am Tag öffnen. Deine Aufgabe darunter verwendet eigene Werte; ihre Lösung erscheint erst nach „Prüfen“.</p>
        </div>
      ) : access.availableToday ? (
        <p className="mt-2 text-sm text-muted">Öffne den Beispielweg einmal, bevor du mit den eigenen Aufgaben übst.</p>
      ) : (
        <p role="status" className="mt-2 text-sm text-muted">Der Beispielweg wurde heute schon geöffnet. Morgen kannst du ihn einmal erneut ansehen.</p>
      )}
    </section>
  );
}
