/* 八章共用的工具：Cx 复数运算（页面和命令行都能用），Fig 平面图，TL 写课助手和 3D 帐篷。 */
const Cx = (() => {
  const c = (re, im = 0) => ({ re, im });
  const add = (a, b) => c(a.re + b.re, a.im + b.im), sub = (a, b) => c(a.re - b.re, a.im - b.im);
  const mul = (a, b) => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
  const div = (a, b) => { const d = b.re * b.re + b.im * b.im; return c((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
  const scale = (a, k) => c(a.re * k, a.im * k), conj = a => c(a.re, -a.im);
  const abs = a => Math.hypot(a.re, a.im), arg = a => Math.atan2(a.im, a.re);
  const polar = (r, angle) => c(r * Math.cos(angle), r * Math.sin(angle));
  const exp = a => polar(Math.exp(a.re), a.im);
  const pow = (a, n) => { let r = c(1); for (let i = 0; i < Math.abs(n); i++) r = mul(r, a); return n < 0 ? div(c(1), r) : r; };
  /* 系数按降幂写，和 Ctl.tf 一样 */
  const poly = (k, s) => k.reduce((sum, a) => add(mul(sum, s), c(a)), c(0));
  const ratio = (num, den) => s => div(poly(num, s), poly(den, s));
  const line = (a, b, n = 200) => Array.from({ length: n + 1 }, (_, i) => c(a.re + (b.re - a.re) * i / n, a.im + (b.im - a.im) * i / n));
  /* 逆时针为正；from、to 用度 */
  const circle = (center, r, n = 360, from = 0, to = 360) => Array.from({ length: n + 1 }, (_, i) => add(center, polar(r, (from + (to - from) * i / n) * Math.PI / 180)));
  const join = (...paths) => paths.flatMap((p, i) => i ? p.slice(1) : p);
  /* 从左下角起逆时针走一圈 */
  const rect = (a, b, n = 120) => join(line(a, c(b.re, a.im), n), line(c(b.re, a.im), b, n), line(b, c(a.re, b.im), n), line(c(a.re, b.im), a, n));
  /* 绕 center 净转几圈，逆时针为正。相邻两点的夹角要小于半圈，所以靠近 center 的地方点要密 */
  function turns(points, center = c(0)) {
    let sum = 0;
    for (let i = 1; i < points.length; i++) sum += arg(div(sub(points[i], center), sub(points[i - 1], center)));
    return sum / (2 * Math.PI);
  }
  /* 沿折线积分。每小段用两点高斯公式，避开端点，也比梯形准 */
  function integral(f, points) {
    let sum = c(0); const g = 0.5 / Math.sqrt(3);
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], d = sub(points[i], a);
      sum = add(sum, mul(scale(add(f(add(a, scale(d, 0.5 - g))), f(add(a, scale(d, 0.5 + g)))), 0.5), d));
    }
    return sum;
  }
  const f = (z, digits = 2) => { const r = +z.re.toFixed(digits), i = +z.im.toFixed(digits); return (r < 0 ? '−' : '') + Math.abs(r).toFixed(digits) + (i < 0 ? ' − j' : ' + j') + Math.abs(i).toFixed(digits); };
  return { c, add, sub, mul, div, scale, conj, abs, arg, polar, exp, pow, poly, ratio, line, circle, join, rect, turns, integral, f };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Cx;

const Fig = typeof U === 'undefined' ? null : (() => {
  const xy = p => Array.isArray(p) ? p : [p.re, p.im];
  /* 复平面图，横竖等比例。read() 返回
     { xr, yr, xlabel, ylabel,
       zones: [{ x: [a, b] 竖带 | y: [a, b] 横带 | r: [内, 外] 以原点为心的环, color }],
       curves: [{ pts: [{re,im}|[x,y]…], color, dash, width, arrow: 沿途画几个箭头, dots: 只画点 }],
       arrows: [{ from, to, color, label }],
       marks: [{ re, im, kind: 'x' 极点 | 'o' 零点 | '.' 点, color, label, key: 能拖的点要写 }] }
     onDrag(key, {re, im})：拖动或用方向键移动某个 key；多个能拖的点按空格换下一个 */
  function plane(el, read, onDrag, height) {
    let F, active, spec;
    const view = U.canvas(el, height || Ctl.complexHeight, ({ ctx, w, h }) => {
      spec = read();
      const { xr, yr, xlabel = 'σ / s⁻¹', ylabel = 'ω / rad/s', zones = [], curves = [], arrows = [], marks = [] } = spec;
      F = Ctl.equalFrame(ctx, { x: 44, y: 24, w: w - 60, h: h - 64 }, { xr, yr, xlabel, ylabel: '', axes0: true });
      U.text(ctx, $t(ylabel), F.box.x, 11, U.C.mut, 'left', 12);
      F.clip();
      const { x, y, w: iw, h: ih } = F.box, clampX = v => Math.max(x, Math.min(x + iw, F.X(v))), clampY = v => Math.max(y, Math.min(y + ih, F.Y(v)));
      zones.forEach(z => {
        ctx.save(); ctx.globalAlpha = z.alpha || 0.13; ctx.fillStyle = U.C[z.color || 'blue'];
        if (z.r) {
          const px = F.X(1) - F.X(0), outer = Number.isFinite(z.r[1]) ? z.r[1] * px : 4 * (iw + ih);
          ctx.beginPath(); ctx.arc(F.X(0), F.Y(0), outer, 0, 2 * Math.PI); if (z.r[0] > 0) ctx.arc(F.X(0), F.Y(0), z.r[0] * px, 0, 2 * Math.PI, true); ctx.fill('evenodd');
        } else if (z.y) { const a = clampY(z.y[1]), b = clampY(z.y[0]); ctx.fillRect(x, a, iw, b - a); }
        else { const a = clampX(z.x[0]), b = clampX(z.x[1]); ctx.fillRect(a, y, b - a, ih); }
        ctx.restore();
      });
      curves.forEach(({ pts, color = 'blue', dash, width = 2, arrow = 0, dots }) => {
        const q = pts.map(xy), col = U.C[color] || color; if (q.length < 1) return;
        if (dots) { q.forEach(p => U.dot(ctx, F, p[0], p[1], col, width + 1)); return; }
        if (q.length < 2) return;
        U.path(ctx, F, q, col, width, dash);
        if (!arrow) return;
        const len = [0]; for (let i = 1; i < q.length; i++) len.push(len[i - 1] + Math.hypot(F.X(q[i][0]) - F.X(q[i - 1][0]), F.Y(q[i][1]) - F.Y(q[i - 1][1])));
        for (let k = 0; k < arrow; k++) {
          const at = len.at(-1) * (k + 0.5) / arrow; let i = Math.max(1, len.findIndex(v => v >= at)), j = i - 1; while (j > 0 && len[i] - len[j] < 6) j--;
          const bx = F.X(q[i][0]), by = F.Y(q[i][1]), t = Math.atan2(by - F.Y(q[j][1]), bx - F.X(q[j][0]));
          ctx.beginPath(); ctx.moveTo(bx + 5 * Math.cos(t), by + 5 * Math.sin(t)); ctx.lineTo(bx - 7 * Math.cos(t - 0.5), by - 7 * Math.sin(t - 0.5)); ctx.lineTo(bx - 7 * Math.cos(t + 0.5), by - 7 * Math.sin(t + 0.5)); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
        }
      });
      arrows.forEach(({ from = [0, 0], to, color = 'blue', width = 2.2, dash }) => { const a = xy(from), b = xy(to); if (Math.hypot(F.X(b[0]) - F.X(a[0]), F.Y(b[1]) - F.Y(a[1])) > 1) U.arrow(ctx, F.X(a[0]), F.Y(a[1]), F.X(b[0]), F.Y(b[1]), U.C[color] || color, width, dash); });
      marks.forEach(m => {
        const X = F.X(m.re), Y = F.Y(m.im), col = U.C[m.color || (m.kind === 'x' ? 'red' : 'blue')];
        ctx.save(); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = 2.4;
        if (m.key != null && onDrag) { ctx.globalAlpha = m.key === active ? 0.28 : 0.14; ctx.beginPath(); ctx.arc(X, Y, 13, 0, 2 * Math.PI); ctx.fill(); ctx.globalAlpha = 1; }
        ctx.beginPath();
        if (m.kind === 'x') { ctx.moveTo(X - 6, Y - 6); ctx.lineTo(X + 6, Y + 6); ctx.moveTo(X + 6, Y - 6); ctx.lineTo(X - 6, Y + 6); ctx.stroke(); }
        else if (m.kind === 'o') { ctx.arc(X, Y, 6, 0, 2 * Math.PI); ctx.stroke(); }
        else { ctx.arc(X, Y, 4.5, 0, 2 * Math.PI); ctx.fill(); }
        ctx.restore();
      });
      F.unclip();
      /* 文字最后画；靠右边的写到左侧，免得被裁 */
      /* 标签互相让位：先放原来的位置，压到别的标签就换到另一侧、另一面或者再远一行 */
      const placed = [], free = b => b[0] >= 2 && b[1] <= w - 2 && !placed.some(q => b[0] < q[1] && q[0] < b[1] && Math.abs(b[2] - q[2]) < 12);
      const tag = (p, label, color, dy = -12) => { const X = F.X(p[0]), Y = F.Y(p[1]); if (X < x - 2 || X > x + iw + 2 || Y < y - 2 || Y > y + ih + 2) return; ctx.font = '600 12px ' + U.FONT; const tw = ctx.measureText(String($t(label)).replace(/[_{}^]/g, '')).width, right = X + 12 + tw > w;      /* 右边放不下才翻到左边 */
        const far = dy < 0 ? dy - 14 : dy + 14, tries = [[dy, right], [-dy, right], [far, right], [-far, right], [dy, !right], [-dy, !right], [far, !right], [-far, !right]].map(([d, r]) => { const at = X + (r ? -10 : 10); return { at, r, b: [r ? at - tw : at, r ? at : at + tw, Math.max(y + 8, Math.min(y + ih - 8, Y + d))] }; });
        const pick = tries.find(t => free(t.b)) || tries[0]; placed.push(pick.b); U.text(ctx, $t(label), pick.at, pick.b[2], U.C[color] || color, pick.r ? 'right' : 'left', 12, 600); };
      arrows.forEach(a => a.label && tag(xy(a.to), a.label, a.color || 'blue', a.dy)); marks.forEach(m => m.label && tag([m.re, m.im], m.label, m.color || (m.kind === 'x' ? 'red' : 'blue'), m.dy));
    });
    const cv = view.cv; cv.setAttribute('aria-label', $t('复平面图'));
    if (!onDrag) return view;
    const keys = () => (spec ? spec.marks || [] : []).filter(m => m.key != null);
    cv.tabIndex = 0; cv.setAttribute('role', 'group'); cv.style.touchAction = 'none'; cv.style.cursor = 'grab';
    const send = (key, re, im) => { onDrag(key, { re: Math.max(spec.xr[0], Math.min(spec.xr[1], re)), im: Math.max(spec.yr[0], Math.min(spec.yr[1], im)) }); view.redraw(); };
    const place = ev => { const b = cv.getBoundingClientRect(); return [F.xAt(ev.clientX - b.left), F.yAt(ev.clientY - b.top)]; };
    cv.addEventListener('pointerdown', ev => {
      if (!F || !keys().length) return; const [re, im] = place(ev);
      active = keys().reduce((best, m) => { const d = Math.hypot(m.re - re, m.im - im); return d < best[0] ? [d, m.key] : best; }, [Infinity, null])[1];
      cv.focus({ preventScroll: true }); cv.setPointerCapture(ev.pointerId); send(active, re, im);
    });
    cv.addEventListener('pointermove', ev => { if (F && cv.hasPointerCapture(ev.pointerId)) send(active, ...place(ev)); });
    cv.addEventListener('keydown', ev => {
      const all = keys(); if (!all.length) return; let m = all.find(k => k.key === active) || all[0]; active = m.key;
      if (ev.key === ' ') { ev.preventDefault(); active = all[(all.indexOf(m) + 1) % all.length].key; view.redraw(); return; }
      const d = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[ev.key]; if (!d) return;
      ev.preventDefault(); const r = v => Math.round(v * 100) / 100; send(active, r(m.re + d[0]), r(m.im + d[1]));
    });
    return view;
  }
  /* 竖线图：离散数据、谱线。read() 返回 { xr, yr, xlabel, ylabel, sets: [{ points: [[x, y]…], color, dot: 点的半径 }], traces: 叠加的连续线, xticks } */
  function stem(el, read, height = 220) {
    const view = U.canvas(el, height, ({ ctx, w, h }) => {
      const { xr, yr, xlabel = 'k', ylabel = '', sets = [], traces = [], xticks } = read();
      const F = U.frame(ctx, { x: 43, y: 24, w: w - 61, h: h - 64 }, { xr, yr, xlabel, axes0: true, xticks });
      if (ylabel) U.text(ctx, $t(ylabel), F.box.x, 11, U.C.mut, 'left', 12);
      F.clip(); traces.forEach(({ points, color = 'mut', dash }) => U.path(ctx, F, points, U.C[color], 1.6, dash));
      sets.forEach(({ points, color = 'blue', dot = 3.5 }) => points.forEach(([x, y]) => { U.path(ctx, F, [[x, 0], [x, y]], U.C[color], 2); U.dot(ctx, F, x, y, U.C[color], dot); }));
      F.unclip();
    });
    view.cv.setAttribute('aria-label', $t('竖线图')); return view;
  }
  return { plane, stem, plot: (el, read, height) => Ctl.plot(el, read, height) };
})();

const TL = typeof U === 'undefined' ? null : (() => {
  const values = (end, f, n = 160, from = 0) => Array.from({ length: n + 1 }, (_, i) => { const t = from + (end - from) * i / n; return [t, f(t)]; });
  const stat = (l, v, digits = 2, unit) => ({ l, v: typeof v === 'number' ? U.f(v, digits, unit) : v });
  const quiz = (q, o, a, why) => ({ q, o, a, why });   // 章末自测：why 是一句话
  const ask = (q, o, a, why) => quiz(q, o, a, typeof why === 'string' ? o.map(() => why) : why);   // 习题：每个选项各要一句，只写一句时都显示它
  const number = (l, a, u, tol) => ({ l, a, u, tol });
  /* 3D 的一步。use = [概念名, 为什么需要, 能做什么, [日常例子, 工业例子]] */
  function step(t, q, hard, soft, k, use, extra) {
    const [yt, w, d, [daily, industry]] = use;
    return { t, q, hard: '<p>' + $t(hard) + '</p>', soft: '<p>' + $t(soft) + '</p>', k, yt, y: { w, d, u: $t(daily) + ' ' + $t(industry) }, ...extra };
  }
  /* 习题图：spec(i) 返回 Ctl.plot 的数据，i 是解答走到第几步，−1 是还没展开 */
  const drillPlot = (el, spec, height) => { let i = -1; const v = Ctl.plot(el, () => spec(i), height); return { step(n) { i = n; v.redraw(); } }; };
  const drillPlane = (el, spec, height) => { let i = -1; const v = Fig.plane(el, () => spec(i), null, height); return { step(n) { i = n; v.redraw(); } }; };
  const drillStem = (el, spec, height) => { let i = -1; const v = Fig.stem(el, () => spec(i), height); return { step(n) { i = n; v.redraw(); } }; };

  /* 3D 折线：加粗，浅底自动变深。capacity 是最多几个点。draw([[x, y, z], …]) */
  function line3(W, color, capacity = 241, fit = false) {
    const tube = W.tube(color, capacity, 0.018), line = tube.line, hsl = {}; let base = color, shown = color; line.userData.nofit = !fit;
    line.onBeforeRender = () => { const k = line.material.color; if (k.getHex() !== shown) base = k.getHex(); k.setHex(base); if (W.mode === 'soft') { k.getHSL(hsl); k.setHSL(hsl.h, hsl.s, Math.min(hsl.l, 0.36)); } shown = k.getHex(); };
    return { line, draw: tube.draw, show(on) { line.visible = !!on; }, color(hex) { line.material.color.setHex(hex); } };
  }
  function ball(W, color, r = 0.07) { const m = W.add(new W.T.Mesh(new W.T.SphereGeometry(r, 18, 12), W.mat(color))); return { mesh: m, at(p) { m.position.set(...p); }, show(on) { m.visible = !!on; } }; }

  /* “帐篷”：把 |f(s)| 画成地形。横向 x = 实部，前后 z = 虚部（正虚部朝里，z 为负），高度 = 倍率。
     o = { re: [a, b], im: [a, b], cap: 截顶高度, sx, sz, sy, y0, n: [横向格, 纵向格] }
     返回 pos(re, im, 抬高) → 地面上方的点；h(re, im) → 高度；cut(σ) 只留下实部 ≤ σ 的一半（传 null 恢复）；
     slice(σ, n) → 沿实部 = σ 的切口点列；set(f) 换函数；show(on) */
  function tent(W, f, o) {
    const { re, im, cap = 3, sx = 0.8, sz = 0.4, sy = 0.65, y0 = 0.1, n: [nr, ni] = [90, 110] } = o, T = W.T;
    let fn = f, limit = null; const count = (nr + 1) * (ni + 1), pos = new Float32Array(3 * count), col = new Float32Array(3 * count), idx = [];
    const m = (a, b) => { const v = Cx.abs(fn(Cx.c(a, b))); return Number.isFinite(v) ? Math.min(cap, v) : cap; }, h = (a, b) => y0 + sy * m(a, b);
    const geo = new T.BufferGeometry(), P = new T.BufferAttribute(pos, 3), K = new T.BufferAttribute(col, 3), low = new T.Color(0x35597f), high = new T.Color(0xe0a050), mix = new T.Color();
    for (let a = 0; a < nr; a++) for (let b = 0; b < ni; b++) { const k = a * (ni + 1) + b; idx.push(k, k + ni + 1, k + 1, k + 1, k + ni + 1, k + ni + 2); }
    geo.setAttribute('position', P); geo.setAttribute('color', K); geo.setIndex(idx);
    const mesh = W.add(new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.85 })));
    function build() {
      const top = limit == null ? re[1] : Math.max(re[0] + 1e-3, Math.min(re[1], limit)); let i = 0;
      for (let a = 0; a <= nr; a++) for (let b = 0; b <= ni; b++, i += 3) { const r = re[0] + (top - re[0]) * a / nr, w = im[0] + (im[1] - im[0]) * b / ni, v = m(r, w); pos[i] = sx * r; pos[i + 1] = y0 + sy * v; pos[i + 2] = -sz * w; mix.copy(low).lerp(high, v / cap); col[i] = mix.r; col[i + 1] = mix.g; col[i + 2] = mix.b; }
      P.needsUpdate = K.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); geo.computeBoundingBox();
    }
    build();
    return { mesh, h, pos: (a, b, lift = 0) => [sx * a, h(a, b) + lift, -sz * b], floor: (a, b, lift = 0) => [sx * a, y0 + lift, -sz * b], cut(v) { limit = v; build(); }, set(g) { fn = g; build(); }, show(on) { mesh.visible = !!on; },
      slice: (a, n = 160) => Array.from({ length: n + 1 }, (_, i) => { const w = im[0] + (im[1] - im[0]) * i / n; return [sx * a + 0.012, h(a, w) + 0.012, -sz * w]; }) };
  }
  return { values, stat, quiz, ask, number, step, drillPlot, drillPlane, drillStem, line3, ball, tent };
})();
