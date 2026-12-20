# Lektion 12　Signalaufbereitungskette und ADC (Sensor → Verstärker → Filter → ADC)

> Wenn du sehen willst, wie es im Bauteil abläuft: Analog-Elektronik zum Spielen, Kapitel 19, Signalaufbereitungskette und ADC ../网页源码/电子过山车/index.html#ch19 (Das Signal ist zu klein und füllt den Messbereich nicht aus, auf den Vollausschlag verstärken, Auflösung und LSB, 50 Hz herausfiltern, die Abtastung „faltet“ 900 Hz auf 100 Hz, schon eine kleine Referenzdrift verschiebt den Codewert – Schritt für Schritt aufgebaut)
> Aufgabenlösungen: Lösungen zum Ergänzungsteil (Ergänzung 3)
> Anschluss: Der Instrumentenverstärker aus 7.1 ist das „Verstärken“ in dieser Kette, der Tiefpass aus 7.2 das „Filtern“; diese Lektion hängt beides an einen ADC und verbindet alles zu einer vollständigen Kette.

## Der Kern in einem Satz

Wenn du reale Schaltungen verstehst, dann ist der Analogteil zu 90 % eine Kette: **Sensor → Instrumentenverstärker → Tiefpassfilter → ADC**. Jede Stufe hat genau eine Aufgabe: Das Verstärken füllt den Messbereich mit dem Signal, das Filtern hält Störungen draußen, der ADC macht aus Spannung einen Codewert; **der Codewert kann nur so genau sein wie das schwächste Glied dieser Kette**.

## Nach dieser Lektion solltest du können

- sagen, welches Problem jede der vier Stufen der Signalaufbereitungskette löst und warum die Reihenfolge so ist
- aus dem Vollausschlag die Verstärkung, aus der Auflösung das LSB berechnen und auf die Sensorseite umrechnen
- die Dämpfung einer 50-Hz-Störung durch einen Tiefpass erster/zweiter Ordnung berechnen
- erklären, warum bei zu geringer Abtastrate falsche Frequenzen entstehen, und die Frequenz nach dem Aliasing berechnen
- die Codewertabweichung durch Drift der Referenzspannung berechnen
- (Zusatzstoff) erklären, warum eine 4–20-mA-Stromschleife störunempfindlich ist; R-2R-DAC und RS-485-Differenzbus kennenlernen

## Rückblick auf die letzte Lektion (Schlag das Skript zu, nimm Papier und Stift; die Lösungen stehen am Ende dieses Textes)

1. Die Verstärkungsformel des Instrumentenverstärkers lautet G = 1 + 50 kΩ/R_G. Für G = 100: Wie groß ist R_G? Warum lässt sich die Verstärkung mit nur einem Widerstand einstellen?
2. RC-Tiefpass erster Ordnung mit R = 16 kΩ und C = 1 µF: Wie groß ist die Grenzfrequenz ungefähr? Bei der fünffachen Grenzfrequenz: Auf welchen Faktor sinkt die Verstärkung?
3. Ein Operationsverstärker hat GBW = 1 MHz und ist als Verstärker mit geschlossener Verstärkung 100 beschaltet. Wie groß ist die −3-dB-Bandbreite ungefähr?

---

## 1. Warum braucht man diese Kette?

> **Wozu braucht man das?** Schließt man einen Sensor direkt an einen Mikrocontroller an, lässt sich fast nichts auslesen: Eine Wägezelle liefert im Vollausschlag nur 10 mV, der ADC will 0–3.3 V; auf der Sensorleitung liegt zusätzlich 50-Hz-Netzbrumm; und der ADC selbst „sieht“ hochfrequente Signale falsch.
> **Was bringt es?** Aus dem „Sensorsignal“ wird Schritt für Schritt ein Signal, das der ADC „fressen“ und auch genau erfassen kann; diesen Aufbereitungsvorgang nennt man Signalaufbereitung.
> **In der Praxis:** Alltag: die Kette von der Wägezelle bis zur Anzeige in Personenwaagen und Fieberthermometern; Industrie: Wägezellen- und Messumformer-Frontends, Analogeingabemodule von SPS, Datenerfassungskarten – öffnet man die Platine, findet man fast immer diese Kette.

**In dieser Lektion gilt durchgehend dasselbe Beispiel – eine Wägezelle (Brückenschaltung)**:

```
Sensor: Empfindlichkeit 2 mV/V, Speisung 5 V → Vollausschlag am Ausgang 10 mV
ADC: 12 Bit, Eingangsbereich 0–3.3 V, 1 LSB = 3.3 V / 4096 ≈ 0.806 mV
Verstärkung: 330 (10 mV × 330 = 3.3 V, genau Vollausschlag)
Störung: 50 Hz Netzbrumm, 5 mV (auf die Sensorseite umgerechnet, also verglichen mit dem 10-mV-Vollausschlagssignal)
Tiefpass: RC, Grenzfrequenz 10 Hz (R = 15.9 kΩ, C = 1 µF)
```

