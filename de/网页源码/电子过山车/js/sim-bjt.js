/* NPN 三极管载流子仿真（纯计算）。x：发射区 [−L, xJE]，基区 [xJE, xJC]，集电区 [xJC, L]。
   UBE：发射结正向电压；UCE：集电极对发射极电压。UBC = UBE − UCE（>0 表示集电结正偏，即饱和）。
   电子：发射区、集电区的多子；空穴：基区的多子（被限制在基区，简化：忽略空穴注入发射区）。 */
(function (root) {
  const L = 9, Z = 1.8, B0 = 3.0, VBI = 0.75, KT0 = 0.49, EG = 4.8, M = 0.03;
  const GAMMA = 3.0;
  function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function Bf(V) { V = Math.min(0.72, V); const b = V >= 0 ? B0 * (VBI - V) / VBI : B0 * (1 + 0.9 * Math.log(1 + (-V) / VBI)); return Math.max(0.12, b); }
  function u01(x, a, w) { const t = (x - a) / w; if (t <= 0) return 0; if (t >= 1) return 1; return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); }
  function du01(x, a, w) { const t = (x - a) / w; if (t <= 0 || t >= 1) return 0; return (t < 0.5 ? 4 * t : 4 * (1 - t)) / w; }

  function SimB() {
    this.rnd = Math.random; this.UBE = 0; this.UCE = 0; this.Tc = 27;
    this.xJE = -2.0; this.xJC = -0.8; this.hasC = true; this.frozen = false; this.recOn = true; this.bend = 1;
    this.NE = 40; this.REC = 0.15;
    this.e = []; this.h = []; this.events = []; this.t = 0; this.nextId = 1;
    this.stats = { IE: 0, IB: 0, IC: 0, rec: 0, back: 0 }; this.rate = { IE: 0, IB: 0, IC: 0, rec: 0, back: 0 };
  }
  const P = SimB.prototype;
  P.kT = function () { return KT0 * (this.Tc + 273.15) / 300.15; };
  P.WB = function () { return this.xJC - this.xJE; };
  P.NB = function () { return Math.max(5, Math.round(4.2 * this.WB())); };
  P.NC = function () { return Math.max(8, Math.round(3.0 * (L - this.xJC))); };
  P.xMax = function () { return this.hasC ? L : this.xJC; };
  P.UBC = function () { return this.UBE - this.UCE; };
  P.hE = function () { return Bf(this.UBE) * this.bend; };
  P.hC = function () { return this.hasC ? Math.min(6.5, Bf(this.UBC())) * this.bend : 0; };
  P.WE = function () { return Math.min(0.9, Math.max(0.3, 0.7 * Math.sqrt(Math.max(0.05, (VBI - Math.min(0.72, this.UBE)) / VBI)))); };
  P.WC = function () { return Math.min(1.3, Math.max(0.6, 0.75 * Math.sqrt(Math.max(0.05, (VBI - Math.min(0.72, this.UBC())) / VBI)))); };
  P.Ec = function (x) { return this.hE() * u01(x, this.xJE - 0.15, this.WE()) - this.hC() * u01(x, this.xJC, this.WC()); };
  P.dEc = function (x) { return this.hE() * du01(x, this.xJE - 0.15, this.WE()) - this.hC() * du01(x, this.xJC, this.WC()); };
  P.Ev = function (x) { return this.Ec(x) - EG; };
  P.region = function (x) { return x < this.xJE ? 'E' : x < this.xJC ? 'B' : 'C'; };

  P.add = function (type, x, z, tag) {
    const v = Math.sqrt(this.kT() / M);
    const c = { id: this.nextId++, type, x, z, vx: gauss(this.rnd) * v, vz: gauss(this.rnd) * v * 0.6, age: 0, tag: tag || '' };
    (type === 'e' ? this.e : this.h).push(c); return c;
  };
  P.reset = function () {
    this.e = []; this.h = []; this.events = []; for (const k in this.stats) { this.stats[k] = 0; this.rate[k] = 0; }
    const r = this.rnd, rz = () => (r() * 2 - 1) * Z * 0.95;
    for (let i = 0; i < this.NE; i++) this.add('e', -L + 0.3 + r() * (this.xJE - 0.4 + L - 0.3), rz(), 'dop');
    for (let i = 0; i < this.NB(); i++) this.add('h', this.xJE + 0.15 + r() * (this.WB() - 0.3), rz(), 'dop');
    if (this.hasC) for (let i = 0; i < this.NC(); i++) this.add('e', this.xJC + 0.4 + r() * (L - this.xJC - 0.7), rz(), 'dopC');
  };
  P.emit = function (ev) { ev.t = this.t; this.events.push(ev); };
  P.count = function (reg, type) { return (type === 'e' ? this.e : this.h).filter(c => !c.dying && this.region(c.x) === reg).length; };

  P.move = function (dt) {
    const kT = this.kT(), v = Math.sqrt(kT / M), xm = this.xMax();
    const nC = this.hasC ? this.count('C', 'e') : 0;
    for (let i = this.e.length - 1; i >= 0; i--) {
      const c = this.e[i];
      if (c.dying) { c.dieT = (c.dieT || 0) + dt; if (c.dieT > 0.5) this.e.splice(i, 1); continue; }
      c.age += dt; if (c.script) c.script(c, dt, this);
      if (!c.hold) {
        c.vx += -this.dEc(c.x) / M * dt; c.x += c.vx * dt; c.z += c.vz * dt;
        if (!c.noScatter && this.rnd() < GAMMA * dt) { c.vx = gauss(this.rnd) * v; c.vz = gauss(this.rnd) * v * 0.6; }
      }
      if (c.z > Z) { c.z = 2 * Z - c.z; c.vz = -Math.abs(c.vz); } else if (c.z < -Z) { c.z = -2 * Z - c.z; c.vz = Math.abs(c.vz); }
      if (c.x < -L) { c.x = -2 * L - c.x; c.vx = Math.abs(c.vx); }
      if (c.x > xm) {
        if (this.hasC && nC > this.NC() + 2 && !c.keep) { this.e.splice(i, 1); this.stats.IC++; this.emit({ type: 'outC', z: c.z, hero: c.hero }); continue; }
        c.x = 2 * xm - c.x; c.vx = -Math.abs(c.vx);
      }
      // 跨发射结计数（看清楚"注入"）
      const reg = this.region(c.x);
      if (c.reg && c.reg !== reg) { if (c.reg === 'E' && reg === 'B') this.emit({ type: 'inj', id: c.id, z: c.z }); if (c.reg === 'B' && reg === 'C') this.emit({ type: 'fall', id: c.id, z: c.z }); if (c.reg === 'C' && reg === 'B') { this.stats.back++; this.emit({ type: 'climb', id: c.id, z: c.z }); } }
      c.reg = reg;
    }
    for (let i = this.h.length - 1; i >= 0; i--) {
      const c = this.h[i];
      if (c.dying) { c.dieT = (c.dieT || 0) + dt; if (c.dieT > 0.5) this.h.splice(i, 1); continue; }
      c.age += dt;
      if (!c.hold) {
        c.x += c.vx * dt * 0.6; c.z += c.vz * dt * 0.6;
        if (this.rnd() < GAMMA * dt) { c.vx = gauss(this.rnd) * v; c.vz = gauss(this.rnd) * v * 0.6; }
      }
      if (c.z > Z) { c.z = 2 * Z - c.z; c.vz = -Math.abs(c.vz); } else if (c.z < -Z) { c.z = -2 * Z - c.z; c.vz = Math.abs(c.vz); }
      const a = this.xJE + 0.12, b = this.xJC - 0.12;
      if (c.x < a) { c.x = 2 * a - c.x; c.vx = Math.abs(c.vx); } else if (c.x > b) { c.x = 2 * b - c.x; c.vx = -Math.abs(c.vx); }
      if (c.x < a || c.x > b) c.x = (a + b) / 2;
    }
  };
  P.recombine = function (dt) {
    for (const c of this.e) {
      if (c.dying || c.noRec || c.hold || c.x < this.xJE - 0.15 + this.WE() || c.x > this.xJC) continue;
      if (this.rnd() > this.REC * dt) continue;
      let best = null, bd = 0.8;
      for (const h of this.h) { if (h.dying || h.hold) continue; const d = Math.hypot(h.x - c.x, h.z - c.z); if (d < bd) { bd = d; best = h; } }
      if (!best) continue;
      c.dying = best.dying = true; c.partner = best; best.partner = c; this.stats.rec++;
      this.emit({ type: 'rec', e: c, h: best, x: best.x, z: best.z, hero: c.hero });
    }
  };
  P.replenish = function () {
    if (this.count('E', 'e') < this.NE) { const c = this.add('e', -L + 0.1, (this.rnd() * 2 - 1) * Z * 0.9, 'inj'); c.vx = Math.abs(c.vx); c.reg = 'E'; this.stats.IE++; this.emit({ type: 'inE', z: c.z }); }
    if (this.count('B', 'h') < this.NB()) { const x = this.xJE + 0.2 + this.rnd() * Math.max(0.1, this.WB() - 0.4); const c = this.add('h', x, Z * 0.95, 'inj'); c.vz = -Math.abs(c.vz); this.stats.IB++; this.emit({ type: 'inB', x, z: Z }); }
    if (this.hasC && this.count('C', 'e') < this.NC() - 2) { const c = this.add('e', L - 0.1, (this.rnd() * 2 - 1) * Z * 0.9, 'inj'); c.vx = -Math.abs(c.vx); c.reg = 'C'; this.stats.IC--; this.emit({ type: 'inC', z: c.z }); }
  };
  /* 结的位置被改动（基区变薄/变厚）后，让各区人数立刻对上，不产生端口事件 */
  P.fit = function () {
    const r = this.rnd, a = this.xJE + 0.12, b = this.xJC - 0.12;
    for (const h of this.h) if (!h.dying && (h.x < a || h.x > b)) h.dying = true;
    const hs = this.h.filter(h => !h.dying); for (let k = hs.length; k > this.NB() + 1; k--) hs[k - 1].dying = true;
    for (let k = hs.length; k < this.NB(); k++) this.add('h', a + r() * Math.max(0.05, b - a), (r() * 2 - 1) * Z * 0.9, 'dop');
    if (this.hasC) for (let k = this.count('C', 'e'); k < this.NC(); k++) { const c = this.add('e', this.xJC + 0.4 + r() * Math.max(0.1, L - this.xJC - 0.7), (r() * 2 - 1) * Z * 0.9, 'dopC'); c.reg = 'C'; }
  };
  P.step = function (dt) {
    if (this.frozen) return;
    const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n;
    for (let k = 0; k < n; k++) { this.t += h; this.move(h); if (this.recOn) this.recombine(h); this.replenish(); }
    const a = Math.min(1, dt / 4);
    for (const k in this.rate) this.rate[k] += a * ((this._last ? (this.stats[k] - this._last[k]) / dt : 0) - this.rate[k]);
    this._last = Object.assign({}, this.stats);
  };
  /* ---------- 真实读数：Ebers–Moll 模型（这只"演示管"β 由基区宽度决定） ---------- */
  P.alpha = function () { const w = this.WB(); return Math.exp(-0.05 * Math.pow(w, 1.41)) * (this.hasC ? 1 : 0); };
  P.beta = function () { const a = this.alpha(); return a / (1 - a); };
  P.real = function () {
    const T = this.Tc + 273.15, UT = 8.617e-5 * T, IS = 1.2e-14 * Math.pow(T / 300.15, 3) * Math.exp(1.12 / 8.617e-5 * (1 / 300.15 - 1 / T));
    const aF = this.alpha(), aR = 0.5, lim = I => I / (1 + Math.abs(I) / 0.05),   // 引线和体电阻限流：大电流时不再按指数涨（约 50 mA 起）
      IF = lim(IS * (Math.exp(Math.min(0.9, this.UBE) / UT) - 1)), IR = this.hasC ? lim(2 * IS * (Math.exp(Math.min(0.9, this.UBC()) / UT) - 1)) : 0;
    const IB = (1 - aF) * IF + (1 - aR) * IR;                 // 基区复合：不受厄利效应影响
    const IC = aF * IF * (1 + Math.max(0, this.UCE) / 60) - IR; // 厄利效应：U_CE 越大，有效基区越薄，I_C 略增
    return { IE: IB + IC, IB, IC };
  };
  SimB.C = { L, Z, EG, M, B0, VBI };
  if (typeof module !== 'undefined' && module.exports) module.exports = SimB; else root.SimB = SimB;
})(this);
