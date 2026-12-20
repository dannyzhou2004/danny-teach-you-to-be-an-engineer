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
    t: '三种基本组态',
    src: '数字来自第 6 章：第 2 步（共射，R_s = 20 kΩ，u_i/u_s = 6%，A_u ≈ −103）、第 5 步（共集带 100 Ω 负载，A_u = 0.87）、第 7 步（共基，R_s = 50 Ω，u_i/u_s = 22%，A_u ≈ 104）；第 3 题在"自己玩"里把共基的 R_s 改成 200 Ω、R_L 改成 6 kΩ 重新量得。静态点 I_CQ ≈ 1.8 mA，所以 r_be ≈ 26 mV / 18 µA ≈ 1.4 kΩ（β = 100，R_C = R_L = 3 kΩ，R_e = 1.2 kΩ，R_b1 ∥ R_b2 = 7.5 kΩ）。',
    items: [
      {
        q: '共射电路，R_C = R_L = 3 kΩ，R_b1 ∥ R_b2 = 7.5 kΩ，β = 100，r_be ≈ 1.4 kΩ。信号源内阻 R_s = 20 kΩ（压电片那样“没力气”）。求输入电阻 R_i、u_i/u_s、A_u，以及从信号源算起的 u_o/u_s。',
        steps: [
          'R_i = R_b1 ∥ R_b2 ∥ r_be = 7.5 kΩ ∥ 1.4 kΩ ≈ <b>1.18 kΩ</b>',
          'u_i/u_s = R_i/(R_s + R_i) = 1.18 / (20 + 1.18) ≈ <b>5.6%</b>（页面 6%）',
          'A_u = −β(R_C ∥ R_L)/r_be = −100 × 1.5 kΩ / 1.4 kΩ ≈ <b>−107</b>（页面 −103，差 4%，来自 r_be 取 1.4 kΩ）'
        ],
        a: '从信号源算起 u_o/u_s = A_u × u_i/u_s ≈ −107 × 0.056 ≈ <b>−6</b>，页面也是 −6。电路本身放大 100 多倍，可信号源太“没力气”，只有约 6% 进到基极，换成共集第一级才能解决。',
        S: {
          q: '共射水路：入口细管、负载细管都是 3 kΩ，两根偏置细管并起来 7.5 kΩ，阀门放大 100 倍，控制口那截“阻力”约 1.4 kΩ。推水的活塞改经一根很细的管子（20 kΩ）。求从活塞看进去控制口好不好推（输入电阻）、晃动进去了多少、阀门本身放大几倍，以及从活塞算起一共放大几倍。',
          steps: [
            '控制口有三条泄水路：两根偏置细管和阀门本身，并起来：7.5 kΩ 与 1.4 kΩ 并联 ≈ <b>1.18 kΩ</b>——控制口很“好推”，水一推就泄走',
            '20 kΩ 那段细管和 1.18 kΩ 串着分水压：到控制口的份额 = 1.18 ÷ (20 + 1.18) ≈ <b>5.6%</b>（页面 6%）',
            '阀门本身放大 = 100 × 并起来的入口、负载细管（1.5 kΩ）÷ 控制口那截阻力（1.4 kΩ）≈ <b>107 倍</b>（页面 103，方向相反）'
          ],
          a: '从活塞算起一共放大 107 × 5.6% ≈ <b>6 倍</b>，页面也是 6。阀门本身放大一百多倍，可控制口太好推，细管来的晃动大半掉在路上，只剩约 6%。'
        }
      },
      {
        q: '共集电路（射极跟随器），空载 A_u ≈ 0.98，R_s = 50 Ω，R_b1 ∥ R_b2 = 7.5 kΩ，R_e = 1.2 kΩ，β = 100，r_be ≈ 1.4 kΩ。接上 R_L = 100 Ω 的重负载，求带载后的 A_u，并和共射同样接 100 Ω 比较。',
        steps: [
          'R_s′ = R_s ∥ R_b ≈ 50 Ω ∥ 7.5 kΩ ≈ <b>50 Ω</b>',
          'R_o = R_e ∥ [(r_be + R_s′)/(1+β)] = 1.2 kΩ ∥ [(1400 + 50)/101 Ω] = 1.2 kΩ ∥ 14.4 Ω ≈ <b>14 Ω</b>（书上约 15 Ω）'
        ],
        last: '带载后 A_u = 空载 A_u × R_L/(R_L + R_o) = 0.98 × 100/(100 + 14) ≈ <b>0.86</b>（页面 0.87）。',
        a: '结论：共集带 100 Ω 只从 0.98 掉到 0.86。共射 R_o ≈ R_C = 3 kΩ，空载 −β·R_C/r_be = −214，带载 −214 × 100/3100 ≈ <b>−7</b>（页面 −7）：重负载一接，共射几乎没了，共集还在。',
        S: {
          q: '共集水路（射极跟随器）：空载时出口水位跟着控制口走，放大 0.98 倍；活塞经 50 Ω 细管推水，两根偏置细管并起来 7.5 kΩ，出口细管 1.2 kΩ，阀门 100 倍，控制口那截阻力约 1.4 kΩ。下游换成 100 Ω 的粗泄水管，求带载后的放大倍数，并和共射接同样泄水管比较。',
          steps: [
            '控制口这头总阻力 ≈ 50 Ω 的细管与 7.5 kΩ 并起来 ≈ <b>50 Ω</b>',
            '从出口往回看的“后劲阻力” = 出口细管 1.2 kΩ 并上 [(1400 + 50) ÷ 101] Ω：控制口那边的阻力被缩小 (1+β) 倍，只剩 14.4 Ω，并起来 ≈ <b>14 Ω</b>（书上约 15 Ω）'
          ],
          last: '粗泄水管和 14 Ω 的“后劲阻力”串着分水压：带载放大 = 0.98 × 100 ÷ (100 + 14) ≈ <b>0.86 倍</b>（页面 0.87）。',
          a: '结论：共集接粗泄水管只从 0.98 掉到 0.86。共射的出口“后劲阻力”就是入口细管 3 kΩ，空载放大 214 倍，带载 214 × 100 ÷ 3100 ≈ <b>7 倍</b>（页面 7）：下游一粗，共射被泄垮，共集依然撑得住。'
        }
      },
      {
        q: '共基电路，R_s = 200 Ω，R_L = 6 kΩ，R_C = 3 kΩ，R_e = 1.2 kΩ，β = 100，r_be ≈ 1.4 kΩ。求输入电阻 R_i、u_i/u_s、A_u 和从信号源算起的 u_o/u_s。',
        steps: [
          'R_i = R_e ∥ [r_be/(1+β)] = 1.2 kΩ ∥ (1400/101 Ω) = 1.2 kΩ ∥ 13.9 Ω ≈ <b>13.7 Ω</b>',
          'u_i/u_s = R_i/(R_s + R_i) = 13.7 / (200 + 13.7) ≈ <b>6.4%</b>（页面 7%）',
          'R_L′ = R_C ∥ R_L = 3 kΩ ∥ 6 kΩ = 2 kΩ；A_u = β·R_L′/r_be = 100 × 2 kΩ / 1.4 kΩ ≈ <b>+143</b>（页面 +139，同相）',
          'u_o/u_s = 143 × 0.064 ≈ <b>9.2</b>（页面 9）'
        ],
        a: '结论：共基增益大、同相，但输入电阻只有十几欧，200 Ω 的信号源也只有约 6% 进去，从信号源算起只剩约 9 倍。共基适合接电流型信号或内阻很小的源。',
        S: {
          q: '共基水路：活塞经 200 Ω 的细管从阀门出口推进来；入口细管 3 kΩ，下游负载细管 6 kΩ，出口细管 1.2 kΩ，阀门 100 倍，控制口那截阻力约 1.4 kΩ。求从出口看进去好不好推（输入电阻）、晃动进去了多少、阀门放大几倍，以及从活塞算起一共放大几倍。',
          steps: [
            '从出口看进去：控制口那截阻力被缩小 (1+β) 倍，只剩 1400 ÷ 101 ≈ 13.9 Ω，再和出口细管 1.2 kΩ 并起来 ≈ <b>13.7 Ω</b>——特别好推',
            '200 Ω 的细管和 13.7 Ω 串着分水压：进去的份额 = 13.7 ÷ (200 + 13.7) ≈ <b>6.4%</b>（页面 7%）',
            '并起来的入口、负载细管 = 3 kΩ 与 6 kΩ 并联 = 2 kΩ；放大 = 100 × 2 kΩ ÷ 1.4 kΩ ≈ <b>143 倍</b>（页面 139，方向不反）',
            '从活塞算起 = 143 × 6.4% ≈ <b>9 倍</b>（页面 9）'
          ],
          a: '结论：共基出口太好推，200 Ω 的细管来的晃动大半掉在路上，只剩约 6%，从活塞算起只有约 9 倍。它适合接“流量型”信号，或者推水很有劲的活塞。'
        }
      }
    ]
  },

  7: {
    t: '差分放大电路',
    src: '数字来自第 7 章：第 5 步（长尾，R_e = R_c = 10 kΩ，A_d ≈ −176，U_C ≈ 6.38 V）、第 6 步（单端 A_c ≈ −0.49）、第 7 步（恒流源 A_c ≈ −0.0050）；第 2、3 题在"自己玩"里把 R_e 改成 20 kΩ、再把 R_c、R_e 都改成 5 kΩ 重新量得。V_CC = V_EE = 12 V，R_b = 1 kΩ，β = 100，U_BE ≈ 0.65 V，恒流源输出电阻 1 MΩ；K_CMR 取单端：|A_d/2| ÷ |A_c1|。',
    items: [
      {
        q: '长尾差分放大电路：V_CC = V_EE = 12 V，R_c = 10 kΩ，R_e = 10 kΩ，R_b = 1 kΩ，β = 100，U_BE ≈ 0.65 V，输入都是 0 V。求每管的 I_CQ、U_CQ，再求双端 A_d、单端 A_c1 和 K_CMR；最后换成 r_o = 1 MΩ 的恒流源尾巴再求 A_c1。',
        steps: [
          'I_tail = (V_EE − U_BEQ)/R_e = (12 − 0.65) V / 10 kΩ ≈ 1.13 mA，每管 I_EQ ≈ I_CQ ≈ <b>0.57 mA</b>',
          'U_CQ = V_CC − I_CQ·R_c = 12 − 0.57 mA × 10 kΩ ≈ <b>6.3 V</b>（页面 6.38 V）',
          'I_BQ = 0.57 mA / 100 = 5.7 µA，r_be ≈ 26 mV / 5.7 µA ≈ <b>4.6 kΩ</b>',
          '双端 A_d = −β·R_c/(R_b + r_be) = −100 × 10 kΩ / (1 + 4.6) kΩ ≈ <b>−179</b>（页面 −176）',
          '单端共模 A_c1 ≈ −R_c/(2R_e) = −10/20 = <b>−0.5</b>（页面 −0.49）'
        ],
        a: '单端 A_d1 ≈ −89，K_CMR ≈ 89/0.5 ≈ <b>180</b>（页面 88/0.49 ≈ 180）。换成 1 MΩ 恒流源：A_c1 ≈ −R_c/(2r_o) = −10 kΩ/(2 MΩ) = <b>−0.005</b>（页面 −0.0050），K_CMR ≈ 89/0.005 ≈ <b>17,800</b>，提高约 100 倍。',
        S: {
          q: '两个阀门共用一根长尾细管：两台水泵都是 12 V（上面一台、下面一台往下抽），入口细管 10 kΩ，长尾细管 10 kΩ，控制口前各有一段 1 kΩ 细管，阀门 100 倍，两个控制口水位都是 0。求每个阀门的平时流量和入口水位，再求一推一拉时的放大倍数、两边一起推时的放大倍数和“挡干扰能力”；最后把长尾细管换成定量泵（等效 1 MΩ 的细管）再求一起推时的放大倍数。',
          steps: [
            '长尾细管两端水位差 = 12 − 0.65 = 11.35 V，总流量 = 11.35 V ÷ 10 kΩ ≈ 1.13 mA，两个阀门各分一半，每个约 <b>0.57 mA</b>',
            '入口水位 = 12 − 0.57 mA × 10 kΩ ≈ <b>6.3 V</b>（页面 6.38 V）',
            '控制口那截阻力 = 26 mV ÷ 5.7 µA ≈ <b>4.6 kΩ</b>（5.7 µA 是控制口流量）',
            '一推一拉：尾巴不动，每边就是一个普通的阀门放大，两边高度差放大 = 100 × 入口细管 10 kΩ ÷ (1 + 4.6) kΩ ≈ <b>179 倍</b>（页面 176）',
            '两边一起推：两个阀门合用尾巴，对每个阀门相当于出口接了一根两倍长（2R_e = 20 kΩ）的细管，单边放大 ≈ 入口细管 ÷ 这根尾管 = 10 ÷ 20 = <b>0.5 倍</b>（页面 0.49）'
          ],
          a: '单边“推拉”放大约 89 倍，“一起推”只有 0.5 倍，比值约 <b>180</b>。换成定量泵（等效 1 MΩ）：一起推 = 10 kΩ ÷ 2 MΩ = <b>0.005 倍</b>（页面 0.0050），比值约 17,800，挡干扰的能力提高约 100 倍。'
        }
      },
      {
        q: '同一个差分电路，只把 R_e 换成 20 kΩ（V_EE = 12 V，R_c = 10 kΩ，R_b = 1 kΩ，β = 100，U_BE ≈ 0.65 V）。求每管 I_CQ、U_CQ、双端 A_d，再求 A_c1 和 K_CMR，并判断加大 R_e 对 K_CMR 有没有明显帮助。',
        steps: [
          'I_tail = (12 − 0.65) V / 20 kΩ ≈ 0.57 mA，每管 I_CQ ≈ <b>0.28 mA</b>',
          'U_CQ = 12 − 0.28 mA × 10 kΩ ≈ <b>9.2 V</b>（页面 9.19 V）',
          'I_BQ = 0.28 mA / 100 = 2.8 µA，r_be ≈ 26 mV / 2.8 µA ≈ <b>9.3 kΩ</b>（电流小了，r_be 变大）'
        ],
        last: '双端 A_d = −100 × 10 kΩ / (1 + 9.3) kΩ ≈ <b>−97</b>（页面 −97）。',
        a: '共模：A_c1 ≈ −R_c/(2R_e) = −10/40 = <b>−0.25</b>（页面 −0.25），比原来的 −0.5 小一半；但 A_d 也从 −176 掉到 −97，单端 K_CMR ≈ 48.5/0.25 ≈ <b>194</b>（原来约 180），几乎没提高。想大幅提高 K_CMR，要换恒流源，不是单纯加大 R_e。',
        S: {
          q: '同一套两个阀门的水路，只把长尾细管换成 20 kΩ（其余不变）。求每个阀门的平时流量、入口水位、一推一拉的放大倍数，再求一起推时的放大倍数和“挡干扰能力”，并判断把尾管加长有没有明显帮助。',
          steps: [
            '总流量 = 11.35 V ÷ 20 kΩ ≈ 0.57 mA，每个阀门约 <b>0.28 mA</b>',
            '入口水位 = 12 − 0.28 mA × 10 kΩ ≈ <b>9.2 V</b>（页面 9.19 V）',
            '控制口那截阻力 = 26 mV ÷ 2.8 µA ≈ <b>9.3 kΩ</b>（水流小了，这截阻力变大）'
          ],
          last: '一推一拉的放大 = 100 × 10 kΩ ÷ (1 + 9.3) kΩ ≈ <b>97 倍</b>（页面 97）。',
          a: '一起推：尾管变成 2 × 20 = 40 kΩ，单边放大 = 10 ÷ 40 = <b>0.25 倍</b>（页面 0.25），比原来小一半；可一推一拉的放大也从 176 掉到 97，“挡干扰能力”只从约 180 变到约 <b>194</b>，几乎没提高。想大幅提高，要换定量泵，不是把尾管加长。'
        }
      },
      {
        q: '再换一组：R_c = 5 kΩ，R_e = 5 kΩ，其余不变（V_CC = V_EE = 12 V，R_b = 1 kΩ，β = 100，U_BE ≈ 0.65 V）。求每管 I_CQ、U_CQ、双端 A_d、单端 A_c1，再求换成 1 MΩ 恒流源尾巴后的 A_c1 和 K_CMR。',
        steps: [
          'I_tail = (12 − 0.65) V / 5 kΩ = 2.27 mA，每管 I_CQ ≈ <b>1.13 mA</b>',
          'U_CQ = 12 − 1.13 mA × 5 kΩ ≈ <b>6.3 V</b>（页面 6.39 V）',
          'I_BQ = 1.13 mA / 100 = 11.3 µA，r_be ≈ 26 mV / 11.3 µA ≈ <b>2.3 kΩ</b>；双端 A_d = −100 × 5 kΩ / (1 + 2.3) kΩ ≈ <b>−152</b>（页面 −150）',
          '长尾时 A_c1 ≈ −R_c/(2R_e) = −5/10 = <b>−0.5</b>（页面 −0.49）',
          '换恒流源：A_c1 ≈ −R_c/(2r_o) = −5 kΩ/(2 MΩ) = <b>−0.0025</b>（页面 −0.0025）'
        ],
        a: '结论：Q 点居中（U_CQ ≈ 6.3 V），A_d ≈ −152。单端 A_d1 ≈ −76，换恒流源后 K_CMR ≈ 76/0.0025 ≈ <b>30,000</b>（长尾时只有约 76/0.5 ≈ 150）。R_c、R_e 同时变，A_c1 的比值不变，K_CMR 只能靠换尾巴来提高。',
        S: {
          q: '再换一组：入口细管和长尾细管都换成 5 kΩ，其余不变（两台水泵 12 V，控制口前各 1 kΩ，阀门 100 倍）。求每个阀门的流量、入口水位、一推一拉的放大倍数、一起推时的放大倍数，再求把尾管换成定量泵（等效 1 MΩ）后一起推时的放大倍数和“挡干扰能力”。',
          steps: [
            '总流量 = 11.35 V ÷ 5 kΩ = 2.27 mA，每个阀门约 <b>1.13 mA</b>',
            '入口水位 = 12 − 1.13 mA × 5 kΩ ≈ <b>6.3 V</b>（页面 6.39 V）',
            '控制口那截阻力 = 26 mV ÷ 11.3 µA ≈ 2.3 kΩ；一推一拉的放大 = 100 × 5 kΩ ÷ (1 + 2.3) kΩ ≈ <b>152 倍</b>（页面 150）',
            '一起推：尾管相当于 2 × 5 = 10 kΩ，单边放大 = 5 ÷ 10 = <b>0.5 倍</b>（页面 0.49）',
            '换定量泵：一起推 = 5 kΩ ÷ 2 MΩ = <b>0.0025 倍</b>（页面 0.0025）'
          ],
          a: '结论：入口水位居中。一推一拉单边放大约 76 倍，换定量泵后“挡干扰能力”≈ 76 ÷ 0.0025 ≈ <b>30,000</b>，尾管细管时只有约 150。想挡得狠，换尾巴比调细管长短管用得多。'
        }
      }
    ]
  },

  8: {
    t: '集成运放',
    src: '数字来自第 8 章第 1 步（镜像电流源，R_REF = 11.3 kΩ，R_L 从 1 kΩ 拖到 11 kΩ：I_R = 1.004 mA，I_C1 = 1.084 mA → 0.989 mA）；第 2、3 题在该步里把 R_REF 改成 22.6 kΩ（I_C1 = 546 µA → 520 µA）和 5.65 kΩ（R_L 拖到 8 kΩ 时 I_C1 = 1.49 mA）重新量得。V_CC = 12 V，β = 100，U_BE 取 0.7 V（页面约 0.69 V），厄利电压 V_A = 100 V。手算的 I_C1 比页面小约 5–10%：页面里 T1 的 U_CE 远大于 T0 的 0.7 V，厄利效应让电流略大（这正是 r_o 的来源）。',
    items: [
      {
        q: '镜像电流源：V_CC = 12 V，R = 11.3 kΩ，β = 100，U_BE ≈ 0.7 V，V_A = 100 V，负载接在 T1 集电极和 V_CC 之间。求 I_R、I_C1，并估计负载 R_L 从 1 kΩ 变到 11 kΩ 时，I_C1 变化了多少。',
        steps: [
          'I_R = (V_CC − U_BE)/R = (12 − 0.7) V / 11.3 kΩ = <b>1.00 mA</b>（页面 1.004 mA）',
          'I_C1 = I_R/(1 + 2/β) = 1.00 mA / 1.02 ≈ <b>0.98 mA</b>（页面 0.99–1.08 mA，差的部分就是下面的厄利效应）',
          'T1 集电极电压 U_O = V_CC − I_C1·R_L：R_L = 1 kΩ 时约 <b>11.0 V</b>，R_L = 11 kΩ 时约 <b>1.2 V</b>（页面 10.92 V、1.12 V），U_CE1 一共变了 ΔU ≈ 9.8 V',
          '输出电阻 r_o = V_A/I_C ≈ 100 V / 0.98 mA ≈ <b>102 kΩ</b>；ΔI_C1 ≈ ΔU/r_o = 9.8 V / 102 kΩ ≈ <b>0.096 mA</b>'
        ],
        a: '结论：R_L 变了 11 倍，I_C1 只变约 0.1 mA（约 10%）。页面读数 1.084 mA → 0.989 mA，变化 0.095 mA，和手算 0.096 mA 对得上：电流源“几乎”恒流，不恒的那一点由 r_o ≈ 100 kΩ 决定。',
        S: {
          q: '两个一模一样的阀门 T0、T1：T0 的控制口和入口接在一起，经 11.3 kΩ 的细管接到 12 V 的大水泵；T1 的控制口接同一根线，下游接负载细管。阀门放大 100 倍，T0 自己要吃掉 0.7 V，阀门两端每多 100 V 落差流量就多出一倍。求 T0 的流量、T1 的流量，再估计下游负载细管从 1 kΩ 换成 11 kΩ 时 T1 的流量变化多少。',
          steps: [
            'T0 的流量 = (12 − 0.7) V ÷ 11.3 kΩ = <b>1.00 mA</b>（页面 1.004 mA）',
            'T1 照抄，但要从 T0 的流量里扣掉两个控制口各吃的一小股（各 1/100）：T1 流量 = 1.00 ÷ 1.02 ≈ <b>0.98 mA</b>（页面 0.99–1.08 mA）',
            'T1 入口水位 = 12 V − 流量 × 负载细管：1 kΩ 时约 <b>11.0 V</b>，11 kΩ 时约 <b>1.2 V</b>（页面 10.92 V、1.12 V）——阀门两端的落差一共变了约 9.8 V',
            '这台“定量泵”并不绝对定量：它相当于并了一根 100 V ÷ 0.98 mA ≈ <b>102 kΩ</b> 的细管，落差每变 1 V，流量多出 1 V ÷ 102 kΩ；9.8 V 的变化让流量变 9.8 V ÷ 102 kΩ ≈ <b>0.096 mA</b>'
          ],
          a: '结论：下游细管换粗了 11 倍，T1 的流量只变约 0.1 mA（约 10%）。页面读数 1.084 mA → 0.989 mA，变化 0.095 mA，对得上。'
        }
      },
      {
        q: '同一个镜像电流源，只把 R 换成 22.6 kΩ（V_CC = 12 V，β = 100，U_BE ≈ 0.7 V，V_A = 100 V）。求 I_R、I_C1，估计 R_L 从 1 kΩ 变到 11 kΩ 时 I_C1 变化多少，并说明电流小一半后“恒流”是变好还是变差。',
        steps: [
          'I_R = (12 − 0.7) V / 22.6 kΩ = <b>0.50 mA</b>（页面 502.6 µA）',
          'I_C1 = I_R/(1 + 2/β) = 0.50 / 1.02 ≈ <b>0.49 mA</b>（页面 520–546 µA，页面比手算大约 10%，来自厄利效应）',
          'U_O = 12 − I_C1·R_L：R_L = 1 kΩ 时 ≈ <b>11.5 V</b>，R_L = 11 kΩ 时 ≈ <b>6.6 V</b>（页面 11.45 V、6.28 V），ΔU_CE1 ≈ 4.9 V'
        ],
        last: 'r_o = V_A/I_C ≈ 100 V / 0.49 mA ≈ 204 kΩ；ΔI_C1 ≈ ΔU/r_o = 4.9 V / 204 kΩ ≈ <b>24 µA</b>（页面 546 → 520 µA，变化 25 µA）。',
        a: '结论：电流只变了约 24 µA，占 0.49 mA 的约 5%，比上一题的 10% 更恒定：电流越小，r_o = V_A/I_C 越大，同样的电压变化引起的电流变化越小。',
        S: {
          q: '同一对阀门，只把上面的细管换成 22.6 kΩ。求 T0、T1 的流量，估计下游负载细管从 1 kΩ 换成 11 kΩ 时 T1 的流量变化多少，并说明流量小一半后“定量”是变好还是变差。',
          steps: [
            'T0 的流量 = (12 − 0.7) V ÷ 22.6 kΩ = <b>0.50 mA</b>（页面 502.6 µA）',
            'T1 流量 = 0.50 ÷ 1.02 ≈ <b>0.49 mA</b>（页面 520–546 µA，页面比手算大约 10%，因为 T1 两端落差大得多）',
            'T1 入口水位 = 12 − 流量 × 负载细管：1 kΩ 时 ≈ <b>11.5 V</b>，11 kΩ 时 ≈ <b>6.6 V</b>（页面 11.45 V、6.28 V），落差一共变了约 4.9 V'
          ],
          last: '定量泵“不死”的程度 = 100 V ÷ 0.49 mA ≈ 204 kΩ 的细管；落差变 4.9 V，流量变 4.9 V ÷ 204 kΩ ≈ <b>24 µA</b>（页面变化 25 µA）。',
          a: '结论：流量只变约 24 µA，占 0.49 mA 的约 5%，比上一题的 10% 更“定量”：流量越小，并的那根细管越粗（越长越细越稳），同样的水位变化引起的流量变化越小。'
        }
      },
      {
        q: '再换一组：R = 5.65 kΩ（V_CC = 12 V，β = 100，U_BE ≈ 0.7 V）。求 I_R、I_C1；为了让 T1 保持在放大区（U_CE1 ≥ 0.4 V），R_L 最大能取多少？如果 R_L 取 8 kΩ，I_C1 会怎样？',
        steps: [
          'I_R = (12 − 0.7) V / 5.65 kΩ = <b>2.0 mA</b>（页面 2.004 mA）',
          'I_C1 = I_R/(1 + 2/β) = 2.0 / 1.02 ≈ <b>1.96 mA</b>（页面 1.99–2.14 mA）',
          'T1 要在放大区：U_CE1 = V_CC − I_C1·R_L ≥ 0.4 V，所以 R_L ≤ (12 − 0.4) V / 1.96 mA ≈ <b>5.9 kΩ</b>（页面 R_L = 6 kΩ 时 U_O = 0.26 V，已在边上）',
          'R_L = 8 kΩ：恒流要压掉 1.96 mA × 8 kΩ ≈ 15.7 V，超过 12 V，做不到——T1 进入饱和，电流只剩 ≈ V_CC/R_L = 12 V / 8 kΩ ≈ <b>1.5 mA</b>（页面 1.49 mA）'
        ],
        a: '结论：镜像电流源只在 U_CE1 够大时才恒流：这里 R_L ≲ 5.9 kΩ 时 I_C1 ≈ 2 mA 不变，R_L 到 8 kΩ 就掉成 1.5 mA，R_L 到 11 kΩ 掉成 1.09 mA（页面 1.087 mA）。电流越大，能带的负载越小。',
        S: {
          q: '再换一组：上面的细管换成 5.65 kΩ（水泵 12 V，阀门 100 倍，T0 吃掉 0.7 V）。求 T0、T1 的流量；为了让 T1 阀门不到底（两端落差至少 0.4 V），下游负载细管最长能取多少？如果取 8 kΩ，T1 的流量会怎样？',
          steps: [
            'T0 的流量 = (12 − 0.7) V ÷ 5.65 kΩ = <b>2.0 mA</b>（页面 2.004 mA）',
            'T1 流量 = 2.0 ÷ 1.02 ≈ <b>1.96 mA</b>（页面 1.99–2.14 mA）',
            '要让 T1 落差不低于 0.4 V：负载细管 ≤ (12 − 0.4) V ÷ 1.96 mA ≈ <b>5.9 kΩ</b>（页面 6 kΩ 时 T1 入口水位只剩 0.26 V，已在边上）',
            '取 8 kΩ：要让 1.96 mA 流过它，得掉 1.96 × 8 ≈ 15.7 V，可水泵只有 12 V——T1 阀门开到底，流量只能是 12 V ÷ 8 kΩ ≈ <b>1.5 mA</b>（页面 1.49 mA）'
          ],
          a: '结论：定量泵只有在阀门两端有足够落差时才定量：负载细管 ≲ 5.9 kΩ 时流量稳在约 2 mA，到 8 kΩ 就掉成 1.5 mA，到 11 kΩ 掉成 1.09 mA（页面 1.087 mA）。流量定得越大，能带的下游越短。'
        }
      }
    ]
  },

  9: {
    t: '频率响应',
    src: '数字来自第 9 章：第 5 步（f_L ≈ 71.7 Hz，f_H ≈ 532 kHz，中频 53.6 倍）、第 4 步（去掉 C_μ 后 f_H ≈ 8 MHz）；第 2、3 题在"自己玩"里把 R_L 改成 6 kΩ（f_H ≈ 407 kHz，中频 71.5 倍）、把 C_e 改成 22 µF 且 C_μ 改成 10 pF（f_L ≈ 307 Hz，f_H ≈ 275 kHz）重新量得。静态 I_CQ ≈ 1.8 mA，g_m ≈ 69 mS，C_π = 35 pF，输入端看到的电阻 R_s ∥ R_b ∥ r_be ≈ 0.55 kΩ。手算与页面差在 3% 以内。',
    items: [
      {
        q: '共射放大电路：g_m ≈ 69 mS，R_C = R_L = 3 kΩ，C_π = 35 pF，C_μ = 5 pF，输入端看到的电阻 R ≈ 0.55 kΩ。求密勒电容 C_M、上限截止频率 f_H，以及假设 C_μ = 0 时的 f_H。',
        steps: [
          'R_L′ = R_C ∥ R_L = 1.5 kΩ，g_m·R_L′ ≈ 69 mS × 1.5 kΩ ≈ <b>104</b>',
          'C_M = (1 + g_m R_L′)·C_μ ≈ 105 × 5 pF ≈ <b>525 pF</b>',
          '输入端总电容 ≈ C_π + C_M = 35 + 525 = 560 pF；f_H = 1/(2πRC) = 1/(2π × 0.55 kΩ × 560 pF) ≈ <b>517 kHz</b>（页面 532 kHz）'
        ],
        a: '若 C_μ = 0：f_H = 1/(2π × 0.55 kΩ × 35 pF) ≈ <b>8.3 MHz</b>（页面约 8 MHz）。5 pF 的小电容被密勒效应放大了 105 倍，f_H 掉了约 16 倍（页面 15 倍）。',
        S: {
          q: '第 5 章那套水路：阀门每推 1 点输出就晃 104 倍（放大倍数），阀门里藏着两张小膜，连着控制口和出口的 C_π = 35 pF，连着控制口和输出那一侧的 C_μ = 5 pF；从控制口那边看进去的细管阻力约 0.55 kΩ。求 C_μ 从控制口看起来有多大，以及推快到每秒多少次时放大倍数掉到七成（f_H）；再求假设没有 C_μ 时的 f_H。',
          steps: [
            '放大倍数：并起来的入口、负载细管 1.5 kΩ，阀门“推一点出多少”约 69 mS，二者相乘 ≈ <b>104</b>——输出一头比控制口晃得大 104 倍，方向相反',
            'C_μ 两头一头被拉、一头被反着拉，从控制口看就像一张大了 (1 + 104) 倍的膜：105 × 5 pF ≈ <b>525 pF</b>（对面有人用 105 倍的力反推）',
            '控制口总共要灌的“膜” = 35 + 525 = 560 pF；膜越大、细管阻力越大，越灌不满，拐点出现在每秒约 0.16 ÷ (0.55 kΩ × 560 pF) ≈ <b>517 kHz</b>（页面 532 kHz）'
          ],
          a: '没有 C_μ：只剩 35 pF，拐点出现在每秒约 0.16 ÷ (0.55 kΩ × 35 pF) ≈ <b>8.3 MHz</b>（页面约 8 MHz）。最小的一张膜被“反拉”放大了 105 倍，拐点慢了约 16 倍（页面 15 倍）。'
        }
      },
      {
        q: '同一个电路，只把 R_L 从 3 kΩ 换成 6 kΩ（R_C = 3 kΩ，g_m ≈ 69 mS，C_π = 35 pF，C_μ = 5 pF，R ≈ 0.55 kΩ）。求 f_H，并说明中频增益变大后 f_H 怎么变。',
        steps: [
          'R_L′ = R_C ∥ R_L = 3 kΩ ∥ 6 kΩ = 2 kΩ，g_m·R_L′ ≈ 69 mS × 2 kΩ ≈ <b>138</b>',
          'C_M = (1 + 138) × 5 pF ≈ <b>695 pF</b>，输入端总电容 ≈ 35 + 695 = <b>730 pF</b>'
        ],
        last: 'f_H = 1/(2πRC) = 1/(2π × 0.55 kΩ × 730 pF) ≈ <b>396 kHz</b>（页面 407 kHz，差 3%）。',
        a: '结论：R_L 加大，中频增益从 53.6 升到 71.5（×1.33），f_H 却从 532 kHz 降到 407 kHz（×0.77）。增益 × 带宽：53.6 × 532 ≈ 28,500，71.5 × 407 ≈ 29,100，几乎不变——增益和带宽此消彼长。',
        S: {
          q: '同一套水路，只把下游负载细管从 3 kΩ 换成 6 kΩ（入口细管仍是 3 kΩ）。求拐点（f_H），并说明放大倍数变大以后拐点怎么变。',
          steps: [
            '并起来的入口、负载细管 = 3 kΩ 与 6 kΩ 并联 = 2 kΩ，阀门“推一点出多少” 69 mS × 2 kΩ ≈ <b>138 倍</b>',
            'C_μ 看起来的大小 = (1 + 138) × 5 pF ≈ <b>695 pF</b>，控制口总共要灌的膜 ≈ 35 + 695 = <b>730 pF</b>'
          ],
          last: '拐点 ≈ 0.16 ÷ (0.55 kΩ × 730 pF) ≈ <b>396 kHz</b>（页面 407 kHz，差 3%）。',
          a: '结论：放大倍数从 53.6 升到 71.5（×1.33），拐点却从每秒 53 万次降到 41 万次（×0.77）。放大得越多，被“反拉”的小膜越大，拐点越早到来；倍数 × 拐点几乎不变（约 28,500 对 29,100）。'
        }
      },
      {
        q: '再换一组：C_e 从 100 µF 换成 22 µF，C_μ 从 5 pF 换成 10 pF，其余不变（R_L = 3 kΩ，g_m·R_L′ ≈ 104，C_π = 35 pF，R ≈ 0.55 kΩ；原来 C_e = 100 µF 时 f_L ≈ 70 Hz）。求 f_L、f_H 和通频带。',
        steps: [
          'C_e 决定 f_L：f_L = 1/(2πRC_e)，原来 70 Hz 对应 R = 1/(2π × 70 Hz × 100 µF) ≈ 22.7 Ω；现在 f_L = 1/(2π × 22.7 Ω × 22 µF) ≈ <b>319 Hz</b>（页面 307 Hz，差 4%）',
          'C_M = (1 + 104) × 10 pF ≈ <b>1050 pF</b>，输入端总电容 ≈ 35 + 1050 = <b>1085 pF</b>',
          'f_H = 1/(2π × 0.55 kΩ × 1085 pF) ≈ <b>267 kHz</b>（页面 275 kHz，差 3%）',
          '通频带 BW = f_H − f_L ≈ 267 kHz − 0.32 kHz ≈ <b>267 kHz</b>'
        ],
        a: '结论：C_e 小了，f_L 从 70 Hz 抬到约 320 Hz，音频里 20–320 Hz 的低音被削弱；C_μ 大了，f_H 从 530 kHz 降到约 270 kHz（还在音频之上）。f_L ∝ 1/C_e，f_H 随 C_M 变大而下降。',
        S: {
          q: '再换一组：旁路橡皮膜 C_e 从 100 µF 换成 22 µF，阀门里的小膜 C_μ 从 5 pF 换成 10 pF，其余不变（阀门放大倍数 104，C_π = 35 pF，细管阻力 0.55 kΩ；原来 C_e = 100 µF 时慢边拐点约每秒 70 次）。求慢边拐点 f_L、快边拐点 f_H 和能用的范围。',
          steps: [
            '慢边拐点由旁路膜 C_e 决定：膜越大，越晚绷紧。拐点 ∝ 1 ÷ 膜大小，原来 100 µF 对应 70 次/秒；换成 22 µF，拐点 ≈ 70 × 100 ÷ 22 ≈ <b>319 次/秒</b>（页面 307）',
            'C_μ 看起来的大小 = (1 + 104) × 10 pF ≈ <b>1050 pF</b>，控制口总共要灌的膜 ≈ 35 + 1050 = <b>1085 pF</b>',
            '快边拐点 ≈ 0.16 ÷ (0.55 kΩ × 1085 pF) ≈ <b>267 kHz</b>（页面 275 kHz）',
            '能用的范围（通频带）≈ 从每秒 320 次到 26.7 万次，≈ <b>267 kHz</b> 宽'
          ],
          a: '结论：旁路膜小了，慢边拐点从每秒 70 次抬到约 320 次，更多低音被削弱；阀门里的小膜大了，快边拐点从每秒 53 万次降到约 27 万次，仍然高于音频。'
        }
      }
    ]
  },

  10: {
    t: '负反馈',
    src: '数字来自第 10 章：第 3 步（R_f = 9 kΩ，R_1 = 1 kΩ，A = 10 万，A_f = 9.999）、第 4 步（A = 2 万时 9.995）、第 5 步的频率特性读数（闭环 f_H ≈ 98.4 kHz）；第 2、3 题把 R_f 改成 99 kΩ（A_f = 99.899，f_H ≈ 9.93 kHz）、R_f 改成 19 kΩ 且 A 降到 1000（A_f = 19.603，f_H ≈ 504 Hz）重新扫频量得。运放开环极点 10 Hz，增益带宽积 ≈ 1 MHz；A_f 取低频平台值（"自己玩"里 1 kHz 的实时读数会受带宽影响，A 小时会偏低）。',
    items: [
      {
        q: '同相放大器：R_f = 9 kΩ，R_1 = 1 kΩ，运放开环放大倍数 A = 10 万。求 F、A_f，输入 0.5 V 时的 u_O；再求 A 掉到 2 万时 A_f 变化多少，以及闭环带宽。',
        steps: [
          'F = R_1/(R_1 + R_f) = 1/(1 + 9) = <b>0.1</b>，AF = 10⁵ × 0.1 = <b>10⁴</b>（≫ 1，深度负反馈）',
          'A_f = A/(1 + AF) = 10⁵/(1 + 10⁴) ≈ <b>9.999</b> ≈ 1/F = 10（页面 9.999）；u_O ≈ 10 × 0.5 V = <b>5 V</b>（页面 5.00 V）',
          'A 掉到 2 万：AF = 2000，A_f = 20000/2001 ≈ <b>9.995</b>（页面 9.995），A 变了 −80%，A_f 只变 −0.04%',
          '闭环带宽 f_Hf ≈ (1 + AF)·f_p ≈ 增益带宽积 × F = 1 MHz × 0.1 = <b>100 kHz</b>（页面 98.4 kHz）'
        ],
        a: '结论：A_f ≈ 1/F = 10，由两个电阻决定；用 10 万倍换来 10 倍，运放变 5 倍它几乎不动，带宽扩到 100 kHz（开环只有 10 Hz）。',
        S: {
          q: '超级阀门（灵敏度 10 万倍）接成回流：出口经两段细管 R_f = 9 kΩ（9 份长）、R_1 = 1 kΩ（1 份长）通到水池，中点接回 − 口，+ 口水位 0.5 V。求送回的比例、放大倍数、出口水位；再求阀门灵敏度掉到 2 万时倍数变多少，以及能跟上的最快晃动。',
          steps: [
            '送回的比例 = R_1 ÷ (R_1 + R_f) = 1 ÷ 10 = <b>0.1</b>；“灵敏度 × 送回比例” = 10 万 × 0.1 = <b>1 万</b>，远大于 1，阀门有大把余量',
            '放大倍数 ≈ 1 ÷ 送回比例 = 1 + 9/1 = <b>10 倍</b>（精确：10 万 ÷ (1 + 1 万) ≈ 9.999，页面 9.999）；出口水位 ≈ 10 × 0.5 = <b>5 V</b>（页面 5.00 V）',
            '阀门换成只有 2 万倍灵敏：余量变成 2000，倍数 = 2 万 ÷ 2001 ≈ <b>9.995</b>（页面 9.995）——灵敏度掉了 80%，倍数只变 0.04%',
            '能跟上的最快晃动 ≈ 阀门“倍数 × 快慢”的固定积 1 MHz × 送回比例 0.1 = <b>10 万次/秒</b>（页面 98.4 kHz）'
          ],
          a: '结论：倍数只看两段细管的比例（10 倍），阀门变迟钝 5 倍它几乎不变；而且能跟上的快慢从 10 次/秒扩到约 10 万次/秒。'
        }
      },
      {
        q: '同一个电路，只把 R_f 换成 99 kΩ（R_1 = 1 kΩ，A = 10 万，运放增益带宽积 1 MHz）。求 F、A_f 和闭环带宽。',
        steps: [
          'F = R_1/(R_1 + R_f) = 1/(1 + 99) = <b>0.01</b>，AF = 10⁵ × 0.01 = <b>1000</b>（仍 ≫ 1）',
          'A_f = A/(1 + AF) = 10⁵/1001 ≈ <b>99.90</b>（页面 99.899），≈ 1/F = 100'
        ],
        last: '闭环带宽 f_Hf ≈ 增益带宽积 × F = 1 MHz × 0.01 = <b>10 kHz</b>（页面 9.93 kHz）。',
        a: '结论：倍数从 10 提到 100，带宽从 100 kHz 降到 10 kHz；倍数 × 带宽始终 ≈ 1 MHz。此时若运放 A 掉到 2 万：AF = 200，A_f = 20000/201 ≈ 99.50（页面 99.498），只变 −0.4%，比第 1 题的 −0.04% 大，因为余量 AF 变小了；带宽也降到约 2 kHz（页面 1.99 kHz）。',
        S: {
          q: '同一套回流，只把长的那段细管换成 R_f = 99 kΩ（99 份长），短的 R_1 = 1 kΩ，超级阀门灵敏度 10 万倍。求送回的比例、放大倍数和能跟上的最快晃动。',
          steps: [
            '送回的比例 = 1 ÷ (1 + 99) = <b>0.01</b>；“灵敏度 × 送回比例” = 10 万 × 0.01 = <b>1000</b>，余量仍很大',
            '放大倍数 = 10 万 ÷ (1 + 1000) ≈ <b>99.90</b>（页面 99.899），≈ 1 ÷ 送回比例 = 100 倍'
          ],
          last: '能跟上的最快晃动 ≈ 固定积 1 MHz × 送回比例 0.01 = <b>1 万次/秒</b>（页面 9.93 kHz）。',
          a: '结论：倍数从 10 提到 100，能跟上的快慢从 10 万次/秒降到 1 万次/秒：倍数 × 快慢 ≈ 100 万。要是阀门灵敏度再掉到 2 万：余量变成 200，倍数 ≈ 99.50（页面 99.498），只变 0.4%，比上一题的 0.04% 大，因为余量变小了；能跟上的快慢也降到约 2 千次/秒（页面 1.99 kHz）。'
        }
      },
      {
        q: '再换一组：R_f = 19 kΩ，R_1 = 1 kΩ，运放开环放大倍数只有 A = 1000（增益带宽积仍 1 MHz）。求 F、A_f，和理想值 1/F 比偏差多少，再求闭环带宽。',
        steps: [
          'F = 1/(1 + 19) = <b>0.05</b>，AF = 1000 × 0.05 = <b>50</b>（只比 1 大 50 倍，不算“很大”）',
          'A_f = A/(1 + AF) = 1000/51 ≈ <b>19.61</b>（页面 19.603）',
          '理想值 1/F = 1 + R_f/R_1 = <b>20</b>；偏差 = (20 − 19.61)/20 ≈ <b>2%</b>，约等于 1/(1 + AF) = 1/51',
          '闭环带宽 f_Hf = (1 + AF)·f_p = 51 × 10 Hz ≈ <b>510 Hz</b>（页面 504 Hz）'
        ],
        a: '结论：A 只有 1000 时 AF 只有 50，A_f 比理想 20 低了约 2%，带宽也只有约 510 Hz。同样的电阻，A = 10 万时 A_f = 19.996（页面 19.996，f_H 49.4 kHz）：运放余量越大，A_f 越接近 1/F。',
        S: {
          q: '再换一组：长的那段细管 R_f = 19 kΩ，短的 R_1 = 1 kΩ，超级阀门只有 1000 倍灵敏（不是 10 万倍）。求送回的比例、放大倍数、和“理想倍数”差多少，以及能跟上的最快晃动。',
          steps: [
            '送回的比例 = 1 ÷ (1 + 19) = <b>0.05</b>；“灵敏度 × 送回比例” = 1000 × 0.05 = <b>50</b>（只大 50 倍，余量不算大）',
            '放大倍数 = 1000 ÷ (1 + 50) ≈ <b>19.61 倍</b>（页面 19.603）',
            '“理想倍数”= 1 ÷ 送回比例 = 1 + 19/1 = <b>20 倍</b>；差了 (20 − 19.61) ÷ 20 ≈ <b>2%</b>，差不多是 1 ÷ 51',
            '能跟上的最快晃动 ≈ 51 × 10 ≈ <b>510 次/秒</b>（页面 504 Hz）'
          ],
          a: '结论：阀门灵敏度只有 1000 倍时，余量只剩 50，倍数比理想的 20 低约 2%，能跟上的快慢也只有约 510 次/秒；同样的细管，阀门灵敏度回到 10 万倍时，倍数 19.996（页面 19.996）。余量越大，越接近“只看细管比例”。'
        }
      }
    ]
  }
});
