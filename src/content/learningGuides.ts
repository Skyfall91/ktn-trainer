export interface WorkedExampleGuide {
  title: string;
  intro: string;
  steps: string[];
  result: string;
}

/** Eigene Zahlenbeispiele, getrennt von den automatisch erzeugten Übungsaufgaben. */
export const workedExamples: Record<string, WorkedExampleGuide> = {
  netz: {
    title: 'Netzadresse, Broadcast und nutzbare Hosts',
    intro: 'Beispiel: 198.51.100.77/26. Diese Beispieladresse unterscheidet sich von der Aufgabe darunter.',
    steps: [
      'Ein IPv4-Präfix /26 bedeutet: 26 Netzbits und 32 − 26 = 6 Hostbits.',
      'Die Maske zu /26 ist 255.255.255.192. Im letzten Oktett sind die Blöcke jeweils 256 − 192 = 64 Adressen groß.',
      '77 liegt im Block 64 bis 127. Deshalb ist 198.51.100.64 die Netzadresse und 198.51.100.127 die Broadcast-Adresse.',
      'Für gewöhnliche Subnetze gilt: 2⁶ − 2 = 62 nutzbare Hostadressen. Netz- und Broadcast-Adresse werden abgezogen.',
    ],
    result: 'Maske 255.255.255.192 · Netz .64 · Broadcast .127 · 62 nutzbare Hosts.',
  },
  plan: {
    title: 'Ein Netz in gleich große Subnetze teilen',
    intro: 'Beispiel: 198.51.100.0/24 soll in mindestens fünf gleich große Subnetze geteilt werden.',
    steps: [
      'Finde die kleinste Bitzahl b, für die 2ᵇ mindestens fünf ist: 2² = 4 reicht nicht, 2³ = 8 reicht. Also werden 3 Bits ausgeliehen.',
      'Das Präfix wird /24 + 3 = /27. Die neue Maske lautet 255.255.255.224.',
      'Es bleiben 32 − 27 = 5 Hostbits. Jedes Subnetz hat 2⁵ = 32 Gesamtadressen und gewöhnlich 30 nutzbare Hosts.',
      'Die Blockgröße beträgt 256 − 224 = 32. Die Subnetznetze beginnen bei .0, .32, .64, .96, .128 und so weiter.',
    ],
    result: 'Es entstehen 8 mögliche Subnetze. Das vierte beginnt bei 198.51.100.96/27.',
  },
  gleich: {
    title: 'Direkter Weg oder über das Gateway?',
    intro: 'Beispiel: A = 198.51.100.70/27 und B = 198.51.100.110/27.',
    steps: [
      'Wandle /27 in 255.255.255.224 um. Die Blockgröße im letzten Oktett beträgt 256 − 224 = 32.',
      'A liegt im Block .64 bis .95; seine Netzadresse ist also 198.51.100.64.',
      'B liegt im nächsten Block .96 bis .127. Die Netzadressen unterscheiden sich, deshalb sind A und B nicht im selben Subnetz.',
      'Für ein Ziel außerhalb des eigenen Subnetzes sendet A den Ethernet-Frame an das Gateway. Per ARP ermittelt A die MAC-Adresse des Routers.',
    ],
    result: 'A erreicht B über das Gateway; A fragt per ARP nach der MAC-Adresse des Routers.',
  },
  frag: {
    title: 'IPv4-Datagramm fragmentieren',
    intro: 'Beispiel: 2.000 Byte Nutzdaten, IPv4-Header 20 Byte, MTU 1.280 Byte.',
    steps: [
      'Ziehe den Header von der MTU ab: 1.280 − 20 = 1.260 Byte Platz für Nutzdaten.',
      'Alle nicht letzten Fragmente brauchen eine Nutzdatenlänge, die durch 8 teilbar ist. Runde 1.260 auf 1.256 Byte ab.',
      '2.000 Byte passen in zwei Fragmente: 1.256 Byte im ersten und 744 Byte im letzten. Das letzte Fragment hat insgesamt 744 + 20 = 764 Byte.',
      'Der Offset zählt 8-Byte-Blöcke: 1.256 / 8 = 157 für das zweite Fragment. MF ist beim ersten 1 und beim letzten 0.',
    ],
    result: '2 Fragmente · Nutzdaten: 1.256 und 744 Byte · Offset des zweiten: 157 · Gesamtlänge des letzten: 764 Byte.',
  },
  zeit: {
    title: 'RTT, Übertragungszeit und Datenrate',
    intro: 'Beispiel: Ein Paket mit 6.000 Byte hat Ping-Antwortzeiten von 100, 140 und 120 ms.',
    steps: [
      'Berechne den Mittelwert der drei Antwortzeiten: (100 + 140 + 120) / 3 = 120 ms RTT.',
      'Wenn die Aufgabe eine symmetrische Verbindung annimmt, ist die einfache Übertragungszeit RTT / 2 = 60 ms.',
      'Wandle Byte in Bit um: 6.000 · 8 = 48.000 Bit.',
      'Teile die Bitzahl durch 60 ms. Bit/ms entspricht kbit/s: 48.000 / 60 = 800 kbit/s.',
    ],
    result: 'Mittlere RTT 120 ms · angenommene einfache Zeit 60 ms · Datenrate 800 kbit/s.',
  },
  ipv6: {
    title: 'IPv6-Adressen korrekt kürzen',
    intro: 'Beispiel: 2001:0db8:ffff:0000:0000:0000:1234:5678.',
    steps: [
      'Teile die Adresse in ihre acht 16-Bit-Gruppen, getrennt durch Doppelpunkte.',
      'Streiche in jeder Gruppe führende Nullen: 0db8 wird db8 und 0000 wird 0.',
      'Suche die längste zusammenhängende Folge von Null-Gruppen. Hier sind es drei Gruppen hintereinander.',
      'Ersetze diese Folge genau einmal durch ::. Eine einzelne Null-Gruppe darf auch als 0 stehen bleiben.',
    ],
    result: '2001:db8:ffff::1234:5678.',
  },
  tcp: {
    title: 'TCP-Sequenz- und Quittungsnummern',
    intro: 'Beispiel: Client-ISN 12.345, Server-ISN 54.321, danach sendet der Client 137 Byte.',
    steps: [
      'Der Client sendet SYN mit SEQ 12.345. Ein SYN belegt eine Sequenznummer.',
      'Der Server bestätigt im SYN+ACK mit ACK 12.346 und sendet seinen SYN mit SEQ 54.321.',
      'Der dritte Handshake-Schritt hat beim Client SEQ 12.346 und ACK 54.322, weil auch der Server-SYN eine Sequenznummer belegt.',
      'Nach 137 Datenbyte erwartet der Server das nächste Byte bei 12.346 + 137 = 12.483; genau das bestätigt sein ACK.',
    ],
    result: 'SYNs zählen je eine Sequenznummer; Nutzdaten erhöhen die nächste ACK-Nummer um ihre Bytezahl.',
  },
  soa: {
    title: 'Eine SOA-Ausgabe lesen',
    intro: 'Beispiel: origin = ns1.lernzone.example, mail addr = hostmaster.lernzone.example, serial = 2025102304.',
    steps: [
      'origin nennt den primären Nameserver der Zone: ns1.lernzone.example.',
      'Im SOA-Feld mail addr wird der erste Punkt als @ gelesen: hostmaster@lernzone.example.',
      'Zähle die NS-Einträge. Bei ns1, ns2 und ns3 ist ns1 primär; ns2 und ns3 sind zwei Secondary Nameserver.',
      'Die ersten acht Ziffern der üblichen Seriennummer 2025102304 ergeben das Datum 23.10.2025; 04 ist der Änderungszähler des Tages.',
    ],
    result: 'Primary ns1.lernzone.example · Verwalter hostmaster@lernzone.example · 2 Secondaries · 23.10.2025.',
  },
  route: {
    title: 'Longest Prefix Match anwenden',
    intro: 'Beispiel: Ziel 198.51.100.42. Die Tabelle enthält 198.51.0.0/16 → eth1, 198.51.100.0/24 → eth2 und 0.0.0.0/0 → wan0.',
    steps: [
      'Prüfe, welche Tabellenpräfixe zum Ziel 198.51.100.42 passen. Hier passen /16, /24 und die Standardroute /0.',
      'Vergleiche die Präfixlängen der passenden Zeilen. Eine größere Zahl bedeutet ein genaueres, längeres Netzpräfix.',
      'Die /24-Route ist genauer als /16 und /0. Für diese Weiterleitung wird deshalb eth2 verwendet.',
    ],
    result: 'Die passende Schnittstelle ist eth2, weil /24 das längste passende Präfix ist.',
  },
  ping: {
    title: 'Einen ping-Befehl aus der Ausgabe rekonstruieren',
    intro: 'Beispielausgabe: sieben Antworten; jede zeigt 508 Byte inklusive 8 Byte ICMP-Header.',
    steps: [
      'Die Zahl der Antwortzeilen zeigt hier den Wert für -c: sieben gesendete Echo-Anfragen.',
      'Von 508 Byte Gesamtgröße ziehst du den 8-Byte-ICMP-Header ab. Die Datengröße für -s ist 500 Byte.',
      'Setze die Werte in die Optionen ein: -c 7 begrenzt die Anzahl, -s 500 setzt die Datenmenge pro Anfrage.',
      'Unter Linux und macOS lautet der Beispielaufruf: ping -c 7 -s 500 docs.example.',
    ],
    result: '-c 7 · -s 500 · Beispielbefehl: ping -c 7 -s 500 docs.example.',
  },
  'subnet-tool': {
    title: 'Den Subnetzrechner verwenden und Ergebnisse prüfen',
    intro: 'Beispiel: 192.0.2.77/27. Die Beispielwerte sind getrennt von der Adresse, die du im Rechner eingibst.',
    steps: [
      'Gib eine IPv4-Adresse und ihr Präfix ein, zum Beispiel 192.0.2.77/27.',
      'Der Rechner wandelt /27 in die Maske 255.255.255.224 um. Die Blockgröße beträgt 32 Adressen.',
      '77 liegt zwischen 64 und 95. Daraus folgen Netzadresse 192.0.2.64 und Broadcast-Adresse 192.0.2.95.',
      'Die Hostadressen reichen von .65 bis .94. Das sind 2⁵ − 2 = 30 nutzbare Adressen.',
    ],
    result: 'Netz .64 · Broadcast .95 · Hostbereich .65–.94 · 30 nutzbare Hosts.',
  },
};

