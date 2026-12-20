/* 第 5–10 章的"算一算"三题渐隐（格式见 practice.js 文件头）。
   数字全部在页面上实测：用各章"自己玩"沙盒步改参数后读 W.info / P.cu；手算与页面读数的差在题里写明。 */
Object.assign(window.Practice = window.Practice || {}, {
  5: {
    t: 'Spannungsteilerbias',
    src: 'Die Zahlen stammen aus Kapitel 5: Schritt 3 (R_b1 = 30 kΩ, I_CQ = 1.81 mA, U_CEQ = 4.39 V; nach Wechsel auf β = 200: I_CQ = 1.87 mA; ohne C_e: A_u ≈ −1.2); nach Ändern auf R_b1 = 40 kΩ sowie auf R_b1 = 20 kΩ, R_e = 2.2 kΩ wurden die beiden Parametersätze im „Selbst spielen“ neu gemessen. U_BE wird mit 0.7 V angenommen, auf der Seite real etwa 0.67 V; außerdem zweigt der Basisstrom ein wenig vom Spannungsteilerpunkt ab, sodass U_B etwas unter 3 V liegt (Seite 2.86 V). Deshalb ist das handgerechnete I_CQ um etwa 5 % zu groß.',
    items: [
      {
        q: 'V_CC = 12 V, R_b1 = 30 kΩ, R_b2 = 10 kΩ, R_e = 1.2 kΩ, R_C = 3 kΩ, R_L = 3 kΩ, β = 100, U_BE ≈ 0.7 V. Bestimme U_BQ, I_CQ, U_CEQ und dann A_u ohne C_e.',
        steps: [
          'U_BQ ≈ R_b2/(R_b1 + R_b2)·V_CC = 10/(30 + 10) × 12 V = <b>3.0 V</b> (Seite 2.86 V: Der Basisstrom zweigt ein wenig vom Spannungsteilerpunkt ab)',
          'I_EQ = (U_BQ − U_BEQ)/R_e = (3.0 − 0.7) V / 1.2 kΩ ≈ <b>1.9 mA</b>, I_CQ ≈ I_EQ ≈ <b>1.9 mA</b> (Seite 1.81 mA, Unterschied etwa 5 %)',
          'U_CEQ ≈ V_CC − I_CQ(R_C + R_e) = 12 − 1.9 mA × 4.2 kΩ ≈ <b>4.0 V</b> (Seite 4.39 V, Unterschied 0.4 V, ebenfalls weil U_B etwas unter 3 V liegt). Bis zur Sättigung sind es noch mehrere Volt, also Verstärkerbereich',
          'Ohne C_e: r_be ≈ 26 mV / I_BQ = 26 mV / 19 µA ≈ 1.37 kΩ, R_L′ = R_C ∥ R_L = 1.5 kΩ; A_u = −β·R_L′ / [r_be + (1+β)R_e] = −100 × 1.5 / (1.37 + 101 × 1.2) ≈ <b>−1.2</b> (Seite −1.2)'
        ],
        a: 'Ergebnis: Der Q-Punkt liegt bei I_CQ ≈ 1.9 mA und U_CEQ ≈ 4 V; ohne C_e ist A_u ≈ −1.2 – stabil, aber kaum verstärkend. Nun setze β = 200: In der Formel kommt β gar nicht vor, auf der Seite steigt I_CQ nur von 1.81 mA auf 1.87 mA (etwa +3 %), während sich der Wert bei fester Vorspannung verdoppeln würde.',
        S: {
          q: 'Pumpe 12 V; über dem Steueranschluss ein dünnes Rohr R_b1 = 30 kΩ, darunter ein Ablassrohr R_b2 = 10 kΩ; Auslassrohr R_e = 1.2 kΩ, Zulaufrohr am Ventileingang R_C = 3 kΩ, Lastrohr stromab 3 kΩ, das Ventil verstärkt 100-fach. Bestimme den Wasserstand am Steueranschluss, den Ruhestrom im großen Rohr und das Gefälle über dem Ventil und dann die Verstärkung ohne Umgehungsmembran.',
          steps: [
            'Wasserstand am Steueranschluss = 12 V × 10/(30 + 10) = <b>3.0 V</b> (die beiden dünnen Rohre „teilen“ den Wasserstand im Verhältnis ihrer Längen; Seite 2.86 V, weil der Steueranschluss noch ein kleines Bisschen Wasser abzweigt)',
            'Wasserstand am Auslass = 3.0 − 0.7 = 2.3 V, Strom im großen Rohr = Wasserstand am Auslass ÷ Auslassrohr = 2.3 V ÷ 1.2 kΩ ≈ <b>1.9 mA</b> (Seite 1.81 mA, Unterschied etwa 5 %)',
            'Gefälle über dem Ventil = 12 − 1.9 mA × (3 + 1.2) kΩ ≈ <b>4.0 V</b> (Seite 4.39 V; der Unterschied kommt daher, dass der Wasserstand am Steueranschluss etwas unter 3 V liegt). Es bleiben noch mehrere Volt Gefälle, das Ventil ist nicht am Anschlag',
            'Ohne Umgehungsmembran: Verstärkung ≈ parallelgeschaltetes Zulauf- und Lastrohr (1.5 kΩ) ÷ Auslassrohr (1.2 kΩ) ≈ <b>1.2-fach</b> (Seite 1.2, Richtung umgekehrt)'
          ],
          a: 'Ergebnis: Der Ruhestrom beträgt etwa 1.9 mA, das Ventilgefälle etwa 4 V; ohne Umgehungsmembran wird nur etwa 1.2-fach verstärkt. Tauschst du das Ventil gegen ein lockereres (200-fach): Der Strom steigt nur von 1.81 mA auf 1.87 mA, denn der Strom hängt nur vom Auslassrohr ab, nicht davon, wie locker das Ventil sitzt.'
        }
      },
      {
        q: 'Dieselbe Schaltung, nur R_b1 wird auf 40 kΩ geändert. Bestimme den Q-Punkt und erkläre, wie sich I_CQ ungefähr ändert, wenn du den Transistor gegen einen mit β = 200 tauschst.',
        steps: [
          'U_BQ = 10/(40 + 10) × 12 V = <b>2.4 V</b>',
          'I_EQ = (2.4 − 0.7) V / 1.2 kΩ ≈ <b>1.4 mA</b>, also I_CQ ≈ <b>1.4 mA</b> (Seite 1.34 mA)'
        ],
        last: 'U_CEQ = V_CC − I_CQ(R_C + R_e) = 12 − 1.4 mA × 4.2 kΩ ≈ <b>6.1 V</b> (Seite 6.35 V, Unterschied etwa 4 %). Das liegt genau etwa in der Mitte von V_CC: Das Signal hat nach oben und unten Reserve.',
        a: 'Ergebnis: Der Q-Punkt liegt bei 1.4 mA und etwa 6 V. In der Formel steht kein β; tauschst du also auf β = 200, bewegt sich I_CQ kaum: Seite 1.34 mA → 1.39 mA (+4 %); bei fester Vorspannung würde sich I_C beim selben Tausch verdoppeln.',
        S: {
          q: 'Dieselbe Wasseranlage, nur das obere dünne Rohr am Steueranschluss wird gegen 40 kΩ getauscht. Bestimme den Ruhestrom und das Ventilgefälle und erkläre, wie sich der Strom ungefähr ändert, wenn du ein lockereres Ventil (200-fach) einsetzt.',
          steps: [
            'Wasserstand am Steueranschluss = 12 V × 10/(40 + 10) = <b>2.4 V</b>',
            'Wasserstand am Auslass = 2.4 − 0.7 = 1.7 V, Strom = 1.7 V ÷ 1.2 kΩ ≈ <b>1.4 mA</b> (Seite 1.34 mA)'
          ],
          last: 'Gefälle über dem Ventil = 12 − 1.4 mA × (3 + 1.2) kΩ ≈ <b>6.1 V</b> (Seite 6.35 V, Unterschied etwa 4 %). Es liegt zwischen Pumpe und Becken: Das Wackeln hat nach oben und unten Reserve.',
          a: 'Ergebnis: Der Strom beträgt etwa 1.4 mA, das Gefälle etwa 6 V. Der Strom hängt nur vom Wasserstand am Steueranschluss und vom Auslassrohr ab, nicht davon, wie locker das Ventil sitzt. Mit dem lockereren Ventil steigt der Strom auf der Seite nur von 1.34 mA auf 1.39 mA (+4 %); bei fester Vorspannung würde sich der Strom beim selben Ventiltausch verdoppeln.'
        }
      },
      {
        q: 'Noch ein Parametersatz: R_b1 = 20 kΩ, R_b2 = 10 kΩ, R_e = 2.2 kΩ, sonst nichts geändert (V_CC = 12 V, R_C = R_L = 3 kΩ, β = 100). Bestimme U_BQ, I_CQ, U_CEQ und dann A_u ohne C_e.',
        steps: [
          'U_BQ = 10/(20 + 10) × 12 V = <b>4.0 V</b> (Seite 3.90 V)',
          'I_EQ = (4.0 − 0.7) V / 2.2 kΩ = <b>1.5 mA</b>, I_CQ ≈ <b>1.5 mA</b> (Seite 1.46 mA)',
          'U_CEQ = 12 − 1.5 mA × (3 + 2.2) kΩ = 12 − 7.8 = <b>4.2 V</b> (Seite 4.40 V)',
          'Ohne C_e: A_u ≈ −R_L′/R_e = −1.5 kΩ / 2.2 kΩ ≈ <b>−0.68</b> (Seite −0.7). Genauere Formel: −β·R_L′/[r_be + (1+β)R_e] mit r_be ≈ 26 mV/15 µA ≈ 1.7 kΩ: −150/(1.7 + 222) ≈ −0.67, passt'
        ],
        a: 'Ergebnis: Der Q-Punkt liegt bei I_CQ ≈ 1.5 mA und U_CEQ ≈ 4.2 V (im Verstärkerbereich); ohne C_e ist |A_u| < 1 – je größer R_e, desto stabiler, aber auch desto weniger Verstärkung. Mit C_e wird A_u = −β·R_L′/r_be ≈ −100 × 1.5 / 1.7 ≈ −87, auf der Seite −82 (dort ist I_CQ etwas kleiner und r_be etwas größer, Unterschied etwa 5 %).',
        S: {
          q: 'Noch ein Parametersatz: oberes dünnes Rohr 20 kΩ, unteres Ablassrohr 10 kΩ, das Auslassrohr wird gegen 2.2 kΩ getauscht, sonst nichts geändert (Pumpe 12 V, Zulauf- und Lastrohr beide 3 kΩ, Ventil 100-fach). Bestimme Wasserstand am Steueranschluss, Ruhestrom, Ventilgefälle und dann die Verstärkung ohne Umgehungsmembran.',
          steps: [
            'Wasserstand am Steueranschluss = 12 V × 10/(20 + 10) = <b>4.0 V</b> (Seite 3.90 V)',
            'Wasserstand am Auslass = 4.0 − 0.7 = 3.3 V, Strom = 3.3 V ÷ 2.2 kΩ = <b>1.5 mA</b> (Seite 1.46 mA)',
            'Gefälle über dem Ventil = 12 − 1.5 mA × (3 + 2.2) kΩ = 12 − 7.8 = <b>4.2 V</b> (Seite 4.40 V)',
            'Ohne Umgehungsmembran: Verstärkung ≈ parallelgeschaltetes Zulauf- und Lastrohr (1.5 kΩ) ÷ Auslassrohr (2.2 kΩ) ≈ <b>0.68-fach</b> (Seite 0.7)'
          ],
          a: 'Ergebnis: Der Strom beträgt etwa 1.5 mA, das Gefälle etwa 4.2 V; ohne Umgehungsmembran ist das Auslassrohr noch dicker (länger) als die Zulaufseite, das Wackeln wird nicht einmal 1-fach verstärkt. Je länger das Auslassrohr, desto stabiler und desto weniger Verstärkung. Mit Umgehungsmembran nimmt das Wackeln den Umweg und entweicht, die Verstärkung kommt auf etwa das 87-Fache zurück (Seite 82, Unterschied etwa 5 %).'
        }
      }
    ]
  },

  6: {
    t: 'Die drei Grundschaltungen',
    src: 'Die Zahlen stammen aus Kapitel 6: Schritt 2 (Emitterschaltung, R_s = 20 kΩ, u_i/u_s = 6%, A_u ≈ −103), Schritt 5 (Kollektorschaltung mit 100 Ω Last, A_u = 0.87), Schritt 7 (Basisschaltung, R_s = 50 Ω, u_i/u_s = 22%, A_u ≈ 104); Aufgabe 3 wurde im „Selbst spielen“ mit R_s = 200 Ω und R_L = 6 kΩ an der Basisschaltung neu gemessen. Der Ruhepunkt liegt bei I_CQ ≈ 1.8 mA, also r_be ≈ 26 mV / 18 µA ≈ 1.4 kΩ (β = 100, R_C = R_L = 3 kΩ, R_e = 1.2 kΩ, R_b1 ∥ R_b2 = 7.5 kΩ).',
    items: [
      {
        q: 'Emitterschaltung mit R_C = R_L = 3 kΩ, R_b1 ∥ R_b2 = 7.5 kΩ, β = 100, r_be ≈ 1.4 kΩ. Die Signalquelle hat einen Innenwiderstand R_s = 20 kΩ (so „kraftlos“ wie ein Piezoelement). Bestimme den Eingangswiderstand R_i, u_i/u_s, A_u sowie u_o/u_s von der Signalquelle aus gerechnet.',
        steps: [
          'R_i = R_b1 ∥ R_b2 ∥ r_be = 7.5 kΩ ∥ 1.4 kΩ ≈ <b>1.18 kΩ</b>',
          'u_i/u_s = R_i/(R_s + R_i) = 1.18 / (20 + 1.18) ≈ <b>5.6%</b> (Seite 6%)',
          'A_u = −β(R_C ∥ R_L)/r_be = −100 × 1.5 kΩ / 1.4 kΩ ≈ <b>−107</b> (Seite −103, Unterschied 4 %, weil r_be als 1.4 kΩ angenommen wurde)'
        ],
        a: 'Von der Signalquelle aus: u_o/u_s = A_u × u_i/u_s ≈ −107 × 0.056 ≈ <b>−6</b>, auf der Seite ebenfalls −6. Die Schaltung selbst verstärkt über 100-fach, doch die Quelle ist zu „kraftlos“: Nur etwa 6 % kommen an die Basis. Das löst erst eine Kollektorschaltung als erste Stufe.',
        S: {
          q: 'Wasserkreis der Emitterschaltung: Zulaufrohr und Lastrohr sind beide 3 kΩ, die beiden Vorspannungsrohre parallel ergeben 7.5 kΩ, das Ventil verstärkt 100-fach, der „Widerstand“ am Steueranschluss beträgt etwa 1.4 kΩ. Der Kolben drückt jetzt durch ein sehr dünnes Rohr (20 kΩ). Bestimme, wie leicht sich der Steueranschluss vom Kolben aus drücken lässt (Eingangswiderstand), wie viel vom Wackeln hineinkommt, wie stark das Ventil selbst verstärkt und wie stark insgesamt vom Kolben aus verstärkt wird.',
          steps: [
            'Am Steueranschluss gibt es drei Abflusswege: die beiden Vorspannungsrohre und das Ventil selbst; parallel: 7.5 kΩ und 1.4 kΩ ≈ <b>1.18 kΩ</b> – der Steueranschluss lässt sich sehr leicht drücken, kaum wird gedrückt, fließt das Wasser schon ab',
            'Das 20-kΩ-Rohr und 1.18 kΩ teilen den Druck in Reihe: Der Anteil am Steueranschluss = 1.18 ÷ (20 + 1.18) ≈ <b>5.6%</b> (Seite 6%)',
            'Das Ventil selbst verstärkt = 100 × parallelgeschaltetes Zulauf- und Lastrohr (1.5 kΩ) ÷ Widerstand am Steueranschluss (1.4 kΩ) ≈ <b>107-fach</b> (Seite 103, Richtung umgekehrt)'
          ],
          a: 'Vom Kolben aus beträgt die Verstärkung 107 × 5.6% ≈ <b>6-fach</b>, auf der Seite ebenfalls 6. Das Ventil selbst verstärkt über hundertfach, doch der Steueranschluss lässt sich zu leicht drücken: Das meiste Wackeln aus dem dünnen Rohr geht unterwegs verloren, nur etwa 6 % bleiben übrig.'
        }
      },
      {
        q: 'Kollektorschaltung (Emitterfolger): im Leerlauf A_u ≈ 0.98, R_s = 50 Ω, R_b1 ∥ R_b2 = 7.5 kΩ, R_e = 1.2 kΩ, β = 100, r_be ≈ 1.4 kΩ. Schließe eine schwere Last R_L = 100 Ω an und bestimme das belastete A_u; vergleiche es mit der Emitterschaltung an ebenfalls 100 Ω.',
        steps: [
          'R_s′ = R_s ∥ R_b ≈ 50 Ω ∥ 7.5 kΩ ≈ <b>50 Ω</b>',
          'R_o = R_e ∥ [(r_be + R_s′)/(1+β)] = 1.2 kΩ ∥ [(1400 + 50)/101 Ω] = 1.2 kΩ ∥ 14.4 Ω ≈ <b>14 Ω</b> (im Buch etwa 15 Ω)'
        ],
        last: 'Mit Last: A_u = A_u (Leerlauf) × R_L/(R_L + R_o) = 0.98 × 100/(100 + 14) ≈ <b>0.86</b> (Seite 0.87).',
        a: 'Ergebnis: Die Kollektorschaltung fällt mit 100 Ω nur von 0.98 auf 0.86. Bei der Emitterschaltung ist R_o ≈ R_C = 3 kΩ, im Leerlauf −β·R_C/r_be = −214, mit Last −214 × 100/3100 ≈ <b>−7</b> (Seite −7): Mit einer schweren Last bricht die Emitterschaltung fast zusammen, die Kollektorschaltung hält noch.',
        S: {
          q: 'Wasserkreis der Kollektorschaltung (Emitterfolger): Im Leerlauf folgt der Wasserstand am Ausgang dem Steueranschluss, mit 0.98-facher Verstärkung; der Kolben drückt durch ein 50-Ω-Rohr, die beiden Vorspannungsrohre parallel ergeben 7.5 kΩ, das Auslassrohr hat 1.2 kΩ, das Ventil verstärkt 100-fach, der Widerstand am Steueranschluss beträgt etwa 1.4 kΩ. Stromabwärts wird ein dickes Ablassrohr von 100 Ω angeschlossen; bestimme die Verstärkung mit Last und vergleiche mit der Emitterschaltung an demselben Ablassrohr.',
          steps: [
            'Der Gesamtwiderstand am Steueranschluss ≈ das 50-Ω-Rohr parallel zu 7.5 kΩ ≈ <b>50 Ω</b>',
            'Der „Ausgangswiderstand“ vom Ausgang zurück gesehen = Auslassrohr 1.2 kΩ parallel zu [(1400 + 50) ÷ 101] Ω: Der Widerstand auf der Steuerseite wird um den Faktor (1+β) verkleinert und beträgt nur noch 14.4 Ω; parallel ergibt das ≈ <b>14 Ω</b> (im Buch etwa 15 Ω)'
          ],
          last: 'Das dicke Ablassrohr und der „Ausgangswiderstand“ von 14 Ω teilen den Druck in Reihe: Verstärkung mit Last = 0.98 × 100 ÷ (100 + 14) ≈ <b>0.86-fach</b> (Seite 0.87).',
          a: 'Ergebnis: Die Kollektorschaltung fällt am dicken Ablassrohr nur von 0.98 auf 0.86. Bei der Emitterschaltung ist der „Ausgangswiderstand“ das Zulaufrohr von 3 kΩ; im Leerlauf 214-fach, mit Last 214 × 100 ÷ 3100 ≈ <b>7-fach</b> (Seite 7): Wird es stromabwärts dicker, bricht die Emitterschaltung ein, die Kollektorschaltung hält immer noch.'
        }
      },
      {
        q: 'Basisschaltung mit R_s = 200 Ω, R_L = 6 kΩ, R_C = 3 kΩ, R_e = 1.2 kΩ, β = 100, r_be ≈ 1.4 kΩ. Bestimme den Eingangswiderstand R_i, u_i/u_s, A_u und u_o/u_s von der Signalquelle aus gerechnet.',
        steps: [
          'R_i = R_e ∥ [r_be/(1+β)] = 1.2 kΩ ∥ (1400/101 Ω) = 1.2 kΩ ∥ 13.9 Ω ≈ <b>13.7 Ω</b>',
          'u_i/u_s = R_i/(R_s + R_i) = 13.7 / (200 + 13.7) ≈ <b>6.4%</b> (Seite 7%)',
          'R_L′ = R_C ∥ R_L = 3 kΩ ∥ 6 kΩ = 2 kΩ; A_u = β·R_L′/r_be = 100 × 2 kΩ / 1.4 kΩ ≈ <b>+143</b> (Seite +139, phasengleich)',
          'u_o/u_s = 143 × 0.064 ≈ <b>9.2</b> (Seite 9)'
        ],
        a: 'Ergebnis: Die Basisschaltung hat eine große, phasengleiche Verstärkung, doch ihr Eingangswiderstand beträgt nur einige zehn Ohm; von einer 200-Ω-Quelle kommen nur etwa 6 % hinein, von der Quelle aus bleiben etwa 9-fach. Die Basisschaltung passt zu Stromquellen-Signalen oder Quellen mit sehr kleinem Innenwiderstand.',
        S: {
          q: 'Wasserkreis der Basisschaltung: Der Kolben drückt durch ein 200-Ω-Rohr am Ventilausgang hinein; Zulaufrohr 3 kΩ, Lastrohr stromabwärts 6 kΩ, Auslassrohr 1.2 kΩ, das Ventil verstärkt 100-fach, der Widerstand am Steueranschluss beträgt etwa 1.4 kΩ. Bestimme, wie leicht sich das vom Ausgang her drücken lässt (Eingangswiderstand), wie viel vom Wackeln hineinkommt, wie stark das Ventil verstärkt und wie stark insgesamt vom Kolben aus verstärkt wird.',
          steps: [
            'Vom Ausgang hineingesehen: Der Widerstand am Steueranschluss wird um (1+β) verkleinert und beträgt nur noch 1400 ÷ 101 ≈ 13.9 Ω; das parallel zum Auslassrohr von 1.2 kΩ ergibt ≈ <b>13.7 Ω</b> – besonders leicht zu drücken',
            'Das 200-Ω-Rohr und 13.7 Ω teilen den Druck in Reihe: Der hineinkommende Anteil = 13.7 ÷ (200 + 13.7) ≈ <b>6.4%</b> (Seite 7%)',
            'Parallelgeschaltetes Zulauf- und Lastrohr = 3 kΩ parallel zu 6 kΩ = 2 kΩ; Verstärkung = 100 × 2 kΩ ÷ 1.4 kΩ ≈ <b>143-fach</b> (Seite 139, Richtung nicht umgekehrt)',
            'Vom Kolben aus = 143 × 6.4% ≈ <b>9-fach</b> (Seite 9)'
          ],
          a: 'Ergebnis: Der Ausgang der Basisschaltung lässt sich zu leicht drücken; das meiste Wackeln aus dem 200-Ω-Rohr geht unterwegs verloren, nur etwa 6 % bleiben übrig, vom Kolben aus nur etwa 9-fach. Sie passt zu „stromförmigen“ Signalen oder zu einem Kolben, der sehr kräftig drückt.'
        }
      }
    ]
  },

  7: {
    t: 'Differenzverstärker',
    src: 'Die Zahlen stammen aus Kapitel 7: Schritt 5 (langer Schwanz, R_e = R_c = 10 kΩ, A_d ≈ −176, U_C ≈ 6.38 V), Schritt 6 (einseitig A_c ≈ −0.49), Schritt 7 (Konstantstromquelle A_c ≈ −0.0050); die Aufgaben 2 und 3 wurden im „Selbst spielen“ mit R_e = 20 kΩ und dann mit R_c = R_e = 5 kΩ neu gemessen. V_CC = V_EE = 12 V, R_b = 1 kΩ, β = 100, U_BE ≈ 0.65 V, Ausgangswiderstand der Konstantstromquelle 1 MΩ; K_CMR einseitig: |A_d/2| ÷ |A_c1|.',
    items: [
      {
        q: 'Differenzverstärker mit langem Schwanz: V_CC = V_EE = 12 V, R_c = 10 kΩ, R_e = 10 kΩ, R_b = 1 kΩ, β = 100, U_BE ≈ 0.65 V, beide Eingänge 0 V. Bestimme je Transistor I_CQ und U_CQ, dann die gegentaktige Verstärkung A_d bei beidseitigem Ausgang, A_c1 bei einseitigem Ausgang und K_CMR; ersetze zuletzt den Schwanz durch eine Konstantstromquelle mit r_o = 1 MΩ und bestimme A_c1 erneut.',
        steps: [
          'I_tail = (V_EE − U_BEQ)/R_e = (12 − 0.65) V / 10 kΩ ≈ 1.13 mA, je Transistor I_EQ ≈ I_CQ ≈ <b>0.57 mA</b>',
          'U_CQ = V_CC − I_CQ·R_c = 12 − 0.57 mA × 10 kΩ ≈ <b>6.3 V</b> (Seite 6.38 V)',
          'I_BQ = 0.57 mA / 100 = 5.7 µA, r_be ≈ 26 mV / 5.7 µA ≈ <b>4.6 kΩ</b>',
          'Beidseitig A_d = −β·R_c/(R_b + r_be) = −100 × 10 kΩ / (1 + 4.6) kΩ ≈ <b>−179</b> (Seite −176)',
          'Einseitige Gleichtaktverstärkung A_c1 ≈ −R_c/(2R_e) = −10/20 = <b>−0.5</b> (Seite −0.49)'
        ],
        a: 'Einseitig A_d1 ≈ −89, K_CMR ≈ 89/0.5 ≈ <b>180</b> (Seite 88/0.49 ≈ 180). Mit einer 1-MΩ-Konstantstromquelle: A_c1 ≈ −R_c/(2r_o) = −10 kΩ/(2 MΩ) = <b>−0.005</b> (Seite −0.0050), K_CMR ≈ 89/0.005 ≈ <b>17,800</b>, etwa 100-mal höher.',
        S: {
          q: 'Zwei Ventile teilen sich ein langes Schwanzrohr: Beide Pumpen liefern 12 V (die obere drückt, die untere zieht nach unten), das Zulaufrohr hat 10 kΩ, das lange Schwanzrohr 10 kΩ, vor jedem Steueranschluss liegt ein 1-kΩ-Rohr, die Ventile verstärken 100-fach, beide Steueranschlüsse stehen auf Wasserstand 0. Bestimme den Ruhestrom und den Wasserstand am Eingang jedes Ventils, dann die Verstärkung bei gegensinnigem Drücken, bei gemeinsamem Drücken beider Seiten und die „Störfestigkeit“; ersetze zuletzt das lange Schwanzrohr durch eine Dosierpumpe (entspricht einem 1-MΩ-Rohr) und bestimme die Verstärkung bei gemeinsamem Drücken erneut.',
          steps: [
            'Wasserstandsunterschied über dem langen Schwanzrohr = 12 − 0.65 = 11.35 V, Gesamtstrom = 11.35 V ÷ 10 kΩ ≈ 1.13 mA; die beiden Ventile teilen ihn hälftig, jedes etwa <b>0.57 mA</b>',
            'Wasserstand am Eingang = 12 − 0.57 mA × 10 kΩ ≈ <b>6.3 V</b> (Seite 6.38 V)',
            'Der Widerstand am Steueranschluss = 26 mV ÷ 5.7 µA ≈ <b>4.6 kΩ</b> (5.7 µA ist der Strom am Steueranschluss)',
            'Gegensinnig: Der Schwanz bewegt sich nicht, jede Seite ist ein gewöhnliches Ventil; die Verstärkung des Höhenunterschieds = 100 × Zulaufrohr 10 kΩ ÷ (1 + 4.6) kΩ ≈ <b>179-fach</b> (Seite 176)',
            'Beide gemeinsam: Die beiden Ventile teilen den Schwanz; für jedes Ventil ist das, als wäre am Ausgang ein doppelt so langes Rohr (2R_e = 20 kΩ) angeschlossen; einseitige Verstärkung ≈ Zulaufrohr ÷ dieses Schwanzrohr = 10 ÷ 20 = <b>0.5-fach</b> (Seite 0.49)'
          ],
          a: 'Die einseitige „Schub-Zug“-Verstärkung beträgt etwa 89-fach, „gemeinsam“ nur 0.5-fach, das Verhältnis etwa <b>180</b>. Mit der Dosierpumpe (entspricht 1 MΩ): gemeinsam = 10 kΩ ÷ 2 MΩ = <b>0.005-fach</b> (Seite 0.0050), das Verhältnis etwa 17,800 – die Störfestigkeit steigt um etwa das 100-Fache.'
        }
      },
      {
        q: 'Derselbe Differenzverstärker, nur R_e wird auf 20 kΩ geändert (V_EE = 12 V, R_c = 10 kΩ, R_b = 1 kΩ, β = 100, U_BE ≈ 0.65 V). Bestimme je Transistor I_CQ und U_CQ sowie das beidseitige A_d, dann A_c1 und K_CMR; beurteile, ob ein größeres R_e K_CMR deutlich verbessert.',
        steps: [
          'I_tail = (12 − 0.65) V / 20 kΩ ≈ 0.57 mA, je Transistor I_CQ ≈ <b>0.28 mA</b>',
          'U_CQ = 12 − 0.28 mA × 10 kΩ ≈ <b>9.2 V</b> (Seite 9.19 V)',
          'I_BQ = 0.28 mA / 100 = 2.8 µA, r_be ≈ 26 mV / 2.8 µA ≈ <b>9.3 kΩ</b> (kleinerer Strom, größeres r_be)'
        ],
        last: 'Beidseitig A_d = −100 × 10 kΩ / (1 + 9.3) kΩ ≈ <b>−97</b> (Seite −97).',
        a: 'Gleichtakt: A_c1 ≈ −R_c/(2R_e) = −10/40 = <b>−0.25</b> (Seite −0.25), halb so groß wie vorher −0.5; doch A_d fällt auch von −176 auf −97, das einseitige K_CMR ≈ 48.5/0.25 ≈ <b>194</b> (vorher etwa 180) – kaum besser. Für ein deutlich höheres K_CMR brauchst du eine Konstantstromquelle, nicht bloß ein größeres R_e.',
        S: {
          q: 'Derselbe Wasserkreis mit zwei Ventilen, nur das lange Schwanzrohr wird auf 20 kΩ geändert (sonst nichts). Bestimme den Ruhestrom und den Wasserstand am Eingang jedes Ventils und die Verstärkung bei gegensinnigem Drücken, dann die Verstärkung bei gemeinsamem Drücken und die „Störfestigkeit“; beurteile, ob ein längeres Schwanzrohr deutlich hilft.',
          steps: [
            'Gesamtstrom = 11.35 V ÷ 20 kΩ ≈ 0.57 mA, jedes Ventil etwa <b>0.28 mA</b>',
            'Wasserstand am Eingang = 12 − 0.28 mA × 10 kΩ ≈ <b>9.2 V</b> (Seite 9.19 V)',
            'Der Widerstand am Steueranschluss = 26 mV ÷ 2.8 µA ≈ <b>9.3 kΩ</b> (kleinerer Wasserstrom, größerer Widerstand)'
          ],
          last: 'Verstärkung bei gegensinnigem Drücken = 100 × 10 kΩ ÷ (1 + 9.3) kΩ ≈ <b>97-fach</b> (Seite 97).',
          a: 'Gemeinsam: Das Schwanzrohr wird zu 2 × 20 = 40 kΩ, einseitige Verstärkung = 10 ÷ 40 = <b>0.25-fach</b> (Seite 0.25), halb so groß wie vorher; doch die Verstärkung bei gegensinnigem Drücken fällt ebenfalls von 176 auf 97, die „Störfestigkeit“ steigt nur von etwa 180 auf etwa <b>194</b> – kaum besser. Für einen deutlichen Sprung brauchst du eine Dosierpumpe, nicht ein längeres Schwanzrohr.'
        }
      },
      {
        q: 'Noch ein Parametersatz: R_c = 5 kΩ, R_e = 5 kΩ, sonst nichts geändert (V_CC = V_EE = 12 V, R_b = 1 kΩ, β = 100, U_BE ≈ 0.65 V). Bestimme je Transistor I_CQ und U_CQ, das beidseitige A_d und das einseitige A_c1; bestimme dann A_c1 und K_CMR mit einem 1-MΩ-Konstantstromquellen-Schwanz.',
        steps: [
          'I_tail = (12 − 0.65) V / 5 kΩ = 2.27 mA, je Transistor I_CQ ≈ <b>1.13 mA</b>',
          'U_CQ = 12 − 1.13 mA × 5 kΩ ≈ <b>6.3 V</b> (Seite 6.39 V)',
          'I_BQ = 1.13 mA / 100 = 11.3 µA, r_be ≈ 26 mV / 11.3 µA ≈ <b>2.3 kΩ</b>; beidseitig A_d = −100 × 5 kΩ / (1 + 2.3) kΩ ≈ <b>−152</b> (Seite −150)',
          'Mit langem Schwanz A_c1 ≈ −R_c/(2R_e) = −5/10 = <b>−0.5</b> (Seite −0.49)',
          'Mit Konstantstromquelle: A_c1 ≈ −R_c/(2r_o) = −5 kΩ/(2 MΩ) = <b>−0.0025</b> (Seite −0.0025)'
        ],
        a: 'Ergebnis: Der Q-Punkt liegt in der Mitte (U_CQ ≈ 6.3 V), A_d ≈ −152. Einseitig A_d1 ≈ −76; mit der Konstantstromquelle K_CMR ≈ 76/0.0025 ≈ <b>30,000</b> (mit langem Schwanz nur etwa 76/0.5 ≈ 150). Ändern sich R_c und R_e zugleich, bleibt das Verhältnis für A_c1 gleich; K_CMR lässt sich nur über den Schwanz verbessern.',
        S: {
          q: 'Noch ein Parametersatz: Zulaufrohr und langes Schwanzrohr werden beide 5 kΩ, sonst nichts geändert (beide Pumpen 12 V, vor jedem Steueranschluss 1 kΩ, Ventile 100-fach). Bestimme den Strom und den Wasserstand am Eingang jedes Ventils, die Verstärkung bei gegensinnigem und bei gemeinsamem Drücken; bestimme dann mit der Dosierpumpe als Schwanz (entspricht 1 MΩ) die Verstärkung bei gemeinsamem Drücken und die „Störfestigkeit“.',
          steps: [
            'Gesamtstrom = 11.35 V ÷ 5 kΩ = 2.27 mA, jedes Ventil etwa <b>1.13 mA</b>',
            'Wasserstand am Eingang = 12 − 1.13 mA × 5 kΩ ≈ <b>6.3 V</b> (Seite 6.39 V)',
            'Der Widerstand am Steueranschluss = 26 mV ÷ 11.3 µA ≈ 2.3 kΩ; Verstärkung bei gegensinnigem Drücken = 100 × 5 kΩ ÷ (1 + 2.3) kΩ ≈ <b>152-fach</b> (Seite 150)',
            'Gemeinsam: Das Schwanzrohr entspricht 2 × 5 = 10 kΩ, einseitige Verstärkung = 5 ÷ 10 = <b>0.5-fach</b> (Seite 0.49)',
            'Mit Dosierpumpe: gemeinsam = 5 kΩ ÷ 2 MΩ = <b>0.0025-fach</b> (Seite 0.0025)'
          ],
          a: 'Ergebnis: Der Wasserstand am Eingang liegt in der Mitte. Einseitig bei gegensinnigem Drücken etwa 76-fach; mit der Dosierpumpe ist die „Störfestigkeit“ ≈ 76 ÷ 0.0025 ≈ <b>30,000</b>, mit langem Schwanzrohr nur etwa 150. Willst du stark sperren, hilft ein anderer Schwanz viel mehr als eine andere Rohrlänge.'
        }
      }
    ]
  },

  8: {
    t: 'Integrierter Operationsverstärker',
    src: 'Die Zahlen stammen aus Kapitel 8, Schritt 1 (Stromspiegel, R_REF = 11.3 kΩ, R_L von 1 kΩ bis 11 kΩ geändert: I_R = 1.004 mA, I_C1 = 1.084 mA → 0.989 mA); die Aufgaben 2 und 3 wurden in diesem Schritt mit R_REF = 22.6 kΩ (I_C1 = 546 µA → 520 µA) und 5.65 kΩ (bei R_L = 8 kΩ gilt I_C1 = 1.49 mA) neu gemessen. V_CC = 12 V, β = 100, U_BE = 0.7 V angenommen (auf der Seite etwa 0.69 V), Early-Spannung V_A = 100 V. Das handgerechnete I_C1 ist etwa 5–10 % kleiner als auf der Seite: Dort ist U_CE von T1 viel größer als die 0.7 V von T0, und der Early-Effekt macht den Strom etwas größer (genau daher kommt r_o).',
    items: [
      {
        q: 'Stromspiegel: V_CC = 12 V, R = 11.3 kΩ, β = 100, U_BE ≈ 0.7 V, V_A = 100 V; die Last liegt zwischen dem Kollektor von T1 und V_CC. Bestimme I_R und I_C1 und schätze, wie stark sich I_C1 ändert, wenn R_L von 1 kΩ auf 11 kΩ geht.',
        steps: [
          'I_R = (V_CC − U_BE)/R = (12 − 0.7) V / 11.3 kΩ = <b>1.00 mA</b> (Seite 1.004 mA)',
          'I_C1 = I_R/(1 + 2/β) = 1.00 mA / 1.02 ≈ <b>0.98 mA</b> (Seite 0.99–1.08 mA, der Unterschied ist der Early-Effekt weiter unten)',
          'Kollektor- und Ausgangsspannung U_O von T1 = V_CC − I_C1·R_L: bei R_L = 1 kΩ etwa <b>11.0 V</b>, bei R_L = 11 kΩ etwa <b>1.2 V</b> (Seite 10.92 V, 1.12 V); U_CE1 ändert sich insgesamt um ΔU ≈ 9.8 V',
          'Ausgangswiderstand r_o = V_A/I_C ≈ 100 V / 0.98 mA ≈ <b>102 kΩ</b>; ΔI_C1 ≈ ΔU/r_o = 9.8 V / 102 kΩ ≈ <b>0.096 mA</b>'
        ],
        a: 'Ergebnis: R_L ändert sich um den Faktor 11, I_C1 nur um etwa 0.1 mA (rund 10 %). Die Seitenwerte 1.084 mA → 0.989 mA, also 0.095 mA Unterschied, passen zur Handrechnung mit 0.096 mA: Die Stromquelle ist „fast“ konstant; wie konstant genau, bestimmt r_o ≈ 100 kΩ.',
        S: {
          q: 'Zwei völlig gleiche Ventile T0 und T1: Steueranschluss und Eingang von T0 sind miteinander verbunden und über ein 11.3-kΩ-Rohr an die große 12-V-Pumpe angeschlossen; der Steueranschluss von T1 hängt an derselben Leitung, stromabwärts folgt das Lastrohr. Die Ventile verstärken 100-fach, T0 verbraucht selbst 0.7 V, und je 100 V mehr Gefälle über einem Ventil verdoppelt sich sein Strom. Bestimme den Strom von T0 und T1 und schätze, wie stark sich der Strom von T1 ändert, wenn das Lastrohr stromabwärts von 1 kΩ auf 11 kΩ geht.',
          steps: [
            'Strom von T0 = (12 − 0.7) V ÷ 11.3 kΩ = <b>1.00 mA</b> (Seite 1.004 mA)',
            'T1 kopiert, doch vom Strom von T0 geht je ein kleiner Schluck für die beiden Steueranschlüsse ab (je 1/100): Strom von T1 = 1.00 ÷ 1.02 ≈ <b>0.98 mA</b> (Seite 0.99–1.08 mA)',
            'Wasserstand am Eingang von T1 = 12 V − Strom × Lastrohr: bei 1 kΩ etwa <b>11.0 V</b>, bei 11 kΩ etwa <b>1.2 V</b> (Seite 10.92 V, 1.12 V) – das Gefälle über dem Ventil ändert sich insgesamt um etwa 9.8 V',
            'Diese „Dosierpumpe“ dosiert nicht absolut: Sie entspricht einem parallelgeschalteten Rohr von 100 V ÷ 0.98 mA ≈ <b>102 kΩ</b>; pro 1 V Änderung des Gefälles fließt 1 V ÷ 102 kΩ mehr; die Änderung um 9.8 V ändert den Strom um 9.8 V ÷ 102 kΩ ≈ <b>0.096 mA</b>'
          ],
          a: 'Ergebnis: Das Lastrohr stromabwärts wird 11-mal so dick, der Strom von T1 ändert sich nur um etwa 0.1 mA (rund 10 %). Die Seitenwerte 1.084 mA → 0.989 mA, also 0.095 mA Änderung – das passt.'
        }
      },
      {
        q: 'Derselbe Stromspiegel, nur R wird auf 22.6 kΩ geändert (V_CC = 12 V, β = 100, U_BE ≈ 0.7 V, V_A = 100 V). Bestimme I_R und I_C1, schätze, wie stark sich I_C1 ändert, wenn R_L von 1 kΩ auf 11 kΩ geht, und erkläre, ob die „Konstanz“ bei halbem Strom besser oder schlechter wird.',
        steps: [
          'I_R = (12 − 0.7) V / 22.6 kΩ = <b>0.50 mA</b> (Seite 502.6 µA)',
          'I_C1 = I_R/(1 + 2/β) = 0.50 / 1.02 ≈ <b>0.49 mA</b> (Seite 520–546 µA, die Seite liegt etwa 10 % über der Handrechnung, wegen des Early-Effekts)',
          'U_O = 12 − I_C1·R_L: bei R_L = 1 kΩ ≈ <b>11.5 V</b>, bei R_L = 11 kΩ ≈ <b>6.6 V</b> (Seite 11.45 V, 6.28 V), ΔU_CE1 ≈ 4.9 V'
        ],
        last: 'r_o = V_A/I_C ≈ 100 V / 0.49 mA ≈ 204 kΩ; ΔI_C1 ≈ ΔU/r_o = 4.9 V / 204 kΩ ≈ <b>24 µA</b> (Seite 546 → 520 µA, Änderung 25 µA).',
        a: 'Ergebnis: Der Strom ändert sich nur um etwa 24 µA, rund 5 % von 0.49 mA – konstanter als die 10 % in der vorigen Aufgabe: Je kleiner der Strom, desto größer r_o = V_A/I_C, und desto kleiner die Stromänderung bei gleicher Spannungsänderung.',
        S: {
          q: 'Dasselbe Ventilpaar, nur das obere Rohr wird auf 22.6 kΩ geändert. Bestimme den Strom von T0 und T1, schätze, wie stark sich der Strom von T1 ändert, wenn das Lastrohr stromabwärts von 1 kΩ auf 11 kΩ geht, und erkläre, ob die „Dosierung“ bei halbem Strom besser oder schlechter wird.',
          steps: [
            'Strom von T0 = (12 − 0.7) V ÷ 22.6 kΩ = <b>0.50 mA</b> (Seite 502.6 µA)',
            'Strom von T1 = 0.50 ÷ 1.02 ≈ <b>0.49 mA</b> (Seite 520–546 µA, die Seite liegt etwa 10 % über der Handrechnung, weil das Gefälle über T1 viel größer ist)',
            'Wasserstand am Eingang von T1 = 12 − Strom × Lastrohr: bei 1 kΩ ≈ <b>11.5 V</b>, bei 11 kΩ ≈ <b>6.6 V</b> (Seite 11.45 V, 6.28 V), das Gefälle ändert sich insgesamt um etwa 4.9 V'
          ],
          last: 'Wie „unerschütterlich“ die Dosierpumpe ist = ein Rohr von 100 V ÷ 0.49 mA ≈ 204 kΩ; das Gefälle ändert sich um 4.9 V, der Strom um 4.9 V ÷ 204 kΩ ≈ <b>24 µA</b> (Seite: Änderung 25 µA).',
          a: 'Ergebnis: Der Strom ändert sich nur um etwa 24 µA, rund 5 % von 0.49 mA – „dosierter“ als die 10 % in der vorigen Aufgabe: Je kleiner der Strom, desto dicker das parallelgeschaltete Rohr (länger und dünner ist stabiler), und desto kleiner die Stromänderung bei gleicher Wasserstandsänderung.'
        }
      },
      {
        q: 'Noch ein Parametersatz: R = 5.65 kΩ (V_CC = 12 V, β = 100, U_BE ≈ 0.7 V). Bestimme I_R und I_C1; wie groß darf R_L höchstens sein, damit T1 im Verstärkerbereich bleibt (U_CE1 ≥ 0.4 V)? Und was passiert mit I_C1, wenn R_L = 8 kΩ gewählt wird?',
        steps: [
          'I_R = (12 − 0.7) V / 5.65 kΩ = <b>2.0 mA</b> (Seite 2.004 mA)',
          'I_C1 = I_R/(1 + 2/β) = 2.0 / 1.02 ≈ <b>1.96 mA</b> (Seite 1.99–2.14 mA)',
          'T1 muss im Verstärkerbereich bleiben: U_CE1 = V_CC − I_C1·R_L ≥ 0.4 V, also R_L ≤ (12 − 0.4) V / 1.96 mA ≈ <b>5.9 kΩ</b> (auf der Seite liefert R_L = 6 kΩ bereits U_O = 0.26 V, also schon am Rand)',
          'R_L = 8 kΩ: Für den konstanten Strom müssten 1.96 mA × 8 kΩ ≈ 15.7 V abfallen – mehr als die 12 V, das geht nicht; T1 geht in die Sättigung, und es bleiben nur ≈ V_CC/R_L = 12 V / 8 kΩ ≈ <b>1.5 mA</b> (Seite 1.49 mA)'
        ],
        a: 'Ergebnis: Ein Stromspiegel liefert nur dann einen konstanten Strom, wenn U_CE1 groß genug ist: Hier bleibt I_C1 ≈ 2 mA für R_L ≲ 5.9 kΩ; bei R_L = 8 kΩ fällt er auf 1.5 mA, bei R_L = 11 kΩ auf 1.09 mA (Seite 1.087 mA). Je größer der Strom, desto kleiner die Last, die er treiben kann.',
        S: {
          q: 'Noch ein Parametersatz: Das obere Rohr wird auf 5.65 kΩ geändert (Pumpe 12 V, Ventile 100-fach, T0 verbraucht 0.7 V). Bestimme den Strom von T0 und T1; wie lang darf das Lastrohr stromabwärts höchstens sein, damit das Ventil T1 nicht auf Anschlag geht (mindestens 0.4 V Gefälle)? Und was passiert mit dem Strom von T1 bei 8 kΩ?',
          steps: [
            'Strom von T0 = (12 − 0.7) V ÷ 5.65 kΩ = <b>2.0 mA</b> (Seite 2.004 mA)',
            'Strom von T1 = 2.0 ÷ 1.02 ≈ <b>1.96 mA</b> (Seite 1.99–2.14 mA)',
            'Damit das Gefälle über T1 mindestens 0.4 V bleibt: Lastrohr ≤ (12 − 0.4) V ÷ 1.96 mA ≈ <b>5.9 kΩ</b> (auf der Seite bleibt bei 6 kΩ am Eingang von T1 nur 0.26 V, also schon am Rand)',
            'Bei 8 kΩ: Damit 1.96 mA hindurchfließen, müssten 1.96 × 8 ≈ 15.7 V abfallen, doch die Pumpe hat nur 12 V – das Ventil T1 öffnet ganz, und es fließen nur 12 V ÷ 8 kΩ ≈ <b>1.5 mA</b> (Seite 1.49 mA)'
          ],
          a: 'Ergebnis: Eine Dosierpumpe dosiert nur, wenn über dem Ventil genug Gefälle liegt: Für Lastrohr ≲ 5.9 kΩ bleibt der Strom bei etwa 2 mA; bei 8 kΩ fällt er auf 1.5 mA, bei 11 kΩ auf 1.09 mA (Seite 1.087 mA). Je größer der eingestellte Strom, desto kürzer die Last stromabwärts.'
        }
      }
    ]
  },

  9: {
    t: 'Frequenzgang',
    src: 'Die Zahlen stammen aus Kapitel 9: Schritt 5 (f_L ≈ 71.7 Hz, f_H ≈ 532 kHz, Mittelfrequenz 53.6-fach), Schritt 4 (ohne C_μ: f_H ≈ 8 MHz); die Aufgaben 2 und 3 wurden im „Selbst spielen“ neu gemessen: mit R_L = 6 kΩ (f_H ≈ 407 kHz, Mittelfrequenz 71.5-fach) sowie mit C_e = 22 µF und C_μ = 10 pF (f_L ≈ 307 Hz, f_H ≈ 275 kHz). Ruhepunkt I_CQ ≈ 1.8 mA, g_m ≈ 69 mS, C_π = 35 pF; der vom Eingang gesehene Widerstand R_s ∥ R_b ∥ r_be ≈ 0.55 kΩ. Die Handrechnung weicht um weniger als 3 % von der Seite ab.',
    items: [
      {
        q: 'Emitterschaltung: g_m ≈ 69 mS, R_C = R_L = 3 kΩ, C_π = 35 pF, C_μ = 5 pF, vom Eingang gesehener Widerstand R ≈ 0.55 kΩ. Bestimme die Millerkapazität C_M, die obere Grenzfrequenz f_H und f_H unter der Annahme C_μ = 0.',
        steps: [
          'R_L′ = R_C ∥ R_L = 1.5 kΩ, g_m·R_L′ ≈ 69 mS × 1.5 kΩ ≈ <b>104</b>',
          'C_M = (1 + g_m R_L′)·C_μ ≈ 105 × 5 pF ≈ <b>525 pF</b>',
          'Gesamtkapazität am Eingang ≈ C_π + C_M = 35 + 525 = 560 pF; f_H = 1/(2πRC) = 1/(2π × 0.55 kΩ × 560 pF) ≈ <b>517 kHz</b> (Seite 532 kHz)'
        ],
        a: 'Für C_μ = 0: f_H = 1/(2π × 0.55 kΩ × 35 pF) ≈ <b>8.3 MHz</b> (Seite etwa 8 MHz). Die kleine Kapazität von 5 pF wird durch den Millereffekt um den Faktor 105 vergrößert; f_H sinkt um etwa den Faktor 16 (Seite Faktor 15).',
        S: {
          q: 'Der Wasserkreis aus Kapitel 5: Das Ventil verstärkt 104-fach (jeder Druck am Steueranschluss bewegt den Ausgang 104-mal so weit); im Ventil stecken zwei kleine Membranen: C_π = 35 pF zwischen Steueranschluss und Auslass, C_μ = 5 pF zwischen Steueranschluss und der Ausgangsseite; das dünne Rohr, das man vom Steueranschluss aus sieht, hat etwa 0.55 kΩ. Bestimme, wie groß C_μ vom Steueranschluss aus erscheint, und ab wie vielen Schwingungen pro Sekunde die Verstärkung auf sieben Zehntel fällt (f_H); dann noch f_H unter der Annahme, C_μ gäbe es nicht.',
          steps: [
            'Verstärkung: Zulauf- und Lastrohr parallel ergeben 1.5 kΩ, das Ventil liefert etwa 69 mS („wie viel Ausgang pro Druck“); multipliziert ≈ <b>104</b> – der Ausgang schwingt 104-mal so stark wie der Steueranschluss, und zwar gegenphasig',
            'C_μ wird an einem Ende gezogen und am anderen gegenphasig gezogen; vom Steueranschluss aus wirkt sie wie eine um (1 + 104) vergrößerte Membran: 105 × 5 pF ≈ <b>525 pF</b> (auf der anderen Seite zieht jemand mit 105-facher Kraft dagegen)',
            'Die Membranen, die der Steueranschluss insgesamt füllen muss = 35 + 525 = 560 pF; je größer die Membran und je größer der Widerstand des dünnen Rohrs, desto schlechter lässt sie sich füllen; der Knickpunkt liegt bei etwa 0.16 ÷ (0.55 kΩ × 560 pF) pro Sekunde ≈ <b>517 kHz</b> (Seite 532 kHz)'
          ],
          a: 'Ohne C_μ: Es bleiben nur 35 pF, der Knickpunkt liegt bei etwa 0.16 ÷ (0.55 kΩ × 35 pF) pro Sekunde ≈ <b>8.3 MHz</b> (Seite etwa 8 MHz). Die kleinste Membran wird durch das „Gegenziehen“ um den Faktor 105 vergrößert; der Knickpunkt verschiebt sich um etwa den Faktor 16 nach unten (Seite Faktor 15).'
        }
      },
      {
        q: 'Dieselbe Schaltung, nur R_L wird von 3 kΩ auf 6 kΩ geändert (R_C = 3 kΩ, g_m ≈ 69 mS, C_π = 35 pF, C_μ = 5 pF, R ≈ 0.55 kΩ). Bestimme f_H und erkläre, wie sich f_H ändert, wenn die Mittelfrequenzverstärkung größer wird.',
        steps: [
          'R_L′ = R_C ∥ R_L = 3 kΩ ∥ 6 kΩ = 2 kΩ, g_m·R_L′ ≈ 69 mS × 2 kΩ ≈ <b>138</b>',
          'C_M = (1 + 138) × 5 pF ≈ <b>695 pF</b>, Gesamtkapazität am Eingang ≈ 35 + 695 = <b>730 pF</b>'
        ],
        last: 'f_H = 1/(2πRC) = 1/(2π × 0.55 kΩ × 730 pF) ≈ <b>396 kHz</b> (Seite 407 kHz, Abweichung 3 %).',
        a: 'Ergebnis: R_L wird größer, die Mittelfrequenzverstärkung steigt von 53.6 auf 71.5 (×1.33), f_H sinkt dagegen von 532 kHz auf 407 kHz (×0.77). Verstärkung × Bandbreite: 53.6 × 532 ≈ 28,500, 71.5 × 407 ≈ 29,100 – fast unverändert: Verstärkung und Bandbreite geben einander nach.',
        S: {
          q: 'Derselbe Wasserkreis, nur das Lastrohr stromabwärts wird von 3 kΩ auf 6 kΩ geändert (das Zulaufrohr bleibt 3 kΩ). Bestimme den Knickpunkt (f_H) und erkläre, wie er sich ändert, wenn die Verstärkung größer wird.',
          steps: [
            'Zulauf- und Lastrohr parallel = 3 kΩ parallel zu 6 kΩ = 2 kΩ; das Ventil liefert 69 mS × 2 kΩ ≈ <b>138-fach</b> („wie viel Ausgang pro Druck“)',
            'So groß erscheint C_μ = (1 + 138) × 5 pF ≈ <b>695 pF</b>; die Membranen, die der Steueranschluss insgesamt füllen muss, ≈ 35 + 695 = <b>730 pF</b>'
          ],
          last: 'Knickpunkt ≈ 0.16 ÷ (0.55 kΩ × 730 pF) ≈ <b>396 kHz</b> (Seite 407 kHz, Abweichung 3 %).',
          a: 'Ergebnis: Die Verstärkung steigt von 53.6 auf 71.5 (×1.33), der Knickpunkt sinkt dagegen von 530 000 auf 410 000 Schwingungen pro Sekunde (×0.77). Je stärker verstärkt wird, desto größer wird die „gegengezogene“ kleine Membran und desto früher kommt der Knickpunkt; Verstärkung × Knickpunkt bleibt fast gleich (etwa 28,500 gegen 29,100).'
        }
      },
      {
        q: 'Noch ein Parametersatz: C_e wird von 100 µF auf 22 µF geändert, C_μ von 5 pF auf 10 pF, alles andere bleibt (R_L = 3 kΩ, g_m·R_L′ ≈ 104, C_π = 35 pF, R ≈ 0.55 kΩ; mit C_e = 100 µF lag f_L ≈ 70 Hz). Bestimme f_L, f_H und den Durchlassbereich.',
        steps: [
          'C_e bestimmt f_L: f_L = 1/(2πRC_e); die ursprünglichen 70 Hz entsprechen R = 1/(2π × 70 Hz × 100 µF) ≈ 22.7 Ω; jetzt f_L = 1/(2π × 22.7 Ω × 22 µF) ≈ <b>319 Hz</b> (Seite 307 Hz, Abweichung 4 %)',
          'C_M = (1 + 104) × 10 pF ≈ <b>1050 pF</b>, Gesamtkapazität am Eingang ≈ 35 + 1050 = <b>1085 pF</b>',
          'f_H = 1/(2π × 0.55 kΩ × 1085 pF) ≈ <b>267 kHz</b> (Seite 275 kHz, Abweichung 3 %)',
          'Durchlassbereich BW = f_H − f_L ≈ 267 kHz − 0.32 kHz ≈ <b>267 kHz</b>'
        ],
        a: 'Ergebnis: C_e wird kleiner, f_L steigt von 70 Hz auf etwa 320 Hz; die Bässe zwischen 20 und 320 Hz werden im Audiosignal abgeschwächt. C_μ wird größer, f_H sinkt von 530 kHz auf etwa 270 kHz (liegt noch über dem Hörbereich). f_L ∝ 1/C_e, f_H sinkt mit wachsendem C_M.',
        S: {
          q: 'Noch ein Parametersatz: Die Überbrückungsmembran C_e wird von 100 µF auf 22 µF geändert, die kleine Membran C_μ im Ventil von 5 pF auf 10 pF, alles andere bleibt (Ventilverstärkung 104, C_π = 35 pF, Widerstand des dünnen Rohrs 0.55 kΩ; mit C_e = 100 µF lag der untere Knickpunkt bei etwa 70 Schwingungen pro Sekunde). Bestimme den unteren Knickpunkt f_L, den oberen Knickpunkt f_H und den nutzbaren Bereich.',
          steps: [
            'Der untere Knickpunkt wird von der Überbrückungsmembran C_e bestimmt: Je größer die Membran, desto später spannt sie sich. Knickpunkt ∝ 1 ÷ Membrangröße; 100 µF entsprachen 70 Schwingungen/s; mit 22 µF: Knickpunkt ≈ 70 × 100 ÷ 22 ≈ <b>319 Schwingungen/s</b> (Seite 307)',
            'So groß erscheint C_μ = (1 + 104) × 10 pF ≈ <b>1050 pF</b>; die Membranen, die der Steueranschluss insgesamt füllen muss, ≈ 35 + 1050 = <b>1085 pF</b>',
            'Oberer Knickpunkt ≈ 0.16 ÷ (0.55 kΩ × 1085 pF) ≈ <b>267 kHz</b> (Seite 275 kHz)',
            'Nutzbarer Bereich (Durchlassbereich) ≈ von 320 Schwingungen/s bis 267 000 Schwingungen/s, also ≈ <b>267 kHz</b> breit'
          ],
          a: 'Ergebnis: Die Überbrückungsmembran wird kleiner, der untere Knickpunkt steigt von 70 auf etwa 320 Schwingungen pro Sekunde, mehr Bässe werden abgeschwächt; die kleine Membran im Ventil wird größer, der obere Knickpunkt sinkt von 530 000 auf etwa 270 000 Schwingungen pro Sekunde und liegt noch über dem Hörbereich.'
        }
      }
    ]
  },

  10: {
    t: 'Gegenkopplung',
    src: 'Die Zahlen stammen aus Kapitel 10: Schritt 3 (R_f = 9 kΩ, R_1 = 1 kΩ, A = 100 000, A_f = 9.999), Schritt 4 (bei A = 20 000: 9.995), Schritt 5 (Messwerte aus dem Frequenzgang: geschlossene f_H ≈ 98.4 kHz); die Aufgaben 2 und 3 wurden mit neuem Frequenzdurchlauf gemessen: mit R_f = 99 kΩ (A_f = 99.899, f_H ≈ 9.93 kHz) sowie mit R_f = 19 kΩ und A = 1000 (A_f = 19.603, f_H ≈ 504 Hz). Die Leerlauf-Polstelle des OPV liegt bei 10 Hz, das Verstärkungs-Bandbreite-Produkt (GBW) ≈ 1 MHz; für A_f gilt der Tieffrequenz-Plateauwert (die Live-Anzeige bei 1 kHz im „Selbst spielen“ wird von der Bandbreite beeinflusst und ist bei kleinem A zu niedrig).',
    items: [
      {
        q: 'Nichtinvertierender Verstärker: R_f = 9 kΩ, R_1 = 1 kΩ, Leerlaufverstärkung des OPV A = 100 000. Bestimme F, A_f und u_O bei 0.5 V Eingang; dann, um wie viel sich A_f ändert, wenn A auf 20 000 fällt, und die geschlossene Bandbreite.',
        steps: [
          'F = R_1/(R_1 + R_f) = 1/(1 + 9) = <b>0.1</b>, AF = 10⁵ × 0.1 = <b>10⁴</b> (≫ 1, starke Gegenkopplung)',
          'A_f = A/(1 + AF) = 10⁵/(1 + 10⁴) ≈ <b>9.999</b> ≈ 1/F = 10 (Seite 9.999); u_O ≈ 10 × 0.5 V = <b>5 V</b> (Seite 5.00 V)',
          'A fällt auf 20 000: AF = 2000, A_f = 20000/2001 ≈ <b>9.995</b> (Seite 9.995); A ändert sich um −80 %, A_f nur um −0.04 %',
          'Geschlossene Bandbreite f_Hf ≈ (1 + AF)·f_p ≈ Verstärkungs-Bandbreite-Produkt × F = 1 MHz × 0.1 = <b>100 kHz</b> (Seite 98.4 kHz)'
        ],
        a: 'Ergebnis: A_f ≈ 1/F = 10, bestimmt von den beiden Widerständen; 100 000-fache Verstärkung gegen 10-fache eingetauscht – wird der OPV 5-mal schlechter, rührt sich fast nichts, und die Bandbreite wächst auf 100 kHz (offen sind es nur 10 Hz).',
        S: {
          q: 'Das Superventil (100 000-fach empfindlich) ist als Rücklauf beschaltet: Der Ausgang führt über zwei dünne Rohre R_f = 9 kΩ (9 Teile lang) und R_1 = 1 kΩ (1 Teil lang) zum Wasserbehälter, der Mittelpunkt ist an den −-Eingang zurückgeführt, am +-Eingang liegen 0.5 V Wasserstand. Bestimme das zurückgeführte Verhältnis, die Verstärkung und den Wasserstand am Ausgang; dann, um wie viel sich die Verstärkung ändert, wenn die Empfindlichkeit des Ventils auf 20 000 fällt, und die schnellste Schwingung, der es noch folgen kann.',
          steps: [
            'Zurückgeführtes Verhältnis = R_1 ÷ (R_1 + R_f) = 1 ÷ 10 = <b>0.1</b>; „Empfindlichkeit × zurückgeführtes Verhältnis“ = 100 000 × 0.1 = <b>10 000</b>, viel größer als 1 – das Ventil hat reichlich Reserve',
            'Verstärkung ≈ 1 ÷ zurückgeführtes Verhältnis = 1 + 9/1 = <b>10-fach</b> (genau: 100 000 ÷ (1 + 10 000) ≈ 9.999, Seite 9.999); Wasserstand am Ausgang ≈ 10 × 0.5 = <b>5 V</b> (Seite 5.00 V)',
            'Nun hat das Ventil nur noch 20 000-fache Empfindlichkeit: Die Reserve wird 2000, die Verstärkung = 20 000 ÷ 2001 ≈ <b>9.995</b> (Seite 9.995) – die Empfindlichkeit fällt um 80 %, die Verstärkung ändert sich nur um 0.04 %',
            'Schnellste Schwingung, der es folgen kann ≈ das feste Produkt „Verstärkung × Schnelligkeit“ des Ventils, 1 MHz × zurückgeführtes Verhältnis 0.1 = <b>100 000-mal pro Sekunde</b> (Seite 98.4 kHz)'
          ],
          a: 'Ergebnis: Die Verstärkung hängt nur vom Verhältnis der beiden dünnen Rohre ab (10-fach); wird das Ventil 5-mal träger, ändert sich fast nichts; und die Schnelligkeit, der es folgen kann, wächst von 10-mal pro Sekunde auf etwa 100 000-mal pro Sekunde.'
        }
      },
      {
        q: 'Dieselbe Schaltung, nur R_f wird auf 99 kΩ geändert (R_1 = 1 kΩ, A = 100 000, Verstärkungs-Bandbreite-Produkt des OPV 1 MHz). Bestimme F, A_f und die geschlossene Bandbreite.',
        steps: [
          'F = R_1/(R_1 + R_f) = 1/(1 + 99) = <b>0.01</b>, AF = 10⁵ × 0.01 = <b>1000</b> (noch ≫ 1)',
          'A_f = A/(1 + AF) = 10⁵/1001 ≈ <b>99.90</b> (Seite 99.899), ≈ 1/F = 100'
        ],
        last: 'Geschlossene Bandbreite f_Hf ≈ Verstärkungs-Bandbreite-Produkt × F = 1 MHz × 0.01 = <b>10 kHz</b> (Seite 9.93 kHz).',
        a: 'Ergebnis: Die Verstärkung steigt von 10 auf 100, die Bandbreite sinkt von 100 kHz auf 10 kHz; Verstärkung × Bandbreite bleibt stets ≈ 1 MHz. Fällt A nun auf 20 000: AF = 200, A_f = 20000/201 ≈ 99.50 (Seite 99.498), nur −0.4 % – mehr als die −0.04 % in Aufgabe 1, weil die Reserve AF kleiner geworden ist; auch die Bandbreite sinkt auf etwa 2 kHz (Seite 1.99 kHz).',
        S: {
          q: 'Derselbe Rücklauf, nur das lange dünne Rohr wird durch R_f = 99 kΩ ersetzt (99 Teile lang), das kurze bleibt R_1 = 1 kΩ; das Superventil ist 100 000-fach empfindlich. Bestimme das zurückgeführte Verhältnis, die Verstärkung und die schnellste Schwingung, der es folgen kann.',
          steps: [
            'Zurückgeführtes Verhältnis = 1 ÷ (1 + 99) = <b>0.01</b>; „Empfindlichkeit × zurückgeführtes Verhältnis“ = 100 000 × 0.01 = <b>1000</b>, die Reserve ist noch groß',
            'Verstärkung = 100 000 ÷ (1 + 1000) ≈ <b>99.90</b> (Seite 99.899), ≈ 1 ÷ zurückgeführtes Verhältnis = 100-fach'
          ],
          last: 'Schnellste Schwingung, der es folgen kann ≈ festes Produkt 1 MHz × zurückgeführtes Verhältnis 0.01 = <b>10 000-mal pro Sekunde</b> (Seite 9.93 kHz).',
          a: 'Ergebnis: Die Verstärkung steigt von 10 auf 100, die Schnelligkeit, der es folgen kann, sinkt von 100 000-mal pro Sekunde auf 10 000-mal pro Sekunde: Verstärkung × Schnelligkeit ≈ 1 000 000. Fällt die Empfindlichkeit des Ventils weiter auf 20 000: Die Reserve wird 200, die Verstärkung ≈ 99.50 (Seite 99.498), nur 0.4 % – mehr als die 0.04 % in der vorigen Aufgabe, weil die Reserve kleiner geworden ist; auch die Schnelligkeit sinkt auf etwa 2000-mal pro Sekunde (Seite 1.99 kHz).'
        }
      },
      {
        q: 'Noch ein Parametersatz: R_f = 19 kΩ, R_1 = 1 kΩ, die Leerlaufverstärkung des OPV beträgt nur A = 1000 (Verstärkungs-Bandbreite-Produkt weiterhin 1 MHz). Bestimme F, A_f und wie stark A_f vom Idealwert 1/F abweicht, dann die geschlossene Bandbreite.',
        steps: [
          'F = 1/(1 + 19) = <b>0.05</b>, AF = 1000 × 0.05 = <b>50</b> (nur 50-mal so groß wie 1, also nicht „sehr groß“)',
          'A_f = A/(1 + AF) = 1000/51 ≈ <b>19.61</b> (Seite 19.603)',
          'Idealwert 1/F = 1 + R_f/R_1 = <b>20</b>; Abweichung = (20 − 19.61)/20 ≈ <b>2 %</b>, etwa gleich 1/(1 + AF) = 1/51',
          'Geschlossene Bandbreite f_Hf = (1 + AF)·f_p = 51 × 10 Hz ≈ <b>510 Hz</b> (Seite 504 Hz)'
        ],
        a: 'Ergebnis: Ist A nur 1000, ist AF nur 50; A_f liegt etwa 2 % unter dem Idealwert 20, und die Bandbreite beträgt nur etwa 510 Hz. Bei denselben Widerständen und A = 100 000 ist A_f = 19.996 (Seite 19.996, f_H 49.4 kHz): Je größer die Reserve des OPV, desto näher liegt A_f an 1/F.',
        S: {
          q: 'Noch ein Parametersatz: Das lange dünne Rohr R_f = 19 kΩ, das kurze R_1 = 1 kΩ, das Superventil nur 1000-fach empfindlich (nicht 100 000-fach). Bestimme das zurückgeführte Verhältnis, die Verstärkung, wie stark sie von der „idealen Verstärkung“ abweicht, und die schnellste Schwingung, der es folgen kann.',
          steps: [
            'Zurückgeführtes Verhältnis = 1 ÷ (1 + 19) = <b>0.05</b>; „Empfindlichkeit × zurückgeführtes Verhältnis“ = 1000 × 0.05 = <b>50</b> (nur 50-mal so groß, die Reserve ist nicht groß)',
            'Verstärkung = 1000 ÷ (1 + 50) ≈ <b>19.61-fach</b> (Seite 19.603)',
            '„Ideale Verstärkung“ = 1 ÷ zurückgeführtes Verhältnis = 1 + 19/1 = <b>20-fach</b>; Abweichung (20 − 19.61) ÷ 20 ≈ <b>2 %</b>, ungefähr 1 ÷ 51',
            'Schnellste Schwingung, der es folgen kann ≈ 51 × 10 ≈ <b>510-mal pro Sekunde</b> (Seite 504 Hz)'
          ],
          a: 'Ergebnis: Ist das Ventil nur 1000-fach empfindlich, bleibt eine Reserve von 50, die Verstärkung liegt etwa 2 % unter der idealen 20, und die Schnelligkeit, der es folgen kann, beträgt nur etwa 510-mal pro Sekunde; bei denselben dünnen Rohren und 100 000-facher Empfindlichkeit ist die Verstärkung 19.996 (Seite 19.996). Je größer die Reserve, desto näher liegt man bei „nur das Rohrverhältnis zählt“.'
        }
      }
    ]
  }
});
