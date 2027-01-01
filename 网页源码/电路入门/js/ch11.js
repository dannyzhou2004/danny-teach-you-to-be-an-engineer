/* 第 11 章：三相电路。习题在 d11.js。 */
(window.SOFTSTAT = window.SOFTSTAT || {}).ch11 = {
  'u_A 瞬时值': '甲泵此刻推多高', 'u_B 瞬时值': '乙泵此刻推多高', 'u_C 瞬时值': '丙泵此刻推多高', '三者之和': '三台泵一抵', '相电压': '一台泵两端的水位差', '线电压': '两根出水管之间的水位差', '线电流': '干管里的水流', '相电流': '每条支路里的水流', '中线电流': '公共回水管里的水流', 'A 相实际电压': '甲户分到的水位差', 'B 相实际电压': '乙户分到的水位差', 'C 相实际电压': '丙户分到的水位差', '中性点位移': '公共汇合点抬高多少', '三相总功率': '三路加起来的动力', '第一只表读数': '一号表记的账', '第二只表读数': '二号表记的账', '两表之和': '两笔相加', '功率因数': '干活的占几成'
};
Gloss.add([
  [['三相电源', '三相电'], '三个幅值相等、频率相同、相位互差 120° 的正弦电源组合。', 'Drehstrom, Dreiphasensystem', 'three-phase supply', 11],
  [['相序'], '三相电压依次达到最大值的先后顺序。', 'Phasenfolge', 'phase sequence', 11],
  [['线电压'], '两根相线之间的电压。', 'Außenleiterspannung (verkettete Spannung)', 'line-to-line voltage', 11],
  [['相电压'], '每一相电源或负载两端的电压。', 'Strangspannung', 'phase voltage', 11],
  [['中线', '中性线', '零线'], '连接电源中性点和星形负载中性点的导线。', 'Neutralleiter (Sternpunktleiter)', 'neutral conductor', 11],
  [['星形联结'], '三相的一端接在一个公共点上的接法。', 'Sternschaltung', 'wye (star) connection', 11],
  [['三角形联结'], '三相首尾相接成环的接法。', 'Dreieckschaltung', 'delta connection', 11],
  [['两表法'], '三线制中用两只功率表测三相总有功功率。', 'Zwei-Wattmeter-Methode (Aron-Schaltung)', 'two-wattmeter method', 11]
]);
(function () {
  const { n, R } = DL, RT2 = Math.SQRT2, RT3 = Math.sqrt(3), D2R = Math.PI / 180;
  const ang = (m, a) => ({ re: m * Math.cos(a * D2R), im: m * Math.sin(a * D2R) });
  const sub = (a, b) => ({ re: a.re - b.re, im: a.im - b.im }), mag = z => Math.hypot(z.re, z.im);
  const E = [0, -120, 120];
  /* 星形电阻负载：返回中性点位移、各相实际电压和电流；neu 表示中线接通 */
  const star = (U, r, neu) => {
    const e = E.map(a => ang(U, a)), g = r.map(x => 1 / x), G = g[0] + g[1] + g[2];
    const un = neu ? { re: 0, im: 0 } : { re: e.reduce((s, z, k) => s + z.re * g[k], 0) / G, im: e.reduce((s, z, k) => s + z.im * g[k], 0) / G };
    const u = e.map(z => sub(z, un)), i = u.map((z, k) => ({ re: z.re * g[k], im: z.im * g[k] }));
    const inn = { re: i[0].re + i[1].re + i[2].re, im: i[0].im + i[1].im + i[2].im };
    return { e, un, u, i, inn };
  };

  M3D.story('c11', {
    title: '三相：三台泵错开三分之一拍',
    softHud: true, wide: 1.2,
    cam: { target: [0, 0.6, 0.3], r: 17, th: 0.15, ph: 0.62 },
    steps: [
      { t: '三个电源，依次错开 120°', q: '三个幅值相同、相位各差 120° 的正弦量加起来是多少？',
        g: { q: '任意时刻 u_A + u_B + u_C 等于？', o: ['0', '3 倍相电压', '相电压'], a: 0, why: '三个互成 120° 的相量首尾相接成闭合三角形。' },
        hard: '<p>相电压 10 V。看三根相线的高度轮流起伏，任意时刻三者之和为零。到达峰值的顺序 A→B→C 叫正相序。</p>',
        soft: '<p>三台往复泵排着队出力：甲推到顶，三分之一拍后乙到顶，再后是丙。三个一加总是刚好抵消。</p>',
        k: '对称三相电压之和恒为零。', ks: '三台泵一抵为零。', hl: '120°',
        yt: '三相电源', y: { w: '同样的导线要送更多功率，还要能方便地产生旋转磁场。', d: '三个频率相同、幅值相等、相位差 120° 的电源。', u: '日常：小区进线是三相。工厂：三相异步电动机直接靠它旋转。' } },
      { t: '星形接三个一样的负载', q: '三根回线能不能合成一根，这一根里流多少？',
        g: { q: '对称星形负载的中线电流是？', o: ['0', '一相电流的 3 倍', '一相电流'], a: 0, why: '三个相电流对称，相量和为零。' },
        hard: '<p>每相 10 Ω，电流 1 A。公共回线上三者抵消，中线电流为零：六根线的活三根就干完。</p>',
        soft: '<p>三根回水管汇到一起，进进出出正好对冲，公共回水管里没水。</p>',
        k: '对称时中线无电流。', ks: '公共回水管空着。', hl: '中线',
        yt: '星形联结', y: { w: '省导线。', d: '三相一端接在一起成中性点。', u: '日常：居民用电是某一根相线加零线。工厂：发电机绕组常接成星形。' } },
      { t: '两根相线之间更高', q: '相电压 10 V，两根相线之间是多少伏？',
        g: { q: '线电压与相电压之比是？', o: ['√3', '2', '1'], a: 0, why: '两个夹角 120° 的相量相减，长度是 √3 倍。' },
        hard: '<p>u_{AB} = u_A − u_B，有效值 √3 × 10 = 17.3 V，超前 u_A 30°。看 A、B 两根线的最大高度差。</p>',
        soft: '<p>两台泵节拍错开，一个往上一个往下时，两根出水管之间的落差比单台泵还大。</p>',
        k: 'U_L = √3·U_P。', ks: '两管之间是单台的 1.73 倍。', hl: '17.3',
        yt: '线电压', y: { w: '一套电源同时提供两种电压。', d: '两根相线之间的电压。', u: '日常：230 V 插座是相电压。工厂：400 V 动力电是线电压。' } },
      { t: '总功率不脉动', q: '单相功率一会儿大一会儿小，三相加起来呢？',
        hard: '<p>每相 p = UI(1 − cos 2ωt)，三相的二倍频项互差 120°，相加为零，总功率恒为 30 W。</p>',
        soft: '<p>一台泵的出力一抽一抽的，三台错开排队，合起来稳稳当当。</p>',
        k: '对称三相瞬时总功率恒定。', ks: '三台接力，出力平稳。', hl: '恒为',
        yt: '功率平稳', y: { w: '大电机需要平稳转矩。', d: '对称三相总功率为常数。', u: '日常：单相电机常有嗡嗡振动。工厂：三相电机运行平稳。' } },
      { t: '一相变重，中线开始干活', q: '只把 A 相负载加重，别的相会受影响吗？',
        g: { q: '有中线时，A 相负载变化会改变 B 相电压吗？', o: ['不会', '会升高', '会降低'], a: 0, why: '中线把负载中性点钉在电源中性点电位上。' },
        hard: '<p>拖 A 相电阻。中线接通时各相电压仍为 10 V，只是中线里出现差额电流。</p>',
        soft: '<p>有公共回水管兜着，甲户多用水，乙丙两户的水位差一点不变。</p>',
        ctl: [{ k: 'r', label: 'A 相电阻', min: 4, max: 40, step: 2, v: 4, fmt: v => v + ' Ω' }],
        k: '中线让各相互不影响。', ks: '公共回水管保住大家。', hl: '中线电流',
        yt: '中线的作用', y: { w: '实际负载几乎从不完全对称。', d: '提供不平衡电流的回路，稳住中性点。', u: '日常：家家户户用电不同，全靠零线。工厂：照明配电必须三相四线。' } },
      { t: '中线一断，电压重新分配', q: '这时把中线剪断，会怎样？',
        g: { q: 'A 相最重时断开中线，哪些相电压会升高？', o: ['负载轻的 B、C 相', '负载重的 A 相', '都不变'], a: 0, why: '中性点向负载重的一相偏移，轻载相分到更高电压。' },
        hard: '<p>中性点电位漂移（看右侧汇合点上下起伏）。重载相电压降低，轻载相超过额定值。</p>',
        soft: '<p>公共回水管没了，三户硬连在一起互相分水位：用水少的那两户被顶得水位差过高。</p>',
        ctl: [{ k: 'r', label: 'A 相电阻', min: 4, max: 40, step: 2, v: 4, fmt: v => v + ' Ω' }],
        k: '中线上不能装开关或熔断器。', ks: '公共回水管绝不能断。', hl: '中性点',
        mis: '"零线上没什么电流，断了也无所谓。" 断了之后轻载相可能过压烧毁设备。',
        yt: '中性点位移', y: { w: '解释中线断开为什么会烧电器。', d: '负载中性点对电源中性点的电压。', u: '日常：小区零线接触不良时整单元烧家电。工厂：规程禁止在中线上装熔断器。' } }
    ],
    build(W, P) {
      const B = M3D.board(W, {
        hs: 0.08, hMax: 2.4, Vref: 16, box: [-5, 5.2, -3, 4],
        nodes: { N: [[-4, -2, -4, 3.2], [-4, -2, -3, -2], [-4, 0, -3, 0], [-4, 2, -3, 2], [-4, 3.2, -1, 3.2]], A: [[-3, -2, 1, -2]], B: [[-3, 0, 1, 0]], C: [[-3, 2, 1, 2]], n: [[3, -2, 4, -2], [3, 0, 4, 0], [3, 2, 4, 2], [4, -2, 4, 3.2], [1, 3.2, 4, 3.2]] },
        parts: [
          { id: 'ea', type: 'V', a: 'N', b: 'A', pa: [-3, -2], pb: [-3, -2], lbl: { h: 'A 相', s: '甲泵' } },
          { id: 'eb', type: 'V', a: 'N', b: 'B', pa: [-3, 0], pb: [-3, 0], lbl: { h: 'B 相', s: '乙泵' } },
          { id: 'ec', type: 'V', a: 'N', b: 'C', pa: [-3, 2], pb: [-3, 2], lbl: { h: 'C 相', s: '丙泵' } },
          { id: 'ra', type: 'R', a: 'A', b: 'n', pa: [1, -2], pb: [3, -2], lbl: { h: 'R_A', s: '甲户' } },
          { id: 'rb', type: 'R', a: 'B', b: 'n', pa: [1, 0], pb: [3, 0], lbl: { h: 'R_B', s: '乙户' } },
          { id: 'rc', type: 'R', a: 'C', b: 'n', pa: [1, 2], pb: [3, 2], lbl: { h: 'R_C', s: '丙户' } },
          { id: 'sn', type: 'S', a: 'N', b: 'n', pa: [-1, 3.2], pb: [1, 3.2], lbl: { h: '中线', s: '公共回水管' } }
        ],
        flows: [
          { id: 'ia', pts: [[-4, -2, 'N'], [-3, -2, 'N'], [-3, -2, 'A'], [1, -2, 'A'], [3, -2, 'n'], [4, -2, 'n']] },
          { id: 'ib', pts: [[-4, 0, 'N'], [-3, 0, 'N'], [-3, 0, 'B'], [1, 0, 'B'], [3, 0, 'n'], [4, 0, 'n']] },
          { id: 'ic', pts: [[-4, 2, 'N'], [-3, 2, 'N'], [-3, 2, 'C'], [1, 2, 'C'], [3, 2, 'n'], [4, 2, 'n']] },
          { id: 'n1', pts: [[4, -2, 'n'], [4, 0, 'n']] },
          { id: 'n2', pts: [[4, 0, 'n'], [4, 2, 'n']] },
          { id: 'in', pts: [[4, 2, 'n'], [4, 3.2, 'n'], [1, 3.2, 'n'], [-1, 3.2, 'N'], [-4, 3.2, 'N'], [-4, 2, 'N']] },
          { id: 'm2', pts: [[-4, 2, 'N'], [-4, 0, 'N']] },
          { id: 'm1', pts: [[-4, 0, 'N'], [-4, -2, 'N']] }
        ],
        nodeLabels: [{ n: 'n', at: [4.6, 3.2], h: '负载中性点', s: '汇合点', fmt: v => +v.toFixed(1) + ' V' }]
      });
      /* 电路后面的对比柱：第 3 步相/线电压，第 4 步三相功率和总功率，第 6 步各相有效值（横线 10 V） */
      const BZ = -4.8, BY = 1.9, vb_ = W.bars({ at: [-1.6, BY, BZ], h: 2.8, max: 10 * RT3, gap: 1.8, w: 0.6, items: [{ id: 'ph', t: '相电压', col: 0x2e9e5b }, { id: 'ln', t: '线电压', col: 0x1c5fd4 }, { id: 'more', t: '多出来', col: 0xff4a3a }] });
      const pb = W.bars({ at: [-2.2, BY, BZ], h: 3, max: 30, gap: 1.6, w: 0.55, items: [{ id: 'pa', t: 'A 相功率', col: 0xd9480f }, { id: 'pb', t: 'B 相功率', col: 0x2e9e5b }, { id: 'pc', t: 'C 相功率', col: 0x1c5fd4 }, { id: 'pt', t: '三相总功率', col: 0xffd166 }] });
      const ub = W.bars({ at: [-1.6, BY, BZ], h: 2.8, max: 16, gap: 1.8, w: 0.6, ref: 10, items: [{ id: 'ua', t: 'A 相', col: 0xd9480f }, { id: 'ub', t: 'B 相', col: 0x2e9e5b }, { id: 'uc', t: 'C 相', col: 0x1c5fd4 }] });
      let step = 0, tt = 0;
      return {
        step(i) { step = i; tt = 0; B.labels(); B.show(['N', 'A', 'B', 'C', 'ea', 'eb', 'ec'].concat(i === 0 ? [] : ['n', 'ra', 'rb', 'rc', 'sn', 'ia', 'ib', 'ic', 'in', 'n1', 'n2', 'm1', 'm2']));
          vb_.show(i === 2); pb.show(i === 3); ub.show(i === 5);
          if (i === 5) W.label('ref10', '横线 = 额定 10 V', [-3.4, BY + 10 / 16 * 2.8, BZ], 'volt'); },
        update(dt) {
          tt += dt;
          const th = tt * 2 * Math.PI / 6, ra = step >= 4 && P.r != null ? P.r : 10, neu = step !== 5;
          const q = star(10, [ra, 10, 10], neu), at = z => RT2 * (z.re * Math.sin(th) + z.im * Math.cos(th));
          const va = at(q.e[0]), vb = at(q.e[1]), vc = at(q.e[2]), vn = at(q.un);
          const ia = step ? at(q.i[0]) : 0, ib = step ? at(q.i[1]) : 0, ic = step ? at(q.i[2]) : 0;
          B.set({ N: 0, A: va, B: vb, C: vc, n: vn }, { ia: ia / 2, ib: ib / 2, ic: ic / 2, in: neu ? (ia + ib + ic) / 2 : 0, n1: ia / 2, m1: ia / 2, n2: (ia + ib) / 2, m2: (ia + ib) / 2 }, { sn: { on: neu } });
          const V_ = x => U.f(x, 1, 'V');
          if (step === 2) { const v = [10, 10 * RT3, 10 * RT3 - 10]; vb_.set(v); ['ph', 'ln', 'more'].forEach((id, k) => W.label('bar_' + id, [$t`相电压 ${V_(v[0])}`, $t`线电压 ${V_(v[1])}`, $t`多出来 ${V_(v[2])}`][k], [-1.6 + k * 1.8, BY + (k === 1 ? -0.75 : -0.3), BZ], k === 2 ? 'red' : 'dim')); }
          if (step === 3) { const p = [va * ia, vb * ib, vc * ic]; pb.set([p[0], p[1], p[2], p[0] + p[1] + p[2]]); W.label('bar_pt', $t`三相总功率 ${U.f(p[0] + p[1] + p[2], 1, 'W')}`, [-2.2 + 3 * 1.6, BY - 0.3, BZ], 'cur'); }
          if (step === 5) { const u = q.u.map(mag); ub.set(u); ['ua', 'ub', 'uc'].forEach((id, k) => W.label('bar_' + id, 'ABC'[k] + ' ' + V_(u[k]), [-1.6 + k * 1.8, BY - 0.3, BZ], 'dim')); }
          W.hud(M3D.rows(step === 0 ? [['u_A 瞬时值', V_(va), Math.abs(va) / 15], ['u_B 瞬时值', V_(vb), Math.abs(vb) / 15], ['u_C 瞬时值', V_(vc), Math.abs(vc) / 15], ['三者之和', V_(Math.abs(va + vb + vc) < 0.01 ? 0 : va + vb + vc), 0]]
            : step === 2 ? [['相电压', V_(10), 10 / 20], ['线电压', V_(10 * RT3), 10 * RT3 / 20], ['u_{AB} 瞬时值', V_(va - vb), Math.abs(va - vb) / 25]]
              : step === 3 ? [['A 相功率', U.f(va * ia, 1, 'W'), va * ia / 30], ['B 相功率', U.f(vb * ib, 1, 'W'), vb * ib / 30], ['C 相功率', U.f(vc * ic, 1, 'W'), vc * ic / 30], ['三相总功率', U.f(va * ia + vb * ib + vc * ic, 1, 'W'), (va * ia + vb * ib + vc * ic) / 30]]
                : [['A 相实际电压', V_(mag(q.u[0])), mag(q.u[0]) / 20], ['B 相实际电压', V_(mag(q.u[1])), mag(q.u[1]) / 20], ['C 相实际电压', V_(mag(q.u[2])), mag(q.u[2]) / 20], ['中线电流', U.f(neu ? mag(q.inn) : 0, 2, 'A'), (neu ? mag(q.inn) : 0) / 2]]));
        },
        skin: m => B.skin(m)
      };
    }
  });

  /* 三相四线星形电路图 */
  const ySpec = (r, neu, more) => Object.assign({ w: 30, h: 22, min: 10, color: false, gnd: [[3, 19]],
    wires: [[[3, 3], [3, 19]], [[3, 3], [4, 3]], [[3, 10], [4, 10]], [[10, 3], [19, 3]], [[10, 10], [19, 10]], [[10, 15], [19, 15]], [[25, 3], [27, 3]], [[25, 10], [27, 10]], [[25, 15], [27, 15]], [[27, 3], [27, 19]], [[3, 19], [12, 19]], [[18, 19], [27, 19]], [[3, 15], [4, 15]]],
    parts: [
      { id: 'EA', k: 'AC', at: [4, 3, 10, 3], l: 'U_A', txt: '230 V', v: 230 }, { id: 'EB', k: 'AC', at: [4, 10, 10, 10], l: 'U_B', txt: '−120°', v: 230 }, { id: 'EC', k: 'AC', at: [4, 15, 10, 15], l: 'U_C', txt: '120°', v: 230 },
      R('RA', [19, 3, 25, 3], 'R_A', r[0]), R('RB', [19, 10, 25, 10], 'R_B', r[1]), R('RC', [19, 15, 25, 15], 'R_C', r[2]),
      { id: 'S', k: 'S', at: [12, 19, 18, 19], l: '中线', on: neu }] }, more || {});
  const exFig = el => { const S = DL.sch(el, ySpec([46, 46, 46], true), false); return { tick: S.tick }; };
  const phz = (ctx, o, list, opt) => DL.phasor(ctx, { x: 0, y: 0, w: o.w, h: o.h }, list, opt);
  /* 星形图固定取景：三个 230 V 的末端，原点在中间偏下 */
  const STAR = [-200, 200, -115, 230];

  Course.chapter({
    id: 'ch11', n: 11, t: '三相电路', nav: '三相电路', de: 'Drehstromsysteme', s: '星形与三角形、线量与相量、三相功率、中线与两表法',
    h: '三根线送电，比六根线省，比两根线稳',
    lede: ['三个幅值相同、相位互差 120° 的电源组合在一起，回线电流可以互相抵消，总功率不脉动，还能产生旋转磁场。几乎所有发电、输电和工业动力都用三相。', '三台泵排队出力：管子省了一半，出力还稳。'],
    open: {
      q: '一栋楼进线处的零线松脱后，有几户电器烧坏了，另几户却只是灯发暗。为什么？',
      o: ['电网电压突然整体升高', '三相负载不对称，中性点漂移，各户分到的电压重新分配', '零线本来带电，漏到了家里'], a: 1,
      ans: ['例如三相负载分别为 23 Ω、230 Ω、46 Ω，零线正常时各相都是 230 V。零线断开后中性点漂移约 112 V：用电最多的一相只剩约 139 V，用电最少的一相升到约 329 V，电器就烧了。', '公共回水管一断，三户被迫互相串着分水位：用水少的反而被顶得最高。'],
      can: ['线电压和相电压、线电流和相电流差多少？', '不对称时中线起什么作用？', '怎样用两只功率表测三相功率？']
    },
    kp: ['三相电源与相序', '星形联结线相关系', '三角形联结线相关系', '对称三相功率', '不对称与中线', '两表法'],
    pre: ['ch8', 'ch9'],
    story: 'c11',
    intu: {
      p: [['对称三相系统中任何量的三相之和为零，所以对称时只要分析一相，其余两相按 ±120° 写出。', '三台泵长得一样，只要看清一台，另两台晚三分之一拍、晚三分之二拍。'],
        ['星形和三角形只是端子接法不同：星形线电压是相电压的 √3 倍，三角形线电流是相电流的 √3 倍。', '一种接法放大水位差，另一种放大水流。']],
      why3: ['三相系统', ['单相输电功率脉动，导线利用率低。', '一台泵出力一抽一抽，还要两根管。'], ['三个错相电源共用导线，总功率恒定。', '三台接力，省管又平稳。'], ['家里的三相进户、电磁灶。', '电动机、变压器、输配电。']]
    },
    eq: [['U_L = √3·U_P，I_L = I_P', '星形联结：线电压超前对应相电压 30°。'], ['I_L = √3·I_P，U_L = U_P', '三角形联结：线电流滞后对应相电流 30°（正相序）。'], ['P = √3·U_L·I_L·cos φ', '对称三相总有功功率，φ 是每相阻抗角。'], ['Q = √3·U_L·I_L·sin φ，S = √3·U_L·I_L', '对称三相无功与视在功率。'], ['U_{n} = Σ(Y_k U_k)/ΣY_k', '无中线时负载中性点的位移电压。'], ['P = P_1 + P_2', '两表法测三线制总有功功率，对称与否都成立。']],
    ana: { p: ['三台排队的往复泵。'], rows: [['相电压', '一台泵两端的水位差'], ['线电压', '两根出水管之间的水位差'], ['中线', '公共回水管'], ['对称负载', '三户用水一样多'], ['中性点位移', '公共汇合点的水位被顶起']] },
    w: [
      { title: '三个电源：波形和相量', ui: 'ctls / plot / stats',
        how: ['拖时间角，看三条正弦曲线和三个旋转相量，以及它们的和。', '拖时间，看三台泵轮流到顶，加起来总是零。'],
        ana: '三个人围着圆桌等间隔坐着，力气一样大往中间拉，谁也拉不动桌子。',
        guess: { q: 'u_A 处于正峰值时，u_B 和 u_C 各是多少？', o: ['都是峰值的 −1/2', '都是 0', '一正一负'], a: 0, why: 'B、C 与 A 相差 ∓120°，cos 120° = −1/2。' },
        try: [['时间角拖到 90°。', 'u_A 最大，另两相都是其一半的负值。'], ['任意拖动。', '三者之和始终为 0。']],
        why3: ['对称三相', '要描述三个相差固定相位的电源。', '用相量画成夹角 120°。', ['发电厂发电机的三个绕组。', '变频器输出三相。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 't', label: '时间角 ωt', min: 0, max: 360, step: 5, v: 90, fmt: v => v + '°' }], go);
          const u = (k, x) => 230 * RT2 * Math.sin((x + E[k]) * D2R), cols = ['red', 'gold', 'blue'];
          const P = U.canvas(ui.plot, w => w > 560 ? 300 : 480, o => {
            const wide = o.w > 560, F = DL.plot(o, { box: wide ? { x: 350, y: 20, w: o.w - 364, h: o.h - 50 } : { x: 46, y: 20, w: o.w - 60, h: 160 }, xr: [0, 360], yr: [-360, 360], xl: 'ωt / °', yl: 'u / V', c: [0, 1, 2].map(k => ({ f: x => u(k, x), col: U.C[cols[k]], l: ['u_A', 'u_B', 'u_C'][k] })) });
            U.vline(o.ctx, F, st.t, U.C.ink, [4, 4]);
            DL.phasor(o.ctx, wide ? { x: 0, y: 0, w: 300, h: o.h } : { x: 0, y: 205, w: o.w, h: 275 }, [0, 1, 2].map(k => Object.assign(ang(230, st.t + E[k] - 90), { c: cols[k], l: ['U_A', 'U_B', 'U_C'][k] })), { r: 230, ring: [230], pad: 24 });
          });
          function go() { U.stats(ui.stats, [0, 1, 2].map(k => ({ l: ['u_A 瞬时值', 'u_B 瞬时值', 'u_C 瞬时值'][k], v: U.f(u(k, st.t), 0, 'V') })).concat([{ l: '三者之和', v: '0 V', cls: 'ok' }])); P.redraw(); }
          go();
        } },
      { title: '星形联结：线电压为什么是 √3 倍', ui: 'ctls / sch + plot / stats',
        how: ['对称电阻负载。相量图里红、金、蓝是相电压，黑色是线电压 U_{AB} = U_A − U_B。', '看两根出水管之间的落差比单台泵大多少。'],
        ana: '两个人朝夹角 120° 的方向各走一步，两人之间的距离是步长的 1.73 倍。',
        guess: { q: '相电压 230 V 时，线电压约为？', o: ['400 V', '460 V', '230 V'], a: 0, why: '√3 × 230 ≈ 398。' },
        try: [['改变负载电阻。', '线电压、相电压不变，只有电流变。'], ['看相量图中黑色箭头。', '它比 U_A 超前 30°。']],
        why3: ['线量与相量', '铭牌写的电压到底指哪两点。', '分清一相两端和两线之间。', ['230/400 V 标注。', '电机接线盒的星角切换。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '每相电阻', min: 23, max: 230, step: 1, v: 46, fmt: v => v + ' Ω' }], go);
          const P = U.canvas(ui.plot, 340, o => {
            const e = E.map(a => ang(230, a + 90));
            phz(o.ctx, o, [Object.assign({ c: 'red', l: 'U_A 230 V' }, e[0]), Object.assign({ c: 'gold', l: 'U_B' }, e[1]), Object.assign({ c: 'blue', l: 'U_C' }, e[2]), Object.assign({ from: [e[1].re, e[1].im], c: 'ink', l: 'U_{AB} 398 V', side: -1 }, sub(e[0], e[1]))], { span: STAR });
          });
          function go() {
            const I = 230 / st.r;
            S = DL.sch(ui.sch, ySpec([st.r, st.r, st.r], true, { alt: '三相四线星形对称负载' }), false);
            S.show({ V: {}, I: { EA: -I, EB: -I, EC: -I, RA: I, RB: I, RC: I, S: 0 } });
            U.stats(ui.stats, [{ l: '相电压', v: '230 V' }, { l: '线电压', v: '398 V', cls: 'ok' }, { l: '线电流', v: U.f(I, 2, 'A') }, { l: '三相总功率', v: U.f(3 * 230 * I / 1000, 2, 'kW') }]);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '不对称负载：中线接还是断', ui: 'chips / ctls / sch + plot / stats / take',
        how: ['三相电阻各自可调，可接通或断开中线。相量图里的圆点是负载中性点。', '让三户用水量不同，再把公共回水管拆掉。'],
        ana: '三个人合抬一张桌子，支点一偏，各人分到的重量全变了。',
        guess: { q: '无中线时，把 B 相电阻调得很大（几乎不用电），B 相电压会？', o: ['超过 230 V', '等于 230 V', '变为 0'], a: 0, why: '中性点偏向负载重的 A、C 两相，离 B 相更远。' },
        try: [['中线接通，任意改三个电阻。', '各相电压始终 230 V，中线里出现差额电流。'], ['断开中线，A = 23 Ω，B = 230 Ω，C = 46 Ω。', 'B 相约 329 V，A 相约 139 V。']],
        why3: ['不对称三相', '实际负载从不完全对称。', '中线钳住中性点；没有中线就用节点电压法求位移。', ['居民楼各户用电不同。', '配电柜的中线监测和过压保护。']],
        init(ui, api) {
          let S = null, neu = true;
          U.chips(ui.chips, [{ k: '1', label: '中线接通' }, { k: '0', label: '中线断开' }], k => { neu = k === '1'; go(); }, '1');
          const st = U.controls(ui.ctls, ui.id, [['a', 'A 相电阻', 23], ['b', 'B 相电阻', 230], ['c', 'C 相电阻', 46]].map(([k, label, v]) => ({ k, label, min: 23, max: 230, step: 1, v, fmt: x => x + ' Ω' })), go);
          const P = U.canvas(ui.plot, 340, o => {
            const q = star(230, [st.a, st.b, st.c], neu), rot = z => ({ re: -z.im, im: z.re }), e = q.e.map(rot), un = rot(q.un), cols = ['red', 'gold', 'blue'];
            const m = phz(o.ctx, o, e.map((z, k) => Object.assign({ c: cols[k], w: 1.2, dash: [4, 4] }, z)).concat(q.u.map((z, k) => Object.assign({ from: [un.re, un.im], c: cols[k], l: `${['U_A', 'U_B', 'U_C'][k]} ${n(mag(z), 0)} V`, w: 3 }, rot(z)))), { span: STAR });
            o.ctx.beginPath(); o.ctx.arc(m.X(un.re), m.Y(un.im), 5, 0, 7); o.ctx.fillStyle = U.C.ink; o.ctx.fill();
          });
          function go() {
            if (!st) return;
            const q = star(230, [st.a, st.b, st.c], neu), um = q.u.map(mag);
            S = DL.sch(ui.sch, ySpec([st.a, st.b, st.c], neu, { alt: '三相不对称星形负载' }), false);
            S.show({ V: {}, I: { EA: -mag(q.i[0]), EB: -mag(q.i[1]), EC: -mag(q.i[2]), RA: mag(q.i[0]), RB: mag(q.i[1]), RC: mag(q.i[2]), S: neu ? mag(q.inn) : 0 } });
            U.stats(ui.stats, um.map((u, k) => ({ l: ['A 相实际电压', 'B 相实际电压', 'C 相实际电压'][k], v: U.f(u, 0, 'V'), cls: u > 253 ? 'hot' : u < 207 ? '' : 'ok' })).concat([neu ? { l: '中线电流', v: U.f(mag(q.inn), 2, 'A') } : { l: '中性点位移', v: U.f(mag(q.un), 0, 'V'), cls: 'hot' }]));
            ui.take.innerHTML = KIT.sub(Math.max(...um) > 253 ? $t`有一相电压超过额定值的 110 %，接在上面的设备会过热损坏。` : neu ? $t`中线在，各相互不影响。` : $t`目前负载接近对称，位移不大。`);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '三角形联结：线电流是相电流的 √3 倍', ui: 'ctls / sch + plot / stats',
        how: ['三只相同电阻接成三角形。相量图中黑色是 A 线电流，等于两个相电流之差。', '每根干管要同时喂两条支路。'],
        ana: '一个路口分出两条不同步的支流，干道上的流量不是简单翻倍。',
        guess: { q: '同样三只电阻从星形改接成三角形，总功率变为？', o: ['3 倍', '√3 倍', '不变'], a: 0, why: '每只电阻电压增大 √3 倍，功率增大 3 倍。' },
        try: [['把电阻调到 80 Ω。', '相电流约 5 A，线电流约 8.6 A。'], ['和星形那一块比较功率。', '同样电阻下是 3 倍。']],
        why3: ['三角形联结', '有的负载需要直接承受线电压。', '每相跨接在两根相线之间。', ['大功率电热器。', '电机正常运行接三角形，启动时接星形限流。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '每相电阻', min: 40, max: 400, step: 5, v: 100, fmt: v => v + ' Ω' }], go);
          const P = U.canvas(ui.plot, 340, o => {
            const ip = 400 / st.r, ab = ang(ip, 120), bc = ang(ip, 0), ca = ang(ip, -120), ia = sub(ab, ca);
            /* 虚线是 −I_{CA}，接在 I_{AB} 的末端，正好走到 I_A */
            phz(o.ctx, o, [Object.assign({ c: 'red', l: 'I_{AB}' }, ab), Object.assign({ c: 'gold', l: 'I_{BC}' }, bc), Object.assign({ c: 'blue', l: 'I_{CA}' }, ca), { re: -ca.re, im: -ca.im, from: [ab.re, ab.im], c: 'blue', l: '−I_{CA}', dash: [5, 4], side: 1 }, Object.assign({ c: 'ink', l: 'I_A', w: 3 }, ia)], {});
          });
          function go() {
            const ip = 400 / st.r;
            S = DL.sch(ui.sch, { w: 24, h: 18, min: 10, color: false, alt: '三角形联结负载', wires: [[[9, 2], [19, 2]], [[9, 9], [12, 9]], [[9, 16], [19, 16]], [[3, 2], [5, 2]], [[3, 9], [5, 9]], [[3, 16], [5, 16]]], notes: [{ at: [2, 2.4], t: 'A', an: 'end' }, { at: [2, 9.4], t: 'B', an: 'end' }, { at: [2, 16.4], t: 'C', an: 'end' }],
              parts: [{ id: 'MA', k: 'A', at: [5, 2, 9, 2], l: '' }, { id: 'MB', k: 'A', at: [5, 9, 9, 9], l: '' }, { id: 'MC', k: 'A', at: [5, 16, 9, 16], l: '' },R('AB', [12, 2, 12, 9], 'R', st.r), R('BC', [12, 9, 12, 16], 'R', st.r), R('CA', [19, 2, 19, 16], 'R', st.r, { side: -1 })] }, false);
            S.show({ V: {}, I: { MA: ip * RT3, MB: ip * RT3, MC: ip * RT3, AB: ip, BC: ip, CA: -ip } });
            U.stats(ui.stats, [{ l: '相电流', v: U.f(ip, 2, 'A') }, { l: '线电流', v: U.f(ip * RT3, 2, 'A'), cls: 'ok' }, { l: '三相总功率', v: U.f(3 * 400 * ip / 1000, 2, 'kW') }]);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '两表法测三相功率', adv: true, ui: 'ctls / plot / stats',
        how: '两只功率表电流线圈串在 A、B 线，电压都以 C 线为参考。线电压 400 V、线电流 10 A，拖负载阻抗角。',
        guess: { q: 'φ = 60° 时，第二只表的读数是？', o: ['0', '与第一只相等', '总功率的一半'], a: 0, why: 'P_2 = U_L I_L cos(60° + 30°) = 0。' },
        try: [['φ = 0°。', '两表读数相等，各 3.46 kW。'], ['φ 超过 60°。', '第二只表读数变负，计算时要带符号相加。']],
        why3: ['两表法', '三线制没有中性点可接。', '只用两只表，读数代数和就是总功率。', ['实验课常见接法。', '电能表在三相三线系统中用两元件结构。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'p', label: '负载阻抗角 φ', min: -90, max: 90, step: 5, v: 30, fmt: v => v + '°' }], go);
          const p1 = a => 4 * Math.cos((a - 30) * D2R), p2 = a => 4 * Math.cos((a + 30) * D2R);
          const P = U.canvas(ui.plot, 240, o => {
            const F = DL.plot(o, { xr: [-90, 90], yr: [-2.5, 7.5], xl: 'φ / °', yl: 'P / kW', left: true, c: [{ f: p1, col: U.C.blue, l: 'P_1' }, { f: p2, col: U.C.gold, l: 'P_2' }, { f: a => p1(a) + p2(a), col: U.C.red, l: '总功率' }] });
            U.hline(o.ctx, F, 0, U.C.mut); U.vline(o.ctx, F, st.p, U.C.ink, [4, 4]);
          });
          function go() { U.stats(ui.stats, [{ l: '第一只表读数', v: U.f(p1(st.p), 2, 'kW') }, { l: '第二只表读数', v: U.f(p2(st.p), 2, 'kW'), cls: p2(st.p) < -0.01 ? 'hot' : '' }, { l: '两表之和', v: U.f(p1(st.p) + p2(st.p), 2, 'kW'), cls: 'ok' }, { l: '功率因数', v: Math.cos(st.p * D2R).toFixed(2) }]); P.redraw(); }
          go();
        } }
    ],
    derive: [['① 星形线电压：', '<span class="f">U̇_{AB} = U̇_{A} − U̇_{B} = U(1 − 1∠−120°) = √3·U∠30°</span>三个线电压同样对称。'],
      ['② 三角形线电流：', '<span class="f">İ_{A} = İ_{AB} − İ_{CA} = √3·İ_{AB}∠−30°</span>'],
      ['③ 三相功率：', 'P = 3·U_P·I_P·cos φ。星形代入 U_P = U_L/√3，三角形代入 I_P = I_L/√3，两种接法都得<span class="f">P = √3·U_L·I_L·cos φ</span>'],
      ['④ 两表法：', '三线制中 i_A + i_B + i_C = 0，瞬时功率<span class="f">p = u_A i_A + u_B i_B + u_C i_C = u_{AC} i_A + u_{BC} i_B</span>两项正是两只表测的量。']],
    ex: { t: '星形对称负载', stem: '230/400 V 三相四线电源接三只 46 Ω 电阻组成的星形负载。求相电流、中线电流和总功率。', fig: exFig,
      sol: ['每相电压 230 V，相电流 I = 230/46 = 5 A。', '线电流等于相电流，也是 5 A。', '三个电流对称，中线电流为 0。', 'P = 3 × 230 × 5 = 3450 W；用线量算 √3 × 400 × 5 ≈ 3464 W（400 是 398 的取整）。'] },
    mis: [['线电压是相电压的 3 倍（或 2 倍）', ['是相量差，夹角 120°，结果为 √3 倍。', '不是直接相加，要看节拍。']],
      ['√3 公式里的 φ 是线电压与线电流的夹角', ['φ 是每相负载的阻抗角，即相电压与相电流的夹角。', '看的是同一个负载上的节拍差。']],
      ['有中线和没中线结果一样', ['只有对称时一样。不对称而无中线，各相电压会重新分配。', '公共回水管在不在，差别很大。']],
      ['两表法中某只表读数为负说明接错了', ['阻抗角超过 60° 时一只表本来就读负值，应按代数和计算。', '一笔记的是负账，照样要算进去。']]],
    flow: [['认接法', '星形还是三角形，有无中线', '一端拧一起还是首尾相接', 'Y / Δ'], ['取一相', '对称时只算一相', '看清一台泵', 'I_P = U_P/Z'], ['换线量', '按 √3 和 30° 换算', '放大 1.73 倍', 'U_L、I_L'], ['不对称', '先求中性点位移', '汇合点在哪', 'U_n = ΣYU/ΣY']],
    refs: { cn: '"电路"课"三相电路"部分：对称三相、星形与三角形、不对称三相、三相功率测量。', de: 'Grundlagen der Elektrotechnik：Drehstrom、Stern- und Dreieckschaltung、Außenleiter- und Strangspannung、Sternpunktverschiebung、Aron-Schaltung。', en: 'Circuit Analysis：balanced and unbalanced three-phase circuits，wye and delta，two-wattmeter method。', diff: '国内相线记 A、B、C（或 L1、L2、L3），德国记 L1、L2、L3，中性点 N、保护线 PE；美国常见 120/208 V。德文"Strang"指一相绕组或负载，"Außenleiter"指相线。' },
    link: [['游戏模电：交流与整流', '../电子过山车/index.html'], ['LE-EA：三相整流、逆变与电机', '../电力电子与电气传动入门/index.html']],
    key: [['线量与相量差 √3 倍', 'w1'], ['中线钳住中性点', 'w2'], ['对称三相总功率恒定', 'm3']],
    sum: '对称三相只需算一相；星形线电压 √3 倍，三角形线电流 √3 倍；P = √3 U_L I_L cos φ；不对称时中线保证各相电压不变；三线制可用两表法。',
    sumS: '三台泵排队出力；公共回水管在，各户互不影响，断了就乱。',
    cheat: [['U_L = √3 U_P（Y）', '线电压'], ['I_L = √3 I_P（Δ）', '线电流'], ['P = √3 U_L I_L cos φ', '三相有功'], ['I_N = I_A + I_B + I_C', '中线电流（相量和）'], ['P = P_1 + P_2', '两表法'], ['Q = √3 (P_1 − P_2)', '对称时的无功']],
    quiz: [
      { q: '线电压 400 V 的星形对称负载，每相承受？', o: ['约 230 V', '400 V', '约 133 V'], a: 0, why: '400/√3。' },
      { q: '三角形对称负载相电流 10 A，线电流？', o: ['17.3 A', '10 A', '30 A'], a: 0, why: '√3 倍。' },
      { q: '中线上一般不允许装熔断器，是因为？', o: ['熔断后不对称负载的电压会失衡', '中线电流太大', '中线带高压'], a: 0, why: '等于中线断开。' },
      { q: '两表读数 P_1 = P_2，说明对称负载的阻抗角是？', o: ['0°', '30°', '90°'], a: 0, why: 'cos(φ − 30°) = cos(φ + 30°) 仅当 φ = 0。' }
    ]
  });
})();
