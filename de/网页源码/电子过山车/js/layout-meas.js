/* 第 18 章电路：调试与测量。一块板子，按 P.mode 换成不同的"被测电路 + 仪器"：
   dmm 万用表量分压（10 V，1 MΩ / 1 MΩ；万用表输入电阻 10 MΩ）；pr 示波器探头加载（1 MHz 方波，信号源内阻 R_s；×1 = 1 MΩ ∥ 120 pF，×10 = 10 MΩ ∥ 15 pF）；
   cmp 探头补偿（×10 探头里 R_1 = 9 MΩ ∥ C_1，示波器输入 R_2 = 1 MΩ ∥ C_2 = 135 pF，1 kHz 方波）；gc 接地夹长引线（L_g、探头电容 15 pF、回路电阻 50 Ω）；
   bw 带宽与上升时间；cpl 耦合（5 V + 50 mV 纹波）；trg 触发；amp 分级排查用的共射放大级（β = 100，12 V，R_b1 40 k，R_b2 10 k，R_c 3 k，R_e 1 k + C_e）。
   时域小演示（pr / cmp / gc / bw / cpl / trg）不走电路引擎（引擎没有电感，步长也不合适），写在下面的 MCORE 里：固定步长，
   页面上的时间 dt 乘上各自的时间倍率后喂进来，所以全局速度、暂停都管用；3D 板子上的电压 = 内核算出来的值，用理想电压源"推"到节点上。
   坐标 (x, z)：地线在 z = 3.0（共射放大级在 z = 4.0）。 */
