// Eingabe und Auswertung der drei Aufgabenarten: Auswahlfrage, Richtig/Falsch-Tabelle, Rechenaufgabe.
import { fieldRight, type CalcTask } from '../content/calc';
import type { ExamItem } from '../exam/exam';

type Mc = Extract<ExamItem, { kind: 'mc' }>;
type Tf = Extract<ExamItem, { kind: 'tf' }>;

export const Mark = ({ ok }: { ok: boolean }) => (
  <span className={`text-lg font-bold ${ok ? 'text-ok' : 'text-bad'}`}>
    <span aria-hidden>{ok ? '✓' : '✗'}</span>
    <span className="sr-only">{ok ? 'richtig beantwortet' : 'falsch beantwortet'}</span>
  </span>
);

export function McInput({ item, value, onChange, boxed, disabled }: { item: Mc; value?: number[]; onChange: (v: number[]) => void; boxed?: boolean; disabled?: boolean }) {
  const v = value ?? [];
  return (
    <fieldset disabled={disabled}>
      <legend className="mb-2 whitespace-pre-line">
        {item.q.question}
        {item.q.multi && <span className="ml-2 text-sm text-muted">(Mehrfachauswahl)</span>}
      </legend>
      <div className={boxed ? 'space-y-2' : 'space-y-1'}>
        {item.q.options.map((o, i) => (
          <label
            key={i}
            className={boxed ? `flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${v.includes(i) ? 'border-brand bg-bg' : 'border-line'}` : 'flex items-start gap-2'}
          >
            <input
              className="mt-1"
              type={item.q.multi ? 'checkbox' : 'radio'}
              name={item.id}
              checked={v.includes(i)}
              onChange={(e) => onChange(item.q.multi ? (e.target.checked ? [...v, i] : v.filter((x) => x !== i)) : [i])}
            />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function McReview({ item, answer, review }: { item: Mc; answer?: number[]; review?: boolean }) {
  const solution = (
    <p>
      Richtig: {item.q.correct.map((i) => item.q.options[i]).join('; ')}. <span className="text-muted">{item.q.explanation}</span>
    </p>
  );
  if (!review) return solution;
  const a = answer ?? [];
  return (
    <>
      <div className="space-y-1">
        {item.q.options.map((o, i) => {
          const ticked = a.includes(i);
          const right = item.q.correct.includes(i);
          return (
            <div key={i} className={`flex items-start gap-3 rounded-lg border p-2 ${right ? 'border-ok bg-ok-bg' : ticked ? 'border-bad bg-bad-bg' : 'border-line'}`}>
              <input type={item.q.multi ? 'checkbox' : 'radio'} disabled readOnly checked={ticked} className="mt-1" aria-label={`${o}${ticked ? ', deine Auswahl' : ''}`} />
          <span className="min-w-0 flex-1">
            {o}
            {review && ticked && right && <span className="mt-1 block text-sm text-ok">Richtig ausgewählt. {item.q.optionFeedback?.[i] ?? item.q.explanation}</span>}
            {review && right && !ticked && <span className="mt-1 block text-sm text-bad">Diese richtige Antwort hat gefehlt. {item.q.optionFeedback?.[i] ?? item.q.explanation}</span>}
            {review && ticked && !right && (
              <span className="mt-1 block text-sm text-bad">
                Diese Auswahl passt hier nicht. {item.q.optionFeedback?.[i] ?? item.q.explanation}
              </span>
            )}
          </span>
              <span className="w-20 shrink-0 text-right">
                {ticked && <Mark ok={right} />}
                {!ticked && right && <span className="text-xs font-semibold text-bad">fehlt</span>}
              </span>
            </div>
          );
        })}
        {!a.length && <p className="text-bad">Keine Antwort gegeben.</p>}
      </div>
      <h4 className="pt-1 text-sm font-semibold">Lösung</h4>
      {solution}
    </>
  );
}

export function TfInput({ item, value, onChange }: { item: Tf; value?: (boolean | null)[]; onChange: (v: { tf: (boolean | null)[] }) => void }) {
  const v = value ?? item.q.options.map(() => null);
  const set = (i: number, b: boolean) => onChange({ tf: item.q.options.map((_, k) => (k === i ? b : (v[k] ?? null))) });
  return (
    <div className="space-y-3">
      <p className="whitespace-pre-line">{item.q.question}</p>
      <p className="text-sm italic text-muted">Für jede Aussage muss entschieden werden: richtig oder falsch.</p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-bg text-left">
              <th scope="col" className="p-2 font-semibold">Aussage</th>
              <th scope="col" className="w-20 p-2 text-center font-semibold">richtig</th>
              <th scope="col" className="w-20 p-2 text-center font-semibold">falsch</th>
            </tr>
          </thead>
          <tbody>
            {item.q.options.map((o, i) => (
              <tr key={i} className="border-t border-line align-top">
                <th scope="row" className="p-2 text-left font-normal">{o}</th>
                <td className="p-2 text-center">
                  <input type="radio" name={`${item.id}-${i}`} aria-label={`Aussage ${i + 1}: richtig`} checked={v[i] === true} onChange={() => set(i, true)} className="h-5 w-5" />
                </td>
                <td className="p-2 text-center">
                  <input type="radio" name={`${item.id}-${i}`} aria-label={`Aussage ${i + 1}: falsch`} checked={v[i] === false} onChange={() => set(i, false)} className="h-5 w-5" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TfReview({ item, answer, review }: { item: Tf; answer?: (boolean | null)[]; review?: boolean }) {
  const says = (b: boolean | null) => (b === null ? 'nichts gewählt' : b ? 'trifft zu' : 'trifft nicht zu');
  const hits = item.q.options.filter((_, i) => (answer?.[i] ?? null) === item.q.correct.includes(i)).length;
  return (
    <div className="space-y-2">
      {review && (
        <p className="font-semibold">
          {hits} von {item.q.options.length} richtig bewertet
        </p>
      )}
      <ul className="space-y-1">
        {item.q.options.map((o, i) => {
          const truth = item.q.correct.includes(i);
          const mine = answer?.[i] ?? null;
          const ok = mine === truth;
          return (
            <li key={i} className={`rounded-lg border p-2 ${!review ? 'border-line' : ok ? 'border-ok bg-ok-bg' : 'border-bad bg-bad-bg'}`}>
              <div className="flex items-start justify-between gap-3">
                <span className="min-w-0">{o}</span>
                {review && <strong className={`shrink-0 text-sm ${ok ? 'text-ok' : 'text-bad'}`}>{ok ? '✓ richtig' : '✗ falsch'}</strong>}
              </div>
              <p className="text-sm text-muted">
                {review && !ok && <>Du: {says(mine)} · </>}
                {review && ok ? 'Du hast erkannt: ' : 'Lösung: '}
                <strong className="text-ink">{says(truth)}</strong>
              </p>
            </li>
          );
        })}
      </ul>
      <p className="text-muted">{item.q.explanation}</p>
    </div>
  );
}

function TaskText({ task }: { task: CalcTask }) {
  return (
    <>
      <p className="whitespace-pre-line">{task.text}</p>
      {task.code && (
        <pre tabIndex={0} className="overflow-x-auto rounded-lg bg-bg p-3 font-mono text-sm leading-5">
          {task.code}
        </pre>
      )}
    </>
  );
}

export function CalcInput({ task, value, onChange }: { task: CalcTask; value?: string[]; onChange: (v: { fields: string[] }) => void }) {
  const v = value ?? task.fields.map(() => '');
  const set = (i: number, text: string) => onChange({ fields: task.fields.map((_, k) => (k === i ? text : (v[k] ?? ''))) });
  const box = 'mt-1 block w-full max-w-sm rounded-lg border border-line bg-surface px-3 py-2';
  return (
    <div className="space-y-3">
      <TaskText task={task} />
      {task.fields.map((f, i) => (
        <label key={i} className="block">
          <span className="text-sm font-semibold">
            {f.label}
            {f.unit && <span className="font-normal text-muted"> ({f.unit})</span>}
          </span>
          {f.options ? (
            <select className={box} value={v[i] ?? ''} onChange={(e) => set(i, e.target.value)}>
              <option value="">bitte wählen</option>
              {f.options.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          ) : (
            <input type="text" autoComplete="off" spellCheck={false} className={`${box} font-mono`} value={v[i] ?? ''} onChange={(e) => set(i, e.target.value)} />
          )}
        </label>
      ))}
    </div>
  );
}

export function CalcSolution({ task, answer, review }: { task: CalcTask; answer?: string[]; review?: boolean }) {
  return (
    <div className="space-y-2">
      {review && task.text && <TaskText task={task} />}
      <ul className="space-y-1">
        {task.fields.map((f, i) => (
          <li key={i} className="flex flex-wrap items-baseline gap-x-2">
            {review && <Mark ok={fieldRight(f, answer?.[i])} />}
            <span>{f.label}:</span>
            <strong className="font-mono">
              {f.answer}
              {f.unit ? ` ${f.unit}` : ''}
            </strong>
            {review && !fieldRight(f, answer?.[i]) && <span className="text-muted">(deine Eingabe: {answer?.[i] || '–'})</span>}
            {review && !fieldRight(f, answer?.[i]) && (
              <span className="text-sm text-bad">
                Deine Eingabe passt hier nicht. Richtig ist {f.answer}{f.unit ? ' ' + f.unit : ''}.
              </span>
            )}
            {review && fieldRight(f, answer?.[i]) && <span className="text-sm text-ok">Deine Eingabe stimmt.</span>}
          </li>
        ))}
      </ul>
      <p className="text-muted">{task.solution}</p>
    </div>
  );
}
