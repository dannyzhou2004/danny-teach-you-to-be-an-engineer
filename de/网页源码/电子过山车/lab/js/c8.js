/* 第 8 章：文氏桥起振、滞回比较器 */
App.def('ch8', function () {
  const $ = id => document.getElementById(id), C = U.C, SC = U.SC;
  let dio = true;
  const s = U.controls($('c8a'), 'w8', [
    { k: 'A', label: 'A = 1 + R_f/R_1', min: 2.8, max: 4, step: 0.01, v: 3.1, fmt: v => v.toFixed(2) },
  ], () => p.redraw());
  const lab = document.createElement('label'); lab.className = 'chk'; lab.innerHTML = '<input type="checkbox" id="w8d" checked> Dioden-Amplitudenregelung (bei großer Amplitude wird das wirksame R_f kleiner, A sinkt auf 2,6)';
  $('c8a').after(lab); $('w8d').addEventListener('change', e => { dio = e.target.checked; p.redraw(); });
  const R = 10e3, Cc = 10e-9, f0 = 1 / (2 * Math.PI * R * Cc), Tend = 0.03;
  const p = U.canvas($('p8a'), 260, o => {
    const { ctx } = o; U.screen(ctx, o);
    const A = s.A, Alo = 2.6, Vk = 1.0;
    const g = v => dio && A > Alo ? Math.max(-13, Math.min(13, Alo * v + (A - Alo) * Vk * Math.tanh(v / Vk))) : Math.max(-13, Math.min(13, A * v));
    const dt = 1 / (f0 * 400), n = Math.ceil(Tend / dt);
    let vs = 0, vp = 1e-3; const out = []; const every = Math.max(1, Math.floor(n / 3000));
    const der = (vs, vp) => { const uo = g(vp), i = (uo - vs - vp) / R; return [i / Cc, (i - vp / R) / Cc]; };
    for (let i = 0; i < n; i++) {
      const k1 = der(vs, vp), k2 = der(vs + dt / 2 * k1[0], vp + dt / 2 * k1[1]), k3 = der(vs + dt / 2 * k2[0], vp + dt / 2 * k2[1]), k4 = der(vs + dt * k3[0], vp + dt * k3[1]);
      vs += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); vp += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      if (i % every === 0) out.push(g(vp));
    }
    const box = { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }; U.scopeFrame(ctx, box, 10, 8);
    const dv = box.h / 8, cy = box.y + box.h / 2, d = U.divStep(Math.max(0.05, ...out.map(Math.abs)), 3.6);
    ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
    ctx.strokeStyle = SC.y2; ctx.lineWidth = 1; ctx.beginPath(); out.forEach((v, i) => { const x = box.x + box.w * i / (out.length - 1), y = cy - v / d * dv; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.restore();
    U.text(ctx, U.eng(d, 'V') + '/div', box.x + 6, box.y + 12, SC.txt, 'left', 12);
    const tail = out.slice(-Math.floor(out.length / 10)), amp = Math.max(...tail.map(Math.abs));
    let st, cls;
    if (A < 3 - 1e-9) { st = '|AF| < 1: schwingt nicht an'; cls = 'mid'; }
    else if (amp < 0.5) { st = 'Schwingt an (noch klein)'; cls = 'mid'; }
    else if (amp > 12.9) { st = 'Abgeschnitten: von den Versorgungsschienen begrenzt'; cls = 'bad'; }
    else { st = 'Stabile Schwingung'; cls = ''; }
    U.stats($('r8a'), [
      { v: U.eng(f0, 'Hz'), l: 'f_0 = 1/(2πRC), R = 10 kΩ, C = 10 nF' },
      { v: (A / 3).toFixed(3), l: 'Kleinsignal |AF| = A/3' },
      { v: ((A - 3) * Math.PI * f0).toFixed(0) + ' /s', l: 'Wachstumsrate der Einhüllenden σ = (A−3)ω_0/2' },
      { v: U.eng(amp, 'V'), l: 'Amplitude der letzten 3 ms' },
      { v: `<span class="badge ${cls}">${st}</span>`, l: dio ? 'mit Amplitudenregelung' : 'ohne Amplitudenregelung' }
    ]);
  });

  /* ---- Schmitt ---- */
  const q = U.controls($('c8b'), 'h8', [
    { k: 'H', label: 'Hysterese ΔU_T', min: 0, max: 2, step: 0.01, v: 0, fmt: v => v.toFixed(2) + ' V' },
    { k: 'n', label: 'Rausch-Spitzenwert', min: 0, max: 0.6, step: 0.01, v: 0.25, fmt: v => v.toFixed(2) + ' V' }
  ], () => { pa.redraw(); pb.redraw(); });
  const N = 1500;
  function sig() {
    let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 * 2 - 1; };
    const u = [], y = []; let out = 6, flips = 0, lp = 0;
    for (let i = 0; i < N; i++) { lp = 0.6 * lp + 0.4 * rnd(); const v = 3 * Math.sin(2 * Math.PI * i / N) + q.n * lp * 1.6; u.push(v); }
    const hi = q.H / 2, lo = -q.H / 2;
    for (let i = 0; i < N; i++) { const v = u[i]; const no = out > 0 ? (v > hi ? -6 : 6) : (v < lo ? 6 : -6); if (i && no !== out) flips++; out = no; y.push(out); }
    return { u, y, flips, hi, lo };
  }
  const pa = U.canvas($('p8b'), 260, o => {
    const { ctx } = o, r = sig();
    const box = { x: 40, y: 10, w: o.w - 50, h: o.h - 36 };
    const F = U.frame(ctx, box, { xr: [0, N], yr: [-7, 7], noxlab: true, yticks: [-6, -3, 0, 3, 6], xlabel: 'Eine Periode' });
    F.clip();
    U.path(ctx, F, [[0, r.hi], [N, r.hi]], C.claret, 1.4, [6, 4]); U.path(ctx, F, [[0, r.lo], [N, r.lo]], C.claret, 1.4, [6, 4]);
    U.path(ctx, F, r.u.map((v, i) => [i, v]), C.gold, 1.4);
    U.path(ctx, F, r.y.map((v, i) => [i, v]), C.teal, 2.4);
    F.unclip();
    U.stats($('r8b'), [
      { v: String(r.flips), l: 'Kippvorgänge in einer Periode (ideal: 2)', cls: r.flips > 2 ? 'hot' : 'ok' },
      { v: `+${r.hi.toFixed(2)} / ${r.lo.toFixed(2)} V`, l: 'Schwellen U_T+ / U_T−' },
      { v: q.H > 2 * q.n ? 'ausreichend' : 'nicht ausreichend', l: 'Ist die Hysterese größer als der Rausch-Spitze-Spitze-Wert?', cls: q.H > 2 * q.n ? 'ok' : 'hot' }
    ]);
  });
  const pb = U.canvas($('p8c'), 260, o => {
    const { ctx } = o, hi = q.H / 2, lo = -q.H / 2;
    const box = { x: 40, y: 10, w: o.w - 50, h: o.h - 36 };
    const F = U.frame(ctx, box, { xr: [-4, 4], yr: [-8, 8], xlabel: 'u_I / V', ylabel: 'u_O / V', yticks: [-6, 0, 6] });
    U.path(ctx, F, [[-4, 6], [hi, 6], [hi, -6], [4, -6]], C.teal, 2.6);
    U.path(ctx, F, [[4, -6], [lo, -6], [lo, 6], [-4, 6]], C.claret, 2.6, [8, 5]);
    U.text(ctx, 'Türkis: wenn u_I steigt', box.x + box.w - 4, box.y + 14, C.teal, 'right', 12, 600);
    U.text(ctx, 'Rot gestrichelt: wenn u_I fällt', box.x + box.w - 4, box.y + 32, C.claret, 'right', 12, 600);
  });
});
