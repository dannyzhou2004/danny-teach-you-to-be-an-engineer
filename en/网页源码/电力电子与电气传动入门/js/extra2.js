/* 补充知识点（第三批）：变频器整机、驱动与保护、传感器与采样。依赖 extra.js 里的 X。 */

/* ===== 拆开一台变频器（第 4 章） ===== */
(function () {
  const BL = [
    { k: 'grid', t: 'Grid 3~ 400 V', h: 'Three-phase 400 V, 50 Hz grid (RMS line voltage). After rectification the DC-link voltage is about 1.35 × 400 ≈ 540 V.', s: 'Water tower: the supply (the grid).' },
    { k: 'line', t: 'Line reactor / filter', h: 'Inductance in series with the input (together with an EMC filter). It widens the narrow current pulses from the rectifier, reducing harmonics (chapter 2) and damping grid surges.', s: 'A buffer section in the inlet pipe so the water does not rush in jerks.' },
    { k: 'rect', t: 'Bridge rectifier (6 diodes)', h: 'Uncontrolled three-phase bridge (chapter 2, B6): converts AC into pulsating DC. It conducts in one direction only, so it <b>cannot feed energy back to the grid</b>.', s: 'A set of check valves: water can flow from the tower to the tank, but not back.' },
    { k: 'pre', t: 'Pre-charge resistor + bypass contactor', h: 'At power-up the DC-link capacitor is empty, like a short circuit, so the current is huge. First charge it slowly through a resistor until nearly 540 V (typically above about 80 %), then close the contactor to bypass the resistor. If pre-charge does not finish, the drive reports <b>undervoltage</b> or restricts operation.', s: 'Filling an empty tank at full flow would burst the pipes; first use a small tap, and open it fully once the tank is nearly full.' },
    { k: 'cap', t: 'DC-link capacitor (electrolytic)', h: 'Holds the DC-link voltage steady, supplies pulse currents to the inverter bridge, and buffers energy during braking. It stores little energy: charging 1 mF from 540 V to 700 V absorbs only about 99 J, so braking a large inertia needs a braking resistor or regeneration. Electrolytics dislike heat and age, and are the most common life-limiting part of a drive.', s: 'A large tank that steadies the pressure. It is not very big, so it cannot take much water at once.' },
    { k: 'brake', t: 'Braking chopper + braking resistor', h: 'When the motor brakes, the DC-link voltage is pushed up; once it exceeds a set level (about 780 V on a 400 V drive), the braking chopper turns on and burns the excess energy in the resistor, pulling the voltage back down. Without it, decelerating too fast gives an <b>overvoltage</b> trip.', s: 'An overflow on the tank: open it when there is too much water and let the surplus out.' },
    { k: 'inv', t: 'Inverter bridge (6 IGBTs)', h: 'Two-level inverter (chapter 4): PWM converts the DC-link voltage into three-phase AC with adjustable amplitude and frequency. This is where a drive produces most of its heat, so datasheets and cooling matter.', s: 'Three three-way valves switching rapidly to create a flow that can be adjusted in size and rhythm.' },
    { k: 'ctrl', t: 'Control board (current loop, speed loop, protection)', h: 'Runs the current and speed loops (chapter 7) and generates PWM; it also measures DC-link voltage, phase currents (and encoder), and blocks the pulses on overcurrent, overvoltage, undervoltage or overtemperature.', s: 'The brain: watches pressure and flow and decides which valve to open at any moment.' },
    { k: 'motor', t: 'Motor (+ encoder)', h: 'The motor turns electrical energy into mechanical energy; when braking it works in reverse as a generator, returning kinetic energy to the DC link. The encoder reports speed and position to the control board.', s: 'A water wheel: pushed round by the water, and when braked it pushes water back.' }
  ];
  const J = 'M DC-link capacitor 1 mF charged from 540 V to 700 V';
  X.block('ch4', {
    id: 'x-drive', title: 'The whole drive: open one up and see what is inside',
    why3: ['Drive structure', ['The earlier chapters covered rectification, DC link, inverter, braking and control separately, but how are they connected inside one drive? On your first day you are handed a box.', 'You have learned the individual parts; now see how they fit together into one machine.'], ['Draw "AC–DC–AC" as an energy path: grid → rectifier → DC-link capacitor → inverter bridge → motor, with pre-charge, braking and the control board alongside. Click each block to see what it does and what symptom appears when it fails.', 'It is a water path: tower → check valve → large tank → three-way valve → water wheel, with a small tap (pre-charge), an overflow (braking) and a brain (control).'], ['Everyday life: control boards of inverter air conditioners and refrigerator compressors<br>', 'Factory / site: drives on fans, pumps, conveyors and cranes; fault codes OC, OV, UV are these blocks raising the alarm']],
    how: 'Switch between "motoring" and "braking" to see the direction of the energy flow (small gold dots). Click any block below to see its role. The rectifier uses diodes, so during braking energy cannot return to the grid and can only go to the DC-link capacitor and braking resistor.',
    ana: 'The grid is a water tower, the rectifier a check valve, the DC-link capacitor a tank, the inverter three-way valves, and the motor a water wheel. When braking, the wheel pushes water back into the tank. When the tank is full, it drains through the overflow.',
    html: p => `<div class="chips" id="${p}m"></div><div class="plot" id="${p}f"></div><div class="plate"><div class="plate-g" id="${p}g">${BL.map(b => `<button type="button" data-k="${b.k}" aria-pressed="${b.k === 'cap'}">${b.t}</button>`).join('')}</div><div class="plate-x" id="${p}x"></div></div>`,
    init: p => {
      let mode = 'm', sel = 'cap', ph = 0;
      const g = document.getElementById(p + 'g'), box = document.getElementById(p + 'x');
      const show = k => { sel = k; const x = BL.find(b => b.k === k); box.innerHTML = `<p class="hard"><b>${x.t}</b>: ${x.h}</p><p class="soft"><b>${x.t}</b>: ${x.s}</p>`; g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); cv.redraw(); };
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); });
      U.chips(document.getElementById(p + 'm'), [{ k: 'm', label: 'Motoring (accelerating, driving a load)' }, { k: 'b', label: 'Braking (decelerating, lowering a load)' }], k => { mode = k; cv.redraw(); }, 'm');
      const C = U.C, NODE = [['grid', 'Grid', .1], ['rect', 'Rectifier', .3], ['cap', 'DC link', .5], ['inv', 'Inverter', .7], ['motor', 'Motor', .9]];
      const cv = U.canvas(document.getElementById(p + 'f'), w => w < 480 ? 210 : 190, o => {
        const ctx = o.ctx, w = o.w, y0 = 62, bw = Math.min(62, w * .15), bh = 40, px = f => w * f;
        ctx.save(); ctx.font = '700 13px ' + U.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const rect = (k, x, y, t, wd) => { const on = k === sel; ctx.fillStyle = C.panel; ctx.strokeStyle = on ? C.gold : C.line; ctx.lineWidth = on ? 4 : 2; ctx.beginPath(); ctx.rect(x - (wd || bw) / 2, y - bh / 2, wd || bw, bh); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillText(t, x, y); };
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(px(NODE[i][2]) + bw / 2, y0); ctx.lineTo(px(NODE[i + 1][2]) - bw / 2, y0); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(px(.5), y0 + bh / 2); ctx.lineTo(px(.5), y0 + 62); ctx.stroke();
        NODE.forEach(n => rect(n[0], px(n[2]), y0, n[1]));
        rect('brake', px(.5), y0 + 82, 'Braking resistor', bw + 20);
        rect('pre', px(.39), y0 - 40, 'Pre-charge', 44); rect('line', px(.2), y0 - 40, 'Reactor', 54);
        rect('ctrl', px(.7), y0 + 82, 'Control board', bw + 6);
        ctx.setLineDash([4, 4]); ctx.strokeStyle = C.mut; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px(.7), y0 + bh / 2); ctx.lineTo(px(.7), y0 + 62); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px(.7) + bw / 2 + 4, y0 + 82); ctx.lineTo(px(.9), y0 + 82); ctx.lineTo(px(.9), y0 + bh / 2); ctx.stroke(); ctx.setLineDash([]);
        /* 能量小点 */
        const pts = mode === 'm' ? [[.1, y0], [.9, y0]] : null;
        ctx.fillStyle = C.gold;
        if (mode === 'm') { for (let i = 0; i < 9; i++) { const f = ((i / 9 + ph) % 1); ctx.beginPath(); ctx.arc(px(.1 + .8 * f), y0, 4.5, 0, 7); ctx.fill(); } }
        else { for (let i = 0; i < 5; i++) { const f = ((i / 5 + ph) % 1); ctx.beginPath(); ctx.arc(px(.9 - .4 * f), y0, 4.5, 0, 7); ctx.fill(); } for (let i = 0; i < 3; i++) { const f = ((i / 3 + ph) % 1); ctx.beginPath(); ctx.arc(px(.5), y0 + bh / 2 + 4 + f * 40, 4.5, 0, 7); ctx.fill(); } }
        ctx.fillStyle = C.mut; ctx.font = '600 12px ' + U.FONT; ctx.textAlign = 'left';
        ctx.fillText(mode === 'm' ? 'Energy: grid → motor' : 'Energy: motor → DC link → braking resistor (not back to the grid)', 8, o.h - 8);
        ctx.restore();
      });
      show('cap');
      App.anim('ch4', dt => { if (App.reduced) return; ph = (ph + dt * 0.35) % 1; cv.redraw(); });
    },
    guess: { q: 'When the motor lowers a heavy load it generates electricity. Does this energy go back to the grid through the rectifier?', opts: ['Yes, the bridge is bidirectional', 'No, the diode bridge conducts one way only; the energy can only go into the DC-link capacitor and braking resistor', 'Yes, but only after passing through the pre-charge resistor'], a: 1, why: 'Diodes conduct in one direction only, so the energy can only be stored in the DC-link capacitor; if the capacitor cannot hold it, it is burned in the braking resistor, or you use a regenerative drive with an "active front end".' },
    tr: [['Switch to "braking" and watch the direction of the gold dots', 'Dots leave the motor, pass through the inverter to the DC link and then go down into the braking resistor; none travel left back to the grid.'], ['Click "DC-link capacitor" and read its description', 'Charging 1 mF from 540 V to 700 V absorbs only 99 J; a drive train with inertia 0.5 kg·m² spinning at 1500 r/min has about 6.2 kJ of kinetic energy, so the capacitor can absorb only about 1.6 % of it.']],
    ex: ['Can the capacitor absorb the braking energy?', 'A drive train has reflected inertia J = 0.5 kg·m² and brakes from 1500 r/min to standstill; the DC-link capacitor is 1 mF, and the DC-link voltage may rise from 540 V to 700 V. Find the kinetic energy, the energy the capacitor can absorb, and the fraction that must be burned in the resistor.', ['ω = 2π × 1500/60 = 157.1 rad/s; kinetic energy W = ½ J ω² = ½ × 0.5 × 157.1² = 6168 J.', 'Capacitor absorption: ΔW = ½ C (U₂² − U₁²) = ½ × 10⁻³ × (700² − 540²) = 99 J, only 1.6 %.', 'The remaining 6168 − 99 ≈ 6070 J (about 98 %) must be burned in the braking resistor or returned to the grid by a regenerative unit. (Friction and motor losses ignored.)']]
  });
  X.mis('ch4', ['<b>Misconception: a drive can return the motor\'s braking energy to the grid.</b>The input of an ordinary drive is a diode bridge, which conducts one way only; to feed the grid you need a braking resistor (burning the energy) or a regenerative drive with an active front end.']);
  X.ref('ch4', '<b>Added: drive structure:</b>China: Wang Zhao\'an, Power Electronics, AC–DC–AC converters; Chen Boshi, Automatic Control Systems for Electric Drives, structure of variable-frequency drive systems; Germany: Schröder, Leistungselektronische Schaltungen, Spannungszwischenkreisumrichter; UK/US: Mohan, Electric Machines and Drives, PWM inverter drives.');
})();

