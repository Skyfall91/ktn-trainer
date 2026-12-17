# KTN-Praktikumsabnahme: Fragen- und Stoffübersicht

Diese Übersicht verbindet die KTN-Vorlesungsfolien mit den Checklisten, Aufgaben und dem Format des Fachgesprächs. Die Trainerfragen sind in eigenen Worten formuliert; sie geben keine offiziellen Prüfungsfragen wieder. Die Checklisten sind Orientierungshilfen. Welche konkrete Frage in einer Abnahme gestellt wird, lässt sich daraus nicht sicher vorhersagen.

## Aufbau im Trainer

- Die Fragenliste enthält 66 offene Fragen: 26 vorhandene und 40 ergänzende Fragen aus dem Stoff und den Praktikumsunterlagen.
- Eine 20-Minuten-Simulation ist das Standardformat. Sie zieht acht Fragen aus Theorie, Praxis und Rechnen. Die feste Zahl acht ist eine Übungsentscheidung des Trainers, keine Aussage über die genaue Anzahl offizieller Fragen.
- 30- und 40-Minuten-Simulationen bieten zusätzliche Übungszeit.
- Praktische Fragen können konkrete Befehle, Wireshark-Filter oder Rechenschritte abfragen. Die Eingabe im Trainer wird lokal mit einer erwarteten Antwort verglichen; der Trainer startet diese Befehle nicht.
- Die Fragmentierungs- und TEST-NET-PCAPs sind synthetische Übungen. Zusätzlich liegt ein echter Loopback-Mitschnitt des Demo-Versuchs bei; beide Endpunkte darin sind `127.0.0.1`.
- Fragen sind nach Checklisten-/Aufgabenbezug, möglicher fachlicher Anschlussfrage oder Ergänzung aus Vorlesungsstoff eingeordnet.

## Wahrscheinliche Frageformen

### Netzwerkzustand lesen

Eine Ausgabe zeigen lassen, die richtige Schnittstelle und Adresse finden, Präfix und Adresstyp erklären, eine Routingentscheidung begründen und den nächsten Hop nennen. Entscheidend sind Interface, Netzmaske/Präfix und Routingtabelle gemeinsam. Die erste Zahl einer Adresse allein beweist nicht, zu welchem Netz sie gehört.

### Befehl auswählen und Ausgabe erklären

Typische Kandidaten aus dem Linux-Labor:

- ip -br address oder ip addr: Adressen und Präfixe je Interface
- ip route und ip route get ZIEL: Default-Route, Interface und nächsten Hop
- ip neigh: gespeicherte IPv4-/IPv6-Nachbarn
- ping, ping -R, traceroute oder tracepath: Erreichbarkeit, Record Route beziehungsweise TTL-basierte Wegmessung
- getent hosts NAME, nslookup und dig: Namensauflösung und DNS-Ressourceneinträge

Die Simulation zeigt zu solchen Eingaben ausschließlich fest vorgegebene, synthetische Ausgaben. Sie kann daher gefahrlos ohne Netzverbindung geübt werden.

### Wireshark-Paket erklären

Eine sinnvolle Reihenfolge ist:

1. Paketliste: Zeit, Quelle, Ziel, Protokoll und Länge finden.
2. Paketdetails: Ethernet, IP, Transport und Anwendung nacheinander aufklappen.
3. Feld auswählen und in der Byte-Ansicht wiederfinden.
4. Filter verwenden und erklären, ob er während des Mitschnitts oder erst bei der Anzeige greift.
5. Aus dem Paketbild die Protokollfunktion und den Ablauf herleiten.

### Rechnen und begründen

Bei Subnetzen erst die Bitgrenze finden, dann Netz-/Broadcast-Adresse und nutzbare Hostzahl bestimmen. Bei Fragmenten zuerst die maximale Nutzdatenmenge je Fragment auf ein Vielfaches von acht abrunden, anschließend Offsets als 8-Byte-Blöcke berechnen. Bei Datenraten Byte/Bit sowie dezimale/binäre Einheiten ausdrücklich prüfen.

## Schrittfolgen, die man frei erklären können sollte

### DHCP: DORA

