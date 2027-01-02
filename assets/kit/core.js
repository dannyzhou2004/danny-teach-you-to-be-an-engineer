/* 课程公共框架 · 基础件：页面登记、动画循环、倍速、画布和坐标系、滑块、读数、记录仪、测验。
   凡是交给这里显示的中文，都会自动查语言包（见 assets/js/i18n.js），课程里直接写中文即可。 */
var KIT = { key: (document.documentElement.dataset.course || 'kit') + '.' };
KIT.get = k => { try { return localStorage.getItem(KIT.key + k); } catch (e) { return null; } };
KIT.put = (k, v) => { try { localStorage.setItem(KIT.key + k, v); } catch (e) { } };

/* 行内记号：U_1、R_{ab} 下标；10^{-3}、2^N、e^(−t/τ) 上标；!{AB} 上划线（逻辑非）。HTML、画布、电路图用同一套写法。
   简写的上标只认一个字母、一个数或一对括号，前面要紧挨着底数；代码里的 a ^ b（异或）不受影响 */
KIT.seg = s => {
  const out = [], re = /_\{([^}]*)\}|([A-Za-zα-ωΑ-ΩℓİÎ][\u0300-\u036f′]*)_(\d+(?=[A-ZΑ-Ω][\u0300-\u036f′]*_)|[A-Za-z0-9α-ω]+|∞)|\^\{((?:[^{}]|\{[^{}]*\})*)\}|!\{((?:[^{}]|_\{[^}]*\})*)\}|([0-9A-Za-zα-ω)\]])\^(?:(\d+|[A-Za-zα-ω])(?![A-Za-z0-9])|\(([^()]*)\))/g; let i = 0, m;
  while ((m = re.exec(s))) {
    if (m[2]) { out.push(['', s.slice(i, m.index) + m[2]], ['sub', m[3]]); }
    else if (m[6]) { out.push(['', s.slice(i, m.index) + m[6]], ['sup', m[7] || m[8]]); }
    else { if (m.index > i) out.push(['', s.slice(i, m.index)]); out.push(m[1] != null ? ['sub', m[1]] : m[4] != null ? ['sup', m[4]] : ['ov', m[5]]); }
    i = m.index + m[0].length;
  }
  if (i < s.length) out.push(['', s.slice(i)]);
  return out;
};
/* 已经含 HTML 标签的文字也可以用：标签和属性里的内容不动 */
KIT.sub = t => t == null ? '' : String(t).split(/(<[^>]+>)/).map((p, i) => i % 2 || !/[_^!]/.test(p) ? p : KIT.seg(p).map(([k, v]) => k === 'ov' ? '<span class="ov">' + KIT.sub(v) + '</span>' : k ? `<${k}>${k === 'sup' ? KIT.sub(v) : v}</${k}>` : v).join('')).join('');