/* ===== 驱动与保护：门极电阻、米勒效应、短路保护（第 1 章） ===== */
(function () {
  const Ug = 400, Qgd = 15e-9, Vdr = 12, Vmil = 5, Ls = 50e-9, fs = 50e3;
  function calc(Rg, I) {
    const tsw = Qgd * Rg / (Vdr - Vmil), E = Ug * I * tsw;        /* E_on = E_off = ½UI(t_ri + t_fu)，t_ri = t_fu = t_sw */
    return { tsw, dvdt: Ug / tsw / 1e9, didt: I / tsw / 1e9, over: Ls * I / tsw, P: 2 * E * fs, dead: 2 * tsw };
  }
  window.GDRV = calc;
  X.block('ch1', {
    id: 'x-gate', title: 'Gate drive and protection: is faster switching always better?',
    why3: ['Gate drive and protection', ['Chapter 1 already said: slower switching means more loss. So why not switch as fast as possible? In internships, the most common reason devices blow up is exactly switching too fast, turning off too fast, or failing to turn off in time during a short circuit.', 'The faster you turn a valve, the stronger the water hammer; the slower you turn it, the hotter the valve. Both sides have a cost.'], ['The gate-drive circuit uses a gate resistor R_g to set the switching speed: a small R_g switches fast with low loss, but dv/dt and voltage spikes are large and false turn-on is possible; a large R_g does the opposite. The protection circuit turns off within microseconds during a short circuit. Together these are "gate drive and protection".', 'Turning the valve fast saves heat but causes water hammer; turning it slowly avoids the hammer but heats the valve. You need a balance and an "emergency shut-off" safety.'], ['Everyday life: gate-driver chips in power tools and chargers<br>', 'Factory / site: the drive board of a VFD (optocouplers, driver ICs, desaturation detection), checking the gate drive after "the IGBTs blew"']],
    how: 'Example device (Q_gd = 15 nC, drive 12 V, DC link 400 V, stray inductance 50 nH, switching frequency 50 kHz). Drag the gate resistor and current to see how switching time, dv/dt, voltage spike and switching loss change.',
    ana: 'How fast the valve turns is set by the friction of its handle (R_g). Low friction: a small twist opens it, the device stays cool, but the water hammer is strong. High friction: it opens slowly, there is no hammer, but the valve itself heats up.',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}g"></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'rg', label: 'Gate resistance R_g', min: 2, max: 100, step: 0.5, log: true, v: 10, fmt: v => v.toFixed(0) + ' Ω' },
        { k: 'i', label: 'Switched current', min: 2, max: 30, step: 0.5, v: 10, fmt: v => v.toFixed(1) + ' A' }], draw);
      const C = U.C;
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(220, Math.min(280, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 50, y: 12, w: o.w - 62, h: o.h - 40 };
        const F = U.frame(ctx, box, { xr: [2, 100], yr: [0, 1.05], xlog: true, xticks: [2, 5, 10, 20, 50, 100], yticks: [0, 0.5, 1], fx: v => String(v), xlabel: 'R_g / Ω'.replace('R_g', 'Rg'), ylabel: 'Relative size (each normalised)' });
        const a = [], b = []; const c0 = calc(2, st.i), c1 = calc(100, st.i);
        for (let r = 2; r <= 100; r *= 1.06) { const c = calc(r, st.i); a.push([r, c.P / c1.P]); b.push([r, c.over / c0.over]); }
        F.clip(); U.path(ctx, F, a, C.red, 2.6); U.path(ctx, F, b, C.blue, 2.6); U.vline(ctx, F, st.rg, C.gold, [4, 4], 2); F.unclip();
        U.text(ctx, 'Switching loss', F.X(60), F.Y(0.95), C.red, 'left', 12, 700); U.text(ctx, 'Voltage spike', F.X(2.6), F.Y(0.94), C.blue, 'left', 12, 700);
      });
      function draw() {
        const c = calc(st.rg, st.i);
        U.stats(document.getElementById(p + 's'), [{ l: 'Switching time t_sw', v: (c.tsw * 1e9).toFixed(0) + ' ns' }, { l: 'dv/dt', v: c.dvdt.toFixed(1) + ' V/ns', cls: c.dvdt > 10 ? 'bad' : '' }, { l: 'Turn-off voltage spike L·di/dt', v: c.over.toFixed(0) + ' V', cls: c.over > 40 ? 'bad' : '' }, { l: 'Switching loss (50 kHz)', v: c.P.toFixed(1) + ' W', cls: c.P > 40 ? 'bad' : '' }, { l: 'Dead time at least', v: (c.dead * 1e9).toFixed(0) + ' ns' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: 'If the gate resistor is increased from 10 Ω to 47 Ω, how do switching loss and the voltage spike change?', opts: ['Loss increases, spike decreases', 'Loss decreases, spike decreases', 'Both increase'], a: 0, why: 'A larger R_g slows switching: current and voltage overlap longer, so loss is larger; but di/dt is smaller, so the L·di/dt spike is smaller. This is a trade-off; you cannot have both.' },
    tr: [['Set R_g = 10 Ω, current 10 A; read switching time, dv/dt, spike, loss', 't_sw ≈ 21 ns, dv/dt ≈ 18.7 V/ns, spike about 23 V, switching loss about 8.6 W.'], ['Drag R_g to 47 Ω', 't_sw ≈ 101 ns, dv/dt about 4 V/ns, spike about 5 V, but loss rises to about 40 W: about 4.7 times as much.'], ['Look at the "dead time at least" field, then recall dead time in chapter 4', 'The slower the switching, the longer the dead time must be: increasing R_g from 10 Ω to 47 Ω requires dead time to grow from about 43 ns to about 200 ns.']],
    ex: ['Why does the Miller effect cause false turn-on?', 'When the low-side device turns off and the high-side turns on, the bridge-leg midpoint voltage rises at dv/dt = 20 V/ns and injects current through the low-side Miller capacitance C_rss = 10 pF into its gate; the gate is connected through R_g,off = 10 Ω to the off-state voltage (0 V). Find how far the gate is raised and compare with the threshold voltage of 2 V at high temperature.', ['Injected current: i = C_rss·dv/dt = 10 pF × 20 V/ns = 0.2 A.', 'This current flows through the turn-off loop resistance: ΔU_GS = i·R = 0.2 A × 10 Ω = 2 V.', '2 V already equals the lower limit of V_GS(th) at high temperature (2 V): the low-side device is "pulled up" and conducts together with the high-side one, shorting the bridge leg. Countermeasures: a negative turn-off voltage, a smaller turn-off resistor, or a Miller clamp between gate and source.']]
  });
  const g = document.getElementById('x-gate');
  if (g) {
    const d = document.createElement('div'); d.className = 'ex hard';
    d.innerHTML = `<h3>Short-circuit protection: desaturation detection (desat)</h3><p>When an IGBT is on, its normal U<sub>CE(sat)</sub> is only 1.5–2 V; in a short circuit the current rises sharply, the device leaves saturation and U<sub>CE</sub> quickly rises to tens of volts. The driver IC monitors U<sub>CE</sub>: if it exceeds a threshold (typically about 7 V) for longer than a blanking time (about 2–3 µs, to ignore the spike at turn-on), it performs a <b>soft turn-off</b> and sends a fault signal to the control board. An IGBT can withstand a short circuit for only about 10 µs, so the driver must complete this before the device is destroyed. If turn-off is too fast, di/dt is too high and the spike can punch through the device; hence the "soft" turn-off.</p>`;
    const ex = g.nextElementSibling; (ex && ex.classList.contains('ex') ? ex : g).after(d);
  }
  X.mis('ch1', ['<b>Misconception: faster switching is always better.</b>Fast switching reduces loss, but larger dv/dt and di/dt worsen voltage spikes, EMI, Miller false turn-on and stress on motor insulation; you must balance loss against these effects.']);
  X.ref('ch1', '<b>Added: gate drive and protection:</b>China: Wang Zhao\'an, Power Electronics, gate drive, protection and snubber circuits for power electronic devices; Germany: Probst, Leistungselektronik für Bachelors, Ansteuerung und Schutz; UK/US: Mohan, Power Electronics, gate and base drive circuits, snubber circuits.');
})();

