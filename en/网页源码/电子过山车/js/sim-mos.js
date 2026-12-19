/* 增强型 N 沟道 MOS 管仿真：在三极管仿真（SimB）的基础上改写。
   为了让场景代码复用，沿用 SimB 的字段名：xJE = 源区右边界，xJC = 漏区左边界，
   UBE = 栅源电压 U_GS，UCE = 漏源电压 U_DS；区域 'E' = 源区，'B' = P 型衬底（沟道所在），'C' = 漏区。
   栅极隔着氧化层：没有基极电流，也不往衬底里补空穴（I_G = 0）。 */
(function (root) {
  const SimB = root.SimB || (typeof require !== 'undefined' ? require('./sim-bjt.js') : null);
  const C = SimB.C, L = C.L, Z = C.Z, B0 = C.B0, KV = 4;   // KV：每伏特对应的能量格数（和 PN 结一章同一标尺）
  function u01(x, a, w) { const t = (x - a) / w; if (t <= 0) return 0; if (t >= 1) return 1; return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); }
  function SimM() { SimB.call(this); this.xJE = -4; this.xJC = 4; this.recOn = false; this.VT = 1.0; this.mos = true; this.NE = 25; }
  SimM.prototype = Object.create(SimB.prototype); SimM.prototype.constructor = SimM;
  const P = SimM.prototype;
  P.Vth = function () { return this.VT - 0.002 * (this.Tc - 27); };
  /* 源端进沟道的坎：栅压越高越矮（过了阈值就几乎没了） */
  P.hE = function () { return 0.15 + (B0 - 0.15) / (1 + Math.exp((this.UBE - this.Vth()) / 0.2)); };
  P.Vov = function () { return Math.max(0, this.UBE - this.Vth()); };
  /* 沟道里的电位：缓变沟道近似。U_DS 超过 U_GS − U_th 之后，多出来的电压全落在漏端（预夹断 → 瀑布） */
  P.Vch = function (u) { const ov = this.Vov(), vd = Math.max(0, Math.min(this.UCE, ov)); if (ov <= 0) return 0; return ov - Math.sqrt(Math.max(0, ov * ov - u * (2 * ov * vd - vd * vd))); };
  P.Ec = function (x) {
    const hB = this.hE(), Lc = this.xJC - this.xJE;
    const base = x < this.xJE ? hB * u01(x, this.xJE - 0.5, 0.5) : hB - KV * this.Vch(Math.min(1, (x - this.xJE) / Lc));
    const Ed = -KV * Math.max(-0.2, Math.min(1.6, this.UCE));
    return base + (Ed - base) * u01(x, this.xJC - 0.05, 0.7);
  };
  P.dEc = function (x) { return (this.Ec(x + 0.01) - this.Ec(x - 0.01)) / 0.02; };
  P.hC = function () { return this.hE() + KV * Math.min(1.6, this.UCE); };
  P.WE = function () { return 0.5; }; P.WC = function () { return 0.7; };
  P.UBC = function () { return this.UBE - this.Vth() - this.UCE; };   // >0：还没预夹断（可变电阻区）
  /* 栅极的电场：把沟道里的电子拉到靠栅极的一侧（z → +Z），把空穴推开 */
  const move0 = SimB.prototype.move;
  P.move = function (dt) {
    const g = 7 * Math.max(0, Math.min(2.5, this.UBE)) / C.M * dt;
    for (const c of this.e) if (!c.hold && !c.dying && c.x > this.xJE && c.x < this.xJC) c.vz += g;
    for (const h of this.h) if (!h.hold && !h.dying) h.vz -= g * 0.6;
    move0.call(this, dt);
  };
  /* 不补空穴：栅极绝缘，没有基极电流 */
  P.replenish = function () {
    /* 源极和漏极一样：人多了就从接触端流出去（零偏时两边对称，没有净流动） */
    if (this.count('E', 'e') > this.NE + 2) { let k = -1, bx = 1e9; this.e.forEach((c, i) => { if (!c.dying && !c.hero && c.x < bx) { bx = c.x; k = i; } }); if (k >= 0 && bx < -L + 1.0) { this.e.splice(k, 1); this.stats.IE--; this.emit({ type: 'outE' }); } }
    if (this.count('E', 'e') < this.NE) { const c = this.add('e', -L + 0.1, (this.rnd() * 2 - 1) * Z * 0.9, 'inj'); c.vx = Math.abs(c.vx); c.reg = 'E'; this.stats.IE++; this.emit({ type: 'inE', z: c.z }); }
    if (this.count('C', 'e') < this.NC() - 2) { const c = this.add('e', L - 0.1, (this.rnd() * 2 - 1) * Z * 0.9, 'inj'); c.vx = -Math.abs(c.vx); c.reg = 'C'; this.stats.IC--; this.emit({ type: 'inC', z: c.z }); }
  };
  P.NC = function () { return Math.round(5 * (L - this.xJC)); };   // 源区、漏区同样的弹珠密度
  P.NB = function () { return Math.max(5, Math.round(2.2 * this.WB())); };
  /* 真实读数：EKV 模型（一个公式平滑地覆盖夹断区、可变电阻区、恒流区） */
  P.real = function () {
    const T = this.Tc + 273.15, UT = 8.617e-5 * T, n = 1.5, Kp = 3e-3 * Math.pow(T / 300.15, -1.5), lam = 0.02;
    const F = v => { const a = Math.log1p(Math.exp(Math.min(60, v / (2 * n * UT)))); return a * a; };
    const vg = this.UBE - this.Vth(), vds = this.UCE;
    let I = 2 * n * Kp * UT * UT * (F(vg) - F(vg - n * vds)) * (1 + lam * Math.abs(vds));
    I = I / (1 + Math.abs(I) / 0.08);
    return { IE: I, IB: 0, IC: I };
  };
  P.beta = function () { return Infinity; };
  SimM.C = C;
  if (typeof module !== 'undefined' && module.exports) module.exports = SimM; else root.SimM = SimM;
})(this);
