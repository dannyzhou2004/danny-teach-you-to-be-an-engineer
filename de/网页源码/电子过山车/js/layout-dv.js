/* 第 5 章电路：从固定偏置长成分压式偏置（射极偏置）。
   div：有没有下偏置电阻 R_b2；re：有没有发射极电阻 R_e（没有时发射极直接接地）；ce：有没有旁路电容 C_e。 */
(function () {
  const P = { VCC: 12, RB1: 560e3, RB2: 10e3, RE: 1.2e3, RC: 3e3, RL: 3e3, A: 0.01, f: 1000, bf: 100, div: false, re: false, ce: false, loadOn: true, isNew: null };
  const OPEN = 1e12;
  CircuitLayouts.dv = {
    P, vmax: 12, inGain: 100, scopeAmp: 4,
    build(net) {
      net.add({ type: 'V', id: 'VCC', a: 'vcc', b: 'gnd', v: () => P.VCC, Rs: 0.05 });
      net.add({ type: 'R', id: 'RB1', a: 'vcc', b: 'b', R: P.RB1 });
      net.add({ type: 'R', id: 'RB2', a: 'b', b: 'gnd', R: OPEN });
      net.add({ type: 'R', id: 'RC', a: 'vcc', b: 'c', R: P.RC });
      net.add({ type: 'Q', id: 'Q', c: 'c', b: 'b', e: 'e', Is: 1e-14, bf: P.bf, br: 1 });
      net.add({ type: 'R', id: 'RE', a: 'e', b: 'gnd', R: 0.01 });
      net.add({ type: 'C', id: 'CE', a: 'e', b: 'gnd', C: 1e-15, vp: 0 });
      net.add({ type: 'V', id: 'VS', a: 'in', b: 'gnd', v: t => P.A * Math.sin(2 * Math.PI * P.f * t), Rs: 50 });
      net.add({ type: 'C', id: 'C1', a: 'in', b: 'b', C: 10e-6, vp: 0 });
      net.add({ type: 'C', id: 'C2', a: 'c', b: 'out', C: 10e-6, vp: 0 });
      net.add({ type: 'R', id: 'RL', a: 'out', b: 'gnd', R: P.RL });
    },
    apply(net) {
      const by = net.by; by.RB1.R = P.RB1; by.RB2.R = P.div ? P.RB2 : OPEN; by.RC.R = P.RC; by.Q.bf = P.bf;
      by.RE.R = P.re ? P.RE : 0.01; by.CE.C = P.re && P.ce ? 100e-6 : 1e-15; by.RL.R = P.loadOn ? P.RL : 1e9;
      /* 故障排查：把某个零件"弄坏" */
      const f = P.fault; if (f === 'RB1') by.RB1.R = OPEN; else if (f === 'RB2') by.RB2.R = OPEN; else if (f === 'RE') by.RE.R = OPEN; else if (f === 'CE') by.CE.C = 1e-15; else if (f === 'RC') by.RC.R = OPEN;
    },
    wires: [
      /* 地线：从左往右，每个接点把电流汇进来 */
      { node: 'gnd', pts: [[-7.5, 3.2], [-7.5, 4], [-3, 4]], cur: n => -n.by.VS.i },
      { node: 'gnd', pts: [[-3, 4], [2, 4]], cur: n => -n.by.VS.i + (P.div ? n.by.RB2.i : 0) },
      { node: 'gnd', pts: [[2, 4], [3.4, 4]], cur: n => -n.by.VS.i + (P.div ? n.by.RB2.i : 0) + (P.re ? n.by.RE.i : n.by.Q.ie) },
      { node: 'gnd', pts: [[3.4, 4], [6.5, 4]], cur: n => -n.by.VS.i + (P.div ? n.by.RB2.i : 0) + n.by.Q.ie },
      { node: 'gnd', pts: [[6.5, 4], [8, 4], [8, 1.6]], cur: n => -n.by.VS.i + (P.div ? n.by.RB2.i : 0) + n.by.Q.ie + (P.loadOn ? n.by.RL.i : 0) },
      /* V_CC 线 */
      { node: 'vcc', pts: [[8, -1.6], [8, -4], [2, -4]], cur: n => n.by.VCC.i },
      { node: 'vcc', pts: [[2, -4], [-3, -4], [-3, -3.1]], cur: n => n.by.RB1.i },
      { node: 'vcc', pts: [[2, -4], [2, -3.1]], cur: n => n.by.RC.i },
      /* 基极 */
      { node: 'b', pts: [[-3, -0.9], [-3, 0]], cur: n => n.by.RB1.i },
      { node: 'b', pts: [[-3, 0], [-3, 0.9]], cur: n => n.by.RB2.i, cond: () => P.div },
      { node: 'gnd', pts: [[-3, 3.1], [-3, 4]], cur: n => n.by.RB2.i, cond: () => P.div },
      { node: 'b', pts: [[-3, 0], [0.75, 0]], cur: n => n.by.Q.ib },
      { node: 'in', pts: [[-7.5, 0.8], [-7.5, 0], [-6.1, 0]], cur: n => n.by.VS.i },
      { node: 'b', pts: [[-5.3, 0], [-3, 0]], cur: n => n.by.C1.i },
      /* 发射极 */
      { node: 'e', pts: [[2, 0.75], [2, 4]], cur: n => n.by.Q.ie, cond: () => !P.re },
      { node: 'e', pts: [[2, 0.75], [2, 1.0]], cur: n => n.by.Q.ie, cond: () => P.re },
      { node: 'e', pts: [[2, 1.0], [3.4, 1.0], [3.4, 1.8]], cur: n => n.by.CE.i, cond: () => P.re && P.ce },
      { node: 'gnd', pts: [[2, 3.1], [2, 4]], cur: n => n.by.RE.i, cond: () => P.re },
      { node: 'gnd', pts: [[3.4, 2.6], [3.4, 4]], cur: n => n.by.CE.i, cond: () => P.re && P.ce },
      /* 集电极、输出 */
      { node: 'c', pts: [[2, -1.5], [2, -1.1]], cur: n => n.by.RC.i },
      { node: 'c', pts: [[2, -1.1], [2, -0.75]], cur: n => n.by.Q.ic },
      { node: 'c', pts: [[2, -1.1], [4.1, -1.1]], cur: n => n.by.C2.i },
      { node: 'out', pts: [[4.9, -1.1], [6.5, -1.1]], cur: n => n.by.C2.i },
      { node: 'out', pts: [[6.5, -1.1], [6.5, 0.7]], cur: n => n.by.RL.i, cond: () => P.loadOn },
      { node: 'gnd', pts: [[6.5, 2.7], [6.5, 4]], cur: n => n.by.RL.i, cond: () => P.loadOn }
    ],
    comps: [
      { id: 'VCC', sym: 'V_CC', sub: '12 V', kind: 'V', na: 'gnd', pa: [8, 1.6], nb: 'vcc', pb: [8, -1.6], label: 'V_CC (12 V)', soft: 'große Pumpe V_CC', lp: [8, 0], lnode: 'vcc', ldx: -0.6, lcls: 'left' },
      { id: 'VS', sym: 'u_s', kind: 'S', na: 'gnd', pa: [-7.5, 3.2], nb: 'in', pb: [-7.5, 0.8], label: 'Signalquelle u_s', soft: 'kleiner Kolben u_s', lp: [-7.5, 2], lnode: 'in', ldx: 0.7 },
      { id: 'C1', kind: 'C', na: 'in', pa: [-6.1, 0], nb: 'b', pb: [-5.3, 0], label: 'C_1', soft: 'Gummimembran C_1', lp: [-5.7, -0.6], lnode: 'b', ldx: 0, lcls: 'left', memb: n => n.by.C1.i * 400 },
      { id: 'RB1', sym: () => P.div ? 'R_b1' : 'R_B', sside: -1, kind: 'R', na: 'vcc', pa: [-3, -3.1], nb: 'b', pb: [-3, -0.9], label: () => P.div ? 'R_b1' : 'R_B', soft: () => P.div ? 'dünnes Rohr R_b1' : 'dünnes Rohr R_B', lp: [-3, -2], lnode: 'b', ldx: -0.4, lcls: 'left' },
      { id: 'RB2', sym: 'R_b2', sside: -1, kind: 'R', na: 'b', pa: [-3, 0.9], nb: 'gnd', pb: [-3, 3.1], label: 'R_b2', soft: 'Ablassrohr R_b2', lp: [-3, 2], lnode: 'b', ldx: -0.4, lcls: 'left', cond: () => P.div },
      { id: 'RC', sym: 'R_C', kind: 'R', na: 'vcc', pa: [2, -3.1], nb: 'c', pb: [2, -1.5], label: 'R_C', soft: 'dünnes Rohr R_C', lp: [2, -2.3], lnode: 'c', ldx: -0.4, lcls: 'left' },
      { id: 'Q', kind: 'Q', nc: 'c', pc: [2, -0.75], nb: 'b', pb: [0.75, 0], ne: 'e', pe: [2, 0.75], pos: [1.5, 0], label: 'Bipolartransistor', soft: 'Ventil (Bipolartransistor)', lnode: 'b', ldx: 0.6, ldz: 0.6 },
      { id: 'RE', sym: 'R_e', sside: -1, kind: 'R', na: 'e', pa: [2, 1.0], nb: 'gnd', pb: [2, 3.1], label: 'R_e', soft: 'Auslassrohr R_e', lp: [2, 2], lnode: 'e', ldx: -0.4, lcls: 'left', cond: () => P.re },
      { id: 'CE', sym: 'C_e', kind: 'C', na: 'e', pa: [3.4, 1.8], nb: 'gnd', pb: [3.4, 2.6], label: 'C_e', soft: 'Überbrückungsmembran C_e', lp: [3.4, 2.2], lnode: 'e', ldx: 0.5, cond: () => P.re && P.ce },
      { id: 'C2', kind: 'C', na: 'c', pa: [4.1, -1.1], nb: 'out', pb: [4.9, -1.1], label: 'C_2', soft: 'Gummimembran C_2', lp: [4.5, -1.7], lnode: 'out', ldx: 0, lcls: 'left', memb: n => n.by.C2.i * 400 },
      { id: 'RL', sym: 'R_L', kind: 'R', na: 'out', pa: [6.5, 0.7], nb: 'gnd', pb: [6.5, 2.7], label: 'Last R_L', soft: 'Lastrohr R_L', lp: [6.5, 1.7], lnode: 'out', ldx: 0.4, cond: () => P.loadOn }
    ],
    schemText: [{ t: 'u_o', at: [6.0, -1.65], c: '#c2410c' }, { t: 'u_i', at: [-6.6, -0.55], c: '#1f5fe0' }, { t: 'U_E', at: [1.0, 1.25], c: '#0f766e', cond: () => P.re }],
    probes: [
      { node: 'b', pt: [-1.2, 0], label: 'U_B', soft: 'Wasserstand an der Basis' },
      { node: 'c', pt: [3.2, -1.1], label: 'U_C', soft: 'Wasserstand am Kollektor', dz: 0.5 },
      { node: 'e', pt: [1.0, 1.0], label: 'U_E', soft: 'Wasserstand am Emitter', dz: 0.5, cond: () => P.re },
      { node: 'out', pt: [5.8, -1.1], label: 'u_o', soft: 'Wasserstand am Ausgang', dz: 0.4 },
      { node: 'in', pt: [-6.8, 0], label: 'u_i', soft: 'Wasserstand am Eingang', dz: 0.4 }
    ],
    outGain: () => P.re && !P.ce ? 100 : 1,
    probe(net, W) { return [W.t, net.v('in'), net.v('out')]; }
  };
  CircuitLayouts.dv.full = { div: true, re: true, ce: true, loadOn: true };   // 电路图"完全体"：这一章最后长成的电路
})();
