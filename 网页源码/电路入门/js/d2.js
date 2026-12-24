/* 第 2 章习题：节点与回路、KCL、KVL、两点间电压、独立方程数 */
(function () {
  const N = (x, d) => U.f(Math.abs(x) < 1e-9 ? 0 : x, d == null ? (Math.abs(x - Math.round(x)) < 1e-9 ? 0 : 2) : d);
  const P = x => +x.toFixed(6);
  const R = (id, at, l, txt, v, more) => Object.assign({ id, k: 'R', at, l, txt, v }, more || {});
  const V = (id, at, l, txt, v, more) => Object.assign({ id, k: 'V', at, l, txt, v }, more || {});

  /* 三个数节点用的电路 */
  const countFig = (el, v) => {
    const o = { w: 23, h: 13, min: 11, color: false, dots: false };
    if (v.c === 0) Object.assign(o, { wires: [[[3, 2], [17, 2]], [[3, 11], [17, 11]]], parts: [V('U', [3, 2, 3, 11], 'U', '', 12), R('R1', [9, 2, 9, 6], 'R_1', '', 1), R('R3', [9, 6, 9, 11], 'R_3', '', 1), R('R2', [17, 2, 17, 6], 'R_2', '', 1, { side: -1 }), R('R4', [17, 6, 17, 11], 'R_4', '', 1, { side: -1 }), R('R5', [9, 6, 17, 6], 'R_5', '', 1)] });
    else if (v.c === 1) Object.assign(o, { wires: [[[7, 2], [12, 2]], [[3, 11], [19, 11]], [[17, 2], [19, 2]]], parts: [V('U', [3, 2, 3, 11], 'U', '', 12), R('R1', [3, 2, 7, 2], 'R_1', '', 1), R('R2', [12, 2, 12, 11], 'R_2', '', 1), R('R3', [12, 2, 17, 2], 'R_3', '', 1), R('R4', [19, 2, 19, 11], 'R_4', '', 1, { side: -1 })] });
    else Object.assign(o, { wires: [[[3, 11], [21, 11]]], parts: [V('U', [3, 2, 3, 11], 'U', '', 12), R('R1', [3, 2, 9, 2], 'R_1', '', 1), R('R2', [9, 2, 9, 11], 'R_2', '', 1), R('R3', [9, 2, 15, 2], 'R_3', '', 1), R('R4', [15, 2, 15, 11], 'R_4', '', 1), R('R5', [15, 2, 21, 2], 'R_5', '', 1), R('R6', [21, 2, 21, 11], 'R_6', '', 1, { side: -1 })] });
    const S = Sch(el, o);
    const hl = [[['R1', 'R3', 'R5'], ['R1', 'R2', 'R3', 'R4', 'R5', 'U'], ['U', 'R1', 'R3']], [['R2'], ['U', 'R1'], ['R2', 'R3', 'R4']], [['R2', 'R3', 'R4'], ['U', 'R1'], ['R4', 'R5', 'R6']]][v.c];
    return { step: i => S.light(hl[i] || []) };
  };

  /* 一个节点四股电流 */
  const nodeFig = (el, v) => {
    let s = -1, t = 0;
    const cv = U.canvas(el, 210, o => {
      const x = o.ctx, cx = o.w / 2, cy = 105, L = Math.min(150, o.w / 2 - 60);
      const arms = [[-1, 0, v.a, 'I_1', true], [0, -1, v.b, 'I_2', true], [1, 0, v.c, 'I_3', false], [0, 1, null, 'I_4', false]];
      arms.forEach(([dx, dy, val, n, into], i) => {
        const len = dy ? 78 : L, x1 = cx + dx * len, y1 = cy + dy * len;
        x.strokeStyle = U.C.ink; x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx, cy); x.lineTo(x1, y1); x.stroke();
        const a = [cx + dx * len * 0.72, cy + dy * len * 0.72], b = [cx + dx * len * 0.36, cy + dy * len * 0.36], col = i === 3 ? U.C.red : U.C.blue;
        if (into) U.arrow(x, a[0], a[1], b[0], b[1], col, 3); else U.arrow(x, b[0], b[1], a[0], a[1], col, 3);
        const lab = i === 3 ? (s >= 2 ? n + ' = ' + N(v.d) + ' A' : n + ' = ?') : n + ' = ' + N(val) + ' A';
        U.text(x, lab, dy ? cx + 14 : cx + dx * len * 0.62, dy ? cy + dy * len * 0.55 : cy - 16, col, dy ? 'left' : 'center', 13, 800);
      });
      U.dot(x, { X: q => q, Y: q => q }, cx, cy, U.C.ink, 6);
    });
    return { step: i => { s = i; cv.redraw(); } };
  };

  const loopFig = (el, v) => {
    const S = Sch(el, { w: 21, h: 13, min: 11, color: false, dots: false, wires: [[[3, 3], [7, 3]], [[13, 3], [17, 3]], [[3, 10], [7, 10]], [[13, 10], [17, 10]]],
      parts: [V('Us', [3, 3, 3, 10], 'U_s', v.Us + ' V', v.Us), { id: 'A', k: 'Z', at: [7, 3, 13, 3], l: '元件 A', u: 'U_A' }, { id: 'B', k: 'Z', at: [17, 3, 17, 10], l: '元件 B', u: 'U_B', side: -1 }, { id: 'C', k: 'Z', at: [7, 10, 13, 10], l: '元件 C', u: 'U_C', side: -1 }],
      loops: [{ c: [10, 6.6], l: '绕行', dir: 1 }] });
    return { step: i => S.light([['Us', 'A', 'B', 'C'], ['C'], ['C']][i] || []) };
  };

  const pathFig = (el, v) => {
    const S = Sch(el, { w: 21, h: 13, min: 11, color: false, gnd: [[3, 10]], wires: [[[3, 3], [8, 3]], [[12, 3], [17, 3]], [[3, 10], [8, 10]], [[12, 10], [17, 10]]], notes: [{ at: [17.8, 2.6], t: 'a' }, { at: [2.2, 10.2], t: 'b', an: 'end' }],
      parts: [V('U1', [3, 3, 3, 10], 'U_1', v.U1 + ' V', v.U1), R('R1', [8, 3, 12, 3], 'R_1', v.R1 + ' Ω', v.R1, { i: 'I' }), V('U2', [17, 3, 17, 10], 'U_2', v.U2 + ' V', v.U2, { side: -1 }), R('R2', [12, 10, 8, 10], 'R_2', v.R2 + ' Ω', v.R2, { side: -1 })].concat([]),
      marks: [] });
    S.set({});
    S.show({ I: { U1: -v.I, R1: v.I, U2: v.I, R2: v.I } });
    return { step: i => S.light([['U1', 'R1', 'U2', 'R2'], ['U2'], ['U1', 'R1'], []][i] || []), tick: S.tick };
  };

  const csFig = (el, v) => {
    const S = Sch(el, { w: 23, h: 13, min: 11, color: false, gnd: [[11, 11]], wires: [[[3, 2], [19, 2]], [[3, 11], [19, 11]]], notes: [{ at: [11, 1.1], t: 'a', an: 'middle' }],
      parts: [R('R1', [3, 2, 3, 6], 'R_1', v.R1 + ' Ω', v.R1, { i: 'I_1', irev: true }), V('U1', [3, 6, 3, 11], 'U_s', v.Us + ' V', v.Us), R('R2', [11, 2, 11, 11], 'R_2', v.R2 + ' Ω', v.R2, { i: 'I_2' }), { id: 'J', k: 'I', at: [19, 11, 19, 2], l: 'I_s', txt: v.Is + ' A', v: v.Is, side: -1 }] });
    S.show({ I: { R1: -v.I1, U1: -v.I1, R2: v.I2, J: v.Is } });
    return { step: i => S.light([['R1', 'R2', 'J'], ['R1', 'U1', 'R2'], ['R2'], ['J']][i] || []), tick: S.tick };
  };

  const bjtFig = (el, v) => {
    let s = -1;
    const cv = U.canvas(el, 230, o => {
      const x = o.ctx, cx = o.w / 2, cy = 112;
      const line = (a, b, c, d, col, w) => { x.strokeStyle = col || U.C.ink; x.lineWidth = w || 2.5; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); };
      x.beginPath(); x.arc(cx, cy, 34, 0, 7); x.strokeStyle = U.C.ink; x.lineWidth = 2; x.stroke();
      line(cx - 90, cy, cx - 10, cy); line(cx - 10, cy - 20, cx - 10, cy + 20, U.C.ink, 4);
      line(cx - 10, cy - 8, cx + 20, cy - 30); line(cx + 20, cy - 30, cx + 20, cy - 92);
      line(cx - 10, cy + 8, cx + 20, cy + 30); line(cx + 20, cy + 30, cx + 20, cy + 92);
      U.arrow(x, cx - 2, cy + 14, cx + 17, cy + 28, U.C.ink, 2.5);
      U.text(x, 'B', cx - 100, cy, U.C.ink, 'right', 14, 800); U.text(x, 'C', cx + 20, cy - 104, U.C.ink, 'center', 14, 800); U.text(x, 'E', cx + 20, cy + 106, U.C.ink, 'center', 14, 800);
      U.arrow(x, cx - 84, cy - 14, cx - 46, cy - 14, U.C.blue, 3); U.text(x, $t`I_B = ${v.Ib} mA`, cx - 66, cy - 30, U.C.blue, 'center', 13, 800);
      U.arrow(x, cx + 34, cy - 84, cx + 34, cy - 50, U.C.blue, 3); U.text(x, $t`I_C = ${v.Ic} mA`, cx + 46, cy - 68, U.C.blue, 'left', 13, 800);
      U.arrow(x, cx + 34, cy + 50, cx + 34, cy + 84, U.C.red, 3); U.text(x, s >= 1 ? $t`I_E = ${N(v.Ie)} mA` : 'I_E = ?', cx + 46, cy + 68, U.C.red, 'left', 13, 800);
      U.text(x, $t`U_{BE} = ${v.Ube} V，U_{CE} = ${v.Uce} V`, 8, o.h - 10, U.C.mut, 'left', 12);
      if (s >= 0) { x.save(); x.setLineDash([6, 4]); x.strokeStyle = U.C.gold; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 56, 0, 7); x.stroke(); x.restore(); U.text(x, '封闭面', cx - 56, cy + 52, U.C.gold, 'right', 12, 700); }
    });
    return { step: i => { s = i; cv.redraw(); } };
  };

  const wsFig = (el, v) => {
    const S = Sch(el, { w: 23, h: 14, min: 11, color: false, gnd: [[3, 12]], wires: [[[3, 2], [17, 2]], [[3, 12], [17, 12]]], notes: [{ at: [8, 7], t: 'a', an: 'end' }, { at: [18, 7], t: 'b' }],
      parts: [V('U', [3, 2, 3, 12], 'U', v.U + ' V', v.U), R('R1', [9, 2, 9, 7], 'R_1', v.R1 + ' kΩ', v.R1 * 1000), R('R2', [9, 7, 9, 12], 'R_2', v.R2 + ' kΩ', v.R2 * 1000), R('R3', [17, 2, 17, 7], 'R_3', v.R3 + ' kΩ', v.R3 * 1000, { side: -1 }), R('R4', [17, 7, 17, 12], 'R_4', v.R4 + ' kΩ', v.R4 * 1000, { side: -1 })] });
    S.solve();
    return { step: i => S.light([['R1', 'R2'], ['R3', 'R4'], ['R2', 'R4'], []][i] || []), tick: S.tick };
  };

  const nullFig = (el, v) => {
    let s = -1;
    const make = () => {
      el.innerHTML = '';
      return Sch(el, { w: 23, h: 13, min: 11, color: false, gnd: [[11, 11]], wires: [[[3, 2], [19, 2]], [[3, 11], [19, 11]]], notes: [{ at: [11, 1.1], t: 'a', an: 'middle' }],
        parts: [R('R1', [3, 2, 3, 6], 'R_1', v.R1 + ' Ω', v.R1, { i: 'I_1', irev: true }), V('U1', [3, 6, 3, 11], 'U_1', v.U1 + ' V', v.U1), R('R3', [11, 2, 11, 11], 'R_3', v.R3 + ' Ω', v.R3, { i: 'I_3' }),
          R('R2', [19, 2, 19, 6], 'R_2', v.R2 + ' Ω', v.R2, { i: 'I_2', irev: true, side: -1 }), V('U2', [19, 6, 19, 11], 'U_2', s >= 2 ? N(v.U2) + ' V' : '?', v.U2, { side: -1 })] });
    };
    let S = make(); const go = () => { S.show({ I: { R1: -v.I1, U1: -v.I1, R3: v.I1, R2: 0, U2: 0 } }); S.light([['R2'], ['R1', 'U1', 'R3'], ['U2', 'R2']][s] || []); };
    go();
    return { step: i => { s = i; S = make(); go(); }, tick: dt => S.tick(dt) };
  };

  const twoFig = (el, v) => {
    const S = Sch(el, { w: 23, h: 13, min: 11, color: false, gnd: [[11, 11]], wires: [[[3, 2], [19, 2]], [[3, 11], [19, 11]]], notes: [{ at: [11, 1.1], t: 'a', an: 'middle' }],
      parts: [R('R1', [3, 2, 3, 6], 'R_1', v.R1 + ' Ω', v.R1, { i: 'I_1', irev: true }), V('U1', [3, 6, 3, 11], 'U_1', v.U1 + ' V', v.U1), R('R3', [11, 2, 11, 11], 'R_3', v.R3 + ' Ω', v.R3, { i: 'I_3' }),
        R('R2', [19, 2, 19, 6], 'R_2', v.R2 + ' Ω', v.R2, { i: 'I_2', irev: true, side: -1 }), V('U2', [19, 6, 19, 11], 'U_2', v.U2 + ' V', v.U2, { side: -1 })] });
    S.solve();
    return { step: i => S.light([['R1', 'R2', 'R3'], ['R1', 'U1', 'R3'], ['R2', 'U2', 'R3'], ['R1', 'R2', 'R3'], ['U1', 'U2']][i] || []), tick: S.tick };
  };

  const ledFig = (el, v) => {
    const led = (id, at, more) => Object.assign({ id, k: 'LED', at, l: id }, more || {});
    const S = Sch(el, { w: 27, h: 14, min: 10, color: false, gnd: [[3, 12]],
      wires: [[[3, 2], [11, 2]], [[3, 12], [11, 12]], [[17, 5], [23, 5]], [[14, 1], [17, 1]], [[14, 12], [23, 12]]],
      notes: [{ at: [7, 13.4], t: '方案一', an: 'middle' }, { at: [20, 13.4], t: '方案二', an: 'middle' }],
      parts: [V('U', [3, 2, 3, 12], 'U', v.U + ' V', v.U), R('Ra', [7, 2, 7, 7], 'R', '?', 1), led('D1', [7, 7, 7, 12]), R('Rb', [11, 2, 11, 7], 'R', '?', 1), led('D2', [11, 7, 11, 12]),
        R('Rc', [17, 1, 17, 5], 'R_s', '?', 1), led('D3', [17, 5, 17, 12]), led('D4', [23, 5, 23, 12], { side: -1 }),
        V('U3', [14, 1, 14, 12], 'U', '', v.U)] });
    S.show({ I: { Ra: v.I / 1000, D1: v.I / 1000, Rb: v.I / 1000, D2: v.I / 1000, U: -2 * v.I / 1000, Rc: 2 * v.I / 1000, D3: v.I / 1000, D4: v.I / 1000, U3: -2 * v.I / 1000 } });
    const lab = i => { const a = i >= 0 ? +v.Ra.toFixed(0) + ' Ω' : '?', b = i >= 1 ? +v.Rs.toFixed(0) + ' Ω' : '?'; S.label('Ra', a); S.label('Rb', a); S.label('Rc', b); };
    return { step: i => { lab(i); S.light([['Ra', 'D1'], ['Rc', 'D3', 'D4'], ['Rc'], ['D3', 'D4']][i] || []); }, tick: S.tick };
  };

  Drill.add('ch2', [
    { id: 'count', lv: 1, kp: ['节点与回路', '独立方程数'], t: '这个电路有几个节点、几条支路',
      vars: { c: [0, 1, 2] }, calc: v => [{ n: 4, b: 6 }, { n: 2, b: 3 }, { n: 3, b: 5 }][v.c],
      stem: '约定：流过同一个电流的串联元件算作<b>一条支路</b>，连着三条及以上支路的连接处才算节点（用导线直接连在一起的点算同一个节点）。数一数节点数 n、支路数 b，以及网孔数。',
      fig: countFig,
      ask: [{ l: '节点数 n =', a: v => v.n, tol: 0.001 }, { l: '支路数 b =', a: v => v.b, tol: 0.001 }, { l: '网孔数 =', a: v => v.b - v.n + 1, tol: 0.001 }],
      hint: ['先用导线把连在一起的点看成一个点。', '串联在一起、中间没有分岔的元件合成一条支路。'],
      sol: [['数节点：找三条及以上支路汇合的地方', v => [$t`上面整根导线是一个节点，下面整根导线是一个节点，左右两个中点各一个：n = 4。`, $t`R_2 上端是一个节点，下面整根导线是一个节点：n = 2。R_1 和电源之间、R_3 和 R_4 之间没有分岔，不算。`, $t`R_2 上端、R_4 上端、下面整根导线：n = 3。`][v.c]], ['数支路：两个节点之间的一条通路算一条', v => [$t`电源、R_1、R_2、R_3、R_4、R_5 各一条：b = 6。`, $t`"电源 + R_1"、R_2、"R_3 + R_4"：b = 3。`, $t`"电源 + R_1"、R_2、R_3、R_4、"R_5 + R_6"：b = 5。`][v.c]], ['平面电路的网孔数 = b − n + 1', v => $t`<span class="f">b − n + 1 = ${v.b} − ${v.n} + 1 = ${v.b - v.n + 1}</span>所以独立 KCL 方程 ${v.n - 1} 个，独立 KVL 方程 ${v.b - v.n + 1} 个。`]],
      chk: '直接在图上数"不能再分的小窗格"，应该等于 b − n + 1。', way: '先合并导线相连的点，再合并串联元件，最后数。', trap: '把导线上的每一个拐角都当成节点。' },

    { id: 'kcl', lv: 1, kp: ['KCL'], t: '第四股电流是多少',
      vars: { a: [5, 2, 3], b: [-2, 4, -6], c: [4, 9, -1] }, calc: v => ({ d: P(v.a + v.b - v.c) }),
      stem: '按图中箭头：I_1、I_2 指向节点，I_3、I_4 离开节点。已知前三个，求 I_4。',
      fig: nodeFig,
      ask: [{ l: 'I_4 =', a: v => v.d, u: 'A', abs: 0.01 }],
      hint: ['流入的总和 = 流出的总和。', '带负号的数值照样代进去。'],
      sol: [['按箭头分"流入"和"流出"', '流入：I_1、I_2。流出：I_3、I_4。'], ['列 KCL', v => $t`<span class="f">I_1 + I_2 = I_3 + I_4</span><span class="f">${v.a} + (${v.b}) = ${v.c} + I_4</span>`], ['解出 I_4', v => $t`<span class="f">I_4 = ${N(v.d)} A</span>正数表示确实流出，负数表示实际是流入的。`]],
      way: '方向按箭头分组，数值带着自己的正负号代入。两套符号互不干扰。', trap: '看到 I_2 是负数，就把它挪到"流出"一边，又保留负号，符号算了两次。' },

    { id: 'kvl', lv: 1, kp: ['KVL'], t: '回路里缺的那段电压',
      vars: { Us: [12, 24, 9], Ua: [5, 10, 4], Ub: [-2, 18, 7] }, calc: v => ({ Uc: P(v.Us - v.Ua - v.Ub) }),
      stem: v => $t`单回路如图，各元件电压的参考箭头已标出。已知 U_s = ${v.Us} V、U_A = ${v.Ua} V、U_B = ${v.Ub} V。元件 C 的电压参考方向是<b>左为 +</b>。求 U_C。`,
      fig: loopFig,
      ask: [{ l: 'U_C =', a: v => -v.Uc, u: 'V', abs: 0.01 }],
      hint: ['顺时针绕一圈，经过每个元件时看电位是升还是降。', '走底下那个元件时是从右往左走的。'],
      sol: [['顺时针绕行，逐段记账', v => $t`经过电源：从 − 到 +，<b>升</b> ${v.Us} V。经过 A（从 + 到 −）降 U_A，经过 B 降 U_B。经过 C 时从右往左走，是从 − 到 +，电位<b>升</b> U_C。`], ['列方程', v => $t`<span class="f">+${v.Us} − (${v.Ua}) − (${v.Ub}) + U_C = 0</span>`], ['解出 U_C', v => $t`<span class="f">U_C = ${N(-v.Uc)} V</span>${-v.Uc < 0 ? $t('负数说明实际是右端电位高。') : $t('正数说明左端电位确实高。')}`]],
      chk: '把四段带号相加，应该正好为 0。', way: '固定一个绕行方向，每经过一个元件只问一句"这一步是升还是降"。', trap: '元件 C 的参考方向和绕行方向的关系看反。' },

    { id: 'path', lv: 2, kp: ['两点间电压', 'KVL'], t: '两条路算同一个电压',
      vars: { U1: [12, 20, 9], U2: [4, 8, 15], R1: [3, 2, 1], R2: [5, 4, 2] }, calc: v => { const I = (v.U1 - v.U2) / (v.R1 + v.R2); return { I, Uab: P(v.U1 - I * v.R1) }; },
      stem: v => $t`U_1 = ${v.U1} V、U_2 = ${v.U2} V、R_1 = ${v.R1} Ω、R_2 = ${v.R2} Ω。求顺时针电流 I，以及 a、b 两点间的电压 U_{ab}。用两条不同的路径各算一遍。`,
      fig: pathFig,
      ask: [{ l: 'I =', a: v => v.I, u: 'A', abs: 0.005 }, { l: 'U_{ab} =', a: v => v.Uab, u: 'V', abs: 0.02 }],
      hint: ['先用 KVL 求电流。', 'a 到 b 可以走右边经过 U_2 和 R_2，也可以走左边经过 R_1 和 U_1。'],
      sol: [['单回路 KVL 求电流', v => $t`<span class="f">U_1 − I·R_1 − U_2 − I·R_2 = 0</span><span class="f">I = (${v.U1} − ${v.U2}) / (${v.R1} + ${v.R2}) = ${N(v.I, 3)} A</span>`], ['路径一：a 经 U_2、R_2 到 b', v => $t`<span class="f">U_{ab} = U_2 + I·R_2 = ${v.U2} + (${N(v.I, 3)}) × ${v.R2} = ${N(v.Uab, 2)} V</span>`], ['路径二：a 经 R_1、U_1 到 b', v => $t`逆着电流方向经过 R_1 是电位升：<span class="f">U_{ab} = −I·R_1 + U_1 = −(${N(v.I, 3)}) × ${v.R1} + ${v.U1} = ${N(v.Uab, 2)} V</span>`], ['两条路结果一致', v => $t`U_{ab} = ${N(v.Uab, 2)} V。`]],
      chk: '两条路径结果必须相同；不同就说明某个符号错了。', way: 'U_{ab} = 从 a 走到 b 沿途所有"电位降"之和。顺着电流过电阻是降，逆着是升。', trap: '以为 U_{ab} 就是右边电源的电压 U_2，忘了 R_2 上的压降。' },

    { id: 'source', lv: 2, kp: ['KCL', 'KVL'], t: '电流源和电压源一起供电',
      vars: { Us: [10, 24, 12], R1: [2, 4, 3], R2: [3, 12, 6], Is: [5, 3, 1] }, calc: v => { const Va = (v.Us / v.R1 + v.Is) / (1 / v.R1 + 1 / v.R2); return { Va, I1: (v.Us - Va) / v.R1, I2: Va / v.R2 }; },
      stem: v => $t`U_s = ${v.Us} V 串 R_1 = ${v.R1} Ω，R_2 = ${v.R2} Ω，电流源 I_s = ${v.Is} A 向节点 a 注入。求 I_1、I_2 和电流源两端电压。`,
      fig: csFig,
      ask: [{ l: 'I_1 =', a: v => v.I1, u: 'A', abs: 0.01 }, { l: 'I_2 =', a: v => v.I2, u: 'A' }, { l: '电流源电压 =', a: v => v.Va, u: 'V' }],
      hint: ['电流源的电流已知，电压未知。', '节点 a 列 KCL，左回路列 KVL。'],
      sol: [['节点 a 列 KCL', v => $t`<span class="f">I_1 + I_s = I_2</span><span class="f">I_1 + ${v.Is} = I_2</span>`], ['左回路列 KVL（避开电流源，它的电压未知）', v => $t`<span class="f">${v.Us} − ${v.R1}·I_1 − ${v.R2}·I_2 = 0</span>`], ['联立解出', v => $t`<span class="f">I_1 = ${N(v.I1, 3)} A，I_2 = ${N(v.I2, 3)} A</span>`], ['电流源和 R_2 并联，电压相同', v => $t`<span class="f">U = R_2·I_2 = ${v.R2} × ${N(v.I2, 3)} = ${N(v.Va, 2)} V</span>${v.I1 < 0 ? $t('这里 I_1 为负：电流源把节点电位抬得比 U_s 高，电压源在被充电。') : $t('这里两个电源都在向外送电流。')}`]],
      chk: '用节点电位检查：I_1 = (U_s − V_a)/R_1。', way: '有电流源时，KVL 回路尽量绕开它；它的电压最后由并联的元件给出。', trap: '以为电流源两端电压是 0，或者等于 U_s。' },

    { id: 'bjt', lv: 2, kp: ['KCL', '两点间电压'], t: '把晶体管当一个封闭的盒子',
      vars: { Ib: [0.02, 0.05, 0.1], Ic: [2, 6, 15], Ube: [0.7, 0.65, 0.75], Uce: [5, 3.2, 8] }, calc: v => ({ Ie: P(v.Ib + v.Ic), Ucb: P(v.Uce - v.Ube) }),
      stem: v => $t`一只晶体管三个引脚：基极 B、集电极 C、发射极 E。测得 I_B = ${v.Ib} mA、I_C = ${v.Ic} mA（都流入），U_{BE} = ${v.Ube} V、U_{CE} = ${v.Uce} V。不需要知道晶体管内部怎么工作，求流出发射极的电流 I_E 和电压 U_{CB}。`,
      fig: bjtFig,
      ask: [{ l: 'I_E =', a: v => v.Ie, u: 'mA', tol: 0.002 }, { l: 'U_{CB} =', a: v => v.Ucb, u: 'V', abs: 0.01 }],
      hint: ['用一个圈把整个晶体管围起来，对这个封闭面用 KCL。', 'U_{CB} = V_C − V_B，借道发射极走。'],
      sol: [['对封闭面列 KCL', '三根引脚穿过封闭面，流入的总和等于流出的总和。'], ['求 I_E', v => $t`<span class="f">I_E = I_B + I_C = ${v.Ib} + ${v.Ic} = ${N(v.Ie)} mA</span>`], ['求 U_{CB}：从 C 经 E 到 B', v => $t`<span class="f">U_{CB} = U_{CE} + U_{EB} = U_{CE} − U_{BE} = ${v.Uce} − ${v.Ube} = ${N(v.Ucb)} V</span>`]],
      way: '复杂器件当黑盒子：引脚电流满足 KCL，引脚间电压满足 KVL，和内部结构无关。', trap: '把 U_{CB} 写成 U_{CE} + U_{BE}。U_{EB} = −U_{BE}。' },

    { id: 'bridge', lv: 2, kp: ['两点间电压', 'KVL'], t: '惠斯通电桥的两个中点',
      vars: { U: [10, 12, 9], R1: [1, 2, 3], R2: [3, 2, 6], R3: [2, 3, 4], R4: [2, 1, 2] }, calc: v => { const Va = v.U * v.R2 / (v.R1 + v.R2), Vb = v.U * v.R4 / (v.R3 + v.R4); return { Va, Vb, Uab: P(Va - Vb), R4b: P(v.R2 * v.R3 / v.R1) }; },
      stem: v => $t`电桥由 U = ${v.U} V 供电，四个电阻 R_1 = ${v.R1} kΩ、R_2 = ${v.R2} kΩ、R_3 = ${v.R3} kΩ、R_4 = ${v.R4} kΩ。a、b 之间什么都不接。求 U_{ab}；要让 U_{ab} = 0，R_4 应该改成多大？`,
      fig: wsFig,
      ask: [{ l: 'U_{ab} =', a: v => v.Uab, u: 'V', abs: 0.02 }, { l: '平衡时 R_4 =', a: v => v.R4b, u: 'kΩ' }],
      hint: ['左右两条支路各自是串联，互不影响。', '分别求 V_a、V_b，再相减。'],
      sol: [['左支路：求 a 的电位', v => $t`<span class="f">I_{左} = U / (R_1 + R_2)，V_a = I_{左}·R_2 = ${v.U} × ${v.R2} / (${v.R1} + ${v.R2}) = ${N(v.Va, 2)} V</span>`], ['右支路：求 b 的电位', v => $t`<span class="f">V_b = ${v.U} × ${v.R4} / (${v.R3} + ${v.R4}) = ${N(v.Vb, 2)} V</span>`], ['两点间电压', v => $t`<span class="f">U_{ab} = V_a − V_b = ${N(v.Va, 2)} − ${N(v.Vb, 2)} = ${N(v.Uab, 2)} V</span>`], ['平衡条件：两边分压比相同', v => $t`<span class="f">R_2/(R_1+R_2) = R_4/(R_3+R_4)，即 R_1·R_4 = R_2·R_3</span><span class="f">R_4 = ${v.R2} × ${v.R3} / ${v.R1} = ${N(v.R4b, 2)} kΩ</span>`]],
      chk: '平衡条件是"对角电阻乘积相等"。', way: '开路的两点间电压：各自从参考点算出电位，再相减。', trap: 'a、b 开路时仍把它们之间当成有电流。' },

    { id: 'zero', lv: 3, kp: ['KVL', 'KCL'], t: '让右边电源里一点电流都没有',
      vars: { U1: [12, 15, 20], R1: [2, 1, 6], R3: [4, 4, 9], R2: [4, 3, 5] }, calc: v => { const I1 = v.U1 / (v.R1 + v.R3); return { I1, Va: P(I1 * v.R3), U2: P(I1 * v.R3) }; },
      stem: v => $t`U_1 = ${v.U1} V、R_1 = ${v.R1} Ω、R_3 = ${v.R3} Ω、R_2 = ${v.R2} Ω。U_2 可调。调到某个值时，右边支路电流 I_2 = 0。求这时的 I_1 和 U_2。`,
      fig: nullFig,
      ask: [{ l: 'I_1 =', a: v => v.I1, u: 'A', abs: 0.01 }, { l: 'U_2 =', a: v => v.U2, u: 'V', abs: 0.02 }, { q: '这时把 R_2 换成两倍大的电阻，I_2 会怎样？', o: ['仍然是 0', '变成负数', '变成正数'], a: 0, why: ['', '没有电流时 R_2 上没有压降，大小无所谓。', '没有电流时 R_2 上没有压降，大小无所谓。'] }],
      hint: ['把已知条件 I_2 = 0 直接写进 KCL。', 'I_2 = 0 时 R_2 两端没有电压。'],
      sol: [['I_2 = 0 代入节点 a 的 KCL', '<span class="f">I_1 + 0 = I_3</span>右支路等于"断开"，剩下左边一个单回路。'], ['左回路求电流和节点电位', v => $t`<span class="f">I_1 = ${v.U1} / (${v.R1} + ${v.R3}) = ${N(v.I1, 3)} A，V_a = I_1·R_3 = ${N(v.Va, 2)} V</span>`], ['右回路 KVL：R_2 上无压降', v => $t`<span class="f">U_2 − R_2 × 0 = V_a，所以 U_2 = ${N(v.U2, 2)} V</span>`]],
      chk: '把 U_2 代回节点方程解一遍，I_2 确实为 0。', way: '题目给出"某处电流为零"或"某处电压为零"，先把它代进去，电路立刻简化。这也是电位差计（补偿法）测电压的原理。', trap: '认为 I_2 = 0 时 U_2 也必须是 0。' },

    { id: 'balance', lv: 3, kp: ['KCL', 'KVL', '独立方程数'], t: '两源三支路，列方程并验功率',
      vars: { U1: [18, 20, 12], R1: [3, 4, 1], U2: [24, 5, 6], R2: [6, 5, 2], R3: [6, 20, 2] }, calc: v => { const Va = (v.U1 / v.R1 + v.U2 / v.R2) / (1 / v.R1 + 1 / v.R2 + 1 / v.R3), I1 = (v.U1 - Va) / v.R1, I2 = (v.U2 - Va) / v.R2, I3 = Va / v.R3; return { Va, I1, I2, I3, P1: P(v.U1 * I1), P2: P(v.U2 * I2), PR: P(I1 * I1 * v.R1 + I2 * I2 * v.R2 + I3 * I3 * v.R3) }; },
      stem: v => $t`U_1 = ${v.U1} V、R_1 = ${v.R1} Ω、U_2 = ${v.U2} V、R_2 = ${v.R2} Ω、R_3 = ${v.R3} Ω。求三个支路电流，两个电源各自发出的功率（负数表示在吸收），并用电阻总功率验算。`,
      fig: twoFig,
      ask: [{ l: 'I_1 =', a: v => v.I1, u: 'A', abs: 0.01 }, { l: 'I_2 =', a: v => v.I2, u: 'A', abs: 0.01 }, { l: 'I_3 =', a: v => v.I3, u: 'A' }, { l: 'P_{U1} 发出 =', a: v => v.P1, u: 'W' }, { l: 'P_{U2} 发出 =', a: v => v.P2, u: 'W', abs: 0.05 }, { l: '电阻总功率 =', a: v => v.PR, u: 'W' }],
      hint: ['3 个未知数：1 个 KCL 加 2 个 KVL。', '两个回路用左网孔和右网孔。'],
      sol: [['数方程：n = 2，b = 3', '需要 n − 1 = 1 个 KCL，b − n + 1 = 2 个 KVL。<span class="f">I_1 + I_2 = I_3</span>'], ['左网孔 KVL', v => $t`<span class="f">${v.U1} = ${v.R1}·I_1 + ${v.R3}·I_3</span>`], ['右网孔 KVL', v => $t`<span class="f">${v.U2} = ${v.R2}·I_2 + ${v.R3}·I_3</span>`], ['解三元一次方程组', v => $t`<span class="f">I_1 = ${N(v.I1, 3)} A，I_2 = ${N(v.I2, 3)} A，I_3 = ${N(v.I3, 3)} A</span>节点电位 V_a = R_3·I_3 = ${N(v.Va, 2)} V。`], ['功率平衡', v => $t`<span class="f">P_{U1} = ${N(v.P1, 2)} W，P_{U2} = ${N(v.P2, 2)} W</span><span class="f">两者之和 ${N(v.P1 + v.P2, 2)} W = 电阻总功率 ${N(v.PR, 2)} W</span>`]],
      chk: '两电源发出功率的代数和 = 所有电阻吸收的功率。', way: '支路法的标准流程：设电流、数方程、列、解、用功率验算。', trap: '把吸收功率的电源按发出算进总和。' },

    { id: 'led', lv: 3, kp: ['KCL', 'KVL'], t: '两颗 LED 能不能共用一个电阻',
      vars: { U: [5, 9, 12], Uf: [2, 2, 3], I: [10, 15, 20] }, calc: v => ({ Ra: P((v.U - v.Uf) / (v.I / 1000)), Rs: P((v.U - v.Uf) / (2 * v.I / 1000)) }),
      stem: v => $t`用 ${v.U} V 电源点亮两颗 LED，每颗正向压降约 ${v.Uf} V，希望每颗 ${v.I} mA。方案一：各串一个电阻 R；方案二：两颗并联后共用一个电阻 R_s。分别求电阻值，并判断哪个方案更可靠。`,
      fig: ledFig,
      ask: [{ l: '方案一 R =', a: v => v.Ra, u: 'Ω' }, { l: '方案二 R_s =', a: v => v.Rs, u: 'Ω' }, { q: '两颗 LED 的正向压降实际会差零点几伏。哪个方案两颗亮度更一致？', o: ['方案一', '方案二', '一样'], a: 0, why: ['', '并联的两颗 LED 电压被强制相等，压降低的那颗会抢走大部分电流。', '共用电阻时，没有任何东西保证两颗平分电流。'] }],
      hint: ['用 KVL 求电阻两端电压。', '方案二里流过 R_s 的电流是两颗之和。'],
      sol: [['方案一：单独回路 KVL', v => $t`<span class="f">R = (U − U_f) / I = (${v.U} − ${v.Uf}) / ${v.I} mA = ${N(v.Ra, 1)} Ω</span>`], ['方案二：R_s 里是两股电流之和', v => $t`<span class="f">KCL：I_{总} =${v.I} + ${v.I} = ${2 * v.I} mA</span><span class="f">R_s = (${v.U} − ${v.Uf}) / ${2 * v.I} mA = ${N(v.Rs, 1)} Ω</span>`], ['看方案二的隐患', 'KCL 只保证两颗电流之和固定，怎么分由 LED 自己决定。指数型的伏安特性让一点点压降差别变成很大的电流差别，发热后差别还会扩大。'], ['结论', '每颗 LED 串自己的电阻。']],
      way: '并联支路电流不会自动平分；要均流就给每条支路自己的限流元件。', trap: '认为并联的两个器件电流一定相等。' }
  ]);
})();
