/* More 3D boards: ch1 switches & losses, lab H-bridge, ch7 signal flow */
(function () {
  const PI = Math.PI, TAU = 2 * PI, mod = (x, m) => ((x % m) + m) % m;
  const lbl = (h, s) => ({ h, s: s || h });
  const rows = r => '<table>' + r.map(x => `<tr><td>${x[0]}</td><td><b>${x[1]}</b></td>${x[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, x[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';

  /* =====================================================================
     ch1  ideal vs real switch, switching losses, thyristor + lamp
     ===================================================================== */
  M3D.story('dev', {
    title: 'Warum Schalter heiß werden', wide: 1.55, softHud: true, cam: { r: 14, th: 0, ph: 0.62, target: [0, 0.5, 0.6] },
    steps: [
      { t: 'Idealer Schalter: Keine Wärme', hard: '<b>So liest du die Grafik:</b> Leitungshöhe = Spannung, gelbe Kugeln = Strom. Eine 100-V-Quelle versorgt über den Schalter S eine Last (Induktivität + Widerstand); daneben sitzt die Freilaufdiode. Ist der ideale Schalter geschlossen, liegt keine Spannung an ihm (die Leitungen sind gleich hoch); ist er offen, fließt kein Strom: <b>u·i ist immer 0</b>, also wird er nicht warm.', soft: '<b>So liest du die Grafik:</b> Die Höhe ist der Wasserdruck, blaue Tropfen sind der Wasserstrom. Ist das ideale Ventil ganz offen, herrscht vorne und hinten derselbe Druck; ist es ganz zu, fließt kein Wasser. Das Ventil selbst leistet also keine Arbeit und wird nicht warm.' },
      { t: 'Echter Schalter: Im Ein-Zustand fällt Spannung ab', hard: 'Ein echter IGBT hat im Ein-Zustand noch etwa 1–2 V Spannungsabfall (hier auf 8 V vergrößert, damit man die kleine Schräge am Schalter überhaupt sieht). Strom mal diesem Spannungsabfall ergibt die <b>Durchlassverluste</b>. Der Schalter leuchtet rot; je heller, desto heißer.', soft: 'Ist das echte Ventil ganz offen, spürt das Wasser noch etwas Widerstand; vor und hinter dem Ventil gibt es eine kleine Druckdifferenz. Je größer der Durchfluss, desto mehr „schuftet“ das Ventil und desto heißer wird es (rotes Leuchten).' },
      { t: 'Der Augenblick des Schaltens: Am heißesten', hard: 'Zerleg den Schaltvorgang in Zeitlupe. Beim Einschalten steigt der Strom zuerst, die Spannung fällt danach; beim Ausschalten steigt die Spannung zuerst, der Strom fällt danach. In diesem kurzen Augenblick sind <b>Spannung und Strom gleichzeitig ungleich null</b>, die Momentanleistung ist groß, und der Schalter blitzt kräftig rot auf: Das sind die <b>Schaltverluste</b>.', soft: 'Im Augenblick, in dem das Ventil öffnet oder schließt, gibt es gleichzeitig eine große Druckdifferenz und einen kräftigen Wasserstrom – dann wird das Ventil am stärksten gebeutelt. Bei jedem Schaltvorgang bekommt es einen Stoß.' },
      { t: 'Je häufiger geschaltet wird, desto heißer', ctl: [{ k: 'f', label: 'Schaltfrequenz (Animation)', min: 0.2, max: 4, step: 0.1, v: 1, fmt: v => v.toFixed(1) + ' /s' }],
        hard: 'Zieh an der Schaltfrequenz. Die Durchlassverluste bleiben fast gleich, die Schaltverluste sind proportional zur Frequenz. Die Sperrschichttemperatur oben rechts folgt aus der Gesamtverlustleistung und dem Wärmewiderstand des Kühlkörpers: Wird die Frequenz zu hoch, schießt die Sperrschichttemperatur über 150 °C und der Schalter brennt durch. Deshalb setzt man IGBTs meist unter 20 kHz ein.', soft: 'Je häufiger das Ventil schaltet, desto öfter wird es gebeutelt und desto heißer wird es. Übersteigt die Temperatur die rote Linie, geht das Ventil kaputt.' },
      { t: 'Thyristor: Ein Impuls schaltet ein, erst bei Stromnull schaltet er aus', cam: { r: 13, th: 0, ph: 0.6, target: [0, 0.4, 4.0] }, ctl: [{ k: 'a', label: 'Steuerwinkel α', min: 0, max: 175, step: 1, v: 60, fmt: v => v + '°' }],
        hard: 'Andere Schaltung: 230 V Wechselspannung + Thyristor + Glühlampe. In der positiven Halbwelle gibt das Gate im Moment α einen Impuls (gelber Punkt blitzt auf); der Thyristor zündet und bleibt von selbst leitend. Bei Stromnull schaltet er von selbst ab und bleibt die negative Halbwelle über gesperrt. Je größer α, desto kürzer die Leitzeit je Periode und desto dunkler die Lampe.', soft: 'Jetzt: Wechselstrompumpe + Klapptür + Wasserradlampe. Der Türsteher stößt die Tür in jeder Periode im Moment α an; dann bleibt sie offen, bis der Wasserstrom stehen bleibt, und schließt sich von selbst. Je später er stößt, desto kürzer fließt das Wasser und desto dunkler die Lampe.' }
    ],
    build(W) {
      const B = M3D.board(W, {
        hs: 0.032, hMax: 4.2, Vref: 100, box: [-5, 5, -2.2, 5.2], per: 1.3,
        nodes: {
          g: [[-4, 0, -4, 1.5], [-4, 1.5, 4, 1.5], [0, 1.5, 0, 1.0], [4, 1.5, 4, 0.9]],
          v: [[-4, 0, -4, -1.5], [-4, -1.5, -2.6, -1.5]],
          x: [[-1.0, -1.5, 1.0, -1.5], [0, -1.5, 0, -0.3]],
          m: [[2.4, -1.5, 4, -1.5], [4, -1.5, 4, -0.6]],
          g2: [[-3, 4, -3, 4.8], [-3, 4.8, 2, 4.8], [2, 4.8, 2, 4.4]],
          ac: [[-3, 4, -3, 3.2], [-3, 3.2, -1.6, 3.2]],
          kk: [[0, 3.2, 2, 3.2], [2, 3.2, 2, 3.4]]
        },
        parts: [
          { id: 'V', type: 'V', a: 'g', b: 'v', pa: [-4, 0], pb: [-4, 0], lbl: lbl('100 V', 'Wasserturm'), lo: [-0.7, 0] },
          { id: 'S', type: 'S', a: 'v', b: 'x', pa: [-2.6, -1.5], pb: [-1.0, -1.5], lbl: lbl('Schalter S (IGBT)', 'Ventil') },
          { id: 'D', type: 'D', a: 'g', b: 'x', pa: [0, 1.0], pb: [0, -0.3], lbl: lbl('Freilaufdiode', 'Rückschlagventil'), lo: [-0.9, 0] },
          { id: 'L', type: 'L', a: 'x', b: 'm', pa: [1.0, -1.5], pb: [2.4, -1.5], lbl: lbl('Induktivität', 'langes Rohr') },
          { id: 'R', type: 'R', a: 'm', b: 'g', pa: [4, -0.6], pb: [4, 0.9], lbl: lbl('Last', 'Verbraucher'), lo: [0.8, 0] },
          { id: 'VA', type: 'V', a: 'g2', b: 'ac', pa: [-3, 4], pb: [-3, 4], lbl: lbl('230 V Wechselspannung', 'Wechselstrompumpe'), lo: [-0.9, 0], col: 0x2e7fbf },
          { id: 'T', type: 'T', a: 'ac', b: 'kk', pa: [-1.6, 3.2], pb: [0, 3.2], lbl: lbl('Thyristor', 'Klapptür') },
          { id: 'X', type: 'X', a: 'kk', b: 'g2', pa: [2, 3.4], pb: [2, 4.4], lbl: lbl('Glühlampe', 'Wasserradlampe'), lo: [0.9, 0] }
        ],
        flows: [
          { id: 'src', pts: [[0, 1.5, 'g'], [-4, 1.5, 'g'], [-4, 0, 'g'], [-4, 0, 'v'], [-4, -1.5, 'v'], [-2.6, -1.5, 'v'], [-1.0, -1.5, 'x'], [0, -1.5, 'x']] },
          { id: 'dio', pts: [[0, 1.5, 'g'], [0, 1.0, 'g'], [0, -0.3, 'x'], [0, -1.5, 'x']] },
          { id: 'load', pts: [[0, -1.5, 'x'], [1.0, -1.5, 'x'], [2.4, -1.5, 'm'], [4, -1.5, 'm'], [4, -0.6, 'm'], [4, 0.9, 'g'], [4, 1.5, 'g'], [0, 1.5, 'g']] },
          { id: 'tl', pts: [[-3, 4, 'g2'], [-3, 4, 'ac'], [-3, 3.2, 'ac'], [-1.6, 3.2, 'ac'], [0, 3.2, 'kk'], [2, 3.2, 'kk'], [2, 3.4, 'kk'], [2, 4.4, 'g2'], [2, 4.8, 'g2'], [-3, 4.8, 'g2'], [-3, 4, 'g2']] }
        ],
        nodeLabels: [{ n: 'x', h: 'hinter dem Schalter', s: 'hinter dem Ventil', at: [-0.4, -1.95] }]
      });
      const S = {}; let st = 0, t = 0, Tj = 40, flash = 0, th = 0, lastFire = -1;
      const Ud = 100, I0 = 10;
      S.step = k => {
        st = k; t = 0; Tj = 40;
        if (k < 4) B.show(['g', 'v', 'x', 'm', 'V', 'S', 'D', 'L', 'R', 'src', 'dio', 'load']);
        else B.show(['g2', 'ac', 'kk', 'VA', 'T', 'X', 'tl']);
        B.labels(); W.label('ref', lbl('0-V-Bezugsebene', 'Wasserspiegel'), [-4.6, 0.02, k < 4 ? 2.1 : 5.2], 'dim');
      };
      S.update = (dt, P) => {
        t += dt;
        if (st < 4) {
          const per = st === 3 ? 1 / (P.f || 1) : 3, sw = st === 3 ? 0.06 : st === 2 ? 0.45 : 0.001;
          const ph = mod(t, per), onEnd = per / 2;
          let fr; /* 0..1 : how far "on" (1 = fully on) for the voltage across switch; current follows */
          let iS, uS;
          const drop = st >= 1 ? 8 : 0;
          if (ph < sw) { const a = ph / sw; iS = a < 0.5 ? I0 * a * 2 : I0; uS = a < 0.5 ? Ud : Ud * (1 - (a - 0.5) * 2) + drop * (a - 0.5) * 2; }
          else if (ph < onEnd) { iS = I0; uS = drop; }
          else if (ph < onEnd + sw) { const a = (ph - onEnd) / sw; uS = a < 0.5 ? drop + (Ud - drop) * a * 2 : Ud; iS = a < 0.5 ? I0 : I0 * (1 - (a - 0.5) * 2); }
          else { iS = 0; uS = Ud; }
          const p = uS * iS;
          const on = ph < onEnd + sw * 0.5;
          const iD = I0 - iS;
          /* thermal: average loss model scaled for visual */
          const Pc = drop * I0 * 0.5, Esw = st >= 2 ? 2 * (Ud * I0 * sw / 6) : 0, Pavg = Pc + Esw / per;
          Tj += ((40 + Pavg * 1.0) - Tj) * Math.min(1, dt / 1.5);
          const heat = st === 0 ? 0 : Math.min(1.6, p / 260 + (st === 3 ? Math.max(0, (Tj - 60) / 120) : 0));
          B.set({ g: 0, v: Ud, x: Ud - uS, m: 0.5 * (Ud - uS) }, { src: iS / 12, dio: iD / 12, load: I0 / 12 }, { S: { on, heat }, D: { on: iD > 0.5 } });
          W.hud(rows([['Spannung am Schalter', uS.toFixed(0) + ' V', uS / Ud], ['Schalterstrom', iS.toFixed(1) + ' A', iS / I0], ['Momentanleistung am Schalter u·i', p.toFixed(0) + ' W', p / 500], st === 3 ? ['Sperrschichttemperatur (schematisch)', Tj.toFixed(0) + ' °C', Tj / 175] : ['Zustand', st === 0 ? 'ideal: u·i = 0' : ph < sw || (ph > onEnd && ph < onEnd + sw) ? 'schaltet gerade!' : on ? 'ein' : 'aus'], st === 3 && Tj > 150 ? ['⚠', 'über 150 °C'] : ['', '']]));
        } else {
          th += dt * TAU / 2.5;
          const a = (P.a != null ? P.a : 60) * PI / 180, ang = mod(th, TAU), u = 325 * Math.sin(th);
          const cond = ang >= a && ang < PI;
          if (cond && lastFire !== Math.floor(th / TAU)) { flash = 0.35; lastFire = Math.floor(th / TAU); }
          flash = Math.max(0, flash - dt);
          const iL = cond ? u / 60 : 0, rms = Math.sqrt(Math.max(0, (PI - a + Math.sin(2 * a) / 2) / (2 * PI)));
          B.set({ g2: 0, ac: u, kk: cond ? u : 0 }, { tl: iL / 4 }, { T: { on: cond, fire: flash > 0 }, X: { glow: Math.abs(iL) / 5.4 * 0.5 + rms * 0.6 } });
          W.hud(rows([['Quellenspannung', u.toFixed(0) + ' V', Math.abs(u) / 325], ['Steuerwinkel α', (a * 180 / PI).toFixed(0) + '°'], ['Thyristor', cond ? 'ein' : 'aus'], ['Effektivspannung an der Lampe', (230 * rms).toFixed(0) + ' V', rms / 0.71]]));
        }
      };
      return S;
    }
  });

  /* =====================================================================
     LAB  H-bridge + DC motor, four quadrants
     ===================================================================== */
  M3D.story('hb', {
    title: 'Die H-Brücke führt den Motor durch alle vier Quadranten', wide: 1.55, softHud: true, cam: { r: 15.5, th: 0, ph: 0.66, target: [-0.6, 0.4, 0.2] },
    steps: [
      { t: 'Zwischenkreis und H-Brücke', hard: '<b>So liest du die Grafik:</b> Leitungshöhe = Spannung, gelbe Kugeln = Strom. Links der 240-V-Zwischenkreis; in der Mitte zwei Brückenzweige (T1/T2, T3/T4), neben jedem Schalter eine Diode; der Motor sitzt zwischen den Mitten A und B der beiden Brückenzweige. Die Schalter arbeiten paarweise: Leiten T1 und T4, ist A hoch und B niedrig (+U<sub>d</sub>); leiten T2 und T3, ist es umgekehrt (−U<sub>d</sub>). Sieh zu, wie die beiden Leitungen A und B gegenläufig springen.', soft: '<b>So liest du die Grafik:</b> Die Höhe ist der Wasserdruck, blaue Tropfen sind der Wasserstrom. Links steht der Wasserturm, in der Mitte bilden vier Ventile zwei Paare, und das Wasserrad des Motors sitzt zwischen A und B. Die Ventile schalten paarweise, sodass der Druck bei A und B mal links höher und rechts niedriger ist, mal umgekehrt.' },
      { t: 'Vorwärts motorisch: I. Quadrant', hard: 'Tastgrad D = 0.85: +U<sub>d</sub> liegt 85 % der Zeit an, die mittlere Spannung ist ū = (2D − 1)·U<sub>d</sub> ≈ 168 V. Der Strom fließt von A nach B, meist über T1→Motor→T4 (grünes Leuchten); schaltet es auf −U<sub>d</sub> um, läuft er über D2, D3 weiter. Der Motor dreht vorwärts und gibt Leistung ab: Drehzahl und Drehmoment sind positiv.', soft: 'Meist ist A hoch und B niedrig; das Wasser treibt das Wasserrad vorwärts. In dem kurzen Moment, in dem die Ventile umschalten, läuft das Wasser aus Trägheit über das Rückschlagventil daneben zurück.' },
      { t: 'Vorwärts generatorisch: II. Quadrant', hard: 'Der Motor dreht mit hoher Drehzahl; jetzt senkst du den Tastgrad auf 0.6 (ū ≈ 48 V), unter die Gegenspannung E. Der Strom kehrt sich um (von B nach A), Drehmoment und Drehzahl haben entgegengesetzte Vorzeichen: Der Motor bremst und arbeitet als Generator. Sieh zu, wie der Strom die meiste Zeit über die Dioden D1, D4 in den Zwischenkreis zurückfließt: <b>Energie zurück in den Zwischenkreis</b>.', soft: 'Das Wasserrad wird gerade von seiner Trägheit schnell mitgenommen, da sinkt der Druck vom Wasserturm plötzlich. Das Wasserrad drückt das Wasser nun zurück (erzeugt Strom); das Wasser läuft rückwärts, über das Rückschlagventil zurück in den Wasserturm, und das Rad wird gebremst.' },
      { t: 'Rückwärts: III. Quadrant', hard: 'Tastgrad D = 0.15, ū ≈ −168 V. Der Strom fließt von B nach A, vor allem über T3→Motor→T2. Der Motor läuft rückwärts und gibt in Gegenrichtung Leistung ab: Drehzahl und Drehmoment sind negativ.', soft: 'Meist ist A niedrig und B hoch; das Wasser treibt das Wasserrad rückwärts.' },
      { t: 'Last ablassen: IV. Quadrant', hard: 'Jetzt eine Kranlast (die Last zieht immer nach unten). Tastgrad D = 0.4 (ū ≈ −48 V): Der Motor läuft rückwärts (lässt ab), doch der Strom fließt weiter von A nach B und das Drehmoment zeigt weiter nach oben – er hält die Last und lässt sie langsam herunter. Die Leistung ū·i ist negativ; die potenzielle Energie der Last geht zurück in den Zwischenkreis.', soft: 'Am Wasserrad hängt eine Last, die es rückwärts zieht. Das Rad wird mitgedreht und zieht gleichzeitig kräftig zurück, sodass die Last langsam sinkt – und drückt dabei das Wasser zurück in den Wasserturm.' },
      { t: 'Selbst einstellen', ctl: [{ k: 'D', label: 'Tastgrad D', min: 0, max: 1, step: 0.01, v: 0.75, fmt: v => v.toFixed(2) }, { k: 'ML', label: 'Lastmoment', min: 0, max: 25, step: 0.5, v: 8, fmt: v => v + ' N·m' }, { k: 'pot', label: 'Lasttyp (0 Reibung / 1 Kran)', min: 0, max: 1, step: 1, v: 0, fmt: v => v ? 'Kran' : 'Reibung' }],
        hard: 'Zieh an Tastgrad und Last und finde die vier Quadranten selbst. Merk dir die Regel: Das Vorzeichen der Drehzahl sagt, wohin der Motor dreht; das Vorzeichen des Drehmoments sagt, wohin der Strom fließt. Gleiche Vorzeichen: motorisch; entgegengesetzte: generatorisch (Bremsen).', soft: 'Dreh selbst am Ventil und lade zu und sieh zu, wann das Wasserrad vom Wasser angetrieben wird (motorisch) und wann es Wasser zurückschiebt (Bremsen).' }
    ],
    build(W) {
      const xa = -2, xb = 1.5;
      const B = M3D.board(W, {
        hs: 3.4 / 240, hMax: 4.2, Vref: 240, box: [-5.5, 4, -2.4, 2.4], per: 1.3,
        nodes: {
          P: [[-5, 0, -5, -2], [-5, -2, 2.1, -2]],
          g: [[-5, 0, -5, 2], [-5, 2, 2.1, 2]],
          A: [[xa, -0.4, xa, 0.4], [xa - 0.6, -0.4, xa, -0.4], [xa - 0.6, 0.4, xa, 0.4], [xa, 0, -0.6, 0]],
          Bn: [[xb, -0.4, xb, 0.4], [xb + 0.6, -0.4, xb, -0.4], [xb + 0.6, 0.4, xb, 0.4], [xb, 0, 0.6, 0]]
        },
        parts: [
          { id: 'V', type: 'V', a: 'g', b: 'P', pa: [-5, 0], pb: [-5, 0], lbl: lbl('U<sub>d</sub> = 240 V', 'Wasserturm'), lo: [-0.9, 0] },
          { id: 'T1', type: 'S', a: 'P', b: 'A', pa: [xa, -2], pb: [xa, -0.4], lbl: lbl('T1', 'T1'), lo: [0.45, 0] },
          { id: 'T2', type: 'S', a: 'A', b: 'g', pa: [xa, 0.4], pb: [xa, 2], lbl: lbl('T2', 'T2'), lo: [0.45, 0] },
          { id: 'T3', type: 'S', a: 'P', b: 'Bn', pa: [xb, -2], pb: [xb, -0.4], lbl: lbl('T3', 'T3'), lo: [-0.45, 0] },
          { id: 'T4', type: 'S', a: 'Bn', b: 'g', pa: [xb, 0.4], pb: [xb, 2], lbl: lbl('T4', 'T4'), lo: [-0.45, 0] },
          { id: 'D1', type: 'D', a: 'A', b: 'P', pa: [xa - 0.6, -0.4], pb: [xa - 0.6, -2] },
          { id: 'D2', type: 'D', a: 'g', b: 'A', pa: [xa - 0.6, 2], pb: [xa - 0.6, 0.4] },
          { id: 'D3', type: 'D', a: 'Bn', b: 'P', pa: [xb + 0.6, -0.4], pb: [xb + 0.6, -2] },
          { id: 'D4', type: 'D', a: 'g', b: 'Bn', pa: [xb + 0.6, 2], pb: [xb + 0.6, 0.4] },
          { id: 'M', type: 'M', a: 'A', b: 'Bn', pa: [-0.6, 0], pb: [0.6, 0], lbl: lbl('Gleichstrommotor', 'Wasserrad'), lo: [0, -0.9] }
        ],
        flows: [
          { id: 'p+', pts: [[-5, 2, 'g'], [-5, 0, 'g'], [-5, 0, 'P'], [-5, -2, 'P'], [xa, -2, 'P'], [xa, -0.4, 'A'], [xa, 0, 'A'], [-0.6, 0, 'A'], [0.6, 0, 'Bn'], [xb, 0, 'Bn'], [xb, 0.4, 'Bn'], [xb, 2, 'g'], [-5, 2, 'g']] },
          { id: 'p-', pts: [[xa - 0.6, 2, 'g'], [xa - 0.6, 0.4, 'A'], [xa, 0.4, 'A'], [xa, 0, 'A'], [-0.6, 0, 'A'], [0.6, 0, 'Bn'], [xb, 0, 'Bn'], [xb, -0.4, 'Bn'], [xb + 0.6, -0.4, 'Bn'], [xb + 0.6, -2, 'P'], [-5, -2, 'P'], [-5, 0, 'P'], [-5, 0, 'g'], [-5, 2, 'g'], [xa - 0.6, 2, 'g']] },
          { id: 'n+', pts: [[xb + 0.6, 2, 'g'], [xb + 0.6, 0.4, 'Bn'], [xb, 0.4, 'Bn'], [xb, 0, 'Bn'], [0.6, 0, 'Bn'], [-0.6, 0, 'A'], [xa, 0, 'A'], [xa, -0.4, 'A'], [xa - 0.6, -0.4, 'A'], [xa - 0.6, -2, 'P'], [-5, -2, 'P'], [-5, 0, 'P'], [-5, 0, 'g'], [-5, 2, 'g'], [xb + 0.6, 2, 'g']] },
          { id: 'n-', pts: [[-5, 2, 'g'], [-5, 0, 'g'], [-5, 0, 'P'], [-5, -2, 'P'], [xb, -2, 'P'], [xb, -0.4, 'Bn'], [xb, 0, 'Bn'], [0.6, 0, 'Bn'], [-0.6, 0, 'A'], [xa, 0, 'A'], [xa, 0.4, 'A'], [xa, 2, 'g'], [-5, 2, 'g']] }
        ],
        nodeLabels: [{ n: 'A', h: 'A', s: 'A', at: [xa - 0.35, 0.95] }, { n: 'Bn', h: 'B', s: 'B', at: [xb + 0.35, 0.95] }]
      });
      const S = {}; let st = 0, t = 0, i = 0, w = 0, cfg = {};
      const Ud = 240, R = 1, Lh = 6, k = 1.4, J = 4, Tp = 0.3;
      S.step = kk => {
        st = kk; t = 0;
        cfg = [{ D: 0.5, ML: 0, pot: 0, w: 0, i: 0 }, { D: 0.85, ML: 8, pot: 0, w: 90, i: 6 }, { D: 0.6, ML: 4, pot: 0, w: 130, i: 0 }, { D: 0.15, ML: 8, pot: 0, w: -90, i: -6 }, { D: 0.4, ML: 15, pot: 1, w: -35, i: 10.7 }, { D: 0.75, ML: 8, pot: 0 }][kk];
        if (cfg.w != null) { w = cfg.w; i = cfg.i; }
        B.labels();
      };
      S.update = (dt, P) => {
        t += dt;
        const D = st === 5 ? (P.D != null ? P.D : 0.75) : cfg.D, ML = st === 5 ? (P.ML != null ? P.ML : 8) : cfg.ML, pot = st === 5 ? !!P.pot : !!cfg.pot;
        const on = mod(t, Tp) < D * Tp;
        const n = 30, h = dt / n;
        for (let j = 0; j < n; j++) {
          const u = on ? Ud : -Ud;
          let di = (u - R * i - k * w) / Lh * h;
          if ((i >= 30 && di > 0) || (i <= -30 && di < 0)) di = 0;
          i += di;
          const Mm = k * i;
          let Ml = pot ? ML : (Math.abs(w) < 0.5 && Math.abs(Mm) <= ML ? Mm : ML * Math.sign(w || Mm));
          w += (Mm - Ml) / J * h;
          if (!pot && Math.abs(w) < 0.5 && Math.abs(Mm) <= ML) w = 0;
        }
        const u = on ? Ud : -Ud;
        const key = (i >= 0 ? 'p' : 'n') + (on ? '+' : '-');
        const I = { 'p+': 0, 'p-': 0, 'n+': 0, 'n-': 0 }; I[key] = Math.abs(i) / 15;
        const Sx = { T1: { on: on && i >= 0 }, T4: { on: on && i >= 0 }, T2: { on: !on && i < 0 }, T3: { on: !on && i < 0 }, D1: { on: on && i < 0 }, D4: { on: on && i < 0 }, D2: { on: !on && i >= 0 }, D3: { on: !on && i >= 0 }, M: { w: w / 25 } };
        B.set({ P: Ud, g: 0, A: on ? Ud : 0, Bn: on ? 0 : Ud }, I, Sx);
        const ub = (2 * D - 1) * Ud, M = k * i, nn = w * 60 / TAU;
        const q = Math.abs(nn) < 5 ? 'Stillstand' : nn > 0 ? (M >= 0 ? 'I vorwärts motorisch' : 'II vorwärts generatorisch') : (M <= 0 ? 'III rückwärts motorisch' : 'IV rückwärts generatorisch');
        W.hud(rows([['jetzt', on ? '+U<sub>d</sub> (A hoch, B niedrig)' : '−U<sub>d</sub> (A niedrig, B hoch)'], ['Mittelspannung ū', ub.toFixed(0) + ' V'], ['Strom i (A→B positiv)', i.toFixed(1) + ' A', Math.abs(i) / 25], ['Drehzahl n', nn.toFixed(0) + ' r/min', Math.abs(nn) / 1500], ['Quadrant', q], ['Zwischenkreisleistung ū·i', (ub * i / 1000).toFixed(2) + ' kW' + (ub * i < -20 ? ' (Rückspeisung)' : '')]]));
      };
      return S;
    }
  });

  /* =====================================================================
     ch7  cascade control as signal flow (height = signal value)
     ===================================================================== */
  M3D.story('ctl', {
    title: 'Der Regelkreis: Wie das Signal seine Runde macht', wide: 1.55, cam: { r: 16, th: 0, ph: 0.7, target: [0, 0.6, 0.4] },
    steps: [
      { t: 'Steuerung: Der Sollwert wird direkt zur Spannung', hard: '<b>So liest du die Grafik:</b> Jede „Leitung“ ist hier ein <b>Signal</b>, ihre Höhe zeigt seinen Wert (nicht die Spannung); die Kugeln zeigen die Flussrichtung des Signals. Links steht der Drehzahl-Sollwert n*, er wird im Umrichter zur Ankerspannung und treibt den Motor an; ganz rechts steht die Ist-Drehzahl n. Alle 8 s wird automatisch beschleunigt, in der 4. Sekunde kommt schlagartig Last dazu: Ohne Rückführung fällt die Drehzahl ab und kommt nicht mehr zurück.', soft: '<b>So liest du die Grafik:</b> Jedes Rohr ist ein „Befehl“ oder ein „Messwert“, seine Höhe zeigt, wie groß er ist. Steuerung ist wie nur Gas geben, ohne auf den Tacho zu schauen: Bergauf (mit Last) wird das Auto langsamer, und du merkst es nicht.' },
      { t: 'Drehzahlrückführung und P-Regler dazu', hard: 'Führe die Ist-Drehzahl zurück und ziehe sie vom Sollwert ab; das ergibt die <b>Regelabweichung e</b> (die Leitung in der Mitte). Der P-Regler gibt Spannung nach der Größe der Abweichung: Je größer die Abweichung, desto mehr Spannung. Mit Last sinkt die Drehzahl etwas, die Abweichung entsteht, die Spannung steigt, und die Drehzahl erholt sich zum größten Teil – bleibt aber <b>immer ein Stück darunter</b>: Ein P-Regler braucht eine Abweichung, um mehr Spannung auszugeben.', soft: 'Jetzt schaust du auf den Tacho: So viel, wie du zu langsam bist, trittst du mehr. Doch bergauf trittst du erst mehr, wenn du „zu langsam“ bist – deshalb bleibst du immer ein bisschen unter dem Ziel.' },
      { t: 'Integral dazu: Der PI-Regler', hard: 'Der Regler bekommt ein Integral (I): Solange eine Abweichung besteht, wächst der Ausgang langsam weiter. Nach der Last entsteht zuerst eine Abweichung; das Integral „frisst“ sie Stück für Stück auf, bis sie schließlich null ist: <b>Die bleibende Regelabweichung verschwindet</b>.', soft: 'Noch eine Gewohnheit dazu: Solange die Zielgeschwindigkeit nicht erreicht ist, trittst du Stück für Stück kräftiger, bis es genau passt. Nach der Steigung kehrt die Geschwindigkeit schließlich zum Ziel zurück.' },
      { t: 'Strom-Innenkreis und Begrenzung dazu', hard: 'Der Drehzahlregler gibt nicht mehr direkt Spannung vor, sondern den <b>Strom-Sollwert i*</b>; der Stromregler sorgt dafür, dass der Ist-Strom i* folgt. Der Vorteil: Der Strom-Sollwert ist auf ±30 A begrenzt (sieh dir die i*-Leitung an: oben wird sie flach), sodass der Strom beim Anlaufen und bei Lastzuschaltung nicht überschießt; außerdem ist der Stromkreis schnell, und der Drehzahlregler muss nur noch das Drehmoment „dirigieren“.', soft: 'Noch eine Regel: Das Hirn (der Drehzahlregler) entscheidet nur, „wie viel Kraft gebraucht wird“, die Beine (der Stromregler) setzen genau diese Kraft um – höchstens das Doppelte des Nennwerts, damit nichts überlastet wird.' },
      { t: 'Parameter selbst einstellen', ctl: [{ k: 'kp', label: 'Drehzahlkreis K<sub>p</sub>-Faktor', min: 0.3, max: 3, step: 0.05, v: 1, fmt: v => '×' + v.toFixed(2) }, { k: 'tn', label: 'Drehzahlkreis T<sub>n</sub>-Faktor', min: 0.3, max: 3, step: 0.05, v: 1, fmt: v => '×' + v.toFixed(2) }, { k: 'ml', label: 'Last sprunghaft aufschalten', min: 0, max: 25, step: 1, v: 15, fmt: v => v + ' N·m' }],
        hard: 'Großes K<sub>p</sub>: schnelle Reaktion, aber leichtes Überschwingen und Nachschwingen; kleines T<sub>n</sub> (schnelles Integral): Die Abweichung verschwindet schnell, aber es schwingt auch leichter. Sieh zu, wie die Ist-Drehzahl der Vorgabe folgt. Die Animation ist 20-mal verlangsamt.', soft: 'Mehr Gas (großes K<sub>p</sub>) reagiert schneller, schießt aber leicht übers Ziel; wird das „immer fester Treten“ zu hastig (kleines T<sub>n</sub>), schwankt die Geschwindigkeit hin und her.' }
    ],
    build(W) {
      const Bk = (id, a, b, pa, pb, h, s, col) => ({ id, type: 'B', a, b, pa, pb, size: [0.55, 0.8], col, lbl: lbl(h, s) });
      const B = M3D.board(W, {
        hs: 0.028, hMax: 4.2, Vref: 100, box: [-6.5, 6.5, -2.4, 2.6], per: 0.8, speed: 1.0,
        nodes: {
          ref: [[-6.2, -1.2, -5.0, -1.2]],
          e: [[-4.0, -1.2, -3.2, -1.2]],
          ir: [[-1.8, -1.2, -1.2, -1.2]],
          ei: [[-0.2, -1.2, 0.4, -1.2]],
          u: [[1.8, -1.2, 2.4, -1.2], [-3.2, -0.2, 2.4, -0.2], [2.4, -1.2, 2.4, -0.2]],
          ua: [[3.6, -1.2, 4.2, -1.2]],
          n: [[5.6, -1.2, 6.2, -1.2], [6.2, -1.2, 6.2, 2.0], [6.2, 2.0, -4.5, 2.0], [-4.5, 2.0, -4.5, -0.75]],
          i: [[4.9, -0.6, 4.9, 1.2], [4.9, 1.2, -0.7, 1.2], [-0.7, 1.2, -0.7, -0.75]]
        },
        parts: [
          Bk('K0', 'ref', 'u', [-5.0, -1.2], [-3.2, -0.2], 'in Spannung umrechnen', 'Gaspedal', 0x5f6b7a),
          Bk('S1', 'ref', 'e', [-5.0, -1.2], [-4.0, -1.2], 'Σ Abweichung', 'Vergleich', 0x6a6f7a),
          Bk('RN', 'e', 'ir', [-3.2, -1.2], [-1.8, -1.2], 'Drehzahl-PI', 'Hirn', 0x3a6fb0),
          Bk('S2', 'ir', 'ei', [-1.2, -1.2], [-0.2, -1.2], 'Σ', 'Vergleich', 0x6a6f7a),
          Bk('RI', 'ei', 'u', [0.4, -1.2], [1.8, -1.2], 'Strom-PI', 'Beine', 0x3a6fb0),
          Bk('RNu', 'e', 'u', [-3.2, -0.2], [-1.8, -0.2], 'Drehzahl P / PI', 'Hirn', 0x3a6fb0),
          Bk('CV', 'u', 'ua', [2.4, -1.2], [3.6, -1.2], 'Umrichter', 'Ventil', 0x5f6b7a),
          { id: 'MO', type: 'M', a: 'ua', b: 'n', pa: [4.2, -1.2], pb: [5.6, -1.2], lbl: lbl('Motor', 'Auto') }
        ],
        flows: [
          { id: 'f0', pts: [[-6.2, -1.2, 'ref'], [-5.0, -1.2, 'ref'], [-3.2, -0.2, 'u'], [2.4, -0.2, 'u'], [2.4, -1.2, 'u']] },
          { id: 'f1', pts: [[-6.2, -1.2, 'ref'], [-5.0, -1.2, 'ref'], [-4.0, -1.2, 'e'], [-3.2, -1.2, 'e']] },
          { id: 'f2', pts: [[-3.2, -1.2, 'e'], [-1.8, -1.2, 'ir'], [-1.2, -1.2, 'ir'], [-0.2, -1.2, 'ei'], [0.4, -1.2, 'ei'], [1.8, -1.2, 'u'], [2.4, -1.2, 'u']] },
          { id: 'fP', pts: [[-3.6, -1.2, 'e'], [-3.2, -0.2, 'e'], [-1.8, -0.2, 'u'], [2.4, -0.2, 'u'], [2.4, -1.2, 'u']] },
          { id: 'f3', pts: [[2.4, -1.2, 'u'], [3.6, -1.2, 'ua'], [4.2, -1.2, 'ua'], [5.6, -1.2, 'n'], [6.2, -1.2, 'n']] },
          { id: 'fb', pts: [[6.2, -1.2, 'n'], [6.2, 2.0, 'n'], [-4.5, 2.0, 'n'], [-4.5, -0.75, 'n']] },
          { id: 'fi', pts: [[4.9, -0.6, 'i'], [4.9, 1.2, 'i'], [-0.7, 1.2, 'i'], [-0.7, -0.75, 'i']] }
        ],
        nodeLabels: [{ n: 'ref', h: 'Sollwert n*', s: 'Zielgeschwindigkeit', at: [-5.6, -1.65], fmt: v => U.f(v * 6, 0) + ' r/min' }, { n: 'e', h: 'Regelabweichung e', s: 'wie viel fehlt', at: [-3.6, -1.65], fmt: v => U.f(v * 6, 0) + ' r/min' }, { n: 'ir', h: 'Strom-Sollwert i*', s: 'die nötige Kraft', at: [-1.5, -1.65], fmt: v => U.f(v / 2.5, 1) + ' A' }, { n: 'n', h: 'Ist-Drehzahl n', s: 'Geschwindigkeit', at: [5.9, -1.65], fmt: v => U.f(v * 6, 0) + ' r/min' }, { n: 'i', h: 'Ist-Strom i', s: 'die tatsächlich aufgebrachte Kraft', at: [2.0, 1.55], fmt: v => U.f(v / 2.5, 1) + ' A' }]
      });
      const S = {}; let st = 0, tv = 0, s = null;
      const R = 1, L = 0.01, k = 1.4, J = 0.05, Ts = 0.002, Imax = 30;
      const KpI = L / (2 * Ts), TnI = L / R, Te = 2 * Ts, KpN = J / (2 * k * Te), TnN = 4 * Te;
      const reset = () => { s = { w: 0, i: 0, u: 0, xn: 0, xi: 0, iref: 0, e: 0, uc: 0 }; };
      S.step = kk => {
        st = kk; tv = 0; reset();
        const base = ['ref', 'e', 'n', 'S1', 'CV', 'MO', 'ua', 'u', 'f3'];
        let list;
        if (kk === 0) list = ['ref', 'u', 'ua', 'n', 'K0', 'CV', 'MO', 'f0', 'f3'];
        else if (kk <= 2) list = base.concat(['RNu', 'fP', 'fb', 'f1']);
        else list = base.concat(['ir', 'ei', 'i', 'RN', 'S2', 'RI', 'f1', 'f2', 'fb', 'fi']);
        B.show(list); B.labels();
      };
      S.update = (dt, P) => {
        const slow = 20, dtr = dt / slow; tv += dt;
        const cyc = mod(tv, 8), wref = cyc > 0.5 ? 500 * TAU / 60 : 0, ML = cyc > 4 ? (st === 4 ? (P.ml != null ? P.ml : 15) : 15) : 0;
        if (cyc < dt * 1.5) reset();
        const kp = st === 4 ? (P.kp || 1) : 1, tn = st === 4 ? (P.tn || 1) : 1;
        const n = 40, h = dtr / n;
        for (let j = 0; j < n; j++) {
          const e = wref - s.w; s.e = e;
          let uc;
          if (st === 0) uc = k * wref;
          else if (st <= 2) { const Kv = 2.0; if (st === 2) s.xn += e / 0.03 * h; uc = k * wref + Kv * (e + (st === 2 ? s.xn : 0)); uc = Math.max(-240, Math.min(240, uc)); }
          else {
            let ir = KpN * kp * (e + s.xn); const sat = Math.abs(ir) > Imax; ir = Math.max(-Imax, Math.min(Imax, ir));
            if (!(sat && Math.sign(e) === Math.sign(ir))) s.xn += e / (TnN * tn) * h;
            s.iref = ir;
            const ei = ir - s.i; uc = KpI * (ei + s.xi); const satI = Math.abs(uc) > 240; uc = Math.max(-240, Math.min(240, uc)); if (!(satI && Math.sign(ei) === Math.sign(uc))) s.xi += ei / TnI * h;
          }
          s.uc = uc; s.u += (uc - s.u) / Ts * h;
          s.i += (s.u - R * s.i - k * s.w) / L * h;
          s.w += (k * s.i - ML) / J * h;
        }
        const rpm = s.w * 60 / TAU, rref = wref * 60 / TAU;
        const V = { ref: rref / 6, e: (rref - rpm) / 6 * (st === 0 ? 0 : 1), n: rpm / 6, u: s.uc / 3, ua: s.u / 3, ir: s.iref * 2.5, ei: (s.iref - s.i) * 2.5, i: s.i * 2.5 };
        const I = { f0: 0.5, f1: 0.5, f2: 0.5, fP: 0.5, f3: 0.5, fb: 0.5, fi: 0.5 };
        B.set(V, I, { MO: { w: s.w / 40 }, RN: { glow: st >= 3 && Math.abs(s.iref) >= Imax - 0.1 ? 0.8 : 0 } });
        const r = [['Sollwert n*', rref.toFixed(0) + ' r/min'], ['Ist-Drehzahl n', rpm.toFixed(0) + ' r/min', rpm / 600], ['Regelabweichung e', (st === 0 ? '(wird nicht gemessen)' : (rref - rpm).toFixed(1) + ' r/min')], ['Last', ML > 0 ? ML + ' N·m' : 'keine']];
        if (st >= 3) r.push(['Strom-Sollwert i*', s.iref.toFixed(1) + ' A' + (Math.abs(s.iref) >= Imax - 0.1 ? '(begrenzt)' : ''), Math.abs(s.iref) / 30], ['Ist-Strom i', s.i.toFixed(1) + ' A', Math.abs(s.i) / 30]);
        r.push(['Animation', '20-mal langsamer, alle 8 s ein Durchlauf']);
        W.hud(rows(r));
      };
      return S;
    }
  });
})();
