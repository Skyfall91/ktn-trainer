// Wissensfragen pro Kapitel (Daten: questions.json). correct: Indizes der richtigen Optionen.
import data from './questions.json';
import caseData from './aufgaben/fragen/fallfragen.json';

export type Chapter = string;
export const CHAPTER_NAME: Record<string, string> = {
  '01': 'Grundbegriffe',
  '02': 'OSI und TCP/IP',
  '03': 'IP, Subnetze, DHCP',
  '04': 'Fragmentierung, ICMP, ARP',
  '05': 'IPv6',
  '06': 'TCP und UDP',
  '07': 'DNS',
  '08': 'E-Mail',
  '09': 'LAN und Routing',
  '10': 'Netzsicherheit',
  '11': 'Wireshark und Befehle',
};
/** Kapitel der vollständigen Probeklausur */
export const FULL_EXAM_CHAPTERS = Object.keys(CHAPTER_NAME).sort();

export interface McQuestion {
  id: string;
  chapter: Chapter;
  /** Thema, siehe content/topics.ts */
  topicId: string;
  question: string;
  options: string[];
  correct: number[];
  multi?: boolean;
  explanation: string;
  /** Optionale Begründung je Antwortoption, in derselben Reihenfolge wie options. */
  optionFeedback?: string[];
  /** Fallfrage, die nur bei aktivierter Ergänzung in die Probeklausur kommt. */
  examStyle?: boolean;
}

function quotedChoices(q: McQuestion) {
  return q.correct.map((i) => `„${q.options[i]}“`).join('; ');
}

function explainQuestion(q: McQuestion) {
  const selectionRule = q.multi
    ? 'Prüfe jede Aussage einzeln: Markiere alle zutreffenden Antworten und lasse alle falschen frei.'
    : 'Prüfe jede Option an der Frage: Genau diese Antwort erfüllt die gesuchte Bedingung.';
  return `Kernidee: ${q.explanation} Richtige Antwort(en): ${quotedChoices(q)}. ${selectionRule}`;
}

function explainOption(q: McQuestion, index: number) {
  const option = `„${q.options[index]}“`;
  if (q.correct.includes(index)) return `${option} ist eine richtige Auswahl. ${q.explanation}`;
  return `${option} ist hier nicht richtig. Richtig ist/sind: ${quotedChoices(q)}. ${q.explanation}`;
}

export const mcQuestions: McQuestion[] = ([...(data as McQuestion[]), ...(caseData as McQuestion[])].map((q) => ({
  ...q,
  explanation: explainQuestion(q),
  optionFeedback: q.options.map((_, i) => q.optionFeedback?.[i] ?? explainOption(q, i)),
})));
