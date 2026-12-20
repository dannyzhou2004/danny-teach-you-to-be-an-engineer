/* 第 7 章：运算电路示波器、Sallen-Key 滤波器 */
App.def('ch7', function () {
  const $ = id => document.getElementById(id), C = U.C, SC = U.SC;
  const V = { A: 1, k: 3, D: 1, tau: 1e-3, f: 1000 };
  const sl = {
    A: { k: 'A', label: 'Eingangsamplitude', min: 0.01, max: 5, log: true, fmt: v => U.eng(v, 'V') },
    k: { k: 'k', label: 'R_f / R_1', min: 0.1, max: 20, log: true, fmt: v => v.toFixed(2) },
    D: { k: 'D', label: 'Zweiter Eingang (Gleichspannung)', min: -5, max: 5, step: 0.05, fmt: v => v.toFixed(2) + ' V' },
    tau: { k: 'tau', label: 'RC', min: 10e-6, max: 10e-3, log: true, fmt: v => U.eng(v, 's') },
    f: { k: 'f', label: 'Frequenz', min: 100, max: 10e3, log: true, fmt: v => U.eng(v, 'Hz') }
  };
  const circ = {
    inv: { n: 'Invertierender Verstärker', use: ['A', 'k'], wave: 'sin', out: (x, t, i) => -V.k * x, eq: () => `u_O = −(R_f/R_1)·u_I = −${V.k.toFixed(2)}·u_I` },
    non: { n: 'Nicht invertierender Verstärker', use: ['A', 'k'], wave: 'sin', out: x => (1 + V.k) * x, eq: () => `u_O = (1 + R_f/R_1)·u_I = ${(1 + V.k).toFixed(2)}·u_I` },
    sum: { n: 'Invertierender Summierer', use: ['A', 'k', 'D'], wave: 'sin', out: x => -V.k * (x + V.D), eq: () => `u_O = −(R_f/R)·(u_I1 + u_I2), u_I2 = ${V.D.toFixed(2)} V` },
    dif: { n: 'Subtrahierer', use: ['A', 'k', 'D'], wave: 'sin', out: x => V.k * (x - V.D), eq: () => `u_O = (R_f/R_1)·(u_I2 − u_I1), u_I1 = ${V.D.toFixed(2)} V` },
    int: { n: 'Integrator', use: ['A', 'tau', 'f'], wave: 'sq', eq: () => `u_O = −(1/RC)∫u_I dt, Dreieck Spitze-Spitze = A/(2·RC·f) = ${U.eng(V.A / (2 * V.tau * V.f), 'V')}` },
    der: { n: 'Differenzierer', use: ['A', 'tau', 'f'], wave: 'tri', eq: () => `u_O = −RC·du_I/dt, Rechteckamplitude = 4·A·RC·f = ${U.eng(4 * V.A * V.tau * V.f, 'V')}` }
  };
  let cur = 'inv';
  U.chips($('k7'), Object.keys(circ).map(k => ({ k, label: circ[k].n })), k => { cur = k; build(); }, 'inv');
  function build() {
    const c = circ[cur];
    const st = U.controls($('c7a'), 'o7', c.use.map(k => Object.assign({}, sl[k], { v: V[k] })), () => { c.use.forEach(k => V[k] = st[k]); draw(); });
    draw();
  }
  const N = 800, cl = v => Math.max(-11, Math.min(11, v));
  function sim() {
    const c = circ[cur], f = c.use.includes('f') ? V.f : 1000, T = 2 / f, xin = [], yo = [];
    for (let n = 0; n < N; n++) {
      const t = n / N * T, ph = (t * f) % 1;
      let x;
      if (c.wave === 'sin') x = V.A * Math.sin(2 * Math.PI * f * t);
      else if (c.wave === 'sq') x = ph < 0.5 ? V.A : -V.A;
      else x = V.A * (ph < 0.5 ? (4 * ph - 1) : (3 - 4 * ph));
      xin.push(x);
    }
    if (cur === 'int') { let y = 0; const raw = xin.map(x => (y -= x * (T / N) / V.tau)); const mid = (Math.max(...raw) + Math.min(...raw)) / 2; raw.forEach(v => yo.push(cl(v - mid))); }
    else if (cur === 'der') { xin.forEach((x, n) => { const ph = ((n / N * T) * f) % 1; yo.push(cl(-V.tau * (ph < 0.5 ? 4 * V.A * f : -4 * V.A * f))); }); }
    else xin.forEach(x => yo.push(cl(c.out(x))));
    return { xin, yo, T };
  }
  const scope = U.canvas($('p7a'), 280, o => {
    const { ctx } = o; U.screen(ctx, o);
    const r = sim(), box = { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }; U.scopeFrame(ctx, box, 10, 8);
    const a1 = Math.max(...r.xin.map(Math.abs)), a2 = Math.max(1e-6, ...r.yo.map(Math.abs));
    const d1 = U.divStep(a1, 1.6), d2 = U.divStep(a2, 2.4), dv = box.h / 8;
    const y1 = box.y + 2 * dv, y2 = box.y + 5.3 * dv;
    $('s7a').textContent = 'CH1 Eingang ' + U.eng(d1, 'V') + '/div'; $('s7b').textContent = 'CH2 Ausgang ' + U.eng(d2, 'V') + '/div'; $('s7c').textContent = U.eng(r.T / 10, 's') + '/div';
    ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
    const tr = (a, y0, d, c) => { ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.beginPath(); a.forEach((v, i) => { const x = box.x + box.w * i / (N - 1), y = y0 - v / d * dv; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); };
    tr(r.xin, y1, d1, SC.y1); tr(r.yo, y2, d2, SC.y2);
    ctx.restore();
    ctx.fillStyle = SC.y1; ctx.font = '600 12px ' + U.FONT; ctx.textBaseline = 'middle'; ctx.fillText('1▸', box.x + 2, y1); ctx.fillStyle = SC.y2; ctx.fillText('2▸', box.x + 2, y2);
    const clip = r.yo.some(v => Math.abs(v) >= 10.999);
    U.stats($('r7a'), [{ v: circ[cur].eq(), l: 'Ausgangsgleichung (virtueller Kurzschluss + virtueller Leerlauf)' }, { v: clip ? '<span class="badge bad">Ausgang gesättigt ±11 V</span>' : '<span class="badge">Linearer Bereich</span>', l: 'OPV-Zustand' }]);
  });
  function draw() { scope.redraw(); }
  build();

  /* ---- Sallen-Key ---- */
  let hp = false;
  const ps = { bes: 3 - 1 / 0.577, but: 3 - 1 / 0.7071, q1: 2, q2: 2.5, q5: 2.8 };
  const kset = U.chips($('k7b'), [{ k: 'bes', label: 'Bessel Q=0,577' }, { k: 'but', label: 'Butterworth Q=0,707' }, { k: 'q1', label: 'Q = 1' }, { k: 'q2', label: 'Q = 2' }, { k: 'q5', label: 'Q = 5' }, { k: 'hp', label: 'Tiefpass / Hochpass umschalten' }], k => {
    if (k === 'hp') { hp = !hp; kset(null); } else { f.set({ A: +ps[k].toFixed(3) }, true); }
    fp.redraw();
  }, 'but');
  const f = U.controls($('c7b'), 'sk', [
    { k: 'A', label: 'A_up = 1 + R_f/R_1', min: 1, max: 3.2, step: 0.001, v: +(3 - 1 / 0.7071).toFixed(3), fmt: v => v.toFixed(3) },
    { k: 'R', label: 'R (C = 10 nF)', min: 1e3, max: 100e3, log: true, v: 10e3, fmt: v => U.eng(v, 'Ω') }
  ], () => { kset(null); fp.redraw(); });
  const fp = U.canvas($('p7b'), 300, o => {
    const { ctx } = o, f0 = 1 / (2 * Math.PI * f.R * 10e-9), Q = 1 / (3 - f.A);
    const osc = f.A >= 3;
    const H = (fr, q, a) => { const x = fr / f0; const re = 1 - x * x, im = x / q; const num = hp ? a * x * x : a; return num / Math.hypot(re, im); };
    const box = { x: 44, y: 10, w: o.w - 54, h: o.h - 36 }, xr = [f0 / 100, f0 * 100];
    const F = U.frame(ctx, box, { xr, yr: [-60, 30], xlog: true, xlabel: 'f / Hz', yticks: [-60, -40, -20, 0, 20], fx: v => U.eng(v, '').replace(' ', ''), ylabel: '20lg|A_u| dB' });
    F.clip();
    const line = (q, a, c, w, dash) => { const p = []; for (let e = -2; e <= 2; e += 0.005) { const fr = f0 * Math.pow(10, e); p.push([fr, 20 * Math.log10(H(fr, q, a))]); } U.path(ctx, F, p, c, w, dash); };
    const one = []; for (let e = -2; e <= 2; e += 0.01) { const x = Math.pow(10, e); one.push([f0 * x, 20 * Math.log10(hp ? x / Math.hypot(1, x) : 1 / Math.hypot(1, x))]); }
    U.path(ctx, F, one, C.mut, 1.5, [3, 4]);
    line(0.7071, 1, C.line, 2);
    U.path(ctx, F, [[f0, -60], [f0, 30]], C.mut, 1, [6, 4]);
    if (!osc) line(Q, f.A, C.claret, 2.8);
    F.unclip();
    if (osc) U.text(ctx, 'A_up ≥ 3: Die Pole wandern in die rechte Halbebene, die Schaltung schwingt', box.x + box.w / 2, box.y + box.h / 2, C.claret, 'center', 16, 800);
    U.text(ctx, 'Gestrichelt: RC erster Ordnung; hell: Butterworth (A_up=1 als Referenz)', box.x + 8, box.y + box.h - 12, C.mut, 'left', 12);
    let pk = 0, pf = f0; if (!osc) for (let e = -2; e <= 2; e += 0.002) { const fr = f0 * Math.pow(10, e), v = H(fr, Q, f.A); if (v > pk) { pk = v; pf = fr; } }
    U.stats($('r7b'), [
      { v: U.eng(f0, 'Hz'), l: 'f_0 = 1/(2πRC)' },
      { v: osc ? '∞' : Q.toFixed(3), l: 'Q = 1/(3 − A_up)', cls: Q > 1 || osc ? 'hot' : '' },
      { v: (20 * Math.log10(f.A)).toFixed(1) + ' dB', l: 'Passbandverstärkung A_up' },
      { v: osc ? '—' : (20 * Math.log10(Q * f.A)).toFixed(1) + ' dB', l: 'Verstärkung bei f_0 = Q·A_up' },
      { v: osc ? '—' : (20 * Math.log10(pk / f.A)).toFixed(1) + ' dB', l: 'Spitze über dem Passband' },
      { v: hp ? 'Hochpass' : 'Tiefpass', l: 'Typ (−40 dB/Dekade)' }
    ]);
  });
});