(function () {
  /*CORE-BEGIN*/
  /* 纯数值内核（写成 ES3 风格，方便单独拿出来跑一遍和 python 对数）。
     六个时域小演示都在这里：探头拖慢边沿（pr）、探头补偿（cmp）、接地夹振铃（gc）、带宽与上升时间（bw）、耦合（cpl）、触发（trg）。
     每个演示都是固定步长；页面把"画面 dt × 时间倍率"喂进来，所以全局速度和暂停都管用。 */
  var MCORE = (function () {
    var PI = Math.PI, EXP = Math.exp, SQRT = Math.sqrt;

    /* ---------- 探头加载：信号源（内阻 Rs）→ 探头（R ∥ C）。1 MHz 方波 0 ↔ 1 V ---------- */
    var PRB = { x1: { R: 1e6, C: 120e-12 }, x10: { R: 10e6, C: 15e-12 } };
    var PR = { f: 1e6, V: 1, h: 2e-9, per: 500, Tc: 3e-6, warm: 12 };   // per = 一个周期的步数（500 × 2 ns = 1 µs）
    function prStep(st) {
      var p = PRB[st.key], Rs = st.Rs, k = st.n % PR.per, vs = k < PR.per / 2 ? PR.V : 0;
      var Reff = Rs * p.R / (Rs + p.R), vinf = vs * p.R / (p.R + Rs);
      st.vs = vs; st.v = vinf + (st.v - vinf) * EXP(-PR.h / (Reff * p.C));
      st.iRs = (vs - st.v) / Rs; st.iRp = st.v / p.R; st.iC = st.iRs - st.iRp;
      if (st.n >= 0) { if (st.v < st.vmin) st.vmin = st.v; if (st.v > st.vmax) st.vmax = st.v; }
      st.n++;
    }
    function prNew(key, Rs) {
      var st = { n: 0, v: 0, vs: 0, key: key, Rs: Rs, vmin: 1e9, vmax: -1e9, iRs: 0, iRp: 0, iC: 0 }, i, N = PR.warm * PR.per;
      for (i = 0; i < N; i++) prStep(st);
      st.n = 0; st.vmin = 1e9; st.vmax = -1e9; return st;   // 暖机整数个周期：从稳态开始画
    }
    /* 单个阶跃（0 → 1 V）：10%~90% 上升时间（s）、手算量（τ = Rs·C，2.2τ，截止频率，1 MHz 基波通过比例，直流误差）、稳态方波的峰峰值 */
    function prMeasure(key, Rs) {
      var p = PRB[key], st = { n: 0, v: 0, key: key, Rs: Rs, vmin: 1e9, vmax: -1e9 }, vinf = PR.V * p.R / (p.R + Rs), t10 = -1, t90 = -1, i, prev = 0, now;
      var Reff = Rs * p.R / (Rs + p.R);
      for (i = 1; i < 20000; i++) {
        now = vinf + (0 - vinf) * EXP(-i * PR.h / (Reff * p.C));
        if (t10 < 0 && now >= 0.1 * vinf) t10 = (i - 1 + (0.1 * vinf - prev) / (now - prev)) * PR.h;
        if (t90 < 0 && now >= 0.9 * vinf) { t90 = (i - 1 + (0.9 * vinf - prev) / (now - prev)) * PR.h; break; }
        prev = now;
      }
      var tau = Rs * p.C, fc = 1 / (2 * PI * tau), s = prNew(key, Rs), j; for (j = 0; j < PR.per; j++) prStep(s);
      return { tau: tau, trHand: 2.2 * tau, fc: fc, ratio: 1 / SQRT(1 + (PR.f / fc) * (PR.f / fc)), dcErr: Rs / (p.R + Rs), tr: t90 - t10, pp: s.vmax - s.vmin };
    }

    /* ---------- 探头补偿：×10 探头里 R1（9 MΩ）∥ C1（可调）串 R2（1 MΩ）∥ C2（135 pF，示波器输入 + 电缆）。1 kHz 方波 0 ↔ 1 V ---------- */
    var CMP = { R1: 9e6, R2: 1e6, C2: 135e-12, f: 1e3, V: 1, h: 2e-6, per: 500, Tc: 2e-3, warm: 4 };
    function cmpTau(C1) { return CMP.R1 * CMP.R2 / (CMP.R1 + CMP.R2) * (C1 + CMP.C2); }
    function cmpStep(st) {
      var k = st.n % CMP.per, vin = k < CMP.per / 2 ? CMP.V : 0, C1 = st.C1, vf = vin * CMP.R2 / (CMP.R1 + CMP.R2), tau = cmpTau(C1);
      if (vin !== st.vin) { st.jump = (vin - st.vin) * C1 / (C1 + CMP.C2); st.v += st.jump; st.vin = vin; }   // 边沿一到，电容分压先起作用：跳变幅度 = ΔU·C1/(C1 + C2)
      st.v = vf + (st.v - vf) * EXP(-CMP.h / tau);
      st.vs = vin; st.dv = (vf - st.v) / tau;
      st.iR1 = (vin - st.v) / CMP.R1; st.iR2 = st.v / CMP.R2; st.iC2 = CMP.C2 * st.dv; st.iC1 = st.iR2 + st.iC2 - st.iR1;
      st.n++;
    }
    function cmpNew(C1) {
      var st = { n: 0, v: 0, vin: 0, jump: 0, vs: 0, dv: 0, C1: C1, iR1: 0, iR2: 0, iC1: 0, iC2: 0 }, i, N = CMP.warm * CMP.per;
      for (i = 0; i < N; i++) cmpStep(st);
      st.n = 0; return st;
    }
    /* 边沿刚跳上去那一刻，显示值（×10 以后）是应有值的多少倍；以及时间常数 */
    function cmpMeasure(C1) {
      var s = cmpNew(C1); cmpStep(s);   // 第一步正好是上升沿：jump = 电容分压让边沿一下子跳上去的幅度
      return { first: 10 * s.jump, tau: cmpTau(C1), series: C1 * CMP.C2 / (C1 + CMP.C2) };
    }

    /* ---------- 接地夹长引线：信号源 → 回路电阻 R → 接地线电感 L → 探头电容 C（量 C 两端）。0 → 1 V 阶跃 ---------- */
    var GC = { R: 50, C: 15e-12, h: 0.05e-9, t0: 5e-9, tr: 0.2e-9, Tc: 60e-9, Tm: 200e-9 };
    function gcVs(t) { return t < GC.t0 ? 0 : t < GC.t0 + GC.tr ? (t - GC.t0) / GC.tr : 1; }
    function gcNew() { return { n: 0, iL: 0, vC: 0, vs: 0, vm: 0, peak: 0 }; }
    function gcStep(st, L) {
      var h = GC.h, t = st.n * h, R = GC.R, C = GC.C;
      var f = function (tt, a, b) { return [(gcVs(tt) - R * a - b) / L, a / C]; };
      var d1 = f(t, st.iL, st.vC), d2 = f(t + h / 2, st.iL + h / 2 * d1[0], st.vC + h / 2 * d1[1]), d3 = f(t + h / 2, st.iL + h / 2 * d2[0], st.vC + h / 2 * d2[1]), d4 = f(t + h, st.iL + h * d3[0], st.vC + h * d3[1]);
      st.iL += h / 6 * (d1[0] + 2 * d2[0] + 2 * d3[0] + d4[0]); st.vC += h / 6 * (d1[1] + 2 * d2[1] + 2 * d3[1] + d4[1]);
      st.vs = gcVs(t + h); st.vm = st.vs - R * st.iL; if (st.vC > st.peak) st.peak = st.vC; st.n++;
    }
    function gcMeasure(L) {
      var st = gcNew(), N = Math.round(GC.Tm / GC.h), i, z0 = SQRT(L / GC.C);
      for (i = 0; i < N; i++) gcStep(st, L);
      return { os: (st.peak - 1) * 100, f0: 1 / (2 * PI * SQRT(L * GC.C)), z0: z0, zeta: GC.R / (2 * z0) };
    }

    /* ---------- 带宽与上升时间：边沿（10%~90% = trIn）经过一台"钟形响应"的示波器（上升时间 0.35/BW）----------
       两个钟形（高斯）响应级联，上升时间正好是平方和开根；真实示波器（1 GHz 以下）的响应就是这样设计的 */
    var BW = { trIn: 5e-9, t0: 12e-9, h: 0.05e-9, Tc: 40e-9, Z: 1.2815515655 };   // Z：高斯 10% / 90% 的位置，上升时间 = 2Z·σ
    function erf(x) { var s = x < 0 ? -1 : 1, a = Math.abs(x), t = 1 / (1 + 0.3275911 * a), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * EXP(-a * a); return s * y; }
    function Phi(z) { return 0.5 * (1 + erf(z / SQRT(2))); }
    function bwSigma(tr) { return tr / (2 * BW.Z); }
    function bwTrScope(bwHz) { return 0.35 / bwHz; }
    function bwAt(t, bwHz) { var s1 = bwSigma(BW.trIn), s2 = bwSigma(bwTrScope(bwHz)), st = SQRT(s1 * s1 + s2 * s2); return { ideal: Phi((t - BW.t0) / s1), disp: Phi((t - BW.t0) / st) }; }
    /* 显示出来的上升时间：在"显示波形"上找 10% 和 90% 的时刻（二分法） */
    function bwMeasure(bwHz) {
      var lo, hi, k, m, t10, t90, f = function (t) { return bwAt(t, bwHz).disp; };
      lo = 0; hi = BW.t0; for (k = 0; k < 60; k++) { m = (lo + hi) / 2; if (f(m) < 0.1) lo = m; else hi = m; } t10 = lo;
      lo = BW.t0; hi = BW.t0 + 200e-9; for (k = 0; k < 60; k++) { m = (lo + hi) / 2; if (f(m) < 0.9) lo = m; else hi = m; } t90 = lo;
      return { trScope: bwTrScope(bwHz), tr: t90 - t10, rss: SQRT(BW.trIn * BW.trIn + bwTrScope(bwHz) * bwTrScope(bwHz)), fmax: 0.35 / BW.trIn };
    }

    /* ---------- 耦合：5 V 直流上叠 50 mV（峰峰）、100 kHz 的纹波 ---------- */
    var CPL = { Vdc: 5, Vr: 0.025, f: 100e3, h: 0.1e-6, Tc: 30e-6 };
    function cplV(t) { return CPL.Vdc + CPL.Vr * Math.sin(2 * PI * CPL.f * t); }

    /* ---------- 触发：100 kHz、幅度 1 V 的正弦；扫描一次 30 µs（3 个周期）。电平在幅度以内 → 每次从同一个相位起笔；电平在幅度以外 → 随机相位 ---------- */
    var TRG = { A: 1, f: 100e3, h: 0.1e-6, Tw: 30e-6, keep: 6 };
    function trgPhase(st, level, rising) {
      if (Math.abs(level) < TRG.A * 0.999) { var a = Math.asin(level / TRG.A); return rising ? a : PI - a; }
      st.seed = (st.seed * 1103515245 + 12345) % 2147483648; return st.seed / 2147483648 * 2 * PI;
    }
    function trgNew(level, rising) { var st = { n: 0, seed: 20240607, hist: [], ph: 0, level: level, rising: rising }; st.ph = trgPhase(st, level, rising); return st; }
    function trgStep(st) {
      st.n++;
      if (st.n * TRG.h >= TRG.Tw - 1e-12) { st.hist.push(st.ph); if (st.hist.length > TRG.keep) st.hist.shift(); st.n = 0; st.ph = trgPhase(st, st.level, st.rising); return true; }
      return false;
    }
    function trgV(st, n) { return TRG.A * Math.sin(st.ph + 2 * PI * TRG.f * n * TRG.h); }
    /* 起点相位的散布（度）：最近几次扫描里，最大和最小起点相位差（取圆周上最短的那一段） */
    function trgSpread(hist) {
      if (hist.length < 2) return 0; var i, j, best = 0, d;
      for (i = 0; i < hist.length; i++) for (j = i + 1; j < hist.length; j++) { d = Math.abs(hist[i] - hist[j]) % (2 * PI); if (d > PI) d = 2 * PI - d; if (d > best) best = d; }
      return best * 180 / PI;
    }

    return { PRB: PRB, PR: PR, prNew: prNew, prStep: prStep, prMeasure: prMeasure, CMP: CMP, cmpTau: cmpTau, cmpNew: cmpNew, cmpStep: cmpStep, cmpMeasure: cmpMeasure,
      GC: GC, gcNew: gcNew, gcStep: gcStep, gcMeasure: gcMeasure, BW: BW, bwAt: bwAt, bwMeasure: bwMeasure, CPL: CPL, cplV: cplV, TRG: TRG, trgNew: trgNew, trgStep: trgStep, trgV: trgV, trgSpread: trgSpread, trgPhase: trgPhase };
  })();
  /*CORE-END*/

  const OPEN = 1e12;
  const P = {
    mode: 'dmm', Rd: 1e6, meter: false,
    pk: 'x1', Rs: 10e3, C1: 15e-12, gl: 'long', bwHz: 100e6, cpm: 'dc1', tlevel: 0, trise: true,
    VCC: 12, rb1open: false, rb2short: false, ceOpen: false, A: 0.01, f: 1000,
    fv: { PS: 0, PX: 0, CS: 0, CX: 0, GS: 0, GM: 0, GX: 0, KS: 0, KC: 0 },
    iCp: 0, iC1: 0, iC2: 0, iR1: 0, iL: 0, iK: 0, isNew: null
  };
  const is = k => () => P.mode === k, isPr = () => P.mode === 'pr' || P.mode === 'bw', isCp = () => P.mode === 'cpl' || P.mode === 'trg', acOn = () => P.mode === 'cpl' && P.cpm === 'ac10';
  const GL = { long: 100e-9, short: 10e-9 };
  const MC = MCORE;
  /* 时域小演示：状态 + 轨迹。画面 dt × 时间倍率 = T，喂给固定步长的内核 */
  const tran = {
    st: null, tr: [], prev: null, ad: 0,
    reset() {
      const f = P.fv; Object.keys(f).forEach(k => { f[k] = 0; });
      this.tr = []; this.prev = null; this.ad = 0; P.iCp = P.iC1 = P.iC2 = P.iR1 = P.iL = P.iK = 0;
      if (P.mode === 'pr') this.st = MC.prNew(P.pk, P.Rs);
      else if (P.mode === 'cmp') this.st = MC.cmpNew(P.C1);
      else if (P.mode === 'gc') this.st = MC.gcNew();
      else if (P.mode === 'bw' || P.mode === 'cpl') this.st = { n: 0 };
      else if (P.mode === 'trg') this.st = MC.trgNew(P.tlevel, P.trise);
      else this.st = null;
    },
    wrap() { this.prev = this.tr; this.tr = []; },
    /* T = 这一帧在电路里对应的时间（画面 dt × 时间倍率） */
    advance(T) {
      const st = this.st, f = P.fv; let g = 0;
      if (!st) return;
      this.ad += T;
      if (P.mode === 'pr') {
        const h = MC.PR.h, N = MC.PR.per * 3;
        while (this.ad >= h && g++ < 40000) {
          this.ad -= h; MC.prStep(st); const k = st.n - 1; if (k % 5 === 0) this.tr.push([k * h * 1e6, st.vs, st.v]);
          if (st.n >= N) { st.n = 0; this.wrap(); }
        }
        f.PS = st.vs; f.PX = st.v; P.iCp = st.iC;
      } else if (P.mode === 'cmp') {
        const h = MC.CMP.h, N = MC.CMP.per * 2;
        while (this.ad >= h && g++ < 40000) {
          this.ad -= h; MC.cmpStep(st); const k = st.n - 1; if (k % 2 === 0) this.tr.push([k * h * 1e3, st.vs, 10 * st.v]);
          if (st.n >= N) { st.n = 0; this.wrap(); }
        }
        f.CS = st.vs; f.CX = st.v; P.iR1 = st.iR1; P.iC1 = st.iC1; P.iC2 = st.iC2;
      } else if (P.mode === 'gc') {
        const h = MC.GC.h, N = Math.round(MC.GC.Tc / h), L = GL[P.gl];
        while (this.ad >= h && g++ < 40000) {
          this.ad -= h; MC.gcStep(st, L); const k = st.n - 1; if (k % 5 === 0) this.tr.push([k * h * 1e9, st.vs, st.vC]);
          if (st.n >= N) { this.st = MC.gcNew(); this.wrap(); break; }
        }
        const s = this.st; f.GS = s.vs; f.GM = s.vm; f.GX = s.vC; P.iL = s.iL;
      } else if (P.mode === 'bw') {
        const h = MC.BW.h, N = Math.round(MC.BW.Tc / h);
        while (this.ad >= h && g++ < 40000) {
          this.ad -= h; const k = st.n, a = MC.bwAt(k * h, P.bwHz); if (k % 4 === 0) this.tr.push([k * h * 1e9, a.ideal, a.disp]);
          st.n++; if (st.n >= N) { st.n = 0; this.wrap(); }
        }
        const a = MC.bwAt(st.n * h, P.bwHz); f.PS = a.ideal; f.PX = a.disp;
      } else if (P.mode === 'cpl') {
        const h = MC.CPL.h, N = Math.round(MC.CPL.Tc / h);
        while (this.ad >= h && g++ < 40000) {
          this.ad -= h; const k = st.n; this.tr.push([k * h * 1e6, MC.cplV(k * h)]);
          st.n++; if (st.n >= N) { st.n = 0; this.wrap(); }
        }
        const v = MC.cplV(st.n * h); f.KS = v; f.KC = acOn() ? v - MC.CPL.Vdc : v; P.iK = f.KC / 1e6;
      } else if (P.mode === 'trg') {
        const h = MC.TRG.h;
        while (this.ad >= h && g++ < 40000) {
          this.ad -= h; const k = st.n; this.tr.push([k * h * 1e6, MC.trgV(st, k)]);
          if (MC.trgStep(st)) { this.wrap(); }
        }
        const v = MC.trgV(st, st.n); f.KS = f.KC = v; P.iK = v / 1e6;
      }
      if (g >= 40000) this.ad = 0;
    }
  };
  tran.reset();
  /* 预先算好的数（带缓存）：探头加载、补偿、接地夹、上升时间 */
  const cache = {};
  const memo = (k, fn) => cache[k] || (cache[k] = fn());
  const prOf = (key, Rs) => memo('pr' + key + Rs, () => MC.prMeasure(key, Rs));
  const cmpOf = C1 => memo('cmp' + C1, () => MC.cmpMeasure(C1));
  const gcOf = L => memo('gc' + L, () => MC.gcMeasure(L));
  const bwOf = b => memo('bw' + b, () => MC.bwMeasure(b));

  CircuitLayouts.meas = {
    P, vmax: 12, voff: 12, tran, core: MC, prOf, cmpOf, gcOf, bwOf, GL, inGain: 100, scopeAmp: 4,
    outGain: () => P.ceOpen ? 50 : 1,
    build(net) {
      const fv = k => () => P.fv[k];
      /* 万用表量分压 */
      net.add({ type: 'V', id: 'VDM', a: 'vdm', b: 'gnd', v: () => P.mode === 'dmm' ? 10 : 0, Rs: 0.05 });
      net.add({ type: 'R', id: 'RD1', a: 'vdm', b: 'mid', R: 1e6 });
      net.add({ type: 'R', id: 'RD2', a: 'mid', b: 'gnd', R: 1e6 });
      net.add({ type: 'R', id: 'RM', a: 'mid', b: 'gnd', R: OPEN });
      /* 探头加载 / 带宽：信号源 ps → R_s → px，px 上并探头的 R_p 和 C_p（C_p 的电流由内核算，这里只画） */
      net.add({ type: 'V', id: 'VPS', a: 'ps', b: 'gnd', v: fv('PS'), Rs: 0.01 });
      net.add({ type: 'V', id: 'VPX', a: 'px', b: 'gnd', v: fv('PX'), Rs: 0.01 });
      net.add({ type: 'R', id: 'RPS', a: 'ps', b: 'px', R: 10e3 });
      net.add({ type: 'R', id: 'RPP', a: 'px', b: 'gnd', R: 1e6 });
      net.add({ type: 'C', id: 'CPP', a: 'px', b: 'gnd', C: 1e-18, vp: 0 });
      /* 探头补偿 */
      net.add({ type: 'V', id: 'VCS', a: 'cs', b: 'gnd', v: fv('CS'), Rs: 0.01 });
      net.add({ type: 'V', id: 'VCX', a: 'cx', b: 'gnd', v: fv('CX'), Rs: 0.01 });
      net.add({ type: 'R', id: 'R1P', a: 'cs', b: 'cx', R: 9e6 });
      net.add({ type: 'C', id: 'C1P', a: 'cs', b: 'cx', C: 1e-18, vp: 0 });
      net.add({ type: 'R', id: 'R2P', a: 'cx', b: 'gnd', R: 1e6 });
      net.add({ type: 'C', id: 'C2P', a: 'cx', b: 'gnd', C: 1e-18, vp: 0 });
      /* 接地夹长引线 */
      net.add({ type: 'V', id: 'VGS', a: 'gs', b: 'gnd', v: fv('GS'), Rs: 0.01 });
      net.add({ type: 'V', id: 'VGM', a: 'gm', b: 'gnd', v: fv('GM'), Rs: 0.01 });
      net.add({ type: 'V', id: 'VGX', a: 'gx', b: 'gnd', v: fv('GX'), Rs: 0.01 });
      net.add({ type: 'R', id: 'RGS', a: 'gs', b: 'gm', R: 50 });
      net.add({ type: 'R', id: 'LGR', a: 'gm', b: 'gx', R: OPEN });
      net.add({ type: 'C', id: 'CGP', a: 'gx', b: 'gnd', C: 1e-18, vp: 0 });
      /* 耦合 / 触发 */
      net.add({ type: 'V', id: 'VKS', a: 'ks', b: 'gnd', v: fv('KS'), Rs: 0.01 });
      net.add({ type: 'V', id: 'VKC', a: 'kc', b: 'gnd', v: fv('KC'), Rs: 0.01 });
      net.add({ type: 'C', id: 'CKC', a: 'ks', b: 'kc', C: 1e-18, vp: 0 });
      net.add({ type: 'R', id: 'RKC', a: 'kc', b: 'gnd', R: 1e6 });
      /* 共射放大级（分级排查）：R_bb' = 220 Ω 是管子自己的基区电阻；I_S 取使 U_BE + I_B·R_bb' 约 0.70 V 的值，Q 点和手算对得上 */
      net.add({ type: 'V', id: 'VCC', a: 'vcc', b: 'gnd', v: () => P.VCC, Rs: 0.05 });
      net.add({ type: 'R', id: 'RB1', a: 'vcc', b: 'b', R: 40e3 });
      net.add({ type: 'R', id: 'RB2', a: 'b', b: 'gnd', R: 10e3 });
      net.add({ type: 'R', id: 'RC', a: 'vcc', b: 'c', R: 3e3 });
      net.add({ type: 'R', id: 'RBB', a: 'b', b: 'bi', R: 220 });
      net.add({ type: 'Q', id: 'Q', c: 'c', b: 'bi', e: 'e', Is: 3.9e-15, bf: 100, br: 1 });
      net.add({ type: 'R', id: 'RE', a: 'e', b: 'gnd', R: 1e3 });
      net.add({ type: 'C', id: 'CE', a: 'e', b: 'gnd', C: 100e-6, vp: 0 });
      net.add({ type: 'V', id: 'VS', a: 'in', b: 'gnd', v: t => P.A * Math.sin(2 * Math.PI * P.f * t), Rs: 50 });
      net.add({ type: 'C', id: 'C1', a: 'in', b: 'b', C: 10e-6, vp: 0 });
      net.add({ type: 'C', id: 'C2', a: 'c', b: 'out', C: 10e-6, vp: 0 });
      net.add({ type: 'R', id: 'RL', a: 'out', b: 'gnd', R: 1e9 });
    },
    apply(net) {
      const by = net.by, p = MC.PRB[P.pk];
      by.RD1.R = P.Rd; by.RD2.R = P.Rd; by.RM.R = P.meter ? 10e6 : OPEN;
      by.RPS.R = P.Rs; by.RPP.R = p.R;
      by.R1P.R = MC.CMP.R1; by.R2P.R = MC.CMP.R2;
      by.RB1.R = P.rb1open ? OPEN : 40e3; by.RB2.R = P.rb2short ? 0.01 : 10e3; by.CE.C = P.ceOpen ? 1e-15 : 100e-6;
    },
    wires: [
      /* ========== dmm：10 V — R_1 — 被测点 — R_2 — 地；万用表（10 MΩ）并在被测点上 ========== */
      { node: 'gnd', pts: [[-6, 1.6], [-6, 3.0]], cur: n => -n.by.VDM.i, cond: is('dmm') },
      { node: 'gnd', pts: [[-6, 3.0], [-1, 3.0]], cur: n => -n.by.VDM.i, cond: is('dmm') },
      { node: 'gnd', pts: [[-1, 3.0], [2.5, 3.0]], cur: n => -n.by.RM.i, cond: () => P.mode === 'dmm' && P.meter },
      { node: 'gnd', pts: [[-1, 2.6], [-1, 3.0]], cur: n => n.by.RD2.i, cond: is('dmm') },
      { node: 'gnd', pts: [[2.5, 2.6], [2.5, 3.0]], cur: n => n.by.RM.i, cond: () => P.mode === 'dmm' && P.meter },
      { node: 'vdm', pts: [[-6, -1.6], [-6, -4], [-1, -4], [-1, -3.4]], cur: n => n.by.VDM.i, cond: is('dmm') },
      { node: 'mid', pts: [[-1, -1.0], [-1, -0.2]], cur: n => n.by.RD1.i, cond: is('dmm') },
      { node: 'mid', pts: [[-1, -0.2], [-1, 0.6]], cur: n => n.by.RD2.i, cond: is('dmm') },
      { node: 'mid', pts: [[-1, -0.2], [2.5, -0.2], [2.5, 0.6]], cur: n => n.by.RM.i, cond: () => P.mode === 'dmm' && P.meter },
      /* ========== pr / bw：信号源 → R_s → 测量点，测量点上并探头的 R_p、C_p ========== */
      { node: 'gnd', pts: [[-7, 2.2], [-7, 3.0]], cur: n => -n.by.RPS.i, cond: isPr },
      { node: 'gnd', pts: [[-7, 3.0], [0, 3.0]], cur: n => -n.by.RPS.i, cond: isPr },
      { node: 'gnd', pts: [[0, 3.0], [1.6, 3.0]], cur: () => -P.iCp, cond: isPr },
      { node: 'gnd', pts: [[0, 2.5], [0, 3.0]], cur: n => n.by.RPP.i, cond: isPr },
      { node: 'gnd', pts: [[1.6, 2.5], [1.6, 3.0]], cur: () => P.iCp, cond: isPr },
      { node: 'ps', pts: [[-7, 0.6], [-7, -0.5], [-5.8, -0.5]], cur: n => n.by.RPS.i, cond: isPr },
      { node: 'px', pts: [[-3.0, -0.5], [0, -0.5]], cur: n => n.by.RPS.i, cond: isPr },
      { node: 'px', pts: [[0, -0.5], [1.6, -0.5]], cur: () => P.iCp, cond: isPr },
      { node: 'px', pts: [[0, -0.5], [0, 0.1]], cur: n => n.by.RPP.i, cond: isPr },
      { node: 'px', pts: [[1.6, -0.5], [1.6, 0.1]], cur: () => P.iCp, cond: isPr },
      /* ========== cmp：校准方波 → (R_1 ∥ C_1) → 示波器输入点 → (R_2 ∥ C_2) → 地 ========== */
      { node: 'gnd', pts: [[-7, 2.2], [-7, 3.0]], cur: () => -(P.iR1 + P.iC1), cond: is('cmp') },
      { node: 'gnd', pts: [[-7, 3.0], [0, 3.0]], cur: () => -(P.iR1 + P.iC1), cond: is('cmp') },
      { node: 'gnd', pts: [[0, 3.0], [1.6, 3.0]], cur: () => -P.iC2, cond: is('cmp') },
      { node: 'gnd', pts: [[0, 2.5], [0, 3.0]], cur: n => n.by.R2P.i, cond: is('cmp') },
      { node: 'gnd', pts: [[1.6, 2.5], [1.6, 3.0]], cur: () => P.iC2, cond: is('cmp') },
      { node: 'cs', pts: [[-7, 0.6], [-7, -0.5], [-5.8, -0.5]], cur: () => P.iR1 + P.iC1, cond: is('cmp') },
      { node: 'cs', pts: [[-5.8, -0.5], [-5.8, -1.3], [-5.2, -1.3]], cur: () => P.iR1, cond: is('cmp') },
      { node: 'cs', pts: [[-5.8, -0.5], [-5.8, 0.3], [-5.2, 0.3]], cur: () => P.iC1, cond: is('cmp') },
      { node: 'cx', pts: [[-2.8, -1.3], [-2.2, -1.3], [-2.2, -0.5]], cur: () => P.iR1, cond: is('cmp') },
      { node: 'cx', pts: [[-2.8, 0.3], [-2.2, 0.3], [-2.2, -0.5]], cur: () => P.iC1, cond: is('cmp') },
      { node: 'cx', pts: [[-2.2, -0.5], [0, -0.5]], cur: () => P.iR1 + P.iC1, cond: is('cmp') },
      { node: 'cx', pts: [[0, -0.5], [1.6, -0.5]], cur: () => P.iC2, cond: is('cmp') },
      { node: 'cx', pts: [[0, -0.5], [0, 0.1]], cur: n => n.by.R2P.i, cond: is('cmp') },
      { node: 'cx', pts: [[1.6, -0.5], [1.6, 0.1]], cur: () => P.iC2, cond: is('cmp') },
      /* ========== gc：阶跃源 → 回路电阻 → 接地线电感 L_g → 探头电容 C_p ========== */
      { node: 'gnd', pts: [[-7, 2.2], [-7, 3.0]], cur: () => -P.iL, cond: is('gc') },
      { node: 'gnd', pts: [[-7, 3.0], [0.8, 3.0]], cur: () => -P.iL, cond: is('gc') },
      { node: 'gnd', pts: [[0.8, 2.5], [0.8, 3.0]], cur: () => P.iL, cond: is('gc') },
      { node: 'gs', pts: [[-7, 0.6], [-7, -0.5], [-5.8, -0.5]], cur: () => P.iL, cond: is('gc') },
      { node: 'gm', pts: [[-3.8, -0.5], [-3.2, -0.5]], cur: () => P.iL, cond: is('gc') },
      { node: 'gx', pts: [[-0.6, -0.5], [0.8, -0.5], [0.8, 0.1]], cur: () => P.iL, cond: is('gc') },
      /* ========== cpl / trg：5 V 电源输出（带纹波）→ （AC 耦合电容）→ 示波器输入 R_in ========== */
      { node: 'gnd', pts: [[-7, 2.2], [-7, 3.0]], cur: () => -P.iK, cond: isCp },
      { node: 'gnd', pts: [[-7, 3.0], [-1.6, 3.0]], cur: () => -P.iK, cond: isCp },
      { node: 'gnd', pts: [[-1.6, 2.5], [-1.6, 3.0]], cur: () => P.iK, cond: isCp },
      { node: 'ks', pts: [[-7, 0.6], [-7, -0.5], [-5.8, -0.5]], cur: () => P.iK, cond: isCp },
      { node: 'ks', pts: [[-5.8, -0.5], [-5.2, -0.5]], cur: () => P.iK, cond: acOn },
      { node: 'kc', pts: [[-3.4, -0.5], [-1.6, -0.5]], cur: () => P.iK, cond: acOn },
      { node: 'kc', pts: [[-5.8, -0.5], [-1.6, -0.5]], cur: () => P.iK, cond: () => isCp() && !acOn() },
      { node: 'kc', pts: [[-1.6, -0.5], [-1.6, 0.1]], cur: () => P.iK, cond: isCp },
      /* ========== amp：共射放大级（和第 5 章同一块板子，C_e 常在、R_L 不接） ========== */
      { node: 'gnd', pts: [[-7.5, 3.2], [-7.5, 4], [-3, 4]], cur: n => -n.by.VS.i, cond: is('amp') },
      { node: 'gnd', pts: [[-3, 4], [2, 4]], cur: n => -n.by.VS.i + n.by.RB2.i, cond: is('amp') },
      { node: 'gnd', pts: [[2, 4], [3.4, 4]], cur: n => -n.by.VS.i + n.by.RB2.i + n.by.RE.i, cond: is('amp') },
      { node: 'gnd', pts: [[3.4, 4], [6.5, 4]], cur: n => -n.by.VS.i + n.by.RB2.i + n.by.Q.ie, cond: is('amp') },
      { node: 'gnd', pts: [[6.5, 4], [8, 4], [8, 1.6]], cur: n => -n.by.VS.i + n.by.RB2.i + n.by.Q.ie, cond: is('amp') },
      { node: 'vcc', pts: [[8, -1.6], [8, -4], [2, -4]], cur: n => n.by.VCC.i, cond: is('amp') },
      { node: 'vcc', pts: [[2, -4], [-3, -4], [-3, -3.1]], cur: n => n.by.RB1.i, cond: is('amp') },
      { node: 'vcc', pts: [[2, -4], [2, -3.1]], cur: n => n.by.RC.i, cond: is('amp') },
      { node: 'b', pts: [[-3, -0.9], [-3, 0]], cur: n => n.by.RB1.i, cond: is('amp') },
      { node: 'b', pts: [[-3, 0], [-3, 0.9]], cur: n => n.by.RB2.i, cond: is('amp') },
      { node: 'gnd', pts: [[-3, 3.1], [-3, 4]], cur: n => n.by.RB2.i, cond: is('amp') },
      { node: 'b', pts: [[-3, 0], [-1.7, 0]], cur: n => n.by.Q.ib, cond: is('amp') },
      { node: 'bi', pts: [[-0.3, 0], [0.75, 0]], cur: n => n.by.Q.ib, cond: is('amp') },
      { node: 'in', pts: [[-7.5, 0.8], [-7.5, 0], [-6.1, 0]], cur: n => n.by.VS.i, cond: is('amp') },
      { node: 'b', pts: [[-5.3, 0], [-3, 0]], cur: n => n.by.C1.i, cond: is('amp') },
      { node: 'e', pts: [[2, 0.75], [2, 1.0]], cur: n => n.by.Q.ie, cond: is('amp') },
      { node: 'e', pts: [[2, 1.0], [3.4, 1.0], [3.4, 1.8]], cur: n => n.by.CE.i, cond: is('amp') },
      { node: 'gnd', pts: [[2, 3.1], [2, 4]], cur: n => n.by.RE.i, cond: is('amp') },
      { node: 'gnd', pts: [[3.4, 2.6], [3.4, 4]], cur: n => n.by.CE.i, cond: is('amp') },
      { node: 'c', pts: [[2, -1.5], [2, -1.1]], cur: n => n.by.RC.i, cond: is('amp') },
      { node: 'c', pts: [[2, -1.1], [2, -0.75]], cur: n => n.by.Q.ic, cond: is('amp') },
      { node: 'c', pts: [[2, -1.1], [4.1, -1.1]], cur: n => n.by.C2.i, cond: is('amp') },
      { node: 'out', pts: [[4.9, -1.1], [6.5, -1.1]], cur: n => n.by.C2.i, cond: is('amp') }
    ],
    comps: [
      /* ---- dmm ---- */
      { id: 'VDM', sym: 'U_S', sub: '10 V', kind: 'V', na: 'gnd', pa: [-6, 1.6], nb: 'vdm', pb: [-6, -1.6], label: 'Quelle 10 V', soft: 'große Pumpe (10 V)', lp: [-6, 0], lnode: 'vdm', ldx: -0.6, lcls: 'left', cond: is('dmm') },
      { id: 'RD1', sym: 'R_1', sside: -1, kind: 'R', na: 'vdm', pa: [-1, -3.4], nb: 'mid', pb: [-1, -1.0], label: () => 'R_1 (' + (P.Rd >= 1e6 ? P.Rd / 1e6 + ' MΩ' : P.Rd / 1e3 + ' kΩ') + ')', soft: () => 'oberes Rohr R_1 (' + (P.Rd >= 1e6 ? P.Rd / 1e6 + ' MΩ' : P.Rd / 1e3 + ' kΩ') + ')', lp: [-1, -2.2], lnode: 'mid', ldx: -0.4, lcls: 'left', cond: is('dmm') },
      { id: 'RD2', sym: 'R_2', sside: -1, kind: 'R', na: 'mid', pa: [-1, 0.6], nb: 'gnd', pb: [-1, 2.6], label: () => 'R_2 (' + (P.Rd >= 1e6 ? P.Rd / 1e6 + ' MΩ' : P.Rd / 1e3 + ' kΩ') + ')', soft: () => 'unteres Rohr R_2 (' + (P.Rd >= 1e6 ? P.Rd / 1e6 + ' MΩ' : P.Rd / 1e3 + ' kΩ') + ')', lp: [-1, 1.6], lnode: 'mid', ldx: -0.4, lcls: 'left', cond: is('dmm') },
      { id: 'RM', sym: 'R_m', kind: 'R', na: 'mid', pa: [2.5, 0.6], nb: 'gnd', pb: [2.5, 2.6], label: 'Multimeter-Eingangswiderstand R_m (10 MΩ)', soft: 'Messrohr des Wasserzählers R_m (10 MΩ)', lp: [2.5, 1.6], lnode: 'mid', ldx: 0.4, cond: () => P.mode === 'dmm' && P.meter },
      /* ---- pr / bw ---- */
      { id: 'VPS', sym: 'u_s', sub: () => P.mode === 'bw' ? '5-ns-Flanke' : '1-MHz-Rechteck', kind: 'S', na: 'gnd', pa: [-7, 2.2], nb: 'ps', pb: [-7, 0.6], label: 'Signalquelle u_s', soft: 'kleiner Kolben u_s', lp: [-7, 1.4], lnode: 'ps', ldx: 0.7, cond: isPr },
      { id: 'RPS', sym: 'R_s', kind: 'R', na: 'ps', pa: [-5.8, -0.5], nb: 'px', pb: [-3.0, -0.5], label: () => 'Innenwiderstand der Quelle R_s (' + (P.Rs >= 1e3 ? P.Rs / 1e3 + ' kΩ' : P.Rs + ' Ω') + ')', soft: () => 'Auslassrohr R_s (' + (P.Rs >= 1e3 ? P.Rs / 1e3 + ' kΩ' : P.Rs + ' Ω') + ')', lp: [-4.4, -0.5], lnode: 'px', ldx: 0, ldz: -0.5, lcls: 'left', cond: isPr },
      { id: 'RPP', sym: 'R_p', sside: -1, kind: 'R', na: 'px', pa: [0, 0.1], nb: 'gnd', pb: [0, 2.5], label: () => 'Tastkopf-Eingangswiderstand (' + (P.pk === 'x1' ? '1 MΩ' : '10 MΩ') + ')', soft: () => 'Messrohr des Tastkopfs R_p (' + (P.pk === 'x1' ? '1 MΩ' : '10 MΩ') + ')', lp: [0, 1.3], lnode: 'px', ldx: -0.4, lcls: 'left', cond: isPr },
      { id: 'CPP', sym: 'C_p', kind: 'C', na: 'px', pa: [1.6, 0.1], nb: 'gnd', pb: [1.6, 2.5], label: () => 'Tastkopfkapazität C_p (' + (P.pk === 'x1' ? '120' : '15') + ' pF)', soft: () => 'kleines Wasserbecken C_p (' + (P.pk === 'x1' ? '120' : '15') + ' pF)', lp: [1.6, 1.3], lnode: 'px', ldx: 0.45, memb: () => Math.max(-0.3, Math.min(0.3, P.iCp * 1e5)), cond: isPr },
      /* ---- cmp ---- */
      { id: 'VCS', sym: 'u_s', sub: '1-kHz-Rechteck', kind: 'S', na: 'gnd', pa: [-7, 2.2], nb: 'cs', pb: [-7, 0.6], label: 'Kalibriersignal des Oszilloskops (Rechteck)', soft: 'Kalibrierkolben (Rechteck)', lp: [-7, 1.4], lnode: 'cs', ldx: 0.7, cond: is('cmp') },
      { id: 'R1P', sym: 'R_1', kind: 'R', na: 'cs', pa: [-5.2, -1.3], nb: 'cx', pb: [-2.8, -1.3], label: 'R_1 im Tastkopf (9 MΩ)', soft: 'großes Rohr im Tastkopf R_1 (9 MΩ)', lp: [-4.0, -1.3], lnode: 'cx', ldx: 0, ldz: -0.5, lcls: 'left', cond: is('cmp') },
      { id: 'C1P', sym: 'C_1', kind: 'C', na: 'cs', pa: [-5.2, 0.3], nb: 'cx', pb: [-2.8, 0.3], label: () => 'Trimmkondensator C_1 (' + +(P.C1 * 1e12).toFixed(1) + ' pF)', soft: () => 'verstellbares Wasserbecken C_1 (' + +(P.C1 * 1e12).toFixed(1) + ' pF)', lp: [-4.0, 0.3], lnode: 'cx', ldx: 0, ldz: 0.55, lcls: 'left', memb: () => Math.max(-0.3, Math.min(0.3, P.iC1 * 2e7)), cond: is('cmp') },
      { id: 'R2P', sym: 'R_2', sside: -1, kind: 'R', na: 'cx', pa: [0, 0.1], nb: 'gnd', pb: [0, 2.5], label: 'Oszilloskop-Eingang R_2 (1 MΩ)', soft: 'Eingangsrohr des Oszilloskops R_2 (1 MΩ)', lp: [0, 1.3], lnode: 'cx', ldx: -0.4, lcls: 'left', cond: is('cmp') },
      { id: 'C2P', sym: 'C_2', kind: 'C', na: 'cx', pa: [1.6, 0.1], nb: 'gnd', pb: [1.6, 2.5], label: 'Oszilloskop-Eingang C_2 (135 pF)', soft: 'Eingangsbecken des Oszilloskops C_2 (135 pF)', lp: [1.6, 1.3], lnode: 'cx', ldx: 0.45, memb: () => Math.max(-0.3, Math.min(0.3, P.iC2 * 2e7)), cond: is('cmp') },
      /* ---- gc ---- */
      { id: 'VGS', sym: 'u_s', sub: 'Sprung 0 → 1 V', kind: 'S', na: 'gnd', pa: [-7, 2.2], nb: 'gs', pb: [-7, 0.6], label: 'Signalquelle (Sprung)', soft: 'kleiner Kolben (plötzlicher Stoß)', lp: [-7, 1.4], lnode: 'gs', ldx: 0.7, cond: is('gc') },
      { id: 'RGS', sym: 'R', kind: 'R', na: 'gs', pa: [-5.8, -0.5], nb: 'gm', pb: [-3.8, -0.5], label: 'Schleifenwiderstand R (50 Ω)', soft: 'Schleifenrohr R (50 Ω)', lp: [-4.8, -0.5], lnode: 'gm', ldx: 0, ldz: -0.5, lcls: 'left', cond: is('gc') },
      { id: 'LGR', sym: 'L_g', kind: 'R', na: 'gm', pa: [-3.2, -0.5], nb: 'gx', pb: [-0.6, -0.5], label: () => P.gl === 'long' ? 'lange Masseklemmenleitung L_g (100 nH)' : 'Federmassekontaktstift L_g (10 nH)', soft: () => P.gl === 'long' ? 'langes, dünnes Rücklaufrohr L_g (große Trägheit)' : 'kurzes Rücklaufrohr L_g (kleine Trägheit)', lp: [-1.9, -0.5], lnode: 'gx', ldx: 0, ldz: -0.5, lcls: 'left', cond: is('gc') },
      { id: 'CGP', sym: 'C_p', kind: 'C', na: 'gx', pa: [0.8, 0.1], nb: 'gnd', pb: [0.8, 2.5], label: 'Tastkopfkapazität C_p (15 pF)', soft: 'kleines Wasserbecken C_p (15 pF)', lp: [0.8, 1.3], lnode: 'gx', ldx: 0.45, memb: () => Math.max(-0.3, Math.min(0.3, P.iL * 20)), cond: is('gc') },
      /* ---- cpl / trg ---- */
      { id: 'VKS', sym: 'U', sub: () => P.mode === 'trg' ? '1 V Sinus, 100 kHz' : '5 V + Welligkeit', kind: 'S', na: 'gnd', pa: [-7, 2.2], nb: 'ks', pb: [-7, 0.6], label: () => P.mode === 'trg' ? 'Prüfsignal (100 kHz Sinus)' : 'Netzteilausgang (5 V + 50 mV Welligkeit)', soft: () => P.mode === 'trg' ? 'Schwankung des Prüfpegels (100 kHz)' : 'Pumpenauslass (halbe Höhe 5 V + kleine Schwankung)', lp: [-7, 1.4], lnode: 'ks', ldx: 0.7, cond: isCp },
      { id: 'CKC', sym: 'C_c', kind: 'C', na: 'ks', pa: [-5.2, -0.5], nb: 'kc', pb: [-3.4, -0.5], label: 'AC-Koppelkondensator des Oszilloskops', soft: 'Kopplungs-Gummimembran C_c', lp: [-4.3, -0.5], lnode: 'kc', ldx: 0, ldz: -0.55, lcls: 'left', memb: () => Math.max(-0.3, Math.min(0.3, P.iK * 5e4)), cond: acOn },
      { id: 'RKC', sym: 'R_in', sside: -1, kind: 'R', na: 'kc', pa: [-1.6, 0.1], nb: 'gnd', pb: [-1.6, 2.5], label: 'Oszilloskop-Eingangswiderstand R_in (1 MΩ)', soft: 'Messrohr des Oszilloskops R_in (1 MΩ)', lp: [-1.6, 1.3], lnode: 'kc', ldx: -0.4, lcls: 'left', cond: isCp },
      /* ---- amp ---- */
      { id: 'VCC', sym: 'V_CC', sub: '12 V', kind: 'V', na: 'gnd', pa: [8, 1.6], nb: 'vcc', pb: [8, -1.6], label: 'V_CC (12 V)', soft: 'große Pumpe V_CC', lp: [8, 0], lnode: 'vcc', ldx: -0.6, lcls: 'left', cond: is('amp') },
      { id: 'VS', sym: 'u_s', kind: 'S', na: 'gnd', pa: [-7.5, 3.2], nb: 'in', pb: [-7.5, 0.8], label: 'Signalquelle u_s (10 mV)', soft: 'kleiner Kolben u_s', lp: [-7.5, 2], lnode: 'in', ldx: 0.7, cond: is('amp') },
      { id: 'C1', sym: 'C_1', kind: 'C', na: 'in', pa: [-6.1, 0], nb: 'b', pb: [-5.3, 0], label: 'C_1', soft: 'Gummimembran C_1', lp: [-5.7, -0.6], lnode: 'b', ldx: 0, lcls: 'left', memb: n => n.by.C1.i * 400, cond: is('amp') },
      { id: 'RB1', sym: 'R_b1', sside: -1, kind: 'R', na: 'vcc', pa: [-3, -3.1], nb: 'b', pb: [-3, -0.9], label: 'R_b1 (40 kΩ)', soft: 'oberes Teilerrohr R_b1', lp: [-3, -2], lnode: 'b', ldx: -0.4, lcls: 'left', cond: is('amp') },
      { id: 'RB2', sym: 'R_b2', sside: -1, kind: 'R', na: 'b', pa: [-3, 0.9], nb: 'gnd', pb: [-3, 3.1], label: 'R_b2 (10 kΩ)', soft: 'unteres Teilerrohr R_b2', lp: [-3, 2], lnode: 'b', ldx: -0.4, lcls: 'left', cond: is('amp') },
      { id: 'RBB', sym: 'r_bb', kind: 'R', na: 'b', pa: [-1.7, 0], nb: 'bi', pb: [-0.3, 0], label: 'Basisbahnwiderstand des Transistors r_bb′', soft: 'kurzes Rohrstück im Steueranschluss des Ventils', lp: [-1.0, 0], lnode: 'bi', ldx: 0, ldz: 0.5, lcls: 'left', cond: is('amp') },
      { id: 'RC', sym: 'R_c', kind: 'R', na: 'vcc', pa: [2, -3.1], nb: 'c', pb: [2, -1.5], label: 'R_c (3 kΩ)', soft: 'Auslassrohr R_c', lp: [2, -2.3], lnode: 'c', ldx: -0.4, lcls: 'left', cond: is('amp') },
      { id: 'Q', kind: 'Q', nc: 'c', pc: [2, -0.75], nb: 'bi', pb: [0.75, 0], ne: 'e', pe: [2, 0.75], pos: [1.5, 0], label: 'Bipolartransistor (β = 100)', soft: 'Ventil (Bipolartransistor)', lnode: 'bi', ldx: 0.6, ldz: 0.6, cond: is('amp') },
      { id: 'RE', sym: 'R_e', sside: -1, kind: 'R', na: 'e', pa: [2, 1.0], nb: 'gnd', pb: [2, 3.1], label: 'R_e (1 kΩ)', soft: 'Auslassrohr R_e', lp: [2, 2], lnode: 'e', ldx: -0.4, lcls: 'left', cond: is('amp') },
      { id: 'CE', sym: 'C_e', kind: 'C', na: 'e', pa: [3.4, 1.8], nb: 'gnd', pb: [3.4, 2.6], label: () => P.ceOpen ? 'C_e (unterbrochen)' : 'C_e (100 µF)', soft: () => P.ceOpen ? 'Überbrückungs-Gummimembran C_e (abgefallen)' : 'Überbrückungs-Gummimembran C_e', lp: [3.4, 2.2], lnode: 'e', ldx: 0.5, cond: is('amp') },
      { id: 'C2', sym: 'C_2', kind: 'C', na: 'c', pa: [4.1, -1.1], nb: 'out', pb: [4.9, -1.1], label: 'C_2', soft: 'Gummimembran C_2', lp: [4.5, -1.7], lnode: 'out', ldx: 0, lcls: 'left', memb: n => n.by.C2.i * 400, cond: is('amp') }
    ],
    grounds: [{ at: [1.5, 3.0], cond: () => isPr() || P.mode === 'cmp' }, { at: [-3.5, 3.0], cond: is('dmm') }, { at: [-3, 3.0], cond: is('gc') }, { at: [-4, 3.0], cond: isCp }, { at: [-5.5, 4.0], cond: is('amp') }],
    schemText: [{ t: 'u_o', at: [6.0, -1.65], c: '#c2410c', cond: is('amp') }, { t: 'u_i', at: [-6.6, -0.55], c: '#1f5fe0', cond: is('amp') }, { t: 'U_m', at: [-0.3, -0.45], c: '#c2410c', cond: is('dmm') }],
    probes: [
      { node: 'mid', pt: [0.8, -0.2], label: 'U_m (Messpunkt)', soft: 'Pegel am Messpunkt', dz: -0.5, cond: is('dmm') },
      { node: 'px', pt: [-1.5, -0.5], label: 'u_x (was das Oszilloskop sieht)', soft: 'Pegel, den das Oszilloskop sieht', dz: -0.5, cond: isPr },
      { node: 'cx', pt: [-1.0, -0.5], label: 'u_x (Oszilloskop-Eingang)', soft: 'Pegel am Oszilloskop-Eingang', dz: -0.5, cond: is('cmp') },
      { node: 'gx', pt: [0.1, -0.5], label: 'u_x (Tastkopfspitze)', soft: 'Pegel an der Tastkopfspitze', dz: -0.5, cond: is('gc') },
      { node: 'kc', pt: [-0.8, -0.5], label: 'u_x (Oszilloskop-Eingang)', soft: 'Pegel am Oszilloskop-Eingang', dz: -0.5, cond: isCp },
      { node: 'vcc', pt: [5, -4], label: 'V_CC', soft: 'Pumpenpegel V_CC', dz: -0.5, cond: is('amp') },
      { node: 'b', pt: [-2.3, 0], label: 'U_B', soft: 'Pegel an der Basis', dz: -0.5, cond: is('amp') },
      { node: 'c', pt: [3.2, -1.1], label: 'U_C', soft: 'Pegel am Kollektor', dz: 0.5, cond: is('amp') },
      { node: 'e', pt: [1.0, 1.0], label: 'U_E', soft: 'Pegel am Emitter', dz: 0.5, cond: is('amp') }
    ],
    probe(net, W) { return [W.t, net.v('in'), net.v('out')]; },
    /* 后面的面板：万用表读数、各个时域演示的曲线 */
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
      const dot = (p, X, Y) => { if (!p) return; c.fillStyle = '#d97706'; c.beginPath(); c.arc(X(p[0]), Y(p[1]), 12, 0, 7); c.fill(); };
      const title = s => { c.fillStyle = ink; c.font = '800 36px sans-serif'; c.textAlign = 'left'; c.fillText(s, X0, 34); };
      const note = s => { c.font = '800 28px sans-serif'; c.fillStyle = '#c2410c'; c.textAlign = 'left'; c.fillText(s, X0 + 30, 108); };
      const col = (a, i) => a.map(p => [p[0], p[i]]);
      c.textAlign = 'left';
      if (P.mode === 'dmm') {
        title(soft ? 'Wasserzähler-Anzeige: Pegel am Messpunkt' : 'Multimeter-Anzeige (Spannungsbereich, Eingangswiderstand 10 MΩ)');
        const ideal = 10 * P.Rd / (P.Rd + P.Rd), rd = net.v('mid'), bars = [['ohne Messgerät (theoretisch)', ideal, '#1f5fe0']];
        if (P.meter) bars.push(['Anzeige mit angeschlossenem Gerät', rd, '#c2410c']);
        const bh = v => Math.max(2, v / 6 * (PH - 90));
        bars.forEach((b, i) => { const x = X0 + 120 + i * 420, h = bh(b[1]); c.fillStyle = b[2]; c.fillRect(x, Y0 - h, 240, h); c.fillStyle = ink; c.font = '800 44px sans-serif'; c.textAlign = 'center'; c.fillText(b[1].toFixed(b[1] > 4.9 && i ? 3 : 2) + ' V', x + 120, Y0 - h - 14); c.font = '600 26px sans-serif'; c.fillStyle = mut; c.fillText(b[0], x + 120, Y0 + 34); });
        if (P.meter) { c.textAlign = 'left'; c.font = '800 34px sans-serif'; c.fillStyle = '#c2410c'; c.fillText('Fehler ' + ((rd / ideal - 1) * 100).toFixed(1) + ' %', X0 + 900, 150); }
      } else if (P.mode === 'pr') {
        const m = prOf(P.pk, P.Rs);
        title(soft ? '1-MHz-Rechteck, Pegel wie ihn das Oszilloskop zeigt' : 'Messpunkt: echtes Rechteck (grau gestrichelt) und was das Oszilloskop zeigt (orange)');
        const { X, Y } = frame(3, -0.15, 1.2, [0, 1, 2, 3], [0, 0.5, 1], v => v + ' µs', v => v.toFixed(1) + ' V', 'Zeit / µs (real µs-Bereich, hier etwa 10⁶-fach verlangsamt)', 'V');
        if (T.prev) line(col(T.prev, 2), X, Y, 'rgba(194,65,12,.3)', 4);
        line(col(T.tr, 1), X, Y, 'rgba(122,112,104,.8)', 4, [14, 10]); line(col(T.tr, 2), X, Y, '#c2410c', 6); dot(T.tr.length ? [T.tr[T.tr.length - 1][0], T.tr[T.tr.length - 1][2]] : null, X, Y);
        note((P.pk === 'x1' ? '×1-Tastkopf (1 MΩ ∥ 120 pF)' : '×10-Tastkopf (10 MΩ ∥ 15 pF)') + ': Anstiegszeit ' + (m.tr * 1e6).toFixed(2) + ' µs, Wellenform-Amplitude nur noch ' + (m.pp * 100).toFixed(0) + ' %');
      } else if (P.mode === 'cmp') {
        const m = cmpOf(P.C1), st = T.st;
        title(soft ? 'Kalibrier-Rechteck: Pegel auf dem Wasserstandsanzeiger' : 'Kalibrier-Rechteck, nach ×10-Tastkopf und ×10-Anzeige (grau gestrichelt = ideales Rechteck)');
        const { X, Y } = frame(2, -0.05, 1.45, [0, 0.5, 1, 1.5, 2], [0, 0.5, 1], v => v + ' ms', v => v.toFixed(1), 'Zeit / ms', 'Anzeige / Soll');
        if (T.prev) line(col(T.prev, 2), X, Y, 'rgba(194,65,12,.3)', 4);
        line(col(T.tr, 1), X, Y, 'rgba(122,112,104,.8)', 4, [14, 10]); line(col(T.tr, 2), X, Y, '#c2410c', 6); dot(T.tr.length ? [T.tr[T.tr.length - 1][0], T.tr[T.tr.length - 1][2]] : null, X, Y);
        const st2 = m.first < 0.995 ? 'unterkompensiert' : m.first > 1.005 ? 'überkompensiert' : 'genau richtig';
        note('C_1 = ' + +(P.C1 * 1e12).toFixed(1) + ' pF (' + st2 + '): direkt nach der Flanke ' + (m.first * 100).toFixed(0) + ' % des Sollwerts, Zeitkonstante ' + (m.tau * 1e6).toFixed(0) + ' µs');
      } else if (P.mode === 'gc') {
        const m = gcOf(GL[P.gl]);
        title(soft ? 'Plötzlicher Stoß: Pegel an der Tastkopfspitze' : 'Sprungantwort: Spannung an der Tastkopfspitze (grau gestrichelt = das Signal selbst)');
        const { X, Y } = frame(60, -0.2, 1.75, [0, 20, 40, 60], [0, 0.5, 1, 1.5], v => v + ' ns', v => v.toFixed(1) + ' V', 'Zeit / ns (real ns-Bereich, hier etwa 10⁸-fach verlangsamt)', 'V');
        if (T.prev) line(col(T.prev, 2), X, Y, 'rgba(194,65,12,.3)', 4);
        line(col(T.tr, 1), X, Y, 'rgba(122,112,104,.8)', 4, [14, 10]); line(col(T.tr, 2), X, Y, '#c2410c', 6); dot(T.tr.length ? [T.tr[T.tr.length - 1][0], T.tr[T.tr.length - 1][2]] : null, X, Y);
        note((P.gl === 'long' ? 'lange Masseklemme (100 nH)' : 'Federmassekontaktstift (10 nH)') + ': Resonanz ' + (m.f0 / 1e6).toFixed(0) + ' MHz, Dämpfungsgrad ' + m.zeta.toFixed(2) + ', Überschwingen ' + Math.max(0, m.os).toFixed(0) + ' %');
      } else if (P.mode === 'bw') {
        const m = bwOf(P.bwHz);
        title(soft ? 'Eine sehr schnelle Flanke, wie sie der Wasserstandsanzeiger zeigt' : '5-ns-Flanke (grau gestrichelt) und Anzeige des Oszilloskops (orange)');
        const { X, Y } = frame(40, -0.15, 1.2, [0, 10, 20, 30, 40], [0, 0.5, 1], v => v + ' ns', v => v.toFixed(1), 'Zeit / ns (etwa 10⁷-fach verlangsamt)', 'Amplitude');
        if (T.prev) line(col(T.prev, 2), X, Y, 'rgba(194,65,12,.3)', 4);
        line(col(T.tr, 1), X, Y, 'rgba(122,112,104,.8)', 4, [14, 10]); line(col(T.tr, 2), X, Y, '#c2410c', 6); dot(T.tr.length ? [T.tr[T.tr.length - 1][0], T.tr[T.tr.length - 1][2]] : null, X, Y);
        note('Bandbreite ' + P.bwHz / 1e6 + ' MHz (eigene Anstiegszeit ' + (m.trScope * 1e9).toFixed(1) + ' ns): angezeigte Anstiegszeit ' + (m.tr * 1e9).toFixed(1) + ' ns, echt 5 ns');
      } else if (P.mode === 'cpl' || P.mode === 'trg') {
        /* 示波器屏幕：10 格 × 8 格 */
        const sx = X0, sw = PW, sh = PH, sy = Y0 - PH, cy = sy + sh / 2, dw = sw / 10, dh = sh / 8;
        c.fillStyle = soft ? 'rgba(31,95,224,.05)' : 'rgba(0,0,0,.04)'; c.fillRect(sx, sy, sw, sh);
        c.strokeStyle = 'rgba(122,112,104,.3)'; c.lineWidth = 2; for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(sx + i * dw, sy); c.lineTo(sx + i * dw, sy + sh); c.stroke(); } for (let j = 0; j <= 8; j++) { c.beginPath(); c.moveTo(sx, sy + j * dh); c.lineTo(sx + sw, sy + j * dh); c.stroke(); }
        c.strokeStyle = 'rgba(122,112,104,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, cy); c.lineTo(sx + sw, cy); c.stroke();
        c.font = '600 24px sans-serif'; c.fillStyle = mut; c.textAlign = 'right'; c.fillText('3 µs pro Rasterfeld', X0 + PW, Y0 + 40); c.textAlign = 'left';
        const tx = t => sx + t / 30 * sw;
        if (P.mode === 'cpl') {
          const vdiv = P.cpm === 'dc10' ? 0.01 : P.cpm === 'dc1' ? 1 : 0.01, ac = P.cpm === 'ac10', off = ac || P.cpm === 'dc1' ? MC.CPL.Vdc : 0;
          title(soft ? 'Bildschirm des Pegelschreibers' : 'Oszilloskop-Bildschirm (' + (ac ? 'AC' : 'DC') + '-Kopplung, ' + (vdiv >= 1 ? vdiv + ' V' : vdiv * 1e3 + ' mV') + '/Rasterfeld)');
          const yv = v => cy - (v - off) / vdiv * dh;
          const inside = P.cpm !== 'dc10';
          if (inside) {
            c.save(); c.beginPath(); c.rect(sx, sy, sw, sh); c.clip();
            const col2 = '#c2410c'; c.strokeStyle = col2; c.lineWidth = 6; c.beginPath(); (T.prev || []).forEach((p, i) => i ? c.lineTo(tx(p[0]), yv(p[1])) : c.moveTo(tx(p[0]), yv(p[1]))); c.globalAlpha = 0.25; c.stroke(); c.globalAlpha = 1;
            c.beginPath(); T.tr.forEach((p, i) => i ? c.lineTo(tx(p[0]), yv(p[1])) : c.moveTo(tx(p[0]), yv(p[1]))); c.stroke(); c.restore();
            const S = (T.prev || []).concat(T.tr); let lo = 1e9, hi = -1e9; S.forEach(p => { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); });
            if (S.length > 5) note('Welligkeit Spitze-Spitze abgelesen: ' + ((hi - lo) / vdiv).toFixed(2) + ' Rasterfelder (= ' + ((hi - lo) * 1e3).toFixed(0) + ' mV)' + (P.cpm === 'dc1' ? ', nur so dick wie die Linie' : ', gut zu erkennen'));
            if (P.cpm === 'dc1') { c.font = '600 24px sans-serif'; c.fillStyle = mut; c.fillText('(Mit dem Vertikalsteller die 5-V-Gleichspannung zurück in die Bildmitte holen)', sx + 20, sy + 30); }
          } else {
            c.font = '800 34px sans-serif'; c.fillStyle = '#c2410c'; c.textAlign = 'center'; c.fillText('5 V Gleichspannung = ' + (MC.CPL.Vdc / vdiv).toFixed(0) + ' Rasterfelder: die ganze Spur läuft aus dem Bildschirm', sx + sw / 2, cy); c.textAlign = 'left';
          }
        } else {
          title(soft ? 'Pegelschreiber-Bildschirm: mehrere Abtastungen überlagert' : 'Oszilloskop-Bildschirm: die letzten Abtastungen überlagert (0,5 V/Rasterfeld)');
          const vdiv = 0.5, yv = v => cy - v / vdiv * dh, st = T.st;
          c.save(); c.beginPath(); c.rect(sx, sy, sw, sh); c.clip();
          c.strokeStyle = '#1f5fe0'; c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(sx, yv(P.tlevel)); c.lineTo(sx + sw, yv(P.tlevel)); c.stroke(); c.setLineDash([]);
          st.hist.forEach(ph => { c.strokeStyle = '#c2410c'; c.globalAlpha = 0.28; c.lineWidth = 5; c.beginPath(); for (let k = 0; k <= 300; k += 2) { const v = MC.trgV({ ph }, k), x = tx(k * MC.TRG.h * 1e6); k ? c.lineTo(x, yv(v)) : c.moveTo(x, yv(v)); } c.stroke(); });
          c.globalAlpha = 1; c.strokeStyle = '#c2410c'; c.lineWidth = 7; c.beginPath(); T.tr.forEach((p, i) => i ? c.lineTo(tx(p[0]), yv(p[1])) : c.moveTo(tx(p[0]), yv(p[1]))); c.stroke(); c.restore();
          c.font = '600 24px sans-serif'; c.fillStyle = '#1f5fe0'; c.fillText('Triggerpegel ' + P.tlevel.toFixed(1) + ' V', sx + 14, yv(P.tlevel) - 10);
          const trig = Math.abs(P.tlevel) < MC.TRG.A * 0.999, sp = MC.trgSpread(st.hist);
          if (st.hist.length > 1) note((trig ? 'Getriggert: ' : 'Nicht getriggert (Pegel außerhalb des Signalbereichs): ') + 'Streuung der Startphase ' + sp.toFixed(0) + '°, Bild ' + (sp < 1 ? 'steht stabil' : 'läuft wild'));
        }
      }
    }
  };
})();
