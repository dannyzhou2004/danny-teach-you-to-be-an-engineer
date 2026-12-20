/* 第 13 章电路：比较器与振荡器（同一个运放，换不同的接法）。运放 + 端在上、− 端在下。
   P.mode：'cmp'（单门限比较器）| 'sch'（滞回比较器）| 'rel'（RC 方波发生器）| 'wien'（RC 桥式正弦波振荡器）。 */
(function () {
  const P = { mode: 'cmp', ref: 0.5, A: 2, f: 250, noise: 0, R2: 10e3, RF: 100e3, RT: 10e3, CT: 0.1e-6, RW: 10e3, CW: 10e-9, RFA: 15e3, RFB: 10e3, R1: 10e3, dio: false, isNew: null };
  const OPEN = 1e12, m = k => () => P.mode === k, inp = () => P.mode === 'cmp' || P.mode === 'sch', sch = () => P.mode === 'sch' || P.mode === 'rel' || P.mode === 'tri', tri = () => P.mode === 'tri';
  const sig = t => P.A * Math.sin(2 * Math.PI * P.f * t) + P.noise * (Math.sin(2 * Math.PI * P.f * 9.3 * t) + 0.7 * Math.sin(2 * Math.PI * P.f * 15.7 * t + 1));
  CircuitLayouts.osc = {
    P, vmax: 12, voff: 12, scopeAmp: 12, inGain: 1, sig, get hmax() { return P.mode === 'tri' ? 1.2e-6 : Infinity; },   // 两只高增益运放互相驱动：步长大了牛顿迭代会卡住
    build(net) {
      net.add({ type: 'V', id: 'VI', a: 'in', b: 'gnd', v: t => sig(t), Rs: 1 });
      net.add({ type: 'V', id: 'VR', a: 'n', b: 'gnd', v: () => P.mode === 'cmp' ? P.ref : 0, Rs: 1 });
      net.add({ type: 'R', id: 'RIN', a: 'in', b: 'p', R: 0.01 });
      net.add({ type: 'R', id: 'R2I', a: 'in', b: 'p', R: OPEN });
      net.add({ type: 'R', id: 'R2G', a: 'p', b: 'gnd', R: OPEN });
      net.add({ type: 'R', id: 'RF', a: 'out', b: 'p', R: OPEN });
      net.add({ type: 'R', id: 'RT', a: 'out', b: 'n', R: OPEN });
      net.add({ type: 'C', id: 'CT', a: 'n', b: 'gnd', C: 1e-15, vp: 0 });
      /* 文氏桥：串联 RC（out → m → p）+ 并联 RC（p → 地）；负反馈 R_fa + R_fb（并二极管）+ R_1 */
      net.add({ type: 'C', id: 'CS', a: 'out', b: 'm', C: 1e-15, vp: 0 });
      net.add({ type: 'R', id: 'RS', a: 'm', b: 'p', R: OPEN });
      net.add({ type: 'R', id: 'RP', a: 'p', b: 'gnd', R: OPEN });
      net.add({ type: 'C', id: 'CP', a: 'p', b: 'gnd', C: 1e-15, vp: 0 });
      net.add({ type: 'R', id: 'RFA', a: 'out', b: 'j', R: OPEN });
      net.add({ type: 'R', id: 'RFB', a: 'j', b: 'n', R: OPEN });
      net.add({ type: 'D', id: 'D1', a: 'j', b: 'n', Is: 1e-14, nd: 1.6 });
      net.add({ type: 'D', id: 'D2', a: 'n', b: 'j', Is: 1e-14, nd: 1.6 });
      net.add({ type: 'R', id: 'R1', a: 'n', b: 'gnd', R: OPEN });
      net.add({ type: 'OA', id: 'OA', p: 'p', n: 'n', o: 'out', A: 1e5, Vs: 11, Ro: 75, fp: [10] });
      /* 三角波发生器：第二个运放接成积分器（out → R_i → ni，C 从 ot 接回 ni），积分器输出 ot 经 R_2 接回滞回比较器 */
      net.add({ type: 'R', id: 'R2T', a: 'ot', b: 'p', R: OPEN });
      net.add({ type: 'R', id: 'RI', a: 'out', b: 'ni', R: OPEN });
      net.add({ type: 'C', id: 'CI', a: 'ot', b: 'ni', C: 1e-15, vp: 0 });
      net.add({ type: 'OA', id: 'OA2', p: 'gnd', n: 'ni', o: 'ot', A: 0, Vs: 11, Ro: 75, fp: [10] });
      net.add({ type: 'R', id: 'RL', a: 'out', b: 'gnd', R: 10e3 });
    },
    apply(net) {
      const by = net.by, k = P.mode, W = k === 'wien';
      by.VI.Rs = inp() ? 1 : OPEN; by.VR.Rs = inp() || tri() ? 1 : OPEN;
      by.RIN.R = k === 'cmp' ? 0.01 : OPEN; by.R2I.R = k === 'sch' ? P.R2 : OPEN; by.R2G.R = k === 'rel' ? P.R2 : OPEN; by.RF.R = sch() ? P.RF : OPEN;
      by.R2T.R = tri() ? P.R2 : OPEN; by.RI.R = tri() ? 10e3 : OPEN; by.CI.C = tri() ? 0.1e-6 : 1e-15; by.OA2.A = tri() ? 1e5 : 0; by.OA2.Ro = tri() ? 75 : OPEN; by.RL.R = tri() ? OPEN : 10e3;
      by.RT.R = k === 'rel' ? P.RT : OPEN; by.CT.C = k === 'rel' ? P.CT : 1e-15;
      by.CS.C = W ? P.CW : 1e-15; by.RS.R = W ? P.RW : OPEN; by.RP.R = W ? P.RW : OPEN; by.CP.C = W ? P.CW : 1e-15;
      by.RFA.R = W ? P.RFA : OPEN; by.RFB.R = W ? P.RFB : OPEN; by.R1.R = W ? P.R1 : OPEN;
      by.D1.Is = by.D2.Is = W && P.dio ? 1e-14 : 1e-40;
      const fp = W || k === 'tri' ? [10] : [2000]; if (String(by.OA.fp) !== String(fp)) { by.OA.fp = fp; by.OA.st = null; }   // 比较器、方波发生器用快一点的运放（专用比较器芯片翻转更快）
    },
    wires: [
      /* 地线 */
      { node: 'gnd', pts: [[-6, 2.4], [-6, 3.2], [-3.5, 3.2]], cur: n => -n.by.VI.i, cond: inp },
      { node: 'gnd', pts: [[-3.5, 2.4], [-3.5, 3.2]], cur: n => -n.by.VR.i, cond: m('cmp') },
      { node: 'gnd', pts: [[-5.6, 1.6], [-5.6, 3.2], [-4.4, 3.2]], cur: n => n.by.CP.i, cond: m('wien') },
      { node: 'gnd', pts: [[-4.4, 2.2], [-4.4, 3.2], [-4.2, 3.2]], cur: n => n.by.CP.i + n.by.RP.i, cond: m('wien') },
      { node: 'gnd', pts: [[-4.2, 3.2], [-1.8, 3.2]], cur: () => 0, cond: () => P.mode !== 'cmp' },
      { node: 'gnd', pts: [[-3.5, 3.2], [-1.8, 3.2]], cur: () => 0, cond: m('cmp') },
      { node: 'gnd', pts: [[-1.8, 3.2], [4.2, 3.2]], cur: n => -n.by.RL.i },
      { node: 'gnd', pts: [[4.2, 2.4], [4.2, 3.2]], cur: n => n.by.RL.i },
      /* 输入 → + 端 */
      { node: 'in', pts: [[-6, 0.4], [-6, -0.5], [-4.2, -0.5]], cur: n => n.by.VI.i, cond: inp },
      { node: 'p', pts: [[-4.2, -0.5], [-2.6, -0.5]], cur: n => n.by.RIN.i, cond: m('cmp') },
      { node: 'p', pts: [[-2.6, -0.5], [-1, -0.5]], cur: () => 0, cond: () => P.mode !== 'wien' },
      /* 正反馈 R_f（滞回） */
      { node: 'p', pts: [[-2.0, -0.5], [-2.0, -1.8], [-1.4, -1.8]], cur: n => -n.by.RF.i, cond: sch },
      { node: 'out', pts: [[2.8, 0], [2.8, -1.8], [1.4, -1.8]], cur: n => n.by.RF.i, cond: sch },
      { node: 'gnd', pts: [[-4.2, -0.5], [-4.2, 3.2]], cur: n => -n.by.R2G.i, cond: m('rel') },
      /* − 端：参考电压 / 接地 / RC */
      { node: 'n', pts: [[-3.5, 1.0], [-3.5, 0.5], [-1, 0.5]], cur: n => n.by.VR.i, cond: m('cmp') },
      { node: 'n', pts: [[-2.2, 3.2], [-2.2, 0.5], [-1, 0.5]], cur: n => n.by.VR.i, cond: () => P.mode === 'sch' || P.mode === 'tri' },
      { node: 'out', pts: [[2.8, 0], [2.8, 1.6], [2.4, 1.6]], cur: n => n.by.RT.i, cond: m('rel') },
      { node: 'n', pts: [[0.4, 1.6], [-2.2, 1.6], [-2.2, 0.5], [-1, 0.5]], cur: n => n.by.RT.i, cond: m('rel') },
      { node: 'n', pts: [[-2.2, 1.6], [-2.2, 2.2]], cur: n => n.by.CT.i, cond: m('rel') },
      { node: 'gnd', pts: [[-2.2, 3.0], [-2.2, 3.2]], cur: n => n.by.CT.i, cond: m('rel') },
      /* 文氏桥 */
      { node: 'out', pts: [[2.8, 0], [2.8, -2.2], [1.8, -2.2]], cur: n => n.by.CS.i, cond: m('wien') },
      { node: 'm', pts: [[1.0, -2.2], [0.4, -2.2]], cur: n => n.by.CS.i, cond: m('wien') },
      { node: 'p', pts: [[-1.4, -2.2], [-3.2, -2.2], [-3.2, -0.5]], cur: n => n.by.RS.i, cond: m('wien') },
      { node: 'p', pts: [[-3.2, -0.5], [-1, -0.5]], cur: () => 0, cond: m('wien') },
      { node: 'p', pts: [[-3.2, -0.5], [-4.4, -0.5], [-4.4, 0.2]], cur: n => n.by.RP.i + n.by.CP.i, cond: m('wien') },
      { node: 'p', pts: [[-4.4, -0.5], [-5.6, -0.5], [-5.6, 0.8]], cur: n => n.by.CP.i, cond: m('wien') },
      { node: 'out', pts: [[2.8, 0], [2.8, 1.6], [2.6, 1.6]], cur: n => n.by.RFA.i, cond: m('wien') },
      { node: 'j', pts: [[1.2, 1.6], [0.8, 1.6]], cur: n => n.by.RFA.i, cond: m('wien') },
      { node: 'j', pts: [[0.8, 1.6], [0.8, 2.8]], cur: n => n.by.D1.i - n.by.D2.i, cond: () => P.mode === 'wien' && P.dio },
      { node: 'n', pts: [[-1.0, 1.6], [-1.0, 2.8]], cur: n => n.by.D2.i - n.by.D1.i, cond: () => P.mode === 'wien' && P.dio },
      { node: 'n', pts: [[-1.0, 1.6], [-1.8, 1.6], [-1.8, 0.5], [-1, 0.5]], cur: () => 0, cond: m('wien') },
      { node: 'n', pts: [[-1.8, 1.6], [-1.8, 1.9]], cur: n => n.by.R1.i, cond: m('wien') },
      { node: 'gnd', pts: [[-1.8, 3.0], [-1.8, 3.2]], cur: n => n.by.R1.i, cond: m('wien') },
      /* 输出 */
      { node: 'out', pts: [[1.2, 0], [2.8, 0]], cur: n => n.by.OA.i },
      { node: 'out', pts: [[2.8, 0], [4.2, 0], [4.2, 0.6]], cur: n => n.by.RL.i, cond: () => !tri() },
      { node: 'gnd', pts: [[1.8, 3.2], [4.2, 3.2]], cur: () => 0, cond: tri },
      { node: 'out', pts: [[2.8, 0], [2.8, -0.5], [2.9, -0.5]], cur: n => n.by.RI.i, cond: tri },
      { node: 'ni', pts: [[3.9, -0.5], [4.2, -0.5]], cur: () => 0, cond: tri },
      { node: 'ni', pts: [[4.0, -0.5], [4.0, -1.3], [4.8, -1.3]], cur: n => -n.by.CI.i, cond: tri },
      { node: 'ot', pts: [[5.6, -1.3], [6.6, -1.3]], cur: n => -n.by.CI.i, cond: tri },
      { node: 'ot', pts: [[6.4, 0], [6.6, 0], [6.6, -2.6], [-4.2, -2.6], [-4.2, -0.5]], cur: n => n.by.R2T.i, cond: tri },
      { node: 'gnd', pts: [[4.2, 0.5], [4.2, 3.2]], cur: () => 0, cond: tri },
      { node: 'p', pts: [[-2.6, -0.5], [-1, -0.5]], cur: () => 0, cond: tri }
    ],
    comps: [
      { id: 'VI', sym: 'u_I', kind: 'S', na: 'gnd', pa: [-6, 2.4], nb: 'in', pb: [-6, 0.4], label: () => P.noise ? 'Eingang u_I (mit Störung)' : 'Eingang u_I', soft: 'Kolben u_I', lp: [-6, 1.4], lnode: 'in', ldx: -0.6, lcls: 'left', cond: inp },
      { id: 'VR', sym: 'U_REF', sub: () => P.ref.toFixed(1) + ' V', kind: 'V', na: 'gnd', pa: [-3.5, 2.4], nb: 'n', pb: [-3.5, 1.0], label: () => 'Referenzspannung U_REF = ' + P.ref.toFixed(1) + ' V', soft: 'Referenzpegel U_REF', lp: [-3.5, 1.7], lnode: 'n', ldx: 0.5, cond: m('cmp') },
      { id: 'R2I', sym: 'R_2', kind: 'R', na: 'in', pa: [-4.2, -0.5], nb: 'p', pb: [-2.6, -0.5], label: 'R_2', soft: 'dünnes Rohr R_2', lp: [-3.4, -0.95], lnode: 'p', ldx: 0, cond: m('sch') },
      { id: 'R2T', sym: 'R_2', kind: 'R', na: 'ot', pa: [-4.2, -0.5], nb: 'p', pb: [-2.6, -0.5], label: 'R_2', soft: 'dünnes Rohr R_2', lp: [-3.4, -0.95], lnode: 'p', ldx: 0, cond: tri },
      { id: 'RI', sym: 'R', kind: 'R', na: 'out', pa: [2.9, -0.5], nb: 'ni', pb: [3.9, -0.5], label: 'R (Integration)', soft: 'dünnes Rohr R', lp: [3.4, -0.05], lnode: 'ni', ldx: 0, cond: tri },
      { id: 'CI', sym: 'C', kind: 'C', na: 'ot', pa: [5.6, -1.3], nb: 'ni', pb: [4.8, -1.3], label: 'C (Integration)', soft: 'Rücklaufmembran C', lp: [5.2, -1.8], lnode: 'ni', ldx: 0, cond: tri, memb: n => n.by.CI.i * 3000 },
      { id: 'OA2', kind: 'A', sym: '', np: 'gnd', pp: [4.2, 0.5], nn: 'ni', pn: [4.2, -0.5], no: 'ot', po: [6.4, 0], pos: [5.2, 0], swap: () => true, label: 'OPV 2 (Integrierer)', soft: 'Superventil 2', lnode: 'ot', ldx: 0.6, ldz: 0.7, cond: tri },
      { id: 'R2G', sym: 'R_2', kind: 'R', na: 'gnd', pa: [-4.2, -0.5], nb: 'p', pb: [-2.6, -0.5], label: 'R_2', soft: 'dünnes Rohr R_2', lp: [-3.4, -0.95], lnode: 'p', ldx: 0, cond: m('rel') },
      { id: 'RF', sym: 'R_f', kind: 'R', na: 'out', pa: [1.4, -1.8], nb: 'p', pb: [-1.4, -1.8], label: 'R_f (Mitkopplung)', soft: 'Rücklaufrohr R_f (an den +-Anschluss)', lp: [0, -2.3], lnode: 'p', ldx: 0, cond: sch },
      { id: 'RT', sym: 'R', kind: 'R', na: 'out', pa: [2.4, 1.6], nb: 'n', pb: [0.4, 1.6], label: 'R (lädt den Kondensator)', soft: 'dünnes Rohr R', lp: [1.4, 2.0], lnode: 'n', ldx: 0, cond: m('rel') },
      { id: 'CT', sym: 'C', sside: -1, kind: 'C', na: 'n', pa: [-2.2, 2.2], nb: 'gnd', pb: [-2.2, 3.0], label: 'C', soft: 'Gummimembran C', lp: [-2.2, 2.6], lnode: 'n', ldx: -0.5, lcls: 'left', cond: m('rel'), memb: n => n.by.CT.i * 400 },
      { id: 'CS', sym: 'C', kind: 'C', na: 'out', pa: [1.8, -2.2], nb: 'm', pb: [1.0, -2.2], label: 'C (in Reihe)', soft: 'Gummimembran (in Reihe)', lp: [1.4, -2.75], lnode: 'm', ldx: 0, cond: m('wien'), memb: n => n.by.CS.i * 2000 },
      { id: 'RS', sym: 'R', kind: 'R', na: 'm', pa: [0.4, -2.2], nb: 'p', pb: [-1.4, -2.2], label: 'R (in Reihe)', soft: 'dünnes Rohr (in Reihe)', lp: [-0.5, -2.7], lnode: 'p', ldx: 0, cond: m('wien') },
      { id: 'RP', sym: 'R', sside: -1, kind: 'R', na: 'p', pa: [-4.4, 0.2], nb: 'gnd', pb: [-4.4, 2.2], label: 'R (parallel)', soft: 'dünnes Rohr (parallel)', lp: [-4.4, 1.2], lnode: 'p', ldx: 0.5, cond: m('wien') },
      { id: 'CP', sym: 'C', sside: -1, kind: 'C', na: 'p', pa: [-5.6, 0.8], nb: 'gnd', pb: [-5.6, 1.6], label: 'C (parallel)', soft: 'Gummimembran (parallel)', lp: [-5.6, 1.2], lnode: 'p', ldx: -0.5, lcls: 'left', cond: m('wien'), memb: n => n.by.CP.i * 2000 },
      { id: 'RFA', sym: 'R_f', kind: 'R', na: 'out', pa: [2.6, 1.6], nb: 'j', pb: [1.2, 1.6], label: () => 'R_f', soft: 'Rücklaufrohr R_f', lp: [1.9, 1.15], lnode: 'j', ldx: 0, cond: m('wien') },
      { id: 'RFB', sym: "R_f'", kind: 'R', na: 'j', pa: [0.8, 1.6], nb: 'n', pb: [-1.0, 1.6], label: "R_f'", soft: "Rücklaufrohr R_f'", lp: [-0.1, 1.15], lnode: 'n', ldx: 0, cond: m('wien') },
      { id: 'D1', sym: 'D_1', kind: 'D', na: 'j', pa: [0.8, 2.3], nb: 'n', pb: [-1.0, 2.3], label: 'D_1, D_2 (antiparallel, Amplitudenbegrenzung)', soft: 'zwei Einwegventile (Amplitudenbegrenzung)', lp: [-0.1, 2.55], lnode: 'n', ldx: 1.6, cond: () => P.mode === 'wien' && P.dio },
      { id: 'D2', sym: 'D_2', kind: 'D', na: 'n', pa: [-1.0, 2.8], nb: 'j', pb: [0.8, 2.8], label: '', soft: '', lp: [-0.1, 2.8], lnode: 'n', ldx: -0.7, lcls: 'left', cond: () => P.mode === 'wien' && P.dio },
      { id: 'R1', sym: 'R_1', sside: -1, kind: 'R', na: 'n', pa: [-1.8, 1.9], nb: 'gnd', pb: [-1.8, 3.0], label: 'R_1', soft: 'dünnes Rohr R_1', lp: [-1.8, 2.45], lnode: 'n', ldx: -0.5, lcls: 'left', cond: m('wien') },
      { id: 'OA', kind: 'A', sym: '', np: 'p', pp: [-1, -0.5], nn: 'n', pn: [-1, 0.5], no: 'out', po: [1.2, 0], pos: [0, 0], label: () => P.mode === 'cmp' ? 'OPV (offene Schleife = Komparator)' : 'OPV', soft: 'Superventil', lnode: 'out', ldx: 0.6, get ldz() { return P.mode === 'wien' ? -0.9 : 0.7; } },
      { id: 'RL', sym: 'R_L', kind: 'R', na: 'out', pa: [4.2, 0.6], nb: 'gnd', pb: [4.2, 2.4], label: 'Last', soft: 'Lastrohr', lp: [4.2, 1.5], lnode: 'out', ldx: 0.5, cond: () => !tri() }
    ],
    grounds: [[1, 3.2]],
    schemText: [{ t: 'u_O', at: [3.5, -0.45], c: '#c2410c' }, { t: 'u_C', at: [-2.8, 1.25], c: '#1f5fe0', cond: m('rel') }],
    probes: [
      { node: 'p', pt: [-1.6, -0.5], label: 'u_P', soft: 'Wasserstand am +-Eingang', dz: -0.35, cond: () => P.mode !== 'cmp' },
      { node: 'n', pt: [-1.6, 0.5], label: 'u_N', soft: 'Wasserstand am −-Eingang', dz: 0.35, cond: () => P.mode !== 'sch' },
      { node: 'out', pt: [3.5, 0], label: 'u_O', soft: 'Wasserstand am Ausgang', dz: -0.4 }
    ],
    inLabel: () => P.mode === 'tri' ? 'u_O2 (Dreieck)' : P.mode === 'rel' ? 'u_C (Kondensatorspannung)' : P.mode === 'wien' ? 'u_P (zurück an den +-Eingang)' : 'u_I', outLabel: () => 'u_O',
    thirdLabel: () => P.mode === 'cmp' ? 'U_REF' : P.mode === 'sch' ? 'Schwellen ±U_T' : '',
    probe(net, W) { const k = P.mode; return [W.t, k === 'tri' ? net.v('ot') : k === 'rel' ? net.v('n') : k === 'wien' ? net.v('p') : net.v('in'), net.v('out'), k === 'cmp' ? P.ref : k === 'sch' ? (net.v('out') > 0 ? -1 : 1) * 11 * P.R2 / P.RF : 0]; },
    /* 传输特性：横轴 u_I，纵轴 u_O，把最近的轨迹画出来（滞回比较器会画出一个"回线"） */
    loadLine(c, g, net, W) {
      const { X0, Y0, PW, PH, mut, soft } = g, X = u => X0 + (u + 3) / 6 * PW, Y = v => Y0 - (v + 12) / 24 * PH;
      c.fillText(soft ? 'Zusammenhang Eingangspegel – Ausgangspegel' : 'Spannungsübertragungskennlinie: u_O über u_I', X0, 34);
      c.font = '600 24px sans-serif'; c.fillStyle = mut; [-3, -2, -1, 0, 1, 2, 3].forEach(u => c.fillText(u + ' V', X(u) - 18, Y0 + 28)); [-10, 0, 10].forEach(v => c.fillText(v + ' V', X0 - 70, Y(v) + 8));
      c.fillText('u_I →', X0 + PW - 90, Y0 + 54); c.fillText('u_O', 14, 64);
      c.strokeStyle = mut; c.setLineDash([8, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(X(0), 40); c.lineTo(X(0), Y0); c.moveTo(X0, Y(0)); c.lineTo(X0 + PW, Y(0)); c.stroke(); c.setLineDash([]);
      const ut = 11 * P.R2 / P.RF;
      if (P.mode === 'sch') { c.strokeStyle = '#0f9f6e'; c.lineWidth = 3; c.setLineDash([10, 8]); [ut, -ut].forEach(u => { c.beginPath(); c.moveTo(X(u), 44); c.lineTo(X(u), Y0); c.stroke(); }); c.setLineDash([]); c.font = '700 24px sans-serif'; c.fillStyle = '#0f9f6e'; c.fillText('+U_T', X(ut) + 6, 70); c.fillText('−U_T', X(-ut) - 70, 70); }
      if (P.mode === 'cmp') { c.strokeStyle = '#0f9f6e'; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(X(P.ref), 44); c.lineTo(X(P.ref), Y0); c.stroke(); c.setLineDash([]); c.font = '700 24px sans-serif'; c.fillStyle = '#0f9f6e'; c.fillText('U_REF', X(P.ref) + 6, 70); }
      const S = W.scope; c.strokeStyle = '#c2410c'; c.lineWidth = 5; c.beginPath(); S.forEach((s, i) => { const x = X(Math.max(-3, Math.min(3, s[1]))), y = Y(s[2]); if (!i) c.moveTo(x, y); else { if (Math.abs(s[2] - S[i - 1][2]) > 3) c.lineTo(x, Y(S[i - 1][2])); c.lineTo(x, y); } }); c.stroke();   // 输出跳变时画成竖线（在跳变那一刻的 u_I 处）
      if (S.length) { const s = S[S.length - 1]; c.fillStyle = '#d97706'; c.beginPath(); c.arc(X(Math.max(-3, Math.min(3, s[1]))), Y(s[2]), 13, 0, 7); c.fill(); }
    }
  };
  CircuitLayouts.osc.variants = [{ label: 'Komparator', P: { mode: 'cmp' } }, { label: 'Hysterese', P: { mode: 'sch' } }, { label: 'Rechteck', P: { mode: 'rel' } }, { label: 'Dreieck', P: { mode: 'tri' } }, { label: 'Sinus', P: { mode: 'wien', dio: true } }];   // 电路图"并列对照"
})();
