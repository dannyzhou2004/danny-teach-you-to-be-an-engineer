/* 课程公共框架 · 常用图：时序图 U.wave、真值表 U.truth、相量图 U.phasor、画布箭头 U.arrow。放在 core.js 之后。 */
(function () {
  const C = U.C;
  /* 画布箭头（像素坐标） */
  U.arrow = (x, x1, y1, x2, y2, color, w, dash) => {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1) return; const a = Math.atan2(y2 - y1, x2 - x1), s = Math.min(11, 4 + L * 0.12);
    x.save(); x.strokeStyle = x.fillStyle = color; x.lineWidth = w || 2.4; if (dash) x.setLineDash(dash);
    x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2 - Math.cos(a) * s * 0.8, y2 - Math.sin(a) * s * 0.8); x.stroke(); x.setLineDash([]);
    x.beginPath(); x.moveTo(x2, y2); x.lineTo(x2 - s * Math.cos(a - 0.42), y2 - s * Math.sin(a - 0.42)); x.lineTo(x2 - s * Math.cos(a + 0.42), y2 - s * Math.sin(a + 0.42)); x.closePath(); x.fill(); x.restore();
  };

  /* 相量图：U.phasor(ctx, {x,y,w,h}, [{ re, im, l: '名称', c: 'red', from: [re, im], dash, w }], { max, ring })
     from：从哪一点画起（首尾相接画三角形用）；max：半幅量程，不给就自动取。返回 { X, Y }。 */
  U.phasor = (x, b, list, o) => {
    o = o || {}; let m = o.max || 0; if (!m) list.forEach(p => { const f = p.from || [0, 0]; m = Math.max(m, Math.abs(f[0] + p.re), Math.abs(f[1] + p.im), Math.abs(f[0]), Math.abs(f[1])); }); m = (m || 1) * (o.max ? 1 : 1.18);
    const k = Math.min(b.w, b.h) / 2 / m, cx = b.x + b.w / 2, cy = b.y + b.h / 2, X = v => cx + v * k, Y = v => cy - v * k;
    x.save(); x.strokeStyle = C.grid; x.lineWidth = 1; [].concat(o.ring || []).forEach(r => { x.beginPath(); x.arc(cx, cy, r * k, 0, 7); x.stroke(); });
    x.strokeStyle = C.line; x.lineWidth = 1.3; x.beginPath(); x.moveTo(b.x, cy); x.lineTo(b.x + b.w, cy); x.moveTo(cx, b.y); x.lineTo(cx, b.y + b.h); x.stroke(); x.restore();
    if (o.axes !== false) { U.text(x, 'Re', b.x + b.w - 2, cy + 10, C.mut, 'right', 11); U.text(x, 'Im', cx + 6, b.y + 7, C.mut, 'left', 11); }
    list.forEach(p => {
      const f = p.from || [0, 0], x1 = X(f[0]), y1 = Y(f[1]), x2 = X(f[0] + p.re), y2 = Y(f[1] + p.im), col = C[p.c] || p.c || C.ink; U.arrow(x, x1, y1, x2, y2, col, p.w, p.dash);
      if (p.l) { const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = p.mid ? (y2 - y1) / L : (x2 - x1) / L, ny = p.mid ? -(x2 - x1) / L : (y2 - y1) / L, bx = p.mid ? (x1 + x2) / 2 : x2, by = p.mid ? (y1 + y2) / 2 : y2; U.text(x, p.l, Math.max(b.x + 8, Math.min(b.x + b.w - 8, bx + nx * 14)), Math.max(b.y + 8, Math.min(b.y + b.h - 8, by + ny * 13)), col, nx > 0.35 ? 'left' : nx < -0.35 ? 'right' : 'center', 13, 700); }
    });
    return { X, Y, k };
  };

  /* 时序图（逻辑分析仪）。rows: [{ k: 'CP', l: '显示名', bus: true }]
       一格一格往右记：W.push({ CP: 1, Q0: 0 })；满 n 格后自动往左滚
       或直接给定：W.set({ T: 100, rows: { CP: [[0, 0], [10, 1], …] } })，每一项是 [时刻, 从此刻起的值]
     值：0、1、'x'（不确定，斜线）、'z'（高阻，中线）；bus: true 的行可以是任意数字或文字（总线，画成六边形）
     W.marks = [{ t, l, c }] 竖线；W.spans = [{ t0, t1, l, c, k }] 某一行上的阴影段（建立、保持时间等）；改完调 W.redraw() */
  U.wave = (el, o) => {
    const rh = o.rh || 34, n = o.n || 24, W = { ch: {}, t: 0, T: o.T || n, t0: 0, marks: [], spans: [] };
    const cv = U.canvas(el, () => o.rows.length * rh + 30, c => {
      const x = c.ctx, lw = o.lab || Math.max(...o.rows.map(r => { x.font = '700 13px ' + U.FONT; return x.measureText($t(r.l || r.k).replace(/[_{}!]/g, '')).width; })) + 16, w = c.w - lw - 10, X = t => lw + (t - W.t0) / (W.T - W.t0) * w, bot = o.rows.length * rh + 6, end = Math.min(W.T, o.live === false || !W.live ? W.T : W.t);
      x.save(); x.lineWidth = 1; x.strokeStyle = C.grid; const st = o.grid || U.nice((W.T - W.t0) / 12); for (let t = Math.ceil(W.t0 / st) * st; t <= W.T + 1e-9; t += st) { x.beginPath(); x.moveTo(X(t), 4); x.lineTo(X(t), bot); x.stroke(); } x.restore();
      const row = k => o.rows.findIndex(r => r.k === k);
      W.spans.forEach(s => { const i = s.k ? row(s.k) : -1, y0 = i < 0 ? 4 : i * rh + 6, h = i < 0 ? bot - 4 : rh - 4; x.save(); x.globalAlpha = 0.28; x.fillStyle = C[s.c] || C.gold; x.fillRect(X(s.t0), y0, X(s.t1) - X(s.t0), h); x.restore(); if (s.l) U.text(x, s.l, (X(s.t0) + X(s.t1)) / 2, y0 + h / 2, C.ink, 'center', 11, 700); });
      o.rows.forEach((r, i) => {
        const yh = i * rh + 11, yl = i * rh + rh - 3, ym = (yh + yl) / 2, a = W.ch[r.k] || [], col = C[r.c] || C.ink; U.text(x, r.l || r.k, lw - 8, ym, C.ink, 'right', 13, 700);
        x.save(); x.beginPath(); x.rect(lw, 0, w + 1, c.h); x.clip(); x.lineWidth = 2; x.strokeStyle = col; x.fillStyle = col;
        for (let j = 0; j < a.length; j++) {
          const v = a[j][1], xa = Math.max(X(a[j][0]), lw - 4), xb = X(Math.min(j + 1 < a.length ? a[j + 1][0] : end, end)); if (xb < lw || xb < xa) continue; const pv = j ? a[j - 1][1] : v;
          if (r.bus) { const s = Math.min(5, (xb - xa) / 2); x.beginPath(); x.moveTo(xa, ym); x.lineTo(xa + s, yh); x.lineTo(xb - s, yh); x.lineTo(xb, ym); x.lineTo(xb - s, yl); x.lineTo(xa + s, yl); x.closePath(); x.stroke(); if (xb - xa > 14) U.text(x, String(v), (xa + xb) / 2, ym + 0.5, col, 'center', Math.min(13, (xb - xa) / Math.max(1, String(v).length) * 1.3), 700); continue; }
          const y = v === 'z' || v === 'x' ? ym : v ? yh : yl, py = pv === 'z' || pv === 'x' ? ym : pv ? yh : yl;
          if (v === 'x') { x.save(); x.globalAlpha = 0.5; x.beginPath(); for (let q = xa; q < xb; q += 6) { x.moveTo(q, yl); x.lineTo(Math.min(q + 6, xb), yh); } x.lineWidth = 1; x.stroke(); x.strokeRect(xa, yh, xb - xa, yl - yh); x.restore(); continue; }
          if (v === 1) { x.save(); x.globalAlpha = 0.12; x.fillRect(xa, yh, xb - xa, yl - yh); x.restore(); }
          x.beginPath(); x.moveTo(xa, py); x.lineTo(xa, y); if (v === 'z') { x.stroke(); x.setLineDash([4, 4]); x.beginPath(); x.moveTo(xa, y); } x.lineTo(xb, y); x.stroke(); x.setLineDash([]);
        }
        x.restore();
      });
      W.marks.forEach(m => { const q = X(m.t); if (q < lw || q > lw + w + 1) return; x.save(); x.strokeStyle = C[m.c] || C.red; x.setLineDash([4, 3]); x.lineWidth = 1.6; x.beginPath(); x.moveTo(q, 2); x.lineTo(q, bot); x.stroke(); x.restore(); if (m.l) U.text(x, m.l, Math.max(lw + 4, Math.min(lw + w - 4, q)), bot + 11, C[m.c] || C.red, q > lw + w - 40 ? 'right' : q < lw + 40 ? 'left' : 'center', 12, 700); });
      if (o.unit) U.text(x, 't / ' + o.unit, lw + w, bot + 11, C.mut, 'right', 11);
    });
    W.redraw = cv.redraw;
    W.push = v => { W.live = true; for (const k in v) { const a = W.ch[k] = W.ch[k] || []; if (!a.length || a[a.length - 1][1] !== v[k]) a.push([W.t, v[k]]); } W.t++; if (W.t > n) { W.t0 = W.t - n; W.T = W.t; } cv.redraw(); return W; };
    W.set = d => { W.live = false; W.T = d.T || W.T; W.t0 = d.t0 || 0; W.ch = d.rows; if (d.marks) W.marks = d.marks; if (d.spans) W.spans = d.spans; cv.redraw(); return W; };
    W.clear = () => { W.ch = {}; W.t = W.t0 = 0; W.T = o.T || n; W.marks = []; W.spans = []; cv.redraw(); return W; };
    return W;
  };

  /* 真值表：U.truth(el, { in: ['A', 'B'], out: ['Y'], f: (a, b) => [a & b], pick: bits => … }) → set([1, 0]) 高亮当前行
     f 返回 0、1、'×'（任意项）或 'Z'。给了 pick，点一行就把输入拨到那一行。列名支持 !{A}、Q_1 写法 */
  U.truth = (el, o) => {
    const n = o.in.length, N = 1 << n; let h = `<div class="scroll"><table class="tt1${o.pick ? ' pick' : ''}"><thead><tr>${o.in.concat(o.out).map((t, i) => `<th${i === n ? ' class="o"' : ''}>${KIT.sub($t(t))}</th>`).join('')}</tr></thead><tbody>`;
    for (let i = 0; i < N; i++) { const b = o.in.map((_, j) => i >> (n - 1 - j) & 1), y = [].concat(o.f(...b)); h += `<tr data-i="${i}"${o.pick ? ' tabindex="0"' : ''}>${b.map(v => `<td>${v}</td>`).join('')}${y.map((v, j) => `<td class="${j ? '' : 'o'}${v === 1 || v === true ? ' hi' : ''}">${v === true ? 1 : v === false ? 0 : v}</td>`).join('')}</tr>`; }
    el.innerHTML = h + '</tbody></table></div>';
    const set = b => el.querySelectorAll('tbody tr').forEach(r => r.classList.toggle('on', +r.dataset.i === b.reduce((s, v) => s * 2 + (v ? 1 : 0), 0)));
    if (o.pick) { const go = e => { const r = e.target.closest('tbody tr'); if (!r || (e.type === 'keydown' && e.key !== 'Enter')) return; const i = +r.dataset.i, b = o.in.map((_, j) => i >> (n - 1 - j) & 1); set(b); o.pick(b); }; el.onclick = go; el.onkeydown = go; }
    return set;
  };
})();
