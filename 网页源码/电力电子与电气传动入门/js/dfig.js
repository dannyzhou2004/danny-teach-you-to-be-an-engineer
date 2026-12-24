/* 习题共用的图（LE + EA）。
     Dfig.wave  上下叠放的波形面板，共用横轴；可按解答步数一层层出现，可带扫描光标
     Dfig.xy    一张 x–y 图（特性曲线、四象限、dq 平面……）
     Dfig.bars  横条比较（损耗、功率去向、能量）
     Dfig.sch   Sch 电路图：按步数高亮，电流小圆点会动
     Dfig.phasor 相量图（可转动）
     Dfig.both  两张图上下放在一起
   都返回 { step(i), tick(dt) }。图上的说明尽量放在图框外的图例行里，免得压住曲线。 */
var Dfig = (function () {
  /* fill.js 在 document 上监听所有 input.fill（给 A/B 例题用），会把习题的填空框一律标成错；习题框自己已经判过，事件到 body 为止 */
  document.body.addEventListener('input', e => { if (e.target.closest && e.target.closest('.dq')) e.stopPropagation(); });
  const C = U.C;
  const on = (at, i) => at == null ? true : typeof at === 'function' ? at(i) : i >= at;
  const col = c => C[c] || c || C.ink;
  const plain = s => String($t(s)).replace(/[_{}^!]/g, '');
  const meter = document.createElement('canvas').getContext('2d');
  /* 图例：[[文字, 颜色, 虚线, 从第几步起]]；放不下自动换行。dry 只数行数 */
  function legend(ctx, items, x, y, w, i, dry) {
    let cx = x, cy = y, rows = items.length ? 1 : 0;
    ctx.save(); ctx.font = '700 12px ' + U.FONT;
    items.forEach(([t, c, d, at]) => {
      const tw = ctx.measureText(plain(t)).width + (c ? 21 : 2);
      if (cx > x && cx + tw > x + w) { cx = x; cy += 17; rows++; }
      if (!dry && on(at, i)) {
        if (c) { ctx.strokeStyle = col(c); ctx.lineWidth = 3; ctx.setLineDash(d || []); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 14, cy); ctx.stroke(); ctx.setLineDash([]); }
        U.text(ctx, t, cx + (c ? 19 : 0), cy, c ? col(c) : C.mut, 'left', 12, 700);
      }
      cx += tw + 12;
    });
    ctx.restore(); return rows;
  }
  const points = (tr, o, i) => {
    if (tr.p) return typeof tr.p === 'function' ? tr.p(i) : tr.p;
    const a = tr.from != null ? tr.from : o[0], b = tr.to != null ? tr.to : o[1], n = tr.n || 600, P = [];
    for (let k = 0; k <= n; k++) { const x = a + (b - a) * k / n; P.push([x, tr.f(x, i)]); }
    return P;
  };
  const at = (P, x) => { for (let k = 1; k < P.length; k++) if (P[k] && P[k - 1] && P[k][0] >= x && P[k - 1][0] <= x) { const d = P[k][0] - P[k - 1][0]; return d ? P[k - 1][1] + (P[k][1] - P[k - 1][1]) * (x - P[k - 1][0]) / d : P[k][1]; } return NaN; };

  /* 画一张图里的各层：阴影、参考线、曲线、箭头、点、文字 */
  function layers(ctx, F, p, xr, i) {
    F.clip();
    (p.band || []).forEach(b => { if (!on(b.at, i)) return; ctx.save(); ctx.globalAlpha = b.a || 0.16; ctx.fillStyle = col(b.c || 'gold'); const x0 = F.X(b.x0), x1 = F.X(b.x1), y0 = b.y1 != null ? F.Y(b.y1) : F.box.y, y1 = b.y0 != null ? F.Y(b.y0) : F.box.y + F.box.h; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.restore(); });
    (p.area || []).forEach(a => { if (!on(a.at, i)) return; const P = typeof a.p === 'function' ? a.p(i) : a.p; ctx.save(); ctx.globalAlpha = a.a || 0.18; ctx.fillStyle = col(a.c || 'blue'); ctx.beginPath(); P.forEach((q, k) => k ? ctx.lineTo(F.X(q[0]), F.Y(q[1])) : ctx.moveTo(F.X(q[0]), F.Y(q[1]))); ctx.closePath(); ctx.fill(); ctx.restore(); });
    (p.hl || []).forEach(h => { if (on(h.at, i)) U.hline(ctx, F, h.y, col(h.c || 'mut'), h.d || [6, 4], h.w || 1.5); });
    (p.vl || []).forEach(v => { if (on(v.at, i)) U.vline(ctx, F, v.x, col(v.c || 'mut'), v.d || [4, 4], v.w || 1.5); });
    const drawn = [];
    (p.tr || []).forEach(tr => {
      if (!on(tr.at, i)) return; const P = points(tr, xr, i);
      if (tr.fill) { ctx.save(); ctx.globalAlpha = 0.2; U.fillPath(ctx, F, P, col(tr.c), 0); ctx.restore(); }
      U.path(ctx, F, P, col(tr.c), tr.w || 2.4, tr.d); if (tr.dot) drawn.push([tr, P]);
    });
    F.unclip();
    (p.ar || []).forEach(a => { if (on(a.at, i)) U.arrow(ctx, F.X(a.x0), F.Y(a.y0), F.X(a.x1), F.Y(a.y1), col(a.c), a.w || 2.4, a.d); });
    (p.pt || []).forEach(q => { if (!on(q.at, i)) return; if (!q.hide) U.dot(ctx, F, q.x, q.y, col(q.c), q.r || 5); if (q.l != null) U.text(ctx, q.l, F.X(q.x) + (q.dx != null ? q.dx : 8), F.Y(q.y) + (q.dy != null ? q.dy : -10), col(q.c), q.al || 'left', q.sz || 12, 800); });
    (p.tx || []).forEach(t => { if (on(t.at, i)) U.text(ctx, t.t, F.X(t.x) + (t.dx || 0), F.Y(t.y) + (t.dy || 0), col(t.c || 'ink'), t.al || 'center', t.sz || 12, t.b || 700); });
    return drawn;
  }

  /* o: { x: [x0, x1], xt: [刻度], fx, xl: '横轴名', ph: 每个面板高, cur: { per: 扫一遍几秒, at }, panels: [{ yr, yt, fy, lg, tr, band, area, hl, vl, pt, tx, ar }] } */
  function wave(el, o) {
    let s = -1, t = 0; const L = o.L || 46, R = 14, ph = o.ph || 96;
    const rows = (p, w) => legend(meter, p.lg || [], 0, 0, w - L - R, 0, true);
    const height = w => o.panels.reduce((h, p) => h + rows(p, w) * 17 + (p.h || ph) + 12, 0) + 30;
    const cv = U.canvas(el, height, c => {
      const x = c.ctx, W = c.w - L - R; let y = 2; const xt = o.xt, cur = o.cur && on(o.cur.at, s) ? o.x[0] + (o.x[1] - o.x[0]) * ((t / (o.cur.per || 6)) % 1) : null;
      o.panels.forEach((p, k) => {
        const n = rows(p, c.w); legend(x, p.lg || [], L, y + 9, W, s); y += n * 17 + 4;
        const F = U.frame(x, { x: L, y, w: W, h: p.h || ph }, { xr: o.x, yr: p.yr, xticks: xt, yticks: p.yt, fx: o.fx, fy: p.fy, noxlab: k < o.panels.length - 1, axes0: true });
        const drawn = layers(x, F, p, o.x, s);
        if (cur != null) { U.vline(x, F, cur, C.gold, null, 1.6); drawn.forEach(([tr, P]) => { const v = at(P, cur); if (isFinite(v) && v >= p.yr[0] && v <= p.yr[1]) U.dot(x, F, cur, v, col(tr.c), 4.5); }); }
        y += (p.h || ph) + 8;
      });
      if (o.xl) U.text(x, o.xl, c.w - R, y + 18, C.mut, 'right', 12, 600);
    });
    return { step: i => { s = i; cv.redraw(); }, tick: dt => { if (o.cur && on(o.cur.at, s) && !App.reduced) { t += dt; cv.redraw(); } } };
  }

  /* o: { xr, yr, xt, yt, fx, fy, xl, yl, h, sq: 等比例, lg, band, area, hl, vl, tr, ar, pt, tx, mv: { f: τ => [x, y]（τ 从 0 到 1）, per, c, at } } */
  function xy(el, o) {
    let s = -1, t = 0; const L = o.L || 46, R = o.R || 14, H = o.h || 230;
    const items = () => (o.yl ? [[o.yl]] : []).concat(o.lg || []);
    const rows = w => legend(meter, items(), 0, 0, w - L - R, 0, true);
    const cv = U.canvas(el, w => rows(w) * 17 + (typeof H === 'function' ? H(w) : H) + 46, c => {
      const x = c.ctx; let W = c.w - L - R, X0 = L; const n = rows(c.w), h = typeof H === 'function' ? H(c.w) : H, y = n * 17 + 8;
      legend(x, items(), o.yl ? 8 : L, 11, c.w - 16, s);
      if (o.sq) { const want = h * (o.xr[1] - o.xr[0]) / (o.yr[1] - o.yr[0]); if (want < W) { X0 += (W - want) / 2; W = want; } }
      const hh = o.sq ? W * (o.yr[1] - o.yr[0]) / (o.xr[1] - o.xr[0]) : h;
      const F = U.frame(x, { x: X0, y, w: W, h: hh }, { xr: o.xr, yr: o.yr, xticks: o.xt, yticks: o.yt, fx: o.fx, fy: o.fy, axes0: true });
      layers(x, F, o, o.xr, s);
      if (o.mv && on(o.mv.at, s)) { const q = o.mv.f((t / (o.mv.per || 5)) % 1, s); if (q) U.dot(x, F, q[0], q[1], col(o.mv.c || 'gold'), 6.5); }
      if (o.xl) U.text(x, o.xl, c.w - R, y + hh + 30, C.mut, 'right', 12, 600);
    });
    return { step: i => { s = i; cv.redraw(); }, tick: dt => { if (o.mv && on(o.mv.at, s) && !App.reduced) { t += dt; cv.redraw(); } } };
  }

  /* o: { max, items: [{ l: '说明', v, t: '数值文字', c, at, hi: 从第几步起加粗 }] } 或 items 为函数 i => 列表 */
  function bars(el, o) {
    let s = -1; const list = () => typeof o.items === 'function' ? o.items(s) : o.items;
    const cv = U.canvas(el, () => list().length * 42 + 6, c => {
      const x = c.ctx, W = c.w - 108, mx = o.max || Math.max(...list().map(q => Math.abs(q.v)), 1e-9);
      list().forEach((q, k) => {
        if (!on(q.at, s)) return; const y = 4 + k * 42, w = Math.max(2, W * Math.abs(q.v) / mx);
        U.text(x, q.l, 6, y + 8, C.ink, 'left', 12, q.hi != null && on(q.hi, s) ? 800 : 600);
        x.save(); x.fillStyle = col(q.c || 'blue'); x.fillRect(6, y + 18, w, 16); x.restore();
        U.text(x, q.t, 12 + w, y + 26, col(q.c || 'blue'), 'left', 12, 800);
      });
    });
    return { step: i => { s = i; cv.redraw(); } };
  }

  /* spec 同 Sch；upd(S, i) 按解答步数改开关、标注、电流、高亮 */
  function sch(el, spec, upd) {
    if (spec.maxw) { el.style.maxWidth = spec.maxw + 'px'; el.style.margin = '0 auto'; }
    const S = Sch(el, spec);
    return { S, step: i => { if (upd) upd(S, i); S.tick(0); }, tick: dt => S.tick(dt) };
  }

  /* 方框里的字：译成长词（德文复合词）时换行，必要时缩小字号、加连字符 */
  function boxText(x, s, cx, cy, maxw, size) {
    const str = String($t(s)), cjk = /[\u3400-\u9fff]/.test(str);
    let lines, px = size;
    for (; ; px--) {
      x.font = '700 ' + px + 'px ' + U.FONT; const wid = w => x.measureText(w).width; let cut = false;
      const parts = [];
      str.split(' ').forEach(word => {
        let rest = word;
        while (wid(rest) > maxw && rest.length > 3) {
          const m = rest.match(/^(Zwischen|Wechsel|Gleich|Brems|Strom|Spannungs|Frequenz|Kondensator|Trans)(?=\S{3})/i);
          let k = m && wid(m[0] + '-') <= maxw ? m[0].length : 0;
          if (!k) { cut = true; k = rest.length - 2; while (k > 2 && wid(rest.slice(0, k) + '-') > maxw) k--; }
          parts.push([rest.slice(0, k) + (cjk ? '' : '-'), false]); rest = rest.slice(k);
        }
        parts.push([rest, true]);
      });
      lines = []; let join = false;
      parts.forEach(([p, end]) => { const l = lines.length - 1; if (join && wid(lines[l] + ' ' + p) <= maxw) lines[l] += ' ' + p; else lines.push(p); join = end; });
      if (px <= 8 || (!cut && lines.length * (px + 1) <= 36)) break;
    }
    lines.forEach((l, k) => U.text(x, l, cx, cy + (k - (lines.length - 1) / 2) * (px + 1), U.C.ink, 'center', px, 700, 'middle'));
  }

  /* o: { h, max, ring, lg, per: 转一圈几秒, spin: 从第几步起转, list: (i, 角度) => U.phasor 的列表 } */
  function phasor(el, o) {
    let s = -1, t = 0; const H = o.h || 240;
    const rows = w => legend(meter, o.lg || [], 0, 0, w - 12, 0, true);
    const cv = U.canvas(el, w => H + rows(w) * 17 + 6, c => {
      const n = rows(c.w); legend(c.ctx, o.lg || [], 8, 11, c.w - 12, s);
      const side = Math.min(c.w - 8, H), a = o.spin != null && on(o.spin, s) ? (t / (o.per || 6)) * 2 * Math.PI : 0;
      U.phasor(c.ctx, { x: (c.w - side) / 2, y: n * 17 + 4, w: side, h: H }, o.list(s, a), { max: o.max, ring: o.ring, axes: o.axes });
    });
    return { step: i => { s = i; cv.redraw(); }, tick: dt => { if (o.spin != null && on(o.spin, s) && !App.reduced) { t += dt; cv.redraw(); } } };
  }

  /* 两张（或几张）图上下放：both(el, e1 => …, e2 => …) */
  function both(el, ...makers) {
    const figs = makers.map(m => { const d = document.createElement('div'); el.appendChild(d); return m(d); });
    return { figs, step: i => figs.forEach(f => f && f.step && f.step(i)), tick: dt => figs.forEach(f => f && f.tick && f.tick(dt)) };
  }

  return { wave, xy, bars, sch, phasor, both, legend, boxText };
})();
