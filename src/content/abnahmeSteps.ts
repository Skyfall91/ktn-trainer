import type { OpenQuestionStep } from './open';

/**
 * Eingabeschritte für die Abnahme-Simulation. Die Befehle werden ausschließlich
 * lokal gegen feste, synthetische Ausgaben geprüft; sie werden nie ausgeführt.
 */
export const abnahmeSteps: Record<string, OpenQuestionStep[]> = {
  'o11-1001klx': [
    {
      prompt: 'Gib den Befehl ein, der die IPv4-Record-Route-Option für dieses Ziel anfragt.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ping -R ktdsap1.local',
      acceptedInputs: ['ping -R ktdsap1.local'],
      output: 'Synthetisches Beispiel, keine echte Laborantwort:\nclient 192.0.2.10 → router 192.0.2.1 → router 203.0.113.1 → Ziel 198.51.100.20',
      explanation:
        'ping -R setzt die IPv4-Option Record Route. Router können ihre Schnittstellen eintragen; die Option ist klein und wird oft gefiltert oder ignoriert. Die gezeigten Adressen sind reservierte Beispiele. Eine leere oder unvollständige Route beweist nicht, dass kein Rückweg existiert.',
      commonMistakes: [
        { contains: 'traceroute', feedback: 'traceroute zeigt den Hinweg seiner Probes. Gefragt ist hier die Record-Route-Option von ping -R.' },
        { contains: 'ping -r', feedback: 'Kleinbuchstaben -r bedeutet bei vielen ping-Versionen, die Routingtabelle zu umgehen. Für Record Route ist es -R.' },
      ],
    },
    {
      prompt: 'Gib anschließend einen Befehl ein, der die Router auf dem Hinweg schrittweise sichtbar macht.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'traceroute -n ktdsap1.local',
      acceptedInputs: ['traceroute -n ktdsap1.local', 'traceroute ktdsap1.local'],
      output: 'Synthetisches Beispiel:\n1  192.0.2.1\n2  203.0.113.1\n3  198.51.100.20',
      explanation:
        'traceroute erhöht die TTL der Probes schrittweise. Jeder antwortende Router kann ICMP Time Exceeded zurücksenden. Das ist eine Messung des Hinwegs; den Rückweg beweist sie nicht. -n lässt Namen weg und zeigt Zahlen.',
      commonMistakes: [
        { contains: 'ping -r', feedback: 'Das ist nicht der übliche TTL-basierte Wegverfolger. Verwende traceroute oder tracepath.' },
      ],
    },
  ],
  'o11-18z1ej': [
    {
      prompt: 'Prüfe zuerst, welche IPv4-Adresse der erste Name im synthetischen Beispiel erhält.',
      placeholder: 'DNS-Abfrage eingeben',
      expectedInput: 'getent ahostsv4 ktdsap1.local',
      acceptedInputs: ['getent ahostsv4 ktdsap1.local', 'getent hosts ktdsap1.local'],
      output: 'Synthetisches Beispiel:\n10.20.0.25  STREAM ktdsap1.local',
      explanation:
        'Ein Name kann auf mehrere Adressen zeigen. Erst die Namensauflösung feststellen, dann anhand der Routingtabelle den verwendeten nächsten Hop und das Interface bestimmen. Die Beispieladresse ist künstlich.',
    },
    {
      prompt: 'Gib den Befehl ein, mit dem du die Router zum aufgelösten Ziel untersuchst.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'traceroute -n ktdsap1.local',
      acceptedInputs: ['traceroute -n ktdsap1.local', 'traceroute ktdsap1.local'],
      output: 'Nur eine vereinfachte Beispielroute:\n1  10.20.0.1\n2  10.20.0.25',
      explanation:
        'Für den Vergleich wiederholst du die Auflösung und Wegmessung mit dem zweiten Namen. Unterschiedliche Zieladressen oder Routingtabellen können unterschiedliche Wege ergeben. In der realen Umgebung die vorgegebenen Labornamen verwenden.',
    },
  ],
  'o11-uikd33': [
    {
      prompt: 'Gib einen Wireshark-Anzeigefilter ein, der die synthetische Verbindung zum Webserver zeigt.',
      placeholder: 'Wireshark-Filter eingeben',
      expectedInput: 'tcp.stream eq 0',
      acceptedInputs: ['tcp.stream eq 0'],
      output: 'Im Beispiel-Mitschnitt: SYN → SYN/ACK → ACK → HTTP-Anfrage → HTTP-Antwort → FIN/ACK-Abbau.',
      explanation:
        'Ein TCP-Stream fasst Pakete derselben Verbindung zusammen. Danach öffnest du die Paketdetails und klappst Ethernet, IP, TCP und HTTP nacheinander auf. Die PCAP-Datei enthält nur synthetische TEST-NET-Adressen.',
    },
  ],
  'o06-l22g21': [
    {
      prompt: 'Starte in einem Terminal im Trainer-Ordner den lokalen Demo-Webserver. Dieser Befehl muss außerhalb des Trainers ausgeführt werden, damit echter TCP-Verkehr entsteht.',
      placeholder: 'Server-Befehl eingeben',
      expectedInput: 'python3 public/examples/loopback-server.py',
      acceptedInputs: ['python3 public/examples/loopback-server.py', 'python3 examples/loopback-server.py'],
      output: 'Bei manueller Ausführung erscheint: KTN-Demo lauscht auf http://127.0.0.1:18080/demo (nur Loopback). Das Terminal offen lassen.',
      explanation:
        'Im Quellcode-Ordner nutzt du public/examples/loopback-server.py; beim Offline-Bundle liegt die Datei unter examples/loopback-server.py neben KTN-Trainer.html. Der kleine Server liefert nur eine feste Textantwort unter /demo und bindet ausschließlich an 127.0.0.1. Diese Adresse ist der Loopback des eigenen Rechners. Der Server lauscht nicht im LAN und sendet nichts ins Internet. Der Trainer vergleicht den Befehl nur mit diesem Text und startet ihn nicht.',
    },
    {
      prompt: 'Wähle in Wireshark die Loopback-Schnittstelle (macOS: lo0, Linux: lo; Windows: Npcap Loopback, falls vorhanden). Trage diesen Mitschnittfilter ein und starte die Aufnahme.',
      placeholder: 'Wireshark-Mitschnittfilter',
      expectedInput: 'tcp port 18080',
      acceptedInputs: ['tcp port 18080'],
      output: 'Jetzt wartet Wireshark auf TCP-Pakete zum lokalen Demo-Port 18080. Der Mitschnitt enthält nur diesen Demo-Verkehr.',
      explanation:
        'Ein Mitschnittfilter begrenzt schon während der Aufnahme, welche Pakete gespeichert werden. Er ist hier ein Capture Filter in BPF-Syntax. Bei fehlender Schnittstelle oder Berechtigung die Aufnahme nicht mit sudo erzwingen; stattdessen den beigefügten Übungsmitschnitt öffnen.',
    },
    {
      prompt: 'Lass die Aufnahme laufen und löse jetzt vom zweiten Terminal aus eine echte TCP-Verbindung zum lokalen Server aus.',
      placeholder: 'Lokale HTTP-Anfrage eingeben',
      expectedInput: 'curl http://127.0.0.1:18080/demo',
      acceptedInputs: ['curl http://127.0.0.1:18080/demo'],
      output: 'Bei manueller Ausführung: KTN loopback TCP demo',
      explanation:
        'curl öffnet eine TCP-Verbindung zu 127.0.0.1:18080 und fordert /demo an. Vor der HTTP-Anfrage muss der TCP-Verbindungsaufbau stattfinden. Die Antwort kommt von dem gerade gestarteten lokalen Server. Diese Aktion wird im Trainer nicht ausgeführt.',
    },
    {
      prompt: 'Stoppe den Mitschnitt und gib einen Wireshark-Anzeigefilter ein, um die Verbindung zu untersuchen.',
      placeholder: 'Wireshark-Anzeigefilter',
      expectedInput: 'tcp.port == 18080',
      acceptedInputs: ['tcp.port == 18080'],
      output: 'Erwartete Reihenfolge im echten lokalen Mitschnitt (Port und Sequenznummern variieren):\n127.0.0.1:Clientport → 127.0.0.1:18080 [SYN]\n127.0.0.1:18080 → 127.0.0.1:Clientport [SYN, ACK]\n127.0.0.1:Clientport → 127.0.0.1:18080 [ACK]\nDanach folgen HTTP-Anfrage, Antwort und Verbindungsabbau.',
      explanation:
        'Ein Anzeigefilter blendet Pakete in der bereits aufgenommenen Spur ein oder aus. Lies die ersten drei TCP-Segmente zeitlich: SYN vom Client, SYN/ACK vom Server, ACK vom Client. Wireshark kann relative Sequenznummern anzeigen; die konkreten Port- und Sequenznummern sind nicht fest. Wenn keine Loopback-Aufnahme möglich ist, öffne die über den Antwortbereich verlinkte synthetische PCAP-Datei.',
    },
    {
      prompt: 'Öffne nach dem optionalen Speichern des Mitschnitts eine einzelne Verbindung mit dem Stream-Filter.',
      placeholder: 'Wireshark-Anzeigefilter',
      expectedInput: 'tcp.stream eq 0',
      acceptedInputs: ['tcp.stream eq 0'],
      output: 'Der Stream zeigt den Handshake, die HTTP-Anfrage und -Antwort sowie den Verbindungsabbau in Reihenfolge.',
      explanation:
        'tcp.stream eq 0 ist ein Wireshark-Anzeigefilter für genau einen zugeordneten TCP-Stream. Die Streamnummer kann in einem anderen Mitschnitt abweichen; dann die Nummer aus der Spalte oder Paketdetailansicht verwenden. Für die allgemeine Portsuche bleibt tcp.port == 18080 passend.',
    },
  ],
  'o07-64ruur': [
    {
      prompt: 'Gib die Abfrage ein, die den SOA-Record einer Beispieldomain zeigt.',
      placeholder: 'dig-Abfrage',
      expectedInput: 'dig SOA example.test',
      acceptedInputs: ['dig SOA example.test', 'dig example.test SOA'],
      output: 'Synthetische Beispielantwort:\nexample.test. IN SOA ns1.example.test. hostmaster.example.test. 2026121701 ...',
      explanation:
        'Der SOA-Record enthält zentrale Zonendaten, darunter den primären Nameserver und die Seriennummer. Eine größere Seriennummer zeigt üblicherweise neuere Zonendaten an.',
    },
    {
      prompt: 'Gib die Abfrage für die zuständigen Nameserver ein.',
      placeholder: 'dig-Abfrage',
      expectedInput: 'dig NS example.test',
      acceptedInputs: ['dig NS example.test', 'dig example.test NS'],
      output: 'Synthetische Beispielantwort:\nexample.test. IN NS ns1.example.test.\nexample.test. IN NS ns2.example.test.',
      explanation:
        'NS-Records nennen die Nameserver, die für eine Zone zuständig sind. Die Abfrage beantwortet eine andere Frage als SOA: Sie liefert die Nameservernamen.',
    },
    {
      prompt: 'Gib die Abfrage für den Mailserver der Beispieldomain ein.',
      placeholder: 'dig-Abfrage',
      expectedInput: 'dig MX example.test',
      acceptedInputs: ['dig MX example.test', 'dig example.test MX'],
      output: 'Synthetische Beispielantwort:\nexample.test. IN MX 10 mail.example.test.',
      explanation:
        'MX-Records nennen Mailserver und Präferenzwerte. Bei mehreren Einträgen wird der kleinere Wert zuerst versucht. Die Antwort ist fest vorgegeben und wurde nicht im Netz abgefragt.',
    },
  ],
  'ab-ip-zwei-netze': [
    {
      prompt: 'Welche Linux-Befehle zeigen die IP-Adressen beziehungsweise Netzmasken oder Präfixe der Schnittstellen an?',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ip -br address',
      acceptedInputs: [
        'ip -br address', 'ip -br addr', 'ip addr', 'ip address', 'ip a',
        'ip addr show', 'ip address show', 'ifconfig', 'ifconfig -a',
      ],
      output: 'Synthetisches Beispiel:\nlo       UNKNOWN 127.0.0.1/8 ::1/128\nenp0s3   UP      10.20.0.10/24\nenp0s8   UP      192.168.50.10/24',
      explanation:
        'ip -br address zeigt eine kompakte Übersicht. ip addr, ip address und ip a zeigen dieselben Schnittstelleninformationen ausführlicher. ifconfig zeigt Adressen und Netzmasken ebenfalls, sofern das Werkzeug installiert ist. Beide Beispieladressen liegen in privaten IPv4-Bereichen. Erst die erfundene Topologie und ihre Route legen fest, dass 10.20.0.0/24 hier das KTDS-Netz ist; die Adressklasse allein sagt das nicht.',
    },
    {
      prompt: 'Gib den Befehl ein, mit dem du Default-Route und verbundene Netze überprüfst.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ip route',
      acceptedInputs: ['ip route', 'ip r'],
      output: 'Synthetisches Beispiel:\ndefault via 10.20.0.1 dev enp0s3\n10.20.0.0/24 dev enp0s3 src 10.20.0.10\n192.168.50.0/24 dev enp0s8 src 192.168.50.10',
      explanation:
        'Die Routingtabelle bindet ein Zielpräfix an ein Interface und optional an einen nächsten Hop. Hier zeigt die Route, dass 10.20.0.0/24 über enp0s3 läuft; laut Beispieltopologie ist das das KTDS-Netz. 192.168.0.0/16 ist genauso privat, gehört hier aber zu einem anderen Netz. Für die reale Umgebung gelten deren Interface-, Präfix- und Routeneinträge.',
    },
  ],
  'ab-hostbits': [
    {
      prompt: 'Für ein IPv4-Netz /26: Wie viele Host-Bits bleiben? Gib nur die Zahl ein.',
      placeholder: 'Anzahl der Bits',
      expectedInput: '6',
      acceptedInputs: ['6', 'sechs'],
      output: '32 Gesamtbits − 26 Netzbits = 6 Host-Bits.',
      explanation:
        'IPv4-Adressen haben immer 32 Bit. Das Präfix /26 belegt 26 Bit für das Netz. Die übrigen 32 − 26 = 6 Bit können innerhalb des Netzes variieren.',
      commonMistakes: [
        { contains: '26', feedback: '26 ist die Zahl der Netz-Bits. Gefragt sind die verbleibenden Host-Bits: 32 − 26.' },
      ],
    },
    {
      prompt: 'Wie viele Hostadressen sind in einem gewöhnlichen /26-Subnetz nutzbar? Gib die Zahl ein.',
      placeholder: 'Nutzbare Adressen',
      expectedInput: '62',
      acceptedInputs: ['62', '62 hosts', '62 hostadressen'],
      output: '2^6 Gesamtadressen = 64; abzüglich Netz- und Broadcast-Adresse: 64 − 2 = 62.',
      explanation:
        'Zuerst die Host-Bits bestimmen, dann 2 hoch diese Zahl rechnen. In einem gewöhnlichen IPv4-Subnetz sind die Netzadresse und die Broadcast-Adresse keine Hostadressen. Sonderfälle wie /31 für Punkt-zu-Punkt-Verbindungen gesondert behandeln.',
      commonMistakes: [
        { contains: '64', feedback: '64 zählt alle Adressen im Block. Für gewöhnliche Hostadressen ziehst du Netz- und Broadcast-Adresse ab: 64 − 2 = 62.' },
        { contains: '30', feedback: 'Für /26 bleiben 6 Host-Bits, nicht 5. Daher 2^6 − 2 = 62.' },
      ],
    },
  ],
  'ab-wireshark-bereiche': [
    {
      prompt: 'Gib einen Filter ein, der im Beispiel alle Pakete einer einzelnen TCP-Verbindung zeigt.',
      placeholder: 'Wireshark-Anzeigefilter',
      expectedInput: 'tcp.stream eq 0',
      acceptedInputs: ['tcp.stream eq 0'],
      output: 'Wähle danach ein Paket aus: oben Paketliste, mittig dekodierte Paketdetails, unten Rohdaten als Bytes.',
      explanation:
        'Die Paketliste hilft, das richtige Paket zu finden. Die Detailansicht zerlegt es nach Protokollschichten. Die Byte-Ansicht zeigt den tatsächlich mitgeschnittenen Inhalt in Hexadezimal- und Textdarstellung. Ein markiertes Feld lässt sich mit den markierten Bytes abgleichen.',
    },
  ],
  'ab-capture-display-filter': [
    {
      prompt: 'Gib einen Wireshark-Anzeigefilter für TCP-Verkehr auf Port 80 ein.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'tcp.port == 80',
      acceptedInputs: ['tcp.port == 80'],
      output: 'Der Filter blendet in einem geöffneten Mitschnitt TCP-Pakete mit Quell- oder Zielport 80 ein.',
      explanation:
        'Wireshark-Anzeigefilter verwenden die Feldsyntax mit ==. Sie verändern eine vorhandene PCAP-Datei nicht und entfernen keine Pakete.',
      commonMistakes: [
        { contains: 'tcp port', feedback: 'tcp port 80 gehört zur BPF-Syntax eines Mitschnittfilters. In der Wireshark-Anzeige lautet die Syntax tcp.port == 80.' },
      ],
    },
    {
      prompt: 'Gib die entsprechende BPF-Eingabe für einen Mitschnittfilter ein.',
      placeholder: 'Mitschnittfilter',
      expectedInput: 'tcp port 80',
      acceptedInputs: ['tcp port 80'],
      output: 'Der Filter begrenzt die Pakete bereits während der Aufnahme.',
      explanation:
        'Ein Mitschnittfilter verwendet BPF-Syntax und entscheidet vor dem Speichern, welche Pakete aufgenommen werden. Ein zu enger Filter kann Informationen dauerhaft aus dem Mitschnitt ausschließen.',
      commonMistakes: [
        { contains: '==', feedback: 'Die Schreibweise mit tcp.port == 80 ist ein Anzeigefilter. Für die BPF-Mitschnittsyntax lautet das Beispiel tcp port 80.' },
      ],
    },
  ],
  'ab-default-gateway': [
    {
      prompt: 'Welche Linux-Eingabe zeigt die Route, die ein Host für ein entferntes Ziel auswählt?',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ip route get 203.0.113.20',
      acceptedInputs: ['ip route get 203.0.113.20'],
      output: 'Synthetisches Beispiel:\n203.0.113.20 via 192.0.2.1 dev eth0 src 192.0.2.10',
      explanation:
        'Die Ausgabe benennt Ziel, nächsten Hop (via), Ausgangsinterface (dev) und verwendete Quelladresse (src). Für ein nicht genauer passendes Ziel greift meist die Default-Route. Die Adressen stammen aus reservierten Dokumentationsnetzen.',
    },
  ],
  'ab-traceroute-grenzen': [
    {
      prompt: 'Gib einen numerischen IPv4-traceroute-Befehl für das Beispielziel ein.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'traceroute -n 198.51.100.20',
      acceptedInputs: ['traceroute -n 198.51.100.20', 'traceroute 198.51.100.20'],
      output: 'Synthetische Beispielausgabe:\n1  192.0.2.1  1.2 ms\n2  * * *\n3  203.0.113.1  8.4 ms\n4  198.51.100.20  12.1 ms',
      explanation:
        'Jede Probe startet mit einer TTL, die schrittweise erhöht wird. Ein Stern bedeutet nur, dass innerhalb des Zeitlimits keine Antwort sichtbar war. Router oder Firewalls können ICMP filtern oder begrenzen; ein Stern beweist keinen Ausfall.',
    },
  ],
  'ab-ping-r-vs-traceroute': [
    {
      prompt: 'Gib die Record-Route-Variante für das reservierte Beispielziel ein.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ping -R 198.51.100.20',
      acceptedInputs: ['ping -R 198.51.100.20'],
      output: 'Beispiel: ping -R 198.51.100.20',
      explanation:
        'Die IPv4-Record-Route-Option kann Routeradressen im Paket aufzeichnen. Sie hat nur Platz für wenige Einträge und wird oft nicht unterstützt. traceroute nutzt stattdessen Probes mit veränderter TTL und zeigt den Hinweg.',
    },
    {
      prompt: 'Gib den Befehl für die TTL-basierte Hinwegmessung ein.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'traceroute -n 198.51.100.20',
      acceptedInputs: ['traceroute -n 198.51.100.20', 'traceroute 198.51.100.20'],
      output: 'Synthetisches Beispiel: 192.0.2.1 → 203.0.113.1 → 198.51.100.20',
      explanation:
        'Ein traceroute vom eigenen Rechner untersucht den Hinweg der Probes. Ein vollständiger Rückweg ist daraus nicht sicher abzulesen. Dafür braucht man eine Messung aus der Gegenrichtung oder eine unterstützte Record-Route-Methode.',
    },
  ],
  'ab-arp-paket': [
    {
      prompt: 'Gib den Wireshark-Anzeigefilter ein, der ARP-Anfragen und -Antworten zeigt.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'arp',
      acceptedInputs: ['arp'],
      output: 'Synthetisches Beispiel:\nWho has 192.0.2.1? Tell 192.0.2.10  [Broadcast]\n192.0.2.1 is at 02:00:5e:10:00:01  [Reply]',
      explanation:
        'Die Anfrage fragt im lokalen Link nach der MAC-Adresse zu einer IPv4-Adresse und wird an die Broadcast-MAC gesendet. Die Antwort nennt die Zuordnung und geht typischerweise gezielt zurück. Die Beispiel-MAC ist lokal verwaltet und künstlich.',
    },
  ],
  'ab-frag-offset-id': [
    {
      prompt: 'Gib einen Wireshark-Filter ein, der alle IPv4-Fragmente der Beispielaufzeichnung zeigt.',
      placeholder: 'Wireshark-Anzeigefilter',
      expectedInput: 'ip.flags.mf == 1 || ip.frag_offset > 0',
      acceptedInputs: ['ip.flags.mf == 1 || ip.frag_offset > 0', 'ip.flags.mf==1||ip.frag_offset>0'],
      output: 'Synthetische PCAP-Zeilen:\nID 0x4242 · Offset 0 · MF 1 · Daten 744 Byte\nID 0x4242 · Offset 93 · MF 1 · Daten 744 Byte\nID 0x4242 · Offset 186 · MF 0 · Daten 520 Byte',
      explanation:
        'Gleiche Quell- und Zieladresse, Protokoll und Identification-Feld gehören zur Zuordnung. MF=1 bedeutet: Es folgen weitere Fragmente. Das letzte Fragment hat MF=0. Der Offset wird in 8-Byte-Einheiten angegeben; die Beispiel-PCAP enthält keine realen Mitschnitte.',
    },
    {
      prompt: 'Der zweite Eintrag hat den Offset 93. Wie viele Byte nach Beginn der ursprünglichen Fragmentdaten startet er? Gib die Zahl ein.',
      placeholder: 'Byteposition',
      expectedInput: '744',
      acceptedInputs: ['744', '744 byte', '744 bytes'],
      output: '93 × 8 Byte = 744 Byte.',
      explanation:
        'Das Offset-Feld zählt nicht einzelne Byte, sondern 8-Byte-Blöcke. Multipliziere daher den Feldwert mit acht. Für 93 ergibt sich 744 Byte.',
      commonMistakes: [
        { contains: '93', feedback: '93 ist der Wert des Offset-Feldes, nicht die Byteposition. Multipliziere 93 × 8 = 744 Byte.' },
      ],
    },
  ],
  'ab-ndp-dad': [
    {
      prompt: 'Gib einen Wireshark-Filter ein, der Neighbor Solicitations und Advertisements anzeigt.',
      placeholder: 'Wireshark-Anzeigefilter',
      expectedInput: 'icmpv6.type == 135 || icmpv6.type == 136',
      acceptedInputs: ['icmpv6.type == 135 || icmpv6.type == 136', 'icmpv6.type==135||icmpv6.type==136'],
      output: 'Typ 135: Neighbor Solicitation · Typ 136: Neighbor Advertisement',
      explanation:
        'Neighbor Solicitation fragt nach einem Nachbarn oder prüft eine Adresse; Neighbor Advertisement enthält eine Antwort. NDP verwendet ICMPv6 und Multicastgruppen.',
    },
  ],
  'ab-tcp-abbau': [
    {
      prompt: 'Gib einen Filter ein, der den synthetischen TCP-Stream mit Handshake und Verbindungsabbau zeigt.',
      placeholder: 'Wireshark-Anzeigefilter',
      expectedInput: 'tcp.stream eq 0',
      acceptedInputs: ['tcp.stream eq 0'],
      output: 'Synthetisches Beispiel:\nSYN → SYN/ACK → ACK → … → FIN/ACK → FIN/ACK → ACK',
      explanation:
        'FIN beendet eine Richtung geordnet; beide Seiten können ihre Senderichtung getrennt schließen. Daher kann der normale Abbau mehrere FIN- und ACK-Pakete enthalten. RST beendet oder weist eine Verbindung abrupt zurück.',
    },
    {
      prompt: 'Gib den Unterschied zwischen FIN und RST kurz ein.',
      placeholder: 'Unterschied eingeben',
      expectedInput: 'FIN beendet geordnet; RST beendet abrupt',
      acceptedInputs: ['FIN beendet geordnet; RST beendet abrupt', 'FIN geordnet; RST abrupt'],
      output: 'FIN signalisiert das geordnete Ende einer Senderichtung. RST setzt die Verbindung sofort zurück oder weist sie zurück.',
      explanation:
        'TCP-FIN lässt ausstehende Daten und Bestätigungen geordnet abschließen. RST ist ein sofortiger Reset und kann auf eine abgebrochene oder unerwartete Verbindung hinweisen.',
    },
  ],
  'ab-dns-records': [
    {
      prompt: 'Gib den Befehl ein, der im Beispiel die MX-Einträge einer Domain abfragt.',
      placeholder: 'DNS-Abfrage eingeben',
      expectedInput: 'dig MX example.test',
      acceptedInputs: ['dig MX example.test', 'dig example.test MX'],
      output: 'Synthetische Beispielantwort:\nexample.test.  300  IN  MX  10 mail.example.test.',
      explanation:
        'MX nennt Mailserver und eine Präferenzzahl. Bei mehreren MX-Einträgen wird zuerst der kleinere Präferenzwert versucht. example.test ist eine reservierte Beispieldomain; die Ausgabe ist nicht live abgefragt.',
    },
  ],
  'ab-email-rollen': [
    {
      prompt: 'Starte im Übungsdialog eine SMTP-Verbindung zum reservierten Beispielserver.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'telnet mail.example.test 25',
      acceptedInputs: ['telnet mail.example.test 25', 'nc mail.example.test 25'],
      output: 'Synthetische Begrüßung:\n220 mail.example.test ESMTP ready',
      explanation:
        'Ein Mailprogramm (MUA) übergibt eine ausgehende Nachricht per SMTP an einen Mailserver (MTA). Im Trainer wird keine Verbindung aufgebaut; die Antwort ist fest vorgegeben.',
    },
    {
      prompt: 'Melde den SMTP-Client mit EHLO an.',
      placeholder: 'SMTP-Zeile',
      expectedInput: 'EHLO client.example.test',
      acceptedInputs: ['EHLO client.example.test', 'HELO client.example.test'],
      output: 'Synthetische Antwort: 250 mail.example.test',
      explanation:
        'EHLO meldet den Client und kann SMTP-Erweiterungen aushandeln. HELO ist die ältere Grundform. Beide Befehle gehören zum SMTP-Dialog.',
    },
    {
      prompt: 'Gib den SMTP-Befehl ein, der den Absender des Envelope festlegt.',
      placeholder: 'SMTP-Zeile',
      expectedInput: 'MAIL FROM:<sender@example.test>',
      acceptedInputs: ['MAIL FROM:<sender@example.test>'],
      output: 'Synthetische Antwort: 250 Sender accepted',
      explanation:
        'MAIL FROM legt den Envelope-Absender für den Transport fest. Dieser kann vom sichtbaren From-Feld im Nachrichtentext abweichen.',
    },
    {
      prompt: 'Gib den SMTP-Befehl ein, der den Empfänger festlegt.',
      placeholder: 'SMTP-Zeile',
      expectedInput: 'RCPT TO:<recipient@example.test>',
      acceptedInputs: ['RCPT TO:<recipient@example.test>'],
      output: 'Synthetische Antwort: 250 Recipient accepted',
      explanation:
        'RCPT TO nennt einen Envelope-Empfänger. Der Befehl kann für mehrere Empfänger wiederholt werden. Es wird hier keine echte Mail versendet.',
    },
    {
      prompt: 'Starte den Nachrichtenteil und beende ihn anschließend mit einer einzelnen Punktzeile.',
      placeholder: 'SMTP-Zeilen (mit Zeilenumbrüchen)',
      expectedInput: 'DATA\nSubject: Test\n\nHallo\n.',
      acceptedInputs: ['DATA\nSubject: Test\n\nHallo\n.'],
      output: 'Synthetische Antworten: 354 End data with <CR><LF>.<CR><LF> · 250 Message accepted',
      explanation:
        'Nach DATA folgen Header, Leerzeile und Inhalt. Eine einzelne Zeile mit Punkt beendet den Nachrichtenteil. Danach kann QUIT die SMTP-Sitzung sauber beenden. Nur example.test-Adressen verwenden.',
      commonMistakes: [
        { contains: 'quit', feedback: 'QUIT beendet die SMTP-Sitzung, nicht den Inhalt nach DATA. Die Dateneingabe endet mit einer einzelnen Punktzeile.' },
      ],
    },
  ],
  'o08-1monayc': [
    {
      prompt: 'Starte im Übungsdialog einen POP3-Abruf beim reservierten Beispielserver.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'telnet mail.example.test 110',
      acceptedInputs: ['telnet mail.example.test 110', 'nc mail.example.test 110'],
      output: 'Synthetische Begrüßung: +OK mail.example.test ready',
      explanation:
        'POP3 ist ein Protokoll zum Abruf eines Postfachs. Hier wird keine Verbindung aufgebaut. In einem echten Labor ausschließlich den freigegebenen Server und ein Übungskonto verwenden.',
    },
    {
      prompt: 'Gib die POP3-Befehle für Anmeldung und Abruf einer Nachricht ein.',
      placeholder: 'POP3-Zeilen (mit Zeilenumbrüchen)',
      expectedInput: 'USER student\nPASS demo-only\nLIST\nRETR 1\nQUIT',
      acceptedInputs: ['USER student\nPASS demo-only\nLIST\nRETR 1\nQUIT'],
      output: 'Synthetische Beispielantworten:\n+OK user accepted\n+OK password accepted\n+OK 1 message\n+OK message follows\n+OK goodbye',
      explanation:
        'USER und PASS melden ein Konto an, LIST zeigt Nachrichten, RETR ruft eine Nachricht ab und QUIT beendet die Sitzung. Der Nutzername und das Kennwort sind Platzhalter; der Dialog wird nicht ausgeführt.',
    },
  ],
  'o03-1pqle2w': [
    {
      prompt: 'Gib einen Linux-Befehl ein, der IP-Adressen und Netzmasken beziehungsweise Präfixe der Schnittstellen anzeigt.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ip -br address',
      acceptedInputs: [
        'ip -br address', 'ip -br addr', 'ip addr', 'ip address', 'ip a',
        'ip addr show', 'ip address show', 'ifconfig', 'ifconfig -a',
      ],
      output: 'Synthetisches Beispiel:\nlo UNKNOWN 127.0.0.1/8 ::1/128\nenp0s3 UP 10.20.0.10/24 fe80::20/64 fd20::10/64 2001:db8:20::10/64',
      explanation:
        'ip -br address ist die kompakte Variante. ip addr, ip address und ip a liefern dieselben Schnittstellenadressen ausführlicher. ifconfig zeigt Adressen und Netzmasken ebenfalls, wenn es installiert ist. Loopback-Adressen führen zurück zum gleichen Rechner. 10.20.0.10 und fd20::10 gehören im Beispiel zu einer Schnittstelle; fe80::20 ist nur auf diesem Link gültig. 2001:db8::/32 ist für Dokumentation reserviert. Interface, Präfix und Route helfen, jede Adresse ihrem Zweck zuzuordnen.',
      commonMistakes: [
        { contains: 'ip route', feedback: 'ip route zeigt Wege und nächste Hops. Für die Adressen pro Schnittstelle verwende ip -br address.' },
      ],
    },
    {
      prompt: 'Gib danach den Befehl ein, mit dem du Default-Route und verbundene Netze findest.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ip route',
      acceptedInputs: ['ip route', 'ip r'],
      output: 'Synthetisches Beispiel:\ndefault via 10.20.0.1 dev enp0s3\n10.20.0.0/24 dev enp0s3 src 10.20.0.10',
      explanation:
        'Die Route zeigt, über welche Schnittstelle und welchen nächsten Hop ein Ziel erreicht wird. Sie ergänzt die Adressliste: Eine Adresse allein erklärt noch nicht, für welchen Verkehr die Schnittstelle verwendet wird.',
    },
  ],
  'o03-1uadk9e': [
    {
      prompt: 'Gib die vier DHCP-Nachrichten in der richtigen Reihenfolge ein.',
      placeholder: 'Nachrichtenfolge eingeben',
      expectedInput: 'Discover → Offer → Request → Acknowledge',
      acceptedInputs: [
        'Discover → Offer → Request → Acknowledge',
        'DHCPDISCOVER → DHCPOFFER → DHCPREQUEST → DHCPACK',
        'Discover Offer Request Acknowledge',
      ],
      output: 'DORA: Der Client sucht einen Server, erhält ein Angebot, fordert eines an und bekommt die Bestätigung.',
      explanation:
        'DORA ist die Reihenfolge Discover, Offer, Request, Acknowledge. Der Client kann zu Beginn noch keine normale IPv4-Adresse verwenden; die erste Suche wird deshalb typischerweise als Broadcast gesendet.',
      commonMistakes: [
        { contains: 'Offer → Discover', feedback: 'Der Client beginnt mit Discover. Erst danach kann der Server ein Offer zurücksenden.' },
      ],
    },
    {
      prompt: 'Nenne zwei Alternativen zur dynamischen IPv4-Zuweisung mit DHCP.',
      placeholder: 'Alternativen eingeben',
      expectedInput: 'statische Konfiguration; SLAAC',
      acceptedInputs: ['statische Konfiguration; SLAAC', 'statisch; SLAAC', 'manuelle statische Konfiguration; IPv6-SLAAC'],
      output: 'Eine Adresse kann manuell festgelegt werden; IPv6-Hosts können außerdem SLAAC zur selbstständigen Konfiguration verwenden.',
      explanation:
        'Eine statische Konfiguration wird administrativ eingetragen. SLAAC ist ein IPv6-Verfahren, bei dem ein Host aus Router Advertisements und lokalen Regeln eine Adresse bildet. Das sind unterschiedliche Verfahren und Protokollkontexte.',
    },
  ],
  'o04-1jk6q2l': [
    {
      prompt: 'Gib den Wireshark-Anzeigefilter ein, mit dem du ARP-Anfrage und Antwort findest.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'arp',
      acceptedInputs: ['arp'],
      output: 'Synthetisches Beispiel:\nWho has 192.0.2.1? Tell 192.0.2.10 [Broadcast]\n192.0.2.1 is at 02:00:5e:10:00:01 [Reply]',
      explanation:
        'ARP löst eine IPv4-Adresse in eine MAC-Adresse auf dem lokalen Link auf. Der Filter zeigt sowohl Anfragen als auch Antworten; die Beispieladressen und lokal verwaltete MAC-Adresse sind künstlich.',
    },
    {
      prompt: 'Gib die vier Schritte der ARP-Auflösung in der richtigen Reihenfolge ein.',
      placeholder: 'Ablauf eingeben',
      expectedInput: 'Cache prüfen → Broadcast Request → gezielte Reply → Cache aktualisieren',
      acceptedInputs: [
        'Cache prüfen → Broadcast Request → gezielte Reply → Cache aktualisieren',
        'ARP-Cache prüfen → Broadcast-Request → Unicast-Reply → ARP-Cache aktualisieren',
      ],
      output: 'Der Sender fragt im lokalen Netz nach der MAC-Adresse, erhält die Zuordnung und speichert sie zeitlich begrenzt.',
      explanation:
        'Zuerst wird der ARP-Cache geprüft. Fehlt ein Eintrag, geht die Anfrage als Broadcast an alle Geräte des lokalen Links. Das passende Gerät antwortet üblicherweise gezielt; der Sender speichert die Zuordnung für spätere Pakete.',
      commonMistakes: [
        { contains: 'unicast request', feedback: 'Die ARP-Anfrage wird lokal als Broadcast gesendet. Typischerweise ist erst die Antwort gezielt.' },
      ],
    },
  ],
  'o04-1wu20xc': [
    {
      prompt: 'Gib den Wireshark-Filter ein, der alle Fragmente der IPv4-Beispielaufzeichnung einblendet.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'ip.flags.mf == 1 || ip.frag_offset > 0',
      acceptedInputs: ['ip.flags.mf == 1 || ip.frag_offset > 0', 'ip.flags.mf==1||ip.frag_offset>0'],
      output: 'Synthetische PCAP-Beispielwerte: Identification 0x4242 · Fragment-Offsets 0, 93 und 186 · MF 1, 1 und 0.',
      explanation:
        'MF=1 zeigt an, dass weitere Fragmente folgen; das letzte Fragment hat MF=0. Identification sowie Quell- und Zieladresse helfen, Fragmente desselben Datagramms zuzuordnen. Der Filter verwendet Wireshark-Anzeigefeldnamen.',
    },
    {
      prompt: 'Das zweite Fragment hat Offset 93. Wie viele Byte nach Beginn der ursprünglichen Fragmentdaten startet es?',
      placeholder: 'Byteposition eingeben',
      expectedInput: '744',
      acceptedInputs: ['744', '744 byte', '93 × 8 = 744 byte'],
      output: '93 × 8 Byte = 744 Byte.',
      explanation:
        'Das IPv4-Fragment-Offset zählt 8-Byte-Blöcke. Multipliziere deshalb den Offset-Wert mit 8, um die Startposition in Byte zu erhalten. Der Offset bezieht sich auf den Datenteil des ursprünglichen IP-Datagramms.',
      commonMistakes: [
        { contains: '93', feedback: '93 ist die Zahl der 8-Byte-Blöcke. Multipliziere 93 × 8; die Startposition beträgt 744 Byte.' },
      ],
    },
    {
      prompt: 'Gib an, wer bei IPv4 und IPv6 fragmentieren darf.',
      placeholder: 'Antwort eingeben',
      expectedInput: 'IPv4: Router dürfen fragmentieren; IPv6: nur der Absender',
      acceptedInputs: [
        'IPv4: Router dürfen fragmentieren; IPv6: nur der Absender',
        'IPv4 Router; IPv6 nur der Quellhost',
      ],
      output: 'IPv4-Router können fragmentieren, sofern DF dies nicht verbietet. Bei IPv6 fragmentiert nur der Quellhost; Router melden eine zu kleine MTU zurück.',
      explanation:
        'IPv4 erlaubt Fragmentierung auf dem Weg, wenn das DF-Flag nicht gesetzt ist. IPv6-Router fragmentieren nicht; der Absender passt die Paketgröße nach einer ICMPv6 Packet-Too-Big-Meldung an.',
    },
  ],
  'o10-1ozhc8m': [
    {
      prompt: 'Gib einen Wireshark-Anzeigefilter ein, der SMTP und TLS im Mitschnitt zeigt.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'smtp || tls',
      acceptedInputs: ['smtp || tls', 'smtp||tls'],
      output: 'Beispiel: vor STARTTLS kann SMTP lesbare Befehle enthalten; danach erscheinen TLS-Datensätze statt lesbarem Mailtext.',
      explanation:
        'Der Filter zeigt von Wireshark erkannte SMTP- und TLS-Pakete. Bei STARTTLS kann ein Klartextdialog vor dem TLS-Wechsel sichtbar sein. Bei TLS von Verbindungsbeginn an fehlt dieser Klartextanfang. Die Filterung selbst erzeugt keinen Netzverkehr.',
    },
    {
      prompt: 'Gib kurz ein, was ohne Sitzungsschlüssel in einem TLS-Mitschnitt sichtbar bleibt.',
      placeholder: 'Sichtbare Informationen eingeben',
      expectedInput: 'Metadaten sichtbar; Anwendungsinhalt verschlüsselt',
      acceptedInputs: [
        'Metadaten sichtbar; Anwendungsinhalt verschlüsselt',
        'Adressen, Ports und Größen sichtbar; Inhalt verschlüsselt',
      ],
      output: 'Sichtbar bleiben häufig Adressen, Ports, Zeitpunkte, Paketlängen und Teile des TLS-Handshakes; der geschützte Anwendungsinhalt bleibt ohne passende Schlüssel verschlüsselt.',
      explanation:
        'Verschlüsselung schützt den Nachrichteninhalt auf dem Übertragungsweg. Sie versteckt nicht automatisch alle Verbindungsmetadaten. Welche Handshake-Details sichtbar sind, hängt unter anderem von TLS-Version und Sitzungsschlüsseln ab.',
      commonMistakes: [
        { contains: 'alles unsichtbar', feedback: 'Auch bei verschlüsseltem Inhalt bleiben meist IP-Adressen, Ports, Zeitpunkte und Paketgrößen sichtbar.' },
      ],
    },
  ],
  'o11-9an03p': [
    {
      prompt: 'Für eine freigegebene Loopback-Demo: Gib den BPF-Mitschnittfilter für den lokalen Webserver ein.',
      placeholder: 'Mitschnittfilter',
      expectedInput: 'tcp port 18080',
      acceptedInputs: ['tcp port 18080'],
      output: 'Der Mitschnitt wird auf den lokalen TCP-Demo-Port 18080 begrenzt.',
      explanation:
        'Ein enger Mitschnittfilter reduziert die gespeicherten Daten schon während der Aufnahme. Die Demo lauscht ausschließlich auf 127.0.0.1. Mitschnitte dürfen nur auf freigegebenen Systemen und nach den geltenden Laborregeln erstellt werden.',
    },
    {
      prompt: 'Gib die drei Wireshark-Bereiche in der Reihenfolge von oben nach unten ein.',
      placeholder: 'Bereiche eingeben',
      expectedInput: 'Paketliste → Paketdetails → Byte-Ansicht',
      acceptedInputs: ['Paketliste → Paketdetails → Byte-Ansicht', 'Paketliste, Paketdetails, Byte-Ansicht'],
      output: 'Oben: Paketliste · Mitte: dekodierte Paketdetails · Unten: Rohdaten als Bytes.',
      explanation:
        'Die Paketliste hilft, ein Paket über Zeit, Quelle, Ziel und Protokoll zu finden. Die Detailansicht zerlegt es nach Protokollfeldern. Die Byte-Ansicht zeigt den Rohinhalt als Hexadezimal- und Textdarstellung.',
    },
  ],
  'ab-pdu-kapselung': [
    {
      prompt: 'Gib den Wireshark-Anzeigefilter für den Web-TCP-Stream ein.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'tcp.stream eq 0',
      acceptedInputs: ['tcp.stream eq 0'],
      output: 'Im Beispiel ist in der Paketdetailansicht Ethernet II, IPv4, TCP und HTTP zu sehen.',
      explanation:
        'Der Stream-Filter fasst die Pakete einer Verbindung zusammen. Wähle ein Paket aus und klappe die Protokollabschnitte in der Detailansicht auf, um die Kapselung zu untersuchen.',
    },
    {
      prompt: 'Gib die Kapselungsreihenfolge vom innersten Anwendungsprotokoll bis zum Ethernet-Frame ein.',
      placeholder: 'Protokollreihenfolge eingeben',
      expectedInput: 'HTTP → TCP → IPv4 → Ethernet II',
      acceptedInputs: ['HTTP → TCP → IPv4 → Ethernet II', 'HTTP, TCP, IPv4, Ethernet II'],
      output: 'Jede äußere Schicht transportiert die Daten der nächsthöheren Schicht: HTTP liegt in TCP, TCP in IP, IP im Ethernet-Frame.',
      explanation:
        'Beim Senden wandern die Daten von der Anwendung nach unten durch die Schichten. Jede Schicht ergänzt ihren Header; am Empfänger werden die Header wieder schrittweise ausgewertet. Das ist Kapselung.',
      commonMistakes: [
        { contains: 'Ethernet II → IPv4', feedback: 'Gefragt war vom innersten Protokoll nach außen. Auf dem Weg nach außen kommt Ethernet II zuletzt hinzu.' },
      ],
    },
  ],
  'ab-ipv6-typen': [
    {
      prompt: 'Gib den Linux-Befehl ein, der die IPv6-Adressen aller Schnittstellen zeigt.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ip -6 address show',
      acceptedInputs: ['ip -6 address show', 'ip -6 addr show'],
      output: 'Synthetisches Beispiel:\nlo: ::1/128\nenp0s3: fe80::20/64, fd20::10/64, 2001:db8:20::10/64\nmulticast: ff02::1',
      explanation:
        'Eine Schnittstelle kann gleichzeitig mehrere IPv6-Adressen mit unterschiedlichen Gültigkeitsbereichen haben. Das Präfix und die Adressart sind nötig, um sie richtig einzuordnen.',
    },
    {
      prompt: 'Ordne die Präfixe den Adressarten zu: fe80::/10, fc00::/7, 2000::/3, ::1/128 und ff00::/8.',
      placeholder: 'Zuordnung eingeben',
      expectedInput: 'fe80::/10 Link-Local; fc00::/7 Unique-Local; 2000::/3 Global-Unicast; ::1/128 Loopback; ff00::/8 Multicast',
      acceptedInputs: [
        'fe80::/10 Link-Local; fc00::/7 Unique-Local; 2000::/3 Global-Unicast; ::1/128 Loopback; ff00::/8 Multicast',
      ],
      output: 'Link-Local gilt auf dem lokalen Link; Unique-Local ist für private Netze gedacht; Global-Unicast ist global adressierbar; Loopback führt zum eigenen Host; Multicast adressiert eine Gruppe.',
      explanation:
        'Die Bereiche haben unterschiedliche Gültigkeit. fe80::/10 wird nicht über Router weitergeleitet; fc00::/7 ist lokal organisiert; 2000::/3 ist der Global-Unicast-Bereich. ::1/128 ist die eigene Loopback-Adresse und ff00::/8 bezeichnet Multicast.',
      commonMistakes: [
        { contains: 'fe80::/10 global', feedback: 'fe80::/10 ist Link-Local und gilt nur auf dem lokalen Netzwerksegment.' },
      ],
    },
  ],
  'ab-tls-wireshark': [
    {
      prompt: 'Gib einen Wireshark-Filter ein, der TLS-Pakete im Beispielmitschnitt anzeigt.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'tls',
      acceptedInputs: ['tls'],
      output: 'Synthetisches Beispiel: TLS ClientHello → ServerHello → verschlüsselte Anwendungsdaten.',
      explanation:
        'Der Protokollfilter zeigt von Wireshark erkannte TLS-Pakete. Bei TLS 1.3 sind weitere Handshake-Nachrichten nach ServerHello geschützt; die sichtbaren Details hängen von Version und Schlüsselmaterial ab.',
    },
    {
      prompt: 'Gib ein, was du ohne Sitzungsschlüssel noch über die Verbindung erkennen kannst.',
      placeholder: 'Sichtbare Felder eingeben',
      expectedInput: 'Adressen, Ports, Zeitpunkte und Größen; Anwendungsinhalt verschlüsselt',
      acceptedInputs: [
        'Adressen, Ports, Zeitpunkte und Größen; Anwendungsinhalt verschlüsselt',
        'IP-Adressen, Ports, Zeitpunkte und Paketgrößen; Inhalt verschlüsselt',
      ],
      output: 'Verbindungsmetadaten bleiben häufig sichtbar; der geschützte Anwendungsinhalt ist ohne passende Schlüssel nicht als Klartext lesbar.',
      explanation:
        'TLS schützt den Anwendungsinhalt, nicht sämtliche Metadaten der Verbindung. Adressen, Ports, Zeitpunkte und Paketlängen sind in der Regel weiterhin beobachtbar.',
    },
  ],
  'ab-dhcp-dora': [
    {
      prompt: 'Gib den Wireshark-Anzeigefilter ein, mit dem du DHCPv4-Nachrichten im Mitschnitt suchst.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'dhcp',
      acceptedInputs: ['dhcp', 'bootp'],
      output: 'Wireshark kann DHCPv4-Nachrichten unter dem Protokollnamen DHCP oder BOOTP anzeigen.',
      explanation:
        'DHCPv4 basiert historisch auf BOOTP. Je nach Wireshark-Version und Dekodierung kann der Filtername dhcp oder bootp verwendet werden.',
    },
    {
      prompt: 'Gib die vier DHCPv4-Nachrichten in ihrer Reihenfolge ein.',
      placeholder: 'DORA-Folge',
      expectedInput: 'Discover → Offer → Request → Acknowledge',
      acceptedInputs: [
        'Discover → Offer → Request → Acknowledge',
        'DHCPDISCOVER → DHCPOFFER → DHCPREQUEST → DHCPACK',
      ],
      output: 'DORA ist der Ablauf, mit dem ein Client ein Angebot erhält und die Zuweisung bestätigt bekommt.',
      explanation:
        'Der Client sendet Discover, ein Server antwortet mit Offer, der Client fordert ein Angebot mit Request an und der Server bestätigt es mit Acknowledge. DHCP kann zusätzlich Netzmaske, Gateway, DNS-Server und Lease-Dauer liefern.',
    },
  ],
  'ab-remote-mac': [
    {
      prompt: 'Ein Ziel liegt außerhalb des eigenen Subnetzes. Welche MAC-Adresse setzt der Host als Ethernet-Ziel ein?',
      placeholder: 'Ziel-MAC beschreiben',
      expectedInput: 'MAC-Adresse des Default-Gateways beziehungsweise nächsten Routers',
      acceptedInputs: [
        'MAC-Adresse des Default-Gateways beziehungsweise nächsten Routers',
        'MAC des Default-Gateways',
        'MAC-Adresse des nächsten Hops',
      ],
      output: 'Der Ethernet-Frame geht an die lokale Schnittstelle des nächsten Routers. Die IP-Zieladresse bleibt die Adresse des entfernten Hosts.',
      explanation:
        'Die Ziel-IP bleibt Ende-zu-Ende erhalten, während die Ethernet-Adressen pro Link gelten. Für ein entferntes Ziel ermittelt der Host deshalb die MAC-Adresse des Gateways, nicht die MAC des entfernten Servers.',
      commonMistakes: [
        { contains: 'entfernten hosts', feedback: 'Eine entfernte MAC-Adresse wird über Router nicht direkt verwendet. Der Frame geht zunächst an die MAC des lokalen Gateways.' },
      ],
    },
  ],
  'ab-df-mtu': [
    {
      prompt: 'Gib den Wireshark-Filter ein, mit dem du eine IPv4-ICMP-Meldung „Fragmentation Needed“ findest.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'icmp.type == 3 && icmp.code == 4',
      acceptedInputs: ['icmp.type == 3 && icmp.code == 4', 'icmp.type==3&&icmp.code==4'],
      output: 'ICMPv4 Destination Unreachable, Code 4: Fragmentation Needed.',
      explanation:
        'Wenn ein IPv4-Paket zu groß für die nächste MTU ist und DF gesetzt wurde, darf der Router es nicht fragmentieren. Er verwirft es und kann mit ICMP Type 3, Code 4 die benötigte MTU melden.',
      commonMistakes: [
        { contains: 'ip.flags.mf', feedback: 'MF findet Fragmente. Bei gesetztem DF und zu großer MTU suchst du stattdessen die ICMP-Meldung Type 3, Code 4.' },
      ],
    },
    {
      prompt: 'Gib die Folge für ein zu großes IPv4-Paket mit gesetztem DF kurz ein.',
      placeholder: 'Folge eingeben',
      expectedInput: 'Router verwirft das Paket und meldet ICMP Fragmentation Needed',
      acceptedInputs: [
        'Router verwirft das Paket und meldet ICMP Fragmentation Needed',
        'Paket wird verworfen; ICMP Fragmentation Needed',
      ],
      output: 'Der Sender kann danach die Paketgröße verkleinern und erneut senden.',
      explanation:
        'DF bedeutet Don’t Fragment. Ein Router darf das Paket in diesem Fall nicht teilen. Die ICMP-Meldung hilft dem Sender, die Path MTU zu bestimmen und kleinere Pakete zu senden.',
      commonMistakes: [
        { contains: 'router fragmentiert', feedback: 'Bei gesetztem DF darf der Router nicht fragmentieren. Er verwirft das Paket und meldet das Problem per ICMP.' },
      ],
    },
  ],
};
