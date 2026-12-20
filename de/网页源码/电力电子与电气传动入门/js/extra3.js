/* 补充知识点（第四批）：V/f 控制、FOC 完整链路。依赖 extra.js 里的 X。 */

/* ===== V/f 控制：为什么电压要跟着频率走（第 9 章） ===== */
(function () {
  const UN = 1, FN = 50, K = 0.05;                     /* 以额定相电压为 1；额定电流下定子电阻压降 5 % */
  const Uf = (f, b) => f >= FN ? UN : UN * f / FN + b * UN * (1 - f / FN);
  const flux = (f, b, i) => Math.max(0, (Uf(f, b) - K * UN * i) / f) / ((UN - K * UN) / FN);
  window.VF = { Uf, flux };
  X.block('ch9', {
    id: 'x-vf', title: 'U/f-Steuerung: Warum die Spannung der Frequenz folgen muss',
    why3: ['U/f-Steuerung', ['Bisher hing die Asynchronmaschine am 50-Hz-Netz. Willst du die Drehzahl mit einem Umrichter ändern, musst du die Frequenz ändern; senkst du nur die Frequenz und lässt die Spannung gleich, wird der Fluss des Motors ein Mehrfaches, der Kern sättigt und der Strom schnellt hoch.', 'Weht der Wind schwächer (kleinere Frequenz) und das Segel bleibt so groß, bläht es sich ohne Anpassung zu stark auf.'], ['Der Fluss ist ungefähr proportional zu U/f: Willst du ihn konstant halten, müssen Spannung und Frequenz im gleichen Verhältnis steigen und fallen (U/f = konstant). Bei sehr kleiner Frequenz wächst der Anteil des Spannungsabfalls am Statorwiderstand, der Fluss wird zu klein – deshalb gibst du mit einer „Spannungsanhebung“ etwas Spannung dazu. Über der Nennfrequenz kann die Spannung nicht weiter steigen, der Fluss wird kleiner (Feldschwächung).', 'Halb so viel Frequenz, halb so viel Spannung – nur dann hat das Segel dieselbe „Kraft“. Bei sehr langsamem Wind musst du etwas mehr geben, sonst reicht die Kraft nicht.'], ['Alltag: Verdichter in Inverter-Klimaanlagen, einfache Waschmaschinenantriebe<br>', 'Werk / Anlage: Umrichter an Ventilatoren und Pumpen (dort ist U/f das übliche Verfahren); beim Einstellen „Spannungsanhebung“ und „Grundfrequenz“ einstellen']],
    how: 'Nennfrequenz 50 Hz, U/f bleibt konstant. Zieh an „Laststrom“ und „Spannungsanhebung“ und beobachte, wie groß Fluss und Höchstmoment bei den verschiedenen Frequenzen im Verhältnis zur Nennung sind. Die Kurve zeigt den Fluss (bezogen auf den Nennwert); unter 1 heißt, dass der Motor bei dieser Frequenz „nicht genug Kraft hat“.',
    ana: 'Wird der Wind schwächer, musst du auch das Segel im gleichen Verhältnis verkleinern, damit der Schub gleich bleibt. Bei sehr wenig Wind wird die Reibung des Schiffs anteilig größer – du musst etwas mehr Segel setzen, um das auszugleichen.',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="g2b"><div><div class="cap">Spannung U (Anteil am Nennwert)</div><div class="plot" id="${p}a"></div></div><div><div class="cap">Fluss Φ (Anteil am Nennwert) = Wurzel aus dem Höchstmoment</div><div class="plot" id="${p}b"></div></div></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'i', label: 'Laststrom (Anteil am Nennstrom)', min: 0, max: 1.5, step: 0.05, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' },
        { k: 'b', label: 'Spannungsanhebung (Zusatzspannung bei kleiner Frequenz)', min: 0, max: 0.1, step: 0.005, v: 0, fmt: v => (v * 100).toFixed(1) + ' %' },
        { k: 'f', label: 'Betriebsfrequenz', min: 2, max: 100, step: 1, v: 5, fmt: v => v + ' Hz' }], draw);
      const C = U.C;
      const A = U.canvas(document.getElementById(p + 'a'), w => Math.max(200, Math.min(250, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 };
        const F = U.frame(ctx, box, { xr: [0, 100], yr: [0, 1.1], xticks: [0, 25, 50, 75, 100], yticks: [0, 0.5, 1], xlabel: 'f / Hz', ylabel: 'U / U_N'.replace('U_N', 'UN') });
        const a = [], l = []; for (let f = 1; f <= 100; f++) { a.push([f, Uf(f, st.b)]); l.push([f, Uf(f, 0)]); }
        F.clip(); U.path(ctx, F, l, C.mut, 2, [5, 4]); U.path(ctx, F, a, C.red, 2.6); F.unclip(); U.dot(ctx, F, st.f, Uf(st.f, st.b), C.gold, 6);
      });
      const B = U.canvas(document.getElementById(p + 'b'), w => Math.max(200, Math.min(250, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 };
        const F = U.frame(ctx, box, { xr: [0, 100], yr: [0, 1.4], xticks: [0, 25, 50, 75, 100], yticks: [0, 0.5, 1], xlabel: 'f / Hz', ylabel: 'Φ / ΦN' });
        const a = [], l = []; for (let f = 1; f <= 100; f++) { a.push([f, Math.min(1.4, flux(f, st.b, st.i))]); l.push([f, flux(f, 0, st.i)]); }
        F.clip(); U.hline(ctx, F, 1, C.mut, [6, 4]); U.path(ctx, F, l, C.mut, 2, [5, 4]); U.path(ctx, F, a, C.blue, 2.6); F.unclip(); U.dot(ctx, F, st.f, Math.min(1.4, flux(st.f, st.b, st.i)), C.gold, 6);
      });
      function draw() {
        const ph = flux(st.f, st.b, st.i);
        U.stats(document.getElementById(p + 's'), [{ l: 'Spannung bei dieser Frequenz', v: (Uf(st.f, st.b) * 230).toFixed(0) + ' V (Strang)' }, { l: 'Fluss', v: (ph * 100).toFixed(0) + ' %', cls: ph < 0.85 || ph > 1.15 ? 'bad' : '' }, { l: 'Höchstmoment (≈ Fluss²)', v: (ph * ph * 100).toFixed(0) + ' %', cls: ph * ph < 0.7 ? 'bad' : '' }]);
        A.redraw(); B.redraw();
      }
      draw();
    },
    guess: { q: 'Reine U/f-Steuerung (U proportional zu f, ohne Spannungsanhebung), der Motor führt Nennstrom. Wie groß ist der Fluss bei 5 Hz etwa im Verhältnis zum Nennwert?', opts: ['100 %, U/f ist ja unverändert', 'etwa 53 %', 'etwa 10 %'], a: 1, why: 'Bei 5 Hz liegen nur 23 V an, und der Spannungsabfall am Statorwiderstand (bei Nennstrom etwa 11,5 V) macht die Hälfte aus. Zum Aufbau des Flusses bleiben nur etwa 11,5 V – der Fluss erreicht nur etwa 53 % des Nennwerts, das Höchstmoment nur noch etwa 28 %.' },
    tr: [['Laststrom 100 %, Spannungsanhebung 0, Betriebsfrequenz 5 Hz: Fluss ablesen', 'Fluss etwa 53 %, Höchstmoment etwa 28 %: Mit Nennlast bei kleiner Frequenz „zieht“ der Motor leicht nicht mehr an.'], ['Spannungsanhebung auf 5 % erhöhen', 'Der Fluss kommt auf 100 % zurück: Bei Nennstrom ist der Widerstandsabfall gerade ausgeglichen.'], ['Spannungsanhebung 5 % halten, Laststrom auf 0 ziehen (Leerlauf)', 'Der Fluss steigt auf etwa 153 %: Die Kompensation ist für Nennstrom gedacht; im Leerlauf fällt kein Widerstandsabfall an, die ganze Spannung baut Fluss auf – starke Übermagnetisierung (Kern sättigt, Leerlaufstrom steigt). Deshalb darf man die Spannungsanhebung nicht beliebig hoch drehen.']],
    ex: ['Wie viel Spannung braucht es bei 5 Hz?', 'Nenn-Strangspannung 230 V bei 50 Hz, Spannungsabfall am Statorwiderstand bei Nennstrom etwa 11,5 V. Um bei 5 Hz Nennstrom zu führen und den Fluss konstant zu halten: Wie hoch muss die Spannung sein?', ['Rein proportional: U = 230 × 5/50 = 23 V; ziehst du die 11,5 V am Statorwiderstand ab, bleiben für den Fluss nur 11,5 V. Bei Nennbetrieb entfallen auf jedes Hertz (230 − 11,5)/50 = 4,37 V, bei 5 Hz müssten es also 21,85 V sein – der Fluss ist nur 11,5/21,85 ≈ 53 %.', 'Für konstanten Fluss brauchst du U = U_N·f/f_N + ΔU(1 − f/f_N) = 23 + 11,5 × 0,9 = 33,4 V.', 'Die „Spannungsanhebung“ entspricht also 33,4 − 23 = 10,4 V (etwa 4,5 % der Nennspannung).']]
  });
  X.mis('ch9', ['<b>Missverständnis: Senkt der Umrichter die Frequenz und die Spannung im gleichen Verhältnis, bleibt der Fluss immer gleich.</b>Bei kleiner Frequenz wächst der Anteil des Spannungsabfalls am Statorwiderstand, der Fluss wird zu klein – dann brauchst du eine Spannungsanhebung. Über der Nennfrequenz ist die Spannung am Anschlag, der Fluss fällt mit 1/f.']);
  X.ref('ch9', '<b>Neu: U/f-Steuerung:</b>Deutschland: Schröder, „Elektrische Antriebe“, U/f-Kennlinie und Spannungsanhebung; englischsprachig: Mohan, „Electric Machines and Drives“, constant volts/Hz control.');
})();

