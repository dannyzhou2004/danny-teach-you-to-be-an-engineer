/* 第 1 章：二极管伏安特性、三极管工作区 */
App.def('ch1', function () {
  const $ = id => document.getElementById(id), C = U.C;
  const k = 8.617e-5, EgK = 1.12 / k, T0 = 298.15, IS0 = 1e-14;
  const par = Tc => { const T = Tc + 273.15; return { UT: k * T, IS: IS0 * Math.pow(T / T0, 3) * Math.exp(EgK * (1 / T0 - 1 / T)) }; };

  /* ---- diode ---- */
  const d = U.controls($('c1a'), 'd1', [
    { k: 'I', label: 'Arbeitsstrom I_D', min: 0.1e-3, max: 20e-3, log: true, v: 5e-3, fmt: v => U.eng(v, 'A') },
    { k: 'T', label: 'Temperatur', min: 0, max: 100, step: 1, v: 25, fmt: v => v + ' °C' }
  ], () => dp.redraw());
  const dp = U.canvas($('p1a'), w => Math.max(260, Math.min(380, w * 0.45)), o => {
    const { ctx } = o, p = par(d.T), p25 = par(25);
    const Vd = p.UT * Math.log(d.I / p.IS + 1), rd = p.UT / d.I, V25 = p25.UT * Math.log(d.I / p25.IS + 1);
    U.stats($('r1a'), [
      { v: (Vd * 1000).toFixed(0) + ' mV', l: 'Durchlassspannung U_D' },
      { v: U.eng(rd, 'Ω'), l: 'Kleinsignalwiderstand r_d = U_T/I_D' },
      { v: (p.UT * 1000).toFixed(1) + ' mV', l: 'Temperaturspannung U_T = kT/q' },
      { v: ((Vd - V25) * 1000).toFixed(0) + ' mV', l: 'Änderung gegenüber 25 °C', cls: Math.abs(Vd - V25) > 0.03 ? 'hot' : '' }
    ]);
    const box = { x: 46, y: 10, w: o.w - 58, h: o.h - 38 };
    const F = U.frame(ctx, box, { xr: [0, 0.9], yr: [0, 20], xlabel: 'u_D / V', ylabel: 'i_D / mA' });
    F.clip();
    const curve = pp => { const a = []; for (let v = 0; v <= 0.9; v += 0.002) a.push([v, pp.IS * (Math.exp(v / pp.UT) - 1) * 1000]); return a; };
    if (d.T !== 25) U.path(ctx, F, curve(p25), C.line, 2);
    U.path(ctx, F, [[0, 0], [0.7, 0], [0.7, 20]], C.mut, 1.5, [2, 4]);
    U.path(ctx, F, curve(p), C.teal, 2.5);
    const sl = 1000 / rd; U.path(ctx, F, [[Vd - d.I * 1000 / sl, 0], [Vd + (20 - d.I * 1000) / sl, 20]], C.claret, 1.6, [10, 5]);
    U.dot(ctx, F, Vd, d.I * 1000, C.claret, 6);
    F.unclip();
    U.text(ctx, 'Konstantspannungsmodell 0,7 V', F.X(0.7) - 6, F.Y(17), C.mut, 'right', 12);
    if (d.T !== 25) U.text(ctx, '25 °C', F.X(V25 - 0.005), F.Y(18), C.mut, 'right', 12);
    o.cv.setAttribute('aria-label', `Diodenkennlinie, bei I_D=${U.eng(d.I, 'A')} ist U_D=${(Vd * 1000).toFixed(0)} mV`);
  });

  /* ---- BJT region ---- */
  const VCC = 12;
  const b = U.controls($('c1b'), 'b1', [
    { k: 'Rb', label: 'R_B', min: 50e3, max: 2e6, log: true, v: 470e3, fmt: v => U.eng(v, 'Ω') },
    { k: 'Rc', label: 'R_C', min: 500, max: 10e3, log: true, v: 3e3, fmt: v => U.eng(v, 'Ω') },
    { k: 'beta', label: 'β', min: 30, max: 300, step: 1, v: 100, fmt: v => String(v) }
  ], () => bp.redraw());
  const bp = U.canvas($('p1b'), w => Math.max(260, Math.min(380, w * 0.45)), o => {
    const { ctx } = o;
    const IB = Math.max(0, (VCC - 0.7) / b.Rb), Icsat = (VCC - 0.3) / b.Rc, bI = b.beta * IB;
    let IC, UCE, reg, cls;
    if (IB <= 0) { IC = 0; UCE = VCC; reg = 'Sperrbereich'; cls = 'mid'; }
    else if (bI >= Icsat) { IC = Icsat; UCE = 0.3; reg = 'Sättigungsbereich'; cls = 'bad'; }
    else { IC = bI; UCE = VCC - IC * b.Rc; reg = 'Verstärkerbereich'; cls = ''; }
    U.stats($('r1b'), [
      { v: U.eng(IB, 'A'), l: 'I_B = (V_CC − 0.7)/R_B' },
      { v: U.eng(bI, 'A'), l: 'β·I_B (Verstärkung angenommen)' },
      { v: U.eng(Icsat, 'A'), l: 'I_C(sat) = (V_CC − 0.3)/R_C' },
      { v: U.eng(IC, 'A'), l: 'Tatsächliches I_C' },
      { v: UCE.toFixed(2) + ' V', l: 'U_CE' },
      { v: `<span class="badge ${cls}">${reg}</span>`, l: bI >= Icsat ? 'β·I_B > I_C(sat) → Sättigung' : 'U_CE > 0,3 V → Verstärkung' }
    ]);
    const ymax = Math.max(Icsat, bI) * 1000 * 1.15 || 1;
    const box = { x: 46, y: 10, w: o.w - 58, h: o.h - 38 };
    const F = U.frame(ctx, box, { xr: [0, VCC * 1.05], yr: [0, ymax], xlabel: 'u_CE / V', ylabel: 'i_C / mA' });
    F.clip();
    ctx.fillStyle = 'rgba(153,15,61,.10)'; ctx.fillRect(box.x, box.y, F.X(0.3) - box.x, box.h);
    const dI = U.nice(ymax / 1000 / b.beta / 5);
    for (let j = 1; j <= 10; j++) {
      const ib = j * dI; if (b.beta * ib * 1000 > ymax) break;
      const pts = []; for (let v = 0; v <= VCC * 1.05; v += 0.04) pts.push([v, b.beta * ib * Math.tanh(v / 0.1) * 1000]);
      U.path(ctx, F, pts, C.mut, 1.1); U.text(ctx, U.eng(ib, 'A'), F.X(VCC * 1.04), F.Y(b.beta * ib * 1000) - 8, C.mut, 'right', 11);
    }
    const pts = []; for (let v = 0; v <= VCC * 1.05; v += 0.04) pts.push([v, bI * Math.tanh(v / 0.1) * 1000]);
    U.path(ctx, F, pts, C.gold, 2.5);
    U.path(ctx, F, [[VCC, 0], [0, VCC / b.Rc * 1000]], C.claret, 2);
    U.dot(ctx, F, UCE, IC * 1000, C.teal, 7);
    F.unclip();
    U.text(ctx, 'Sättigungsbereich', F.X(0.3) + 4, box.y + 30, C.claret, 'left', 12, 600);
    U.text(ctx, 'Lastgerade', F.X(VCC * 0.72), F.Y(VCC * 0.28 / b.Rc * 1000) - 12, C.claret, 'left', 12, 600);
    U.text(ctx, 'i_B = ' + U.eng(IB, 'A'), box.x + box.w - 6, F.Y(Math.min(bI * 1000, ymax * 0.95)) + 12, C.gold, 'right', 12, 600);
  });
});