```
Sensor ──(0–10 mV)──> Instrumentenverstärker ×330 ──(0–3.3 V)──> Tiefpass 10 Hz ──> ADC 12 Bit ──> Codewert 0–4095
```

> Warum erst verstärken, dann filtern? Vor dem Verstärker ist das Signal nur im Millivoltbereich und am empfindlichsten gegenüber Störeinflüssen der nachfolgenden Schaltung; nach dem Verstärken sind die Widerstände und Kondensatoren des Filters stark genug gegenüber dem Rauschen des nachfolgenden ADC. Diese Lektion folgt dieser Reihenfolge; auf realen Platinen sitzt ganz vorn oft noch ein sehr einfaches RC-Glied gegen hochfrequente Störungen – darauf gehen wir hier nicht ein.

Kapitel 19 des „Analog-Elektronik zum Spielen“ kannst du Schritt für Schritt ansehen: ../网页源码/电子过山车/index.html#ch19

## 2. Das Signal ist zu klein: Ohne Verstärkung nur 0.3 % des ADC-Messbereichs

> **Wozu braucht man das?** Schauen wir zuerst, was passiert, wenn man nichts tut – dann sieht man, warum Verstärken nicht gespart werden kann.
> **Was bringt es?** Wenn du ausrechnest, welchen Bruchteil des ADC-Messbereichs das Signal ausmacht, weißt du, welcher Faktor noch fehlt.
> **In der Praxis:** Alltag: Das Signal einer Wägezelle liegt im Millivoltbereich; ohne Verstärkung lässt sich das Gewicht gar nicht ablesen; Industrie: Bevor Wägezellen- oder Thermoelementsignale in eine SPS oder Datenerfassungskarte gehen, wird zuerst verstärkt.

Vollausschlagssignal 10 mV, ADC-Messbereich 3.3 V:

```
Anteil am Messbereich = 10 mV / 3300 mV ≈ 0.30 %
Codewert bei Vollausschlag = 10 mV / 0.806 mV ≈ 12.4 → nur etwa 12 Codes
```

Im ganzen Bereich 0–10 mV kann der ADC also nur die gut ein Dutzend verschiedenen Codes 0–12 liefern. Ist das eine Waage mit 5 kg Wiegebereich, entspricht jeder Code 5000 g / 12.4 ≈ **400 g** – damit lässt sich nicht einmal ein Apfel auflösen.

Kapitel 19 des „Analog-Elektronik zum Spielen“ kannst du Schritt für Schritt ansehen: ../网页源码/电子过山车/index.html#ch19

## 3. Auf Vollausschlag verstärken: Instrumentenverstärker, Verstärkung 330

> **Wozu braucht man das?** Um 10 mV in 3.3 V zu verwandeln, ist eine Verstärkung um den Faktor 330 nötig; außerdem ist der Ausgang der Brückenschaltung die **Differenz zweier Leitungen**, und auf beiden Leitungen liegt dieselbe Gleichtaktspannung (genau dafür ist der Instrumentenverstärker aus 7.1 da).
> **Was bringt es?** Der Instrumentenverstärker verstärkt nur die Differenz der beiden Leitungen, nicht den Gleichtakt, und mit einem einzigen R_G lässt sich die Verstärkung einstellen; ist das Signal genau bis zum Vollausschlag des ADC verstärkt, entspricht jeder Code einem viel kleineren Signal.
> **In der Praxis:** Alltag: Personenwaagen, Verstärkung von EKG-Elektrodensignalen; Industrie: Wägezellen, Thermoelemente, Datenerfassungskarten und die erste Stufe von Messumformer-Frontends nutzen integrierte Instrumentenverstärker.

Mit der Formel für integrierte Instrumentenverstärker aus 7.1, G = 1 + 50 kΩ/R_G:

(Beispiel ist die Formel einer Instrumentenverstärkerfamilie wie INA128; die AD620-Familie verwendet 49.4 kΩ, bei einem anderen Typ ändert sich der Koeffizient. Die Zahlen 5-kg-Bereich, Rauschen usw. sind Beispielparameter.)

```
G = 330 → R_G = 50 kΩ / (330 − 1) = 152 Ω
(Normwert 152 Ω: G = 1 + 50000/152 = 329.9 ≈ 330 ✓)
Vollausschlag am Ausgang = 10 mV × 330 = 3.3 V → Codewert 4095 (Vollausschlag)
```

- Vergleich mit Abschnitt 2: Bei derselben 5-kg-Waage belegt der Vollausschlag nach der Verstärkung 4095 Codes; jeder Code entspricht 5000 g / 4095 ≈ **1.2 g**, also etwa 330-mal besser als ohne Verstärkung (400 g)
- **Bandbreitenkontrolle**: Bei einer Verstärker-Bandbreitenprodukt GBW = 1 MHz beträgt die Bandbreite bei Verstärkung 330 etwa 1 MHz / 330 ≈ **3 kHz**; das Wiegesignal hat nur einige Hz, also reichlich Reserve
- **Reserve lassen**: Die 330 sind hier nur gewählt, damit es „genau Vollausschlag“ ist und leicht zu rechnen. Reale Schaltungen lassen etwa 10 % Reserve, weil der Sensor eine Nullpunktverschiebung hat (ohne Last schon einige mV Ausgang), die nach ×330 zu einigen hundert mV Offset am Nullpunkt wird – sonst schneidet es bei voller Last oben ab (siehe Denkfehler 3)

