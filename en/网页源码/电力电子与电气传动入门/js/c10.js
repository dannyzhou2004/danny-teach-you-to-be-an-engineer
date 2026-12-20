/* ch10: PMSM — torque-speed envelope, dq current and voltage limits */
App.def('ch10', root => {
  M3D.mount(document.getElementById('m3-ch10'), 'pm');
  const C = U.C, p = 4, psi = 0.1, L = 1e-3, Imax = 100, psiL = psi / L, Kt = 1.5 * p * psi;
  const wel = n => n * 2 * Math.PI / 60 * p;
  function best(n, Ud) {
    const w = wel(n), Rv = w > 0 ? Ud / Math.sqrt(3) / (w * L) : 1e9;
    let bi = -1, bd = 0;
    for (let j = 0; j <= 600; j++) {
      const id = -Imax * j / 600;
      const v2 = Rv * Rv - (id + psiL) ** 2;
      if (v2 < 0) continue;
      const iq = Math.min(Math.sqrt(Math.max(0, Imax * Imax - id * id)), Math.sqrt(v2));
      if (iq > bi + 1e-9) { bi = iq; bd = id; }
    }
    return bi < 0 ? { id: 0, iq: 0, ok: false, Rv } : { id: bd, iq: bi, ok: true, Rv };
  }
  const nb = Ud => { const w = Ud / Math.sqrt(3) / Math.sqrt(psi * psi + (L * Imax) ** 2); return w / p * 60 / (2 * Math.PI); };

  const sa = U.controls(document.getElementById('c10a'), 'c10a', [
    { k: 'Ud', label: 'DC-link voltage U<sub>d</sub>', min: 150, max: 600, step: 10, v: 300, fmt: v => v + ' V' },
    { k: 'n', label: 'Speed n', min: 0, max: 10000, step: 50, v: 5000, fmt: v => v + ' r/min' }
  ], () => pa.redraw());
  const pa = U.canvas(document.getElementById('p10a'), w => Math.max(360, Math.min(460, w * 0.45)), o => {
    const ctx = o.ctx, H = (o.h - 24) / 3;
    const pts = { M: [], P: [], id: [] };
    for (let n = 0; n <= 10000; n += 50) { const b = best(n, sa.Ud); pts.M.push([n, Kt * b.iq]); pts.P.push([n, Kt * b.iq * n * 2 * Math.PI / 60 / 1000]); pts.id.push([n, b.id]); }
    const base = nb(sa.Ud), cur = best(sa.n, sa.Ud);
    const strips = [
      { k: 'M', yr: [0, 70], l: 'Mmax / N·m', c: C.red, yt: [0, 30, 60] },
      { k: 'P', yr: [0, U.nice(Math.max(...pts.P.map(q => q[1])) * 1.2)], l: 'Pmax / kW', c: C.blue },
      { k: 'id', yr: [-110, 10], l: 'id / A', c: C.gold, yt: [-100, -50, 0] }
    ];
    strips.forEach((s, j) => {
      const F = U.frame(ctx, { x: 56, y: 8 + j * H, w: o.w - 68, h: H - 16 }, { xr: [0, 10000], yr: s.yr, noxlab: j < 2, xlabel: j === 2 ? 'n / (r/min)' : '', ylabel: s.l, yticks: s.yt, ny: 3, axes0: true });
      ctx.save(); ctx.fillStyle = C.gold; ctx.globalAlpha = .07; ctx.fillRect(F.X(Math.min(base, 10000)), F.box.y, F.X(10000) - F.X(Math.min(base, 10000)), F.box.h); ctx.restore();
      F.clip(); U.path(ctx, F, pts[s.k], s.c, 2.6); U.vline(ctx, F, base, C.mut, [4, 4], 1.2); U.vline(ctx, F, sa.n, C.ink, [2, 3], 1.2); F.unclip();
      const v = s.k === 'M' ? Kt * cur.iq : s.k === 'P' ? Kt * cur.iq * sa.n * 2 * Math.PI / 60 / 1000 : cur.id;
      U.dot(ctx, F, sa.n, v, s.c, 5);
      if (j === 0) { U.text(ctx, 'Constant-torque region', F.X(base / 2), F.box.y + F.box.h - 12, C.mut, 'center', 12, 700); if (base < 9000) U.text(ctx, 'Field-weakening region', F.X((base + 10000) / 2), F.box.y + 12, C.gold, 'center', 12, 700); }
    });
    U.stats(document.getElementById('r10a'), [
      { v: nb(sa.Ud).toFixed(0) + ' r/min', l: 'Base speed' },
      { v: cur.ok ? (Kt * cur.iq).toFixed(1) + ' N·m' : 'Beyond range', l: 'Maximum torque at this speed', cls: 'hot' },
      { v: cur.ok ? (Kt * cur.iq * sa.n * 2 * Math.PI / 60 / 1000).toFixed(1) + ' kW' : '—', l: 'Maximum power at this speed', cls: 'ok' },
      { v: U.f(cur.id, 0) + ' A', l: 'Required id' },
      { v: cur.iq.toFixed(0) + ' A', l: 'iq' }
    ]);
  });

  /* ---- dq plane ---- */
  const sb = U.controls(document.getElementById('c10b'), 'c10b', [
    { k: 'n', label: 'Speed n', min: 0, max: 10000, step: 50, v: 4500, fmt: v => v + ' r/min' },
    { k: 'M', label: 'Torque reference M*', min: 0, max: 60, step: 1, v: 40, fmt: v => v + ' N·m' }
  ], () => pb.redraw());
  const pb = U.canvas(document.getElementById('p10b'), w => Math.max(280, Math.min(380, w * 0.95)), o => {
    const ctx = o.ctx, Ud = 300, w = wel(sb.n), Rv = w > 0 ? Ud / Math.sqrt(3) / (w * L) : 1e9;
    const xr = [-230, 60], ys = (o.w - 60) / (xr[1] - xr[0]), yr = [-10, (o.h - 40) / ys - 10];
    const box = { x: 46, y: 10, w: o.w - 60, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr, yr, axes0: true, xlabel: 'id / A', ylabel: 'iq / A', xticks: [-200, -100, 0], yticks: [0, 50, 100] });
    const circ = (cx, cy, r, col, w, fill) => { ctx.save(); ctx.beginPath(); ctx.arc(F.X(cx), F.Y(cy), Math.abs(F.X(cx + r) - F.X(cx)), 0, 7); if (fill) { ctx.fillStyle = col; ctx.globalAlpha = .1; ctx.fill(); ctx.globalAlpha = 1; } ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.restore(); };
    F.clip();
    circ(0, 0, Imax, C.mut, 2, true);
    if (Rv < 2000) circ(-psiL, 0, Rv, C.blue, 2.4, true);
    U.vline(ctx, F, 0, C.ink, [5, 4], 1.4);
    const iqs = sb.M / Kt; U.hline(ctx, F, iqs, C.red, [5, 4], 1.4);
    let pt, msg, ok = true;
    if (psiL ** 2 + iqs ** 2 <= Rv ** 2 && iqs <= Imax) { pt = [0, iqs]; msg = 'The voltage circle is still large, so i<sub>d</sub> = 0 is enough (MTPA). Torque per ampere is maximized and copper loss is minimized.'; }
    else if (Rv >= iqs && (-psiL + Math.sqrt(Rv * Rv - iqs * iqs)) ** 2 + iqs * iqs <= Imax * Imax) { pt = [-psiL + Math.sqrt(Rv * Rv - iqs * iqs), iqs]; msg = 'The voltage circle blocks the i<sub>d</sub> = 0 point: we can only move left along the constant-torque line (negative i<sub>d</sub>) until we are inside the voltage circle. This is field weakening. The current magnitude increases while the torque stays the same.'; }
    else { const b = best(sb.n, Ud); pt = [b.id, b.iq]; ok = false; msg = 'At this speed, the constant-torque line is not reachable inside the overlap of the current circle and voltage circle: the torque command exceeds the motor’s capability at this speed, so only the maximum torque at the intersection of the two circles can be produced.'; }
    U.path(ctx, F, [[0, 0], pt], C.red, 3);
    F.unclip();
    U.dot(ctx, F, pt[0], pt[1], ok ? C.red : C.gold, 7);
    U.text(ctx, 'Current limit', F.X(Imax * 0.72), F.Y(Imax * 0.72) - 6, C.mut, 'left', 12, 700);
    if (Rv < 2000) U.text(ctx, 'Voltage limit', F.X(-psiL), F.Y(Math.min(Rv, yr[1] - 15)) + (Rv > yr[1] - 15 ? 14 : -8), C.blue, 'center', 12, 700);
    U.text(ctx, 'Constant-torque line', box.x + box.w - 4, F.Y(iqs) - 8, C.red, 'right', 12, 700);
    document.getElementById('t10b').innerHTML = msg;
    U.stats(document.getElementById('r10b'), [
      { v: U.f(pt[0], 1) + ' A', l: 'id' },
      { v: pt[1].toFixed(1) + ' A', l: 'iq' },
      { v: Math.hypot(pt[0], pt[1]).toFixed(1) + ' A', l: 'Current magnitude' },
      { v: (Kt * pt[1]).toFixed(1) + ' N·m', l: 'Actual torque', cls: ok ? 'ok' : 'hot' },
      { v: Rv < 2000 ? Rv.toFixed(0) + ' A' : '∞', l: 'Voltage-circle radius Umax/(ωL)' }
    ]);
  });

  U.quiz(document.getElementById('q10'), [
    { q: 'For a surface-mounted PMSM (L_d = L_q), the electromagnetic torque depends only on which quantity?', o: ['i_d', 'i_q', 'Current magnitude', 'Speed'], a: 1, why: 'M = 1.5·p·[ψ_PM·i_q + (L_d − L_q)·i_d·i_q]; when L_d = L_q the second term is zero, leaving only ψ_PM·i_q.' },
    { q: 'Why inject negative i_d at high speed?', o: ['Increase torque', 'Partly cancel the permanent-magnet flux linkage and reduce terminal voltage', 'Reduce copper loss', 'Reverse the motor'], a: 1, why: 'Terminal voltage is approximately ω·|ψ|. When the speed is high enough that the supply voltage can no longer sustain it, negative i_d reduces ψ_d = L_d·i_d + ψ_PM, bringing the voltage down so the motor can continue to speed up.' },
    { q: 'What happens to the maximum torque the motor can produce after speed exceeds base speed?', o: ['Remains constant', 'Decreases', 'Increases', 'Becomes zero'], a: 1, why: 'Negative i_d uses up part of the current budget, leaving less for i_q, so torque decreases; power stays roughly constant (constant-power region).' }
  ]);
});
