/* 第 9 章电路：第 5 章的分压式共射放大电路 + 信号源内阻 R_s + 三极管里的两个结电容 C_π、C_μ（一直都在电路里，到高频那一步才画出来）。 */
(function () {
  const P = { VCC: 12, RB1: 33e3, RB2: 10e3, RC: 3e3, RE: 1.2e3, RL: 3e3, RS: 1e3, C1: 10e-6, C2: 10e-6, CE: 100e-6, CPI: 35e-12, CMU: 5e-12, A: 0.01, f: 1000, showJ: false, isNew: null };
  const J = () => P.showJ;
  CircuitLayouts.fr = {
    listenF: () => P.f,   // "听一听"用的基本频率
    P, vmax: 12, inGain: 100, scopeAmp: 4,
    build(net) {
      net.add({ type: 'V', id: 'VCC', a: 'vcc', b: 'gnd', v: () => P.VCC, Rs: 0.05 });
      net.add({ type: 'R', id: 'RB1', a: 'vcc', b: 'b', R: P.RB1 });
      net.add({ type: 'R', id: 'RB2', a: 'b', b: 'gnd', R: P.RB2 });
      net.add({ type: 'R', id: 'RC', a: 'vcc', b: 'c', R: P.RC });
      net.add({ type: 'Q', id: 'Q', c: 'c', b: 'b', e: 'e', Is: 1e-14, bf: 100, br: 1 });
      net.add({ type: 'R', id: 'RE', a: 'e', b: 'gnd', R: P.RE });
      net.add({ type: 'C', id: 'CE', a: 'e', b: 'gnd', C: P.CE, vp: 0 });
      net.add({ type: 'C', id: 'CPI', a: 'b', b: 'e', C: P.CPI, vp: 0 });
      net.add({ type: 'C', id: 'CMU', a: 'b', b: 'c', C: P.CMU, vp: 0 });
      net.add({ type: 'V', id: 'VS', a: 'src', b: 'gnd', v: t => P.A * Math.sin(2 * Math.PI * P.f * t), Rs: 1, ac: 1 });
      net.add({ type: 'R', id: 'RS', a: 'src', b: 'in', R: P.RS });
      net.add({ type: 'C', id: 'C1', a: 'in', b: 'b', C: P.C1, vp: 0 });
      net.add({ type: 'C', id: 'C2', a: 'c', b: 'out', C: P.C2, vp: 0 });
      net.add({ type: 'R', id: 'RL', a: 'out', b: 'gnd', R: P.RL });
    },
    apply(net) { const by = net.by; by.CE.C = P.CE; by.CMU.C = P.CMU; by.CPI.C = P.CPI; by.RS.R = P.RS; by.C1.C = P.C1; by.C2.C = P.C2; by.RL.R = P.RL; },
    wires: [
      { node: 'gnd', pts: [[-8.3, 3.2], [-8.3, 4], [-3, 4]], cur: n => -n.by.VS.i },
      { node: 'gnd', pts: [[-3, 4], [2, 4]], cur: n => -n.by.VS.i + n.by.RB2.i },
      { node: 'gnd', pts: [[2, 4], [3.4, 4]], cur: n => -n.by.VS.i + n.by.RB2.i + n.by.RE.i },
      { node: 'gnd', pts: [[3.4, 4], [6.5, 4]], cur: n => -n.by.VS.i + n.by.RB2.i + n.by.RE.i + n.by.CE.i },
      { node: 'gnd', pts: [[6.5, 4], [8, 4], [8, 1.6]], cur: n => -n.by.VCC.i },
      { node: 'vcc', pts: [[8, -1.6], [8, -4], [2, -4]], cur: n => n.by.VCC.i },
      { node: 'vcc', pts: [[2, -4], [-3, -4], [-3, -3.1]], cur: n => n.by.RB1.i },
      { node: 'vcc', pts: [[2, -4], [2, -3.1]], cur: n => n.by.RC.i },
      { node: 'b', pts: [[-3, -0.9], [-3, 0]], cur: n => n.by.RB1.i },
      { node: 'b', pts: [[-3, 0], [-3, 0.9]], cur: n => n.by.RB2.i },
      { node: 'gnd', pts: [[-3, 3.1], [-3, 4]], cur: n => n.by.RB2.i },
      { node: 'b', pts: [[-3, 0], [0.3, 0]], cur: n => n.by.Q.ib + n.by.CPI.i + n.by.CMU.i },
      { node: 'b', pts: [[0.3, 0], [0.75, 0]], cur: n => n.by.Q.ib },
      { node: 'src', pts: [[-8.3, 0.8], [-8.3, 0], [-7.9, 0]], cur: n => n.by.VS.i },
      { node: 'in', pts: [[-6.5, 0], [-6.1, 0]], cur: n => n.by.RS.i },
      { node: 'b', pts: [[-5.3, 0], [-3, 0]], cur: n => n.by.C1.i },
      { node: 'e', pts: [[2, 0.75], [2, 1.0]], cur: n => n.by.Q.ie },
      { node: 'e', pts: [[2, 1.0], [3.4, 1.0], [3.4, 1.8]], cur: n => n.by.CE.i },
      { node: 'gnd', pts: [[2, 3.1], [2, 4]], cur: n => n.by.RE.i },
      { node: 'gnd', pts: [[3.4, 2.6], [3.4, 4]], cur: n => n.by.CE.i },
      { node: 'c', pts: [[2, -1.5], [2, -1.1]], cur: n => n.by.RC.i },
      { node: 'c', pts: [[2, -1.1], [2, -0.75]], cur: n => n.by.Q.ic },
      { node: 'c', pts: [[2, -1.1], [4.1, -1.1]], cur: n => n.by.C2.i },
      { node: 'out', pts: [[4.9, -1.1], [6.5, -1.1]], cur: n => n.by.C2.i },
      { node: 'out', pts: [[6.5, -1.1], [6.5, 0.7]], cur: n => n.by.RL.i },
      { node: 'gnd', pts: [[6.5, 2.7], [6.5, 4]], cur: n => n.by.RL.i },
      /* 结电容（画出来以后） */
      { node: 'b', pts: [[0.3, 0], [0.3, -0.3]], cur: n => n.by.CMU.i, cond: J },
      { node: 'c', pts: [[0.3, -0.85], [0.3, -1.1], [2, -1.1]], cur: n => -n.by.CMU.i, cond: J },
      { node: 'b', pts: [[0.3, 0], [0.3, 0.3]], cur: n => n.by.CPI.i, cond: J },
      { node: 'e', pts: [[0.3, 0.85], [0.3, 1.0], [2, 1.0]], cur: n => n.by.CPI.i, cond: J }
    ],
    comps: [
      { id: 'VCC', sym: 'V_CC', sub: '12 V', kind: 'V', na: 'gnd', pa: [8, 1.6], nb: 'vcc', pb: [8, -1.6], label: 'V_CC (12 V)', soft: 'große Wasserpumpe V_CC', lp: [8, 0], lnode: 'vcc', ldx: -0.6, lcls: 'left' },
      { id: 'VS', sym: 'u_s', kind: 'S', na: 'gnd', pa: [-8.3, 3.2], nb: 'src', pb: [-8.3, 0.8], label: 'Signalquelle u_s (Frequenz einstellbar)', soft: 'kleiner Kolben u_s (Geschwindigkeit einstellbar)', lp: [-8.3, 2], lnode: 'src', ldx: 0.7 },
      { id: 'RS', sym: 'R_s', kind: 'R', na: 'src', pa: [-7.9, 0], nb: 'in', pb: [-6.5, 0], label: 'R_s (Innenwiderstand der Signalquelle)', soft: 'dünnes Rohr R_s', lp: [-7.2, -0.5], lnode: 'in', ldx: 0, lcls: 'left' },
      { id: 'C1', kind: 'C', na: 'in', pa: [-6.1, 0], nb: 'b', pb: [-5.3, 0], label: 'C_1', soft: 'Gummimembran C_1', lp: [-5.7, -0.6], lnode: 'b', ldx: 0.2, memb: n => n.by.C1.i * 400 },
      { id: 'RB1', sym: 'R_b1', sside: -1, kind: 'R', na: 'vcc', pa: [-3, -3.1], nb: 'b', pb: [-3, -0.9], label: 'R_b1', soft: 'dünnes Rohr R_b1', lp: [-3, -2], lnode: 'b', ldx: -0.4, lcls: 'left' },
      { id: 'RB2', sym: 'R_b2', sside: -1, kind: 'R', na: 'b', pa: [-3, 0.9], nb: 'gnd', pb: [-3, 3.1], label: 'R_b2', soft: 'Ablaufrohr R_b2', lp: [-3, 2], lnode: 'b', ldx: -0.4, lcls: 'left' },
      { id: 'RC', sym: 'R_C', kind: 'R', na: 'vcc', pa: [2, -3.1], nb: 'c', pb: [2, -1.5], label: 'R_C', soft: 'dünnes Rohr R_C', lp: [2, -2.3], lnode: 'c', ldx: -0.4, lcls: 'left' },
      { id: 'Q', kind: 'Q', nc: 'c', pc: [2, -0.75], nb: 'b', pb: [0.75, 0], ne: 'e', pe: [2, 0.75], pos: [1.5, 0], label: 'Transistor', soft: 'Ventil (Transistor)', lnode: 'b', ldx: 0.6, ldz: 0.6 },
      { id: 'RE', sym: 'R_e', sside: -1, kind: 'R', na: 'e', pa: [2, 1.0], nb: 'gnd', pb: [2, 3.1], label: 'R_e', soft: 'dünnes Ausgangsrohr R_e', lp: [2, 2], lnode: 'e', ldx: -0.4, lcls: 'left' },
      { id: 'CE', sym: 'C_e', kind: 'C', na: 'e', pa: [3.4, 1.8], nb: 'gnd', pb: [3.4, 2.6], label: 'C_e (Überbrückungskondensator)', soft: 'Überbrückungsmembran C_e', lp: [3.4, 2.2], lnode: 'e', ldx: 0.5, memb: n => n.by.CE.i * 60 },
      { id: 'CMU', sym: 'C_μ', sside: -1, kind: 'C', na: 'b', pa: [0.3, -0.3], nb: 'c', pb: [0.3, -0.85], label: 'C_μ (Basis-Kollektor-Kapazität)', soft: 'kleine Gummimembran C_μ', lp: [0.3, -0.6], lnode: 'c', ldx: -0.5, lcls: 'left', cond: J, small: true, memb: n => n.by.CMU.i * 2e4 },
      { id: 'CPI', sym: 'C_π', sside: -1, kind: 'C', na: 'b', pa: [0.3, 0.3], nb: 'e', pb: [0.3, 0.85], label: 'C_π (Emitter-Basis-Kapazität)', soft: 'kleine Gummimembran C_π', lp: [0.3, 0.6], lnode: 'e', ldx: -0.5, lcls: 'left', cond: J, small: true, memb: n => n.by.CPI.i * 2e4 },
      { id: 'C2', kind: 'C', na: 'c', pa: [4.1, -1.1], nb: 'out', pb: [4.9, -1.1], label: 'C_2', soft: 'Gummimembran C_2', lp: [4.5, -1.7], lnode: 'out', ldx: 0, lcls: 'left', memb: n => n.by.C2.i * 400 },
      { id: 'RL', sym: 'R_L', kind: 'R', na: 'out', pa: [6.5, 0.7], nb: 'gnd', pb: [6.5, 2.7], label: 'Last R_L', soft: 'Lastrohr R_L', lp: [6.5, 1.7], lnode: 'out', ldx: 0.4 }
    ],
    schemText: [{ t: 'u_o', at: [6.0, -1.65], c: '#c2410c' }],
    probes: [
      { node: 'out', pt: [5.8, -1.1], label: 'u_o', soft: 'Wasserstand am Ausgang', dz: 0.4 },
      { node: 'src', pt: [-8.3, -0.5], label: 'u_s', soft: 'Wasserstand am Kolben', dz: -0.3 }
    ],
    inLabel: () => 'u_s', outLabel: () => 'u_o',
    probe(net, W) { return [W.t, net.v('src'), net.v('out')]; },
    /* 频率特性面板：由故事脚本放好 P.bode（曲线数据）、P.show（画到哪）、P.cut（标不标 f_L / f_H） */
    loadLine(c, g, net, W) {
      if (!P.bode) return;
      const ser = [{ d: P.bode, col: '#1d1b19', w: 6 }].concat(P.bode2 ? [{ d: P.bode2, col: '#1f5fe0', w: 4, dash: [12, 8], label: P.bode2Label }] : []);
      Bode.draw(c, g, ser, { f0: 1, f1: 1e8, mark: P.mark ? P.f : null, show: P.show, cut: P.cut });
    }
  };
  CircuitLayouts.fr.full = { showJ: true };   // 电路图"完全体"：这一章最后长成的电路
})();
