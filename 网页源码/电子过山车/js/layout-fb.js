/* 第 10 章电路：运放 + 反馈网络。P.mode：'open'（开环，反相端接地）| 'follow'（输出直接接回）| 'ni'（R_f、R_1 分压接回 = 同相放大）| 'pos'（接反了：反馈接到同相端）。
   运放有极点：一般 fp = [10 Hz]（内部补偿，增益带宽积 1 MHz）；P.poles3 = true 时换成三个 1 kHz 的极点（没补偿的三级放大器）。 */
(function () {
  const P = { mode: 'ni', RF: 9e3, R1: 1e3, RL: 10e3, AOL: 1e5, A: 0.5, f: 1000, off: 0, sig: 'sine', poles3: false, ing: 1, isNew: null };
  const OPEN = 1e12, m = k => () => P.mode === k, fbn = () => P.mode === 'ni' || P.mode === 'pos';
  CircuitLayouts.fb = {
    listenF: () => P.f,   // "听一听"用的基本频率
    P, vmax: 12, voff: 12, scopeAmp: 12, get inGain() { return P.ing; },
    build(net) {
      net.add({ type: 'V', id: 'VI', a: 'inp', b: 'gnd', v: t => P.fault === 'IN' ? 0 : P.off + (P.sig === 'sine' ? P.A * Math.sin(2 * Math.PI * P.f * t) : 0), Rs: 1, ac: 1 });
      net.add({ type: 'OA', id: 'OA', p: 'inp', n: 'n', o: 'out', A: P.AOL, Vs: 11, Ro: 75, fp: [10] });
      net.add({ type: 'R', id: 'RF', a: 'out', b: 'n', R: P.RF });
      net.add({ type: 'R', id: 'R1', a: 'n', b: 'gnd', R: P.R1 });
      net.add({ type: 'R', id: 'RL', a: 'out', b: 'gnd', R: P.RL });
    },
    apply(net) {
      const by = net.by, k = P.mode;
      by.RF.R = k === 'open' ? OPEN : k === 'follow' ? 0.01 : P.RF;
      by.R1.R = k === 'open' ? 0.01 : k === 'follow' ? OPEN : P.R1;
      by.RL.R = P.RL; by.OA.A = (k === 'pos' ? -1 : 1) * (P.poles3 ? 1000 : P.AOL);
      /* 故障排查 */
      const f = P.fault; by.OA.Ro = f === 'OA' ? OPEN : 75;
      if (f === 'RF') by.RF.R = OPEN; else if (f === 'R1') by.R1.R = OPEN;
      const fp = P.poles3 ? [1e3, 1e3, 1e3] : [10]; if (String(by.OA.fp) !== String(fp)) { by.OA.fp = fp; by.OA.st = null; }
    },
    wires: [
      { node: 'inp', pts: [[-6, 0.6], [-6, -0.5], [-1, -0.5]], cur: n => n.by.VI.i },
      { node: 'gnd', pts: [[-6, 2.6], [-6, 3.2], [-1.8, 3.2]], cur: n => -n.by.VI.i },
      { node: 'gnd', pts: [[-1.8, 3.2], [4, 3.2]], cur: n => -n.by.VI.i + (P.mode !== 'follow' ? n.by.R1.i : 0) },
      { node: 'gnd', pts: [[4, 2.4], [4, 3.2]], cur: n => n.by.RL.i },
      { node: 'out', pts: [[1.2, 0], [2.6, 0]], cur: n => n.by.OA.i },
      { node: 'out', pts: [[2.6, 0], [4, 0], [4, 0.6]], cur: n => n.by.RL.i },
      { node: 'out', pts: [[2.6, 0], [2.6, 1.6]], cur: n => n.by.RF.i, cond: () => P.mode !== 'open' },
      { node: 'out', pts: [[2.6, 1.6], [0.2, 1.6], [-1.8, 1.6]], cur: n => n.by.RF.i, cond: m('follow') },
      { node: 'n', pts: [[0.2, 1.6], [-1.8, 1.6]], cur: n => n.by.RF.i, cond: fbn },
      { node: 'n', pts: [[-1.8, 1.6], [-1.8, 0.5], [-1, 0.5]], cur: () => 0 },
      { node: 'n', pts: [[-1.8, 1.6], [-1.8, 1.9]], cur: n => n.by.R1.i, cond: fbn },
      { node: 'gnd', pts: [[-1.8, 3.0], [-1.8, 3.2]], cur: n => n.by.R1.i, cond: fbn },
      { node: 'n', pts: [[-1.8, 1.6], [-1.8, 3.2]], cur: n => n.by.R1.i, cond: m('open') }
    ],
    comps: [
      { id: 'VI', sym: 'u_I', kind: 'S', na: 'gnd', pa: [-6, 2.6], nb: 'inp', pb: [-6, 0.6], label: '输入 u_I', soft: '活塞 u_I', lp: [-6, 1.6], lnode: 'inp', ldx: -0.6, lcls: 'left' },
      { id: 'OA', kind: 'A', sym: 'A_od', np: 'inp', pp: [-1, -0.5], nn: 'n', pn: [-1, 0.5], no: 'out', po: [1.2, 0], pos: [0, 0], label: () => P.poles3 ? $t('三级放大器（每级 10 倍，没有补偿）') : $t('运放 A_od = 10 万'), soft: '超级阀门', lnode: 'out', ldx: 0.6, ldz: -0.7, swap: m('pos') },
      { id: 'RF', sym: 'R_f', kind: 'R', na: 'out', pa: [2.6, 1.6], nb: 'n', pb: [0.2, 1.6], label: 'R_f（反馈电阻）', soft: '回流细管 R_f', lp: [1.4, 2.0], lnode: 'n', ldx: 0, cond: fbn },
      { id: 'R1', sym: 'R_1', sside: -1, kind: 'R', na: 'n', pa: [-1.8, 1.9], nb: 'gnd', pb: [-1.8, 3.0], label: 'R_1', soft: '细管 R_1', lp: [-1.8, 2.45], lnode: 'n', ldx: -0.5, lcls: 'left', cond: fbn },
      { id: 'RL', sym: 'R_L', kind: 'R', na: 'out', pa: [4, 0.6], nb: 'gnd', pb: [4, 2.4], label: () => $t`负载 R_L（${P.RL >= 1e3 ? P.RL / 1e3 + ' kΩ' : P.RL + ' Ω'}）`, soft: '负载细管', lp: [4, 1.5], lnode: 'out', ldx: 0.5 }
    ],
    grounds: [[1, 3.2]],
    schemText: [{ t: 'u_O', at: [3.3, -0.45], c: '#c2410c' }, { t: 'u_N', at: [-2.4, 1.1], c: '#0f766e' }],
    probes: [
      { node: 'n', pt: [-1.8, 1.05], label: 'u_N', soft: $t('− 口水位', 'layout-fb'), dz: 0.4 },
      { node: 'out', pt: [3.3, 0], label: 'u_O', soft: $t('输出水位', 'layout-fb'), dz: -0.4 },
      { node: 'inp', pt: [-3.5, -0.5], label: 'u_I', soft: '输入水位', dz: -0.4 }
    ],
    inLabel: () => 'u_I', outLabel: () => 'u_O',
    probe(net, W) { return [W.t, net.v('inp'), net.v('out')]; },
    loadLine(c, g, net, W) {
      if (W.V.scopeMode === 'abar') return aBars(c, g);
      if (!P.bode) return; Bode.draw(c, g, P.bode, P.bopt || {});
    }
  };
  /* 运放自己的倍数和接成负反馈后的倍数，各以 A = 10 万时为 100%，从 0 画起 */
  function aBars(c, g) {
    const { X0, Y0, PW, ink, mut, soft } = g, F = P.R1 / (P.R1 + P.RF), af = a => a / (1 + a * F), H = Y0 - 170;
    c.font = '800 34px sans-serif'; c.fillStyle = ink; c.textAlign = 'left'; c.fillText($t('每组都从 0 画起，A = 10 万时的高度当作 100%'), X0, 34);
    [[soft ? $t('阀门自己的倍数（光着用）') : $t('运放自己（开环 A）'), 1e5, P.AOL, v => Math.round(v), '#c2410c'],
     [soft ? $t('接了回流细管以后') : $t('接成负反馈以后（A_f）'), af(1e5), af(P.AOL), v => v.toFixed(4), '#1f5fe0']].forEach(([name, a, b, fmt, col], i) => {
      const x = X0 + 130 + i * PW / 2, h = b / a * H;
      c.fillStyle = 'rgba(122,112,104,.35)'; c.fillRect(x, Y0 - H, 130, H); c.fillStyle = col; c.fillRect(x + 170, Y0 - h, 130, h);
      c.textAlign = 'center'; c.font = '800 30px sans-serif'; c.fillStyle = mut; c.fillText(fmt(a), x + 65, Y0 - H - 14); c.fillStyle = col; c.fillText(fmt(b), x + 235, Y0 - h - 14); c.fillText((b / a * 100).toFixed(b / a > 0.99 ? 2 : 0) + ' %', x + 235, Y0 - h - 52);
      c.fillStyle = ink; c.fillText(name, x + 150, Y0 + 40);
    });
    c.textAlign = 'left';
  }
  CircuitLayouts.fb.full = { mode: 'ni' };   // 电路图"完全体"：这一章最后长成的电路
})();
