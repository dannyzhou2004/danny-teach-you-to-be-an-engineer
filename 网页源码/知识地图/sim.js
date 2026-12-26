/* 工作台的仿真。上半部分（到"以下是工作台用的外壳"为止）原样取自 网页源码/电子过山车/js/circuit.js 的电路仿真，
   改了几处：加了电感（L）；电容、电感可以改用梯形积分（this.tz，振荡不会被算法自己磨掉）；电路里没有弯曲的元件时，一步解到位，不限步长；this.fine 记下这一步有没有收敛，收敛的门槛从 0.1 µV 放到 1 µV；消元改成原地算，快一些，结果一样。下半部分是工作台自己的：认接线、诊断、读数。
   电路写成 { parts: [{ id, k, x, y, r, f, v, … }], wires: [['R1.2', 'Q1.b'], …] }；r = 顺时针转几个 90°，f = 镜像。 */
(function (root) {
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
  /* 理想变压器：a、b 是原边，c、e 是副边，k = 副边匝数 ÷ 原边匝数，Rs 是副边绕组的一点点电阻。
     副边电压 = k·原边电压，原边电流 = k·副边电流。真变压器还有励磁电感，在原边另并一只 L */
  /* 功率元件（type 'X'）：折线。通：过了 Vf 以后电阻只有 Ron；断：只漏 10 nS。on = 这一小步里通不通；
     body = 里面并着一只反向的二极管；both = 通的时候两个方向都能走（MOSFET） */
  /* 复数 [实, 虚]；turn3(k) = 往后退 k × 120° */
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cadd = (a, b) => [a[0] + b[0], a[1] + b[1]], cinv = a => { const m = a[0] * a[0] + a[1] * a[1]; return [a[0] / m, -a[1] / m]; }, turn3 = k => [Math.cos(2 * Math.PI * k / 3), -Math.sin(2 * Math.PI * k / 3)];
  function pwl(e, v) { if (e.on && (v > e.Vf || e.both)) return [(v - e.Vf) / e.Ron, 1 / e.Ron]; if (e.body && v < -0.8) return [(v + 0.8) / 0.01, 100]; return [1e-8 * v, 1e-8]; }
  const tee = (G, e) => { const n = [[e.ai, e.k], [e.bi, -e.k], [e.ci, -1], [e.ei, 1]]; n.forEach(([r, x]) => n.forEach(([c, y]) => { G[r][c] += x * y / e.Rs; })); };
  function Net() { this.nodes = { gnd: 0 }; this.n = 1; this.els = []; this.V = [0]; this.Tc = 27; }
  Net.prototype.node = function (k) { if (!(k in this.nodes)) { this.nodes[k] = this.n++; this.V.push(0); } return this.nodes[k]; };
  Net.prototype.add = function (e) { ['a', 'b', 'c', 'e', 'p', 'n', 'o', 'd', 'g', 's'].forEach(t => { if (e[t] != null) e[t + 'i'] = this.node(e[t]); }); if (e.in) { e.ri = this.node(e.r); e.ins = e.in.map(([n, c]) => [n, c, this.node(n)]); } e.i = 0; this.els.push(e); this.by = this.by || {}; this.by[e.id] = e; return e; };
  Net.prototype.v = function (k) { return this.V[this.nodes[k]] || 0; };
  Net.prototype.solve = function (dt, t) {
    const N = this.n, T = this.Tc + 273.15, UT = UT0 * T / 298.15, tz = this.tz ? 2 : 1, bent = this.els.some(e => 'DMQOA'.includes(e.type));
    let x = this.V.slice();
    /* 一张表反复用，不每次新分配（手机上省不少时间） */
    const M = this.M && this.M.length === N ? this.M : (this.M = Array.from({ length: N }, () => new Float64Array(N))), G = M.slice(), I = new Float64Array(N);
    for (let it = 0; it < 150; it++) {
      for (let k = 0; k < N; k++) G[k].fill(0); I.fill(0);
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
        else if (e.type === 'X') { const v = x[e.ai] - x[e.bi], [i, g] = pwl(e, v); gc(e.ai, e.bi, g); is(e.ai, e.bi, i - g * v); }
        else if (e.type === 'V') { const g = 1 / e.Rs, v = typeof e.v === 'function' ? e.v(t) : e.v; gc(e.ai, e.bi, g); is(e.bi, e.ai, v * g); }
        else if (e.type === 'C') { if (dt > 0) { const g = tz * e.C / dt; gc(e.ai, e.bi, g); is(e.bi, e.ai, g * e.vp + (tz - 1) * (e.ip || 0)); } else gc(e.ai, e.bi, 1e-12); }
        else if (e.type === 'L') { if (dt > 0) { const g = dt / e.L / tz; gc(e.ai, e.bi, g); is(e.ai, e.bi, e.il + (tz - 1) * g * e.vp); } else gc(e.ai, e.bi, 1e3); }      /* 稳定的直流里，电感就是一根线（1 mΩ） */
        else if (e.type === 'T') tee(G, e);
        else if (e.type === 'Z3') { const n = [e.ai, e.bi, e.ci]; n.forEach((r, j) => n.forEach((c, k) => { G[r][c] += (j === k ? 2 / 3 : -1 / 3) / e.R; })); }      /* 直流里只剩线圈的电阻 */
        /* 干摩擦：转起来以后转矩不变，方向总和转动相反；停着时有多大推力就顶多大（用一段很陡的直线代替）。一步从正转跳到反转时，先停在 0 看一眼 */
        else if (e.type === 'Y') { let v = x[e.ai] - x[e.bi]; if (e.z * v < 0 && Math.abs(v) > e.eps && Math.abs(e.z) > e.eps) v = 0; e.z = v; const s = Math.abs(v) < e.eps, g = s ? e.M / e.eps : 1e-9; gc(e.ai, e.bi, g); if (!s) is(e.ai, e.bi, e.M * Math.sign(v)); }
        else if (e.type === 'PI') { const [K, k0] = ctl(e, x, dt, this.kg), g = 1 / e.Ro; G[e.oi][e.oi] += g; G[e.oi][e.ri] -= g; G[e.ri][e.ri] += g; G[e.ri][e.oi] -= g; I[e.oi] += g * k0; I[e.ri] -= g * k0; K.forEach(([n, c]) => { G[e.oi][n] -= g * c; G[e.ri][n] += g * c; }); }
        else if (e.type === 'M') {   // NMOS：线性化 i_d ≈ i0 + gm·(u_gs − u_gs0) + gds·(u_ds − u_ds0)，电流从 nd 流向 ns
          const m = mos(e, x[e.gi], x[e.di], x[e.si]), nd = m.sw ? e.si : e.di, ns = m.sw ? e.di : e.si, ieq = m.id - m.gm * m.vgs - m.gds * m.vds;
          G[nd][e.gi] += m.gm; G[nd][ns] -= m.gm + m.gds; G[nd][nd] += m.gds; G[ns][e.gi] -= m.gm; G[ns][ns] += m.gm + m.gds; G[ns][nd] -= m.gds; I[nd] -= ieq; I[ns] += ieq;
        }
        else if (e.type === 'Q') {
          if (e.at !== T || e.Is0 !== e.Is || e.bf0 !== e.bf) { e.at = T; e.Is0 = e.Is; e.bf0 = e.bf; e.IsT = e.Is * Math.pow(T / 300.15, 3) * Math.exp(1.12 / (8.617e-5) * (1 / 300.15 - 1 / T)); e.bfT = e.bf * Math.pow(T / 300.15, 1.5); }
          const Is = e.IsT, bf = e.bfT, br = e.br;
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
      const y = new Array(N - 1).fill(0);
      for (let c = 1; c < N; c++) {
        let p = c; for (let r = c + 1; r < N; r++) if (Math.abs(G[r][c]) > Math.abs(G[p][c])) p = r;
        if (p !== c) { const g = G[c]; G[c] = G[p]; G[p] = g; const i = I[c]; I[c] = I[p]; I[p] = i; }
        const top = G[c], d = top[c];
        for (let r = c + 1; r < N; r++) { const row = G[r]; if (row[c] === 0) continue; const f = row[c] / d; for (let k = c; k < N; k++) row[k] -= f * top[k]; I[r] -= f * I[c]; }
      }
      for (let r = N - 1; r > 0; r--) { const row = G[r]; let s = I[r]; for (let k = r + 1; k < N; k++) s -= row[k] * y[k - 1]; y[r - 1] = s / row[r]; }
      let dmax = 0; const xn = [0].concat(y);
      for (let k = 1; k < N; k++) { let d = xn[k] - x[k]; if (bent) d = Math.max(-0.3, Math.min(0.3, d)); dmax = Math.max(dmax, Math.abs(d)); x[k] += d; }
      this.fine = dmax < 1e-4; if (dmax < 1e-6) break;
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
      else if (e.type === 'X') e.i = pwl(e, va - vb)[0];
      else if (e.type === 'V') { const v = typeof e.v === 'function' ? e.v(t) : e.v; e.i = (v - (va - vb)) / e.Rs; e.vnow = v; }
      else if (e.type === 'C') { e.i = dt > 0 ? tz * e.C / dt * ((va - vb) - e.vp) - (tz - 1) * (e.ip || 0) : 0; e.vp = va - vb; e.ip = e.i; }
      else if (e.type === 'L') { const u = va - vb; e.i = dt > 0 ? e.il + dt / e.L / tz * (u + (tz - 1) * e.vp) : u * 1e3; e.vp = u; e.il = e.i; }
      else if (e.type === 'T') e.i = (e.k * (va - vb) - (x[e.ci] - x[e.ei])) / e.Rs;
      else if (e.type === 'Y') { const v = va - vb; e.i = Math.abs(v) < e.eps ? e.M * v / e.eps : e.M * Math.sign(v); }
      else if (e.type === 'PI') { const u = err(e, x)[0], [K, k0] = ctl(e, x, dt, this.kg), y = K.reduce((s, [n, c]) => s + c * x[n], k0); e.i = (y - (x[e.oi] - x[e.ri])) / e.Ro; if (dt === 0) e.st[0] = y; else if (Math.abs(y) < e.lim || u * y < 0) e.st[0] = Math.max(-e.lim, Math.min(e.lim, e.st[0] + dt * e.ki * u)); }
      else if (e.type === 'Q') { e.ie = e.ic + e.ib; }
      else if (e.type === 'M') { const m = mos(e, x[e.gi], x[e.di], x[e.si]); e.Id = m.sw ? -m.id : m.id; e.i = e.Id; e.gm = m.gm; e.vgs = m.vgs; e.vds = m.vds; e.mode = m.vov <= 0 ? 'cut' : m.vds >= m.vov ? 'sat' : 'tri'; }
    }
  };
  /* 比例积分调节器：偏差 u = 几个电压各乘一个系数再相加（cap：第一项最多多大）；输出 = kp·u + 积分，不超过 ±lim，顶到头时积分停住。st[0] 是积分。
     ctl 返回 [[点, 系数], …] 和常数：输出现在怎样随各点的电压变 */
  function err(e, x) { const a = e.ins[0][1] * x[e.ins[0][2]], hit = e.cap && Math.abs(a) > e.cap; let u = hit ? Math.sign(a) * e.cap : a; for (let i = 1; i < e.ins.length; i++) u += e.ins[i][1] * x[e.ins[i][2]]; return [u, hit]; }
  function ctl(e, x, dt, kg) { const [u, hit] = err(e, x), k = dt > 0 ? e.kp + dt * e.ki : kg || 1e3, X = dt > 0 ? e.st[0] : 0, y = k * u + X; if (Math.abs(y) > e.lim) return [[], Math.sign(y) * e.lim]; return [e.ins.filter((q, i) => i || !hit).map(q => [q[2], k * q[1]]), X + (hit ? k * Math.sign(e.ins[0][1] * x[e.ins[0][2]]) * e.cap : 0)]; }
  /* 直流工作点：电容当开路，再把电容两端的电压设成当前值 */
  Net.prototype.op = function (t) { for (const e of this.els) if (e.type === 'C') e.vp = 0; this.V = this.V.map(() => 0); for (let k = 0; k < 4; k++) { this.kg = 10 ** k; this.solve(0, t || 0); }      /* kg：直流里调节器的放大倍数从 1 慢慢加到 1000，一上来就很大会在两头之间跳 */ for (const e of this.els) if (e.type === 'C') e.vp = this.V[e.ai] - this.V[e.bi]; };
  /* 交流小信号分析：在当前工作点线性化，电容 = jωC，运放增益带上极点；V 元件的 ac 字段 = 交流幅度 */
  Net.prototype.ac = function (f) {
    const N = this.n, x = this.V, T = this.Tc + 273.15, UT = UT0 * T / 298.15, w = 2 * Math.PI * f;
    const Gr = Array.from({ length: N }, () => new Float64Array(N)), Gi = Array.from({ length: N }, () => new Float64Array(N)), Ir = new Float64Array(N), Ii = new Float64Array(N);
    const gc = (a, b, gr, gi) => { Gr[a][a] += gr; Gr[b][b] += gr; Gr[a][b] -= gr; Gr[b][a] -= gr; Gi[a][a] += gi; Gi[b][b] += gi; Gi[a][b] -= gi; Gi[b][a] -= gi; };
    for (let k = 1; k < N; k++) Gr[k][k] += 1e-12;
    for (const e of this.els) {
      if (e.type === 'R') gc(e.ai, e.bi, 1 / e.R, 0);
      else if (e.type === 'V') { const g = 1 / e.Rs; gc(e.ai, e.bi, g, 0); if (e.ac) { Ir[e.ai] += e.ac * g; Ir[e.bi] -= e.ac * g; } if (e.aci) { Ii[e.ai] += e.aci * g; Ii[e.bi] -= e.aci * g; } }
      else if (e.type === 'C') gc(e.ai, e.bi, 0, w * e.C);
      else if (e.type === 'L') gc(e.ai, e.bi, 0, -1 / (w * e.L));
      else if (e.type === 'T') tee(Gr, e);
      else if (e.type === 'Z3') { const q = e.seq(w), n = [e.ai, e.bi, e.ci]; for (let j = 0; j < 3; j++) { for (let k = 0; k < 3; k++) { const z = cadd(cmul(q.y1, turn3(j - k)), cmul(q.y2, turn3(k - j))); Gr[n[j]][n[k]] += z[0] / 3; Gi[n[j]][n[k]] += z[1] / 3; } if (q.e) { const s = cmul(cmul(q.y1, q.e), turn3(j)); Ir[n[j]] += s[0]; Ii[n[j]] += s[1]; } } }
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
  /* ================= 以下是工作台用的外壳 ================= */
  /* 元件的脚（格子坐标，没旋转时）：[x, y, 朝外的方向 x, y] */
  const TWO = { 1: [-2, 0, -1, 0], 2: [2, 0, 1, 0] };
  const GEO = {
    R: TWO, C: TWO, D: TWO, LED: TWO, ZD: TWO, V: TWO, S: TWO, SPK: TWO, A: TWO, BULB: TWO, L: TWO, SW: TWO, MOT: TWO,
    /* 功率元件：CH 斩波开关（v = 占空比，f0 = 频率），SCR 晶闸管（v = 控制角，ph = 从哪个相位数起），PQ 会发热的功率管（v = 开关频率，dev = IGBT 或 MOS，占空比固定一半） */
    CH: TWO, SCR: TWO, PQ: TWO,
    /* 传动：WR 逆变桥（v = 调制深度，f0 = 送出去的频率，fc = 每秒开关几次；1、2 接直流，3、4 出交流）；DM 直流电机，负载长在轴上（v = 齿轮把转速除以几，n 是测速机：每 100 r/min 给 1 V）；
       SR 转速调节器（v = 放大倍数，w 要多快，n 现在多快，o 要多大电流：10 V = 满）；CR 带电流环的驱动器（v = 最多给几安，自己接着电网） */
    WR: { 1: [-3, -2, -1, 0], 2: [-3, 2, -1, 0], 3: [3, -2, 1, 0], 4: [3, 2, 1, 0] }, DM: { 1: [0, -2, 0, -1], 2: [0, 2, 0, 1], n: [2, 0, 1, 0] },
    SR: { w: [-3, -1, -1, 0], n: [-3, 1, -1, 0], o: [3, 0, 1, 0] }, CR: { i: [-3, 0, -1, 0], 1: [3, -2, 1, 0], 2: [3, 2, 1, 0] },
    /* 三相：IM 异步电机（v = 极对数，sw = 接线盒里对调 V、W），FC 变频器（v = 频率，um = 线电压，vf = 50 Hz 以下电压跟着频率降，自己接着电网）；PM 永磁同步电机（v = 极对数），PC 它的控制器（v = 用来削弱磁铁的电流；1、2 接电池） */
    IM: { u: [-3, -2, -1, 0], v: [-3, 0, -1, 0], w: [-3, 2, -1, 0] }, PM: { u: [-3, -2, -1, 0], v: [-3, 0, -1, 0], w: [-3, 2, -1, 0] },
    FC: { u: [3, -2, 1, 0], v: [3, 0, 1, 0], w: [3, 2, 1, 0] }, PC: { 1: [-3, -2, -1, 0], 2: [-3, 2, -1, 0], u: [3, -2, 1, 0], v: [3, 0, 1, 0], w: [3, 2, 1, 0] },
    TR: { 1: [-2, -2, -1, 0], 2: [-2, 2, -1, 0], 3: [2, -2, 1, 0], 4: [2, 2, 1, 0] },
    GND: { 1: [0, 0, 0, -1] }, PWR: { 1: [0, 0, 0, 1] }, J: { 1: [0, 0, 0, 0] },
    NPN: { b: [-2, 0, -1, 0], c: [1, -2, 0, -1], e: [1, 2, 0, 1] }, PNP: { b: [-2, 0, -1, 0], e: [1, -2, 0, -1], c: [1, 2, 0, 1] },
    NMOS: { g: [-2, 0, -1, 0], d: [1, -2, 0, -1], s: [1, 2, 0, 1] },
    OA: { n: [-3, -1, -1, 0], p: [-3, 1, -1, 0], o: [3, 0, 1, 0] },
    /* 数字元件。电源（5 V 和地）接在里面，不画：IN 拨动开关（on），GT 两个输入的门（g = AND …），INV 非门，KM 卡诺图块（m = 八个格子，先上排后下排，列按 00 01 11 10），FA 全加器，DSP、DS3 数码牌 */
    IN: { o: [2, 0, 1, 0] }, GT: { a: [-3, -1, -1, 0], b: [-3, 1, -1, 0], o: [3, 0, 1, 0] }, INV: { a: [-2, 0, -1, 0], o: [2, 0, 1, 0] },
    KM: { a: [-6, -2, -1, 0], b: [-6, 0, -1, 0], c: [-6, 2, -1, 0], o: [6, 0, 1, 0] }, FA: { a: [-4, -1, -1, 0], b: [-4, 1, -1, 0], ci: [0, 3, 0, 1], co: [0, -3, 0, -1], s: [4, 0, 1, 0] },
    DSP: { d3: [-4, -3, -1, 0], d2: [-4, -1, -1, 0], d1: [-4, 1, -1, 0], d0: [-4, 3, -1, 0] }, DS3: { d2: [-4, -2, -1, 0], d1: [-4, 0, -1, 0], d0: [-4, 2, -1, 0] },
    /* 会记住的：CK 时钟（拍子由外面给，见 run 的 tick），FF D 触发器（ck 由 0 变 1 时把 d 记下来），CNT 四位计数器（ck 来一下加一，clr = 1 马上清零），
       FS 状态表（m = 四行两列，每格写下一拍去几号；x 选哪一列，四个输出里只有现在的状态是 1），ROM 四行四列（m = 16 个格子，a1 a0 选行），T5 555 定时器（5 V 和地接在里面） */
    CK: { o: [2, 0, 1, 0] }, FF: { d: [-3, -1, -1, 0], ck: [-3, 1, -1, 0], q: [3, -1, 1, 0], n: [3, 1, 1, 0] },
    CNT: { ck: [-4, 0, -1, 0], clr: [0, 5, 0, 1], q3: [4, -3, 1, 0], q2: [4, -1, 1, 0], q1: [4, 1, 1, 0], q0: [4, 3, 1, 0] },
    FS: { ck: [-6, -2, -1, 0], x: [-6, 2, -1, 0], o0: [6, -3, 1, 0], o1: [6, -1, 1, 0], o2: [6, 1, 1, 0], o3: [6, 3, 1, 0] },
    ROM: { a1: [-6, -1, -1, 0], a0: [-6, 1, -1, 0], d3: [6, -3, 1, 0], d2: [6, -1, 1, 0], d1: [6, 1, 1, 0], d0: [6, 3, 1, 0] },
    T5: { dis: [-4, -2, -1, 0], thr: [-4, 0, -1, 0], trg: [-4, 2, -1, 0], o: [4, 0, 1, 0] },
    /* LUT 查找表（m = 四行，a1 a0 选一行，读出一个 0 或 1），ACC 累加器（ck 来一下：op = 1 把 d 装进来，op = 0 把 d 加上去；四位，加过头就从 0 接着数） */
    LUT: { a1: [-4, -1, -1, 0], a0: [-4, 1, -1, 0], o: [4, 0, 1, 0] },
    ACC: { op: [-4, -3, -1, 0], d2: [-4, -1, -1, 0], d1: [-4, 1, -1, 0], d0: [-4, 3, -1, 0], ck: [0, 5, 0, 1], q3: [4, -3, 1, 0], q2: [4, -1, 1, 0], q1: [4, 1, 1, 0], q0: [4, 3, 1, 0] }
  };
  const OUTS = { IN: ['o'], GT: ['o'], INV: ['o'], KM: ['o'], FA: ['s', 'co'], DSP: [], DS3: [], CK: ['o'], FF: ['q', 'n'], CNT: ['q3', 'q2', 'q1', 'q0'], FS: ['o0', 'o1', 'o2', 'o3'], ROM: ['d3', 'd2', 'd1', 'd0'], T5: ['o'], LUT: ['o'], ACC: ['q3', 'q2', 'q1', 'q0'] }, DIG = OUTS, HIGH = 5, MID = 2.5;      /* 输出：高 5 V、低 0 V，里面有 50 Ω；输入高于 2.5 V 算 1 */
  const GATE = { AND: (a, b) => a & b, OR: (a, b) => a | b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b, XNOR: (a, b) => 1 - (a ^ b) };
  const cell = (a, b, c) => 4 * a + [0, 1, 3, 2][2 * b + c];      /* 三个输入 → 图上第几格 */
  /* 格子能点的元件：点一下第 i 格以后，m 变成什么。状态表是 0 1 2 3 轮着换，别的是 0、1 对调 */
  const EMPTY = { KM: '00000000', FS: '13233303', ROM: '0000000000000000', LUT: '0000' }, turn = (p, i) => [...(p.m || EMPTY[p.k])].map((x, j) => j !== i ? x : p.k === 'FS' ? (+x + 1) % 4 : 1 - x).join('');
  /* 会记住的元件：s 是它记着的东西（n 内容，ck 上一次看到的时钟），u(脚) 是电压。时钟从 0 变成 1 的那一下才动 */
  const rise = (s, ck) => { const up = s.ck === 0 && ck === 1; s.ck = ck; return up; };
  const HOLD = {
    CK: (p, q, s) => [s.n || 0], FF: (p, q, s) => { if (rise(s, q('ck'))) s.n = q('d'); return [s.n || 0, 1 - (s.n || 0)]; },
    CNT: (p, q, s) => { const up = rise(s, q('ck')); s.n = q('clr') ? 0 : ((s.n || 0) + up) % 16; return [8, 4, 2, 1].map(b => s.n & b ? 1 : 0); },
    FS: (p, q, s) => { if (rise(s, q('ck'))) s.n = +(p.m || EMPTY.FS)[2 * (s.n || 0) + q('x')]; return [0, 1, 2, 3].map(i => i === (s.n || 0) ? 1 : 0); },
    ROM: (p, q) => [...(p.m || EMPTY.ROM)].slice(8 * q('a1') + 4 * q('a0')).slice(0, 4).map(Number),
    LUT: (p, q) => [+(p.m || EMPTY.LUT)[2 * q('a1') + q('a0')]],
    ACC: (p, q, s) => { if (rise(s, q('ck'))) { const d = 4 * q('d2') + 2 * q('d1') + q('d0'); s.n = q('op') ? d : ((s.n || 0) + d) % 16; } return [8, 4, 2, 1].map(b => s.n & b ? 1 : 0); },
    T5: (p, q, s, u) => { s.n = u('trg') < HIGH / 3 ? 1 : u('thr') > 2 * HIGH / 3 ? 0 : s.n || 0; return [s.n]; }
  };
  /* 元件 p 看到输入 q(脚) → 0/1，给出每个输出脚的 0/1 */
  const think = (p, q, s, u) => HOLD[p.k] ? HOLD[p.k](p, q, s, u) : p.k === 'IN' ? [p.on ? 1 : 0] : p.k === 'GT' ? [(GATE[p.g] || GATE.AND)(q('a'), q('b'))] : p.k === 'INV' ? [1 - q('a')] : p.k === 'KM' ? [+(p.m || '')[cell(q('a'), q('b'), q('c'))] || 0] : p.k === 'FA' ? (n => [n & 1, n >> 1])(q('a') + q('b') + q('ci')) : [];
  /* 卡诺图画圈：盖住所有的 1，先要圈最少，再要条件最少。返回 { n 几个圈, lits 一共几个条件, sets: [[格子]] } */
  function loops(m) {
    const all = [], B = [0, 1, 3, 2], on = [...m].map(Number); for (let k = 0; k < 27; k++) { const t = [k % 3, Math.floor(k / 3) % 3, Math.floor(k / 9)], s = on.map((_, i) => i).filter(i => [i >> 2, B[i & 3] >> 1, B[i & 3] & 1].every((x, j) => t[j] === 2 || t[j] === x)); if (s.every(i => on[i])) all.push({ s, n: t.filter(x => x < 2).length }); }
    const big = all.filter(q => !all.some(z => z.s.length > q.s.length && q.s.every(i => z.s.includes(i)))); let best = null;
    for (let k = 0; k < 1 << big.length; k++) { const L = big.filter((_, i) => k >> i & 1), lits = L.reduce((a, q) => a + q.n, 0); if ((!best || L.length < best.n || L.length === best.n && lits < best.lits) && on.every((x, i) => !x || L.some(q => q.s.includes(i)))) best = { n: L.length, lits, sets: L.map(q => q.s) }; } return best;
  }
  /* 局部坐标 → 板上坐标：先镜像（运放上下翻，其他左右翻），再转 r × 90° */
  function local(p, x, y) {
    if (p.f) { if (p.k === 'OA') y = -y; else x = -x; }
    for (let i = 0; i < (p.r || 0); i++) [x, y] = [-y, x];
    return [x, y];
  }
  function pin(p, n) { const g = GEO[p.k][n], a = local(p, g[0], g[1]), d = local(p, g[2], g[3]); return { x: p.x + a[0], y: p.y + a[1], dx: d[0], dy: d[1] }; }

  /* 哪些脚连在一起：导线两端，或者两个脚正好叠在一起 */
  function nets(c) {
    const up = {}, find = k => { while (up[k] !== k) k = up[k] = up[up[k]]; return k; }, join = (a, b) => { if (a in up && b in up) up[find(a)] = find(b); }, at = {};
    c.parts.forEach(p => Object.keys(GEO[p.k]).forEach(n => { const k = p.id + '.' + n, q = pin(p, n), s = q.x + ',' + q.y; up[k] = k; if (at[s]) join(k, at[s]); else at[s] = k; }));
    c.wires.forEach(w => join(w[0], w[1]));
    const g = c.parts.filter(p => p.k === 'GND').map(p => p.id + '.1'); g.slice(1).forEach(k => join(k, g[0]));
    /* 没放“地”：先把电源的负极当 0 V。真的电路没有地也照样走电流，地只是量电压的起点 */
    const auto = g.length ? null : c.parts.find(p => p.k === 'V') || c.parts.find(p => p.k === 'S') || null, root = g.length ? find(g[0]) : auto ? find(auto.id + (auto.rev ? '.1' : '.2')) : null, of = {}, count = {};
    for (const k in up) { const r = find(k); of[k] = r === root ? 'gnd' : r; count[of[k]] = (count[of[k]] || 0) + (/^J\d/.test(k) ? 0 : 1); }
    return { of, count, auto, grounded: !!root };
  }

  const UT27 = UT0 * 300.15 / 298.15, LEDN = 2 / (Math.log(0.01 / 1e-14) * UT27);      /* 发光二极管：10 mA 时正好 2.0 V */
  const RPM = 30 / Math.PI, TACHO = RPM / 100;      /* 弧度每秒 → 每分钟几圈；测速机每 100 r/min 给 1 V */
  const OFF = 1e9, STEPS = 200, KEEP = 3, SHUT = 0.01, OPEN = 1e7, PRE = 40;
  const beatOf = p => p.k === 'S' ? p.f0 || 1000 : p.k === 'CH' ? p.f0 || 20000 : p.k === 'PQ' ? p.v || 20000 : p.k === 'WR' ? p.f0 || 50 : p.k === 'FC' ? p.v : 0, POWER = { CH: 1, SCR: 1, PQ: 1, WR: 1, DM: 1, SR: 1, CR: 1 };
  /* 异步电机，每相折成等效电路（额定 230 V、50 Hz、36 N·m、约 10 A）。三相不平衡时拆成正转的磁场和反转的磁场两份，各自带转子，转矩相减。
     磁通超过额定一成以上，铁芯饱和，励磁电流猛涨 */
  const IMP = { R1: 0.9, L1: 4e-3, R2: 0.8, L2: 4e-3, Lm: 0.12, flux: 325 / (100 * Math.PI) };
  function induction(p) {
    const q = IMP, m = { w: 0, x: 0.95, T: 0 }, pp = Math.max(1, Math.round(p.v || 2)), Lm = () => q.Lm * m.x / (m.x + 4 * Math.max(0, m.x - 1.1) ** 2), nz = s => Math.abs(s) < 1e-6 ? 1e-6 : s;
    const slip = w => nz(1 - m.w * pp / w), rotor = (s, w) => [q.R2 / s, w * q.L2], air = (s, w) => cinv(cadd(cinv([0, w * Lm()]), cinv(rotor(s, w)))), whole = (s, w) => cadd([q.R1, w * q.L1], air(s, w));
    m.seq = w => ({ y1: cinv(whole(slip(w), w)), y2: cinv(whole(nz(2 - slip(w)), w)) });
    /* 三个脚的电压 → 转矩；顺便看磁通有多大，改励磁电感 */
    m.pull = (U, w) => { const S = k => { const v = [0, 1, 2].reduce((a, j) => cadd(a, cmul(U[j], turn3(-k * j))), [0, 0]); return [v[0] / 3, v[1] / 3]; }, s = slip(w), one = (V, s) => { const Vg = cmul(V, cmul(air(s, w), cinv(whole(s, w)))), g = Math.hypot(...Vg), r = Math.hypot(q.R2 / s, w * q.L2); return { g, T: 1.5 * (g / r) ** 2 * (q.R2 / s) * pp / w }; }, a = one(S(1), s), b = one(S(-1), nz(2 - s)); m.x = 0.5 * m.x + 0.5 * Math.min(4, Math.max(a.g, b.g) / w / q.flux); return a.T - b.T; };
    /* 负载：干摩擦 ml，加上风扇那样随转速平方长的 kq（在 1500 r/min 时） */
    m.load = w => (p.ml == null ? 1 : p.ml) + (p.kq || 0) * (w * RPM / 1500) ** 2; return m;
  }
  /* 永磁同步电机：磁链 ψ，电感 L。控制器给两份电流：id 抵消磁铁，iq 出力。电池的电压决定它最高能送出多少伏，转得快了就不够用。
     油门踩到底：从停着往上加速，直到出的力和路上的阻力一样大。返回这时的转速、两份电流、要送的电压 */
  const PMP = { R: 0.01, L: 2e-4, psi: 0.08 };
  function cruise(P, C, Ud) {
    const L = P.l || PMP.L, psi = P.psi || PMP.psi, R = PMP.R + 2e-3, pp = Math.max(1, Math.round(P.v || 4)), id = -Math.abs(C.v), Um = Ud / Math.sqrt(3), Im = C.im || 300, drag = w => (P.ml == null ? 4 : P.ml) + (P.kq || 0) * (w * RPM / 10000) ** 2;
    const volt = (w, iq) => [R * id - w * L * iq, R * iq + w * (L * id + psi)], ok = (w, iq) => Math.hypot(...volt(w, iq)) <= Um, need = w => drag(w) / (1.5 * pp * psi), can = w => { const iq = need(w); return Math.hypot(id, iq) <= Im && ok(w * pp, iq); };
    if (Ud < 1 || !can(0)) return { w: 0, id: 0, iq: 0, u: [0, 0], f: 0, Pw: 0 }; let a = 0, b = 0; while (b < 2500 && can(b + 5)) b += 5; a = b; b += 5; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (can(m)) a = m; else b = m; }
    const iq = need(a), u = volt(a * pp, iq); return { w: a, id, iq, u, e: [0, a * pp * psi], f: a * pp / 2 / Math.PI, Pw: 1.5 * (u[0] * id + u[1] * iq) };
  }
  const freq = c => { const f = c.parts.map(beatOf).filter(x => x > 0); return f.length ? Math.min(...f) : 0; };

  /* 逆变桥：两个桥臂各拿正弦（一个反着）和三角波比大小。at(t) = 这一刻两个桥臂各接正（1）还是接负（0）；cuts(T) = 0 到 T 里在哪些时刻变 */
  function pwm(p) {
    const w = 2 * Math.PI * (p.f0 || 50), ph = (p.ph || 0) * Math.PI / 180, fc = p.fc || 1000, tri = t => { const x = t * fc + 0.25; return 4 * Math.abs(x - Math.floor(x + 0.5)) - 1; }, g = (t, s) => s * p.v * Math.sin(w * t + ph) - tri(t);
    return { at: t => [g(t, 1) > 0 ? 1 : 0, g(t, -1) > 0 ? 1 : 0], cuts: T => { const o = [], h = 0.5 / fc, n = Math.min(800, Math.round(T / h)); for (let j = -1; j <= n; j++) for (const s of [1, -1]) { let a = (j + 0.5) * h, b = a + h; const A = g(a, s); if (A * g(b, s) >= 0) continue; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (g(m, s) * A > 0) a = m; else b = m; } if (a > 0 && a < T) o.push(a); } return o; } };
  }

  const save = n => ({ V: n.V.slice(), e: n.els.map(e => [e.vp, e.st && e.st.slice(), e.vint, e.il, e.ip]) }), load = (n, s) => { n.V = s.V.slice(); n.els.forEach((e, i) => { [e.vp, , e.vint, e.il, e.ip] = s.e[i]; e.st = s.e[i][1] && s.e[i][1].slice(); }); };

  /* opt.mem：上一次算完时各个数字元件记着什么（结果里的 mem 原样传回来）；opt.tick：时钟走半拍，从 0 变 1 或从 1 变 0。
     opt.start：工坊用。直流电路里有电容或电感时，把“接通电源”那一下也算出来（tr.start = 1），不只算稳下来以后。
     算一遍：{ ok, msg: [{ lv: 'err' | 'warn', t, id }], v(脚), i(元件), u(元件), wave(脚), waveI(元件), t, f, nets } */
  function run(c, opt) {
    const C = c.parts.filter(p => p.k === 'PC'); if (!C.length || opt && opt.pc) return once(c, opt); const of = nets(c).of, pc = {}, born = Date.now(), pair = p => p.hold ? null : c.parts.find(m => m.k === 'PM' && !m.hold && 'uvw'.split('').every(k => of[m.id + '.' + k] === of[p.id + '.' + k])); let r;
    C.forEach(p => { pc[p.id] = { f: 0 }; });      /* 三根线没和一台永磁电机接齐，控制器就不送电，不用来回试 */
    for (let i = 0; i < 4 && C.some(pair); i++) { r = once(c, { ...opt, pc, born }); if (!r.ok) return r; let near = true; C.forEach(p => { const M = pair(p); const ud = r.v(p.id + '.1') - r.v(p.id + '.2'); if (M && Math.abs((pc[p.id].ud || 0) - ud) > 0.01) near = false; pc[p.id] = M ? { ...cruise(M, p, ud), ud, m: M.id } : { f: 0 }; }); if (near) break; }
    return once(c, { ...opt, pc, born });
  }
  function once(c, opt) {
    const born = opt && opt.born || Date.now(), pc = opt && opt.pc || {}, drive = Object.values(pc).map(q => q.f).filter(x => x > 0.5);
    const W = nets(c), msg = [], of = W.of, net = new Net(), f = Math.min(freq(c) || Infinity, ...drive) % Infinity || 0, P = {}, spinners = [], brakes = [], speed = {}, waves = [];      /* waves：交流源，除了 S 还有变频器和控制器的三相输出 */
    c.parts.forEach(p => { P[p.id] = p; });
    const bad = t => ({ ok: false, msg: [{ lv: 'err', t }], nets: W, f });
    if (!c.parts.some(p => p.k !== 'J')) return bad($t('板子是空的。从元件栏里放一个上来。'));
    if (!W.grounded && !c.parts.some(p => p.k in DIG || p.k === 'FC')) return bad($t('还没有接地。电压要有一个 0 V 的起点，放一个“地”，接到电源的负极。'));
    /* 没有连到地的一整块：算出来的电压没有意义，先说清楚 */
    const near = {}; c.parts.forEach(p => { const ks = Object.keys(GEO[p.k]).map(n => of[p.id + '.' + n]); if (p.k === 'PWR' || p.k === 'SR' || p.k === 'CR' || p.k === 'FC' || p.k in DIG) ks.push('gnd'); ks.forEach(a => ks.forEach(b => { (near[a] = near[a] || new Set()).add(b); })); });
    if (c.parts.some(p => p.k === 'OA')) c.parts.filter(p => p.k === 'OA').forEach(p => near[of[p.id + '.o']].add('gnd') && (near.gnd = near.gnd || new Set()).add(of[p.id + '.o']));
    const seen = new Set(['gnd']), st = ['gnd']; while (st.length) (near[st.pop()] || []).forEach(k => { if (!seen.has(k)) { seen.add(k); st.push(k); } });
    const isle = c.parts.filter(p => p.k !== 'J' && !Object.keys(GEO[p.k]).some(n => seen.has(of[p.id + '.' + n])));
    const strong = c.parts.some(p => p.k in POWER), valves = [];      /* strong：板子上有功率元件，二极管也改用折线，几百伏的跳变才算得稳 */
    const gates = []; let spin = false, on = 1, jolt = 0;      /* on：电源接通了没有 */
    c.parts.forEach(p => {
      const N = n => of[p.id + '.' + n], e = { id: p.id }, two = (o) => net.add(Object.assign(e, { a: N(1), b: N(2) }, o));
      if (!/^(V|S|PWR|GND|J)$/.test(p.k) && Object.keys(GEO[p.k]).every(n => W.count[N(n)] < 2 && N(n) !== 'gnd')) return;      /* 一只脚都没接的，读数都是 0，不用算 */
      if (p.bad || p.hold) { if (p.k in { R: 1, C: 1, D: 1, LED: 1, ZD: 1, SPK: 1, BULB: 1, L: 1 }) two({ type: 'R', R: 1e10 }); return; }      /* 坏件、还没填数值的元件，一律按断路算 */
      switch (p.k) {
        case 'R': case 'SPK': case 'BULB': two({ type: 'R', R: Math.max(1e-3, p.v) }); break;
        case 'L': two({ type: 'L', L: Math.max(1e-9, p.v), vp: 0, il: 0 }); break;
        case 'SW': two({ type: 'R', R: p.on ? SHUT : OPEN }); break;
        case 'MOT': two({ type: 'R', R: p.r1 }); net.add({ id: p.id + '~', type: 'L', a: N(1), b: N(2), L: p.l, vp: 0, il: 0 }); break;      /* 电机：干活的一份（电阻）和建磁场的一份（电感）并着 */
        /* 变压器：v = 匝数比，up = 升压。励磁电感按匝数少的那边 1 H 算 */
        case 'TR': { const k = p.up ? p.v : 1 / p.v; net.add({ id: p.id, type: 'T', a: N(1), b: N(2), c: N(3), e: N(4), k, Rs: 0.01 * Math.max(1, k * k) }); net.add({ id: p.id + '~', type: 'L', a: N(1), b: N(2), L: Math.max(1, 1 / (k * k)), vp: 0, il: 0 }); break; }
        case 'A': two({ type: 'R', R: 0.01 }); break;
        case 'C': two({ type: 'C', C: p.v, vp: 0 }); break;
        /* 门极信号：one(t) → 这时候该不该通。cuts = 一个周期里在哪些时刻变 */
        case 'CH': case 'PQ': { const q = beatOf(p), d = p.k === 'CH' ? Math.max(0, Math.min(1, p.v)) : 0.5, s = (p.ph || 0) / 360, igbt = p.dev === 'IGBT'; valves.push(Object.assign(two({ type: 'X', Vf: igbt ? 1 : 0, Ron: igbt ? 0.02 : p.k === 'CH' ? 0.01 : 0.1, both: !igbt, body: 1 }), { gate: t => { const x = t * q - s; return x - Math.floor(x) < d; }, cuts: d > 0 && d < 1 ? [...Array(Math.min(64, Math.ceil(q / f) + 1))].flatMap((_, i) => [(i + s % 1) / q, (i + s % 1 + d) / q]) : [] })); break; }
        case 'SCR': { const a = ((p.ph || 0) + p.v) / 360, w = 1 / 3; valves.push(Object.assign(two({ type: 'X', Vf: 1, Ron: 0.01 }), { scr: 1, gate: t => { if (!f) return true; const x = t * f - a; return x - Math.floor(x) < w; }, cuts: f ? [a, a + w].map(x => (x - Math.floor(x)) / f) : [] })); break; }
        case 'D': if (strong || p.pw) { two({ type: 'X', Vf: 0.7, Ron: 0.01, on: true, ...(p.rev ? { a: N(2), b: N(1) } : {}) }); break; } two({ type: 'D', Is: 1e-14, ...(p.rev ? { a: N(2), b: N(1) } : {}) }); break;      /* rev：装反了 */
        case 'LED': two({ type: 'D', Is: 1e-14, nd: LEDN }); break;
        case 'ZD': two({ type: 'D', Is: 1e-14, BV: p.v }); break;
        case 'WR': { const q = pwm(p), m = '#' + p.id, B = net.add({ id: p.id + '~b', type: 'T', a: m, b: N(2), c: N(4), e: N(2), k: 0, Rs: 0.01 });      /* 两个桥臂，各把自己的输出接到直流的正或负 */ net.add({ id: p.id + '~', type: 'R', a: N(1), b: m, R: 1e-3 }); valves.push(Object.assign(net.add({ id: p.id, type: 'T', a: m, b: N(2), c: N(3), e: N(2), k: 0, Rs: 0.01, ua: N(3), ub: N(4) }), { turn: t => { const [x, y] = q.at(t); net.by[p.id].k = x; B.k = y; }, cuts: f ? q.cuts(1 / f) : [] })); break; }
        /* 电机的机械那一半也写成电路：转速当电压，转矩当电流，惯量当电容，kΦ 是理想变压器的匝数比（电压 = kΦ × 转速，转矩 = kΦ × 电流）。负载折算到电机轴：转矩除以 i，惯量除以 i² */
        case 'DM': { const w = '#' + p.id, m = w + 'a', i = p.v || 1; two({ type: 'L', a: N(1), b: m, L: p.la || 1e-3, vp: 0, il: 0, ub: N(2) }); net.add({ id: w, type: 'T', a: w, b: 'gnd', c: m, e: N(2), k: p.ke || 0.1, Rs: p.ra || 1 }); net.add({ id: w + 'J', type: 'C', a: w, b: 'gnd', C: (p.jm || 1e-3) + (p.jl || 0) / (i * i), vp: 0, mech: 1 });
          if (p.pull) net.add({ id: w + 'M', type: 'I', a: w, b: 'gnd', I: p.pull / i }); net.add({ id: w + 'Y', type: 'Y', a: w, b: 'gnd', M: (p.ml || 0.2) / i, eps: 0.05, z: 0 }); if (p.brake) brakes.push([net.by[w + 'Y'], (p.ml || 0.2) / i, 30 * ((p.pull || 0) + (p.ml || 0.2)) / i]); net.add({ id: w + 'n', type: 'T', a: w, b: 'gnd', c: N('n'), e: 'gnd', k: TACHO, Rs: 1 }); break; }
        case 'SR': { const kp = p.v; net.add({ id: p.id, type: 'PI', o: N('o'), r: 'gnd', in: [[N('w'), 1], ['#' + p.id, -1]], kp, ki: kp / (p.tn || 0.5), lim: 10, Ro: 10, st: [0] }); ['w', 'n'].forEach(n => net.add({ id: p.id + '~' + n, type: 'R', a: N(n), b: 'gnd', R: p.rin || 1e4 })); net.add({ id: p.id + '~f', type: 'R', a: N('n'), b: '#' + p.id, R: 1e3 }); net.add({ id: p.id + '~c', type: 'C', a: '#' + p.id, b: 'gnd', C: (p.tf || 0.1) / 1e3, vp: 0 }); break; }      /* 测速信号先滤掉毛刺，所以慢 0.1 秒：放大倍数太大就会来回抢 */
        /* 电流环：照着接在它后面的电机整定，5 ms 左右跟上 */
        case 'CR': { const m = '#' + p.id, M = c.parts.find(q => q.k === 'DM' && of[q.id + '.1'] === N(1)), L = M && M.la || 1e-3, r = M && M.ra || 1, Rs = 0.05; net.add({ id: p.id + '~', type: 'PI', o: m, r: N(2), in: [[N('i'), p.v / 10], [m, -1 / Rs], [N(1), 1 / Rs]], cap: p.v, kp: L / 5e-3, ki: r / 5e-3, lim: p.um || 24, Ro: 1e-3, st: [0] }); net.add({ id: p.id, type: 'R', a: m, b: N(1), R: Rs, ua: N(1), ub: N(2) }); net.add({ id: p.id + '~i', type: 'R', a: N('i'), b: 'gnd', R: 1e5 }); break; }
        /* 三相电机：每个脚先过一段很小的电阻（量电流用），再进线圈 */
        case 'IM': case 'PM': { const m = p.k === 'IM' ? induction(p) : (q => ({ w: q ? q.w : 0, seq: w => { const y = cinv([PMP.R, w * (p.l || PMP.L)]); return { y1: y, y2: y, e: q && Math.abs(w - 2 * Math.PI * q.f) < 1e-3 * w ? q.e : null }; } }))(Object.values(pc).find(q => q.m === p.id)), K = p.sw ? ['u', 'w', 'v'] : ['u', 'v', 'w'];
          'uvw'.split('').forEach(k => net.add({ id: p.id + '~' + k, type: 'R', a: N(k), b: '#' + p.id + k, R: 1e-3 })); net.add({ id: p.id, type: 'Z3', a: '#' + p.id + K[0], b: '#' + p.id + K[1], c: '#' + p.id + K[2], R: p.k === 'IM' ? IMP.R1 : PMP.R, seq: m.seq }); if (p.k === 'IM') spinners.push([p, m]); else speed[p.id] = m.w; break; }
        case 'FC': case 'PC': { const q = pc[p.id] || {}, m = '#' + p.id, fe = p.k === 'FC' ? p.v : q.f || 0, a = p.k === 'FC' ? [(p.um || 400) * (p.vf ? Math.min(1, p.v / 50) : 1) * Math.SQRT2 / Math.sqrt(3), 0] : q.u || [0, 0], live = p.k === 'FC' || fe > 0.5; net.add({ id: p.id + '~m', type: 'R', a: m, b: p.k === 'FC' ? 'gnd' : N(2), R: 1e5 });
          'uvw'.split('').forEach((k, j) => { if (!live) { net.add({ id: p.id + '~' + k, type: 'R', a: N(k), b: m, R: 1e6 }); return; } const z = cmul(a, turn3(j)), w = 2 * Math.PI * fe; waves.push({ e: net.add({ id: p.id + '~' + k, type: 'V', a: N(k), b: m, v: t => z[0] * Math.sin(w * t) + z[1] * Math.cos(w * t), Rs: 1e-3 }), f: fe, z }); });
          if (p.k === 'PC') { const u = Math.max(1, q.ud || 400); net.add({ id: p.id, type: 'I', a: N(1), b: N(2), I: (q.Pw || 0) / u }).i = (q.Pw || 0) / u; net.add({ id: p.id + '~r', type: 'R', a: N(1), b: N(2), R: 1e11 }); } break; }
        case 'V': two({ type: 'V', v: p.rev ? -p.v : p.v, Rs: 0.05 }); break;      /* rev：电池在原地翻了个面 */
        case 'S': { const w = 2 * Math.PI * (p.f0 || 1000), A = p.v, o = p.off || 0, ph = (p.ph || 0) * Math.PI / 180; two({ type: 'V', v: p.sq ? t => o + A * (Math.sin(w * t + ph + 1e-6) > 0 ? 1 : -1) : t => o + A * Math.sin(w * t + ph), Rs: p.rs || 1 }); break; }
        case 'PWR': net.add({ id: p.id, type: 'V', a: N(1), b: 'gnd', v: p.v, Rs: 0.05 }); break;
        case 'NPN': case 'PNP': net.add({ id: p.id, type: 'Q', b: N('b'), c: N('c'), e: N('e'), Is: p.is || 1e-14, bf: p.v || 100, br: 1, VA: p.va || 100, pnp: p.k === 'PNP' }); break;
        case 'NMOS': net.add({ id: p.id, type: 'M', g: N('g'), d: N('d'), s: N('s'), K: p.kk || 0.5e-3, Vth: p.v || 2, lam: 0.01 }); break;
        case 'OA': net.add({ id: p.id, type: 'OA', p: N('p'), n: N('n'), o: N('o'), A: 1e5, Vs: p.v || 11, Ro: 75, fp: [10] }); break;
        case 'DSP': case 'DS3': break;
        default: if (p.k in DIG) {
          const old = opt && opt.mem && opt.mem[p.id] || {}, s = { n: old.n, ck: old.ck }; if (p.k === 'CK' && opt && opt.tick) s.n = 1 - (s.n || 0);
          gates.push({ q: n => net.v(N(n)) > MID ? 1 : 0, u: n => net.v(N(n)), s, p, e: OUTS[p.k].map((n, i) => net.add({ id: p.id + (i ? '~' + (i > 1 ? i : '') : ''), type: 'V', a: N(n), b: 'gnd', v: p.k === 'CK' ? (s.n ? HIGH : 0) : old.o && old.o[i] ? HIGH : 0, Rs: 50 })), dis: p.k === 'T5' ? net.add({ id: p.id + '~d', type: 'R', a: N('dis'), b: 'gnd', R: OFF }) : null });      /* 从上一次的样子接着算：输出接回输入的门，这样才记得住 */
        }
      }
    });
    /* 每个点对地漏一点点（1 GΩ）：二极管全截止时，变压器两端也有确定的电位 */
    [...new Set(Object.values(of))].forEach((k, i) => { if (k !== 'gnd' && k in net.nodes) net.add({ id: '~' + i, type: 'R', a: k, b: 'gnd', R: 1e9 }); });
    const flat1 = () => !gates.length && !c.parts.some(p => p.sq) && !net.els.some(e => 'DMQOAX'.includes(e.type)) && !valves.length && !net.els.some(e => e.type === 'PI' || e.type === 'Y'), tr1 = () => !f && c.parts.some(p => p.k === 'SW') && net.els.some(e => e.type === 'C' || e.type === 'L');
    const V = {}, I = {}, B = {}, names = Object.keys(net.nodes); let t = [], miss = 0, all = 1;
    names.forEach(k => { V[k] = []; }); net.els.forEach(e => { I[e.id] = []; });
    const cur = e => e.type === 'Q' ? e.ic : e.type === 'M' ? e.Id : e.i;
    const keep = x => { t.push(x); names.forEach(k => V[k].push(net.v(k))); net.els.forEach(e => { I[e.id].push(cur(e)); if (e.type === 'Q') (B[e.id] = B[e.id] || []).push(e.ib); }); };
    /* 门：看一眼输入，改输出，再算一遍电压，直到谁都不用再改。随时间走的时候每步只改一次，门就有了一步的延迟 */
    const look = () => { let ch = false; gates.map(g => { if (g.dis && g.left === 0) return [g, [g.s.n || 0]]; const was = g.s.n, o = think(g.p, g.q, g.s, g.u); if (g.dis && was !== g.s.n) g.left--; if (g.dis) { const r = on && !o[0] ? 20 : OFF; if (g.dis.R !== r) { g.dis.R = r; ch = true; } } return [g, o]; }).forEach(([g, o]) => o.forEach((b, i) => { const v = b ? HIGH * on : 0; if (g.e[i].v !== v) { g.e[i].v = v; ch = true; } })); if (ch) jolt = 2; return ch; };
    if (gates.length) { const op = net.op; net.op = function (t) { gates.forEach(g => { g.left = 2; }); op.call(net, t); let i = 0; while (look() && i++ < 60) op.call(net, t); spin = i > 60; gates.forEach(g => { g.left = -1; }); }; }      /* 555 接了电容本来就停不下来，这里只问它接通时的样子，翻两次就打住 */
    const aim = x => valves.forEach(e => { if (e.turn) e.turn(x); else e.on = e.gate(x) || !!(e.scr && e.lat); }), latch = () => valves.forEach(e => { if (e.scr) e.lat = e.i > 1e-3; });      /* 晶闸管一旦通了，要等电流掉到 0 才会断 */
    if (net.els.some(e => e.type === 'Z3') && (tr1() || f && !flat1())) return bad($t('三相电机只能和交流电源、变频器、电阻、电感、电容、开关一起算。把别的元件从它的电路里拿开。'));
    aim(1e-9 / (f || 1)); net.op(0); if (!net.fine) miss++;
    if (spin) return bad($t('这几个门首尾相接，输出一直在 0 和 1 之间翻，停不下来。撤销上一步试试。'));
    /* 正反馈的运放有三个解，中间那个是立着的铅笔，真的电路待不住。推它一把，松手后还顶在头上，就从那里开始 */
    net.els.filter(e => e.type === 'OA' && Math.abs(e.vint) < e.Vs / 2).forEach(e => { const s0 = save(net); e.vos = 1; net.solve(0, 0); net.solve(0, 0); e.vos = 0; net.solve(0, 0); net.solve(0, 0); if (!(net.fine && Math.abs(e.vint) > e.Vs * 0.9)) load(net, s0); });
    /* 走一步；翻转的那一瞬间算不稳，就退回去，切成 64 小步重走 */
    const step = (h, t1) => { const ok = walk(h, t1); if (gates.length) look(); return ok; }, walk = (h, t1) => { const s0 = net.els.some(e => e.type === 'OA') && save(net); net.solve(h, t1); if (net.fine || !s0) return net.fine; load(net, s0); let ok = true; for (let j = 1; j <= 64; j++) { net.solve(h / 64, t1 - h + j * h / 64); ok = ok && net.fine; } return ok; };
    /* 开关一动以后的过程：没有交流电源、有开关、又有电容或电感。先算开关动之前的稳定状态，t = 0 拨到 p.on，再往后走 T 秒 */
    const sw = c.parts.filter(p => p.k === 'SW' && net.by && net.by[p.id]), start = !!(opt && opt.start) && !sw.length && !c.parts.some(p => p.k === 'CK'), osc = c.parts.some(p => p.k === 'T5'), RUN = osc ? 1500 : 500, SUB = osc ? 3 : 1;      /* 555 自己会一直振：取样密、步子细，才数得准每秒几下 */ let tr = !f && (sw.length || start || osc) && net.els.some(e => e.type === 'C' || e.type === 'L') ? { T: c.T || 0, k0: PRE, start: start || osc && !sw.length } : null;
    const dc = c.parts.filter(p => (p.k === 'V' || p.k === 'PWR') && net.by && net.by[p.id]).map(p => [net.by[p.id], net.by[p.id].v]), power = k => { on = k; dc.forEach(([e, v]) => { e.v = v * k; }); gates.forEach(g => { g.e.forEach(e => { e.v = 0; }); if (!k) { g.s.n = 0; delete g.s.ck; } }); if (k && gates.length) look(); };      /* 断过电，记着的东西就没了 */
    const flip = after => { brakes.forEach(([e, a, b]) => { e.M = after ? a : b; }); return !sw.length ? power(after ? 1 : 0) : sw.forEach(p => { net.by[p.id].R = !p.on === !after ? SHUT : OPEN; }); };      /* brakes：抱闸，开关动之前夹住轴 */
    let due = 0, late = false, kept = null;      /* 工坊里什么接法都有：算到一半也要看表，超时就退回上一段算完的过程 */
    const after = T => {
      t = []; names.forEach(k => { V[k] = []; }); net.els.forEach(e => { I[e.id] = []; B[e.id] = []; }); miss = 0; all = RUN; net.tz = 0; flip(false); net.op(0); if (!net.fine) miss = RUN;
      const h = T / RUN; for (let k = -PRE; k < (sw.length ? 1 : 0); k++) keep(k * h); flip(true); if (!sw.length) { step(h * 1e-4, h * 1e-4) || miss++; keep(0); }      /* 接通电源：t = 0 记的是刚接通的一瞬间，电流的尖顶不会漏掉 */
      /* 刚拨的那一步里电流、电压会跳，用小碎步的后退欧拉走过去，再换成梯形 */
      for (let j = 0; j < 4; j++) { step(h / 4, h * (j + 1) / 4) || miss++; if (!j && sw.some(p => { const e = net.by[p.id]; return Math.abs(net.v(e.a) - net.v(e.b)) > 1000; })) { [t, ...Object.values(V), ...Object.values(I)].forEach(a => a.pop()); keep(0); } }      /* 电感的电流没处去：那一下只有一瞬间，专门记下来，不然取样会漏掉 */ keep(h); const soft = net.els.some(e => e.type === 'X' || e.type === 'PI') ? 0 : 1; net.tz = soft;      /* 折线的二极管一断，梯形积分会来回抖，改用后退欧拉 */ for (let k = 2; k <= RUN; k++) { let ok = true; for (let j = 1; j <= SUB; j++) { if (gates.length) net.tz = jolt-- > 0 ? 0 : soft; ok = step(h / SUB, (k - 1 + j / SUB) * h) && ok; } if (!ok && ++miss > RUN * 0.02) break; keep(k * h); if (due && !(k % 10) && Date.now() > due) { late = true; break; } }
    };
    /* 只有直线元件（没有二极管、管子、运放）的交流电路：直接解复数方程，得到的就是稳定以后的样子，没有步长误差 */
    const flat = f && !gates.length && !c.parts.some(p => p.sq) && !net.els.some(e => 'DMQOAX'.includes(e.type));
    let drift = false;
    /* 555 的输出什么时候从 0 变成 1（第几个取样） */
    const beats = () => { const g = gates.find(g => g.p.k === 'T5'), a = V[g.e[0].a], o = []; for (let i = tr.k0 + 2; i < a.length; i++) if (a[i] > MID && a[i - 1] <= MID) o.push(i); return o; };
    const still = () => { tr = null; miss = 0; all = 1; t = []; names.forEach(k => { V[k] = []; }); net.els.forEach(e => { I[e.id] = []; B[e.id] = []; if (e.type === 'OA') e.vos = 0; }); power(1); net.tz = 0; net.op(0); if (!net.fine) miss++; keep(0); };
    if (tr && start) net.els.forEach(e => { if (e.type === 'OA') e.vos = 1e-5; });      /* 真的运放总有一点点偏，不然会一直停在正中间 */
    if (tr) {
      if (!tr.T) { const t0 = Date.now(), Rs = c.parts.filter(p => 'R BULB SPK'.split(' ').includes(p.k) && p.v > 0).map(p => p.v), Cs = c.parts.filter(p => p.k === 'C' && p.v > 0).map(p => p.v), T0 = osc && Rs.length && Cs.length ? Math.min(0.5 * Math.min(...Rs) * Math.min(...Cs), 1) : 0;      /* 555 一下不会比最小的 R × C 短，太短的不用试 */ due = t0 + 900; drift = start; for (const T of [1e-6, 3e-6, 1e-5, 3e-5, 1e-4, 3e-4, 1e-3, 3e-3, 0.01, 0.03, 0.1, 0.3, 1, 3, 10, 30]) { if (T < T0) continue; tr.T = T; after(T); if (late) { if (kept) { ({ T: tr.T, t } = kept); names.forEach(k => { V[k] = kept.V[k]; }); net.els.forEach(e => { I[e.id] = kept.I[e.id]; B[e.id] = kept.B[e.id]; }); miss = 0; drift = true; } else miss = RUN; break; } if (miss <= RUN * 0.02) kept = { T, t, V: { ...V }, I: { ...I }, B: { ...B } }; if (miss > RUN * 0.02 || Date.now() - t0 > 700) break; if (osc && beats().length > 3) { drift = false; break; } const big = Math.max(1e-3, ...names.map(k => Math.max(...V[k].map(Math.abs)))), ib = Math.max(1e-7, ...net.els.map(e => Math.max(...I[e.id].map(Math.abs)))), calm = (a, m) => { const z = a.slice(-100); return Math.max(...z) - Math.min(...z) < 0.01 * m; }; const reg = net.els.some(e => e.type === 'PI'), move = names.some(k => !calm(V[k], big)) || net.els.some(e => !calm(I[e.id], ib)); net.tz = 0; const last = names.map(k => net.v(k)); net.op(0); if (!move && (reg || names.every((k, i) => Math.abs(net.v(k) - last[i]) < 0.06 * big))) { drift = false; break; } } }
      else after(tr.T);
      if (osc && miss <= RUN * 0.02) { const z = beats(); if (z.length > 1) { const S = z.map(k => gates.filter(g => g.p.k !== 'T5').map(g => g.e.filter(e => W.count[e.a] > 1).map(e => V[e.a][k - 1] > MID ? 1 : 0).join('')).join()); tr.loop = [z[0], z[z.length - 1]]; let w = 0; S.forEach((s, i) => { const j = S.lastIndexOf(s); if (j - i > w) { w = j - i; tr.loop = [z[i], z[j]]; } }); } }      /* 后面还接着计数器、状态表：两头的状态也要一样；没接线的输出不管 */      /* 播放时在整数个周期里来回放，接得上 */
      if (start && miss > RUN * 0.02) { drift = false; still(); }      /* 过程算不稳，就只给稳下来以后的读数 */
    }
    else if (!f) { spinners.forEach(([p]) => { speed[p.id] = 0; }); keep(0); }
    /* 功率开关：先找“周而复始”的那个状态。把一个周期看成“开头的电感电流、电容电压 → 结尾的”，直接解出开头等于结尾的那一点，再记三个周期 */
    else if (strong) {
      const T = 1 / f, h = T / STEPS, cuts = [...new Set(valves.flatMap(e => e.cuts))].map(x => x % T).sort((a, b) => a - b).filter((x, i, a) => !i || x - a[i - 1] > 1e-6 * h), els = net.els.filter(e => e.type === 'C' || e.type === 'L'), t0 = Math.max(born, Date.now() - 300), slow = () => Date.now() - t0 > 700, fine = c.parts.some(p => p.k === 'WR'), soft = net.els.some(e => /^(X|Y|PI)$/.test(e.type));      /* 逆变桥的脉冲比取样格子还窄，每一段再切成三份：换完开关先走一小步后退欧拉，再走两步梯形，电流的起伏才不会被磨掉 */ let dead = false;      /* 工坊里乱接时一步可以很慢：每一步都看表，超过 0.8 秒就不算了，页面不能卡住 */
      const get = () => els.map(e => e.type === 'C' ? e.vp : e.il), set = x => els.forEach((e, i) => { if (e.type === 'C') e.vp = x[i]; else e.il = x[i]; e.ip = 0; });
      net.tz = 0; miss = 0; const lap = q => { for (let k = 1; k <= STEPS && !dead; k++) { if (Date.now() - t0 > 800) { dead = true; return; } let a = (k - 1) * h; const b = k * h, bits = []; let ends = [...cuts.filter(x => x > a + 1e-6 * h && x < b - 1e-6 * h), b]; if (fine) ends = ends.flatMap((x, i, E) => { const s = i ? E[i - 1] : a; return [0.02, 0.5, 1].map(j => j < 1 ? s + (x - s) * j : x); }); ends.forEach((x, j) => { if (dead || (dead = Date.now() - t0 > 800)) return; if (fine) net.tz = soft || j % 3 === 0 ? 0 : 1; aim((a + x) / 2); if (!step(x - a, (a + x) / 2)) miss++;      /* 电源取这一小步中间的值，正弦被切开的地方才不会偏 */
 latch(); if (q != null) bits.push([fine ? (ends[j - j % 3 + 2] - (j > 2 ? ends[j - j % 3 - 1] : (k - 1) * h)) * [0.25, 0.5, 0.25][j % 3] / h : (x - a) / h, names.map(k => net.v(k)), net.els.map(cur)]); a = x; }); if (dead) return; if (q == null) continue; keep(q * T + b);
        /* 这一格里换过开关：记按时间加权的平均，读数的平均值才准 */
        if (bits.length > 1) { names.forEach((k, i) => { V[k][V[k].length - 1] = bits.reduce((s, z) => s + z[0] * z[1][i], 0); }); net.els.forEach((e, i) => { I[e.id][I[e.id].length - 1] = bits.reduce((s, z) => s + z[0] * z[2][i], 0); }); } } };
      let x = get().map(() => 0); set(x); lap(); lap(); const n = els.length; let good = !n; x = get();
      const F = z => { set(z); lap(); return get(); };
      for (let it = 0; n && it < 8 && !good && !slow(); it++) {
        const y = F(x), d = y.map((v, i) => v - x[i]), big = Math.max(1e-3, ...y.map(Math.abs)); if (Math.max(...d.map((v, i) => Math.abs(v) / Math.max(1e-3, 0.02 * big, Math.abs(y[i])) / (els[i].mech ? 1e-2 : 1))) < 1e-4) { good = true; break; } if (n > 8) { x = y; continue; }
        const A = x.map((_, i) => x.map((_, j) => i === j ? 1 : 0).concat(d[i])); for (let j = 0; j < n; j++) { const e = Math.max(1e-4, 0.01 * Math.abs(x[j]), 1e-3 * big), z = x.slice(); z[j] += e; const w = F(z); for (let i = 0; i < n; i++) A[i][j] -= (w[i] - y[i]) / e; }
        for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < n; r++) if (r !== c) { const m = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= m * A[c][k]; } }
        const to = x.map((v, i) => v + A[i][n] / A[i][i]); x = to.every(v => isFinite(v) && Math.abs(v) < 1e7) ? to : y;
      }
      if (n) { set(x); if (!good) for (let i = 0; i < 20 && !slow(); i++) lap(); } miss = 0; all = KEEP * STEPS; if (dead) miss = all; const was = get(); for (let q = 0; q < KEEP; q++) lap(q); if (dead) miss = all;
      const now = get(); drift = !good && now.some((v, i) => Math.abs(v - was[i]) > 0.02 * Math.max(1e-2, Math.abs(v)));
    }
    else if (flat) {
      const S = c.parts.filter(p => p.k === 'S' && net.by[p.id]).map(p => { const ph = (p.ph || 0) * Math.PI / 180; return { e: net.by[p.id], f: p.f0 || 1000, off: p.off || 0, z: [p.v * Math.cos(ph), p.v * Math.sin(ph)] }; }).concat(waves), dc = {}, di = {}, fs = [...new Set(S.map(p => p.f))], tune = q => { S.forEach(p => { [p.e.ac, p.e.aci] = p.f === q ? p.z : [0, 0]; }); net.ac(q); }; S.forEach(p => { p.e.v = p.off || 0; }); net.op(0);
      /* 异步电机从停着开始往上加速，第一个“转矩 = 负载”的地方就是它停留的转速。推不动静止的负载就一直不转 */
      for (let k = 0; k < (spinners.length > 1 ? 2 : 1); k++) spinners.forEach(([p, m]) => { const Z = net.by[p.id], push = w => { m.w = w; let T = 0; for (let i = 0; i < 5; i++) { T = 0; fs.forEach(q => { tune(q); T += m.pull([Z.a, Z.b, Z.c].map(n => { const v = net.acv(n); return [v.re, v.im]; }), 2 * Math.PI * q); }); } return T; }; m.x = 0.95;
        const T0 = push(0), d = Math.sign(T0), left = w => d * push(d * w) - m.load(w), top = 2 * Math.PI * Math.max(...fs) / Math.max(1, Math.round(p.v || 2)); let a = 0, b = 0; if (Math.abs(T0) > Math.max(0.5, m.load(0))) { while (b < 1.05 * top && left(b + top / 40) > 0) b += top / 40; a = b; b += top / 40; for (let i = 0; i < 14; i++) { const x = (a + b) / 2; if (left(x) > 0) a = x; else b = x; } } speed[p.id] = d * a; m.T = push(d * a); }); names.forEach(k => { dc[k] = net.v(k); }); net.els.forEach(e => { di[e.id] = e.i; });
      const M = fs.map(q => { tune(q); const w = 2 * Math.PI * q, nv = {}, ni = {}; names.forEach(k => { const a = net.acv(k); nv[k] = [a.re, a.im]; }); net.els.forEach(e => { const r = nv[e.a][0] - nv[e.b][0], i = nv[e.a][1] - nv[e.b][1]; ni[e.id] = e.type === 'I' || e.type === 'Z3' ? [0, 0] : e.type === 'R' ? [r / e.R, i / e.R] : e.type === 'C' ? [-i * w * e.C, r * w * e.C] : e.type === 'L' ? [i / (w * e.L), -r / (w * e.L)] : e.type === 'T' ? [0, 1].map(j => (e.k * (nv[e.a][j] - nv[e.b][j]) - (nv[e.c][j] - nv[e.e][j])) / e.Rs) : [((e.ac || 0) - r) / e.Rs, ((e.aci || 0) - i) / e.Rs]; }); return { w, nv, ni }; });
      const h = 1 / f / STEPS; for (let j = 1; j <= KEEP * STEPS; j++) { const x = j * h, sn = M.map(m => [Math.sin(m.w * x), Math.cos(m.w * x)]); t.push(x); names.forEach(k => V[k].push(M.reduce((s, m, q) => s + m.nv[k][0] * sn[q][0] + m.nv[k][1] * sn[q][1], dc[k]))); net.els.forEach(e => I[e.id].push(M.reduce((s, m, q) => s + m.ni[e.id][0] * sn[q][0] + m.ni[e.id][1] * sn[q][1], di[e.id]))); }
    }
    else { const coil = net.els.some(e => e.type === 'L'), SETTLE = coil ? 20 : 6, h = 1 / f / STEPS, n0 = SETTLE * STEPS, n = (SETTLE + KEEP) * STEPS; net.tz = coil ? 1 : 0; miss = 0; all = n; const t0 = Date.now(); for (let k = 1; k <= n; k++) { if (!step(h, k * h) && ++miss > all * 0.02) break; if (!(k % 50) && Date.now() - t0 > 900) { miss = n; break; }      /* 算不稳、算太久都早点停，页面不能卡住 */ if (k > n0) keep((k - n0) * h); }
      if (coil) drift = names.some(k => { const a = V[k], m = Math.max(...a.map(Math.abs)); return m > 1e-3 && a.length === KEEP * STEPS && Math.abs(Math.max(...a.slice(0, STEPS)) - Math.max(...a.slice(-STEPS))) > 0.03 * m; }); }
    c.parts.forEach(p => { if (p.k === 'D' && p.rev && I[p.id]) I[p.id] = I[p.id].map(x => -x); if (p.k === 'MOT' && I[p.id]) I[p.id] = I[p.id].map((x, n) => x + I[p.id + '~'][n]); if (p.k === 'TR' && I[p.id]) { const k = net.by[p.id].k; I[p.id + '~'] = I[p.id].map((x, n) => k * x + I[p.id + '~'][n]); } });      /* 变压器：I[编号] 是副边往外送的电流，I[编号~] 是流进原边的电流 */
    if (names.some(k => V[k].some(x => !isFinite(x))) || miss > all * 0.02) return bad($t('这样接算不出稳定的结果。撤销上一步，或者检查有没有电源直接顶着电源。'));

    /* 看得懂的提醒 */
    const mx = a => a.reduce((s, x) => Math.max(s, Math.abs(x)), 0), rms = a => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length);
    const U = id => { const e = net.by[id]; if (!e) return [0]; const [a, b] = e.ua ? [e.ua, e.ub] : e.type === 'Q' || e.type === 'T' ? [e.c, e.e] : e.type === 'M' ? [e.d, e.s] : e.type === 'OA' ? [e.o, 'gnd'] : e.type === 'PI' ? [e.o, e.r] : [e.ua || e.a, e.ub || e.b]; const s = P[id] && P[id].k === 'D' && P[id].rev ? -1 : 1; return V[a].map((x, i) => s * (x - V[b][i])); };
    const hot = {};
    c.parts.forEach(p => {
      if (!I[p.id] || p.bad) return; const i = tr ? Math.abs(I[p.id][I[p.id].length - 1]) : mx(I[p.id]), ub = p.k === 'BULB' ? (tr ? mx : rms)(U(p.id)) : 0;
      if ((p.k === 'V' || p.k === 'PWR' || p.k === 'S') && i > (p.lim || (strong || net.els.some(e => e.type === 'Z3') ? 100 : 5))) { msg.push({ lv: 'err', t: $t`${p.name || p.id} 被短路了，电流约 ${fmt(i, 'A')}。找找有没有一根线把它的两头直接连上。`, id: p.id }); hot[p.id] = 9; }
      if (p.k === 'DM' && i > 1.05 * (p.imax || 5)) { msg.push({ lv: 'warn', t: $t`${p.name || p.id} 的电流有 ${fmt(i, 'A')}，它长期只受得住 ${fmt(p.imax || 5, 'A')}，绕组会烧坏。`, id: p.id }); hot[p.id] = i / (p.imax || 5); }
      if (p.k === 'IM' || p.k === 'PM') { const x = Math.max(...'uvw'.split('').map(k => rms(I[p.id + '~' + k] || [0]))), top = p.imax || (p.k === 'IM' ? 11 : 200); if (x > 1.05 * top) { msg.push({ lv: 'warn', t: $t`${p.name || p.id} 的电流有 ${fmt(x, 'A')}，它长期只受得住 ${fmt(top, 'A')}，绕组会烧坏。`, id: p.id }); hot[p.id] = x / top; } }
      if (p.k === 'LED' && i > 0.03) { msg.push({ lv: 'warn', t: $t`${p.name || p.id} 的电流有 ${fmt(i, 'A')}，太亮了，真的灯会烧坏。`, id: p.id }); hot[p.id] = i / 0.03; }
      if (p.k === 'BULB' && ub > 1.25 * (p.vn || 6)) { msg.push({ lv: 'warn', t: $t`${p.name || p.id} 上有 ${fmt(ub, 'V')}，它只要 ${fmt(p.vn || 6, 'V')}，太亮了，灯丝会烧断。`, id: p.id }); hot[p.id] = 2; }
      if (p.k === 'R' && !p.big) { const w = rms(U(p.id)) * rms(I[p.id]); if (w > 0.25) { msg.push({ lv: 'warn', t: $t`${p.name || p.id} 发热 ${fmt(w, 'W')}，超过小电阻的 1/4 W，摸着烫手。`, id: p.id }); hot[p.id] = w / 0.25; } }
    });
    gates.forEach(g => { if (g.e.some(e => mx(I[e.id]) > 0.04)) msg.push({ lv: 'err', t: $t`${g.p.name || g.p.id} 的输出和别处顶住了：一个要给 1，一个要给 0。两个输出不能接在一起。`, id: g.p.id }); });
    const fs = c.parts.map(beatOf).filter(x => x > 0); if (Math.max(0, ...fs) > 20 * f) msg.push({ lv: 'warn', t: $t('两个信号的频率差了 20 倍以上，快的那个在这里画不准。把它们调近一点。') });
    if (isle.length) msg.push({ lv: 'warn', t: $t`${isle.map(p => p.name || p.id).join($t('、'))} 还没有和电路连上。`, id: isle[0].id });
    if (tr && sw.some(p => mx(U(p.id)) > 1000)) msg.push({ lv: 'warn', t: $t('电感的电流没处去，开关两端冲出几千伏，真的开关会打火。给电感并一只二极管，让电流绕回去。'), id: sw[0].id });
    valves.forEach(e => { if (Math.max(...U(e.id).map(Math.abs)) > 5000) msg.push({ lv: 'warn', t: $t`${P[e.id].name || e.id} 一断开，电感的电流没处去，冲出几千伏，真的管子会当场击穿。给电流留一条路：加一只二极管。`, id: e.id }); });
    c.parts.forEach(p => { if (p.k !== 'PQ' || !I[p.id]) return; const q = loss(p, U(p.id), I[p.id]); if (q.T > 125) { msg.push({ lv: 'warn', t: $t`${p.name || p.id} 里面约 ${Math.round(q.T)} °C，超过 125 °C，再这样会烧坏。`, id: p.id }); hot[p.id] = q.T / 125; } });
    if (drift) msg.push({ lv: 'warn', t: $t('这个电路还在慢慢变，没有稳定下来，读数只是现在这一段的。') });
    if (W.auto) msg.push({ lv: 'note', t: $t`没有放“地”，先把 ${W.auto.name || W.auto.id} 的负极当作 0 V 来量。`, id: W.auto.id });
    c.parts.forEach(p => { if (p.k === 'TR' && I[p.id] && Math.abs(I[p.id + '~'].reduce((s, x) => s + x, 0) / I[p.id + '~'].length) > 1) msg.push({ lv: 'warn', t: $t`${p.name || p.id} 接在直流上。直流传不到另一边，线圈却像短路一样发烫。`, id: p.id }); });
    const mean = a => tr ? a[a.length - 1] : a.reduce((s, x) => s + x, 0) / a.length;      /* 合闸过程的“读数”是最后稳下来的值 */
    return {
      ok: true, msg, hot, nets: W, t, f, tr, net, rms, mem: Object.fromEntries(gates.map(g => [g.p.id, { n: g.s.n, ck: g.s.ck, o: g.e.map(e => e.v ? 1 : 0) }])),
      v: k => mean(V[of[k]] || [0]), bit: k => mean(V[of[k]] || [0]) > MID ? 1 : 0, p: id => { const u = U(id), a = I[id] || [0]; return mean(u.map((x, n) => x * (a[n] || 0))); }, i: id => mean(I[id] || [0]), u: id => mean(U(id)),
      wave: k => V[of[k]] || [0], waveI: id => I[id] || [0], waveB: id => B[id] || [0], waveU: U, waveN: id => id in speed ? t.map(() => speed[id] * RPM) : (V['#' + id] || [0]).map(x => x * RPM), rpm: id => id in speed ? speed[id] * RPM : mean((V['#' + id] || [0]).map(x => x * RPM)), pc, torque: id => { const q = spinners.find(s => s[0].id === id); return q ? Math.abs(q[1].T) : 0; }, stat: a => stat(a)
    };
  }
  /* 功率管的热：导通损耗从波形里量，开关损耗 = 频率 × 开关一次的能量（400 V、20 A 时 IGBT 1 mJ，MOSFET 0.2 mJ，按电压和电流的比例算）。
     结温 = 40 °C + 每瓦 2 °C。返回 { on, sw, all, T } */
  function loss(p, u, i) { const n = u.length || 1, on = Math.abs(u.reduce((s, x, k) => s + x * (i[k] || 0), 0)) / n, U = Math.max(0, ...u), I = Math.max(0, ...i), sw = p.v * (p.dev === 'IGBT' ? 1e-3 : 2e-4) * U / 400 * I / 20, all = on + sw; return { on, sw, all, T: 40 + 2 * all }; }
  /* 555 闪得怎么样：{ T 一下多少秒, on 亮的那一份, n 一共几下 }；没在闪就返回空 */
  function pulse(r, id) { if (!r.ok || !r.tr || !r.tr.loop) return null; const [a, b] = r.tr.loop, o = r.wave(id + '.o'); let n = 0, h = 0; for (let i = a + 1; i <= b; i++) { if (o[i] > MID) { h++; if (o[i - 1] <= MID) n++; } } return n ? { T: (r.t[b] - r.t[a]) / n, on: h / (b - a), n } : null; }
  /* 一段波形（整数个周期）的读数：平均、峰峰、基波幅度、失真 */
  function stat(a) {
    const n = a.length, avg = a.reduce((s, x) => s + x, 0) / n, max = Math.max(...a), min = Math.min(...a); let re = 0, im = 0, sq = 0;
    if (n < STEPS) return { avg, max, min, pp: 0, amp: 0, thd: 0 };
    a.forEach((x, i) => { const w = 2 * Math.PI * (i + 1) / STEPS; re += (x - avg) * Math.sin(w); im += (x - avg) * Math.cos(w); sq += (x - avg) ** 2; });
    re *= 2 / n; im *= 2 / n; const amp = Math.hypot(re, im), rest = Math.max(0, sq / n - amp * amp / 2);
    return { avg, max, min, pp: max - min, amp, sign: re < 0 ? -1 : 1, thd: amp > 1e-9 ? Math.sqrt(rest / (amp * amp / 2)) : 0 };
  }
  /* 数字写成人看的样子：0.0103 A → 10.3 mA */
  function fmt(x, u, d) {
    if (!isFinite(x)) return '—'; const s = x < 0 ? '−' : '', a = Math.abs(x); if (a < 1e-12) return '0 ' + u;
    const P = [[1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']]; let [m, p] = P.find(q => a >= q[0] * 0.9995) || P[6];
    if (u === 'F' && m > 1e-6 && a < 0.1) { m = 1e-6; p = 'µ'; }
    return s + String(+(a / m).toPrecision(d || 3)) + ' ' + p + u;
  }
  /* "4.7k" "4k7" "1000u" → 数 */
  function parse(s) {
    s = String(s).trim().replace(/[ΩFVAHz°%\s]/g, '').replace(',', '.').replace(/[μ]/g, 'µ'); const M = { M: 1e6, k: 1e3, K: 1e3, m: 1e-3, u: 1e-6, 'µ': 1e-6, n: 1e-9, p: 1e-12 };
    let m = /^(\d+)([kKMmuµnp])(\d+)$/.exec(s); if (m) return +(m[1] + '.' + m[3]) * M[m[2]];
    m = /^(\d*\.?\d+(?:e-?\d+)?)([kKMmuµnp]?)$/.exec(s); return m ? +m[1] * (M[m[2]] || 1) : NaN;
  }
  const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91], E6 = [10, 15, 22, 33, 47, 68];
  const series = (E, lo, hi) => { const o = []; for (let d = lo; d < hi; d++) E.forEach(x => o.push(+(x * Math.pow(10, d - 1)).toPrecision(2))); o.push(+Math.pow(10, hi).toPrecision(2)); return o; };
  root.Sim = { DIG, POWER, loss, pulse, GATE, EMPTY, turn, OUTS, cell, loops, run, nets, pin, local, GEO, stat, fmt, parse, CNet: Net, OHM: series(E24, 1, 7), FARAD: series(E6, -10, -2), FARAD24: series(E24, -10, -2), HENRY: series(E6, -5, 1) };
})(typeof window === 'undefined' ? globalThis : window);
