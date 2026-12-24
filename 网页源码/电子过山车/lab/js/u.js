/* shared helpers: theme colors, canvases, plot frames, sliders, formatting, view registry */
var App = (function () {
  const defs = {}, inited = {}, anims = {};
  let active = null, last = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function def(name, fn) { defs[name] = fn; }
  function anim(name, fn) { (anims[name] = anims[name] || []).push(fn); }
  /* 动画速度 / 暂停：只有带动画的页面才显示这个控件；暂停时 dt=0，读数和画面仍按当前这一帧刷新，保持一致 */
  let spd = 1, paused = false, box = null;
  try { const v = JSON.parse(localStorage.getItem('lab.speed')); if ([0.1, 0.25, 0.5, 1, 2].includes(v)) spd = v; } catch (e) { }
  function buildBox() {
    const st = document.createElement('style');
    st.textContent = '#spdBox{position:fixed;right:14px;bottom:14px;z-index:50;display:none;gap:4px;align-items:center;padding:6px 8px;border-radius:12px;background:var(--panel);color:var(--ink);border:1.5px solid var(--line);box-shadow:0 2px 10px rgba(0,0,0,.2);font:13px var(--F)}#spdBox.show{display:flex}#spdBox .sl{font-weight:800;margin-right:2px}#spdBox button{min-height:34px;min-width:44px;padding:4px 8px;border-radius:8px;border:1.5px solid var(--line);background:transparent;color:inherit;cursor:pointer;font:inherit;font-weight:700}#spdBox button[aria-pressed=true]{background:var(--teal);color:var(--bg);border-color:var(--teal)}#spdBox #spdPause.on{background:var(--claret);color:var(--bg);border-color:var(--claret)}@media(max-width:600px){#spdBox{left:8px;right:8px;justify-content:center;gap:3px;padding:4px 6px}#spdBox .sl{display:none}#spdBox button{min-width:0;padding:4px 6px;font-size:12.5px}}';
    document.head.appendChild(st);
    box = document.createElement('div'); box.id = 'spdBox'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', $t('动画速度和暂停'));
    box.innerHTML = $t`<span class="sl">速度</span><button type="button" id="spdPause">⏸ 暂停</button>${[0.1, 0.25, 0.5, 1, 2].map(v => '<button type="button" data-v="' + v + '" aria-pressed="false">' + v + '×</button>').join('')}`;
    const sync = () => box.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === spd)));
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'spdPause') { paused = !paused; b.classList.toggle('on', paused); b.textContent = paused ? $t('▶ 继续') : $t('⏸ 暂停'); }
      else { spd = +b.dataset.v; try { localStorage.setItem('lab.speed', JSON.stringify(spd)); } catch (x) { } }
      sync();
    });
    sync(); document.body.appendChild(box);
  }
  function activate(name) {
    active = name;
    if (!box) buildBox();
    box.classList.toggle('show', !!(anims[name] && anims[name].length));
    if (!inited[name] && defs[name]) {
      inited[name] = true;
      try { defs[name](document.getElementById('v-' + name)); } catch (e) { console.error(e); }
    }
  }
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0) * (paused ? 0 : spd); last = t;
    if (!reduced && !document.hidden) (anims[active] || []).forEach(f => { try { f(dt) } catch (e) { console.error(e) } });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return { def, anim, activate, reduced };
})();

