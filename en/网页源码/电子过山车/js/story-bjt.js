/* 第 2 章剧本：三极管怎样从一个 PN 结长出来。每步：上一步的问题 → 新零件 → 一句话 → 下一个问题 */
(function () {
  window.StoryB = function (W, ctx) {
    const sim = W.sim, V = W.V, L = SimB.C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
    const seg = (t, a, b) => ease((t - a) / (b - a));
    const THIN = -0.8, THICK = 6;
    const cams = {
      diode: { target: [-2.6, 2.0, 2.3], r: 30, th: 0, ph: 0.5 },
      all: { target: [-2.6, 2.0, 2.3], r: 30.5, th: 0, ph: 0.5 },
      chart: { target: [-2.0, 2.6, 1.0], r: 26, th: 0, ph: 0.34 },
      crysB: { target: [-1.6, 0.4, 0.8], r: 22, th: 0, ph: 0.75 }
    };
    function setup(o) {
      W.defaults(); Object.assign(V, o.view || {});
      sim.xJE = -2; sim.xJC = o.xJC == null ? THIN : o.xJC; sim.hasC = o.hasC !== false;
      sim.UBE = o.UBE || 0; sim.UCE = o.UCE == null ? 5 : o.UCE; sim.Tc = o.T == null ? 27 : o.T; sim.recOn = true; sim.frozen = false; sim.bend = 1;
      sim.reset(); W.hero = null; W.autoHero = false; W.autoLaunch = false;
      W.wireDots.forEach(d => d.m.visible = false); W.wireDots = [];
      if (o.warm) for (let i = 0; i < o.warm * 30; i++) sim.step(1 / 30);
      sim.events.length = 0; for (const k in sim.rate) sim.rate[k] = 0;
      W.cnt0 = Object.assign({}, sim.stats); W.info = ''; W.timeScale = o.speed || 1;
      W.chart.curves = []; W.chart.live = null; W.chart.scope = []; W.chartDirty = true;
      ctx.label('E', 'Emitter E (N-type, heavily doped)'); ctx.label('B', 'Base B (P-type)'); ctx.label('C', 'Collector C (N-type)');
      if (o.hero) { W.autoHero = true; W.autoLaunch = true; W.pickHero(); }
    }
    const fI = I => W.fmtI(I);
    const counts = () => { const s = sim.stats, d = k => s[k] - W.cnt0[k]; return { IE: d('IE'), IB: d('IB'), IC: d('IC'), rec: d('rec') }; };
    const S = [];
    const LB = ['E', 'B', 'C', 'jE', 'jC', 'bAxE', 'bump', 'cliff', 'hero'];
    const LC = ['vbb', 'vcc', 'rail', 'amE', 'amB', 'amC', 'flowC', 'flowB'];

    /* ================= 0 总览 ================= */
    S.push({
      sec: '0 Overview', title: 'A transistor in a circuit: a small current controls a large one',
      q: 'Forget the inside for now — what does a transistor do in a circuit?',
      body: 'A transistor has three legs: <b>base B, collector C, emitter E</b>. On the left, a small battery connects to the base through a switch and a resistor; on the right, a big battery connects to the collector through a lamp. Both paths share the emitter and return to the battery −.<br>With the switch open, <b>the lamp is off</b>. Close the switch and only <b>20 µA</b> flows into the base, yet <b>2 mA</b> flows through the collector, and the lamp lights. The two currents meet and leave through the emitter: <b>I_E = I_B + I_C</b>.',
      one: 'A small base current controls a large collector current.', next: 'What happens inside? Let’s go in and see.',
      hard: 'This is an ordinary small-power transistor with β = I_C/I_B = 100. Flipping the switch on and off uses the transistor as a “switch”; varying the base current continuously is “amplification”.',
      mis: 'The big collector current is “amplified” out of the base — in fact it comes from the big battery on the right; the base only controls it.',
      why: ['A diode only lets current through one way; it can’t make one small current direct another large current.', 'A few tens of microamps at the base can switch or control milliamps, even amps, at the collector.', 'Everyday: in RC cars and toys, a microcontroller drives motors and lamps through transistors. In industry: PLC transistor outputs drive small relays and solenoid coils.'],
      whyS: ['The pinball table from the last chapter only lets marbles through one way; it can’t use a small push to control a large flow.', 'A gentle push on the base side lets a big stream of marbles through on the collector side: a small force controls a big flow.', 'Everyday: in RC cars and toys, a little chip uses a transistor to switch motors and lamps. In factories: a PLC’s transistor output uses one to drive small relays and indicator lamps.'],
      note: 'Treat the lamp as a fixed resistor; “20 µA / 2 mA” is an illustrative figure based on β = 100 — every real transistor has its own β.',
      noteS: 'This step hasn’t started the analogy yet; you’re looking at the real circuit. The lamp is treated as a fixed resistor, and “20 µA / 2 mA” is only illustrative.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ UBE: 0, UCE: 5, view: { circuit: false, board: 0 } }); W.ov.show({ baseOn: false, k: 0 }); },
      tick(t) { const ph = t % 9, on = ph > 2.5 && ph < 8; W.ov.state.baseOn = on; W.ov.state.k = on ? Math.min(1, (ph - 2.5) / 0.8) : 0; }
    });
    S.push({
      sec: '0 Overview', title: 'Go inside the transistor',
      q: 'What happens inside? Let’s go in and see.',
      body: 'The camera pushes into the transistor in the circuit diagram: the real part is a <b>black half-cylinder</b>, with three legs <b>E, B, C</b> from left to right. Make the case transparent: inside is a small silicon crystal in three sections: the <b>emitter region</b> (connected to E), a very thin <b>base region</b> (connected to B), and the <b>collector region</b> (connected to C) — an <b>N-P-N sandwich</b>.<br>Everything that follows happens inside this crystal. Let’s start with the part you already know: the PN junction on the left.',
      one: 'Inside a transistor = an N-P-N sandwich crystal.', next: 'Start with what we know: what does the PN junction on the left look like?',
      mis: 'All three sections are the same thickness and equally “heavily doped”, so E and C can be swapped freely — actually the three sections are very different: the emitter region is the most heavily doped, the base region is very thin, and the collector region has the largest area (we’ll see why later).',
      note: 'The lead order E-B-C shown here is one common arrangement for small-power NPN transistors in TO-92 packages; other types differ, so check the datasheet.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ UBE: 0, UCE: 0, warm: 2, view: { circuit: false, board: 0 } }); W.ov.show({ dive: true, endCam: cams.crysB, onArrive: () => W.showStepLabels(['E', 'B', 'C', 'jE', 'jC']) }); }
    });

    /* ================= A 从二极管出发 ================= */
    S.push({
      sec: 'A Start with a Diode', title: 'Recap: a PN junction',
      q: 'Start with what we know: what does the PN junction on the left look like?',
      body: 'First take only the old friend from the last chapter: on the left <b>N-type</b> (orange ⊕ dopants, lots of electrons), on the right <b>P-type</b> (purple ⊖ dopants, lots of holes). On the energy board behind, the boundary is a <b>slope</b>; electrons have to climb it to go right. With no voltage applied, both sides live in peace.',
      one: 'The left half of a transistor is just an ordinary PN junction.', next: 'Apply forward bias — what happens after electrons rush into the P region?',
      hard: 'In this chapter the left N region is called the “emitter region”. It is doped much more heavily than the P region (an N⁺P junction), so under forward bias almost all the injection is electrons going left to right; holes injected from right to left can be neglected.',
      mis: 'With no voltage applied, the electrons in the N region keep flowing into the P region — the slope at the boundary blocks them: as many electrons climb right as roll left, so the net current is 0 (zero bias, as in the last chapter).',
      note: 'Simplification in this chapter: we only draw electrons injected from the emitter region into the base region and ignore the small fraction of holes injected from the base region into the emitter region.',
      labels: ['E', 'B', 'jE', 'bAxE', 'bump', 'vbb', 'rail', 'amE', 'amB', 'flowB'], cam: cams.diode,
      enter() { setup({ hasC: false, xJC: L, UBE: 0, warm: 2 }); ctx.label('B', 'P-type (later called the “base region”)'); ctx.label('E', 'N-type (later called the “emitter region”)'); }
    });
    S.push({
      sec: 'A Start with a Diode', title: 'Forward bias: electrons rush into the P region and fall into pits',
      q: 'Apply forward bias — what happens after electrons rush into the P region?',
      body: 'Connect the battery with <b>+ to P and − to N</b>: the slope is pressed down and electrons pour across in crowds. But once in the P region, electrons are the <b>minority</b>, surrounded by holes (red circles). They wander around looking for a spot, and <b>before they get far they fall into a hole</b> (a flash, called recombination). For each recombination, the battery has to take one electron out of the P terminal and supply a new hole — so both meters read the same: <b>as much flows in as flows out</b>.',
      one: 'Electrons injected into the P region eventually fall into holes.', next: 'What if something picked them up before they fell into a pit?',
      hard: 'Injected minority carriers diffuse and recombine as they go; their concentration decays as e^{−x/L_n}, where L_n is the diffusion length (tens of microns in silicon). Where it comes from: in every equal small step forward the same fraction of electrons falls into pits, so the survivors decrease exponentially.',
      mis: 'Once electrons get over the slope, that’s “conduction” and what happens later doesn’t matter — actually the diode current is set by how fast these electrons fall into pits in the P region.',
      note: 'The random walk of electrons in the P region is drawn as motion in a plane; in reality they diffuse in a three-dimensional crystal. The small stream of holes injected leftward from the P region isn’t drawn either.',
      labels: ['E', 'B', 'jE', 'bAxE', 'bump', 'vbb', 'rail', 'amE', 'amB', 'flowB', 'hero'], cam: cams.diode,
      enter() { setup({ hasC: false, xJC: L, UBE: 0, warm: 2, view: { counters: true, eRoute: true } }); ctx.label('B', 'P-type (later called the “base region”)'); ctx.label('E', 'N-type (later called the “emitter region”)'); },
      tick(t) { sim.UBE = 0.65 * seg(t, 0.8, 3.5); if (t > 3.5 && !W.autoHero) { W.cnt0 = Object.assign({}, sim.stats); W.autoHero = W.autoLaunch = true; W.pickHero(); } }
    });
    S.push({
      sec: 'A Start with a Diode', title: 'Attach another N region behind the P region',
      q: 'What if something picked them up before they fell into a pit?',
      body: 'Stick another piece of <b>N-type</b> behind the P region and the crystal becomes an <b>N-P-N</b> sandwich: an NPN transistor. Each of the three pieces has a name: <b>emitter region E</b> (emits electrons), <b>base region B</b> (sandwiched in the middle), and <b>collector region C</b> (collects electrons). Two boundaries: the <b>emitter junction</b> (E-B) and the <b>collector junction</b> (B-C). With no voltage applied, look at the board: electrons going left to right first <b>climb a step</b>, then <b>roll down a slope</b> — a <b>little hill</b>.',
      one: 'A transistor = two PN junctions back to back, a little hill on the board.', next: 'Forward-bias the emitter junction and reverse-bias the collector junction — can electrons get over the hill?',
      hard: 'The slope on the right is the built-in potential barrier of the collector junction, the same height as the emitter junction’s (both qV_bi), just pointing the other way.',
      mis: 'A transistor is just two diodes connected back to back in reverse — two discrete diodes in series can’t amplify. The key is that the middle P layer must be made in the same crystal and must be thin (we’ll see why later).',
      why: ['Last step: electrons injected into the P region eventually fall into pits and all become ordinary diode current.', 'Before they fall into a pit, a second junction picks them up and delivers them to another electrode (the collector).', 'Everyday: small-power amplifier transistors in radios and hearing aids. In industry: the output stage of proximity switches and photoelectric sensors.'],
      note: 'The “little hill” on the board plots only electron energy (the conduction-band edge); the energy line for holes isn’t drawn. Both junctions are drawn the same size, though a real collector junction is much larger.',
      labels: ['E', 'B', 'C', 'jE', 'jC', 'bAxE', 'bump', 'cliff'], cam: cams.all,
      enter() { setup({ hasC: false, xJC: THICK, UBE: 0, UCE: 0, warm: 2, view: { cReveal: 0, circuit: false } }); this.done = false; },
      tick(t) {
        V.cReveal = seg(t, 0.8, 3.2);
        if (t > 3.3 && !this.done) { this.done = true; sim.hasC = true; sim.fit(); sim.events.length = 0; Engine.audio.pop(); }
      }
    });
    S.push({
      sec: 'A Start with a Diode', title: 'Add two batteries: lower the small step, deepen the cliff',
      q: 'Forward-bias the emitter junction and reverse-bias the collector junction — can electrons get over the hill?',
      body: 'Connect two batteries, both using the emitter as the <b>common terminal</b> (that dark blue wire from before), which is why it’s called a <b>common-emitter connection</b>:<br>• The left battery sets <b>U_BE</b> (the base-to-emitter voltage) ≈ 0.65 V: the emitter junction is forward-biased, and the step on the left is <b>pressed down into a small step</b>;<br>• The right battery sets <b>U_CE</b> (the collector-to-emitter voltage) = 5 V: the collector junction is reverse-biased, and the slope on the right is <b>pulled down into a cliff</b>.<br>Electrons climb over the small step into the base region… but this base region is <b>very thick</b>, so most electrons <b>fall into pits</b> before reaching the edge of the cliff; only a few go off the cliff. Look at the three ammeters: <b>I_C is even smaller than I_B</b>.',
      one: 'The base region is too thick: most electrons fall into pits halfway, and the collector doesn’t collect much.', next: 'What if we made the base region very thin?',
      hard: 'With a thick base (W_B ≫ L_n), this “transistor” is just two diodes back to back: α = I_C/I_E ≈ e^{−W_B/L_n} is tiny, so there’s no amplification (it’s the exponential decay curve from the last step — how much is left by the time you reach W_B).',
      mis: 'Connect two batteries and the transistor amplifies — with a thick base it’s just two diodes back to back, I_C is even smaller than I_B, and nothing is amplified.',
      why: ['Last step: a sandwich alone, with no voltage, won’t get electrons over the step on the left.', 'The left battery gets electrons moving (emitter junction forward-biased); the right battery digs a cliff to catch them (collector junction reverse-biased).', 'Everyday: the first stage of a radio or microphone amplifier sets its bias first. In industry: the front-end amplifier of a sensor transmitter sets its bias first too.'],
      note: 'The two batteries are drawn connected directly across the two junctions, with no resistors; the “thick base” is only for comparison — real transistors aren’t made that way.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ xJC: THICK, UBE: 0, UCE: 0, warm: 2, view: { counters: true, eRoute: true } }); },
      tick(t) { sim.UBE = 0.65 * seg(t, 0.8, 3); sim.UCE = 0.65 * seg(t, 0.8, 3) + 4.35 * seg(t, 3, 5); if (t > 5 && !W.autoHero) { W.cnt0 = Object.assign({}, sim.stats); W.autoHero = W.autoLaunch = true; W.pickHero(); } }
    });

    /* ================= B 薄基区 ================= */
    S.push({
      sec: 'B Thin Base', title: 'Make the base thin: electrons don’t have time to fall into pits',
      q: 'What if we made the base region very thin?',
      body: 'Squeeze the base region down to <b>very thin</b> (less than 1 micron in real devices). After climbing over the small step, <b>before they can even touch a hole, electrons reach the edge of the cliff and tumble straight into the collector region</b> (with a “whoosh”). Electrons that fall off the cliff can never climb back; they simply flow away along the collector wire. Now look at the ammeters: <b>I_C suddenly becomes almost as large as I_E</b>, and I_B is only a tiny bit.',
      one: 'With a thin base, almost all electrons drop off the cliff and are collected by the collector region.', next: 'So what is that tiny leftover I_B?',
      hard: 'α = I_C/I_E ≈ 1 − W_B²/(2L_n²); the thinner the base, the closer α gets to 1. Where it comes from: electrons random-walk across the base region, and the time to random-walk across a width W_B is proportional to W_B², so the fraction that falls into pits along the way scales with W_B² too.',
      mis: 'The collector junction is reverse-biased, so no current should pass — reverse bias only blocks electrons “trying to climb from N to P”; electrons arriving from the base region are falling downward, and the deeper the cliff, the more readily they fall.',
      why: ['Last step: the base region is too thick, so most electrons fall into pits halfway and the collector doesn’t collect much.', 'Electrons reach the edge of the cliff before they have time to fall into pits, and the great majority are collected by the collector.', 'Everyday: amplifier transistors in hearing aids and radios. In industry: the current output stage of 4–20 mA transmitters.'],
      note: 'The “thin” in the picture is only relative: a real base region is less than 1 micron, far thinner than shown. The “whoosh” is just a hint that electrons are falling off the cliff.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ xJC: THICK, UBE: 0.65, UCE: 5, warm: 3, view: { eRoute: true } }); this.done = false; },
      tick(t) {
        if (t > 1 && t < 5) { sim.xJC = THICK + (THIN - THICK) * seg(t, 1, 5); sim.fit(); }
        if (t >= 5 && !this.done) { this.done = true; sim.xJC = THIN; sim.fit(); W.cnt0 = Object.assign({}, sim.stats); V.counters = true; W.autoHero = W.autoLaunch = true; W.pickHero(); }
      }
    });
    S.push({
      sec: 'B Thin Base', title: 'The minority that fall into pits = base current; that’s where β comes from',
      q: 'So what is that tiny leftover I_B?',
      body: 'A few electrons still <b>fall into holes</b> while crossing the thin base region. Each one that falls in uses up a hole in the base region, so the base battery has to take one electron out of the base region and supply a new hole — <b>that’s the base current I_B</b>.<br>So there is an iron law among the three meters: <b>I_E = I_B + I_C</b> (the electrons that came in either fell into a pit or went off the cliff).<br>And the ratio of those that “go off the cliff” to those that “fall into pits” is set by how thin the base is; it’s a roughly fixed number called the <b>current gain β = I_C / I_B</b>. Why is it fixed? Every electron has the same chance of falling into a pit while crossing the base; with more electrons setting out, the cliff-fallers and the pit-fallers grow in the same proportion.',
      why: ['Last step leaves a tiny leftover I_B; we need to explain how the three currents relate.', 'Knowing β lets you calculate I_C from I_B, and the other way round.', 'Everyday: a microcontroller in an RC car drives a motor through a transistor; pick the base resistor from I_C ÷ β. In industry: a PLC transistor output drives a solenoid coil, again picking the base resistor from β.'],
      one: 'I_E = I_B + I_C; β = I_C / I_B is set by the base-region structure.', next: 'So who controls how many electrons set out?',
      hard: 'Heavy emitter doping (high injection efficiency), a thin, lightly doped base (little recombination), and a large collector-junction area (collects them all) — these three are the structural requirements of a transistor. That’s why E and C can’t be swapped: swapped, β becomes much smaller.',
      mis: 'β is how much the base current “amplifies” to produce the collector current — I_B doesn’t generate I_C; both are the same batch of electrons starting from the emitter region, just taking different routes.',
      note: 'This demo transistor has β about 15 (so you can see the pit-falling happen); real small-power transistors usually have β = 100–300. Running at 3× speed.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.65, UCE: 5, warm: 3, speed: 3, hero: true, view: { eRoute: true } }); },
      tick() {
        const c = counts(), R = sim.real();
        W.info = `Count: set out <b>${c.IE}</b> = off the cliff <b>${c.IC}</b> + into pits <b>${c.rec}</b>${c.rec ? `, ratio ≈ <b>${(c.IC / c.rec).toFixed(1)}</b>` : ''}<br>Actual readings: I_E ${fI(R.IE)} = I_C ${fI(R.IC)} + I_B ${fI(R.IB)}, β = <b>${(R.IC / R.IB).toFixed(0)}</b>`;
      }
    });

    /* ================= C 谁控制谁 ================= */
    S.push({
      sec: 'C What Controls What?', title: 'U_BE controls the small step: exponential control',
      q: 'So who controls how many electrons set out?',
      body: 'The number of electrons setting out depends only on <b>how high the small step is</b>, and the step height is set by <b>U_BE</b>. As in the last chapter, lower the step a little and the electrons getting over it <b>multiply</b> (tenfold per 60 mV) — because higher-energy electrons are rarer, so lowering the step a bit lets a proportional extra slice of electrons reach its top. And I_B and I_C come from splitting the same batch of electrons in a fixed ratio, so they <b>both</b> change exponentially, while <b>their ratio β stays almost constant</b>. Below, U_BE is raised step by step; watch the table.',
      one: 'U_BE controls how many set out; β sets the split ratio.', next: 'What about U_CE? What happens if the cliff gets deeper?',
      hard: 'i_C ≈ I_S·e^{u_BE/U_T}, i_B = i_C/β. So the input characteristic i_B–u_BE is just a diode curve.',
      mis: 'A transistor is “base current controlling collector current”, so I_B is the cause — physically, U_BE determines both at once; circuit analysis often takes I_B as the input just because the two are proportional, which is convenient.',
      note: 'The temperature in the animation is turned up, so the counts grow less steeply than in a real device; the three right-hand columns of the table are values for a real device.',
      why: ['Last step: β only governs how they split; we still need something that decides how many electrons set out in total.', 'Change U_BE a little and the current changes by a factor — this is the “handle” that controls the transistor.', 'Everyday: in a microphone amplifier, the signal is superimposed on U_BE and amplified; estimates usually take U_BE ≈ 0.7 V for silicon. In industry: the front-end amplifier of a sensor transmitter superimposes its signal on U_BE in the same way.'],
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.55, UCE: 5, warm: 3, speed: 2, hero: true }); this.st = [0.55, 0.6, 0.65, 0.7]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(3, Math.floor(t / 12)); const cnt = () => sim.stats.IE;
        if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE, c0: cnt(), t0: t }; }
        const r = this.rows[k]; r.rate = Math.max(0, (cnt() - r.c0) / Math.max(1, t - r.t0)); r.R = sim.real();
        W.info = '<table class="stair"><tr><th>U_BE</th><th>Animation: set out per second</th><th>Actual I_B</th><th>Actual I_C</th><th>β</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(2)} V</td><td>${x.rate.toFixed(1)}</td><td>${fI(x.R.IB)}</td><td>${fI(x.R.IC)}</td><td>${(x.R.IC / x.R.IB).toFixed(0)}</td></tr>`).join('') + '</table>';
      }
    });
    S.push({
      sec: 'C What Controls What?', title: 'Raise U_CE and I_C barely changes: constant current', g: { q: 'With I_B fixed, raise U_CE from 2 V to 6 V (three times as much). What happens to I_C?', o: ['Almost unchanged', 'It also becomes about three times as large: more voltage means more current', 'It gets smaller: the transistor swallows all the voltage'], a: 0, why: 'Whether electrons can set out is decided by U_BE (the small step); U_CE only digs the cliff deeper, and the number falling off doesn’t change. So I_C hardly changes with U_CE, and the collector behaves like a constant-current source — completely unlike a resistor, where “more voltage means more current”.' },
      q: 'What about U_CE? What happens if the cliff gets deeper?',
      body: 'Hold U_BE fixed and slowly raise U_CE from 1 V to 5 V. On the board the <b>cliff gets deeper and deeper</b>, yet the number of electrons falling off <b>hardly changes</b> — once an electron reaches the edge of the cliff it will fall, and a deeper cliff doesn’t make more electrons set out. How many set out is decided by the small step.<br>So in this region the collector behaves like a <b>constant-current source</b> (the current is the same no matter what voltage is across it): I_C is set by U_BE (or I_B) and <b>hardly changes with U_CE</b>. This is called the <b>forward-active region</b>.',
      one: 'In the forward-active region, I_C depends only on U_BE, not on U_CE.', next: 'What happens if U_CE is too small and the cliff disappears?',
      hard: 'In reality, raising U_CE widens the collector-junction depletion layer and effectively thins the base, so I_C increases slightly; this is base-width modulation (the Early effect): i_C ≈ I_S e^{u_BE/U_T}(1 + u_CE/U_A).',
      mis: 'The higher the collector voltage, the more electrons get “sucked” off — electrons fall off as soon as they reach the edge of the cliff; extra voltage only makes the cliff deeper.',
      why: ['Last step covered only how U_BE controls setting out; we don’t yet know whether the voltage on the collector side matters.', 'I_C doesn’t change with U_CE, so the collector is like a constant-current source: no matter how the external circuit divides the voltage, U_BE decides the current.', 'Everyday: LED constant-current drivers use this property of transistors too. In industry: the current output stage of 4–20 mA transmitters, whose current doesn’t change with the load.'],
      note: 'In the animation the number falling off the cliff doesn’t change at all; in a real device I_C rises slightly as U_CE increases (the Early effect — see “Show formulas”).',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.65, UCE: 1, warm: 3, hero: true }); },
      tick(t) { sim.UCE = 1 + 4 * seg(t, 1, 9); const R = sim.real(); W.info = `U_CE = <b>${sim.UCE.toFixed(2)} V</b> · Actual I_C = <b>${fI(R.IC)}</b> · I_B = ${fI(R.IB)}`; }
    });
    S.push({
      sec: 'C What Controls What?', title: 'Saturation: the cliff gets shallow and electrons climb back', g: { q: 'Lower U_CE all the way to about 0.2 V. Does I_C still equal β·I_B?', o: ['No — I_C is smaller than β·I_B, limited by the external circuit', 'Yes, β is a fixed parameter of the transistor', 'Bigger than β·I_B'], a: 0, why: 'The cliff is too shallow for the collector junction to catch electrons; I_C no longer obeys I_B and is only as large as the external circuit (supply and resistors) allows. I_C = β·I_B holds only in the forward-active region — here the transistor is like a closed switch, called saturation.' },
      q: 'What happens if U_CE is too small and the cliff disappears?',
      body: 'Lower U_CE below 0.2 V. Now the collector region’s potential is already <b>below</b> the base region’s (U_BC > 0), so the collector junction also becomes <b>forward-biased</b>: the cliff turns shallow, and electrons on the collector side can <b>climb back into the base region</b>. The two streams of electrons push against each other; I_C no longer follows I_B, and <b>I_C < β·I_B</b>. This is the <b>saturation region</b>: the transistor is like a <b>closed switch</b>, with only a few tenths of a volt left between C and E.',
      one: 'Saturation: both junctions are forward-biased and I_C is no longer controlled by I_B.', next: 'Conversely, what if U_BE is too small?',
      hard: 'The saturation voltage U_CE(sat) is about 0.1–0.3 V for small-power transistors. The edge-of-saturation condition is u_CE = u_BE (that is, u_BC = 0).',
      mis: 'Saturation means the current has grown until it’s “saturated” — saturation means I_C stops increasing with I_B because U_CE is too small, not that the current has hit an upper limit.',
      why: ['The constant current of the last step needs a deep enough cliff; when U_CE is too small, the cliff can’t hold up.', 'In saturation only a few tenths of a volt remain between C and E; the transistor is a “closed switch”.', 'Everyday: in RC cars and toys, a microcontroller turns lamps and motors on through transistors; “on” means saturation. In industry: a PLC transistor output drives relay coils and indicator lamps; “on” means saturation.'],
      note: 'The animation only shows electrons climbing back from the collector region; it doesn’t show the stream of holes from the base region into the collector region. In saturation, extra electrons also pile up in the base region, so turning off from saturation takes a little longer.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.66, UCE: 3, warm: 3, hero: true }); },
      tick(t) { sim.UCE = 3 - 2.92 * seg(t, 1, 7); const R = sim.real(); W.info = `U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_C = <b>${fI(R.IC)}</b> · β·I_B = ${fI(R.IB * sim.beta())} · ratio I_C/I_B = <b>${(R.IC / R.IB).toFixed(1)}</b>`; }
    });
    S.push({
      sec: 'C What Controls What?', title: 'Cutoff: the small step is too high; nobody sets out',
      q: 'Conversely, what if U_BE is too small?',
      body: 'Lower U_BE below 0.3 V. The small step almost returns to the original high slope, and <b>hardly any electrons can get over it</b> (the little blue one rushes up and slides back down). If nobody sets out, nobody falls into a pit or goes off the cliff: <b>I_B ≈ 0, I_C ≈ 0</b>. The transistor is like an <b>open switch</b>; this is the <b>cutoff region</b>.',
      one: 'Cutoff: the emitter junction isn’t forward-biased enough; all three currents are ≈ 0.', next: 'Try the three regions yourself.',
      hard: 'At cutoff the collector has only the leakage current I_CEO = (1+β)I_CBO; it’s on the order of nA for silicon transistors and much larger for germanium ones.',
      mis: 'Any U_BE above 0 gives a noticeable current — current varies exponentially with U_BE; at 0.3 V it’s negligibly small, and a silicon transistor needs 0.6–0.7 V to conduct noticeably.',
      why: ['A switch needs an “open” as well as a “closed”: what happens when U_BE is too small?', 'At cutoff all three currents are about 0, and the transistor is an “open switch”.', 'Everyday: toy buzzers and RC-car lamps shut off when the IO output goes low. In industry: a PLC transistor output turns off and the solenoid coil loses power.'],
      note: '“Below 0.3 V” is only a rough boundary; real current falls exponentially and continuously with U_BE — there’s no sharp switching point.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.65, UCE: 5, warm: 3, hero: true }); },
      tick(t) { sim.UBE = 0.65 - 0.4 * seg(t, 1, 5); const R = sim.real(); W.info = `U_BE = <b>${sim.UBE.toFixed(2)} V</b> · I_B = <b>${fI(R.IB)}</b> · I_C = <b>${fI(R.IC)}</b>`; }
    });
    S.push({
      sec: 'C What Controls What?', title: 'Try it yourself: the circuit diagram from the start', play: 'C',
      q: 'Hands on: go back to the circuit diagram from the start and turn the supplies yourself.',
      body: 'The circuit now is exactly the same as the diagram at the start: <b>V_BB</b> goes through a switch and <b>R_B</b> to the base, <b>V_CC</b> goes through a <b>lamp</b> to the collector, and the emitter is the common terminal. What you turn is the <b>external supplies and resistors</b>; the transistor’s U_BE and U_CE are “worked out” by the circuit itself — that’s how it is in a real circuit.<br>Try: ① open the switch → cutoff, lamp off; ② slowly raise V_BB → forward-active region, the lamp gets brighter; ③ keep raising V_BB → the lamp stops brightening and U_CE drops to a few tenths of a volt → saturation; ④ switch the base region to thick and watch I_C drop below I_B, with the lamp barely lit.',
      one: 'The external supplies and resistors set the operating point; the transistor itself “settles” into the forward-active region, saturation, or cutoff.', next: 'Next: plot these readings as characteristic curves.',
      hard: 'Base loop: V_BB = I_B·R_B + U_BE; collector loop: V_CC = I_C·R_C + U_CE (R_C is the lamp). Saturation condition: β·I_B·R_C > V_CC − U_CE(sat).',
      mis: 'The larger V_BB, the brighter the lamp forever — no: the lamp can get at most V_CC minus a few tenths of a volt, and once the transistor saturates the current is limited by R_C.',
      note: 'Demo transistor β ≈ 16 (real ones 100–300); the lamp is calculated as a fixed 2 kΩ resistor; the transistor currents use the Ebers–Moll model.',
      labels: LB.concat(LC, ['rb', 'lampL']), cam: cams.all,
      enter() { setup({ UBE: 0.65, UCE: 4, warm: 2, hero: true, view: { full: true } }); Object.assign(W.circ, { VBB: 2, RB: 22e3, VCC: 6, RC: 2e3, sw: true }); W.solve(); },
      tick() {
        W.solve(); const R = sim.real(), st = R.IC < 1e-6 ? 'Cutoff (lamp off)' : sim.UBC() > 0 ? 'Saturation (lamp at its brightest; raising V_BB further doesn’t change it)' : 'Forward-active (I_C ≈ β·I_B)';
        W.info = `U_BE = <b>${sim.UBE.toFixed(3)} V</b> · U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_B = ${fI(R.IB)} · I_C = ${fI(R.IC)}<br>Status: <b>${st}</b>`;
      },
      knobs: [
        { type: 'chips', label: 'Switch S', opts: [['on', 'Closed'], ['off', 'Open']], cur: () => W.circ.sw ? 'on' : 'off', on: v => { W.circ.sw = v === 'on'; } },
        { k: 'VBB', label: 'V_BB', min: 0, max: 5, step: 0.05, get: () => W.circ.VBB, set: v => W.circ.VBB = v, fmt: v => v.toFixed(2) + ' V' },
        { k: 'RB', label: 'R_B', min: 5, max: 200, step: 1, get: () => W.circ.RB / 1e3, set: v => W.circ.RB = v * 1e3, fmt: v => v.toFixed(0) + ' kΩ' },
        { k: 'VCC', label: 'V_CC', min: 0, max: 12, step: 0.1, get: () => W.circ.VCC, set: v => W.circ.VCC = v, fmt: v => v.toFixed(1) + ' V' },
        { type: 'chips', label: 'Base region', opts: [['thin', 'Thin'], ['thick', 'Thick']], cur: () => sim.xJC < 0 ? 'thin' : 'thick', on: v => { sim.xJC = v === 'thin' ? THIN : THICK; sim.fit(); W.hero = null; } },
        { k: 'Tc', label: 'Temperature', min: -20, max: 120, step: 1, fmt: v => v + ' °C' },
        { k: 'speed', label: 'Playback speed', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= D 从电子到曲线 ================= */
    /* 按等间距的 I_B（15/30/45/60 µA）反推 U_BE，曲线才像课本上那样等距 */
    function ubeFor(IB) { let lo = 0.4, hi = 0.72; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (iAt(m, 5).IB < IB) lo = m; else hi = m; } return (lo + hi) / 2; }
    let curveSet = null; const curves = () => curveSet || (curveSet = [15e-6, 30e-6, 45e-6, 60e-6].map(ubeFor));
    function iAt(ube, uce) { const a = sim.UBE, b = sim.UCE; sim.UBE = ube; sim.UCE = uce; const R = sim.real(); sim.UBE = a; sim.UCE = b; return R; }
    S.push({
      sec: 'D From Electrons to Curves', title: 'How the output characteristic curves are drawn',
      q: 'If we plot these readings, what shape do we get?',
      body: 'Replace the energy board with a <b>recording sheet</b>. Fix a U_BE (which fixes an I_B) and sweep U_CE from 0 to 5 V, noting I_C at each moment: you trace one line. Change U_BE and sweep another.<br>Each line <b>rises steeply at first</b> (saturation region, before the cliff has formed) → <b>then is almost flat</b> (forward-active region, constant current). The spacing between lines is set by β; the lowest one, hugging the horizontal axis, is the <b>cutoff region</b>.',
      one: 'Output characteristic = one “steep then flat” line for each I_B.', next: 'With lines this flat, how do we amplify a signal?',
      hard: 'Each line tilts up slightly, and the extended lines meet the horizontal axis on the negative side at −U_A (the Early voltage, typically tens to hundreds of volts).',
      mis: 'The “saturation region” is at the top of the curves, where the current is largest — the saturation region is the short steep part on the left of each line (small U_CE); the largest currents are actually in the forward-active region.',
      why: ['Last step: the readings for the three regions are scattered here and there; we need one graph that shows them all at a glance.', 'Read I_C directly off the graph for any I_B and U_CE, and see which region the transistor is in.', 'Everyday: pick an operating point on the graph when designing a radio or hearing-aid amplifier. In industry: when designing the front-end amplifier of a sensor transmitter, check the transistor datasheet’s output characteristic curves first.'],
      note: 'Four lines are drawn at equally spaced I_B values (15/30/45/60 µA), so the lines are equally spaced too; real curves differ from transistor to transistor, and the whole family shifts when temperature changes.',
      labels: ['vbb', 'vcc', 'amE', 'amB', 'amC'], cam: cams.chart,
      enter() { setup({ UBE: 0.6, UCE: 0, warm: 2, view: { chartMode: 'curve' } }); W.chart.ymax = iAt(curves()[3], 5).IC * 1.2; this.k = -1; },
      tick(t) {
        V.board = 1 - seg(t, 0.3, 1.8); V.chart = seg(t, 1.2, 2.6);
        if (t < 2.6) return;
        const curveSet = curves(), T = 6, k = Math.min(curveSet.length - 1, Math.floor((t - 2.6) / T)), u = Math.min(1, (t - 2.6 - k * T) / (T - 0.6));
        if (k !== this.k) { this.k = k; sim.UBE = curveSet[k]; W.chart.curves[k] = { label: 'I_B = ' + fI(iAt(curveSet[k], 5).IB), pts: [] }; }
        sim.UCE = 5 * u * u; const R = sim.real(); const cv = W.chart.curves[k]; if (u < 1) cv.pts.push([sim.UCE, R.IC]); W.chart.live = [sim.UCE, R.IC];
        W.info = `U_BE = <b>${sim.UBE.toFixed(2)} V</b> · U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_C = <b>${fI(R.IC)}</b>`;
      }
    });
    S.push({
      sec: 'D From Electrons to Curves', title: 'Amplification: a small wiggle at the base, a big one at the collector',
      q: 'With lines this flat, how do we amplify a signal?',
      body: 'Let U_BE <b>wiggle gently by ±8 mV</b> around 0.64 V (that’s the small signal we want to amplify). The small step rises and falls with it, so more and fewer electrons set out; I_B and I_C wiggle together, and <b>the wiggle in I_C is β times the wiggle in I_B</b> (the same batch of electrons split in a fixed ratio, so the wiggles split in the same ratio too). On the oscilloscope, β times i_B (solid line) lies exactly on top of i_C (dashed line).<br>Put a resistor in series with the collector and this large wiggling current becomes a large wiggling voltage — that’s the <b>common-emitter amplifier</b>, the subject of Chapter 4.',
      one: 'A small change in u_BE → a small change in i_B → a change in i_C that is β times as large.', next: 'Replay: how the transistor grew step by step.',
      hard: 'For small signals, Δi_C = g_m·Δu_BE with g_m = I_C/U_T; and Δi_C = β·Δi_B, so r_be = β/g_m = βU_T/I_C. Where it comes from: the slope of the exponential I_S·e^{u/U_T} is exactly itself divided by U_T, hence g_m = I_C/U_T.',
      mis: 'The transistor generates energy by itself — the amplified energy comes from the collector battery V_CC; the transistor is only a “valve” controlled by U_BE.',
      why: ['Real signals (microphones, antennas, sensors) are often only a few millivolts — not enough to drive a speaker or a meter movement.', 'Turn a tiny change in u_BE into a collector-current change β times as large.', 'Everyday: microphone preamplifiers, radios, and the first stage of hearing aids. In industry: the front-end amplifier of a sensor transmitter.'],
      note: 'Only currents are plotted on the oscilloscope; to get voltage amplification you also need a resistor in series with the collector (Chapter 4). ±8 mV is small enough that the waveform stays sinusoidal; wiggle much more and the exponential relationship distorts the waveform (distortion).',
      labels: LB.concat(['vbb', 'vcc', 'amB', 'amC']), cam: cams.chart,
      enter() { setup({ UBE: 0.64, UCE: 5, warm: 3, hero: true, view: { board: 0, chart: 1, chartMode: 'scope' } }); const R = sim.real(); W.chart.betaDraw = R.IC / R.IB; this.ts = 0; },
      tick(t) {
        sim.UBE = 0.64 + 0.008 * Math.sin(2 * Math.PI * t / 4);
        if (t - this.ts > 0.05) { this.ts = t; const R = sim.real(); W.chart.scope.push([t, R.IC, R.IB]); if (W.chart.scope.length > 300) W.chart.scope.shift(); }
        const R = sim.real(); W.info = `u_BE = <b>${(sim.UBE * 1000).toFixed(0)} mV</b> · i_B = ${fI(R.IB)} · i_C = <b>${fI(R.IC)}</b>`;
      }
    });

    /* ================= E 回放 ================= */
    S.push({
      sec: 'E Recap', title: 'Replay: how the transistor grew',
      q: 'Looking back: how did the transistor grow step by step?',
      body: '<b>A PN junction</b> (under forward bias, electrons inject into the P region and eventually fall into pits) → <b>attach another N region behind it</b> (two junctions, a little hill on the board) → <b>two batteries</b> (lower the small step, deepen the cliff) → <b>make the base thin</b> (electrons go off the cliff before they can fall into pits) → <b>the few that fall into pits = I_B</b> (I_E = I_B + I_C, β = I_C/I_B) → <b>U_BE controls how many set out</b> (exponential) → <b>the cliff controls collection</b> (constant current; too shallow and it saturates) → <b>plot the curves</b> (output characteristic).',
      one: 'Each new piece answers a question left open by the previous step.', next: 'Next chapter: field-effect transistors — using a voltage to “attract” a channel of electrons.',
      labels: ['E', 'B', 'C', 'jE', 'jC', 'bump', 'cliff'], cam: cams.all,
      enter() { setup({ hasC: false, xJC: THICK, UBE: 0, UCE: 0, warm: 2, view: { cReveal: 0, circuit: false } }); this.s = 0; this.cam2 = false; },
      tick(t) {
        V.cReveal = seg(t, 0.5, 2);
        if (t > 2 && this.s === 0) { this.s = 1; sim.hasC = true; sim.fit(); V.circuit = true; }
        if (this.s >= 1 && t < 6) { sim.UBE = 0.65 * seg(t, 2.2, 3.5); sim.UCE = 0.65 * seg(t, 2.2, 3.5) + 4.35 * seg(t, 3.5, 5); }
        if (t > 6 && t < 9) { sim.xJC = THICK + (THIN - THICK) * seg(t, 6, 9); sim.fit(); }
        if (t > 9.2 && this.s === 1) { this.s = 2; W.autoHero = W.autoLaunch = true; W.pickHero(); }
        if (t > 13 && !this.cam2) { this.cam2 = true; ctx.goCam(cams.chart); }
        if (t > 13) { V.board = 1 - seg(t, 13, 14.5); V.chart = seg(t, 14, 15.5); if (this.s === 2) { this.s = 3; W.chart.ymax = iAt(curves()[3], 5).IC * 1.2; W.chart.curves = curves().map(u => ({ label: 'I_B = ' + fI(iAt(u, 5).IB), pts: Array.from({ length: 80 }, (_, i) => { const x = 5 * Math.pow(i / 79, 1.6); return [x, iAt(u, x).IC]; }) })); W.chartDirty = true; } }
      }
    });
    S.setup = setup; S.cams = cams; S.THIN = THIN; S.THICK = THICK; S.iAt = iAt;
    return S;
  };
})();
