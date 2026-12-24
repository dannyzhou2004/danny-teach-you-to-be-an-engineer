/* 第 1–9 章习题共用的图和小工具（挂在 window.Fig 上，figs.js 之后加载）。
   约定同 figs.js：返回 { step(i), tick(dt) }，i 是解答走到第几步（-1 = 还没看）。 */
(function () {
  const C = U.C, val = (v, i) => typeof v === 'function' ? v(i) : v;

  /* 上下叠几张图：Fig.stack(el, [容器 => 句柄, …]) */
  Fig.stack = (el, makers) => {
    const hs = makers.map(m => { const d = document.createElement('div'); el.appendChild(d); return m(d); });
    return { hs, step: i => hs.forEach(h => h && h.step && h.step(i)), tick: dt => hs.forEach(h => h && h.tick && h.tick(dt)) };
  };
  /* 按解答步数在几张图之间换：pick(i) 给出视图名，名字变了才重画；make(名, 容器) 返回句柄 */
  Fig.views = (el, pick, make) => {
    let key = null, h = null;
    const go = i => { const k = pick(i); if (k !== key) { key = k; el.innerHTML = ''; h = make(k, el); } if (h && h.step) h.step(i); };
    go(-1);
    return { step: go, tick: dt => { if (h && h.tick) h.tick(dt); } };
  };
  /* 带坐标轴的曲线图。o: { h, xr, yr, xlabel, ylabel, xlog, ylog, xticks, yticks, fx, fy, left, live(i), draw(ctx, F, i, t, 画布) } */
  Fig.plot = (el, o) => {
    let i = -1, t = 0;
    const cv = U.canvas(el, o.h || 240, c => {
      const x = c.ctx, L = o.left || 50, box = { x: L, y: 14, w: c.w - L - 16, h: c.h - 44 };
      const F = U.frame(x, box, { xr: val(o.xr, i), yr: val(o.yr, i), xlabel: val(o.xlabel, i), ylabel: val(o.ylabel, i), xlog: o.xlog, ylog: o.ylog, xticks: o.xticks, yticks: o.yticks, fx: o.fx, fy: o.fy, axes0: o.axes0 });
      o.draw(x, F, i, t, c);
    });
    return { step: k => { i = k; cv.redraw(); }, tick: dt => { if (o.live && o.live(i)) { t += dt; cv.redraw(); } } };
  };
  /* 不要坐标轴的自由画布：draw(ctx, 宽, 高, i, t) */
  Fig.draw = (el, h, draw, live) => {
    let i = -1, t = 0;
    const cv = U.canvas(el, h, c => draw(c.ctx, c.w, c.h, i, t));
    return { step: k => { i = k; cv.redraw(); }, tick: dt => { if (live && live(i)) { t += dt; cv.redraw(); } } };
  };
  /* 画布上带底色的小标签，压在曲线上也看得清；align: left | center | right */
  Fig.tag = (x, s, px, py, color, align, size) => {
    s = $t(s); const z = size || 12.5;
    x.save(); x.font = '700 ' + z + 'px ' + U.FONT;
    const w = x.measureText(String(s).replace(/_\{([^}]*)\}/g, '$1').replace(/\^\{([^}]*)\}/g, '$1').replace(/_/g, '')).width + 8;
    const left = align === 'right' ? px - w + 4 : align === 'center' ? px - w / 2 : px - 4;
    x.globalAlpha = 0.86; x.fillStyle = C.bg; x.fillRect(left, py - z * 0.72, w, z * 1.44); x.restore();
    U.text(x, s, px, py, color || C.ink, align || 'left', z, 700);
  };
  /* 10 的整数次幂写成 10ⁿ，给对数坐标轴用 */
  Fig.pow10 = v => { const e = Math.round(Math.log10(v)), S = '⁰¹²³⁴⁵⁶⁷⁸⁹'; return '10' + (e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map(c => S[+c]).join(''); };
  /* 一段点列：从 a 到 b 取 n 份 */
  Fig.pts = (a, b, f, n) => { const out = []; n = n || 160; for (let k = 0; k <= n; k++) { const u = a + (b - a) * k / n; out.push([u, f(u)]); } return out; };
})();
