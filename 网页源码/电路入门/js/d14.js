/* 第 14 章习题：变换与反变换、运算电路、零极点、稳定性、二端口 */
(function () {
  const { n } = DL, P = x => +x.toFixed(6), E = Math.exp;
  const lit = (S, list) => { S.light(list || []); return S; };
  const X = (id, k, at, l, txt, more) => Object.assign({ id, k, at, l, txt, v: 1 }, more || {});
  const series = (el, u, parts, light) => lit(DL.sch(el, { w: 22, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [17, 2]], [[3, 11], [17, 11]]],
    parts: [{ id: 'U', k: 'V', at: [3, 2, 3, 11], l: 'U(s)', txt: u, v: 1 }, X(parts[0][0], parts[0][1], [5, 2, 11, 2], parts[0][2], parts[0][3]), X(parts[1][0], parts[1][1], [17, 2, 17, 11], parts[1][2], parts[1][3], { side: -1 })] }, false), light);
  const rlcS = (el, u, r, l, c, light) => lit(DL.sch(el, { w: 27, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [13, 2]], [[21, 2], [23, 2]], [[3, 11], [23, 11]]],
    parts: [{ id: 'U', k: 'V', at: [3, 2, 3, 11], l: 'U(s)', txt: u, v: 1 }, X('R', 'R', [5, 2, 11, 2], 'R', r), X('L', 'L', [13, 2, 21, 2], 'sL', l), X('C', 'C', [23, 2, 23, 11], '1/(sC)', c, { side: -1 })] }, false), light);
  const tnet = (el, a, b, c, light) => lit(DL.sch(el, { w: 25, h: 13, min: 10, color: false, wires: [[[2, 3], [4, 3]], [[10, 3], [15, 3]], [[21, 3], [23, 3]], [[2, 11], [12, 11]], [[12, 11], [23, 11]]],
    parts: [X('a', 'R', [4, 3, 10, 3], 'R_a', a), X('b', 'R', [15, 3, 21, 3], 'R_b', b), X('c', 'R', [12, 3, 12, 11], 'R_c', c)], notes: [{ at: [1, 3.4], t: '1', an: 'end' }, { at: [24, 3.4], t: '2', an: 'start' }, { at: [1, 11.4], t: '1′', an: 'end' }, { at: [24, 11.4], t: '2′', an: 'start' }] }, false), light);
  const curve = (el, f, tr, yr, o) => DL.cfig(el, 210, (c, s) => {
    const F = DL.plot(c, { xr: [0, tr], yr, xl: 't / s', yl: (o && o.yl) || 'f(t)', c: [{ f, col: U.C.red, m: 500 }] });
    if (o && o.final != null && s >= 0) U.hline(c.ctx, F, o.final, U.C.blue, [5, 4]);
    if (s >= 1) U.dot(c.ctx, F, 0, f(0), U.C.ink, 5);
  });

  Drill.add('ch14', [
    { id: 'pair', lv: 1, kp: ['拉普拉斯变换'], t: '认出象函数',
      vars: { c: [0, 1, 2], a: [2, 3, 5] },
      calc: v => ({}),
      stem: v => [$t`f(t) = e^{−${v.a}t}（t ≥ 0）的象函数是哪一个？`, $t`f(t) = t·e^{−${v.a}t}（t ≥ 0）的象函数是哪一个？`, $t`f(t) = sin ${v.a}t（t ≥ 0）的象函数是哪一个？`][v.c],
      fig: (el, v) => curve(el, [t => E(-v.a * t), t => t * E(-v.a * t), t => Math.sin(v.a * t)][v.c], 4, [[0, 1.1], [0, 1 / v.a], [-1.2, 1.2]][v.c]),
      ask: [{ q: '象函数', o: ['1/(s + a)', '1/(s + a)²', 'a/(s² + a²)', 's/(s² + a²)'], a: v => v.c, why: ['指数函数对应一阶单极点。', '多乘一个 t，极点变成二重。', '正弦的分子是 ω，分母是一对虚轴极点。', '这个是余弦的象函数。'] }],
      hint: ['先看极点在哪里、是几重。'],
      sol: [['先找出这个时间函数的极点：极点的位置和重数，直接决定象函数分母的样子', v => [$t`单个负实极点 s = −${v.a}。`, $t`二重极点 s = −${v.a}。`, $t`一对虚轴极点 s = ±j${v.a}。`][v.c]], ['再对照基本变换对写出象函数：分母由极点决定，分子按函数类型查表确定', v => [$t`<span class="f">F(s) = 1/(s + ${v.a})</span>`, $t`<span class="f">F(s) = 1/(s + ${v.a})²</span>`, $t`<span class="f">F(s) = ${v.a}/(s² + ${v.a * v.a})</span>`][v.c]]],
      chk: 'f(0+) = lim sF(s)。', way: '几个基本对背熟。', trap: '正弦和余弦的分子弄反。' },

    { id: 'ivt', lv: 1, kp: ['拉普拉斯变换'], t: '初值和终值',
      vars: { a: [2, 4, 3], b: [12, 8, 30], c: [3, 2, 5] },
      calc: v => ({ f0: v.a, fi: P(v.b / v.c) }),
      stem: v => $t`F(s) = (${v.a}s + ${v.b})/(s(s + ${v.c}))。不做反变换，求 f(0+) 和 f(∞)。`,
      fig: (el, v) => curve(el, t => v.b / v.c + (v.a - v.b / v.c) * E(-v.c * t), 3, [0, Math.max(v.a, v.b / v.c) * 1.3], { final: v.b / v.c }),
      ask: [{ l: 'f(0+) =', a: v => v.f0 }, { l: 'f(∞) =', a: v => v.fi }],
      hint: ['sF(s) 分别取 s → ∞ 和 s → 0。'],
      sol: [['先把 F(s) 乘上 s：初值和终值定理看的都是 sF(s)，分母里的 s 正好约掉', v => $t`<span class="f">sF(s) = (${v.a}s + ${v.b})/(s + ${v.c})</span>`], ['再取两个极限：s 趋于无穷大得初值，s 趋于零得终值，不用做反变换', v => $t`<span class="f">f(0+) = ${v.a}，f(∞) = ${v.b}/${v.c} = ${n(v.fi)}</span>`]],
      chk: 'sF(s) 的极点在左半平面，终值定理可用。', way: '检验反变换结果的快捷办法。', trap: '两个极限取反。' },

    { id: 'model', lv: 1, kp: ['运算电路模型'], t: '带初值的运算模型',
      vars: { L: [2, 0.5, 4], I: [3, 4, 0.5], C: [0.5, 0.2, 0.1], U: [10, 6, 20], s: [1, 2, 5] },
      calc: v => ({ VL: P(v.L * v.I), ZL: P(v.L * v.s), ZC: P(1 / (v.s * v.C)), VC: P(v.U / v.s) }),
      stem: v => $t`电感 ${n(v.L)} H，初始电流 ${n(v.I)} A；电容 ${n(v.C)} F，初始电压 ${v.U} V。求两个附加电源的数值，以及在 s = ${v.s} 处的运算阻抗和电容附加电压的象函数值。`,
      fig: (el, v) => DL.fig(i => series(el, 'U(s)', [['L', 'L', 'sL', n(v.L) + 's'], ['C', 'C', '1/(sC)', '1/(' + n(v.C) + 's)']], [['L'], ['L'], ['C'], ['C']][i])),
      ask: [{ l: '电感附加电源 L·i(0) =', a: v => v.VL, u: 'V·s' }, { l: 'sL =', a: v => v.ZL, u: 'Ω' }, { l: '1/(sC) =', a: v => v.ZC, u: 'Ω' }, { l: 'u(0)/s =', a: v => v.VC, u: 'V·s' }],
      hint: ['电感附加源是 L·i(0)，电容附加源是 u(0)/s。'],
      sol: [['先写电感的运算模型：对 u = L di/dt 做变换会带出初值，即 sL 串一个附加电源', v => $t`<span class="f">U_L = sL·I − L·i(0)，L·i(0) = ${n(v.VL)}，sL = ${n(v.ZL)} Ω</span>`], ['接着认清附加电源的方向：它代表电感原有的储能，要推着初始电流继续流', '电感附加电压源与初始电流方向相关，在电路图上要让它帮助原电流继续流。'], ['再写电容的运算模型：电压是初值加上电流的积累，变换后是 1/(sC) 串附加源', v => $t`<span class="f">U_C = I/(sC) + u(0)/s，1/(sC) = ${n(v.ZC)} Ω</span>`], ['最后算电容的附加电源：初始电压是个常数，常数的象函数就是它除以 s', v => $t`<span class="f">u(0)/s = ${n(v.VC)}</span>`]],
      chk: '初值为零时附加源消失。', way: '元件各记一条变换式。', trap: '电感附加源写成 i(0)/s 的电压。' },

    { id: 'pf', lv: 1, kp: ['部分分式反变换'], t: '两个实极点',
      vars: { K: [6, 20, 12], a: [1, 2, 1], b: [3, 7, 4], c: [2, 1, 3] },
      calc: v => { const K1 = v.K * (v.c - v.a) / (v.b - v.a), K2 = v.K * (v.c - v.b) / (v.a - v.b); return { K1: P(K1), K2: P(K2) }; },
      stem: v => $t`F(s) = ${v.K}(s + ${v.c})/((s + ${v.a})(s + ${v.b}))。写成 K_1/(s + ${v.a}) + K_2/(s + ${v.b})，求两个系数。`,
      fig: (el, v) => curve(el, t => v.K * ((v.c - v.a) * E(-v.a * t) - (v.c - v.b) * E(-v.b * t)) / (v.b - v.a), 4, [0, v.K * 1.15]),
      ask: [{ l: 'K_1 =', a: v => v.K1 }, { l: 'K_2 =', a: v => v.K2 }],
      hint: ['求 K_1：盖住 (s + a)，把 s = −a 代入其余部分。'],
      sol: [['先求第一项的系数：两边乘上它的分母再代入极点，别的项就自动消掉', v => $t`<span class="f">K_1 = ${v.K}(−${v.a} + ${v.c})/(−${v.a} + ${v.b}) = ${n(v.K1)}</span>`], ['第二个系数用同样的办法：乘上另一个分母，代入另一个极点，第一项就没了', v => $t`<span class="f">K_2 = ${v.K}(−${v.b} + ${v.c})/(−${v.b} + ${v.a}) = ${n(v.K2)}</span>`], ['最后反变换回时间域：每个 K/(s + p) 都对应一个指数项，分别写出再相加', v => $t`<span class="f">f(t) = ${n(v.K1)}e^{−${v.a === 1 ? '' : v.a}t} + ${n(v.K2)}e^{−${v.b}t}</span>`]],
      chk: 'K_1 + K_2 = f(0+) = 分子最高次系数。', way: '留数法逐个求。', trap: '代入时符号出错。' },

    { id: 'rc', lv: 2, kp: ['运算电路模型', '部分分式反变换'], t: '带初值的 RC 充电',
      vars: { Us: [10, 24, 12], U0: [4, 6, 18], R: [2, 5, 1], C: [0.5, 0.2, 2], t: [1, 2, 3] },
      calc: v => { const tau = v.R * v.C; return { tau: P(tau), K: P(v.U0 - v.Us), u: P(v.Us + (v.U0 - v.Us) * E(-v.t / tau)) }; },
      stem: v => $t`R = ${v.R} Ω、C = ${n(v.C)} F，电容初始电压 ${v.U0} V，t = 0 时接到 ${v.Us} V。用运算法求 u_C(t)，并给出 t = ${v.t} s 时的值。`,
      fig: (el, v) => DL.fig(i => series(el, v.Us + '/s', [['R', 'R', 'R', v.R + ' Ω'], ['C', 'C', '1/(sC)', v.U0 + $t('/s 串联')]], [['C'], ['R', 'C'], ['R'], ['C']][i])),
      ask: [{ l: '时间常数 =', a: v => v.tau, u: 's' }, { l: '指数项系数 =', a: v => v.K, u: 'V' }, { l: 'u_C =', a: v => v.u, u: 'V' }],
      hint: ['回路电流 I(s) = (U_s/s − u_0/s)/(R + 1/(sC))。'],
      sol: [['先求回路电流：电容的初值源顶着电源，两者相减，再除以回路的运算阻抗', v => $t`<span class="f">I(s) = (${v.Us} − ${v.U0})/(${v.R}·(s + 1/${n(v.tau)}))</span>`], ['再写电容电压：模型里电容是 1/(sC) 串一个初值源，两部分电压要加起来', v => $t`<span class="f">U_C(s) = I(s)/(sC) + ${v.U0}/s</span>`], ['把结果拆成部分分式：拆成最简单的两项后，每一项都能直接查表反变换', v => $t`<span class="f">U_C(s) = ${v.Us}/s + (${v.U0} − ${v.Us})/(s + 1/${n(v.tau)})</span>`], ['最后反变换并代入时刻：常数项是稳态值，指数项是慢慢消失的暂态部分', v => $t`<span class="f">u_C(t) = ${v.Us} + (${n(v.K)})e^{−t/${n(v.tau)}}，u_C(${v.t}) = ${n(v.u, 2)} V</span>`]],
      chk: 't = 0 时等于初值。', way: '与三要素法结果一致。', trap: '漏掉初值电源。' },

    { id: 'rlc', lv: 2, kp: ['部分分式反变换', '运算电路模型'], t: '过阻尼串联 RLC',
      vars: { U: [10, 12, 24], R: [4, 5, 6], k: [3, 4, 5], b: [3, 4, 5], a: [1, 1, 1] },
      calc: v => { const K = v.U / (v.b - v.a); return { K: P(K), tm: P(Math.log(v.b / v.a) / (v.b - v.a)) }; },
      stem: v => $t`串联 R = ${v.a + v.b} Ω、L = 1 H、C = 1/${v.a * v.b} F，零初值，接 ${v.U} V。电流可写成 i = K(e^{−${v.a === 1 ? '' : v.a}t} − e^{−${v.b}t})。求 K 和电流达到最大值的时刻。`,
      fig: (el, v) => DL.fig(i => rlcS(el, v.U + '/s', (v.a + v.b) + ' Ω', 's', v.a * v.b + '/s', [['R', 'L', 'C'], ['U'], []][i])),
      ask: [{ l: 'K =', a: v => v.K, u: 'A' }, { l: 't_{m} =', a: v => v.tm, u: 's' }],
      hint: ['I(s) = U/(s² + Rs + 1/C)。'],
      sol: [['先用运算电路求电流：零初值不用加附加源，电源除以三个串联的运算阻抗', v => $t`<span class="f">I(s) = (${v.U}/s)/(${v.a + v.b} + s + ${v.a * v.b}/s) = ${v.U}/((s + ${v.a})(s + ${v.b}))</span>`], ['再做部分分式：两个极点的系数大小相等、符号相反，所以只用求一个 K', v => $t`<span class="f">K = ${v.U}/(${v.b} − ${v.a}) = ${n(v.K)} A</span>`], ['最后找电流最大的时刻：曲线到最高点时斜率为零，所以令 i(t) 的导数等于零', v => $t`<span class="f">t_{m} = ln(${v.b}/${v.a})/(${v.b} − ${v.a}) = ${n(v.tm)} s</span>`]],
      chk: 'i(0) = 0，且 di/dt 在 0 时等于 U/L。', way: '先求电流，其余量由它推出。', trap: '把 1/C 写成 C。' },

    { id: 'cplx', lv: 2, kp: ['部分分式反变换', '稳定性与响应'], t: '复数极点的反变换',
      vars: { K: [20, 30, 52], a: [3, 1, 2], w: [4, 3, 6] },
      calc: v => ({ amp: P(v.K / v.w), c1: 2 * v.a, c0: v.a * v.a + v.w * v.w }),
      stem: v => $t`F(s) = ${v.K}/(s² + ${v.c1}s + ${v.c0})。把它化成 A·e^{−αt} sin ω_d t，求 α、ω_d 和 A。`,
      fig: (el, v) => curve(el, t => v.K / v.w * E(-v.a * t) * Math.sin(v.w * t), 3, [-v.K / v.w * 0.6, v.K / v.w]),
      ask: [{ l: 'α =', a: v => v.a, u: 's^{−1}' }, { l: 'ω_d =', a: v => v.w, u: 'rad/s' }, { l: 'A =', a: v => v.amp }],
      hint: ['分母配方。'],
      sol: [['先给分母配方：它的根是复数，配成两个平方相加的样子，才对得上变换表', v => $t`<span class="f">s² + ${v.c1}s + ${v.c0} = (s + ${v.a})² + ${v.w}²</span>`], ['再和阻尼正弦的变换对比较：和 s 相加的数是衰减系数，另一个平方的底数是角频率', v => $t`<span class="f">α = ${v.a}，ω_d = ${v.w}</span>`], ['最后凑分子：变换对要求分子是 ω_d，所以原分子除以 ω_d 就是前面的系数 A', v => $t`<span class="f">A = ${v.K}/${v.w} = ${n(v.amp)}</span>`]],
      chk: 'f(0) = 0，初始斜率 = K。', way: '复数极点用配方最快。', trap: 'A 直接写成分子。' },

    { id: 'tf', lv: 2, kp: ['传递函数与零极点'], t: '分压器的传递函数',
      vars: { R1: [1, 9, 3], R2: [1, 1, 1], C: [1, 2, 5] },
      calc: v => ({ H0: P(v.R2 / (v.R1 + v.R2)), p: P(-1000 / (v.R1 * v.R2 / (v.R1 + v.R2) * v.C)) }),
      stem: v => $t`R_1 = ${v.R1} kΩ 串联后，输出取在 R_2 = ${v.R2} kΩ 与 C = ${v.C} µF 的并联两端。求直流增益和极点。`,
      fig: (el, v) => DL.fig(i => lit(DL.sch(el, { w: 25, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [21, 2]], [[3, 11], [21, 11]]],
        parts: [{ id: 'U', k: 'V', at: [3, 2, 3, 11], l: 'u_i', txt: '', v: 1 }, X('R1', 'R', [5, 2, 11, 2], 'R_1', v.R1 + ' kΩ'), X('R2', 'R', [14, 2, 14, 11], 'R_2', v.R2 + ' kΩ'), X('C', 'C', [21, 2, 21, 11], 'C', v.C + ' µF')] }, false), [['R1', 'R2'], ['R1', 'R2', 'C'], ['C']][i])),
      ask: [{ l: 'H(0) =', a: v => v.H0, abs: 0.002 }, { l: '极点 s =', a: v => v.p, u: 's^{−1}', abs: 1 }],
      hint: ['极点对应的时间常数用 R_1∥R_2。'],
      sol: [['先看直流增益：直流时电容相当于开路，电路就只剩两个电阻分压', v => $t`<span class="f">H(0) = R_2/(R_1 + R_2) = ${n(v.H0)}</span>`], ['再写出完整的 H(s)：把 R_2 和电容的并联当一个阻抗去分压，化简即得', v => $t`<span class="f">H(s) = H(0)/(1 + s·(R_1∥R_2)·C)</span>`], ['最后求极点：令 H(s) 的分母等于零解出 s，它的大小正好是时间常数的倒数', v => $t`<span class="f">s = −1/((R_1∥R_2)·C) = ${n(v.p, 1)} s^{−1}</span>`]],
      chk: '高频时增益趋于零。', way: '先直流增益，再时间常数。', trap: '时间常数只用了 R_2。' },

    { id: 'stab', lv: 1, kp: ['稳定性与响应', '传递函数与零极点'], t: '判断稳定性',
      vars: { c: [0, 1, 2] },
      calc: v => ({}),
      stem: v => [$t`H(s) = 10/(s² + 2s + 5) 描述的系统？`, $t`H(s) = 10/(s² − 2s + 5) 描述的系统？`, $t`H(s) = 10/(s² + 9) 描述的系统？`][v.c],
      fig: (el, v) => curve(el, [t => 2 * (1 - E(-t) * (Math.cos(2 * t) + 0.5 * Math.sin(2 * t))), t => 2 * (1 - E(t) * (Math.cos(2 * t) - 0.5 * Math.sin(2 * t))), t => 10 / 9 * (1 - Math.cos(3 * t))][v.c], 4, [[0, 3], [-60, 80], [0, 3]][v.c], { yl: '阶跃响应' }),
      ask: [{ q: '系统性质', o: ['稳定', '不稳定（发散）', '临界（等幅振荡）'], a: v => v.c, why: ['极点 −1 ± j2，在左半平面。', '极点 1 ± j2，在右半平面。', '极点 ±j3，在虚轴上。'] }],
      hint: ['求分母的根，看实部。'],
      sol: [['先求极点：让分母等于零解出 s，因为系统自身的响应形式全由极点决定', v => [$t`极点 −1 ± j2。`, $t`极点 1 ± j2。`, $t`极点 ±j3。`][v.c]], ['再看极点实部的正负：实部决定响应的幅度是越来越小、越来越大还是不变', v => [$t`实部为负，稳定。`, $t`实部为正，发散。`, $t`实部为零，等幅振荡。`][v.c]]],
      chk: '二阶系统各项系数同号且非零才稳定。', way: '极点位置定性质。', trap: '只看常数项是否为正。' },

    { id: 'freq', lv: 2, kp: ['传递函数与零极点'], t: '由 H(s) 求正弦稳态',
      vars: { K: [10, 100, 50], a: [10, 100, 5], w: [10, 100, 12] },
      calc: v => ({ A: P(v.K / Math.hypot(v.a, v.w)), ph: P(-Math.atan(v.w / v.a) * 180 / Math.PI) }),
      stem: v => $t`H(s) = ${v.K}/(s + ${v.a})。输入为 sin ${v.w}t 时，稳态输出的幅值和相位是多少？`,
      fig: (el, v) => DL.cfig(el, 210, (c, s) => { const A = v.K / Math.hypot(v.a, v.w), ph = -Math.atan(v.w / v.a), m = Math.max(1, A) * 1.25; DL.plot(c, { xr: [0, 720], yr: [-m, m], xl: 'ωt / °', yl: '', c: [{ f: x => Math.sin(x * Math.PI / 180), col: U.C.mut, l: '输入', w: 1.6 }].concat(s >= 1 ? [{ f: x => A * Math.sin(x * Math.PI / 180 + ph), col: U.C.red, l: '输出' }] : []) }); }),
      ask: [{ l: '幅值 =', a: v => v.A }, { l: '相位 =', a: v => v.ph, u: '°', abs: 0.2 }],
      hint: ['令 s = jω。'],
      sol: [['先把 s 换成 jω：稳定系统对正弦输入的稳态响应，就由这时的 H(jω) 决定', v => $t`<span class="f">H(j${v.w}) = ${v.K}/(${v.a} + j${v.w})</span>`], ['再取模和辐角：模是输出与输入的幅值比，辐角是相位差；本题输入幅值为 1', v => $t`<span class="f">|H| = ${n(v.A)}，φ = ${n(v.ph, 1)}°</span>`]],
      chk: 'ω = a 时相位为 −45°。', way: '稳定系统的频率响应就是 H(jω)。', trap: '模直接用 K/(a + ω)。' },

    { id: 'identify', lv: 3, kp: ['传递函数与零极点', '稳定性与响应'], t: '由阶跃响应反推传递函数',
      vars: { A: [5, 2, 0.8], tau: [2, 0.5, 4] },
      calc: v => ({ a: P(1 / v.tau), K: P(v.A / v.tau) }),
      stem: v => $t`某网络的单位阶跃响应为 y(t) = ${n(v.A)}(1 − e^{−t/${n(v.tau)}})。其传递函数可写成 K/(s + a)，求 K 和 a。`,
      fig: (el, v) => curve(el, t => v.A * (1 - E(-t / v.tau)), 4 * v.tau, [0, v.A * 1.2], { final: v.A, yl: 'y(t)' }),
      ask: [{ l: 'a =', a: v => v.a, u: 's^{−1}' }, { l: 'K =', a: v => v.K }],
      hint: ['H(s) = Y(s)/(1/s) = sY(s)。'],
      sol: [['先把阶跃响应变换到 s 域：传递函数是用象函数定义的，常数项和指数项分别查表', v => $t`<span class="f">Y(s) = ${n(v.A)}·(1/s − 1/(s + ${n(v.a)}))</span>`], ['再除以输入的象函数：传递函数是输出比输入，单位阶跃是 1/s，除它就是乘 s', v => $t`<span class="f">H(s) = sY(s) = ${n(v.K)}/(s + ${n(v.a)})</span>`]],
      chk: 'H(0) = K/a 应等于终值。', way: '阶跃响应乘 s 得传递函数。', trap: '把 Y(s) 当成 H(s)。' },

    { id: 'port', lv: 3, kp: ['二端口参数'], t: 'T 形网络的参数与级联',
      vars: { a: [10, 30, 6], b: [20, 30, 12], c: [40, 60, 4] },
      calc: v => { const z11 = v.a + v.c, z22 = v.b + v.c, A = z11 / v.c, D = z22 / v.c, C_ = 1 / v.c, B = (z11 * z22 - v.c * v.c) / v.c; return { z11, z12: v.c, z22, A: P(A), B: P(B), Acas: P(A * A + B * C_) }; },
      stem: v => $t`T 形二端口：左臂 ${v.a} Ω，右臂 ${v.b} Ω，中间并联臂 ${v.c} Ω。求 Z_{11}、Z_{12}、Z_{22} 和传输参数 A、B。再把两个这样的网络级联，求总的 A。`,
      fig: (el, v) => DL.fig(i => tnet(el, v.a + ' Ω', v.b + ' Ω', v.c + ' Ω', [['a', 'c'], ['b', 'c'], ['c'], []][i])),
      ask: [{ l: 'Z_{11} =', a: v => v.z11, u: 'Ω' }, { l: 'Z_{12} =', a: v => v.z12, u: 'Ω' }, { l: 'Z_{22} =', a: v => v.z22, u: 'Ω' }, { l: 'A =', a: v => v.A }, { l: 'B =', a: v => v.B, u: 'Ω' }, { l: '级联后的 A =', a: v => v.Acas }],
      hint: ['级联时传输矩阵相乘。'],
      sol: [['先求 Z_{11}：让右口开路，右臂没有电流，从左口看进去只剩左臂和中间臂串联', v => $t`<span class="f">Z_{11} = R_a + R_c = ${v.z11} Ω</span>`], ['再让左口开路求 Z_{22} 和 Z_{12}：左臂没电流，左口电压就是中间臂上的电压', v => $t`<span class="f">Z_{22} = ${v.z22} Ω，Z_{12} = R_c = ${v.z12} Ω</span>`], ['接着换算成传输参数：级联时用它最方便，可由刚得到的 Z 参数直接换算', v => $t`<span class="f">A = Z_{11}/Z_{12} = ${n(v.A)}，B = (Z_{11}Z_{22} − Z_{12}²)/Z_{12} = ${n(v.B)} Ω</span>`], ['最后做级联：两级首尾相接时传输矩阵相乘，总的 A 由第一行乘第一列得到', v => $t`<span class="f">A_{总} = A² + B·C = ${n(v.Acas)}</span>`]],
      chk: 'AD − BC = 1。', way: '级联用传输参数，串并联用 Z、Y 参数。', trap: '级联时直接把 A 相乘。' }
  ]);
})();
