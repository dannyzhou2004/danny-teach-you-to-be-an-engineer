/* 第 7 章习题：特征根、阻尼、初始条件、振荡频率、过冲 */
(function () {
  const { n, R, V } = DL, P = x => +x.toFixed(6), PI = Math.PI;
  const lit = (S, list) => { S.light(list || []); return S; };
  const L_ = (at, h) => ({ id: 'L', k: 'L', at, l: 'L', txt: DL.eng(h, 'H'), v: h }), C_ = (at, f, more) => Object.assign({ id: 'C', k: 'C', at, l: 'C', txt: DL.eng(f, 'F'), v: f, side: -1 }, more || {});
  /* 串联 RLC；v: { U, R, L, C }（国际单位） */
  const ser = (el, v, light) => lit(DL.sch(el, { w: 25, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [4, 2]], [[7, 2], [8, 2]], [[13, 2], [14, 2]], [[19, 2], [21, 2]], [[3, 11], [21, 11]]],
    parts: [V('U', [3, 2, 3, 11], 'U', v.U), { id: 'S1', k: 'S', at: [4, 2, 7, 2], l: 'S', on: true }, R('R', [8, 2, 13, 2], 'R', v.R, v.ask ? { txt: '?' } : null), L_([14, 2, 19, 2], v.L), C_([21, 2, 21, 11], v.C)] }, false), light);
  const parl = (el, v, light) => lit(DL.sch(el, { w: 27, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [22, 2]], [[3, 11], [22, 11]]],
    parts: [{ id: 'J', k: 'I', at: [3, 11, 3, 2], l: 'J', txt: '', v: 1 }, R('R', [9, 2, 9, 11], 'R', v.R), L_([15, 2, 15, 11], v.L), C_([22, 2, 22, 11], v.C, { side: 1 })] }, false), light);
  const lcF = (el, v, light) => lit(DL.sch(el, { w: 19, h: 13, min: 10, color: false, gnd: [[4, 11]], wires: [[[4, 2], [6, 2]], [[9, 2], [14, 2]], [[4, 11], [14, 11]]],
    parts: [C_([4, 2, 4, 11], v.C, { side: 1 }), { id: 'S1', k: 'S', at: [6, 2, 9, 2], l: 'S', on: true }, L_([14, 2, 14, 11], v.L)] }, false), light);
  /* 阶跃响应曲线（归一化参数 α、ω0），按解答步骤加标记 */
  const step = (el, f, tr, ym, marks, xl, yl) => DL.cfig(el, 220, (o, s) => {
    const F = DL.plot(o, { xr: [0, tr], yr: [0, ym], xl: xl || 't / ms', yl: yl || 'u_C / V', c: [{ f, col: U.C.red }] });
    marks.forEach(([t, v, label, at]) => { if (s < at) return; U.vline(o.ctx, F, t, U.C.blue, [4, 4]); U.dot(o.ctx, F, t, v, U.C.blue, 5); U.text(o.ctx, label, F.X(t) + 6, F.Y(v) - 10, U.C.blue, 'left', 12, 700); });
  });
  const under = (U0, a, wd) => t => U0 * (1 - Math.exp(-a * t) * (Math.cos(wd * t) + a / wd * Math.sin(wd * t)));
  const TYPES = ['欠阻尼', '临界阻尼', '过阻尼'];
  const typeOf = (a, w0) => Math.abs(a / w0 - 1) < 1e-6 ? 1 : a < w0 ? 0 : 2;

  Drill.add('ch7', [
    { id: 'char', lv: 1, kp: ['二阶微分方程与特征根', '阻尼三种情况'], t: '判断串联电路的阻尼',
      vars: { R: [12, 40, 20] },
      calc: v => ({ a: v.R / 2e-3, w0: 10000, k: typeOf(v.R / 2e-3, 10000) }),
      stem: v => $t`串联 RLC：R = ${v.R} Ω、L = 1 mH、C = 10 µF。求衰减系数 α、固有角频率 ω_0，并判断属于哪种情况。`,
      fig: (el, v) => DL.fig(i => ser(el, { U: 10, R: v.R, L: 1e-3, C: 1e-5 }, [['R', 'L'], ['L', 'C'], ['R', 'L', 'C']][i])),
      ask: [{ l: 'α =', a: v => v.a, u: 's^{−1}' }, { l: 'ω_0 =', a: v => v.w0, u: 'rad/s' }, { q: '阻尼情况', o: TYPES, a: v => v.k, why: ['α 小于 ω_0 才是欠阻尼。', '只有 α 正好等于 ω_0 才是临界。', 'α 大于 ω_0 是过阻尼。'] }],
      hint: ['串联电路 α = R/(2L)。'],
      sol: [['先算衰减系数 α：它表示响应衰减得多快，串联电路里由电阻和电感决定', v => $t`<span class="f">α = R/(2L) = ${n(v.a)} s^{−1}</span>`], ['再算固有角频率 ω_0：它只由电感和电容决定，是用来和 α 作比较的基准', '<span class="f">ω_0 = 1/√(LC) = 10000 rad/s</span>'], ['最后比较 α 和 ω_0 的大小：特征根是实数还是复数由它决定，阻尼类型也就定了', v => $t`α = ${n(v.a)}，ω_0 = 10000，属于${$t(TYPES[v.k])}。`]],
      chk: '临界电阻 2√(L/C) = 20 Ω，可以直接和 R 比。', way: '先定结构，再比 α 和 ω_0。', trap: '单位 mH、µF 忘记换算。' },

    { id: 'rcrit', lv: 1, kp: ['阻尼三种情况'], t: '求临界电阻',
      vars: { L: [1, 10, 0.5], C: [10, 1, 2] },
      calc: v => ({ R: P(2 * Math.sqrt(v.L * 1e-3 / (v.C * 1e-6))) }),
      stem: v => $t`串联电路 L = ${n(v.L)} mH、C = ${v.C} µF。要使合闸时不振荡，回路总电阻至少多大？`,
      fig: (el, v) => DL.fig(i => ser(el, { U: 10, ask: i < 1, R: P(2 * Math.sqrt(v.L * 1e-3 / (v.C * 1e-6))), L: v.L * 1e-3, C: v.C * 1e-6 }, [['L', 'C'], ['R']][i])),
      ask: [{ l: 'R_{min} =', a: v => v.R, u: 'Ω' }],
      hint: ['临界条件 α = ω_0。'],
      sol: [['刚好不振荡的分界是临界阻尼，所以先让 α 和 ω_0 相等，写出这个条件', '<span class="f">R/(2L) = 1/√(LC)</span>'], ['从等式里解出 R：电阻比它小就会振荡，所以它就是要求的最小总电阻', v => $t`<span class="f">R = 2√(L/C) = ${n(v.R)} Ω</span>√(L/C) 叫特性阻抗。`]],
      chk: '单位：√(H/F) = Ω。', way: '记住 2√(L/C)。', trap: '漏掉因子 2。' },

    { id: 'init', lv: 1, kp: ['初始条件'], t: '合闸瞬间的初始值',
      vars: { U: [12, 10, 24], u0: [0, 4, 6], L: [0.1, 0.2, 0.5] },
      calc: v => ({ uL: v.U - v.u0, di: P((v.U - v.u0) / v.L) }),
      stem: v => $t`串联 RLC 中电容已充到 ${v.u0} V，电感无电流。t = 0 时合上开关接入 U = ${v.U} V（与电容电压同向），L = ${n(v.L)} H。求 0+ 时电感电压和电流变化率。`,
      fig: (el, v) => DL.fig(i => ser(el, { U: v.U, R: 10, L: v.L, C: 1e-4 }, [['C', 'L'], ['R', 'L', 'C'], ['L']][i])),
      ask: [{ l: 'u_L(0+) =', a: v => v.uL, u: 'V' }, { l: 'di/dt(0+) =', a: v => v.di, u: 'A/s' }],
      hint: ['此刻电流为零，电阻上没有电压。'],
      sol: [['先用换路定则定起点：储能不能突变，所以合闸瞬间电容电压和电感电流不变', v => $t`<span class="f">u_C(0+) = ${v.u0} V，i_L(0+) = 0</span>`], ['对回路写 KVL 求电感电压：这一刻电流为零，电阻上没有压降，式子很简单', v => $t`<span class="f">u_L = U − R·i − u_C = ${n(v.uL)} V</span>`], ['用电感关系 u_L = L·di/dt 反求变化率，因为电感电压决定电流变化多快', v => $t`<span class="f">di/dt = u_L/L = ${n(v.di)} A/s</span>`]],
      chk: '电流从 0 开始增大，u_C 的起始斜率 i/C 为 0。', way: '0+ 时电容看作电压源、电感看作电流源。', trap: '认为电感电压也保持为 0。' },

    { id: 'roots', lv: 2, kp: ['二阶微分方程与特征根'], t: '求过阻尼电路的两个特征根',
      vars: { R: [50, 100, 25], L: [0.1, 0.1, 0.01], C: [250, 62.5, 100] },
      calc: v => { const a = v.R / (2 * v.L), w2 = 1 / (v.L * v.C * 1e-6), b = Math.sqrt(a * a - w2); return { s1: P(-a + b), s2: P(-a - b), a: P(a), w2: P(w2) }; },
      stem: v => $t`串联 RLC：R = ${v.R} Ω、L = ${n(v.L)} H、C = ${n(v.C)} µF。写出特征方程，求两个特征根（先填绝对值较小的那个）。`,
      fig: (el, v) => DL.fig(i => ser(el, { U: 10, R: v.R, L: v.L, C: v.C * 1e-6 }, [['R', 'L', 'C'], ['R', 'L', 'C']][i])),
      ask: [{ l: 's_1 =', a: v => v.s1, u: 's^{−1}' }, { l: 's_2 =', a: v => v.s2, u: 's^{−1}' }],
      hint: ['s² + (R/L)s + 1/(LC) = 0。'],
      sol: [['把元件值代进串联电路的特征方程，电路自身怎样变化就由这个方程决定', v => $t`<span class="f">s² + ${n(2 * v.a)}·s + ${n(v.w2)} = 0</span>`], ['解这个二次方程得到两个根：过阻尼时是两个负实数，各代表一种衰减快慢', v => $t`<span class="f">s_1 = ${n(v.s1)} s^{−1}，s_2 = ${n(v.s2)} s^{−1}</span>`]],
      chk: '两根之和 = −R/L，两根之积 = 1/(LC)。', way: '用韦达定理核对。', trap: '根的负号丢掉。' },

    { id: 'under', lv: 2, kp: ['欠阻尼的频率与衰减'], t: '振荡有多快、衰减有多快',
      vars: { R: [12, 4, 2] },
      calc: v => { const a = v.R / 2e-3, wd = Math.sqrt(1e8 - a * a), Td = 2 * PI / wd; return { a, wd: P(wd), Td: P(Td * 1000), k: P(Math.exp(-a * Td)) }; },
      stem: v => $t`串联 RLC：R = ${v.R} Ω、L = 1 mH、C = 10 µF。求振荡角频率 ω_d、振荡周期，以及相邻两个同向峰的幅度比（后一个除以前一个）。`,
      fig: (el, v) => { const a = v.R / 2e-3, wd = Math.sqrt(1e8 - a * a), T = 2 * PI / wd * 1000, f = under(10, a, wd); return step(el, t => f(t / 1000), 3, 20, [[T / 2, f(T / 2000), '第 1 个峰', 1], [T * 1.5, f(T * 1.5 / 1000), '第 2 个峰', 2]]); },
      ask: [{ l: 'ω_d =', a: v => v.wd, u: 'rad/s' }, { l: 'T_d =', a: v => v.Td, u: 'ms' }, { l: '相邻峰幅度比 =', a: v => v.k, abs: 0.002 }],
      hint: ['幅度按 e^{−αt} 衰减。'],
      sol: [['先算振荡角频率 ω_d：电阻带来的阻尼让振荡变慢，所以它比 ω_0 小', v => $t`<span class="f">ω_d = √(ω_0² − α²) = ${n(v.wd, 0)} rad/s</span>`], ['再由 ω_d 求周期：相位转满一圈 2π 所花的时间，就是一次完整的振荡', v => $t`<span class="f">T_d = 2π/ω_d = ${n(v.Td)} ms</span>`], ['同向峰相隔一个周期，看衰减因子 e^{−αt} 在这段时间缩到几成就是幅度比', v => $t`<span class="f">exp(−α·T_{d}) = ${n(v.k)}</span>`]],
      chk: '示波器上量两个峰可以反推 α。', way: '虚部定周期，实部定包络。', trap: '用 ω_0 算周期。' },

    { id: 'os', lv: 2, kp: ['阶跃响应与过冲'], t: '合闸尖峰有多高',
      vars: { U: [5, 12, 24], R: [0.1, 4, 8], L: [1e-6, 1e-3, 1e-3], C: [1e-5, 1e-5, 4e-5] },
      calc: v => { const z = v.R / 2 * Math.sqrt(v.C / v.L), w0 = 1 / Math.sqrt(v.L * v.C), wd = w0 * Math.sqrt(1 - z * z), os = Math.exp(-PI * z / Math.sqrt(1 - z * z)); return { z: P(z), peak: P(v.U * (1 + os)), tp: P(PI / wd * 1e6), os: P(os), wd: P(wd) }; },
      stem: v => $t`U = ${v.U} V 突然接到串联的 R = ${n(v.R)} Ω、L = ${DL.eng(v.L, 'H')}、C = ${DL.eng(v.C, 'F')} 上。求阻尼比、电容电压峰值和到达峰值的时间。`,
      fig: (el, v) => { const a = v.R / (2 * v.L), f = under(v.U, a, v.wd), tp = v.tp; return step(el, t => f(t * 1e-6), tp * 5, v.U * 2, [[tp, v.peak, '峰值', 1]], 't / µs'); },
      ask: [{ l: 'ζ =', a: v => v.z, abs: 0.002 }, { l: '峰值电压 =', a: v => v.peak, u: 'V' }, { l: '峰值时间 =', a: v => v.tp, u: 'µs' }],
      hint: ['ζ = (R/2)·√(C/L)。'],
      sol: [['先算阻尼比 ζ：过冲的比例只取决于它，所以把三个元件值合成这一个数', v => $t`<span class="f">ζ = (R/2)·√(C/L) = ${n(v.z)}</span>`], ['由 ζ 算过冲比例，再在电源电压上加上超出的那一截，就是电容电压峰值', v => $t`<span class="f">过冲 = e^{−πζ/√(1−ζ²)} = ${n(v.os)}，峰值 = ${n(v.peak, 2)} V</span>`], ['第一个峰出现在振荡半个周期时，所以用 π 除以 ω_d 得到峰值时间', v => $t`<span class="f">t_p = π/ω_d = ${n(v.tp, 2)} µs</span>`]],
      chk: '峰值在 U 和 2U 之间。', way: '阶跃响应的峰值只看 ζ。', trap: '以为峰值就是电源电压。' },

    { id: 'para', lv: 2, kp: ['阻尼三种情况'], t: '并联电路的阻尼',
      vars: { R: [100, 25, 50] },
      calc: v => ({ a: 1 / (2 * v.R * 1e-6), w0: 10000, k: typeOf(1 / (2 * v.R * 1e-6), 10000) }),
      stem: v => $t`并联 RLC：R = ${v.R} Ω、L = 10 mH、C = 1 µF。求 α、ω_0 并判断阻尼情况。`,
      fig: (el, v) => DL.fig(i => parl(el, { R: v.R, L: 1e-2, C: 1e-6 }, [['R', 'C'], ['L', 'C'], ['R', 'L', 'C']][i])),
      ask: [{ l: 'α =', a: v => v.a, u: 's^{−1}' }, { l: 'ω_0 =', a: v => v.w0, u: 'rad/s' }, { q: '阻尼情况', o: TYPES, a: v => v.k, why: ['α 小于 ω_0 才是欠阻尼。', '只有 α 正好等于 ω_0 才是临界。', 'α 大于 ω_0 是过阻尼。'] }],
      hint: ['并联电路 α = 1/(2RC)。'],
      sol: [['先算 α，并联要用 1/(2RC)：电阻越大消耗的功率越小，衰减就越慢', v => $t`<span class="f">α = 1/(2RC) = ${n(v.a)} s^{−1}</span>`], ['再算 ω_0：它只由电感和电容决定，所以并联电路和串联用同一个公式', '<span class="f">ω_0 = 1/√(LC) = 10000 rad/s</span>'], ['照样比较 α 和 ω_0：判断三种阻尼的规则和串联电路完全相同', v => $t`属于${$t(TYPES[v.k])}。`]],
      chk: 'R 越大，并联电路越容易振荡。', way: '并联看 1/(2RC)。', trap: '套用串联公式 R/(2L)。' },

    { id: 'lc', lv: 2, kp: ['欠阻尼的频率与衰减', '初始条件'], t: '电容向电感放电',
      vars: { U0: [400, 300, 12], C: [0.3, 0.27, 100], L: [100, 120, 1000] },
      calc: v => ({ I: P(v.U0 * Math.sqrt(v.C / v.L)), t: P(PI / 2 * Math.sqrt(v.L * v.C)) }),
      stem: v => $t`C = ${n(v.C)} µF 充到 ${v.U0} V 后合上开关向 L = ${v.L} µH 放电，忽略电阻。求最大电流，以及从合闸到电流第一次达到最大所需时间。`,
      fig: (el, v) => DL.fig(i => lcF(el, { L: v.L * 1e-6, C: v.C * 1e-6 }, [['C'], ['C', 'L'], ['L']][i])),
      ask: [{ l: 'I_{max} =', a: v => v.I, u: 'A' }, { l: '所需时间 =', a: v => v.t, u: 'µs' }],
      hint: ['电流最大时电容电压为零，能量全部在电感里。'],
      sol: [['没有电阻就没有损耗：电流最大时电容已放空，能量全在电感里，按守恒列式', '<span class="f">C·U_0²/2 = L·I²/2</span>'], ['从能量等式解出 I 就是最大电流，这样不用去解微分方程', v => $t`<span class="f">I_{max} = U_0·√(C/L) = ${n(v.I, 2)} A</span>`], ['电流从零涨到最大只走了正弦波的四分之一，所以时间是振荡周期的四分之一', v => $t`<span class="f">t = (π/2)·√(LC) = ${n(v.t, 2)} µs</span>`]],
      chk: '用 µF、µH 算 √(LC) 直接得到 µs。', way: '无损回路优先用能量守恒。', trap: '把时间当成整个周期。' },

    { id: 'crit', lv: 3, kp: ['初始条件', '阻尼三种情况'], t: '临界阻尼的完整解',
      vars: { U: [10, 20, 5] },
      calc: v => ({ u: P(v.U * (1 - 2 / Math.E)), im: P(v.U / (1e-3 * 1e4 * Math.E)) }),
      stem: v => $t`U = ${v.U} V、R = 20 Ω、L = 1 mH、C = 10 µF 串联，零初始状态。求 t = 0.1 ms 时的电容电压和整个过程的最大电流。`,
      fig: (el, v) => { const f = t => v.U * (1 - (1 + 10 * t) * Math.exp(-10 * t)); return step(el, f, 0.8, v.U * 1.15, [[0.1, f(0.1), 't = 0.1 ms', 1]]); },
      ask: [{ l: 'u_C(0.1 ms) =', a: v => v.u, u: 'V' }, { l: 'i_{max} =', a: v => v.im, u: 'A' }],
      hint: ['α = ω_0 = 10000，解的形式是 (A_1 + A_2 t)e^{−αt} 加稳态值。'],
      sol: [['临界阻尼的暂态项是 (A_1 + A_2·t)·e^{−αt}，用零初始电压和电流定出常数', '<span class="f">u_C = U·[1 − (1 + αt)·e^{−αt}]（临界阻尼时 α = ω_0）</span>'], ['题目给的时刻正好让 αt 等于 1，直接代进上一步的式子就得到电容电压', v => $t`<span class="f">u_C = U·(1 − 2/e) = ${n(v.u)} V</span>`], ['用 i = C·du/dt 求电流，它在 t = 1/α 时停止上涨，代入这一刻得最大值', v => $t`<span class="f">i = (U/L)·t·e^{−αt}，i_{max} = U/(L·α·e) = ${n(v.im)} A</span>`]],
      chk: 't → ∞ 时 u_C → U，电流归零。', way: '临界情况的暂态项带一个 t。', trap: '写成单个指数。' },

    { id: 'damp', lv: 3, kp: ['阶跃响应与过冲'], t: '按过冲要求选阻尼电阻',
      vars: { os: [5, 10, 20], L: [1, 1, 2], C: [10, 4.7, 1] },
      calc: v => { const l = Math.log(v.os / 100), z = -l / Math.sqrt(PI * PI + l * l); return { z: P(z), R: P(2 * z * Math.sqrt(v.L / v.C)) }; },
      stem: v => $t`电源线电感 ${v.L} µH，设备输入电容 ${n(v.C)} µF。要求合闸过冲不超过 ${v.os} %，串联回路总电阻至少多大？`,
      fig: (el, v) => { const l = Math.log(v.os / 100), z = -l / Math.sqrt(PI * PI + l * l), f = under(1, z, Math.sqrt(1 - z * z)); return step(el, f, 12, 1.5, [[PI / Math.sqrt(1 - z * z), 1 + v.os / 100, '允许峰值', 0]], 'ω_0·t', '归一化响应'); },
      ask: [{ l: 'ζ =', a: v => v.z, abs: 0.002 }, { l: 'R =', a: v => v.R, u: 'Ω' }],
      hint: ['由过冲公式两边取对数解 ζ。'],
      sol: [['过冲只和 ζ 有关，代入允许的过冲值，两边取对数把 ζ 从指数上拿下来', v => $t`<span class="f">−πζ/√(1−ζ²) = ln ${n(v.os / 100)}</span>`], ['把 ζ 单独解出来（M 是允许过冲写成小数），这是满足要求的最小阻尼比', v => $t`<span class="f">ζ = −ln M/√(π² + ln²M) = ${n(v.z)}</span>`], ['最后把 ζ 换算成电阻：L 和 C 已经给定，能调的只有回路总电阻', v => $t`<span class="f">R = 2ζ·√(L/C) = ${n(v.R)} Ω</span>实际还要计入电源和导线自身的电阻。`]],
      chk: '过冲要求越严，电阻越大。', way: '先由指标定 ζ，再定元件。', trap: '直接取临界电阻，白白增加损耗。' }
  ]);
})();
