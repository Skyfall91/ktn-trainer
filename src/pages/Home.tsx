import { config } from '../config';
import { L, getLang, t } from '../i18n';
import { openMistakes, useProgress } from '../progress';
import { readiness } from './ProgressPage';

interface Module {
  title: string;
  script: string;
  text: string;
  href?: string;
  /** Kommt später: Kachel ohne Link mit Hinweis */
  soon?: boolean;
}

const modules: Module[] = [
  {
    title: L('Subnetze und Adressen'),
    script: L('Kapitel 03'),
    text: L('Netzadresse, Broadcast, Masken und Subnetzplanung mit immer neuen Zahlen und Rechenweg.'),
    href: '#/rechnen/netz',
  },
  {
    title: L('Fragmentierung'),
    script: L('Kapitel 04'),
    text: L('Anzahl, Offsets und Längen der Fragmente berechnen.'),
    href: '#/rechnen/frag',
  },
  {
    title: L('Rechnen und Ausgaben lesen'),
    script: L('Prüfung'),
    text: L('Alle Aufgabenarten: Übertragungszeit, IPv6, TCP-Nummern, SOA, Routing und ping.'),
    href: '#/rechnen',
  },
  {
    title: L('Subnetzrechner'),
    script: L('Spielwiese'),
    text: L('Adresse mit Präfix eingeben und Maske, Netz, Broadcast und Binärdarstellung sehen.'),
    href: '#/rechner',
  },
  {
    title: L('Wissensfragen'),
    script: L('alle Kapitel'),
    text: L('Wie in einer Führerschein-App: Falsch beantwortete Fragen kommen zuerst wieder.'),
    href: '#/lernen',
  },
  {
    title: L('Praktikumsabnahme'),
    script: L('Praktikum'),
    text: L('Automatisch bewertete Multiple-Choice-Fragen und kurze Eingaben zur Abnahme.'),
    href: '#/abnahme',
  },
  {
    title: L('Befehle und Filter'),
    script: L('Praktikum'),
    text: L('ping, traceroute, nslookup, dig und Wireshark-Filter zum Nachschlagen.'),
    href: '#/praktikum',
  },
  {
    title: L('Zufallsmodus'),
    script: L('alle Kapitel'),
    text: L('Alle Aufgaben und Fragen bunt gemischt, von leicht bis schwer, mit sofortiger Lösung.'),
    href: '#/zufall',
  },
  {
    title: L('Prüfungsmodus'),
    script: L('alle Kapitel'),
    text: L('Probeklausur mit Zeitlimit, ohne Hilfen, mit Auswertung nach Kapiteln.'),
    href: '#/pruefung',
  },
  {
    title: L('Feedback'),
    script: L('Mitmachen'),
    text: L('Was läuft gut, was fehlt, wo hakt es? Dein Feedback entscheidet, was als Nächstes besser wird.'),
    href: '#/feedback',
  },
];

export function Home() {
  const d = useProgress();
  const r = readiness(d);
  const mistakeCount = openMistakes(d).length;
  return (
    <>
      <h1 className="text-3xl font-bold">{config.appName}</h1>
      <p className="mt-2 max-w-2xl text-muted">
        {t(config.tagline)}. {t('Die Module folgen den Vorlesungskapiteln. Keine Anmeldung im Trainer, kein Tracking.')}
      </p>
      {getLang() === 'en' && (
        <p role="note" className="mt-3 max-w-2xl rounded-lg border border-line bg-surface p-3 text-sm">
          {t('Hinweis: Die Oberfläche gibt es auch auf Englisch, die Lerninhalte (Fragen, Aufgaben, Erklärungen) sind bislang nur auf Deutsch verfügbar.')}
        </p>
      )}
      <a
        href="#/fortschritt"
        className={`mt-6 flex flex-wrap items-center justify-between gap-4 rounded-card border-2 p-5 no-underline ${
          r.ready ? 'border-ok bg-ok-bg' : 'border-brand bg-surface'
        }`}
      >
        <span>
          <span className="block text-sm font-semibold text-muted">{t('Dein Stand')}</span>
          <span className="mt-1 block text-2xl font-bold">{t(r.title)}</span>
          <span className="mt-1 block text-sm text-muted">
            {t('{n} Probeklausuren · {a} von {b} in Folge bestanden · {c} von {e} Wissensfragen sicher', { n: d.exams.length, a: Math.min(r.streak, config.readyStreak), b: config.readyStreak, c: r.sure, e: r.total })}
          </span>
        </span>
        <span className="font-semibold underline">{t('Zum Fortschritt →')}</span>
      </a>
      {mistakeCount > 0 && (
        <a href="#/fehler" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface p-4 no-underline">
          <span><strong>{t('Fehlertrainer')}</strong> · {t('Noch offene Fehler')}: {mistakeCount}</span>
          <span className="font-semibold underline">{t('Nur Fehler üben')} →</span>
        </a>
      )}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {modules.map((m) => (
          <li key={m.title} className="flex flex-col rounded-card border border-line bg-surface p-5">
            <span className="text-xs font-semibold text-muted">{t(m.script)}</span>
            <h2 className="mt-1 text-lg font-bold">{t(m.title)}</h2>
            <p className="mt-1 flex-1 text-sm text-muted">{t(m.text)}</p>
            {m.href ? (
              <a
                href={m.href}
                className="mt-4 inline-block self-start rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast no-underline"
              >
                {t('Starten')}
              </a>
            ) : (
              <span className="mt-4 inline-block self-start rounded-lg border border-line px-3 py-1 text-sm text-muted">
                {m.soon ? t('Coming soon') : t('in Arbeit')}
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
