/* 第 11–15 章的"算一算"三题渐隐。格式同 practice.js（q / steps / last / a / S）。
   数字全部在页面上实测（电路引擎 W.net.v(...) 读数、示波器读数、net.sweep 频率特性），手算与页面读数的差写在答案里。 */
Object.assign(window.Practice = window.Practice || {}, {
  11: {
    t: 'Rechenschaltungen',
    src: 'Die Zahlen stammen aus Kapitel 11: Schritt 3, Summieren (R_1 = 10 kΩ, R_f = 100 kΩ, u_I1 = 0.3 V Gleichspannung, u_I2 = 0.2 V Gleichspannung, gemessen u_O = −4.998 V); bei der Ausblendaufgabe werden R_2 durch 20 kΩ und R_f durch 50 kΩ ersetzt (gemessen −2.750 V); die selbstständige Aufgabe ist der Integrator aus Schritt 5 mit C = 22 nF (gemessen Dreieckwelle ±1.09 V).',
    items: [
      {
        q: 'Invertierender Summierverstärker: R_1 = R_2 = 10 kΩ, R_f = 100 kΩ. u_I1 = 0.3 V (Gleichspannung), u_I2 = 0.2 V (Gleichspannung). Berechne u_O.',
        steps: [
          'Virtuelle Masse: Der −-Anschluss liegt bei 0 V, also i_1 = u_I1 / R_1 = 0.3 V / 10 kΩ = <b>30 µA</b>',
          'i_2 = u_I2 / R_2 = 0.2 V / 10 kΩ = <b>20 µA</b>',
          'Virtueller Leerlauf: Die beiden Ströme treffen sich am −-Anschluss und fließen alle über R_f: i = 30 + 20 = <b>50 µA</b>',
          'Die linke Seite von R_f liegt bei 0 V, also u_O = −i·R_f = −50 µA × 100 kΩ = <b>−5.0 V</b>'
        ],
        a: 'u_O = −R_f·(u_I1/R_1 + u_I2/R_2) = <b>−5.0 V</b>. Der Messwert auf der Seite ist −4.998 V – das passt.',
        S: {
          q: 'Zwei Kolben sind über die dünnen Rohre R_1 und R_2 (beide 10 kΩ) an den −-Anschluss angeschlossen; das Rücklaufrohr hat R_f = 100 kΩ. Kolben 1 wird auf 0.3 gedrückt, Kolben 2 auf 0.2 (beide festgehalten). Berechne den Wasserstand am Ausgang.',
          steps: [
            'Der Wasserstand am −-Anschluss wird auf 0 gehalten, also ist der Wasserfluss über Kolben 1 = 0.3 ÷ 10 kΩ = <b>30 µA</b>',
            'Der Wasserfluss über Kolben 2 = 0.2 ÷ 10 kΩ = <b>20 µA</b>',
            'Keines der beiden Wasserströme geht ins Ventil; sie treffen sich am −-Anschluss und fließen alle durch das Rücklaufrohr: 30 + 20 = <b>50 µA</b>',
            'Wasserstand am anderen Ende des Rücklaufrohrs = 0 − 50 µA × 100 kΩ = <b>−5.0</b> (der Ausgang geht 5 nach unten)'
          ],
          a: 'Wasserstand am Ausgang = <b>−5.0</b>. Der Messwert auf der Seite ist −4.998 – das passt.'
        }
      },
      {
        q: 'Dieselbe Schaltung, aber R_2 wird durch 20 kΩ und R_f durch 50 kΩ ersetzt (R_1 bleibt 10 kΩ). u_I1 = 0.4 V, u_I2 = 0.3 V (Gleichspannung). Berechne u_O.',
        steps: [
          'i_1 = 0.4 V / 10 kΩ = <b>40 µA</b>',
          'i_2 = 0.3 V / 20 kΩ = <b>15 µA</b>'
        ],
        last: 'Die beiden Ströme treffen sich in der virtuellen Masse und fließen alle über R_f: u_O = −R_f·(i_1 + i_2) = −50 kΩ × (40 + 15) µA = <b>−2.75 V</b> (Messwert auf der Seite: −2.750 V).',
        a: 'Ergebnis: u_O = −2.75 V. R_2 wird größer, der „Anteil“ des zweiten Zweigs sinkt (nur noch 15 µA); R_f wird kleiner, und damit sinkt auch der Gesamtfaktor.',
        S: {
          q: 'Dieselbe Anlage, aber das dünne Rohr von Kolben 2 wird durch 20 kΩ ersetzt (länger) und das Rücklaufrohr durch 50 kΩ. Kolben 1 wird auf 0.4 gedrückt, Kolben 2 auf 0.3. Berechne den Wasserstand am Ausgang.',
          steps: [
            'Wasserfluss über Kolben 1 = 0.4 ÷ 10 kΩ = <b>40 µA</b>',
            'Wasserfluss über Kolben 2 = 0.3 ÷ 20 kΩ = <b>15 µA</b>'
          ],
          last: 'Die beiden Wasserströme treffen sich am −-Anschluss und fließen alle durch das Rücklaufrohr: Wasserstand am Ausgang = 0 − 50 kΩ × (40 + 15) µA = <b>−2.75</b> (Messwert auf der Seite: −2.750).',
          a: 'Ergebnis: Wasserstand am Ausgang −2.75. Das Rohr von Kolben 2 ist länger geworden, sein Wasserstrom kleiner (nur noch 15 µA); das Rücklaufrohr ist kürzer, und auch der Gesamtfaktor sinkt.'
        }
      },
      {
        q: 'Integrator: R_1 = 10 kΩ, der Rückkopplungskondensator wird durch C = 22 nF ersetzt. Am Eingang liegt eine Rechteckwelle mit ±1 V und 1 kHz. Berechne die obere und untere Amplitude (den Spitzenwert) der Dreieckwelle am Ausgang.',
        steps: [
          'Virtuelle Masse: Bei +1 V am Eingang ist i = 1 V / 10 kΩ = <b>0.1 mA</b>, konstant, und fließt vollständig in den Kondensator',
          'Laden mit konstantem Strom, der Ausgang ändert sich gleichmäßig: |du_O/dt| = i / C = 0.1 mA / 22 nF ≈ <b>4.55 V/ms</b>',
          'Eine Halbperiode der 1-kHz-Rechteckwelle dauert 0.5 ms; der Ausgang ändert sich um 4.55 × 0.5 ≈ <b>2.27 V</b> (Spitze–Spitze).',
          'Die Dreieckwelle ist symmetrisch zu 0 V: Spitzenwert = 2.27 / 2 ≈ <b>±1.14 V</b>'
        ],
        a: 'Von Hand gerechnet: ±1.14 V; Messwert auf der Seite: ±1.09 V, etwa 4 % Unterschied: Die Sprünge der Rechteckwelle laufen nicht momentan ab; nach jedem Umschlagen dauert es ein kleines Stück, bis die gleichmäßige Änderung beginnt – daher etwas kleiner. C ist größer als im Beispiel (10 nF), nämlich 2.2-mal, und die Amplitude ist genau 2.2-mal kleiner.',
        S: {
          q: 'Integratoranlage: Der Kolben ist über R_1 = 10 kΩ an den −-Anschluss angeschlossen, im Rücklauf sitzt jetzt eine Gummimembran C = 22 nF. Der Kolben wird hin und her bewegt: +1 und −1 im Wechsel, 1000-mal pro Sekunde. Berechne den Bereich, in dem der Wasserstand am Ausgang auf und ab schwankt.',
          steps: [
            'Der Wasserstand am −-Anschluss wird auf 0 gehalten. Wird der Kolben auf +1 gedrückt, ist der Wasserfluss durch das dünne Rohr = 1 ÷ 10 kΩ = <b>0.1 mA</b>, konstant, und drückt vollständig gegen die Membran',
            'Der konstante Wasserstrom drückt gegen die Membran; der Ausgang ändert sich gleichmäßig: 0.1 mA ÷ 22 nF ≈ <b>4.55</b> pro Millisekunde',
            'Jede Halbperiode des Kolbens dauert 0.5 ms; der Ausgang legt 4.55 × 0.5 ≈ <b>2.27</b> zurück (vom tiefsten zum höchsten Punkt)',
            'Die gleichmäßige Auf- und Abbewegung ist symmetrisch zu 0, daher schwankt der Ausgang zwischen <b>±1.14</b>'
          ],
          a: 'Von Hand gerechnet: ±1.14; Messwert auf der Seite: ±1.09, etwa 4 % Unterschied: Der Kolben wechselt die Richtung nicht momentan; nach dem Richtungswechsel dauert es ein kleines Stück, bis die gleichmäßige Änderung beginnt – daher etwas kleiner. Die Membran ist größer als im Beispiel (10 nF), nämlich 2.2-mal, der Schwankungsbereich genau 2.2-mal kleiner.'
        }
      }
    ]
  },
  12: {
    t: 'Aktive Filter',
    src: 'Die Zahlen stammen aus Kapitel 12: Schritt 2, RC-Tiefpass (R = 1.6 kΩ, C = 0.1 µF; bei 300 Hz bleiben 96 %, bei 3 kHz 32 %); bei der Ausblendaufgabe wird R auf 3.2 kΩ gezogen (auf der Seite 86 % und 16 %); die selbstständige Aufgabe ist Schritt 3 mit 1-kΩ-Last und R = 1.0 kΩ (auf der Seite bleiben bei 300 Hz 50 %, bei 3 kHz 36 %).',
    items: [
      {
        q: 'RC-Tiefpass: R = 1.6 kΩ, C = 0.1 µF. Berechne die Grenzfrequenz f_c und wie viel Prozent vom 300-Hz-Nutzsignal und von der 3-kHz-Störung übrig bleiben.',
        steps: [
          'f_c = 1 / (2πRC) = 1 / (2π × 1.6 kΩ × 0.1 µF) ≈ <b>995 Hz</b>',
          '300 Hz: X_C = 1/(2πfC) = 1/(2π × 300 × 0.1 µF) ≈ 5305 Ω; R und C teilen die Spannung: A = X_C / √(R² + X_C²) = 5305 / √(1600² + 5305²) ≈ <b>0.957 (96 %)</b>',
          '3 kHz: X_C = 1/(2π × 3000 × 0.1 µF) ≈ 531 Ω; A = 531 / √(1600² + 531²) ≈ <b>0.315 (32 %)</b>'
        ],
        a: 'Vom Nutzsignal bleiben 96 %, von der Störung 32 %. Die Messwerte auf der Seite sind 96 % und 32 % (0.957 / 0.315) – das passt.',
        S: {
          q: 'Zuerst geht es durch ein dünnes Rohr R = 1.6 kΩ; daneben zweigt eine Gummimembran C = 0.1 µF zum Wassertank ab, und von dort geht es weiter. Wie viel bleibt von langsamem Wackeln (300 Hz) und schnellem Zittern (3 kHz) übrig? Wo liegt die Grenze in Schwingungen pro Sekunde?',
          steps: [
            'Die Grenze = 1 ÷ (2π × dünnes Rohr × Membran) = 1 ÷ (2π × 1.6 kΩ × 0.1 µF) ≈ <b>995-mal pro Sekunde</b>',
            'Langsames Wackeln mit 300 Schwingungen/s: Der „Widerstand“ der Membran dafür beträgt etwa 5305 Ω, viel mehr als das dünne Rohr – das meiste Wasser bleibt übrig: <b>0.957 (96 %)</b>',
            'Schnelles Zittern mit 3000 Schwingungen/s: Der „Widerstand“ der Membran beträgt nur etwa 531 Ω, weniger als das dünne Rohr – das meiste Wasser entweicht über die Membran in den Tank: nur noch <b>0.315 (32 %)</b>'
          ],
          a: 'Von langsamem Wackeln bleiben 96 %, von schnellem Zittern 32 %. Die Messwerte auf der Seite sind 96 % und 32 % – das passt.'
        }
      },
      {
        q: 'Derselbe RC-Tiefpass, nur R wird durch 3.2 kΩ ersetzt (C bleibt 0.1 µF). Berechne f_c und wie viel Prozent bei 300 Hz und bei 3 kHz übrig bleiben.',
        steps: [
          'f_c = 1 / (2π × 3.2 kΩ × 0.1 µF) ≈ <b>497 Hz</b> (R verdoppelt, f_c halbiert)',
          '300 Hz: X_C ≈ 5305 Ω; A = 5305 / √(3200² + 5305²) = 5305 / 6195 ≈ <b>0.856 (86 %)</b>'
        ],
        last: '3 kHz: X_C ≈ 531 Ω; A = 531 / √(3200² + 531²) = 531 / 3244 ≈ <b>0.164 (16 %)</b> (Messwert auf der Seite: 16 %; beim 300-Hz-Wert zeigt die Seite 86 %).',
        a: 'Ergebnis: f_c sinkt auf etwa 497 Hz, die Störung wird von 32 % auf 16 % gedrückt – der Preis ist, dass das Nutzsignal von 96 % auf 86 % fällt. Je niedriger f_c, desto mehr Störung wird abgehalten, aber auch das Nutzsignal wird ein Stück mit abgesenkt.',
        S: {
          q: 'Dieselbe Anlage, nur das dünne Rohr R wird durch 3.2 kΩ ersetzt (länger), die Membran bleibt gleich. Berechne die Grenze und wie viel von langsamem Wackeln (300 Hz) und schnellem Zittern (3 kHz) übrig bleibt.',
          steps: [
            'Die Grenze = 1 ÷ (2π × 3.2 kΩ × 0.1 µF) ≈ <b>497-mal pro Sekunde</b> (das Rohr ist doppelt so lang, die Grenze halb so schnell)',
            'Langsames Wackeln mit 300 Schwingungen/s: Der „Widerstand“ der Membran beträgt etwa 5305 Ω, das dünne Rohr 3200 Ω; übrig bleiben 5305 ÷ √(3200² + 5305²) ≈ <b>0.856 (86 %)</b>'
          ],
          last: 'Schnelles Zittern mit 3000 Schwingungen/s: Der „Widerstand“ der Membran beträgt etwa 531 Ω; übrig bleiben 531 ÷ √(3200² + 531²) ≈ <b>0.164 (16 %)</b> (Messwert auf der Seite: 16 %; beim langsamen Wackeln zeigt die Seite 86 %).',
          a: 'Ergebnis: Die Grenze sinkt auf etwa 497-mal pro Sekunde, das schnelle Zittern wird von 32 % auf 16 % gedrückt – der Preis ist, dass auch das langsame Wackeln von 96 % auf 86 % fällt. Je langsamer die Grenze, desto mehr schnelles Zittern wird abgehalten, aber auch das langsame Wackeln wird ein Stück mit abgesenkt.'
        }
      },
      {
        q: 'Passiver RC-Tiefpass: R = 1 kΩ, C = 0.1 µF, dahinter eine Last R_L = 1 kΩ. Berechne die Verstärkung bei tiefen Frequenzen, die Grenzfrequenz mit Last und wie viel Prozent der 3-kHz-Störung übrig bleiben.',
        steps: [
          'Bei tiefen Frequenzen wirkt der Kondensator wie eine Unterbrechung; nur R und R_L teilen die Spannung: Verstärkung = R_L / (R + R_L) = 1 / 2 = <b>50 %</b>',
          'Mit Last „sieht“ der Kondensator den Widerstand R ∥ R_L = 1 kΩ ∥ 1 kΩ = <b>500 Ω</b>',
          'f_c = 1 / (2π × 500 Ω × 0.1 µF) ≈ <b>3.18 kHz</b> (ohne Last wären es 1.59 kHz – sie wurde nach oben verschoben)',
          '3 kHz liegt etwas unter f_c: Verstärkung ≈ 0.5 / √(1 + (3000/3183)²) = 0.5 / 1.374 ≈ <b>0.364 (36 %)</b>'
        ],
        a: 'Bei tiefen Frequenzen bleiben nur 50 %, f_c wird zu 3.18 kHz, von der 3-kHz-Störung bleiben etwa 36 %. Messwerte auf der Seite: Bei 300 Hz bleiben 50 %, bei 3 kHz 36 % (0.498 und 0.364) – das passt. Der Schwachpunkt passiver Filter: Sobald eine Last angeschlossen ist, wird das Signal kleiner und das Verhalten ändert sich.',
        S: {
          q: 'Zuerst durch das dünne Rohr R = 1 kΩ, daneben die Membran C = 0.1 µF, am Ausgang zusätzlich ein dünnes Lastrohr R_L = 1 kΩ. Berechne, wie viel vom langsamen Wackeln übrig bleibt, wie schnell die Grenze jetzt ist und wie viel vom schnellen Zittern (3 kHz) übrig bleibt.',
          steps: [
            'Das langsame Wackeln ist so langsam, dass die Membran nicht rechtzeitig nachgibt und praktisch starr ist; das Wasser teilt sich nur zwischen R und Last auf: übrig 1 ÷ (1 + 1) = <b>50 %</b>',
            'Die Last hilft der Membran auch beim „Ableiten“: Für die Membran wirken R und die Last zusammen, also parallel: 1 kΩ parallel 1 kΩ = <b>500 Ω</b>',
            'Die Grenze = 1 ÷ (2π × 500 Ω × 0.1 µF) ≈ <b>3180-mal pro Sekunde</b> (ohne Last wären es 1590-mal pro Sekunde – sie wurde nach oben verschoben)',
            'Schnelles Zittern mit 3000 Schwingungen/s liegt etwas unter der Grenze: übrig 0.5 ÷ 1.374 ≈ <b>0.364 (36 %)</b>'
          ],
          a: 'Vom langsamen Wackeln bleiben nur 50 %, die Grenze liegt jetzt bei etwa 3180-mal pro Sekunde, vom schnellen Zittern bleiben etwa 36 %. Messwerte auf der Seite: langsames Wackeln 50 %, schnelles Zittern 36 % – das passt. Filterst du nur mit Rohr und Membran, wird bei angeschlossenem Verbraucher weniger Wasser durchgelassen, und die Grenze verschiebt sich.'
        }
      }
    ]
  },
  13: {
    t: 'Komparatoren und Oszillatoren',
    src: 'Die Zahlen stammen aus Kapitel 13, Schritt 4, Rechteckgenerator (R = 10 kΩ, C = 0.1 µF, R_2 = 10 kΩ, R_f = 100 kΩ; gemessen: Schwellen ±1.0 V, Periode 0.368 ms); bei der Ausblendaufgabe wird R durch 20 kΩ ersetzt (gemessen 0.726 ms); bei der selbstständigen Aufgabe wird R_f durch 50 kΩ ersetzt (gemessen: Schwellen ±1.83 V, Periode 0.676 ms). Die Periode wird aus dem Zeitabstand der Nulldurchgänge auf dem Oszilloskop der Seite abgelesen.',
    items: [
      {
        q: 'Rechteckgenerator: R_2 = 10 kΩ, R_f = 100 kΩ, R = 10 kΩ, C = 0.1 µF, Sättigungswerte am Ausgang ±11 V. Berechne die Schwelle U_T, die Periode T und die Frequenz f.',
        steps: [
          'Schwelle U_T = U_OM·R_2 / (R_2 + R_f) = 11 V × 10 kΩ / 110 kΩ = <b>1.0 V</b>',
          'RC = 10 kΩ × 0.1 µF = <b>1 ms</b>',
          'In der Klammer: 1 + 2R_2/R_f = 1 + 20/100 = 1.2, ln 1.2 ≈ <b>0.182</b>',
          'T = 2RC·ln(1 + 2R_2/R_f) = 2 × 1 ms × 0.182 ≈ <b>0.365 ms</b>, f = 1/T ≈ <b>2.74 kHz</b>'
        ],
        a: 'Schwellen ±1.0 V, Periode 0.365 ms, Frequenz etwa 2.74 kHz. Messwerte auf der Seite: Schwellen ±1.0 V, Periode 0.368 ms – weniger als 1 % Unterschied.',
        S: {
          q: 'Eine Anlage, die von selbst immer wieder umkippt: Das Rücklaufrohr am +-Anschluss ist R_f = 100 kΩ, R_2 = 10 kΩ führt zum Wassertank, das Rohr zum Füllen der Membran ist R = 10 kΩ, die Membran C = 0.1 µF, und der Ausgang fährt ganz nach oben bzw. unten bis ±11. Berechne die Wasserstände der beiden Schwellen, die Zeit für einen Durchlauf und wie viele Durchläufe es pro Sekunde gibt.',
          steps: [
            'Schwellen-Wasserstand = 11 × 10 kΩ ÷ (10 kΩ + 100 kΩ) = <b>±1.0</b> (die ±11 am Ausgang werden von den beiden Rohren im Verhältnis aufgeteilt)',
            'Rohr × Membran = 10 kΩ × 0.1 µF = <b>1 ms</b>',
            'Die Schwelle ist viel kleiner als der Wasserstand am Ausgang, daher erreicht die Membran sie schnell: Ein Durchlauf braucht 2 × 1 ms × 0.182 ≈ <b>0.365 ms</b> (0.182 ist der natürliche Logarithmus von 1.2; 1.2 = 1 + 2 × 10 ÷ 100)',
            'Pro Sekunde: 1 ÷ 0.365 ms ≈ <b>2740 Durchläufe</b>'
          ],
          a: 'Schwellen ±1.0, ein Durchlauf 0.365 ms, etwa 2740 Durchläufe pro Sekunde. Messwerte auf der Seite: Schwellen ±1.0, ein Durchlauf 0.368 ms – weniger als 1 % Unterschied.'
        }
      },
      {
        q: 'Derselbe Rechteckgenerator, nur R wird durch 20 kΩ ersetzt (C bleibt 0.1 µF). Berechne die Schwelle und die Periode.',
        steps: [
          'Die Schwelle hängt nur von R_2 und R_f ab und bleibt gleich: U_T = 11 × 10 / 110 = <b>1.0 V</b>',
          'RC = 20 kΩ × 0.1 µF = <b>2 ms</b> (auch ln 1.2 ≈ 0.182 in der Klammer bleibt gleich)'
        ],
        last: 'T = 2RC·ln(1 + 2R_2/R_f) = 2 × 2 ms × 0.182 ≈ <b>0.729 ms</b>, f ≈ 1.37 kHz (Messwert auf der Seite: 0.726 ms).',
        a: 'Ergebnis: R verdoppelt, die Periode verdoppelt sich genau (0.365 → 0.729 ms), die Schwelle bleibt gleich. Mit R (oder C) stellst du die Frequenz ein, ohne die Schwelle zu ändern.',
        S: {
          q: 'Dieselbe Anlage, nur das Rohr R zum Füllen der Membran wird durch 20 kΩ ersetzt (länger), die Membran bleibt gleich. Berechne den Schwellen-Wasserstand und die Zeit für einen Durchlauf.',
          steps: [
            'Der Schwellen-Wasserstand hängt nur von den beiden Rohren (R_2, R_f) ab und bleibt gleich: weiterhin <b>±1.0</b>',
            'Rohr × Membran = 20 kΩ × 0.1 µF = <b>2 ms</b> (auch die 0.182 bleibt gleich)'
          ],
          last: 'Ein Durchlauf = 2 × 2 ms × 0.182 ≈ <b>0.729 ms</b> (Messwert auf der Seite: 0.726 ms), etwa 1370 Durchläufe pro Sekunde.',
          a: 'Ergebnis: Das Rohr wird doppelt so lang, ein Durchlauf dauert genau doppelt so lange, die Schwelle bleibt gleich. Soll es langsamer kippen, verlängerst du das Füllrohr oder nimmst eine größere Membran – an die Schwelle musst du nicht ran.'
        }
      },
      {
        q: 'Noch eine Änderung: R_f wird zu 50 kΩ (R_2 = 10 kΩ, R = 10 kΩ, C = 0.1 µF bleiben gleich). Berechne die Schwelle, die Periode und die Frequenz.',
        steps: [
          'Schwelle U_T = 11 × 10 kΩ / (10 kΩ + 50 kΩ) ≈ <b>1.83 V</b> (R_f wird kleiner, die Rückkopplung stärker, die Schwelle höher)',
          'RC = 10 kΩ × 0.1 µF = <b>1 ms</b>',
          '1 + 2R_2/R_f = 1 + 20/50 = 1.4, ln 1.4 ≈ <b>0.336</b>',
          'T = 2 × 1 ms × 0.336 ≈ <b>0.673 ms</b>, f ≈ <b>1.49 kHz</b>'
        ],
        a: 'Schwellen ±1.83 V, Periode 0.673 ms, Frequenz etwa 1.49 kHz. Messwerte auf der Seite: Schwellen ±1.83 V, Periode 0.676 ms – weniger als 1 % Unterschied. Im Vergleich zum Beispiel: Die Schwelle ist höher, es muss länger geladen werden, bis es kippt – daher langsamer.',
        S: {
          q: 'Noch eine Änderung: Das Rücklaufrohr R_f am +-Anschluss wird auf 50 kΩ verkürzt, sonst bleibt alles gleich. Berechne den Schwellen-Wasserstand, die Zeit für einen Durchlauf und wie viele Durchläufe es pro Sekunde gibt.',
          steps: [
            'Schwellen-Wasserstand = 11 × 10 kΩ ÷ (10 kΩ + 50 kΩ) ≈ <b>±1.83</b> (der Rücklauf ist kürzer, zieht stärker, die Schwelle steigt)',
            'Rohr × Membran = 10 kΩ × 0.1 µF = <b>1 ms</b>',
            '1 + 2 × 10 ÷ 50 = 1.4, der natürliche Logarithmus davon ist etwa <b>0.336</b>',
            'Ein Durchlauf = 2 × 1 ms × 0.336 ≈ <b>0.673 ms</b>, etwa <b>1490 Durchläufe</b> pro Sekunde'
          ],
          a: 'Schwellen ±1.83, ein Durchlauf 0.673 ms, etwa 1490 Durchläufe pro Sekunde. Messwerte auf der Seite: Schwellen ±1.83, ein Durchlauf 0.676 ms – weniger als 1 % Unterschied. Je höher die Schwelle, desto länger muss die Membran drücken, bis es kippt – daher langsamer als im Beispiel.'
        }
      }
    ]
  },
  14: {
    t: 'Leistungsverstärkung',
    src: 'Die Zahlen stammen aus Kapitel 14, Schritt 3, Klasse-B-Gegentakt (±12-V-Versorgung, 8-Ω-Lautsprecher, Eingang 8 V; auf der Seite gemessen: Ausgangsamplitude U_om ≈ 7.2 V, P_o = 3.09 W, P_V = 6.48 W, η = 48 %); in der Ausblendaufgabe wird der Eingang auf 6 V gezogen (gemessen: U_om = 5.2 V, P_o = 1.59 W, P_V = 4.61 W, η = 35 %); in der selbstständigen Aufgabe wird der Lautsprecher durch 4 Ω ersetzt, Eingang 8 V (gemessen: U_om = 7.2 V, P_o = 6.13 W, P_V = 12.9 W, η = 48 %). Die Leistung auf der Seite ist über mehrere Perioden gemittelt.',
    items: [
      {
        q: 'Klasse-B-Gegentakt: V_CC = 12 V, R_L = 8 Ω, auf der Seite gemessen wird die Ausgangsamplitude U_om ≈ 7.2 V. Berechne die Leistung am Lautsprecher P_o, die von der Versorgung gelieferte Leistung P_V, den Wirkungsgrad η und die Verlustleistung beider Transistoren P_T.',
        steps: [
          'P_o = U_om² / (2R_L) = 7.2² / (2 × 8) = 51.84 / 16 ≈ <b>3.24 W</b>',
          'P_V = 2V_CC·U_om / (πR_L) = 2 × 12 × 7.2 / (π × 8) ≈ <b>6.88 W</b>',
          'η = P_o / P_V = 3.24 / 6.88 ≈ <b>47%</b>',
          'P_T = P_V − P_o = 6.88 − 3.24 ≈ <b>3.64 W</b> (wird zu Wärme in den beiden Transistoren)'
        ],
        a: 'Von Hand: P_o = 3.24 W, P_V = 6.88 W, η = 47 %, P_T = 3.64 W. Auf der Seite: 3.09 W, 6.48 W, 48 %, 3.39 W – die Leistungen weichen um 5–6 % ab, weil die Wellenform auf der Seite am Nulldurchgang eine Totzone hat und keine reine Sinusform ist; die tatsächliche Leistung ist etwas kleiner. Der Wirkungsgrad ist fast gleich (47 % gegenüber 48 %).',
        S: {
          q: 'Zwei Wasserpumpen ±12, der Lautsprecher ist ein 8-Ω-Rohr, die beiden Ventile oben und unten drücken und ziehen abwechselnd. Wird der Kolben auf 8 gedrückt, misst man auf der Seite am Lautsprecher eine Schwankungsamplitude des Wasserstands von etwa 7.2. Berechne die Leistung am Lautsprecher, die Leistung der Pumpen, den Wirkungsgrad und die Erwärmung der Ventile.',
          steps: [
            'Lautsprecher erhält = 7.2² ÷ (2 × 8) = 51.84 ÷ 16 ≈ <b>3.24 W</b>',
            'Pumpen liefern: Jedes Ventil fördert nur in einer halben Periode; beide zusammen = 2 × 12 × 7.2 ÷ (3.14 × 8) ≈ <b>6.88 W</b>',
            'Wirkungsgrad = 3.24 ÷ 6.88 ≈ <b>47%</b>',
            'Was nicht beim Lautsprecher ankommt, wird zu Wärme: 6.88 − 3.24 ≈ <b>3.64 W</b> (an den beiden Ventilen)'
          ],
          a: 'Von Hand: 3.24 W, 6.88 W, 47 %, 3.64 W. Auf der Seite: 3.09 W, 6.48 W, 48 %, 3.39 W – die Leistungen weichen um 5–6 % ab, weil die Wellenform auf der Seite am Nulldurchgang eine kleine „Übergabepause“ hat und keine reine Sinusform ist; tatsächlich ist sie etwas kleiner. Der Wirkungsgrad ist fast gleich.'
        }
      },
      {
        q: 'Derselbe Klasse-B-Gegentakt, der Eingang wird von 8 V auf 6 V verringert, auf der Seite gemessen U_om ≈ 5.2 V (R_L = 8 Ω, V_CC = 12 V). Berechne P_o, P_V, η und P_T.',
        steps: [
          'P_o = U_om² / (2R_L) = 5.2² / 16 = 27.04 / 16 ≈ <b>1.69 W</b>',
          'P_V = 2V_CC·U_om / (πR_L) = 2 × 12 × 5.2 / (π × 8) ≈ <b>4.97 W</b>'
        ],
        last: 'η = 1.69 / 4.97 ≈ <b>34%</b> (auf der Seite 35 %); P_T = 4.97 − 1.69 ≈ <b>3.28 W</b>. Auf der Seite: P_o = 1.59 W, P_V = 4.61 W, P_T = 3.01 W – 6–9 % kleiner als von Hand, weil die Wellenform auf der Seite am Nulldurchgang eine Totzone hat und keine reine Sinusform ist.',
        a: 'Ergebnis: Sinkt die Ausgangsamplitude von 7.2 V auf 5.2 V, fällt der Wirkungsgrad von 47 % auf 34 %: Der Wirkungsgrad η = (π/4)·U_om/V_CC folgt der Ausgangsamplitude; je kleiner der Ausgang, desto „unrentabler“. Die Verlustleistung beider Transistoren beträgt aber 3.28 W und ist damit nur etwas kleiner als die 3.64 W im Beispiel.',
        S: {
          q: 'Dieselbe Anlage, der Kolben geht von 8 auf 6 zurück, auf der Seite gemessen eine Wasserstands-Amplitude am Lautsprecher von etwa 5.2. Berechne die Leistung am Lautsprecher, die Leistung der Pumpen, den Wirkungsgrad und die Erwärmung der Ventile.',
          steps: [
            'Lautsprecher erhält = 5.2² ÷ (2 × 8) = 27.04 ÷ 16 ≈ <b>1.69 W</b>',
            'Pumpen liefern = 2 × 12 × 5.2 ÷ (3.14 × 8) ≈ <b>4.97 W</b>'
          ],
          last: 'Wirkungsgrad = 1.69 ÷ 4.97 ≈ <b>34%</b> (auf der Seite 35 %); Erwärmung der Ventile = 4.97 − 1.69 ≈ <b>3.28 W</b>. Auf der Seite: Lautsprecher 1.59 W, Pumpen 4.61 W, Erwärmung 3.01 W – 6–9 % kleiner als von Hand (die Welle auf der Seite hat am Nulldurchgang eine Übergabepause und ist keine reine Sinusform).',
          a: 'Ergebnis: Drückt der Kolben etwas schwächer, fällt der Wirkungsgrad von 47 % auf 34 % – je schwächer, desto „unrentabler“. Die Erwärmung der Ventile beträgt aber 3.28 W und liegt damit nahe an den 3.64 W aus dem Beispiel.'
        }
      },
      {
        q: 'Der Lautsprecher wird durch einen mit 4 Ω ersetzt, der Eingang bleibt 8 V, auf der Seite gemessen U_om ≈ 7.2 V (V_CC = 12 V). Berechne P_o, P_V, η und vergleiche mit der Beispielaufgabe.',
        steps: [
          'P_o = U_om² / (2R_L) = 51.84 / (2 × 4) ≈ <b>6.48 W</b> (R_L halbiert, P_o verdoppelt)',
          'P_V = 2V_CC·U_om / (πR_L) = 2 × 12 × 7.2 / (π × 4) ≈ <b>13.75 W</b> (ebenfalls verdoppelt)',
          'η = 6.48 / 13.75 ≈ <b>47%</b> (wie bei 8 Ω)',
          'P_T = 13.75 − 6.48 ≈ <b>7.27 W</b> (auch die Verlustleistung der beiden Transistoren verdoppelt sich, größerer Kühlkörper nötig)'
        ],
        a: 'Von Hand: 6.48 W, 13.75 W, 47 %, 7.27 W. Auf der Seite: 6.13 W, 12.9 W, 48 %, 6.76 W – die Leistungen weichen um 5–6 % ab, weil die Wellenform auf der Seite am Nulldurchgang eine Totzone hat; der Wirkungsgrad ist gleich. Ergebnis: Mit einem 4-Ω-Lautsprecher liefert dieselbe Spannung die doppelte Leistung, aber Versorgung und Transistoren müssen auch das Doppelte liefern; der Wirkungsgrad bleibt gleich.',
        S: {
          q: 'Der Lautsprecher wird durch einen mit 4 Ω ersetzt (dickeres Rohr), der Kolben wird weiter auf 8 gedrückt, auf der Seite gemessen eine Wasserstands-Amplitude von etwa 7.2. Berechne die Leistung am Lautsprecher, die Leistung der Pumpen, den Wirkungsgrad und die Erwärmung der Ventile und vergleiche mit 8 Ω.',
          steps: [
            'Lautsprecher erhält = 7.2² ÷ (2 × 4) = 51.84 ÷ 8 ≈ <b>6.48 W</b> (Widerstand des Lautsprechers halbiert, Erhaltenes verdoppelt)',
            'Pumpen liefern = 2 × 12 × 7.2 ÷ (3.14 × 4) ≈ <b>13.75 W</b> (ebenfalls verdoppelt)',
            'Wirkungsgrad = 6.48 ÷ 13.75 ≈ <b>47%</b> (wie bei 8 Ω)',
            'Erwärmung der Ventile = 13.75 − 6.48 ≈ <b>7.27 W</b> (ebenfalls verdoppelt, Kühlkörper muss größer sein)'
          ],
          a: 'Von Hand: 6.48 W, 13.75 W, 47 %, 7.27 W. Auf der Seite: 6.13 W, 12.9 W, 48 %, 6.76 W – die Leistungen weichen um 5–6 % ab (die Welle auf der Seite hat am Nulldurchgang eine Übergabepause); der Wirkungsgrad ist gleich. Ergebnis: Mit einem 4-Ω-Lautsprecher braucht dasselbe Wackeln den doppelten Wasserfluss; Pumpenleistung und Ventilerwärmung verdoppeln sich, der Wirkungsgrad bleibt gleich.'
        }
      }
    ]
  },
  15: {
    t: 'Gleichspannungsversorgung',
    src: 'Die Zahlen stammen aus Kapitel 15, Schritt 4, kapazitive Glättung (Sekundär-Effektivwert des Transformators 12 V, C = 1000 µF, Last 150 Ω; gemessen U_O im Mittel 14.5 V, Welligkeit 0.78 V); in der Ausblendaufgabe wird C auf 500 µF gezogen (gemessen 14.3 V, Welligkeit 1.50 V); in der selbstständigen Aufgabe wird die Last auf 300 Ω gezogen und C wieder auf 1000 µF gesetzt (gemessen 14.8 V, Welligkeit 0.41 V). Die Welligkeit ist der Maximalwert minus Minimalwert der letzten Periode auf dem Oszilloskop der Seite.',
    items: [
      {
        q: 'Brückengleichrichter + Siebkondensator: Sekundär-Effektivwert des Transformators U_2 = 12 V, C = 1000 µF, Last R_L = 150 Ω, Netz 50 Hz. Schätze die mittlere Ausgangsspannung U_O, den Laststrom I_O und die Welligkeit Spitze–Spitze ΔU ab.',
        steps: [
          'U_O ≈ 1.2·U_2 = 1.2 × 12 V ≈ <b>14.4 V</b> (nahe am Scheitelwert 17 V, abzüglich der Diodenspannung)',
          'I_O = U_O / R_L = 14.4 V / 150 Ω ≈ <b>96 mA</b>',
          'Der Brückengleichrichter lädt einmal pro halber Periode; die Entladezeit beträgt etwa 1/(2f) = 10 ms: ΔU ≈ I_O / (2fC) = 0.096 A / (2 × 50 Hz × 1000 µF) ≈ <b>0.96 V</b>'
        ],
        a: 'Abgeschätzt: U_O ≈ 14.4 V, Welligkeit ≈ 0.96 V. Auf der Seite: U_O = 14.5 V (Laststrom 97 mA), Welligkeit 0.78 V – U_O passt; die Welligkeit ist um gut 20 % überschätzt, weil die Abschätzung von Entladen während der ganzen halben Periode ausgeht, tatsächlich aber der Kondensator schon vor dem nächsten Scheitel wieder aufgefüllt wird und die Entladezeit kürzer ist (auch der Hard-Core-Schritt in Kapitel 15 sagt „gemessen etwas kleiner“).',
        S: {
          q: 'Brücke aus vier Rückschlagventilen + großer Tank C = 1000 µF, der Effektivwert des Wasserstands aus dem Transformator ist 12, die Last stromabwärts 150 Ω, 50 Hin-und-her pro Sekunde. Schätze den Wasserstand nach dem Füllen des Tanks, den Wasserverbrauch stromabwärts und die Höhe der Sägezahn-Welligkeit ab.',
          steps: [
            'Wasserstand nach dem Füllen ≈ 1.2 × 12 ≈ <b>14.4</b> (deutlich unter dem Scheitelwert 17: zwei Rückschlagventile nehmen jeweils etwas weg)',
            'Verbrauch stromabwärts = 14.4 ÷ 150 Ω ≈ <b>96 mA</b>',
            'Die Brücke füllt einmal pro halber Periode nach; zwischen zwei Nachfüllungen läuft der Tank etwa 10 ms leer: Absinken = Verbrauch ÷ (2 × 50 × 1000 µF) = 0.096 ÷ 0.1 ≈ <b>0.96</b>'
          ],
          a: 'Abgeschätzt: Wasserstand etwa 14.4, Sägezahnhöhe etwa 0.96. Auf der Seite: Wasserstand 14.5 (Verbrauch stromabwärts 97 mA), Sägezahn 0.78. Der Wasserstand passt; die Sägezahnhöhe ist um gut 20 % überschätzt, weil die Abschätzung von Auslaufen während der ganzen halben Periode ausgeht, tatsächlich aber der Tank schon nachgefüllt wird, bevor der nächste Buckel seinen Scheitel erreicht; die Auslaufzeit ist kürzer.'
        }
      },
      {
        q: 'Dieselbe Versorgung, nur der Siebkondensator wird auf C = 500 µF verringert (Last bleibt 150 Ω). Schätze U_O, I_O und die Welligkeit Spitze–Spitze ΔU ab.',
        steps: [
          'U_O hängt kaum von C ab: ≈ 1.2 × 12 V ≈ <b>14.4 V</b> (auf der Seite 14.3 V)',
          'I_O = 14.4 V / 150 Ω ≈ <b>96 mA</b>'
        ],
        last: 'ΔU ≈ I_O / (2fC) = 0.096 A / (2 × 50 Hz × 500 µF) = <b>1.92 V</b> (C halbiert, Welligkeit verdoppelt). Auf der Seite 1.50 V: Die Abschätzung liegt um etwa 28 % daneben, Ursache wie in der Beispielaufgabe (tatsächliche Entladezeit kürzer als eine halbe Periode); „C halbiert, Welligkeit etwa verdoppelt“ stimmt auf der Seite aber auch: 0.78 V → 1.50 V, etwa das 1.9-Fache.',
        a: 'Ergebnis: Kondensator halbiert, Welligkeit etwa verdoppelt; die mittlere Ausgangsspannung ändert sich kaum. Willst du weniger Welligkeit, mach den Kondensator größer (oder den Laststrom kleiner).',
        S: {
          q: 'Dieselbe Versorgung, nur der große Tank wird auf C = 500 µF verkleinert (Last stromabwärts bleibt 150 Ω). Schätze Wasserstand, Verbrauch stromabwärts und die Höhe des Sägezahns ab.',
          steps: [
            'Wasserstand nach dem Füllen hängt kaum von der Tankgröße ab: etwa 1.2 × 12 ≈ <b>14.4</b> (auf der Seite 14.3)',
            'Verbrauch stromabwärts = 14.4 ÷ 150 Ω ≈ <b>96 mA</b>'
          ],
          last: 'Sägezahnhöhe = Verbrauch ÷ (2 × 50 × 500 µF) = 0.096 ÷ 0.05 = <b>1.92</b> (Tank halb so groß, Sägezahn doppelt so hoch). Auf der Seite 1.50: Die Abschätzung liegt um etwa 28 % daneben, Ursache wie im Beispiel (tatsächliche Auslaufzeit kürzer als eine halbe Periode); „Tank halb so groß, Sägezahn etwa doppelt so hoch“ stimmt auf der Seite aber auch: 0.78 → 1.50, etwa das 1.9-Fache.',
          a: 'Ergebnis: Tank halbiert, Sägezahn etwa verdoppelt, Wasserstand fast unverändert. Willst du einen glatteren Wasserstand, nimm einen größeren Tank oder lass stromabwärts weniger verbrauchen.'
        }
      },
      {
        q: 'Noch eine Änderung: C zurück auf 1000 µF, die Last wird auf R_L = 300 Ω geändert (Laststrom halbiert). Schätze U_O, I_O und die Welligkeit Spitze–Spitze ΔU ab und vergleiche mit der Beispielaufgabe.',
        steps: [
          'U_O ≈ 1.2 × 12 V ≈ <b>14.4 V</b> (auf der Seite 14.8 V; bei leichter Last ist der Diodenabfall kleiner)',
          'I_O = U_O / R_L = 14.4 V / 300 Ω ≈ <b>48 mA</b> (halb so viel wie im Beispiel)',
          'ΔU ≈ I_O / (2fC) = 0.048 A / (2 × 50 Hz × 1000 µF) = <b>0.48 V</b> (Welligkeit ebenfalls halbiert)'
        ],
        a: 'Abgeschätzt: U_O ≈ 14.4 V, Welligkeit ≈ 0.48 V. Auf der Seite: U_O = 14.8 V (Laststrom 49 mA), Welligkeit 0.41 V – die Welligkeit ist um etwa 17 % überschätzt, Ursache wie in der Beispielaufgabe; „Strom halbiert, Welligkeit etwa halbiert“ stimmt auf der Seite (0.78 → 0.41 V). Bei leichter Last liegt der Ausgang näher am Scheitelwert, daher ist U_O etwas höher als 1.2·U_2.',
        S: {
          q: 'Noch eine Änderung: Tank zurück auf 1000 µF, Last stromabwärts auf 300 Ω geändert (Verbrauch halbiert). Schätze Wasserstand, Verbrauch stromabwärts und Sägezahnhöhe ab und vergleiche mit dem Beispiel.',
          steps: [
            'Wasserstand nach dem Füllen ≈ 1.2 × 12 ≈ <b>14.4</b> (auf der Seite 14.8; bei wenig Verbrauch nehmen die Rückschlagventile weniger weg)',
            'Verbrauch stromabwärts = 14.4 ÷ 300 Ω ≈ <b>48 mA</b> (halb so viel wie im Beispiel)',
            'Sägezahnhöhe = 0.048 ÷ (2 × 50 × 1000 µF) = <b>0.48</b> (ebenfalls halbiert)'
          ],
          a: 'Abgeschätzt: Wasserstand ≈ 14.4, Sägezahn ≈ 0.48. Auf der Seite: Wasserstand 14.8 (Verbrauch stromabwärts 49 mA), Sägezahn 0.41 – die Sägezahnhöhe ist um etwa 17 % überschätzt, Ursache wie im Beispiel; „Verbrauch halbiert, Sägezahn etwa halbiert“ stimmt auf der Seite (0.78 → 0.41). Bei wenig Verbrauch liegt der Wasserstand näher an der Spitze des Buckels, daher ist er etwas höher als abgeschätzt.'
        }
      }
    ]
  },
  16: {
    t: 'MOS-Sourceschaltung',
    src: 'Die Zahlen stammen aus Kapitel 16, Schritt 4 und 7 (V_DD = 12 V, R_g1 = 200 kΩ, R_g2 = 100 kΩ, R_d = 10 kΩ, R_s = 2 kΩ, K = 0.5 mA/V², U_th = 2 V; gemessen U_G = 4.00 V, U_S = 1.00 V, U_D = 7.00 V, I_D = 0.50 mA, g_m = 1.00 mS, A_u: mit C_s −10.0, ohne C_s −3.33); in der Ausblendaufgabe wird R_d durch 15 kΩ ersetzt (gemessen U_D = 4.50 V, A_u = −15.0); in der selbstständigen Aufgabe, Schritt 8, hat die Signalquelle einen Innenwiderstand von 10 kΩ (gemessen u_i/u_s = 0.870).',
    items: [
      {
        q: 'Sourceschaltung mit Spannungsteiler-Bias: V_DD = 12 V, R_g1 = 200 kΩ, R_g2 = 100 kΩ, R_d = 10 kΩ, R_s = 2 kΩ, Transistor K = 0.5 mA/V², U_th = 2 V. Bestimme den Q-Punkt (U_G, I_D, U_GS, U_D) sowie g_m und A_u mit Überbrückungskondensator C_s.',
        steps: [
          'Am Gate fließt kein Strom: U_G = 12 × 100/(200 + 100) = <b>4 V</b>',
          'Strom in mA, Widerstand in kΩ: U_GS = 4 − 2·I_D, I_D = 0.5(U_GS − 2)²; einsetzen und ordnen ergibt 2I_D² − 5I_D + 2 = 0, also I_D = 2 mA oder <b>0.5 mA</b>. Bei I_D = 2 mA ist U_GS = 0 < U_th, diese Lösung entfällt',
          'U_GS = 4 − 2 × 0.5 = <b>3 V</b>, U_D = 12 − 0.5 mA × 10 kΩ = <b>7 V</b>, U_DS = 7 − 1 = 6 V ≥ U_GS − U_th = 1 V, also im Konstantstrombereich',
          'g_m = 2K(U_GS − U_th) = 2 × 0.5 × 1 = <b>1 mS</b>; mit C_s ist A_u = −g_m R_d = <b>−10</b>'
        ],
        a: 'U_G = 4 V, I_D = 0.5 mA, U_GS = 3 V, U_D = 7 V, g_m = 1 mS, A_u = −10. Auf der Seite: U_G 4.00 V, U_S 1.00 V, U_D 7.00 V, I_D 0.50 mA, g_m 1.00 mS, A_u −10.0 – alles passt. Ohne C_s ist A_u = −10/(1 + 1 × 2) = −3.33, auch die Seite zeigt −3.33.',
        S: {
          q: 'Elektromagnetventil-Verstärker: Wasserdruck 12, am Eingang zwei dünne Teilerrohre mit 200 kΩ und 100 kΩ, das dünne Ausgangsrohr R_d = 10 kΩ, das dünne Source-Rohr R_s = 2 kΩ, Ventil K = 0.5, Mindestsaugkraft 2. Bestimme die Saugkraft U_GS, den Durchfluss I_D, den Ausgangswasserstand U_D, g_m und die Verstärkung mit Überbrückungsmembran.',
          steps: [
            'Der Elektromagnet verbraucht kein Wasser: Gate-Wasserstand = 12 × 100/(200 + 100) = <b>4</b>',
            'Saugkraft U_GS = 4 − 2·I_D, Durchfluss I_D = 0.5(U_GS − 2)². Geordnet: 2I_D² − 5I_D + 2 = 0, also I_D = 2 oder <b>0.5 mA</b>. Bei I_D = 2 ist U_GS = 0, unter der Mindestsaugkraft – das Ventil öffnet gar nicht, diese Lösung entfällt',
            'U_GS = 4 − 2 × 0.5 = <b>3</b>, Ausgangswasserstand U_D = 12 − 0.5 × 10 = <b>7</b>, im Konstantstrombereich',
            'g_m = 2 × 0.5 × (3 − 2) = <b>1 mS</b>, A_u = −g_m R_d = <b>−10</b>'
          ],
          a: 'Gate-Wasserstand 4, Saugkraft 3, Durchfluss 0.5 mA, Ausgangswasserstand 7, g_m = 1 mS, Verstärkung −10. Alle Messwerte auf der Seite passen; ohne Überbrückungsmembran wird die Verstärkung −3.33, auch die Seite zeigt −3.33.'
        }
      },
      {
        q: 'Dieselbe Schaltung, nur R_d wird auf 15 kΩ geändert (mit C_s). Bestimme U_D und U_DS, prüfe den Konstantstrombereich und berechne dann A_u.',
        steps: [
          'R_d beeinflusst U_G, I_D und U_GS nicht: Es bleibt bei 4 V, 0.5 mA, 3 V, g_m = 1 mS',
          'U_D = 12 − 0.5 mA × 15 kΩ = <b>4.5 V</b> (auf der Seite 4.50 V)'
        ],
        last: 'U_DS = 4.5 − 1 = 3.5 V ≥ U_GS − U_th = 1 V, immer noch im Konstantstrombereich. A_u = −g_m R_d = −1 × 15 = <b>−15</b> (auf der Seite −15.0).',
        a: 'Ergebnis: Wird R_d größer, wächst A_u proportional; der Strom am Q-Punkt bleibt gleich, die Drainspannung sinkt. Ist R_d zu groß, fällt U_D unter U_GS − U_th, der Transistor gerät in den Triodenbereich und die Verstärkung verzerrt.',
        S: {
          q: 'Derselbe Verstärker, nur das dünne Ausgangsrohr R_d wird durch 15 kΩ ersetzt (mit Überbrückungsmembran). Bestimme den Ausgangswasserstand, prüfe, ob das Ventil noch im Konstantstrombereich arbeitet, und berechne dann die Verstärkung.',
          steps: [
            'R_d beeinflusst Gate-Wasserstand, Durchfluss und Saugkraft nicht: Es bleibt bei 4, 0.5 mA, 3, g_m = 1 mS',
            'Ausgangswasserstand U_D = 12 − 0.5 × 15 = <b>4.5</b> (auf der Seite 4.50)'
          ],
          last: 'U_DS = 4.5 − 1 = 3.5, größer als U_GS − U_th = 1, also noch im Konstantstrombereich. Verstärkung = −1 × 15 = <b>−15</b> (auf der Seite −15.0).',
          a: 'Ergebnis: Je dicker das Ausgangsrohr (je größer R_d), desto größer die Verstärkung; der Durchfluss bleibt gleich, der Ausgangswasserstand sinkt. Ist R_d zu groß, fällt der Ausgangswasserstand unter den Konstantstrombereich und das Signal wird beschnitten.'
        }
      },
      {
        q: 'Noch eine Änderung: Die Signalquelle hat einen Innenwiderstand R_sig = 10 kΩ, der Eingangswiderstand des Verstärkers ist R_i = R_g1 ∥ R_g2. Bestimme R_i und den Anteil, den die Signalspannung u_i am Verstärkereingang von der Quellenspannung u_s ausmacht.',
        steps: [
          'R_i = 200 ∥ 100 = 200 × 100/(200 + 100) ≈ <b>66.7 kΩ</b>',
          'u_i/u_s = R_i/(R_i + R_sig) = 66.7/(66.7 + 10) = <b>0.870</b>'
        ],
        a: 'R_i ≈ 66.7 kΩ, u_i/u_s = 0.87. Der Messwert auf der Seite ist 0.870, das passt. Zum Vergleich: Mit demselben Innenwiderstand von 10 kΩ an der Emitterschaltung aus Kapitel 4 (R_i etwa 1.3 kΩ) beträgt u_i/u_s nur 0.11. Am Gate fließt fast kein Strom, deshalb kommt ein MOS-Verstärker mit hochohmigen Signalquellen deutlich besser zurecht.',
        S: {
          q: 'Noch eine Änderung: Die Signalquelle bringt einen eigenen Innenwiderstand R_sig = 10 kΩ mit, der Ersatzwiderstand am Verstärkereingang ist R_i = die Parallelschaltung der beiden dünnen Teilerrohre. Bestimme R_i und den Anteil, den das Signal am Verstärkereingang von der Quellenspannung ausmacht.',
          steps: [
            'R_i = 200 ∥ 100 ≈ <b>66.7 kΩ</b>',
            'Anteil am Eingang = 66.7/(66.7 + 10) = <b>0.870</b>'
          ],
          a: 'R_i ≈ 66.7 kΩ, Anteil am Eingang 0.87. Der Messwert auf der Seite ist 0.870, das passt. Zum Vergleich: Am Transistorverstärker aus Kapitel 4 (Eingangswiderstand etwa 1.3 kΩ) bleiben bei gleicher Quelle nur 0.11 übrig. Der Elektromagnet saugt kein Wasser, deshalb kommt eine hochohmige Signalquelle hier durch.'
        }
      }
    ]
  },
  17: {
    t: 'OPV in der Praxis',
    src: 'Die Zahlen stammen aus Kapitel 17, Schritt 2, 4 und 9 (nicht invertierender Verstärker R_f = 10 kΩ, R_1 = 1 kΩ; Zuleitung L_s = 100 nH, R_s = 0.5 Ω, die Ausgangsstufe springt um 20 mA/10 ns, auf der Seite gemessen ohne Kondensator 210 mV; R_in = 10 kΩ, versehentlich an 30 V, auf der Seite geklemmt bei 12.7 V, 1.73 mA; +5-V-Einfachversorgung, 2.5-V-Bias, gewöhnlicher OPV mit Hub ±1.0 V, auf der Seite etwa 70 % beschnitten).',
    items: [
      {
        q: 'Die Zuleitung hat eine Streuinduktivität L_s = 100 nH und einen Widerstand R_s = 0.5 Ω. Die Ausgangsstufe des OPV zieht innerhalb von 10 ns plötzlich 20 mA mehr. Schätze ab, wie stark die Spannung am Versorgungsanschluss höchstens einbricht und welchen Anteil Induktivität und Widerstand daran haben.',
        steps: [
          'Stromänderungsrate di/dt = 20 mA ÷ 10 ns = <b>2×10⁶ A/s</b>',
          'An der Induktivität: U_L = L·di/dt = 100 nH × 2×10⁶ A/s = <b>0.2 V</b>',
          'Am Widerstand: U_R = 0.5 Ω × 20 mA = <b>10 mV</b>, zusammen etwa <b>0.21 V</b>'
        ],
        a: 'Am Versorgungsanschluss bricht die Spannung um höchstens etwa 0.21 V ein, davon entfallen 0.2 V auf die Induktivität und nur 10 mV auf den Widerstand. Auf der Seite: Ohne Abkoppelkondensator beträgt der Spitze-Spitze-Wert 210 mV, das passt. Deshalb gehört der Abkoppelkondensator direkt an den Versorgungsanschluss, um diese Induktivität zu „umgehen“.',
        S: {
          q: 'Die Zuleitung hat eine Trägheit von 100 nH und einen Widerstand von 0.5 Ω. Am Ventilausgang fließen innerhalb von 10 ns plötzlich 20 mA mehr Wasser ab. Schätze ab, wie stark der Wasserstand am Zulauf höchstens sinkt und welchen Anteil Trägheit und Widerstand daran haben.',
          steps: [
            'Änderungsrate des Wasserflusses = 20 mA ÷ 10 ns = <b>2×10⁶ A/s</b>',
            'Gefälle durch die Trägheit = 100 nH × 2×10⁶ = <b>0.2 V</b>',
            'Gefälle durch den Widerstand = 0.5 Ω × 20 mA = <b>10 mV</b>, zusammen etwa <b>0.21 V</b>'
          ],
          a: 'Der Wasserstand am Zulauf sinkt um höchstens etwa 0.21 V, fast alles davon durch die Trägheit. Auf der Seite 210 mV, das passt. Der kleine Wassertank gehört direkt an den Zulauf.'
        }
      },
      {
        q: 'Am Eingang liegt R_in = 10 kΩ in Reihe, zwei Dioden klemmen den Eingang auf V_CC + 0.7 V = 12.7 V. Der Eingang wird versehentlich an +30 V gelegt. Bestimme den Strom durch R_in; die absolute Höchstgrenze des OPV-Eingangs liegt bei Versorgung ±0.3 V (12.3 V) – um wie viel wird sie ohne Schutz überschritten?',
        steps: [
          'Ohne Schutz: Der Eingang liegt direkt an 30 V, die Grenze wird um 30 − 12.3 = <b>17.7 V</b> überschritten',
          'Mit Schutz wird der Eingang auf <b>12.7 V</b> geklemmt, die überschüssige Spannung fällt ganz an R_in ab: 30 − 12.7 = 17.3 V'
        ],
        last: 'Strom I = 17.3 V ÷ 10 kΩ = <b>1.73 mA</b> (auf der Seite 1.73 mA).',
        a: 'Ergebnis: Ohne Schutz wird die Grenze um 17.7 V überschritten; mit Schutz liegt der Eingang bei 12.7 V, der Strom beträgt 1.73 mA und wird von R_in begrenzt. Wäre R_in kurzgeschlossen, wäre der Strom nicht mehr begrenzt und die Dioden würden durchbrennen.',
        S: {
          q: 'Am Eingang liegt das dünne Strombegrenzungsrohr R_in = 10 kΩ in Reihe, zwei Rückschlagventile klemmen den Wasserstand auf Pumpenwasserstand + 0.7 = 12.7. Der Eingang wird versehentlich an einen Wasserstand von 30 gelegt. Bestimme den Wasserfluss im dünnen Rohr; der Eingang darf höchstens bis 12.3 gehen – um wie viel wird das ohne Schutz überschritten?',
          steps: [
            'Ohne Schutz: Der Eingang liegt direkt bei 30, der zulässige Wert wird um 30 − 12.3 = <b>17.7</b> überschritten',
            'Mit Schutz wird der Eingang auf <b>12.7</b> geklemmt, das überschüssige Gefälle fällt ganz an R_in ab: 30 − 12.7 = 17.3'
          ],
          last: 'Wasserfluss = 17.3 ÷ 10 kΩ = <b>1.73 mA</b> (auf der Seite 1.73 mA).',
          a: 'Ergebnis: Ohne Schutz wird die Grenze um 17.7 überschritten; mit Schutz wird bei 12.7 geklemmt, der Wasserfluss beträgt 1.73 mA und wird vom dünnen Strombegrenzungsrohr limitiert.'
        }
      },
      {
        q: '+5-V-Einfachversorgung, 2.5-V-Bias, Verstärkung 11, Eingangsspitze 0.2 V. Der Ausgangshub eines gewöhnlichen OPV liegt bei 2.5 ± 1.0 V, beim Rail-to-Rail-OPV bei 2.5 ± 2.45 V. Bestimme für beide OPV die maximale Eingangsamplitude ohne Begrenzung und sage, ob der gewöhnliche OPV bei 0.2 V Eingang begrenzt.',
        steps: [
          'Gewöhnlicher OPV: maximale Eingangsamplitude = 1.0 V ÷ 11 = <b>90.9 mV</b>',
          'Rail-to-Rail: maximale Eingangsamplitude = 2.45 V ÷ 11 = <b>223 mV</b> (2.45/11 = 222.7 mV)',
          'Bei 0.2 V Eingang ist die ideale Ausgangsamplitude = 11 × 0.2 = 2.2 V'
        ],
        last: '2.2 V ist größer als die 1.0 V des gewöhnlichen OPV, also wird begrenzt; der Anteil der begrenzten Zeit = 1 − (2/π)·arcsin(1.0/2.2) ≈ <b>70%</b> (auf der Seite etwa 70 %). Beim Rail-to-Rail-OPV ist 2.45 V größer als 2.2 V, dort wird nicht begrenzt.',
        a: 'Ergebnis: Der gewöhnliche OPV verarbeitet höchstens 91 mV ohne Begrenzung, bei 0.2 V ist er etwa 70 % der Zeit begrenzt; der Rail-to-Rail-OPV schafft maximal 223 mV, 0.2 V kommen unverändert durch. Der Bias sorgt nur dafür, dass die negative Halbwelle überhaupt Platz hat; wie weit der Ausgang schwingen kann, entscheidet der OPV.',
        S: {
          q: 'Eine Pumpe mit +5, als halbe Höhe sind 2.5 vorgespannt, Verstärkung 11, der Kolben drückt mit 0.2 V. Ein gewöhnliches Ventil kann am Ausgang nur 2.5 ± 1.0 schwingen, ein Rail-to-Rail-Ventil 2.5 ± 2.45. Bestimme für beide Ventile die maximale Anregung ohne Begrenzung; wird das gewöhnliche Ventil bei 0.2 V begrenzt?',
          steps: [
            'Gewöhnliches Ventil: maximale Anregung = 1.0 ÷ 11 = <b>90.9 mV</b>',
            'Rail-to-Rail-Ventil: maximale Anregung = 2.45 ÷ 11 ≈ <b>223 mV</b>',
            'Bei 0.2 V Anregung ist die ideale Schwingungsamplitude = 11 × 0.2 = 2.2'
          ],
          last: '2.2 ist größer als die 1.0 des gewöhnlichen Ventils, es wird also begrenzt, und zwar etwa <b>70%</b> der Zeit (auf der Seite etwa 70 %); beim Rail-to-Rail-Ventil ist 2.45 größer als 2.2, es geht unverändert durch.',
          a: 'Ergebnis: Das gewöhnliche Ventil schafft maximal 91 mV, bei 0.2 V Anregung ist es etwa 70 % der Zeit begrenzt; das Rail-to-Rail-Ventil schafft maximal 223 mV. Ein vorgespannter halber Wasserstand heißt noch nicht, dass nicht begrenzt wird.'
        }
      }
    ]
  },
  18: {
    t: 'Fehlersuche und Messung',
    src: 'Die Zahlen stammen aus den Schritten 2, 4 und 6 von Kapitel 18 (10 V an einem 1-MΩ/1-MΩ-Teiler, Multimeter mit 10 MΩ, auf der Seite werden 4.76 V gemessen; ×10-Tastkopf R_1 = 9 MΩ, R_2 = 1 MΩ, C_2 = 135 pF, bei 12 pF werden auf der Seite 82% gemessen; ein 100-MHz-Oszilloskop betrachtet eine 5-ns-Flanke, auf der Seite werden 6.1 ns gemessen).',
    items: [
      {
        q: '10 V werden durch R_1 = R_2 = 1 MΩ geteilt; am Messpunkt liegen theoretisch 5.00 V. Du misst mit einem Multimeter mit 10 MΩ Eingangswiderstand. Was liest du ab, und wie groß ist der Fehler?',
        steps: [
          'Die 10 MΩ des Messgeräts liegen parallel zum unteren 1 MΩ: 1 MΩ ∥ 10 MΩ = <b>0.909 MΩ</b>',
          'Ablesewert = 10 × 0.909/(1 + 0.909) = <b>4.76 V</b>',
          'Fehler = 4.76/5.00 − 1 = <b>−4.8%</b>'
        ],
        a: 'Ablesewert 4.76 V, etwa 4.8% unter dem theoretischen Wert. Der Seitenwert ist 4.76 V, das passt. Der Ersatzwiderstand am Messpunkt (0.5 MΩ) ist nur 20-mal kleiner als der Eingangswiderstand des Messgeräts (10 MΩ), und schon zieht das Messgerät den Messpunkt deutlich herunter; bei einem 100-kΩ-Teiler beträgt der Fehler nur noch etwa 0.5%.',
        S: {
          q: 'Eine große Pumpe mit 10 speist über zwei dünne 1-MΩ-Rohre einen Wasserstandsteiler; am Messpunkt wären es 5.00. Schließt du einen Wasserzähler mit 10 MΩ Messrohr an, was liest du ab, und um wie viel Prozent sinkt der Wert?',
          steps: [
            'Das Messrohr mit 10 MΩ liegt parallel zum unteren 1 MΩ; Gesamtwiderstand = <b>0.909 MΩ</b>',
            'Ablesewert = 10 × 0.909/(1 + 0.909) = <b>4.76</b>',
            'Gefallen um 4.76/5.00 − 1 = <b>−4.8%</b>'
          ],
          a: 'Ablesewert 4.76, gefallen um etwa 4.8%. Der Seitenwert ist 4.76, das passt. Je dicker das Auslaufrohr am Messpunkt, desto kleiner der Einfluss des Wasserzählers, der davon „trinkt“.'
        }
      },
      {
        q: 'In einem ×10-Tastkopf gilt R_1 = 9 MΩ, am Oszilloskopeingang R_2 = 1 MΩ ∥ C_2 = 135 pF. Bestimme die Kompensationskapazität C_1; wird C_1 auf 12 pF eingestellt, welchen Bruchteil des Sollwerts zeigt die Anzeige unmittelbar beim Flankensprung?',
        steps: [
          'Kompensationsbedingung R_1·C_1 = R_2·C_2, also C_1 = R_2·C_2/R_1 = 1 MΩ × 135 pF ÷ 9 MΩ = <b>15 pF</b>',
          'Bei C_1 = 12 pF wirkt unmittelbar an der Flanke nur der kapazitive Teiler: 12/(12 + 135) = <b>0.0816</b>',
          'Der richtige Teilerbruch wäre 1/10 = 0.1'
        ],
        last: '0.0816 ÷ 0.1 = <b>82%</b> (Seite 82%): Die Flanke erreicht zunächst nur 82% des Sollwerts und kriecht dann langsam hoch; die Spitze der Rechteckwelle „sackt ab“.',
        a: 'Fazit: Nur C_1 = 15 pF ist genau richtig; 12 pF sind unterkompensiert, die Flanke erreicht nur 82%, die Spitze sackt ab; 18 pF sind überkompensiert, 118%, mit einer Spitze an der Flanke.',
        S: {
          q: 'In einem ×10-Tastkopf ist das große dünne Rohr R_1 = 9 MΩ, der Oszilloskopeingang ein dünnes Rohr R_2 = 1 MΩ mit kleinem Becken C_2 = 135 pF. Bestimme das verstellbare kleine Becken C_1, das die Rechteckwelle flach macht; wird es auf 12 pF gestellt, welchen Bruchteil des Sollwerts zeigt die Anzeige unmittelbar beim Flankensprung?',
          steps: [
            'Beide Seiten brauchen dasselbe Verhältnis: C_1 = R_2·C_2/R_1 = 1 MΩ × 135 pF ÷ 9 MΩ = <b>15 pF</b>',
            'Bei C_1 = 12 pF beträgt der Anteil unmittelbar an der Flanke = 12/(12 + 135) = <b>0.0816</b>',
            'Der richtige Anteil wäre 1/10 = 0.1'
          ],
          last: '0.0816 ÷ 0.1 = <b>82%</b> (Seite 82%): Die Flanke erreicht zunächst nur 82% des Sollwerts, die Spitze der Rechteckwelle sackt ab.',
          a: 'Fazit: 15 pF sind genau richtig; 12 pF sind zu klein eingestellt, nur 82%, die Spitze sackt ab; 18 pF sind zu groß eingestellt, 118%, mit Spitze.'
        }
      },
      {
        q: 'Ein Oszilloskop hat 100 MHz Bandbreite und misst eine Flanke mit echter Anstiegszeit 5 ns. Welche Anstiegszeit zeigt der Bildschirm? Etwa welche höchste Frequenzkomponente hat diese Flanke, und wie groß sollte die Oszilloskop-Bandbreite sein?',
        steps: [
          'Eigene Anstiegszeit des Oszilloskops t_r = 0.35/BW = 0.35 ÷ 100 MHz = <b>3.5 ns</b>',
          'Anzeigewert = √(5² + 3.5²) = √37.25 = <b>6.1 ns</b> (22% zu viel)',
          'Höchste Frequenzkomponente der Flanke ≈ 0.35/5 ns = <b>70 MHz</b>'
        ],
        last: 'Die Bandbreite sollte ≥ 3 bis 5 × 70 MHz = <b>210 bis 350 MHz</b> betragen (auf der Seite zeigt 100 MHz 6.1 ns, 350 MHz zeigen 5.1 ns).',
        a: 'Fazit: Ein 100-MHz-Oszilloskop zeigt eine 5-ns-Flanke als etwa 6.1 ns, 22% zu viel; für genaue Messungen wählst du die Bandbreite mindestens 3- bis 5-mal so groß wie die höchste Frequenzkomponente, also 210 bis 350 MHz.',
        S: {
          q: 'Ein Wasserstands-Schreiber mit 100 MHz soll eine echte schnelle Flanke von 5 ns aufzeichnen. Welche Anstiegszeit zeigt er? Etwa welche schnellste Komponente steckt in dieser Flanke, und wie groß sollte die Bandbreite des Schreibers sein?',
          steps: [
            'Der Schreiber selbst braucht 0.35 ÷ 100 MHz = <b>3.5 ns</b>, um einem Sprung zu folgen',
            'Anzeigewert = √(5² + 3.5²) = √37.25 = <b>6.1 ns</b> (22% zu langsam)',
            'Schnellste Komponente in der Flanke ≈ 0.35/5 ns = <b>70 MHz</b>'
          ],
          last: 'Die Bandbreite sollte mindestens 3- bis 5-mal 70 MHz = <b>210 bis 350 MHz</b> betragen (auf der Seite zeigt 100 MHz 6.1 ns, 350 MHz zeigen 5.1 ns).',
          a: 'Fazit: Ein 100-MHz-Schreiber zeichnet eine 5-ns-Flanke als etwa 6.1 ns auf, 22% zu langsam; um genau aufzuzeichnen, sollte die Bandbreite mindestens 3- bis 5-mal die schnellste Komponente betragen.'
        }
      }
    ]
  },
  19: {
    t: 'Signalaufbereitungskette und ADC',
    src: 'Die Zahlen stammen aus den Schritten 2, 4 und 6 von Kapitel 19 (Wägezelle Vollausschlag 10 mV, Instrumentenverstärker G = 330, 12-Bit-ADC 0–3.3 V, bei 3 kg werden auf der Seite Code 2458 gemessen; 5 mV Störung bei 50 Hz, mit RC erster Ordnung bleiben auf der Seite 0.98 mV, etwa 402 Codes; Referenzdrift +0.1%, auf der Seite wird bei Vollausschlag Code 4091.9 gemessen).',
    items: [
      {
        q: 'Eine Wägezelle hat bei Vollausschlag 10 mV (5 kg), der Instrumentenverstärker G = 330, der ADC 12 Bit, 0–3.3 V. Lege 3 kg auf und bestimme Sensorausgang, verstärkte Spannung und Code.',
        steps: [
          '3 kg sind 3/5 = 60% des Vollausschlags: Sensorausgang = 10 mV × 0.6 = <b>6.0 mV</b>',
          'Nach der Verstärkung = 6.0 mV × 330 = <b>1.98 V</b>',
          'Code = 1.98 V ÷ 3.3 V × 4096 = 2457.6, gerundet <b>2458</b>'
        ],
        a: 'Sensor 6.0 mV, verstärkt 1.98 V, Code 2458. Der Seitenwert ist 2458, das passt. Jeder Code entspricht etwa 1.22 g.',
        S: {
          q: 'Eine 5-kg-Waage: Der kleine Kolben drückt bei Vollausschlag 10 mV heraus, das Verstärkerventil verstärkt 330-fach, das Messlineal hat 12 Bit und einen Bereich von 3.3 V. Lege 3 kg auf: Wie hoch steigt der Wasserstand, und welche Teilung liest du ab?',
          steps: [
            '3 kg sind 60% des Vollausschlags: Der kleine Kolben drückt 10 mV × 0.6 = <b>6.0 mV</b> heraus',
            '330-fach verstärkt: 6.0 mV × 330 = <b>1.98 V</b>',
            'Teile = 1.98 ÷ 3.3 × 4096 = 2457.6, gerundet <b>2458</b>'
          ],
          a: '6.0 mV, verstärkt 1.98 V, abgelesene Teilung 2458. Der Seitenwert ist 2458, das passt. Eine Teilung entspricht etwa 1.22 g.'
        }
      },
      {
        q: 'Am Sensor liegen 5 mV Störung bei 50 Hz; nach Verstärkung mit G = 330 geht sie in einen RC-Tiefpass erster Ordnung (f₀ ≈ 10 Hz). Bestimme die Dämpfung bei 50 Hz, den Rest am Sensor und wie viele Codes das sind (12 Bit, 3.3 V).',
        steps: [
          '50 Hz sind 5-mal f₀: |A| = 1/√(1 + 5²) = <b>0.196</b>',
          'Rest am Sensor = 5 mV × 0.196 = <b>0.98 mV</b>, fast 10% des Vollausschlags von 10 mV',
          'Am Verstärkerausgang = 5 mV × 330 = 1.65 V, nach erster Ordnung 0.32 V, geteilt durch 1 LSB (0.806 mV) ≈ <b>400 Codes</b>'
        ],
        a: 'Übrig bleiben 0.196-fach, 0.98 mV am Sensor, etwa 400 Codes (Seite 402). Eine Stufe reicht nicht; nimm eine zweite Ordnung (0.040, etwa 82 Codes) plus digitale Mittelung.',
        S: {
          q: 'Am Ende des kleinen Kolbens gibt es ein 5-mV-Schwanken bei 50 Hz; nach 330-facher Verstärkung geht es in ein dünnes Rohr mit Gummimembran (Knick etwa 10 Hz). Auf welchen Bruchteil wird das Schwanken gedrückt? Wie viel bleibt am Kolbenende? Wie vielen Teilungen des Messlineals entspricht das?',
          steps: [
            '50 Hz sind 5-mal der Knick: gedrückt auf 1/√(1 + 5²) = <b>0.196</b>',
            'Am Kolbenende bleiben 5 mV × 0.196 = <b>0.98 mV</b>, fast 10% des Vollausschlags von 10 mV',
            'Nach der Verstärkung schwankt es mit 5 mV × 330 = 1.65 V, nach dem Drücken 0.32 V, geteilt durch eine Teilung 0.806 mV ≈ <b>400 Teile</b>'
          ],
          a: 'Gedrückt auf 0.196-fach, am Kolbenende bleiben 0.98 mV, etwa 400 Teile schwanken (Seite 402). Eine Stufe reicht nicht, du brauchst zwei (0.040, etwa 82 Teile) plus Mittelung.'
        }
      },
      {
        q: 'Ein 12-Bit-ADC: Die Referenzspannung driftet um +0.1%. Welcher Code kommt bei Vollausschlag 3.3 V heraus, und um wie viele LSB ist er zu klein? Und bei 3 kg (1.98 V)?',
        steps: [
          'Vollausschlag: Code = 4096 ÷ 1.001 = <b>4091.9</b>, zu klein um 4096 − 4091.9 = <b>4.1</b> LSB',
          '3 kg: idealer Code 2457.6, nach Drift 2457.6 ÷ 1.001 = 2455.1, <b>2.5</b> Codes zu wenig'
        ],
        last: '2.5 Codes × 1.22 g ≈ <b>3 g</b> (Seite: Vollausschlag 4091.9, bei 3 kg 2.5 Codes zu wenig).',
        a: 'Bei Vollausschlag etwa 4.1 LSB zu klein, bei 3 kg etwa 2.5 Codes zu wenig, etwa 3 g. Mit einem 12-Bit-ADC und einer 0.1%-Referenz sind die untersten 2 Bits bereits unbrauchbar.',
        S: {
          q: 'Ein 12-Bit-Messlineal: Die Skalenplatte (Referenz) ist um 0.1% gedehnt. Was liest du bei vollem Wasserstand (3.3 V)? Wie viele Teile zu wenig? Und bei 3 kg (1.98 V)?',
          steps: [
            'Voll: Ablesewert = 4096 ÷ 1.001 = <b>4091.9</b>, zu wenig um 4096 − 4091.9 = <b>4.1</b> Teile',
            '3 kg: normal 2457.6, mit der längeren Platte 2457.6 ÷ 1.001 = 2455.1, <b>2.5</b> Teile zu wenig'
          ],
          last: '2.5 Teile × 1.22 g ≈ <b>3 g</b> (Seite: voll 4091.9, bei 3 kg 2.5 Teile zu wenig).',
          a: 'Bei Vollausschlag etwa 4.1 Teile zu wenig, bei 3 kg etwa 2.5 Teile zu wenig, etwa 3 g. Bei 0.1% Drift der Skalenplatte sind die untersten 2 Teile bereits unbrauchbar.'
        }
      }
    ]
  }
});
