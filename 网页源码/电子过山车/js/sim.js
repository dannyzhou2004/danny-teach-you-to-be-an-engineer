/* 载流子仿真（纯计算）。坐标：x 位置（−L..L），z 晶体宽度方向。能量单位任意，kT≈0.49。
   mode: 'slab'  —— 一整块晶体，dope = 'i' | 'n' | 'p'，Vs = 电池电压（正值表示 + 接左端）
         'joined'—— 左 P 右 N 的 PN 结，V = 外加电压（正值表示 P 接 +），bend 为内建电场建立程度 */
(function (root) {
  const L = 9, Z = 1.8;
  const B0 = 3.0, VBI = 0.75, KT0 = 0.49, EG = 4.8, W0 = 2.5, M = 0.03;
  const GAMMA = 3.0, REC = 1.6, NE = 30, NH = 30, FS = 1.0;
  const G_J = 0.42, G_I = 0.35, G_D = 0.12;

  function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  function Sim() {
    this.rnd = Math.random; this.mode = 'slab'; this.dope = 'i'; this.V = 0; this.Vs = 0; this.Tc = 27; this.bend = 1;
    this.genOn = true; this.recOn = true; this.replenish = true; this.frozen = false;
    this.e = []; this.h = []; this.events = []; this.t = 0; this.nextId = 1;
    this.stats = { eDiff: 0, eDrift: 0, hDiff: 0, hDrift: 0, loopE: 0, loopH: 0 };
    this.rate = {}; for (const k in this.stats) this.rate[k] = 0;
  }
  const P = Sim.prototype;
  P.kT = function () { return KT0 * (this.Tc + 273.15) / 300.15; };
  P.B = function () {
    if (this.mode !== 'joined') return 0;
    const V = Math.min(0.72, this.V);
    const b = V >= 0 ? B0 * (VBI - V) / VBI : B0 * (1 + 0.9 * Math.log(1 + (-V) / VBI));
    return Math.max(0.12, b) * this.bend;
  };
  P.W = function () {
    if (this.mode !== 'joined') return 0.001;
    const V = Math.min(0.72, this.V);
    return W0 * Math.sqrt(Math.max(0.05, (VBI - V) / VBI)) * Math.max(0.05, this.bend);
  };
  P.s = function (x) { const W = this.W(), u = (x + W / 2) / W; if (u <= 0) return 1; if (u >= 1) return 0; return u < 0.5 ? 1 - 2 * u * u : 2 * (1 - u) * (1 - u); };
  P.ds = function (x) { const W = this.W(), u = (x + W / 2) / W; if (u <= 0 || u >= 1) return 0; return u < 0.5 ? -4 * u / W : -4 * (1 - u) / W; };
  /* 电子能量（导带底）。slab 模式下电池造成线性倾斜：+ 端（左）电位高、电子能量低 */
  P.Ec = function (x) { return this.mode === 'joined' ? this.B() * this.s(x) : FS * this.Vs * (x + L) / (2 * L); };
  P.dEc = function (x) { return this.mode === 'joined' ? this.B() * this.ds(x) : FS * this.Vs / (2 * L); };
  P.Ev = function (x) { return this.Ec(x) - EG; };

  P.add = function (type, x, z, tag) {
    const v = Math.sqrt(this.kT() / M);
    const c = { id: this.nextId++, type, x, z, vx: gauss(this.rnd) * v, vz: gauss(this.rnd) * v * 0.6, side: 0, age: 0, tag: tag || '' };
    (type === 'e' ? this.e : this.h).push(c); return c;
  };
  P.reset = function () {
    this.e = []; this.h = []; this.events = []; for (const k in this.stats) { this.stats[k] = 0; this.rate[k] = 0; }
    const r = this.rnd, rz = () => (r() * 2 - 1) * Z * 0.95;
    if (this.mode === 'slab') {
      if (this.dope === 'n') for (let i = 0; i < NE; i++) this.add('e', -L + 0.3 + r() * (2 * L - 0.6), rz(), 'dop');
      else if (this.dope === 'p') for (let i = 0; i < NH; i++) this.add('h', -L + 0.3 + r() * (2 * L - 0.6), rz(), 'dop');
      return;
    }
    for (let i = 0; i < NE; i++) this.add('e', 0.3 + r() * (L - 0.6), rz(), 'dop');
    for (let i = 0; i < NH; i++) this.add('h', -L + 0.3 + r() * (L - 0.6), rz(), 'dop');
    this.updateSides();
  };
  P.updateSides = function () { const ed = this.W() / 2 + 0.3; [...this.e, ...this.h].forEach(c => c.side = c.x > ed ? 1 : c.x < -ed ? -1 : 0); };
  P.emit = function (ev) { ev.t = this.t; this.events.push(ev); };
  P.majorityCount = function (kind) {
    if (this.mode === 'slab') return kind === 'e' ? this.e.filter(c => !c.dying).length : this.h.filter(c => !c.dying).length;
    return kind === 'e' ? this.e.filter(c => c.x > 0 && !c.dying).length : this.h.filter(c => c.x < 0 && !c.dying).length;
  };

  P.move = function (arr, kind, dt) {
    const kT = this.kT(), v = Math.sqrt(kT / M), sg = kind === 'e' ? -1 : 1;
    const nMaj = this.majorityCount(kind), target = kind === 'e' ? NE : NH;
    const slab = this.mode === 'slab';
    for (let i = arr.length - 1; i >= 0; i--) {
      const c = arr[i];
      if (c.dying) { c.dieT = (c.dieT || 0) + dt; if (c.dieT > 0.5) arr.splice(i, 1); continue; }
      c.age += dt;
      if (c.script) c.script(c, dt, this);
      if (!c.hold) {
        c.vx += sg * this.dEc(c.x) / M * dt; c.x += c.vx * dt; c.z += c.vz * dt;
        if (!c.noScatter && this.rnd() < GAMMA * dt) { c.vx = gauss(this.rnd) * v; c.vz = gauss(this.rnd) * v * 0.6; }
      }
      if (c.z > Z) { c.z = 2 * Z - c.z; c.vz = -Math.abs(c.vz); } else if (c.z < -Z) { c.z = -2 * Z - c.z; c.vz = Math.abs(c.vz); }
      if (c.x < -L || c.x > L) {
        const atLeft = c.x < -L;
        if (slab) {
          // 电池 + 接左端：电子从左端（+）流出、空穴从右端（−）流出；外电路把它们送回另一端
          const out = (kind === 'e' && atLeft && this.Vs > 0.01) || (kind === 'e' && !atLeft && this.Vs < -0.01) || (kind === 'h' && !atLeft && this.Vs > 0.01) || (kind === 'h' && atLeft && this.Vs < -0.01);
          if (out && !c.keep) {
            this.stats[kind === 'e' ? 'loopE' : 'loopH']++;
            this.emit({ type: 'loop', kind, from: atLeft ? -1 : 1, z: c.z });
            c.x = atLeft ? L - 0.05 : -L + 0.05; c.vx = atLeft ? -Math.abs(c.vx) : Math.abs(c.vx); c.side = 0; c.reborn = 0;
            continue;
          }
        } else if (!c.keep) {
          // PN 结：少子到达对面电极被吸收（电极是复合中心）；多子过多时由电极吸收
          const minorityExit = (kind === 'e' && atLeft) || (kind === 'h' && !atLeft);
          const excess = (kind === 'e' && !atLeft && nMaj > target + 3) || (kind === 'h' && atLeft && nMaj > target + 3);
          if (minorityExit || excess) { arr.splice(i, 1); this.emit({ type: 'sink', kind, x: atLeft ? -L : L, z: c.z }); continue; }
        }
        if (atLeft) { c.x = -2 * L - c.x; c.vx = Math.abs(c.vx); } else { c.x = 2 * L - c.x; c.vx = -Math.abs(c.vx); }
      }
      if (this.mode === 'joined') {
        const ed = this.W() / 2 + 0.3, ns = c.x > ed ? 1 : c.x < -ed ? -1 : c.side;
        if (ns !== c.side && c.side !== 0 && ns !== 0) {
          const what = kind === 'e' ? (ns < 0 ? 'eDiff' : 'eDrift') : (ns > 0 ? 'hDiff' : 'hDrift');
          this.stats[what]++; this.emit({ type: 'cross', what, kind, x: c.x, z: c.z, id: c.id });
        }
        c.side = ns;
      }
    }
  };
  P.recombine = function (dt) {
    const W = this.W(), slab = this.mode === 'slab';
    const run = (minor, majors, isE) => {
      for (const c of minor) {
        if (c.dying || c.noRec || c.hold) continue;
        if (!slab && !(isE ? c.x < -W / 2 - 0.2 : c.x > W / 2 + 0.2)) continue;
        const intr = slab && this.dope === 'i';
        if (intr && c.age < 2.5) continue;
        if (this.rnd() > (intr ? 0.35 : REC) * dt) continue;
        let best = null, bd = intr ? 1.6 : 1.3;
        for (const m of majors) { if (m.dying || m.noRec || m.hold || (intr && m.age < 2.5)) continue; const d = Math.hypot(m.x - c.x, m.z - c.z); if (d < bd) { bd = d; best = m; } }
        if (!best) continue;
        const el = isE ? c : best, ho = isE ? best : c;
        el.dying = ho.dying = true; el.partner = ho; ho.partner = el;
        this.emit({ type: 'rec', e: el, h: ho, x: ho.x, z: ho.z });
      }
    };
    if (slab) { if (this.dope === 'p') run(this.e, this.h, true); else run(this.h, this.e, false); }
    else { run(this.e, this.h, true); run(this.h, this.e, false); }
  };
  P.generate = function (dt) {
    if (!this.genOn) return;
    const fT = Math.pow(2, (this.Tc - 27) / 10);
    const g = (this.mode === 'joined' ? G_J : this.dope === 'i' ? G_I : G_D) * fT;
    if (this.rnd() < g * dt) {
      const x = (this.rnd() * 2 - 1) * (L - 0.2), z = (this.rnd() * 2 - 1) * Z * 0.95;
      const e = this.add('e', x, z, 'gen'), h = this.add('h', x, z, 'gen');
      e.born = h.born = true;
      this.emit({ type: 'gen', e, h, x, z });
    }
  };
  P.replenishCarriers = function () {
    if (!this.replenish || this.mode !== 'joined') return;
    if (this.majorityCount('e') < NE) { const c = this.add('e', L - 0.1, (this.rnd() * 2 - 1) * Z * 0.9, 'inj'); c.vx = -Math.abs(c.vx); this.emit({ type: 'inject', kind: 'e', x: L, z: c.z }); }
    if (this.majorityCount('h') < NH) { const c = this.add('h', -L + 0.1, (this.rnd() * 2 - 1) * Z * 0.9, 'inj'); c.vx = Math.abs(c.vx); this.emit({ type: 'inject', kind: 'h', x: -L, z: c.z }); }
  };
  P.step = function (dt) {
    if (this.frozen) return;
    const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n;
    for (let k = 0; k < n; k++) {
      this.t += h;
      this.move(this.e, 'e', h); this.move(this.h, 'h', h);
      if (this.recOn) this.recombine(h);
      this.generate(h); this.replenishCarriers();
    }
    const a = Math.min(1, dt / 3);
    for (const k in this.rate) this.rate[k] += a * ((this._last ? (this.stats[k] - this._last[k]) / dt : 0) - this.rate[k]);
    this._last = Object.assign({}, this.stats);
  };

  /* ---------- 真实器件读数（电流表用） ---------- */
  const q = 1.602e-19, kB = 8.617e-5;
  P.ni = function () { const T = this.Tc + 273.15; return 1.0e10 * Math.pow(T / 300.15, 1.5) * Math.exp(-1.12 / (2 * kB) * (1 / T - 1 / 300.15)); };
  /* slab：1 cm 长、1 mm² 截面的样品，掺杂 1e16 cm⁻³ */
  P.realI = function () {
    if (this.mode === 'slab') {
      const ni = this.ni(), Nd = 1e16;
      let n, p; if (this.dope === 'n') { n = Nd; p = ni * ni / Nd; } else if (this.dope === 'p') { p = Nd; n = ni * ni / Nd; } else { n = p = ni; }
      const sigma = q * (n * 1400 + p * 450);
      return this.Vs * sigma * 0.01;
    }
    if (this.bend < 0.999) return 0;
    const T = this.Tc + 273.15, UT = kB * T, IS = 1e-14 * Math.pow(T / 300.15, 3) * Math.exp(1.12 / kB * (1 / 300.15 - 1 / T));
    return IS * (Math.exp(this.V / UT) - 1);
  };
  Sim.C = { L, Z, B0, VBI, KT0, EG, M, NE, NH };
  if (typeof module !== 'undefined' && module.exports) module.exports = Sim; else root.Sim = Sim;
})(this);
