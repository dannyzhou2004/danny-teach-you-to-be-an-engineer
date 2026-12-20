/* 第 7 章电路：从直接耦合的单管，长成长尾式差分放大电路，再把长尾换成恒流源。
   P.mode：'one'  只有 T1，发射极接地（直接耦合单管）
           'twin' T1、T2 一模一样，发射极都接地，看两个集电极之差
           'tail' 发射极连在一起，经"长尾"R_e 接 −V_EE
           'cs'   长尾换成恒流源
   输入：VS1 = off1 + s1(t)，VS2 = off2 + s2(t)；P.sig 选信号类型。 */
(function () {
  const P = { mode: 'one', VCC: 12, VEE: 12, RB: 1e3, RC: 10e3, RE: 10e3, ICS: 1.13e-3, RCS: 1e6, bf: 100, off1: 0, off2: 0, sig: 'none', A: 0.01, f: 1000, fs: 150, isNew: null };
  const OPEN = 1e12, two = () => P.mode !== 'one', pair = () => P.mode === 'tail' || P.mode === 'cs', gnded = () => P.mode === 'one' || P.mode === 'twin';
  const sw = t => Math.sin(2 * Math.PI * P.f * t), slow = t => Math.sin(2 * Math.PI * P.fs * t);
  function s1(t) { switch (P.sig) { case 'slow': return P.A * slow(t); case 'dm': return P.A / 2 * sw(t); case 'cm': return P.A * sw(t); case 'mix': return P.A * sw(t); default: return 0; } }
  function s2(t) { switch (P.sig) { case 'dm': return -P.A / 2 * sw(t); case 'cm': return P.A * sw(t); case 'mix': return P.A2 != null ? P.A2 * sw(t) : 0; default: return 0; } }
  CircuitLayouts.diff = {
    P, vmax: 12, voff: 12, get inGain() { return P.scopeInGain || 100; }, scopeAmp: 4, s1, s2,
    build(net) {
      net.add({ type: 'V', id: 'VCC', a: 'vcc', b: 'gnd', v: () => P.VCC, Rs: 0.05 });
      net.add({ type: 'V', id: 'VEE', a: 'gnd', b: 'vee', v: () => P.VEE, Rs: 0.05 });
      net.add({ type: 'V', id: 'VS1', a: 'in1', b: 'gnd', v: t => P.off1 + s1(t), Rs: 1 });
      net.add({ type: 'V', id: 'VS2', a: 'in2', b: 'gnd', v: t => P.off2 + s2(t), Rs: 1 });
      net.add({ type: 'R', id: 'RB1', a: 'in1', b: 'b1', R: P.RB });
      net.add({ type: 'R', id: 'RB2', a: 'in2', b: 'b2', R: P.RB });
      net.add({ type: 'R', id: 'RC1', a: 'vcc', b: 'c1', R: P.RC });
      net.add({ type: 'R', id: 'RC2', a: 'vcc', b: 'c2', R: P.RC });
      net.add({ type: 'Q', id: 'Q1', c: 'c1', b: 'b1', e: 'e', Is: 1e-14, bf: P.bf, br: 1 });
      net.add({ type: 'Q', id: 'Q2', c: 'c2', b: 'b2', e: 'e', Is: 1e-14, bf: P.bf, br: 1 });
      net.add({ type: 'R', id: 'REG', a: 'e', b: 'gnd', R: 0.01 });
      net.add({ type: 'R', id: 'RT', a: 'e', b: 'vee', R: OPEN });
      net.add({ type: 'I', id: 'IT', a: 'e', b: 'vee', I: () => pair() && P.mode === 'cs' ? P.ICS : 0 });
      net.add({ type: 'R', id: 'RTP', a: 'e', b: 'vee', R: OPEN });
    },
    apply(net) {
      const by = net.by; by.Q1.bf = by.Q2.bf = P.bf; by.RC1.R = by.RC2.R = P.RC; by.RB1.R = by.RB2.R = P.RB;
      by.REG.R = gnded() ? 0.01 : OPEN; by.RT.R = P.mode === 'tail' ? P.RE : OPEN; by.RTP.R = P.mode === 'cs' ? P.RCS : OPEN;
      by.VS2.Rs = two() ? 1 : OPEN; by.RB2.R = two() ? P.RB : OPEN; by.RC2.R = two() ? P.RC : OPEN;
    },
    wires: [
      /* 电源 */
      { node: 'vcc', pts: [[9, -3.4], [9, -4], [2.5, -4]], cur: n => n.by.VCC.i },
      { node: 'vcc', pts: [[2.5, -4], [-2.5, -4], [-2.5, -3.1]], cur: n => n.by.RC1.i },
      { node: 'vcc', pts: [[2.5, -4], [2.5, -3.1]], cur: n => n.by.RC2.i, cond: two },
      { node: 'gnd', pts: [[9, -1.2], [9, 0.7]], cur: n => -n.by.VCC.i },
      { node: 'gnd', pts: [[9, 0.7], [9, 2.6]], cur: n => n.by.VEE.i },
      { node: 'gnd', pts: [[9, 0.7], [9.7, 0.7]], cur: n => -n.by.VCC.i - n.by.VEE.i },
      { node: 'vee', pts: [[0, 4.4], [0, 5.2], [9, 5.2], [9, 4.8]], cur: n => n.by.RT.i + n.by.IT.i + n.by.RTP.i, cond: pair },
      /* 左半边 */
      { node: 'in1', pts: [[-7.5, 0.8], [-7.5, 0], [-6.6, 0]], cur: n => n.by.VS1.i },
      { node: 'gnd', pts: [[-7.5, 3.2], [-7.5, 3.8]], cur: n => -n.by.VS1.i },
      { node: 'b1', pts: [[-4.6, 0], [-3.75, 0]], cur: n => n.by.Q1.ib },
      { node: 'c1', pts: [[-2.5, -1.5], [-2.5, -1.1]], cur: n => n.by.RC1.i },
      { node: 'c1', pts: [[-2.5, -1.1], [-2.5, -0.75]], cur: n => n.by.Q1.ic },
      { node: 'c1', pts: [[-2.5, -1.1], [-1.2, -1.1]], cur: () => 0 },
      { node: 'e', pts: [[-2.5, 0.75], [-2.5, 1.5], [0, 1.5]], cur: n => n.by.Q1.ie },
      /* 右半边（镜像） */
      { node: 'in2', pts: [[6.5, 0.8], [6.5, 0], [5.6, 0]], cur: n => n.by.VS2.i, cond: two },
      { node: 'gnd', pts: [[6.5, 3.2], [6.5, 3.8]], cur: n => -n.by.VS2.i, cond: two },
      { node: 'b2', pts: [[4.6, 0], [3.75, 0]], cur: n => n.by.Q2.ib, cond: two },
      { node: 'c2', pts: [[2.5, -1.5], [2.5, -1.1]], cur: n => n.by.RC2.i, cond: two },
      { node: 'c2', pts: [[2.5, -1.1], [2.5, -0.75]], cur: n => n.by.Q2.ic, cond: two },
      { node: 'c2', pts: [[2.5, -1.1], [1.2, -1.1]], cur: () => 0, cond: two },
      { node: 'e', pts: [[2.5, 0.75], [2.5, 1.5], [0, 1.5]], cur: n => n.by.Q2.ie, cond: two },
      /* 尾巴 */
      { node: 'e', pts: [[0, 1.5], [0, 2.0]], cur: n => n.by.Q1.ie + (two() ? n.by.Q2.ie : 0) },
      { node: 'e', pts: [[0, 2.0], [0, 3.0]], cur: n => n.by.REG.i, cond: gnded }
    ],
    comps: [
      { id: 'VCC', sym: 'V_CC', sub: '+12 V', kind: 'V', na: 'gnd', pa: [9, -1.2], nb: 'vcc', pb: [9, -3.4], label: 'V_CC (+12 V)', soft: 'große Pumpe V_CC', lp: [9, -2.3], lnode: 'vcc', ldx: -0.6, lcls: 'left' },
      { id: 'VEE', sym: 'V_EE', sub: '−12 V', kind: 'V', na: 'vee', pa: [9, 4.8], nb: 'gnd', pb: [9, 2.6], label: '−V_EE (−12 V)', soft: 'Absaugpumpe −V_EE (saugt 12 V unter die Wasseroberfläche)', lp: [9, 3.7], lnode: 'gnd', ldx: -0.6, lcls: 'left', cond: pair },
      { id: 'VS1', sym: 'u_I1', kind: 'S', na: 'gnd', pa: [-7.5, 3.2], nb: 'in1', pb: [-7.5, 0.8], label: () => P.mode === 'one' || P.mode === 'twin' ? 'Eingang u_I1 (inkl. ' + P.off1.toFixed(3) + ' V Vorspannung)' : 'Eingang u_I1', soft: 'Kolben u_I1', lp: [-7.5, 2], lnode: 'in1', ldx: 0.7 },
      { id: 'RB1', sym: 'R_b', kind: 'R', na: 'in1', pa: [-6.6, 0], nb: 'b1', pb: [-4.6, 0], label: 'R_b', soft: 'dünnes Rohr R_b', lp: [-5.6, -0.4], lnode: 'b1', ldx: 0, lcls: 'left' },
      { id: 'RC1', sym: 'R_c', sside: -1, kind: 'R', na: 'vcc', pa: [-2.5, -3.1], nb: 'c1', pb: [-2.5, -1.5], label: 'R_c', soft: 'dünnes Rohr R_c', lp: [-2.5, -2.3], lnode: 'c1', ldx: -0.4, lcls: 'left' },
      { id: 'Q1', kind: 'Q', nc: 'c1', pc: [-2.5, -0.75], nb: 'b1', pb: [-3.75, 0], ne: 'e', pe: [-2.5, 0.75], pos: [-3.0, 0], label: 'T1', soft: 'Ventil T1', lnode: 'b1', ldx: 0.6, ldz: 0.6 },
      { id: 'VS2', sym: 'u_I2', kind: 'S', na: 'gnd', pa: [6.5, 3.2], nb: 'in2', pb: [6.5, 0.8], label: () => P.mode === 'twin' ? 'Eingang u_I2 (inkl. ' + P.off2.toFixed(3) + ' V Vorspannung)' : 'Eingang u_I2', soft: 'Kolben u_I2', lp: [6.5, 2], lnode: 'in2', ldx: -0.7, lcls: 'left', cond: two },
      { id: 'RB2', sym: 'R_b', kind: 'R', na: 'in2', pa: [5.6, 0], nb: 'b2', pb: [4.6, 0], label: 'R_b', soft: 'dünnes Rohr R_b', lp: [5.1, -0.4], lnode: 'b2', ldx: 0, lcls: 'left', cond: two },
      { id: 'RC2', sym: 'R_c', kind: 'R', na: 'vcc', pa: [2.5, -3.1], nb: 'c2', pb: [2.5, -1.5], label: 'R_c', soft: 'dünnes Rohr R_c', lp: [2.5, -2.3], lnode: 'c2', ldx: 0.4, cond: two },
      { id: 'Q2', kind: 'Q', nc: 'c2', pc: [2.5, -0.75], nb: 'b2', pb: [3.75, 0], ne: 'e', pe: [2.5, 0.75], pos: [3.0, 0], label: 'T2', soft: 'Ventil T2', lnode: 'b2', ldx: -0.6, ldz: 0.6, lcls: 'left', cond: two },
      { id: 'RT', sym: 'R_e', kind: 'R', na: 'e', pa: [0, 2.0], nb: 'vee', pb: [0, 4.4], label: 'langes Schwanzrohr R_e', soft: 'langes Schwanzrohr R_e', lp: [0, 3.2], lnode: 'e', ldx: 0.4, cond: () => P.mode === 'tail' },
      { id: 'IT', sym: 'I_0', kind: 'I', na: 'e', pa: [0, 2.0], nb: 'vee', pb: [0, 4.4], label: 'Konstantstromquelle I_0', soft: 'Dosierpumpe I_0', lp: [0, 3.2], lnode: 'e', ldx: 0.6, cond: () => P.mode === 'cs' }
    ],
    grounds: [[9.7, 0.7], [-7.5, 3.8], { at: [6.5, 3.8], cond: two }, { at: [0, 3.0], cond: gnded }],
    schemText: [{ t: 'u_O1', at: [-1.0, -1.55], c: '#c2410c' }, { t: 'u_O2', at: [1.0, -1.55], c: '#c2410c', cond: two }],
    probes: [
      { node: 'c1', pt: [-1.2, -1.1], label: 'U_C1', soft: 'Wasserstand am Kollektor von T1', dz: -0.3 },
      { node: 'c2', pt: [1.2, -1.1], label: 'U_C2', soft: 'Wasserstand am Kollektor von T2', dz: -0.3, cond: two },
      { node: 'e', pt: [0, 1.5], label: 'U_E', soft: 'Wasserstand am Schwanz', dz: 0.4, cond: pair },
      { node: 'in1', pt: [-7.5, 0], label: 'u_I1', soft: 'Wasserstand am linken Eingang', dz: -0.4 },
      { node: 'in2', pt: [6.5, 0], label: 'u_I2', soft: 'Wasserstand am rechten Eingang', dz: -0.4, cond: two }
    ],
    outGain: () => P.scopeOutGain || 1,
    inLabel: () => P.scopeIn || 'u_i', outLabel: () => P.scopeOut || 'u_o',
    probe(net, W) {
      const t = W.ts, m = P.scopeMode || 'one';
      if (m === 'diff') return [W.t, s1(t) - s2(t), (net.v('c1') - net.v('c2')) - (W.q0 ? W.q0.d : 0)];
      if (m === 'cm') return [W.t, (s1(t) + s2(t)) / 2, net.v('c1') - (W.q0 ? W.q0.c1 : 0)];
      return [W.t, s1(t), net.v('c1') - (W.q0 ? W.q0.c1 : 0)];
    }
  };
  CircuitLayouts.diff.full = { mode: 'cs' };   // 电路图"完全体"：这一章最后长成的电路
})();
