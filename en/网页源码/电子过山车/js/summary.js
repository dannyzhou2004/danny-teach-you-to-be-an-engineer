/* 章末总结图（R9：动画一闪而过，章末给一张静态图）：每章 4–6 个关键帧，按"问题链"用箭头串起来。
   每帧：t 标题、d 一句话（硬核）、s 一句话（软核比喻，可省）、f 关键公式（可省）、k 小图标类型。
   打开方式：每章最后一步卡片上的"看本章总结图"，或 Summary.open(章号)。 */
(function () {
  const D = {
    1: { t: 'PN Junction: Why Current Flows One Way', f: [
      { k: 'atom', t: 'Silicon crystal', d: '4 valence electrons in bonds. Pure Si conducts poorly.', s: 'Marbles are stuck in the board.' },
      { k: 'pair', t: 'Free electrons + holes', d: 'Heat frees electrons, leaving mobile holes.', s: 'A shake frees a marble and leaves a pit.', f: 'n·p = n_i²' },
      { k: 'np', t: 'N/P-type doping', d: 'P adds electrons, B adds holes. Doping sets the majority.', s: 'N gives marbles. P gives pits.' },
      { k: 'hill', t: 'PN junction + barrier', d: 'Diffusion → ion field → barrier. Drift balances diffusion.', s: 'A hill rises at the junction.', f: 'V_bi ≈ 0.7 V' },
      { k: 'fwd', t: 'Forward / reverse', d: 'Low: exponential I. High: minority carriers only.', s: 'The jack lowers or raises the hill.', f: 'I = I_S(e^{U/U_T} − 1)' }
    ] },
    2: { t: 'BJT: a small current controls a large current', f: [
      { k: 'np', t: 'Add another N', d: 'Behind the PN junction sits a collector junction — a small hill on the board', s: 'A cliff behind the marble board' },
      { k: 'thin', t: 'Make the base thin', d: 'Electrons do not have time to recombine; most fall down the collector junction', s: 'Narrow bridge: most fall off the cliff, few fall into pits' },
      { k: 'beta', t: 'I_E = I_B + I_C', d: 'falling off cliff : falling into pits = β', f: 'I_C = β·I_B' },
      { k: 'ctrl', t: 'U_BE decides how many; U_CE does not', d: 'U_BE controls I_C exponentially; once U_CE is large enough I_C hardly changes', s: 'Jack ① sets how many start; ② only sets how deep the cliff is' },
      { k: 'amp', t: 'Amplification', d: 'A tiny wobble of the base makes the collector current swing widely', s: 'Nudge jack ① a little; the lamp flashes a lot', f: 'Δi_C = β·Δi_B' }
    ] },
    3: { t: 'MOSFET: open a channel with an electric field', f: [
      { k: 'np', t: 'N–P–N blocks current', d: 'Two N regions with P in between: two junctions back to back', s: 'Two tables with a raised platform between them' },
      { k: 'gate', t: 'Gate + insulator', d: 'Apply a voltage through glass; the gate draws no current', s: 'An electromagnet pulls across a gap', f: 'I_G = 0' },
      { k: 'chan', t: 'Channel (inversion layer)', d: 'Gate voltage above threshold pulls up a layer of electrons that connects both sides', s: 'The platform is pulled down and marbles spread into a river', f: 'U_GS > U_th' },
      { k: 'pinch', t: 'Pinch-off → constant current', d: 'When U_DS is large enough, the drain end becomes a "waterfall" and current stops rising with U_DS', s: 'The river ends as a waterfall', f: 'I_D = K(U_GS − U_th)²' },
      { k: 'amp', t: 'Amplification', d: 'A small wobble of the gate voltage makes the drain current wobble', f: 'g_m = 2K(U_GS − U_th)' }
    ] },
    4: { t: 'How the common-emitter amplifier grows', f: [
      { k: 'rc', t: 'BJT + R_C + V_CC', d: 'R_C turns a current change into a voltage change', s: 'Valve + narrow pipe + water pump' },
      { k: 'q', t: 'Put the Q-point in the middle', d: 'R_B sets a suitable DC current into the base', f: 'I_B = (V_CC − 0.7)/R_B' },
      { k: 'cap', t: 'Coupling capacitors C_1, C_2', d: 'Blocks DC, passes AC: the signal gets in, and DC levels do not interfere with each other', s: 'Rubber membrane: passes the wobble, not the water' },
      { k: 'amp', t: 'Voltage gain', d: 'A tiny input comes out amplified and inverted', f: 'A_u = −β·R_L′/r_be' },
      { k: 'clip', t: 'Distortion', d: 'Q-point too low → cutoff (top clipped), too high → saturation (bottom clipped)', s: 'The water level hits the ceiling / the floor' }
    ] },
    5: { t: 'Stable Q-point: voltage-divider bias', f: [
      { k: 'q', t: 'Fixed bias fears a swapped transistor and heat', d: 'β doubles or temperature rises → I_C follows, and it may even saturate' },
      { k: 'fb', t: 'Add R_e', d: 'When I_C rises, U_E goes up, U_BE goes down, and I_C is pulled back (negative feedback)', f: 'I_C ≈ (U_B − 0.7)/R_e' },
      { k: 'div', t: 'R_b1, R_b2 pin down U_B', d: 'The divider current is much larger than the base current, so U_B hardly moves', f: 'U_B ≈ V_CC·R_b2/(R_b1 + R_b2)' },
      { k: 'cap', t: 'C_e bypasses', d: 'DC stays just as stable, while AC goes around R_e and the gain comes back', f: 'A_u ≈ −R_L′/R_e → −β·R_L′/r_be' }
    ] },
    6: { t: 'Three configurations: each has its strengths', f: [
      { k: 'amp', t: 'Common emitter', d: 'Large voltage gain, but the input resistance is not high and the output resistance is not low', f: 'A_u = −β·R_L′/r_be' },
      { k: 'buf', t: 'Common collector (emitter follower)', d: 'A_u ≈ 1, high input resistance, low output resistance: use it as a buffer', f: 'R_i ≈ (1+β)R_e′' },
      { k: 'cb', t: 'Common base', d: 'Non-inverting amplification, input resistance of only some ten ohms, good at high frequency', f: 'R_i ≈ r_be/(1+β)' },
      { k: 'tbl', t: 'How to choose', d: 'Need gain: common emitter. Driving a load or a high-resistance source: common collector. Need high frequency: common base.' }
    ] },
    7: { t: 'Multistage and differential: amplify the "difference", suppress the "common"', f: [
      { k: 'dc', t: 'Direct coupling', d: 'Capacitors block slow signals; remove them and you can amplify DC' },
      { k: 'drift', t: 'Zero drift', d: 'When temperature changes, the output drifts on its own', s: 'Nobody touches the valve, yet the water level wanders' },
      { k: 'diff', t: 'Take the difference of two identical transistors', d: 'The drift is the same on both sides and cancels when you subtract' },
      { k: 'tail', t: 'Long tail / constant-current source', d: 'The differential mode is amplified as before; the tail holds the common mode down', f: 'K_CMR = |A_d/A_c|' }
    ] },
    8: { t: 'Integrated op-amp: several stages put together into a triangle', f: [
      { k: 'mirror', t: 'Current mirror', d: 'One transistor sets the current, the other copies it', s: 'Two taps on one shared handle' },
      { k: 'act', t: 'Active load', d: 'A current source as R_c: high gain without saturation', f: 'A_u ≈ −1500' },
      { k: 'opa', t: 'Differential input + intermediate stage + output stage', d: 'Shrunk into one triangle: the op-amp', s: 'A super valve' },
      { k: 'vtc', t: 'Open loop: only ±0.1 mV of linear range', d: 'It has to be used with feedback', f: 'u_O = A_od(u_P − u_N)' }
    ] },
    9: { t: 'Frequency response: both ends fall off', f: [
      { k: 'low', t: 'Low-frequency roll-off', d: 'The reactance of the coupling / bypass capacitors grows', f: 'X_C = 1/(2πfC)' },
      { k: 'bode', t: 'Frequency-response curve', d: 'Log frequency on the horizontal axis: flat in the middle, falling at both ends', f: '−3 dB: 0.707 times' },
      { k: 'cpi', t: 'High-frequency roll-off: junction capacitance', d: 'At high frequencies C_π and C_μ short out the signal' },
      { k: 'miller', t: 'Miller effect', d: 'C_μ is multiplied by (1 + |A|) and becomes the biggest obstacle', f: 'C_M ≈ (1 + |A|)·C_μ' },
      { k: 'bw', t: 'Passband', d: 'Between f_L and f_H', f: 'BW = f_H − f_L' }
    ] },
    10: { t: 'Negative feedback: trading gain for stability', f: [
      { k: 'open', t: 'Open-loop gain is huge', d: 'Just 1 mV saturates the output into a square wave' },
      { k: 'fb', t: 'Feed back part of the output', d: 'Only the fraction F is fed back, so the closed-loop gain depends almost only on F', f: 'A_f = A/(1+AF) ≈ 1/F' },
      { k: 'good', t: 'What you get in return', d: 'A_f hardly changes when A changes; the bandwidth widens; the output resistance drops' },
      { k: 'pos', t: 'Wrong polarity = positive feedback', d: 'The output slams into one supply rail and stays stuck' },
      { k: 'osc', t: 'Too much delay = self-oscillation', d: 'The phase shift turns halfway around, so negative feedback becomes positive feedback; compensation stops the oscillation' }
    ] },
    11: { t: 'Op-amp circuits: virtual short + virtual open', f: [
      { k: 'inv', t: 'Inverting amplifier', d: 'All the input current flows through R_f', f: 'u_O = −(R_f/R_1)·u_I' },
      { k: 'vg', t: 'Virtual short, virtual open, virtual ground', d: 'With negative feedback u_P ≈ u_N, and the inputs draw no current' },
      { k: 'sum', t: 'Summing and subtracting', d: 'Several currents add at the virtual ground', f: 'u_O = −R_f(u_1/R_1 + u_2/R_2)' },
      { k: 'int', t: 'Integrator / differentiator', d: 'Swap in a capacitor: square wave → triangle wave, triangle wave → square wave', f: 'u_O = −(1/RC)∫u_I dt' }
    ] },
    12: { t: 'Active filters: keep the frequencies you want', f: [
      { k: 'noise', t: 'Signal + interference', d: 'A 3 kHz interference sits on top of a 300 Hz wanted signal' },
      { k: 'rc', t: 'RC low-pass', d: 'The capacitor shunts the fast interference to ground', f: 'f_c = 1/(2πRC)' },
      { k: 'load', t: 'Connecting a load changes everything', d: 'Passive filters do not like loads' },
      { k: 'buf', t: 'Add a follower: active', d: 'The RC stage can filter without worry, and the load can draw without worry' },
      { k: 'two', t: 'Second order is steeper; swap R and C for a high-pass', d: 'Interference drops from 32% to 11%' }
    ] },
    13: { t: 'Oscillators and comparators: positive feedback on purpose', f: [
      { k: 'cmp', t: 'Comparator', d: 'Open-loop op-amp: when the input crosses the threshold, the output flips to one side' },
      { k: 'hys', t: 'Schmitt trigger', d: 'Positive feedback sets two thresholds, so interference no longer makes the output chatter' },
      { k: 'sq', t: 'Square / triangle wave generator', d: 'A Schmitt trigger plus RC (or an integrator) keeps flipping by itself' },
      { k: 'wien', t: 'Wien bridge', d: 'At f_0 positive feedback is 1/3; a gain of 3 is just enough to start oscillation', f: 'f_0 = 1/(2πRC), A ≥ 3' },
      { k: 'amp', t: 'Amplitude stabilisation', d: 'Diodes automatically lower the gain to 3 when the amplitude grows' }
    ] },
    14: { t: 'Power amplification: muscle, and efficiency too', f: [
      { k: 'spk', t: 'The speaker wants a big current', d: 'A voltage amplifier cannot drive 8 Ω' },
      { k: 'a', t: 'Class A', d: 'Large quiescent current; hot even with no sound', f: 'η is very low' },
      { k: 'pp', t: 'Class B push-pull', d: 'Two transistors take turns; no quiescent drain', f: 'η_max = π/4 ≈ 78.5%' },
      { k: 'cross', t: 'Crossover distortion', d: 'Near the zero crossing neither transistor conducts', s: 'Both hands let go at the handover' },
      { k: 'ab', t: 'Class AB', d: 'Two diodes pre-bias them, so the handover never breaks', f: 'Quiescent current about 17 mA' }
    ] },
    15: { t: 'DC power supply: from the wall socket to steady DC', f: [
      { k: 'ac', t: 'Transformer', d: '220 V AC is stepped down to a suitable peak value' },
      { k: 'rect', t: 'Rectification', d: 'Diodes make the negative half-cycle flow the same way too', f: 'U_O(AV) ≈ 0.9·U_2 (bridge)' },
      { k: 'cap', t: 'Capacitor filter', d: 'Tops up the water between humps, so the ripple gets smaller', f: 'ripple ≈ I_O/(2fC)' },
      { k: 'zen', t: 'Zener diode', d: 'When the mains varies the output stays put; it cannot cope when the current gets large', s: 'relief valve' },
      { k: 'reg', t: 'Series regulator', d: 'Pass transistor + error amplifier, like a 7805 three-terminal regulator', f: 'U_O = U_Z(1 + R_1/R_2)' }
    ] },
    16: { t: 'MOS common-source amplifier: the gate draws no current, but it still needs biasing', f: [
      { k: 'gate', t: 'Gate tied to ground = cutoff', d: 'The gate current is zero, but U_GS must exceed U_th for a channel to exist; tied straight to ground, U_D = V_DD and there is no amplification', s: 'The electromagnet uses no water, but the pressure still has to beat the minimum pull', f: 'U_GS > U_th' },
      { k: 'div', t: 'R_g1, R_g2 divider + R_s', d: 'The divider sets U_G, and U_GS = U_G − I_D·R_s; solve the square law and reject the root with U_GS < U_th', s: 'Two thin pipes split the pressure, and the outlet pipe brakes automatically', f: 'I_D = K(U_GS − U_th)²' },
      { k: 'q', t: 'Q point in the middle of the constant-current region', d: 'I_D = 0.5 mA, U_GS = 3 V, U_D = 7 V, U_DS ≥ U_GS − U_th', f: 'U_G = V_DD·R_g2/(R_g1 + R_g2)' },
      { k: 'amp', t: 'Transconductance g_m and voltage gain', d: 'g_m = 2K(U_GS − U_th) = 1 mS; with C_s: A_u = −g_m R_d = −10, without C_s only −3.3', s: 'A little more pull, how much more flow?', f: 'A_u = −g_m R_d' },
      { k: 'buf', t: 'Large input resistance', d: 'R_i = R_g1 ∥ R_g2 = 66.7 kΩ, far larger than common emitter (about 1.3 kΩ); optional common-drain: A_u ≈ 0.67, low output resistance', f: 'R_i = R_g1 ∥ R_g2' }
    ] },
    17: { t: 'Using an op-amp in practice: right on paper, but the board needs four more details', f: [
      { k: 'amp', t: 'The standard circuit', d: 'Non-inverting amplifier with R_f = 10 kΩ and R_1 = 1 kΩ: gain 11, 0.2 V in → 2.2 V out, closed-loop bandwidth about GBW/11 = 91 kHz', s: 'The recirculation pipe sets a gain of 11', f: 'A = 1 + R_f/R_1' },
      { k: 'buf', t: 'Supply decoupling', d: '100 nH of stray inductance in the supply line; the output stage\'s 20 mA/10 ns step produces about 210 mV of spike; a 0.1 µF capacitor right at the pin gives about 22 mV, 3 cm away about 47 mV', s: 'The spare little water tank has to sit right next to the supply outlet', f: 'U = L·di/dt' },
      { k: 'gate', t: 'Input protection', d: 'R_in = 10 kΩ + two diodes: with 30 V accidentally applied, the input pin is clamped at about ±12.7 V and the current is about 1.73 mA', s: 'A current-limiting thin pipe plus check valves drain off the high water', f: 'I = (30 − 12.7)/R_in' },
      { k: 'clip', t: 'Capacitive load and R_iso', d: '100 nF cable: phase margin about 33°, overshoot about 38%; adding 47 Ω gives about 74° and 1.9% overshoot, with about 0.04% attenuation at 1 kHz', s: 'A small thin pipe at the outlet stops it from overshooting', f: 'f = 1/(2π·R_iso·C_L) ≈ 33.9 kHz' },
      { k: 'div', t: 'Single supply: biasing and rail-to-rail', d: 'A 2.5 V bias lets the output swing from 0.3 to 4.7 V; an ordinary op-amp only manages 1.5 to 3.5 V (about 70% clipped at 0.2 V input), rail-to-rail 0.05 to 4.95 V', s: 'Pad the water to half height; how far the outlet can swing depends on the valve', f: '2.5 V ± 2.2 V' }
    ] },
    18: { t: 'Debugging and measurement: the act of measuring changes the circuit', f: [
      { k: 'div', t: 'Multimeters have input resistance too', d: '10 V across a 1 MΩ/1 MΩ divider should give 5.00 V; a 10 MΩ meter reads 4.76 V (−4.8%); with a 100 kΩ divider the difference is only 0.5%', s: 'The meter\'s thin measuring tube drinks a little water', f: 'U = 10 × (R_2∥R_m)/(R_1 + R_2∥R_m)' },
      { k: 'buf', t: 'Probes: ×1 and ×10', d: 'Signal source resistance 10 kΩ: ×1 (120 pF) rise time about 2.64 µs, ×10 (15 pF) about 0.33 µs; the 1 MHz fundamental only passes 0.13 and 0.73', s: 'A probe is a little water basin; it takes time to fill', f: 't_r = 2.2·R_s·C' },
      { k: 'clip', t: 'Probe compensation', d: 'Only with C_1 = R_2C_2/R_1 = 15 pF is the square wave flat; 12 pF gives only 82%, 18 pF shoots up to 118%', s: 'Twist the little basin until both sides have the same ratio', f: 'R_1C_1 = R_2C_2' },
      { k: 'gate', t: 'Ground clip and bandwidth', d: 'A 100 nH long ground clip rings at about 130 MHz, about 36% overshoot (a 10 nH spring pin does not ring); a 100 MHz oscilloscope shows a 5 ns edge as about 6.1 ns', s: 'A long return pipe has a lot of inertia; the recorder has a reaction speed too', f: 't_r = 0.35/BW' },
      { k: 'amp', t: 'Coupling, triggering and stage-by-stage troubleshooting', d: 'AC coupling puts 50 mV of ripple at 5 divisions on 10 mV/div; set the trigger level inside the signal to keep the picture steady; for a fault, check V_CC first, then U_B ≈ 2.28 V and U_C ≈ 7.32 V, then the signal (gain −159, with C_e open −2.9)', s: 'Follow the water flow and check stage by stage', f: 'supply → Q-point → signal' }
    ] },
    19: { t: 'The signal-conditioning chain and ADC: sensor → amplifier → filter → ADC', f: [
      { k: 'amp', t: 'Amplify to just fill the range', d: 'Weighing bridge full scale 10 mV; without amplification it fills only 0.3% of the 3.3 V range (code 12, about 400 g per code); with an instrumentation amplifier G = 330 (R_G = 152 Ω) it becomes 3.3 V, code 4095, about 1.2 g per code', s: 'The little piston pushes the water level too low; amplify it first to fill the measuring stick', f: 'G = 1 + 50 kΩ/R_G' },
      { k: 'div', t: 'Resolution and LSB', d: '12 bits: 1 LSB = 3.3 V/4096 = 0.806 mV, or 2.44 µV at the sensor; 8 / 10 / 16 bits give 39.1 / 9.77 / 0.153 µV; more bits does not mean more accurate', s: 'How many divisions the measuring stick is cut into', f: '1 LSB = V_ref/2^N' },
      { k: 'buf', t: 'Filtering out 50 Hz', d: '5 mV of 50 Hz interference: a first-order RC (10 Hz) leaves only 0.196 (0.98 mV, about 400 codes), not enough; a second-order filter gives 0.040 (about 82 codes) plus digital averaging; settles in about 0.13 s', s: 'A thin tube plus a rubber membrane; one stage is not enough, two stages plus averaging', f: '|A| = 1/√(1 + (f/f₀)²)' },
      { k: 'clip', t: 'Sampling and aliasing', d: 'Sampling at 1 kHz folds 900 Hz down to 100 Hz; a 10 Hz anti-aliasing low-pass: first order 55.6 µV ≈ 23 LSB, second order 0.62 µV ≈ 0.25 LSB; it has to filter before sampling', s: 'Take pictures too slowly and the fast ones come out as fake slow ones', f: '|f − k·f_s|' },
      { k: 'gate', t: 'Reference and 4–20 mA', d: 'Reference drifts 0.1%: full-scale code 4091.9, about 4.1 LSB low (ratiometric measurement cancels it); in a current loop the current is the same along the wire, 1–5 V across 250 Ω, 0 mA = broken wire', s: 'The scale plate stretches and shrinks; however long the pipe, the flow stays the same', f: 'code = V_in/V_ref × 2^N' }
    ] }
  };
  /* 小图标：几笔线条示意（不追求像，只做视觉锚点） */
  const ICON = {
    atom: '<circle cx="0" cy="0" r="10" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="0" cy="0" r="3"/>',
    pair: '<circle cx="-8" cy="0" r="6" fill="#1f5fe0"/><circle cx="8" cy="0" r="6" fill="none" stroke="#c2410c" stroke-width="2.5"/>',
    np: '<rect x="-20" y="-10" width="20" height="20" fill="#e9d5ff"/><rect x="0" y="-10" width="20" height="20" fill="#fed7aa"/>',
    hill: '<path d="M-22 6 L-6 6 Q0 -12 6 -12 L22 -12" fill="none" stroke="currentColor" stroke-width="2.5"/>',
    fwd: '<path d="M-14 -10 L6 0 L-14 10 Z"/><path d="M8 -10 V10" stroke="currentColor" stroke-width="3"/>',
    amp: '<path d="M-22 0 Q-16 -6 -10 0 T2 0" fill="none" stroke="#1f5fe0" stroke-width="2"/><path d="M4 0 Q10 -14 16 0 T28 0" fill="none" stroke="#c2410c" stroke-width="2.5"/>',
    clip: '<path d="M-20 4 Q-12 -14 -4 -10 L4 -10 Q12 -14 20 4" fill="none" stroke="#c2410c" stroke-width="2.5"/>'
  };
  const ic = k => ICON[k] || '';   // 没有专门图标的帧就不画，免得出现没意义的空圈
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const sup = s => esc(s).replace(/\^\{([^}]*)\}/g, '<tspan baseline-shift="super" font-size="10">$1</tspan>');
  /* Wrap summary text. CJK: ~n chars per line; Latin: word-wrap at ~26 chars. */
  const wrapT = (s, n) => {
    const str = String(s);
    if (/\s/.test(str) && !/[\u4e00-\u9fff]/.test(str)) {
      const out = []; let cur = '';
      for (const w of str.split(/\s+/)) { if (!w) continue; if (!cur) cur = w; else if ((cur + ' ' + w).length > 26) { out.push(cur); cur = w; } else cur += ' ' + w; }
      if (cur) out.push(cur); return out;
    }
    const out = []; let cur = ''; for (const ch of str) { cur += ch; if (cur.length >= n && /[，、；：。 ）)]/.test(ch)) { out.push(cur); cur = ''; } else if (cur.length >= n + 4) { out.push(cur); cur = ''; } } if (cur) out.push(cur); return out;
  };
  const wrapBy = (s, max) => { const str = String(s); const out = []; let cur = ''; for (const w of str.split(/\s+/)) { if (!w) continue; if (!cur) { } else if ((cur + ' ' + w).length <= max) { cur += ' ' + w; continue; } else { out.push(cur); cur = ''; } if (w.length > max) { const parts = Math.ceil(w.length / (max - 1)); let at = 0; for (let k = 0; k < parts; k++) { const sz = Math.ceil((w.length - at) / (parts - k)); const chunk = w.slice(at, at + sz); at += sz; if (k < parts - 1) out.push(chunk + '-'); else cur = chunk; } } else cur = w; } if (cur) out.push(cur); return out.length ? out : ['']; };
  function svg(ch, soft) {
    const c = D[ch]; if (!c) return '';
    const W = 220, gx = 46, gy = 40;
    const lines = c.f.map(fr => wrapT(soft && fr.s ? fr.s : fr.d, 14));
    const titleLines = c.f.map(fr => wrapBy(fr.t, Math.max(8, Math.floor((W - 42 - 66) / 8.4))));
    const maxL = Math.max(...lines.map(l => l.length));
    const maxTL = Math.max(...titleLines.map(l => l.length));
    const n = c.f.length, cols = n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), H = (soft ? 130 : 170) + Math.max(0, maxL - 4) * 20 + Math.max(0, maxTL - 1) * 19;
    const w = cols * W + (cols - 1) * gx + 20;
    const chLines = wrapBy(c.t, Math.max(12, Math.floor((w - 24) / 11.2)));
    const topExtra = (chLines.length - 1) * 26;
    const h = rows * H + (rows - 1) * gy + 60 + topExtra;
    let g = chLines.map((ln, j) => `<text x="${w / 2}" y="${30 + j * 26}" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${esc(ln)}</text>`).join('');
    const pos = i => { const r = Math.floor(i / cols), cc = r % 2 ? cols - 1 - (i % cols) : i % cols; return [10 + cc * (W + gx), 50 + topExtra + r * (H + gy)]; };   // 蛇形排列：第二行从右往左，箭头不交叉
    c.f.forEach((fr, i) => {
      const [x, y] = pos(i);
      g += `<g transform="translate(${x},${y})"><rect width="${W}" height="${H}" rx="12" fill="var(--sumbg,#fffdf8)" stroke="currentColor" stroke-opacity=".25"/>`;
      g += `<circle cx="22" cy="22" r="13" fill="#1f5fe0"/><text x="22" y="27" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${i + 1}</text>`;
      g += `<g transform="translate(${W - 34},24)" fill="currentColor" color="currentColor">${ic(fr.k)}</g>`;
      titleLines[i].forEach((ln, j) => { g += `<text x="42" y="${28 + j * 18}" font-size="15" font-weight="800" fill="currentColor">${esc(ln)}</text>`; });
      lines[i].forEach((ln, j) => { g += `<text x="14" y="${58 + (titleLines[i].length - 1) * 18 + j * 20}" font-size="13.5" fill="currentColor" fill-opacity=".85">${esc(ln)}</text>`; });
      if (fr.f && !soft) { const fsz = fr.f.length > 30 ? 10.5 : fr.f.length > 24 ? 12 : 13.5; g += `<rect x="10" y="${H - 38}" width="${W - 20}" height="28" rx="6" fill="#1f5fe0" fill-opacity=".09"/><text x="${W / 2}" y="${H - 19}" text-anchor="middle" font-size="${fsz}" font-weight="700" fill="#1f5fe0">${sup(fr.f)}</text>`; }
      g += '</g>';
      if (i < n - 1) { const [x2, y2] = pos(i + 1); let a, b;
        if (y2 === y) { const dir = x2 > x ? 1 : -1; a = [dir > 0 ? x + W + 4 : x - 4, y + H / 2]; b = [dir > 0 ? x2 - 6 : x2 + W + 6, y2 + H / 2]; }
        else { a = [x + W / 2, y + H + 4]; b = [x2 + W / 2, y2 - 6]; }
        g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#c2410c" stroke-width="3" marker-end="url(#sumArr)"/>`; }
    });
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${esc(c.t)}: Chapter summary"><defs><marker id="sumArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#c2410c"/></marker></defs>${g}</svg>`;
  }
  /* 软核比喻对照表（数据在 analogy.js）：每个比喻对应真实里的什么、在哪类问题上会推错 */
  function analogy(ch, soft) {
    const a = window.Analogy && Analogy[ch]; if (!a) return '';
    return '<details class="sumana"' + (soft ? ' open' : '') + '><summary>soft-core analogies and where they break down</summary><p class="sab">' + esc(a.base) + '</p>' +
      '<table><tr><th>In the analogy</th><th>In the real circuit</th><th>Where it breaks down</th></tr>' + a.rows.map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>').join('') + '</table>' +
      (a.second ? '<p class="sab"><b>Another analogy</b></p><table><tr><th>Analogy</th><th>What it explains</th><th>Where it breaks down</th></tr>' + a.second.map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>').join('') + '</table>' : '') + '</details>';
  }
  function open(ch, soft) {
    let box = document.getElementById('sumBox');
    if (!box) { box = document.createElement('div'); box.id = 'sumBox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Chapter summary'); document.body.appendChild(box);
      box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-x]')) box.hidden = true; });
      addEventListener('keydown', e => { if (e.key === 'Escape') box.hidden = true; }); }
    box.innerHTML = `<div class="sumin"><button type="button" class="sumx" data-x aria-label="Close">×</button><div class="sumk">Chapter ${ch} summary${soft ? ' (soft-core)' : ''} · Read from 1 to ${D[ch] ? D[ch].f.length : ''}. Each panel answers the question left by the previous one.</div>${svg(ch, soft)}${analogy(ch, soft)}<p class="sumt">Close the diagram and try explaining it from the first panel to the last. Why do we need each step, and what does it solve? If you get stuck, go back to that step.</p></div>`;
    box.hidden = false;
  }
  window.Summary = { open, svg, has: ch => !!D[ch] };
})();
