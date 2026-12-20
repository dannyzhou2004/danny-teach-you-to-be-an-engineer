/* 3D board stories for the power-electronics chapters (voltage = height; soft skin = water pipes) */
(function () {
  const PI = Math.PI, TAU = 2 * PI, mod = (x, m) => ((x % m) + m) % m;
  const lbl = (h, s) => ({ h, s: s || h });
  const rows = r => '<table>' + r.map(x => `<tr><td>${x[0]}</td><td><b>${x[1]}</b></td>${x[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, x[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';
  const CAM = { r: 13.5, th: 0.0, ph: 0.62, target: [0, 0.6, 0.6] };
  const VH = '<b>How to read this:</b> Each wire is lifted as high as its voltage (0 V is the translucent reference plane); the “wall” under a wire is its voltage. The little yellow balls are the current: the faster they flow, the larger the current.';
  const VS = '<b>How to read this:</b> The higher the pipe, the greater the water pressure. The blue droplets are the flow: the faster they move, the more water there is.';

  /* =====================================================================
     ch0  RL + freewheeling diode
     ===================================================================== */
  M3D.story('rl', {
    title: 'Inductor, switch and freewheeling diode', wide: 1.55, softHud: true, cam: CAM,
    steps: [
      { t: 'Source, switch and resistor', hard: VH + '<br>The 24 V source lifts the left wire to 24 V. When the switch is closed, the right end of the resistor is grounded, and the voltage across the resistor “slides” from 24 V down to 0: the resistor is a ramp. When the switch opens, the current drops to zero at once. The switch opens and closes by itself every few seconds.', soft: VS + '<br>The pump raises the pressure in the left pipe to 24. When the valve is open, water flows down the thin pipe (the resistor) from high to low; when the valve closes, the water stops at once.' },
      { t: 'Add an inductor: the current rises slowly', hard: 'Put an inductor in series. At the instant the switch closes, the current is still 0 and the inductor carries the full voltage (look at the height difference across it); the current rises slowly with τ = L/R, the voltage drop across the inductor gradually shrinks and the drop across the resistor grows. To make it visible, the time constant here is 1 second; in a real circuit it is on the millisecond scale.', soft: 'An inductor is like a very long, heavy pipe: the column of water has inertia. Open the valve and the column has to speed up gradually, so the flow rises bit by bit.', mis: 'An inductor does not “block” current; it only blocks <b>changes</b> in current. In steady state the voltage difference across it is zero.' },
      { t: 'Open the switch: voltage spike', hard: 'Open the switch while current is still flowing. The inductor wants to keep the current going, di/dt becomes huge, and u = L·di/dt drives the node after the switch to hundreds of volts below ground in an instant (it has already shot off the scale and turned red on the plot). The switch now sees far more voltage than the supply provides and breaks down. That is why an inductive load needs a freewheeling diode.', soft: 'The column of water is rushing along and you suddenly slam the valve shut: <b>water hammer</b>! The pressure in the pipe shoots to an extreme in an instant and the valve gets smashed.', mis: 'The height of the spike has nothing to do with the supply voltage; it depends on how fast the current is cut off.' },
      { t: 'Add a freewheeling diode: the current has a path', hard: 'Connect a diode in antiparallel across the inductive load. When the switch opens, the inductor current takes the diode instead: the node after the switch drops only to −0.7 V (the diode drop), the current decays slowly with τ, and the spike is gone. Watch the yellow balls switch to the vertical diode branch after the switch opens.', soft: 'Add a bypass fitted with a <b>check valve</b> after the valve. Close the main valve and the column of water circles around the bypass and comes slowly to rest, without smashing the valve again.' },
      { t: 'Switching fast: the average value', ctl: [{ k: 'D', label: 'Duty cycle D', min: 0.1, max: 0.9, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) }],
        hard: 'The switch opens and closes rapidly (the period is much shorter than τ). The inductor has no time to change the current much, so the current just ripples a little around the average D·U/R (a triangle wave), with the diode and the switch taking turns. The node after the switch jumps between 24 V and 0, and its <b>average value</b> sets the current. This is the seed of the buck converter in Chapter 3.', soft: 'Turn the tap on and off very fast. The long column of water has no time to speed up or slow down, so the flow just wobbles gently around its average. The larger the fraction of time the tap is open, the larger the average flow.' }
    ],
    build(W) {
      const B = M3D.board(W, {
        hs: 0.08, hMax: 4.2, Vref: 24, box: [-5, 5, -2.2, 2.2], per: 1.3,
        nodes: {
          g: [[-4, 0, -4, 1.5], [-4, 1.5, 4, 1.5], [0.8, 1.5, 0.8, 1.0], [4, 1.5, 4, 0.9]],
          v: [[-4, 0, -4, -1.5], [-4, -1.5, -2, -1.5]],
          sw: [[-0.6, -1.5, 2, -1.5], [0.8, -1.5, 0.8, -0.2]],
          m: [[3.4, -1.5, 4, -1.5], [4, -1.5, 4, -0.6]]
        },
        parts: [
          { id: 'V', type: 'V', a: 'g', b: 'v', pa: [-4, 0], pb: [-4, 0], lbl: lbl('Source 24 V', 'Pump 24'), lo: [-0.7, 0] },
          { id: 'S', type: 'S', a: 'v', b: 'sw', pa: [-2, -1.5], pb: [-0.6, -1.5], lbl: lbl('Switch S', 'Valve') },
          { id: 'D', type: 'D', a: 'g', b: 'sw', pa: [0.8, 1.0], pb: [0.8, -0.2], lbl: lbl('Freewheeling diode', 'Bypass check valve'), lo: [0.9, 0] },
          { id: 'R', type: 'R', a: 'sw', b: 'm', pa: [2, -1.5], pb: [3.4, -1.5], lbl: lbl('Resistor R', 'Thin pipe R') },
          { id: 'L', type: 'L', a: 'm', b: 'g', pa: [4, -0.6], pb: [4, 0.9], lbl: lbl('Inductor L', 'Long pipe (with inertia)'), lo: [0.9, 0] },
          { id: 'Wb', type: 'W', a: 'm', b: 'g', pa: [4, -0.6], pb: [4, 0.9] }
        ],
        flows: [
          { id: 'src', pts: [[0.8, 1.5, 'g'], [-4, 1.5, 'g'], [-4, 0, 'g'], [-4, 0, 'v'], [-4, -1.5, 'v'], [-2, -1.5, 'v'], [-0.6, -1.5, 'sw'], [0.8, -1.5, 'sw']] },
          { id: 'dio', pts: [[0.8, 1.5, 'g'], [0.8, 1.0, 'g'], [0.8, -0.2, 'sw'], [0.8, -1.5, 'sw']] },
          { id: 'load', pts: [[0.8, -1.5, 'sw'], [2, -1.5, 'sw'], [3.4, -1.5, 'm'], [4, -1.5, 'm'], [4, -0.6, 'm'], [4, 0.9, 'g'], [4, 1.5, 'g'], [0.8, 1.5, 'g']] }
        ],
        nodeLabels: [{ n: 'sw', h: 'After the switch', s: 'Pressure after the valve', at: [-0.1, -1.5] }]
      });
      const S = {}; let st = 0, t = 0, i = 0, cfg = {}, hold = 0;
      const U0 = 24, R = 2, Lh = 2, Vav = 600;
      S.step = k => {
        st = k; t = 0; i = 0;
        cfg = { L: k >= 1, D: k >= 3 };
        B.show(['g', 'v', 'sw', 'm', 'V', 'S', 'R', cfg.L ? 'L' : 'Wb', 'src', 'load'].concat(cfg.D ? ['D', 'dio'] : []));
        B.labels(); W.label('ref', lbl('0 V reference plane', 'Water level (pressure 0)'), [-4.6, 0.02, 2.2], 'dim');
      };
      S.update = (dt, P) => {
        t += dt;
        let on;
        if (st === 0) on = (t % 3) < 1.6; else if (st === 1) on = true; else if (st === 2 || st === 3) on = (t % 5) < 3; else on = (t % 0.5) < (P.D || 0.5) * 0.5;
        let vsw = 0, iS = 0, iD = 0, spike = false;
        const n = 40, h = dt / n;
        for (let j = 0; j < n; j++) {
          if (on) { vsw = U0; }
          else if (i > 1e-4) { if (cfg.D) vsw = -0.7; else if (cfg.L) { vsw = U0 - Vav; spike = true; } else vsw = 0; }
          else { vsw = 0; i = 0; }
          if (cfg.L) { i += (vsw - R * i) / Lh * h; if (!on && i < 0) i = 0; } else i = Math.max(0, vsw / R);
        }
        if (on) { iS = i; iD = 0; } else if (cfg.D && i > 1e-4) { iD = i; iS = 0; } else { iS = i; iD = 0; }
        if (spike) hold = 1.5; hold = Math.max(0, hold - dt);
        B.set({ g: 0, v: U0, sw: vsw, m: cfg.L ? vsw - R * i : 0 }, { src: iS / 12, dio: iD / 12, load: i / 12 }, { S: { on }, D: { on: iD > 0.01 } });
        W.hud(rows([['Switch', on ? 'Closed' : 'Open'], ['Current i', i.toFixed(2) + ' A', i / 12], ['Voltage across the switch', (U0 - vsw).toFixed(0) + ' V', Math.min(1, Math.abs(U0 - vsw) / 600)], hold > 0 ? ['⚠', 'Spike: switch breakdown'] : ['Freewheeling diode', cfg.D ? (iD > 0.01 ? 'Conducting' : 'Blocking') : 'None']]));
      };
      return S;
    }
  });

  /* =====================================================================
     ch3  buck converter
     ===================================================================== */
  M3D.story('bk', {
    title: 'How the buck converter grows step by step', wide: 1.55, softHud: true, cam: { r: 16, th: 0, ph: 0.62, target: [0, 0.5, 0.6] },
    steps: [
      { t: 'Switch straight to the load: the output is a square wave', hard: VH + '<br>A 48 V source feeds the load resistor through the switch. Switch closed: 48 V across the load; open: 0 V. The average is D·48 V, but the load actually sees a square wave jumping up and down.', soft: VS + '<br>The water tower feeds the user through a valve. As the valve opens and closes, the pressure at the user is 48 one moment and 0 the next.' },
      { t: 'Add an inductor in series: a spike at turn-off', hard: 'To smooth the current, put an inductor in series. But when the switch opens, the inductor current has nowhere to go; the node after the switch is dragged to hundreds of volts below zero (off the scale) and the switch breaks down: the same story as in Chapter 0.', soft: 'Add a long pipe to steady the flow. But closing the valve brings the water hammer back.' },
      { t: 'Add a freewheeling diode: continuous current', hard: 'Add a freewheeling diode (anode to ground). When the switch opens, the inductor current keeps flowing from ground through the diode, and the switch node drops only to about 0 V. The inductor current becomes a triangle wave rippling around its average. The load voltage = R·i is already much smoother than the square wave, but it still ripples.', soft: 'Add a bypass with a check valve: when the main valve closes, the water column “sucks” water from the low reservoir and keeps flowing. The flow becomes a gently rippling triangle.' },
      { t: 'Add an output capacitor: the output flattens', hard: 'Put a capacitor in parallel with the load. The AC part of the inductor current flows into the capacitor, the DC part flows through the load, and the output voltage is almost a flat line: U<sub>a</sub> ≈ D·U<sub>e</sub>. Watch the balls in the capacitor branch move back and forth, while those in the load branch flow steadily.', soft: 'Add a <b>water tank</b> in front of the user. The tank takes up and gives back the surplus as the flow rises and falls, and the pressure at the user hardly moves.' },
      { t: 'Adjust the duty cycle', ctl: [{ k: 'D', label: 'Duty cycle D', min: 0.1, max: 0.9, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) }],
        hard: 'Drag the duty cycle: the output voltage (the height of the load wire) follows as D·U<sub>e</sub>. The switch node only ever jumps between 48 V and 0 V; it is the inductor and capacitor that extract its average.', soft: 'The larger the fraction of time the valve is open, the higher the water level (pressure) in the tank, exactly duty cycle D × 48 V.' },
      { t: 'Lighter load: discontinuous current', ctl: [{ k: 'D', label: 'Duty cycle D', min: 0.1, max: 0.9, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) }, { k: 'Rl', label: 'Load resistor R', min: 2, max: 40, step: 1, v: 30, fmt: v => v + ' Ω' }],
        hard: 'Turn the load resistance up (the current gets smaller). The inductor current falls to zero and stays there within each cycle: discontinuous conduction. The diode blocks too, and the switch node “floats” up to the output voltage (watch an extra step appear between 0 and 48 V). Volt-second balance is broken, and the output voltage rises above D·U<sub>e</sub>.', soft: 'When the user draws very little water, the long column comes to a complete stop for a moment in every cycle. The pressure after the valve then equals the tank pressure, and the water level sits higher than duty cycle D × 48 V.' }
    ],
    build(W) {
      const B = M3D.board(W, {
        hs: 0.075, hMax: 4.2, Vref: 48, box: [-6, 6, -2.2, 2.2], per: 1.3,
        nodes: {
          g: [[-5, 0, -5, 1.5], [-5, 1.5, 4.5, 1.5], [-1.2, 1.5, -1.2, 1.0], [2.2, 1.5, 2.2, 0.9], [4.5, 1.5, 4.5, 0.9]],
          v: [[-5, 0, -5, -1.5], [-5, -1.5, -3.5, -1.5]],
          x: [[-2, -1.5, -0.6, -1.5], [-1.2, -1.5, -1.2, -0.3]],
          o: [[1.0, -1.5, 4.5, -1.5], [2.2, -1.5, 2.2, -0.4], [4.5, -1.5, 4.5, -0.4]]
        },
        parts: [
          { id: 'V', type: 'V', a: 'g', b: 'v', pa: [-5, 0], pb: [-5, 0], lbl: lbl('U<sub>e</sub> = 48 V', 'Tower 48'), lo: [-0.8, 0] },
          { id: 'S', type: 'S', a: 'v', b: 'x', pa: [-3.5, -1.5], pb: [-2, -1.5], lbl: lbl('Switch S', 'Valve') },
          { id: 'D', type: 'D', a: 'g', b: 'x', pa: [-1.2, 1.0], pb: [-1.2, -0.3], lbl: lbl('Freewheeling diode', 'Check valve'), lo: [-0.9, 0] },
          { id: 'L', type: 'L', a: 'x', b: 'o', pa: [-0.6, -1.5], pb: [1.0, -1.5], lbl: lbl('Inductor L', 'Long pipe') },
          { id: 'Wb', type: 'W', a: 'x', b: 'o', pa: [-0.6, -1.5], pb: [1.0, -1.5] },
          { id: 'C', type: 'C', a: 'o', b: 'g', pa: [2.2, -0.4], pb: [2.2, 0.9], lbl: lbl('Capacitor C', 'Water tank'), lo: [0.8, 0] },
          { id: 'R', type: 'R', a: 'o', b: 'g', pa: [4.5, -0.4], pb: [4.5, 0.9], lbl: lbl('Load R', 'User'), lo: [0.8, 0] }
        ],
        flows: [
          { id: 'src', pts: [[-1.2, 1.5, 'g'], [-5, 1.5, 'g'], [-5, 0, 'g'], [-5, 0, 'v'], [-5, -1.5, 'v'], [-3.5, -1.5, 'v'], [-2, -1.5, 'x'], [-1.2, -1.5, 'x']] },
          { id: 'dio', pts: [[-1.2, 1.5, 'g'], [-1.2, 1.0, 'g'], [-1.2, -0.3, 'x'], [-1.2, -1.5, 'x']] },
          { id: 'ind', pts: [[-1.2, -1.5, 'x'], [-0.6, -1.5, 'x'], [1.0, -1.5, 'o'], [2.2, -1.5, 'o']] },
          { id: 'cap', pts: [[2.2, -1.5, 'o'], [2.2, -0.4, 'o'], [2.2, 0.9, 'g'], [2.2, 1.5, 'g']] },
          { id: 'load', pts: [[2.2, -1.5, 'o'], [4.5, -1.5, 'o'], [4.5, -0.4, 'o'], [4.5, 0.9, 'g'], [4.5, 1.5, 'g'], [2.2, 1.5, 'g']] },
          { id: 'ret', pts: [[2.2, 1.5, 'g'], [-1.2, 1.5, 'g']] }
        ],
        nodeLabels: [{ n: 'x', h: 'Switch node', s: 'After the valve', at: [-1.6, -1.9] }, { n: 'o', h: 'Output U<sub>a</sub>', s: 'Tank pressure', at: [3.4, -1.9] }]
      });
      const S = {}; let st = 0, t = 0, i = 0, vc = 0, cfg = {};
      const Ue = 48, Lh = 4, Cf = 1.5, T = 1.0, Vav = 400;
      S.step = k => {
        st = k; t = 0;
        cfg = { L: k >= 1, D: k >= 2, C: k >= 3 };
        const R = k === 5 ? 30 : 4;
        i = cfg.L ? 0.5 * Ue / R : 0; vc = cfg.C ? 0.5 * Ue : 0; S.needPre = cfg.D;
        B.show(['g', 'v', 'x', 'o', 'V', 'S', 'R', cfg.L ? 'L' : 'Wb', 'src', 'ind', 'load', 'ret'].concat(cfg.D ? ['D', 'dio'] : [], cfg.C ? ['C', 'cap'] : []));
        B.labels();
      };
      let vx = 0, vo = 0, spike = false, dcm = false, hold = 0;
      const sim = (dt, D, R) => {
        t += dt;
        const Tp = st === 1 ? 3 : T, on = (t % Tp) < D * Tp;
        spike = false; dcm = false;
        const n = Math.max(1, Math.ceil(dt / 0.002)), h = dt / n;
        for (let j = 0; j < n; j++) {
          if (!cfg.L) { vx = on ? Ue : 0; vo = vx; i = vo / R; continue; }
          if (on) vx = Ue;
          else if (i > 1e-4) vx = cfg.D ? -0.7 : (spike = true, Ue - Vav);
          else { i = 0; vx = cfg.C ? vc : 0; dcm = cfg.D; }
          if (cfg.C) { i += (vx - vc) / Lh * h; if (!on && i < 0) i = 0; vc += (i - vc / R) / Cf * h; vo = vc; }
          else { i += (vx - R * i) / Lh * h; if (!on && i < 0) i = 0; vo = R * i; }
        }
        return on;
      };
      S.pre = (D, R) => { const t0 = t; for (let k = 0; k < 600; k++) sim(0.1, D, R); t = t0; };
      S.update = (dt, P) => {
        const D = st >= 4 ? (P.D || 0.5) : 0.5, R = st === 5 ? (P.Rl || 30) : 4;
        if (S.needPre) { S.pre(D, R); S.needPre = false; t = 0; }
        const on = sim(dt, D, R);
        if (spike) hold = 1.2; hold = Math.max(0, hold - dt);
        const iL = cfg.L ? i : vo / R, iR = vo / R, iC = cfg.C ? iL - iR : 0, iS = on ? iL : (cfg.D ? 0 : iL), iD = !on && cfg.D ? iL : 0;
        B.set({ g: 0, v: Ue, x: vx, o: vo }, { src: iS / 12, dio: iD / 12, ind: iL / 12, cap: iC / 4, load: iR / 12, ret: iL / 12 }, { S: { on }, D: { on: iD > 0.01 } });
        W.hud(rows([['Switch', on ? 'Closed' : 'Open'], ['Duty cycle D', D.toFixed(2)], ['Output U<sub>a</sub>', vo.toFixed(1) + ' V', vo / 48], ['D·U<sub>e</sub>', (D * Ue).toFixed(1) + ' V'], ['Inductor current', iL.toFixed(2) + ' A', iL / 12], hold > 0 ? ['⚠', 'Spike: switch breakdown'] : ['Mode', !cfg.D ? '—' : dcm ? 'Discontinuous' : 'Continuous']]));
      };
      return S;
    }
  });

  /* =====================================================================
     ch2  three-phase bridge rectifier
     ===================================================================== */
  M3D.story('rc', {
    title: 'Three-phase bridge: the top row picks the highest, the bottom row the lowest', wide: 1.55, softHud: true, cam: { r: 17.5, th: 0.1, ph: 0.68, target: [-0.5, 0.2, 0.3] },
    steps: [
      { t: 'Three-phase source: three wires rising and falling in turn', hard: VH + '<br>The three sources on the left start from the neutral point N (0 V) and lift the three wires L1, L2, L3 to their respective phase voltages: 325 V peak, lagging one another by 120° (the animation is slowed down to 4 seconds per cycle). Watch the three wires rise and fall in turn like pistons.', soft: VS + '<br>Three pumps pressurize in turn; the pressure in the three pipes rises and falls in turn, like three pistons pushing up one after another.' },
      { t: 'The three top diodes: the highest phase always conducts', hard: 'Each phase is connected to the upper DC bus through a diode (anode on the phase wire). Whichever phase is highest, its diode is forward-biased and conducts (glows green), pushing the bus up to its own height; the other two are reverse-biased. The height of the bus is the upper envelope of the three phase voltages.', soft: 'Each of the three pipes feeds the upper main through a check valve. The pressure in the main always equals the highest of the three pipes, and only that pipe’s check valve is open (green).' },
      { t: 'The three bottom diodes + load: highest minus lowest', hard: 'The three bottom diodes connect to the lower bus (cathode on the phase wire). Whichever phase is lowest, its diode conducts and pulls the lower bus down to it. With the load connected (inductor + resistor), the DC current flows from the highest phase through the upper diode, the load and the lower diode back to the lowest phase. u<sub>d</sub> = highest − lowest; the conduction pair changes 6 times per cycle, and the average is 1.35·U<sub>L</sub> ≈ 540 V.', soft: 'Below, add another row of check valves facing the other way; the lower main always equals the lowest pipe. The user (the load) is connected between the upper and lower mains, so the pressure difference is “highest minus lowest”. Water flows out of the highest pipe and returns through the lowest.' },
      { t: 'Replace with thyristors: firing angle α', ctl: [{ k: 'a', label: 'Firing angle α', min: 0, max: 85, step: 1, v: 40, fmt: v => v + '°' }],
        hard: 'Replace the diodes with thyristors. When the moment to commutate arrives, the new thyristor has not yet received its gate pulse (the yellow dot flashes, then it conducts), so the old one keeps conducting and the bus follows the old phase downward. The larger α is, the lower the bus is chopped: U<sub>dα</sub> = U<sub>di0</sub>·cos α.', soft: 'Replace the check valves with a <b>flap gate + gatekeeper</b>. The gatekeeper deliberately opens the new gate a little late, so the old gate stays open longer, the main pressure is dragged downward, and the average pressure difference drops.' },
      { t: 'α > 90°: inverter operation, energy back to the grid', ctl: [{ k: 'a2', label: 'Firing angle α', min: 90, max: 150, step: 1, v: 120, fmt: v => v + '°' }],
        hard: 'Replace the load with a DC motor that is being driven along (say a crane lowering a weight); its back EMF pushes back. With α &gt; 90°, the upper bus is below the lower bus for most of the time and the average voltage is negative; the current direction does not change (a thyristor conducts in one direction only), so the power U<sub>d</sub>·I<sub>d</sub> is negative: energy flows from the motor back to the grid through the rectifier bridge.', soft: 'A pump downstream (the motor being driven by the falling weight) is pushing back. The gatekeeper waits too long, so the upper main ends up at a lower pressure than the lower main, yet the water still flows the same way: the downstream pump is pushing water back into the network.' }
    ],
    build(W) {
      const Up = 325, xs = [-2.2, 0, 2.2], zs = [-0.9, 0, 0.9], xL = 4.6;
      const nodes = { N: [[-6, -0.9, -6, 0.9]], dp: [[xs[0], -2.4, xL, -2.4], [xL, -2.4, xL, -1.5]], dn: [[xs[0], 2.4, xL, 2.4], [xL, 2.4, xL, 1.5]], lm: [[xL, -0.3, xL, 0.2]] };
      const parts = [], flows = [];
      for (let k = 0; k < 3; k++) {
        nodes['p' + k] = [[-6, zs[k], xs[k], zs[k]], [xs[k], zs[k] - 0.3, xs[k], zs[k] + 0.3]];
        parts.push({ id: 'V' + k, type: 'V', a: 'N', b: 'p' + k, pa: [-6, zs[k]], pb: [-6, zs[k]], lbl: k === 1 ? lbl('Three-phase source', 'Three pumps') : null, lo: [-1.2, 0] });
        ['D', 'T'].forEach(ty => {
          parts.push({ id: ty + 'u' + k, type: ty, a: 'p' + k, b: 'dp', pa: [xs[k], zs[k] - 0.3], pb: [xs[k], -2.4] });
          parts.push({ id: ty + 'l' + k, type: ty, a: 'dn', b: 'p' + k, pa: [xs[k], 2.4], pb: [xs[k], zs[k] + 0.3] });
        });
        flows.push({ id: 'ph' + k, pts: [[-6, zs[k], 'N'], [-6, zs[k], 'p' + k], [xs[k], zs[k], 'p' + k]] });
        flows.push({ id: 'u' + k, pts: [[xs[k], zs[k], 'p' + k], [xs[k], zs[k] - 0.3, 'p' + k], [xs[k], -2.4, 'dp']] });
        flows.push({ id: 'l' + k, pts: [[xs[k], 2.4, 'dn'], [xs[k], zs[k] + 0.3, 'p' + k], [xs[k], zs[k], 'p' + k]] });
      }
      flows.push({ id: 'n01', pts: [[-6, 0, 'N'], [-6, -0.9, 'N']] }, { id: 'n21', pts: [[-6, 0, 'N'], [-6, 0.9, 'N']] });
      [0, 1].forEach(s => { flows.push({ id: 'bp' + s, pts: [[xs[s], -2.4, 'dp'], [xs[s + 1], -2.4, 'dp']] }); flows.push({ id: 'bn' + s, pts: [[xs[s + 1], 2.4, 'dn'], [xs[s], 2.4, 'dn']] }); });
      flows.push({ id: 'load', pts: [[xs[2], -2.4, 'dp'], [xL, -2.4, 'dp'], [xL, -1.5, 'dp'], [xL, -0.3, 'lm'], [xL, 0.2, 'lm'], [xL, 1.5, 'dn'], [xL, 2.4, 'dn'], [xs[2], 2.4, 'dn']] });
      parts.push({ id: 'Lf', type: 'L', a: 'dp', b: 'lm', pa: [xL, -1.5], pb: [xL, -0.3], lbl: lbl('Smoothing inductor', 'Long pipe'), lo: [1.0, 0] });
      parts.push({ id: 'Rl', type: 'R', a: 'lm', b: 'dn', pa: [xL, 0.2], pb: [xL, 1.5], lbl: lbl('Load resistor', 'User'), lo: [1.0, 0] });
      parts.push({ id: 'Mo', type: 'M', a: 'lm', b: 'dn', pa: [xL, 0.2], pb: [xL, 1.5], lbl: lbl('DC motor (being driven)', 'Downstream pump'), lo: [1.2, 0] });
      const B = M3D.board(W, { hs: 3.6 / 565, hMax: 4.2, Vref: 400, box: [-6.5, 6, -2.8, 2.8], per: 1.2, nodes, parts, flows,
        nodeLabels: [{ n: 'dp', h: 'Upper DC bus', s: 'Upper main', at: [1.1, -2.75] }, { n: 'dn', h: 'Lower DC bus', s: 'Lower main', at: [1.1, 2.75] }] });
      const S = {}; let st = 0, th = 0, ud = [], prev = { u: -1, l: -1 }, flash = {};
      const ph = (t, k) => Up * Math.sin(t - k * TAU / 3);
      S.step = k => {
        st = k; ud = [];
        const base = ['N', 'p0', 'p1', 'p2', 'V0', 'V1', 'V2', 'ph0', 'ph1', 'ph2', 'n01', 'n21'];
        const dev = k >= 3 ? 'T' : 'D';
        let list = base.slice();
        if (k >= 1) list = list.concat(['dp', dev + 'u0', dev + 'u1', dev + 'u2']);
        if (k >= 2) list = list.concat(['dn', 'lm', dev + 'l0', dev + 'l1', dev + 'l2', 'Lf', k === 4 ? 'Mo' : 'Rl', 'u0', 'u1', 'u2', 'l0', 'l1', 'l2', 'bp0', 'bp1', 'bn0', 'bn1', 'load']);
        B.show(list); B.labels();
        W.label('N', lbl('Neutral point N (0 V)', 'Water level'), [-6.6, 0.1, 1.2], 'dim');
        ['L1', 'L2', 'L3'].forEach((n, j) => W.label('ph' + j, n, [-4.8, 0, zs[j]], 'ph' + j));
      };
      S.update = (dt, P) => {
        th += dt * TAU / 4;
        const a = st === 4 ? (P.a2 != null ? P.a2 : 120) * PI / 180 : st === 3 ? (P.a != null ? P.a : 40) * PI / 180 : 0, deg = th * 180 / PI;
        const v = [0, 1, 2].map(k => ph(th, k));
        let ju = 0, jl = 0;
        for (let j = 0; j < 3; j++) { if (mod(deg - a * 180 / PI - 30 - 120 * j, 360) < 120) ju = j; if (mod(deg - a * 180 / PI - 210 - 120 * j, 360) < 120) jl = j; }
        const V = { N: 0, p0: v[0], p1: v[1], p2: v[2] };
        const Id = st >= 2 ? 1 : 0, Id_A = 50;
        const vdp = st >= 1 ? v[ju] : 0, vdn = st >= 2 ? v[jl] : 0;
        V.dp = vdp; V.dn = vdn;
        const Ud0 = 1.35 * 400, Uavg = Ud0 * Math.cos(a);
        const E = st === 4 ? Uavg - 0.5 * Id_A : 0;
        V.lm = vdn + (st === 4 ? E : 1.0 * (Uavg));
        const I = {};
        for (let k = 0; k < 3; k++) { const pc = (k === ju ? Id : 0) - (k === jl ? Id : 0); I['ph' + k] = pc; I['u' + k] = k === ju ? Id : 0; I['l' + k] = k === jl ? Id : 0; }
        I.n01 = I.ph0; I.n21 = I.ph2;
        I.bp0 = ju === 0 ? Id : 0; I.bp1 = ju <= 1 ? Id : 0; I.bn0 = jl === 0 ? Id : 0; I.bn1 = jl <= 1 ? Id : 0; I.load = Id;
        const dev = st >= 3 ? 'T' : 'D', Sx = {};
        if (prev.u !== ju) flash.u = 0.5; if (prev.l !== jl) flash.l = 0.5; prev = { u: ju, l: jl };
        flash.u = Math.max(0, (flash.u || 0) - dt); flash.l = Math.max(0, (flash.l || 0) - dt);
        for (let k = 0; k < 3; k++) { Sx[dev + 'u' + k] = { on: st >= 1 && k === ju, fire: st >= 3 && k === ju && flash.u > 0 }; Sx[dev + 'l' + k] = { on: st >= 2 && k === jl, fire: st >= 3 && k === jl && flash.l > 0 }; }
        Sx.Mo = { w: st === 4 ? -2 : 0 };
        B.set(V, I, Sx);
        ud.push(vdp - vdn); if (ud.length > 240) ud.shift();
        const avg = ud.reduce((s, x) => s + x, 0) / ud.length;
        const r = [['α', (a * 180 / PI).toFixed(0) + '°'], ['Upper DC bus', vdp.toFixed(0) + ' V'], ['Lower DC bus', st >= 2 ? vdn.toFixed(0) + ' V' : '—']];
        if (st >= 2) r.push(['u<sub>d</sub> instantaneous', (vdp - vdn).toFixed(0) + ' V', Math.abs(vdp - vdn) / 565], ['U<sub>d</sub> theoretical average', Uavg.toFixed(0) + ' V'], ['Power direction', Uavg >= 0 ? 'Grid → load' : 'Motor → grid']);
        W.hud(rows(r));
      };
      return S;
    }
  });

  /* =====================================================================
     ch4  two-level three-phase inverter
     ===================================================================== */
  M3D.story('iv', {
    title: 'Inverter: “drawing” three-phase AC with switches', wide: 1.55, softHud: true, cam: { r: 20, th: 0.05, ph: 0.66, target: [0, 0.3, 0.3] },
    steps: [
      { t: 'One bridge leg: either the positive rail or the negative rail', hard: VH + '<br>DC link: +280 V on top, −280 V on the bottom (with the midpoint at 0). The two switches of one bridge leg take turns (never at the same time), so the output point is either lifted to +280 V or pulled down to −280 V — there is no in-between state.', soft: VS + '<br>High tower +280, low reservoir −280. One three-way valve connects the outlet either to the tower or to the reservoir: those are the only two pressures.' },
      { t: 'PWM: making the average follow a sine', ctl: [{ k: 'm', label: 'Modulation index m', min: 0, max: 1, step: 0.05, v: 0.8, fmt: v => v.toFixed(2) }],
        hard: 'The switches no longer split the time evenly; the duty cycle is modulated sinusoidally: when the sine is positive, the upper switch conducts longer. The output point still jumps only between ±280 V, but the green ring (the average over one switching period) rises and falls slowly along a sine, with amplitude m·U<sub>d</sub>/2.', soft: 'The fraction of time the three-way valve connects to the tower changes slowly like a sine: the pressure after the valve still takes only two values, but the “average pressure” (the green ring) follows a sine.' },
      { t: 'Three bridge legs + motor windings: the current is almost sinusoidal', ctl: [{ k: 'm', label: 'Modulation index m', min: 0, max: 1, step: 0.05, v: 0.8, fmt: v => v.toFixed(2) }],
        hard: 'The three bridge legs are offset by 120° and feed the motor’s three windings (star connection). The winding inductance “smooths out” the pulsed voltage, and the three phase currents become nearly sinusoidal (watch the balls change speed and direction slowly). Notice that the star point (the common point of the windings) jumps too: it is the average of the three output voltages — that is the common-mode voltage.', soft: 'The three three-way valves are offset by a third of a cycle and feed the motor’s three long pipes. The inertia of the long pipes smooths out the pulsed pressure, and the flows in the three pipes swing back and forth like sines.' },
      { t: 'Slow motion: 8 switching states', ctl: [{ k: 'm', label: 'Modulation index m', min: 0, max: 1, step: 0.05, v: 0.8, fmt: v => v.toFixed(2) }],
        hard: 'Slow time down 6×. The top right shows the current switching state (1 = upper switch on). Three bridge legs give only 2³ = 8 combinations: 6 active vectors and the two zero vectors 000 and 111. With a zero vector all three outputs are at the same height, the line voltages are zero, and the current freewheels through the inductances.', soft: 'Watch the combinations of the three valves in slow motion: up (1) or down (0), only 8 in all. When all three connect to the same side (000 or 111), the three pipes are at the same pressure and the water keeps flowing on inertia alone.' }
    ],
    build(W) {
      const Ud = 560, xs = [-3.2, -1.2, 0.8], zs = [-0.9, 0, 0.9], xm = 3.2, xst = 5.2;
      const nodes = { P: [[-5.6, -1.0, -5.6, -2.4], [-5.6, -2.4, xs[2], -2.4]], Z: [[-5.6, -1.0, -5.6, 1.0]], Q: [[-5.6, 1.0, -5.6, 2.4], [-5.6, 2.4, xs[2], 2.4]], st: [[xst, -0.8, xst, 0.8]] };
      const parts = [{ id: 'VP', type: 'V', a: 'Z', b: 'P', pa: [-5.6, -1.0], pb: [-5.6, -1.0], lbl: lbl('U<sub>d</sub>/2', 'Water tower'), lo: [-0.9, 0] }, { id: 'VQ', type: 'V', a: 'Q', b: 'Z', pa: [-5.6, 1.0], pb: [-5.6, 1.0], lbl: lbl('U<sub>d</sub>/2', 'Reservoir'), lo: [-0.9, 0] }];
      const flows = [];
      for (let k = 0; k < 3; k++) {
        nodes['o' + k] = [[xs[k], zs[k] - 0.3, xs[k], zs[k] + 0.3], [xs[k], zs[k], xm, zs[k]]];
        parts.push({ id: 'Su' + k, type: 'S', a: 'P', b: 'o' + k, pa: [xs[k], -2.4], pb: [xs[k], zs[k] - 0.3] });
        parts.push({ id: 'Sl' + k, type: 'S', a: 'o' + k, b: 'Q', pa: [xs[k], zs[k] + 0.3], pb: [xs[k], 2.4] });
        parts.push({ id: 'Lw' + k, type: 'L', a: 'o' + k, b: 'st', pa: [xm, zs[k]], pb: [xst, zs[k]], lbl: k === 1 ? lbl('Motor windings (R + L)', 'The motor’s long pipes') : null, lo: [0, -0.5] });
        flows.push({ id: 'su' + k, pts: [[xs[k], -2.4, 'P'], [xs[k], zs[k] - 0.3, 'o' + k], [xs[k], zs[k], 'o' + k]] });
        flows.push({ id: 'sl' + k, pts: [[xs[k], 2.4, 'Q'], [xs[k], zs[k] + 0.3, 'o' + k], [xs[k], zs[k], 'o' + k]] });
        flows.push({ id: 'w' + k, pts: [[xs[k], zs[k], 'o' + k], [xm, zs[k], 'o' + k], [xst, zs[k], 'st']] });
      }
      const B = M3D.board(W, { hs: 3.4 / 280, hMax: 4.2, Vref: 280, box: [-6, 6, -2.8, 2.8], per: 1.2, nodes, parts, flows,
        nodeLabels: [{ n: 'o0', h: 'Output a', s: 'After valve a', at: [xs[0] - 0.6, zs[0]] }, { n: 'st', h: 'Star point', s: 'Junction', at: [xst + 0.6, 0] }] });
      const ring = new W.T.Mesh(new W.T.TorusGeometry(0.32, 0.06, 8, 32), new W.T.MeshBasicMaterial({ color: 0x2fd36b })); ring.rotation.x = PI / 2; W.add(ring);
      const S = {}; let st = 0, t = 0, ii = [0, 0, 0];
      const f1 = 1 / 8, mf = 9, R = 5, Lh = 0.6;
      S.step = k => {
        st = k;
        const legs = k >= 2 ? [0, 1, 2] : [0];
        let list = ['P', 'Z', 'Q', 'VP', 'VQ'];
        legs.forEach(j => list.push('o' + j, 'Su' + j, 'Sl' + j));
        if (k >= 2) { list.push('st'); [0, 1, 2].forEach(j => list.push('Lw' + j, 'w' + j, 'su' + j, 'sl' + j)); }
        B.show(list); B.labels();
        ring.visible = k >= 1;
        W.label('P', lbl('+U<sub>d</sub>/2 = +280 V', 'Water tower +280'), [-4.0, 3.6, -2.6], 'red'); W.label('Q', lbl('−U<sub>d</sub>/2 = −280 V', 'Reservoir −280'), [-4.0, -3.2, 2.6], 'blue');
      };
      S.update = (dt, P) => {
        const slow = st === 3 ? 6 : 1; t += dt / slow;
        const m = st >= 1 ? (P.m != null ? P.m : 0.8) : 0;
        const th = TAU * f1 * t, x = mod(t * f1 * mf, 1), car = x < 0.5 ? 4 * x - 1 : 3 - 4 * x;
        const ref = [0, 1, 2].map(k => m * Math.sin(th - k * TAU / 3));
        const sw = st === 0 ? [mod(t, 2) < 1 ? 1 : 0, 0, 0] : ref.map(r => r > car ? 1 : 0);
        const vo = sw.map(s => s ? Ud / 2 : -Ud / 2);
        const legs = st >= 2 ? 3 : 1;
        const vst = st >= 2 ? (vo[0] + vo[1] + vo[2]) / 3 : 0;
        if (st >= 2) { const n = 20, h = dt / slow / n; for (let j = 0; j < n; j++) for (let k = 0; k < 3; k++) ii[k] += (vo[k] - vst - R * ii[k]) / Lh * h; }
        else ii = [0, 0, 0];
        const V = { P: Ud / 2, Z: 0, Q: -Ud / 2, st: vst }, I = {}, Sx = {};
        for (let k = 0; k < 3; k++) {
          V['o' + k] = k < legs ? vo[k] : 0;
          Sx['Su' + k] = { on: !!sw[k] }; Sx['Sl' + k] = { on: !sw[k] };
          I['w' + k] = ii[k] / 40; I['su' + k] = sw[k] ? ii[k] / 40 : 0; I['sl' + k] = sw[k] ? 0 : ii[k] / 40;
        }
        B.set(V, I, Sx);
        const avg = (m * Math.sin(th)) * Ud / 2;
        ring.position.set(xs[0] + 0.55, Math.max(-4.2, Math.min(4.2, avg * 3.4 / 280)), zs[0]);
        const r = [['Switching state (a b c)', st >= 2 ? sw.join(' ') : String(sw[0])], ['Output a', vo[0].toFixed(0) + ' V'], ['Average of a (green ring)', st >= 1 ? avg.toFixed(0) + ' V' : '—']];
        if (st >= 2) { const zero = sw[0] === sw[1] && sw[1] === sw[2]; r.push(['Line voltage u<sub>ab</sub>', (vo[0] - vo[1]).toFixed(0) + ' V'], ['Star-point voltage', vst.toFixed(0) + ' V'], ['i<sub>a</sub>', ii[0].toFixed(1) + ' A', Math.abs(ii[0]) / 45], ['Vector', zero ? 'Zero vector' : 'Active vector']); }
        W.hud(rows(r));
      };
      return S;
    }
  });
})();
