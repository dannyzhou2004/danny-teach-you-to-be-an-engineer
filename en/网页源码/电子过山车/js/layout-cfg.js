/* 第 6 章电路：同一个分压偏置的三极管，换"哪个极进、哪个极出"——共射 / 共集 / 共基。
   P.cfg：'ce' 共射（基极进、集电极出，C_e 让发射极交流接地）
          'cc' 共集（基极进、发射极出，集电极直接接 V_CC）
          'cb' 共基（发射极进、集电极出，C_b 让基极交流接地）
   P.Rs：信号源内阻；P.RL：负载。 */
(function () {
  const P = { cfg: 'ce', VCC: 12, RB1: 30e3, RB2: 10e3, RE: 1.2e3, RC: 3e3, RL: 3e3, Rs: 50, A: 0.01, f: 1000, bf: 100, isNew: null };
  const OPEN = 1e12, TINY = 1e-15;
  const is = k => () => P.cfg === k, not = k => () => P.cfg !== k;
  CircuitLayouts.cfg = {
    P, vmax: 12, inGain: 100, scopeAmp: 4,
    build(net) {
      net.add({ type: 'V', id: 'VCC', a: 'vcc', b: 'gnd', v: () => P.VCC, Rs: 0.05 });
      net.add({ type: 'R', id: 'RB1', a: 'vcc', b: 'b', R: P.RB1 });
      net.add({ type: 'R', id: 'RB2', a: 'b', b: 'gnd', R: P.RB2 });
      net.add({ type: 'R', id: 'RC', a: 'vcc', b: 'c', R: P.RC });
      net.add({ type: 'Q', id: 'Q', c: 'c', b: 'b', e: 'e', Is: 1e-14, bf: P.bf, br: 1 });
      net.add({ type: 'R', id: 'RE', a: 'e', b: 'gnd', R: P.RE });
      net.add({ type: 'C', id: 'CE', a: 'e', b: 'gnd', C: TINY, vp: 0 });
      net.add({ type: 'C', id: 'CB', a: 'b', b: 'gnd', C: TINY, vp: 0 });
      net.add({ type: 'V', id: 'VS', a: 'in', b: 'gnd', v: t => P.A * Math.sin(2 * Math.PI * P.f * t), Rs: P.Rs });
      net.add({ type: 'C', id: 'C1', a: 'in', b: 'b', C: 10e-6, vp: 0 });
      net.add({ type: 'V', id: 'VS2', a: 'in2', b: 'gnd', v: t => P.A * Math.sin(2 * Math.PI * P.f * t), Rs: OPEN });
      net.add({ type: 'C', id: 'C1B', a: 'in2', b: 'e', C: TINY, vp: 0 });
      net.add({ type: 'C', id: 'C2', a: 'c', b: 'out', C: 10e-6, vp: 0 });
      net.add({ type: 'C', id: 'C2E', a: 'e', b: 'out', C: TINY, vp: 0 });
      net.add({ type: 'R', id: 'RL', a: 'out', b: 'gnd', R: P.RL });
    },
    apply(net) {
      const by = net.by, k = P.cfg;
      by.RC.R = k === 'cc' ? 0.01 : P.RC; by.RL.R = P.RL; by.Q.bf = P.bf;
      by.CE.C = k === 'ce' ? 100e-6 : TINY; by.CB.C = k === 'cb' ? 100e-6 : TINY;
      by.VS.Rs = k !== 'cb' ? P.Rs : OPEN; by.C1.C = k !== 'cb' ? 10e-6 : TINY;
      by.VS2.Rs = k === 'cb' ? P.Rs : OPEN; by.C1B.C = k === 'cb' ? 100e-6 : TINY;
      by.C2.C = k !== 'cc' ? 10e-6 : TINY; by.C2E.C = k === 'cc' ? 100e-6 : TINY;
    },
    inNode: () => P.cfg === 'cb' ? 'in2' : 'in',
    wires: [
      /* 地线（从左到右汇流） */
      { node: 'gnd', pts: [[-7.5, 3.2], [-7.5, 4], [-3, 4]], cur: n => -n.by.VS.i, cond: not('cb') },
      { node: 'gnd', pts: [[-3, 4], [-2, 4]], cur: n => -n.by.VS.i + n.by.RB2.i },
      { node: 'gnd', pts: [[-2, 4], [0.2, 4]], cur: n => -n.by.VS.i + n.by.RB2.i + n.by.CB.i },
      { node: 'gnd', pts: [[0.2, 4], [2, 4]], cur: n => -n.by.VS.i + n.by.RB2.i + n.by.CB.i - n.by.VS2.i },
      { node: 'gnd', pts: [[2, 4], [3.4, 4]], cur: n => -n.by.VS.i + n.by.RB2.i + n.by.CB.i - n.by.VS2.i + n.by.RE.i },
      { node: 'gnd', pts: [[3.4, 4], [6.5, 4]], cur: n => -n.by.VS.i + n.by.RB2.i + n.by.CB.i - n.by.VS2.i + n.by.RE.i + n.by.CE.i },
      { node: 'gnd', pts: [[6.5, 4], [8, 4], [8, 1.6]], cur: n => n.by.VCC.i },
      /* V_CC 线 */
      { node: 'vcc', pts: [[8, -1.6], [8, -4], [2, -4]], cur: n => n.by.VCC.i },
      { node: 'vcc', pts: [[2, -4], [-3, -4], [-3, -3.1]], cur: n => n.by.RB1.i },
      { node: 'vcc', pts: [[2, -4], [2, -3.1]], cur: n => n.by.RC.i },
      { node: 'vcc', pts: [[2, -3.1], [2, -1.5]], cur: n => n.by.RC.i, cond: is('cc') },
      /* 基极 */
      { node: 'b', pts: [[-3, -0.9], [-3, 0]], cur: n => n.by.RB1.i },
      { node: 'b', pts: [[-3, 0], [-3, 0.9]], cur: n => n.by.RB2.i },
      { node: 'gnd', pts: [[-3, 3.1], [-3, 4]], cur: n => n.by.RB2.i },
      { node: 'b', pts: [[-3, 0], [-2, 0]], cur: n => n.by.Q.ib + n.by.CB.i },
      { node: 'b', pts: [[-2, 0], [0.75, 0]], cur: n => n.by.Q.ib },
      { node: 'b', pts: [[-2, 0], [-2, 1.8]], cur: n => n.by.CB.i, cond: is('cb') },
      { node: 'gnd', pts: [[-2, 2.6], [-2, 4]], cur: n => n.by.CB.i, cond: is('cb') },
      /* 共射 / 共集 的输入（左边） */
      { node: 'in', pts: [[-7.5, 0.8], [-7.5, 0], [-6.1, 0]], cur: n => n.by.VS.i, cond: not('cb') },
      { node: 'b', pts: [[-5.3, 0], [-3, 0]], cur: n => n.by.C1.i, cond: not('cb') },
      /* 共基 的输入（发射极旁边） */
      { node: 'gnd', pts: [[0.2, 3.4], [0.2, 4]], cur: n => -n.by.VS2.i, cond: is('cb') },
      { node: 'in2', pts: [[0.2, 2.2], [0.2, 1.6], [0.6, 1.6]], cur: n => n.by.VS2.i, cond: is('cb') },
      { node: 'e', pts: [[1.4, 1.6], [1.4, 1.0], [2, 1.0]], cur: n => n.by.C1B.i, cond: is('cb') },
      /* 发射极 */
      { node: 'e', pts: [[2, 0.75], [2, 1.0]], cur: n => n.by.Q.ie },
      { node: 'gnd', pts: [[2, 3.1], [2, 4]], cur: n => n.by.RE.i },
      { node: 'e', pts: [[2, 1.0], [3.4, 1.0], [3.4, 1.8]], cur: n => n.by.CE.i, cond: is('ce') },
      { node: 'gnd', pts: [[3.4, 2.6], [3.4, 4]], cur: n => n.by.CE.i, cond: is('ce') },
      /* 共集 的输出（从发射极） */
      { node: 'e', pts: [[2, 1.0], [4.1, 1.0]], cur: n => n.by.C2E.i, cond: is('cc') },
      { node: 'out', pts: [[4.9, 1.0], [6.5, 1.0], [6.5, 1.3]], cur: n => n.by.C2E.i, cond: is('cc') },
      /* 集电极 */
      { node: 'c', pts: [[2, -1.5], [2, -1.1]], cur: n => n.by.RC.i, cond: not('cc') },
      { node: 'c', pts: [[2, -1.1], [2, -0.75]], cur: n => n.by.Q.ic },
      { node: 'vcc', pts: [[2, -1.5], [2, -1.1]], cur: n => n.by.RC.i, cond: is('cc') },
      { node: 'c', pts: [[2, -1.1], [4.1, -1.1]], cur: n => n.by.C2.i, cond: not('cc') },
      { node: 'out', pts: [[4.9, -1.1], [6.5, -1.1], [6.5, 1.3]], cur: n => n.by.C2.i, cond: not('cc') },
      { node: 'gnd', pts: [[6.5, 3.1], [6.5, 4]], cur: n => n.by.RL.i }
    ],
    comps: [
      { id: 'VCC', sym: 'V_CC', sub: '12 V', kind: 'V', na: 'gnd', pa: [8, 1.6], nb: 'vcc', pb: [8, -1.6], label: 'V_CC (12 V)', soft: 'Big pump V_CC', lp: [8, 0], lnode: 'vcc', ldx: -0.6, lcls: 'left' },
      { id: 'VS', sym: 'u_s', kind: 'S', na: 'gnd', pa: [-7.5, 3.2], nb: 'in', pb: [-7.5, 0.8], label: () => 'Signal source u_s (source resistance ' + fr(P.Rs) + ')', soft: 'Small piston u_s', lp: [-7.5, 2], lnode: 'in', ldx: 0.7, cond: not('cb') },
      { id: 'C1', kind: 'C', na: 'in', pa: [-6.1, 0], nb: 'b', pb: [-5.3, 0], label: 'C_1', soft: 'Rubber membrane C_1', lp: [-5.7, -0.6], lnode: 'b', ldx: 0, lcls: 'left', cond: not('cb') },
      { id: 'RB1', sym: 'R_b1', sside: -1, kind: 'R', na: 'vcc', pa: [-3, -3.1], nb: 'b', pb: [-3, -0.9], label: 'R_b1', soft: 'Narrow tube R_b1', lp: [-3, -2], lnode: 'b', ldx: -0.4, lcls: 'left' },
      { id: 'RB2', sym: 'R_b2', sside: -1, kind: 'R', na: 'b', pa: [-3, 0.9], nb: 'gnd', pb: [-3, 3.1], label: 'R_b2', soft: 'Narrow tube R_b2', lp: [-3, 2], lnode: 'b', ldx: -0.4, lcls: 'left' },
      { id: 'CB', sym: 'C_b', sside: -1, kind: 'C', na: 'b', pa: [-2, 1.8], nb: 'gnd', pb: [-2, 2.6], label: 'C_b', soft: 'Rubber membrane C_b', lp: [-2, 2.2], lnode: 'b', ldx: -0.4, lcls: 'left', cond: is('cb') },
      { id: 'RC', sym: 'R_C', kind: 'R', na: 'vcc', pa: [2, -3.1], nb: 'c', pb: [2, -1.5], label: 'R_C', soft: 'Narrow tube R_C', lp: [2, -2.3], lnode: 'c', ldx: -0.4, lcls: 'left', cond: not('cc') },
      { id: 'Q', kind: 'Q', nc: 'c', pc: [2, -0.75], nb: 'b', pb: [0.75, 0], ne: 'e', pe: [2, 0.75], pos: [1.5, 0], label: 'Transistor', soft: 'Valve (transistor)', lnode: 'b', ldx: 0.6, ldz: 0.6 },
      { id: 'RE', sym: 'R_e', sside: 1, kind: 'R', na: 'e', pa: [2, 1.0], nb: 'gnd', pb: [2, 3.1], label: 'R_e', soft: 'Outlet tube R_e', lp: [2, 2.1], lnode: 'e', ldx: 0.4 },
      { id: 'CE', sym: 'C_e', kind: 'C', na: 'e', pa: [3.4, 1.8], nb: 'gnd', pb: [3.4, 2.6], label: 'C_e', soft: 'Bypass membrane C_e', lp: [3.4, 2.2], lnode: 'e', ldx: 0.5, cond: is('ce') },
      { id: 'VS2', sym: 'u_s', kind: 'S', na: 'gnd', pa: [0.2, 3.4], nb: 'in2', pb: [0.2, 2.2], label: () => 'Signal source u_s (source resistance ' + fr(P.Rs) + ')', soft: 'Small piston u_s', lp: [0.2, 2.8], lnode: 'in2', ldx: -0.7, lcls: 'left', cond: is('cb') },
      { id: 'C1B', sym: 'C_1', kind: 'C', na: 'in2', pa: [0.6, 1.6], nb: 'e', pb: [1.4, 1.6], label: 'C_1', soft: 'Rubber membrane C_1', lp: [1.0, 2.1], lnode: 'e', ldx: 0, lcls: 'below', cond: is('cb') },
      { id: 'C2', sym: 'C_2', kind: 'C', na: 'c', pa: [4.1, -1.1], nb: 'out', pb: [4.9, -1.1], label: 'C_2', soft: 'Rubber membrane C_2', lp: [4.5, -1.7], lnode: 'out', ldx: 0, lcls: 'left', cond: not('cc') },
      { id: 'C2E', sym: 'C_2', kind: 'C', na: 'e', pa: [4.1, 1.0], nb: 'out', pb: [4.9, 1.0], label: 'C_2', soft: 'Rubber membrane C_2', lp: [4.5, 0.4], lnode: 'out', ldx: 0, lcls: 'left', cond: is('cc') },
      { id: 'RL', sym: 'R_L', kind: 'R', na: 'out', pa: [6.5, 1.3], nb: 'gnd', pb: [6.5, 3.1], label: () => 'Load R_L (' + fr(P.RL) + ')', soft: 'Load tube R_L', lp: [6.5, 2.2], lnode: 'out', ldx: 0.4 }
    ],
    schemText: [{ t: 'u_o', at: [6.0, -1.65], c: '#c2410c', cond: not('cc') }, { t: 'u_o', at: [6.0, 0.45], c: '#c2410c', cond: is('cc') }, { t: 'u_i', at: [-6.6, -0.55], c: '#1f5fe0', cond: not('cb') }, { t: 'u_i', at: [-0.5, 1.6], c: '#1f5fe0', cond: is('cb') }],
    probes: [
      { node: 'b', pt: [-1.9, 0], label: 'U_B', soft: 'Water level at the base' },
      { node: 'c', pt: [3.2, -1.1], label: 'U_C', soft: 'Water level at the collector', dz: 0.5, cond: not('cc') },
      { node: 'e', pt: [2.9, 1.0], label: 'U_E', soft: 'Water level at the emitter', dz: 0.5, cond: is('ce') },
      { node: 'out', pt: [5.7, -1.1], label: 'u_o', soft: 'Water level at the output', dz: 0.4, cond: not('cc') },
      { node: 'out', pt: [5.7, 1.0], label: 'u_o', soft: 'Water level at the output', dz: 0.4, cond: is('cc') },
      { node: 'in', pt: [-6.8, 0], label: 'u_i', soft: 'Water level at the input', dz: 0.4, cond: not('cb') }
    ],
    outGain: () => P.cfg === 'cc' ? 100 : 1,
    probe(net, W) { const ui = P.cfg === 'cb' ? net.v('e') - (W.qe || 0) : net.v('in'); return [W.t, ui, net.v('out')]; }
  };
  function fr(r) { return r >= 1e3 ? (r / 1e3).toFixed(r >= 1e4 ? 0 : 1) + ' kΩ' : r.toFixed(0) + ' Ω'; }
  CircuitLayouts.cfg.variants = [{ label: 'Common emitter', P: { cfg: 'ce' } }, { label: 'Common collector', P: { cfg: 'cc' } }, { label: 'Common base', P: { cfg: 'cb' } }];   // 电路图"并列对照"
})();
