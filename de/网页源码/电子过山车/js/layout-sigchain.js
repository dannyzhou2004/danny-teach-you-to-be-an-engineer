/* 第 19 章电路：信号调理链与 ADC。一块板子，按 P.mode 换成不同的"这一步的链"：
   称重传感器（满量程 2 mV/V × 5 V = 10 mV）→ 仪放 G → 低通 → ADC（12 位，0–3.3 V）。
   small 不放大直接接 ADC；amp 仪放放大到满量程；quant 位数与 LSB；filt 滤掉 50 Hz 干扰（沙盒也用它）；alias 采样与混叠；
   ref 基准电压漂移；loop 4–20 mA 电流环（用电路引擎直流求解）。
   时域小演示（filt / alias / quant / ref）不走电路引擎（要 µs 级的小步长），写在下面的 SCORE 里：固定步长，
   页面上的时间 dt 乘上各自的时间倍率后喂进来，所以全局速度、暂停都管用；3D 板子上的电压 = 内核算出来的值，用理想电压源"推"到节点上。
   传感器是电桥（两根线之差），这里按差分已经取出来的单端信号画；放大器按 INA128 类 G = 1 + 50 kΩ/R_G，页面里用标称增益算（330 对应 R_G = 152 Ω，实际 329.9）。
   坐标 (x, z)：地线在 z = 3.0。 */
