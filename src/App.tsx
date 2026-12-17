import { useEffect, useState, type ReactNode } from 'react';
import { config } from './config';
import { Layout } from './components/Layout';
import { AbnahmeList, AbnahmePage } from './pages/AbnahmePage';
import { AbnahmeSimulationPage } from './pages/AbnahmeSimulationPage';
import { CalcList, CalcPage, SubnetTool } from './pages/CalcPage';
import { ExamPage } from './pages/ExamPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { SharePage } from './pages/SharePage';
import { Home } from './pages/Home';
import { LearnPage } from './pages/LearnPage';
import { MistakeTrainerPage } from './pages/MistakeTrainerPage';
import { PraktikumPage } from './pages/PraktikumPage';
import { ProgressPage } from './pages/ProgressPage';
import { RandomPage } from './pages/RandomPage';

// Hash-Routing: funktioniert statisch ueberall, auch in iFrames und LMS-Paketen.
function safeHash() {
  const hash = location.hash || '#/';
  return hash;
}

function useRoute() {
  const [hash, setHash] = useState(safeHash);
  useEffect(() => {
    const on = () => {
      setHash(safeHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash.replace(/^#/, '').split('/').filter(Boolean).map((part) => part.split('?')[0]);
}

function route(page?: string, id?: string): ReactNode {
  switch (page) {
    case 'rechnen':
      return id ? <CalcPage key={id} id={id} /> : <CalcList />;
    case 'rechner':
      return <SubnetTool />;
    case 'abnahme':
      return id === 'simulation' ? <AbnahmeSimulationPage /> : id ? <AbnahmePage key={id} id={id} /> : <AbnahmeList />;
    case 'feedback':
      return <FeedbackPage />;
    case 'teilen':
      return <SharePage />;
    case 'praktikum':
      return <PraktikumPage />;
    case 'pruefung':
      return <ExamPage key="neu" />;
    case 'klausur':
      return <ExamPage key={id} archiveId={id} />;
    case 'zufall':
      return <RandomPage />;
    case 'fehler':
      return <MistakeTrainerPage topicId={id} />;
    case 'fortschritt':
      return <ProgressPage />;
    case 'lernen': {
      const chapterId = id?.match(/^kapitel-(\d{2})$/)?.[1];
      return <LearnPage key={id ?? 'alle'} topicId={chapterId ? undefined : id} chapterId={chapterId} />;
    }
    default:
      return <Home />;
  }
}

const PAGE_TITLE: Record<string, string> = {
  rechnen: 'Rechnen',
  rechner: 'Subnetzrechner',
  abnahme: 'Praktikumsabnahme',
  praktikum: 'Befehle und Filter',
  pruefung: 'Prüfungsmodus',
  klausur: 'Vergangene Klausur',
  fortschritt: 'Fortschritt',
  lernen: 'Wissensfragen lernen',
  fehler: 'Fehlertrainer',
  zufall: 'Zufallsmodus',
  feedback: 'Feedback',
  teilen: 'QR-Code zum Teilen',
};

export function App() {
  const [page, id] = useRoute();
  // Barrierefreiheit: Seitentitel je Seite (WCAG 2.4.2) und Fokus auf den Inhalt nach Seitenwechsel (2.4.3)
  useEffect(() => {
    const base = config.title || config.appName;
    document.title = page && PAGE_TITLE[page] ? `${PAGE_TITLE[page]} · ${base}` : base;
    const main = document.getElementById('main');
    const first = [...document.querySelectorAll<HTMLElement>('#main')][0];
    if (main && first) {
      main.setAttribute('tabindex', '-1');
      if (id !== undefined || page) main.focus({ preventScroll: true });
    }
  }, [page, id]);
  return <Layout>{route(page, id)}</Layout>;
}
