/* More 3D boards: ch1 switches & losses, lab H-bridge, ch7 signal flow */
(function () {
  const PI = Math.PI, TAU = 2 * PI, mod = (x, m) => ((x % m) + m) % m;
  const lbl = (h, s) => ({ h, s: s || h });
  const rows = r => '<table>' + r.map(x => `<tr><td>${x[0]}</td><td><b>${x[1]}</b></td>${x[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, x[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';

  /* =====================================================================
     ch1  ideal vs real switch, switching losses, thyristor + lamp
     ===================================================================== */
  M3D.story('dev', {
    title: 'Why switches get hot', wide: 1.55, softHud: true, cam: { r: 14, th: 0, ph: 0.62, target: [0, 0.5, 0.6] },
    steps: [
      { t: 'Ideal switch: no heat', hard: '<b>How to read this:</b> wire height = voltage, yellow balls = current. A 100 V source feeds the load (inductor + resistor) through switch S, with a freewheeling diode alongside. When the ideal switch is closed there is no voltage across it (the wires are level); when it is open there is no current: <b>u·i is always 0</b>, so it does not get hot at all.', soft: '<b>How to read this:</b> height is water pressure, blue droplets are the flow. A fully open ideal valve has the same pressure on both sides; a fully closed one has no flow, so the valve itself does no work and does not heat up.' },
      { t: 'Real switch: a voltage drop while conducting', hard: 'A real IGBT still has a voltage drop of about 1–2 V while it conducts (here it is exaggerated to 8 V so that the small ramp at the switch is visible). Current times this drop is the <b>conduction loss</b>; the switch glows red, and the brighter it glows the hotter it gets.', soft: 'A real valve, even fully open, still offers a little resistance, so there is a small pressure difference across it. The more flow, the harder the valve works and the hotter it gets (red glow).' },
      { t: 'The switching instant: hottest of all', hard: 'Slow the switching down. At turn-on the current rises first and the voltage falls afterwards; at turn-off the voltage rises first and the current falls afterwards. During this brief interval <b>voltage and current are both non-zero</b>, the instantaneous power is large, and the switch flashes a bright red: that is the <b>switching loss</b>.', soft: 'At the instant the valve is opening or closing, there is both a large pressure difference and water rushing through, so the valve takes the hardest hit. Every switching event gives it another blow.' },
      { t: 'The more often it switches, the hotter it gets', ctl: [{ k: 'f', label: 'Switching frequency (animation)', min: 0.2, max: 4, step: 0.1, v: 1, fmt: v => v.toFixed(1) + ' /s' }],
        hard: 'Drag the switching frequency. Conduction loss barely changes; switching loss is proportional to frequency. The junction temperature at the top right follows from the total loss through the heatsink’s thermal resistance: if the frequency is too high, the junction temperature shoots past 150 °C and the device burns out. That is why IGBTs are usually used below 20 kHz.', soft: 'The more frequently the valve switches, the more blows it takes and the hotter it gets. Once the temperature crosses the red line, the valve is ruined.' },
      { t: 'Thyristor: one touch turns it on, only zero crossing turns it off', cam: { r: 13, th: 0, ph: 0.6, target: [0, 0.4, 4.0] }, ctl: [{ k: 'a', label: 'Firing angle α', min: 0, max: 175, step: 1, v: 60, fmt: v => v + '°' }],
        hard: 'Switch to another circuit: 230 V AC source + thyristor + lamp. During the positive half-cycle the gate receives a pulse at angle α (the yellow dot flashes) and the thyristor turns on, then stays on by itself; it turns off when the current crosses zero and stays off through the whole negative half-cycle. The larger α is, the shorter the conduction in each cycle and the dimmer the lamp.', soft: 'Switch to an AC pump + flap gate + waterwheel lamp. The gatekeeper pushes the gate once at angle α in each cycle; the gate stays open until the water stops flowing, then shuts by itself. The later the push, the shorter the time water flows and the dimmer the lamp.' }
    ],
    build(W) {
      const B = M3D.board(W, {
        hs: 0.032, hMax: 4.2, Vref: 100, box: [-5, 5, -2.2, 5.2], per: 1.3,
        nodes: {
          g: [[-4, 0, -4, 1.5], [-4, 1.5, 4, 1.5], [0, 1.5, 0, 1.0], [4, 1.5, 4, 0.9]],
          v: [[-4, 0, -4, -1.5], [-4, -1.5, -2.6, -1.5]],
          x: [[-1.0, -1.5, 1.0, -1.5], [0, -1.5, 0, -0.3]],
          m: [[2.4, -1.5, 4, -1.5], [4, -1.5, 4, -0.6]],
          g2: [[-3, 4, -3, 4.8], [-3, 4.8, 2, 4.8], [2, 4.8, 2, 4.4]],
          ac: [[-3, 4, -3, 3.2], [-3, 3.2, -1.6, 3.2]],
          kk: [[0, 3.2, 2, 3.2], [2, 3.2, 2, 3.4]]
        },
        parts: [
          { id: 'V', type: 'V', a: 'g', b: 'v', pa: [-4, 0], pb: [-4, 0], lbl: lbl('100 V', 'Water tower'), lo: [-0.7, 0] },
          { id: 'S', type: 'S', a: 'v', b: 'x', pa: [-2.6, -1.5], pb: [-1.0, -1.5], lbl: lbl('Switch S (IGBT)', 'Valve') },
          { id: 'D', type: 'D', a: 'g', b: 'x', pa: [0, 1.0], pb: [0, -0.3], lbl: lbl('Freewheeling diode', 'Check valve'), lo: [-0.9, 0] },
          { id: 'L', type: 'L', a: 'x', b: 'm', pa: [1.0, -1.5], pb: [2.4, -1.5], lbl: lbl('Inductor', 'Long pipe') },
          { id: 'R', type: 'R', a: 'm', b: 'g', pa: [4, -0.6], pb: [4, 0.9], lbl: lbl('Load', 'User'), lo: [0.8, 0] },
          { id: 'VA', type: 'V', a: 'g2', b: 'ac', pa: [-3, 4], pb: [-3, 4], lbl: lbl('230 V AC', 'AC pump'), lo: [-0.9, 0], col: 0x2e7fbf },
          { id: 'T', type: 'T', a: 'ac', b: 'kk', pa: [-1.6, 3.2], pb: [0, 3.2], lbl: lbl('Thyristor', 'Flap gate') },
          { id: 'X', type: 'X', a: 'kk', b: 'g2', pa: [2, 3.4], pb: [2, 4.4], lbl: lbl('Lamp', 'Waterwheel lamp'), lo: [0.9, 0] }
        ],
        flows: [
          { id: 'src', pts: [[0, 1.5, 'g'], [-4, 1.5, 'g'], [-4, 0, 'g'], [-4, 0, 'v'], [-4, -1.5, 'v'], [-2.6, -1.5, 'v'], [-1.0, -1.5, 'x'], [0, -1.5, 'x']] },
          { id: 'dio', pts: [[0, 1.5, 'g'], [0, 1.0, 'g'], [0, -0.3, 'x'], [0, -1.5, 'x']] },
          { id: 'load', pts: [[0, -1.5, 'x'], [1.0, -1.5, 'x'], [2.4, -1.5, 'm'], [4, -1.5, 'm'], [4, -0.6, 'm'], [4, 0.9, 'g'], [4, 1.5, 'g'], [0, 1.5, 'g']] },
          { id: 'tl', pts: [[-3, 4, 'g2'], [-3, 4, 'ac'], [-3, 3.2, 'ac'], [-1.6, 3.2, 'ac'], [0, 3.2, 'kk'], [2, 3.2, 'kk'], [2, 3.4, 'kk'], [2, 4.4, 'g2'], [2, 4.8, 'g2'], [-3, 4.8, 'g2'], [-3, 4, 'g2']] }
        ],
        nodeLabels: [{ n: 'x', h: 'After the switch', s: 'After the valve', at: [-0.4, -1.95] }]
      });
      const S = {}; let st = 0, t = 0, Tj = 40, flash = 0, th = 0, lastFire = -1;
      const Ud = 100, I0 = 10;
      S.step = k => {
        st = k; t = 0; Tj = 40;
        if (k < 4) B.show(['g', 'v', 'x', 'm', 'V', 'S', 'D', 'L', 'R', 'src', 'dio', 'load']);
        else B.show(['g2', 'ac', 'kk', 'VA', 'T', 'X', 'tl']);
        B.labels(); W.label('ref', lbl('0 V reference plane', 'Water level'), [-4.6, 0.02, k < 4 ? 2.1 : 5.2], 'dim');
      };
      S.update = (dt, P) => {
        t += dt;
        if (st < 4) {
          const per = st === 3 ? 1 / (P.f || 1) : 3, sw = st === 3 ? 0.06 : st === 2 ? 0.45 : 0.001;
          const ph = mod(t, per), onEnd = per / 2;
          let fr; /* 0..1 : how far "on" (1 = fully on) for the voltage across switch; current follows */
          let iS, uS;
          const drop = st >= 1 ? 8 : 0;
          if (ph < sw) { const a = ph / sw; iS = a < 0.5 ? I0 * a * 2 : I0; uS = a < 0.5 ? Ud : Ud * (1 - (a - 0.5) * 2) + drop * (a - 0.5) * 2; }
          else if (ph < onEnd) { iS = I0; uS = drop; }
          else if (ph < onEnd + sw) { const a = (ph - onEnd) / sw; uS = a < 0.5 ? drop + (Ud - drop) * a * 2 : Ud; iS = a < 0.5 ? I0 : I0 * (1 - (a - 0.5) * 2); }
          else { iS = 0; uS = Ud; }
          const p = uS * iS;
          const on = ph < onEnd + sw * 0.5;
          const iD = I0 - iS;
          /* thermal: average loss model scaled for visual */
          const Pc = drop * I0 * 0.5, Esw = st >= 2 ? 2 * (Ud * I0 * sw / 6) : 0, Pavg = Pc + Esw / per;
          Tj += ((40 + Pavg * 1.0) - Tj) * Math.min(1, dt / 1.5);
          const heat = st === 0 ? 0 : Math.min(1.6, p / 260 + (st === 3 ? Math.max(0, (Tj - 60) / 120) : 0));
          B.set({ g: 0, v: Ud, x: Ud - uS, m: 0.5 * (Ud - uS) }, { src: iS / 12, dio: iD / 12, load: I0 / 12 }, { S: { on, heat }, D: { on: iD > 0.5 } });
          W.hud(rows([['Voltage across the switch', uS.toFixed(0) + ' V', uS / Ud], ['Switch current', iS.toFixed(1) + ' A', iS / I0], ['Instantaneous switch power u·i', p.toFixed(0) + ' W', p / 500], st === 3 ? ['Junction temperature (illustrative)', Tj.toFixed(0) + ' °C', Tj / 175] : ['State', st === 0 ? 'Ideal: u·i = 0' : ph < sw || (ph > onEnd && ph < onEnd + sw) ? 'Switching right now!' : on ? 'Conducting' : 'Blocking'], st === 3 && Tj > 150 ? ['⚠', 'Above 150 °C'] : ['', '']]));
        } else {
          th += dt * TAU / 2.5;
          const a = (P.a != null ? P.a : 60) * PI / 180, ang = mod(th, TAU), u = 325 * Math.sin(th);
          const cond = ang >= a && ang < PI;
          if (cond && lastFire !== Math.floor(th / TAU)) { flash = 0.35; lastFire = Math.floor(th / TAU); }
          flash = Math.max(0, flash - dt);
          const iL = cond ? u / 60 : 0, rms = Math.sqrt(Math.max(0, (PI - a + Math.sin(2 * a) / 2) / (2 * PI)));
          B.set({ g2: 0, ac: u, kk: cond ? u : 0 }, { tl: iL / 4 }, { T: { on: cond, fire: flash > 0 }, X: { glow: Math.abs(iL) / 5.4 * 0.5 + rms * 0.6 } });
          W.hud(rows([['Source voltage', u.toFixed(0) + ' V', Math.abs(u) / 325], ['Firing angle α', (a * 180 / PI).toFixed(0) + '°'], ['Thyristor', cond ? 'Conducting' : 'Blocking'], ['RMS voltage across the lamp', (230 * rms).toFixed(0) + ' V', rms / 0.71]]));
        }
      };
      return S;
    }
  });

  /* =====================================================================
     LAB  H-bridge + DC motor, four quadrants
     ===================================================================== */
  M3D.story('hb', {
    title: 'The H-bridge takes the motor through all four quadrants', wide: 1.55, softHud: true, cam: { r: 15.5, th: 0, ph: 0.66, target: [-0.6, 0.4, 0.2] },
    steps: [
      { t: 'The DC link and the H-bridge', hard: '<b>How to read this:</b> wire height = voltage, yellow balls = current. On the left is the 240 V DC link; in the middle are two bridge legs (T1/T2, T3/T4), each switch with a diode in parallel; the motor is connected between the midpoints A and B of the two legs. The switches act in pairs: with T1 and T4 conducting, A is high and B is low (+U<sub>d</sub>); with T2 and T3 conducting it is the other way round (−U<sub>d</sub>). Watch the two wire segments A and B jump up and down in opposition.', soft: '<b>How to read this:</b> height is water pressure, blue droplets are the flow. On the left is the water tower; in the middle four valves work in two pairs, and the motor waterwheel sits between A and B. The valves switch in pairs, making the pressure at A and B alternate between left-high/right-low and left-low/right-high.' },
      { t: 'Forward motoring: quadrant I', hard: 'Duty cycle D = 0.85: +U<sub>d</sub> is applied 85% of the time, so the average voltage is ū = (2D − 1)·U<sub>d</sub> ≈ 168 V. Current flows from A to B, mostly along T1→motor→T4 (green); when the bridge switches to −U<sub>d</sub> it freewheels through D2 and D3. The motor runs forward and delivers torque: speed and torque are both positive.', soft: 'Most of the time A is high and B is low, and the water drives the waterwheel forward. During the brief moment the valves switch to the reverse state, the water returns on inertia through the bypass check valves.' },
      { t: 'Forward braking: quadrant II', hard: 'The motor is spinning fast forward; drop the duty cycle to 0.6 (ū ≈ 48 V), below the back EMF E. The current reverses (from B to A) and torque and speed have opposite signs: the motor is braking and acting as a generator. Watch the current flow back to the bus through diodes D1 and D4 most of the time: <b>energy returns to the bus</b>.', soft: 'The waterwheel is spinning fast on inertia, but the pressure from the tower suddenly drops. The waterwheel now pushes water back (generating), the flow runs backwards through the check valves into the tower, and the waterwheel is braked.' },
      { t: 'Reverse: quadrant III', hard: 'Duty cycle D = 0.15, ū ≈ −168 V. Current flows from B to A, mostly along T3→motor→T2. The motor runs in reverse and delivers torque in the reverse direction: speed and torque are both negative.', soft: 'Most of the time A is low and B is high, and the water drives the waterwheel backwards.' },
      { t: 'Lowering a weight: quadrant IV', hard: 'Switch to a crane load (the weight always pulls down). Duty cycle D = 0.4 (ū ≈ −48 V): the motor turns in reverse (lowering), but the current still flows from A to B and the torque still points upward, holding the weight back as it descends slowly. The power ū·i is negative, and the potential energy of the weight goes back to the bus.', soft: 'A weight hangs from the waterwheel and pulls it into reverse. While being pulled round, the waterwheel pulls back hard, letting the weight descend slowly and pumping the water back up into the tower on the way.' },
      { t: 'Try it yourself', ctl: [{ k: 'D', label: 'Duty cycle D', min: 0, max: 1, step: 0.01, v: 0.75, fmt: v => v.toFixed(2) }, { k: 'ML', label: 'Load torque', min: 0, max: 25, step: 0.5, v: 8, fmt: v => v + ' N·m' }, { k: 'pot', label: 'Load type (0 friction / 1 crane)', min: 0, max: 1, step: 1, v: 0, fmt: v => v ? 'Crane' : 'Friction' }],
        hard: 'Drag the duty cycle and the load to find all four quadrants yourself. Remember the rule: the sign of the speed tells you which way the motor turns, the sign of the torque tells you which way the current flows; same sign means motoring, opposite signs mean braking.', soft: 'Turn the valves and add load yourself: see when the waterwheel is driven by the water (motoring) and when it pushes the water back (braking).' }
    ],
    build(W) {
      const xa = -2, xb = 1.5;
      const B = M3D.board(W, {
        hs: 3.4 / 240, hMax: 4.2, Vref: 240, box: [-5.5, 4, -2.4, 2.4], per: 1.3,
        nodes: {
          P: [[-5, 0, -5, -2], [-5, -2, 2.1, -2]],
          g: [[-5, 0, -5, 2], [-5, 2, 2.1, 2]],
          A: [[xa, -0.4, xa, 0.4], [xa - 0.6, -0.4, xa, -0.4], [xa - 0.6, 0.4, xa, 0.4], [xa, 0, -0.6, 0]],
          Bn: [[xb, -0.4, xb, 0.4], [xb + 0.6, -0.4, xb, -0.4], [xb + 0.6, 0.4, xb, 0.4], [xb, 0, 0.6, 0]]
        },
        parts: [
          { id: 'V', type: 'V', a: 'g', b: 'P', pa: [-5, 0], pb: [-5, 0], lbl: lbl('U<sub>d</sub> = 240 V', 'Water tower'), lo: [-0.9, 0] },
          { id: 'T1', type: 'S', a: 'P', b: 'A', pa: [xa, -2], pb: [xa, -0.4], lbl: lbl('T1', 'T1'), lo: [0.45, 0] },
          { id: 'T2', type: 'S', a: 'A', b: 'g', pa: [xa, 0.4], pb: [xa, 2], lbl: lbl('T2', 'T2'), lo: [0.45, 0] },
          { id: 'T3', type: 'S', a: 'P', b: 'Bn', pa: [xb, -2], pb: [xb, -0.4], lbl: lbl('T3', 'T3'), lo: [-0.45, 0] },
          { id: 'T4', type: 'S', a: 'Bn', b: 'g', pa: [xb, 0.4], pb: [xb, 2], lbl: lbl('T4', 'T4'), lo: [-0.45, 0] },
          { id: 'D1', type: 'D', a: 'A', b: 'P', pa: [xa - 0.6, -0.4], pb: [xa - 0.6, -2] },
          { id: 'D2', type: 'D', a: 'g', b: 'A', pa: [xa - 0.6, 2], pb: [xa - 0.6, 0.4] },
          { id: 'D3', type: 'D', a: 'Bn', b: 'P', pa: [xb + 0.6, -0.4], pb: [xb + 0.6, -2] },
          { id: 'D4', type: 'D', a: 'g', b: 'Bn', pa: [xb + 0.6, 2], pb: [xb + 0.6, 0.4] },
          { id: 'M', type: 'M', a: 'A', b: 'Bn', pa: [-0.6, 0], pb: [0.6, 0], lbl: lbl('DC motor', 'Waterwheel'), lo: [0, -0.9] }
        ],
        flows: [
          { id: 'p+', pts: [[-5, 2, 'g'], [-5, 0, 'g'], [-5, 0, 'P'], [-5, -2, 'P'], [xa, -2, 'P'], [xa, -0.4, 'A'], [xa, 0, 'A'], [-0.6, 0, 'A'], [0.6, 0, 'Bn'], [xb, 0, 'Bn'], [xb, 0.4, 'Bn'], [xb, 2, 'g'], [-5, 2, 'g']] },
          { id: 'p-', pts: [[xa - 0.6, 2, 'g'], [xa - 0.6, 0.4, 'A'], [xa, 0.4, 'A'], [xa, 0, 'A'], [-0.6, 0, 'A'], [0.6, 0, 'Bn'], [xb, 0, 'Bn'], [xb, -0.4, 'Bn'], [xb + 0.6, -0.4, 'Bn'], [xb + 0.6, -2, 'P'], [-5, -2, 'P'], [-5, 0, 'P'], [-5, 0, 'g'], [-5, 2, 'g'], [xa - 0.6, 2, 'g']] },
          { id: 'n+', pts: [[xb + 0.6, 2, 'g'], [xb + 0.6, 0.4, 'Bn'], [xb, 0.4, 'Bn'], [xb, 0, 'Bn'], [0.6, 0, 'Bn'], [-0.6, 0, 'A'], [xa, 0, 'A'], [xa, -0.4, 'A'], [xa - 0.6, -0.4, 'A'], [xa - 0.6, -2, 'P'], [-5, -2, 'P'], [-5, 0, 'P'], [-5, 0, 'g'], [-5, 2, 'g'], [xb + 0.6, 2, 'g']] },
          { id: 'n-', pts: [[-5, 2, 'g'], [-5, 0, 'g'], [-5, 0, 'P'], [-5, -2, 'P'], [xb, -2, 'P'], [xb, -0.4, 'Bn'], [xb, 0, 'Bn'], [0.6, 0, 'Bn'], [-0.6, 0, 'A'], [xa, 0, 'A'], [xa, 0.4, 'A'], [xa, 2, 'g'], [-5, 2, 'g']] }
        ],
        nodeLabels: [{ n: 'A', h: 'A', s: 'A', at: [xa - 0.35, 0.95] }, { n: 'Bn', h: 'B', s: 'B', at: [xb + 0.35, 0.95] }]
      });
      const S = {}; let st = 0, t = 0, i = 0, w = 0, cfg = {};
      const Ud = 240, R = 1, Lh = 6, k = 1.4, J = 4, Tp = 0.3;
      S.step = kk => {
        st = kk; t = 0;
        cfg = [{ D: 0.5, ML: 0, pot: 0, w: 0, i: 0 }, { D: 0.85, ML: 8, pot: 0, w: 90, i: 6 }, { D: 0.6, ML: 4, pot: 0, w: 130, i: 0 }, { D: 0.15, ML: 8, pot: 0, w: -90, i: -6 }, { D: 0.4, ML: 15, pot: 1, w: -35, i: 10.7 }, { D: 0.75, ML: 8, pot: 0 }][kk];
        if (cfg.w != null) { w = cfg.w; i = cfg.i; }
        B.labels();
      };
      S.update = (dt, P) => {
        t += dt;
        const D = st === 5 ? (P.D != null ? P.D : 0.75) : cfg.D, ML = st === 5 ? (P.ML != null ? P.ML : 8) : cfg.ML, pot = st === 5 ? !!P.pot : !!cfg.pot;
        const on = mod(t, Tp) < D * Tp;
        const n = 30, h = dt / n;
        for (let j = 0; j < n; j++) {
          const u = on ? Ud : -Ud;
          let di = (u - R * i - k * w) / Lh * h;
          if ((i >= 30 && di > 0) || (i <= -30 && di < 0)) di = 0;
          i += di;
          const Mm = k * i;
          let Ml = pot ? ML : (Math.abs(w) < 0.5 && Math.abs(Mm) <= ML ? Mm : ML * Math.sign(w || Mm));
          w += (Mm - Ml) / J * h;
          if (!pot && Math.abs(w) < 0.5 && Math.abs(Mm) <= ML) w = 0;
        }
        const u = on ? Ud : -Ud;
        const key = (i >= 0 ? 'p' : 'n') + (on ? '+' : '-');
        const I = { 'p+': 0, 'p-': 0, 'n+': 0, 'n-': 0 }; I[key] = Math.abs(i) / 15;
        const Sx = { T1: { on: on && i >= 0 }, T4: { on: on && i >= 0 }, T2: { on: !on && i < 0 }, T3: { on: !on && i < 0 }, D1: { on: on && i < 0 }, D4: { on: on && i < 0 }, D2: { on: !on && i >= 0 }, D3: { on: !on && i >= 0 }, M: { w: w / 25 } };
        B.set({ P: Ud, g: 0, A: on ? Ud : 0, Bn: on ? 0 : Ud }, I, Sx);
        const ub = (2 * D - 1) * Ud, M = k * i, nn = w * 60 / TAU;
        const q = Math.abs(nn) < 5 ? 'At standstill' : nn > 0 ? (M >= 0 ? 'I forward motoring' : 'II forward braking') : (M <= 0 ? 'III reverse motoring' : 'IV reverse braking');
        W.hud(rows([['Right now', on ? '+U<sub>d</sub> (A high, B low)' : '−U<sub>d</sub> (A low, B high)'], ['Average voltage ū', ub.toFixed(0) + ' V'], ['Current i (A→B positive)', i.toFixed(1) + ' A', Math.abs(i) / 25], ['Speed n', nn.toFixed(0) + ' r/min', Math.abs(nn) / 1500], ['Quadrant', q], ['DC-bus power ū·i', (ub * i / 1000).toFixed(2) + ' kW' + (ub * i < -20 ? ' (regenerating)' : '')]]));
      };
      return S;
    }
  });

  /* =====================================================================
     ch7  cascade control as signal flow (height = signal value)
     ===================================================================== */
  M3D.story('ctl', {
    title: 'Control loops: how the signal goes round', wide: 1.55, cam: { r: 16, th: 0, ph: 0.7, target: [0, 0.6, 0.4] },
    steps: [
      { t: 'Open loop: the reference turns straight into voltage', hard: '<b>How to read this:</b> here each “wire” is a <b>signal</b>, its height shows its magnitude (not a voltage), and the balls show which way the signal flows. On the left is the speed reference n*; the converter turns it into armature voltage, which makes the motor turn, and on the far right is the actual speed n. Every 8 seconds the reference automatically steps up, and at second 4 a load is applied suddenly: with no feedback, the speed drops and never recovers.', soft: '<b>How to read this:</b> each pipe is a “command” or a “reading”, and its height shows how big it is. Open loop is like pressing the accelerator without looking at the speedometer: on a hill (with added load) the car slows down and you do not even know.' },
      { t: 'Add speed feedback and a P controller', hard: 'Feed the actual speed back and subtract it from the reference to get the <b>error e</b> (the wire in the middle). The P controller sets the voltage in proportion to the error: the bigger the error, the more voltage it gives. After a load is applied the speed drops a little, an error appears, the voltage rises and the speed recovers most of the way — but it is <b>always a little short</b>: P control needs an error to produce extra voltage.', soft: 'Now you are watching the speedometer: the more you are below the target, the more you press. But on a hill you only press more once you are already slow, so you always end up a little below the target.' },
      { t: 'Add integral action: the PI controller', hard: 'Add integral action (I) to the controller: as long as any error remains, the output keeps creeping up. After a load step an error appears first, then the integral term “eats it away” bit by bit until it returns to zero: <b>the steady-state error disappears</b>.', soft: 'Add one more habit: as long as you are short of the target speed, press a little harder and harder until it is exactly right. After the hill the speed finally returns to the target.' },
      { t: 'Add an inner current loop and limiting', hard: 'The speed controller no longer commands voltage directly; it commands a <b>current reference i*</b>, and the current controller makes the actual current follow i*. The benefits: the current reference is limited to ±30 A (watch the i* wire flatten out at the top), so the current cannot exceed its rating at start-up or under load; and the current loop is fast, so the speed loop only has to “direct” the torque.', soft: 'Add one more rule: the brain (speed controller) only decides “how much force is needed”, and the legs (current controller) deliver exactly that force, never more than twice the rated value, so nothing gets strained.' },
      { t: 'Tune the parameters yourself', ctl: [{ k: 'kp', label: 'Speed-loop K<sub>p</sub> factor', min: 0.3, max: 3, step: 0.05, v: 1, fmt: v => '×' + v.toFixed(2) }, { k: 'tn', label: 'Speed-loop T<sub>n</sub> factor', min: 0.3, max: 3, step: 0.05, v: 1, fmt: v => '×' + v.toFixed(2) }, { k: 'ml', label: 'Load step', min: 0, max: 25, step: 1, v: 15, fmt: v => v + ' N·m' }],
        hard: 'Large K<sub>p</sub>: fast response, but prone to overshoot and ringing; small T<sub>n</sub> (fast integral action): the error is removed quickly, but oscillation comes more easily. Watch how the actual-speed wire chases the reference. The animation is slowed down 20×.', soft: 'Pressing harder (large K<sub>p</sub>) reacts faster but overshoots easily; making the “press harder and harder” action too eager (small T<sub>n</sub>) makes the speed swing back and forth.' }
    ],
    build(W) {
      const Bk = (id, a, b, pa, pb, h, s, col) => ({ id, type: 'B', a, b, pa, pb, size: [0.55, 0.8], col, lbl: lbl(h, s) });
      const B = M3D.board(W, {
        hs: 0.028, hMax: 4.2, Vref: 100, box: [-6.5, 6.5, -2.4, 2.6], per: 0.8, speed: 1.0,
        nodes: {
          ref: [[-6.2, -1.2, -5.0, -1.2]],
          e: [[-4.0, -1.2, -3.2, -1.2]],
          ir: [[-1.8, -1.2, -1.2, -1.2]],
          ei: [[-0.2, -1.2, 0.4, -1.2]],
          u: [[1.8, -1.2, 2.4, -1.2], [-3.2, -0.2, 2.4, -0.2], [2.4, -1.2, 2.4, -0.2]],
          ua: [[3.6, -1.2, 4.2, -1.2]],
          n: [[5.6, -1.2, 6.2, -1.2], [6.2, -1.2, 6.2, 2.0], [6.2, 2.0, -4.5, 2.0], [-4.5, 2.0, -4.5, -0.75]],
          i: [[4.9, -0.6, 4.9, 1.2], [4.9, 1.2, -0.7, 1.2], [-0.7, 1.2, -0.7, -0.75]]
        },
        parts: [
          Bk('K0', 'ref', 'u', [-5.0, -1.2], [-3.2, -0.2], 'Convert to voltage', 'Accelerator', 0x5f6b7a),
          Bk('S1', 'ref', 'e', [-5.0, -1.2], [-4.0, -1.2], 'Σ error', 'Compare', 0x6a6f7a),
          Bk('RN', 'e', 'ir', [-3.2, -1.2], [-1.8, -1.2], 'Speed PI', 'Brain', 0x3a6fb0),
          Bk('S2', 'ir', 'ei', [-1.2, -1.2], [-0.2, -1.2], 'Σ', 'Compare', 0x6a6f7a),
          Bk('RI', 'ei', 'u', [0.4, -1.2], [1.8, -1.2], 'Current PI', 'Legs', 0x3a6fb0),
          Bk('RNu', 'e', 'u', [-3.2, -0.2], [-1.8, -0.2], 'Speed P / PI', 'Brain', 0x3a6fb0),
          Bk('CV', 'u', 'ua', [2.4, -1.2], [3.6, -1.2], 'Converter', 'Valve', 0x5f6b7a),
          { id: 'MO', type: 'M', a: 'ua', b: 'n', pa: [4.2, -1.2], pb: [5.6, -1.2], lbl: lbl('Motor', 'Car') }
        ],
        flows: [
          { id: 'f0', pts: [[-6.2, -1.2, 'ref'], [-5.0, -1.2, 'ref'], [-3.2, -0.2, 'u'], [2.4, -0.2, 'u'], [2.4, -1.2, 'u']] },
          { id: 'f1', pts: [[-6.2, -1.2, 'ref'], [-5.0, -1.2, 'ref'], [-4.0, -1.2, 'e'], [-3.2, -1.2, 'e']] },
          { id: 'f2', pts: [[-3.2, -1.2, 'e'], [-1.8, -1.2, 'ir'], [-1.2, -1.2, 'ir'], [-0.2, -1.2, 'ei'], [0.4, -1.2, 'ei'], [1.8, -1.2, 'u'], [2.4, -1.2, 'u']] },
          { id: 'fP', pts: [[-3.6, -1.2, 'e'], [-3.2, -0.2, 'e'], [-1.8, -0.2, 'u'], [2.4, -0.2, 'u'], [2.4, -1.2, 'u']] },
          { id: 'f3', pts: [[2.4, -1.2, 'u'], [3.6, -1.2, 'ua'], [4.2, -1.2, 'ua'], [5.6, -1.2, 'n'], [6.2, -1.2, 'n']] },
          { id: 'fb', pts: [[6.2, -1.2, 'n'], [6.2, 2.0, 'n'], [-4.5, 2.0, 'n'], [-4.5, -0.75, 'n']] },
          { id: 'fi', pts: [[4.9, -0.6, 'i'], [4.9, 1.2, 'i'], [-0.7, 1.2, 'i'], [-0.7, -0.75, 'i']] }
        ],
        nodeLabels: [{ n: 'ref', h: 'Reference n*', s: 'Target speed', at: [-5.6, -1.65], fmt: v => U.f(v * 6, 0) + ' r/min' }, { n: 'e', h: 'Error e', s: 'How far off', at: [-3.6, -1.65], fmt: v => U.f(v * 6, 0) + ' r/min' }, { n: 'ir', h: 'Current reference i*', s: 'Force needed', at: [-1.5, -1.65], fmt: v => U.f(v / 2.5, 1) + ' A' }, { n: 'n', h: 'Actual speed n', s: 'Car speed', at: [5.9, -1.65], fmt: v => U.f(v * 6, 0) + ' r/min' }, { n: 'i', h: 'Actual current i', s: 'Force actually used', at: [2.0, 1.55], fmt: v => U.f(v / 2.5, 1) + ' A' }]
      });
      const S = {}; let st = 0, tv = 0, s = null;
      const R = 1, L = 0.01, k = 1.4, J = 0.05, Ts = 0.002, Imax = 30;
      const KpI = L / (2 * Ts), TnI = L / R, Te = 2 * Ts, KpN = J / (2 * k * Te), TnN = 4 * Te;
      const reset = () => { s = { w: 0, i: 0, u: 0, xn: 0, xi: 0, iref: 0, e: 0, uc: 0 }; };
      S.step = kk => {
        st = kk; tv = 0; reset();
        const base = ['ref', 'e', 'n', 'S1', 'CV', 'MO', 'ua', 'u', 'f3'];
        let list;
        if (kk === 0) list = ['ref', 'u', 'ua', 'n', 'K0', 'CV', 'MO', 'f0', 'f3'];
        else if (kk <= 2) list = base.concat(['RNu', 'fP', 'fb', 'f1']);
        else list = base.concat(['ir', 'ei', 'i', 'RN', 'S2', 'RI', 'f1', 'f2', 'fb', 'fi']);
        B.show(list); B.labels();
      };
      S.update = (dt, P) => {
        const slow = 20, dtr = dt / slow; tv += dt;
        const cyc = mod(tv, 8), wref = cyc > 0.5 ? 500 * TAU / 60 : 0, ML = cyc > 4 ? (st === 4 ? (P.ml != null ? P.ml : 15) : 15) : 0;
        if (cyc < dt * 1.5) reset();
        const kp = st === 4 ? (P.kp || 1) : 1, tn = st === 4 ? (P.tn || 1) : 1;
        const n = 40, h = dtr / n;
        for (let j = 0; j < n; j++) {
          const e = wref - s.w; s.e = e;
          let uc;
          if (st === 0) uc = k * wref;
          else if (st <= 2) { const Kv = 2.0; if (st === 2) s.xn += e / 0.03 * h; uc = k * wref + Kv * (e + (st === 2 ? s.xn : 0)); uc = Math.max(-240, Math.min(240, uc)); }
          else {
            let ir = KpN * kp * (e + s.xn); const sat = Math.abs(ir) > Imax; ir = Math.max(-Imax, Math.min(Imax, ir));
            if (!(sat && Math.sign(e) === Math.sign(ir))) s.xn += e / (TnN * tn) * h;
            s.iref = ir;
            const ei = ir - s.i; uc = KpI * (ei + s.xi); const satI = Math.abs(uc) > 240; uc = Math.max(-240, Math.min(240, uc)); if (!(satI && Math.sign(ei) === Math.sign(uc))) s.xi += ei / TnI * h;
          }
          s.uc = uc; s.u += (uc - s.u) / Ts * h;
          s.i += (s.u - R * s.i - k * s.w) / L * h;
          s.w += (k * s.i - ML) / J * h;
        }
        const rpm = s.w * 60 / TAU, rref = wref * 60 / TAU;
        const V = { ref: rref / 6, e: (rref - rpm) / 6 * (st === 0 ? 0 : 1), n: rpm / 6, u: s.uc / 3, ua: s.u / 3, ir: s.iref * 2.5, ei: (s.iref - s.i) * 2.5, i: s.i * 2.5 };
        const I = { f0: 0.5, f1: 0.5, f2: 0.5, fP: 0.5, f3: 0.5, fb: 0.5, fi: 0.5 };
        B.set(V, I, { MO: { w: s.w / 40 }, RN: { glow: st >= 3 && Math.abs(s.iref) >= Imax - 0.1 ? 0.8 : 0 } });
        const r = [['Reference n*', rref.toFixed(0) + ' r/min'], ['Actual n', rpm.toFixed(0) + ' r/min', rpm / 600], ['Error e', (st === 0 ? '(not measured)' : (rref - rpm).toFixed(1) + ' r/min')], ['Load', ML > 0 ? ML + ' N·m' : 'None']];
        if (st >= 3) r.push(['Current reference i*', s.iref.toFixed(1) + ' A' + (Math.abs(s.iref) >= Imax - 0.1 ? ' (limited)' : ''), Math.abs(s.iref) / 30], ['Actual current i', s.i.toFixed(1) + ' A', Math.abs(s.i) / 30]);
        r.push(['Animation', 'Slowed 20×, 8 s per cycle']);
        W.hud(rows(r));
      };
      return S;
    }
  });
})();
