/* 第 8 章电路：镜像电流源 → 共射 + 电阻负载 → 共射 + 有源负载 → 折叠成运放 → 电压跟随器（预告）。
   P.mode：'mirror' | 'cer' | 'cea' | 'opamp' | 'follow'。所有三极管都带厄利效应（V_A = 100 V）。 */
(function () {
  const P = { mode: 'mirror', VCC: 12, RREF: 11.3e3, RL: 4e3, RC: 6e3, RP: 11.3e3, off: 0.65, A: 0.001, f: 1000, sig: 'none', up: 0, un: 0, sweep: 0.3e-3, AOL: 1e5, RLo: 2e3, isNew: null };
  const OPEN = 1e12, VA = 100, m = k => () => P.mode === k, ce = () => P.mode === 'cer' || P.mode === 'cea', tr = () => !op(), op = () => P.mode === 'opamp' || P.mode === 'follow';
  const sw = t => Math.sin(2 * Math.PI * P.f * t);
  const tri = t => { const ph = (t * 120) % 1; return 4 * Math.abs(ph - 0.5) - 1; };   // 三角波，画面约 8 秒一个来回
  CircuitLayouts.opa = {
    P, vmax: 12, voff: 12, get inGain() { return op() ? 1 : 100; }, get scopeAmp() { return op() ? 12 : 4; },
    build(net) {
      net.add({ type: 'V', id: 'VCC', a: 'vcc', b: 'gnd', v: () => P.VCC, Rs: 0.05 });
      net.add({ type: 'R', id: 'RREF', a: 'vcc', b: 'r', R: P.RREF });
      net.add({ type: 'Q', id: 'T0', c: 'r', b: 'r', e: 'gnd', Is: 1e-14, bf: 100, br: 1, VA });
      net.add({ type: 'R', id: 'RLINK', a: 'r', b: 'b', R: 0.01 });
      net.add({ type: 'Q', id: 'T1', c: 'o', b: 'b', e: 'gnd', Is: 1e-14, bf: 100, br: 1, VA });
      net.add({ type: 'R', id: 'RL', a: 'vcc', b: 'o', R: P.RL });
      net.add({ type: 'V', id: 'VS', a: 'in', b: 'gnd', v: t => P.off + (P.sig === 'sine' ? P.A * sw(t) : 0), Rs: 1 });
      net.add({ type: 'R', id: 'RB', a: 'in', b: 'b', R: 1e3 });
      net.add({ type: 'Q', id: 'T2', c: 'pr', b: 'pr', e: 'vcc', Is: 1e-14, bf: 100, br: 1, VA, pnp: true });
      net.add({ type: 'Q', id: 'T3', c: 'o', b: 'pr', e: 'vcc', Is: 1e-14, bf: 100, br: 1, VA, pnp: true });
      net.add({ type: 'R', id: 'RP', a: 'pr', b: 'gnd', R: P.RP });
      net.add({ type: 'OA', id: 'OA', p: 'inp', n: 'inn', o: 'out', A: P.AOL, Vs: 11, Ro: 75 });
      net.add({ type: 'V', id: 'VP', a: 'inp', b: 'gnd', v: t => P.up + (P.sig === 'sweep' ? P.sweep * tri(t) : P.sig === 'big' ? 2 * sw(t) : 0), Rs: 1 });
      net.add({ type: 'V', id: 'VN', a: 'inn', b: 'gnd', v: () => P.un, Rs: 1 });
      net.add({ type: 'R', id: 'RF', a: 'out', b: 'inn', R: OPEN });
      net.add({ type: 'R', id: 'RLO', a: 'out', b: 'gnd', R: P.RLo });
    },
    apply(net) {
      const by = net.by, k = P.mode, M = k === 'mirror', A = k === 'cea';
      by.VCC.Rs = op() ? OPEN : 0.05; by.RREF.R = M ? P.RREF : OPEN; by.RLINK.R = M ? 0.01 : OPEN;
      by.RL.R = M ? P.RL : k === 'cer' ? P.RC : OPEN; by.VS.Rs = ce() ? 1 : OPEN; by.RB.R = ce() ? 1e3 : OPEN; by.RP.R = A ? P.RP : OPEN;
      by.VP.Rs = op() ? 1 : OPEN; by.VN.Rs = k === 'opamp' ? 1 : OPEN; by.RF.R = k === 'follow' ? 0.01 : OPEN; by.RLO.R = op() ? P.RLo : OPEN;
      by.OA.A = op() ? P.AOL : 0;
    },
    wires: [
      /* 电源与地 */
      { node: 'vcc', pts: [[8, -1.6], [8, -4], [4, -4]], cur: n => n.by.VCC.i, cond: tr },
      { node: 'vcc', pts: [[4, -4], [1, -4]], cur: n => n.by.VCC.i - (P.mode === 'cea' ? -n.by.T2.ie : 0), cond: tr },
      { node: 'vcc', pts: [[4, -4], [4, -3.4]], cur: n => -n.by.T2.ie, cond: m('cea') },
      { node: 'vcc', pts: [[1, -4], [-3, -4], [-3, -3.4]], cur: n => n.by.RREF.i, cond: m('mirror') },
      { node: 'vcc', pts: [[1, -4], [1, -3.4]], cur: n => P.mode === 'cea' ? -n.by.T3.ie : n.by.RL.i, cond: tr },
      { node: 'gnd', pts: [[8, 2], [8, 1.6]], cur: n => -n.by.VCC.i, cond: tr },
      { node: 'gnd', pts: [[4, 2], [8, 2]], cur: n => -n.by.VCC.i, cond: tr },
      { node: 'gnd', pts: [[1, 2], [4, 2]], cur: n => -n.by.VCC.i - (P.mode === 'cea' ? n.by.RP.i : 0), cond: tr },
      { node: 'gnd', pts: [[4, 1.6], [4, 2]], cur: n => n.by.RP.i, cond: m('cea') },
      { node: 'gnd', pts: [[-3, 2], [1, 2]], cur: n => (P.mode === 'mirror' ? n.by.T0.ie : 0) - (ce() ? n.by.VS.i : 0), cond: () => P.mode === 'mirror' || ce() },
      { node: 'gnd', pts: [[-5.5, 2], [-3, 2]], cur: n => -n.by.VS.i, cond: ce },
      { node: 'gnd', pts: [[1, 0.75], [1, 2]], cur: n => n.by.T1.ie, cond: tr },
      /* 镜像电流源 */
      { node: 'r', pts: [[-3, -1.5], [-3, -1.1]], cur: n => n.by.RREF.i, cond: m('mirror') },
      { node: 'r', pts: [[-3, -1.1], [-3, -0.75]], cur: n => n.by.T0.ic, cond: m('mirror') },
      { node: 'r', pts: [[-3, -1.1], [-1.2, -1.1], [-1.2, 0]], cur: n => n.by.T0.ib + n.by.T1.ib, cond: m('mirror') },
      { node: 'r', pts: [[-1.2, 0], [-1.75, 0]], cur: n => n.by.T0.ib, cond: m('mirror') },
      { node: 'gnd', pts: [[-3, 0.75], [-3, 2]], cur: n => n.by.T0.ie, cond: m('mirror') },
      { node: 'b', pts: [[-1.2, 0], [-0.25, 0]], cur: n => n.by.T1.ib, cond: tr },
      /* 共射：输入 */
      { node: 'in', pts: [[-5.5, 0.8], [-5.5, 0], [-4.4, 0]], cur: n => n.by.VS.i, cond: ce },
      { node: 'b', pts: [[-2.4, 0], [-1.2, 0]], cur: n => n.by.RB.i, cond: ce },
      /* 输出节点 */
      { node: 'o', pts: [[1, -1.5], [1, -1.1]], cur: n => n.by.RL.i, cond: () => P.mode === 'mirror' || P.mode === 'cer' },
      { node: 'o', pts: [[1, -1.9], [1, -1.1]], cur: n => -n.by.T3.ic, cond: m('cea') },
      { node: 'o', pts: [[1, -1.1], [1, -0.75]], cur: n => n.by.T1.ic, cond: tr },
      { node: 'o', pts: [[1, -1.1], [2.6, -1.1]], cur: () => 0, cond: ce },
      /* PNP 镜像（有源负载）：T2 在右边，两只管子的基极面对面 */
      { node: 'pr', pts: [[4, -1.9], [4, -1.5]], cur: n => -n.by.T2.ic, cond: m('cea') },
      { node: 'pr', pts: [[4, -1.7], [2.5, -1.7], [2.5, -2.65]], cur: n => -(n.by.T2.ib + n.by.T3.ib), cond: m('cea') },
      { node: 'pr', pts: [[2.5, -2.65], [2.75, -2.65]], cur: n => n.by.T2.ib, cond: m('cea') },
      { node: 'pr', pts: [[2.5, -2.65], [2.25, -2.65]], cur: n => n.by.T3.ib, cond: m('cea') },
      /* 运放 */
      { node: 'inp', pts: [[-6, 0.6], [-6, -0.5], [-1, -0.5]], cur: n => n.by.VP.i, cond: op },
      { node: 'gnd', pts: [[-6, 2.6], [-6, 3.2], [4, 3.2]], cur: n => -n.by.VP.i, cond: op },
      { node: 'inn', pts: [[-3.5, 1.4], [-3.5, 0.5], [-1, 0.5]], cur: n => n.by.VN.i, cond: m('opamp') },
      { node: 'gnd', pts: [[-3.5, 2.6], [-3.5, 3.2]], cur: n => -n.by.VN.i, cond: m('opamp') },
      { node: 'out', pts: [[1.2, 0], [4, 0], [4, 0.6]], cur: n => n.by.OA.i, cond: op },
      { node: 'gnd', pts: [[4, 2.4], [4, 3.2]], cur: n => n.by.RLO.i, cond: op },
      { node: 'out', pts: [[2.6, 0], [2.6, 1.4], [-1.8, 1.4], [-1.8, 0.5], [-1, 0.5]], cur: n => n.by.RF.i, cond: m('follow') }
    ],
    comps: [
      { id: 'VCC', sym: 'V_CC', sub: '12 V', kind: 'V', na: 'gnd', pa: [8, 1.6], nb: 'vcc', pb: [8, -1.6], label: 'V_CC (12 V)', soft: 'große Pumpe V_CC', lp: [8, 0], lnode: 'vcc', ldx: -0.6, lcls: 'left', cond: tr },
      { id: 'RREF', sym: 'R', sside: -1, kind: 'R', na: 'vcc', pa: [-3, -3.4], nb: 'r', pb: [-3, -1.5], label: 'R (stellt den Referenzstrom ein)', soft: 'dünnes Rohr R', lp: [-3, -2.4], lnode: 'r', ldx: -0.4, lcls: 'left', cond: m('mirror') },
      { id: 'T0', kind: 'Q', nc: 'r', pc: [-3, -0.75], nb: 'r', pb: [-1.75, 0], ne: 'gnd', pe: [-3, 0.75], pos: [-2.5, 0], label: 'T0 (Basis und Kollektor kurzgeschlossen)', soft: 'Ventil T0', lnode: 'r', ldx: -0.6, lcls: 'left', ldz: 0.6, cond: m('mirror') },
      { id: 'T1', kind: 'Q', nc: 'o', pc: [1, -0.75], nb: 'b', pb: [-0.25, 0], ne: 'gnd', pe: [1, 0.75], pos: [0.5, 0], label: 'T1', soft: 'Ventil T1', lnode: 'b', ldx: 0.6, ldz: 0.6, cond: tr },
      { id: 'RL', sym: () => P.mode === 'mirror' ? 'R_L' : 'R_c', kind: 'R', na: 'vcc', pa: [1, -3.4], nb: 'o', pb: [1, -1.5], label: () => P.mode === 'mirror' ? 'Last R_L' : 'R_c', soft: () => P.mode === 'mirror' ? 'Lastrohr R_L' : 'dünnes Rohr R_c', lp: [1, -2.4], lnode: 'o', ldx: 0.4, cond: () => P.mode === 'mirror' || P.mode === 'cer' },
      { id: 'VS', sym: 'u_I', kind: 'S', na: 'gnd', pa: [-5.5, 2], nb: 'in', pb: [-5.5, 0.8], label: 'Eingang u_I (Gleichspannungsvorspannung + Kleinsignal)', soft: 'Kolben u_I', lp: [-5.5, 1.4], lnode: 'in', ldx: -0.6, lcls: 'left', cond: ce },
      { id: 'RB', sym: 'R_b', kind: 'R', na: 'in', pa: [-4.4, 0], nb: 'b', pb: [-2.4, 0], label: 'R_b', soft: 'dünnes Rohr R_b', lp: [-3.4, -0.4], lnode: 'b', ldx: 0, lcls: 'left', cond: ce },
      { id: 'T2', kind: 'Q', pnp: true, nc: 'pr', pc: [4, -1.9], nb: 'pr', pb: [2.75, -2.65], ne: 'vcc', pe: [4, -3.4], pos: [3.5, -2.65], label: 'T2 (PNP, als Diode geschaltet)', soft: 'Ventil T2', lnode: 'pr', ldx: 0.7, cond: m('cea') },
      { id: 'T3', kind: 'Q', pnp: true, nc: 'o', pc: [1, -1.9], nb: 'pr', pb: [2.25, -2.65], ne: 'vcc', pe: [1, -3.4], pos: [1.5, -2.65], label: 'T3 (PNP-Spiegel = aktive Last)', soft: 'Ventil T3 (aktive Last)', lnode: 'o', ldx: -0.7, lcls: 'left', cond: m('cea') },
      { id: 'RP', sym: 'R', kind: 'R', na: 'pr', pa: [4, -1.5], nb: 'gnd', pb: [4, 1.6], label: 'R (stellt den Referenzstrom ein)', soft: 'dünnes Rohr R', lp: [4, 0], lnode: 'pr', ldx: 0.4, cond: m('cea') },
      { id: 'OA', kind: 'A', sym: 'A_od', np: 'inp', pp: [-1, -0.5], nn: 'inn', pn: [-1, 0.5], no: 'out', po: [1.2, 0], pos: [0, 0], label: 'Operationsverstärker', soft: 'Superventil (Operationsverstärker)', lnode: 'out', ldx: 0.6, ldz: -0.6, cond: op },
      { id: 'VP', sym: 'u_P', kind: 'S', na: 'gnd', pa: [-6, 2.6], nb: 'inp', pb: [-6, 0.6], label: 'nicht invertierender Eingang u_P', soft: 'Kolben u_P', lp: [-6, 1.6], lnode: 'inp', ldx: -0.6, lcls: 'left', cond: op },
      { id: 'VN', sym: 'u_N', kind: 'S', na: 'gnd', pa: [-3.5, 2.6], nb: 'inn', pb: [-3.5, 1.4], label: 'invertierender Eingang u_N', soft: 'Kolben u_N', lp: [-3.5, 2.0], lnode: 'inn', ldx: 0.6, cond: m('opamp') },
      { id: 'RLO', sym: 'R_L', kind: 'R', na: 'out', pa: [4, 0.6], nb: 'gnd', pb: [4, 2.4], label: 'Last R_L', soft: 'Lastrohr', lp: [4, 1.5], lnode: 'out', ldx: 0.4, cond: op }
    ],
    grounds: [{ at: [8, 2], cond: tr }, { at: [0, 3.2], cond: op }],
    schemText: [{ t: 'u_O', at: [2.6, -1.55], c: '#c2410c', cond: ce }, { t: 'u_O', at: [3.3, -0.45], c: '#c2410c', cond: op }, { t: 'I_R', at: [-3.6, -1.3], c: '#0f766e', cond: m('mirror') }, { t: 'I_C1', at: [1.6, -1.3], c: '#0f766e', cond: m('mirror') }],
    probes: [
      { node: 'r', pt: [-1.8, -1.1], label: 'U_BE', soft: 'Wasserstand am Steueranschluss', dz: -0.3, cond: m('mirror') },
      { node: 'o', pt: [2.0, -1.1], label: 'U_O', soft: 'Wasserstand am Ausgang', dz: -0.3, cond: tr },
      { node: 'inp', pt: [-3, -0.5], label: 'u_P', soft: 'Wasserstand am nicht invertierenden Eingang', dz: -0.4, cond: op },
      { node: 'out', pt: [3.2, 0], label: 'u_O', soft: 'Wasserstand am Ausgang', dz: -0.4, cond: op }
    ],
    outGain: () => P.outGain || 1, inLabel: () => P.inLabel || 'u_i', outLabel: () => P.outLabel || 'u_o',
    probe(net, W) {
      if (op()) return [W.t, net.v('inp'), net.v('out')];
      return [W.t, P.sig === 'sine' ? P.A * sw(W.ts) : 0, net.v('o') - (W.qo || 0)];
    },
    /* 运放的传输特性：横轴 u_P − u_N（mV），纵轴 u_O */
    loadLine(c, g, net, W) {
      const { X0, Y0, PW, PH, mut, soft } = g, xm = 0.3, X = u => X0 + (u * 1000 + xm) / (2 * xm) * PW, Y = v => Y0 - (v + 12) / 24 * PH;
      c.fillText(soft ? 'Kennlinie „Eingangsdifferenz – Ausgang“ des Superventils' : 'Übertragungskennlinie des OPV: Wie sich u_O mit u_P − u_N ändert', X0, 34);
      c.font = '600 24px sans-serif'; c.fillStyle = mut; c.fillText('u_P − u_N / mV', X0 + PW - 170, Y0 + 50); c.fillText('u_O / V', 10, 60);
      [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3].forEach(u => c.fillText(u.toFixed(1), X(u / 1000) - 20, Y0 + 28));
      [-10, -5, 0, 5, 10].forEach(v => c.fillText(v, X0 - 44, Y(v) + 8));
      c.strokeStyle = mut; c.setLineDash([8, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(X(0), 40); c.lineTo(X(0), Y0); c.moveTo(X0, Y(0)); c.lineTo(X0 + PW, Y(0)); c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(31,95,224,.08)'; c.fillRect(X(-0.11e-3), 40, X(0.11e-3) - X(-0.11e-3), Y0 - 40);
      c.font = '700 24px sans-serif'; c.fillStyle = '#1f5fe0'; c.fillText('Linearbereich (nur etwa ±0.1 mV breit)', X(-0.1e-3) - 60, 70);
      c.fillStyle = '#c2410c'; c.fillText('positive Sättigung +U_OM', X(0.16e-3), Y(11) + 34); c.fillText('negative Sättigung −U_OM', X(-0.29e-3), Y(-11) - 14);
      c.strokeStyle = '#1d1b19'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 200; i++) { const u = (-xm + 2 * xm * i / 200) / 1000, v = 11 * Math.tanh(P.AOL * u / 11); i ? c.lineTo(X(u), Y(v)) : c.moveTo(X(u), Y(v)); } c.stroke();
      const u = net.v('inp') - net.v('inn'), v = net.v('out'); c.fillStyle = '#d97706'; c.beginPath(); c.arc(X(Math.max(-xm / 1000, Math.min(xm / 1000, u))), Y(v), 13, 0, 7); c.fill();
    }
  };
  CircuitLayouts.opa.full = { mode: 'cea' };   // 电路图"完全体"：这一章最后长成的电路
})();
