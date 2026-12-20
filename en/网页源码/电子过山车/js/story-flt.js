/* 第 12 章：有源滤波。有用信号上叠着干扰 → RC 低通 → 一接负载就变样 → 加跟随器（有源）→ 二阶更陡 → 高通 → 沙盒。 */
(function () {
  window.StoryFLT = function (W, ctx) {
    const L = CircuitLayouts.flt, P = L.P, net = W.net, F = Bode.fmtF;
    const cams = { board: { target: [-4.2, 1.4, 0.4], r: 20, th: 0, ph: 0.66 }, scope: { target: [-3.4, 4.0, -0.6], r: 29, th: 0, ph: 0.3 } };
    const DEF = { mode: 'rc', R: 1.6e3, C: 0.1e-6, Alo: 1, Ahi: 0.5, loadOn: false, isNew: null, bode: null, bopt: null };
    const FS = Bode.logs(10, 1e5, 121);
    let key = '';
    const curve = () => { L.apply(net); return net.sweep(FS, L.outNode()); };
    function sync(force) { const k = [P.mode, P.R, P.C, P.loadOn].join(); if (k === key && !force) return; key = k; L.apply(net); W.scope = []; W.scopeDirty = true; }
    function setup(o) { Object.assign(P, DEF, o.P || {}); W.defaults(); Object.assign(W.V, o.view || {}); key = ''; sync(true); W.restart(); W.info = ''; W.timeScale = 1; }
    const gains = () => { L.apply(net); const r = net.sweep([300, 3000], L.outNode()); return `300 Hz signal left: <b>${Math.round(r[0].m * 100)}%</b> · 3 kHz interference left: <b>${Math.round(r[1].m * 100)}%</b>`; };
    const LBL = () => W.labelIds();
    const lpName = { rc: 'Passive RC low-pass', a1: 'Active first-order low-pass', a2: 'Second-order low-pass', hp: 'First-order high-pass' };
    const S = [];

    S.push({
      sec: 'A Low-Pass Filter', title: 'Interference riding on the signal you want', cam: cams.scope,
      why: ['The signals in earlier chapters were clean sines; real signals always carry other frequencies on top (mains hum, switching noise).', 'Keep the frequencies you want and block the ones you don\'t.', 'Everyday: a microphone preamp filters out 50 Hz mains hum | In the factory: data-acquisition cards and PLC analog input modules filter out everything above half the sampling rate before the ADC (anti-aliasing).'],
      whyS: ['The wobbles in the water channels so far were clean; real channels always carry other jitters (pump hum, pipe knocking).', 'Let only the wobble you want through and stop the rest.', 'Everyday: microphones and stereo systems filter out mains hum | In the factory: anti-aliasing filtering ahead of the ADC on data-acquisition cards and PLC analog input modules.'],
      q: 'Real signals are rarely clean: a slow signal you want often carries fast interference on top (mains noise, the "buzz" of a switching supply). How do you get rid of the interference?',
      body: 'The input is u_I = a <b>300 Hz wanted signal</b> (1 V) + <b>3 kHz interference</b> (0.5 V). On the scope it looks like a big slow wave covered in fine fuzz.<br>The two frequencies differ by a factor of 10. Chapter 9 said: a capacitor offers little "opposition" to fast changes and a lot to slow ones. Can we use that to <b>let the slow one through and block the fast one</b>? A circuit that does this is called a <b>filter</b>.',
      bodyS: 'The piston sways slowly and widely (300 times a second — the one we want) while also jittering quickly and slightly (3000 times a second — interference, like a pump humming).<br>On the recorder: a big slow wave covered in fine fuzz.<br>Remember the rubber membrane (capacitor)? Push fast and the membrane flexes easily; push slow and the membrane stays taut. Can we use that to <b>let the slow sway through and stop the fast jitter</b>?',
      mis: '"Interference is always high-frequency" — not necessarily. 50 Hz mains interference and temperature drift are low-frequency and need a high-pass or band-stop filter.',
      note: 'The interference is a single fixed-frequency sine; real noise is a mix of many frequencies.',
      noteS: 'It is hard to picture "slow sway" and "fast jitter" in the same pipe; in the circuit the two voltages simply add, each going its own way.',
      one: 'Filter: a circuit that lets some frequencies through and blocks others.', oneS: 'Let the slow sway through and stop the fast jitter.',
      next: 'The simplest way: one resistor + one capacitor.',
      labels: LBL(), enter() { setup({ P: { mode: 'rc' }, view: { scope: 1 } }); W.V.hide = {}; },
      tick() { W.info = 'Wanted signal 300 Hz (1 V) + interference 3 kHz (0.5 V)'; }
    });
    S.push({
      sec: 'A Low-Pass Filter', title: 'RC low-pass: the capacitor "shorts" fast interference to ground', cam: cams.scope,
      why: ['Last step: the wanted signal had interference 10 times higher in frequency on top.', 'One resistor and one capacitor: low frequencies pass, high frequencies are attenuated, and f_c marks the boundary.', 'Everyday: the debounce RC on a microcontroller\'s button pin is a low-pass filter | In the factory: the motor current-sense signal goes through a low-pass filter first to remove switching noise.'],
      whyS: ['Last step: fast jitter rode on the slow sway, and the fast jitter had to be stopped.', 'A narrow tube plus a membrane: slow sway passes, fast jitter drains away, and the two set the boundary.', 'Everyday: turning a radio\'s tone knob toward "mellow" is more low-pass, cutting the hiss | In the factory: motor current sensing goes through a low-pass filter first to remove switching noise.'],
      q: 'The simplest way: one resistor + one capacitor.',
      body: 'The signal goes through resistor R first, then capacitor C to ground; the output is taken across the capacitor.<br>• Slow signal: the capacitor\'s reactance is large, so almost no current is shunted away and nearly all of the signal remains;<br>• Fast interference: the reactance is small, so the capacitor acts like a wire and "shorts" it to ground, leaving only a little.<br>With R = 1.6 kΩ, C = 0.1 µF: 300 Hz is left at about 96%, 3 kHz at only about 32% — the fuzz is clearly smaller. A circuit that "lets low frequencies through" is called a <b>low-pass filter</b>, and the boundary frequency is the <b>cutoff frequency f_c = 1/(2πRC) ≈ 1 kHz</b>.',
      bodyS: 'New parts: on the water path, a narrow tube R first, then a side branch with a rubber membrane C to the tank; the output is taken from the membrane.<br>Fast jitter: the membrane flexes easily back and forth, so the fast jitter drains through it to the tank, leaving only a little at the outlet. Slow sway: the membrane stays taut and cannot flex in time, so almost all of the slow sway remains.<br>The boundary rate is set by the sizes of tube R and membrane C — here about 1000 times a second (f_c).',
      mis: '"Signals above the cutoff are all blocked" — no. At the cutoff 70% remains; past it they shrink gradually. There is no brick wall.', note: 'The interference is a single 3 kHz sine; real noise contains many frequencies.', noteS: 'The fast jitter has only one speed; real interference is a mix of many speeds.',
      one: 'RC low-pass: f_c = 1/(2πRC); below it passes, above it is attenuated.', oneS: 'The side membrane drains the fast jitter to the tank.',
      hard: 'f_c = 1/(2πRC). Where it comes from: the capacitor\'s reactance X_C = 1/(2πfC) gets smaller as frequency rises; R and C form a divider, and when X_C = R the output drops to 1/√2 ≈ 70%. Solving that gives f = 1/(2πRC). With R = 1.6 kΩ and C = 0.1 µF, about 1 kHz.',
      next: 'Try connecting it to the next stage (a load).',
      labels: LBL(), enter() { setup({ P: { mode: 'rc', isNew: 'CA' }, view: { scope: 1 } }); }, tick() { W.info = lpName[P.mode] + ' · ' + gains(); }
    });
    S.push({
      sec: 'A Low-Pass Filter', title: 'The trouble with passive filters: connect a load and it changes', g: { q: 'A load resistor is connected directly after the RC low-pass. What happens to the output?', o: ['It gets smaller, and the filter characteristic changes with it', 'Nothing: the filter depends only on R and C', 'It gets bigger'], a: 0, why: 'The load sits in parallel with the capacitor and shares the current with it: the output is divided down and gets smaller, and the cutoff frequency shifts too. Passive filters are at the mercy of the load, so the next step adds a follower to isolate them.' }, cam: cams.scope,
      why: ['The RC low-pass looks fine on its own, but a filtered signal always has to go on to the next stage.', 'See the flaw of passive filtering: a load in parallel with the capacitor shares the current and the response changes.', 'Everyday: connect a low-impedance input after a tone control and the sound changes | In the factory: hook an RC filter straight to an ADC or next stage with low input resistance and the reading comes out low.'],
      whyS: ['The membrane works fine on its own, but filtered water always has to be used downstream.', 'See the flaw of relying only on a narrow tube and a membrane: connect a downstream load and the filtering changes.', 'Everyday: change the circuit after a tone knob and the sound changes with it | In the factory: hook an RC filter to an ADC with low input resistance and the reading is off.'],
      q: 'Try connecting it to the next stage (a load).',
      body: 'A filtered signal always has to be handed to the next stage. Connect a 1 kΩ load: it sits in parallel with the capacitor and also shares current — the wanted signal drops from 96% to <b>38%</b>, the whole curve collapses, and the cutoff frequency moves too.<br>A filter built only from R and C is called a <b>passive filter</b>. Its performance depends on what is connected after it, which is a nuisance in real circuits.',
      bodyS: 'Filtered water always has to go downstream. Connect a load tube at the outlet:<br>water now also drains through the load, pulling down the level beside the membrane; the slow sway is left at less than 40%, and the boundary rate changes too.<br>A filter built only from a narrow tube and a membrane (passive filtering) becomes whatever the downstream load makes it.',
      mis: '"A filter\'s cutoff frequency depends only on R and C" — the cutoff of a passive filter also depends on the load; change the load and it changes.',
      note: 'The load is a pure 1 kΩ resistor.',
      noteS: '"Downstream steals water and pulls the slow sway down" is easy to picture; that it also changes the boundary rate cannot be seen in the water analogy — you need the frequency response curve.',
      hard: 'With R_L connected, the low-frequency gain = R_L/(R + R_L) = 1 kΩ/2.6 kΩ ≈ 38% (why: at low frequency the capacitor is essentially open, leaving only the R and R_L divider); the cutoff frequency becomes 1/(2π·(R∥R_L)·C). Since R∥R_L is smaller than R, f_c shifts too.',
      one: 'The response of a passive filter depends on the load.', oneS: 'Connect a load downstream and the filtering changes.',
      next: 'How do you make the load "invisible" to the filter?',
      labels: LBL(), enter() { setup({ P: { mode: 'rc' }, view: { scope: 1, scopeMode: 'load' } }); const a = curve(); P.loadOn = true; const b = curve(); P.bode = [{ d: a, col: '#1d1b19', w: 6, label: 'No load', labAt: 30 }, { d: b, col: '#c2410c', w: 6, label: 'With 1 kΩ load', labAt: 30 }]; P.loadOn = false; sync(true); this.done = false; },
      tick(t) { if (t > 2 && !this.done) { this.done = true; P.loadOn = true; P.isNew = 'RL'; sync(); W.V.scopeMode = 'load'; } if (t > 7) W.V.scopeMode = 'wave'; W.scopeDirty = true; W.info = (P.loadOn ? 'With 1 kΩ load · ' : 'No load · ') + gains(); }
    });
    S.push({
      sec: 'B Active Filters', title: 'Add a follower: active filtering', cam: cams.board,
      why: ['Last step: as soon as the RC drove a load, the response changed.', 'Put a buffer between the filter and the load: the front end filters in peace, the back end uses the signal in peace.', 'Everyday: active tone circuits in headphones and stereos filter first, then drive the power amp | In the factory: a sensor signal is actively filtered before the ADC (transmitters, data-acquisition front ends).'],
      whyS: ['Last step: as soon as a user connected downstream, the level at the membrane was pulled down and the filtering changed completely.', 'Put a relay station in between to separate the two sides.', 'Everyday: active tone circuits in a stereo filter and then drive the power amp | In the factory: sensor transmitters and data-acquisition front ends filter before the ADC.'],
      q: 'How do you make the load "invisible" to the filter?',
      body: 'New part: add a <b>voltage follower</b> after the RC (Chapters 8 and 10). Its input draws almost no current (virtual open), so the RC sees it as if nothing were connected; its output resistance is extremely low, so the output holds even with a heavy load.<br>The load is still 1 kΩ, yet the wanted signal is back at <b>96%</b>. A filter made with "active" devices such as op-amps is called an <b>active filter</b>. Swap the follower for a non-inverting amplifier and you get amplification for free.',
      bodyS: 'New part: put a super valve after the membrane, wired as a "follower".<br>Its + port draws <b>not a drop</b> from the membrane, so the narrow tube and membrane ahead behave as if nothing were connected.<br>Its outlet supplies the downstream load itself, giving whatever is demanded while its level does not budge. It is like adding a "relay station" in the middle.',
      mis: '"An active filter removes the interference completely" — no. It is only immune to loading and can amplify; how much is attenuated still depends on the order of the RC sections.', note: 'Treat the op-amp as an ideal follower; at very high frequencies a real op-amp cannot keep up and the high-frequency response gets worse.', noteS: 'Treat the super valve as infinitely fast; a real valve cannot follow a very fast wobble. Also, the relay station\'s water comes from a pump (the op-amp supply), and that part of the analogy is accurate.',
      one: 'Active filter: RC + op-amp; its response is unaffected by the load and it can amplify.', oneS: 'A follower valve separates front and back: however the downstream is connected, the filtering does not change.',
      next: 'Interference is still 32%; can we filter more cleanly?',
      labels: LBL(), enter() { setup({ P: { mode: 'a1', loadOn: true, isNew: 'OA' }, view: { scope: 0 } }); }, tick() { W.info = lpName[P.mode] + ' (with 1 kΩ load) · ' + gains(); }
    });
    S.push({
      sec: 'B Active Filters', title: 'Second-order low-pass: steeper, interference down to 11%', cam: cams.scope,
      why: ['The first-order active low-pass still leaves 32% of the interference; the slope is not steep enough.', 'Two RC sections in a row: each 10× in frequency gives 1/100, and the boundary is sharper.', 'Everyday: a speaker crossover hands bass and treble to different drivers | In the factory: anti-aliasing filters ahead of an ADC (data-acquisition cards, PLC analog inputs) are often second order or higher.'],
      whyS: ['One checkpoint does not stop it all; a third of the fast jitter still gets through.', 'Two checkpoints in a row separate what passes from what is blocked more clearly.', 'Everyday: a crossover in a speaker sends bass and treble to different drivers | In the factory: anti-aliasing filters on data-acquisition cards and PLC analog inputs are often second order or higher.'],
      q: 'Interference is still 32%; can we filter more cleanly?',
      body: 'Past its cutoff, a first-order RC attenuates by only 1/10 for every 10× in frequency (the slope is not steep enough).<br>New parts: add one more RC section (R, C_2) and reconnect the first capacitor to the <b>op-amp output</b> (C_1, a bit of positive feedback to square off the corner). This is a <b>second-order low-pass</b> (Sallen-Key) filter.<br>Compare the curves: the cutoff is still 1 kHz, but the second-order slope is twice as steep — 1/100 per 10× in frequency. The 3 kHz interference is down to <b>11%</b>, and the scope shows an almost clean sine.',
      bodyS: 'One checkpoint does not stop it all: a third of the fast jitter still gets through.<br>New parts: one more narrow tube and membrane (a second checkpoint), and the first membrane is reconnected to the super valve outlet to sharpen the corner.<br>After two checkpoints the fast jitter is down to about a tenth, and the slow sway is almost untouched. The more checkpoints, the cleaner the separation between "passes" and "blocked".',
      mis: '"Higher order is always better" — a higher order is steeper, but needs more parts, is more sensitive to component tolerance, and adds more phase shift and delay.',
      note: 'The component values are chosen for a Butterworth response (Q = 0.707) and the op-amp is treated as an ideal follower; real capacitors have fairly large tolerances, so the corner may bump up or sag a little. The small positive feedback from C_1 to the output acts only near the corner.',
      noteS: '"The outlet gives it a hand" is really a bit of positive feedback (Chapter 10) that squares off the corner only near the boundary; too much help and a peak appears.',
      one: 'Higher order, steeper transition band: first order −20 dB/decade, second order −40 dB/decade.', oneS: 'Two checkpoints block the fast jitter more cleanly.',
      next: 'Now the other way round: what if you want only high frequencies?',
      hard: 'Second-order low-pass: A(jf) = 1/[1 − (f/f_0)² + j(f/f_0)/Q]. Here R_1 = R_2 = R, C_1 = √2·C, C_2 = C/√2, f_0 = 1/(2πR√(C_1C_2)) ≈ 1 kHz, and Q = 0.707 (Butterworth: flattest passband, no peak). Where it comes from: use virtual short and virtual open to write node equations at the midpoint of the two RC sections and at the + input; after rearranging, the denominator is quadratic in f. At high frequency the (f/f_0)² term dominates, so it falls as 1/f², i.e. −40 dB/decade.',
      labels: LBL(), enter() { setup({ P: { mode: 'a1' }, view: { scope: 1, scopeMode: 'load' } }); const a = curve(); P.mode = 'a2'; const b = curve(); P.bode = [{ d: a, col: '#1d1b19', w: 5, dash: [12, 8], label: 'First order', labAt: 95 }, { d: b, col: '#1f5fe0', w: 6, label: 'Second order', labAt: 80 }]; P.bopt = { cut: false }; P.mode = 'a1'; sync(true); this.done = false; },
      tick(t) { if (t > 2 && !this.done) { this.done = true; P.mode = 'a2'; P.isNew = 'C1'; sync(); } if (t > 6) W.V.scopeMode = 'wave'; W.scopeDirty = true; W.info = lpName[P.mode] + ' · ' + gains(); }
    });
    S.push({
      sec: 'B Active Filters', title: 'Swap R and C: the high-pass filter', cam: cams.scope,
      why: ['A low-pass keeps only low frequencies; sometimes you want the high ones instead, and need to block low frequencies and DC.', 'The capacitor sits in series with the signal path: it blocks slow changes (including DC) and lets fast changes through.', 'Everyday: a speaker crossover sends only treble to the tweeter | In the factory: vibration instruments remove the slowly drifting DC in a sensor signal.'],
      whyS: ['Sometimes you want the fast sway instead, and both the slow sway and the steady part must be blocked.', 'Put the membrane in series: slow sway cannot get through, fast sway passes through the membrane.', 'Everyday: a speaker lets only treble into the tweeter and keeps bass out | In the factory: vibration instruments remove the slowly drifting DC in a sensor signal.'],
      q: 'Now the other way round: what if you want only high frequencies?',
      body: 'Swap the positions of R and C: the capacitor goes in series and the resistor goes to ground. Now slow signals are "blocked" by the capacitor while fast signals pass — this is a <b>high-pass filter</b>. Only the 3 kHz fuzz remains on the scope (300 Hz is down to 29%).<br>There are two other common types: low-pass + high-pass in series keeps only a middle band, a <b>band-pass</b> (tuning a radio); the reverse, blocking only a middle band, is a <b>band-stop</b> (for example to notch out 50 Hz mains interference).',
      bodyS: 'Swap the narrow tube and the membrane: the membrane goes in series, the narrow tube goes to the tank.<br>Slow sway cannot get through the membrane (it drains away through the side tube), while fast jitter passes easily. Only fast jitter is left at the outlet — that is a high-pass.<br>Keeping only a middle band is a band-pass (tuning a radio); blocking only a middle band is a band-stop (for example to remove 50 Hz hum).',
      mis: '"A high-pass filter makes high frequencies bigger" — no. It merely does not attenuate them; high frequencies come through roughly unchanged, and it is the low frequencies that are weakened.',
      note: 'The high-pass also has a follower, so it too is immune to loading.',
      noteS: 'It is accurate that the membrane completely blocks "pushed and held" water pressure; one thing the analogy misses is that a high-pass output leads the input slightly in time.',
      one: 'Low-pass, high-pass, band-pass, band-stop: classified by which frequencies they let through.', oneS: 'The membrane in series: only the fast jitter gets through.',
      next: 'Your turn: change the filter, change the cutoff frequency.',
      labels: LBL(), enter() { setup({ P: { mode: 'hp', isNew: 'CH' }, view: { scope: 1 } }); }, tick() { W.info = lpName[P.mode] + ' · ' + gains(); }
    });
    S.push({
      sec: 'B Active Filters', title: 'Your turn: four filters', cam: cams.scope, play: 'B',
      q: 'Hands on: change the filter, change R (the cutoff frequency), connect a load.',
      body: 'Pick a filter; drag R to change the cutoff frequency f_c = 1/(2πRC); connect / remove the load; the panel toggles between "Scope" and "Frequency response". Try: set f_c below 300 Hz and the wanted signal gets weakened too.',
      bodyS: 'First click a filter type, then try:<br>① Drag R: pull it larger and f_c (the boundary rate) gets smaller; below 300 Hz even the slow sway is weakened;<br>② Pick "Passive low-pass" and connect the 1 kΩ load: the slow sway collapses; switch to "Active first-order": unaffected;<br>③ Switch the panel to "Frequency response", look at the knee and compare the slopes of first and second order;<br>④ Click "High-pass": only fast jitter remains.',
      one: 'f_c = 1/(2πRC).', next: 'Next chapter: oscillators and comparators.',
      labels: LBL(), enter() { setup({ P: { mode: 'a2' }, view: { scope: 1 } }); this.k = ''; },
      tick() { sync(); const k = key; if (k !== this.k) { this.k = k; P.bode = [{ d: curve(), col: '#1d1b19', w: 6 }]; P.bopt = { cut: true }; W.scopeDirty = true; } W.info = `${lpName[P.mode]} · f_c ≈ <b>${F(1 / (2 * Math.PI * P.R * P.C))}</b> · ` + gains(); },
      knobs: [
        { type: 'chips', label: 'Filter', opts: [['rc', 'Passive low-pass'], ['a1', 'Active first-order'], ['a2', 'Second-order low-pass'], ['hp', 'High-pass']], cur: () => P.mode, on: v => { P.mode = v; } },
        { type: 'chips', label: 'Load', opts: [['0', 'None'], ['1', '1 kΩ']], cur: () => P.loadOn ? '1' : '0', on: v => { P.loadOn = v === '1'; } },
        { type: 'chips', label: 'Panel', opts: [['wave', 'Scope'], ['load', 'Frequency response']], cur: () => W.V.scopeMode, on: v => { W.V.scopeMode = v; W.scopeDirty = true; } },
        { k: 'R', label: 'R', min: 0.3, max: 10, step: 0.1, get: () => P.R / 1e3, set: v => P.R = v * 1e3, fmt: v => v.toFixed(1) + ' kΩ' }]
    });
    S.push({
      sec: 'C Recap', title: 'Recap: active filters', cam: cams.scope,
      q: 'Looking back: how did the filter get better step by step?',
      body: '<b>Signal + interference</b> → <b>RC low-pass</b> (the capacitor shorts high frequencies to ground) → <b>connect a load and it changes</b> (the flaw of passive) → <b>add a follower</b> (active: front and back separated) → <b>second order</b> (steeper) → <b>high-pass</b> (swap R and C).<br>The picture switches in this order automatically: at the start it is passive RC (no load); at 2.5 s the 1 kΩ load connects and the wanted signal collapses; at 5 s the follower is added and it is back to 96%; at 7.5 s it becomes second order and the fuzz is almost gone; at 10 s it becomes high-pass and only 3 kHz fuzz remains. Watch the scope and the readings below: how much of 300 Hz and 3 kHz is left.',
      bodyS: '<b>Slow sway + fast jitter</b> → <b>membrane drains the fast jitter</b> → <b>connect downstream and it changes</b> → <b>follower valve separates them</b> → <b>two checkpoints</b> → <b>membrane in series: only fast jitter gets through</b>.<br>At the start there is only a narrow tube and a membrane; at 2.5 s a downstream load connects and the slow sway collapses; at 5 s a follower valve is added and the slow sway returns; at 7.5 s there are two checkpoints and it is almost clean; at 10 s the membrane moves in series and only fast jitter remains. Watch the readings: how much of the slow sway (300 Hz) and fast jitter (3 kHz) is left.',
      one: 'Active filtering = RC frequency selection + op-amp isolation and amplification.', next: 'Next chapter: oscillators and comparators.',
      labels: LBL(), enter() { setup({ P: { mode: 'rc' }, view: { scope: 1 } }); this.s = 0; },
      tick(t) { const plan = [[2.5, { mode: 'rc', loadOn: true }], [5, { mode: 'a1', loadOn: true }], [7.5, { mode: 'a2', loadOn: true }], [10, { mode: 'hp', loadOn: true }]]; while (this.s < plan.length && t > plan[this.s][0]) { Object.assign(P, plan[this.s][1]); this.s++; sync(); } W.info = lpName[P.mode] + (P.loadOn ? ' (with load)' : '') + ' · ' + gains(); }
    });
    return S;
  };
})();
