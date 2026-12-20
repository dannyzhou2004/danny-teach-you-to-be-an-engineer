/* 第 1 章剧本：PN 结怎样一步步长出来。每步：上一步的问题 → 新零件 → 一句话 → 下一个问题 */
(function () {
  window.Story = function (W, ctx) {
    const sim = W.sim, V = W.V, C = Sim.C, L = C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
    const seg = (t, a, b) => ease((t - a) / (b - a));
    const cams = {
      atom: { target: [0, 0, -0.36], r: 5.2, th: 0, ph: 1.0 },
      pair: { target: [0.3, 0, -0.36], r: 5.8, th: 0, ph: 1.0 },
      crys: { target: [0.6, 0, 0.6], r: 19.5, th: 0, ph: 0.8 },
      crysC: { target: [0.6, 0.4, 1.6], r: 22, th: 0, ph: 0.68 },
      both: { target: [0.8, 3.0, -0.8], r: 26, th: 0, ph: 0.38 },
      bothC: { target: [0.8, 2.8, 0.2], r: 28, th: 0, ph: 0.4 },
      junc: { target: [0, 1.0, 0.3], r: 15, th: 0, ph: 0.72 }
    };
    function setup(o) {
      W.defaults(); Object.assign(V, o.view || {});
      sim.mode = o.mode || 'slab'; sim.dope = o.dope || 'i'; sim.Vs = o.Vs || 0; sim.V = o.V || 0; sim.Tc = o.T == null ? 27 : o.T;
      sim.bend = o.bend == null ? 1 : o.bend; sim.genOn = o.gen !== false; sim.recOn = o.rec !== false; sim.replenish = o.rep !== false; sim.frozen = false;
      sim.reset(); W.hero = null; W.heroHole = null; W.seatReveal = null; W.wireDots.forEach(d => d.m.visible = false); W.wireDots = []; W.netAcc = 0; W.slides = [];
      if (o.dopants !== false && sim.mode !== 'slab' || (sim.mode === 'slab' && sim.dope !== 'i')) W.assignDopants(o.dopOpts);
      else W.dopants = [];
      if (o.warm) { const f = sim.frozen; for (let i = 0; i < o.warm * 30; i++) sim.step(1 / 30); sim.frozen = f; }
      sim.events.length = 0; for (const k in sim.rate) sim.rate[k] = 0;
      W.counters = { d: sim.stats.eDiff + sim.stats.hDiff, r: sim.stats.eDrift + sim.stats.hDrift };
      W.info = ''; W.timeScale = o.speed || 1;
    }
    const pairAt = (x, z, heroE, heroH) => {
      const e = sim.add('e', x, z, 'gen'), h = sim.add('h', x, z, 'gen'); e.born = h.born = true; e.noRec = h.noRec = true;
      sim.emit({ type: 'gen', x, z }); if (heroE) W.hero = e; if (heroH) { W.heroHole = h; h.hold = true; } return { e, h };
    };
    const S = [];

    /* ================= 0 总览：先看二极管在电路里干什么，再钻进去 ================= */
    const OVL = ['ovA', 'ovK', 'ovPkg'];
    S.push({
      sec: '0 Overview', title: 'What does a diode do in a circuit?',
      g: { q: 'The bulb is on. Where is the current larger, in the wire <b>before</b> the bulb or in the wire <b>after</b> it?', o: ['Before the bulb, because it “uses up” some of the current', 'The current is the same in both', 'After the bulb, because it speeds up the current'], a: 1, why: 'In a single-loop circuit, the current is the same everywhere. The bulb “uses up” <b>energy</b> by turning it into light and heat. Every bit of charge that leaves the + terminal returns to the − terminal. (Common misconception: current gets used up.)' },
      q: 'Before we look inside, what does a diode actually do in a circuit?',
      why: ['Circuits often need current to flow only one way, for example to turn AC into DC or protect against a battery inserted backward.', 'It lets current through in one direction and blocks it in the other.', 'Everyday use: bridge rectifiers in phone chargers and reverse-polarity protection in battery holders.｜In industry: input bridge rectifiers in variable-frequency drives and rectifier diodes in 24 V PLC power supplies.'],
      note: 'The battery is modeled with zero internal resistance, the bulb as a fixed resistor, and the wires as ideal conductors with zero resistance.',
      body: 'A battery, a diode, and a bulb make a single loop. The battery <b>+ terminal connects to the diode anode</b> (the triangle end of the symbol). Current leaves the + terminal, passes through the diode <b>in the direction the triangle points</b>, lights the bulb, and returns to the − terminal. The ammeter reads 12 mA.',
      one: 'Connect it forward and current flows. The bulb lights up.', next: 'What if you connect the battery backward?',
      hard: 'When a silicon diode conducts under forward bias, only about 0.6–0.7 V is across it. The rest of the voltage drops across the bulb.',
      mis: 'You might expect a diode to work like a wire, whichever way you connect it. Watch what happens when you reverse it.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ mode: 'joined', warm: 1 }); W.ov.show({ fwd: true }); }
    });
    S.push({
      sec: '0 Overview', title: 'Reverse the battery and the diode blocks current',
      q: 'What if you connect the battery backward?',
      body: 'Flip the battery and the + terminal now connects to the <b>cathode</b> (the end with the bar). Current trying to go the other way <b>is blocked</b> at the diode. The bulb goes out and the ammeter reads ≈ 0 (in reality, only nanoamps or even picoamps).<br>Think of a diode as a <b>one-way valve</b> in a pipe. It lets current flow only in the direction the triangle points. Rectification (turning AC into DC), reverse-polarity protection, and circuit protection all use this behavior.',
      one: 'A diode controls which way current can flow.', next: 'What makes it work in only one direction? Let’s look inside.',
      hard: 'Under reverse bias, a tiny reverse saturation current I_S still flows. We’ll build up to where it comes from later in this chapter. Too much reverse voltage causes reverse breakdown, which we’ll cover with Zener diodes.',
      mis: 'It’s easy to think the diode has zero voltage across it when you reverse the battery. The full battery voltage actually drops across the diode, even with no appreciable current.',
      note: 'Reverse current is shown as 0. A real diode under reverse bias still has a tiny leakage current, and too much reverse voltage causes reverse breakdown.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ mode: 'joined', warm: 1 }); W.ov.show({ fwd: false }); }
    });
    S.push({
      sec: '0 Overview', title: 'A look inside the diode',
      q: 'What makes it work in only one direction? Let’s look inside.',
      body: 'Zoom in on the diode in the circuit diagram. First you see the actual component, with a black body and two leads. <b>The end with the silver band is the cathode</b>. Now make the package transparent. Inside is a small piece of <b>silicon crystal</b>. The <b>P region</b> on the left connects to the anode, the <b>N region</b> on the right connects to the cathode, and the boundary between them is called the <b>PN junction</b>.<br>In this chapter, we’ll figure out why this junction lets current through in only one direction.',
      one: 'Inside the diode = a piece of silicon that is half P and half N.', next: 'Where do we start? With the smallest piece, a single atom.',
      mis: 'The valve is an analogy. The silicon itself makes the diode one-way, with no moving parts.',
      note: 'The real chip is only a fraction of a millimeter on a side, much smaller than shown. The atoms in the crystal are drawn on a flat square grid.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ mode: 'joined', warm: 2 }); W.ov.show({ fwd: true, dive: true, endCam: cams.crys, onArrive: () => W.showStepLabels(['pReg', 'nReg']) }); }
    });

    /* ================= A 原子与键 ================= */
    S.push({
      sec: 'A Atoms and bonds', title: 'A silicon atom',
      q: 'Where do we start? With something you already know, the atom.',
      why: ['To see why silicon sometimes conducts and sometimes barely does, start with its smallest pieces.', 'The outer electrons determine whether a material conducts.', 'Everyday use: silicon in phone chips and solar panels.｜In industry: silicon in input rectifier diodes in variable-frequency drives and chips in PLCs.'],
      body: 'Here’s a silicon atom viewed from above. The nucleus and inner electrons sit in the middle and take no part in conduction. The <b>4 outer electrons</b> are the ones to watch. Why those? The nucleus holds the inner electrons tightly. The outer ones are farthest away and easiest to pull free. Whether silicon conducts depends on whether those 4 electrons can move.',
      one: 'A silicon atom has 4 outer electrons.', next: 'What happens when two silicon atoms come together?',
      hard: 'For silicon, Z = 14 and the electron configuration is 1s²2s²2p⁶3s²3p². The 4 electrons in 3s and 3p are the valence electrons.',
      mis: 'The circles might look like planetary orbits. Here they just show which atom the electrons belong to.',
      note: 'The sizes of the atom and electrons are purely schematic.',
      labels: ['atom', 'outer'], cam: cams.atom,
      enter() { setup({ view: { atomR: 0, orbit: 1, carriersOn: false } }); }
    });
    S.push({
      sec: 'A Atoms and bonds', title: 'Covalent bonds: two atoms join hands',
      q: 'What happens when two silicon atoms come together?',
      why: ['We’ve seen one atom. To see how a piece of silicon forms, look at how atoms connect.', 'A covalent bond holds the atoms together tightly and ties up their outer electrons.', 'Everyday use: silicon wafers in phone chips and solar panels.｜In industry: the silicon in photovoltaic modules and PLC control chips is held together by covalent bonds.'],
      body: 'Each atom contributes 1 outer electron, and the two atoms <b>share them between them</b>. This pair belongs to both atoms and holds them together in a <b>covalent bond</b>. Why share? The atom is most stable with 8 outer electrons around it. Silicon has only 4 of its own, so it makes up the rest by sharing with its neighbors.',
      one: 'Covalent bond = a pair of electrons shared by two atoms.', next: 'What do you get when lots of atoms join hands like this?',
      note: 'We’ve drawn only two atoms and one pair of electrons. In reality, each silicon atom forms a bond with each of 4 neighbors, as you’ll see in the next step.',
      hard: 'The two electrons in a covalent bond have opposite spins. The bond energy is about 2.3 eV (Si–Si).',
      mis: 'Myth: A covalent bond is a little stick. — Actually: The thin stick just shows which atoms are connected. The pair of electrons is what actually holds them together.',
      labels: ['atom', 'bond'], cam: cams.pair,
      enter() { setup({ view: { atomR: 0, orbit: 1, pair: 0.001, carriersOn: false } }); },
      tick(t) { V.pair = Math.max(0.001, seg(t, 0.8, 3)); }
    });
    S.push({
      sec: 'A Atoms and bonds', title: 'Growing a crystal: every outer electron is tied down',
      q: 'What do you get when lots of atoms join hands like this?',
      why: ['We’ve seen just two atoms. In a real piece of silicon, countless atoms are linked together.', 'Now you can see what happens to the outer electrons throughout the material: every one is tied down by a bond.', 'Everyday use: single-crystal silicon wafers in phone chips.｜In industry: crystalline silicon cells in photovoltaic modules have this same orderly structure.'],
      body: 'Each silicon atom uses its 4 outer electrons to form 1 bond with each of its 4 neighbors. As the pattern repeats, it grows into an orderly <b>crystal</b>. We’re looking down on a single layer. Notice that <b>every outer electron is tied down in a bond</b>, so none can move freely.',
      one: 'In a pure silicon crystal, all the outer electrons are tied down in bonds.', next: 'With all those electrons tied down, can pure silicon still conduct?',
      hard: 'Real silicon has the diamond crystal structure (each atom bonds to 4 neighbors in a tetrahedral arrangement). The lattice constant is 0.543 nm and the atomic density is about 5×10²² cm⁻³.',
      mis: 'The grid looks flat because we’ve drawn just one layer. The real crystal extends in three dimensions.',
      note: 'The three-dimensional tetrahedral structure is drawn as a flat square grid.',
      labels: ['crys'], cam: cams.crys,
      enter() { setup({ view: { atomR: 0, orbit: 1, pair: 1, carriersOn: false } }); },
      tick(t) { V.atomR = 12 * seg(t, 0.8, 5); V.orbit = 1 - seg(t, 0.3, 1.2); if (V.orbit < 0.01) { V.orbit = 0; V.pair = 0; } }
    });

    /* ================= B 自由电子与空穴 ================= */
    S.push({
      sec: 'B Free electrons and holes', title: 'Heat: an electron breaks free',
      q: 'With all those electrons tied down, can pure silicon still conduct?',
      why: ['As we saw, the electrons are tied down in bonds, so pure silicon hardly conducts.', 'A free electron can move around the crystal and carry current.', 'Everyday use: thermistors measuring temperature and devices heating up in summer.｜In industry: on-chip temperature sensors and parameter drift as control cabinets heat up.'],
      body: 'Barely. Heat keeps the atoms throughout the crystal vibrating. Every so often a bond shakes hard enough for <b>an electron to break free</b> and wander around the crystal. That’s a <b>free electron</b>. Follow this blue ball. Let’s call it <b>Little Blue</b>.<br>This rarely happens. At room temperature, only one electron breaks free for every few trillion silicon atoms. That’s why pure silicon conducts so little.',
      one: 'Heat lets a tiny fraction of electrons break loose and become free electrons.', next: 'When an electron breaks free, what does it leave behind in the bond?',
      hard: 'At room temperature, the free-electron concentration in pure silicon is n_i ≈ 10¹⁰ cm⁻³, or just 1 free electron per 5×10¹² atoms.',
      mis: 'Myth: Free electrons are added from outside. — Actually: A free electron was already in the crystal. It simply broke free of its bond.',
      note: 'The free electrons are slowed down, and only motion in the plane is shown.',
      labels: ['crys', 'hero', 'hole'], cam: cams.crys,
      enter() { setup({ gen: false, rec: false, view: { jiggle: 1 } }); this.done = false; },
      tick(t) { if (!this.done && t > 1.6) { this.done = true; pairAt(0.3, -0.36, true, true); } }
    });
    S.push({
      sec: 'B Free electrons and holes', title: 'A hole: a bond is missing an electron',
      q: 'When an electron breaks free, what does it leave behind in the bond?',
      body: 'That bond is now <b>missing an electron</b>. The empty spot is called a <b>hole</b> (the red ring). Watch an electron from the next bond jump over to fill it. The empty spot moves to the neighboring bond. <b>The electron jumps one spot left, and the hole moves one spot right</b>. A hole is a missing electron. The spot it leaves behind is positive, so you can treat it as a moving <b>positive charge</b>.',
      one: 'A hole is a missing electron in a bond. When a neighbor fills the spot, the hole moves.', next: 'If you connect a battery, which way do the free electrons and holes go?',
      why: ['When the electron broke free, it left an empty spot in its bond.', 'A neighbor can fill that spot and move it along. It behaves like a moving positive charge, so it can also carry current.', 'Everyday use: electrons and holes work together in solar cells and LEDs.｜In industry: holes carry current on the P-type side of rectifier diodes and photovoltaic modules.'],
      hard: 'The collective motion of many valence-band electrons can be modeled as a quasiparticle with charge +q and effective mass m_p*.',
      mis: 'Myth: A hole is a real little ball, just like an electron. — Actually: The red ring marks an empty spot. The neighboring electrons are what actually move.',
      note: 'The hole moves one spot at a time in the same direction here so you can see how each spot is filled. With no battery connected, holes wander randomly just like free electrons.',
      labels: ['crys', 'hero', 'hole'], cam: { target: [1.2, 0, -0.2], r: 9, th: 0, ph: 0.9 },
      enter() { setup({ gen: false, rec: false, view: { jiggle: 0.4 } }); this.p = pairAt(0.3, -0.36, true, true); this.tn = 1.5; },
      tick(t) { if (t > this.tn && t < 18) { this.p.h.x += 0.6; this.tn = t + 1.3; } }
    });
    S.push({
      sec: 'B Free electrons and holes', title: 'Connect a battery: electrons and holes drift in opposite directions',
      q: 'If you connect a battery, which way do the free electrons and holes go?',
      why: ['We have electrons and holes that can move. So far they’ve just wandered randomly, producing no net current.', 'The electric field adds an overall direction to the random motion of electrons and holes, making current flow.', 'Everyday use: current in the wires from a flashlight battery to its bulb.｜In industry: an electric field also drives current in the wires from a 24 V power supply to sensors in a control cabinet.'],
      body: 'Attach electrodes at both ends and connect a battery and an ammeter in series. <b>Connect the battery + terminal to the left end</b>. The left side is now at a higher potential and an <b>electric field</b> points from left to right through the crystal. Negative electrons are pulled toward the + terminal and <b>drift left</b>. Holes act like positive charges and <b>drift right</b>. The overall motion the field adds to their random motion is called <b>drift</b>. They move in opposite directions but contribute to <b>current in the same direction: left to right</b> (by convention, current follows the motion of positive charge). Electrons leave the left electrode and loop through the wires and battery back to the right electrode, so <b>electrons in the wire move opposite to the current</b>.',
      one: 'The electric field makes electrons and holes drift in opposite directions, producing current in the same direction.', next: 'Pure silicon has so few free electrons that the ammeter reads only a few dozen nanoamps. How could we make it conduct much better?',
      hard: 'Conductivity σ = q(nμ_n + pμ_p). For each type of carrier, multiply how many there are (n, p) × how readily they drift in a field (mobility μ) × how much charge they carry (q), then add the two contributions. In pure silicon, n = p = n_i and σ ≈ 3×10⁻⁶ S/cm. Apply 1.5 V to a sample 1 cm long with a 1 mm² cross section and you get about 44 nA.',
      mis: 'Myth: Current flows in the same direction as the electrons. — Actually: In the wire, conventional current points opposite to the motion of electrons.',
      note: 'Drift is sped up on screen. Real drift is much slower than thermal motion. Thermal excitation and recombination also happen more often here.',
      labels: ['crys', 'batt', 'amm', 'cur', 'curE', 'curH', 'wireE', 'cP', 'cN'], cam: cams.crysC,
      enter() { setup({ Vs: 1.5, warm: 25, view: { circuit: 'battery', ammeterOn: true } }); W.pickHero(); }
    });

    /* ================= C 掺杂 ================= */
    S.push({
      sec: 'C Doping', title: 'N-type: add phosphorus and get an extra electron',
      q: 'Pure silicon has so few free electrons. How could we make it conduct much better?',
      why: ['Pure silicon has so few free electrons that the current is only a few dozen nanoamps.', 'A little phosphorus gives you about a million times as many free electrons, so you can set how well the silicon conducts.', 'Everyday use: diodes in phone chips and the N region of an LED.｜In industry: engineers choose which dopant goes where and how much to use in drive bridge rectifier diodes and PLC chips.'],
      body: 'Add a little <b>phosphorus</b> (orange) to the crystal. Deliberately adding a small number of other atoms to pure silicon is called <b>doping</b>. Phosphorus has <b>5 outer electrons</b>. It uses 4 to bond with its neighbors, so <b>the 5th has no bond to join</b>. A little heat lets it break loose and become a free electron. The phosphorus atom, now short an electron, becomes a <b>fixed ⊕ ion</b>. We call this <b>N-type</b> silicon (N stands for negative because negatively charged electrons carry the current).',
      one: 'In N-type silicon, each phosphorus atom donates a free electron and becomes a fixed ⊕ ion.', next: 'Can we do the reverse and create lots of holes?',
      hard: 'The donor ionization energy is about 0.045 eV, much smaller than E_g. Nearly all donors are ionized at room temperature: n ≈ N_D.',
      mis: 'Myth: N-type silicon is negatively charged. — Actually: N-type silicon as a whole is electrically neutral. There are as many ⊕ ions as free electrons.',
      note: 'The dopant concentration is exaggerated by several million times. In a real device, there is about one phosphorus atom for every five million silicon atoms.',
      labels: ['nReg', 'pAtom'], cam: cams.crys,
      enter() {
        setup({ dope: 'n', gen: false, dopOpts: { hold: true, reveal: 0 } });
        W.dopants.forEach((d, i) => { d.t0 = 0.4 + i * 0.05; d.t1 = 2.6 + i * 0.12; });
        const d0 = W.dopants[0]; if (d0) { const a = W.atomPos(d0.atom); ctx.label('pAtom').pos.set(a.x, 0.35, a.z); }
      },
      tick(t) { W.dopants.forEach(d => { d.reveal = seg(t, d.t0, d.t0 + 0.5); if (!d.ionized && t > d.t1) { d.ionized = true; d.carrier.hold = false; d.carrier.orbitAt = null; Engine.audio.tick(); } }); }
    });
    S.push({
      sec: 'C Doping', title: 'P-type: add boron and pull in an electron',
      q: 'Can we do the reverse and create lots of holes?',
      why: ['N-type silicon gives us extra electrons. To make something that behaves differently in each direction, we also need material rich in holes.', 'Boron doping creates lots of holes, giving us P-type silicon, where holes carry the current.', 'Everyday use: rectifier diodes in phone chargers and LED indicators (P-type next to N-type).｜In industry: NPN / PNP bipolar junction transistors (three layers) in PLC transistor outputs.'],
      body: 'This time, add <b>boron</b> (purple). Boron has only <b>3 outer electrons</b>. When it bonds with 4 neighbors, it’s <b>one electron short</b>. It takes an electron from a nearby bond and becomes a <b>fixed ⊖ ion</b>. The bond that lost the electron is left with a <b>hole</b>. We call this <b>P-type</b> silicon (P stands for positive because holes carry the current).',
      one: 'In P-type silicon, each boron atom creates a hole and becomes a fixed ⊖ ion.', next: 'How many free electrons and holes are in the same piece of silicon?',
      hard: 'The acceptor ionization energy is about 0.045 eV. At room temperature, p ≈ N_A.',
      mis: 'Myth: P-type silicon is positively charged. — Actually: P-type silicon as a whole is electrically neutral. There are as many ⊖ ions as holes.',
      note: 'The dopant concentration is exaggerated here too.',
      labels: ['pReg', 'bAtom'], cam: cams.crys,
      enter() {
        setup({ dope: 'p', gen: false, dopOpts: { hold: true, reveal: 0 } });
        W.dopants.forEach((d, i) => { d.t0 = 0.4 + i * 0.05; d.t1 = 2.6 + i * 0.12; d.carrier.hidden = true; });
        const d0 = W.dopants[0]; if (d0) { const a = W.atomPos(d0.atom); ctx.label('bAtom').pos.set(a.x, 0.35, a.z); }
      },
      tick(t) {
        W.dopants.forEach(d => {
          d.reveal = seg(t, d.t0, d.t0 + 0.5);
          if (!d.ionized && t > d.t1) {
            d.ionized = true; const h = d.carrier, a = W.atomPos(d.atom);
            const from = new THREE.Vector3(); W.holeBondPos(h, from);
            W.flyTo(from, new THREE.Vector3(a.x, 0.05, a.z), 0.35, W.mats.dotM, () => { h.hidden = false; h.hold = false; });
            Engine.audio.tick();
          }
        });
      }
    });
    S.push({
      sec: 'C Doping', title: 'Majority and minority carriers',
      q: 'How many free electrons and holes are in the same piece of silicon?',
      why: ['After doping, the same piece of silicon contains both electrons and holes, but in vastly different numbers.', 'Keep track of which is which. Majority carriers account for the large forward current, and minority carriers account for the tiny reverse current.', 'Everyday use: diode leakage increases in devices that heat up in summer.｜In industry: allow for changes in reverse leakage current from −40 ~ 85 °C in control cabinets and outdoor equipment.'],
      body: 'Free electrons and holes can both carry current, so we call them <b>charge carriers</b>. In N-type silicon, free electrons are the <b>majority carriers</b>, roughly as numerous as the phosphorus atoms. Heat also occasionally creates an electron–hole pair. The hole is a <b>minority carrier</b>. Surrounded by electrons, it quickly gets filled in and disappears in a flash. In P-type silicon it’s the other way around: holes are the majority carriers, and electrons are the minority carriers.',
      one: 'Majority carriers come from doping and minority carriers from thermal excitation. There’s an enormous difference in their numbers.', next: 'Try it yourself. How much does doping change conductivity?',
      hard: 'The law of mass action gives n·p = n_i². At a given temperature, heat creates electron–hole pairs at a fixed rate, and the recombination rate is proportional to n·p. In equilibrium, the rates match, so n·p is fixed. More electrons means fewer holes. At N_D = 10¹⁶ cm⁻³, p = 10⁴ cm⁻³, which is 12 orders of magnitude below the majority-carrier concentration.',
      mis: 'Myth: Minority and majority carriers are about equally numerous. — Actually: The numbers might look similar on screen, but they differ by a factor of a trillion or more.',
      note: 'Minority carriers are shown far more often than they occur. Otherwise you wouldn’t see any.',
      labels: ['nReg'], cam: cams.crys,
      enter() { setup({ dope: 'n', T: 80 }); },
      tick() { const ne = sim.e.filter(c => !c.dying).length, nh = sim.h.filter(c => !c.dying).length; W.info = `Right now: <b>${ne}</b> free electrons (majority carriers) · <b>${nh}</b> holes (minority carriers)`; }
    });
    S.push({
      sec: 'C Doping', title: 'Try it yourself: doping and conductivity', play: 'C',
      q: 'Try it yourself. How much does doping change conductivity?',
      body: 'Try this: ① Choose “Pure silicon” under Doping, set the battery to 1.5 V, and note the ammeter reading. ② Switch to “N-type” and see how many orders of magnitude the reading jumps. Mostly blue balls (electrons) are moving in the crystal. ③ Switch to “P-type”. Now it’s mostly red rings (holes). ④ Go back to pure silicon, drag the temperature to 120 °C, and see how much the reading changes.',
      one: 'Doping increases conductivity by a factor of about a million.', next: 'Next, let’s explain what it takes to break free in terms of energy.',
      labels: ['crys', 'batt', 'amm', 'cur', 'curE', 'curH', 'wireE', 'cP', 'cN', 'nReg', 'pReg'], cam: cams.crysC,
      enter() { setup({ dope: 'i', Vs: 1.5, warm: 20, view: { circuit: 'battery', ammeterOn: true } }); },
      knobs: [{ k: 'dope', type: 'chips', label: 'Doping', opts: [['i', 'Pure silicon'], ['n', 'N-type'], ['p', 'P-type']] }, { k: 'Vs', label: 'Battery voltage', min: 0, max: 3, step: 0.1, fmt: v => v.toFixed(1) + ' V' }, { k: 'Tc', label: 'Temperature', min: -20, max: 120, step: 1, fmt: v => v + ' °C' }]
    });

    /* ================= D 能量展板 ================= */
    S.push({
      sec: 'D Energy board', title: 'Set up the board: energy goes on the vertical axis',
      q: 'What does it take for an electron to break free?',
      body: 'It takes <b>energy</b>. An electron tied down in a bond has low energy, and one that has broken free has higher energy. To draw that energy, we put a <b>board</b> behind the crystal. <b>The vertical axis shows electron energy, and the horizontal axis lines up with positions in the crystal</b> (follow the vertical dashed lines). Think of it like a drawing of field lines. <b>The board is a diagram, with no physical parts or circuit</b>.',
      one: 'On the board, horizontal axis = position in the crystal and vertical axis = electron energy.', next: 'What happens when we put the electrons on the board at their energy levels?',
      why: ['Breaking free takes energy, which you can’t see in the picture of the crystal.', 'Draw each electron’s energy as a height and you can see at a glance which are tied down and which are free.', 'Everyday use: understanding how LEDs emit light and solar cells generate electricity.｜In industry: the same energy band diagram helps explain how temperature affects photovoltaic modules and power devices (IGBT / MOSFET).'],
      hard: 'That’s how you get an energy band diagram: an E–x plot.',
      mis: 'Myth: Height on the board is height in space. — Actually: Height on the board represents energy. Position in the crystal is on the horizontal axis.',
      note: 'The board lines up only with the left-to-right position x. Positions at different depths in the crystal are projected onto the same plane.',
      labels: ['crys', 'board', 'bAxE', 'bAxX'], cam: cams.both,
      enter() { setup({ gen: false, rec: false, warm: 0, view: { board: 0, boardFill: -1, boardCarriers: false, egOn: false } }); for (let i = 0; i < 4; i++) { const x = -7 + i * 4.5; pairAt(x, (i % 2 ? 0.4 : -0.8)); } sim.e.forEach(c => c.noRec = false); },
      tick(t) { V.board = seg(t, 0.5, 3); }
    });
    S.push({
      sec: 'D Energy board', title: 'Sort the electrons by energy: two bands',
      q: 'What happens when we put the electrons on the board at their energy levels?',
      body: 'Start with the <b>electrons tied down in bonds</b>. They all have similarly low energies, so they fill a row of seats at the bottom of the board. This is the <b>valence band</b>. Now add the handful of <b>free electrons</b>. Their higher energies put them in the upper band, the <b>conduction band</b>. An electron at position x in the crystal sits at the same x on the board.',
      one: 'Electrons tied down in bonds sit in the lower band (valence band). Free electrons sit in the upper band (conduction band).', next: 'Why is the space between the bands empty?',
      why: ['The board is ready. Now we can plot the electrons by energy.', 'You get two bands. The lower one (valence band) is full of electrons tied down in bonds. The upper one (conduction band) contains electrons that can move freely.', 'Everyday use: LEDs emitting light and solar panels producing power.｜In industry: photovoltaic modules and on-chip diode temperature sensors both come down to which band the electrons occupy.'],
      hard: 'In a solid, atomic energy levels broaden into bands. Bonding states form the valence band, and antibonding states form the conduction band.',
      mis: 'Myth: The upper and lower bands are two different places in the crystal. — Actually: An electron in either band can be at the same spot in the crystal. The two bands represent different energies.',
      note: 'Each seat represents a large group of electrons. The real valence band has far more electrons, with energies that don’t line up in evenly spaced seats.',
      labels: ['crys', 'board', 'bAxE', 'bAxX', 'cb', 'vb'], cam: cams.both,
      enter() {
        setup({ gen: false, rec: false, view: { board: 1, boardFill: 1, boardCarriers: true, egOn: false } });
        for (let i = 0; i < 4; i++) { const x = -7 + i * 4.5; const p = pairAt(x, (i % 2 ? 0.4 : -0.8)); p.e.onBoard = false; p.h.onBoard = false; }
        W.seatReveal = new Set(); this.col = 0; this.tn = 0.6; this.eDone = false;
      },
      tick(t) {
        const NXA = 31;
        if (this.col < NXA && t > this.tn) {
          const i = this.col++; this.tn = t + 0.09;
          for (let r = 0; r < 3; r++) { const k = i * 3 + r, x = -L + i * 0.6, z = -1.6 + r * 1.4; const to = new THREE.Vector3(); W.seatPos(k, to); W.flyTo(new THREE.Vector3(x, 0.05, z), to, 0.9, W.mats.dotM, () => W.seatReveal && W.seatReveal.add(k)); }
        }
        if (this.col >= NXA && !this.eDone && t > this.tn + 1) {
          this.eDone = true;
          sim.e.forEach(c => { const a = new THREE.Vector3(); W.freePos(c, a); const b = new THREE.Vector3(); W.boardElecPos(c, b); W.flyTo(a, b, 1.1, W.mats.eM, () => { c.onBoard = true; }); });
          sim.h.forEach(h => h.onBoard = true);
          setTimeout(() => { W.seatReveal = null; }, 1500);
        }
      }
    });
    S.push({
      sec: 'D Energy board', title: 'Band gap: the minimum energy to break free',
      q: 'Why is the space between the bands empty?',
      body: 'An electron is <b>either tied down or free</b>, with no halfway state, so there’s nowhere it can sit between the two bands. The distance between them is the <b>minimum energy needed</b> to break free from a bond. We call it the <b>band gap E_g</b>. Watch what happens with thermal excitation. When an electron breaks free of a bond in the crystal, it jumps from the lower band to the upper one on the board and leaves an empty seat below.',
      one: 'Band gap E_g = the minimum energy needed to break free from a bond.', next: 'After the jump, what is the empty seat in the lower band?',
      why: ['We saw a blank space between the two bands. What does it mean?', 'The band gap measures how hard it is to break free and helps determine whether a material is a conductor, a semiconductor, or an insulator.', 'Everyday use: gallium nitride, which has a wider band gap, is used in fast chargers and blue LEDs.｜In industry: silicon (1.12 eV) works well for chips and power devices in PLCs and variable-frequency drives.'],
      hard: 'E_g(Si) ≈ 1.12 eV, and n_i ∝ T^{3/2}·e^{−E_g/2kT}. A larger E_g means fewer intrinsic charge carriers. Where does the exponential come from? The typical thermal energy is about kT (0.026 eV at room temperature). Electrons that have much more energy than kT are exponentially rarer. Only a tiny fraction have enough energy to cross a 1.12 eV band gap.',
      mis: 'Myth: Electrons can sit in the middle of the band gap. — Actually: In a pure crystal, there are no seats for electrons in the band gap. Impurities can add energy levels there.',
      note: 'We’ve drawn only pure silicon. Phosphorus and boron dopants add a few seats (impurity levels) just inside the edges of the gap, which are omitted here.',
      labels: ['crys', 'board', 'bAxE', 'bAxX', 'cb', 'vb', 'eg', 'hero'], cam: cams.both,
      enter() { setup({ gen: false, rec: false, view: { board: 1, egOn: true, proj: true } }); for (let i = 0; i < 3; i++) pairAt(-7 + i * 5, -0.8); this.k = 0; },
      tick(t) { if (this.k < 3 && t > 1.5 + this.k * 4) { const x = -4 + this.k * 4; pairAt(x, 0.4, true, false); this.k++; } }
    });
    S.push({
      sec: 'D Energy board', title: 'A hole on the board: an empty seat in the lower band',
      q: 'After the jump, what is the empty seat in the lower band?',
      body: 'It’s a <b>hole</b>. The bond missing an electron in the crystal and the empty seat in the lower band on the board have <b>exactly the same x position</b> (follow the dashed line connecting them). As a neighboring electron fills in and the hole moves, the empty seat on the board moves too. Remember, the board is just an energy-versus-position plot. It has no wires connecting the two bands into a loop.',
      one: 'Hole = an empty seat in the valence band, corresponding to a bond missing an electron in the crystal.', next: 'What happens when we put P-type and N-type silicon together?',
      hard: 'Hole energy increases downward. The lower the empty seat, the lower the missing electron’s energy and the higher the hole’s energy.',
      mis: 'Myth: The two bands on the board are like two wires forming a circuit. — Actually: The two bands show energies on a diagram. There are no wires on the board.',
      note: 'The empty seat is shown moving one spot at a time in one direction. With no electric field, it moves randomly.',
      labels: ['crys', 'board', 'bAxE', 'bAxX', 'cb', 'vb', 'hero', 'hole', 'bhole'], cam: cams.both,
      enter() { setup({ gen: false, rec: false, view: { board: 1, egOn: true, proj: true } }); this.p = pairAt(0.3, -0.36, true, true); this.tn = 1.5; },
      tick(t) { if (t > this.tn && t < 25) { this.p.h.x += 0.6; this.tn = t + 1.4; } }
    });
    S.push({
      sec: 'D Energy board', title: 'Try it yourself: temperature and doping on the energy board', play: 'D',
      q: 'Try it yourself. What do temperature and doping look like on the board?',
      body: 'Try this: ① With pure silicon selected, drag the temperature from −20 °C to 120 °C. Watch the upper-band electrons and lower-band empty seats increase <b>at the same time</b>. ② Switch to “N-type”. The upper band suddenly has more electrons, and the empty seats below are hard to spot. ③ Switch to “P-type” and watch the reverse happen. Each time, look at the crystal in front and see which electron or hole each point on the board represents.',
      one: 'The board shows at a glance which carriers are more abundant.', next: 'Next, we’ll put P-type and N-type silicon together.',
      labels: ['crys', 'board', 'bAxE', 'bAxX', 'cb', 'vb', 'eg', 'nReg', 'pReg'], cam: cams.both,
      enter() { setup({ dope: 'i', warm: 15, view: { board: 1 } }); },
      knobs: [{ k: 'dope', type: 'chips', label: 'Doping', opts: [['i', 'Pure silicon'], ['n', 'N-type'], ['p', 'P-type']] }, { k: 'Tc', label: 'Temperature', min: -20, max: 120, step: 1, fmt: v => v + ' °C' }]
    });

    /* ================= E PN 结形成 ================= */
    S.push({
      sec: 'E Forming the PN junction', title: 'Put them together: diffusion and recombination',
      q: 'What happens when we put P-type and N-type silicon together?',
      why: ['A piece of N-type or P-type silicon on its own looks the same at both ends. One-way conduction comes from the boundary between the two types.', 'Make one side of the same piece of silicon P-type and the other N-type. The boundary is the PN junction, the heart of a diode.', 'Everyday use: PN junctions in LED indicators and solar panels.｜In industry: bridge rectifiers at variable-frequency drive inputs and freewheeling diodes across relay coils in control cabinets.'],
      body: 'P-type silicon on the left has lots of holes, and N-type silicon on the right has lots of electrons. Their boundary is the <b>PN junction</b>. Electrons spread from where they’re more concentrated to where they’re less concentrated. This is <b>diffusion</b>, like a drop of ink spreading in water. Electrons diffuse left and holes diffuse right. When they meet near the junction, they <b>recombine</b>. An electron falls into a hole, and the pair disappears in a flash.',
      one: 'Concentration differences drive electrons and holes to diffuse across the junction. When they meet, they recombine.', next: 'What’s left near the junction after recombination?',
      hard: 'The diffusion current J = qD·dn/dx is driven by the concentration gradient. Picture each electron wandering randomly, equally likely to go left or right. With fewer electrons on the left and more on the right, more cross from right to left than the other way. The steeper the concentration gradient, the greater the net flow.',
      mis: 'Myth: Electrons are “pulled” across by positive charges. — Actually: At this point there’s no electric field. Random motion and the concentration difference are enough to produce net diffusion.',
      note: 'We’ve slowed this step down to a little over ten seconds. In reality it happens on a picosecond timescale.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb'], cam: cams.junc,
      enter() { setup({ mode: 'joined', bend: 0, rep: false, gen: false, view: { board: 1 } }); },
      tick(t) { if (t > 12 && !sim.frozen) { sim.frozen = true; W.info = '<b>Pause here.</b> What changed near the junction?'; } }
    });
    S.push({
      sec: 'E Forming the PN junction', title: 'The ions left behind create an electric field',
      q: 'What’s left near the junction after recombination?',
      why: ['Diffusion and recombination left uncompensated ions near the junction.', 'The ions create a field that opposes diffusion, turning the junction into a barrier. This is where one-way conduction comes from.', 'Everyday use: varactor diodes for tuning radios rely on depletion layer width changing with voltage.｜In industry: the depletion layer also gives diodes in switching power supplies their junction capacitance.'],
      body: 'What’s left are <b>fixed ions</b>. On the right are ⊕ ions (phosphorus ions whose electrons left). On the left are ⊖ ions (boron ions that still have the electrons they captured, while the corresponding holes have been filled). This region has no free charge carriers and is called the <b>depletion layer</b>. The positive and negative ions create an electric field inside the PN junction, so we call it the <b>built-in electric field</b>. It <b>points from ⊕ to ⊖, from N to P</b> (follow the orange arrows). The field pushes electrons back toward the N region and holes back toward the P region, opposing diffusion.',
      one: 'Ions in the depletion layer create a built-in electric field (N → P) that opposes further diffusion.', next: 'An electric field means there’s a voltage difference. Which side is at the higher voltage?',
      hard: 'Depletion layer width W = √(2ε(N_A+N_D)V_bi/(qN_AN_D)), about 0.1–1 µm. With heavier doping, enough ions fit in a narrower region to sustain the same voltage. That’s why N_A and N_D are in the denominator.',
      mis: 'Myth: The depletion layer is completely empty. — Actually: The depletion layer still contains fixed ions. They’re what creates the electric field.',
      note: 'The board goes dim for now so you can focus on the crystal. We’ll update the board over the next two steps.',
      labels: ['pReg', 'nReg', 'field', 'dep', 'board'], cam: cams.junc,
      enter() { setup({ mode: 'joined', bend: 0, rep: false, gen: false, view: { board: 1, boardDim: 0.75, boardBend: 0, ionGlow: true } }); for (let i = 0; i < 300; i++) sim.step(1 / 30); sim.events.length = 0; },
      tick(t) { sim.bend = Math.max(0.0, seg(t, 1, 6)); V.fieldLines = sim.bend; if (t > 6.5) { sim.replenish = true; sim.genOn = true; } }
    });
    S.push({
      sec: 'E Forming the PN junction', title: 'Which side is at the higher voltage? Let’s measure',
      q: 'An electric field means there’s a voltage difference. Which side is at the higher voltage?',
      body: 'Imagine taking voltmeter readings point by point along the crystal, then drawing them as this <b>orange wall</b> in front. <b>The N region has the higher potential and the P region has the lower potential</b> (the N region lost electrons and is left with ⊕ ions). The wall rises only through the depletion layer and is flat on either side. The height difference is called the <b>built-in potential</b>, about 0.7 V for silicon.',
      one: 'The built-in electric field puts the N region at a potential about 0.7 V higher than the P region.', next: 'What does higher or lower potential mean for an electron?',
      why: ['The electric field in the depletion layer means there’s a voltage difference.', 'The built-in potential tells you how high this step is, about 0.7 V for silicon.', 'Everyday use: diodes in a phone charger bridge rectifier start conducting appreciably at about 0.6–0.7 V.｜In industry: rectifier diodes in 24 V PLC power supplies and drive bridge rectifiers have the same roughly 0.7 V forward drop, with the same underlying cause.'],
      hard: 'V_bi = (kT/q)·ln(N_A·N_D/n_i²), about 0.72 V when N_A = N_D = 10¹⁶ cm⁻³. Where does that come from? The electron concentrations differ by a factor of N_D÷(n_i²/N_A). Each extra kT/q (26 mV) of barrier height reduces the fraction of electrons that can cross by a factor of 1/e. To balance that concentration difference, the barrier height has to be kT/q times the logarithm of that factor.',
      mis: 'A PN junction may look like a battery. If you connect wires to both ends, voltages at the metal contacts exactly cancel the built-in potential, so there’s no external voltage reading and no current (the ammeter reads 0 in “Dynamic equilibrium”, two steps from now).',
      note: 'Taking voltmeter readings point by point is a thought experiment. With a real voltmeter, the contact voltages cancel the built-in potential so you can’t measure it that way (see “Common misconception”). The potential wall is drawn as a smooth line.',
      labels: ['pReg', 'nReg', 'field', 'phi', 'phiHi', 'phiLo'], cam: { target: [0.6, 1.2, 2.2], r: 16, th: 0, ph: 0.28 },
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, boardDim: 0.75, boardBend: 0, ionGlow: true, fieldLines: 1 } }); },
      tick(t) { V.phiWall = seg(t, 0.6, 3.2); }
    });
    S.push({
      sec: 'E Forming the PN junction', title: 'Flip it: electron energy bends into a slope',
      q: 'What does higher or lower potential mean for an electron?',
      body: 'Electrons carry negative charge, so <b>the higher the electric potential, the lower an electron’s energy</b>. To see electron energy, <b>turn the potential wall upside down</b>. Watch the orange line fly to the board and flip over. The two bands <b>bend into a slope</b> with the N region low and the P region high. This energy slope is called a <b>potential barrier</b>. An electron going from N to P has to climb it. A hole behaves the other way, as if the empty seat floats up.',
      one: 'Electron energy = electric potential flipped upside down. That bends the bands into a slope (the potential barrier).', next: 'The slope holds back diffusion. Does that mean the electrons stop moving?',
      why: ['The potential wall describes what a positive charge sees. For an electron, use the energy of a negative charge.', 'The potential barrier shows how far uphill an electron has to go to get across.', 'Everyday use: LED indicators and reverse-polarity protection in battery holders.｜In industry: freewheeling diodes in PLC output modules and optocoupler-isolated inputs work by lowering or raising this slope.'],
      hard: 'Electron potential energy E = −qφ. A negative charge has lower energy at a higher potential, so flip the plot. At equilibrium, the Fermi level is the same everywhere and the bands bend by qV_bi.',
      mis: 'Myth: The slope is a real hill in the crystal. — Actually: The crystal is flat. The slope shows up only on the energy board.',
      note: 'The slope is drawn as a smooth curve. The actual shape is two joined parabolic segments that curve in opposite directions.',
      labels: ['pReg', 'nReg', 'phi', 'board', 'cb', 'vb'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, boardDim: 0.75, boardBend: 0, ionGlow: true, fieldLines: 1, phiWall: 1, flip: 0 } }); },
      tick(t) { V.flip = seg(t, 0.8, 4); if (t > 4.2) V.flip = -1; V.boardBend = seg(t, 4.0, 6.5); V.boardDim = 0.75 * (1 - seg(t, 4.0, 6.5)); }
    });
    S.push({
      sec: 'E Forming the PN junction', title: 'Dynamic equilibrium: carriers keep crossing and net current is zero',
      g: { q: 'Connect the two ends with just a wire and no battery. What does the ammeter read? What are the electrons near the junction doing?', o: ['It reads 0, but electrons keep crossing the junction in both directions', 'It reads 0 because the electrons all stop moving', 'There is a little current because the N region has so many electrons that they keep diffusing into the P region'], a: 0, why: 'Thermal motion never stops. Now and then an electron gets over the slope (diffusion), and now and then a minority carrier slides back down (drift). The crossing rates match, so the net current is zero. Look at the counters on screen. The two numbers are about the same.' },
      q: 'The slope holds back diffusion. Does that mean the electrons stop moving?',
      body: 'They’re still moving! Occasionally an electron with enough energy gets over the slope (<b>diffusion</b>). Now and then a minority-carrier electron from the P region slides down it (<b>drift</b>). Check the counters. The two directions have about the same number of crossings. Join the ends with a wire, and <b>the ammeter reads 0 and no electrons circulate through the wire</b>. This is <b>dynamic equilibrium</b>. Microscopically, carriers keep crossing both ways. Macroscopically, the net current is zero.',
      one: 'At equilibrium, diffusion and drift cancel and the net current is zero.', next: 'What if we add a battery to lower or raise the slope?',
      why: ['The slope holds back diffusion, but thermal motion never stops.', 'With no applied voltage, the two flows cancel exactly. Apply a voltage and you upset that balance.', 'Everyday use: an unpowered LED indicator stays dark.｜In industry: drive input bridge rectifiers and relay freewheeling diodes supply no power of their own after switch-off (a PN junction can’t act as a battery).'],
      hard: 'J_n = qμ_n·n·E + qD_n·dn/dx = 0. The diffusion and drift terms are equal in magnitude and opposite in direction.',
      mis: 'Zero net current still allows motion. The carriers keep moving, and the flows in opposite directions cancel.',
      note: 'This step runs 4 times faster. The simulated temperature is higher so crossings are easier to spot. The counts fluctuate randomly, but their rates get closer the longer you watch.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cnt', 'cP', 'cN'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, speed: 4, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'short', ammeterOn: true, counters: true } }); }
    });

    /* ================= F 加电压 ================= */
    S.push({
      sec: 'F Applying voltage', title: 'Forward bias: lower the slope',
      q: 'What if we add a battery to lower the slope?',
      body: 'Connect the battery <b>+ to P and − to N</b>. This is <b>forward bias</b>. The applied voltage opposes the built-in potential, so the potential wall gets shorter, <b>the slope on the board gets lower</b>, and the depletion layer narrows. More electrons get over the slope, more recombinations flash, the ammeter reading rises, and electrons start circling through the wires. <b>Current flows from P to N</b>.',
      one: 'Forward bias lowers the slope and the current rises sharply.', next: 'How much does the current rise for each small increase in voltage?',
      why: ['With no applied voltage, the two flows cancel. To get current, you have to upset that balance.', 'Forward bias lowers the slope so lots of majority carriers can cross and the diode conducts.', 'Everyday use: a lit LED and a conducting rectifier diode in a charger.｜In industry: both the conducting pair in a drive input bridge rectifier and the freewheeling diode conducting just after a relay coil switches off are forward-biased.'],
      hard: 'The potential barrier falls to q(V_bi − u) because the applied voltage opposes the built-in potential and subtracts from the barrier height. Injected minority carriers diffuse and recombine on the other side. An LED makes those recombinations release photons.',
      mis: 'It’s tempting to picture the battery pushing electrons all the way through. Thermal motion takes electrons over the lowered slope, and the battery replenishes them.',
      note: 'Far fewer electrons cross the slope on screen, and they move much more slowly. At 0.62 V in a real diode, trillions of electrons cross the junction each second. For scale, an ammeter reading of 1 mA corresponds to about 6 quadrillion electrons per second.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cur', 'curE', 'curH', 'wireE', 'cP', 'cN', 'phi'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'battery', ammeterOn: true } }); W.pickHero(c => c.x > 2); },
      tick(t) { sim.V = 0.62 * seg(t, 1, 5); }
    });
    S.push({
      sec: 'F Applying voltage', title: 'Exponential growth: lower the slope a little, get a lot more current',
      q: 'How much does the current rise for each small increase in voltage?',
      body: 'Lower the slope a little and the number of electrons that can cross <b>grows by a factor each time</b>. That’s because high-energy electrons are rarer, with their numbers falling off exponentially as energy goes up. In a real silicon diode, <b>each 60 mV increase in voltage makes the current 10 times as large</b>. So the diode barely conducts below 0.5 V, and the current shoots up once you pass 0.7 V. Watch the voltage rise one step at a time and compare the readings in the table.',
      one: 'Current grows exponentially with voltage and increases tenfold every 60 mV.', next: 'What if we reverse the battery?',
      why: ['Forward bias gives us current. How exactly does current depend on voltage?', 'Remember “tenfold every 60 mV” and you can estimate the voltage and current of a diode in a circuit.', 'Everyday use: a small increase in LED indicator current makes a noticeable difference in brightness.｜In industry: on-chip diode junctions used as temperature sensors rely on this same exponential relationship.'],
      hard: 'i = I_S(e^{u/U_T} − 1), U_T = kT/q ≈ 26 mV, U_T·ln10 ≈ 60 mV.',
      mis: 'A diode might seem to switch on abruptly at 0.7 V. Its curve is continuously exponential, and 0.7 V is roughly where current becomes appreciable.',
      note: 'The simulated temperature is higher, so the crossing rate on screen rises less steeply. The right column shows values for a real diode.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cur'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, ionGlow: true, phiWall: 1, circuit: 'battery', ammeterOn: true } }); this.st = [0, 0.2, 0.4, 0.6]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(3, Math.floor(t / 9)); const cnt = () => sim.stats.eDiff + sim.stats.hDiff - sim.stats.eDrift - sim.stats.hDrift;
        if (k !== this.k) { this.k = k; sim.V = this.st[k]; this.rows[k] = { V: sim.V, c0: cnt(), t0: t }; }
        const r = this.rows[k]; r.rate = Math.max(0, (cnt() - r.c0) / Math.max(1, t - r.t0)); r.I = sim.realI();
        W.info = '<table class="stair"><tr><th>Applied voltage</th><th>Simulation: net crossings per second</th><th>Real diode current</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(2)} V</td><td>${x.rate.toFixed(2)}</td><td>${W.fmtI(x.I)}</td></tr>`).join('') + '</table>';
      }
    });
    S.push({
      sec: 'F Applying voltage', title: 'Reverse bias: a higher slope leaves only minority carriers',
      g: { q: 'Connect the battery backward to reverse-bias the diode. What happens to the current if you double the reverse voltage?', o: ['It stays tiny and barely changes', 'It is exactly 0, with no current at all', 'It doubles, just like in a resistor'], a: 0, why: 'Under reverse bias, only thermally generated minority carriers get swept across the slope. A steeper slope doesn’t create any more of them, so the current is tiny (on the order of fA) and barely changes with voltage. That’s reverse saturation current, and its magnitude is greater than 0.' },
      q: 'What if we reverse the battery?',
      body: 'Connect the battery <b>+ to N and − to P</b>. This is <b>reverse bias</b>. The potential wall gets higher, the <b>slope on the board gets steeper and higher</b>, and the depletion layer widens. Majority carriers can no longer get over the slope. Only thermally generated minority carriers get swept across as soon as they reach it. This current is <b>tiny</b> (the ammeter reads in fA, and 1 fA is one quadrillionth of an amp), and <b>it barely changes as you increase the reverse voltage</b>. A steeper slope can sweep across all the minority carriers available, but it can’t create any more. That’s why we call it <b>reverse saturation current</b>.',
      one: 'Reverse bias raises the slope, leaving only a tiny minority-carrier current.', next: 'Does temperature affect this tiny current?',
      why: ['Forward bias lets current through. How does our one-way valve close when you reverse the battery?', 'Reverse bias raises the slope so majority carriers can’t cross. The diode cuts off, with only a tiny reverse saturation current leaking through.', 'Everyday use: each diode in a charger bridge rectifier spends half the time blocking current under reverse bias.｜In industry: bypass diodes in photovoltaic junction boxes are normally reverse-biased.'],
      hard: 'Reverse current ≈ −I_S and is set by minority-carrier generation. Depletion layer width W ∝ √(V_bi − u). More reverse voltage exposes more fixed ions to sustain a taller barrier, widening the depletion layer. The ions on the two sides act like capacitor plates. A greater distance between them means less capacitance, so increasing reverse voltage lowers the depletion capacitance.',
      mis: 'Myth: A reverse-biased diode carries no current at all. — Actually: A reverse-biased diode still carries a tiny current, and that current is very sensitive to temperature.',
      note: 'The height of the slope under reverse bias is compressed on screen. The minority-carrier generation rate is greatly exaggerated.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cur', 'curE', 'curH', 'cP', 'cN', 'phi', 'field'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'battery', ammeterOn: true } }); },
      tick(t) { sim.V = -2 * seg(t, 1, 4); }
    });
    S.push({
      sec: 'F Applying voltage', title: 'Turn up the heat: more minority carriers, more reverse current',
      g: { q: 'Keep the reverse bias fixed and raise the temperature by 10 °C. Roughly how does the reverse current change?', o: ['It barely changes, because temperature affects only very small things', 'It roughly doubles', 'It falls to one-tenth of its original value'], a: 1, why: 'Reverse current depends on thermally generated minority carriers. Breaking free means crossing the full band gap. As temperature rises, the number of electrons with enough energy rises exponentially, roughly doubling for every 10 °C increase. That’s where temperature drift comes from.' },
      q: 'Does temperature affect this tiny current?',
      body: 'Yes, a lot. At higher temperatures, thermal excitation creates many more electron–hole pairs (more little pops in the crystal), and the slope sweeps across proportionally more minority carriers. <b>Reverse current roughly doubles for every 10 °C rise in temperature</b>. Why so sensitive? An electron has to cross the entire band gap to break free. Very few have enough energy to do that. A small rise in temperature boosts their numbers exponentially. This change in device behavior with temperature is called <b>temperature drift</b>, and that’s where it comes from here.',
      one: 'Higher temperature → more minority carriers → larger reverse current.', next: 'Let’s replay the whole model from the start.',
      why: ['Reverse current depends on thermally generated minority carriers. Temperature determines how many there are.', 'Knowing how sensitive it is to heat lets you allow enough margin for high temperatures.', 'Everyday use: electronics in a car parked in the summer sun develop more leakage.｜In industry: leakage changes with temperature from −40 ~ 85 °C in control cabinets and outdoor equipment, and chips use diode junctions as temperature sensors.'],
      hard: 'I_S ∝ n_i² ∝ T³·e^{−E_g/kT}. Why n_i²? Minority-carrier concentration = n_i² ÷ doping concentration. Doping concentration stays fixed as temperature changes, so minority-carrier concentration follows n_i².',
      mis: 'Myth: Temperature only affects the tiny reverse current, so it doesn’t matter. — Actually: Temperature also matters under forward bias. At the same forward current, the forward voltage drops by about 2 mV per degree.',
      note: 'Doubling every 10 °C is a rough rule of thumb. Depending on the device, doubling takes a rise of about 6–10 °C. Minority-carrier generation is greatly exaggerated on screen.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', V: -2, warm: 3, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'battery', ammeterOn: true } }); },
      tick(t) { sim.Tc = 27 + 50 * seg(t, 1.5, 7); W.info = `Temperature <b>${sim.Tc.toFixed(0)} °C</b> · Real reverse current <b>${W.fmtI(sim.realI())}</b>`; }
    });
    S.push({
      sec: 'F Applying voltage', title: 'Try it yourself: the circuit from the start', play: 'F',
      q: 'Go back to the circuit from the start and adjust the battery yourself.',
      body: 'We’re back to the same circuit: a <b>battery + diode + bulb</b> in a single loop. You adjust the <b>battery voltage</b> (drag to a negative value = reverse the battery). The circuit itself sets how much voltage drops across the diode.<br>Watch three things at once: which carriers cross the junction in the crystal, how high the slope is on the board, and what the bulb and ammeter do. Try this: ① Slowly raise the voltage from 0. When does the bulb start to glow? ② Drag to a negative voltage. The bulb goes out and the slope gets higher. ③ Raise the forward battery voltage to 3 V. The diode still has only about 0.7 V across it. Press F to ride along with Little Blue.',
      one: 'Connect the battery forward and the diode takes about 0.7 V, leaving the rest for the bulb. Reverse it and the full battery voltage drops across the diode, with current ≈ 0.', next: 'Finally, let’s replay how the whole model came together.',
      hard: 'The loop equation is V_S = U_D + I·R, and I = I_S(e^{U_D/U_T} − 1). Where the two curves cross is the operating point (load-line method).',
      mis: 'Under forward bias, the diode voltage stays close to 0.6–0.7 V as the battery voltage goes up. The extra voltage drops across the bulb.',
      note: 'The bulb is modeled as a fixed 150 Ω resistor. The height of the slope follows U_D, the voltage across the diode, as the battery voltage is adjusted.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cur', 'curE', 'curH', 'wireE', 'cP', 'cN', 'phi', 'field', 'hero', 'lampL'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', V: 0.6, warm: 3, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'battery', ammeterOn: true, lamp: true } }); W.Vsrc = 2; W.solve(); W.pickHero(c => c.x > 2); W.autoHero = true; },
      tick() { W.solve(); const I = sim.realI(); W.info = `Battery <b>${W.Vsrc.toFixed(2)} V</b> = Diode <b>${W.Vd.toFixed(3)} V</b> + Bulb <b>${Math.abs(I * W.Rlamp) < 5e-4 ? '0.000' : (I * W.Rlamp).toFixed(3)} V</b> · Current <b>${W.fmtI(I)}</b>`; },
      knobs: [{ k: 'Vsrc', label: 'Battery voltage', min: -3, max: 3, step: 0.01, get: () => W.Vsrc, set: v => W.Vsrc = v, fmt: v => (v >= 0 ? '+' : '') + v.toFixed(2) + ' V' }, { k: 'Tc', label: 'Temperature', min: -20, max: 120, step: 1, fmt: v => v + ' °C' }, { k: 'speed', label: 'Playback speed', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= G 回放 ================= */
    S.push({
      sec: 'G Replay', title: 'Replay: how the model came together',
      q: 'Looking back, how did we build this model step by step?',
      body: '<b>Atom</b> (4 outer electrons) → <b>Bond</b> (a shared pair) → <b>Crystal</b> (all tied down) → <b>Thermal excitation</b> (free electron + hole) → <b>Doping</b> (N-type ⊕, P-type ⊖) → <b>Energy board</b> (valence band, conduction band, band gap) → <b>Put P and N together</b> (diffusion, recombination, ions, electric field) → <b>Potential wall</b> (N high, P low) → <b>Flip it</b> (both bands bend into a slope = potential barrier) → <b>Dynamic equilibrium</b> (crossings cancel) → <b>Apply voltage</b> (lower or raise the slope).',
      one: 'Each new piece answered a question left by the previous step.', next: 'Next chapter: two PN junctions back to back = a bipolar junction transistor (BJT).',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'phi'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { atomR: 0, carriersOn: false, dopantsOn: false, board: 0, phiWall: 0, boardBend: 0 } }); },
      tick(t) {
        V.atomR = 12 * seg(t, 0.3, 3); V.carriersOn = t > 3.2; V.dopantsOn = t > 3.2;
        V.board = seg(t, 4, 5.5); V.phiWall = seg(t, 6, 7.5); V.flip = t > 7.6 && t < 9.6 ? seg(t, 7.6, 9.6) : -1; V.boardBend = seg(t, 9.4, 10.8);
        if (t > 11 && V.circuit === 'none') V.circuit = 'battery', V.ammeterOn = true; if (t > 11) sim.V = 0.55 * seg(t, 11, 13);
      }
    });
    S.setup = setup; S.cams = cams;
    return S;
  };
})();
