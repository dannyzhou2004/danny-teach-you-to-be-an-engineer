/* 3D board stories for the power-electronics chapters (voltage = height; soft skin = water pipes) */
(function () {
  const PI = Math.PI, TAU = 2 * PI, mod = (x, m) => ((x % m) + m) % m;
  const lbl = (h, s) => ({ h, s: s || h });
  const rows = r => '<table>' + r.map(x => `<tr><td>${x[0]}</td><td><b>${x[1]}</b></td>${x[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, x[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';
  const CAM = { r: 13.5, th: 0.0, ph: 0.62, target: [0, 0.6, 0.6] };
  const VH = '<b>So liest du die Grafik:</b> Jede Leitung wird so hoch angehoben, wie ihre Spannung beträgt (0 V ist die halbtransparente Bezugsebene); die „Wand“ unter der Leitung ist die Spannung. Die gelben Kugeln sind der Strom – je schneller sie fließen, desto größer der Strom.';
  const VS = '<b>So liest du die Grafik:</b> Je höher das Wasserrohr, desto größer der Wasserdruck. Die blauen Tropfen sind der Wasserstrom – je schneller sie fließen, desto mehr Wasser.';

  /* =====================================================================
     ch0  RL + freewheeling diode
     ===================================================================== */
  M3D.story('rl', {
    title: 'Induktivität, Schalter und Freilaufdiode', wide: 1.55, softHud: true, cam: CAM,
    steps: [
      { t: 'Quelle, Schalter und Widerstand', hard: VH + '<br>Die 24-V-Quelle hebt die linke Leitung um 24 V an. Ist der Schalter geschlossen, liegt das rechte Ende des Widerstands an Masse, und die Spannung fällt am Widerstand von 24 V „schießend“ auf 0 ab: Der Widerstand ist eine schiefe Ebene. Öffnet der Schalter, fällt der Strom sofort auf null. Der Schalter öffnet und schließt von selbst in kurzen Abständen.', soft: VS + '<br>Die Pumpe hebt den Druck im linken Rohr auf 24. Ist das Ventil offen, fließt das Wasser durch das dünne Rohr (den Widerstand) vom hohen zum niedrigen Ort; schließt das Ventil, steht das Wasser sofort.' },
      { t: 'Eine Induktivität dazu: Der Strom steigt langsam', hard: 'Schalt die Induktivität in Reihe. Im Augenblick des Schließens ist der Strom noch 0; an der Induktivität liegt die ganze Spannung an (sieh dir den Höhenunterschied zwischen ihren Enden an). Der Strom steigt entlang τ = L/R langsam an, der Spannungsabfall an der Induktivität wird kleiner, der am Widerstand größer. Damit du es gut siehst, ist die Zeitkonstante hier 1 s; in einer echten Schaltung sind es Millisekunden.', soft: 'Eine Induktivität ist wie ein sehr langes, schweres Wasserrohr: Die Wassersäule hat Trägheit. Öffnet sich das Ventil, muss die Säule erst langsam in Gang kommen; deshalb steigt der Durchfluss nur allmählich.', mis: 'Eine Induktivität „verhindert“ den Strom nicht – sie verhindert nur seine <b>Änderung</b>. Im stationären Zustand ist die Spannungsdifferenz an ihren Enden null.' },
      { t: 'Schalter öffnen: Die Spannungsspitze', hard: 'Öffne den Schalter, solange der Strom noch fließt. Die Induktivität will den Strom aufrechterhalten, di/dt wird riesig, und u = L·di/dt zieht den Knoten hinter dem Schalter für einen Moment auf mehrere hundert Volt unter null (im Bild schießt er über die Skala hinaus und wird rot). Die Spannung am Schalter liegt weit über der Quellenspannung, der Schalter wird durchschlagen. Deshalb braucht jede induktive Last eine Freilaufdiode.', soft: 'Die Wassersäule schießt gerade, da schließt du das Ventil hart: <b>Wasserschlag</b>! Der Druck im Rohr schießt für einen Augenblick ins Extreme, das Ventil kann kaputtgehen.', mis: 'Wie hoch die Spitze ist, hängt nicht von der Quellenspannung ab, sondern davon, wie schnell der Strom unterbrochen wird.' },
      { t: 'Freilaufdiode dazu: Der Strom hat einen Weg', hard: 'Leg eine Diode antiparallel über die induktive Last. Öffnet der Schalter, läuft der Induktivitätsstrom über die Diode weiter: Der Knoten hinter dem Schalter fällt nur auf −0.7 V (Diodenspannung), der Strom klingt entlang τ ab, und es gibt keine Spitze mehr. Sieh zu, wie die gelben Kugeln nach dem Öffnen in den senkrechten Diodenzweig umlenken.', soft: 'Hinter das Ventil kommt ein Nebenweg mit einem <b>Rückschlagventil</b>. Schließt das Hauptventil, dreht die Wassersäule ihre Runde über den Nebenweg und kommt langsam zur Ruhe, ohne das Ventil zu treffen.' },
      { t: 'Schnelles Schalten: Der Mittelwert', ctl: [{ k: 'D', label: 'Tastgrad D', min: 0.1, max: 0.9, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) }],
        hard: 'Der Schalter öffnet und schließt schnell (Periode weit kleiner als τ). Die Induktivität schafft es nicht, den Strom stark zu ändern; er schwankt nur ein wenig um den Mittelwert D·U/R (Dreieck). Diode und Schalter lösen einander ab. Der Knoten hinter dem Schalter springt zwischen 24 V und 0; sein <b>Mittelwert</b> bestimmt die Stromstärke. Das ist der Vorläufer des Tiefsetzstellers aus Kapitel 3.', soft: 'Du öffnest und schließt den Wasserhahn blitzschnell. Die lange Wassersäule kommt mit Beschleunigen und Bremsen nicht hinterher; der Durchfluss schwankt nur leicht um seinen Mittelwert. Je länger der Hahn offen ist, desto größer der mittlere Durchfluss.' }
    ],
    build(W) {
      const B = M3D.board(W, {
        hs: 0.08, hMax: 4.2, Vref: 24, box: [-5, 5, -2.2, 2.2], per: 1.3,
        nodes: {
          g: [[-4, 0, -4, 1.5], [-4, 1.5, 4, 1.5], [0.8, 1.5, 0.8, 1.0], [4, 1.5, 4, 0.9]],
          v: [[-4, 0, -4, -1.5], [-4, -1.5, -2, -1.5]],
          sw: [[-0.6, -1.5, 2, -1.5], [0.8, -1.5, 0.8, -0.2]],
          m: [[3.4, -1.5, 4, -1.5], [4, -1.5, 4, -0.6]]
        },
        parts: [
          { id: 'V', type: 'V', a: 'g', b: 'v', pa: [-4, 0], pb: [-4, 0], lbl: lbl('Quelle 24 V', 'Pumpe 24'), lo: [-0.7, 0] },
          { id: 'S', type: 'S', a: 'v', b: 'sw', pa: [-2, -1.5], pb: [-0.6, -1.5], lbl: lbl('Schalter S', 'Ventil') },
          { id: 'D', type: 'D', a: 'g', b: 'sw', pa: [0.8, 1.0], pb: [0.8, -0.2], lbl: lbl('Freilaufdiode', 'Bypass-Rückschlagventil'), lo: [0.9, 0] },
          { id: 'R', type: 'R', a: 'sw', b: 'm', pa: [2, -1.5], pb: [3.4, -1.5], lbl: lbl('Widerstand R', 'dünnes Rohr R') },
          { id: 'L', type: 'L', a: 'm', b: 'g', pa: [4, -0.6], pb: [4, 0.9], lbl: lbl('Induktivität L', 'langes Rohr (träge)'), lo: [0.9, 0] },
          { id: 'Wb', type: 'W', a: 'm', b: 'g', pa: [4, -0.6], pb: [4, 0.9] }
        ],
        flows: [
          { id: 'src', pts: [[0.8, 1.5, 'g'], [-4, 1.5, 'g'], [-4, 0, 'g'], [-4, 0, 'v'], [-4, -1.5, 'v'], [-2, -1.5, 'v'], [-0.6, -1.5, 'sw'], [0.8, -1.5, 'sw']] },
          { id: 'dio', pts: [[0.8, 1.5, 'g'], [0.8, 1.0, 'g'], [0.8, -0.2, 'sw'], [0.8, -1.5, 'sw']] },
          { id: 'load', pts: [[0.8, -1.5, 'sw'], [2, -1.5, 'sw'], [3.4, -1.5, 'm'], [4, -1.5, 'm'], [4, -0.6, 'm'], [4, 0.9, 'g'], [4, 1.5, 'g'], [0.8, 1.5, 'g']] }
        ],
        nodeLabels: [{ n: 'sw', h: 'hinter dem Schalter', s: 'Druck hinter dem Ventil', at: [-0.1, -1.5] }]
      });
      const S = {}; let st = 0, t = 0, i = 0, cfg = {}, hold = 0;
      const U0 = 24, R = 2, Lh = 2, Vav = 600;
      S.step = k => {
        st = k; t = 0; i = 0;
        cfg = { L: k >= 1, D: k >= 3 };
        B.show(['g', 'v', 'sw', 'm', 'V', 'S', 'R', cfg.L ? 'L' : 'Wb', 'src', 'load'].concat(cfg.D ? ['D', 'dio'] : []));
        B.labels(); W.label('ref', lbl('0-V-Bezugsebene', 'Wasserspiegel (Druck 0)'), [-4.6, 0.02, 2.2], 'dim');
      };
      S.update = (dt, P) => {
        t += dt;
        let on;
        if (st === 0) on = (t % 3) < 1.6; else if (st === 1) on = true; else if (st === 2 || st === 3) on = (t % 5) < 3; else on = (t % 0.5) < (P.D || 0.5) * 0.5;
        let vsw = 0, iS = 0, iD = 0, spike = false;
        const n = 40, h = dt / n;
        for (let j = 0; j < n; j++) {
          if (on) { vsw = U0; }
          else if (i > 1e-4) { if (cfg.D) vsw = -0.7; else if (cfg.L) { vsw = U0 - Vav; spike = true; } else vsw = 0; }
          else { vsw = 0; i = 0; }
          if (cfg.L) { i += (vsw - R * i) / Lh * h; if (!on && i < 0) i = 0; } else i = Math.max(0, vsw / R);
        }
        if (on) { iS = i; iD = 0; } else if (cfg.D && i > 1e-4) { iD = i; iS = 0; } else { iS = i; iD = 0; }
        if (spike) hold = 1.5; hold = Math.max(0, hold - dt);
        B.set({ g: 0, v: U0, sw: vsw, m: cfg.L ? vsw - R * i : 0 }, { src: iS / 12, dio: iD / 12, load: i / 12 }, { S: { on }, D: { on: iD > 0.01 } });
        W.hud(rows([['Schalter', on ? 'geschlossen' : 'offen'], ['Strom i', i.toFixed(2) + ' A', i / 12], ['Spannung am Schalter', (U0 - vsw).toFixed(0) + ' V', Math.min(1, Math.abs(U0 - vsw) / 600)], hold > 0 ? ['⚠', 'Spitze: Schalter durchschlagen'] : ['Freilaufdiode', cfg.D ? (iD > 0.01 ? 'leitet' : 'sperrt') : 'keine']]));
      };
      return S;
    }
  });

  /* =====================================================================
     ch3  buck converter
     ===================================================================== */
  M3D.story('bk', {
    title: 'Wie der Tiefsetzsteller Schritt für Schritt entsteht', wide: 1.55, softHud: true, cam: { r: 16, th: 0, ph: 0.62, target: [0, 0.5, 0.6] },
    steps: [
      { t: 'Schalter direkt an der Last: Am Ausgang liegt ein Rechteck', hard: VH + '<br>Die 48-V-Quelle speist über den Schalter direkt den Lastwiderstand. Schalter zu: 48 V an der Last; offen: 0 V. Der Mittelwert ist D·48 V, doch die Last bekommt in Wahrheit ein Rechteck, das hoch und runter springt.', soft: VS + '<br>Der Wasserturm speist über das Ventil direkt den Verbraucher. Öffnet und schließt das Ventil, schwankt der Druck beim Verbraucher zwischen 48 und 0.' },
      { t: 'Induktivität in Reihe: Beim Abschalten gibt es eine Spitze', hard: 'Willst du den Strom „glattstreichen“, schaltest du eine Induktivität in Reihe. Doch sobald der Schalter öffnet, hat der Induktivitätsstrom keinen Weg mehr; der Knoten hinter dem Schalter wird auf mehrere hundert Volt negativ gezogen (schießt über die Skala), der Schalter wird durchschlagen: genau wie in Kapitel 0.', soft: 'Ein langes Rohr soll den Durchfluss beruhigen. Doch schließt das Ventil, gibt es wieder Wasserschlag.' },
      { t: 'Freilaufdiode dazu: Der Strom fließt weiter', hard: 'Eine Freilaufdiode kommt dazu (Anode an Masse). Öffnet der Schalter, fließt der Induktivitätsstrom über die Diode von Masse weiter; der Schaltknoten fällt nur auf etwa 0 V. Der Induktivitätsstrom wird zum Dreieck, das um seinen Mittelwert schwankt. Die Lastspannung = R·i ist schon viel glatter als das Rechteck, schwankt aber noch.', soft: 'Ein Bypass mit Rückschlagventil: Ist das Hauptventil zu, „saugt“ die Wassersäule aus einem tieferen Becken nach und fließt weiter. Der Durchfluss wird zum sanft wellenden Dreieck.' },
      { t: 'Ausgangskondensator dazu: Der Ausgang wird glatt', hard: 'Ein Kondensator liegt parallel zur Last. Der Wechselanteil des Induktivitätsstroms fließt in den Kondensator, der Gleichanteil durch die Last; die Ausgangsspannung ist fast eine waagerechte Linie: U<sub>a</sub> ≈ D·U<sub>e</sub>. Sieh zu, wie die Kugeln im Kondensatorzweig hin und her pendeln, während die im Lastzweig gleichmäßig laufen.', soft: 'Vor den Verbraucher kommt ein <b>Wassertank</b>. Schwankt die Wassermenge, nimmt der Tank sie auf und gibt sie wieder ab; der Druck beim Verbraucher bewegt sich kaum noch.' },
      { t: 'Tastgrad einstellen', ctl: [{ k: 'D', label: 'Tastgrad D', min: 0.1, max: 0.9, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) }],
        hard: 'Zieh am Tastgrad: Die Ausgangsspannung (die Höhe der Lastleitung) folgt und wird D·U<sub>e</sub>. Der Schaltknoten springt immer nur zwischen 48 V und 0 V; erst Induktivität und Kondensator holen seinen Mittelwert heraus.', soft: 'Je länger das Ventil offen ist, desto höher der Wasserstand (Druck) im Tank – genau Tastgrad D × 48 V.' },
      { t: 'Kleinere Last: Der Strom wird lückend', ctl: [{ k: 'D', label: 'Tastgrad D', min: 0.1, max: 0.9, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) }, { k: 'Rl', label: 'Lastwiderstand R', min: 2, max: 40, step: 1, v: 30, fmt: v => v + ' Ω' }],
        hard: 'Stell den Lastwiderstand größer (der Strom wird kleiner). Der Induktivitätsstrom sinkt in jeder Periode auf null und bleibt dort: lückender Betrieb. Jetzt sperrt auch die Diode, und der Schaltknoten „schwebt“ auf die Ausgangsspannung (sieh dir die zusätzliche Stufe zwischen 0 und 48 V an). Die Spannungs-Zeit-Fläche stimmt nicht mehr, und die Ausgangsspannung liegt über D·U<sub>e</sub>.', soft: 'Braucht der Verbraucher wenig Wasser, kommt die lange Wassersäule in jeder Periode ganz zum Stillstand und ruht sich aus. Dann ist der Druck hinter dem Ventil gleich dem Tankdruck, und der Wasserstand im Tank liegt über Tastgrad D × 48 V.' }
    ],
    build(W) {
      const B = M3D.board(W, {
        hs: 0.075, hMax: 4.2, Vref: 48, box: [-6, 6, -2.2, 2.2], per: 1.3,
        nodes: {
          g: [[-5, 0, -5, 1.5], [-5, 1.5, 4.5, 1.5], [-1.2, 1.5, -1.2, 1.0], [2.2, 1.5, 2.2, 0.9], [4.5, 1.5, 4.5, 0.9]],
          v: [[-5, 0, -5, -1.5], [-5, -1.5, -3.5, -1.5]],
          x: [[-2, -1.5, -0.6, -1.5], [-1.2, -1.5, -1.2, -0.3]],
          o: [[1.0, -1.5, 4.5, -1.5], [2.2, -1.5, 2.2, -0.4], [4.5, -1.5, 4.5, -0.4]]
        },
        parts: [
          { id: 'V', type: 'V', a: 'g', b: 'v', pa: [-5, 0], pb: [-5, 0], lbl: lbl('U<sub>e</sub> = 48 V', 'Wasserturm 48'), lo: [-0.8, 0] },
          { id: 'S', type: 'S', a: 'v', b: 'x', pa: [-3.5, -1.5], pb: [-2, -1.5], lbl: lbl('Schalter S', 'Ventil') },
          { id: 'D', type: 'D', a: 'g', b: 'x', pa: [-1.2, 1.0], pb: [-1.2, -0.3], lbl: lbl('Freilaufdiode', 'Rückschlagventil'), lo: [-0.9, 0] },
          { id: 'L', type: 'L', a: 'x', b: 'o', pa: [-0.6, -1.5], pb: [1.0, -1.5], lbl: lbl('Induktivität L', 'langes Rohr') },
          { id: 'Wb', type: 'W', a: 'x', b: 'o', pa: [-0.6, -1.5], pb: [1.0, -1.5] },
          { id: 'C', type: 'C', a: 'o', b: 'g', pa: [2.2, -0.4], pb: [2.2, 0.9], lbl: lbl('Kondensator C', 'Wassertank'), lo: [0.8, 0] },
          { id: 'R', type: 'R', a: 'o', b: 'g', pa: [4.5, -0.4], pb: [4.5, 0.9], lbl: lbl('Last R', 'Verbraucher'), lo: [0.8, 0] }
        ],
        flows: [
          { id: 'src', pts: [[-1.2, 1.5, 'g'], [-5, 1.5, 'g'], [-5, 0, 'g'], [-5, 0, 'v'], [-5, -1.5, 'v'], [-3.5, -1.5, 'v'], [-2, -1.5, 'x'], [-1.2, -1.5, 'x']] },
          { id: 'dio', pts: [[-1.2, 1.5, 'g'], [-1.2, 1.0, 'g'], [-1.2, -0.3, 'x'], [-1.2, -1.5, 'x']] },
          { id: 'ind', pts: [[-1.2, -1.5, 'x'], [-0.6, -1.5, 'x'], [1.0, -1.5, 'o'], [2.2, -1.5, 'o']] },
          { id: 'cap', pts: [[2.2, -1.5, 'o'], [2.2, -0.4, 'o'], [2.2, 0.9, 'g'], [2.2, 1.5, 'g']] },
          { id: 'load', pts: [[2.2, -1.5, 'o'], [4.5, -1.5, 'o'], [4.5, -0.4, 'o'], [4.5, 0.9, 'g'], [4.5, 1.5, 'g'], [2.2, 1.5, 'g']] },
          { id: 'ret', pts: [[2.2, 1.5, 'g'], [-1.2, 1.5, 'g']] }
        ],
        nodeLabels: [{ n: 'x', h: 'Schaltknoten', s: 'hinter dem Ventil', at: [-1.6, -1.9] }, { n: 'o', h: 'Ausgang U<sub>a</sub>', s: 'Tankdruck', at: [3.4, -1.9] }]
      });
      const S = {}; let st = 0, t = 0, i = 0, vc = 0, cfg = {};
      const Ue = 48, Lh = 4, Cf = 1.5, T = 1.0, Vav = 400;
      S.step = k => {
        st = k; t = 0;
        cfg = { L: k >= 1, D: k >= 2, C: k >= 3 };
        const R = k === 5 ? 30 : 4;
        i = cfg.L ? 0.5 * Ue / R : 0; vc = cfg.C ? 0.5 * Ue : 0; S.needPre = cfg.D;
        B.show(['g', 'v', 'x', 'o', 'V', 'S', 'R', cfg.L ? 'L' : 'Wb', 'src', 'ind', 'load', 'ret'].concat(cfg.D ? ['D', 'dio'] : [], cfg.C ? ['C', 'cap'] : []));
        B.labels();
      };
      let vx = 0, vo = 0, spike = false, dcm = false, hold = 0;
      const sim = (dt, D, R) => {
        t += dt;
        const Tp = st === 1 ? 3 : T, on = (t % Tp) < D * Tp;
        spike = false; dcm = false;
        const n = Math.max(1, Math.ceil(dt / 0.002)), h = dt / n;
        for (let j = 0; j < n; j++) {
          if (!cfg.L) { vx = on ? Ue : 0; vo = vx; i = vo / R; continue; }
          if (on) vx = Ue;
          else if (i > 1e-4) vx = cfg.D ? -0.7 : (spike = true, Ue - Vav);
          else { i = 0; vx = cfg.C ? vc : 0; dcm = cfg.D; }
          if (cfg.C) { i += (vx - vc) / Lh * h; if (!on && i < 0) i = 0; vc += (i - vc / R) / Cf * h; vo = vc; }
          else { i += (vx - R * i) / Lh * h; if (!on && i < 0) i = 0; vo = R * i; }
        }
        return on;
      };
      S.pre = (D, R) => { const t0 = t; for (let k = 0; k < 600; k++) sim(0.1, D, R); t = t0; };
      S.update = (dt, P) => {
        const D = st >= 4 ? (P.D || 0.5) : 0.5, R = st === 5 ? (P.Rl || 30) : 4;
        if (S.needPre) { S.pre(D, R); S.needPre = false; t = 0; }
        const on = sim(dt, D, R);
        if (spike) hold = 1.2; hold = Math.max(0, hold - dt);
        const iL = cfg.L ? i : vo / R, iR = vo / R, iC = cfg.C ? iL - iR : 0, iS = on ? iL : (cfg.D ? 0 : iL), iD = !on && cfg.D ? iL : 0;
        B.set({ g: 0, v: Ue, x: vx, o: vo }, { src: iS / 12, dio: iD / 12, ind: iL / 12, cap: iC / 4, load: iR / 12, ret: iL / 12 }, { S: { on }, D: { on: iD > 0.01 } });
        W.hud(rows([['Schalter', on ? 'geschlossen' : 'offen'], ['Tastgrad D', D.toFixed(2)], ['Ausgang U<sub>a</sub>', vo.toFixed(1) + ' V', vo / 48], ['D·U<sub>e</sub>', (D * Ue).toFixed(1) + ' V'], ['Induktivitätsstrom', iL.toFixed(2) + ' A', iL / 12], hold > 0 ? ['⚠', 'Spitze: Schalter durchschlagen'] : ['Betriebsart', !cfg.D ? '—' : dcm ? 'lückend' : 'durchgehend']]));
      };
      return S;
    }
  });

  /* =====================================================================
     ch2  three-phase bridge rectifier
     ===================================================================== */
  M3D.story('rc', {
    title: 'Dreiphasenbrücke: oben gewinnt die höchste, unten die niedrigste Phase', wide: 1.55, softHud: true, cam: { r: 17.5, th: 0.1, ph: 0.68, target: [-0.5, 0.2, 0.3] },
    steps: [
      { t: 'Drehstromquelle: Drei Leitungen schwingen nacheinander', hard: VH + '<br>Die drei Quellen links starten am Sternpunkt N (0 V) und heben die Leitungen L1, L2, L3 auf ihre Strangspannungen: Spitze 325 V, nacheinander um 120° versetzt (die Animation läuft auf 4 s pro Periode verlangsamt). Sieh zu, wie sich die drei Leitungen wie Kolben abwechselnd heben und senken.', soft: VS + '<br>Drei Pumpen erhöhen abwechselnd den Druck; die Drücke in den drei Rohren steigen und fallen nacheinander wie drei Kolben, die sich ablösen.' },
      { t: 'Die drei oberen Dioden: Immer leitet die höchste Phase', hard: 'Jede Phase liegt über eine Diode an der oberen Sammelschiene (Anode an der Phase). Ist eine Phase am höchsten, wird ihre Diode in Durchlassrichtung leitend (sie leuchtet grün) und „drückt“ die Schiene auf ihre Höhe; die beiden anderen sperren. Die Höhe der Schiene ist die obere Einhüllende der drei Spannungen.', soft: 'Die drei Rohre sind über je ein Rückschlagventil an die obere Sammelleitung angeschlossen. Der Druck dort ist immer so hoch wie im höchsten der drei Rohre; nur dessen Rückschlagventil ist offen (grün).' },
      { t: 'Die drei unteren Dioden + Last: Höchste minus niedrigste', hard: 'Die drei unteren Dioden hängen an der unteren Sammelschiene (Kathode an der Phase). Die niedrigste Phase leitet, ihre Diode zieht die untere Schiene auf den niedrigsten Wert. Mit Last (Induktivität + Widerstand) fließt der Gleichstrom von der höchsten Phase über den oberen Schalter, die Last und den unteren Schalter zur niedrigsten Phase zurück. u<sub>d</sub> = höchste − niedrigste; in einer Periode gibt es 6 Wechsel, im Mittel 1.35·U<sub>L</sub> ≈ 540 V.', soft: 'Darunter kommt eine Reihe umgedrehter Rückschlagventile; die untere Sammelleitung ist immer so niedrig wie das niedrigste Rohr. Der Verbraucher (die Last) liegt zwischen oberer und unterer Sammelleitung; die Druckdifferenz ist „höchste minus niedrigste“. Das Wasser fließt aus dem höchsten Rohr heraus und in das niedrigste zurück.' },
      { t: 'Thyristoren statt Dioden: Der Steuerwinkel α', ctl: [{ k: 'a', label: 'Steuerwinkel α', min: 0, max: 85, step: 1, v: 40, fmt: v => v + '°' }],
        hard: 'Ersetz die Dioden durch Thyristoren. Zum Zeitpunkt der Kommutierung hat der neue Thyristor noch keinen Gate-Impuls erhalten (erst wenn der gelbe Punkt aufblitzt, leitet er); der alte leitet weiter, und die Schiene folgt der alten Phase nach unten. Je größer α, desto tiefer wird die Schiene „abgeschnitten“: U<sub>dα</sub> = U<sub>di0</sub>·cos α.', soft: 'Ersetz die Rückschlagventile durch <b>Klapptüren + einen Türsteher</b>. Der Türsteher öffnet die neue Tür absichtlich etwas später; die alte bleibt länger offen, der Druck in der Sammelleitung wird nach unten gezogen, und die mittlere Druckdifferenz sinkt.' },
      { t: 'α &gt; 90°: Wechselrichterbetrieb, Energie zurück ins Netz', ctl: [{ k: 'a2', label: 'Steuerwinkel α', min: 90, max: 150, step: 1, v: 120, fmt: v => v + '°' }],
        hard: 'Die Last ist jetzt ein Gleichstrommotor, der „mitgedreht“ wird (z. B. ein Kran, der eine Last ablässt); seine Gegenspannung drückt dagegen. Bei α &gt; 90° liegt die obere Sammelschiene die meiste Zeit tiefer als die untere, die mittlere Spannung ist negativ; die Stromrichtung bleibt gleich (Thyristoren leiten nur in eine Richtung), also ist die Leistung U<sub>d</sub>·I<sub>d</sub> negativ: Energie fließt vom Motor über die Brücke zurück ins Netz.', soft: 'Stromabwärts drückt eine Pumpe zurück (der Motor, der von der Last mitgedreht wird). Der Türsteher öffnet zu spät; der Druck in der oberen Sammelleitung ist sogar niedriger als in der unteren, doch das Wasser fließt weiter in dieselbe Richtung: Die Pumpe stromabwärts schiebt das Wasser ins Netz zurück.' }
    ],
    build(W) {
      const Up = 325, xs = [-2.2, 0, 2.2], zs = [-0.9, 0, 0.9], xL = 4.6;
      const nodes = { N: [[-6, -0.9, -6, 0.9]], dp: [[xs[0], -2.4, xL, -2.4], [xL, -2.4, xL, -1.5]], dn: [[xs[0], 2.4, xL, 2.4], [xL, 2.4, xL, 1.5]], lm: [[xL, -0.3, xL, 0.2]] };
      const parts = [], flows = [];
      for (let k = 0; k < 3; k++) {
        nodes['p' + k] = [[-6, zs[k], xs[k], zs[k]], [xs[k], zs[k] - 0.3, xs[k], zs[k] + 0.3]];
        parts.push({ id: 'V' + k, type: 'V', a: 'N', b: 'p' + k, pa: [-6, zs[k]], pb: [-6, zs[k]], lbl: k === 1 ? lbl('Drehstromquelle', 'drei Pumpen') : null, lo: [-1.2, 0] });
        ['D', 'T'].forEach(ty => {
          parts.push({ id: ty + 'u' + k, type: ty, a: 'p' + k, b: 'dp', pa: [xs[k], zs[k] - 0.3], pb: [xs[k], -2.4] });
          parts.push({ id: ty + 'l' + k, type: ty, a: 'dn', b: 'p' + k, pa: [xs[k], 2.4], pb: [xs[k], zs[k] + 0.3] });
        });
        flows.push({ id: 'ph' + k, pts: [[-6, zs[k], 'N'], [-6, zs[k], 'p' + k], [xs[k], zs[k], 'p' + k]] });
        flows.push({ id: 'u' + k, pts: [[xs[k], zs[k], 'p' + k], [xs[k], zs[k] - 0.3, 'p' + k], [xs[k], -2.4, 'dp']] });
        flows.push({ id: 'l' + k, pts: [[xs[k], 2.4, 'dn'], [xs[k], zs[k] + 0.3, 'p' + k], [xs[k], zs[k], 'p' + k]] });
      }
      flows.push({ id: 'n01', pts: [[-6, 0, 'N'], [-6, -0.9, 'N']] }, { id: 'n21', pts: [[-6, 0, 'N'], [-6, 0.9, 'N']] });
      [0, 1].forEach(s => { flows.push({ id: 'bp' + s, pts: [[xs[s], -2.4, 'dp'], [xs[s + 1], -2.4, 'dp']] }); flows.push({ id: 'bn' + s, pts: [[xs[s + 1], 2.4, 'dn'], [xs[s], 2.4, 'dn']] }); });
      flows.push({ id: 'load', pts: [[xs[2], -2.4, 'dp'], [xL, -2.4, 'dp'], [xL, -1.5, 'dp'], [xL, -0.3, 'lm'], [xL, 0.2, 'lm'], [xL, 1.5, 'dn'], [xL, 2.4, 'dn'], [xs[2], 2.4, 'dn']] });
      parts.push({ id: 'Lf', type: 'L', a: 'dp', b: 'lm', pa: [xL, -1.5], pb: [xL, -0.3], lbl: lbl('Glättungsinduktivität', 'langes Rohr'), lo: [1.0, 0] });
      parts.push({ id: 'Rl', type: 'R', a: 'lm', b: 'dn', pa: [xL, 0.2], pb: [xL, 1.5], lbl: lbl('Lastwiderstand', 'Verbraucher'), lo: [1.0, 0] });
      parts.push({ id: 'Mo', type: 'M', a: 'lm', b: 'dn', pa: [xL, 0.2], pb: [xL, 1.5], lbl: lbl('Gleichstrommotor (mitgedreht)', 'Pumpe stromabwärts'), lo: [1.2, 0] });
      const B = M3D.board(W, { hs: 3.6 / 565, hMax: 4.2, Vref: 400, box: [-6.5, 6, -2.8, 2.8], per: 1.2, nodes, parts, flows,
        nodeLabels: [{ n: 'dp', h: 'obere Sammelschiene', s: 'obere Sammelleitung', at: [1.1, -2.75] }, { n: 'dn', h: 'untere Sammelschiene', s: 'untere Sammelleitung', at: [1.1, 2.75] }] });
      const S = {}; let st = 0, th = 0, ud = [], prev = { u: -1, l: -1 }, flash = {};
      const ph = (t, k) => Up * Math.sin(t - k * TAU / 3);
      S.step = k => {
        st = k; ud = [];
        const base = ['N', 'p0', 'p1', 'p2', 'V0', 'V1', 'V2', 'ph0', 'ph1', 'ph2', 'n01', 'n21'];
        const dev = k >= 3 ? 'T' : 'D';
        let list = base.slice();
        if (k >= 1) list = list.concat(['dp', dev + 'u0', dev + 'u1', dev + 'u2']);
        if (k >= 2) list = list.concat(['dn', 'lm', dev + 'l0', dev + 'l1', dev + 'l2', 'Lf', k === 4 ? 'Mo' : 'Rl', 'u0', 'u1', 'u2', 'l0', 'l1', 'l2', 'bp0', 'bp1', 'bn0', 'bn1', 'load']);
        B.show(list); B.labels();
        W.label('N', lbl('Sternpunkt N (0 V)', 'Wasserspiegel'), [-6.6, 0.1, 1.2], 'dim');
        ['L1', 'L2', 'L3'].forEach((n, j) => W.label('ph' + j, n, [-4.8, 0, zs[j]], 'ph' + j));
      };
      S.update = (dt, P) => {
        th += dt * TAU / 4;
        const a = st === 4 ? (P.a2 != null ? P.a2 : 120) * PI / 180 : st === 3 ? (P.a != null ? P.a : 40) * PI / 180 : 0, deg = th * 180 / PI;
        const v = [0, 1, 2].map(k => ph(th, k));
        let ju = 0, jl = 0;
        for (let j = 0; j < 3; j++) { if (mod(deg - a * 180 / PI - 30 - 120 * j, 360) < 120) ju = j; if (mod(deg - a * 180 / PI - 210 - 120 * j, 360) < 120) jl = j; }
        const V = { N: 0, p0: v[0], p1: v[1], p2: v[2] };
        const Id = st >= 2 ? 1 : 0, Id_A = 50;
        const vdp = st >= 1 ? v[ju] : 0, vdn = st >= 2 ? v[jl] : 0;
        V.dp = vdp; V.dn = vdn;
        const Ud0 = 1.35 * 400, Uavg = Ud0 * Math.cos(a);
        const E = st === 4 ? Uavg - 0.5 * Id_A : 0;
        V.lm = vdn + (st === 4 ? E : 1.0 * (Uavg));
        const I = {};
        for (let k = 0; k < 3; k++) { const pc = (k === ju ? Id : 0) - (k === jl ? Id : 0); I['ph' + k] = pc; I['u' + k] = k === ju ? Id : 0; I['l' + k] = k === jl ? Id : 0; }
        I.n01 = I.ph0; I.n21 = I.ph2;
        I.bp0 = ju === 0 ? Id : 0; I.bp1 = ju <= 1 ? Id : 0; I.bn0 = jl === 0 ? Id : 0; I.bn1 = jl <= 1 ? Id : 0; I.load = Id;
        const dev = st >= 3 ? 'T' : 'D', Sx = {};
        if (prev.u !== ju) flash.u = 0.5; if (prev.l !== jl) flash.l = 0.5; prev = { u: ju, l: jl };
        flash.u = Math.max(0, (flash.u || 0) - dt); flash.l = Math.max(0, (flash.l || 0) - dt);
        for (let k = 0; k < 3; k++) { Sx[dev + 'u' + k] = { on: st >= 1 && k === ju, fire: st >= 3 && k === ju && flash.u > 0 }; Sx[dev + 'l' + k] = { on: st >= 2 && k === jl, fire: st >= 3 && k === jl && flash.l > 0 }; }
        Sx.Mo = { w: st === 4 ? -2 : 0 };
        B.set(V, I, Sx);
        ud.push(vdp - vdn); if (ud.length > 240) ud.shift();
        const avg = ud.reduce((s, x) => s + x, 0) / ud.length;
        const r = [['α', (a * 180 / PI).toFixed(0) + '°'], ['obere Sammelschiene', vdp.toFixed(0) + ' V'], ['untere Sammelschiene', st >= 2 ? vdn.toFixed(0) + ' V' : '—']];
        if (st >= 2) r.push(['u<sub>d</sub> momentan', (vdp - vdn).toFixed(0) + ' V', Math.abs(vdp - vdn) / 565], ['U<sub>d</sub> theoretischer Mittelwert', Uavg.toFixed(0) + ' V'], ['Wirkleistungsrichtung', Uavg >= 0 ? 'Netz → Last' : 'Motor → Netz']);
        W.hud(rows(r));
      };
      return S;
    }
  });

  /* =====================================================================
     ch4  two-level three-phase inverter
     ===================================================================== */
  M3D.story('iv', {
    title: 'Wechselrichter: Mit Schaltern dreiphasigen Wechselstrom „zeichnen“', wide: 1.55, softHud: true, cam: { r: 20, th: 0.05, ph: 0.66, target: [0, 0.3, 0.3] },
    steps: [
      { t: 'Ein Brückenzweig: entweder an Plus oder an Minus', hard: VH + '<br>Zwischenkreis: oben +280 V, unten −280 V (Mitte ist 0). Im Brückenzweig leiten der obere und der untere Schalter abwechselnd (nie gleichzeitig); der Ausgangspunkt wird entweder auf +280 V gehoben oder auf −280 V gezogen – dazwischen gibt es nichts.', soft: VS + '<br>Oben der Hochtank +280, unten das Becken −280. Ein Dreiwegeventil verbindet den Auslass entweder mit dem Tank oder mit dem Becken; mehr als diese zwei Drücke gibt es nicht.' },
      { t: 'PWM: Der Mittelwert folgt einer Sinusform', ctl: [{ k: 'm', label: 'Modulationsgrad m', min: 0, max: 1, step: 0.05, v: 0.8, fmt: v => v.toFixed(2) }],
        hard: 'Die Schalter teilen nicht mehr halb-halb, sondern der Tastgrad folgt einem Sinus: Ist der Sinus positiv, leitet der obere Schalter länger. Der Ausgangspunkt springt weiter nur zwischen ±280 V, aber der grüne Ring (der Mittelwert innerhalb einer Schaltperiode) steigt und fällt langsam entlang einer Sinusform, mit der Amplitude m·U<sub>d</sub>/2.', soft: 'Der Anteil der Zeit, in der das Dreiwegeventil am Tank hängt, ändert sich langsam sinusförmig: Hinter dem Ventil gibt es weiter nur zwei Drücke, aber der „mittlere Druck“ (der grüne Ring) steigt und fällt sinusförmig.' },
      { t: 'Drei Brückenzweige + Motorwicklung: Der Strom wird fast sinusförmig', ctl: [{ k: 'm', label: 'Modulationsgrad m', min: 0, max: 1, step: 0.05, v: 0.8, fmt: v => v.toFixed(2) }],
        hard: 'Die drei Brückenzweige sind um 120° versetzt und an die drei Motorwicklungen angeschlossen (Sternschaltung). Die Induktivität der Wicklung „glättet“ die Spannungsimpulse; die drei Ströme werden fast sinusförmig (sieh zu, wie sich Flussgeschwindigkeit und -richtung der Kugeln langsam ändern). Achtung: Auch der Sternpunkt (der gemeinsame Punkt der Wicklungen) springt – er ist der Mittelwert der drei Ausgangsspannungen, das ist die Gleichtaktspannung.', soft: 'Drei Dreiwegeventile, um ein Drittel einer Periode versetzt, hängen an drei langen Motorrohren. Die Trägheit der langen Rohre glättet die stoßweisen Drücke; das Wasser in den drei Rohren strömt langsam sinusförmig hin und her.' },
      { t: 'Zeitlupe: 8 Schaltzustände', ctl: [{ k: 'm', label: 'Modulationsgrad m', min: 0, max: 1, step: 0.05, v: 0.8, fmt: v => v.toFixed(2) }],
        hard: 'Sechsfache Zeitlupe. Oben rechts siehst du den aktuellen Schaltzustand (1 = oberer Schalter leitet); die drei Brückenzweige haben zusammen nur 2³ = 8 Kombinationen: 6 wirksame Vektoren und die beiden Nullzeiger 000 und 111. Beim Nullzeiger sind alle drei Ausgänge gleich hoch, die verkettete Spannung ist null, und der Strom läuft über die Induktivitäten weiter.', soft: 'Schau dir die Kombinationen der drei Ventile in Zeitlupe an: oben (1) oder unten (0), insgesamt nur 8. Sind alle drei auf derselben Seite (000 oder 111), herrscht in allen drei Rohren derselbe Druck, und das Wasser fließt nur noch aus Trägheit weiter.' }
    ],
    build(W) {
      const Ud = 560, xs = [-3.2, -1.2, 0.8], zs = [-0.9, 0, 0.9], xm = 3.2, xst = 5.2;
      const nodes = { P: [[-5.6, -1.0, -5.6, -2.4], [-5.6, -2.4, xs[2], -2.4]], Z: [[-5.6, -1.0, -5.6, 1.0]], Q: [[-5.6, 1.0, -5.6, 2.4], [-5.6, 2.4, xs[2], 2.4]], st: [[xst, -0.8, xst, 0.8]] };
      const parts = [{ id: 'VP', type: 'V', a: 'Z', b: 'P', pa: [-5.6, -1.0], pb: [-5.6, -1.0], lbl: lbl('U<sub>d</sub>/2', 'Wasserturm'), lo: [-0.9, 0] }, { id: 'VQ', type: 'V', a: 'Q', b: 'Z', pa: [-5.6, 1.0], pb: [-5.6, 1.0], lbl: lbl('U<sub>d</sub>/2', 'Becken'), lo: [-0.9, 0] }];
      const flows = [];
      for (let k = 0; k < 3; k++) {
        nodes['o' + k] = [[xs[k], zs[k] - 0.3, xs[k], zs[k] + 0.3], [xs[k], zs[k], xm, zs[k]]];
        parts.push({ id: 'Su' + k, type: 'S', a: 'P', b: 'o' + k, pa: [xs[k], -2.4], pb: [xs[k], zs[k] - 0.3] });
        parts.push({ id: 'Sl' + k, type: 'S', a: 'o' + k, b: 'Q', pa: [xs[k], zs[k] + 0.3], pb: [xs[k], 2.4] });
        parts.push({ id: 'Lw' + k, type: 'L', a: 'o' + k, b: 'st', pa: [xm, zs[k]], pb: [xst, zs[k]], lbl: k === 1 ? lbl('Motorwicklung (R + L)', 'langes Rohr des Motors') : null, lo: [0, -0.5] });
        flows.push({ id: 'su' + k, pts: [[xs[k], -2.4, 'P'], [xs[k], zs[k] - 0.3, 'o' + k], [xs[k], zs[k], 'o' + k]] });
        flows.push({ id: 'sl' + k, pts: [[xs[k], 2.4, 'Q'], [xs[k], zs[k] + 0.3, 'o' + k], [xs[k], zs[k], 'o' + k]] });
        flows.push({ id: 'w' + k, pts: [[xs[k], zs[k], 'o' + k], [xm, zs[k], 'o' + k], [xst, zs[k], 'st']] });
      }
      const B = M3D.board(W, { hs: 3.4 / 280, hMax: 4.2, Vref: 280, box: [-6, 6, -2.8, 2.8], per: 1.2, nodes, parts, flows,
        nodeLabels: [{ n: 'o0', h: 'Ausgang a', s: 'hinter Ventil a', at: [xs[0] - 0.6, zs[0]] }, { n: 'st', h: 'Sternpunkt', s: 'Treffpunkt', at: [xst + 0.6, 0] }] });
      const ring = new W.T.Mesh(new W.T.TorusGeometry(0.32, 0.06, 8, 32), new W.T.MeshBasicMaterial({ color: 0x2fd36b })); ring.rotation.x = PI / 2; W.add(ring);
      const S = {}; let st = 0, t = 0, ii = [0, 0, 0];
      const f1 = 1 / 8, mf = 9, R = 5, Lh = 0.6;
      S.step = k => {
        st = k;
        const legs = k >= 2 ? [0, 1, 2] : [0];
        let list = ['P', 'Z', 'Q', 'VP', 'VQ'];
        legs.forEach(j => list.push('o' + j, 'Su' + j, 'Sl' + j));
        if (k >= 2) { list.push('st'); [0, 1, 2].forEach(j => list.push('Lw' + j, 'w' + j, 'su' + j, 'sl' + j)); }
        B.show(list); B.labels();
        ring.visible = k >= 1;
        W.label('P', lbl('+U<sub>d</sub>/2 = +280 V', 'Wasserturm +280'), [-4.0, 3.6, -2.6], 'red'); W.label('Q', lbl('−U<sub>d</sub>/2 = −280 V', 'Becken −280'), [-4.0, -3.2, 2.6], 'blue');
      };
      S.update = (dt, P) => {
        const slow = st === 3 ? 6 : 1; t += dt / slow;
        const m = st >= 1 ? (P.m != null ? P.m : 0.8) : 0;
        const th = TAU * f1 * t, x = mod(t * f1 * mf, 1), car = x < 0.5 ? 4 * x - 1 : 3 - 4 * x;
        const ref = [0, 1, 2].map(k => m * Math.sin(th - k * TAU / 3));
        const sw = st === 0 ? [mod(t, 2) < 1 ? 1 : 0, 0, 0] : ref.map(r => r > car ? 1 : 0);
        const vo = sw.map(s => s ? Ud / 2 : -Ud / 2);
        const legs = st >= 2 ? 3 : 1;
        const vst = st >= 2 ? (vo[0] + vo[1] + vo[2]) / 3 : 0;
        if (st >= 2) { const n = 20, h = dt / slow / n; for (let j = 0; j < n; j++) for (let k = 0; k < 3; k++) ii[k] += (vo[k] - vst - R * ii[k]) / Lh * h; }
        else ii = [0, 0, 0];
        const V = { P: Ud / 2, Z: 0, Q: -Ud / 2, st: vst }, I = {}, Sx = {};
        for (let k = 0; k < 3; k++) {
          V['o' + k] = k < legs ? vo[k] : 0;
          Sx['Su' + k] = { on: !!sw[k] }; Sx['Sl' + k] = { on: !sw[k] };
          I['w' + k] = ii[k] / 40; I['su' + k] = sw[k] ? ii[k] / 40 : 0; I['sl' + k] = sw[k] ? 0 : ii[k] / 40;
        }
        B.set(V, I, Sx);
        const avg = (m * Math.sin(th)) * Ud / 2;
        ring.position.set(xs[0] + 0.55, Math.max(-4.2, Math.min(4.2, avg * 3.4 / 280)), zs[0]);
        const r = [['Schaltzustand (a b c)', st >= 2 ? sw.join(' ') : String(sw[0])], ['Ausgang a', vo[0].toFixed(0) + ' V'], ['Mittelwert von a (grüner Ring)', st >= 1 ? avg.toFixed(0) + ' V' : '—']];
        if (st >= 2) { const zero = sw[0] === sw[1] && sw[1] === sw[2]; r.push(['verkettete Spannung u<sub>ab</sub>', (vo[0] - vo[1]).toFixed(0) + ' V'], ['Sternpunktspannung', vst.toFixed(0) + ' V'], ['i<sub>a</sub>', ii[0].toFixed(1) + ' A', Math.abs(ii[0]) / 45], ['Vektor', zero ? 'Nullzeiger' : 'wirksamer Vektor']); }
        W.hud(rows(r));
      };
      return S;
    }
  });
})();
