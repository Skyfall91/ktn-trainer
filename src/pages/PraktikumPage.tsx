// Befehle und Wireshark-Filter zum Nachschlagen während des Praktikums.

const GROUPS: { title: string; rows: [string, string][] }[] = [
  {
    title: 'Eigener Rechner',
    rows: [
      ['ip a · ifconfig', 'Schnittstellen mit IP- und MAC-Adressen'],
      ['ip route · netstat -rn', 'Routingtabelle, die default-Zeile nennt das Gateway'],
      ['ip neigh · arp -a', 'ARP-/Nachbartabelle'],
      ['ipconfig /all', 'Windows: alle Adressen, DHCP- und DNS-Server'],
    ],
  },
  {
    title: 'Erreichbarkeit und Weg',
    rows: [
      ['ping -c 3 ziel', 'drei Echo Requests'],
      ['ping -c 3 -s 12000 ziel', 'große Datagramme, löst Fragmentierung aus'],
      ['ping6 ziel', 'dasselbe über IPv6'],
      ['traceroute ziel · tracert ziel', 'Router auf dem Hinweg'],
      ['ping -R ziel', 'zeichnet Adressen auch auf dem Rückweg auf (wenige Hops)'],
    ],
  },
  {
    title: 'DNS',
    rows: [
      ['nslookup name', 'Adressen zum Namen'],
      ['nslookup -type=mx domain', 'Mailserver der Domain'],
      ['nslookup -type=soa domain', 'Primary Nameserver, Verwalter, Seriennummer'],
      ['dig NS domain', 'zuständige Nameserver'],
      ['dig +trace name', 'Auflösung ab den Root-Servern'],
    ],
  },
  {
    title: 'Dienste von Hand',
    rows: [
      ['telnet host 25', 'SMTP: HELO, MAIL FROM, RCPT TO, DATA, Punkt, QUIT'],
      ['telnet host 110', 'POP3: USER, PASS, LIST, RETR, DELE, QUIT'],
    ],
  },
  {
    title: 'Wireshark: Anzeigefilter',
    rows: [
      ['dns · icmp · arp · smtp · pop', 'nach Protokoll'],
      ['ip.addr == 192.168.178.1', 'Pakete von oder an diese Adresse'],
      ['tcp.port == 25', 'ein TCP-Port'],
      ['tcp.flags.syn == 1 && tcp.flags.ack == 0', 'nur Verbindungsanfragen'],
      ['ip.flags.mf == 1 || ip.frag_offset > 0', 'Fragmente'],
    ],
  },
  {
    title: 'Wireshark: Mitschnittfilter',
    rows: [
      ['host 192.168.178.1', 'nur Verkehr mit diesem Host'],
      ['port 53', 'nur DNS'],
      ['icmp or arp', 'nur ICMP und ARP'],
    ],
  },
];

export function PraktikumPage() {
  return (
    <>
      <a href="#/" className="inline-block py-2 text-sm underline">
        ← Übersicht
      </a>
      <h1 className="mt-2 text-3xl font-bold">Praktikum: Befehle und Filter</h1>
      <p className="mt-2 max-w-2xl text-muted">Nur auf eigenen oder freigegebenen Systemen mitschneiden und testen.</p>
      {GROUPS.map((g) => (
        <section key={g.title} className="mt-6 rounded-card border border-line bg-surface p-5">
          <h2 className="text-lg font-bold">{g.title}</h2>
          <dl className="mt-3 divide-y divide-line">
            {g.rows.map(([cmd, what]) => (
              <div key={cmd} className="grid gap-1 py-2 sm:grid-cols-2">
                <dt className="font-mono text-sm break-all">{cmd}</dt>
                <dd className="text-sm text-muted">{what}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <a href="#/abnahme" className="mt-6 inline-block text-sm underline">
        Abnahmefragen üben →
      </a>
    </>
  );
}
