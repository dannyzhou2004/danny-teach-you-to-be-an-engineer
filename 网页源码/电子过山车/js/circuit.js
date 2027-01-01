/* 电路章节的引擎：一个小型电路仿真器（节点法 + 牛顿迭代 + 电容的后向欧拉）和"电压 = 高度"的 3D 电路板。
   硬核皮肤：导线、电阻、电容、电池、三极管，电流用橙色箭头；软核皮肤：同一块板子换成水管、细管、橡皮膜、水泵、阀门，电流用水珠。
   两种皮肤用的是同一个解算结果，所以逻辑一一对应。 */
(function () {
  const UT0 = 0.02585;
  /* ---------------- 电路仿真 ---------------- */
  /* 二极管：i = I_S(e^{v/nU_T} − 1)，电流特别大以后改成直线（防止指数爆掉）；BV：稳压管的反向击穿电压 */
  function dio(e, v, UT) {
    const nut = (e.nd || 1) * UT, Is = e.Is || 1e-14, vl = nut * Math.log(20 / Math.max(Is, 1e-14));
    const f = vv => { if (vv <= vl) { const ex = Math.exp(vv / nut); return [Is * (ex - 1), Is * ex / nut]; } const ex = Math.exp(vl / nut); return [Is * (ex - 1) + Is * ex / nut * (vv - vl), Is * ex / nut]; };
    let [i, g] = f(Math.max(v, -50));
    if (e.BV) { const z = (-v - e.BV) / UT, zl = Math.log(2e4), ez = Math.exp(Math.min(z, zl)), ib = 1e-3 * ez * (1 + Math.max(0, z - zl)), gb = 1e-3 * ez / UT; i -= ib; g += gb; }   // 反向电压到 BV 时约 1 mA，之后每多 60 mV 电流大 10 倍
    return [i, g + 1e-12];
  }
  /* NMOS（增强型，平方律）：截止 / 可变电阻区 / 恒流区。返回从漏极流向源极的电流 id 和小信号 gm、gds；
     漏源电压为负时漏极和源极对调（sw = true，电流反向）。K = I_D/(U_GS−U_th)²，Vth = 开启电压，lam = 沟道长度调制（默认 0） */
  function mos(e, vg, vd, vs) {
    const sw = vd < vs, vS = sw ? vd : vs, vD = sw ? vs : vd, vgs = vg - vS, vds = vD - vS, vov = vgs - (e.Vth == null ? 2 : e.Vth), K = e.K, lam = e.lam || 0;
    let id = 0, gm = 0, gds = 0;
    if (vov > 0) {
      if (vds >= vov) { const cl = 1 + lam * vds; id = K * vov * vov * cl; gm = 2 * K * vov * cl; gds = K * vov * vov * lam; }
      else { id = K * vds * (2 * vov - vds); gm = 2 * K * vds; gds = 2 * K * (vov - vds); }
    }
    id += 1e-9 * vds; gds += 1e-9;   // 极小的漏电导：避免截止时矩阵奇异
    return { id, gm, gds, sw, vgs, vds, vov };
  }
  function Net() { this.nodes = { gnd: 0 }; this.n = 1; this.els = []; this.V = [0]; this.Tc = 27; }
  Net.prototype.node = function (k) { if (!(k in this.nodes)) { this.nodes[k] = this.n++; this.V.push(0); } return this.nodes[k]; };
  Net.prototype.add = function (e) { ['a', 'b', 'c', 'e', 'p', 'n', 'o', 'd', 'g', 's'].forEach(t => { if (e[t] != null) e[t + 'i'] = this.node(e[t]); }); e.i = 0; this.els.push(e); this.by = this.by || {}; this.by[e.id] = e; return e; };
  Net.prototype.v = function (k) { return this.V[this.nodes[k]] || 0; };
  Net.prototype.solve = function (dt, t) {
    const N = this.n, T = this.Tc + 273.15, UT = UT0 * T / 298.15;
    let x = this.V.slice();
    for (let it = 0; it < 150; it++) {
      const G = Array.from({ length: N }, () => new Float64Array(N)), I = new Float64Array(N);
      const gc = (a, b, g) => { G[a][a] += g; G[b][b] += g; G[a][b] -= g; G[b][a] -= g; };
      const is = (a, b, i) => { I[a] -= i; I[b] += i; };   // 电流 i 从 a 经元件流到 b
      for (let k = 1; k < N; k++) G[k][k] += 1e-12;
      for (const e of this.els) {
        if (e.type === 'R') gc(e.ai, e.bi, 1 / e.R);
        else if (e.type === 'I') is(e.ai, e.bi, typeof e.I === 'function' ? e.I(t) : e.I);
        else if (e.type === 'OA') {   // 运放（行为模型）：v_out = V_sat·tanh(A·(u_P − u_N)/V_sat)，再经过几级一阶低通（极点 fp），经 R_o 输出
          /* 极点放在饱和之前（内部状态限幅 ±3V_s，防止"积分饱和"），这样输出能很快地翻转 */
          const u = x[e.pi] - x[e.ni] + (e.vos || 0), g = 1 / e.Ro;
          let c0 = 0, K = 1;
          if (e.fp && e.fp.length && dt > 0) { e.st = e.st || e.fp.map(() => 0); for (let j = 0; j < e.fp.length; j++) { const al = dt * 2 * Math.PI * e.fp[j]; c0 = (e.st[j] + al * c0) / (1 + al); K = al * K / (1 + al); } }
          const z = (c0 + K * e.A * u) / e.Vs, th = Math.tanh(Math.max(-20, Math.min(20, z))), v0 = e.Vs * th, k = K * e.A * (1 - th * th);
          G[e.oi][e.oi] += g; G[e.oi][e.pi] -= g * k; G[e.oi][e.ni] += g * k; I[e.oi] += g * (v0 - k * u);
        }
        else if (e.type === 'D') { const v = x[e.ai] - x[e.bi], [i, gd] = dio(e, v, UT); gc(e.ai, e.bi, gd); is(e.ai, e.bi, i - gd * v); }
        else if (e.type === 'V') { const g = 1 / e.Rs, v = typeof e.v === 'function' ? e.v(t) : e.v; gc(e.ai, e.bi, g); is(e.bi, e.ai, v * g); }
        else if (e.type === 'C') { if (dt > 0) { const g = e.C / dt; gc(e.ai, e.bi, g); is(e.bi, e.ai, g * e.vp); } else gc(e.ai, e.bi, 1e-12); }
        else if (e.type === 'M') {   // NMOS：线性化 i_d ≈ i0 + gm·(u_gs − u_gs0) + gds·(u_ds − u_ds0)，电流从 nd 流向 ns
          const m = mos(e, x[e.gi], x[e.di], x[e.si]), nd = m.sw ? e.si : e.di, ns = m.sw ? e.di : e.si, ieq = m.id - m.gm * m.vgs - m.gds * m.vds;
          G[nd][e.gi] += m.gm; G[nd][ns] -= m.gm + m.gds; G[nd][nd] += m.gds; G[ns][e.gi] -= m.gm; G[ns][ns] += m.gm + m.gds; G[ns][nd] -= m.gds; I[nd] -= ieq; I[ns] += ieq;
        }
        else if (e.type === 'Q') {
          const Is = e.Is * Math.pow(T / 300.15, 3) * Math.exp(1.12 / (8.617e-5) * (1 / 300.15 - 1 / T)), bf = e.bf * Math.pow(T / 300.15, 1.5), br = e.br;
          /* NPN：s = +1；PNP：s = −1（电压、电流都反号，导数不变）。VA：厄利电压（有源负载要靠它才有有限的增益） */
          const sg = e.pnp ? -1 : 1, VA = e.VA || Infinity;
          let vbe = sg * (x[e.bi] - x[e.ei]), vbc = sg * (x[e.bi] - x[e.ci]);
          vbe = Math.min(vbe, 0.95); vbc = Math.min(vbc, 0.95);
          const ef = Math.exp(vbe / UT), er = Math.exp(vbc / UT), fe = Math.max(0.05, 1 + (vbe - vbc) / VA), it = Is * (ef - er);
          const ic0 = it * fe - Is / br * (er - 1), ib0 = Is / bf * (ef - 1) + Is / br * (er - 1);
          const dic_be = Is * ef / UT * fe + it / VA, dic_bc = -Is * er / UT * fe - it / VA - Is / br * er / UT, dib_be = Is / bf * ef / UT, dib_bc = Is / br * er / UT;
          const ic = sg * ic0, ib = sg * ib0;
          // 线性化：i ≈ i0 + ∂i/∂vbe·(vbe − vbe0) + ∂i/∂vbc·(vbc − vbc0)，vbe = Vb − Ve，vbc = Vb − Vc
          const stamp = (n, i0, dbe, dbc, sgn) => {
            const gb = (dbe + dbc) * sgn, ge = -dbe * sgn, gcc = -dbc * sgn, i00 = sgn * i0 - (gb * x[e.bi] + ge * x[e.ei] + gcc * x[e.ci]);
            G[n][e.bi] += gb; G[n][e.ei] += ge; G[n][e.ci] += gcc; I[n] -= i00;
          };
          stamp(e.ci, ic, dic_be, dic_bc, 1); stamp(e.bi, ib, dib_be, dib_bc, 1); stamp(e.ei, ic + ib, dic_be + dib_be, dic_bc + dib_bc, -1);
          e.ic = ic; e.ib = ib;
        }
      }
      // 高斯消元（去掉地节点）
      const n = N - 1, A = [], b = [];
      for (let r = 1; r < N; r++) { A.push(Array.from(G[r]).slice(1)); b.push(I[r]); }
      for (let c = 0; c < n; c++) {
        let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
        [A[c], A[p]] = [A[p], A[c]];[b[c], b[p]] = [b[p], b[c]];
        for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; if (!f) continue; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
      }
      const y = new Array(n); for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < n; k++) s -= A[r][k] * y[k]; y[r] = s / A[r][r]; }
      let dmax = 0; const xn = [0].concat(y);
      for (let k = 1; k < N; k++) { let d = xn[k] - x[k]; d = Math.max(-0.3, Math.min(0.3, d)); dmax = Math.max(dmax, Math.abs(d)); x[k] += d; }
      if (dmax < 1e-7) break;
    }
    this.V = x;
    for (const e of this.els) {
      const va = x[e.ai] || 0, vb = x[e.bi] || 0;
      if (e.type === 'R') e.i = (va - vb) / e.R;
      else if (e.type === 'I') e.i = typeof e.I === 'function' ? e.I(t) : e.I;
      else if (e.type === 'OA') {
        const u = x[e.pi] - x[e.ni] + (e.vos || 0), cl = v => Math.max(-3 * e.Vs, Math.min(3 * e.Vs, v)); let z = e.A * u;
        if (e.fp && e.fp.length) { e.st = e.st || e.fp.map(() => 0); for (let j = 0; j < e.fp.length; j++) { if (dt > 0) { const al = dt * 2 * Math.PI * e.fp[j]; e.st[j] = cl((e.st[j] + al * z) / (1 + al)); } else e.st[j] = cl(z); z = e.st[j]; } }
        e.vint = e.Vs * Math.tanh(Math.max(-20, Math.min(20, z / e.Vs))); e.i = (e.vint - x[e.oi]) / e.Ro;
      }
      else if (e.type === 'D') { e.i = dio(e, va - vb, UT)[0]; }
      else if (e.type === 'V') { const v = typeof e.v === 'function' ? e.v(t) : e.v; e.i = (v - (va - vb)) / e.Rs; e.vnow = v; }
      else if (e.type === 'C') { e.i = dt > 0 ? e.C / dt * ((va - vb) - e.vp) : 0; e.vp = va - vb; }
      else if (e.type === 'Q') { e.ie = e.ic + e.ib; }
      else if (e.type === 'M') { const m = mos(e, x[e.gi], x[e.di], x[e.si]); e.Id = m.sw ? -m.id : m.id; e.i = e.Id; e.gm = m.gm; e.vgs = m.vgs; e.vds = m.vds; e.mode = m.vov <= 0 ? 'cut' : m.vds >= m.vov ? 'sat' : 'tri'; }
    }
  };
  /* 直流工作点：电容当开路，再把电容两端的电压设成当前值 */
  Net.prototype.op = function (t) { for (const e of this.els) if (e.type === 'C') e.vp = 0; this.V = this.V.map(() => 0); for (let k = 0; k < 4; k++) this.solve(0, t || 0); for (const e of this.els) if (e.type === 'C') e.vp = this.V[e.ai] - this.V[e.bi]; };
  /* 交流小信号分析：在当前工作点线性化，电容 = jωC，运放增益带上极点；V 元件的 ac 字段 = 交流幅度 */
  Net.prototype.ac = function (f) {
    const N = this.n, x = this.V, T = this.Tc + 273.15, UT = UT0 * T / 298.15, w = 2 * Math.PI * f;
    const Gr = Array.from({ length: N }, () => new Float64Array(N)), Gi = Array.from({ length: N }, () => new Float64Array(N)), Ir = new Float64Array(N), Ii = new Float64Array(N);
    const gc = (a, b, gr, gi) => { Gr[a][a] += gr; Gr[b][b] += gr; Gr[a][b] -= gr; Gr[b][a] -= gr; Gi[a][a] += gi; Gi[b][b] += gi; Gi[a][b] -= gi; Gi[b][a] -= gi; };
    for (let k = 1; k < N; k++) Gr[k][k] += 1e-12;
    for (const e of this.els) {
      if (e.type === 'R') gc(e.ai, e.bi, 1 / e.R, 0);
      else if (e.type === 'V') { const g = 1 / e.Rs; gc(e.ai, e.bi, g, 0); if (e.ac) { Ir[e.ai] += e.ac * g; Ir[e.bi] -= e.ac * g; } }
      else if (e.type === 'C') gc(e.ai, e.bi, 0, w * e.C);
      else if (e.type === 'D') gc(e.ai, e.bi, dio(e, x[e.ai] - x[e.bi], UT)[1], 0);
      else if (e.type === 'OA') {
        const u = x[e.pi] - x[e.ni] + (e.vos || 0), th = Math.tanh(Math.max(-20, Math.min(20, e.A * u / e.Vs))), g = 1 / e.Ro; let kr = e.A * (1 - th * th), ki = 0;
        (e.fp || []).forEach(fp => { const dr = 1, di = f / fp, m = dr * dr + di * di, nr = (kr * dr + ki * di) / m, ni = (ki * dr - kr * di) / m; kr = nr; ki = ni; });
        Gr[e.oi][e.oi] += g; Gr[e.oi][e.pi] -= g * kr; Gi[e.oi][e.pi] -= g * ki; Gr[e.oi][e.ni] += g * kr; Gi[e.oi][e.ni] += g * ki;
      }
      else if (e.type === 'M') {   // NMOS 小信号：受控源 i_d = g_m·u_gs + g_ds·u_ds（g_m、g_ds 取当前工作点）
        const m = mos(e, x[e.gi], x[e.di], x[e.si]), nd = m.sw ? e.si : e.di, ns = m.sw ? e.di : e.si;
        Gr[nd][e.gi] += m.gm; Gr[nd][ns] -= m.gm + m.gds; Gr[nd][nd] += m.gds; Gr[ns][e.gi] -= m.gm; Gr[ns][ns] += m.gm + m.gds; Gr[ns][nd] -= m.gds;
      }
      else if (e.type === 'Q') {
        const Is = e.Is * Math.pow(T / 300.15, 3) * Math.exp(1.12 / (8.617e-5) * (1 / 300.15 - 1 / T)), bf = e.bf * Math.pow(T / 300.15, 1.5), br = e.br, sg = e.pnp ? -1 : 1, VA = e.VA || Infinity;
        const vbe = Math.min(0.95, sg * (x[e.bi] - x[e.ei])), vbc = Math.min(0.95, sg * (x[e.bi] - x[e.ci])), ef = Math.exp(vbe / UT), er = Math.exp(vbc / UT), fe = Math.max(0.05, 1 + (vbe - vbc) / VA), it = Is * (ef - er);
        const dic_be = Is * ef / UT * fe + it / VA, dic_bc = -Is * er / UT * fe - it / VA - Is / br * er / UT, dib_be = Is / bf * ef / UT, dib_bc = Is / br * er / UT;
        const st = (n, dbe, dbc, sgn) => { Gr[n][e.bi] += (dbe + dbc) * sgn; Gr[n][e.ei] += -dbe * sgn; Gr[n][e.ci] += -dbc * sgn; };
        st(e.ci, dic_be, dic_bc, 1); st(e.bi, dib_be, dib_bc, 1); st(e.ei, dic_be + dib_be, dic_bc + dib_bc, -1);
      }
    }
    // 复数高斯消元
    const n = N - 1, Ar = [], Ai = [], br = [], bi = [];
    for (let r = 1; r < N; r++) { Ar.push(Array.from(Gr[r]).slice(1)); Ai.push(Array.from(Gi[r]).slice(1)); br.push(Ir[r]); bi.push(Ii[r]); }
    for (let c = 0; c < n; c++) {
      let p = c, best = -1; for (let r = c; r < n; r++) { const m = Ar[r][c] ** 2 + Ai[r][c] ** 2; if (m > best) { best = m; p = r; } }
      [Ar[c], Ar[p]] = [Ar[p], Ar[c]]; [Ai[c], Ai[p]] = [Ai[p], Ai[c]]; [br[c], br[p]] = [br[p], br[c]]; [bi[c], bi[p]] = [bi[p], bi[c]];
      const pr = Ar[c][c], pi = Ai[c][c], pm = pr * pr + pi * pi;
      for (let r = c + 1; r < n; r++) {
        const fr = (Ar[r][c] * pr + Ai[r][c] * pi) / pm, fi = (Ai[r][c] * pr - Ar[r][c] * pi) / pm; if (!fr && !fi) continue;
        for (let k = c; k < n; k++) { const xr = Ar[c][k], xi = Ai[c][k]; Ar[r][k] -= fr * xr - fi * xi; Ai[r][k] -= fr * xi + fi * xr; }
        const yr = br[c], yi = bi[c]; br[r] -= fr * yr - fi * yi; bi[r] -= fr * yi + fi * yr;
      }
    }
    const yr = new Array(n), yi = new Array(n);
    for (let r = n - 1; r >= 0; r--) { let sr = br[r], si = bi[r]; for (let k = r + 1; k < n; k++) { sr -= Ar[r][k] * yr[k] - Ai[r][k] * yi[k]; si -= Ar[r][k] * yi[k] + Ai[r][k] * yr[k]; } const pr = Ar[r][r], pi = Ai[r][r], pm = pr * pr + pi * pi; yr[r] = (sr * pr + si * pi) / pm; yi[r] = (si * pr - sr * pi) / pm; }
    this.ACr = [0].concat(yr); this.ACi = [0].concat(yi); return this;
  };
  Net.prototype.acv = function (k) { const i = this.nodes[k] || 0, r = this.ACr[i] || 0, im = this.ACi[i] || 0; return { re: r, im, m: Math.hypot(r, im), ph: Math.atan2(im, r) }; };
  /* 扫频：在直流工作点上，对每个频率算 out（相对 inp，不给 inp 就相对 1 V 的源）的幅度和相位；算完把电路状态原样放回去 */
  Net.prototype.sweep = function (fs, out, inp) {
    const V = this.V.slice(), cs = this.els.map(e => e.vp), sts = this.els.map(e => e.st && e.st.slice());
    this.op(0);
    const r = fs.map(f => { this.ac(f); const o = this.acv(out), i = inp ? this.acv(inp) : { re: 1, im: 0, m: 1 }, m = i.m || 1e-30; const gr = (o.re * i.re + o.im * i.im) / (m * m), gi = (o.im * i.re - o.re * i.im) / (m * m); return { f, m: Math.hypot(gr, gi), ph: Math.atan2(gi, gr) }; });
    this.V = V; this.els.forEach((e, k) => { e.vp = cs[k]; if (sts[k]) e.st = sts[k]; });
    return r;
  };
  window.CNet = Net;

  /* ---------------- 3D 电路板 ---------------- */
  window.CircuitWorld = function (ctx, layoutName) {
    const L = I18N.deep(CircuitLayouts[layoutName]), scene = ctx.scene, root = new THREE.Group(); scene.add(root);
    const net = new Net(); L.build(net);
    const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
    ctx.declutter = true;
    const W = { root, net, V: {}, hero: null, autoHero: false, fp: false, info: '', timeScale: 1, wireDots: [], t: 0, ts: 0, level: 'phys', scope: [], layout: L };
    const sim = W.sim = { e: [], events: [], mode: 'circuit', step: dt => W.advance(dt), reset() { } };
    W.defaults = function () { Object.assign(W.V, { flat: 0, scope: 0, scopeMode: 'wave', arrows: true, hide: {}, probes: true }); W.tsc = L.tsc || 1e-3; };
    W.defaults();
    W.pickHero = () => null; W.freePos = (c, o) => o; W.handleEvents = () => { };
    /* 时间：画面 1 秒 = 电路里 1 毫秒（1 kHz 的信号在画面上 1 秒晃一下） */
    const SLOW = 1e-3, SUB = 4, SDT = 0.01;
    /* 最近 sec 秒（画面时间）里的示波器样本；不够 need 秒时返回 null（量幅度时至少要覆盖一个完整周期） */
    W.recent = (sec, need) => { const S = W.scope.filter(x => x[0] >= W.t - sec); return S.length > 1 && S[S.length - 1][0] - S[0][0] >= (need == null ? sec * 0.8 : need) ? S : null; };
    W.advance = function (dt) {
      if (dt <= 0) return; const T = dt * (W.tsc || SLOW), ns = Math.min(64, Math.max(SUB, Math.ceil(T / (L.hmax || Infinity)))), h = T / ns;   // L.hmax：个别电路要求更小的步长
      /* 示波器在子步里按固定的画面时间间隔取样（约 0.01 s 一个点，一屏约 3 秒就填满；不再受帧率影响） */
      for (let k = 0; k < ns; k++) { W.ts += h; net.solve(h, W.ts); W.t += dt / ns;
        if (W.V.scope > 0.01 && (W.t - (W._lastS || 0)) >= SDT) { W._lastS = W.t; W.scope.push(L.probe(net, W)); if (W.scope.length > 260) W.scope.shift(); W.scopeDirty = true; } }
    };
    W.restart = function () { W._Iref = 0; W.ghostTrace = null; W.marks = null; W.ts = 0; W.t = 0; W.scope = []; W._lastS = 0; net.op(0); };

    /* 淡影：改电路之前先把现在的输出波形（按当时的画图倍率）记一个周期下来，改完以后仍按这个倍率淡淡地画着。label 是字符串或函数 */
    W.holdGhost = function (label) {
      const S = W.scope, go = L.outGain ? L.outGain() : 1, T = 1 / (((L.P && L.P.f) || 1000) * (W.tsc || 1e-3));
      if (S.length < 2 || S[S.length - 1][0] - S[0][0] < T) return false;
      const one = S.filter(s => s[0] > S[S.length - 1][0] - T); let k = 0;
      for (let i = 0; i < one.length; i++) if (one[(i + one.length - 1) % one.length][1] < 0 && one[i][1] >= 0) { k = i; break; }
      const t0 = one[k][0];
      W.ghostTrace = { T, p: one.map(s => [(((s[0] - t0) % T) + T) % T, s[2] * go]).sort((a, b) => a[0] - b[0]), label }; W.scopeDirty = true; return true;
    };
    /* 换一种配置先跑一段（屏幕外），把它的输出记成淡影，然后回到这一步本来的配置。run() 负责切到参照配置 */
    W.ghostFrom = function (run, back, label) {
      run(); W.V.scope = 1; for (let i = 0; i < 90; i++) W.advance(1 / 30);
      W.holdGhost(label); const g = W.ghostTrace; back(); W.ghostTrace = g;
    };

    /* ----- 几何：节点导线、元件 ----- */
    /* 高度 = 电压。负电压也要放得下：板子本身代表 −VOFF，0 V（地）是上面一层半透明的参考面 */
    const KV = 0.3, WY = 0.12, VOFF = L.voff || 6, y = (node) => KV * (Math.max(-VOFF, net.v(node)) + VOFF) * (1 - W.V.flat);
    W.y = y;
    const segG = new THREE.CylinderGeometry(1, 1, 1, 10);
    const wireM = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.2 });
    const pipeM = new THREE.MeshStandardMaterial({ color: 0x5fb0f0, roughness: 0.1, transparent: true, opacity: 0.45 });
    const segs = []; L.wires.forEach((w, wi) => { for (let i = 1; i < w.pts.length; i++) segs.push({ w, a: w.pts[i - 1], b: w.pts[i] }); });
    const wireMesh = new THREE.InstancedMesh(segG, wireM, segs.length); root.add(wireMesh);
    wireMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(segs.length * 3), 3);
    const pipeMesh = new THREE.InstancedMesh(segG, pipeM, segs.length); root.add(pipeMesh);
    const joints = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), wireM, segs.length * 2); root.add(joints);
    joints.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(segs.length * 6), 3);
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), p2 = new THREE.Vector3(), up = v3(0, 1, 0), col = new THREE.Color();
    function place(mesh, i, a, b, r) { p.copy(a).add(b).multiplyScalar(0.5); p2.copy(b).sub(a); const len = Math.max(1e-4, p2.length()); q.setFromUnitVectors(up, p2.normalize()); sc.set(r, len, r); mtx.compose(p, q, sc); mesh.setMatrixAt(i, mtx); }
    const vcol = v => col.setHSL(0.62 - 0.62 * Math.max(0, Math.min(1, v / (L.vmax || 12))), 0.75, 0.5);
    // 地板：一块干净的板子（0 V 的高度），细格子
    const floor = new THREE.Mesh(new THREE.BoxGeometry(21, 0.12, 12), new THREE.MeshStandardMaterial({ color: 0xece3d3, roughness: 0.9 })); floor.position.set(-0.4, -0.07, 0); root.add(floor);
    const grid = new THREE.GridHelper(20, 20, 0xd9cfbd, 0xd9cfbd); grid.position.set(-0.4, 0.001, 0); grid.scale.z = 11 / 20; root.add(grid);
    // 0 V 参考面（地）：半透明，负电压的导线在它下面、但永远在板子上面
    const zeroM = new THREE.MeshBasicMaterial({ color: 0x8fa3b8, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
    const zero = new THREE.Mesh(new THREE.PlaneGeometry(20, 11), zeroM); zero.rotation.x = -Math.PI / 2; zero.position.x = -0.4; root.add(zero);
    const zeroEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(20, 11)), new THREE.LineDashedMaterial({ color: 0x5b7088, dashSize: 0.3, gapSize: 0.2 })); zeroEdge.rotation.x = -Math.PI / 2; zeroEdge.position.x = -0.4; zeroEdge.computeLineDistances(); root.add(zeroEdge);
    // 导线下面的"幕墙"：从地板一直到导线，让高度一眼看得出（像一块立着的透明板）
    const wallM = new THREE.MeshBasicMaterial({ color: 0x5fb0f0, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false });
    const walls = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), wallM, segs.length); root.add(walls);
    walls.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(segs.length * 3), 3);
    // 节点到地板的竖线（硬核：虚线刻度；软核：测压管里的水柱）
    const drops = (L.probes || []).map(pr => {
      const g = new THREE.Group(); root.add(g);
      const line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)), new THREE.LineDashedMaterial({ color: 0x8a7f74, dashSize: 0.15, gapSize: 0.1 })); g.add(line);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, roughness: 0.05, side: THREE.DoubleSide })); g.add(tube);
      const water = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1, 16), new THREE.MeshStandardMaterial({ color: 0x2f8fe0, transparent: true, opacity: 0.8 })); g.add(water);
      return { pr, g, line, tube, water };
    });
    // 输出端子（L.terms）：导线末端空着、没接东西时，画一个白底黑圈的小圆点 = "从这里接出去"
    const terms = (L.terms || []).map(t => { const g = new THREE.Group(); root.add(g);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 24), new THREE.MeshStandardMaterial({ color: 0x1d1b19, roughness: 0.4 })); ring.rotation.x = Math.PI / 2;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })); g.add(ring, disc); return { t, g }; });
    // 元件：全部按"两端分别在各自节点的高度"来摆，端点和导线严丝合缝
    const comps = L.comps.map(c => ({ c, g: new THREE.Group(), hard: new THREE.Group(), soft: new THREE.Group() }));
    const M = {
      res: new THREE.MeshStandardMaterial({ color: 0xc9a26b, roughness: 0.55 }), lead: new THREE.MeshStandardMaterial({ color: 0xb9bcc4, metalness: 0.8, roughness: 0.3 }),
      plate: new THREE.MeshStandardMaterial({ color: 0x9aa3b2, metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide }), black: new THREE.MeshStandardMaterial({ color: 0x1c1c1f, roughness: 0.45 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xd9a400, roughness: 0.4 }), red: new THREE.MeshStandardMaterial({ color: 0xd92d20, roughness: 0.5 }), blue: new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 }),
      memb: new THREE.MeshStandardMaterial({ color: 0x8b4fd6, roughness: 0.6, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
      narrow: new THREE.MeshStandardMaterial({ color: 0x2f6fd0, roughness: 0.2, transparent: true, opacity: 0.75 }), tank: new THREE.MeshStandardMaterial({ color: 0x9fb3c8, roughness: 0.3, metalness: 0.4 }),
      valve: new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.35, metalness: 0.7 }), face: new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.6 })
    };
    const cyl = (r, m) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 14), m);
    /* 把一根圆柱摆在 a→b 之间 */
    function rod(mesh, a, b) { mesh.position.copy(a).add(b).multiplyScalar(0.5); const d = b.clone().sub(a), len = Math.max(1e-4, d.length()); mesh.quaternion.setFromUnitVectors(up, d.multiplyScalar(1 / len)); mesh.scale.y = len; }
    const ZIG = 7;
    comps.forEach(o => { root.add(o.g); o.g.add(o.hard); o.g.add(o.soft); const k = o.c.kind;
      if (k === 'R') {   // 电阻：引线 + 沿坡放的电阻体（带色环）；软核：一段细管
        o.l1 = cyl(0.045, M.lead); o.l2 = cyl(0.045, M.lead); o.body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1, 18), M.res); o.hard.add(o.l1, o.l2, o.body);
        o.bands = [0xd92d20, 0x8b4513, 0xe07a1f, 0xc9a227].map(cc => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.05, 18), new THREE.MeshStandardMaterial({ color: cc })); o.hard.add(b); return b; });
        o.sb = cyl(0.075, M.narrow); o.soft.add(o.sb);
      } else if (k === 'C') {  // 电容：两块极板，各在自己那一端的高度
        o.p1 = new THREE.Mesh(o.c.small ? new THREE.BoxGeometry(0.05, 0.4, 0.4) : new THREE.BoxGeometry(0.06, 0.8, 0.8), M.plate); o.p2 = o.p1.clone(); o.l1 = cyl(0.045, M.lead); o.l2 = cyl(0.045, M.lead); o.hard.add(o.p1, o.p2, o.l1, o.l2);
        o.mb = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), M.memb); o.ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 24), M.tank); o.sp1 = cyl(0.17, M.narrow); o.sp2 = cyl(0.17, M.narrow); o.soft.add(o.mb, o.ring, o.sp1, o.sp2); if (o.c.small) { o.mb.scale.setScalar(0.5); o.ring.scale.setScalar(0.5); }
      } else if (k === 'V' || k === 'S' || k === 'I') {  // 电池 / 信号源：竖着的"电梯"，底在 − 端高度，顶在 + 端高度
        o.body = cyl(0.36, k === 'S' ? M.face : k === 'I' ? M.valve : M.black); o.top = cyl(0.37, k === 'S' ? M.red : M.gold); o.top.scale.y = 0.18;
        o.s1 = cyl(0.05, M.lead); o.s2 = cyl(0.05, M.lead); o.hard.add(o.body, o.top, o.s1, o.s2);
        o.plus = ctx.textSprite('+', { color: '#fff', bg: '#d92d20', h: 0.36 }); o.minus = ctx.textSprite('−', { color: '#fff', bg: '#1e3a8a', h: 0.36 }); o.g.add(o.plus, o.minus);
        if (k === 'I') { o.plus.visible = o.minus.visible = false; o.wave = ctx.textSprite($t('↓ 恒流'), { color: '#fff', bg: '#b45309', h: 0.36 }); o.hard.add(o.wave); }
        if (k === 'S') { o.wave = ctx.textSprite('~', { color: '#fff', bg: '#1f5fe0', h: 0.5 }); o.hard.add(o.wave); }
        o.tk = cyl(0.5, M.tank); o.ts1 = cyl(0.17, M.narrow); o.ts2 = cyl(0.17, M.narrow); o.soft.add(o.tk, o.ts1, o.ts2);
        o.wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 8, 20), M.red); o.soft.add(o.wheel);
        if (o.c.coil) {   // 变压器次级：不画成"电梯"（两端都是浮动的交流），画成一个沿 a→b 放的铜线圈，后面一根铁芯 + 初级线圈（只是示意，不接电路）
          o.body.visible = o.top.visible = o.s1.visible = o.s2.visible = o.tk.visible = o.ts1.visible = o.ts2.visible = o.wheel.visible = false;
          const hel = new THREE.Curve(); hel.getPoint = (t, tg = new THREE.Vector3()) => tg.set(0.3 * Math.cos(t * Math.PI * 2 * 10), t - 0.5, 0.3 * Math.sin(t * Math.PI * 2 * 10));
          const copper = new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.35, metalness: 0.7 });
          o.coil = new THREE.Mesh(new THREE.TubeGeometry(hel, 160, 0.05, 6, false), copper); o.hard.add(o.coil);
          o.scoil = new THREE.Mesh(new THREE.TubeGeometry(hel, 160, 0.09, 6, false), M.narrow); o.soft.add(o.scoil);
          o.core = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1, 0.16), M.tank); o.hard.add(o.core);
          o.pri = new THREE.Mesh(new THREE.TubeGeometry(hel, 160, 0.05, 6, false), copper); o.hard.add(o.pri);
        }
      } else if (k === 'D') {  // 二极管：黑色小管子，靠阴极一端一圈银环；软核：管子中间一个单向阀（箭头 = 能通的方向）
        o.l1 = cyl(0.045, M.lead); o.l2 = cyl(0.045, M.lead); o.body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 18), o.c.zener ? M.blue : M.black); o.hard.add(o.l1, o.l2, o.body);
        o.band = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.09, 18), M.lead); o.hard.add(o.band);
        o.sb = cyl(0.11, M.narrow); o.soft.add(o.sb); o.cone = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.45, 16), M.valve); o.soft.add(o.cone);
        o.disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 20), M.red); o.soft.add(o.disc);
      } else if (k === 'A') {  // 运放：一块黑色三角形芯片，三条腿接到 +、−、输出
        const tri = new THREE.CylinderGeometry(1.05, 1.05, 0.42, 3); tri.rotateY(Math.PI / 2);
        o.body = new THREE.Mesh(tri, M.black); o.hard.add(o.body);
        o.tagp = ctx.textSprite('+', { color: '#fff', bg: '#d92d20', h: 0.32 }); o.tagn = ctx.textSprite('−', { color: '#fff', bg: '#1e3a8a', h: 0.32 }); o.g.add(o.tagp, o.tagn);
        o.legs = [0, 1, 2].map(() => { const l = cyl(0.045, M.lead); o.g.add(l); return l; });
        o.vb = new THREE.Mesh(tri.clone(), M.valve); o.soft.add(o.vb);
      } else if (k === 'Q' || k === 'M') {  // 三极管 / NMOS 管：立着的 TO-92（平面朝前），三条腿接到三个端点（MOS：D 在上、G 在旁、S 在下）；软核 MOS = 阀门 + 顶上一块电磁铁
        o.body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.75, 24, 1, false, -Math.PI / 2, Math.PI), M.black); o.hard.add(o.body);
        o.flat = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.75), M.black); o.hard.add(o.flat);
        o.tag = ctx.textSprite(k === 'M' ? 'NMOS' : 'NPN', { color: '#ddd', h: 0.2 }); o.hard.add(o.tag);
        o.legs = [0, 1, 2].map(() => { const l = cyl(0.04, M.lead); o.g.add(l); return l; });
        o.vb = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.7), M.valve); o.vw = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 8, 20), M.red); o.soft.add(o.vb, o.vw);
        if (k === 'M') { o.mag = cyl(0.2, M.red); o.mag.scale.y = 0.4; o.mag2 = cyl(0.2, M.blue); o.mag2.scale.y = 0.4; o.soft.add(o.mag, o.mag2); }   // 电磁铁（栅极）：一红一蓝两段
      }
    });
    // 电流箭头 / 水珠
    const arrowG = new THREE.ConeGeometry(1, 2.2, 12); arrowG.rotateX(Math.PI / 2);
    const arrM = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x7a3a00, emissiveIntensity: 0.5 });
    const dropM = new THREE.MeshStandardMaterial({ color: 0x1f6fe0, roughness: 0.1 });
    const NA = 400, arrows = new THREE.InstancedMesh(arrowG, arrM, NA), drops2 = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), dropM, NA); root.add(arrows); root.add(drops2);
    L.wires.forEach(w => w.ph = 0);
    // 示波器 / 负载线 面板
    const cv = document.createElement('canvas'); cv.width = 1400; cv.height = 620; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const panel = new THREE.Group(); root.add(panel);
    const PW = 14, PH = PW * 620 / 1400;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: tex })); panel.add(scr);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(PW + 0.3, PH + 0.3, 0.12), new THREE.MeshStandardMaterial({ color: 0x3b3330 })); fr.position.z = -0.08; panel.add(fr);
    panel.position.set(0.6, PH / 2 + 1.2, -6.2);
    // 标签
    const lab = (id, t, cls) => { const l = ctx.label(id, '', cls); if (l._t !== t) { l._t = t; l.el.textContent = t; Gloss.linkify(l.el, new Set()); l.el.querySelectorAll('.term').forEach(b => b.style.pointerEvents = 'auto'); } return l; };
    W.lab = lab;
    W.applySkin = function () { const doc = ctx.skin === 'doc'; floor.material.color.set(doc ? 0x141b2e : 0xece3d3); grid.material.color.set(doc ? 0x24304a : 0xd9cfbd); W.scopeDirty = true; };
    W.setLevel = function (l) { W.level = l; const soft = l === 'easy'; comps.forEach(o => { o.hard.visible = !soft; o.soft.visible = soft; }); wireMesh.visible = joints.visible = !soft; pipeMesh.visible = soft; wallM.color.set(soft ? 0x2f8fe0 : 0xffffff); wallM.opacity = soft ? 0.14 : 0.16; W.scopeDirty = true; };
    W.setLevel('phys'); W.applySkin();

    function drawScope() {
      const c = cv.getContext('2d'), w = cv.width, h = cv.height, doc = ctx.skin === 'doc', soft = W.level === 'easy';
      c.fillStyle = doc ? '#0b1020' : '#fffdf8'; c.fillRect(0, 0, w, h);
      const X0 = 120, Y0 = h - 70, PWc = w - 170, PHc = h - 150, ink = doc ? '#e8f0ff' : '#1d1b19', mut = doc ? '#8f9bb5' : '#7a7068';
      c.strokeStyle = mut; c.lineWidth = 3; c.beginPath(); c.moveTo(X0, 40); c.lineTo(X0, Y0); c.lineTo(X0 + PWc, Y0); c.stroke();
      c.font = '800 36px sans-serif'; c.fillStyle = ink; c.textAlign = 'left';
      if (W.V.scopeMode !== 'wave' && L.loadLine) { L.loadLine(c, { X0, Y0, PW: PWc, PH: PHc, ink, mut, soft }, net, W); tex.needsUpdate = true; return; }
      c.fillText(soft ? $t('水位记录仪：输入、输出两处的水位晃动') : $t`示波器：输入 ${L.inLabel ? L.inLabel() : 'u_i'}${(L.inGain || 100) > 1 ? $t`（放大 ${L.inGain || 100} 倍画）` : ''}和输出 ${L.outLabel ? L.outLabel() : 'u_o'}${(L.outGain ? L.outGain() : 1) > 1 ? $t`（也放大 ${L.outGain()} 倍画）` : ''}`, X0, 34);
      { const T = 260 * SDT * (W.tsc || 1e-3), ft = T >= 1 ? T.toFixed(1) + ' s' : T >= 1e-3 ? +(T * 1e3).toPrecision(3) + ' ms' : +(T * 1e6).toPrecision(3) + ' µs';
        c.font = '600 24px sans-serif'; c.fillStyle = mut; c.textAlign = 'right'; c.fillText((soft ? $t('横轴：时间 → 整幅 ≈ ') : $t('横轴：时间 t → 整幅 ≈ ')) + ft, X0 + PWc, Y0 + 40); c.textAlign = 'left'; }   // 各章时间尺度不同，标出来免得以为频率都一样
      const S = W.scope; if (S.length < 2) { tex.needsUpdate = true; return; }
      const A0 = L.scopeAmp || 3, gi = L.inGain || 100, go = L.outGain ? L.outGain() : 1; let m = 0; S.forEach(x => { m = Math.max(m, Math.abs(x[1] * gi), Math.abs(x[2] * go), Math.abs(x[3] || 0)); });
      const gh = W.ghostTrace; if (gh) gh.p.forEach(v => { m = Math.max(m, Math.abs(v[1])); });
      /* 量程自动放大：信号超出默认量程就换成 1.5 / 2 / 3 倍，信号变小后再缩回去（留一点回差，免得来回跳） */
      let A = W._scA || A0; const want = m <= A0 * 1.05 ? A0 : m <= A0 * 1.5 ? A0 * 1.5 : m <= A0 * 2 ? A0 * 2 : A0 * 3; if (want > A || want < A && m < A * 0.6) A = want; W._scA = A;
      const ymid = Y0 - PHc / 2, Y = v => ymid - v / A * PHc / 2;
      c.strokeStyle = mut; c.setLineDash([8, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(X0, ymid); c.lineTo(X0 + PWc, ymid); c.stroke(); c.setLineDash([]);
      c.font = '600 24px sans-serif'; c.fillStyle = mut; for (const v of [A, A / 2, -A / 2, -A]) c.fillText((v > 0 ? '+' : '') + v + ' V', 10, Y(v) + 8);
      const Xs = i => X0 + i / 260 * PWc;
      if (gh) {   // 淡影：和新曲线对齐相位（从输入第一次由负变正处起）
        let t0 = S[0][0]; for (let i = 1; i < S.length; i++) if (S[i - 1][1] < 0 && S[i][1] >= 0) { t0 = S[i][0]; break; }
        const n = S.length, step = (S[n - 1][0] - S[0][0]) / (n - 1), p = gh.p;
        c.strokeStyle = 'rgba(194,65,12,.34)'; c.lineWidth = 14; c.beginPath();
        for (let i = 0; i < 260; i++) {
          const t = i < n ? S[i][0] : S[n - 1][0] + (i - n + 1) * step, ph = (((t - t0) % gh.T) + gh.T) % gh.T;
          let j = 0; while (j < p.length && p[j][0] <= ph) j++;
          const a = p[(j + p.length - 1) % p.length], b = p[j % p.length], da = (ph - a[0] + gh.T) % gh.T, dab = ((b[0] - a[0] + gh.T) % gh.T) || 1;
          const yy = Y(Math.max(-A * 1.1, Math.min(A * 1.1, a[1] + (b[1] - a[1]) * Math.min(1, da / dab)))); i ? c.lineTo(Xs(i), yy) : c.moveTo(Xs(i), yy);
        }
        c.stroke();
        c.font = '800 28px sans-serif'; c.fillStyle = 'rgba(194,65,12,.8)'; c.textAlign = 'left'; c.fillText(typeof gh.label === 'function' ? gh.label(soft) : gh.label, X0 + 16, Y0 - 14);
      }
      [['#1f5fe0', 1, (L.inGain || 100)], ['#c2410c', 2, (L.outGain ? L.outGain() : 1)]].forEach(([colr, k, g]) => { c.strokeStyle = colr; c.lineWidth = k === 1 && (L.inGain || 100) === 1 ? 16 : 6; c.beginPath(); S.forEach((s, i) => { const yy = Y(Math.max(-A * 1.1, Math.min(A * 1.1, s[k] * g))); i ? c.lineTo(Xs(i), yy) : c.moveTo(Xs(i), yy); }); c.stroke(); });
      /* 参照线：W.marks() 返回 [{v, label, color, from}]，v/from 是输出端的电压；有 from 时再画一段标出差值的粗线 */
      (W.marks ? W.marks(soft) || [] : []).forEach((mk, i) => {
        const go2 = L.outGain ? L.outGain() : 1, yy = Y(mk.v * go2), col = mk.color || '#0f766e';
        c.strokeStyle = col; c.lineWidth = 4; c.setLineDash([16, 10]); c.beginPath(); c.moveTo(X0, yy); c.lineTo(X0 + PWc, yy); c.stroke(); c.setLineDash([]);
        c.font = '800 28px sans-serif'; c.fillStyle = col; c.textAlign = 'right'; c.fillText(mk.label, X0 + PWc - (mk.from != null ? 70 : 6), yy - 10);
        if (mk.from != null) { const y2 = Y(mk.from * go2), x = X0 + PWc - 36; c.lineWidth = 14; c.strokeStyle = '#dc2626'; c.beginPath(); c.moveTo(x, yy); c.lineTo(x, y2); c.stroke(); c.fillStyle = '#dc2626'; c.fillText(mk.gap, x - 16, (yy + y2) / 2 + 10); }
        c.textAlign = 'left';
      });
      const l3 = L.thirdLabel && L.thirdLabel();
      if (l3) { c.strokeStyle = '#0f9f6e'; c.lineWidth = 5; c.setLineDash([14, 8]); c.beginPath(); S.forEach((s, i) => { const yy = Y(Math.max(-A * 1.1, Math.min(A * 1.1, s[3] || 0))); i ? c.lineTo(Xs(i), yy) : c.moveTo(Xs(i), yy); }); c.stroke(); c.setLineDash([]); c.font = '800 30px sans-serif'; c.fillStyle = '#0f9f6e'; c.fillText(l3, X0 + 640, 84); }
      c.font = '800 30px sans-serif'; c.fillStyle = '#1f5fe0'; c.fillText(soft ? $t`输入处水位${(L.inGain || 100) > 1 ? ' × ' + (L.inGain || 100) : ''}` : (L.inLabel ? L.inLabel() : 'u_i') + ((L.inGain || 100) > 1 ? ' × ' + (L.inGain || 100) : ''), X0 + 20, 84); c.fillStyle = '#c2410c'; c.fillText((soft ? $t('输出处水位') : (L.outLabel ? L.outLabel() : 'u_o')) + ((L.outGain ? L.outGain() : 1) > 1 || gh ? ' × ' + (L.outGain ? L.outGain() : 1) : ''), X0 + 330, 84);
      tex.needsUpdate = true;
    }

    W.draw = function (dt) {
      const soft = W.level === 'easy', doc = ctx.skin === 'doc';
      { const yz = KV * VOFF * (1 - W.V.flat); zero.position.y = zeroEdge.position.y = yz + WY - 0.02; zero.visible = zeroEdge.visible = W.V.flat < 0.98; const zl = lab('zeroL', soft ? $t('水池水面 = 0 V（地）') : $t('0 V 参考面（地）：比它低就是负电压'), 'dim'); zl.pos.set(7.6, yz + WY, 5.4); zl.el.classList.add('left'); zl.hide = !zero.visible; }
      // 导线
      segs.forEach((s, i) => {
        const ya = y(s.w.node) + WY; p.set(s.a[0], ya, s.a[1]); p2.set(s.b[0], ya, s.b[1]);
        const hid = W.V.hide[s.w.node] || (s.w.cond && !s.w.cond(W));
        const A = p.clone(), B = p2.clone();
        place(wireMesh, i, A, B, hid ? 0.0001 : 0.06); place(pipeMesh, i, A, B, hid ? 0.0001 : 0.17);
        vcol(net.v(s.w.node)); if (doc) col.offsetHSL(0, 0, 0.1); wireMesh.setColorAt(i, col);
        { const y0 = KV * VOFF * (1 - W.V.flat) + WY, hh = ya - y0, hw = hid || Math.abs(hh) < 0.15 ? 0.0001 : 1, mx = (s.a[0] + s.b[0]) / 2, mz = (s.a[1] + s.b[1]) / 2, ln = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); p.set(mx, y0 + hh / 2, mz); q.setFromAxisAngle(up, -Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0])); sc.set(ln * hw, Math.abs(hh) * hw, 1); mtx.compose(p, q, sc); walls.setMatrixAt(i, mtx); walls.setColorAt(i, col); p.copy(A); }
        sc.setScalar(hid ? 0.0001 : 0.09); mtx.compose(A, q.identity(), sc); joints.setMatrixAt(i * 2, mtx); mtx.compose(B, q, sc); joints.setMatrixAt(i * 2 + 1, mtx); joints.setColorAt(i * 2, col); joints.setColorAt(i * 2 + 1, col);
      });
      [wireMesh, pipeMesh, joints, walls].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
      // 元件
      comps.forEach(o => {
        const c = o.c, hid = c.cond && !c.cond(W); o.g.visible = !hid; if (hid) return;
        const P = (pt, node) => v3(pt[0], y(node) + WY, pt[1]);
        if (c.kind === 'R') {
          const a = P(c.pa, c.na), b = P(c.pb, c.nb), d = b.clone().sub(a), u = d.clone().normalize(), len = d.length();
          const a2 = a.clone().addScaledVector(u, len * 0.2), b2 = b.clone().addScaledVector(u, -len * 0.2);
          rod(o.l1, a, a2); rod(o.l2, b2, b); rod(o.body, a2, b2);
          o.bands.forEach((bd, i) => { bd.position.copy(a2).lerp(b2, 0.18 + i * 0.2); bd.quaternion.copy(o.body.quaternion); });
          rod(o.sb, a, b);
        } else if (c.kind === 'C') {
          const a = P(c.pa, c.na), b = P(c.pb, c.nb), dir = v3(c.pb[0] - c.pa[0], 0, c.pb[1] - c.pa[1]).normalize();
          const m1 = v3((c.pa[0] + c.pb[0]) / 2, a.y, (c.pa[1] + c.pb[1]) / 2).addScaledVector(dir, -0.09), m2 = v3((c.pa[0] + c.pb[0]) / 2, b.y, (c.pa[1] + c.pb[1]) / 2).addScaledVector(dir, 0.09);
          o.p1.position.copy(m1); o.p2.position.copy(m2); [o.p1, o.p2].forEach(pl => pl.quaternion.setFromUnitVectors(v3(1, 0, 0), dir));
          rod(o.l1, a, m1); rod(o.l2, m2, b); rod(o.sp1, a, m1); rod(o.sp2, m2, b);
          const bulge = Math.max(-0.3, Math.min(0.3, c.memb ? c.memb(net) : 0)), mid = m1.clone().add(m2).multiplyScalar(0.5);
          o.mb.position.copy(mid).addScaledVector(dir, bulge); o.mb.quaternion.setFromUnitVectors(v3(0, 0, 1), dir); o.ring.position.copy(mid); o.ring.quaternion.copy(o.mb.quaternion);
        } else if (c.kind === 'V' || c.kind === 'S' || c.kind === 'I') {
          const a = P(c.pa, c.na), b = P(c.pb, c.nb), mx = (c.pa[0] + c.pb[0]) / 2, mz = (c.pa[1] + c.pb[1]) / 2;
          const lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y), h = Math.max(0.35, hi - lo), base = v3(mx, lo, mz), topP = v3(mx, lo + h, mz);
          o.body.position.set(mx, lo + h / 2, mz); o.body.scale.y = h * 0.86; o.top.position.set(mx, lo + h * 0.93, mz);
          const ab = a.y <= b.y; rod(o.s1, ab ? a : b, base); rod(o.s2, topP, ab ? b : a);
          o.tk.position.copy(o.body.position); o.tk.scale.y = h; rod(o.ts1, ab ? a : b, base); rod(o.ts2, topP, ab ? b : a);
          o.plus.position.set(mx + 0.55, lo + h * 0.9, mz); o.minus.position.set(mx + 0.55, lo + 0.15, mz);
          if (o.wave) o.wave.position.set(mx, lo + h / 2, mz + 0.4);
          o.wheel.position.set(mx + 0.62, lo + h / 2, mz); o.wheel.rotation.set(0, Math.PI / 2, W.t * (c.kind === 'S' ? 3 : 1.2));
          if (o.coil) {   // 线圈两端各在自己节点的高度，所以它是一段斜着的弹簧，不是竖着的电梯
            rod(o.coil, a, b); rod(o.scoil, a, b);
            const mid = a.clone().lerp(b, 0.5), back = v3(0, 0, -0.75), half = v3(0, 0, -0.38);
            rod(o.core, a.clone().add(half), b.clone().add(half)); rod(o.pri, a.clone().add(back), b.clone().add(back));   // 铁芯和初级线圈平行地放在次级后面
            o.plus.position.copy(a.y >= b.y ? a : b).add(v3(0, 0.45, 0.35)); o.minus.position.copy(a.y >= b.y ? b : a).add(v3(0, 0.45, 0.35));
            if (o.wave) o.wave.position.copy(mid).add(v3(0, 0.55, 0.45));
          }
        } else if (c.kind === 'D') {
          const a = P(c.pa, c.na), b = P(c.pb, c.nb), d = b.clone().sub(a), u = d.clone().normalize(), len = d.length();
          const a2 = a.clone().addScaledVector(u, len * 0.3), b2 = b.clone().addScaledVector(u, -len * 0.3);
          rod(o.l1, a, a2); rod(o.l2, b2, b); rod(o.body, a2, b2); o.band.position.copy(a2).lerp(b2, 0.85); o.band.quaternion.copy(o.body.quaternion);
          rod(o.sb, a, b); const mid = a.clone().lerp(b, 0.5); o.cone.position.copy(mid); o.cone.quaternion.setFromUnitVectors(up, u); o.disc.position.copy(mid).addScaledVector(u, 0.24); o.disc.quaternion.copy(o.cone.quaternion);
        } else if (c.kind === 'A') {
          const pp = P(c.pp, c.np), pn = P(c.pn, c.nn), po = P(c.po, c.no), top = Math.max(pp.y, pn.y) + 0.45, body = v3(c.pos[0], top, c.pos[1]);
          o.body.position.copy(body); o.vb.position.copy(body);
          const feet = [v3(body.x - 0.45, top, body.z - 0.5), v3(body.x - 0.45, top, body.z + 0.5), v3(body.x + 1.0, top, body.z)];
          [pp, pn, po].forEach((t2, i) => { rod(o.legs[i], feet[i], t2); o.legs[i].material = soft ? M.narrow : M.lead; });
          { const sw = c.swap && c.swap(); o.tagp.position.copy(feet[sw ? 1 : 0]).add(v3(0.1, 0.42, 0)); o.tagn.position.copy(feet[sw ? 0 : 1]).add(v3(0.1, 0.42, 0)); }
        } else if (c.kind === 'Q' || c.kind === 'M') {
          const pc = P(c.pc, c.nc), pb = P(c.pb, c.nb), pe = P(c.pe, c.ne), m = pb.x > pc.x ? -1 : 1, cx = (pc.x + pe.x) / 2 - 0.35 * m, by = Math.max(pb.y, (pc.y + pe.y) / 2) + 0.15;
          const body = v3(cx, by + 0.75, c.pos[1]);
          o.body.position.copy(body); o.flat.position.copy(body).add(v3(0, 0, 0.001)); o.tag.position.copy(body).add(v3(0, 0.05, 0.02));
          o.vb.position.copy(body); o.vw.position.copy(body).add(v3(0, 0.5, 0)); o.vw.rotation.set(Math.PI / 2, 0, (o.vw.rotation.z || 0) + dt * 8 * Math.sqrt(Math.abs((c.kind === 'M' ? net.by[c.id].Id : net.by[c.id].ic) || 0) / 1e-3));
          if (o.mag) { o.mag.position.copy(body).add(v3(-0.1, 0.85, 0)); o.mag2.position.copy(body).add(v3(0.1, 0.85, 0)); }
          const feet = [v3(cx + 0.22 * m, by + 0.38, body.z), v3(cx - 0.22 * m, by + 0.38, body.z), v3(cx, by + 0.38, body.z)], ends = [pc, pb, pe];
          o.legs.forEach((l, i) => { rod(l, feet[i], ends[i]); l.material = soft ? M.narrow : M.lead; l.scale.x = l.scale.z = soft ? 3 : 1; });
        }
      });
      terms.forEach(({ t, g }) => { const hid = (t.cond && !t.cond(W)) || W.V.hide[t.node]; g.visible = !hid; if (hid) return; g.position.set(t.pt[0], y(t.node) + WY, t.pt[1]);
        if (t.label) { const l = lab('ct_' + t.node + t.pt[0], soft ? t.soft || t.label : t.label, 'dim'); l.pos.set(t.pt[0] + 0.35, y(t.node) + WY + 0.3, t.pt[1] + 0.3); l.hide = hid; l.pri = 1; } });
      // 节点刻度 / 测压管
      drops.forEach(d => {
        const pr = d.pr, hid = pr.cond && !pr.cond(W), yy = y(pr.node); d.g.visible = W.V.probes && !hid;
        d.g.position.set(pr.pt[0], 0, pr.pt[1]);
        { const y0 = KV * VOFF * (1 - W.V.flat); d.line.geometry.attributes.position.set([0, y0, 0, 0, yy, 0]); } d.line.geometry.attributes.position.needsUpdate = true; d.line.computeLineDistances(); d.line.visible = !soft;
        d.tube.visible = d.water.visible = soft; { const y0 = KV * VOFF * (1 - W.V.flat), lo = Math.min(y0, yy), hi = Math.max(y0, yy); d.tube.scale.y = Math.max(0.01, hi - lo + 0.6); d.tube.position.y = (lo + hi + 0.6) / 2; d.water.scale.y = Math.max(0.01, hi - lo); d.water.position.y = (lo + hi) / 2; }
        const l = lab('cp_' + pr.node, (soft ? pr.soft || pr.label : pr.label) + ' = ' + (Math.abs(net.v(pr.node)) < 0.005 ? 0 : net.v(pr.node)).toFixed(2) + ' V', 'dim'); l.pos.set(pr.pt[0] + (pr.dx || 0), yy + 0.35, pr.pt[1] + (pr.dz || 0)); l.hide = !d.g.visible; l.pri = 1;
      });
      // 电流：箭头（硬核）或水珠（软核），速度 ∝ √|I|，粗细 ∝ √(I/Imax)
      /* 粗细的基准 = 这一步里见过的最大电流（换步清零），不按当帧归一，这样大小电流分得出 */
      let na = 0; const Imax = W._Iref = Math.max(1e-6, W._Iref || 0, ...L.wires.filter(w => !(W.V.hide[w.node] || (w.cond && !w.cond(W)))).map(w => Math.abs(w.cur(net))));
      L.wires.forEach(w => {
        const I = w.cur(net), hid = W.V.hide[w.node] || (w.cond && !w.cond(W)); if (hid || !W.V.arrows || Math.abs(I) < 1e-7) return;
        const pts = w.pts.map(q2 => v3(q2[0], y(w.node) + WY, q2[1])); let tot = 0; for (let i = 1; i < pts.length; i++) tot += pts[i].distanceTo(pts[i - 1]);
        w.ph = (w.ph + dt * Math.min(9, 2.2 * Math.sqrt(Math.abs(I) / 1e-3))) % 1000;
        const s0 = Math.sign(I), sz = 0.04 + 0.13 * Math.sqrt(Math.abs(I) / Imax), spc = 0.8;
        for (let s = w.ph % spc; s < tot && na < NA; s += spc) {
          const uu = s0 > 0 ? s : tot - s; let r = uu, i = 1; while (i < pts.length - 1 && r > pts[i].distanceTo(pts[i - 1])) { r -= pts[i].distanceTo(pts[i - 1]); i++; }
          const a = pts[i - 1], b = pts[i], f = Math.min(1, r / Math.max(1e-6, a.distanceTo(b))); p.copy(a).lerp(b, f); p2.copy(b).sub(a).normalize().multiplyScalar(s0);
          q.setFromUnitVectors(v3(0, 0, 1), p2); sc.setScalar(soft ? sz * 0.9 : sz); mtx.compose(p, q, sc); (soft ? drops2 : arrows).setMatrixAt(na++, mtx);
        }
      });
      arrows.count = soft ? 0 : na; drops2.count = soft ? na : 0; arrows.instanceMatrix.needsUpdate = drops2.instanceMatrix.needsUpdate = true;
      // 元件标签
      L.comps.forEach(c => { if (!c.label) return; const hid = c.cond && !c.cond(W); const fv = v => typeof v === 'function' ? v() : v; const l = lab('cl_' + c.id, soft ? fv(c.soft || c.label) : fv(c.label), ''); const at = c.lp || c.pos || c.pa; const nd = c.na || c.nb || 'gnd'; l.pos.set(at[0] + (c.ldx || 0.5), y(c.lnode || nd) + WY + 0.45, at[1] + (c.ldz || 0)); l.el.classList.add(c.lcls || 'right'); l.hide = hid; const hl = !!(L.P && L.P.isNew === c.id && !hid); l.el.classList.toggle('hl', hl); l.pri = hl ? 3 : 2; });
      if (window.Schem && (W.t * 15 | 0) !== W._sch) { W._sch = W.t * 15 | 0; Schem.draw(L, net, { t: W.t }); }
      // 面板
      panel.visible = W.V.scope > 0.01; panel.position.y = PH / 2 + KV * (VOFF + (L.vmax || 12)) + 0.45 - (1 - W.V.scope) * 14;
      if (panel.visible && (W.scopeDirty || (W.t * 8 | 0) !== W._st)) { W._st = W.t * 8 | 0; W.scopeDirty = false; drawScope(); }
    };
    if (L.apply) L.apply(net); W.restart(); W.draw(0);
    W.labelIds = () => L.comps.filter(c => c.label).map(c => 'cl_' + c.id).concat((L.probes || []).map(p => 'cp_' + p.node), ['zeroL']);
    return W;
  };
  window.CircuitLayouts = {};
})();
