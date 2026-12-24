/* 第 4 章起各章、习题和实验台共用的小工具：数值写法、电路图元件、曲线和随解答变化的图。 */
window.DL = (function () {
  /* 显示用的数：最多三位小数，去掉多余的 0，负号用 − */
  const n = (x, d) => { let s = d == null ? String(+(+x).toFixed(3)) : (+x).toFixed(d); if (/^-0(\.0*)?$/.test(s)) s = s.slice(1); return s.replace('-', '−'); };
  /* 带前缀的单位写法：eng(4700, 'Ω') → 4.7 kΩ */
  const eng = (v, u) => { if (!v) return '0 ' + u; const a = Math.abs(v); for (const [m, p] of [[1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n']]) if (a >= m * 0.9999) return n(v / m) + ' ' + p + u; return n(v / 1e-12) + ' p' + u; };
  const par = (...r) => 1 / r.reduce((s, x) => s + 1 / x, 0);
  const part = (k, u) => (id, at, l, v, more) => Object.assign({ id, k, at, l, txt: eng(v, u), v }, more || {});
  const R = part('R', 'Ω'), V = part('V', 'V'), I = part('I', 'A'), C = part('C', 'F'), L = part('L', 'H');
  /* 复数：直角写法和极坐标写法 */
  const rect = (z, d) => n(z.re, d) + (z.im < 0 ? ' − j' : ' + j') + n(Math.abs(z.im), d);
  const pol = (z, d) => n(z.m, d) + ' ∠ ' + n(z.ph, 1) + '°';

  /* 重画一张电路图（el 里原有内容清掉） */
  const sch = (el, spec, solve) => { el.innerHTML = ''; const S = Sch(el, spec); if (solve !== false) S.solve(); return S; };
  /* 习题里跟着解答走的电路图：make(i) 画出解答第 i 步的样子（i = −1 是题干） */
  const fig = make => { let S = make(-1); return { step: i => { S = make(i); }, tick: dt => { if (S && S.tick) S.tick(dt); } }; };
  /* 习题里跟着解答走的画布图 */
  const cfig = (el, h, draw) => { let s = -1; const cv = U.canvas(el, h, o => draw(o, s)); return { step: i => { s = i; cv.redraw(); } }; };

  const sample = (f, r, m, log) => { const a = []; m = m || 240; for (let k = 0; k <= m; k++) { const x = log ? r[0] * Math.pow(r[1] / r[0], k / m) : r[0] + (r[1] - r[0]) * k / m; a.push([x, f(x)]); } return a; };
  /* 一张带坐标的曲线图：c 是曲线 [{ f | pts, col, w, dash, l }]；返回坐标框 F，可以继续在上面画点和线 */
  const plot = (o, p) => {
    const box = p.box || { x: 46, y: 20, w: o.w - 60, h: o.h - 50 };
    const F = U.frame(o.ctx, box, { xr: p.xr, yr: p.yr, xlabel: p.xl, ylabel: p.yl, xlog: p.xlog, xticks: p.xticks, fx: p.fx, fy: p.fy });
    F.clip();
    (p.c || []).forEach(c => U.path(o.ctx, F, c.pts || sample(c.f, p.xr, c.m, p.xlog), c.col || U.C.red, c.w || 2.4, c.dash));
    F.unclip();
    let ly = box.y + 9 + (p.left && p.yl ? 16 : 0); (p.c || []).forEach(c => { if (c.l) { U.text(o.ctx, c.l, p.left ? box.x + 8 : box.x + box.w - 4, ly, c.col || U.C.red, p.left ? 'left' : 'right', 12, 700); ly += 16; } });
    return F;
  };
  /* 按内容取景的相量图。list 的写法同 U.phasor（re、im、from、l、c、dash、w），另外可以给：
       side: 1 / −1  名字写在箭头中段的左侧 / 右侧（顺着箭头看）；不给就写在箭头末端外面
       px: 整支箭头在画面上横移几个像素（两支共线的箭头要错开时用）
     o.r：原点居中、按半径取景（会转的图用，转起来大小不变）；o.span = [x0, x1, y0, y1] 固定取景；
     两个都不给就按当前这些箭头取景。o.ring 是参考圆的半径，o.ringL 是它的说明文字。返回 { X, Y, k }。 */
  const phasor = (ctx, b, list, o) => {
    o = o || {};
    let s = o.r ? [-o.r, o.r, -o.r, o.r] : o.span;
    if (!s) { s = [0, 0, 0, 0]; list.forEach(p => { const f = p.from || [0, 0];[f, [f[0] + p.re, f[1] + p.im]].forEach(([x, y]) => { s = [Math.min(s[0], x), Math.max(s[1], x), Math.min(s[2], y), Math.max(s[3], y)]; }); }); }
    const pad = o.pad == null ? 34 : o.pad, k = Math.min((b.w - 2 * pad) / (s[1] - s[0] || 1), (b.h - 2 * pad) / (s[3] - s[2] || 1));
    const cx = b.x + b.w / 2 - k * (s[0] + s[1]) / 2, cy = b.y + b.h / 2 + k * (s[2] + s[3]) / 2, X = v => cx + v * k, Y = v => cy - v * k;
    ctx.save(); ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.clip(); ctx.lineWidth = 1; ctx.strokeStyle = U.C.grid;
    [].concat(o.ring || []).forEach(r => { if (o.ringL) { ctx.setLineDash([5, 4]); ctx.strokeStyle = U.C.mut; } ctx.beginPath(); ctx.arc(cx, cy, r * k, 0, 7); ctx.stroke(); ctx.setLineDash([]); });
    ctx.strokeStyle = U.C.line; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(b.x, cy); ctx.lineTo(b.x + b.w, cy); ctx.moveTo(cx, b.y); ctx.lineTo(cx, b.y + b.h); ctx.stroke(); ctx.restore();
    const at = p => { const f = p.from || [0, 0], d = p.px || 0; return [X(f[0]) + d, Y(f[1]), X(f[0] + p.re) + d, Y(f[1] + p.im)]; };
    list.forEach(p => { const [x1, y1, x2, y2] = at(p); U.arrow(ctx, x1, y1, x2, y2, U.C[p.c] || p.c || U.C.ink, p.w, p.dash); });
    const inX = v => Math.max(b.x + 4, Math.min(b.x + b.w - 4, v)), inY = v => Math.max(b.y + 9, Math.min(b.y + b.h - 9, v));
    list.forEach(p => {
      if (!p.l) return;
      const [x1, y1, x2, y2] = at(p), L = Math.hypot(x2 - x1, y2 - y1); if (L < 6) return;
      const ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = p.side ? uy * p.side : ux, ny = p.side ? -ux * p.side : uy;
      const bx = p.side ? (x1 + x2) / 2 : x2, by = p.side ? (y1 + y2) / 2 : y2;
      U.text(ctx, p.l, inX(bx + nx * 9), inY(by + ny * 12), U.C[p.c] || p.c || U.C.ink, nx > 0.35 ? 'left' : nx < -0.35 ? 'right' : 'center', 13, 700);
    });
    if (o.ringL) U.text(ctx, o.ringL, inX(cx - o.ring * k * 0.72), inY(cy + o.ring * k * 0.72 + 10), U.C.mut, 'right', 12, 700);
    return { X, Y, k };
  };
  /* 同一处文字的两种说法：硬核看推导，软核看大白话（由页面的 data-mode 决定显示哪个） */
  const two = (hard, soft) => `<span class="hard">${hard}</span><span class="soft">${soft}</span>`;
  return { n, eng, par, R, V, I, C, L, rect, pol, sch, fig, cfig, sample, plot, phasor, two };
})();
