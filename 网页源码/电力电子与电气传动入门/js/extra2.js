/* 补充知识点（第三批）：变频器整机、驱动与保护、传感器与采样。依赖 extra.js 里的 X。 */

/* ===== 拆开一台变频器（第 4 章） ===== */
(function () {
  const BL = [
    { k: 'grid', t: $t('电网 3~ 400 V'), h: $t('三相 400 V、50 Hz 电网（线电压有效值）。整流后得到的直流母线电压约 1.35 × 400 ≈ 540 V。'), s: $t('水塔：供水（电网）。') },
    { k: 'line', t: $t('进线电抗器 / 滤波器'), h: $t('串在进线上的电感（和 EMC 滤波器）。把整流桥产生的窄脉冲电流抹宽一点，减小谐波（第 2 章），也抑制电网的浪涌。'), s: $t('进水管上的缓冲段，让水流不要一下一下地猛冲。') },
    { k: 'rect', t: $t('整流桥（6 个二极管）'), h: $t('不可控三相桥（第 2 章 B6）：把交流变成脉动直流，只能单向，所以<b>送不回电网</b>。'), s: $t('一组单向阀：水只能从水塔流向水箱，不能倒流。') },
    { k: 'pre', t: $t('预充电阻 + 旁路接触器'), h: $t('刚上电时母线电容是空的，像短路，电流极大。先经电阻限流慢慢充，充到接近 540 V（常见到约 80 % 以上）再合上接触器短路掉电阻。预充没完成就会报<b>欠压</b>或限制运行。'), s: $t('空水箱一下子灌水会冲坏管子，先用小水龙头慢慢灌，灌得差不多再全开。') },
    { k: 'cap', t: $t('母线电容（电解电容）'), h: $t('稳住直流母线电压，给逆变桥提供脉冲电流，也是制动时的缓冲。它存的能量不大：1 mF 从 540 V 升到 700 V 只多吸收约 99 J，所以大惯量负载制动要靠制动电阻或回馈。电解电容怕热、会老化，是变频器最常见的寿命件。'), s: $t('大水箱：让水压平稳。水箱不大，一次灌不进太多水。') },
    { k: 'brake', t: $t('制动斩波 + 制动电阻'), h: $t('电机制动时母线电压被抬高；超过设定值（400 V 级常见约 780 V）制动斩波管导通，把多余能量烧在电阻里，母线电压被拉回。没有它，减速太快就会报<b>过压</b>。'), s: $t('水箱上的泄水口：水太多时打开，把多余的水放掉。') },
    { k: 'inv', t: $t('逆变桥（6 个 IGBT）'), h: $t('两电平逆变器（第 4 章）：用 PWM 把母线直流变成幅值和频率都可调的三相交流。是整台变频器发热最多的地方，要看数据手册和散热。'), s: $t('三个三通阀快速切换，调出大小和节拍都可调的水流。') },
    { k: 'ctrl', t: $t('控制板（电流环、速度环、保护）'), h: $t('运行电流环和速度环（第 7 章），产生 PWM；同时采集母线电压、相电流（和编码器），发现过流、过压、欠压、过热就封锁脉冲。'), s: $t('大脑：看着水压和水流，随时决定该开哪个阀。') },
    { k: 'motor', t: $t('电机（+ 编码器）'), h: $t('电机把电能变成机械能；制动时反过来变成发电机，把动能送回母线。编码器把转速和位置告诉控制板。'), s: $t('水车：被水推着转，刹车时反过来推水回去。') }
  ];
  const J = $t('M 母线电容 1 mF 从 540 V 升到 700 V');
  X.block('ch4', {
    id: 'x-drive', title: '整机图：拆开一台变频器看看里面有什么',
    why3: ['变频器整机结构', ['前面几章分别讲了整流、母线、逆变、制动、控制，可它们在一台变频器里是怎么接在一起的？实习第一天拿到的就是一个盒子。', '前面学了一个个零件，现在要看看它们怎么拼成一台机器。'], ['把"交–直–交"画成一条能量路线：电网 → 整流桥 → 母线电容 → 逆变桥 → 电机，旁边是预充、制动和控制板。点每一块，知道它管什么、出问题时是什么现象。', '一条水路：水塔 → 单向阀 → 大水箱 → 三通阀 → 水车，旁边有小水龙头（预充）、泄水口（制动）和大脑（控制）。'], ['日常：变频空调、变频冰箱的控制板<br>', '工厂／现场：风机水泵、传送带、起重机上的变频器；故障代码 OC、OV、UV 就是这些块在报警']],
    how: ['切换"电动"和"制动"，看能量（金色小点）流动的方向。点下面任意一块，看它的作用。整流桥是二极管，所以制动时能量送不回电网，只能到母线电容和制动电阻。', '点“电动”和“制动”，看金色小点往哪走。再点下面的方块，看每一块管什么。'],
    ana: '电网是水塔，整流是单向阀，母线电容是水箱，逆变是三通阀，电机是水车。刹车时水车反过来把水推回水箱。水箱满了，就从泄水口放掉。',
    html: p => `<div class="chips" id="${p}m"></div><div class="plot" id="${p}f"></div><div class="plate"><div class="plate-g" id="${p}g">${BL.map(b => `<button type="button" data-k="${b.k}" aria-pressed="${b.k === 'cap'}">${b.t}</button>`).join('')}</div><div class="plate-x" id="${p}x"></div></div>`,
    init: p => {
      let mode = 'm', sel = 'cap', ph = 0;
      const g = document.getElementById(p + 'g'), box = document.getElementById(p + 'x');
      const show = k => { sel = k; const x = BL.find(b => b.k === k); box.innerHTML = $t`<p class="hard"><b>${x.t}</b>：${x.h}</p><p class="soft"><b>${x.t}</b>：${x.s}</p>`; g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); cv.redraw(); };
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); });
      U.chips(document.getElementById(p + 'm'), [{ k: 'm', label: '电动（加速、带负载）' }, { k: 'b', label: '制动（减速、下放重物）' }], k => { mode = k; cv.redraw(); }, 'm');
      const C = U.C, NODE = [['grid', $t('电网'), .1], ['rect', $t('整流', 'extra2'), .3], ['cap', $t('母线'), .5], ['inv', $t('逆变', 'extra2'), .7], ['motor', $t('电机'), .9]];
      const cv = U.canvas(document.getElementById(p + 'f'), w => w < 480 ? 210 : 190, o => {
        const ctx = o.ctx, w = o.w, y0 = 62, bw = Math.min(62, w * .17), bh = 40, px = f => w * f;
        ctx.save(); ctx.font = '700 13px ' + U.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        /* 框里的字放不下就分两行：在空格或译文给的断词处（\u00AD）断开 */
        const font = w < 480 ? 11 : 13, LH = font + 2, plain = t => t.replace(/\u00AD/g, '');
        const rect = (k, x, y, t, wd) => { const on = k === sel; ctx.font = `700 ${font}px ` + U.FONT; let lines = [plain(t)];
          if (ctx.measureText(lines[0]).width > (wd || bw) - 4) { const i = Math.max(t.indexOf('\u00AD'), t.indexOf(' ')); if (i > 0) lines = [t.slice(0, i) + (t[i] === ' ' ? '' : '-'), plain(t.slice(i + 1))]; else wd = Math.max(wd || bw, ctx.measureText(lines[0]).width + 8); } ctx.fillStyle = C.panel; ctx.strokeStyle = on ? C.gold : C.line; ctx.lineWidth = on ? 4 : 2; ctx.beginPath(); ctx.rect(x - (wd || bw) / 2, y - bh / 2, wd || bw, bh); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; lines.forEach((s, i) => ctx.fillText(s, x, y + (i - (lines.length - 1) / 2) * LH)); };
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(px(NODE[i][2]) + bw / 2, y0); ctx.lineTo(px(NODE[i + 1][2]) - bw / 2, y0); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(px(.5), y0 + bh / 2); ctx.lineTo(px(.5), y0 + 62); ctx.stroke();
        NODE.forEach(n => rect(n[0], px(n[2]), y0, n[1]));
        rect('brake', px(.5), y0 + 82, $t('制动电阻'), bw + 20);
        rect('pre', px(.39), y0 - 40, $t('预充'), 44); rect('line', px(.2), y0 - 40, $t('电抗器'), 54);
        rect('ctrl', px(.7), y0 + 82, $t('控制板'), bw + 6);
        ctx.setLineDash([4, 4]); ctx.strokeStyle = C.mut; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px(.7), y0 + bh / 2); ctx.lineTo(px(.7), y0 + 62); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px(.7) + bw / 2 + 4, y0 + 82); ctx.lineTo(px(.9), y0 + 82); ctx.lineTo(px(.9), y0 + bh / 2); ctx.stroke(); ctx.setLineDash([]);
        /* 能量小点 */
        const pts = mode === 'm' ? [[.1, y0], [.9, y0]] : null;
        ctx.fillStyle = C.gold;
        if (mode === 'm') { for (let i = 0; i < 9; i++) { const f = ((i / 9 + ph) % 1); ctx.beginPath(); ctx.arc(px(.1 + .8 * f), y0, 4.5, 0, 7); ctx.fill(); } }
        else { for (let i = 0; i < 5; i++) { const f = ((i / 5 + ph) % 1); ctx.beginPath(); ctx.arc(px(.9 - .4 * f), y0, 4.5, 0, 7); ctx.fill(); } for (let i = 0; i < 3; i++) { const f = ((i / 3 + ph) % 1); ctx.beginPath(); ctx.arc(px(.5), y0 + bh / 2 + 4 + f * 40, 4.5, 0, 7); ctx.fill(); } }
        ctx.fillStyle = C.mut; ctx.font = '600 12px ' + U.FONT; ctx.textAlign = 'left';
        ctx.fillText(mode === 'm' ? $t('能量：电网 → 电机') : $t('能量：电机 → 母线 → 制动电阻（送不回电网）'), 8, o.h - 8);
        ctx.restore();
      });
      show('cap');
      App.anim('ch4', dt => { if (App.reduced) return; ph = (ph + dt * 0.35) % 1; cv.redraw(); });
    },
    guess: { q: '电机下放重物时在发电。这些能量会经过整流桥送回电网吗？', opts: ['会，整流桥是双向的', '不会，二极管整流桥是单向的，能量只能进母线电容和制动电阻', '会，但要先经过预充电阻'], a: 1, why: '二极管只能单向导通，所以能量只能存在母线电容里；电容装不下就靠制动电阻烧掉，或者换成带回馈功能的"有源前端"。' },
    tr: [['切到"制动"，看金色点的方向', '点从电机出发，经逆变桥到母线，再向下进入制动电阻；没有任何点往左回到电网。'], ['点"母线电容"，读它的说明', '1 mF 从 540 V 升到 700 V 只多吸收 99 J；一台惯量 0.5 kg·m² 的传动系统以 1500 r/min 转动时有约 6.2 kJ 的动能，电容只能吸收其中约 1.6 %。']],
    ex: ['电容吸得下制动能量吗？', '一台传动系统折算后 J = 0.5 kg·m²，从 1500 r/min 刹到停止；母线电容 1 mF，母线电压允许从 540 V 升到 700 V。求动能、电容能吸收的能量，以及需要烧在电阻里的比例。', ['ω = 2π × 1500/60 = 157.1 rad/s；动能 W = ½ J ω² = ½ × 0.5 × 157.1² = 6168 J。', '电容吸收：ΔW = ½ C (U₂² − U₁²) = ½ × 10⁻³ × (700² − 540²) = 99 J，只占 1.6 %。', '其余 6168 − 99 ≈ 6070 J（约 98 %）必须由制动电阻烧掉，或由回馈单元送回电网。（忽略摩擦与电机损耗。）']]
  });
  X.mis('ch4', ['<b>误解：变频器能把电机刹车的能量送回电网。</b>普通变频器的输入是二极管整流桥，只能单向；要回馈电网，要用制动电阻（烧掉）或带有源前端的回馈型变频器。'], 'hard');
  X.ref('ch4', '<b>新增：变频器整机结构：</b>国内：王兆安《电力电子技术》交–直–交变频电路；陈伯时《电力拖动自动控制系统》变频调速系统的组成；德国：Schröder《Leistungselektronische Schaltungen》Spannungszwischenkreisumrichter；英美：Mohan《Electric Machines and Drives》PWM 变频驱动。');
})();

