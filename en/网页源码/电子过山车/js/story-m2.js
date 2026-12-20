/* 第 2 章 软核：弹珠滑道。phys = 对应硬核的步骤（从 0 数）。和硬核共用同一个三极管仿真。 */
(function () {
  window.StoryM2 = function (W, M, ctx, P) {
    const sim = W.sim, V = M.V, setup = P.setup, THIN = P.THIN, THICK = P.THICK, L = SimB.C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    const fI = I => W.fmtI(I);
    const cams = {
      slide: { target: [-0.8, -0.9, 1.0], r: 25.5, th: 0, ph: 0.42 },
      low: { target: [-0.8, -0.7, 1.2], r: 24.5, th: 0, ph: 0.26 },
      wide: { target: [-0.8, -1.2, 2.0], r: 27.5, th: 0, ph: 0.4 },
      cmp: { target: [-1.6, 0.8, -2.6], r: 32, th: 0, ph: 0.4 }
    };
    /* 先用硬核的方式设好仿真（同一个 sim），再设比喻场景 */
    function mset(o, mv) { setup(Object.assign({ warm: 2 }, o)); W.V.circuit = false; W.V.board = 0; M.defaults(); Object.assign(V, mv || {}); M.compare = 0; M.resetCounts(); ctx.label('bB', 'Narrow bridge: pits in the deck (base region B)'); }
    const S = [], wrap = (i, x) => Object.assign({}, P[i], { phys: [i] }, x || {});
    const BL = ['bE', 'bB', 'bC', 'bBump', 'bCliff', 'bJ1', 'bJ2', 'bHero'];

    /* ================= 0 总览 ================= */
    S.push(wrap(0));
    S.push({
      sec: '0 Overview', title: 'Go inside: there’s a marble slide', phys: [1],
      q: 'What happens inside? Let’s go in and see.',
      body: 'Zoom in on the transistor and the case turns transparent. As in the last chapter, picture a <b>wooden marble slide</b> inside:<br>• On the left, a <b>launching platform</b> (emitter region E) piled with <b>marbles</b> (electrons)<br>• In the middle, a <b>narrow bridge</b> (base region B) with some <b>pits</b> (holes) in its deck<br>• On the right, a <b>cliff</b>, with a <b>collecting platform</b> (collector region C) below it<br>Height is still marble energy. Below we start from the diode of the last chapter and build it piece by piece.',
      one: 'Inside a transistor ≈ launching platform → narrow bridge → cliff → collecting platform.', next: 'First look at only the left half: it’s exactly like the diode from the last chapter.',
      mis: 'The three platforms are about the same size and freely interchangeable — actually they are very different: the launching platform has the most marbles, the narrow bridge is very short, and the collecting platform is the widest.',
      note: 'The shape of the slide is the very line on the hard-core energy board.',
      labels: [], cam: cams.slide,
      enter() { mset({ UBE: 0.65, UCE: 5, warm: 2, hero: true }, { gate: true }); W.ov.show({ dive: true, endCam: cams.slide, onArrive: () => W.showStepLabels(['bE', 'bB', 'bC', 'bBump', 'bCliff']) }); }
    });

    /* ================= 1 从二极管出发 ================= */
    S.push({
      sec: '1 Start with a Diode', title: 'The left half is just the diode from the last chapter', phys: [2, 3],
      q: 'First look at only the left half: it’s exactly like the diode from the last chapter.',
      body: 'On the left is the <b>launching platform</b> (N) full of marbles; on the right is the <b>P platform</b> full of pits; the slope between them is the diode from the last chapter.<br>Use <b>jack ①</b> to lower the P platform (forward connection, applying U_BE, the base-to-emitter voltage): the slope becomes a <b>small step</b>, and marbles cross in crowds.<br>But the P platform is full of pits, so marbles <b>fall into a pit</b> before they get far. The road worker quickly patches in a new pit: <b>every patch lets one more unit of base current flow</b>.',
      one: 'Marbles that get over the small step eventually fall into pits on the P platform; the road worker’s patches = current.', next: 'What if something picked them up before they fell into a pit?',
      mis: 'Once a marble gets over the step it’s “through” — the diode current actually depends on how quickly marbles fall into pits on the P platform.',
      note: 'Where the analogy falls short: the road worker patching pits is really the base wire carrying away extra electrons and supplying holes back.',
      labels: ['bE', 'bBump', 'bJ1', 'bWorker', 'bHero', 'bMarble', 'bPit'], cam: cams.slide,
      enter() { mset({ hasC: false, xJC: L, UBE: 0, UCE: 0, warm: 2 }, { gate: true }); ctx.label('bB', 'P platform: lots of pits (later called the base region)'); this.go = false; },
      tick(t) { sim.UBE = 0.65 * seg(t, 0.8, 3.5); if (t > 3.5 && !this.go) { this.go = true; M.resetCounts(); W.autoHero = W.autoLaunch = true; W.pickHero(); } }
    });
    S.push({
      sec: '1 Start with a Diode', title: 'Attach a cliff after the P platform', phys: [4],
      q: 'What if something picked up the marbles before they fell into pits?',
      body: 'At the end of the P platform, attach a <b>downward ramp</b> and then another <b>collecting platform</b> (another N piece). The slide becomes: <b>launching platform → small step → P platform → downward slope → collecting platform</b>.<br>Under the collecting platform is jack ②: lower it and the slope gets steeper and deeper, turning into a <b>cliff</b>.',
      one: 'A transistor = two diodes back to back: one step up, one cliff down.', next: 'With the two jacks in place, can the marbles reach the collecting platform?',
      why: ['Marbles that get over the small step eventually fall into pits on the P platform, wasted for nothing.', 'Before they fall into pits, catch them on a downward slope and send them down another route.', 'Everyday: the little three-legged black beans on RC-car and radio boards.｜In factories: the transistors inside PLC transistor outputs and proximity-switch output stages all have this “one step + one cliff” inside.'],
      mis: 'Soldering two diodes back to back makes a transistor — no: the middle P platform must be one and the same piece, and it must be very short.',
      note: 'Where the analogy falls short: the real “slope” is the electric field at the second PN junction, not a wooden board.',
      labels: BL, cam: cams.slide,
      enter() { mset({ hasC: false, xJC: THICK, UBE: 0, UCE: 0, warm: 2, view: { cReveal: 0 } }, {}); this.done = false; },
      tick(t) { W.V.cReveal = seg(t, 0.8, 3.2); if (t > 3.3 && !this.done) { this.done = true; sim.hasC = true; sim.fit(); sim.events.length = 0; Engine.audio.pop(); } }
    });
    S.push({
      sec: '1 Start with a Diode', title: 'Two jacks: lower the small step, deepen the cliff', phys: [5],
      q: 'With the two jacks in place, can the marbles reach the collecting platform?',
      body: 'Lower jack ① (U_BE ≈ 0.65 V): the small step gets lower and marbles set out in crowds.<br>Lower jack ② (U_CE = 5 V, the collector-to-emitter voltage): the collecting platform drops very low, and the cliff gets tall and steep.<br>But this bridge is <b>very long</b> (the base region is thick), so most marbles <b>fall into pits</b> before reaching the cliff’s edge, and only a few go off the cliff. Look at the counters: <b>more fall into pits than go off the cliff</b>.',
      one: 'The bridge is too long: most marbles fall into pits halfway and the collecting platform doesn’t get much.', next: 'What if we made the bridge very short?',
      why: ['With the slide assembled and the jacks untouched, marbles can’t get over the step on the left.', 'Jack ① gets the marbles moving; jack ② digs the cliff deep to catch them.', 'Everyday: the transistor inside a radio or hearing aid once it’s powered.｜In factories: the transistor inside a proximity switch or photoelectric sensor output stage, once powered — the two “jacks” are first set to positions like these.'],
      mis: 'Lower both jacks and the transistor amplifies — with a bridge this long, most marbles fall into pits, fewer go off the cliff than fall into pits, and nothing is amplified.',
      note: 'Where the analogy falls short: the “long bridge” is only for comparison; real transistor base regions are all made very thin.',
      labels: BL.concat(['bWorker']), cam: cams.slide,
      enter() { mset({ xJC: THICK, UBE: 0, UCE: 0, warm: 2 }, { gate: true }); this.go = false; },
      tick(t) { sim.UBE = 0.65 * seg(t, 0.8, 3); sim.UCE = 0.65 * seg(t, 0.8, 3) + 4.35 * seg(t, 3, 5); if (t > 5 && !this.go) { this.go = true; M.resetCounts(); W.autoHero = W.autoLaunch = true; W.pickHero(); } }
    });

    /* ================= 2 窄桥 ================= */
    S.push({
      sec: '2 Narrow Bridge', title: 'Shorten the bridge: marbles go off the cliff before they can fall into pits', phys: [6],
      q: 'What if we made the bridge very short?',
      body: 'Shrink the bridge to <b>very short</b> (a real base region is less than 1 micron). Marbles get over the small step and reach the cliff’s edge <b>before touching a pit</b>, tumble down, land on the collecting platform, and can never climb back.<br>Why does a short bridge work? Marbles roll around on the bridge; the longer they stay, the more likely they meet a pit. Shorten the bridge and they reach the cliff’s edge after only a few rolls.<br>Now the counters show <b>far more going off the cliff than falling into pits</b>.',
      one: 'With a short bridge, almost all marbles go off the cliff.', next: 'So what use is that small fraction that still falls into pits?',
      why: ['The bridge is too long: most marbles fall into pits halfway and the collecting platform doesn’t get much.', 'With a shorter bridge, marbles reach the cliff’s edge before falling into pits, and almost all are collected by the collecting platform.', 'Everyday: the transistors in radios and hearing aids.｜In factories: the transistor inside a PLC transistor output — the “bridge” is hundreds of times thinner than a hair, and only very precise processes can make it.'],
      note: 'Where the analogy falls short: real electrons random-walk (diffuse) to the edge of the collector junction and are pulled across by the electric field there; the “cliff” is really an electric field.',
      mis: 'The cliff side is connected “the other way”, so marbles can’t get through — reverse bias only blocks marbles climbing upward; marbles arriving from the bridge are going downward, and the deeper the cliff, the more readily they fall.',
      labels: BL.concat(['bWorker']), cam: cams.slide,
      enter() { mset({ xJC: THICK, UBE: 0.65, UCE: 5, warm: 3 }, {}); this.done = false; },
      tick(t) {
        if (t > 1 && t < 5) { sim.xJC = THICK + (THIN - THICK) * seg(t, 1, 5); sim.fit(); }
        if (t >= 5 && !this.done) { this.done = true; sim.xJC = THIN; sim.fit(); M.resetCounts(); V.gate = true; W.autoHero = W.autoLaunch = true; W.pickHero(); }
      }
    });
    S.push({
      sec: '2 Narrow Bridge', title: 'The road worker’s patches = base current; that’s where β comes from', phys: [7],
      q: 'So what use is that small fraction that still falls into pits?',
      body: 'A few marbles still <b>fall into pits</b> on the bridge. Each time one falls in, the road worker patches a new pit, and that’s the <b>base current I_B</b>.<br>Marbles that set out either go off the cliff (I_C) or fall into pits (I_B): the total that set out, I_E, is just the two added together.<br>How short the bridge is sets the “off the cliff : into pits” ratio, and that ratio is the <b>current gain β</b>. Every marble has the same chance of falling into a pit while crossing the bridge, so it’s roughly fixed.',
      why: ['A small stream of marbles still falls into pits; we need to explain how setting out, going off the cliff, and falling into pits relate.', 'Once you know “off the cliff : into pits”, counting the road worker’s patches tells you how many went off the cliff.', 'Everyday: the “amplification factor” printed on the datasheet of a transistor in a radio or hearing aid is this ratio.｜In factories: when a PLC transistor output drives a small relay coil, use this ratio to work out how much base current to supply.'],
      one: 'β = off the cliff : into pits, set by the length of the bridge.', next: 'So who controls how many marbles set out?',
      mis: 'The road worker’s patching “produces” the large current — he doesn’t produce marbles; they all set out from the launching platform. He’s just a “counter”.',
      note: 'The demo transistor has β about 15 (so you can see the pit-falling); real ones are usually 100–300. Running at 3× speed.',
      labels: BL.concat(['bWorker', 'bBelt']), cam: cams.wide,
      enter() { mset({ UBE: 0.65, UCE: 5, warm: 3, speed: 3, hero: true }, { gate: true, belt: true }); W.V.circuit = true; },
      tick() { const d = k => sim.stats[k] - M.cnt0[k], R = sim.real(); W.info = `Count: set out <b>${d('IE')}</b> · off the cliff <b>${d('IC')}</b> · into pits <b>${d('rec')}</b>${d('rec') ? `, ratio ≈ <b>${(d('IC') / d('rec')).toFixed(1)}</b>` : ''}<br>Actual readings: I_E ${fI(R.IE)} = I_C ${fI(R.IC)} + I_B ${fI(R.IB)}, β = <b>${(R.IC / R.IB).toFixed(0)}</b>`; }
    });

    /* ================= 3 谁控制谁 ================= */
    S.push({
      sec: '3 What Controls What?', title: 'Jack ① controls how many set out (exponential)', phys: [8],
      q: 'So who controls how many marbles set out?',
      body: 'How many set out depends only on <b>how high the small step is</b>, that is, jack ①, U_BE. As in the last chapter, each bit lower the step, the more marbles get over it, <b>multiplying</b>.<br>The ones going off the cliff and the ones falling into pits are the same batch of marbles split in a fixed ratio, so they grow by the same factor <b>together</b>, and the ratio β stays almost constant.',
      one: 'Jack ① controls how many set out; the length of the bridge sets the split ratio.', next: 'What about jack ②? What happens if the cliff gets deeper?',
      hard: 'i_C ≈ I_S·e^{u_BE/U_T}, i_B = i_C/β.',
      why: ['β only governs how marbles split; we still need something that decides how many set out in total.', 'Move jack ① a tiny bit and the number of marbles setting out changes by a factor — this is the “handle” that controls the transistor.', 'Everyday: the sound signal to be amplified in a radio or microphone amplifier gives this jack ① a gentle push.｜In factories: the weak signal in the front-end amplifier of a sensor transmitter is used to give it a gentle push too.'],
      mis: 'It’s because the road worker patches more pits (I_B gets larger) that marbles set out — actually it’s jack ① lowering the small step; I_B only changes along with it.',
      note: 'Where the analogy falls short: in reality, every 60 mV you lower jack ① multiplies the number setting out by 10; the animation isn’t that steep.',
      labels: BL.concat(['bWorker']), cam: cams.slide,
      enter() { mset({ UBE: 0.55, UCE: 5, warm: 3, speed: 2, hero: true }, { gate: true }); this.k = -1; this.st = [0.55, 0.6, 0.65, 0.7]; this.rows = []; },
      tick(t) {
        const k = Math.min(3, Math.floor(t / 12));
        if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE, c0: sim.stats.IE, t0: t }; }
        const r = this.rows[k]; r.rate = Math.max(0, (sim.stats.IE - r.c0) / Math.max(1, t - r.t0)); r.R = sim.real();
        W.info = '<table class="stair"><tr><th>Jack ① U_BE</th><th>Animation: set out per second</th><th>Actual I_B</th><th>Actual I_C</th><th>β</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(2)} V</td><td>${x.rate.toFixed(1)}</td><td>${fI(x.R.IB)}</td><td>${fI(x.R.IC)}</td><td>${(x.R.IC / x.R.IB).toFixed(0)}</td></tr>`).join('') + '</table>';
      }
    });
    S.push({
      sec: '3 What Controls What?', title: 'Lower jack ② further and the number going off the cliff still doesn’t change (constant current)', g: { q: 'Leave jack ① alone and lower jack ② further, so the cliff gets deeper. What happens to the marbles going off the cliff each second?', o: ['Almost unchanged', 'More: the deeper the cliff, the more fall', 'Fewer'], a: 0, why: 'How many marbles set out each second depends only on how far jack ① presses the small step down; a deeper cliff only makes them fall harder, and the number doesn’t change. That’s “constant current”.' }, phys: [9],
      q: 'What about jack ②? What happens if the cliff gets deeper?',
      body: 'Leave jack ① alone and lower jack ② (U_CE from 1 V to 5 V): the cliff gets deeper and deeper, yet the number of marbles falling off <b>hardly changes</b>.<br>A marble that reaches the edge of the cliff will fall for sure, and a deeper cliff doesn’t make more marbles set out.<br>So the collector now behaves like a <b>constant-current source</b>: I_C depends only on jack ①. This is the <b>forward-active region</b>.',
      one: 'Forward-active region: I_C depends only on the small step (U_BE), not on how deep the cliff is (U_CE).', next: 'What if jack ② is lifted too high and the cliff disappears?',
      why: ['Last step covered only how jack ① controls setting out; we don’t yet know whether jack ② matters.', 'The depth of the cliff doesn’t affect the flow; the number going off the cliff listens only to jack ①.', 'Everyday: some LED lamps use a transistor to hold the current steady, so the brightness barely changes as the battery voltage slowly drops.｜In factories: the current output stage of 4–20 mA transmitters — the current doesn’t change when the load does.'],
      mis: 'The lower jack ② is set, the more marbles get “sucked” down — a marble falls as soon as it reaches the cliff’s edge; a deeper cliff doesn’t make more marbles set out.',
      note: 'Where the analogy falls short: in reality, deepening the cliff shortens the bridge slightly and I_C rises a little (the Early effect).',
      labels: BL, cam: cams.slide,
      enter() { mset({ UBE: 0.65, UCE: 1, warm: 3, hero: true }, { gate: true }); },
      tick(t) { sim.UCE = 1 + 4 * seg(t, 1, 9); const R = sim.real(); W.info = `Jack ② U_CE = <b>${sim.UCE.toFixed(2)} V</b> · Actual I_C = <b>${fI(R.IC)}</b>`; }
    });
    S.push({
      sec: '3 What Controls What?', title: 'Collecting platform lifted too high: marbles roll back (saturation)', phys: [10],
      q: 'What if jack ② is lifted too high and the cliff disappears?',
      body: 'Raise jack ② (U_CE below 0.2 V): the collecting platform rises to <b>almost as high as the bridge</b>, the cliff turns into a <b>shallow slope</b>, and marbles on the collecting platform can <b>roll back onto the bridge</b>.<br>The two streams of marbles push against each other, and the net number going off the cliff drops. This is the <b>saturation region</b>: the transistor is like a <b>closed switch</b>.',
      one: 'Saturation: the cliff is gone, marbles roll back and forth, and I_C is no longer controlled by I_B.', next: 'Conversely, what if jack ① is lifted too high?',
      why: ['Constant current depends on a deep enough cliff; lift jack ② too high and the cliff is gone.', 'Now the collecting platform and the launching platform are almost the same height; the transistor is like a “closed switch”.', 'Everyday: when the chip in an RC car says “go”, the transistor goes into saturation and the motor runs at full speed.｜In factories: when a PLC transistor output drives a small relay coil or an alarm indicator lamp, the conducting state is saturation.'],
      mis: '“Saturation” means too many marbles and the slide is full — actually the cliff is gone (U_CE too small), marbles roll back and forth, and the net number going off the cliff can’t rise.',
      note: 'Where the analogy falls short: in real saturation, 0.1–0.3 V still remains between C and E.',
      labels: BL, cam: cams.low,
      enter() { mset({ UBE: 0.66, UCE: 3, warm: 3, hero: true }, { gate: true }); },
      tick(t) { sim.UCE = 3 - 2.92 * seg(t, 1, 7); const R = sim.real(); W.info = `U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_C = <b>${fI(R.IC)}</b> · β·I_B = ${fI(R.IB * sim.beta())}`; }
    });
    S.push({
      sec: '3 What Controls What?', title: 'The small step is too high: no marbles set out (cutoff)', phys: [11],
      q: 'Conversely, what if jack ① is lifted too high?',
      body: 'Raise jack ① (U_BE below 0.3 V): the small step turns back into a high slope, and <b>hardly any marbles can get over it</b>.<br>If nobody sets out, nobody falls into pits or goes off the cliff: <b>I_B and I_C are both about 0</b>. The transistor is like an <b>open switch</b>; this is the <b>cutoff region</b>.',
      one: 'Cutoff: the small step is too high; all three currents are ≈ 0.', next: 'Hands on: go back to the circuit diagram from the start.',
      why: ['A switch needs an “open” as well as a “closed”: what happens if jack ① is lifted too high?', 'With no marbles setting out, none of the three paths has flow, and the transistor is an “open switch”.', 'Everyday: when the chip in an RC car says “stop”, the transistor cuts off, the motor stops and the lamp goes out.｜In factories: when a PLC transistor output turns off, the small relay coil loses power and the indicator lamp goes dark.'],
      mis: 'Lower jack ① just a little (U_BE above 0) and marbles set out in crowds — you have to press down to about 0.6 V for marbles to noticeably get over, and at 0.3 V almost none do.',
      note: 'Where the analogy falls short: “nobody sets out” isn’t absolute; a real transistor still has a tiny leakage current at cutoff.',
      labels: BL, cam: cams.slide,
      enter() { mset({ UBE: 0.65, UCE: 5, warm: 3, hero: true }, { gate: true }); },
      tick(t) { sim.UBE = 0.65 - 0.4 * seg(t, 1, 5); const R = sim.real(); W.info = `U_BE = <b>${sim.UBE.toFixed(2)} V</b> · I_B = <b>${fI(R.IB)}</b> · I_C = <b>${fI(R.IC)}</b>`; }
    });
    S.push({
      sec: '3 What Controls What?', title: 'Try it yourself: the circuit diagram from the start', play: 'M', phys: [12],
      q: 'Hands on: go back to the circuit diagram from the start and turn the supplies yourself.',
      body: 'The circuit is the same as the diagram at the start: <b>V_BB</b> goes through a switch and R_B to the base, <b>V_CC</b> goes through a <b>lamp</b> to the collector. As you turn the external supply, the two jacks rise and fall on their own.<br>Try: ① open the switch: nobody sets out, lamp off. ② slowly raise V_BB: the small step gets lower, and the lamp gets brighter. ③ keep raising V_BB: the cliff disappears and the lamp stops brightening (saturation). ④ switch the bridge to long: fewer go off the cliff than fall into pits, and the lamp barely lights.',
      one: 'The external supply and resistors set the positions of the two jacks; the transistor itself settles into the forward-active region, saturation, or cutoff.', next: 'What happens if you wiggle jack ① gently?',
      hard: 'V_BB = I_B·R_B + U_BE; V_CC = I_C·R_C + U_CE.',
      note: 'Demo transistor β ≈ 16; the lamp is calculated as 2 kΩ.',
      labels: BL.concat(['bWorker', 'bBelt', 'bLamp']), cam: cams.wide,
      enter() { mset({ UBE: 0.65, UCE: 4, warm: 2, hero: true, view: { full: true } }, { gate: true, belt: true, lamp: true }); W.V.circuit = true; Object.assign(W.circ, { VBB: 2, RB: 22e3, VCC: 6, RC: 2e3, sw: true }); W.solve(); },
      tick() { W.solve(); const R = sim.real(), st = R.IC < 1e-6 ? 'Cutoff (lamp off)' : sim.UBC() > 0 ? 'Saturation (lamp at its brightest)' : 'Forward-active'; W.info = `U_BE = <b>${sim.UBE.toFixed(3)} V</b> · U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_B = ${fI(R.IB)} · I_C = ${fI(R.IC)}<br>Status: <b>${st}</b>`; },
      knobs: [
        { type: 'chips', label: 'Switch S', opts: [['on', 'Closed'], ['off', 'Open']], cur: () => W.circ.sw ? 'on' : 'off', on: v => { W.circ.sw = v === 'on'; } },
        { k: 'VBB', label: 'V_BB', min: 0, max: 5, step: 0.05, get: () => W.circ.VBB, set: v => W.circ.VBB = v, fmt: v => v.toFixed(2) + ' V' },
        { k: 'RB', label: 'R_B', min: 5, max: 200, step: 1, get: () => W.circ.RB / 1e3, set: v => W.circ.RB = v * 1e3, fmt: v => v.toFixed(0) + ' kΩ' },
        { k: 'VCC', label: 'V_CC', min: 0, max: 12, step: 0.1, get: () => W.circ.VCC, set: v => W.circ.VCC = v, fmt: v => v.toFixed(1) + ' V' },
        { type: 'chips', label: 'Bridge', opts: [['thin', 'Short'], ['thick', 'Long']], cur: () => sim.xJC < 0 ? 'thin' : 'thick', on: v => { sim.xJC = v === 'thin' ? THIN : THICK; sim.fit(); W.hero = null; } },
        { k: 'speed', label: 'Playback speed', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= 4 放大与对照 ================= */
    S.push({
      sec: '4 Amplification and Comparison', title: 'Wiggle jack ① gently and the lamp flashes brightly', phys: [13, 14],
      q: 'What happens if you wiggle jack ① gently? What’s the use of that?',
      body: 'Let jack ① <b>wiggle gently up and down</b> (U_BE only moves ±8 mV; that’s the small signal we want to amplify). The small step rises and falls, more and fewer marbles set out, and the marbles going off the cliff follow suit, so the lamp visibly brightens and dims.<br>The energy comes from <b>the big battery V_CC on jack ②’s side</b>. The transistor is only a <b>valve</b> controlled by jack ① — like turning the handle of a <b>faucet</b> gently to control a big stream of water. That’s <b>amplification</b>.',
      one: 'A small signal wiggles the small step → the number setting out wiggles → the collector current wiggles β times as much.', next: 'Last: compare it with the real crystal.',
      mis: 'The transistor generates energy by itself — the energy comes from V_CC; the transistor is only a valve.',
      why: ['Signals from a microphone or antenna are too weak: they can only wiggle jack ① gently and can’t drive a speaker.', 'A tiny wiggle of jack ① makes the stream of marbles going off the cliff wiggle a lot: a small wiggle becomes a big one.', 'Everyday: radios, hearing aids, and microphone amplifiers make a faint voice louder.｜In factories: the front-end amplifier of a sensor transmitter makes a faint sensor signal larger.'],
      note: 'Where the analogy falls short: wiggle too much and the flow no longer wiggles in proportion; the sound distorts (distortion).',
      labels: BL.concat(['bLamp']), cam: cams.wide,
      enter() { mset({ UBE: 0.64, UCE: 5, warm: 3, hero: true }, { gate: true, lamp: true }); Object.assign(W.circ, { RC: 2e3 }); },
      tick(t) { sim.UBE = 0.64 + 0.008 * Math.sin(2 * Math.PI * t / 4); const R = sim.real(); W.info = `u_BE = <b>${(sim.UBE * 1000).toFixed(0)} mV</b> · i_B = ${fI(R.IB)} · i_C = <b>${fI(R.IC)}</b>`; }
    });
    S.push({
      sec: '4 Amplification and Comparison', title: 'Comparison: behind the slide is the real crystal', phys: [15],
      q: 'How does the marble slide correspond to a real transistor, exactly?',
      body: '<b>In front</b> is the real crystal from the hard-core version, <b>behind</b> is the marble slide; the same batch of electrons runs around on both, and a dashed line links each to the same little blue electron.<br>Comparison table: <b>marble = electron</b>, <b>pit = hole</b>, <b>launching platform = emitter region</b>, <b>narrow bridge = base region</b>, <b>small step = emitter junction</b>, <b>cliff = collector junction</b>, <b>jack ① = U_BE</b>, <b>jack ② = U_CE</b>, <b>road worker patching pits = I_B</b>, <b>off the cliff : into pits = β</b>.<br>For the “why”, switch to <b>Hard-core</b> in the top bar.',
      one: 'Soft-core and hard-core are two ways of drawing the same model.', next: 'Next chapter: field-effect transistors.',
      mis: 'The marble slide and the real crystal are two different stories and could lead to different conclusions — the same batch of electrons and the same simulation run on both; only the drawing differs.',
      note: 'Where the analogy falls short: the slide draws pits as fixed, but real holes move too.',
      labels: ['bHero', 'E', 'B', 'C', 'hero', 'bB', 'bBump', 'bCliff'], cam: cams.cmp,
      enter() { mset({ UBE: 0.65, UCE: 5, warm: 3, hero: true }, { gate: false, worker: false }); },
      tick(t) { M.compare = seg(t, 0.5, 3); }
    });
    return S;
  };
})();
