/* 课程公共框架 · 电路求解器（改进节点法）。图上的数全部由它算出来，不手填。

   元件：{ id, k, a, b, v }，a、b 是节点名，'0' 是参考点。
     电压、电流的正方向一律"从 a 指向 b"（关联参考方向）：u = V(a) − V(b)，i 从 a 流进、从 b 流出，p = u·i > 0 表示吸收功率。
     R 电阻  C 电容（ic 初始电压）  L 电感（ic 初始电流）  Z 阻抗（v = {re, im}，只用于 ac）
     V 电压源（a 为 +；ac 时可加 ph 相位，单位度；tran 时 v 可以是 t => 数值）  I 电流源（电流从 a 经电源流向 b）
     S 开关（on）  D 二极管（vf 默认 0.7；a 为阳极）  A 电流表（短路）  VM 电压表（开路）
     E 压控电压源 v·u(c,d)   G 压控电流源 v·u(c,d)   H 流控电压源 v·i(of)   F 流控电流源 v·i(of)
     O 理想运放 { p, n, o }   T 理想变压器 { a, b, c, d, v: 匝比 n = N1/N2 }   M 耦合电感 { a, b, c, d, L1, L2, M }
     NM / PM 当开关用的 MOS 管 { g, d, s, vt, r }
     NPN / PNP 三极管 { b, c, e, beta 默认 100, ube 默认 0.7, uces 默认 0.3, rbe 只用于 ac }：直流自动判断截止、放大、饱和（r.on[id] = 0、1、2）
       r.u(id) = U_CE，r.i(id) = 集电极电流（c → e，PNP 为负），r.i(id, 'b') = 基极电流（流进为正）
     ZD 稳压管 { a 阳极, b 阴极, vz, vf 默认 0.7 }：r.on[id] = 1 正向导通，2 反向击穿
   用法：
     const r = Net.dc(parts);          r.v('n1')  r.u('R1')  r.i('R1')  r.p('R1')
     const r = Net.ac(parts, ω);       同样的函数，返回 { re, im, m, ph }；r.p 返回 { re: P, im: Q }（电源给有效值时）
     const s = Net.tran(parts);        s.step(h) 走 h 秒；s.t、s.v()、s.i()；s.get('S1').on = true 之后调 s.kick()
     Net.thevenin(parts, 'a', 'b'[, ω]) → { U0, I0, R }                                                    */
