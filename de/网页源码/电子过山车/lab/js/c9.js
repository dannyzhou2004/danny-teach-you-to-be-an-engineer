/* 第 9 章：交越失真、功率与效率 */
App.def('ch9', function () {
  const $ = id => document.getElementById(id), C = U.C, SC = U.SC;
  const UT = 0.02585, IS = 1e-12, RL = 8, VC = 15, N = 400;
  const s = U.controls($('c9a'), 'x9', [
    { k: 'A', label: 'Eingangsamplitude U_im', min: 0.2, max: 14, step: 0.05, v: 2, fmt: v => v.toFixed(2) + ' V' },
    { k: 'B', label: 'Vorspannung zwischen den beiden Basen', min: 0, max: 1.3, step: 0.01, v: 0, fmt: v => v.toFixed(2) + ' V' }
  ], run);
  let R = null;
  function run() {
    const ui = [], uo = [], i1 = [], i2 = [];
    const iC1 = (u, o) => IS * (Math.exp(Math.min(40, (u + s.B / 2 - o) / UT)) - 1), iC2 = (u, o) => IS * (Math.exp(Math.min(40, (o - u + s.B / 2) / UT)) - 1);
    for (let n = 0; n < N; n++) {
      const u = s.A * Math.sin(4 * Math.PI * n / N);
      let o = U.bisect(x => iC1(u, x) - iC2(u, x) - x / RL, -VC, VC);
      o = Math.max(-(VC - 1), Math.min(VC - 1, o));
      ui.push(u); uo.push(o); i1.push(Math.max(0, iC1(u, o))); i2.push(Math.max(0, iC2(u, o)));
    }
    const IQ = IS * (Math.exp(s.B / 2 / UT) - 1);
    const H1 = U.dft(uo, 2).amp; let h = 0; for (let k = 2; k <= 9; k++) h += U.dft(uo, 2 * k).amp ** 2;
    R = { ui, uo, i1, i2, IQ, thd: Math.sqrt(h) / H1, H1 };
    U.stats($('r9a'), [
      { v: U.eng(IQ, 'A'), l: 'Ruhestrom I_CQ (je Transistor)', cls: IQ > 0.05 ? 'hot' : '' },
      { v: U.eng(2 * VC * IQ, 'W'), l: 'Ruheleistung (beide Transistoren)' },
      { v: (R.thd * 100).toFixed(2) + '%', l: 'Ausgangs-THD', cls: R.thd > 0.01 ? 'hot' : 'ok' },
      { v: `<span class="badge ${s.B < 0.9 ? 'bad' : s.B < 1.1 ? 'mid' : ''}">${s.B < 0.9 ? 'Klasse B: mit Übergangsverzerrung' : s.B < 1.1 ? 'Klasse AB: Verzerrung kleiner' : 'Klasse AB: praktisch beseitigt'}</span>`, l: 'Betriebszustand' }
    ]);
    pa.redraw(); pb.redraw();
  }
  const pa = U.canvas($('p9a'), 250, o => {
    const { ctx } = o; U.screen(ctx, o); if (!R) return;
    const box = { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }; U.scopeFrame(ctx, box, 10, 8);
    const d = U.divStep(Math.max(s.A, ...R.uo.map(Math.abs)), 3.6), dv = box.h / 8, cy = box.y + box.h / 2;
    const tr = (a, c) => { ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.beginPath(); a.forEach((v, i) => { const x = box.x + box.w * i / (N - 1), y = cy - v / d * dv; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); };
    tr(R.ui, SC.y1); tr(R.uo, SC.y2);
    U.text(ctx, U.eng(d, 'V') + '/div (beide Kanäle gleiches Raster)', box.x + 6, box.y + 12, SC.txt, 'left', 12);
  });
  const pb = U.canvas($('p9b'), 250, o => {
    const { ctx } = o; if (!R) return;
    const box = { x: 46, y: 10, w: o.w - 56, h: o.h - 36 };
    const ym = Math.max(0.05, ...R.i1, ...R.i2) * 1.15;
    const F = U.frame(ctx, box, { xr: [0, N], yr: [0, ym], noxlab: true, ylabel: 'i_C / A', xlabel: 'Zwei Perioden' });
    F.clip(); U.path(ctx, F, R.i1.map((v, i) => [i, v]), C.teal, 2.4); U.path(ctx, F, R.i2.map((v, i) => [i, v]), C.claret, 2.4); F.unclip();
  });
  run();

  /* ---- power curves ---- */
  const t = U.controls($('c9b'), 'p9', [
    { k: 'V', label: 'V_CC (±)', min: 5, max: 40, step: 0.5, v: 15, fmt: v => v.toFixed(1) + ' V' },
    { k: 'R', label: 'R_L', min: 2, max: 16, step: 0.5, v: 8, fmt: v => v.toFixed(1) + ' Ω' },
    { k: 'Uc', label: 'U_CES', min: 0, max: 3, step: 0.1, v: 1, fmt: v => v.toFixed(1) + ' V' }
  ], () => pc.redraw());
  const pc = U.canvas($('p9c'), 300, o => {
    const { ctx } = o, V = t.V, RL2 = t.R, xmax = (V - t.Uc) / V;
    const Po = x => (x * V) ** 2 / (2 * RL2), Pv = x => 2 * V * x * V / (Math.PI * RL2), Pt1 = x => (Pv(x) - Po(x)) / 2;
    const ym = Pv(1) * 1.1;
    const box = { x: 50, y: 10, w: o.w - 60, h: o.h - 36 };
    const F = U.frame(ctx, box, { xr: [0, 1], yr: [0, ym], xlabel: 'U_om / V_CC', ylabel: 'Leistung / W' });
    F.clip();
    ctx.fillStyle = 'rgba(120,120,120,.12)'; ctx.fillRect(F.X(xmax), box.y, box.x + box.w - F.X(xmax), box.h);
    const line = (fn, c, w, dash) => { const p = []; for (let x = 0; x <= 1.0001; x += 0.01) p.push([x, fn(x)]); U.path(ctx, F, p, c, w, dash); };
    line(Pv, C.ink, 2); line(Po, C.teal, 2.6); line(Pt1, C.claret, 2.6);
    U.path(ctx, F, [[2 / Math.PI, 0], [2 / Math.PI, ym]], C.claret, 1.2, [5, 4]);
    U.dot(ctx, F, 2 / Math.PI, Pt1(2 / Math.PI), C.claret, 6);
    F.unclip();
    U.text(ctx, 'P_V Versorgungsleistung', F.X(0.45), F.Y(Pv(0.45)) - 14, C.ink, 'right', 12, 600);
    U.text(ctx, 'P_o Ausgangsleistung', F.X(0.82), F.Y(Po(0.82)) + 16, C.teal, 'left', 12, 600);
    U.text(ctx, 'Verlustleistung je Transistor P_T1', F.X(0.66) + 8, F.Y(Pt1(0.66)) - 12, C.claret, 'left', 12, 600);
    U.text(ctx, '0.64 V_CC', F.X(2 / Math.PI) - 4, box.y + 12, C.claret, 'right', 12);
    U.text(ctx, 'begrenzt durch U_CES', F.X(xmax) - 4, box.y + box.h - 26, C.mut, 'right', 12);
    const Pom = Po(xmax), PT1 = V * V / (Math.PI ** 2 * RL2);
    U.stats($('r9b'), [
      { v: U.eng(Pom, 'W'), l: 'P_om = (V_CC − U_CES)²/2R_L' },
      { v: (Math.PI / 4 * xmax * 100).toFixed(1) + '%', l: 'Wirkungsgrad bei Vollaussteuerung' },
      { v: U.eng(PT1, 'W'), l: 'Max. Verlustleistung je Transistor V_CC²/(π²R_L)', cls: 'hot' },
      { v: '> ' + (2 * V).toFixed(0) + ' V', l: '|U_(BR)CEO|' },
      { v: '> ' + U.eng(V / RL2, 'A'), l: 'I_CM' }
    ]);
  });
});
