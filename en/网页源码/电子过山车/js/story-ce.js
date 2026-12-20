/* 第 4 章：共射放大电路，一个零件一个零件长出来。
   每步：问题 → 新零件（电路图小窗里闪一下）→ 一句话 → 下一个问题。软核硬核同一套步骤，只换皮肤和文字（xxxS）。 */
(function () {
  window.StoryCE = function (W, ctx) {
    const L = CircuitLayouts.ce, P = L.P, net = W.net;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    W.fmtI = I => { const a = Math.abs(I); return a >= 1e-3 ? (I * 1e3).toFixed(2) + ' mA' : a >= 1e-6 ? (I * 1e6).toFixed(1) + ' µA' : a >= 1e-9 ? (I * 1e9).toFixed(1) + ' nA' : '0'; };
    const fI = I => W.fmtI(I), fV = v => v.toFixed(2) + ' V';
    const cams = {
      board: { target: [-2.4, 1.0, 0.8], r: 25, th: 0, ph: 0.6 },
      flat: { target: [-2.4, 0, 0.8], r: 23.5, th: 0, ph: 1.25 },
      scope: { target: [-1.6, 4.6, -0.8], r: 30, th: 0, ph: 0.3 }
    };
    const BASE = { VCC: 12, VK: 0, RB: 10e3, RC: 3e3, RL: 3e3, A: 0.01, bf: 100, knob: true, base: false, sig: false, c1: 'none', c2: false, loadOn: false, isNew: null, fault: null };
    const FINAL = { knob: false, base: true, RB: 560e3, sig: true, c1: 'cap', c2: true };
    let key = '';
    function sync(force) {
      const k = [P.VCC, P.VK, P.RB, P.RC, P.RL, P.bf, P.knob, P.base, P.sig, P.c1, P.c2, P.loadOn, P.fault].join(); if (k === key && !force) return; key = k;
      L.apply(net); W.ts = 0, net.op(0); W.qpt = { u: net.v('c'), i: net.by.Q.ic, ib: net.by.Q.ib }; W.qb = net.v('b'); W.scopeDirty = true;
    }
    function setup(o) { Object.assign(P, BASE, o.P || {}); W.defaults(); Object.assign(W.V, o.view || {}); net.Tc = 27; W.restart(); key = ''; sync(true); W.info = ''; W.timeScale = 1; }
    W.syncCircuit = sync;
    const LBL = () => W.labelIds();
    function amp() { const S = W.recent(1.6); if (!S) return null; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; S.forEach(s => { a = Math.min(a, s[1]); b = Math.max(b, s[1]); c = Math.min(c, s[2]); d = Math.max(d, s[2]); }); return { i: (b - a) / 2, o: (d - c) / 2 }; }
    const qinfo = () => W.qpt ? `Quiescent: I_BQ = <b>${fI(W.qpt.ib)}</b> · I_CQ = <b>${fI(W.qpt.i)}</b> · U_CEQ = <b>${fV(W.qpt.u)}</b>` : '';
    const now = () => `Now: U_B = <b>${(net.v('b') * 1000).toFixed(0)} mV</b> · I_C = <b>${fI(net.by.Q.ic)}</b> · U_C = <b>${fV(net.v('c'))}</b>`;
    const S = [];

    /* ================= A 先搭一半 ================= */
    S.push({
      sec: 'A Build the First Half', title: 'Transistor + R_C + supply: base left unconnected', cam: cams.flat,
      why: ['Chapter 2: a transistor only lets a small current control a large current, but the circuits ahead want a voltage.', 'R_C turns changes in collector current into changes in voltage (U = I·R).', 'Everyday: in microphone amplifiers and every amplifier stage of a radio, a resistor like this sits in series with the collector | Industry: the front-end amplifier of a sensor transmitter also uses a collector resistor to turn current changes into voltage'],
      whyS: ['The valve only controls how much water flows, but what we want to see is the water level.', 'The narrow outlet tube R_C turns changes in flow into changes in water level.', 'Everyday: in headphones and microphone amplifiers, every valve has a tube like this | In the factory: the same is true in the front-end amplifier of a sensor transmitter'],
      noteS: 'A real valve also drinks a little water through its control port.',
      q: 'What can the transistor from Chapter 2 do once it is in a circuit?',
      body: 'First build only half of it (the schematic is in the bottom-right corner): <b>V_CC</b> (a 12 V DC battery) goes through resistor <b>R_C</b> to the <b>collector</b> of the transistor, and the <b>emitter</b> goes to ground (battery −). The <b>base</b> is left unconnected for now.<br>With no base current in the transistor, there is no collector current (cutoff). No current through R_C means no voltage drop, so the collector voltage = supply voltage = 12 V.<br>Why do we need R_C? The transistor controls <b>current</b>, but the circuits ahead want a <b>voltage</b>. The job of R_C is to turn changes in collector current into changes in voltage (U = I·R) — you will see this in the next steps.',
      bodyS: 'First build only half of it (the schematic is in the bottom-right corner).<br><b>Big pump V_CC</b> lifts the water to 12 V. The water flows through a <b>narrow outlet tube R_C</b> and reaches the <b>valve</b> (the transistor). The other end of the valve leads to the pool (ground).<br>The control port of the valve is left open for now. No water at the control port means the valve is shut and not a drop gets through. So both ends of the tube are at the same height, and the water level at the outlet = 12 V.<br>Why do we need this tube? The valve only controls the flow, but what we want to see is the water level. Water flowing through the tube drops the level; the more flow, the bigger the drop.',
      mis: '"The transistor creates energy on its own" — no. All the energy in the output changes comes from the supply V_CC; the transistor is only a "valve" that uses a small current to control a large one.', misS: '“The valve makes its own water”? No. The pump lifts all the water; the valve only opens and closes.',
      one: 'No base current → no collector current → collector voltage = V_CC.', oneS: 'Valve shut, no flow, outlet level = the 12 V of the pump.',
      next: 'Stand the circuit up and see the voltage of every wire clearly.',
      note: 'Each new part flashes in the bottom-right schematic when it is added; the schematic and the 3D board correspond one to one.',
      labels: LBL(), enter() { setup({ P: { base: false }, view: { flat: 1 } }); }
    });
    S.push({
      sec: 'A Build the First Half', title: 'Stand it up: voltage = height', g: { q: 'Both ends of R_C are at the same height, with no slope in between. What does that tell us about the current in R_C?', o: ['No current', 'Maximum current: all the current piles up here', 'Cannot tell: height is what represents current'], a: 0, why: 'Height only represents <b>voltage</b>; a resistor has a height difference (a slope) across it only when current flows: I = U/R. No slope = no current. Read current from how dense and how fast the arrows on the wire are, and do not mix up voltage and current. (Classic misconception: conflating voltage and current)' }, gS: { q: 'Both ends of tube R_C are at the same height, with no slope in between. What is the water in the tube doing?', o: ['No flow', 'Maximum flow', 'Cannot tell: high water level means high flow'], why: 'Water level only represents <b>water pressure</b>. Water flows only when there is a height difference between the two ends; no slope, no flow. Read flow from how dense and how fast the beads in the tube are. (Common mix-up: treating water pressure and flow as the same thing)' }, cam: cams.board,
      why: ['Last step: voltage is invisible and only shows up as numbers; it is hard to see what is high and what is low.', 'Draw voltage as height: where the voltage drops and where the current goes become obvious at a glance.', 'Everyday: when tweaking a radio or audio amplifier, you mark the voltage at each point and check it with a multimeter | Industry: repairing the boards of switching power supply modules and PLC analog input modules also means measuring voltages point by point'],
      whyS: ['Last step: the water level is hidden in the pipes, out of sight.', 'Hold each pipe up to the height of its water pressure: where the drop is large is obvious at a glance.', 'Everyday: when fixing a radio, you measure the voltage at each point with a multimeter and compare it with the diagram to find what is off | In the factory: servicing a power module in a control cabinet also means measuring voltages point by point'],
      noteS: 'A broken pipe sprays water; a broken circuit just stops the current — nothing leaks into the air.',
      q: 'Stand the circuit up and see the voltage of every wire clearly.',
      body: 'Lift every wire <b>to a height equal to its voltage</b>: the ground wire sits on the translucent <b>0 V reference plane</b>, and the V_CC wire is 12 V above it. Anything below 0 V (negative voltages, which show up later) drops below the reference plane. The <b>battery</b> is like an elevator that carries charge upward; a <b>resistor</b> is a slope — only with current flowing through it is there a height difference across it. Right now both ends of R_C are at the same height (no current), so the collector is also at the 12 V height.',
      bodyS: 'Hold every pipe up to the height of its <b>water pressure</b>.<br>The water surface in the pool (ground, 0 V) is the lowest translucent plane. The pump lifts the water 12 V above it.<br>A pipe has a height difference across it only when water flows. Right now the valve is shut, so both ends of tube R_C are at the same height.<br>The vertical glass tubes are <b>piezometer tubes</b>: how high the water column is tells you the water pressure there.',
      mis: '"Height represents the size of the current" — no. Here height only represents voltage (potential); read current from how dense and how fast the arrows on the wire are.',
      one: 'Voltage = height; a resistor has a height difference across it only when current flows.', oneS: 'Water pressure is height; a pipe has a height difference across it only when water flows.',
      next: 'Connect an adjustable knob to the base — what happens at the collector?',
      note: 'Height only represents voltage, not the real physical placement of the parts; on screen 1 V corresponds to 0.3 grid units.',
      labels: LBL().concat(['zeroL']), enter() { setup({ P: { base: false }, view: { flat: 1 } }); }, tick(t) { W.V.flat = 1 - seg(t, 0.6, 3.2); }
    });
    S.push({
      sec: 'A Build the First Half', title: 'A knob on the base: a small turn, a big change at the collector', cam: cams.board,
      why: ['Last step: with the base unconnected, the transistor is cut off and the collector sits at 12 V without moving.', 'Give the base an adjustable voltage (turned into base current by R_B) and you control the collector voltage — amplification.', 'Everyday: in a microphone amplifier, a tiny change at the base controls a much larger change at the collector | Industry: in a 4–20 mA transmitter, a tiny control quantity steers the output current'],
      whyS: ['Last step: the control port is open, so the valve stays shut.', 'Feed an adjustable trickle into the control port; the valve opens or closes and the outlet water level follows.', 'Everyday: in a microphone amplifier, a tiny base signal makes the collector swing widely | In the factory: the front end of a sensor transmitter works the same way'],
      note: 'Treat the knob as an ideal adjustable DC supply, turned very slowly (pure DC); real circuits do not set the base with a hand-turned supply, and step 5 gets rid of it.',
      noteS: 'A real transistor is far more sensitive than a water valve: a tiny extra push at the control port changes the flow severalfold.',
      q: 'Connect an adjustable knob to the base — what happens at the collector?',
      body: 'New part: an <b>adjustable DC supply V_BB</b> (the knob), connected through resistor <b>R_B</b> to the base. Turn the knob slowly from 0.72 V to 0.98 V:<br>• the base voltage changes by only <b>tens of millivolts</b>;<br>• the collector current climbs from a fraction of a milliamp to 3 mA;<br>• the drop across R_C grows accordingly, and <b>the collector voltage falls from about 10 V to around 3 V</b>.<br>A tiny change at your hand buys a change of several volts at the collector — that is <b>amplification</b>. And the direction is <b>opposite</b>: base goes up, collector goes down. There is no AC here at all — it is all DC.',
      bodyS: 'New part: a <b>hand-cranked pump V_BB</b>, connected through a tube R_B to the control port of the valve. Crank it up slowly:<br>the water pressure at the control port rises just a little, yet the valve opens wider and wider. The flow in the main channel increases a lot, and the level drops further and further along the narrow outlet tube.<br>Result: <b>the outlet level falls from about 10 V all the way to about 3 V</b>. A tiny bit at the hand buys a big change in water level, and the direction is still reversed. That is <b>amplification</b>.',
      one: 'The base changes a little (tens of mV), the collector changes a lot (several V), in the opposite direction — that is amplification.', oneS: 'A small rise at the control port, a big drop at the outlet.',
      next: 'Where is the best place to set the knob?',
      hard: 'I_B = (V_BB − U_BE)/R_B, I_C = β·I_B, U_C = V_CC − I_C·R_C.<br>Where this comes from: the voltage across R_B is V_BB minus the roughly 0.7 V of the emitter junction; dividing by R_B gives the base current. The collector current is β times that. Subtract the drop of this current across R_C from V_CC and you have the collector voltage.',
      mis: 'The transistor "makes the voltage bigger" — all the energy comes from V_CC; the transistor only "turns" the collector current in response to the base.',
      labels: LBL(), enter() { setup({ P: { base: true, VK: 0.72 } }); P.isNew = 'VK'; },
      tick(t) { P.VK = 0.72 + 0.26 * (0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, (t - 1) / 9)))); sync(); W.info = `Knob V_BB = <b>${P.VK.toFixed(3)} V</b><br>` + now(); }
    });
    S.push({
      sec: 'A Build the First Half', title: 'Too little or too much: put the Q-point in the middle', cam: cams.scope,
      why: ['Last step: depending on where the knob stops, the collector responds differently — in some positions it does not move at all.', 'Park the quiescent point Q in the middle of the load line so the signal has room to swing both up and down.', 'Everyday: microphone amplifiers and audio power-amp preamps are biased before they leave the factory; a bad setting makes the sound “break up” | Industry: the front-end amplifier of a sensor transmitter also needs its Q-point in the middle, or the signal gets clipped'],
      whyS: ['Last step: the outlet water level responds differently depending on how much you crank the hand pump.', 'Leave the valve half open in normal operation and there is room to swing either way.', 'Everyday: audio and microphone amplifiers need the valve set to the middle or the sound breaks up | In the factory: the front end of a sensor transmitter also needs to sit in the middle, or the signal gets clipped'],
      noteS: 'A real valve can keep opening wider; transistor “saturation” means tube R_C has already used up all 12 V, so more opening cannot add more water.',
      q: 'Where is the best place to set the knob?',
      body: 'Turn the knob from 0.6 V to 1.4 V and watch the chart behind it: the operating point of the transistor can only slide along the blue <b>DC load line</b> (U_CE = V_CC − I_C·R_C). The horizontal axis is the voltage U_CE across the transistor, the vertical axis is the collector current I_C. R_C and the transistor are in series across 12 V and share this 12 V between them: the more current, the more R_C takes, and the less is left across the transistor — so all possible states of the transistor lie on this one slanted line.<br>• Too little: current is 0 and the collector sits at 12 V; turning further down changes nothing (<b>cutoff</b>);<br>• Too much: the collector has already dropped to a fraction of a volt and cannot go lower (<b>saturation</b>);<br>• Only in the middle section does a move of the base bring a big move of the collector. So in normal use the knob stays in the <b>middle</b> (collector around 6 V), and this resting place is called the <b>quiescent point Q</b>.',
      bodyS: 'Crank the small pump from low to high and watch the chart behind it: the state of the valve can only travel along that slanted line.<br>Crank too little: the valve is shut and the outlet level sits at 12 V. Crank too much: the level is near the bottom and cannot drop further.<br>Only the middle section is the most sensitive. So in normal use the small pump is parked at “half” (outlet around 6 V), and this position is called the <b>quiescent point Q</b>.',
      mis: '"The higher the Q-point (the larger I_C), the better the amplification" — not true. The Q-point belongs in the middle so the signal has room to swing up and down.',
      note: 'The transistor uses the Ebers–Moll model with β fixed at 100 and no Early effect; in real devices β varies with current and temperature.',
      one: 'The Q-point belongs in the middle of the load line, with headroom both up and down.', oneS: 'Leave the valve half open in normal use, with room both ways.',
      next: 'Needing a knob supply every time is a nuisance. Can we get rid of it?',
      labels: LBL(), enter() { setup({ P: { base: true, VK: 0.6 }, view: { scope: 1, scopeMode: 'load' } }); },
      tick(t) { const k = Math.min(1, Math.max(0, (t - 1) / 12)); P.VK = 0.6 + 0.8 * (0.5 - 0.5 * Math.cos(Math.PI * 2 * k)) ; if (t > 13) P.VK = 0.88; sync(); W.scopeDirty = true; const st = net.by.Q.ic < 1e-5 ? 'Cutoff' : net.v('c') < 0.3 ? 'Saturation' : 'Active'; W.info = `Knob V_BB = <b>${P.VK.toFixed(2)} V</b> · ` + now() + ` · <b>${st}</b>`; }
    });
    S.push({
      sec: 'A Build the First Half', title: 'Drop the knob: connect R_B straight to V_CC', cam: cams.board,
      why: ['Last step: setting the Q-point needed its own adjustable supply each time — a nuisance, and one more supply.', 'Use a large resistor R_B to draw a fixed base current from V_CC: one supply feeds both base and collector.', 'Everyday: small amplifiers in radios and toys often use this single-supply fixed bias | Industry: a sensor amplifier board with only one supply can also feed base and collector from the same rail'],
      whyS: ['Last step: it took a separate hand-cranked pump to set the valve opening.', 'Run a very narrow tube straight from the big pump to the control port and you save a pump.', 'Everyday: a radio or toy runs off one battery that feeds both base and collector | In the factory: one 24 V supply in the cabinet powers the whole sensor amplifier board'],
      note: 'This assumes U_BE fixed at 0.7 V and β fixed at 100, which is what makes the calculated I_B line up; change β and the Q-point drifts (the problem of the next chapter).',
      q: 'Needing a knob supply every time is a nuisance. Can we get rid of it?',
      body: 'All we want is a suitable base current: the Q-point needs I_C ≈ 2 mA and β ≈ 100, so I_B ≈ 2 mA ÷ 100 = <b>20 µA</b>. V_CC already gives us 12 V, so connect the top end of R_B <b>straight to V_CC</b> and make R_B large: I_B = (12 − 0.7) V / 560 kΩ ≈ 20 µA. The knob supply disappears and the Q-point stays where it was (collector around 6 V). This is the textbook <b>fixed bias</b>.',
      bodyS: 'All we want is a suitable trickle into the control port.<br>The big pump already provides water at 12 V, so connect the top end of tube R_B <b>straight to the outlet of the big pump</b>. Then swap R_B for a very narrow tube so just the right amount flows into the control port.<br>The hand-cranked pump is gone, and the outlet level is still at “half”.',
      mis: '"With R_B tied to V_CC, the base voltage is 12 V" — no. Once the emitter junction conducts, the base voltage is clamped at about 0.7 V, and the remaining 11.3 V drops across R_B.',
      misS: '“With R_B on the big pump, the control-port level is 12 V”? No. The valve holds the control-port level very low (about 0.7 V), and almost all of the remaining drop falls across tube R_B.', noteS: 'This assumes the valve characteristics do not change; a real valve drifts in opening once it heats up (the problem of the next chapter).',
      one: 'R_B tied to V_CC: one supply powers both base and collector (fixed bias).', oneS: 'Tube R_B draws straight from the big pump, saving the hand-cranked pump.',
      next: 'Now it is time to amplify a real signal, like a voice from a microphone.',
      hard: 'I_BQ = (V_CC − U_BEQ)/R_B ≈ 11.3 V / 560 kΩ ≈ 20 µA.<br>Where this comes from: the emitter junction clamps the base at about 0.7 V, so R_B sees 12 − 0.7 = 11.3 V; apply Ohm’s law and you have the base current.',
      labels: LBL(), enter() { setup({ P: { base: true, VK: 0.88 } }); this.done = false; },
      tick(t) { if (t > 2 && !this.done) { this.done = true; Object.assign(P, { knob: false, RB: 560e3 }); P.isNew = 'RB'; sync(); } W.info = (this.done ? 'Changed to: R_B = 560 kΩ tied to V_CC · ' : 'Knob supply · ') + qinfo(); }
    });

    /* ================= B 接上信号 ================= */
    S.push({
      sec: 'B Connect the Signal', title: 'A real signal: connect it directly and it breaks', g: { q: 'The oscilloscope shows a sine curve. What is this curve?', o: ['How the voltage at one point in the circuit changes with <b>time</b>', 'The <b>spatial</b> shape the signal forms along the wire: high here, low there', 'The path the electrons take through the wire'], a: 0, why: 'The horizontal axis of an oscilloscope is <b>time</b>, not position along the wire. The whole wire rises and falls (almost) together at the same instant; a sine is the plot of “the voltage at this point, now high, now low”. (Classic misconception: taking a sine wave for a spatial shape)' }, gS: { q: 'The recorder draws a wavy line. What is it?', o: ['How the water level at one spot rises and falls with <b>time</b>', 'The <b>shape</b> of the water surface along the pipe: high here, low there', 'The route the water takes through the pipe'], why: 'The horizontal axis of a chart recorder is <b>time</b>, not position along the pipe. The wavy line plots “the water level at this spot, now high, now low”. (Common mix-up: taking the wavy line for the shape of the water surface)' }, cam: cams.board,
      why: ['Last step: the Q-point is set, but there is still nothing in the circuit to amplify.', 'The signal source represents the tiny changing voltage to be amplified; it is not a supply and provides no energy.', 'Everyday: microphones and guitar pickups deliver millivolt-level signals that must be amplified first | Industry: weigh bridges and thermocouples also deliver millivolt-level signals that need amplification first'],
      whyS: ['Last step: the valve opening is set, but there is still no wiggle to amplify.', 'The small piston represents the tiny wiggle to be amplified; it supplies no water.', 'Everyday: when you speak into a microphone, it is as if a little piston like this pushes back and forth inside | In the factory: the tiny output changes of a load cell or thermocouple are like this little piston'],
      noteS: 'A real microphone is not a piston open to a pool; it is just a voltage that swings back and forth between two wires.',
      q: 'Now it is time to amplify a real signal, like a voice from a microphone.',
      body: 'New part: the <b>signal source u_s</b> (a ~ inside a circle). Note that it is <b>not a supply</b>: all the energy in the circuit still comes from V_CC. It represents the <b>signal</b> to be amplified — for example the tiny back-and-forth voltage a microphone makes from sound (here 10 mV, 1000 times a second).<br>First try the most direct way: connect it <b>straight to the base</b>. The base gets dragged down near 0 V! The microphone itself swings around 0 V, and through its own internal resistance it "sucks away" the 0.7 V DC at the base: the transistor cuts off, the collector returns to 12 V, and the signal is gone too.',
      bodyS: 'New part: the <b>small piston u_s</b>. It is not a pump and supplies no water; it only pushes a little water (the signal) back and forth — for example the sound of a voice at a microphone.<br>First try the most direct way: connect it <b>straight to the control port</b>. The water pressure at the control port drops at once to the pool level: the piston end is open to the pool and lets the water at the control port escape.<br>The valve shuts completely and the outlet level returns to 12 V.',
      note: 'The signal source is treated as an ideal sine voltage source with only a 50 Ω internal resistance in series.',
      one: 'The signal source is not a supply; connecting it straight to the base drags the Q-point away.', oneS: 'Connecting the small piston directly drains the water pressure at the control port.',
      next: 'How can the signal get in without disturbing the DC at the base?',
      mis: 'The circuit runs on an AC supply — no, the supply is always the DC V_CC; the ~ symbol stands for the "signal to be amplified".',
      misS: 'The small piston supplies water to the circuit — no, all the water comes from the big pump; the piston only wiggles back and forth.',
      labels: LBL(), enter() { setup({ P: FINAL }); this.done = false; Object.assign(P, { sig: false, c1: 'none', c2: false }); sync(true); },
      tick(t) { if (t > 2 && !this.done) { this.done = true; P.sig = true; P.c1 = 'direct'; P.isNew = 'VS'; sync(); } W.info = now(); }
    });
    S.push({
      sec: 'B Connect the Signal', title: 'Add a capacitor in between: blocks DC, passes AC', cam: cams.board,
      why: ['Last step: the signal source connected straight to the base dragged away the 0.7 V DC there, and the transistor cut off.', 'A coupling capacitor blocks DC and passes AC: the DC on each side stays its own business, and only the signal variations get through.', 'Everyday: microphone and headphone jacks almost always have a coupling capacitor in series behind them | Industry: the “AC coupling” setting of an oscilloscope or data acquisition card is exactly this'],
      whyS: ['Last step: the piston connected straight to the control port drained its water pressure.', 'A rubber membrane blocks the steady flow and passes on only the back-and-forth wiggle.', 'Everyday: a “membrane” like this hides behind every microphone and headphone jack | In the factory: the “AC coupling” setting of an oscilloscope is a “membrane” like this'],
      q: 'How can the signal get in without disturbing the DC at the base?',
      body: 'New part: capacitor <b>C_1</b>. It is two metal plates with an insulating layer in between:<br>• <b>DC cannot get through</b> (the plates do not conduct to each other), so the 0.7 V DC at the base is not sucked away by the signal source;<br>• <b>a changing signal can get through</b>: push one side and the other side follows (one side charges while the other discharges).<br>So the base voltage = the original DC + a small wiggle of 10 mV. Watch the base wire: it gently bobs up and down around its old height.',
      bodyS: 'New part: the <b>rubber membrane C_1</b>, placed between the small piston and the control port.<br>Steady flow cannot pass the membrane, so the water pressure at the control port is not drained. But as the piston pushes and pulls, the membrane bulges and flattens, passing the wiggle on.<br>Now the water pressure at the control port = the original height + a tiny wiggle.',
      note: 'The capacitor is 10 µF; at 1 kHz its reactance is only 16 Ω, so it can be treated as a short. At lower frequencies that no longer holds (Chapter 9).',
      noteS: 'A real capacitor cannot pass especially slow wiggles (Chapter 9).',
      one: 'Capacitor: blocks DC, passes AC, letting the signal ride on the Q-point.', oneS: 'Rubber membrane: blocks steady flow, passes only the wiggle.',
      next: 'What is happening at the collector now?',
      mis: 'Charge passes through the capacitor — no charge crosses the insulator; one plate charges as the other discharges.', misS: 'Water passes through the rubber membrane — no, the membrane is only pushed back and forth.',
      labels: LBL(), enter() { setup({ P: FINAL }); Object.assign(P, { c1: 'direct', c2: false }); sync(true); this.done = false; },
      tick(t) { if (t > 1.5 && !this.done) { this.done = true; P.c1 = 'cap'; P.isNew = 'C1'; sync(); } W.info = now(); }
    });
    S.push({
      sec: 'B Connect the Signal', title: 'Add a capacitor at the output too: keep only the amplified signal', cam: cams.scope,
      why: ['Last step: the signal at the collector rides on about 6 V DC, but the next stage only wants the changing part.', 'Add another DC-blocking capacitor C_2 at the output to send only the amplified variations onward.', 'Everyday: in multistage audio amplifiers, capacitors separate the DC between stages | Industry: between the input amplifier stages of measuring instruments, DC-blocking capacitors do the same job'],
      whyS: ['Last step: the outlet level wiggles around “half” height, and the downstream side does not want that high a level.', 'Fit another membrane at the outlet to pass only the wiggle downstream.', 'Everyday: headphones should hear only the wiggle of the sound, not sit under a high water pressure all the time | In the factory: the AC coupling setting of an oscilloscope blocks DC and shows only the wiggle of the signal'],
      q: 'What is happening at the collector now?',
      body: 'The collector voltage swings widely around 6 V (see the oscilloscope). But the next stage or the headphones want only the "wiggle", not the 6 V DC. So add a capacitor <b>C_2</b> at the output too: block the DC, pass only the variations, and you get <b>u_o</b>.<br>On the oscilloscope: input u_i (blue, drawn 100 times larger) and output u_o (orange) — the output is more than two hundred times the input, and <b>inverted</b>.',
      bodyS: 'The outlet level swings widely around “half” (about 6 V).<br>The downstream side wants only the wiggle, not such a high level. So fit a <b>rubber membrane C_2</b> at the outlet too, passing only the wiggle onward.<br>Look at the water-level recorder behind it: the output swings more than two hundred times as much as the input, in the opposite direction.',
      mis: '"C_2 will also block part of the output signal" — hardly at midband. The capacitor blocks DC and passes AC (it only blocks when the frequency is too low; see Chapter 9).',
      note: 'With no load connected yet, the right side of C_2 sees only the oscilloscope (essentially open); a real oscilloscope has about 1 MΩ input resistance.',
      noteS: 'Here the downstream side is left open for now, with only a chart recorder attached.',
      one: 'This is the complete common-emitter amplifier: the signal enters at the base, is amplified and inverted, and leaves at the collector.', oneS: 'The complete water path: the small piston wiggles a little, and the output swings big in the opposite direction.',
      next: 'How much amplification is it, exactly?',
      labels: LBL(), enter() { setup({ P: FINAL, view: { scope: 1 } }); Object.assign(P, { c2: false }); sync(true); this.done = false; },
      tick(t) { if (t > 1.5 && !this.done) { this.done = true; P.c2 = true; P.isNew = 'C2'; sync(); W.scope = []; } }
    });

    /* ================= C 放大倍数 ================= */
    S.push({
      sec: 'C Gain', title: 'A_u = −β·R_C / r_be', cam: cams.scope,
      why: ['Last step: the circuit amplifies, but we can only say “a lot more”, with no number.', 'Describe the amplification quantitatively with A_u = u_o/u_i, and you can calculate first, then pick resistors, then build the circuit.', 'Everyday: for a microphone amplifier you first work out how much gain you need, then choose R_C | Industry: the front end of a PLC analog input module is also designed by setting the gain first, then choosing resistors'],
      whyS: ['Last step: we only know it “swings a lot more” — but how many times more?', 'Work out the amplification factor and you can design first, then build the water path.', 'Everyday: in voice recorders and phones, you set the microphone gain first and then pick parts | In the factory: the input amplifier of a data acquisition card is also designed by setting the gain first'],
      noteS: 'The control port is not a real piece of narrow tube: r_be holds only for “small wiggles”, and it changes with the steady flow (the more flow, the “thicker” this piece of tube).',
      q: 'How much amplification is it, exactly?',
      body: 'Looking into the base, the emitter junction behaves like a small resistor <b>r_be</b> ≈ 26 mV / I_BQ ≈ 1.3 kΩ for small signals (26 mV is a constant of a PN junction at room temperature; the larger the quiescent current, the smaller this resistance). Step by step:<br>① u_i is applied across r_be and the base current follows: i_b = u_i / r_be;<br>② the collector current changes β times as much (Chapter 2): i_c = β·i_b;<br>③ i_c through R_C becomes a voltage i_c·R_C. When the current grows, the collector voltage goes <b>down</b>, hence the minus sign:<br><b>A_u = u_o / u_i = −β·R_C / r_be</b>. Below, compare the formula with what the oscilloscope measures.',
      bodyS: 'The control port behaves like a very narrow tube (r_be): a small pressure wiggle gives a small flow wiggle.<br>The valve amplifies this wiggle about 100 times (β = 100); the wiggle of the larger flow passes through the narrow tube R_C and becomes a large water-level wiggle.<br>The gain is about 230, so compare it with what the recorder shows.',
      mis: '"A negative sign means the gain is below zero and the signal got smaller" — no. The minus sign only says output and input move in opposite directions (inversion); read the size from the magnitude.',
      note: 'The formula uses the small-signal approximation (the signal is small enough to treat the transistor as linear). With a larger signal, the exponential characteristic makes the positive and negative half-cycles amplify differently, so measurements drift from the formula.',
      one: 'A_u = −β·R_C / r_be, about −230 here.', oneS: 'A gain of about 230, with the direction reversed.',
      next: 'What happens once a load is connected at the output?',
      labels: LBL(), enter() { setup({ P: FINAL, view: { scope: 1 } }); },
      tick() { const a = amp(), rbe = 0.02585 / Math.max(1e-9, W.qpt.ib), Au = P.bf * P.RC / rbe; W.info = `r_be ≈ ${(rbe / 1e3).toFixed(2)} kΩ · formula A_u ≈ <b>−${Au.toFixed(0)}</b>` + (a ? ` · oscilloscope reads <b>−${(a.o / a.i).toFixed(0)}</b>` : ' · measuring…'); }
    });
    S.push({
      sec: 'C Gain', title: 'Connect a load: the gain drops', g: { q: 'A load resistor R_L is connected at the output. What happens to the gain?', o: ['It drops', 'Unchanged: the gain is up to the transistor alone', 'It rises'], a: 0, why: 'For the signal, R_L and R_C are in parallel: the change in collector current has to be shared between two paths, so the resulting voltage change is smaller, A_u = −β·(R_C∥R_L)/r_be.' }, cam: cams.scope,
      why: ['Last step: A_u was calculated with nothing connected at the output.', 'A real circuit always drives a load; the AC path shows how the load ends up in parallel with R_C and pulls the gain down.', 'Everyday: headphones, speakers and the next amplifier stage are all loads | Industry: the input of an ADC and the next amplifier stage are loads too'],
      whyS: ['Last step: nothing is connected to the outlet yet.', 'Connect a user downstream and see how much the output wiggle is pulled down.', 'Everyday: hook a speaker to an amplifier and the sound is a bit quieter than with no load | In the factory: once an amplifier drives an ADC or a next stage, its output amplitude is pulled down too'],
      noteS: 'A real pump gets shaken along; only an ideal supply does not wobble at all.',
      q: 'What happens once a load is connected at the output?',
      body: 'New part: the <b>load R_L</b> (3 kΩ, say headphones). Why are R_L and R_C <b>in parallel</b>? Look only at the changing signal: ① C_2 acts as a wire for the signal; ② V_CC is a fixed voltage that does not follow the signal, so for the signal it is the same as ground. Starting from the collector, R_C leads to V_CC (= ground for the signal) and R_L also leads to ground — two resistors in parallel. This way of drawing "only the path the signal takes" is called the <b>AC path</b>.<br>The equivalent resistance becomes R_C ∥ R_L = 1.5 kΩ, and A_u is about <b>halved</b>.',
      bodyS: 'New part: the <b>load tube R_L</b> (3 kΩ, say headphones), connected after the outlet membrane with its other end to the pool.<br>Why does the output get smaller? For the wiggle, the level of the big pump is fixed, the same as the pool. So the wiggle at the outlet has two paths to drain through: via R_C and via R_L.<br>Two narrow tubes side by side leave only half the total resistance. For the same flow wiggle, the drop is only half as large: the output is about <b>halved</b>.',
      mis: '"The load is after the capacitor, so it does not affect the gain" — it does. For AC, the load is in parallel with R_C, the equivalent resistance is smaller, and the gain drops with it.',
      note: 'The load is replaced by a pure resistor; a real next stage (a speaker, another amplifier stage) also has capacitive and inductive parts.',
      one: 'With the load, A_u = −β·(R_C ∥ R_L)/r_be — smaller.', oneS: 'One more path to drain through, and the output wiggles less.',
      next: 'What happens if the Q-point is badly placed?',
      labels: LBL(), enter() { setup({ P: FINAL, view: { scope: 1 } }); this.done = false; },
      tick(t) { if (t > 3 && !this.done) { this.done = true; P.loadOn = true; P.isNew = 'RL'; sync(); W.scope = []; } const a = amp(); W.info = (P.loadOn ? 'R_L = 3 kΩ connected' : 'No load connected') + (a ? ` · measured A_u ≈ <b>−${(a.o / a.i).toFixed(0)}</b>` : ''); }
    });

    /* ================= D 失真 ================= */
    S.push({
      sec: 'D Distortion', title: 'Q-point too low: cutoff distortion', g: { q: 'The Q-point is set too low (base current too small) and the signal is turned up. Which side of the output u_O gets clipped first?', o: ['The top (where u_O is high, near V_CC)', 'The bottom (where u_O is low, near 0)', 'Both at once'], a: 0, why: 'When the signal pulls the base down, the transistor shuts off first (cutoff), i_C = 0, and u_O stops at V_CC and cannot rise further — so the <b>top</b> is clipped flat.' }, cam: cams.scope,
      why: ['Last step: the Q-point and the load are set; but what if the Q-point is not in the middle?', 'Recognise cutoff distortion: a “clipped top” on the oscilloscope means the Q-point is too low.', 'Everyday: when an audio system sounds “rough”, a look at the oscilloscope often shows the waveform clipped at the top | Industry: when you check an amplifier stage output with an oscilloscope, a clipped top means the Q-point is low'],
      whyS: ['Last step: half open is best for the valve; what if it is opened too little?', 'A “clipped top” tells you the valve is normally open too little.', 'Everyday: the “broken” sound from a speaker turned up too loud is a clipped waveform | In the factory: a clipped top on the oscilloscope at an amplifier output means the valve is open too little'],
      q: 'What happens if the Q-point is badly placed?',
      body: 'Replace R_B with 2.2 MΩ (I_BQ is only 5 µA, so the Q-point is very low) and raise the signal to 25 mV. On the half-cycle where the input goes negative, the base current is driven down to 0 — the transistor is <b>cut off</b> and the <b>top of the output is clipped flat</b>. This is called <b>cutoff distortion</b>, the same thing as “turning too little” in step 4.',
      bodyS: 'Swap tube R_B for a very narrow one so the valve sits at just a crack; push the piston a bit harder too.<br>Push the piston forward: the valve opens, the outlet level swings down, no problem. Pull the piston back: the valve <b>shuts completely</b>, and the level hits 12 V and cannot go higher.<br>Look at the water-level recorder: the <b>top of the output is clipped flat</b>. This is called <b>cutoff distortion</b>, the same thing as “cranking too little” in step 4.',
      mis: '"Cutoff distortion clips the bottom of the output" — in an NPN common-emitter circuit, at cutoff I_C = 0 and the collector voltage rises to its highest, so what gets clipped is the top of the output waveform.',
      note: 'The signal was turned up so the distortion is obvious; in a real circuit you first see the "clipped top" on an oscilloscope, then adjust the Q-point.',
      one: 'Q-point too low → cutoff distortion (output clipped at the top).', oneS: 'Valve normally open too little → one pull shuts it → top clipped flat.',
      next: 'The other way: what if the Q-point is too high?',
      labels: LBL(), enter() { setup({ P: Object.assign({}, FINAL, { RB: 2.2e6, A: 0.025 }), view: { scope: 1 } }); }, tick() { W.info = qinfo(); }
    });
    S.push({
      sec: 'D Distortion', title: 'Q-point too high: saturation distortion', cam: cams.scope,
      why: ['Last step: too low a Q-point clips the top; what about too high?', 'Recognise saturation distortion (clipped bottom): together the two distortions show the Q-point must sit in the middle.', 'Everyday: when repairing an audio amplifier, a clipped top versus a clipped bottom tells you which way to adjust the bias | Industry: checking the front end of a sensor transmitter with an oscilloscope, a clipped bottom means the bias is too high'],
      whyS: ['Last step: too small a valve opening clips the top; what if it is too large?', 'A “clipped bottom” tells you the valve is normally open too wide.', 'Everyday: an audio repairer sees which side of the waveform is clipped and knows which way to turn | In the factory: when servicing a sensor amplifier board, the clipped side of the oscilloscope waveform tells the same story'],
      q: 'The other way: what if the Q-point is too high?',
      body: 'Replace R_B with 300 kΩ (only about 0.7 V of U_CEQ is left) and use a 10 mV signal. As the input goes positive, the collector has nothing left to drop — the transistor <b>saturates</b> and the <b>bottom of the output is clipped flat</b> (saturation distortion), the same thing as "turning too much". So the Q-point belongs in the <b>middle</b> of the load line.',
      bodyS: 'Make tube R_B wider so the valve is normally open wide and the outlet level is only about 0.7 V, close to the bottom.<br>Pull the piston back: the valve closes a bit and the level swings up, no problem. Push the piston forward: the valve wants to open wider, but the level has nowhere left to drop.<br>Look at the water-level recorder: the <b>bottom of the output is clipped flat</b>. This is called <b>saturation distortion</b>, the same thing as “cranking too much”. So the valve should normally sit at <b>half</b>.',
      mis: '"Saturation means infinite current" — no. In saturation, I_C is limited by the external circuit to (V_CC − U_CES)/R_C and no longer grows with I_B.',
      note: 'In saturation U_CE is about 0.1–0.3 V; this model gives about 0.1 V. The saturation drop of a real device depends on current.',
      misS: '“Saturation means infinite water flow”? No. Once the level reaches the bottom, the flow is limited by tube R_C; opening the valve further adds no more.', noteS: 'When the level reaches the bottom, it is not exactly 0 either; a little is still left.',
      one: 'Q-point too high → saturation distortion (output clipped at the bottom).', oneS: 'Valve normally open too wide → one push takes the level to the bottom → bottom clipped flat.',
      next: 'Now try adjusting it yourself.',
      labels: LBL(), enter() { setup({ P: Object.assign({}, FINAL, { RB: 300e3 }), view: { scope: 1 } }); }, tick() { W.info = qinfo(); }
    });
    S.push({
      sec: 'D Distortion', title: 'Play it yourself: the amplifier', cam: cams.scope, play: 'D',
      q: 'Hands on: adjust the Q-point, adjust the signal, connect a load.',
      body: 'Drag R_B to change the Q-point, drag the signal amplitude, switch the load on and off, and toggle between the oscilloscope and the load-line chart. Try: ① find the R_B that gives the largest undistorted output; ② with too large a signal, both ends get clipped; ③ replace R_C with a smaller one — how does the gain change? To see the electrons inside the transistor, go to <a href="#ch2">Chapter 2</a>.',
      bodyS: 'This is the complete water path — play with the sliders below:<br>① Drag “R_B”: toward smaller (a thicker tube) and the output starts to clip at the <b>bottom</b>; toward larger (a narrower tube) and it starts to clip at the <b>top</b>. Find the point where it swings the most without clipping.<br>② Drag “signal amplitude” to 50 mV: the piston pushes too hard and both top and bottom are clipped flat.<br>③ Drag R_C smaller and see how much the gain drops; then connect the load and see how much smaller the output gets.<br>④ Switch “chart behind” to the load line and watch the operating point travel back and forth along the slanted line.<br>To look inside the valve (the transistor), go to <a href="#ch2">Chapter 2</a>.',
      one: 'With the Q-point in the middle and the signal not too large, the output is both big and undistorted.', oneS: 'Valve half open and piston pushing moderately: the output is big and not clipped.',
      next: 'What if the circuit is broken? Next: find the fault.',
      labels: LBL(), enter() { setup({ P: FINAL, view: { scope: 1 } }); },
      tick() { sync(); const a = amp(); W.info = qinfo() + (a ? `<br>u_o peak ≈ <b>${a.o.toFixed(2)} V</b>, A_u ≈ <b>−${(a.o / Math.max(1e-6, a.i)).toFixed(0)}</b>` : ''); },
      knobs: [
        { k: 'RB', label: 'R_B', min: 200, max: 3000, step: 10, get: () => P.RB / 1e3, set: v => P.RB = v * 1e3, fmt: v => v.toFixed(0) + ' kΩ' },
        { k: 'RC', label: 'R_C', min: 1, max: 6, step: 0.1, get: () => P.RC / 1e3, set: v => P.RC = v * 1e3, fmt: v => v.toFixed(1) + ' kΩ' },
        { k: 'A', label: 'Signal amplitude', min: 0, max: 50, step: 1, get: () => P.A * 1000, set: v => P.A = v / 1000, fmt: v => v.toFixed(0) + ' mV' },
        { type: 'chips', label: 'Load R_L', opts: [['off', 'Off'], ['on', '3 kΩ']], cur: () => P.loadOn ? 'on' : 'off', on: v => { P.loadOn = v === 'on'; } },
        { type: 'chips', label: 'Chart behind', opts: [['wave', 'Oscilloscope'], ['load', 'Load line']], cur: () => W.V.scopeMode, on: v => { W.V.scopeMode = v; W.scopeDirty = true; } },
        { k: 'speed', label: 'Playback speed', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });
    /* 找故障（实习调试向）：随机弄坏一个零件，看各点电压和"哪一段晃、哪一段不晃"找出来。症状已用仿真核对 */
    S.push(FaultStep({ W,
      faults: {
        RB: { name: 'R_B open (broken)', look: 'The base voltage is far below 0.7 V, the collector sits at 12 V (the top), and the whole output does not move.', why: 'No current flows into the base, so the transistor is cut off and there is no collector current; with no drop across R_C, the collector equals the supply voltage.', hint: 'First check whether the base voltage is about 0.7 V.' },
        RC: { name: 'R_C open (broken)', look: 'The collector falls to near 0, the collector current is 0, and the output does not move.', why: 'The path between collector and supply is broken, so collector current has nowhere to go; the base current can only leave through the emitter.', hint: 'Is the collector voltage too high or too low?' },
        C1: { name: 'C_1 open (broken)', look: 'All the DC voltages are normal (collector around 6 V), but the base wire does not wiggle, and neither does the output.', why: 'DC would not pass C_1 anyway, so the Q-point is unaffected; but the signal needs C_1 to get in.', hint: 'DC is normal, so look for where the signal disappears: does the base wiggle?' },
        C2: { name: 'C_2 open (broken)', look: 'Everything before it is normal and the collector still swings up and down; only the output at the far right does not wiggle.', why: 'The amplification is done; the amplified signal just cannot get past C_2. This one is the easiest to misdiagnose — you have to see "which section wiggles and which does not".', hint: 'Is the collector wiggling? If so, the signal breaks after the collector.' },
        Q: { name: 'Transistor bad (emitter junction burnt open)', look: 'The base voltage is pulled way up by R_B (far above 0.7 V), yet the collector sits at 12 V with no current.', why: 'A good emitter junction "clamps" the base at about 0.7 V; when it no longer clamps and there is no collector current, the device is bad.', hint: 'The base voltage should normally be about 0.7 V; what is it now?' } },
      opts: [['RB', 'R_B'], ['RC', 'R_C'], ['C1', 'C_1'], ['C2', 'C_2'], ['Q', 'Transistor']],
      set(k) { setup({ P: Object.assign({}, FINAL, { RB: 560e3, fault: k }), view: { scope: 1 } }); },
      tick() { sync(); },
      read: () => `Base U_B = <b>${fV(net.v('b'))}</b> · Collector U_C = <b>${fV(net.v('c'))}</b> · I_C = <b>${fI(net.by.Q.ic)}</b>`,
      card: {
        sec: 'E Find the Fault', title: 'Find the fault: the circuit is dead — which part is bad?', cam: cams.board, play: 'D',
        q: 'The most common situation in the lab: the circuit is built, but it does not work. How do you find the bad spot without taking parts out?',
        body: 'We secretly <b>broke one part</b> (opened it, or burnt out the transistor). Do not take anything out — first <b>look</b>:<br>① the <b>heights (voltages)</b> of the wires: is the base around 0.7 V? is the collector between 12 V and 0?<br>② <b>which section wiggles and which does not</b> on the oscilloscope and in 3D: where the signal stops is where the bad part is.<br>③ the current arrows: where current flows and where it does not.<br>When you have a guess, pick the part you think is bad below. A wrong guess tells you "what you would see if it really were that part". In real debugging, a multimeter measures exactly these voltages.',
        bodyS: 'We secretly broke <b>one part</b> (a tube snapped, a rubber membrane torn or blocked, or the valve went bad). No dismantling — first <b>look</b>:<br>① the <b>heights (water levels)</b> of the pipe sections: is the control port around 0.7? is the upstream side of the valve between 12 and 0?<br>② which section wiggles and which does not: where the wiggle stops is where the bad part is.<br>③ the water beads: where it flows and where it does not.<br>When you have a guess, pick the part you think is bad below.',
        mis: '"A dead circuit means a bad transistor" — in fact resistors, capacitors, solder joints and wiring are more often the problem. Measure voltages first, then decide; swapping the transistor straight away is usually wasted effort.',
        note: 'Here only one part fails at a time, and it is "completely open"; real faults also include more subtle cases like "resistance drifted", "leaky capacitor" and "cold solder joint (works intermittently)".',
        one: 'Finding faults: measure the DC voltage at each point first, then look for where the signal disappears.', oneS: 'Check the water level of each section first, then look for where the wiggle breaks.',
        next: 'Replay the whole chapter, or move on to the next one.', labels: LBL() } }));
    S.push({
      sec: 'F Recap', title: 'Recap: how the amplifier grew', cam: cams.board,
      q: 'Look back: how did the amplifier grow step by step?',
      body: '<b>Transistor + R_C + V_CC</b> (base unconnected: cutoff) → <b>stand it up</b> (voltage = height) → <b>knob + R_B</b> (a little at the base, a lot at the collector: amplification, inversion) → <b>Q-point in the middle</b> (too little cuts off, too much saturates) → <b>R_B to V_CC</b> (drop the knob: fixed bias) → <b>signal source straight in: broken</b> → <b>C_1 blocks DC, passes AC</b> → <b>C_2 keeps only the signal</b> → <b>A_u = −β·R_C/r_be</b> → <b>load</b> → <b>distortion</b>.',
      bodyS: '<b>Pump + narrow tube + valve</b> → <b>stand it up</b> (water pressure = height) → <b>hand pump + narrow tube R_B</b> (a little at the control port, a big change at the collector) → <b>valve half open</b> → <b>R_B fed from the big pump</b> → <b>piston straight in: broken</b> → <b>rubber membrane C_1</b> → <b>rubber membrane C_2</b> → <b>gain</b> → <b>drain tube</b> → <b>clipping</b>.',
      one: 'Every new part answers a question left by the previous step.', next: 'Next chapter: the Q-point hates heat — how to keep it stable.',
      labels: LBL(), enter() { setup({ P: { base: false }, view: { flat: 1 } }); this.s = 0; },
      tick(t) {
        W.V.flat = 1 - seg(t, 0.3, 2);
        const plan = [[2.5, () => Object.assign(P, { base: true, VK: 0.88, isNew: 'VK' })], [5, () => Object.assign(P, { knob: false, RB: 560e3, isNew: 'RB' })], [7.5, () => Object.assign(P, { sig: true, c1: 'cap', isNew: 'C1' })], [10, () => Object.assign(P, { c2: true, isNew: 'C2' })], [12, () => { W.V.scope = 1; }]];
        while (this.s < plan.length && t > plan[this.s][0]) { plan[this.s][1](); this.s++; sync(); }
      }
    });
    return S;
  };
})();
