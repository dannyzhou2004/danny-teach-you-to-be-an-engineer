/* 软核比喻对照表：每章一张。每个比喻都是"拐杖"——标出它对应真实里的什么，以及在哪类问题上会推错；
   关键地方再给第二个比喻，说清各自适用在哪、不适用在哪。出现在章末总结图的下方（"比喻对照表"）。
   rows：[比喻里的东西, 真实里对应, 在哪类问题上会推错]；second：[第二个比喻, 适合讲什么, 不适合讲什么]。 */
window.Analogy = (function () {
  const WATER = 'Water pipes: pump = supply V_CC, water level = voltage (height), flow = current, narrow pipe = resistance, tank surface = ground (0 V), rubber membrane = capacitor';
  return {
    1: {
      base: 'Marble board: marbles = electrons, pits = holes, shaking = thermal motion, hill = potential barrier, jack = applied voltage',
      rows: [
        ['Marble', 'Electron', 'Gravity pulls the marbles, but electrons carry negative charge. Higher electric potential means lower electron energy. To work out which way electrons move, keep that inverse relationship in mind.'],
        ['Pit (hole)', 'Vacancy in a bond', 'Neighboring electrons fill the vacancy one by one, so the vacancy appears to move in the opposite direction. A hole in the crystal does not behave like a marble with the same mass.'],
        ['Hill', 'Built-in electric field / potential barrier', 'Ions fixed in the lattice create the hill. It stays there even when the mobile electrons have left.'],
        ['Jack raises the hill', 'Reverse bias', 'A few marbles on the P side can still roll downhill. They represent the reverse saturation current, which increases with temperature.']
      ],
      second: [['One-way valve (water pipe)', 'Shows why current flows one way (rectification and reverse-polarity protection)', 'Go back to the marble board to see why temperature changes the current and why current depends exponentially on voltage.']]
    },
    2: {
      base: 'Marble slide: cliff = collector junction, narrow bridge = thin base, road worker refilling pits = base current, jacks ①② = U_BE, U_CE',
      rows: [
        ['Cliff', 'Reverse-biased collector junction', 'However deep the cliff, the number falling off per second stays the same (constant current). Do not push it to "a deeper cliff means more fall off": that would treat U_CE as the control variable.'],
        ['Narrow bridge', 'Thin base', 'What sets β is the "length" of the bridge (base thickness), not its width; thinner means more marbles pass before falling into a pit. Do not push it to "a wider base is better".'],
        ['Road worker refilling pits', 'Base current I_B', 'The road worker only replaces the few that fell into pits; what really sets how many start is jack ① (U_BE). I_B does not "push" I_C along.'],
        ['Raising the collector table', 'Saturation', 'The marbles roll back: I_C is no longer β·I_B. The transistor has "hit its limit", it is not broken.']
      ],
      second: [['Tap + valve', 'Shows "a small flow controls a big flow" (the basic idea of amplification)', 'Cannot explain why β is roughly fixed or why I_C follows U_BE exponentially']]
    },
    3: {
      base: 'Marble table + electromagnet: electromagnet = gate, pulling the raised platform down = forming the channel, river = current in the channel, waterfall = pinch-off',
      rows: [
        ['Electromagnet', 'Gate (uses an electric field)', 'A real gate sits behind an insulator and works by an electric field, not a magnetic one; at DC it draws almost no current. Do not push it to "the gate needs current like an electromagnet coil".'],
        ['Platform will not sink', 'Threshold voltage U_th', 'Below threshold there is still a tiny current (subthreshold, exponentially small); "none at all" is an approximation.'],
        ['River tail becomes a waterfall', 'Pinch-off', 'Pinch-off is not disconnection: the river still flows, but its flow rate stops changing with the drain-side table height. Do not push it to "a higher U_DS makes the current zero".']
      ],
      second: [['Tap opening', 'Shows "voltage control; after saturation the flow stops changing"', 'Cannot explain "why the gate draws no current"']]
    },
    4: {
      base: WATER + '; valve = transistor, control port = base',
      rows: [
        ['Water level = voltage', 'Voltage (potential)', 'Water level stands for voltage, not current. With the same water level at both ends of a resistor, there is no current through it.'],
        ['Control port of the valve', 'Base', 'A real base also draws a little current I_B itself; in the water analogy the control port acts like a narrow pipe that drinks no water, so it is easy to forget this.'],
        ['Rubber membrane', 'Coupling capacitor', 'Water does not pass through the membrane; the membrane bulges out when pushed and then returns, which is "blocks DC, passes AC"; but a real capacitor gets fully charged by slow signals, so the gain drops at low frequencies.'],
        ['Small piston', 'Signal source', 'The piston is open to the tank, so it drains water from the control port; a real microphone is not like that, so connecting it directly "pulls the base down near 0 V" — do not copy the piston.']
      ],
      second: [['Lever (fulcrum in the middle)', 'Explains the minus sign in A_u: push one end down and the other end tips up = inversion', 'Cannot explain energy: a lever does not amplify power; an amplifier gets its power from the supply']]
    },
    5: {
      base: WATER + '; outlet narrow pipe R_e = a float that brakes by itself',
      rows: [
        ['Float corrects the water level', 'Negative feedback through R_e', 'The float has to move slowly; in a circuit a set of equations holds at the same time — there is no "first overshoot, then pulled back" sequence. To find the DC operating point, solve the equations together, not in story order.'],
        ['Valve gets loose', 'β increases / temperature rises', 'A valve usually gets loose from wear and does not return; β changes with temperature do return when it cools down again.'],
        ['Pinned water level', 'U_B (from the divider)', 'The divider current must be much larger than the base current for the level to stay "pinned"; otherwise U_B gets pulled down.']
      ],
      second: [['Thermostat', 'Captures the idea of "automatically correcting a deviation"', 'Cannot capture "several DC quantities hold at the same time": that takes equations']]
    },
    6: {
      base: WATER + '; a large membrane / small membrane at the control port = high / low input resistance',
      rows: [
        ['Attach a large membrane', 'High input resistance', '"Hard to move" refers only to the wobble; the steady water level is still there. Do not push this to "a common-base input has no DC."'],
        ['The 0.7 V difference', 'Common collector: the emitter follows the base', 'The 0.7 V changes slightly with current, so the follower gain is slightly less than 1, not exactly 1.'],
        ['A "follower" that does not amplify voltage', 'Current amplification + impedance transformation', 'Do not conclude "common collector is useless": it lets a heavy load or a high-resistance source be driven properly.']
      ],
      second: [['Gearbox (gears)', 'Explains impedance transformation: same voltage, much more force', 'Cannot explain phase (in phase / inverted)']]
    },
    7: {
      base: WATER + '; two water tanks = two transistors, the tail = a shared constant-current source',
      rows: [
        ['Both tanks rise together', 'Common-mode signal', 'In the real circuit the two transistors are independent and share only the tail; connected tanks would equalise the difference, which is not what happens in the circuit.'],
        ['One rises while the other falls', 'Differential-mode signal', 'The differential mode is amplified because the tail current stays constant: one side takes more, the other less.'],
        ['A negative tail water level', 'Negative supply V_EE', 'A negative voltage is nothing mysterious: it is just one level below the reservoir surface.']
      ],
      second: [['Seesaw', 'The clearest way to show "differential mode: one up, one down / common mode: both raised together"', 'Cannot explain the size of K_CMR: that depends on the tail resistance']]
    },
    8: {
      base: WATER + '; current mirror = two taps sharing one handle',
      rows: [
        ['Shared handle', 'Current-mirror source', 'The two real transistors are not perfectly identical; the copy has a 1%–2% error and also depends on β and the output voltage. "The same size" is only an approximation.'],
        ['A load that adjusts itself', 'Active load', 'The gain reaches over a thousand because it has "a small DC drop and acts like a very large resistance to the signal." Do not push this to "the bigger the load, the better": the DC drop eats into the voltage across the transistor.'],
        ['A super valve', 'Op-amp', 'A real op-amp needs positive and negative supplies, and its output cannot reach the supply rails, only about ±11 V.']
      ],
      second: [['Photocopier', 'Explains "a current mirror = make a copy of the current"', 'Cannot explain "why the copied current can act as a high-resistance load"']]
    },
    9: {
      base: WATER + '; rubber membrane = capacitor, the inertia of water = delay in frequency response',
      rows: [
        ['Water has inertia', 'A capacitor takes time to charge and discharge', 'Electrons in a circuit have almost no inertia; the delay comes entirely from charging and discharging capacitors, so do not blame the "mass of the water."'],
        ['A small membrane (junction capacitance)', 'C_π, C_μ', 'Junction capacitance cannot be removed and even changes with voltage; the membrane in the water analogy can be taken out.'],
        ['Miller multiplication', 'C_μ × (1+|A|)', '"Amplified 100 times" really means the pressure difference across the membrane is about 101 times larger; the membrane itself did not grow.']
      ],
      second: [['Spring + weight', 'Explains "it cannot keep up when things get fast" (high-frequency roll-off)', 'Cannot explain "why the gain falls exponentially / per octave"']]
    },
    10: {
      base: WATER + '; return thin pipe = feedback network, super valve = op-amp',
      rows: [
        ['Float-valve return', 'Negative feedback', 'The "stability" of the gain comes from A being much larger than 1/F; do not push this to "feedback makes the op-amp better." The op-amp did not change; the whole circuit has simply become insensitive to it.'],
        ['A fully shut valve', 'Saturated output', '"Shut tight" is actually −11 V, not 0 V.'],
        ['Late return flow', 'Phase shift → self-oscillation', 'In the water analogy the delay comes from the inertia of water; in an op-amp it is the phase lag caused by the capacitors in its stages.']
      ],
      second: [['Thermostat / autopilot', 'Explains the idea of "pulling back when it drifts"', 'Cannot explain the "gain for bandwidth" trade-off: that takes GBW']]
    },
    11: {
      base: WATER + '; water-level gauge = virtual short, water level at the − port = virtual ground',
      rows: [
        ['Water level at the − port = water surface', 'Virtual ground', 'In reality it is a few tens of microvolts, not a real connection to the reservoir; the error only shows up when the feedback resistor is made larger.'],
        ['A port that drinks no water', 'Virtual open', 'A real op-amp still has nA-level input current; "drinks no water" is only an approximation.'],
        ['A rubber membrane that does not leak', 'Ideal capacitor (integration)', 'A real capacitor leaks and the output drifts into saturation; this is especially obvious when the input carries a little DC.']
      ],
      second: [['Seesaw', 'Explains "virtual short: the two ports move together"', 'Cannot explain summing or integration']]
    },
    12: {
      base: WATER + '; narrow pipe + water tank = RC, sieve = filter',
      rows: [
        ['Sieve', 'Filter', 'A sieve blocks by "size"; an RC low-pass blocks by "speed": fast changes are shunted to ground through the tank, slow ones pass.'],
        ['Tank shunting', 'RC low-pass', 'Once a load is connected it sits in parallel with the tank and shunts part of the current, so the response changes; that is why "passive filters do not like loads".'],
        ['Add a follower', 'Active filter', 'The follower only isolates; it does not filter by itself. The RC stage in front is still what does the filtering.']
      ],
      second: [['Dam + spillway', 'Explains "fast surges are let out, the slow water level is kept"', 'Cannot explain quantitative things like the cutoff frequency or −40 dB per decade']]
    },
    13: {
      base: WATER + '; hysteresis = a seesaw with a dead zone',
      rows: [
        ['Seesaw tips over', 'Comparator flips', 'A seesaw works by weight; a comparator works by comparing voltages, and its flip thresholds are two voltages.'],
        ['Dead zone', 'Hysteresis', 'The width of the dead zone (the hysteresis band) is set by the resistor ratio, not by "friction"; making the feedback resistor larger makes the band smaller.'],
        ['Bucket tipping back and forth', 'Square-wave generator', 'In the real circuit the flip times are set by the RC charging and discharging to the threshold; the period is T = 2RC·ln(1+2R_2/R_f).']
      ],
      second: [['Pendulum + escapement', 'Explains "it keeps flipping back and forth on its own"', 'Cannot explain start-up: a pendulum needs a push to get going, while a circuit starts from noise']]
    },
    14: {
      base: WATER + '; big pipe = big current, speaker = heavy load',
      rows: [
        ['Big water pipe', 'Power amplification', 'What gets amplified is "muscle" (current), not water level: the voltage gain can be as low as 1.'],
        ['A big pipe left wide open', 'Class A', 'Hot even with no sound: efficiency is only about 4%, and the rest turns into heat.'],
        ['Two people pushing and pulling in turn', 'Class B push-pull', 'At the handover neither transistor is on, and that is where crossover distortion comes from; don\'t turn it into "if the two transistors were the same size there would be no distortion".']
      ],
      second: [['Relay race', 'Explains "dropping the baton at the handover" (crossover distortion)', 'Cannot explain the number 78.5% efficiency']]
    },
    15: {
      base: WATER + '; check valve = diode, water tank = filter capacitor, relief valve = Zener diode',
      rows: [
        ['The pump gives only what it gives', 'Power supply', 'A power supply is not a constant-current source that "gives whatever you ask for"; the output current depends on the load behind it — that is the "battery as a constant-current source" misconception.'],
        ['Rooftop water tank', 'Filter capacitor', 'The bigger the capacitor, the smaller the ripple, but the charging current at the instant of switch-on is also larger and can hammer the diodes.'],
        ['Relief valve', 'Zener diode', 'All the water first has to squeeze through the thin pipe R: the thin pipe sets the most that can get through, and so the most the downstream can get; a bigger relief valve does not help.']
      ],
      second: [['Spring shock absorber', 'Explains "the humps get filled in"', 'Cannot explain voltage regulation: a shock absorber only smooths, it does not care about the average']]
    },
    16: {
      base: WATER + '; solenoid valve = MOSFET, electromagnet = gate, minimum pull = U_th',
      rows: [
        ['The electromagnet pulls through the air', 'Gate-voltage control (the gate draws no current)', 'It is true that the electromagnet uses no water, but "uses no water" does not mean the pressure can be anything: the pull (U_GS) must beat the minimum pull, or the valve stays shut.'],
        ['The thin outlet pipe R_s', 'Source resistor (negative feedback)', 'The braking happens at the same time, not "first surge high, then pull back"; it also steals some of the wobble, which is why the bypass membrane C_s goes in parallel.'],
        ['The two thin divider pipes at the inlet', 'Input resistance R_g1 ∥ R_g2', 'How "light" the inlet is depends on the divider pipes, not the valve; however large they are, they are never infinite, and the piston\'s push still gets split.']
      ],
      second: [['Lever', 'Explains "g_m: nudge the pull a little, how much does the flow move (slope)"', 'Cannot explain the bend of the square law: a lever is straight, while g_m changes with the operating point']]
    },
    17: {
      base: WATER + '; super valve = op-amp, recirculation pipe = feedback network, check valve = diode, rubber membrane = capacitor',
      rows: [
        ['Inertia of the supply pipe', 'Stray inductance L_s of the supply line', 'Water inertia "pushes back only when the flow speeds up", the same idea as inductance; but the real inductance depends on trace length and layout — there is no fixed "pipe length".'],
        ['The spare little water tank sits right next to the supply outlet', 'Decoupling capacitor C_d right at the supply pin', 'In the analogy "it\'s a tank wherever you put it"; in reality the wire has inductance too: right at the pin about 22 mV, 3 cm away about 47 mV, at the supply entry about 103 mV.'],
        ['A small thin pipe R_iso in series at the outlet', 'Output isolation resistor', 'Normally there is almost no drop (the cable carries no DC current), but it is not "completely free": with a DC load you lose R_iso/(R_L + R_iso), and high frequencies are attenuated too.']
      ],
      second: [['A spring pulling a weight', 'Explains "the more phase lag, the more it overshoots and rings (phase margin)"', 'Cannot explain supply decoupling: a spring has only one degree of freedom and no inductance caused by "distance"']]
    },
    18: {
      base: WATER + '; water meter = multimeter, probe = hose plus little basin, rubber membrane = capacitor, inertia of the water = inductance',
      rows: [
        ['The water meter\'s own thin measuring tube R_m', 'The multimeter\'s input resistance, 10 MΩ', 'A real water meter does not "drink" water; a voltmeter does not really take "charge" away either — it just puts a very large resistor in parallel. What to remember: measuring changes the test point, and the larger the equivalent resistance at that point, the more obvious the effect.'],
        ['The probe\'s little basin C_p has to fill up first', 'The probe plus oscilloscope input capacitance (about 120 pF for ×1, about 15 pF for ×10)', 'A real basin filling up is "taking in water"; a capacitor "takes in charge". Here we only borrow "the faster the edge, the less time there is to fill it", and the rise time 2.2·R_s·C is a real formula.'],
        ['A long, thin return pipe — the water has inertia', 'The inductance of the ground lead L_g (about 100 nH)', 'A real return pipe\'s inertia would not be this number; what we borrow is "inertia plus a little basin sloshes at the slightest push (ringing)", and with a short pipe (spring ground pin) it stops sloshing.']
      ],
      second: [['Camera shutter', 'Explains "triggering: from which point of the signal recording starts"', 'Cannot explain the details of trigger edge and trigger level: a camera shutter has no "rising edge or falling edge"']]
    },
    19: {
      base: WATER + '; amplifying valve = instrumentation amplifier, thin tube plus rubber membrane = RC low-pass, measuring stick = ADC (one division = 1 LSB), scale plate = reference V_ref',
      rows: [
        ['One division on the measuring stick', 'One LSB of the ADC', 'Every division of a real ADC has error too (nonlinearity, noise); "finer divisions mean more accurate" is wrong: the lowest few divisions are often just recording noise.'],
        ['Take a picture every 1 ms', 'Sampling (f_s = 1 kHz)', 'The photo analogy can explain "missing changes"; what really matters is: fast changes do not disappear — they turn into fake slow changes and can no longer be told apart afterwards.'],
        ['The scale plate stretches and shrinks', 'Reference voltage drift', 'A real reference is a voltage, not a plastic ruler; "ratiometric measurement" (excitation and reference from the same source) has no ready-made counterpart in the water analogy — it is a circuit design trick.']
      ],
      second: [['Slow-moving wheels', 'Explains "sampling too slowly makes fast things look slow" (aliasing)', 'Cannot explain the math of "why filtering must come before sampling": once a wheel has been filmed you cannot fix it afterwards, but it does not tell you how much an RC attenuates']]
    }
  };
})();
