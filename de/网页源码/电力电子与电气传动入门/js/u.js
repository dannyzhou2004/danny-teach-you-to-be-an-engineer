/* shared helpers: view registry, theme colors, canvases, plot frames, sliders, quiz */
var App = (function () {
  const defs = {}, inited = {}, anims = {};
  let active = null, last = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function def(name, fn) { defs[name] = fn; }
  function anim(name, fn) { (anims[name] = anims[name] || []).push(fn); }
  function activate(name) {
    active = name;
    if (!inited[name] && defs[name]) {
      inited[name] = true;
      try { defs[name](document.getElementById('v-' + name)); } catch (e) { console.error(e); }
    }
  }
  /* 播放倍速：所有动画（3D 和有动画的交互图）共用一个设置，记在 localStorage 'leea.speed'。
     只乘在"时间推进"上，暂停和"先猜再看"的锁定不受影响（它们让时间推进为 0，乘多少都还是 0）。 */
  const SPEEDS = [0.1, 0.25, 0.5, 1, 2];
  let speed = 1; try { const v = +localStorage.getItem('leea.speed'); if (SPEEDS.includes(v)) speed = v; } catch (e) { }
  const lab = v => v + '×';
  function setSpeed(v) {
    if (!SPEEDS.includes(v)) return; speed = v; try { localStorage.setItem('leea.speed', v); } catch (e) { }
    syncSpeed(); document.dispatchEvent(new CustomEvent('leea-speed'));
  }
  function syncSpeed() {
    document.querySelectorAll('.spd button[data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === speed));
    const fb = document.querySelector('.spd-fab .tg b'); if (fb) fb.textContent = lab(speed);
  }
  const speedHTML = () => `<div class="spd" role="group" aria-label="Wiedergabegeschwindigkeit">${SPEEDS.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === speed}" title="Wiedergabegeschwindigkeit ${lab(v)}">${lab(v)}</button>`).join('')}</div>`;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.spd button[data-v]'); if (b) setSpeed(+b.dataset.v); });
  /* 浮动按钮：给"有动画的交互图"用（3D 舞台左上角自带一组） */
  const fab = document.createElement('div'); fab.className = 'spd-fab'; fab.hidden = true;
  fab.innerHTML = `<button type="button" class="tg" aria-expanded="false" title="Animationsgeschwindigkeit einstellen">⏱ Tempo <b>${lab(speed)}</b></button>${speedHTML()}`;
  fab.querySelector('.tg').addEventListener('click', e => { const o = fab.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); });
  document.body.appendChild(fab);
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    if (!document.hidden) (anims[active] || []).forEach(f => { try { f(dt * speed) } catch (e) { console.error(e) } });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  const showFab = () => { fab.hidden = !(anims[active] && anims[active].length); };
  return { def, anim, activate: n => { activate(n); showFab(); }, reduced, speedHTML, setSpeed, get speed() { return speed }, get active() { return active } };
})();

var U = (function () {
  const FONT = getComputedStyle(document.documentElement).getPropertyValue('--F') || 'sans-serif';
  const probe = document.createElement('span'); probe.style.display = 'none'; document.body.appendChild(probe);
  const col = v => { probe.style.color = 'var(' + v + ')'; return getComputedStyle(probe).color; };
  const C = {};
  const themeFns = [];
  function read() {
    ['--bg', '--ink', '--mut', '--blue', '--red', '--gold', '--panel', '--line', '--grid'].forEach(k => C[k.slice(2)] = col(k));
  }
  read();
  const reTheme = () => { read(); themeFns.forEach(f => f()); };
  new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);

  const SC = { bg: '#0f1416', grid: 'rgba(170,190,200,.16)', axis: 'rgba(170,190,200,.4)', y1: '#f2c14e', y2: '#4fd1e5', y3: '#ff7a8c', y4: '#a6e36b', txt: '#cfd6da' };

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
    if (a >= 1e5 || a < 1e-3) return eng(v);
    return String(+v.toPrecision(4));
  }
  function eng(v, unit, dig) {
    unit = unit || '';
    if (!isFinite(v)) return '∞' + (unit ? ' ' + unit : '');
    if (v === 0) return '0' + (unit ? ' ' + unit : '');
    const P = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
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
  const f = (v, d, u) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? (0).toFixed(d) : v.toFixed(d)).replace('-', '−') + (u ? ' ' + u : '');

  function frame(ctx, box, o) {
    const xl = !!o.xlog, yl = !!o.ylog;
    const tx = v => xl ? Math.log10(v) : v, ty = v => yl ? Math.log10(v) : v;
    const x0 = tx(o.xr[0]), x1 = tx(o.xr[1]), y0 = ty(o.yr[0]), y1 = ty(o.yr[1]);
    const X = v => box.x + (tx(v) - x0) / (x1 - x0) * box.w;
    const Y = v => box.y + box.h - (ty(v) - y0) / (y1 - y0) * box.h;
    const sc = !!o.scope;
    const fmt = v => (o.fx || fnum)(v).replace('-', '−'), fmty = v => (o.fy || fnum)(v).replace('-', '−');
    ctx.save();
    ctx.font = '12px ' + FONT; ctx.lineWidth = 1;
    const xt = o.xticks || ticks(o.xr, xl, o.nx), yt = o.yticks || ticks(o.yr, yl, o.ny);
    if (!o.nogrid) {
      ctx.strokeStyle = sc ? SC.grid : C.grid;
      xt.forEach(v => { const p = Math.round(X(v)) + .5; ctx.beginPath(); ctx.moveTo(p, box.y); ctx.lineTo(p, box.y + box.h); ctx.stroke(); });
      yt.forEach(v => { const p = Math.round(Y(v)) + .5; ctx.beginPath(); ctx.moveTo(box.x, p); ctx.lineTo(box.x + box.w, p); ctx.stroke(); });
    }
    ctx.fillStyle = sc ? SC.txt : C.mut;
    if (!o.noxlab) { ctx.textBaseline = 'top'; xt.forEach(v => { const px = X(v); ctx.textAlign = px > box.x + box.w - 22 ? 'right' : 'center'; ctx.fillText(fmt(v), ctx.textAlign === 'right' ? Math.min(px + 4, box.x + box.w + 8) : px, box.y + box.h + 5); }); }
    if (!o.noylab) { ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; yt.forEach(v => ctx.fillText(fmty(v), box.x - 6, Y(v))); }
    ctx.strokeStyle = sc ? SC.axis : C.line; ctx.lineWidth = 1.5;
    if (o.axes0) {
      ctx.beginPath();
      if (o.xr[0] < 0 && o.xr[1] > 0) { ctx.moveTo(X(0), box.y); ctx.lineTo(X(0), box.y + box.h); }
      if (o.yr[0] < 0 && o.yr[1] > 0) { ctx.moveTo(box.x, Y(0)); ctx.lineTo(box.x + box.w, Y(0)); }
      ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(box.x, box.y); ctx.lineTo(box.x, box.y + box.h); ctx.lineTo(box.x + box.w, box.y + box.h); ctx.stroke();
    ctx.fillStyle = sc ? SC.txt : C.mut;
    if (o.xlabel) { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(o.xlabel, box.x + box.w, box.y + box.h - 4); }
    if (o.ylabel) { ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(o.ylabel, box.x + 6, box.y + 2); }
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
  function fillPath(ctx, F, pts, color, base) {
    ctx.save(); ctx.fillStyle = color; ctx.beginPath();
    pts.forEach((p, i) => i ? ctx.lineTo(F.X(p[0]), F.Y(p[1])) : ctx.moveTo(F.X(p[0]), F.Y(p[1])));
    ctx.lineTo(F.X(pts[pts.length - 1][0]), F.Y(base || 0)); ctx.lineTo(F.X(pts[0][0]), F.Y(base || 0)); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function dot(ctx, F, x, y, color, r) {
    ctx.save(); ctx.fillStyle = color; ctx.strokeStyle = C.bg; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(F.X(x), F.Y(y), r || 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function text(ctx, s, x, y, color, align, size, weight, base) {
    ctx.save(); ctx.fillStyle = color || C.ink; ctx.textAlign = align || 'left'; ctx.textBaseline = base || 'middle';
    ctx.font = (weight || 400) + ' ' + (size || 12) + 'px ' + FONT; ctx.fillText(s, x, y); ctx.restore();
  }
  function hline(ctx, F, y, color, dash, w) { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w || 1.5; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(F.box.x, F.Y(y)); ctx.lineTo(F.box.x + F.box.w, F.Y(y)); ctx.stroke(); ctx.restore(); }
  function vline(ctx, F, x, color, dash, w) { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w || 1.5; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(F.X(x), F.box.y); ctx.lineTo(F.X(x), F.box.y + F.box.h); ctx.stroke(); ctx.restore(); }
  function screen(ctx, o) { ctx.save(); ctx.fillStyle = SC.bg; ctx.fillRect(0, 0, o.w, o.h); ctx.restore(); }

  /* sliders: defs [{k,label,min,max,step,v,log,fmt}] */
  function controls(el, pre, defsArr, onChange) {
    const st = {}, ins = {}, outs = {};
    el.innerHTML = defsArr.map(d => `<label class="ctl" for="${pre}-${d.k}"><span>${d.label}</span><input type="range" id="${pre}-${d.k}" min="0" max="1000" step="1"><output id="${pre}-${d.k}-o"></output></label>`).join('');
    const toPos = (d, v) => d.log ? 1000 * Math.log(v / d.min) / Math.log(d.max / d.min) : 1000 * (v - d.min) / (d.max - d.min);
    const fromPos = (d, p) => { let v = d.log ? d.min * Math.pow(d.max / d.min, p / 1000) : d.min + (d.max - d.min) * p / 1000; if (d.step) v = Math.round(v / d.step) * d.step; return +v.toPrecision(6); };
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
  /* soft mode: readout labels get an analogy wording from SOFTSTAT[view] (longest matching prefix); the original term stays below in small print */
  function stats(el, arr) {
    const sec = el.closest('[data-view]'), map = window.SOFTSTAT && sec && SOFTSTAT[sec.dataset.view];
    const soft = l => { if (!map) return null; let best = null; for (const k in map) if (l.startsWith(k) && (!best || k.length > best.length)) best = k; return best ? map[best] : null; };
    el.innerHTML = arr.map(s => { const t = soft(s.l); return `<div class="stat ${s.cls || ''}"><b>${s.v}</b><i>${t ? `<span class="hard">${s.l}</span><span class="soft">${t}<small>${s.l}</small></span>` : s.l}</i></div>`; }).join('');
  }
  function check(el, label, on, cb) {
    el.innerHTML = `<label class="chk"><input type="checkbox" ${on ? 'checked' : ''}><span>${label}</span></label>`;
    const i = el.querySelector('input'); i.addEventListener('change', () => cb(i.checked)); return i;
  }
  /* quiz: [{q, o:[...], a, why}] */
  function quiz(el, items) {
    const sb = t => t.replace(/([A-Za-zα-ωΦΨ])_([A-Za-z0-9α]+)/g, '$1<sub>$2</sub>');
    const h = t => { let x = 7; for (const c of t) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };
    items = items.map(it => {
      const idx = it.o.map((_, j) => j); let r = h(it.q);
      for (let j = idx.length - 1; j > 0; j--) { r = (r * 1103515245 + 12345) >>> 0; const k = r % (j + 1); [idx[j], idx[k]] = [idx[k], idx[j]]; }
      return { ...it, q: sb(it.q), o: idx.map(j => sb(it.o[j])), a: idx.indexOf(it.a), why: sb(it.why) };
    });
    el.innerHTML = '<h3>Selbsttest</h3>' + items.map((it, i) => `<div class="qz" data-i="${i}"><p class="qq">${i + 1}. ${it.q}</p><div class="qo">${it.o.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><p class="qw" hidden></p></div>`).join('');
    el.addEventListener('click', e => {
      const b = e.target.closest('.qo button'); if (!b) return;
      const box = b.closest('.qz'), it = items[+box.dataset.i], j = +b.dataset.j;
      box.querySelectorAll('.qo button').forEach(x => x.removeAttribute('data-r'));
      b.dataset.r = j === it.a ? 'ok' : 'no';
      if (j !== it.a) box.querySelectorAll('.qo button')[it.a].dataset.r = 'hint';
      box.dataset.ok = j === it.a ? '1' : '';
      if ([...el.querySelectorAll('.qz')].every(z => z.dataset.ok === '1')) el.dispatchEvent(new Event('quizdone'));
      const w = box.querySelector('.qw'); w.hidden = false;
      w.innerHTML = (j === it.a ? '<b>Richtig.</b>' : '<b>Falsch.</b>') + it.why;
    });
  }
  function bisect(f, a, b, n) { let fa = f(a); for (let i = 0; i < (n || 60); i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; }

  return { C, SC, FONT, canvas, frame, path, fillPath, dot, text, hline, vline, screen, controls, chips, stats, check, quiz, eng, fnum, f, nice, ticks, bisect, onTheme: fn => themeFns.push(fn) };
})();
