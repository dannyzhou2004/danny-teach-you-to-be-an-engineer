/* ch5: load characteristics, operating points, stability, gear ratio */
App.def('ch5', root => {
  M3D.mount(document.getElementById('m3-ch5'), 'mech');
  const C = U.C;
  let mot = 'asm', load = 'const', sel = 0, traj = null, play = 0;
  const ns = 1500, sK = 0.15;
  U.chips(document.getElementById('k5m'), [{ k: 'asm', label: 'Asynchronmaschine (Kloss-Kennlinie)' }, { k: 'dc', label: 'fremderregter Gleichstrommotor' }], k => { mot = k; reset(); }, 'asm');
  U.chips(document.getElementById('k5l'), [{ k: 'const', label: 'konstantes Drehmoment (Reibung, Förderband)' }, { k: 'fan', label: 'Lüfter und Pumpen M ∝ n²' }, { k: 'pow', label: 'konstante Leistung (Wickler)' }], k => { load = k; reset(); }, 'const');
  const sa = U.controls(document.getElementById('c5a'), 'c5a', [
    { k: 'ML', label: 'Lastgröße', min: 0, max: 120, step: 1, v: 60, fmt: v => v + ' N·m' },
    { k: 'u', label: 'Motorspannung U/U<sub>N</sub>', min: 0.3, max: 1, step: 0.01, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' }
  ], () => reset());
  const MM = n => {
    if (mot === 'dc') { const w = n * 2 * Math.PI / 60; return 1.4 * (220 * sa.u - 1.4 * w) / 1.0; }
    const s = (ns - n) / ns; if (Math.abs(s) < 1e-6) return 0;
    return 2 * 120 * sa.u * sa.u / (s / sK + sK / s);
  };
  const ML = n => load === 'const' ? sa.ML : load === 'fan' ? sa.ML * (n / ns) ** 2 : sa.ML * 750 / Math.max(n, 150);
  const g = n => MM(n) - ML(n);
  function cross() {
    const out = []; let prev = g(1);
    for (let n = 2; n < 1700; n += 1) { const v = g(n); if ((v > 0) !== (prev > 0)) { const nn = U.bisect(g, n - 1, n, 40); const d = (g(nn + 0.5) - g(nn - 0.5)); out.push({ n: nn, M: ML(nn), st: d < 0 }); } prev = v; }
    return out;
  }
  let X = [];
  function reset() { X = cross(); if (sel >= X.length) sel = 0; traj = null; buttons(); pa.redraw(); pb.redraw(); info(); }
  function buttons() {
    const el = document.getElementById('b5');
    el.innerHTML = X.map((x, j) => `<button type="button" data-s="${j}" aria-pressed="${j === sel}">Schnittpunkt ${j + 1}: ${x.n.toFixed(0)} r/min (${x.st ? 'stabil' : 'instabil'})</button>`).join('') +
      (X.length ? `<button type="button" data-p="1">Störe um +80 r/min</button><button type="button" data-p="-1">Störe um −80 r/min</button>` : '');
  }
  document.getElementById('b5').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s != null) { sel = +b.dataset.s; traj = null; buttons(); pa.redraw(); pb.redraw(); info(); return; }
    perturb(+b.dataset.p);
  });
  function perturb(sg) {
    const J = 0.3, k = 60 / (2 * Math.PI) / J, dt = 0.001;
    let n = X[sel].n + 80 * sg; const tr = [[0, n]];
    let stalled = false;
    for (let t = dt; t <= 3; t += dt) {
      n += k * g(n) * dt;
      if (n <= 0) { n = 0; if (g(0.01) <= 0) stalled = true; }
      if (n > 1800) n = 1800;
      if (Math.round(t / dt) % 10 === 0) tr.push([t, n]);
    }
    traj = { tr, stalled }; play = 0; info();
  }
  const pa = U.canvas(document.getElementById('p5a'), w => Math.max(280, Math.min(380, w * 0.75)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 160], yr: [0, 1700], xlabel: 'M / N·m', ylabel: 'n / (r/min)' });
    const pm = [], pl = [];
    for (let n = 0; n <= 1700; n += 4) { pm.push([MM(n), n]); pl.push([ML(n), n]); }
    F.clip(); U.path(ctx, F, pm, C.red, 2.6); U.path(ctx, F, pl, C.ink, 2.6);
    X.forEach((x, j) => {
      ctx.save(); ctx.beginPath(); ctx.arc(F.X(x.M), F.Y(x.n), j === sel ? 8 : 6, 0, 7);
      if (x.st) { ctx.fillStyle = C.blue; ctx.fill(); } else { ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.blue; ctx.stroke(); }
      ctx.restore();
      U.text(ctx, String(j + 1), F.X(x.M) + 12, F.Y(x.n) - 10, C.blue, 'left', 13, 800);
    });
    if (traj) { const k = Math.min(traj.tr.length - 1, Math.floor(play * traj.tr.length)); const n = traj.tr[k][1]; U.dot(ctx, F, Math.max(0, Math.min(160, MM(n))), n, C.gold, 7); }
    F.unclip();
    U.text(ctx, 'Motor', F.X(Math.min(150, MM(300))) - 6, F.Y(300), C.red, 'right', 13, 700);
  });
  const pb = U.canvas(document.getElementById('p5b'), w => Math.max(240, Math.min(300, w * 0.7)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 3], yr: [0, 1700], xlabel: 't / s', ylabel: 'n / (r/min)' });
    F.clip(); X.forEach(x => U.hline(ctx, F, x.n, x.st ? C.blue : C.mut, [5, 4], 1.4));
    if (traj) { const k = Math.min(traj.tr.length, Math.ceil(play * traj.tr.length)); U.path(ctx, F, traj.tr.slice(0, Math.max(2, k)), C.gold, 2.6); }
    F.unclip();
    if (!traj) U.text(ctx, 'Klicke auf „Stören“, um zu beginnen', box.x + box.w / 2, box.y + box.h / 2, C.mut, 'center', 14);
  });
  function info() {
    const x = X[sel];
    let msg = '—';
    if (traj) { const nE = traj.tr[traj.tr.length - 1][1]; msg = traj.stalled ? 'Stillstand (blockiert)' : Math.abs(nE - x.n) < 15 ? 'zurück zum ursprünglichen Schnittpunkt' : 'läuft auf ' + nE.toFixed(0) + ' r/min'; }
    U.stats(document.getElementById('r5a'), X.length ? [
      { v: X.length + ' Punkte', l: 'Anzahl der Schnittpunkte' },
      { v: x.n.toFixed(0) + ' r/min', l: 'Drehzahl am gewählten Schnittpunkt' },
      { v: x.M.toFixed(1) + ' N·m', l: 'Drehmoment am gewählten Schnittpunkt' },
      { v: x.st ? 'stabil' : 'instabil', l: 'dM_M/dn < dM_L/dn ?'.replace(/_/g, ''), cls: x.st ? 'ok' : 'hot' },
      { v: msg, l: 'Ergebnis nach der Störung', cls: traj ? (msg.startsWith('zurück') ? 'ok' : 'hot') : '' }
    ] : [{ v: 'Kein Schnittpunkt', l: g(10) < 0 ? 'Das Motormoment bleibt immer kleiner als die Last: Der Antrieb schafft es nicht' : 'Das Motormoment bleibt immer größer als die Last', cls: 'hot' }]);
  }
  App.anim('ch5', dt => { if (traj && play < 1) { play = Math.min(1, play + dt / 3); pa.redraw(); pb.redraw(); if (play >= 1) info(); } });
  reset();

  /* ---- gear ---- */
  const sb = U.controls(document.getElementById('c5b'), 'c5b', [
    { k: 'i', label: 'Übersetzung i', min: 1, max: 40, log: true, v: 4, fmt: v => v.toFixed(1) },
    { k: 'JL', label: 'Lastträgheitsmoment J<sub>L</sub>', min: 0.05, max: 5, log: true, v: 1, fmt: v => v.toFixed(2) + ' kg·m²' },
    { k: 'ML', label: 'Lastmoment M<sub>L</sub>', min: 0, max: 200, step: 5, v: 0, fmt: v => v + ' N·m' }
  ], () => pc.redraw());
  const JM = 0.01, MMax = 20, eta = 0.95;
  const eps = i => (MMax - sb.ML / (i * eta)) / (JM + sb.JL / (i * i)) / i;
  const pc = U.canvas(document.getElementById('p5c'), w => Math.max(220, Math.min(280, w * 0.3)), o => {
    const ctx = o.ctx, box = { x: 56, y: 14, w: o.w - 68, h: o.h - 40 };
    let best = 1, bv = -1e9; const p = [];
    for (let e = 0; e <= Math.log10(40) + 1e-9; e += 0.005) { const i = Math.pow(10, e), v = eps(i); p.push([i, v]); if (v > bv) { bv = v; best = i; } }
    const ym = U.nice(Math.max(bv, 1) * 1.15);
    const F = U.frame(ctx, box, { xr: [1, 40], yr: [Math.min(0, -ym * 0.1), ym], xlog: true, xticks: [1, 2, 5, 10, 20, 40], fx: v => String(v), xlabel: 'i', ylabel: 'ε_L / (rad/s²)'.replace('_L', 'L'), axes0: true });
    F.clip(); U.path(ctx, F, p, C.blue, 2.6); U.vline(ctx, F, best, C.mut, [4, 4]); F.unclip();
    U.dot(ctx, F, sb.i, eps(sb.i), C.red, 7); U.dot(ctx, F, best, bv, C.blue, 5);
    U.text(ctx, 'Optimales i ≈ ' + best.toFixed(1), F.X(best) + 6, box.y + 12, C.blue, 'left', 13, 700);
    const v = eps(sb.i);
    U.stats(document.getElementById('r5b'), [
      { v: (sb.JL / sb.i ** 2).toFixed(3) + ' kg·m²', l: 'Umgerechnetes Lastträgheitsmoment JL/i²' },
      { v: (sb.ML / (sb.i * eta)).toFixed(1) + ' N·m', l: 'Umgerechnetes Lastmoment ML/(iη)' },
      { v: v > 0 ? v.toFixed(1) : 'schafft es nicht', l: 'Winkelbeschleunigung der Last rad/s²', cls: v > 0 ? 'ok' : 'hot' },
      { v: best.toFixed(1), l: 'Beste Übersetzung (numerisch)' },
      { v: Math.sqrt(sb.JL / JM).toFixed(1), l: 'Trägheitsanpassung √(JL/JM)' }
    ]);
  });

  U.quiz(document.getElementById('q5'), [
    { q: 'Was passiert mit dem Motor, wenn sein Drehmoment genau dem Lastmoment entspricht?', o: ['Er steht', 'Er behält die aktuelle Drehzahl bei', 'Er wird langsam langsamer', 'Er wird immer schneller'], a: 1, why: 'J·dω/dt = 0, die Drehzahl bleibt gleich. Der Motor kann stehen oder auch mit hoher Drehzahl laufen – je nachdem, welche Drehzahl gerade anliegt.' },
    { q: 'Ein Kran lässt eine Last mit konstanter Drehzahl ab. In welchem Zustand arbeitet der Motor?', o: ['Motorischer Betrieb, Quadrant I', 'Bremsbetrieb: Drehmoment und Drehzahl sind gegengerichtet', 'Leerlauf, keine Kraft', 'Das Motormoment ist null'], a: 1, why: 'Die potenzielle Last zieht den Motor rückwärts, das Motormoment wirkt weiterhin in Richtung „Heben“ und damit entgegen der Drehzahl: Bremsbetrieb (Quadrant IV), die Energie fließt von der Last in den Motor zurück.' },
    { q: 'Wie lautet die Bedingung für statische Stabilität eines Arbeitspunkts?', o: ['dM_M/dn < dM_L/dn', 'dM_M/dn > dM_L/dn', 'M_M > M_L', 'Die Motorkennlinie ist eine Gerade'], a: 0, why: 'Steigt die Drehzahl, muss das Motormoment stärker abfallen (oder schwächer ansteigen) als das Lastmoment; erst dann zieht das überschüssige Bremsmoment die Drehzahl zurück.' }
  ]);
});
