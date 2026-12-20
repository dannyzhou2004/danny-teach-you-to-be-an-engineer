/* main lab: H-bridge (bipolar PWM) feeding a separately excited DC motor, average model + ripple view */
App.def('lab', root => {
  M3D.mount(document.getElementById('m3-lab'), 'hb');
  const R = 1.0, L = 0.01, k = 1.4, IN = 15, Vsrc = 245, Rsrc = 0.5, Cd = 0.002, Rbr = 15, Imax = 30;
  const rpm = w => w * 60 / (2 * Math.PI), rad = n => n * 2 * Math.PI / 60;
  const S = { w: 0, i: 0, Vd: Vsrc, trip: false, chop: false, limiting: false, isrc: 0, ueff: 0, peak: 0 };
  let type = 'react', lim = true, brk = true, phase = 0, simT = 0, hist = [], lastRec = -1;

  const setPre = U.chips(document.getElementById('labPre'), [
    { k: 'start', label: 'Anlauf mit Strombegrenzung' }, { k: 'rated', label: 'Nennbetrieb als Motor' }, { k: 'regen', label: 'Bremsen mit Rückspeisung' },
    { k: 'rev', label: 'Rückwärtsdrehung' }, { k: 'lower', label: 'Last absenken' }, { k: 'nolim', label: 'Direktanlauf ohne Strombegrenzung' }, { k: 'nobrake', label: 'Ohne Bremswiderstand' }
  ], k => preset(k), null);
  const st = U.controls(document.getElementById('labCtl'), 'lb', [
    { k: 'd', label: 'Tastgrad D', min: 0, max: 1, step: 0.01, v: 0.5, fmt: v => v.toFixed(2) },
    { k: 'ML', label: 'Lastmoment M<sub>L</sub>', min: 0, max: 30, step: 0.5, v: 10, fmt: v => v.toFixed(1) + ' N·m' },
    { k: 'fs', label: 'Schaltfrequenz', min: 1, max: 20, step: 0.5, v: 4, fmt: v => v + ' kHz' },
    { k: 'J', label: 'Trägheitsmoment J', min: 0.02, max: 0.3, step: 0.01, v: 0.05, log: true, fmt: v => v.toFixed(2) + ' kg·m²' }
  ], () => { });
  const ltEl = document.createElement('div'); ltEl.className = 'chips'; document.getElementById('labCtl').before(ltEl);
  const setType = U.chips(ltEl, [{ k: 'react', label: 'Reibungslast (gegenwirkend)' }, { k: 'pot', label: 'Kran (potenzielle Last)' }, { k: 'fan', label: 'Lüfter' }], k => { type = k; }, 'react');
  const limEl = U.check(document.getElementById('labLim'), 'Strombegrenzung pro Takt ±30 A (2·I<sub>N</sub>)', true, v => lim = v);
  const brEl = U.check(document.getElementById('labBr'), 'Bremssteller + Bremswiderstand', true, v => brk = v);

  function preset(p) {
    const set = (o) => { st.set(o.c, true); type = o.t; setType(o.t); lim = o.lim; limEl.checked = lim; brk = o.br; brEl.checked = brk; if (o.w != null) { S.w = o.w; S.i = o.i || 0; } S.trip = false; S.Vd = Math.max(S.Vd, Vsrc - 5); S.peak = 0; };
    const P = {
      start: { c: { d: 0.96, ML: 10 }, t: 'react', lim: true, br: true, w: 0 },
      rated: { c: { d: 0.96, ML: 21 }, t: 'react', lim: true, br: true },
      regen: { c: { d: 0.6, ML: 4 }, t: 'react', lim: true, br: true, w: Math.max(S.w, rad(1350)), i: 5 },
      rev: { c: { d: 0.04, ML: 10 }, t: 'react', lim: true, br: true },
      lower: { c: { d: 0.4, ML: 15 }, t: 'pot', lim: true, br: true, w: 0 },
      nolim: { c: { d: 0.96, ML: 10 }, t: 'react', lim: false, br: true, w: 0 },
      nobrake: { c: { d: 0.5, ML: 4 }, t: 'react', lim: true, br: false, w: rad(1400), i: 4 }
    };
    set(P[p]);
  }

  function loadT(w, Mm) {
    const ML = st.ML;
    if (type === 'pot') return ML;
    if (type === 'fan') return ML * Math.pow(w / rad(1400), 2) * Math.sign(w);
    if (Math.abs(w) < 0.3) return Math.abs(Mm) <= ML ? Mm : ML * Math.sign(Mm);
    return ML * Math.sign(w);
  }

  function step(h) {
    const E = k * S.w;
    let u;
    if (S.trip) u = S.i > 0.01 ? -S.Vd : S.i < -0.01 ? S.Vd : E + R * S.i;
    else u = (2 * st.d - 1) * S.Vd;
    let di = (u - R * S.i - E) / L;
    S.limiting = false;
    if (lim && !S.trip) {
      if (S.i >= Imax && di > 0) { u = R * S.i + E; di = 0; S.limiting = true; }
      else if (S.i <= -Imax && di < 0) { u = R * S.i + E; di = 0; S.limiting = true; }
    }
    let ni = S.i + di * h;
    if (S.trip && Math.sign(ni) !== Math.sign(S.i) && S.i !== 0) ni = 0;
    S.i = ni; S.ueff = u;
    const Mm = k * S.i, Ml = loadT(S.w, Mm);
    let dw = (Mm - Ml) / st.J;
    if (type === 'react' && Math.abs(S.w) < 0.3 && Math.abs(Mm) <= st.ML) { S.w = 0; dw = 0; }
    S.w += dw * h;
    const idc = u * S.i / Math.max(S.Vd, 1);
    S.isrc = Math.max(0, (Vsrc - S.Vd) / Rsrc);
    if (brk) { if (S.Vd > 275) S.chop = true; else if (S.Vd < 265) S.chop = false; } else S.chop = false;
    const ibr = S.chop ? S.Vd / Rbr : 0;
    S.Vd += (S.isrc - idc - ibr) / Cd * h;
    if (S.Vd < 1) S.Vd = 1;
    if (!brk && S.Vd > 330) S.trip = true;
    S.peak = Math.max(S.peak, Math.abs(S.i));
  }

  /* ---------- schematic ---------- */
  const sch = document.getElementById('labSch');
  const sw = (id, x, y, lbl) => `<g id="sw${id}"><rect x="${x - 15}" y="${y - 22}" width="30" height="44" rx="4" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">T${lbl}</text></g>
    <g id="dd${id}"><path d="M${x + 21} ${y + 10} h18 l-9 -16 z M${x + 21} ${y - 6} h18" fill="none" stroke="var(--ink)" stroke-width="2"/><text x="${x + 46}" y="${y}" font-size="12" fill="var(--mut)">D${lbl}</text><path d="M${x + 30} ${y - 22} v-6 M${x + 30} ${y + 10} v12" stroke="var(--ink)" stroke-width="2"/></g>`;
  sch.innerHTML = `<svg viewBox="0 0 600 380" role="img" aria-label="Schaltbild der H-Brücke mit leitenden Bauteilen und Strompfad">
    <path d="M40 50 H500 M40 330 H500 M300 50 V168 M300 212 V330 M500 50 V168 M500 212 V330 M300 190 H374 M426 190 H500" stroke="var(--ink)" stroke-width="2" fill="none"/>
    <path d="M300 168 V212 M500 168 V212" stroke="var(--ink)" stroke-width="2"/>
    <path id="lpath" d="" fill="none" stroke="var(--red)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="10 12" opacity=".9"/>
    ${sw(1, 300, 110, 1)}${sw(2, 300, 270, 2)}${sw(3, 500, 110, 3)}${sw(4, 500, 270, 4)}
    <circle cx="400" cy="190" r="26" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/><text x="400" y="196" text-anchor="middle" font-size="18" font-weight="800" fill="var(--ink)">M</text>
    <text x="300" y="186" text-anchor="end" font-size="13" fill="var(--mut)" dx="-6">A</text><text x="500" y="186" font-size="13" fill="var(--mut)" dx="6">B</text>
    <text x="400" y="240" text-anchor="middle" font-size="13" fill="var(--mut)">u<tspan font-size="10" dy="3">A</tspan><tspan dy="-3"> von A nach B</tspan></text>
    <g id="src"><rect x="16" y="150" width="48" height="80" rx="6" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="40" y="185" text-anchor="middle" font-size="12" fill="var(--ink)">Gleich-</text><text x="40" y="202" text-anchor="middle" font-size="12" fill="var(--ink)">richter</text><path d="M40 50 V150 M40 230 V330" stroke="var(--ink)" stroke-width="2"/></g>
    <path d="M120 50 V180 M120 200 V330 M104 180 H136 M104 200 H136" stroke="var(--ink)" stroke-width="2.5" fill="none"/><text x="140" y="228" font-size="12" fill="var(--mut)">C</text>
    <g id="brk"><path d="M200 50 V90 M200 140 V200 M200 250 V330" stroke="var(--ink)" stroke-width="2" fill="none"/><rect id="brR" x="190" y="90" width="20" height="50" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><rect id="brS" x="188" y="200" width="24" height="50" rx="4" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="216" y="120" font-size="12" fill="var(--mut)">R<tspan font-size="9" dy="3">Br</tspan></text><text x="216" y="230" font-size="12" fill="var(--mut)">Brems-Schalter</text></g>
    <text x="70" y="40" font-size="14" font-weight="700" fill="var(--ink)">+</text><text x="70" y="352" font-size="14" font-weight="700" fill="var(--ink)">−</text>
    <text id="vdTxt" x="130" y="372" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)"></text>
    <text id="stTxt" x="400" y="372" text-anchor="middle" font-size="13" fill="var(--ink)"></text>
    <path id="vdBar" d="" stroke="var(--gold)" stroke-width="6"/>
  </svg>`;
  const lpath = sch.querySelector('#lpath');
  const paths = {
    'p+': [[120, 50], [300, 50], [300, 190], [500, 190], [500, 330], [120, 330]],
    'p-': [[120, 330], [300, 330], [300, 190], [500, 190], [500, 50], [120, 50]],
    'n+': [[120, 330], [500, 330], [500, 190], [300, 190], [300, 50], [120, 50]],
    'n-': [[120, 50], [500, 50], [500, 190], [300, 190], [300, 330], [120, 330]]
  };
  const devs = { 'p+': ['sw1', 'sw4'], 'p-': ['dd2', 'dd3'], 'n+': ['dd1', 'dd4'], 'n-': ['sw3', 'sw2'] };
  let dash = 0;
  function drawSch(state) {
    ['sw1', 'sw2', 'sw3', 'sw4', 'dd1', 'dd2', 'dd3', 'dd4'].forEach(id => sch.querySelectorAll('#' + id + ' rect, #' + id + ' path').forEach(e => { e.setAttribute('stroke', 'var(--ink)'); e.setAttribute('stroke-width', 2); }));
    let txt = '';
    if (Math.abs(S.i) < 0.3) { lpath.setAttribute('d', ''); txt = S.trip ? 'Brückenzweige gesperrt' : 'Strom etwa null'; }
    else {
      const key = (S.i > 0 ? 'p' : 'n') + state;
      lpath.setAttribute('d', 'M' + paths[key].map(p => p.join(' ')).join(' L'));
      devs[key].forEach(id => sch.querySelectorAll('#' + id + ' rect, #' + id + ' path').forEach(e => { e.setAttribute('stroke', 'var(--red)'); e.setAttribute('stroke-width', 3.5); }));
      const back = key === 'p-' || key === 'n+';
      txt = (state === '+' ? 'Zustand +U' : 'Zustand −U') + ': ' + devs[key].map(s => (s[0] === 's' ? 'T' : 'D') + s.slice(2)).join(', ') + ' leiten, ' + (back ? 'Energie fließt in den Zwischenkreis zurück' : 'Der Zwischenkreis versorgt den Motor');
    }
    sch.querySelector('#stTxt').textContent = txt;
    sch.querySelector('#vdTxt').textContent = 'Ud = ' + S.Vd.toFixed(0) + ' V';
    sch.querySelector('#brR').setAttribute('fill', S.chop ? 'var(--red)' : 'var(--bg)');
    sch.querySelector('#brS').setAttribute('stroke', S.chop ? 'var(--red)' : 'var(--ink)');
    sch.querySelector('#src rect').setAttribute('stroke', S.isrc > 0.5 ? 'var(--blue)' : 'var(--ink)');
    dash -= (Math.abs(S.i) / 30) * 2 + 0.3;
    lpath.setAttribute('stroke-dashoffset', App.reduced ? 0 : dash);
  }

  /* ---------- scope ---------- */
  const scope = U.canvas(document.getElementById('labScope'), w => Math.max(200, Math.min(280, w * 0.5)), o => {
    const ctx = o.ctx; U.screen(ctx, o);
    const box = { x: 8, y: 8, w: o.w - 16, h: o.h - 16 };
    const fs = st.fs * 1000, T = 1 / fs, d = st.d, Vd = S.Vd, per = 3;
    const ia = S.i, E = k * S.w;
    const dI = S.trip ? 0 : Math.abs((Vd - R * ia - E) * d * T / L);
    const iDiv = [1, 2, 5, 10, 20, 50].find(s => s * 4 >= Math.max(Math.abs(ia) + dI, 4)) || 50;
    const F = U.frame(ctx, box, { xr: [0, per * T], yr: [-4, 4], nx: 10, ny: 8, scope: true, noxlab: true, noylab: true, xticks: Array.from({ length: 11 }, (_, j) => j * per * T / 10), yticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4] });
    const uP = [], iP = [];
    for (let p = 0; p < per; p++) {
      const t0 = p * T, t1 = t0 + d * T, t2 = t0 + T;
      const uHi = S.trip ? 0 : Vd / 100, uLo = S.trip ? 0 : -Vd / 100;
      uP.push([t0, uLo], [t0, uHi], [t1, uHi], [t1, uLo], [t2, uLo]);
      iP.push([t0, (ia - dI / 2) / iDiv], [t1, (ia + dI / 2) / iDiv], [t2, (ia - dI / 2) / iDiv]);
    }
    F.clip(); U.path(ctx, F, uP, U.SC.y1, 2); U.path(ctx, F, iP, U.SC.y2, 2.2);
    U.path(ctx, F, [[0, S.ueff / 100], [per * T, S.ueff / 100]], U.SC.y1, 1.2, [4, 5]); F.unclip();
    document.getElementById('labScopeInfo').textContent = `100 V/div · ${iDiv} A/div · ${U.eng(per * T / 10, 's')}/div · Welligkeit ΔI ≈ ${dI.toFixed(1)} A`;
  });

  /* ---------- n–M plane ---------- */
  const trail = [];
  const nm = U.canvas(document.getElementById('labNM'), w => Math.max(280, Math.min(400, w * 0.72)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 64, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [-45, 45], yr: [-1800, 1800], nx: 6, ny: 6, axes0: true, xlabel: 'M / N·m', ylabel: 'n / (r/min)' });
    const C = U.C;
    ctx.save(); ctx.font = '600 13px ' + U.FONT; ctx.lineWidth = 4; ctx.strokeStyle = C.bg; ctx.fillStyle = C.mut; ctx.textBaseline = 'middle';
    [['I Vorwärts-Motor', 1, 1], ['II Vorwärts-Bremsen', -1, 1], ['III Rückwärts-Motor', -1, -1], ['IV Rückwärts-Bremsen', 1, -1]].forEach(q => { ctx.textAlign = q[1] > 0 ? 'right' : 'left'; const x = F.X(q[1] * 43), y = F.Y(q[2] * 1350); ctx.strokeText(q[0], x, y); ctx.fillText(q[0], x, y); });
    ctx.restore();
    F.clip();
    if (lim) { U.vline(ctx, F, k * Imax, C.line, [5, 5]); U.vline(ctx, F, -k * Imax, C.line, [5, 5]); }
    const ub = S.trip ? null : (2 * st.d - 1) * S.Vd;
    if (ub != null) U.path(ctx, F, [-45, 45].map(M => [M, rpm((ub - R * M / k) / k)]), C.red, 2.5);
    const ld = [];
    if (type === 'react') { ld.push([st.ML, 1800], [st.ML, 0], [-st.ML, 0], [-st.ML, -1800]); }
    else if (type === 'pot') { ld.push([st.ML, 1800], [st.ML, -1800]); }
    else for (let n = -1800; n <= 1800; n += 30) ld.push([st.ML * Math.pow(n / 1400, 2) * Math.sign(n), n]);
    U.path(ctx, F, ld, C.ink, 2.5);
    U.path(ctx, F, trail, C.blue, 1.5);
    F.unclip();
    U.dot(ctx, F, Math.max(-45, Math.min(45, k * S.i)), Math.max(-1800, Math.min(1800, rpm(S.w))), C.blue, 7);
  });

  /* ---------- trend ---------- */
  const tr = U.canvas(document.getElementById('labTrend'), w => Math.max(280, Math.min(400, w * 0.9)), o => {
    const ctx = o.ctx, C = U.C, H = (o.h - 20) / 3;
    const rows = [
      { k: 1, r: [-1800, 1800], c: C.blue, l: 'n / (r/min)', t: [-1500, 0, 1500] },
      { k: 2, r: lim ? [-40, 40] : [-200, 200], c: C.red, l: 'i_A / A', t: lim ? [-30, 0, 30] : [-150, 0, 150] },
      { k: 3, r: [0, 360], c: C.gold, l: 'U_d / V', t: [0, 150, 300] }
    ];
    rows.forEach((rw, j) => {
      const box = { x: 46, y: 6 + j * H, w: o.w - 56, h: H - 14 };
      const F = U.frame(ctx, box, { xr: [-1.5, 0], yr: rw.r, yticks: rw.t, xticks: [-1.5, -1, -0.5, 0], noxlab: j < 2, axes0: true, ylabel: rw.l.replace('_A', 'A').replace('_d', 'd') });
      F.clip(); U.path(ctx, F, hist.map(p => [p[0] - simT, Math.max(rw.r[0] - 10, Math.min(rw.r[1] + 10, p[rw.k]))]), rw.c, 2); F.unclip();
    });
    U.text(ctx, 't / s', o.w - 10, o.h - 4, C.mut, 'right', 12, 400, 'bottom');
  });

  const stEl = document.getElementById('labStats'), bEl = document.getElementById('labState'), tk = document.getElementById('labTake');
  let tick = 0;
  function readout() {
    const n = rpm(S.w), M = k * S.i, ub = S.ueff, P = M * S.w, Pb = ub * S.i;
    U.stats(stEl, [
      { v: U.f(n, 0), l: 'Drehzahl n / (r/min)', cls: 'ok' },
      { v: U.f(M, 1), l: 'Elektromagnetisches Drehmoment M / N·m' },
      { v: U.f(S.i, 1), l: 'Ankerstrom iA / A', cls: Math.abs(S.i) > 2 * IN + 0.5 ? 'hot' : '' },
      { v: U.f(ub, 0), l: 'Mittlere Spannung ū / V' },
      { v: U.f(k * S.w, 0), l: 'Induzierte Gegenspannung E / V' },
      { v: U.f(Pb / 1000, 2), l: 'Ausgangsleistung des Zwischenkreises / kW', cls: Pb < -50 ? 'hot' : '' },
      { v: U.f(S.Vd, 0), l: 'Zwischenkreisspannung Ud / V', cls: S.Vd > 270 ? 'hot' : '' },
      { v: U.f(S.peak, 0), l: 'Spitzenstrom / A', cls: S.peak > 2 * IN + 1 ? 'hot' : '' }
    ]);
    const qs = Math.abs(n) < 5 && Math.abs(M) < 0.5 ? ['Stillstand', 'mid'] : n >= 0 ? (M >= 0 ? ['Quadrant I · Vorwärts-Motor', ''] : ['Quadrant II · Vorwärts-Bremsen', 'bad']) : (M <= 0 ? ['Quadrant III · Rückwärts-Motor', ''] : ['Quadrant IV · Rückwärts-Bremsen', 'bad']);
    let b = `<span class="badge ${qs[1]}">${qs[0]}</span>`;
    if (S.limiting) b += ' <span class="badge mid">Strombegrenzung aktiv</span>';
    if (S.chop) b += ' <span class="badge bad">Bremswiderstand aktiv</span>';
    if (S.trip) b += ' <span class="badge bad">Zwischenkreis-Überspannung: Abschaltung</span> <button type="button" id="labReset" class="badge" style="border:0;cursor:pointer;min-height:36px">Zurücksetzen</button>';
    bEl.innerHTML = b;
    const rb = document.getElementById('labReset'); if (rb) rb.onclick = () => { S.trip = false; S.Vd = Vsrc; };
    let t;
    if (S.trip) t = 'Ohne Bremswiderstand kann die zurückgespeiste Energie nur in den Zwischenkreiskondensator fließen. Das Diodengleichrichter-Netzteil kann keine Energie ins Netz zurückspeisen, die Spannung steigt immer weiter, und der Umrichter sperrt die Brückenzweige, um sich zu schützen (Überspannungsabschaltung). Danach läuft der Motor frei aus.';
    else if (S.chop) t = 'Steigt die Zwischenkreisspannung über 275 V, schaltet der Bremssteller ein und wandelt die vom Motor zurückgespeiste Energie im Bremswiderstand in Wärme um. Mit einem netzrückspeisefähigen Aktivgleichrichter könnte diese Energie ins Netz zurückfließen.';
    else if (!lim && S.peak > 2 * IN + 1) t = `Ohne Strombegrenzung die volle Spannung angelegt: Im Anlaufmoment ist die Gegenspannung null, der Strom wird nur vom Ankerwiderstand und der Induktivität begrenzt und erreicht einen Spitzenwert von ${S.peak.toFixed(0)} A – das ${(S.peak / IN).toFixed(0)}-Fache des Nennstroms. Ein realer Umrichter würde auf jeden Fall begrenzen.`;
    else if (qs[0].includes('IV')) t = 'Der Motor dreht rückwärts, aber das Drehmoment ist positiv: Er „hält“ die Last und lässt sie langsam ab, wie ein Generator. Mittlere Spannung ū und Strom i haben entgegengesetzte Vorzeichen, die Leistung ū·i ist negativ, Energie fließt in den Zwischenkreis zurück.';
    else if (qs[0].includes('II') && !qs[0].includes('III')) t = 'Die mittlere Spannung liegt unter der induzierten Gegenspannung E, der Strom kehrt sich um, der Motor wird zum Generator, das Drehmoment wirkt der Drehzahl entgegen, der Motor wird langsamer. Kinetische Energie wird zu elektrischer und fließt in den Zwischenkreis zurück.';
    else if (S.limiting) t = 'Die Strombegrenzung hält den Strom bei ±30 A, deshalb ist das Drehmoment konstant und die Drehzahl steigt oder fällt linear. Die Beschleunigungszeit beträgt ≈ J·Δω / (M − M_L); ziehe J einmal größer.';
    else t = 'Im stationären Zustand schneiden sich Motorkennlinie (rot) und Lastkennlinie (schwarz) im Arbeitspunkt. Bei Tastgrad D = 0.5 ist die mittlere Spannung null, für D &gt; 0.5 positiv, für D &lt; 0.5 negativ: Mit einem einzigen D deckt die H-Brücke alle vier Quadranten ab.';
    tk.innerHTML = t;
  }

  App.anim('lab', dt => {
    const simDt = (App.reduced ? 0.05 : dt) / 4, h = 5e-5;
    const n = Math.max(1, Math.round(simDt / h));
    for (let j = 0; j < n; j++) step(h);
    simT += n * h;
    if (simT - lastRec > 0.004) { hist.push([simT, rpm(S.w), S.i, S.Vd]); lastRec = simT; while (hist.length && hist[0][0] < simT - 1.5) hist.shift(); }
    trail.push([k * S.i, rpm(S.w)]); if (trail.length > 160) trail.shift();
    phase = (phase + dt / 1.4) % 1;
    drawSch(phase < st.d ? '+' : '-');
    scope.redraw(); nm.redraw(); tr.redraw();
    if (++tick % 6 === 0) readout();
  });
  preset('start'); setPre('start');
  readout();
});