(function () {
  /*CORE-BEGIN*/
  /* 纯数值内核（写成 ES3 风格，方便单独拿出来用 cscript 跑一遍和讲义对数）。 */
  var SCORE = (function () {
    var PI = Math.PI, SQRT = Math.sqrt, LOG = Math.log, SIN = Math.sin, ABS = Math.abs, ROUND = Math.round;
    /* FS：满量程传感器输出 = 2 mV/V × 5 V；VREF：ADC 量程；R、C：一阶 RC（f0 ≈ 10 Hz）；F0：二阶巴特沃斯的 f0；KG：5 kg 秤 */
    var K = { FS: 0.01, VREF: 3.3, R: 15.9e3, C: 1e-6, F0: 10, KG: 5 };
    K.TAU = K.R * K.C; K.W0 = 2 * PI * K.F0;
    function nCodes(bits) { return Math.pow(2, bits); }
    function lsb(bits, vref) { return (vref == null ? K.VREF : vref) / nCodes(bits); }
    function code(v, bits, vref) { var n = nCodes(bits), c = ROUND(v / (vref == null ? K.VREF : vref) * n); return c < 0 ? 0 : c > n - 1 ? n - 1 : c; }
    function rg(G) { return 5e4 / (G - 1); }   /* INA128 类：G = 1 + 50 kΩ/R_G */

    /* ---------- 滤波器：0 阶 = 直通，1 阶 = RC（τ = 15.9 ms），2 阶 = 巴特沃斯（f0 = 10 Hz）。四阶龙格-库塔 ---------- */
    function fNew(ord, y0) { return { ord: ord, y: y0, v: 0 }; }
    function fStep(f, u, t, h) {
      var y = f.y, v = f.v, w2 = K.W0 * K.W0, sw = 1.4142135623730951 * K.W0, a1, a2, a3, a4, y1, y2, y3, y4, v1, v2, v3, v4;
      if (f.ord === 0) { f.y = u(t + h); return; }
      if (f.ord === 1) {
        a1 = (u(t) - y) / K.TAU; a2 = (u(t + h / 2) - (y + h / 2 * a1)) / K.TAU; a3 = (u(t + h / 2) - (y + h / 2 * a2)) / K.TAU; a4 = (u(t + h) - (y + h * a3)) / K.TAU;
        f.y = y + h / 6 * (a1 + 2 * a2 + 2 * a3 + a4); return;
      }
      y1 = v; v1 = w2 * (u(t) - y) - sw * v;
      y2 = v + h / 2 * v1; v2 = w2 * (u(t + h / 2) - (y + h / 2 * y1)) - sw * (v + h / 2 * v1);
      y3 = v + h / 2 * v2; v3 = w2 * (u(t + h / 2) - (y + h / 2 * y2)) - sw * (v + h / 2 * v2);
      y4 = v + h * v3; v4 = w2 * (u(t + h) - (y + h * y3)) - sw * (v + h * v3);
      f.y = y + h / 6 * (y1 + 2 * y2 + 2 * y3 + y4); f.v = v + h / 6 * (v1 + 2 * v2 + 2 * v3 + v4);
    }
    /* 正弦输入（直流 dc + 幅度 A，频率 f）经滤波后的稳态幅度：暖机 0.6 s，再量 3 个周期的（最大 − 最小）/2 */
    function ampAt(ord, f, A, dc) {
      var p = 1 / f, h = Math.min(20e-6, p / 400), nw = ROUND(0.6 / h), nm = ROUND(3 * p / h), i, t = 0, mx = -1e30, mn = 1e30, st = fNew(ord, dc);
      var u = function (tt) { return dc + A * SIN(2 * PI * f * tt); };
      for (i = 0; i < nw; i++) { fStep(st, u, t, h); t += h; }
      for (i = 0; i < nm; i++) { fStep(st, u, t, h); t += h; if (st.y > mx) mx = st.y; if (st.y < mn) mn = st.y; }
      return (mx - mn) / 2;
    }

    /* ---------- 滤波演示：放大器输出 u(t) = dc + amp·sin(2π·fi·t)，滤波器输出 y；每 1 ms 采一个点，最近 20 点做数字平均 ---------- */
    var FL = { h: 20e-6, per: 50, N: 20, Tw: 0.1, warm: 30000 };   /* 50 步 = 1 ms（采样率 1 kHz）；20 点 = 一个 50 Hz 周期；窗口 0.1 s；暖机 0.6 s */
    function filtStep(st) {
      fStep(st.f, st.u, st.t, FL.h); st.t += FL.h; st.n++;
      if (st.n % FL.per === 0) {
        var s = 0, i; st.ring.push(st.f.y); if (st.ring.length > FL.N) st.ring.shift();
        if (st.ring.length === FL.N) { for (i = 0; i < FL.N; i++) s += st.ring[i]; st.avg = s / FL.N; }
      }
    }
    function filtNew(ord, dc, amp, fi) {
      var st = { ord: ord, dc: dc, amp: amp, fi: fi, n: 0, t: 0, ring: [], avg: dc, f: fNew(ord, dc) }, i;
      st.u = function (tt) { return dc + amp * SIN(2 * PI * fi * tt); };
      for (i = 0; i < FL.warm; i++) filtStep(st);
      st.n = 0; return st;
    }
    /* 稳态下：滤波后的残余幅度、比例；数字平均之后的残余幅度（量 3 个周期） */
    function filtMeasure(ord, dc, amp, fi) {
      var st = filtNew(ord, dc, amp, fi), N = ROUND(3 / fi / FL.h), i, mx = -1e30, mn = 1e30, amx = -1e30, amn = 1e30;
      for (i = 0; i < N; i++) {
        filtStep(st); if (st.f.y > mx) mx = st.f.y; if (st.f.y < mn) mn = st.f.y;
        if (st.n % FL.per === 0) { if (st.avg > amx) amx = st.avg; if (st.avg < amn) amn = st.avg; }
      }
      return { out: (mx - mn) / 2, ratio: amp > 0 ? (mx - mn) / 2 / amp : 0, avgRes: (amx - amn) / 2, mean: (mx + mn) / 2 };
    }
    /* 一阶 RC 放上重物后，输出稳到 1 LSB 以内要多久：τ·ln(2^N) */
    function settle(bits) { return K.TAU * LOG(nCodes(bits)); }

    /* ---------- 采样与混叠 ---------- */
    var AL = { h: 10e-6, per: 100, Tw: 10e-3, warm: 60000, fs: 1000 };   /* 100 步 = 1 ms；窗口 10 ms */
    function aliasOf(f, fs) { var k = ROUND(f / fs), fe = f - k * fs; return { fe: fe, fa: ABS(fe), k: k }; }
    /* 验证：每个采样点上，原信号和混叠出来的假信号是不是同一个值（最大差） */
    function aliasCheck(f, fs) { var a = aliasOf(f, fs), n, m = 0, d; for (n = 0; n < 400; n++) { d = ABS(SIN(2 * PI * f * n / fs) - SIN(2 * PI * a.fe * n / fs)); if (d > m) m = d; } return m; }
    function alStep(st) { fStep(st.fl, st.u, st.t, AL.h); st.t += AL.h; st.n++; }
    function alNew(ord, f) {
      var st = { ord: ord, f: f, fl: fNew(ord, 0), t: 0, n: 0 }, i;
      st.u = function (tt) { return SIN(2 * PI * f * tt); };
      for (i = 0; i < AL.warm; i++) alStep(st);
      st.n = 0; return st;
    }

    /* ---------- 量化 ---------- */
    function quantX(xuV, G, bits) { var v = xuV * 1e-6 * G, c = code(v, bits); return c * lsb(bits) / G * 1e6; }   /* 传感器端 µV → 过 ADC → 折算回传感器端 µV */
    function quantRow(bits, G) { var l = lsb(bits); return { n: nCodes(bits), lsb: l, lsbS: l / G, g: K.KG * 1000 / nCodes(bits) }; }

    /* ---------- 基准：满量程输入 vin（V），基准漂 d；ratio = 比例测量（激励和基准同源，一起漂）---------- */
    function refCode(vin, d, ratio, bits) { var n = nCodes(bits), vr = K.VREF * (1 + d), vi = ratio ? vin * (1 + d) : vin; return vi / vr * n; }

    /* ---------- 静态：重量比例 w（0~1，5 kg 对应 1）→ 传感器输出、放大后、码值 ---------- */
    function chain(w, G, bits) { var vs = w * K.FS, vao = vs * G; return { vs: vs, vao: vao, c: code(vao, bits), f: vao / K.VREF }; }

    return { K: K, nCodes: nCodes, lsb: lsb, code: code, rg: rg, fNew: fNew, fStep: fStep, ampAt: ampAt, FL: FL, filtNew: filtNew, filtStep: filtStep, filtMeasure: filtMeasure, settle: settle,
      AL: AL, aliasOf: aliasOf, aliasCheck: aliasCheck, alNew: alNew, alStep: alStep, quantX: quantX, quantRow: quantRow, refCode: refCode, chain: chain };
  })();
  /*CORE-END*/

  const OPEN = 1e12;
  const P = {
    mode: 'small', w: 0.6, G: 330, useAmp: true, bits: 12, order: 1, avg: false, fi: 50, Ai: 5e-3,
    alf: 900, alord: 0, D: 0.001, ratio: false, cur: false, Rl: 100, Il: 0.02, Vs: 3.3,
    fv: { SN: 0, AO: 0, FO: 0, VR: 0 }, isNew: null
  };
  const MC = SCORE, K = MC.K;
  const is = k => () => P.mode === k, chainM = () => P.mode !== 'loop', ordOf = () => P.mode === 'alias' ? P.alord : P.order;
  const ord0 = () => chainM() && ordOf() === 0, ord1 = () => chainM() && ordOf() === 1, ord2 = () => chainM() && ordOf() === 2;
  const DC = () => P.G * P.w * K.FS, AMP = () => P.G * P.Ai;
  /* 预先算好的数（带缓存）：滤波残余、混叠幅度 */
  const cache = {};
  const memo = (k, fn) => cache[k] || (cache[k] = fn());
  const filtOf = (ord, dc, amp, fi) => memo('f' + [ord, dc, amp, fi].join(), () => MC.filtMeasure(ord, dc, amp, fi));
  const ampOf = (ord, f, A) => memo('a' + [ord, f, A].join(), () => MC.ampAt(ord, f, A, 0));
  const aliasOf = (f) => memo('al' + f, () => { const a = MC.aliasOf(f, MC.AL.fs); a.chk = MC.aliasCheck(f, MC.AL.fs); return a; });

  /* 时域小演示：状态 + 轨迹。画面 dt × 时间倍率 = T，喂给固定步长的内核 */
  const tran = {
    st: null, tr: [], prev: null, ad: 0, smp: [],
    reset() {
      const f = P.fv; Object.keys(f).forEach(k => { f[k] = 0; });
      this.tr = []; this.prev = null; this.ad = 0; this.smp = [];
      const m = P.mode;
      if (m === 'filt') { this.st = MC.filtNew(P.order, DC(), AMP(), P.fi); f.SN = (DC() + 0) / P.G; f.AO = DC(); f.FO = DC(); }
      else if (m === 'alias') { this.st = MC.alNew(P.alord, P.alf); this.dcV = P.G * 0.5 * K.FS; this.ampV = P.G * P.Ai; f.SN = this.dcV / P.G; f.AO = this.dcV; f.FO = this.dcV; }
      else if (m === 'quant' || m === 'ref') { this.st = { t: 0 }; }
      else {
        this.st = null; const sn = P.w * K.FS; f.SN = sn; f.AO = P.useAmp ? sn * P.G : sn; f.FO = f.AO;
      }
      if (m === 'ref') f.VR = K.VREF;
    },
    wrap() { this.prev = this.tr; this.tr = []; },
    /* T = 这一帧在电路里对应的时间（画面 dt × 时间倍率） */
    advance(T) {
      const st = this.st, f = P.fv; let g = 0;
      if (!st) return;
      this.ad += T;
      if (P.mode === 'filt') {
        const h = MC.FL.h, N = Math.round(MC.FL.Tw / h);
        while (this.ad >= h && g++ < 40000) {
          this.ad -= h; MC.filtStep(st); const k = st.n;
          if (k % 10 === 0) this.tr.push([k * h * 1e3, st.u(st.t), st.f.y, P.avg ? st.avg : null]);
          if (st.n >= N) { st.n = 0; this.wrap(); }
        }
        f.AO = st.u(st.t); f.SN = f.AO / P.G; f.FO = st.f.y;
      } else if (P.mode === 'alias') {
        const h = MC.AL.h, N = Math.round(MC.AL.Tw / h), A = MC.AL;
        while (this.ad >= h && g++ < 40000) {
          this.ad -= h; MC.alStep(st); const k = st.n;
          if (k % 2 === 0) this.tr.push([k * h * 1e3, st.u(st.t), st.fl.y]);
          if (k % A.per === 0) this.smp.push([k * h * 1e3, st.fl.y]);
          if (st.n >= N) { st.n = 0; this.wrap(); this.smp = []; }
        }
        f.AO = this.dcV + this.ampV * st.u(st.t); f.SN = f.AO / P.G; f.FO = this.dcV + this.ampV * st.fl.y;
      } else if (P.mode === 'quant') {
        const X = 160, TW = 4, dt = 0.02;
        this.acc = (this.acc || 0) + T;
        st.t += T; if (st.t >= TW) { st.t -= TW; this.wrap(); }
        const x = X * st.t / TW;
        if (this.acc >= dt) { this.acc = 0; this.tr.push([st.t, x, MC.quantX(x, P.G, P.bits)]); }
        f.SN = x * 1e-6; f.AO = f.SN * P.G; f.FO = f.AO;
      } else if (P.mode === 'ref') {
        const TW = 8, dt = 0.05;
        this.acc = (this.acc || 0) + T;
        st.t += T; if (st.t >= TW) { st.t -= TW; this.wrap(); }
        const d = P.D * Math.sin(2 * Math.PI * st.t / TW);
        if (this.acc >= dt) { this.acc = 0; this.tr.push([st.t, MC.refCode(K.VREF, d, P.ratio, 12), MC.refCode(K.VREF, 0, false, 12)]); }
        f.SN = K.FS * (P.ratio ? 1 + d : 1); f.AO = K.VREF * (P.ratio ? 1 + d : 1); f.FO = f.AO; f.VR = K.VREF * (1 + d);
      }
      if (g >= 40000) this.ad = 0;
    }
  };
  tran.reset();

  CircuitLayouts.sig = {
    P, vmax: 4, voff: 2, tran, core: MC, filtOf, ampOf, aliasOf, inGain: 1, scopeAmp: 3,
    build(net) {
      const fv = k => () => P.fv[k];
      /* 链：传感器 sn → 仪放 → ao → 低通 → fo → ADC 输入电阻 */
      net.add({ type: 'V', id: 'VSN', a: 'sn', b: 'gnd', v: fv('SN'), Rs: 0.01 });
      net.add({ type: 'V', id: 'VAO', a: 'ao', b: 'gnd', v: fv('AO'), Rs: 0.01 });
      net.add({ type: 'V', id: 'VFO', a: 'fo', b: 'gnd', v: fv('FO'), Rs: 0.01 });
      net.add({ type: 'V', id: 'VVR', a: 'vr', b: 'gnd', v: fv('VR'), Rs: 0.01 });
      net.add({ type: 'R', id: 'RF', a: 'ao', b: 'fo', R: 15.9e3 });
      net.add({ type: 'R', id: 'RAD', a: 'fo', b: 'gnd', R: 10e6 });
      /* 电流环：电压发送（3.3 V）或电流发送（恒流源），经过线路电阻，到接收端 */
      net.add({ type: 'V', id: 'VLS', a: 'ls', b: 'gnd', v: () => P.mode === 'loop' && !P.cur ? P.Vs : 0, Rs: 0.01 });
      net.add({ type: 'I', id: 'ILS', a: 'gnd', b: 'ls', I: () => P.mode === 'loop' && P.cur ? P.Il : 0 });
      net.add({ type: 'R', id: 'RLW', a: 'ls', b: 'lr', R: 100 });
      net.add({ type: 'R', id: 'RLR', a: 'lr', b: 'gnd', R: 10e3 });
    },
    apply(net) {
      const by = net.by;
      by.VLS.Rs = P.cur ? 1e12 : 0.01; by.RLW.R = P.Rl; by.RLR.R = P.cur ? 250 : 10e3;
    },
    wires: [
      /* ========== 链：地线 ========== */
      { node: 'gnd', pts: [[-7, 2.2], [-7, 3.0]], cur: () => 0, cond: chainM },
      { node: 'gnd', pts: [[-7, 3.0], [0.6, 3.0]], cur: n => -n.by.RF.i, cond: chainM },
      { node: 'gnd', pts: [[0.6, 3.0], [2.4, 3.0]], cur: () => 0, cond: chainM },
      { node: 'gnd', pts: [[0.6, 2.5], [0.6, 3.0]], cur: n => n.by.RF.i, cond: ord1 },
      { node: 'gnd', pts: [[2.4, 2.5], [2.4, 3.0]], cur: () => 0, cond: chainM },
      { node: 'gnd', pts: [[-5.6, 0.2], [-5.6, 3.0]], cur: () => 0, cond: () => chainM() && P.useAmp },
      { node: 'gnd', pts: [[-2.4, 0.3], [-2.4, 3.0]], cur: () => 0, cond: ord2 },
      /* ========== 链：信号线 ========== */
      { node: 'sn', pts: [[-7, 0.6], [-7, -0.9], [-5.6, -0.9]], cur: () => 0, cond: () => chainM() && P.useAmp },
      { node: 'sn', pts: [[-7, 0.6], [-7, -0.5], [-2.4, -0.5]], cur: () => 0, cond: () => chainM() && !P.useAmp },
      { node: 'ao', pts: [[-3.3, -0.5], [-2.4, -0.5]], cur: () => 0, cond: () => chainM() && P.useAmp },
      { node: 'fo', pts: [[-2.4, -0.5], [-0.4, -0.5]], cur: () => 0, cond: ord0 },
      { node: 'fo', pts: [[-0.4, -0.5], [0.6, -0.5]], cur: n => n.by.RF.i, cond: ord1 },
      { node: 'fo', pts: [[0.6, -0.5], [0.6, 0.1]], cur: n => n.by.RF.i, cond: ord1 },
      { node: 'fo', pts: [[0.6, -0.5], [2.4, -0.5]], cur: () => 0, cond: ord1 },
      { node: 'fo', pts: [[-0.4, -0.5], [2.4, -0.5]], cur: () => 0, cond: () => ord0() || ord2() },
      { node: 'fo', pts: [[2.4, -0.5], [2.4, 0.1]], cur: () => 0, cond: chainM },
      /* ========== ref：基准电压源接到 ADC ========== */
      { node: 'gnd', pts: [[2.4, 3.0], [5.5, 3.0]], cur: () => 0, cond: is('ref') },
      { node: 'gnd', pts: [[5.5, 2.2], [5.5, 3.0]], cur: () => 0, cond: is('ref') },
      { node: 'vr', pts: [[5.5, 0.6], [5.5, -0.5], [2.9, -0.5]], cur: () => 0, cond: is('ref') },
      /* ========== loop：发送端 → 线路电阻 → 接收端 ========== */
      { node: 'gnd', pts: [[-7, 2.2], [-7, 3.0]], cur: n => -(n.by.RLW.i), cond: is('loop') },
      { node: 'gnd', pts: [[-7, 3.0], [0, 3.0]], cur: n => -(n.by.RLW.i), cond: is('loop') },
      { node: 'gnd', pts: [[0, 2.5], [0, 3.0]], cur: n => n.by.RLW.i, cond: is('loop') },
      { node: 'ls', pts: [[-7, 0.6], [-7, -0.5], [-5.8, -0.5]], cur: n => n.by.RLW.i, cond: is('loop') },
      { node: 'lr', pts: [[-2.6, -0.5], [0, -0.5], [0, 0.1]], cur: n => n.by.RLW.i, cond: is('loop') }
    ],
    comps: [
      /* ---- 链 ---- */
      { id: 'VSN', sym: 'U_s', sub: () => P.mode === 'alias' ? 'Störung 5 mV' : 'Vollausschlag 10 mV', kind: 'S', na: 'gnd', pa: [-7, 2.2], nb: 'sn', pb: [-7, 0.6], label: 'Wägezelle U_s (2 mV/V × 5 V)', soft: 'kleiner Kolben auf der Waage u_s (Wägezelle)', lp: [-7, 1.4], lnode: 'sn', ldx: 0.7, cond: chainM },
      { id: 'AMP', kind: 'A', sym: 'INA', np: 'sn', pp: [-5.6, -0.9], nn: 'gnd', pn: [-5.6, 0.2], no: 'ao', po: [-3.3, -0.5], pos: [-4.5, -0.5], label: () => 'Instrumentenverstärker G = ' + P.G + ' (R_G = ' + Math.round(MC.rg(P.G)) + ' Ω)', soft: () => 'Verstärkerventil (Instrumentenverstärker) G = ' + P.G, lnode: 'ao', ldx: 0.2, ldz: -1.4, lcls: 'left', cond: () => chainM() && P.useAmp },
      { id: 'RF', sym: 'R', sub: '15.9 kΩ', kind: 'R', na: 'ao', pa: [-2.4, -0.5], nb: 'fo', pb: [-0.4, -0.5], label: 'Filterwiderstand R (15,9 kΩ)', soft: 'Auslassrohr R (15,9 kΩ)', lp: [-1.4, -0.5], lnode: 'fo', ldx: 0, ldz: -0.5, lcls: 'left', cond: ord1 },
      { id: 'CF', sym: 'C', kind: 'C', na: 'fo', pa: [0.6, 0.1], nb: 'gnd', pb: [0.6, 2.5], label: 'Filterkondensator C (1 µF)', soft: 'Gummimembran C (1 µF)', lp: [0.6, 1.3], lnode: 'fo', ldx: 0.45, memb: n => n.by.RF.i * 400, cond: ord1 },
      { id: 'SK', kind: 'A', sym: '2. Ordnung', np: 'ao', pp: [-2.4, -0.5], nn: 'gnd', pn: [-2.4, 0.3], no: 'fo', po: [-0.4, -0.5], pos: [-1.4, -0.5], label: 'Aktiver Tiefpass 2. Ordnung (Sallen-Key, f₀ = 10 Hz)', soft: 'Filterventil 2. Ordnung (f₀ = 10 Hz)', lnode: 'fo', ldx: 0.2, ldz: -1.4, lcls: 'left', cond: ord2 },
      { id: 'RAD', sym: 'ADC', kind: 'R', sside: -1, na: 'fo', pa: [2.4, 0.1], nb: 'gnd', pb: [2.4, 2.5], label: () => 'ADC-Eingang (' + P.bits + '-Bit, 0–3,3 V)', soft: () => 'Pegellatte (ADC, ' + P.bits + '-Bit, Messbereich 3,3 V)', lp: [2.4, 1.3], lnode: 'fo', ldx: 0.45, cond: chainM },
      { id: 'VVR', sym: 'V_ref', sub: '3.3 V', kind: 'V', na: 'gnd', pa: [5.5, 2.2], nb: 'vr', pb: [5.5, 0.6], label: 'ADC-Referenzspannung V_ref', soft: 'Skalenbrett der Pegellatte V_ref', lp: [5.5, 1.4], lnode: 'vr', ldx: 0.6, cond: is('ref') },
      /* ---- loop ---- */
      { id: 'VLS', sym: 'U_s', sub: () => P.Vs + ' V', kind: 'V', na: 'gnd', pa: [-7, 2.2], nb: 'ls', pb: [-7, 0.6], label: 'Sendespannung 3,3 V', soft: 'große Pumpe am Sender (3,3 V)', lp: [-7, 1.4], lnode: 'ls', ldx: 0.7, cond: () => P.mode === 'loop' && !P.cur },
      { id: 'ILS', sym: 'I', sub: () => +(P.Il * 1e3).toFixed(1) + ' mA', kind: 'I', na: 'gnd', pa: [-7, 2.2], nb: 'ls', pb: [-7, 0.6], label: () => 'Messumformer (Konstantstromquelle) ' + +(P.Il * 1e3).toFixed(1) + ' mA', soft: () => 'Dosierpumpe (Messumformer) ' + +(P.Il * 1e3).toFixed(1) + ' mA', lp: [-7, 1.4], lnode: 'ls', ldx: 0.7, cond: () => P.mode === 'loop' && P.cur },
      { id: 'RLW', sym: 'R_Leitung', kind: 'R', na: 'ls', pa: [-5.8, -0.5], nb: 'lr', pb: [-2.6, -0.5], label: () => 'Leitungswiderstand hin und zurück R_Leitung (' + P.Rl + ' Ω)', soft: () => 'Widerstand des langen Rohrs R_Leitung (' + P.Rl + ' Ω)', lp: [-4.2, -0.5], lnode: 'lr', ldx: 0, ldz: -0.5, lcls: 'left', cond: is('loop') },
      { id: 'RLR', sym: () => P.cur ? '250 Ω' : '10 kΩ', sside: -1, kind: 'R', na: 'lr', pa: [0, 0.1], nb: 'gnd', pb: [0, 2.5], label: () => P.cur ? 'Abtastwiderstand 250 Ω' : 'Eingangswiderstand am Empfänger 10 kΩ', soft: () => P.cur ? 'Abtaströhrchen 250 Ω' : 'Eingangsrohr am Empfänger 10 kΩ', lp: [0, 1.3], lnode: 'lr', ldx: -0.4, lcls: 'left', cond: is('loop') }
    ],
    grounds: [{ at: [1.5, 3.0], cond: chainM }, { at: [-3.5, 3.0], cond: is('loop') }],
    schemText: [],
    probes: [
      { node: 'ao', pt: [-2.8, -0.5], label: 'u_ao (nach dem Verstärker)', soft: 'Pegel nach dem Verstärker', dz: -0.9, cond: () => chainM() && P.useAmp },
      { node: 'fo', pt: [1.5, -0.5], label: 'u_fo (in den ADC)', soft: 'Pegel, der in die Pegellatte geht', dz: -0.5, cond: chainM },
      { node: 'lr', pt: [-1.2, -0.5], label: 'u_x (Empfänger)', soft: 'Pegel am Empfänger', dz: -0.5, cond: is('loop') }
    ],
    probe(net, W) { return [W.t, net.v('ao'), net.v('fo')]; },
    /* 后面的面板：每个模式画自己的图 */
    loadLine(c, g, net, W) {
      const { X0, Y0, PW, PH, ink, mut, soft } = g, T = tran;
      const frame = (xmax, ymin, ymax, xt, yt, xfmt, yfmt, xl, yl) => {
        const X = x => X0 + x / xmax * PW, Y = y => Y0 - (y - ymin) / (ymax - ymin) * PH;
        c.font = '600 24px sans-serif'; c.fillStyle = mut; c.textAlign = 'center';
        xt.forEach(v => c.fillText(xfmt(v), X(v), Y0 + 30)); c.textAlign = 'right'; yt.forEach(v => { c.fillText(yfmt(v), X0 - 10, Y(v) + 8); c.strokeStyle = 'rgba(122,112,104,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X0, Y(v)); c.lineTo(X0 + PW, Y(v)); c.stroke(); });
        c.textAlign = 'right'; c.fillText(xl, X0 + PW, Y0 + 56); c.textAlign = 'left'; c.fillText(yl, 10, 64);
        return { X, Y };
      };
      const line = (pts, X, Y, colr, w, dash) => { if (pts.length < 2) return; c.strokeStyle = colr; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); let st = false; pts.forEach(p => { if (p[1] == null) { st = false; return; } st ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1])); st = true; }); c.stroke(); c.setLineDash([]); };
      const dot = (p, X, Y, col2) => { if (!p) return; c.fillStyle = col2 || '#d97706'; c.beginPath(); c.arc(X(p[0]), Y(p[1]), 12, 0, 7); c.fill(); };
      const title = s => { c.fillStyle = ink; c.font = '800 30px sans-serif'; c.textAlign = 'left'; c.fillText(s, X0, 34); };
      const text = (s, x, y, size, colr, al) => { c.font = '800 ' + (size || 28) + 'px sans-serif'; c.fillStyle = colr || ink; c.textAlign = al || 'left'; c.fillText(s, x, y); };
      /* 自动换行：一行放不下就折到下一行，返回下一行的 y */
      const para = (s, x, y, size, colr, wmax, lh) => {
        c.font = '800 ' + size + 'px sans-serif'; c.fillStyle = colr; c.textAlign = 'left'; let cur = '', yy = y;
        for (const ch of s) { if (c.measureText(cur + ch).width > wmax) { c.fillText(cur, x, yy); yy += lh || size + 8; cur = ch; } else cur += ch; }
        c.fillText(cur, x, yy); return yy + (lh || size + 8);
      };
      const note = (s, y) => para(s, X0 + 30, y || 100, 24, '#c2410c', PW - 60, 30);
      const col = (a, i) => a.map(p => [p[0], p[i]]);
      const fmtV = v => Math.abs(v) < 1 ? (v * 1e3).toFixed(Math.abs(v) < 0.01 ? 2 : 1) + ' mV' : v.toFixed(3) + ' V';
      c.textAlign = 'left';
      const lsb = MC.lsb(P.bits), nC = MC.nCodes(P.bits);
      if (P.mode === 'small' || P.mode === 'amp') {
        const ch = MC.chain(P.w, P.useAmp ? P.G : 1, 12), clip = ch.vao > K.VREF;
        title(soft ? 'Pegellatte: Wie viel des Messbereichs der eintretende Pegel ausfüllt' : 'Wie viel des 0–3,3-V-Bereichs die ADC-Eingangsspannung ausfüllt');
        const bh = PH - 130, bx = X0 + 120, bw = 230, hh = Math.max(2, Math.min(1.15, ch.vao / K.VREF) * bh);
        c.strokeStyle = ink; c.lineWidth = 5; c.strokeRect(bx, Y0 - bh, bw, bh);
        c.fillStyle = clip ? '#d92d20' : '#c2410c'; c.fillRect(bx, Y0 - Math.min(hh, bh), bw, Math.min(hh, bh));
        text('Messbereich 3,3 V (Code 4095)', bx + bw / 2, Y0 - bh - 14, 26, mut, 'center');
        text(fmtV(ch.vao), bx + bw / 2, Y0 - Math.min(hh, bh) - 14 < Y0 - bh + 30 ? Y0 - bh + 40 : Y0 - Math.min(hh, bh) - 14, 34, clip ? '#fff' : ink, 'center');
        const tx = bx + bw + 40, tw = PW - (tx - X0) - 20;
        let ny = para('Anteil am Messbereich ' + (ch.f * 100).toFixed(ch.f < 0.1 ? 2 : 1) + ' %', tx, 150, 34, '#c2410c', tw);
        ny = para('Codewert ' + ch.c + (clip ? ' (übersteuert, bleibt bei 4095)' : ''), tx, ny + 6, 34, ink, tw);
        ny = para('Aufgelegt: ' + (P.w * K.KG).toFixed(1) + ' kg: Sensorausgang ' + fmtV(ch.vs), tx, ny + 6, 26, mut, tw);
        if (!P.useAmp) {
          ny = para('Die Wägezelle liefert voll ausgesteuert nur ' + fmtV(K.FS) + ', ein ADC-Schritt = ' + (MC.lsb(12) * 1e3).toFixed(3) + ' mV; voll ausgesteuert gibt es nur den Codewert ' + MC.chain(1, 1, 12).c + ', insgesamt also nur die etwa zwölf Codes 0 ~ ' + MC.chain(1, 1, 12).c + ' – mehr gibt der Bereich nicht her', tx, ny + 6, 26, mut, tw);
          note('Waage für 5 kg: jeder Code entspricht etwa ' + (K.KG * 1000 / (K.FS / MC.lsb(12))).toFixed(0) + ' g – nicht einmal ein Apfel lässt sich damit unterscheiden');
        } else {
          const per = K.KG * 1000 / Math.min(4095, MC.code(K.FS * P.G, 12));
          ny = para('Instrumentenverstärker G = ' + P.G + ', R_G = ' + MC.rg(P.G).toFixed(0) + ' Ω (gerundet ergibt sich G = ' + (1 + 5e4 / Math.round(MC.rg(P.G))).toFixed(1) + '); voll ausgesteuert nach dem Verstärker ' + fmtV(K.FS * P.G) + (K.FS * P.G > K.VREF ? ', über 3,3 V' : ', genau am Vollausschlag') + ', jeder Code etwa ' + per.toFixed(2) + ' g', tx, ny + 6, 26, mut, tw);
          if (K.FS * P.G > K.VREF) note('Verstärkung ' + P.G + ': Alle Signale über ' + (K.VREF / (K.FS * P.G) * 100).toFixed(1) + ' % des Messbereichs (etwa ' + (K.VREF / (K.FS * P.G) * K.KG).toFixed(1) + ' kg) werden abgeschnitten');
          else note('Verstärkung ' + P.G + ': Vollausschlag ' + fmtV(K.FS * P.G) + ', jeder Code etwa ' + per.toFixed(2) + ' g (ohne Verstärkung etwa ' + (K.KG * 1000 / (K.FS / MC.lsb(12))).toFixed(0) + ' g)');
        }
      } else if (P.mode === 'quant') {
        const row = MC.quantRow(P.bits, P.G);
        title(soft ? 'Ein langsam steigender Pegel, abgelesen an der Pegellatte' : 'Eingang an der Wägezelle 0 → 160 µV (grau gestrichelt), vom ADC gelesen und zurückgerechnet (orange)');
        const { X, Y } = frame(4, -10, 170, [0, 1, 2, 3, 4], [0, 40, 80, 120, 160], v => v + ' s', v => v + ' µV', 'Zeit / s', 'µV an der Wägezelle');
        if (T.prev) line(col(T.prev, 2), X, Y, 'rgba(194,65,12,.3)', 4);
        line(col(T.tr, 1), X, Y, 'rgba(122,112,104,.8)', 4, [14, 10]); line(col(T.tr, 2), X, Y, '#c2410c', 6); dot(T.tr.length ? [T.tr[T.tr.length - 1][0], T.tr[T.tr.length - 1][2]] : null, X, Y);
        note(P.bits + '-Bit: 1 LSB = 3,3 V/' + row.n + ' = ' + (row.lsb * 1e3).toFixed(row.lsb < 1e-3 ? 4 : 3) + ' mV, umgerechnet auf die Wägezelle ' + (row.lsbS * 1e6).toFixed(row.lsbS < 1e-5 ? 3 : 2) + ' µV, bei der 5-kg-Waage etwa ' + row.g.toFixed(row.g < 0.1 ? 3 : 2) + ' g pro Code');
        const bs = [8, 10, 12, 16]; c.font = '600 22px sans-serif'; c.fillStyle = mut; c.textAlign = 'left';
        bs.forEach((b, i) => { const r = MC.quantRow(b, P.G); text(b + '-Bit: ' + (r.lsb * 1e3).toFixed(r.lsb < 1e-3 ? 4 : 3) + ' mV · ' + (r.lsbS * 1e6).toFixed(r.lsbS < 1e-5 ? 3 : 2) + ' µV · ' + r.g.toFixed(r.g < 0.1 ? 3 : 2) + ' g', X0 + PW - 560, 400 + i * 34, 22, b === P.bits ? '#c2410c' : mut); });
      } else if (P.mode === 'filt') {
        const dc = DC(), amp = AMP(), m = filtOf(P.order, dc, amp, P.fi), ymax = Math.max(4, Math.ceil(dc + amp + 0.3));
        title(soft ? 'Pegel am Ausgang des Verstärkerventils (grau) und nach dem Filter (orange)' : 'Verstärkerausgang (grau gestrichelt), nach dem Filter (orange)' + (P.avg ? ', digitaler Mittelwert (grün)' : ''));
        const { X, Y } = frame(100, 0, ymax, [0, 20, 40, 60, 80, 100], [0, 1, 2, 3, 4].filter(v => v <= ymax), v => v + ' ms', v => v.toFixed(0) + ' V', 'Zeit / ms (etwa 100-fach verlangsamt)', 'V');
        c.strokeStyle = '#1f5fe0'; c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(X0, Y(K.VREF)); c.lineTo(X0 + PW, Y(K.VREF)); c.stroke(); c.setLineDash([]); text('ADC-Messbereichsgrenze 3,3 V', X0 + PW - 10, Y(K.VREF) - 8, 22, '#1f5fe0', 'right');
        if (T.prev) { line(col(T.prev, 2), X, Y, 'rgba(194,65,12,.3)', 4); }
        line(col(T.tr, 1), X, Y, 'rgba(122,112,104,.8)', 4, [14, 10]); line(col(T.tr, 2), X, Y, '#c2410c', 6); if (P.avg) line(col(T.tr, 3), X, Y, '#0f9f6e', 6);
        dot(T.tr.length ? [T.tr[T.tr.length - 1][0], T.tr[T.tr.length - 1][2]] : null, X, Y);
        const res = P.avg ? m.avgRes : m.out, cod = res / lsb;
        note((P.order === 0 ? 'keine Filterung' : P.order === 1 ? 'RC 1. Ordnung (10 Hz)' : 'Butterworth 2. Ordnung (10 Hz)') + (P.avg ? ' + digitaler Mittelwert (20 Punkte)' : '') + ': von 50 Hz bleiben ' + (m.ratio * 100).toFixed(1) + ' %, Rest ±' + fmtV(res) + ' (an der Wägezelle ' + (res / P.G * 1e3).toFixed(2) + ' mV), etwa ±' + cod.toFixed(cod < 10 ? 2 : 0) + ' Codes');
      } else if (P.mode === 'alias') {
        const a = aliasOf(P.alf), st = T.st, ratio = P.alord === 0 ? 1 : ampOf(P.alord, P.alf, 5e-3) / 5e-3;
        title(soft ? 'Alle 1 ms ein Foto: schnelle Schwankungen werden zu langsamen' : 'Eingang ' + P.alf + ' Hz, alle 1 ms ein Abtastpunkt (Abtastrate 1 kHz)');
        const { X, Y } = frame(10, -1.3, 1.3, [0, 2, 4, 6, 8, 10], [-1, 0, 1], v => v + ' ms', v => v.toFixed(0), 'Zeit / ms (etwa 500-fach verlangsamt)', 'normierte Amplitude');
        if (P.alord === 0) { const ps = []; for (let k = 0; k <= 400; k++) { const tt = k * 10 / 400; ps.push([tt, Math.sin(2 * Math.PI * a.fe * tt * 1e-3)]); } line(ps, X, Y, 'rgba(15,159,110,.9)', 5); }
        line(col(T.tr, 1), X, Y, 'rgba(122,112,104,.55)', 3, [10, 8]); if (P.alord > 0) line(col(T.tr, 2), X, Y, '#c2410c', 5);
        T.smp.forEach(p => dot(p, X, Y, '#1f5fe0')); let ny = 100;
        if (P.alord === 0) {
          ny = note(P.alf + ' Hz → nach der Abtastung erscheint es als ' + a.fa + ' Hz (|' + P.alf + ' − ' + Math.abs(a.k) + '×1000| = ' + a.fa + '); größte Abweichung zum Alias-Signal an jedem Abtastpunkt ' + a.chk.toExponential(0));
          text('Grüne Linie = was der ADC zu sehen glaubt: ' + a.fa + ' Hz', X0 + 30, ny + 4, 24, '#0f9f6e');
        } else {
          const A5 = 5e-3 * P.G * ratio, cod = A5 / MC.lsb(12);
          ny = note('Mit ' + (P.alord === 1 ? 'Tiefpass 1. Ordnung' : 'Tiefpass 2. Ordnung') + ' als Antialiasing-Filter (10 Hz): von der Störung bleiben ' + (ratio * 100).toFixed(P.alord === 1 ? 2 : 4) + ' %, im ADC nur ±' + cod.toFixed(cod < 10 ? 2 : 1) + ' Codes');
          text((cod < 1 ? 'unter 1 Code – nicht mehr sichtbar' : 'noch ' + cod.toFixed(0) + ' Codes – weiterhin sichtbar'), X0 + 30, ny + 4, 26, cod < 1 ? '#0f9f6e' : '#c2410c');
        }
      } else if (P.mode === 'ref') {
        const D = P.D, rng = Math.max(3, 4096 * D * 1.4), n0 = MC.refCode(K.VREF, 0, false, 12);
        title(soft ? 'Das Skalenbrett der Pegellatte dehnt sich: die Anzeige wackelt mit' : 'Codewert bei ADC-Vollaussteuerung (3,3 V), Referenz driftet ±' + (D * 100).toFixed(1) + ' %');
        const { X, Y } = frame(8, n0 - rng, n0 + rng, [0, 2, 4, 6, 8], [-1, 0, 1].map(k => Math.round(n0 + k * rng * 0.7)), v => v + ' s', v => v.toFixed(0), 'Zeit / s (langsame Änderung, nicht verlangsamt)', 'Codewert');
        if (T.prev) line(col(T.prev, 1), X, Y, 'rgba(194,65,12,.3)', 4);
        line(col(T.tr, 2), X, Y, 'rgba(122,112,104,.8)', 4, [14, 10]); line(col(T.tr, 1), X, Y, '#c2410c', 6); dot(T.tr.length ? [T.tr[T.tr.length - 1][0], T.tr[T.tr.length - 1][1]] : null, X, Y);
        const w6 = MC.refCode(K.VREF * 0.6, D, P.ratio, 12), w6a = MC.refCode(K.VREF * 0.6, 0, false, 12), lo = MC.refCode(K.VREF, D, P.ratio, 12);
        const ny = note(P.ratio ? 'Ratiometrische Messung: Erregung und Referenz driften gemeinsam, das Verhältnis bleibt, der Codewert bewegt sich nicht' : 'Referenz +' + (D * 100).toFixed(1) + ' %: Vollausschlag-Code ' + lo.toFixed(1) + ' (ideal ' + n0.toFixed(1) + '), ' + (n0 - lo).toFixed(1) + ' LSB weniger');
        text('3 kg (1,98 V): ' + w6a.toFixed(1) + ' → ' + w6.toFixed(1) + ', ' + (w6a - w6).toFixed(1) + ' Codes weniger ≈ ' + ((w6a - w6) * K.KG * 1000 / 4096).toFixed(1) + ' g', X0 + 30, ny + 4, 24, mut);
      } else if (P.mode === 'loop') {
        const iL = net.by.RLW.i, vs = net.v('ls'), vr = net.v('lr'), drop = vs - vr;
        title(soft ? 'Langes Rohr: Verlust an Pegel oder Verlust an Durchfluss?' : (P.cur ? 'Stromschleife: Der Strom ist überall in der Leitung gleich' : 'Spannungssignal über lange Leitung: Der Leitungswiderstand nimmt einen Teil der Spannung'));
        const bx = X0 + 60, bw = 160, gap = 60, bh = PH - 220, mx = P.cur ? 0.0225 : 3.6, v1 = P.cur ? iL : vs, v2 = P.cur ? iL : vr, h1 = v1 / mx * bh, h2 = v2 / mx * bh;
        c.fillStyle = '#1f5fe0'; c.fillRect(bx, Y0 - h1, bw, h1); c.fillStyle = '#c2410c'; c.fillRect(bx + bw + gap, Y0 - h2, bw, h2);
        const fm = v => P.cur ? (v * 1e3).toFixed(2) + ' mA' : v.toFixed(3) + ' V';
        text(fm(v1), bx + bw / 2, Y0 - h1 - 12, 28, ink, 'center'); text(fm(v2), bx + bw + gap + bw / 2, Y0 - h2 - 12, 28, ink, 'center');
        text(P.cur ? 'Senderstrom' : 'Sender', bx + bw / 2, Y0 + 34, 22, mut, 'center'); text(P.cur ? 'Empfängerstrom' : 'Empfänger', bx + bw + gap + bw / 2, Y0 + 34, 22, mut, 'center');
        const tx = bx + 2 * bw + gap + 50, tw = PW - (tx - X0) - 10;
        let ny;
        if (P.cur) {
          ny = para('Am Abtastwiderstand 250 Ω werden ' + vr.toFixed(3) + ' V gemessen', tx, 150, 30, '#c2410c', tw);
          ny = para('Am Leitungswiderstand ' + P.Rl + ' Ω fallen ' + (iL * P.Rl).toFixed(3) + ' V ab, aber der Strom bleibt gleich', tx, ny + 10, 26, ink, tw);
          ny = para('Die Schleife braucht ' + vs.toFixed(2) + ' V, die Versorgung hat 24 V (' + (vs <= 24 ? 'reicht' : 'reicht nicht') + ')', tx, ny + 10, 26, ink, tw);
          para('4 mA → 1 V, 20 mA → 5 V; 0 mA = Leitung unterbrochen', tx, ny + 10, 24, mut, tw);
        } else {
          ny = para('Auf der Leitung fallen ' + (drop * 1e3).toFixed(1) + ' mV ab', tx, 150, 30, '#c2410c', tw);
          ny = para('entspricht etwa ' + (drop / MC.lsb(12)).toFixed(0) + ' Codes eines 12-Bit-ADC (Leitungswiderstand ' + P.Rl + ' Ω, Empfänger 10 kΩ)', tx, ny + 10, 26, ink, tw);
          para('Auch die auf der Leitung induzierten Störungen addieren sich direkt zu dieser Spannung', tx, ny + 10, 24, mut, tw);
        }
      }
    }
  };
})();
