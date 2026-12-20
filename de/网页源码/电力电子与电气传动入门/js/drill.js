/* 练习：每章现有例题后面接两块（硬核）和一块（软核）。
   A = 渐隐样例：前面的步骤写好，最后几步留空让读者填数，输入后自动核对（相对误差 1.5 % 以内算对）；
   B = 换数字的独立题；软核 = "水路算账"，只用比例和加减。
   空格写法：[[答案|单位]]。数字都已按页面上的公式手算核对。 */
(function () {
  const sub = s => s.replace(/_\{([^}]*)\}/g, '<sub>$1</sub>');
  const blank = s => s.replace(/\[\[([-\d.]+)\|([^\]]*)\]\]/g, (m, a, u) => `<input class="fill" inputmode="decimal" size="6" data-a="${a}" aria-label="Zahl eingeben"> ${u}`);
  const fmt = s => blank(sub(s));
  const D = {
    lab: {
      a: { stem: 'Zwischenkreis U_{d} = 240 V, Tastgrad der H-Brücke D = 0.85; Motor R_{A} = 1 Ω, kΦ = 1.4 V·s, stationärer Strom I = 10 A. Gesucht ist die Drehzahl.',
        steps: ['Mittlere Spannung ū = (2D − 1)·U_{d} = 0.7 × 240 = [[168|V]]', 'Induzierte Gegenspannung E = ū − R_{A}·I = 168 − 10 = [[158|V]]', 'ω = E / kΦ = [[112.9|rad/s]]', 'n = ω·60/(2π) = [[1078|r/min]]'],
        sol: 'Drehmoment M = kΦ·I = 14 N·m. Drehzahl und Drehmoment sind positiv: Quadrant I (Vorwärtsbetrieb als Motor).' },
      b: { stem: 'U_{d} = 240 V, D = 0.7; der Motor dreht bisher mit n = 1000 r/min vorwärts (kΦ = 1.4 V·s, R_{A} = 1 Ω). Die H-Brücke senkt den Tastgrad plötzlich auf 0.7. Gesucht sind Strom und Drehmoment in diesem Augenblick sowie das Quadrat.',
        steps: ['ū = (2D − 1)·U_{d} = 0.4 × 240 = 96 V; E = 1.4 × 104.7 = 146.6 V', 'I = (ū − E)/R_{A} = [[-50.6|A]]', 'M = kΦ·I = [[-70.8|N·m]]'],
        sol: 'Positive Drehzahl, negatives Drehmoment: Quadrant II (Bremsen bei Vorwärtsdrehung). Der Motor wird zum Generator und speist Energie in den Zwischenkreis zurück. Die 50 A sind so groß, weil R_{A} nur 1 Ω beträgt; ein realer Umrichter würde den Strom begrenzen. Genau deshalb steigt die Zwischenkreisspannung an und braucht man einen Bremswiderstand.' },
      s: { stem: 'Der Wasserturm hat einen Druck von 240. Das Ventil lässt das Wasser 85 % der Zeit nach rechts und 15 % nach links strömen. Wie groß ist der mittlere Druck nach rechts? Nimm nun an, das Wasserrad „drücke“ mit 146 dagegen; vergleiche.',
        steps: ['Nettodruck = (Anteil rechts − Anteil links) × 240 = (0.85 − 0.15) × 240 = [[168|]]'], sol: 'Sinkt der Anteil nach rechts auf 70 %, ergibt sich der Nettodruck (0.7 − 0.3) × 240 = 96. Der Gegendruck des Wasserrads beträgt 146 und ist größer als 96: Das Wasser wird zurück in den Turm gedrückt, das Wasserrad bremst (Bremsbetrieb).' }
    },
    ch0: {
      a: { stem: 'Ein 24-V-Rechteck liegt an einem 4-Ω-Widerstand; der Einschaltanteil einer Periode ist D = 0.25. Gesucht sind Mittelwert, Effektivwert und Verlustleistung (Erwärmung).',
        steps: ['Mittelwert = D·24 = [[6|V]]', 'Effektivwert = 24·√D = [[12|V]]', 'Verlustleistung P = U_{rms}² / R = [[36|W]]', 'Bei falscher Verwendung des Mittelwerts: P\' = 6² / 4 = [[9|W]]'], sol: 'Für die Erwärmung ist der Effektivwert maßgeblich, nicht der Mittelwert. Wer den Mittelwert nimmt, unterschätzt die Leistung auf ein Viertel.' },
      b: { stem: 'Ein Drehstromnetz mit 400 V verketteter Spannung: Gesucht sind Effektivwert und Spitzenwert der Strangspannung.',
        steps: ['Strangspannung Effektivwert = 400/√3 = [[231|V]]', 'Spitzenwert = Effektivwert × √2 = [[327|V]]'], sol: 'Verkettete Spannung = √3 × Strangspannung. Im 230-V-„Drehstrom-Vierleiter“-Netz beträgt die verkettete Spannung 400 V.' },
      s: { stem: 'Die Pumpe liefert den Druck 24. Das Ventil ist von 4 Sekunden nur 1 Sekunde offen. Wie groß ist der mittlere Druck? Und die „Schlagkraft“ (Effektivwert)?',
        steps: ['Mittlerer Druck = 24 × 1/4 = [[6|]]', 'Schlagkraft = 24 × √(1/4) = [[12|]]'], sol: 'Die Schlagkraft ist kein Mittelwert: Wenn das Wasser auf einmal heranschießt, wird die Kraft erst quadriert und dann gemittelt. Für die Erwärmung zählt also die Schlagkraft (12), nicht der Mittelwert (6).' }
    },
    ch1: {
      a: { stem: 'Ein MOSFET: U = 300 V, I = 10 A, D = 0.6, f_{s} = 20 kHz, R_{DS(on)} = 40 mΩ; beim Einschalten dauern Stromanstieg und Spannungsabfall zusammen 120 ns, beim Ausschalten ebenso; R_{th(j−a)} = 2 K/W, Umgebung 40 °C.',
        steps: ['I_{rms}² = D·I² = 60 A², P_{cond} = 0.04 × 60 = [[2.4|W]]', 'E_{on} = ½ × 300 × 10 × 120 ns = [[0.18|mJ]], E_{off} ebenso', 'P_{sw} = 0.36 mJ × 20 kHz = [[7.2|W]]', 'T_{j} = 40 + (2.4 + 7.2) × 2 = [[59.2|°C]]'], sol: 'Die Schaltverluste sind dreimal so groß wie die Durchlassverluste; die Schaltfrequenz ist die wesentliche Grenze dieses Bauteils.' },
      b: { stem: 'Derselbe MOSFET, nun mit 100 kHz Schaltfrequenz, sonst unverändert (Durchlassverluste weiterhin 2.4 W). Gesucht sind Schaltverluste und Sperrschichttemperatur; reicht die Obergrenze von 150 °C?',
        steps: ['P_{sw} = 0.36 mJ × 100 kHz = [[36|W]]', 'T_{j} = 40 + (2.4 + 36) × 2 = [[116.8|°C]]'], sol: '116.8 °C liegt noch unter 150 °C, aber der Abstand beträgt nur noch 33 K. Bei weiter steigender Frequenz treiben die Schaltverluste die Sperrschichttemperatur über die Grenze; also entweder die Schaltfrequenz senken oder schnellere Bauteile einsetzen (SiC, GaN).' },
      s: { stem: 'Ein Ventil schaltet 20000-mal pro Sekunde und erwärmt sich bei jedem Schaltvorgang ein wenig. Wie viel Mal stärker wird die Erwärmung, wenn es 100000-mal pro Sekunde schaltet?',
        steps: ['Faktor = 100000 / 20000 = [[5|]]'], sol: 'Die Erwärmung ist proportional zur Schaltzahl: Je häufiger geschaltet wird, desto heißer das Ventil.' }
    },
    ch2: {
      a: { stem: 'B6C-Vollbrücke, U_{L} = 400 V, α = 45°, Gleichstrom I_{d} = 20 A (große Induktivität, Strom konstant).',
        steps: ['U_{d} = 1.35·U_{L}·cos α = 540 × 0.7071 = [[381.8|V]]', 'P = U_{d}·I_{d} = [[7.64|kW]]', 'Netzseitiger Verschiebungsfaktor cos φ ≈ cos α = [[0.707|]]'], sol: 'Je größer α, desto niedriger die Ausgangsspannung und desto mehr Blindleistung nimmt das Netz auf (φ = α).' },
      b: { stem: 'Dieselbe B6C (U_{L} = 400 V), gewünscht ist U_{d} = 300 V. Wie muss α eingestellt werden? Wie groß ist dann der Verschiebungsfaktor?',
        steps: ['cos α = 300 / 540 = 0.5556, also α = [[56.3|°]]', 'Verschiebungsfaktor cos φ = [[0.556|]]'], sol: 'Die Ausgangsspannung sinkt von 540 V auf 300 V, und der Verschiebungsfaktor fällt auf 0.556: Das Netz muss fast doppelt so viel Blindstrom liefern. Deshalb ist der Leistungsfaktor thyristorgesteuerter Antriebe bei niedriger Drehzahl so schlecht.' },
      s: { stem: 'Der Torwächter öffnet 60° später (ein Takt sind 360°). Wie viel Prozent des Drucks ohne Verzögerung bleibt als mittlere Druckdifferenz? Und bei 90° Verspätung?',
        steps: ['60° später: cos 60° = [[50|%]]'], sol: 'Bei 90° Verspätung ist cos 90° = 0, die mittlere Druckdifferenz ist null; noch später wird sie negativ und das Wasser wird ins Netz zurückgedrückt.' }
    },
    ch3: {
      a: { stem: 'Tiefsetzsteller: U_{e} = 48 V, D = 0.375, L = 100 µH, f_{s} = 20 kHz.',
        steps: ['U_{a} = D·U_{e} = [[18|V]]', 'ΔI_{L} = U_{a}(1 − D)/(L·f_{s}) = 18 × 0.625 / 2 = [[5.625|A]]', 'Der mittlere Induktivitätsstrom muss größer als ΔI_{L}/2 = [[2.81|A]] sein, damit die Leitung lückfrei bleibt'], sol: 'Ist der Laststrom kleiner als dieser Wert, fällt der Induktivitätsstrom auf null, der Betrieb wird lückend, und die Ausgangsspannung steigt an.' },
      b: { stem: 'Hochsetzsteller: U_{e} = 12 V, gewünscht ist U_{a} = 36 V. L = 50 µH, f_{s} = 50 kHz. Gesucht sind Tastgrad und Welligkeit des Induktivitätsstroms.',
        steps: ['U_{a} = U_{e}/(1 − D), D = 1 − 12/36 = [[0.667|]]', 'ΔI_{L} = U_{e}·D/(L·f_{s}) = 12 × 0.667 / 2.5 = [[3.2|A]]'], sol: 'Je größer das Hochsetzverhältnis, desto größer der Tastgrad, desto länger der Transistor leitet und desto größer die Welligkeit.' },
      s: { stem: 'Der Wasserturm hat 48, das Ventil ist 3/8 der Zeit offen. Welcher Druck herrscht im Behälter? Umgekehrt: Mit einem Turm von 12 soll der Behälter auf 36 gehoben werden (Hochsetzen). Wie lange muss das Ventil geöffnet sein?',
        steps: ['Tiefsetzen: 48 × 3/8 = [[18|]]', 'Hochsetzen: Einschaltanteil 1 − 12/36 = [[66.7|%]]'], sol: 'Tiefsetzen: Je seltener geöffnet wird, desto niedriger der Druck. Hochsetzen: Um auf das Dreifache zu kommen, muss das Ventil zwei Drittel der Zeit offen sein.' }
    },
    ch4: {
      a: { stem: 'Dreiphasen-Wechselrichter, U_{d} = 560 V, Sinus-Dreieck-Modulation, Modulationsgrad m = 0.9.',
        steps: ['Spitzenwert der Grundschwingung der Strangspannung = m·U_{d}/2 = [[252|V]]', 'Effektivwert der verketteten Spannung = 0.612·m·U_{d} = [[308.5|V]]'], sol: 'm = 1 ist die lineare Grenze der Sinus-PWM; der Effektivwert der verketteten Spannung ist dann 0.612 × 560 = 342.7 V.' },
      b: { stem: 'Der Motor braucht eine Grundschwingung von 400 V (Effektivwert der verketteten Spannung). Wie hoch muss der Zwischenkreis mindestens sein – einmal mit Sinus-PWM (m höchstens 1), einmal mit Raumzeigermodulation (m höchstens 1.1547)?',
        steps: ['Sinus-PWM: U_{d} = 400 / (0.612 × 1) = [[653.6|V]]', 'Raumzeigermodulation: U_{d} = 400 / (0.612 × 1.1547) = [[566|V]]'], sol: 'Die Raumzeigermodulation spart etwa 13 % der Zwischenkreisspannung; die Spannungsfestigkeit der Bauteile und die Kapazität dürfen deshalb kleiner ausfallen.' },
      s: { stem: 'Gewünscht ist eine Farbe der „Tiefe 400“. Das einfache Verfahren druckt höchstens bis zum 0.612-Fachen des Turms, das kluge bis zum 0.612 × 1.1547-Fachen. Wie hoch muss der Turm mindestens sein?',
        steps: ['Einfaches Verfahren: Turm = 400 / 0.612 = [[654|]]', 'Kluges Verfahren: Turm = 400 / (0.612 × 1.1547) = [[566|]]'], sol: 'Das kluge Verfahren spart etwa 13 % Turmhöhe – das sind die 15 %, die es zusätzlich herausholt.' }
    },
    ch5: {
      a: { stem: 'Eine Welle: J = 0.8 kg·m², Motormoment 24 N·m, Lastmoment 4 N·m (beide konstant).',
        steps: ['Beschleunigungsmoment M_{M} − M_{L} = [[20|N·m]]', 'dω/dt = 20 / 0.8 = [[25|rad/s²]]', 'Beschleunigen auf 3000 r/min (314.2 rad/s) dauert [[12.57|s]]'], sol: 'Die Momentendifferenz ist konstant, die Drehzahl steigt also linear an.' },
      b: { stem: 'Die Last ist über ein Getriebe mit i = 5 (Wirkungsgrad 0.95) am Motor. Lastseitiges Moment 100 N·m, Lastträgheitsmoment 2 kg·m². Welche Werte ergeben sich umgerechnet auf die Motorwelle?',
        steps: ['Umgerechnetes Moment = 100 / (5 × 0.95) = [[21.05|N·m]]', 'Umgerechnetes Trägheitsmoment = 2 / 5² = [[0.08|kg·m²]]'], sol: 'Das Moment wird durch i geteilt, das Trägheitsmoment durch i². Das Getriebe lässt die Last also „leicht“ und kraftsparend erscheinen – deshalb braucht man bei großer Lastträgheit eine große Übersetzung.' },
      s: { stem: 'Kurbel drehen: Die Handkraft übersteigt das Gewicht des Eimers um 20, die Gesamtträgheit der Winde beträgt 0.8. Wie viel Beschleunigung pro Sekunde ist möglich? Wie viele Sekunden dauert es bis 314?',
        steps: ['Beschleunigung pro Sekunde = 20 / 0.8 = [[25|]]', 'Zeit = 314.2 / 25 = [[12.57|s]]'], sol: 'Die überschüssige Kraft bestimmt, wie schnell beschleunigt wird; ein Rad mit großer Trägheit braucht länger.' }
    },
    ch6: {
      a: { stem: 'Fremderregter Gleichstrommotor: U = 220 V, R_{A} = 1 Ω, kΦ = 1.4 V·s, Lastmoment M_{L} = 20 N·m.',
        steps: ['I = M_{L} / kΦ = [[14.29|A]]', 'E = U − R_{A}·I = [[205.7|V]]', 'n = E/kΦ·60/(2π) = [[1403|r/min]]'], sol: 'Leerlaufdrehzahl n_{0} = 220/1.4·60/(2π) = 1501 r/min; unter Last fällt sie um etwa 98 r/min.' },
      b: { stem: 'Derselbe Motor, der Fluss wird auf 0.8 Φ_{N} geschwächt (Feldschwächung), kΦ = 1.12 V·s, die Last bleibt 10 N·m. Gesucht sind Strom und Drehzahl.',
        steps: ['I = 10 / 1.12 = [[8.93|A]]', 'n = (220 − 8.93)/1.12 · 60/(2π) = [[1800|r/min]]'], sol: 'Der Fluss sinkt, die Drehzahl steigt (1800 r/min), aber für dasselbe Lastmoment braucht man mehr Strom (8.93 A statt 7.14 A).' },
      s: { stem: 'Die Batterie hat 220, im Leerlauf beträgt die Geschwindigkeit 1501. Bei Last 20 bleiben von der Batteriespannung noch 205.7 (der Rest wird vom „Widerstand“ verbraucht). Welche Geschwindigkeit ergibt sich im Verhältnis?',
        steps: ['Geschwindigkeit = 1501 × 205.7 / 220 = [[1403|]]'], sol: 'Die Geschwindigkeit ist proportional zur „tatsächlich antreibenden Spannung“. Je größer die Last, desto mehr verbraucht der Widerstand und desto stärker fällt die Geschwindigkeit.' }
    },
    ch7: {
      a: { stem: 'Ein Drehzahlregler nur mit P-Anteil, die Schleifenverstärkung beträgt K_{p}·K = 19, Sollwert 1500 r/min (die Strecke wird als konstante Verstärkung angenähert).',
        steps: ['Bleibende Regelabweichung = 1/(1 + 19) = [[5|%]]', 'Tatsächliche Drehzahl = 1500 × (1 − 0.05) = [[1425|r/min]]'], sol: 'Ein P-Regler behält immer eine kleine Abweichung – deshalb kommt ein Integralanteil (I) dazu.' },
      b: { stem: 'Der Stromregler ist nach dem Betragsoptimum eingestellt, das Überschwingen beträgt etwa 4.3 %. Bei einem Sprung auf 30 A: Wie hoch schießt der Strom? Und wie groß ist die bleibende Regelabweichung des Drehzahlreglers, wenn man die P-Verstärkung verdoppelt (K_{p}·K = 38)?',
        steps: ['Maximaler Strom = 30 × 1.043 = [[31.3|A]]', 'Bleibende Regelabweichung = 1/(1 + 38) = [[2.56|%]]'], sol: 'Doppelte Verstärkung halbiert die Abweichung etwa, aber sie wird nie null; wer sie beseitigen will, braucht ein Integral.' },
      s: { stem: 'Nur „so viel treten, wie die Geschwindigkeit fehlt“: Die Trittkraft ist 19-mal die Abweichung. Wie viel Prozent der Zielgeschwindigkeit fehlen am Ende? Und bei 38-facher Kraft?',
        steps: ['19-fach: 1/(1 + 19) = [[5|%]]', '38-fach: 1/(1 + 38) = [[2.6|%]]'], sol: 'So kräftig du auch trittst, ein kleiner Rest bleibt immer. Um den letzten Rest auszugleichen, brauchst du ein „immer kräftigeres Treten“ – das Integral.' }
    },
    ch8: {
      a: { stem: 'Netz 50 Hz, Motor mit drei Polpaaren (p = 3): Wie groß ist die synchrone Drehzahl?',
        steps: ['n_{s} = 60·f / p = [[1000|r/min]]'], sol: 'Je mehr Polpaare, desto langsamer dreht das Feld. p = 1, 2, 3, 4 entsprechen 3000, 1500, 1000, 750 r/min.' },
      b: { stem: '(a) Ein Frequenzumrichter liefert 35 Hz, p = 2: Wie groß ist die synchrone Drehzahl? (b) Für 600 r/min (p = 2): Welche Frequenz ist einzustellen? (c) Dreiphasige Ströme i_{a} = 0, i_{b} = 8.66 A, i_{c} = −8.66 A: Gesucht sind i_{α} und i_{β} der Clarke-Transformation (i_{β} = (i_{a} + 2i_{b})/√3).',
        steps: ['(a) n_{s} = 60 × 35 / 2 = [[1050|r/min]]', '(b) f = n_{s}·p / 60 = [[20|Hz]]', '(c) i_{α} = i_{a} = [[0|A]]', '(c) i_{β} = (0 + 2 × 8.66)/1.732 = [[10|A]]'], sol: 'Die dreiphasigen Ströme 0, 8.66, −8.66 haben die Amplitude 10 A; i_{β} ist also gleich dieser Amplitude: Der resultierende Vektor liegt auf der β-Achse.' },
      s: { stem: 'Läuft nur eine Welle im Stadion, kommt der Wellenkopf 50-mal pro Sekunde an einem Sitz vorbei und umrundet das Stadion 3000-mal pro Minute. Wie viele Runden pro Minute sind es bei zwei und bei drei Wellen gleichzeitig?',
        steps: ['2 Wellen: 3000 / 2 = [[1500|Runden]]', '3 Wellen: 3000 / 3 = [[1000|Runden]]'], sol: 'Je mehr Wellen, desto weniger Strecke muss jede einzelne zurücklegen – sie erscheint langsamer.' }
    },
    ch9: {
      a: { stem: 'Vierpolige Asynchronmaschine an 50 Hz, mechanische Ausgangsleistung 10 kW, Drehzahl 1440 r/min.',
        steps: ['s = (1500 − 1440)/1500 = [[4|%]]', 'P_{δ} = P_{mech}/(1 − s) = [[10.42|kW]]', 'P_{Cu2} = s·P_{δ} = [[0.417|kW]]'], sol: 'Die Läufer-Kupferverluste betragen das s-Fache der Luftspaltleistung; bei nur 4 % Schlupf sind die Verluste klein.' },
      b: { stem: 'Sechspolige Asynchronmaschine an 50 Hz, Drehzahl 960 r/min, Drehmoment 100 N·m. Gesucht sind synchrone Drehzahl, Schlupf, Luftspaltleistung und Läufer-Kupferverluste.',
        steps: ['n_{s} = 60 × 50 / 3 = [[1000|r/min]]', 's = [[4|%]]', 'P_{δ} = M·ω_{s} = 100 × 104.72 = [[10.47|kW]]', 'P_{Cu2} = s·P_{δ} = [[0.419|kW]]'], sol: 'Mechanische Leistung = (1 − s)·P_{δ} = 10.05 kW, das entspricht M·ω = 100 × 100.5 W – beide Rechenwege stimmen überein.' },
      s: { stem: 'Der Wind gibt dem Segel insgesamt 10.42 Anteile Kraft, das Boot ist 4 % langsamer als der Wind. Wie viele Anteile gehen als Wärme am Segel verloren? Wie viele treiben das Boot voran?',
        steps: ['Wärme = 10.42 × 4 % = [[0.417|Anteile]]', 'Antrieb = 10.42 − 0.417 = [[10|Anteile]]'], sol: 'Je langsamer das Boot gegenüber dem Wind, desto größer der Anteil, der zu Wärme wird. Bei 50 % Rückstand wird die Hälfte der Kraft zu Wärme.' }
    },
    ch10: {
      a: { stem: 'Permanenterregte Synchronmaschine: U_{dc} = 300 V, ψ_{PM} = 0.1 V·s, p = 4. Ohne Widerstands- und Induktivitätsspannungsabfall: Gesucht ist die Eckdrehzahl.',
        steps: ['U_{max} = U_{dc}/√3 = [[173.2|V]]', 'ω_{el} = U_{max}/ψ_{PM} = [[1732|rad/s]]', 'n_{base} = ω_{el}/p · 60/(2π) = [[4135|r/min]]'], sol: 'Über der Eckdrehzahl übersteigt die induzierte Gegenspannung die Spannung, die der Wechselrichter liefern kann; dann hilft negatives i_{d} bei der Feldschwächung.' },
      b: { stem: 'Derselbe Motor, Zwischenkreisspannung auf 800 V erhöht: Wie groß ist die Eckdrehzahl nun? Und wie groß ist bei i_{q} = 100 A (i_{d} = 0) das Drehmoment M = 1.5·p·ψ_{PM}·i_{q}?',
        steps: ['U_{max} = 800/√3 = 461.9 V, n_{base} = 461.9/0.1/4 · 60/(2π) = [[11027|r/min]]', 'M = 1.5 × 4 × 0.1 × 100 = [[60|N·m]]'], sol: 'Mit 800 V Zwischenkreisspannung ist die Eckdrehzahl 2.67-mal so hoch wie bei 300 V – einer der Gründe, warum Elektrofahrzeuge auf die 800-V-Plattform umsteigen.' },
      s: { stem: 'Die Batteriespannung steigt von 300 auf 800. Auf das Wievielfache steigt die höchste Geschwindigkeit, bei der der Hund „mit voller Kraft ziehen“ kann?',
        steps: ['Faktor = 800 / 300 = [[2.67|]]'], sol: 'Die höchste Geschwindigkeit bei voller Kraft ist proportional zur Batteriespannung.' }
    }
  };
  const block = (cls, h, o) => `<div class="ex ${cls} drill"><h3>${h}</h3><p>${sub(o.stem)}</p><ol>${o.steps.map(s => '<li>' + fmt(s) + '</li>').join('')}</ol><details><summary>Vollständige Lösung anzeigen</summary><p>${sub(o.sol)}</p></details></div>`;
  for (const id in D) {
    const sec = document.querySelector(`[data-view="${id}"]`); if (!sec) continue;
    const ex = sec.querySelector('.ex.hard'); if (!ex) continue;
    const h = document.createElement('div');
    h.innerHTML = block('hard', 'Übung A: Ergänze die Aufgabe (Zahlen eintragen, automatische Prüfung)', D[id].a) + block('hard', 'Übung B: Noch einmal mit anderen Zahlen', D[id].b);
    const s = document.createElement('div');
    s.innerHTML = block('soft', 'Wasserrechnung', D[id].s).replace(/^<div class="ex soft drill"><h3>Wasserrechnung<\/h3>/, '<details class="ex soft drill"><summary><b>Lust auf eine Rechnung? Klapp auf: Wasserrechnung</b></summary>').replace(/<\/details><\/div>$/, '</details></details>');
    ex.after(...h.children, ...s.children);
  }
  document.addEventListener('input', e => {
    const t = e.target; if (!t.classList || !t.classList.contains('fill')) return;
    const a = +t.dataset.a, v = parseFloat(t.value.replace(',', '.').replace('−', '-'));
    t.classList.remove('ok', 'bad');
    if (t.value.trim() === '' || isNaN(v)) return;
    t.classList.add(Math.abs(v - a) <= Math.max(Math.abs(a) * 0.015, 0.011) ? 'ok' : 'bad');
  });
})();
