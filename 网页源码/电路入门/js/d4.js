/* 第 4 章习题：支路电流法、节点电压法、网孔电流法 */
(function () {
  const { n, R, V, I, par } = DL, P = x => +x.toFixed(6);
  const lit = (S, list) => { S.light(list || []); return S; };
  /* 两个电源、一个节点。light[i] 是解答第 i 步要高亮的元件 */
  const fork = (el, o, light, i) => {
    const S = DL.sch(el, { w: 25, h: 14, min: 10, color: false, gnd: [[3, 12]], wires: [[[3, 2], [21, 2]], [[3, 12], [21, 12]]], notes: [{ at: [12, 1], t: 'a', an: 'middle', cls: 'b' }], loops: o.loops,
      parts: [R('R1', [3, 2, 3, 7], 'R_1', o.r1), o.rev1 ? V('U1', [3, 12, 3, 7], 'U_1', o.u1) : V('U1', [3, 7, 3, 12], 'U_1', o.u1), R('R3', [12, 2, 12, 12], 'R_3', o.r3, { i: 'I_3' }),
        R('R2', [21, 2, 21, 7], 'R_2', o.r2, { side: -1 }), o.J != null ? I('U2', [21, 12, 21, 7], 'J', o.J, { side: -1 }) : o.rev2 ? V('U2', [21, 12, 21, 7], 'U_2', o.u2, { side: -1 }) : V('U2', [21, 7, 21, 12], 'U_2', o.u2, { side: -1 })] });
    return lit(S, light[i]);
  };
  const two = (el, v, light, i) => lit(DL.sch(el, { w: 29, h: 14, min: 10, color: false, gnd: [[3, 12]], wires: [[[3, 2], [4, 2]], [[9, 2], [14, 2]], [[19, 2], [26, 2]], [[3, 12], [26, 12]]], notes: [{ at: [11, 1], t: 'A', an: 'middle', cls: 'b' }, { at: [20, 1], t: 'B', an: 'middle', cls: 'b' }],
    parts: [V('U', [3, 2, 3, 12], 'U', v.U), R('R1', [4, 2, 9, 2], 'R_1', v.R1), R('R2', [11, 2, 11, 12], 'R_2', v.R2), R('R3', [14, 2, 19, 2], 'R_3', v.R3), R('R4', [20, 2, 20, 12], 'R_4', v.R4), I('J', [26, 12, 26, 2], 'I_s', v.Is, { side: -1 })] }), light[i]);
  const superF = (el, v, light, i) => lit(DL.sch(el, { w: 25, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [11, 2]], [[17, 2], [21, 2]], [[3, 11], [21, 11]]], notes: [{ at: [6, 1], t: '1', an: 'middle', cls: 'b' }, { at: [19, 1], t: '2', an: 'middle', cls: 'b' }], marks: i >= 0 ? [{ box: [8, 0.3, 12, 3.2], l: '超节点' }] : [],
    parts: [I('J', [3, 11, 3, 2], 'J', v.J), R('R1', [9, 2, 9, 11], 'R_1', v.R1), V('U', [11, 2, 17, 2], 'U', v.U), R('R2', [21, 2, 21, 11], 'R_2', v.R2, { side: -1 })] }), light[i]);
  const ctrl = (el, v, light, i) => {
    const S = DL.sch(el, { w: 25, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[9, 2], [20, 2]], [[3, 2], [4, 2]], [[3, 11], [20, 11]]], notes: [{ at: [12, 1], t: 'a', an: 'middle', cls: 'b' }],
      parts: [V('U', [3, 2, 3, 11], 'U', v.U), R('R1', [4, 2, 9, 2], 'R_1', v.R1, { i: 'i_1' }), R('R2', [12, 2, 12, 11], 'R_2', v.R2), { id: 'F', k: 'G', at: [20, 11, 20, 2], l: v.b + '·i_1', txt: '', v: 0, side: -1 }] }, false);
    S.show({ I: { U: -v.i1, R1: v.i1, R2: v.Va / v.R2, F: v.b * v.i1 } }); return lit(S, light[i]);
  };
  const bridge = (el, v, light, i) => lit(DL.sch(el, { w: 25, h: 15, min: 10, color: false, gnd: [[3, 13]], wires: [[[3, 1], [21, 1]], [[3, 13], [21, 13]]], notes: [{ at: [8.3, 6], t: 'c', an: 'middle', cls: 'b' }, { at: [21.8, 6], t: 'd', an: 'middle', cls: 'b' }],
    parts: [V('U', [3, 1, 3, 13], 'U', 12), R('R1', [9, 1, 9, 6], 'R_1', v.R1), R('R2', [21, 1, 21, 6], 'R_2', v.R2, { side: -1 }), R('R5', [9, 6, 21, 6], 'R_5', v.R5, { i: 'I_5' }), R('R3', [9, 6, 9, 13], 'R_3', v.R3), R('R4', [21, 6, 21, 13], 'R_4', v.R4, { side: -1 })] }), light[i]);
  const cells = (el, v, light, i) => lit(DL.sch(el, { w: 23, h: 14, min: 11, color: false, gnd: [[3, 12]], wires: [[[3, 2], [19, 2]], [[3, 12], [19, 12]]], notes: [{ at: [11, 1], t: 'A', an: 'middle', cls: 'b' }],
    parts: [R('r1', [3, 2, 3, 7], 'r_1', v.r1), V('E1', [3, 7, 3, 12], 'E_1', v.E1), R('r2', [11, 2, 11, 7], 'r_2', v.r2), V('E2', [11, 7, 11, 12], 'E_2', v.E2), R('L', [19, 2, 19, 12], 'R', v.R, { side: -1 })] }), light[i]);

  Drill.add('ch4', [
    { id: 'branch', lv: 1, kp: ['支路电流法'], t: '两个电源带一个电阻：列支路方程',
      vars: { U1: [12, 18, 10], R1: [2, 3, 2], U2: [6, 6, 20], R2: [4, 6, 4], R3: [4, 3, 4] },
      calc: v => { const Va = (v.U1 / v.R1 + v.U2 / v.R2) / (1 / v.R1 + 1 / v.R2 + 1 / v.R3); return { Va: P(Va), I1: P((v.U1 - Va) / v.R1), I2: P((v.U2 - Va) / v.R2), I3: P(Va / v.R3) }; },
      stem: v => $t`U_1 = ${v.U1} V、R_1 = ${v.R1} Ω，U_2 = ${v.U2} V、R_2 = ${v.R2} Ω，中间 R_3 = ${v.R3} Ω。用支路电流法求左支路电流 I_1（向节点 a 流入为正）和中间电流 I_3。`,
      fig: (el, v) => DL.fig(i => fork(el, { u1: v.U1, r1: v.R1, u2: v.U2, r2: v.R2, r3: v.R3 }, [['R1', 'R2', 'R3'], ['U1', 'R1', 'R3'], ['R3', 'R2', 'U2'], []], i)),
      ask: [{ l: 'I_1 =', a: v => v.I1, u: 'A', abs: 0.005 }, { l: 'I_3 =', a: v => v.I3, u: 'A' }],
      hint: ['3 条支路，3 个未知数：1 个 KCL 加 2 个 KVL。'],
      sol: [['节点 a 的 KCL：进等于出', '<span class="f">I_1 + I_2 = I_3</span>'], ['左网孔的 KVL', v => $t`<span class="f">${v.R1}·I_1 + ${v.R3}·I_3 = ${v.U1}</span>`], ['右网孔的 KVL', v => $t`<span class="f">${v.R2}·I_2 + ${v.R3}·I_3 = ${v.U2}</span>`], ['解三元方程组', v => $t`<span class="f">I_1 = ${n(v.I1)} A，I_2 = ${n(v.I2)} A，I_3 = ${n(v.I3)} A</span>`]],
      chk: '把结果代回两个网孔方程；节点上进出相等。', way: '支路法：n − 1 个 KCL 加 b − n + 1 个 KVL。', trap: 'KCL 和 KVL 用了两套不同的参考方向。' },

    { id: 'millman', lv: 1, kp: ['节点电压法'], t: '单节点：有一个电源反着接',
      vars: { U1: [24, 20, 36], R1: [4, 5, 6], U2: [12, 10, 6], R2: [6, 10, 3], R3: [12, 5, 2] },
      calc: v => { const Va = (v.U1 / v.R1 - v.U2 / v.R2) / (1 / v.R1 + 1 / v.R2 + 1 / v.R3); return { Va: P(Va), I2: P((-v.U2 - Va) / v.R2) }; },
      stem: v => $t`三条支路并联：U_1 = ${v.U1} V 串 R_1 = ${v.R1} Ω；U_2 = ${v.U2} V（正极朝下）串 R_2 = ${v.R2} Ω；R_3 = ${v.R3} Ω。求节点电位 V_a，以及右支路流进节点 a 的电流。`,
      fig: (el, v) => DL.fig(i => fork(el, { u1: v.U1, r1: v.R1, u2: v.U2, r2: v.R2, r3: v.R3, rev2: true }, [['R1', 'R2', 'R3'], ['U1', 'U2'], ['U2', 'R2']], i)),
      ask: [{ l: 'V_a =', a: v => v.Va, u: 'V' }, { l: '右支路流进 a 的电流 =', a: v => v.I2, u: 'A' }],
      hint: ['反接的电源，注入电流那一项取负号。'],
      sol: [['左边写自电导：接到 a 的全部电导相加', v => $t`<span class="f">G = 1/${v.R1} + 1/${v.R2} + 1/${v.R3}</span>`], ['右边写注入电流：正极朝下的电源取负', v => $t`<span class="f">G·V_a = ${v.U1}/${v.R1} − ${v.U2}/${v.R2}，V_a = ${n(v.Va)} V</span>`], ['回到支路：两端电位差除以电阻', v => $t`<span class="f">I_2 = (−${v.U2} − V_a)/R_2 = ${n(v.I2)} A</span>负号表示实际是从节点流向这条支路。`]],
      chk: '三股流进节点的电流代数和为零。', way: '单节点电路直接套 V = Σ(U/R) / Σ(1/R)，电源方向决定正负。', trap: '把反接电源也按正号相加。' },

    { id: 'mesh', lv: 1, kp: ['网孔电流法'], t: '两个网孔电流',
      vars: { U1: [12, 10, 20], R1: [2, 2, 4], R3: [4, 2, 8], R2: [4, 2, 8], U2: [6, 2, 4] },
      calc: v => { const det = (v.R1 + v.R3) * (v.R2 + v.R3) - v.R3 * v.R3; return { a: P((v.U1 * (v.R2 + v.R3) - v.R3 * v.U2) / det), b: P((v.R3 * v.U1 - v.U2 * (v.R1 + v.R3)) / det) }; },
      stem: v => $t`U_1 = ${v.U1} V、R_1 = ${v.R1} Ω、公共电阻 R_3 = ${v.R3} Ω、R_2 = ${v.R2} Ω、U_2 = ${v.U2} V（极性见图）。两个网孔电流都取顺时针，求 I_{m1}、I_{m2}。`,
      fig: (el, v) => DL.fig(i => fork(el, { u1: v.U1, r1: v.R1, u2: v.U2, r2: v.R2, r3: v.R3, loops: [{ c: [7.5, 7], l: 'I_{m1}', dir: 1 }, { c: [16.5, 7], l: 'I_{m2}', dir: 1 }] }, [['U1', 'R1', 'R3'], ['R3', 'R2', 'U2'], ['R3']], i)),
      ask: [{ l: 'I_{m1} =', a: v => v.a, u: 'A' }, { l: 'I_{m2} =', a: v => v.b, u: 'A', abs: 0.005 }],
      hint: ['沿顺时针绕右网孔时，U_2 是从正极进、负极出，算电位降。'],
      sol: [['左网孔：自电阻乘本圈电流，减公共电阻乘邻圈电流', v => $t`<span class="f">${v.R1 + v.R3}·I_{m1} − ${v.R3}·I_{m2} = ${v.U1}</span>`], ['右网孔：电源沿绕行方向是电位降，右边取负', v => $t`<span class="f">−${v.R3}·I_{m1} + ${v.R2 + v.R3}·I_{m2} = −${v.U2}</span>`], ['解方程，公共支路电流是两者之差', v => $t`<span class="f">I_{m1} = ${n(v.a)} A，I_{m2} = ${n(v.b)} A，I_3 = ${n(v.a - v.b)} A</span>`]],
      chk: '外圈 KVL：U_1 − R_1·I_{m1} − R_2·I_{m2} − U_2 = 0。', way: '网孔法：自阻为正、互阻为负，右边看电源是升还是降。', trap: '右边电源的符号写反。' },

    { id: 'two', lv: 2, kp: ['节点电压法'], t: '两个节点带电流源',
      vars: { U: [16, 18, 24], R1: [2, 2, 4], R2: [10, 6, 4], R3: [2, 4, 2], R4: [2, 4, 1], Is: [1, 1, 2] },
      calc: v => { const a = 1 / v.R1 + 1 / v.R2 + 1 / v.R3, b = -1 / v.R3, d = 1 / v.R3 + 1 / v.R4, p = v.U / v.R1, q = v.Is, det = a * d - b * b; const VA = (p * d - b * q) / det, VB = (a * q - b * p) / det; return { a: P(a), b: P(b), d: P(d), p: P(p), VA: P(VA), VB: P(VB), I3: P((VA - VB) / v.R3) }; },
      stem: v => $t`U = ${v.U} V、R_1 = ${v.R1} Ω、R_2 = ${v.R2} Ω、R_3 = ${v.R3} Ω、R_4 = ${v.R4} Ω，电流源 I_s = ${v.Is} A。用节点法求 V_A、V_B 和 R_3 中从 A 到 B 的电流。`,
      fig: (el, v) => DL.fig(i => two(el, v, [['R1', 'R2', 'R3'], ['R3', 'R4', 'J'], [], ['R3']], i)),
      ask: [{ l: 'V_A =', a: v => v.VA, u: 'V' }, { l: 'V_B =', a: v => v.VB, u: 'V' }, { l: 'I_{R3} =', a: v => v.I3, u: 'A', abs: 0.005 }],
      hint: ['电压源串电阻按电流源处理：注入 U/R_1。'],
      sol: [['节点 A：自电导、互电导、注入电流', v => $t`<span class="f">${n(v.a)}·V_A − ${n(-v.b)}·V_B = ${n(v.p)}</span>`], ['节点 B：电流源直接是注入电流', v => $t`<span class="f">−${n(-v.b)}·V_A + ${n(v.d)}·V_B = ${v.Is}</span>`], ['解二元方程组', v => $t`<span class="f">V_A = ${n(v.VA)} V，V_B = ${n(v.VB)} V</span>`], ['回代求支路电流', v => $t`<span class="f">I_{R3} = (V_A − V_B)/R_3 = ${n(v.I3)} A</span>`]],
      chk: '节点 B：I_{R3} + I_s = V_B/R_4。', way: '系数矩阵对称是自检手段。', trap: '互电导写成正号，或忘了把 U/R_1 写到右边。' },

    { id: 'meshj', lv: 2, kp: ['网孔电流法', '特殊支路的处理'], t: '网孔里有电流源',
      vars: { U: [18, 20, 10], R1: [2, 4, 3], R3: [4, 6, 2], R2: [5, 3, 4], J: [3, 1, 2] },
      calc: v => { const a = (v.U - v.R3 * v.J) / (v.R1 + v.R3), I3 = a + v.J; return { a: P(a), I3: P(I3), UJ: P(I3 * v.R3 + v.J * v.R2) }; },
      stem: v => $t`左网孔：U = ${v.U} V、R_1 = ${v.R1} Ω；公共电阻 R_3 = ${v.R3} Ω；右支路是 R_2 = ${v.R2} Ω 串一个向上送出 J = ${v.J} A 的电流源。求 I_{m1}、R_3 的电流和电流源两端电压。`,
      fig: (el, v) => DL.fig(i => fork(el, { u1: v.U, r1: v.R1, J: v.J, r2: v.R2, r3: v.R3, loops: [{ c: [7.5, 7], l: 'I_{m1}', dir: 1 }, { c: [16.5, 7], l: 'I_{m2}', dir: 1 }] }, [['U2'], ['U1', 'R1', 'R3'], ['R3'], ['R2', 'U2', 'R3']], i)),
      ask: [{ l: 'I_{m1} =', a: v => v.a, u: 'A', abs: 0.005 }, { l: 'I_3 =', a: v => v.I3, u: 'A' }, { l: '电流源电压 =', a: v => v.UJ, u: 'V' }],
      hint: ['右网孔电流已经被电流源决定了。'],
      sol: [['右网孔电流直接已知：方向与顺时针相反', v => $t`<span class="f">I_{m2} = −${v.J} A</span>`], ['只需列左网孔一个方程', v => $t`<span class="f">${v.R1 + v.R3}·I_{m1} − ${v.R3}·(−${v.J}) = ${v.U}，I_{m1} = ${n(v.a)} A</span>`], ['公共支路电流是两圈之差', v => $t`<span class="f">I_3 = I_{m1} − I_{m2} = ${n(v.I3)} A</span>`], ['电流源的电压沿右支路用 KVL 求', v => $t`<span class="f">U_J = R_3·I_3 + R_2·J = ${n(v.UJ)} V</span>这里才用得到 R_2。`]],
      chk: '节点 a：I_{m1} + J = I_3。', way: '电流源只在一个网孔里时，那个网孔电流就是已知数。', trap: '给电流源的电压随手记成 0。' },

    { id: 'super', lv: 2, kp: ['特殊支路的处理', '节点电压法'], t: '超节点',
      vars: { J: [5, 6, 4], R1: [2, 4, 3], U: [4, 6, 9], R2: [4, 2, 6] },
      calc: v => { const V2 = (v.J - v.U / v.R1) / (1 / v.R1 + 1 / v.R2), V1 = V2 + v.U; return { V1: P(V1), V2: P(V2), Iu: P(V2 / v.R2) }; },
      stem: v => $t`电流源 J = ${v.J} A 灌进节点 1；R_1 = ${v.R1} Ω 接节点 1 和地；理想电压源 U = ${v.U} V 接在节点 1（正极）和节点 2 之间；R_2 = ${v.R2} Ω 接节点 2 和地。求 V_1、V_2 和电压源里从 1 流向 2 的电流。`,
      fig: (el, v) => DL.fig(i => superF(el, v, [['U'], ['J', 'R1', 'R2'], [], ['R2']], i)),
      ask: [{ l: 'V_1 =', a: v => v.V1, u: 'V' }, { l: 'V_2 =', a: v => v.V2, u: 'V' }, { l: '电压源电流 =', a: v => v.Iu, u: 'A' }],
      hint: ['把节点 1、2 和电压源圈成一个大节点。'],
      sol: [['电压源给出约束', v => $t`<span class="f">V_1 − V_2 = ${v.U}</span>`], ['超节点的 KCL：流进的电流源等于两个电阻流出', v => $t`<span class="f">V_1/${v.R1} + V_2/${v.R2} = ${v.J}</span>`], ['代入求解', v => $t`<span class="f">V_2 = ${n(v.V2)} V，V_1 = ${n(v.V1)} V</span>`], ['回到节点 2 求电压源电流', v => $t`<span class="f">i = V_2/R_2 = ${n(v.Iu)} A</span>`]],
      chk: '节点 1：J = V_1/R_1 + i。', way: '无伴电压源：超节点一个 KCL 加一个电位差约束。', trap: '给超节点内部的电压源电流单独设值代进 KCL。' },

    { id: 'pick', lv: 2, kp: ['方法选择'], t: '先数方程再动手',
      vars: { b: [12, 9, 5], nn: [9, 4, 2] }, calc: v => ({ kn: v.nn - 1, ms: v.b - v.nn + 1, pick: v.nn - 1 < v.b - v.nn + 1 ? 0 : 1 }),
      stem: v => $t`一个平面电路有 ${v.b} 条支路、${v.nn} 个节点（没有无伴电源）。节点法和网孔法各要列几个方程？该选哪个？`,
      fig: (el, v) => DL.cfig(el, 150, (o, s) => { const x = o.ctx; [['支路法', v.b, U.C.mut, true], ['节点法', v.kn, U.C.blue, s >= 0], ['网孔法', v.ms, U.C.red, s >= 1]].forEach(([nm, k, c, show], i) => { const y = 28 + i * 46; U.text(x, nm, 8, y, U.C.ink, 'left', 13, 700); if (!show) { U.text(x, '?', 80, y, c, 'left', 16, 800); return; } x.fillStyle = c; x.fillRect(70, y - 11, (o.w - 130) * k / 12, 22); U.text(x, String(k), 78 + (o.w - 130) * k / 12, y, c, 'left', 15, 800); }); }),
      ask: [{ l: '节点法方程数 =', a: v => v.kn, u: '' }, { l: '网孔法方程数 =', a: v => v.ms, u: '' }, { q: '方程更少的方法是？', o: ['节点法', '网孔法'], a: v => v.pick, why: ['只有 n − 1 更小时才选节点法。', '只有 b − n + 1 更小时才选网孔法。'] }],
      hint: ['n − 1 和 b − n + 1。'],
      sol: [['节点法：去掉参考点', v => $t`<span class="f">n − 1 = ${v.kn}</span>`], ['网孔法：独立回路数', v => $t`<span class="f">b − n + 1 = ${v.ms}</span>`], ['比较后再考虑特殊支路', '有无伴电压源时节点法往往更省事（电位直接已知），有电流源时网孔法往往更省事（网孔电流直接已知）。']],
      way: '动手前花十秒数一数。', trap: '把节点数当成方程数，忘了参考点。' },

    { id: 'ctrl', lv: 3, kp: ['特殊支路的处理', '节点电压法'], t: '含受控源的节点方程',
      vars: { U: [12, 12, 10], R1: [2, 2, 5], R2: [4, 4, 5], b: [2, 1, 4] },
      calc: v => { const g = (1 + v.b) / v.R1, Va = v.U * g / (g + 1 / v.R2), i1 = (v.U - Va) / v.R1; return { Va: P(Va), i1: P(i1), Rin: P(v.U / i1) }; },
      stem: v => $t`U = ${v.U} V 经 R_1 = ${v.R1} Ω 接节点 a，电流记作 i_1；R_2 = ${v.R2} Ω 接 a 和地；另有一个受控电流源向节点 a 注入 ${v.b}·i_1。求 V_a、i_1 和电源看到的总电阻 U/i_1。`,
      fig: (el, v) => DL.fig(i => ctrl(el, v, [['R1'], ['R2', 'F'], [], ['U']], i)),
      ask: [{ l: 'V_a =', a: v => v.Va, u: 'V', tol: 0.01 }, { l: 'i_1 =', a: v => v.i1, u: 'A', tol: 0.01 }, { l: 'U / i_1 =', a: v => v.Rin, u: 'Ω', tol: 0.01 }],
      hint: ['先把控制量 i_1 用节点电位写出来。'],
      sol: [['控制量用节点电位表示', v => $t`<span class="f">i_1 = (${v.U} − V_a)/${v.R1}</span>`], ['节点 a 的 KCL：注入 = 流出', v => $t`<span class="f">(1 + ${v.b})·i_1 = V_a/${v.R2}</span>`], ['解出节点电位和电流', v => $t`<span class="f">V_a = ${n(v.Va)} V，i_1 = ${n(v.i1)} A</span>`], ['电源看到的电阻', v => $t`<span class="f">U/i_1 = ${n(v.Rin)} Ω = R_1 + (1 + β)·R_2</span>受控源让 R_2 看起来大了 (1 + β) 倍。`]],
      chk: '检验 U − R_1·i_1 = V_a。', way: '受控源当普通源写进方程，再补一个"控制量 = 节点电位的式子"。', trap: '求等效电阻时把受控源当独立源一起置零。' },

    { id: 'bridge', lv: 3, kp: ['节点电压法', '方法选择'], t: '电桥中间支路的电流',
      vars: { R1: [2, 2, 3], R2: [4, 4, 6], R3: [4, 3, 6], R4: [2, 6, 3], R5: [8, 5, 6] },
      calc: v => { const a = 1 / v.R1 + 1 / v.R3 + 1 / v.R5, d = 1 / v.R2 + 1 / v.R4 + 1 / v.R5, b = -1 / v.R5, p = 12 / v.R1, q = 12 / v.R2, det = a * d - b * b, Vc = (p * d - b * q) / det, Vd = (a * q - b * p) / det; return { Vc: P(Vc), Vd: P(Vd), I5: P((Vc - Vd) / v.R5) }; },
      stem: v => $t`电桥接 12 V：R_1 = ${v.R1}、R_2 = ${v.R2}、R_3 = ${v.R3}、R_4 = ${v.R4}、R_5 = ${v.R5}（单位 Ω）。求 c、d 两点电位和 R_5 中从 c 到 d 的电流。`,
      fig: (el, v) => DL.fig(i => bridge(el, v, [['U'], ['R1', 'R3', 'R5'], ['R2', 'R4', 'R5'], ['R5']], i)),
      ask: [{ l: 'V_c =', a: v => v.Vc, u: 'V' }, { l: 'V_d =', a: v => v.Vd, u: 'V' }, { l: 'I_5 =', a: v => v.I5, u: 'A', abs: 0.005 }],
      hint: ['电源一端接地后，上面那条线的电位就是 12 V，不用列方程。'],
      sol: [['选下线为参考点，上线电位已知', '只剩 c、d 两个未知电位。用节点法 2 个方程，网孔法要 3 个。'], ['节点 c', v => $t`<span class="f">(1/${v.R1} + 1/${v.R3} + 1/${v.R5})·V_c − V_d/${v.R5} = 12/${v.R1}</span>`], ['节点 d', v => $t`<span class="f">−V_c/${v.R5} + (1/${v.R2} + 1/${v.R4} + 1/${v.R5})·V_d = 12/${v.R2}</span>`], ['解出并求 I_5', v => $t`<span class="f">V_c = ${n(v.Vc)} V，V_d = ${n(v.Vd)} V，I_5 = ${n(v.I5)} A</span>`]],
      chk: '若 R_1·R_4 = R_2·R_3，电桥平衡，I_5 应为 0。', way: '能把一个节点电位直接定下来，就少一个方程。', trap: '把已知电位的节点也当未知数再列方程。' },

    { id: 'charge', lv: 3, kp: ['节点电压法'], t: '并联的新旧电池：谁在给谁充电',
      vars: { E1: [1.6, 12.8, 4.1], r1: [0.2, 0.02, 0.05], R: [20, 2, 4], E2: [1.2, 12.2, 3.7], r2: [1, 0.1, 0.2] },
      calc: v => { const Va = (v.E1 / v.r1 + v.E2 / v.r2) / (1 / v.r1 + 1 / v.r2 + 1 / v.R); return { Eth: P(v.E1 * v.R / (v.R + v.r1)), Va: P(Va), Ic: P((Va - v.E2) / v.r2) }; },
      stem: v => $t`电池 1：E_1 = ${v.E1} V、r_1 = ${v.r1} Ω；电池 2：E_2 = ${v.E2} V、r_2 = ${v.r2} Ω；并联后带 R = ${v.R} Ω。求电池 2 不出力也不被充电的临界电动势，以及现在实际灌进电池 2 的电流。`,
      fig: (el, v) => DL.fig(i => cells(el, v, [['E1', 'r1', 'L'], ['r1', 'E1', 'r2', 'E2', 'L'], ['r2', 'E2']], i)),
      ask: [{ l: '临界电动势 =', a: v => v.Eth, u: 'V', tol: 0.002 }, { l: '灌进电池 2 的电流 =', a: v => v.Ic, u: 'A', tol: 0.01 }],
      hint: ['临界时电池 2 支路电流为零，可以当它不存在。'],
      sol: [['临界：支路 2 没有电流，节点电位等于 E_2', v => $t`<span class="f">E_{临界} = E_1·R/(R + r_1) = ${n(v.Eth)} V</span>`], ['实际节点电位用单节点公式', v => $t`<span class="f">V_A = (E_1/r_1 + E_2/r_2) / (1/r_1 + 1/r_2 + 1/R) = ${n(v.Va)} V</span>`], ['V_A 高于 E_2，电流倒灌', v => $t`<span class="f">I = (V_A − E_2)/r_2 = ${n(v.Ic)} A</span>`]],
      chk: 'E_2 低于临界值时 V_A 一定高于 E_2。', way: '并联电源先算节点电位，再逐个看谁高谁低。', trap: '按"并联分担电流"想当然，认为两个电池都在放电。' }
  ]);
})();
