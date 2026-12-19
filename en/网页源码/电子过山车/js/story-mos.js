/* 第 3 章剧本（硬核）：增强型 N 沟道 MOS 管怎样从"两块 N 夹一段 P"长出来。
   术语按童诗白：夹断区、可变电阻区、恒流区、预夹断。 */
(function () {
  window.StoryMOS = function (W, ctx) {
    const sim = W.sim, V = W.V, L = SimB.C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    const fI = I => W.fmtI(I);
    const cams = {
      all: { target: [-2.6, 2.0, 2.3], r: 30.5, th: 0, ph: 0.5 },
      crys: { target: [-1.6, 0.4, 1.2], r: 21, th: 0, ph: 0.7 },
      chart: { target: [-2.0, 2.6, 1.0], r: 26, th: 0, ph: 0.34 }
    };
    function setup(o) {
      W.defaults(); Object.assign(V, o.view || {});
      sim.xJE = -4; sim.xJC = 4; sim.hasC = true;
      sim.UBE = o.UGS || 0; sim.UCE = o.UDS || 0; sim.Tc = o.T == null ? 27 : o.T; sim.recOn = false; sim.frozen = false; sim.bend = 1;
      sim.reset(); W.hero = null; W.autoHero = false; W.autoLaunch = false; W.netE = 0; W.netC = 0;
      W.wireDots.forEach(d => d.m.visible = false); W.wireDots = [];
      if (o.warm) for (let i = 0; i < o.warm * 30; i++) sim.step(1 / 30);
      sim.events.length = 0;
      W.cnt0 = Object.assign({}, sim.stats); W.info = ''; W.timeScale = o.speed || 1;
      W.chart.curves = []; W.chart.live = null; W.chart.scope = []; W.chartDirty = true;
      if (o.hero) { W.autoHero = true; W.autoLaunch = true; W.pickHero(); }
    }
    function iAt(ugs, uds) { const a = sim.UBE, b = sim.UCE; sim.UBE = ugs; sim.UCE = uds; const R = sim.real(); sim.UBE = a; sim.UCE = b; return R; }
    const chanN = () => sim.e.filter(c => !c.dying && c.x > sim.xJE && c.x < sim.xJC).length;
    const S = [];
    const LB = ['E', 'B', 'C', 'jE', 'jC', 'bAxE', 'bump', 'cliff', 'hero', 'gate', 'chan'];
    const LC = ['vbb', 'vcc', 'rail', 'amE', 'amB', 'amC', 'flowC'];

    /* ================= 0 总览 ================= */
    S.push({
      sec: '0 Overview', title: 'A MOSFET in a circuit: voltage drives a big current, the gate draws none',
      q: 'Never mind the inside for now — what does a MOSFET do in a circuit?',
      body: 'A MOSFET also has three legs: <b>gate G, drain D, source S</b>. The small battery on the left connects through a switch to the gate, the big battery on the right connects through a lamp to the drain, and the source goes back to the − of both batteries.<br>Switch open: the lamp is dark. Switch closed: the lamp lights, and 2 mA flows through the drain. But look at the gate ammeter: <b>it stays at 0</b> — the gate wants no current at all, only <b>voltage</b>.',
      one: 'A MOSFET: the gate voltage controls a large drain current, while the gate itself carries no current.', next: 'How can it control current without drawing any? Let us look inside.',
      hard: 'Compare with a BJT: a BJT is current-controlled (i_C ≈ β·i_B), a MOSFET is voltage-controlled (i_D is set by u_GS), with an input resistance above 10⁹ Ω.',
      mis: 'The gate carries no current, so it has nothing to do with the circuit — it acts through an electric field, like a magnet pulling things through glass.',
      why: ['A BJT needs its base to keep "eating" current to stay on, so driving it costs current and power.', 'Controlled by voltage alone, the gate draws almost no current, which makes life much easier for the preceding stage.', 'Everyday: phone power switches and computer motherboard power rails use MOSFETs; a CMOS chip contains billions of them｜Industry: the main switch in a switching power supply module, the H-bridge in low-voltage servo / DC motor driver boards'],
      whyS: ['A BJT needs a road worker to keep filling potholes (base current has to flow) before it lets the marbles through.', 'Try a different switch: it is controlled across the gap and needs no current of its own.', 'Everyday: chips in phones and computers hold billions of these little switches; they are what keeps them efficient and cool｜Factory: the switch in a switching power supply module, the switches in motor driver boards'],
      note: 'Treat the lamp as a fixed resistor; "gate current is always 0" only holds while the gate voltage is constant: the gate and channel form a small capacitor, so switching charges and discharges it, giving a very brief current.',
      noteS: 'The analogy has not started yet — this is the real circuit diagram; "gate current is 0" only holds while the gate voltage is constant, and there is a very brief charging current at the instant of switching.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ UGS: 0, UDS: 0, view: { circuit: false, board: 0 } }); W.ov.show({ baseOn: false, k: 0 }); },
      tick(t) { const ph = t % 9, on = ph > 2.5 && ph < 8; W.ov.state.baseOn = on; W.ov.state.k = on ? Math.min(1, (ph - 2.5) / 0.8) : 0; }
    });
    S.push({
      sec: '0 Overview', title: 'Inside a MOSFET',
      q: 'How can it control current without drawing any? Let us look inside.',
      body: 'Push in closer to the MOSFET: the real part is a black half-cylinder too, and its three legs from left to right are <b>S, G, D</b>. The case turns transparent, revealing a silicon crystal: the <b>source region</b> on the left and the <b>drain region</b> on the right are both N-type (electrons start in the source and flow into the drain — hence "source" and "drain"), and the long stretch in the middle is <b>P-type</b>. In front of that middle stretch sits a layer of <b>glass</b> (the oxide) and a <b>metal plate</b> (the gate) — the gate never touches the silicon.',
      one: 'Inside a MOSFET = two N pieces sandwiching a P piece, with a metal plate in front behind glass.', next: 'First remove the gate: two N pieces sandwiching a P piece — can it conduct?',
      mis: 'A MOSFET is N-P-N too, so it is the same thing as a BJT — the structure looks alike, but the control is completely different: a BJT relies on base current, a MOSFET relies on gate voltage acting across glass; its middle P piece is also much longer, so it does not depend on being "thin".',
      note: 'The S-G-D leg order on screen is one common pinout for small-power MOSFETs in TO-92 packages; pinouts vary by part, so trust the datasheet. In a real device the gate sits on the top surface of the crystal; here it is drawn on the front face so you can see it clearly.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, view: { circuit: false, board: 0 } }); W.ov.show({ dive: true, endCam: cams.crys, onArrive: () => W.showStepLabels(['E', 'B', 'C', 'gate']) }); }
    });

    /* ================= A 沟道是怎么长出来的 ================= */
    S.push({
      sec: 'A Channel', title: 'Two N pieces sandwiching a P piece: U_DS still will not make it conduct',
      q: 'First remove the gate: two N pieces sandwiching a P piece — can it conduct?',
      body: 'The source region on the left and the drain region on the right are full of electrons, while the P region in the middle is all holes. Watch the board: to move right from the source, an electron first has to <b>climb a tall hill</b> into the P region.<br>Apply <b>U_DS = 3 V</b> between drain and source (the drain-to-source voltage): the drain end gets pulled down, but the tall hill at the source end is still there, so electrons still cannot get over, and <b>I_D ≈ 0</b>. These are two back-to-back PN junctions: one of them is always reverse-biased.',
      one: 'Two N pieces sandwiching a P piece: no matter how you apply U_DS, it does not conduct.', next: 'What if we could flatten that hill?',
      hard: 'Here I_D is only the leakage current of two reverse-biased PN junctions (on the pA scale).',
      mis: 'Raise U_DS a bit more and the electrons will surely break through — raising U_DS only reverse-biases the drain junction harder; the hill at the source end is unchanged, so the current stays close to 0.',
      note: 'In a real device the middle P region (the substrate) is usually tied to the source; that wire is not drawn here. The source and drain regions are drawn identically, and real devices are essentially symmetric too.',
      labels: ['E', 'B', 'C', 'jE', 'jC', 'bAxE', 'bump', 'vcc', 'amC', 'amE', 'rail'], cam: cams.all,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, view: { gate: false } }); },
      tick(t) { sim.UCE = 3 * seg(t, 1, 4); W.info = `U_DS = <b>${sim.UCE.toFixed(2)} V</b> · actual I_D = <b>${fI(sim.real().IC)}</b>`; }
    });
    S.push({
      sec: 'A Channel', title: 'Add a layer of glass and a metal plate: the gate',
      q: 'What if we could flatten that hill?',
      body: 'Stick a layer of <b>glass</b> (silicon dioxide, an insulating oxide layer) onto the front of the P region, then add a <b>metal plate</b>; the wire brought out from that plate is the <b>gate G</b>.<br>Note: glass is an insulator, so neither electrons nor holes can cross it — therefore <b>the gate never carries current</b> (I_G = 0). All it can do is use an <b>electric field</b> through the glass to "pull" or "push" charge in the crystal, like moving paperclips on a table with a magnet held above the tabletop.',
      one: 'Separated by insulating glass, the gate acts only through an electric field and carries no current.', next: 'Apply a positive voltage to the gate — what happens under the glass?',
      hard: 'MOS = Metal gate - Oxide layer - Semiconductor. The oxide is only a few nanometres thick, so the field is strong (same voltage, closer plates, stronger field: E = U/d).',
      why: ['Last step: the hill at the source end blocks the electrons; we want to flatten it without pouring current in the way a BJT does.', 'Control through an insulator by an electric field, and the gate draws almost no current.', 'Everyday: the switch in an electric toothbrush or power tool has its gate driven directly by a control chip｜Industry: protection switches and load switches in battery management systems (BMS) have their gates driven directly by a control chip'],
      mis: 'The thicker the glass the better — safer insulation — actually the thinner the glass, the stronger the gate field and the more responsive the control; real glass is only a few nanometres thick, and the price is vulnerability to static and excessive gate voltage, which punch straight through.',
      note: 'In real devices the gate is on the top surface of the crystal (here it is drawn on the front face); gates are nowadays usually doped polysilicon rather than metal, but the name is still MOS.',
      labels: ['E', 'B', 'C', 'gate', 'amB', 'vbb', 'bAxE', 'bump'], cam: cams.all,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, view: { gateK: 0 } }); },
      tick(t) { V.gateK = seg(t, 0.8, 3.2); }
    });
    S.push({
      sec: 'A Channel', title: 'Positive gate voltage: the channel forms',
      q: 'Apply a positive voltage to the gate — what happens under the glass?',
      body: 'Raise <b>U_GS</b> (the gate-to-source voltage) slowly from 0 to 2.5 V. The gate is positive, and through the glass it:<br>• <b>pushes the holes away</b> in the P region (they run backwards);<br>• <b>pulls electrons up under the glass</b>. Electrons in the source find that right next to the glass, the hill has been <b>flattened</b>, so they pour in and spread into a thin layer under the glass — this layer of electrons connects source to drain, and is called the <b>conducting channel</b>. The P-type surface has turned "N-type", which is why it is called an <b>inversion layer</b>.',
      one: 'The positive gate voltage pulls electrons under the glass and spreads them into a channel joining source and drain.', next: 'How much gate voltage does it take for a channel to appear?',
      hard: 'Strong inversion sets in when the surface potential reaches 2φ_F; the inversion-layer charge is Q_n ≈ −C_ox(U_GS − U_th). Where that comes from: the gate and the channel act like the two plates of a capacitor, and the part of the gate voltage above U_th pulls in an equal amount of electron charge according to Q = C·U.',
      why: ['Last step: now we have a gate; next, see how it flattens the hill that was in the way.', 'Spread an electron path between source and drain, and the device conducts.', 'Everyday: every MOSFET in a phone or computer CMOS chip conducts through this layer｜Industry: the on-resistance of the main switch in a switching power supply module is set by how "thick" the channel is'],
      mis: 'The electrons in the channel are "issued" by the gate — the gate is behind glass and cannot supply a single electron; every electron in the channel comes from the source (and the drain).',
      note: 'A real channel is only a few nanometres thick; on screen the electrons merely "lean" toward the gate side. Playing at 2× speed.',
      labels: ['E', 'B', 'C', 'gate', 'chan', 'amB', 'vbb', 'bAxE', 'bump'], cam: cams.all,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, speed: 2 }); },
      tick(t) { sim.UBE = 2.5 * seg(t, 1, 7); W.info = `U_GS = <b>${sim.UBE.toFixed(2)} V</b> · electrons in the channel: <b>${chanN()}</b> · I_G = <b>0</b>`; }
    });
    S.push({
      sec: 'A Channel', title: 'Threshold voltage: not enough gate voltage, no channel', g: { q: 'As the gate voltage rises slowly from 0, what happens to the drain current?', o: ['Almost 0 at first, then clearly appears past some threshold', 'Grows in proportion to the gate voltage from 0', 'Fully on the instant any gate voltage is applied'], a: 0, why: 'The gate voltage first has to push the holes out of the P region and flatten the hill before electrons can gather into a layer; that threshold is the threshold voltage U_th. Below it there is no channel yet, so almost no current.' },
      q: 'How much gate voltage does it take for a channel to appear?',
      body: 'Hold U_DS at 1 V and step U_GS up one notch at a time. For small gate voltages the hill barely changes, there are hardly any electrons in the channel, and I_D ≈ 0 — this is the <b>cutoff region</b> (off). Once the gate voltage passes a certain value the channel forms all at once and the current rises quickly. That value is the <b>turn-on voltage (threshold voltage) U_th</b>, about 1 V for this demo device.<br>Why a threshold: the gate voltage first has to push the holes out from under the glass and flatten the hill, and that part of the voltage is "spent for nothing"; only the excess goes into pulling electrons together into the channel.',
      one: 'U_GS < U_th: no channel (cutoff region); U_GS > U_th: channel forms.', next: 'Now that the channel exists, what happens when we apply U_DS?',
      hard: 'Below U_th there is still a tiny subthreshold current, varying as e^{u_GS/(nU_T)}.',
      why: ['Last step: the gate voltage went up from 0, but the channel does not appear from the very start.', 'Below U_th the device is off, above U_th it is on: you can tell the switching state at a glance.', 'Everyday: a MOSFET in a phone fast charger must have a turn-on voltage a control chip can drive directly｜Industry: when choosing MOSFETs for low-voltage servo / DC motor driver boards, check that U_th matches the drive voltage'],
      mis: 'Apply any gate voltage and there is a channel — the gate voltage first has to push away the holes at the surface and flatten the hill; electrons only start to accumulate above U_th.',
      note: '"Forms all at once" is a simplification: the real current grows continuously around U_th. This demo device takes U_th = 1 V; real power MOSFETs commonly have 1–4 V.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UGS: 0.6, UDS: 1, warm: 2, speed: 2, hero: true }); this.st = [0.6, 0.9, 1.2, 1.5, 2.0]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(4, Math.floor(t / 8)); if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE }; }
        const r = this.rows[k]; r.n = chanN(); r.I = sim.real().IC;
        W.info = '<table class="stair"><tr><th>U_GS</th><th>On screen: channel electrons</th><th>Actual I_D</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(1)} V</td><td>${x.n}</td><td>${fI(x.I)}</td></tr>`).join('') + '</table>';
      }
    });

    /* ================= B 加漏极电压 ================= */
    S.push({
      sec: 'B Apply U_DS', title: 'Small U_DS: the channel acts like a resistor',
      q: 'Now that the channel exists, what happens when we apply U_DS?',
      body: 'With U_GS = 2 V the channel is already there. Raise U_DS slowly from 0 to 0.3 V: on the board the channel turns into a <b>uniform slope</b>, and electrons run down it from source to drain. The larger U_DS, the steeper the slope and the bigger the current, with <b>I_D roughly proportional to U_DS</b> — the channel behaves like a resistor.<br>And the size of that resistor is set by U_GS (the thicker the channel, the smaller the resistance), which is why this stretch is called the <b>variable-resistance region</b>.',
      one: 'Small U_DS: the channel ≈ a resistor controlled by U_GS.', next: 'What if U_DS keeps increasing?',
      hard: 'i_D ≈ K[2(u_GS − U_th)u_DS − u_DS²], and for very small u_DS, R_DS ≈ 1/[2K(u_GS − U_th)]. Where it comes from: the number of electrons in the channel ∝ (u_GS − U_th), how fast they move ∝ the slope u_DS, and multiplying the two gives the current; as u_DS grows, the channel gets thinner at the drain end, hence the subtracted u_DS² term.',
      why: ['Last step: the channel is ready, but we do not yet know how current flows once the drain is biased.', 'For small U_DS a MOSFET is just a resistor, tuned by the gate voltage.', 'Everyday: the MOSFET in a phone power switch sits in this region when closed, with an on-resistance down to a few milliohms｜Industry: the on-resistance of synchronous rectifiers in switching power supply modules and of closed BMS protection switches'],
      mis: 'The resistance in the variable-resistance region is fixed — it varies with U_GS: the higher the gate voltage, the thicker the channel and the lower the resistance.',
      note: 'Here the channel is treated as equally thick all along; once U_DS grows, the channel thins at the drain end and the current stops being proportional to U_DS (next step).',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UGS: 2, UDS: 0, warm: 2, hero: true }); },
      tick(t) { sim.UCE = 0.3 * seg(t, 1, 8); const I = sim.real().IC; W.info = `U_DS = <b>${sim.UCE.toFixed(3)} V</b> · I_D = <b>${fI(I)}</b>` + (sim.UCE > 0.02 ? ` · U_DS / I_D = <b>${(sim.UCE / I).toFixed(0)} Ω</b>` : ''); }
    });
    S.push({
      sec: 'B Apply U_DS', title: 'More U_DS: pre-pinch-off, a waterfall at the drain, the current stops rising', g: { q: 'With the gate voltage fixed, U_DS keeps increasing. What happens to the drain current?', o: ['It rises, then barely rises any more', 'It rises in proportion the whole way, like a resistor', 'At some point the channel breaks and the current falls to 0'], a: 0, why: 'Once the channel at the drain end thins to "pinch-off", that spot becomes a waterfall: electrons arriving simply drop off, and how many drop is set only by how many the upstream channel delivers. So the current stops growing with U_DS, but it does not fall to 0 either — pinch-off is not an open circuit.' },
      q: 'What if U_DS keeps increasing?',
      body: 'Raise U_DS from 0.3 V to 3 V. The drain potential gets higher and higher, the voltage between gate and channel at the drain end (U_GD = U_GS − U_DS) gets smaller and smaller, and the channel there gets <b>thinner</b>. When U_GD drops to U_th, that is U_DS = U_GS − U_th, the gate voltage at the drain end is just too small to form a channel, and the channel disappears at the drain — <b>pre-pinch-off</b>.<br>Raise it further and all the extra voltage drops across that short stretch at the drain: on the board it looks like a <b>waterfall</b>, and electrons that reach it plunge straight down. The flow is set upstream (by the channel), and no matter how tall the waterfall gets, no more flows — <b>I_D is almost constant</b>, which is the <b>constant-current region</b>.',
      one: 'Past pre-pinch-off, extra U_DS only makes the "waterfall" taller; I_D stays essentially unchanged.', next: 'So what sets the size of that constant current?',
      hard: 'Pre-pinch-off condition: u_DS = u_GS − U_th (i.e. u_GD = U_th). In the constant-current region i_D ≈ K(u_GS − U_th)²(1 + λu_DS).',
      mis: '"Pinch-off" means no current — pre-pinch-off only removes that tiny bit of channel at the drain end; electrons are still "swept" across by the strong field, the current keeps flowing, it just stops increasing.',
      why: ['Last step: in the variable-resistance region I_D followed U_DS; what happens if U_DS gets larger?', 'Past pre-pinch-off, I_D is set by U_GS alone and does not follow U_DS — this is the prerequisite for amplification.', 'Everyday: MOSFET amplifier stages in speakers and headphones need to sit in the constant-current region｜Industry: LED constant-current drivers and electronic loads (test instruments) built from MOSFETs rely on it too'],
      note: 'On screen I_D is perfectly flat in the constant-current region; in reality the "waterfall" at the drain eats a little way upstream into the channel, so I_D rises slightly with U_DS (channel-length modulation, the λ in the formula). Note: many textbooks and English sources call the constant-current region the "saturation region", which means the exact opposite of saturation in a BJT.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UGS: 2, UDS: 0.3, warm: 2, hero: true }); },
      tick(t) { sim.UCE = 0.3 + 2.7 * seg(t, 1, 9); const I = sim.real().IC, pin = sim.UCE >= sim.Vov(); W.info = `U_DS = <b>${sim.UCE.toFixed(2)} V</b> (U_GS − U_th = ${sim.Vov().toFixed(2)} V) · I_D = <b>${fI(I)}</b> · <b>${pin ? 'past pre-pinch-off: constant-current region' : 'before pre-pinch-off: variable-resistance region'}</b>`; }
    });
    S.push({
      sec: 'B Apply U_DS', title: 'U_GS sets the constant current: the square law',
      q: 'So what sets the size of that constant current?',
      body: 'Hold U_DS at 3 V (already in the constant-current region) and step U_GS up. The higher the gate voltage, the thicker the channel, the more electrons, and the bigger the "upstream" flow: <b>I_D is roughly proportional to (U_GS − U_th)²</b>.<br>Why square: each extra bit of gate voltage adds one share more electrons to the channel; at the same time the pre-pinch-off point moves back, adding one share more "slope" along the channel — both are proportional to (U_GS − U_th), and multiplying them gives the square.<br>That is how a MOSFET is controlled: <b>gate voltage controls drain current</b>, not base current as in a BJT.',
      one: 'Constant-current region: I_D ≈ K(U_GS − U_th)², set by the gate voltage.', next: 'Your turn: go back to the circuit diagram from the start.',
      hard: 'Transconductance g_m = ∂i_D/∂u_GS = 2K(u_GS − U_th) = 2√(K·I_D).',
      why: ['Last step: in the constant-current region the current does not follow U_DS — so what sets it, and by what law?', 'Know U_GS and you can work out I_D; conversely, a desired current tells you the gate voltage.', 'Everyday: MOSFET amplifier stages in audio preamps and headphone amplifiers use this formula to set the bias｜Industry: MOSFET amplifier stages in the front end of test instruments and sensor signal conditioning use it to set the operating point'],
      mis: 'A MOSFET is exponential like a BJT — in the constant-current region the law is square, and as the gate voltage rises the current climbs far more "gently" than in a BJT.',
      note: 'The square law is an approximation for long-channel MOSFETs; short-channel devices in modern chips are closer to a straight-line relation, and near U_th it turns exponential again.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UGS: 1.5, UDS: 3, warm: 2, speed: 2, hero: true }); this.st = [1.5, 2.0, 2.5]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(2, Math.floor(t / 10)); if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE }; }
        const r = this.rows[k]; r.I = sim.real().IC; r.ov = sim.UBE - sim.Vth();
        W.info = '<table class="stair"><tr><th>U_GS</th><th>U_GS − U_th</th><th>(U_GS − U_th)²</th><th>Actual I_D</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(1)} V</td><td>${x.ov.toFixed(2)} V</td><td>${(x.ov * x.ov).toFixed(2)}</td><td>${fI(x.I)}</td></tr>`).join('') + '</table>';
      }
    });
    S.push({
      sec: 'B Apply U_DS', title: 'Hands on: the circuit diagram from the start', play: 'B',
      q: 'Try it yourself: go back to the circuit diagram from the start and turn the supplies yourself.',
      body: 'The circuit is the same as at the start: <b>V_GG</b> goes through a switch straight to the gate (no resistor needed — there is no current anyway), <b>V_DD</b> goes through a <b>lamp</b> to the drain, and the source is the common terminal.<br>Try it: ① drag V_GG to 0.8 V (below U_th) → cutoff region, lamp off, I_D ≈ 0; ② drag it to 2 V → constant-current region, I_D about 1 mA, with about 4 V left on U_DS; ③ keep V_GG = 2 V and drag V_DD from 6 V to 12 V → U_DS rises by 6 V while I_D grows only a tiny bit (constant current); ④ drag V_DD back to 6 V and V_GG to 4 V → the lamp takes most of the voltage, U_DS falls to a fraction of a volt, below U_GS − U_th, and the device enters the variable-resistance region, acting like a closed switch. Watch the gate ammeter throughout: <b>it stays at 0</b>.',
      one: 'The gate voltage sets the operating point: cutoff, constant current, variable resistance; the gate never carries current.', next: 'Next: plot these readings as characteristic curves.',
      hard: 'Drain loop: V_DD = I_D·R_D + U_DS (R_D is the lamp).',
      note: 'Demo device: U_th ≈ 1 V, K ≈ 1 mA/V²; the lamp is modelled as a fixed 2 kΩ resistor.',
      labels: LB.concat(LC, ['lampL']), cam: cams.all,
      enter() { setup({ UGS: 2, UDS: 3, warm: 2, hero: true, view: { full: true } }); Object.assign(W.circ, { VBB: 2, RB: 0, VCC: 6, RC: 2e3, sw: true }); W.solve(); },
      tick() { W.solve(); const I = sim.real().IC, st = sim.Vov() <= 0.02 ? 'cutoff region (lamp off)' : sim.UCE >= sim.Vov() ? 'constant-current region (I_D set by U_GS)' : 'variable-resistance region (like a closed switch)'; W.info = `U_GS = <b>${sim.UBE.toFixed(2)} V</b> · U_DS = <b>${sim.UCE.toFixed(2)} V</b> · I_D = <b>${fI(I)}</b> · I_G = <b>0</b><br>State: <b>${st}</b>`; },
      knobs: [
        { type: 'chips', label: 'Switch S', opts: [['on', 'Closed'], ['off', 'Open']], cur: () => W.circ.sw ? 'on' : 'off', on: v => { W.circ.sw = v === 'on'; } },
        { k: 'VBB', label: 'V_GG', min: 0, max: 4, step: 0.05, get: () => W.circ.VBB, set: v => W.circ.VBB = v, fmt: v => v.toFixed(2) + ' V' },
        { k: 'VCC', label: 'V_DD', min: 0, max: 12, step: 0.1, get: () => W.circ.VCC, set: v => W.circ.VCC = v, fmt: v => v.toFixed(1) + ' V' },
        { k: 'Tc', label: 'Temperature', min: -20, max: 120, step: 1, fmt: v => v + ' °C' },
        { k: 'speed', label: 'Playback speed', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= C 曲线与放大 ================= */
    const ugsSet = [1.5, 1.75, 2.0, 2.25];
    S.push({
      sec: 'C Curves and Amplification', title: 'Output characteristic curves: slanted first, then flat',
      q: 'If we plot these readings, what shape do we get?',
      body: 'Fix a U_GS, sweep U_DS from 0 to 5 V and record I_D, and you trace one line; pick another U_GS and trace another.<br>Every line goes: <b>rising at a slant</b> (variable-resistance region) → bends at the <b>pre-pinch-off</b> point → <b>almost flat afterwards</b> (constant-current region). Joining the bend points of all the lines gives the pre-pinch-off locus u_DS = u_GS − U_th. Each step of U_GS is the same size, yet the lines get further apart — that is the square law (I_D ∝ (U_GS − U_th)²: the higher up you go, the more extra current each 0.25 V adds).',
      one: 'Output characteristics = one "slanted, then flat" line for each U_GS.', next: 'How do we amplify a signal with such a flat line?',
      mis: 'Every line bends at the same U_DS — the bend is at U_DS = U_GS − U_th, and the higher the gate voltage, the further right it bends.',
      note: 'The four lines are drawn for U_GS = 1.5, 1.75, 2.0, 2.25 V; on screen the constant-current part is almost flat, while real curves tilt slightly upwards (channel-length modulation).',
      labels: ['vbb', 'vcc', 'amB', 'amC'], cam: cams.chart,
      enter() { setup({ UGS: 1.5, UDS: 0, warm: 1, view: { chartMode: 'curve' } }); W.chart.ymax = iAt(2.25, 5).IC * 1.2; this.k = -1; },
      tick(t) {
        V.board = 1 - seg(t, 0.3, 1.8); V.chart = seg(t, 1.2, 2.6); if (t < 2.6) return;
        const T = 6, k = Math.min(ugsSet.length - 1, Math.floor((t - 2.6) / T)), u = Math.min(1, (t - 2.6 - k * T) / (T - 0.6));
        if (k !== this.k) { this.k = k; sim.UBE = ugsSet[k]; W.chart.curves[k] = { label: 'U_GS = ' + ugsSet[k].toFixed(2) + ' V', pts: [] }; }
        sim.UCE = 5 * u * u; const I = sim.real().IC; if (u < 1) W.chart.curves[k].pts.push([sim.UCE, I]); W.chart.live = [sim.UCE, I];
        W.info = `U_GS = <b>${sim.UBE.toFixed(2)} V</b> · U_DS = <b>${sim.UCE.toFixed(2)} V</b> · I_D = <b>${fI(I)}</b>`;
      }
    });
    S.push({
      sec: 'C Curves and Amplification', title: 'Amplification: a tiny gate wobble swings the drain current a lot',
      q: 'How do we amplify a signal with such a flat line?',
      body: 'Let U_GS <b>wobble gently by ±50 mV</b> around 2 V (a small signal). The hill at the source rises and falls with it, the electrons in the channel come and go, and <b>I_D swings widely</b>: Δi_D = g_m·Δu_GS (g_m is the <b>transconductance</b>: how much the drain current changes per 1 V of gate voltage. It is simply the slope of the square-law curve from the last step at 2 V; the higher the gate voltage, the steeper the curve and the larger g_m). On the oscilloscope the solid line is g_m × Δu_GS and the dashed line is i_D, and the two almost coincide.<br>Put a resistor in series with the drain and the current swing becomes a voltage swing — this is a <b>common-source amplifier</b>. Unlike a BJT, throughout the whole process <b>the gate carries no current at all</b>.',
      one: 'A small Δu_GS → g_m times as much Δi_D; the gate draws no current.', next: 'Replay: how the MOSFET is built up step by step.',
      hard: 'g_m = 2K(U_GS − U_th), about 2 mS here. Common-source gain A_u ≈ −g_m·R_D (the current swings by g_m·Δu_GS and turns into a voltage swing across R_D; the minus sign is because more current means a bigger drop across R_D and therefore a lower drain voltage).',
      why: ['To amplify a signal, we need to know how much the drain current swings when the gate voltage wobbles a little.', 'One number, g_m, tells you the amplifying ability of the device: voltage gain ≈ g_m × R_D.', 'Everyday: MOSFETs in phone RF front ends and headphone amplifiers are sized by g_m to set the gain｜Industry: MOSFET amplifier stages in the input stages of test instruments and in sensor signal-conditioning front ends'],
      mis: 'g_m is a "current gain" like the β of a BJT — g_m is measured in mS (current ÷ voltage), and says how much the current changes per 1 V of gate voltage; a MOSFET gate carries no current, so there is no current gain to speak of.',
      note: 'The oscilloscope shows only current; to get voltage amplification you also need a resistor in series with the drain (common-source amplification). ±50 mV is small enough for the square-law curve to look straight; wobble too much and the waveform distorts.',
      labels: LB.concat(['vbb', 'vcc', 'amB', 'amC']), cam: cams.chart,
      enter() { setup({ UGS: 2, UDS: 4, warm: 2, hero: true, view: { board: 0, chart: 1, chartMode: 'scope' } }); this.I0 = sim.real().IC; this.gm = (iAt(2.01, 4).IC - iAt(1.99, 4).IC) / 0.02; W.chart.betaDraw = 1; this.ts = 0; },
      tick(t) {
        sim.UBE = 2 + 0.05 * Math.sin(2 * Math.PI * t / 4); const I = sim.real().IC;
        if (t - this.ts > 0.05) { this.ts = t; W.chart.scope.push([t, I, this.I0 + this.gm * (sim.UBE - 2)]); if (W.chart.scope.length > 300) W.chart.scope.shift(); }
        W.info = `u_GS = <b>${(sim.UBE * 1000).toFixed(0)} mV</b> · i_D = <b>${fI(I)}</b> · g_m ≈ <b>${(this.gm * 1000).toFixed(2)} mS</b> · i_G = <b>0</b>`;
      }
    });

    /* ================= D 回放 ================= */
    S.push({
      sec: 'D Recap', title: 'Replay: how a MOSFET is built up',
      q: 'Look back: how is a MOSFET built up step by step?',
      body: '<b>Two N pieces sandwiching a P piece</b> (back-to-back PN junctions, no conduction) → <b>add glass + a metal plate</b> (the gate: insulated, no current) → <b>positive gate voltage</b> (electrons pulled under the glass, channel grows) → <b>threshold voltage</b> (below it there is no channel: cutoff region) → <b>small U_DS</b> (channel acts like a resistor: variable-resistance region) → <b>large U_DS</b> (pre-pinch-off, a waterfall at the drain: constant-current region) → <b>U_GS sets the current</b> (square law) → <b>plot the curves</b>.',
      one: 'Every new piece answers the question left open by the previous step.', next: 'That completes all three devices: diode, BJT, and MOSFET.',
      labels: ['E', 'B', 'C', 'gate', 'chan', 'bump', 'cliff'], cam: cams.all,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, view: { gateK: 0 } }); this.s = 0; this.cam2 = false; },
      tick(t) {
        V.gateK = seg(t, 0.5, 2); sim.UBE = 2 * seg(t, 2.5, 5); sim.UCE = 3 * seg(t, 6, 9);
        if (t > 6.5 && this.s === 0) { this.s = 1; W.autoHero = W.autoLaunch = true; W.pickHero(); }
        if (t > 11 && !this.cam2) { this.cam2 = true; ctx.goCam(cams.chart); W.chart.ymax = iAt(2.25, 5).IC * 1.2; W.chart.curves = ugsSet.map(u => ({ label: 'U_GS = ' + u.toFixed(2) + ' V', pts: Array.from({ length: 80 }, (_, i) => { const x = 5 * Math.pow(i / 79, 1.6); return [x, iAt(u, x).IC]; }) })); W.chartDirty = true; }
        if (t > 11) { V.board = 1 - seg(t, 11, 12.5); V.chart = seg(t, 12, 13.5); }
      }
    });
    S.setup = setup; S.cams = cams; S.iAt = iAt;
    return S;
  };
})();
