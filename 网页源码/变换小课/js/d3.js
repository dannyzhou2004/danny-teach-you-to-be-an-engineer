(() => {
  const { number, drillPlane, drillPlot, values } = TL;
  const eachK = '每个零点极点各贡献一圈', argK = '辐角原理', nyqK = '从辐角原理到奈奎斯特', dirK = '方向和数法';
  const deg = a => a * 180 / Math.PI;
  const zeroAt = (re, im, label) => ({ re, im, kind: 'o', color: 'blue', label });
  const poleAt = (re, im, label) => ({ re, im, kind: 'x', label });
  const ring = r => ({ pts: Cx.circle(Cx.c(0), r, 96), color: 'mut', width: 1.4, arrow: true });
  const plane = (max, more) => ({ xr: [-max, max], yr: [-max, max], xlabel: '实部', ylabel: '虚部', ...more });
  /* 开环 K/[s(s + a)(s + b)] 的曲线，画到 −1 附近 */
  const loopPlot = (el, v, K) => drillPlane(el, i => {
    const L = Cx.ratio([K(v)], [1, v.a + v.b, v.a * v.b, 0]);
    const pts = sign => Array.from({ length: 300 }, (_, k) => L(Cx.c(0, sign * 0.1 * Math.pow(200, k / 299))));
    return {
      xr: [-2.6, 0.6], yr: [-1.4, 1.4], xlabel: 'Re L', ylabel: 'Im L',
      curves: i < 0 ? [{ pts: pts(1), color: 'blue', width: 2, arrow: true }] : [{ pts: pts(1), color: 'blue', width: 2, arrow: true }, { pts: pts(-1).reverse(), color: 'gold', width: 2, arrow: true }],
      marks: [poleAt(-1, 0, '−1')]
    };
  }, 240);

  Drill.add('ch3', [
    { id: 'one', lv: 1, kp: [eachK], t: '一个零点在圈里吗',
      vars: { a: [0.5, 2.5, 1], b: [0.5, 1, 1.5] },
      calc: v => ({ d: Math.hypot(v.a, v.b), n: Math.hypot(v.a, v.b) < 2 ? 1 : 0 }),
      stem: v => $t`f(s) = s − (${v.a} + j${v.b})。沿圆心在原点、半径 2 的圆逆时针走一圈，映像绕原点逆时针几圈？先求零点到原点的距离。`,
      fig: (el, v) => drillPlane(el, i => plane(3.2, { curves: [ring(2)], arrows: i < 0 ? [] : [{ to: Cx.c(v.a, v.b), color: 'gold', label: '距离' }], marks: [zeroAt(v.a, v.b, '零点')] }), 250),
      ask: [number('零点到原点的距离', v => v.d), number('圈数', v => v.n)],
      sol: [['圈里还是圈外，看距离和半径', v => $t`距离 = √(${v.a}² + ${v.b}²) = ${U.f(v.d, 3)}。`],
        ['圈里的零点贡献一圈，圈外的不贡献', v => $t`半径是 2，所以圈数为 ${v.n}。`]],
      chk: '圈外时箭头只来回摆，净变化为零。', way: '先判断在里在外，再数贡献。', trap: '看到零点就记一圈。' },
    { id: 'mix', lv: 1, kp: [argK], t: '几个零点几个极点',
      vars: { z: [2, 0, 3], p: [0, 3, 3] },
      calc: v => ({ n: v.z - v.p }),
      stem: v => $t`圈里有 ${v.z} 个零点、${v.p} 个极点（重根按个数算）。路逆时针走一圈，映像绕原点几圈？逆时针记正。`,
      fig: (el, v) => drillPlane(el, i => plane(3, { curves: [ring(2)], marks: [...Array.from({ length: v.z }, (_, k) => zeroAt(-1.2 + 0.9 * k, 0.7, k ? '' : '零点')), ...Array.from({ length: v.p }, (_, k) => poleAt(-1.2 + 0.9 * k, -0.7, k ? '' : '极点'))] }), 230),
      ask: [number('圈数', v => v.n)],
      sol: [['每个零点加一圈，每个极点减一圈', v => $t`圈数 = ${v.z} − ${v.p} = ${v.n}。`]],
      chk: '零点和极点一样多时，净圈数为 0。', way: 'N = Z − P。', trap: '把极点也记成正数。' },
    { id: 'sum', lv: 1, kp: [eachK], t: '辐角逐个相加',
      vars: { x: [1, 0, 2], y: [2, 1, 1] },
      calc: v => { const t = deg(Math.atan2(v.y, v.x + 1) - Math.atan2(v.y, v.x + 2)); return { a: deg(Math.atan2(v.y, v.x + 1)), b: deg(Math.atan2(v.y, v.x + 2)), t }; },
      stem: v => $t`f(s) = (s + 1)/(s + 2)。在 s = ${v.x} + j${v.y} 处，分别求分子、分母的辐角和 arg f。`,
      fig: (el, v) => drillPlane(el, i => plane(4, { arrows: i < 0 ? [] : [{ from: Cx.c(-1), to: Cx.c(v.x, v.y), color: 'blue' }, { from: Cx.c(-2), to: Cx.c(v.x, v.y), color: 'gold' }], marks: [zeroAt(-1, 0, '零点'), poleAt(-2, 0, '极点'), { re: v.x, im: v.y, kind: '.', color: 'ink', label: 's' }] }), 250),
      ask: [number('arg(s + 1)', v => v.a, '°'), number('arg(s + 2)', v => v.b, '°'), number('arg f', v => v.t, '°')],
      sol: [['每个因子的辐角是从它指向 s 的箭头角度', v => $t`arg(s + 1) = atan(${v.y}/${v.x + 1}) = ${U.f(v.a, 2)}°。`],
        ['极点的箭头做减法', v => $t`arg(s + 2) = ${U.f(v.b, 2)}°，arg f = ${U.f(v.a, 2)}° − ${U.f(v.b, 2)}° = ${U.f(v.t, 2)}°。`]],
      chk: '零点比极点离 s 近，箭头更陡，差值为正。', way: '零点加角度，极点减角度。', trap: '分母的角度也做加法。' },
    { id: 'cross', lv: 1, kp: [dirK], t: '射线数交点',
      vars: { up: [2, 1, 3], down: [0, 2, 1] },
      calc: v => ({ n: v.up - v.down }),
      stem: v => $t`从待查的点向右画射线，曲线向上穿过 ${v.up} 次，向下穿过 ${v.down} 次。曲线逆时针绕这个点几圈？`,
      fig: (el, v) => drillPlane(el, i => plane(3.2, { curves: [{ pts: [Cx.c(0), Cx.c(3)], color: 'gold', dash: [4, 4] }], marks: [{ re: 0, im: 0, kind: '.', color: 'gold', label: '点' }, ...Array.from({ length: v.up + v.down }, (_, k) => ({ re: 0.4 + 0.45 * k, im: 0, kind: '.', color: k < v.up ? 'red' : 'ink', label: i < 0 ? '' : k < v.up ? '+1' : '−1' }))] }), 200),
      ask: [number('圈数', v => v.n)],
      sol: [['向上记 +1，向下记 −1，加起来', v => $t`圈数 = ${v.up} − ${v.down} = ${v.n}。`]],
      chk: '射线换一个方向，圈数应该一样。', way: '射线只要不经过曲线的尖点就行。', trap: '只数交点个数，不带符号。' },
    { id: 'circle', lv: 2, kp: [argK], t: '先找零点极点再数圈',
      vars: { r: [1.5, 3, 0.5], z: [1, 1, 1] },
      calc: v => ({ Z: 1 < v.r ? 1 : 0, P: Math.sqrt(5) < v.r ? 2 : 0, n: (1 < v.r ? 1 : 0) - (Math.sqrt(5) < v.r ? 2 : 0) }),
      stem: v => $t`f(s) = (s + 1)/(s² + 2s + 5)，路是圆心在原点、半径 ${v.r} 的圆（逆时针）。求圈内零点数、极点数和映像绕原点的圈数。`,
      fig: (el, v) => drillPlane(el, i => ({ xr: [-4, 3], yr: [-3.4, 3.4], xlabel: 'σ', ylabel: 'ω', curves: [ring(v.r)], marks: i < 0 ? [] : [zeroAt(-1, 0, '零点'), poleAt(-1, 2, '极点'), poleAt(-1, -2)] }), 250),
      ask: [number('零点数 Z', v => v.Z), number('极点数 P', v => v.P), number('圈数', v => v.n)],
      sol: [['分子分母分别找根', 'z = −1，p = −1 ± j2。'],
        ['比距离和半径', v => $t`零点距离 1，极点距离 √5 ≈ 2.236，半径 ${v.r}，所以 Z = ${v.Z}，P = ${v.P}。`],
        ['用辐角原理', v => $t`圈数 = Z − P = ${v.n}。`]],
      chk: '半径很大时圈数等于 −1，因为极点比零点多一个。', way: '不用画图，只看根和半径。', trap: '重根或共轭根只算一个。' },
    { id: 'crossing', lv: 2, kp: [nyqK], t: '曲线和负实轴在哪交',
      vars: { a: [2, 1, 3], b: [10, 5, 6] },
      calc: v => ({ w: Math.sqrt(v.a * v.b), Kc: v.a * v.b * (v.a + v.b) }),
      stem: v => $t`L(s) = K/[s(s + ${v.a})(s + ${v.b})]。求 L(jω) 穿过负实轴的频率和使它正好过 −1 的增益 K。`,
      fig: (el, v) => loopPlot(el, v, x => x.a * x.b * (x.a + x.b)),
      ask: [number('交点频率 ω', v => v.w, 'rad/s'), number('临界增益 K', v => v.Kc)],
      sol: [['分母展开后代 s = jω', v => $t`分母 = −${v.a + v.b}ω² + jω(${v.a * v.b} − ω²)。`],
        ['交点处虚部为零', v => $t`ω² = ${v.a * v.b}，ω = ${U.f(v.w, 3)}。`],
        ['此时分母是负实数，令 L = −1', v => $t`L = −K/(${v.a + v.b}·${v.a * v.b})，K = ${v.Kc}。`]],
      chk: '用闭环特征方程的劳斯判据会得到同一个 K。', way: '虚部为零定频率，实部定增益。', trap: '虚部为零时取 ω = 0。' },
    { id: 'count', lv: 2, kp: [nyqK], t: '圈数和不稳定根',
      vars: { a: [2, 1, 3], b: [10, 5, 6], f: [0.5, 2, 3] },
      calc: v => { const Kc = v.a * v.b * (v.a + v.b); return { K: v.f * Kc, N: v.f > 1 ? 2 : 0 }; },
      stem: v => $t`L(s) = K/[s(s + ${v.a})(s + ${v.b})]，K = ${v.K}。用奈奎斯特判据求顺时针净圈数 N 和闭环右半平面极点数 Z。`,
      fig: (el, v) => loopPlot(el, v, x => x.K),
      ask: [number('N', v => v.N), number('Z', v => v.N)],
      sol: [['先找临界增益', v => $t`K_c = ${v.a}·${v.b}·${v.a + v.b} = ${v.a * v.b * (v.a + v.b)}。`],
        ['比较 K 与 K_c，决定曲线绕不绕 −1', v => $t`K = ${v.K}，N = ${v.N}。`],
        ['开环右半平面极点数为零', v => $t`P = 0，Z = N + P = ${v.N}。`]],
      chk: 'K 越过临界时，圈数一下从 0 跳到 2。', way: '交点在 −1 左边就绕两圈。', trap: '只看一半曲线，记成 1 圈。' },
    { id: 'unstable', lv: 2, kp: [nyqK, dirK], t: '开环不稳定的一阶环节',
      vars: { a: [1, 2, 3], K: [3, 1, 6] },
      calc: v => ({ P: 1, N: v.K > v.a ? -1 : 0, Z: v.K > v.a ? 0 : 1, p: v.a - v.K }),
      stem: v => $t`L(s) = ${v.K}/(s − ${v.a})。求开环右半平面极点数 P、顺时针净圈数 N、闭环右半平面极点数 Z 和闭环极点位置。`,
      fig: (el, v) => drillPlane(el, i => ({
        xr: [-Math.max(1.4, v.K / v.a) - 0.3, 0.5], yr: [-v.K / v.a / 2 - 0.6, v.K / v.a / 2 + 0.6], xlabel: 'Re L', ylabel: 'Im L',
        curves: i < 0 ? [] : [{ pts: Cx.circle(Cx.c(-v.K / v.a / 2), v.K / v.a / 2, 120, 0, 360), color: 'blue', width: 2, arrow: true }],
        marks: [poleAt(-1, 0, '−1')]
      }), 230),
      ask: [number('P', v => v.P), number('N', v => v.N), number('Z', v => v.Z), number('闭环极点', v => v.p)],
      sol: [['开环分母的根在右半平面', v => $t`极点 ${v.a}，所以 P = 1。`],
        ['曲线是穿过原点、圆心在负实轴上的圆，逆时针走', v => $t`圆的左端是 ${U.f(-v.K / v.a, 3)}，所以 N = ${v.N}。`],
        ['用判据，再解方程核对', v => $t`Z = N + P = ${v.Z}；s − ${v.a} + ${v.K} = 0 给出 s = ${v.p}。`]],
      chk: '放大倍数比开环极点的数值大，闭环极点才在左半平面。', way: '开环不稳定时，恰好需要逆时针绕一圈。', trap: '看到绕了圈就判不稳定。' },
    { id: 'gainmargin', lv: 3, kp: [nyqK, dirK], t: '离不稳定还有多远',
      vars: { a: [2, 1, 3], b: [10, 5, 6], K: [30, 10, 60] },
      calc: v => { const Kc = v.a * v.b * (v.a + v.b); return { x: -v.K / Kc, gm: Kc / v.K }; },
      stem: v => $t`L(s) = ${v.K}/[s(s + ${v.a})(s + ${v.b})]。求曲线与负实轴交点的值，以及增益还能放大几倍到临界。`,
      fig: (el, v) => loopPlot(el, v, x => x.K),
      ask: [number('交点', v => v.x), number('放大倍数', v => v.gm)],
      sol: [['交点频率的平方是两个非零极点之积，代入得实数值', v => $t`ω² = ${v.a * v.b}，L = −${v.K}/(${v.a + v.b}·${v.a * v.b}) = ${U.f(v.x, 4)}。`],
        ['增益放大会按比例拉长曲线，所以临界倍数是交点长度的倒数', v => $t`倍数 = 1/${U.f(-v.x, 4)} = ${U.f(v.gm, 3)}。`],
        ['这就是主课里的增益裕度', v => $t`倍数大于 1，闭环稳定，N = 0。`]],
      chk: '倍数乘上 K 应该等于临界增益。', way: '增益只缩放曲线，不转动它。', trap: '把交点值直接当裕度。' },
    { id: 'design', lv: 3, kp: [argK, dirK], t: '由圈数反推零点个数',
      vars: { n: [2, -1, 0], P: [1, 2, 2] },
      calc: v => ({ Z: v.n + v.P, cw: -v.n || 0 }),
      stem: v => $t`圈里有 ${v.P} 个极点，映像绕原点逆时针 ${v.n} 圈（负数表示顺时针）。求圈内零点数，并写出按顺时针记正时的圈数。`,
      fig: (el, v) => drillPlane(el, i => {
        const m = Math.abs(v.n), sense = v.n < 0 ? -1 : 1;
        const pts = m ? Array.from({ length: 200 * m + 1 }, (_, k) => { const t = 2 * Math.PI * m * k / (200 * m); return Cx.polar(1.6 + 0.35 * Math.cos(t / m), sense * t); }) : Cx.circle(Cx.c(1.9), 0.9, 120);
        return plane(3, { curves: [{ pts, color: 'blue', width: 2, arrow: true }], marks: [{ re: 0, im: 0, kind: '.', color: 'red', label: '原点' }] });
      }, 250),
      ask: [number('零点数 Z', v => v.Z), number('顺时针记正的圈数', v => v.cw)],
      sol: [['辐角原理：逆时针圈数 = Z − P', v => $t`Z = 圈数 + P = ${v.n} + ${v.P} = ${v.Z}。`],
        ['换一个方向约定，数值反号', v => $t`顺时针记正时是 ${v.cw}。`]],
      chk: '零点个数不能是负数。', way: '先认清方向约定，再代公式。', trap: '把顺时针的数当成逆时针。' }
  ]);
})();