/* ===== 驱动与保护：门极电阻、米勒效应、短路保护（第 1 章） ===== */
(function () {
  const Ug = 400, Qgd = 15e-9, Vdr = 12, Vmil = 5, Ls = 50e-9, fs = 50e3;
  function calc(Rg, I) {
    const tsw = Qgd * Rg / (Vdr - Vmil), E = Ug * I * tsw;        /* E_on = E_off = ½UI(t_ri + t_fu)，t_ri = t_fu = t_sw */
    return { tsw, dvdt: Ug / tsw / 1e9, didt: I / tsw / 1e9, over: Ls * I / tsw, P: 2 * E * fs, dead: 2 * tsw };
  }
  window.GDRV = calc;
  X.block('ch1', {
    id: 'x-gate', only: 'hard', title: '驱动与保护：开得越快越好吗？',
    why3: ['门极驱动与保护', ['第 1 章已经说了：开关越慢，损耗越大。可那为什么不把开关速度拉到最快？实习里炸管子最常见的原因，恰恰就是开得太快、关得太快，或者短路时没来得及关。', '把阀门拧得越快，水锤越猛；拧得越慢，阀门越热。两边都有代价。'], ['驱动电路用一个门极电阻 R_g 决定开关快慢：R_g 小则开关快、损耗小，但 dv/dt 和电压尖峰大，还可能误导通；R_g 大则相反。保护电路在短路时数微秒内关断。两件事合在一起，叫"驱动与保护"。', '阀门拧快了省热但有水锤，拧慢了没水锤但阀门发热。要找平衡，还要有一个"紧急关阀"的保险。'], ['日常：电动工具、充电器里的驱动芯片<br>', '工厂／现场：变频器的驱动板（光耦、驱动芯片、去饱和检测），"IGBT 炸了"之后查驱动']],
    how: '示例管（Q_gd = 15 nC，驱动 12 V，母线 400 V，杂散电感 50 nH，开关频率 50 kHz）。拖动门极电阻和电流，看开关时间、dv/dt、电压尖峰和开关损耗怎么变。',
    ana: '拧阀门的快慢，由"拧把的摩擦"（R_g）决定。摩擦小，一拧就开，管子不热，但水锤很猛。摩擦大，开得慢，没有水锤，但阀门自己发热。',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}g"></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'rg', label: '门极电阻 R_g', min: 2, max: 100, step: 0.5, log: true, v: 10, fmt: v => v.toFixed(0) + ' Ω' },
        { k: 'i', label: $t('开关电流', 'extra2'), min: 2, max: 30, step: 0.5, v: 10, fmt: v => v.toFixed(1) + ' A' }], draw);
      const C = U.C;
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(220, Math.min(280, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 50, y: 12, w: o.w - 62, h: o.h - 40 };
        const F = U.frame(ctx, box, { xr: [2, 100], yr: [0, 1.05], xlog: true, xticks: [2, 5, 10, 20, 50, 100], yticks: [0, 0.5, 1], fx: v => String(v), xlabel: 'R_g / Ω', ylabel: '相对大小（各自归一）' });
        const a = [], b = []; const c0 = calc(2, st.i), c1 = calc(100, st.i);
        for (let r = 2; r <= 100; r *= 1.06) { const c = calc(r, st.i); a.push([r, c.P / c1.P]); b.push([r, c.over / c0.over]); }
        F.clip(); U.path(ctx, F, a, C.red, 2.6); U.path(ctx, F, b, C.blue, 2.6); U.vline(ctx, F, st.rg, C.gold, [4, 4], 2); F.unclip();
        U.text(ctx, $t('开关损耗', 'extra2'), F.X(60), F.Y(0.95), C.red, 'left', 12, 700); U.text(ctx, '电压尖峰', F.X(2.6), F.Y(0.94), C.blue, 'left', 12, 700);
      });
      function draw() {
        const c = calc(st.rg, st.i);
        U.stats(document.getElementById(p + 's'), [{ l: '开关时间 t_sw', v: (c.tsw * 1e9).toFixed(0) + ' ns' }, { l: 'dv/dt', v: c.dvdt.toFixed(1) + ' V/ns', cls: c.dvdt > 10 ? 'bad' : '' }, { l: '关断电压尖峰 L·di/dt', v: c.over.toFixed(0) + ' V', cls: c.over > 40 ? 'bad' : '' }, { l: '开关损耗（50 kHz）', v: c.P.toFixed(1) + ' W', cls: c.P > 40 ? 'bad' : '' }, { l: '死区至少', v: (c.dead * 1e9).toFixed(0) + ' ns' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: '把门极电阻从 10 Ω 加大到 47 Ω，开关损耗和电压尖峰会怎么变？', opts: ['损耗变大，尖峰变小', '损耗变小，尖峰变小', '两者都变大'], a: 0, why: 'R_g 大，开关变慢：电流和电压重叠的时间长，损耗大；但 di/dt 小，L·di/dt 的尖峰就小。这是一个取舍，没有两全的办法。' },
    tr: [['R_g = 10 Ω，电流 10 A，读开关时间、dv/dt、尖峰、损耗', 't_sw ≈ 21 ns，dv/dt ≈ 18.7 V/ns，尖峰约 23 V，开关损耗约 8.6 W。'], ['把 R_g 拖到 47 Ω', 't_sw ≈ 101 ns，dv/dt 约 4 V/ns，尖峰约 5 V，但损耗涨到约 40 W：约 4.7 倍。'], ['注意"死区至少"这一栏，再回头想想第 4 章的死区', '开关越慢，死区必须越长：R_g 从 10 Ω 加到 47 Ω，死区至少要从约 43 ns 加到约 200 ns。']],
    ex: ['米勒效应为什么会让管子误导通？', '下管关断，上管开通时，桥臂中点电压以 dv/dt = 20 V/ns 上升，通过下管的米勒电容 C_rss = 10 pF 向栅极注入电流；栅极经 R_g,off = 10 Ω 接到关断电压（0 V）。求栅极被抬高多少，并与高温下的阈值电压 2 V 比较。', ['注入电流：i = C_rss·dv/dt = 10 pF × 20 V/ns = 0.2 A。', '这个电流流过关断回路电阻：ΔU_GS = i·R = 0.2 A × 10 Ω = 2 V。', '2 V 已经等于高温下 V_GS(th) 的下限（2 V）：下管会被"拉起来"，和上管同时导通，桥臂直通。对策：关断时加负压、用更小的关断电阻、或在栅极和源极之间加米勒钳位。']]
  });
  const g = document.getElementById('x-gate');
  if (g) {
    const d = document.createElement('div'); d.className = 'ex hard';
    d.innerHTML = $t(`<h3>短路保护：去饱和检测（desat）</h3><p>IGBT 导通时，正常 U<sub>CE(sat)</sub> 只有 1.5–2 V；一旦短路，电流急剧上升，管子退出饱和区，U<sub>CE</sub> 迅速升到几十伏。驱动芯片检测 U<sub>CE</sub>：超过阈值（常见约 7 V），并且持续超过消隐时间（约 2–3 µs，避开开通瞬间的尖峰），就<b>软关断</b>，同时给控制板一个故障信号。IGBT 的短路耐受时间约 10 µs，驱动必须在它烧坏之前完成这一步。关断得太快，di/dt 过大，尖峰会把管子打穿，所以要"软"关断。</p>`);
    const ex = g.nextElementSibling; (ex && ex.classList.contains('ex') ? ex : g).after(d);
  }
  X.mis('ch1', ['<b>误解：开关速度越快越好。</b>快，损耗小，但 dv/dt、di/dt 大，电压尖峰、电磁干扰、米勒误导通和对电机绝缘的冲击都会变严重；要在损耗和这些之间找平衡。'], 'hard');
  X.ref('ch1', '<b>新增：门极驱动与保护：</b>国内：王兆安《电力电子技术》电力电子器件的驱动、保护与缓冲电路；德国：Probst《Leistungselektronik für Bachelors》Ansteuerung und Schutz；英美：Mohan《Power Electronics》gate and base drive circuits、snubber circuits。');
})();