1. **Discover:** Ein noch nicht konfigurierter Client sucht einen DHCP-Server.
2. **Offer:** Ein Server bietet Konfigurationsdaten und eine Adresse an.
3. **Request:** Der Client fordert das Angebot an.
4. **Acknowledge:** Der Server bestätigt die Vergabe und Lease.

Je nach Situation können unter anderem IP-Adresse, Netzmaske, Gateway, DNS-Server und Lease-Dauer dazugehören. DHCP läuft bei IPv4 über UDP, Server-Port 67 und Client-Port 68.

### TCP-Verbindungsaufbau

1. Client sendet **SYN** mit seiner Startsequenznummer x.
2. Server antwortet mit **SYN/ACK**, eigener Nummer y und Bestätigung x+1.
3. Client bestätigt mit **ACK** und y+1.

Der Trainer lässt dich den Handshake selbst auslösen: Ein kleines lokales Programm lauscht nur auf `127.0.0.1:18080`; `curl` baut dazu eine echte TCP-Verbindung auf. Mit Wireshark auf Loopback und dem Mitschnittfilter `tcp port 18080` sieht man zuerst SYN, SYN/ACK und ACK, danach HTTP und den Verbindungsabbau. `public/examples/ktn-loopback-live.pcapng` enthält einen echten Wireshark-Export mit den 12 Paketen des Demo-Streams; beide Endpunkte darin sind `127.0.0.1`. Die vollständige Schrittfolge steht unter `public/examples/README.md` und in der Eingabehilfe der Abnahme-Simulation. Es werden keine Pakete an andere Rechner gesendet. Wenn Loopback-Mitschnitt nicht verfügbar ist, kann die beigefügte Aufnahme direkt geöffnet werden; die synthetische PCAP bleibt als zusätzliche Offline-Übung verfügbar.

### IPv4-Fragmente zuordnen und ordnen

1. Quell- und Zieladresse, Transportprotokoll und Identification vergleichen.
2. MF=1 bedeutet, dass noch ein Fragment folgt; beim letzten Fragment ist MF=0.
3. Fragment Offset mit acht multiplizieren, um die Byteposition zu erhalten.
4. Am Ziel werden die IPv4-Fragmente wieder zusammengesetzt.

Im synthetischen Beispiel haben die Fragmente dieselbe ID 0x4242, Offsets 0, 93 und 186, Nutzdatenlängen 744, 744 und 520 Byte. Damit beginnt das zweite Fragment bei Byte 93 × 8 = 744.

### DNS-Abfrage nachvollziehen

1. Namen und gesuchten Record-Typ bestimmen.
2. A für IPv4, AAAA für IPv6, MX für Mailserver, NS für zuständige Nameserver, SOA für Zonendaten und PTR für Rückwärtsauflösung unterscheiden.
3. Resolver, autoritative Zone und Cache auseinanderhalten.
4. TTL des DNS-Records nicht mit dem TTL/Hop-Limit im IP-Paket verwechseln.

### E-Mail-Versand von Hand

Ein üblicher SMTP-Dialog beginnt mit EHLO, legt danach mit MAIL FROM den Envelope-Absender und mit RCPT TO den Empfänger fest. Nach DATA folgen Nachrichten-Header, Leerzeile und Inhalt; eine einzelne Punktzeile beendet den Inhalt. QUIT beendet den Dialog. In der Simulation sind ausschließlich reservierte .test-Adressen vorgesehen; es wird keine Mail versandt.

## Abdeckung der Vorlesungsfolien

Die aktuelle Ausgabe 2026/27 enthält die Folien 00–05. Die Folien 06–10 liegen in der Ablage 2025/26 und dienen im Trainer als ergänzender Stoff; ältere Details können von der aktuellen Veranstaltung abweichen.

