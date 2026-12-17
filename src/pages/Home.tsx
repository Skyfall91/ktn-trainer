import { config } from '../config';
import { getLang, t } from '../i18n';
import { openMistakes, useProgress } from '../progress';
import { readiness } from './ProgressPage';
import { CHAPTER_NAME, mcQuestions } from '../content/mcQuestions';
import { calcKinds } from '../content/calc';
import { topicsOf } from '../content/topics';
import { CHAPTERS } from '../progressCatalog';

const practiceTools = [
  {
    title: 'Rechentrainer',
    text: 'Subnetze und Adressen, Fragmentierung, IPv6, TCP-Nummern, DNS, Routing, ping und mehr.',
    href: '#/rechnen',
  },
  {
    title: 'Subnetzrechner',
    text: 'Maske, Netzadresse, Broadcast, Hostbereich und Binärdarstellung für eigene Eingaben.',
    href: '#/rechner',
  },
  {
    title: 'Befehle und Wireshark-Filter',
    text: 'Terminalbefehle und Filterregeln zum Nachschlagen und Ausprobieren.',
    href: '#/praktikum',
  },
  {
    title: 'Zufallsmodus',
    text: 'Fragen, Tabellen und Rechenaufgaben gemischt üben; die Auswertung kommt nach deiner Antwort.',
    href: '#/zufall',
  },
];

const examOptions = [
  {
    title: 'Probeklausur',
    text: 'Aufgaben unter Zeitlimit bearbeiten. Hilfen und Lösungen erscheinen erst nach der Abgabe.',
    href: '#/pruefung',
  },
  {
    title: 'Praktikumsabnahme',
    text: 'Bewertete Multiple-Choice-Fragen und kurze Eingaben zu Laboraufgaben und Wireshark.',
    href: '#/abnahme',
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
        {t(config.tagline)}. Lerne entlang der Vorlesungskapitel, übe einzelne Aufgabentypen oder starte getrennt davon eine Prüfung.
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
            {t('{n} Probeklausuren · {a} von {b} in Folge bestanden · {c} von {e} Wissensfragen sicher', {
              n: d.exams.length,
              a: Math.min(r.streak, config.readyStreak),
              b: config.readyStreak,
              c: r.sure,
              e: r.total,
            })}
          </span>
        </span>
        <span className="font-semibold underline">{t('Zum Fortschritt →')}</span>
      </a>

      {mistakeCount > 0 && (
        <a href="#/fehler" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface p-4 no-underline">
          <span><strong>Fehlertrainer</strong> · Noch offene Fehler: {mistakeCount}</span>
          <span className="font-semibold underline">Nur Fehler üben →</span>
        </a>
      )}

      <section className="mt-10" aria-labelledby="kapitel-heading">
        <div className="mb-4">
          <h2 id="kapitel-heading" className="text-2xl font-bold">Lernen nach Kapiteln</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Öffne ein Kapitel für seine Themen. Wissensfragen und Rechenaufgaben führen jeweils in eigene Lernstrecken.
          </p>
        </div>
        <div className="space-y-3">
          {CHAPTERS.map((chapter, index) => {
            const chapterTopics = topicsOf(chapter);
            const questionCount = mcQuestions.filter((q) => q.chapter === chapter).length;
            const practiceCount = calcKinds.filter((kind) => chapterTopics.some((topic) => topic.id === kind.topicId)).length;
            return (
              <details key={chapter} open={index === 0} className="group rounded-card border border-line bg-surface">
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 p-4">
                  <span className="flex h-9 min-w-14 items-center justify-center rounded-lg bg-brand px-2 text-sm font-bold text-brand-contrast">
                    Kapitel {chapter}
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block">{CHAPTER_NAME[chapter]}</strong>
                    <span className="mt-0.5 block text-xs text-muted">
                      {chapterTopics.length} Themen · {questionCount} Wissensfragen{practiceCount ? ` · ${practiceCount} Rechenarten` : ''}
                    </span>
                  </span>
                  <span className="ml-auto text-sm text-muted group-open:rotate-180" aria-hidden="true">⌄</span>
                </summary>
                <div className="border-t border-line px-4 pb-4 pt-3 sm:px-5">
                  <ul className="divide-y divide-line">
                    {chapterTopics.map((topic) => {
                      const count = mcQuestions.filter((q) => q.topicId === topic.id).length;
                      const topicKinds = calcKinds.filter((kind) => kind.topicId === topic.id);
                      return (
                        <li key={topic.id} className="py-3 first:pt-1 last:pb-1">
                          <h3 className="font-semibold">{topic.title}</h3>
                          <p className="mt-1 text-sm text-muted">Schwerpunkte: {topic.slides}</p>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                            <a className="underline underline-offset-2" href={`#/lernen/${topic.id}`}>
                              Wissensfragen üben ({count})
                            </a>
                            {topicKinds.map((kind) => (
                              <a key={kind.id} className="underline underline-offset-2" href={`#/rechnen/${kind.id}`}>
                                Rechnen: {kind.title}
                              </a>
                            ))}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <a className="mt-4 inline-block rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast no-underline" href={`#/lernen/kapitel-${chapter}`}>
                    Alle Wissensfragen aus Kapitel {chapter}
                  </a>
                </div>
              </details>
            );
          })}
        </div>
      </section>

      <section className="mt-10 border-t border-line pt-8" aria-labelledby="werkzeuge-heading">
        <h2 id="werkzeuge-heading" className="text-2xl font-bold">Übungswerkzeuge</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">Einzelne Aufgabentypen und Werkzeuge bleiben jederzeit direkt erreichbar.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {practiceTools.map((tool) => (
            <li key={tool.href} className="rounded-card border border-line bg-surface p-4">
              <h3 className="font-bold">{tool.title}</h3>
              <p className="mt-1 text-sm text-muted">{tool.text}</p>
              <a href={tool.href} className="mt-3 inline-block rounded-lg border border-line px-3 py-2 text-sm font-semibold no-underline">Öffnen</a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10 border-t border-line pt-8" aria-labelledby="pruefen-heading">
        <h2 id="pruefen-heading" className="text-2xl font-bold">Prüfen</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">Prüfungsmodus und Abnahme sind getrennt vom Lernen nach Kapiteln.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {examOptions.map((option) => (
            <li key={option.href} className="rounded-card border border-brand/40 bg-surface p-4">
              <h3 className="font-bold">{option.title}</h3>
              <p className="mt-1 text-sm text-muted">{option.text}</p>
              <a href={option.href} className="mt-3 inline-block rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast no-underline">Starten</a>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-8 border-t border-line pt-5 text-sm text-muted">
        <a href="#/feedback" className="underline underline-offset-2">Feedback zum Trainer geben</a>
        {' · '}Keine Anmeldung im Trainer, kein Tracking.
      </p>
    </>
  );
}
