// Offene Fragen zur Praktikumsabnahme: selbst erklären, dann mit der Musterantwort vergleichen.
import data from './open.json';
import extraData from './abnahme.json';
import { abnahmeSteps } from './abnahmeSteps';

export type OpenQuestionOrigin = 'checkliste' | 'ableitung' | 'ergänzung';
export type OpenQuestionKind = 'praktisch' | 'rechnen' | 'konzept';

interface OpenQuestionStepBase {
  prompt: string;
  output: string;
  explanation: string;
  commonMistakes?: { contains: string; feedback: string }[];
}

export interface CommandQuestionStep extends OpenQuestionStepBase {
  answerMode?: 'command';
  placeholder: string;
  expectedInput: string;
  acceptedInputs: string[];
}

export interface ChoiceQuestionStep extends OpenQuestionStepBase {
  answerMode: 'mc';
  options: string[];
  correctOptions: number[];
  optionFeedback?: string[];
}

export type OpenQuestionStep = CommandQuestionStep | ChoiceQuestionStep;

export interface OpenQuestion {
  id: string;
  chapter: string;
  topicId: string;
  question: string;
  answer: string;
  sourceType?: OpenQuestionOrigin;
  kind?: OpenQuestionKind;
  sources?: string[];
  followUps?: string[];
  captureUrl?: string;
  captureLabel?: string;
  fallbackCaptureUrl?: string;
  steps?: OpenQuestionStep[];
}

