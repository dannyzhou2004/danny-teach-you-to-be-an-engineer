/* 补充知识点（第四批）：V/f 控制、FOC 完整链路。依赖 extra.js 里的 X。 */

/* ===== V/f 控制：为什么电压要跟着频率走（第 9 章） ===== */
(function () {
  const UN = 1, FN = 50, K = 0.05;                     /* 以额定相电压为 1；额定电流下定子电阻压降 5 % */
  const Uf = (f, b) => f >= FN ? UN : UN * f / FN + b * UN * (1 - f / FN);
  const flux = (f, b, i) => Math.max(0, (Uf(f, b) - K * UN * i) / f) / ((UN - K * UN) / FN);
  window.VF = { Uf, flux };
  X.block('ch9', {
    id: 'x-vf', title: 'V/f control: why voltage has to follow frequency',
    why3: ['V/f control', ['Earlier we connected the induction machine to a 50 Hz grid. To change speed with a drive you must change the frequency; if you only lower the frequency and leave the voltage unchanged, the motor flux grows to several times its rated value, the core saturates and the current shoots up.', 'If the wind blows more slowly (lower frequency) while the sail stays the same size, the sail catches too much wind unless you adjust it.'], ['Flux is roughly proportional to U/f: to keep flux constant, voltage and frequency must change in proportion (U/f = constant). At very low frequency the stator resistance drop becomes a large share, so flux becomes too low and a "torque boost" must add some voltage. Above rated frequency the voltage cannot rise further, so flux actually falls (field weakening).', 'Halve the frequency and you must halve the voltage to keep the same "strength" of sail. At very low speed you need to give a bit more, or there is not enough force.'], ['Everyday life: simple variable-speed drives for inverter air-conditioner compressors and washing machines<br>', 'Factory / site: drives for fans and pumps (the most common use of V/f); adjusting "torque boost" and "base frequency" during commissioning']],
    how: 'Rated frequency 50 Hz, U/f kept constant. Drag "load current" and "torque boost" to see how the flux and maximum torque at each frequency compare with rated. The curve is flux relative to rated; below 1 means the motor "cannot quite manage" at that frequency.',
    ana: 'When wind speed drops, the sail must shrink in the same proportion to keep the same thrust. When the wind is very light, the boat\'s own friction is a larger share, so you must unfurl a bit more sail to compensate.',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="g2b"><div><div class="cap">Voltage U (fraction of rated)</div><div class="plot" id="${p}a"></div></div><div><div class="cap">Flux Φ (fraction of rated) = square root of maximum torque</div><div class="plot" id="${p}b"></div></div></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'i', label: 'Load current (fraction of rated)', min: 0, max: 1.5, step: 0.05, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' },
        { k: 'b', label: 'Torque boost (extra voltage at low frequency)', min: 0, max: 0.1, step: 0.005, v: 0, fmt: v => (v * 100).toFixed(1) + ' %' },
        { k: 'f', label: 'Operating frequency', min: 2, max: 100, step: 1, v: 5, fmt: v => v + ' Hz' }], draw);
      const C = U.C;
      const A = U.canvas(document.getElementById(p + 'a'), w => Math.max(200, Math.min(250, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 };
        const F = U.frame(ctx, box, { xr: [0, 100], yr: [0, 1.1], xticks: [0, 25, 50, 75, 100], yticks: [0, 0.5, 1], xlabel: 'f / Hz', ylabel: 'U / U_N'.replace('U_N', 'UN') });
        const a = [], l = []; for (let f = 1; f <= 100; f++) { a.push([f, Uf(f, st.b)]); l.push([f, Uf(f, 0)]); }
        F.clip(); U.path(ctx, F, l, C.mut, 2, [5, 4]); U.path(ctx, F, a, C.red, 2.6); F.unclip(); U.dot(ctx, F, st.f, Uf(st.f, st.b), C.gold, 6);
      });
      const B = U.canvas(document.getElementById(p + 'b'), w => Math.max(200, Math.min(250, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 };
        const F = U.frame(ctx, box, { xr: [0, 100], yr: [0, 1.4], xticks: [0, 25, 50, 75, 100], yticks: [0, 0.5, 1], xlabel: 'f / Hz', ylabel: 'Φ / ΦN' });
        const a = [], l = []; for (let f = 1; f <= 100; f++) { a.push([f, Math.min(1.4, flux(f, st.b, st.i))]); l.push([f, flux(f, 0, st.i)]); }
        F.clip(); U.hline(ctx, F, 1, C.mut, [6, 4]); U.path(ctx, F, l, C.mut, 2, [5, 4]); U.path(ctx, F, a, C.blue, 2.6); F.unclip(); U.dot(ctx, F, st.f, Math.min(1.4, flux(st.f, st.b, st.i)), C.gold, 6);
      });
      function draw() {
        const ph = flux(st.f, st.b, st.i);
        U.stats(document.getElementById(p + 's'), [{ l: 'Voltage at this frequency', v: (Uf(st.f, st.b) * 230).toFixed(0) + ' V (phase)' }, { l: 'Flux', v: (ph * 100).toFixed(0) + ' %', cls: ph < 0.85 || ph > 1.15 ? 'bad' : '' }, { l: 'Maximum torque (≈ flux²)', v: (ph * ph * 100).toFixed(0) + ' %', cls: ph * ph < 0.7 ? 'bad' : '' }]);
        A.redraw(); B.redraw();
      }
      draw();
    },
    guess: { q: 'With pure V/f control (U proportional to f, no torque boost), the motor carries rated current. At 5 Hz, roughly what fraction of rated is the flux?', opts: ['100 %, U/f is unchanged', 'About 53 %', 'About 10 %'], a: 1, why: 'At 5 Hz the voltage is only 23 V, and the stator resistance drop (about 11.5 V at rated current) takes half of it. Only about 11.5 V builds flux, so the flux is about 53 % of rated and maximum torque only about 28 %.' },
    tr: [['Load current 100 %, torque boost 0, operating frequency 5 Hz; read the flux', 'Flux about 53 %, maximum torque about 28 %: at low frequency with rated load the motor easily "cannot pull it".'], ['Increase torque boost to 5 %', 'Flux returns to 100 %: at rated current this exactly compensates the resistance drop.'], ['Keep torque boost at 5 % and drag load current to 0 (no load)', 'Flux rises to about 153 %: the compensation assumes rated current, but at no load there is no resistance drop, so all the extra voltage builds flux and strongly over-fluxes the motor (core saturation, higher no-load current). So torque boost must not be increased arbitrarily.']],
    ex: ['How much voltage is needed at 5 Hz?', 'Rated phase voltage 230 V at 50 Hz; at rated current the stator resistance drop is about 11.5 V. To carry rated current at 5 Hz with unchanged flux, how high must the voltage be set?', ['Pure proportional control: U = 230 × 5/50 = 23 V; subtract the 11.5 V stator resistance drop and only 11.5 V remains to build flux. At rated conditions each hertz corresponds to (230 − 11.5)/50 = 4.37 V, so 5 Hz should have 21.85 V; the flux is therefore only 11.5/21.85 ≈ 53 %.', 'To keep flux unchanged: U = U_N·f/f_N + ΔU(1 − f/f_N) = 23 + 11.5 × 0.9 = 33.4 V.', 'So the "torque boost" corresponds to 33.4 − 23 = 10.4 V (about 4.5 % of rated voltage).']]
  });
  X.mis('ch9', ['<b>Misconception: when a drive lowers the frequency, voltage falls in proportion and flux never changes.</b>At low frequency the stator resistance drop is a larger share, so flux drops below rated unless torque boost is added; above rated frequency the voltage is already at its limit and flux falls as 1/f.']);
  X.ref('ch9', '<b>Added: V/f control:</b>China: Chen Boshi, Automatic Control Systems for Electric Drives, variable-voltage variable-frequency control of induction motors (constant V/f, low-frequency compensation); Germany: Schröder, Elektrische Antriebe, U/f-Kennlinie and Spannungsanhebung; UK/US: Mohan, Electric Machines and Drives, constant volts/Hz control.');
})();

