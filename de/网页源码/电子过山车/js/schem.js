/* 电路章节左上角的"电路图"小窗：和 3D 板子用同一份布局（L.wires / L.comps），按元件种类画标准符号。
   每一步新加的零件（P.isNew）闪一下；点一下放大 / 缩小。 */
(function () {
  const S = {};
  let cv = null, box = null, big = false;
  function ensure() {
    if (box) return;
    box = document.createElement('div'); box.id = 'schem'; box.innerHTML = '<div class="sh"><b>Schaltplan</b><span class="shint">Neue Bauteile blinken bei jedem Schritt auf · Klick zum Vergrößern</span><button type="button" class="fullbtn" aria-pressed="false">Ganzen Schaltplan zeigen</button><button type="button" class="minbtn" aria-label="Schaltplan einklappen" title="Schaltplan ein- / ausklappen">−</button></div>';
    try { if (JSON.parse(localStorage.getItem('coaster2.schemMin')) === true) box.classList.add('min'); } catch (e) { }
    { const mb = box.querySelector('.minbtn'), ms = () => { const m = box.classList.contains('min'); mb.textContent = m ? '+' : '−'; mb.setAttribute('aria-label', m ? 'Schaltplan ausklappen' : 'Schaltplan einklappen'); }; ms();
      mb.addEventListener('click', e => { e.stopPropagation(); box.classList.toggle('min'); big = false; box.classList.remove('big'); try { localStorage.setItem('coaster2.schemMin', JSON.stringify(box.classList.contains('min'))); } catch (er) { } ms(); }); }
    try { S.full = JSON.parse(localStorage.getItem('coaster2.schemFull')) === true; } catch (e) { }
    const fb = box.querySelector('.fullbtn'), sync = () => { fb.setAttribute('aria-pressed', String(!!S.full)); fb.textContent = S.full ? 'Nur diesen Schritt' : 'Ganzen Schaltplan zeigen'; box.querySelector('.shint').textContent = S.full ? 'Grau = Bauteile, die in diesem Kapitel später dazukommen' : 'Neue Bauteile blinken bei jedem Schritt auf · Klick zum Vergrößern'; };
    fb.addEventListener('click', e => { e.stopPropagation(); S.full = !S.full; try { localStorage.setItem('coaster2.schemFull', JSON.stringify(S.full)); } catch (er) { } sync(); }); sync();
    cv = document.createElement('canvas'); cv.width = 1900; cv.height = 900; box.appendChild(cv); document.body.appendChild(box);
    box.addEventListener('click', e => { if (e.target.closest('.term') || box.classList.contains('min')) return; big = !big; box.classList.toggle('big', big); });
  }
  S.show = on => { ensure(); box.style.display = on ? '' : 'none'; };
  S.draw = function (L, net, opts) {
    ensure(); const c = cv.getContext('2d'), P = L.P, doc = document.body.dataset.skin === 'doc', t = opts.t || 0;
    const C = { bg: doc ? '#0b1020' : '#fffdf8', ink: doc ? '#e8f0ff' : '#1d1b19', mut: doc ? '#8f9bb5' : '#7a7068', cur: '#e07a1f', red: '#d92d20', hi: 'rgba(245,158,11,' };
    c.fillStyle = C.bg; c.fillRect(0, 0, cv.width, cv.height);
    if (!L._fit) {  // 按整章所有可能出现的零件算一次取景范围（不随步骤跳动）：最大 95 px/格，放不下就缩小并居中
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const add = p => { if (!p || !p.length) return; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); };
      L.wires.forEach(w => w.pts.forEach(add)); L.comps.forEach(k => ['pa', 'pb', 'pc', 'pe', 'pp', 'pn', 'po'].forEach(q => add(k[q])));
      (L.grounds || []).forEach(g => { const p = Array.isArray(g) ? g : g.at; add(p); add([p[0], p[1] + 0.75]); });
      x0 -= 1.1; x1 += 1.9; z0 -= 0.8; z1 += 0.5; const sc = Math.min(95, 1900 / (x1 - x0), 900 / (z1 - z0));
      L._fit = { sc, ox: (1900 - (x1 - x0) * sc) / 2 - x0 * sc, oz: (900 - (z1 - z0) * sc) / 2 - z0 * sc };
    }
    const F = L._fit, Q = (x, z) => [x * F.sc + F.ox, z * F.sc + F.oz];
    const line = (pts, w, col) => { c.lineWidth = w || 7; c.strokeStyle = col || C.ink; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
    const text = (s, x, y, o = {}) => { c.font = `${o.w || 800} ${o.s || 44}px "Noto Sans SC",sans-serif`; c.fillStyle = o.c || C.ink; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
    const glow = (id, x, y, r) => { if (P.isNew !== id) return; const k = 0.5 + 0.5 * Math.sin(t * 6); c.fillStyle = C.hi + (0.25 + 0.35 * k) + ')'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const on = it => !it.cond || it.cond();
    const parts = () => {
    L.wires.forEach(w => { if (on(w)) line(w.pts.map(p => Q(p[0], p[1]))); });
    (L.schemGlow || []).forEach(g => { if (on(g)) { const p = Q(...g.at); glow(g.id, p[0], p[1], 70); } });
    for (const k of L.comps) {
      if (!on(k)) continue;
      const a = Q(...(k.pa || k.pc || k.pp)), b = Q(...(k.pb || k.pe || k.po)), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const sym = typeof k.sym === 'function' ? k.sym() : (k.sym || k.label), side = k.sside || 1, lx = x + side * 48, ly = y;
      const rot = (fn) => { c.save(); c.translate(x, y); c.rotate(ang - Math.PI / 2); fn(); c.restore(); };   // 局部坐标：元件沿 +y 方向
      if (k.kind === 'R') {
        glow(k.id, x, y, 110); line([a, b]);
        rot(() => { c.fillStyle = C.bg; c.strokeStyle = C.ink; c.lineWidth = 7; c.fillRect(-26, -68, 52, 136); c.strokeRect(-26, -68, 52, 136); });
        text(sym, Math.abs(ang) > 1 ? lx : x, Math.abs(ang) > 1 ? ly : y - 60, { a: Math.abs(ang) > 1 ? (side > 0 ? 'left' : 'right') : 'center' });
      } else if (k.kind === 'C') {
        glow(k.id, x, y, 90);
        const d = [Math.cos(ang), Math.sin(ang)];
        line([a, [x - d[0] * 12, y - d[1] * 12]]); line([[x + d[0] * 12, y + d[1] * 12], b]);
        rot(() => { c.lineWidth = 9; c.strokeStyle = C.ink; [-12, 12].forEach(yy => { c.beginPath(); c.moveTo(-46, yy); c.lineTo(46, yy); c.stroke(); }); });
        if (Math.abs(Math.sin(ang)) < 0.5) text(sym, x, y - 80); else text(sym, x + side * 64, y, { a: side > 0 ? 'left' : 'right' });
      } else if (k.kind === 'V') {
        glow(k.id, x, y, 110); line([a, b]);
        c.fillStyle = C.bg; c.fillRect(x - 60, y - 34, 120, 68); c.lineCap = 'butt'; c.strokeStyle = C.ink;
        const up = b[1] < a[1];   // + 端在上
        const yl = up ? y - 18 : y + 18, ys = up ? y + 18 : y - 18;
        c.lineWidth = 7; c.beginPath(); c.moveTo(x - 56, yl); c.lineTo(x + 56, yl); c.stroke(); c.lineWidth = 16; c.beginPath(); c.moveTo(x - 28, ys); c.lineTo(x + 28, ys); c.stroke();
        if (k.variable) { c.lineWidth = 6; c.beginPath(); c.moveTo(x - 60, y + 50); c.lineTo(x + 60, y - 50); c.stroke(); c.fillStyle = C.ink; c.beginPath(); c.moveTo(x + 66, y - 56); c.lineTo(x + 38, y - 48); c.lineTo(x + 56, y - 30); c.fill(); }
        text('+', x - 84, yl, { c: C.red, s: 50 }); text(sym, x + 110 * side, y - 8, { a: side > 0 ? 'left' : 'right' });
        if (k.sub) text(typeof k.sub === 'function' ? k.sub() : k.sub, x + 110 * side, y + 40, { a: side > 0 ? 'left' : 'right', s: 32, c: C.mut, w: 600 });
      } else if (k.kind === 'D') {   // 二极管：三角形指向阴极，阴极一道竖线；稳压管的竖线两头带小钩
        glow(k.id, x, y, 90); line([a, b]);
        rot(() => { c.fillStyle = C.ink; c.beginPath(); c.moveTo(-34, -26); c.lineTo(34, -26); c.lineTo(0, 26); c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = C.ink; c.beginPath(); c.moveTo(-36, 28); c.lineTo(36, 28); if (k.zener) { c.moveTo(-36, 28); c.lineTo(-46, 16); c.moveTo(36, 28); c.lineTo(46, 40); } c.stroke(); });
        if (Math.abs(Math.sin(ang)) < 0.5) text(sym, x, y - 66); else text(sym, x + (k.sside || 1) * 60, y, { a: (k.sside || 1) > 0 ? 'left' : 'right' });
      } else if (k.kind === 'I') {
        glow(k.id, x, y, 100); line([a, b]); c.fillStyle = C.bg; c.strokeStyle = C.ink; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 52, 0, 7); c.fill(); c.stroke();
        rot(() => { line([[0, -30], [0, 30]], 7); c.fillStyle = C.ink; c.beginPath(); c.moveTo(0, 40); c.lineTo(-14, 16); c.lineTo(14, 16); c.closePath(); c.fill(); });
        text(sym, x + 70 * side, y, { a: side > 0 ? 'left' : 'right' });
      } else if (k.kind === 'A') {
        const pp = Q(...k.pp), pn = Q(...k.pn), po = Q(...k.po), o = Q(...k.pos);
        glow(k.id, o[0], o[1], 120);
        line([pp, [o[0] - 70, pp[1]]]); line([pn, [o[0] - 70, pn[1]]]); line([[o[0] + 90, o[1]], po]);
        c.fillStyle = C.bg; c.strokeStyle = C.ink; c.lineWidth = 7; c.beginPath(); c.moveTo(o[0] - 70, o[1] - 95); c.lineTo(o[0] + 90, o[1]); c.lineTo(o[0] - 70, o[1] + 95); c.closePath(); c.fill(); c.stroke();
        { const sw = k.swap && k.swap(); text('+', o[0] - 48, sw ? pn[1] : pp[1], { s: 44, c: C.red }); text('−', o[0] - 48, sw ? pp[1] : pn[1], { s: 44 }); } text(k.sym || 'A', o[0] + 2, o[1] + 4, { s: 30 });
      } else if (k.kind === 'S') {
        glow(k.id, x, y, 100); line([a, b]); c.fillStyle = C.bg; c.strokeStyle = C.ink; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 52, 0, 7); c.fill(); c.stroke();
        c.beginPath(); for (let i = 0; i <= 30; i++) { const xx = x - 30 + i * 2, yy = y - 16 * Math.sin(i / 30 * Math.PI * 2); i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke();
        text(sym, x + 70, y - 10, { a: 'left' }); text(k.sub ? (typeof k.sub === 'function' ? k.sub() : k.sub) : 'Signal', x + 70, y + 36, { a: 'left', s: 32, c: C.mut, w: 600 });
      } else if (k.kind === 'M') {   // 增强型 NMOS：栅极一条竖线（和沟道隔开 = 绝缘），沟道三段（虚线 = 要加栅压才有），源极处箭头指向沟道（N 沟道）
        const o = Q(...k.pos), pc = Q(...k.pc), pb = Q(...k.pb), pe = Q(...k.pe), m = pb[0] > pc[0] ? -1 : 1, xr = pc[0], cx = xr - 66 * m, gx = cx - 24 * m, dy = 46;
        glow(k.id, (cx + xr) / 2, o[1], 110); c.strokeStyle = C.ink; c.lineCap = 'butt';
        c.lineWidth = 10; c.beginPath(); c.moveTo(gx, o[1] - 52); c.lineTo(gx, o[1] + 52); c.stroke();
        c.lineWidth = 10; [[-62, -30], [-14, 14], [30, 62]].forEach(([y0, y1]) => { c.beginPath(); c.moveTo(cx, o[1] + y0); c.lineTo(cx, o[1] + y1); c.stroke(); });
        line([pb, [gx, o[1]]]); line([[cx, o[1] - dy], [xr, o[1] - dy], pc]); line([[cx, o[1] + dy], [xr, o[1] + dy], pe]); line([[cx, o[1]], [xr, o[1]], [xr, o[1] + dy]]);
        c.fillStyle = C.ink; c.save(); c.translate(cx + 32 * m, o[1]); c.rotate(m > 0 ? Math.PI : 0); c.beginPath(); c.moveTo(-14, 0); c.lineTo(16, -13); c.lineTo(16, 13); c.closePath(); c.fill(); c.restore();
        text('G', gx - 36 * m, o[1] - 44, { s: 36 }); text('D', xr + 34 * m, pc[1] + 4, { s: 36 }); text('S', xr + 34 * m, pe[1] - 4, { s: 36 });
      } else if (k.kind === 'Q') {
        const o = Q(...k.pos), pc = Q(...k.pc), pb = Q(...k.pb), pe = Q(...k.pe), m = pb[0] > o[0] ? -1 : 1;   // m = −1：基极在右边（镜像）
        glow(k.id, o[0], o[1], 110); const bx = o[0] - 30 * m;
        c.strokeStyle = C.ink; c.lineWidth = 6; c.beginPath(); c.arc(o[0] + 10 * m, o[1], 80, 0, 7); c.stroke(); c.lineWidth = 12; c.beginPath(); c.moveTo(bx, o[1] - 50); c.lineTo(bx, o[1] + 50); c.stroke();
        const sy = Math.sign(pe[1] - o[1]) || 1; line([pb, [bx, o[1]]]); line([[bx, o[1] - 22 * sy], pc]); line([[bx, o[1] + 22 * sy], pe]);
        { const ey = o[1] + 22 * Math.sign(pe[1] - o[1] || 1), ang2 = Math.atan2(pe[1] - ey, pe[0] - bx); c.fillStyle = C.ink; c.save();
          if (k.pnp) { c.translate(bx + (pe[0] - bx) * 0.35, ey + (pe[1] - ey) * 0.35); c.rotate(ang2 + Math.PI); } else { c.translate(pe[0] - (pe[0] - bx) * 0.12, pe[1] - (pe[1] - ey) * 0.12); c.rotate(ang2); }
          c.beginPath(); c.moveTo(12, 0); c.lineTo(-18, -13); c.lineTo(-18, 13); c.closePath(); c.fill(); c.restore(); }
        text('B', o[0] - 62 * m, o[1] - 40, { s: 36 }); text('C', pc[0] + 30 * m, pc[1] + 4, { s: 36 }); text('E', pe[0] + 30 * m, pe[1] - 4, { s: 36 });
      }
    }
    (L.grounds || [[0, 4]]).forEach(gp => {  if (gp.cond && !gp.cond()) return; const g = Q(...(Array.isArray(gp) ? gp : gp.at)); line([g, [g[0], g[1] + 36]]); [[46, 36], [30, 50], [14, 64]].forEach(([w2, yy]) => line([[g[0] - w2, g[1] + yy], [g[0] + w2, g[1] + yy]], 7)); });
    (L.schemText || []).forEach(st => { if (on(st)) text(st.t, ...Q(...st.at), { c: st.c || C.ink }); });
    };
    /* 完全体：先把整章最后的电路画成淡灰色，再把这一步的电路正常画在上面 */
    { const fb = box.querySelector('.fullbtn'), want = L.variants ? (S.full ? 'Nur diese Variante' : 'Nebeneinander vergleichen') : (S.full ? 'Nur diesen Schritt' : 'Ganzen Schaltplan zeigen'); fb.style.display = L.full || L.variants ? '' : 'none'; if (fb.textContent !== want) fb.textContent = want;
      const hn = box.querySelector('.shint'), ht = !S.full ? 'Neue Bauteile blinken bei jedem Schritt auf · Klick zum Vergrößern' : L.variants ? 'Untere Reihe: die Schaltvarianten dieses Kapitels, der Rahmen markiert die aktuelle Variante' : 'Grau = Bauteile, die in diesem Kapitel später dazukommen'; if (hn.textContent !== ht) hn.textContent = ht; }
    /* 并列对照（第 6、11、13 章这种几种电路并列的章节）：上面画当前电路（缩小一点），下面一排缩略图，当前这种加框 */
    const vmode = S.full && L.variants;
    if (vmode) { c.save(); c.translate(1900 * 0.14, 0); c.scale(0.72, 0.72); }
    if (S.full && L.full) {
      const keep = {}; Object.keys(L.full).concat(['isNew']).forEach(k => keep[k] = P[k]); Object.assign(P, L.full, { isNew: null });
      c.save(); c.globalAlpha = 0.25; parts(); c.restore(); Object.assign(P, keep);
    }
    parts();
    /* 电流箭头（和 3D 板子上的是同一组电流） */
    c.fillStyle = C.cur;
    L.wires.forEach(w => {
      if (!on(w)) return; const I = w.cur(net); if (Math.abs(I) < 1e-7) return;
      let pts = w.pts.map(p => Q(p[0], p[1])); if (I < 0) pts = pts.slice().reverse();
      const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
      const v = Math.min(160, 85 * Math.sqrt(Math.abs(I) / 1e-3)), size = 10 + 9 * Math.sqrt(Math.min(1, Math.abs(I) / 4e-3));
      for (let s = (t * v) % 70; s < tot; s += 70) { let r = s, i = 0; while (i < seg.length - 1 && r > seg[i]) { r -= seg[i]; i++; } const a = pts[i], b = pts[i + 1], f = r / seg[i]; c.save(); c.translate(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); c.beginPath(); c.moveTo(size, 0); c.lineTo(-size * 0.8, -size * 0.8); c.lineTo(-size * 0.8, size * 0.8); c.closePath(); c.fill(); c.restore(); }
    });
    if (vmode) {
      c.restore();
      const n = L.variants.length, sc = Math.min(0.22, 0.95 / n), cw = 1900 / n, y0 = 900 * 0.72 + 6;
      c.strokeStyle = C.mut; c.lineWidth = 2; c.beginPath(); c.moveTo(20, y0 - 4); c.lineTo(1880, y0 - 4); c.stroke();
      L.variants.forEach((v, i) => {
        const cur = Object.keys(v.P).every(k => P[k] === v.P[k]), keep = {}; Object.keys(v.P).concat(['isNew']).forEach(k => keep[k] = P[k]);
        Object.assign(P, v.P, { isNew: null }); c.save(); c.translate(i * cw + (cw - 1900 * sc) / 2, y0 + 36); c.scale(sc, sc); c.globalAlpha = cur ? 1 : 0.5; parts(); c.restore(); Object.assign(P, keep);
        if (cur) { c.strokeStyle = C.cur; c.lineWidth = 5; c.strokeRect(i * cw + 8, y0 + 2, cw - 16, 900 - y0 - 6); }
        text(v.label, i * cw + cw / 2, y0 + 30, { s: 40, c: cur ? C.cur : C.mut });
      });
    }
  };
  window.Schem = S;
})();
