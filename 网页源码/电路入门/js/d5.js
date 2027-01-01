/* 第 5 章习题：叠加定理、戴维南与诺顿、最大功率、受控源、理想运放 */
(function () {
  const { n, R, V, I, par } = DL, P = x => +x.toFixed(6);
  const lit = (S, list) => { S.light(list || []); return S; };
  const O = (at, l, more) => Object.assign({ id: 'P', k: 'O', at, l, side: -1 }, more || {});

  /* 电压源 + R1 + 节点 a + R2 + 电流源。zero: 'J' 只留电压源，'U' 只留电流源 */
  const vj = (el, v, zero, light) => {
    const wires = [[[3, 2], [5, 2]], [[10, 2], [20, 2]], [[3, 12], [20, 12]]], parts = [R('R1', [5, 2, 10, 2], 'R_1', v.R1), R('R2', [13, 2, 13, 12], 'R_2', v.R2)];
    if (zero === 'U') wires.push([[3, 2], [3, 12]]); else parts.push(V('U', [3, 2, 3, 12], 'U', v.U));
    if (zero !== 'J') parts.push(I('J', [20, 12, 20, 2], 'J', v.J, { side: -1 }));
    return lit(DL.sch(el, { w: 25, h: 14, min: 10, color: false, gnd: [[3, 12]], wires, parts, notes: [{ at: [13, 1], t: 'a', an: 'middle', cls: 'b' }] }), light);
  };
  /* T 形二端网络。mode: 'orig'（接负载）| 'oc' | 'zero' | 'th' */
  const tee = (el, v, mode, light) => {
    const load = mode === 'oc' || mode === 'zero' ? O([22, 2, 22, 12], mode === 'oc' ? 'U_{oc}' : 'R_{eq}') : R('RL', [22, 2, 22, 12], 'R_L', v.RL, { side: -1 });
    const base = { w: 27, h: 14, min: 10, color: false, gnd: [[3, 12]] };
    if (mode === 'th') return lit(DL.sch(el, Object.assign(base, { wires: [[[3, 2], [5, 2]], [[19, 2], [22, 2]], [[3, 12], [22, 12]]], parts: [V('E', [3, 2, 3, 12], 'U_{oc}', P(v.Uoc)), R('Re', [5, 2, 19, 2], 'R_{eq}', P(v.Req)), load] })), light);
    const parts = [R('R1', [5, 2, 10, 2], 'R_1', v.R1), R('R2', [12, 2, 12, 12], 'R_2', v.R2), R('R3', [14, 2, 19, 2], 'R_3', v.R3), load];
    const wires = [[[3, 2], [5, 2]], [[10, 2], [14, 2]], [[19, 2], [22, 2]], [[3, 12], [22, 12]]];
    if (mode === 'zero') wires.push([[3, 2], [3, 12]]); else parts.push(V('U', [3, 2, 3, 12], 'U', v.U));
    return lit(DL.sch(el, Object.assign(base, { wires, parts })), light);
  };
  /* 分压型二端网络 */
  const div = (el, v, mode, light, ask) => {                /* ask：题干状态，R_L 还不能写出来 */
    const wires = [[[3, 2], [5, 2]], [[10, 2], [19, 2]], [[3, 12], [19, 12]]], parts = [R('R1', [5, 2, 10, 2], 'R_1', v.R1), R('R2', [12, 2, 12, 12], 'R_2', v.R2),
      mode === 'load' ? R('RL', [19, 2, 19, 12], 'R_L', P(v.RL), ask ? { side: -1, txt: '?' } : { side: -1 }) : O([19, 2, 19, 12], mode === 'zero' ? 'R_{eq}' : 'U_{oc}')];
    if (mode === 'zero') wires.push([[3, 2], [3, 12]]); else parts.push(V('U', [3, 2, 3, 12], 'U', v.U));
    return lit(DL.sch(el, { w: 24, h: 14, min: 10, color: false, gnd: [[3, 12]], wires, parts }), light);
  };
  /* 电流源并 R1、串 R2 的端口。mode: 'oc' | 'sc' | 'zero' */
  const nor = (el, v, mode, light) => {
    const wires = [[[3, 2], [10, 2]], [[15, 2], [19, 2]], [[3, 12], [19, 12]]], parts = [R('R1', [10, 2, 10, 12], 'R_1', v.R1), R('R2', [10, 2, 15, 2], 'R_2', v.R2)];
    if (mode === 'sc') wires.push([[19, 2], [19, 12]]); else parts.push(O([19, 2, 19, 12], mode === 'zero' ? 'R_{eq}' : 'U_{oc}'));
    if (mode !== 'zero') parts.push(I('J', [3, 12, 3, 2], 'J', v.J));
    return lit(DL.sch(el, { w: 24, h: 14, min: 10, color: false, gnd: [[3, 12]], wires, parts, notes: mode === 'sc' ? [{ at: [20, 7], t: 'I_{sc}', cls: 'b' }] : [] }), light);
  };
  /* 两电源一节点 */
  const fork = (el, v, zero, light) => {
    const wires = [[[3, 2], [21, 2]], [[3, 12], [21, 12]]], parts = [R('R1', [3, 2, 3, 7], 'R_1', v.R1), R('R3', [12, 2, 12, 12], 'R_3', v.R3, { i: 'I_3' }), R('R2', [21, 2, 21, 7], 'R_2', v.R2, { side: -1 })];
    if (zero === 1) wires.push([[3, 7], [3, 12]]); else parts.push(V('U1', [3, 7, 3, 12], 'U_1', v.U1));
    if (zero === 2) wires.push([[21, 7], [21, 12]]); else parts.push(V('U2', [21, 7, 21, 12], 'U_2', v.U2, { side: -1 }));
    return lit(DL.sch(el, { w: 25, h: 14, min: 10, color: false, gnd: [[3, 12]], wires, parts }), light);
  };
  /* 电桥。mode: 'full' | 'oc' | 'th' */
  const bridge = (el, v, mode, light) => {
    if (mode === 'th') return lit(DL.sch(el, { w: 22, h: 12, min: 10, color: false, gnd: [[3, 10]], wires: [[[3, 2], [5, 2]], [[12, 2], [17, 2]], [[3, 10], [17, 10]]], parts: [V('E', [3, 2, 3, 10], 'U_{oc}', P(v.Uoc)), R('Re', [5, 2, 12, 2], 'R_{eq}', P(v.Req)), R('R5', [17, 2, 17, 10], 'R_5', v.R5, { side: -1 })] }), light);
    const parts = [R('R1', [9, 1, 9, 6], 'R_1', v.R1), R('R2', [21, 1, 21, 6], 'R_2', v.R2, { side: -1 }), mode === 'oc' ? O([9, 6, 21, 6], 'U_{oc}') : R('R5', [9, 6, 21, 6], 'R_5', v.R5, { i: 'I_5' }), R('R3', [9, 6, 9, 13], 'R_3', v.R3), R('R4', [21, 6, 21, 13], 'R_4', v.R4, { side: -1 }), V('U', [3, 1, 3, 13], 'U', v.U)];
    return lit(DL.sch(el, { w: 25, h: 15, min: 10, color: false, gnd: [[3, 13]], wires: [[[3, 1], [21, 1]], [[3, 13], [21, 13]]], notes: [{ at: [8.3, 6], t: 'c', an: 'middle', cls: 'b' }, { at: [21.8, 6], t: 'd', an: 'middle', cls: 'b' }], parts }), light);
  };
  /* 实测黑盒子：一个电源加内阻接负载 */
  const box = (el, v, rl, light) => lit(DL.sch(el, { w: 23, h: 14, min: 10, color: false, gnd: [[3, 12]], wires: [[[3, 2], [5, 2]], [[11, 2], [19, 2]], [[3, 12], [19, 12]]], marks: [{ box: [0.6, 0.4, 12, 12.6], l: '黑盒子' }],
    parts: [{ id: 'E', k: 'V', at: [3, 2, 3, 12], l: 'U_{oc}', txt: '?', v: P(v.Uoc) }, { id: 'Ri', k: 'R', at: [5, 2, 11, 2], l: 'R_i', txt: '?', v: P(v.Ri) }, R('RL', [19, 2, 19, 12], 'R_L', rl, { side: -1 })] }), light);
  /* 外加电源看端口电阻：R0 串 (R ∥ 受控电流源) */
  const port = (el, v, light) => {
    const S = DL.sch(el, { w: 25, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [4, 2]], [[9, 2], [20, 2]], [[3, 11], [20, 11]]],
      parts: [V('Ut', [3, 2, 3, 11], 'U_t', 10), R('R0', [4, 2, 9, 2], 'R_0', v.R0), R('R', [12, 2, 12, 11], 'R', v.R, { i: 'i_R' }), { id: 'F', k: 'G', at: [20, 11, 20, 2], l: n(v.b) + '·i_R', txt: '', v: 0, side: -1 }] }, false);
    const i = Math.abs(v.Req) > 1e-9 ? 10 / v.Req : 0, ir = i / (1 - v.b);
    S.show({ V: {}, I: { Ut: -i, R0: i, R: ir, F: v.b * ir } }); return lit(S, light);
  };
  /* 电压源、R1、R2 和流控电流源组成的含源端口。mode: 'oc' | 'sc' */
  const ctl = (el, v, mode, light) => {
    const wires = [[[3, 2], [4, 2]], [[9, 2], [21, 2]], [[3, 11], [21, 11]]];
    const parts = [V('U', [3, 2, 3, 11], 'U', v.U), R('R1', [4, 2, 9, 2], 'R_1', v.R1, { i: 'i_1' }), R('R2', [11, 2, 11, 11], 'R_2', v.R2), { id: 'F', k: 'G', at: [16, 11, 16, 2], l: n(v.b) + '·i_1', txt: '', v: 0, side: -1 }];
    if (mode === 'sc') wires.push([[21, 2], [21, 11]]); else parts.push(O([21, 2, 21, 11], 'U_{oc}'));
    const S = DL.sch(el, { w: 25, h: 13, min: 10, color: false, gnd: [[3, 11]], wires, parts, notes: mode === 'sc' ? [{ at: [22, 6], t: 'I_{sc}', cls: 'b' }] : [] }, false);
    const vn = mode === 'sc' ? 0 : v.Uoc, i1 = (v.U - vn) / v.R1;
    S.show({ V: {}, I: { U: -i1, R1: i1, R2: vn / v.R2, F: v.b * i1 } }); return lit(S, light);
  };
  /* 反相放大器 */
  const inv = (el, v, light) => lit(DL.sch(el, { w: 26, h: 16, min: 10, color: false, dots: false, gnd: [[3, 14]], wires: [[[3, 14], [23, 14]], [[19, 8], [23, 8]], [[3, 7], [5, 7]], [[11, 7], [14, 7]], [[14, 9], [13, 9], [13, 14]], [[12, 7], [12, 2], [13, 2]], [[20, 2], [21, 2], [21, 8]]],
    parts: [{ id: 'A', k: 'OP', at: [14, 8] }, V('E1', [3, 7, 3, 14], 'u_i', v.u), R('R1', [5, 7, 11, 7], 'R_1', v.R1 * 1000), R('Rf', [13, 2, 20, 2], 'R_f', v.Rf * 1000), O([23, 8, 23, 14], 'u_o')] }), light);

  Drill.add('ch5', [
    { id: 'sup', lv: 1, kp: ['叠加定理'], t: '电压源和电流源一起作用',
      vars: { U: [12, 24, 18], R1: [6, 4, 3], R2: [3, 12, 6], J: [3, 2, 4] },
      calc: v => ({ a: P(v.U * v.R2 / (v.R1 + v.R2)), b: P(v.J * par(v.R1, v.R2)), Va: P(v.U * v.R2 / (v.R1 + v.R2) + v.J * par(v.R1, v.R2)) }),
      stem: v => $t`U = ${v.U} V、R_1 = ${v.R1} Ω、R_2 = ${v.R2} Ω，电流源 J = ${v.J} A 向上灌入节点 a。用叠加定理求 V_a：先分别求两个电源单独作用时的结果。`,
      fig: (el, v) => DL.fig(i => vj(el, v, i === 0 ? 'J' : i === 1 ? 'U' : null, [['R1', 'R2'], ['R1', 'R2'], ['R2']][i])),
      ask: [{ l: '只有电压源时 V_a =', a: v => v.a, u: 'V' }, { l: '只有电流源时 V_a =', a: v => v.b, u: 'V' }, { l: 'V_a =', a: v => v.Va, u: 'V' }],
      hint: ['电流源置零是开路；电压源置零是短路。'],
      sol: [['只留电压源：电流源开路，电路是一个分压器', v => $t`<span class="f">V_a' = U·R_2/(R_1 + R_2) = ${n(v.a)} V</span>`], ['只留电流源：电压源短路，R_1 与 R_2 并联', v => $t`<span class="f">V_a'' = J·(R_1∥R_2) = ${n(v.b)} V</span>`], ['两次结果代数相加', v => $t`<span class="f">V_a = V_a' + V_a'' = ${n(v.Va)} V</span>`]],
      chk: '用节点法核对：(1/R_1 + 1/R_2)·V_a = U/R_1 + J。', way: '一次只留一个独立源，画出对应的简单电路再算。', trap: '把不用的电流源也换成导线。' },

    { id: 'thev', lv: 1, kp: ['戴维南定理'], t: '用戴维南定理求负载电流',
      vars: { U: [24, 12, 36], R1: [6, 3, 12], R2: [12, 6, 6], R3: [2, 4, 8], RL: [10, 6, 12] },
      calc: v => { const Uoc = v.U * v.R2 / (v.R1 + v.R2), Req = v.R3 + par(v.R1, v.R2); return { Uoc: P(Uoc), Req: P(Req), I: P(Uoc / (Req + v.RL)) }; },
      stem: v => $t`U = ${v.U} V、R_1 = ${v.R1} Ω、R_2 = ${v.R2} Ω、R_3 = ${v.R3} Ω，负载 R_L = ${v.RL} Ω。求 R_L 左边网络的戴维南等效，再求负载电流。`,
      fig: (el, v) => DL.fig(i => tee(el, v, ['oc', 'zero', 'th'][i] || 'orig', [['R2'], ['R1', 'R2', 'R3'], ['RL']][i])),
      ask: [{ l: 'U_{oc} =', a: v => v.Uoc, u: 'V' }, { l: 'R_{eq} =', a: v => v.Req, u: 'Ω' }, { l: 'I_L =', a: v => v.I, u: 'A', abs: 0.005 }],
      hint: ['开路时 R_3 里没有电流。'],
      sol: [['拿掉负载求开路电压：R_3 无电流，U_{oc} 就是 R_2 的分压', v => $t`<span class="f">U_{oc} = U·R_2/(R_1 + R_2) = ${n(v.Uoc)} V</span>`], ['电压源换成导线，从端口看进去', v => $t`<span class="f">R_{eq} = R_3 + R_1∥R_2 = ${n(v.Req)} Ω</span>`], ['画出等效电路，一个回路解决', v => $t`<span class="f">I_L = U_{oc}/(R_{eq} + R_L) = ${n(v.I)} A</span>`]],
      chk: '用串并联直接解原电路，负载电流相同。', way: '开路电压、置零求电阻、接回负载。', trap: '把 R_3 当成在开路电压里分掉一部分电压。' },

    { id: 'mpt', lv: 1, kp: ['最大功率传输'], t: '负载取多大功率最大',
      vars: { U: [12, 18, 24], R1: [4, 6, 8], R2: [12, 3, 8] },
      calc: v => { const Uoc = v.U * v.R2 / (v.R1 + v.R2), Req = par(v.R1, v.R2); return { Uoc: P(Uoc), Req: P(Req), RL: P(Req), Pm: P(Uoc * Uoc / (4 * Req)) }; },
      stem: v => $t`U = ${v.U} V，R_1 = ${v.R1} Ω、R_2 = ${v.R2} Ω 组成分压器。在 R_2 两端接一个可调负载，R_L 取多大时负载功率最大？最大功率是多少？`,
      fig: (el, v) => DL.fig(i => div(el, v, i === 0 ? 'oc' : i === 1 ? 'zero' : 'load', [['R2'], ['R1', 'R2'], ['RL']][i], i < 0)),
      ask: [{ l: 'R_L =', a: v => v.RL, u: 'Ω' }, { l: 'P_{max} =', a: v => v.Pm, u: 'W' }],
      hint: ['先把分压器化成戴维南等效。'],
      sol: [['开路电压', v => $t`<span class="f">U_{oc} = ${n(v.Uoc)} V</span>`], ['等效电阻：电压源短路后两个电阻并联', v => $t`<span class="f">R_{eq} = R_1∥R_2 = ${n(v.Req)} Ω</span>`], ['匹配：R_L = R_{eq}', v => $t`<span class="f">P_{max} = U_{oc}²/(4R_{eq}) = ${n(v.Pm)} W</span>`]],
      chk: '把 R_L 改大一点或小一点，功率都变小。', way: '最大功率问题先做戴维南等效。', trap: '直接用电源电压 U 和 R_1 套公式。' },

    { id: 'opinv', lv: 1, kp: ['理想运放'], t: '反相放大器',
      vars: { u: [0.5, 1.2, -0.8], R1: [10, 4, 5], Rf: [47, 20, 25] },
      calc: v => ({ uo: P(-v.Rf / v.R1 * v.u), i1: P(v.u / v.R1) }),
      stem: v => $t`理想运放接成反相放大器，R_1 = ${v.R1} kΩ、R_f = ${v.Rf} kΩ，输入 u_i = ${n(v.u)} V。求输出 u_o 和流过 R_1 的电流（从输入端流向运放方向为正）。`,
      fig: (el, v) => DL.fig(i => inv(el, v, [['R1'], ['R1', 'Rf'], ['Rf']][i])),
      ask: [{ l: 'u_o =', a: v => v.uo, u: 'V' }, { l: 'R_1 的电流 =', a: v => v.i1, u: 'mA' }],
      hint: ['同相端接地，虚短使反相端也是 0 V。'],
      sol: [['虚短：反相端电位为 0，R_1 两端电压就是 u_i', v => $t`<span class="f">i_1 = u_i/R_1 = ${n(v.i1)} mA</span>`], ['虚断：运放输入端不取电流，i_1 全部流过 R_f', '<span class="f">i_f = i_1</span>'], ['从反相端的 0 V 往输出端走，电位下降 i_f·R_f', v => $t`<span class="f">u_o = 0 − i_1·R_f = ${n(v.uo)} V</span>`]],
      chk: '放大倍数只等于 −R_f/R_1。', way: '先写虚短、虚断，再在反相端列 KCL。', trap: '漏掉负号。' },

    { id: 'norton', lv: 2, kp: ['诺顿定理'], t: '求诺顿等效电路',
      vars: { J: [3, 2, 5], R1: [6, 10, 4], R2: [3, 15, 6] },
      calc: v => ({ Isc: P(v.J * v.R1 / (v.R1 + v.R2)), Req: v.R1 + v.R2, Uoc: v.J * v.R1 }),
      stem: v => $t`电流源 J = ${v.J} A 与 R_1 = ${v.R1} Ω 并联，再串 R_2 = ${v.R2} Ω 引出到端口。求端口的短路电流、等效电阻和开路电压。`,
      fig: (el, v) => DL.fig(i => nor(el, v, ['sc', 'zero', 'oc'][i] || 'oc', [['R1', 'R2'], ['R1', 'R2'], ['R1']][i])),
      ask: [{ l: 'I_{sc} =', a: v => v.Isc, u: 'A' }, { l: 'R_{eq} =', a: v => v.Req, u: 'Ω' }, { l: 'U_{oc} =', a: v => v.Uoc, u: 'V' }],
      hint: ['短路时 J 在 R_1 和 R_2 之间按分流分配。'],
      sol: [['端口短路：R_1 与 R_2 并联分流', v => $t`<span class="f">I_{sc} = J·R_1/(R_1 + R_2) = ${n(v.Isc)} A</span>`], ['电流源开路，从端口看是两个电阻串联', v => $t`<span class="f">R_{eq} = R_1 + R_2 = ${n(v.Req)} Ω</span>`], ['开路电压：R_2 无电流，J 全部流过 R_1', v => $t`<span class="f">U_{oc} = J·R_1 = ${n(v.Uoc)} V</span>`]],
      chk: 'U_{oc} = I_{sc}·R_{eq}。', way: 'U_{oc}、I_{sc}、R_{eq} 三个量求两个，第三个用来核对。', trap: '短路时以为 J 全部流进短路线。' },

    { id: 'sup2', lv: 2, kp: ['叠加定理'], t: '两个电压源对中间支路的贡献',
      vars: { U1: [12, 18, 24], R1: [2, 3, 4], U2: [6, 9, 12], R2: [4, 6, 4], R3: [4, 6, 2] },
      calc: v => { const G = 1 / v.R1 + 1 / v.R2 + 1 / v.R3; return { a: P(v.U1 / v.R1 / G / v.R3), b: P(v.U2 / v.R2 / G / v.R3), I: P((v.U1 / v.R1 + v.U2 / v.R2) / G / v.R3) }; },
      stem: v => $t`U_1 = ${v.U1} V、R_1 = ${v.R1} Ω，U_2 = ${v.U2} V、R_2 = ${v.R2} Ω，中间 R_3 = ${v.R3} Ω。用叠加定理求 I_3（向下为正）的两个分量和总值。`,
      fig: (el, v) => DL.fig(i => fork(el, v, i === 0 ? 2 : i === 1 ? 1 : 0, [['R2', 'R3'], ['R1', 'R3'], ['R3']][i])),
      ask: [{ l: 'U_1 单独作用的 I_3 =', a: v => v.a, u: 'A' }, { l: 'U_2 单独作用的 I_3 =', a: v => v.b, u: 'A' }, { l: 'I_3 =', a: v => v.I, u: 'A' }],
      hint: ['某个电源置零后，它串着的电阻仍然留在电路里。'],
      sol: [['U_2 换成导线：R_2 与 R_3 并联，再和 R_1 分压', v => $t`<span class="f">I_3' = ${n(v.a)} A</span>`], ['U_1 换成导线：R_1 与 R_3 并联，再和 R_2 分压', v => $t`<span class="f">I_3'' = ${n(v.b)} A</span>`], ['两个分量方向相同，相加', v => $t`<span class="f">I_3 = I_3' + I_3'' = ${n(v.I)} A</span>`]],
      chk: '与节点法结果一致。', way: '每个分量电路都是简单的串并联。', trap: '把置零电源的整条支路（连电阻）一起删掉。' },

    { id: 'bridge', lv: 2, kp: ['戴维南定理'], t: '电桥中检流计的电流',
      vars: { U: [12, 24, 10], R1: [3, 2, 1], R3: [6, 6, 4], R2: [6, 4, 4], R4: [3, 4, 1], R5: [1, 1.5, 1.4] },
      calc: v => { const Uoc = v.U * (v.R3 / (v.R1 + v.R3) - v.R4 / (v.R2 + v.R4)), Req = par(v.R1, v.R3) + par(v.R2, v.R4); return { Uoc: P(Uoc), Req: P(Req), I5: P(Uoc / (Req + v.R5)) }; },
      stem: v => $t`电桥接 U = ${v.U} V：R_1 = ${v.R1} Ω、R_3 = ${v.R3} Ω 串成左臂，R_2 = ${v.R2} Ω、R_4 = ${v.R4} Ω 串成右臂，R_5 = ${n(v.R5)} Ω 跨接在两臂中点 c、d 之间。求 R_5 的电流（从 c 到 d）。`,
      fig: (el, v) => DL.fig(i => bridge(el, v, ['oc', 'oc', 'th'][i] || 'full', [['R1', 'R3', 'R2', 'R4'], ['R1', 'R3', 'R2', 'R4'], ['R5']][i])),
      ask: [{ l: 'U_{oc} =', a: v => v.Uoc, u: 'V' }, { l: 'R_{eq} =', a: v => v.Req, u: 'Ω' }, { l: 'I_5 =', a: v => v.I5, u: 'A' }],
      hint: ['把 R_5 当负载，拿掉它求端口 c、d 的等效。'],
      sol: [['拿掉 R_5：两臂各自分压，端口电压是两点电位差', v => $t`<span class="f">U_{oc} = V_c − V_d = ${n(v.Uoc)} V</span>`], ['电压源短路后，上下端连成一点', v => $t`<span class="f">R_{eq} = R_1∥R_3 + R_2∥R_4 = ${n(v.Req)} Ω</span>`], ['接回 R_5', v => $t`<span class="f">I_5 = U_{oc}/(R_{eq} + R_5) = ${n(v.I5)} A</span>`]],
      chk: 'R_1·R_4 = R_2·R_3 时 U_{oc} = 0，电桥平衡。', way: '只关心一条支路时，把它当负载做戴维南。', trap: '求 R_{eq} 时把四个电阻看成串联。' },

    { id: 'meas', lv: 2, kp: ['戴维南定理'], t: '两次带载测量认出黑盒子',
      vars: { Ra: [10, 20, 90], Ua: [10, 7.5, 21.6], Rb: [4, 5, 30], Ub: [8, 5, 18], Rc: [22, 32, 14] },
      calc: v => { const ia = v.Ua / v.Ra, ib = v.Ub / v.Rb, Ri = (v.Ua - v.Ub) / (ib - ia), Uoc = v.Ua + Ri * ia; return { ia: P(ia), ib: P(ib), Ri: P(Ri), Uoc: P(Uoc), Uc: P(Uoc * v.Rc / (v.Rc + Ri)) }; },
      stem: v => $t`一个直流电源内部未知。接 ${v.Ra} Ω 时端口电压 ${n(v.Ua)} V；换接 ${v.Rb} Ω 时端口电压 ${n(v.Ub)} V。求它的开路电压、内阻，并预测接 ${v.Rc} Ω 时的端口电压。`,
      fig: (el, v) => DL.fig(i => box(el, v, [v.Ra, v.Rb, v.Rc][i] || v.Ra, [['RL'], ['RL'], ['E', 'Ri', 'RL']][i])),
      ask: [{ l: 'U_{oc} =', a: v => v.Uoc, u: 'V' }, { l: 'R_i =', a: v => v.Ri, u: 'Ω' }, { l: '接第三个电阻时 U =', a: v => v.Uc, u: 'V' }],
      hint: ['两次测量给出直线 u = U_{oc} − R_i·i 上的两个点。'],
      sol: [['先把两次的电流算出来', v => $t`<span class="f">i_a = ${n(v.ia)} A，i_b = ${n(v.ib)} A</span>`], ['直线的斜率就是内阻', v => $t`<span class="f">R_i = (${n(v.Ua)} − ${n(v.Ub)})/(${n(v.ib)} − ${n(v.ia)}) = ${n(v.Ri)} Ω，U_{oc} = U_a + R_i·i_a = ${n(v.Uoc)} V</span>`], ['用等效电路预测第三种负载', v => $t`<span class="f">U = U_{oc}·R_c/(R_c + R_i) = ${n(v.Uc)} V</span>`]],
      chk: '把 R_b 代回去应得到 U_b。', way: '实验室测电源内阻就用两点法，不需要真的短路。', trap: '用两次的电阻差去除电压差。' },

    { id: 'ctrl', lv: 2, kp: ['受控源'], t: '含受控源的端口电阻',
      vars: { R0: [2, 4, 5], R: [8, 6, 10], b: [0.5, 2, -1] },
      calc: v => ({ Req: P(v.R0 + v.R / (1 - v.b)) }),
      stem: v => $t`端口串入 R_0 = ${v.R0} Ω 后，是电阻 R = ${v.R} Ω 与一个受控电流源并联，受控源向上送出 β·i_R，其中 β = ${n(v.b)}。用外加电源法求端口电阻。`,
      fig: (el, v) => DL.fig(i => port(el, v, [['R', 'F'], ['R0', 'R'], ['Ut']][i])),
      ask: [{ l: '端口电阻 =', a: v => v.Req, u: 'Ω' }],
      hint: ['在节点上写 KCL，把 i_R 用端口电流 i 表示。'],
      sol: [['节点 KCL：端口电流加受控电流等于电阻电流', v => $t`<span class="f">i + β·i_R = i_R，所以 i_R = i/(1 − β)</span>`], ['沿端口回路写 KVL', v => $t`<span class="f">u = R_0·i + R·i_R = (R_0 + R/(1 − β))·i</span>`], ['电压比电流', v => $t`<span class="f">R_{eq} = u/i = ${n(v.Req)} Ω</span>`]],
      chk: 'β = 0 时应退化为 R_0 + R。', way: '外加 u，求 i；控制量最后要用 i 或 u 表示掉。', trap: '把受控源当独立源开路掉。' },

    { id: 'thevc', lv: 3, kp: ['受控源', '戴维南定理', '诺顿定理'], t: '含受控源的戴维南等效',
      vars: { U: [12, 10, 24], R1: [6, 5, 8], R2: [3, 10, 4], b: [2, 1, 3] },
      calc: v => { const Uoc = (1 + v.b) * v.U / v.R1 / ((1 + v.b) / v.R1 + 1 / v.R2), Isc = (1 + v.b) * v.U / v.R1; return { Uoc: P(Uoc), Isc: P(Isc), Req: P(Uoc / Isc) }; },
      stem: v => $t`U = ${v.U} V 经 R_1 = ${v.R1} Ω 接到端口上端，端口上下端之间并有 R_2 = ${v.R2} Ω 和受控电流源 ${v.b}·i_1（向上），i_1 是 R_1 的电流。求 U_{oc}、I_{sc} 和 R_{eq}。`,
      fig: (el, v) => DL.fig(i => ctl(el, v, i === 1 ? 'sc' : 'oc', [['R1', 'R2', 'F'], ['R1', 'F'], []][i])),
      ask: [{ l: 'U_{oc} =', a: v => v.Uoc, u: 'V' }, { l: 'I_{sc} =', a: v => v.Isc, u: 'A' }, { l: 'R_{eq} =', a: v => v.Req, u: 'Ω' }],
      hint: ['短路时 R_2 两端电压为 0，没有电流。'],
      sol: [['开路：节点 KCL，控制量写成 i_1 = (U − U_{oc})/R_1', v => $t`<span class="f">(1 + ${v.b})·(${v.U} − U_{oc})/${v.R1} = U_{oc}/${v.R2}，U_{oc} = ${n(v.Uoc)} V</span>`], ['短路：i_1 = U/R_1，两股电流一起进短路线', v => $t`<span class="f">I_{sc} = (1 + ${v.b})·${v.U}/${v.R1} = ${n(v.Isc)} A</span>`], ['相除得等效电阻', v => $t`<span class="f">R_{eq} = U_{oc}/I_{sc} = ${n(v.Req)} Ω</span>它比 R_1∥R_2 小，是受控源的作用。`]],
      chk: '独立源置零后外加电源法应得到同一个 R_{eq}。', way: '含受控源用开路短路法；两个状态下控制量不同，要分别写。', trap: '两种状态沿用同一个 i_1。' },

    { id: 'eff', lv: 3, kp: ['最大功率传输'], t: '既要功率又要效率',
      vars: { U: [12, 24, 48], Ri: [0.5, 2, 1], eta: [80, 90, 95] },
      calc: v => { const RL = v.eta / (100 - v.eta) * v.Ri, i = v.U / (v.Ri + RL); return { RL: P(RL), PL: P(i * i * RL), Pm: P(v.U * v.U / (4 * v.Ri)) }; },
      stem: v => $t`电源 U_{oc} = ${v.U} V、内阻 R_i = ${n(v.Ri)} Ω。要求效率不低于 ${v.eta} %，负载功率尽量大。R_L 应取多少？这时负载功率是多少？和匹配时的最大功率比一比。`,
      fig: (el, v) => DL.cfig(el, 220, (o, s) => {
        const p = r => { const i = v.U / (v.Ri + r); return i * i * r; }, rmax = v.Ri * 25;
        const F = DL.plot(o, { xr: [0, rmax], yr: [0, v.Pm * 1.15], xl: 'R_L / Ω', yl: 'P_L / W', c: [{ f: p, col: U.C.red }] });
        U.vline(o.ctx, F, v.Ri, U.C.mut, [4, 4]); U.text(o.ctx, '匹配', F.X(v.Ri) + 4, F.Y(v.Pm * 0.3), U.C.mut, 'left', 12, 700);
        if (s >= 0) { U.vline(o.ctx, F, v.RL, U.C.blue, [4, 4]); U.text(o.ctx, '效率下限', F.X(v.RL) + 4, F.Y(v.Pm * 0.95), U.C.blue, 'left', 12, 700); }
        if (s >= 1) U.dot(o.ctx, F, v.RL, v.PL, U.C.blue, 6);
      }),
      ask: [{ l: 'R_L =', a: v => v.RL, u: 'Ω' }, { l: 'P_L =', a: v => v.PL, u: 'W' }, { l: '匹配时的 P_{max} =', a: v => v.Pm, u: 'W' }],
      hint: ['η = R_L/(R_L + R_i)。在 R_L > R_i 这一段，R_L 越大功率越小。'],
      sol: [['由效率条件求 R_L 的下限', v => $t`<span class="f">R_L/(R_L + R_i) ≥ ${n(v.eta / 100)}，R_L ≥ ${n(v.RL)} Ω</span>`], ['在这一段功率随 R_L 单调下降，取下限', v => $t`<span class="f">P_L = (U_{oc}/(R_i + R_L))²·R_L = ${n(v.PL)} W</span>`], ['对比匹配点', v => $t`<span class="f">P_{max} = U_{oc}²/(4R_i) = ${n(v.Pm)} W</span>效率提到 ${v.eta} % 的代价是功率只有上限的 ${Math.round(100 * v.PL / v.Pm)} %。`]],
      chk: '匹配点效率 50 %，功率最大。', way: '供电按效率设计，信号按匹配设计。', trap: '以为最大功率点就是最省电的点。' }
  ]);
})();
