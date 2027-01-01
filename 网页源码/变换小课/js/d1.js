(() => {
  const { ask: quiz, number, drillPlane, drillPlot, values } = TL;
  const mulK = '乘法是转和伸', euK = '欧拉公式从哪来', sinK = '正弦是两支箭头的和', powK = '整数次幂与单位根';
  const rad = d => d * Math.PI / 180, deg = a => a * 180 / Math.PI;
  const point = (z, label, color) => ({ re: z.re, im: z.im, kind: '.', label, color });
  const span = pts => {
    const max = Math.max(1.4, ...pts.map(p => Math.max(Math.abs(p.re), Math.abs(p.im)))) * 1.2;
    return { xr: [-max, max], yr: [-max, max], xlabel: '实部', ylabel: '虚部' };
  };
  const circle = r => ({ pts: Cx.circle(Cx.c(0), r, 96), color: 'mut', dash: [3, 4], width: 1.2 });
  /* 画几支从原点出发的箭头；step 之前只画前 base 支 */
  const arrows = (el, list, base, more = []) => drillPlane(el, i => {
    const show = list.slice(0, i < 0 ? base : list.length);
    return {
      ...span(list.map(x => x.z)), curves: i < 0 ? [] : more,
      arrows: show.map(x => ({ to: x.z, color: x.c })),
      marks: show.map(x => point(x.z, x.l, x.c))
    };
  }, 250);

  Drill.add('ch1', [
    { id: 'mult', lv: 1, kp: [mulK], t: '两个复数相乘',
      vars: { a: [3, 2, 1], b: [4, 1, 3], c: [1, 2, 3], d: [1, 1, -1] },
      calc: v => ({ x: v.a * v.c - v.b * v.d, y: v.a * v.d + v.b * v.c }),
      stem: v => $t`z = ${Cx.f(Cx.c(v.a, v.b), 0)}，w = ${Cx.f(Cx.c(v.c, v.d), 0)}。求乘积 z·w 的实部和虚部。`,
      fig: (el, v) => arrows(el, [{ z: Cx.c(v.a, v.b), l: 'z', c: 'gold' }, { z: Cx.c(v.c, v.d), l: 'w', c: 'red' }, { z: Cx.c(v.x, v.y), l: 'z·w', c: 'blue' }], 2),
      ask: [number('实部', v => v.x), number('虚部', v => v.y)],
      sol: [['把两个括号逐项相乘，先不管虚实', v => $t`得到四项：${v.a}·${v.c}、${v.a}·j${v.d}、j${v.b}·${v.c}、j${v.b}·j${v.d}。`],
        ['利用 j² = −1 把最后一项归到实部', v => $t`实部 = ${v.a}·${v.c} − ${v.b}·${v.d} = ${v.x}，虚部 = ${v.a}·${v.d} + ${v.b}·${v.c} = ${v.y}。`]],
      chk: '乘积的长度应当等于两个长度相乘。', way: '展开后只要记住 j² = −1。', trap: '把 j² 当成 +1，实部的减号变成加号。' },
    { id: 'polar', lv: 1, kp: [mulK], t: '长度和角度相乘',
      vars: { r1: [2, 3, 4], t1: [30, 45, 120], r2: [3, 2, 1.5], t2: [60, 15, -30] },
      calc: v => ({ r: v.r1 * v.r2, t: v.t1 + v.t2 }),
      stem: v => $t`z 的长度 ${v.r1}、角度 ${v.t1}°，w 的长度 ${v.r2}、角度 ${v.t2}°。求 z·w 的长度和角度。`,
      fig: (el, v) => arrows(el, [{ z: Cx.polar(v.r1, rad(v.t1)), l: 'z', c: 'gold' }, { z: Cx.polar(v.r2, rad(v.t2)), l: 'w', c: 'red' }, { z: Cx.polar(v.r, rad(v.t)), l: 'z·w', c: 'blue' }], 2),
      ask: [number('长度', v => v.r), number('角度', v => v.t, '°')],
      sol: [['长度决定伸缩多少，两次伸缩要连乘', v => $t`长度 = ${v.r1} × ${v.r2} = ${v.r}。`],
        ['角度决定转多少，两次转动要累加', v => $t`角度 = ${v.t1}° ${v.t2 < 0 ? '−' : '+'} ${Math.abs(v.t2)}° = ${v.t}°。`]],
      chk: 'w 的角度为负时，结果角度应比 z 的小。', way: '乘法用极坐标做：长度乘，角度加。', trap: '把长度相加。' },
    { id: 'euler', lv: 1, kp: [euK], t: '单位圆上的一点',
      vars: { th: [60, 90, 135] }, calc: v => ({ x: +Math.cos(rad(v.th)).toFixed(12), y: +Math.sin(rad(v.th)).toFixed(12) }),
      stem: v => $t`写出 e^{jθ} 的实部和虚部，θ = ${v.th}°。`,
      fig: (el, v) => arrows(el, [{ z: Cx.polar(1, rad(v.th)), l: 'e^{jθ}', c: 'blue' }], 0, [circle(1)]),
      ask: [number('实部', v => v.x, '', 0.02), number('虚部', v => v.y)],
      sol: [['纯虚指数只改变方向，长度恒为 1', v => $t`它在单位圆上，从正实轴转过 ${v.th}°。`],
        ['按欧拉公式读两个坐标', v => $t`实部 = cos ${v.th}° = ${U.f(v.x, 3)}，虚部 = sin ${v.th}° = ${U.f(v.y, 3)}。`]],
      chk: '两个坐标的平方和等于 1。', way: 'e^{jθ} = cos θ + j sin θ，θ 用弧度或角度都可以，但要和计算器一致。', trap: '计算器在弧度模式下输入角度。' },
    { id: 'cosine', lv: 1, kp: [sinK], t: '两支反向箭头之和',
      vars: { th: [60, 30, 120] }, calc: v => ({ val: Math.cos(rad(v.th)) }),
      stem: v => $t`长度为 0.5 的两支箭头，一支角度 +${v.th}°，另一支角度 −${v.th}°。求它们之和。`,
      fig: (el, v) => drillPlane(el, i => {
        const p = Cx.polar(0.5, rad(v.th)), q = Cx.conj(p), s = Cx.add(p, q);
        return {
          ...span([p, q, Cx.c(1)]),
          arrows: i < 0 ? [{ to: p, color: 'blue' }, { to: q, color: 'gold' }] : [{ to: p, color: 'blue' }, { from: p, to: s, color: 'gold' }],
          marks: i < 0 ? [] : [point(s, '和', 'red')]
        };
      }, 240),
      ask: [number('实部', v => v.val), number('虚部', () => 0, '', 0.02)],
      sol: [['两支关于实轴对称，先看竖直分量', '一支向上、一支向下，长度相同，相加为 0。'],
        ['水平分量相同，直接相加', v => $t`2 × 0.5 × cos ${v.th}° = ${U.f(v.val, 3)}。这正是 cos ${v.th}°。`]],
      chk: '和的长度不会超过两支长度之和 1。', way: 'cos θ = (e^{jθ}+e^{−jθ})/2。', trap: '漏掉系数 0.5，得到两倍的值。' },
    { id: 'divide', lv: 2, kp: [mulK], t: '复数除法',
      vars: { a: [2, 3, 5], b: [1, 4, 5], c: [1, 1, 2], d: [-1, 1, 1] },
      calc: v => { const z = Cx.div(Cx.c(v.a, v.b), Cx.c(v.c, v.d)); return { x: z.re, y: z.im, m2: v.c * v.c + v.d * v.d }; },
      stem: v => $t`求 (${Cx.f(Cx.c(v.a, v.b), 0)}) / (${Cx.f(Cx.c(v.c, v.d), 0)})。`,
      fig: (el, v) => arrows(el, [{ z: Cx.c(v.a, v.b), l: 'z', c: 'gold' }, { z: Cx.c(v.c, v.d), l: 'w', c: 'red' }, { z: Cx.c(v.x, v.y), l: 'z/w', c: 'blue' }], 2),
      ask: [number('实部', v => v.x), number('虚部', v => v.y)],
      sol: [['分母带 j 时没法直接分开虚实，上下同乘分母的共轭', v => $t`分母变成 ${Math.abs(v.c)}² + ${Math.abs(v.d)}² = ${v.m2}，是实数。`],
        ['展开分子，再除以这个实数', v => $t`结果是 ${Cx.f(Cx.c(v.x, v.y), 2)}。`],
        ['换成长度和角度核对一遍', v => $t`z/w 的长度应为 |z|/|w| = ${U.f(Math.hypot(v.a, v.b) / Math.hypot(v.c, v.d), 3)}。`]],
      chk: '把结果乘回分母，应当得到分子。', way: '除法：上下乘分母共轭；或长度相除、角度相减。', trap: '只把分母取共轭，忘了分子也要同乘。' },
    { id: 'power', lv: 2, kp: [powK, mulK], t: '(1 + j) 的高次幂',
      vars: { n: [8, 6, 4] },
      calc: v => { const z = Cx.pow(Cx.c(1, 1), v.n); return { x: z.re, y: z.im, len: Math.pow(Math.SQRT2, v.n), ang: 45 * v.n }; },
      stem: v => $t`求 (1 + j)^{${v.n}} 的实部和虚部。`,
      fig: (el, v) => drillPlane(el, i => {
        const list = Array.from({ length: v.n + 1 }, (_, k) => Cx.pow(Cx.c(1, 1), k));
        const show = list.slice(1, i < 0 ? 2 : list.length);
        return { ...span(list), curves: i < 0 ? [] : [{ pts: list, color: 'mut', dash: [3, 4] }], arrows: show.map(z => ({ to: z, color: 'blue', width: 1.6 })), marks: [point(show.at(-1), i < 0 ? '1 + j' : '结果', 'red')] };
      }, 260),
      ask: [number('实部', v => v.x, '', 0.02), number('虚部', v => v.y)],
      sol: [['连乘时用长度和角度，不用展开', '1 + j 的长度是 √2，角度 45°。'],
        ['乘 n 次就是长度取 n 次方、角度乘 n', v => $t`长度 = (√2)^{${v.n}} = ${U.f(v.len, 3)}，角度 = ${v.n} × 45° = ${v.ang}°。`],
        ['把角度折回一圈以内，读坐标', v => $t`结果是 ${Cx.f(Cx.c(v.x, v.y), 2)}。`]],
      chk: '偶数次幂时结果落在坐标轴上。', way: '先化成 r∠θ，再用 r^n∠nθ。', trap: '把角度 45n° 直接当长度。' },
    { id: 'walk', lv: 2, kp: [euK], t: '有限步的侧向走法',
      vars: { th: [3.1416, 1.5708, 3.1416], n: [10, 10, 100] },
      calc: v => ({ len: Math.pow(1 + (v.th / v.n) ** 2, v.n / 2), step: v.th / v.n }),
      stem: v => $t`从 1 出发，每步乘 (1 + j·${v.th}/${v.n})，一共 ${v.n} 步。终点离原点多远？`,
      fig: (el, v) => drillPlane(el, i => {
        const pts = [Cx.c(1)], f = Cx.c(1, v.step);
        for (let k = 0; k < v.n; k++) pts.push(Cx.mul(pts.at(-1), f));
        return { ...span([...pts, Cx.c(-1.2)]), curves: [circle(1), ...(i < 0 ? [] : [{ pts, color: 'blue' }])], marks: [point(Cx.c(1), '起点', 'mut'), ...(i < 0 ? [] : [point(pts.at(-1), '终点', 'blue')])] };
      }, 260),
      ask: [number('长度', v => v.len)],
      sol: [['每一步乘的数长度不是 1，先算这个长度', v => $t`|1 + j${U.f(v.step, 5)}| = √(1 + ${U.f(v.step, 5)}²)。`],
        ['长度连乘 n 次', v => $t`|终点| = (1 + ${U.f(v.step ** 2, 6)})^{${v.n / 2}} = ${U.f(v.len, 4)}。`]],
      chk: '步数越多，长度越接近 1，但总比 1 大。', way: '有限步走法：长度相乘；取极限得到单位圆。', trap: '把 n 次方写成乘 n。' },
    { id: 'roots', lv: 2, kp: [powK], t: '单位根相加',
      vars: { n: [6, 8, 5], m: [2, 8, 3] },
      calc: v => ({ sum: v.m % v.n === 0 ? v.n : 0, r: v.m % v.n }),
      stem: v => $t`求和 S = Σ e^{2πj·${v.m}k/${v.n}}，k 从 0 到 ${v.n - 1}。S 是多少？`,
      fig: (el, v) => drillPlane(el, i => {
        const list = Array.from({ length: v.n }, (_, k) => Cx.polar(1, 2 * Math.PI * v.m * k / v.n)), sums = [Cx.c(0)];
        list.forEach(z => sums.push(Cx.add(sums.at(-1), z)));
        return { ...span([...sums, Cx.c(1.2)]), curves: [circle(1)], arrows: (i < 0 ? list : sums.slice(1).map((p, k) => ({ from: sums[k], to: p }))).map(x => x.to ? { ...x, color: 'blue' } : { to: x, color: 'mut' }) };
      }, 260),
      ask: [number('S', v => v.sum, '', 0.02), quiz('这几支箭头相加时发生了什么？', ['全部指向同一方向', '均匀散开，互相抵消'], v => v.r ? 1 : 0, ['只有 m 是 n 的倍数时才会同向。', 'm 是 n 的倍数时每支都指向右方。'])],
      sol: [['先看 m 是不是 n 的整数倍', v => $t`${v.m} 除以 ${v.n} 余 ${v.r}。`],
        ['余数为 0 时每项都是 1，否则用等比数列', v => v.r ? $t`公比不是 1，S = (1 − 1)/(1 − w) = 0。` : $t`每一项都是 1，S = ${v.n}。`]],
      chk: '首尾相接后：回到原点即为 0，走成直线即为 n。', way: '单位根求和只有两种结果：0 或 n。', trap: '把 m 当成项数。' },
    { id: 'phase', lv: 3, kp: [sinK, euK, mulK], t: '把正弦拆成两支',
      vars: { A: [2, 4, 6], phi: [30, 60, -45], x: [30, 60, 90] },
      calc: v => ({ half: v.A / 2, ang: v.phi + v.x, val: v.A * Math.cos(rad(v.phi + v.x)) }),
      stem: v => $t`u(t) = ${v.A}·cos(ωt + ${v.phi}°)。在 ωt = ${v.x}° 的时刻，正频率那支箭头的长度和角度是多少？u 是多少？`,
      fig: (el, v) => drillPlane(el, i => {
        const p = Cx.polar(v.half, rad(v.ang)), q = Cx.conj(p), s = Cx.add(p, q), r = v.A * 1.15;
        return {
          xr: [-r, r], yr: [-r * 0.7, r * 0.7], xlabel: '实部', ylabel: '虚部', curves: [circle(v.half)],
          arrows: i < 0 ? [{ to: p, color: 'blue' }] : [{ to: p, color: 'blue' }, { from: p, to: s, color: 'gold' }],
          marks: [point(p, '+ω', 'blue'), ...(i < 1 ? [] : [point(s, 'u', 'red')])]
        };
      }, 250),
      ask: [number('长度', v => v.half), number('角度', v => v.ang, '°'), number('u', v => v.val)],
      sol: [['实正弦等于两支共轭箭头之和，每支分到一半幅值', v => $t`A cos θ = (A/2)e^{jθ} + (A/2)e^{−jθ}，每支长 ${v.half}。`],
        ['正频率那支的角度是初相加上转过的角', v => $t`角度 = ${v.phi}° + ${v.x}° = ${v.ang}°。`],
        ['两支相加，虚部抵消，读实部', v => $t`u = 2 × ${v.half} × cos ${v.ang}° = ${U.f(v.val, 3)}。`]],
      chk: 'u 的绝对值不超过给定的幅值。', way: '初相属于复数系数，时间只转动箭头。', trap: '忘了两支各只分到一半幅值。' },
    { id: 'motor', lv: 3, kp: [mulK, sinK], t: '电机遇到一个正弦',
      vars: { w: [2, 4, 6] },
      calc: v => { const g = Cx.div(Cx.c(1), Cx.c(1, 0.5 * v.w)); return { m: Cx.abs(g), p: deg(Cx.arg(g)), den: Math.hypot(1, 0.5 * v.w) }; },
      stem: v => $t`电机传递函数 G(s) = 1/(0.5s + 1)。输入 cos(${v.w}t)，稳态时输出是输入的 G(j${v.w}) 倍。求它的幅值和相位。`,
      fig: (el, v) => drillPlot(el, i => ({
        xr: [0, 2 * Math.PI], yr: [-1.2, 1.2], xlabel: 'ωt / rad',
        traces: [{ points: values(2 * Math.PI, x => Math.cos(x)), color: 'mut' }, ...(i < 1 ? [] : [{ points: values(2 * Math.PI, x => v.m * Math.cos(x + rad(v.p))), color: 'blue' }])]
      }), 220),
      ask: [number('幅值', v => v.m), number('相位', v => v.p, '°')],
      sol: [['把 s 换成 jω，G 变成一个复数，也就是一次转和伸', v => $t`G = 1/(1 + j(${v.w} × 0.5))。`],
        ['分母先化成长度和角度', v => $t`分母长度 = √(1 + ${(v.w / 2) ** 2}) = ${U.f(v.den, 3)}，角度为 ${U.f(-v.p, 2)}°。`],
        ['取倒数：长度取倒数，角度取相反数', v => $t`幅值 = ${U.f(v.m, 3)}，相位 = ${U.f(v.p, 2)}°。`]],
      chk: '频率越高，幅值越小，相位越接近 −90°。', way: '主课第 10 章的频率响应就是在每个 ω 做一次复数乘法。', trap: '相位取成正号。' }
  ]);
})();