Kapitel 19 des „Analog-Elektronik zum Spielen“ kannst du Schritt für Schritt ansehen: ../网页源码/电子过山车/index.html#ch19

## 4. Quantisierung und Auflösung: Das LSB ist die „kleinste Teilung“ des ADC

> **Wozu braucht man das?** Der ADC misst die Spannung nicht kontinuierlich, sondern teilt 0–3.3 V in gleich große Abschnitte und gibt jedem einen Code; irgendetwas muss beschreiben, „wie fein die Teilung ist“.
> **Was bringt es?** Die Auflösung N teilt den Messbereich in 2^N Abschnitte, ein Abschnitt ist 1 LSB = V_ref / 2^N; je kleiner das LSB, desto kleinere Spannungsänderungen sind auflösbar. Teilt man noch durch die Verstärkung, erhält man die kleinste auflösbare Änderung auf der Sensorseite.
> **In der Praxis:** Alltag: Handy-Aufnahmen und Fieberthermometer mit einer Nachkommastelle – dahinter steckt die Wahl der Auflösung; Industrie: Angaben wie „12-Bit-/16-Bit-Auflösung“ in den Datenblättern von SPS-Analogeingabemodulen.

```
1 LSB = V_ref / 2^N
auf die Sensorseite umgerechnet = 1 LSB / Verstärkung
```

| Auflösung | Codewerte 2^N | 1 LSB (ADC-Seite) | auf Sensorseite (÷330) | 5-kg-Waage, etwa pro Code |
|---|---|---|---|---|
| 8 | 256 | 12.9 mV | 39.1 µV | 19.5 g |
| 10 | 1024 | 3.22 mV | 9.77 µV | 4.9 g |
| **12** | **4096** | **0.806 mV** | **2.44 µV** | **1.22 g** |
| 16 | 65536 | 0.0504 mV | 0.153 µV | 0.076 g |

Jede zusätzliche Auflösungsstufe halbiert die Teilung; aber – **eine feine Teilung heißt nicht, dass genau gemessen wird**. Der Sensor hat eigenes Rauschen, die Referenzspannung driftet; so hoch die Auflösung auch ist, die untersten Bits zeichnen nur Rauschen auf (siehe Abschnitt 7 und Denkfehler 1).

Kapitel 19 des „Analog-Elektronik zum Spielen“ kannst du Schritt für Schritt ansehen: ../网页源码/电子过山车/index.html#ch19

## 5. 50-Hz-Störungen herausfiltern

> **Wozu braucht man das?** Das Netz induziert in die Sensorleitungen eine 50-Hz-Störung von 5 mV auf der Sensorseite, also die Hälfte des 10-mV-Vollausschlags; nach der Verstärkung um 330 ist das eine 1.65-V-„Welle“ bei nur 3.3 V Vollausschlag – das Signal wird überdeckt und kann sogar abgeschnitten werden.
> **Was bringt es?** Das Wiegesignal ändert sich langsam (unter einigen Hz), 50 Hz ist mehr als das Fünffache davon; der Tiefpass drückt Anteile über 10 Hz anteilig herunter und lässt nur die langsame Gewichtsänderung übrig.
> **In der Praxis:** Alltag: Die Anzeige einer Personenwaage „springt“, erst mit Filter wird sie ruhig; Industrie: Antialiasing-Filter vor dem ADC und das Beseitigen von Netzbrumm in Sensorsignalen gehören in jeder Datenerfassungskarte und jedem SPS-Analogeingang dazu.

RC-Tiefpass: f_0 = 1/(2πRC) = 1/(2π × 15.9 kΩ × 1 µF) ≈ **10 Hz**.

**Erste Ordnung** (Formel aus 7.2): |A| = 1/√(1 + (f/f_0)²)

```
f = 50 Hz, f/f_0 = 5: |A| = 1/√(1 + 25) = 0.196 (−14.1 dB)
5 mV × 0.196 = 0.98 mV (Sensorseite)
Verstärkerausgang: 5 mV × 330 = 1.65 V → nach erster Ordnung 0.32 V (umgerechnet etwa 400 Codes Schwankung)
```

**Butterworth zweiter Ordnung** (Sallen-Key aus 7.2, f_0 ebenfalls 10 Hz): |A| = 1/√(1 + (f/f_0)⁴)

```
|A| = 1/√(1 + 625) = 0.040 (−28.0 dB)
5 mV × 0.040 = 0.20 mV; am Ausgang 66 mV (umgerechnet etwa 82 Codes)
```

