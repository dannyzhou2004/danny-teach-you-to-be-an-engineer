/* chapter list, plans for chapters in progress, glossary */
var More = (function () {
  const ch = [
    { id: 'ch0', n: 0, tr: [['w0', [['Uncheck "freewheeling diode" and watch the voltage across the switch on the oscilloscope', 'At the instant of opening it spikes to about 600 V (the switch breaks down and is clamped), and the current is abruptly cut off. Check it again and the maximum is only about 25 V.'], ['Slowly drag the switching frequency from the far left (20 Hz) to 2 kHz', 'The average current barely changes (about 5.9 A), while the ripple falls from about 12 A to below 1 A: frequency affects only the ripple, not the average.']]], ['w1', [['Select "PWM square wave" and drag the duty cycle to 0.25', 'Average 2.5 V, RMS 5 V: the smaller the duty cycle, the more the RMS exceeds the average, and the more you "lose" on heating.']]]], key: [['Inductor current cannot change instantaneously: when switching off an inductive load, you must leave a path for the current (freewheeling diode)', 'w0'], ['Average value determines motor torque, RMS value determines heating', 'w1'], ['Line voltage = √3 × phase voltage: 400 V = √3 × 230 V', 'w2']], pre: [], sum: 'Switches generate almost no heat; the inductor smooths the switching into an average; inductor current cannot change instantaneously, so inductive loads need a freewheeling diode.', sumS: 'A fast-switching tap + a long pipe with inertia = a steady average flow; before closing the tap, leave a bypass for the water column.', t: 'Overview and prerequisite review', s: 'Inductor current, averages and RMS, three-phase phasors', ok: 1 },
    { id: 'ch1', n: 1, tr: [['w1', [['Slowly drag the current from 10 A to 60 A and see which has lower conduction loss', 'Below about 29 A (the crossing point) the MOSFET is better; above it the IGBT is better.'], ['Drag the junction temperature to 150 °C', 'MOSFET resistance rises and the crossing moves left from about 29 A to about 12 A: at high temperature the IGBT wins earlier.']]], ['w2', [['Drag the firing angle α from 0° to 150°', 'Only a small tail of the sine remains on the load; average voltage drops from about 104 V to about 7 V.']]]], key: [['Four devices: which can be turned on by the gate, which can be turned off by the gate', 'w0'], ['A MOSFET is like a resistor, an IGBT like "diode + resistor": choose the former for low current, the latter for high current', 'w1'], ['A thyristor turns on with one trigger and turns off only when current reaches zero', 'w2']], pre: ['ch0'], sum: 'Two things matter when choosing a switch: how low the on-state drop is (conduction loss) and how fast it switches (switching loss); a thyristor can be turned on but not off, while MOSFETs and IGBTs can be both turned on and off.', sumS: 'Four kinds of valve: a check valve, a flap that opens with a push, and two kinds of solenoid valve. A good valve has low resistance when fully open and switches quickly.', t: 'Power semiconductors', s: 'Diodes, thyristors, MOSFETs, IGBTs; conduction and switching losses', ok: 1 },
    { id: 'ch2', n: 2, tr: [['w1', [['Drag α to 90°', 'Average voltage is about 0: the positive and negative areas of u_d are equal; the square of phase-a current lags the phase voltage by 90° (fundamental displacement factor 0).'], ['Drag α to 120°', 'Average voltage about −270 V and power negative: inverter operation, energy flows back to the grid.']]]], key: [['Three-phase bridge: the upper group picks the highest phase, the lower group the lowest', 'm3'], ['U_dα = 1.35·U_L·cos α (written 2.34·U_2·cos α in Chinese texts)', 'w1'], ['α > 90°: average voltage turns negative, current direction is unchanged, energy flows back to the grid', 'w1']], pre: ['ch0', 'ch1'], sum: 'Three-phase bridge: the upper group picks the highest phase and the lower group the lowest; thyristors delay conduction by α, so average voltage falls as cos α, and for α > 90° energy flows back to the grid.', sumS: 'Upper check valves pick the pipe with the highest pressure, the lower ones the lowest; the gatekeeper opens later, so the pressure difference shrinks, and if he is too late the water is pushed back into the supply by the downstream side.', t: 'Line-commutated rectifiers', s: 'B2, B6, B6C; firing angle α; commutation overlap', ok: 1 },
    { id: 'ch3', n: 3, tr: [['w0', [['Select "buck", duty cycle 0.5, and slowly drag the load current from 5 A to 1 A', 'Below about 3 A the current becomes discontinuous: inductor current falls to zero and stays there, and the output voltage rises above 24 V.'], ['Drag the load back to 5 A, then drag the inductance from 100 µH to about 400 µH', 'Ripple falls from 6 A to about 1.5 A and the critical current from 3 A to about 0.75 A: the larger the inductance, the harder it is to enter discontinuous conduction.']]]], key: [['Volt-second balance → buck U_a = D·U_e', 'w0'], ['Boost U_a = U_e/(1 − D)', 'w0'], ['A load that is too light causes discontinuous conduction and the output voltage rises above the formula', 'w0']], pre: ['ch0', 'ch1'], sum: 'In steady state the inductor volt-second balance holds: buck U_a = D·U_e, boost U_a = U_e/(1 − D); in discontinuous conduction the formula breaks down and the output is too high.', sumS: 'A fast-switching valve + a long pipe + a tank = an adjustable steady pressure; the boost converter is a water-hammer pump.', t: 'DC choppers', s: 'Buck, boost, discontinuous current, four-quadrant H-bridge', ok: 1 },
    { id: 'ch4', n: 4, tr: [['w0', [['Drag the modulation index m to 1.2', 'The state becomes "overmodulation": voltage is no longer proportional to m (the simulation gives about 378 V, while the formula 0.612·m·U_d gives 343 V and only holds for m ≤ 1).'], ['First drag the carrier ratio to the far left (9), then to the far right (45)', 'Current distortion THD falls from about 7.4 % to about 1.4 %: the harmonics are pushed to higher frequencies, where the inductance filters them more easily.']]]], key: [['A bridge leg has only two states, connected to positive or negative; PWM adjusts the average', 'm3'], ['Sine-triangle modulation: U_L1 ≈ 0.612·m·U_d', 'w0'], ['Space vector modulation gives about 15 % more voltage', 'w1']], pre: ['ch3'], sum: 'Each bridge leg has only two states, connected to positive or negative; PWM makes the local average follow a sine, and the motor inductance smooths the current into a sine.', sumS: 'Three three-way valves switch rapidly between the tower and the basin, with proportions slowly varying as a sine; the flow in the long pipe oscillates back and forth sinusoidally.', ok: 1, t: 'Inverters', s: 'Two-level inverter, PWM modulation, space vector modulation',
      h: 'A two-level inverter has only 8 switching states; the sine is produced "on average"', l: 'In a three-phase inverter each bridge leg has only two states, upper switch on or lower switch on, giving 8 switching combinations in total. Modulation makes these 8 states take turns in the right proportions in each switching period.',
      p: [['Sine-triangle modulation', 'Basics', 'Compare carrier and reference to generate PWM; see the output voltage spectrum and the role of modulation index m.'], ['Space vector modulation (Raumzeigermodulation)', 'Advanced', 'Synthesise the reference vector from two adjacent basic vectors inside the hexagon; DC-bus utilisation is about 15 % higher than with sine-triangle modulation.'], ['Dead time and overmodulation', 'Advanced', 'Voltage error caused by dead time (Totzeit), and the waveforms once the modulation index exceeds the linear range.']] },
    { id: 'ch5', n: 5, tr: [['w0', [['Default is induction machine + constant torque load: click "Intersection 1" (the one at 660 r/min), then "Apply a +80 r/min disturbance"', 'The speed runs all the way to 1440 r/min: this intersection is unstable. Change to "−80" and the motor stops altogether.'], ['Switch to a "fan/pump" load and apply the disturbance again', 'Only one intersection remains (about 1445 r/min), and after the disturbance the speed returns to it: stable.']]]], key: [['J·dω/dt = M_M − M_L: the torque difference determines acceleration', 'intu'], ['Operating point = intersection of the motor characteristic and the load characteristic', 'w0'], ['Stability condition: at the intersection dM_M/dn < dM_L/dn', 'w0']], pre: [], sum: 'J·dω/dt = M_M − M_L: the torque difference determines acceleration; the intersection of the two characteristics is the operating point; it is stable only when the motor characteristic falls faster with speed than the load characteristic.', sumS: 'If the pedalling force exceeds the resistance you accelerate; when they are equal you go at constant speed; only if a push is followed by a return to the original speed is that speed stable.', ok: 1, t: 'Drive fundamentals', s: 'Equation of motion, load characteristics, four-quadrant operation, stability',
      h: 'J·dω/dt = M<sub>M</sub> − M<sub>L</sub>: the torque difference determines acceleration', l: 'When motor torque equals load torque the speed is constant; that is the operating point. All speed-control and braking problems come down to changing the motor characteristic so that it intersects the load characteristic where you want it.',
      p: [['Load characteristic families and operating points', 'Basics', 'Constant torque, fan/pump, constant power, and gravitational loads, and their intersections with the motor characteristic.'], ['Four-quadrant operation', 'Basics', 'Motoring and braking, forward and reverse, with the main lab bench.'], ['Static stability criterion', 'Advanced', 'Apply a small speed disturbance near the intersection and see whether the operating point returns or runs away.'], ['Gear ratios', 'Advanced', 'Reflect load-side torque and inertia to the motor shaft, and the optimum gear ratio.']] },
    { id: 'ch6', n: 6, tr: [['w0', [['Click "series resistance 3 Ω" and watch where the power goes on the right', 'Efficiency falls from 93 % to 73 %: about 20 % of the input power is burned in the resistor, and the speed drops from 1398 to about 1090 r/min.'], ['Click "field weakening 70 %"', 'Speed rises to about 1935 r/min, but armature current rises to about 21 A, above the rated 15 A: under field weakening the load must be reduced.']]]], key: [['E = kΦ·ω, M = kΦ·I: the back EMF makes the motor limit its own current', 'm3'], ['Voltage control shifts the characteristic; series resistance wastes energy; field weakening gives higher speed but less force', 'w0'], ['Constant torque below base speed, constant power above base speed', 'w1']], pre: ['ch5'], sum: 'E = kΦ·ω, M = kΦ·I: voltage control shifts the characteristic, series resistance wastes energy, field weakening gives higher speed but less force.', sumS: 'Changing the battery voltage, squeezing the brake or shifting to a higher gear: three ways to change speed, and only voltage is both effective and efficient.', ok: 1, t: 'DC machines', s: 'Equivalent circuit, armature-voltage speed control, field weakening',
      h: 'Below base speed adjust the armature voltage, above base speed weaken the field', l: 'In a separately excited DC motor torque is proportional to armature current and induced voltage to speed, so it is the most intuitive machine to control and the starting point for understanding all motor control.',
      p: [['Equivalent circuit and n–M characteristic', 'Basics', 'Drag armature voltage, armature resistance and flux to see how the mechanical characteristic shifts and tilts.'], ['Comparison of three speed-control methods', 'Basics', 'Voltage control, series resistance, field weakening: which saves energy, which gives a stiff characteristic.'], ['Constant power in the field-weakening region', 'Advanced', 'Above base speed the torque limit falls as 1/n.'], ['Starting transients', 'Advanced', 'The current surge of direct-on-line starting, and current-limited starting.']] },
    { id: 'ch7', n: 7, tr: [['w0', [['Click "P only"', 'After a sudden load step the speed does not return to the reference: the final steady-state error is not zero.'], ['First click "Tune by BO / SO", then "SO + reference filter" and compare the overshoot', 'Overshoot falls from about 46 % to about 5 %: the reference filter removes the overshoot caused by the PI zero.']]]], key: [['The current loop is inside, the speed loop outside; the inner loop must be much faster', 'intu'], ['P makes the response fast, I removes steady-state error', 'w0'], ['BO overshoot about 4.3 %, SO about 43 % (about 8 % with reference filter)', 'w0']], pre: ['ch6'], sum: 'The inner current loop must be fast, the outer speed loop may be slower; P handles quick reaction, I handles final accuracy; tune the current loop by BO and the speed loop by SO.', sumS: 'Your legs (inner loop) must react much faster than your eyes reading the speedometer (outer loop); "correct by the amount it is off" plus "keep adding force while it stays slow" is what makes the speed steady.', ok: 1, t: 'Cascade control', s: 'Current loop, speed loop, BO and SO tuning',
      h: 'Current loop inside, speed loop outside; the inner loop must be much faster than the outer loop', l: 'Cascade control (Kaskadenregelung) breaks one hard control problem into two easier ones: the inner loop makes the current (hence torque) obey, and the outer loop uses it to control speed.',
      p: [['Intuitive role of the PI controller', 'Basics', 'P makes the response faster, I removes steady-state error; drag the controls to see how they work together.'], ['Step response and sudden load', 'Basics', 'Apply a speed-reference step, then a sudden load, and watch the speed dip and recover.'], ['BO / SO tuning', 'Advanced', 'Tune the current loop by modulus optimum and the speed loop by symmetrical optimum, and see the effect of the reference filter.']] },
    { id: 'ch8', n: 8, tr: [['w0', [['Select "three-phase unbalanced" and drag the L2 current amplitude to 0', 'The trace of the resultant arrow tip changes from a circle to an ellipse: the field turns unevenly and its magnitude also varies.'], ['Return to "three-phase balanced" and tick "reverse phase sequence"', 'The red resultant arrow turns the other way.']]]], key: [['Three-phase currents + three-phase windings = a rotating field of constant magnitude', 'm3'], ['Synchronous speed n_s = 60·f/p; swap two phases to reverse', 'm3'], ['After the Park transform, AC quantities become DC quantities', 'w1']], pre: ['ch0'], sum: 'Three coils that only pulsate, offset by 120° in space and time, combine into a rotating field of constant magnitude: n_s = 60·f/p.', sumS: 'Three rows of spectators stand up in turn; nobody leaves their seat, yet a wave runs round the stadium.', ok: 1, t: 'Rotating field and space vectors', s: 'Three-phase resultant rotating field, Clarke / Park transforms',
      h: 'Three phase currents combine into one rotating vector', l: 'Three windings offset by 120° in space, fed with currents offset by 120° in time, produce a resultant magnetomotive force that rotates at synchronous speed. The space vector compresses the three-phase quantities into one complex number, the language of all AC motor control that follows.',
      p: [['Rotating field animation', 'Basics', 'Three-phase currents and resultant MMF; when the three phases are unbalanced the trajectory becomes an ellipse.'], ['Space vector', 'Advanced', 'From three-phase quantities to a vector in the complex plane.'], ['Clarke / Park transforms', 'Advanced', 'abc → αβ → dq: after transforming to the synchronous frame, AC quantities become DC quantities.']] },
    { id: 'ch9', n: 9, tr: [['w0', [['In "variable frequency" mode drag the frequency to 25 Hz', 'The whole curve shifts down: synchronous speed 750 r/min, maximum torque unchanged.'], ['Drag the frequency to 10 Hz, then uncheck "low-frequency voltage compensation"', 'Maximum torque falls from 180 N·m to about 126 N·m: at low frequency the stator resistance drop cannot be ignored.']]]], key: [['Slip s = (n_s − n)/n_s: torque exists only with slip', 'm3'], ['Kloss curve: maximum torque is independent of rotor resistance and depends only on (U/f)²', 'w0'], ['Variable-frequency control shifts the whole curve and is the best way to control speed', 'w0']], pre: ['ch8', 'ch5'], sum: 'Torque exists only with slip: heavier load means more slip, and beyond maximum torque the machine stalls; variable-frequency control shifts the whole curve.', sumS: 'A sailboat is always a little slower than the wind, and the heavier the cargo the slower it goes and the harder the sail pulls; too heavy and it capsizes. Changing wind speed (frequency) is the best way to control speed.', ok: 1, t: 'Induction machines', s: 'Kloss formula, U/f control, field-oriented control',
      h: 'Slip determines torque', l: 'The rotor of an induction machine (Asynchronmaschine) cannot keep up with the rotating field; this "lag" induces currents and torque in the rotor. More lag means more torque, up to the breakdown torque (Kippmoment).',
      p: [['Kloss curve', 'Basics', 'M/M<sub>K</sub> = 2/(s/s<sub>K</sub> + s<sub>K</sub>/s); drag the rotor resistance to see the critical slip move while maximum torque stays unchanged.'], ['U/f speed control', 'Basics', 'Family of curves: constant U/f below base frequency, field weakening above it.'], ['Equivalent circuit and power flow', 'Advanced', 'From input power to air-gap power, rotor copper loss and mechanical power.'], ['Field-oriented control', 'Advanced', 'Compare the torque response to a sudden load with U/f control.']] },
    { id: 'ch10', n: 10, tr: [['w0', [['Drag the DC-link voltage from 300 V to 450 V', 'Base speed rises from about 2900 r/min to about 4400 r/min: the higher the voltage, the wider the constant-torque region.']]]], key: [['Synchronous operation: the machine loses synchronism when the load angle δ exceeds 90°', 'm3'], ['i_q produces torque: M = 1.5·p·ψ_PM·i_q', 'm3'], ['Negative i_d gives field weakening: above base speed torque falls while power stays roughly constant', 'w0']], pre: ['ch8', 'ch9'], sum: 'The rotor magnets are pulled round synchronously by the rotating field; i_q produces torque and negative i_d gives field weakening; beyond a load angle of 90° the machine loses synchronism.', sumS: 'A dog is led along on a rope: pulling sideways is easiest, pulling too obliquely and it slips free; when it runs too fast, pull the rope back a little so it can keep up.', ok: 1, t: 'Permanent-magnet synchronous machines', s: 'dq model, torque–speed envelope, field weakening',
      h: 'i<sub>q</sub> produces torque, negative i<sub>d</sub> gives field weakening', l: 'In the dq frame a permanent-magnet synchronous machine (PMSM) behaves like a DC machine: q-axis current sets torque, d-axis current sets flux. Once the speed is high enough to reach the voltage limit, negative d-axis current must be injected to "cancel" part of the permanent-magnet flux linkage.',
      p: [['Torque–speed envelope', 'Basics', 'The constant-torque and constant-power regions and the boundary between them.'], ['Current circle and voltage ellipse in the dq plane', 'Advanced', 'As speed rises the voltage ellipse shrinks, forcing the operating point towards negative i<sub>d</sub>.']] }
  ];

  function soon(id) {
    const c = ch.find(x => x.id === id); if (!c) return;
    document.getElementById('soonK').textContent = 'Chapter ' + c.n + ' · ' + c.t + ' (in progress)';
    document.getElementById('soonH').innerHTML = c.h;
    document.getElementById('soonL').textContent = c.l;
    document.getElementById('soonP').innerHTML = c.p.map(p => `<div><b>${p[0]}<span class="tag ${p[1] === 'Basics' ? 'b' : 'a'}">${p[1]}</span></b>${p[2]}</div>`).join('');
  }

  const terms = [
    ['freewheeling diode', 'Freilaufdiode', 'freewheeling diode', 0],
    ['time constant', 'Zeitkonstante', 'time constant', 0],
    ['RMS value', 'Effektivwert', 'RMS value', 0],
    ['line / phase voltage', 'verkettete Spannung / Strangspannung', 'line / phase voltage', 0],
    ['power semiconductor', 'Leistungshalbleiter', 'power semiconductor', 1],
    ['thyristor', 'Thyristor', 'thyristor (SCR)', 1],
    ['gate', 'Gate', 'gate', 1],
    ['conduction losses', 'Durchlassverluste', 'conduction losses', 1],
    ['switching losses', 'Schaltverluste', 'switching losses', 1],
    ['switching frequency', 'Schaltfrequenz', 'switching frequency', 1],
    ['blocking voltage', 'Sperrspannung', 'blocking voltage', 1],
    ['line-commutated converter', 'netzgeführter Stromrichter', 'line-commutated converter', 2],
    ['firing (delay) angle', 'Steuerwinkel', 'firing (delay) angle', 2],
    ['commutation', 'Kommutierung', 'commutation', 2],
    ['overlap angle', 'Überlappungswinkel', 'overlap angle', 2],
    ['ideal no-load DC voltage', 'ideelle Leerlaufgleichspannung', 'ideal no-load DC voltage', 2],
    ['rectifier operation', 'Gleichrichterbetrieb', 'rectifier operation', 2],
    ['inverter operation', 'Wechselrichterbetrieb', 'inverter operation', 2],
    ['commutation failure', 'Wechselrichterkippen', 'commutation failure', 2],
    ['fundamental displacement factor', 'Verschiebungsfaktor', 'displacement factor', 2],
    ['line harmonics', 'Netzrückwirkungen, Oberschwingungen', 'line harmonics', 2],
    ['DC chopper, DC–DC converter', 'Gleichstromsteller', 'DC chopper, DC–DC converter', 3],
    ['buck converter', 'Tiefsetzsteller', 'buck converter', 3],
    ['boost converter', 'Hochsetzsteller', 'boost converter', 3],
    ['duty cycle', 'Tastgrad', 'duty cycle', 3],
    ['discontinuous conduction', 'lückender Betrieb', 'discontinuous conduction (DCM)', 3],
    ['volt-second balance', 'Spannungs-Zeit-Flächen-Gleichgewicht', 'volt-second balance', 3],
    ['four-quadrant chopper (H-bridge)', 'Vierquadrantensteller', 'four-quadrant chopper, H-bridge', 3],
    ['DC link', 'Zwischenkreis', 'DC link', 3],
    ['brake chopper / braking resistor', 'Bremschopper / Bremswiderstand', 'brake chopper / braking resistor', 3],
    ['inverter', 'Wechselrichter', 'inverter', 4],
    ['space vector modulation', 'Raumzeigermodulation', 'space vector modulation', 4],
    ['dead time', 'Totzeit, Verriegelungszeit', 'dead time', 4],
    ['equation of motion', 'Bewegungsgleichung', 'equation of motion', 5],
    ['load torque', 'Lastmoment', 'load torque', 5],
    ['moment of inertia', 'Trägheitsmoment', 'moment of inertia', 5],
    ['DC machine', 'Gleichstrommaschine', 'DC machine', 6],
    ['separately excited', 'fremderregt', 'separately excited', 6],
    ['armature', 'Anker', 'armature', 6],
    ['field weakening', 'Feldschwächung', 'field weakening', 6],
    ['cascade control', 'Kaskadenregelung', 'cascade control', 7],
    ['modulus optimum', 'Betragsoptimum (BO)', 'modulus optimum', 7],
    ['symmetrical optimum', 'Symmetrisches Optimum (SO)', 'symmetrical optimum', 7],
    ['space vector', 'Raumzeiger', 'space vector', 8],
    ['rotating field', 'Drehfeld', 'rotating field', 8],
    ['induction machine', 'Asynchronmaschine', 'induction machine', 9],
    ['slip', 'Schlupf', 'slip', 9],
    ['breakdown torque / breakdown slip', 'Kippmoment / Kippschlupf', 'breakdown torque / slip', 9],
    ['field-oriented control', 'feldorientierte Regelung', 'field-oriented control', 9],
    ['permanent-magnet synchronous machine', 'permanenterregte Synchronmaschine', 'PM synchronous machine (PMSM)', 10],
    ['advance angle β = π − α', 'β = 180° − α (German textbooks rarely name it separately and usually use α directly)', 'advance angle', 2],
    ['carrier ratio / modulation index', 'Pulszahl / Modulationsgrad', 'frequency ratio / modulation index', 4],
    ['overmodulation', 'Übermodulation', 'overmodulation', 4],
    ['speed regulation / speed range', 'statische Drehzahlabweichung / Stellbereich', 'speed regulation / speed range', 6],
    ['constant-torque / constant-power region', 'Ankerstellbereich / Feldschwächbereich', 'constant-torque / constant-power region', 6],
    ['type I / type II system', 'Betragsoptimum / Symmetrisches Optimum', 'modulus / symmetrical optimum', 7],
    ['reference prefilter', 'Sollwertglättung', 'reference prefilter', 7],
    ['coordinate transforms (3s/2s, 2s/2r)', 'Clarke- / Park-Transformation', 'Clarke / Park transform', 8],
    ['practical torque–speed expression (Kloss formula)', 'Kloss\'sche Formel', 'Kloss formula', 9],
    ['star-delta starting', 'Stern-Dreieck-Anlauf', 'star-delta starting', 9],
    ['maximum torque per ampere control', 'MTPA', 'maximum torque per ampere (MTPA)', 10],
    ['surface-mounted / interior permanent magnets', 'Oberflächen- / vergrabene Magnete', 'surface-mounted / interior PM', 10]
  ];
  const syms = [
    ['Torque', 'M', 'T', 'M'],
    ['Speed', 'n (1/min)', 'n or ω<sub>m</sub> (rad/s)', 'n; convert with ω = 2πn/60'],
    ['Armature voltage / current', 'U<sub>A</sub>, I<sub>A</sub>', 'V<sub>a</sub>, I<sub>a</sub>', 'U<sub>A</sub>, I<sub>A</sub>'],
    ['Chopper input / output voltage', 'U<sub>e</sub> / U<sub>a</sub> (Eingang / Ausgang)', 'V<sub>in</sub> / V<sub>out</sub>', 'U<sub>e</sub> / U<sub>a</sub> (note the different case from armature U<sub>A</sub>)'],
    ['Duty cycle', 'a or D', 'D', 'D'],
    ['Flux linkage', 'ψ', 'λ', 'ψ'],
    ['Moment of inertia', 'J (some textbooks write Θ)', 'J', 'J'],
    ['Line voltage', 'U<sub>L</sub>, U<sub>verk</sub>', 'V<sub>LL</sub>', 'U<sub>L</sub>'],
    ['DC-side voltage / current', 'U<sub>d</sub>, I<sub>d</sub>', 'V<sub>d</sub>, I<sub>d</sub>', 'U<sub>d</sub>, I<sub>d</sub>'],
    ['Firing angle', 'α', 'α', 'α']
  ];

  App.def('terms', () => {
    const tt = document.getElementById('tt'), q = document.getElementById('tq');
    const name = n => n === 0 ? 'Chapter 0' : 'Chapter ' + n + '';
    const draw = () => {
      const s = q.value.trim().toLowerCase();
      const rows = terms.filter(t => !s || t.slice(0, 3).some(x => x.toLowerCase().includes(s))).sort((a, b) => a[3] - b[3]);
      tt.innerHTML = '<thead><tr><th>Term</th><th>Deutsch</th><th>English</th><th>Chapter</th></tr></thead><tbody>' +
        (rows.length ? rows.map(t => `<tr><td>${t[0]}</td><td>${t[1]}</td><td>${t[2]}</td><td>${name(t[3])}</td></tr>`).join('') : '<tr><td colspan="4">Nothing found; try another spelling.</td></tr>') + '</tbody>';
    };
    q.addEventListener('input', draw); draw();
    document.getElementById('ts').innerHTML = '<thead><tr><th>Quantity</th><th>Common in German textbooks</th><th>Common in English textbooks</th><th>Notation used here</th></tr></thead><tbody>' +
      syms.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') + '</tbody>';
  });

  const DONE = () => { try { return JSON.parse(localStorage.getItem('leea.done') || '{}'); } catch (e) { return {}; } };
  const setDone = id => { try { const d = DONE(); d[id] = 1; localStorage.setItem('leea.done', JSON.stringify(d)); } catch (e) { } marks(); };
  function marks() {
    const d = DONE();
    document.querySelectorAll('#nav a').forEach(a => { const id = a.getAttribute('href').slice(1); a.classList.toggle('done', !!d[id]); });
    document.querySelectorAll('#hRoute a').forEach(a => { const id = a.getAttribute('href').slice(1); a.classList.toggle('done', !!d[id]); });
  }
  const sb = t => t.replace(/([A-Za-zα-ωΦΨ])_([A-Za-z0-9α]+)/g, '$1<sub>$2</sub>');
  function target(sec, t) {
    if (t === 'm3') return sec.querySelector('[id^=m3-]');
    if (t === 'intu') return sec.querySelector('.intu');
    return sec.querySelectorAll('.w')[+t.slice(1)];
  }
  function decorate(id) {
    const sec = document.getElementById('v-' + id); if (!sec || sec.dataset.dec) return; sec.dataset.dec = '1';
    const c = ch.find(x => x.id === id);
    if (c && c.ok) {
      const lede = sec.querySelector('.lede'), has3d = !!sec.querySelector('[id^=m3-]');
      /* fold advanced widgets */
      sec.querySelectorAll('.w.adv').forEach(w => {
        w.classList.add('fold');
        const b = document.createElement('button'); b.type = 'button'; b.className = 'foldbtn';
        b.innerHTML = 'Advanced material; you can skip it on a first pass  <b>Show ▾</b>';
        b.addEventListener('click', () => { w.classList.toggle('fold'); b.innerHTML = w.classList.contains('fold') ? 'Advanced material; you can skip it on a first pass  <b>Show ▾</b>' : '<b>Hide ▴</b>'; });
        w.querySelector('h3').after(b);
      });
      /* key points */
      const kb = document.createElement('div'); kb.className = 'keys';
      kb.innerHTML = '<h3>3 key points of this chapter</h3><ol>' + c.key.map((k, i) => { const el = target(sec, k[1]); const adv = el && el.classList.contains('adv'); return `<li class="${adv ? 'hard' : ''}"><button type="button" data-k="${i}">${sb(k[0])}</button></li>` + (adv ? `<li class="soft">${sb(k[0])}<span class="cap">(there is a corresponding advanced figure in the advanced section)</span></li>` : ''); }).join('') + '</ol>';
      kb.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; const el = target(sec, c.key[+b.dataset.k][1]); if (!el) return; if (el.classList.contains('fold')) el.querySelector('.foldbtn').click(); el.scrollIntoView({ behavior: App.reduced ? 'auto' : 'smooth', block: 'start' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); });
      c.key.forEach(k => { const el = target(sec, k[1]); if (el && el.classList.contains('w') && !el.querySelector('.tag.k')) el.querySelector('h3').insertAdjacentHTML('beforeend', '<span class="tag k">★ Key point</span>'); });
      const g = document.createElement('div'); g.className = 'guide';
      g.innerHTML = `<p><b>How to study this chapter:</b>${has3d ? '① First watch the 3D explanation below and step through with ▶ (each step adds one new thing); ② ' : '① '}drag the interactive figures marked <span class="tag k">★ Key point</span> to check your understanding; ${has3d ? '③' : '②'} finally take the 3 self-test questions; once all are correct, you have finished.<span class="soft">Click any word with a blue dashed underline for a plain-language explanation.</span><span class="hard">Blue-dashed words can be clicked for an explanation; advanced content is collapsed by default.</span></p>` +
        (c.pre && c.pre.length ? `<p class="pre"><b>It will be easier if you have seen these first:</b>${c.pre.map(x => { const d = ch.find(y => y.id === x); return `<a href="#${x}">Chapter ${d.n} ${d.t}</a>`; }).join(', ')}</p>` : '');
      if (lede) { lede.after(g); g.after(kb); }
      (c.tr || []).forEach(([t, list]) => { const el = target(sec, t); if (!el) return; const d = document.createElement('div'); d.className = 'trybox'; d.innerHTML = '<b>Try it: guess the result first, then do it, and finally open the answer</b><ol class="tasks">' + list.map(x => `<li>${sb(x[0])}<details><summary>What you should see</summary>${sb(x[1])}</details></li>`).join('') + '</ol>'; el.appendChild(d); });
      const q = sec.querySelector('.quiz');
      if (q && c.sum) { const sm = document.createElement('div'); sm.className = 'sum'; sm.innerHTML = `<p class="hard"><b>Remember in one sentence:</b>${sb(c.sum)}</p><p class="soft"><b>Remember in one sentence:</b>${sb(c.sumS || c.sum)}</p>`; q.before(sm); }
      if (q) {
        const i = ch.indexOf(c), prev = ch[i - 1], next = ch[i + 1];
        const done = document.createElement('p'); done.className = 'qdone'; done.hidden = !DONE()[id]; done.innerHTML = '✓ All self-test questions in this chapter are correct; marked as completed.' + (next ? `<a href="#${next.id}">Continue with Chapter ${next.n} ${next.t} →</a>` : '<a href="#cheat">Go to the formula cheat sheet →</a>');
        q.appendChild(done);
        q.addEventListener('quizdone', () => { setDone(id); done.hidden = false; });
        const nv = document.createElement('div'); nv.className = 'chnav';
        nv.innerHTML = (prev ? `<a href="#${prev.id}">← Chapter ${prev.n} ${prev.t}</a>` : '<a href="#home">← Home</a>') + (next ? `<a href="#${next.id}">Chapter ${next.n} ${next.t} →</a>` : '<a href="#cheat">Formula cheat sheet →</a>');
        q.after(nv);
      }
    }
    if (window.Gloss) Gloss.link(sec);
    marks();
  }
  return { ch, soon, decorate, marks };
})();
