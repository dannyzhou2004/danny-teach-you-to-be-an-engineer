/* ch4: sine-triangle PWM, space vector modulation, dead time */
App.def('ch4', root => {
  M3D.mount(document.getElementById('m3-ch4'), 'iv');
  const C = U.C, Ud = 560;
  const MF = [9, 15, 21, 27, 33, 39, 45];
  const PC = () => [getComputedStyle(document.documentElement).colorScheme === 'dark' ? '#c98a4b' : '#8b5a2b', C.ink, '#8a8a8a'];

  /* ---- (a) SPWM ---- */
  const sa = U.controls(document.getElementById('c4a'), 'c4a', [
    { k: 'm', label: 'Modulationsgrad m', min: 0, max: 1.4, step: 0.01, v: 0.8, fmt: v => v.toFixed(2) },
    { k: 'mf', label: 'Trägerverhältnis m<sub>f</sub>', min: 0, max: 6, step: 1, v: 1, fmt: v => MF[v] + ' (' + MF[v] * 50 + ' Hz)' }
  ], () => { calc(); pa.redraw(); ps.redraw(); });
  const N = 7200;
  let res;
  function calc() {
    const m = sa.m, mf = MF[sa.mf];
    const car = new Float32Array(N), ua = new Float32Array(N), ub = new Float32Array(N), uc = new Float32Array(N), uab = new Float32Array(N), uaN = new Float32Array(N);
    for (let n = 0; n < N; n++) {
      const th = 2 * Math.PI * n / N, x = (n / N * mf) % 1;
      const c = x < 0.5 ? 4 * x - 1 : 3 - 4 * x; car[n] = c;
      const r = [0, 1, 2].map(k => m * Math.sin(th - k * 2 * Math.PI / 3));
      const s = r.map(v => v > c ? Ud / 2 : -Ud / 2);
      ua[n] = s[0]; ub[n] = s[1]; uc[n] = s[2]; uab[n] = s[0] - s[1]; uaN[n] = s[0] - (s[0] + s[1] + s[2]) / 3;
    }
    const R = 5, L = 0.02, h = 0.02 / N;
    let i = 0; const ia = new Float32Array(N);
    for (let p = 0; p < 6; p++) for (let n = 0; n < N; n++) { i += (uaN[n] - R * i) / L * h; if (p === 5) ia[n] = i; }
    const dft = (x, k) => { let re = 0, im = 0; for (let n = 0; n < N; n += 1) { const a = 2 * Math.PI * k * n / N; re += x[n] * Math.cos(a); im -= x[n] * Math.sin(a); } return { a: 2 * Math.hypot(re, im) / N, p: Math.atan2(im, re) }; };
    const spec = []; for (let k = 1; k <= 3 * mf + 6; k++) spec.push(dft(uab, k).a);
    const f1 = dft(uab, 1), i1 = dft(ia, 1);
    let irms2 = 0; for (let n = 0; n < N; n++) irms2 += ia[n] * ia[n]; irms2 /= N;
    const thd = Math.sqrt(Math.max(0, irms2 - i1.a * i1.a / 2)) / (i1.a / Math.SQRT2);
    res = { car, ua, ub, uc, uab, ia, spec, f1, thd, i1, mf };
    U.stats(document.getElementById('r4a'), [
      { v: (f1.a / Math.SQRT2).toFixed(0) + ' V', l: 'Effektivwert der Grundschwingung der verketteten Spannung (Simulation)', cls: 'ok' },
      { v: (0.612 * Math.min(m, 1) * Ud).toFixed(0) + ' V', l: m > 1 ? 'Formel 0.612·m·Ud (gilt nur für m ≤ 1)' : 'Formel 0.612·m·Ud' },
      { v: (i1.a / Math.SQRT2).toFixed(1) + ' A', l: 'Effektivwert der Grundschwingung des Strangstroms' },
      { v: (thd * 100).toFixed(1) + ' %', l: 'Gesamt-Oberschwingungsgehalt des Stroms THD', cls: thd > 0.1 ? 'hot' : '' },
      { v: m > 1 ? 'Übermodulation' : 'linearer Bereich', l: 'Modulationszustand', cls: m > 1 ? 'hot' : '' }
    ]);
  }
  const pa = U.canvas(document.getElementById('p4a'), w => Math.max(380, Math.min(520, w * 0.6)), o => {
    if (!res) return;
    const ctx = o.ctx, H = (o.h - 26) / 3, pc = PC();
    const strip = (j, yr, yl, yt) => U.frame(ctx, { x: 48, y: 6 + j * H, w: o.w - 60, h: H - 14 }, { xr: [0, 20], yr, axes0: true, noxlab: j < 2, ylabel: yl, yticks: yt, xticks: [0, 5, 10, 15, 20] });
    const pts = (arr, sc, step) => { const p = []; for (let n = 0; n < N; n += step || 2) p.push([n / N * 20, arr[n] * (sc || 1)]); return p; };
    let F = strip(0, [-1.5, 1.5], 'Trägersignal und Modulationssignal', [-1, 0, 1]);
    F.clip(); U.path(ctx, F, pts(res.car, 1, 2), C.line, 1.2);
    const m = sa.m; for (let k = 0; k < 3; k++) { const p = []; for (let t = 0; t <= 20; t += 0.05) p.push([t, m * Math.sin(2 * Math.PI * t / 20 - k * 2 * Math.PI / 3)]); U.path(ctx, F, p, pc[k], 2.2); }
    F.unclip();
    F = strip(1, [-400, 400], 'u_a0 / V'.replace('_a0', 'a0'), [-280, 0, 280]);
    const step = []; for (let n = 0; n < N; n++) { const t = n / N * 20; if (n && res.ua[n] !== res.ua[n - 1]) step.push([t, res.ua[n - 1]]); step.push([t, res.ua[n]]); }
    F.clip(); U.path(ctx, F, step, C.gold, 1.4); U.path(ctx, F, (() => { const p = []; for (let t = 0; t <= 20; t += 0.1) p.push([t, Math.min(1, Math.max(-1, m * Math.sin(2 * Math.PI * t / 20))) * Ud / 2]); return p; })(), C.ink, 1.6, [5, 4]); F.unclip();
    F = strip(2, [-700, 700], 'u_ab / V, i_a ×20'.replace('_ab', 'ab').replace('_a', 'a'), [-560, 0, 560]);
    const stp = []; for (let n = 0; n < N; n++) { const t = n / N * 20; if (n && res.uab[n] !== res.uab[n - 1]) stp.push([t, res.uab[n - 1]]); stp.push([t, res.uab[n]]); }
    F.clip(); ctx.save(); ctx.globalAlpha = .45; U.path(ctx, F, stp, C.blue, 1); ctx.restore();
    const f1 = []; for (let t = 0; t <= 20; t += 0.1) f1.push([t, res.f1.a * Math.cos(2 * Math.PI * t / 20 + res.f1.p)]); U.path(ctx, F, f1, C.ink, 2, [6, 4]);
    U.path(ctx, F, pts(res.ia, 20, 6), C.red, 2.4); F.unclip();
    U.text(ctx, 't / ms', o.w - 12, o.h - 2, C.mut, 'right', 12, 400, 'bottom');
  });
  const ps = U.canvas(document.getElementById('p4s'), 140, o => {
    if (!res) return;
    const ctx = o.ctx, K = res.spec.length, box = { x: 48, y: 8, w: o.w - 60, h: o.h - 30 };
    const F = U.frame(ctx, box, { xr: [0, K + 1], yr: [0, 1.2], yticks: [0, 0.5, 1], xticks: [1, res.mf, 2 * res.mf, 3 * res.mf], fx: v => v === 1 ? '1' : v / res.mf + '·mf', xlabel: 'Ordnung der Oberschwingung' });
    const bw = Math.max(1.5, box.w / (K + 1) * 0.6);
    res.spec.forEach((a, j) => { const k = j + 1, x = F.X(k), y = F.Y(a / Ud); ctx.fillStyle = k === 1 ? C.blue : (k < res.mf - 2 ? C.red : C.mut); ctx.fillRect(x - bw / 2, y, bw, F.Y(0) - y); });
    if (sa.m > 1) U.text(ctx, 'Rot = niedrige Oberschwingungen durch Übermodulation (5, 7, 11 …)', box.x + box.w, box.y + 10, C.red, 'right', 12, 600);
  });
  calc();

  /* ---- (b) SVM ---- */
  const sb = U.controls(document.getElementById('c4b'), 'c4b', [
    { k: 'r', label: '|u*| / (Ud/√3)', min: 0, max: 1.15, step: 0.01, v: 0.8, fmt: v => v.toFixed(2) },
    { k: 'sp', label: 'Rotationsgeschwindigkeit', min: 0, max: 1, step: 0.05, v: 0.25, fmt: v => v === 0 ? 'Pause' : v.toFixed(2) }
  ], () => pb.redraw());
  const states = ['100', '110', '010', '011', '001', '101'];
  let th = 0.4;
  const pb = U.canvas(document.getElementById('p4b'), w => Math.max(280, Math.min(380, w * 0.95)), o => {
    const ctx = o.ctx, cx = o.w / 2, cy = o.h / 2, Rv = Math.min(o.w, o.h) / 2 - 40, s = Rv / (2 / 3 * Ud);
    const P = (r, a) => [cx + r * s * Math.cos(a), cy - r * s * Math.sin(a)];
    ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let k = 0; k <= 6; k++) { const [x, y] = P(2 / 3 * Ud, k * Math.PI / 3); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; for (let k = 0; k < 6; k++) { const [x, y] = P(2 / 3 * Ud, k * Math.PI / 3); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke(); }
    ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, Ud / Math.sqrt(3) * s, 0, 7); ctx.stroke();
    ctx.setLineDash([5, 5]); ctx.strokeStyle = C.mut; ctx.beginPath(); ctx.arc(cx, cy, Ud / 2 * s, 0, 7); ctx.stroke(); ctx.restore();
    for (let k = 0; k < 6; k++) { const [x, y] = P(2 / 3 * Ud * 1.13, k * Math.PI / 3); U.text(ctx, 'V' + (k + 1) + ' (' + states[k] + ')', x, y, C.ink, 'center', 12, 700); }
    U.text(ctx, 'V0 (000) V7 (111)', cx, cy + 16, C.mut, 'center', 11);
    const mag = sb.r * Ud / Math.sqrt(3);
    const ang = ((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), k = Math.floor(ang / (Math.PI / 3)), t = ang - k * Math.PI / 3;
    let t1 = Math.sqrt(3) * mag / Ud * Math.sin(Math.PI / 3 - t), t2 = Math.sqrt(3) * mag / Ud * Math.sin(t);
    const over = t1 + t2 > 1; if (over) { const sc = 1 / (t1 + t2); t1 *= sc; t2 *= sc; }
    const t0 = 1 - t1 - t2;
    const V = 2 / 3 * Ud, a1 = k * Math.PI / 3, a2 = (k + 1) * Math.PI / 3;
    const p1 = P(t1 * V, a1), p12 = [p1[0] + t2 * V * s * Math.cos(a2), p1[1] - t2 * V * s * Math.sin(a2)];
    const arrow = (x0, y0, x1, y1, col, w) => { ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); if (Math.hypot(x1 - x0, y1 - y0) > 8) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - 10 * Math.cos(a - .4), y1 - 10 * Math.sin(a - .4)); ctx.lineTo(x1 - 10 * Math.cos(a + .4), y1 - 10 * Math.sin(a + .4)); ctx.fill(); } ctx.restore(); };
    arrow(cx, cy, p1[0], p1[1], C.gold, 3); arrow(p1[0], p1[1], p12[0], p12[1], C.gold, 3);
    const pr = P(mag, ang); arrow(cx, cy, pr[0], pr[1], C.red, 3.5);
    U.text(ctx, 'u*', pr[0] + 10, pr[1] - 8, C.red, 'left', 14, 800);
    document.getElementById('b4b').innerHTML = [['t₁ · V' + (k + 1), t1, 'var(--gold)'], ['t₂ · V' + ((k + 1) % 6 + 1), t2, 'var(--gold)'], ['t₀ · Nullzeiger', t0, 'var(--mut)']].map(r => `<div style="display:grid;grid-template-columns:7em minmax(0,1fr) 4em;gap:8px;align-items:center;margin:6px 0"><span>${r[0]}</span><div style="background:var(--panel);height:22px"><div style="width:${(r[1] * 100).toFixed(1)}%;height:100%;background:${r[2]}"></div></div><b style="text-align:right">${(r[1] * 100).toFixed(0)}%</b></div>`).join('');
    U.stats(document.getElementById('r4b'), [
      { v: 'Sektor ' + (k + 1), l: 'Lage des Referenzvektors' },
      { v: (t * 180 / Math.PI).toFixed(0) + '°', l: 'Winkel θ innerhalb des Sektors' },
      { v: (mag * Math.sqrt(3) / Math.SQRT2).toFixed(0) + ' V', l: 'Zugehöriger Effektivwert der Grundschwingung der verketteten Spannung' },
      { v: over ? 'Übermodulation' : 'linearer Bereich', l: t0 < 0.001 ? 'Nullzeiger aufgebraucht' : 'Zustand', cls: over ? 'hot' : 'ok' }
    ]);
    document.getElementById('t4b').innerHTML = over ? 'Der Referenzvektor ragt über den Inkreis hinaus: Nahe den Kanten des Sechsecks übersteigt t₁ + t₂ eine Schaltperiode, die Nullzeiger sind aufgebraucht, der Ausgang kann dem Referenzwert nicht mehr folgen, und die Übermodulation beginnt.' : `Die goldenen Teilvektoren entlang der beiden Sektorränder aneinandergereiht ergeben den Referenzvektor. Die Nullzeiger belegen ${(t0 * 100).toFixed(0)} % der Zeit und „füllen“ die Periode auf. Je größer |u*|, desto weniger Nullzeiger.`;
  });
  App.anim('ch4', dt => { if (sb.sp > 0 && !App.reduced) { th += dt * sb.sp * 2; pb.redraw(); } });

  /* ---- (c) dead time ---- */
  const scd = U.controls(document.getElementById('c4c'), 'c4c', [
    { k: 'td', label: 'Totzeit t<sub>d</sub>', min: 0, max: 5e-6, step: 0.1e-6, v: 2e-6, fmt: v => U.eng(v, 's') },
    { k: 'fs', label: 'Schaltfrequenz', min: 2e3, max: 20e3, step: 500, v: 8e3, fmt: v => U.eng(v, 'Hz') },
    { k: 'm', label: 'Modulationsgrad m', min: 0.05, max: 1, step: 0.01, v: 0.2, fmt: v => v.toFixed(2) }
  ], () => pc.redraw());
  const pc = U.canvas(document.getElementById('p4c'), w => Math.max(220, Math.min(280, w * 0.3)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const dU = scd.td * scd.fs * Ud, A = scd.m * Ud / 2, phi = Math.PI / 6;
    const ym = U.nice(Math.max(A, 30) * 1.3);
    const F = U.frame(ctx, box, { xr: [0, 360], yr: [-ym, ym], axes0: true, xticks: [0, 90, 180, 270, 360], xlabel: 'ωt / °', ylabel: 'ū_a0 / V'.replace('_a0', 'a0') });
    const id = [], ac = [], cur = [];
    for (let t = 0; t <= 360; t += 0.5) { const r = t * Math.PI / 180, i = Math.sin(r - phi); id.push([t, A * Math.sin(r)]); ac.push([t, A * Math.sin(r) - Math.sign(i) * dU]); cur.push([t, i * ym * 0.6]); }
    F.clip(); U.path(ctx, F, cur, C.mut, 1.4, [3, 4]); U.path(ctx, F, id, C.ink, 2, [6, 4]); U.path(ctx, F, ac, C.red, 2.6); F.unclip();
    U.text(ctx, 'Gestrichelt: idealer Mittelwert · Rot: tatsächlich · Grau gepunktet: Stromrichtung', box.x + 8, box.y + 10, C.mut, 'left', 12);
    U.stats(document.getElementById('r4c'), [
      { v: dU.toFixed(1) + ' V', l: 'Spannungsfehler ΔU = td·fs·Ud' },
      { v: A.toFixed(0) + ' V', l: 'Ideale Grundschwingungsamplitude' },
      { v: (4 / Math.PI * dU / A * 100).toFixed(0) + ' %', l: 'Fehlergrundschwingung / ideale Grundschwingung (ca.)', cls: dU / A > 0.1 ? 'hot' : '' }
    ]);
  });

  U.quiz(document.getElementById('q4'), [
    { q: 'Wie viele Schaltzustände hat ein zweistufiger Dreiphasen-Wechselrichter insgesamt?', o: ['6 Zustände', '8 Zustände', '9 Zustände', '27 Zustände'], a: 1, why: 'Jeder Brückenzweig hat 2 Zustände, drei Brückenzweige ergeben 2³ = 8: 6 aktive Vektoren + 2 Nullzeiger (000 und 111). Die 27 gehören zum dreistufigen Wechselrichter.' },
    { q: 'U_d = 560 V, Sinus-Dreieck-Modulation mit m = 1: Wie groß ist der Effektivwert der Grundschwingung der verketteten Spannung etwa?', o: ['280 V', '343 V', '396 V', '560 V'], a: 1, why: 'U_L1 = 0.612 × 1 × 560 V ≈ 343 V. 396 V ist die lineare Obergrenze der Raumzeigermodulation, U_d/√2.' },
    { q: 'Um wie viel liegt die maximale Ausgangsspannung der Raumzeigermodulation im linearen Bereich über der der Sinus-Dreieck-Modulation?', o: ['Etwa 5 %', 'Etwa 15 %', 'Etwa 41 %', 'Genauso hoch'], a: 1, why: 'Der Inkreisradius U_d/√3 und U_d/2 stehen im Verhältnis 2/√3 ≈ 1.155, also etwa 15 % mehr.' }
  ]);
});