**Fazit**: Ein Tiefpass erster Ordnung drückt die 50-Hz-Störung nur auf etwa 1/5, es bleiben 0.98 mV (fast 10 % des Vollausschlags) – **nicht genug**; zweite Ordnung drückt auf etwa 1/25, es bleiben etwa 2 %, und den Rest der Schwankung muss anschließend die **digitale Mittelung** glätten. Reale Wägeinstrumente kombinieren meist „analog zweite oder höhere Ordnung + digitale Filterung“.

**Der Preis – langsamere Reaktion**: Die Zeitkonstante des RC-Glieds ist τ = RC = 15.9 kΩ × 1 µF = 15.9 ms; nach dem Auflegen eines Gewichts dauert es, bis der Ausgang auf 1 LSB genau eingeschwungen ist: τ × ln 4096 ≈ 8.3τ ≈ **0.13 s**. Je stärker gefiltert wird, desto langsamer wird die Anzeige stabil – einer der Gründe, warum die „Stabil“-Leuchte an einer Wägeanzeige einen Moment braucht.

> Warum f_0 = 10 Hz und nicht 1 Hz? 1 Hz dämpft 50 Hz stärker, aber die Einschwingzeit wird 1.3 s, was für den Nutzer unzumutbar ist. Filtern ist immer ein Kompromiss zwischen „sauber“ und „schnell“.

Kapitel 19 des „Analog-Elektronik zum Spielen“ kannst du Schritt für Schritt ansehen: ../网页源码/电子过山车/index.html#ch19

## 6. Abtastung und Antialiasing: Warum aus 900 Hz 100 Hz werden

> **Wozu braucht man das?** Der ADC sieht sich das Signal nicht kontinuierlich an, sondern „fotografiert“ es in gleichmäßigen Abständen (Abtastung). Fotografiert man zu langsam, ist es wie bei einem schnell rotierenden Rad, das langsam rückwärts zu laufen scheint – schnelle Änderungen werden für langsame gehalten.
> **Was bringt es?** Die Abtastrate f_s kann höchstens die Frequenz f_s/2 (Nyquist-Frequenz) originalgetreu wiedergeben; Anteile darüber verschwinden nicht, sondern **falten sich** in niedrige Frequenzen und werden zu scheinbar langsamen Signalen, die sich danach nicht mehr trennen lassen. Deshalb müssen analoge Tiefpässe sie **vor** der Abtastung entfernen; ein solcher Filter heißt Antialiasing-Filter.
> **In der Praxis:** Alltag: vor dem ADC von Aufnahmegeräten und Digital-Audio-Geräten; Industrie: Antialiasing-Tiefpässe vor dem ADC von Datenerfassungskarten und SPS-Analogeingabemodulen, Schwingungsmessgeräte.

**Abtastrate f_s = 1 kHz**, Nyquist-Frequenz f_s/2 = 500 Hz. Ein 900-Hz-Signal (über 500 Hz) wird abgetastet:

```
Aliasing-Frequenz = | 900 − 1000 | = 100 Hz
(Faltungsregel: |f − k·f_s|, k so wählen, dass das Ergebnis zwischen 0 und f_s/2 liegt)
```

Zur Kontrolle: sin(2π × 900 × n/1000) = −sin(2π × 100 × n/1000), also ist der Wert an **jedem** Abtastpunkt **identisch** (nur mit umgekehrtem Vorzeichen); der ADC sieht daher ein 100-Hz-Signal, und die Digitaltechnik kann nicht mehr unterscheiden, dass es ursprünglich 900 Hz waren.

**Wie stark muss das Antialiasing sein?** Angenommen, die 900-Hz-Störung hat 5 mV (Sensorseite) und soll unter 1 LSB (2.44 µV auf der Sensorseite) gedrückt werden:

```
Erste Ordnung (f_0 = 10 Hz, bei 900 Hz ist f/f_0 = 90): |A| = 1/√(1 + 90²) = 0.0111 (−39 dB)
  → 5 mV × 0.0111 = 55.6 µV ≈ 23 LSB    ✗ noch sichtbar
Zweite Ordnung: |A| = 1/√(1 + 90⁴) = 1.23×10⁻⁴ (−78 dB)
  → 5 mV × 1.23×10⁻⁴ = 0.62 µV ≈ 0.25 LSB  ✓ unter 1 LSB
```

Hier liegt die Grenzfrequenz von 10 Hz weit unter 900 Hz, deshalb genügt die zweite Ordnung; rückt die Grenzfrequenz näher an f_s/2, ist ein steiler Filter schwer zu bauen, und man muss die **Abtastrate erhöhen** (Oversampling) und digital filtern – auch im Abschnitt „Ingenieurblick“ von 7.2 erwähnt.

Kapitel 19 des „Analog-Elektronik zum Spielen“ kannst du Schritt für Schritt ansehen: ../网页源码/电子过山车/index.html#ch19

## 7. Referenzspannung: Das „Lineal“ des ADC dehnt sich selbst

