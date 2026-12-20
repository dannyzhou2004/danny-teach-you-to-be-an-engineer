/* 第 15 章电路：直流电源。变压器次级 u_2（50 Hz）→ 整流（半波 / 桥式）→ 电容滤波 → 稳压（稳压管 / 串联型）。
   P.mode：'tr'（直接接负载）| 'hw'（半波）| 'fw'（桥式）| 'cf'（+ 滤波电容）| 'zr'（+ 稳压管）| 'sr'（串联型稳压）。
   桥式整流画成"H"形：左腿 D_3（下）、D_1（上），右腿 D_4（下）、D_2（上），变压器接在两条腿中间。 */
(function () {
  const P = { mode: 'tr', U2: 17, mains: 1, f: 50, C: 1000e-6, RL: 150, isNew: null };
  const OPEN = 1e12, m = k => () => P.mode === k, ge = k => () => ['tr', 'hw', 'fw', 'cf', 'zr', 'sr', 'oa'].indexOf(P.mode) >= ['tr', 'hw', 'fw', 'cf', 'zr', 'sr', 'oa'].indexOf(k);
  const bridge = ge('fw'), filt = ge('cf'), zr = m('zr'), sr = m('sr'), oa = m('oa'), srq = () => P.mode === 'sr' || P.mode === 'oa', dir = () => P.mode === 'tr' || P.mode === 'hw' || P.mode === 'fw' || P.mode === 'cf';
  CircuitLayouts.ps = {
    listenF: 50,   // "听一听"用的基本频率
    P, vmax: 18, voff: 18, scopeAmp: 18, inGain: 1, tsc: 0.02,
    build(net) {
      net.add({ type: 'V', id: 'U2', a: 'a', b: 'b', v: t => P.U2 * P.mains * Math.sin(2 * Math.PI * P.f * t), Rs: 0.5 });
      net.add({ type: 'D', id: 'D1', a: 'a', b: 'p', Is: 1e-9, nd: 1.8 });
      net.add({ type: 'D', id: 'D2', a: 'b', b: 'p', Is: 1e-9, nd: 1.8 });
      net.add({ type: 'D', id: 'D3', a: 'gnd', b: 'a', Is: 1e-9, nd: 1.8 });
      net.add({ type: 'D', id: 'D4', a: 'gnd', b: 'b', Is: 1e-9, nd: 1.8 });
      net.add({ type: 'R', id: 'LA', a: 'a', b: 'p', R: 0.01 });
      net.add({ type: 'R', id: 'LB', a: 'b', b: 'gnd', R: 0.01 });
      net.add({ type: 'C', id: 'C', a: 'p', b: 'gnd', C: 1e-15, vp: 0 });
      net.add({ type: 'R', id: 'RZ', a: 'p', b: 'q', R: OPEN });
      net.add({ type: 'D', id: 'DZ', a: 'gnd', b: 'q', Is: 1e-40, BV: 9.1 });
      net.add({ type: 'R', id: 'LQ', a: 'q', b: 'out', R: OPEN });
      net.add({ type: 'R', id: 'LP', a: 'p', b: 'out', R: 0.01 });
      net.add({ type: 'R', id: 'RZ2', a: 'p', b: 'qb', R: OPEN });
      net.add({ type: 'D', id: 'DZ2', a: 'gnd', b: 'qb', Is: 1e-40, BV: 9.8 });
      net.add({ type: 'Q', id: 'Q', c: 'p', b: 'qb', e: 'out', Is: 1e-13, bf: 100, br: 1 });
      /* 带运放误差放大的串联型稳压：基准 ref → 运放 + 端，输出分压 fb → − 端，运放输出驱动调整管基极 */
      net.add({ type: 'R', id: 'RZ3', a: 'p', b: 'ref', R: OPEN });
      net.add({ type: 'D', id: 'DZ3', a: 'gnd', b: 'ref', Is: 1e-40, BV: 6.0 });
      net.add({ type: 'OA', id: 'OA', p: 'ref', n: 'fb', o: 'qb', A: 0, Vs: 11, Ro: 75, fp: [10] });
      net.add({ type: 'R', id: 'RA', a: 'out', b: 'fb', R: OPEN });
      net.add({ type: 'R', id: 'RB', a: 'fb', b: 'gnd', R: OPEN });
      net.add({ type: 'R', id: 'RL', a: 'out', b: 'gnd', R: P.RL });
    },
    apply(net) {
      const by = net.by, k = P.mode, br = bridge(), on = 1e-9, off = 1e-40;
      by.D1.Is = k === 'tr' ? off : on; by.D2.Is = by.D3.Is = br ? on : off; by.D4.Is = br ? on : off;
      by.LA.R = k === 'tr' ? 0.01 : OPEN; by.LB.R = k === 'tr' || k === 'hw' ? 0.01 : OPEN;
      by.C.C = filt() ? P.C : 1e-15;
      by.RZ.R = zr() ? 47 : OPEN; by.DZ.Is = zr() ? 1e-14 : off; by.LQ.R = zr() ? 0.01 : OPEN; by.LP.R = dir() ? 0.01 : OPEN;
      by.RZ2.R = sr() ? 1e3 : OPEN; by.DZ2.Is = sr() ? 1e-14 : off; by.Q.Is = srq() ? 1e-13 : 1e-40;
      by.RZ3.R = oa() ? 1e3 : OPEN; by.DZ3.Is = oa() ? 1e-14 : off; by.OA.A = oa() ? 1e5 : 0; by.OA.Ro = oa() ? 75 : OPEN; by.RA.R = oa() ? 5e3 : OPEN; by.RB.R = oa() ? 10e3 : OPEN;
      by.RL.R = P.RL;
      /* 故障排查 */
      const f = P.fault; if (f === 'D1') by.D1.Is = off; else if (f === 'C') by.C.C = 1e-15; else if (f === 'RB') by.RB.R = OPEN; else if (f === 'Q') by.Q.Is = off;
      by.DZ3.BV = f === 'DZ3' ? 1e3 : 6.0;
    },
    wires: [
      /* 变压器次级接到两条腿的中点 */
      { node: 'a', pts: [[-4.1, 0], [-5, 0]], cur: n => n.by.U2.i },
      { node: 'b', pts: [[-1.5, 0], [-2.4, 0]], cur: n => -n.by.U2.i },
      { node: 'a', pts: [[-5, 0], [-5, -0.6]], cur: n => n.by.D1.i + n.by.LA.i },
      { node: 'a', pts: [[-5, 0.6], [-5, 0]], cur: n => n.by.D3.i, cond: bridge },
      { node: 'b', pts: [[-1.5, 0], [-1.5, -0.6]], cur: n => n.by.D2.i, cond: bridge },
      { node: 'b', pts: [[-1.5, 0.6], [-1.5, 0]], cur: n => n.by.D4.i, cond: bridge },
      /* 没有二极管时，用导线代替 */
      { node: 'a', pts: [[-5, -0.6], [-5, -2.0]], cur: n => n.by.LA.i, cond: m('tr') },
      { node: 'b', pts: [[-1.5, 0], [-1.5, 2.0]], cur: n => -n.by.LB.i, cond: () => P.mode === 'tr' || P.mode === 'hw' },
      /* 上面的"+"线、下面的地线 */
      { node: 'p', pts: [[-5, -2.0], [-5, -2.6], [-1.5, -2.6]], cur: n => n.by.D1.i + n.by.LA.i },
      { node: 'p', pts: [[-1.5, -2.0], [-1.5, -2.6]], cur: n => n.by.D2.i, cond: bridge },
      { node: 'p', pts: [[-1.5, -2.6], [0.4, -2.6]], cur: n => n.by.D1.i + n.by.D2.i + n.by.LA.i },
      { node: 'gnd', pts: [[-1.5, 2.6], [-5, 2.6], [-5, 2.0]], cur: n => n.by.D3.i, cond: bridge },
      { node: 'gnd', pts: [[-1.5, 2.0], [-1.5, 2.6]], cur: n => n.by.D4.i + n.by.LB.i },
      { node: 'gnd', pts: [[0.4, 2.6], [-1.5, 2.6]], cur: n => n.by.D3.i + n.by.D4.i + n.by.LB.i },
      /* 滤波电容 */
      { node: 'p', pts: [[0.4, -2.6], [0.4, -0.6]], cur: n => n.by.C.i, cond: filt },
      { node: 'gnd', pts: [[0.4, 0.6], [0.4, 2.6]], cur: n => n.by.C.i, cond: filt },
      { node: 'p', pts: [[0.4, -2.6], [1.4, -2.6]], cur: n => n.by.LP.i + n.by.RZ.i + n.by.RZ2.i + n.by.Q.ic },
      { node: 'gnd', pts: [[7.6, 2.6], [0.4, 2.6]], cur: n => n.by.RL.i + n.by.DZ.i * -1 + n.by.DZ2.i * -1 },
      /* 直接到负载 */
      { node: 'p', pts: [[1.4, -2.6], [7.6, -2.6], [7.6, -0.8]], cur: n => n.by.LP.i, cond: dir },
      /* 稳压管稳压 */
      { node: 'q', pts: [[3.0, -2.6], [7.6, -2.6], [7.6, -0.8]], cur: n => n.by.LQ.i, cond: zr },
      { node: 'q', pts: [[3.8, -2.6], [3.8, -0.6]], cur: n => -n.by.DZ.i, cond: zr },
      { node: 'gnd', pts: [[3.8, 0.6], [3.8, 2.6]], cur: n => -n.by.DZ.i, cond: zr },
      /* 串联型稳压 */
      { node: 'p', pts: [[1.4, -2.6], [6.0, -2.6], [6.0, -1.9]], cur: n => n.by.Q.ic + n.by.RZ2.i + n.by.RZ3.i, cond: srq },
      { node: 'p', pts: [[3.8, -2.6], [3.8, -2.3]], cur: n => n.by.RZ2.i, cond: sr },
      { node: 'qb', pts: [[3.8, -1.3], [3.8, -1.2], [4.75, -1.2]], cur: n => n.by.Q.ib, cond: sr },
      { node: 'qb', pts: [[3.8, -1.2], [3.8, -0.6]], cur: n => -n.by.DZ2.i, cond: sr },
      { node: 'gnd', pts: [[3.8, 0.6], [3.8, 2.6]], cur: n => -n.by.DZ2.i, cond: sr },
      { node: 'out', pts: [[6.0, -0.5], [6.0, -0.2], [7.6, -0.2], [7.6, -0.8]], cur: n => n.by.RL.i + n.by.RA.i, cond: srq },
      { node: 'p', pts: [[1.8, -2.6], [1.8, -2.3]], cur: n => n.by.RZ3.i, cond: oa },
      { node: 'ref', pts: [[1.8, -1.3], [1.8, -0.9], [2.4, -0.9]], cur: n => n.by.RZ3.i, cond: oa },
      { node: 'ref', pts: [[1.8, -0.9], [1.8, -0.6]], cur: n => -n.by.DZ3.i, cond: oa },
      { node: 'gnd', pts: [[1.8, 0.6], [1.8, 2.6]], cur: n => -n.by.DZ3.i, cond: oa },
      { node: 'qb', pts: [[4.6, -0.4], [4.6, -1.2], [4.75, -1.2]], cur: n => n.by.OA.i, cond: oa },
      { node: 'out', pts: [[6.8, -0.2], [6.8, 0.2]], cur: n => n.by.RA.i, cond: oa },
      { node: 'fb', pts: [[6.8, 1.2], [6.8, 1.4]], cur: n => n.by.RB.i, cond: oa },
      { node: 'fb', pts: [[6.8, 1.3], [2.2, 1.3], [2.2, 0.1], [2.4, 0.1]], cur: () => 0, cond: oa },
      { node: 'gnd', pts: [[6.8, 2.4], [6.8, 2.6]], cur: n => n.by.RB.i, cond: oa },
      { node: 'gnd', pts: [[7.6, 0.8], [7.6, 2.6]], cur: n => n.by.RL.i }
    ],
    comps: [
      { id: 'U2', sym: 'u_2', sub: 'Sekundärwicklung 50 Hz', kind: 'S', coil: true, na: 'b', pa: [-2.4, 0], nb: 'a', pb: [-4.1, 0], label: () => 'Sekundärwicklung u_2 (Spitzenwert ' + (P.U2 * P.mains).toFixed(1) + ' V, 50 Hz)', soft: 'Sekundärwicklung: die hin- und herdrückende Spirale u_2', lp: [-3.25, 0.7], lnode: 'a', ldx: 0 },
      { id: 'D1', sym: 'D_1', sside: -1, kind: 'D', na: 'a', pa: [-5, -0.6], nb: 'p', pb: [-5, -2.0], label: 'D_1', soft: 'Rückschlagventil D_1', lp: [-5, -1.3], lnode: 'p', ldx: -0.5, lcls: 'left', cond: () => P.mode !== 'tr' },
      { id: 'D2', sym: 'D_2', kind: 'D', na: 'b', pa: [-1.5, -0.6], nb: 'p', pb: [-1.5, -2.0], label: 'D_2', soft: 'Rückschlagventil D_2', lp: [-1.5, -1.3], lnode: 'p', ldx: 0.5, cond: bridge },
      { id: 'D3', sym: 'D_3', sside: -1, kind: 'D', na: 'gnd', pa: [-5, 2.0], nb: 'a', pb: [-5, 0.6], label: 'D_3', soft: 'Rückschlagventil D_3', lp: [-5, 1.3], lnode: 'a', ldx: -0.5, lcls: 'left', cond: bridge },
      { id: 'D4', sym: 'D_4', kind: 'D', na: 'gnd', pa: [-1.5, 2.0], nb: 'b', pb: [-1.5, 0.6], label: 'D_4', soft: 'Rückschlagventil D_4', lp: [-1.5, 1.3], lnode: 'b', ldx: 0.5, cond: bridge },
      { id: 'C', sym: 'C', kind: 'C', na: 'p', pa: [0.4, -0.6], nb: 'gnd', pb: [0.4, 0.6], label: 'Glättungskondensator C (1000 µF)', soft: 'großer Wassertank C', lp: [0.4, 0], lnode: 'p', ldx: 0.5, cond: filt, memb: n => n.by.C.i * 1.5 },
      { id: 'RZ', sym: 'R', kind: 'R', na: 'p', pa: [1.4, -2.6], nb: 'q', pb: [3.0, -2.6], label: 'Begrenzungswiderstand R (47 Ω)', soft: 'dünnes Rohr R', lp: [2.2, -3.1], lnode: 'q', ldx: 0, cond: zr },
      { id: 'DZ', sym: 'D_Z', zener: true, kind: 'D', na: 'gnd', pa: [3.8, 0.6], nb: 'q', pb: [3.8, -0.6], label: 'Zenerdiode D_Z (9.1 V)', soft: 'Überlaufventil D_Z', lp: [3.8, 0], lnode: 'q', ldx: 0.5, cond: zr },
      { id: 'RZ2', sym: 'R', sside: -1, kind: 'R', na: 'p', pa: [3.8, -2.3], nb: 'qb', pb: [3.8, -1.3], label: 'R (1 kΩ)', soft: 'dünnes Rohr R', lp: [3.8, -1.8], lnode: 'qb', ldx: -0.5, lcls: 'left', cond: sr },
      { id: 'DZ2', sym: 'D_Z', zener: true, sside: -1, kind: 'D', na: 'gnd', pa: [3.8, 0.6], nb: 'qb', pb: [3.8, -0.6], label: 'Zenerdiode D_Z (Referenz 9.8 V)', soft: 'Überlaufventil D_Z (Referenz)', lp: [3.8, 0], lnode: 'qb', ldx: -0.5, lcls: 'left', cond: sr },
      { id: 'Q', kind: 'Q', nc: 'p', pc: [6.0, -1.9], nb: 'qb', pb: [4.75, -1.2], ne: 'out', pe: [6.0, -0.5], pos: [5.5, -1.2], label: 'Stelltransistor T (Emitterfolger)', soft: 'großes Ventil T', lnode: 'qb', ldx: 0.7, ldz: 0.5, cond: srq },
      { id: 'RZ3', sym: 'R', sside: -1, kind: 'R', na: 'p', pa: [1.8, -2.3], nb: 'ref', pb: [1.8, -1.3], label: 'R (1 kΩ)', soft: 'dünnes Rohr R', lp: [1.8, -1.8], lnode: 'ref', ldx: -0.5, lcls: 'left', cond: oa },
      { id: 'DZ3', sym: 'D_Z', zener: true, sside: -1, kind: 'D', na: 'gnd', pa: [1.8, 0.6], nb: 'ref', pb: [1.8, -0.6], label: 'Referenz D_Z (6 V)', soft: 'Überlaufventil (Referenz)', lp: [1.8, 0], lnode: 'ref', ldx: -0.5, lcls: 'left', cond: oa },
      { id: 'OA', kind: 'A', sym: '', np: 'ref', pp: [2.4, -0.9], nn: 'fb', pn: [2.4, 0.1], no: 'qb', po: [4.6, -0.4], pos: [3.4, -0.4], label: 'OPV (Fehlerverstärkung)', soft: 'Superventil (vergleicht)', lnode: 'qb', ldx: 0.4, ldz: 0.8, cond: oa },
      { id: 'RA', sym: 'R_1', kind: 'R', na: 'out', pa: [6.8, 0.2], nb: 'fb', pb: [6.8, 1.2], label: 'R_1 (5 kΩ)', soft: 'dünnes Rohr R_1', lp: [6.8, 0.7], lnode: 'fb', ldx: 0.5, cond: oa },
      { id: 'RB', sym: 'R_2', kind: 'R', na: 'fb', pa: [6.8, 1.4], nb: 'gnd', pb: [6.8, 2.4], label: 'R_2 (10 kΩ)', soft: 'dünnes Rohr R_2', lp: [6.8, 1.9], lnode: 'fb', ldx: 0.5, cond: oa },
      { id: 'RL', sym: 'R_L', kind: 'R', na: 'out', pa: [7.6, -0.8], nb: 'gnd', pb: [7.6, 0.8], label: () => 'Last R_L = ' + P.RL + ' Ω', soft: 'Wasserverbraucher (Last)', lp: [7.6, 0], lnode: 'out', ldx: 0.5 }
    ],
    grounds: [[0.4, 2.6]],
    schemText: [{ t: 'U_O', at: [8.2, -1.1], c: '#c2410c' }],
    probes: [
      { node: 'out', pt: [8.4, -0.8], label: 'U_O', soft: 'Wasserstand am Ausgang', dz: 0 },
      { node: 'p', pt: [0.9, -2.6], label: 'nach Gleichrichter', soft: 'Wasserstand nach Gleichrichter', dz: -0.35, cond: () => P.mode === 'zr' || srq() }
    ],
    inLabel: () => 'u_2 (Transformator)', outLabel: () => 'U_O (an der Last)',
    thirdLabel: () => P.mode === 'zr' || srq() ? 'nach Gleichrichter und Glättung' : '',
    probe(net, W) { return [W.t, net.v('a') - net.v('b'), net.v('out'), net.v('p')]; }
  };
  CircuitLayouts.ps.full = { mode: 'oa' };   // 电路图"完全体"：这一章最后长成的电路
})();
