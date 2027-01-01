/* 存档：把进度从一台电脑带到另一台。CitySave.open() 打开面板；网址带 #save 也会打开。
   进度都在浏览器的 localStorage 里，不上传。存档 = 一份拷贝：下载成文件，或压成一段文字复制走。
   读取是合并，不是覆盖：星星、学完的章、做过的题两边都留；看到第几步取较远的；偏好和工坊的板子只在这台电脑没有时才用存档的。
   存档来自外面，不可信：clean() 只收 RULE 里的键，每个值都重新拼成数字或固定的词。
   加新课、新增要存的东西：在 RULE 里加一行，再跑 save-check.js。 */
(function (root) {
  'use strict';
  const HEAD = 'EE1.', APP = 'danny-ee', MAX = 4e6;
  const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const pick = (v, key, f) => { const r = {}; for (const k of Object.keys(obj(v)).slice(0, 5000)) if (key.test(k)) { const x = f(v[k]); if (x !== undefined) r[k] = x; } return Object.keys(r).length ? r : undefined; };
  const word = (...L) => v => L.includes(v) ? v : undefined, bit = v => v === 1 || v === true ? 1 : undefined;
  const uni = f => (a, b) => { const r = { ...a }; for (const k in b) r[k] = own(a, k) ? f(a[k], b[k]) : b[k]; return r; }, mine = a => a, any = uni(a => a);
  /* 工坊的板子：元件、脚、线全部核对一遍，不认识的丢掉 */
  function board(v) {
    const P = {}, parts = [], text = s => typeof s === 'string' ? s.replace(/[<>&"'`]/g, '').slice(0, 40) : undefined;
    if (!Array.isArray(v && v.parts) || !Array.isArray(v.wires)) return;
    v.parts.slice(0, 300).forEach(q => {
      if (!q || !own(Sim.GEO, q.k) || !/^[A-Za-z]{1,4}\d{0,4}$/.test(q.id) || P[q.id] || !int(q.x, -2000, 2000) || !int(q.y, -2000, 2000)) return;
      const p = P[q.id] = { id: q.id, k: q.k, x: q.x, y: q.y, r: int(q.r, 0, 3) ? q.r : 0 };
      ['v', 'f0', 'off', 'rs', 'vn', 'lim', 'ph', 'r1', 'l', 'is', 'va', 'kk', 'fc', 'ra', 'la', 'ke', 'jm', 'jl', 'ml', 'imax', 'um', 'tn', 'tf', 'pull', 'kq', 'psi', 'im', 'rin'].forEach(k => { if (typeof q[k] === 'number' && isFinite(q[k]) && Math.abs(q[k]) < 1e9) p[k] = q[k]; });
      ['f', 'rev', 'on', 'up', 'sq', 'big', 'left', 'pw', 'wheel', 'sw', 'vf', 'brake', 'fan', 'belt', 'car', 'lift'].forEach(k => { if (q[k]) p[k] = 1; }); ['name', 'kn'].forEach(k => { const t = text(q[k]); if (t) p[k] = t; }); if (/^[A-Za-z]{1,4}\d{0,4}$/.test(q.tie)) p.tie = q.tie; if (/^(IGBT|MOS)$/.test(q.dev)) p.dev = q.dev; if (own(Sim.GATE, q.g)) p.g = q.g; if ((q.k === 'FS' ? /^[0-3]{8}$/ : q.k === 'ROM' ? /^[01]{16}$/ : q.k === 'LUT' ? /^[01]{4}$/ : /^[01]{8}$/).test(q.m)) p.m = q.m; if (Array.isArray(q.dc)) p.dc = q.dc.filter(x => int(x, 0, 7)).slice(0, 8); if (Array.isArray(q.names) && q.names.length === 3) p.names = q.names.map(s => text(s) || ''); parts.push(p);
    });
    parts.forEach(p => { if (p.tie && !P[p.tie]) delete p.tie; });
    const pin = k => typeof k === 'string' && /^\w+\.\w+$/.test(k) && P[k.split('.')[0]] && own(Sim.GEO[P[k.split('.')[0]].k], k.split('.')[1]), wires = v.wires.slice(0, 1000).filter(w => Array.isArray(w) && pin(w[0]) && pin(w[1])).map(w => [w[0], w[1]]), probes = {};
    ['A', 'B'].forEach(q => { if (v.probes && pin(v.probes[q])) probes[q] = v.probes[q]; }); 
    if (!parts.length) return; const r = { parts, wires, probes }; if (typeof v.T === 'number' && v.T > 0 && v.T < 1e3) r.T = v.T; return r;
  }
  /* [键, 清洗, 合并, 是不是不带 JSON 的老式文字] */
  const ID = /^[A-Za-z0-9_-]{1,24}$/, C = '(dianlu|shudian|leea|moxiti|kongzhi|bianhuan)';
  const RULE = [
    [/^city\.v1$/, v => pick(v, /^[a-z](\d{1,2}|X)$/, a => Array.isArray(a) && a.length === 3 ? a.map(x => x ? 1 : 0) : undefined), uni((a, b) => a.map((x, i) => x | b[i]))],
    [/^city\.lab2?$/, board, mine],
    [RegExp(`^${C}\\.done$`), v => pick(v, ID, bit), any], [RegExp(`^${C}\\.drill$`), v => pick(v, /^[^\s<>&"'`\\]{1,40}$/, bit), any],
    [/^shudian\.game$/, v => pick(v, ID, x => int(x, 1, 99) ? x : undefined), uni(Math.min)],
    [/^coaster2\.pos\d{1,2}[a-z]{0,8}$/, v => int(v, 0, 199) ? v : undefined, Math.max],
    [RegExp(`^${C}\\.mode$`), word('soft', 'hard'), mine, 1], [/^kit\.std$/, word('cn', 'us', 'de'), mine, 1], [/^shudian\.kv$/, word('kv', 'gray'), mine, 1],
    [/^coaster2\.level$/, word('easy', 'phys'), mine], [/^coaster2\.skin$/, word('toy', 'doc'), mine], [/^coaster2\.hard$/, word(true, false), mine]
  ];
  const rule = k => RULE.find(r => r[0].test(k));
  const clean = d => { const r = {}; for (const k of Object.keys(obj(d))) { const q = rule(k), x = q && q[1](d[k]); if (x !== undefined && q) r[k] = x; } return r; };
  const merge = (a, b) => { const r = { ...a }; for (const k in b) r[k] = own(a, k) ? rule(k)[2](a[k], b[k]) : b[k]; return r; };
  const sum = (d, re) => Object.keys(d).filter(k => re.test(k)).reduce((s, k) => s + Object.keys(d[k]).length, 0);
  const stat = d => { const w = Object.values(d['city.v1'] || {}); return { lit: w.filter(a => a[0]).length, stars: w.reduce((s, a) => s + a[0] + a[1] + a[2], 0), chs: sum(d, /\.done$/), qs: sum(d, /\.drill$/), steps: Object.keys(d).filter(k => /\.pos/.test(k) && d[k]).length, lab: !!d['city.lab'] }; };

  /* ---------- 读写 ---------- */
  const store = root.localStorage, get = k => { const s = store.getItem(k), q = rule(k); if (s == null || !q) return; if (q[3]) return s; try { return JSON.parse(s); } catch (e) { } };
  const keys = () => Object.keys(store).filter(rule), here = () => clean(Object.fromEntries(keys().map(k => [k, get(k)])));
  const write = d => { for (const k in d) store.setItem(k, rule(k)[3] ? d[k] : JSON.stringify(d[k])); };
  const two = n => String(n).padStart(2, '0'), day = (d = new Date()) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  const pack = () => ({ app: APP, v: 1, day: day(), data: here() }), same = d => JSON.stringify(Object.keys(d).sort().map(k => [k, d[k]]));
  async function flow(bytes, S) { const r = new Blob([bytes]).stream().pipeThrough(S).getReader(), out = []; let n = 0; for (; ;) { const { done, value } = await r.read(); if (done) break; if ((n += value.length) > MAX) { r.cancel(); throw 0; } out.push(value); } return new Uint8Array(await new Blob(out).arrayBuffer()); }
  /* 存档码：EE1. + z（压过）或 j（没压）+ 正文 + 句点。末尾的句点用来发现“少复制了一截” */
  async function code() {
    let b = new TextEncoder().encode(JSON.stringify(pack())), z = 'j'; if (root.CompressionStream) { b = await flow(b, new CompressionStream('gzip')); z = 'z'; }
    let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return HEAD + z + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '.';
  }
  async function parse(text) {
    let s = String(text).trim(); const no = t => { throw new Error(t); }; if (s.length > MAX) no($t('这不像存档：太大了。'));
    if (s[0] !== '{') {
      s = s.replace(/\s+/g, ''); const i = s.indexOf(HEAD); if (i < 0) no($t('没认出来。存档码以 EE1. 开头，要整段复制。')); s = s.slice(i + HEAD.length); const e = s.indexOf('.'); if (e < 0) no($t('存档码少了一截。整段重新复制一次，或者改用文件。'));
      try { let b = Uint8Array.from(atob(s.slice(1, e).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); if (s[0] === 'z') b = await flow(b, new DecompressionStream('gzip')); s = new TextDecoder().decode(b); } catch (x) { no($t('存档码坏了，或者这个浏览器太旧读不了。改用文件试试。')); }
    }
    let j = null; try { j = JSON.parse(s); } catch (x) { } if (!j || j.app !== APP || !j.data) no($t('这不是这里的存档，什么都没改。'));
    const d = clean(j.data); if (!Object.keys(d).length) no($t('存档是空的，什么都没改。')); return { day: /^\d{4}-\d\d-\d\d$/.test(j.day) ? j.day : '', d };
  }
  /* 读进来：先记下原样，可以撤销；写到一半满了就放回去 */
  function take(d) { const a = here(); try { store.removeItem('city.undo'); write(merge(a, d)); store.setItem('city.undo', JSON.stringify({ now: same(here()), d: a })); return true; } catch (e) { keys().forEach(k => store.removeItem(k)); write(a); return false; } }
  /* 读取以后又有新进度，就不再给撤销：撤销会把新的一起丢掉 */
  const canUndo = () => { try { return JSON.parse(store.getItem('city.undo')).now === same(here()); } catch (e) { return false; } };
  function undo() { const a = clean(JSON.parse(store.getItem('city.undo')).d); keys().forEach(k => store.removeItem(k)); store.removeItem('city.undo'); write(a); }
  const api = root.CitySave = { clean, merge, stat, here, code, parse, take, undo, canUndo, pack };
  if (!root.document || !document.body) return;

  /* ---------- 面板 ---------- */
  const line = s => [[s.lit, $t`修好 ${s.lit} 处`], [s.stars, $t`${s.stars} 颗星`], [s.chs, $t`学完 ${s.chs} 章`], [s.qs, $t`做过 ${s.qs} 道题`], [s.lab, $t('工坊里有一块板子')]].filter(q => q[0]).map(q => q[1]).join($t('，')) || $t('还没有进度');
  let box = null;
  api.open = function (note) {
    if (box) box.remove(); const from = document.activeElement, m = box = document.createElement('div'), me = here(); let got = null; m.id = 'save';
    m.innerHTML = `<div class="sb" role="dialog" aria-modal="true" aria-label="${$t('存档')}"><button type="button" class="x" data-s="x">${$t('关闭')}</button><h2>${$t('存档')}</h2>
      ${note ? `<p class="out" role="status"><b>${note}</b></p>` : ''}<p>${$t('进度会自动记在这个浏览器里，不上传。换电脑、换浏览器，或者要清理浏览器之前，存一份带走。')}</p><p>${$t('这台电脑：')}<b>${line(stat(me))}</b></p>
      <h3>${$t('存一份带走')}</h3><div class="r"><button type="button" class="go" data-s="file">${$t('下载存档文件')}</button><button type="button" class="go alt" data-s="code">${$t('复制存档码')}</button></div><div class="out" data-o="1" role="status"></div>
      <h3>${$t('读一份进来')}</h3><div class="r"><label class="go alt fl">${$t('选存档文件')}<input type="file" accept=".json,application/json"></label></div><textarea spellcheck="false" aria-label="${$t('粘贴存档码')}" placeholder="${$t('或者把存档码粘贴到这里')}"></textarea><div class="out" data-o="2" role="status"></div>
      ${canUndo() ? `<div class="r"><button type="button" class="go alt" data-s="undo">${$t('撤销上次读取')}</button></div>` : ''}<p class="m">${$t('读取是合并，两边的进度都留着。城里的关卡和各门课的进度都在里面。')}</p></div>`;
    document.body.append(m); const q = s => m.querySelector(s), o1 = q('[data-o="1"]'), o2 = q('[data-o="2"]'), ta = q('textarea'), bad = (o, t) => { o.className = 'out bad'; o.textContent = t; };
    const off = () => { m.remove(); box = null; removeEventListener('keydown', key, true); if (location.hash === '#save') location.hash = ''; if (from && from.isConnected) from.focus(); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); off(); } if (e.key !== 'Tab') return; const f = [...m.querySelectorAll('button,input,textarea')], i = f.indexOf(document.activeElement); if (i < 0 || i === (e.shiftKey ? 0 : f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } };
    const again = t => { try { sessionStorage.setItem('city.note', t); } catch (e) { } if (location.hash === '#save') history.replaceState(null, '', location.pathname + location.search); location.reload(); };
    async function look(text) {
      got = null; let g; try { g = await parse(text); } catch (e) { return bad(o2, e.message); } got = g; const now = here(), both = merge(now, g.d); o2.className = 'out';
      o2.innerHTML = `<p>${g.day ? $t`存档（${g.day}）：` : $t('存档：')}${line(stat(g.d))}</p><p>${$t('读取以后：')}<b>${line(stat(both))}</b></p>${now['city.lab'] && g.d['city.lab'] && same(now['city.lab']) !== same(g.d['city.lab']) ? `<p>${$t('工坊的板子两边不一样，保留这台电脑上的。')}</p>` : ''}<div class="r"><button type="button" class="go" data-s="take">${$t('读取')}</button></div>`;
    }
    m.addEventListener('click', async e => {
      if (e.target === m) return off(); const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s;
      if (s === 'x') off();
      if (s === 'file') { const a = document.createElement('a'), n = `danny-ee-${day()}.json`; a.href = URL.createObjectURL(new Blob([JSON.stringify(pack(), null, 1)], { type: 'application/json' })); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); o1.className = 'out'; o1.textContent = $t`已下载 ${n}。里面只有进度和偏好，没有个人信息。`; }
      if (s === 'code') { const c = await code(); let ok = false; try { await navigator.clipboard.writeText(c); ok = true; } catch (x) { } o1.className = 'out'; o1.innerHTML = `<p>${ok ? $t`已复制，共 ${c.length} 个字符。发给自己，在另一台电脑上粘贴。` : $t('浏览器不让自动复制。全选下面这段，自己复制。')}</p>${ok ? '' : `<textarea readonly aria-label="${$t('存档码')}"></textarea>`}`; const t = o1.querySelector('textarea'); if (t) { t.value = c; t.focus(); t.select(); } }
      if (s === 'take' && got) take(got.d) ? again('in') : bad(o2, $t('浏览器的存储空间不够，没有读取。'));
      if (s === 'undo') { undo(); again('undo'); }
    });
    q('[type=file]').onchange = async e => { const f = e.target.files[0]; if (!f) return; if (f.size > MAX) bad(o2, $t('这不像存档：太大了。')); else await look(await f.text()); e.target.value = ''; };
    ta.oninput = () => { if (ta.value.trim()) look(ta.value); else { got = null; o2.className = 'out'; o2.textContent = ''; } };
    addEventListener('keydown', key, true); q('.x').focus({ preventScroll: true });
  };
  document.addEventListener('click', e => { if (e.target.closest('[data-save]')) api.open(); });
  const at = () => { if (location.hash === '#save') api.open(); }; addEventListener('hashchange', at);
  let n = null; try { n = sessionStorage.getItem('city.note'); sessionStorage.removeItem('city.note'); } catch (e) { } if (n === 'in') api.open($t('读好了，可以接着玩。')); else if (n === 'undo') api.open($t('撤销了，回到读取之前的样子。')); else at();
})(typeof window === 'undefined' ? globalThis : window);
