// Rechen- und Leseaufgaben mit festen Zahlenvarianten. Jede Variante ist aus ihrer ID
// reproduzierbar (wichtig für Fehlertrainer und Klausur nach Neuladen).

export interface CalcField {
  label: string;
  answer: string;
  /** Auswahl statt Eingabefeld */
  options?: string[];
  unit?: string;
}

export interface CalcTask {
  id: string;
  kind: string;
  topicId: string;
  level: 1 | 2 | 3;
  title: string;
  text: string;
  /** Terminalausgabe oder Tabelle */
  code?: string;
  fields: CalcField[];
  /** Rechenweg */
  solution: string;
}

type R = () => number;
type Draft = Pick<CalcTask, 'text' | 'code' | 'fields' | 'solution'>;

export interface CalcKind {
  id: string;
  topicId: string;
  level: 1 | 2 | 3;
  title: string;
  text: string;
  make: (r: R) => Draft;
}

function rng(seed: number): R {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const int = (r: R, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
const one = <T,>(r: R, list: T[]) => list[Math.floor(r() * list.length)];

export const ipText = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
export const maskOf = (prefix: number) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0);
export const ipNumber = (a: number, b: number, c: number, d: number) => ((a << 24) | (b << 16) | (c << 8) | d) >>> 0;
const de = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');

/** Kürzeste Schreibweise: führende Nullen weg, längste Folge von Null-Gruppen einmal als :: */
export function shortIpv6(long: string): string {
  const groups = long.split(':').map((g) => g.replace(/^0+(?=.)/, ''));
  let start = -1;
  let length = 1;
  for (let i = 0; i < 8; i++) {
    let n = 0;
    while (groups[i + n] === '0') n++;
    if (n > length) [start, length] = [i, n];
  }
  return start < 0 ? groups.join(':') : `${groups.slice(0, start).join(':')}::${groups.slice(start + length).join(':')}`;
}

export const calcKinds: CalcKind[] = [
  {
    id: 'netz',
    topicId: '03-subnetze',
    level: 2,
    title: 'Netzadresse, Broadcast und Hosts',
    text: 'Aus IP-Adresse und Präfix Maske, Netz, Broadcast und Hostzahl bestimmen.',
    make: (r) => {
      const prefix = int(r, 18, 29);
      const privateRange = one(r, ['10/8', '172.16/12', '192.168/16']);
      const ip = privateRange === '10/8'
        ? ipNumber(10, int(r, 0, 255), int(r, 0, 255), int(r, 1, 254))
        : privateRange === '172.16/12'
          ? ipNumber(172, int(r, 16, 31), int(r, 0, 255), int(r, 1, 254))
          : ipNumber(192, 168, int(r, 0, 255), int(r, 1, 254));
      const mask = maskOf(prefix);
      const net = (ip & mask) >>> 0;
      const bc = (net | ~mask) >>> 0;
      const hosts = 2 ** (32 - prefix) - 2;
      return {
        text: `Eine Schnittstelle hat die Adresse ${ipText(ip)}/${prefix}.`,
        fields: [
          { label: 'Subnetzmaske', answer: ipText(mask) },
          { label: 'Netzadresse', answer: ipText(net) },
          { label: 'Broadcast-Adresse', answer: ipText(bc) },
          { label: 'Nutzbare Hosts', answer: String(hosts) },
        ],
        solution: `/${prefix} = ${ipText(mask)}, es bleiben ${32 - prefix} Host-Bits. Netz = IP UND Maske, Broadcast = alle Host-Bits 1, Hosts = 2^${32 - prefix} − 2 = ${hosts}.`,
      };
    },
  },
  {
    id: 'plan',
    topicId: '03-subnetze',
    level: 3,
    title: 'Netz in Subnetze teilen',
    text: 'Wie viele Bits braucht man, welche Maske entsteht, wo beginnt ein Subnetz?',
    make: (r) => {
      const base = one(r, [8, 16, 24]);
      const count = base === 24 ? int(r, 3, 7) : int(r, 3, 20);
      const bits = Math.ceil(Math.log2(count));
      const prefix = base + bits;
      const net = base === 8 ? ipNumber(10, 0, 0, 0) : base === 16 ? ipNumber(172, 20, 0, 0) : ipNumber(192, 0, 2, 0);
      const size = 2 ** (32 - prefix);
      const nr = int(r, 2, count);
      const start = (net + (nr - 1) * size) >>> 0;
      return {
        text: `Das Netz ${ipText(net)}/${base} soll in mindestens ${count} gleich große Subnetze geteilt werden (mit so wenig Bits wie möglich).`,
        fields: [
          { label: 'Neue Subnetzmaske', answer: ipText(maskOf(prefix)) },
          { label: 'Nutzbare Hosts je Subnetz', answer: String(size - 2) },
          { label: `Netzadresse des ${nr}. Subnetzes`, answer: ipText(start) },
        ],
        solution: `${count} Subnetze brauchen ${bits} Bit (2^${bits} = ${2 ** bits}). Neues Präfix /${prefix}, Blockgröße ${size} Adressen. Subnetz ${nr} beginnt bei ${ipText(start)}.`,
      };
    },
  },
  {
    id: 'gleich',
    topicId: '03-subnetze',
    level: 1,
    title: 'Gleiches Subnetz oder Gateway?',
    text: 'Entscheiden, ob zwei Hosts direkt oder über das Gateway kommunizieren.',
    make: (r) => {
      const prefix = int(r, 25, 28);
      const size = 2 ** (32 - prefix);
      const c = int(r, 1, 200);
      const a = int(r, 1, 120);
      const same = r() < 0.5;
      const block = Math.floor(a / size) * size;
      const b = same ? block + ((a - block + 1 + int(r, 0, size - 3)) % size) : block + size + int(r, 1, size - 2);
      const direct = 'direkt (ARP nach B)';
      const gateway = 'über das Gateway (ARP nach dem Router)';
      return {
        text: `Host A: 198.51.100.${c}.${a}, Host B: 198.51.100.${c}.${b}, beide mit Präfix /${prefix}.`,
        fields: [
          { label: 'Netzadresse von A', answer: `198.51.100.${c}.${block}` },
          { label: 'Wie erreicht A den Host B?', answer: same ? direct : gateway, options: [direct, gateway] },
        ],
        solution: `Blockgröße ${size}: A liegt im Block ${block}–${block + size - 1}, B (.${b}) ${same ? 'ebenfalls' : 'außerhalb'}.`,
      };
    },
  },
  {
    id: 'frag',
    topicId: '04-frag',
    level: 3,
    title: 'IPv4-Fragmentierung',
    text: 'Anzahl, Offsets und Längen der Fragmente berechnen.',
    make: (r) => {
      const mtu = one(r, [576, 620, 1006, 1500]);
      const per = Math.floor((mtu - 20) / 8) * 8;
      const data = int(r, 2, 4) * per - 8 * int(r, 1, 30);
      const n = Math.ceil(data / per);
      const last = data - (n - 1) * per;
      return {
        text: `Ein Datagramm mit ${data} Byte Nutzdaten (IPv4-Header 20 Byte) soll über eine Strecke mit MTU ${mtu} Byte.`,
        fields: [
          { label: 'Anzahl Fragmente', answer: String(n) },
          { label: 'Nutzdaten im 1. Fragment', answer: String(per), unit: 'Byte' },
          { label: 'Fragment Offset des 2. Fragments (Feldwert)', answer: String(per / 8) },
          { label: 'Gesamtlänge des letzten Fragments', answer: String(last + 20), unit: 'Byte' },
        ],
        solution: `Je Fragment ${mtu} − 20 = ${mtu - 20} Byte, auf ein Vielfaches von 8 abgerundet: ${per}. ${data} Byte ergeben ${n} Fragmente, das letzte trägt ${last} Byte plus 20 Byte Header. Der Offset zählt in 8-Byte-Blöcken: ${per}/8 = ${per / 8}.`,
      };
    },
  },
  {
    id: 'zeit',
    topicId: '02-messen',
    level: 2,
    title: 'Übertragungszeit und Datenrate',
    text: 'Aus ping-Zeiten Mittelwert, Übertragungszeit und Rate bestimmen.',
    make: (r) => {
      const bytes = one(r, [4000, 8000, 10000, 12000]);
      const half = one(r, [100, 200, 400, 500, 800]);
      const mean = half * 2;
      const d = one(r, [20, 40, 60]);
      const rate = (bytes * 8) / half; // Bit je ms = kbit/s
      return {
        text: `Ein Paket mit ${bytes} Byte wird dreimal per ping gemessen. Rechne mit Übertragungszeit = mittlere Antwortzeit / 2.`,
        code: `time=${mean - d} ms\ntime=${mean + d} ms\ntime=${mean} ms`,
        fields: [
          { label: 'Mittlere Antwortzeit', answer: String(mean), unit: 'ms' },
          { label: 'Übertragungszeit', answer: String(half), unit: 'ms' },
          { label: 'Datenrate', answer: de(rate), unit: 'kbit/s' },
        ],
        solution: `Mittelwert ${mean} ms, halbiert ${half} ms. ${bytes} · 8 = ${bytes * 8} Bit; ${bytes * 8} Bit / ${half} ms = ${de(rate)} kbit/s.`,
      };
    },
  },
  {
    id: 'ipv6',
    topicId: '05-adressen',
    level: 2,
    title: 'IPv6 kürzen',
    text: 'Die kürzeste Schreibweise einer IPv6-Adresse angeben.',
    make: (r) => {
      const hex = () => int(r, 1, 0xfff).toString(16);
      const [p1, p2] = one(r, ['2001:db8', 'fe80:0', '2a02:908', 'fd00:12']).split(':');
      const groups = [p1, p2, hex(), hex(), hex(), hex(), hex(), hex()];
      const from = int(r, 2, 4);
      const zeros = int(r, 2, 3);
      for (let i = from; i < from + zeros; i++) groups[i] = '0';
      const long = groups.map((g) => g.padStart(4, '0')).join(':');
      const short = shortIpv6(long);
      return {
        text: 'Kürze die Adresse so weit wie möglich.',
        code: long,
        fields: [{ label: 'Kurzschreibweise', answer: short }],
        solution: `Führende Nullen jeder Gruppe streichen, die längste Folge von Null-Gruppen einmal durch :: ersetzen: ${short}.`,
      };
    },
  },
  {
    id: 'tcp',
    topicId: '06-tcp',
    level: 2,
    title: 'TCP: Sequenz- und Quittungsnummern',
    text: 'Handshake und erste Datenübertragung nachvollziehen.',
    make: (r) => {
      const x = int(r, 1, 90) * 100;
      const y = int(r, 100, 900) * 10;
      const n = int(r, 2, 120) * 5;
      return {
        text: `Der Client beginnt mit SEQ=${x}, der Server mit SEQ=${y}. Nach dem Handshake sendet der Client ${n} Byte Daten.`,
        fields: [
          { label: 'ACK im SYN+ACK des Servers', answer: String(x + 1) },
          { label: 'SEQ im dritten Paket (ACK des Clients)', answer: String(x + 1) },
          { label: 'ACK im dritten Paket', answer: String(y + 1) },
          { label: 'Quittungsnummer des Servers nach den Daten', answer: String(x + 1 + n) },
        ],
        solution: `SYN zählt wie ein Byte: Der Server quittiert ${x}+1, der Client ${y}+1. Nach ${n} Byte erwartet der Server Byte ${x + 1 + n}.`,
      };
    },
  },
  {
    id: 'soa',
    topicId: '07-records',
    level: 2,
    title: 'SOA-Ausgabe lesen',
    text: 'Nameserver, Verwalter und Änderungsdatum aus nslookup ablesen.',
    make: (r) => {
      const zone = `${one(r, ['beispiel', 'labor', 'campus', 'netzwerk', 'muster'])}.test`;
      const day = String(int(r, 1, 28)).padStart(2, '0');
      const month = String(int(r, 1, 12)).padStart(2, '0');
      const secondaries = int(r, 1, 3);
      const admin = one(r, ['hostmaster', 'admin', 'dnsmaster']);
      const ns = Array.from({ length: secondaries + 1 }, (_, i) => `${zone}  nameserver = ns${i + 1}.${zone}.`);
      return {
        text: 'Werte die Ausgabe aus.',
        code: `$ nslookup -type=SOA ${zone}\nNon-authoritative answer:\n${zone}\n  origin = ns1.${zone}\n  mail addr = ${admin}.${zone}\n  serial = 2025${month}${day}01\n  refresh = 86400\n  retry = 7200\n  expire = 3600000\n  minimum = 3600\n\nAuthoritative answers can be found from:\n${ns.join('\n')}`,
        fields: [
          { label: 'Primary Nameserver', answer: `ns1.${zone}` },
          { label: 'E-Mail-Adresse des Verwalters', answer: `${admin}@${zone}` },
          { label: 'Anzahl Secondary Nameserver', answer: String(secondaries) },
          { label: 'Datum der letzten Änderung (TT.MM.JJJJ)', answer: `${day}.${month}.2025` },
        ],
        solution: `origin = Primary. Im Feld mail addr steht der erste Punkt für @. ${secondaries + 1} NS-Einträge minus Primary = ${secondaries}. Die Seriennummer ist meist JJJJMMTT plus Zähler.`,
      };
    },
  },
  {
    id: 'route',
    topicId: '09-routing',
    level: 2,
    title: 'Routingtabelle: Longest Prefix Match',
    text: 'Die passende Zeile der Routingtabelle auswählen.',
    make: (r) => {
      const a = int(r, 10, 99);
      const rows = [
        ['10.0.0.0/8', 'eth1'],
        [`10.${a}.0.0/16`, 'eth2'],
        [`10.${a}.${a}.0/24`, 'eth3'],
        ['0.0.0.0/0', 'wan0'],
      ];
      const which = int(r, 0, 3);
      const dest = [`10.${a + 1}.${int(r, 1, 200)}.7`, `10.${a}.${a + 1}.${int(r, 1, 200)}`, `10.${a}.${a}.${int(r, 1, 200)}`, `${int(r, 20, 99)}.${a}.${a}.5`][which];
      return {
        text: `Der Router erhält ein Paket an ${dest}. Über welche Schnittstelle leitet er es weiter?`,
        code: ['Ziel               Schnittstelle', ...rows.map(([n, i]) => `${n.padEnd(19)}${i}`)].join('\n'),
        fields: [{ label: 'Schnittstelle', answer: rows[which][1], options: ['eth1', 'eth2', 'eth3', 'wan0'] }],
        solution: `Unter allen passenden Einträgen gewinnt das längste Präfix: ${rows[which][0]} → ${rows[which][1]}.`,
      };
    },
  },
  {
    id: 'ping',
    topicId: '11-befehle',
    level: 1,
    title: 'ping-Befehl rekonstruieren',
    text: 'Aus der Ausgabe auf die Optionen schließen.',
    make: (r) => {
      const count = int(r, 2, 6);
      const size = one(r, [1000, 2000, 4000, 8000, 12000]);
      const host = `${one(r, ['www', 'mail', 'ftp'])}.beispiel.test`;
      return {
        text: 'Mit welchen Optionen wurde ping unter Linux oder macOS aufgerufen?',
        code: [
          `PING ${host} (203.0.113.9): ${size} data bytes`,
          ...Array.from({ length: count }, (_, i) => `${size + 8} bytes from 203.0.113.9: icmp_seq=${i} ttl=55 time=${int(r, 20, 90)} ms`),
          `--- ${host} ping statistics ---`,
          `${count} packets transmitted, ${count} packets received, 0.0% packet loss`,
        ].join('\n'),
        fields: [
          { label: 'Wert hinter -c', answer: String(count) },
          { label: 'Wert hinter -s', answer: String(size) },
          { label: 'Größe der ICMP-Nachricht (Daten + ICMP-Header)', answer: String(size + 8), unit: 'Byte' },
        ],
        solution: `-c ist die Anzahl (${count}), -s die Datengröße (${size}). Mit 8 Byte ICMP-Header sind es ${size + 8} Byte.`,
      };
    },
  },
];

export const VARIANTS = 8;

export function calcTask(kind: CalcKind, nr: number): CalcTask {
  const seed = [...kind.id].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 11) + nr * 7919;
  return { id: `${kind.id}-${nr}`, kind: kind.id, topicId: kind.topicId, level: kind.level, title: kind.title, ...kind.make(rng(seed)) };
}

export const calcTasks: CalcTask[] = calcKinds.flatMap((k) => Array.from({ length: VARIANTS }, (_, i) => calcTask(k, i + 1)));

const norm = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/\.$/, '')
    .replace(/(byte|ms|kbit\/s)$/, '');

export function fieldRight(f: CalcField, value: string | undefined): boolean {
  if (value === undefined) return false;
  const a = norm(value);
  const b = norm(f.answer);
  if (a === b) return true;
  // Zahlen: Komma oder Punkt
  return /^\d+(,\d+)?$/.test(b) && /^\d+([.,]\d+)?$/.test(a) && Number(a.replace(',', '.')) === Number(b.replace(',', '.'));
}
