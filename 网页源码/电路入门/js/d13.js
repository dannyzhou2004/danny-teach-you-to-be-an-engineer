/* 第 13 章习题：傅里叶级数、对称性、有效值、功率、谐波分别计算 */
(function () {
  const { n } = DL, P = x => +x.toFixed(6), PI = Math.PI, D2R = PI / 180, RT2 = Math.SQRT2;
  const lit = (S, list) => { S.light(list || []); return S; };
  const X = (id, k, at, l, txt, more) => Object.assign({ id, k, at, l, txt, v: 1 }, more || {});
  const series = (el, u, parts, light) => lit(DL.sch(el, { w: 22, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [17, 2]], [[3, 11], [17, 11]]],
    parts: [{ id: 'U', k: 'AC', at: [3, 2, 3, 11], l: 'u', txt: u, v: 1 }, X(parts[0][0], parts[0][1], [5, 2, 11, 2], parts[0][2], parts[0][3]), X(parts[1][0], parts[1][1], [17, 2, 17, 11], parts[1][2], parts[1][3], { side: -1 })] }, false), light);
  const wave = (el, f, o) => DL.cfig(el, 210, (c, s) => {
    const F = DL.plot(c, { xr: [0, 720], yr: o.yr, xl: 'ωt / °', yl: o.yl || '', c: [{ f: x => f(x * D2R), col: U.C.red, m: 600 }] });
    if (o.more) o.more(c, F, s);
  });
  const bars = (el, list, unit) => DL.cfig(el, 210, (o, s) => {
    const x = o.ctx, max = Math.max(...list.map(a => a[1])) * 1.2, w = o.w / list.length;
    x.font = '700 12px ' + U.FONT; const two = list.some(a => x.measureText($t(a[0])).width > w - 6), base = o.h - (two ? 40 : 24);      /* 名字放不下一行时，单双数错开两行 */
    x.strokeStyle = U.C.mut; x.beginPath(); x.moveTo(0, base); x.lineTo(o.w, base); x.stroke();
    list.forEach(([l, v, at, hot], i) => { U.text(x, l, w * i + w / 2, o.h - (two && i % 2 === 0 ? 26 : 10), U.C.ink, 'center', 12, 700); if (s < (at || 0)) return; const h = v / max * (base - 24); x.fillStyle = hot ? U.C.red : U.C.blue; x.fillRect(w * i + w * 0.28, base - h, w * 0.44, h); U.text(x, n(v, 2) + ' ' + unit, w * i + w / 2, base - h - 9, U.C.ink, 'center', 12, 700); });
  });

  Drill.add('ch13', [
    { id: 'rms', lv: 1, kp: ['有效值与平均值'], t: '直流加谐波的有效值',
      vars: { a: [10, 5, 100], b: [14.14, 4.243, 42.43], c: [5.657, 2.828, 28.28] },
      calc: v => ({ U1: P(v.b / RT2), U3: P(v.c / RT2), U: P(Math.sqrt(v.a * v.a + v.b * v.b / 2 + v.c * v.c / 2)) }),
      stem: v => $t`u = ${v.a} + ${n(v.b)} sin ωt + ${n(v.c)} sin 3ωt V。求基波、三次谐波的有效值和总有效值。`,
      fig: (el, v) => bars(el, [['直流', v.a, 0], ['基波', v.b / RT2, 0], ['三次', v.c / RT2, 1], ['总有效值', Math.sqrt(v.a * v.a + v.b * v.b / 2 + v.c * v.c / 2), 2, 1]], 'V'),
      ask: [{ l: 'U_1 =', a: v => v.U1, u: 'V' }, { l: 'U_3 =', a: v => v.U3, u: 'V' }, { l: 'U =', a: v => v.U, u: 'V' }],
      hint: ['直流的有效值就是它本身。'],
      sol: [['先求基波有效值：正弦量的有效值等于峰值除以 √2，把基波峰值除一下就行', v => $t`<span class="f">U_1 = ${n(v.U1, 2)} V</span>`], ['三次谐波也是正弦量，只是频率高了，所以同样用它的峰值除以 √2', v => $t`<span class="f">U_3 = ${n(v.U3, 2)} V</span>`], ['最后求总有效值：不同频率的乘积一周期平均为零，所以各分量平方相加再开方', v => $t`<span class="f">U = √(${v.a}² + ${n(v.U1, 2)}² + ${n(v.U3, 2)}²) = ${n(v.U, 2)} V</span>`]],
      chk: '总有效值大于最大的单项，小于各项之和。', way: '先分开再平方相加。', trap: '把峰值直接代入。' },

    { id: 'sq', lv: 1, kp: ['傅里叶级数与频谱'], t: '方波的谐波幅值',
      vars: { U: [10, 5, 100], k: [3, 5, 7] },
      calc: v => ({ a1: P(4 * v.U / PI), ak: P(4 * v.U / PI / v.k) }),
      stem: v => $t`对称方波在 +${v.U} V 与 −${v.U} V 之间跳变。求基波幅值和 ${v.k} 次谐波幅值。`,
      fig: (el, v) => wave(el, x => Math.sin(x) >= 0 ? v.U : -v.U, { yr: [-v.U * 1.5, v.U * 1.5], yl: 'u / V', more: (c, F, s) => { if (s >= 0) U.path(c.ctx, F, DL.sample(x => 4 * v.U / PI * Math.sin(x * D2R), [0, 720], 300), U.C.blue, 1.8); if (s >= 1) U.path(c.ctx, F, DL.sample(x => 4 * v.U / PI / v.k * Math.sin(v.k * x * D2R), [0, 720], 600), U.C.gold, 1.6); } }),
      ask: [{ l: '基波幅值 =', a: v => v.a1, u: 'V' }, { l: '该次谐波幅值 =', a: v => v.ak, u: 'V' }],
      hint: ['b_k = 4U/(kπ)。'],
      sol: [['先求基波幅值：对称方波的级数是现成结论，代 4U/π 就行，结果比方波幅值还大', v => $t`<span class="f">B_1 = 4U/π = ${n(v.a1, 2)} V</span>`], ['再求指定的谐波：方波的奇次谐波幅值和次数成反比，所以用基波幅值除以次数', v => $t`<span class="f">B_{${v.k}} = B_1/${v.k} = ${n(v.ak, 2)} V</span>`]],
      chk: '偶次谐波为零。', way: '记住 4/π。', trap: '以为基波幅值等于方波幅值。' },

    { id: 'sym', lv: 1, kp: ['波形对称性'], t: '由对称性判断谐波',
      vars: { c: [0, 1, 2] },
      calc: v => ({}),
      stem: v => [$t`一个波形关于原点奇对称，并满足 f(t + T/2) = −f(t)。它的级数含哪些项？`, $t`一个波形关于纵轴偶对称，并满足 f(t + T/2) = −f(t)。它的级数含哪些项？`, $t`一个全波整流后的正弦波，以原正弦周期的一半重复。以原正弦频率为基准，它含哪些项？`][v.c],
      fig: (el, v) => wave(el, [x => Math.sin(x) >= 0 ? 1 : -1, x => 2 / PI * Math.asin(Math.cos(x)), x => Math.abs(Math.sin(x))][v.c], { yr: [-1.4, 1.4] }),
      ask: [{ q: '含有的项', o: ['只有奇次正弦项', '只有奇次余弦项', '直流和偶次余弦项', '只有偶次正弦项'], a: v => v.c, why: ['奇对称消去直流和余弦，半波对称消去偶次。', '偶对称消去正弦，半波对称消去直流和偶次。', '周期减半意味着只剩偶次；偶对称只有余弦，平均值不为零。', '偶次正弦要求奇对称且周期减半。'] }],
      hint: ['先看奇偶，再看半周期关系。'],
      sol: [['先看奇偶对称：和波形对称性不合的项积分会正负抵消，由此定下留正弦还是余弦', '奇函数只有正弦项，偶函数只有直流和余弦项。'], ['再比较相隔半个周期的波形：是反号还是原样重复，决定只留奇次还是只留偶次', 'f(t + T/2) = −f(t) 只留奇次；f(t + T/2) = f(t) 只留偶次。'], ['最后把两条结论叠在一起：奇偶和半周期两个条件都满足的项才能留下来', v => [$t`只有奇次正弦项。`, $t`只有奇次余弦项。`, $t`直流和偶次余弦项。`][v.c]]],
      chk: '看图上的平均值是否为零。', way: '对称性先行，省掉大部分积分。', trap: '混淆两种对称。' },

    { id: 'pwr', lv: 1, kp: ['谐波功率', '有效值与平均值'], t: '含谐波时的平均功率',
      vars: { U0: [10, 0, 20], U1: [100, 50, 200], U3: [30, 20, 40], I0: [1, 0, 2], I1: [5, 4, 3], I3: [1, 2, 0.5], f1: [60, 30, 45], f3: [0, 60, 90] },
      calc: v => ({ P: P(v.U0 * v.I0 + v.U1 * v.I1 * Math.cos(v.f1 * D2R) + v.U3 * v.I3 * Math.cos(v.f3 * D2R)) }),
      stem: v => $t`端口电压的直流、基波、三次谐波有效值为 ${v.U0}、${v.U1}、${v.U3} V，对应电流为 ${v.I0}、${v.I1}、${n(v.I3)} A；基波和三次谐波的相位差分别为 ${v.f1}°、${v.f3}°。求平均功率。`,
      fig: (el, v) => bars(el, [['直流', v.U0 * v.I0, 0], ['基波', v.U1 * v.I1 * Math.cos(v.f1 * D2R), 1], ['三次', v.U3 * v.I3 * Math.cos(v.f3 * D2R), 2]], 'W'),
      ask: [{ l: 'P =', a: v => v.P, u: 'W' }],
      hint: ['同频率的相乘，再相加。'],
      sol: [['先算直流这一份功率：直流没有相位差，电压直接乘电流就是平均功率', v => $t`<span class="f">P_0 = U_{0}I_0 = ${n(v.U0 * v.I0)} W</span>`], ['再算基波功率：同频率的电压电流才有平均功率，有效值相乘再乘相位差的余弦', v => $t`<span class="f">P_1 = U_{1}I_1 cos ${v.f1}° = ${n(v.U1 * v.I1 * Math.cos(v.f1 * D2R), 2)} W</span>`], ['三次谐波照样算一份，再把三份加起来：不同频率之间没有平均功率，直接求和', v => $t`<span class="f">P_3 = ${n(v.U3 * v.I3 * Math.cos(v.f3 * D2R), 2)} W，P = ${n(v.P, 2)} W</span>`]],
      chk: '不同频率之间不相乘。', way: '一个频率一行账。', trap: '用总有效值相乘当功率。' },

    { id: 'ff', lv: 1, kp: ['有效值与平均值'], t: '全波整流正弦的两种表',
      vars: { Um: [311, 100, 17] },
      calc: v => ({ avg: P(2 * v.Um / PI), rms: P(v.Um / RT2), ff: P(PI / 2 / RT2) }),
      stem: v => $t`峰值 ${v.Um} V 的正弦经全波整流。求直流电压表读数（平均值）、真有效值表读数和波形因数。`,
      fig: (el, v) => wave(el, x => v.Um * Math.abs(Math.sin(x)), { yr: [0, v.Um * 1.25], yl: 'u / V', more: (c, F, s) => { if (s >= 0) U.hline(c.ctx, F, 2 * v.Um / PI, U.C.blue, [6, 3]); if (s >= 1) U.hline(c.ctx, F, v.Um / RT2, U.C.ink, [2, 3]); } }),
      ask: [{ l: '平均值 =', a: v => v.avg, u: 'V' }, { l: '有效值 =', a: v => v.rms, u: 'V' }, { l: '波形因数 =', a: v => v.ff, abs: 0.002 }],
      hint: ['整流不改变平方值。'],
      sol: [['先求平均值，也就是直流表读数：整流后波形全为正，一周期的平均是 2U_m/π', v => $t`<span class="f">U_{av} = 2U_m/π = ${n(v.avg, 1)} V</span>`], ['再求有效值：整流只把负半周翻上来，平方值不变，所以和原来的正弦一样', v => $t`<span class="f">U = U_m/√2 = ${n(v.rms, 1)} V</span>`], ['波形因数的定义是有效值除以平均值，把上面两个结果相除就行，峰值会约掉', v => $t`<span class="f">U/U_{av} = ${n(v.ff)}</span>`]],
      chk: '有效值一定不小于平均值。', way: '平方看有效值，面积看平均值。', trap: '把 0.637 和 0.707 用反。' },

    { id: 'rl', lv: 2, kp: ['谐波分别计算'], t: 'RL 电路的非正弦响应',
      vars: { U0: [10, 24, 12], U1: [50, 30, 80], U3: [30, 18, 16], R: [10, 6, 8], X: [10, 8, 2] },
      calc: v => { const I0 = v.U0 / v.R, I1 = v.U1 / Math.hypot(v.R, v.X), I3 = v.U3 / Math.hypot(v.R, 3 * v.X), I = Math.hypot(I0, I1, I3); return { I0: P(I0), I1: P(I1), I3: P(I3), I: P(I), P: P(I * I * v.R) }; },
      stem: v => $t`R = ${v.R} Ω 与 L 串联，ωL = ${v.X} Ω。电源含直流 ${v.U0} V、基波有效值 ${v.U1} V、三次谐波有效值 ${v.U3} V。求各分量电流、总电流有效值和功率。`,
      fig: (el, v) => DL.fig(i => series(el, 'u', [['R', 'R', 'R', v.R + ' Ω'], ['L', 'L', 'L', i === 0 ? '0 Ω' : i === 2 ? 3 * v.X + ' Ω' : v.X + ' Ω']], [['L'], ['L', 'R'], ['L'], ['R']][i])),
      ask: [{ l: 'I_0 =', a: v => v.I0, u: 'A' }, { l: 'I_1 =', a: v => v.I1, u: 'A' }, { l: 'I_3 =', a: v => v.I3, u: 'A' }, { l: 'I =', a: v => v.I, u: 'A' }, { l: 'P =', a: v => v.P, u: 'W' }],
      hint: ['直流时电感短路；三次谐波时感抗乘 3。'],
      sol: [['先单独算直流分量：直流下电感相当于短路，回路里只剩电阻在限流', v => $t`<span class="f">I_0 = U_0/R = ${n(v.I0)} A</span>`], ['再算基波：电阻和基波感抗按直角三角形合成阻抗模，电压有效值除以它', v => $t`<span class="f">I_1 = U_1/√(R² + (ωL)²) = ${n(v.I1)} A</span>`], ['接着算三次谐波：频率变成三倍，感抗 ωL 也跟着变三倍，电阻保持不变', v => $t`<span class="f">I_3 = U_3/√(R² + (3ωL)²) = ${n(v.I3)} A</span>`], ['最后合成：电流有效值按平方和开方；只有电阻消耗功率，所以功率是 I²R', v => $t`<span class="f">I = √(I_0² + I_1² + I_3²) = ${n(v.I)} A，P = I²R = ${n(v.P, 1)} W</span>`]],
      chk: '高次谐波电流占比应比电压占比小。', way: '一个频率算一次。', trap: '三次谐波仍用基波感抗。' },

    { id: 'rip', lv: 2, kp: ['谐波分别计算', '傅里叶级数与频谱'], t: '整流纹波经滤波以后',
      vars: { Um: [15, 20, 12], R: [1, 2.2, 0.47], C: [100, 47, 470] },
      calc: v => { const dc = 2 * v.Um / PI, a2 = 4 * v.Um / (3 * PI), k = 1 / Math.hypot(1, 2 * PI * 100 * v.R * 1e3 * v.C * 1e-6); return { dc: P(dc), a2: P(a2), o2: P(a2 * k * 1000) }; },
      stem: v => $t`峰值 ${v.Um} V、50 Hz 的全波整流电压经 R = ${n(v.R)} kΩ、C = ${v.C} µF 低通滤波（负载电流忽略）。求输出直流分量，以及滤波前后 100 Hz 分量的幅值。`,
      fig: (el, v) => DL.fig(i => series(el, '整流电压', [['R', 'R', 'R', n(v.R) + ' kΩ'], ['C', 'C', 'C', v.C + ' µF']], [['U'], ['C'], ['R', 'C']][i])),
      ask: [{ l: '直流分量 =', a: v => v.dc, u: 'V' }, { l: '滤波前 100 Hz 幅值 =', a: v => v.a2, u: 'V' }, { l: '滤波后 100 Hz 幅值 =', a: v => v.o2, u: 'mV' }],
      hint: ['全波整流：直流 2U_m/π，二次分量幅值 4U_m/(3π)。'],
      sol: [['先查全波整流的傅里叶级数，拆出直流和 100 Hz 分量，好分别看它们怎样过滤波器', v => $t`<span class="f">U_0 = 2U_m/π = ${n(v.dc, 2)} V，U_{2m} = 4U_m/(3π) = ${n(v.a2, 2)} V</span>`], ['再看直流：电容对直流开路，又忽略负载电流，电阻上没有压降，所以原样输出', v => $t`输出直流分量仍为 ${n(v.dc, 2)} V。`], ['最后看 100 Hz 纹波：电阻和电容串联分压，输出取自电容，用分压比的模算幅值', v => $t`<span class="f">U'_{2m} = U_{2m}/√(1 + (2π·100·RC)²) = ${n(v.o2, 1)} mV</span>`]],
      chk: '直流不衰减，纹波大幅减小。', way: '直流和纹波分开看。', trap: '纹波频率仍按 50 Hz 算。' },

    { id: 'lc', lv: 2, kp: ['谐波分别计算'], t: '用谐振挑出或挡住某次谐波',
      vars: { L: [100, 50, 20], w: [314, 314, 1000], k: [3, 5, 3] },
      calc: v => ({ C: P(1e6 / ((v.k * v.w) ** 2 * v.L * 1e-3)), X1: P(v.w * v.L * 1e-3 * (v.k * v.k - 1)) }),
      stem: v => $t`基波角频率 ω = ${v.w} rad/s。用 L = ${v.L} mH 与电容串联后并在负载两端，专门短路掉 ${v.k} 次谐波。求电容值，以及这条支路在基波下的电抗模。`,
      fig: (el, v) => DL.fig(i => series(el, 'u', [['L', 'L', 'L', v.L + ' mH'], ['C', 'C', 'C', '?']], [['L', 'C'], ['C'], ['L']][i])),
      ask: [{ l: 'C =', a: v => v.C, u: 'µF' }, { l: '基波电抗模 =', a: v => v.X1, u: 'Ω' }],
      hint: ['让支路在 kω 处串联谐振。'],
      sol: [['先定电容：要短路掉第 k 次谐波，就让支路在这个频率串联谐振，感抗容抗抵消', v => $t`<span class="f">kωL = 1/(kωC)，C = 1/((${v.k}·${v.w})²L) = ${n(v.C, 2)} µF</span>`], ['再看基波：频率比谐振点低，容抗比感抗大，两者相减就是这条支路的电抗模', v => $t`<span class="f">|X_1| = 1/(ωC) − ωL = ωL·(k² − 1) = ${n(v.X1, 1)} Ω</span>`], ['最后总结支路的作用：把两个频率下的表现放一起看，就知道它滤什么、带来什么', '该支路对目标谐波近似短路，对基波呈容性，还顺带做了一些无功补偿。']],
      chk: '基波电抗应远不为零。', way: '无源滤波器就是按谐波次数调谐的串联支路。', trap: '用基波频率去算谐振电容。' },

    { id: 'neu', lv: 2, kp: ['谐波分别计算', '有效值与平均值'], t: '中线电流',
      vars: { I1: [8, 20, 12], I3: [6, 9, 5], I5: [0, 12, 4] },
      calc: v => ({ I: P(Math.hypot(v.I1, v.I3, v.I5)), N: P(3 * v.I3) }),
      stem: v => $t`对称三相四线系统，每相电流含基波 ${v.I1} A、三次谐波 ${v.I3} A、五次谐波 ${v.I5} A（有效值）。求相电流有效值和中线电流有效值。`,
      fig: (el, v) => bars(el, [['基波', v.I1, 0], ['三次', v.I3, 0], ['五次', v.I5, 0], ['相电流', Math.hypot(v.I1, v.I3, v.I5), 0], ['中线', 3 * v.I3, 1, 1]], 'A'),
      ask: [{ l: '相电流 =', a: v => v.I, u: 'A' }, { l: '中线电流 =', a: v => v.N, u: 'A' }],
      hint: ['判断每个次数的三相相位关系。'],
      sol: [['先求相电流有效值：同一相里不同频率的分量不能直接相加，要平方相加再开方', v => $t`<span class="f">I = √(${v.I1}² + ${v.I3}² + ${v.I5}²) = ${n(v.I)} A</span>`], ['再求中线电流：它是三相电流之和，三次谐波三相同相会叠加，别的分量抵消', v => $t`<span class="f">I_N = 3·I_3 = ${n(v.N)} A</span>基波和五次谐波三相互差 120°，相加为零。`]],
      chk: '中线电流可以大于相电流。', way: '按次数分组看相位。', trap: '把五次也加进中线。' },

    { id: 'pf', lv: 3, kp: ['谐波功率', '有效值与平均值'], t: '畸变电流的功率因数',
      vars: { U: [230, 230, 400], I1: [4, 10, 8], Ih: [3, 6, 6], c: [1, 0.9, 0.8] },
      calc: v => { const I = Math.hypot(v.I1, v.Ih), Pw = v.U * v.I1 * v.c; return { I: P(I), P: P(Pw), pf: P(Pw / (v.U * I)), thd: P(100 * v.Ih / v.I1) }; },
      stem: v => $t`正弦电压 ${v.U} V。负载电流基波有效值 ${v.I1} A（cos φ_1 = ${n(v.c)}），全部谐波合计有效值 ${v.Ih} A。求总电流、有功功率、功率因数和谐波畸变率（相对基波）。`,
      fig: (el, v) => bars(el, [['基波电流', v.I1, 0], ['谐波电流', v.Ih, 0], ['总电流', Math.hypot(v.I1, v.Ih), 0, 1]], 'A'),
      ask: [{ l: 'I =', a: v => v.I, u: 'A' }, { l: 'P =', a: v => v.P, u: 'W' }, { l: '功率因数 =', a: v => v.pf, abs: 0.002 }, { l: 'THD =', a: v => v.thd, u: '%' }],
      hint: ['电压是正弦，只有基波电流做功。'],
      sol: [['先求总电流有效值：基波和谐波频率不同，要按平方和开方合成，不能直接加', v => $t`<span class="f">I = √(I_1² + I_h²) = ${n(v.I)} A</span>`], ['再求有功功率：电压是纯正弦，和电流谐波不同频，谐波不做功，只算基波', v => $t`<span class="f">P = U·I_1·cos φ_1 = ${n(v.P)} W</span>`], ['功率因数是有功功率除以视在功率，视在功率要用包含谐波的总电流来算', v => $t`<span class="f">λ = P/(U·I) = cos φ_1·I_1/I = ${n(v.pf)}</span>`], ['最后求畸变率，看谐波占多大分量：按题目要求用谐波有效值除以基波有效值', v => $t`<span class="f">THD = I_h/I_1 = ${n(v.thd, 1)} %</span>`]],
      chk: '即使 cos φ_1 = 1，功率因数也小于 1。', way: '功率因数分成移相和畸变两部分。', trap: '把 cos φ_1 当作功率因数。' },

    { id: 'hw', lv: 3, kp: ['傅里叶级数与频谱', '谐波分别计算'], t: '半波整流带电阻电感',
      vars: { Um: [100, 311, 30], R: [10, 50, 8], X: [20, 100, 6] },
      calc: v => { const U0 = v.Um / PI, U1 = v.Um / 2; return { I0: P(U0 / v.R), I1: P(U1 / Math.hypot(v.R, v.X)) }; },
      stem: v => $t`理想半波整流电压（峰值 ${v.Um} V）加在 R = ${v.R} Ω 与 L 串联的支路上，基波感抗 ${v.X} Ω。求电流的直流分量和基波幅值。`,
      fig: (el, v) => wave(el, x => Math.max(0, v.Um * Math.sin(x)), { yr: [-v.Um * 0.2, v.Um * 1.3], yl: 'u / V', more: (c, F, s) => { if (s >= 0) U.hline(c.ctx, F, v.Um / PI, U.C.blue, [6, 3]); if (s >= 1) U.path(c.ctx, F, DL.sample(x => v.Um / 2 * Math.sin(x * D2R), [0, 720], 300), U.C.gold, 1.6); } }),
      ask: [{ l: 'I_0 =', a: v => v.I0, u: 'A' }, { l: '基波电流幅值 =', a: v => v.I1, u: 'A' }],
      hint: ['u = U_m/π + (U_m/2)sin ωt + 偶次项。'],
      sol: [['先求直流分量：半波整流电压的平均值是 U_m/π，直流下电感短路，只除以电阻', v => $t`<span class="f">U_0 = U_m/π，I_0 = U_0/R = ${n(v.I0)} A</span>`], ['再求基波：级数里基波电压幅值是 U_m/2，除以电阻和感抗合成的阻抗模', v => $t`<span class="f">U_{1m} = U_m/2，I_{1m} = U_{1m}/√(R² + X²) = ${n(v.I1)} A</span>`], ['顺便看看其余偶次项：题目没让算，但要明白为什么它们常常可以忽略', '二次、四次等分量幅值更小、感抗更大，对电流影响很小。']],
      chk: '电感对直流分量没有影响。', way: '查级数后逐项求解。', trap: '认为直流分量也要经过感抗。' }
  ]);
})();
