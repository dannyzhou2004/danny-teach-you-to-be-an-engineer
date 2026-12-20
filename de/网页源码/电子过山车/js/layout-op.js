/* 第 11 章电路：运放运算电路。反相端在上、同相端在下（和课本一样）。
   P.mode：'inv'（反相比例）| 'sum'（反相求和）| 'sub'（减法）| 'int'（积分）| 'dif'（微分）。 */
(function () {
  const P = { mode: 'inv', R1: 10e3, RF: 100e3, R2: 10e3, C: 10e-9, f: 1000, s1: 'sine', A1: 0.5, o1: 0, s2: 'dc', A2: 0, o2: 0.2, isNew: null };
  const OPEN = 1e12, m = k => () => P.mode === k, has2 = () => P.mode === 'sum' || P.mode === 'sub';
  const wave = (s, A, o, t) => { const ph = (t * P.f) % 1; return o + (s === 'sine' ? A * Math.sin(2 * Math.PI * ph) : s === 'sq' ? A * (Math.cos(2 * Math.PI * ph) >= 0 ? 1 : -1) : s === 'tri' ? A * (1 - 4 * Math.abs(((ph + 0.25) % 1) - 0.5)) : 0); };
  CircuitLayouts.op = {
    listenF: () => P.f,   // "听一听"用的基本频率
    P, vmax: 12, voff: 12, scopeAmp: 6, inGain: 1, wave,
    build(net) {
      net.add({ type: 'V', id: 'V1', a: 'in1', b: 'gnd', v: t => wave(P.s1, P.A1, P.o1, t), Rs: 1, ac: 1 });
      net.add({ type: 'V', id: 'V2', a: 'in2', b: 'gnd', v: t => wave(P.s2, P.A2, P.o2, t), Rs: 1 });
      net.add({ type: 'R', id: 'R1', a: 'in1', b: 'n', R: P.R1 });
      net.add({ type: 'C', id: 'CI', a: 'in1', b: 'n', C: 1e-15, vp: 0 });
      net.add({ type: 'R', id: 'RF', a: 'out', b: 'n', R: P.RF });
      net.add({ type: 'C', id: 'CF', a: 'out', b: 'n', C: 1e-15, vp: 0 });
      net.add({ type: 'R', id: 'R2N', a: 'in2', b: 'n', R: OPEN });
      net.add({ type: 'R', id: 'R2P', a: 'in2', b: 'p', R: OPEN });
      net.add({ type: 'R', id: 'R3', a: 'p', b: 'gnd', R: 0.01 });
      net.add({ type: 'OA', id: 'OA', p: 'p', n: 'n', o: 'out', A: 1e5, Vs: 11, Ro: 75, fp: [10] });
      net.add({ type: 'R', id: 'RL', a: 'out', b: 'gnd', R: 10e3 });
    },
    apply(net) {
      const by = net.by, k = P.mode;
      by.R1.R = k === 'dif' ? OPEN : P.R1; by.CI.C = k === 'dif' ? P.C : 1e-15;
      by.RF.R = k === 'int' ? OPEN : P.RF; by.CF.C = k === 'int' ? P.C : 1e-15;
      by.R2N.R = k === 'sum' ? P.R2 : OPEN; by.R2P.R = k === 'sub' ? P.R1 : OPEN; by.R3.R = k === 'sub' ? P.RF : 0.01;
      by.V2.Rs = has2() ? 1 : OPEN;
    },
    wires: [
      /* 地线 */
      { node: 'gnd', pts: [[-7.5, 2.4], [-7.5, 3.2], [-6, 3.2]], cur: n => -n.by.V1.i },
      { node: 'gnd', pts: [[-6, 2.9], [-6, 3.2]], cur: n => -n.by.V2.i, cond: has2 },
      { node: 'gnd', pts: [[-6, 3.2], [-1.8, 3.2]], cur: n => -n.by.V1.i - (has2() ? n.by.V2.i : 0) },
      { node: 'gnd', pts: [[-1.8, 3.2], [4.2, 3.2]], cur: n => -n.by.RL.i },
      { node: 'gnd', pts: [[4.2, 2.4], [4.2, 3.2]], cur: n => n.by.RL.i },
      { node: 'gnd', pts: [[-1.8, 3.0], [-1.8, 3.2]], cur: n => n.by.R3.i, cond: m('sub') },
      /* 输入 1 */
      { node: 'in1', pts: [[-7.5, 0.4], [-7.5, -0.5], [-5.6, -0.5]], cur: n => n.by.V1.i },
      { node: 'in1', pts: [[-5.6, -0.5], [-5.0, -0.5]], cur: n => n.by.CI.i, cond: m('dif') },
      { node: 'n', pts: [[-4.2, -0.5], [-3.6, -0.5]], cur: n => n.by.CI.i, cond: m('dif') },
      /* 反相端（虚地） */
      { node: 'n', pts: [[-3.6, -0.5], [-3.0, -0.5]], cur: n => n.by.R1.i + n.by.CI.i },
      { node: 'n', pts: [[-3.0, -0.5], [-2.4, -0.5]], cur: n => n.by.R1.i + n.by.CI.i + n.by.R2N.i },
      { node: 'n', pts: [[-2.4, -0.5], [-1, -0.5]], cur: () => 0 },
      { node: 'n', pts: [[-1.4, -1.8], [-2.4, -1.8], [-2.4, -0.5]], cur: n => n.by.RF.i + n.by.CF.i },
      { node: 'n', pts: [[-0.4, -1.8], [-1.4, -1.8]], cur: n => n.by.CF.i, cond: m('int') },
      /* 反馈 → 输出 */
      { node: 'out', pts: [[1.4, -1.8], [0.4, -1.8]], cur: n => n.by.CF.i, cond: m('int') },
      { node: 'out', pts: [[2.6, 0], [2.6, -1.8], [1.4, -1.8]], cur: n => n.by.RF.i + n.by.CF.i },
      { node: 'out', pts: [[1.2, 0], [2.6, 0]], cur: n => n.by.OA.i },
      { node: 'out', pts: [[2.6, 0], [4.2, 0], [4.2, 0.6]], cur: n => n.by.RL.i },
      /* 同相端 */
      { node: 'p', pts: [[-1.8, 0.5], [-1, 0.5]], cur: () => 0 },
      { node: 'p', pts: [[-1.8, 3.2], [-1.8, 0.5]], cur: n => -n.by.R3.i, cond: () => P.mode !== 'sub' },
      { node: 'p', pts: [[-1.8, 1.5], [-1.8, 0.5]], cur: () => 0, cond: m('sub') },
      { node: 'p', pts: [[-3.6, 1.5], [-1.8, 1.5]], cur: n => n.by.R2P.i, cond: m('sub') },
      { node: 'p', pts: [[-1.8, 1.5], [-1.8, 1.9]], cur: n => n.by.R3.i, cond: m('sub') },
      /* 输入 2 */
      { node: 'in2', pts: [[-6, 1.9], [-6, 1.5], [-5.2, 1.5]], cur: n => n.by.V2.i, cond: has2 },
      { node: 'n', pts: [[-3.6, 1.5], [-3.0, 1.5], [-3.0, -0.5]], cur: n => n.by.R2N.i, cond: m('sum') }
    ],
    comps: [
      { id: 'V1', sym: 'u_I1', kind: 'S', na: 'gnd', pa: [-7.5, 2.4], nb: 'in1', pb: [-7.5, 0.4], label: () => has2() ? 'Eingang u_I1' : 'Eingang u_I', soft: () => has2() ? 'Kolben 1' : 'Kolben u_I', lp: [-7.5, 1.4], lnode: 'in1', ldx: -0.6, lcls: 'left' },
      { id: 'V2', sym: 'u_I2', kind: 'S', na: 'gnd', pa: [-6, 2.9], nb: 'in2', pb: [-6, 1.9], label: 'Eingang u_I2', soft: 'Kolben 2', lp: [-6, 2.4], lnode: 'in2', ldx: 0.001, ldz: 1.5, cond: has2 },
      { id: 'R1', sym: 'R_1', kind: 'R', na: 'in1', pa: [-5.6, -0.5], nb: 'n', pb: [-3.6, -0.5], label: 'R_1', soft: 'dünnes Rohr R_1', lp: [-4.6, -1.0], lnode: 'n', ldx: 0.001, cond: () => P.mode !== 'dif' },
      { id: 'CI', sym: 'C', kind: 'C', na: 'in1', pa: [-5.0, -0.5], nb: 'n', pb: [-4.2, -0.5], label: 'Kondensator C', soft: 'Gummimembran C', lp: [-4.6, -1.1], lnode: 'n', ldx: 0, cond: m('dif'), memb: n => n.by.CI.i * 3000 },
      { id: 'RF', sym: 'R_f', kind: 'R', na: 'out', pa: [1.4, -1.8], nb: 'n', pb: [-1.4, -1.8], label: 'R_f', soft: 'Rücklaufrohr R_f', lp: [0, -2.3], lnode: 'n', ldx: 0, cond: () => P.mode !== 'int' },
      { id: 'CF', sym: 'C', kind: 'C', na: 'out', pa: [0.4, -1.8], nb: 'n', pb: [-0.4, -1.8], label: 'Kondensator C', soft: 'Rücklaufmembran C', lp: [0, -2.4], lnode: 'n', ldx: 0, cond: m('int'), memb: n => n.by.CF.i * 3000 },
      { id: 'R2N', sym: 'R_2', kind: 'R', na: 'in2', pa: [-5.2, 1.5], nb: 'n', pb: [-3.6, 1.5], label: 'R_2', soft: 'dünnes Rohr R_2', lp: [-4.4, 1.1], lnode: 'in2', ldx: 0.001, ldz: 1.5, cond: m('sum') },
      { id: 'R2P', sym: 'R_2', kind: 'R', na: 'in2', pa: [-5.2, 1.5], nb: 'p', pb: [-3.6, 1.5], label: 'R_2', soft: 'dünnes Rohr R_2', lp: [-4.4, 1.1], lnode: 'in2', ldx: 0.001, ldz: 1.5, cond: m('sub') },
      { id: 'R3', sym: 'R_3', sside: -1, kind: 'R', na: 'p', pa: [-1.8, 1.9], nb: 'gnd', pb: [-1.8, 3.0], label: 'R_3', soft: 'dünnes Rohr R_3', lp: [-1.8, 2.45], lnode: 'p', ldx: -0.5, lcls: 'left', cond: m('sub') },
      { id: 'OA', kind: 'A', sym: 'A', np: 'p', pp: [-1, 0.5], nn: 'n', pn: [-1, -0.5], no: 'out', po: [1.2, 0], pos: [0, 0], label: 'OPV', soft: 'Superventil', lnode: 'out', ldx: 0.6, ldz: 0.7 },
      { id: 'RL', sym: 'R_L', kind: 'R', na: 'out', pa: [4.2, 0.6], nb: 'gnd', pb: [4.2, 2.4], label: 'Last R_L', soft: 'Lastrohr', lp: [4.2, 1.5], lnode: 'out', ldx: 0.5 }
    ],
    grounds: [[1, 3.2]],
    schemText: [{ t: 'u_O', at: [3.4, -0.45], c: '#c2410c' }, { t: 'u_N', at: [-2.0, -0.95], c: '#0f766e' }],
    probes: [
      { node: 'n', pt: [-2.0, -0.5], label: 'u_N', soft: 'Wasserstand am −-Eingang', dz: 0.35 },
      { node: 'out', pt: [3.4, 0], label: 'u_O', soft: 'Wasserstand am Ausgang', dz: 0.4 },
      { node: 'in1', pt: [-6.6, -0.5], label: 'u_I1', soft: 'Wasserstand von Kolben 1', dz: -0.35 }
    ],
    inLabel: () => P.mode === 'sum' || P.mode === 'sub' ? 'u_I1' : 'u_I', outLabel: () => 'u_O', thirdLabel: () => has2() ? 'u_I2' : '',
    probe(net, W) { return [W.t, net.v('in1'), net.v('out'), net.v('in2')]; }
  };
  CircuitLayouts.op.variants = [{ label: 'Invertierender Verstärker', P: { mode: 'inv' } }, { label: 'Summieren', P: { mode: 'sum' } }, { label: 'Subtrahieren', P: { mode: 'sub' } }, { label: 'Integrieren', P: { mode: 'int' } }, { label: 'Differenzieren', P: { mode: 'dif' } }];   // 电路图"并列对照"
})();
