# Wireshark-Beispiele für KTN

## Vorgefertigte Übungsmitschnitte

Die beiden mit „synthetisch“ markierten PCAP-Dateien wurden eigens für den KTN-Trainer erzeugt. Sie enthalten keine Mitschnitte aus einem privaten, Campus- oder Labornetz.

- ktn-three-way-handshake.pcap: TCP-SYN, SYN/ACK, ACK, danach einfacher HTTP-Austausch und Verbindungsabbau. Adressen stammen aus reservierten Dokumentationsnetzen.
- ktn-ipv4-fragmentierung.pcap: eine synthetische UDP-Nutzlast von 2.000 Byte plus UDP-Header, fragmentiert für eine MTU von 768 Byte; gleiche IPv4-ID, Offsets 0/93/186 und MF-Flag auf den ersten zwei Fragmenten.
- ktn-loopback-live.pcapng: echter Wireshark-Export des lokalen Demo-Streams mit 12 Paketen. Beide IP-Endpunkte sind `127.0.0.1`; enthalten sind der Handshake, die feste HTTP-Demoanfrage und -antwort sowie der Verbindungsabbau. Der Clientport und die Sequenznummern stammen aus dieser Aufnahme und ändern sich bei neuen Verbindungen.

Die Dateien können in Wireshark geöffnet werden. Beispiele für Anzeigefilter:
- tcp.flags.syn == 1
- ip.flags.mf == 1 || ip.frag_offset > 0

## Einen echten TCP-Handshake auf Loopback erzeugen

Dieser Versuch erzeugt frischen TCP-Verkehr zwischen zwei Prozessen auf demselben Rechner. Beide Enden verwenden ausschließlich `127.0.0.1`; der Demo-Server lauscht nicht auf einer LAN-Schnittstelle und liefert nur eine feste Textantwort.

1. Im Quellcode-Ordner in Terminal 1 starten: `python3 public/examples/loopback-server.py`. Wenn nur das Offline-Bundle verwendet wird: `python3 examples/loopback-server.py` aus dem Ordner neben `KTN-Trainer.html`. Das Terminal geöffnet lassen.
2. Wireshark öffnen und die Loopback-Schnittstelle auswählen: unter macOS `lo0`, unter Linux `lo`, unter Windows gegebenenfalls `Npcap Loopback Adapter`.
3. Als Wireshark-Mitschnittfilter `tcp port 18080` eintragen und die Aufnahme starten.
4. In Terminal 2 aus dem Repository-Ordner auslösen: `curl http://127.0.0.1:18080/demo`.
5. Den Mitschnitt stoppen und als Anzeigefilter `tcp.port == 18080` eingeben. Die ersten drei TCP-Segmente sind SYN, SYN/ACK und ACK. Danach folgen HTTP-Anfrage, Antwort und Verbindungsabbau. Für einen einzelnen Stream kann `tcp.stream eq 0` verwendet werden; die Streamnummer kann in einer anderen Aufnahme abweichen.
6. Terminal 1 mit Ctrl+C beenden.

Der Mitschnitt enthält nur Loopback-Adressen, den lokalen Demo-Port und die feste Demo-Antwort. Die vom Betriebssystem gewählten Client-Ports und Sequenznummern variieren. Je nach System benötigt Wireshark eine eingerichtete Loopback-Aufnahmeberechtigung. Bei fehlender Schnittstelle oder Berechtigung keine erhöhten Rechte erzwingen; stattdessen die beiliegende Loopback-PCAP oder den synthetischen Übungsmitschnitt öffnen. Die Befehle im Trainer selbst werden nie ausgeführt.
