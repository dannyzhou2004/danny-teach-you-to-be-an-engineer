/* 第 17 章电路：运放的实际使用。统一电路 = 同相放大器（R_1 = 1 kΩ，R_f = 10 kΩ，增益 11；GBW = 1 MHz，R_o = 50 Ω；±12 V）。
   一个一个往上加：电源去耦、输入保护（R_in + 钳位二极管）、输出隔离电阻 R_iso（驱动 100 nF 电缆）、+5 V 单电源（偏置 / 轨到轨）、高阻漏电（跨阻放大器）。
   P 里的开关决定此刻板子上有哪些零件：
   dec 电源脚旁的供电线（L_s + R_s）+ 输出级突然多拉的电流；cd 去耦电容（none / near / far / entry）；prot 输入保护；riso 隔离电阻；cl 电缆电容；load 负载；
   single 单电源；bias 偏置网络；rail 运放输出摆幅（gen 普通 / r2r 轨到轨）；leak 高阻漏电。
   时域小仿真（电源脚毛刺、容性负载阶跃）不走电路引擎（引擎没有电感、步长也太大），写在下面的 OUCORE 里：固定步长的 RK4，
   页面上的时间 dt 乘上各自的时间倍率后喂进来，所以全局速度、暂停都管用。
   板子坐标 (x, z)：上面一排是 V_CC 线（z = −4），中间是地线（z = 3.0），最下面是 V_EE 线（z = 4.2）。 */