> **Wozu braucht man das?** Der Codewert des ADC ist Eingangsspannung / V_ref × 2^N; gemessen wird also das **Verhältnis** des Eingangs zur Referenz. Die Referenz ist das Lineal – dehnt sich das Lineal, gehen alle Ablesungen mit.
> **Was bringt es?** Rechnest du aus, wie viel Codewerte eine kleine Referenzabweichung verschiebt, weißt du, wie genau (und wie temperaturstabil) die Referenz sein muss.
> **In der Praxis:** Alltag: Die Genauigkeit von Personenwaagen und Digitalmultimetern ist nach oben durch die Referenz begrenzt; Industrie: TL431-Referenzen in Netzteilmodulen, integrierte ADC-Referenzen – bei der Auswahl auf die Temperaturdrift achten.

Vollausschlag-Codewert 4096 × V_in/V_ref. Die Referenz driftet um +0.1 %:

```
Codewert = 4096 / 1.001 = 4091.9 → etwa 4.1 LSB zu klein
(1 LSB = 0.025 % des Vollausschlags, also 0.1 % Referenzdrift = etwa 4 LSB)
```

**Etwa 4 LSB** – das bedeutet: Ein 12-Bit-ADC mit einer 0.1-%-Referenz hat schon bei den untersten 2 Bit keine Glaubwürdigkeit mehr. Eine weitere Methode heißt **ratiometrische Messung**: Speisespannung der Brücke und ADC-Referenz kommen aus derselben Quelle; driftet die Speisung um 0.1 %, driftet die Referenz ebenfalls um 0.1 %, das Verhältnis bleibt gleich, der Fehler hebt sich auf. In Wägezellen-Frontends sehr verbreitet.

Kapitel 19 des „Analog-Elektronik zum Spielen“ kannst du Schritt für Schritt ansehen: ../网页源码/电子过山车/index.html#ch19

## 8. (Zusatzstoff) 4–20-mA-Stromschleife: Warum man über große Entfernungen Strom verwendet

> **Wozu braucht man das?** Liegt der Sensor im Feld mehrere zehn bis hundert Meter entfernt, hat ein Spannungssignal auf der langen Leitung zwei Probleme: Der Leitungswiderstand nimmt einen Teil der Spannung weg (die Anzeige wird kleiner), und die in die Leitung induzierten Störungen liegen direkt auf der Spannung.
> **Was bringt es?** Man macht aus dem Signal einen **Strom**: In einer Reihenschaltung ist der Strom überall gleich, egal wie groß der Leitungswiderstand ist; am Empfänger macht ein Abtastwiderstand von 250 Ω daraus wieder eine Spannung: 4 mA → 1 V, 20 mA → 5 V.
> **In der Praxis:** Alltag: kaum anzutreffen; Industrie: 4–20-mA-Signale von Sensormessumformern und SPS-Analogeingängen, lange Leitungen vom Schaltschrank zu Feldgeräten.

```
Abtastwiderstand 250 Ω: 4 mA × 250 Ω = 1 V; 20 mA × 250 Ω = 5 V
```

**Vergleich mit einem Spannungssignal auf langer Leitung**: Der gesamte Schleifenwiderstand hin und zurück sei 100 Ω, der Eingangswiderstand des Empfängers 10 kΩ, gesendet werden 3.3 V:

```
Am Empfänger = 3.3 × 10000/(10000 + 100) = 3.267 V, also 32.7 mV ≈ 40 Codes (12 Bit) zu wenig
```

In der Stromschleife dagegen fließen 20 mA durch 100 Ω Leitungswiderstand; der Spannungsabfall von 2 V ist zwar groß, aber **der Strom bleibt gleich**, der Empfänger liest weiterhin genau 20 mA; solange die Versorgungsspannung reicht (24-V-Netzteil, Schleifenwiderstand 250 + 100 = 350 Ω, 20 mA × 350 Ω = 7 V, also genug Reserve).

- **Warum 4 und nicht 0?** „Lebender Nullpunkt“: Das kleinste normale Signal ist 4 mA; liest man dagegen 0 mA, weiß man, dass die **Leitung gebrochen** ist, und nicht, dass „der Messwert zufällig 0 ist“
- Außerdem ist die Impedanz am Eingang der Stromschleife 250 Ω (niedrig); induzierte Störspannungen rufen an der niedrigen Impedanz nur einen sehr kleinen Strom hervor, die Störfestigkeit ist hoch
- Die 1–5 V am Abtastwiderstand müssen an einen 3.3-V-ADC; dafür ist ein weiterer Spannungsteiler nötig (z. B. ×0.66), der 5 V unter 3.3 V drückt

Kapitel 19 des „Analog-Elektronik zum Spielen“ kannst du Schritt für Schritt ansehen: ../网页源码/电子过山车/index.html#ch19

## 9. DAC-Grundbegriffe und R-2R-Netzwerk (kurz)

