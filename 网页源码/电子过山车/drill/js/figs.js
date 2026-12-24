/* 习题册共用的图。每个函数画一张图，返回 { step(i), tick(dt), … }，解答走到第 i 步时由 Drill 调用 step。
   电阻一律用 kΩ 传入，函数里换成 Ω；电压、电流由 Sch / Net 算，不手填。 */
var Fig = (function () {
  const C = U.C, k = x => x * 1e3, kO = x => (x >= 1000 ? +(x / 1000).toPrecision(3) + ' MΩ' : +(+x).toPrecision(4) + ' kΩ');
  /* 按解答的步数高亮：lit(S, [['RB'], ['T'], …]) */
  const lit = (S, list) => ({ S, step: i => { if (list) S.light(list[i] || []); }, tick: S.tick });

  /* ---------- 共射电路。v: { Vcc, RB, RC, RL, be }（kΩ）
     o.mode: 'full' 完整电路  'dc' 直流通路  'ac' 交流通路；o.volt: 标出 U_B、U_C；o.hide: 不写数值的元件 ---------- */
  function ce(el, v, o) {
    o = o || {}; const m = o.mode || 'full', tx = (id, s) => (o.hide || []).includes(id) ? '' : s;
    const T = (at) => ({ id: 'T', k: 'NPN', at, l: 'T', beta: v.be }), us = at => ({ id: 'us', k: 'AC', at, l: 'u_i', v: 0, side: -1 });
    let S;
    if (m === 'ac') {
      S = Sch(el, { w: 25, h: 14, min: 11, color: false, dots: false, gnd: [[11, 12]], wires: [[[3, 6], [9, 6]], [[3, 12], [20, 12]], [[11, 8], [11, 12]], [[11, 4], [20, 4]]],
        parts: [us([3, 6, 3, 12]), { id: 'RB', k: 'R', at: [7, 6, 7, 12], l: 'R_B', v: k(v.RB) }, T([9, 6]), { id: 'RC', k: 'R', at: [15, 4, 15, 12], l: 'R_C', v: k(v.RC) }, { id: 'RL', k: 'R', at: [20, 4, 20, 12], l: 'R_L', v: k(v.RL || 1e6), u: 'u_o', side: -1 }] });
      return S;
    }
    const f = m === 'full', parts = [
      { id: 'RB', k: 'R', at: [8, 2, 8, 8], l: 'R_B', txt: tx('RB', kO(v.RB)), v: k(v.RB), side: -1 }, T([9, 8]),
      { id: 'RC', k: 'R', at: [11, 2, 11, 6], l: 'R_C', txt: tx('RC', kO(v.RC)), v: k(v.RC) },
      { id: 'V', k: 'V', at: f ? [23, 2, 23, 13] : [18, 2, 18, 13], l: 'V_{CC}', txt: tx('V', v.Vcc + ' V'), v: v.Vcc, side: f ? -1 : 1 }];
    if (f) parts.push(us([3, 8, 3, 13]), { id: 'C1', k: 'C', at: [4, 8, 7, 8], l: 'C_1', v: 1e-5 }, { id: 'C2', k: 'C', at: [13.5, 6, 16.5, 6], l: 'C_2', v: 1e-5 }, { id: 'RL', k: 'R', at: [18, 6, 18, 13], l: 'R_L', txt: tx('RL', kO(v.RL)), v: k(v.RL), side: -1 });
    S = Sch(el, { w: f ? 26 : 23, h: 15, min: f ? 11 : 12, vmax: v.Vcc, gnd: [[11, 13]],
      wires: [[[8, 2], [f ? 23 : 18, 2]], [[11, 10], [11, 13]], [[8, 8], [9, 8]]].concat(f ? [[[3, 13], [23, 13]], [[3, 8], [4, 8]], [[7, 8], [8, 8]], [[11, 6], [13.5, 6]], [[16.5, 6], [18, 6]]] : [[[11, 13], [18, 13]]]),
      notes: o.volt ? [{ id: 'ub', at: [7.6, 9.3], t: '', an: 'end', cls: 'b' }, { id: 'uc', at: f ? [12.2, 7.1] : [11.7, 6.4], t: '', an: 'start', cls: 'b' }] : [], parts });
    S.show2 = () => { const r = S.solve(); if (o.volt) { S.note('ub', 'U_B = ' + U.f(r.v(S.node('T.b')), 2) + ' V'); S.note('uc', 'U_C = ' + U.f(r.v(S.node('T.c')), 2) + ' V'); } return r; };
    S.show2(); return S;
  }

  /* ---------- 微变等效电路。v: { RB, rbe, be, RC, RL?, Re?（没被旁路的发射极电阻，kΩ） }；o.ui 输入（mV，默认 1） ---------- */
  function ac(el, v, o) {
    o = o || {}; const two = !!v.RL, R = two ? 28 : 22;
    const S = Sch(el, { w: R + (two ? 3.5 : 3), h: 14, min: 10, gnd: [[15, 11]], wires: [[[3.5, 3], [12, 3]], [[3.5, 11], [R, 11]], [[17.5, 3], [R, 3]]],
      parts: [{ id: 'ui', k: 'V', at: [3.5, 3, 3.5, 11], l: 'u_i', txt: o.txt === false ? '' : (o.ui || 1) + ' mV', v: (o.ui || 1) * 1e-3, side: -1 }, { id: 'RB', k: 'R', at: [7, 3, 7, 11], l: 'R_B', txt: kO(v.RB), v: k(v.RB) },
        { id: 'rbe', k: 'R', at: [12, 3, 12, 11], l: 'r_{be}', txt: U.f(v.rbe, 2) + ' kΩ', v: k(v.rbe), i: 'i_b' }, { id: 'G', k: 'G', at: [17.5, 3, 17.5, 11], l: 'βi_b', v: v.be, ctl: 'F', of: 'rbe' },
        { id: 'RC', k: 'R', at: [22, 3, 22, 11], l: 'R_C', txt: kO(v.RC), v: k(v.RC), u: two ? null : 'u_o' }].concat(two ? [{ id: 'RL', k: 'R', at: [28, 3, 28, 11], l: 'R_L', txt: kO(v.RL), v: k(v.RL), u: 'u_o' }] : []),
      notes: [{ at: [12, 2.2], t: 'b' }, { at: [17.5, 2.2], t: 'c' }, { at: [15, 12.7], t: 'e' }] });
    S.solve(); return S;
  }

  /* ---------- 输出特性 + 负载线。v: { Vcc, RC（kΩ）, be, IB: 图上画哪几条（µA）, IBQ, RL?, Uces }
     flags（step 返回）：dc 直流负载线、q 工作点、ac 交流负载线、swing 幅度（V，动画，超出就削平）、ends 标出两端 ---------- */
  function line(el, v, o) {
    o = o || {}; const uces = v.Uces == null ? 0.3 : v.Uces, isc = v.Vcc / v.RC, I = v.be * v.IBQ / 1000, Uq = v.Vcc - I * v.RC, Rp = v.RL ? v.RC * v.RL / (v.RC + v.RL) : v.RC, top = v.top || U.nice(isc * 1.3 / 5) * 5, wave = o.wave;
    let F = {}, t = 0;
    const cv = U.canvas(el, wave ? 400 : 270, c => {
      const x = c.ctx, L = 50, W = c.w - L - 14, f = U.frame(x, { x: L, y: 12, w: W, h: wave ? 218 : 222 }, { xr: [0, v.Vcc * 1.08], yr: [0, top], xlabel: 'u_{CE} / V', ylabel: 'i_C / mA' });
      f.clip();
      (v.IB || []).forEach(ib => { const ic = v.be * ib / 1000, P = []; for (let u = 0; u <= v.Vcc * 1.08; u += v.Vcc / 240) P.push([u, ic * (1 - Math.exp(-u / 0.11))]); U.path(x, f, P, ib === v.IBQ ? C.ink : C.mut, ib === v.IBQ ? 2.2 : 1.2); });
      if (F.dc) U.path(x, f, [[0, isc], [v.Vcc, 0]], C.blue, 2.4);
      if (F.ac) { const ue = Uq + I * Rp; U.path(x, f, [[Math.max(0, ue - top * Rp), Math.min(top, ue / Rp)], [ue, 0]], C.red, 2.4, [7, 4]); }
      f.unclip();
      (v.IB || []).forEach(ib => { const ic = v.be * ib / 1000; if (ic < top * 0.97) U.text(x, U.f(ib, 0) + ' µA', L + W - 4, f.Y(ic) - 8, ib === v.IBQ ? C.ink : C.mut, 'right', 11, ib === v.IBQ ? 700 : 400); });
      if (F.dc && F.ends !== false) { U.dot(x, f, 0, isc, C.blue, 4); U.dot(x, f, v.Vcc, 0, C.blue, 4); }
      let u = Uq, i = I;
      if (F.swing) { const want = Uq + F.swing * Math.sin(t * 2.4), hi = Uq + I * Rp; u = Math.max(uces, Math.min(hi, want)); i = I + (Uq - u) / Rp; }
      if (F.q) { U.dot(x, f, Uq, I, C.ink, 5.5); U.text(x, 'Q', f.X(Uq) + 11, f.Y(I) - 11, C.ink, 'left', 14, 800); }
      if (F.ac && F.swing) U.dot(x, f, u, i, C.red, 6);
      if (wave) {                                          /* 下面一张：u_CE 随时间变化，横轴和上图对齐，时间往下走 */
        const y0 = 268, h = 124, X = f.X, per = 2 * Math.PI / 2.4, Y = s => y0 + s / (2 * per) * h; x.save(); x.strokeStyle = C.line; x.lineWidth = 1; x.strokeRect(L, y0, W, h); x.restore();
        U.text(x, 't', L - 10, y0 + h - 6, C.mut, 'center', 12); U.text(x, 'u_{CE}', L - 12, y0 + 10, C.mut, 'center', 12);
        const P = (a, b, col, w, d) => { x.save(); x.strokeStyle = col; x.lineWidth = w; if (d) x.setLineDash(d); x.beginPath(); x.moveTo(X(a), Y(b[0])); x.lineTo(X(a), Y(b[1])); x.stroke(); x.restore(); };
        P(Uq, [0, 2 * per], C.mut, 1, [4, 4]);
        if (F.ac) { P(Uq + I * Rp, [0, 2 * per], C.red, 1.4, [4, 4]); P(uces, [0, 2 * per], C.red, 1.4, [4, 4]); U.text(x, '截止', X(Uq + I * Rp) - 4, y0 + h - 9, C.red, 'right', 11, 700); U.text(x, '饱和', X(uces) + 5, y0 + h - 9, C.red, 'left', 11, 700); }
        if (F.swing) { x.save(); x.strokeStyle = C.ink; x.lineWidth = 2.4; x.beginPath(); for (let n = 0; n <= 120; n++) { const s = n / 120 * 2 * per, q = Math.max(uces, Math.min(Uq + I * Rp, Uq + F.swing * Math.sin((t + s) * 2.4))); n ? x.lineTo(X(q), Y(s)) : x.moveTo(X(q), Y(s)); } x.stroke(); x.restore(); U.dot(x, { X, Y: s => y0 + s }, u, 0, C.red, 5); }
      }
    });
    return { step: i => { F = o.steps ? o.steps(i) : { dc: 1, q: 1 }; cv.redraw(); }, tick: dt => { if (F.swing) { t += dt; cv.redraw(); } }, Uq, I, Rp };
  }

  /* ---------- 输入特性和 Q 点切线：看 r_be 从哪来。v: { IE（mA）, be, rbb（Ω） } ---------- */
  function input(el, v) {
    const ut = 0.026, IB = v.IE / (1 + v.be) * 1000, uq = 0.7, top = IB * 2.4; let s = -1;
    const cv = U.canvas(el, 230, c => {
      const x = c.ctx, L = 56, f = U.frame(x, { x: L, y: 12, w: c.w - L - 14, h: 178 }, { xr: [0.6, 0.76], yr: [0, top], xlabel: 'u_{BE} / V', ylabel: 'i_B / µA' });
      const uB = i => uq + ut * Math.log(i / IB) + (i - IB) * 1e-6 * v.rbb, P = []; for (let i = IB * 0.012; i <= top; i *= 1.06) P.push([uB(i), i]);
      f.clip(); U.path(x, f, P, C.blue, 2.6);
      if (s >= 0) { const r = v.rbb + (1 + v.be) * 26 / v.IE, g = 1e6 / r; U.path(x, f, [[uq - 0.05, IB - 0.05 * g], [uq + 0.05, IB + 0.05 * g]], C.red, 2, [7, 4]); }
      f.unclip(); U.dot(x, f, uq, IB, C.ink, 5.5); U.text(x, 'Q', f.X(uq) - 12, f.Y(IB) - 10, C.ink, 'center', 14, 800);
      if (s >= 0) U.text(x, $t`切线斜率 = 1 / ${'r_{be}'}`, f.X(uq) + 14, f.Y(IB) + 12, C.red, 'left', 13, 700);
    });
    return { step: i => { s = i; cv.redraw(); } };
  }

  /* ---------- 放大电路的外特性：信号源 + R_i + 受控源 + R_o + 负载。v: { Us, Rs, Ri, Uoo, Ro, RL }（mV、kΩ、V） ---------- */
  function box(el, v) {
    const S = Sch(el, { w: 28, h: 14, min: 10, color: false, dots: false, std: true, gnd: [[3, 11]], wires: [[[3, 3], [4, 3]], [[8, 3], [11, 3]], [[3, 11], [11, 11]], [[16, 3], [17, 3]], [[21, 3], [25, 3]], [[16, 11], [25, 11]]],
      marks: [{ box: [9.6, 1, 12.4, 11.6], l: '放大电路' }],
      parts: [{ id: 'us', k: 'AC', at: [3, 3, 3, 11], l: 'u_s', txt: v.Us + ' mV', v: v.Us }, { id: 'Rs', k: 'R', at: [4, 3, 8, 3], l: 'R', txt: v.Rs + ' kΩ', v: v.Rs }, { id: 'Ri', k: 'R', at: [11, 3, 11, 11], l: 'R_i', v: 1, u: 'u_i' },
        { id: 'E', k: 'E', at: [16, 3, 16, 11], l: 'u_o′', v: 1, of: 'Ri' }, { id: 'Ro', k: 'R', at: [17, 3, 21, 3], l: 'R_o', v: 1 }, { id: 'RL', k: 'R', at: [25, 3, 25, 11], l: 'R_L', txt: v.RL + ' kΩ', v: 1, u: 'u_o', side: -1 }] });
    return S;
  }

  return { ce, ac, line, input, box, lit, kO };
})();
