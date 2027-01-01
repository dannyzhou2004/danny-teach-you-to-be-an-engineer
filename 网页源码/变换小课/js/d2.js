(() => {
  const { number, drillPlane, drillPlot, values } = TL;
  const mapK = '函数是平面之间的搬运', locK = '局部只有转和伸', poleK = '极点和零点', terK = '极点决定整张地形';
  const deg = a => a * 180 / Math.PI;
  const point = (z, label, color) => ({ re: z.re, im: z.im, kind: '.', label, color });
  const cross = (re, im, label) => ({ re, im, kind: 'x', label });
  const ring = (re, label) => ({ re, im: 0, kind: 'o', label, color: 'blue' });
  const box = (max, more) => ({ xr: [-max, max], yr: [-max, max], xlabel: '实部', ylabel: '虚部', ...more });
  const axes = pts => box(Math.max(1.6, ...pts.map(p => Math.max(Math.abs(p.re), Math.abs(p.im)))) * 1.2);

  Drill.add('ch2', [
    { id: 'eval', lv: 1, kp: [mapK], t: '把一个点搬过去',
      vars: { a: [2, 4, 3], x: [-1, 0, -2], y: [1, 3, 2] },
      calc: v => { const w = Cx.div(Cx.c(1), Cx.c(v.a + v.x, v.y)); return { re: w.re, im: w.im, re2: v.a + v.x }; },
      stem: v => $t`f(s) = 1/(s + ${v.a})。把点 s = ${Cx.f(Cx.c(v.x, v.y), 0)} 搬过去，求像 w 的实部和虚部。`,
      fig: (el, v) => drillPlane(el, i => ({
        ...axes([Cx.c(v.a, 0), Cx.c(v.x, v.y)]),
        arrows: i < 0 ? [] : [{ from: Cx.c(-v.a), to: Cx.c(v.x, v.y), color: 'gold' }],
        marks: [cross(-v.a, 0, '极点'), point(Cx.c(v.x, v.y), 's', 'ink'), ...(i < 1 ? [] : [point(Cx.c(v.re, v.im), 'w', 'blue')])]
      }), 250),
      ask: [number('实部', v => v.re), number('虚部', v => v.im)],
      sol: [['分母是从极点指向 s 的箭头，先把它写出来', v => $t`s + ${v.a} = ${Cx.f(Cx.c(v.re2, v.y), 0)}。`],
        ['取倒数要让分母变成实数，上下同乘共轭', v => $t`w = (${Cx.f(Cx.c(v.re2, -v.y), 0)}) / ${v.re2 * v.re2 + v.y * v.y}，实部 ${U.f(v.re, 3)}，虚部 ${U.f(v.im, 3)}。`]],
      chk: '离极点越远，像的长度越小。', way: '1/z 的长度是 |z| 的倒数，角度是 z 的角度取反。', trap: '把虚部的符号留成和分母一样。' },
    { id: 'expst', lv: 1, kp: [mapK], t: '指数把竖直方向卷成圈',
      vars: { s: [-2, -5, 1], w: [10, 5, -8] },
      calc: v => ({ r: Math.exp(v.s / 10), th: deg(v.w / 10) }),
      stem: v => $t`z = e^{sT}，T = 0.1 s，s = ${Cx.f(Cx.c(v.s, v.w), 0)}（单位 rad/s）。求 z 的长度和角度。`,
      fig: (el, v) => drillPlane(el, i => ({
        ...box(1.4), curves: [{ pts: Cx.circle(Cx.c(0), 1, 96), color: 'mut', dash: [3, 4], width: 1.2 }],
        arrows: i < 1 ? [] : [{ to: Cx.polar(v.r, v.w / 10), color: 'blue' }],
        marks: i < 0 ? [] : [point(Cx.polar(v.r, i < 1 ? 0 : v.w / 10), 'z', 'blue')]
      }), 250),
      ask: [number('长度', v => v.r), number('角度', v => v.th, '°')],
      sol: [['实部只管长短', v => $t`|z| = e^{σT} = e^{${U.f(v.s / 10, 2)}} = ${U.f(v.r, 4)}。`],
        ['虚部只管角度', v => $t`角度 = ωT = ${U.f(v.w / 10, 2)} rad = ${U.f(v.th, 2)}°。`]],
      chk: 'σ 为负时长度小于 1，点在单位圆内。', way: 'e^{a+jb} = e^{a} 乘上单位圆上角度为 b 的点。', trap: '把 ωT 直接当成度。' },
    { id: 'deriv', lv: 1, kp: [locK], t: '这一点附近转多少、伸多少',
      vars: { a: [2, 2, 3], x: [-1, -1, -2], y: [1, -1, 2] },
      calc: v => { const d = Cx.c(v.a + v.x, v.y), f = Cx.div(Cx.c(-1), Cx.mul(d, d)); return { m: Cx.abs(f), p: deg(Cx.arg(f)), fr: f.re, fi: f.im, br: v.a + v.x }; },
      stem: v => $t`f(s) = 1/(s + ${v.a})。在 s_0 = ${Cx.f(Cx.c(v.x, v.y), 0)} 处，小箭头搬过去伸缩几倍、转多少度？`,
      fig: (el, v) => drillPlane(el, i => ({
        ...box(1.2),
        arrows: [{ to: Cx.c(1, 0), color: 'mut', label: 'Δs' }, ...(i < 1 ? [] : [{ to: Cx.c(v.fr, v.fi), color: 'blue', label: 'Δf' }])]
      }), 250),
      ask: [number('倍数', v => v.m), number('角度', v => v.p, '°')],
      sol: [['解析函数的局部就是乘以导数，先求导', v => $t`f'(s) = −1/(s + ${v.a})²。`],
        ['代入 s_0，读长度和角度', v => $t`s_0 + ${v.a} = ${Cx.f(Cx.c(v.br, v.y), 0)}，f' = ${Cx.f(Cx.c(v.fr, v.fi), 3)}，长度 ${U.f(v.m, 3)}，角度 ${U.f(v.p, 2)}°。`]],
      chk: '长度等于 1 除以“到极点距离的平方”。', way: '导数的长度是伸缩倍数，导数的角度是转角。', trap: '漏掉导数前面的负号，角度差 180°。' },
    { id: 'gain', lv: 1, kp: [poleK], t: '零点、极点和直流值',
      vars: { k: [8, 10, 6], z: [1, 2, 3], a: [2, 1, 4], b: [4, 5, 2] },
      calc: v => ({ g0: v.k * v.z / (v.a * v.b), zp: -v.z }),
      stem: v => $t`G(s) = ${v.k}(s + ${v.z}) / [(s + ${v.a})(s + ${v.b})]。零点在哪个实数？G(0) 是多少？`,
      fig: (el, v) => drillPlane(el, i => ({
        ...box(Math.max(v.a, v.b, v.z) + 1),
        marks: [cross(-v.a, 0, '极点'), cross(-v.b, 0, ''), ...(i < 0 ? [] : [ring(-v.z, '零点')])]
      }), 230),
      ask: [number('零点位置', v => v.zp), number('G(0)', v => v.g0)],
      sol: [['分子为零的 s 是零点', v => $t`s + ${v.z} = 0，所以 s = ${v.zp}。`],
        ['直流值就是把 s 换成 0', v => $t`G(0) = ${v.k}·${v.z}/(${v.a}·${v.b}) = ${U.f(v.g0, 3)}。`]],
      chk: '零点处函数值应为 0。', way: '分子的根是零点，分母的根是极点。', trap: '零点写成正的 z。' },
    { id: 'linear', lv: 2, kp: [locK], t: '用导数估计附近的值',
      vars: { a: [1, 2, 1], b: [1, 1, 2], d: [0.1, 0.2, 0.1] },
      calc: v => ({ x: v.a * v.a - v.b * v.b - 2 * v.b * v.d, y: 2 * v.a * v.b + 2 * v.a * v.d, err: v.d * v.d }),
      stem: v => $t`f(s) = s²，s_0 = ${v.a} + j${v.b}，Δs = j${v.d}。用 f(s_0) + f'(s_0)Δs 估计，再求和真值差多少。`,
      fig: (el, v) => drillPlane(el, i => {
        const s0 = Cx.c(v.a, v.b), f0 = Cx.mul(s0, s0), est = Cx.c(v.x, v.y);
        return { ...axes([f0, est, s0]), arrows: i < 0 ? [{ to: f0, color: 'mut', label: 'f(s_0)' }] : [{ to: f0, color: 'mut' }, { from: f0, to: est, color: 'blue', label: 'f\'Δs' }], marks: i < 1 ? [] : [point(Cx.mul(Cx.c(v.a, v.b + v.d), Cx.c(v.a, v.b + v.d)), '真值', 'red')] };
      }, 260),
      ask: [number('估计值实部', v => v.x), number('估计值虚部', v => v.y), number('误差的长度', v => v.err)],
      sol: [['导数给出一阶近似里的转和伸', v => $t`f' = 2s_0 = ${2 * v.a} + j${2 * v.b}，乘上 Δs 得 ${Cx.f(Cx.c(-2 * v.b * v.d, 2 * v.a * v.d), 3)}。`],
        ['加到原值上', v => $t`估计值 = ${Cx.f(Cx.c(v.x, v.y), 3)}。`],
        ['真值多出来的就是高阶项', v => $t`误差 = (Δs)² 的长度 = ${v.d}² = ${U.f(v.err, 3)}。`]],
      chk: 'Δs 缩小十倍，误差缩小一百倍。', way: '一阶近似丢掉的是 (Δs)²。', trap: '把 Δs 当实数。' },
    { id: 'dist', lv: 2, kp: [poleK], t: '用到两根杆的距离读高度',
      vars: { w: [1, 2, 4] },
      calc: v => { const q = Math.sqrt(7), d1 = Math.hypot(1, v.w - q), d2 = Math.hypot(1, v.w + q); return { d1, d2, m: 8 / (d1 * d2) }; },
      stem: v => $t`G(s) = 8/[(s − p)(s − p*)]，p = −1 + j√7。求点 s = j${v.w} 到两个极点的距离和 |G|。`,
      fig: (el, v) => drillPlane(el, i => {
        const q = Math.sqrt(7), at = Cx.c(0, v.w);
        return { ...box(4.6), arrows: i < 0 ? [] : [{ from: Cx.c(-1, q), to: at, color: 'blue', label: 'd_1' }, { from: Cx.c(-1, -q), to: at, color: 'gold', label: 'd_2' }], marks: [cross(-1, q, 'p'), cross(-1, -q, 'p*'), point(at, 'jω', 'ink')] };
      }, 270),
      ask: [number('到 p 的距离', v => v.d1), number('到 p* 的距离', v => v.d2), number('|G|', v => v.m)],
      sol: [['|s − p| 就是两点之间的距离', v => $t`d_1 = √(1 + (${v.w} − √7)²) = ${U.f(v.d1, 3)}。`],
        ['另一根杆在下面，纵向距离是两者相加', v => $t`d_2 = √(1 + (${v.w} + √7)²) = ${U.f(v.d2, 3)}。`],
        ['积的长度等于长度的积', v => $t`|G| = 8/(d_1·d_2) = ${U.f(v.m, 3)}。`]],
      chk: '和直接代入 8/|8 − ω² + j2ω| 一样。', way: '离某个极点越近，对应的距离越小，高度越高。', trap: '两个距离相加而不是相乘。' },
    { id: 'coef', lv: 2, kp: [terK], t: '拆成两块各自的系数',
      vars: { k: [6, 8, 12], a: [1, 2, 1], b: [3, 4, 5] },
      calc: v => ({ A: v.k / (v.b - v.a), B: -v.k / (v.b - v.a), g0: v.k / (v.a * v.b) }),
      stem: v => $t`G(s) = ${v.k}/[(s + ${v.a})(s + ${v.b})] 拆成 A/(s + ${v.a}) + B/(s + ${v.b})。求 A、B 和 G(0)。`,
      fig: (el, v) => drillPlot(el, i => ({
        xr: [0, 6], yr: [-v.k / (v.b - v.a) / v.b * 1.3, v.k / (v.b - v.a) / v.a * 1.15], xlabel: 'σ',
        traces: [{ points: values(6, x => v.k / ((x + v.a) * (x + v.b))) }, ...(i < 1 ? [] : [{ points: values(6, x => v.A / (x + v.a)), color: 'gold', dash: [5, 4] }, { points: values(6, x => v.B / (x + v.b)), color: 'red', dash: [5, 4] }])]
      }), 220),
      ask: [number('A', v => v.A), number('B', v => v.B), number('G(0)', v => v.g0)],
      sol: [['两边乘第一个分母，再令 s 走到第一个极点，另一项消失', v => $t`A = ${v.k}/(${v.b} − ${v.a}) = ${U.f(v.A, 3)}。`],
        ['对另一个极点做同样的事', v => $t`B = ${v.k}/(${v.a} − ${v.b}) = ${U.f(v.B, 3)}。`],
        ['代 s = 0 核对', v => $t`G(0) = ${v.k}/(${v.a}·${v.b}) = ${U.f(v.g0, 3)}。`]],
      chk: '把 s = 0 代进拆开的两项再相加，应该等于 G(0)。', way: '想求哪一块的系数，就遮住那个因子，代入那个极点。', trap: 'B 忘了负号。' },
    { id: 'proper', lv: 2, kp: [terK], t: '分子分母一样高',
      vars: { m: [3, 5, 1], n: [2, 2, 4] },
      calc: v => ({ c: 1, r: v.m - v.n }),
      stem: v => $t`把 (s + ${v.m})/(s + ${v.n}) 写成 c + A/(s + ${v.n})。求 c 和 A。`,
      fig: (el, v) => drillPlot(el, i => ({
        xr: [0, 6], yr: [-1.5, 3], xlabel: 'σ',
        traces: [{ points: values(6, x => (x + v.m) / (x + v.n)) }, ...(i < 1 ? [] : [{ points: values(6, () => 1), color: 'mut', dash: [3, 4] }, { points: values(6, x => v.r / (x + v.n)), color: 'gold', dash: [5, 4] }])]
      }), 220),
      ask: [number('c', v => v.c), number('A', v => v.r)],
      sol: [['分子里先配出一个完整的分母', v => $t`s + ${v.m} = (s + ${v.n}) ${v.r < 0 ? '−' : '+'} ${Math.abs(v.r)}。`],
        ['两项分别除以分母', v => $t`原式 = 1 ${v.r < 0 ? '−' : '+'} ${Math.abs(v.r)}/(s + ${v.n})。`]],
      chk: 's 很大时原式趋于 c。', way: '分子次数不低于分母时，先分出常数项。', trap: '直接套遮盖法，漏掉常数项。' },
    { id: 'pair', lv: 3, kp: [terK, poleK], t: '一对复极点的系数',
      vars: { k: [5, 5, 10], a: [1, 2, 1], b: [2, 1, 3] },
      calc: v => ({ ai: -v.k / (2 * v.b), g0: v.k / (v.a * v.a + v.b * v.b) }),
      stem: v => $t`G(s) = ${v.k}/(s² + ${2 * v.a}s + ${v.a * v.a + v.b * v.b})。取上半平面的极点 p，求 p 的虚部、G = A/(s − p) + A*/(s − p*) 里 A 的虚部，以及 G(0)。`,
      fig: (el, v) => drillPlane(el, i => ({
        ...box(4), marks: i < 0 ? [] : [cross(-v.a, v.b, 'p'), cross(-v.a, -v.b, 'p*')]
      }), 250),
      ask: [number('p 的虚部', v => v.b), number('A 的虚部', v => v.ai), number('G(0)', v => v.g0)],
      sol: [['配方找出极点', v => $t`分母 = (s + ${v.a})² + ${v.b}²，所以 p = −${v.a} + j${v.b}。`],
        ['遮住 (s − p)，代入 p', v => $t`A = ${v.k}/(p − p*) = ${v.k}/(j${2 * v.b})，虚部为 ${U.f(v.ai, 3)}。`],
        ['代 s = 0 得直流值', v => $t`G(0) = ${v.k}/${v.a * v.a + v.b * v.b} = ${U.f(v.g0, 3)}。`]],
      chk: 'A 是纯虚数，因为分子是常数。', way: '共轭极点的系数互为共轭，只算一个就够。', trap: '1/j 写成 j。' },
    { id: 'design', lv: 3, kp: [poleK, mapK], t: '带零点的二阶环节',
      vars: { p: [2, 1, 1], q: [3, 2, 4], z: [1, 4, 2] },
      calc: v => { const k = (v.p * v.p + v.q * v.q) / v.z; return { k, m: k * Math.hypot(v.z, v.q) / (v.p * Math.hypot(v.p, 2 * v.q)) }; },
      stem: v => $t`G(s) = K(s + ${v.z}) / [(s + ${v.p})² + ${v.q}²]。要求 G(0) = 1，求 K，再求虚轴上 ω = ${v.q} 处的 |G|。`,
      fig: (el, v) => drillPlot(el, i => {
        const f = w => v.k * Math.hypot(v.z, w) / Math.hypot(v.p * v.p + v.q * v.q - w * w, 2 * v.p * w);
        return { xr: [0, 10], yr: [0, 6], xlabel: 'ω', traces: i < 0 ? [] : [{ points: values(10, f, 200) }], marks: i < 1 ? [] : [{ x: v.q, y: f(v.q), color: 'red' }] };
      }, 220),
      ask: [number('K', v => v.k), number('虚轴上那一点的 |G|', v => v.m)],
      sol: [['G(0) 的条件决定 K', v => $t`K·${v.z}/(${v.p}² + ${v.q}²) = 1，所以 K = ${U.f(v.k, 3)}。`],
        ['代入虚轴上那一点，分母里两个平方正好抵消', v => $t`分母 = (${v.p} + j${v.q})² + ${v.q}² = ${v.p * v.p} + j${2 * v.p * v.q}。`],
        ['分子分母各取长度', v => $t`|G| = ${U.f(v.k, 3)}·√(${v.z}² + ${v.q}²) / √(${v.p * v.p}² + ${2 * v.p * v.q}²) = ${U.f(v.m, 3)}。`]],
      chk: '这个频率接近极点虚部，高度应大于直流值 1。', way: '虚轴上的值就是波特图的幅值。', trap: '算分母时把同一个平方抵消两次。' }
  ]);
})();