export interface WorkedExampleAccess {
  firstVisit: boolean;
  availableToday: boolean;
}

export interface WorkedExampleUsage {
  seen: string[];
  lastViewedDay: Record<string, string>;
}

const STORAGE_KEY = 'ktn:worked-example-usage';
let memoryUsage: WorkedExampleUsage = { seen: [], lastViewedDay: {} };

export function localDayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function workedExampleAccess(usage: WorkedExampleUsage, id: string, today: string): WorkedExampleAccess {
  return {
    firstVisit: !usage.seen.includes(id),
    availableToday: usage.lastViewedDay[id] !== today,
  };
}

export function recordWorkedExampleView(usage: WorkedExampleUsage, id: string, today: string): WorkedExampleUsage {
  if (usage.lastViewedDay[id] === today) return usage;
  return {
    seen: usage.seen.includes(id) ? usage.seen : [...usage.seen, id],
    lastViewedDay: { ...usage.lastViewedDay, [id]: today },
  };
}

function readUsage(): WorkedExampleUsage {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return memoryUsage;
    const data = JSON.parse(raw) as Partial<WorkedExampleUsage>;
    if (Array.isArray(data.seen) && data.seen.every((x) => typeof x === 'string') && data.lastViewedDay && typeof data.lastViewedDay === 'object') {
      memoryUsage = { seen: data.seen, lastViewedDay: data.lastViewedDay as Record<string, string> };
    }
  } catch {
    // Falls der Browser Speicher blockiert, gilt das Limit bis zum Neuladen im Arbeitsspeicher.
  }
  return memoryUsage;
}

function writeUsage(usage: WorkedExampleUsage) {
  memoryUsage = usage;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(usage));
  } catch {
    // Die Oberfläche funktioniert auch ohne dauerhaften Browser-Speicher.
  }
}

export function getWorkedExampleAccess(id: string, today = localDayKey()): WorkedExampleAccess {
  return workedExampleAccess(readUsage(), id, today);
}

export function recordWorkedExampleUse(id: string, today = localDayKey()): WorkedExampleAccess {
  const usage = recordWorkedExampleView(readUsage(), id, today);
  writeUsage(usage);
  return workedExampleAccess(usage, id, today);
}
