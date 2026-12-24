/* 术语的引擎：卡片里出现的每个专业词都自动变成可点的蓝色链接，点开是给零基础读者的解释。词条写在 terms.js */
(function () {
  const G = [], ZH = I18N.lang === 'zh', WORD = ZH ? 'A-Za-z0-9' : '\\p{L}\\p{N}';   // 中文里夹着的字母词，前后可以紧挨汉字
  const chs = s => s.split(',').flatMap(p => { const [a, b = a] = p.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
  /* add([[ [写法…], 标题, 解释, 只在这些章, 英德链接的章 ], …]) */
  function add(list) {
    list.forEach(([k, t, d, ch, hint]) => G.push({ id: G.length, k: ZH ? k : $t(k[0], '术语').split('|'), t: $t(t, '术语名'), d: $t(d), ch: ch || null, hint: hint ? chs(hint) : null }));
  }
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  /* 同一个写法可能在不同章节指不同的东西（比如"漂移"）：每章重新挑——先挑限定了本章的条目，再挑不限章节的（后写的优先） */
  let byKey = new Map(), bySym = new Map(), re = null, reSym = null, chNow = 1;
  /* 符号（单位、单字母、带下标的）大小写必须一致；英文、德文的普通词不分大小写 */
  const isSymKey = k => ZH || /_/.test(k) || !/[A-Za-z]/.test(k) || (k.replace(/[^A-Za-z0-9]/g, '').length <= 3 && /[A-Z]/.test(k));
  function build(ch) {
    chNow = ch; byKey = new Map(); bySym = new Map();
    /* 同一个写法对应几条时：先挑限定了本章的，再挑主名（英德），再挑写在后面的 */
    const bestW = new Map(), bestS = new Map();
    G.forEach(e => {
      const only = e.ch || (ZH ? null : e.hint), isCh = !!(only && only.includes(ch));
      if (only && !isCh) return;
      e.k.forEach((k, idx) => {
        const rank = (isCh ? 4000 : 0) - (ZH ? 0 : idx);
        if (isSymKey(k)) { const cur = bestS.get(k); if (!cur || rank > cur.rank || (rank === cur.rank && e.id > cur.e.id)) bestS.set(k, { e, rank }); }
        else { const lk = k.toLowerCase(); const cur = bestW.get(lk); if (!cur || rank > cur.rank || (rank === cur.rank && e.id > cur.e.id)) bestW.set(lk, { e, rank }); }
      });
    });
    bestW.forEach((v, k) => byKey.set(k, v.e)); bestS.forEach((v, k) => bySym.set(k, v.e));
    const buildRe = (keys, ci) => { if (!keys.length) return null; return new RegExp(keys.sort((a, b) => b.length - a.length).map(k => /[A-Za-z_]/.test(k[0]) || /[A-Za-z_]$/.test(k) ? `(?<![${WORD}_°])${esc(k)}(?![${WORD}_])` : esc(k)).join('|'), ci ? 'giu' : 'gu'); };
    re = buildRe([...byKey.keys()], true);
    reSym = buildRe([...bySym.keys()], false);
  }
  /* 一段文字里认得出的全部术语：从左到右，重叠时取长的 */
  function matchesOf(s) {
    const raw = [];
    if (re) { re.lastIndex = 0; let m; while ((m = re.exec(s))) { const e = byKey.get(m[0].toLowerCase()); if (e) raw.push({ i: m.index, l: m[0].length, e, text: m[0] }); } }
    if (reSym) { reSym.lastIndex = 0; let m; while ((m = reSym.exec(s))) { const e = bySym.get(m[0]); if (e) raw.push({ i: m.index, l: m[0].length, e, text: m[0] }); } }
    raw.sort((a, b) => a.i - b.i || b.l - a.l);
    const out = []; let end = 0;
    for (const m of raw) { if (m.i >= end) { out.push(m); end = m.i + m.l; } }
    return out;
  }
  /* 把元素里的术语变成链接；used：本张卡片已经链接过的条目（每个条目只链第一次出现） */
  function linkify(el, used, skipId) {
    if (!el || (!re && !reSym)) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode.closest('.term, table, button, a') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const s = n.nodeValue; const ms = matchesOf(s); if (!ms.length) continue;
      let last = 0, frag = null;
      for (const mm of ms) {
        const e = mm.e; if (!e || used.has(e.id) || e.id === skipId) continue;
        used.add(e.id); frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(s.slice(last, mm.i)));
        const b = document.createElement('button'); b.type = 'button'; b.className = 'term'; b.dataset.g = e.id; b.textContent = mm.text; frag.appendChild(b);
        last = mm.i + mm.l;
      }
      if (frag) { frag.appendChild(document.createTextNode(s.slice(last))); n.parentNode.replaceChild(frag, n); }
    }
  }
  /* 弹出解释框 */
  let pop = null, hist = [];
  function open(id, anchor, push) {
    const e = G[id]; if (!e) return;
    if (!pop) {
      pop = document.createElement('div'); pop.id = 'gloss'; pop.setAttribute('role', 'dialog'); document.body.appendChild(pop);
      pop.addEventListener('click', ev => { const t = ev.target.closest('.term'); if (t) { ev.stopPropagation(); open(+t.dataset.g, null, true); } const bk = ev.target.closest('.gback'); if (bk) { ev.stopPropagation(); hist.pop(); open(hist.pop(), null, true); } const x = ev.target.closest('.gx'); if (x) close(); });
    }
    if (!push) hist = []; hist.push(id);
    pop.innerHTML = `<div class="ghead">${hist.length > 1 ? `<button type="button" class="gback" aria-label="${$t('返回')}">←</button>` : ''}<b>${e.t}</b><button type="button" class="gx" aria-label="${$t('关闭')}">×</button></div><div class="gbody">${e.d}</div>`;
    linkify(pop.querySelector('.gbody'), new Set(), id);
    pop.style.display = 'block';
    if (anchor) {
      const r = anchor.getBoundingClientRect(), w = Math.min(360, innerWidth - 24); pop.style.width = w + 'px';
      let x = Math.min(innerWidth - w - 12, Math.max(12, r.left)), y = r.top - pop.offsetHeight - 10; if (y < 60) y = r.bottom + 10;
      pop.style.left = x + 'px'; pop.style.top = y + 'px';
    }
  }
  function close() { if (pop) pop.style.display = 'none'; hist = []; }
  document.addEventListener('click', ev => { const t = ev.target.closest('.term'); if (t && !ev.target.closest('#gloss')) { ev.stopPropagation(); open(+t.dataset.g, t, false); return; } if (pop && pop.style.display === 'block' && !ev.target.closest('#gloss')) close(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') close(); });
  /* 一段文字里第一个认得出的术语（电路图上的字用） */
  function idOf(s) { const ms = matchesOf(String(s)); return ms.length ? ms[0].e.id : null; }
  window.Gloss = { add, build, linkify, open, close, idOf, entries: G };
})();