var U = (function () {
  const FONT = getComputedStyle(document.documentElement).getPropertyValue('--F') || 'sans-serif';
  const probe = document.createElement('span'); probe.style.display = 'none'; document.body.appendChild(probe);
  const col = v => { probe.style.color = 'var(' + v + ')'; return getComputedStyle(probe).color; };
  const C = {};
  const themeFns = [];
  function read() {
    ['--bg', '--ink', '--mut', '--teal', '--claret', '--gold', '--panel', '--line', '--grid'].forEach(k => C[k.slice(2)] = col(k));
  }
  read();
  const reTheme = () => { read(); themeFns.forEach(f => f()); };
  new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);

  const SC = { bg: '#0f1918', grid: 'rgba(170,200,195,.16)', axis: 'rgba(170,200,195,.38)', y1: '#f2c14e', y2: '#4fd1c5', y3: '#ff7a9c', txt: '#cfd8d6' };

  function canvas(el, h, draw) {
    const cv = document.createElement('canvas');
    cv.setAttribute('role', 'img');
    el.appendChild(cv);
    cv.style.display = 'block'; cv.style.width = '100%';
    const ctx = cv.getContext('2d');
    const o = { cv, ctx, w: 0, h: 0, draw };
    const fit = () => {
      const w = el.clientWidth; if (!w) return;
      const hh = typeof h === 'function' ? h(w) : h;
      const d = window.devicePixelRatio || 1;
      cv.width = Math.round(w * d); cv.height = Math.round(hh * d); cv.style.height = hh + 'px';
      ctx.setTransform(d, 0, 0, d, 0, 0); o.w = w; o.h = hh; o.redraw();
    };
    o.redraw = () => { if (o.w && o.draw) { o.ctx.clearRect(0, 0, o.w, o.h); o.draw(o); } };
    const ro = new ResizeObserver(fit); ro.observe(el);
    themeFns.push(o.redraw);
    return o;
  }

  function nice(x) { const e = Math.pow(10, Math.floor(Math.log10(x))); const f = x / e; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * e; }
  function ticks(r, log, n) {
    const out = [];
    if (log) { for (let e = Math.ceil(Math.log10(r[0]) - 1e-9); e <= Math.floor(Math.log10(r[1]) + 1e-9); e++) out.push(Math.pow(10, e)); return out; }
    const st = nice((r[1] - r[0]) / (n || 5));
    for (let v = Math.ceil(r[0] / st - 1e-9) * st; v <= r[1] + st * 1e-6; v += st) out.push(+v.toFixed(12));
    return out;
  }
  function fnum(v) {
    const a = Math.abs(v);
    if (a === 0) return '0';
    if (a >= 1e6 || a < 1e-3) return eng(v);
    if (a >= 1000) return eng(v);
    return String(+v.toPrecision(3));
  }
  function eng(v, unit, dig) {
    unit = unit || '';
    if (!isFinite(v)) return '∞' + (unit ? ' ' + unit : '');
    if (v === 0) return '0' + (unit ? ' ' + unit : '');
    const P = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];
    const a = Math.abs(v);
    for (const [m, p] of P) {
      if (a >= m * 0.99995) {
        const n = v / m; const an = Math.abs(n);
        const s = dig != null ? n.toFixed(dig) : an >= 100 ? n.toFixed(0) : an >= 10 ? n.toFixed(1) : n.toFixed(2);
        return s + (unit || p ? ' ' : '') + p + unit;
      }
    }
    return v.toExponential(2) + ' ' + unit;
  }

  /* 画布文字：i_C、U_om 的下划线部分画成小一号的下标，其余照常 */
  function put(ctx, s, x, y) {
    s = String(s); const parts = s.split(/_(\{[^}]+\}|[A-Za-z0-9\u0370-\u03ff]+)/); if (parts.length < 2) { ctx.fillText(s, x, y); return; }
    const big = ctx.font, px = parseFloat((/([\d.]+)px/.exec(big) || [0, 12])[1]), small = big.replace(/[\d.]+px/, Math.round(px * 0.74) + 'px'), al = ctx.textAlign;
    const w = parts.map((t, i) => { ctx.font = i % 2 ? small : big; parts[i] = i % 2 ? t.replace(/[{}]/g, '') : t; return ctx.measureText(parts[i]).width; }), sum = w.reduce((a, b) => a + b, 0);
    let q = al === 'right' || al === 'end' ? x - sum : al === 'center' ? x - sum / 2 : x; ctx.textAlign = 'left';
    parts.forEach((t, i) => { ctx.font = i % 2 ? small : big; ctx.fillText(t, q, y + (i % 2 ? px * (ctx.textBaseline === 'top' ? 0.45 : 0.26) : 0)); q += w[i]; });
    ctx.font = big; ctx.textAlign = al;
  }
  function frame(ctx, box, o) {
    const xl = !!o.xlog, yl = !!o.ylog;
    const tx = v => xl ? Math.log10(v) : v, ty = v => yl ? Math.log10(v) : v;
    const x0 = tx(o.xr[0]), x1 = tx(o.xr[1]), y0 = ty(o.yr[0]), y1 = ty(o.yr[1]);
    const X = v => box.x + (tx(v) - x0) / (x1 - x0) * box.w;
    const Y = v => box.y + box.h - (ty(v) - y0) / (y1 - y0) * box.h;
    const sc = !!o.scope;
    ctx.save();
    ctx.font = '12px ' + FONT; ctx.lineWidth = 1;
    if (!o.nogrid) {
      ctx.strokeStyle = sc ? SC.grid : C.grid;
      (o.xticks || ticks(o.xr, xl, o.nx)).forEach(v => { const p = Math.round(X(v)) + .5; ctx.beginPath(); ctx.moveTo(p, box.y); ctx.lineTo(p, box.y + box.h); ctx.stroke(); });
      (o.yticks || ticks(o.yr, yl, o.ny)).forEach(v => { const p = Math.round(Y(v)) + .5; ctx.beginPath(); ctx.moveTo(box.x, p); ctx.lineTo(box.x + box.w, p); ctx.stroke(); });
    }
    ctx.fillStyle = sc ? SC.txt : C.mut;
    if (!o.noxlab) { ctx.textAlign = 'center'; ctx.textBaseline = 'top'; (o.xticks || ticks(o.xr, xl, o.nx)).forEach(v => { const px = X(v); ctx.textAlign = px > box.x + box.w - 22 ? 'right' : 'center'; ctx.fillText((o.fx || fnum)(v), ctx.textAlign === 'right' ? Math.min(px + 4, box.x + box.w + 8) : px, box.y + box.h + 5); }); }
    if (!o.noylab) { ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; (o.yticks || ticks(o.yr, yl, o.ny)).forEach(v => ctx.fillText((o.fy || fnum)(v), box.x - 6, Y(v))); }
    ctx.strokeStyle = sc ? SC.axis : C.line; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(box.x, box.y); ctx.lineTo(box.x, box.y + box.h); ctx.lineTo(box.x + box.w, box.y + box.h); ctx.stroke();
    ctx.fillStyle = sc ? SC.txt : C.mut;
    if (o.xlabel) { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; put(ctx, o.xlabel, box.x + box.w, box.y + box.h - 4); }
    if (o.ylabel) { ctx.textAlign = 'left'; ctx.textBaseline = 'top'; put(ctx, o.ylabel, box.x + 6, box.y + 2); }
    ctx.restore();
    return { X, Y, box, clip() { ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y - 1, box.w, box.h + 2); ctx.clip(); }, unclip() { ctx.restore(); } };
  }

  function path(ctx, F, pts, color, w, dash) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w || 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); let first = true;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (!p || !isFinite(p[0]) || !isFinite(p[1])) { first = true; continue; }
      const px = F.X(p[0]), py = F.Y(p[1]);
      if (first) ctx.moveTo(px, py); else ctx.lineTo(px, py); first = false;
    }
    ctx.stroke(); ctx.restore();
  }
  function dot(ctx, F, x, y, color, r) {
    ctx.save(); ctx.fillStyle = color; ctx.strokeStyle = C.bg; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(F.X(x), F.Y(y), r || 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function text(ctx, s, x, y, color, align, size, weight, base) {
    ctx.save(); ctx.fillStyle = color || C.ink; ctx.textAlign = align || 'left'; ctx.textBaseline = base || 'middle';
    ctx.font = (weight || 400) + ' ' + (size || 12) + 'px ' + FONT; put(ctx, s, x, y); ctx.restore();
  }
  function screen(ctx, o) { ctx.save(); ctx.fillStyle = SC.bg; ctx.fillRect(0, 0, o.w, o.h); ctx.restore(); }
  function scopeFrame(ctx, box, divX, divY) {
    ctx.save(); ctx.strokeStyle = SC.grid; ctx.lineWidth = 1;
    for (let i = 0; i <= divX; i++) { const x = Math.round(box.x + box.w * i / divX) + .5; ctx.beginPath(); ctx.moveTo(x, box.y); ctx.lineTo(x, box.y + box.h); ctx.stroke(); }
    for (let j = 0; j <= divY; j++) { const y = Math.round(box.y + box.h * j / divY) + .5; ctx.beginPath(); ctx.moveTo(box.x, y); ctx.lineTo(box.x + box.w, y); ctx.stroke(); }
    ctx.strokeStyle = SC.axis;
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    ctx.beginPath(); ctx.moveTo(cx, box.y); ctx.lineTo(cx, box.y + box.h); ctx.moveTo(box.x, cy); ctx.lineTo(box.x + box.w, cy); ctx.stroke();
    for (let i = 0; i <= divX * 5; i++) { const x = box.x + box.w * i / (divX * 5); ctx.beginPath(); ctx.moveTo(x, cy - 3); ctx.lineTo(x, cy + 3); ctx.stroke(); }
    for (let j = 0; j <= divY * 5; j++) { const y = box.y + box.h * j / (divY * 5); ctx.beginPath(); ctx.moveTo(cx - 3, y); ctx.lineTo(cx + 3, y); ctx.stroke(); }
    ctx.restore();
  }
  function divStep(amp, divs) { const seq = []; for (let e = -6; e <= 3; e++) [1, 2, 5].forEach(m => seq.push(m * Math.pow(10, e))); const need = Math.abs(amp) / divs; for (const s of seq) if (s >= need) return s; return seq[seq.length - 1]; }

  /* sliders: defs [{k,label,min,max,step,v,log,fmt}] */
  function controls(el, pre, defsArr, onChange) {
    const st = {}, ins = {}, outs = {};
    el.innerHTML = defsArr.map(d => `<label class="ctl" for="${pre}-${d.k}"><span>${d.label}</span><input type="range" id="${pre}-${d.k}" min="0" max="1000" step="1"><output id="${pre}-${d.k}-o"></output></label>`).join('');
    const toPos = (d, v) => d.log ? 1000 * Math.log(v / d.min) / Math.log(d.max / d.min) : 1000 * (v - d.min) / (d.max - d.min);
    const fromPos = (d, p) => { let v = d.log ? d.min * Math.pow(d.max / d.min, p / 1000) : d.min + (d.max - d.min) * p / 1000; if (d.step) v = Math.round(v / d.step) * d.step; if (d.snap) v = d.snap(v); return +v.toPrecision(6); };
    defsArr.forEach(d => {
      ins[d.k] = document.getElementById(pre + '-' + d.k); outs[d.k] = document.getElementById(pre + '-' + d.k + '-o');
      st[d.k] = d.v; ins[d.k].value = toPos(d, d.v); outs[d.k].textContent = d.fmt ? d.fmt(d.v) : d.v;
      ins[d.k].addEventListener('input', () => { st[d.k] = fromPos(d, +ins[d.k].value); outs[d.k].textContent = d.fmt ? d.fmt(st[d.k]) : st[d.k]; onChange(d.k); });
    });
    st.set = (vals, silent) => { for (const k in vals) { const d = defsArr.find(x => x.k === k); if (!d) continue; st[k] = vals[k]; ins[k].value = toPos(d, vals[k]); outs[k].textContent = d.fmt ? d.fmt(vals[k]) : vals[k]; } if (!silent) onChange(); };
    return st;
  }
  function chips(el, items, onPick, initial) {
    el.innerHTML = items.map(it => `<button type="button" data-k="${it.k}" aria-pressed="${it.k === initial}">${it.label}</button>`).join('');
    const set = k => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; set(b.dataset.k); onPick(b.dataset.k); });
    return set;
  }
  function stats(el, arr) {
    el.innerHTML = arr.map(s => `<div class="stat ${s.cls || ''}"><b>${s.v}</b><i>${s.l}</i></div>`).join('');
  }
  function bisect(f, a, b, n) { let fa = f(a); for (let i = 0; i < (n || 60); i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; }
  function dft(x, k) { let re = 0, im = 0; const N = x.length; for (let n = 0; n < N; n++) { const a = 2 * Math.PI * k * n / N; re += x[n] * Math.cos(a); im -= x[n] * Math.sin(a); } return { amp: 2 * Math.hypot(re, im) / N, ph: Math.atan2(im, re) }; }

  return { C, SC, FONT, canvas, frame, path, dot, text, screen, scopeFrame, divStep, controls, chips, stats, eng, fnum, nice, ticks, bisect, dft, onTheme: f => themeFns.push(f) };
})();