/* ===== 传感器：编码器测速、电流采样（第 7 章） ===== */
(function () {
  const Ts = 1e-3, fc = 1e6;
  const dnM = ppr => 60 / (4 * ppr * Ts);                 /* M 法分辨率（四倍频），r/min */
  const errM = (ppr, n) => Math.min(1, dnM(ppr) / n);
  const errT = (ppr, n) => Math.min(1, n * 4 * ppr / (60 * fc));
  const cross = ppr => Math.sqrt(3600 * fc / (16 * ppr * ppr * Ts));
  window.ENC = { dnM, errM, errT, cross };
  const SEN = [
    { k: 'shunt', t: 'Shunt resistor', h: 'A milliohm resistor in series with the circuit; measuring the voltage across it gives the current. Cheap, fast and linear, but not isolated and dissipates power. Usually placed in the low-side switch.', s: 'A narrow throat in the pipe: measure the pressure difference across it and you know the flow.' },
    { k: 'hall', t: 'Hall current sensor', h: 'Measures the magnetic field around a conductor to obtain the current. It provides galvanic isolation, has low loss and costs more; common for large currents (tens to hundreds of amps).', s: 'It does not touch the pipe; it senses the "push" produced by the flow from outside.' },
    { k: 'enc', t: 'Incremental encoder', h: 'Emits a fixed number of pulses per revolution (PPR, e.g. 1024); two channels A and B are 90° apart, allowing direction detection and 4× counting; plus one Z pulse per revolution. Position comes from counting pulses, so the zero reference is lost after power-off.', s: 'Tick marks on a turntable: each mark gives a "beep"; counting beeps tells you how far and how fast it turned.' },
    { k: 'abs', t: 'Absolute encoder', h: 'Every position has a unique code, so at power-up the drive knows the rotor angle (single-turn) or the number of turns (multi-turn) without homing. Common in servos and robot joints.', s: 'A dial with numbers: you always know where the pointer is.' },
    { k: 'res', t: 'Resolver', h: 'Like a small motor that outputs two sine/cosine signals; it has no electronic components and withstands high temperature and vibration. Traction motors in electric vehicles often use it for position.', s: 'An all-metal, very rugged angle sensor that does not mind heat or vibration.' },
    { k: 'hs', t: 'Hall position sensors', h: 'Three Hall sensors 120° apart only tell which of six 60° sectors the rotor is in; low accuracy but cheap, used for six-step commutation of BLDC motors (chapter 10).', s: 'Three sentries that only report "which segment it is in".' },
    { k: 'sl', t: 'Sensorless (observer)', h: 'No encoder: back EMF or flux linkage is estimated from voltage and current, and rotor position and speed are inferred. Saves cost, but at <b>zero and very low speed</b> there is too little information for an accurate estimate, so high-frequency signal injection is often needed.', s: 'Without looking at the turntable, judge the speed from the "sound" of the water wheel; when the wheel is stopped, there is nothing to hear.' }
  ];
  X.block('ch7', {
    id: 'x-enc', title: 'Sensors: the "eyes" of the control loop, and how an encoder measures speed',
    why3: ['Sensors and encoders', ['The current and speed loops above assume "current and speed are known". But the controller is a chip: it can only "see" through sensors, and sensors have limited accuracy and delay.', 'However clever the controller, it first has to see: a wrong measurement leads to a wrong correction.'], ['Current is measured with shunt resistors or Hall sensors; speed and position with encoders, resolvers or Hall sensors; there are also sensorless methods based on estimation. Below, pay special attention to how encoders measure speed: counting pulses (M method) and timing pulse intervals (T method), and at which speeds each is accurate.', 'Click each sensor to see what it "sees" and its drawbacks; then look at the two pulse-counting methods and which is more accurate at low and high speed.'], ['Everyday life: Hall sensors and encoders in elevators, washing machines and e-bikes<br>', 'Factory / site: encoders on the rear of servo motors, current sensing in drives; "encoder fault" and "speed feedback lost" are among the most common alarms']],
    how: 'Click a sensor card above to read its description. Below, drag speed and encoder resolution: the M method (counting pulses in 1 ms) is accurate at high speed and poor at low speed; the T method (timing pulse intervals with a 1 MHz clock) is accurate at low speed and poor at high speed.',
    ana: 'Measuring speed is like counting tick marks on a turntable. When it spins fast you hear many "beeps" per second and the count is easy. When it turns very slowly you hear only one or two, so the count is inaccurate; instead you time how long passes between two "beeps".',
    html: p => `<div class="plate"><div class="plate-h"><b>Sensor overview</b><span>Click to explore</span></div><div class="plate-g" id="${p}g">${SEN.map(s => `<button type="button" data-k="${s.k}" aria-pressed="${s.k === 'enc'}">${s.t}</button>`).join('')}</div><div class="plate-x" id="${p}x"></div></div><div class="chips" id="${p}m"></div><div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}p"></div>`,
    init: p => {
      const g = document.getElementById(p + 'g'), box = document.getElementById(p + 'x');
      const show = k => { const x = SEN.find(s => s.k === k); box.innerHTML = `<p class="hard"><b>${x.t}</b>: ${x.h}</p><p class="soft"><b>${x.t}</b>: ${x.s}</p>`; g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); }); show('enc');
      let ppr = 1024;
      U.chips(document.getElementById(p + 'm'), [{ k: '256', label: '256 lines' }, { k: '1024', label: '1024 lines' }, { k: '4096', label: '4096 lines' }], k => { ppr = +k; draw(); }, '1024');
      const st = U.controls(document.getElementById(p + 'c'), p, [{ k: 'n', label: 'Speed', min: 1, max: 3000, step: 1, log: true, v: 10, fmt: v => v.toFixed(0) + ' r/min' }], draw);
      const C = U.C;
      const cv = U.canvas(document.getElementById(p + 'p'), w => Math.max(220, Math.min(280, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 50, y: 12, w: o.w - 62, h: o.h - 40 };
        const F = U.frame(ctx, box, { xr: [1, 3000], yr: [0.0001, 1], xlog: true, ylog: true, xticks: [1, 10, 100, 1000], yticks: [0.0001, 0.001, 0.01, 0.1, 1], fx: v => String(v), fy: v => (v * 100) + '%', xlabel: 'n / (r/min)', ylabel: 'Relative speed error (±1 count)' });
        const a = [], b = []; for (let n = 1; n <= 3000; n *= 1.05) { a.push([n, Math.max(1e-4, errM(ppr, n))]); b.push([n, Math.max(1e-4, errT(ppr, n))]); }
        F.clip(); U.path(ctx, F, a, C.red, 2.6); U.path(ctx, F, b, C.blue, 2.6); U.vline(ctx, F, st.n, C.gold, [4, 4], 2); F.unclip();
        U.text(ctx, 'M method (count pulses)', F.X(1.3), F.Y(0.4), C.red, 'left', 12, 700); U.text(ctx, 'T method (time intervals)', F.X(3000) - 4, F.Y(0.00025), C.blue, 'right', 12, 700);
      });
      function draw() {
        const m = errM(ppr, st.n), t = errT(ppr, st.n), cnt = st.n / 60 * 4 * ppr * Ts;
        U.stats(document.getElementById(p + 's'), [{ l: 'M-method resolution', v: dnM(ppr).toFixed(1) + ' r/min' }, { l: 'Pulses in 1 ms at this speed', v: cnt.toFixed(1), cls: cnt < 5 ? 'bad' : '' }, { l: 'M-method error', v: (m * 100).toFixed(m < 0.01 ? 2 : 0) + ' %', cls: m > 0.05 ? 'bad' : '' }, { l: 'T-method error', v: (t * 100).toFixed(t < 0.01 ? 2 : 0) + ' %', cls: t > 0.05 ? 'bad' : '' }, { l: 'Speed where the two methods cross', v: cross(ppr).toFixed(0) + ' r/min' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: 'A motor turns very slowly (10 r/min); the encoder has 1024 lines with 4× counting, and the speed loop counts pulses every 1 ms to compute speed (M method). Roughly how many pulses are counted in 1 ms?', opts: ['Dozens', 'About 0.7 (often 0 or 1)', 'More than a thousand'], a: 1, why: '10 r/min = 1/6 rev/s; with 4096 counts per revolution that is 683 per second, only 0.68 in 1 ms. So the speed jumps between 0 and 14.6 r/min, which is why the speed loop jitters at low speed.' },
    tr: [['Choose "1024 lines" and drag the speed to 10 r/min', 'M-method error 100 % (only 0.7 pulses counted), T-method error only about 0.07 %: at low speed use the T method (time the interval).'], ['Drag the speed to 1500 r/min', 'M-method error about 1 %, T method about 10 %: at high speed use the M method (count pulses). The two lines cross at about 463 r/min: this is the idea of the M/T method — time intervals at low speed, count pulses at high speed.'], ['Change the resolution to 4096 lines, speed still 10 r/min', 'M-method resolution improves from 14.6 r/min to 3.7 r/min, pulses in 1 ms become 2.7 and the error drops to about 37 %, but still not good enough: more lines only ease the problem, they cannot eliminate it at low speed.']],
    ex: ['How many encoder lines are needed?', 'The speed-loop sampling period is 1 ms, and at 100 r/min the speed resolution error must not exceed 5 % (M method, 4× counting). How many encoder lines are needed at minimum?', ['M-method resolution Δn = 60/(4·PPR·T_s); require Δn/n ≤ 5 %, i.e. Δn ≤ 5 r/min.', 'PPR ≥ 60/(4 × 0.001 × 5) = 3000 lines.', 'A common 4096-line encoder satisfies this; with only 1024 lines the error at 100 r/min is about 14.6 %, so you need the T method or a longer sampling period.']]
  });
  X.block('ch7', {
    id: 'x-samp', title: 'Current sampling: at which instant is the value the average?',
    why3: ['Current sampling instant', ['PWM makes the phase current ripple up and down, but the current loop needs the "average current". Sampling at a random instant gives a rippled instantaneous value, which introduces error and can even upset the current loop.', 'Controlling with a rippling flow: a random glance may catch the maximum or minimum, and the judgement is wrong.'], ['Sample at a specific instant of the PWM period: with symmetric (centre-aligned) PWM, the average current occurs exactly at the start and midpoint of the period. If sampling is synchronised to PWM, you sample the average directly.', 'To see the average flow, look at the instant when the flow equals the average; that instant sits at a fixed place in every cycle.'], ['Everyday life: current sampling in e-bike controllers<br>', 'Factory / site: ADC trigger timing in drives and servo drives; current-sense offset and noise are common fault sources']],
    how: 'The plot shows the phase current in one PWM period (average 10 A, peak-to-peak ripple 4 A, symmetric PWM). Drag the sampling instant and duty cycle to see how far the sampled value is from the average.',
    ana: 'The flow is strong then weak, but in every cycle there is an instant when it exactly equals the average flow. Read the flowmeter at that instant and the reading is accurate.',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}g"></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'd', label: 'Duty cycle D', min: 0.2, max: 0.8, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) },
        { k: 't', label: 'Sampling instant (fraction of one PWM period)', min: 0, max: 1, step: 0.01, v: 0.25, fmt: v => v.toFixed(2) + ' T' }], draw);
      const I = 10, dI = 4;
      /* 对称 PWM：导通区间 [a, b] 电流从 I − dI/2 升到 I + dI/2；其余时间下降。 */
      const ic = (t, d) => { t = ((t % 1) + 1) % 1; const a = (1 - d) / 2, b = (1 + d) / 2; if (t >= a && t <= b) return I - dI / 2 + dI * (t - a) / d; const x = t > b ? t - b : t + (1 - b); return I + dI / 2 - dI * x / (1 - d); };
      window.ISAMP = ic;
      const C = U.C;
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(200, Math.min(260, w * 0.4)), o => {
        const ctx = o.ctx, box = { x: 50, y: 12, w: o.w - 62, h: o.h - 40 };
        const F = U.frame(ctx, box, { xr: [0, 1], yr: [6, 14], xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [8, 10, 12], fx: v => v + ' T', xlabel: 't', ylabel: 'i / A' });
        const pts = []; for (let t = 0; t <= 1; t += 0.005) pts.push([t, ic(t, st.d)]);
        F.clip(); U.hline(ctx, F, I, C.mut, [6, 4]); U.path(ctx, F, pts, C.red, 2.6); F.unclip();
        U.vline(ctx, F, st.t, C.gold, [4, 4], 2); U.dot(ctx, F, st.t, ic(st.t, st.d), C.gold, 6);
      });
      function draw() {
        const v = ic(st.t, st.d), e = (v - I) / I * 100;
        U.stats(document.getElementById(p + 's'), [{ l: 'Sampled current', v: v.toFixed(1) + ' A' }, { l: 'True average', v: '10.0 A' }, { l: 'Error', v: (e > 0 ? '+' : '') + e.toFixed(0) + ' %', cls: Math.abs(e) > 5 ? 'bad' : '' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: 'With symmetric (centre-aligned) PWM and duty cycle 0.5, at which instant is the sampled current exactly the average?', opts: ['The midpoint of the on-time and the midpoint of the off-time (start and midpoint of the period)', 'The switching instants', 'Any instant gives the same value'], a: 0, why: 'Current rises linearly while on and falls linearly while off; the average occurs exactly at the midpoint of the on-interval and of the off-interval; with D = 0.5 these are 0 and 0.5 T. The switching instants are the maximum or minimum, where the error is largest.' },
    tr: [['Set D = 0.5 and drag the sampling instant to 0.25 T', 'This is exactly a switching instant (current minimum): you sample 8.0 A, error −20 %.'], ['Drag the sampling instant to 0.5 T', 'You sample 10.0 A, error 0 %: this is "sampling at the PWM midpoint".'], ['Change the duty cycle to 0.3, sampling instant still 0.5 T', 'Still 10.0 A: the midpoint of the on-interval is always at 0.5 T (symmetric PWM), so it is independent of duty cycle.']],
    ex: ['How much error comes from a sampling offset?', 'Average current 10 A, peak-to-peak ripple 4 A, D = 0.5, symmetric PWM. If the sampling instant is 0.05 T away from the correct position (0.5 T), roughly what is the error?', ['The on-interval is 0.25 T–0.75 T, current slope = 4 A / 0.5 T = 8 A/T.', 'An offset of 0.05 T shifts the current by 8 × 0.05 = 0.4 A from the average.', 'Error 0.4/10 = 4 %; once the sampling ADC is delayed by 5 % of a period (2.5 µs at 20 kHz), the current loop sees a 4 % wrong signal.']]
  });
  X.mis('ch7', ['<b>Misconception: more encoder lines always mean accurate low-speed measurement.</b>More lines only ease the problem; when fewer than a few pulses arrive in 1 ms, the M method simply cannot work, and you need the T or M/T method.', '<b>Misconception: current is the same value whenever you sample it.</b>The phase current ripples under PWM; sample the average near the PWM midpoint, with sampling synchronised to PWM.']);
  X.ref('ch7', '<b>Added: sensors, encoders and sampling:</b>China: Chen Boshi, Automatic Control Systems for Electric Drives, speed measurement (M, T and M/T methods) and current measurement; Germany: Schröder, Regelung von Antriebssystemen, Messwerterfassung, Abtastung; UK/US: Krishnan, Electric Motor Drives, speed and position sensors.');
})();