/* ===== FOC 一圈信号：从三相电流到 PWM（第 10 章） ===== */
(function () {
  const p4 = 4, psi = 0.1, Ld = 1e-3, Rs = 0.05, Ud = 300;
  const r3 = Math.sqrt(3), rad = Math.PI / 180;
  function foc(th, iq, n, id) {
    id = id || 0; const t = th * rad, c = Math.cos(t), s = Math.sin(t);
    const ia_a = id * c - iq * s, ib_a = id * s + iq * c;              /* 反 Park：i_α、i_β（稳态下实际电流 = 给定） */
    const ia = ia_a, ib = -ia_a / 2 + r3 / 2 * ib_a, ic = -ia - ib;
    const ial = ia, ibe = (ia + 2 * ib) / r3;                            /* Clarke */
    const d = ial * c + ibe * s, q = -ial * s + ibe * c;                 /* Park */
    const w = p4 * 2 * Math.PI * n / 60, ud = Rs * id - w * Ld * iq, uq = Rs * iq + w * (Ld * id + psi);
    const ua_ = ud * c - uq * s, ub_ = ud * s + uq * c;
    const ua = ua_, ub = -ua_ / 2 + r3 / 2 * ub_, uc = -ua - ub;
    const off = -(Math.max(ua, ub, uc) + Math.min(ua, ub, uc)) / 2;
    return { ia, ib, ic, ial, ibe, d, q, ud, uq, ual: ua_, ube: ub_, w, da: 0.5 + (ua + off) / Ud, db: 0.5 + (ub + off) / Ud, dc: 0.5 + (uc + off) / Ud, umax: Ud / r3 };
  }
  window.FOC = foc;
  const f = (v, d) => v.toFixed(d == null ? 1 : d).replace('-', '−');
  X.block('ch10', {
    id: 'x-foc', title: 'FOC: ein Rundgang durch die Signalkette – von den drei Phasenströmen bis zur PWM',
    why3: ['Vollständige FOC-Kette', ['Bisher wurden Abtastung, Clarke/Park, Stromregler, SVPWM und Wechselrichterbrücke einzeln behandelt – aber wie sind sie im Regler zu einem Kreislauf verschaltet? Lernst du jedes Stück für sich und kannst es nicht verbinden, weißt du nicht, was „FOC“ eigentlich ist.', 'Du kennst alle Einzelteile, aber noch nicht, wie die ganze Maschine in Gang kommt.'], ['FOC (feldorientierte Regelung) verbindet diese Blöcke zu einer Fließlinie: drei Phasenströme messen → Clarke macht α, β daraus → Park macht mit dem Rotorwinkel d, q daraus (Wechselgröße wird Gleichgröße) → zwei PI-Stromregler berechnen u_d, u_q → inverse Park → SVPWM berechnet die drei Tastgrade → Wechselrichterbrücke. Alle 50–100 µs läuft eine Runde.', 'Zuerst machst du aus drei schwankenden Größen zwei ruhende. Dann regelst du mit „so viel nachgeben wie fehlt“ und wandelst zurück, um den Motor zu schieben. Und das alles in jedem Augenblick von Neuem.'], ['Alltag: Elektroautos, Verdichter von Inverter-Klimaanlagen, Drohnen-Gimbalmotoren<br>', 'Werk / Anlage: Servoantriebe, Betriebsart „Vektorregelung“ im Umrichter; die „Selbsteinstellung“ misst die Motorparameter in genau dieser Kette']],
    how: 'PMSM (p = 4, ψ_PM = 0,1 V·s, L = 1 mH, R = 0,05 Ω, Zwischenkreis 300 V, i_d = 0). Zieh an i_q und Drehzahl und lass den Rotorwinkel automatisch laufen: Die drei Phasenströme (oberes Bild) schwanken ständig, i_d und i_q (unteres Bild) bleiben völlig ruhig. Darunter stehen die Zahlen für jeden Schritt dieses Rundgangs.',
    ana: 'Drei ständig schwankende Größen werden zu zwei völlig ruhigen, wenn du sie aus einem „mit dem Rotor mitdrehenden Blickwinkel“ betrachtest. Der Regler muss nur diese zwei ruhenden Größen einstellen und sie dann zurückverwandeln für den Motor.',
    html: p => `<div class="ctls" id="${p}c"></div><div class="chips" id="${p}m"></div><div class="plot" id="${p}g"></div><div class="chain" id="${p}s"></div><div class="scroll"><table class="stack dev"><thead><tr><th>Verfahren</th><th>Drehgeber nötig?</th><th>Moment bei kleiner Drehzahl</th><th>Dynamik</th><th>Typische Anwendung</th></tr></thead><tbody><tr><td data-l="Verfahren"><b>U/f (Steuerung)</b></td><td data-l="Drehgeber nötig?">nein</td><td data-l="Moment bei kleiner Drehzahl">schlecht, braucht Spannungsanhebung</td><td data-l="Dynamik">langsam</td><td data-l="Typische Anwendung">Ventilatoren, Pumpen</td></tr><tr><td data-l="Verfahren"><b>Sensorlose Vektorregelung</b></td><td data-l="Drehgeber nötig?">nein (Schätzung aus Spannung und Strom)</td><td data-l="Moment bei kleiner Drehzahl">bis etwa 1–2 Hz, braucht Motorparameter</td><td data-l="Dynamik">gut</td><td data-l="Typische Anwendung">Förderbänder, Kräne</td></tr><tr><td data-l="Verfahren"><b>Vektorregelung mit Geber / Servo-FOC</b></td><td data-l="Drehgeber nötig?">ja (Drehgeber oder Resolver)</td><td data-l="Moment bei kleiner Drehzahl">volles Moment bis Stillstand</td><td data-l="Dynamik">am besten</td><td data-l="Typische Anwendung">Werkzeugmaschinen, Roboter, Aufzüge</td></tr></tbody></table></div>`,
    init: p => {
      let play = !App.reduced;
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'iq', label: 'i_q (Momentstrom)', min: 0, max: 100, step: 1, v: 50, fmt: v => v + ' A' },
        { k: 'n', label: 'Drehzahl', min: 0, max: 3000, step: 50, v: 1500, fmt: v => v + ' r/min' },
        { k: 'th', label: 'Elektrischer Rotorwinkel θ', min: 0, max: 359, step: 0, v: 30, fmt: v => Math.round(v) + '°' }], redraw);
      U.chips(document.getElementById(p + 'm'), [{ k: 'a', label: 'Automatisch drehen' }, { k: 'p', label: 'Anhalten' }], k => { play = k === 'a'; }, play ? 'a' : 'p');
      const C = U.C, cols = [C.red, C.blue, C.gold];
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(260, Math.min(340, w * 0.5)), o => {
        const ctx = o.ctx, hh = (o.h - 28) / 2, now = foc(st.th, st.iq, st.n);
        const rows = [{ yr: [-110, 110], l: 'Phasenströme / A', yt: [-100, 0, 100] }, { yr: [-110, 110], l: 'i_d, i_q / A', yt: [-100, 0, 100] }];
        rows.forEach((r, k) => {
          const box = { x: 48, y: 8 + k * (hh + 12), w: o.w - 60, h: hh - 4 };
          const F = U.frame(ctx, box, { xr: [0, 360], yr: r.yr, xticks: [0, 90, 180, 270, 360], yticks: r.yt, noxlab: k === 0, axes0: true, ylabel: r.l.replace('i_d, i_q', 'id, iq') });
          F.clip();
          if (k === 0) [0, 1, 2].forEach(j => { const pts = []; for (let t = 0; t <= 360; t += 3) { const z = foc(t, st.iq, st.n); pts.push([t, [z.ia, z.ib, z.ic][j]]); } U.path(ctx, F, pts, cols[j], 2); });
          else { U.path(ctx, F, [[0, st.iq], [360, st.iq]], C.red, 2.8); U.path(ctx, F, [[0, 0], [360, 0]], C.blue, 2.8); }
          F.unclip(); U.vline(ctx, F, st.th, C.gold, null, 2);
          if (k === 0) { U.text(ctx, 'a', box.x + box.w - 50, box.y + 10, cols[0], 'left', 12, 800); U.text(ctx, 'b', box.x + box.w - 36, box.y + 10, cols[1], 'left', 12, 800); U.text(ctx, 'c', box.x + box.w - 22, box.y + 10, cols[2], 'left', 12, 800); }
          else { U.text(ctx, 'iq', box.x + box.w - 56, box.y + 10, C.red, 'left', 12, 800); U.text(ctx, 'id', box.x + box.w - 30, box.y + 10, C.blue, 'left', 12, 800); }
        });
      });
      const hsx = (h, s) => `<span class="hard">${h}</span><span class="soft">${s}</span>`;
      function redraw() {
        const z = foc(st.th, st.iq, st.n);
        const S = [
          ['① Messen →', 'Kapitel 7 Strommessung', hsx(`i<sub>a</sub> ${f(z.ia)} i<sub>b</sub> ${f(z.ib)} i<sub>c</sub> ${f(z.ic)} A`, 'drei ständig schwankende Größen')],
          ['② Clarke →', 'Kapitel 8', hsx(`i<sub>α</sub> ${f(z.ial)} i<sub>β</sub> ${f(z.ibe)} A`, 'aus drei werden zwei: zwei senkrecht zueinander stehende Größen')],
          ['③ Park →', 'Kapitel 8, 10 (Rotorwinkel nötig)', hsx(`i<sub>d</sub> ${f(z.d)} i<sub>q</sub> ${f(z.q)} A (ruhig)`, 'vom Rotor aus gesehen: zwei völlig ruhige Größen')],
          ['④ Zwei Strom-PI →', 'Kapitel 7', hsx(`u<sub>d</sub> ${f(z.ud)} u<sub>q</sub> ${f(z.uq)} V (Grenze ${f(z.umax, 0)} V)`, 'so viel nachgeben wie fehlt – und daraus den nötigen „Schub“ berechnen')],
          ['⑤ Inverser Park →', 'Kapitel 8', hsx(`u<sub>α</sub> ${f(z.ual)} u<sub>β</sub> ${f(z.ube)} V`, 'zurück in die beiden festen Richtungen')],
          ['⑥ SVPWM →', 'Kapitel 4', hsx(`Tastgrade a ${f(z.da, 2)} b ${f(z.db, 2)} c ${f(z.dc, 2)}`, 'berechnen, wie lange jedes der drei Ventile offen ist')],
          ['⑦ Wechselrichterbrücke → Motor', 'Kapitel 4 Gesamtbild', hsx('Drehspannung liegt am Motor, der Rotor wird gezogen, der Rotorwinkel kommt wieder bei ③ an', 'Die Dreiwegeventile schalten in diesem Verhältnis, das Wasserrad läuft an')]
        ];
        document.getElementById(p + 's').innerHTML = S.map(s => `<div><b>${s[0]}</b><small>${s[1]}</small>${s[2]}</div>`).join('');
        cv.redraw();
      }
      redraw();
      App.anim('ch10', dt => { if (!play || App.reduced) return; st.set({ th: (st.th + dt * 60) % 360 }, true); redraw(); });
    },
    guess: { q: 'Der Rotor dreht sich, die drei Phasenströme ändern sich ständig sinusförmig. Was ergeben i_d und i_q nach Clarke- und Park-Transformation im stationären Zustand?', opts: ['ebenfalls Sinusgrößen', 'zwei unveränderliche Gleichgrößen', 'Rechtecksignale'], a: 1, why: 'Die Park-Transformation betrachtet alles vom Rotor aus: Dreht sich der Rotor, dreht sich der Stromzeiger im Gleichtakt mit – relativ zum Rotor steht er still. i_d und i_q werden zu Gleichgrößen, und die lassen sich bequem mit PI-Reglern regeln (PI-Regler haben bei Gleichgrößen keine bleibende Regelabweichung). Das ist der Trick, mit dem FOC eine Wechselstrommaschine wie eine Gleichstrommaschine regelt.' },
    tr: [['i_q = 50 A, Drehzahl 1500 r/min, θ automatisch drehen lassen und beide Bilder ansehen', 'Die drei Sinuskurven oben schwanken ständig, unten bleibt i_q bei 50 A und i_d bei 0: Aus Wechselgrößen sind Gleichgrößen geworden.'], ['u_d und u_q in Schritt ④ ablesen', 'u_q ≈ 65,3 V, u_d ≈ −31,4 V (−ω·L·i_q); die resultierende Spannung liegt bei etwa 72 V, unter der Grenze von 173 V – also ist noch Reserve da.'], ['i_q auf 100 A, Drehzahl auf 3000 r/min ziehen', 'u_q ≈ 130,7 V, u_d ≈ −125,7 V, resultierende Spannung etwa 181 V – über der Grenze von 173 V: Der Antrieb ist über der Eckdrehzahl, jetzt muss feldschwächung wirken (Kapitel 10, oben).']],
    ex: ['Die Zahlen eines Durchlaufs', 'PMSM: p = 4, ψ_PM = 0,1 V·s, L = 1 mH, R = 0,05 Ω, Zwischenkreis 300 V. Stationär i_d = 0, i_q = 50 A, Drehzahl 1500 r/min. Gesucht: elektrische Winkelgeschwindigkeit, u_d, u_q und die Spannungsgrenze.', ['ω_e = p·2πn/60 = 4 × 157,08 = 628,3 rad/s.', 'u_q = R·i_q + ω_e·ψ_PM = 2,5 + 62,8 = 65,3 V; u_d = −ω_e·L·i_q = −31,4 V.', '|u| = √(65,3² + 31,4²) = 72,5 V; Spannungsgrenze U_d/√3 = 173 V (SVPWM), also noch Reserve.']]
  });
  X.mis('ch10', ['<b>Missverständnis: FOC ist eine weitere neue Motorenart.</b>FOC ist ein Regelverfahren: Messung, Koordinatentransformation, Stromregler und PWM werden zu einem Kreis verschaltet; es braucht den Rotorwinkel (Drehgeber, Resolver oder sensorlose Schätzung), deshalb gerät FOC durcheinander, wenn ein Sensor ausfällt.']);
  X.ref('ch10', '<b>Neu: Vollständige Vektorregelung (FOC):</b>Deutschland: Schröder, „Regelung von Antriebssystemen“, feldorientierte Regelung; englischsprachig: Mohan, „Electric Machines and Drives“, vector control; Krishnan, „Electric Motor Drives“.');
})();
