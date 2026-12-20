/* 第 2 章：三种组态对比、Q 点稳定 */
App.def('ch2', function () {
  const $ = id => document.getElementById(id), C = U.C, UT = 0.026;
  const s = U.controls($('c2a'), 'g2', [
    { k: 'I', label: 'I_CQ', min: 0.1e-3, max: 5e-3, log: true, v: 2e-3, fmt: v => U.eng(v, 'A') },
    { k: 'beta', label: 'β', min: 30, max: 300, step: 1, v: 100, fmt: v => String(v) },
    { k: 'R', label: 'R_c / R_e', min: 500, max: 20e3, log: true, v: 3e3, fmt: v => U.eng(v, 'Ω') },
    { k: 'RL', label: 'R_L', min: 50, max: 100e3, log: true, v: 3e3, fmt: v => U.eng(v, 'Ω') },
    { k: 'Rs', label: 'Signalquelle R_s', min: 10, max: 100e3, log: true, v: 1e3, fmt: v => U.eng(v, 'Ω') }
  ], () => p.redraw());
  const p = U.canvas($('p2a'), w => w < 600 ? 420 : 330, o => {
    const { ctx } = o, b = s.beta, rbe = 200 + (1 + b) * UT / (s.I * (1 + b) / b);
    const par = (a, c) => a * c / (a + c), RLp = par(s.R, s.RL);
    const cfg = [
      { n: 'Emitterschaltung', c: C.claret, Au: -b * RLp / rbe, Ri: rbe, Ro: s.R },
      { n: 'Kollektorschaltung', c: C.teal, Au: (1 + b) * RLp / (rbe + (1 + b) * RLp), Ri: rbe + (1 + b) * RLp, Ro: par(s.R, (rbe + s.Rs) / (1 + b)) },
      { n: 'Basisschaltung', c: C.gold, Au: b * RLp / rbe, Ri: rbe / (1 + b), Ro: s.R }
    ];
    cfg.forEach(c => c.Aus = c.Au * c.Ri / (c.Ri + s.Rs));
    const rows = [
      { t: '|A_u| Spannungsverstärkung', f: c => Math.abs(c.Au), r: [0.1, 1000], u: '', sgn: c => c.Au < 0 ? '−' : '+' },
      { t: '|A_us| mit R_s', f: c => Math.abs(c.Aus), r: [0.1, 1000], u: '', sgn: c => c.Aus < 0 ? '−' : '+' },
      { t: 'R_i Eingangswiderstand', f: c => c.Ri, r: [1, 1e7], u: 'Ω' },
      { t: 'R_o Ausgangswiderstand', f: c => c.Ro, r: [1, 1e7], u: 'Ω' }
    ];
    const lw = o.w < 600 ? 0 : 150, top = 8, gh = (o.h - top) / rows.length, bh = Math.min(18, (gh - 26) / 3);
    rows.forEach((r, i) => {
      const y0 = top + i * gh, x0 = lw + 4, W = o.w - x0 - 90;
      U.text(ctx, r.t, lw ? 0 : 0, y0 + (lw ? gh / 2 - 4 : 8), C.ink, 'left', 14, 600);
      const yb = y0 + (lw ? 4 : 20);
      cfg.forEach((c, j) => {
        const v = r.f(c), fr = Math.max(0, Math.min(1, Math.log(v / r.r[0]) / Math.log(r.r[1] / r.r[0])));
        const y = yb + j * (bh + 4);
        ctx.fillStyle = c.c; ctx.fillRect(x0, y, Math.max(2, fr * W), bh);
        U.text(ctx, c.n + '  ' + (r.sgn ? r.sgn(c) : '') + (r.u ? U.eng(v, r.u) : (v < 10 ? v.toFixed(3) : v.toFixed(1))), x0 + Math.max(2, fr * W) + 6, y + bh / 2, C.ink, 'left', 12);
      });
    });
    U.text(ctx, `r_be = ${U.eng(rbe, 'Ω')}, R_L' = ${U.eng(RLp, 'Ω')}`, o.w - 2, o.h - 14, C.mut, 'right', 12);
    o.cv.setAttribute('aria-label', cfg.map(c => `${c.n}: A_u ${c.Au.toFixed(2)}, R_i ${U.eng(c.Ri, 'Ω')}, R_o ${U.eng(c.Ro, 'Ω')}`).join('; '));
  });

  /* ---- stability ---- */
  const t = U.controls($('c2b'), 'q2', [
    { k: 'beta', label: 'β (25 °C)', min: 50, max: 300, step: 1, v: 100, fmt: v => String(v) },
    { k: 'T', label: 'Temperatur', min: -20, max: 100, step: 1, v: 25, fmt: v => v + ' °C' }
  ], () => q.redraw());
  const q = U.canvas($('p2b'), 250, o => {
    const { ctx } = o;
    const ube = 0.7 - 0.002 * (t.T - 25), bt = t.beta * (1 + 0.007 * (t.T - 25));
    const fixed = (be, u) => { const ic = be * (12 - u) / 565e3; return Math.min(ic, (12 - 0.3) / 3e3); };
    const div = (be, u) => { const ib = (3 - u) / (7.5e3 + (1 + be) * 1.2e3); return Math.min(be * ib, (12 - 0.3) / (3e3 + 1.2e3 * (1 + be) / be)); };
    const nf = fixed(100, 0.7), nd = div(100, 0.7), f1 = fixed(bt, ube), d1 = div(bt, ube);
    const items = [
      { n: 'Feste Vorspannung R_b = 565 kΩ', v: f1, n0: nf, uce: 12 - f1 * 3e3 },
      { n: 'Spannungsteiler-Vorspannung + R_e', v: d1, n0: nd, uce: 12 - d1 * (3e3 + 1.2e3 * (1 + bt) / bt) }
    ];
    const xmax = 4.2e-3, x0 = 4, W = o.w - 8;
    items.forEach((it, i) => {
      const y = 14 + i * 118;
      U.text(ctx, it.n, x0, y, C.ink, 'left', 15, 600);
      ctx.fillStyle = C.grid; ctx.fillRect(x0, y + 16, W, 30);
      const sat = it.uce < 0.35;
      ctx.fillStyle = sat ? C.claret : C.teal; ctx.fillRect(x0, y + 16, W * Math.min(1, it.v / xmax), 30);
      const xn = x0 + W * it.n0 / xmax; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(xn, y + 10); ctx.lineTo(xn, y + 52); ctx.stroke(); ctx.setLineDash([]);
      const ch = (it.v / it.n0 - 1) * 100;
      U.text(ctx, `I_CQ = ${U.eng(it.v, 'A')} (${ch >= 0 ? '+' : ''}${ch.toFixed(1)} %)  U_CEQ = ${Math.max(0.3, it.uce).toFixed(2)} V${sat ? '  gesättigt' : ''}`, x0, y + 66, sat ? C.claret : C.ink, 'left', 14);
      U.text(ctx, 'Gestrichelt: Auslegungswert für β = 100, 25 °C', x0, y + 86, C.mut, 'left', 12);
    });
  });

  if (window.mosInit) mosInit();
});
