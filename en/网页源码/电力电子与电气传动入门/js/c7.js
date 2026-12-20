/* ch7: cascade control of DC drive — BO current loop, SO speed loop */
App.def('ch7', root => {
  M3D.mount(document.getElementById('m3-ch7'), 'ctl');
  const C = U.C, R = 1, L = 0.01, k = 1.4, J = 0.05, Ts = 0.002, Imax = 30, Umax = 240;
  const TA = L / R, KpI = L / (2 * Ts), Te = 2 * Ts, KpN = J / (2 * k * Te), TnN = 4 * Te;
  const rpm = w => w * 60 / (2 * Math.PI), rad = n => n * 2 * Math.PI / 60;
  let pf = false, pOnly = false;
  const sa = U.controls(document.getElementById('c7a'), 'c7a', [
    { k: 'kp', label: 'Speed-loop K<sub>p</sub> multiplier', min: 0.2, max: 5, log: true, v: 1, fmt: v => '×' + v.toFixed(2) },
    { k: 'tn', label: 'Speed-loop T<sub>n</sub> multiplier', min: 0.25, max: 4, log: true, v: 1, fmt: v => '×' + v.toFixed(2) },
    { k: 'dn', label: 'Speed step Δn', min: 10, max: 600, step: 10, v: 50, fmt: v => v + ' r/min' },
    { k: 'ml', label: 'Sudden load application', min: 0, max: 30, step: 1, v: 10, fmt: v => v + ' N·m' }
  ], () => run());
  const row = document.getElementById('c7ak'); row.innerHTML = '<span id="c7k1"></span><span id="c7k2"></span>'; row.style.display = 'flex'; row.style.gap = '4px 24px'; row.style.flexWrap = 'wrap';
  const ck1 = U.check(document.getElementById('c7k1'), 'Setpoint filter 1/(1 + sT<sub>n</sub>)', false, v => { pf = v; run(); });
  const ck2 = U.check(document.getElementById('c7k2'), 'P only (no integral action)', false, v => { pOnly = v; run(); });
  U.chips(document.getElementById('k7a'), [{ k: 'so', label: 'Tuned for BO / SO' }, { k: 'sof', label: 'SO + setpoint filter' }, { k: 'hi', label: 'K_p too large (×3)'.replace('K_p', 'Kp') }, { k: 'fast', label: 'Integral too fast (T_n ×0.3)'.replace('T_n', 'Tn') }, { k: 'p', label: 'P only' }, { k: 'big', label: 'Large step: hits the current limit' }], key => {
    const P = { so: [1, 1, 0, 0, 50], sof: [1, 1, 1, 0, 50], hi: [3, 1, 0, 0, 50], fast: [1, 0.3, 0, 0, 50], p: [1, 1, 0, 1, 50], big: [1, 1, 1, 0, 600] }[key];
    pf = !!P[2]; pOnly = !!P[3]; ck1.checked = pf; ck2.checked = pOnly;
    sa.set({ kp: P[0], tn: P[1], dn: P[4] });
  }, 'so');

  let res;
  function sim() {
    const dt = 2e-5, T = 0.3, Kp = KpN * sa.kp, Tn = TnN * sa.tn, wref = rad(sa.dn);
    let w = 0, i = 0, u = 0, xi = 0, xn = 0, rf = 0;
    const out = [];
    for (let n = 0, t = 0; t <= T; n++, t = n * dt) {
      const r = t >= 0.01 ? wref : 0;
      rf += pf ? (r - rf) / Tn * dt : 0; const rr = pf ? rf : r;
      const en = rr - w;
      let iref = Kp * (en + (pOnly ? 0 : xn));
      const satN = Math.abs(iref) > Imax; iref = Math.max(-Imax, Math.min(Imax, iref));
      if (!pOnly && !(satN && Math.sign(en) === Math.sign(iref))) xn += en / Tn * dt;
      const ei = iref - i;
      let uc = KpI * (ei + xi);
      const satI = Math.abs(uc) > Umax; uc = Math.max(-Umax, Math.min(Umax, uc));
      if (!(satI && Math.sign(ei) === Math.sign(uc))) xi += ei / TA * dt;
      u += (uc - u) / Ts * dt;
      const ML = t >= 0.15 ? sa.ml : 0;
      i += (u - R * i - k * w) / L * dt;
      w += (k * i - ML) / J * dt;
      if (n % 25 === 0) out.push([t * 1000, rpm(w), i, rpm(rr), iref]);
    }
    return out;
  }
  function run() {
    res = sim(); pa.redraw();
    const ref = sa.dn;
    const pre = res.filter(p => p[0] < 150 && p[0] > 10), post = res.filter(p => p[0] >= 150);
    const mx = Math.max(...pre.map(p => p[1]));
    const t10 = pre.find(p => p[1] >= 0.1 * ref), t90 = pre.find(p => p[1] >= 0.9 * ref);
    const mn = Math.min(...post.map(p => p[1])), end = res[res.length - 1][1];
    const ipk = Math.max(...res.map(p => Math.abs(p[2])));
    U.stats(document.getElementById('r7a'), [
      { v: ((mx - ref) / ref * 100).toFixed(1) + ' %', l: 'Setpoint-step overshoot', cls: (mx - ref) / ref > 0.2 ? 'hot' : 'ok' },
      { v: t10 && t90 ? (t90[0] - t10[0]).toFixed(1) + ' ms' : '—', l: 'Rise time 10% → 90%' },
      { v: Math.max(0, ref - mn).toFixed(1) + ' r/min', l: 'Speed drop after sudden load application' },
      { v: U.f(ref - end, 1) + ' r/min', l: 'Final steady-state error', cls: Math.abs(ref - end) > 1 ? 'hot' : 'ok' },
      { v: ipk.toFixed(1) + ' A', l: 'Peak current', cls: ipk >= Imax - 0.1 ? 'hot' : '' }
    ]);
  }
  const pa = U.canvas(document.getElementById('p7a'), w => Math.max(340, Math.min(440, w * 0.45)), o => {
    if (!res) return;
    const ctx = o.ctx, H = (o.h - 24) / 2;
    const ny = U.nice(sa.dn * 1.6);
    let F = U.frame(ctx, { x: 56, y: 8, w: o.w - 68, h: H - 16 }, { xr: [0, 300], yr: [Math.min(0, -0.1 * ny), ny], noxlab: true, ylabel: 'n / (r/min)', axes0: true });
    F.clip(); U.path(ctx, F, res.map(p => [p[0], p[3]]), C.ink, 1.6, [6, 4]); U.path(ctx, F, res.map(p => [p[0], p[1]]), C.blue, 2.6); U.vline(ctx, F, 150, C.mut, [2, 4], 1); F.unclip();
    U.text(ctx, 'Sudden load application', F.X(152), F.box.y + 12, C.mut, 'left', 12);
    F = U.frame(ctx, { x: 56, y: 8 + H, w: o.w - 68, h: H - 16 }, { xr: [0, 300], yr: [-36, 36], yticks: [-30, 0, 30], xlabel: 't / ms', ylabel: 'iA / A', axes0: true });
    F.clip(); U.hline(ctx, F, 30, C.line, [3, 4], 1); U.hline(ctx, F, -30, C.line, [3, 4], 1); U.path(ctx, F, res.map(p => [p[0], p[4]]), C.gold, 1.4, [4, 4]); U.path(ctx, F, res.map(p => [p[0], p[2]]), C.red, 2.4); F.unclip();
    U.text(ctx, 'Red: actual current; dashed gold: current reference', F.box.x + F.box.w - 4, F.box.y + 10, C.mut, 'right', 12);
  });
  run();

  /* ---- current loop alone ---- */
  const sb = U.controls(document.getElementById('c7b'), 'c7b', [
    { k: 'kp', label: 'Current-loop K<sub>p</sub> multiplier', min: 0.25, max: 4, log: true, v: 1, fmt: v => '×' + v.toFixed(2) + ' (' + (KpI * v).toFixed(2) + ' V/A)' }
  ], () => pb.redraw());
  const pb = U.canvas(document.getElementById('p7b'), w => Math.max(220, Math.min(280, w * 0.3)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const dt = 1e-5, Kp = KpI * sb.kp; let i = 0, u = 0, xi = 0; const p = [], q = [];
    for (let n = 0, t = 0; t <= 0.04; n++, t = n * dt) {
      const e = 10 - i; let uc = Kp * (e + xi); uc = Math.max(-Umax, Math.min(Umax, uc)); xi += e / TA * dt;
      u += (uc - u) / Ts * dt; i += (u - R * i) / L * dt;
      if (n % 20 === 0) { p.push([t * 1000, i]); q.push([t * 1000, 10 * (1 - Math.exp(-t / (2 * Ts)))]); }
    }
    const F = U.frame(ctx, box, { xr: [0, 40], yr: [0, 16], xlabel: 't / ms', ylabel: 'i / A' });
    F.clip(); U.hline(ctx, F, 10, C.mut, [3, 4], 1); U.path(ctx, F, q, C.ink, 1.6, [6, 4]); U.path(ctx, F, p, C.red, 2.6); F.unclip();
    const mx = Math.max(...p.map(x => x[1])); const t63 = p.find(x => x[1] >= 6.32);
    U.stats(document.getElementById('r7b'), [
      { v: ((mx - 10) / 10 * 100).toFixed(1) + ' %', l: 'Overshoot (BO theory: about 4.3%)', cls: mx > 11 ? 'hot' : 'ok' },
      { v: t63 ? t63[0].toFixed(1) + ' ms' : '—', l: 'Time to reach 63% (first-order approximation 2Tσ = 4 ms)' },
      { v: TA * 1000 + ' ms', l: 'Integral time Tn = TA' }
    ]);
  });

  U.quiz(document.getElementById('q7'), [
    { q: 'In cascade control, which loop should be faster?', o: ['Outer loop (speed loop)', 'Inner loop (current loop)', 'Same speed is best', 'Doesn’t matter'], a: 1, why: 'The inner loop must be significantly faster than the outer loop so that the outer loop can treat it as an ideal torque source; only then do the approximations in the tuning formulas hold.' },
    { q: 'For a current loop tuned by the modulus optimum (BO, typical type-I system KT = 0.5), what is the approximate step-response overshoot?', o: ['0%', 'About 4.3%', 'About 16%', 'About 43%'], a: 1, why: 'BO corresponds to a second-order system with damping ratio 0.707 and overshoot e^(−π) ≈ 4.3%. 43% is the overshoot of SO without a setpoint filter.' },
    { q: 'What happens after a sudden load is applied if the speed loop uses only a P controller?', o: ['Speed fully recovers', 'A steady-state speed error remains', 'The motor stops', 'The current becomes zero'], a: 1, why: 'The load needs a continuous current, and a P controller can only supply it when the error is nonzero, so speed settles slightly below the setpoint. An integral term can eliminate this error.' }
  ]);
});
