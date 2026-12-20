/* 第 5 章：波特图、密勒效应 */
App.def('ch5', function () {
  const $ = id => document.getElementById(id), C = U.C;
  const s = U.controls($('c5a'), 'b5', [
    { k: 'Am', label: 'Mittelbandverstärkung', min: 0, max: 80, step: 1, v: 40, fmt: v => v + ' dB' },
    { k: 'fL', label: 'Untere Grenzfrequenz f_L', min: 1, max: 10e3, log: true, v: 20, fmt: v => U.eng(v, 'Hz') },
    { k: 'fH', label: 'Obere Grenzfrequenz f_H', min: 1e3, max: 10e6, log: true, v: 200e3, fmt: v => U.eng(v, 'Hz') },
    { k: 'fp', label: 'Sondenfrequenz', min: 0.1, max: 100e6, log: true, v: 2e6, fmt: v => U.eng(v, 'Hz') }
  ], draw);
  const H = f => { const re1 = 1, im1 = -s.fL / f, re2 = 1, im2 = f / s.fH; const m = Math.pow(10, s.Am / 20) / (Math.hypot(re1, im1) * Math.hypot(re2, im2)); const ph = -180 - Math.atan2(im1, re1) * 180 / Math.PI - Math.atan2(im2, re2) * 180 / Math.PI; return { db: 20 * Math.log10(m), ph }; };
  const fr = [0.1, 1e8];
  const mag = U.canvas($('p5a'), 260, o => {
    const { ctx } = o, box = { x: 44, y: 10, w: o.w - 54, h: o.h - 36 };
    const F = U.frame(ctx, box, { xr: fr, yr: [-40, 100], xlog: true, xlabel: 'f / Hz', yticks: [-40, -20, 0, 20, 40, 60, 80, 100], fx: v => U.eng(v, '').replace(' ', '') });
    F.clip();
    const pts = []; for (let e = -1; e <= 8; e += 0.01) { const f = Math.pow(10, e); pts.push([f, H(f).db]); }
    const asy = [[fr[0], s.Am + 20 * Math.log10(fr[0] / s.fL)], [s.fL, s.Am], [s.fH, s.Am], [fr[1], s.Am - 20 * Math.log10(fr[1] / s.fH)]];
    U.path(ctx, F, asy, C.mut, 1.6, [6, 5]); U.path(ctx, F, pts, C.claret, 2.5);
    U.path(ctx, F, [[s.fp, -40], [s.fp, 100]], C.teal, 1.5); U.dot(ctx, F, s.fp, H(s.fp).db, C.teal, 6);
    F.unclip();
  });
  const pha = U.canvas($('p5b'), 260, o => {
    const { ctx } = o, box = { x: 50, y: 10, w: o.w - 60, h: o.h - 36 };
    const F = U.frame(ctx, box, { xr: fr, yr: [-270, -90], xlog: true, xlabel: 'f / Hz', yticks: [-270, -225, -180, -135, -90], fx: v => U.eng(v, '').replace(' ', '') });
    F.clip();
    const pts = []; for (let e = -1; e <= 8; e += 0.01) { const f = Math.pow(10, e); pts.push([f, H(f).ph]); }
    const asy = [[fr[0], -90], [s.fL / 10, -90], [s.fL * 10, -180], [s.fH / 10, -180], [s.fH * 10, -270], [fr[1], -270]];
    U.path(ctx, F, asy, C.mut, 1.6, [6, 5]); U.path(ctx, F, pts, C.claret, 2.5);
    U.path(ctx, F, [[s.fp, -270], [s.fp, -90]], C.teal, 1.5); U.dot(ctx, F, s.fp, H(s.fp).ph, C.teal, 6);
    F.unclip();
  });
  function draw() {
    const h = H(s.fp);
    U.stats($('r5a'), [
      { v: h.db.toFixed(1) + ' dB', l: '20lg|A_u| bei der Sonde' },
      { v: h.ph.toFixed(1) + '°', l: 'Phase bei der Sonde (Mittelband −180°)' },
      { v: (h.db - s.Am).toFixed(1) + ' dB', l: 'Relativ zum Mittelband' },
      { v: U.eng(s.fH - s.fL, 'Hz'), l: 'Bandbreite f_H − f_L' }
    ]);
    mag.redraw(); pha.redraw();
  }
  draw();

  /* miller */
  const m = U.controls($('c5b'), 'm5', [{ k: 'RL', label: "R_L'", min: 100, max: 10e3, log: true, v: 2500, fmt: v => U.eng(v, 'Ω') }], mill);
  function mill() {
    const gm = 1e-3 / 0.026, rbe = 100 / gm, K = gm * m.RL, CM = (1 + K) * 2e-12, Ct = 20e-12 + CM, R = rbe * 700 / (rbe + 700), fH = 1 / (2 * Math.PI * R * Ct), A = rbe / (700 + rbe) * K;
    U.stats($('r5b'), [
      { v: K.toFixed(1), l: '|K| = g_m·R_L\'' },
      { v: U.eng(CM, 'F'), l: 'Miller-Kapazität (1+|K|)·C_μ', cls: 'hot' },
      { v: U.eng(Ct, 'F'), l: 'Gesamte Eingangskapazität C_π\'' },
      { v: U.eng(fH, 'Hz'), l: 'Obere Grenzfrequenz f_H' },
      { v: A.toFixed(1), l: '|A_usm|' },
      { v: U.eng(A * fH, 'Hz'), l: 'Gain-Bandwidth-Produkt (GBW)' }
    ]);
  }
  mill();
});
