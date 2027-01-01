/* 第 14 章电路：功率放大，±12 V 电源，8 Ω 喇叭。
   P.mode：'a'（甲类：射极跟随器 + 大静态电流）| 'b'（乙类互补推挽）| 'ab'（甲乙类：两只二极管预偏置）。 */
(function () {
  const P = { mode: 'a', A: 3, f: 1000, RL: 8, RE: 16, isNew: null };
  const OPEN = 1e12, m = k => () => P.mode === k, push = () => P.mode !== 'a';
  /* 功率账：甲类 / 乙类 / 甲乙类各单独仿真 2 个周期取平均（同一输入幅度、同一喇叭） */
  const cache = {};
  function measure(mode, A, RL) {
    const key = [mode, A, RL].join(); if (cache[key]) return cache[key];
    const keep = [P.mode, P.A, P.RL]; P.mode = mode; P.A = A; P.RL = RL;
    const n = new CNet(); CircuitLayouts.pa.build(n); CircuitLayouts.pa.apply(n); n.op(0);
    const h = 1e-5, N = 200; let po = 0, pv = 0;
    for (let i = 1; i <= N; i++) { n.solve(h, i * h); const vo = n.v('out'); po += vo * vo / RL; pv += 12 * n.by.VCC.i + 12 * n.by.VEE.i; }
    [P.mode, P.A, P.RL] = keep; return cache[key] = { po: po / N, pv: pv / N };
  }
  function bars(c, g, W) {
    const { X0, Y0, PW, ink, soft } = g, A = Math.round(P.A * 4) / 4, f = p => p >= 1 ? p.toFixed(1) + ' W' : (p * 1e3).toFixed(0) + ' mW';
    const R = [['a', $t('甲类', 'layout-pa')], ['b', $t('乙类', 'layout-pa')], ['ab', $t('甲乙类', 'layout-pa')]].map(([m, name]) => ({ name, d: measure(m, A, P.RL) }));
    const max = Math.max(...R.map(r => r.d.pv)), H = Y0 - 190;
    c.font = '800 36px sans-serif'; c.fillStyle = ink; c.textAlign = 'left'; c.fillText($t`功率账：喇叭得到 + 变成热（输入 ${A.toFixed(2)} V，喇叭 ${P.RL} Ω）`, X0 - 60, 40);
    c.font = '800 44px sans-serif'; c.fillStyle = '#0f9f6e'; c.fillText(soft ? $t('绿：喇叭得到') : $t('绿：给喇叭'), X0 - 60, 100); c.fillStyle = '#d97706'; c.fillText(soft ? $t('橙：变成热') : $t('橙：发热'), X0 + 420, 100);
    R.forEach((r, i) => {
      const x = X0 - 40 + i * (PW + 60) / 3, hs = r.d.po / max * H, ht = Math.max(0, r.d.pv - r.d.po) / max * H, y = Y0 - hs - ht;
      c.fillStyle = '#0f9f6e'; c.fillRect(x, Y0 - hs, 150, hs); c.fillStyle = '#d97706'; c.fillRect(x, y, 150, ht);
      c.textAlign = 'left'; c.font = '800 48px sans-serif'; const tx = x + 164, yg = Y0 - 6, yo = Math.min(y + 40, yg - 56);
      c.fillStyle = '#d97706'; c.fillText(f(r.d.pv - r.d.po), tx, yo); c.fillStyle = '#0f9f6e'; c.fillText(f(r.d.po), tx, yg);
      c.textAlign = 'center'; c.fillStyle = ink; c.fillText(r.name, x + 75, Y0 + 54);
    });
    c.textAlign = 'left';
  }
  CircuitLayouts.pa = {
    P, vmax: 12, voff: 12, get scopeAmp() { return P.amp || 12; }, inGain: 1,
    build(net) {
      net.add({ type: 'V', id: 'VCC', a: 'vcc', b: 'gnd', v: 12, Rs: 0.02 });
      net.add({ type: 'V', id: 'VEE', a: 'gnd', b: 'vee', v: 12, Rs: 0.02 });
      net.add({ type: 'V', id: 'VS', a: 'mid', b: 'gnd', v: t => P.A * Math.sin(2 * Math.PI * P.f * t), Rs: 1 });
      net.add({ type: 'R', id: 'R1', a: 'vcc', b: 'b1', R: 220 });
      net.add({ type: 'D', id: 'D1', a: 'b1', b: 'mid', Is: 3e-13 });
      net.add({ type: 'D', id: 'D2', a: 'mid', b: 'b2', Is: 3e-13 });
      net.add({ type: 'R', id: 'R2', a: 'b2', b: 'vee', R: 220 });
      net.add({ type: 'R', id: 'LB1', a: 'b1', b: 'mid', R: OPEN });
      net.add({ type: 'R', id: 'LB2', a: 'mid', b: 'b2', R: OPEN });
      net.add({ type: 'R', id: 'RQ2', a: 'b2', b: 'out', R: OPEN });
      net.add({ type: 'Q', id: 'Q1', c: 'vcc', b: 'b1', e: 'out', Is: 1e-13, bf: 100, br: 1 });
      net.add({ type: 'Q', id: 'Q2', c: 'vee', b: 'b2', e: 'out', Is: 1e-13, bf: 100, br: 1, pnp: true });
      net.add({ type: 'R', id: 'RE', a: 'out', b: 'vee', R: OPEN });
      net.add({ type: 'R', id: 'RL', a: 'out', b: 'gnd', R: P.RL });
    },
    apply(net) {
      const by = net.by, k = P.mode;
      by.R1.R = k === 'b' ? OPEN : 220; by.D1.Is = k === 'b' ? 1e-40 : 3e-13; by.LB1.R = k === 'b' ? 0.01 : OPEN;
      by.D2.Is = k === 'ab' ? 3e-13 : 1e-40; by.R2.R = k === 'ab' ? 220 : OPEN; by.LB2.R = k === 'b' ? 0.01 : OPEN; by.RQ2.R = k === 'a' ? 0.01 : OPEN;
      by.RE.R = k === 'a' ? P.RE : OPEN; by.RL.R = P.RL;
    },
    wires: [
      /* 电源 */
      { node: 'vcc', pts: [[7, -3.2], [7, -4], [1.5, -4]], cur: n => n.by.VCC.i },
      { node: 'vcc', pts: [[1.5, -4], [1.5, -2.2]], cur: n => n.by.Q1.ic },
      { node: 'vcc', pts: [[1.5, -4], [-1.2, -4], [-1.2, -3.4]], cur: n => n.by.R1.i, cond: () => P.mode !== 'b' },
      { node: 'vee', pts: [[1.5, 4], [7, 4], [7, 3.2]], cur: n => -n.by.VEE.i },
      { node: 'vee', pts: [[1.5, 2.2], [1.5, 4]], cur: n => P.mode === 'a' ? n.by.RE.i : -n.by.Q2.ic },
      { node: 'vee', pts: [[-1.2, 3.4], [-1.2, 4], [1.5, 4]], cur: n => n.by.R2.i, cond: m('ab') },
      { node: 'gnd', pts: [[7, -0.9], [7, 0], [7, 0.9]], cur: () => 0 },
      { node: 'gnd', pts: [[4, 2.4], [4, 2.6], [5.6, 2.6], [5.6, 0], [7, 0]], cur: n => n.by.RL.i },
      { node: 'gnd', pts: [[-5.5, 2.0], [-5.5, 2.4]], cur: n => -n.by.VS.i },
      /* 输入（中点） */
      { node: 'mid', pts: [[-5.5, 0.2], [-5.5, 0], [-1.2, 0]], cur: n => n.by.VS.i },
      { node: 'mid', pts: [[-1.2, 0], [-1.2, -0.3]], cur: n => -n.by.D1.i, cond: () => P.mode !== 'b' },
      { node: 'mid', pts: [[-1.2, 0], [-1.2, 0.3]], cur: n => n.by.D2.i, cond: m('ab') },
      { node: 'mid', pts: [[-1.2, -1.5], [-1.2, 1.5]], cur: () => 0, cond: m('b') },
      /* 基极 */
      { node: 'b1', pts: [[-1.2, -2.0], [-1.2, -1.5], [0.25, -1.5]], cur: n => n.by.Q1.ib, cond: () => P.mode !== 'b' },
      { node: 'b1', pts: [[-1.2, -1.5], [-1.2, -1.3]], cur: n => n.by.D1.i, cond: () => P.mode !== 'b' },
      { node: 'b1', pts: [[-1.2, -1.5], [0.25, -1.5]], cur: n => n.by.Q1.ib, cond: m('b') },
      { node: 'b2', pts: [[-1.2, 2.0], [-1.2, 1.5], [0.25, 1.5]], cur: n => -n.by.Q2.ib, cond: m('ab') },
      { node: 'b2', pts: [[-1.2, 1.5], [-1.2, 1.3]], cur: n => -n.by.D2.i, cond: m('ab') },
      { node: 'b2', pts: [[-1.2, 1.5], [0.25, 1.5]], cur: n => -n.by.Q2.ib, cond: m('b') },
      /* 输出 */
      { node: 'out', pts: [[1.5, -0.8], [1.5, 0]], cur: n => n.by.Q1.ie },
      { node: 'out', pts: [[1.5, 0], [1.5, 0.8]], cur: n => P.mode === 'a' ? n.by.RE.i : n.by.Q2.ie },
      { node: 'out', pts: [[1.5, 0], [4, 0], [4, 0.6]], cur: n => n.by.RL.i }
    ],
    comps: [
      { id: 'VCC', sym: '+V_CC', sub: '12 V', kind: 'V', na: 'gnd', pa: [7, -0.9], nb: 'vcc', pb: [7, -3.2], label: '+V_CC（+12 V）', soft: '水泵 +12', lp: [7, -2], lnode: 'vcc', ldx: 0.6 },
      { id: 'VEE', sym: '−V_EE', sub: '12 V', kind: 'V', na: 'vee', pa: [7, 3.2], nb: 'gnd', pb: [7, 0.9], label: '−V_EE（−12 V）', soft: '抽水泵 −12', lp: [7, 2], lnode: 'gnd', ldx: 0.6 },
      { id: 'VS', sym: 'u_I', kind: 'S', na: 'gnd', pa: [-5.5, 2.0], nb: 'mid', pb: [-5.5, 0.2], label: '输入 u_I（前级送来的大信号）', soft: '活塞 u_I', lp: [-5.5, 1.1], lnode: 'mid', ldx: 0.6, ldz: 0.6 },
      { id: 'R1', sym: 'R_1', sside: -1, kind: 'R', na: 'vcc', pa: [-1.2, -3.4], nb: 'b1', pb: [-1.2, -2.0], label: 'R_1', soft: '细管 R_1', lp: [-1.2, -2.7], lnode: 'b1', ldx: -0.5, lcls: 'left', cond: () => P.mode !== 'b' },
      { id: 'D1', sym: 'D_1', sside: -1, kind: 'D', na: 'b1', pa: [-1.2, -1.3], nb: 'mid', pb: [-1.2, -0.3], label: 'D_1', soft: '单向阀 D_1', lp: [-1.2, -0.8], lnode: 'mid', ldx: -0.5, lcls: 'left', cond: () => P.mode !== 'b' },
      { id: 'D2', sym: 'D_2', sside: -1, kind: 'D', na: 'mid', pa: [-1.2, 0.3], nb: 'b2', pb: [-1.2, 1.3], label: 'D_2', soft: '单向阀 D_2', lp: [-1.2, 0.8], lnode: 'mid', ldx: -0.5, lcls: 'left', cond: m('ab') },
      { id: 'R2', sym: 'R_2', sside: -1, kind: 'R', na: 'b2', pa: [-1.2, 2.0], nb: 'vee', pb: [-1.2, 3.4], label: 'R_2', soft: '细管 R_2', lp: [-1.2, 2.7], lnode: 'b2', ldx: -0.5, lcls: 'left', cond: m('ab') },
      { id: 'Q1', kind: 'Q', nc: 'vcc', pc: [1.5, -2.2], nb: 'b1', pb: [0.25, -1.5], ne: 'out', pe: [1.5, -0.8], pos: [1.0, -1.5], label: 'T_1（NPN，管正半周）', soft: '阀门 T_1（推）', lnode: 'b1', ldx: 0.7 },
      { id: 'Q2', kind: 'Q', pnp: true, nc: 'vee', pc: [1.5, 2.2], nb: 'b2', pb: [0.25, 1.5], ne: 'out', pe: [1.5, 0.8], pos: [1.0, 1.5], label: 'T_2（PNP，管负半周）', soft: '阀门 T_2（拉）', lnode: 'b2', ldx: 0.7, cond: push },
      { id: 'RE', sym: 'R_e', kind: 'R', na: 'out', pa: [1.5, 0.8], nb: 'vee', pb: [1.5, 2.2], label: 'R_e（16 Ω，一直通着 0.75 A）', soft: '细管 R_e', lp: [1.5, 1.5], lnode: 'out', ldx: 0.5, cond: m('a') },
      { id: 'RL', sym: 'R_L', kind: 'R', na: 'out', pa: [4, 0.6], nb: 'gnd', pb: [4, 2.4], label: () => $t`喇叭 R_L = ${P.RL} Ω`, soft: '喇叭（负载）', lp: [4, 1.5], lnode: 'out', ldx: 0.5 }
    ],
    grounds: [[-5.5, 2.4], [5.6, 2.6]],
    schemText: [{ t: 'u_O', at: [2.7, -0.45], c: '#c2410c' }],
    probes: [
      { node: 'out', pt: [2.7, 0], label: 'u_O', soft: '输出水位', dz: -0.4 },
      { node: 'mid', pt: [-3.4, 0], label: 'u_I', soft: $t('输入水位', 'layout-pa'), dz: -0.4 }
    ],
    inLabel: () => 'u_I', outLabel: () => 'u_O',
    probe(net, W) { return [W.t, net.v('mid'), net.v('out')]; },
    /* 传输特性：u_O 对 u_I（乙类的"死区"一眼可见） */
    loadLine(c, g, net, W) {
      if (W.V.scopeMode === 'pbar') return bars(c, g, W);
      const { X0, Y0, PW, PH, mut, soft } = g, R = 3, X = u => X0 + (u + R) / (2 * R) * PW, Y = v => Y0 - (v + R) / (2 * R) * PH;
      c.fillText(soft ? $t('入口水位—出口水位（中间一段）') : $t('传输特性 u_O–u_I（放大看 ±3 V 这一段）'), X0, 34);
      c.font = '600 24px sans-serif'; c.fillStyle = mut; [-3, -2, -1, 0, 1, 2, 3].forEach(u => { c.fillText(u + ' V', X(u) - 18, Y0 + 28); c.fillText(u + ' V', X0 - 70, Y(u) + 8); });
      c.strokeStyle = mut; c.setLineDash([8, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(X(-R), Y(-R)); c.lineTo(X(R), Y(R)); c.stroke(); c.setLineDash([]);
      c.fillText($t('理想：u_O = u_I'), X(1.4), Y(2.2));
      const S = W.scope; c.strokeStyle = '#c2410c'; c.lineWidth = 6; c.beginPath(); S.forEach((s, i) => { const x = X(Math.max(-R, Math.min(R, s[1]))), y = Y(Math.max(-R, Math.min(R, s[2]))); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
      if (P.mode === 'b') { c.fillStyle = 'rgba(194,65,12,.12)'; c.fillRect(X(-0.6), 44, X(0.6) - X(-0.6), Y0 - 44); c.font = '700 24px sans-serif'; c.fillStyle = '#c2410c'; c.fillText(soft ? $t('两个阀门都没开') : $t('死区：两管都截止'), X(-0.6) + 4, 70); }
    }
  };
  CircuitLayouts.pa.full = { mode: 'ab' };   // 电路图"完全体"：这一章最后长成的电路
})();
