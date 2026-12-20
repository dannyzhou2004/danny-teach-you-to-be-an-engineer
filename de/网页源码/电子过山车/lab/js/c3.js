/* 第 3 章：差分放大与共模抑制 */
App.def('ch3', function () {
  const $ = id => document.getElementById(id), SC = U.SC;
  const b = 100, Rc = 10e3, Rb = 1e3, rbe = 200 + 101 * 0.026 / 0.565e-3;
  let tail = 'R';
  const s = U.controls($('c3a'), 'd3', [
    { k: 'Re', label: 'Tail-Widerstand R_e', min: 1e3, max: 100e3, log: true, v: 10e3, fmt: v => U.eng(v, 'Ω') },
    { k: 'Uc', label: 'Gleichtakt-Störamplitude', min: 0.01, max: 3, log: true, v: 1, fmt: v => U.eng(v, 'V') },
    { k: 'Ud', label: 'Differenzsignal-Amplitude', min: 1e-3, max: 50e-3, log: true, v: 10e-3, fmt: v => U.eng(v, 'V') }
  ], draw);
  const wrap = document.createElement('div'); wrap.className = 'chips';
  $('c3a').after(wrap);
  U.chips(wrap, [{ k: 'R', label: 'Widerstand als Tail' }, { k: 'I', label: 'Stromquelle als Tail (r_o = 1 MΩ)' }], k => { tail = k; draw(); }, 'R');
  const N = 2000, T = 0.04;
  function calc() {
    const Rt = tail === 'I' ? 1e6 : s.Re;
    const Ad = -b * Rc / (2 * (Rb + rbe)), Ac = -b * Rc / (Rb + rbe + 2 * (1 + b) * Rt);
    return { Rt, Ad, Ac, K: Math.abs(Ad / Ac) };
  }
  const pin = U.canvas($('p3a'), 230, o => {
    const { ctx } = o; U.screen(ctx, o);
    const box = { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }; U.scopeFrame(ctx, box, 10, 8);
    const A = s.Uc + s.Ud, d = U.divStep(A, 3.6), dv = box.h / 8, cy = box.y + box.h / 2;
    [[1, SC.y1], [-1, SC.y2]].forEach(([sg, c]) => {
      ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let n = 0; n < N; n++) { const t = n / N * T; const v = s.Uc * Math.sin(2 * Math.PI * 50 * t) + sg * s.Ud / 2 * Math.sin(2 * Math.PI * 1000 * t); const x = box.x + box.w * n / (N - 1), y = cy - v / d * dv; n ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    });
    U.text(ctx, U.eng(d, 'V') + '/div · 4 ms/div', box.x + 6, box.y + 12, SC.txt, 'left', 12);
  });
  const pout = U.canvas($('p3b'), 230, o => {
    const { ctx } = o; U.screen(ctx, o);
    const r = calc();
    const box = { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }; U.scopeFrame(ctx, box, 10, 8);
    const A = Math.abs(r.Ad) * s.Ud + Math.abs(r.Ac) * s.Uc, d = U.divStep(A, 3.6), dv = box.h / 8, cy = box.y + box.h / 2;
    ctx.strokeStyle = 'rgba(207,216,214,.45)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.beginPath();
    for (let n = 0; n < N; n++) { const t = n / N * T; const v = r.Ad * s.Ud * Math.sin(2 * Math.PI * 1000 * t); const x = box.x + box.w * n / (N - 1), y = cy - v / d * dv; n ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = SC.y2; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let n = 0; n < N; n++) { const t = n / N * T; const v = r.Ad * s.Ud * Math.sin(2 * Math.PI * 1000 * t) + r.Ac * s.Uc * Math.sin(2 * Math.PI * 50 * t); const x = box.x + box.w * n / (N - 1), y = cy - v / d * dv; n ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    U.text(ctx, U.eng(d, 'V') + '/div · Gestrichelt: Ausgang ohne Störung', box.x + 6, box.y + 12, SC.txt, 'left', 12);
  });
  function draw() {
    const r = calc(), sig = Math.abs(r.Ad) * s.Ud, nz = Math.abs(r.Ac) * s.Uc;
    U.stats($('r3a'), [
      { v: r.Ad.toFixed(1), l: 'Differenzverstärkung einseitig A_d1' },
      { v: r.Ac.toPrecision(3), l: 'Gleichtaktverstärkung einseitig A_c1' },
      { v: (20 * Math.log10(r.K)).toFixed(1) + ' dB', l: 'K_CMR' },
      { v: U.eng(sig, 'V'), l: 'Signalamplitude im Ausgang', cls: 'ok' },
      { v: U.eng(nz, 'V'), l: 'Störamplitude im Ausgang', cls: nz > 0.1 * sig ? 'hot' : 'ok' },
      { v: (20 * Math.log10(sig / nz)).toFixed(1) + ' dB', l: 'Signal-Stör-Verhältnis am Ausgang' }
    ]);
    pin.redraw(); pout.redraw();
  }
  draw();
});
