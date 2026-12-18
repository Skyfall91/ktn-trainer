import type { McQuestion } from './mcQuestions';
import { mcQuestions } from './mcQuestions';
import type { OpenQuestion } from './open';

const existingQuestionByParent: Record<string, string> = {
  'o03-18sq9py': 'ktn-fall-subnet-27',
  'o02-1o44ix9': '02-8swy36',
};

type CustomQuestion = Pick<McQuestion, 'id' | 'question' | 'options' | 'correct' | 'explanation'> & { optionFeedback: string[] };

const customQuestions: Record<string, CustomQuestion> = {
  'o04-11em2ru': {
    id: 'abnahme-mac-aufbau-interfaces',
    question: 'Welche Aussage beschreibt Aufbau und Mehrzahl von MAC-Adressen auf einem Rechner korrekt?',
    options: [
      'Eine Ethernet-MAC-Adresse ist normalerweise 48 Bit lang und hexadezimal notiert; jede Netzwerkschnittstelle kann eine eigene Adresse haben, teils auch lokal verwaltet oder randomisiert.',
      'Eine MAC-Adresse ist 32 Bit lang und muss für LAN, WLAN und virtuelle Adapter auf einem Gerät identisch sein.',
      'Die MAC-Adresse ist die IPv4-Adresse in anderer Schreibweise und bleibt beim Routing unverändert bis zum Zielhost.',
      'Ein Rechner hat genau eine MAC-Adresse für alle Schnittstellen; virtuelle Adapter besitzen keine eigenen Adressen.',
    ],
    correct: [0],
    explanation: 'Ethernet-MAC-Adressen sind normalerweise 48 Bit lang und werden in Hexadezimalgruppen dargestellt. LAN, WLAN und virtuelle Adapter sind eigene Schnittstellen und können daher unterschiedliche MAC-Adressen besitzen. Zufalls- oder lokal verwaltete Adressen sind möglich; die Adresse wird nicht immer eindeutig einem Hersteller zugeordnet.',
    optionFeedback: [
      'Richtig: Die Länge, Schreibweise und mögliche Zuordnung pro Interface sind passend beschrieben.',
      '32 Bit beschreibt die IPv4-Adresslänge. Unterschiedliche Interfaces müssen nicht dieselbe MAC-Adresse verwenden.',
      'MAC- und IP-Adressen sind unterschiedliche Adresstypen. Router ersetzen den Ethernet-Frame an jedem Link.',
      'Jede Schnittstelle kann ihre eigene MAC-Adresse haben, auch ein virtueller Adapter.',
    ],
  },
  'o04-1h14p19': {
    id: 'abnahme-mac-ip-paketweg',
    question: 'Ein Host sendet ein IP-Paket zu einem Ziel in einem anderen Subnetz. Wie verhalten sich IP- und MAC-Adressen auf dem ersten und den folgenden Links?',
    options: [
      'Der Sender adressiert den ersten Ethernet-Frame an die MAC des Gateways; Router bauen pro Link neue Frames mit jeweils passender nächster MAC, während die IP-Zieladresse grundsätzlich das Endziel bleibt.',
      'Der Sender adressiert den ersten Frame direkt an die MAC des entfernten Zielhosts; Router ändern danach nur die MAC-Quelladresse.',
      'Die IP-Zieladresse wird bei jedem Router durch dessen MAC-Adresse ersetzt; der Ethernet-Frame bleibt auf dem ganzen Weg gleich.',
      'Der Sender sendet ohne MAC-Adresse, weil IP-Routing Ethernet-Frames vollständig ersetzt.',
    ],
    correct: [0],
    explanation: 'Der Host vergleicht Ziel-IP und eigenes Präfix. Bei einem entfernten Ziel sendet er den Frame an das Gateway auf dem lokalen Link. Jeder Router entfernt den eingehenden Link-Header, wertet die IP-Route aus und kapselt das Paket für den nächsten Link in einen neuen Frame. Ohne NAT bleiben die IP-Endpunkte grundsätzlich gleich.',
    optionFeedback: [
      'Richtig: MAC-Adressen liefern den Frame zum nächsten Knoten auf dem jeweiligen Link; IP-Adressen führen das Paket Ende zu Ende.',
      'Ein Host kann die entfernte Ziel-MAC nicht über Router hinweg verwenden. Zunächst wird die lokale Gateway-MAC benötigt.',
      'Router tauschen Link-Header aus. Sie ersetzen nicht die IP-Zieladresse durch eine MAC-Adresse.',
      'IP-Pakete werden auf Ethernet-Links in Frames gekapselt; der lokale Link braucht passende MAC-Adressen.',
    ],
  },
  'o07-1ay1otw': {
    id: 'abnahme-dns-funktion-eigenschaften',
    question: 'Welche Aussage beschreibt Aufgabe und grundlegende Eigenschaften des DNS korrekt?',
    options: [
      'DNS ist ein hierarchisch und verteilt organisiertes Namenssystem, das Resource Records wie Adressdaten bereitstellt; Resolver können Antworten für die durch TTL angegebene Zeit cachen.',
      'DNS ist eine einzelne zentrale Tabelle, die ausschließlich MAC-Adressen speichert und keine Zwischenspeicherung erlaubt.',
      'DNS verschlüsselt automatisch jede Anwendungskommunikation und garantiert, dass die gefundene Website sicher ist.',
      'DNS ersetzt IP-Routing und leitet jedes Datenpaket anhand seines Domainnamens über alle Router weiter.',
    ],
    correct: [0],
    explanation: 'DNS ordnet Namen und Resource Records wie A, AAAA oder MX in einem hierarchisch delegierten, verteilten System zu. Rekursive Resolver können Antworten entsprechend ihrer TTL zwischenspeichern. DNS löst Namen auf, verschlüsselt aber nicht automatisch Anwendungsdaten und ersetzt kein IP-Routing.',
    optionFeedback: [
      'Richtig: Die Antwort beschreibt Namensauflösung, verteilte Hierarchie und zeitlich begrenztes Caching.',
      'DNS ist verteilt und hierarchisch. Es speichert verschiedene Resource Records, nicht nur MAC-Adressen.',
      'Normales DNS verschlüsselt nicht automatisch Anwendungen und bewertet keine Website-Sicherheit.',
      'DNS kann einen Namen in Adressdaten auflösen; danach leiten Router IP-Pakete anhand ihrer Routingtabellen weiter.',
    ],
  },
  'o05-vjld3': {
    id: 'abnahme-ndp-arp-vergleich',
    question: 'Welche Aussage beschreibt Neighbor Discovery (NDP) und seinen Unterschied zu ARP korrekt?',
    options: [
      'IPv6 nutzt NDP über ICMPv6 unter anderem zur Nachbarerkennung, Adressauflösung, Router-Erkennung und Duplicate Address Detection; ARP löst IPv4-Adressen im lokalen Link zu MAC-Adressen auf.',
      'NDP ist der IPv6-Name für DHCP und vergibt immer die globale IPv6-Adresse; ARP verschlüsselt IPv4-Pakete.',
      'NDP nutzt TCP-Port 53 zur DNS-Auflösung; ARP übernimmt im IPv4-Netz die Routingtabellenauswahl.',
      'NDP ist unverändert das ARP-Protokoll mit 128-Bit-MAC-Adressen und Broadcast-Anfragen.',
    ],
    correct: [0],
    explanation: 'NDP verwendet ICMPv6-Nachrichten wie Neighbor Solicitation und Neighbor Advertisement. Es bietet mehrere Funktionen einschließlich IPv6-Nachbarerkennung, Adressauflösung, Router Discovery und DAD. ARP hat eine engere Aufgabe und ermittelt im IPv4-LAN die MAC-Adresse zu einer lokalen IPv4-Adresse.',
    optionFeedback: [
      'Richtig: NDP bündelt mehrere lokale IPv6-Nachbarfunktionen; ARP ist IPv4-Adressauflösung auf dem lokalen Link.',
      'NDP ist kein DHCP-Ersatz und vergibt nicht immer eine globale Adresse. ARP verschlüsselt keine Pakete.',
      'Port 53 gehört typischerweise zu DNS. Routingtabellenwahl übernimmt IP-Routing, nicht ARP.',
      'NDP ist nicht einfach unverändertes ARP: Es nutzt ICMPv6 und IPv6-Multicast statt ARP-Broadcasts.',
    ],
  },
  'o03-15546g5': {
    id: 'abnahme-ipv4-ttl-definition',
    question: 'Im IPv4-Header: Welche Aussage beschreibt die TTL einschließlich Aufgabe und Einheit korrekt?',
    options: [
      'Die 8-Bit-TTL begrenzt die Weiterleitungsschritte: Jeder Router verringert sie mindestens um eins; die Einheit ist praktisch Hop-Zähler, und bei null wird das Paket verworfen.',
      'Die TTL gibt Sekunden bis zum Ablauf an; nur der Zielserver verringert sie nach Empfang.',
      'Die TTL ist eine MAC-Adresse, die der Switch bei jedem weitergeleiteten Frame austauscht.',
      'Die TTL ist die Zahl der noch erlaubten TCP-Verbindungen und wird vom Client nach jeder Antwort erhöht.',
    ],
    correct: [0],
    explanation: 'IPv4-Time to Live ist ein 8-Bit-Feld, das Endlosschleifen beim Routing begrenzt. Router verringern den Wert; erreicht er null, wird das Datagramm verworfen und typischerweise eine ICMP Time Exceeded-Meldung gesendet. Obwohl der Name „Time“ lautet, wird die TTL in der Praxis als Hop-Zähler verwendet, nicht als Sekundenangabe.',
    optionFeedback: [
      'Richtig: TTL begrenzt die Zahl der Router-Hops. Ein Router senkt sie; bei null wird das Paket verworfen.',
      'Das Feld ist keine Sekundenangabe und wird auf dem Weg von Routern verändert, nicht erst vom Zielserver.',
      'TTL ist ein Feld im IPv4-Header. Switches ändern es nicht als MAC-Adresse.',
      'TTL gehört zum IP-Header und begrenzt Weiterleitungsschritte, nicht TCP-Verbindungen.',
    ],
  },
  'o09-1aot1l8': {
    id: 'abnahme-switch-router-rollen',
    question: 'Ein Frame soll ein Ziel in einem anderen IP-Netz erreichen. Welche Zuordnung beschreibt die Hauptaufgaben von Switch und Router korrekt?',
    options: [
      'Der Switch leitet anhand der Ziel-MAC innerhalb des lokalen Netzes weiter; der Router wählt anhand der IP-Zieladresse den nächsten Hop und sendet auf dem nächsten Link einen neuen Frame.',
      'Der Switch wählt anhand der IP-Routingtabelle den nächsten Hop; der Router leitet unverändert anhand der Ziel-MAC weiter.',
      'Beide Geräte leiten ausschließlich anhand der Ziel-MAC weiter; IP-Adressen dienen nur dem Endgerät.',
      'Der Router ändert bei jedem Hop zwingend die IP-Quell- und Zieladresse; der Switch ändert die IP-Adressen nicht.',
    ],
    correct: [0],
    explanation: 'Ein Layer-2-Switch leitet Frames im lokalen Netz anhand gelernter MAC-Adressen weiter. Ein Router verbindet IP-Netze, sucht den passenden nächsten Hop in seiner Routingtabelle und erstellt für den nächsten Link einen neuen Layer-2-Frame. Die IP-Zieladresse bleibt beim normalen Routing grundsätzlich gleich; NAT ist ein gesonderter Vorgang.',
    optionFeedback: [
      'Richtig: Der Switch arbeitet für die Weiterleitung mit MAC-Adressen, der Router mit IP-Routen. Für den nächsten Link wird ein neuer Frame benötigt.',
      'Die Aufgaben sind vertauscht: Eine normale Switch-Weiterleitung wählt keinen IP-Routen-Hop aus.',
      'Router müssen IP-Zieladressen auswerten, um Netze zu verbinden; die MAC-Adresse gilt nur für den jeweiligen Link.',
      'Routing ersetzt den Link-Frame, ändert aber nicht automatisch die IP-Adressen. Eine Änderung wäre zum Beispiel NAT.',
    ],
  },
  'o05-3g2sbj': {
    id: 'abnahme-ipv4-ipv6-vergleich',
    question: 'Welche Aussage vergleicht IPv4- und IPv6-Header korrekt?',
    options: [
      'IPv4-Adressen haben 32 Bit und der IPv4-Header enthält eine Prüfsumme; IPv6-Adressen haben 128 Bit und der feste IPv6-Basisheader keine Header-Prüfsumme.',
      'IPv4- und IPv6-Adressen haben beide 32 Bit; nur die Schreibweise unterscheidet sich.',
      'IPv6-Adressen haben 128 Bit, aber jeder IPv6-Router muss den Basisheader wie bei IPv4 neu fragmentieren.',
      'IPv4 hat einen festen 40-Byte-Header ohne Prüfsumme; IPv6 hat einen variablen Basisheader mit Prüfsumme.',
    ],
    correct: [0],
    explanation: 'IPv4-Adressen sind 32 Bit lang. Der IPv4-Header enthält eine Prüfsumme, die sich unter anderem durch das TTL-Feld bei jedem Router ändert. IPv6-Adressen sind 128 Bit lang; der Basisheader ist fest 40 Byte groß und enthält keine Header-Prüfsumme. IPv6-Router fragmentieren nicht.',
    optionFeedback: [
      'Richtig: Damit sind Adresslänge und der wichtige Unterschied der Header-Prüfsumme korrekt zugeordnet.',
      'IPv6 erweitert die Adresslänge von 32 auf 128 Bit; es ist nicht nur eine andere Schreibweise.',
      'IPv6-Router fragmentieren nicht. Falls nötig, meldet der Router die zulässige MTU zurück; die Quelle kann dann fragmentieren.',
      'Die Header-Eigenschaften sind vertauscht. IPv6 hat den festen 40-Byte-Basisheader ohne Prüfsumme.',
    ],
  },
  'o06-1i6xykx': {
    id: 'abnahme-tcp-udp-verbindung',
    question: 'Welche Aussage unterscheidet TCP und UDP hinsichtlich des Verbindungsmodells und der Zustellung korrekt?',
    options: [
      'TCP baut einen logischen Verbindungszustand auf und stellt geordnete, bestätigte Bytes bereit; UDP sendet einzelne Datagramme ohne eingebauten Verbindungsaufbau und ohne Zustellgarantie.',
      'UDP baut vor jeder Übertragung einen Three-Way-Handshake auf; TCP sendet immer unbestätigte Datagramme.',
      'TCP und UDP garantieren beide, dass jedes Paket ankommt und in Reihenfolge ausgeliefert wird.',
      'UDP ist verbindungsorientiert, weil es Portnummern verwendet; TCP ist verbindungslos, weil IP Pakete transportiert.',
    ],
    correct: [0],
    explanation: 'TCP verwaltet eine Verbindung und bietet unter anderem Sequenzierung, Bestätigungen und Wiederholungen. UDP hat einen kleineren Transportmechanismus ohne diese TCP-Zustellgarantien. Anwendungen können bei Bedarf selbst Zuverlässigkeit ergänzen.',
    optionFeedback: [
      'Richtig: Das beschreibt TCPs Verbindungszustand und Zuverlässigkeitsfunktionen sowie UDPs verbindungslosen Datagrammtransport.',
      'Der Three-Way-Handshake gehört zu TCP, nicht zu UDP.',
      'UDP selbst garantiert weder Zustellung noch Reihenfolge. TCP versucht zuverlässige, geordnete Bytezustellung.',
      'Portnummern gibt es bei TCP und UDP. Sie machen UDP nicht verbindungsorientiert.',
    ],
  },
  'o06-884goe': {
    id: 'abnahme-dienst-protokoll',
    question: 'Welche Aussage trennt einen Netzwerkdienst von einem Protokoll am besten?',
    options: [
      'Ein Dienst ist eine angebotene Funktion, zum Beispiel Webzugriff; ein Protokoll wie HTTP legt Nachrichten und deren Austausch für diese Funktion fest.',
      'Ein Dienst ist immer eine Portnummer; ein Protokoll ist immer eine IP-Adresse.',
      'Ein Protokoll beschreibt nur das Kabel; ein Dienst beschreibt ausschließlich die MAC-Adresse.',
      'Dienst und Protokoll sind Synonyme und bezeichnen immer genau dieselbe einzelne Software.',
    ],
    correct: [0],
    explanation: 'Der Dienst beschreibt, welche Funktion für Nutzer oder Programme angeboten wird. Ein Protokoll legt fest, wie Kommunikationspartner Nachrichten strukturieren und austauschen. Ports helfen dem Transportprotokoll, Daten an die passende Anwendung zu liefern.',
    optionFeedback: [
      'Richtig: Der Webzugriff ist die Funktion; HTTP definiert dazu Nachrichten und Ablaufregeln.',
      'Eine Portnummer ist ein Transportadressfeld und eine IP-Adresse adressiert einen Host oder eine Schnittstelle. Beides ist nicht die Definition von Dienst und Protokoll.',
      'Protokolle gibt es auf mehreren Schichten und sie beschränken sich nicht auf Kabel oder MAC-Adressen.',
      'Ein Dienst kann mehrere Protokolle nutzen; Protokoll und Dienst bezeichnen unterschiedliche Dinge.',
    ],
  },
  'o08-1eyhgly': {
    id: 'abnahme-email-transport-abruf',
    question: 'Welche Abfolge beschreibt den üblichen Weg einer E-Mail vom Versand bis zum Abruf korrekt?',
    options: [
      'Das Mailprogramm übergibt die Nachricht per SMTP an einen Mailserver; dieser ermittelt über den MX-Eintrag den Zielserver und leitet sie per SMTP weiter; der Empfänger ruft sie typischerweise per IMAP oder POP3 ab.',
      'Das Mailprogramm sendet die Nachricht per DNS an den MX-Server; der Empfänger lädt sie danach per ARP herunter.',
      'Der Absender überträgt E-Mails ausschließlich mit POP3 an den Empfänger; SMTP dient nur zum Lesen.',
      'Der Absender kontaktiert den Mailserver des Empfängers immer direkt per Ethernet-MAC, ohne IP oder DNS.',
    ],
    correct: [0],
    explanation: 'SMTP wird zum Einreichen und Weiterleiten von E-Mails verwendet. Für die Zieldomain wird typischerweise ein MX-Eintrag abgefragt. Am Ziel werden Nachrichten gespeichert; Mailprogramme greifen häufig über IMAP oder POP3 darauf zu.',
    optionFeedback: [
      'Richtig: Die Schritte ordnen SMTP, MX-Auflösung und den späteren Mailboxabruf passend zu.',
      'DNS löst Namen und Mailserverdaten auf, transportiert aber keine E-Mail. ARP arbeitet nur auf dem lokalen IPv4-Link.',
      'POP3 dient dem Abruf gespeicherter E-Mails. SMTP übernimmt die Einreichung und Weiterleitung.',
      'Mailserver kommunizieren über IP. DNS hilft, den Zielserver zu finden; Ethernet-MAC-Adressen gelten nur auf einem Link.',
    ],
  },
  'o05-1gztgsm': {
    id: 'abnahme-ipv6-url-literal',
    question: 'Wie wird ein IPv6-Literal korrekt als Host in einer HTTP-URL geschrieben?',
    options: [
      'http://[2001:db8::20]/ – die eckigen Klammern grenzen die IPv6-Adresse vom optionalen Port ab.',
      'http://2001:db8::20/ – Doppelpunkte werden in URLs nie besonders abgegrenzt.',
      'http://(2001:db8::20)/ – runde Klammern sind die vorgeschriebene URL-Schreibweise.',
      'http://2001-db8--20/ – Doppelpunkte müssen immer durch Bindestriche ersetzt werden.',
    ],
    correct: [0],
    explanation: 'Bei einem IPv6-Literal in der Autorität einer URL stehen eckige Klammern um die Adresse. Dadurch lässt sich ein nachfolgender Doppelpunkt eindeutig als Porttrenner erkennen, etwa http://[2001:db8::20]:8080/. Ein echter Server muss außerdem über IPv6 erreichbar sein.',
    optionFeedback: [
      'Richtig: Die Klammern machen die IPv6-Adresse in der URL eindeutig; ein Port kann danach mit Doppelpunkt folgen.',
      'Ohne Klammern wären die Doppelpunkte der IPv6-Adresse und ein möglicher Port nicht zuverlässig unterscheidbar.',
      'Runde Klammern sind für IPv6-Literale in URLs nicht die standardisierte Abgrenzung.',
      'Bindestriche bilden keine gültige Ersatzschreibweise für eine IPv6-Adresse.',
    ],
  },
  'o02-1iv5q7z': {
    id: 'abnahme-paket-kapselung-groesse',
    question: 'Ein HTTP-Datenblock wird über TCP, IPv4 und Ethernet übertragen. Welche Aussage zu Kapselung und Paketgröße trifft zu?',
    options: [
      'TCP, IPv4 und Ethernet fügen jeweils eigene Steuerinformationen hinzu; dadurch wächst die übertragene Einheit, und Headerlängen sowie MTU beeinflussen die mögliche Größe.',
      'Alle Schichten verwenden denselben Header unverändert; die Paketgröße hängt nur vom Ethernet-Kabel ab.',
      'Beim Kapseln entfernt jede untere Schicht den vorherigen Header, damit die Einheit immer gleich groß bleibt.',
      'Die MTU gibt die maximale Größe der HTTP-Nachricht über alle Netze und ohne Header an.',
    ],
    correct: [0],
    explanation: 'Beim Senden wird die Anwendungseinheit schrittweise gekapselt: TCP ergänzt seinen Header, IP ergänzt den IP-Header, Ethernet ergänzt den Frameheader und meist eine Prüfsumme. MTU-Grenzen, Header und Segmentierung beeinflussen, wie viel Nutzdaten in eine Übertragungseinheit passt.',
    optionFeedback: [
      'Richtig: Jede Schicht ergänzt eigene Steuerinformationen; die Link-MTU begrenzt die Größe des jeweiligen Frames beziehungsweise IP-Pakets.',
      'Die Schichten verwenden unterschiedliche Header. Auch IP-MTU und Transportsegmentierung spielen eine Rolle.',
      'Beim Kapseln werden die höheren Header als Nutzlast mitgeführt und um weitere Header ergänzt, nicht entfernt.',
      'Die MTU gilt für einen Link und umfasst die dort relevante Protokolleinheit; sie ist keine globale HTTP-Nutzdatenobergrenze.',
    ],
  },
  'ab-dns-rollen-zone': {
    id: 'abnahme-dns-zone-rollen',
    question: 'Welche Aussage beschreibt DNS-Zone, rekursiven Resolver und autoritativen Nameserver korrekt?',
    options: [
      'Eine Zone ist ein verwalteter Teil des DNS-Namensraums; der rekursive Resolver beschafft Antworten für Clients und kann sie cachen, der autoritative Server liefert die verbindlichen Daten seiner Zone.',
      'Eine Zone ist eine einzelne IP-Adresse; der rekursive Resolver verwaltet immer alle Internet-Domains verbindlich.',
      'Der autoritative Server fragt für jede Antwort erst einen Client; ein rekursiver Resolver darf keine Antworten speichern.',
      'Rekursiver und autoritativer Nameserver sind zwei Namen für denselben zwingend zentralen Root-Server.',
    ],
    correct: [0],
    explanation: 'Eine DNS-Zone ist ein administrativ verwalteter Bereich mit Resource Records. Ein rekursiver Resolver bearbeitet Clientanfragen, führt bei Bedarf weitere DNS-Abfragen aus und cached Antworten gemäß TTL. Ein autoritativer Server kennt die verbindlichen Daten für die Zonen, für die er zuständig ist.',
    optionFeedback: [
      'Richtig: Die Antwort ordnet Verwaltungsbereich, rekursive Auflösung und verbindliche Zonendaten zu.',
      'Eine Zone enthält DNS-Daten für einen Namensbereich und ist keine einzelne IP-Adresse. Resolver sind nicht für alle Domains autoritativ.',
      'Autoritative Server antworten mit ihren Zonendaten. Rekursive Resolver dürfen Antworten gemäß TTL zwischenspeichern.',
      'Resolver und autoritative Server haben unterschiedliche Aufgaben; DNS ist nicht auf einen einzelnen Root-Server beschränkt.',
    ],
  },
  'ab-dns-cache-ttl': {
    id: 'abnahme-dns-ttl-cache',
    question: 'Zwei DNS-Abfragen für denselben Namen erfolgen kurz hintereinander. Warum kann die zweite schneller sein oder vorübergehend noch eine ältere Antwort liefern?',
    options: [
      'Ein rekursiver Resolver kann die erste Antwort bis zum Ablauf ihrer TTL cachen; währenddessen muss er nicht erneut dieselbe Auflösung durchführen.',
      'DNS speichert jede Antwort dauerhaft, daher sind spätere Antworten immer identisch und sofort.',
      'Ein DNS-Cache verändert die IP-Adresse zufällig, um Last zwischen Clients zu verteilen.',
      'Die TTL ist die Lebensdauer eines TCP-Pakets und hat keinen Bezug zu DNS-Caches.',
    ],
    correct: [0],
    explanation: 'Die TTL eines DNS-Resource-Records gibt an, wie lange eine Antwort zwischengespeichert werden darf. Ein Cache kann die Auflösung beschleunigen und bis zum Ablauf der TTL eine ältere, zuvor gültige Antwort liefern. Nach Ablauf kann der Resolver neu fragen.',
    optionFeedback: [
      'Richtig: Cache und TTL erklären sowohl eine schnellere Folgeabfrage als auch eine zeitweise alte Antwort.',
      'DNS-Caches sind zeitlich begrenzt. Änderungen können nach Ablauf der TTL bei Resolvern sichtbar werden.',
      'Caching bedeutet nicht, dass der Resolver Adressen zufällig ändert.',
      'DNS-TTL begrenzt die Cachezeit eines DNS-Eintrags. Die IP-TTL beziehungsweise Hop Limit ist ein anderes Feld.',
    ],
  },
  'ab-frag-segmentierung': {
    id: 'abnahme-ip-fragmentation-tcp-segmentation',
    question: 'Welche Aussage unterscheidet IP-Fragmentierung von TCP-Segmentierung korrekt?',
    options: [
      'IP-Fragmentierung teilt ein IP-Datagramm in Fragmente, die am Ziel auf IP-Ebene zusammengesetzt werden; TCP segmentiert einen Bytestrom und ordnet Daten anhand von Sequenznummern am Zielprozess wieder.',
      'TCP-Fragmente werden von jedem Router zusammengesetzt; IP-Segmente ordnet ausschließlich die Netzwerkkarte des Senders.',
      'IP-Fragmentierung und TCP-Segmentierung sind derselbe Vorgang und verwenden dieselben Headerfelder.',
      'Bei IP-Fragmentierung wird jedes Fragment zu einer neuen TCP-Verbindung mit eigenem Port.',
    ],
    correct: [0],
    explanation: 'IP-Fragmente gehören zu einem Datagramm und werden am Zielhost wieder zusammengesetzt. TCP arbeitet darüber mit einem Bytestrom, Segmenten und Sequenznummern. Router setzen IP-Fragmente im Transit nicht zusammen; IPv6-Router fragmentieren nicht.',
    optionFeedback: [
      'Richtig: Die beiden Teilungsvorgänge gehören zu unterschiedlichen Protokollschichten und werden an unterschiedlichen Stellen wieder zusammengeführt.',
      'Router setzen IP-Fragmente im Transit nicht zusammen. TCP-Segmente werden erst am Zielsystem verarbeitet.',
      'Die Felder und Aufgaben unterscheiden sich: IP nutzt unter anderem Fragment Offset und MF; TCP nutzt Sequenznummern.',
      'Fragmente behalten die IP-Zuordnung zum Datagramm. Sie erzeugen keine neuen TCP-Verbindungen oder Ports.',
    ],
  },
  'ab-ipv6-header': {
    id: 'abnahme-ipv4-ipv6-header-capture',
    question: 'Welche Aussage fasst wichtige, im Mitschnitt sichtbare Unterschiede der IPv4- und IPv6-Header zusammen?',
    options: [
      'IPv4 hat ein TTL-Feld und eine Header-Prüfsumme; IPv6 hat ein Hop-Limit-Feld, keinen Basisheader-Prüfsummenwert und Erweiterungsheader für optionale Angaben.',
      'IPv6 enthält immer eine Header-Prüfsumme und verwendet weiterhin das TTL-Feld.',
      'IPv4 hat grundsätzlich einen festen 40-Byte-Header; IPv6 hat einen variablen Basisheader mit Fragment-Offset in jedem Paket.',
      'IPv4- und IPv6-Header sind identisch; nur die Adressen werden länger geschrieben.',
    ],
    correct: [0],
    explanation: 'IPv4 hat ein TTL-Feld und eine Header-Prüfsumme. IPv6 nennt das entsprechende Hop-Begrenzungsfeld Hop Limit; sein fester 40-Byte-Basisheader besitzt keine Header-Prüfsumme. Optionale Informationen stehen in Erweiterungsheadern.',
    optionFeedback: [
      'Richtig: TTL/Hop Limit und Prüfsumme unterscheiden sich wie beschrieben; IPv6-Erweiterungsheader tragen optionale Angaben.',
      'IPv6 verwendet Hop Limit, nicht TTL, und hat im Basisheader keine Header-Prüfsumme.',
      'Die festen 40 Byte gehören zum IPv6-Basisheader. Ein Fragment-Header ist ein optionaler IPv6-Erweiterungsheader.',
      'Neben der Adresslänge unterscheiden sich auch Headeraufbau und Feldbezeichnungen.',
    ],
  },
  'ab-ipv6-fragment-uebergang': {
    id: 'abnahme-ipv6-fragmentation-transition',
    question: 'Ein IPv6-Paket ist größer als die MTU eines Abschnitts und der Weg enthält ein IPv4-Netz. Welche Aussage kombiniert Fragmentierung und Übergangsverfahren korrekt?',
    options: [
      'IPv6-Router fragmentieren nicht; die Quelle kann nach einer Rückmeldung mit der MTU selbst fragmentieren. Übergänge können etwa Tunnel oder NAT64/DNS64 verwenden.',
      'Jeder IPv6-Router fragmentiert automatisch; ein IPv4-Abschnitt wird immer durch ARP überbrückt.',
      'Nur der Zielhost darf das ursprüngliche IPv6-Paket fragmentieren; Übergänge benötigen zwingend eine MAC-Adressumsetzung.',
      'IPv6-Pakete können nie fragmentiert werden; Tunnel und Übersetzungsverfahren sind deshalb unmöglich.',
    ],
    correct: [0],
    explanation: 'IPv6-Router teilen Pakete nicht auf. Bei einer zu kleinen MTU meldet ein Router die Begrenzung per ICMPv6 Packet Too Big; die Quelle kann daraufhin die Paketgröße anpassen oder einen Fragment-Header verwenden. IPv6/IPv4-Übergänge können Tunnel oder Übersetzung wie NAT64 zusammen mit DNS64 nutzen.',
    optionFeedback: [
      'Richtig: Die Quelle übernimmt IPv6-Fragmentierung; Tunnel und Übersetzung sind gängige, unterschiedliche Übergangsansätze.',
      'IPv6-Router fragmentieren nicht. ARP ist keine IPv4/IPv6-Übergangslösung; IPv6 nutzt NDP auf dem lokalen Link.',
      'Die Quelle fragmentiert bei IPv6. Übergänge arbeiten auf Paket-/Protokollebene und nicht durch bloßes Umsetzen einer MAC-Adresse.',
      'IPv6-Fragmentierung durch die Quelle sowie Tunnel und Übersetzungsmechanismen sind möglich.',
    ],
  },
  'ab-port-socket': {
    id: 'abnahme-transport-tupel',
    question: 'Welche Felder unterscheiden bei TCP typischerweise zwei gleichzeitige Verbindungen zwischen Hosts?',
    options: [
      'Transportprotokoll sowie Quell-IP, Quellport, Ziel-IP und Zielport bilden zusammen die Verbindungszuordnung.',
      'Nur die Zielportnummer; Quelladresse und Quellport werden bei TCP ignoriert.',
      'Nur die Ethernet-MAC-Adressen; sie bleiben auf dem gesamten Weg durch Router unverändert.',
      'DNS-Name und HTTP-Pfad; IP-Adressen und Ports werden erst nach dem Verbindungsaufbau bestimmt.',
    ],
    correct: [0],
    explanation: 'Eine TCP-Verbindung wird typischerweise anhand des Protokolls und der beiden IP-Adress-Port-Paare unterschieden. Portnummern helfen dem Host, die Daten an den passenden Transportendpunkt beziehungsweise Prozess zuzuordnen. Link-MAC-Adressen gelten dagegen nur für den jeweiligen Abschnitt.',
    optionFeedback: [
      'Richtig: Dieses Vierer-Tupel aus Quell-/Zieladresse und Quell-/Zielport wird zusammen mit TCP zur Verbindung unterschieden.',
      'Viele Verbindungen können denselben Zielport verwenden; Quelladresse, Quellport und Zieladresse sind ebenfalls relevant.',
      'Router bauen auf jedem Link neue Ethernet-Frames. MAC-Adressen sind daher keine Ende-zu-Ende-Verbindungskennung.',
      'DNS kann einen Namen auflösen und HTTP einen Pfad übertragen; beides ersetzt die Transportverbindungsfelder nicht.',
    ],
  },
  'ab-tcp-ack-flow': {
    id: 'abnahme-tcp-seq-ack-relative',
    question: 'Ein TCP-Client sendet SYN mit Seq=12000; der Server antwortet mit SYN/ACK und Ack=12001. Was bestätigt Ack=12001, und warum kann Wireshark andere relative Werte zeigen?',
    options: [
      'Das SYN verbraucht eine Sequenznummer, daher bestätigt 12001 das nächste erwartete Byte beziehungsweise den SYN; Wireshark kann absolute Nummern relativ zum Anfangswert anzeigen.',
      'Ack=12001 bestätigt 12001 Nutzdatenbytes; relative Anzeige bedeutet, dass TCP die Nummer im Paket verändert hat.',
      'Ein ACK bestätigt immer die letzte IP-Adresse; relative Nummern werden vom Router erzeugt.',
      'Das SYN verbraucht keine Sequenznummer, daher müsste Ack=12000 kommen; Wireshark zeigt nur absolute Werte.',
    ],
    correct: [0],
    explanation: 'Ein SYN verbraucht im TCP-Sequenzraum eine Nummer, auch wenn es noch keine Anwendungsdaten enthält. Das ACK nennt die nächste erwartete Sequenznummer. Wireshark zeigt häufig relative Sequenznummern, indem es den Anfangswert als Nullpunkt nimmt; die tatsächlichen Werte stehen weiterhin im Paket.',
    optionFeedback: [
      'Richtig: Deshalb ist nach Seq=12000 im SYN die erwartete Bestätigung 12001. Relative Anzeige ist eine Darstellungshilfe von Wireshark.',
      'ACK ist eine Sequenzraum-Position, keine pauschale Byteanzahl seit Verbindungsbeginn. Die Anzeige verändert das Paket nicht.',
      'TCP-ACKs bestätigen Sequenzraumdaten, keine IP-Adresse. Router erzeugen nicht Wiresharks relative Nummernanzeige.',
      'Ein SYN verbraucht eine Sequenznummer. Daher bestätigt der Server den folgenden Wert 12001.',
    ],
  },
  'ab-ip-best-effort': {
    id: 'abnahme-ip-best-effort',
    question: 'Was bedeutet „Best Effort“ bei IP, und welches Protokoll kann einer Anwendung zuverlässige, geordnete Zustellung anbieten?',
    options: [
      'IP versucht Pakete weiterzuleiten, garantiert aber weder Zustellung noch Reihenfolge; TCP bietet darüber unter anderem Bestätigungen und Wiederholungen.',
      'IP garantiert die Zustellung und Reihenfolge; TCP wird nur für die Adressauflösung gebraucht.',
      'Best Effort bedeutet, dass jeder Router verlorene Pakete dauerhaft zwischenspeichert; UDP sorgt für die Wiederholung.',
      'IP garantiert Zustellung, aber keine Verschlüsselung; TLS übernimmt die Reihenfolge der IP-Pakete.',
    ],
    correct: [0],
    explanation: 'IP bietet einen verbindungslosen Best-Effort-Dienst: Pakete können verloren gehen, verspätet eintreffen oder eine andere Route nehmen. TCP kann für einen Bytestrom Reihenfolge und zuverlässige Zustellung bereitstellen, sofern die Verbindung funktioniert.',
    optionFeedback: [
      'Richtig: IP gibt keine Zustellgarantie; TCP ergänzt Bestätigungen, Wiederholungen und geordnete Auslieferung.',
      'IP garantiert weder Ankunft noch Reihenfolge. TCP übernimmt Zuverlässigkeitsfunktionen und ist nicht für Adressauflösung zuständig.',
      'Router halten verlorene Pakete nicht dauerhaft zurück. UDP wiederholt verlorene Daten nicht automatisch.',
      'TLS kann Vertraulichkeit und Integrität auf Anwendungsebene unterstützen; es ersetzt TCPs Sequenzierung nicht.',
    ],
  },
  'ab-subnetting-klasse-cidr': {
    id: 'abnahme-klassen-cidr',
    question: 'Warum ist die historische IPv4-Adressklasse heute kein Ersatz für ein Präfix wie /20?',
    options: [
      'Die Präfixnotation gibt die tatsächliche Zahl der Netzbits an und erlaubt flexible Netzgrößen; historische Klassen banden Netze an feste Standardpräfixe.',
      'Ein /20-Präfix ist nur für IPv6 gültig; IPv4 verwendet weiterhin zwingend die Klassen A, B und C.',
      'Adressklassen beschreiben die Ethernet-MAC-Länge, während /20 die Anzahl der Router zählt.',
      'CIDR entfernt Netzmasken vollständig; Router leiten nur noch anhand der ersten Adresse im Paket weiter.',
    ],
    correct: [0],
    explanation: 'Classless Inter-Domain Routing (CIDR) beschreibt mit /n explizit, wie viele Bits zum Präfix gehören. Dadurch lassen sich Adressblöcke passend dimensionieren und Routen aggregieren. Die frühere Klassenlogik mit festen Standardmasken ist dafür zu unflexibel.',
    optionFeedback: [
      'Richtig: Das Präfix benennt die Netzbitzahl direkt und ermöglicht variable Blockgrößen statt starrer Klassenmasken.',
      'Präfixnotation gilt für IPv4 und IPv6. IPv4 verwendet heute nicht zwingend historische Klassen.',
      'Adressklassen und Präfixe beschreiben IP-Netze, keine MAC-Länge oder Routeranzahl.',
      'CIDR verwendet weiterhin Netzpräfixe und Masken. Router wählen passende Routen anhand des längsten Präfixes.',
    ],
  },
  'ab-icmp-ping': {
    id: 'abnahme-ping-rtt',
    question: 'Ein ping meldet eine RTT von 20 ms. Was beschreibt dieser Wert am treffendsten?',
    options: [
      'Die gemessene Zeit für Echo-Anfrage und Echo-Antwort einschließlich Hin- und Rückweg sowie möglicher Verarbeitungs- und Wartezeiten.',
      'Die reine Zeit, in der ein einzelnes Bit auf dem Kabel übertragen wird.',
      'Die garantierte maximale Verzögerung für alle künftigen Pakete zu diesem Ziel.',
      'Ausschließlich die Laufzeit des Hinwegs; die Echo-Antwort wird nicht mitgemessen.',
    ],
    correct: [0],
    explanation: 'Ping misst die Round-Trip Time (RTT) zwischen dem Senden der Echo-Anfrage und dem Empfang der Antwort. Darin stecken Hin- und Rückweg sowie Verzögerungen durch Warteschlangen und Verarbeitung. Die RTT ist nicht einfach die reine Übertragungszeit und garantiert keinen künftigen Wert.',
    optionFeedback: [
      'Richtig: Die Antwort kommt zurück zum Sender; daher umfasst die Messung Hin- und Rückweg plus weitere Verzögerungen.',
      'Die reine Serialisierungszeit eines Bits ist nur ein sehr kleiner Teil der Ende-zu-Ende-RTT.',
      'Eine einzelne Messung ist keine Garantie für künftige Laufzeiten oder eine maximale Verzögerung.',
      'Der Sender stoppt die Messung erst beim Empfang der Echo-Antwort; der Rückweg ist enthalten.',
    ],
  },
  'ab-dnssec-encrypted-dns': {
    id: 'abnahme-dnssec-doh-dot',
    question: 'Welche Aussage grenzt DNSSEC von DNS-over-HTTPS (DoH) und DNS-over-TLS (DoT) korrekt ab?',
    options: [
      'DNSSEC ermöglicht die Prüfung von Herkunft und Integrität signierter DNS-Daten; DoH und DoT verschlüsseln den Transport zwischen Client und Resolver.',
      'DNSSEC verschlüsselt jede DNS-Anfrage; DoH und DoT signieren die autoritativen Zonendaten.',
      'DNSSEC, DoH und DoT garantieren alle, dass eine angefragte Website harmlos und vertrauenswürdig ist.',
      'DoH und DoT ersetzen DNS-Namen durch MAC-Adressen; DNSSEC wird nur für TCP-Verbindungen gebraucht.',
    ],
    correct: [0],
    explanation: 'DNSSEC schützt die Authentizität und Integrität signierter DNS-Daten, bietet aber keine Vertraulichkeit. DoH und DoT verschlüsseln die Verbindung vom Client zum gewählten Resolver, ersetzen aber nicht die DNSSEC-Validierung und bescheinigen nicht die Sicherheit einer Website.',
    optionFeedback: [
      'Richtig: DNSSEC prüft signierte Daten; DoH/DoT schützen den Transportweg zum Resolver durch Verschlüsselung.',
      'Die Funktionen sind vertauscht: DNSSEC ist keine Verschlüsselung, und DoH/DoT signieren nicht die autoritativen Zonendaten.',
      'Diese Verfahren bestätigen weder die Harmlosigkeit noch die allgemeine Vertrauenswürdigkeit einer Website.',
      'DoH und DoT transportieren DNS-Anfragen verschlüsselt über IP. MAC-Adressen ersetzen keine DNS-Namen.',
    ],
  },
  'ab-email-mime': {
    id: 'abnahme-email-header-mime',
    question: 'Welche Aussage beschreibt Headerfelder und MIME in einer E-Mail korrekt?',
    options: [
      'Header enthalten Nachrichtenmetadaten wie Betreff und Empfängerangaben; MIME beschreibt unter anderem Inhaltstypen, Zeichensätze und mehrteilige Inhalte oder Anhänge.',
      'Header sind ausschließlich die IP- und Ethernet-Adressen; MIME verschlüsselt den E-Mail-Transport automatisch.',
      'MIME wählt den nächsten Mailserver anhand des MX-Eintrags; Header enthalten nur den Nachrichtentext.',
      'Der SMTP-Envelope und der sichtbare Nachrichtenheader sind immer identisch; MIME ist ein Ersatz für SMTP.',
    ],
    correct: [0],
    explanation: 'E-Mail-Header beschreiben die Nachricht mit Feldern wie From, To, Subject und Date. MIME erweitert das Nachrichtenformat für verschiedene Inhaltsarten, Zeichensätze und mehrteilige Inhalte wie Anhänge. Der SMTP-Envelope steuert den Transport und kann von sichtbaren Headerangaben abweichen.',
    optionFeedback: [
      'Richtig: Header tragen Nachrichtenmetadaten; MIME strukturiert Inhalte und Anhänge.',
      'IP- und Ethernet-Adressen sind Felder niedrigerer Netzwerkschichten. MIME verschlüsselt den Transport nicht.',
      'MX-Einträge helfen beim Finden des Mailservers und sind DNS-Daten, keine MIME-Funktion.',
      'Envelope und Header können unterschiedliche Empfänger enthalten. MIME ersetzt SMTP nicht.',
    ],
  },
  'ab-sym-asym-hybrid': {
    id: 'abnahme-tls-hybrid-krypto',
    question: 'Warum kombiniert TLS typischerweise asymmetrische und symmetrische Kryptografie?',
    options: [
      'Asymmetrische Verfahren helfen bei Authentisierung und Schlüsselaushandlung; mit dem vereinbarten Sitzungsschlüssel werden Nutzdaten effizient symmetrisch geschützt.',
      'Asymmetrische Verschlüsselung ist für große Datenmengen schneller; symmetrische Kryptografie dient nur der Zertifikatsprüfung.',
      'Symmetrische Kryptografie verteilt öffentliche Schlüssel; asymmetrische Kryptografie verschlüsselt anschließend jedes Datenpaket allein.',
      'TLS verwendet beide Verfahren nur, um IP-Adressen zu verbergen; der Anwendungsinhalt bleibt ungeschützt.',
    ],
    correct: [0],
    explanation: 'Asymmetrische Kryptografie unterstützt unter anderem Serverauthentisierung und den Aufbau gemeinsamer Schlüssel. Symmetrische Verfahren sind deutlich effizienter für die fortlaufende Ver- und Entschlüsselung des Datenstroms. Moderne TLS-Versionen verwenden dafür ausgehandelte Sitzungsschlüssel und authentisierte Verschlüsselung.',
    optionFeedback: [
      'Richtig: Die Rollen sind ergänzt: asymmetrische Verfahren für Authentisierung/Schlüsselaushandlung, symmetrische Verfahren für den Datenstrom.',
      'Symmetrische Verschlüsselung ist typischerweise wesentlich effizienter bei großen Datenmengen.',
      'Öffentliche Schlüssel gehören zu asymmetrischer Kryptografie. TLS nutzt den ausgehandelten Sitzungsschlüssel für Nutzdaten.',
      'TLS schützt den Anwendungsdatenstrom. IP-Adressen und Transportmetadaten bleiben normalerweise sichtbar.',
    ],
  },
  'ab-topologien-geraete': {
    id: 'abnahme-hub-switch-router',
    question: 'Welche Aussage unterscheidet Hub, Switch und Router nach ihrer typischen Weiterleitung korrekt?',
    options: [
      'Ein Hub wiederholt Signale an alle Ports; ein Switch leitet Frames anhand von MAC-Adressen; ein Router leitet Pakete anhand von IP-Routen zwischen Netzen.',
      'Ein Hub wählt IP-Routen, ein Switch wiederholt alle Signale, und ein Router lernt nur MAC-Adressen.',
      'Alle drei Geräte leiten ausschließlich anhand von IP-Adressen weiter und verhalten sich auf derselben Schicht gleich.',
      'Ein Router verteilt Ethernet-Signale an alle Ports; Switches verbinden ausschließlich getrennte IP-Netze.',
    ],
    correct: [0],
    explanation: 'Ein klassischer Hub arbeitet als Signalwiederholer. Ein Layer-2-Switch lernt MAC-Adressen und leitet Frames innerhalb eines LANs weiter. Ein Router entscheidet anhand seiner IP-Routingtabelle, über welches Interface und welchen nächsten Hop Pakete in andere Netze gelangen.',
    optionFeedback: [
      'Richtig: Damit sind die typischen Aufgaben und Weiterleitungsinformationen der drei Geräte zugeordnet.',
      'Die Rollen sind vertauscht: Routing basiert auf IP-Routen, MAC-Weiterleitung auf dem Switch, Signalwiederholung auf dem Hub.',
      'Hub, Switch und Router unterscheiden sich sowohl in ihrer Arbeitsweise als auch in den typischen Schichten.',
      'Ein Router leitet IP-Pakete zwischen Netzen. Ein Switch verbindet typischerweise Geräte innerhalb eines LANs.',
    ],
  },
  'ab-routing-nat': {
    id: 'abnahme-routing-nat-pat',
    question: 'Welche Aussage unterscheidet statisches Routing, dynamisches Routing und NAT/PAT korrekt?',
    options: [
      'Statische Routen werden manuell konfiguriert; dynamische Routen werden über Routingprotokolle gelernt; NAT/PAT übersetzt Adressen und gegebenenfalls Ports, ist aber nicht selbst die Wahl der Route.',
      'Statisches Routing verwendet immer DNS; dynamisches Routing ersetzt alle IP-Adressen durch MAC-Adressen.',
      'NAT ist ein Routingprotokoll, das automatisch die kürzeste Route zwischen Routern berechnet.',
      'Dynamisches Routing bedeutet, dass Endgeräte ihre IP-Adresse per DHCP erhalten; PAT verschlüsselt den Inhalt.',
    ],
    correct: [0],
    explanation: 'Statische Routen werden administrativ eingetragen. Dynamische Routingprotokolle tauschen Routeninformationen aus. NAT übersetzt IP-Adressen; PAT unterscheidet häufig mehrere Verbindungen zusätzlich anhand von Portnummern. Die Übersetzung ist von der Routenberechnung zu unterscheiden.',
    optionFeedback: [
      'Richtig: Die Antwort trennt manuelle Routen, gelernte Routen und Adress-/Portübersetzung.',
      'DNS löst Namen auf. MAC-Adressen ersetzen keine IP-Adressen in einer Routingtabelle.',
      'NAT/PAT übersetzt Adressen beziehungsweise Ports; ein Routingprotokoll berechnet oder verbreitet Routen.',
      'DHCP vergibt Hostkonfigurationen. PAT übersetzt Verbindungen und bietet keine Verschlüsselung.',
    ],
  },
  'ab-sicherheitsziele-angriffe': {
    id: 'abnahme-schutzziele-angriffe',
    question: 'Welche Zuordnung unterscheidet MITM, Spoofing und DoS und nennt die jeweils naheliegenden Schutzziele korrekt?',
    options: [
      'MITM schaltet sich in eine Kommunikation ein und kann Vertraulichkeit/Integrität gefährden; Spoofing fälscht eine Identität oder Adresse; DoS zielt vor allem auf Verfügbarkeit.',
      'MITM bedeutet nur das Überlasten eines Servers; Spoofing verschlüsselt Daten; DoS prüft die Integrität einer Datei.',
      'Alle drei Begriffe bezeichnen ausschließlich das Erraten eines Benutzerpassworts und betreffen nur Vertraulichkeit.',
      'DoS fälscht stets die DNS-Antwort; MITM betrifft nur Verfügbarkeit und Spoofing nur Vertraulichkeit.',
    ],
    correct: [0],
    explanation: 'Die Schutzziele sind Vertraulichkeit, Integrität und Verfügbarkeit. Ein Man-in-the-Middle kann Kommunikation mitlesen oder verändern; Spoofing täuscht beispielsweise eine Absenderadresse vor; ein Denial-of-Service macht einen Dienst unerreichbar oder überlastet ihn.',
    optionFeedback: [
      'Richtig: Die Beispiele ordnen die typischen Angriffsmuster und besonders betroffenen Schutzziele passend zu.',
      'Die Beschreibungen sind vertauscht. DoS zielt auf Verfügbarkeit; Verschlüsselung ist kein Spoofing.',
      'Die Begriffe beschreiben unterschiedliche Angriffsmuster und nicht ausschließlich Passwortangriffe.',
      'DoS muss keine DNS-Fälschung enthalten. MITM und Spoofing können mehrere Schutzziele betreffen.',
    ],
  },
  'ab-standards-rfc': {
    id: 'abnahme-ietf-iana-icann',
    question: 'Welche Zuordnung von IETF, IANA und ICANN im Internet-Umfeld ist am treffendsten?',
    options: [
      'Die IETF entwickelt viele Internetstandards, die oft als RFCs veröffentlicht werden; IANA koordiniert zentrale Protokollparameter und Nummernregister; ICANN koordiniert unter anderem das globale DNS-Namenssystem.',
      'Die IETF vergibt private IPv4-Adressen an Heimrouter; IANA entwickelt Browser; ICANN betreibt jedes DNS-Resolvergerät.',
      'Jeder RFC ist automatisch ein Gesetz; IANA und ICANN sind zwei Namen für dieselbe lokale DNS-Zone.',
      'ICANN standardisiert Ethernet-Frames; IETF verwaltet alle Nutzerpasswörter; IANA betreibt sämtliche Internetleitungen.',
    ],
    correct: [0],
    explanation: 'Die IETF erarbeitet technische Internetstandards; Ergebnisse erscheinen häufig als RFCs, wobei nicht jeder RFC zwingend ein Standard ist. IANA führt zentrale Registries für Protokollparameter und Nummern. ICANN koordiniert eindeutige Internetkennungen, darunter zentrale Teile des Domain Name Systems.',
    optionFeedback: [
      'Richtig: Die Antwort unterscheidet Standardentwicklung, zentrale Registries und Koordination eindeutiger Internetkennungen.',
      'Diese Aufgabenbeschreibungen treffen auf die Organisationen nicht zu.',
      'Ein RFC ist ein Dokumentenformat beziehungsweise eine Veröffentlichungsreihe und nicht automatisch ein Gesetz oder Standard.',
      'Die Organisationen übernehmen nicht die genannten Aufgaben wie Passwortverwaltung oder Betrieb sämtlicher Leitungen.',
    ],
  },
  'ab-service-protokoll-port': {
    id: 'abnahme-dienst-protokoll-port',
    question: 'Bei einem HTTPS-Webzugriff: Welche Zuordnung von Dienst, Protokoll und Port ist korrekt?',
    options: [
      'Webzugriff ist der Dienst, HTTPS ist das Anwendungsprotokoll, und TCP-Port 443 ist ein typischer Zielport für den Serverdienst.',
      'TCP-Port 443 ist der Dienst, der Webzugriff ist ein Protokoll und HTTPS ist die IP-Adresse des Servers.',
      'HTTPS ist eine MAC-Adresse; Port 443 ist die Netzmaske des Webservers.',
      'Dienst, Protokoll und Port sind Synonyme und können ohne Bedeutungsunterschied ausgetauscht werden.',
    ],
    correct: [0],
    explanation: 'Der Dienst ist die angebotene Funktion Webzugriff. HTTPS ist das Protokoll, mit dem der Client mit dem Webdienst kommuniziert. TCP-Port 443 ist ein üblicher Serverport, an den der Transportstack die Verbindung weiterleitet.',
    optionFeedback: [
      'Richtig: Funktion, Kommunikationsregeln und Transportadressierung sind getrennt zugeordnet.',
      'Der Port ist keine Funktion und HTTPS ist weder IP-Adresse noch Port.',
      'HTTPS ist ein Anwendungsprotokoll; eine MAC-Adresse und eine Netzmaske sind andere Netzwerkbegriffe.',
      'Die Begriffe beschreiben unterschiedliche Ebenen und Aufgaben.',
    ],
  },
  'ab-firewall-grenzen': {
    id: 'abnahme-firewall-leistung-grenzen',
    question: 'Welche Aussage beschreibt Leistung und Grenze einer Firewall am besten?',
    options: [
      'Eine Firewall lässt Verkehr anhand einer Sicherheitsrichtlinie zu oder blockiert ihn; allein verhindert sie weder alle Angriffe auf erlaubte Dienste noch Fehler durch kompromittierte Konten oder Endgeräte.',
      'Eine Firewall garantiert, dass jedes erlaubte Paket harmlos ist und jedes unerlaubte Paket erkannt wird.',
      'Eine Firewall verschlüsselt automatisch alle gespeicherten Dateien und ersetzt Backups sowie Zugriffskontrollen.',
      'Eine Firewall macht Sicherheitsupdates unnötig, weil sie Schwachstellen in erlaubten Anwendungen immer repariert.',
    ],
    correct: [0],
    explanation: 'Eine Firewall setzt Netzwerkregeln für Verbindungen um. Welche Inhalte sie erkennen kann, hängt von Typ, Konfiguration und Verschlüsselung ab. Sie ersetzt weder sichere Anwendungen, Updates, Zugriffsschutz, Endgeräteschutz noch Backups.',
    optionFeedback: [
      'Richtig: Die Firewall kann Verkehr filtern, ist aber keine Garantie gegen alle Angriffe oder kompromittierte Systeme.',
      'Eine Firewall kann nicht jede schädliche Nutzung erlaubter Verbindungen erkennen oder jedes Angriffsmuster klassifizieren.',
      'Netzwerkfilterung ersetzt weder Dateiverschlüsselung noch Backups oder Kontrollen am Endgerät.',
      'Updates beheben Schwachstellen in Software. Eine Firewall kann solche Fehler nicht automatisch reparieren.',
    ],
  },
  'ab-switch-router-ips': {
    id: 'abnahme-router-switch-management-ip',
    question: 'Ein Router verbindet drei direkt angeschlossene IP-Netze. Welche Aussage zu seinen IP-Adressen und zur IP-Adresse eines Switches stimmt?',
    options: [
      'Der Router benötigt mindestens eine passende Schnittstellenadresse je angeschlossenem IP-Netz, hier also mindestens drei; eine Switch-IP kann der Verwaltung dienen, ohne die Layer-2-Weiterleitung zu bewirken.',
      'Der Router benötigt genau eine IP-Adresse für alle Netze; ein Switch braucht eine IP-Adresse, damit er MAC-Adressen lernen kann.',
      'Der Router braucht keine IP-Adressen, solange seine Ports MAC-Adressen haben; eine Switch-IP routet automatisch zwischen allen VLANs.',
      'Der Router benötigt mindestens eine IP-Adresse je Endgerät; ein Switch kann grundsätzlich keine Management-IP besitzen.',
    ],
    correct: [0],
    explanation: 'Ein Router braucht für jedes direkt angeschlossene IP-Netz ein passendes Layer-3-Interface mit einer Adresse. Drei direkt angeschlossene Netze erfordern daher mindestens drei passende Interface-Adressen. Ein verwaltbarer Switch kann eine Management-IP für Administration besitzen; seine normale Frameweiterleitung basiert trotzdem auf MAC-Adressen.',
    optionFeedback: [
      'Richtig: Die Zahl der direkt angeschlossenen Netze bestimmt hier mindestens die Anzahl passender Router-Interfaces; die Switch-IP dient der Verwaltung.',
      'Jedes direkt angeschlossene IP-Netz braucht ein Routerinterface. MAC-Lernen benötigt keine Management-IP des Switches.',
      'Router benötigen IP-Interfaces für Layer-3-Routing. Eine Switch-Managementadresse aktiviert nicht automatisch das Routing.',
      'Router benötigen nicht je Endgerät eine IP, sondern passende Interfaces pro Netz. Managed Switches können Management-IPs haben.',
    ],
  },
  'ab-rate-paket': {
    id: 'abnahme-paket-rate-einheiten',
    question: 'Ein Paket von 1500 Byte wird idealisiert in 10 ms übertragen. Welche Datenrate ergibt sich ohne zusätzliche Protokoll-Overheads?',
    options: [
      '1,2 Mbit/s, denn 1500 Byte sind 12 000 Bit und 10 ms sind 0,01 s.',
      '150 kbit/s, denn Byte und Bit haben denselben Wert und 10 ms sind 0,1 s.',
      '12 Mbit/s, denn 1500 Byte entsprechen 120 000 Bit bei 10 ms.',
      '1,2 kbit/s, denn die 10 ms müssen mit 1000 multipliziert werden.',
    ],
    correct: [0],
    explanation: 'Erst Byte in Bit umrechnen: 1500 × 8 = 12 000 Bit. Dann Zeit in Sekunden: 10 ms = 0,01 s. Datenrate = 12 000 / 0,01 = 1 200 000 bit/s = 1,2 Mbit/s. Das ist eine idealisierte Rechnung ohne zusätzliche Overheads.',
    optionFeedback: [
      'Richtig: Sowohl Byte→Bit als auch Millisekunden→Sekunden sind korrekt umgerechnet.',
      'Hier fehlen der Faktor 8 zwischen Byte und Bit und die korrekte Umrechnung von 10 ms zu 0,01 s.',
      '1500 Byte entsprechen 12 000 Bit, nicht 120 000 Bit. Daher ist das Ergebnis um den Faktor 10 zu hoch.',
      'Millisekunden müssen durch 1000 in Sekunden umgerechnet werden; die Division durch 0,01 s ergibt eine Rate in bit/s.',
    ],
  },
};

export function abnahmeQuestionFor(parent: OpenQuestion): McQuestion {
  const existingId = existingQuestionByParent[parent.id];
  if (existingId) {
    const question = mcQuestions.find((item) => item.id === existingId);
    if (!question) throw new Error(`Zugeordnete Abnahmefrage ${existingId} fehlt für ${parent.id}`);
    return question;
  }

  const custom = customQuestions[parent.id];
  if (!custom) throw new Error(`Keine passende bewertbare Abnahmefrage für ${parent.id}`);
  const order = custom.options.map((_, index) => index);
  let seed = [...parent.id].reduce((value, char) => (Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0), 2166136261);
  for (let index = order.length - 1; index > 0; index--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const swap = seed % (index + 1);
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  const correct = order.flatMap((originalIndex, shownIndex) => custom.correct.includes(originalIndex) ? [shownIndex] : []);
  return {
    ...custom,
    options: order.map((index) => custom.options[index]),
    correct,
    optionFeedback: order.map((index) => custom.optionFeedback[index]),
    chapter: parent.chapter,
    topicId: parent.topicId,
  };
}

export function assignedAbnahmeParentIds() {
  return new Set([...Object.keys(existingQuestionByParent), ...Object.keys(customQuestions)]);
}
