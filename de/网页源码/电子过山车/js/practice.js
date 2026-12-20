/* 每章小测验后的"算一算"：三题渐隐（先看别人算 → 自己补最后一步 → 完全自己算）。
   格式：Practice[章号] = { t: 标题, items: [ 示范, 渐隐, 独立 ] }
     每题：q 题干；steps 步骤（示范=全部给出；渐隐=给出前几步；独立=参考解答，点"看解答"才出现）；
          last 渐隐题被抹掉的最后一步；a 结论；S：软核版本（可覆盖 q / steps / last / a，用水的比喻，数字完全相同）。
   数字：全部从页面上读到（章内对应步骤的 W.qpt / 示波器 / 读数），写进 src 说明来自哪一步。
   其他章节的数据在 practice-a.js、practice-b.js 里，用 Object.assign(Practice, {...}) 追加。 */
window.Practice = {
  4: {
    t: 'Emitterschaltung',
    src: 'Die Zahlen stammen aus Kapitel 4: Schritt 9 (R_B = 560 kΩ, gemessen A_u ≈ −234), Schritt 11 (R_B = 2.2 MΩ, U_CEQ = 10.45 V), Schritt 12 (R_B = 300 kΩ, U_CEQ = 0.69 V). U_BE wird mit 0.7 V angenommen; auf der Seite sind es tatsächlich 0.64–0.69 V, je nach Strom etwas unterschiedlich.',
    items: [
      {
        q: 'V_CC = 12 V, R_B = 560 kΩ, R_C = 3 kΩ, β = 100, U_BE ≈ 0.7 V. Bestimme den Arbeitspunkt I_BQ, I_CQ, U_CEQ und dann r_be und A_u (Leerlauf).',
        steps: [
          'I_BQ = (V_CC − U_BE) / R_B = (12 − 0.7) V / 560 kΩ ≈ <b>20.2 µA</b>',
          'I_CQ = β·I_BQ = 100 × 20.2 µA ≈ <b>2.02 mA</b>',
          'U_CEQ = V_CC − I_CQ·R_C = 12 − 2.02 mA × 3 kΩ ≈ <b>5.94 V</b> (Seitenanzeige 5.93 V, etwa in der Mitte von V_CC; das Signal hat nach oben und unten Platz)',
          'r_be ≈ 26 mV / I_BQ = 26 mV / 20.2 µA ≈ <b>1.29 kΩ</b> (Seite 1.28 kΩ)'
        ],
        a: 'A_u = −β·R_C / r_be = −100 × 3 kΩ / 1.29 kΩ ≈ <b>−233</b>. Das Oszilloskop auf der Seite misst −234 – das passt.',
        S: {
          q: 'Pumpe 12 V; am Steueranschluss hängt ein 560 kΩ dünnes Rohr, am großen Rohr sitzt das Auslassrohr R_C = 3 kΩ; das Ventil verstärkt um β = 100. Bestimme im Ruhezustand (ohne Signal) den Strom am Steueranschluss, den Strom im großen Rohr und den Wasserstand am Auslass und dann die Verstärkung.',
          steps: [
            'Strom am Steueranschluss = (12 − 0.7) ÷ 560 kΩ ≈ <b>20.2 µA</b> (0.7 V ist das kleine Druckgefälle, das der Steueranschluss selbst schluckt)',
            'Strom im großen Rohr = 100 × 20.2 µA ≈ <b>2.02 mA</b>',
            'Wasserstand am Auslass = 12 − 2.02 mA × 3 kΩ ≈ <b>5.94 V</b> (Seite 5.93 V, genau zwischen Pumpe und Becken)',
            'Der Widerstand des „dünnen Rohrs“ am Steueranschluss: r_be ≈ 26 mV ÷ 20.2 µA ≈ <b>1.29 kΩ</b>'
          ],
          a: 'Verstärkung = 100 × 3 kΩ ÷ 1.29 kΩ ≈ <b>233-fach</b> (der Wasserstand am Auslass wackelt in die entgegengesetzte Richtung wie am Steueranschluss). Der Schreiber auf der Seite misst 234 – das passt.'
        }
      },
      {
        q: 'Dieselbe Schaltung, nur R_B wird auf 2.2 MΩ geändert. Bestimme den Q-Punkt und beurteile, ob er eher zum Sperrbereich oder zum Sättigungsbereich neigt.',
        steps: [
          'I_BQ = (12 − 0.7) V / 2.2 MΩ ≈ <b>5.1 µA</b> (die Seite zeigt 5.2 µA; der Unterschied liegt daran, dass U_BE real 0.64 V ist)',
          'I_CQ = β·I_BQ = 100 × 5.1 µA ≈ <b>0.51 mA</b>'
        ],
        last: 'U_CEQ = V_CC − I_CQ·R_C = 12 − 0.51 mA × 3 kΩ ≈ <b>10.5 V</b> (Seite 10.45 V). Nur 1.5 V unter V_CC: Der Q-Punkt liegt zu tief; sobald das Signal nach oben geht, stößt es zuerst an die Decke – es entsteht <b>Abschneideverzerrung</b> (die Ausgangsspitze wird abgeflacht).',
        a: 'Ergebnis: Der Q-Punkt liegt nahe am Sperrbereich. Damit U_CEQ wieder auf etwa 6 V kommt, musst du R_B verkleinern.',
        S: {
          q: 'Dieselbe Schaltung, nur das Rohr am Steueranschluss wird gegen ein 2.2 MΩ Rohr getauscht (dünner). Bestimme den Ruhestrom und den Wasserstand am Auslass und beurteile, ob der Stand zu hoch oder zu niedrig ist.',
          steps: [
            'Strom am Steueranschluss = (12 − 0.7) ÷ 2.2 MΩ ≈ <b>5.1 µA</b> (Seite 5.2 µA)',
            'Strom im großen Rohr = 100 × 5.1 µA ≈ <b>0.51 mA</b>'
          ],
          last: 'Wasserstand am Auslass = 12 − 0.51 mA × 3 kΩ ≈ <b>10.5 V</b> (Seite 10.45 V). Fast oben am Pumpenwasserstand: Kommt ein Wackeln nach oben, drückt es schnell gegen die „Decke“, die Wellenspitze wird abgeflacht (Abschneideverzerrung).',
          a: 'Ergebnis: Der Wasserstand steht zu hoch. Damit er zurück in die Mitte kommt, musst du das Rohr am Steueranschluss dicker machen (R_B verkleinern).'
        }
      },
      {
        q: 'Noch einmal anders: R_B = 300 kΩ, sonst nichts geändert. Bestimme I_BQ, I_CQ und U_CEQ, beurteile, zu welcher Seite der Q-Punkt neigt, und welche Verzerrung auftritt.',
        steps: [
          'I_BQ = (12 − 0.7) V / 300 kΩ ≈ <b>37.7 µA</b>',
          'I_CQ = 100 × 37.7 µA ≈ <b>3.77 mA</b>',
          'U_CEQ = 12 − 3.77 mA × 3 kΩ ≈ <b>0.69 V</b> (Seitenanzeige 0.69 V). Am Transistor bleiben nur wenige Zehntelvolt – er ist schon nahe am Sättigungsbereich.'
        ],
        a: 'Ergebnis: Der Q-Punkt liegt zu hoch, nahe am Sättigungsbereich; sobald das Signal nach oben geht, wird U_CE ganz nach unten gedrückt, die Ausgangsspitze wird abgeflacht – das ist <b>Sättigungsverzerrung</b>. U_CE beträgt nur noch wenige Zehntelvolt, er liegt direkt an der Sättigungskante: Noch etwas weiter nach oben, und I_C erreicht nicht mehr β·I_B.',
        S: {
          q: 'Noch einmal anders: Das Rohr am Steueranschluss wird gegen 300 kΩ getauscht (dicker), sonst nichts geändert. Bestimme den Strom am Steueranschluss, den Strom im großen Rohr und den Wasserstand am Auslass, beurteile, ob er zu hoch oder zu niedrig ist, und welche Verzerrung auftritt.',
          steps: [
            'Strom am Steueranschluss = (12 − 0.7) ÷ 300 kΩ ≈ <b>37.7 µA</b>',
            'Strom im großen Rohr = 100 × 37.7 µA ≈ <b>3.77 mA</b>',
            'Wasserstand am Auslass = 12 − 3.77 mA × 3 kΩ ≈ <b>0.69 V</b> (Seitenanzeige 0.69 V). Fast auf Höhe der Wasseroberfläche im Becken.'
          ],
          a: 'Ergebnis: Der Wasserstand steht zu niedrig. Kommt ein Wackeln nach unten, stößt es sofort an den „Boden“, das untere Ende der Welle wird abgeflacht (Sättigungsverzerrung). Am Auslass bleiben nur wenige Zehntelvolt – schon an der Sättigungskante: Noch ein kleines Wackeln nach unten, und der Strom im großen Rohr kommt nicht mehr auf das β-Fache.'
        }
      }
    ]
  }
};
