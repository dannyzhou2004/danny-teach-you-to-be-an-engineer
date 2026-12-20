/* ch6: separately excited DC machine — three speed control methods, operating range */
App.def('ch6', root => {
  M3D.mount(document.getElementById('m3-ch6'), 'dc');
  const C = U.C, RA = 1, k0 = 1.4, UN = 220, IN = 15;
  const rpm = w => w * 60 / (2 * Math.PI);
  const set = U.chips(document.getElementById('k6a'), [{ k: 'n', label: 'Rated' }, { k: 'u', label: 'Voltage control 110 V' }, { k: 'r', label: 'Series resistance 3 Ω' }, { k: 'f', label: 'Field weakening 70 %' }], k => {
    const P = { n: { U: 220, Rv: 0, phi: 1 }, u: { U: 110, Rv: 0, phi: 1 }, r: { U: 220, Rv: 3, phi: 1 }, f: { U: 220, Rv: 0, phi: 0.7 } };
    sa.set(Object.assign({ ML: 21 }, P[k]));
  }, 'n');
  const sa = U.controls(document.getElementById('c6a'), 'c6a', [
    { k: 'U', label: 'Armature voltage U<sub>A</sub>', min: 0, max: 220, step: 1, v: 220, fmt: v => v + ' V' },
    { k: 'Rv', label: 'Series resistance R<sub>V</sub>', min: 0, max: 10, step: 0.1, v: 0, fmt: v => v.toFixed(1) + ' Ω' },
    { k: 'phi', label: 'Flux Φ/Φ<sub>N</sub>', min: 0.4, max: 1, step: 0.01, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' },
    { k: 'ML', label: 'Load torque M<sub>L</sub>', min: 0, max: 30, step: 0.5, v: 21, fmt: v => v + ' N·m' }
  ], () => draw());
  const pa = U.canvas(document.getElementById('p6a'), w => Math.max(260, Math.min(360, w * 0.7)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 60], yr: [0, 3000], xlabel: 'M / N·m', ylabel: 'n / (r/min)' });
    const k = k0 * sa.phi, R = RA + sa.Rv;
    const nat = [0, 60].map(M => [M, rpm((UN - RA * M / k0) / k0)]);
    const cur = [0, 60].map(M => [M, rpm((sa.U - R * M / k) / k)]);
    F.clip(); U.path(ctx, F, nat, C.mut, 1.8, [6, 4]); U.path(ctx, F, cur, C.red, 2.8); U.vline(ctx, F, sa.ML, C.ink, null, 2.6);
    U.vline(ctx, F, k * IN, C.line, [3, 4], 1.2); F.unclip();
    U.text(ctx, 'I = IN', F.X(k * IN) + 4, box.y + box.h - 10, C.mut, 'left', 11);
    const w = (sa.U - R * sa.ML / k) / k;
    if (w > 0) U.dot(ctx, F, sa.ML, rpm(w), C.blue, 7);
  });
  function draw() {
    pa.redraw();
    const k = k0 * sa.phi, I = sa.ML / k, w = (sa.U - (RA + sa.Rv) * I) / k;
    const Pin = sa.U * I, Pa = RA * I * I, Pv = sa.Rv * I * I, Pm = Math.max(0, sa.ML * w);
    const run = w > 0;
    U.stats(document.getElementById('r6a'), [
      { v: rpm(sa.U / k).toFixed(0), l: 'Ideal no-load speed n0 / (r/min)' },
      { v: run ? rpm(w).toFixed(0) : 'Stalled', l: 'Operating-point speed n / (r/min)', cls: run ? 'ok' : 'hot' },
      { v: I.toFixed(1) + ' A', l: 'Armature current IA', cls: I > IN * 1.01 ? 'hot' : '' },
      { v: (Pin / 1000).toFixed(2) + ' kW', l: 'Input power UA·IA' },
      { v: run && Pin > 0 ? (Pm / Pin * 100).toFixed(0) + ' %' : '—', l: 'Efficiency (armature circuit only)', cls: run && Pm / Pin < 0.7 ? 'hot' : '' }
    ]);
    const rows = Pin > 0 ? [['Mechanical output', Pm / Pin, 'var(--blue)'], ['Armature resistance R<sub>A</sub> heating', Pa / Pin, 'var(--red)'], ['Series resistance R<sub>V</sub> heating', Pv / Pin, 'var(--gold)']] : [];
    document.getElementById('b6a').innerHTML = rows.map(r => `<div style="display:grid;grid-template-columns:9.5em minmax(0,1fr) 3.5em;gap:8px;align-items:center;margin:8px 0"><span>${r[0]}</span><div style="background:var(--panel);height:22px"><div style="width:${Math.min(100, r[1] * 100).toFixed(1)}%;height:100%;background:${r[2]}"></div></div><b style="text-align:right">${(r[1] * 100).toFixed(0)}%</b></div>`).join('');
    let t;
    if (!run) t = 'Voltage is too low or resistance too high: the motor cannot even start under the load torque (it stalls), and all input electrical energy turns into heat in the resistors.';
    else if (I > IN * 1.01) t = `After the flux is weakened, producing ${sa.ML} N·m of torque requires ${I.toFixed(1)} A, exceeding the rated current of 15 A: continuous operation would overheat. In the field-weakening region, load torque must be reduced at the same time; this is what “constant power” means.`;
    else if (sa.Rv > 0.05) t = `Series resistance makes the characteristic softer and drops the speed to ${rpm(w).toFixed(0)} r/min, but R<sub>V</sub> absorbs ${(Pv / Pin * 100).toFixed(0)}% of the input power. The lower the speed, the more is wasted.`;
    else if (sa.U < 219) t = `Voltage control shifts the characteristic without changing its slope: the speed drop under load is the same as at rated conditions, and the current is unchanged (${I.toFixed(1)} A); efficiency is essentially set only by the armature resistance. This is the ideal way to control speed, and power electronics makes it inexpensive.`;
    else t = 'Rated point: the dashed grey line is the natural characteristic. Drag the three parameters, or click a preset above.';
    document.getElementById('t6a').innerHTML = t;
  }
  draw();

  /* ---- operating range ---- */
  const wb = (UN - RA * IN) / k0;
  const sb = U.controls(document.getElementById('c6b'), 'c6b', [
    { k: 'n', label: 'Speed n', min: 0, max: 3500, step: 10, v: 2000, fmt: v => v + ' r/min' }
  ], () => pb.redraw());
  const at = n => {
    const w = n * 2 * Math.PI / 60;
    if (w <= wb) { const U = k0 * w + RA * IN; return { phi: 1, U, M: k0 * IN, P: k0 * IN * w }; }
    const kp = (UN - RA * IN) / w; return { phi: kp / k0, U: UN, M: kp * IN, P: kp * IN * w };
  };
  const MN = k0 * IN, PN = MN * wb;
  const pb = U.canvas(document.getElementById('p6b'), w => Math.max(240, Math.min(300, w * 0.32)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 3500], yr: [0, 1.25], xlabel: 'n / (r/min)', ylabel: 'Per-unit value', yticks: [0, 0.25, 0.5, 0.75, 1] });
    const s = { M: [], P: [], phi: [], U: [] };
    for (let n = 0; n <= 3500; n += 20) { const a = at(n); s.M.push([n, a.M / MN]); s.P.push([n, a.P / PN]); s.phi.push([n, a.phi]); s.U.push([n, a.U / UN]); }
    const nb = rpm(wb);
    ctx.save(); ctx.fillStyle = C.blue; ctx.globalAlpha = .07; ctx.fillRect(F.X(0), box.y, F.X(nb) - F.X(0), box.h); ctx.fillStyle = C.gold; ctx.fillRect(F.X(nb), box.y, F.X(3500) - F.X(nb), box.h); ctx.restore();
    F.clip(); U.path(ctx, F, s.U, C.gold, 2, [6, 4]); U.path(ctx, F, s.phi, C.mut, 2, [2, 4]); U.path(ctx, F, s.P, C.blue, 2.6); U.path(ctx, F, s.M, C.red, 2.8); U.vline(ctx, F, sb.n, C.ink, [3, 3], 1.2); F.unclip();
    U.text(ctx, 'Voltage-control region (constant torque)', F.X(nb / 2), box.y + box.h - 12, C.blue, 'center', 13, 700);
    U.text(ctx, 'Field-weakening region (constant power)', F.X((nb + 3500) / 2), box.y + box.h - 12, C.gold, 'center', 13, 700);
    U.text(ctx, 'M_max'.replace('_', ''), F.X(3400), F.Y(at(3400).M / MN) - 10, C.red, 'right', 12, 700);
    U.text(ctx, 'P_max'.replace('_', ''), F.X(3400), F.Y(1) - 10, C.blue, 'right', 12, 700);
    U.text(ctx, 'UA', F.X(nb * 0.6), F.Y(at(nb * 0.6).U / UN) - 10, C.gold, 'center', 12, 700);
    U.text(ctx, 'Φ', F.X(3000), F.Y(at(3000).phi) + 14, C.mut, 'center', 12, 700);
    const a = at(sb.n);
    U.stats(document.getElementById('r6b'), [
      { v: rpm(wb).toFixed(0) + ' r/min', l: 'Base speed (rated voltage, rated flux, rated current)' },
      { v: a.U.toFixed(0) + ' V', l: 'Armature voltage UA' },
      { v: (a.phi * 100).toFixed(0) + ' %', l: 'Flux Φ/ΦN' },
      { v: a.M.toFixed(1) + ' N·m', l: 'Maximum torque (I = IN)', cls: 'hot' },
      { v: (a.P / 1000).toFixed(2) + ' kW', l: 'Maximum power', cls: 'ok' }
    ]);
  });

  U.quiz(document.getElementById('q6'), [
    { q: 'A separately excited DC motor drives a rated constant-torque load. If the armature voltage is reduced from 220 V to 110 V, to about what fraction of its original speed does the motor slow?', o: ['Exactly half', 'Slightly less than half', 'Slightly more than half', 'Unchanged'], a: 1, why: 'The ideal no-load speed is halved, but the speed drop under load Δn = R_A·I_A/(C_eΦ) stays the same, so (110 − 15)/(220 − 15) ≈ 0.46, slightly less than half.' },
    { q: 'With load torque unchanged, the flux is weakened to 70%. What happens to the steady-state armature current?', o: ['It drops to 70%', 'Unchanged', 'It rises to about 1.43 times', 'It becomes zero'], a: 2, why: 'Since M = kΦ·I_A and torque is unchanged while Φ decreases, the current must rise by a factor of 1/0.7 ≈ 1.43. So when weakening the field, reduce the load or the motor will overcurrent.' },
    { q: 'Which speed-control method wastes the most energy at low speed?', o: ['Armature voltage control', 'Armature series resistance', 'Field weakening', 'All three are the same'], a: 1, why: 'With series resistance, the current stays fixed by the load. The lower the speed, the larger the fraction of input power turned into heat in the resistor; efficiency is about n/n₀.' }
  ]);
});
