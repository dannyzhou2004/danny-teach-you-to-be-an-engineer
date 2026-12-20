/* 第 6 章：三种基本组态。同一只分压偏置的三极管，换"哪个极进、哪个极出"。 */
(function () {
  window.StoryCFG = function (W, ctx) {
    const L = CircuitLayouts.cfg, P = L.P, net = W.net;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    W.fmtI = I => { const a = Math.abs(I); return a >= 1e-3 ? (I * 1e3).toFixed(2) + ' mA' : a >= 1e-6 ? (I * 1e6).toFixed(1) + ' µA' : '0'; };
    const fr = r => r >= 1e3 ? (r / 1e3).toFixed(r >= 1e4 ? 0 : 1) + ' kΩ' : r.toFixed(0) + ' Ω';
    const cams = { board: { target: [-2.4, 1.0, 0.8], r: 25, th: 0, ph: 0.6 }, scope: { target: [-1.6, 4.6, -0.8], r: 30, th: 0, ph: 0.3 } };
    const DEF = { cfg: 'ce', RB1: 30e3, RB2: 10e3, Rs: 50, RL: 3e3, A: 0.01, bf: 100, isNew: null };
    let key = '';
    function sync(force) { const k = [P.cfg, P.RB1, P.RB2, P.Rs, P.RL, P.bf].join(); if (k === key && !force) return; key = k; net.by.RB1.R = P.RB1; net.by.RB2.R = P.RB2; L.apply(net); W.ts = 0, net.op(0); W.qe = net.v('e'); W.scope = []; W.scopeDirty = true; }
    function setup(o) { Object.assign(P, DEF, o.P || {}); W.defaults(); Object.assign(W.V, o.view || {}); net.Tc = 27; W.restart(); key = ''; sync(true); W.info = ''; W.timeScale = 1; }
    /* 从示波器数据里量：u_i/u_s、带符号的 A_u */
    function meas() {
      const S = W.recent(1.6); if (!S) return null;
      let a = 1e9, b = -1e9, c = 1e9, d = -1e9, corr = 0; S.forEach(s => { a = Math.min(a, s[1]); b = Math.max(b, s[1]); c = Math.min(c, s[2]); d = Math.max(d, s[2]); corr += s[1] * s[2]; });
      const ui = (b - a) / 2, uo = (d - c) / 2; return { ui, uo, au: Math.sign(corr) * uo / Math.max(1e-9, ui), share: ui / P.A, aus: Math.sign(corr) * uo / P.A };
    }
    const mtxt = () => { const m = meas(); return m ? `u_i / u_s = <b>${(m.share * 100).toFixed(0)}%</b> (how much of the signal gets in) · A_u = u_o/u_i ≈ <b>${m.au.toFixed(m.au > -2 && m.au < 2 ? 2 : 0)}</b> · from the source, u_o/u_s ≈ <b>${m.aus.toFixed(Math.abs(m.aus) < 2 ? 2 : 0)}</b>` : 'Measuring…'; };
    const LBL = () => W.labelIds();
    const S = [];

    S.push({
      sec: 'A Limits of Common Emitter', title: 'Back to common emitter: which terminal is the "common" one?', cam: cams.scope,
      why: ['Last chapter: the circuit worked, but a transistor has three terminals and we only ever used one hookup — base in, collector out.', '"Configuration" asks which terminal is AC-grounded. Get common emitter straight first, and swapping the others will be easy.', 'Everyday: when reading the schematic of a radio or an audio amp front end, you first tell each transistor\'s configuration | In the factory: reading the front-end amplifier of a sensor transmitter, you do the same'],
      whyS: ['Last chapter: the water circuit was stable, but the valve has three ports and we only used one hookup.', 'See which port goes to the pool and is shared by both sides, and you know which hookup it is.', 'Everyday: looking at a radio\'s water diagram, first find which port goes back to the pool | In the factory: reading a sensor transmitter\'s schematic, you also tell each valve\'s hookup first'],
      noteS: 'The outlet going to the pool is only for the wiggle; in normal operation the outlet\'s water level is not 0.',
      q: 'Last chapter\'s amplifier is called "common emitter" — what exactly is "common"?',
      body: 'This is the voltage-divider bias circuit from last chapter (with C_e). Follow the signal path: it goes in at the <b>base</b> and comes out at the <b>collector</b>; the <b>emitter</b> is tied to signal ground through C_e — it is neither input nor output, it is the terminal <b>shared</b> by the input and output loops, hence <b>common emitter</b>.<br>The rule for telling configurations apart: <b>whichever terminal is AC-grounded and is neither in nor out is the "common" one</b>. Right now A_u ≈ −100: large and inverting.',
      bodyS: 'This is the same water circuit as last chapter (voltage-divider bias, with bypass membrane C_e). Follow the wiggle through it:<br>the small piston pushes in at the valve\'s <b>control port</b> (base), and the amplified wiggle is taken from the <b>inlet</b> (collector). The outlet (emitter) goes to the pool through the bypass membrane.<br>The outlet is neither in nor out; it is the end <b>shared</b> by both sides, hence "common emitter". Rule: <b>whichever port is tied to the pool for the wiggle is the "common" one</b>.<br>Check the level recorder: the output wiggle is about 100 times the input, in the opposite direction.',
      mis: '"Common emitter just means the emitter is grounded" — look at the AC path: the emitter is AC-grounded through C_e and belongs to both the input and output loops; that is what makes it common emitter.',
      note: 'In the AC path, capacitors and DC supplies are both treated as short circuits (AC ground).',
      one: 'Common emitter: base in, collector out, emitter at AC ground; A_u large and inverting.', oneS: 'Control port in, collector out, outlet to the pool.',
      next: 'Where does common emitter fall short?',
      labels: LBL(), enter() { setup({ view: { scope: 1 } }); }, tick() { W.info = mtxt(); }
    });
    S.push({
      sec: 'A Limits of Common Emitter', title: 'Weakness 1: when the source has no "strength", the signal cannot get in', cam: cams.scope,
      why: ['Last step: common emitter has huge gain, but we always tested it with a source of tiny internal resistance.', 'Input resistance tells us how much of the source voltage actually makes it into the circuit.', 'Everyday: in a microphone preamp, check the input resistance first | In the factory: in the signal-conditioning front end of a piezoelectric sensor or a pH electrode, check the input resistance first'],
      whyS: ['Last step: we always pushed with a very "strong" piston.', 'See how "easy to push" the control port is, and you know how much of the wiggle coming through a narrow tube gets in.', 'Everyday: a microphone signal is tiny and "weak", hard for a preamp to push | In the factory: the signal-conditioning front end of a piezoelectric sensor is also hard to push'],
      note: 'Treat the amplifier\'s input as a resistor R_i; this holds only at midband and for small signals. Treat the source as an ideal voltage source in series with an internal resistance.',
      q: 'Where does common emitter fall short?',
      body: 'Many sensors (piezoelectric discs, pH electrodes) have a very <b>large internal resistance</b>, like a "weak" source. Replace the source resistance with <b>20 kΩ</b>: looking in from the source, the whole amplifier acts like one resistor, called the <b>input resistance</b>; for common emitter it is only about <b>1.3 kΩ</b> (R_i = R_b1 ∥ R_b2 ∥ r_be). The source resistance and it sit in series and <b>divide the voltage</b>: 20 kΩ and 1.3 kΩ in series, and the 1.3 kΩ gets only 1.3 / 21.3 — <b>only about 6% reaches the base</b>. A_u is still −100, but measured from the source only −6 is left.',
      bodyS: 'The small piston now pushes water through a <b>very narrow tube</b> (20 kΩ internal resistance). Many sensors are "weak" like that.<br>Looking from the piston, the whole water circuit looks like one narrow tube, called the <b>input resistance</b>. The control port of common emitter is very "easy to push": only about 1.3 kΩ.<br>The two narrow tubes in series share the pressure; the 20 kΩ one takes most of it, and only about <b>6%</b> reaches the control port.<br>The valve itself still amplifies about 100 times, but from the piston only about 6 times is left.',
      mis: '"Gain depends only on the circuit itself" — with a large source resistance, most of the signal voltage drops across the source resistance and only a small part actually enters the circuit.',
      one: 'Small input resistance: a "weak" source cannot drive it.', oneS: 'The control port is too easy to push, so the wiggle from the narrow tube is lost on the way.',
      next: 'One more weakness: what about a heavy load?',
      hard: 'u_i/u_s = R_i/(R_s + R_i). For common emitter, R_i ≈ R_b1 ∥ R_b2 ∥ r_be.<br>Where it comes from: the source resistance and the input resistance divide the voltage in series; only the share across R_i enters the circuit. Looking in at the base there are three paths to ground (the two bias resistors and r_be, since C_e makes the emitter AC ground), so the three are in parallel.',
      labels: LBL(), enter() { setup({ view: { scope: 1 } }); this.done = false; },
      tick(t) { if (t > 2 && !this.done) { this.done = true; P.Rs = 20e3; sync(); } W.info = `Source resistance R_s = <b>${fr(P.Rs)}</b><br>` + mtxt(); }
    });
    S.push({
      sec: 'A Limits of Common Emitter', title: 'Weakness 2: with a heavy load, the output collapses', cam: cams.scope,
      why: ['Last step: the input side hates a "weak" source; what about the output side?', 'Output resistance tells us how much the output voltage is dragged down once a load is connected.', 'Everyday: headphones and small speakers have tiny resistance; hang one straight on a common-emitter output and it cannot drive it | In the factory: when an ADC follows an amplifier, too large an output resistance drags the signal down'],
      whyS: ['Last step: the inlet hates a narrow-tube push; what about the outlet?', 'See how much "follow-through" the outlet has, and you know how far the output drops when a fat drain tube is attached.', 'Everyday: a headphone jack must drive headphones directly, so its outlet needs follow-through | In the factory: when a data-acquisition card follows an amplifier, its outlet needs follow-through too'],
      note: 'Looking back from the load, the amplifier is equivalent to "a voltage source in series with an output resistance R_o"; holds for small signals only.',
      q: 'One more weakness: what about a heavy load?',
      body: 'Replace the load with <b>100 Ω</b> (a small speaker, say). Looking back from the load, the amplifier is like "a voltage source in series with a resistor", called the <b>output resistance</b>. Behind the output of common emitter is R_C, so R_o ≈ 3 kΩ. It divides the voltage with the load: 3 kΩ is 30 times the load, so almost all of the output voltage "drops" across itself and the load gets only a small share: A_u falls from −100 to <b>−6</b>.',
      bodyS: 'The downstream is now a <b>very fat drain tube</b> (load 100 Ω, a small speaker say).<br>Looking back from downstream, the water circuit is like "a pump in series with a narrow tube"; this narrow tube is the <b>output resistance</b>. Behind the output of common emitter is the narrow tube R_C, about 3 kΩ.<br>It is 30 times larger than the drain tube, so the wiggle drops almost entirely across itself and the drain tube gets only a small share.<br>Gain falls from about 100 to about <b>6</b>.',
      mis: '"Output voltage does not depend on the load" — the output resistance of common emitter is roughly R_C; the heavier the load (the smaller its resistance), the lower the output is dragged.',
      one: 'Large output resistance: a heavy load drags the output down.', oneS: 'The downstream drains too fast, so the output cannot swing.',
      next: 'Can we change the hookup to cure both problems at once?',
      hard: 'A_u = −β(R_C ∥ R_L)/r_be; R_o ≈ R_C.<br>Where it comes from: at the collector, the signal sees a controlled current source β·i_b (its own resistance is huge); looking back from the output only R_C remains. That current flows through both R_C and R_L, so the factor is their parallel combination.',
      labels: LBL(), enter() { setup({ view: { scope: 1 } }); this.done = false; },
      tick(t) { if (t > 2 && !this.done) { this.done = true; P.RL = 100; sync(); } W.info = `Load R_L = <b>${fr(P.RL)}</b><br>` + mtxt(); }
    });

    S.push({
      sec: 'B Common Collector', title: 'Common collector: take the output from the emitter — the emitter follower', g: { q: 'Take the output from the emitter. Roughly what is the voltage gain?', o: ['Slightly less than 1, and in phase', 'About the same as common emitter, tens to hundreds', 'About −1: inverting'], a: 0, why: 'The emitter is always about 0.7 V below the base; as much as the base moves, so does the emitter — gain slightly less than 1, in phase, hence "follower". Its strength is not voltage gain but large input resistance and small output resistance.' }, cam: cams.scope,
      why: ['Last step: common emitter has small input resistance and large output resistance; weak sources and heavy loads both fail.', 'Common collector (emitter follower) takes the output from the emitter: no voltage gain, but large input resistance and small output resistance.', 'Everyday: the output stage of a headphone amplifier is often an emitter follower | In the factory: a buffer stage after a sensor, a voltage follower buffering an ADC'],
      whyS: ['Last step: the inlet of common emitter is too easy to push and the outlet lacks follow-through.', 'Take the output from the valve outlet instead: the level follows the control port, no amplification, but both ends are easy to handle.', 'Everyday: in the output stage of a headphone amplifier, the level does not rise but the water supply is strong | In the factory: add a buffer stage after a sensor, before an ADC, so the signal is not attenuated'],
      noteS: 'The outlet is about 0.7 V below the control port — not soldered; it shifts a little with current, so the follower gain is slightly less than 1.',
      q: 'Can we change the hookup to cure both problems at once?',
      body: 'Two changes: ① remove R_C and <b>connect the collector straight to V_CC</b> (for signals, V_CC is ground, so the collector is AC-grounded — hence <b>common collector</b>); ② take the output from the <b>emitter</b> through C_2.<br>Now emitter voltage = base voltage − 0.7 V: as much as the base moves, the emitter follows: <b>A_u ≈ 0.98, in phase</b>. So it is also called an <b>emitter follower</b>. No voltage gain — what use is it then?',
      bodyS: 'Two changes.<br>① Remove the narrow tube R_C and connect the valve inlet (collector) straight to the <b>big pump</b>. The big pump\'s level is fixed; for the wiggle it is just like the pool, so this port is now "common", hence <b>common collector</b>.<br>② Take the output from the valve <b>outlet</b> (emitter) instead. The outlet level is always a bit below the control port (about 0.7 V): as much as the control port wiggles, the outlet wiggles too.<br>Gain is about 0.98, in phase, hence also called an <b>emitter follower</b>. The wiggle is no bigger — what use is it?',
      mis: '"A stage with gain less than 1 is useless" — common collector does not amplify voltage, but it amplifies current and isolates the stages around it; it is an important <b>buffer stage</b>.',
      note: '"Gain about 1" is in fact slightly less than 1 (about 0.98 here), because there is still a small AC voltage drop across the emitter junction.',
      one: 'Common collector (emitter follower): base in, emitter out, A_u ≈ 1, in phase.', oneS: 'The outlet level follows the control port.',
      next: 'No voltage gain — so what is it good for?',
      labels: LBL(), enter() { setup({ view: { scope: 1 } }); this.done = false; },
      tick(t) { if (t > 2 && !this.done) { this.done = true; P.cfg = 'cc'; P.isNew = 'C2E'; sync(); } W.info = (this.done ? 'Switched to common collector · ' : 'Common emitter · ') + mtxt(); }
    });
    S.push({
      sec: 'B Common Collector', title: 'The strength of common collector: it can drive heavy loads', cam: cams.scope,
      note: 'The output resistance is a small-signal estimate (about 15 Ω here); for large signals the current a transistor can deliver is limited, and this estimate no longer holds.',
      q: 'No voltage gain — so what is it good for?',
      body: 'Same <b>100 Ω</b> heavy load: common emitter drops to −6, while <b>common collector still gives 0.87</b>, almost unaffected. Why: looking back into the emitter, the transistor <b>divides by (1+β)</b> the resistance on the base side — its output resistance is only a dozen or so ohms. Why divide? The emitter current is (1+β) times the base current. The voltage drop across the base-side resistance is caused by the tiny base current; seen from the emitter side with a (1+β) times larger current, the same drop corresponds to a resistance of only 1/(1+β).<br>So common collector often sits in the <b>last stage</b>, responsible for "driving the load"; the output stage of a power amplifier later on is essentially two emitter followers.',
      bodyS: 'Same <b>very fat drain tube</b> (100 Ω).<br>With common emitter, the wiggle first squeezes through the narrow tube R_C and is drained away by the fat tube (gain falls to about −6).<br>With common collector, the output is taken straight from the valve outlet; behind it the big pump supplies water through the valve, as much as is needed, and the output follows as before (about 0.87).<br>So common collector often sits in the <b>last stage</b>, dedicated to driving loads.',
      mis: '"An emitter follower can drive any load" — no. Its output resistance is small, but its current is limited by the transistor and the supply.',
      one: 'Common collector has very small output resistance and can drive heavy loads.', oneS: 'The valve props up the outlet, so it swings even with a fat downstream tube.',
      next: 'And the other weakness (a weak signal source)?',
      hard: 'R_o = R_e ∥ [(r_be + R_s′)/(1+β)], about 15 Ω here.<br>Where it comes from: the base-side resistance (r_be plus R_s′, the parallel combination of the source resistance and the bias resistors) carries the base current; referred to the emitter side it is divided by (1+β). It and R_e are the two paths from emitter to ground, so they are in parallel.',
      labels: LBL(), enter() { setup({ P: { RL: 100 }, view: { scope: 1 } }); this.done = false; this.rows = {}; },
      tick(t) { const m = meas(); if (m && t > 2 && !this.done) { this.rows.ce = m.au; this.done = true; P.cfg = 'cc'; sync(); } if (this.done && m && t > 5) this.rows.cc = m.au; W.info = `Load 100 Ω · common emitter A_u ≈ <b>${this.rows.ce ? this.rows.ce.toFixed(1) : '…'}</b> · common collector A_u ≈ <b>${this.rows.cc ? this.rows.cc.toFixed(2) : '…'}</b>`; }
    });
    S.push({
      sec: 'B Common Collector', title: 'The strength of common collector: it does not strain the signal source', cam: cams.scope,
      note: 'The input resistance is a small-signal estimate; after the bias resistors are increased 10×, the base current affects the divider more and U_B is a little lower — not worked out in detail here.',
      q: 'And the other weakness (a weak signal source)?',
      body: 'Source resistance 20 kΩ. Looking in at the base, the resistance at the emitter is <b>multiplied by (1+β)</b> (the reverse of last step: the emitter resistor carries (1+β) times the current, so seen from the tiny base current it looks like a (1+β) times larger resistor): the transistor\'s own input resistance is about <b>150 kΩ</b>. But it is in parallel with the bias resistors R_b1 ∥ R_b2 (7.5 kΩ), dragged down by them — at first only 26% gets in.<br>So common collector usually makes the bias resistors large too: after a few seconds both R_b1 and R_b2 are increased 10× (300 kΩ / 100 kΩ), and <b>the signal getting in rises above 60%</b>. Doing the same with common emitter does not help — its r_be is only 2 kΩ. Common collector often sits in the <b>first stage</b>, dedicated to "weak" signal sources.',
      bodyS: 'The piston still pushes water through a very narrow tube (20 kΩ).<br>This time, looking in at the control port, the valve is "hard to push": about 150 kΩ, much larger than in common emitter.<br>But the two bias narrow tubes next to it (R_b1, R_b2) are also tied to the control port and leak away a lot of the wiggle; at first only about 26% gets in.<br>After a few seconds they are replaced by ones 10 times narrower, and the wiggle getting in rises <b>above 60%</b>. So common collector often sits in the <b>first stage</b>, dedicated to "weak" signal sources.',
      misS: '"Input resistance depends only on the bias resistors" — the valve itself is also hard to push, but the bias narrow tubes sit in parallel with it, and if they are too small they drag it down too.',
      mis: '"Input resistance depends only on the bias resistors" — looking in at the base of a common-collector stage there is also (1+β)R_e′, which is large; but the bias resistors are in parallel with it, and if they are too small they drag it down too.',
      one: 'Common collector has large input resistance, good for high-resistance sources (make the bias resistors large too).', oneS: 'The valve is hard to push, so the wiggle from the narrow tube still gets through.',
      next: 'A third hookup: what if we ground the base?',
      hard: 'R_i = R_b ∥ [r_be + (1+β)(R_e ∥ R_L)].<br>Where it comes from: base current i_b flows through r_be and emitter current (1+β)i_b flows through R_e ∥ R_L, so looking into the base of the transistor gives r_be + (1+β)(R_e ∥ R_L); the bias resistors R_b (= R_b1 ∥ R_b2) are another path to ground, in parallel with that.',
      labels: LBL(), enter() { setup({ P: { cfg: 'cc', Rs: 20e3 }, view: { scope: 1 } }); this.done = false; },
      tick(t) { if (t > 3.5 && !this.done) { this.done = true; P.RB1 = 300e3; P.RB2 = 100e3; P.isNew = 'RB2'; sync(); } W.info = `R_s = 20 kΩ · R_b1 / R_b2 = <b>${fr(P.RB1)} / ${fr(P.RB2)}</b><br>` + mtxt(); }
    });

    S.push({
      sec: 'C Common Base', title: 'Common base: base at AC ground, signal enters at the emitter', cam: cams.scope,
      why: ['Last step: both base-input hookups (common emitter, common collector) have been tried.', 'Common base grounds the base for signals and feeds the signal into the emitter: large gain, in phase, best high-frequency performance.', 'Everyday: in the high-frequency part of a radio, common base or a cascode is often used | In the factory: high-frequency input stages of measuring instruments such as oscilloscopes must mind bandwidth'],
      whyS: ['Last step: both control-port-input hookups have been tried.', 'Tie the control port to the pool for the wiggle and push the piston at the outlet instead: the wiggle is amplified without inversion.', 'Everyday: the stages in a radio that handle "very fast wiggles" often use this hookup | In the factory: the high-frequency input stage of instruments such as oscilloscopes also handles very fast wiggles'],
      noteS: 'Tying the control port to the pool only stops it from moving; its normal water level is still as high as before.',
      q: 'A third hookup: what if we ground the base?',
      body: 'Changes: ① the base is AC-grounded through a large capacitor <b>C_b</b> (DC bias as before); ② the signal is fed in at the <b>emitter</b> through C_1; ③ the output is still taken from the collector. The base is at AC ground, hence <b>common base</b>.<br>Push the emitter voltage down → U_BE increases → I_C increases → the collector drops: the direction is <b>the same</b> as the input. <b>A_u ≈ +100</b>: as large as common emitter, but <b>in phase</b>.',
      bodyS: 'Three changes.<br>① The control port (base) is connected to the pool through a <b>large rubber membrane C_b</b>: its normal level does not change, but for wiggles it is pinned down.<br>② The small piston now pushes in at the valve <b>outlet</b> (emitter). ③ The output is still taken from the collector. The control port is tied to the pool for the wiggle, hence <b>common base</b>.<br>The piston pulls the outlet down, the valve opens wider, and the collector level drops with it: output and input move in the <b>same direction</b>. About 100 times amplification, much like common emitter, only without inversion.',
      mis: '"A common-base circuit cannot amplify" — its voltage gain is about the same as common emitter, it is just in phase and has very small input resistance; it is often used in high-frequency circuits.',
      note: 'The base is AC-grounded through a large capacitor, drawn simply as grounded here; DC bias is the same as in common emitter.',
      one: 'Common base: emitter in, collector out, A_u large and in phase.', oneS: 'Push in at the outlet, and the collector swings big in the same direction.',
      next: 'So what is wrong with it, and where is it used?',
      labels: LBL(), enter() { setup({ view: { scope: 1 } }); this.done = false; },
      tick(t) { if (t > 2 && !this.done) { this.done = true; P.cfg = 'cb'; P.isNew = 'CB'; sync(); } W.info = (this.done ? 'Common base · ' : 'Common emitter · ') + mtxt(); }
    });
    S.push({
      sec: 'C Common Base', title: 'The character of common base: very small input resistance, best at high frequency', cam: cams.scope,
      note: '"Best at high frequency" is just a conclusion for now: the simulation in this chapter does not include junction capacitances yet; chapter 9 adds them.',
      q: 'So what is wrong with it, and where is it used?',
      body: 'Look at u_i/u_s: even with a source resistance of only 50 Ω, only <b>about 22%</b> gets in. Because looking in at the emitter, r_be on the base side is <b>divided by (1+β)</b>: common base has an input resistance of only <b>a dozen or so ohms</b>.<br>So it does not suit ordinary voltage sources, but it suits <b>current</b> signals very well (a photodiode, say): the current is "carried" from emitter to collector almost unchanged (current gain α ≈ 1). Its greatest strength is at <b>high frequency</b>: no Miller effect (covered in the frequency-response chapter); it is often combined with common emitter as a cascode.',
      bodyS: 'The piston\'s narrow tube is only 50 Ω, quite strong, yet only about <b>22%</b> of the wiggle reaches the outlet.<br>Because pushing in at the outlet is too "easy": the input resistance is only <b>a dozen or so ohms</b>, smaller than the 50 Ω tube, so most of the wiggle is lost on the way.<br>So it does not suit ordinary "pressure-type" signals but suits "flow-type" signals (a photodiode delivers current, say): as much water as flows in at the outlet flows out at the collector almost unchanged.<br>Its real strength shows when pushed extremely fast; the frequency-response chapter covers that.',
      mis: '"Small input resistance is harmless" — with a slightly larger source resistance, almost all of the signal drops across it, so common base is often paired with a low-resistance preceding stage.',
      one: 'Common base: very small input resistance, current follower, best at high frequency.', oneS: 'The outlet is too easy to push; good for flow signals, best at high frequency.',
      next: 'Let\'s compare the three configurations side by side.',
      hard: 'R_i = R_e ∥ [r_be/(1+β)] ≈ 14 Ω; A_u = β·R_L′/r_be; R_o ≈ R_C.<br>Where it comes from: looking in at the emitter, r_be carries the base current; referred to the emitter side it is divided by (1+β), then in parallel with R_e. The input voltage is likewise across r_be, and the collector current is still β·i_b through R_L′, so the gain is as large as in common emitter, only without the minus sign.',
      labels: LBL(), enter() { setup({ P: { cfg: 'cb' }, view: { scope: 1 } }); }, tick() { W.info = mtxt(); }
    });
    S.push({
      sec: 'D Comparison', title: 'The three configurations compared', cam: cams.board,
      bodyS: 'The three hookups side by side:<br>• <b>Common emitter</b>: piston pushes the control port, output taken from the valve inlet (collector). Biggest swing, opposite direction; the outlet has "little follow-through", so it fears a fat drain tube.<br>• <b>Common collector</b> (follower): piston pushes the control port, output taken from the valve outlet (emitter). No amplification (about 1×), same direction; control port is hard to push (no strain on the piston), outlet has strong follow-through.<br>• <b>Common base</b>: piston pushes in at the valve outlet, output taken from the inlet. Amplifies about as much as common emitter, same direction; outlet is very easy to push, and keeps up with extremely fast pushes.<br>Rule: whichever port is tied to the pool by a membrane and is neither in nor out is the "common" one.',
      q: 'Let\'s compare the three configurations side by side.',
      body: '<table class="stair"><tr><th></th><th>Common emitter CE</th><th>Common collector CC</th><th>Common base CB</th></tr><tr><td>In → out</td><td>Base → collector</td><td>Base → emitter</td><td>Emitter → collector</td></tr><tr><td>Voltage gain</td><td><b>Large, inverting</b></td><td>≈ 1, in phase</td><td>Large, in phase</td></tr><tr><td>Input resistance</td><td>Medium (≈ r_be)</td><td><b>Large</b></td><td><b>Very small</b></td></tr><tr><td>Output resistance</td><td>Large (≈ R_C)</td><td><b>Very small</b></td><td>Large (≈ R_C)</td></tr><tr><td>High frequency</td><td>Poor</td><td>Good</td><td><b>Best</b></td></tr><tr><td>Use</td><td>Main voltage amplifier</td><td>Input stage, output stage, buffer</td><td>High frequency, wideband, current signals</td></tr></table>Rule: <b>whichever terminal is AC-grounded and is neither in nor out is the "common" one</b>. Resistance referral rule: <b>looking from the base at the emitter ×(1+β), looking from the emitter at the base ÷(1+β)</b>.',
      mis: '"There is always one best configuration" — each has strengths and weaknesses: common emitter amplifies voltage, common collector buffers, common base handles high frequencies. Real circuits often chain them together.',
      note: 'The table shows simulated values for this set of component values; change the values and the numbers change, but the "which is bigger" pattern stays.',
      one: 'Common emitter amplifies voltage, common collector buffers, common base runs at high frequency.', next: 'Your turn: switch freely between the three configurations.',
      labels: LBL(), enter() { setup({}); this.k = 0; },
      tick(t) { const k = Math.floor(t / 4) % 3; if (k !== this.k) { this.k = k; P.cfg = ['ce', 'cc', 'cb'][k]; sync(); } }
    });
    S.push({
      sec: 'D Comparison', title: 'Your turn: the three configurations', cam: cams.scope, play: 'D',
      q: 'Try it yourself: switch between the three configurations, source resistance and load as you like.',
      body: 'Switch the configuration, drag the source resistance and load, and watch u_i/u_s and A_u. Try: ① which configuration is best with a 20 kΩ source resistance? ② And with a 100 Ω load? ③ Can common collector with large bias resistors handle a 20 kΩ source?',
      bodyS: 'The three hookups and the narrow tubes at both ends can all be changed:<br>① Drag "source resistance" to 20 kΩ (a very narrow feed tube) and click through the three; which gives the largest u_i/u_s?<br>② Drag the resistance back to 50 Ω, then drag "load" to 100 Ω (a very fat drain tube); which loses the least gain?<br>③ Click "common collector" and "300k / 100k" and see whether the 20 kΩ feed tube can still get the wiggle in.<br>Readings: u_i/u_s is how much of the piston\'s wiggle gets in, A_u is how many times the valve amplifies, u_o/u_s is the total amplification counted from the piston.',
      one: 'Pick the configuration by the job: weak source → common collector first; heavy load → common collector last; voltage gain → common emitter.', next: 'Next chapter: multistage amplifiers and differential amplifiers.',
      labels: LBL(), enter() { setup({ view: { scope: 1 } }); }, tick() { sync(); W.info = mtxt(); },
      knobs: [
        { type: 'chips', label: 'Configuration', opts: [['ce', 'Common emitter'], ['cc', 'Common collector'], ['cb', 'Common base']], cur: () => P.cfg, on: v => { P.cfg = v; } },
        { type: 'chips', label: 'Bias resistors', opts: [['s', '30k / 10k'], ['b', '300k / 100k']], cur: () => P.RB1 > 1e5 ? 'b' : 's', on: v => { P.RB1 = v === 'b' ? 300e3 : 30e3; P.RB2 = v === 'b' ? 100e3 : 10e3; } },
        { k: 'Rs', label: 'Source resistance', min: 1.7, max: 4.7, step: 0.05, get: () => Math.log10(P.Rs), set: v => P.Rs = Math.pow(10, v), fmt: v => fr(Math.pow(10, v)) },
        { k: 'RL', label: 'Load', min: 2, max: 4.3, step: 0.05, get: () => Math.log10(P.RL), set: v => P.RL = Math.pow(10, v), fmt: v => fr(Math.pow(10, v)) },
        { k: 'speed', label: 'Playback speed', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });
    S.push({
      sec: 'E Recap', title: 'Recap: how the three configurations came about', cam: cams.board,
      bodyS: 'Common emitter (biggest swing, but fears narrow feed tubes and fat drain tubes) → two weaknesses → common collector (take the output from the valve outlet: no amplification, but no strain on the piston and it drives fat tubes) → common base (piston pushes in at the outlet: lots of amplification, same direction, best for extremely fast wiggles).',
      q: 'Looking back: how did the three configurations come about?',
      body: '<b>Common emitter</b> (large voltage gain, but small input resistance and large output resistance) → <b>weaknesses</b> (a weak source cannot drive it, a heavy load drags it down) → <b>common collector</b> (output taken from the emitter: A_u≈1, but large input resistance and small output resistance — cures both weaknesses) → <b>common base</b> (base grounded, emitter in: large gain and in phase, very small input resistance, best at high frequency).',
      one: 'Same transistor, a different "common" terminal, and its character is completely different.', next: 'Next chapter: multistage amplifiers and differential amplifiers.',
      labels: LBL(), enter() { setup({}); this.k = 0; }, tick(t) { const k = Math.min(2, Math.floor(t / 4)); if (k !== this.k) { this.k = k; P.cfg = ['ce', 'cc', 'cb'][k]; P.isNew = ['', 'C2E', 'CB'][k]; sync(); } }
    });
    return S;
  };
})();
