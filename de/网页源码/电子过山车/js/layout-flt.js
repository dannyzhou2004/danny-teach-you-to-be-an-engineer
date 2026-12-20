/* 第 12 章电路：滤波。输入 = 300 Hz 的"有用信号" + 3 kHz 的"干扰"。
   P.mode：'rc'（无源 RC 低通）| 'a1'（有源一阶低通：RC + 跟随器）| 'a2'（二阶低通：Sallen-Key）| 'hp'（有源一阶高通）。 */
(function () {
  const P = { mode: 'rc', R: 1.6e3, C: 0.1e-6, Alo: 1, Ahi: 0.5, flo: 300, fhi: 3000, loadOn: false, RL: 1e3, isNew: null };
  const OPEN = 1e12, m = k => () => P.mode === k, act = () => P.mode !== 'rc', lp1 = () => P.mode === 'rc' || P.mode === 'a1';
  CircuitLayouts.flt = {
    listenF: () => P.flo,   // "听一听"用的基本频率
    P, vmax: 2, voff: 3, scopeAmp: 2, inGain: 1,
    build(net) {
      net.add({ type: 'V', id: 'VS', a: 'src', b: 'gnd', v: t => P.Alo * Math.sin(2 * Math.PI * P.flo * t) + P.Ahi * Math.sin(2 * Math.PI * P.fhi * t), Rs: 1, ac: 1 });
      net.add({ type: 'R', id: 'R1', a: 'src', b: 'a', R: P.R });
      net.add({ type: 'C', id: 'CH', a: 'src', b: 'a', C: 1e-15, vp: 0 });
      net.add({ type: 'C', id: 'CA', a: 'a', b: 'gnd', C: P.C, vp: 0 });
      net.add({ type: 'R', id: 'RH', a: 'a', b: 'gnd', R: OPEN });
      net.add({ type: 'R', id: 'R2', a: 'a', b: 'b', R: 0.01 });
      net.add({ type: 'C', id: 'C2', a: 'b', b: 'gnd', C: 1e-15, vp: 0 });
      net.add({ type: 'C', id: 'C1', a: 'a', b: 'out', C: 1e-15, vp: 0 });
      net.add({ type: 'OA', id: 'OA', p: 'b', n: 'out', o: 'out', A: 1e5, Vs: 11, Ro: 75, fp: [10] });
      net.add({ type: 'R', id: 'RLA', a: 'a', b: 'ld', R: 0.01 });
      net.add({ type: 'R', id: 'RLO', a: 'out', b: 'ld', R: OPEN });
      net.add({ type: 'R', id: 'RL', a: 'ld', b: 'gnd', R: OPEN });
    },
    apply(net) {
      const by = net.by, k = P.mode, s = 1 / Math.SQRT2;
      by.R1.R = k === 'hp' ? OPEN : P.R; by.CH.C = k === 'hp' ? P.C : 1e-15;
      by.CA.C = lp1() ? P.C : 1e-15; by.RH.R = k === 'hp' ? P.R : OPEN;
      by.R2.R = k === 'a2' ? P.R : 0.01; by.C2.C = k === 'a2' ? P.C * s : 1e-15; by.C1.C = k === 'a2' ? P.C / s : 1e-15;
      by.OA.Ro = act() ? 75 : OPEN; by.OA.A = act() ? 1e5 : 0;
      by.RLA.R = act() ? OPEN : 0.01; by.RLO.R = act() ? 0.01 : OPEN; by.RL.R = P.loadOn ? P.RL : OPEN;
    },
    outNode: () => act() ? 'out' : 'a',
    wires: [
      { node: 'gnd', pts: [[-8, 2.4], [-8, 3.2], [-4.6, 3.2]], cur: n => -n.by.VS.i },
      { node: 'gnd', pts: [[-4.6, 3.2], [3.4, 3.2]], cur: n => n.by.RL.i + n.by.C2.i },
      { node: 'gnd', pts: [[3.4, 2.4], [3.4, 3.2]], cur: n => n.by.RL.i, cond: () => P.loadOn },
      { node: 'gnd', pts: [[-4.6, 1.4], [-4.6, 3.2]], cur: n => n.by.CA.i, cond: lp1 },
      { node: 'gnd', pts: [[-4.6, 2.4], [-4.6, 3.2]], cur: n => n.by.RH.i, cond: m('hp') },
      { node: 'gnd', pts: [[-1.8, 2.4], [-1.8, 3.2]], cur: n => n.by.C2.i, cond: m('a2') },
      { node: 'src', pts: [[-8, 0.4], [-8, -0.5], [-7.2, -0.5]], cur: n => n.by.VS.i },
      { node: 'src', pts: [[-7.2, -0.5], [-6.8, -0.5]], cur: n => n.by.CH.i, cond: m('hp') },
      { node: 'a', pts: [[-6.0, -0.5], [-5.6, -0.5]], cur: n => n.by.CH.i, cond: m('hp') },
      { node: 'a', pts: [[-5.6, -0.5], [-4.6, -0.5]], cur: n => n.by.R1.i + n.by.CH.i },
      { node: 'a', pts: [[-4.6, -0.5], [-4.6, 0.6]], cur: n => n.by.CA.i, cond: lp1 },
      { node: 'a', pts: [[-4.6, -0.5], [-4.6, 0.6]], cur: n => n.by.RH.i, cond: m('hp') },
      /* 无源：直接拉到负载 */
      { node: 'a', pts: [[-4.6, -0.5], [3.4, -0.5], [3.4, 0.6]], cur: n => n.by.RLA.i, cond: m('rc') },
      /* 有源一阶 / 高通：a 直接接运放 + 端 */
      { node: 'a', pts: [[-4.6, -0.5], [-1, -0.5]], cur: () => 0, cond: () => P.mode === 'a1' || P.mode === 'hp' },
      /* 二阶 */
      { node: 'a', pts: [[-4.6, -0.5], [-4.0, -0.5]], cur: n => n.by.R2.i, cond: m('a2') },
      { node: 'b', pts: [[-2.4, -0.5], [-1, -0.5]], cur: () => 0, cond: m('a2') },
      { node: 'b', pts: [[-1.8, -0.5], [-1.8, 1.6]], cur: n => n.by.C2.i, cond: m('a2') },
      { node: 'a', pts: [[-4.6, -0.5], [-4.6, -1.8], [-2.0, -1.8]], cur: n => n.by.C1.i, cond: m('a2') },
      { node: 'out', pts: [[-1.2, -1.8], [1.8, -1.8], [1.8, 0]], cur: n => -n.by.C1.i, cond: m('a2') },
      /* 运放输出、跟随反馈、负载 */
      { node: 'out', pts: [[1.2, 0], [1.8, 0]], cur: n => n.by.OA.i, cond: act },
      { node: 'out', pts: [[1.8, 0], [1.8, 1.2], [-1.6, 1.2], [-1.6, 0.5], [-1, 0.5]], cur: () => 0, cond: act },
      { node: 'out', pts: [[1.8, 0], [3.4, 0], [3.4, 0.6]], cur: n => n.by.RLO.i, cond: act }
    ],
    comps: [
      { id: 'VS', sym: 'u_I', kind: 'S', na: 'gnd', pa: [-8, 2.4], nb: 'src', pb: [-8, 0.4], label: 'Eingang: 300 Hz Nutzsignal + 3 kHz Störung', soft: 'Kolben: langsames Schwanken + schnelles Zittern', lp: [-8, 1.4], lnode: 'src', ldx: -0.6, lcls: 'left', sub: '300 Hz + 3 kHz' },
      { id: 'R1', sym: 'R', kind: 'R', na: 'src', pa: [-7.2, -0.5], nb: 'a', pb: [-5.6, -0.5], label: 'R', soft: 'dünnes Rohr R', lp: [-6.4, -1.0], lnode: 'a', ldx: 0, cond: () => P.mode !== 'hp' },
      { id: 'CH', sym: 'C', kind: 'C', na: 'src', pa: [-6.8, -0.5], nb: 'a', pb: [-6.0, -0.5], label: 'C (in Reihe im Signalweg)', soft: 'Gummimembran C', lp: [-6.4, -1.1], lnode: 'a', ldx: 0, cond: m('hp'), memb: n => n.by.CH.i * 300 },
      { id: 'CA', sym: 'C', sside: -1, kind: 'C', na: 'a', pa: [-4.6, 0.6], nb: 'gnd', pb: [-4.6, 1.4], label: 'C (gegen Masse)', soft: 'Gummimembran C (zum Behälter)', lp: [-4.6, 1.0], lnode: 'a', ldx: -0.5, lcls: 'left', cond: lp1, memb: n => n.by.CA.i * 300 },
      { id: 'RH', sym: 'R', sside: -1, kind: 'R', na: 'a', pa: [-4.6, 0.6], nb: 'gnd', pb: [-4.6, 2.4], label: 'R (gegen Masse)', soft: 'dünnes Rohr R (zum Behälter)', lp: [-4.6, 1.5], lnode: 'a', ldx: -0.5, lcls: 'left', cond: m('hp') },
      { id: 'R2', sym: 'R', kind: 'R', na: 'a', pa: [-4.0, -0.5], nb: 'b', pb: [-2.4, -0.5], label: 'R', soft: 'dünnes Rohr R', lp: [-3.2, -0.95], lnode: 'b', ldx: 0, cond: m('a2') },
      { id: 'C2', sym: 'C', sside: -1, kind: 'C', na: 'b', pa: [-1.8, 1.6], nb: 'gnd', pb: [-1.8, 2.4], label: 'C_2', soft: 'Gummimembran C_2', lp: [-1.8, 2.0], lnode: 'b', ldx: -0.5, lcls: 'left', cond: m('a2'), memb: n => n.by.C2.i * 300 },
      { id: 'C1', sym: 'C_1', kind: 'C', na: 'a', pa: [-2.0, -1.8], nb: 'out', pb: [-1.2, -1.8], label: 'C_1 (mit dem Ausgang verbunden)', soft: 'Rücklaufmembran C_1', lp: [-1.6, -2.4], lnode: 'out', ldx: 0, cond: m('a2'), memb: n => n.by.C1.i * 300 },
      { id: 'OA', kind: 'A', sym: '', np: 'b', pp: [-1, -0.5], nn: 'out', pn: [-1, 0.5], no: 'out', po: [1.2, 0], pos: [0, 0], label: 'OPV (als Spannungsfolger beschaltet)', soft: 'Superventil', lnode: 'out', ldx: 0.6, ldz: -0.7, cond: act },
      { id: 'RL', sym: 'R_L', kind: 'R', na: 'ld', pa: [3.4, 0.6], nb: 'gnd', pb: [3.4, 2.4], label: 'Last R_L (1 kΩ)', soft: 'Lastrohr', lp: [3.4, 1.5], lnode: 'ld', ldx: 0.5, cond: () => P.loadOn }
    ],
    /* 输出端子：不接负载时导线末端空着，画一个小圆点表示"输出从这里接出去" */
    terms: [{ node: 'a', pt: [3.4, 0.6], label: 'Ausgang u_O', soft: 'Wasserauslass', cond: () => P.mode === 'rc' && !P.loadOn }, { node: 'out', pt: [3.4, 0.6], label: 'Ausgang u_O', soft: 'Wasserauslass', cond: () => P.mode !== 'rc' && !P.loadOn }],
    grounds: [[0, 3.2]],
    schemText: [{ t: 'u_O', at: [2.6, -0.95], c: '#c2410c' }],
    probes: [{ node: 'src', pt: [-7.6, -0.5], label: 'u_I', soft: 'Wasserstand am Kolben', dz: -0.35 }],
    inLabel: () => 'u_I (Signal + Störung)', outLabel: () => 'u_O',
    probe(net, W) { return [W.t, net.v('src'), net.v(CircuitLayouts.flt.outNode())]; },
    loadLine(c, g, net, W) { if (!P.bode) return; Bode.draw(c, g, P.bode, Object.assign({ f0: 10, f1: 1e5, ymax: 1.25, mark: null }, P.bopt || {})); }
  };
  CircuitLayouts.flt.full = { mode: 'a2', loadOn: true };   // 电路图"完全体"：这一章最后长成的电路
})();
