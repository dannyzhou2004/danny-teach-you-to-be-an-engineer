/* 补充知识点（第二轮）：每条 = 三句式 + 交互图 + 先猜再看 + 试一试 + 例题，插进已有章节。
   用法：X.block(章节id, {...})；动画用 App.anim，已自动跟随倍速。
   教材对应只写主题，不写章号。 */
var X = (function () {
  const sb = s => String(s).replace(/([A-Za-zα-ωΦΨ])_([A-Za-z0-9α]+)/g, '$1<sub>$2</sub>');
  const sec = id => document.getElementById('v-' + id);
  let uid = 0;
  const hs = v => Array.isArray(v) ? `<span class="hard">${v[0]}</span><span class="soft">${v[1]}</span>` : v;
  function why3(t, w, d, u) {
    return `<div class="why3"><h4>Ask why first: ${t}</h4><p><b>Why we need it:</b>${hs(w)}</p><p><b>What it can do:</b>${hs(d)}</p><p><b>Where it is used:</b>${u[0].replace(/<br>$/, '')}<br>${u[1]}</p></div>`;
  }
  /* 先猜再看：o = {q, opts:[...], a:正确下标, why} */
  function guess(o) {
    return `<div class="pg" data-a="${o.a}"><p class="pq"><b>Guess first:</b>${sb(o.q)}</p><div class="po">${o.opts.map((t, j) => `<button type="button" data-j="${j}">${sb(t)}</button>`).join('')}</div><p class="pw" hidden>${sb(o.why)}</p></div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.pg .po button'); if (!b) return;
    const g = b.closest('.pg'), a = +g.dataset.a, j = +b.dataset.j;
    g.querySelectorAll('.po button').forEach(x => x.removeAttribute('data-r'));
    b.dataset.r = j === a ? 'ok' : 'no'; if (j !== a) g.querySelectorAll('.po button')[a].dataset.r = 'hint';
    const w = g.querySelector('.pw'); w.hidden = false; w.innerHTML = (j === a ? '<b>Correct.</b>' : '<b>Not quite.</b>') + w.innerHTML.replace(/^<b>(Correct|Not quite)\.<\/b>/, '');
  });
  const tryBox = list => `<div class="trybox"><b>Try it: guess the result first, then do it, and finally open the answer</b><ol class="tasks">${list.map(x => `<li>${sb(x[0])}<details><summary>What you should see</summary>${sb(x[1])}</details></li>`).join('')}</ol></div>`;
  function anchor(id) { const s = sec(id); return s && (s.querySelector('.derive') || s.querySelector('.ex') || s.querySelector('.mis')); }
  /* 在章节里插一个 .w 块。o: title, tag('基础'|'进阶'), why3:[标题,w,d,u], how, ana(软核比喻), html(控件容器), after(尾部 html), init(ids) */
  function block(id, o) {
    const s = sec(id), a = anchor(id); if (!s || !a) { console.warn('extra: no anchor', id); return null; }
    const pre = 'x' + (uid++), w = document.createElement('div');
    w.className = 'w' + (o.adv ? ' adv' : ''); w.id = o.id || pre;
    w.innerHTML = `<h3>${o.title}<span class="tag ${o.adv ? 'a' : 'b'}">${o.adv ? 'Advanced' : 'Basics'}</span></h3>` +
      sb(why3(...o.why3)) + (o.how ? `<p class="how">${sb(o.how)}</p>` : '') + (o.ana ? `<p class="ana soft"><b>Analogy:</b>${sb(o.ana)}</p>` : '') +
      (o.html ? o.html(pre) : '') + (o.guess ? guess(o.guess) : '') + (o.tr ? tryBox(o.tr) : '');
    a.before(w);
    if (o.ex) {
      const e = document.createElement('div'); e.className = 'ex hard';
      e.innerHTML = `<h3>Example: ${o.ex[0]}</h3><p>${sb(o.ex[1])}</p><details><summary>Show solution</summary><ol>${o.ex[2].map(x => `<li>${sb(x)}</li>`).join('')}</ol></details>`;
      w.after(e);
    }
    if (o.init) o.init(pre, w);
    return w;
  }
  function mis(id, arr) { const m = sec(id) && sec(id).querySelector('.mis'); if (m) arr.forEach(t => { const d = document.createElement('div'); d.innerHTML = sb(t); m.appendChild(d); }); }
  function ref(id, html) { const r = sec(id) && sec(id).querySelector('.refs'); if (r) { const p = document.createElement('p'); p.innerHTML = html; const h = r.querySelector('.hard'); h ? h.before(p) : r.appendChild(p); } }
  return { sb, block, mis, ref, guess, tryBox, hs };
})();

/* ===== 铭牌、工作制与温升（第 5 章） ===== */
(function () {
  const PLATE = [
    { k: 'mot', t: '3~ Mot.', big: '3~ Mot.', h: 'Three-phase induction machine (3~ means three-phase AC).', s: 'A three-phase induction machine, the kind that chases the wind in a sailboat.' },
    { k: 'p', t: '11 kW', big: '11 kW', h: '<b>Rated power: mechanical power delivered at the shaft</b>, not the electrical power drawn from the grid. Grid input P<sub>in</sub> = 11 / η = 11 / 0.914 ≈ 12.0 kW.', s: 'How much useful "work" the shaft can deliver; the grid supplies a bit more, and the difference turns into heat.' },
    { k: 'u', t: '400 V Δ / 690 V Y', big: '400 V Δ / 690 V Y', h: 'Voltage each winding phase can withstand. With a 400 V line voltage the windings are connected in <b>delta (Δ)</b>; on a 690 V grid, in <b>star (Y)</b>, so the voltage per phase stays the same. If the drive output is 400 V, the motor must be connected in Δ.', s: 'The same motor has two connection options for two grid voltages: connect it wrongly and the windings get either too little or too much voltage.' },
    { k: 'i', t: '21 A / 12.1 A', big: '21 A / 12.1 A', h: 'Rated line current for Δ at 400 V and Y at 690 V respectively (21/√3 ≈ 12.1). <b>Size the drive by this current</b>: its rated output current must not be smaller.', s: 'The water flow in the pipe when the motor runs at full load. The "pump" you pick (the drive) must not be smaller than that flow.' },
    { k: 'cos', t: 'cos φ 0.83', big: 'cos φ 0.83', h: 'Power factor at rated load. The motor draws magnetizing current (reactive power), so it is below 1; <b>it is even lower at light load</b>. Apparent power S = P<sub>in</sub> / cos φ ≈ 12.0 / 0.83 ≈ 14.5 kVA.', s: 'Part of the "water flow" going in just sloshes back and forth without doing work. So the pipe must be wider than the flow that actually works.' },
    { k: 'n', t: '1460 min⁻¹', big: '1460 min⁻¹', h: 'Rated speed (min⁻¹ means r/min). It is below the synchronous speed of 1500 r/min, so slip s = (1500 − 1460)/1500 ≈ 2.7 %. Rated torque M<sub>N</sub> = 9550 × 11 / 1460 ≈ 72 N·m.', s: 'Boat speed at full load. Slightly slower than the wind speed (rotating field); that small difference is what produces thrust.' },
    { k: 'f', t: '50 Hz', big: '50 Hz', h: 'Rated frequency. The drive can change it: below 50 Hz, reduce the voltage at the same time to keep the flux constant (V/f).', s: 'The grid "beat" assumed in the design.' },
    { k: 'ip', t: 'IP55', big: 'IP55', h: 'Ingress protection: first 5 = dust protected (not dust-tight, but dust cannot enter in harmful amounts), second 5 = protected against water jets from all directions. Outdoors or in damp workshops, use at least IP55.', s: 'The enclosure\'s "protective suit" rating: the higher the numbers, the harder it is for dust and water to get in.' },
    { k: 'iso', t: 'Iso.-Kl. F', big: 'Iso.-Kl. F', h: 'Insulation class F: the insulation withstands 155 °C continuously; international standards use a 40 °C ambient, allowing a winding temperature rise of 105 K (resistance method). Class B: 130 °C (80 K); class H: 180 °C (125 K).', s: 'How hot the insulating "coat" around the windings can get. Exceed it and the coat ages, cutting motor life quickly.' },
    { k: 's', t: 'S1', big: 'S1', h: 'Duty type S1 = continuous operation, allowed at rated load indefinitely. S2 is short-time, S3 intermittent... see the diagram below.', s: '"Can keep doing this indefinitely." Other duty types mean "only for a while" or "work a while, rest a while".' },
    { k: 'ie', t: 'IE3', big: 'IE3', h: 'Efficiency class (IE1 standard, IE2 high, IE3 premium, IE4 super-premium). At the same power, a higher IE gives higher efficiency at the rated point. This 11 kW, 4-pole IE3 motor has a rated efficiency of about 91.4 %.', s: 'An "energy-saving grade": for the same work it draws less electricity and gives off less heat.' }
  ];
  const T = { ton: 20, toff: 40, cyc: 10, dTh: 105 };
  /* 一阶热模型：运行时升温（时间常数 ton，稳态 p²），停转时降温（时间常数 toff，自扇冷电机停转后散热更差）。
     损耗按 p² 计（假设铜损为主）；温升以额定稳态温升 105 K（F 级）为 1。精确到一阶，仅用来讲清楚趋势。 */
  function cycle(T0, p, ED) {
    const a = p * p, on = T.cyc * ED, off = T.cyc * (1 - ED);
    const Tp = a + (T0 - a) * Math.exp(-on / T.ton), Te = Tp * Math.exp(-off / T.toff);
    return [Tp, Te];
  }
  function peak(p, ED) { let T0 = 0, pk = 0; for (let c = 0; c < 60; c++) { const r = cycle(T0, p, ED); pk = r[0]; T0 = r[1]; } return pk; }
  function pmax(ED) { let a = 0.3, b = 6; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (peak(m, ED) > 1) b = m; else a = m; } return a; }
  window.THERM = { peak, pmax, T };

  X.block('ch5', {
    id: 'x-plate', title: 'Reading a nameplate: what each number governs',
    why3: ['Nameplate', ['On your first day of the internship, when choosing a drive or tracing a fault, the first thing you get is this small metal plate, yet all the numbers on it look alike.', 'In a new place you first look for the "instructions"; a motor\'s instructions are stamped on its nameplate, but they are a string of abbreviations.'], ['Each number on the nameplate corresponds to a quantity you have already met: power, voltage, current, power factor, speed, insulation, duty type. Click one to see what it is and how to use it.', 'Click each item to see what it says and which ones matter when selecting components.'], ['Everyday life: the plate on a washing machine or pump motor<br>', 'Factory / site: choosing a drive (rated current), replacing a motor (power, speed, ingress protection, insulation class)']],
    how: 'Click any item on the nameplate to see what it means below and where it fits in the earlier chapters.',
    ana: 'The nameplate is the motor\'s "ID card": how much force it can deliver, how much electricity it consumes, how long it can run continuously, and how sensitive it is to water and dust.',
    html: p => `<div class="plate" id="${p}p"><div class="plate-h"><b>Three-phase induction machine</b><span>EXAMPLE · 4-pole</span></div><div class="plate-g">${PLATE.map(x => `<button type="button" data-k="${x.k}" aria-pressed="${x.k === 'p'}">${x.t}</button>`).join('')}</div><div class="plate-x" id="${p}x"></div></div>`,
    init: p => {
      const el = document.getElementById(p + 'p'), box = document.getElementById(p + 'x');
      const show = k => { const x = PLATE.find(y => y.k === k); box.innerHTML = `<p class="hard"><b>${x.t}</b>: ${x.h}</p><p class="soft"><b>${x.t}</b>: ${x.s}</p>`; el.querySelectorAll('.plate-g button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
      el.querySelector('.plate-g').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); });
      show('p');
    },
    guess: { q: 'A motor nameplate reads 11 kW, cos φ 0.83, efficiency 91.4 %. Roughly how much <b>active power</b> does it draw from the grid?', opts: ['11 kW', '12.0 kW', '13.3 kW'], a: 1, why: 'The nameplate power is the shaft output; grid input = 11 / 0.914 ≈ 12.0 kW. 13.3 kW comes from dividing 11 by cos φ (0.83), which mistakes power factor for efficiency; apparent power is 12.0 / 0.83 ≈ 14.5 kVA.' },
    tr: [['Click "1460 min⁻¹" and compute the slip in your head: what is it?', 'Synchronous speed 1500, difference 40 r/min, slip 40/1500 ≈ 2.7 %. Rated torque 9550 × 11 / 1460 ≈ 72 N·m (matching the 72 N·m in chapter 9).'], ['Click "21 A / 12.1 A" and guess: why are there two currents?', 'The same motor in Δ (400 V) draws a line current of 21 A; in Y (690 V) it draws 21/√3 ≈ 12.1 A. Same power, √3 times the voltage, so the current falls to 1/√3.']],
    ex: ['Can this motor be paired with a 15 kW drive?', 'Nameplate: 11 kW, 400 V Δ, 21 A, cos φ 0.83, η = 91.4 %. Drive A: rated output 22 A (the usual 11 kW rating); drive B: rated output 32 A (15 kW rating). Which one?', ['Choose by current, not by power: the drive\'s rated output current must be ≥ the motor\'s rated current of 21 A.', 'Drive A (22 A) is sufficient; B (32 A) also works but is larger and more expensive, and motor protection must be set to 21 A, not 32 A.', 'The motor is connected in Δ, so with a 400 V drive output each winding phase sees 400 V, exactly matching the nameplate. If wrongly connected in Y, each phase gets only 231 V, the flux is too low and it cannot carry rated load.']]
  });
  X.block('ch5', {
    id: 'x-duty', title: 'Duty type and temperature rise: continuous, short-time, intermittent',
    why3: ['Duty type and temperature rise', ['The rated values on the nameplate assume "running like this all the time"; in reality a crane motor may lift for only a few minutes, a conveyor may run intermittently. Can the motor do a bit more?', 'Something that "works a while, rests a while" can exert more force than something that works all the time, as long as the rest lets the heat escape.'], ['The motor\'s limit is temperature: losses heat the windings, and exceeding the insulation class causes ageing. Temperature changes slowly (time constants of tens of minutes), so in short-time or intermittent duty a load above rated can be allowed.', 'Heat builds up slowly and the motor cools during rest; so if it runs briefly, it can exert more force.'], ['Everyday life: elevator traction machines, washing machine motors (intermittent)<br>', 'Factory / site: cranes, presses (S3 intermittent); valve actuators (S2 short-time)']],
    how: 'Thermal model: temperature rise climbs with a 20-minute time constant, and cooling is worse when the motor is stopped (40-minute constant); losses scale with load² (mainly copper loss), the cycle is 10 minutes, and the limit is 105 K for class F. Drag "load" and "on-time fraction" to see whether the temperature crosses the line.',
    ana: 'The motor is like a kettle: it heats up while powered and cools only after it stops; both changes are slow. Run it briefly and it is switched off before the water boils, so you can use a bigger flame.',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}g"></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'p', label: 'Load (multiple of rated)', min: 0.5, max: 2, step: 0.05, v: 1.3, fmt: v => v.toFixed(2) + ' ×' },
        { k: 'ed', label: 'On-time fraction ED (10 min cycle)', min: 0.1, max: 1, step: 0.05, v: 0.4, fmt: v => (v * 100).toFixed(0) + ' %' }], draw);
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(240, Math.min(320, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 }, C = U.C;
        const F = U.frame(ctx, box, { xr: [0, 120], yr: [0, 160], xticks: [0, 30, 60, 90, 120], yticks: [0, 40, 80, 105, 160], xlabel: 't / min', ylabel: 'Δθ / K' });
        U.hline(ctx, F, 105, C.red, [6, 4]); U.text(ctx, 'Class F limit 105 K', box.x + box.w - 4, F.Y(105) - 8, C.red, 'right', 12, 700);
        const pts = []; let T0 = 0;
        for (let t = 0; t <= 120; t += 0.5) {
          const c = Math.floor(t / T.cyc), tc = t - c * T.cyc;
          if (tc === 0 && t > 0) { /* start of new cycle state is continuous */ }
          pts.push([t, 0]);
        }
        /* 逐步积分 */
        let th = 0; const a = st.p * st.p;
        for (let i = 0; i < pts.length; i++) { const t = pts[i][0], tc = t % T.cyc, on = tc < T.cyc * st.ed - 1e-9 && st.ed > 0; if (i > 0) { th += on ? (a - th) / T.ton * 0.5 : -th / T.toff * 0.5; } pts[i][1] = th * T.dTh; }
        F.clip(); U.path(ctx, F, pts, peak(st.p, st.ed) > 1 ? C.red : C.blue, 2.6); F.unclip();
      });
      function draw() {
        const pk = peak(st.p, st.ed), pm = pmax(st.ed);
        U.stats(document.getElementById(p + 's'), [
          { l: 'Peak temperature rise after settling', v: (pk * T.dTh).toFixed(0) + ' K', cls: pk > 1 ? 'bad' : '' },
          { l: 'Fraction of limit (105 K)', v: (pk * 100).toFixed(0) + ' %', cls: pk > 1 ? 'bad' : '' },
          { l: 'Maximum load allowed at this on-time fraction', v: pm.toFixed(2) + ' ×' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: 'Using the simplified thermal model above, the same motor with "40 % on, 60 % off" (S3 40 %) can withstand roughly what load multiple without overheating?', opts: ['1.0× (rated)', 'about 1.3×', 'about 2×'], a: 1, why: 'The model gives about 1.28×. In intermittent duty, the off-time dissipates heat, so more force is possible; but temperature keeps rising and falling, so the load cannot be arbitrarily high: at 2×, the on-time alone would far exceed the limit.' },
    tr: [['Drag "on-time fraction" to 100 % and "load" to 1.0', 'Temperature rise climbs to 105 K and stays there, right on the line: that is what S1 rated means.'], ['Drag "on-time fraction" to 25 % and increase "load" gradually', 'The maximum allowed load is about 1.51×: the smaller the on-time fraction, the more extra load is possible; but this is only a model, so in practice use the motor maker\'s S3 rating.'], ['Set "on-time fraction" to 60 % and "load" to 1.3×', 'After settling, the peak temperature rise is about 1.33× the limit (about 140 K), over the line; but at 40 % on-time it is only about 1.04×, just on the line: the same load becomes unacceptable when the on-time gets longer.']],
    ex: ['How much more can S2 short-time duty do?', 'The same motor (thermal time constant 20 minutes) only needs to run continuously for 30 minutes, then stop completely and cool to ambient. What is the maximum allowed load as a multiple of rated?', ['After 30 minutes, temperature rise = p² × (1 − e^(−30/20)) = p² × 0.777.', 'Set it to 1 (not exceeding the limit): p = 1 / √0.777 = 1.135.', 'So in S2 30 min duty the motor can run at about 1.13× rated; any more overheats. If only 10 minutes are needed: p = 1/√(1 − e^(−0.5)) = 1.6×.']]
  });
  X.mis('ch5', [
    '<b>Misconception: the power on the nameplate is the power the motor draws from the grid.</b>11 kW is the mechanical output at the shaft; grid input is about 12.0 kW and apparent power about 14.5 kVA.',
    '<b>Misconception: as long as rated power is not exceeded, the motor can be used any way you like.</b>The rating corresponds to duty type S1 (continuous); intermittent and short-time duty allow more, but with frequent starts and stops, the heat from starting current also counts, so select by the manufacturer\'s S3, S4 ratings.'
  ]);
  X.ref('ch5', '<b>Added: nameplate and duty types:</b>China: Li Fahai & Tang Yunqiu (motor heating and cooling, ratings and duty types); Germany: Fischer, Elektrische Maschinen, heating and Betriebsarten (S1–S9), IEC 60034 rating standards; UK/US: Chapman, Electric Machinery Fundamentals, motor ratings and heating.');
})();

/* ===== 读一页数据手册（第 1 章） ===== */
(function () {
  const Rds = T => 0.19 * (1 + (T - 25) / 125);                  /* 示例管：25 °C 0.19 Ω，150 °C 0.38 Ω */
  const Rth = 0.8;
  const idmax = Tc => Tc >= 150 ? 0 : Math.sqrt((150 - Tc) / (Rth * Rds(150)));
  function tj(Tc, I) { let T = Tc; for (let k = 0; k < 200; k++) T = Tc + Rth * I * I * Rds(T); return T; }
  window.DSHEET = { idmax, tj, Rds };
  const ROWS = [
    { k: 'v', t: 'V_DSS 600 V', h: 'Drain-source breakdown voltage: the highest voltage it can withstand while off. With a 325–400 V DC link, leave margin and usually stay below 70 % of the rating, because switching spikes occur at turn-off.', s: 'How much pressure this device can take.' },
    { k: 'i', t: 'I_D 20 A (T_C = 25 °C)', h: '<b>Most easily misread</b>. This is the continuous current with the case held at 25 °C; once a heatsink is fitted, the case temperature is already much higher. At a case temperature of 100 °C only about 12.8 A remains (see the curve on the right).', s: '"20 A" only holds in cool, ideal weather. In real work the case heats up and the allowable current is much smaller.' },
    { k: 'r', t: 'R_DS(on) 0.19 Ω (25 °C, typical)', h: 'On-resistance, which sets conduction loss P = R·I_rms² (chapter 1). It rises with temperature, roughly doubling at 150 °C (0.38 Ω). For design use the <b>maximum and hot values</b>, not the typical value.', s: 'The friction of a fully open valve. It gets larger when hot.' },
    { k: 'q', t: 'Q_g 40 nC', h: 'Gate charge: the charge needed to fill the gate. To turn on within 40 ns you need a gate current I_g = Q_g / t ≈ 1 A; gate-drive loss P = Q_g·U_GS·f_s = 40 nC × 10 V × 100 kHz = 0.04 W.', s: 'How much effort it takes to push the valve button all the way down. More effort means slower switching.' },
    { k: 't', t: 'V_GS(th) 3 V (2–4 V)', h: 'Gate threshold voltage: the device starts conducting when the gate voltage exceeds it. The range is wide and it drops when hot, so at high temperature noise can more easily turn it on by mistake.', s: 'The pressure at which the valve just starts to move. Stay too close and a little noise opens it accidentally.' },
    { k: 'h', t: 'R_thJC 0.8 K/W', h: 'Junction-to-case thermal resistance. T_j = T_C + P·R_thJC (then add the heatsink resistance in series). The lower the thermal resistance, the cooler the chip for the same losses.', s: 'How hard it is for heat to get from the chip to the case. Smaller is better.' },
    { k: 'j', t: 'T_j,max 150 °C', h: 'Maximum junction temperature (chip temperature). Leave 20–30 K margin in design; do not calculate right up to 150 °C.', s: 'The hottest the chip is allowed to get.' },
    { k: 'd', t: 'V_SD 1.2 V, t_rr 300 ns', h: 'Forward drop and reverse recovery time of the body diode (the freewheeling diode built into the MOSFET). The longer t_rr, the greater the losses and spikes when the bridge leg switches.', s: 'A built-in one-way valve. The slower it closes, the more it leaks.' },
    { k: 'a', t: 'Safe Operating Area (SOA)', h: 'The region in the voltage–current plane where the device can operate simultaneously; shorter pulses allow a larger region. The switching trajectory must lie completely inside the SOA; do not look only at the ratings.', s: 'The range of operation that will not damage it. High voltage and high current together cannot be sustained for long.' }
  ];
  X.block('ch1', {
    id: 'x-ds', title: 'Reading a datasheet page: which numbers to trust and which to derate',
    why3: ['Datasheet', ['When choosing a device or tracing a fault, you end up opening the component datasheet. But the big number on the front page (say 20 A) is not the current you can actually use.', 'When shopping you look at the maximum on the package, but it was measured under the most ideal conditions. In real use you have to derate.'], ['Every number in the datasheet corresponds to something you have learned: voltage rating, on-resistance (conduction loss), gate charge (drive and switching speed), thermal resistance (junction temperature), SOA (safe range). Click to see what each number does and whether to derate it.', 'Click each number to see what it says, and when to derate it for a hot day.'], ['Everyday life: replacing a failed device in a power supply or charger yourself, you need to read the datasheet<br>', 'Factory / site: choosing replacement parts for drive repair, thermal design of a drive, finding out "why this device keeps blowing up"']],
    how: 'Click each row of the datasheet on the left to see what it is and where it is used. On the right, drag "case temperature" and "actual current": the front page says 20 A, but at a 100 °C case only 12.8 A can pass continuously, and 10 A at a 90 °C case already takes the chip to 116 °C.',
    ana: 'The number on the datasheet front page is like a car\'s top speed of 250 km/h. It only holds on the most ideal road in the coolest weather.',
    html: p => `<div class="g2b"><div class="plate"><div class="plate-h"><b>Example: 600 V MOSFET (TO-220)</b><span>Fictional device, for teaching only</span></div><div class="plate-g" id="${p}g">${ROWS.map(r => `<button type="button" data-k="${r.k}" aria-pressed="${r.k === 'i'}">${r.t}</button>`).join('')}</div><div class="plate-x" id="${p}x"></div></div><div><div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="cap">Allowable continuous current I_D falls as case temperature rises</div><div class="plot" id="${p}p"></div></div></div>`,
    init: p => {
      const g = document.getElementById(p + 'g'), box = document.getElementById(p + 'x');
      const show = k => { const x = ROWS.find(r => r.k === k); box.innerHTML = `<p class="hard"><b>${X.sb(x.t)}</b>: ${X.sb(x.h)}</p><p class="soft"><b>${X.sb(x.t)}</b>: ${x.s}</p>`; g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); }); show('i');
      g.querySelectorAll('button').forEach(b => { b.innerHTML = X.sb(b.innerHTML); });
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'tc', label: 'Case temperature T_C', min: 25, max: 125, step: 1, v: 90, fmt: v => v + ' °C' },
        { k: 'i', label: 'Actual current (RMS)', min: 1, max: 20, step: 0.5, v: 10, fmt: v => v.toFixed(1) + ' A' }], draw);
      const cv = U.canvas(document.getElementById(p + 'p'), w => Math.max(220, Math.min(280, w * 0.7)), o => {
        const ctx = o.ctx, C = U.C, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 };
        const F = U.frame(ctx, box, { xr: [25, 150], yr: [0, 22], xticks: [25, 50, 75, 100, 125, 150], yticks: [0, 5, 10, 15, 20], xlabel: 'T_C / °C', ylabel: 'I_D / A'.replace('I_D', 'ID') });
        const pts = []; for (let t = 25; t <= 150; t += 1) pts.push([t, idmax(t)]);
        F.clip(); U.path(ctx, F, pts, C.blue, 2.6); F.unclip();
        U.dot(ctx, F, st.tc, st.i, tj(st.tc, st.i) > 150 ? C.red : C.gold, 6);
        U.text(ctx, 'Front-page headline 20 A', F.X(28), F.Y(20) - 10, C.mut, 'left', 12, 700);
      });
      function draw() {
        const T = tj(st.tc, st.i), P = st.i * st.i * Rds(T);
        U.stats(document.getElementById(p + 's'), [{ l: 'Allowable continuous current at this case temperature', v: idmax(st.tc).toFixed(1) + ' A' }, { l: 'Junction temperature T_j', v: T.toFixed(0) + ' °C', cls: T > 150 ? 'bad' : '' }, { l: 'Conduction loss', v: P.toFixed(0) + ' W' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: 'The datasheet front page says I_D = 20 A (T_C = 25 °C). With a heatsink holding the case at 100 °C, how much current can it still pass continuously?', opts: ['Still 20 A', 'About 12.8 A', 'About 5 A'], a: 1, why: 'With R_thJC = 0.8 K/W and R_DS(on) = 0.38 Ω at 150 °C: I = √[(150 − 100)/(0.8 × 0.38)] ≈ 12.8 A. The higher the case temperature, the more the allowed current falls with the square root, down to zero at 150 °C.' },
    tr: [['Drag "case temperature" to 25 °C and "current" to 20 A', 'Junction temperature is about 143 °C, just inside 150 °C: 20 A only holds at a 25 °C case.'], ['Drag "case temperature" to 100 °C while "current" is still 20 A', 'Junction temperature calculates to about 289 °C (red dot, far above 150 °C; in reality the device failed long ago); bring the current back to 12.8 A and the junction returns to about 150 °C.']],
    ex: ['Will this device overheat on your heatsink?', 'Measured case temperature 90 °C, RMS operating current 10 A, R_thJC = 0.8 K/W, R_DS(on) rises linearly with temperature from 0.19 Ω (25 °C) to 0.38 Ω (150 °C). Find the junction temperature.', ['First estimate R_DS(on): assume T_j = 100 °C, R = 0.19 × (1 + 75/125) = 0.304 Ω, P = 10² × 0.304 = 30.4 W.', 'T_j = 90 + 0.8 × 30.4 = 114 °C; with the new T_j, R = 0.19 × (1 + 89/125) = 0.325 Ω, P = 32.5 W, T_j = 90 + 26 = 116 °C; one more iteration changes almost nothing.', 'So T_j ≈ 116 °C, leaving 34 K margin to 150 °C; this margin is reasonable (usually ≥ 20–30 K is required).']]
  });
  X.mis('ch1', ['<b>Misconception: the maximum current on the datasheet front page is the current I can use.</b>That number assumes a 25 °C case; under real conditions you must recalculate the junction temperature from the case temperature, switching losses and thermal resistance (see the block above).']);
  X.ref('ch1', '<b>Added: reading datasheets:</b>China: Wang Zhao\'an, Power Electronics, main parameters of power electronic devices; Germany: Probst, Leistungselektronik für Bachelors, device data and derating; UK/US: Mohan, Power Electronics, device characteristics and selection.');
})();

/* ===== 整流桥 + 电容：电流为什么是窄脉冲，以及 PFC（第 2 章） ===== */
(function () {
  const rad = Math.PI / 180;
  /* 单相二极管桥 + 母线电容 + 电阻负载；电网侧有 0.4 mH + 0.5 Ω 的线路阻抗。数值积分到稳态，取最后一个周期。 */
  function rect(P, Cu, pfc) {
    const U = 230, w = 2 * Math.PI * 50, Ls = 0.4e-3, Rs = 0.5, C = Cu * 1e-6, dt = 4e-6, N = Math.round(0.02 / dt);
    const T = [], us = [], is = [], vs = [];
    if (pfc) {
      const I = P / (U * 0.995);
      for (let n = 0; n < N; n += 5) { const x = w * n * dt; T.push(n * dt * 1000); us.push(Math.SQRT2 * U * Math.sin(x)); is.push(Math.SQRT2 * I * (Math.sin(x) + 0.08 * Math.sin(3 * x) + 0.06 * Math.sin(5 * x)) / Math.sqrt(1.01)); vs.push(400); }
    } else {
      let vc = 300, i = 0;
      for (let cyc = 0; cyc < 25; cyc++) for (let n = 0; n < N; n++) {
        const u = Math.SQRT2 * U * Math.sin(w * n * dt), ur = Math.abs(u);
        let ni = i + (ur - vc - Rs * i) / Ls * dt; if (ni < 0) ni = 0;
        vc += (ni - P / Math.max(vc, 60)) / C * dt; i = ni;   /* 恒功率负载（像开关电源后级）*/
        if (cyc === 24 && n % 5 === 0) { T.push(n * dt * 1000); us.push(u); is.push(u >= 0 ? i : -i); vs.push(vc); }
      }
    }
    const n = is.length; let s2 = 0, pw = 0, a = 0, b = 0;
    for (let k = 0; k < n; k++) { s2 += is[k] * is[k]; pw += us[k] * is[k]; const x = 2 * Math.PI * k / n; a += is[k] * Math.sin(x); b += is[k] * Math.cos(x); }
    const Irms = Math.sqrt(s2 / n), I1 = Math.sqrt(a * a + b * b) * 2 / n / Math.SQRT2, thd = Math.sqrt(Math.max(0, Irms * Irms - I1 * I1)) / I1, Pin = pw / n;
    return { T, us, is, vs, Irms, I1, thd, pf: Pin / (U * Irms), Pin, rip: Math.max(...vs) - Math.min(...vs), Ipk: Math.max(...is) };
  }
  window.RECT = rect;
  X.block('ch2', {
    id: 'x-rc', title: 'Bridge rectifier + capacitor: narrow current pulses, and how PFC pulls them back to a sine',
    why3: ['Bridge rectifier with capacitor and PFC', ['Earlier rectifiers fed resistors or large inductors and produced a pulsating output. But phone chargers and DC links need "steady DC", so a large capacitor is placed after the rectifier.', 'To get steady water pressure, put a large tank after the pipe. But the tank is always full, so water only enters during the brief moment when pipe pressure is higher than in the tank.'], ['The capacitor smooths the DC voltage, at the price that the diodes conduct only during the small part of each half-cycle (a few ms) when grid voltage exceeds capacitor voltage. The current becomes narrow pulses with THD above 120–130 %. PFC adds a boost converter between bridge and capacitor (chapter 3) so input current follows the voltage shape.', 'The tank steadies the pressure, at the price that inflow rushes in only at the peak. PFC is like a smart valve before the tank that lets water in smoothly.'], ['Everyday life: PFC circuits in phone and computer power supplies, LED drivers<br>', 'Factory / site: the bridge rectifier and DC-link capacitor of a drive (often with a line reactor), server power supplies']],
    how: 'Supply 230 V / 50 Hz, line impedance about 0.4 mH + 0.5 Ω, bridge rectifier followed by a DC-link capacitor and resistive load. Vary power and capacitance to see the input current shape, THD and power factor. Switch to "with PFC" and the current returns to nearly sinusoidal.',
    ana: 'A big tank steadies the pressure, but water rushes in only during the brief moment when pipe pressure exceeds tank pressure. The bigger the tank, the steadier the water, and the more violent the rush.',
    html: p => `<div class="chips" id="${p}m"></div><div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="g2b"><div><div class="cap">Grid voltage and DC-link voltage (V)</div><div class="plot" id="${p}a"></div></div><div><div class="cap">Input current (A)</div><div class="plot" id="${p}b"></div></div></div>`,
    init: p => {
      let pfc = false, R;
      U.chips(document.getElementById(p + 'm'), [{ k: 'n', label: 'No PFC (bridge + capacitor)' }, { k: 'y', label: 'With PFC (boost converter, typical)' }], k => { pfc = k === 'y'; draw(); }, 'n');
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'P', label: 'Load power', min: 200, max: 2300, step: 50, v: 1000, fmt: v => v + ' W' },
        { k: 'C', label: 'DC-link capacitance', min: 220, max: 2200, step: 1, log: true, v: 470, fmt: v => v.toFixed(0) + ' µF' }], draw);
      const C = U.C;
      const A = U.canvas(document.getElementById(p + 'a'), w => Math.max(220, Math.min(280, w * 0.6)), o => {
        const ctx = o.ctx, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 };
        const F = U.frame(ctx, box, { xr: [0, 20], yr: [-400, 450], xticks: [0, 5, 10, 15, 20], yticks: [-300, 0, 300], xlabel: 't / ms', axes0: true });
        F.clip(); U.path(ctx, F, R.T.map((t, k) => [t, R.us[k]]), C.mut, 2, [5, 4]); U.path(ctx, F, R.T.map((t, k) => [t, R.vs[k]]), C.blue, 2.6); F.unclip();
      });
      const B = U.canvas(document.getElementById(p + 'b'), w => Math.max(220, Math.min(280, w * 0.6)), o => {
        const ctx = o.ctx, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 }, ym = Math.max(20, Math.ceil(R.Ipk / 10) * 10);
        const F = U.frame(ctx, box, { xr: [0, 20], yr: [-ym, ym], xticks: [0, 5, 10, 15, 20], yticks: [-ym, 0, ym], xlabel: 't / ms', axes0: true });
        F.clip(); U.path(ctx, F, R.T.map((t, k) => [t, R.is[k]]), C.red, 2.6); F.unclip();
      });
      function draw() {
        R = rect(st.P, st.C, pfc);
        U.stats(document.getElementById(p + 's'), [{ l: 'RMS input current', v: R.Irms.toFixed(1) + ' A' }, { l: 'Current THD', v: (R.thd * 100).toFixed(0) + ' %', cls: R.thd > 0.5 ? 'bad' : '' }, { l: 'Power factor', v: R.pf.toFixed(2), cls: R.pf < 0.8 ? 'bad' : '' }, { l: 'DC-link voltage ripple', v: R.rip.toFixed(0) + ' V' }]);
        A.redraw(); B.redraw();
      }
      draw();
    },
    guess: { q: 'With a large capacitor after the bridge rectifier, what shape is the input current?', opts: ['A sine like the voltage', 'Narrow pulses near the voltage peak in each half-cycle', 'A square wave'], a: 1, why: 'The diodes conduct only when grid voltage exceeds the capacitor voltage, so current flows only for a short interval near the peak, forming narrow high pulses rather than a sine.' },
    tr: [['Select "No PFC", power 1000 W, drag capacitance from 220 µF to 2200 µF', 'DC-link ripple falls from about 117 V to about 11 V (smoother), but the input current peak is still about 23 A (ideal PFC needs only about 6 A), THD is still above 130 % and power factor only 0.54–0.59: a bigger capacitor flattens the DC link but does not improve the current.'], ['Switch to "With PFC", leave everything else unchanged', 'Current returns to nearly sinusoidal, THD about 10 %, power factor about 0.99, and RMS current is almost equal to the ideal value (P/U).']],
    ex: ['For the same 1 kW, how much extra current does the grid have to supply?', '230 V single-phase, load 1 kW. Find the RMS current for an ideal load (λ = 1) and for the bridge + 470 µF above (no PFC).', ['Ideal: I = P/U = 1000/230 = 4.35 A.', 'Bridge + 470 µF (simulation, line 0.4 mH + 0.5 Ω): RMS current 8.2 A, power factor 0.55, THD ≈ 149 %, peak about 27 A.', 'Check with I = P/(U·λ): 1033 W (including line losses)/(230 × 0.549) ≈ 8.2 A, about 88 % more than ideal; with PFC only 4.37 A, power factor 0.995.']]
  });
  X.mis('ch2', ['<b>Misconception: a larger DC-link capacitor makes the input current better.</b>A larger capacitor only makes the DC-link voltage flatter; the input current is still narrow pulses (at 1 kW, THD still above 130 % and power factor below 0.6). To reduce harmonics, use a line reactor or PFC.']);
  X.ref('ch2', '<b>Added: bridge rectifier with capacitor and PFC:</b>China: Wang Zhao\'an, Power Electronics, uncontrolled rectifier circuits with capacitive load, power factor correction; Germany: Probst, Leistungselektronik für Bachelors, B2U with capacitor, Netzrückwirkungen; UK/US: Mohan, Power Electronics, diode-rectifier circuits and power-factor correction.');
})();

/* ===== 故障现象速查（速查卡页） ===== */
(function () {
  const L = (id, t) => `<a href="#${id}">${t}</a>`;
  const ROWS = [
    ['Overcurrent during acceleration (OC)', 'Acceleration time set too short; starting torque boost too high; motor or cable short circuit; load jammed', L('ch5', 'Ch. 5 Starting time') + ', ' + L('ch9', 'Ch. 9 Starting current')],
    ['Overcurrent at constant speed', 'Load suddenly increased; mechanical jam; current-loop gain too high causing oscillation', L('ch7', 'Ch. 7 Current loop') + ', ' + L('ch5', 'Ch. 5 Operating point')],
    ['Overvoltage during deceleration (OV)', 'Decelerating too fast: the motor becomes a generator, energy flows back into the DC link and raises its voltage; no braking resistor or regenerative unit', L('ch6', 'Ch. 6 Braking') + ', ' + L('lab', 'Lab bench')],
    ['Undervoltage (UV)', 'Low or briefly sagging grid voltage; input phase missing; pre-charge incomplete; DC-link electrolytic capacitor aged', L('ch2', 'Ch. 2 Bridge rectifier + capacitor')],
    ['Overtemperature (OH)', 'Dust on the heatsink, fan stopped, high cabinet temperature, switching frequency set too high', L('ch1', 'Ch. 1 Switching loss and datasheets')],
    ['Motor overload (I²t)', 'Rated current exceeded for a long time; insufficient self-cooling airflow at low speed; motor undersized', L('ch5', 'Ch. 5 Nameplate and duty types')],
    ['Ground fault (GF)', 'Damaged or damp motor/cable insulation; leakage current from a very long cable', L('ch5', 'Ch. 5 Insulation class')],
    ['Output phase missing, motor hums but does not turn', 'Loose output wiring; a power device in one phase failed; open motor winding', L('ch8', 'Ch. 8 Rotating field')],
    ['Motor runs in the wrong direction', 'Phase sequence reversed; swap any two phases, or change the sign of the frequency', L('ch8', 'Ch. 8 Swapping two phases')],
    ['Jitter at low speed, uneven torque', 'Dead-time effect; encoder resolution too low; unsuitable torque boost; torque ripple of six-step drive', L('ch4', 'Ch. 4 Dead time') + ', ' + L('ch10', 'Ch. 10 Six-step commutation')],
    ['Speed will not reach rated', 'DC-link voltage too low; current limiting active; already in field weakening with too little torque', L('ch6', 'Ch. 6 Field weakening') + ', ' + L('ch10', 'Ch. 10 Base speed')],
    ['Transformer overheats, capacitor bank behaves abnormally', 'Large harmonic currents; compensation capacitors resonate with grid inductance and amplify harmonics', L('ch2', 'Ch. 2 Harmonics and power factor')]
  ];
  const body = document.getElementById('cheatBody'); if (!body) return;
  const d = document.createElement('div'); d.className = 'w'; d.id = 'x-fault'; d.style.marginTop = '28px';
  d.innerHTML = `<h3>Internship quick reference: symptom → likely cause → which chapter to read<span class="tag b">Basics</span></h3>` +
    why3Fault() + `<div class="scroll"><table class="stack dev"><thead><tr><th>Symptom</th><th>Common causes</th><th>Read</th></tr></thead><tbody>${ROWS.map(r => `<tr><td data-l="Symptom"><b>${r[0]}</b></td><td data-l="Common causes">${r[1]}</td><td data-l="Read">${r[2]}</td></tr>`).join('')}</tbody></table></div><p class="cap">These are symptoms common to drives from many brands; for specific codes and reset methods, follow the equipment manual.</p>`;
  body.after(d);
  function why3Fault() { return X.hs && `<div class="why3"><h4>Ask why first: fault quick reference</h4><p><b>Why we need it:</b>Each chapter explains part of the theory, but when a drive actually alarms you see only a code and do not know where to look.</p><p><b>What it can do:</b>Starting from the symptom, it lists the most common causes and links to the chapter that explains them.</p><p><b>Where it is used:</b>Everyday life: fault codes on air conditioners and washing machines<br>Factory / site: panel alarms on drives and servo drives (OC, OV, UV, OH)</p></div>`; }
})();

/* ===== 谐波与功率因数（第 2 章） ===== */
(function () {
  X.block('ch2', {
    id: 'x-pf', title: 'Total power factor = displacement factor × distortion factor',
    why3: ['Distortion factor', ['So far we only looked at how late the current is (displacement factor). But some equipment has a badly distorted current shape, which also wastes grid capacity.', 'For the same 2.3 kW of power, the more distorted the shape, the larger the current that has to run through the lines. The extra part does no work.'], ['Split total power factor into two factors: displacement factor cos φ (how late the waveform is overall) and distortion factor 1/√(1+THD²) (how distorted it is). Both must be close to 1; neither alone is enough.', 'Total power factor depends on two things: lateness and distortion. Fix lateness with capacitors; fix distortion only by changing the circuit (PFC) or adding a filter.'], ['Everyday life: PFC circuits in phone chargers and computer power supplies<br>', 'Factory / site: line reactors before drives, selecting transformers and cables for harmonic currents, power factor charges on electricity bills']],
    how: 'Current = fundamental (one sine) + 5th and 7th harmonics; THD is the ratio of harmonic RMS to fundamental RMS. With a fixed 230 V, 2.3 kW single-phase load, watch how total power factor and the required current change.',
    ana: 'Imagine delivering 10 buckets of water across the road. If the carriers all rush together in a crowd, the road has to be made much wider. The more distorted the arrival, the wider the road, yet the extra width delivers no extra bucket.',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}g"></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'thd', label: 'Current harmonic distortion THD', min: 0, max: 1.5, step: 0.05, v: 1.3, fmt: v => (v * 100).toFixed(0) + ' %' },
        { k: 'phi', label: 'Displacement angle φ (how late the current is)', min: 0, max: 60, step: 1, v: 0, fmt: v => v + '°' }], draw);
      const calc = () => { const dpf = Math.cos(st.phi * Math.PI / 180), df = 1 / Math.sqrt(1 + st.thd * st.thd), pf = dpf * df; return { dpf, df, pf, I: 2300 / (230 * pf) }; };
      window.PFCALC = (thd, phi) => { const o = { thd, phi }, dpf = Math.cos(phi * Math.PI / 180), df = 1 / Math.sqrt(1 + thd * thd); return { dpf, df, pf: dpf * df, I: 2300 / (230 * dpf * df) }; };
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(220, Math.min(300, w * 0.4)), o => {
        const ctx = o.ctx, C = U.C, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 }, r = calc();
        const F = U.frame(ctx, box, { xr: [0, 40], yr: [-3, 3], xticks: [0, 10, 20, 30, 40], yticks: [-2, 0, 2], xlabel: 't / ms', ylabel: 'i / u', axes0: true });
        const w0 = 2 * Math.PI * 50 / 1000, ph = st.phi * Math.PI / 180, A = Math.SQRT2 * r.I / 1;   /* 以所需电流的有效值作幅度基准 */
        const i1 = A / Math.sqrt(1 + st.thd * st.thd);  /* 基波有效值使 P 不变：I1 = I·DF */
        const pts = [], pu = [];
        for (let t = 0; t <= 40; t += 0.2) { const x = w0 * t; pu.push([t, 2.2 * Math.sin(x)]); const i = Math.SQRT2 * (r.I * r.df) * (Math.sin(x - ph) + st.thd * (0.8 * Math.sin(5 * x - 5 * ph) + 0.6 * Math.sin(7 * x - 7 * ph))); pts.push([t, i / 8]); }
        F.clip(); U.path(ctx, F, pu, C.mut, 2, [5, 4]); U.path(ctx, F, pts, C.red, 2.6); F.unclip();
        U.text(ctx, 'Voltage', box.x + 8, F.Y(2.3), C.mut, 'left', 12, 700); U.text(ctx, 'Current / 8 (A)', box.x + 60, F.Y(2.3), C.red, 'left', 12, 700);
      });
      function draw() {
        const r = calc();
        U.stats(document.getElementById(p + 's'), [
          { l: 'Displacement factor cos φ', v: r.dpf.toFixed(2) }, { l: 'Distortion factor 1/√(1+THD²)', v: r.df.toFixed(2), cls: r.df < 0.8 ? 'bad' : '' },
          { l: 'Total power factor', v: r.pf.toFixed(2), cls: r.pf < 0.8 ? 'bad' : '' }, { l: 'Current needed for the same 2.3 kW', v: r.I.toFixed(1) + ' A', cls: r.I > 12 ? 'bad' : '' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: 'A device has current <b>in phase</b> with voltage (cos φ = 1), but strong harmonics, THD = 100 %. What is its total power factor roughly?', opts: ['1.0', 'About 0.71', 'About 0.5'], a: 1, why: 'Total power factor = cos φ × 1/√(1+THD²) = 1 × 1/√2 ≈ 0.71. Even if perfectly in phase, a distorted waveform still wastes grid capacity.' },
    tr: [['Set φ to 0 and drag THD from 0 to 130 %', 'Total power factor falls from 1.00 to about 0.61, and the current needed for the same 2.3 kW rises from 10 A to about 16.4 A: similar to a "switching power supply without PFC".'], ['Set THD back to 0 and drag φ to 45°', 'Total power factor 0.71, as low as in the previous question, but for a completely different reason: this time it is "late", which shunt capacitors can compensate; the previous one was "distorted", where capacitors do not help.']],
    ex: ['How much extra current do harmonics cause?', 'Single-phase 230 V, active input P = 2.3 kW. (1) Ideal load: cos φ = 1, THD = 0; (2) rectifier supply without PFC: cos φ ≈ 1, THD = 130 %; (3) with PFC: THD = 10 %. Find the required current for each.', ['(1) λ = 1: I = P/(U·λ) = 2300/230 = 10.0 A.', '(2) λ = 1/√(1 + 1.3²) = 0.61: I = 2300/(230 × 0.61) = 16.4 A, 64 % more than ideal.', '(3) λ = 1/√(1 + 0.1²) = 0.995: I ≈ 10.0 A, almost the same as ideal.']]
  });
  X.mis('ch2', ['<b>Misconception: shunt capacitors can correct the power factor all the way to 1.</b>Capacitors only correct the "displacement" (cos φ); they cannot fix distortion caused by harmonics. With many harmonics, capacitors may even resonate with the grid inductance, amplifying harmonics and overheating until they fail.']);
  X.ref('ch2', '<b>Added: harmonics and power factor:</b>China: Wang Zhao\'an, Power Electronics, harmonic and reactive power analysis; Germany: Probst, Leistungselektronik für Bachelors, grid interactions; UK/US: Mohan, Power Electronics, power electronic grid effects and harmonic standards.');
})();

/* ===== BLDC 与六步换相（第 10 章） ===== */
(function () {
  const rad = Math.PI / 180, md = t => ((t % 360) + 360) % 360;
  const trap = t => { t = md(t); return t < 60 ? -1 + 2 * t / 60 : t < 180 ? 1 : t < 240 ? 1 - 2 * (t - 180) / 60 : -1; };
  const blk = t => { t = md(t); return t >= 30 && t < 150 ? 1 : t >= 210 && t < 330 ? -1 : 0; };
  const MODES = { bldc: ['Trapezoidal back EMF + square-wave current (BLDC)', t => trap(t + 30), blk], six: ['Sinusoidal back EMF + square-wave current (six-step PMSM)', t => Math.sin(t * rad), blk], foc: ['Sinusoidal back EMF + sinusoidal current (FOC)', t => Math.sin(t * rad), t => Math.sin(t * rad)] };
  const SECT = ['A+ B−', 'A+ C−', 'B+ C−', 'B+ A−', 'C+ A−', 'C+ B−'];
  const sector = th => Math.floor(md(th - 30) / 60);
  const hall = th => { const t = md(th - 30);   /* 霍尔边沿和换相点（30° + 60°k）对齐 */ return [t < 180 ? 1 : 0, (t >= 120 && t < 300) ? 1 : 0, (t >= 240 || t < 60) ? 1 : 0]; };
  function torque(mode, th) { const e = MODES[mode][1], i = MODES[mode][2]; return e(th) * i(th) + e(th - 120) * i(th - 120) + e(th - 240) * i(th - 240); }
  function ripple(mode) { let mn = 1e9, mx = -1e9, s = 0, n = 0; for (let t = 0; t < 360; t += 0.5) { const v = torque(mode, t); mn = Math.min(mn, v); mx = Math.max(mx, v); s += v; n++; } return { mn, mx, avg: s / n, pp: (mx - mn) / (s / n) }; }
  window.BLDC = { ripple, sector, hall, torque };

  X.block('ch10', {
    id: 'x-bldc', title: 'Brushless DC motor: six-step commutation, two phases powered at a time',
    why3: ['Six-step commutation', ['Earlier we treated the motor as a "rotating permanent magnet" pulled around by current. But what is the cheapest way? You do not need the exact rotor angle, only roughly which 60° sector it is in.', 'You do not need to push a swing at every instant, only at the right position. The "push" applied to the motor can also change once per small segment.'], ['Three Hall sensors report which of six 60° sectors the rotor is in; the controller then changes the two powered phases every 60° (one phase positive, one negative, the third floating). The current is block-shaped, not sinusoidal, so the circuit is as simple as possible.', 'Three sentries report "which segment is the swing in now". Each segment a different person pushes, just once. Simple and cheap.'], ['Everyday life: computer cooling fans, power tools, drone motors<br>', 'Factory / site: drum motors on conveyor lines, small cooling pumps and fans']],
    how: 'On the left are the rotor (red north pole) and the six powered states; on the right, from top to bottom, the three Hall signals, the three phase currents and the torque. Switch between the three "back EMF + current" combinations to see how smooth the torque is. Drag the slider or let it run; the speed button works here too.',
    ana: 'Three sentries (Hall sensors) change "who pushes the swing" every 60°, with only two people pushing at a time. That makes pushing simple, but the handover causes slight unevenness. Let everyone push with sinusoidal force and it becomes smooth, at the cost of more precise sentries.',
    html: p => `<div class="chips" id="${p}m"></div><div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="g2b"><div><div class="cap">Rotor position and powered state</div><div class="plot" id="${p}a"></div></div><div><div class="cap">Hall signals, phase currents, torque (vertical line = current position)</div><div class="plot" id="${p}b"></div></div></div>`,
    init: p => {
      let mode = 'bldc', play = !App.reduced;
      U.chips(document.getElementById(p + 'm'), Object.keys(MODES).map(k => ({ k, label: MODES[k][0] })), k => { mode = k; redraw(); }, 'bldc');
      const st = U.controls(document.getElementById(p + 'c'), p, [{ k: 'th', label: 'Rotor electrical angle', min: 0, max: 359, step: 0, v: 75, fmt: v => Math.round(v) + '°' }], redraw);
      const C = U.C;
      const A = U.canvas(document.getElementById(p + 'a'), w => Math.min(300, Math.max(240, w * 0.9)), o => {
        const ctx = o.ctx, cx = o.w / 2, cy = o.h / 2, R = Math.min(o.w, o.h) / 2 - 48, th = st.th, s = sector(th);
        ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = C.line; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
        SECT.forEach((n, k) => { const a = -(150 + 60 * k) * rad, x = cx + (R + 22) * Math.cos(a), y = cy + (R + 22) * Math.sin(a); ctx.font = (k === s ? '800 13px ' : '600 12px ') + U.FONT; ctx.fillStyle = k === s ? C.gold : C.mut; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, x, y); if (k === s) { ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (R - 4) * Math.cos(a), cy + (R - 4) * Math.sin(a)); ctx.stroke(); } });
        const rr = -th * rad, ux = Math.cos(rr), uy = Math.sin(rr), w = R * 0.55;
        ctx.lineWidth = 16; ctx.lineCap = 'butt'; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + ux * w, cy + uy * w); ctx.stroke();
        ctx.strokeStyle = C.blue; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - ux * w, cy - uy * w); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '700 12px ' + U.FONT; ctx.textAlign = 'center'; ctx.fillText('N', cx + ux * w * .55, cy + uy * w * .55); ctx.fillText('S', cx - ux * w * .55, cy - uy * w * .55);
        ctx.restore();
        U.text(ctx, 'Gold = the two phases powered now; the field leads the rotor by about 90°', cx, o.h - 6, C.mut, 'center', 11, 600);
      });
      const B = U.canvas(document.getElementById(p + 'b'), w => Math.max(300, Math.min(380, w * 0.9)), o => {
        const ctx = o.ctx, [, e, i] = MODES[mode], pad = { x: 40, w: o.w - 50 }, hh = (o.h - 34) / 3;
        const rows = [{ yr: [-0.4, 3.6], l: 'Hall' }, { yr: [-1.4, 1.4], l: 'Current' }, { yr: [0, 2.2], l: 'Torque' }];
        const cols = [C.red, C.blue, C.gold];
        rows.forEach((r, k) => {
          const box = { x: pad.x, y: 6 + k * (hh + 8), w: pad.w, h: hh - 6 };
          const F = U.frame(ctx, box, { xr: [0, 360], yr: r.yr, xticks: [0, 90, 180, 270, 360], yticks: k === 0 ? [] : k === 1 ? [-1, 0, 1] : [0, 1, 2], noxlab: k < 2, ylabel: r.l, axes0: k === 1 });
          F.clip();
          if (k === 0) [0, 1, 2].forEach(j => { const pts = []; for (let t = 0; t <= 360; t += 1) pts.push([t, hall(t)[j] + (2 - j) * 1.2 - 0.0]); U.path(ctx, F, pts, cols[j], 2); });
          if (k === 1) [0, 1, 2].forEach(j => { const pts = []; for (let t = 0; t <= 360; t += 1) pts.push([t, i(t - 120 * j)]); U.path(ctx, F, pts, cols[j], 2); });
          if (k === 2) { const pts = []; for (let t = 0; t <= 360; t += 1) pts.push([t, torque(mode, t) / (mode === 'foc' ? 1.5 : mode === 'bldc' ? 2 : 1.5)]); U.path(ctx, F, pts, C.ink, 2.4); }
          F.unclip(); U.vline(ctx, F, st.th, C.gold, null, 2);
        });
        ctx.save(); ctx.font = '700 11px ' + U.FONT; ctx.fillStyle = C.mut; ctx.textAlign = 'left'; [['A', 0], ['B', 1], ['C', 2]].forEach(([n, j]) => { ctx.fillStyle = cols[j]; ctx.fillText(n, pad.x + 6 + j * 18, o.h - 6); }); ctx.restore();
      });
      function redraw() {
        const r = ripple(mode), s = sector(st.th), h = hall(st.th), ic = [0, 1, 2].map(j => MODES[mode][2](st.th - 120 * j));
        U.stats(document.getElementById(p + 's'), [{ l: 'Hall signals', v: h.join('') }, { l: mode === 'foc' ? 'Powered phases' : 'Powered now', v: mode === 'foc' ? 'All three at once' : SECT[s] }, { l: 'Torque ripple', v: (r.pp * 100).toFixed(1) + ' %', cls: r.pp > 0.01 ? 'bad' : '' }, { l: 'Commutation steps per electrical cycle', v: mode === 'foc' ? 'None' : '6' }]);
        A.redraw(); B.redraw();
      }
      redraw();
      App.anim('ch10', dt => { if (!play || App.reduced) return; st.set({ th: (st.th + dt * 90) % 360 }, true); redraw(); });
      const pb = document.createElement('div'); pb.className = 'chips'; pb.innerHTML = '<button type="button" aria-pressed="true">Auto-rotate</button>';
      pb.firstChild.addEventListener('click', e => { play = !play; e.currentTarget.setAttribute('aria-pressed', play); }); document.getElementById(p + 'm').after(pb);
    },
    guess: { q: 'In six-step commutation, how many of the three phase windings are powered at any instant?', opts: ['1 phase', '2 phases (the third floating)', '3 phases'], a: 1, why: 'In each 60° sector, one phase is connected positive and one negative, while the third is unpowered (floating). That floating phase is exactly what lets you sense its back EMF; this is the principle of sensorless six-step control.' },
    tr: [['Choose "Trapezoidal back EMF + square-wave current" and look at the bottom torque trace', 'Torque ripple 0.0 %: the square current sits exactly on the flat top of the back EMF, so torque is a straight line.'], ['Switch to "Sinusoidal back EMF + square-wave current"', 'Torque ripple about 14 %: a small "wave" every 60°, which is why a six-step-driven PMSM tends to shake at low speed.'], ['Switch again to "Sinusoidal back EMF + sinusoidal current (FOC)"', 'Torque ripple 0 %: current is also sinusoidal and all three phases work together; the price is knowing the exact rotor angle (encoder or observer).']],
    ex: ['How fast is commutation?', 'A BLDC with 4 pole pairs runs at 3000 r/min. Find the electrical frequency, commutations per second and commutation interval.', ['Electrical frequency f = p·n/60 = 4 × 3000/60 = 200 Hz.', 'Six commutations per electrical cycle: 6 × 200 = 1200 per second.', 'Commutation interval = 1/1200 ≈ 0.83 ms (that is, every 60° of electrical angle). There are 3 Hall signals, giving 6 edges per electrical cycle.']]
  });
  X.mis('ch10', ['<b>Misconception: a brushless DC motor turns as soon as you connect DC to it.</b>It needs a controller that commutates according to rotor position; it is called "DC" because speed is proportional to voltage and torque to current, like a DC motor, not because the input is DC.']);
  X.ref('ch10', '<b>Added: brushless DC (BLDC):</b>China: Chen Boshi, Automatic Control Systems for Electric Drives, speed control of brushless DC motors; Germany: Schröder, Elektrische Antriebe, EC-Motor and Blockkommutierung; UK/US: Mohan, Electric Machines and Drives, brushless DC drives; Krishnan, Permanent Magnet Synchronous and Brushless DC Motor Drives.');
})();
