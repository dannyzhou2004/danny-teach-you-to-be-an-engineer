/* 第 9 章 频率响应 */
(function () {
  const f = U.f, C = U.C, k = x => x * 1e3, par = (a, b) => a * b / (a + b), lg = Math.log10, TAU = 2 * Math.PI;

  Course.chapter({
    id: 'ch9', n: 9, t: '频率响应', de: 'Frequenzgang', s: '截止频率、波特图、密勒效应、增益带宽积',
    h: '太慢和太快都放大不动',
    lede: ['每个电容和它看到的电阻组成一个高通或低通，频率就是 1/(2πRC)。会找这个电阻，这一章就过了大半。', '慢信号被串着的电容挡住，快信号从并着的小电容漏掉。先分清是哪一头的问题。'],
    learn: '../index.html#ch9',
    kp: ['通频带和截止频率', 'RC 低通和高通', '波特图', '耦合电容和下限频率', '旁路电容和下限频率', '晶体管高频参数', '密勒效应和上限频率', '增益带宽积', '多级放大的频带', '方波测试'],
    sum: '低频看耦合和旁路电容，高频看结电容；共射级的上限频率主要由密勒电容决定，增益和带宽此消彼长。',
    sumS: '电容串着挡慢的，并着漏快的；放得越大，能放的快慢范围越窄。',
    cheat: [
      ['f = 1 / (2πRC)，R 是从电容两端看进去的电阻', '时间常数法'],
      ['−3 dB 处幅值为中频的 1/√2，相移再变 ±45°', 'Grenzfrequenz'],
      ['波特图斜率 ±20 dB/十倍频（每个电容一个）', 'dB/Dekade'],
      ['g_m = I_{CQ}/U_T，r_{b′e} = β/g_m，f_T = g_m / [2π(C_π + C_μ)]', ''],
      ['C_M = (1 + g_m·R_L′)·C_μ', 'Miller-Effekt'],
      ['f_H = 1 / [2π·(r_{b′e} ∥ (r_{bb′} + R_s))·(C_π + C_M)]', '忽略 R_b'],
      ['多级：f_L ≈ 1.1·√(Σf_{Li}²)，1/f_H ≈ 1.1·√(Σ1/f_{Hi}²)', ''],
      ['t_r ≈ 0.35 / f_H，平顶下垂 δ ≈ π·f_L / f_{sq}', '方波测试']
    ]
  });

  /* ---------- 图 ---------- */
  const logPts = (a, b, fn, n) => { const out = []; n = n || 240; for (let i = 0; i <= n; i++) { const x = Math.pow(10, lg(a) + (lg(b) - lg(a)) * i / n); out.push([x, fn(x)]); } return out; };
  const band = (Am, fL, fH) => x => Am - (fL ? 10 * lg(1 + (fL / x) ** 2) : 0) - (fH ? 10 * lg(1 + (x / fH) ** 2) : 0);
  const fHz = v => v >= 1e6 ? +(v / 1e6).toPrecision(3) + ' MHz' : v >= 1e3 ? +(v / 1e3).toPrecision(3) + ' kHz' : +v.toPrecision(3) + ' Hz';
  /* 波特图：o = { xr, yr, ylabel, h, curves(i) → [{fn, color, dash}], marks(x, F, i) } */
  const bode = (el, o) => {
    const xt = [], a = Math.ceil(lg(o.xr[0])), b = Math.floor(lg(o.xr[1])), step = b - a > 5 ? 2 : 1;
    for (let e = a; e <= b; e += step) xt.push(Math.pow(10, e));
    return Fig.plot(el, {
      h: o.h || 230, xr: o.xr, yr: o.yr, xlog: true, xticks: xt, yticks: o.yticks, fx: Fig.pow10, xlabel: 'f / Hz', ylabel: o.ylabel || '20lg|A| / dB', left: 46,
      draw(x, F, i) {
        F.clip(); o.curves(i).forEach(c => U.path(x, F, logPts(o.xr[0], o.xr[1], c.fn), c.color, c.w || 2.4, c.dash)); F.unclip();
        if (o.marks) o.marks(x, F, i);
      }
    });
  };

  const regionFig = (el, v) => bode(el, {
    xr: [0.1, 1e8], yr: [0, 58], curves: () => [{ fn: band(40, 20, 2e5), color: C.blue }],
    marks(x, F, i) {
      U.hline(x, F, 37, C.mut, [4, 3], 1.5);
      Fig.tag(x, '中频段', F.X(2e3), F.Y(46), C.ink, 'center');
      if (i >= 0) Fig.tag(x, '低频段', F.X(0.7), F.Y(10), C.red, 'center');
      if (i >= 1) Fig.tag(x, '高频段', F.X(1.2e7), F.Y(10), C.red, 'center');
      if (i >= 2) { U.dot(x, F, 20, 37, C.gold, 5); U.dot(x, F, 2e5, 37, C.gold, 5); Fig.tag(x, 'f_L', F.X(20), F.Y(30), C.gold, 'center'); Fig.tag(x, 'f_H', F.X(2e5), F.Y(30), C.gold, 'center'); Fig.tag(x, '−3 dB', F.X(2e3), F.Y(32), C.mut, 'center'); }
    }
  });

  const rcSch = (el, v) => {
    const S = Sch(el, { w: 19, h: 10.5, min: 13, color: false, dots: false, gnd: [[3, 9]], wires: [[[3, 3], [5, 3]], [[10, 3], [16, 3]], [[3, 9], [16, 9]]],
      parts: [{ id: 'ui', k: 'V', at: [3, 3, 3, 9], l: 'u_i', txt: '', v: 1, side: -1 }, { id: 'R', k: 'R', at: [5, 3, 10, 3], l: 'R', txt: v.R + ' kΩ', v: k(v.R) },
        { id: 'C', k: 'C', at: [12, 3, 12, 9], l: 'C', txt: v.C + ' nF', v: v.C * 1e-9 }, { id: 'o', k: 'O', at: [16, 3, 16, 9], l: 'u_o', txt: '' }] });
    return { step: i => S.light(i === 0 ? ['R', 'C'] : []) };
  };
  const rcFig = (el, v) => {
    const fH = v.fH * 1000;
    return Fig.stack(el, [
      d => rcSch(d, v),
      d => bode(d, {
        h: 200, xr: [100, 1e6], yr: [-45, 14], yticks: [-40, -20, 0],
        curves: () => [{ fn: band(0, 0, fH), color: C.blue }],
        marks(x, F, i) { if (i >= 0) { U.vline(x, F, fH, C.gold, [4, 3], 1.5); Fig.tag(x, 'f_H = ' + fHz(fH), F.X(fH), F.Y(-32), C.gold, 'center'); } if (i >= 1) U.dot(x, F, fH, -3.01, C.red, 5); if (i >= 2) { U.dot(x, F, 10 * fH, -20.04, C.red, 5); Fig.tag(x, '−20 dB', F.X(10 * fH) - 9, F.Y(-22), C.red, 'right'); } }
      })
    ]);
  };

  const readFig = (el, v) => {
    const fL = v.fL, fH = v.fH * 1000;
    return bode(el, {
      h: 250, xr: [1, 1e8], yr: [0, v.Am + 18], curves: () => [{ fn: band(v.Am, fL, fH), color: C.blue }],
      marks(x, F, i) {
        U.hline(x, F, v.Am - 3, C.mut, [4, 3], 1.5);
        Fig.tag(x, v.Am + ' dB', F.X(Math.sqrt(fL * fH)), F.Y(v.Am + 7), C.ink, 'center');
        U.dot(x, F, fL, v.Am - 3, C.gold, 5); U.dot(x, F, fH, v.Am - 3, C.gold, 5);
        Fig.tag(x, fHz(fL), F.X(fL) + 8, F.Y(v.Am - 11), C.gold); Fig.tag(x, fHz(fH), F.X(fH) - 8, F.Y(v.Am - 11), C.gold, 'right');
        if (i >= 2) { U.dot(x, F, fH * 10, v.Am - 20, C.red, 5); Fig.tag(x, f(v.Am - 20, 0) + ' dB', F.X(fH * 10) - 8, F.Y(v.Am - 24), C.red, 'right'); }
      }
    });
  };

  const cplSch = (el, v, out) => {
    if (!out) return Sch(el, { w: 19, h: 11, min: 13, color: false, dots: false, gnd: [[3, 9.5]], wires: [[[3, 9.5], [15, 9.5]]],
      parts: [{ id: 'us', k: 'V', at: [3, 3, 3, 9.5], l: 'u_s', txt: '', v: 1, side: -1 }, { id: 'Rs', k: 'R', at: [3, 3, 8, 3], l: 'R_s', txt: v.Rs + ' kΩ', v: k(v.Rs) },
        { id: 'C1', k: 'C', at: [8, 3, 15, 3], l: 'C_1', txt: '?' }, { id: 'Ri', k: 'R', at: [15, 3, 15, 9.5], l: 'R_i', txt: v.Ri + ' kΩ', v: k(v.Ri) }] });
    return Sch(el, { w: 19, h: 11, min: 13, color: false, dots: false, gnd: [[3, 9.5]], wires: [[[3, 3], [7, 3]], [[3, 9.5], [15, 9.5]]],
      parts: [{ id: 'ic', k: 'I', at: [3, 3, 3, 9.5], l: 'i_c', txt: '', v: 1e-3, side: -1 }, { id: 'Rc', k: 'R', at: [7, 3, 7, 9.5], l: 'R_c', txt: v.Rc + ' kΩ', v: k(v.Rc) },
        { id: 'C2', k: 'C', at: [7, 3, 15, 3], l: 'C_2', txt: v.C2 + ' µF' }, { id: 'RL', k: 'R', at: [15, 3, 15, 9.5], l: 'R_L', txt: v.RL + ' kΩ', v: k(v.RL) }] });
  };
  const cplFig = (el, v) => Fig.views(el, i => i === 2 ? 'out' : 'in', (key, box) => {
    const S = cplSch(box, v, key === 'out');
    return { step: i => { if (key === 'in' && i >= 1) S.label('C1', '≥ ' + f(v.C1, 2) + ' µF'); S.light(i < 0 ? [] : key === 'out' ? ['Rc', 'C2', 'RL'] : ['Rs', 'C1', 'Ri']); } };
  });

  const bypFig = (el, v) => {
    const curve = Ce => { const fz = 1 / (TAU * v.Re * 1000 * Ce * 1e-6), fp = 1 / (TAU * v.Req * Ce * 1e-6); return x => 10 * lg((x * x + fz * fz) / (x * x + fp * fp)); };
    return bode(el, {
      h: 240, xr: [0.1, 1e5], yr: [-48, 16], yticks: [-40, -20, 0], ylabel: '相对中频增益 / dB',
      curves: i => (i >= 2 ? [{ fn: curve(v.Ce), color: C.mut, dash: [5, 3], w: 2 }, { fn: curve(v.C20 * 1.0), color: C.blue }] : [{ fn: curve(v.Ce), color: C.blue }]),
      marks(x, F, i) {
        U.hline(x, F, -3, C.mut, [4, 3], 1.2);
        if (i >= 1 && i < 2) { U.dot(x, F, v.fL, -3, C.gold, 5); Fig.tag(x, fHz(v.fL), F.X(v.fL) + 9, F.Y(-9), C.gold); }
        if (i >= 2) { U.dot(x, F, 20, -3, C.gold, 5); Fig.tag(x, '20 Hz', F.X(20), F.Y(6), C.gold, 'center'); }
      }
    });
  };

  const hpSch = (el, v, miller) => {
    const parts = [{ id: 'us', k: 'V', at: [3.5, 4, 3.5, 11], l: 'u_s', txt: '', v: 1, side: -1 }, { id: 'Rs', k: 'R', at: [3.5, 4, 7.5, 4], l: 'R_s' }, { id: 'rbb', k: 'R', at: [8.5, 4, 12.5, 4], l: 'r_{bb′}' },
      { id: 'rbe', k: 'R', at: [14, 4, 14, 11], l: 'r_{b′e}', side: -1 }, { id: 'Cp', k: 'C', at: [18, 4, 18, 11], l: 'C_π', side: -1 },
      { id: 'G', k: 'I', at: [25.5, 4, 25.5, 11], l: 'g_m u', txt: '', v: 1e-3, side: -1 }, { id: 'RL', k: 'R', at: [28.5, 4, 28.5, 11], l: 'R_L′', side: -1 }];
    const wires = [[[7.5, 4], [8.5, 4]], [[3.5, 11], [28.5, 11]], [[25.5, 4], [28.5, 4]]];
    if (miller) { parts.push({ id: 'CM', k: 'C', at: [22, 4, 22, 11], l: 'C_M', side: -1 }); wires.push([[12.5, 4], [22, 4]]); }
    else { parts.push({ id: 'Cmu', k: 'C', at: [19.5, 4, 25.5, 4], l: 'C_μ' }); wires.push([[12.5, 4], [19.5, 4]]); }
    return Sch(el, { w: 30.5, h: 12.5, min: 9.6, color: false, dots: false, gnd: [[8.5, 11]], wires, parts });
  };
  const milFig = (el, v) => Fig.views(el, i => i >= 1 ? 'm' : 'o', (key, box) => {
    const S = hpSch(box, v, key === 'm');
    return { step: i => S.light(key === 'm' ? (i >= 2 ? ['Rs', 'rbb', 'rbe', 'Cp', 'CM'] : ['CM']) : (i === 0 ? ['Cmu'] : [])) };
  });

  const stageFig = (el, v) => {
    const fH = v.fH1 * 1000, one = band(v.A1, v.fL1, fH), all = x => v.n * (one(x) - v.A1) + v.At;
    return bode(el, {
      h: 250, xr: [1, 1e8], yr: [0, v.At + 18], curves: i => [{ fn: one, color: C.mut, dash: [5, 3], w: 2 }].concat(i >= 0 ? [{ fn: all, color: C.blue }] : []),
      marks(x, F, i) {
        const mid = Math.sqrt(v.fL1 * fH);
        Fig.tag(x, '单级', F.X(mid), F.Y(v.A1 + 6), C.mut, 'center');
        if (i >= 0) Fig.tag(x, $t`${v.n} 级 ${v.At} dB`, F.X(mid), F.Y(v.At + 7), C.blue, 'center');
        if (i >= 2) { U.dot(x, F, v.fL, v.At - 3, C.gold, 5); U.dot(x, F, v.fH * 1000, v.At - 3, C.gold, 5); }
      }
    });
  };

  const sqFig = (el, v) => Fig.stack(el, [
    d => Fig.plot(d, {
      h: 170, xr: [-0.5, 3], yr: [0, 1.45], xlabel: 't / t_r', ylabel: 'u_o', xticks: [0, 1, 2, 3], yticks: [0, 0.1, 0.9, 1], left: 40,
      draw(x, F, i) {
        const y = t => t < 0 ? 0 : 1 - Math.exp(-2.2 * t);
        F.clip(); U.hline(x, F, 0.1, C.mut, [4, 3], 1); U.hline(x, F, 0.9, C.mut, [4, 3], 1); U.path(x, F, Fig.pts(-0.5, 3, y, 300), C.blue, 2.4); F.unclip();
        const a = 0.048, b = 1.047; U.dot(x, F, a, 0.1, C.gold, 4); U.dot(x, F, b, 0.9, C.gold, 4);
        if (i >= 0) { U.vline(x, F, a, C.gold, [3, 3], 1); U.vline(x, F, b, C.gold, [3, 3], 1); Fig.tag(x, 't_r = ' + v.tr + ' ns', F.X(1.2), F.Y(0.45), C.gold); }
        Fig.tag(x, '上升沿（放大看）', F.X(2.95), F.Y(1.28), C.ink, 'right');
      }
    }),
    d => Fig.plot(d, {
      h: 170, xr: [0, 2], yr: [-1.3, 1.7], xlabel: 't / T', ylabel: 'u_o', xticks: [0, 0.5, 1, 1.5, 2], yticks: [-1, 0, 1], left: 40,
      draw(x, F, i) {
        const dr = 0.22, y = t => { const p = t % 1; return (p < 0.5 ? 1 : -1) * (1 - dr * (p % 0.5) / 0.5); };
        const pts = []; for (let n = 0; n < 4; n++) { const a = n * 0.5, s = n % 2 ? -1 : 1; pts.push([a, s], [a + 0.5, s * (1 - dr)]); }
        F.clip(); U.path(x, F, pts, C.blue, 2.4); F.unclip();
        if (i >= 1) Fig.tag(x, $t`平顶下垂 ${v.d} %（画得夸张）`, F.X(1.97), F.Y(1.4), C.red, 'right');
      }
    })
  ]);

  const dsnFig = (el, v) => bode(el, {
    h: 250, xr: [1e3, 1e8], yr: [0, 58],
    curves: i => [{ fn: band(20 * lg(v.A1), 0, v.fH1 * 1e6), color: C.blue }].concat(i >= 1 ? [{ fn: band(20 * lg(v.A2), 0, v.fH2 * 1e6), color: C.red }] : [], i >= 3 ? [{ fn: band(20 * lg(v.A1), 0, v.fC * 1e6), color: C.gold, dash: [6, 3] }] : []),
    marks(x, F, i) {
      Fig.tag(x, 'R_L′ = ' + v.RL + ' kΩ', F.X(1.4e3), F.Y(20 * lg(v.A1) + 7), C.blue);
      if (i >= 1) Fig.tag(x, $t`R_L′ 减半`, F.X(1.4e3), F.Y(20 * lg(v.A2) - 8), C.red);
      if (i >= 3) Fig.tag(x, $t('共射-共基'), F.X(9e7), F.Y(20 * lg(v.A1) + 7), C.gold, 'right');
    }
  });

  const faultFig = (el, v) => bode(el, {
    h: 240, xr: [1, 1e8], yr: [-4, 58],
    curves: i => {
      const ok = { fn: band(40, 20, 5e5), color: C.blue }, bad = [null, band(40, 200, 5e5), band(6, 0, 4e6), band(40, 20, 5e4)][i + 1];
      return bad ? [{ ...ok, dash: [5, 3], w: 1.8 }, { fn: bad, color: C.red }] : [ok];
    },
    marks(x, F, i) { if (i < 3) Fig.tag(x, ['正常', 'A', 'B', 'C'][i + 1] || '', F.X(3e3), F.Y(i === 1 ? 14 : 48), i < 0 ? C.blue : C.red, 'center'); else Fig.tag(x, 'D：和放大器本身无关', F.X(3e3), F.Y(48), C.red, 'center'); }
  });

  /* ---------- 题 ---------- */
  const miller = (I, be, rbb, Rs, RL, Cpi, Cmu) => {
    const gm = I / 26 * 1000, rb = be / gm, R = par(rb * 1000, rbb + Rs), CM = (1 + gm * RL) * Cmu, fH = 1 / (TAU * R * (Cpi + CM) * 1e-12) / 1e6;
    return { gm, rb, R, CM, fH, A: rb * 1000 / (Rs + rbb + rb * 1000) * gm * RL };
  };

  Drill.add('ch9', [
    {
      id: 'why', lv: 1, kp: ['通频带和截止频率'], t: '增益为什么两头掉下来',
      stem: '图中是某阻容耦合共射放大电路的幅频特性。',
      fig: regionFig,
      ask: [
        { q: '低频段增益下降，原因是', o: ['耦合电容和旁路电容的容抗变大', '晶体管结电容的容抗变小', '晶体管的 β 在低频时变为零'], a: 0, why: ['', '结电容在低频时容抗极大，相当于开路，没有影响。', 'β 在低频时就是它的标称值。'] },
        { q: '高频段增益下降，原因是', o: ['结电容和分布电容把信号旁路', '耦合电容变成开路', '直流工作点漂移'], a: 0, why: ['', '频率越高，耦合电容越接近短路。', '工作点和信号频率无关。'] },
        { q: '在上、下限频率处，电压增益是中频增益的', o: ['0.707 倍（−3 dB）', '0.5 倍（−6 dB）', '0.1 倍（−20 dB）'], a: 0, why: ['', '功率降到一半，电压降到 1/√2。', '那是离截止频率约 10 倍远的地方。'] },
        { q: '直接耦合放大电路的下限频率', o: ['为 0，能放大直流', '和阻容耦合一样', '比阻容耦合高'], a: 0, why: ['', '它的信号通路上没有电容。', '没有电容挡直流。'] }
      ],
      hint: ['串在信号路上的电容影响低频，并在信号和地之间的电容影响高频。'],
      sol: [
        ['低频', '耦合电容串在信号路上，容抗 1/(2πfC) 随频率降低而增大，信号分压损失变大。'],
        ['高频', '结电容、布线电容并在信号和地之间，频率越高容抗越小，信号被分走。'],
        ['截止频率', '增益降到中频的 1/√2 的两个频率 f_L、f_H，之间的宽度 f_H − f_L 叫通频带。'],
        ['设计含义', '要放大的信号频率应整个落在通频带里，并且离两端留出余量。']
      ],
      chk: '心电信号只有零点几赫兹到一百多赫兹，对它来说关键是 f_L；视频信号则关键是 f_H。',
      way: '先问信号占哪一段频率，再问放大器在那一段平不平。',
      trap: '以为低频增益下降是晶体管"反应慢"。'
    },
    {
      id: 'rc', lv: 1, kp: ['RC 低通和高通', '波特图'], t: '一个 RC 低通的三个数',
      vars: { R: [1.6, 10, 4.7], C: [10, 1.5, 3.3] },
      calc: v => ({ fH: 1000 / (TAU * v.R * v.C) }),
      stem: v => $t`RC 低通：R = ${v.R} kΩ，C = ${v.C} nF。求上限频率 f_H、该频率处的电压传输比和相移，以及 10f_H 处比低频时衰减多少。`,
      fig: rcFig,
      ask: [{ l: 'f_H =', a: v => v.fH, u: 'kHz' }, { l: '|A(f_H)| =', a: () => Math.SQRT1_2, u: '' }, { l: $t('相移') + ' φ =', a: () => -45, u: '°' }, { l: $t('10f_H 处衰减') + ' =', a: () => 20.04, u: 'dB', abs: 0.2 },
        { q: '把 R 和 C 的位置对调，电路变成', o: ['高通，转折频率相同', '高通，转折频率减半', '仍是低通'], a: 0, why: ['', '时间常数 RC 没有变。', '电容串在信号路上，挡住低频。'] }],
      hint: ['f_H = 1/(2πRC)。', '|A| = 1/√(1 + (f/f_H)²)。'],
      sol: [
        ['时间常数定频率', v => $t`<span class="f">f_H = 1 / (2πRC) = 1 / (2π × ${v.R} kΩ × ${v.C} nF) = ${f(v.fH, 2)} kHz</span>`],
        ['转折点', '此处容抗等于电阻：<span class="f">|A| = 1/√2 ≈ 0.707（−3 dB），φ = −45°</span>'],
        ['远离转折点', v => $t`<span class="f">20lg(1/√(1 + 10²)) = −20.04 dB</span>之后每十倍频再降 20 dB，相位趋向 −90°。`],
        ['对调成高通', '电容串联、电阻对地：低频被挡，转折频率仍是 1/(2πRC)，相位超前。']
      ],
      chk: v => $t`口算：1 kΩ 和 1 µF 对应约 159 Hz。本题 RC = ${f(v.R * v.C, 1)} µs，f_H = 159 kHz / ${f(v.R * v.C, 1)} = ${f(159.15 / (v.R * v.C), 2)} kHz。`,
      way: '记住 1 kΩ × 1 µF → 159 Hz，其余按比例换算。',
      trap: '漏掉 2π，算出来大了约 6 倍。'
    },
    {
      id: 'read', lv: 1, kp: ['波特图', '通频带和截止频率'], t: '从波特图读指标',
      vars: { Am: [40, 34, 46], fL: [20, 100, 50], fH: [200, 1000, 500] },
      calc: v => ({ A: Math.pow(10, v.Am / 20) }),
      stem: v => $t`某反相放大电路的幅频特性如图（中频 ${v.Am} dB，两个 −3 dB 频率为 ${v.fL} Hz 和 ${v.fH} kHz，两端都是一阶下降）。`,
      fig: readFig,
      ask: [{ l: $t('中频增益') + ' |A_{um}| =', a: v => v.A, u: '' }, { l: $t('通频带') + ' ≈', a: v => v.fH, u: 'kHz' }, { l: $t('f = 10f_H 处增益') + ' ≈', a: v => v.Am - 20, u: 'dB', abs: 0.6 },
        { q: '在 f = f_H 处，输出相对输入的相移是', o: ['−225°', '−180°', '−90°'], a: 0, why: ['', '那是中频时反相放大器的相移。', '还要加上反相本身的 −180°。'] }],
      hint: ['dB = 20lg|A|。', '反相放大器中频相移 −180°。'],
      sol: [
        ['中频增益', v => $t`<span class="f">|A_{um}| = 10^{${v.Am}/20} = ${f(v.A, 1)}</span>`],
        ['通频带', v => $t`<span class="f">BW = f_H − f_L = ${v.fH} kHz − ${v.fL} Hz ≈ ${v.fH} kHz</span>`],
        ['十倍频之外', v => $t`过了 f_H 每十倍频降 20 dB：<span class="f">${v.Am} − 20 = ${v.Am - 20} dB</span>`],
        ['相移', '中频 −180°（反相）。到 f_H，RC 低通再贡献 −45°：<span class="f">φ = −180° − 45° = −225°</span>']
      ],
      chk: v => $t`标准式 A = A_{um} / [(1 − j f_L/f)(1 + j f/f_H)]：代入 f = f_H，模为 ${f(v.A / Math.SQRT2, 1)}。`,
      way: '读波特图三个数：平台高度、两个拐点、斜率。',
      trap: '把 40 dB 当成 40 倍。'
    },
    {
      id: 'couple', lv: 2, kp: ['耦合电容和下限频率'], t: '耦合电容要多大',
      vars: { Rs: [0.6, 1, 2], Ri: [1.4, 2, 5], fT: [20, 10, 50], Rc: [3, 4.7, 5.1], RL: [10, 6.8, 6.8], C2: [4.7, 10, 2.2] },
      calc: v => ({ C1: 1000 / (TAU * (v.Rs + v.Ri) * v.fT), fL2: 1000 / (TAU * (v.Rc + v.RL) * v.C2) }),
      stem: v => $t`共射级：信号源内阻 R_s = ${v.Rs} kΩ，输入电阻 R_i = ${v.Ri} kΩ，要求输入耦合电容决定的下限频率不高于 ${v.fT} Hz。输出侧 R_c = ${v.Rc} kΩ，R_L = ${v.RL} kΩ，C_2 = ${v.C2} µF。求 C_1 的最小值和 C_2 决定的下限频率。`,
      fig: cplFig,
      ask: [{ l: 'C_1 ≥', a: v => v.C1, u: 'µF' }, { l: $t('C_2 决定的') + ' f_{L2} =', a: v => v.fL2, u: 'Hz' },
        { q: '两个电容给出的下限频率相差 5 倍以上时，整级的 f_L', o: ['约等于较高的那个', '约等于较低的那个', '等于两者之积'], a: 0, why: ['', '频率一降，先碰到的是较高的那个拐点。', '量纲都不对。'] }],
      hint: ['求某个电容的频率时，其他电容看作短路，信号源置零。', 'C_2 两端看到的是 R_c + R_L。'],
      sol: [
        ['找 C_1 看到的电阻', v => $t`信号源短路后，C_1 两端一边是 R_s、一边是 R_i，串联：<span class="f">R = R_s + R_i = ${f(v.Rs + v.Ri, 1)} kΩ</span>`],
        ['求 C_1', v => $t`<span class="f">C_1 ≥ 1 / (2π·R·f_L) = 1 / (2π × ${f(v.Rs + v.Ri, 1)} kΩ × ${v.fT} Hz) = ${f(v.C1, 2)} µF</span>实际取大一档的标称值；电解电容容差大，余量要留足。`],
        ['C_2', v => $t`<span class="f">f_{L2} = 1 / [2π (R_c + R_L) C_2] = ${f(v.fL2, 2)} Hz</span>`],
        ['谁主导', v => $t`C_1 给出 ${v.fT} Hz，C_2 给出 ${f(v.fL2, 1)} Hz：较高的那个主导。`]
      ],
      chk: '电容加大一倍，对应的 f_L 减半。',
      way: '时间常数法：逐个电容找它看到的电阻。',
      trap: '把 C_1 看到的电阻写成 R_i 或 R_s ∥ R_i。它们是串联关系。'
    },
    {
      id: 'bypass', lv: 2, kp: ['旁路电容和下限频率'], t: '为什么旁路电容要几百微法',
      vars: { Re: [2, 1.5, 1], rbe: [1.6, 2.2, 1.2], Rsp: [0.5, 1, 0.6], be: [100, 80, 120], Ce: [47, 100, 22] },
      calc: v => { const Req = par(v.Re * 1000, (v.rbe + v.Rsp) * 1000 / (1 + v.be)); return { Req, fL: 1 / (TAU * Req * v.Ce * 1e-6), C20: 1 / (TAU * Req * 20) * 1e6 }; },
      stem: v => $t`共射级：R_e = ${v.Re} kΩ，r_{be} = ${v.rbe} kΩ，R_s ∥ R_b = ${v.Rsp} kΩ，β = ${v.be}，发射极旁路电容 C_e = ${v.Ce} µF。求从 C_e 两端看进去的电阻、它决定的下限频率，以及要把该频率降到 20 Hz 需要多大的 C_e。`,
      fig: bypFig,
      ask: [{ l: 'R =', a: v => v.Req, u: 'Ω' }, { l: 'f_L =', a: v => v.fL, u: 'Hz' }, { l: $t('f_L = 20 Hz 时') + ' C_e =', a: v => v.C20, u: 'µF' },
        { q: 'C_e 往往比耦合电容大几十倍，是因为', o: ['从它两端看进去的电阻只有几十欧', '它两端的直流电压高', '发射极电流很小'], a: 0, why: ['', '耐压和容量是两回事。', '发射极电流和集电极电流几乎相等。'] }],
      hint: ['从发射极向里看：基极回路电阻要除以 (1+β)。', '这个电阻再和 R_e 并联。'],
      sol: [
        ['看进去的电阻', v => $t`和射极跟随器的输出电阻一样：<span class="f">R = R_e ∥ [(r_{be} + R_s ∥ R_b) / (1+β)] = ${f(v.Req, 1)} Ω</span>`],
        ['下限频率', v => $t`<span class="f">f_L = 1 / (2π·R·C_e) = 1 / (2π × ${f(v.Req, 1)} Ω × ${v.Ce} µF) = ${f(v.fL, 0)} Hz</span>`],
        ['要到 20 Hz', v => $t`<span class="f">C_e = 1 / (2π × ${f(v.Req, 1)} Ω × 20 Hz) = ${f(v.C20, 0)} µF</span>图中虚线是原来的，实线是换大之后的。`],
        ['更省钱的办法', 'R_e 分成两段，只旁路下面一段：看进去的电阻变大，所需电容变小，增益稳定性和失真也变好，代价是增益降低。']
      ],
      chk: '频率很低时 C_e 相当于开路，增益应退回到约 R_L′/R_e 的水平，图中左端的平台就是它。',
      way: '多电容电路里，看到电阻最小的那个电容通常决定 f_L。',
      trap: '直接用 R_e 算时间常数，结果 f_L 小了上百倍。'
    },
    {
      id: 'miller', lv: 2, kp: ['密勒效应和上限频率', '晶体管高频参数'], t: '几皮法的 C_μ 怎样限制带宽',
      vars: { I: [1, 2, 0.5], be: [100, 120, 150], rbb: [100, 200, 150], Rs: [500, 600, 1000], RL: [2.5, 2, 4], Cpi: [20, 30, 15], Cmu: [2, 3, 1.5] },
      calc: v => { const m = miller(v.I, v.be, v.rbb, v.Rs, v.RL, v.Cpi, v.Cmu); return { ...m, fT: m.gm / 1000 / (TAU * (v.Cpi + v.Cmu) * 1e-12) / 1e6 }; },
      stem: v => $t`共射级：I_{CQ} = ${v.I} mA，β = ${v.be}，r_{bb′} = ${v.rbb} Ω，R_s = ${v.Rs} Ω（R_b 很大），R_L′ = ${v.RL} kΩ，C_π = ${v.Cpi} pF，C_μ = ${v.Cmu} pF，U_T = 26 mV。求 g_m、f_T、密勒电容 C_M、上限频率 f_H 和中频源电压增益的大小。`,
      fig: milFig,
      ask: [{ l: 'g_m =', a: v => v.gm, u: 'mS' }, { l: 'f_T =', a: v => v.fT, u: 'MHz' }, { l: 'C_M =', a: v => v.CM, u: 'pF' }, { l: 'f_H =', a: v => v.fH, u: 'MHz' }, { l: '|A_{usm}| =', a: v => v.A, u: '' },
        { q: '在增益基本不变的前提下提高 f_H，可行的做法是', o: ['减小信号源内阻，例如前面加一级跟随器', '换 C_μ 更大的管子', '加大 R_L′'], a: 0, why: ['', 'C_μ 越大密勒电容越大。', 'R_L′ 加大，密勒电容也跟着变大。'] }],
      hint: ['g_m = I_{CQ}/U_T。', 'C_μ 跨在输入和反相输出之间，折到输入端要乘 (1 + g_m R_L′)。', 'C_π′ 看到的电阻是 r_{b′e} ∥ (r_{bb′} + R_s)。'],
      sol: [
        ['跨导和发射结电阻', v => $t`<span class="f">g_m = ${v.I} mA / 26 mV = ${f(v.gm, 1)} mS，r_{b′e} = β/g_m = ${f(v.rb, 2)} kΩ，f_T = g_m / [2π(C_π + C_μ)] = ${f(v.fT, 0)} MHz</span>`],
        ['密勒折算', v => $t`C_μ 两端的电压变化是输入的 (1 + g_m R_L′) = ${f(1 + v.gm * v.RL, 0)} 倍：<span class="f">C_M = ${f(1 + v.gm * v.RL, 0)} × ${v.Cmu} pF = ${f(v.CM, 0)} pF</span>`],
        ['上限频率', v => $t`输入侧总电容看到的电阻：<span class="f">R = r_{b′e} ∥ (r_{bb′} + R_s) = ${f(v.R, 0)} Ω</span><span class="f">f_H = 1 / [2π·R·(C_π + C_M)] = ${f(v.fH, 2)} MHz</span>`],
        ['中频增益', v => $t`<span class="f">|A_{usm}| = r_{b′e} / (R_s + r_{bb′} + r_{b′e}) × g_m·R_L′ = ${f(v.A, 1)}</span>`],
        ['对比', v => $t`f_H 只有 f_T 的约 ${f(v.fH / v.fT * 100, 1)} %：管子本身很快，是电路接法把它拖慢的。`]
      ],
      chk: v => $t`如果忽略 C_μ 的密勒放大，会算出 ${f(1 / (TAU * v.R * (v.Cpi + v.Cmu) * 1e-12) / 1e6, 1)} MHz，高了很多倍。`,
      way: '高频题四步：g_m、r_{b′e} → C_M → 等效电阻 → f = 1/(2πRC)。',
      trap: '因为 C_μ 数值小就忽略它。'
    },
    {
      id: 'stages', lv: 2, kp: ['多级放大的频带'], t: '串几级之后带宽还剩多少',
      vars: { n: [2, 3, 2], A1: [20, 20, 26], fL1: [100, 50, 20], fH1: [1000, 500, 200] },
      calc: v => ({ At: v.n * v.A1, fL: 1.1 * Math.sqrt(v.n) * v.fL1, fH: v.fH1 / (1.1 * Math.sqrt(v.n)) }),
      stem: v => $t`${v.n} 级完全相同的放大电路级联（级间影响已计入单级指标），单级中频增益 ${v.A1} dB，f_L = ${v.fL1} Hz，f_H = ${v.fH1} kHz。求总中频增益和总的上、下限频率。`,
      fig: stageFig,
      ask: [{ l: $t('总增益') + ' =', a: v => v.At, u: 'dB' }, { l: $t('总') + ' f_L ≈', a: v => v.fL, u: 'Hz', tol: 0.04 }, { l: $t('总') + ' f_H ≈', a: v => v.fH, u: 'kHz', tol: 0.04 },
        { l: $t('单级 f_H 处总增益比中频低') + ' =', a: v => v.n * 3.01, u: 'dB', abs: 0.2 }],
      hint: ['dB 值直接相加。', '在单级的 f_H 处，每一级都掉 3 dB。'],
      sol: [
        ['增益相加', v => $t`<span class="f">${v.n} × ${v.A1} = ${v.At} dB</span>`],
        ['单级截止点上总共掉了多少', v => $t`每级 −3 dB：<span class="f">${v.n} × 3 = ${f(v.n * 3.01, 0)} dB</span>已经超过 3 dB，所以总的 f_H 一定比单级低。`],
        ['估算式', v => $t`<span class="f">f_L ≈ 1.1·√${v.n}·f_{L1} = ${f(v.fL, 0)} Hz</span><span class="f">f_H ≈ f_{H1} / (1.1·√${v.n}) = ${f(v.fH, 0)} kHz</span>`],
        ['精确值', v => $t`相同级联时 f_H = f_{H1}·√(2^{1/n} − 1) = ${f(v.fH1 * Math.sqrt(Math.pow(2, 1 / v.n) - 1), 0)} kHz，和估算很接近。`],
        ['工程含义', '要求总带宽多少，每一级就得做得比它宽；级数越多，单级余量要越大。']
      ],
      chk: '总通频带应比任何一级都窄。',
      way: '多级频带：增益 dB 相加，截止频率用估算式，先想清楚方向（变窄）。',
      trap: '以为总带宽等于最窄那一级的带宽。'
    },
    {
      id: 'square', lv: 3, kp: ['方波测试', '通频带和截止频率'], t: '用一个方波量出上下限频率',
      vars: { tr: [350, 70, 140], d: [6, 3, 10], fB: [20, 20, 10] },
      calc: v => { const ts = 350 / v.fB; return { fH: 350 / v.tr, fL: v.d / 100 * 1000 / Math.PI, ts, ta: Math.sqrt(v.tr * v.tr - ts * ts) }; },
      stem: v => $t`给放大器输入理想方波，示波器（带宽 ${v.fB} MHz）上看到：上升时间 t_r = ${v.tr} ns；换 1 kHz 方波看平顶，下垂 ${v.d} %。求 f_H 和 f_L 的估计值；再扣掉示波器自身的上升时间。`,
      fig: sqFig,
      ask: [{ l: 'f_H ≈', a: v => v.fH, u: 'MHz' }, { l: 'f_L ≈', a: v => v.fL, u: 'Hz' }, { l: $t('示波器自身') + ' t_r =', a: v => v.ts, u: 'ns' }, { l: $t('放大器实际') + ' t_r ≈', a: v => v.ta, u: 'ns', tol: 0.015 },
        { q: '方波边沿出现过冲和振铃，说明', o: ['电路相位裕度不足（或探头补偿过度）', 'f_L 太高', '耦合电容太大'], a: 0, why: ['', 'f_L 影响的是平顶，不是边沿。', '耦合电容大只会让平顶更平。'] }],
      hint: ['t_r ≈ 0.35 / f_H。', '下垂量 δ ≈ π·f_L / f_{sq}。', '上升时间按平方和叠加。'],
      sol: [
        ['边沿看高频', v => $t`<span class="f">f_H ≈ 0.35 / t_r = 0.35 / ${v.tr} ns = ${f(v.fH, 2)} MHz</span>`],
        ['平顶看低频', v => $t`<span class="f">f_L ≈ δ·f_{sq} / π = ${v.d / 100} × 1000 / π = ${f(v.fL, 1)} Hz</span>`],
        ['示波器也有带宽', v => $t`<span class="f">t_{rs} = 0.35 / ${v.fB} MHz = ${f(v.ts, 1)} ns</span><span class="f">t_r(实际) = √(${v.tr}² − ${f(v.ts, 1)}²) = ${f(v.ta, 1)} ns</span>`],
        ['什么时候可以不扣', '示波器带宽是被测带宽的 5 倍以上时，修正不到 2 %。测量前还要先把 10× 探头补偿调平。']
      ],
      chk: '一个方波同时含有高次谐波和很低的成分，所以一张波形就能看出两头。',
      way: '边沿 → f_H，平顶 → f_L，过冲 → 稳定性。',
      trap: '把示波器和探头造成的变形算到放大器头上。'
    },
    {
      id: 'design', lv: 3, kp: ['增益带宽积', '密勒效应和上限频率'], t: '增益和带宽怎么取舍',
      vars: { I: [1, 2, 0.5], RL: [4, 2, 8] },
      calc: v => {
        const a = miller(v.I, 100, 100, 500, v.RL, 20, 2), b = miller(v.I, 100, 100, 500, v.RL / 2, 20, 2);
        return { A1: a.A, fH1: a.fH, A2: b.A, fH2: b.fH, R: a.R, fC: 1 / (TAU * a.R * 24e-12) / 1e6 };
      },
      stem: v => $t`共射级：I_{CQ} = ${v.I} mA，β = 100，r_{bb′} = 100 Ω，R_s = 500 Ω，C_π = 20 pF，C_μ = 2 pF，U_T = 26 mV。比较 (a) R_L′ = ${v.RL} kΩ、(b) R_L′ 减半两种情况；(c) 若改成共射-共基结构（R_L′ 不变，下管的电压增益约为 −1），上限频率约多少？`,
      fig: dsnFig,
      ask: [{ l: '(a) |A_{usm}| =', a: v => v.A1, u: '' }, { l: '(a) f_H =', a: v => v.fH1, u: 'MHz' }, { l: '(b) |A_{usm}| =', a: v => v.A2, u: '' }, { l: '(b) f_H =', a: v => v.fH2, u: 'MHz' }, { l: '(c) f_H ≈', a: v => v.fC, u: 'MHz' },
        { q: '(c) 的代价是', o: ['多一个管子，电源电压余量变小', '增益降为 1', '下限频率大幅升高'], a: 0, why: ['', '总增益由上管的 R_L′ 决定，基本不变。', '和低频电容无关。'] }],
      hint: ['(b) 只是 R_L′ 变了，重新算 C_M。', '共射-共基时下管增益约 −1，C_M ≈ 2C_μ。'],
      sol: [
        ['(a)', v => $t`按密勒折算：<span class="f">|A| = ${f(v.A1, 1)}，f_H = ${f(v.fH1, 2)} MHz</span>`],
        ['(b) R_L′ 减半', v => $t`<span class="f">|A| = ${f(v.A2, 1)}，f_H = ${f(v.fH2, 2)} MHz</span>`],
        ['增益带宽积', v => $t`<span class="f">(a) ${f(v.A1 * v.fH1, 0)} MHz，(b) ${f(v.A2 * v.fH2, 0)} MHz</span>两者很接近：增益减半，带宽差不多翻倍。只改负载电阻是在两者之间交换。`],
        ['(c) 打破这个交换', v => $t`下管负载是共基级很小的输入电阻，增益约 −1，密勒电容只有 2C_μ = 4 pF：<span class="f">f_H ≈ 1 / [2π × ${f(v.R, 0)} Ω × 24 pF] = ${f(v.fC, 1)} MHz</span>增益仍由上面的 R_L′ 决定。（这里忽略了输出端节点自己的极点。）`]
      ],
      chk: '(b) 的带宽应略小于 (a) 的两倍，因为 C_π 那部分不随 R_L′ 变。',
      way: '想要更大的"增益 × 带宽"，要么换 f_T 高、C_μ 小的管子，要么换结构（共基、cascode），要么减小 R_s。',
      trap: '以为带宽和增益精确成反比。只有密勒电容远大于 C_π 时才近似成立。'
    },
    {
      id: 'fault', lv: 3, kp: ['耦合电容和下限频率', '旁路电容和下限频率', '方波测试'], t: '频响不对，毛病在哪',
      stem: '某音频放大级的正常指标：中频增益 40 dB，f_L = 20 Hz，f_H = 500 kHz。维修时测到下面四种异常，各对应什么原因？',
      fig: faultFig,
      ask: (() => { const O = ['输入耦合电容容量偏小', '发射极旁路电容开路', '输出端并上了多余的大电容', '示波器探头补偿没调好'], w = '想想这个原因影响的是哪一段频率。'; return [['A：中频增益和 f_H 正常，f_L 变成 200 Hz', 0], ['B：整个频段增益只剩约 6 dB，f_H 反而变高', 1], ['C：中频增益和 f_L 正常，f_H 只有 50 kHz', 2], ['D：方波平顶前沿有尖峰；探头直接接信号源也一样', 3]].map(([q, a]) => ({ q, o: O, a, why: O.map((_, i) => i === a ? '' : w) })); })(),
      hint: ['只坏低频：查串联电容。只坏高频：查并联电容。整体掉增益：查反馈。'],
      sol: [
        ['A：只有低频变差', 'f_L 升高 10 倍，对应耦合电容只有原值的 1/10：装错了容量，或电解电容干涸。'],
        ['B：增益整体掉、带宽变宽', 'C_e 开路后 R_e 对交流信号也起负反馈：增益退到约 R_L′/R_e，同时频带变宽。'],
        ['C：只有高频变差', '输出节点多了对地电容（长屏蔽线、并错的电容），和输出电阻组成低通。'],
        ['D：问题不在放大器', '直接量信号源也有尖峰，说明是测量系统自己造成的：调探头上的补偿电容，直到方波平顶。']
      ],
      chk: 'B 的现象和增益带宽积一致：增益降了很多，带宽随之变宽。',
      way: '先测频响（或看方波），看坏的是哪一段，再去查对应的电容。',
      trap: '没校准探头就开始换元件。'
    }
  ]);
})();