/* ===== 传感器：编码器测速、电流采样（第 7 章） ===== */
(function () {
  const Ts = 1e-3, fc = 1e6;
  const dnM = ppr => 60 / (4 * ppr * Ts);                 /* M 法分辨率（四倍频），r/min */
  const errM = (ppr, n) => Math.min(1, dnM(ppr) / n);
  const errT = (ppr, n) => Math.min(1, n * 4 * ppr / (60 * fc));
  const cross = ppr => Math.sqrt(3600 * fc / (16 * ppr * ppr * Ts));
  window.ENC = { dnM, errM, errT, cross };
  const SEN = [
    { k: 'shunt', t: $t('分流电阻'), h: $t('串在电路里的毫欧级电阻，测它两端电压就得到电流。便宜、快、线性好，但不隔离、有损耗。常放在下桥臂。'), s: $t('水管上的小窄口：测窄口两边的压差，就知道流量。') },
    { k: 'hall', t: $t('霍尔电流传感器'), h: $t('测导线周围的磁场得到电流。有电气隔离，损耗小，价格较高，大电流（几十到几百安）常用。'), s: $t('不碰水管，只在外面测水流产生的"推力"。') },
    { k: 'enc', t: $t('增量编码器'), h: $t('每转发出固定数量的脉冲（PPR，如 1024），两路 A、B 相差 90°，可判断方向并四倍频计数；还有一个每转一个的 Z 脉冲。位置靠累计脉冲，断电后会丢失零位。'), s: $t('转盘上的刻度线：每转过一格"嘀"一声，数声音就知道转了多少、转多快。') },
    { k: 'abs', t: $t('绝对值编码器'), h: $t('每个位置有唯一编码，上电就知道转子角度（单圈）或圈数（多圈），不需要回零。常用在伺服和机器人关节。'), s: $t('带数字的刻度盘：随时都知道指针在哪。') },
    { k: 'res', t: $t('旋转变压器（旋变）'), h: $t('像一个能输出两路正余弦的小电机，没有电子元件，耐高温、耐振动。电动汽车的驱动电机常用它测位置。'), s: $t('全金属的、很皮实的角度计，不怕热、不怕震。') },
    { k: 'hs', t: $t('霍尔位置传感器'), h: $t('3 个相差 120° 的霍尔，只知道转子在 6 个 60° 区间的哪一个，精度低但便宜，BLDC 六步换相用它（第 10 章）。'), s: $t('三个哨兵，只报"在第几段"。') },
    { k: 'sl', t: $t('无传感器（观测器）'), h: $t('不装编码器，由电压和电流估算反电势或磁链，反推转子位置和转速。省成本，但<b>零速、极低速</b>时信息太少，估计不准，常需要注入高频信号。'), s: $t('不看转盘，凭听水车的"声音"判断转速；水车停着时就听不出来了。') }
  ];
  X.block('ch7', {
    id: 'x-enc', only: 'hard', title: '传感器：控制环的"眼睛"，以及编码器怎么测速',
    why3: ['传感器与编码器', ['前面的电流环、速度环都默认"电流和转速是已知的"。可控制器是一块芯片，它只能靠传感器"看"，而传感器有精度、有延迟。', '控制再聪明，也得先看得见：测错了，调节就跟着错。'], ['电流用分流电阻或霍尔测，转速和位置用编码器、旋变或霍尔测；还有不装传感器、靠估算的方式。下面特别讲编码器怎么测速：数脉冲（M 法）和量脉冲间隔（T 法），各自在什么转速下准。', '点一下每种传感器，知道它"看"什么、有什么缺点；再看数脉冲的两种办法，在慢和快的时候谁更准。'], ['日常：电梯、洗衣机、电动车上的霍尔和编码器<br>', '工厂／现场：伺服电机尾部的编码器、变频器的电流采样；"编码器故障""速度反馈丢失"是最常见的报警之一']],
    how: '点上面的传感器卡片，读说明。下面拖转速和编码器线数：M 法（数 1 ms 里的脉冲）高速准、低速差；T 法（量脉冲间隔，时钟 1 MHz）低速准、高速差。',
    ana: '测速像数转盘上的刻度线。转得快，一秒钟数到很多"嘀"，容易算。转得很慢，只数到一两下，算不准，就改为量两声"嘀"隔了多久。',
    html: p => $t`<div class="plate"><div class="plate-h"><b>传感器一览</b><span>点一点</span></div><div class="plate-g" id="${p}g">${SEN.map(s => `<button type="button" data-k="${s.k}" aria-pressed="${s.k === 'enc'}">${s.t}</button>`).join('')}</div><div class="plate-x" id="${p}x"></div></div><div class="chips" id="${p}m"></div><div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}p"></div>`,
    init: p => {
      const g = document.getElementById(p + 'g'), box = document.getElementById(p + 'x');
      const show = k => { const x = SEN.find(s => s.k === k); box.innerHTML = $t`<p class="hard"><b>${x.t}</b>：${x.h}</p><p class="soft"><b>${x.t}</b>：${x.s}</p>`; g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); }); show('enc');
      let ppr = 1024;
      U.chips(document.getElementById(p + 'm'), [{ k: '256', label: '256 线' }, { k: '1024', label: '1024 线' }, { k: '4096', label: '4096 线' }], k => { ppr = +k; draw(); }, '1024');
      const st = U.controls(document.getElementById(p + 'c'), p, [{ k: 'n', label: '转速', min: 1, max: 3000, step: 1, log: true, v: 10, fmt: v => v.toFixed(0) + ' r/min' }], draw);
      const C = U.C;
      const cv = U.canvas(document.getElementById(p + 'p'), w => Math.max(220, Math.min(280, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 50, y: 12, w: o.w - 62, h: o.h - 40 };
        const F = U.frame(ctx, box, { xr: [1, 3000], yr: [0.0001, 1], xlog: true, ylog: true, xticks: [1, 10, 100, 1000], yticks: [0.0001, 0.001, 0.01, 0.1, 1], fx: v => String(v), fy: v => (v * 100) + '%', xlabel: 'n / (r/min)', ylabel: '测速相对误差（±1 个计数）' });
        const a = [], b = []; for (let n = 1; n <= 3000; n *= 1.05) { a.push([n, Math.max(1e-4, errM(ppr, n))]); b.push([n, Math.max(1e-4, errT(ppr, n))]); }
        F.clip(); U.path(ctx, F, a, C.red, 2.6); U.path(ctx, F, b, C.blue, 2.6); U.vline(ctx, F, st.n, C.gold, [4, 4], 2); F.unclip();
        U.text(ctx, 'M 法（数脉冲）', F.X(1.3), F.Y(0.4), C.red, 'left', 12, 700); U.text(ctx, 'T 法（量间隔）', F.X(3000) - 4, F.Y(0.00025), C.blue, 'right', 12, 700);
      });
      function draw() {
        const m = errM(ppr, st.n), t = errT(ppr, st.n), cnt = st.n / 60 * 4 * ppr * Ts;
        U.stats(document.getElementById(p + 's'), [{ l: 'M 法分辨率', v: dnM(ppr).toFixed(1) + ' r/min' }, { l: '此转速 1 ms 内的脉冲数', v: cnt.toFixed(1), cls: cnt < 5 ? 'bad' : '' }, { l: 'M 法误差', v: (m * 100).toFixed(m < 0.01 ? 2 : 0) + ' %', cls: m > 0.05 ? 'bad' : '' }, { l: 'T 法误差', v: (t * 100).toFixed(t < 0.01 ? 2 : 0) + ' %', cls: t > 0.05 ? 'bad' : '' }, { l: '两种方法交叉的转速', v: cross(ppr).toFixed(0) + ' r/min' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: '一台电机转得很慢（10 r/min），编码器 1024 线、四倍频，速度环每 1 ms 数一次脉冲算速度（M 法）。1 ms 里大约能数到几个脉冲？', opts: ['几十个', '大约 0.7 个（常常是 0 或 1）', '一千多个'], a: 1, why: '10 r/min = 1/6 转/秒，每转 4096 个计数，每秒 683 个，1 ms 只有 0.68 个。所以速度会在 0 和 14.6 r/min 之间跳，这就是低速时速度环抖动的原因。' },
    tr: [['选"1024 线"，转速拖到 10 r/min', 'M 法误差 100 %（只数到 0.7 个脉冲），T 法误差只有约 0.07 %：低速要用 T 法（量间隔）。'], ['转速拖到 1500 r/min', 'M 法误差约 1 %，T 法约 10 %：高速要用 M 法（数脉冲）。两条线在约 463 r/min 交叉：这就是 M/T 法的思路——低速量间隔，高速数脉冲。'], ['把线数换成 4096，转速仍是 10 r/min', 'M 法分辨率从 14.6 r/min 提高到 3.7 r/min，1 ms 脉冲数 2.7，误差降到约 37 %，但依然不够好：线数增大只能缓解，不能根除低速问题。']],
    ex: ['编码器选多少线合适？', '速度环采样周期 1 ms，要求在 100 r/min 时测速分辨率误差不超过 5 %（M 法，四倍频）。至少需要多少线的编码器？', ['M 法分辨率 Δn = 60/(4·PPR·T_s)；要求 Δn/n ≤ 5 %，即 Δn ≤ 5 r/min。', 'PPR ≥ 60/(4 × 0.001 × 5) = 3000 线。', '常见的 4096 线可满足；而如果只有 1024 线，在 100 r/min 的误差约 14.6 %，就要用 T 法或更长的采样周期。']]
  });
  X.block('ch7', {
    id: 'x-samp', only: 'hard', title: '电流采样：在哪一刻采，才是平均值？',
    why3: ['电流采样时刻', ['PWM 让相电流上下抖动（纹波），电流环却需要"平均电流"。随便在哪一刻采一下，得到的是抖动的瞬时值，会带来误差，甚至把电流环搞乱。', '用抖动的水流做控制：随便瞄一眼，可能刚好看到最大或最小，判断就错了。'], ['在 PWM 周期的特定时刻采样：对称（中心对齐）的 PWM，电流的平均值正好出现在周期的开头和中点。采样时刻和 PWM 同步，就能直接采到平均值。', '要看平均水流，就选"水流刚好等于平均值"的那一刻看，那一刻在每个周期里的位置是固定的。'], ['日常：电动车控制器的电流采样<br>', '工厂／现场：变频器和伺服驱动器里的 ADC 触发时刻设置；电流采样偏置、噪声是常见的故障来源']],
    how: '画的是一个 PWM 周期里的相电流（平均值 10 A，纹波峰峰 4 A，对称 PWM）。拖采样时刻和占空比，看采到的值离平均值差多少。',
    ana: '水流一阵强一阵弱，但每个周期里总有一刻正好等于平均水流。在这一刻看流量表，读数就准。',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}g"></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'd', label: '占空比 D', min: 0.2, max: 0.8, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) },
        { k: 't', label: '采样时刻（占一个 PWM 周期）', min: 0, max: 1, step: 0.01, v: 0.25, fmt: v => v.toFixed(2) + ' T' }], draw);
      const I = 10, dI = 4;
      /* 对称 PWM：导通区间 [a, b] 电流从 I − dI/2 升到 I + dI/2；其余时间下降。 */
      const ic = (t, d) => { t = ((t % 1) + 1) % 1; const a = (1 - d) / 2, b = (1 + d) / 2; if (t >= a && t <= b) return I - dI / 2 + dI * (t - a) / d; const x = t > b ? t - b : t + (1 - b); return I + dI / 2 - dI * x / (1 - d); };
      window.ISAMP = ic;
      const C = U.C;
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(200, Math.min(260, w * 0.4)), o => {
        const ctx = o.ctx, box = { x: 50, y: 12, w: o.w - 62, h: o.h - 40 };
        const F = U.frame(ctx, box, { xr: [0, 1], yr: [6, 14], xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [8, 10, 12], fx: v => v + ' T', xlabel: 't', ylabel: 'i / A' });
        const pts = []; for (let t = 0; t <= 1; t += 0.005) pts.push([t, ic(t, st.d)]);
        F.clip(); U.hline(ctx, F, I, C.mut, [6, 4]); U.path(ctx, F, pts, C.red, 2.6); F.unclip();
        U.vline(ctx, F, st.t, C.gold, [4, 4], 2); U.dot(ctx, F, st.t, ic(st.t, st.d), C.gold, 6);
      });
      function draw() {
        const v = ic(st.t, st.d), e = (v - I) / I * 100;
        U.stats(document.getElementById(p + 's'), [{ l: '采到的电流', v: v.toFixed(1) + ' A' }, { l: '真实平均值', v: '10.0 A' }, { l: '误差', v: (e > 0 ? '+' : '') + e.toFixed(0) + ' %', cls: Math.abs(e) > 5 ? 'bad' : '' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: '对称（中心对齐）PWM，占空比 0.5，在哪一刻采到的电流正好等于平均值？', opts: ['导通的中点和关断的中点（周期开头和中点）', '开关切换的瞬间', '任何时刻都一样'], a: 0, why: '电流在导通期间线性上升，关断期间线性下降，平均值恰好出现在导通区间的中点和关断区间的中点；D = 0.5 时就是周期的 0 和 0.5 T。开关切换瞬间正好是最大值或最小值，误差最大。' },
    tr: [['D = 0.5，采样时刻拖到 0.25 T', '正好是开关切换的瞬间（电流最低点），采到 8.0 A，误差 −20 %。'], ['采样时刻拖到 0.5 T', '采到 10.0 A，误差 0 %：这就是"在 PWM 中点采样"。'], ['把占空比改成 0.3，采样时刻仍取 0.5 T', '依然是 10.0 A：导通区间的中点总在 0.5 T（对称 PWM），所以和占空比无关。']],
    ex: ['采样错位多少会出多大误差？', '电流平均 10 A，纹波峰峰 4 A，D = 0.5，对称 PWM。采样时刻偏离正确位置（0.5 T）0.05 T 时，大约误差多少？', ['导通区间 0.25 T–0.75 T，电流斜率 = 4 A / 0.5 T = 8 A/T。', '偏离 0.05 T，电流偏离平均值 8 × 0.05 = 0.4 A。', '误差 0.4/10 = 4 %；采样 ADC 一旦延迟 5 % 的周期（20 kHz 时 2.5 µs），电流环就会看到 4 % 的错误信号。']]
  });
  X.mis('ch7', ['<b>误解：编码器线数越多，低速测速就一定准。</b>线数只能缓解；1 ms 内数不到几个脉冲时，M 法本来就不行，要用 T 法或 M/T 法。', '<b>误解：电流随便什么时候采都是同一个值。</b>PWM 下的相电流在抖动，要在 PWM 中点附近采平均值，采样时刻和 PWM 同步。']);
  X.ref('ch7', '<b>新增：传感器、编码器与采样：</b>国内：陈伯时《电力拖动自动控制系统》转速检测（M 法、T 法、M/T 法）与电流检测；德国：Schröder《Regelung von Antriebssystemen》Messwerterfassung、Abtastung；英美：Krishnan《Electric Motor Drives》速度与位置传感器。');
})();
