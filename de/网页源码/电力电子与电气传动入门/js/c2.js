/* ch2: diode rectifiers B2/B6, B6C with firing angle, commutation overlap */
App.def('ch2', root => {
  M3D.mount(document.getElementById('m3-ch2'), 'rc');
  const C = U.C;
  const rad = d => d * Math.PI / 180;
  const UL = 400, Up = UL / Math.sqrt(3) * Math.SQRT2, Udi0 = 3 * Math.SQRT2 / Math.PI * UL;
  const ph = (th, j) => Up * Math.sin(rad(th - 120 * j));
  const mod = (x, m) => ((x % m) + m) % m;

  /* ---- (a) B2 / B6 ---- */
  let topo = 'b6';
  U.chips(document.getElementById('k2a'), [{ k: 'b2', label: 'B2 Einphasenbrücke (230 V)' }, { k: 'b6', label: 'B6 Dreiphasenbrücke (400 V)' }], k => { topo = k; pa.redraw(); }, 'b6');
  const pa = U.canvas(document.getElementById('p2a'), w => Math.max(220, Math.min(300, w * 0.32)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 40], yr: [-600, 600], axes0: true, xlabel: 't / ms', ylabel: 'u / V' });
    const ud = []; const gr = [];
    if (topo === 'b2') {
      const A = 230 * Math.SQRT2; const p1 = [], p2 = [];
      for (let t = 0; t <= 40; t += 0.05) { const v = A * Math.sin(2 * Math.PI * t / 20); p1.push([t, v]); p2.push([t, -v]); ud.push([t, Math.abs(v)]); }
      gr.push(p1, p2);
    } else {
      const L = [[0, 1], [1, 2], [2, 0]];
      L.forEach(([a, b]) => { const p = [], q = []; for (let t = 0; t <= 40; t += 0.05) { const v = ph(t * 18, a) - ph(t * 18, b); p.push([t, v]); q.push([t, -v]); } gr.push(p, q); });
      for (let t = 0; t <= 40; t += 0.05) { const v = [0, 1, 2].map(j => ph(t * 18, j)); ud.push([t, Math.max(...v) - Math.min(...v)]); }
    }
    F.clip();
    gr.forEach(p => U.path(ctx, F, p, C.line, 1.4));
    const avg = ud.reduce((s, p) => s + p[1], 0) / ud.length;
    U.path(ctx, F, ud, C.blue, 2.8); U.hline(ctx, F, avg, C.blue, [6, 4], 1.6);
    F.unclip();
    const mx = Math.max(...ud.map(p => p[1])), mn = Math.min(...ud.map(p => p[1]));
    U.stats(document.getElementById('r2a'), [
      { v: avg.toFixed(0) + ' V', l: topo === 'b2' ? 'Mittelwert ≈ 0.9 × 230 V' : 'Mittelwert ≈ 1.35 × 400 V', cls: 'ok' },
      { v: (mx - mn).toFixed(0) + ' V', l: 'Welligkeit Spitze–Spitze', cls: 'hot' },
      { v: ((mx - mn) / avg * 100).toFixed(0) + ' %', l: 'Welligkeit / Mittelwert' },
      { v: topo === 'b2' ? '2 · 100 Hz' : '6 · 300 Hz', l: 'Wellenköpfe pro Periode · Welligkeitsfrequenz' }
    ]);
  });

  /* ---- B6C helpers ---- */
  function b6c(th, a, mu) {
    let ju = 0, jl = 0;
    for (let j = 0; j < 3; j++) { if (mod(th - a - 30 - 120 * j, 360) < 120) ju = j; if (mod(th - a - 210 - 120 * j, 360) < 120) jl = j; }
    let uu = ph(th, ju), ul = ph(th, jl);
    if (mu > 0) {
      if (mod(th - a - 30 - 120 * ju, 360) < mu) uu = (ph(th, ju) + ph(th, (ju + 2) % 3)) / 2;
      if (mod(th - a - 210 - 120 * jl, 360) < mu) ul = (ph(th, jl) + ph(th, (jl + 2) % 3)) / 2;
    }
    return { ud: uu - ul, ju, jl };
  }
  function lineGrid(F, ctx, x1) {
    [[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => { const p = [], q = []; for (let t = 0; t <= x1; t += 1) { const v = ph(t, a) - ph(t, b); p.push([t, v]); q.push([t, -v]); } U.path(ctx, F, p, C.line, 1.2); U.path(ctx, F, q, C.line, 1.2); });
  }

  /* ---- (b) B6C ---- */
  const sb = U.controls(document.getElementById('c2b'), 'c2b', [
    { k: 'a', label: 'Steuerwinkel α', min: 0, max: 170, step: 1, v: 30, fmt: v => v + '°' },
    { k: 'I', label: 'Gleichstrom I<sub>d</sub>', min: 10, max: 100, step: 5, v: 50, fmt: v => v + ' A' }
  ], () => { pb.redraw(); pc.redraw(); pd.redraw(); info(); });
  const pb = U.canvas(document.getElementById('p2b'), w => Math.max(240, Math.min(340, w * 0.55)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 }, a = sb.a;
    const F = U.frame(ctx, box, { xr: [0, 360], yr: [-600, 600], axes0: true, xticks: [0, 60, 120, 180, 240, 300, 360], xlabel: 'ωt / °', ylabel: 'u / V' });
    F.clip(); lineGrid(F, ctx, 360);
    const p = []; for (let t = 0; t <= 360; t += 0.5) p.push([t, b6c(t, a, 0).ud]);
    const avg = Udi0 * Math.cos(rad(a));
    U.path(ctx, F, p, C.blue, 2.8); U.hline(ctx, F, avg, C.blue, [6, 4], 1.8);
    for (let k = 0; k < 6; k++) { const t = mod(30 + a + 60 * k, 360); U.path(ctx, F, [[t, 560], [t, 600]], C.red, 3); }
    F.unclip();
    U.text(ctx, 'Rote Markierung = Zündimpuls', box.x + box.w - 4, box.y + box.h - 10, C.red, 'right', 12, 600);
  });
  const pc = U.canvas(document.getElementById('p2c'), w => Math.max(160, Math.min(200, w * 0.42)), o => {
    const ctx = o.ctx, box = { x: 44, y: 10, w: o.w - 56, h: o.h - 34 }, a = sb.a;
    const F = U.frame(ctx, box, { xr: [0, 180], yr: [-1, 1], axes0: true, xticks: [0, 30, 60, 90, 120, 150, 180], yticks: [-1, -0.5, 0, 0.5, 1], xlabel: 'α / °' });
    F.clip();
    ctx.save(); ctx.fillStyle = C.red; ctx.globalAlpha = .1; ctx.fillRect(F.X(150), box.y, F.X(180) - F.X(150), box.h); ctx.restore();
    const p = []; for (let t = 0; t <= 180; t += 2) p.push([t, Math.cos(rad(t))]); U.path(ctx, F, p, C.ink, 2.4);
    F.unclip();
    U.text(ctx, 'Gleichrichtung', F.X(45), F.Y(-0.6), C.blue, 'center', 13, 700); U.text(ctx, 'Wechselrichterbetrieb', F.X(120), F.Y(0.6), C.gold, 'center', 13, 700);
    U.dot(ctx, F, a, Math.cos(rad(a)), C.blue, 6);
  });
  const pd = U.canvas(document.getElementById('p2d'), w => Math.max(140, Math.min(170, w * 0.36)), o => {
    const ctx = o.ctx, box = { x: 44, y: 10, w: o.w - 56, h: o.h - 34 }, a = sb.a, I = sb.I;
    const F = U.frame(ctx, box, { xr: [0, 360], yr: [-1.3, 1.3], axes0: true, xticks: [0, 90, 180, 270, 360], yticks: [-1, 0, 1], fy: v => v === 1 ? '+Id' : v === -1 ? '−Id' : '0', xlabel: 'ωt / °' });
    const u = [], i = [];
    for (let t = 0; t <= 360; t += 0.5) { u.push([t, Math.sin(rad(t))]); const r = b6c(t, a, 0); i.push([t, r.ju === 0 ? 1 : r.jl === 0 ? -1 : 0]); }
    F.clip(); U.path(ctx, F, u, C.mut, 1.6, [5, 4]); U.path(ctx, F, i, C.red, 2.6);
    const f1 = []; for (let t = 0; t <= 360; t += 2) f1.push([t, 4 / Math.PI * Math.sin(Math.PI / 3) * Math.sin(rad(t - a))]); U.path(ctx, F, f1, C.red, 1.2, [2, 3]);
    F.unclip();
  });
  function info() {
    const a = sb.a, ca = Math.cos(rad(a)), Ud = Udi0 * ca, P = Ud * sb.I;
    U.stats(document.getElementById('r2b'), [
      { v: Udi0.toFixed(0) + ' V', l: 'U_di0 = 1.35·U_L'.replace(/_/g, '') },
      { v: U.f(Ud, 0) + ' V', l: 'Mittelwert Udα', cls: Ud < 0 ? 'hot' : 'ok' },
      { v: U.f(P / 1000, 1) + ' kW', l: P < 0 ? 'Leistung (negativ = Rückspeisung ins Netz)' : 'Leistung (Entnahme aus dem Netz)', cls: P < 0 ? 'hot' : '' },
      { v: U.f(ca, 2), l: 'Verschiebungsfaktor der Grundschwingung cos φ₁ ≈ cos α' },
      { v: (Udi0 * sb.I * Math.sin(rad(a)) / 1000).toFixed(1) + ' kvar', l: 'Blindleistung der Grundschwingung ≈ U_di0·I_d·sin α'.replace(/_/g, '') }
    ]);
    const t = document.getElementById('t2b');
    if (a < 90) t.innerHTML = `<b>Gleichrichterbetrieb.</b> Je größer α, desto tiefer wird u<sub>d</sub> angeschnitten, aber desto weiter wandert auch der Stromblock auf der Netzseite nach hinten und desto größer wird der Verschiebungswinkel: Die Spannungsstellung über den Steuerwinkel wird mit Blindleistung bezahlt. Der Rechteckstrom enthält außerdem Oberschwingungen der Ordnungen 5, 7, 11 und 13 (Amplitude etwa 1/n der Grundschwingung).`;
    else if (a <= 150) t.innerHTML = `<b>Wechselrichterbetrieb.</b> Die mittlere Spannung ist negativ, und der Thyristor lässt den Strom nur in einer Richtung zu – deshalb ist die Leistung U<sub>d</sub>·I<sub>d</sub> negativ: Energie fließt von der Gleichstromseite zurück ins Netz. Voraussetzung ist eine „Energiequelle“ auf der Gleichstromseite, etwa ein Gleichstrommotor, der eine Last herablässt (Anker umgepolt).`;
    else t.innerHTML = `<b>Gefahrenbereich.</b> α liegt bereits über 150°. Das reale Netz hat Kommutierungsinduktivitäten, und die Kommutierung braucht Zeit (siehe Überlappungswinkel μ im nächsten Bild). Kommt α zu nahe an 180°, reicht die Zeit nicht mehr aus: Es kommt zur Kommutierungsstörung (Wechselrichterkippen), und die Gleichstromseite wird über die Thyristoren kurzgeschlossen.`;
  }
  info();

  /* ---- (e) overlap ---- */
  const se = U.controls(document.getElementById('c2e'), 'c2e', [
    { k: 'a', label: 'Steuerwinkel α', min: 0, max: 170, step: 1, v: 30, fmt: v => v + '°' },
    { k: 'I', label: 'Gleichstrom I<sub>d</sub>', min: 10, max: 300, step: 10, v: 150, fmt: v => v + ' A' },
    { k: 'L', label: 'Kommutierungsinduktivität L<sub>K</sub>', min: 0, max: 2e-3, step: 0.05e-3, v: 0.5e-3, fmt: v => (v * 1000).toFixed(2) + ' mH' }
  ], () => pe.redraw());
  const pe = U.canvas(document.getElementById('p2e'), w => Math.max(240, Math.min(320, w * 0.34)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 }, a = se.a;
    const X = 2 * Math.PI * 50 * se.L;
    const arg = Math.cos(rad(a)) - 2 * X * se.I / (Math.SQRT2 * UL);
    const fail = arg < -1;
    const mu = fail ? 180 - a : Math.acos(arg) * 180 / Math.PI - a;
    const F = U.frame(ctx, box, { xr: [0, 360], yr: [-600, 600], axes0: true, xticks: [0, 60, 120, 180, 240, 300, 360], xlabel: 'ωt / °', ylabel: 'u / V' });
    F.clip(); lineGrid(F, ctx, 360);
    const p0 = [], p = []; for (let t = 0; t <= 360; t += 0.25) { p0.push([t, b6c(t, a, 0).ud]); p.push([t, b6c(t, a, mu).ud]); }
    U.path(ctx, F, p0, C.mut, 1.4, [4, 4]); U.path(ctx, F, p, C.blue, 2.6);
    const Ud = Udi0 * Math.cos(rad(a)) - 3 * X * se.I / Math.PI;
    U.hline(ctx, F, Ud, C.blue, [6, 4], 1.8);
    F.unclip();
    const margin = 180 - a - mu;
    U.stats(document.getElementById('r2e'), [
      { v: fail ? '—' : mu.toFixed(1) + '°', l: 'Überlappungswinkel μ' },
      { v: (3 * X * se.I / Math.PI).toFixed(1) + ' V', l: 'Kommutierungsspannungsabfall ΔU = 3·X_K·I_d/π'.replace(/_/g, '') },
      { v: U.f(Ud, 0) + ' V', l: 'Mittelwert Ud', cls: 'ok' },
      { v: fail ? 'Kommutierungsstörung' : margin.toFixed(1) + '°', l: 'Verbleibender Sicherheitswinkel 180° − α − μ', cls: fail || margin < 15 ? 'hot' : '' }
    ]);
  });

  U.quiz(document.getElementById('q2'), [
    { q: 'B6C-Vollbrücke mit U_L = 400 V, α = 60°, nicht lückender Strom. Wie groß ist die mittlere Spannung auf der Gleichstromseite etwa?', o: ['540 V', '467 V', '270 V', '0 V'], a: 2, why: 'U_dα = 1.35 × 400 V × cos 60° = 540 V × 0.5 = 270 V. 467 V ergibt sich mit cos 30°.' },
    { q: 'Bei α = 120° ist die mittlere Gleichspannung negativ. Was bedeutet das?', o: ['Energie wird von der Gleichstromseite ins Netz zurückgespeist', 'Der Gleichstrom hat die Richtung umgekehrt', 'Die Brücke ist kurzgeschlossen', 'Die Brücke arbeitet nicht mehr'], a: 0, why: 'Thyristoren leiten nur in einer Richtung, die Richtung von I_d bleibt also gleich; wird U_d negativ, ist auch die Leistung U_d·I_d negativ, und Energie fließt von der Gleichstromseite ins Netz zurück. Auf der Gleichstromseite muss eine Quelle vorhanden sein (etwa ein umgepolter Motor), damit dieser Betrieb aufrechterhalten bleibt.' },
    { q: 'Warum darf α im Wechselrichterbetrieb nicht zu nahe an 180° liegen?', o: ['Die Kommutierung braucht Zeit (Überlappungswinkel μ); reicht sie nicht, kommt es zur Kommutierungsstörung', 'Die Ausgangsspannung wird zu hoch', 'Das Gate des Thyristors lässt sich nicht mehr zünden', 'Die Verluste werden zu groß'], a: 0, why: 'Die Netzinduktivität lässt die Kommutierung über den Winkel μ andauern. Vor 180° muss nach α + μ genügend Zeit zum Abschalten bleiben, sonst kann der Thyristor seine Sperrfähigkeit nicht wiedererlangen: Kommutierungsstörung, Kurzschluss auf der Gleichstromseite.' }
  ]);
});
