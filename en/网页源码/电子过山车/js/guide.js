/* 初学者向导：
   ① 每章第 1 步的"开始之前"：需要先知道什么（可点回对应章节）+ 学完能回答的 3 个问题；
   ② 第一次打开时的"新手指南"（聚光灯一条条讲：卡片、蓝色词、3D 怎么转、软核硬核、电路图、速度……），顶栏"新手指南"可随时再看；
   ③ 电路章节的"图例"：高度、颜色、箭头、斜坡各代表什么（软核换成水路说法）。 */
(function () {
  const $ = id => document.getElementById(id);
  const get = (k, d) => { try { const v = localStorage.getItem('coaster2.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem('coaster2.' + k, JSON.stringify(v)); } catch (e) { } };

  /* [需要先知道（文字, 章号；0 = 本站没有这一章）], [学完能回答] */
  const META = {
    1: [[['High school physics: current, voltage, conductors, and insulators', 0]], ['Why can holes carry current in a semiconductor, just like electrons?', 'How do we make P-type and N-type semiconductors?', 'Why does a diode let current flow in only one direction?']],
    2: [[['PN junction, forward and reverse bias', 1]], ['How do electrons travel from the emitter to the collector in a BJT?', 'Why can a tiny base current control a much larger collector current?', 'What do the amplifier, saturation and cutoff regions look like?']],
    3: [[['PN junction', 1], ['BJT (for comparison)', 2]], ['The gate draws no current — how does it control the current?', 'How is the channel pulled out? What is the threshold voltage?', 'How do the ohmic region and the constant-current region differ?']],
    4: [[['Transistor active region and β', 2], ['Ohm’s law U = IR', 0]], ['How is a small signal "amplified"? Where does the extra energy come from?', 'Why does the Q point have to be in the middle?', 'What is the coupling capacitor for? How do you compute the gain?']],
    5: [[['Amplifier circuits, Q point, fixed bias', 4]], ['Why does the Q point wander when the transistor is replaced or the temperature rises?', 'How do a voltage divider and R_e pin down the Q point?', 'Why does C_e bring the voltage gain back?']],
    6: [[['Common-emitter amplifier', 4], ['Voltage-divider bias', 5]], ['In common emitter, common collector and common base, which terminal is the "common" one?', 'Why do input resistance and output resistance matter?', 'When should you use an emitter follower?']],
    7: [[['Single-transistor amplifier', 4], ['How temperature affects the Q-point', 5]], ['Why does direct coupling suffer from "zero drift"?', 'How does a differential amplifier cancel the drift?', 'What are differential mode, common mode and the common-mode rejection ratio?']],
    8: [[['Differential amplifier', 7], ['Emitter follower', 6]], ['How do current sources and current mirrors work?', 'What stages make up an op-amp?', 'The open-loop gain of an op-amp is enormous, so why is it almost never used on its own?']],
    9: [[['Coupling and bypass capacitors', 5], ['Capacitors: the higher the frequency, the easier they pass it', 0]], ['Why does the gain drop at both very low and very high frequencies?', 'What are f_L, f_H and the passband?', 'Why does the Miller effect make high frequencies worse?']],
    10: [[['Integrated op-amps and voltage followers', 8], ['Frequency response (used in the second half)', 9]], ['How does negative feedback make the gain depend only on resistors?', 'What benefits does negative feedback bring, and what does it cost?', 'What happens if the feedback is connected the wrong way, or the delay is too large?']],
    11: [[['Negative feedback, virtual short', 10]], ['How do you work out an inverting or non-inverting amplifier?', 'How do you add or subtract with an op-amp?', 'What do integrator and differentiator circuits do to a waveform?']],
    12: [[['Frequency response', 9], ['Op-amp circuits', 11]], ['Why does an RC filter change as soon as you connect a load?', 'What does adding an op-amp (making it active) solve?', 'How do low-pass, high-pass and second-order filters differ?']],
    13: [[['Positive and negative feedback', 10], ['Integrator circuits', 11]], ['What is the difference between a comparator and a Schmitt trigger?', 'How are square and triangle waves "born" on their own?', 'What conditions must a sine-wave oscillator satisfy?']],
    14: [[['Emitter follower', 6], ['Diodes', 1]], ['Why is a Class A power amplifier so inefficient?', 'How does Class B push-pull save power? Where does crossover distortion come from?', 'How does Class AB get rid of crossover distortion?']],
    15: [[['Diodes: one-way conduction', 1], ['Zener diode, negative feedback', 10]], ['How does AC turn into steady DC, step by step?', 'What do rectification, filtering and regulation each do?', 'How does the output hold steady when the load or the mains changes?']],
    16: [[['MOSFET (gate, U_th, constant-current region)', 3], ['Amplifier circuits, Q point, bypass capacitor', 5]], ['The gate draws no current, so why does a MOSFET still need biasing?', 'How do you work out the Q point for voltage-divider bias? Why reject one root?', 'How does transconductance g_m set the voltage gain? Why is the input resistance so large?']],
    17: [[['Integrated op-amps, non-inverting amplifier', 8], ['Negative feedback, phase margin', 10]], ['Why are there spikes on the supply line? Why does the decoupling capacitor have to sit right at the supply pin?', 'What problems do input protection and the output isolation resistor each solve?', 'With a single supply, what do biasing and "rail-to-rail" each take care of?']],
    18: [[['Amplifier circuits, Q-point, bypass capacitor', 5], ['Frequency response, bandwidth', 9]], ['When you connect a multimeter or an oscilloscope probe, why does it change the circuit under test?', 'How do probe compensation, the ground clip and bandwidth each affect a different part of the waveform?', 'When an amplifier board fails, why troubleshoot in the order "supply first, then Q-point, then signal"?']],
    19: [[['Op-amps, instrumentation amplifiers', 11], ['Active filters, RC low-pass', 12]], ['Why amplify the millivolt signal from a sensor to "just fill" the ADC range?', 'Why does a first-order low-pass fail to stop 50 Hz interference? And why does sampling turn 900 Hz into 100 Hz?', 'Do more bits always mean more accuracy? If the reference voltage drifts a little, how far does the code shift?']]
  };
  function intro(ch) {
    const m = META[ch]; if (!m) return '';
    const pre = m[0].map(([t, c]) => c && c !== ch ? `<a href="#ch${c}">Chapter ${c}</a>:${t}` : t).join('; ');
    return `<details class="intro" open><summary>Before you start</summary><div><b>What you should know:</b>${pre}. If that feels unfamiliar, revisit the earlier chapter or click a blue term when you see one.</div><div><b>By the end of this chapter, you can answer these questions:</b><ol>${m[1].map(x => `<li>${x}</li>`).join('')}</ol></div></details>`;
  }

  /* ---------- 图例（电路章节） ---------- */
  const LEG = {
    phys: [ ['Height', 'The higher a wire sits, the higher its voltage. The translucent plane marks 0 V (ground). Below it, the voltage is negative.'], ['Color', 'Wire color also shows voltage: blue = low, green and yellow = in between, red = high.'],
      ['Translucent walls', 'The walls reach from the 0 V plane to the wires. Taller walls mean higher voltage, so you can compare them at a glance.'],
      ['Orange arrows', 'Arrows show conventional current, the direction positive charge would move. Electrons move the other way. Faster arrows mean more current.'], ['Slopes', 'Voltage drops across a resistor, so it looks like a slope. Current flows from the high end to the low end.'],
      ['Vertical columns', 'The power supply (battery) is an elevator for charge. Its positive terminal is at the top.'], ['Panel at the back', 'Oscilloscope: time runs horizontally and voltage vertically. Blue = input (often magnified, as the ×100 at the upper left shows), orange = output.'],
      ['Schematic at the upper left', 'This standard schematic shows the same circuit as the 3D view. New components flash when they are added.']],
    easy: [ ['Height', 'The higher the pipe, the higher the water level (pressure) and the higher the voltage. The translucent plane is sea level (0 V).'], ['Pressure gauges', 'The translucent blue wall below a pipe runs from sea level to the pipe. A taller wall shows a higher water level.'],
      ['Water droplets', 'The flow shows the direction and size of the current. Faster droplets mean more current.'], ['Narrow pipes', 'A narrow pipe is a resistor. The water level drops as water flows through it, so it looks like a slope.'],
      ['Pump', 'The pump raises the water level, like a power supply.'], ['Rubber membrane', 'A capacitor is like a flexible membrane. Water cannot pass through it (DC is blocked), but the membrane can flex back and forth (AC can pass).'], ['Valve', 'A bipolar junction transistor (BJT) uses a small flow to control a large one.'],
      ['Panel at the back', 'The oscilloscope records the water level. Time runs horizontally and water level vertically. Blue = input, orange = output.']]
  };
  let legBox = null, legLevel = 'phys';
  function legendHTML() { return `<button class="lx" type="button" aria-label="Close">×</button><b class="lh">${legLevel === 'easy' ? 'Legend: how to read the water diagram' : 'Legend: how to read the 3D diagram'}</b><dl>${LEG[legLevel].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><div class="lt">3D controls: left-drag to rotate, scroll to zoom, right-drag (or Shift + drag) to pan, and double-click to reset the view for this step.</div>`; }
  function legendShow(on) {
    if (!legBox) return; legBox.hidden = !on; const b = $('bLeg'); if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) { legBox.innerHTML = legendHTML(); if (window.Gloss) Gloss.linkify(legBox, new Set()); }
  }
  function mountLegend(circ) {
    if (!circ) return;
    const tb = document.querySelector('.tb'); const b = document.createElement('button'); b.className = 'btn'; b.id = 'bLeg'; b.type = 'button'; b.textContent = 'Legend'; b.title = 'What the height, colors, and arrows mean'; b.setAttribute('aria-pressed', 'false');
    tb.prepend(b); legBox = document.createElement('aside'); legBox.id = 'legend'; legBox.hidden = true; document.body.appendChild(legBox);
    b.onclick = () => legendShow(legBox.hidden);
    legBox.addEventListener('click', e => { if (e.target.closest('.lx')) legendShow(false); });
  }

  /* ---------- 新手指南（聚光灯） ---------- */
  function tourSteps(circ, level) {
    return [
      ['#card', 'Lesson card', 'Each step starts with a <b>question</b>. Look at the scene to find the answer. Click <b>Next</b> when you are ready, or use ← and →. You can scroll inside a long card. The buttons stay at the bottom.'],
      ['#cTxt .term', 'Click terms with blue dotted underlines', 'Click a term for a plain-language explanation. Blue terms inside an explanation are clickable too. <b>Look up unfamiliar terms as you go.</b>'],
      ['#stage', '3D view', 'Left-drag to rotate, scroll to zoom, and right-drag to pan. If you get turned around, <b>double-click</b> to reset the view for this step.', 'center'],
      ['#lvl', 'soft-core / hard-core', circ ? 'In soft-core, the circuit looks like <b>water pipes</b> (water level = voltage, flow = current). In hard-core, you see the actual circuit. Both use the same simulation, so switch whenever you like. If you are new to this, try soft-core first.' : 'In soft-core, <b>marbles</b> help you build intuition. In hard-core, you see the underlying physics. The two views match step by step and use the same simulation, so switch whenever you like. If you are new to this, try soft-core first.'],
      circ && ['#schem', 'Schematic preview', 'This standard schematic shows the same circuit as the 3D view. New components flash when they are added.Click to enlarge it. Use the top-right control to see the finished circuit for the chapter.'],
      circ && ['#legend', 'Legend', 'The legend explains the <b>height, colors, and arrows</b> in the 3D view. You can reopen it from the toolbar with <b>Legend</b>.'],
      ['#secs', 'Chapter sections', 'Jump straight to any section. Many sections end with a <b>sandbox</b> where you can drag sliders and see what happens.'],
      ['.qbtns', 'Quiz and glossary', 'Take the 4-question chapter quiz when you finish. If you forget a term, look it up in the glossary.'],
      ['.gspd', 'Playback speed', 'Animation moving too fast to follow? Drag the slider to slow it down.'],
      ['#bHelp', 'Reopen the guide', 'You can open this guide again here anytime. Have fun!']
    ].filter(Boolean);
  }
  let tourEl = null;
  function tour(circ, level) {
    if (tourEl) tourEl.remove();
    const steps = tourSteps(circ, level).filter(s => { if (s[0] === '#legend') return !!legBox; const el = document.querySelector(s[0]); return el && el.getClientRects().length; });
    let i = 0;
    tourEl = document.createElement('div'); tourEl.id = 'tour'; tourEl.innerHTML = '<div class="tdim"></div><div class="tspot"></div><div class="tbub" role="dialog" aria-live="polite"></div>'; document.body.appendChild(tourEl);
    const dim = tourEl.querySelector('.tdim'), spot = tourEl.querySelector('.tspot'), bub = tourEl.querySelector('.tbub');
    function show() {
      const [sel, h, t, mode] = steps[i]; if (sel === '#legend') legendShow(true); const el = document.querySelector(sel), r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
      let x = r.left, y = r.top, w = r.width, hh = r.height;
      if (mode === 'center') { w = Math.min(W * 0.4, 520); hh = Math.min(H * 0.4, 360); x = W * 0.62 - w / 2; y = H * 0.48 - hh / 2; }
      const p = 6; Object.assign(spot.style, { left: x - p + 'px', top: y - p + 'px', width: w + 2 * p + 'px', height: hh + 2 * p + 'px' });
      dim.style.clipPath = `path(evenodd, 'M0 0H${W}V${H}H0Z M${x - p} ${y - p}h${w + 2 * p}v${hh + 2 * p}h${-(w + 2 * p)}Z')`;
      bub.innerHTML = `<div class="tk">Getting-started guide · ${i + 1} / ${steps.length}</div><b class="th">${h}</b><div>${t}</div><div class="tnav"><button class="btn" type="button" data-a="skip">Skip</button>${i ? '<button class="btn" type="button" data-a="prev">Back</button>' : ''}<button class="btn pri" type="button" data-a="next">${i === steps.length - 1 ? 'Start learning' : 'Next'}</button></div>`;
      const bw = Math.min(340, W - 24), bh = bub.offsetHeight || 180; let bx, by;
      if (x + w + 16 + bw < W) { bx = x + w + 16; by = Math.min(Math.max(12, y), H - bh - 12); }
      else if (x - 16 - bw > 0) { bx = x - 16 - bw; by = Math.min(Math.max(12, y), H - bh - 12); }
      else { bx = Math.min(Math.max(12, x), W - bw - 12); by = y + hh + 16 + bh < H ? y + hh + 16 : Math.max(12, y - 16 - bh); }
      Object.assign(bub.style, { left: bx + 'px', top: by + 'px', width: bw + 'px' });
    }
    function end() { tourEl.remove(); tourEl = null; put('tour', 1); if (circ) put('tourC', 1); removeEventListener('resize', show); removeEventListener('keydown', key, true); }
    function key(e) { if (e.key === 'Escape') { end(); e.stopPropagation(); } else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.stopPropagation(); e.preventDefault(); next(); } else if (e.key === 'ArrowLeft') { e.stopPropagation(); e.preventDefault(); if (i) { i--; show(); } } }
    function next() { if (i === steps.length - 1) end(); else { i++; show(); } }
    tourEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (a === 'skip') end(); else if (a === 'prev') { i--; show(); } else next(); });
    addEventListener('resize', show); addEventListener('keydown', key, true);
    show();
  }

  window.Guide = {
    intro,
    mount(ch, circ, level) {
      legLevel = level === 'easy' ? 'easy' : 'phys';
      mountLegend(circ);
      const tb = document.querySelector('.tb'); const h = document.createElement('button'); h.className = 'btn'; h.id = 'bHelp'; h.type = 'button'; h.textContent = 'Getting-started guide'; tb.appendChild(h);
      h.onclick = () => tour(circ, legLevel);
      /* 第一次来（或第一次进电路章节）自动放一遍；自动化测试时不放 */
      const auto = !navigator.webdriver && (circ ? !get('tourC', 0) : !get('tour', 0));
      if (auto) setTimeout(() => tour(circ, legLevel), 900);
    },
    setLevel(level) { legLevel = level === 'easy' ? 'easy' : 'phys'; if (legBox && !legBox.hidden) legendShow(true); },
    tour, legend: legendShow
  };
})();
