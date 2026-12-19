/* 第 3 章 软核：MOS 管 = 源区台、漏区台中间一座高台；高台下面一块电磁铁（= 栅压，隔着空隙，不接触）。
   和硬核共用同一个仿真；phys = 对应硬核的步骤（从 0 数）。 */
(function () {
  window.StoryM3 = function (W, M, ctx, P) {
    const sim = W.sim, V = M.V, setup = P.setup;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    const fI = I => W.fmtI(I);
    const cams = {
      slide: { target: [-0.8, -0.9, 1.0], r: 25.5, th: 0, ph: 0.42 },
      low: { target: [-0.8, -0.6, 1.2], r: 24.5, th: 0, ph: 0.26 },
      wide: { target: [-0.8, -1.2, 2.0], r: 27.5, th: 0, ph: 0.4 },
      cmp: { target: [-1.6, 0.8, -2.6], r: 32, th: 0, ph: 0.4 }
    };
    function mset(o, mv) { setup(Object.assign({ warm: 2 }, o)); W.V.circuit = !!(mv && mv.belt); W.V.board = 0; M.defaults(); Object.assign(V, { worker: false }, mv || {}); M.compare = 0; M.resetCounts(); }
    const S = [], wrap = (i, x) => Object.assign({}, P[i], { phys: [i] }, x || {});
    const BL = ['bE', 'bB', 'bC', 'bBump', 'bCliff', 'bJ1', 'bJ2', 'bHero'];
    const chanN = () => sim.e.filter(c => !c.dying && c.x > sim.xJE && c.x < sim.xJC).length;

    S.push(wrap(0));
    S.push({
      sec: '0 Overview', title: 'Go inside: two platforms with a high platform between them', phys: [1],
      q: 'How can it control current without drawing any? Let us look inside.',
      body: 'Push in on the MOSFET and its case turns transparent: inside is a pinball table again:<br>• on the left the <b>source platform S</b>, on the right the <b>drain platform D</b>, both piled with <b>marbles</b> (electrons)<br>• in the middle a long <b>high platform</b> (the P region) that the marbles cannot climb<br>• under the high platform an <b>electromagnet</b> (the gate), <b>separated by a gap</b> and never touching the platform',
      one: 'Inside a MOSFET ≈ two pinball platforms with a high platform between them, and a non-touching electromagnet underneath.', next: 'No power yet: lower the drain platform a little — can the marbles get through?',
      mis: 'The electromagnet sits against the high platform and feeds the marbles in — it is separated from the platform by a gap and cannot deliver a single marble.',
      note: 'Compared with a BJT: there is no "road worker" wire here; control comes entirely from the electromagnet acting across the gap.',
      labels: [], cam: cams.slide,
      enter() { mset({ UGS: 0, UDS: 0, warm: 2 }, {}); W.ov.show({ dive: true, endCam: cams.slide, onArrive: () => W.showStepLabels(['bE', 'bB', 'bC', 'bJ1']) }); }
    });
    S.push({
      sec: '1 Platform and Electromagnet', title: 'A high platform in the middle: lowering the drain still will not get past it', phys: [2],
      q: 'No power yet: lower the drain platform a little — can the marbles get through?',
      body: 'Use the jack to <b>lower the drain platform</b> (apply U_DS = 3 V, the drain-to-source voltage). But a <b>high platform</b> stands in the middle, the source marbles cannot climb it, the conveyor belt does not move, and <b>I_D ≈ 0</b>.<br>Lowering the drain platform only turns the slope on the <b>right</b> of the high platform into a cliff; the slope on the <b>left</b> that the marbles have to climb is unchanged, still blocking them like the hill in the diode chapter.',
      one: 'The high platform blocks the marbles: with no gate voltage, the MOSFET does not conduct.', next: 'What happens when the electromagnet under the high platform is powered?',
      mis: 'Lower the drain platform enough and the marbles will surely get through — however low the drain platform goes, the slope on the source side stays the same height and the current stays close to 0.',
      note: 'Where the analogy fails: the real "high platform" is P-type silicon and is full of holes; they are not drawn here.',
      labels: ['bE', 'bB', 'bC', 'bBump', 'bJ2'], cam: cams.slide,
      enter() { mset({ UGS: 0, UDS: 0, warm: 2 }, { jacks: true }); },
      tick(t) { sim.UCE = 3 * seg(t, 1, 4); W.info = `Jack U_DS = <b>${sim.UCE.toFixed(2)} V</b> · actual I_D = <b>${fI(sim.real().IC)}</b>`; }
    });
    S.push({
      sec: '1 Platform and Electromagnet', title: 'Power on: the electromagnet pulls the high platform down and marbles flow in to form a river', phys: [3, 4],
      q: 'What happens when the electromagnet under the high platform is powered?',
      body: 'Power the electromagnet (apply <b>U_GS</b>, the gate-to-source voltage): the higher the voltage, the stronger the pull. The high platform is <b>pulled down across the gap</b> until it is nearly level with the source platform.<br>Marbles from the source roll onto the high platform and spread into a thin layer connecting source and drain; this "river of marbles" is the <b>conducting channel</b>.<br>The electromagnet <b>never touches the platform</b>, and no marbles flow into it: <b>the gate carries no current</b>.',
      one: 'The electromagnet (gate voltage) pulls the high platform down across the gap and marbles flow in to form a channel; the gate carries no current.', next: 'How strong must the electromagnet be for the high platform to sink?',
      mis: 'The marbles in the river come from the electromagnet — not one of them does; they all flow in from the source platform (and the drain platform).',
      why: ['The high platform is in the way; we want to press it down without sending a road worker in to fill holes the way a BJT does.', 'The electromagnet pulls the high platform down across the gap, the marbles spread into a river, and source and drain are connected.', 'Everyday: billions of "remote switches" in phone and computer chips, using almost no power｜Factory: the main switch in a switching power supply module and the transistors in an H-bridge on a low-voltage servo drive board are also "remotely" turned on by voltage in this way'],
      note: 'Where the analogy fails: in reality the gate pulls electrons under the oxide with an electric field, while "the high platform sinking" draws electron energy as height.',
      labels: BL, cam: cams.slide,
      enter() { mset({ UGS: 0, UDS: 0, warm: 2, speed: 2 }, {}); },
      tick(t) { sim.UBE = 2.5 * seg(t, 1, 7); W.info = `Electromagnet U_GS = <b>${sim.UBE.toFixed(2)} V</b> · marbles in the river: <b>${chanN()}</b> · gate current <b>0</b>`; }
    });
    S.push({
      sec: '1 Platform and Electromagnet', title: 'Not enough pull: the high platform stays up (threshold voltage)', phys: [5],
      q: 'How strong must the electromagnet be for the high platform to sink?',
      body: 'Power the electromagnet one notch at a time. With little pull the high platform barely moves, there are no marbles in the river, and I_D ≈ 0 (<b>cutoff region</b>).<br>Above a certain voltage the high platform suddenly sinks and the river forms all at once. That voltage is the <b>turn-on voltage U_th</b> (about 1 V for this one).<br>There is a threshold because the pull first has to press the high platform down level with the source platform, and that effort is "spent for nothing"; only what is left goes into forming the river.',
      one: 'U_GS < U_th: the platform stays up, no river; above U_th: the river forms.', next: 'Now that the river exists, what happens if the drain platform is lowered further?',
      why: ['As the electromagnet voltage rises slowly, the river does not appear from the start.', 'Below U_th it is "off", above U_th it is "on": you can tell the switching state at a glance.', 'Everyday: can a small voltage of about 3 V in a phone turn the MOSFET on?｜Factory: when choosing MOSFETs for low-voltage servo drive boards or load switches, check this threshold — is the control-signal voltage enough to turn it on?'],
      mis: 'Power the electromagnet and the high platform starts to sink and the river appears — with too little pull the high platform barely moves, and the river only forms above U_th.',
      note: 'Where the analogy fails: "sinks suddenly" is a simplification; the real current grows continuously around U_th.',
      labels: BL, cam: cams.slide,
      enter() { mset({ UGS: 0.6, UDS: 1, warm: 2, speed: 2, hero: true }, {}); this.st = [0.6, 0.9, 1.2, 1.5, 2.0]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(4, Math.floor(t / 8)); if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE }; }
        const r = this.rows[k]; r.n = chanN(); r.I = sim.real().IC;
        W.info = '<table class="stair"><tr><th>Electromagnet U_GS</th><th>On screen: marbles in the river</th><th>Actual I_D</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(1)} V</td><td>${x.n}</td><td>${fI(x.I)}</td></tr>`).join('') + '</table>';
      }
    });
    S.push({
      sec: '2 River and Waterfall', title: 'Lower the drain platform a little: the river starts to flow', phys: [6],
      q: 'Now that the river exists, what happens if the drain platform is lowered further?',
      body: 'Keep the electromagnet at 2 V. <b>Lower the drain platform slightly</b> (U_DS from 0 to 0.3 V): the river surface becomes a <b>gentle slope</b>, marbles run down it toward the drain, and the conveyor belt starts to turn.<br>The lower you go, the steeper the slope and the faster the flow: <b>I_D grows roughly in proportion to U_DS</b>, and the river acts like a resistor (<b>variable-resistance region</b>).',
      one: 'Lower the drain a little: the river tilts and the flow grows with U_DS.', next: 'What if the drain platform goes lower still?',
      why: ['The river is ready, but we do not yet know how the marbles flow once the drain platform is lowered.', 'With the drain lowered a little, the river acts like a pipe, and the stronger the electromagnet, the thicker the pipe.', 'Everyday: the switch in a phone fast charger is "on" with almost no resistance to current and no heating｜Factory: protection switches and load switches in battery management systems (BMS) behave the same way when conducting'],
      mis: 'The river is like a pipe of fixed thickness — in fact the stronger the electromagnet, the deeper the river and the lower the resistance.',
      note: 'Where the analogy fails: here the whole river is treated as equally deep; in reality, as soon as the drain platform is lowered, the river gets shallower at the drain end.',
      labels: BL.concat(['bBelt']), cam: cams.wide,
      enter() { mset({ UGS: 2, UDS: 0, warm: 2, hero: true }, { belt: true, gate: true }); },
      tick(t) { sim.UCE = 0.3 * seg(t, 1, 8); W.info = `U_DS = <b>${sim.UCE.toFixed(3)} V</b> · I_D = <b>${fI(sim.real().IC)}</b>`; }
    });
    S.push({
      sec: '2 River and Waterfall', title: 'Lower still: the river ends in a waterfall and the flow stops changing', g: { q: 'With the electromagnet fixed, keep lowering the drain platform. What happens to the flow?', o: ['It grows first, then stays almost constant', 'It keeps growing in proportion', 'At some point the river breaks off and not a single marble flows'], a: 0, why: 'Once the river ends in a waterfall, the flow depends only on how much the upstream channel delivers (how deep the electromagnet pulls it); lowering the downstream further just makes the waterfall taller. The river does not break off — the flow simply stops changing.' }, phys: [7],
      q: 'What if the drain platform goes lower still?',
      body: 'Keep lowering the drain platform (U_DS up to 3 V). The river gets <b>shallower</b> toward the drain end, and at some point the tail of the river turns into a <b>waterfall</b> (<b>pre-pinch-off</b>).<br>Lower it further and the waterfall only gets taller while <b>the amount of water coming from upstream stays the same</b>, so I_D barely increases any more — this is the <b>constant-current region</b>. It is like opening a reservoir gate: however tall the waterfall downstream, the flow is set by the gate.',
      one: 'Past pre-pinch-off, lowering the drain only makes the waterfall taller; the flow stays the same.', next: 'So what sets the flow?',
      mis: '"Pinch-off" means the river breaks and the current stops — the marbles still plunge down the waterfall and the current keeps flowing, it just stops increasing.',
      why: ['While the river is tilted, the flow follows the drain platform; what happens if it goes lower?', 'Once the river ends in a waterfall, the flow obeys only the electromagnet, however low the drain platform goes — this is the prerequisite for amplification.', 'Everyday: the MOSFETs that amplify in speakers and headphones｜Factory: the MOSFETs in the input amplifiers of test instruments (oscilloscopes, data acquisition cards) are all kept in the "has a waterfall" state'],
      note: 'Where the analogy fails: many textbooks call this region the "saturation region", which means the exact opposite of saturation in a BJT.',
      labels: BL.concat(['bBelt']), cam: cams.wide,
      enter() { mset({ UGS: 2, UDS: 0.3, warm: 2, hero: true }, { belt: true, gate: true }); },
      tick(t) { sim.UCE = 0.3 + 2.7 * seg(t, 1, 9); const pin = sim.UCE >= sim.Vov(); W.info = `U_DS = <b>${sim.UCE.toFixed(2)} V</b> · I_D = <b>${fI(sim.real().IC)}</b> · <b>${pin ? 'the river ends in a waterfall: constant-current region' : 'still a sloping river: variable-resistance region'}</b>`; }
    });
    S.push({
      sec: '2 River and Waterfall', title: 'Stronger electromagnet, deeper river, bigger flow', phys: [8],
      q: 'So what sets the flow?',
      body: 'With the drain platform set very low (constant-current region), power the electromagnet one notch at a time. The stronger the pull, the deeper the high platform sinks, the deeper the river, the more marbles, and the bigger the flow.<br>The flow rises faster than the voltage: roughly as the square of "the part above the turn-on voltage".<br>So: <b>the electromagnet (gate voltage) sets the flow, and it hardly matters how low the drain platform is</b>.',
      one: 'In the constant-current region the current is set by the electromagnet (U_GS).', next: 'Your turn: go back to the circuit diagram from the start.',
      why: ['Beyond the waterfall the flow no longer follows the drain platform — so what sets it, and by what law?', 'Know the electromagnet voltage and you know the flow; want a certain flow and you can work back to the voltage.', 'Everyday: designing the MOSFETs in a headphone amplifier｜Factory: when designing MOSFETs for the input amplifiers of test instruments, engineers use this square relation to decide how strongly to "turn on" the electromagnet'],
      mis: 'The lower the drain platform, the bigger the flow — once there is a waterfall, lowering the drain only makes the waterfall taller and the flow depends only on the electromagnet.',
      note: 'Where the analogy fails: the square relation is hard to see on screen; look at the numbers in the table.',
      labels: BL.concat(['bBelt']), cam: cams.wide,
      enter() { mset({ UGS: 1.5, UDS: 3, warm: 2, speed: 2, hero: true }, { belt: true, gate: true }); this.st = [1.5, 2.0, 2.5]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(2, Math.floor(t / 10)); if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE }; }
        const r = this.rows[k]; r.I = sim.real().IC;
        W.info = '<table class="stair"><tr><th>Electromagnet U_GS</th><th>Actual I_D</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(1)} V</td><td>${fI(x.I)}</td></tr>`).join('') + '</table>';
      }
    });
    S.push({
      sec: '2 River and Waterfall', title: 'Hands on: the circuit diagram from the start', play: 'M', phys: [9],
      q: 'Try it yourself: go back to the circuit diagram from the start and turn the supplies yourself.',
      body: 'The circuit is the same as at the start: <b>V_GG</b> powers the electromagnet through a switch, and <b>V_DD</b> goes through a <b>lamp</b> to the drain. You turn the external supplies; the electromagnet and the jack settle themselves to wherever the circuit allows.<br>Try it: ① open the switch: the high platform floats up and the lamp goes dark. ② slowly raise V_GG: the river forms and the lamp brightens. ③ raise V_GG further: the lamp takes most of the voltage, the drain platform is pushed up, the waterfall disappears (variable-resistance region), and the MOSFET acts like a closed switch.',
      one: 'The gate voltage sets the operating point; the electromagnet never touches the platform, and the gate carries no current.', next: 'What happens if we wobble the electromagnet gently?',
      note: 'The lamp is modelled as a fixed 2 kΩ resistor.',
      labels: BL.concat(['bBelt', 'bLamp']), cam: cams.wide,
      enter() { mset({ UGS: 2, UDS: 3, warm: 2, hero: true, view: { full: true } }, { belt: true, lamp: true, gate: true }); Object.assign(W.circ, { VBB: 2, RB: 0, VCC: 6, RC: 2e3, sw: true }); W.solve(); },
      tick() { W.solve(); const st = sim.Vov() <= 0.02 ? 'cutoff region (lamp off)' : sim.UCE >= sim.Vov() ? 'constant-current region' : 'variable-resistance region (like a closed switch)'; W.info = `U_GS = <b>${sim.UBE.toFixed(2)} V</b> · U_DS = <b>${sim.UCE.toFixed(2)} V</b> · I_D = <b>${fI(sim.real().IC)}</b> · gate current <b>0</b><br>State: <b>${st}</b>`; },
      knobs: [
        { type: 'chips', label: 'Switch S', opts: [['on', 'Closed'], ['off', 'Open']], cur: () => W.circ.sw ? 'on' : 'off', on: v => { W.circ.sw = v === 'on'; } },
        { k: 'VBB', label: 'V_GG', min: 0, max: 4, step: 0.05, get: () => W.circ.VBB, set: v => W.circ.VBB = v, fmt: v => v.toFixed(2) + ' V' },
        { k: 'VCC', label: 'V_DD', min: 0, max: 12, step: 0.1, get: () => W.circ.VCC, set: v => W.circ.VCC = v, fmt: v => v.toFixed(1) + ' V' },
        { k: 'speed', label: 'Playback speed', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });
    S.push({
      sec: '3 Amplification and Comparison', title: 'Wobble the electromagnet slightly, the lamp flickers widely', phys: [10, 11],
      q: 'What happens when the electromagnet wobbles gently? What is it good for?',
      body: 'Let the electromagnet voltage <b>wobble gently up and down</b> (U_GS swings ±50 mV). The high platform sinks and rises, the marbles in the river go up and down in number, the drain current swings <b>widely</b>, and the lamp brightens and dims — that is <b>amplification</b>.<br>The energy comes from the big V_DD battery. The electromagnet only decides "how wide open", and <b>uses no current itself</b>.',
      one: 'A small gate-voltage wobble → a large swing in drain current; the gate draws no current.', next: 'Finally: compare with the real crystal.',
      why: ['To amplify a signal, we need to know how much the flow swings when the electromagnet wobbles a little.', 'The electromagnet wobbles a little and the flow swings a lot; the stronger the electromagnet, the bigger the flow swing for the same wobble.', 'Everyday: when a phone receives a signal or headphones play music, MOSFETs amplify the faint wobble｜Factory: the input amplifiers of data acquisition cards and oscilloscopes also rely on MOSFETs to amplify the faint wobble'],
      mis: 'A MOSFET draws a little gate current when amplifying — the electromagnet never touches the platform, so gate current is always 0, and it adds almost no load to the preceding circuit.',
      note: 'Where the analogy fails: wobble too much and the flow no longer follows in proportion; the waveform distorts.',
      labels: BL.concat(['bLamp']), cam: cams.wide,
      enter() { mset({ UGS: 2, UDS: 4, warm: 2, hero: true }, { lamp: true, gate: true }); Object.assign(W.circ, { RC: 2e3 }); },
      tick(t) { sim.UBE = 2 + 0.05 * Math.sin(2 * Math.PI * t / 4); W.info = `u_GS = <b>${(sim.UBE * 1000).toFixed(0)} mV</b> · i_D = <b>${fI(sim.real().IC)}</b> · i_G = <b>0</b>`; }
    });
    S.push({
      sec: '3 Amplification and Comparison', title: 'Comparison: behind the pinball table is the real crystal', phys: [12],
      q: 'How exactly does the pinball table map onto a real MOSFET?',
      body: '<b>In front</b> is the real crystal from the hard-core version, <b>behind</b> is the pinball table, and <b>the same</b> electrons run through both.<br>Mapping: <b>marbles = electrons</b>, <b>source platform / drain platform = source / drain</b>, <b>high platform = P-type substrate</b>, <b>electromagnet = gate</b>, <b>gap = oxide layer</b> (hence no gate current), <b>river of marbles = conducting channel</b>, <b>jack = U_DS</b>, <b>waterfall = pre-pinch-off</b>.',
      one: 'The soft-core and hard-core versions are two drawings of the same model.', next: 'That completes all three devices: diode, BJT, and MOSFET.',
      mis: 'The gate pulls electrons with a magnetic field — the real gate uses an electric field (voltage), not a magnetic field; it is likened to an "electromagnet" only because that can also pull things across a gap.',
      note: 'Where the analogy fails: "the high platform sinking" is really the electron energy dropping; the real channel is only a few nanometres under the oxide, not the whole high platform sinking.',
      labels: ['bHero', 'E', 'B', 'C', 'hero', 'gate', 'bB', 'bJ1'], cam: cams.cmp,
      enter() { mset({ UGS: 2, UDS: 3, warm: 3, hero: true }, { gate: false }); W.V.circuit = true; },
      tick(t) { M.compare = seg(t, 0.5, 3); }
    });
    return S;
  };
})();
