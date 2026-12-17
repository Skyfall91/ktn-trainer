// Rechentrainer: Liste aller Aufgabenarten und Üben mit wechselnden Zahlen, dazu ein Subnetzrechner.
import { useState } from 'react';
import { calcKinds, calcTask, fieldRight, ipNumber, ipText, maskOf, VARIANTS, type CalcKind } from '../content/calc';
import { topicById } from '../content/topics';
import { LEVEL_NAME } from '../exam/exam';
import { freshPick, touchSeen } from '../logic/seen';
import { markDone, useProgress } from '../progress';
import { CalcInput, CalcSolution } from './Items';
import { WorkedExample } from '../components/WorkedExample';

const btn = 'rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast disabled:opacity-50';
const btnGhost = 'rounded-lg border border-line bg-surface px-4 py-2 font-semibold';

export function CalcList() {
  const d = useProgress();
  return (
    <>
      <a href="#/" className="inline-block py-2 text-sm underline">
        ← Übersicht
      </a>
      <h1 className="mt-2 text-3xl font-bold">Rechnen und Ausgaben lesen</h1>
      <p className="mt-2 max-w-2xl text-muted">Jede Aufgabenart gibt es mit {VARIANTS} Zahlenvarianten und Rechenweg.</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {calcKinds.map((k) => {
          const done = d.done.filter((id) => id.startsWith(`calc:${k.id}-`)).length;
          return (
            <li key={k.id} className="flex flex-col rounded-card border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-muted">
                {LEVEL_NAME[k.level]} · {topicById(k.topicId)?.title}
                {done > 0 && <span className="ml-2 text-ok">✓ {done}/{VARIANTS} gelöst</span>}
              </span>
              <h2 className="mt-1 text-lg font-bold">{k.title}</h2>
              <p className="mt-1 flex-1 text-sm text-muted">{k.text}</p>
              <a href={`#/rechnen/${k.id}`} className={`${btn} mt-4 self-start no-underline`}>
                Starten
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}

const pickNr = (kind: CalcKind, not?: number) => {
  const all = Array.from({ length: VARIANTS }, (_, i) => i + 1).filter((n) => n !== not);
  const nr = freshPick(all, (n) => `calc:${kind.id}-${n}`);
  touchSeen(`calc:${kind.id}-${nr}`);
  return nr;
};

export function CalcPage({ id }: { id: string }) {
  const kind = calcKinds.find((k) => k.id === id);
  if (!kind)
    return (
      <p>
        Aufgabe nicht gefunden. <a href="#/rechnen" className="underline">Zur Liste</a>
      </p>
    );
  return <Practice kind={kind} />;
}

function Practice({ kind }: { kind: CalcKind }) {
  const [nr, setNr] = useState(() => pickNr(kind));
  const [value, setValue] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const task = calcTask(kind, nr);
  const right = task.fields.every((f, i) => fieldRight(f, value[i]));
  const next = () => {
    setNr(pickNr(kind, nr));
    setValue([]);
    setChecked(false);
  };
  return (
    <>
      <a href="#/rechnen" className="inline-block py-2 text-sm underline">
        ← Rechnen
      </a>
      <h1 className="mt-2 text-3xl font-bold">{kind.title}</h1>
      <p className="mt-1 text-sm text-muted">
        {LEVEL_NAME[kind.level]} · {topicById(kind.topicId)?.title} · Variante {nr} von {VARIANTS}
      </p>
      <WorkedExample id={kind.id} />
      <section className="mt-4 rounded-card border border-line bg-surface p-5">
        <fieldset disabled={checked}>
          <CalcInput key={task.id} task={task} value={value} onChange={(v) => setValue(v.fields)} />
        </fieldset>
        {checked && (
          <div role="status" className={`mt-4 rounded-lg p-4 text-sm ${right ? 'bg-ok-bg' : 'bg-bad-bg'}`}>
            <strong className={right ? 'text-ok' : 'text-bad'}>{right ? 'Richtig.' : 'Noch nicht ganz.'}</strong>
            <div className="mt-2">
              <CalcSolution task={{ ...task, text: '', code: undefined }} answer={value} review />
            </div>
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          {!checked ? (
            <button
              className={btn}
              disabled={!value.some(Boolean)}
              onClick={() => {
                setChecked(true);
                if (right) markDone(`calc:${task.id}`);
              }}
            >
              Prüfen
            </button>
          ) : (
            <button className={btn} onClick={next}>
              Nächste Variante
            </button>
          )}
          {!checked && (
            <button className={btnGhost} onClick={next}>
              Andere Zahlen
            </button>
          )}
        </div>
      </section>
    </>
  );
}

export function SubnetTool() {
  const [text, setText] = useState('198.51.100.42/24');
  const m = text.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
  const parts = m?.slice(1).map(Number);
  const valid = !!parts && parts.slice(0, 4).every((x) => x <= 255) && parts[4] <= 32;
  let rows: [string, string][] = [];
  if (valid) {
    const ip = ipNumber(parts[0], parts[1], parts[2], parts[3]);
    const prefix = parts[4];
    const mask = maskOf(prefix);
    const net = (ip & mask) >>> 0;
    const bc = (net | ~mask) >>> 0;
    const bin = (n: number) => n.toString(2).padStart(32, '0').replace(/(.{8})(?=.)/g, '$1.');
    rows = [
      ['Subnetzmaske', ipText(mask)],
      ['Netzadresse', ipText(net)],
      ['Broadcast', ipText(bc)],
      ['Hostbereich', prefix >= 31 ? '–' : `${ipText(net + 1)} – ${ipText(bc - 1)}`],
      ['Nutzbare Hosts', prefix >= 31 ? '0' : (2 ** (32 - prefix) - 2).toLocaleString('de-DE')],
      ['Adresse binär', bin(ip)],
      ['Maske binär', bin(mask)],
    ];
  }
  return (
    <>
      <a href="#/" className="inline-block py-2 text-sm underline">
        ← Übersicht
      </a>
      <h1 className="mt-2 text-3xl font-bold">Spielwiese: Subnetzrechner</h1>
      <p className="mt-2 max-w-2xl text-muted">IPv4-Adresse mit Präfix eingeben, zum Nachprüfen und Ausprobieren.</p>
      <WorkedExample id="subnet-tool" />
      <section className="mt-6 rounded-card border border-line bg-surface p-5">
        <label className="block">
          <span className="font-semibold">Adresse / Präfix</span>
          <input type="text" spellCheck={false} className="mt-1 block w-full max-w-sm rounded-lg border border-line bg-surface px-3 py-2 font-mono" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        {valid ? (
          <dl className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-[max-content_1fr]">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted">{k}</dt>
                <dd className="font-mono break-all">{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-4 text-sm text-bad">Bitte als a.b.c.d/n eingeben.</p>
        )}
      </section>
    </>
  );
}
