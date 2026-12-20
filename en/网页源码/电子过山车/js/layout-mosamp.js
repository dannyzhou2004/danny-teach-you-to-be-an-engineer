/* 第 16 章电路：MOS 共源放大电路（增强型 NMOS，平方律 I_D = K(U_GS − U_th)²，λ = 0），一个零件一个零件长出来。
   P 里的开关决定此刻电路里有哪些零件：
   ggnd  栅极直接接地；div  R_g1、R_g2 分压偏置；rs  源极电阻 R_s（没有时源极直接接地）；cs  旁路电容 C_s（并在 R_s 上）
   sig   信号源 u_s（内阻 Rsig）；c1 / c2  耦合电容；loadOn  负载 R_L；cd  共漏接法（漏极直接接 V_DD、从源极取输出）
   板子坐标 (x, z)：上面一排是 V_DD 线（z = −4），下面是地线（z = 4）；和第 4、5 章同一套摆法。 */
(function () {
  const P = { VDD: 12, RG1: 200e3, RG2: 100e3, RD: 10e3, RS: 2e3, RL: 10e3, K: 0.5e-3, Vth: 2, A: 0.1, f: 1000, Rsig: 50, ggnd: false, div: false, rs: false, cs: false, sig: false, c1: false, c2: false, loadOn: false, cd: false, fault: null, isNew: null };
  const OPEN = 1e12, FLOAT = 1e18;   // FLOAT：栅极上不存在的电阻，漏电要比引擎的 1e-12 小得多，浮空的栅极才停在 0 V
  CircuitLayouts.mosamp = {
    P, vmax: 12, inGain: 5, scopeAmp: 2,
    build(net) {
      net.add({ type: 'V', id: 'VDD', a: 'vdd', b: 'gnd', v: () => P.VDD, Rs: 0.05 });
      net.add({ type: 'R', id: 'RG1', a: 'vdd', b: 'g', R: FLOAT });
      net.add({ type: 'R', id: 'RG2', a: 'g', b: 'gnd', R: FLOAT });
      net.add({ type: 'R', id: 'GW', a: 'g', b: 'gnd', R: FLOAT });
      net.add({ type: 'R', id: 'RD', a: 'vdd', b: 'd', R: P.RD });
      net.add({ type: 'M', id: 'Q', d: 'd', g: 'g', s: 's', K: P.K, Vth: P.Vth });
      net.add({ type: 'R', id: 'RS', a: 's', b: 'gnd', R: 0.01 });
      net.add({ type: 'C', id: 'CS', a: 's', b: 'gnd', C: 1e-18, vp: 0 });
      net.add({ type: 'V', id: 'VS', a: 'in', b: 'gnd', v: t => P.A * Math.sin(2 * Math.PI * P.f * t), Rs: OPEN });
      net.add({ type: 'C', id: 'C1', a: 'in', b: 'g', C: 1e-18, vp: 0 });
      net.add({ type: 'C', id: 'C2', a: 'd', b: 'out', C: 1e-18, vp: 0 });
      net.add({ type: 'C', id: 'C2S', a: 's', b: 'out', C: 1e-18, vp: 0 });
      net.add({ type: 'R', id: 'RL', a: 'out', b: 'gnd', R: 1e9 });
    },
    /* 把 P 里的开关同步到电路元件上（断开 = 极大电阻 / 极小电容） */
    apply(net) {
      const by = net.by, cd = P.cd;
      by.RG1.R = P.div ? P.RG1 : FLOAT; by.RG2.R = P.div ? P.RG2 : FLOAT; by.GW.R = P.ggnd ? 0.01 : FLOAT;
      by.RD.R = cd ? 0.01 : P.RD; by.Q.K = P.K; by.Q.Vth = P.Vth;
      by.RS.R = P.rs ? P.RS : 0.01; by.CS.C = P.rs && P.cs ? 100e-6 : 1e-18;
      by.VS.Rs = P.sig ? P.Rsig : OPEN; by.C1.C = P.c1 ? 10e-6 : 1e-18;
      by.C2.C = P.c2 && !cd ? 10e-6 : 1e-18; by.C2S.C = P.c2 && cd ? 10e-6 : 1e-18; by.RL.R = P.loadOn && P.c2 ? P.RL : 1e9;
      /* 故障排查：把某个零件"弄坏" */
      const f = P.fault; by.Q.K = P.K; by.Q.Vth = P.Vth;
      if (f === 'RG1') by.RG1.R = FLOAT; else if (f === 'RG2') by.RG2.R = FLOAT; else if (f === 'RD') by.RD.R = OPEN; else if (f === 'RS') by.RS.R = OPEN;
      else if (f === 'CS') by.CS.C = 1e-18; else if (f === 'C1') by.C1.C = 1e-18; else if (f === 'C2') by.C2.C = 1e-18; else if (f === 'Q') by.Q.K = 1e-9;
    },
    wires: [
      /* 地线：从左往右，每个接点把电流汇进来 */
      { node: 'gnd', pts: [[-7.5, 3.2], [-7.5, 4], [-3, 4]], cur: n => -n.by.VS.i, cond: () => P.sig },
      { node: 'gnd', pts: [[-3, 4], [-1.6, 4]], cur: n => -n.by.VS.i + n.by.RG2.i, cond: () => P.div || P.sig },
      { node: 'gnd', pts: [[-1.6, 4], [2, 4]], cur: n => -n.by.VS.i + n.by.RG2.i + n.by.GW.i, cond: () => P.div || P.sig || P.ggnd },
      { node: 'gnd', pts: [[2, 4], [3.4, 4]], cur: n => -n.by.VS.i + n.by.RG2.i + n.by.GW.i + n.by.RS.i },
      { node: 'gnd', pts: [[3.4, 4], [6.5, 4]], cur: n => -n.by.VS.i + n.by.RG2.i + n.by.GW.i + n.by.RS.i + n.by.CS.i },
      { node: 'gnd', pts: [[6.5, 4], [8, 4], [8, 1.6]], cur: n => -n.by.VS.i + n.by.RG2.i + n.by.GW.i + n.by.RS.i + n.by.CS.i + n.by.RL.i },
      /* V_DD 线 */
      { node: 'vdd', pts: [[8, -1.6], [8, -4], [2, -4]], cur: n => n.by.VDD.i },
      { node: 'vdd', pts: [[2, -4], [-3, -4], [-3, -3.1]], cur: n => n.by.RG1.i, cond: () => P.div },
      { node: 'vdd', pts: [[2, -4], [2, -3.1]], cur: n => n.by.RD.i },
      /* 栅极：分压点、直接接地的线、耦合电容 */
      { node: 'g', pts: [[-3, -0.9], [-3, 0]], cur: n => n.by.RG1.i, cond: () => P.div },
      { node: 'g', pts: [[-3, 0], [-3, 0.9]], cur: n => n.by.RG2.i, cond: () => P.div },
      { node: 'gnd', pts: [[-3, 3.1], [-3, 4]], cur: n => n.by.RG2.i, cond: () => P.div },
      { node: 'g', pts: [[-3, 0], [-1.6, 0]], cur: () => 0, cond: () => P.div || P.c1 },
      { node: 'g', pts: [[-1.6, 0], [0.75, 0]], cur: () => 0, cond: () => P.div || P.ggnd || P.c1 },
      { node: 'g', pts: [[-1.6, 0], [-1.6, 4]], cur: n => n.by.GW.i, cond: () => P.ggnd },
      { node: 'in', pts: [[-7.5, 0.8], [-7.5, 0], [-6.1, 0]], cur: n => n.by.VS.i, cond: () => P.sig },
      { node: 'g', pts: [[-5.3, 0], [-3, 0]], cur: n => n.by.C1.i, cond: () => P.c1 },
      /* 源极 */
      { node: 'gnd', pts: [[2, 0.75], [2, 4]], cur: n => n.by.Q.Id, cond: () => !P.rs },
      { node: 's', pts: [[2, 0.75], [2, 1.0]], cur: n => n.by.Q.Id, cond: () => P.rs },
      { node: 's', pts: [[2, 1.0], [3.4, 1.0], [3.4, 1.8]], cur: n => n.by.CS.i, cond: () => P.rs && P.cs && !P.cd },
      { node: 'gnd', pts: [[2, 3.1], [2, 4]], cur: n => n.by.RS.i, cond: () => P.rs },
      { node: 'gnd', pts: [[3.4, 2.6], [3.4, 4]], cur: n => n.by.CS.i, cond: () => P.rs && P.cs && !P.cd },
      { node: 's', pts: [[2, 1.0], [3.0, 1.0], [3.0, -1.1], [4.1, -1.1]], cur: n => n.by.C2S.i, cond: () => P.cd && P.c2 },
      /* 漏极、输出 */
      { node: 'd', pts: [[2, -3.1], [2, -1.5]], cur: n => n.by.RD.i, cond: () => P.cd },
      { node: 'd', pts: [[2, -1.5], [2, -1.1]], cur: n => n.by.RD.i },
      { node: 'd', pts: [[2, -1.1], [2, -0.75]], cur: n => n.by.Q.Id },
      { node: 'd', pts: [[2, -1.1], [4.1, -1.1]], cur: n => n.by.C2.i, cond: () => P.c2 && !P.cd },
      { node: 'out', pts: [[4.9, -1.1], [6.5, -1.1]], cur: n => P.cd ? n.by.C2S.i : n.by.C2.i, cond: () => P.c2 },
      { node: 'out', pts: [[6.5, -1.1], [6.5, 0.7]], cur: n => n.by.RL.i, cond: () => P.c2 && P.loadOn },
      { node: 'gnd', pts: [[6.5, 2.7], [6.5, 4]], cur: n => n.by.RL.i, cond: () => P.c2 && P.loadOn }
    ],
    comps: [
      { id: 'VDD', sym: 'V_DD', sub: '12 V', kind: 'V', na: 'gnd', pa: [8, 1.6], nb: 'vdd', pb: [8, -1.6], label: 'V_DD (12 V)', soft: 'Big pump V_DD', lp: [8, 0], lnode: 'vdd', ldx: -0.6, lcls: 'left' },
      { id: 'VS', sym: 'u_s', kind: 'S', na: 'gnd', pa: [-7.5, 3.2], nb: 'in', pb: [-7.5, 0.8], label: 'Signal source u_s', soft: 'Small piston u_s', lp: [-7.5, 2], lnode: 'in', ldx: 0.7, cond: () => P.sig },
      { id: 'C1', kind: 'C', na: 'in', pa: [-6.1, 0], nb: 'g', pb: [-5.3, 0], label: 'C_1', soft: 'Rubber membrane C_1', lp: [-5.7, -0.6], lnode: 'g', ldx: 0, lcls: 'left', memb: n => n.by.C1.i * 4000, cond: () => P.c1 },
      { id: 'RG1', sym: 'R_g1', sside: -1, kind: 'R', na: 'vdd', pa: [-3, -3.1], nb: 'g', pb: [-3, -0.9], label: 'R_g1', soft: 'Narrow tube R_g1', lp: [-3, -2], lnode: 'g', ldx: -0.4, lcls: 'left', cond: () => P.div },
      { id: 'RG2', sym: 'R_g2', sside: -1, kind: 'R', na: 'g', pa: [-3, 0.9], nb: 'gnd', pb: [-3, 3.1], label: 'R_g2', soft: 'Drain tube R_g2', lp: [-3, 2], lnode: 'g', ldx: -0.4, lcls: 'left', cond: () => P.div },
      { id: 'RD', sym: 'R_d', kind: 'R', na: 'vdd', pa: [2, -3.1], nb: 'd', pb: [2, -1.5], label: 'R_d', soft: 'Narrow tube R_d', lp: [2, -2.3], lnode: 'd', ldx: -0.4, lcls: 'left', cond: () => !P.cd },
      { id: 'Q', sym: 'Q', kind: 'M', nc: 'd', pc: [2, -0.75], nb: 'g', pb: [0.75, 0], ne: 's', pe: [2, 0.75], pos: [1.5, 0], label: 'NMOS transistor', soft: 'Electromagnet valve (MOS transistor)', lnode: 'g', ldx: 0.6, ldz: 0.6 },
      { id: 'RS', sym: 'R_s', sside: -1, kind: 'R', na: 's', pa: [2, 1.0], nb: 'gnd', pb: [2, 3.1], label: 'R_s', soft: 'Outlet tube R_s', lp: [2, 2], lnode: 's', ldx: -0.4, lcls: 'left', cond: () => P.rs },
      { id: 'CS', sym: 'C_s', kind: 'C', na: 's', pa: [3.4, 1.8], nb: 'gnd', pb: [3.4, 2.6], label: 'C_s', soft: 'Bypass rubber membrane C_s', lp: [3.4, 2.2], lnode: 's', ldx: 0.5, cond: () => P.rs && P.cs && !P.cd },
      { id: 'C2', kind: 'C', na: 'd', pa: [4.1, -1.1], nb: 'out', pb: [4.9, -1.1], label: 'C_2', soft: 'Rubber membrane C_2', lp: [4.5, -1.7], lnode: 'out', ldx: 0, lcls: 'left', memb: n => n.by.C2.i * 4000, cond: () => P.c2 && !P.cd },
      { id: 'C2S', sym: 'C_2', kind: 'C', na: 's', pa: [4.1, -1.1], nb: 'out', pb: [4.9, -1.1], label: 'C_2 (taken from the source)', soft: 'Rubber membrane C_2 (taken from the source)', lp: [4.5, -1.7], lnode: 'out', ldx: 0, lcls: 'left', memb: n => n.by.C2S.i * 4000, cond: () => P.c2 && P.cd },
      { id: 'RL', sym: 'R_L', kind: 'R', na: 'out', pa: [6.5, 0.7], nb: 'gnd', pb: [6.5, 2.7], label: 'Load R_L', soft: 'Load tube R_L', lp: [6.5, 1.7], lnode: 'out', ldx: 0.4, cond: () => P.c2 && P.loadOn }
    ],
    schemText: [{ t: 'u_o', at: [6.0, -1.65], c: '#c2410c', cond: () => P.c2 }, { t: 'U_D', at: [3.1, -1.6], c: '#c2410c', cond: () => !P.c2 && !P.cd }, { t: 'u_i', at: [-6.6, -0.55], c: '#1f5fe0', cond: () => P.sig }, { t: 'U_G', at: [-0.9, -0.5], c: '#0f766e', cond: () => P.div || P.ggnd }, { t: 'U_S', at: [1.0, 1.35], c: '#0f766e', cond: () => P.rs }],
    probes: [
      { node: 'g', pt: [-1.2, 0], label: 'U_G', soft: 'Water level at the gate', cond: () => P.div || P.ggnd || P.c1 },
      { node: 'd', pt: [3.2, -1.1], label: 'U_D', soft: 'Water level at the drain', dz: 0.5 },
      { node: 's', pt: [1.0, 1.0], label: 'U_S', soft: 'Water level at the source', dz: 0.5, cond: () => P.rs },
      { node: 'out', pt: [5.8, -1.1], label: 'u_o', soft: 'Water level at the output', dz: 0.4, cond: () => P.c2 },
      { node: 'in', pt: [-6.8, 0], label: 'u_i', soft: 'Water level at the input', dz: 0.4, cond: () => P.sig }
    ],
    /* 示波器上画什么：输入 = 信号源端子上的电压；输出 = 有 C_2 时的 u_o，没有时画漏极电压的变化部分 */
    probe(net, W) { return [W.t, P.sig ? net.v('in') : net.v('g') - (W.qg || 0), P.c2 ? net.v('out') : net.v('d') - (W.qpt ? W.qpt.ud : 0)]; },
    /* 后面的图：转移特性 I_D–U_GS（平方律曲线），Q 点处的切线斜率 = g_m */
    loadLine(c, g, net, W) {
      const { X0, Y0, PW, PH, mut, soft } = g, umax = 5, imax = 2.5e-3, X = u => X0 + u / umax * PW, Y = i => Y0 - i / imax * PH, K = P.K, Vt = P.Vth;
      c.fillText(soft ? 'Pull–flow chart for the electromagnet: flow only starts once the pull passes the threshold, and the harder it pulls, the more it flows' : 'Transfer characteristic I_D–U_GS: square-law curve; the slope of the tangent at the Q-point = g_m', X0, 34);
      c.font = '600 24px sans-serif'; c.fillStyle = mut; c.fillText('U_GS / V', X0 + PW - 120, Y0 + 50); c.fillText('I_D / mA', 10, 60);
      for (let u = 0; u <= umax; u++) c.fillText(u, X(u) - 8, Y0 + 30);
      for (let k = 1; k * 1e-3 < imax; k++) c.fillText(k, X0 - 30, Y(k * 1e-3) + 8);
      c.setLineDash([10, 8]); c.lineWidth = 3; c.strokeStyle = mut; c.beginPath(); c.moveTo(X(Vt), Y0); c.lineTo(X(Vt), Y(imax)); c.stroke(); c.setLineDash([]); c.fillText('U_th = ' + Vt + ' V', X(Vt) + 8, Y(imax) + 26);
      c.lineWidth = 6; c.strokeStyle = '#1f5fe0'; c.beginPath(); for (let i = 0; i <= 80; i++) { const u = umax * i / 80, id = u > Vt ? K * (u - Vt) * (u - Vt) : 0; i ? c.lineTo(X(u), Y(Math.min(id, imax * 1.05))) : c.moveTo(X(u), Y(id)); } c.stroke();
      const Q = W.qpt; if (Q) { const gm = 2 * K * (Q.ugs - Vt); c.strokeStyle = '#0f766e'; c.setLineDash([14, 10]); c.lineWidth = 5; c.beginPath(); c.moveTo(X(Q.ugs - 1), Y(Q.id - gm)); c.lineTo(X(Q.ugs + 1), Y(Q.id + gm)); c.stroke(); c.setLineDash([]); c.font = '700 26px sans-serif'; c.fillStyle = '#0f766e'; c.fillText((soft ? 'Tangent slope = g_m = ' : 'Tangent slope g_m = ') + (gm * 1e3).toFixed(2) + ' mS', X(Q.ugs) + 20, Y(Q.id) + 56); }
      const ugs = net.v('g') - net.v('s'), id = net.by.Q.Id; c.fillStyle = '#d97706'; c.beginPath(); c.arc(X(Math.max(0, Math.min(umax, ugs))), Y(Math.min(imax * 1.05, id)), 13, 0, 7); c.fill(); c.fillText('Now', X(Math.max(0, Math.min(umax, ugs))) + 16, Y(Math.min(imax * 1.05, id)) - 14);
    }
  };
  CircuitLayouts.mosamp.full = { div: true, rs: true, cs: true, sig: true, c1: true, c2: true, ggnd: false, cd: false };   // 电路图"完全体"：这一章最后长成的电路
})();