(function () {
  /*CORE-BEGIN*/
  /* 纯数值内核（写成 ES3 风格，方便单独拿出来跑一遍和 python 对数）。 */
  var OUCORE = (function () {
    /* ---- 电源去耦：供电线 L、R 把 12 V 送到运放电源脚；电源脚旁可选一只 C_d（经连线电感 Lc）；输出级电流 0 → 20 mA（10 ns 边沿，t0 开始）。 ---- */
    var DEC = { L: 100e-9, R: 0.5, C: 0.1e-6, I0: 20e-3, tr: 10e-9, t0: 100e-9, Tc: 1.5e-6, h: 0.05e-9, Vcc: 12 };
    var LCV = { none: -1, near: 1e-9, far: 30e-9, entry: 100e-9 };   // 电容到电源脚之间的连线电感：-1 = 没有电容
    function ild(t) { return t < DEC.t0 ? 0 : t < DEC.t0 + DEC.tr ? DEC.I0 * (t - DEC.t0) / DEC.tr : DEC.I0; }
    function dild(t) { return t >= DEC.t0 && t < DEC.t0 + DEC.tr ? DEC.I0 / DEC.tr : 0; }
    function decVp(t, iL, vC, Lc) {
      if (Lc < 0) return DEC.Vcc - DEC.R * ild(t) - DEC.L * dild(t);
      var k = DEC.L / Lc; return (DEC.Vcc - DEC.R * iL - DEC.L * dild(t) + k * vC) / (1 + k);
    }
    function decNew() { return { n: 0, iL: 0, iC: 0, vC: DEC.Vcc, vp: DEC.Vcc, vmin: 1e9, vmax: -1e9 }; }
    function decRestart(st) { st.n = 0; st.iL = 0; st.iC = 0; st.vC = DEC.Vcc; st.vmin = 1e9; st.vmax = -1e9; }
    /* 状态 iL（供电线电流）、iC（进电容支路的电流）、vC（电容电压）；iL = 输出级电流 + iC */
    function decStep(st, Lc) {
      var h = DEC.h, t = st.n * h;
      if (Lc < 0) { st.vp = decVp(t, 0, 0, Lc); st.iL = ild(t); st.iC = 0; }
      else {
        var f = function (tt, a, b, c) { var vp = decVp(tt, a, c, Lc), q = (vp - c) / Lc; return [dild(tt) + q, q, b / DEC.C, vp]; };
        var s0 = st.iL, s1 = st.iC, s2 = st.vC;
        var d1 = f(t, s0, s1, s2); st.vp = d1[3];
        var d2 = f(t + h / 2, s0 + h / 2 * d1[0], s1 + h / 2 * d1[1], s2 + h / 2 * d1[2]);
        var d3 = f(t + h / 2, s0 + h / 2 * d2[0], s1 + h / 2 * d2[1], s2 + h / 2 * d2[2]);
        var d4 = f(t + h, s0 + h * d3[0], s1 + h * d3[1], s2 + h * d3[2]);
        st.iL = s0 + h / 6 * (d1[0] + 2 * d2[0] + 2 * d3[0] + d4[0]);
        st.iC = s1 + h / 6 * (d1[1] + 2 * d2[1] + 2 * d3[1] + d4[1]);
        st.vC = s2 + h / 6 * (d1[2] + 2 * d2[2] + 2 * d3[2] + d4[2]);
      }
      if (st.vp < st.vmin) st.vmin = st.vp; if (st.vp > st.vmax) st.vmax = st.vp;
      st.n++;
    }
    /* 一个周期（Tc）里电源脚电压的峰峰值（V） */
    function decMeasure(Lc) { var st = decNew(), N = Math.round(DEC.Tc / DEC.h), i; for (i = 0; i < N; i++) decStep(st, Lc); return st.vmax - st.vmin; }

    /* ---- 容性负载：运放（单极点 A0 = 1e5、fp = 10 Hz → GBW = 1 MHz）+ 输出电阻 R_o + 隔离电阻 R_iso + 负载电容 C_L；反馈取在 R_iso 之前（运放输出脚）。 ---- */
    var CAP = { A0: 1e5, fp: 10, Ro: 50, h: 20e-9, t0: 10e-6, Tc: 150e-6, Tm: 400e-6, vin: 0.2 };
    function capNew(t0) { return { n: 0, vi: 0, vC: 0, t0: t0, peak: 0 }; }
    function capRestart(st) { st.n = 0; st.vi = 0; st.vC = 0; st.peak = 0; }
    function capStep(st, beta, Riso, CL) {
      var h = CAP.h, wp = 2 * Math.PI * CAP.fp, t = st.n * h, vin = t >= st.t0 ? CAP.vin : 0;
      var f = function (vi, vC) { var i = (vi - vC) / (CAP.Ro + Riso), vo = vi - CAP.Ro * i; return [wp * (CAP.A0 * (vin - beta * vo) - vi), i / CL]; };
      var a = st.vi, b = st.vC;
      var d1 = f(a, b), d2 = f(a + h / 2 * d1[0], b + h / 2 * d1[1]), d3 = f(a + h / 2 * d2[0], b + h / 2 * d2[1]), d4 = f(a + h * d3[0], b + h * d3[1]);
      st.vi = a + h / 6 * (d1[0] + 2 * d2[0] + 2 * d3[0] + d4[0]);
      st.vC = b + h / 6 * (d1[1] + 2 * d2[1] + 2 * d3[1] + d4[1]);
      if (st.vC > st.peak) st.peak = st.vC;
      st.n++;
    }
    /* 阶跃过冲（%）：输入从 0 突然变到 0.2 V，量输出（C_L 两端）的最高点相对最终值多出多少 */
    function capMeasure(CL, Riso, gain) {
      var beta = 1 / gain, st = capNew(0), N = Math.round(CAP.Tm / CAP.h), i;
      for (i = 0; i < N; i++) capStep(st, beta, Riso, CL);
      var fin = CAP.vin * CAP.A0 / (1 + CAP.A0 * beta);
      return { os: Math.max(0, (st.peak / fin - 1) * 100), peak: st.peak, fin: fin };
    }
    /* 环路增益 L = β·A(s)·(1 + sR_iso·C_L)/(1 + s(R_o + R_iso)·C_L)：穿越频率（|L| = 1）和相位裕度（度） */
    function pmOf(CL, Riso, gain) {
      var beta = 1 / gain, wp = 2 * Math.PI * CAP.fp, Ro = CAP.Ro;
      function lmag(f) { var w = 2 * Math.PI * f, a = Math.sqrt(1 + (w / wp) * (w / wp)), nu = Math.sqrt(1 + (w * Riso * CL) * (w * Riso * CL)), de = Math.sqrt(1 + (w * (Ro + Riso) * CL) * (w * (Ro + Riso) * CL)); return beta * CAP.A0 / a * nu / de; }
      function lph(f) { var w = 2 * Math.PI * f; return -Math.atan(w / wp) + Math.atan(w * Riso * CL) - Math.atan(w * (Ro + Riso) * CL); }
      var lo = 1, hi = 1e8, k, m;
      for (k = 0; k < 200; k++) { m = Math.sqrt(lo * hi); if (lmag(m) > 1) lo = m; else hi = m; }
      return { fc: lo, pm: 180 + lph(lo) * 180 / Math.PI };
    }
    return { DEC: DEC, LCV: LCV, ild: ild, decNew: decNew, decRestart: decRestart, decStep: decStep, decMeasure: decMeasure, CAP: CAP, capNew: capNew, capRestart: capRestart, capStep: capStep, capMeasure: capMeasure, pmOf: pmOf };
  })();
  /*CORE-END*/

  const OPEN = 1e12;
  const P = { mode: 'amp', VCC: 12, VEE: -12, Vs: 10.5, Vc: 0, single: false, A: 0.2, f: 1000, sigOn: true, vdc: null, prot: false, RIN: 10e3, dec: false, cd: 'none', cdBroken: false, riso: 0, cl: 0, load: true, bias: false, rb2open: false, rail: 'gen', leak: false, guard: false, Rleak: 100e9, Iph: 10e-12, RFleak: 1e9, Vtr: 12, Vgd: 1e-3, gain: 11, vpv: 12, iLd: 0, iCd: 0, iLoad: 0, isNew: null };
  const dual = () => !P.single, isLeak = () => P.mode === 'leak';
  const tran = {
    dec: null, cap: null, ad: 0, ac: 0,
    lc() { return (P.cd === 'none' || P.cdBroken) ? -1 : OUCORE.LCV[P.cd]; },
    reset() {
      const D = OUCORE.DEC, C = OUCORE.CAP;
      this.dec = OUCORE.decNew(); this.dec.tr = []; this.dec.prev = null; this.dec.pp = null;
      this.cap = OUCORE.capNew(C.t0); this.cap.tr = []; this.cap.prev = null; this.cap.os = null;
      this.ad = 0; this.ac = 0; P.vpv = D.Vcc; P.iLd = 0; P.iCd = 0; P.iLoad = 0;
    },
    /* T = 这一帧在电路里对应的时间（画面 dt × 时间倍率） */
    advance(T) {
      if (P.mode === 'dec') {
        const D = OUCORE.DEC, N = Math.round(D.Tc / D.h), st = this.dec, Lc = this.lc(); let g = 0;
        this.ad += T;
        while (this.ad >= D.h && g++ < 40000) {
          this.ad -= D.h; OUCORE.decStep(st, Lc);
          const k = st.n - 1; if (k % 20 === 0) st.tr.push([k * D.h * 1e9, (st.vp - D.Vcc) * 1e3]);
          if (st.n >= N) { st.pp = (st.vmax - st.vmin) * 1e3; st.prev = st.tr; st.tr = []; OUCORE.decRestart(st); }
        }
        if (g >= 40000) this.ad = 0;
        P.vpv = st.vp; P.iLd = st.iL; P.iCd = st.iC; P.iLoad = OUCORE.ild(st.n * D.h);
      } else if (P.mode === 'capl') {
        const C = OUCORE.CAP, N = Math.round(C.Tc / C.h), st = this.cap, beta = 1 / P.gain; let g = 0;
        this.ac += T;
        while (this.ac >= C.h && g++ < 40000) {
          this.ac -= C.h; OUCORE.capStep(st, beta, P.riso, P.cl);
          const k = st.n - 1; if (k % 5 === 0) st.tr.push([k * C.h * 1e6, st.vC]);
          if (st.n >= N) { st.prev = st.tr; st.tr = []; OUCORE.capRestart(st); }
        }
        if (g >= 40000) this.ac = 0;
      }
    }
  };
  tran.reset();
  /* 预先算好的数：电源脚毛刺峰峰值（mV）；容性负载的过冲 / 相位裕度按需算（带缓存） */
  const MEAS = { dec: {} };
  ['none', 'near', 'far', 'entry'].forEach(k => { MEAS.dec[k] = OUCORE.decMeasure(OUCORE.LCV[k]) * 1e3; });
  const capCache = {};
  const capOf = (CL, Riso, gain) => { const k = [CL, Riso, gain].join(); return capCache[k] || (capCache[k] = Object.assign(OUCORE.capMeasure(CL, Riso, gain), OUCORE.pmOf(CL, Riso, gain))); };

  CircuitLayouts.opuse = {
    P, vmax: 12, voff: 12, tran, core: OUCORE, meas: MEAS, capOf,
    get inGain() { return P.mode === 'prot' ? 1 : 5; }, get scopeAmp() { return P.mode === 'prot' ? 30 : 3; },
    build(net) {
      net.add({ type: 'V', id: 'VCC', a: 'vcc', b: 'gnd', v: () => P.VCC, Rs: 0.05 });
      net.add({ type: 'V', id: 'VEE', a: 'vee', b: 'gnd', v: () => P.VEE, Rs: 0.05 });
      net.add({ type: 'V', id: 'VS', a: 'src', b: 'gnd', v: t => P.vdc != null ? P.vdc : P.sigOn ? P.A * Math.sin(2 * Math.PI * P.f * t) : 0, Rs: 1 });
      net.add({ type: 'R', id: 'RIN', a: 'src', b: 'inp', R: 0.01 });
      net.add({ type: 'C', id: 'CIN', a: 'src', b: 'inp', C: 1e-18, vp: 0 });
      net.add({ type: 'D', id: 'D1', a: 'inp', b: 'vcc', Is: 1e-30 });
      net.add({ type: 'D', id: 'D2', a: 'vee', b: 'inp', Is: 1e-30 });
      net.add({ type: 'OA', id: 'OA', p: 'inp', n: 'inn', o: 'x', A: 1e5, Vs: P.Vs, Ro: 50, fp: [10] });
      net.add({ type: 'V', id: 'VSH', a: 'oa', b: 'x', v: () => P.Vc, Rs: 0.01 });   // 单电源时把运放的"摆动中心"抬到电源中点
      net.add({ type: 'R', id: 'RF', a: 'oa', b: 'inn', R: 10e3 });
      net.add({ type: 'R', id: 'R1', a: 'inn', b: 'g1', R: 1e3 });
      net.add({ type: 'R', id: 'GW', a: 'g1', b: 'gnd', R: 0.01 });
      net.add({ type: 'C', id: 'CG', a: 'g1', b: 'gnd', C: 1e-18, vp: 0 });
      net.add({ type: 'R', id: 'RISO', a: 'oa', b: 'out', R: 0.01 });
      net.add({ type: 'R', id: 'RL', a: 'out', b: 'gnd', R: 1e9 });
      net.add({ type: 'C', id: 'CLN', a: 'out', b: 'gnd', C: 1e-18, vp: 0 });
      net.add({ type: 'R', id: 'RB1', a: 'vcc', b: 'inp', R: OPEN });
      net.add({ type: 'R', id: 'RB2', a: 'inp', b: 'gnd', R: OPEN });
      net.add({ type: 'C', id: 'CB', a: 'inp', b: 'gnd', C: 1e-18, vp: 0 });
      net.add({ type: 'V', id: 'VPN', a: 'vp', b: 'gnd', v: () => P.mode === 'dec' ? P.vpv : P.VCC, Rs: 0.01 });
      net.add({ type: 'R', id: 'RLK', a: 'vcc', b: 'gr', R: OPEN });
      net.add({ type: 'R', id: 'RLG', a: 'gr', b: 'inn', R: OPEN });
      net.add({ type: 'R', id: 'GRG', a: 'gr', b: 'gnd', R: OPEN });
      net.add({ type: 'I', id: 'IPH', a: 'gnd', b: 'inn', I: 0 });
    },
    apply(net) {
      const by = net.by, lk = isLeak();
      by.OA.Vs = P.Vs;
      by.RIN.R = P.prot ? P.RIN : P.bias ? OPEN : 0.01; by.CIN.C = P.bias ? 1e-6 : 1e-18;
      by.D1.Is = by.D2.Is = P.prot ? 1e-14 : 1e-30;
      by.RF.R = lk ? P.RFleak : Math.max(0.01, (P.gain - 1) * 1e3); by.R1.R = lk ? OPEN : 1e3; by.GW.R = P.bias ? OPEN : 0.01; by.CG.C = P.bias ? 10e-6 : 1e-18;
      by.RISO.R = P.riso > 0 ? P.riso : 0.01; by.RL.R = P.load ? 10e3 : 1e9;
      by.RB1.R = P.bias ? 10e3 : OPEN; by.RB2.R = P.bias && !P.rb2open ? 10e3 : OPEN; by.CB.C = P.bias ? 10e-6 : 1e-18;
      by.RLK.R = lk ? P.Rleak : OPEN; by.RLG.R = lk ? (P.guard ? P.Rleak : 0.01) : OPEN; by.GRG.R = lk && P.guard ? 0.01 : OPEN; by.IPH.I = lk ? P.Iph : 0;
    },
    wires: [
      /* 地线 */
      { node: 'gnd', pts: [[-7, 2.0], [-7, 3.0], [-4.0, 3.0]], cur: n => -n.by.VS.i },
      { node: 'gnd', pts: [[-4.0, 3.0], [-1.8, 3.0]], cur: n => -n.by.VS.i + n.by.RB2.i + n.by.CB.i },
      { node: 'gnd', pts: [[-1.8, 3.0], [4.6, 3.0]], cur: n => -n.by.VS.i + n.by.RB2.i + n.by.CB.i + n.by.R1.i },
      { node: 'gnd', pts: [[4.6, 3.0], [7, 3.0]], cur: n => -n.by.VS.i + n.by.RB2.i + n.by.CB.i + n.by.R1.i + n.by.RL.i + (P.dec ? P.iLoad + P.iCd : 0) },
      { node: 'gnd', pts: [[7, 3.0], [8.4, 3.0]], cur: n => n.by.VEE.i, cond: dual },
      { node: 'gnd', pts: [[7, 1.6], [7, 3.0]], cur: n => -n.by.VCC.i },
      { node: 'gnd', pts: [[8.4, 3.0], [8.4, 3.2]], cur: n => n.by.VEE.i, cond: dual },
      /* V_CC 线 */
      { node: 'vcc', pts: [[7, -1.6], [7, -4], [3.4, -4]], cur: n => P.dec ? P.iLd : n.by.VCC.i },
      { node: 'vcc', pts: [[3.4, -4], [-2.6, -4]], cur: n => n.by.RB1.i - n.by.D1.i },
      { node: 'vcc', pts: [[-2.6, -4], [-4.0, -4]], cur: n => n.by.RB1.i },
      { node: 'vcc', pts: [[-4.0, -4], [-4.0, -3.4]], cur: n => n.by.RB1.i, cond: () => P.bias },
      { node: 'vcc', pts: [[-2.6, -3.1], [-2.6, -4]], cur: n => n.by.D1.i, cond: () => P.prot },
      { node: 'vcc', pts: [[-3.4, -4], [-3.4, -3.4]], cur: n => n.by.RLK.i, cond: isLeak },
      /* V_EE 线 */
      { node: 'vee', pts: [[8.4, 3.9], [8.4, 4.2], [-2.6, 4.2]], cur: n => n.by.D2.i, cond: dual },
      { node: 'vee', pts: [[-2.6, 4.2], [-2.6, 3.7]], cur: n => n.by.D2.i, cond: () => P.prot },
      /* 输入：信号源 → (R_in 或 C_in) → 同相端 */
      { node: 'src', pts: [[-7, 0.4], [-7, -0.5], [-6.2, -0.5]], cur: n => n.by.VS.i },
      { node: 'src', pts: [[-6.2, -0.5], [-4.6, -0.5]], cur: n => n.by.RIN.i, cond: () => !P.prot && !P.bias },
      { node: 'inp', pts: [[-4.6, -0.5], [-4.0, -0.5]], cur: n => n.by.RIN.i + n.by.CIN.i },
      { node: 'inp', pts: [[-4.0, -0.5], [-2.6, -0.5]], cur: n => n.by.D1.i - n.by.D2.i },
      { node: 'inp', pts: [[-2.6, -0.5], [-1, -0.5]], cur: () => 0 },
      { node: 'inp', pts: [[-2.6, -0.5], [-2.6, -0.9]], cur: n => n.by.D1.i, cond: () => P.prot },
      { node: 'inp', pts: [[-2.6, 1.1], [-2.6, -0.5]], cur: n => n.by.D2.i, cond: () => P.prot },
      /* 偏置网络（单电源） */
      { node: 'inp', pts: [[-4.0, -1.4], [-4.0, -0.5]], cur: n => n.by.RB1.i, cond: () => P.bias },
      { node: 'inp', pts: [[-4.0, -0.5], [-4.0, 0.3]], cur: n => n.by.RB2.i + n.by.CB.i, cond: () => P.bias },
      { node: 'inp', pts: [[-4.0, 0.3], [-3.4, 0.3]], cur: n => n.by.CB.i, cond: () => P.bias },
      { node: 'gnd', pts: [[-4.0, 2.3], [-4.0, 3.0]], cur: n => n.by.RB2.i, cond: () => P.bias },
      { node: 'gnd', pts: [[-3.4, 2.3], [-3.4, 3.0]], cur: n => n.by.CB.i, cond: () => P.bias },
      /* 运放、反馈 */
      { node: 'inn', pts: [[-1.8, 0.5], [-1, 0.5]], cur: () => 0 },
      { node: 'inn', pts: [[-1.4, -1.6], [-1.8, -1.6], [-1.8, 0.9]], cur: n => n.by.RF.i },
      { node: 'g1', pts: [[-1.8, 1.9], [-1.8, 2.1]], cur: n => n.by.R1.i, cond: () => !isLeak() },
      { node: 'g1', pts: [[-1.8, 2.1], [-1.8, 3.0]], cur: n => n.by.R1.i, cond: () => !P.bias && !isLeak() },
      { node: 'gnd', pts: [[-1.8, 2.9], [-1.8, 3.0]], cur: n => n.by.R1.i, cond: () => P.bias },
      { node: 'oa', pts: [[1.2, 0], [2.2, 0]], cur: n => n.by.VSH.i },
      { node: 'oa', pts: [[2.2, 0], [2.2, -1.6], [1.4, -1.6]], cur: n => n.by.RF.i },
      { node: 'oa', pts: [[2.2, 0], [4.0, 0]], cur: n => n.by.RISO.i, cond: () => !(P.riso > 0) },
      { node: 'oa', pts: [[2.2, 0], [2.6, 0]], cur: n => n.by.RISO.i, cond: () => P.riso > 0 },
      { node: 'out', pts: [[4.0, 0], [5.2, 0]], cur: n => n.by.RISO.i },
      { node: 'out', pts: [[5.2, 0], [5.2, 0.6]], cur: n => n.by.RL.i, cond: () => P.load },
      { node: 'gnd', pts: [[5.2, 2.4], [5.2, 3.0]], cur: n => n.by.RL.i, cond: () => P.load },
      { node: 'out', pts: [[5.2, 0], [6.2, 0], [6.2, 0.6]], cur: () => 0, cond: () => P.cl > 0 },
      { node: 'gnd', pts: [[6.2, 2.4], [6.2, 3.0]], cur: () => 0, cond: () => P.cl > 0 },
      /* 电源脚旁：供电线 L_s + R_s、输出级突然多拉的电流、去耦电容 */
      { node: 'vcc', pts: [[3.4, -4], [3.4, -3.6]], cur: () => P.iLd, cond: () => P.dec },
      { node: 'vp', pts: [[3.4, -2.2], [3.4, -1.9]], cur: () => P.iLd, cond: () => P.dec },
      { node: 'vp', pts: [[3.4, -1.9], [0.3, -1.9]], cur: () => 0, cond: () => P.dec },
      { node: 'vp', pts: [[3.4, -1.9], [4.6, -1.9]], cur: () => P.iLoad + P.iCd, cond: () => P.dec },
      { node: 'vp', pts: [[4.6, -1.9], [4.6, -1.7]], cur: () => P.iLoad, cond: () => P.dec },
      { node: 'gnd', pts: [[4.6, -0.3], [4.6, 3.0]], cur: () => P.iLoad, cond: () => P.dec },
      { node: 'vp', pts: [[4.6, -1.9], [5.8, -1.9], [5.8, -1.7]], cur: () => P.iCd, cond: () => P.dec && P.cd !== 'none' },
      { node: 'gnd', pts: [[5.8, -0.3], [5.8, 3.0]], cur: () => P.iCd, cond: () => P.dec && P.cd !== 'none' },
      /* 高阻漏电：板面漏电细管、保护环、光电流 */
      { node: 'gr', pts: [[-3.4, -2.2], [-3.4, -1.6]], cur: n => n.by.RLK.i, cond: isLeak },
      { node: 'gr', pts: [[-3.4, -1.6], [-3.2, -1.6]], cur: n => n.by.RLG.i, cond: isLeak },
      { node: 'inn', pts: [[-2.0, -1.6], [-1.8, -1.6]], cur: n => n.by.RLG.i, cond: isLeak },
      { node: 'gr', pts: [[-3.4, -1.6], [-4.4, -1.6], [-4.4, 3.0]], cur: n => n.by.GRG.i, cond: () => isLeak() && P.guard },
      { node: 'inn', pts: [[-2.4, 0.4], [-2.4, 0.2], [-1.8, 0.2]], cur: n => n.by.IPH.i, cond: isLeak },
      { node: 'gnd', pts: [[-2.4, 2.2], [-2.4, 3.0]], cur: n => n.by.IPH.i, cond: isLeak }
    ],
    comps: [
      { id: 'VCC', sym: 'V_CC', sub: () => P.single ? '+5 V' : '+12 V', kind: 'V', na: 'gnd', pa: [7, 1.6], nb: 'vcc', pb: [7, -1.6], label: () => P.single ? 'V_CC (+5 V)' : 'V_CC (+12 V)', soft: 'große Wasserpumpe V_CC', lp: [7, 0], lnode: 'vcc', ldx: -0.6, lcls: 'left' },
      { id: 'VEE', sym: 'V_EE', sub: '−12 V', kind: 'V', na: 'vee', pa: [8.4, 3.9], nb: 'gnd', pb: [8.4, 3.2], label: 'V_EE (−12 V)', soft: 'negative Wasserpumpe V_EE', lp: [8.4, 3.6], lnode: 'vee', ldx: 0.5, cond: dual },
      { id: 'VS', sym: 'u_s', sub: '1 kHz', kind: 'S', na: 'gnd', pa: [-7, 2.0], nb: 'src', pb: [-7, 0.4], label: () => isLeak() ? 'nicht invertierender Eingang an Masse (0 V)' : P.mode === 'prot' ? 'Eingang (versehentlich an ±30 V)' : 'Signalquelle u_s', soft: () => isLeak() ? 'nicht invertierender Eingang am Wasserbecken' : P.mode === 'prot' ? 'Eingangskolben (versehentlich große Kraft)' : 'kleiner Kolben u_s', lp: [-7, 1.2], lnode: 'src', ldx: 0.7 },
      { id: 'RIN', sym: 'R_in', kind: 'R', na: 'src', pa: [-6.2, -0.5], nb: 'inp', pb: [-4.6, -0.5], label: 'Strombegrenzungswiderstand R_in (10 kΩ)', soft: 'Strombegrenzungsrohr R_in', lp: [-5.4, -0.5], lnode: 'inp', ldx: 0, ldz: -0.45, lcls: 'left', cond: () => P.prot },
      { id: 'CIN', sym: 'C_in', kind: 'C', na: 'src', pa: [-6.2, -0.5], nb: 'inp', pb: [-4.6, -0.5], label: 'Koppelkondensator C_in (1 µF)', soft: 'Gummimembran C_in', lp: [-5.4, -0.5], lnode: 'inp', ldx: 0, ldz: -0.45, lcls: 'left', cond: () => P.bias },
      { id: 'D1', sym: 'D_1', kind: 'D', na: 'inp', pa: [-2.6, -0.9], nb: 'vcc', pb: [-2.6, -3.1], label: 'Klemmdiode D_1 (nach +V)', soft: 'Rückschlagventil D_1', lp: [-2.6, -2.0], lnode: 'vcc', ldx: 0.4, cond: () => P.prot },
      { id: 'D2', sym: 'D_2', kind: 'D', na: 'vee', pa: [-2.6, 3.7], nb: 'inp', pb: [-2.6, 1.1], label: 'Klemmdiode D_2 (nach −V)', soft: 'Rückschlagventil D_2', lp: [-2.6, 2.4], lnode: 'vee', ldx: -0.4, lcls: 'left', cond: () => P.prot },
      { id: 'RB1', sym: 'R_b1', sside: -1, kind: 'R', na: 'vcc', pa: [-4.0, -3.4], nb: 'inp', pb: [-4.0, -1.4], label: 'R_b1 (10 kΩ)', soft: 'Teilerrohr R_b1', lp: [-4.0, -2.4], lnode: 'inp', ldx: -0.4, lcls: 'left', cond: () => P.bias },
      { id: 'RB2', sym: 'R_b2', sside: -1, kind: 'R', na: 'inp', pa: [-4.0, 0.3], nb: 'gnd', pb: [-4.0, 2.3], label: 'R_b2 (10 kΩ)', soft: 'dünnes Ablaufrohr R_b2', lp: [-4.0, 1.3], lnode: 'inp', ldx: -0.4, lcls: 'left', cond: () => P.bias },
      { id: 'CB', sym: 'C_b', kind: 'C', na: 'inp', pa: [-3.4, 0.3], nb: 'gnd', pb: [-3.4, 2.3], label: 'Überbrückungskondensator C_b (10 µF)', soft: 'Überbrückungs-Gummimembran C_b', lp: [-3.4, 1.3], lnode: 'inp', ldx: 0.35, cond: () => P.bias },
      { id: 'OA', kind: 'A', sym: 'A', np: 'inp', pp: [-1, -0.5], nn: 'inn', pn: [-1, 0.5], no: 'oa', po: [1.2, 0], pos: [0, 0], label: 'OPV', soft: 'Superventil (OPV)', lnode: 'oa', ldx: 0.5, ldz: 0.95 },
      { id: 'RF', sym: 'R_f', kind: 'R', na: 'oa', pa: [1.4, -1.6], nb: 'inn', pb: [-1.4, -1.6], label: () => isLeak() ? 'R_f (1 GΩ)' : 'R_f (' + (P.gain - 1) + ' kΩ)', soft: () => isLeak() ? 'extrem dünnes Rücklaufrohr R_f' : 'Rücklaufrohr R_f', lp: [0, -1.6], lnode: 'oa', ldx: 0, ldz: -0.5, lcls: 'left' },
      { id: 'R1', sym: 'R_1', sside: -1, kind: 'R', na: 'inn', pa: [-1.8, 0.9], nb: 'g1', pb: [-1.8, 1.9], label: 'R_1 (1 kΩ)', soft: 'dünnes Rohr R_1 nach Masse', lp: [-1.8, 1.4], lnode: 'inn', ldx: -0.4, lcls: 'left', cond: () => !isLeak() },
      { id: 'CG', sym: 'C_g', kind: 'C', na: 'g1', pa: [-1.8, 2.1], nb: 'gnd', pb: [-1.8, 2.9], label: 'C_g (10 µF)', soft: 'Gummimembran C_g', lp: [-1.8, 2.5], lnode: 'g1', ldx: 0.45, cond: () => P.bias },
      { id: 'RISO', sym: 'R_iso', kind: 'R', na: 'oa', pa: [2.6, 0], nb: 'out', pb: [4.0, 0], label: () => 'Isolationswiderstand R_iso (' + P.riso + ' Ω)', soft: () => 'Isolationsrohr R_iso (' + P.riso + ' Ω)', lp: [3.3, 0], lnode: 'out', ldx: 0, ldz: 0.5, lcls: 'left', cond: () => P.riso > 0 },
      { id: 'RL', sym: 'R_L', kind: 'R', na: 'out', pa: [5.2, 0.6], nb: 'gnd', pb: [5.2, 2.4], label: 'Last R_L (10 kΩ)', soft: 'Lastrohr R_L', lp: [5.2, 1.5], lnode: 'out', ldx: -0.4, lcls: 'left', cond: () => P.load },
      { id: 'CLN', sym: 'C_L', kind: 'C', na: 'out', pa: [6.2, 0.6], nb: 'gnd', pb: [6.2, 2.4], label: () => 'Kabelkapazität C_L (' + (P.cl >= 1e-6 ? P.cl * 1e6 + ' µF' : P.cl * 1e9 + ' nF') + ')', soft: () => 'große Kabel-Gummimembran C_L (' + P.cl * 1e9 + ' nF)', lp: [6.2, 1.5], lnode: 'out', ldx: 0.45, cond: () => P.cl > 0 },
      { id: 'LS', sym: 'L_s + R_s', sside: -1, kind: 'R', na: 'vcc', pa: [3.4, -3.6], nb: 'vp', pb: [3.4, -2.2], label: 'Versorgungsleitung L_s = 100 nH, R_s = 0.5 Ω', soft: 'langes, dünnes Wasserrohr (Wasser hat Trägheit) L_s', lp: [3.4, -2.9], lnode: 'vp', ldx: -0.4, lcls: 'left', cond: () => P.dec },
      { id: 'ILD', sym: 'i_load', kind: 'I', na: 'vp', pa: [4.6, -1.7], nb: 'gnd', pb: [4.6, -0.3], label: 'Endstufe zieht plötzlich 20 mA mehr', soft: 'plötzlich weiter geöffneter Auslass (20 mA)', lp: [4.6, -1.0], lnode: 'vp', ldx: 0.5, cond: () => P.dec },
      { id: 'CD', sym: 'C_d', kind: 'C', na: 'vp', pa: [5.8, -1.7], nb: 'gnd', pb: [5.8, -0.3], label: () => 'Abkoppelkondensator C_d (0.1 µF, Zuleitungsinduktivität ' + (P.cd === 'far' ? '30' : P.cd === 'entry' ? '100' : '1') + ' nH)', soft: 'kleiner Vorratstank C_d', lp: [5.8, -1.0], lnode: 'vp', ldx: 0.45, cond: () => P.dec && P.cd !== 'none' },
      { id: 'RLK', sym: 'R_leak', sside: -1, kind: 'R', na: 'vcc', pa: [-3.4, -3.4], nb: 'gr', pb: [-3.4, -2.2], label: 'Leckstrom über die Platine 100 GΩ', soft: 'dünnes Leckagerohr auf der Platine (100 GΩ)', lp: [-3.4, -2.8], lnode: 'gr', ldx: -0.4, lcls: 'left', cond: isLeak },
      { id: 'RLG', sym: 'R_lg', kind: 'R', na: 'gr', pa: [-3.2, -1.6], nb: 'inn', pb: [-2.0, -1.6], label: () => P.guard ? 'Leckstrom vom Schutzring zum Eingangspin 100 GΩ' : 'Leckstrom direkt zum Eingangspin', soft: () => P.guard ? 'dünnes Leckagerohr vom Ring zum Eingangspin' : 'Leckwasser direkt zum −-Eingang', lp: [-2.6, -1.6], lnode: 'inn', ldx: 0, ldz: -0.5, lcls: 'left', cond: isLeak },
      { id: 'IPH', sym: 'I_ph', sub: '10 pA', kind: 'I', na: 'gnd', pa: [-2.4, 2.2], nb: 'inn', pb: [-2.4, 0.4], label: 'Fotostrom I_ph (10 pA)', soft: 'extrem dünner Fotostrom I_ph', lp: [-2.4, 1.3], lnode: 'inn', ldx: -0.4, lcls: 'left', cond: isLeak }
    ],
    grounds: [{ at: [1.5, 3.0] }],
    schemText: [{ t: 'u_o', at: [4.6, -0.55], c: '#c2410c', cond: () => !P.dec && !isLeak() }, { t: 'u_P', at: [-3.3, -0.95], c: '#1f5fe0', cond: () => !P.dec }, { t: 'U_vp', at: [2.4, -2.35], c: '#c2410c', cond: () => P.dec }],
    probes: [
      { node: 'inp', pt: [-3.3, -0.5], label: 'u_P', soft: 'Wasserstand am +-Eingang', dz: -0.5, cond: () => !P.dec && !isLeak() },
      { node: 'out', pt: [4.6, 0], label: 'u_o', soft: 'Wasserstand am Ausgang', dz: 0.5, cond: () => !P.dec },
      { node: 'vp', pt: [2.2, -1.9], label: 'U_vp', soft: 'Wasserstand am Versorgungseingang', dz: -0.5, cond: () => P.dec }
    ],
    inLabel: () => P.mode === 'prot' ? 'u_s (Anschlussklemme)' : 'u_s', outLabel: () => 'u_o', outGain: () => 1, thirdLabel: () => P.mode === 'prot' ? 'OPV-Plus-Eingangspin u_P' : null,
    probe(net, W) { return [W.t, net.v('src'), net.v('out'), net.v('inp')]; },
    /* 后面的面板：时域小仿真的曲线图（电源脚毛刺、阶跃响应）和高阻漏电的柱状图 */
    loadLine(c, g, net, W) {
      const { X0, Y0, PW, PH, ink, mut, soft } = g, T = tran;
      const frame = (xmax, ymin, ymax, xt, yt, xfmt, yfmt, xl, yl) => {
        const X = x => X0 + x / xmax * PW, Y = y => Y0 - (y - ymin) / (ymax - ymin) * PH;
        c.font = '600 24px sans-serif'; c.fillStyle = mut; c.textAlign = 'center';
        xt.forEach(v => c.fillText(xfmt(v), X(v), Y0 + 30)); c.textAlign = 'right'; yt.forEach(v => { c.fillText(yfmt(v), X0 - 10, Y(v) + 8); c.strokeStyle = 'rgba(122,112,104,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X0, Y(v)); c.lineTo(X0 + PW, Y(v)); c.stroke(); });
        c.textAlign = 'right'; c.fillText(xl, X0 + PW, Y0 + 56); c.textAlign = 'left'; c.fillText(yl, 10, 64);
        return { X, Y };
      };
      const line = (pts, X, Y, col, w, dash) => { if (pts.length < 2) return; c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); c.stroke(); c.setLineDash([]); };
      c.textAlign = 'left';
      if (P.mode === 'dec') {
        const nm = { none: 'kein Abkoppelkondensator', near: '0.1 µF direkt am Versorgungspin (Zuleitungsinduktivität 1 nH)', far: '0.1 µF 3 cm vom Versorgungspin entfernt (Zuleitungsinduktivität 30 nH)', entry: '0.1 µF am Versorgungseingang (100 nH dazwischen)' }, k = P.cdBroken ? 'none' : P.cd;
        c.fillStyle = ink; c.font = '800 36px sans-serif'; c.fillText(soft ? 'Kleine Schwankung des Wasserstands am OPV-Versorgungseingang (vergrößert, in mV)' : 'Spannungsspitzen am OPV-Versorgungspin (relativ zu 12 V, in mV)', X0, 34);
        const { X, Y } = frame(1500, -240, 60, [0, 500, 1000, 1500], [-200, -100, 0], v => v + ' ns', v => v, 'Zeit / ns (real im ns-Bereich, hier etwa 1e6-fach verlangsamt)', 'mV');
        if (T.dec.prev) line(T.dec.prev, X, Y, 'rgba(194,65,12,.3)', 4);
        line(T.dec.tr, X, Y, '#c2410c', 6);
        const pp = MEAS.dec[k], cur = T.dec.tr.length ? T.dec.tr[T.dec.tr.length - 1] : null;
        if (cur) { c.fillStyle = '#d97706'; c.beginPath(); c.arc(X(cur[0]), Y(cur[1]), 12, 0, 7); c.fill(); }
        c.font = '800 30px sans-serif'; c.fillStyle = '#c2410c'; c.textAlign = 'left'; c.fillText(nm[k] + ': Spitze-Spitze ' + (pp >= 100 ? pp.toFixed(0) : pp.toFixed(1)) + ' mV', X0 + 30, 120);
      } else if (P.mode === 'capl') {
        const m = capOf(P.cl, P.riso, P.gain), st = T.cap, ideal = OUCORE.CAP.vin * P.gain, nd = ideal < 1 ? 2 : 1;
        c.fillStyle = ink; c.font = '800 36px sans-serif'; c.fillText(soft ? 'Sprung: Wie der Ausgangswasserstand dem Ziel folgt' : 'Sprungantwort: Eingang springt plötzlich von 0 auf 0.2 V, gemessen wird der Ausgang an C_L', X0, 34);
        const { X, Y } = frame(150, 0, ideal * 1.65, [0, 50, 100, 150], [0, ideal / 2, ideal, ideal * 1.5], v => v + ' µs', v => v.toFixed(nd) + ' V', 'Zeit / µs', 'u_o');
        line([[0, 0], [OUCORE.CAP.t0 * 1e6, 0], [OUCORE.CAP.t0 * 1e6, ideal], [150, ideal]], X, Y, 'rgba(122,112,104,.8)', 4, [14, 10]);
        if (st.prev) line(st.prev, X, Y, 'rgba(194,65,12,.3)', 4);
        line(st.tr, X, Y, '#c2410c', 6);
        const cur = st.tr.length ? st.tr[st.tr.length - 1] : null; if (cur) { c.fillStyle = '#d97706'; c.beginPath(); c.arc(X(cur[0]), Y(cur[1]), 12, 0, 7); c.fill(); }
        c.font = '800 30px sans-serif'; c.fillStyle = '#c2410c'; c.textAlign = 'left'; c.fillText('C_L = ' + +(P.cl * 1e9).toPrecision(3) + ' nF, R_iso = ' + P.riso + ' Ω, Verstärkung ' + P.gain + ': Überschwingen ' + m.os.toFixed(1) + ' %, Phasenrand ' + m.pm.toFixed(0) + '°', X0 + 30, 120);
      } else if (P.mode === 'leak') {
        const s = Math.abs(P.Iph * P.RFleak) * 1e3, e1 = P.Vtr / P.Rleak * P.RFleak * 1e3, e2 = P.Vgd / P.Rleak * P.RFleak * 1e3;
        c.fillStyle = ink; c.font = '800 36px sans-serif'; c.fillText(soft ? 'Gewünschte Wasserstandsänderung und Fehler durch Leckage (mV)' : 'Ausgang: gewünschtes Signal und Fehler durch Leckstrom (mV)', X0, 34);
        const bars = [['gewünschtes Signal', s, '#1f5fe0'], ['Leckfehler (ohne Schutzring)', e1, '#c2410c'], ['Leckfehler (mit Schutzring)', e2, '#0f766e']], ym = Math.max(e1, s) * 1.1;
        bars.forEach((b, i) => { const x = X0 + 90 + i * 400, h = Math.max(2, b[1] / ym * (PH - 40)); c.fillStyle = b[2]; c.fillRect(x, Y0 - h, 220, h); c.fillStyle = ink; c.font = '800 30px sans-serif'; c.textAlign = 'center'; c.fillText((b[1] >= 1 ? b[1].toFixed(0) : b[1] >= 0.1 ? b[1].toFixed(1) : b[1].toFixed(3)) + ' mV', x + 110, Y0 - h - 12); c.font = '600 24px sans-serif'; c.fillStyle = mut; c.fillText(b[0], x + 110, Y0 + 32); });
      }
    }
  };
  /* 电路图"完全体"：这一章最后长成的电路（±12 V 的那一版；单电源偏置另见第 7–9 步） */
  CircuitLayouts.opuse.full = { dec: true, cd: 'near', prot: true, riso: 47, cl: 100e-9, load: true, bias: false };
})();
