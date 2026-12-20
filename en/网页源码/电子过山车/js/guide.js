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
    6: [[['共射放大电路', 4], ['分压偏置', 5]], ['共射、共集、共基，"共"的是哪个极？', '输入电阻、输出电阻为什么重要？', '什么时候该用射极跟随器？']],
    7: [[['单管放大电路', 4], ['温度对 Q 点的影响', 5]], ['直接耦合为什么会"零点漂移"？', '差分放大怎样把漂移抵消掉？', '差模、共模、共模抑制比是什么？']],
    8: [[['差分放大', 7], ['射极跟随器', 6]], ['电流源、电流镜是怎么工作的？', '运放里面由哪几级组成？', '运放的开环放大倍数那么大，为什么几乎不单独用？']],
    9: [[['耦合电容、旁路电容', 5], ['电容：频率越高越容易通过', 0]], ['频率太低、太高，放大倍数为什么都会掉？', 'f_L、f_H、通频带是什么？', '密勒效应为什么让高频变差？']],
    10: [[['集成运放和电压跟随器', 8], ['频率响应（后半段用到）', 9]], ['负反馈怎样让放大倍数只由电阻决定？', '负反馈换来了哪些好处，又付出了什么？', '反馈接反了、或者延迟太大，会出什么事？']],
    11: [[['负反馈、虚短', 10]], ['反相、同相比例电路怎么算？', '怎样用运放做加法、减法？', '积分、微分电路会把波形变成什么样？']],
    12: [[['频率响应', 9], ['运放电路', 11]], ['RC 滤波为什么一接负载就变样？', '加一个运放（有源）解决了什么？', '低通、高通、二阶滤波有什么区别？']],
    13: [[['正反馈与负反馈', 10], ['积分电路', 11]], ['比较器和滞回比较器有什么区别？', '方波、三角波是怎么自己"生"出来的？', '正弦波振荡要满足什么条件？']],
    14: [[['射极跟随器', 6], ['二极管', 1]], ['甲类功放为什么效率这么低？', '乙类推挽怎样省电？交越失真从哪来？', '甲乙类怎样消除交越失真？']],
    15: [[['二极管单向导电', 1], ['稳压管、负反馈', 10]], ['交流怎样一步步变成平稳的直流？', '整流、滤波、稳压各做了什么？', '负载、电网变化时，输出怎样稳住？']],
    16: [[['MOS 管（栅极、U_th、恒流区）', 3], ['放大电路、Q 点、旁路电容', 5]], ['栅极不取电流，为什么 MOS 管还是要偏置？', '分压偏置怎样算 Q 点？为什么要舍掉一个根？', '跨导 g_m 怎样决定放大倍数？输入电阻为什么大？']],
    17: [[['集成运放、同相放大器', 8], ['负反馈、相位裕度', 10]], ['电源线上为什么会有毛刺？去耦电容为什么要贴着电源脚？', '输入保护、输出隔离电阻各解决什么问题？', '单电源供电时，偏置和“轨到轨”各管什么？']],
    18: [[['放大电路、Q 点、旁路电容', 5], ['频率响应、带宽', 9]], ['万用表、示波器探头接上去，为什么会改变被测电路？', '探头补偿、接地夹、带宽各影响波形的哪一部分？', '放大板出了故障，为什么要按“先电源、再静态、再信号”的顺序查？']],
    19: [[['运放、仪表放大器', 11], ['有源滤波、RC 低通', 12]], ['传感器的毫伏信号为什么要放大到“刚好占满”ADC 的量程？', '一阶低通为什么挡不住 50 Hz 干扰？采样为什么会把 900 Hz 变成 100 Hz？', '位数越高就越准吗？基准电压漂一点，码值偏多少？']]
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
