/* 第 7 章：二阶 RLC 电路。习题在 d7.js。 */
(window.SOFTSTAT = window.SOFTSTAT || {}).ch7 = {
  '电容最高电压': '水位最高冲到', '阻尼比 ζ': '刹车够不够狠', '衰减系数 α': '晃动消得多快', '固有角频率 ω_0': '不刹车时晃多快', '振荡角频率 ω_d': '实际晃多快', '两个特征根': '决定形状的两个数', '属于哪一种': '是哪种走法', '电场能量': '水箱里存的能量', '磁场能量': '水流里存的能量', '已消耗': '被细管磨掉的', '当前时刻': '现在走到哪', '初始电压变化率': '水位起步多快', '初始电流变化率': '水流起步多快', '电感初始电压': '一开始顶在长水管上的落差', '过冲量': '冲过头多少', '峰值时间': '第几时刻冲到顶', '进入 ±2 % 用时': '多久算稳住', '所需电阻': '该装多大的刹车'
};
Gloss.add([
  [['阻尼'], '消耗振荡能量、让晃动变小的作用。电路里主要来自电阻。', 'Dämpfung', 'damping', 7],
  [['欠阻尼'], '电阻小，响应一边振荡一边衰减。', 'Schwingfall', 'underdamped', 7],
  [['过阻尼'], '电阻大，响应不振荡，慢慢爬向终值。', 'Kriechfall', 'overdamped', 7],
  [['临界阻尼'], '刚好不振荡的分界情况。', 'aperiodischer Grenzfall', 'critically damped', 7],
  [['特征根'], '特征方程的解，决定响应是指数还是振荡。', 'Eigenwerte', 'characteristic roots', 7],
  [['固有角频率', '无阻尼自然频率'], '没有电阻时电路自己振荡的角频率 1/√(LC)。', 'Kennkreisfrequenz', 'undamped natural frequency', 7],
  [['过冲', '超调'], '响应超过终值的那部分。', 'Überschwingen', 'overshoot', 7]
]);
(function () {
  const { n, R, V } = DL;
  /* 串联 RLC 阶跃响应：初值 u0、i0，电源 U。返回 u(t)、i(t) 和几个特征量 */
  const rlc = (U0, r, L, C, u0, i0) => {
    const a = r / (2 * L), w0 = 1 / Math.sqrt(L * C), z = a / w0, x0 = (u0 || 0) - U0, v0 = (i0 || 0) / C;
    let x, dx, wd = 0, s1, s2;
    if (z < 0.999999) {
      wd = Math.sqrt(w0 * w0 - a * a); const B = (v0 + a * x0) / wd;
      x = t => Math.exp(-a * t) * (x0 * Math.cos(wd * t) + B * Math.sin(wd * t));
      dx = t => Math.exp(-a * t) * ((B * wd - a * x0) * Math.cos(wd * t) - (x0 * wd + a * B) * Math.sin(wd * t));
    } else if (z <= 1.000001) {
      const B = v0 + a * x0; s1 = s2 = -a;
      x = t => (x0 + B * t) * Math.exp(-a * t); dx = t => (B - a * (x0 + B * t)) * Math.exp(-a * t);
    } else {
      const b = Math.sqrt(a * a - w0 * w0); s1 = -a + b; s2 = -a - b; const A = (v0 - s2 * x0) / (s1 - s2), B = x0 - A;
      x = t => A * Math.exp(s1 * t) + B * Math.exp(s2 * t); dx = t => A * s1 * Math.exp(s1 * t) + B * s2 * Math.exp(s2 * t);
    }
    return { a, w0, z, wd, s1, s2, u: t => U0 + x(t), i: t => C * dx(t) };
  };
  const kind = z => z < 0.999 ? '欠阻尼' : z <= 1.001 ? '临界阻尼' : '过阻尼';
  const roots = q => q.wd ? $t`−${Math.round(q.a)} ± j${Math.round(q.wd)}` : Math.abs(q.s1 - q.s2) < 1 ? $t`−${Math.round(q.a)}（重根）` : $t`−${Math.round(-q.s1)} 和 −${Math.round(-q.s2)}`;

  M3D.story('c7', {
    title: '电容和电感在一起：能量会来回倒',
    softHud: true, wide: 1.15,
    cam: { target: [0, 1.1, 0], r: 14.5, th: 0.25, ph: 0.55 },
    steps: [
      { t: '合闸，电压冲过了头', q: '6 V 电源经线圈给电容充电，电容最高能到多少？',
        g: { q: '电阻很小时，电容电压的最大值接近？', o: ['12 V，是电源的两倍', '6 V', '3 V'], a: 0, why: '电容到达 6 V 时电感里还有电流，电流不能突然停，会继续往电容里灌。' },
        hard: '<p>电源 6 V，L = 1 mH，C = 10 µF，R = 2 Ω（慢动作）。右端高度是 u_C，它冲过 6 V，到约 10.4 V，再来回摆几次才停下。</p>',
        soft: '<p>水从长水管冲进水箱。水位到了 6 V，管里的水还在往前冲。</p><p>水一冲起来就刹不住，水位一直冲到约 10.4 V，再倒流回来。</p>',
        k: '含电感和电容时，响应可以超过电源电压。', ks: '冲劲带着水位越过终点。', hl: 'u_C',
        yt: '二阶电路', y: { w: '两个储能元件会互相倒能量，一阶的公式不够用。', d: '解释并预测过冲和振荡。', u: '日常：插上充电线瞬间设备端可能出现尖峰。工厂：开关电源的走线电感和电容会振铃。' } },
      { t: '两个仓库：电场和磁场', q: '电阻为 0 时，能量去哪了？',
        g: { q: '电容电压正好等于 6 V 的瞬间，电流是最大还是最小？', o: ['最大', '最小，为零', '一半'], a: 0, why: '此时电感两端电压为 0，di/dt = 0，电流到达极值。' },
        hard: '<p>R = 0 时能量在电源、电容、电感之间来回。偏离 6 V 的那部分 ½C(u_C − 6)² + ½Li² 守恒，u_C 在 0 和 12 V 之间永远振荡，角频率 ω_0 = 1/√(LC) = 10000 rad/s。</p>',
        soft: '<p>没有细管摩擦时，能量在水箱和长水管之间一直倒来倒去。</p><p>水位绕着 6 V 上下晃，从 0 到 12 V，一点不减弱。</p>',
        gs: { q: '水位正好升到 6 V 那一瞬间，水流多大？', o: ['最大', '最小，为零', '一半'], why: '到 6 V 时长水管两头没有落差，水流不再加快，这时正好最快。' },
        k: 'ω_0 = 1/√(LC)。', ks: '两个仓库倒来倒去。', hl: 'W',
        yt: '无阻尼振荡', y: { w: '能量守恒要求振荡不能自己停。', d: '给出振荡快慢的基准。', u: '日常：收音机靠 LC 回路选台。工厂：感应加热炉就是一个大 LC 回路。' } },
      { t: '电阻让晃动变小', q: '加电阻会怎样？',
        hard: '<p>拖 R。能量每来回一次就在电阻上损失一部分，振幅按 e^{−αt} 缩小，α = R/(2L)。</p>',
        soft: '<p>管子里有摩擦，每荡一次都矮一点，最后停在 6 V。</p><p>拖 R：摩擦越大，晃的次数越少。</p>',
        ctl: [{ k: 'r', label: '电阻 R', min: 1, max: 16, step: 1, v: 4, fmt: v => v + ' Ω' }],
        k: 'α = R/(2L)，越大停得越快。', ks: '摩擦越大，晃得越少。', hl: 'α',
        yt: '衰减系数', y: { w: '振荡太久会干扰后面的电路。', d: '用一个量描述衰减快慢。', u: '日常：门上的缓冲器让门不来回撞。工厂：吸收电路里串电阻来压振铃。' } },
      { t: '临界阻尼：不过头的最快方式', q: '电阻取多大，既不冲过头又到得快？',
        hard: '<p>R = 2√(L/C) = 20 Ω 时 α = ω_0，特征根为重根，响应不振荡且最快接近终值。</p>',
        soft: '<p>摩擦刚刚好（这里是 20 Ω）：水位一路涨到 6 V，不越线。</p><p>再轻一点就会冲过头。拖 R 看。</p>',
        ctl: [{ k: 'r', label: '电阻 R', min: 8, max: 32, step: 2, v: 20, fmt: v => v + ' Ω' }],
        k: '临界电阻 R = 2√(L/C)。', ks: '刚好不晃。', hl: '临界',
        yt: '临界阻尼', y: { w: '测量和控制里常要又快又不超调。', d: '给出分界电阻。', u: '日常：指针式仪表的指针很快停住而不来回摆。工厂：伺服系统按接近临界阻尼整定。' } },
      { t: '过阻尼：慢吞吞', q: '电阻再加大，会更快吗？',
        hard: '<p>R > 20 Ω 时两个实根，响应是两条指数之和。慢的那个根决定总时间，电阻越大越慢。</p>',
        soft: '<p>管子太细，水一点点渗进去，半天到不了终点。</p><p>所以电阻不是越大越好。拖 R 看曲线怎么变慢。</p>',
        ctl: [{ k: 'r', label: '电阻 R', min: 22, max: 80, step: 2, v: 50, fmt: v => v + ' Ω' }],
        k: '过阻尼不振荡，但比临界慢。', ks: '刹车太狠，走得慢。', hl: '过阻尼',
        mis: '"电阻越大，稳定得越快。" 超过临界值以后，电阻越大反而越慢。',
        yt: '过阻尼', y: { w: '要知道阻尼过头的代价。', d: '判断响应由哪个慢根主导。', u: '日常：阻尼太强的推杆关得特别慢。工厂：栅极电阻过大会让开关变慢、损耗增加。' } }
    ],
    build(W, P) {
      const B = M3D.board(W, {
        hs: 0.22, hMax: 3.2, Vref: 12, box: [-5, 5, -2.8, 2.8],
        nodes: {
          s: [[-4, 0, -4, -2], [-4, -2, -3, -2]], m: [[-1.8, -2, -1.4, -2]], p: [[0.2, -2, 0.8, -2]], c: [[2.2, -2, 3.2, -2], [3.2, -2, 3.2, -1.2]],
          o: [[-4, 0, -4, 2], [-4, 2, 3.2, 2], [3.2, 2, 3.2, 1.2]]
        },
        parts: [
          { id: 'U', type: 'V', a: 'o', b: 's', pa: [-4, 0], pb: [-4, 0], lbl: { h: 'U = 6 V', s: '水源' } },
          { id: 'K', type: 'S', a: 's', b: 'm', pa: [-3, -2], pb: [-1.8, -2], lbl: { h: '开关', s: '阀门' } },
          { id: 'L', type: 'L', a: 'm', b: 'p', pa: [-1.4, -2], pb: [0.2, -2], lbl: { h: 'L = 1 mH', s: '长水管' } },
          { id: 'R', type: 'R', a: 'p', b: 'c', pa: [0.8, -2], pb: [2.2, -2], lbl: { h: 'R', s: '细管' } },
          { id: 'C', type: 'C', a: 'c', b: 'o', pa: [3.2, -1.2], pb: [3.2, 1.2], lbl: { h: 'C = 10 µF', s: '水箱' } }
        ],
        flows: [{ id: 'i', pts: [[-4, 2, 'o'], [-4, 0, 'o'], [-4, 0, 's'], [-4, -2, 's'], [-3, -2, 's'], [-1.8, -2, 'm'], [-1.4, -2, 'm'], [0.2, -2, 'p'], [0.8, -2, 'p'], [2.2, -2, 'c'], [3.2, -2, 'c'], [3.2, -1.2, 'c'], [3.2, 1.2, 'o'], [3.2, 2, 'o'], [-4, 2, 'o']] }],
        nodeLabels: [{ n: 'c', at: [3.6, -2.7], h: 'u_C =', s: '水箱水位', fmt: v => +v.toFixed(1) + ' V' }, { n: 'o', at: [-2, 2.7], h: '0 V 参考', s: '地面', fmt: () => '' }]
      });
      /* 第 3–5 步：u_C(t) 波形板；横线是 6 V 目标，虚线固定是临界阻尼 20 Ω */
      const bd = W.board2({ at: [-3, 3.2, -3.8], w: 6, h: 2.6, xr: [0, 2.56], yr: [0, 12], lines: [{ col: 0x9db0c8, r: 0.025, dash: 4 }, { col: 0xff5a4a, r: 0.045 }] });
      const curve = r => { const q = rlc(6, r, 1e-3, 1e-5); return Array.from({ length: 241 }, (_, j) => { const ms = j / 240 * 2.56; return [ms, q.u(ms / 1000)]; }); };
      let step = 0, tt = 0, sig = '';
      return {
        step(i) {
          step = i; tt = 0; sig = ''; B.labels(); B.show(['s', 'm', 'p', 'c', 'o', 'U', 'K', 'L', 'R', 'C', 'i']); bd.show(i >= 2);
          if (i >= 2) { W.label('bd', { h: 'u_C 随时间（0–2.56 ms）', s: '水位随时间' }, bd.at(1.28, 13.4)); W.label('bd6', '6 V 目标', bd.at(2.84, 6), 'volt'); W.label('bdref', '虚线：临界阻尼 20 Ω', bd.at(1.9, 2.2)); }
        },
        update(dt) {
          tt += dt;
          const r = step === 0 ? 2 : step === 1 ? 0 : P.r != null ? P.r : step === 2 ? 4 : step === 3 ? 20 : 50;
          const key = [step, r].join(); if (key !== sig) { sig = key; tt = 0; W.label('p_R', { h: $t`R = ${r} Ω`, s: $t`细管 ${r} Ω` }); }
          const L = 1e-3, C = 1e-5, q = rlc(6, r, L, C), loop = step === 1 ? 1e9 : step === 0 ? 10 : 8, t = (tt % loop) * 3.2e-4;
          const u = q.u(t), i = q.i(t), dp = 0.22 * (u - 6);
          if (step >= 2) { if (bd.key !== key) { bd.key = key; bd.draw(0, curve(20)); bd.draw(1, curve(r)); } bd.level(6); bd.dot(0, t <= 2.56e-3 ? t * 1000 : 2.56, t <= 2.56e-3 ? u : q.u(2.56e-3), 0xffffff); }
          B.set({ s: 6, m: 6, p: u + r * i, c: u, o: 0 }, { i: i / 0.6 }, { K: { on: true } });
          const A = x => U.f(x, 2, 'A'), wc = 0.5 * C * u * u * 1000, wl = 0.5 * L * i * i * 1000;
          W.hud(M3D.rows(step === 1 ? [['u_C', U.f(u, 2, 'V'), u / 12], ['i', A(i), Math.abs(i) / 0.6], [W.mode === 'soft' ? '水箱里存的能量' : 'W_C', U.f(wc, 3, 'mJ'), wc / 0.72], [W.mode === 'soft' ? '水流里存的能量' : 'W_L', U.f(wl, 3, 'mJ'), wl / 0.72]]
            : [['u_C', U.f(u, 2, 'V'), u / 12], ['i', A(i), Math.abs(i) / 0.6], [W.mode === 'soft' ? '晃动消得多快' : 'α = R/2L', String(Math.round(q.a))], [step >= 3 ? '阻尼情况' : W.mode === 'soft' ? '刹车够不够狠' : 'ζ = α/ω_0', step >= 3 ? kind(q.z) : q.z.toFixed(2)]]));
        },
        skin: m => B.skin(m)
      };
    }
  });

  /* 串联 RLC 电路图 */
  const sSpec = (U0, r, L, C, more) => Object.assign({ w: 25, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [4, 2]], [[7, 2], [8, 2]], [[13, 2], [14, 2]], [[19, 2], [21, 2]], [[3, 11], [21, 11]]],
    parts: [V('U', [3, 2, 3, 11], 'U', U0), { id: 'S1', k: 'S', at: [4, 2, 7, 2], l: 'S', on: true }, R('R', [8, 2, 13, 2], 'R', r), { id: 'L', k: 'L', at: [14, 2, 19, 2], l: 'L', txt: DL.eng(L, 'H'), v: L }, { id: 'C', k: 'C', at: [21, 2, 21, 11], l: 'C', txt: DL.eng(C, 'F'), v: C, side: -1 }] }, more || {});
  const exFig = el => { const S = DL.sch(el, sSpec(10, 12, 1e-3, 1e-5), false); return { tick: S.tick }; };

  Course.chapter({
    id: 'ch7', n: 7, lite: true, t: '二阶 RLC 电路', nav: '二阶暂态', de: 'Ausgleichsvorgänge zweiter Ordnung (RLC-Schwingkreis)', s: '特征根、三种阻尼、振铃与过冲',
    h: '两个储能元件在一起，能量会来回倒',
    lede: ['电路里同时有电容和电感时，列出的是二阶微分方程。解的样子由两个特征根决定：可能慢慢爬向终值，也可能一边振荡一边衰减，电压甚至能冲到电源的两倍。', '水箱接长水管，水一冲起来刹不住，会冲过头再荡回来。晃不晃、晃多久，看管子的摩擦够不够。'],
    open: {
      q: '5 V 电源经一段长导线接到带大电容的设备上，插上瞬间设备端电压最高能到多少？',
      o: ['不超过 5 V', '可能冲到 8 V 甚至更高', '一定低于 5 V'], a: 1,
      ans: ['导线有电感。取 L = 1 µH、R = 0.1 Ω、C = 10 µF：峰值约 8.0 V，振荡频率约 50 kHz。电阻越小越接近 10 V。耐压只有 6.3 V 的器件会被打坏。', '导线像一段长水管，水冲起来刹不住，水箱水位就冲过头。按电感 1 µH、电阻 0.1 Ω、电容 10 µF 算，5 V 能冲到约 8 V。'],
      can: ['为什么会超过电源电压？', '什么条件下不振荡？', '怎样选电阻把过冲压下去？']
    },
    kp: ['二阶微分方程与特征根', '阻尼三种情况', '初始条件', '欠阻尼的频率与衰减', '阶跃响应与过冲'],
    pre: ['ch6'],
    story: 'c7',
    intu: {
      p: [['电容和电感的储能可以互相转换：电容放电时电流增大，能量进入磁场；电流继续流又把电容反向充电。电阻每一轮消耗一部分。', '两个仓库是水箱和长水管里流动的水。能量在两边倒来倒去，摩擦一点点把它吃掉。'],
        ['结果取决于衰减速度 α 和固有角频率 ω_0 的大小关系：α 小于 ω_0 就振荡，大于就不振荡。', '摩擦轻，能量吃得慢，够倒好几个来回；摩擦重，还没冲起来就被刹住。刚刚好时又快又稳。']],
      why3: ['二阶暂态', ['只用时间常数解释不了过冲和振铃。', '怎么会冲过头？'], ['预测峰值电压和振荡频率，选合适的阻尼电阻。', '知道最高冲到哪、装多大刹车。'], ['带电插拔时的火花和器件损坏。', '开关器件关断尖峰、长线传输振铃、谐振变换器。']]
    },
    eq: [['LC·u″ + RC·u′ + u = U', '串联 RLC 充电时电容电压满足的方程。'], ['s² + 2αs + ω_0² = 0', '特征方程，α 是衰减系数，ω_0 是固有角频率。'], ['串联：α = R/(2L)；并联：α = 1/(2RC)', '两种结构里电阻的作用方向相反。'], ['ω_0 = 1/√(LC)', '固有角频率，和电阻无关。'], ['ω_d = √(ω_0² − α²)', '欠阻尼时实际的振荡角频率。'], ['过冲 = e^{−πζ/√(1−ζ²)}，ζ = α/ω_0', '阶跃响应第一个峰超出终值的比例。']],
    ana: { p: ['还是水路，只是水箱和长水管接在了一起。'], rows: [['电容', '水箱'], ['电感', '长水管里水的惯性'], ['电阻', '管壁摩擦，相当于刹车'], ['过冲', '水冲过头把水位顶得比水源还高'], ['临界阻尼', '刹车刚好，一次到位']] },
    w: [
      /* 轻软核专用：只看电容电压，不画特征根（完整版在下一块，只在硬核） */
      { title: '换刹车大小：晃、刚好、爬', only: 'soft', ui: 'ctls / sch + plot / stats',
        how: '拖细管的摩擦 R，看水位是晃着到 6 V，还是慢慢爬过去。',
        ana: '摩擦轻就来回荡，摩擦重就慢慢爬。',
        guess: { q: '把刹车加到很重，水位到终点会更快吗？', o: ['不会，反而爬得更慢', '会，越重越快', '快慢不变'], a: 0, why: '刹得太狠，水只能一点点渗进去。20 Ω 左右刚刚好，再大反而更慢。' },
        why3: ['阻尼', '晃个不停会干扰后面的电路。', '用一个电阻决定是晃、爬还是刚刚好。', ['门上的缓冲器让门不来回撞。', '吸收电路里串电阻来压住振铃。']],
        init(ui, api) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '电阻 R', min: 1, max: 60, step: 1, v: 4, fmt: v => v + ' Ω' }], go);
          const P = U.canvas(ui.plot, 230, o => {
            const q = rlc(6, st.r, 1e-3, 1e-5);
            DL.plot(o, { xr: [0, 3], yr: [0, 12], xl: 't / ms', yl: 'u_C / V', c: [{ f: t => q.u(t / 1000), col: U.C.red }, { pts: [[0, 6], [3, 6]], col: U.C.mut, dash: [4, 4], w: 1.4 }] });
          });
          function go() {
            const q = rlc(6, st.r, 1e-3, 1e-5); let top = 0;
            for (let t = 0; t <= 3e-3; t += 1e-5) top = Math.max(top, q.u(t));
            DL.sch(ui.sch, sSpec(6, st.r, 1e-3, 1e-5, { alt: '串联 RLC', dots: false }), false);
            U.stats(ui.stats, [{ l: '属于哪一种', v: q.z < 0.999 ? '来回晃' : q.z <= 1.001 ? '刚好不晃' : '慢慢爬', cls: q.z < 0.999 ? 'hot' : 'ok' }, { l: '电容最高电压', v: U.f(top, 1, 'V') }]);
            P.redraw();
          }
          go();
        } },
      { title: '三种阻尼和两个特征根', only: 'hard', ui: 'ctls / sch / plot / stats',
        how: ['左图是电容电压，右图是特征根在复平面上的位置。拖 R，看两个根怎样从虚轴附近走向实轴再分开。', '拖刹车大小，看曲线从晃变到爬。'],
        ana: '同一套水路，只换摩擦大小。',
        guess: { q: 'R 从很小开始增大，两个共轭根会怎样移动？', o: ['沿半圆靠向负实轴，相遇后分开', '沿虚轴上下移动', '固定不动'], a: 0, why: '欠阻尼时根的模恒等于 ω_0，所以在半径 ω_0 的圆上移动。' },
        try: [['把 R 拖到 2 Ω。', '根靠近虚轴，曲线振荡很多次。'], ['把 R 拖到 20 Ω。', '两个根在 −10000 处重合，曲线刚好不过冲。']],
        why3: ['特征根', '不解完整方程也想知道响应是什么样。', '根的实部定衰减快慢，虚部定振荡快慢。', ['看根的位置就知道会不会晃。', '控制系统和滤波器都用复平面上的根做设计。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '电阻 R', min: 1, max: 60, step: 1, v: 6, fmt: v => v + ' Ω' }], go);
          const P = U.canvas(ui.plot, () => ui.plot.clientWidth > 520 ? 260 : 400, o => {
            const q = rlc(6, st.r, 1e-3, 1e-5), wide = o.w > 520, lw = wide ? o.w * 0.62 : o.w, lh = wide ? o.h : 180;
            DL.plot(o, { box: { x: 46, y: 20, w: lw - 60, h: lh - 50 }, xr: [0, 3], yr: [0, 12], xl: 't / ms', yl: 'u_C / V', c: [{ f: t => q.u(t / 1000), col: U.C.red }, { pts: [[0, 6], [3, 6]], col: U.C.mut, dash: [4, 4], w: 1.4 }] });
            const bx = wide ? { x: lw + 30, y: 20, w: o.w - lw - 44, h: o.h - 50 } : { x: 46, y: 205, w: o.w - 60, h: o.h - 235 };
            const F = DL.plot(o, { box: bx, xr: [-60, 5], yr: [-12, 12], xl: 'Re / 1000', yl: 'Im / 1000', c: [{ pts: DL.sample(a => 10 * Math.sin(a), [0, Math.PI], 60).map(([a]) => [-10 * Math.sin(a), 10 * Math.cos(a)]), col: U.C.mut, dash: [3, 4], w: 1.2 }] });
            U.vline(o.ctx, F, 0, U.C.mut); U.hline(o.ctx, F, 0, U.C.mut);
            const pts = q.wd ? [[-q.a, q.wd], [-q.a, -q.wd]] : [[q.s1, 0], [q.s2, 0]];
            pts.forEach(([x, y]) => { const px = F.X(Math.max(-59, x / 1000)), py = F.Y(y / 1000), c = o.ctx; c.strokeStyle = U.C.red; c.lineWidth = 3; c.beginPath(); c.moveTo(px - 5, py - 5); c.lineTo(px + 5, py + 5); c.moveTo(px - 5, py + 5); c.lineTo(px + 5, py - 5); c.stroke(); });
          });
          function go() {
            const q = rlc(6, st.r, 1e-3, 1e-5);
            S = DL.sch(ui.sch, sSpec(6, st.r, 1e-3, 1e-5, { alt: '串联 RLC' }), false);
            U.stats(ui.stats, [{ l: '属于哪一种', v: kind(q.z), cls: q.z < 0.999 ? 'hot' : 'ok' }, { l: '阻尼比 ζ', v: q.z.toFixed(2) }, { l: '两个特征根', v: roots(q) }]);
            P.redraw();
          }
          go();
        } },
      { title: '能量来回倒：谁在存，谁在耗', lite: { ctl: ['r'], stat: ['电场能量', '磁场能量'] }, ui: 'ctls / plot / stats',
        how: ['动画播放一次合闸过程，三条曲线是电容储能、电感储能和电阻累计消耗。', '看能量怎么在两个仓库之间搬，又怎么被摩擦吃掉。'],
        ana: '水在水箱和长水管之间来回荡。',
        guess: { q: ['电容充到最终的 6 V 并稳定后，电阻总共消耗了多少能量（与电容储能相比）？', '水位稳在 6 V 后，细管一共磨掉的能量和水箱里存的比？'], o: ['相等', '远小于', '取决于 R 的大小'], a: 0, why: ['电源送出 CU²，电容存 CU²/2，其余一半变成热，和 R 无关。', '水泵一共给两份能量，水箱只存下一份，另一份被细管磨掉。细管粗细都一样。'] },
        try: [['R = 2 Ω 和 R = 40 Ω 各看一遍。', '过程很不一样，最后的消耗值都是 0.18 mJ。'], ['把 R 调到最小。', '两条储能曲线几乎交替起落很多次。']],
        why3: ['能量交换', '振荡的本质是两种储能互换。', '用能量核对解是否合理。', ['荡秋千时高度和速度互换。', '感应加热、无线充电都让能量在 LC 里往返。']],
        init(ui, api) {
          let t = 0, q = null, hist = [[], [], []], diss = 0, last = 0;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '电阻 R', min: 1, max: 40, step: 1, v: 4, fmt: v => v + ' Ω' }], reset);
          const P = U.canvas(ui.plot, 240, o => {
            DL.plot(o, { xr: [0, 3], yr: [0, 0.75], xl: 't / ms', yl: '能量 / mJ', c: [{ pts: hist[0], col: U.C.red, l: '电场能量' }, { pts: hist[1], col: U.C.blue, l: '磁场能量' }, { pts: hist[2], col: U.C.gold, l: '已消耗' }] });
          });
          function reset() { q = rlc(6, st.r, 1e-3, 1e-5); t = 0; diss = 0; hist = [[], [], []]; last = 0; }
          reset();
          api.anim(dt => {
            t += Math.min(dt, 0.05) * 6e-4; if (t > 4.5e-3) reset();
            const h = (t - last) / 20; for (let k = 0; k < 20; k++) { const i = q.i(last + (k + 0.5) * h); diss += i * i * st.r * h; } last = t;
            const wc = 0.5e-5 * q.u(t) ** 2 * 1000, wl = 0.5e-3 * q.i(t) ** 2 * 1000, ms = t * 1000;
            if (ms <= 3) { hist[0].push([ms, wc]); hist[1].push([ms, wl]); hist[2].push([ms, diss * 1000]); P.redraw(); }
            U.stats(ui.stats, [{ l: '当前时刻', v: U.f(ms, 2, 'ms') }, { l: '电场能量', v: U.f(wc, 3, 'mJ') }, { l: '磁场能量', v: U.f(wl, 3, 'mJ') }, { l: '已消耗', v: U.f(diss * 1000, 3, 'mJ') }]);
          });
        } },
      { title: '初始条件：起点和起步斜率', only: 'hard', ui: 'ctls / sch / plot / stats',
        how: ['二阶电路需要两个初始值：电容电压和它的变化率（由电感电流决定）。改变初值，看曲线从哪里出发、朝哪个方向走。', '改起点水位和起步水流，看曲线怎么出发。'],
        ana: '不光要知道现在水位多高，还要知道水正往哪边流。',
        guess: { q: 't = 0+ 时电感电流为 0.3 A、C = 10 µF。电容电压的起始斜率是？', o: ['30 kV/s', '0', '3 V/s'], a: 0, why: 'i = C·du/dt，所以 du/dt = 0.3/10⁻⁵ = 30000 V/s。' },
        try: [['把初始电流设为 0。', '曲线起步是水平的。'], ['把初始电压设为 6 V、电流为 0。', '曲线一直是 6 V，没有任何过渡过程。']],
        why3: ['初始条件', '二阶方程有两个待定常数。', '用换路定则得 u_C(0+)、i_L(0+)，再用元件方程换成斜率。', ['同一根弹簧，推一下和拉到位松手，晃法不同。', '故障重合闸时的冲击取决于电容上的残压。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'u0', label: '初始电压 u_C(0)', min: -6, max: 12, step: 1, v: 0, fmt: v => v + ' V' }, { k: 'i0', label: '初始电流 i_L(0)', min: -0.4, max: 0.4, step: 0.1, v: 0.2, fmt: v => v.toFixed(1) + ' A' }], go);
          const P = U.canvas(ui.plot, 230, o => {
            const i0 = +st.i0.toFixed(1), q = rlc(6, 6, 1e-3, 1e-5, st.u0, i0), k = i0 / 1e-5 / 1000;
            const F = DL.plot(o, { xr: [0, 2], yr: [-10, 20], xl: 't / ms', yl: 'u_C / V', c: [{ f: t => q.u(t / 1000), col: U.C.red }, { pts: [[0, 6], [2, 6]], col: U.C.mut, dash: [4, 4], w: 1.4 }, { pts: [[0, st.u0], [0.15, st.u0 + k * 0.15]], col: U.C.blue, w: 2 }] });
            U.dot(o.ctx, F, 0, st.u0, U.C.blue, 5);
          });
          function go() {
            const u0 = st.u0, i0 = +st.i0.toFixed(1), uL = 6 - u0 - 6 * i0;
            S = DL.sch(ui.sch, sSpec(6, 6, 1e-3, 1e-5, { alt: '带初值的串联 RLC' }), false);
            S.show({ V: {}, I: { U: -i0, S1: i0, R: i0, L: i0, C: i0 } });
            U.stats(ui.stats, [{ l: '初始电压变化率', v: U.f(i0 / 1e-5 / 1000, 0, 'V/ms') }, { l: '电感初始电压', v: U.f(uL, 1, 'V') }, { l: '初始电流变化率', v: U.f(uL / 1e-3 / 1000, 1, 'A/ms') }]);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '串联和并联：电阻的作用正好相反', only: 'hard', ui: 'chips / ctls / sch / plot / stats',
        how: ['L、C 相同，分别把电阻串在回路里和并在两端。拖同一个 R，看阻尼情况怎么变。', '同一个电阻，串着装和并着装，效果反过来。'],
        ana: '串在路上的摩擦越大越难晃；旁边开的漏口越小越难停。',
        guess: { q: '并联 RLC 里把 R 增大，振荡会？', o: ['持续更久', '更快停下', '频率变为 0'], a: 0, why: 'α = 1/(2RC)，R 越大 α 越小。并联电阻越大，分走的电流越少，耗能越慢。' },
        try: [['串联下把 R 从 2 Ω 拖到 40 Ω。', '从振荡变为过阻尼。'], ['并联下做同样的操作。', '从过阻尼变为振荡。']],
        why3: ['串并联 RLC', '公式记混一次，阻尼情况就全判反。', ['串联 α = R/(2L)，并联 α = 1/(2RC)。', '串着时，电阻越大刹得越狠。并着时正相反，电阻越小刹得越狠。'], ['喇叭分频器里两种接法都有。', '谐振电路的负载是串是并，决定品质因数怎样变。']],
        init(ui) {
          let m = 's';
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '电阻 R', min: 1, max: 60, step: 1, v: 5, fmt: v => v + ' Ω' }], go);
          const calc = () => { const a = m === 's' ? st.r / 2e-3 : 1 / (2 * st.r * 1e-5), w0 = 1e4; return { a, w0, z: a / w0 }; };
          const P = U.canvas(ui.plot, 220, o => {
            const q = calc(), r = 2 * q.a * 1e-3, x = rlc(1, r, 1e-3, 1e-5, 0, 0);
            DL.plot(o, { xr: [0, 3], yr: [0, 2], xl: 't / ms', yl: '归一化响应', c: [{ f: t => x.u(t / 1000), col: U.C.red }, { pts: [[0, 1], [3, 1]], col: U.C.mut, dash: [4, 4], w: 1.4 }] });
          });
          function go() {
            const q = calc();
            const par = { w: 23, h: 13, min: 10, color: false, alt: '并联 RLC', gnd: [[3, 11]], wires: [[[3, 2], [19, 2]], [[3, 11], [19, 11]]], parts: [{ id: 'J', k: 'I', at: [3, 11, 3, 2], l: 'J', txt: '阶跃', v: 1 }, R('R', [9, 2, 9, 11], 'R', st.r), { id: 'L', k: 'L', at: [14, 2, 14, 11], l: 'L', txt: '1 mH', v: 1e-3 }, { id: 'C', k: 'C', at: [19, 2, 19, 11], l: 'C', txt: '10 µF', v: 1e-5, side: -1 }] };
            DL.sch(ui.sch, m === 's' ? sSpec(6, st.r, 1e-3, 1e-5, { alt: '串联 RLC' }) : par, false);
            U.stats(ui.stats, [{ l: '衰减系数 α', v: String(Math.round(q.a)) }, { l: '固有角频率 ω_0', v: '10000' }, { l: '属于哪一种', v: kind(q.z) }]);
            P.redraw();
          }
          U.chips(ui.chips, [{ k: 's', label: '串联' }, { k: 'p', label: '并联' }], k => { m = k; go(); }, 's');
          go();
        } },
      { title: '过冲和响应速度的取舍', adv: true, ui: 'ctls / plot / stats',
        how: '只用阻尼比 ζ 就能描述归一化阶跃响应。比较过冲量、峰值时间和进入 ±2 % 误差带的时间。',
        guess: { q: '要让响应最快进入终值 ±2 % 并不再出来，ζ 大约取多少？', o: ['约 0.8', '1.5', '0.1'], a: 0, why: '允许极小的过冲能比临界阻尼更快进入误差带。' },
        try: [['把 ζ 设为 0.8。', '过冲约 1.5 %，约 3.8/ω_0 就稳住；ζ = 1 要约 5.8/ω_0。'], ['把 ζ 设为 0.1。', '过冲 73 %，要很久才能稳住。']],
        why3: ['阻尼比的选取', '快和稳往往冲突。', '按允许过冲反推 ζ，再由 R = 2ζ√(L/C) 选电阻。', ['汽车减震器调得略欠阻尼。', '控制环路常取 ζ ≈ 0.7。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'z', label: '阻尼比 ζ', min: 0.1, max: 2, step: 0.1, v: 0.3, fmt: v => v.toFixed(1) }], go);
          const calc = () => { const z = +st.z.toFixed(1), q = rlc(1, 2 * z, 1, 1); let ts = 0; for (let t = 0; t <= 80; t += 0.01) if (Math.abs(q.u(t) - 1) > 0.02) ts = t; return { z, q, ts, os: z < 1 ? Math.exp(-Math.PI * z / Math.sqrt(1 - z * z)) : 0 }; };
          const P = U.canvas(ui.plot, 240, o => {
            const c = calc();
            const F = DL.plot(o, { xr: [0, 20], yr: [0, 2], xl: 'ω_0·t', yl: '归一化响应', c: [{ f: c.q.u, col: U.C.red }] });
            U.hline(o.ctx, F, 1.02, U.C.mut, [3, 4]); U.hline(o.ctx, F, 0.98, U.C.mut, [3, 4]); if (c.ts < 20) U.vline(o.ctx, F, c.ts, U.C.blue, [4, 4]);
            if (c.os) U.dot(o.ctx, F, Math.PI / Math.sqrt(1 - c.z * c.z), 1 + c.os, U.C.red, 5);
          });
          function go() {
            const c = calc();
            U.stats(ui.stats, [{ l: '过冲量', v: c.os ? (100 * c.os).toFixed(1) + ' %' : '无', cls: c.os > 0.1 ? 'hot' : 'ok' }, { l: '峰值时间', v: c.os ? (Math.PI / Math.sqrt(1 - c.z * c.z)).toFixed(2) + ' /ω_0' : '无' }, { l: '进入 ±2 % 用时', v: c.ts.toFixed(1) + ' /ω_0' }]);
            P.redraw();
          }
          go();
        } }
    ],
    derive: [['① 列方程：', '串联回路 KVL：R·i + L·di/dt + u_C = U。代入 i = C·du_C/dt：<span class="f">LC·u″ + RC·u′ + u = U</span>'],
      ['② 特征方程：', '齐次解设为 e^{st}，代入得<span class="f">s² + (R/L)·s + 1/(LC) = 0，s = −α ± √(α² − ω_0²)</span>'],
      ['③ 三种解：', '两个不等实根：A_{1}exp(s_{1}t) + A_{2}exp(s_{2}t)；重根：(A_1 + A_{2}t)e^{−αt}；共轭复根：<span class="f">e^{−αt}(A_{1}cos ω_{d}t + A_2 sin ω_{d}t)</span>'],
      ['④ 定常数：', '用 u_C(0+) 和 u_C′(0+) = i_L(0+)/C 两个条件解出 A_1、A_2，再加上稳态解 U。'],
      ['⑤ 为什么理想 LC 正好冲到 2U：', '不解方程也能算。电容升到 u_C 时电源送出了电荷 C·u_C，能量是 U·C·u_C；它分给电容和电感：<span class="f">U·C·u_C = C·u_C²/2 + L·i²/2</span>峰值时 i = 0，于是 u_C = 2U。有电阻时右边多一项损耗，峰值就低于 2U。'],
      ['⑥ 过阻尼为什么反而慢：', '电阻很大时两个根一快一慢，慢根 s_1 = −α + √(α² − ω_0²) ≈ −1/(RC)，电感几乎不起作用，电路退回到第 6 章的一阶 RC。R = 60 Ω 时慢根约 −1716 s^{−1}，近似式 1/(RC) 给出 1667，只差 3 %。临界时两个根都是 −10000，快得多。']],
    ex: { t: '欠阻尼阶跃响应', stem: 'U = 10 V、R = 12 Ω、L = 1 mH、C = 10 µF 串联，初始状态为零。判断阻尼情况，写出 u_C(t)，求过冲。', fig: exFig,
      sol: ['α = R/(2L) = 6000 s^{−1}，ω_0 = 1/√(LC) = 10000 rad/s，α < ω_0，欠阻尼。', 'ω_d = √(10000² − 6000²) = 8000 rad/s。', '由 u_C(0) = 0、u_C′(0) = 0 得 u_C = 10·[1 − e^{−6000t}(cos 8000t + 0.75 sin 8000t)] V。', '第一个峰在 t = π/ω_d = 0.393 ms，过冲 e^{−6000π/8000} = 9.5 %，峰值 10.95 V。'], end: '用能量独立验算：峰值时 i = 0，电源送出 U·C·u_C = 1.095 mJ，电容存下 C·u_C²/2 = 0.599 mJ，差的 0.496 mJ 应当全在电阻上。把 i²·R 从 0 积到 0.393 ms，数值积分正好得 0.496 mJ。' },
    mis: [['电容电压不可能超过电源电压', ['含电感时，电流的惯性能把电容继续充高，理想 LC 合闸可到两倍电源电压。', '水有冲劲，能冲得比水源还高。']],
      ['串联和并联 RLC 的 α 用同一个公式', ['串联 α = R/(2L)，并联 α = 1/(2RC)。电阻增大时两者的阻尼变化方向相反。', '串着的摩擦和旁边的漏口，作用相反。'], 'hard'],
      ['振荡频率就是 1/√(LC)', ['有电阻时实际角频率是 ω_d = √(ω_0² − α²)，比 ω_0 小。', '摩擦会让晃动变慢一点。'], 'hard'],
      ['只要知道电容现在的电压，就知道接下来怎么走', ['二阶方程需要两个初始条件，还要用 i_L(0+) 得到 u_C 的起始斜率。', '要知道水位，也要知道水往哪边流。']]],
    flow: [['判结构', '串联还是并联，写出 α 和 ω_0', '摩擦装在哪', 'α、ω_0'], ['判阻尼', '比较 α 与 ω_0', '晃、爬还是刚好', 'ζ = α/ω_0'], ['写通解', '稳态解加对应形式的暂态解', '选对曲线样子', 'e^{st}'], ['定常数', '用两个初始条件', '起点和起步方向', 'u(0+)、u′(0+)']],
    refs: { cn: '"电路"课"二阶电路"部分：零输入响应的过阻尼、临界阻尼、欠阻尼，零状态响应和全响应，衰减系数与谐振角频率。', de: 'Grundlagen der Elektrotechnik：Einschaltvorgang am RLC-Kreis，Schwingfall / aperiodischer Grenzfall / Kriechfall，Abklingkonstante δ，Kennkreisfrequenz ω_0。', en: 'Circuit Analysis：second-order circuits，series and parallel RLC，overdamped / critically damped / underdamped，damping ratio ζ。', diff: '衰减系数国内和英美常写 α，德国常写 δ；阻尼比德国写 D 或 ϑ，控制类课程写 ζ。三种情况的德语叫法和字面意思不同，Kriechfall 是爬行情况。' },
    link: [['游戏模电：滤波和振荡', '../电子过山车/index.html'], ['LE-EA：开关器件的振铃与吸收电路', '../电力电子与电气传动入门/index.html']],
    key: [['能量在电容和电感之间往返', 'm3'], ['两个特征根决定响应形状', 'w0'], ['串并联的 α 公式相反', 'w3']],
    sum: '二阶电路由特征方程 s² + 2αs + ω_0² = 0 决定：α > ω_0 过阻尼，α = ω_0 临界，α < ω_0 欠阻尼并以 ω_d 振荡；需要两个初始条件。',
    sumS: '水箱加长水管会晃；摩擦小就来回荡，摩擦大就慢慢爬，刚刚好就一次到位。',
    cheat: [['α = R/(2L)', '串联 RLC'], ['α = 1/(2RC)', '并联 RLC'], ['ω_0 = 1/√(LC)', '固有角频率'], ['ω_d = √(ω_0² − α²)', '振荡角频率'], ['R_{临界} = 2√(L/C)', '串联临界电阻'], ['ζ = α/ω_0', '阻尼比'], ['T_d = 2π/ω_d', '振荡周期']],
    quiz: [
      { q: '没有电阻的 LC 回路接上直流电源，电容电压最高到多少？', o: ['电源电压的两倍', '等于电源电压', '无穷大'], a: 0, why: '水位以电源电压为中心来回晃，晃的幅度和电源电压一样大。' },
      { q: '串联回路里晃个不停，想让它少晃，应当怎么做？', o: ['把串联电阻加大', '把串联电阻减小', '把电源电压调低'], a: 0, why: '串在路上的摩擦越大，晃得越少。' },
      { q: '已经不晃了，还把电阻继续加大，电容电压到达终值会？', o: ['更慢', '更快', '一样快'], a: 0, why: '刹得太狠，只能慢慢爬。' },
      { q: '串联 RLC 中 α > ω_0，响应是？', o: ['过阻尼，不振荡', '欠阻尼，振荡', '等幅振荡'], a: 0, why: '两个不等的负实根。', hard: true },
      { q: 'L = 1 mH、C = 10 µF 的串联临界电阻是？', o: ['20 Ω', '10 Ω', '100 Ω'], a: 0, why: '2√(L/C) = 2 × 10 = 20 Ω。', hard: true },
      { q: '二阶电路确定待定常数需要几个初始条件？', o: ['2 个', '1 个', '3 个'], a: 0, why: '两个储能元件各贡献一个状态。', hard: true }
    ]
  });
})();
