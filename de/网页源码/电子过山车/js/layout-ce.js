/* 第 4 章电路：共射放大电路，一步一步长出来。
   P 里的开关决定此刻电路里有哪些零件：
   knob  基极由"旋钮"（可调电源 V_BB，经 R_B）供电；false 时 R_B 接到 V_CC（固定偏置）
   sig   有没有信号源 u_s；c1：'none' 没接 / 'direct' 直接连到基极 / 'cap' 经电容 C_1
   c2    输出端有没有电容 C_2；loadOn 有没有负载 R_L
   板子坐标 (x, z)：上面一排是 V_CC 线（z = −4），下面是地线（z = 4）。 */
(function () {
  const P = { VCC: 12, VK: 0, RB: 10e3, RC: 3e3, RL: 3e3, A: 0.01, f: 1000, bf: 100, knob: true, sig: false, c1: 'none', c2: false, loadOn: false, base: true, isNew: null };
  const OPEN = 1e12;
  CircuitLayouts.ce = {
    P, vmax: 12, inGain: 100, scopeAmp: 4,
    build(net) {
      net.add({ type: 'V', id: 'VCC', a: 'vcc', b: 'gnd', v: () => P.VCC, Rs: 0.05 });
      net.add({ type: 'V', id: 'VK', a: 'rbt', b: 'gnd', v: () => P.VK, Rs: 0.05 });
      net.add({ type: 'R', id: 'RSW', a: 'vcc', b: 'rbt', R: OPEN });
      net.add({ type: 'R', id: 'RB', a: 'rbt', b: 'b', R: P.RB });
      net.add({ type: 'R', id: 'RC', a: 'vcc', b: 'c', R: P.RC });
      net.add({ type: 'Q', id: 'Q', c: 'c', b: 'b', e: 'gnd', Is: 1e-14, bf: P.bf, br: 1 });
      net.add({ type: 'V', id: 'VS', a: 'in', b: 'gnd', v: t => P.A * Math.sin(2 * Math.PI * P.f * t), Rs: 50 });
      net.add({ type: 'C', id: 'C1', a: 'in', b: 'b', C: 10e-6, vp: 0 });
      net.add({ type: 'R', id: 'RD', a: 'in', b: 'b', R: OPEN });
      net.add({ type: 'C', id: 'C2', a: 'c', b: 'out', C: 10e-6, vp: 0 });
      net.add({ type: 'R', id: 'RL', a: 'out', b: 'gnd', R: P.RL });
    },
    /* 把 P 里的开关同步到电路元件上（断开 = 极大电阻 / 极小电容） */
    apply(net) {
      const by = net.by;
      by.VK.Rs = P.knob && P.base ? 0.05 : OPEN; by.RSW.R = !P.knob && P.base ? 0.01 : OPEN;
      by.RB.R = P.base ? P.RB : OPEN; by.RC.R = P.RC; by.Q.bf = P.bf;
      by.VS.Rs = P.sig ? 50 : OPEN; by.C1.C = P.c1 === 'cap' ? 10e-6 : 1e-15; by.RD.R = P.c1 === 'direct' ? 1 : OPEN;
      by.C2.C = P.c2 ? 10e-6 : 1e-15; by.RL.R = P.loadOn && P.c2 ? P.RL : 1e9;
      /* 故障排查：把某个零件"弄坏" */
      if (by.Q.Is0 == null) by.Q.Is0 = by.Q.Is; by.Q.Is = by.Q.Is0;
      const f = P.fault;
      if (f === 'RB') by.RB.R = OPEN; else if (f === 'RC') by.RC.R = OPEN; else if (f === 'C1') by.C1.C = 1e-15; else if (f === 'C2') by.C2.C = 1e-15; else if (f === 'Q') by.Q.Is = 1e-40;
    },
    wires: [
      /* 地线 */
      { node: 'gnd', pts: [[-7.5, 2.4], [-7.5, 4]], cur: n => -n.by.VK.i, cond: () => P.knob && P.base },
      { node: 'gnd', pts: [[-7.5, 3.2], [-7.5, 4]], cur: n => -n.by.VS.i, cond: () => P.sig },
      { node: 'gnd', pts: [[-7.5, 4], [2, 4]], cur: n => -(n.by.VS.i + n.by.VK.i), cond: () => (P.knob && P.base) || P.sig },
      { node: 'gnd', pts: [[2, 4], [6.5, 4]], cur: n => n.by.Q.ie - n.by.VS.i - n.by.VK.i },
      { node: 'gnd', pts: [[6.5, 4], [8, 4], [8, 1.6]], cur: n => n.by.Q.ie - n.by.VS.i - n.by.VK.i + (P.loadOn && P.c2 ? n.by.RL.i : 0) },
      { node: 'gnd', pts: [[2, 0.75], [2, 4]], cur: n => n.by.Q.ie },
      { node: 'gnd', pts: [[6.5, 2.7], [6.5, 4]], cur: n => n.by.RL.i, cond: () => P.loadOn && P.c2 },
      /* V_CC 线 */
      { node: 'vcc', pts: [[8, -1.6], [8, -4], [2, -4]], cur: n => n.by.VCC.i },
      { node: 'vcc', pts: [[2, -4], [-3, -4]], cur: n => n.by.RSW.i, cond: () => !P.knob && P.base },
      { node: 'vcc', pts: [[2, -4], [2, -3.1]], cur: n => n.by.RC.i },
      /* 基极供电：旋钮 或 V_CC */
      { node: 'rbt', pts: [[-7.5, -2.2], [-7.5, -3.6], [-3, -3.6]], cur: n => n.by.VK.i, cond: () => P.knob && P.base },
      { node: 'rbt', pts: [[-3, -4], [-3, -3.6]], cur: n => n.by.RSW.i, cond: () => !P.knob && P.base },
      { node: 'rbt', pts: [[-3, -3.6], [-3, -3.1]], cur: n => n.by.RB.i, cond: () => P.base },
      { node: 'b', pts: [[-3, -0.9], [-3, 0]], cur: n => n.by.RB.i, cond: () => P.base },
      { node: 'b', pts: [[-3, 0], [0.75, 0]], cur: n => n.by.Q.ib, cond: () => P.base || P.c1 !== 'none' },
      /* 信号 */
      { node: 'in', pts: [[-7.5, 0.8], [-7.5, 0], [-6.1, 0]], cur: n => n.by.VS.i, cond: () => P.sig },
      { node: 'b', pts: [[-6.1, 0], [-5.3, 0]], cur: n => n.by.RD.i, cond: () => P.c1 === 'direct' },
      { node: 'b', pts: [[-5.3, 0], [-3, 0]], cur: n => n.by.C1.i + n.by.RD.i, cond: () => P.c1 !== 'none' },
      /* 集电极、输出 */
      { node: 'c', pts: [[2, -1.5], [2, -1.1]], cur: n => n.by.RC.i },
      { node: 'c', pts: [[2, -1.1], [2, -0.75]], cur: n => n.by.Q.ic },
      { node: 'c', pts: [[2, -1.1], [4.1, -1.1]], cur: n => n.by.C2.i, cond: () => P.c2 },
      { node: 'out', pts: [[4.9, -1.1], [6.5, -1.1]], cur: n => n.by.C2.i, cond: () => P.c2 },
      { node: 'out', pts: [[6.5, -1.1], [6.5, 0.7]], cur: n => n.by.RL.i, cond: () => P.c2 && P.loadOn }
    ],
    comps: [
      { id: 'VCC', sym: 'V_CC', sub: '12 V', kind: 'V', na: 'gnd', pa: [8, 1.6], nb: 'vcc', pb: [8, -1.6], label: 'V_CC (12 V)', soft: 'große Pumpe V_CC (12 V hoch)', lp: [8, 0], lnode: 'vcc', ldx: -0.6, lcls: 'left' },
      { id: 'VK', sym: 'V_BB', variable: true, sub: () => 'Drehregler ' + P.VK.toFixed(2) + ' V', kind: 'V', na: 'gnd', pa: [-7.5, 2.4], nb: 'rbt', pb: [-7.5, -2.2], label: 'Drehregler V_BB', soft: 'kleine Handpumpe V_BB (Drehregler)', lp: [-7.5, 0.2], lnode: 'rbt', ldx: 0.7, cond: () => P.knob && P.base },
      { id: 'VS', sym: 'u_s', kind: 'S', na: 'gnd', pa: [-7.5, 3.2], nb: 'in', pb: [-7.5, 0.8], label: 'Signalquelle u_s', soft: 'kleiner Kolben u_s (Signal)', lp: [-7.5, 2], lnode: 'in', ldx: 0.7, cond: () => P.sig },
      { id: 'C1', kind: 'C', na: 'in', pa: [-6.1, 0], nb: 'b', pb: [-5.3, 0], label: 'C_1', soft: 'Gummimembran C_1', lp: [-5.7, -0.6], lnode: 'b', ldx: 0, lcls: 'left', memb: n => n.by.C1.i * 400, cond: () => P.c1 === 'cap' },
      { id: 'RB', sside: -1, kind: 'R', na: 'rbt', pa: [-3, -3.1], nb: 'b', pb: [-3, -0.9], label: 'R_B', soft: 'dünnes Rohr R_B', lp: [-3, -2], lnode: 'b', ldx: -0.4, lcls: 'left', cond: () => P.base },
      { id: 'RC', kind: 'R', na: 'vcc', pa: [2, -3.1], nb: 'c', pb: [2, -1.5], label: 'R_C', soft: 'dünnes Rohr R_C', lp: [2, -2.3], lnode: 'c', ldx: -0.4, lcls: 'left' },
      { id: 'Q', kind: 'Q', nc: 'c', pc: [2, -0.75], nb: 'b', pb: [0.75, 0], ne: 'gnd', pe: [2, 0.75], pos: [1.5, 0], label: 'Bipolartransistor', soft: 'Ventil (Bipolartransistor)', lnode: 'b', ldx: 0.6, ldz: 0.6 },
      { id: 'C2', kind: 'C', na: 'c', pa: [4.1, -1.1], nb: 'out', pb: [4.9, -1.1], label: 'C_2', soft: 'Gummimembran C_2', lp: [4.5, -1.7], lnode: 'out', ldx: 0, lcls: 'left', memb: n => n.by.C2.i * 400, cond: () => P.c2 },
      { id: 'RL', sym: 'R_L', kind: 'R', na: 'out', pa: [6.5, 0.7], nb: 'gnd', pb: [6.5, 2.7], label: 'Last R_L', soft: 'Lastrohr R_L', lp: [6.5, 1.7], lnode: 'out', ldx: 0.4, cond: () => P.loadOn && P.c2 }
    ],
    schemText: [{ t: 'u_o', at: [6.0, -1.65], c: '#c2410c', cond: () => P.c2 }, { t: 'U_C', at: [3.1, -1.6], c: '#c2410c', cond: () => !P.c2 }, { t: 'u_i', at: [-6.6, -0.55], c: '#1f5fe0', cond: () => P.sig }],
    schemGlow: [{ id: 'RD', at: [-5.7, 0], cond: () => P.c1 === 'direct' }],
    probes: [
      { node: 'b', pt: [-1.2, 0], label: 'U_B', soft: 'Wasserstand an der Basis', cond: () => P.base },
      { node: 'c', pt: [3.2, -1.1], label: 'U_C', soft: 'Wasserstand am Kollektor', dz: 0.5 },
      { node: 'out', pt: [5.8, -1.1], label: 'u_o', soft: 'Wasserstand am Ausgang', dz: 0.4, cond: () => P.c2 },
      { node: 'in', pt: [-6.8, 0], label: 'u_i', soft: 'Wasserstand am Eingang', dz: 0.4, cond: () => P.sig }
    ],
    /* 示波器上画什么：有 C_2 时画 u_o，没有时画集电极电压的变化部分 */
    probe(net, W) { return [W.t, P.sig ? net.v('in') : net.v('b') - (W.qb || 0), P.c2 ? net.v('out') : net.v('c') - (W.qpt ? W.qpt.u : 0)]; },
    loadLine(c, g, net, W) {
      const { X0, Y0, PW, PH, mut, soft } = g, xmax = P.VCC * 1.05, ymax = P.VCC / P.RC * 1.25, X = u => X0 + u / xmax * PW, Y = i => Y0 - i / ymax * PH;
      c.fillText(soft ? 'Ventil-Kennlinie „Fluss–Wasserstand“: Die Schräge ist der Bereich, den das Rohr R_C zulässt' : 'Ausgangskennlinien + Gleichstromlastgerade: Der Q-Punkt liegt nur auf der blauen Linie', X0, 34);
      c.font = '600 24px sans-serif'; c.fillStyle = mut; c.fillText('u_CE / V', X0 + PW - 110, Y0 + 50); c.fillText('i_C / mA', 10, 60);
      for (let u = 0; u <= P.VCC; u += 2) c.fillText(u, X(u) - 8, Y0 + 30);
      for (let k = 1; k * 1e-3 < ymax; k++) c.fillText(k, X0 - 30, Y(k * 1e-3) + 8);
      const bf = P.bf;
      c.lineWidth = 4; c.strokeStyle = mut; [10e-6, 20e-6, 30e-6, 40e-6].forEach(ib => { c.beginPath(); for (let i = 0; i <= 60; i++) { const u = xmax * i / 60, ic = bf * ib * (1 - Math.exp(-u / 0.08)); i ? c.lineTo(X(u), Y(ic)) : c.moveTo(X(u), Y(ic)); } c.stroke(); c.fillStyle = mut; c.fillText(Math.round(ib * 1e6) + ' µA', X(xmax) - 90, Y(bf * ib) - 8); });
      c.lineWidth = 6; c.strokeStyle = '#1f5fe0'; c.beginPath(); c.moveTo(X(0), Y(P.VCC / P.RC)); c.lineTo(X(P.VCC), Y(0)); c.stroke();
      c.font = '700 26px sans-serif'; c.fillStyle = '#1f5fe0'; c.fillText(soft ? 'Grenzlinie des Rohrs R_C' : 'Gleichstromlastgerade U_CE = V_CC − I_C·R_C', X(P.VCC * 0.42), Y(P.VCC / P.RC * 0.62) - 14);
      if (P.c2 && P.loadOn) { const Q = W.qpt, Rac = P.RC * P.RL / (P.RC + P.RL); c.strokeStyle = '#0f766e'; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(X(0), Y(Q.i + Q.u / Rac)); c.lineTo(X(Q.u + Q.i * Rac), Y(0)); c.stroke(); c.setLineDash([]); c.fillStyle = '#0f766e'; c.fillText('Wechselstromlastgerade', X(Q.u * 0.4), Y(Q.i * 1.5)); }
      const u = net.v('c'), i = net.by.Q.ic; c.fillStyle = '#d97706'; c.beginPath(); c.arc(X(u), Y(i), 13, 0, 7); c.fill(); c.fillText('Jetzt', X(u) + 16, Y(i) - 12);
    }
  };
  CircuitLayouts.ce.full = { knob: false, base: true, sig: true, c1: 'cap', c2: true, loadOn: true };   // 电路图"完全体"：这一章最后长成的电路
})();
