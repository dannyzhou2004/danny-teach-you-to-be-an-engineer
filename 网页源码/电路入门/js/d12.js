/* 第 12 章习题：同名端、耦合系数、含互感电路、理想变压器与阻抗变换 */
(function () {
  const { n } = DL, P = x => +x.toFixed(6), PI = Math.PI;
  const lit = (S, list) => { S.light(list || []); return S; };
  const X = (id, k, at, l, txt, more) => Object.assign({ id, k, at, l, txt, v: 1 }, more || {});
  /* 原边（可带串联电阻）— 耦合线圈或理想变压器 — 副边负载 */
  const trans = (el, o, light) => {
    const parts = [{ id: 'U', k: 'AC', at: [3, 3, 3, 11], l: 'u_1', txt: o.u || '', v: 1 }, Object.assign({ id: 'T', k: 'TR', at: [13, 3], h: 4, dot: o.dot }, o.ideal ? { v: 2, l: o.ideal } : { L1: 1, L2: 1, M: 0.5, l: 'M' })];
    const wires = [[[13, 7], [13, 11]], [[13, 11], [3, 11]], [[17, 3], [25, 3]], [[17, 7], [17, 11]], [[17, 11], [25, 11]]];
    if (o.r1) { parts.push(X('R1', 'R', [5, 3, 11, 3], 'R_1', o.r1)); wires.push([[3, 3], [5, 3]], [[11, 3], [13, 3]]); } else wires.push([[3, 3], [13, 3]]);
    parts.push(o.rl ? X('RL', o.kind || 'R', [25, 3, 25, 11], o.kind === 'Z' ? 'Z_L' : 'R_L', o.rl, { side: -1 }) : { id: 'O', k: 'O', at: [25, 3, 25, 11], l: 'u_2' });
    return lit(DL.sch(el, { w: 29, h: 14, min: 10, color: false, gnd: [[3, 11], [25, 11]], wires, parts }, false), light);
  };
  const coils = (el, aiding, a, b, light) => lit(DL.sch(el, { w: 27, h: 12, min: 10, color: false, gnd: [[3, 9]], wires: [[[3, 3], [5, 3]], [[11, 3], [15, 3]], [[21, 3], [23, 3]], [[23, 3], [23, 9]], [[23, 9], [3, 9]]],
    parts: [{ id: 'U', k: 'AC', at: [3, 3, 3, 9], l: 'u', txt: '', v: 1 }, X('L1', 'L', [5, 3, 11, 3], 'L_1', a), X('L2', 'L', [15, 3, 21, 3], 'L_2', b)], notes: [{ at: [5.4, 5], t: '•', an: 'middle' }, { at: [aiding ? 15.4 : 20.6, 5], t: '•', an: 'middle' }] }, false), light);
  const parallel = (el, a, b, light, opp) => lit(DL.sch(el, { w: 21, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [15, 2]], [[3, 11], [15, 11]]],
    parts: [{ id: 'U', k: 'AC', at: [3, 2, 3, 11], l: 'u', txt: '', v: 1 }, X('L1', 'L', [9, 2, 9, 11], 'L_1', a), X('L2', 'L', [15, 2, 15, 11], 'L_2', b, { side: -1 })], notes: [{ at: [8.3, 4], t: '•', an: 'end' }, { at: [14.3, opp ? 9.6 : 4], t: '•', an: 'end' }] }, false), light);

  Drill.add('ch12', [
    { id: 'kk', lv: 1, kp: ['耦合系数'], t: '求耦合系数',
      vars: { a: [4, 10, 100], b: [9, 40, 25], M: [3, 16, 40] },
      calc: v => ({ k: P(v.M / Math.sqrt(v.a * v.b)), Mm: P(Math.sqrt(v.a * v.b)) }),
      stem: v => $t`两线圈自感 L_1 = ${v.a} mH、L_2 = ${v.b} mH，互感 M = ${v.M} mH。求耦合系数，以及在现有自感下 M 可能达到的最大值。`,
      fig: (el, v) => DL.fig(i => trans(el, {}, [['T'], ['T']][i])),
      ask: [{ l: 'k =', a: v => v.k, abs: 0.002 }, { l: 'M_{max} =', a: v => v.Mm, u: 'mH' }],
      hint: ['k = M/√(L_{1}L_2)，且 k ≤ 1。'],
      sol: [['耦合系数表示实际互感达到理论上限的几成，把 M 和两个自感代进定义式即可',v => $t`<span class="f">k = M/√(L_{1}L_2) = ${v.M}/√(${v.a} × ${v.b}) = ${n(v.k)}</span>`], ['k 最大只能是 1，也就是磁通一点不漏；令 k = 1 就得到 M 可能的最大值',v => $t`<span class="f">M_{max} = √(L_{1}L_2) = ${n(v.Mm)} mH</span>`]],
      chk: 'k 一定在 0 与 1 之间。', way: '先算几何平均。', trap: '用算术平均代替几何平均。' },

    { id: 'ser', lv: 1, kp: ['互感与同名端', '耦合系数'], t: '两次测量求互感',
      vars: { a: [700, 26, 90], r: [300, 10, 40], L1: [200, 8, 30] },
      calc: v => { const M = (v.a - v.r) / 4, L2 = (v.a + v.r) / 2 - v.L1; return { M: P(M), L2: P(L2), k: P(M / Math.sqrt(v.L1 * L2)) }; },
      stem: v => $t`两个耦合线圈串联测量：一种接法总电感 ${v.a} mH，对调其中一个线圈后为 ${v.r} mH。已知 L_1 = ${v.L1} mH。求 M、L_2 和 k。`,
      fig: (el, v) => DL.fig(i => coils(el, i !== 1, 'L_1', 'L_2', [['L1', 'L2'], ['L1', 'L2'], ['L2'], ['L1', 'L2']][i])),
      ask: [{ l: 'M =', a: v => v.M, u: 'mH' }, { l: 'L_2 =', a: v => v.L2, u: 'mH' }, { l: 'k =', a: v => v.k, abs: 0.002 }],
      hint: ['大的是顺接，小的是反接。'],
      sol: [['顺接总电感里是 +2M，反接里是 −2M；两式相减，两个自感消掉，只剩下 4M',v => $t`<span class="f">M = (L_{顺} − L_{反})/4 = ${n(v.M)} mH</span>`], ['两式相加则 ±2M 抵消，得到两倍的自感之和，再减去已知的 L_1 就是 L_2',v => $t`<span class="f">L_1 + L_2 = (L_{顺} + L_{反})/2，L_2 = ${n(v.L2)} mH</span>`], ['M、L_1、L_2 都知道了，代入定义式算耦合系数，看两个线圈耦合得紧不紧',v => $t`<span class="f">k = M/√(L_{1}L_2) = ${n(v.k)}</span>`]],
      chk: 'L_1 + L_2 + 2M 应等于顺接值。', way: '和与差各用一次。', trap: '除以 2 而不是 4。' },

    { id: 'emf', lv: 1, kp: ['互感与同名端'], t: '开路副边的电压',
      vars: { M: [20, 5, 50], di: [500, 2000, -400] },
      calc: v => ({ u: P(v.M * 1e-3 * v.di) }),
      stem: v => $t`互感 M = ${v.M} mH，副边开路。原边电流从同名端流入，变化率 di_1/dt = ${n(v.di)} A/s。副边电压 u_2 的参考正极取在同名端，求 u_2。`,
      fig: (el, v) => DL.fig(i => trans(el, {}, [['T'], ['O']][i])),
      ask: [{ l: 'u_2 =', a: v => v.u, u: 'V', abs: 0.01 }],
      hint: ['同名端处同时为正。'],
      sol: [['先定正负号：要看电流从哪一端流进原边、副边电压的正极标在哪一端','电流从原边同名端流入且参考正极在副边同名端时，互感电压取正号。'], ['符号定好后代入互感和电流变化率；副边开路没有电流，端电压就只有互感电压', v => $t`<span class="f">u_2 = +M·di_1/dt = ${n(v.u)} V</span>`]],
      chk: '电流减小时电压为负。', way: '先定符号再算大小。', trap: '把开路副边的电流也算进去。' },

    { id: 'ideal', lv: 1, kp: ['理想变压器'], t: '理想变压器的电压和电流',
      vars: { U: [230, 230, 400], n1: [1150, 920, 800], n2: [60, 48, 24], R: [6, 4, 2] },
      calc: v => { const a = v.n1 / v.n2, U2 = v.U / a; return { U2: P(U2), I2: P(U2 / v.R), I1: P(U2 / v.R / a) }; },
      stem: v => $t`理想变压器原边 ${v.n1} 匝、副边 ${v.n2} 匝，原边接 ${v.U} V，副边接 ${v.R} Ω 电阻。求副边电压、副边电流和原边电流。`,
      fig: (el, v) => DL.fig(i => trans(el, { u: v.U + ' V', ideal: v.n1 + ' : ' + v.n2, rl: v.R + ' Ω' }, [['T'], ['RL'], ['T']][i])),
      ask: [{ l: 'U_2 =', a: v => v.U2, u: 'V' }, { l: 'I_2 =', a: v => v.I2, u: 'A' }, { l: 'I_1 =', a: v => v.I1, u: 'A' }],
      hint: ['电压与匝数成正比，电流成反比。'],
      sol: [['理想变压器每一匝感应的电压相同，所以电压与匝数成正比，先按匝比求副边电压',v => $t`<span class="f">U_2 = U_1·N_2/N_1 = ${n(v.U2)} V</span>`], ['副边相当于一个电源直接接着电阻，所以用欧姆定律就能求出副边电流',v => $t`<span class="f">I_2 = U_2/R = ${n(v.I2)} A</span>`], ['理想变压器不耗能也不存能，两边功率相等，所以电流按匝数反比折回原边',v => $t`<span class="f">I_1 = I_2·N_2/N_1 = ${n(v.I1)} A</span>`]],
      chk: '两边功率 U_{1}I_1 = U_{2}I_2。', way: '先电压，再电流。', trap: '电流也按正比换算。' },

    { id: 'match', lv: 1, kp: ['阻抗变换', '理想变压器'], t: '匹配用的匝比',
      vars: { U: [8, 12, 6], Rs: [800, 5000, 200], RL: [8, 8, 50] },
      calc: v => ({ n: P(Math.sqrt(v.Rs / v.RL)), P: P(1000 * v.U * v.U / 4 / v.Rs) }),
      stem: v => $t`开路电压 ${v.U} V、内阻 ${v.Rs} Ω 的信号源通过理想变压器带 ${v.RL} Ω 负载。匝比取多少时负载功率最大？最大功率是多少？`,
      fig: (el, v) => DL.fig(i => trans(el, { u: v.U + ' V', r1: v.Rs + ' Ω', ideal: 'n : 1', rl: v.RL + ' Ω' }, [['R1', 'RL'], ['RL']][i])),
      ask: [{ l: 'n =', a: v => v.n, abs: 0.02 }, { l: 'P_{max} =', a: v => v.P, u: 'mW' }],
      hint: ['让 n²R_L 等于内阻。'],
      sol: [['从信号源看过去，负载变成了 n²R_L；让它等于内阻时负载功率最大，由此解出匝比',v => $t`<span class="f">n²·R_L = R_s，n = √(${v.Rs}/${v.RL}) = ${n(v.n)}</span>`], ['匹配时内阻和折算后的负载各分一半电压，变压器又不耗能，用最大功率公式即可',v => $t`<span class="f">P = U²/(4R_s) = ${n(v.P)} mW</span>`]],
      chk: '理想变压器不耗能，功率全到负载。', way: '把负载折到原边再用直流匹配结论。', trap: '让 n·R_L = R_s。' },

    { id: 'mesh', lv: 2, kp: ['含互感电路的分析'], t: '反射阻抗求电流',
      vars: { U: [20, 10, 100], wL1: [100, 30, 40], wL2: [400, 120, 90], wM: [160, 40, 48], R1: [10, 5, 12], R2: [100, 50, 30] },
      calc: v => { const d = v.R2 * v.R2 + v.wL2 * v.wL2, re = v.wM * v.wM * v.R2 / d, im = -v.wM * v.wM * v.wL2 / d, I1 = v.U / Math.hypot(v.R1 + re, v.wL1 + im); return { re: P(re), im: P(im), I1: P(I1), I2: P(v.wM * I1 / Math.sqrt(d)) }; },
      stem: v => $t`原边：R_1 = ${v.R1} Ω，ωL_1 = ${v.wL1} Ω；副边：ωL_2 = ${v.wL2} Ω，负载 ${v.R2} Ω；ωM = ${v.wM} Ω；电源 ${v.U} V。求反射阻抗的实部、虚部和两边电流有效值。`,
      fig: (el, v) => DL.fig(i => trans(el, { u: v.U + ' V', r1: v.R1 + ' Ω', rl: v.R2 + ' Ω' }, [['RL', 'T'], ['R1'], ['RL']][i])),
      ask: [{ l: '反射电阻 =', a: v => v.re, u: 'Ω', abs: 0.1 }, { l: '反射电抗 =', a: v => v.im, u: 'Ω', abs: 0.1 }, { l: 'I_1 =', a: v => v.I1, u: 'A' }, { l: 'I_2 =', a: v => v.I2, u: 'A' }],
      hint: ['Z_r = (ωM)²/Z_{22}，其中 Z_{22} 是副边回路自身的总阻抗。'],
      sol: [['副边对原边的影响等效为原边里串的一个阻抗，用 (ωM)² 除以副边回路总阻抗得到',v => $t`<span class="f">Z_r = (ωM)²/(R_2 + jωL_2) = ${n(v.re, 1)} − j${n(-v.im, 1)} Ω</span>`], ['折算后原边只剩一个回路，把各阻抗按复数相加，用电源电压除以总阻抗的大小',v => $t`<span class="f">I_1 = U/|R_1 + jωL_1 + Z_r| = ${n(v.I1)} A</span>`], ['副边电流是被原边电流感应出来的：感应电压 ωM·I_1 除以副边回路阻抗的大小',v => $t`<span class="f">I_2 = ωM·I_1/|Z_{22}| = ${n(v.I2)} A</span>`]],
      chk: '反射电阻消耗的功率 I_1²R_r 应等于 I_2²R_2。', way: '两回路问题变成单回路。', trap: '反射电抗的符号写成与副边相同。' },

    { id: 'acser', lv: 2, kp: ['互感与同名端', '含互感电路的分析'], t: '含耦合电感的串联交流电路',
      vars: { U: [100, 50, 220], R: [30, 16, 66], a: [10, 4, 20], b: [20, 6, 40], M: [5, 1, 14], s: [1, -1, 1] },
      calc: v => { const X = v.a + v.b + v.s * 2 * v.M, I = v.U / Math.hypot(v.R, X); return { X, I: P(I), P: P(I * I * v.R) }; },
      stem: v => $t`电阻 ${v.R} Ω 与两个耦合线圈串联，ωL_1 = ${v.a} Ω，ωL_2 = ${v.b} Ω，ωM = ${v.M} Ω，两线圈${v.s > 0 ? $t('顺接') : $t('反接')}，电源 ${v.U} V。求总感抗、电流和功率。`,
      fig: (el, v) => DL.fig(i => coils(el, v.s > 0, v.a + ' Ω', v.b + ' Ω', [['L1', 'L2'], ['L1'], ['L2']][i])),
      ask: [{ l: '总感抗 =', a: v => v.X, u: 'Ω' }, { l: 'I =', a: v => v.I, u: 'A' }, { l: 'P =', a: v => v.P, u: 'W' }],
      hint: ['先根据顺接还是反接，确定 2ωM 前面该用加号还是减号。'],
      sol: [['两个线圈流同一个电流，总感抗是两个感抗之和，再按顺接加、反接减去 2ωM',v => $t`<span class="f">X = ωL_1 + ωL_2 ${v.s > 0 ? '+' : '−'} 2ωM = ${v.X} Ω</span>`], ['电阻电压和电感电压相位差 90°，不能直接相加，要用勾股定理求总阻抗再求电流',v => $t`<span class="f">I = U/√(R² + X²) = ${n(v.I)} A</span>`], ['电感和互感只是来回存取能量，平均不耗能，所以有功功率只需算电阻上的 I²R',v => $t`<span class="f">P = I²R = ${n(v.P, 1)} W</span>`]],
      chk: '顺接电流比反接小。', way: '等效成一个电感。', trap: '忘记互感项是 2M。' },

    { id: 'par', lv: 2, kp: ['含互感电路的分析'], t: '耦合电感并联',
      vars: { a: [8, 10, 6], b: [8, 40, 3], M: [4, 10, 3] },
      calc: v => ({ same: P((v.a * v.b - v.M * v.M) / (v.a + v.b - 2 * v.M)), opp: P((v.a * v.b - v.M * v.M) / (v.a + v.b + 2 * v.M)) }),
      stem: v => $t`L_1 = ${v.a} mH、L_2 = ${v.b} mH、M = ${v.M} mH 的两个线圈并联。分别求同名端同侧和异侧连接时的等效电感。`,
      fig: (el, v) => DL.fig(i => parallel(el, v.a + ' mH', v.b + ' mH', [['L1', 'L2'], ['L1'], ['L2']][i], i >= 2)),
      ask: [{ l: '同侧 L =', a: v => v.same, u: 'mH' }, { l: '异侧 L =', a: v => v.opp, u: 'mH' }],
      hint: ['用 T 型去耦后做串并联。'],
      sol: [['先把互感去耦，换成三个没有互感的电感组成的 T 形电路，就能按串并联来算',v => $t`<span class="f">L = (L_1 − M)∥(L_2 − M) + M（同侧）</span>整理后分子都是 L_{1}L_2 − M²。`], ['同名端在同一侧时，把串并联式子通分整理成一个分式，再代入数值', v => $t`<span class="f">L = (L_{1}L_2 − M²)/(L_1 + L_2 − 2M) = ${n(v.same)} mH</span>`], ['异侧连接相当于把 M 换成 −M：分子里是 M² 不受影响，只有分母那一项变号',v => $t`<span class="f">L = (L_{1}L_2 − M²)/(L_1 + L_2 + 2M) = ${n(v.opp)} mH</span>`]],
      chk: 'M = 0 时回到普通并联。', way: '去耦以后用普通电路方法。', trap: '分子也改了符号。' },

    { id: 'short', lv: 3, kp: ['耦合系数', '含互感电路的分析'], t: '副边短路看漏感',
      vars: { a: [100, 40, 500], k: [0.9, 0.99, 0.6], U: [10, 8, 100], w: [1000, 1000, 100] },
      calc: v => { const Ls = v.a * (1 - v.k * v.k); return { Ls: P(Ls), I0: P(v.U / (v.w * v.a * 1e-3)), Is: P(v.U / (v.w * Ls * 1e-3)) }; },
      stem: v => $t`原边电感 ${v.a} mH、耦合系数 ${n(v.k)} 的无损耗变压器，原边接 ${v.U} V、ω = ${v.w} rad/s。求副边开路和短路时的原边电流。`,
      fig: (el, v) => DL.fig(i => trans(el, { u: v.U + ' V', rl: i >= 1 ? '0 Ω' : null }, [['T'], ['RL'], ['RL']][i])),
      ask: [{ l: '开路 I_1 =', a: v => v.I0, u: 'A' }, { l: '短路 I_1 =', a: v => v.Is, u: 'A' }],
      hint: ['副边短路时输入电感是 L_1(1 − k²)。'],
      sol: [['副边开路时没有电流，不会反过来影响原边，所以原边只表现出自己的自感',v => $t`<span class="f">I_{10} = U/(ωL_1) = ${n(v.I0)} A</span>`], ['副边短路后出现电流，它反过来抵消原边的一部分感抗，耦合越紧抵消得越多',v => $t`<span class="f">L_{in} = L_1 − M²/L_2 = L_1(1 − k²) = ${n(v.Ls)} mH</span>`], ['用短路时的等效电感代替 L_1 再算一次：电感变小了，同样电压下电流就变大',v => $t`<span class="f">I_{1k} = U/(ωL_{in}) = ${n(v.Is)} A</span>`]],
      chk: 'k 越接近 1 短路电流越大。', way: '这是测漏感的标准方法。', trap: '认为短路时输入电感为零。' },

    { id: 'aut', lv: 3, kp: ['理想变压器', '阻抗变换'], t: '带线路电阻的变压器供电',
      vars: { U: [230, 120, 400], r1: [8, 2, 20], n: [10, 5, 8], RL: [2.3, 4, 5], r2: [0.07, 0.4, 0.3] },
      calc: v => { const zin = v.r1 + v.n * v.n * (v.r2 + v.RL), I1 = v.U / zin, I2 = v.n * I1; return { zin: P(zin), UL: P(I2 * v.RL), eff: P(100 * I2 * I2 * v.RL / (v.U * I1)) }; },
      stem: v => $t`${v.U} V 电源经原边串联电阻 ${v.r1} Ω 接匝比 ${v.n} : 1 的理想变压器，副边有导线电阻 ${n(v.r2)} Ω 和负载 ${n(v.RL)} Ω。求原边看到的总电阻、负载电压和效率。`,
      fig: (el, v) => DL.fig(i => trans(el, { u: v.U + ' V', r1: v.r1 + ' Ω', ideal: v.n + ' : 1', rl: n(v.r2) + ' + ' + n(v.RL) + ' Ω' }, [['RL', 'T'], ['RL'], ['R1', 'RL']][i])),
      ask: [{ l: '总电阻 =', a: v => v.zin, u: 'Ω' }, { l: '负载电压 =', a: v => v.UL, u: 'V' }, { l: '效率 =', a: v => v.eff, u: '%' }],
      hint: ['把副边所有电阻乘 n² 折到原边。'],
      sol: [['理想变压器会把副边电阻放大 n² 倍，折到原边后就能和串联电阻 R_1 直接相加',v => $t`<span class="f">R_{in} = R_1 + n²·(r_2 + R_L) = ${n(v.zin)} Ω</span>`], ['原边电流由总电阻求出，乘匝比得到副边电流，再乘负载电阻就是负载电压',v => $t`<span class="f">I_2 = n·U/R_{in}，U_L = I_2·R_L = ${n(v.UL, 2)} V</span>`], ['效率是负载功率比输入功率；两者用的是同一个原边电流，约掉后只剩电阻之比',v => $t`<span class="f">η = n²R_L/R_{in} = ${n(v.eff, 1)} %</span>`]],
      chk: '负载电压低于 U/n。', way: '折算到同一侧以后是简单分压。', trap: '原边电阻也乘了 n²。' }
  ]);
})();
