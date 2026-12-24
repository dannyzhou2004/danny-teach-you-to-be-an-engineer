/* 卡诺图 / KV-Diagramm 组件（本课程内复用，2–4 变量）。

   const K = KMap(el, {
     vars: ['A', 'B', 'C', 'D'],   第一个变量是最高位；格子编号 i = A·8 + B·4 + C·2 + D
     vals: [0, 1, 'x', …],         2^n 个值
     edit: 'tri' | 'bin' | false,  点格子改值：0→1→× 或 0↔1
     onChange(vals), onCell(i)     改了值 / 点了格子之后
   });
   K.set(vals)                     换一组值
   K.groups([{ m, v, c }, …])      画圈：m = 哪些位固定（掩码），v = 固定成什么，c = 颜色序号
   K.hl([i…]) / K.sel([i…])        高亮 / 框选格子
   KMap.minimize(n, vals, zero)    最简圈法 → { terms, primes, essential }；zero = true 时圈 0
   KMap.text(vars, t, pos)         一个圈对应的与项（pos = true：或项）
   KMap.expr(vars, terms, pos)     整个表达式
   KMap.check(n, vals, cells)      这几个格子能不能圈成一个圈
   两种标法可切换：行列写 00 01 11 10（国内、英美常用），或在边框画变量条（德国 KV-Diagramm 常用）。 */