const questionMeta: Record<string, Partial<OpenQuestion>> = {
  'o03-1pqle2w': {
    sourceType: 'checkliste',
    kind: 'praktisch',
    sources: ['Checkliste Praktikum 1, S. 2', 'KTN-Folie 03, PDF-S. 31–38', 'KTN-Folie 05, PDF-S. 10–13'],
    followUps: ['Wie erkennst du, zu welcher Schnittstelle eine Adresse gehört?', 'Worin unterscheiden sich private, Link-Local- und globale Adressen?'],
  },
  'o04-11em2ru': {
    sourceType: 'checkliste',
    kind: 'konzept',
    sources: ['Checkliste Praktikum 1, S. 2', 'KTN-Folie 04, PDF-S. 31–36'],
    followUps: ['Wie viele Bits hat eine MAC-Adresse?', 'Warum reicht eine MAC-Adresse für Routing über mehrere Netze nicht aus?'],
  },
  'o03-1uadk9e': {
    sourceType: 'checkliste',
    kind: 'praktisch',
    sources: ['Checkliste Praktikum 1, S. 2', 'KTN-Folie 03, PDF-S. 34–38'],
    followUps: ['Wofür stehen die vier Buchstaben DORA?', 'Welche Angaben kann der DHCP-Server zusätzlich zur Adresse verteilen?'],
  },
  'o04-1h14p19': {
    sourceType: 'ableitung',
    kind: 'konzept',
    sources: ['KTN-Folie 02, PDF-S. 28–36', 'KTN-Folie 04, PDF-S. 31–36'],
    followUps: ['Welche Adresse ändert sich an jedem Router?', 'Für welchen Abschnitt gilt die Ethernet-Zieladresse?'],
  },
  'o03-18sq9py': {
    sourceType: 'checkliste',
    kind: 'rechnen',
    sources: ['Checkliste Praktikum 1, S. 2', 'KTN-Folie 03, PDF-S. 20–29'],
    followUps: ['Wie bestimmst du aus IP und Maske die Netzadresse?', 'Welche Sonderfälle haben /31 und /32?'],
  },
  'o09-1aot1l8': {
    sourceType: 'ergänzung',
    kind: 'konzept',
    sources: ['KTN-Folie 09 (Archiv 2025/26), PDF-S. 13–17 und 22–24'],
    followUps: ['Auf welcher Adressebene entscheidet ein Switch?', 'Warum braucht ein Router je verbundenem Netz ein Interface?'],
  },
  'o11-18z1ej': {
    sourceType: 'checkliste',
    kind: 'praktisch',
    sources: ['Checkliste Praktikum 2, S. 3', 'KTN-Folie 03, PDF-S. 31–38'],
    followUps: ['Wie prüfst du zuerst, welche IP-Adresse jeder Name liefert?', 'Was bedeutet ein Timeout bei traceroute?'],
  },
  'o07-1ay1otw': {
    sourceType: 'checkliste',
    kind: 'konzept',
    sources: ['Checkliste Praktikum 1, S. 4', 'KTN-Folie 07 (Archiv 2025/26), PDF-S. 20–52'],
    followUps: ['Wie unterscheiden sich rekursiver Resolver und autoritativer Server?', 'Was bewirkt die TTL eines DNS-Records?'],
  },
  'o07-64ruur': {
    sourceType: 'checkliste',
    kind: 'praktisch',
    sources: ['Checkliste Praktikum 1, S. 4', 'KTN-Folie 07 (Archiv 2025/26), PDF-S. 43–65'],
    followUps: ['Welcher MX-Präferenzwert wird zuerst versucht?', 'Welche Information liefert die SOA-Seriennummer?'],
  },
  'o11-9an03p': {
    sourceType: 'checkliste',
    kind: 'praktisch',
    sources: ['Checkliste Praktikum 1, S. 3', 'Checkliste Praktikum 2, S. 1–4', 'KTN-Laborordnung'],
    followUps: ['Was zeigen Paketliste, Details und Byte-Ansicht?', 'Wann ist ein Mitschnitt zulässig?'],
  },
  'o05-3g2sbj': {
    sourceType: 'checkliste',
    kind: 'konzept',
    sources: ['Checkliste Praktikum 2, S. 1', 'KTN-Folie 05, PDF-S. 17–27 und 33–40'],
    followUps: ['Warum braucht IPv6 keinen Broadcast?', 'Wer fragmentiert ein zu großes IPv6-Paket?'],
  },
  'o04-1jk6q2l': {
    sourceType: 'checkliste',
    kind: 'praktisch',
    sources: ['Checkliste Praktikum 2, S. 1–2', 'KTN-Folie 04, PDF-S. 31–36'],
    followUps: ['Wann wird eine ARP-Anfrage als Broadcast gesendet?', 'Welche MAC-Adresse wird für ein entferntes Ziel gesucht?'],
  },
  'o05-vjld3': {
    sourceType: 'checkliste',
    kind: 'konzept',
    sources: ['Checkliste Praktikum 2, S. 2', 'KTN-Folie 05, PDF-S. 33–36'],
    followUps: ['Welche ICMPv6-Nachrichten gehören zur Nachbarerkennung?', 'Was prüft DAD vor der Adressverwendung?'],
  },
  'o06-1i6xykx': {
    sourceType: 'checkliste',
    kind: 'konzept',
    sources: ['Checkliste Praktikum 2, S. 2', 'KTN-Folie 06 (Archiv 2025/26), PDF-S. 18–42'],
    followUps: ['Welche Garantien bietet TCP, die UDP nicht bietet?', 'Warum kann DNS trotzdem UDP verwenden?'],
  },
  'o06-884goe': {
    sourceType: 'checkliste',
    kind: 'konzept',
    sources: ['Checkliste Praktikum 2, S. 2', 'KTN-Folie 01, PDF-S. 23–35', 'KTN-Folie 06 (Archiv 2025/26), PDF-S. 8–17'],
    followUps: ['Was ordnet eine Portnummer einem Prozess zu?', 'Können TCP und UDP dieselbe Portnummer verwenden?'],
  },
  'o08-1eyhgly': {
    sourceType: 'checkliste',
    kind: 'konzept',
    sources: ['Checkliste Praktikum 2, S. 2–3', 'KTN-Folie 08 (Archiv 2025/26), PDF-S. 6–18'],
    followUps: ['Welche Rolle hat der MX-Record?', 'Welche Protokolle dienen dem Abruf statt dem Versand?'],
  },
  'o08-1monayc': {
    sourceType: 'checkliste',
    kind: 'praktisch',
    sources: ['Checkliste Praktikum 2, S. 2–3', 'KTN-Folie 08 (Archiv 2025/26), PDF-S. 36–41'],
    followUps: ['Warum beendet ein einzelner Punkt die SMTP-Dateneingabe?', 'Wie sähe ein einfacher POP3-Abruf aus?'],
  },
  'o10-1ozhc8m': {
    sourceType: 'checkliste',
    kind: 'praktisch',
    sources: ['Checkliste Praktikum 2, S. 3', 'KTN-Folie 08 (Archiv 2025/26), PDF-S. 30–35', 'KTN-Folie 10 (Archiv 2025/26), PDF-S. 21–36'],
    followUps: ['Welche Teile der Verbindung bleiben trotz TLS sichtbar?', 'Was kann ein passender Sitzungsschlüssel zusätzlich sichtbar machen?'],
  },
  'o05-1gztgsm': {
    sourceType: 'ableitung',
    kind: 'konzept',
    sources: ['KTN-Folie 05, PDF-S. 8–13 und 38–40'],
    followUps: ['Warum stehen IPv6-Literale in URLs in eckigen Klammern?', 'Welche Teile eines Verbindungswegs müssen IPv6 unterstützen?'],
  },
  'o02-1iv5q7z': {
    sourceType: 'checkliste',
    kind: 'konzept',
    sources: ['Checkliste Praktikum 2, S. 3', 'KTN-Folie 02, PDF-S. 28–36', 'KTN-Folie 03, PDF-S. 51–55'],
    followUps: ['Worin unterscheiden sich Frame-Länge und IP-Gesamtlänge?', 'Wie beeinflussen MTU und Header die Größe?'],
  },
  'o03-15546g5': {
    sourceType: 'checkliste',
    kind: 'konzept',
    sources: ['Checkliste Praktikum 1, S. 3', 'KTN-Folie 03, PDF-S. 5–6 und 46–48'],
    followUps: ['Ist TTL eine Zeitangabe in Sekunden?', 'Welche ICMP-Meldung kommt bei abgelaufener TTL?'],
  },
  'o02-1o44ix9': {
    sourceType: 'checkliste',
    kind: 'rechnen',
    sources: ['Checkliste Praktikum 2, S. 3', 'KTN-Folie 02, PDF-S. 38–43'],
    followUps: ['Warum wird Byte vor einer Bitrate mit acht multipliziert?', 'Warum ist RTT/2 nur eine Näherung?'],
  },
  'o11-uikd33': {
    sourceType: 'checkliste',
    kind: 'praktisch',
    sources: ['Checkliste Praktikum 2, S. 1–4', 'KTN-Folie 02, PDF-S. 28–36'],
    followUps: ['Wie grenzt du eine einzelne Verbindung ein?', 'Wie ordnest du die Protokolle in der Paketdetailansicht?'],
    captureUrl: './examples/ktn-three-way-handshake.pcap',
  },
  'ab-pdu-kapselung': {
    captureUrl: './examples/ktn-three-way-handshake.pcap',
    captureLabel: 'Synthetischen TCP- und HTTP-Mitschnitt öffnen oder herunterladen',
  },
  'ab-wireshark-bereiche': {
    captureUrl: './examples/ktn-three-way-handshake.pcap',
    captureLabel: 'Synthetischen TCP-Mitschnitt für die Wireshark-Ansicht öffnen',
  },
  'ab-tcp-abbau': {
    captureUrl: './examples/ktn-three-way-handshake.pcap',
    captureLabel: 'Synthetischen TCP-Handshake und Verbindungsabbau öffnen',
  },
  'o11-1001klx': {
    sourceType: 'checkliste',
    kind: 'praktisch',
    sources: ['Checkliste Praktikum 1, S. 3'],
    followUps: [
      'Wie unterscheiden sich die Routen zu ktdsap1.local und ktdsap1.th6?',
      'Welche Einschränkungen hat ping -R gegenüber einer Messung aus der Gegenrichtung?',
      'Welche Zeile der Routingtabelle bestimmt das verwendete Interface?',
    ],
  },
  'o04-1wu20xc': {
    sourceType: 'checkliste',
    kind: 'praktisch',
    sources: ['Checkliste Praktikum 2, S. 2', 'KTN-Folie 04, PDF-S. 8–20'],
    followUps: [
      'Was bedeuten Identification, MF und Fragment Offset?',
      'Wie rechnest du den Offset in Byte um?',
      'An welchem Gerät werden IPv4-Fragmente wieder zusammengesetzt?',
    ],
    captureUrl: './examples/ktn-ipv4-fragmentierung.pcap',
  },
  'o06-l22g21': {
    sourceType: 'checkliste',
    kind: 'praktisch',
    sources: ['Checkliste Praktikum 2, S. 2'],
    followUps: [
      'Welche Flags siehst du in jedem der drei Pakete?',
      'Wie hängen SYN-Sequenznummer und ACK-Nummer zusammen?',
      'Wie würdest du die Verbindung mit einem Wireshark-Anzeigefilter finden?',
    ],
    captureUrl: './examples/ktn-loopback-live.pcapng',
    captureLabel: 'Echten Loopback-Mitschnitt in Wireshark öffnen oder herunterladen',
    fallbackCaptureUrl: './examples/ktn-three-way-handshake.pcap',
  },
};

export const openQuestions: OpenQuestion[] = [
  ...data.map((q) => ({ ...q, ...questionMeta[q.id], steps: abnahmeSteps[q.id] })),
  ...(extraData as OpenQuestion[]).map((q) => ({ ...q, steps: abnahmeSteps[q.id] })),
];
