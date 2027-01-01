<div align="center">

[中文](README.md) · [English](README.en.md) · **Deutsch**

# Danny teach you to be an engineer

**Stell die Schaltung aufrecht hin.** Elektrotechnik für Einsteiger – visuell und interaktiv

Vier interaktive Tutorials und ein altes Labor: vom ohmschen Gesetz und einem einzelnen PN-Übergang bis zu Verstärkern, Digitaltechnik, Leistungselektronik und Motorantrieben – bei jedem Schritt kannst du selbst ziehen, klicken und ausprobieren.

[![Deploy static site to GitHub Pages](https://github.com/dannyzhou2004/danny-teach-you-to-be-an-engineer/actions/workflows/pages.yml/badge.svg)](https://github.com/dannyzhou2004/danny-teach-you-to-be-an-engineer/actions/workflows/pages.yml)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-online-1f5fe0?style=flat-square)](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/)
[![code license: Danny Source-Available 1.0](https://img.shields.io/badge/code%20license-Danny%20Source--Available%201.0-1f5fe0?style=flat-square)](LICENSE)
[![content license: Danny Educational Content 1.0](https://img.shields.io/badge/content%20license-Danny%20Educational%201.0-b3263f?style=flat-square)](LICENSE-CONTENT)
![no external CDN](https://img.shields.io/badge/CDN-none%20at%20runtime-2f855a?style=flat-square)

**[🌐 Live ansehen](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%9F%A5%E8%AF%86%E5%9C%B0%E5%9B%BE/index.html?lang=de)** · [🎬 Promofilm](#promofilm) · [📖 Skript](de/模电讲义/README.md) · [💡 Highlights](#highlights) · [🚀 Schnellstart](#schnellstart) · [🐳 Selbst hosten](#privater-server--docker) · [📜 Lizenz](#lizenz-und-copyright)

</div>

![Analog-Elektronik zum Spielen, Kapitel 8: integrierte Operationsverstärker, Schritt für Schritt in 3D](docs/images/de/hero-main-3d.jpg)

## Promofilm

[![Den Promofilm „Das Auto, das nicht anspringt“ ansehen (Deutsch, mit Untertiteln)](docs/promo/poster-de.jpg)](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/de/#film)

Rund 105 Sekunden, beginnend an einem Wintermorgen: **Die Batterie hat noch 12 V, aber das Auto springt nicht an.** Ein Auto verbindet vier Kurse zum Ausprobieren: Batterie und Innenwiderstand in „Einführung in elektrische Netzwerke“, Anlasserstrom am H-Brücken-Prüfstand, der Türalarm in „Einführung in die Digitaltechnik“ und die Freilaufdiode in „Analog-Elektronik zum Spielen“. Dreizehn Einstellungen und 24 Zeilen – am Ende zurück an der Batterie mit einer offenen Frage.

[▶ Online ansehen (Deutsch · mit Untertiteln)](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/de/#film) · [中文版](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/#film) · [English film](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/en/#film) · [Transkript](docs/promo/transcript-de.md) · [Hinweise zum Film](docs/promo/README.md)

> **Übersetzungen:** Diese README, die Startseite, alle sechs interaktiven Kurse mit ihren Aufgaben (Analog-Elektronik zum Spielen – 19 Kapitel; Netzwerke – 14; Digitaltechnik – 14; LE-EA – 11 Kapitel + Labor; Regelungstechnik – 20 Kapitel + Labor; Transformationen kompakt – 8) sowie die 20 Skriptkapitel und 11 Lösungskapitel gibt es auf Englisch und Deutsch. Die chinesischen Originale bleiben im Repository-Stamm. Die Links unten zeigen auf die deutsche Ausgabe; die chinesischen Originale sind über die Sprachauswahl verlinkt.

## Was ist das?

**Danny teach you to be an engineer** ist eine Sammlung statischer, interaktiver Tutorials für den Einstieg in die Elektrotechnik. Sechs Haupttutorials und ein altes Labor laufen komplett in deinem Browser: **Soft-Core** erklärt die Anschauung mit Vergleichen, **Hard-Core** liefert Herleitungen und durchgerechnete Beispiele; die 3D-Szenen und Diagramme werden live im Code berechnet. Alle Skripte und Schriften liegen in diesem Repository – kein externes CDN, du kannst es sogar offline nutzen.

## Online ausprobieren

| Webseite | Thema | Inhalt | Öffnen |
|:--|:--|:--|:--:|
| **Die Stadt geht an (Startseite)** | Karte aller sechs Kurse + kleines Spiel | Eine Stadt ohne Strom: Jedes Viertel ist ein Kurs, jedes Haus ein Kapitel, und ein Klick auf ein Viertel zeigt alle seine Kapitel. 66 defekte Stellen warten darauf, dass du sie reparierst, und in der Werkstatt stehen 15 gängige Schaltungen zum freien Umbauen | [Öffnen](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%9F%A5%E8%AF%86%E5%9C%B0%E5%9B%BE/index.html?lang=de) |
| **Analog-Elektronik zum Spielen** | Analogelektronik | 19 Kapitel Schritt für Schritt in 3D: Inneres des Bauelements → Verstärker → Rückkopplung → Operationsverstärker → Netzteil → MOS-Sourceschaltung → OPV in der Praxis → Fehlersuche und Messung → Signalaufbereitung und ADC. Jedes Kapitel hat interaktive Bilder; über „Labor“ in der Kopfzeile öffnest du den Messplatz für die Emitterschaltung | [Öffnen](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%94%B5%E5%AD%90%E8%BF%87%E5%B1%B1%E8%BD%A6/index.html?lang=de) |
| **Einführung in Leistungselektronik und Elektrische Antriebe (LE-EA)** | Leistungselektronik + Antriebstechnik | 11 Kapitel (0–10) + ein Vierquadranten-Prüfstand für den H-Brücken-Gleichstromantrieb + Zusatzmodule (PFC, komplette Umrichter, Ansteuerung und Schutz, Geber, U/f- und FOC-Regelung, Betriebsarten laut Typenschild, …) | [Öffnen](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%94%B5%E5%8A%9B%E7%94%B5%E5%AD%90%E4%B8%8E%E7%94%B5%E6%B0%94%E4%BC%A0%E5%8A%A8%E5%85%A5%E9%97%A8/index.html?lang=de) |
| **Einführung in elektrische Netzwerke** | Netzwerkanalyse | 14 Kapitel Schritt für Schritt: Zählpfeile und ohmsches Gesetz → Knoten- und Maschensatz → Ersatzschaltungen und Sätze → Ausgleichsvorgänge → Zeiger und Wechselstromleistung → Resonanz → Drehstrom → Gegeninduktivität und Transformator → nichtsinusförmige Größen → Laplace, dazu ein Messplatz | [Öffnen](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%94%B5%E8%B7%AF%E5%85%A5%E9%97%A8/index.html?lang=de) |
| **Einführung in die Digitaltechnik** | Digitaltechnik | 14 Kapitel Schritt für Schritt: Zahlensysteme und Codes → Gatter → Minimierung → CMOS / TTL → Schaltnetze → Flipflops → Zähler → Zustandsautomaten → 555 → Speicher → HDL / FPGA → ADC / DAC → Timing → vom Gatter zur CPU, dazu ein Messplatz | [Öffnen](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E6%95%B0%E7%94%B5%E5%85%A5%E9%97%A8/index.html?lang=de) |
| **Einführung in die Regelungstechnik** | Regelungstechnik + digitale Regelung | 20 Kapitel Schritt für Schritt: Rückführung → Modellbildung → Laplace-Transformation → Übertragungsfunktion → Zeitantwort und Stabilität → Wurzelortskurve → Frequenzgang und Reserven → PID → Kaskade → Abtastung → z-Transformation → digitaler PID → große Totzeit → Balancierroboter, dazu ein Messplatz | [Öffnen](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E6%8E%A7%E5%88%B6%E5%85%A5%E9%97%A8/index.html?lang=de) |
| **Transformationen kompakt** | Komplexe Funktionen + drei Transformationen | 8 Kapitel, die zur Regelungstechnik das „Warum“ liefern: Zahlen, die sich drehen → Abbildung der Ebene → Umläufe zählen (Nyquist) → Residuen → Fourier → Laplace → z-Transformation → alle drei in einem Bild. Ohne Vorwissen in Funktionentheorie | [Öffnen](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E5%8F%98%E6%8D%A2%E5%B0%8F%E8%AF%BE/index.html?lang=de) |
| **Analog-Elektronik-Labor (klassische Version)** | Analogelektronik · interaktive Diagramme | Ein grafischer Wiederholungskurs nach Tong Shibai, *Grundlagen der analogen Elektroniktechnik* (童诗白《模拟电子技术基础》): Messplatz für die Emitterschaltung, Oszilloskop, Lastgerade und Arbeitspunkt sowie 10 Kapitel mit interaktiven Diagrammen. Die neue Version steckt im „Labor“ von Analog-Elektronik zum Spielen | [Klassiker öffnen](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%94%B5%E5%AD%90%E8%BF%87%E5%B1%B1%E8%BD%A6/lab/index.html?lang=de) |

> Sprachauswahl: <https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/> – 中文: <https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/> · English: <https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/en/> · Deutsch: <https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/de/> ; für die lokale Vorschau siehe [Schnellstart](#schnellstart).

## Highlights

- **Zu jeder Idee gehört ihr Nutzen** – jede Karte beginnt mit Thema und Erklärung und endet mit „Warum brauchen wir das / Was bringt es / Wo in der Technik?“ und holt die Idee in Alltag und Industrie zurück.
- **Soft-Core und Hard-Core jederzeit umschalten** – Soft-Core arbeitet mit Vergleichen und ohne lange Herleitungen; Hard-Core gibt dir Formeln, Herleitungen und Beispiele und vergleicht, wie Lehrbücher verschiedener Länder schreiben.
- **Erst raten, dann sehen** – an wichtigen Stellen rätst du zuerst (die Optionen sind die typischen Missverständnisse); sobald du antwortest, läuft die Animation von selbst weiter.
- **19 Kapitel Schritt für Schritt in 3D** – Analog-Elektronik zum Spielen stellt die Platine mit „Spannung = Höhe“ aufrecht hin, mit Oszilloskop, kleinem Schaltplanfenster und ziehbarer Sandbox.
- **11 Kapitel LE-EA + der H-Brücken-Prüfstand** – die Energiekette vom Netz bis zum Rad; zieh das Tastverhältnis und die Last und beobachte Vierquadrantenbetrieb und generatorisches Bremsen.
- **14 Kapitel Netzwerke + 14 Kapitel Digitaltechnik** – Schaltpläne und Logikpläne rechnen wirklich: Ändere ein Bauteil oder schalte einen Eingang um, und das Ergebnis zieht sofort mit.
- **Gestufte Aufgaben in jedem Kapitel** – Grundlagen, Aufbau und Kombination; die meisten kannst du mit neuen Zahlen wiederholen, und die Lösung öffnet sich Schritt für Schritt mit passendem Bild. Die Aufgaben zu Analog-Elektronik zum Spielen stehen in einem eigenen [Übungsbuch](网页源码/电子过山车/drill/index.html?lang=de).
- **Ein Code, drei Sprachen** – jeden Kurs gibt es nur einmal; Chinesisch, Englisch und Deutsch sind Sprachpakete, und beim Umschalten bleibst du im selben Kapitel und Schritt.
- **Skript und Lösungen** – 20 Skriptkapitel zur Analogelektronik + 11 Lösungskapitel (Markdown; [Skript-Index](de/模电讲义/README.md), [Lösungs-Index](de/模电答案/README.md)).
- **Offline-fähig und selbst hostbar** – three.js 0.160.0 und die Schriften Libre Franklin / Archivo liegen alle in `assets/`; ein einziges `docker compose up` bringt das Ganze auf deinem eigenen Server zum Laufen.

## Weitere Screenshots

| <img src="docs/images/de/main-pn.jpg" width="420" alt="PN-Übergang: Warum leitet eine Diode nur in eine Richtung?"> | <img src="docs/images/de/le-ea-lab.jpg" width="420" alt="LE-EA-Labor: H-Brücken-Gleichstromantrieb im Vierquadrantenbetrieb"> |
|:---:|:---:|
| **PN-Übergang · Warum leitet eine Diode nur in eine Richtung?**<br>3D-Platine + erst raten + Schrittkarten | **LE-EA-Labor · H-Brücke im Vierquadrantenbetrieb**<br>Zieh Tastverhältnis und Last, sieh zu, wie Energie zurückfließt |
| <img src="docs/images/de/le-ea-home.jpg" width="420" alt="LE-EA-Startseite: die Energiekette vom Netz bis zum Rad"> | <img src="docs/images/de/lab.jpg" width="420" alt="Klassisches Labor: Messplatz für die Emitterschaltung"> |
| **LE-EA-Startseite · die Energiekette**<br>Vom Netz bis zum Rad – jede Verluststelle sichtbar | **Klassisches Labor · Messplatz Emitterschaltung**<br>Zieh den Basiswiderstand und beobachte Arbeitspunkt, Lastgerade und Signal |

## Schnellstart

### Direkt online ansehen

Öffne **<https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/>** .

### Lokal starten

Du brauchst nur Python 3 (um statische Dateien auszuliefern):

```bash
git clone https://github.com/dannyzhou2004/danny-teach-you-to-be-an-engineer.git
cd danny-teach-you-to-be-an-engineer
python -m http.server 8000
# dann im Browser http://localhost:8000/ öffnen
```

> Du kannst auch ein ZIP herunterladen: **Code → Download ZIP** auf der Repository-Startseite. Doppelklicke die HTML-Dateien nicht direkt (Browser blockieren unter `file://` manche Skripte) – nutze stattdessen einen lokalen Server.

### Privater Server / Docker

```bash
docker compose up -d --build
# öffnen: http://<server>:8080/ ; anderer Port: PORT=9000 docker compose up -d --build
```

Mehr dazu (GitHub Pages, nginx-Konfiguration, bekannte Hinweise) in [PUBLISHING.md](PUBLISHING.md).

## Repository-Aufbau

```text
.
├── index.html                      # Einstieg für GitHub Pages (Sprachauswahl, führt zu „Die Stadt geht an“)
├── 网页源码/
│   ├── 知识地图/                    # Startseite „Die Stadt geht an“: Stadtkarte, Level, Schaltungswerkstatt
│   ├── 电子过山车/                  # Analog-Elektronik zum Spielen, 19 Kapitel (3D Schritt für Schritt)
│   │   ├── drill/                  # Übungsbuch zu Analog-Elektronik zum Spielen
│   │   └── lab/                    # eingebettetes Analog-Elektronik-Labor
│   ├── 电路入门/                    # Netzwerke: 14 Kapitel + Messplatz
│   ├── 数电入门/                    # Digitaltechnik: 14 Kapitel + Messplatz
│   ├── 控制入门/                    # Regelungstechnik: 20 Kapitel + Messplatz
│   ├── 变换小课/                    # Transformationen kompakt: 8 Kapitel
│   ├── 电力电子与电气传动入门/       # LE-EA: 11 Kapitel + H-Brücken-Prüfstand + Zusatzmodule
│   └── 模电图解实验室/               # alte Adresse, leitet auf lab/ weiter
├── 模电讲义/                        # 20 Skriptkapitel (Markdown) + Index-README
├── 模电答案/                        # 11 Lösungskapitel (Markdown) + Index-README
├── course-catalog.json             # Verzeichnis der zusätzlichen Kurskarten auf den Startseiten
├── assets/
│   ├── kit/                        # gemeinsames Kursgerüst: Layout, Netzwerklöser, Zeichnen, Aufgaben, Sprachpakete
│   ├── vendor/three.min.js         # selbst gehostetes three.js 0.160.0 (MIT)
│   └── fonts/                      # Libre Franklin / Archivo (OFL) + fonts.css
├── docs/images/                    # Screenshots für README / Startseite (zh, en/, de/) & Social Preview
├── docs/promo/                     # dreisprachiger Promofilm (mp4), Poster, WebVTT-Untertitel, Transkripte und Skript
├── zh/ · en/ · de/                  # drei Startseiten; en/ und de/ enthalten außerdem Skript und Lösungen in Übersetzung (alte Kursadressen leiten weiter)
├── docs/i18n/glossary.md           # Glossar Chinesisch–Englisch–Deutsch
├── deploy/nginx.conf               # nginx-Konfiguration für einen privaten Server
├── Dockerfile · compose.yaml       # Selbst-Hosting mit einem Befehl
├── .github/workflows/pages.yml     # Push auf main → GitHub Pages
├── LICENSE · LICENSE-CONTENT · THIRD-PARTY-NOTICES.md
└── README.md · README.en.md · README.de.md · PUBLISHING.md
```

Indexseiten: [网页源码/README.md](网页源码/README.md) · [模电讲义/README.md](de/模电讲义/README.md) · [模电答案/README.md](de/模电答案/README.md) · [assets/README.md](assets/README.md) · [docs/README.md](docs/README.md)

## Quellen und Originalitätserklärung

Die Skripte, Diagramme und interaktiven Seiten in diesem Repository sind eigenständiges Lehrmaterial des Autors. Beim Schreiben wurden die Kapitelstruktur, das Wissensgerüst und die Terminologie der folgenden öffentlichen Lehrbücher und Kurse **als Referenz herangezogen – nur zum Nachlesen, es handelt sich nicht um Abschriften**: Erklärungen, Auswahl und Anordnung der Beispiele sowie alle Abbildungen und interaktiven Modelle hat der Autor selbst entworfen. Alle Grafiken im Repository werden per Code gezeichnet; Bilder, Scans oder längere wörtliche Auszüge aus Lehrbüchern sind nicht enthalten. Die „Lehrbuch-Zuordnung“ am Ende der Kapitel ist nur ein Leseindex; die Lehrbücher selbst bleiben Eigentum ihrer jeweiligen Autoren und Verlage.

- **Analogelektronik**: Tong Shibai (童诗白), Hua Chengying (华成英), *Grundlagen der analogen Elektroniktechnik* (《模拟电子技术基础》, 5. Auflage).
- **Leistungselektronik und Antriebe**: Wang Zhao'an & Liu Jinjun, *Leistungselektronik* (《电力电子技术》); Li Fahai & Wang Yan, *Elektrische Maschinen und Antriebe* (《电机与拖动基础》); Chen Boshi, *Automatische Steuerungssysteme für elektrische Antriebe* (《电力拖动自动控制系统》); Tang Yunqiu, *Elektrische Maschinen* (《电机学》); Qiu Guanyuan, *Schaltungen* (《电路》); Mohan, Undeland & Robbins, *Power Electronics: Converters, Applications, and Design*; Mohan, *Electric Machines and Drives: A First Course*; Hughes, *Electric Motors and Drives*; Chapman, *Electric Machinery Fundamentals*; Krishnan, *Permanent Magnet Synchronous and Brushless DC Motor Drives*; Schröder, *Elektrische Antriebe – Grundlagen*, *Leistungselektronische Schaltungen*, *Leistungselektronische Bauelemente*, *Elektrische Antriebe – Regelung von Antriebssystemen*; Probst, *Leistungselektronik für Bachelors*; Specovius, *Grundkurs Leistungselektronik*; Fischer, *Elektrische Maschinen*; Riefenstahl, *Elektrische Antriebssysteme*; Lutz & Wendt, *Taschenbuch der Regelungstechnik*.

## Lizenz und Copyright

Copyright (c) 2026 dannyzhou2004. Das Urheberrecht liegt beim Inhaber des Repositories.

Seit **2026-12-20** verwendet das Projekt zwei eigene Source-Available-Lizenzen (keine Open-Source-Lizenzen):

- **Code** (HTML, CSS und JavaScript unter `网页源码/`, die `index.html` im Wurzelverzeichnis und die drei Sprach-Landings, Build-/Deployment-Konfiguration und eigene Skripte): [Danny Source-Available License 1.0](LICENSE).
- **Lehrinhalt, Dokumentation und Promofilm** (Skripte unter `模电讲义/` und `模电答案/`, Erklärtexte, Diagramme und Aufgaben auf den Seiten, `docs/promo/` sowie eigene Dokumente wie README und PUBLISHING): [Danny Educational Content License 1.0](LICENSE-CONTENT).

Was beide Lizenzen erlauben: **persönliches, nicht kommerzielles Lernen, nicht kommerziellen Unterricht und akademische Nutzung; kostenlose Weitergabe unveränderter Kopien (mit Namensnennung und Links zum Projekt und zur Lizenz); Änderungen nur als Beiträge in dieses Repository; kommerzielle Nutzung und das Veröffentlichen geänderter Fassungen brauchen die vorherige schriftliche Erlaubnis des Autors.** Issues und Pull Requests sind willkommen; Merges und Releases liegen beim Autor. Siehe [LICENSE-FAQ.md](LICENSE-FAQ.md).

- **Drittkomponenten** (three.js, Schriften Libre Franklin / Archivo): weiterhin unter ihren eigenen Lizenzen (MIT / SIL OFL 1.1); siehe [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
- **Frühere Versionen**: frühere Releases standen unter MIT und CC BY-NC-SA 4.0; diese Grants werden nicht zurückgenommen. Alte Texte sind in [`licenses/legacy/`](licenses/legacy/) archiviert; siehe [LICENSE-HISTORY.md](LICENSE-HISTORY.md).
- Dieses Repository ist öffentlich auf GitHub; Anzeigen und Forks innerhalb der Plattform unterliegen GitHubs Terms of Service.

Dieses Tutorial wurde von Danny geschrieben und geprüft; beim Schreiben wurde KI als Hilfsmittel eingesetzt.

## Danksagung

- [three.js](https://github.com/mrdoob/three.js) 0.160.0 (MIT) – 3D-Darstellung
- [Libre Franklin](https://fonts.google.com/specimen/Libre+Franklin), [Archivo](https://fonts.google.com/specimen/Archivo) (SIL OFL 1.1) – Schriften der Oberfläche
- Vollständige Lizenztexte und Hinweise: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md); lokale Kopien liegen in `assets/vendor/` und `assets/fonts/`.

---

<sub>Wenn dir dieses Projekt hilft, freue ich mich über einen Stern ⭐; wenn dir ein inhaltliches oder technisches Problem auffällt, kannst du gern ein Issue öffnen.</sub>
