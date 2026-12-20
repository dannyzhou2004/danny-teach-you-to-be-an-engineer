/* 第 1 章 软核：弹珠乐园。每一步都标明对应硬核的哪几步（phys，从 0 数）。
   和硬核用同一个仿真：弹珠就是电子，坑就是空穴，所以两边的逻辑一一对应。 */
(function () {
  window.StoryM1 = function (W, M, ctx, P) {
    const sim = W.sim, V = M.V, setup = P.setup, L = Sim.C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    const cams = {
      table: { target: [-0.8, 0.2, 1.0], r: 23, th: 0, ph: 0.58 },
      low: { target: [-0.8, 0.4, 1.2], r: 23, th: 0, ph: 0.32 },
      wide: { target: [-0.8, 0.0, 2.0], r: 25.5, th: 0, ph: 0.45 },
      cmp: { target: [-1.6, 1.8, -2.2], r: 29, th: 0, ph: 0.42 }
    };
    /* 先按硬核的方式设好仿真（同一个 sim），再设比喻场景 */
    function mset(o, mv) { setup(Object.assign({ warm: 2 }, o)); M.defaults(); Object.assign(V, mv || {}); M.compare = 0; M.resetCounts(); }
    const S = [];
    /* 圆盘先托着自己的弹珠（或守着自己的坑），再一个接一个地送出去 */
    function release(t) { W.dopants.forEach(d => { if (!d.ionized && t > d.t1) { d.ionized = true; d.carrier.hold = false; d.carrier.orbitAt = null; Engine.audio.tick(); } }); }
    const wrap = (i, extra) => Object.assign({}, P[i], { phys: [i] }, extra || {});
    const ML = ['mMarble', 'mPit', 'mShake', 'mHigh', 'mHero'], ML2 = ['mShake', 'mHigh', 'mHero'];

    /* ================= 0 总览（两版共用） ================= */
    S.push(wrap(0, {
      why: ['Many devices need current to flow only one way, like traffic through a one-way gate.', 'Let it through in one direction and block it in the other.', 'Everyday: chargers turn the AC from a wall outlet into DC, and reverse-battery protection keeps a circuit from burning out.｜In industry: variable-frequency drives convert incoming AC to DC before using it, and 24 V power supply modules use rectification.'],
      note: 'This step shows the actual circuit, before we get to the analogy.'
    }));
    S.push(wrap(1, {
      note: 'A check valve uses a moving flap to stop water. A diode has no moving parts. A "slope" inside it blocks current, as you’ll see later.'
    }));
    S.push({
      sec: '0 Overview', title: 'Zoom in: there’s a marble table inside', phys: [2, 3, 4, 5],
      q: 'How does it tell one direction from the other? Let’s look inside.',
      body: 'Zoom in on the diode until its casing turns transparent. Picture a <b>marble table</b> inside:<br>• <b>Blue marbles</b> = free electrons<br>• <b>Little pits</b> = holes (empty spots left behind by marbles)<br>• <b>Table height</b> = marble energy. Rolling uphill takes effort.<br>The left half (P) is full of pits, the right half (N) is full of marbles, and there’s a slope between them. We’ll start with an empty table and add things one at a time.',
      one: 'Inside a diode ≈ a marble table with a slope in the middle.', next: 'Let’s start with a flat, empty table. Where do the marbles come from?',
      why: ['The atoms and electrons inside a diode are invisible, so it’s hard to picture what they’re doing.', 'With marbles and a raised table surface, you can see at a glance what rolls where.', 'Everyday: picture how electrons move inside phone chargers and LEDs.｜In industry: when looking at diodes in a variable-frequency drive’s bridge rectifier or a PLC power supply module, think of electrons "rolling downhill" or "getting over a slope."'],
      mis: 'The marble table is a way to picture a diode. Inside the real diode are silicon atoms and electrons.',
      note: 'Table height represents electron energy.',
      labels: [], cam: cams.table,
      enter() { mset({ mode: 'joined' }, {}); W.ov.show({ fwd: true, dive: true, endCam: cams.table, onArrive: () => W.showStepLabels(['mP', 'mN', 'mMarble', 'mPit', 'mSlope']) }); }
    });

    /* ================= 1 弹珠与坑 ================= */
    S.push({
      sec: '1 Marbles and pits', title: 'A shake pops a marble out and leaves a pit', phys: [6, 7, 13, 14, 15, 16],
      q: 'Let’s start with a flat, empty table. Where do the marbles come from?',
      body: 'Pure silicon is like a table <b>covered in tiles</b>. All the marbles are set into the floor, so the surface is empty.<br>But the table keeps <b>shaking</b>. That’s <b>temperature</b>. Every so often it shakes hard enough for a marble to <b>pop up onto the table</b>, leaving a <b>pit</b> behind.<br>The marble rolls around until it finds a pit and <b>falls back in</b>. The marble and the pit both disappear.',
      one: 'Temperature = shaking. Shake a marble loose and it leaves a pit. When a marble falls into a pit, both disappear.', next: 'The marbles and pits move around at random. How do we get them moving in a particular direction?',
      why: ['There’s nothing on the empty table. To get current, we first need marbles that can roll.', 'Shake the table and a marble pops out, leaving a pit. Both can carry current.', 'Everyday: thermistors measure temperature, and devices heat up in summer.｜In industry: chips have temperature sensors, and circuit parameters can drift when control cabinets get hot. The hotter it gets, the more marbles shake loose.'],
      hard: 'The minimum energy needed to jump out is the pit depth = the band gap E_g (about 1.12 eV for silicon). Table surface = bottom of the conduction band. Pit bottom = top of the valence band.',
      mis: 'Think the marbles come from outside the table? A shake always frees a marble and leaves a pit right where it was, so you get equal numbers.',
      note: 'Where the analogy falls short: in real silicon, a hole moves when a neighboring electron jumps in to fill it. The table also shakes especially hard in the animation.',
      labels: ML, cam: cams.table,
      enter() { mset({ mode: 'slab', dope: 'i', T: 55, warm: 4 }, { posts: false }); W.pickHero(); }
    });
    S.push({
      sec: '1 Marbles and pits', title: 'A jack lifts one end: marbles roll down, pits move up', phys: [8],
      q: 'The marbles and pits move around at random. How do we get them moving in a particular direction?',
      body: 'Connecting a battery is like using a <b>jack</b> to <b>lift one end</b> of the table (the end connected to the battery’s + terminal sits lower because electrons head toward +).<br>The marbles <b>roll downhill</b>. At the end, a <b>conveyor belt</b> (the outside wire) carries them back up.<br>What about the pits? Marbles on the lower side keep filling them, so the pits move <b>uphill</b> one spot at a time. Pits and marbles move in opposite directions, but both contribute to current.',
      one: 'Battery = tilted table. Marbles roll down and pits move up. Both contribute to current.', next: 'Pure silicon has too few marbles and pits. How do we get more marbles on the table?',
      why: ['Marbles and pits move this way and that, so there’s no net current.', 'Lift one end of the table and the marbles roll downhill together, producing current.', 'Everyday: flick on a flashlight and the battery tilts the "table." In industry: when a PLC’s 24 V power supply module powers a sensor, the electrons in the wires get pushed along the same way.'],
      hard: 'The slope represents the electric field E. Force on a marble = −dE_c/dx. Current = marble current + pit current (drift current).',
      mis: 'Does the conveyor belt push marbles onto the table? The marbles roll down the slope on their own. The belt just brings them back once they reach the end.',
      note: 'Where the analogy falls short: in a real wire, the electrons along the whole wire shift a little together. The belt makes it look as though they’re carried back one at a time.',
      labels: ML.concat(['mJack', 'mBelt']), cam: cams.wide,
      enter() { mset({ mode: 'slab', dope: 'i', T: 75, Vs: 0, warm: 3, view: { circuit: 'battery', ammeterOn: true } }, { posts: false, jack: true, belt: true }); W.pickHero(); },
      tick(t) { sim.Vs = 1.5 * seg(t, 0.8, 3.5); }
    });

    /* ================= 2 两种台子 ================= */
    S.push({
      sec: '2 Two kinds of tables', title: 'N table: add orange discs that "give away marbles"', phys: [9],
      q: 'Pure silicon has too few marbles and pits. How do we get more marbles on the table?',
      body: '<b>Set</b> some <b>orange discs</b> (phosphorus atoms) flush with the surface so the marbles can roll right over them.<br>Each disc holds <b>one extra marble</b> that rolls away when the table shakes. The disc is like <b>someone handing out candy</b>. It’s left with a <b>+</b> sign.<br>Now the table has <b>lots of marbles and very few pits</b>. That’s <b>N-type</b>. The table as a whole is still neutral: for every marble that rolls away, there’s a + disc left behind.',
      one: 'N table = discs that give away marbles, so there are lots of marbles and few pits.', next: 'Can we do the opposite and fill the table with pits?',
      why: ['The pure silicon table has so few marbles that the current is barely measurable.', 'Add discs that give away marbles and you get about a million times as many marbles.', 'Everyday: diodes in phone chips and LEDs.｜In industry: diodes in variable-frequency drive bridge rectifiers and chips in PLCs. They all use silicon doped with a small amount of other atoms to control how well it conducts.'],
      hard: 'When the donor impurity concentration N_D ≫ n_i, the electron concentration n ≈ N_D and the hole concentration p = n_i²/N_D.',
      mis: 'Is N-type silicon negatively charged? It’s neutral. There are as many marbles that rolled away (−) as + discs left behind.',
      note: 'Where the analogy falls short: the discs are hugely exaggerated. In real silicon there’s only about one impurity per five million silicon atoms.',
      labels: ML.concat(['mPostN']), cam: cams.table,
      enter() { mset({ mode: 'slab', dope: 'n', gen: false, warm: 0, dopOpts: { hold: true, reveal: 1 } }, {}); W.dopants.forEach((d, i) => d.t1 = 2.2 + i * 0.16); },
      tick(t) { release(t); if (t > 4 && !W.hero) W.pickHero(); }
    });
    S.push({
      sec: '2 Two kinds of tables', title: 'P table: add purple discs that come with a pit', phys: [10, 11, 12, 17],
      q: 'Can we do the opposite and fill the table with pits?',
      body: 'This time use <b>purple discs</b> (boron atoms), also set flush with the table.<br>Next to each purple disc, <b>a piece is missing from the start</b>. That’s a <b>pit</b>. A marble rolls in and fills the pit, so the pit moves somewhere else. The disc has taken in an extra marble and gets a <b>−</b> sign.<br>This table has <b>lots of pits and very few marbles</b>. That’s <b>P-type</b>. The ones there are more of are <b>majority carriers</b>, and the ones there are fewer of are <b>minority carriers</b>. Marbles are the majority on the N table, and pits are the majority on the P table.',
      one: 'P table = discs that come with pits, so there are lots of pits and few marbles.', next: 'What happens if we join a P table and an N table?',
      why: ['The N table we just made has plenty of marbles. To tell directions apart, we also need a table with plenty of pits.', 'Add discs that come with pits and you get a P table full of pits.', 'Everyday: rectifier diodes in chargers and LEDs.｜In industry: diodes in 24 V power supply modules and variable-frequency drive bridge rectifiers. They all join a P side to an N side.'],
      note: 'Where the analogy falls short: the impurity atom actually takes an electron from a neighbor, and the hole appears at the neighbor’s site.',
      hard: 'When the acceptor impurity concentration N_A ≫ n_i, p ≈ N_A and n = n_i²/N_A. There are few minority carriers, but they account for all the reverse current we’ll see later.',
      mis: 'A pit is empty, so does it count? A moving pit contributes to current, just like a little positively charged particle.',
      labels: ML.concat(['mPostP']), cam: cams.table,
      enter() { mset({ mode: 'slab', dope: 'p', gen: false, warm: 0, dopOpts: { hold: true, reveal: 1 } }, {}); W.dopants.forEach((d, i) => d.t1 = 2.2 + i * 0.16); },
      tick(t) { release(t); }
    });

    /* ================= 3 拼在一起 ================= */
    S.push({
      sec: '3 Joining the tables', title: 'Join the tables: marbles roll across and fall into pits', phys: [18],
      q: 'What happens if we join a P table and an N table?',
      body: 'Join the P table on the left (lots of pits) to the N table on the right (lots of marbles). Start with both lying <b>flat</b>.<br>The N side has lots of marbles, so as they roll around, some wander over to the P side. That’s <b>diffusion</b>, like ink spreading in water.<br>There are pits everywhere on the P side. Marbles quickly <b>fall into them</b>, and both the marble and the pit disappear. That’s <b>recombination</b>.',
      one: 'Marbles roll from where there are more to where there are fewer (diffusion) and disappear when they fall into pits (recombination).', next: 'The marbles and pits near the junction have canceled each other out. What’s left there?',
      why: ['A single N or P table has identical ends, so it can’t tell directions apart.', 'Join the two tables and a one-way barrier forms where they meet.', 'Everyday: the P and N sides meet in LEDs and solar cells.｜In industry: you’ll find this junction in bridge rectifiers at the input of variable-frequency drives and in freewheeling diodes across relay coils.'],
      hard: 'Diffusion current J = qD·dn/dx is driven by differences in concentration.',
      mis: 'Is the P side "pulling" the marbles across? There’s no force yet. They’re just rolling around at random.',
      note: 'The animation is slowed way down. In reality, this takes place on a picosecond timescale.',
      labels: ML2.concat(['mP', 'mN']).filter(x => x !== 'mPit'), cam: cams.table,
      enter() { mset({ mode: 'joined', bend: 0, rep: false, gen: false, warm: 0 }, {}); },
      tick(t) { if (t > 12 && !sim.frozen) { sim.frozen = true; W.info = '<b>Let’s pause here.</b> What’s left near the junction?'; } }
    });
    S.push({
      sec: '3 Joining the tables', title: 'Only discs are left near the junction, and they make a slope', phys: [19, 20, 21],
      q: 'The marbles and pits near the junction have canceled each other out. What’s left there?',
      body: 'An <b>empty strip</b> appears on either side of the junction. The marbles and pits are gone, and only the <b>discs</b> remain. The orange discs on the N side carry <b>+</b>, and the purple discs on the P side carry <b>−</b>.<br>These two rows of charged discs <b>create a slope</b> in the table: <b>the P side rises and the N side drops</b>.<br>Marbles on the N side now have to <b>roll uphill</b> to reach the P side. Most can’t make it, so diffusion dies down.',
      one: 'The + and − discs on either side of the junction create a slope that blocks the marbles.', next: 'The slope blocks the marbles. Does that mean none of them get across?',
      why: ['The marbles and pits near the junction have canceled out, leaving only charged discs.', 'The discs make a slope that blocks the marbles. That’s the one-way barrier.', 'Everyday: a diode in a phone charger needs about 0.7 V to conduct noticeably.｜In industry: diodes in 24 V power supply modules and variable-frequency drive bridge rectifiers also have a forward drop of about 0.7 V. In each case you first have to lower the slope.'],
      hard: 'Charge in the depletion layer creates a built-in electric field, with a built-in potential V_bi ≈ 0.7 V. Electron energy = −q × electric potential, so the marbles sit lower on the N side, where the potential is higher.',
      mis: 'Does the P side start out higher? Both tables are flat before they meet. The slope forms on its own once they’re joined.',
      note: 'Where the analogy falls short: in the real diode, charge creates an electric field. The raised table surface shows the electrons’ energy as height.',
      labels: ML2.concat(['mP', 'mN', 'mSlope']), cam: cams.low,
      enter() { mset({ mode: 'joined', bend: 0, warm: 2 }, {}); },
      tick(t) { sim.bend = seg(t, 1, 5); }
    });
    S.push({
      sec: '3 Joining the tables', title: 'Equilibrium: a few roll over, a few roll back, and the net count is zero', phys: [22],
      g: { q: 'The table keeps shaking and the jack is disconnected. What happens to the net count at the gate?', o: ['The net count stays near 0. The crossings in opposite directions cancel out.', 'The gate counts no marbles because they’ve all stopped moving.', 'The count keeps rising because marbles keep rolling from the N table to the P table.'], a: 0, why: 'The table keeps shaking. Every so often an energetic marble gets over the slope, and every so often a marble on the P table rolls back down. The two flows are equal. The bulb stays off and the conveyor belt stays still, even as the marbles keep moving.' },
      q: 'The slope blocks the marbles. Does that mean none of them get across?',
      body: 'The table is still shaking. Sometimes a marble gets shaken high enough to <b>clear the slope</b> and reach the P side. The few marbles on the P side can also happen to <b>roll back down</b>.<br>Watch the <b>gate</b> at the junction. The counts in both directions are about the same, so the <b>net count is 0</b>. The conveyor belt is still, and there’s <b>no current</b>. That’s <b>dynamic equilibrium</b>.',
      one: 'Marbles keep crossing both ways at the same rate, so the net current is zero.', next: 'What happens if we use the jack to lower the slope?',
      why: ['The slope blocks most marbles, but the table is still shaking.', 'This explains why there’s no current with the battery disconnected. The two directions cancel out.', 'Everyday: an LED stays dark without power.｜In industry: when a variable-frequency drive loses power, its bridge rectifier doesn’t supply power on its own. A diode can’t act as a battery.'],
      hard: 'Diffusion current = drift current in magnitude. Both depend on e^{−qV_bi/kT}, and they cancel exactly.',
      mis: 'Does zero current mean the marbles have stopped? They keep moving, with equal numbers crossing in both directions.',
      note: 'Playback is sped up 4 times. The table shakes harder than it would in reality so you can see marbles clear the slope. The gate only counts marbles. The animation leaves out the pits moving back and forth.',
      labels: ML2.concat(['mP', 'mN', 'mSlope', 'mBelt']), cam: cams.low,
      enter() { mset({ mode: 'joined', warm: 3, speed: 4, view: { circuit: 'short' } }, { gate: true, belt: true }); W.pickHero(c => c.x > 2); W.autoHero = true; }
    });

    /* ================= 4 千斤顶 ================= */
    S.push({
      sec: '4 The jack', title: 'Forward bias: lower the slope and marbles pour over', phys: [23, 24],
      q: 'What happens if we use the jack to lower the slope?',
      body: 'Connect the battery with <b>positive to P and negative to N</b>. That’s forward bias. It’s like using a <b>jack</b> to lower the P table so the slope gets smaller.<br><b>Many more</b> marbles can get over, and the number multiplies fast: for every extra 60 mV from the battery, 10 times as many marbles make it across. Only a few marbles get shaken really high. Lower the slope and several times as many can reach the top.<br>Marbles that get across fall into pits on the P side, and the conveyor belt brings them back. The gate keeps counting: <b>current is flowing</b>.',
      one: 'Forward bias = a lower slope, many more marbles crossing, and more current.', next: 'What if we reverse the battery?',
      why: ['Last step: without the battery, the two directions canceled out and there was no current. To get current, lower the slope.', 'Once the slope is lower, marbles pour over and the current rises quickly.', 'Everyday: when an LED lights up or a charger charges your phone, diodes are forward-biased.｜In industry: think of the diodes conducting in a variable-frequency drive’s bridge rectifier, or the freewheeling diode that conducts as soon as a relay coil is switched off.'],
      note: 'In a real diode, the applied voltage changes the electrons’ energy on both sides. The animation also shows far fewer marbles crossing than there would be in reality.',
      hard: 'i = I_S(e^{u/U_T} − 1), U_T ≈ 26 mV. Slope height = q(V_bi − u).',
      mis: 'Does a diode suddenly start conducting at 0.7 V? The slope gets lower gradually and the current rises faster and faster. At 0.7 V it’s usually large enough to notice.',
      labels: ML2.concat(['mP', 'mN', 'mSlope', 'mJack', 'mBelt']), cam: cams.wide,
      enter() { mset({ mode: 'joined', warm: 3, view: { circuit: 'battery', ammeterOn: true } }, { gate: true, belt: true, jack: true }); W.pickHero(c => c.x > 2); W.autoHero = true; },
      tick(t) { sim.V = 0.62 * seg(t, 1, 5); W.info = `Battery <b>${sim.V.toFixed(2)} V</b> · Actual diode current <b>${W.fmtI(sim.realI())}</b>`; }
    });
    S.push({
      sec: '4 The jack', title: 'Reverse bias: raise the slope and hardly any marbles get across', phys: [25],
      g: { q: 'The jack now raises the slope. If you double its height, what happens to the net count at the gate?', o: ['It stays very low and barely changes.', 'No marbles at all. The count is exactly 0.', 'It rises in proportion to the height.'], a: 0, why: 'Most marbles can’t get over the higher slope. Only the few that occasionally shake loose on the P table roll down it. There are so few of them to begin with that raising the slope hardly changes the count.' },
      q: 'What if we reverse the battery?',
      body: 'Connect the battery with <b>positive to N and negative to P</b>. That’s reverse bias. The jack <b>raises the P table</b>, making the slope so high and steep that the marbles on the N side can no longer get across.<br>Only the few marbles that occasionally shake loose on the P side roll downhill, so the current is <b>tiny</b>.<br>Raising the slope further hardly changes it. There are only so many marbles, even if you send them all down.',
      one: 'Reverse bias = a higher slope, only a few marbles rolling down, and almost zero current.', next: 'What happens if the table shakes harder (the temperature goes up)?',
      why: ['Last step: forward bias lets current through. How does reverse bias shut the one-way gate?', 'Raise the slope and hardly any marbles can get across, so the current is almost zero.', 'Everyday: each diode in a charger is "off" like this half the time.｜In industry: each diode in a variable-frequency drive’s bridge rectifier and the bypass diodes in a solar panel junction box also spend time "off" like this.'],
      hard: 'The reverse saturation current I_S is set by how quickly minority carriers are generated and hardly depends on the reverse voltage.',
      mis: 'Is there zero current under reverse bias? There’s a tiny current.',
      note: 'The animation scales down the slope height and speeds up the rate at which marbles shake loose on the P side many times over.',
      labels: ML2.concat(['mP', 'mN', 'mSlope', 'mJack', 'mBelt']), cam: cams.wide,
      enter() { mset({ mode: 'joined', warm: 3, view: { circuit: 'battery', ammeterOn: true } }, { gate: true, belt: true, jack: true }); },
      tick(t) { sim.V = -2 * seg(t, 1, 4); W.info = `Battery <b>${sim.V.toFixed(2)} V</b> · Actual diode current <b>${W.fmtI(sim.realI())}</b>`; }
    });
    S.push({
      sec: '4 The jack', title: 'Shake harder: more of the few marbles roll downhill', phys: [26],
      q: 'What happens if the table shakes harder (the temperature goes up)?',
      body: 'Keep the diode reverse-biased. The harder the table shakes (the higher the temperature), the more marbles shake loose on the P side and roll down the slope.<br><b>The reverse current roughly doubles for every 10 °C increase in temperature</b>. That’s why semiconductors are sensitive to heat and show <b>temperature drift</b>.',
      one: 'Higher temperature → more marbles shake loose → higher reverse current.', next: 'Your turn: go back to the circuit diagram from the start.',
      why: ['That tiny reverse current comes entirely from the few marbles the table shakes loose.', 'Knowing how sensitive the diode is to heat helps you design a circuit that still works at high temperatures.', 'Everyday: leakage current can rise in electronics inside a car sitting in the summer sun.｜In industry: leakage drifts in control cabinets and outdoor equipment over −40 ~ 85 °C. Some chips even use a diode junction as a thermometer.'],
      hard: 'I_S ∝ T³·e^{−E_g/kT}: the number of marbles with enough energy to jump out of a pit falls off exponentially. Raise the temperature and that group grows exponentially.',
      mis: 'Does heat only affect reverse bias? It affects forward bias too. For every 1 °C rise, the voltage needed for the same current drops by about 2 mV.',
      note: 'Where the analogy falls short: the "shaking" comes from atoms vibrating due to heat. The whole table would stay put, and the doubling rule is only a rough estimate.',
      labels: ML2.concat(['mP', 'mN', 'mSlope', 'mJack']), cam: cams.wide,
      enter() { mset({ mode: 'joined', V: -2, warm: 3, view: { circuit: 'battery', ammeterOn: true } }, { jack: true, belt: true }); },
      tick(t) { sim.Tc = 27 + 50 * seg(t, 1.5, 7); W.info = `Temperature <b>${sim.Tc.toFixed(0)} °C</b> · Actual reverse current <b>${W.fmtI(sim.realI())}</b>`; }
    });
    S.push({
      sec: '4 The jack', title: 'Your turn: revisit the circuit from the start', play: 'M', phys: [27],
      q: 'Try it yourself. Go back to the first circuit diagram and adjust the battery.',
      body: 'It’s the same circuit as at the start: <b>battery + diode + light bulb</b>. Adjust the battery voltage (negative = reverse bias) and watch the jack move and the belt and bulb respond.<br>Try this: ① Slowly raise the voltage from 0. When does the bulb start to glow? ② Drag to a negative voltage. The slope rises and the bulb goes out. ③ Raise the voltage to 3 V. Only about 0.7 V drops across the diode, so the slope only goes down that far. The rest of the voltage is across the bulb. Press F to ride along with Little Blue.',
      one: 'Forward bias lowers the slope, so more current flows and the bulb lights up. Reverse bias raises the slope, so almost no current flows.', next: 'Finally, put the marble table and the real crystal side by side.',
      hard: 'V_S = U_D + I·R, I = I_S(e^{U_D/U_T} − 1).',
      note: 'The model treats the bulb as a fixed 150 Ω resistor. The jack follows the voltage across the diode.',
      labels: ML2.concat(['mP', 'mN', 'mSlope', 'mJack', 'mBelt', 'mLamp']), cam: cams.wide,
      enter() { mset({ mode: 'joined', V: 0.6, warm: 3, view: { circuit: 'battery', ammeterOn: true, lamp: true } }, { jack: true, belt: true, lamp: true, gate: true }); W.Vsrc = 2; W.solve(); W.pickHero(c => c.x > 2); W.autoHero = true; },
      tick() { W.solve(); const I = sim.realI(); W.info = `Battery <b>${W.Vsrc.toFixed(2)} V</b> = Diode <b>${W.Vd.toFixed(3)} V</b> + Bulb <b>${Math.abs(I * W.Rlamp) < 5e-4 ? '0.000' : (I * W.Rlamp).toFixed(3)} V</b> · Current <b>${W.fmtI(I)}</b>`; },
      knobs: [{ k: 'Vsrc', label: 'Battery voltage', min: -3, max: 3, step: 0.01, get: () => W.Vsrc, set: v => W.Vsrc = v, fmt: v => (v >= 0 ? '+' : '') + v.toFixed(2) + ' V' }, { k: 'Tc', label: 'Shaking (temperature)', min: -20, max: 120, step: 1, fmt: v => v + ' °C' }, { k: 'speed', label: 'Playback speed', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= 5 对照 ================= */
    S.push({
      sec: '5 Side by side', title: 'Side by side: the real crystal behind the marble table', phys: [28],
      q: 'How does the marble table match up with a real diode?',
      body: 'Here they are together: <b>in front</b> is the real crystal from hard-core mode, and <b>behind it</b> is the marble table. You’re seeing <b>the same</b> electrons in both views. Wherever Little Blue goes in the crystal, its marble rolls to the corresponding spot on the table.<br>Here’s what matches up: <b>marble = free electron</b>, <b>pit = hole</b>, <b>table height = electron energy</b>, <b>shaking = temperature</b>, <b>disc = impurity atom</b>, <b>slope = PN junction potential barrier</b>, <b>jack = applied voltage</b>, <b>conveyor belt = wire</b>.<br>Want to see why it works? Switch to <b>hard-core</b> in the top bar.',
      one: 'Soft-core and hard-core show the same model in two ways.', next: 'Next chapter: the bipolar junction transistor (BJT) and the marble run.',
      mis: 'Do soft-core and hard-core show different things? Both follow the same electrons, drawn in different ways.',
      note: 'Where the analogy falls short: the marble table represents energy with a single surface height, reducing the two bands (valence and conduction) to a "table surface + pits."',
      labels: ['mHero', 'pReg', 'nReg', 'mP', 'mN', 'mSlope', 'hero'], cam: cams.cmp,
      enter() { mset({ mode: 'joined', V: 0.45, warm: 3, view: { circuit: 'none' } }, { shake: false }); W.pickHero(c => c.x > 2); W.autoHero = true; this.k = 0; },
      tick(t, dt) { M.compare = seg(t, 0.5, 3); }
    });
    return S;
  };
})();
