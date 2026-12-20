/* 练习：每章现有例题后面接两块（硬核）和一块（软核）。
   A = 渐隐样例：前面的步骤写好，最后几步留空让读者填数，输入后自动核对（相对误差 1.5 % 以内算对）；
   B = 换数字的独立题；软核 = "水路算账"，只用比例和加减。
   空格写法：[[答案|单位]]。数字都已按页面上的公式手算核对。 */
(function () {
  const sub = s => s.replace(/_\{([^}]*)\}/g, '<sub>$1</sub>');
  const blank = s => s.replace(/\[\[([-\d.]+)\|([^\]]*)\]\]/g, (m, a, u) => `<input class="fill" inputmode="decimal" size="6" data-a="${a}" aria-label="Fill in the number"> ${u}`);
  const fmt = s => blank(sub(s));
  const D = {
    lab: {
      a: { stem: 'DC-link voltage U_{d} = 240 V, H-bridge duty cycle D = 0.85; motor R_{A} = 1 Ω, kΦ = 1.4 V·s, steady-state current I = 10 A. Find the speed.',
        steps: ['Average voltage ū = (2D − 1)·U_{d} = 0.7 × 240 = [[168|V]]', 'Back EMF E = ū − R_{A}·I = 168 − 10 = [[158|V]]', 'ω = E / kΦ = [[112.9|rad/s]]', 'n = ω·60/(2π) = [[1078|r/min]]'],
        sol: 'Torque M = kΦ·I = 14 N·m. Speed and torque are both positive: quadrant I (forward motoring).' },
      b: { stem: 'U_{d} = 240 V, D = 0.7; the motor was running forward at n = 1000 r/min (kΦ = 1.4 V·s, R_{A} = 1 Ω). The H-bridge suddenly drops the duty cycle to 0.7. Find the current and torque at this instant, and identify the quadrant.',
        steps: ['ū = (2D − 1)·U_{d} = 0.4 × 240 = 96 V; E = 1.4 × 104.7 = 146.6 V', 'I = (ū − E)/R_{A} = [[-50.6|A]]', 'M = kΦ·I = [[-70.8|N·m]]'],
        sol: 'Speed is positive and torque is negative: quadrant II (forward braking). The motor becomes a generator and returns energy to the DC link. The 50 A current is large because R_{A} is only 1 Ω; a real drive would limit the current. This is why the DC-link voltage rises and a braking resistor is needed.' },
      s: { stem: 'Water-tower pressure 240. The valve sends water to the right for 85 % of the time and to the left for 15 %. What is the average pressure to the right? Then suppose the waterwheel is “pushing back” with a pressure of 146 and compare.',
        steps: ['Net pressure = (right fraction − left fraction) × 240 = (0.85 − 0.15) × 240 = [[168|]]'], sol: 'If the right fraction falls to 70 %, net pressure = (0.7 − 0.3) × 240 = 96. The waterwheel’s “push-back” pressure is 146, greater than 96: water is forced back toward the tower, so the waterwheel is braking.' }
    },
    ch0: {
      a: { stem: 'A 24 V square wave is applied to a 4 Ω resistor, with a duty ratio D = 0.25 over one period. Find the average value, RMS value, and heating power.',
        steps: ['Average = D·24 = [[6|V]]', 'RMS = 24·√D = [[12|V]]', 'Heating power P = U_{rms}² / R = [[36|W]]', 'If you mistakenly use the average: P\' = 6² / 4 = [[9|W]]'], sol: 'Heating depends on the RMS value, not the average. Using the average by mistake underestimates the power by a factor of 4.' },
      b: { stem: 'For a three-phase supply with line voltage 400 V, find the RMS and peak phase voltage.',
        steps: ['RMS phase voltage = 400/√3 = [[231|V]]', 'Peak value = RMS × √2 = [[327|V]]'], sol: 'Line voltage = √3 × phase voltage. For a 230 V “three-phase four-wire” system, the line voltage is 400 V.' },
      s: { stem: 'Pump pressure 24. The valve is open for only 1 second every 4 seconds. What is the average water pressure? And the “impact force” (RMS value)?',
        steps: ['Average water pressure = 24 × 1/4 = [[6|]]', 'Impact force = 24 × √(1/4) = [[12|]]'], sol: 'Impact force is not the average: when the water rushes in “all at once,” the force is squared before averaging. That is why heating follows the impact force (12), not the average (6).' }
    },
    ch1: {
      a: { stem: 'A MOSFET: U = 300 V, I = 10 A, D = 0.6, f_{s} = 20 kHz, R_{DS(on)} = 40 mΩ; turn-on takes 120 ns total for current rise and voltage fall, and turn-off is the same; R_{th(j−a)} = 2 K/W, ambient 40 °C.',
        steps: ['I_{rms}² = D·I² = 60 A²; P_{cond} = 0.04 × 60 = [[2.4|W]]', 'E_{on} = ½ × 300 × 10 × 120 ns = [[0.18|mJ]], and E_{off} is the same', 'P_{sw} = 0.36 mJ × 20 kHz = [[7.2|W]]', 'T_{j} = 40 + (2.4 + 7.2) × 2 = [[59.2|°C]]'], sol: 'Switching loss is 3 times the conduction loss; the switching frequency is the main limitation of this device.' },
      b: { stem: 'For the same MOSFET, the switching frequency is raised to 100 kHz with everything else unchanged (conduction loss remains 2.4 W). Find the switching loss and junction temperature, and determine whether a 150 °C junction-temperature limit is sufficient.',
        steps: ['P_{sw} = 0.36 mJ × 100 kHz = [[36|W]]', 'T_{j} = 40 + (2.4 + 36) × 2 = [[116.8|°C]]'], sol: '116.8 °C is still within 150 °C, but only 33 K of margin remains. Raising the frequency further would push the junction temperature past its limit, so either reduce the switching frequency or use a faster-switching device (SiC, GaN).' },
      s: { stem: 'The valve opens and closes 20,000 times per second, heating a little on every actuation. If it is changed to 100,000 times per second, by what factor does the switching heat increase?',
        steps: ['Factor = 100000 / 20000 = [[5|]]'], sol: 'Switching heat is proportional to the number of switching events: the more often it switches, the hotter the valve gets.' }
    },
    ch2: {
      a: { stem: 'B6C fully controlled bridge, U_{L} = 400 V, α = 45°, DC-side current I_{d} = 20 A (large inductance, constant current).',
        steps: ['U_{d} = 1.35·U_{L}·cos α = 540 × 0.7071 = [[381.8|V]]', 'P = U_{d}·I_{d} = [[7.64|kW]]', 'Grid-side displacement factor cos φ ≈ cos α = [[0.707|]]'], sol: 'The larger α, the lower the output voltage and the more reactive power on the grid side (φ = α).' },
      b: { stem: 'For the same B6C (U_{L} = 400 V), U_{d} = 300 V is required. What should α be set to? And what is the displacement factor then?',
        steps: ['cos α = 300 / 540 = 0.5556, so α = [[56.3|°]]', 'Displacement factor cos φ = [[0.556|]]'], sol: 'The output voltage drops from 540 V to 300 V, and the displacement factor falls to 0.556: the grid must supply nearly half again as much reactive current. This is why thyristor-controlled drive cabinets have a poor power factor at low speed.' },
      s: { stem: 'The gatekeeper opens 60° late (one beat is 360°). What percentage of the on-time pressure difference remains? What about 90° late?',
        steps: ['60° late: cos 60° = [[50|%]]'], sol: 'At 90° late, cos 90° = 0, so the average pressure difference is zero. Any later and it becomes negative, pushing water back into the supply network.' }
    },
    ch3: {
      a: { stem: 'Buck converter: U_{e} = 48 V, D = 0.375, L = 100 µH, f_{s} = 20 kHz.',
        steps: ['U_{a} = D·U_{e} = [[18|V]]', 'ΔI_{L} = U_{a}(1 − D)/(L·f_{s}) = 18 × 0.625 / 2 = [[5.625|A]]', 'To stay in continuous conduction, the average inductor current must be at least greater than ΔI_{L}/2 = [[2.81|A]]'], sol: 'If the load current falls below this value, the inductor current drops to zero and conduction becomes discontinuous; the output voltage rises.' },
      b: { stem: 'Boost converter: U_{e} = 12 V and the desired output is U_{a} = 36 V. L = 50 µH, f_{s} = 50 kHz. Find the duty cycle and the inductor current ripple.',
        steps: ['U_{a} = U_{e}/(1 − D); D = 1 − 12/36 = [[0.667|]]', 'ΔI_{L} = U_{e}·D/(L·f_{s}) = 12 × 0.667 / 2.5 = [[3.2|A]]'], sol: 'The larger the boost ratio, the larger the duty cycle, the longer the switch stays on, and the larger the ripple.' },
      s: { stem: 'Water tower at 48. The valve is open for 3/8 of the time; what is the tank pressure? Conversely, to raise water from a tower at 12 to a tank at 36 (boost), how long must the valve stay open?',
        steps: ['Buck: 48 × 3/8 = [[18|]]', 'Boost: open fraction 1 − 12/36 = [[66.7|%]]'], sol: 'Buck: the less it opens, the lower the pressure. Boost: to raise the pressure threefold, the valve must stay open for two thirds of the time.' }
    },
    ch4: {
      a: { stem: 'Three-phase inverter, U_{d} = 560 V, sine-triangle modulation, modulation index m = 0.9.',
        steps: ['Peak fundamental phase voltage = m·U_{d}/2 = [[252|V]]', 'RMS line voltage = 0.612·m·U_{d} = [[308.5|V]]'], sol: 'm = 1 is the linear limit of sine PWM; the RMS line voltage is 0.612 × 560 = 342.7 V.' },
      b: { stem: 'To supply the motor with a 400 V (RMS line-to-line) fundamental, what minimum DC-link voltage is needed with sine PWM (m up to 1) and with space vector modulation (m up to 1.1547), respectively?',
        steps: ['Sine PWM: U_{d} = 400 / (0.612 × 1) = [[653.6|V]]', 'Space vector modulation: U_{d} = 400 / (0.612 × 1.1547) = [[566|V]]'], sol: 'Space vector modulation saves about 13 % of the DC-link voltage, so the required device voltage rating and capacitance can both be lower.' },
      s: { stem: 'You want to print a colour with “depth 400.” The ordinary method can reach only 0.612 times the water-tower height; the clever method reaches 0.612 × 1.1547 times. How tall must the water tower be at minimum?',
        steps: ['Ordinary method: water tower = 400 / 0.612 = [[654|]]', 'Clever method: water tower = 400 / (0.612 × 1.1547) = [[566|]]'], sol: 'The clever method saves about 13 % of the water-tower height; that is the extra 15 % it extracts.' }
    },
    ch5: {
      a: { stem: 'A shaft: J = 0.8 kg·m², motor torque 24 N·m, load torque 4 N·m (both constant).',
        steps: ['Accelerating torque M_{M} − M_{L} = [[20|N·m]]', 'dω/dt = 20 / 0.8 = [[25|rad/s²]]', 'Accelerating to 3000 r/min (314.2 rad/s) takes [[12.57|s]]'], sol: 'The torque difference is constant, so speed follows a straight inclined line.' },
      b: { stem: 'A load is connected to the motor through a gearbox with i = 5 (efficiency 0.95). The load-side torque is 100 N·m and load inertia is 2 kg·m². What are the values referred to the motor shaft?',
        steps: ['Referred torque = 100 / (5 × 0.95) = [[21.05|N·m]]', 'Referred inertia = 2 / 5² = [[0.08|kg·m²]]'], sol: 'Torque is divided by i and inertia by i², so the gearbox makes the load “look” lighter and easier to move. This is why large-inertia loads need a large gear ratio.' },
      s: { stem: 'Turning a windlass: the pull at the handle is 20 more than the bucket weight, and the windlass has total inertia 0.8. How much can it accelerate per second? How long to reach 314?',
        steps: ['Acceleration per second = 20 / 0.8 = [[25|]]', 'Time = 314.2 / 25 = [[12.57|s]]'], sol: 'The excess force determines how fast it accelerates; a wheel with more inertia takes longer.' }
    },
    ch6: {
      a: { stem: 'Separately excited DC motor: U = 220 V, R_{A} = 1 Ω, kΦ = 1.4 V·s, load torque M_{L} = 20 N·m.',
        steps: ['I = M_{L} / kΦ = [[14.29|A]]', 'E = U − R_{A}·I = [[205.7|V]]', 'n = E/kΦ·60/(2π) = [[1403|r/min]]'], sol: 'No-load speed n_{0} = 220/1.4·60/(2π) = 1501 r/min; after loading, it drops by about 98 r/min.' },
      b: { stem: 'For the same motor, flux is reduced to 0.8 Φ_{N} (field weakening), kΦ = 1.12 V·s, and the load is still 10 N·m. Find the current and speed.',
        steps: ['I = 10 / 1.12 = [[8.93|A]]', 'n = (220 − 8.93)/1.12 · 60/(2π) = [[1800|r/min]]'], sol: 'Flux decreases and speed rises (1800 r/min), but the same load torque requires more current (8.93 A versus 7.14 A).' },
      s: { stem: 'Battery 220, no-load vehicle speed 1501. With load increased to 20, battery voltage left is 205.7 (the rest is “eaten” by resistance). What is the vehicle speed in proportion?',
        steps: ['Vehicle speed = 1501 × 205.7 / 220 = [[1403|]]'], sol: 'Vehicle speed is proportional to the “actual voltage pushing the cart.” The heavier the load, the more resistance consumes, and the more speed drops.' }
    },
    ch7: {
      a: { stem: 'A speed loop using only a P controller has total loop gain K_{p}·K = 19 and a speed setpoint of 1500 r/min (the plant is approximately a constant gain).',
        steps: ['Steady-state error = 1/(1 + 19) = [[5|%]]', 'Actual speed = 1500 × (1 − 0.05) = [[1425|r/min]]'], sol: 'P control always leaves a small error; that is why integral (I) action is added.' },
      b: { stem: 'The current loop is tuned by the modulus optimum with about 4.3 % overshoot. For a 30 A step, what peak current is reached? If the P gain is then doubled (K_{p}·K = 38), what is the speed-loop steady-state error?',
        steps: ['Peak current = 30 × 1.043 = [[31.3|A]]', 'Steady-state error = 1/(1 + 38) = [[2.56|%]]'], sol: 'Doubling the gain roughly halves the error, but it never reaches zero; add integral action to eliminate it.' },
      s: { stem: 'Use only “push in proportion to how far you are behind”: the push is 19 times the gap. What percentage of the target speed remains as error at the end? What about 38 times?',
        steps: ['19 times: 1/(1 + 19) = [[5|%]]', '38 times: 1/(1 + 38) = [[2.6|%]]'], sol: 'However hard you push, a small gap always remains. To close the last gap, add “push harder the longer it persists.”' }
    },
    ch8: {
      a: { stem: 'A 50 Hz, three-pole-pair (p = 3) motor: what is its synchronous speed?',
        steps: ['n_{s} = 60·f / p = [[1000|r/min]]'], sol: 'More pole pairs mean a slower rotating field. p = 1, 2, 3, 4 correspond to 3000, 1500, 1000, 750 r/min.' },
      b: { stem: '(a) The drive outputs 35 Hz with p = 2; what is the synchronous speed? (b) For 600 r/min with p = 2, what frequency should be set? (c) Three-phase currents i_{a} = 0, i_{b} = 8.66 A, i_{c} = −8.66 A: find i_{α} and i_{β} of the Clarke transform (i_{β} = (i_{a} + 2i_{b})/√3).',
        steps: ['(a) n_{s} = 60 × 35 / 2 = [[1050|r/min]]', '(b) f = n_{s}·p / 60 = [[20|Hz]]', '(c) i_{α} = i_{a} = [[0|A]]', '(c) i_{β} = (0 + 2 × 8.66)/1.732 = [[10|A]]'], sol: 'The three-phase currents 0, 8.66, −8.66 have amplitude 10 A, so i_{β} equals this amplitude: the resultant vector points along the β axis.' },
      s: { stem: 'With only one wave running around the stadium, the crest passes each seat 50 times per second, making 3000 laps per minute. With two waves or three waves at once, how many laps per minute does each make?',
        steps: ['2 waves: 3000 / 2 = [[1500|laps]]', '3 waves: 3000 / 3 = [[1000|laps]]'], sol: 'The more waves there are, the less each one has to run, so it appears slower.' }
    },
    ch9: {
      a: { stem: 'A 4-pole, 50 Hz induction machine delivers 10 kW mechanical power at 1440 r/min.',
        steps: ['s = (1500 − 1440)/1500 = [[4|%]]', 'P_{δ} = P_{mech}/(1 − s) = [[10.42|kW]]', 'P_{Cu2} = s·P_{δ} = [[0.417|kW]]'], sol: 'Rotor copper loss equals s times the air-gap power; with a slip of only 4 %, the loss is small.' },
      b: { stem: 'A 6-pole, 50 Hz induction machine runs at 960 r/min with electromagnetic torque 100 N·m. Find the synchronous speed, slip, air-gap power, and rotor copper loss.',
        steps: ['n_{s} = 60 × 50 / 3 = [[1000|r/min]]', 's = [[4|%]]', 'P_{δ} = M·ω_{s} = 100 × 104.72 = [[10.47|kW]]', 'P_{Cu2} = s·P_{δ} = [[0.419|kW]]'], sol: 'Mechanical power = (1 − s)·P_{δ} = 10.05 kW, equal to M·ω = 100 × 100.5 W; both methods agree.' },
      s: { stem: 'The wind supplies a total force of 10.42 units to the sail, and the boat is 4 % slower than the wind. How many units are lost as heat in the sail? How many units drive the boat forward?',
        steps: ['Heat = 10.42 × 4 % = [[0.417|units]]', 'Thrust = 10.42 − 0.417 = [[10|units]]'], sol: 'The slower the boat is relative to the wind, the larger the share lost as heat. At 50 % slower, half the force becomes heat.' }
    },
    ch10: {
      a: { stem: 'PMSM: U_{dc} = 300 V, ψ_{PM} = 0.1 V·s, p = 4. Neglect resistive and inductive voltage drops; find the base speed.',
        steps: ['U_{max} = U_{dc}/√3 = [[173.2|V]]', 'ω_{el} = U_{max}/ψ_{PM} = [[1732|rad/s]]', 'n_{base} = ω_{el}/p · 60/(2π) = [[4135|r/min]]'], sol: 'Above base speed, the back EMF exceeds the voltage the inverter can supply, so negative i_{d} is used for field weakening.' },
      b: { stem: 'For the same motor, the DC-link voltage is raised to 800 V. What is the new base speed? With i_{q} = 100 A and i_{d} = 0, what is the torque M = 1.5·p·ψ_{PM}·i_{q}?',
        steps: ['U_{max} = 800/√3 = 461.9 V; n_{base} = 461.9/0.1/4 · 60/(2π) = [[11027|r/min]]', 'M = 1.5 × 4 × 0.1 × 100 = [[60|N·m]]'], sol: 'With the DC-link voltage raised to 800 V, the base speed is 2.67 times that at 300 V; this is one reason electric vehicles are moving to 800 V platforms.' },
      s: { stem: 'The battery voltage rises from 300 to 800. By what factor does the highest speed at which the dog can still “pull at full effort” increase?',
        steps: ['Factor = 800 / 300 = [[2.67|]]'], sol: 'The maximum full-effort speed is proportional to battery voltage.' }
    }
  };
  const block = (cls, h, o) => `<div class="ex ${cls} drill"><h3>${h}</h3><p>${sub(o.stem)}</p><ol>${o.steps.map(s => '<li>' + fmt(s) + '</li>').join('')}</ol><details><summary>Show full solution</summary><p>${sub(o.sol)}</p></details></div>`;
  for (const id in D) {
    const sec = document.querySelector(`[data-view="${id}"]`); if (!sec) continue;
    const ex = sec.querySelector('.ex.hard'); if (!ex) continue;
    const h = document.createElement('div');
    h.innerHTML = block('hard', 'Practice A: complete this problem (enter numbers, checked automatically)', D[id].a) + block('hard', 'Practice B: try again with different numbers', D[id].b);
    const s = document.createElement('div');
    s.innerHTML = block('soft', 'Water-pipe accounting', D[id].s).replace(/^<div class="ex soft drill"><h3>Water-pipe accounting<\/h3>/, '<details class="ex soft drill"><summary><b>Want to try the calculation? Click to open: Water-pipe accounting</b></summary>').replace(/<\/details><\/div>$/, '</details></details>');
    ex.after(...h.children, ...s.children);
  }
  document.addEventListener('input', e => {
    const t = e.target; if (!t.classList || !t.classList.contains('fill')) return;
    const a = +t.dataset.a, v = parseFloat(t.value.replace(',', '.').replace('−', '-'));
    t.classList.remove('ok', 'bad');
    if (t.value.trim() === '' || isNaN(v)) return;
    t.classList.add(Math.abs(v - a) <= Math.max(Math.abs(a) * 0.015, 0.011) ? 'ok' : 'bad');
  });
})();