> **Wozu braucht man das?** Der ADC macht aus Spannung einen Codewert; manchmal braucht man den umgekehrten Weg – der Mikrocontroller berechnet eine Zahl und möchte die entsprechende Spannung ausgeben (Lautstärke einstellen, dem Frequenzumrichter einen Drehzahl-Sollwert geben, 4–20 mA ausgeben).
> **Was bringt es?** Ein DAC (Digital-Analog-Umsetzer) macht aus dem N-Bit-Code D eine Spannung: V_out = V_ref × D / 2^N, 1 LSB = V_ref / 2^N – dasselbe Lineal wie beim ADC.
> **In der Praxis:** Alltag: DACs in Handys und Kopfhörern, die digitales Audio wieder in Schall verwandeln; Industrie: Analogausgabemodule von SPS, analoge Drehzahl-Sollwerte für Frequenzumrichter.

**R-2R-Leiternetzwerk**: Mit nur zwei Widerstandswerten (R und 2R) wird eine Leiter aufgebaut; jedes Bit wird über einen Schalter an V_ref (Bit = 1) oder Masse (Bit = 0) gelegt:

```
 V_out ──●──[R]──●──[R]──●── ... ──●──[2R]── Masse     (am rechten Ende zusätzlich 2R nach Masse als Abschluss)
         │       │       │          │
        [2R]    [2R]    [2R]  ...  [2R]
         │       │       │          │
        MSB    nächstes  ...       LSB   (jedes 2R liegt unten an V_ref oder Masse)
```

- Sieht man von einem beliebigen Knoten nach rechts, ist der Ersatzwiderstand immer 2R; jede Stufe **halbiert** das Signal, daher trägt Bit k mit V_ref/2^k zum Ausgang bei – genau die Binärgewichte
- Vergleich mit dem invertierenden Addierer aus 7.1: Dort entstehen die Gewichte aus verschiedenen Widerständen (R, 2R, 4R, 8R …); bei vielen Bits bräuchte man ein Widerstandsverhältnis von 1:2048, was an der Genauigkeit scheitert. R-2R braucht nur **zwei Widerstandswerte**, die Abstimmung ist viel leichter – daher die weite Verbreitung
- Zahlenbeispiel (4 Bit, V_ref = 3.3 V, Code 1011 = 11): V_out = 3.3 × 11/16 = **2.27 V** (mit der Knotenspannungsgleichung geprüft, das Netzwerk liefert dasselbe Ergebnis)
- Ausgangswiderstand = R, üblicherweise folgt ein Operationsverstärker als Puffer (Spannungsfolger)

## 10. RS-485-Differenzleitung (kurz)

> **Wozu braucht man das?** Bei digitaler Kommunikation mit „einer Leitung gegen Masse“ haben lange Leitungen unterschiedliche Massepotenziale und Störungen überlagern sich; 0 und 1 werden falsch gelesen. Das ist derselbe Grund wie beim Differenzverstärker aus Lektion 3: Die Störung liegt auf beiden Leitungen gleich, **man betrachtet nur die Differenz**, und die Störung fällt heraus.
> **Was bringt es?** RS-485 überträgt ein Bitsignal auf einem verdrillten Leiterpaar A, B: Betrachtet werden Vorzeichen und Größe von A−B, nicht die Spannung gegen Masse. Häufige Spezifikationen: Der Empfänger entscheidet ab ±200 mV Differenz, der Gleichtaktbereich reicht von −7 V bis +12 V, die Reichweite beträgt bis 1200 m (bei niedrigerer Rate).
> **In der Praxis:** Alltag: DMX512 für Bühnenlichtsteuerung nutzt RS-485; Industrie: RS-485-Busse für Modbus zwischen SPS, Frequenzumrichtern und Messgeräten sind gleichtaktfeste Differenzbusse.

- **An beiden Enden je ein 120-Ω-Abschlusswiderstand**, der Reflexionen am Leitungsende aufnimmt; parallel ergeben sie 60 Ω auf dem Bus, bei 2 V Differenzausgang des Treibers fließt etwa 2/60 ≈ 33 mA
- Das verdrillte Leiterpaar sorgt dafür, dass die Störung auf A und B „gleich groß“ (gleichtaktig) ankommt; der Differenzempfänger löscht sie genau heraus
- Vergleich mit 4–20 mA: Beide dienen großer Entfernung und Störfestigkeit; die eine überträgt analog per Strom, die andere digital per Differenz

---

## 11. Beispiel (die ganze Kette einmal durchgerechnet)

> Wägezelle 2 mV/V, Speisung 5 V, Wiegebereich 5 kg; Instrumentenverstärker G = 330; 12-Bit-ADC, 0–3.3 V; aufgelegt werden 3 kg.

- Vollausschlag 10 mV, 3 kg sind 60 %: Sensorausgang = 6.0 mV
- nach der Verstärkung: 6.0 mV × 330 = **1.98 V**
- Codewert: 1.98 V / 3.3 V × 4096 = **2458** (2457.6, gerundet)
- Auflösung: 1 LSB ≈ 2.44 µV (Sensorseite) ≈ **1.22 g**
- Gäbe es hier eine 50-Hz-Störung von 5 mV und nur einen Tiefpass erster Ordnung mit 10 Hz: Rest 0.98 mV → Codewert schwankt um etwa ±400 Codes ≈ ±0.49 kg; zweite Ordnung dagegen um etwa ±82 Codes ≈ ±0.10 kg (danach digitale Mittelung)
- Driftet die Referenz um +0.1 %: etwa 2458 × 0.001 ≈ 2.5 Codes zu wenig ≈ 3 g (zu niedrig)

