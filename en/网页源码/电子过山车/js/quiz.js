/* 每章小测验 + 术语总索引。顶栏右侧两个按钮："本章小测验"、"术语表"。
   题目：q 题干，o 选项，a 正确选项的序号，e 解析。正文里的专业词同样可以点开。 */
(function () {
  const Q = {
    1: [
      { q: 'How do the numbers of free electrons and holes compare in pure silicon (an intrinsic semiconductor)?', o: ['Far more electrons', 'Far more holes', 'Equal numbers', 'Both are zero'], a: 2, e: 'In an intrinsic semiconductor, every free electron that forms leaves behind one hole, so their numbers are equal.' },
      { q: 'What do you get when you dope silicon with a little phosphorus (5 valence electrons)?', o: ['P-type, with holes as the majority carriers', 'N-type, with electrons as the majority carriers', 'N-type, with holes as the majority carriers', 'Still an intrinsic semiconductor'], a: 1, e: 'Phosphorus has one more valence electron than silicon. That extra electron becomes a free electron, so you get N-type silicon with electrons as the majority carriers.' },
      { q: 'What happens when you apply a forward voltage to a PN junction (P connected to +)?', o: ['The potential barrier rises and almost no current flows', 'The potential barrier drops, diffusion current rises sharply, and the junction conducts', 'The depletion layer widens', 'Only drift current flows'], a: 1, e: 'Forward bias lowers the potential barrier (the hill gets shorter). Many more majority carriers diffuse across the junction, and the current rises exponentially with voltage.' },
      { q: 'At zero bias (no applied voltage), electrons move back and forth in the PN junction, yet the ammeter reads 0. Why?', o: ['Electrons do not move at all', 'Diffusion and drift cancel exactly', 'The ammeter is broken', 'Only holes move'], a: 1, e: 'At equilibrium, the diffusion current over the barrier and the drift current driven back by the electric field are equal and opposite. The net current is zero.' }
    ],
    2: [
      { q: "Why is the base region of a BJT made so thin?", o: ["To save material", "So that most electrons reach the collector junction before they recombine", "To make the base current larger", "To make the emitter junction easier to break down"], a: 1, e: "Because the base is thin, most electrons injected from the emitter pass straight through it and are swept away by the collector junction \"cliff\". Only a few fall into holes and form the base current \u2014 that is what makes amplification possible." },
      { q: "What is the relationship between the three currents?", o: ["I_C = I_B + I_E", "I_E = I_B + I_C", "I_B = I_C + I_E", "All three are equal"], a: 1, e: "Electrons leaving the emitter either reach the collector (I_C) or recombine in the base (I_B): I_E = I_B + I_C." },
      { q: "In the active region, what mainly determines the collector current I_C?", o: ["U_CE", "U_BE (or I_B)", "The collector resistor", "The supply voltage"], a: 1, e: "In the active region the collector junction is like a cliff: every electron that arrives falls down. So I_C hardly depends on U_CE; it is controlled by U_BE (I_B)." },
      { q: "What characterises a BJT in saturation?", o: ["I_C = 0", "U_CE is very small and I_C no longer rises with I_B", "The emitter junction is reverse-biased", "The current gain is at its maximum"], a: 1, e: "In saturation the collector junction is also forward-biased (the \"cliff\" is flattened): U_CE drops to a few tenths of a volt, and I_C is limited by the external circuit rather than following I_B." }
    ],
    3: [
      { q: "About how large is the gate current of a MOSFET?", o: ["A few milliamps", "As large as the drain current", "Almost zero", "It depends on U_DS"], a: 2, e: "A silicon-dioxide insulation layer separates the gate from the channel, so almost no current flows \u2014 that is the biggest difference between a MOSFET and a BJT." },
      { q: "How does the conducting channel of an enhancement-mode N-channel MOSFET form?", o: ["It is there from the factory", "U_GS exceeds the threshold voltage and pulls electrons under the gate, forming an inversion layer", "U_DS sweeps it out", "It is driven by the base current"], a: 1, e: "Once the gate voltage exceeds U_th, enough electrons gather at the P-region surface under the gate and invert it into an N-type channel." },
      { q: "After pinch-off (in the constant-current region), how does I_D change with U_DS?", o: ["It grows in proportion", "It stays almost constant", "It falls quickly", "It becomes zero"], a: 1, e: "The channel near the drain is pinched off into a \"waterfall\". Raising U_DS only makes the waterfall taller; the number of electrons flowing stays almost the same \u2014 hence the constant-current region." },
      { q: "When U_GS is below the threshold voltage, the MOSFET is in ...?", o: ["the ohmic (variable-resistance) region", "the constant-current region", "the cutoff (pinch-off) region", "the breakdown region"], a: 2, e: "There is no channel, so no current flows between drain and source: the device is cut off." }
    ],
    4: [
      { q: "Why is a capacitor C_1 placed in series between the signal source and the base?", o: ["To amplify the signal", "To block DC while passing AC, so the source does not disturb the quiescent point", "To limit the current", "To filter out high frequencies"], a: 1, e: "If connected directly, the signal source would change the base DC potential and upset the Q point. The capacitor blocks DC and lets AC through." },
      { q: "How does the output of a common-emitter amplifier compare with the input?", o: ["In phase", "Inverted (180\u00b0 out of phase)", "Leading by 90\u00b0", "Completely unrelated"], a: 1, e: "Base voltage rises \u2192 I_C increases \u2192 the drop across R_C grows \u2192 collector voltage falls, so the output is inverted." },
      { q: "If the Q point is set too low (I_C too small), a large signal will cause...", o: ["Saturation distortion", "Cutoff distortion", "Crossover distortion", "No distortion"], a: 1, e: "On the negative half-cycle the transistor goes into cutoff; I_C cannot go below zero, so half of the output waveform is clipped \u2014 cutoff distortion." },
      { q: "After connecting a load R_L, the voltage gain will...", o: ["Increase", "Stay the same", "Decrease", "Become zero"], a: 2, e: "At AC, R_L is in parallel with R_C, so the effective collector resistance drops and the gain \u2212\u03b2(R_C \u2225 R_L)/r_be becomes smaller." }
    ],
    5: [
      { q: "What is the biggest problem with a fixed-bias circuit?", o: ["The gain is too small", "When the transistor is replaced (\u03b2 changes) or the temperature rises, I_C changes a lot and the Q point drifts", "The input resistance is too high", "It cannot amplify AC signals"], a: 1, e: "In fixed bias, I_B is fixed, so I_C = \u03b2I_B follows \u03b2 and temperature directly." },
      { q: "What does the emitter resistor R_e do?", o: ["Increases the voltage gain", "Adds DC negative feedback that stabilises I_C", "Blocks DC", "Provides a reference voltage"], a: 1, e: "When I_C rises, the drop across R_e rises, U_BE is reduced, and I_C is pulled back \u2014 that is negative feedback." },
      { q: "In a voltage-divider bias circuit, what is the job of R_b1 and R_b2?", o: ["They hold the base potential at an almost constant value", "They increase the input resistance", "They bypass the AC signal", "They limit the collector current"], a: 0, e: "When the divider current is much larger than the base current, U_B is set almost entirely by the two resistors; together with R_e this keeps I_C stable." },
      { q: "A large capacitor C_e is placed across R_e in order to...", o: ["stabilise the Q point", "let the AC signal bypass R_e and restore the voltage gain", "filter out supply noise", "increase the input resistance"], a: 1, e: "R_e also gives AC negative feedback, which pushes the gain down a lot; C_e bypasses the AC, while the DC operating point stays stable." }
    ],
    6: [
      { q: 'For the common-collector circuit (emitter follower), the voltage gain is about ...?', o: ['−100', 'about 1, in phase', 'about 1, inverted', 'infinity'], a: 1, e: 'The output is taken from the emitter, and the emitter voltage closely follows the base voltage, so the gain is slightly less than 1 and in phase.' },
      { q: 'Among the three configurations, which has the smallest input resistance?', o: ['Common emitter', 'Common collector', 'Common base', 'All the same'], a: 2, e: 'In a common-base circuit the signal enters at the emitter, and the input resistance is about r_be/(1+β), only some ten ohms.' },
      { q: 'When the signal source has a very large internal resistance, which configuration is best for the input stage?', o: ['Common emitter', 'Common collector', 'Common base', 'Any of them'], a: 1, e: 'A common-collector circuit has a large input resistance, so it can "catch" most of the voltage from a high-resistance source.' },
      { q: 'How do you decide which terminal is the "common" one?', o: ['See which terminal is connected to the supply', 'See which terminal is shared by the input loop and the output loop (AC ground)', 'Look at the transistor model', 'Look at the gain'], a: 1, e: 'In the AC path, the terminal that belongs to both the input loop and the output loop is the "common" one.' }
    ],
    7: [
      { q: 'In a directly coupled multistage amplifier, what is the main cause of zero drift?', o: ['The signal is too large', 'Temperature changes slowly shift the operating point of each stage, and the shift is amplified stage by stage', 'Leaky capacitors', 'The load is too heavy'], a: 1, e: 'For every 1 °C rise, U_BE drops by about 2 mV, which is like adding a slowly varying false signal at the input.' },
      { q: 'u_I1 = 1.01 V, u_I2 = 0.99 V. What are the differential-mode and common-mode signals?', o: ['0.02 V, 1.00 V', '2.00 V, 0.02 V', '1.01 V, 0.99 V', '0.01 V, 1.00 V'], a: 0, e: 'Differential mode: u_Id = u_I1 − u_I2 = 0.02 V; common mode: u_Ic = (u_I1 + u_I2)/2 = 1.00 V.' },
      { q: 'What is the main benefit of replacing the long-tailed resistor with a constant-current source?', o: ['The differential-mode gain becomes much larger', 'The common-mode rejection ratio is greatly improved', 'The input resistance becomes smaller', 'It saves power'], a: 1, e: 'To common-mode changes a constant-current source acts like a very large resistance: when both sides move together, the current stays the same, so the common-mode signal is hardly amplified.' },
      { q: 'For an ideal differential amplifier with a double-ended output, what is the common-mode gain?', o: ['1', '0', '0.5', 'infinity'], a: 1, e: 'The two sides are perfectly symmetric. A common-mode signal moves both collector voltages together, so their difference is always zero.' }
    ],
    8: [
      { q: 'Why can a current-mirror source "copy" a current?', o: ['The two transistors are in series', 'Two identical transistors have the same U_BE, so they have the same I_C', 'A large resistor is used', 'It relies on negative feedback'], a: 1, e: 'T0 is diode-connected and sets U_BE from the reference current. T1 has the same U_BE, so its current is the same too.' },
      { q: 'Why can an active load give a single stage a gain of over a thousand?', o: ['The DC voltage drop is large', 'It acts like a very large resistance for AC while its DC voltage drop is tiny', 'The current is very large', 'It uses an op-amp'], a: 1, e: 'The current from a current source hardly changes with voltage, so for changing signals it acts like a resistance of several hundred kΩ, yet it consumes little DC voltage.' },
      { q: 'An op-amp has an open-loop gain of 100,000 and a maximum output of ±11 V. What is the input difference in its linear region?', o: ['±11 V', '±1 V', '±0.1 mV', '±10 mV'], a: 2, e: '11 V ÷ 100000 ≈ 0.1 mV. A slightly larger input difference drives the output into saturation.' },
      { q: 'What circuit is used for the input stage of almost every integrated op-amp?', o: ['Common-emitter amplifier', 'Differential amplifier', 'Emitter follower', 'Push-pull'], a: 1, e: 'A differential amplifier amplifies only the difference between the two inputs, which resists temperature drift and common-mode interference.' }
    ],
    9: [
      { q: 'At low frequencies, the gain drops mainly because of what?', o: ['Junction capacitance', 'The reactance of the coupling and bypass capacitors increases', 'The load is too large', 'The supply is unstable'], a: 1, e: 'The reactance X_C = 1/(2πfC) grows as the frequency drops, so the capacitors block the signal or fail to bypass R_e.' },
      { q: 'At high frequencies, the gain drops mainly because of what?', o: ['The coupling capacitor', 'The junction capacitance of the transistor (and the Miller effect)', 'The resistor heating up', 'The signal source has zero internal resistance'], a: 1, e: 'The junction capacitance is tiny, but at high frequencies its reactance falls and it shunts the signal at the base; C_μ is also multiplied by the Miller effect.' },
      { q: 'The cutoff frequencies f_L and f_H are defined as the points where the gain drops to what fraction of its midband value?', o: ['Half', '0.707 times (−3 dB)', '0.1 times', 'Zero'], a: 1, e: '−3 dB corresponds to 1/√2 ≈ 0.707, where the output power is exactly halved.' },
      { q: 'What does the Miller effect say?', o: ['Capacitors in parallel get larger', 'A capacitor connected between input and output looks, from the input, (1+|A_u|) times larger', 'Capacitors in series get smaller', 'The higher the frequency, the higher the gain'], a: 1, e: 'The output swings widely in the opposite direction, so the voltage across the capacitor is (1+|A_u|) times the input, and the current through it is larger by the same factor.' }
    ],
    10: [
      { q: 'With deep negative feedback, the closed-loop gain A_f is approximately what?', o: ['A', '1/F', 'AF', 'A/F'], a: 1, e: 'A_f = A/(1+AF); when AF ≫ 1 this is approximately 1/F, set only by the feedback network.' },
      { q: 'In a non-inverting amplifier with R_f = 9 kΩ and R_1 = 1 kΩ, what is the gain?', o: ['9', '10', '−9', '0.1'], a: 1, e: 'A_f = 1 + R_f/R_1 = 1 + 9 = 10.' },
      { q: 'What is the main price of introducing negative feedback?', o: ['Narrower bandwidth', 'Lower gain', 'More distortion', 'Larger output resistance'], a: 1, e: 'Negative feedback trades gain for stability, bandwidth, less distortion, and other benefits.' },
      { q: 'What is the condition for a negative-feedback amplifier to oscillate on its own?', o: ['The input is too large', 'The loop gain is still ≥ 1 when the additional phase shift reaches 180°', 'The load is open', 'The supply voltage is too low'], a: 1, e: 'A 180° phase shift turns negative feedback into positive feedback; when the loop gain is ≥ 1, noise keeps building up.' }
    ],
    11: [
      { q: 'Inverting amplifier: R_1 = 10 kΩ, R_f = 100 kΩ, u_I = 0.2 V. What is u_O?', o: ['2 V', '−2 V', '−0.2 V', '20 V'], a: 1, e: 'u_O = −(R_f/R_1)·u_I = −10 × 0.2 = −2 V.' },
      { q: 'What does "virtual ground" mean?', o: ['The inverting input is really connected to ground', 'With the non-inverting input grounded, negative feedback holds the inverting input near 0 V', 'The op-amp has no power supply', 'The output is grounded'], a: 1, e: 'The virtual short makes u_N ≈ u_P = 0, but the inverting input is not really grounded; once the op-amp saturates, the approximation no longer holds.' },
      { q: 'A square wave is fed into an integrator. What is the output?', o: ['Square wave', 'Triangle wave', 'Sine wave', 'Spike'], a: 1, e: 'Each segment of the square wave is a constant voltage, which drives a constant current into the capacitor. The output changes at a constant rate, and joined up these ramps form a triangle wave.' },
      { q: 'In an inverting summing circuit, why do the two inputs not affect each other?', o: ['Because the resistors are large', 'Because the inverting input is a virtual ground, each current depends only on its own voltage and resistor', 'Because two op-amps are used', 'They actually do affect each other'], a: 1, e: 'The virtual ground holds the inverting input at about 0 V, so each current u_Ii/R_i is independent and they add at the node.' }
    ],
    12: [
      { q: 'RC low-pass: R = 1.6 kΩ, C = 0.1 µF. What is the cutoff frequency approximately?', o: ['100 Hz', '1 kHz', '10 kHz', '16 kHz'], a: 1, e: 'f_c = 1/(2πRC) = 1/(2π × 1600 × 0.1×10⁻⁶) ≈ 995 Hz.' },
      { q: 'What is the main drawback of a passive RC filter?', o: ['It cannot filter', 'Its response depends on the load, and it cannot amplify', 'It is too expensive', 'It only works at high frequencies'], a: 1, e: 'The load sits in parallel with the capacitor and steals current. Once a load is connected, both the gain and the cutoff frequency change.' },
      { q: 'What is better about a second-order low-pass compared with a first-order one?', o: ['A higher cutoff frequency', 'It rolls off faster (more steeply) past the cutoff frequency', 'A larger passband gain', 'It needs no capacitor'], a: 1, e: 'A first-order filter falls by 20 dB per decade, a second-order one by 40 dB.' },
      { q: 'You only want to remove 50 Hz power-line interference and keep all other frequencies. Which do you choose?', o: ['Low-pass', 'High-pass', 'Band-pass', 'Band-stop'], a: 3, e: 'A band-stop (notch) filter blocks only one narrow band of frequencies.' }
    ],
    13: [
      { q: 'When an op-amp is used as a voltage comparator, it operates in ...?', o: ['the linear region, with deep negative feedback', 'open loop or positive feedback, with the output switching between high and low saturation levels', 'the cutoff region', 'the active region'], a: 1, e: 'A comparator does not need linear amplification; it only has to output "high" or "low".' },
      { q: 'What is the advantage of a Schmitt trigger over a single-threshold comparator?', o: ['It is faster', 'Noise immunity: when the input jitters near the threshold, the output does not chatter back and forth', 'It needs no power supply', 'Its output is a sine wave'], a: 1, e: 'There is a hysteresis band between the two thresholds. As long as the interference is smaller than that band, the output flips only once.' },
      { q: 'In an RC bridge (Wien bridge) sine-wave oscillator, the amplifier gain must be at least ...?', o: ['1', '2', '3', '10'], a: 2, e: 'At f_0 the series-parallel RC network has a feedback factor F = 1/3, so A ≥ 3 is needed to make AF ≥ 1.' },
      { q: 'What is the job of the amplitude-stabilising diodes?', o: ['Rectification', 'They conduct when the amplitude grows, automatically lowering the gain so that AF returns to 1', 'Raising the frequency', 'Preventing reverse connection'], a: 1, e: 'The nonlinearity of the diodes makes the gain depend on the amplitude, so the oscillation settles at an amplitude where AF = 1.' }
    ],
    14: [
      { q: 'Why is a Class A power amplifier so inefficient?', o: ['The transistor is too small', 'The quiescent current is large, so it keeps drawing power even with no signal', 'The load is too small', 'The supply voltage is too high'], a: 1, e: 'In Class A the quiescent current has to be larger than the peak signal current, so the supply keeps delivering power all the time.' },
      { q: 'What is the theoretical maximum efficiency of a Class B complementary push-pull stage?', o: ['25%', '50%', '78.5%', '100%'], a: 2, e: 'η = (π/4)·U_om/V_CC; when U_om approaches V_CC this becomes π/4 ≈ 78.5%.' },
      { q: 'What causes crossover distortion?', o: ['The supply voltage is too low', 'Within ±0.6 V of the input neither transistor conducts (a dead zone)', 'The load is too heavy', 'The capacitor is too small'], a: 1, e: 'A transistor only conducts once U_BE exceeds its turn-on voltage, so near the zero crossing both transistors are cut off.' },
      { q: 'How does a Class AB amplifier eliminate crossover distortion?', o: ['Increase the load', 'Use diodes (or similar) to add a little pre-bias so both transistors conduct slightly at rest', 'Raise the supply voltage', 'Add a filter capacitor'], a: 1, e: 'The pre-bias puts both transistors right at the edge of conduction, so as soon as the input moves, one of them takes over.' }
    ],
    15: [
      { q: 'What is the average output voltage of a bridge rectifier (without filtering)?', o: ['0.45 U_2', '0.9 U_2', '1.2 U_2', '1.414 U_2'], a: 1, e: 'Both half-cycles are used, so the average is about 0.9 U_2 (U_2 is the RMS value); half-wave rectification gives only 0.45 U_2.' },
      { q: 'How does a filter capacitor reduce the ripple?', o: ['It turns AC into DC', 'It charges when the voltage is high and discharges into the load when the voltage is low, filling in the humps', 'It lowers the voltage', 'It limits the current'], a: 1, e: 'The capacitor is like a water tank: it gets topped up near each peak and slowly lets water out in between.' },
      { q: 'In which region does a Zener diode operate?', o: ['Forward conduction', 'Reverse breakdown', 'Cutoff', 'Saturation'], a: 1, e: 'A Zener diode is connected the other way round and works in reverse breakdown: the current changes a lot while the voltage barely moves.' },
      { q: 'In a series voltage regulator built around an op-amp, U_Z = 6 V, R_1 = 5 kΩ, R_2 = 10 kΩ. The output is about?', o: ['6 V', '9 V', '12 V', '3 V'], a: 1, e: 'U_O = U_Z·(1 + R_1/R_2) = 6 × 1.5 = 9 V.' }
    ],
    16: [
      { q: 'The gate of an enhancement-mode NMOS is tied straight to ground (U_GS = 0, U_th = 2 V), V_DD = 12 V, and the drain is connected through R_d. What is the drain voltage roughly?', o: ['0 V', '6 V', '12 V', 'Not sure — it depends on R_d'], a: 2, e: 'The gate draws no current, but U_GS = 0 < U_th, so no channel forms: I_D = 0, there is no drop across R_d, and the drain sits at V_DD = 12 V. No amplification at all.' },
      { q: 'V_DD = 12 V, R_g1 = 200 kΩ (to V_DD), R_g2 = 100 kΩ (to ground). What is the gate voltage U_G?', o: ['12 V', '8 V', '6 V', '4 V'], a: 3, e: 'The gate draws almost no current, so U_G = 12 × 100/(200 + 100) = 4 V.' },
      { q: 'Solving the quadratic for I_D gives two roots, 2 mA and 0.5 mA. Why do we throw away 2 mA?', o: ['The current cannot exceed 1 mA', 'At 2 mA, U_GS = 0 < U_th, so the device is not conducting at all', 'At 2 mA the device would burn out', 'The square law only allows the smaller root'], a: 1, e: 'I_D = 2 mA gives U_GS = U_G − I_D·R_s = 4 − 4 = 0 V, below U_th, so the transistor is off and that root is invalid. Every time you solve it, plug the root back in and check U_GS > U_th.' },
      { q: 'With g_m = 1 mS, R_d = 10 kΩ, a bypass capacitor C_s across R_s, and no load, the voltage gain A_u is about ...?', o: ['+10', '−10', '−3.3', '−1'], a: 1, e: 'A_u = −g_m R_d = −1 mS × 10 kΩ = −10; the minus sign means the output is inverted.' },
      { q: 'Remove C_s from the same circuit (g_m R_s = 2). What does A_u become?', o: ['−10', '−5', '−3.3', '0'], a: 2, e: 'A_u = −g_m R_d/(1 + g_m R_s) = −10/3 ≈ −3.3: R_s now also gives AC negative feedback and steals part of the gate-source signal (the same idea as R_e in Chapter 5).' },
      { q: 'Why is the input resistance of a MOS common-source amplifier so much larger than that of a common-emitter stage?', o: ['Because the device has a large g_m', 'The gate draws almost no current, so the input resistance is just the bias resistors R_g1 ∥ R_g2', 'Because of the bypass capacitor', 'Because the output resistance is large'], a: 1, e: 'The source sees the two bias resistors in parallel (66.7 kΩ in this chapter); the transistor itself draws almost no current. In a common-emitter stage R_i is only about 1.3 kΩ. No matter how large you make the bias resistors, they are never infinite.' }
    ],
    17: [
      { q: 'The supply line has 100 nH of stray inductance, and the output stage suddenly draws an extra 20 mA in 10 ns. Where does the spike at the supply pin mainly come from?', o: ['The drop across the 0.5 Ω resistance', 'L·di/dt across the inductance, about 0.2 V', 'The op-amp\'s input offset', 'Ripple on the supply itself'], a: 1, e: 'L·di/dt = 100 nH × 2×10⁶ A/s = 0.2 V, while the resistor gives only 0.5 Ω × 20 mA = 10 mV. The faster the current changes, the bigger the voltage the inductance pushes back.' },
      { q: 'With the same 0.1 µF decoupling capacitor — right at the supply pin, 3 cm away, or at the supply entry — what is the order of the spike from smallest to largest?', o: ['Entry < 3 cm < at the pin', 'All three are the same', 'At the pin (about 22 mV) < 3 cm (about 47 mV) < entry (about 103 mV)', '3 cm < at the pin < entry'], a: 2, e: 'The wire between the capacitor and the supply pin has inductance too, and the farther away it is the more it isolates them: about 22 mV, 47 mV, 103 mV; with no capacitor at all it is 210 mV. Keep the decoupling capacitor right at the supply pin.' },
      { q: 'The input has R_in = 10 kΩ in series with two diodes, and is accidentally connected to 30 V (clamped at 12.7 V). The current through R_in is about ...?', o: ['1.73 mA', '3 mA', '12.7 mA', '17.3 mA'], a: 0, e: 'The excess voltage sits across R_in: (30 − 12.7)/10 kΩ = 1.73 mA. If R_in were shorted, the current would no longer be limited.' },
      { q: 'A 100 nF cable is connected directly to the output of an op-amp with gain 11, and the step response overshoots by about 38%. What is the main reason?', o: ['The supply voltage is too low', 'R_o and C_L leave the loop with only about 33° of phase margin', 'The gain is too low', 'The input resistance is too large'], a: 1, e: 'The op-amp\'s output resistance R_o = 50 Ω and C_L = 100 nF form a pole at about 31.8 kHz. That adds phase lag to the feedback loop, leaving only about 33° of phase margin. Adding 47 Ω in series brings it back to about 74°, with about 1.9% overshoot.' },
      { q: '"A 47 Ω isolation resistor in series with the output lowers the gain, so it cannot be used." Is that right?', o: ['Yes, the gain drops by half', 'Only half right: the capacitive load draws no DC current, so the DC gain barely changes; high frequencies do get attenuated by the R_iso·C_L low-pass (corner about 33.9 kHz)', 'Yes, and the overshoot gets worse', 'No, the series resistor makes the gain larger'], a: 1, e: 'The cable capacitance draws no DC current, so there is no drop across R_iso; at 1 kHz the attenuation is only about 0.04%. Yet the phase margin recovers from about 33° to about 74°.' },
      { q: '+5 V single supply, 2.5 V bias, gain 11. For an ordinary op-amp (output 1.5 V from the rails), what is the largest input amplitude that does not clip?', o: ['223 mV', '91 mV', '0.2 V', '2.5 V'], a: 1, e: 'The output can only swing between 1.5 and 3.5 V, that is ±1.0 V around 2.5 V, so the maximum input is 1.0/11 ≈ 91 mV. A rail-to-rail op-amp gives ±2.45 V, about 223 mV. The bias only gives the output a midpoint; the swing is still limited by the op-amp.' }
    ],
    18: [
      { q: 'A 10 V supply is divided by two 1 MΩ resistors, so the test point should be 5.00 V. You measure it with a 10 MΩ multimeter. What do you read?', o: ['5.00 V — the meter does not affect the circuit', '4.76 V (about −4.8%)', '2.5 V', '5.24 V'], a: 1, e: 'The meter\'s 10 MΩ sits in parallel with the lower 1 MΩ: 0.909 MΩ, reading = 10 × 0.909/(1 + 0.909) = 4.76 V. The closer the equivalent resistance at the test point is to the meter\'s input resistance, the more it gets pulled down; with a 100 kΩ divider the error is only about 0.5%.' },
      { q: 'A signal source has 10 kΩ output resistance. You measure a 1 MHz square wave with a ×1 probe (120 pF in total). About what is the rise time? And with ×10 (15 pF)?', o: ['×1 about 2.6 µs, ×10 about 0.33 µs', 'The same for both, about 1 µs', '×1 about 0.33 µs, ×10 about 2.6 µs', 'Both below 10 ns'], a: 0, e: 'τ = R_s·C: for ×1, 10 kΩ × 120 pF = 1.2 µs, rise time 2.2τ ≈ 2.64 µs; for ×10, 0.15 µs, about 0.33 µs. Half a period of the square wave is only 0.5 µs, so ×1 cannot keep up and the square wave gets dragged into a small ripple.' },
      { q: 'The ×10 probe\'s compensation capacitor C_1 is set to 12 pF (it should be 15 pF). What do you see when you measure the calibration square wave?', o: ['The square wave is flat', 'The edge arrives at only about 82% of what it should be, and the top sags (undercorrected)', 'The edge overshoots to about 118% (overcorrected)', 'No waveform at all'], a: 1, e: 'C_1 is too small: at the edge, the capacitive divider gives 12/(12 + 135) = 0.082, only 82% of the expected 0.1, then it creeps up. At 18 pF it is the other way round, 118%, with a spike on the edge. The condition is R_1C_1 = R_2C_2, i.e. C_1 = 15 pF.' },
      { q: 'The probe\'s ground clip uses a long lead of about 100 nH. You measure a clean step. What will you mainly see?', o: ['Nothing changes', 'Ringing after the edge (about 130 MHz, about 36% overshoot) — an artifact introduced by the measurement itself', 'The edge gets steeper', 'The whole DC level shifts up'], a: 1, e: 'The long lead\'s 100 nH inductance, the probe capacitance 15 pF and the loop resistance 50 Ω form an RLC circuit: f₀ = 130 MHz, damping ratio 0.31, overshoot about 36%. Switch to a spring ground pin (10 nH) and the damping ratio is about 0.97, with almost no ringing.' },
      { q: 'A 100 MHz oscilloscope looks at an edge with a true rise time of 5 ns. What displayed value is closest?', o: ['5 ns', 'About 6.1 ns', 'About 8.5 ns', 'About 3.5 ns'], a: 1, e: 'The oscilloscope\'s own t_r = 0.35/100 MHz = 3.5 ns, so the display gives √(5² + 3.5²) = 6.1 ns, 22% too large. To measure accurately, the bandwidth should be 3–5 times the signal\'s highest frequency component (about 70 MHz), that is 210–350 MHz.' },
      { q: 'A 5 V DC level has 50 mV peak-to-peak ripple riding on it. You want to see the ripple at 10 mV/div. What should you do?', o: ['DC coupling, and just zoom in to 10 mV/div', 'Use AC coupling; the ripple takes up 5 divisions', 'Turn the trigger level up', 'Switch to a ×1 probe'], a: 1, e: 'With DC coupling at 10 mV/div, the 5 V DC is 500 divisions, so the waveform flies off the screen; AC coupling blocks the DC, and 50 mV ÷ 10 mV = 5 divisions. The price is that low-frequency components below a few Hz get attenuated too.' },
      { q: 'A common-emitter amplifier board puts out a very small signal. You measure V_CC = 12 V, U_B ≈ 2.3 V, U_E ≈ 1.6 V, U_C ≈ 7.3 V. What is the most likely fault?', o: ['No supply', 'R_b1 open', 'C_e open (gain drops from about −159 to about −2.9)', 'The transistor is cut off'], a: 2, e: 'The supply and the Q-point are both normal, so the DC side is fine; only the signal path is in trouble. With C_e open, R_e provides negative feedback to the signal and the gain is about −βR_c/(r_be + (1+β)R_e) ≈ −2.9. Troubleshoot stage by stage: supply first, then the Q-point, then the signal.' }
    ],
    19: [
      { q: 'A load cell has a full-scale output of 10 mV. It is connected straight to a 12-bit, 0–3.3 V ADC (no amplification). What is the code at full scale?', o: ['4095', 'About 12', 'About 120', '0'], a: 1, e: '1 LSB = 3.3 V/4096 ≈ 0.806 mV, and 10 mV ÷ 0.806 mV ≈ 12.4, which is 0.30% of the range. On a 5 kg scale each code is about 400 g — not even one apple can be resolved.' },
      { q: 'You want to amplify the 10 mV full-scale signal to exactly 3.3 V. About what R_G should the instrumentation amplifier (G = 1 + 50 kΩ/R_G) use?', o: ['About 152 Ω', 'About 505 Ω', 'About 50 kΩ', 'About 1 kΩ'], a: 0, e: 'G = 330, R_G = 50 kΩ/(330 − 1) = 152 Ω (taking the standard value, the actual G = 329.9). After amplification the full scale is 3.3 V, code 4095, and each code is about 1.2 g.' },
      { q: 'If you set the gain to 400 instead of 330, the 10 mV full-scale signal is amplified into an ADC with a 3.3 V range. What happens?', o: ['Finer readings, no downside', 'It becomes 4.0 V, above 3.3 V; everything from about 82.5% of the signal up gets clipped and the code sticks at 4095', 'The code becomes 400', 'The gain stays the same'], a: 1, e: '10 mV × 400 = 4.0 V, and anything above 3.3 V is clipped flat. Choose the gain so that the largest signal plus margin just fits; a real circuit also needs about 10% headroom (for zero offset).' },
      { q: 'With a 12-bit ADC, a 3.3 V range and a gain of 330, about how much is 1 LSB referred to the sensor side?', o: ['0.806 mV', 'About 2.44 µV', 'About 39 µV', 'About 0.15 µV'], a: 1, e: '1 LSB = 3.3 V/4096 = 0.806 mV, then ÷ 330 = 2.44 µV. At 8 bits it is 39.1 µV, at 16 bits 0.153 µV. Each extra bit halves the step.' },
      { q: '"The more bits an ADC has, the more accurate it is." Is that right?', o: ['Yes, bits are accuracy', 'No: noise, reference drift and offset limit accuracy too; the lowest few bits may just be recording noise', 'Yes, as long as the gain is high enough', 'No: the more bits, the less accurate'], a: 1, e: 'Bits only say how finely the scale is marked, not how accurate the ruler is. A 0.1% reference drift is already about 4 LSB, so the lowest 2 bits of a 12-bit ADC are already untrustworthy.' },
      { q: 'There is 5 mV of 50 Hz interference at the sensor. You try to block it with a first-order RC low-pass (f₀ ≈ 10 Hz). About how much is left at the sensor?', o: ['About 0.98 mV (cut to 0.196 times — not enough)', 'About 0.2 mV', 'About 0.04 mV', '0 (blocked completely)'], a: 0, e: '50 Hz = 5 f₀, |A| = 1/√(1 + 25) = 0.196, leaving 0.98 mV, nearly 10% of full scale, about 400 codes. A second-order filter cuts it to 0.040, then averaging in the digital domain finishes the job.' },
      { q: 'The sample rate is 1 kHz and the input is a 900 Hz signal. What frequency does the ADC data look like?', o: ['900 Hz', '100 Hz', '500 Hz', '1900 Hz'], a: 1, e: 'The aliased frequency is |900 − 1000| = 100 Hz. At every sample instant the two signals have exactly the same value and cannot be told apart, so the anti-aliasing filter must be done in analog before sampling.' },
      { q: 'A 12-bit ADC has a reference voltage that drifts by +0.1%. At full scale, about how many LSB too low is the code?', o: ['About 0.1', 'About 4', 'About 41', '0'], a: 1, e: '4096/1.001 = 4091.9, about 4.1 LSB too low. Make the sensor excitation and the reference share the same source (ratiometric measurement): both drift together, the ratio stays the same, and the error cancels.' },
      { q: 'Why does a 4–20 mA current loop carry a signal much farther than a voltage signal? And why is the minimum 4 mA instead of 0?', o: ['The current is larger, so it goes farther', 'The loop current is the same everywhere, and wire resistance does not change it; reading 0 mA tells you the wire is broken (live zero)', 'Current loops are immune to interference, so no filtering is needed', '4 mA is to save power'], a: 1, e: 'In a series loop the current is the same everywhere: 100 Ω of wire resistance only drops 2 V and the current does not change, so the 250 Ω sense resistor still sees 1–5 V. A voltage signal over a long wire loses 32.7 mV and picks up interference. The minimum is 4 mA, so a reading of 0 means the wire is broken.' }
    ]
  };

  const css = document.createElement('style');
  css.textContent = `
  .qbtns{display:flex;gap:6px;margin-left:8px}
  .qbtns button{border:1.5px solid var(--line);background:var(--panel);border-radius:999px;padding:6px 11px;min-height:36px;cursor:pointer;font-size:13px;color:var(--ink);white-space:nowrap}
  #qbox{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(20,16,12,.35)}
  #qbox .qp{width:min(640px,92vw);max-height:86vh;overflow:auto;background:var(--panel,#fffaf2);color:var(--ink);border-radius:16px;padding:18px 20px;box-shadow:0 20px 60px rgba(0,0,0,.25);font-size:15px;line-height:1.65}
  #qbox h2{margin:0 0 4px;font-size:19px}#qbox .qsub{color:var(--mut,#7a6f63);font-size:13px;margin-bottom:12px}
  #qbox .qq{border-top:1px solid var(--line,#e5dccd);padding:12px 0}
  #qbox .qq b{display:block;margin-bottom:6px}
  #qbox .qo{display:block;width:100%;text-align:left;margin:4px 0;padding:8px 12px;border:1.5px solid var(--line,#e5dccd);border-radius:10px;background:transparent;color:inherit;font:inherit;cursor:pointer}
  #qbox .qo[data-s=ok]{border-color:#15803d;background:rgba(21,128,61,.1)}#qbox .qo[data-s=no]{border-color:#c2410c;background:rgba(194,65,12,.1)}
  #qbox .qe{display:none;margin-top:6px;padding:8px 12px;border-left:3px solid #1f5fe0;background:rgba(31,95,224,.06);border-radius:6px;font-size:14px}
  #qbox .qx{float:right;border:0;background:transparent;font-size:22px;cursor:pointer;color:inherit}
  #qbox input{width:100%;padding:8px 12px;border:1.5px solid var(--line,#e5dccd);border-radius:10px;font:inherit;background:transparent;color:inherit;margin-bottom:8px}
  #qbox .gi{border-top:1px solid var(--line,#e5dccd);padding:8px 0;cursor:pointer}#qbox .gi .gd{display:none;font-size:14px;margin-top:4px}#qbox .gi[open] .gd{display:block}
  #qbox .score{font-weight:800;margin-top:10px}
  #qbox .pr{margin-top:18px;border-top:2px solid var(--line,#e5dccd);padding-top:10px}#qbox .pr h3{margin:0 0 2px;font-size:17px}
  #qbox .pi{border-top:1px solid var(--line,#e5dccd);padding:10px 0}#qbox .pi:first-of-type{border-top:0}
  #qbox .pi .pt{display:inline-block;font-size:12px;font-weight:800;color:#fff;background:#1f5fe0;border-radius:999px;padding:1px 9px;margin-right:6px}
  #qbox .pi[data-k=f] .pt{background:#c2410c}#qbox .pi[data-k=n] .pt{background:#15803d}
  #qbox .pi ol{margin:6px 0 6px 20px;padding:0}#qbox .pi li{margin:3px 0}
  #qbox .pa{margin-top:6px;padding:8px 12px;border-left:3px solid #15803d;background:rgba(21,128,61,.07);border-radius:6px;font-size:14px}
  #qbox .pa[hidden]{display:none}
  #qbox .prv{border:1.5px solid var(--line,#e5dccd);background:transparent;color:inherit;border-radius:999px;padding:6px 14px;min-height:36px;font:inherit;font-size:13.5px;cursor:pointer}
  #qbox .psrc{font-size:12px;color:var(--mut,#7a6f63);margin-top:8px}`;
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'qbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<div class="qp"></div>'; document.body.appendChild(box);
  const P = box.querySelector('.qp');
  const hide = () => { box.style.display = 'none'; if (window.Gloss) Gloss.close(); };
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('.qx')) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.style.display === 'flex') hide(); });
  const link = el => { if (window.Gloss) Gloss.linkify(el, new Set()); };

  /* 三题渐隐：示范（全给）→ 抹掉最后一步 → 完全独立；软核换成水的说法，数字相同 */
  function practice(ch) {
    const pr = window.Practice && Practice[ch]; if (!pr) return '';
    let soft = false; try { soft = JSON.parse(localStorage.getItem('coaster2.level')) === 'easy'; } catch (e) { }
    const K = ['w', 'f', 'n'], T = ['Work through an example', 'Finish the last step yourself', 'Solve it on your own'];
    const it = pr.items.map(x => soft && x.S ? Object.assign({}, x, x.S) : x);
    const li = (a, from) => '<ol start="' + (from || 1) + '">' + a.map(s => '<li>' + s + '</li>').join('') + '</ol>';
    const open = soft ? '<details class="pr"><summary style="cursor:pointer;font-weight:600;padding:6px 0">Open to try the calculations:' + pr.t + '</summary><h3>' : '<div class="pr"><h3>';
    const close = soft ? '</details>' : '</div>';
    return open + 'Practice:' + pr.t + ' (three exercises with less help each time)</h3><div class="qsub">Exercise 1 shows the full solution. In exercise 2 you do the last step. In exercise 3 you solve the whole problem. Write your work on paper before clicking to check it.</div>' +
      it.map((x, i) => '<div class="pi" data-k="' + K[i] + '"><span class="pt">' + (i + 1) + '</span><b>' + T[i] + '</b><div>' + x.q + '</div>' +
        (i === 0 ? li(x.steps) + '<div class="pa">' + x.a + '</div>'
          : i === 1 ? li(x.steps) + '<button type="button" class="prv">Show the last step</button><div class="pa" hidden>' + li([x.last], x.steps.length + 1) + x.a + '</div>'
            : '<button type="button" class="prv">Show solution</button><div class="pa" hidden>' + li(x.steps) + x.a + '</div>')
        + '</div>').join('') + (pr.src ? '<div class="psrc">' + pr.src + '</div>' : '') + close;
  }
  function quiz(ch, name) {
    const qs = Q[ch] || []; let right = 0, done = 0;
    P.innerHTML = `<button class="qx" aria-label="Close">×</button><h2>Chapter ${ch} quiz: ${name}</h2><div class="qsub">Choose an answer to see the explanation right away. Click a blue term to look it up.</div>` +
      qs.map((x, i) => `<div class="qq" data-i="${i}"><b>${i + 1}. ${x.q}</b>${x.o.map((o, j) => `<button type="button" class="qo" data-j="${j}">${o}</button>`).join('')}<div class="qe">${x.e}</div></div>`).join('') + '<div class="score"></div>' + practice(ch);
    P.querySelectorAll('.pr .prv').forEach(b => b.addEventListener('click', () => { b.nextElementSibling.hidden = false; b.hidden = true; link(b.nextElementSibling); }));
    P.querySelectorAll('.pr .pi').forEach(d => link(d.querySelector('div')));
    P.querySelectorAll('.qq').forEach(d => {
      link(d.querySelector('b')); link(d.querySelector('.qe'));
      d.addEventListener('click', e => {
        const b = e.target.closest('.qo'); if (!b || d.dataset.done) return; d.dataset.done = 1; done++;
        const x = qs[+d.dataset.i], j = +b.dataset.j; if (j === x.a) right++;
        b.dataset.s = j === x.a ? 'ok' : 'no'; d.querySelectorAll('.qo')[x.a].dataset.s = 'ok'; d.querySelector('.qe').style.display = 'block';
        if (done === qs.length) P.querySelector('.score').textContent = `${right} / ${qs.length} correct` + (right === qs.length ? '  — all correct!' : '. Revisit the related steps for any questions you missed.');
      });
    });
    box.style.display = 'flex'; P.scrollTop = 0;
  }
  function index(ch) {
    const G = (window.Gloss && Gloss.entries) || [];
    const items = G.map((e, i) => ({ e, i })).filter(x => !x.e.ch || x.e.ch.includes(ch)).sort((a, b) => a.e.t.localeCompare(b.e.t, 'en'));
    P.innerHTML = `<button class="qx" aria-label="Close">×</button><h2>Glossary (${items.length} entries)</h2><div class="qsub">Entries are sorted alphabetically. Type to filter, click an entry to expand its definition, and click any blue terms in the definition to look them up too.</div><input type="search" placeholder="Search for a term…" aria-label="Search glossary terms">` +
      items.map(x => `<div class="gi" data-k="${(x.e.t + ' ' + x.e.k.join(' ')).toLowerCase()}"><b>${x.e.t}</b><div class="gd">${x.e.d}</div></div>`).join('');
    const inp = P.querySelector('input');
    inp.addEventListener('input', () => { const v = inp.value.trim().toLowerCase(); P.querySelectorAll('.gi').forEach(g => g.style.display = !v || g.dataset.k.includes(v) ? '' : 'none'); });
    P.querySelectorAll('.gi').forEach(g => g.addEventListener('click', e => { if (e.target.closest('.term')) return; if (g.hasAttribute('open')) g.removeAttribute('open'); else { g.setAttribute('open', ''); const d = g.querySelector('.gd'); if (!d.dataset.l) { d.dataset.l = 1; link(d); } } }));
    box.style.display = 'flex'; P.scrollTop = 0; setTimeout(() => inp.focus(), 50);
  }
  window.Quiz = {
    mount(ch, name) {
      const secs = document.getElementById('secs'); if (!secs || document.querySelector('.qbtns')) return;
      const w = document.createElement('div'); w.className = 'qbtns';
      w.innerHTML = (Q[ch] ? '<button type="button" data-q="1">Chapter quiz</button>' : '') + '<button type="button" data-g="1">Glossary</button>';
      secs.after(w);
      w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q) quiz(ch, name); else index(ch); });
    },
    questions: Q
  };
})();
