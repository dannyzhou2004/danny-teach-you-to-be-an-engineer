/* 第 10 章：谐振与频率响应。习题在 d10.js。 */
(window.SOFTSTAT = window.SOFTSTAT || {}).ch10 = {
  '谐振频率': '最合拍的节拍', '电流有效值': '水流大小', '电容电压': '水箱两端的水位差', '电感电压': '长水管两端的水位差', '电路性质': '谁占上风', '品质因数': '能攒出几倍', '通频带': '合拍的宽度', '半功率频率': '声音减半的两个节拍', '端电压': '并联两端的水位差', '电感支路电流': '长水管里的水流', '总阻抗': '对水流的总阻碍', '增益': '过得去几成', '分贝值': '用分贝记的几成', '相位': '节拍拖后多少', '截止频率': '开始明显拦水的节拍', '想听的台': '想要的节拍收到多少', '另一个台': '不要的节拍漏进多少'
};
Gloss.add([
  [['谐振', '谐振频率'], '电感和电容的作用恰好抵消、电路呈纯电阻性的状态及其频率。', 'Resonanz', 'resonance', 10],
  [['品质因数'], '描述谐振尖锐程度的数：串联时等于特征阻抗除以电阻。', 'Güte', 'quality factor', 10],
  [['通频带', '带宽'], '响应不低于最大值的 0.707 倍的频率范围。', 'Bandbreite', 'bandwidth', 10],
  [['截止频率'], '输出降到通带值 0.707 倍（−3 dB）时的频率。', 'Grenzfrequenz', 'cutoff frequency', 10],
  [['波特图'], '用对数频率坐标画的增益分贝曲线和相位曲线。', 'Bode-Diagramm', 'Bode plot', 10],
  [['分贝'], '用对数表示比值的单位，电压比的分贝值是 20·lg。', 'Dezibel', 'decibel', 10]
]);
(function () {
  const { n, R, V, L, C } = DL, RT2 = Math.SQRT2, TAU = 2 * Math.PI;
  const serie = (U0, r, l, c, f) => { const w = TAU * f, x = w * l - 1 / (w * c), I = U0 / Math.hypot(r, x); return { I, x, ur: I * r, ul: I * w * l, uc: I / (w * c), ph: Math.atan2(x, r) * 180 / Math.PI }; };

  M3D.story('c10', {
    title: '谐振：电感和电容互相抵消的那个频率',
    softHud: true, wide: 1.15,
    cam: { target: [0, 0.9, 0], r: 15.5, th: 0.2, ph: 0.55 },
    steps: [
      { t: '节拍很慢：水箱说了算', q: '频率很低时，串联 RLC 里是谁在限制电流？', qs: '节拍很慢时，是谁在挡水？',
        g: { q: '频率很低时哪个元件的阻抗最大？', o: ['电容', '电感', '电阻'], a: 0, why: 'X_C = 1/(ωC)，频率越低越大。' },
        gs: { q: '节拍很慢时，哪个最挡水？', why: '推得越慢，水箱灌得越满，顶回来越狠。' },
        hard: '<p>f = 0.5 f_0：X_C 是 X_L 的 4 倍，电路呈容性，电流小，电容电压接近电源电压的 1.3 倍。</p>',
        soft: '<p>推得很慢，水箱每次都灌得满满的，把水顶回来。</p><p>所以水流不大。</p>',
        k: '低频时容性。', ks: '节拍慢，水箱挡路。', hl: '水箱',
        yt: '容性电路', y: { w: '频率决定 L 和 C 谁占上风。', d: '电流超前电压的状态。', u: '日常：耳机里隔直电容挡住低音。工厂：高通滤波。' } },
      { t: '节拍很快：长水管说了算', q: '频率很高时呢？',
        hard: '<p>f = 2 f_0：X_L 是 X_C 的 4 倍，电路呈感性，电流同样小。</p>',
        soft: '<p>推得太快，长水管里的水还没跑起来就要掉头。</p><p>惯性挡住了它，水流同样不大。</p>',
        k: '高频时感性。', ks: '节拍快，长水管挡路。', hl: '长水管',
        yt: '感性电路', y: { w: '电感阻碍电流快速变化。', d: '电流滞后电压的状态。', u: '日常：低音喇叭串电感挡高音。工厂：扼流圈抑制高频干扰。' } },
      { t: '刚好合拍：两者抵消', q: '有没有一个频率让它们正好打平？',
        g: { q: 'X_L = X_C 时电路的总阻抗等于？', o: ['R', '0', '无穷大'], a: 0, why: '串联时两个电抗一正一负抵消，只剩电阻。' },
        gs: { q: '水箱和长水管正好抵消时，整条路上还剩什么挡水？', why: '两个一正一负抵消，只剩细管 R。' },
        hard: '<p>f = f_0 = 1/(2π√(LC))：阻抗 Z = R 最小，电流最大且与电压同相。</p>',
        soft: '<p>节拍对上了：水箱放出的水，正好被长水管接走。</p><p>两边抵消，泵只需克服细管的摩擦，水流最大。</p>',
        k: '谐振时 Z = R。', ks: '合拍时只剩摩擦。', hl: 'f_0',
        yt: '串联谐振', y: { w: '需要从一堆频率里挑出一个。', d: '阻抗最小、电流最大的频率。', u: '日常：收音机调台。工厂：无线充电的谐振补偿。' } },
      { t: '攒出几倍的水位', q: '电源只有 2 V，电容上能有多少伏？',
        g: { q: 'Q = 5 时，谐振下电容电压有效值？', o: ['10 V', '2 V', '0.4 V'], a: 0, why: 'U_C = Q·U。' },
        gs: { q: '泵只给 2 V，合拍时水箱两端能到几伏？', why: '这个电路合拍时能攒出 5 倍，就是 10 V。' },
        hard: '<p>U_C = I·X_0 = (U/R)·X_0 = Q·U，Q = X_0/R = 5。看节点 b 的高度：摆动是电源的 5 倍。节点 a 一直停在 0，因为 u_L 和 u_C 相加为零。</p>',
        soft: '<p>每一下都推在点子上，秋千越荡越高。</p><p>能量在水箱和长水管之间越攒越多，水箱两端摆到泵的 5 倍。</p>',
        k: 'U_C = U_L = Q·U。', ks: '合拍能攒出几倍。', hl: 'Q',
        mis: '"这违反了基尔霍夫电压定律。" 不违反：U_L 和 U_C 反相，相加时抵消。',
        yt: '品质因数', y: { w: '衡量谐振有多尖、能放大多少。', d: 'Q = X_0/R。', u: '日常：门禁卡线圈靠它取得足够电压。工厂：高压试验用串联谐振升压，电容器要按 Q 倍耐压。' } },
      { t: '摩擦大了，峰就矮而宽', q: '增大电阻，会怎样？', qs: '细管更细、摩擦更大，会怎样？',
        hard: '<p>拖 R。Q = 100/R，带宽 Δf = f_0/Q。R 越大，峰越低，范围越宽，选频能力越差。</p>',
        soft: '<p>拖滑块，把细管变细，看峰变矮。</p><p>摩擦大，秋千荡不高；可节拍稍偏一点，结果也差不多，峰也就变宽了。</p>',
        ctl: [{ k: 'r', label: '电阻 R', min: 10, max: 200, step: 10, v: 60, fmt: v => v + ' Ω' }],
        k: 'Δf = f_0/Q。', ks: '尖和宽只能选一个。', hl: 'R',
        yt: '通频带', y: { w: '信号不是单一频率，需要留一定宽度。', d: '电流不小于最大值 0.707 倍的范围。', u: '日常：电台占用一段频带。工厂：滤波器按带宽指标设计。' } }
    ],
    build(W, P) {
      const B = M3D.board(W, {
        hs: 0.09, hMax: 2.6, Vref: 18, box: [-5, 5.2, -2.8, 2.8],
        nodes: { s: [[-4, 0, -4, -2], [-4, -2, -2.6, -2]], a: [[-0.6, -2, 0.8, -2]], b: [[2.8, -2, 4, -2], [4, -2, 4, -1.1]], o: [[-4, 0, -4, 1.6], [-4, 1.6, 4, 1.6], [4, 1.2, 4, 1.6]] },
        parts: [
          { id: 'U', type: 'V', a: 'o', b: 's', pa: [-4, 0], pb: [-4, 0], lbl: { h: '2 V 交流', s: '往复泵' } },
          { id: 'R', type: 'R', a: 's', b: 'a', pa: [-2.6, -2], pb: [-0.6, -2], lbl: { h: 'R', s: '细管' } },
          { id: 'L', type: 'L', a: 'a', b: 'b', pa: [0.8, -2], pb: [2.8, -2], lbl: { h: 'L', s: '长水管' } },
          { id: 'C', type: 'C', a: 'b', b: 'o', pa: [4, -1.1], pb: [4, 1.2], lbl: { h: 'C', s: '水箱' } }
        ],
        flows: [{ id: 'i', pts: [[-4, 1.6, 'o'], [-4, 0, 'o'], [-4, 0, 's'], [-4, -2, 's'], [-2.6, -2, 's'], [-0.6, -2, 'a'], [0.8, -2, 'a'], [2.8, -2, 'b'], [4, -2, 'b'], [4, -1.1, 'b'], [4, 1.2, 'o'], [4, 1.6, 'o'], [-4, 1.6, 'o']] }],
        nodeLabels: [{ n: 'b', at: [4, -2.8], h: '电容电压', s: '水箱水位', fmt: v => +v.toFixed(1) + ' V' }]
      });
      /* 第 5 步：电流随频率的曲线；虚线固定是 R = 20 Ω */
      const bd = W.board2({ at: [-2.8, 2.8, -3.6], w: 6, h: 3.4, xr: [0.2, 3], yr: [0, 200], lines: [{ col: 0x9db0c8, r: 0.025, dash: 4 }, { col: 0xff5a4a, r: 0.045 }] });
      const res = r => Array.from({ length: 241 }, (_, j) => { const x = 0.2 + j / 240 * 2.8; return [x, 2000 / Math.hypot(r, 100 * (x - 1 / x))]; });
      let step = 0, tt = 0, key = '';
      return {
        step(i) {
          step = i; tt = 0; key = ''; B.labels(); B.show(['s', 'a', 'b', 'o', 'U', 'R', 'L', 'C', 'i']); bd.show(i === 4);
          if (i === 4) { W.label('bd', '电流有效值随 f/f_0（虚线：R = 20 Ω）', bd.at(1.6, 222)); W.label('bdx', 'f/f_0 = 1', bd.at(1, -24)).part = true; }
        },
        update(dt) {
          tt += dt;
          const th = tt * TAU / 4, x = [0.5, 2, 1, 1, 1][step], r = step === 4 ? (P.r != null ? P.r : 60) : 20, X = 100 * (x - 1 / x);
          const Im = 2 / Math.hypot(r, X), ph = Math.atan2(X, r), us = 2 * RT2 * Math.sin(th), i = Im * RT2 * Math.sin(th - ph), uc = Im * 100 / x * RT2 * Math.sin(th - ph - Math.PI / 2), ul = Im * 100 * x * RT2 * Math.sin(th - ph + Math.PI / 2);
          B.set({ s: us, a: uc + ul, b: uc, o: 0 }, { i: i * 5.25 }, {});   /* 5.25：所有滑块范围内不超过 1.5 */
          if (step === 4) {
            if (key !== 'r' + r) { key = 'r' + r; bd.draw(0, res(20)); bd.draw(1, res(r)); }
            bd.dot(0, 1, 2000 / r, 0xffffff); W.label('pk', $t`峰值 ${U.f(2000 / r, 1, 'mA')}`, bd.at(2.4, 150), 'red');
          }
          const I = Im;
          W.hud(M3D.rows([['频率比 f/f_0', String(x), x / 2], ['电流有效值', U.f(I * 1000, 1, 'mA'), I / 0.2], ['电容电压', U.f(I * 100 / x, 2, 'V'), I * 100 / x / 20], ['电感电压', U.f(I * 100 * x, 2, 'V'), I * 100 * x / 20]]));
        },
        skin: m => B.skin(m)
      };
    }
  });

  const rlcSpec = (r, l, c, more) => Object.assign({ w: 27, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [13, 2]], [[21, 2], [23, 2]], [[3, 11], [23, 11]]],
    parts: [{ id: 'U', k: 'AC', at: [3, 2, 3, 11], l: 'U', txt: '10 V', v: 10 }, R('R', [5, 2, 11, 2], 'R', r), L('L', [13, 2, 21, 2], 'L', l), C('C', [23, 2, 23, 11], 'C', c, { side: -1 })] }, more || {});
  const exFig = el => { const S = DL.sch(el, rlcSpec(5, 0.01, 1e-6), false); return { tick: S.tick }; };
  const hz = f => f >= 1000 ? (f / 1000).toFixed(2) + ' kHz' : Math.round(f) + ' Hz';

  Course.chapter({
    id: 'ch10', n: 10, lite: true, t: '谐振与频率响应', nav: '谐振与频响', de: 'Resonanz und Frequenzgang', s: '串并联谐振、品质因数、滤波器与波特图',
    h: '同一个电路，对不同频率是两副面孔',
    lede: ['电感和电容的电抗随频率向相反方向变化，因此总存在某个频率让两者抵消。在那里电路突然变成纯电阻，电压或电流可以比电源大很多倍。把响应随频率画出来，就是频率响应。', '电路也有自己最合拍的节拍。合上了，秋千越荡越高；不合，怎么推都没用。'],
    open: {
      q: '电源只有 10 V，串联的电容两端却量出 200 V。怎么可能？',
      o: ['表的量程打错了', '电感和电容的电压反相抵消，单个元件上可以远大于电源', '电容自己发电'], a: 1,
      ans: ['L = 10 mH、C = 1 µF、R = 5 Ω，在约 1.59 kHz 谐振。此时电流 2 A，X_C = 100 Ω，电容电压 200 V；电感电压同样是 200 V，相位相反，两者抵消后电源只需提供 R 上的 10 V。品质因数 Q = 20 就是放大倍数。', '合拍时每推一下都攒一点能量，在水箱和长水管之间越攒越多。两边的水位差一正一反，加起来抵消，所以各自能到 200 V，泵只给 10 V。'],
      can: ['谐振频率怎么算，谐振时电路有什么特征？', 'Q 值和带宽有什么关系？', '怎么读波特图？']
    },
    kp: ['谐振条件', '品质因数与带宽', '并联谐振', '低通与高通', '分贝与波特图'],
    pre: ['ch8', 'ch9'],
    story: 'c10',
    intu: {
      p: [['X_L = ωL 随频率上升，X_C = 1/(ωC) 随频率下降，两条曲线必然相交。交点处总电抗为零，这就是谐振。', '长水管越快越难推，水箱越慢越难推，中间总有个最省力的节拍。'],
        ['响应随频率的变化决定了电路能"挑"什么信号：滤波、调台、阻尼振动都是同一件事。', '能挑节拍的电路，就是筛子。']],
      why3: ['谐振与频率响应', ['只分析单一频率看不出电路对其它频率的行为。', '换个节拍，反应就变了。'], ['找出谐振点和带宽，按需要放过或拦住某些频率。', '做一个挑节拍的筛子。'], ['收音机调台、音箱分频器。', '滤波器、无线充电、谐波治理和过电压防护。']]
    },
    eq: [['f_0 = 1/(2π√(LC))', '串联或理想并联电路的谐振频率。'], ['Q = X_0/R = (1/R)·√(L/C)', '串联电路的品质因数，X_0 = √(L/C) 为特征阻抗。'], ['U_C = U_L = Q·U', '串联谐振时电抗元件上的电压是电源的 Q 倍。'], ['Δf = f_0/Q', '通频带宽度。'], ['Q = R/X_0', '并联 RLC 的品质因数，与串联互为倒数形式。'], ['f_c = 1/(2πRC)', '一阶 RC 低通或高通的截止频率。'], ['A_{dB} = 20·lg|H|', '电压比的分贝值。']],
    ana: { p: ['推秋千和筛子。'], rows: [['谐振频率', '秋千自己最喜欢的节拍'], ['品质因数', '能攒出多高'], ['带宽', '节拍偏多少还能推得动'], ['低通', '只让慢节拍通过'], ['高通', '只让快节拍通过']] },
    w: [
      { title: '串联谐振：扫一遍频率', lite: { stat: ['电流有效值', '电容电压'], hide: ['take'] }, ui: 'ctls / sch + plot / stats / take',
        how: ['R、L、C 串联接 10 V。拖频率，观察电流和两个电抗元件电压。', '拖节拍快慢，找水流最大的那个节拍。那时水箱两端量到 200 V，泵只给 10 V。'],
        ana: '调收音机旋钮，找到台的那一下声音突然变大。',
        guess: { q: ['频率从低到高扫过，电流怎样变？', '节拍从慢到快扫一遍，水流怎么变？'], o: ['先升后降', '一直升', '一直降'], a: 0, why: ['低频电容挡、高频电感挡，中间最通。', '慢了水箱挡，快了长水管挡，中间最通。'] },
        try: [['把频率拖到约 1.59 kHz。', '电流 2 A，电容和电感电压都是 200 V。'], ['拖到一半（约 800 Hz）。', '电路呈容性，电流只有约 0.067 A。']],
        why3: ['扫频', '单点计算看不出全貌。', '把频率当自变量画曲线。', ['测音箱的频响。', '用网络分析仪测滤波器。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'f', label: '频率 f', min: 200, max: 8000, step: 2, log: true, v: 800, fmt: hz }], go);
          const P = U.canvas(ui.plot, 250, o => {
            const F = DL.plot(o, { xr: [200, 8000], yr: [0, 220], xlog: true, xticks: [200, 500, 1000, 2000, 5000], fx: v => v >= 1000 ? v / 1000 + 'k' : String(v), xl: 'f / Hz', yl: 'U / V', left: true,
              c: [{ f: f => serie(10, 5, 0.01, 1e-6, f).uc, col: U.C.red, l: '电容电压' }, { f: f => serie(10, 5, 0.01, 1e-6, f).ul, col: U.C.gold, l: '电感电压' }, { f: f => serie(10, 5, 0.01, 1e-6, f).ur, col: U.C.blue, l: '电阻电压' }] });
            U.vline(o.ctx, F, st.f, U.C.ink, [4, 4]);
          });
          function go() {
            const q = serie(10, 5, 0.01, 1e-6, st.f);
            S = DL.sch(ui.sch, rlcSpec(5, 0.01, 1e-6, { alt: '串联 RLC 电路' }), false);
            S.show({ V: {}, I: { U: -q.I, R: q.I, L: q.I, C: q.I } });
            U.stats(ui.stats, [{ l: '电流有效值', v: U.f(q.I, 3, 'A') }, { l: '电容电压', v: U.f(q.uc, 1, 'V'), cls: q.uc > 100 ? 'hot' : '' }, { l: '电感电压', v: U.f(q.ul, 1, 'V') }, { l: '电路性质', v: Math.abs(q.x) < 4 ? '近似谐振' : q.x > 0 ? '感性' : '容性' }]);
            ui.take.innerHTML = KIT.sub($t`X_L = ${(TAU * st.f * 0.01).toFixed(1)} Ω，X_C = ${(1 / (TAU * st.f * 1e-6)).toFixed(1)} Ω。`);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '品质因数与带宽', only: 'hard', ui: 'ctls / plot / stats',
        how: ['同一组 L、C，只改电阻。曲线是归一化电流 I/I_0，虚线是 0.707。', '改摩擦大小，看峰有多尖、多宽。'],
        ana: '光滑的钟摆能摆很久，但只认自己那一个节拍。',
        guess: { q: 'R 从 5 Ω 增大到 20 Ω，带宽怎样？', o: ['变宽 4 倍', '变窄', '不变'], a: 0, why: 'Δf = R/(2πL)，与 R 成正比。' },
        try: [['R = 5 Ω。', 'Q = 20，带宽约 80 Hz。'], ['R = 50 Ω。', 'Q = 2，带宽约 796 Hz，峰明显变胖。']],
        why3: ['带宽', '只知道谐振频率不知道挑得准不准。', '用半功率点定义宽度。', ['选台时相邻电台会不会串。', '带通滤波器指标。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '电阻 R', min: 2, max: 100, step: 1, v: 10, fmt: v => v + ' Ω' }], go);
          const f0 = 1 / (TAU * 1e-4), H = f => 1 / Math.sqrt(1 + (100 / st.r * (f / f0 - f0 / f)) ** 2);
          const edges = () => { const Q = 100 / st.r, a = Math.sqrt(1 + 1 / (4 * Q * Q)), b = 1 / (2 * Q); return [f0 * (a - b), f0 * (a + b)]; };
          const P = U.canvas(ui.plot, 250, o => {
            const F = DL.plot(o, { xr: [600, 2800], yr: [0, 1.08], xl: 'f / Hz', yl: 'I / I_0', c: [{ f: H, col: U.C.red, m: 400 }] });
            const [a, b] = edges(); U.hline(o.ctx, F, Math.SQRT1_2, U.C.mut, [5, 4]);
            [a, b].forEach(f => { if (f > 600 && f < 2800) { U.vline(o.ctx, F, f, U.C.blue, [3, 3]); U.dot(o.ctx, F, f, Math.SQRT1_2, U.C.blue, 5); } });
          });
          function go() { const Q = 100 / st.r, [a, b] = edges(); U.stats(ui.stats, [{ l: '品质因数', v: Q.toFixed(1), cls: 'ok' }, { l: '通频带', v: U.f(f0 / Q, 0, 'Hz') }, { l: '半功率频率', v: Math.round(a) + ' / ' + Math.round(b) + ' Hz' }, { l: '谐振频率', v: hz(f0) }]); P.redraw(); }
          go();
        } },
      { title: '并联谐振：电源几乎不出电流', only: 'hard', ui: 'ctls / sch + plot / stats',
        how: ['10 mA 电流源供给并联的 R、L、C。拖频率看端电压和支路电流。', '三条路并排，看哪个节拍两端水位差最高。'],
        ana: '水箱和长水管之间来回倒水，泵只需补上漏掉的一点。',
        guess: { q: '并联谐振时端电压？', o: ['最大', '最小', '为零'], a: 0, why: 'L 和 C 的电流抵消，总阻抗最大，等于 R。' },
        try: [['频率调到 1.59 kHz。', '端电压 20 V，电感电流 0.2 A，是电源的 20 倍。'], ['把频率调远。', '端电压迅速下降。']],
        why3: ['并联谐振', '需要在某频率呈现很大阻抗。', 'L、C 并联。', ['收音机的选频回路。', '感应加热电源的负载回路。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'f', label: '频率 f', min: 500, max: 5000, step: 2, log: true, v: 1000, fmt: hz }], go);
          const q = f => { const w = TAU * f, b = w * 1e-6 - 1 / (w * 0.01), u = 0.01 / Math.hypot(1 / 2000, b); return { u, il: u / (w * 0.01), ic: u * w * 1e-6, z: u / 0.01 }; };
          const P = U.canvas(ui.plot, 220, o => {
            const F = DL.plot(o, { xr: [500, 5000], yr: [0, 22], xlog: true, xticks: [500, 1000, 2000, 5000], fx: v => v >= 1000 ? v / 1000 + 'k' : String(v), xl: 'f / Hz', yl: '端电压 / V', c: [{ f: f => q(f).u, col: U.C.red, m: 500 }] });
            U.dot(o.ctx, F, st.f, q(st.f).u, U.C.ink, 6);
          });
          function go() {
            const a = q(st.f);
            S = DL.sch(ui.sch, { w: 27, h: 13, min: 10, color: false, alt: '并联 RLC 电路', gnd: [[3, 11]], wires: [[[3, 2], [21, 2]], [[3, 11], [21, 11]]], parts: [{ id: 'I', k: 'I', at: [3, 11, 3, 2], l: 'I_s', txt: '10 mA', v: 0.01 }, R('R', [9, 2, 9, 11], 'R', 2000), L('L', [15, 2, 15, 11], 'L', 0.01), C('C', [21, 2, 21, 11], 'C', 1e-6)] }, false);
            S.show({ V: {}, I: { I: 0.01, R: a.u / 2000, L: a.il, C: a.ic } });
            U.stats(ui.stats, [{ l: '端电压', v: U.f(a.u, 2, 'V'), cls: a.u > 18 ? 'ok' : '' }, { l: '总阻抗', v: U.f(a.z, 0, 'Ω') }, { l: '电感支路电流', v: U.f(a.il * 1000, 1, 'mA'), cls: a.il > 0.1 ? 'hot' : '' }]);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '低通与高通<span class="hard">：波特图</span>', lite: { ctl: ['f'], stat: ['增益'] }, ui: 'chips / ctls / plot / stats',
        how: ['一阶 RC 电路。从电容取输出是低通，从电阻取输出是高通。拖截止频率和测量频率。', '拖节拍，看过得去几成。从水箱上取，慢节拍过得去；从细管上取，快节拍过得去。'],
        ana: '快节拍来得太急，水箱水位来不及跟着涨落，所以传不过去。',
        guess: { q: ['一阶低通的频率远高于截止频率后，再提高 10 倍，输出变为原来的？', '水箱上取输出，节拍已经很快，再快 10 倍，过得去的还剩几成？'], o: ['约十分之一', '约三分之一', '完全为零'], a: 0, why: ['|H| 近似与 f 成反比，所以变为十分之一，也就是下降 20 dB。', '节拍越快，水箱水位越来不及跟上：快 10 倍，过得去的只剩十分之一，但不会变成零。'] },
        try: [['选低通，测量频率调到截止频率。', '增益 0.707，−3 dB，相位 −45°。'], ['测量频率调到 10 倍截止频率。', '约 −20 dB，相位接近 −90°。']],
        why3: ['波特图', '线性坐标看不清跨几个数量级的变化。', '对数频率加分贝。', ['音频均衡器。', '采样前的抗混叠滤波。']],
        init(ui) {
          let kind = 'lp';
          U.chips(ui.chips, [{ k: 'lp', label: '低通（取电容电压）' }, { k: 'hp', label: '高通（取电阻电压）' }], k => { kind = k; go(); }, 'lp');
          const st = U.controls(ui.ctls, ui.id, [{ k: 'fc', label: '截止频率 f_c', min: 10, max: 10000, step: 10, log: true, v: 1000, fmt: hz }, { k: 'f', label: '测量频率 f', min: 10, max: 100000, step: 10, log: true, v: 1000, fmt: hz }], go);
          const mag = f => { const x = f / st.fc; return kind === 'lp' ? 1 / Math.sqrt(1 + x * x) : x / Math.sqrt(1 + x * x); };
          const ph = f => { const a = Math.atan(f / st.fc) * 180 / Math.PI; return kind === 'lp' ? -a : 90 - a; };
          const fx = v => v >= 1000 ? v / 1000 + 'k' : String(v);
          const P = U.canvas(ui.plot, 340, o => {
            if (document.documentElement.dataset.mode === 'soft') {      /* 软核只画一条：过得去几成，不用分贝和相位 */
              const F = DL.plot(o, { box: { x: 46, y: 22, w: o.w - 60, h: o.h - 58 }, xr: [10, 100000], yr: [0, 1.1], xlog: true, xticks: [10, 100, 1000, 10000, 100000], fx, xl: 'f / Hz', yl: '过得去几成', c: [{ f: mag, col: U.C.red, m: 300 }] });
              U.vline(o.ctx, F, st.fc, U.C.blue, [3, 3]); U.text(o.ctx, '分界', F.X(st.fc) + 5, F.box.y + 12, U.C.blue, 'left', 12, 700); U.dot(o.ctx, F, st.f, mag(st.f), U.C.ink, 6); return;
            }
            const h = (o.h - 80) / 2, b1 = { x: 46, y: 18, w: o.w - 60, h }, b2 = { x: 46, y: 18 + h + 42, w: o.w - 60, h };
            const F = DL.plot(o, { box: b1, xr: [10, 100000], yr: [-60, 6], xlog: true, xticks: [10, 100, 1000, 10000, 100000], fx, yl: '增益 / dB', c: [{ f: f => Math.max(-70, 20 * Math.log10(mag(f))), col: U.C.red, m: 300 }] });
            U.hline(o.ctx, F, -3, U.C.mut, [4, 4]); U.vline(o.ctx, F, st.fc, U.C.blue, [3, 3]); U.dot(o.ctx, F, st.f, Math.max(-60, 20 * Math.log10(mag(st.f))), U.C.ink, 5);
            const G = DL.plot(o, { box: b2, xr: [10, 100000], yr: [-100, 100], xlog: true, xticks: [10, 100, 1000, 10000, 100000], fx, xl: 'f / Hz', yl: '相位 / °', c: [{ f: ph, col: U.C.blue, m: 300 }] });
            U.hline(o.ctx, G, 0, U.C.mut); U.vline(o.ctx, G, st.fc, U.C.blue, [3, 3]); U.dot(o.ctx, G, st.f, ph(st.f), U.C.ink, 5);
          });
          function go() { const m = mag(st.f); U.stats(ui.stats, [{ l: '增益', v: m.toFixed(3) }, { l: '分贝值', v: U.f(20 * Math.log10(m), 1, 'dB') }, { l: '相位', v: ph(st.f).toFixed(1) + '°' }, { l: '截止频率', v: hz(st.fc) }]); P.redraw(); }
          go(); new MutationObserver(P.redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
        } },
      { title: '收音机选台', adv: true, ui: 'ctls / plot / stats',
        how: '天线上同时有 600 kHz 和 900 kHz 两个电台。调可变电容，让谐振频率对准想听的台（L = 250 µH，Q = 50）。',
        guess: { q: '要从 600 kHz 换到 900 kHz，电容应当？', o: ['变小', '变大', '不变'], a: 0, why: 'f_0 与 √C 成反比。' },
        try: [['把 C 调到约 281 pF。', '600 kHz 台最强，900 kHz 台只剩约 2 %。'], ['调到约 125 pF。', '换成 900 kHz 台。']],
        why3: ['选频', '空中同时有很多信号。', '用高 Q 谐振回路只放大一个。', ['老式收音机旋钮就是可变电容。', '手机射频前端的带通滤波器。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'c', label: '电容 C', min: 80, max: 400, step: 1, v: 200, fmt: v => v + ' pF' }], go);
          const f0 = c => 1 / (TAU * Math.sqrt(250e-6 * c * 1e-12)) / 1000, H = (f, c) => 1 / Math.sqrt(1 + (50 * (f / f0(c) - f0(c) / f)) ** 2);
          const P = U.canvas(ui.plot, 220, o => {
            const F = DL.plot(o, { xr: [400, 1200], yr: [0, 1.15], xl: 'f / kHz', yl: '相对响应', c: [{ f: f => H(f, st.c), col: U.C.red, m: 600 }] });
            [[600, '电台甲'], [900, '电台乙']].forEach(([f, t]) => { U.vline(o.ctx, F, f, U.C.blue, [3, 3]); U.dot(o.ctx, F, f, H(f, st.c), U.C.blue, 5); U.text(o.ctx, t, F.X(f) + 6, F.box.y + 12, U.C.blue, 'left', 12, 700); });
          });
          function go() { const a = H(600, st.c), b = H(900, st.c), want = a > b ? a : b, other = a > b ? b : a; U.stats(ui.stats, [{ l: '谐振频率', v: Math.round(f0(st.c)) + ' kHz' }, { l: '想听的台', v: (100 * want).toFixed(0) + ' %', cls: want > 0.9 ? 'ok' : '' }, { l: '另一个台', v: (100 * other).toFixed(1) + ' %' }]); P.redraw(); }
          go();
        } }
    ],
    derive: [['① 谐振条件：', '串联阻抗<span class="f">Z = R + j(ωL − 1/(ωC))</span>虚部为零时 ω_0 = 1/√(LC)，Z = R 最小，I = U/R 最大。'],
      ['② 电压放大：', '<span class="f">U_C = I/(ω_{0}C) = U·√(L/C)/R = Q·U</span>电感电压大小相同、相位相反。'],
      ['③ 带宽：', '归一化电流 I/I_0 = 1/√(1 + Q²(ω/ω_0 − ω_0/ω)²)。令它等于 1/√2，得两个半功率频率之差<span class="f">Δω = ω_0/Q = R/L</span>'],
      ['④ 一阶低通：', '分压得<span class="f">H(jω) = (1/(jωC))/(R + 1/(jωC)) = 1/(1 + jω/ω_c)，ω_c = 1/(RC)</span>'],
      ['⑤ Q 的能量含义：', '谐振时能量在电感和电容之间来回搬，总量不变；电阻每个周期烧掉一小份。<span class="f">Q = 2π·W_{存} / W_{周期损耗}</span>本章例子里 I = 2 A 时存能 L·I² = 0.04 J，每周期电阻烧掉 I²R/f_0 ≈ 0.0126 J，算出来正好是 20。能量攒得多、漏得少，电压才高，峰也才尖。'],
      ['⑥ 电容电压的峰不在 ω_0：', 'U_C 最大的位置是 ω_0·√(1 − 1/(2Q²))，高度 Q·U/√(1 − 1/(4Q²))。Q = 20 时只偏低约 0.06 %，可以不管；Q = 1 时峰挪到 0.707·ω_0，高 1.155U，而在 ω_0 处只有 U；Q ≤ 0.707 时根本没有峰。低 Q 电路里"谐振时电压最高"就不成立了。']],
    ex: { t: '串联谐振的各项指标', stem: 'R = 5 Ω、L = 10 mH、C = 1 µF 串联，接 10 V 可调频电源。求谐振频率、Q、带宽和电容电压。', fig: exFig,
      sol: ['ω_0 = 1/√(LC) = 10⁴ rad/s，f_0 ≈ 1592 Hz。', 'X_0 = √(L/C) = 100 Ω，Q = X_0/R = 20。', 'Δf = f_0/Q ≈ 80 Hz。', '谐振电流 I = U/R = 2 A，U_C = I·X_0 = 200 V = Q·U。'],
      end: '用半功率频率验算：f_{1,2} = f_0·(√(1 + 1/(4Q²)) ∓ 1/(2Q))，得 1552 Hz 和 1632 Hz，相差 79.6 Hz，正是 Δf。它们离 f_0 不一样远（低 39.3 Hz、高 40.3 Hz），对称的是倍数：f_1·f_2 = f_0²。' },
    mis: [['串联谐振时 LC 部分没有电压', ['L 与 C 两端合起来电压为零，但各自可能很高。', '两股力对顶，合起来为零，各自照样大。']],
      ['Q 值越高越好', ['Q 高选频尖锐，但带宽窄、过电压大，会丢掉信号的一部分。', '太挑节拍，好东西也挡掉了。'], 'hard'],
      ['截止频率处信号就完全被挡住了', ['截止频率处只是降到 0.707 倍（功率减半），之后逐渐衰减。', '不是一刀切，是慢慢变小。']],
      ['功率的分贝和电压的分贝算法一样', ['电压、电流比用 20 lg，功率比用 10 lg。', '功率是平方量，系数不同。'], 'hard']],
    flow: [['写阻抗', 'Z(jω) 或传递函数 H(jω)', '阻碍随节拍变', 'H = U_o/U_i'], ['找谐振或截止', '虚部为零；模降 3 dB', '最合拍和开始挡的节拍', 'ω_0、ω_c'], ['定指标', 'Q、带宽、放大倍数', '多尖、多宽', 'Δf = f_0/Q'], ['画曲线', '对数频率和分贝', '一张图看全部节拍', '波特图']],
    refs: { cn: '"电路"课"电路的频率响应"部分：网络函数、串联谐振、并联谐振、滤波器、波特图（部分学校放到模电或信号课）。', de: 'Grundlagen der Elektrotechnik：Reihen- und Parallelresonanz、Güte Q、Bandbreite、Grenzfrequenz、Bode-Diagramm、Filter。', en: 'Circuit Analysis：frequency response，resonance，quality factor，bandwidth，passive filters，Bode plots。', diff: '品质因数德文称 Güte（记号 Q 或 Q_s），阻尼常用 d = 1/Q。截止频率德文记 f_g，国内多记 f_c，英美记 f_c 或 cutoff。分贝算法一致。' },
    link: [['游戏模电：频率响应与滤波', '../电子过山车/index.html'], ['LE-EA：LCL 滤波与谐振', '../电力电子与电气传动入门/index.html']],
    key: [['谐振时只剩电阻', 'm3'], ['电容电压是电源的 Q 倍', 'w0'], ['带宽随 R 变', 'w1']],
    sum: '电感和电容的电抗在 ω_0 = 1/√(LC) 处抵消；串联谐振电流最大、电抗电压为 Q 倍，并联谐振电压最大、支路电流为 Q 倍；带宽 f_0/Q；一阶 RC 在 f_c 处降 3 dB。',
    sumS: '合拍时两边抵消，只剩摩擦，能攒出几倍；摩擦越大，峰越矮越宽。电路还能当筛子，只放过慢节拍或快节拍。',
    cheat: [['f_0 = 1/(2π√(LC))', '谐振频率'], ['Q_串 = √(L/C)/R', '串联品质因数'], ['Q_并 = R·√(C/L)', '并联品质因数'], ['Δf = f_0/Q', '带宽'], ['f_c = 1/(2πRC)', '一阶截止'], ['20 lg|H|', '电压分贝']],
    quiz: [
      { q: '串联谐振时下列哪项成立？', o: ['电流与电源电压同相', '阻抗最大', '电容电压为零'], a: 0, why: '长水管和水箱抵消，只剩细管，所以电压和电流一个节拍。' },
      { q: '低通电路在截止频率处，输出是输入的？', o: ['约七成', '完全为零', '一样大'], a: 0, why: '截止不是一刀切，是降到 0.707 倍。' },
      { q: 'L 和 C 都变为原来的 4 倍，谐振频率变为？', o: ['1/4', '1/2', '不变'], a: 0, why: 'f_0 与 √(LC) 成反比。', hard: true },
      { q: '电压增益 0.1 是多少分贝？', o: ['−20 dB', '−10 dB', '−3 dB'], a: 0, why: '20·lg 0.1。', hard: true },
      { q: '并联 RLC 中 R 增大，Q？', o: ['增大', '减小', '不变'], a: 0, why: '并联时 Q = R/X_0。', hard: true }
    ]
  });
})();
