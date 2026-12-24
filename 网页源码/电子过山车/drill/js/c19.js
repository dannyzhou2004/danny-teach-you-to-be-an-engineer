/* 第 19 章 信号调理链与 ADC */
(function () {
  const f = U.f, C = U.C, PI = Math.PI;
  const R = (id, at, l, txt, extra) => Object.assign({ id, k: 'R', at, l, txt: txt || '', v: 1000 }, extra);
  const T = (at, t, an, cls, id) => ({ id, at, t, an: an || 'middle', cls: cls || '' });
  const sch = o => Object.assign({ min: 12, color: false, dots: false }, o);

  Course.chapter({
    id: 'ch19', n: 19, t: '信号调理链与 ADC', de: 'Signalaufbereitung und A/D-Wandler', s: '传感器、仪放、滤波、ADC、4–20 mA',
    h: '信号调理链：放大占满量程，滤波挡住干扰，ADC 换成码',
    lede: ['整条链的准确度由最差的一环决定。先按传感器的满量程和零点失调定增益，再按干扰频率定滤波器和采样率，最后按要分辨的最小变化核对位数、噪声和基准。', '小信号先放大到"尺子"量得清的大小，挡掉不要的波动，再让单片机读成数字。'],
    learn: '../index.html#ch19',
    kp: ['信号调理链的组成与顺序', '满量程与增益', '仪表放大器', '零点失调与余量', '量化与LSB', '位数与有效分辨力', '工频干扰与低通', '稳定时间', '采样与混叠', '抗混叠滤波器', '基准漂移与比例测量', '4–20 mA电流环', 'R-2R DAC', 'RS-485差分总线', '信号链故障排查'],
    sum: '链：传感器 → 仪放 → 低通 → ADC。增益按最大信号加失调不超量程定；LSB = V_ref/2^N；高于 f_s/2 的成分会折叠，必须采样前滤掉；电桥用比例测量抵消基准漂移。',
    sumS: '放大到接近满格，采样前先滤波，尺子要稳。',
    cheat: [
      ['U_{满} = S·U_{激}', '电桥满量程输出（S 的单位 mV/V）'],
      ['G = 1 + 50 kΩ/R_G', '常见集成仪放（系数以手册为准）'],
      ['1 LSB = V_{ref}/2^N', '量化步长'],
      ['|A| = 1/√(1 + (f/f_0)^{2n})', 'n 阶巴特沃斯低通'],
      ['f_{混叠} = |f − k·f_s|', '取 k 使结果落在 0～f_s/2'],
      ['I = 4 mA + 16 mA × 读数/量程', '4–20 mA 变送器'],
      ['U_{DAC} = V_{ref}·D/2^N', 'DAC 输出']
    ]
  });

  /* ---------- 图 ---------- */
  /* 链路方框图：hot 为高亮的下标；names 中文 */
  const chain = (el, hot) => Fig.cv(el, 74, (c, i) => {
    const x = c.ctx, names = ['传感器', '仪放', '低通', 'ADC'], n = names.length, gap = 18, w = Math.min(120, (c.w - 8 - gap * (n - 1)) / n), x0 = (c.w - n * w - gap * (n - 1)) / 2;
    const h = hot(i);
    names.forEach((t, k) => { const cx = x0 + w / 2 + k * (w + gap); Fig.block(x, cx, 37, w, 40, $t(t), { hot: h.includes(k) }); if (k) Fig.wire(x, [[cx - w / 2 - gap, 37], [cx - w / 2, 37]], C.ink, 2, true); });
  });
  const plot = (el, o) => Fig.cv(el, o.h || 200, (c, i) => {
    const x = c.ctx, L = 48, W = c.w - L - 14, H = (o.h || 200) - 40;
    const F = U.frame(x, { x: L, y: 14, w: W, h: H }, Object.assign({ ny: 4 }, o.frame));
    o.draw(x, F, i);
  });
  const lp = (ff, n) => 1 / Math.sqrt(1 + Math.pow(ff, 2 * n));
  const alias = (fi, fs) => Math.abs(fi - Math.round(fi / fs) * fs);
  const loopSpec = o => sch({ w: 24, h: 13, gnd: [[5, 11], [20, 11]],
    wires: [[[5, 2], [6, 2]], [[11, 2], [12, 2]], [[17, 2], [20, 2]], [[20, 2], [20, 4]]],
    parts: [{ id: 'V', k: 'V', at: [5, 2, 5, 11], l: 'U_S', txt: o.Vs + ' V', v: 1, side: -1 }, R('Rw', [6, 2, 11, 2], $t('线电阻'), o.rw), { id: 'X', k: 'I', at: [12, 2, 17, 2], l: $t('变送器'), v: 1e-3 }, R('Rs', [20, 4, 20, 11], 'R_s', o.Rs)] });
  /* 4 位 R-2R 梯形网络：右端输出，左端 2R 接地 */
  const ladder = () => {
    const xs = [8, 13, 18, 23], wires = [[[3, 3], [3, 4]], [[3, 9], [3, 14]], [[23, 3], [26, 3]], [[3, 3], [8, 3]]], parts = [R('Rt', [3, 4, 3, 9], '2R', '', { side: -1 })];
    const gnd = [[3, 14]];
    xs.forEach((x, k) => { parts.push(R('D' + k, [x, 3, x, 8], '2R', ''), { id: 'B' + k, k: 'V', at: [x, 8, x, 13], l: 'b_' + k, v: 1, side: -1 }); wires.push([[x, 13], [x, 14]]); gnd.push([x, 14]); if (k < 3) parts.push(R('S' + k, [x, 3, x + 5, 3], 'R', '')); });
    return sch({ w: 29, h: 16, gnd, wires, parts, notes: [T([26.4, 3], 'U_o', 'start')] });
  };

  Drill.add('ch19', [
    /* ---------- 基础 ---------- */
    {
      id: 'gain', lv: 1, kp: ['信号调理链的组成与顺序', '满量程与增益', '仪表放大器', '零点失调与余量'], t: '增益取多大',
      vars: { S: [2, 1, 3], Ue: [10, 5, 3.3], Vr: [3.3, 2.5, 5], z: [1, 0.5, 0.8], G: [140, 400, 420] },
      calc: v => { const fs = v.S * v.Ue; return { fs, Gmax: v.Vr / (fs + v.z) * 1000, Rg: 50000 / (v.G - 1), top: v.G * (fs + v.z) / 1000 }; },
      stem: v => $t`压力电桥灵敏度 ${v.S} mV/V，激励 ${v.Ue} V；零点失调最大 +${v.z} mV。仪放 G = 1 + 50 kΩ/R_G，后接 0～${v.Vr} V 的 ADC。求满量程输出、不削顶的最大增益；取 G = ${v.G} 时的 R_G 和最大输出电压。`,
      fig: (el, v) => Fig.stack(el, [
        d => chain(d, i => [[0], [0, 1], [1], [3]][i] || []),
        d => plot(d, { h: 180, frame: { xr: [0, 100], yr: [0, v.Vr * 1.35], xlabel: '压力 / %', ylabel: 'U / V' }, draw: (x, F, i) => { U.hline(x, F, v.Vr, C.mut, [5, 4], 1.4); U.text(x, 'ADC 上限', F.box.x + 6, F.Y(v.Vr) - 9, C.mut, 'left', 11); if (i >= 1) Fig.curve(x, F, p => Math.min(v.Vr, v.G * (v.fs * p / 100 + v.z) / 1000), 0, 100, C.blue, 2.4); if (i >= 2) Fig.curve(x, F, p => Math.min(v.Vr, v.G * 2 * (v.fs * p / 100 + v.z) / 1000), 0, 100, C.red, 2, [6, 4]); if (i >= 2) U.text(x, '红虚线：增益再大一倍就削顶', F.box.x + F.box.w - 4, F.box.y + 9, C.red, 'right', 11); } })
      ]),
      ask: [
        { l: $t('满量程输出') + ' =', a: v => v.fs, u: 'mV' },
        { l: $t('最大增益') + ' =', a: v => v.Gmax, u: '' },
        { l: 'R_G =', a: v => v.Rg, u: 'Ω' },
        { l: $t('最大输出') + ' =', a: v => v.top, u: 'V' },
        { q: '这条链正确的顺序是', o: ['传感器 → 仪放 → 抗混叠低通 → ADC', '传感器 → ADC → 仪放 → 低通', '传感器 → 低通 → ADC → 仪放'], a: 0, why: ['', 'ADC 之后是数字量，仪放接不上。', '放大器放在 ADC 后面没有意义。'] },
        { q: '电桥这种"两根线之差很小、两根线上还有几伏共模"的信号用仪放，主要因为', o: ['输入阻抗高、共模抑制比高、一个电阻就能调增益', '它不需要电源', '它能自动滤掉所有干扰'], a: 0, why: ['', '仪放同样要供电。', '差模干扰它照样放大。'] }
      ],
      hint: ['满量程输出 = 灵敏度 × 激励。失调和信号叠在一起被放大。'],
      sol: [
        ['满量程', v => $t`<span class="f">U_{满} = ${v.S} mV/V × ${v.Ue} V = ${f(v.fs, 1)} mV</span>`],
        ['最大增益', v => $t`要保证"信号 + 失调"放大后不超过量程：<span class="f">G ≤ ${v.Vr} V/(${f(v.fs, 1)} + ${v.z}) mV = ${f(v.Gmax, 0)}</span>`],
        ['定电阻', v => $t`取 G = ${v.G}，留出余量：<span class="f">R_G = 50 kΩ/(G − 1) = ${f(v.Rg, 1)} Ω</span>选 0.1 % 低温漂电阻。`],
        ['核对', v => $t`<span class="f">U_{max} = ${v.G} × ${f(v.fs + v.z, 1)} mV = ${f(v.top, 2)} V</span>低于 ${v.Vr} V。失调为负时还要保证零点输出不小于 0（加基准偏置脚）。`]
      ],
      way: '增益 = 量程 ÷（最大信号 + 失调），再打折留余量。',
      trap: '按满量程刚好取增益，零点失调和超载一来就削顶。'
    },
    {
      id: 'lsb', lv: 1, kp: ['量化与LSB', '位数与有效分辨力'], t: '一个码是多少克',
      vars: { N: [12, 16, 10], Vr: [3.3, 2.5, 5], G: [150, 100, 200], M: [5, 2, 50] },
      calc: v => { const lsb = v.Vr / Math.pow(2, v.N), span = 20 * v.G / 1000; return { lsb: lsb * 1000, ref: lsb / v.G * 1e6, codes: span / lsb, g: v.M * 1000 / (span / lsb), raw: 0.02 / lsb }; },
      stem: v => $t`称重传感器量程 ${v.M} kg，满量程输出 20 mV；仪放增益 ${v.G}；${v.N} 位 ADC，参考 ${v.Vr} V。求 1 LSB、折算到传感器端的 LSB、满量程用到的码数和每个码代表的质量。如果不放大直接接 ADC 呢？`,
      fig: (el, v) => Fig.stack(el, [
        d => chain(d, i => [[2, 3], [1, 3], [0, 1, 3], [0]][i] || []),
        d => plot(d, { h: 180, frame: { xr: [0, 12], yr: [0, 13], xlabel: '输入（以 LSB 计）', ylabel: '码', ny: 4 }, draw: (x, F, i) => { Fig.curve(x, F, u => u, 0, 12, C.mut, 1.4, [5, 4]); if (i >= 0) { const P = []; for (let k = 0; k < 12; k++) P.push([k, k], [k + 1, k]); U.path(x, F, P, C.blue, 2.4); } U.text(x, '蓝：实际输出的台阶', F.box.x + F.box.w - 4, F.Y(3), C.blue, 'right', 11); } })
      ]),
      ask: [
        { l: '1 LSB =', a: v => v.lsb, u: 'mV' },
        { l: $t('折算到传感器端') + ' =', a: v => v.ref, u: 'µV' },
        { l: $t('满量程码数') + ' ≈', a: v => v.codes, u: '' },
        { l: $t('每码') + ' ≈', a: v => v.g, u: 'g' },
        { l: $t('不放大时码数') + ' ≈', a: v => v.raw, u: '' },
        { q: '把 ADC 换成位数更高的型号，读数一定更准吗', o: ['不一定：噪声、基准和放大器误差可能早已超过一个 LSB', '一定更准', '只要采样够快就一定'], a: 0, why: ['', '分辨率和准确度是两回事。', '采样率和准确度没有这种关系。'] }
      ],
      hint: ['1 LSB = V_ref/2^N；传感器端再除以 G。'],
      sol: [
        ['步长', v => $t`<span class="f">1 LSB = ${v.Vr} V/2^{${v.N}} = ${f(v.lsb, 3)} mV</span>`],
        ['折算回传感器', v => $t`<span class="f">${f(v.lsb, 3)} mV/${v.G} = ${f(v.ref, 2)} µV</span>`],
        ['码数和质量', v => $t`<span class="f">${v.G} × 20 mV = ${f(v.G * 0.02, 2)} V，码数 = ${f(v.codes, 0)}，每码 ${f(v.g, 2)} g</span>`],
        ['不放大', v => $t`<span class="f">20 mV/${f(v.lsb, 3)} mV = ${f(v.raw, 0)} 个码</span>量程几乎全浪费了。`]
      ],
      way: '所有误差和分辨力都折算到传感器端比较。',
      trap: '把 2^N 当成实际用到的码数。'
    },
    {
      id: 'mains', lv: 1, kp: ['工频干扰与低通', '稳定时间'], t: '滤掉工频，要等多久',
      vars: { f0: [5, 10, 2], fi: [50, 60, 50], Un: [3, 2, 5], N: [12, 12, 10] },
      calc: v => { const a1 = lp(v.fi / v.f0, 1), a2 = lp(v.fi / v.f0, 2), tau = 1 / (2 * PI * v.f0); return { r1: v.Un * a1 * 1000, r2: v.Un * a2 * 1000, ts: tau * v.N * Math.LN2 * 1000, tau: tau * 1000 }; },
      stem: v => $t`称重信号变化很慢，但叠着 ${v.fi} Hz、幅度 ${v.Un} mV（传感器端）的干扰。低通截止频率 ${v.f0} Hz。求用一阶 RC 和二阶巴特沃斯后各剩多少；一阶时放上砝码后要等多久，误差才小于 ${v.N} 位的 1 LSB（按满量程阶跃）。`,
      fig: (el, v) => plot(el, { frame: { xr: [0.3, 1000], yr: [-60, 14], xlog: true, xlabel: 'f / Hz', ylabel: 'dB' }, draw: (x, F, i) => { const db = n => u => 20 * Math.log10(lp(u / v.f0, n)); F.clip(); Fig.logcurve(x, F, db(1), 0.3, 1000, C.blue, 2.4); if (i >= 1) Fig.logcurve(x, F, db(2), 0.3, 1000, C.red, 2.4); F.unclip(); U.vline(x, F, v.fi, C.mut, [5, 4], 1.4); U.text(x, $t`干扰 ${v.fi} Hz`, F.X(v.fi) + 6, F.box.y + 10, C.mut, 'left', 11); U.text(x, '一阶', F.box.x + 8, F.box.y + F.box.h - 30, C.blue, 'left', 12, 700); if (i >= 1) U.text(x, '二阶', F.box.x + 8, F.box.y + F.box.h - 13, C.red, 'left', 12, 700); } }),
      ask: [
        { l: $t('一阶后') + ' =', a: v => v.r1, u: 'µV' },
        { l: $t('二阶后') + ' =', a: v => v.r2, u: 'µV' },
        { l: $t('稳定时间') + ' ≈', a: v => v.ts, u: 'ms' },
        { q: '把截止频率再降到十分之一，代价是', o: ['响应时间变长约 10 倍', '增益变小 10 倍', '采样率必须提高'], a: 0, why: ['', '通带增益不变。', '滤得更低时采样率反而可以更低。'] },
        { q: '还想进一步压掉工频，常见的数字办法是', o: ['在整数个工频周期内取平均', '把读数乘一个更小的系数', '只取最高几位'], a: 0, why: ['', '信号也一起变小，比例不变。', '这只是丢分辨率。'] }
      ],
      hint: ['一阶：|A| = 1/√(1 + (f/f_0)²)；阶跃误差按 e^{−t/τ} 衰减。'],
      sol: [
        ['一阶衰减', v => $t`<span class="f">|A_1| = 1/√(1 + (${v.fi}/${v.f0})²)，残余 = ${f(v.r1, 0)} µV</span>`],
        ['二阶衰减', v => $t`<span class="f">|A_2| = 1/√(1 + (${v.fi}/${v.f0})^4)，残余 = ${f(v.r2, 0)} µV</span>`],
        ['稳定时间', v => $t`要求 e^{−t/τ} ≤ 2^{−${v.N}}：<span class="f">t = τ·${v.N}·ln 2 = ${f(v.tau, 1)} ms × ${f(v.N * Math.LN2, 2)} = ${f(v.ts, 0)} ms</span>`],
        ['取舍', '截止频率越低越干净，但越慢；实际常是"模拟低通防混叠 + 数字平均压工频"。']
      ],
      way: '滤波器同时决定干扰残余和响应速度，两个指标一起算。',
      trap: '只算衰减，不管用户要等几秒。'
    },
    {
      id: 'alias', lv: 1, kp: ['采样与混叠'], t: '采样后变成了几赫兹',
      vars: { fs: [1000, 2000, 500], f1: [850, 1800, 450], f2: [2060, 4050, 1120] },
      calc: v => ({ a1: alias(v.f1, v.fs), a2: alias(v.f2, v.fs) }),
      stem: v => $t`ADC 采样率 ${v.fs} Hz，输入端混进了 ${v.f1} Hz 和 ${v.f2} Hz 两个干扰。它们在采样数据里表现为多少赫兹？`,
      fig: (el, v) => { const T1 = 2 / v.a1 * 1000; return plot(el, { frame: { xr: [0, T1], yr: [-1.3, 2.4], xlabel: 't / ms', ylabel: '归一幅度' }, draw: (x, F, i) => { Fig.curve(x, F, t => Math.sin(2 * PI * v.f1 * t / 1000), 0, T1, 'rgba(120,130,150,.7)', 1.1, null, 1200); for (let k = 0; k * 1000 / v.fs <= T1 + 1e-9; k++) { const t = k * 1000 / v.fs; U.dot(x, F, t, Math.sin(2 * PI * v.f1 * t / 1000), C.red, 3.4); } if (i >= 1) { const s = v.f1 > Math.round(v.f1 / v.fs) * v.fs ? 1 : -1; Fig.curve(x, F, t => s * Math.sin(2 * PI * v.a1 * t / 1000), 0, T1, C.blue, 2.4); } U.text(x, '灰：原干扰　红点：采样值', F.box.x + F.box.w - 4, F.box.y + 22, C.ink, 'right', 11); if (i >= 1) U.text(x, '蓝：采样点看起来的样子', F.box.x + F.box.w - 4, F.box.y + 37, C.blue, 'right', 11); } }); },
      ask: [
        { l: 'f_1 → ', a: v => v.a1, u: 'Hz' },
        { l: 'f_2 → ', a: v => v.a2, u: 'Hz' },
        { q: '混叠发生以后，能用数字滤波把它和真正的同频信号分开吗', o: ['不能：两者的采样值完全一样', '能，只要滤波器阶数够高', '能，只要多采一会儿'], a: 0, why: ['', '数字滤波器只看采样值。', '延长时间不改变折叠结果。'] },
        { q: '所以抗混叠滤波器应放在', o: ['ADC 之前，模拟电路里', 'ADC 之后，软件里', '传感器激励电源上'], a: 0, why: ['', '那时已经混叠了。', '激励上滤波挡不住信号线上的干扰。'] }
      ],
      hint: ['减去采样率的整数倍，取绝对值，落到 0～f_s/2。'],
      sol: [
        ['奈奎斯特频率', v => $t`f_s/2 = ${f(v.fs / 2, 0)} Hz，两个干扰都高于它。`],
        ['第一个', v => $t`<span class="f">|${v.f1} − ${Math.round(v.f1 / v.fs)} × ${v.fs}| = ${f(v.a1, 0)} Hz</span>图上蓝线穿过所有红点。`],
        ['第二个', v => $t`<span class="f">|${v.f2} − ${Math.round(v.f2 / v.fs)} × ${v.fs}| = ${f(v.a2, 0)} Hz</span>`],
        ['对策', '采样前用模拟低通压掉高于 f_s/2 的成分；或者提高采样率，让过渡带更宽。']
      ],
      way: '把频率轴按 f_s/2 来回对折。',
      trap: '以为"采样率大于信号频率"就够了，忘了干扰。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'aaf', lv: 2, kp: ['抗混叠滤波器', '采样与混叠'], t: '抗混叠滤波器要几阶',
      vars: { fs: [1000, 500, 10000], fc: [20, 50, 500], fi: [980, 450, 9600], A: [500, 200, 1000], N: [12, 12, 16], Vr: [3.3, 3.3, 5] },
      calc: v => { const half = v.Vr / Math.pow(2, v.N) * 500, need = v.A / half, r = v.fi / v.fc; let n = 1; while (Math.sqrt(1 + Math.pow(r, 2 * n)) < need) n++; return { fa: alias(v.fi, v.fs), half, db: 20 * Math.log10(need), n, pass: (1 - lp(0.5, n)) * 100 }; },
      stem: v => $t`采样率 ${v.fs} Hz，有用信号在 0～${v.fc / 2} Hz。ADC 输入端最坏有 ${v.fi} Hz、${v.A} mV 的干扰（放大之后的值）；${v.N} 位、参考 ${v.Vr} V。要求它混叠进来后小于 0.5 LSB，用截止频率 ${v.fc} Hz 的巴特沃斯低通。`,
      fig: (el, v) => plot(el, { frame: { xr: [v.fc / 10, v.fs * 2], yr: [-140, 28], xlog: true, xlabel: 'f / Hz', ylabel: 'dB' }, draw: (x, F, i) => { F.clip(); for (let n = 1; n <= v.n; n++) if (i >= 2 || n === 1) Fig.logcurve(x, F, u => 20 * Math.log10(lp(u / v.fc, n)), v.fc / 10, v.fs * 2, n === v.n && i >= 2 ? C.red : C.blue, n === v.n && i >= 2 ? 2.6 : 1.4); F.unclip(); U.vline(x, F, v.fi, C.mut, [5, 4], 1.4); if (i >= 1) { U.hline(x, F, -v.db, C.red, [5, 4], 1.4); U.text(x, $t`要求 −${f(v.db, 0)} dB`, F.box.x + 8, F.Y(-v.db) - 9, C.red, 'left', 11); } U.text(x, $t`干扰 ${v.fi} Hz`, F.X(v.fi) - 6, F.box.y + 10, C.mut, 'right', 11); if (i >= 2) U.text(x, $t`红：${v.n} 阶`, F.box.x + 8, F.box.y + F.box.h - 12, C.red, 'left', 12, 700); } }),
      ask: [
        { l: $t('混叠到') + ' =', a: v => v.fa, u: 'Hz' },
        { l: $t('需要衰减') + ' ≥', a: v => v.db, u: 'dB' },
        { l: $t('最低阶数') + ' n =', a: v => v.n, u: '', abs: 0.1 },
        { l: $t('信号最高频处幅度损失') + ' =', a: v => v.pass, u: '%', tol: 0.05 },
        { q: '阶数太高、电路太复杂时，另一条路是', o: ['提高采样率（过采样），模拟滤波器就可以简单些，再用数字滤波抽取', '降低采样率', '去掉抗混叠滤波器，在软件里修正'], a: 0, why: ['', '混叠更严重。', '混叠后无法修正。'] }
      ],
      hint: ['需要的衰减倍数 = 干扰幅度 ÷ 0.5 LSB；再解 √(1 + (f/f_c)^{2n}) ≥ 它。'],
      sol: [
        ['混叠位置', v => $t`<span class="f">|${v.fi} − ${v.fs}| = ${f(v.fa, 0)} Hz</span>落在有用频带附近，事后分不开。`],
        ['要求', v => $t`<span class="f">0.5 LSB = ${f(v.half, 3)} mV，衰减 ≥ ${v.A}/${f(v.half, 3)} = ${f(v.A / v.half, 0)} 倍 = ${f(v.db, 1)} dB</span>`],
        ['阶数', v => $t`n 阶在 f/f_c = ${f(v.fi / v.fc, 1)} 处约衰减 (f/f_c)^n 倍，最小 n = ${v.n}（每阶 ${f(20 * Math.log10(v.fi / v.fc), 1)} dB）。`],
        ['代价', v => $t`在 f_c/2 处幅度还要损失 <span class="f">${f(v.pass, 2)} %</span>需要更准时，把 f_c 提高并重新核对阻带，或在软件里标定。`]
      ],
      way: '由干扰幅度和允许残余定衰减，由频率比定阶数。',
      trap: '把截止频率设在 f_s/2，以为刚好。'
    },
    {
      id: 'ref', lv: 2, kp: ['基准漂移与比例测量', '量化与LSB'], t: '尺子热胀冷缩',
      vars: { a: [50, 25, 100], dT: [30, 40, 20], N: [12, 16, 14], p: [80, 60, 90] },
      calc: v => { const d = v.a * v.dT * 1e-6, c0 = v.p / 100 * Math.pow(2, v.N); return { d: d * 100, c0, err: c0 - c0 / (1 + d), bits: Math.log2(1 / d) }; },
      stem: v => $t`${v.N} 位 ADC 的外部基准温漂 ${v.a} ppm/°C，温度升高了 ${v.dT} °C（基准电压变高）。输入保持在基准标称值的 ${v.p} % 不变。基准相对变化多少？读数偏了几个 LSB？`,
      fig: (el, v) => Fig.stack(el, [
        d => chain(d, i => [[3], [3], [0, 3]][i] || []),
        d => plot(d, { h: 180, frame: { xr: [0, v.dT], yr: [-(v.a * v.dT * 1e-6 * v.p / 100 * Math.pow(2, v.N)) * 1.25, (v.a * v.dT * 1e-6 * v.p / 100 * Math.pow(2, v.N)) * 0.35], xlabel: '温升 / °C', ylabel: '误差 / LSB' }, draw: (x, F, i) => { const c0 = v.p / 100 * Math.pow(2, v.N); Fig.curve(x, F, t => c0 / (1 + v.a * t * 1e-6) - c0, 0, v.dT, C.red, 2.4); if (i >= 2) { Fig.curve(x, F, () => 0, 0, v.dT, C.blue, 2.4); U.text(x, '蓝：比例测量', F.box.x + F.box.w - 4, F.Y(0) - 9, C.blue, 'right', 11); } U.text(x, '红：固定信号 + 漂移的基准', F.box.x + 8, F.box.y + F.box.h - 30, C.red, 'left', 11); } })
      ]),
      ask: [
        { l: $t('基准变化') + ' =', a: v => v.d, u: '%' },
        { l: $t('读数偏低') + ' =', a: v => v.err, u: 'LSB', tol: 0.03 },
        { l: $t('温度稳定的位数') + ' ≈', a: v => v.bits, u: '', tol: 0.05 },
        { q: '电桥传感器常用"比例测量"：让 ADC 基准和电桥激励取自同一个电源。作用是', o: ['两者一起漂移，比值不变，误差抵消', '让放大器增益变大', '让干扰变小'], a: 0, why: ['', '增益由 R_G 决定。', '它不处理干扰。'] },
        { q: '比例测量抵消不了的是', o: ['仪放的零点失调漂移', '电源电压的缓慢变化', '基准随供电电压的变化'], a: 0, why: ['', '这正是它抵消的。', '同源时一起变化。'] }
      ],
      hint: ['相对变化 = 温漂系数 × 温升；码值 ∝ U_in/V_ref。'],
      sol: [
        ['相对变化', v => $t`<span class="f">${v.a} ppm/°C × ${v.dT} °C = ${f(v.a * v.dT, 0)} ppm = ${f(v.d, 3)} %</span>`],
        ['码值变化', v => $t`原码 ${f(v.c0, 0)}，基准变高后 <span class="f">${f(v.c0, 0)}/(1 + ${f(v.d / 100, 5)})</span>偏低 ${f(v.err, 1)} LSB。`],
        ['比例测量', v => $t`${v.N} 位在这里只有约 ${f(v.bits, 1)} 位经得起温度变化。电桥场合让激励兼作基准，这一项就消掉了。`],
        ['其他场合', '测绝对电压时只能选低温漂基准，或定期对已知值校准。']
      ],
      way: '把基准误差换算成 LSB，和分辨率直接比较。',
      trap: '买了 16 位 ADC，基准随便用电源电压。'
    },
    {
      id: 'loop', lv: 2, kp: ['4–20 mA电流环'], t: '4–20 mA 电流环',
      vars: { Rs: [250, 150, 250], Um: [3, 1.8, 2], FS: [10, 100, 16], Vs: [24, 24, 18], Vm: [12, 10, 10] },
      calc: v => { const I = v.Um / v.Rs * 1000; return { I, val: (I - 4) / 16 * v.FS, Rmax: (v.Vs - v.Vm) / 0.02 - v.Rs, lo: 0.004 * v.Rs, hi: 0.02 * v.Rs }; },
      stem: v => $t`压力变送器量程 0～${v.FS} bar，两线制 4～20 mA 输出，工作时两端至少要 ${v.Vm} V。回路电源 ${v.Vs} V，接收端取样电阻 ${v.Rs} Ω，读到电压 ${v.Um} V。求电流、压力，以及线路总电阻最大允许多少。`,
      fig: (el, v) => Fig.hl(el, loopSpec({ Vs: v.Vs, rw: '', Rs: v.Rs + ' Ω' }), [['Rs'], ['Rs', 'X'], ['V', 'X', 'Rs'], ['Rw']]),
      ask: [
        { l: 'I =', a: v => v.I, u: 'mA' },
        { l: $t('压力') + ' =', a: v => v.val, u: 'bar' },
        { l: $t('线电阻上限') + ' =', a: v => v.Rmax, u: 'Ω' },
        { q: '线路变长、电阻变大（仍在上限内），接收端读数', o: ['不变：变送器控制的是电流', '按比例变小', '变大'], a: 0, why: ['', '那是电压传输的问题。', '电流由变送器决定。'] },
        { q: '零点用 4 mA 而不是 0 mA 的好处', o: ['读到接近 0 就知道断线或没电，4 mA 还能给两线制变送器供电', '功耗更低', '分辨率提高一倍'], a: 0, why: ['', '有静态电流，功耗并不更低。', '反而只用了 16 mA 的跨度。'] }
      ],
      hint: ['I = U/R_s；4 mA 对应 0，20 mA 对应满量程。'],
      sol: [
        ['电流', v => $t`<span class="f">I = ${v.Um} V/${v.Rs} Ω = ${f(v.I, 1)} mA</span>`],
        ['换算', v => $t`<span class="f">p = (${f(v.I, 1)} − 4)/16 × ${v.FS} = ${f(v.val, 2)} bar</span>`],
        ['回路电压预算', v => $t`最大电流 20 mA 时也要给变送器留够电压：<span class="f">R_{线} ≤ (${v.Vs} − ${v.Vm}) V/20 mA − ${v.Rs} Ω = ${f(v.Rmax, 0)} Ω</span>`],
        ['到 ADC', v => $t`取样电压范围 ${f(v.lo, 1)}～${f(v.hi, 1)} V，要在 ADC 量程内；超出时换更小的 R_s 或分压。`]
      ],
      way: '电流环：先看电流换算，再做电压预算。',
      trap: '把 0 mA 当成读数为 0。'
    },
    {
      id: 'dac', lv: 2, kp: ['R-2R DAC', 'RS-485差分总线'], t: '把数字送出去：DAC 和 485',
      vars: { N: [8, 10, 4], Vr: [5, 3.3, 3.3], D: [180, 700, 11], Rk: [10, 10, 10], RL: [100, 47, 22] },
      calc: v => { const u = v.Vr * v.D / Math.pow(2, v.N); return { lsb: v.Vr / Math.pow(2, v.N) * 1000, u, ul: u * v.RL / (v.RL + v.Rk) }; },
      stem: v => $t`① ${v.N} 位 R-2R DAC，参考 ${v.Vr} V，R = ${v.Rk} kΩ，输入码 ${v.D}。求 1 LSB、空载输出，以及直接接 ${v.RL} kΩ 负载时的输出。② 同一块板子用 RS-485 把数据送到 200 m 外。`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.hl(d, ladder(), [['B0', 'B1', 'B2', 'B3'], ['B3'], ['S0', 'S1', 'S2', 'D0', 'D1', 'D2', 'D3'], []]),
        d => Fig.cv(d, 24, c => U.text(c.ctx, '图示为 4 位结构，位数多时照样往下接', c.w / 2, 12, C.mut, 'center', 11))
      ]),
      ask: [
        { l: '1 LSB =', a: v => v.lsb, u: 'mV' },
        { l: $t('空载') + ' U_o =', a: v => v.u, u: 'V' },
        { l: $t('带载') + ' U_o =', a: v => v.ul, u: 'V' },
        { q: 'R-2R 结构比"加权电阻"结构好做，是因为', o: ['只用两种阻值，容易匹配', '不需要开关', '电阻总数更少'], a: 0, why: ['', '每一位仍要开关。', '电阻个数反而更多。'] },
        { q: 'RS-485 长线末端加 120 Ω 终端电阻，目的是', o: ['匹配电缆特性阻抗，减小反射', '给接收器供电', '提高共模电压'], a: 0, why: ['', '它不供电。', '与共模无关。'] },
        { q: '两根线上同时叠了 3 V 干扰，差分幅度仍有 0.8 V。接收器（阈值 ±200 mV，共模范围 −7～+12 V）', o: ['能正确接收', '不能，干扰太大'], a: 0, why: ['', '只看两线之差，3 V 共模仍在范围内。'] }
      ],
      hint: ['R-2R 的输出电阻就等于 R。'],
      sol: [
        ['步长', v => $t`<span class="f">1 LSB = ${v.Vr} V/2^{${v.N}} = ${f(v.lsb, 2)} mV</span>`],
        ['空载', v => $t`<span class="f">U_o = V_{ref}·D/2^N = ${v.Vr} × ${v.D}/${Math.pow(2, v.N)} = ${f(v.u, 3)} V</span>最高位权重最大，是参考的一半。`],
        ['带载', v => $t`网络等效为电压源串联 R：<span class="f">U_o′ = ${f(v.u, 3)} × ${v.RL}/(${v.RL} + ${v.Rk}) = ${f(v.ul, 3)} V</span>所以后面要接运放跟随器。`],
        ['485', '差分接收看 A−B，两线同时受到的干扰抵消；双绞线让两根线受扰尽量一样，两端终端电阻抑制反射。']
      ],
      way: 'DAC 输出看成戴维南等效；差分总线看差模和共模两个范围。',
      trap: 'DAC 直接带负载，以为输出还是算出来的值。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'design', lv: 3, kp: ['位数与有效分辨力', '满量程与增益', '量化与LSB', '工频干扰与低通'], t: '选几位的 ADC，平均几次',
      vars: { M: [5, 2, 10], dm: [2, 0.5, 5], fs: [20, 10, 30], G: [150, 300, 100], np: [24, 5, 30] },
      calc: v => { const du = v.fs * v.dm / (v.M * 1000) * 1000; return { du, N: Math.ceil(Math.log2(3.3 / v.G / (du * 1e-6))), k: Math.ceil(Math.pow(v.np / du, 2) - 1e-9), nf: Math.log2(v.fs * 1000 / v.np), codes: v.M * 1000 / v.dm }; },
      stem: v => $t`设计一台秤：量程 ${v.M} kg，要求分辨 ${v.dm} g。传感器满量程 ${v.fs} mV，仪放增益 ${v.G}，ADC 参考 3.3 V。实测噪声折算到传感器端约 ${v.np} µV（峰峰值，近似白噪声）。`,
      fig: (el, v) => Fig.stack(el, [
        d => chain(d, i => [[0], [3], [2, 3], [2, 3]][i] || []),
        d => plot(d, { h: 180, frame: { xr: [1, 64], yr: [0, v.np * 1.15], xlog: true, xlabel: '平均次数', ylabel: '噪声 / µV' }, draw: (x, F, i) => { if (i >= 2) Fig.logcurve(x, F, k => v.np / Math.sqrt(k), 1, 64, C.blue, 2.4); U.hline(x, F, v.du, C.red, [5, 4], 1.6); U.text(x, $t`要分辨的 ${f(v.du, 2)} µV`, F.box.x + F.box.w - 4, F.Y(v.du) - 9, C.red, 'right', 11); if (i >= 2) U.dot(x, F, v.k, v.np / Math.sqrt(v.k), C.blue, 5); } })
      ]),
      ask: [
        { l: $t('要分辨的电压') + ' =', a: v => v.du, u: 'µV' },
        { l: $t('ADC 最少位数') + ' =', a: v => v.N, u: '', abs: 0.1 },
        { l: $t('最少平均次数') + ' =', a: v => v.k, u: '', abs: 0.1 },
        { l: $t('单次无噪声位数') + ' ≈', a: v => v.nf, u: '', tol: 0.03 },
        { q: '平均的代价是', o: ['输出更新变慢', '增益变小', '需要更高的参考电压'], a: 0, why: ['', '平均不改变增益。', '与参考无关。'] },
        { q: '还有哪条路能降低噪声影响', o: ['限制带宽（模拟或数字低通），选低噪声仪放并优化走线和屏蔽', '把 ADC 换到 24 位就行', '把增益降到 1'], a: 0, why: ['', '噪声在前端，位数再高也只是量噪声。', '信号会淹没在 ADC 自身误差里。'] }
      ],
      hint: ['所有量折算到传感器端；平均 k 次白噪声降为 1/√k。'],
      sol: [
        ['目标', v => $t`<span class="f">Δu = ${v.fs} mV × ${v.dm}/${f(v.M * 1000, 0)} = ${f(v.du, 2)} µV</span>即全量程分成 ${f(v.codes, 0)} 份。`],
        ['位数', v => $t`要求 LSB 折算值不大于它：<span class="f">3.3 V/(${v.G} × 2^N) ≤ ${f(v.du, 2)} µV，N ≥ ${v.N}</span>实际常多留 2 位以上。`],
        ['噪声', v => $t`噪声 ${v.np} µV 大于目标，需要平均：<span class="f">${v.np}/√k ≤ ${f(v.du, 2)}，k ≥ ${v.k}</span>`],
        ['无噪声位数', v => $t`<span class="f">log_2(${v.fs} mV/${v.np} µV) = ${f(v.nf, 1)} 位</span>单次读数里比这更细的位在跳动。`],
        ['整体', '再核对基准漂移、失调漂移和响应时间；任何一项超过目标，加位数都没用。']
      ],
      way: '指标 → 传感器端电压 → 位数、噪声、漂移逐项过关。',
      trap: '只按 2^N ≥ 份数来选 ADC。'
    },
    {
      id: 'fault', lv: 3, kp: ['信号链故障排查', '信号调理链的组成与顺序', '采样与混叠', '零点失调与余量'], t: '读数不对，先查哪一级',
      vars: { fr: [49, 51, 48] },
      calc: v => ({ b: Math.abs(50 - v.fr) }),
      stem: v => $t`一台秤：电桥 → 仪放 → RC 低通 → 12 位 ADC。下面是几种现象，判断最可能的原因。另外，软件每秒读 ${v.fr} 次，读数里有缓慢的周期起伏。`,
      fig: el => chain(el, i => [[0, 1], [1], [2, 3], [1, 2, 3]][i] || []),
      ask: [
        { l: $t('50 Hz 干扰造成的起伏频率') + ' =', a: v => v.b, u: 'Hz' },
        { q: '码值一直是 4095（满码）', o: ['仪放输出顶到电源轨：电桥某线断开或接反、R_G 太小', '抗混叠电容容量偏大', 'ADC 位数不够'], a: 0, why: ['', '那只会让响应变慢。', '位数不够只是台阶粗。'] },
        { q: '空秤读数很大，手靠近传感器线就跳', o: ['某根信号线虚接，仪放输入悬空拾取工频', '基准温漂', '软件平均次数太多'], a: 0, why: ['', '温漂很慢，和手靠近无关。', '平均只会更稳。'] },
        { q: '开机后读数随机壳温度慢慢爬', o: ['零点和增益的温漂（仪放、电阻、基准）', '混叠', '量化误差'], a: 0, why: ['', '混叠是周期性起伏。', '量化误差不超过一个码。'] },
        { q: '排查的第一步', o: ['量电源、激励和基准，再从电桥输出逐级量到 ADC 输入', '先换 ADC', '先改软件滤波系数'], a: 0, why: ['', '没定位就换件，代价大。', '可能把硬件故障藏起来。'] },
        { q: '短接仪放两个输入端（并接到合适的共模电位）后读数正常稳定，说明', o: ['问题在电桥和接线一侧', '问题在 ADC', '问题在软件'], a: 0, why: ['', '后级这时工作正常。', '软件处理正常数据没有问题。'] }
      ],
      hint: ['用"替换已知输入"把链分成两半。'],
      sol: [
        ['起伏频率', v => $t`工频按采样率折叠：<span class="f">|50 − ${v.fr}| = ${f(v.b, 0)} Hz</span>把读取周期改成工频周期的整数倍（或整周期平均）就消失。`],
        ['满码', '先量仪放两输入端对地电压和两线之差：正常时各约激励的一半，差值几毫伏。'],
        ['跳动和漂移', '快的跳动看接线、屏蔽和接地；慢的爬行看温度，做零点校准。'],
        ['二分法', '短接输入、接入已知电压、在低通前后分别测量，每次排除一半。']
      ],
      way: '电源和基准 → 传感器 → 放大 → 滤波 → ADC，一级一个判据。',
      trap: '直接在软件里加大平均，把硬件故障盖住。'
    }
  ]);
})();