## 12. Ingenieurblick

- **Zuerst den Messbereich rechnen, dann die Auflösung**: Die Auflösung bestimmt, „wie fein nach dem Verstärken auf Vollausschlag noch unterschieden werden kann“; mehr ist nicht automatisch besser. Zuerst Genauigkeit und Rauschen des Sensors ansehen, dann die Auflösung wählen
- **Das Rauschen bestimmt die effektive Auflösung**: Angenommen, das Rauschen auf der Sensorseite beträgt 10 µV Spitze-Spitze und der Vollausschlag 10 mV, dann ist die effektive Auflösung etwa log₂(10 mV/10 µV) ≈ 10 Bit; ein 16-Bit-ADC zeichnet dann in den unteren 6 Bit nur Rauschen auf. Die 10 µV in diesem Beispiel sind zur Veranschaulichung angenommene Zahlen
- **Reserve bei der Verstärkung lassen**: Nullpunktverschiebung und Temperaturdrift belegen Messbereich; 90 % Vollausschlag sind stabiler als 100 %
- **Der Filter gehört vor den ADC**: Nach der Abtastung zu filtern hilft nicht mehr, denn das Aliasing ist bereits passiert
- **Wahl von Widerständen und Kondensatoren**: Für Filter C0G/NP0- oder Folienkondensatoren verwenden (gleiches gilt in 7.2); als Referenz eine eigene Referenzschaltung mit geringer Temperaturdrift einsetzen
- **Verdrahtung**: Sensorleitungen als verdrillte oder geschirmte Leitungen; Analog- und Digitalmasse getrennt führen und an einem Punkt zusammenführen, damit Digitalrauschen nicht in den ADC gelangt

## 13. Typische Denkfehler (schreib zuerst den falschen Gedanken hin und erkläre dann, warum er falsch ist)

1. **Falscher Gedanke: „Je höher die ADC-Auflösung, desto höher die Genauigkeit.“**
   Falsch. Die Auflösung bestimmt nur, „wie fein die Teilung gezeichnet ist“, nicht „wie genau das Lineal ist“. Die Genauigkeit wird außerdem begrenzt durch **Rauschen** (die untersten Bits springen wild), **Drift der Referenzspannung** und **Offset des Verstärkers**. In Abschnitt 7 wurde gerechnet: 0.1 % Referenzdrift ≈ 4 LSB; bei einem 12-Bit-ADC sind die untersten 2 Bit schon unglaubwürdig; bei 16 Bit sind mit einer solchen Referenz die untersten 6 Bit wertlos.
   *Kurzfrage*: Bei einem 12-Bit-ADC und einer Referenz-Temperaturdrift von 0.05 %: Um wie viele LSB verschiebt sich der Vollausschlag-Codewert?
   (Im Schritt „Referenzspannung“ von Analog-Elektronik zum Spielen, Kapitel 19: zuerst raten, wie viele Codes 0.1 % Referenzdrift verschieben, dann etwa 4 LSB ansehen.)

2. **Falscher Gedanke: „Die Abtastrate muss nur hoch genug sein, ein Filter vor dem ADC ist nicht nötig.“** (oder „so viel wie nötig reicht“)
   Falsch. Wie hoch die Abtastrate auch ist, es gibt immer höherfrequente Anteile (Störungen, Schaltrauschen) über f_s/2, die sich in niedrige Frequenzen falten und danach nicht mehr zu unterscheiden sind. Das Antialiasing-Filter muss **vor** der Abtastung mit einer analogen Schaltung realisiert werden. In Abschnitt 6 wurde gerechnet: 900 Hz, mit 1 kHz abgetastet, wird zu 100 Hz; ohne Filter sieht der ADC ein 100-Hz-Signal, das gar nicht existiert.
   *Kurzfrage*: Bei f_s = 1 kHz: Welche der folgenden Eingangsfrequenzen falten sich auf 100 Hz: 100 Hz, 400 Hz, 900 Hz, 1100 Hz?
   (Im Schritt „Antialiasing“ von Analog-Elektronik zum Spielen, Kapitel 19: zuerst raten, welche Frequenz ein 900-Hz-Signal nach der Abtastung hat, dann ansehen, wie es auf 100 Hz gefaltet wird.)