| Folie | Umfang | Stoffbereiche, die in Fragen und Erklärungen abgedeckt werden |
|---|---:|---|
| 00 Einführung und Organisatorisches | 39 S. | Kommunikationstechnik im Alltag, Browserzugriff als Ablaufbeispiel, Veranstaltungs- und Praktikumsstruktur, Laborregeln, Prüfungsablauf |
| 01 Grundbegriffe, Grundlagen, Standards | 48 S. | Kommunikationssysteme, Verbindungs- und Übertragungsarten, Unicast/Multicast/Broadcast, Nachricht und Information, Protokoll/Dienst/Schnittstelle, Client/Server, Dienstgüte, Architekturmodelle und Standardisierung |
| 02 OSI-Referenzmodell und Internet | 44 S. | OSI-Schichten und Dienstprimitive, TCP/IP-Modell, Kapselung und PDUs, Internetstruktur und Designprinzipien, Paketweg, Größen- und Zeitbetrachtung |
| 03 Internetebene: IPv4 | 56 S. | IPv4-Header, Präfixe und Masken, Netz-/Broadcast-/Hostadressen, CIDR und historische Klassen, DHCP, Best-Effort-Zustellung, TTL, MTU und Fragmentierungsgrundlagen |
| 04 Internetebene: Protokolle | 37 S. | IPv4-Fragmentierung, ID/MF/Offset und Reassemblierung, ICMP und ping, traceroute, ARP, lokale MAC-Auflösung und Verhalten zum nächsten Hop |
| 05 Internetebene: IPv6 | 41 S. | 128-Bit-Adressen und Adresstypen, fester Basisheader, Hop Limit/Next Header, Erweiterungsheader, NDP, SLAAC/DAD, Multicast, IPv6-Fragmentierung, Dual Stack und Tunnel |
| 06 Transportebene: Protokolle (Archiv) | 2025/26 | Ports und Sockets, UDP und TCP, Verbindungsaufbau/-abbau, Sequenz- und ACK-Nummern, Flusskontrolle und zuverlässige Übertragung |
| 07 Anwendungsebene: DNS (Archiv) | 2025/26 | DNS-Hierarchie und Zonen, Resolver und autoritative Server, Primary/Secondary, Records, Cache/TTL und DNSSEC |
| 08 Anwendungsebene: E-Mail (Archiv) | 2025/26 | MUA/MTA, SMTP, POP3/IMAP, Envelope und Header, MIME und Codierung, manuelle Protokolldialoge, TLS |
| 09 LAN-Topologien und Routing (Archiv) | 2025/26 | Netzgrößen und Topologien, Hub/Switch/Router, Layer-2-/Layer-3-Weiterleitung, Routingtabellen, statisches/dynamisches Routing, OSPF, öffentliche/private Adressierung, NAT/PAT |
| 10 Netzsicherheit (Archiv) | 2025/26 | Schutzziele, Bedrohungen und Angriffsarten, MITM/Spoofing/DoS, symmetrische und asymmetrische Verfahren, Zertifikate, TLS, VPN/PGP und Grenzen von Firewalls |

Die bestehenden Wissensfragen im Trainer ergänzen das Fachgespräch um 188 Auswahlfragen. Der Rechenbereich erzeugt außerdem variable Aufgaben mit Eingabefeldern und Rechenweg. Die Simulation ergänzt dazu Aufgaben, bei denen Befehle, Filter und Zwischenschritte direkt eingegeben werden.

## Praktikumsunterlagen als Quellen

- **Checkliste Praktikum 1:** IP- und MAC-Adressen, Adresstypen, DHCP, Subnetze, Gateway und Routing, Rückweg, DNS, Wireshark und zulässiger Mitschnitt.
- **Checkliste Praktikum 2:** Wireshark-Oberfläche und Filter, IPv4/IPv6, ARP/NDP, TCP/UDP und Handshake, Fragmente, Ports/Dienste, E-Mail, TLS, Paketgrößen und Routen.
- **KTN-Praktikum-Aufgaben 2026/27:** konkrete Laborabläufe und Aufgabenfelder. Inhalte wurden für die Fragenbank sinngemäß neu formuliert.
- **Workshop-Präsentation 2026/27:** beschreibt für das Fachgespräch ein Zeitfenster von 20 Minuten sowie die Erwartung, Aufgaben zu erklären, Befehle/Dienste vorzuführen und Ausgaben zu erläutern. Die Checklisten sind eine Orientierung.
- **Laborordnung und Linux-Laborhinweise:** Übung nur in freigegebenen Systemen und Netzen; keine privaten oder fremden Mitschnitte in die Beispielmaterialien übernehmen.