/* ===== FOC 一圈信号：从三相电流到 PWM（第 10 章） ===== */
(function () {
  const p4 = 4, psi = 0.1, Ld = 1e-3, Rs = 0.05, Ud = 300;
  const r3 = Math.sqrt(3), rad = Math.PI / 180;
  function foc(th, iq, n, id) {
    id = id || 0; const t = th * rad, c = Math.cos(t), s = Math.sin(t);
    const ia_a = id * c - iq * s, ib_a = id * s + iq * c;              /* 反 Park：i_α、i_β（稳态下实际电流 = 给定） */
    const ia = ia_a, ib = -ia_a / 2 + r3 / 2 * ib_a, ic = -ia - ib;
    const ial = ia, ibe = (ia + 2 * ib) / r3;                            /* Clarke */
    const d = ial * c + ibe * s, q = -ial * s + ibe * c;                 /* Park */
    const w = p4 * 2 * Math.PI * n / 60, ud = Rs * id - w * Ld * iq, uq = Rs * iq + w * (Ld * id + psi);
    const ua_ = ud * c - uq * s, ub_ = ud * s + uq * c;
    const ua = ua_, ub = -ua_ / 2 + r3 / 2 * ub_, uc = -ua - ub;
    const off = -(Math.max(ua, ub, uc) + Math.min(ua, ub, uc)) / 2;
    return { ia, ib, ic, ial, ibe, d, q, ud, uq, ual: ua_, ube: ub_, w, da: 0.5 + (ua + off) / Ud, db: 0.5 + (ub + off) / Ud, dc: 0.5 + (uc + off) / Ud, umax: Ud / r3 };
  }
  window.FOC = foc;
  const f = (v, d) => v.toFixed(d == null ? 1 : d).replace('-', '−');
  X.block('ch10', {
    id: 'x-foc', title: 'One signal round of FOC: from three-phase currents to PWM, and where each step was taught',
    why3: ['The complete FOC chain', ['We covered sampling, Clarke/Park, the current loop, SVPWM and the inverter bridge separately, but how are they connected into one loop inside the controller? Studied piece by piece, they do not connect, so you do not know what "FOC" actually is.', 'You know all the parts, but still do not see how the whole machine turns.'], ['FOC (field-oriented control) connects these blocks into a pipeline: measure three-phase currents → Clarke to α, β → Park with rotor angle to d, q (AC becomes DC) → two PI current loops compute u_d, u_q → inverse Park → SVPWM computes three-phase duty cycles → inverter bridge. It runs one round every 50–100 µs.', 'First turn three wobbling quantities into two steady ones. Adjust with "correct by the amount it is off", then transform back to push the motor. Do this again at every instant.'], ['Everyday life: electric vehicles, compressor control in inverter air conditioners, drone gimbal motors<br>', 'Factory / site: servo drives and the "vector control" mode of VFDs; "auto-tuning" means measuring the motor parameters in this chain']],
    how: 'Permanent-magnet synchronous machine (p = 4, ψ_PM = 0.1 V·s, L = 1 mH, R = 0.05 Ω, DC link 300 V, i_d = 0). Drag i_q and speed, and let the rotor angle turn automatically: the three phase currents (upper plot) keep oscillating, while i_d and i_q (lower plot) do not move at all. Below are the numbers for each step in the round.',
    ana: 'Three wobbling quantities, viewed from a "viewpoint rotating with the rotor", become two quantities that do not move. The controller only has to adjust these two steady quantities and then transform them back for the motor.',
    html: p => `<div class="ctls" id="${p}c"></div><div class="chips" id="${p}m"></div><div class="plot" id="${p}g"></div><div class="chain" id="${p}s"></div><div class="scroll"><table class="stack dev"><thead><tr><th>Method</th><th>Encoder needed?</th><th>Low-speed torque</th><th>Dynamic response</th><th>Typical use</th></tr></thead><tbody><tr><td data-l="Method"><b>V/f (open loop)</b></td><td data-l="Encoder needed?">No</td><td data-l="Low-speed torque">Poor; relies on torque boost</td><td data-l="Dynamic response">Slow</td><td data-l="Typical use">Fans, pumps</td></tr><tr><td data-l="Method"><b>Sensorless vector</b></td><td data-l="Encoder needed?">No (estimated from voltage and current)</td><td data-l="Low-speed torque">Down to about 1–2 Hz; needs motor parameters</td><td data-l="Dynamic response">Good</td><td data-l="Typical use">Conveyors, cranes</td></tr><tr><td data-l="Method"><b>Closed-loop vector / servo FOC</b></td><td data-l="Encoder needed?">Yes (encoder or resolver)</td><td data-l="Low-speed torque">Full torque even at zero speed</td><td data-l="Dynamic response">Best</td><td data-l="Typical use">Machine tools, robots, elevators</td></tr></tbody></table></div>`,
    init: p => {
      let play = !App.reduced;
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'iq', label: 'i_q (torque current)', min: 0, max: 100, step: 1, v: 50, fmt: v => v + ' A' },
        { k: 'n', label: 'Speed', min: 0, max: 3000, step: 50, v: 1500, fmt: v => v + ' r/min' },
        { k: 'th', label: 'Rotor electrical angle θ', min: 0, max: 359, step: 0, v: 30, fmt: v => Math.round(v) + '°' }], redraw);
      U.chips(document.getElementById(p + 'm'), [{ k: 'a', label: 'Auto-rotate' }, { k: 'p', label: 'Hold' }], k => { play = k === 'a'; }, play ? 'a' : 'p');
      const C = U.C, cols = [C.red, C.blue, C.gold];
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(260, Math.min(340, w * 0.5)), o => {
        const ctx = o.ctx, hh = (o.h - 28) / 2, now = foc(st.th, st.iq, st.n);
        const rows = [{ yr: [-110, 110], l: 'Three-phase current / A', yt: [-100, 0, 100] }, { yr: [-110, 110], l: 'i_d, i_q / A', yt: [-100, 0, 100] }];
        rows.forEach((r, k) => {
          const box = { x: 48, y: 8 + k * (hh + 12), w: o.w - 60, h: hh - 4 };
          const F = U.frame(ctx, box, { xr: [0, 360], yr: r.yr, xticks: [0, 90, 180, 270, 360], yticks: r.yt, noxlab: k === 0, axes0: true, ylabel: r.l.replace('i_d, i_q', 'id, iq') });
          F.clip();
          if (k === 0) [0, 1, 2].forEach(j => { const pts = []; for (let t = 0; t <= 360; t += 3) { const z = foc(t, st.iq, st.n); pts.push([t, [z.ia, z.ib, z.ic][j]]); } U.path(ctx, F, pts, cols[j], 2); });
          else { U.path(ctx, F, [[0, st.iq], [360, st.iq]], C.red, 2.8); U.path(ctx, F, [[0, 0], [360, 0]], C.blue, 2.8); }
          F.unclip(); U.vline(ctx, F, st.th, C.gold, null, 2);
          if (k === 0) { U.text(ctx, 'a', box.x + box.w - 50, box.y + 10, cols[0], 'left', 12, 800); U.text(ctx, 'b', box.x + box.w - 36, box.y + 10, cols[1], 'left', 12, 800); U.text(ctx, 'c', box.x + box.w - 22, box.y + 10, cols[2], 'left', 12, 800); }
          else { U.text(ctx, 'iq', box.x + box.w - 56, box.y + 10, C.red, 'left', 12, 800); U.text(ctx, 'id', box.x + box.w - 30, box.y + 10, C.blue, 'left', 12, 800); }
        });
      });
      const hsx = (h, s) => `<span class="hard">${h}</span><span class="soft">${s}</span>`;
      function redraw() {
        const z = foc(st.th, st.iq, st.n);
        const S = [
          ['① Measure →', 'Ch. 7 Current sampling', hsx(`i<sub>a</sub> ${f(z.ia)} i<sub>b</sub> ${f(z.ib)} i<sub>c</sub> ${f(z.ic)} A`, 'Three wobbling quantities')],
          ['② Clarke →', 'Ch. 8', hsx(`i<sub>α</sub> ${f(z.ial)} i<sub>β</sub> ${f(z.ibe)} A`, 'Three become two: two perpendicular quantities')],
          ['③ Park →', 'Ch. 8, 10 (needs rotor angle)', hsx(`i<sub>d</sub> ${f(z.d)} i<sub>q</sub> ${f(z.q)} A (steady)`, 'Stand on the rotor: two quantities that do not move')],
          ['④ Two current PIs →', 'Ch. 7', hsx(`u<sub>d</sub> ${f(z.ud)} u<sub>q</sub> ${f(z.uq)} V (limit ${f(z.umax, 0)} V)`, 'Correct by the amount it is off to compute the "push" needed')],
          ['⑤ Inverse Park →', 'Ch. 8', hsx(`u<sub>α</sub> ${f(z.ual)} u<sub>β</sub> ${f(z.ube)} V`, 'Transform back to the two fixed directions')],
          ['⑥ SVPWM →', 'Ch. 4', hsx(`duty cycle a ${f(z.da, 2)} b ${f(z.db, 2)} c ${f(z.dc, 2)}`, 'Compute how long each of the three valves stays open')],
          ['⑦ Inverter bridge → motor', 'Ch. 4 Drive overview', hsx('Three-phase voltage is applied to the motor, the rotor is pulled round, and the rotor angle returns to ③', 'The three-way valves switch in this ratio and the water wheel turns')]
        ];
        document.getElementById(p + 's').innerHTML = S.map(s => `<div><b>${s[0]}</b><small>${s[1]}</small>${s[2]}</div>`).join('');
        cv.redraw();
      }
      redraw();
      App.anim('ch10', dt => { if (!play || App.reduced) return; st.set({ th: (st.th + dt * 60) % 360 }, true); redraw(); });
    },
    guess: { q: 'The rotor is turning, so the three phase currents keep changing sinusoidally. After the Clarke and Park transforms, what do i_d and i_q look like in steady state?', opts: ['Also sinusoidal', 'Two constant DC quantities', 'Square waves'], a: 1, why: 'The Park transform stands on the rotor: the rotor turns and the current vector turns with it, so relative to the rotor it does not move. i_d and i_q become DC quantities, which is convenient for PI control (PI has no steady-state error on a DC quantity). This is the trick by which FOC controls an AC motor like a DC motor.' },
    tr: [['Set i_q = 50 A, speed 1500 r/min, let θ rotate automatically, and watch both plots', 'The three sine curves above keep oscillating; below, i_q stays at 50 A and i_d at 0: AC has become DC.'], ['Read u_d and u_q in step ④', 'u_q ≈ 65.3 V, u_d ≈ −31.4 V (−ω·L·i_q); the resultant voltage is about 72 V, below the 173 V limit, so there is margin left.'], ['Drag i_q to 100 A and speed to 3000 r/min', 'u_q ≈ 130.7 V, u_d ≈ −125.7 V, resultant voltage about 181 V, above the 173 V limit: the motor is already above base speed and needs field weakening (earlier in chapter 10).']],
    ex: ['The numbers in one signal round', 'PMSM: p = 4, ψ_PM = 0.1 V·s, L = 1 mH, R = 0.05 Ω, DC link 300 V. Steady state i_d = 0, i_q = 50 A, speed 1500 r/min. Find the electrical angular speed, u_d, u_q and the voltage limit.', ['ω_e = p·2πn/60 = 4 × 157.08 = 628.3 rad/s.', 'u_q = R·i_q + ω_e·ψ_PM = 2.5 + 62.8 = 65.3 V; u_d = −ω_e·L·i_q = −31.4 V.', '|u| = √(65.3² + 31.4²) = 72.5 V; voltage limit U_d/√3 = 173 V (SVPWM), so there is margin.']]
  });
  X.mis('ch10', ['<b>Misconception: FOC is yet another kind of motor.</b>FOC is a control method: it connects measurement, coordinate transforms, current loops and PWM into one loop; it needs the rotor angle (encoder, resolver, or sensorless estimation), so if the sensor fails, FOC goes wrong.']);
  X.ref('ch10', '<b>Added: the complete field-oriented control (FOC) chain:</b>China: Chen Boshi, Automatic Control Systems for Electric Drives, vector control systems; Germany: Schröder, Regelung von Antriebssystemen, feldorientierte Regelung; UK/US: Mohan, Electric Machines and Drives, vector control; Krishnan, Electric Motor Drives.');
})();
