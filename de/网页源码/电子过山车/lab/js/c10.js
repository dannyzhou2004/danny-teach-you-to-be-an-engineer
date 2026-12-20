/* 第 10 章：整流、滤波、稳压 */
App.def('ch10', function () {
  const $ = id => document.getElementById(id), C = U.C;
  const regs = { r7805: { n: '7805 (5 V, Dropout 2 V)', U: 5, d: 2 }, r7812: { n: '7812 (12 V, Dropout 2 V)', U: 12, d: 2 }, ldo: { n: 'LDO 3,3 V (Dropout 0,3 V)', U: 3.3, d: 0.3 }, none: { n: 'Ungeregelt', U: null, d: 0 } };
  let reg = regs.r7805;
  U.chips($('k10'), Object.keys(regs).map(k => ({ k, label: regs[k].n })), k => { reg = regs[k]; p.redraw(); }, 'r7805');
  const s = U.controls($('c10a'), 'v10', [
    { k: 'U2', label: 'Sekundärspannung U_2 (Effektivwert)', min: 5, max: 24, step: 0.5, v: 9, fmt: v => v.toFixed(1) + ' V' },
    { k: 'C', label: 'Glättungskondensator', min: 100e-6, max: 10e-3, log: true, v: 1000e-6, fmt: v => U.eng(v, 'F') },
    { k: 'I', label: 'Laststrom', min: 10e-3, max: 2, log: true, v: 0.5, fmt: v => U.eng(v, 'A') }
  ], () => p.redraw());
  const p = U.canvas($('p10a'), 330, o => {
    const { ctx } = o, f = 50, Vd = 1.6, dt = 20e-6, Tsh = 0.06;
    const pk = Math.SQRT2 * s.U2;
    let vc = pk - Vd; const t = [], vr = [], vcs = [], vo = [];
    for (let i = 0; i < Math.round((0.04 + Tsh) / dt); i++) {
      const tt = i * dt, r = Math.abs(pk * Math.sin(2 * Math.PI * f * tt));
      vc -= s.I * dt / s.C; if (vc < 0) vc = 0;
      if (r - Vd > vc) vc = r - Vd;
      if (tt >= 0.04) { t.push((tt - 0.04) * 1000); vr.push(Math.max(0, r - Vd)); vcs.push(vc); vo.push(reg.U == null ? vc : Math.min(reg.U, Math.max(0, vc - reg.d))); }
    }
    const vmax = Math.max(...vcs), vmin = Math.min(...vcs), avg = vcs.reduce((a, b) => a + b, 0) / vcs.length;
    const box = { x: 44, y: 10, w: o.w - 54, h: o.h - 36 };
    const F = U.frame(ctx, box, { xr: [0, Tsh * 1000], yr: [0, pk * 1.4], xlabel: 't / ms', ylabel: 'u / V' });
    F.clip();
    U.path(ctx, F, t.map((x, i) => [x, vr[i]]), C.mut, 1.4, [4, 4]);
    U.path(ctx, F, t.map((x, i) => [x, vcs[i]]), C.teal, 2.6);
    if (reg.U != null) { U.path(ctx, F, [[0, reg.U + reg.d], [Tsh * 1000, reg.U + reg.d]], C.gold, 1.4, [8, 5]); U.path(ctx, F, t.map((x, i) => [x, vo[i]]), C.claret, 2.8); }
    F.unclip();
    U.text(ctx, 'Gestrichelt: Brückengleichrichter-Ausgang (ohne Kondensator)', box.x + box.w - 8, box.y + 12, C.mut, 'right', 12);
    U.text(ctx, 'Türkis: Kondensatorspannung', box.x + box.w - 8, box.y + 30, C.teal, 'right', 12, 600);
    if (reg.U != null) { U.text(ctx, 'Rot: geregelter Ausgang; gelb gestrichelt: Ausgang + Dropout', box.x + box.w - 8, box.y + 48, C.claret, 'right', 12, 600); }
    const ok = reg.U == null || vmin >= reg.U + reg.d - 1e-6;
    const Pd = reg.U == null ? 0 : (avg - Math.min(reg.U, avg)) * s.I;
    U.stats($('r10a'), [
      { v: pk.toFixed(1) + ' V', l: 'Spitzenwert √2·U_2' },
      { v: avg.toFixed(2) + ' V', l: 'Mittelwert nach der Glättung (≈1,2U_2 unter Last)' },
      { v: (vmax - vmin).toFixed(2) + ' V', l: 'Welligkeit Spitze-Spitze (Schätzung I/2fC = ' + (s.I / (2 * f * s.C)).toFixed(2) + ' V)', cls: (vmax - vmin) > 0.2 * avg ? 'hot' : '' },
      { v: vmin.toFixed(2) + ' V', l: 'Welligkeitsfuß' },
      reg.U == null ? { v: '—', l: 'Verlustleistung des Reglers' } : { v: U.eng(Pd, 'W'), l: 'Verlustleistung des Reglers (U_I − U_O)·I', cls: Pd > 1 ? 'hot' : '' },
      reg.U == null ? { v: '—', l: 'Wirkungsgrad' } : { v: (reg.U / avg * 100).toFixed(0) + '%', l: 'Wirkungsgrad des Linearreglers U_O/U_I' },
      { v: `<span class="badge ${ok ? '' : 'bad'}">${ok ? 'Ausgang stabil' : 'Fuß unter Dropout, Ausgang bricht ein'}</span>`, l: reg.n }
    ]);
  });
});