var App = (function () {
  const defs = {}, inited = {}, anims = {};
  let active = null, last = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function def(name, fn) { (defs[name] = defs[name] || []).push(fn); if (inited[name]) run(fn, name); }
  function run(fn, name) { try { fn(document.getElementById('v-' + name)); } catch (e) { console.error(e); } }
  function anim(name, fn) { (anims[name] = anims[name] || []).push(fn); }
  function activate(name) {
    active = name;
    if (!inited[name] && defs[name]) {
      inited[name] = true;
      defs[name].forEach(fn => run(fn, name));
    }
  }
  /* 播放倍速：所有动画（3D 和有动画的交互图）共用一个设置，记在 localStorage '<课程>.speed'。
     只乘在"时间推进"上，暂停和"先猜再看"的锁定不受影响（它们让时间推进为 0，乘多少都还是 0）。 */
  const SPEEDS = [0.1, 0.25, 0.5, 1, 2];
  let speed = +KIT.get('speed'); if (!SPEEDS.includes(speed)) speed = 1;
  const lab = v => v + '×';
  function setSpeed(v) {
    if (!SPEEDS.includes(v)) return; speed = v; KIT.put('speed', v);
    syncSpeed(); document.dispatchEvent(new CustomEvent('kit-speed'));
  }
  function syncSpeed() {
    document.querySelectorAll('.spd button[data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === speed));
    const fb = document.querySelector('.spd-fab .tg b'); if (fb) fb.textContent = lab(speed);
  }
  const speedHTML = () => `<div class="spd" role="group" aria-label="${$t('播放倍速')}">${SPEEDS.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === speed}" title="${$t`播放倍速 ${lab(v)}`}">${lab(v)}</button>`).join('')}</div>`;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.spd button[data-v]'); if (b) setSpeed(+b.dataset.v); });
  /* 浮动按钮：给"有动画的交互图"用（3D 舞台左上角自带一组） */
  const fab = document.createElement('div'); fab.className = 'spd-fab'; fab.hidden = true;
  fab.innerHTML = `<button type="button" class="tg" aria-expanded="false" title="${$t('调整动画播放速度')}">⏱ ${$t('速度')} <b>${lab(speed)}</b></button>${speedHTML()}`;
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
  const f = (v, d, u) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? (0).toFixed(d) : v.toFixed(d)).replace('-', '−') + (u ? ' ' + (/[\u4e00-\u9fff]/.test(u) ? $t(u) : u) : '');

  function frame(ctx, box, o) {
    const xl = !!o.xlog, yl = !!o.ylog;
    const tx = v => xl ? Math.log10(v) : v, ty = v => yl ? Math.log10(v) : v;
    const x0 = tx(o.xr[0]), x1 = tx(o.xr[1]), y0 = ty(o.yr[0]), y1 = ty(o.yr[1]);
    const fmt = v => (o.fx || fnum)(v).replace('-', '−'), fmty = v => (o.fy || fnum)(v).replace('-', '−');
    const xt = o.xticks || ticks(o.xr, xl, o.nx), yt = o.yticks || ticks(o.yr, yl, o.ny);
    /* 刻度数字放不进画布时，把图框往里缩；边距本来就够的图不变。直接改 box，调用者手里的那份跟着变 */
    const M = ctx.getTransform(), high = (ctx.canvas.height - M.f) / (M.d || 1);
    if (!o.noylab && yt.length && box.x < 60) {
      ctx.save(); ctx.font = '12px ' + FONT; const need = 8 + Math.max(...yt.map(v => ctx.measureText(fmty(v)).width)) - box.x; ctx.restore();
      if (need > 1) { box.x += need; box.w -= need; }
    }
    if (!o.noxlab && xt.length) { const over = box.y + box.h + 17 - high; if (over > 1) box.h -= over; }
    const X = v => box.x + (tx(v) - x0) / (x1 - x0) * box.w;
    const Y = v => box.y + box.h - (ty(v) - y0) / (y1 - y0) * box.h;
    const sc = !!o.scope;
    ctx.save();
    ctx.font = '12px ' + FONT; ctx.lineWidth = 1;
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
    if (o.xlabel) { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; rich(ctx, $t(o.xlabel), box.x + box.w, box.y + box.h - 4, 'right', 12); }
    if (o.ylabel) { ctx.textAlign = 'left'; ctx.textBaseline = 'top'; rich(ctx, $t(o.ylabel), box.x + 6, box.y + 2, 'left', 12); }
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
  /* 画布上的一行字，认识下标、上标、上划线。颜色、基线由调用者先设好 */
  function richWidth(ctx, s, size, weight) {
    const at = (t, sm) => { ctx.font = (weight || 400) + ' ' + (sm ? Math.round(size * 0.74) : size) + 'px ' + FONT; return ctx.measureText(t).width; };
    const sum = (t, sm) => KIT.seg(t).reduce((w, [k, v]) => w + (k === 'ov' ? sum(v, sm) : at(v, sm || !!k)), 0);
    return /_[A-Za-z0-9{α-ω∞]|\^\{|!\{/.test(s) ? sum(s, false) : at(s, false);
  }
  /* 字的起点在画布里、另一头伸出去了：往回挪到刚好放得下 */
  function inside(ctx, s, x, align, size, weight) {
    const M = ctx.getTransform(); if (M.b || M.c || !(M.a > 0)) return x;
    const lo = 2 - M.e / M.a, hi = (ctx.canvas.width - M.e) / M.a - 2; if (x < lo - 2 || x > hi + 2) return x;
    const w = richWidth(ctx, String(s), size, weight), l = align === 'right' || align === 'end' ? x - w : align === 'center' ? x - w / 2 : x;
    return w > hi - lo ? x : x + Math.max(0, lo - l) - Math.max(0, l + w - hi);
  }
  function rich(ctx, s, x, y, align, size, weight) {
    s = String(s);
    if (!/_[A-Za-z0-9{α-ω∞]|\^\{|!\{/.test(s)) { ctx.textAlign = align; ctx.fillText(s, x, y); return; }
    const big = (weight || 400) + ' ' + size + 'px ' + FONT, small = (weight || 400) + ' ' + Math.round(size * 0.74) + 'px ' + FONT, flat = [];
    const walk = (t, ov) => KIT.seg(t).forEach(([k, v]) => k === 'ov' ? walk(v, true) : flat.push([k, v, ov]));
    walk(s, false); let w = 0;
    flat.forEach(p => { ctx.font = p[0] ? small : big; p[3] = ctx.measureText(p[1]).width; w += p[3]; });
    let px = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x; ctx.textAlign = 'left';
    const mid = ctx.textBaseline === 'middle' ? 0 : ctx.textBaseline === 'top' ? size * 0.5 : -size * 0.4;
    flat.forEach(p => {
      ctx.font = p[0] ? small : big; ctx.fillText(p[1], px, y + (p[0] === 'sub' ? size * 0.26 : p[0] === 'sup' ? -size * 0.34 : 0));
      if (p[2]) ctx.fillRect(px, y + mid - size * 0.62, p[3], Math.max(1, size * 0.08));
      px += p[3];
    });
  }
  function text(ctx, s, x, y, color, align, size, weight, base) {
    s = String($t(s)).replace(/\u00AD/g, ''); ctx.save(); ctx.fillStyle = color || C.ink; ctx.textAlign = align || 'left'; ctx.textBaseline = base || 'middle';
    x = inside(ctx, s, x, align, size || 12, weight); ctx.font = (weight || 400) + ' ' + (size || 12) + 'px ' + FONT; rich(ctx, s, x, y, align || 'left', size || 12, weight); ctx.restore();
  }
  function hline(ctx, F, y, color, dash, w) { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w || 1.5; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(F.box.x, F.Y(y)); ctx.lineTo(F.box.x + F.box.w, F.Y(y)); ctx.stroke(); ctx.restore(); }
  function vline(ctx, F, x, color, dash, w) { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w || 1.5; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(F.X(x), F.box.y); ctx.lineTo(F.X(x), F.box.y + F.box.h); ctx.stroke(); ctx.restore(); }
  function screen(ctx, o) { ctx.save(); ctx.fillStyle = SC.bg; ctx.fillRect(0, 0, o.w, o.h); ctx.restore(); }

  /* sliders: defs [{k,label,min,max,step,v,log,fmt}] */
  function controls(el, pre, defsArr, onChange) {
    const st = {}, ins = {}, outs = {};
    el.innerHTML = defsArr.map(d => `<label class="ctl${d.hard ? ' hard' : ''}" for="${pre}-${d.k}"><span>${KIT.sub($t(d.label))}</span><input type="range" id="${pre}-${d.k}" min="0" max="1000" step="1"><output id="${pre}-${d.k}-o"></output></label>`).join('');
    const toPos = (d, v) => d.log ? 1000 * Math.log(v / d.min) / Math.log(d.max / d.min) : 1000 * (v - d.min) / (d.max - d.min);
    const fromPos = (d, p) => { let v = d.log ? d.min * Math.pow(d.max / d.min, p / 1000) : d.min + (d.max - d.min) * p / 1000; if (d.step) { const n = (d.max - d.min) / d.step, b = !d.log && Math.abs(n - Math.round(n)) < 1e-6 ? d.min : 0; v = b + Math.round((v - b) / d.step) * d.step; }     // 从最小值起一格一格数，1、3、5 这样的滑块才不会变成 2、4、6
      return +v.toPrecision(6); };
    defsArr.forEach(d => {
      ins[d.k] = document.getElementById(pre + '-' + d.k); outs[d.k] = document.getElementById(pre + '-' + d.k + '-o');
      st[d.k] = d.v; ins[d.k].value = toPos(d, d.v); outs[d.k].textContent = d.fmt ? d.fmt(d.v) : d.v;
      ins[d.k].addEventListener('input', () => { st[d.k] = fromPos(d, +ins[d.k].value); outs[d.k].textContent = d.fmt ? d.fmt(st[d.k]) : st[d.k]; onChange(d.k); });
    });
    st.set = (vals, silent) => { for (const k in vals) { const d = defsArr.find(x => x.k === k); if (!d) continue; st[k] = vals[k]; ins[k].value = toPos(d, vals[k]); outs[k].textContent = d.fmt ? d.fmt(vals[k]) : vals[k]; } if (!silent) onChange(); };
    return st;
  }
  function chips(el, items, onPick, initial) {
    el.innerHTML = items.map(it => `<button type="button" data-k="${it.k}" aria-pressed="${it.k === initial}">${KIT.sub($t(it.label))}</button>`).join('');
    const set = k => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; set(b.dataset.k); onPick(b.dataset.k); });
    return set;
  }
  /* 软核里读数换成比喻的说法：SOFTSTAT[章] = { '中文名字的开头': '比喻' }，取能对上的最长一条，原来的名字用小字留在下面。
     按中文原文匹配；名字里带数值（$t`…`，已经译好）时，用 k 写出中文开头：{ v, l: $t`…${x}…`, k: '平均值' } */
  function stats(el, arr) {
    arr = arr.map(s => ({ ...s, k: s.k || s.l, l: $t(s.l), v: $t(s.v) }));
    const sec = el.closest('[data-view]'), map = window.SOFTSTAT && sec && SOFTSTAT[sec.dataset.view];
    const soft = l => { if (!map) return null; let best = null; for (const k in map) if (l.startsWith(k) && (!best || k.length > best.length)) best = k; return best ? $t(map[best]) : null; };
    const box = el.closest('.w'); if (box && !box.lite && box.dataset.lite) box.lite = JSON.parse(box.dataset.lite);      /* 静态写好的页面：<div class="w" data-lite='{"stat":[…]}'> */
    const keep = box && box.lite && box.lite.stat;      /* 轻软核只留点了名的读数 */
    el.innerHTML = arr.map(s => { const t = soft(s.k); return `<div class="stat ${s.cls || ''}${keep && !keep.some(k => s.k.startsWith(k)) ? ' hard' : ''}"><b>${KIT.sub(s.v)}</b><i>${t ? `<span class="hard">${KIT.sub(s.l)}</span><span class="soft">${KIT.sub(t)}<small>${KIT.sub(s.l)}</small></span>` : KIT.sub(s.l)}</i></div>`; }).join('');
  }
  /* 记录仪：一张 T 秒长的"记录纸"。所有操作接着往下画，不重来；每次操作编号，下面列出操作和结果。
     时间只在转速变化时走，稳定 0.4 s 后停表，不浪费纸；纸满了停笔，由读者手动复位。
     o = { T: 秒, h: 高度, chans: [{ y: 标签, r: () => [最小, 最大], c: 颜色名, d: 数值写法, ny }],
           read(): 各通道现在的值, step(h): 走 h 秒，返回变化快慢（< 1 算稳定）, result(): 这次操作的结果, change(): 每次重画后, reset() } */
  function recorder(el, o) {
    const H = 0.001, R = { t: 0, live: false, full: false };
    let rows = [], marks = [], segs = [], acc = 0, calm = 0, k = 0;
    el.classList.add('rec');
    el.innerHTML = '<div class="rec-p"></div><div class="rec-f"><span role="status"></span><button type="button">' + $t('复位：换一张新纸') + '</button></div><ol class="rec-l"></ol>';
    const say = el.querySelector('.rec-f span'), btn = el.querySelector('.rec-f button'), log = el.querySelector('.rec-l');
    const cv = canvas(el.querySelector('.rec-p'), o.h, draw);
    function draw(c) {
      const x = c.ctx, N = o.chans.length, hh = (c.h - 50 - 12 * (N - 1)) / N;
      o.chans.forEach((ch, i) => {
        const end = i === N - 1, box = { x: 50, y: 24 + i * (hh + 12), w: c.w - 62, h: hh };
        const F = frame(x, box, { xr: [0, o.T], yr: ch.r(), ny: ch.ny, ylabel: ch.y, xlabel: end ? 't / s' : '', noxlab: !end });
        F.clip();
        segs.forEach((s, j) => (s.ref[i] || []).forEach(q => path(x, F, [[s.t, q.v], [j + 1 < segs.length ? segs[j + 1].t : o.T, q.v]], q.st ? C.blue : C.mut, 1.4, [5, 4])));
        marks.forEach(m => vline(x, F, m.t, C.mut, [2, 3], 1));
        path(x, F, rows.map(r => r && [r[0], r[i + 1]]), C[ch.c], 2.6);
        F.unclip();
        const r = rows[rows.length - 1];
        if (r) {
          const px = F.X(r[0]), right = px > box.x + box.w - 70;
          dot(x, F, r[0], r[i + 1], C[ch.c], 5);
          text(x, ch.d(r[i + 1]), px + (right ? -10 : 10), Math.max(box.y + 8, Math.min(box.y + hh - 8, F.Y(r[i + 1]) - 10)), C[ch.c], right ? 'right' : 'left', 12, 700);
        }
        if (!i) {
          let px = -99;
          marks.forEach((m, j) => {
            px = Math.max(px + 18, F.X(m.t));
            x.save(); x.fillStyle = C.gold; x.beginPath(); x.arc(px, 11, 8, 0, 7); x.fill(); x.restore();
            text(x, String(j + 1), px, 11.5, C.bg, 'center', 11, 800);
          });
        }
      });
    }
    const sync = () => {
      say.textContent = $t(R.full ? '记录纸满了，已停笔。复位后可以继续。' : R.live ? '正在记录…' : marks.length ? '已经稳定。时间停着，等你下一步操作。' : '');
      btn.classList.toggle('on', R.full);
      log.innerHTML = marks.map(m => `<li>${KIT.sub($t(m.label))}${m.res ? ` → <b>${KIT.sub($t(m.res))}</b>` : ''}</li>`).join('');
    };
    const paint = () => { cv.redraw(); if (o.change) o.change(); };
    const put = () => rows.push([R.t].concat(o.read()));
    R.lift = () => { if (!R.full) rows.push(null); };              /* 提笔：下一段不和上一段连线 */
    R.ref = ref => { if (R.full) return; const s = segs[segs.length - 1]; if (s && s.t === R.t) s.ref = ref; else segs.push({ t: R.t, ref }); };
    R.op = (key, label) => {
      if (!R.full) {
        const m = marks[marks.length - 1];
        if (m && key && m.key === key && R.live) m.label = label;  /* 连续拖同一个滑块，只算一次操作 */
        else marks.push({ t: R.t, key, label, res: '' });
        R.live = true; calm = 0; put();
      }
      sync(); paint();
    };
    /* 纸满了还想操作：闪一下复位按钮，返回 true */
    R.busy = () => { if (R.full) { btn.classList.remove('flash'); void btn.offsetWidth; btn.classList.add('flash'); } return R.full; };
    R.run = dt => {
      if (!R.live) return;
      acc += App.reduced ? o.T : dt;                               /* 系统要求减少动画：直接算到下一次稳定 */
      while (R.live && acc >= H) {
        acc -= H; R.t += H; calm = o.step(H) < 1 ? calm + H : 0;
        if (++k % 10 === 0) put();
        if (calm < 0.4 && R.t < o.T) continue;
        R.live = false; acc = 0; R.full = R.t >= o.T; put();
        if (calm >= 0.4) marks[marks.length - 1].res = o.result();
        sync();
      }
      paint();
    };
    btn.addEventListener('click', () => { rows = []; marks = []; segs = []; R.t = acc = calm = 0; R.full = R.live = false; sync(); o.reset(); paint(); });
    return R;
  }
  function check(el, label, on, cb) {
    el.innerHTML = `<label class="chk"><input type="checkbox" ${on ? 'checked' : ''}><span>${KIT.sub($t(label))}</span></label>`;
    const i = el.querySelector('input'); i.addEventListener('change', () => cb(i.checked)); return i;
  }
  /* quiz: [{q, o:[...], a, why, hard}]；hard: true 的题只在硬核出现，放在最后 */
  function quiz(el, items) {
    const sb = t => KIT.sub($t(t));
    const h = t => { let x = 7; for (const c of t) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };
    items = items.map(it => {
      const idx = it.o.map((_, j) => j); let r = h(it.q);
      for (let j = idx.length - 1; j > 0; j--) { r = (r * 1103515245 + 12345) >>> 0; const k = r % (j + 1); [idx[j], idx[k]] = [idx[k], idx[j]]; }
      const two = v => Array.isArray(v) ? `<span class="hard">${sb(v[0])}</span><span class="soft">${sb(v[1])}</span>` : sb(v);      /* 题目和理由可以写成 [硬核, 软核] */
      return { ...it, q: two(it.q), o: idx.map(j => sb(it.o[j])), a: idx.indexOf(it.a), why: two(it.why) };
    });
    el.innerHTML = '<h3>' + $t('自测') + '</h3>' + items.map((it, i) => `<div class="qz${it.hard ? ' hard' : ''}" data-i="${i}"><p class="qq">${i + 1}. ${it.q}</p><div class="qo">${it.o.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><p class="qw" hidden></p></div>`).join('');
    el.addEventListener('click', e => {
      const b = e.target.closest('.qo button'); if (!b) return;
      const box = b.closest('.qz'), it = items[+box.dataset.i], j = +b.dataset.j;
      box.querySelectorAll('.qo button').forEach(x => x.removeAttribute('data-r'));
      b.dataset.r = j === it.a ? 'ok' : 'no';
      if (j !== it.a) box.querySelectorAll('.qo button')[it.a].dataset.r = 'hint';
      box.dataset.ok = j === it.a ? '1' : '';
      if ([...el.querySelectorAll('.qz')].every(z => z.dataset.ok === '1' || (document.documentElement.dataset.mode === 'soft' && z.classList.contains('hard')))) el.dispatchEvent(new Event('quizdone'));
      const w = box.querySelector('.qw'); w.hidden = false;
      w.innerHTML = '<b>' + $t(j === it.a ? '对。' : '不对。') + '</b>' + it.why;
    });
  }
  function bisect(f, a, b, n) { let fa = f(a); for (let i = 0; i < (n || 60); i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; }

  return { C, SC, FONT, sub: t => KIT.sub($t(t)), rich, canvas, frame, path, fillPath, dot, text, hline, vline, screen, controls, chips, stats, recorder, check, quiz, eng, fnum, f, nice, ticks, bisect, onTheme: fn => themeFns.push(fn) };
})();