3. **Falscher Gedanke: „Je größer die Verstärkung, desto besser; je größer das Signal, desto leichter abzulesen.“**
   Falsch. Der Messbereich des ADC ist begrenzt: Ein Vollausschlag von 10 mV ergibt bei 330-facher Verstärkung genau 3.3 V, bei 400-facher Verstärkung 4 V; der Teil über 3.3 V wird einfach **abgeschnitten** (der Codewert bleibt bei 4095), und dieses Signalstück ist verloren. Auch die Nullpunktverschiebung des Sensors belegt Messbereich. Die Verstärkung muss so gewählt werden, dass „größtes Signal plus Reserve gerade nicht darüber hinausgeht“.
   *Kurzfrage*: Vollausschlag 10 mV, Nullpunktverschiebung maximal ±1 mV, ADC-Messbereich 3.3 V: Welche maximale Verstärkung ist möglich, ohne dass oben abgeschnitten wird?

## Halbfertiges Beispiel (die ersten zwei Schritte sind gegeben, ergänze die letzten zwei selbst; die Lösung steht unter „Lösungen zum Ergänzungsteil“)

> Wägezelle: Empfindlichkeit 3 mV/V, Speisung 5 V; ADC 12 Bit, 0–3.3 V; Instrumentenverstärker mit G = 1 + 50 kΩ/R_G.

1. Vollausschlag am Ausgang = 3 mV/V × 5 V = **15 mV**; 3.3 V / 15 mV = 220, maximale Verstärkung 220 (genau Vollausschlag)
2. Verstärkung 200 gewählt (mit Reserve): R_G = 50 kΩ/(200 − 1) = **251 Ω**; Vollausschlag nach der Verstärkung 15 mV × 200 = **3.0 V**
3. Wie groß ist der Vollausschlag-Codewert? Wie viel µV auf der Sensorseite ist 1 LSB?
4. Gäbe es auf der Sensorseite eine 50-Hz-Störung von 5 mV und einen Tiefpass erster Ordnung mit 10 Hz: Wie viel mV bleiben (Sensorseite)? Welcher Prozentsatz des Vollausschlags ist das?

---

## Aufgaben (Lösungen unter „Lösungen zum Ergänzungsteil“)

**19-1**　Sensorempfindlichkeit 3 mV/V, Speisung 5 V; ADC 16 Bit, 0–5 V.
(a) Vollausschlag am Ausgang und maximale Verstärkung ohne Abschneiden; (b) Verstärkung 300 gewählt: R_G = ? Wie viel V nach der Verstärkung bei Vollausschlag? (c) 1 LSB und das auf die Sensorseite umgerechnete LSB; (d) Der Sensor hat +1 mV Nullpunktverschiebung: Wie groß ist der Codewert am Nullpunkt nach der Verstärkung?

**19-2**　Abtastrate 2 kHz; eine Störung von 1.7 kHz und 10 mV (Sensorseite) dringt ein.
(a) Als welche Frequenz erscheint sie nach der Abtastung? (b) Vor dem ADC liegt ein RC-Tiefpass erster Ordnung mit f_0 = 20 Hz: Um welchen Faktor wird sie gedämpft, wie viel µV bleiben? (c) Ziel ist, unter 2.44 µV zu bleiben (1 LSB auf der Sensorseite bei 12 Bit, 3.3 V, Verstärkung 330): Reicht erste Ordnung? Und Butterworth zweiter Ordnung (f_0 = 20 Hz)?

**19-3**　4–20-mA-Stromschleife, Abtastwiderstand 250 Ω; 12-Bit-ADC, V_ref = 5 V.
(a) Welche Spannung und welchen Codewert ergeben 4 mA und 20 mA? (b) Gemessen werden 2.5 V: Wie viel mA sind das, welcher Prozentsatz des Bereichs? (c) Gemessen werden 0 V: Was bedeutet das? (d) V_ref driftet um +0.1 %: Um wie viele LSB verschiebt sich der Codewert bei 20 mA?

**19-4**　(DAC, RS-485) (a) 8-Bit-R-2R-DAC, V_ref = 5 V: Wie groß ist 1 LSB? Welche Spannungen liegen bei Code 128 und Code 200 an? (b) Ein RS-485-Treiber hat 2 V Differenzausgang; am Leitungsende bleiben nur 0.3 V Differenz, überlagert von +3 V Gleichtaktstörung. Kann der Empfänger zuverlässig entscheiden (Schwelle ±200 mV, Gleichtaktbereich −7 bis +12 V)?

---

## Lösungen zum Rückblick

1. R_G = 50 kΩ/(100 − 1) = **505 Ω** (E96-Normwert 499 Ω, tatsächlich G = 1 + 50000/499 = 101.2, ≈ 101). In der Verstärkungsformel gibt es nur einen externen Widerstand R_G: Die Rückkopplungswiderstände des Vorstufen-Operationsverstärkers und die Widerstände des nachfolgenden Differenzverstärkers sind im Chip untergebracht (und aufeinander abgeglichen), deshalb ändert nur R_G die Verstärkung.
2. f_0 = 1/(2π × 16 kΩ × 1 µF) ≈ **9.95 Hz ≈ 10 Hz**; bei f = 5f_0 ist |A| = 1/√(1 + 25) = **0.196**.
3. 1 MHz/100 = **10 kHz**.
