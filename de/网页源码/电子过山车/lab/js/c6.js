/* 第 6 章：环路增益、相位裕度、阶跃响应 */
App.def('ch6', function () {
  const $ = id => document.getElementById(id), C = U.C;
  let comp = false;
  const s = U.controls($('c6a'), 'f6', [{ k: 'G', label: 'Geschlossene Verstärkung 1/F', min: 1, max: 10000, log: true, v: 3000, fmt: v => v.toFixed(v < 10 ? 1 : 0) }], draw);
  const w = document.createElement('label'); w.className = 'chk'; w.innerHTML = '<input type="checkbox" id="f6c"> Dominantpol-Kompensation: f_1 von 100 kHz auf 10 Hz drücken';
  $('c6a').after(w); $('f6c').addEventListener('change', e => { comp = e.target.checked; draw(); });
  const A0 = 1e4, f2 = 1e5, f3 = 1e5;
  const f1 = () => comp ? 10 : 1e5;
  const A = f => { const m = A0 / (Math.hypot(1, f / f1()) * Math.hypot(1, f / f2) * Math.hypot(1, f / f3)); const ph = -(Math.atan(f / f1()) + Math.atan(f / f2) + Math.atan(f / f3)) * 180 / Math.PI; return { m, ph }; };
  function margins() {
    const F = 1 / s.G;
    let fc = null; if (A(1).m * F > 1) fc = Math.pow(10, U.bisect(e => A(Math.pow(10, e)).m * F - 1, 0, 9));
    const f180 = Math.pow(10, U.bisect(e => A(Math.pow(10, e)).ph + 180, 0, 9));
    const pm = fc ? 180 + A(fc).ph : 180, gm = -20 * Math.log10(A(f180).m * F);
    return { F, fc, f180, pm, gm };
  }
  const fr = [10, 1e7];
  const bode = U.canvas($('p6a'), 320, o => {
    const { ctx } = o, r = margins();
    const b1 = { x: 44, y: 10, w: o.w - 54, h: o.h * 0.56 - 20 }, b2 = { x: 44, y: o.h * 0.56 + 10, w: o.w - 54, h: o.h * 0.44 - 36 };
    const F = U.frame(ctx, b1, { xr: fr, yr: [-20, 90], xlog: true, noxlab: true, yticks: [-20, 0, 20, 40, 60, 80], ylabel: 'dB' });
    F.clip();
    const pts = [], php = []; for (let e = 1; e <= 7; e += 0.01) { const f = Math.pow(10, e), a = A(f); pts.push([f, 20 * Math.log10(a.m)]); php.push([f, a.ph]); }
    U.path(ctx, F, pts, C.claret, 2.5);
    U.path(ctx, F, [[fr[0], 20 * Math.log10(s.G)], [fr[1], 20 * Math.log10(s.G)]], C.ink, 2);
    if (r.fc) { U.path(ctx, F, [[r.fc, -20], [r.fc, 90]], C.teal, 1.2, [4, 4]); U.dot(ctx, F, r.fc, 20 * Math.log10(s.G), C.teal, 6); }
    U.path(ctx, F, [[r.f180, -20], [r.f180, 90]], C.gold, 1.2, [4, 4]);
    F.unclip();
    U.text(ctx, '1/F', b1.x + b1.w - 4, F.Y(20 * Math.log10(s.G)) - 10, C.ink, 'right', 12, 600);
    const P = U.frame(ctx, b2, { xr: fr, yr: [-270, 0], xlog: true, yticks: [-270, -180, -90, 0], xlabel: 'f / Hz', fx: v => U.eng(v, '').replace(' ', '') });
    P.clip();
    U.path(ctx, P, [[fr[0], -180], [fr[1], -180]], C.mut, 1.2, [6, 4]);
    U.path(ctx, P, php, C.claret, 2.5);
    if (r.fc) { U.path(ctx, P, [[r.fc, -270], [r.fc, 0]], C.teal, 1.2, [4, 4]); U.dot(ctx, P, r.fc, A(r.fc).ph, C.teal, 6); }
    P.unclip();
  });
  const step = U.canvas($('p6b'), 320, o => {
    const { ctx } = o, r = margins();
    const t1 = 1 / (2 * Math.PI * f1()), t2 = 1 / (2 * Math.PI * f2), t3 = 1 / (2 * Math.PI * f3);
    const fx = r.fc || f1() * (1 + A0 * r.F); const tEnd = Math.min(0.05, Math.max(30e-6, 12 / (2 * Math.PI * Math.min(fx, f2))));
    const dt = Math.min(t2, t3) / 40, n = Math.min(400000, Math.ceil(tEnd / dt)), h = tEnd / n;
    let x1 = 0, x2 = 0, y = 0; const u = 1e-3, pts = [], every = Math.max(1, Math.floor(n / 800));
    const cl = v => Math.max(-12, Math.min(12, v));
    for (let i = 0; i <= n; i++) {
      if (i % every === 0) pts.push([i * h * 1e6, y / (u * s.G)]);
      const e = u - r.F * y;
      x1 = cl(x1 + h * (A0 * e - x1) / t1); x2 = cl(x2 + h * (x1 - x2) / t2); y = cl(y + h * (x2 - y) / t3);
    }
    const box = { x: 44, y: 10, w: o.w - 54, h: o.h - 36 };
    const F = U.frame(ctx, box, { xr: [0, tEnd * 1e6], yr: [-1, 3], xlabel: 't / µs', yticks: [-1, 0, 1, 2, 3] });
    F.clip(); U.path(ctx, F, [[0, 1], [tEnd * 1e6, 1]], C.mut, 1.2, [6, 4]); U.path(ctx, F, pts, C.teal, 2.2); F.unclip();
    const ys = pts.map(p => p[1]); const ov = (Math.max(...ys) - 1) * 100;
    const stable = r.pm > 0.5;
    let st, cls; if (!stable) { st = 'Selbsterregung'; cls = 'bad'; } else if (r.pm < 45) { st = 'Stabil, aber zu wenig Reserve'; cls = 'mid'; } else { st = 'Stabil'; cls = ''; }
    U.stats($('r6a'), [
      { v: r.fc ? U.eng(r.fc, 'Hz') : '—', l: 'Frequenz f_c, bei der die Schleifenverstärkung = 1 ist' },
      { v: U.eng(r.f180, 'Hz'), l: 'Frequenz der zusätzlichen Phasendrehung −180°' },
      { v: r.pm.toFixed(1) + '°', l: 'Phasenreserve (≥ 45° ist gut)', cls: r.pm < 45 ? 'hot' : 'ok' },
      { v: (r.gm > 0 ? '−' : '+') + Math.abs(r.gm).toFixed(1) + ' dB', l: 'Amplitudenreserve (≤ −10 dB ist gut)' },
      { v: stable ? Math.max(0, ov).toFixed(0) + '%' : '—', l: 'Überschwingen der Sprungantwort' },
      { v: (A0 / (1 + A0 * r.F)).toFixed(0), l: 'Tatsächliche geschlossene Verstärkung A_0/(1+A_0F)' },
      { v: `<span class="badge ${cls}">${st}</span>`, l: comp ? 'kompensiert' : 'unkompensiert' }
    ]);
  });
  function draw() { bode.redraw(); step.redraw(); }
});
