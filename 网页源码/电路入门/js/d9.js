/* 第 9 章习题：有功、无功、视在功率，复功率，补偿与匹配 */
(function () {
  const { n, R, V } = DL, P = x => +x.toFixed(6), PI = Math.PI, D2R = PI / 180, W0 = 100 * PI;
  const lit = (S, list) => { S.light(list || []); return S; };
  const ac = (at, v, l) => ({ id: 'U', k: 'AC', at, l: l || 'U', txt: DL.eng(v, 'V'), v });
  const X = (id, k, at, l, txt, more) => Object.assign({ id, k, at, l, txt, v: 1 }, more || {});
  const series = (el, v, parts, light) => lit(DL.sch(el, { w: 22, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [17, 2]], [[3, 11], [17, 11]]],
    parts: [ac([3, 2, 3, 11], v), X(parts[0][0], parts[0][1], [5, 2, 11, 2], parts[0][2], parts[0][3]), X(parts[1][0], parts[1][1], [17, 2, 17, 11], parts[1][2], parts[1][3], { side: -1 })] }, false), light);
  const par = (el, v, parts, light) => {
    const list = [ac([3, 2, 3, 11], v)]; parts.forEach((p, k) => list.push(X(p[0], p[1], [9 + k * 6, 2, 9 + k * 6, 11], p[2], p[3])));
    const x = 9 + (parts.length - 1) * 6;
    return lit(DL.sch(el, { w: x + 5, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [x, 2]], [[3, 11], [x, 11]]], parts: list }, false), light);
  };
  /* 功率三角形（按解答步骤逐边画出） */
  const tri = (el, list, max) => DL.cfig(el, 240, (o, s) => { U.phasor(o.ctx, { x: 0, y: 0, w: o.w, h: o.h }, list.filter(([, at]) => s >= at).map(([p]) => p), { max, axes: false }); });

  Drill.add('ch9', [
    { id: 'pqs', lv: 1, kp: ['无功与视在功率', '瞬时功率与平均功率'], t: '三个功率',
      vars: { U: [230, 220, 400], I: [4, 10, 5], c: [0.8, 0.6, 0.5] },
      calc: v => ({ P: P(v.U * v.I * v.c), Q: P(v.U * v.I * Math.sqrt(1 - v.c * v.c)), S: v.U * v.I }),
      stem: v => $t`感性负载接 ${v.U} V，电流 ${v.I} A，功率因数 ${n(v.c)}。求有功功率、无功功率和视在功率。`,
      fig: (el, v) => { const S = v.U * v.I, p = S * v.c, q = S * Math.sqrt(1 - v.c * v.c); return tri(el, [[{ re: p, im: 0, c: 'blue', l: 'P' }, 0], [{ re: 0, im: q, from: [p, 0], c: 'gold', l: 'Q', mid: true }, 1], [{ re: p, im: q, c: 'red', l: 'S', w: 3 }, -1]], S * 1.15); },
      ask: [{ l: 'P =', a: v => v.P, u: 'W' }, { l: 'Q =', a: v => v.Q, u: 'var' }, { l: 'S =', a: v => v.S, u: 'VA' }],
      hint: ['sin φ = √(1 − cos² φ)。'],
      sol: [['先算有功功率：只有和电压同相的那部分电流在做功，所以 U·I 还要乘 cos φ', v => $t`<span class="f">P = U·I·cos φ = ${n(v.P)} W</span>`], ['再算无功功率：和电压差 90° 的那部分电流只来回交换能量，所以乘 sin φ，感性记为正', v => $t`<span class="f">Q = U·I·sin φ = ${n(v.Q, 1)} var</span>`], ['最后算视在功率：不看相位差，电压直接乘电流，供电设备的容量就按它来选', v => $t`<span class="f">S = U·I = ${n(v.S)} VA</span>`]],
      chk: 'S² = P² + Q²。', way: '先写 S，再乘 cos 和 sin。', trap: '单位混用 W 和 VA。' },

    { id: 'rl', lv: 1, kp: ['瞬时功率与平均功率', '无功与视在功率'], t: '由阻抗算功率',
      vars: { U: [230, 100, 50], R: [30, 6, 4], X: [40, 8, 3] },
      calc: v => { const I = v.U / Math.hypot(v.R, v.X); return { I: P(I), P: P(I * I * v.R), Q: P(I * I * v.X) }; },
      stem: v => $t`R = ${v.R} Ω 与 X_L = ${v.X} Ω 串联接 ${v.U} V。求电流、有功功率和无功功率。`,
      fig: (el, v) => DL.fig(i => series(el, v.U, [['R', 'R', 'R', v.R + ' Ω'], ['L', 'L', 'X_L', v.X + ' Ω']], [['R', 'L'], ['R'], ['L']][i])),
      ask: [{ l: 'I =', a: v => v.I, u: 'A' }, { l: 'P =', a: v => v.P, u: 'W' }, { l: 'Q =', a: v => v.Q, u: 'var' }],
      hint: ['P 只在电阻上，Q 只在电抗上。'],
      sol: [['先求电流：电阻和电感的电压相差 90°，阻抗要按勾股定理合成，不能直接相加', v => $t`<span class="f">I = U/√(R² + X²) = ${n(v.I)} A</span>`], ['再算有功功率：只有电阻把电能真正消耗掉，所以用电流的平方乘电阻', v => $t`<span class="f">P = I²R = ${n(v.P)} W</span>`], ['最后算无功功率：电感只是把能量存起来又还回去，用电流的平方乘感抗', v => $t`<span class="f">Q = I²X = ${n(v.Q)} var</span>`]],
      chk: 'U·I 应等于 √(P² + Q²)。', way: '用 I² 乘对应的电阻或电抗。', trap: '用 U²/R 算串联电阻的功率。' },

    { id: 'pf', lv: 1, kp: ['无功与视在功率', '功率因数及补偿'], t: '由读数求功率因数',
      vars: { U: [230, 230, 400], I: [4, 6, 10], P: [150, 828, 3200] },
      calc: v => { const S = v.U * v.I; return { S, pf: P(v.P / S), Q: P(Math.sqrt(S * S - v.P * v.P)) }; },
      stem: v => $t`电动机接 ${v.U} V，电流表读数 ${v.I} A，功率表读数 ${v.P} W。求功率因数和无功功率。`,
      fig: (el, v) => DL.fig(i => par(el, v.U, [['M', 'R', '电动机', v.P + ' W']], [['U', 'M'], ['M']][i])),
      ask: [{ l: 'cos φ =', a: v => v.pf, abs: 0.002 }, { l: 'Q =', a: v => v.Q, u: 'var' }],
      hint: ['先算视在功率。'],
      sol: [['先用电压乘电流得视在功率；功率表读的是有功功率，两者相除就是功率因数', v => $t`<span class="f">S = U·I = ${n(v.S)} VA，cos φ = P/S = ${n(v.pf)}</span>`], ['再求无功功率：P、Q、S 组成直角三角形，知道斜边和一条直角边，用勾股定理即可', v => $t`<span class="f">Q = √(S² − P²) = ${n(v.Q, 1)} var</span>`]],
      chk: '功率因数不超过 1。', way: '三表法：电压、电流、功率。', trap: '以为 U·I 就是有功功率。' },

    { id: 'inst', lv: 1, kp: ['瞬时功率与平均功率'], t: '瞬时功率的最大和最小值',
      vars: { U: [10, 230, 100], I: [2, 1, 5], c: [0.5, 0.8, 0.6] },
      calc: v => ({ P: P(v.U * v.I * v.c), max: P(v.U * v.I * (v.c + 1)), min: P(v.U * v.I * (v.c - 1)) }),
      stem: v => $t`电压有效值 ${v.U} V，电流有效值 ${v.I} A，电流滞后，cos φ = ${n(v.c)}。求平均功率和瞬时功率的最大值、最小值。`,
      fig: (el, v) => { const ph = Math.acos(v.c), p = x => 2 * v.U * v.I * Math.sin(x * D2R) * Math.sin(x * D2R - ph); return DL.cfig(el, 220, (o, s) => { const m = v.U * v.I * 2.2, F = DL.plot(o, { xr: [0, 360], yr: [-m, m], xl: 'ωt / °', yl: 'p / W', c: [{ f: p, col: U.C.red }] }); if (s >= 0) U.hline(o.ctx, F, v.U * v.I * v.c, U.C.blue, [5, 4]); if (s >= 1) { U.hline(o.ctx, F, v.U * v.I * (v.c + 1), U.C.mut, [3, 4]); U.hline(o.ctx, F, v.U * v.I * (v.c - 1), U.C.mut, [3, 4]); } }); },
      ask: [{ l: 'P =', a: v => v.P, u: 'W' }, { l: 'p_{max} =', a: v => v.max, u: 'W' }, { l: 'p_{min} =', a: v => v.min, u: 'W' }],
      hint: ['p = UI cos φ − UI cos(2ωt − φ)。'],
      sol: [['先求平均功率：瞬时功率是常数加二倍频波动，波动部分平均为零，只剩下常数项', v => $t`<span class="f">P = U·I·cos φ = ${n(v.P)} W</span>`], ['再求最大和最小值：波动部分的幅度是 UI，所以在平均功率上分别加、减 UI', v => $t`<span class="f">p_{max} = P + UI = ${n(v.max)} W，p_{min} = P − UI = ${n(v.min)} W</span>`]],
      chk: '最大和最小值的平均就是 P。', way: '瞬时功率以 P 为中心、以 S 为幅度摆动。', trap: '认为瞬时功率不会为负。' },

    { id: 'comp', lv: 2, kp: ['功率因数及补偿'], t: '把功率因数补到指定值',
      vars: { P: [1000, 2000, 500], c1: [0.6, 0.5, 0.7], c2: [0.9, 0.95, 1], U: [230, 230, 230] },
      calc: v => { const t1 = Math.tan(Math.acos(v.c1)), t2 = Math.tan(Math.acos(v.c2)); return { C: P(v.P * (t1 - t2) / (W0 * v.U * v.U) * 1e6), I1: P(v.P / v.U / v.c1), I2: P(v.P / v.U / v.c2) }; },
      stem: v => $t`${v.U} V、50 Hz 线路上有一个 ${v.P} W、功率因数 ${n(v.c1)}（感性）的负载。要把功率因数提高到 ${n(v.c2)}，需并多大电容？补偿前后线路电流各是多少？`,
      fig: (el, v) => DL.fig(i => par(el, v.U, [['M', 'R', '感性负载', v.P + ' W'], ['C', 'C', 'C', '?']], [['M'], ['C'], ['U']][i])),
      ask: [{ l: 'C =', a: v => v.C, u: 'µF' }, { l: '补偿前电流 =', a: v => v.I1, u: 'A' }, { l: '补偿后电流 =', a: v => v.I2, u: 'A' }],
      hint: ['有功功率在补偿前后不变。'],
      sol: [['先算补偿前的线路电流：把 P = U·I·cos φ 反过来用，功率因数越低电流越大', v => $t`<span class="f">I_1 = P/(U·cos φ_1) = ${n(v.I1)} A</span>`], ['再求电容：有功功率不变，电容要补上前后无功功率之差，而它发出的无功是 ωCU²', v => $t`<span class="f">C = P·(tan φ_1 − tan φ_2)/(ω·U²) = ${n(v.C, 2)} µF</span>`], ['最后算补偿后的电流：有功功率没变而功率因数提高了，同样的算法得到更小的电流', v => $t`<span class="f">I_2 = P/(U·cos φ_2) = ${n(v.I2)} A</span>`]],
      chk: '补偿后电流一定变小。', way: '抓住 P 不变，只改变 Q。', trap: '把 tan 写成 cos 相减。' },

    { id: 'loads', lv: 2, kp: ['复功率与功率守恒'], t: '两个负载合起来',
      vars: { P1: [4, 3, 6], c1: [0.8, 0.6, 0.5], P2: [3, 5, 2], c2: [0.6, 1, 0.8] },
      calc: v => { const q = v.P1 * Math.tan(Math.acos(v.c1)) + v.P2 * Math.tan(Math.acos(v.c2)), p = v.P1 + v.P2, s = Math.hypot(p, q); return { P: p, Q: P(q), S: P(s), pf: P(p / s) }; },
      stem: v => $t`车间两个负载并联：负载 1 为 ${v.P1} kW、cos φ = ${n(v.c1)}；负载 2 为 ${v.P2} kW、cos φ = ${n(v.c2)}。求总的无功功率、视在功率和功率因数。`,
      fig: (el, v) => { const q1 = v.P1 * Math.tan(Math.acos(v.c1)), q2 = v.P2 * Math.tan(Math.acos(v.c2)); return tri(el, [[{ re: v.P1, im: q1, c: 'blue', l: 'S_1' }, 0], [{ re: v.P2, im: q2, from: [v.P1, q1], c: 'gold', l: 'S_2' }, 1], [{ re: v.P1 + v.P2, im: q1 + q2, c: 'red', l: 'S', w: 3 }, 2]], Math.max(v.P1 + v.P2, q1 + q2) * 1.2); },
      ask: [{ l: 'Q =', a: v => v.Q, u: 'kvar' }, { l: 'S =', a: v => v.S, u: 'kVA' }, { l: '总功率因数 =', a: v => v.pf, abs: 0.002 }],
      hint: ['分别求每个负载的 Q = P·tan φ。'],
      sol: [['先分别算每个负载的无功功率：功率因数是各自的，要用各自的角度算 Q = P·tan φ', v => $t`<span class="f">Q_1 = ${n(v.P1 * Math.tan(Math.acos(v.c1)))} kvar，Q_2 = ${n(v.P2 * Math.tan(Math.acos(v.c2)))} kvar</span>`], ['再把有功、无功分别相加：并联时各支路复功率直接相加，实部归实部，虚部归虚部', v => $t`<span class="f">P = ${n(v.P)} kW，Q = ${n(v.Q)} kvar</span>`], ['最后合成总视在功率：总的 P 和 Q 互相垂直，用勾股定理，再用 P/S 得功率因数', v => $t`<span class="f">S = √(P² + Q²) = ${n(v.S)} kVA，cos φ = ${n(v.pf)}</span>`]],
      chk: 'S 不大于两个视在功率之和。', way: '复功率逐项相加。', trap: '直接把两个 kVA 相加。' },

    { id: 'loss', lv: 2, kp: ['功率因数及补偿', '无功与视在功率'], t: '线损能省多少',
      vars: { P: [10, 22, 5], c: [0.6, 0.5, 0.7], r: [0.2, 0.1, 0.5], U: [230, 400, 230] },
      calc: v => { const I1 = v.P * 1000 / v.U / v.c, I2 = v.P * 1000 / v.U; return { a: P(I1 * I1 * v.r), b: P(I2 * I2 * v.r), k: P(100 * (1 - v.c * v.c)) }; },
      stem: v => $t`单相负载 ${v.P} kW、cos φ = ${n(v.c)}，接 ${v.U} V，线路电阻 ${n(v.r)} Ω。求补偿前和全补偿后的线损，以及线损减少的百分比。`,
      fig: (el, v) => DL.fig(i => series(el, v.U, [['Rl', 'R', 'R_{线}', n(v.r) + ' Ω'], ['M', 'R', '负载', v.P + ' kW']], [['Rl'], ['Rl'], ['Rl', 'M']][i])),
      ask: [{ l: '补偿前线损 =', a: v => v.a, u: 'W' }, { l: '补偿后线损 =', a: v => v.b, u: 'W' }, { l: '减少 =', a: v => v.k, u: '%' }],
      hint: ['线损按电流的平方计算，忽略线路压降对负载电压的影响。'],
      sol: [['先算补偿前的线损：功率因数低时线路电流大，而线损和电流的平方成正比', v => $t`<span class="f">ΔP_1 = [P/(U cos φ)]²·r = ${n(v.a, 1)} W</span>`], ['再算全补偿后的线损：功率因数补到 1，送同样的有功功率只需要电流 P/U', v => $t`<span class="f">ΔP_2 = (P/U)²·r = ${n(v.b, 1)} W</span>`], ['最后算减少的百分比：两个线损相除时 P、U、r 全部约掉，结果只由功率因数决定', v => $t`<span class="f">减少 1 − cos² φ = ${n(v.k, 1)} %</span>`]],
      chk: '功率因数越低，节省越明显。', way: '线损与 1/cos² φ 成正比。', trap: '以为线损按功率因数线性变化。' },

    { id: 'cplx', lv: 2, kp: ['复功率与功率守恒'], t: '由相量求复功率',
      vars: { U: [100, 220, 50], a: [30, 0, -20], I: [5, 4, 2], b: [-23.13, 36.87, -80] },
      calc: v => { const d = (v.a - v.b) * D2R; return { P: P(v.U * v.I * Math.cos(d)), Q: P(v.U * v.I * Math.sin(d)), k: Math.sin(d) > 0 ? 0 : 1 }; },
      stem: v => $t`某二端网络端口电压 U̇ = ${v.U}∠${n(v.a)}° V，流入的电流 İ = ${v.I}∠${n(v.b)}° A。求复功率的实部和虚部，并判断性质。`,
      fig: (el, v) => tri(el, [[{ re: 6 * Math.cos(v.a * D2R), im: 6 * Math.sin(v.a * D2R), c: 'red', l: 'U' }, -1], [{ re: 4 * Math.cos(v.b * D2R), im: 4 * Math.sin(v.b * D2R), c: 'blue', l: 'I' }, -1]], 7.5),
      ask: [{ l: 'P =', a: v => v.P, u: 'W', abs: 0.5 }, { l: 'Q =', a: v => v.Q, u: 'var', abs: 0.5 }, { q: '网络性质', o: ['感性（吸收无功）', '容性（发出无功）'], a: v => v.k, why: ['电压超前电流时 Q 为正。', '电压滞后电流时 Q 为负。'] }],
      hint: ['复功率用电流的共轭。'],
      sol: [['先求相位差：用电压的初相减去电流的初相，它决定有功和无功各占多少', v => $t`<span class="f">φ = ${n(v.a)}° − (${n(v.b)}°) = ${n(v.a - v.b)}°</span>`], ['再算复功率：电压相量乘电流相量的共轭，角度正好是相位差，实部是 P，虚部是 Q', v => $t`<span class="f">S̄ = U̇·İ* = ${n(v.U * v.I)}∠${n(v.a - v.b)}° VA，P = ${n(v.P, 1)} W，Q = ${n(v.Q, 1)} var</span>`], ['最后看无功功率的正负判断性质：电流按流入端口取，所以 Q 为正是吸收，为负是发出', v => $t`${v.Q > 0 ? $t('感性（吸收无功）') : $t('容性（发出无功）')}。`]],
      chk: 'P² + Q² = (UI)²。', way: '先取电流共轭，即角度相减。', trap: '把两个角度相加。' },

    { id: 'match', lv: 3, kp: ['交流最大功率传输'], t: '共轭匹配',
      vars: { U: [10, 20, 6], R: [3, 50, 8], X: [4, 20, -6] },
      calc: v => ({ P: P(v.U * v.U / 4 / v.R), Xl: -v.X }),
      stem: v => $t`信号源开路电压 ${v.U} V，内阻抗 ${v.R} ${v.X >= 0 ? '+' : '−'} j${Math.abs(v.X)} Ω。负载阻抗的实部和虚部各取多少时功率最大？最大功率是多少？`,
      fig: (el, v) => DL.fig(i => series(el, v.U, [['Zs', 'Z', 'Z_s', ''], ['ZL', 'Z', 'Z_L', '?']], [['Zs'], ['Zs', 'ZL'], ['ZL']][i])),
      ask: [{ l: 'R_L =', a: v => v.R, u: 'Ω' }, { l: 'X_L =', a: v => v.Xl, u: 'Ω', abs: 0.01 }, { l: 'P_{max} =', a: v => v.P, u: 'W' }],
      hint: ['先让总电抗为零。'],
      sol: [['先选负载电抗：让它抵消内阻抗的电抗，这样不管电阻取多少，电流都是最大的', v => $t`<span class="f">X_L = −X_s = ${n(v.Xl)} Ω</span>`], ['再选负载电阻：电抗抵消后只剩电阻，和直流电路一样，两个电阻相等时功率最大', v => $t`<span class="f">R_L = R_s = ${n(v.R)} Ω</span>`], ['最后算最大功率：此时回路总电阻是内电阻的两倍，电流平方乘负载电阻就是结果', v => $t`<span class="f">P = U²/(4R_s) = ${n(v.P)} W</span>`]],
      chk: '匹配时端口电流与电源电压同相。', way: 'Z_L = Z_s 的共轭。', trap: '取 Z_L = Z_s。' },

    { id: 'ronly', lv: 3, kp: ['交流最大功率传输'], t: '负载只能是电阻',
      vars: { U: [10, 20, 12], R: [3, 6, 5], X: [4, 8, 12] },
      calc: v => { const z = Math.hypot(v.R, v.X), i2 = v.U * v.U / ((v.R + z) ** 2 + v.X * v.X); return { RL: z, P: P(i2 * z), Pm: P(v.U * v.U / 4 / v.R) }; },
      stem: v => $t`信号源 ${v.U} V，内阻抗 ${v.R} + j${v.X} Ω，负载只能是纯电阻。R_L 取多大时功率最大？和共轭匹配相比如何？`,
      fig: (el, v) => DL.cfig(el, 220, (o, s) => {
        const p = r => v.U * v.U * r / ((v.R + r) ** 2 + v.X * v.X), z = Math.hypot(v.R, v.X), pm = v.U * v.U / 4 / v.R;
        const F = DL.plot(o, { xr: [0, z * 4], yr: [0, pm * 1.15], xl: 'R_L / Ω', yl: 'P / W', c: [{ f: p, col: U.C.red }] });
        if (s >= 0) { U.vline(o.ctx, F, z, U.C.blue, [4, 4]); U.dot(o.ctx, F, z, p(z), U.C.blue, 5); }
        if (s >= 2) { U.hline(o.ctx, F, pm, U.C.mut, [5, 4]); U.text(o.ctx, '共轭匹配', F.box.x + F.box.w - 4, F.Y(pm) - 9, U.C.mut, 'right', 12, 700); }
      }),
      ask: [{ l: 'R_L =', a: v => v.RL, u: 'Ω' }, { l: '此时功率 =', a: v => v.P, u: 'W' }, { l: '共轭匹配功率 =', a: v => v.Pm, u: 'W' }],
      hint: ['对 R_L 求极值得 R_L = |Z_s|。'],
      sol: [['先定电阻值：纯电阻抵消不了电抗，对功率求极值可知应取内阻抗的模', v => $t`<span class="f">R_L = √(R_s² + X_s²) = ${n(v.RL)} Ω</span>`], ['再算这时的功率：内阻抗的电抗还留在回路里，求电流时分母要把它一起算上', v => $t`<span class="f">P = U²R_L/[(R_s + R_L)² + X_s²] = ${n(v.P)} W</span>`], ['最后和共轭匹配比一比：那时电抗能完全抵消，得到的是这个信号源能给出的最大功率', v => $t`<span class="f">P_{max} = U²/(4R_s) = ${n(v.Pm)} W</span>少掉的部分是电抗没有被抵消造成的。`]],
      chk: '纯电阻匹配的功率总是更小。', way: '看清负载的可调范围再选公式。', trap: '照搬直流结论 R_L = R_s。' }
  ]);
})();