var Net = (function () {
  const GMIN = 1e-12, RON = 1e-4, ROFF = 1e10;
  /* 复数线性方程组，列主元消去；Ar/Ai 是行数组 */
  function solve(Ar, Ai, br, bi) {
    const n = br.length;
    for (let c = 0; c < n; c++) {
      let p = c, best = -1;
      for (let r = c; r < n; r++) { const m = Math.hypot(Ar[r][c], Ai[r][c]); if (m > best) { best = m; p = r; } }
      if (best < 1e-18) return false;
      if (p !== c) { [Ar[p], Ar[c]] = [Ar[c], Ar[p]]; [Ai[p], Ai[c]] = [Ai[c], Ai[p]]; [br[p], br[c]] = [br[c], br[p]]; [bi[p], bi[c]] = [bi[c], bi[p]]; }
      const pr = Ar[c][c], pi = Ai[c][c], d = pr * pr + pi * pi;
      for (let r = c + 1; r < n; r++) {
        const xr = Ar[r][c], xi = Ai[r][c]; if (!xr && !xi) continue;
        const fr = (xr * pr + xi * pi) / d, fi = (xi * pr - xr * pi) / d;
        for (let k = c; k < n; k++) { const ur = Ar[c][k], ui = Ai[c][k]; if (!ur && !ui) continue; Ar[r][k] -= fr * ur - fi * ui; Ai[r][k] -= fr * ui + fi * ur; }
        br[r] -= fr * br[c] - fi * bi[c]; bi[r] -= fr * bi[c] + fi * br[c];
      }
    }
    for (let c = n - 1; c >= 0; c--) {
      let sr = br[c], si = bi[c];
      for (let k = c + 1; k < n; k++) { sr -= Ar[c][k] * br[k] - Ai[c][k] * bi[k]; si -= Ar[c][k] * bi[k] + Ai[c][k] * br[k]; }
      const pr = Ar[c][c], pi = Ai[c][c], d = pr * pr + pi * pi;
      br[c] = (sr * pr + si * pi) / d; bi[c] = (si * pr - sr * pi) / d;
    }
    return true;
  }
  const PINS = ['a', 'b', 'c', 'd', 'p', 'n', 'o', 'g', 's'];
  const BJT = p => p.k === 'NPN' || p.k === 'PNP', sg = p => p.k === 'PNP' ? -1 : 1, UBE = p => p.ube == null ? 0.7 : p.ube, UCES = p => p.uces == null ? 0.3 : p.uces, HFE = p => p.beta || 100, RBB = 1, RCS = 0.1, VF = p => p.vf == null ? 0.7 : p.vf;
  const val = (p, t) => typeof p.v === 'function' ? p.v(t) : p.v;

  /* mode: 'dc' | 'ac' | 'tr'；返回 { ok, x, idx, cur } */
  function run(parts, mode, w, tr) {
    const idx = {}; let n = 0; const by = {};
    const node = k => { k = String(k); if (k === '0') return -1; if (!(k in idx)) idx[k] = n++; return idx[k]; };
    parts.forEach(p => { by[p.id] = p; if (BJT(p)) node(p.e); PINS.forEach(q => { if (typeof p[q] === 'string' || typeof p[q] === 'number') node(p[q]); }); });
    const nn = n, br = {};
    const need = p => 'VEHOT'.includes(p.k) && p.k.length === 1 || p.k === 'A' || (p.k === 'L' && mode === 'dc');
    parts.forEach(p => { if (need(p)) br[p.id] = n++; else if (p.k === 'M') { br[p.id] = n++; br[p.id + '#2'] = n++; } });
    const on = {}; parts.forEach(p => { if (p.k === 'D') on[p.id] = p._on || false; if (p.k === 'NM' || p.k === 'PM') on[p.id] = p._on || false; if (BJT(p)) on[p.id] = p._on == null ? 1 : p._on; if (p.k === 'ZD') on[p.id] = p._on || 0; });
    let sol, tries = 0;
    for (;;) {
      const Ar = Array.from({ length: n }, () => new Float64Array(n)), Ai = Array.from({ length: n }, () => new Float64Array(n)), B = new Float64Array(n), Bi = new Float64Array(n);
      const add = (r, c, re, im) => { if (r < 0 || c < 0) return; Ar[r][c] += re; if (im) Ai[r][c] += im; };
      const G = (a, b, re, im) => { add(a, a, re, im); add(b, b, re, im); add(a, b, -re, -(im || 0)); add(b, a, -re, -(im || 0)); };
      const J = (a, b, re, im) => { if (a >= 0) { B[a] -= re; Bi[a] -= im || 0; } if (b >= 0) { B[b] += re; Bi[b] += im || 0; } };      /* 电流 a→b */
      const branch = (a, b, k) => { add(a, k, 1); add(b, k, -1); add(k, a, 1); add(k, b, -1); };
      for (let i = 0; i < nn; i++) add(i, i, GMIN);
      const terms = id => {                      /* 某个元件的电流写成未知量的线性组合 */
        const q = by[id]; if (br[id] != null) return { t: [[br[id], 1]], c: 0 };
        const a = node(q.a), b = node(q.b), g = 1 / (q.k === 'S' ? (q.on ? RON : ROFF) : q.v); return { t: [[a, g], [b, -g]], c: 0 };
      };
      parts.forEach(p => {
        const a = p.a != null ? node(p.a) : -1, b = p.b != null ? node(p.b) : -1, k = br[p.id];
        switch (p.k) {
          case 'R': G(a, b, 1 / Math.max(1e-9, p.v)); break;
          case 'Z': { const d = p.v.re * p.v.re + p.v.im * p.v.im; G(a, b, p.v.re / d, -p.v.im / d); break; }
          case 'S': G(a, b, 1 / (p.on ? RON : ROFF)); break;
          case 'VM': break;
          case 'C': if (mode === 'ac') G(a, b, 0, w * p.v); else if (mode === 'tr') { const g = (tr.be ? 1 : 2) * p.v / tr.h, s = tr.st[p.id]; G(a, b, g); J(a, b, tr.be ? -g * s.u : -(g * s.u + s.i)); } break;
          case 'L': if (mode === 'ac') { G(a, b, 0, -1 / (w * p.v)); } else if (mode === 'dc') { branch(a, b, k); } else { const s = tr.st[p.id], g = tr.h / ((tr.be ? 1 : 2) * p.v); G(a, b, g); J(a, b, tr.be ? s.i : s.i + g * s.u); } break;
          case 'V': { branch(a, b, k); const v = val(p, tr ? tr.t : 0), ph = mode === 'ac' ? (p.ph || 0) * Math.PI / 180 : 0; if (mode === 'ac' && p.dc) break; B[k] = v * Math.cos(ph); Bi[k] = v * Math.sin(ph); break; }
          case 'A': branch(a, b, k); break;
          case 'I': { const v = val(p, tr ? tr.t : 0), ph = mode === 'ac' ? (p.ph || 0) * Math.PI / 180 : 0; J(a, b, v * Math.cos(ph), v * Math.sin(ph)); break; }
          case 'E': branch(a, b, k); add(k, node(p.c), -p.v); add(k, node(p.d), p.v); break;
          case 'G': { const c = node(p.c), d = node(p.d); add(a, c, p.v); add(a, d, -p.v); add(b, c, -p.v); add(b, d, p.v); break; }
          case 'H': branch(a, b, k); terms(p.of).t.forEach(([c, g]) => add(k, c, -p.v * g)); break;
          case 'F': terms(p.of).t.forEach(([c, g]) => { add(a, c, p.v * g); add(b, c, -p.v * g); }); break;
          case 'O': add(node(p.o), k, 1); add(k, node(p.p), 1); add(k, node(p.n), -1); break;
          case 'T': { const c = node(p.c), d = node(p.d); add(a, k, 1); add(b, k, -1); add(c, k, -p.v); add(d, k, p.v); add(k, a, 1); add(k, b, -1); add(k, c, -p.v); add(k, d, p.v); break; }
          case 'M': {
            const c = node(p.c), d = node(p.d), k2 = br[p.id + '#2'];
            branch(a, b, k); branch(c, d, k2);
            if (mode === 'ac') { add(k, k, 0, -w * p.L1); add(k, k2, 0, -w * p.M); add(k2, k, 0, -w * p.M); add(k2, k2, 0, -w * p.L2); }
            else if (mode === 'tr') { const s = tr.st[p.id], f = (tr.be ? 1 : 2) / tr.h; add(k, k, -f * p.L1); add(k, k2, -f * p.M); add(k2, k, -f * p.M); add(k2, k2, -f * p.L2); B[k] = -f * (p.L1 * s.i + p.M * s.i2) - (tr.be ? 0 : s.u); B[k2] = -f * (p.M * s.i + p.L2 * s.i2) - (tr.be ? 0 : s.u2); }
            break;
          }
          case 'D': if (on[p.id]) { const g = 1 / (p.r || 0.01); G(a, b, g); J(a, b, -g * (p.vf == null ? 0.7 : p.vf)); } else G(a, b, 1e-9); break;
          case 'NM': case 'PM': G(node(p.d), node(p.s), on[p.id] ? 1 / (p.r || 100) : 1e-11); break;
          case 'ZD': if (on[p.id]) { const g = 1 / (p.r || 0.01); G(a, b, g); J(a, b, on[p.id] === 1 ? -g * VF(p) : g * p.vz); } else G(a, b, 1e-9); break;
          case 'NPN': case 'PNP': {
            const c = node(p.c), e = node(p.e), q = sg(p), small = mode === 'ac', m = small ? 1 : on[p.id]; if (!m) { G(c, e, 1e-11); G(b, e, 1e-11); break; }
            const g = small ? 1 / p.rbe : 1 / RBB, u0 = small ? 0 : q * UBE(p); G(b, e, g); J(b, e, -g * u0);
            if (m === 1) { const f = HFE(p) * g; add(c, b, f); add(c, e, -f); add(e, b, -f); add(e, e, f); J(c, e, -f * u0); if (small && p.rce) G(c, e, 1 / p.rce); }
            else { G(c, e, 1 / RCS); J(c, e, -q * UCES(p) / RCS); }
            break;
          }
        }
      });
      if (!solve(Ar, Ai, B, Bi)) return { ok: false };
      sol = { r: B, i: Bi };
      let flip = null, worst = 1e-9, to; const set = (id, s, w) => { if (w > worst) { worst = w; flip = id; to = s; } };
      const V = q => { const i = node(q); return i < 0 ? 0 : B[i]; };
      parts.forEach(p => {
        if (p.k === 'D') { const u = V(p.a) - V(p.b), vf = p.vf == null ? 0.7 : p.vf, bad = on[p.id] ? vf - u : u - vf; set(p.id, !on[p.id], bad); }
        if (p.k === 'NM' || p.k === 'PM') { const vt = p.vt || 1.5, lo = Math.min(V(p.d), V(p.s)), hi = Math.max(V(p.d), V(p.s)), want = p.k === 'NM' ? V(p.g) - lo > vt : hi - V(p.g) > vt; if (want !== on[p.id] && worst < 1e6) set(p.id, want, 1e6); }
        if (p.k === 'ZD') { const u = V(p.a) - V(p.b), s = on[p.id]; if (!s) { set(p.id, 1, u - VF(p)); set(p.id, 2, -u - p.vz); } else set(p.id, 0, s === 1 ? VF(p) - u : u + p.vz); }
        if (BJT(p) && mode !== 'ac') {
          const q = sg(p), be = q * (V(p.b) - V(p.e)) - UBE(p), ce = q * (V(p.c) - V(p.e)), s = on[p.id], ib = be / RBB;
          if (!s) set(p.id, 1, be); else if (ib < -1e-12) set(p.id, 0, 1e4 - ib); else if (s === 1) set(p.id, 2, (UCES(p) - ce) * 1e3); else set(p.id, 1, ((ce - UCES(p)) / RCS - HFE(p) * ib) * 1e3);
        }
      });
      if (!flip || ++tries > 80) break;
      on[flip] = to;
    }
    parts.forEach(p => { if (p.id in on) p._on = on[p.id]; });
    return { ok: true, sol, idx, br, by, on, w, mode, tr };
  }

  const cx = (re, im) => { const m = Math.hypot(re, im); return { re, im, m, ph: m < 1e-15 ? 0 : Math.atan2(im, re) * 180 / Math.PI }; };
  const mul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re), div = (a, b) => { const d = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
  const plus = (a, b) => cx(a.re + b.re, a.im + b.im), minus = (a, b) => cx(a.re - b.re, a.im - b.im);

  function wrap(R) {
    const Z = cx(0, 0), S = R.sol;
    const vc = k => { k = String(k); const i = k === '0' ? -1 : R.idx[k]; return i == null || i < 0 ? Z : cx(S.r[i], S.i[i]); };
    const bc = k => cx(S.r[R.br[k]], S.i[R.br[k]]);
    const uc = id => { const p = R.by[id]; return p.k === 'O' ? vc(p.o) : p.k === 'NM' || p.k === 'PM' ? minus(vc(p.d), vc(p.s)) : BJT(p) ? minus(vc(p.c), vc(p.e)) : minus(vc(p.a), vc(p.b)); };
    const ic = (id, second) => {
      const p = R.by[id], u = uc(id);
      if (p.k === 'M') return bc(second ? id + '#2' : id);
      if (p.k === 'T') return second ? cx(-p.v * bc(id).re, -p.v * bc(id).im) : bc(id);
      if (R.br[id] != null) return bc(id);
      switch (p.k) {
        case 'R': return cx(u.re / p.v, u.im / p.v);
        case 'Z': return div(u, cx(p.v.re, p.v.im));
        case 'S': { const g = 1 / (p.on ? RON : ROFF); return cx(u.re * g, u.im * g); }
        case 'C': return R.mode === 'ac' ? mul(u, cx(0, R.w * p.v)) : R.mode === 'tr' ? cx(R.tr.st[id].i, 0) : Z;
        case 'L': return R.mode === 'ac' ? div(u, cx(0, R.w * p.v)) : cx(R.tr.st[id].i, 0);
        case 'I': { const v = val(p, R.tr ? R.tr.t : 0), ph = R.mode === 'ac' ? (p.ph || 0) * Math.PI / 180 : 0; return cx(v * Math.cos(ph), v * Math.sin(ph)); }
        case 'G': { const q = minus(vc(p.c), vc(p.d)); return cx(p.v * q.re, p.v * q.im); }
        case 'F': { const q = ic(p.of); return cx(p.v * q.re, p.v * q.im); }
        case 'D': return R.on[id] ? cx((u.re - (p.vf == null ? 0.7 : p.vf)) / (p.r || 0.01), 0) : Z;
        case 'NM': case 'PM': return R.on[id] ? cx(u.re / (p.r || 100), 0) : Z;
        case 'ZD': return R.on[id] ? cx((R.on[id] === 1 ? u.re - VF(p) : u.re + p.vz) / (p.r || 0.01), 0) : Z;
        case 'NPN': case 'PNP': {
          const be = minus(vc(p.b), vc(p.e)), q = sg(p);
          if (R.mode === 'ac') { const ib = cx(be.re / p.rbe, be.im / p.rbe), g = p.rce ? 1 / p.rce : 0; return second === 'b' ? ib : cx(HFE(p) * ib.re + g * u.re, HFE(p) * ib.im + g * u.im); }
          const m = R.on[id]; if (!m) return Z; const ib = (be.re - q * UBE(p)) / RBB;
          return second === 'b' ? cx(ib, 0) : cx(m === 1 ? HFE(p) * ib : (u.re - q * UCES(p)) / RCS, 0);
        }
      }
      return Z;
    };
    const real = R.mode !== 'ac', o = c => real ? c.re : c;
    return {
      ok: true, on: R.on, nodes: Object.keys(R.idx),
      v: k => o(vc(k)), u: id => o(uc(id)), i: (id, second) => o(ic(id, second)),
      p: id => { const u = uc(id), i = ic(id); return real ? u.re * i.re : mul(u, cx(i.re, -i.im)); }
    };
  }
  const NONE = { ok: false, on: {}, nodes: [], v: () => NaN, u: () => NaN, i: () => NaN, p: () => NaN };
  const dc = parts => { const R = run(parts, 'dc'); return R.ok ? wrap(R) : NONE; };
  const ac = (parts, w) => { const R = run(parts, 'ac', w); return R.ok ? wrap(R) : NONE; };

  /* 暂态：梯形法；开关动作或换参数后的第一小步用后向欧拉，避免数值振荡 */
  function tran(parts, t0) {
    const st = {}, by = {}, T = { t: t0 || 0, h: 1e-6, be: true, st };
    parts.forEach(p => { by[p.id] = p; st[p.id] = { u: p.k === 'C' ? p.ic || 0 : 0, i: p.k === 'L' || p.k === 'M' ? p.ic || 0 : 0, u2: 0, i2: p.ic2 || 0 }; });
    let R = null; const S = {
      get t() { return T.t; }, parts, get: id => by[id], st,
      step(h) {
        T.h = h; T.t += h; const r = run(parts, 'tr', 0, T); if (!r.ok) return S;
        const X = r.sol.r, V = k => { const i = String(k) === '0' ? -1 : r.idx[String(k)]; return i < 0 ? 0 : X[i]; };
        parts.forEach(p => {
          const s = st[p.id];
          if (p.k === 'C') { const u = V(p.a) - V(p.b), g = (T.be ? 1 : 2) * p.v / h; s.i = T.be ? g * (u - s.u) : g * (u - s.u) - s.i; s.u = u; }
          else if (p.k === 'L') { const u = V(p.a) - V(p.b), g = h / ((T.be ? 1 : 2) * p.v); s.i = T.be ? s.i + g * u : s.i + g * (u + s.u); s.u = u; }
          else if (p.k === 'M') { s.i = X[r.br[p.id]]; s.i2 = X[r.br[p.id + '#2']]; s.u = V(p.a) - V(p.b); s.u2 = V(p.c) - V(p.d); }
        });
        T.be = false; R = wrap(r); return S;
      },
      kick() { T.be = true; return S; },
      v: k => R ? R.v(k) : 0, u: id => R ? R.u(id) : st[id].u, i: (id, b) => R ? R.i(id, b) : st[id].i, p: id => R ? R.p(id) : 0, get on() { return R ? R.on : {}; }
    };
    return S;
  }

  /* 一端口的戴维南 / 诺顿等效：开路电压、短路电流、等效内阻（ω 给了就是相量和阻抗） */
  function thevenin(parts, a, b, w) {
    const f = ps => w ? ac(ps, w) : dc(ps), open = f(parts), sh = f(parts.concat([{ id: '__sc', k: 'A', a, b }]));
    const kill = parts.map(p => p.k === 'V' ? { ...p, v: 0 } : p.k === 'I' ? { ...p, v: 0 } : p), test = f(kill.concat([{ id: '__t', k: 'I', a: b, b: a, v: 1 }]));
    if (w) return { U0: minus(open.v(a), open.v(b)), I0: sh.i('__sc'), R: minus(test.v(a), test.v(b)) };
    return { U0: open.v(a) - open.v(b), I0: sh.i('__sc'), R: test.v(a) - test.v(b) };
  }
  const par = (...r) => 1 / r.reduce((s, x) => s + 1 / x, 0);
  return { dc, ac, tran, thevenin, par, cx, mul, div, add: plus, sub: minus, polar: (m, deg) => cx(m * Math.cos(deg * Math.PI / 180), m * Math.sin(deg * Math.PI / 180)) };
})();
