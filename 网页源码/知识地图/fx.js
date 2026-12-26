/* 工作台上面的一层动画：电流光点、灯光、声波、指着该点哪里的手、开场镜头、修好时的光。
   板子每次改动都会整块重画，所以会动的东西都放在这一层，不会被打断。
   Flow(电路, 结果) → { wires: [每根线的电流], parts: { 元件: 电流 } }，每个电流是一个周期里的 N 个值，正 = 从第一个脚流向第二个脚
   const fx = FX.mount(bench)
     fx.point(目标, 话)      手移到那里。目标：'R1' 元件、'RF.1' 脚、'.选择器' 网页上的东西；null = 收起
     fx.tap()                手点一下
     fx.play([{ at, t }], 完了)  开场：镜头依次推到几个地方，配一句话；fx.skip() 跳过
     fx.win(元件)            修好了：从它身上爆出光
     fx.again()              开关的过程从头再放一遍
     fx.g(灯)                灯现在显示的亮度（慢慢变，不跳） */
(function () {
  'use strict';
  let N = 60; const { pin, GEO } = Sim, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- 每根线里的电流 ----------
     求解器只知道“这几根线是同一个点”，不管电流走哪一根。这里把每根线当成一样的小电阻，按节点电流分一遍。 */
  function Flow(C, R) {
    const tr = !!(R && R.tr); N = tr ? 270 : 60; const out = { wires: [], parts: {}, peak: 0, n: N }; if (!R || !R.ok) return out;      /* 合闸过程不循环，要取得密一些 */
    const one = a => { const o = new Float64Array(N); for (let i = 0; i < N; i++) o[i] = a.length > 1 ? a[Math.floor(i / N * (tr ? a.length : 200))] : a[0] || 0; return o; };
    const up = {}, at = {}, find = k => { while (up[k] !== k) k = up[k]; return k; }, inj = {}, free = new Set();
    C.parts.forEach(p => Object.keys(GEO[p.k]).forEach(n => { const k = p.id + '.' + n, q = pin(p, n), s = q.x + ',' + q.y; up[k] = k; if (at[s]) up[k] = find(at[s]); else at[s] = k; }));
    let gnd = null; C.parts.forEach(p => { if (p.k !== 'GND') return; const k = find(p.id + '.1'); if (gnd == null) gnd = k; else if (k !== find(gnd)) up[k] = find(gnd); }); if (gnd) free.add(find(gnd));
    const put = (k, I, s) => { const r = find(k), a = inj[r] = inj[r] || new Float64Array(N); for (let i = 0; i < N; i++) a[i] += s * I[i]; };
    C.parts.forEach(p => {
      if (p.k === 'J' || p.k === 'GND') return; if (p.k in Sim.DIG) { Sim.OUTS[p.k].forEach(n => free.add(find(p.id + '.' + n))); if (p.k === 'T5') free.add(find(p.id + '.dis'));      /* 555 的放电脚也往里吸电流 */ return; } const I = out.parts[p.id] = one(R.waveI(p.id)); if (p.bad || p.hold) I.fill(0); if (p.k === 'V' || p.k === 'S') I.forEach((v, i) => { I[i] = -v; });      /* 求解器记的是电源往外送的电流 */
      if (p.k === 'OA') { free.add(find(p.id + '.o')); return; } if (p.k === 'PWR') { put(p.id + '.1', I, 1); return; }
      if (p.k === 'TR') { const q = out.parts[p.id + '~'] = one(R.waveI(p.id + '~')); put(p.id + '.1', q, -1); put(p.id + '.2', q, 1); put(p.id + '.3', I, 1); put(p.id + '.4', I, -1); return; }
      const [a, b] = p.k === 'NMOS' ? ['d', 's'] : p.k === 'NPN' || p.k === 'PNP' ? ['c', 'e'] : ['1', '2']; put(p.id + '.' + a, I, -1); put(p.id + '.' + b, I, 1); if (/NPN|PNP/.test(p.k)) { const B = one(R.waveB(p.id)); put(p.id + '.b', B, -1); put(p.id + '.e', B, 1); }
    });
    /* 每一片连在一起的线单独解 */
    const V = [...new Set(C.wires.flatMap(w => [find(w[0]), find(w[1])]))], seen = new Set(); C.wires.forEach((w, i) => { out.wires[i] = new Float64Array(N); });
    V.forEach(s => {
      if (seen.has(s)) return; const set = [s]; seen.add(s); for (let i = 0; i < set.length; i++) C.wires.forEach(w => { const a = find(w[0]), b = find(w[1]), o = a === set[i] ? b : b === set[i] ? a : null; if (o && !seen.has(o)) { seen.add(o); set.push(o); } });
      const m = set.length, ix = {}; set.forEach((k, i) => { ix[k] = i; }); const A = set.map(() => new Float64Array(m)), B = set.map(k => inj[k] ? inj[k].slice() : new Float64Array(N)), sink = set.filter(k => free.has(k));
      for (let t = 0; t < N; t++) { let r = 0; B.forEach(b => { r += b[t]; }); const to = sink.length ? sink : set; to.forEach(k => { B[ix[k]][t] -= r / to.length; }); }
      C.wires.forEach(w => { const a = ix[find(w[0])], b = ix[find(w[1])]; if (a == null || a === b) return; A[a][a]++; A[b][b]++; A[a][b]--; A[b][a]--; }); A[0].fill(0); A[0][0] = 1; B[0].fill(0);
      for (let c = 0; c < m; c++) { let p = c; for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]]; for (let r = 0; r < m; r++) { const f = r === c ? 0 : A[r][c] / A[c][c]; if (!f) continue; for (let k = c; k < m; k++) A[r][k] -= f * A[c][k]; for (let t = 0; t < N; t++) B[r][t] -= f * B[c][t]; } }
      C.wires.forEach((w, i) => { const a = ix[find(w[0])], b = ix[find(w[1])]; if (a == null || a === b) return; for (let t = 0; t < N; t++) out.wires[i][t] = B[a][t] / A[a][a] - B[b][t] / A[b][b]; });
    });
    [...out.wires, ...Object.values(out.parts)].forEach(I => I.forEach(x => { out.peak = Math.max(out.peak, Math.abs(x)); }));
    /* 接通电源的头一下可以比平时大几千倍。光点的快慢按那一下过去以后的电流来定，不然别的线都像没有电流 */
    out.ref = out.peak; if (tr && R.tr.start) { const k = Math.ceil(N * R.tr.k0 / (R.t.length - 1) + N * 0.45); out.ref = 0; [...out.wires, ...Object.values(out.parts)].forEach(I => { for (let i = k; i < N; i++) out.ref = Math.max(out.ref, Math.abs(I[i])); }); out.ref = Math.max(out.ref, out.peak * 1e-3); }
    return out;
  }

  const HAND = '<svg viewBox="0 0 48 56" width="48" height="56" aria-hidden="true"><path d="M17 4c3 0 5 2 5 5v14l14 3c4 1 6 4 5 8l-3 12c-1 4-4 6-8 6H20c-3 0-5-1-7-4L4 34c-2-3 1-7 5-5l3 3V9c0-3 2-5 5-5z" fill="#fff" stroke="#0b1424" stroke-width="2.6" stroke-linejoin="round"/></svg>';

  function mount(b) {
    const { wrap, svg } = b, cv = document.createElement('canvas'), cap = document.createElement('div'), hand = document.createElement('div'), x = cv.getContext('2d');
    cv.className = 'fx'; cap.className = 'fx-cap'; cap.hidden = true; hand.className = 'fx-hand'; hand.hidden = true; hand.innerHTML = `<i class="ring"></i><i class="ring two"></i><span class="finger">${HAND}</span><b></b>`; svg.after(cv); wrap.append(cap); document.body.append(hand);
    const say = hand.querySelector('b'); let W = 1, H = 1, dp = 1, ver = -1, flow = null, lines = [], caps = [], T = 0, dead = false, last = 0;
    const size = () => { W = wrap.clientWidth || 1; H = wrap.clientHeight || 1; dp = Math.min(2, devicePixelRatio || 1); cv.width = W * dp; cv.height = H * dp; }; const ro = new ResizeObserver(size); ro.observe(wrap); size();

    /* ---------- 镜头 ---------- */
    let cam = null, intro = null, eat = 0; const ease = u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    const move = (to, ms) => { if (calm || !ms) { b.setView(to); cam = null; return; } cam = { from: b.state().view, to, t: performance.now(), ms }; };
    function play(list, done) {
      const all = b.full(), end = () => { if (!intro) return; clearTimeout(intro.t); intro = null; cap.hidden = true; wrap.classList.remove('watch'); focus = null; move(all, 900); done(); };
      intro = { end }; wrap.classList.add('watch'); let i = 0; const near = q => { const p = b.at(q), w = Math.min(all.w, 13), h = w * all.h / all.w; return { x: p.x - w / 2, y: p.y - h / 2, w, h }; };
      b.setView(near(list[0].at)); const step = () => { const q = list[i++]; if (!q) return end(); if (i > 1) move(near(q.at), 1100); focus = q.at; cap.innerHTML = `<p>${q.t}</p><small>${$t('点一下跳过')}</small>`; cap.hidden = false; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in'); intro.t = setTimeout(step, i > 1 ? 3400 : 2900); }; step();
    }
    wrap.addEventListener('pointerdown', e => { if (intro) { e.stopPropagation(); e.preventDefault(); intro.end(); eat = Date.now(); } }, true);
    wrap.addEventListener('click', e => { if (Date.now() - eat < 600) { eat = 0; e.stopPropagation(); } }, true);      /* 跳过的那一下不算动手 */

    /* ---------- 手 ---------- */
    let aim = null, hx = null, hy = 0, focus = null, dim = 0;
    function where(q) { if (typeof q === 'object') { const p = b.client(q.x, q.y); return { x: p[0], y: p[1], r: 16 }; } if (q[0] === '.') { const e = document.querySelector(q); if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); let px = r.left + r.width / 2; if (e.type === 'range') px = r.left + 9 + (r.width - 18) * (e.value - e.min) / (e.max - e.min || 1); const row = (e.closest('.b-val') || e).getBoundingClientRect(); return { x: px, y: r.top + r.height / 2, up: r.top + r.height / 2 - row.top + 6, r: e.type === 'range' ? 16 : Math.min(40, r.width / 2) }; } const p = b.at(q); if (!p) return null; const c = b.client(p.x, p.y); return { x: c[0], y: c[1], r: q.includes('.') ? 15 : 34 }; }
    function point(q, t, o) { aim = q; hand.hidden = !q; hand.classList.toggle('doing', !!(o && o.doing)); if (!q) return; say.textContent = t || ''; say.hidden = !t; const p = where(q); if (p && hx == null) { hx = p.x; hy = p.y - 60; } place(1); }
    function place(a) { if (!aim) return; const p = where(aim); if (!p || p.y < 0 || p.y > innerHeight) { hand.style.visibility = 'hidden'; return; } hand.style.visibility = ''; hx += (p.x - hx) * a; hy += (p.y - hy) * a; hand.style.transform = `translate(${hx.toFixed(1)}px,${hy.toFixed(1)}px)`; hand.style.setProperty('--r', p.r + 'px'); if (p.up) hand.style.setProperty('--up', p.up.toFixed(0) + 'px');      /* 字框放到数值那一行的上面，不挡滑块 */ hand.classList.toggle('left', hx > innerWidth - 270); hand.classList.toggle('over', aim[0] === '.');
      /* 字框伸出屏幕就挪回来，同时放低一点，不压住手指 */
      if (say.hidden) return; const w = say.offsetWidth, l = hand.classList.contains('left') ? hx - 30 - w : hx + (hand.classList.contains('over') ? -20 : 46), d = Math.max(8 - l, Math.min(0, innerWidth - 8 - l - w)); say.style.transform = Math.abs(d) > 1 ? `translate(${d.toFixed(1)}px,${hand.classList.contains('over') ? 0 : 50}px)` : ''; }
    const tap = () => { hand.classList.remove('tap'); void hand.offsetWidth; hand.classList.add('tap'); };

    /* ---------- 光 ---------- */
    const glow = {}, bits = []; let win = null, tp = 0; const PLAY = 4.5, REST = 1.6;      /* 合闸过程放 4.5 秒，停 1.6 秒，再从头 */
    const trans = () => { const R = b.state().R; return R && R.ok && R.tr ? R : null; }, frac = () => calm ? 1 : clamp(tp / span(), 0, 1), span = () => { const z = trans(), T = z ? z.t[z.t.length - 1] : 0; return z && z.tr.loop && T >= 1 && T <= 20 ? T : PLAY; };      /* 555 自己闪的，慢的就按真的快慢放 */
    const lampOf = p => { const R = b.state().R, z = trans(); return b.shine(p, R, z ? Math.round(frac() * (z.t.length - 1)) : null); };
    function burst(px, py, n, c) { if (calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 80 + Math.random() * 340; bits.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0.6 + Math.random() * 0.8, c }); } }

    function draw(dt) {
      const s = b.state(), m = b.map(); if (!m) return; T += dt; const X = q => q.x * m.k + m.x, Y = q => q.y * m.k + m.y;
      if (cam) { const u = ease(clamp((performance.now() - cam.t) / cam.ms, 0, 1)), v = {}; for (const k of ['x', 'y', 'w', 'h']) v[k] = cam.from[k] + (cam.to[k] - cam.from[k]) * u; b.setView(v); if (u >= 1) cam = null; }
      if (s.ver !== ver) {      /* 电路变了：电流重算，光点的位置接着用，不跳 */
        ver = s.ver; flow = Flow(s.C, s.R); const sig = s.C.parts.map(p => p.id + p.v + p.on).join() + (b.once ? s.C.parts.map(p => [p.g, p.m, p.f0]).join() + s.C.wires.join() : s.C.wires.length); if (sig !== draw.sig) { draw.sig = sig; tp = 0; } const old = {}; lines.forEach(l => { old[l.key] = l.u; });
        lines = s.C.wires.map((w, i) => ({ key: w[0] + w[1], pts: s.paths[i], I: flow.wires[i] })).concat(s.C.parts.filter(p => p.k !== 'J' && p.k !== 'GND' && p.k !== 'PWR' && p.k !== 'OA' && p.k !== 'TR' && !(p.k in Sim.DIG)).flatMap(p => { const [a, c] = p.k === 'NMOS' ? ['d', 's'] : /NPN|PNP/.test(p.k) ? ['c', 'e'] : ['1', '2'], P = pin(p, a), Q = pin(p, c), I = flow.parts[p.id]; if (p.k !== 'C') return [{ key: p.id, pts: [P, Q], I, body: 1 }];
          /* 电容：两片极板之间是断开的。光点走到极板就停，从另一片极板重新出发 */
          const at = u => ({ x: P.x + (Q.x - P.x) * u, y: P.y + (Q.y - P.y) * u }); return [{ key: p.id + ':1', pts: [P, at(0.445)], I, body: 1 }, { key: p.id + ':2', pts: [at(0.555), Q], I, body: 1 }]; })).filter(l => l.I && l.pts);
        lines.forEach(l => { l.len = 0; for (let i = 1; i < l.pts.length; i++) l.len += Math.hypot(l.pts[i].x - l.pts[i - 1].x, l.pts[i].y - l.pts[i - 1].y); l.u = old[l.key] || 0; l.big = l.I.reduce((m, q) => Math.max(m, Math.abs(q)), 0); });
        /* 电容两端的电压，折成 −1 到 1：极板上画多少 + 和 − */
        caps = !s.R || !s.R.ok ? [] : s.C.parts.filter(p => p.k === 'C' && !p.bad && !p.hold).map(p => { const u = s.R.waveU(p.id), big = u.reduce((m, q) => Math.max(m, Math.abs(q)), 0); return { P: pin(p, '1'), Q: pin(p, '2'), u, big }; }).filter(q => q.big > 1e-6);
      }
      x.setTransform(dp, 0, 0, dp, 0, 0); x.clearRect(0, 0, W, H);
      const z = trans(); if (z) { if (!intro) tp += dt; if (z.tr.loop) { const k = span() / (z.t.length - 1), [a, c] = z.tr.loop; if (tp >= c * k) tp = a * k + (tp - c * k) % ((c - a) * k); } else if (tp > PLAY + REST && !b.once) tp = 0; if (ver !== draw.dv) { draw.dv = ver; b.was = {}; } b.digits(Math.round(frac() * (z.t.length - 1)));      /* 工坊里只放一遍，停在稳下来的样子 */ const done = frac() * (z.t.length - 1) > z.tr.k0; s.C.parts.forEach(p => { if (p.k !== 'SW') return; const e = svg.querySelector(`[data-p="${p.id}"]`); if (e) e.classList.toggle('on1', !!p.on === done); }); }

      /* 灯：亮度慢慢追上去，照亮周围一片 */
      x.globalCompositeOperation = 'lighter';
      s.C.parts.forEach(p => { if (p.k !== 'LED' && p.k !== 'BULB') return; const g = Math.pow(lampOf(p), b.tight ? 2 : 1), o = glow[p.id] == null ? g : glow[p.id]; glow[p.id] = o + (g - o) * Math.min(1, dt * (z ? 16 : 5)); let v = glow[p.id]; if (v < 0.35 && v > 0.02 && !calm && !z) v *= 0.72 + 0.28 * Math.sin(T * 9) * Math.sin(T * 23); const hot = s.R && s.R.hot && s.R.hot[p.id]; if (hot && !calm) v *= 0.8 + 0.2 * Math.sin(T * 40); const e = svg.querySelector(`[data-p="${p.id}"]`); if (e) e.style.setProperty('--g', v.toFixed(3)); const r = (b.tight ? 1.3 + (hot ? 4.4 : 2.6) * v : 2 + 9 * v) * m.k, G = x.createRadialGradient(X(p), Y(p), 0, X(p), Y(p), r); G.addColorStop(0, hot ? `rgba(255,120,70,${0.5 * v})` : `rgba(${p.hue || '255,205,90'},${0.42 * v})`); G.addColorStop(1, `rgba(${p.hue || '255,190,70'},0)`); x.fillStyle = G; x.fillRect(X(p) - r, Y(p) - r, 2 * r, 2 * r); });

      /* 电流：光点的速度跟着算出来的电流走；交流慢放成 3 秒一个周期 */
      const ac = !!(s.R && s.R.ok && s.R.f), ph = ac ? (T / 3) % 3 : 0, idx = z ? Math.min(flow.n - 1, Math.floor(frac() * flow.n)) : Math.floor((ph % 1) * 60), ref = ac || z ? flow.ref || 1 : Math.max(0.012, flow.peak); if (b.head) b.head(z ? frac() : ac ? ph / 3 : null);
      lines.forEach(l => {
        const I = l.I[idx], big = l.big; if (big < ref * 0.0012 || big < 2e-7) return; const v = I / big * Math.min(1.5, Math.sqrt(big / ref)) * (calm ? 0 : 7.5), gap = 1.5;      /* 同一根线上，快慢和电流成正比；大小电流的线之间压缩一下，小电流也看得见 */ l.u = (((l.u + v * dt) % gap) + gap) % gap;
        const near = 0.16 + 0.84 * Math.min(1, Math.sqrt(Math.abs(I) / ref)); x.fillStyle = `rgba(255,232,150,${near.toFixed(2)})`; let d = l.u, i = 1, base = 0; const r = clamp(m.k * 0.15, 2, 4.4);
        for (; d < l.len; d += gap) { let a = l.pts[i - 1], c = l.pts[i], L = Math.hypot(c.x - a.x, c.y - a.y); while (d > base + L && i < l.pts.length - 1) { base += L; i++; a = l.pts[i - 1]; c = l.pts[i]; L = Math.hypot(c.x - a.x, c.y - a.y); } const f = L ? (d - base) / L : 0, px = (a.x + (c.x - a.x) * f) * m.k + m.x, py = (a.y + (c.y - a.y) * f) * m.k + m.y; x.globalAlpha = 0.28; x.beginPath(); x.arc(px, py, r * 2.3, 0, 7); x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
      });
      x.globalCompositeOperation = 'source-over';

      /* 电容：电荷堆在极板上，一边 +，一边 −，堆多少看这一刻的电压 */
      caps.forEach(c => {
        const u = c.u, n = u.length, q = u[z ? Math.round(frac() * (n - 1)) : ac && n > 1 ? Math.floor((ph % 1) * 200) : 0] / c.big, a = Math.abs(q), dx = (c.Q.x - c.P.x) / 4, dy = (c.Q.y - c.P.y) / 4, mx = (c.P.x + c.Q.x) / 2, my = (c.P.y + c.Q.y) / 2, r = m.k * 0.17; if (a < 0.03) return;
        [-1, 1].forEach(s => [-0.42, 0.42, -0.86, 0.86].forEach((k, i) => { const al = clamp(2 * a - (i >> 1), 0, 1); if (al < 0.05) return; const X0 = (mx + dx * s * 0.62 - dy * k) * m.k + m.x, Y0 = (my + dy * s * 0.62 + dx * k) * m.k + m.y, plus = q * s < 0; x.globalAlpha = al; x.strokeStyle = plus ? '#ff9f6b' : '#7fd0ff'; x.lineWidth = Math.max(1.8, m.k * 0.1); x.beginPath(); x.moveTo(X0 - r, Y0); x.lineTo(X0 + r, Y0); if (plus) { x.moveTo(X0, Y0 - r); x.lineTo(X0, Y0 + r); } x.stroke(); })); x.globalAlpha = 1;
      });

      /* 喇叭：干净的声音是圆弧，刺耳的是锯齿 */
      s.C.parts.forEach(p => { if (p.k !== 'SPK' || !ac) return; const q = s.R.stat(s.R.waveU(p.id)), A = b.loud ? b.loud(s.R, s.C) : clamp(q.pp / 8, 0, 1), rough = b.rough ? b.rough(s.R, s.C) : q.thd > 0.03; if (A < 0.03) return; x.strokeStyle = rough ? '#ff7b6b' : '#ffd36b'; x.lineWidth = 2.6; for (let i = 0; i < 3; i++) { const u = calm ? (i + 1) / 4 : (T * (rough ? 1.5 : 0.7) + i / 3) % 1, r = (1.5 + u * 3.4) * m.k; x.globalAlpha = (1 - u) * (0.35 + 0.65 * A); x.beginPath(); for (let k = 0; k <= 26; k++) { const a = -0.75 + k / 26 * 1.5, z = rough ? r + (k % 2 ? 1 : -1) * m.k * 0.24 : r, px = X(p) + Math.cos(a) * z, py = Y(p) + Math.sin(a) * z; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } x.globalAlpha = 1; });

      /* 聚光：开场时别处压暗 */
      dim += ((focus ? 0.72 : 0) - dim) * Math.min(1, dt * 4); if (dim > 0.01) { const p = focus && b.at(focus); if (p) draw.c = p; const c = draw.c || { x: 0, y: 0 }, r = 4.6 * m.k, G = x.createRadialGradient(X(c), Y(c), r * 0.65, X(c), Y(c), r * 1.7); G.addColorStop(0, 'rgba(6,12,24,0)'); G.addColorStop(1, `rgba(6,12,24,${dim.toFixed(3)})`); x.fillStyle = G; x.fillRect(0, 0, W, H); }

      if (win) { win.t += dt; const p = b.at(win.at), r = win.t * Math.max(W, H) * 0.9, k = clamp(1 - win.t / 1.5, 0, 1); if (p) { const G = x.createRadialGradient(X(p), Y(p), r * 0.6, X(p), Y(p), r + 1); G.addColorStop(0, 'rgba(255,205,90,0)'); G.addColorStop(0.75, `rgba(255,205,90,${0.5 * k})`); G.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = G; x.fillRect(0, 0, W, H); } if (win.t > 1.6) win = null; }
      for (let i = bits.length; i--;) { const q = bits[i]; q.t -= dt; if (q.t <= 0) { bits.splice(i, 1); continue; } q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; x.globalAlpha = clamp(q.t * 2, 0, 1); x.fillStyle = q.c; x.beginPath(); x.arc(q.x, q.y, 2.6, 0, 7); x.fill(); } x.globalAlpha = 1;
      place(Math.min(1, dt * 7));
    }
    function loop(t) { if (dead) return; const dt = clamp((t - last) / 1000, 0, 0.1); last = t; if (!document.hidden) draw(dt); requestAnimationFrame(loop); } requestAnimationFrame(loop);
    return {
      point, tap, play, draw, again: () => { tp = 0; }, at: u => { tp = u * span(); }, skip: () => { if (intro) { intro.end(); cam = null; b.setView(b.full()); } }, busy: () => !!intro, g: id => glow[id], flow: () => flow,
      win: at => { const p = b.at(at), m = b.map(); win = calm ? null : { at, t: 0 }; if (p && m) burst(p.x * m.k + m.x, p.y * m.k + m.y, 70, '#ffd36b'); },
      end: () => { dead = true; ro.disconnect(); if (intro) clearTimeout(intro.t); hand.remove(); cv.remove(); cap.remove(); }
    };
  }
  window.FX = { mount, Flow };
})();
