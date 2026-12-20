/* ch0: RL switching, average vs RMS, three-phase phasors */
App.def('ch0', root => {
  M3D.mount(document.getElementById('m3-ch0'), 'rl');
  const C = U.C, SC = U.SC;
  const div = (v, n) => [0.5, 1, 2, 5, 10, 20, 50, 100, 200].find(s => s * n >= v) || 200;

  /* ---- (a) RL with switch ---- */
  let fw = true;
  const sa = U.controls(document.getElementById('c0a'), 'c0a', [
    { k: 'f', label: 'Schaltfrequenz', min: 10, max: 5000, log: true, v: 200, fmt: v => U.eng(v, 'Hz') },
    { k: 'L', label: 'Induktivität L', min: 0.5e-3, max: 100e-3, log: true, v: 10e-3, fmt: v => U.eng(v, 'H') },
    { k: 'D', label: 'Tastgrad D', min: 0.1, max: 0.9, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) }
  ], () => pa.redraw());
  U.check(document.getElementById('c0ak'), 'Freilaufdiode', true, v => { fw = v; pa.redraw(); });
  const V = 24, R = 2, Vav = 600;
  function simRL() {
    const T = 1 / sa.f, N = 1500, h = T / N, D = sa.D, L = sa.L;
    const per = Math.min(400, Math.max(6, Math.ceil(8 * L / R / T) + 3));
    let i = fw ? D * V / R : 0; const out = [];
    for (let p = 0; p < per; p++) {
      for (let n = 0; n < N; n++) {
        const t = n * h, on = t < D * T;
        let us, un;
        if (on) { us = 0; un = V; }
        else if (fw) { if (i > 0) { un = -0.7; us = V + 0.7; } else { un = 0; us = V; i = 0; } }
        else { if (i > 1e-6) { un = V - Vav; us = Vav; } else { un = 0; us = V; i = 0; } }
        let ni = i + (un - R * i) / L * h;
        if (!on && ni < 0) ni = 0;
        if (p >= per - 3) out.push([(p - per + 3) * T + t, us, i]);
        i = ni;
      }
    }
    return { out, T };
  }
  const pa = U.canvas(document.getElementById('p0a'), w => Math.max(200, Math.min(280, w * 0.42)), o => {
    const ctx = o.ctx; U.screen(ctx, o);
    const { out, T } = simRL();
    const box = { x: 8, y: 8, w: o.w - 16, h: o.h - 16 };
    const umax = Math.max(...out.map(p => p[1])), imax = Math.max(...out.map(p => p[2]));
    const uD = div(umax, 3.6), iD = div(Math.max(imax, 0.5), 3.6);
    const F = U.frame(ctx, box, { xr: [0, 3 * T], yr: [-4, 4], scope: true, noxlab: true, noylab: true, xticks: Array.from({ length: 11 }, (_, j) => j * 0.3 * T), yticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4] });
    F.clip();
    U.path(ctx, F, out.map(p => [p[0], p[1] / uD - 0.0]), SC.y1, 2);
    U.path(ctx, F, out.map(p => [p[0], p[2] / iD]), SC.y2, 2.2);
    F.unclip();
    if (!fw) U.text(ctx, 'Lawinendurchbruch: Der Schalter wird auf etwa ' + Vav + ' V', box.x + 12, F.Y(Vav / uD) + 16, SC.y3, 'left', 13, 600);
    document.getElementById('s0a').textContent = `${uD} V/div · ${iD} A/div · ${U.eng(0.3 * T, 's')}/div`;
    const ia = out.reduce((s, p) => s + p[2], 0) / out.length;
    const imin = Math.min(...out.map(p => p[2]));
    U.stats(document.getElementById('r0a'), [
      { v: (sa.L / R * 1000).toFixed(1) + ' ms', l: 'Zeitkonstante τ = L/R' },
      { v: (1000 / sa.f).toFixed(sa.f > 100 ? 2 : 1) + ' ms', l: 'Schaltperiode T' },
      { v: ia.toFixed(2) + ' A', l: 'Mittelwert des Stroms (ideal D·V/R = ' + (sa.D * V / R).toFixed(1) + ' A)', cls: 'ok' },
      { v: (imax - imin).toFixed(2) + ' A', l: 'Stromwelligkeit ΔI' },
      { v: umax.toFixed(0) + ' V', l: 'Höchste Schalterspannung', cls: umax > 100 ? 'hot' : '' }
    ]);
  });

  /* ---- (b) average vs RMS ---- */
  let wf = 'pwm';
  U.chips(document.getElementById('k0b'), [{ k: 'pwm', label: 'PWM-Rechteck' }, { k: 'sine', label: 'Sinus' }, { k: 'half', label: 'Einweggleichrichtung' }, { k: 'full', label: 'Zweipuls-Gleichrichtung' }, { k: 'tri', label: 'Dreieckwelle' }], k => { wf = k; pb.redraw(); }, 'pwm');
  const sb = U.controls(document.getElementById('c0b'), 'c0b', [
    { k: 'A', label: 'Amplitude', min: 1, max: 10, step: 0.5, v: 10, fmt: v => v.toFixed(1) + ' V' },
    { k: 'D', label: 'Tastgrad D (PWM)', min: 0.05, max: 1, step: 0.05, v: 0.25, fmt: v => v.toFixed(2) }
  ], () => pb.redraw());
  const wfun = (x) => {
    const A = sb.A, s = Math.sin(2 * Math.PI * x);
    switch (wf) {
      case 'pwm': return x % 1 < sb.D ? A : 0;
      case 'sine': return A * s;
      case 'half': return Math.max(0, A * s);
      case 'full': return Math.abs(A * s);
      case 'tri': { const y = x % 1; return A * 0.8 + A * 0.2 * (y < 0.5 ? 4 * y - 1 : 3 - 4 * y); }
    }
  };
  const pb = U.canvas(document.getElementById('p0b'), w => Math.max(220, Math.min(300, w * 0.32)), o => {
    const ctx = o.ctx, N = 4000;
    let s1 = 0, s2 = 0, pk = 0;
    for (let n = 0; n < N; n++) { const v = wfun(n / N); s1 += v; s2 += v * v; pk = Math.max(pk, Math.abs(v)); }
    const avg = s1 / N, rms = Math.sqrt(s2 / N);
    const box = { x: 46, y: 14, w: o.w - 60, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 2], yr: [-11, 11], axes0: true, xlabel: 't / T', ylabel: 'u / V', xticks: [0, 0.5, 1, 1.5, 2] });
    const pts = []; for (let n = 0; n <= 1200; n++) { const x = n / 600; pts.push([x, wfun(x + 1e-9)]); }
    F.clip();
    ctx.save(); ctx.globalAlpha = 0.14; U.fillPath(ctx, F, pts, C.ink, 0); ctx.restore();
    U.path(ctx, F, pts, C.ink, 2.2);
    U.hline(ctx, F, avg, C.blue, [7, 5], 2.2); U.hline(ctx, F, rms, C.red, [2, 4], 2.5);
    F.unclip();
    U.text(ctx, 'Mittelwert ' + avg.toFixed(2) + ' V', box.x + box.w - 4, F.Y(avg) + (avg > rms - 1 ? 12 : -12), C.blue, 'right', 13, 700);
    U.text(ctx, 'Effektivwert ' + rms.toFixed(2) + ' V', box.x + box.w - 4, F.Y(rms) - 12, C.red, 'right', 13, 700);
    U.stats(document.getElementById('r0b'), [
      { v: pk.toFixed(2) + ' V', l: 'Spitzenwert' },
      { v: avg.toFixed(2) + ' V', l: 'Mittelwert (bestimmt das Drehmoment)', cls: 'ok' },
      { v: rms.toFixed(2) + ' V', l: 'Effektivwert (bestimmt die Erwärmung)', cls: 'hot' },
      { v: Math.abs(avg) > 1e-3 ? (rms / Math.abs(avg)).toFixed(3) : '∞', l: 'Formfaktor Effektivwert/Mittelwert' }
    ]);
  });

  /* ---- (c) three-phase ---- */
  let showL = true, showS = false, th = 0;
  U.check(document.getElementById('c0ck'), 'Verkettete Spannung u<sub>12</sub> = u<sub>1</sub> − u<sub>2</sub> anzeigen', true, v => showL = v);
  U.check(document.getElementById('c0ck2'), 'Summe der drei Phasen anzeigen', false, v => showS = v);
  const Up = 230 * Math.SQRT2;
  const PC = () => [getComputedStyle(document.documentElement).colorScheme === 'dark' ? '#c98a4b' : '#8b5a2b', C.ink, '#8a8a8a'];
  const ph = j => -j * 2 * Math.PI / 3;
  const arrow = (ctx, x0, y0, x1, y1, col, w, dash) => {
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
    const a = Math.atan2(y1 - y0, x1 - x0), L = 11;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - L * Math.cos(a - 0.4), y1 - L * Math.sin(a - 0.4)); ctx.lineTo(x1 - L * Math.cos(a + 0.4), y1 - L * Math.sin(a + 0.4)); ctx.fill(); ctx.restore();
  };
  const pc = U.canvas(document.getElementById('p0c'), w => Math.max(260, Math.min(340, w * 0.8)), o => {
    const ctx = o.ctx, cx = o.w / 2, cy = o.h / 2, r = Math.min(o.w, o.h) / 2 - 34, s = r / (Up * Math.sqrt(3));
    const pcol = PC();
    ctx.save(); ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, Up * s, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, Up * Math.sqrt(3) * s, 0, 7); ctx.stroke();
    ctx.strokeStyle = C.line; ctx.beginPath(); ctx.moveTo(cx - r - 10, cy); ctx.lineTo(cx + r + 10, cy); ctx.moveTo(cx, cy - r - 10); ctx.lineTo(cx, cy + r + 10); ctx.stroke(); ctx.restore();
    const tip = j => [cx + Up * s * Math.cos(th + ph(j) + Math.PI / 2 - Math.PI / 2), cy - Up * s * Math.sin(th + ph(j))];
    for (let j = 0; j < 3; j++) {
      const [x, y] = tip(j); arrow(ctx, cx, cy, x, y, pcol[j], 3);
      ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = pcol[j]; ctx.globalAlpha = .5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(cx + r + 10, y); ctx.stroke(); ctx.restore();
      U.text(ctx, 'U' + (j + 1), x + 12 * Math.cos(th + ph(j)), y - 12 * Math.sin(th + ph(j)), pcol[j], 'center', 14, 800);
    }
    if (showL) {
      const [x1, y1] = tip(0), [x2, y2] = tip(1);
      arrow(ctx, x2, y2, x1, y1, C.red, 2.5, [6, 4]);
      U.text(ctx, 'U12', (x1 + x2) / 2 + 14, (y1 + y2) / 2, C.red, 'left', 14, 800);
    }
    if (showS) U.text(ctx, 'Summe der drei Phasen: Ende an Anfang, zurück zum Ursprung → 0', cx, o.h - 12, C.blue, 'center', 13, 700);
    U.text(ctx, 'Gestrichelt: Projektion auf die Senkrechte = Augenblickswert', 8, 12, C.mut, 'left', 12);
  });
  const pd = U.canvas(document.getElementById('p0d'), w => Math.max(260, Math.min(340, w * 0.8)), o => {
    const ctx = o.ctx, pcol = PC(), box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 20], yr: [-600, 600], axes0: true, xlabel: 't / ms', ylabel: 'u / V', yticks: [-565, -325, 0, 325, 565] });
    const tnow = ((th / (2 * Math.PI)) % 1 + 1) % 1 * 20;
    F.clip();
    for (let j = 0; j < 3; j++) { const p = []; for (let t = 0; t <= 20; t += 0.1) p.push([t, Up * Math.sin(2 * Math.PI * t / 20 + ph(j))]); U.path(ctx, F, p, pcol[j], 2.2); }
    if (showL) { const p = []; for (let t = 0; t <= 20; t += 0.1) p.push([t, Up * (Math.sin(2 * Math.PI * t / 20) - Math.sin(2 * Math.PI * t / 20 + ph(1)))]); U.path(ctx, F, p, C.red, 2, [6, 4]); }
    if (showS) U.hline(ctx, F, 0, C.blue, null, 3);
    U.vline(ctx, F, tnow, C.mut, [2, 3]);
    F.unclip();
    for (let j = 0; j < 3; j++) U.dot(ctx, F, tnow, Up * Math.sin(2 * Math.PI * tnow / 20 + ph(j)), pcol[j], 5);
  });
  let tk = 0;
  function rc() {
    const v = [0, 1, 2].map(j => Up * Math.sin(th + ph(j)));
    U.stats(document.getElementById('r0c'), [
      { v: '230 V', l: 'Strangspannung Effektivwert U_ph'.replace('U_ph', 'Uph') },
      { v: '325 V', l: 'Strangspannung Spitzenwert √2·230' },
      { v: '400 V', l: 'Verkettete Spannung Effektivwert √3·230', cls: 'hot' },
      { v: v.map(x => U.f(x, 0)).join(' / '), l: 'Momentan u1 / u2 / u3 (V)' },
      { v: U.f(v[0] + v[1] + v[2], 0) + ' V', l: 'Summe der drei Phasen', cls: 'ok' }
    ]);
  }
  rc();
  App.anim('ch0', dt => {
    th += dt * 2 * Math.PI * 0.2;
    pc.redraw(); pd.redraw();
    if (++tk % 10 === 0) rc();
  });

  U.quiz(document.getElementById('q0'), [
    { q: 'Was passiert, wenn du eine induktive Last abschaltest und keine Freilaufdiode eingebaut ist?', o: ['Der Strom fällt sofort auf null, nichts passiert', 'An der Induktivität entsteht eine hohe Spannung, die am Schalter anliegt', 'Die Induktivität speist die Energie in die Quelle zurück', 'Der Strom fließt rückwärts'], a: 1, why: 'Die Induktivität will den bisherigen Strom aufrechterhalten: u = L·di/dt. Wird der Strom in kürzester Zeit unterbrochen, wird di/dt extrem groß, und die Spannungsspitze reicht aus, um den Schalter zu durchschlagen. Die Freilaufdiode bietet dem Strom einen Weg.' },
    { q: 'Ein PWM-Rechteck hat die Amplitude 10 V und den Tastgrad 0.25. Wie groß sind Mittelwert und Effektivwert?', o: ['2.5 V und 5 V', '2.5 V und 2.5 V', '5 V und 7.07 V', '2.5 V und 3.54 V'], a: 0, why: 'Mittelwert = D·A = 2.5 V; Effektivwert = A·√D = 10 × 0.5 = 5 V. Je kleiner der Tastgrad, desto stärker liegt der Effektivwert über dem Mittelwert – deshalb fällt die Erwärmung bei kleinem Tastgrad relativ stärker ins Gewicht.' },
    { q: 'Im deutschen Niederspannungsnetz beträgt die Strangspannung 230 V. Wie groß ist die verkettete Spannung?', o: ['230 V', '325 V', '400 V', '690 V'], a: 2, why: 'Verkettete Spannung = √3 × 230 V ≈ 400 V. 325 V ist der Spitzenwert von 230 V (×√2) – das wird leicht verwechselt.' }
  ]);
});