var KMap = (function () {
  const GRAY = { 1: [0, 1], 2: [0, 1, 3, 2] };
  const COLORS = ['var(--red)', 'var(--blue)', 'var(--gold)', 'var(--teal)', 'var(--violet)', '#2a9d4a', '#d0558c', '#8a6d3b'];
  let style = null; try { style = localStorage.getItem('shudian.kv'); } catch (e) { } if (style !== 'kv' && style !== 'gray') style = I18N.lang === 'de' ? 'kv' : 'gray';
  const all = new Set();
  let uid = 0;
  const split = n => ({ rv: Math.floor(n / 2), cv: n - Math.floor(n / 2) });
  const pop = x => { let c = 0; for (; x; x &= x - 1) c++; return c; };
  const covers = (t, i) => (i & t.m) === t.v;
  const cellsOf = (n, t) => [...Array(1 << n).keys()].filter(i => covers(t, i));

  /* ---------- 化简 ---------- */
  function primesOf(n, vals, zero) {
    const want = zero ? 0 : 1, ok = i => vals[i] === want || vals[i] === 'x', imps = [];
    for (let m = 0; m < 1 << n; m++) for (let v = 0; v < 1 << n; v++) {
      if ((v & m) !== v) continue;
      const cells = cellsOf(n, { m, v });
      if (cells.every(ok) && cells.some(i => vals[i] === want)) imps.push({ m, v, cells });
    }
    return imps.filter(p => !imps.some(q => q !== p && (q.m & p.m) === q.m && q.m !== p.m && (p.v & q.m) === q.v))
      .sort((a, b) => pop(a.m) - pop(b.m) || a.m - b.m || a.v - b.v);
  }
  function minimize(n, vals, zero) {
    const want = zero ? 0 : 1, primes = primesOf(n, vals, zero), target = [...Array(1 << n).keys()].filter(i => vals[i] === want);
    const essential = primes.filter(p => p.cells.some(i => vals[i] === want && primes.filter(q => q.cells.includes(i)).length === 1));
    let best = null;
    const cost = list => list.length * 100 + list.reduce((s, p) => s + pop(p.m), 0);
    (function rec(left, chosen) {
      if (best && cost(chosen) >= cost(best)) return;
      if (!left.length) { best = chosen.slice(); return; }
      let pick = left[0], few = 99;
      left.forEach(i => { const k = primes.filter(p => p.cells.includes(i)).length; if (k < few) { few = k; pick = i; } });
      primes.filter(p => p.cells.includes(pick)).forEach(p => { chosen.push(p); rec(left.filter(i => !p.cells.includes(i)), chosen); chosen.pop(); });
    })(target, []);
    return { terms: (best || []).slice().sort((a, b) => a.cells[0] - b.cells[0]), primes, essential };
  }
  /* 这几个格子能不能圈成一个圈；返回 { ok, why: 'none'|'size'|'shape'|'zero'|'allx', t, prime } */
  function check(n, vals, cells, zero) {
    const want = zero ? 0 : 1, s = [...new Set(cells)];
    if (!s.length) return { ok: false, why: 'none' };
    if (s.length & (s.length - 1)) return { ok: false, why: 'size' };
    let m = (1 << n) - 1; s.forEach(i => m &= ~(i ^ s[0])); const t = { m, v: s[0] & m };
    if (1 << (n - pop(m)) !== s.length) return { ok: false, why: 'shape' };
    if (s.some(i => vals[i] !== want && vals[i] !== 'x')) return { ok: false, why: 'zero', t };
    if (s.every(i => vals[i] === 'x')) return { ok: false, why: 'allx', t };
    let prime = true;
    for (let b = 0; b < n; b++) if (m >> b & 1) { const u = { m: m & ~(1 << b), v: t.v & ~(1 << b) }; if (cellsOf(n, u).every(i => vals[i] === want || vals[i] === 'x')) prime = false; }
    return { ok: true, t, prime };
  }

  /* ---------- 文字 ---------- */
  function text(vars, t, pos) {
    const n = vars.length, lits = [];
    vars.forEach((x, j) => { const b = n - 1 - j; if (t.m >> b & 1) { const one = t.v >> b & 1; lits.push(pos ? (one ? '!{' + x + '}' : x) : (one ? x : '!{' + x + '}')); } });
    if (!lits.length) return pos ? '0' : '1';
    if (!pos) return lits.join('·');
    return lits.length > 1 ? '(' + lits.join(' + ') + ')' : lits[0];
  }
  const expr = (vars, terms, pos) => !terms.length ? (pos ? '1' : '0') : terms.map(t => text(vars, t, pos)).join(pos ? '·' : ' + ');
  const literals = terms => terms.reduce((s, t) => s + pop(t.m), 0);
  const color = i => COLORS[i % COLORS.length];

  /* ---------- 画 ---------- */
  const css = document.createElement('style');
  css.textContent = `.sd-km{margin:10px auto}
  .sd-km svg{display:block;width:100%;height:auto;margin:0 auto;user-select:none}
  .sd-km text{fill:var(--ink);font-size:15px;font-family:var(--F)}
  .sd-km .sd-kbg{fill:var(--bg);stroke:var(--line);stroke-width:1.5}
  .sd-km .sd-kc{cursor:default}
  .sd-km.can .sd-kc{cursor:pointer}
  .sd-km.can .sd-kc:hover .sd-kbg{fill:var(--panel)}
  .sd-km .sd-kc:focus-visible{outline:none}.sd-km .sd-kc:focus-visible .sd-kbg{stroke:var(--blue);stroke-width:3}
  .sd-km .sd-kv{font-size:21px;font-weight:800}
  .sd-km .sd-k1{fill:var(--red)}.sd-km .sd-k0{fill:var(--mut);font-weight:600}.sd-km .sd-kx{fill:var(--gold)}
  .sd-km .sd-ki{font-size:9.5px;fill:var(--mut)}
  .sd-km .sd-kl{font-size:13.5px;font-weight:700;font-variant-numeric:tabular-nums}
  .sd-km .sd-kbar{stroke:var(--ink);stroke-width:4;stroke-linecap:round}
  .sd-km .sd-khl .sd-kbg{fill:color-mix(in srgb,var(--gold) 34%,var(--bg))}
  .sd-km .sd-ksel .sd-kbg{stroke:var(--blue);stroke-width:3.5;fill:color-mix(in srgb,var(--blue) 16%,var(--bg))}`;
  document.head.appendChild(css);

  function segs(pos, N) {
    if (pos.length === N) return [[0, N - 1]];
    const out = []; pos.forEach(p => { const l = out[out.length - 1]; if (l && l[1] === p - 1) l[1] = p; else out.push([p, p]); });
    if (out.length > 1) { out[0][2] = 'lo'; out[out.length - 1][2] = 'hi'; }
    return out;
  }

  function make(el, o) {
    const n = o.vars.length, { rv, cv } = split(n), nr = 1 << rv, nc = 1 << cv, id = 'sdk' + (uid++);
    const host = document.createElement('div'); host.className = 'sd-km' + (o.edit || o.onCell ? ' can' : ''); el.appendChild(host);
    const K = { el: host, n, vars: o.vars, vals: (o.vals || Array(1 << n).fill(0)).slice(), gl: [], hll: [], sell: [] };
    const S = 50, ml = 58, mt = 50, mr = 34, mb = 34, W = ml + nc * S + mr, H = mt + nr * S + mb;
    const index = (r, c) => (GRAY[rv][r] << cv) | GRAY[cv][c];
    const code = (v, k) => v.toString(2).padStart(k, '0');
    function labels() {
      let s = '';
      if (style === 'gray') {
        GRAY[rv].forEach((g, r) => s += `<text class="sd-kl" x="${ml - 9}" y="${mt + r * S + S / 2}" text-anchor="end" dominant-baseline="central">${code(g, rv)}</text>`);
        GRAY[cv].forEach((g, c) => s += `<text class="sd-kl" x="${ml + c * S + S / 2}" y="${mt - 11}" text-anchor="middle" dominant-baseline="central">${code(g, cv)}</text>`);
        s += `<line x1="${ml - 46}" y1="${mt - 40}" x2="${ml - 2}" y2="${mt - 2}" stroke="var(--line)" stroke-width="1.5"/>`;
        s += `<text class="sd-kl" x="${ml - 45}" y="${mt - 12}">${o.vars.slice(0, rv).join('')}</text><text class="sd-kl" x="${ml - 18}" y="${mt - 34}">${o.vars.slice(rv).join('')}</text>`;
      } else {
        const bars = (names, k, list, side) => {
          const pos = list.map((g, i) => [g, i]).filter(([g]) => g >> k & 1).map(x => x[1]);
          segs(pos, list.length).forEach(([a, b]) => {
            if (side === 'l' || side === 'r') { const x = side === 'l' ? ml - 13 : ml + nc * S + 13; s += `<line class="sd-kbar" x1="${x}" x2="${x}" y1="${mt + a * S + 5}" y2="${mt + (b + 1) * S - 5}"/><text class="sd-kl" x="${side === 'l' ? x - 8 : x + 8}" y="${mt + (a + b + 1) * S / 2}" text-anchor="${side === 'l' ? 'end' : 'start'}" dominant-baseline="central">${names}</text>`; }
            else { const y = side === 't' ? mt - 13 : mt + nr * S + 13; s += `<line class="sd-kbar" y1="${y}" y2="${y}" x1="${ml + a * S + 5}" x2="${ml + (b + 1) * S - 5}"/><text class="sd-kl" y="${side === 't' ? y - 12 : y + 13}" x="${ml + (a + b + 1) * S / 2}" text-anchor="middle" dominant-baseline="central">${names}</text>`; }
          });
        };
        for (let j = 0; j < rv; j++) bars(o.vars[j], rv - 1 - j, GRAY[rv], j ? 'r' : 'l');
        for (let j = 0; j < cv; j++) bars(o.vars[rv + j], cv - 1 - j, GRAY[cv], j ? 'b' : 't');
      }
      return s;
    }
    function rings() {
      let s = '';
      K.gl.forEach((t, k) => {
        const rm = t.m >> cv, rval = t.v >> cv, cm = t.m & (nc - 1), cval = t.v & (nc - 1);
        const rp = GRAY[rv].map((g, i) => (g & rm) === rval ? i : -1).filter(i => i >= 0), cp = GRAY[cv].map((g, i) => (g & cm) === cval ? i : -1).filter(i => i >= 0);
        const ci = t.c != null ? t.c : k, col = color(ci), pad = 3 + (ci % 4) * 2.6;
        segs(rp, nr).forEach(([ra, rb, ro]) => segs(cp, nc).forEach(([ca, cb, co]) => {
          let x0 = ml + ca * S + pad, x1 = ml + (cb + 1) * S - pad, y0 = mt + ra * S + pad, y1 = mt + (rb + 1) * S - pad;
          if (co === 'lo') x0 = ml - 24; if (co === 'hi') x1 = ml + nc * S + 24; if (ro === 'lo') y0 = mt - 24; if (ro === 'hi') y1 = mt + nr * S + 24;
          s += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="14" fill="${col}" fill-opacity=".1" stroke="${col}" stroke-width="3" pointer-events="none"/>`;
        }));
      });
      return s;
    }
    K.draw = () => {
      let cells = '';
      for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
        const i = index(r, c), v = K.vals[i], x = ml + c * S, y = mt + r * S, cls = (K.hll.includes(i) ? ' sd-khl' : '') + (K.sell.includes(i) ? ' sd-ksel' : '');
        cells += `<g class="sd-kc${cls}" data-cell="${i}"${o.edit || o.onCell ? ` tabindex="0" role="button" aria-label="m${i} = ${v === 'x' ? '×' : v}"` : ''}><rect class="sd-kbg" x="${x}" y="${y}" width="${S}" height="${S}"/><text class="sd-kv ${v === 'x' ? 'sd-kx' : v === 1 ? 'sd-k1' : 'sd-k0'}" x="${x + S / 2}" y="${y + S / 2 + 1}" text-anchor="middle" dominant-baseline="central">${v === 'x' ? '×' : v}</text>${o.index === false ? '' : `<text class="sd-ki" x="${x + S - 5}" y="${y + S - 6}" text-anchor="end">${i}</text>`}</g>`;
      }
      host.innerHTML = `<div class="stdr" role="group" aria-label="${$t('卡诺图标法')}"><button type="button" data-kv="gray" aria-pressed="${style === 'gray'}">00 01 11 10</button><button type="button" data-kv="kv" aria-pressed="${style === 'kv'}">${$t('KV 边框')}</button></div><svg viewBox="0 0 ${W} ${H}" style="max-width:${W * 1.4}px" role="img" aria-label="${$t('卡诺图')}"><defs><clipPath id="${id}"><rect x="${ml - 7}" y="${mt - 7}" width="${nc * S + 14}" height="${nr * S + 14}"/></clipPath></defs>${labels()}${cells}<g clip-path="url(#${id})">${rings()}</g></svg>`;
      return K;
    };
    K.set = vals => { K.vals = vals.slice(); return K.draw(); };
    K.groups = list => { K.gl = list || []; return K.draw(); };
    K.hl = list => { K.hll = list || []; return K.draw(); };
    K.sel = list => { K.sell = list || []; return K.draw(); };
    const hit = e => {
      const b = e.target.closest('[data-kv]');
      if (b) { style = b.dataset.kv; try { localStorage.setItem('shudian.kv', style); } catch (x) { } all.forEach(q => q.el.isConnected ? q.draw() : all.delete(q)); return; }
      const g = e.target.closest('.sd-kc'); if (!g || !(o.edit || o.onCell)) return; const i = +g.dataset.cell;
      if (o.edit) { const v = K.vals[i]; K.vals[i] = o.edit === 'tri' ? (v === 0 ? 1 : v === 1 ? 'x' : 0) : (v ? 0 : 1); K.draw(); if (o.onChange) o.onChange(K.vals); }
      if (o.onCell) o.onCell(i);
      if (e.type === 'keydown') { const f = host.querySelector(`.sd-kc[data-cell="${i}"]`); if (f) f.focus(); }
    };
    host.addEventListener('click', hit);
    host.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.sd-kc')) { e.preventDefault(); hit(e); } });
    all.add(K); K.draw();
    return K;
  }
  make.minimize = minimize; make.primes = primesOf; make.check = check; make.text = text; make.expr = expr; make.literals = literals; make.color = color; make.covers = covers; make.cells = cellsOf;
  return make;
})();
