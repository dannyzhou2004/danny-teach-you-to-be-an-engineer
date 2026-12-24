/* 第 10–19 章共用的图（接在 figs.js 后面，往 window.Fig 上加函数）。
   每个函数返回 { step(i), tick(dt) }，解答走到第 i 步时由 Drill 调用 step（-1 = 还没看解答）。 */
(function () {
  const C = U.C;

  /* 一张随解答步数重画的画布。draw(c, i, t)；anim：true，或 (i) => 这一步要不要动 */
  Fig.cv = (el, h, draw, anim) => {
    let i = -1, t = 0;
    const P = U.canvas(el, h, c => draw(c, i, t));
    return { step: k => { i = k; P.redraw(); }, tick: dt => { if (anim && (typeof anim !== 'function' || anim(i))) { t += dt; P.redraw(); } } };
  };
  /* 上下叠几张图：makers 是 [(div) => 句柄, …] */
  Fig.stack = (el, makers) => {
    const hs = makers.map(m => { const d = document.createElement('div'); el.appendChild(d); return m(d) || {}; });
    return { step: i => hs.forEach(h => h.step && h.step(i)), tick: dt => hs.forEach(h => h.tick && h.tick(dt)) };
  };
  /* 电路图：on(S, i) 里改高亮、标注 */
  Fig.sch = (el, spec, on) => { const S = Sch(el, spec); return { S, step: i => { if (on) on(S, i); }, tick: dt => S.tick(dt) }; };
  /* 电路图 + 每步高亮一组元件 */
  Fig.hl = (el, spec, list, after) => Fig.sch(el, spec, (S, i) => { S.light((list && list[i]) || []); if (after) after(S, i); });

  /* 画布小件（像素坐标） */
  Fig.curve = (x, F, fn, a, b, color, w, dash, n) => { const P = [], N = n || 240; for (let k = 0; k <= N; k++) { const u = a + (b - a) * k / N; P.push([u, fn(u)]); } U.path(x, F, P, color, w, dash); };
  Fig.logcurve = (x, F, fn, a, b, color, w, dash, n) => { const P = [], N = n || 240; for (let k = 0; k <= N; k++) { const u = a * Math.pow(b / a, k / N); P.push([u, fn(u)]); } U.path(x, F, P, color, w, dash); };
  Fig.wire = (x, pts, color, w, head, dash) => {
    x.save(); x.strokeStyle = color || C.ink; x.lineWidth = w || 2; x.lineJoin = 'round'; if (dash) x.setLineDash(dash);
    x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); x.restore();
    if (head) { const a = pts[pts.length - 2], b = pts[pts.length - 1], g = Math.atan2(b[1] - a[1], b[0] - a[0]); x.save(); x.fillStyle = color || C.ink; x.beginPath(); x.moveTo(b[0], b[1]); x.lineTo(b[0] - 9 * Math.cos(g - 0.45), b[1] - 9 * Math.sin(g - 0.45)); x.lineTo(b[0] - 9 * Math.cos(g + 0.45), b[1] - 9 * Math.sin(g + 0.45)); x.closePath(); x.fill(); x.restore(); }
  };
  /* 方框（中心 cx, cy），o: { hot, sub: 第二行, size } */
  Fig.block = (x, cx, cy, w, h, label, o) => {
    o = o || {}; x.save(); x.fillStyle = C.panel; x.strokeStyle = o.hot ? C.red : C.ink; x.lineWidth = o.hot ? 3 : 1.6;
    x.beginPath(); if (x.roundRect) x.roundRect(cx - w / 2, cy - h / 2, w, h, 6); else x.rect(cx - w / 2, cy - h / 2, w, h); x.fill(); x.stroke(); x.restore();
    U.text(x, label, cx, cy - (o.sub ? 8 : 0), o.hot ? C.red : C.ink, 'center', o.size || 13, 700);
    if (o.sub) U.text(x, o.sub, cx, cy + 10, C.mut, 'center', 11);
  };
  /* 求和点（比较环节） */
  Fig.sum = (x, cx, cy, hot) => { x.save(); x.fillStyle = C.panel; x.strokeStyle = hot ? C.red : C.ink; x.lineWidth = hot ? 3 : 1.6; x.beginPath(); x.arc(cx, cy, 12, 0, 7); x.fill(); x.stroke(); x.restore(); U.text(x, 'Σ', cx, cy, C.ink, 'center', 13, 700); };

  /* ---------- 常用运放电路。kind：
     'ni'  同相比例（反馈到 −）   'inv' 反相比例   'pos' 反馈接到 +
     'vi'  负载在反馈支路里（电压控制电流）   'ci' 电流进、电流出
     o: { r1, rf, rl（文字）, names: { r1, rf, rl, src }, notes: [], gndSrc } ---------- */
  Fig.opSpec = (kind, o) => {
    o = o || {}; const n = o.names || {}, R = (id, at, l, txt, extra) => Object.assign({ id, k: 'R', at, l, txt: txt || '', v: 1000 }, extra);
    const base = { color: false, dots: false, min: 12, notes: o.notes || [] };
    if (kind === 'inv') return Object.assign(base, { w: 20, h: 12, gnd: [[2, 10], [7, 9], [17, 10]], wires: [[[2, 5], [3, 5]], [[7, 5], [8, 5]], [[7, 5], [7, 2]], [[7, 2], [8, 2]], [[12, 2], [14, 2]], [[14, 2], [14, 6]], [[13, 6], [17, 6]], [[8, 7], [7, 7]], [[7, 7], [7, 9]]],
      parts: [{ id: 'us', k: 'AC', at: [2, 5, 2, 10], l: n.src || 'u_i', v: 1, side: -1 }, R('R1', [3, 5, 7, 5], n.r1 || 'R_1', o.r1, o.k1 ? { k: o.k1 } : null), R('RF', [8, 2, 12, 2], n.rf || 'R_f', o.rf, o.kf ? { k: o.kf } : null), { id: 'A', k: 'OP', at: [8, 6] }, R('RL', [17, 6, 17, 10], n.rl || 'R_L', o.rl)] });
    if (kind === 'ci') return Object.assign(base, { w: 24, h: 13, gnd: [[2, 10], [7, 9], [18, 11]], wires: [[[2, 5], [8, 5]], [[7, 5], [7, 2]], [[7, 2], [9, 2]], [[13, 2], [18, 2]], [[18, 2], [18, 6]], [[13, 6], [14, 6]], [[8, 7], [7, 7]], [[7, 7], [7, 9]]],
      parts: [{ id: 'us', k: 'I', at: [2, 10, 2, 5], l: n.src || 'i_i', v: 1e-3, side: -1 }, R('RF', [9, 2, 13, 2], n.rf || 'R_f', o.rf), { id: 'A', k: 'OP', at: [8, 6] }, R('RL', [14, 6, 18, 6], n.rl || 'R_L', o.rl), R('R1', [18, 6, 18, 11], n.r1 || 'R', o.r1)] });
    const np = kind === 'pos', no = o.noRL;
    const spec = Object.assign(base, { w: 20, h: 13, gnd: [[2, 3], [3, 11]].concat(no ? [] : [[17, 11]]), wires: [[[2, 2], [2, 3]], [[6, 2], [8, 2]],[[12, 2], [14, 2]], [[14, 2], [14, 6]], [[13, 6], no ? [14, 6] : [17, 6]], [[8, 5], [7, 5]], [[7, 5], [7, 2]], [[8, 7], [3, 7]]],
      parts: [{ id: 'us', k: 'AC', at: [3, 7, 3, 11], l: n.src || 'u_i', v: 1, side: -1 }, R('R1', [2, 2, 6, 2], n.r1 || 'R_1', o.r1), R('RF', [8, 2, 12, 2], n.rf || 'R_f', o.rf), { id: 'A', k: 'OP', at: [8, 6], np }] });
    if (!no) spec.parts.push(R('RL', [17, 6, 17, 11], n.rl || 'R_L', o.rl));
    return spec;
  };
  Fig.op = (el, kind, o) => Fig.sch(el, Fig.opSpec(kind, o));
})();
