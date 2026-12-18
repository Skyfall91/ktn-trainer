import type { OpenQuestionStep } from './open';

/**
 * Eingabeschritte für die Abnahme-Simulation. Die Befehle werden ausschließlich
 * lokal gegen feste, synthetische Ausgaben geprüft; sie werden nie ausgeführt.
 */
export const abnahmeSteps: Record<string, OpenQuestionStep[]> = {
  'o11-1001klx': [
    {
      prompt: 'Im synthetischen Beispiel zeigt ktdsap1.local auf 198.51.100.20. Gib den Linux-Befehl ein, der beim Ping dieses Ziels die IPv4-Record-Route-Option anfragt.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ping -R ktdsap1.local',
      acceptedInputs: ['ping -R ktdsap1.local', 'ping -R -c 1 ktdsap1.local'],
      output: 'Synthetisches Beispiel, keine echte Laborantwort:\nclient 192.0.2.10 → router 192.0.2.1 → router 203.0.113.1 → Ziel 198.51.100.20',
      explanation:
        'ping -R setzt die IPv4-Option Record Route. Router können ihre Schnittstellen eintragen; die Option ist klein und wird oft gefiltert oder ignoriert. Die gezeigten Adressen sind reservierte Beispiele. Eine leere oder unvollständige Route beweist nicht, dass kein Rückweg existiert.',
      commonMistakes: [
        { contains: 'traceroute', feedback: 'traceroute zeigt den Hinweg seiner Probes. Gefragt ist hier die Record-Route-Option von ping -R.' },
        { contains: 'ping -r', feedback: 'Kleinbuchstaben -r bedeutet bei vielen ping-Versionen, die Routingtabelle zu umgehen. Für Record Route ist es -R.' },
      ],
    },
    {
      prompt: 'Gib einen traceroute- oder tracepath-Befehl ein, der den Hinweg zu ktdsap1.local (synthetische Zieladresse 198.51.100.20) numerisch anzeigt.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'traceroute -n ktdsap1.local',
      acceptedInputs: ['traceroute -n ktdsap1.local', 'traceroute ktdsap1.local', 'tracepath -n ktdsap1.local'],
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
      prompt: 'Prüfe im synthetischen Beispiel zuerst die IPv4-Auflösung von ktdsap1.local.',
      placeholder: 'DNS-Abfrage eingeben',
      expectedInput: 'getent ahostsv4 ktdsap1.local',
      acceptedInputs: ['getent ahostsv4 ktdsap1.local', 'getent hosts ktdsap1.local', 'nslookup -type=A ktdsap1.local', 'dig ktdsap1.local A', 'dig -t A ktdsap1.local'],
      output: 'Synthetische Zuordnung:\nktdsap1.local → 10.20.0.25',
      explanation:
        'Zuerst wird der Name aufgelöst. In diesem Übungsfall führt ktdsap1.local zu 10.20.0.25. Diese private Adresse ist eine feste Beispieldatenzeile und kein echter Laborrechner.',
    },
    {
      prompt: 'Gib den Linux-Befehl ein, mit dem du für 10.20.0.25 das ausgewählte Interface und den nächsten Hop aus der Routingtabelle abfragst.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ip route get 10.20.0.25',
      acceptedInputs: ['ip route get 10.20.0.25', 'ip r get 10.20.0.25'],
      output: 'Synthetische Routingtabelle:\n10.20.0.25 dev enp0s3 src 10.20.0.10',
      explanation:
        'Das Ziel gehört laut Beispiel zur direkt angeschlossenen Route 10.20.0.0/24. Deshalb gibt es hier keinen via-Hop: Der Rechner sendet über enp0s3 direkt ins Zielnetz.',
    },
    {
      prompt: 'Prüfe im selben synthetischen Beispiel die IPv4-Auflösung von ktdsap1.th6.',
      placeholder: 'DNS-Abfrage eingeben',
      expectedInput: 'getent ahostsv4 ktdsap1.th6',
      acceptedInputs: ['getent ahostsv4 ktdsap1.th6', 'getent hosts ktdsap1.th6', 'nslookup -type=A ktdsap1.th6', 'dig ktdsap1.th6 A', 'dig -t A ktdsap1.th6'],
      output: 'Synthetische Zuordnung:\nktdsap1.th6 → 192.168.50.25',
      explanation:
        'Auch der zweite Name wird zuerst aufgelöst. In diesem Übungsfall verweisen beide Namen auf denselben synthetischen Server, aber auf dessen unterschiedliche Netzwerkschnittstellen. In einer echten Umgebung muss die Namensauflösung geprüft werden, bevor man die Route vergleicht.',
    },
    {
      prompt: 'Gib den Linux-Befehl ein, mit dem du für 192.168.50.25 das ausgewählte Interface und den nächsten Hop aus der Routingtabelle abfragst.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ip route get 192.168.50.25',
      acceptedInputs: ['ip route get 192.168.50.25', 'ip r get 192.168.50.25'],
      output: 'Synthetische Routingtabelle:\n192.168.50.25 dev enp0s8 src 192.168.50.10',
      explanation:
        'Das Ziel gehört laut Beispiel zur direkt angeschlossenen Route 192.168.50.0/24. Der Rechner verwendet enp0s8 und benötigt für dieses Ziel keinen Gateway-Hop. Die abweichende Route folgt aus der abweichenden Zieladresse und Topologie.',
    },
  ],
  'o11-uikd33': [
    {
      prompt: 'Öffne die beigefügte Datei ktn-three-way-handshake.pcap. Der Web-TCP-Handshake ist dort Stream 0. Gib den Wireshark-Anzeigefilter für genau diesen Stream ein.',
      placeholder: 'Wireshark-Filter eingeben',
      expectedInput: 'tcp.stream eq 0',
      acceptedInputs: ['tcp.stream eq 0', 'tcp.stream == 0'],
      output: 'Im Beispiel-Mitschnitt: SYN → SYN/ACK → ACK → HTTP-Anfrage → HTTP-Antwort → FIN/ACK-Abbau.',
      explanation:
        'Ein TCP-Stream fasst Pakete derselben Verbindung zusammen. Danach öffnest du die Paketdetails und klappst Ethernet, IP, TCP und HTTP nacheinander auf. Die PCAP-Datei enthält nur synthetische TEST-NET-Adressen.',
    },
  ],
  'o06-l22g21': [
    {
      prompt: 'Starte im Quellcode-Ordner des Trainers die Datei public/examples/loopback-server.py. Im Offline-Bundle liegt sie als examples/loopback-server.py neben KTN-Trainer.html. Welchen Python-3-Befehl gibst du ein? Dieser Befehl wird außerhalb des Trainers ausgeführt.',
      placeholder: 'Server-Befehl eingeben',
      expectedInput: 'python3 public/examples/loopback-server.py',
      acceptedInputs: ['python3 public/examples/loopback-server.py', 'python3 examples/loopback-server.py'],
      output: 'Bei manueller Ausführung erscheint: KTN-Demo lauscht auf http://127.0.0.1:18080/demo (nur Loopback). Das Terminal offen lassen.',
      explanation:
        'Im Quellcode-Ordner nutzt du public/examples/loopback-server.py; beim Offline-Bundle liegt die Datei unter examples/loopback-server.py neben KTN-Trainer.html. Der kleine Server liefert nur eine feste Textantwort unter /demo und bindet ausschließlich an 127.0.0.1. Diese Adresse ist der Loopback des eigenen Rechners. Der Server lauscht nicht im LAN und sendet nichts ins Internet. Der Trainer vergleicht den Befehl nur mit diesem Text und startet ihn nicht.',
    },
    {
      prompt: 'Wähle in Wireshark die Loopback-Schnittstelle (Linux lo, macOS lo0, Windows Npcap Loopback, falls vorhanden). Welchen BPF-Mitschnittfilter setzt du, um während der Aufnahme nur TCP-Verkehr auf Port 18080 zu speichern?',
      placeholder: 'Wireshark-Mitschnittfilter',
      expectedInput: 'tcp port 18080',
      acceptedInputs: ['tcp port 18080', 'tcp and port 18080'],
      output: 'Jetzt wartet Wireshark auf TCP-Pakete zum lokalen Demo-Port 18080. Der Mitschnitt enthält nur diesen Demo-Verkehr.',
      explanation:
        'Ein Mitschnittfilter begrenzt schon während der Aufnahme, welche Pakete gespeichert werden. Er ist hier ein Capture Filter in BPF-Syntax. Bei fehlender Schnittstelle oder Berechtigung die Aufnahme nicht mit sudo erzwingen; stattdessen den beigefügten Übungsmitschnitt öffnen.',
    },
    {
      prompt: 'Der lokale Demo-Server lauscht auf 127.0.0.1:18080 und liefert /demo. Gib im zweiten Terminal den curl-Befehl ein, der diese HTTP-Seite abruft und dabei den TCP-Handshake auslöst.',
      placeholder: 'Lokale HTTP-Anfrage eingeben',
      expectedInput: 'curl http://127.0.0.1:18080/demo',
      acceptedInputs: ['curl http://127.0.0.1:18080/demo'],
      output: 'Bei manueller Ausführung: KTN loopback TCP demo',
      explanation:
        'curl öffnet eine TCP-Verbindung zu 127.0.0.1:18080 und fordert /demo an. Vor der HTTP-Anfrage muss der TCP-Verbindungsaufbau stattfinden. Die Antwort kommt von dem gerade gestarteten lokalen Server. Diese Aktion wird im Trainer nicht ausgeführt.',
    },
    {
      prompt: 'Stoppe den Mitschnitt. Gib den Wireshark-Anzeigefilter ein, der TCP-Pakete mit Quell- oder Zielport 18080 in der Aufnahme anzeigt.',
      placeholder: 'Wireshark-Anzeigefilter',
      expectedInput: 'tcp.port == 18080',
      acceptedInputs: ['tcp.port == 18080', 'tcp.port eq 18080'],
      output: 'Erwartete Reihenfolge im echten lokalen Mitschnitt (Port und Sequenznummern variieren):\n127.0.0.1:Clientport → 127.0.0.1:18080 [SYN]\n127.0.0.1:18080 → 127.0.0.1:Clientport [SYN, ACK]\n127.0.0.1:Clientport → 127.0.0.1:18080 [ACK]\nDanach folgen HTTP-Anfrage, Antwort und Verbindungsabbau.',
      explanation:
        'Ein Anzeigefilter blendet Pakete in der bereits aufgenommenen Spur ein oder aus. Lies die ersten drei TCP-Segmente zeitlich: SYN vom Client, SYN/ACK vom Server, ACK vom Client. Wireshark kann relative Sequenznummern anzeigen; die konkreten Port- und Sequenznummern sind nicht fest. Wenn keine Loopback-Aufnahme möglich ist, öffne die über den Antwortbereich verlinkte synthetische PCAP-Datei.',
    },
    {
      prompt: 'Öffne die beigefügte Datei ktn-loopback-live.pcapng. Der Demo-Stream hat dort die Nummer 0. Gib den Wireshark-Anzeigefilter ein, der nur diesen TCP-Stream zeigt.',
      placeholder: 'Wireshark-Anzeigefilter',
      expectedInput: 'tcp.stream eq 0',
      acceptedInputs: ['tcp.stream eq 0', 'tcp.stream == 0'],
      output: 'Der Stream zeigt den Handshake, die HTTP-Anfrage und -Antwort sowie den Verbindungsabbau in Reihenfolge.',
      explanation:
        'tcp.stream eq 0 ist ein Wireshark-Anzeigefilter für genau einen zugeordneten TCP-Stream. Die Streamnummer kann in einem anderen Mitschnitt abweichen; dann die Nummer aus der Spalte oder Paketdetailansicht verwenden. Für die allgemeine Portsuche bleibt tcp.port == 18080 passend.',
    },
  ],
  'o07-64ruur': [
    {
      prompt: 'Frage den SOA-Record der Übungszone example.test beim ausdrücklich vorgegebenen rekursiven DNS-Übungsserver 192.0.2.53 ab. Verwende dig, nslookup oder host.',
      placeholder: 'dig-Abfrage',
      expectedInput: 'dig @192.0.2.53 example.test SOA',
      acceptedInputs: ['dig @192.0.2.53 example.test SOA', 'dig @192.0.2.53 -t SOA example.test', 'nslookup -type=SOA example.test 192.0.2.53', 'host -t SOA example.test 192.0.2.53'],
      output: 'Synthetische Beispielantwort:\nexample.test. IN SOA ns1.example.test. hostmaster.example.test. 2026121701 ...',
      explanation:
        'Der SOA-Record enthält zentrale Zonendaten, darunter den primären Nameserver und die Seriennummer. Eine größere Seriennummer zeigt üblicherweise neuere Zonendaten an.',
    },
    {
      prompt: 'Frage den NS-Record derselben Übungszone example.test beim rekursiven DNS-Übungsserver 192.0.2.53 ab. Verwende dig, nslookup oder host.',
      placeholder: 'dig-Abfrage',
      expectedInput: 'dig @192.0.2.53 example.test NS',
      acceptedInputs: ['dig @192.0.2.53 example.test NS', 'dig @192.0.2.53 -t NS example.test', 'nslookup -type=NS example.test 192.0.2.53', 'host -t NS example.test 192.0.2.53'],
      output: 'Synthetische Beispielantwort:\nexample.test. IN NS ns1.example.test.\nexample.test. IN NS ns2.example.test.',
      explanation:
        'NS-Records nennen die Nameserver, die für eine Zone zuständig sind. Die Abfrage beantwortet eine andere Frage als SOA: Sie liefert die Nameservernamen.',
    },
    {
      prompt: 'Frage den MX-Record derselben Übungszone example.test beim rekursiven DNS-Übungsserver 192.0.2.53 ab. Verwende dig, nslookup oder host.',
      placeholder: 'dig-Abfrage',
      expectedInput: 'dig @192.0.2.53 example.test MX',
      acceptedInputs: ['dig @192.0.2.53 example.test MX', 'dig @192.0.2.53 -t MX example.test', 'nslookup -type=MX example.test 192.0.2.53', 'host -t MX example.test 192.0.2.53'],
      output: 'Synthetische Beispielantwort:\nexample.test. IN MX 10 mail.example.test.',
      explanation:
        'MX-Records nennen Mailserver und Präferenzwerte. Bei mehreren Einträgen wird der kleinere Wert zuerst versucht. Die Antwort ist fest vorgegeben und wurde nicht im Netz abgefragt.',
    },
  ],
  'ab-ip-zwei-netze': [
    {
      prompt: 'Gib eine Linux-Befehlseingabe ein, die IP-Adressen und Netzmasken beziehungsweise Präfixe aller Schnittstellen anzeigt.',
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
      prompt: 'Gib eine Linux-Befehlseingabe ein, die die Default-Route und verbundenen IPv4-Netze aus der Routingtabelle anzeigt.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ip route',
      acceptedInputs: ['ip route', 'ip r', 'route -n', 'netstat -rn'],
      output: 'Synthetisches Beispiel:\ndefault via 10.20.0.1 dev enp0s3\n10.20.0.0/24 dev enp0s3 src 10.20.0.10\n192.168.50.0/24 dev enp0s8 src 192.168.50.10',
      explanation:
        'Die Routingtabelle bindet ein Zielpräfix an ein Interface und optional an einen nächsten Hop. Hier zeigt die Route, dass 10.20.0.0/24 über enp0s3 läuft; laut Beispieltopologie ist das das KTDS-Netz. 192.168.0.0/16 ist genauso privat, gehört hier aber zu einem anderen Netz. Für die reale Umgebung gelten deren Interface-, Präfix- und Routeneinträge.',
    },
  ],
  'ab-hostbits': [
    {
      answerMode: 'mc',
      prompt: 'Ein IPv4-Netz hat das Präfix /26. Wie viele Host-Bits bleiben in der 32-Bit-Adresse?',
      options: ['6 Bit', '26 Bit', '32 Bit', '58 Bit'],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: IPv4 hat 32 Bit. 32 − 26 Netz-Bits = 6 Host-Bits.',
        '26 ist die Zahl der Netz-Bits, nicht der Host-Bits.',
        '32 ist die Gesamtzahl der IPv4-Bits. Der Netzanteil belegt bereits 26 davon.',
        'Die Zahl entsteht durch Addition und kann nicht die verbleibenden Bits angeben.',
      ],
      output: '32 Gesamtbits − 26 Netzbits = 6 Host-Bits.',
      explanation:
        'IPv4-Adressen haben immer 32 Bit. Das Präfix /26 belegt 26 Bit für das Netz. Die übrigen 32 − 26 = 6 Bit können innerhalb des Netzes variieren.',
    },
    {
      answerMode: 'mc',
      prompt: 'Wie viele gewöhnliche Hostadressen sind in einem IPv4-Subnetz mit Präfix /26 nutzbar? /31-Sonderfälle sind nicht gemeint.',
      options: ['62 Adressen', '64 Adressen', '30 Adressen', '126 Adressen'],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: 6 Host-Bits ergeben 2⁶ = 64 Adressen. Netz- und Broadcast-Adresse sind keine gewöhnlichen Hostadressen: 64 − 2 = 62.',
        '64 zählt alle Adressen im Block einschließlich Netz- und Broadcast-Adresse.',
        '30 wäre die übliche Hostzahl bei /27, nicht bei /26.',
        '126 ist die übliche Hostzahl bei /25.',
      ],
      output: '2^6 Gesamtadressen = 64; abzüglich Netz- und Broadcast-Adresse: 64 − 2 = 62.',
      explanation:
        'Zuerst die Host-Bits bestimmen, dann 2 hoch diese Zahl rechnen. In einem gewöhnlichen IPv4-Subnetz sind die Netzadresse und die Broadcast-Adresse keine Hostadressen. Sonderfälle wie /31 für Punkt-zu-Punkt-Verbindungen gesondert behandeln.',
    },
  ],
  'ab-wireshark-bereiche': [
    {
      prompt: 'Öffne ktn-three-way-handshake.pcap. Der Mitschnitt enthält den Web-TCP-Handshake in Stream 0. Gib den Wireshark-Anzeigefilter ein, der alle Pakete dieser Verbindung zeigt.',
      placeholder: 'Wireshark-Anzeigefilter',
      expectedInput: 'tcp.stream eq 0',
      acceptedInputs: ['tcp.stream eq 0', 'tcp.stream == 0'],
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
      acceptedInputs: ['tcp.port == 80', 'tcp.port eq 80'],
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
      acceptedInputs: ['tcp port 80', 'tcp and port 80'],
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
      prompt: 'Welche Linux-Eingabe zeigt die gewählte Route zum IPv4-Ziel 203.0.113.20, einschließlich Gateway, Interface und Quelladresse?',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ip route get 203.0.113.20',
      acceptedInputs: ['ip route get 203.0.113.20', 'ip r get 203.0.113.20'],
      output: 'Synthetisches Beispiel:\n203.0.113.20 via 192.0.2.1 dev eth0 src 192.0.2.10',
      explanation:
        'Die Ausgabe benennt Ziel, nächsten Hop (via), Ausgangsinterface (dev) und verwendete Quelladresse (src). Für ein nicht genauer passendes Ziel greift meist die Default-Route. Die Adressen stammen aus reservierten Dokumentationsnetzen.',
    },
  ],
  'ab-traceroute-grenzen': [
    {
      prompt: 'Gib einen numerischen IPv4-Befehl mit traceroute oder tracepath für die reservierte Beispieladresse 198.51.100.20 ein.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'traceroute -n 198.51.100.20',
      acceptedInputs: ['traceroute -n 198.51.100.20', 'traceroute 198.51.100.20', 'tracepath -n 198.51.100.20'],
      output: 'Synthetische Beispielausgabe:\n1  192.0.2.1  1.2 ms\n2  * * *\n3  203.0.113.1  8.4 ms\n4  198.51.100.20  12.1 ms',
      explanation:
        'Jede Probe startet mit einer TTL, die schrittweise erhöht wird. Ein Stern bedeutet nur, dass innerhalb des Zeitlimits keine Antwort sichtbar war. Router oder Firewalls können ICMP filtern oder begrenzen; ein Stern beweist keinen Ausfall.',
    },
  ],
  'ab-ping-r-vs-traceroute': [
    {
      prompt: 'Gib den Linux-Ping-Befehl ein, der für 198.51.100.20 die IPv4-Record-Route-Option anfragt.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'ping -R 198.51.100.20',
      acceptedInputs: ['ping -R 198.51.100.20', 'ping -R -c 1 198.51.100.20'],
      output: 'Beispiel: ping -R 198.51.100.20',
      explanation:
        'Die IPv4-Record-Route-Option kann Routeradressen im Paket aufzeichnen. Sie hat nur Platz für wenige Einträge und wird oft nicht unterstützt. traceroute nutzt stattdessen Probes mit veränderter TTL und zeigt den Hinweg.',
    },
    {
      prompt: 'Gib einen numerischen traceroute- oder tracepath-Befehl für den Hinweg zu 198.51.100.20 ein.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'traceroute -n 198.51.100.20',
      acceptedInputs: ['traceroute -n 198.51.100.20', 'traceroute 198.51.100.20', 'tracepath -n 198.51.100.20'],
      output: 'Synthetisches Beispiel: 192.0.2.1 → 203.0.113.1 → 198.51.100.20',
      explanation:
        'Ein traceroute vom eigenen Rechner untersucht den Hinweg der Probes. Ein vollständiger Rückweg ist daraus nicht sicher abzulesen. Dafür braucht man eine Messung aus der Gegenrichtung oder eine unterstützte Record-Route-Methode.',
    },
  ],
  'ab-arp-paket': [
    {
      prompt: 'Die IPv4-Beispielanalyse zeigt eine ARP-Anfrage nach 192.0.2.1 und deren Antwort. Gib den Wireshark-Anzeigefilter ein, der beide ARP-Pakete anzeigt.',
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
      prompt: 'Öffne die beigefügte Datei ktn-ipv4-fragmentierung.pcap. Gib einen Wireshark-Anzeigefilter ein, der IPv4-Datagramme mit gesetztem MF-Flag oder einem Fragment-Offset größer null zeigt.',
      placeholder: 'Wireshark-Anzeigefilter',
      expectedInput: 'ip.flags.mf == 1 || ip.frag_offset > 0',
      acceptedInputs: ['ip.flags.mf == 1 || ip.frag_offset > 0', 'ip.flags.mf==1||ip.frag_offset>0', 'ip.flags.mf eq 1 or ip.frag_offset gt 0'],
      output: 'Synthetische PCAP-Zeilen:\nID 0x4242 · Offset 0 · MF 1 · Daten 744 Byte\nID 0x4242 · Offset 93 · MF 1 · Daten 744 Byte\nID 0x4242 · Offset 186 · MF 0 · Daten 520 Byte',
      explanation:
        'Gleiche Quell- und Zieladresse, Protokoll und Identification-Feld gehören zur Zuordnung. MF=1 bedeutet: Es folgen weitere Fragmente. Das letzte Fragment hat MF=0. Der Offset wird in 8-Byte-Einheiten angegeben; die Beispiel-PCAP enthält keine realen Mitschnitte.',
    },
    {
      answerMode: 'mc',
      prompt: 'In ktn-ipv4-fragmentierung.pcap liegen mehrere IPv4-Fragmente vor. Welche Felder helfen dabei, Fragmente desselben Datagramms zuzuordnen und ihre Position zusammenzusetzen?',
      options: [
        'Gleiche Quell- und Ziel-IP, Protokoll und Identification; Fragment Offset für die Position, MF für weitere Fragmente',
        'Gleiche Ethernet-Quell-MAC und TCP-Port; TTL ordnet die Nutzdatenposition',
        'Nur gleiche Identification; die Reihenfolge ergibt sich aus der Reihenfolge in der Paketliste',
        'DNS-ID und UDP-Port; das DF-Flag gibt die Position jedes Fragments an',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: Die Kombination aus Quell-/Ziel-IP, Protokoll und Identification ordnet Fragmente zu. Offset gibt die Position, MF signalisiert weitere Fragmente.',
        'Ethernet-Adressen können sich auf dem Weg ändern, und TCP-Ports sind nicht das Zuordnungsschema für IPv4-Fragmente.',
        'Identification allein reicht nicht; sie kann in verschiedenen Datagrammen wiederverwendet werden. Die Offset-Felder bestimmen die Position.',
        'DNS-ID ist hier nicht relevant. DF bedeutet Don’t Fragment und enthält keine Positionsangabe.',
      ],
      output: 'Zum Zusammenfügen gleicher Quell- und Zieladresse, IP-Protokoll sowie Identification prüfen; danach mit Fragment Offset ordnen und das letzte Fragment am MF-Flag erkennen.',
      explanation:
        'Fragmente gehören zusammen, wenn Quelladresse, Zieladresse, Protocol und Identification übereinstimmen. Fragment Offset gibt die Position im ursprünglichen Datenteil an; MF=1 zeigt an, dass noch weitere Fragmente folgen.',
    },
    {
      answerMode: 'mc',
      prompt: 'Im zweiten Fragment der Datei ktn-ipv4-fragmentierung.pcap steht im Feld Fragment Offset der Wert 93. An welcher Byteposition der ursprünglichen IP-Nutzdaten beginnt dieses Fragment?',
      options: ['Bei Byte 744', 'Bei Byte 93', 'Bei Byte 8', 'Bei Byte 93 000'],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: IPv4 zählt Fragment-Offsets in 8-Byte-Einheiten. 93 × 8 = 744 Byte.',
        '93 ist die Zahl der 8-Byte-Blöcke, nicht die Byteposition.',
        '8 Byte ist die Größe einer Offset-Einheit; der Feldwert muss damit multipliziert werden.',
        'Hier wurde der Offset falsch als Dezimalstellenwert interpretiert. Multipliziere 93 mit 8.',
      ],
      output: '93 × 8 Byte = 744 Byte.',
      explanation:
        'Das Offset-Feld zählt nicht einzelne Byte, sondern 8-Byte-Blöcke. Multipliziere daher den Feldwert mit acht. Für 93 ergibt sich 744 Byte.',
    },
  ],
  'ab-ndp-dad': [
    {
      prompt: 'Gib einen Wireshark-Filter ein, der Neighbor Solicitations und Advertisements anzeigt.',
      placeholder: 'Wireshark-Anzeigefilter',
      expectedInput: 'icmpv6.type == 135 || icmpv6.type == 136',
      acceptedInputs: ['icmpv6.type == 135 || icmpv6.type == 136', 'icmpv6.type==135||icmpv6.type==136', 'icmpv6.type eq 135 or icmpv6.type eq 136'],
      output: 'Typ 135: Neighbor Solicitation · Typ 136: Neighbor Advertisement',
      explanation:
        'Neighbor Solicitation fragt nach einem Nachbarn oder prüft eine Adresse; Neighbor Advertisement enthält eine Antwort. NDP verwendet ICMPv6 und Multicastgruppen.',
    },
  ],
  'ab-tcp-abbau': [
    {
      prompt: 'Öffne die beigefügte TCP-Beispielaufzeichnung. Dort ist der Verbindungsaufbau und -abbau in Stream 0. Gib den Wireshark-Anzeigefilter ein, der nur diesen Stream zeigt.',
      placeholder: 'Wireshark-Anzeigefilter',
      expectedInput: 'tcp.stream eq 0',
      acceptedInputs: ['tcp.stream eq 0'],
      output: 'Synthetisches Beispiel:\nSYN → SYN/ACK → ACK → … → FIN/ACK → FIN/ACK → ACK',
      explanation:
        'FIN beendet eine Richtung geordnet; beide Seiten können ihre Senderichtung getrennt schließen. Daher kann der normale Abbau mehrere FIN- und ACK-Pakete enthalten. RST beendet oder weist eine Verbindung abrupt zurück.',
    },
    {
      answerMode: 'mc',
      prompt: 'Welche Aussage beschreibt FIN und RST beim TCP-Verbindungsabbau korrekt?',
      options: [
        'FIN signalisiert ein geordnetes Ende einer Senderichtung; RST setzt die Verbindung abrupt zurück.',
        'FIN setzt die Verbindung abrupt zurück; RST bestätigt alle ausstehenden Daten geordnet.',
        'FIN und RST bedeuten beide ausschließlich, dass der Server normal geschlossen hat.',
        'RST ist die Bestätigung eines FIN und muss bei jedem normalen Abbau folgen.',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: FIN schließt eine Senderichtung geordnet; RST ist ein sofortiger Reset oder eine Zurückweisung.',
        'Die Bedeutungen sind vertauscht. RST ist der abrupte Reset.',
        'FIN/RST geben nicht zwingend an, dass nur der Server geschlossen hat; FIN schließt eine Richtung.',
        'Ein normaler TCP-Abbau wird mit FIN/ACK ausgetauscht. RST ist dafür nicht erforderlich.',
      ],
      output: 'FIN signalisiert das geordnete Ende einer Senderichtung. RST setzt die Verbindung sofort zurück oder weist sie zurück.',
      explanation:
        'TCP-FIN lässt ausstehende Daten und Bestätigungen geordnet abschließen. RST ist ein sofortiger Reset und kann auf eine abgebrochene oder unerwartete Verbindung hinweisen.',
    },
  ],
  'ab-dns-records': [
    {
      prompt: 'Gib eine DNS-Abfrage mit dig, nslookup oder host ein, die den MX-Record der Übungszone example.test beim rekursiven DNS-Übungsserver 192.0.2.53 abfragt.',
      placeholder: 'DNS-Abfrage eingeben',
      expectedInput: 'dig @192.0.2.53 example.test MX',
      acceptedInputs: ['dig @192.0.2.53 example.test MX', 'dig @192.0.2.53 -t MX example.test', 'nslookup -type=MX example.test 192.0.2.53', 'host -t MX example.test 192.0.2.53'],
      output: 'Synthetische Beispielantwort:\nexample.test.  300  IN  MX  10 mail.example.test.',
      explanation:
        'MX nennt Mailserver und eine Präferenzzahl. Bei mehreren MX-Einträgen wird zuerst der kleinere Präferenzwert versucht. example.test ist eine reservierte Beispieldomain; die Ausgabe ist nicht live abgefragt.',
    },
  ],
  'ab-email-rollen': [
    {
      prompt: 'Öffne im Übungsdialog eine SMTP-Verbindung zum reservierten Server mail.example.test auf TCP-Port 25.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'telnet mail.example.test 25',
      acceptedInputs: ['telnet mail.example.test 25', 'nc mail.example.test 25'],
      output: 'Synthetische Begrüßung:\n220 mail.example.test ESMTP ready',
      explanation:
        'Ein Mailprogramm (MUA) übergibt eine ausgehende Nachricht per SMTP an einen Mailserver (MTA). Im Trainer wird keine Verbindung aufgebaut; die Antwort ist fest vorgegeben.',
    },
    {
      prompt: 'Melde den SMTP-Client client.example.test mit EHLO beim Server an. Gib die vollständige SMTP-Zeile ein.',
      placeholder: 'SMTP-Zeile',
      expectedInput: 'EHLO client.example.test',
      acceptedInputs: ['EHLO client.example.test', 'HELO client.example.test'],
      output: 'Synthetische Antwort: 250 mail.example.test',
      explanation:
        'EHLO meldet den Client und kann SMTP-Erweiterungen aushandeln. HELO ist die ältere Grundform. Beide Befehle gehören zum SMTP-Dialog.',
    },
    {
      prompt: 'Setze im SMTP-Envelope sender@example.test als Absender. Gib die vollständige MAIL-FROM-Zeile ein.',
      placeholder: 'SMTP-Zeile',
      expectedInput: 'MAIL FROM:<sender@example.test>',
      acceptedInputs: ['MAIL FROM:<sender@example.test>'],
      output: 'Synthetische Antwort: 250 Sender accepted',
      explanation:
        'MAIL FROM legt den Envelope-Absender für den Transport fest. Dieser kann vom sichtbaren From-Feld im Nachrichtentext abweichen.',
    },
    {
      prompt: 'Setze im SMTP-Envelope recipient@example.test als Empfänger. Gib die vollständige RCPT-TO-Zeile ein.',
      placeholder: 'SMTP-Zeile',
      expectedInput: 'RCPT TO:<recipient@example.test>',
      acceptedInputs: ['RCPT TO:<recipient@example.test>'],
      output: 'Synthetische Antwort: 250 Recipient accepted',
      explanation:
        'RCPT TO nennt einen Envelope-Empfänger. Der Befehl kann für mehrere Empfänger wiederholt werden. Es wird hier keine echte Mail versendet.',
    },
    {
      prompt: 'Beginne nach den Envelope-Befehlen den SMTP-Nachrichtenteil. Verwende den Header Subject: Test, eine Leerzeile, den Text Hallo und anschließend eine einzelne Zeile mit einem Punkt.',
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
      prompt: 'Öffne im Übungsdialog eine POP3-Verbindung zum reservierten Server mail.example.test auf TCP-Port 110.',
      placeholder: 'Befehl eingeben',
      expectedInput: 'telnet mail.example.test 110',
      acceptedInputs: ['telnet mail.example.test 110', 'nc mail.example.test 110'],
      output: 'Synthetische Begrüßung: +OK mail.example.test ready',
      explanation:
        'POP3 ist ein Protokoll zum Abruf eines Postfachs. Hier wird keine Verbindung aufgebaut. In einem echten Labor ausschließlich den freigegebenen Server und ein Übungskonto verwenden.',
    },
    {
      prompt: 'Verwende im synthetischen POP3-Dialog den Platzhalterbenutzer student und das Platzhalterkennwort demo-only. Liste die Nachrichten, rufe Nachricht 1 ab und beende die Sitzung. Gib alle Zeilen in dieser Reihenfolge ein.',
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
      acceptedInputs: ['ip route', 'ip r', 'route -n', 'netstat -rn'],
      output: 'Synthetisches Beispiel:\ndefault via 10.20.0.1 dev enp0s3\n10.20.0.0/24 dev enp0s3 src 10.20.0.10',
      explanation:
        'Die Route zeigt, über welche Schnittstelle und welchen nächsten Hop ein Ziel erreicht wird. Sie ergänzt die Adressliste: Eine Adresse allein erklärt noch nicht, für welchen Verkehr die Schnittstelle verwendet wird.',
    },
  ],
  'o03-1uadk9e': [
    {
      answerMode: 'mc',
      prompt: 'Welche Reihenfolge beschreibt den normalen DHCPv4-Adressvergabeprozess (DORA)?',
      options: [
        'Discover → Offer → Request → Acknowledge',
        'Offer → Discover → Acknowledge → Request',
        'Request → Discover → Offer → Acknowledge',
        'Discover → Request → Offer → Acknowledge',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: Der Client sucht einen Server, erhält ein Angebot, fordert es an und bekommt die Bestätigung.',
        'Der Client muss zuerst Discover senden; ein Offer kommt erst als Antwort.',
        'Ein Client kann ein Angebot nicht vor dem Discover anfordern.',
        'Der Server muss sein Offer senden, bevor der Client mit Request antwortet.',
      ],
      output: 'DORA: Der Client sucht einen Server, erhält ein Angebot, fordert eines an und bekommt die Bestätigung.',
      explanation:
        'DORA ist die Reihenfolge Discover, Offer, Request, Acknowledge. Der Client kann zu Beginn noch keine normale IPv4-Adresse verwenden; die erste Suche wird deshalb typischerweise als Broadcast gesendet.',
    },
    {
      answerMode: 'mc',
      prompt: 'Welche Zuordnungen von Adresskonfigurationsverfahren und IP-Version sind korrekt? Wähle beide zutreffenden Antworten.',
      options: [
        'IPv4: manuelle statische Konfiguration',
        'IPv6: SLAAC auf Grundlage von Router Advertisements',
        'IPv4: SLAAC auf Grundlage von Router Advertisements',
        'IPv6: DHCPDISCOVER und DHCPOFFER aus DHCPv4',
      ],
      correctOptions: [0, 1],
      optionFeedback: [
        'Richtig: Bei statischer Konfiguration werden IPv4-Adresse und weitere Werte manuell festgelegt.',
        'Richtig: SLAAC ist ein IPv6-Verfahren, das Router Advertisements verwendet.',
        'SLAAC ist die IPv6-Adressautokonfiguration und vergibt keine IPv4-Adresse.',
        'DHCPDISCOVER und DHCPOFFER gehören zu DHCPv4, nicht zu einer IPv6-Konfiguration.',
      ],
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
      answerMode: 'mc',
      prompt: 'Ein Host muss im selben IPv4-Subnetz die MAC-Adresse für 192.0.2.1 finden. Welche Reihenfolge beschreibt die ARP-Auflösung?',
      options: [
        'ARP-Cache prüfen → falls kein Eintrag: Broadcast-Request → gezielte Reply → Zuordnung im Cache speichern',
        'Broadcast-Request senden → danach Cache prüfen → Router leitet die MAC-Antwort weiter',
        'DNS-Cache prüfen → Unicast-Request an 192.0.2.1 → IP-Adresse speichern',
        'ARP-Cache löschen → gezielte Anfrage an alle Geräte → Broadcast-Reply speichern',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: Erst wird der Cache geprüft. Fehlt der Eintrag, folgt der Broadcast-Request; das Ziel antwortet üblicherweise gezielt.',
        'Der Cache wird vor der Anfrage geprüft. ARP-Broadcasts werden nicht über Router weitergeleitet.',
        'DNS löst Namen auf. ARP ordnet eine lokale IPv4-Adresse einer MAC-Adresse zu.',
        'Eine Anfrage an alle Geräte ist ein Broadcast; die passende Antwort erfolgt typischerweise gezielt und wird anschließend gespeichert.',
      ],
      output: 'Der Sender fragt im lokalen Netz nach der MAC-Adresse, erhält die Zuordnung und speichert sie zeitlich begrenzt.',
      explanation:
        'Zuerst wird der ARP-Cache geprüft. Fehlt ein Eintrag, geht die Anfrage als Broadcast an alle Geräte des lokalen Links. Das passende Gerät antwortet üblicherweise gezielt; der Sender speichert die Zuordnung für spätere Pakete.',
    },
  ],
  'o04-1wu20xc': [
    {
      prompt: 'Öffne ktn-ipv4-fragmentierung.pcap. Gib einen Wireshark-Anzeigefilter ein, der IPv4-Datagramme mit gesetztem MF-Flag oder einem Fragment-Offset größer null einblendet.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'ip.flags.mf == 1 || ip.frag_offset > 0',
      acceptedInputs: ['ip.flags.mf == 1 || ip.frag_offset > 0', 'ip.flags.mf==1||ip.frag_offset>0'],
      output: 'Synthetische PCAP-Beispielwerte: Identification 0x4242 · Fragment-Offsets 0, 93 und 186 · MF 1, 1 und 0.',
      explanation:
        'MF=1 zeigt an, dass weitere Fragmente folgen; das letzte Fragment hat MF=0. Identification sowie Quell- und Zieladresse helfen, Fragmente desselben Datagramms zuzuordnen. Der Filter verwendet Wireshark-Anzeigefeldnamen.',
    },
    {
      answerMode: 'mc',
      prompt: 'Im zweiten Fragment von ktn-ipv4-fragmentierung.pcap steht Fragment Offset 93. Bei welchem Byte-Offset der ursprünglichen IP-Nutzdaten beginnt es?',
      options: ['744 Byte', '93 Byte', '8 Byte', '1480 Byte'],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: 93 Offset-Einheiten × 8 Byte je Einheit = 744 Byte.',
        'Der angezeigte Offset zählt 8-Byte-Einheiten statt einzelner Byte.',
        '8 Byte entsprechen nur einer Offset-Einheit; multipliziere mit dem Feldwert 93.',
        '1480 Byte wäre ein anderer möglicher Offsetwert, aber nicht das Ergebnis für den Feldwert 93.',
      ],
      output: '93 × 8 Byte = 744 Byte.',
      explanation:
        'Das IPv4-Fragment-Offset zählt 8-Byte-Blöcke. Multipliziere deshalb den Offset-Wert mit 8, um die Startposition in Byte zu erhalten. Der Offset bezieht sich auf den Datenteil des ursprünglichen IP-Datagramms.',
    },
    {
      answerMode: 'mc',
      prompt: 'Welches Gerät darf auf dem Übertragungsweg ein zu großes IP-Paket fragmentieren?',
      options: [
        'Bei IPv4 darf ein Router fragmentieren, wenn DF nicht gesetzt ist; bei IPv6 fragmentiert nur der Quellhost.',
        'Bei IPv4 und IPv6 fragmentiert immer der nächste Router.',
        'Bei IPv4 fragmentiert nur der Quellhost; bei IPv6 darf jeder Router fragmentieren.',
        'Weder bei IPv4 noch bei IPv6 ist Fragmentierung möglich.',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: IPv4-Router dürfen ohne DF fragmentieren. IPv6-Router fragmentieren nicht; der Quellhost passt das Paket an.',
        'IPv6-Router fragmentieren nicht, und bei IPv4 verhindert das gesetzte DF-Flag eine Fragmentierung durch Router.',
        'Die Regeln sind vertauscht: IPv6-Router dürfen nicht fragmentieren.',
        'Beide IP-Versionen kennen Fragmentierung, aber mit unterschiedlichen Regeln und Zuständigkeiten.',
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
      acceptedInputs: ['smtp || tls', 'smtp||tls', 'smtp or tls'],
      output: 'Beispiel: vor STARTTLS kann SMTP lesbare Befehle enthalten; danach erscheinen TLS-Datensätze statt lesbarem Mailtext.',
      explanation:
        'Der Filter zeigt von Wireshark erkannte SMTP- und TLS-Pakete. Bei STARTTLS kann ein Klartextdialog vor dem TLS-Wechsel sichtbar sein. Bei TLS von Verbindungsbeginn an fehlt dieser Klartextanfang. Die Filterung selbst erzeugt keinen Netzverkehr.',
    },
    {
      answerMode: 'mc',
      prompt: 'Ein TLS-Mitschnitt liegt ohne Sitzungsschlüssel vor. Welche Aussage zu den sichtbaren Informationen trifft am ehesten zu?',
      options: [
        'IP-Adressen, Ports, Zeitpunkte und Paketlängen sind meist sichtbar; der geschützte Anwendungsinhalt bleibt verschlüsselt.',
        'Der gesamte Mitschnitt einschließlich IP-Adressen und Paketlängen ist unsichtbar.',
        'Der Mailtext ist immer lesbar, weil Wireshark TLS automatisch entschlüsselt.',
        'Ohne Schlüssel sind nur Ethernet-MAC-Adressen sichtbar; IP-Adressen und Ports sind verschlüsselt.',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: TLS schützt den Anwendungsinhalt; die Paket- und Transportmetadaten bleiben häufig beobachtbar.',
        'Verschlüsselung versteckt nicht den gesamten Netzverkehr. Adressen und äußere Paketmerkmale bleiben sichtbar.',
        'Wireshark kann TLS nicht ohne passende Sitzungsschlüssel automatisch entschlüsseln.',
        'IP-Adressen und TCP/UDP-Ports gehören zu äußeren Headern und bleiben üblicherweise sichtbar.',
      ],
      output: 'Sichtbar bleiben häufig Adressen, Ports, Zeitpunkte, Paketlängen und Teile des TLS-Handshakes; der geschützte Anwendungsinhalt bleibt ohne passende Schlüssel verschlüsselt.',
      explanation:
        'Verschlüsselung schützt den Nachrichteninhalt auf dem Übertragungsweg. Sie versteckt nicht automatisch alle Verbindungsmetadaten. Welche Handshake-Details sichtbar sind, hängt unter anderem von TLS-Version und Sitzungsschlüsseln ab.',
    },
  ],
  'o11-9an03p': [
    {
      prompt: 'Für die freigegebene Loopback-Demo auf 127.0.0.1:18080: Gib den BPF-Mitschnittfilter ein, der nur TCP-Verkehr auf Port 18080 aufzeichnet.',
      placeholder: 'Mitschnittfilter',
      expectedInput: 'tcp port 18080',
      acceptedInputs: ['tcp port 18080', 'tcp and port 18080'],
      output: 'Der Mitschnitt wird auf den lokalen TCP-Demo-Port 18080 begrenzt.',
      explanation:
        'Ein enger Mitschnittfilter reduziert die gespeicherten Daten schon während der Aufnahme. Die Demo lauscht ausschließlich auf 127.0.0.1. Mitschnitte dürfen nur auf freigegebenen Systemen und nach den geltenden Laborregeln erstellt werden.',
    },
    {
      answerMode: 'mc',
      prompt: 'Welche Reihenfolge haben die drei Hauptbereiche der Wireshark-Oberfläche von oben nach unten?',
      options: [
        'Paketliste → Paketdetails → Byte-Ansicht',
        'Byte-Ansicht → Paketliste → Paketdetails',
        'Paketdetails → Byte-Ansicht → Paketliste',
        'Paketliste → Byte-Ansicht → Paketdetails',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: Oben die Paketliste, darunter die dekodierten Paketdetails, unten die Rohbytes.',
        'Die Byte-Ansicht befindet sich normalerweise unten, nicht oben.',
        'Die Paketliste steht oben und hilft beim Auswählen eines Pakets.',
        'Paketdetails werden vor der Byte-Ansicht angezeigt.',
      ],
      output: 'Oben: Paketliste · Mitte: dekodierte Paketdetails · Unten: Rohdaten als Bytes.',
      explanation:
        'Die Paketliste hilft, ein Paket über Zeit, Quelle, Ziel und Protokoll zu finden. Die Detailansicht zerlegt es nach Protokollfeldern. Die Byte-Ansicht zeigt den Rohinhalt als Hexadezimal- und Textdarstellung.',
    },
  ],
  'ab-pdu-kapselung': [
    {
      prompt: 'Öffne die beigefügte TCP-Beispielaufzeichnung. Der Web-TCP-Stream ist dort Stream 0. Gib den Wireshark-Anzeigefilter ein, der genau diesen Stream anzeigt.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'tcp.stream eq 0',
      acceptedInputs: ['tcp.stream eq 0'],
      output: 'Im Beispiel ist in der Paketdetailansicht Ethernet II, IPv4, TCP und HTTP zu sehen.',
      explanation:
        'Der Stream-Filter fasst die Pakete einer Verbindung zusammen. Wähle ein Paket aus und klappe die Protokollabschnitte in der Detailansicht auf, um die Kapselung zu untersuchen.',
    },
    {
      answerMode: 'mc',
      prompt: 'Welche Beschreibung der Rollen von HTTP, TCP, IPv4 und Ethernet II passt zu der Beispielverbindung?',
      options: [
        'HTTP beschreibt die Webanfrage; TCP transportiert sie zuverlässig; IPv4 adressiert das Netz-Ziel; Ethernet II transportiert den Frame auf dem lokalen Link.',
        'Ethernet II adressiert den gesamten Internetweg; IPv4 prüft den HTTP-Inhalt; TCP wählt den Webservernamen.',
        'HTTP stellt die MAC-Adresse bereit; TCP routet zwischen IP-Netzen; IPv4 bestätigt jedes einzelne Byte.',
        'IPv4 verschlüsselt den Webinhalt; Ethernet II weist Ports Prozessen zu; HTTP stellt IP-Adressen bereit.',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: Jede Schicht erfüllt ihre eigene Aufgabe und kapselt die nächsthöhere Schicht.',
        'Ethernet II gilt nur für den lokalen Link. Namen löst DNS auf; HTTP beschreibt die Anwendungsnachricht.',
        'Router leiten IP-Pakete weiter; TCP bestätigt Datenströme. MAC-Adressen gehören zur Sicherungsschicht.',
        'IP und Ethernet verschlüsseln nicht automatisch den Inhalt. Ports sind Bestandteil von TCP oder UDP.',
      ],
      output: 'HTTP: Webprotokoll · TCP: zuverlässiger Transport · IPv4: logische Adressierung und Weiterleitung · Ethernet II: Übertragung auf dem lokalen Link.',
      explanation:
        'Die Schichten ergänzen einander: HTTP beschreibt die Anwendungskommunikation, TCP ordnet und bestätigt den Bytestrom, IPv4 ermöglicht Weiterleitung zwischen Netzen und Ethernet II transportiert den Frame auf einem einzelnen Link.',
    },
    {
      answerMode: 'mc',
      prompt: 'In der Paketdetailansicht stehen HTTP, TCP, IPv4 und Ethernet II. Welche Reihenfolge zeigt die Kapselung vom inneren Anwendungsprotokoll nach außen?',
      options: [
        'HTTP → TCP → IPv4 → Ethernet II',
        'Ethernet II → IPv4 → TCP → HTTP',
        'HTTP → IPv4 → Ethernet II → TCP',
        'TCP → HTTP → IPv4 → Ethernet II',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: HTTP-Nutzdaten liegen in TCP, TCP in IPv4 und IPv4 im Ethernet-Frame.',
        'Das ist die Leserichtung der äußeren Header zum inneren Inhalt, nicht vom innersten Protokoll nach außen.',
        'TCP transportiert HTTP und liegt damit zwischen HTTP und IPv4.',
        'HTTP liegt innerhalb von TCP und nicht umgekehrt.',
      ],
      output: 'Jede äußere Schicht transportiert die Daten der nächsthöheren Schicht: HTTP liegt in TCP, TCP in IP, IP im Ethernet-Frame.',
      explanation:
        'Beim Senden wandern die Daten von der Anwendung nach unten durch die Schichten. Jede Schicht ergänzt ihren Header; am Empfänger werden die Header wieder schrittweise ausgewertet. Das ist Kapselung.',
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
      answerMode: 'mc',
      prompt: 'Welche Zuordnung aller IPv6-Präfixe zu Adressarten und Gültigkeitsbereichen ist korrekt?',
      options: [
        'fe80::/10 Link-Local; fc00::/7 Unique-Local; 2000::/3 Global-Unicast; ::1/128 Loopback; ff00::/8 Multicast',
        'fe80::/10 Global-Unicast; fc00::/7 Link-Local; 2000::/3 Multicast; ::1/128 Loopback; ff00::/8 Unique-Local',
        'fe80::/10 Unique-Local; fc00::/7 Global-Unicast; 2000::/3 Link-Local; ::1/128 Multicast; ff00::/8 Loopback',
        'fe80::/10 Link-Local; fc00::/7 Multicast; 2000::/3 Unique-Local; ::1/128 Global-Unicast; ff00::/8 Loopback',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: fe80::/10 ist Link-Local, fc00::/7 Unique-Local, 2000::/3 Global-Unicast, ::1 Loopback und ff00::/8 Multicast.',
        'fe80::/10 ist nicht global routbar; ff00::/8 bezeichnet Multicast.',
        '2000::/3 ist Global-Unicast und ::1 ist Loopback.',
        'fc00::/7 ist Unique-Local, ::1 ist Loopback und ff00::/8 ist Multicast.',
      ],
      output: 'Link-Local gilt auf dem lokalen Link; Unique-Local ist für private Netze gedacht; Global-Unicast ist global adressierbar; Loopback führt zum eigenen Host; Multicast adressiert eine Gruppe.',
      explanation:
        'Die Bereiche haben unterschiedliche Gültigkeit. fe80::/10 wird nicht über Router weitergeleitet; fc00::/7 ist lokal organisiert; 2000::/3 ist der Global-Unicast-Bereich. ::1/128 ist die eigene Loopback-Adresse und ff00::/8 bezeichnet Multicast.',
    },
  ],
  'ab-tls-wireshark': [
    {
      prompt: 'Gib einen Wireshark-Anzeigefilter ein, der in einem geöffneten Mitschnitt alle von Wireshark als TLS dekodierten Pakete zeigt.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'tls',
      acceptedInputs: ['tls'],
      output: 'Synthetisches Beispiel: TLS ClientHello → ServerHello → verschlüsselte Anwendungsdaten.',
      explanation:
        'Der Protokollfilter zeigt von Wireshark erkannte TLS-Pakete. Bei TLS 1.3 sind weitere Handshake-Nachrichten nach ServerHello geschützt; die sichtbaren Details hängen von Version und Schlüsselmaterial ab.',
    },
    {
      answerMode: 'mc',
      prompt: 'Ein TLS-Mitschnitt liegt ohne Sitzungsschlüssel vor. Welche Felder bleiben typischerweise sichtbar?',
      options: [
        'IP-Adressen, Ports, Zeitpunkte und Paketlängen; der geschützte Anwendungsinhalt bleibt verschlüsselt.',
        'Nur der entschlüsselte HTTP- oder Mailtext; Paketlängen werden verborgen.',
        'Keine Informationen, auch keine IP-Adressen oder Zeitpunkte.',
        'IP-Adressen werden verschlüsselt, aber alle Anwendungsdaten bleiben lesbar.',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: Äußere Netz- und Transportheader sowie Paketmerkmale bleiben häufig sichtbar; TLS schützt den Inhalt.',
        'Ohne passende Schlüssel bleibt der Anwendungsinhalt nicht lesbar; Paketlängen bleiben sichtbar.',
        'TLS verschlüsselt nicht die äußeren IP-Header oder Zeitpunkte des Mitschnitts.',
        'Die IP-Header sind nicht Teil der TLS-Verschlüsselung, und Anwendungsdaten werden gerade geschützt.',
      ],
      output: 'Verbindungsmetadaten bleiben häufig sichtbar; der geschützte Anwendungsinhalt ist ohne passende Schlüssel nicht als Klartext lesbar.',
      explanation:
        'TLS schützt den Anwendungsinhalt, nicht sämtliche Metadaten der Verbindung. Adressen, Ports, Zeitpunkte und Paketlängen sind in der Regel weiterhin beobachtbar.',
    },
  ],
  'ab-dhcp-dora': [
    {
      answerMode: 'mc',
      prompt: 'Welche Angaben kann ein DHCPv4-Server typischerweise an einen Client übermitteln?',
      options: [
        'IPv4-Adresse, Subnetzmaske, Default-Gateway, DNS-Server und Lease-Dauer',
        'MAC-Adressen aller Internetrouter, TCP-Sequenznummer und TLS-Privatschlüssel',
        'Anwendungsprozess, HTTP-Pfad und Wireshark-Anzeigefilter',
        'Ethernet-CRC, IP-Fragment-Offset und DNS-Zonendatei als Ganzes',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: DHCP kann neben der Adresse unter anderem Netzmaske, Router, DNS-Server und Lease-Zeit bereitstellen.',
        'Diese Werte gehören nicht zu den üblichen DHCP-Konfigurationsoptionen.',
        'DHCP weist keine Anwendungsprozesse oder Wireshark-Filter zu.',
        'Ethernet-CRC und IPv4-Fragment-Offset sind keine Client-Konfigurationen, die DHCP üblicherweise verteilt.',
      ],
      output: 'Typische Konfigurationswerte: IPv4-Adresse, Subnetzmaske, Router/Default-Gateway, DNS-Server und Lease-Dauer.',
      explanation:
        'DHCP kann einem Client mehrere Parameter für den Netzwerkzugang übermitteln. Welche Optionen tatsächlich geliefert werden, hängt von der Serverkonfiguration ab.',
    },
    {
      prompt: 'Gib einen Wireshark-Anzeigefilter ein, der DHCPv4-Nachrichten in einem geöffneten Mitschnitt zeigt. Falls deine Wireshark-Version DHCPv4 noch als BOOTP dekodiert, ist auch dieser Protokollname gültig.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'dhcp',
      acceptedInputs: ['dhcp', 'bootp'],
      output: 'Wireshark kann DHCPv4-Nachrichten unter dem Protokollnamen DHCP oder BOOTP anzeigen.',
      explanation:
        'DHCPv4 basiert historisch auf BOOTP. Je nach Wireshark-Version und Dekodierung kann der Filtername dhcp oder bootp verwendet werden.',
    },
    {
      answerMode: 'mc',
      prompt: 'Ein DHCPv4-Client hat DHCPREQUEST gesendet. Welche Servernachricht bestätigt die ausgewählte Konfiguration?',
      options: ['DHCPACK', 'DHCPOFFER', 'DHCPDISCOVER', 'DHCPNAK in jedem erfolgreichen Fall'],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: DHCPACK bestätigt die Zuweisung, nachdem der Client ein Angebot angefordert hat.',
        'DHCPOFFER kommt vor DHCPREQUEST und enthält ein Angebot.',
        'DHCPDISCOVER ist die anfängliche Suche des Clients.',
        'DHCPNAK weist eine ungültige oder nicht verfügbare Konfiguration zurück; es ist keine Erfolgsbestätigung.',
      ],
      output: 'DHCPDISCOVER → DHCPOFFER → DHCPREQUEST → DHCPACK.',
      explanation:
        'Der Client sendet Discover, ein Server antwortet mit Offer, der Client fordert ein Angebot mit Request an und der Server bestätigt es mit Acknowledge. DHCP kann zusätzlich Netzmaske, Gateway, DNS-Server und Lease-Dauer liefern.',
    },
  ],
  'ab-remote-mac': [
    {
      answerMode: 'mc',
      prompt: 'Ein Host 192.0.2.10/24 sendet an 198.51.100.20. Seine Default-Route ist 192.0.2.1 und die MAC dieses Gateways ist 02:00:5e:10:00:01. Welche Ziel-MAC setzt der Host in den ersten Ethernet-Frame?',
      options: [
        '02:00:5e:10:00:01 – MAC-Adresse des lokalen Gateways 192.0.2.1',
        'Die MAC-Adresse des entfernten Hosts 198.51.100.20',
        'Die Broadcast-MAC ff:ff:ff:ff:ff:ff bei jedem entfernten Ziel',
        'Die MAC-Adresse des DNS-Servers, der 198.51.100.20 aufgelöst hat',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: Das IP-Ziel bleibt 198.51.100.20, aber der erste Ethernet-Frame geht an die MAC des nächsten Hops 192.0.2.1.',
        'Eine entfernte MAC-Adresse wird nicht über Router hinweg im lokalen Frame verwendet.',
        'Broadcast kann bei ARP verwendet werden, um eine lokale IPv4-Adresse aufzulösen; der Ethernet-Datenframe selbst geht an die Gateway-MAC.',
        'DNS löst Namen auf. Der DNS-Server bestimmt nicht das Ethernet-Ziel des Datenpakets.',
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
      prompt: 'Gib einen Wireshark-Anzeigefilter ein, der ICMPv4 Destination Unreachable, Code 4 („Fragmentation Needed“) im geöffneten Mitschnitt findet.',
      placeholder: 'Anzeigefilter',
      expectedInput: 'icmp.type == 3 && icmp.code == 4',
      acceptedInputs: ['icmp.type == 3 && icmp.code == 4', 'icmp.type==3&&icmp.code==4', 'icmp.type eq 3 and icmp.code eq 4'],
      output: 'ICMPv4 Destination Unreachable, Code 4: Fragmentation Needed.',
      explanation:
        'Wenn ein IPv4-Paket zu groß für die nächste MTU ist und DF gesetzt wurde, darf der Router es nicht fragmentieren. Er verwirft es und kann mit ICMP Type 3, Code 4 die benötigte MTU melden.',
      commonMistakes: [
        { contains: 'ip.flags.mf', feedback: 'MF findet Fragmente. Bei gesetztem DF und zu großer MTU suchst du stattdessen die ICMP-Meldung Type 3, Code 4.' },
      ],
    },
    {
      answerMode: 'mc',
      prompt: 'Ein IPv4-Paket ist 1500 Byte groß. Der nächste Link hat MTU 1400 Byte und das DF-Flag ist gesetzt. Was macht der Router?',
      options: [
        'Er verwirft das Paket und sendet üblicherweise ICMPv4 Destination Unreachable, Code 4; der Sender muss die Größe anpassen.',
        'Er fragmentiert das Paket trotzdem in zwei Teile und setzt DF in beiden Fragmenten zurück.',
        'Er überträgt das 1500-Byte-Paket unverändert über den Link mit MTU 1400 Byte.',
        'Er ändert die Ziel-IP-Adresse und sendet das Paket an das Default-Gateway zurück.',
      ],
      correctOptions: [0],
      optionFeedback: [
        'Richtig: DF verbietet Fragmentierung durch den Router. Wegen der kleineren MTU wird das Paket verworfen und eine ICMP-Meldung kann die nötige Anpassung signalisieren.',
        'Bei gesetztem DF darf der Router nicht fragmentieren.',
        'Die Paketlänge überschreitet die MTU des ausgehenden Links.',
        'Die Ziel-IP-Adresse wird dadurch nicht geändert. Die Fehlermeldung geht an den Absender.',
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
