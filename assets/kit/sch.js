/* 课程公共框架 · 电路图（模拟电路和逻辑电路共用）。
   画图即接线：元件和导线画在格子上，哪些端点连在一起由图自己认出来，不用另写网表；
   模拟电路交给 Net 求解，逻辑电路在这里直接推演。导线颜色 = 电位（逻辑图：红 = 1，黑 = 0），小圆点 = 电流。
   三种画法随时切换：国内（方框电阻、+ − 号）、德国（方框、箭头表示电压）、英美（锯齿电阻、特定外形的门）。
   写法见 docs/courses/kit.md。 */
var Sch = (function () {
  const G = 20, STD = { cn: '国内', de: '德国', us: '英美' };
  let std = null; try { std = localStorage.getItem('kit.std'); } catch (e) { } if (!STD[std]) std = { zh: 'cn', en: 'us', de: 'de' }[I18N.lang] || 'us';
  const all = new Set(), key = (x, y) => Math.round(x * 100) + ',' + Math.round(y * 100);
  const setStd = s => { std = s; try { localStorage.setItem('kit.std', s); } catch (e) { } all.forEach(S => S.el.isConnected ? S.draw() : all.delete(S)); };
  const n1 = v => +(v * G).toFixed(2);

  /* ---------- 小工具：SVG 片段 ---------- */
  const ln = (pts, cls) => `<polyline class="${cls || 'pb'}" points="${pts.map(p => n1(p[0]) + ',' + n1(p[1])).join(' ')}"/>`;
  const pg = (pts, cls) => `<polygon class="${cls || 'pw'}" points="${pts.map(p => n1(p[0]) + ',' + n1(p[1])).join(' ')}"/>`;
  const rc = (x, y, w, h, cls, r) => `<rect class="${cls || 'pw'}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r || 0}"/>`;
  const ci = (x, y, r, cls) => `<circle class="${cls || 'pw'}" cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}"/>`;
  const upr = (p, x, y) => `transform="rotate(${-p._deg} ${n1(x)} ${n1(y || 0)})"`;
  const xml = s => String(s).replace(/&(?![a-z#0-9]+;)/g, '&amp;').replace(/</g, '&lt;');
  function tspans(s) {
    let out = ''; const walk = (t, ov) => KIT.seg(t).forEach(([k, v]) => {
      const o = ov ? ' text-decoration="overline"' : '';
      if (k === 'ov') walk(v, true);
      else if (k) out += `<tspan font-size="72%" dy="${k === 'sub' ? 4 : -5}"${o}>${xml(v)}</tspan><tspan dy="${k === 'sub' ? -4 : 5}">\u200b</tspan>`;
      else out += `<tspan${o}>${xml(v)}</tspan>`;
    });
    walk(String(s), false); return out;
  }
  const tx = (x, y, s, anchor, cls, extra) => s == null || s === '' ? '' : `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor || 'middle'}" dominant-baseline="central" class="${cls || ''}" ${extra || ''}>${tspans($t(s))}</text>`;
  const head = (x, y, ang, cls, s) => { s = s || 0.42; const c = Math.cos(ang), q = Math.sin(ang), P = (u, v) => [x + u * c - v * q, y + u * q + v * c]; return pg([P(0, 0), P(-s, s * 0.42), P(-s, -s * 0.42)], cls + ' ah'); };

  /* ---------- 两端元件：在自己的坐标里从左画到右，中心在原点；返回 [半长, 图形] ---------- */
  const src = (p, us, inner) => [1, ci(0, 0, 1) + (us ? inner.us : inner.iec)];
  const diamond = pg([[-1.15, 0], [0, -0.95], [1.15, 0], [0, 0.95]]);
  const TWO = {
    R: (p, us) => us ? [1.3, ln([[-1.3, 0], [-1.08, -0.45], [-0.65, 0.45], [-0.22, -0.45], [0.22, 0.45], [0.65, -0.45], [1.08, 0.45], [1.3, 0]])] : [1.25, rc(-1.25, -0.42, 2.5, 0.84)],
    RV: (p, us) => { const r = TWO.R(p, us); return [r[0], r[1] + ln([[-1, 0.95], [0.95, -0.9]]) + head(1, -0.95, Math.atan2(-1.85, 1.95), 'pf')]; },
    Z: () => [1.25, rc(-1.25, -0.42, 2.5, 0.84)],
    F: () => [1, rc(-1, -0.32, 2, 0.64) + ln([[-1, 0], [1, 0]])],
    L: () => [1.3, `<path class="pb" d="M${n1(-1.3)} 0 ${[0, 1, 2, 3].map(() => `a${n1(0.325)} ${n1(0.36)} 0 0 1 ${n1(0.65)} 0`).join(' ')}"/>`],
    C: p => [0.2, ln([[-0.2, -0.75], [-0.2, 0.75]]) + (p.pol ? `<path class="pb" d="M${n1(0.42)} ${n1(-0.75)} Q${n1(0)} 0 ${n1(0.42)} ${n1(0.75)}"/>` : ln([[0.2, -0.75], [0.2, 0.75]])) + (p.pol ? tx(-0.6, -0.55, '+') : '')],
    V: (p, us) => src(p, us, { iec: ln([[-1, 0], [1, 0]]), us: tx(-0.52, 0, '+', '', '', upr(p, -0.52)) + tx(0.52, 0, '−', '', '', upr(p, 0.52)) }),
    AC: (p, us) => [1, ci(0, 0, 1) + `<path class="pb" ${upr(p, 0)} d="` + (p.wf === 'sq' ? `M${n1(-0.6)} ${n1(0.32)} v${n1(-0.64)} h${n1(0.6)} v${n1(0.64)} h${n1(0.6)} v${n1(-0.64)}` : `M${n1(-0.55)} 0 q${n1(0.275)} ${n1(-0.75)} ${n1(0.55)} 0 t${n1(0.55)} 0`) + '"/>'],   /* wf: 'sq' 画方波，不写是正弦 */
    I: (p, us) => src(p, us, { iec: ln([[0, -1], [0, 1]]), us: ln([[-0.6, 0], [0.35, 0]]) + head(0.65, 0, 0, 'pf') }),
    B: () => [0.18, ln([[-0.18, -0.85], [-0.18, 0.85]]) + `<line class="pb" style="stroke-width:4" x1="${n1(0.18)}" x2="${n1(0.18)}" y1="${n1(-0.42)}" y2="${n1(0.42)}"/>`],
    E: (p, us) => [1.15, diamond + (us ? tx(-0.55, 0, '+', '', '', upr(p, -0.55)) + tx(0.55, 0, '−', '', '', upr(p, 0.55)) : ln([[-1.15, 0], [1.15, 0]]))],
    G: (p, us) => [1.15, diamond + (us ? ln([[-0.65, 0], [0.4, 0]]) + head(0.7, 0, 0, 'pf') : ln([[0, -0.95], [0, 0.95]]))],
    D: () => [0.5, pg([[-0.5, -0.55], [-0.5, 0.55], [0.5, 0]]) + ln([[0.5, -0.55], [0.5, 0.55]])],
    LED: p => [0.5, TWO.D(p)[1] + [0.05, 0.5].map(d => ln([[d - 0.1, -0.75], [d + 0.3, -1.2]]) + head(d + 0.38, -1.3, Math.atan2(-0.55, 0.48), 'pf', 0.3)).join('')],
    ZD: p => [0.5, pg([[-0.5, -0.55], [-0.5, 0.55], [0.5, 0]]) + ln([[0.25, -0.55], [0.5, -0.55], [0.5, 0.55], [0.75, 0.55]])],
    X: p => [0.9, `<circle class="pw lamp" cx="0" cy="0" r="${n1(0.9)}"/>` + ln([[-0.64, -0.64], [0.64, 0.64]]) + ln([[-0.64, 0.64], [0.64, -0.64]])],
    MO: p => [0.9, ci(0, 0, 0.9) + tx(0, 0, 'M', '', '', upr(p, 0))],
    A: p => [0.9, ci(0, 0, 0.9) + tx(0, 0, 'A', '', '', upr(p, 0))],
    VM: p => [0.9, ci(0, 0, 0.9) + tx(0, 0, 'V', '', '', upr(p, 0))],
    W: p => [0.9, ci(0, 0, 0.9) + tx(0, 0, 'W', '', '', upr(p, 0))],
    S: p => [1, ci(-1, 0, 0.12, 'pf') + ci(1, 0, 0.12, 'pf') + (p.on ? ln([[-1, 0], [1, -0.05]]) : ln([[-1, 0], [0.75, -0.95]])) + `<rect x="${n1(-1.2)}" y="${n1(-1.1)}" width="${n1(2.4)}" height="${n1(1.6)}" fill="transparent"/>`],
    O: () => [0, '']                                   /* 断开的端口：只画两个小圆圈 */
  };
  const SOLVE = { R: 'R', RV: 'R', X: 'R', MO: 'R', F: 'A', L: 'L', C: 'C', V: 'V', AC: 'V', B: 'V', I: 'I', E: 'E', G: 'G', D: 'D', LED: 'D', S: 'S', A: 'A', VM: 'VM', W: 'A', Z: 'R' };

  /* ---------- 逻辑门 ---------- */
  const NOTB = { NAND: 1, NOR: 1, XNOR: 1, NOT: 1 }, BASE = { NAND: 'AND', NOR: 'OR', XNOR: 'XOR', NOT: 'BUF', TRI: 'BUF' }, IEC = { AND: '&', OR: '≥1', XOR: '=1', BUF: '1' };
  const inY = (n, i) => (i - (n - 1) / 2) * (n === 2 ? 2 : 1);
  const EVAL = {
    AND: a => a.some(v => v === 0) ? 0 : a.every(v => v === 1) ? 1 : 'x', OR: a => a.some(v => v === 1) ? 1 : a.every(v => v === 0) ? 0 : 'x',
    XOR: a => a.some(v => v !== 0 && v !== 1) ? 'x' : a.reduce((s, v) => s ^ v, 0), BUF: a => a[0] === 0 || a[0] === 1 ? a[0] : 'x'
  };
  const inv = v => v === 0 ? 1 : v === 1 ? 0 : v;
  const isGate = k => k in NOTB || k in BASE || k in IEC;
  function gate(p, x, y) {
    const n = p.k === 'NOT' || p.k === 'BUF' || p.k === 'TRI' ? 1 : p.n || 2, b = BASE[p.k] || p.k, nb = NOTB[p.k], h = Math.max(1.5, (n === 2 ? 2 : n - 1) / 2 + 0.6), us = std === 'us';
    const x0 = x + 1, x1 = b === 'BUF' ? x + 3 : x + 3.7, bx = nb ? x1 + 0.5 : x1; let s = '';
    for (let i = 0; i < n; i++) { const yy = y + inY(n, i); s += ln([[x, yy], [us && b !== 'AND' && b !== 'BUF' ? x0 + 0.42 * (1 - Math.pow((yy - y) / h, 2)) - (b === 'XOR' ? 0.35 : 0) : x0, yy]]); }
    s += ln([[bx, y], [x + 5, y]]);
    if (us) {
      const Y = v => n1(y + v), X = v => n1(v), r = h;
      if (b === 'AND') s += `<path class="pw" d="M${X(x0)} ${Y(-r)} H${X(x1 - 1.35)} A${n1(1.35)} ${n1(r)} 0 0 1 ${X(x1 - 1.35)} ${Y(r)} H${X(x0)} Z"/>`;
      else if (b === 'BUF') s += pg([[x0, y - 1], [x0, y + 1], [x1, y]]);
      else { s += `<path class="pw" d="M${X(x0)} ${Y(-r)} Q${X(x0 + 1.9)} ${Y(-r)} ${X(x1)} ${Y(0)} Q${X(x0 + 1.9)} ${Y(r)} ${X(x0)} ${Y(r)} Q${X(x0 + 0.84)} ${Y(0)} ${X(x0)} ${Y(-r)} Z"/>`; if (b === 'XOR') s += `<path class="pb" d="M${X(x0 - 0.38)} ${Y(-r)} Q${X(x0 + 0.46)} ${Y(0)} ${X(x0 - 0.38)} ${Y(r)}"/>`; }
    } else s += rc(x0, y - h, x1 - x0, 2 * h) + tx((x0 + x1) / 2, y - h + 0.75, IEC[b], '', 'gt0');
    if (nb) s += ci(x1 + 0.25, y, 0.25);
    if (p.k === 'TRI') { s += ln([[x + 2, y + 2], [x + 2, y + (us ? 0.5 : h)]]); if (!us) s += tx(x + 2, y + h - 0.45, 'EN', '', 'sm'); }
    return { s, box: [x0, y - h, x1 - x0 + (nb ? 0.5 : 0), 2 * h], lab: [(x0 + x1) / 2, y - h - 0.5] };
  }
  const BJT = p => p.k === 'NPN' || p.k === 'PNP';
  const pinName = q => String(q).replace(/^[>~!]+/, '');

  /* ---------- 元件的引脚位置 ---------- */
  function pinsOf(p) {
    const [x, y] = p.at, P = {};
    if (TWO[p.k]) { P.a = [p.at[0], p.at[1]]; P.b = [p.at[2], p.at[3]]; return P; }
    if (isGate(p.k)) { const n = ['NOT', 'BUF', 'TRI'].includes(p.k) ? 1 : p.n || 2; for (let i = 0; i < n; i++) P[i + 1] = [x, y + inY(n, i)]; P.q = [x + 5, y]; if (p.k === 'TRI') P.en = [x + 2, y + 2]; return P; }
    switch (p.k) {
      case 'OP': { const t = p.np ? 1 : -1; P.n = [x, y + t]; P.p = [x, y - t]; P.o = [x + 5, y]; return P; }
      case 'NM': case 'PM': { const X = p.m ? x - 2 : x + 2; P.g = [x, y]; P.d = [X, y + (p.k === 'NM' ? -2 : 2)]; P.s = [X, y + (p.k === 'NM' ? 2 : -2)]; return P; }
      case 'NPN': case 'PNP': { const X = p.m ? x - 2 : x + 2, u = p.k === 'NPN' ? 1 : -1; P.b = [x, y]; P.c = [X, y - 2 * u]; P.e = [X, y + 2 * u]; return P; }
      case 'TR': { const h = p.h || 4; P.a = [x, y]; P.b = [x, y + h]; P.c = [x + 4, y]; P.d = [x + 4, y + h]; return P; }
      case 'IN': case 'CLK': case 'HI': case 'LO': P.q = [x, y]; return P;
      case 'OUT': P[1] = [x, y]; return P;
      case 'SEG': 'abcdefg'.split('').forEach((c, i) => P[c] = [x, y + 1 + i]); return P;
      case 'BOX': {
        const s = p.ps || 1, w = p.w || 5, h = boxH(p), put = (l, f) => (l || []).forEach((q, i) => { if (q) P[pinName(q)] = f(i); });
        put(p.l, i => [x - 1, y + (i + 1) * s]); put(p.r, i => [x + w + 1, y + (i + 1) * s]); put(p.t, i => [x + (i + 1) * s, y - 1]); put(p.b, i => [x + (i + 1) * s, y + h + 1]); return P;
      }
    }
    return P;
  }
  const boxH = p => p.h || (Math.max((p.l || []).length, (p.r || []).length, 1) + 1) * (p.ps || 1);

  /* ---------- 组件 ---------- */
  function make(el, spec) {
    const host = document.createElement('div'); host.className = 'schx'; el.appendChild(host);
    const S = host.sch = { el: host, spec, by: {}, V: {}, I: {}, on: null, solved: null, phase: 0, hl: [], state: {} };
    const parts = spec.parts.map(p => ({ ...p })); parts.forEach((p, i) => {
      p.id = p.id || '_' + i; S.by[p.id] = p;
      if (p.ff && !p.l) { p.l = { D: ['D', '>C'], DL: ['D', 'C'], T: ['T', '>C'], JK: ['J', '>C', 'K'], SR: ['S', '>C', 'R'], SRL: ['S', 'R'] }[p.ff].map(q => p.edge === 'f' && q[0] === '>' ? '~' + q : q); p.r = p.r || (p.ff === 'JK' || p.ff === 'SR' ? ['Q', '', 'Qn'] : ['Q', 'Qn']); p.w = p.w || 4; }
    });
    const logic = spec.logic != null ? spec.logic : parts.some(p => isGate(p.k) || ['IN', 'OUT', 'BOX', 'CLK', 'SEG'].includes(p.k));
    let edges = [], net = {}, dots = [], comp = 0, pinAt = {}, wireEls = [], dotEls = [], valEls = {}, segs = [], g0 = 0;

    /* 连接关系：把导线在所有端点处切开，连在一起的点归为同一个节点 */
    const pt = q => { if (Array.isArray(q)) return q; const [id, pin] = String(q).split('.'), p = S.by[id]; if (!p) throw new Error('Sch: no part ' + id); const P = pinsOf(p), k = pin == null ? ('q' in P ? 'q' : '1' in P ? '1' : 'a') : pin; if (!P[k]) throw new Error('Sch: ' + id + ' has no pin ' + pin); return P[k]; };
    const route = w => {                                   /* ['g1.q', 8, 'g2.1']：数字 = 竖线所在的 x；不对齐的两点之间自动走"横–竖–横" */
      const out = []; let bend = null;
      w.forEach(q => {
        if (typeof q === 'number') { bend = q; return; }
        const b = pt(q), a = out[out.length - 1];
        if (a && (bend != null || (a[0] !== b[0] && a[1] !== b[1]))) { const m = bend != null ? bend : (a[0] + b[0]) / 2; out.push([m, a[1]], [m, b[1]]); }
        out.push(b); bend = null;
      });
      return out.filter((q, i) => !i || q[0] !== out[i - 1][0] || q[1] !== out[i - 1][1]);
    };
    function connect() {
      pinAt = {}; const pts = new Map(), add = q => { const k = key(q[0], q[1]); if (!pts.has(k)) pts.set(k, q); return k; };
      parts.forEach(p => { const P = pinsOf(p); pinAt[p.id] = {}; for (const k in P) pinAt[p.id][k] = add(P[k]); });
      const raw = []; (spec.wires || []).forEach(w => { const r = route(w); r.forEach(add); for (let i = 1; i < r.length; i++) raw.push([r[i - 1], r[i]]); });
      (spec.gnd || []).forEach(add);
      edges = [];
      raw.forEach(([a, b]) => {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]), on = [];
        pts.forEach((q, k) => { const t = ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (L * L); if (t < -1e-6 || t > 1 + 1e-6) return; if (Math.hypot(a[0] + t * (b[0] - a[0]) - q[0], a[1] + t * (b[1] - a[1]) - q[1]) < 0.01) on.push([t, k, q]); });
        on.sort((u, v) => u[0] - v[0]);
        for (let i = 1; i < on.length; i++) { const k1 = on[i - 1][1], k2 = on[i][1]; if (k1 !== k2 && !edges.some(e => (e.k1 === k1 && e.k2 === k2) || (e.k1 === k2 && e.k2 === k1))) edges.push({ a: on[i - 1][2], b: on[i][2], k1, k2, L: Math.hypot(on[i][2][0] - on[i - 1][2][0], on[i][2][1] - on[i - 1][2][1]) }); }
      });
      const up = {}, find = k => up[k] === k ? k : (up[k] = find(up[k])); pts.forEach((q, k) => up[k] = k); edges.forEach(e => up[find(e.k1)] = find(e.k2));
      const names = {}, forced = {}; (spec.nodes || []).forEach(([nm, x, y]) => { const k = key(x, y); if (pts.has(k)) forced[find(k)] = nm; });
      const gr = (spec.gnd || []).map(q => find(key(q[0], q[1]))), srcP = parts.find(p => ['V', 'AC', 'B', 'I'].includes(p.k));
      gr.forEach(k => forced[k] = '0'); if (!gr.length && !logic && srcP) forced[find(pinAt[srcP.id].b)] = '0';
      if (logic) { const cnt = {}; parts.forEach(p => { for (const k in pinAt[p.id]) cnt[find(pinAt[p.id][k])] = (cnt[find(pinAt[p.id][k])] || 0) + 1; }); parts.forEach(p => { if (p.nc || p.k === 'IN' || p.k === 'CLK') return; for (const k in pinAt[p.id]) { const out = k === 'q' || (p.r || []).some(q => pinName(q) === k); if (!out && cnt[find(pinAt[p.id][k])] < 2) console.warn('Sch: ' + p.id + '.' + k + ' is not connected'); } }); }
      comp = 0; net = {}; pts.forEach((q, k) => { const r = find(k); if (!(r in names)) names[r] = forced[r] || 'n' + (++comp); net[k] = names[r]; });
      const deg = {}; edges.forEach(e => { deg[e.k1] = (deg[e.k1] || 0) + 1; deg[e.k2] = (deg[e.k2] || 0) + 1; }); parts.forEach(p => { for (const k in pinAt[p.id]) deg[pinAt[p.id][k]] = (deg[pinAt[p.id][k]] || 0) + 1; });
      /* 悬空端：只连着一样东西、又不是接地的点。只给检查工具用，页面上不显示 */
      const gk = new Set((spec.gnd || []).map(q => key(q[0], q[1]))), own = {}; parts.forEach(p => { for (const k in pinAt[p.id]) own[pinAt[p.id][k]] = p; });
      S.loose = []; pts.forEach((q, k) => { const p = own[k]; if ((deg[k] || 0) < 2 && !gk.has(k) && !(p && (p.nc || p.k === 'BOX' || p.k === 'SEG' || p.k === 'O' || isGate(p.k) || p.k === 'IN' || p.k === 'CLK'))) S.loose.push({ at: q, part: p ? p.id : '' }); });
      dots = []; pts.forEach((q, k) => { if (deg[k] > 2 && edges.some(e => e.k1 === k || e.k2 === k)) dots.push([q, k]); });
      const stub = {}; S.loose.forEach(l => { if (!l.part) stub[key(l.at[0], l.at[1])] = l.at; });
      S.spur = []; dots.forEach(([q, k]) => { if (deg[k] === 3) edges.forEach(e => { const o = e.k1 === k ? e.k2 : e.k2 === k ? e.k1 : null; if (o && stub[o]) S.spur.push({ at: q, end: stub[o] }); }); });
      /* 每段导线的电流：在每个节点的导线树上，从叶子往根部累加 */
      const adj = {}; edges.forEach((e, i) => { (adj[e.k1] = adj[e.k1] || []).push([i, e.k2]); (adj[e.k2] = adj[e.k2] || []).push([i, e.k1]); });
      const seen = {}; segs = []; pts.forEach((q, k) => { if (seen[k] || !adj[k]) return; seen[k] = 1; const order = [k], par = {}; for (let h = 0; h < order.length; h++) adj[order[h]].forEach(([i, o]) => { if (!seen[o]) { seen[o] = 1; par[o] = [i, order[h]]; order.push(o); } }); segs.push({ order, par }); });
    }
    const nodeOf = (id, pin) => net[pinAt[id][pin]];
    S.node = q => Array.isArray(q) ? net[key(q[0], q[1])] : nodeOf(...String(q).split('.'));

    /* ---------- 模拟电路：由图生成网表 ---------- */
    S.netlist = () => {
      const out = [];
      parts.forEach(p => {
        if (p.k === 'O') return;
        if (p.k === 'OP') { out.push({ id: p.id, k: 'O', p: nodeOf(p.id, 'p'), n: nodeOf(p.id, 'n'), o: nodeOf(p.id, 'o') }); return; }
        if (p.k === 'NM' || p.k === 'PM') { out.push({ id: p.id, k: p.k, g: nodeOf(p.id, 'g'), d: nodeOf(p.id, 'd'), s: nodeOf(p.id, 's'), vt: p.vt, r: p.r }); return; }
        if (BJT(p)) { out.push({ id: p.id, k: p.k, b: nodeOf(p.id, 'b'), c: nodeOf(p.id, 'c'), e: nodeOf(p.id, 'e'), beta: p.beta, ube: p.ube, uces: p.uces, rbe: p.rbe, rce: p.rce }); return; }
        if (p.k === 'ZD') { if (p.vz) out.push({ id: p.id, k: 'ZD', a: nodeOf(p.id, 'a'), b: nodeOf(p.id, 'b'), vz: p.vz, vf: p.vf, r: p.r }); return; }
        if (p.k === 'TR') { const n = { id: p.id, a: nodeOf(p.id, 'a'), b: nodeOf(p.id, 'b'), c: nodeOf(p.id, 'c'), d: nodeOf(p.id, 'd') }; if (p.dot === '-') [n.c, n.d] = [n.d, n.c]; out.push(p.L1 ? { ...n, k: 'M', L1: p.L1, L2: p.L2, M: p.M } : { ...n, k: 'T', v: p.v }); return; }
        const k = SOLVE[p.k]; if (!k) return;
        const q = { ...p, k: p.ctl || (p.k === 'Z' && typeof p.v === 'object' ? 'Z' : k), a: nodeOf(p.id, 'a'), b: nodeOf(p.id, 'b') }; ['at', 'l', 'u', 'i', 'c', 'd', 'n', 'p', 'o', 's', 'g'].forEach(f => delete q[f]);
        if (p.k === 'LED' && q.vf == null) q.vf = 2;
        if (p.of && 'EG'.includes(q.k)) { q.c = nodeOf(p.of, 'a'); q.d = nodeOf(p.of, 'b'); }
        out.push(q);
      });
      return out;
    };
    const take = r => {
      S.solved = r; S.V = {}; S.I = {}; if (!r.ok) return S;
      Object.values(net).forEach(k => { const v = k === '0' ? 0 : r.v(k); S.V[k] = typeof v === 'object' ? v.m : v; });
      const mag = i => typeof i === 'object' ? i.m : i;
      parts.forEach(p => { if (SOLVE[p.k] || p.k === 'NM' || p.k === 'PM' || BJT(p) || (p.k === 'ZD' && p.vz)) S.I[p.id] = mag(r.i(p.id)); if (BJT(p)) S.I[p.id + '.b'] = mag(r.i(p.id, 'b')); });
      return S;
    };
    S.solve = () => { take(Net.dc(S.netlist())); S.paint(); return S.solved; };
    S.solveAC = w => { take(Net.ac(S.netlist(), w)); S.paint(); return S.solved; };
    S.tran = t0 => { const sim = Net.tran(S.netlist(), t0), st = sim.step; sim.step = h => { st(h); return sim; }; sim.show = () => { take({ ok: true, v: sim.v, i: sim.i, u: sim.u }); S.paint(); return sim; }; return sim; };
    /* 直接给数（瞬时值动画等）：show({ V: { 节点: 伏 }, I: { 元件: 安 } }) */
    S.show = o => { Object.assign(S.V, o.V || {}); Object.assign(S.I, o.I || {}); S.paint(); return S; };

    /* ---------- 逻辑电路 ---------- */
    const rd = (id, pin) => { const v = S.V[nodeOf(id, pin)]; return v === undefined ? 'x' : v; };
    function propagate() {
      for (let pass = 0; pass < 80; pass++) {
        const out = {}, put = (n, v) => { if (v === 'z') { if (!(n in out)) out[n] = 'z'; } else if (!(n in out) || out[n] === 'z') out[n] = v; else if (out[n] !== v) out[n] = 'x'; };
        parts.forEach(p => {
          if (p.k === 'IN' || p.k === 'CLK') put(nodeOf(p.id, 'q'), p.v ? 1 : 0); else if (p.k === 'HI') put(nodeOf(p.id, 'q'), 1); else if (p.k === 'LO') put(nodeOf(p.id, 'q'), 0);
          else if (isGate(p.k)) { const n = Object.keys(pinAt[p.id]).filter(k => +k).map(k => rd(p.id, k)).map(v => v === 'z' ? (p.pull != null ? p.pull : 'x') : v); let v = EVAL[BASE[p.k] || p.k](n); if (NOTB[p.k]) v = inv(v); if (p.k === 'TRI' && rd(p.id, 'en') !== 1) v = 'z'; put(nodeOf(p.id, 'q'), v); }
          else if (p.k === 'BOX' && p.f) { const o = p.f(inputs(p), S.state[p.id] = S.state[p.id] || { ...p.st0 }, p) || {}; for (const k in o) if (pinAt[p.id][k]) put(nodeOf(p.id, k), o[k] === true ? 1 : o[k] === false ? 0 : o[k]); }
          else if (p.k === 'BOX' && p.ff) { const q = S.state[p.id].q; if (pinAt[p.id].Q) put(nodeOf(p.id, 'Q'), q); if (pinAt[p.id].Qn) put(nodeOf(p.id, 'Qn'), inv(q)); }
        });
        let same = true; for (const k in out) if (S.V[k] !== out[k]) { S.V[k] = out[k]; same = false; }
        if (same) return true;
      }
      return false;                                        /* 在振荡（例如反相器首尾相接） */
    }
    const inputs = p => { const o = {}; ['l', 't', 'b', 'r'].forEach(s => (p[s] || []).forEach(q => { if (q) o[pinName(q)] = rd(p.id, pinName(q)); })); return o; };
    /* 时序方框（计数器、寄存器……）：BOX 加 seq: (输入, 状态) => 新状态，在引脚 C 的边沿执行（edge: 'f' 下降沿）；
       clr: (输入, 状态) => 新状态或 undefined，异步清零、置数；f: (输入, 状态) => 输出；st0: 初始状态。所有时钟边沿同时动作，不会串着跑 */
    /* 触发器 / 锁存器：BOX 加 ff: 'D' | 'T' | 'JK' | 'SR' | 'DL'（电平锁存）| 'SRL'，edge: 'r' 上升沿 | 'f' 下降沿；引脚名 D T J K S R C Q Qn，异步 RD SD（高有效，写 ~RD 为低有效） */
    function clockFFs() {
      const next = [], seqs = []; parts.forEach(p => {
        if (p.seq) { const s = S.state[p.id] = S.state[p.id] || { ...p.st0 }, i = inputs(p), c = i.C, edge = p.edge === 'f' ? s.c === 1 && c === 0 : s.c === 0 && c === 1, a = p.clr && p.clr(i, s), nx = a || (edge ? p.seq(i, s) : null); s.c = c; if (nx && Object.keys(nx).some(k => nx[k] !== s[k])) seqs.push([s, nx]); return; }
        if (!p.ff) return; const s = S.state[p.id], i = inputs(p), low = q => (p.l || []).concat(p.t || [], p.b || []).some(x => String(x).includes('~' + q)), act = q => q in i && i[q] === (low(q) ? 0 : 1);
        const c = i.C, edge = p.edge === 'f' ? s.c === 1 && c === 0 : s.c === 0 && c === 1; let q = s.q;
        const fn = { D: () => i.D, DL: () => i.D, T: () => i.T === undefined || i.T === 1 ? inv(q) : q, JK: () => i.J && i.K ? inv(q) : i.J ? 1 : i.K ? 0 : q, SR: () => i.S && i.R ? 'x' : i.S ? 1 : i.R ? 0 : q, SRL: () => i.S && i.R ? 'x' : i.S ? 1 : i.R ? 0 : q }[p.ff];
        if (p.ff === 'DL' ? c === 1 : p.ff === 'SRL' ? c === undefined || c === 1 : edge) q = fn();
        if (act('RD')) q = 0; else if (act('SD')) q = 1; s.c = c; if (q !== s.q) next.push([s, q]);
      });
      next.forEach(([s, q]) => s.q = q); seqs.forEach(([s, nx]) => Object.assign(s, nx, { c: s.c })); return next.length + seqs.length > 0;
    }
    S.eval = () => { let ok = propagate(); for (let k = 0; k < 40 && clockFFs(); k++) ok = propagate(); S.stable = ok; S.paint(); return S; };
    /* 置输入：set({ A: 1, CLK: 0 })；pulse('CLK') 走一个完整时钟 */
    S.set = o => { let re = false; for (const k in o) { const p = S.by[k]; if (p.k === 'IN' || p.k === 'CLK') p.v = o[k] ? 1 : 0; else if (p.k === 'S') { re = re || p.on !== !!o[k]; p.on = !!o[k]; } else p.v = o[k]; } if (logic) return S.eval(); if (re) S.draw(); return S; };
    S.pulse = id => S.set({ [id]: 1 }).set({ [id]: 0 });
    S.q = q => { const [id, pin] = String(q).split('.'); const P = pinAt[id]; return S.V[net[P[pin || ('q' in P ? 'q' : '1' in P ? '1' : 'Q')]]]; };
    S.reset = v => { parts.forEach(p => { if (p.ff) S.state[p.id] = { q: v == null ? p.q0 || 0 : v, c: undefined }; else if (p.seq) S.state[p.id] = { ...p.st0 }; else delete S.state[p.id]; }); S.V = logic ? {} : S.V; if (logic) S.eval(); return S; };

    /* ---------- 画 ---------- */
    const flows = [];
    function drawTwo(p) {
      const [x1, y1, x2, y2] = p.at, L = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1), deg = ang * 180 / Math.PI, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, vert = Math.abs(y2 - y1) > Math.abs(x2 - x1), us = std === 'us';
      p._deg = deg;
      const [hw, body] = TWO[p.k](p, us);
      let s = p.k === 'O' ? ci(x1, y1, 0.17) + ci(x2, y2, 0.17) : `<g transform="translate(${n1(cx)} ${n1(cy)}) rotate(${deg.toFixed(2)})">${ln([[-L / 2, 0], [-hw, 0]])}${ln([[hw, 0], [L / 2, 0]])}${body}</g>`;
      /* 名称、数值在一侧，参考电压在另一侧；side: -1 换边 */
      const big = { V: 1.25, AC: 1.25, I: 1.25, E: 1.2, G: 1.2, X: 1.15, MO: 1.15, A: 1.15, VM: 1.15, W: 1.15, S: 1.2, C: 1, B: 1.05, LED: 1.5 }[p.k] || 0.75, sd = p.side || 1;
      const bw = Math.min(big - 0.25, 1); const val = p.txt != null ? p.txt : '', two = p.l != null && val !== '' && vert;
      if (vert) { const X = cx + sd * (big + 0.25), an = sd > 0 ? 'start' : 'end'; s += tx(X, cy - (two ? 0.5 : 0), p.l, an) + tx(X, cy + (two || p.l == null ? 0.5 : 0) - (p.l == null ? 0.5 : 0), p.l != null && !two ? '' : val, an, 'val', `data-v="${p.id}"`); if (p.l != null && !two) s += ''; }
      else { const Y = cy - sd * (big + 0.45); s += `<text x="${n1(cx)}" y="${n1(Y)}" text-anchor="middle" dominant-baseline="central">${p.l != null ? tspans($t(p.l)) : ''}<tspan class="val" data-v="${p.id}" dx="${p.l != null && val !== '' ? 6 : 0}">${val !== '' ? tspans($t(val)) : ''}</tspan></text>`; }
      if (p.u != null) {                                   /* 参考电压 */
        const rev = p.urev, d = big + 0.55, nx = vert ? -sd : 0, ny = vert ? 0 : sd, hl = Math.min(L / 2 - 0.1, Math.max(hw + 0.35, 1.3)), ux = Math.cos(ang), uy = Math.sin(ang);
        const A = [cx - ux * hl + nx * d, cy - uy * hl + ny * d], B = [cx + ux * hl + nx * d, cy + uy * hl + ny * d], [P, N] = rev ? [B, A] : [A, B];
        if (std === 'de') { const a2 = Math.atan2(N[1] - P[1], N[0] - P[0]); s += ln([P, [N[0] - 0.3 * Math.cos(a2), N[1] - 0.3 * Math.sin(a2)]], 'refu') + head(N[0], N[1], a2, 'refuf', 0.5); s += tx((A[0] + B[0]) / 2 + nx * 0.35, (A[1] + B[1]) / 2 + ny * 0.7, p.u, vert ? (nx > 0 ? 'start' : 'end') : 'middle', 'refu'); }
        else s += tx(P[0], P[1], '+', 'middle', 'refu') + tx(N[0], N[1], '−', 'middle', 'refu') + tx((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + (vert ? 0 : ny * 0.05), p.u, 'middle', 'refu');
      }
      if (p.i != null) {                                   /* 参考电流：导线上的箭头 */
        const r = p.irev ? -1 : 1, t = p.iat === 'b' ? (hw + L / 2) / 2 : -(hw + L / 2) / 2, ax = cx + Math.cos(ang) * t, ay = cy + Math.sin(ang) * t, a2 = r > 0 ? ang : ang + Math.PI;
        s += head(ax + 0.25 * Math.cos(a2), ay + 0.25 * Math.sin(a2), a2, 'refcf', 0.55) + (vert ? tx(ax - sd * 0.45, ay, p.i, sd > 0 ? 'end' : 'start', 'refc') : tx(ax, ay - 0.65 * (p.iside || 1) * sd, p.i, 'middle', 'refc'));
      }
      return { s, box: vert ? [cx - bw, cy - Math.max(hw, 1), 2 * bw, 2 * Math.max(hw, 1)] : [cx - Math.max(hw, 1), cy - bw, 2 * Math.max(hw, 1), 2 * bw] };
    }
    const DRAW = {
      OP(p, x, y) { const t = p.np ? 1 : -1; return { s: ln([[x, y - 1], [x + 1, y - 1]]) + ln([[x, y + 1], [x + 1, y + 1]]) + ln([[x + 4, y], [x + 5, y]]) + (std === 'cn' ? rc(x + 1, y - 2, 3, 4) + tx(x + 2.7, y - 1.3, '▷∞', '', 'sm') : pg([[x + 1, y - 2], [x + 1, y + 2], [x + 4, y]])) + tx(x + 1.45, y - t, '+') + tx(x + 1.45, y + t, '−'), box: [x + 1, y - 2, 3, 4], lab: [x + 2.5, y - 2.5] }; },
      NM(p, x, y) { const pm = p.k === 'PM', d = p.m ? -1 : 1, X = v => x + d * v; return { s: ln([[x, y], [X(pm ? 0.75 : 1.05), y]]) + (pm ? ci(X(0.9), y, 0.16) : '') + ln([[X(1.05), y - 0.85], [X(1.05), y + 0.85]]) + ln([[X(1.32), y - 1], [X(1.32), y + 1]]) + ln([[X(1.32), y - 0.8], [X(2), y - 0.8], [X(2), y - 2]]) + ln([[X(1.32), y + 0.8], [X(2), y + 0.8], [X(2), y + 2]]), box: [p.m ? x - 2.4 : x + 0.7, y - 1.4, 1.7, 2.8], lab: [X(2.35), y], an: p.m ? 'end' : 'start' }; },
      /* 三极管：NPN 集电极在上，PNP 发射极在上；箭头在发射极，指向电流的方向 */
      NPN(p, x, y) {
        const u = p.k === 'NPN' ? 1 : -1, d = p.m ? -1 : 1, X = v => x + d * v, E = [[X(1.05), y + 0.35 * u], [X(2), y + 1.15 * u]], a = Math.atan2(E[1][1] - E[0][1], E[1][0] - E[0][0]), t = u > 0 ? 0.82 : 0.38, q = [E[0][0] + (E[1][0] - E[0][0]) * t, E[0][1] + (E[1][1] - E[0][1]) * t];
        return { s: (std === 'us' ? ci(X(1.45), y, 1.3) : '') + ln([[x, y], [X(1.05), y]]) + `<line class="pb" style="stroke-width:3.6" x1="${n1(X(1.05))}" x2="${n1(X(1.05))}" y1="${n1(y - 0.85)}" y2="${n1(y + 0.85)}"/>` + ln([[X(1.05), y - 0.35 * u], [X(2), y - 1.15 * u], [X(2), y - 2 * u]]) + ln([...E, [X(2), y + 2 * u]]) + head(q[0], q[1], u > 0 ? a : a + Math.PI, 'pf', 0.5), box: [p.m ? x - 2.4 : x + 0.7, y - 1.4, 1.7, 2.8], lab: [X(std === 'us' ? 3 : 2.4), y], an: p.m ? 'end' : 'start' };
      },
      TR(p, x, y) { const h = p.h || 4, n = 4, r = (h - 1) / n / 2, coil = (cx, s) => `<path class="pb" d="M${n1(cx)} ${n1(y + 0.5)} ${Array(n).fill(`a${n1(r)} ${n1(r)} 0 0 ${s} 0 ${n1(2 * r)}`).join(' ')}"/>`; const core = p.air ? '' : ln([[x + 1.85, y + 0.4], [x + 1.85, y + h - 0.4]]) + ln([[x + 2.15, y + 0.4], [x + 2.15, y + h - 0.4]]); return { s: ln([[x, y], [x + 1, y], [x + 1, y + 0.5]]) + ln([[x, y + h], [x + 1, y + h], [x + 1, y + h - 0.5]]) + ln([[x + 4, y], [x + 3, y], [x + 3, y + 0.5]]) + ln([[x + 4, y + h], [x + 3, y + h], [x + 3, y + h - 0.5]]) + coil(x + 1, 1) + coil(x + 3, 0) + core + (p.dot ? ci(x + 0.6, y + 0.7, 0.14, 'pf') + ci(x + 3.4, p.dot === '-' ? y + h - 0.7 : y + 0.7, 0.14, 'pf') : ''), box: [x + 0.4, y, 3.2, h], lab: [x + 2, y - 0.5] }; },
      IN(p, x, y) { return { s: rc(x - 1.5, y - 0.7, 1.5, 1.4, 'pw inb', 5) + tx(x - 0.75, y + 0.03, p.v ? '1' : '0', '', 'inv') + (p.k === 'CLK' ? '' : '') , box: [x - 1.6, y - 0.8, 1.7, 1.6], lab: [x - 1.85, y], an: 'end', clk: true }; },
      HI(p, x, y) { return { s: ln([[x, y], [x, y - 0.8]]) + ln([[x - 0.5, y - 0.8], [x + 0.5, y - 0.8]]), box: [x - 0.5, y - 0.9, 1, 1], lab: [x, y - 1.3], def: 'U_{DD}' }; },
      LO(p, x, y) { return { s: gnd(x, y), box: [x - 0.5, y, 1, 0.8], lab: [x, y + 1.3] }; },
      OUT(p, x, y) { return { s: `<circle class="pw led" cx="${n1(x + 0.7)}" cy="${n1(y)}" r="${n1(0.7)}"/>` + tx(x + 0.7, y + 0.03, '', '', 'inv'), box: [x, y - 0.8, 1.5, 1.6], lab: [x + 1.75, y], an: 'start' }; },
      SEG(p, x, y) { const X = x + 2, Y = y + 0.6, w = 2.6, h = 3, SG = { a: [0, 0, 1, 0], b: [1, 0, 1, 1], c: [1, 1, 1, 2], d: [0, 2, 1, 2], e: [0, 1, 0, 2], f: [0, 0, 0, 1], g: [0, 1, 1, 1] }; return { s: rc(x + 1, y, 4.6, 7.4, 'pw seg', 4) + Object.entries(SG).map(([k, q]) => `<line class="sg" data-s="${k}" x1="${n1(X + 0.2 + q[0] * w)}" y1="${n1(Y + 0.2 + q[1] * h)}" x2="${n1(X + 0.2 + q[2] * w)}" y2="${n1(Y + 0.2 + q[3] * h)}"/>`).join('') + (p.pins === false ? '' : 'abcdefg'.split('').map((c, i) => ln([[x, y + 1 + i], [x + 1, y + 1 + i]]) + tx(x + 1.35, y + 1 + i, c, 'middle', 'sm')).join('')), box: [x + 1, y, 4.6, 7.4], lab: [x + 3.3, y - 0.5] }; },
      BOX(p, x, y) {
        const w = p.w || 5, h = boxH(p), q = p.ps || 1; let s = '';
        const side = (list, f) => (list || []).forEach((raw, i) => { if (!raw) return; const t = String(raw), nm = pinName(t), low = t.includes('~') || t.includes('!'), clk = t.includes('>'); s += f(i, low, clk, low ? '!{' + nm + '}' : nm === 'Qn' ? '!{Q}' : nm.replace(/^([A-Z]+)(\d)$/, '$1_$2')); });
        side(p.l, (i, low, clk, t) => { const Y = y + (i + 1) * q; return ln([[x - 1, Y], [low ? x - 0.5 : x, Y]]) + (low ? ci(x - 0.25, Y, 0.25) : '') + (clk ? ln([[x, Y - 0.4], [x + 0.6, Y], [x, Y + 0.4]]) : '') + tx(x + (clk ? 0.8 : 0.3), Y, clk && p.noC ? '' : t, 'start', 'sm'); });
        side(p.r, (i, low, clk, t) => { const Y = y + (i + 1) * q; return ln([[x + w + 1, Y], [low ? x + w + 0.5 : x + w, Y]]) + (low ? ci(x + w + 0.25, Y, 0.25) : '') + tx(x + w - 0.3, Y, t, 'end', 'sm'); });
        side(p.t, (i, low, clk, t) => { const X = x + (i + 1) * q; return ln([[X, y - 1], [X, low ? y - 0.5 : y]]) + (low ? ci(X, y - 0.25, 0.25) : '') + tx(X, y + 0.55, t, 'middle', 'sm'); });
        side(p.b, (i, low, clk, t) => { const X = x + (i + 1) * q; return ln([[X, y + h + 1], [X, low ? y + h + 0.5 : y + h]]) + (low ? ci(X, y + h + 0.25, 0.25) : '') + tx(X, y + h - 0.55, t, 'middle', 'sm'); });
        return { s: rc(x, y, w, h, 'pw', 3) + s + tx(x + w / 2, y + h / 2, p.mid, 'middle', 'mid', `data-m="${p.id}"`), box: [x, y, w, h], lab: [x + w / 2, y - ((p.t || []).length ? 1.5 : 0.5)] };
      }
    };
    DRAW.PM = DRAW.NM; DRAW.PNP = DRAW.NPN; DRAW.CLK = DRAW.IN;
    const gnd = (x, y) => ln([[x, y], [x, y + 0.45]]) + ln([[x - 0.6, y + 0.45], [x + 0.6, y + 0.45]]) + (std === 'us' ? ln([[x - 0.38, y + 0.68], [x + 0.38, y + 0.68]]) + ln([[x - 0.16, y + 0.91], [x + 0.16, y + 0.91]]) : '');

    S.draw = () => {
      connect();
      let s = '', back = '';
      (spec.marks || []).forEach(m => { back += `<rect class="mk" x="${n1(m.box[0])}" y="${n1(m.box[1])}" width="${n1(m.box[2])}" height="${n1(m.box[3])}" rx="8"/>` + tx(m.box[0] + 0.4, m.box[1] + 0.6, m.l, 'start', 'mkt'); });
      edges.forEach((e, i) => s += `<line class="w0" data-e="${i}" x1="${n1(e.a[0])}" y1="${n1(e.a[1])}" x2="${n1(e.b[0])}" y2="${n1(e.b[1])}"/>`);
      let body = '';
      parts.forEach(p => {
        const d = TWO[p.k] ? drawTwo(p) : isGate(p.k) ? gate(p, p.at[0], p.at[1]) : DRAW[p.k](p, p.at[0], p.at[1]);
        p._box = d.box; const act = p.k === 'S' ? !p.fix : (p.k === 'IN' || p.k === 'CLK') && !p.fix;
        const nm = p.k === 'BOX' ? p.name : p.l != null ? p.l : d.def, lb = d.lab ? tx(d.lab[0], d.lab[1], nm, d.an || 'middle', '') : '';
        body += `<g class="pt${act ? ' clk' : ''}" data-id="${p.id}"${act ? ` role="button" tabindex="0" aria-label="${xml(String($t(nm || p.id)).replace(/[_{}!]/g, ''))}"` : ''}>${d.s}${lb}</g>`;
      });
      (spec.gnd || []).forEach(q => s += gnd(q[0], q[1]));
      dots.forEach(([q, k]) => s += `<circle class="jn" data-n="${net[k]}" cx="${n1(q[0])}" cy="${n1(q[1])}" r="3.4"/>`);
      (spec.loops || []).forEach(L => { const r = L.r || 1.4, d = L.dir === -1 ? -1 : 1, a0 = -2.4 * d, a1 = 2.4 * d, P = a => [L.c[0] + r * Math.sin(a), L.c[1] - r * Math.cos(a)], A = P(a0), B = P(a1); back += `<path class="lp" d="M${n1(A[0])} ${n1(A[1])} A${n1(r)} ${n1(r)} 0 1 ${d > 0 ? 1 : 0} ${n1(B[0])} ${n1(B[1])}"/>` + head(B[0], B[1], a1 + (d > 0 ? 0 : Math.PI) + 0.12 * d, 'lpf', 0.5) + tx(L.c[0], L.c[1], L.l, 'middle', 'lpt'); });
      (spec.notes || []).forEach((n, i) => s += tx(n.at[0], n.at[1], n.t, n.an, 'nt ' + (n.cls || ''), `data-note="${n.id || i}"`));
      const min = Math.round(spec.w * (spec.min || 13));
      host.innerHTML = `${spec.std === false ? '' : `<div class="stdr" role="group" aria-label="${$t('电路符号画法')}">${Object.keys(STD).map(k => `<button type="button" data-std="${k}" aria-pressed="${k === std}">${$t(STD[k], '画法')}</button>`).join('')}</div>`}<div class="scroll"><svg viewBox="0 0 ${spec.w * G} ${spec.h * G}" style="min-width:${min}px;max-width:${spec.w * 26}px" role="img" aria-label="${xml($t(spec.alt || '电路图'))}">${back}<g class="hlg"></g>${s}${body}<g class="dg"></g></svg></div>`;
      wireEls = [...host.querySelectorAll('.w0')]; valEls = {}; host.querySelectorAll('[data-v]').forEach(e => valEls[e.dataset.v] = e);
      dotEls = []; flows.length = 0; dotLayout(); S.paint(); if (S.hl.length) S.light(S.hl);
    };
    /* 小圆点（电流）沿导线段和两端元件走 */
    let dg = null;
    function dotLayout() {
      dg = host.querySelector('.dg'); if (logic || spec.dots === false) return;
      edges.forEach((e, i) => flows.push({ a: e.a, b: e.b, L: e.L, e: i })); parts.forEach(p => { if (TWO[p.k] && p.k !== 'O' && p.k !== 'VM') { const L = Math.hypot(p.at[2] - p.at[0], p.at[3] - p.at[1]); flows.push({ a: [p.at[0], p.at[1]], b: [p.at[2], p.at[3]], L, id: p.id, gap: { C: 0.2, B: 0.18 }[p.k] }); } });
      flows.forEach(f => { f.n = Math.max(1, Math.round(f.L / 1.25)); f.els = []; for (let k = 0; k < f.n; k++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('class', 'dotc'); c.setAttribute('r', '3'); dg.appendChild(c); f.els.push(c); } f.ph = 0; });
    }
    const edgeI = () => {                                  /* 每段导线上的电流（正 = 从 e.a 到 e.b） */
      const out = new Float64Array(edges.length), inj = {};
      parts.forEach(p => { if (TWO[p.k]) { const i = S.I[p.id] || 0; const A = pinAt[p.id].a, B = pinAt[p.id].b; inj[A] = (inj[A] || 0) - i; inj[B] = (inj[B] || 0) + i; } else if (p.k === 'NM' || p.k === 'PM') { const i = S.I[p.id] || 0; inj[pinAt[p.id].d] = (inj[pinAt[p.id].d] || 0) - i; inj[pinAt[p.id].s] = (inj[pinAt[p.id].s] || 0) + i; } else if (BJT(p)) { const c = S.I[p.id] || 0, b = S.I[p.id + '.b'] || 0, P = pinAt[p.id]; inj[P.c] = (inj[P.c] || 0) - c; inj[P.b] = (inj[P.b] || 0) - b; inj[P.e] = (inj[P.e] || 0) + b + c; } else if (p.k === 'OP' && S.solved && S.solved.i) { const i = S.solved.i(p.id); inj[pinAt[p.id].o] = (inj[pinAt[p.id].o] || 0) - (typeof i === 'object' ? i.m : i); } else if (p.k === 'TR' && S.solved && S.solved.i) { const sg = p.dot === '-' ? ['d', 'c'] : ['c', 'd'], num = v => typeof v === 'object' ? v.m : v, i1 = num(S.solved.i(p.id)), i2 = num(S.solved.i(p.id, true)); inj[pinAt[p.id].a] = (inj[pinAt[p.id].a] || 0) - i1; inj[pinAt[p.id].b] = (inj[pinAt[p.id].b] || 0) + i1; inj[pinAt[p.id][sg[0]]] = (inj[pinAt[p.id][sg[0]]] || 0) - i2; inj[pinAt[p.id][sg[1]]] = (inj[pinAt[p.id][sg[1]]] || 0) + i2; } });
      segs.forEach(({ order, par }) => { const acc = {}; for (let h = order.length - 1; h > 0; h--) { const k = order[h], [i, up] = par[k], v = (inj[k] || 0) + (acc[k] || 0); acc[up] = (acc[up] || 0) + v; out[i] = edges[i].k1 === k ? v : -v; } });
      return out;
    };
    S.tick = dt => {                                       /* 在 App.anim 里调用：推动小圆点 */
      if (!flows.length) return; let mx = spec.imax || 0; if (!mx) for (const k in S.I) mx = Math.max(mx, Math.abs(S.I[k]) || 0); if (!mx) mx = 1;
      const E = edgeI();
      flows.forEach(f => {
        const i = f.id ? S.I[f.id] || 0 : E[f.e], r = i / mx, show = Math.abs(r) > 0.004; f.ph = ((f.ph + dt * Math.sign(r) * (0.35 + 3.2 * Math.min(1.5, Math.abs(r)))) % (f.L / f.n) + f.L / f.n) % (f.L / f.n);
        f.els.forEach((c, k) => { const d = f.ph + k * f.L / f.n, t = d / f.L; if (!show || (f.gap && Math.abs(d - f.L / 2) < f.gap)) { c.setAttribute('visibility', 'hidden'); return; } c.removeAttribute('visibility'); c.setAttribute('cx', n1(f.a[0] + (f.b[0] - f.a[0]) * t)); c.setAttribute('cy', n1(f.a[1] + (f.b[1] - f.a[1]) * t)); });
      });
    };
    S.paint = () => {
      if (!wireEls.length && !edges.length && !parts.length) return S;
      let vm = spec.vmax || 0; if (!logic && !vm) for (const k in S.V) vm = Math.max(vm, Math.abs(S.V[k]) || 0);
      const colr = v => logic ? (v === 1 ? 'var(--red)' : v === 'z' ? 'var(--gold)' : v === 'x' ? 'var(--gold)' : 'var(--ink)') : v == null || !isFinite(v) || !vm || spec.color === false ? 'var(--ink)' : `color-mix(in oklab, var(--${v >= 0 ? 'red' : 'blue'}) ${Math.round(100 * Math.min(1, Math.abs(v) / vm))}%, var(--ink))`;
      wireEls.forEach((w, i) => { const v = S.V[net[edges[i].k1]]; w.style.stroke = colr(v); w.style.strokeWidth = logic && v === 1 ? 3.4 : ''; w.style.strokeDasharray = logic && (v === 'z' || v === 'x') ? '4 4' : ''; });
      host.querySelectorAll('.jn').forEach(c => c.style.fill = colr(S.V[c.dataset.n]));
      parts.forEach(p => {
        const g = host.querySelector(`.pt[data-id="${CSS.escape(p.id)}"]`); if (!g) return;
        if (p.k === 'OUT') { const v = rd(p.id, '1'); g.querySelector('.led').style.fill = v === 1 ? 'var(--red)' : ''; const t = g.querySelector('.inv'); if (t) t.textContent = v === 1 || v === 0 ? v : v === 'z' ? 'Z' : 'X'; else g.querySelector('.led').insertAdjacentHTML('afterend', `<text class="inv" x="${n1(p.at[0] + 0.7)}" y="${n1(p.at[1] + 0.03)}" text-anchor="middle" dominant-baseline="central">${v === 1 || v === 0 ? v : 'X'}</text>`); g.classList.toggle('lit', v === 1); }
        if (p.k === 'IN' || p.k === 'CLK') { g.querySelector('.inv').textContent = p.v ? '1' : '0'; g.classList.toggle('lit', !!p.v); }
        if (p.k === 'SEG') g.querySelectorAll('.sg').forEach(l => l.classList.toggle('on', (p.val ? p.val.includes(l.dataset.s) : rd(p.id, l.dataset.s) === 1)));
        if (p.k === 'X') { const i = Math.abs(S.I[p.id] || 0), P = i * i * p.v, nom = p.pn || 1; g.querySelector('.lamp').style.fill = P > 1e-9 ? `color-mix(in srgb, #ffd23f ${Math.round(100 * Math.min(1, P / nom))}%, var(--bg))` : ''; }
        if (p.k === 'LED') g.querySelector('.pw').style.fill = (S.I[p.id] || 0) > 1e-4 ? 'var(--red)' : '';
        if (p.show && S.solved && S.solved.ok && valEls[p.id]) { const v = p.show(S.solved, S); valEls[p.id].innerHTML = tspans($t(v)); }
      });
      return S;
    };
    /* 高亮：元件 id 或 'n:节点'；note 改注释文字 */
    S.light = list => {
      S.hl = list || []; const g = host.querySelector('.hlg'); if (!g) return S;
      g.innerHTML = parts.filter(p => S.hl.includes(p.id) && p._box).map(p => `<rect class="halo" x="${n1(p._box[0] - 0.3)}" y="${n1(p._box[1] - 0.3)}" width="${n1(p._box[2] + 0.6)}" height="${n1(p._box[3] + 0.6)}" rx="10"/>`).join('') + edges.filter(e => S.hl.includes('n:' + net[e.k1])).map(e => `<line class="halow" x1="${n1(e.a[0])}" y1="${n1(e.a[1])}" x2="${n1(e.b[0])}" y2="${n1(e.b[1])}"/>`).join('');
      return S;
    };
    S.note = (id, t) => { const e = host.querySelector(`[data-note="${id}"]`); if (e) e.innerHTML = tspans($t(t)); const n = (spec.notes || []).find((q, i) => (q.id || i) == id); if (n) n.t = t; if (!e && n && t) S.draw(); return S; };
    S.label = (id, t) => { const p = S.by[id], had = p.txt != null && p.txt !== ''; p.txt = t; if (had && valEls[id]) valEls[id].innerHTML = tspans($t(t)); else S.draw(); return S; };
    S.mid = (id, t) => { S.by[id].mid = t; const e = host.querySelector(`[data-m="${CSS.escape(id)}"]`); if (e) e.innerHTML = tspans($t(t)); return S; };
    const hit = e => {
      const b = e.target.closest('[data-std]'); if (b) { setStd(b.dataset.std); return; }
      const g = e.target.closest('.pt.clk'); if (!g) return; const p = S.by[g.dataset.id], id = p.id;
      if (p.k === 'S') { p.on = !p.on; S.draw(); } else { p.v = p.v ? 0 : 1; S.eval(); }
      if (S.on) S.on(id, p.k === 'S' ? p.on : p.v); const f = host.querySelector(`.pt[data-id="${CSS.escape(id)}"]`); if (f && e.type === 'keydown') f.focus();
    };
    host.addEventListener('click', hit); host.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.pt.clk')) { e.preventDefault(); hit(e); } });
    parts.forEach(p => { if (p.ff) S.state[p.id] = { q: p.q0 || 0, c: undefined }; });
    all.add(S); S.draw(); if (logic) S.eval(); S.light(S.hl);
    const d0 = S.draw; S.draw = () => { d0(); if (logic) S.eval(); S.light(S.hl); };
    if (spec.onstd) S.onstd = spec.onstd;
    return S;
  }
  make.setStd = setStd; Object.defineProperty(make, 'std', { get: () => std });
  return make;
})();
