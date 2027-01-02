/* 课程公共框架 · 课程引擎：页头、导航、首页、章节、速查卡、术语表、学习进度。
   一章 = 一份数据（Course.chapter({...})），页面由这里按固定顺序生成，所有课程的结构因此一致：
     标题 → 引入问题 → 怎么学 / 3 个重点 → 3D 讲解 → 直觉 + 关键公式（软核：打个比方）→ 交互图 → 推导 → 例题
     → 常见误解 → 本章一图 → 教材对照 → 回到开头的问题 → 一句话记住 → 自测 → 习题 → 上一章 / 下一章
   每一块都先有标题、再讲内容，"学它有什么用"放在这一块的最后。
   文字字段：'一段话' 或 ['硬核写法', '软核写法']。写法详见 docs/courses/kit.md。 */
var Course = (function () {
  const T = s => KIT.sub($t(s)), ch = [], by = {}; let cfg = {};
  const lead = h => h + (/[：:。.？?！!]\s*$/.test(h.replace(/<[^>]*>/g, '')) ? '' : I18N.lang === 'zh' ? String.fromCharCode(0xff1a) : ':') + (I18N.lang === 'zh' ? '' : ' ');      /* 小标题后面紧跟正文：没写标点的补冒号 */
  const HS = v => Array.isArray(v) ? (v[1] == null ? `<span class="hard">${T(v[0])}</span>` : v[0] == null ? `<span class="soft">${T(v[1])}</span>` : `<span class="hard">${T(v[0])}</span><span class="soft">${T(v[1])}</span>`) : T(v);
  const P = (v, cls) => Array.isArray(v) ? (v[0] == null ? '' : `<p class="hard ${cls || ''}">${T(v[0])}</p>`) + (v[1] == null ? '' : `<p class="soft ${cls || ''}">${T(v[1])}</p>`) : `<p class="${cls || ''}">${T(v)}</p>`;
  const name = c => c.n == null ? T(c.t) : $t`第 ${c.n} 章`, full = c => c.n == null ? T(c.t) : name(c) + ' ' + T(c.t);
  const D = s => { const e = document.createElement('div'); e.innerHTML = s; return e.firstElementChild; };

  /* ---------- 反复用到的小块 ---------- */
  /* 学它有什么用：[概念名, 为什么需要它, 它能做什么, [日常, 工厂／现场]]，永远放在一块内容的最后 */
  const why3 = w => !w ? '' : `<div class="why3"><h4>${$t('学它有什么用：')}${T(w[0])}</h4><p><b>${$t('为什么需要它：')}</b>${HS(w[1])}</p><p><b>${$t('它能做什么：')}</b>${HS(w[2])}</p><p><b>${$t('用在哪：')}</b>${$t('日常：')}${HS(w[3][0])}<span class="fac"><br>${$t('工厂／现场：')}${HS(w[3][1])}</span></p></div>`;
  const guess = g => !g ? '' : `<div class="pg" data-a="${g.a}"><p class="pq"><b>${$t('先猜再看：')}</b>${HS(g.q)}</p><div class="po">${g.o.map((t, j) => `<button type="button" data-j="${j}">${T(t)}</button>`).join('')}</div><p class="pw" hidden><b></b>${HS(g.why)}</p></div>`;
  const tryBox = list => !list || !list.length ? '' : `<div class="trybox"><b>${$t('试一试：先猜结果，再动手，最后点开对答案')}</b><ol class="tasks">${list.map(x => `<li>${HS(x[0])}<details><summary>${$t('应该看到什么')}</summary>${HS(x[1])}</details></li>`).join('')}</ol></div>`;
  const flow = (a, mini) => !a ? '' : `<div class="flow${mini ? ' mini' : ''}">${a.map((b, i) => `<div class="st"><i>${i + 1}</i><b>${T(b[0])}</b>${mini ? '' : `<span class="hard">${T(b[1])}</span><span class="soft">${T(b[2])}</span>`}${b[3] ? `<code class="hard">${T(b[3])}</code>` : ''}</div>`).join('')}</div>`;
  const exBox = (e, cls) => `<div class="ex hard ${cls || ''}"><h3>${$t('例题：')}${T(e.t)}</h3>${P(e.stem)}${e.fig ? '<div class="exfig"></div>' : ''}<details><summary>${$t('看解答')}</summary><ol>${e.sol.map(x => `<li>${T(x)}</li>`).join('')}</ol>${e.end ? P(e.end) : ''}</details></div>`;
  document.addEventListener('click', e => {
    const b = e.target.closest('.pg .po button'); if (!b) return;
    const g = b.closest('.pg'), a = +g.dataset.a, j = +b.dataset.j, w = g.querySelector('.pw');
    g.querySelectorAll('.po button').forEach(x => x.removeAttribute('data-r')); b.dataset.r = j === a ? 'ok' : 'no'; if (j !== a) g.querySelectorAll('.po button')[a].dataset.r = 'hint';
    w.hidden = false; w.firstElementChild.textContent = $t(j === a ? '对。' : '不对。');
  });

  /* ---------- 交互块 ----------
     ui 写布局：'chips / ctls / stats / sch + plot'（/ 换行，+ 并排）。名字的前缀决定样式：chips ctls stats plot sch scope row tbl note take；
     init(ui, api)：ui.plot、ui.ctls… 就是对应的元素，ui.id 是不重复的前缀（给 U.controls 用），api.anim(fn) 挂动画，api.el 是整块 */
  /* 轻软核：收起没点名的选项和滑块（读数由 U.stats 自己收） */
  const trim = w => { const l = w.lite; if (!l) return; if (l.chip) { w.querySelectorAll('.chips button[data-k]').forEach(b => { if (!l.chip.includes(b.dataset.k)) b.classList.add('hard'); }); w.querySelectorAll('.chips').forEach(c => { const v = c.querySelectorAll('button:not(.hard)'); if (v.length === 1 && c.children.length > 1 && v[0].getAttribute('aria-pressed') === 'true') c.classList.add('hard'); }); } if (l.ctl) w.querySelectorAll('.ctl').forEach(e => { if (!l.ctl.some(k => e.htmlFor.endsWith('-' + k))) e.classList.add('hard'); }); };
  let uid = 0; const CLS = { chips: 'chips', ctls: 'ctls', stats: 'stats', plot: 'plot', scope: 'scopebox', row: 'row', note: 'cap', take: 'take' };
  function layout(s, id) {
    return s.split('/').map(r => { const c = r.split('+').map(x => x.trim()).filter(Boolean), one = n => `<div class="${CLS[n.replace(/\d+$/, '')] || ''}" id="${id}${n}" data-ui="${n}"></div>`; return c.length > 1 ? `<div class="g2">${c.map(n => `<div>${one(n)}</div>`).join('')}</div>` : one(c[0]); }).join('');
  }
  function block(view, o) {
    const id = 'k' + (uid++), w = document.createElement('div'); w.className = 'w' + (o.adv ? ' adv' : '') + (o.only === 'soft' ? ' soft-only' : o.only === 'hard' ? ' hard' : ''); w.id = o.id || id;
    w.innerHTML = `<h3>${o.lite ? T(o.title).replace(/^\d+\s*·\s*/, '<span class="hard">$&</span>') : T(o.title)}<span class="tag ${o.adv ? 'a' : 'b'}">${$t(o.adv ? '进阶' : '基础')}</span></h3>` + (o.how ? P(o.how, 'how') : '') + (o.ana ? `<p class="ana soft"><b>${$t('比喻：')}</b>${T(o.ana)}</p>` : '') +
      (o.html || '') + (o.ui ? layout(o.ui, id) : '') + (o.after ? P(o.after, 'cap') : '') + guess(o.guess) + tryBox(o.try) + why3(o.why3);
    if (o.html) I18N.dom(w); if (o.lite) w.lite = o.lite;
    return { el: w, init() { if (!o.init) return; const ui = { id, el: w }; w.querySelectorAll('[data-ui]').forEach(e => ui[e.dataset.ui] = e); o.init(ui, { el: w, view, anim: fn => App.anim(view, fn) }); if (o.lite) (o.lite.hide || []).forEach(k => ui[k].classList.add('hard')); trim(w); } };
  }

  /* ---------- 一章的页面 ---------- */
  function openBox(o) {      /* 按钮只给有对错的题；没写正确答案（a）的，选项只列出来，不能点 */
    const pick = o.o && o.a != null;
    return `<div class="openq"><div class="ok">${$t('先想一个问题')}</div><h3>${HS(o.q)}</h3>${o.more ? P(o.more) : ''}${o.o && !pick ? `<ul>${o.o.map(t => `<li>${T(t)}</li>`).join('')}</ul>` : ''}${pick ? `<div class="po">${o.o.map((t, j) => `<button type="button" data-j="${j}" aria-pressed="false">${T(t)}</button>`).join('')}</div>` : ''}<p class="cap"><span>${$t(pick ? '先凭直觉选一个，点了马上告诉你对不对。' : '先自己想一想。')}</span>${$t('章末会回答这个问题。')}</p>${pick ? `<div class="pw" role="status" hidden><p><b></b></p><details><summary>${$t('现在就看为什么')}</summary>${P(o.ans)}</details></div>` : ''}${o.can ? `<div class="can"><b>${$t('学完这一章，你能回答：')}</b><ol>${o.can.map(x => `<li>${HS(x)}</li>`).join('')}</ol></div>` : ''}</div>`;
  }
  function backBox(o) { return `<div class="openq back"><div class="ok">${$t('回到开头的问题')}</div><h3>${HS(o.q)}</h3><p class="mine" hidden></p>${P(o.ans)}</div>`; }
  function wireOpen(sec, o) {
    const a = sec.querySelector('.openq:not(.back)'), b = sec.querySelector('.openq.back'); if (!a || !b || !o.o) return;
    a.addEventListener('click', e => { const x = e.target.closest('.po button'); if (!x) return; const j = +x.dataset.j; const all = a.querySelectorAll('.po button'), w = a.querySelector('.pw'); all.forEach((y, i) => { y.setAttribute('aria-pressed', i === j); y.removeAttribute('data-r'); });
      if (w) { x.dataset.r = j === o.a ? 'ok' : 'no'; if (j !== o.a) all[o.a].dataset.r = 'hint'; w.hidden = false; w.querySelector('b').textContent = $t(j === o.a ? '对。' : '不对。') + (j === o.a ? '' : $t('绿框的那个才对。')); a.querySelector('.cap span').hidden = true; }
      const m = b.querySelector('.mine'); m.hidden = false; m.innerHTML = `<b>${$t('你开头选的：')}</b>${T(o.o[j])}` + (o.a == null ? '' : ' ' + (j === o.a ? '✓' : '✗ ' + $t('更准确的是：') + T(o.o[o.a]))); });
  }
  function build(c, sec) {
    if (c.lite) sec.classList.add('lite');      /* 轻软核：软核只留印象和原理，其余收进硬核（kit.md 第 3 节） */
    const w = document.createElement('div'); w.className = 'wrap'; sec.appendChild(w); const add = h => { if (!h) return null; const e = typeof h === 'string' ? D(h) : h; if (e) w.appendChild(e); return e; };
    add(`<div class="kicker">${c.kicker ? T(c.kicker) : name(c) + ' · ' + T(c.t)}${c.de && I18N.lang !== 'de' ? ` <span lang="de">(${c.de})</span>` : ''}</div>`); add(`<h2>${c.hs ? `<span class="hard">${T(c.h)}</span><span class="soft">${T(c.hs)}</span>` : T(c.h)}</h2>`);
    add(`<div class="lede">${P(c.lede)}</div>`); if (c.learn) add(`<p class="cap"><a href="${I18N.link(c.learn)}">${$t('这一章还没学？先去看讲解 →')}</a></p>`); if (c.open) add(openBox(c.open));
    let m3 = null; if (c.story && M3D.has(c.story)) { m3 = add(`<div id="m3-${c.id}"></div>`); }
    if (c.intu || c.eq || c.ana) {
      const i = add('<div class="intu"></div>');
      i.innerHTML = (c.intu ? `<div><h3>${$t('直觉')}</h3>${(c.intu.p || []).map(x => P(x)).join('')}${why3(c.intu.why3)}</div>` : '') +
        (c.eq ? `<div class="eq hard"><h3>${$t('关键公式')}</h3>${c.eq.map(e => `<p><b>${T(e[0])}</b> &emsp;${T(e[1])}</p>`).join('')}</div>` : '') +
        (c.ana ? `<div class="analog soft"><h3>${$t('打个比方')}</h3>${(c.ana.p || []).map(x => `<p>${T(x)}</p>`).join('')}${c.ana.rows ? `<table><tbody>${c.ana.rows.map(r => `<tr><td>${T(r[0])}</td><td>${T(r[1])}</td></tr>`).join('')}</tbody></table>` : ''}</div>` : '');
    }
    const inits = []; (c.w || []).forEach(o => { const b = block(c.id, o); w.appendChild(b.el); inits.push(b); if (o.ex) add(exBox(o.ex)); });
    if (c.derive) add(`<div class="derive hard"><h3>${$t('推导要点')}</h3>${c.derive.map(d => `<p><b>${lead(T(d[0]))}</b>${T(d[1])}</p>`).join('')}</div>`);
    [].concat(c.ex || []).forEach(e => { const el = add(exBox(e)); if (e.fig) inits.push({ init: () => { const f = e.fig(el.querySelector('.exfig')); if (f && f.tick) App.anim(c.id, f.tick); } }); });
    if (c.tasks) add(`<div class="w"><h3>${$t('实验台任务：照着做一遍')}<span class="tag k">★ ${$t('重点')}</span></h3><p class="how">${$t('每个任务先自己预测会发生什么，再动手，最后点开对答案。')}</p><ol class="tasks">${c.tasks.map(x => `<li>${HS(x[0])}<details><summary>${$t('应该看到什么')}</summary>${HS(x[1])}</details></li>`).join('')}</ol></div>`);
    if (c.mis) add(`<div class="mis">${c.mis.map(m => `<div${m[2] === 'hard' ? ' class="hard"' : ''}><b>${$t('误解：')}${T(m[0])}</b>${HS(m[1])}</div>`).join('')}</div>`);
    if (c.flow) add(sumFig(c));
    if (c.refs) add(`<div class="refs"><h3>${$t('教材对照')}</h3>${c.refs.cn ? `<p><b>${$t('国内：')}</b>${T(c.refs.cn)}</p>` : ''}${c.refs.de ? `<p><b>${$t('德国：')}</b>${T(c.refs.de)}</p>` : ''}${c.refs.en ? `<p><b>${$t('英美：')}</b>${T(c.refs.en)}</p>` : ''}${c.refs.diff ? `<p class="hard"><b>${$t('写法差异：')}</b>${T(c.refs.diff)}</p>` : ''}</div>`);
    if (c.link) add(`<p class="cap">${$t('和别的课的联系：')}${c.link.map(l => `<a href="${I18N.link(l[1])}">${T(l[0])}</a>`).join(' · ')}</p>`);
    if (c.quiz) add('<div class="quiz"></div>');
    App.def(c.id, () => { if (m3) M3D.mount(m3, c.story); inits.forEach(b => { try { b.init(); } catch (e) { console.error(c.id, e); } }); });
  }
  const sumFig = c => `<div class="w sumfig"><h3>${$t('本章一图：因果链')}</h3><p class="how">${$t('从左到右，每格是这一章的一个关键画面。')}</p>${flow(c.flow)}</div>`;

  /* ---------- 每章都有的外围：怎么学、重点、折叠进阶、一句话、测验、习题、前后章（静态写好的页面也走这里） ---------- */
  const doneMap = () => { try { return JSON.parse(KIT.get('done') || '{}'); } catch (e) { return {}; } };
  const setDone = id => { const d = doneMap(); d[id] = 1; KIT.put('done', JSON.stringify(d)); marks(); };
  function marks() { const d = doneMap(); document.querySelectorAll('#nav a,#hRoute a').forEach(a => a.classList.toggle('done', !!d[a.getAttribute('href').slice(1)])); document.querySelectorAll('#hRoute em[data-d]').forEach(e => { const n = (Drill.D[e.dataset.d] || []).length; e.textContent = $t`${n} 题，已做对 ${n - Drill.left(e.dataset.d)} 题`; }); }
  const target = (sec, t) => t === 'm3' ? sec.querySelector('[id^=m3-]') : t === 'intu' ? sec.querySelector('.intu') : t[0] === '#' ? sec.querySelector(t) : sec.querySelectorAll('.w:not(.sumfig):not(.soft-only)')[+t.slice(1)];
  const softBox = el => { const p = el && el.previousElementSibling; return p && p.classList.contains('soft-only') ? p : null; };   /* 进阶图前面紧挨着的软核简化版 */
  function decorate(id) {
    const sec = document.getElementById('v-' + id); if (!sec || sec.dataset.dec) return; sec.dataset.dec = '1';
    const c = by[id]; if (!c) { if (window.Gloss) Gloss.link(sec); return; }
    if (c.lite) { sec.classList.add('lite'); sec.querySelectorAll('.w[data-lite]').forEach(w => { w.lite = w.lite || JSON.parse(w.dataset.lite); trim(w); });
      sec.querySelectorAll('.why3>p:last-child').forEach(p => { const b = p.querySelector(':scope>br'); if (!b) return; const s = document.createElement('span'); s.className = 'fac'; b.before(s); while (s.nextSibling) s.appendChild(s.nextSibling); }); }      /* 静态写好的页面在这里接上轻软核 */
    const lede = sec.querySelector('.openq:not(.back)') || sec.querySelector('.lede'), has3d = !!sec.querySelector('[id^=m3-]');
    if (c.open && !sec.querySelector('.openq')) { const l = sec.querySelector('.lede'); if (l) l.after(D(openBox(c.open))); }
    sec.querySelectorAll('.w.adv').forEach(w => {
      w.classList.add('fold'); const b = document.createElement('button'), lab = () => b.innerHTML = w.classList.contains('fold') ? $t('进阶内容，第一次学可以先跳过') + '　<b>' + $t('展开 ▾') + '</b>' : '<b>' + $t('收起 ▴') + '</b>';
      b.type = 'button'; b.className = 'foldbtn'; lab(); b.addEventListener('click', () => { w.classList.toggle('fold'); lab(); }); w.querySelector('h3').after(b);
    });
    if (c.key) {
      const kb = document.createElement('div'); kb.className = 'keys';
      kb.innerHTML = `<h3>${$t('本章 3 个重点')}</h3><ol>` + c.key.map((k, i) => { const el = target(sec, k[1]), adv = el && (el.classList.contains('adv') || el.classList.contains('hard')); return `<li class="${adv ? 'hard' : ''}"><button type="button" data-k="${i}">${T(k[0])}</button></li>` + (!adv ? '' : softBox(el) ? `<li class="soft"><button type="button" data-k="${i}" data-soft>${T(k[0])}</button></li>` : `<li class="soft">${T(k[0])}<span class="cap">${$t('（硬核里有对应的进阶图）')}</span></li>`); }).join('') + '</ol>';
      kb.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; let el = target(sec, c.key[+b.dataset.k][1]); if ('soft' in b.dataset) el = softBox(el); if (!el) return; if (el.classList.contains('fold')) el.querySelector('.foldbtn').click(); el.scrollIntoView({ behavior: App.reduced ? 'auto' : 'smooth', block: 'start' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); });
      c.key.forEach(k => { const el = target(sec, k[1]); if (!el) { console.warn('Course: no target for key point ' + id + ' / ' + k[1]); return; } [el, softBox(el)].forEach(x => { if (x && x.classList.contains('w') && !x.querySelector('.tag.k')) x.querySelector('h3').insertAdjacentHTML('beforeend', `<span class="tag k">★ ${$t('重点')}</span>`); }); });
      const g = document.createElement('div'); g.className = 'guide'; const star = `<span class="tag k">★ ${$t('重点')}</span>`;
      g.innerHTML = `<p><b>${$t('本章怎么学：')}</b>${has3d ? $t('① 先看下面的 3D 讲解，用 ▶ 一步步往下点（每一步只多一样新东西）；② ') : '① '}${$t`拖动标了 ${star} 的交互图，验证自己的理解；`}${has3d ? '③ ' : '② '}${$t('最后做自测，全对就算学完；想练手，再做后面的习题。')}<span class="soft">${$t('遇到蓝色虚线的词，点一下就有通俗解释。')}</span><span class="hard">${$t('蓝色虚线的词可以点开看解释；进阶内容默认折叠。')}</span></p>` +
        (c.pre && c.pre.length ? `<p class="pre"><b>${$t('先看过这些会更轻松：')}</b>${c.pre.map(x => typeof x === 'string' ? `<a href="#${x}">${full(by[x])}</a>` : `<a href="${I18N.link(x[1])}">${T(x[0])}</a>`).join('　')}</p>` : '');
      const at = sec.querySelector('.openq:not(.back)') || lede; if (at) { at.after(g); g.after(kb); }
    }
    (c.pg || []).forEach(([t, g]) => { const el = target(sec, t); if (!el) return; const d = D(guess(g)), y = el.querySelector(':scope > .why3'); y ? y.before(d) : el.appendChild(d); });      /* 静态页面的“先猜再看”：pg: [['w0', { q, o, a, why }]] */
    (c.tr || []).forEach(([t, list]) => { const el = target(sec, t); if (!el) return; const d = D(tryBox(list)), y = el.querySelector(':scope > .why3'); y ? y.before(d) : el.appendChild(d); });
    if (c.flow && !sec.querySelector('.sumfig')) { const a = [...sec.querySelectorAll('.mis')].pop() || [...sec.querySelectorAll('.ex')].pop(); if (a) a.after(D(sumFig(c))); }
    /* 没有自测、只有习题的章（习题册）也走这里：题全部做对就算学完 */
    let q = sec.querySelector('.quiz'), last = q; const only = !q && window.Drill && Drill.D[id];
    if (only) {
      q = last = D('<div class="drillend"></div>'); const w = sec.querySelector('.wrap') || sec;
      if (c.cheat) w.appendChild(D(`<details class="w fold1"><summary>${$t('本章要用的公式：先自己回忆，忘了再点开')}</summary>${cheatTable(c)}</details>`));
      w.appendChild(q);
    }
    if (q) {
      if (c.quiz) U.quiz(q, c.quiz);
      if (c.open) q.before(D(backBox(c.open)));
      if (c.sum) { const s = document.createElement('div'); s.className = 'sum'; s.innerHTML = `<p class="hard"><b>${$t('一句话记住：')}</b>${T(c.sum)}</p><p class="soft"><b>${$t('一句话记住：')}</b>${T(c.sumS || c.sum)}</p>`; q.before(s); }
      if (c.lite) { const d = D(`<div class="deeper soft"><p><b>${$t('想弄懂为什么一定是这样？')}</b> ${$t('硬核里有公式、推导、例题和更多交互图，图和这里是同一套。')}</p><button type="button">${$t('切到硬核')}</button></div>`); d.lastElementChild.addEventListener('click', () => { document.querySelector('.mode button[data-m=hard]').click(); sec.scrollIntoView({ block: 'start' }); }); q.before(d); }
      const i = ch.indexOf(c), prev = ch[i - 1], next = ch[i + 1], done = document.createElement('p'); done.className = 'qdone'; done.hidden = !doneMap()[id];
      done.innerHTML = $t(only ? '✓ 本章习题全部做对，已记为学完。' : '✓ 本章自测全对，已记为学完。') + (next ? `<a href="#${next.id}">${$t('接着学：')}${full(next)} →</a>` : `<a href="#cheat">${$t('去看公式速查卡 →')}</a>`);
      q.appendChild(done); q.addEventListener('quizdone', () => { setDone(id); done.hidden = false; });
      const nv = document.createElement('div'); nv.className = 'chnav';
      nv.innerHTML = (prev ? `<a href="#${prev.id}">← ${full(prev)}</a>` : `<a href="#home">← ${$t('首页')}</a>`) + (next ? `<a href="#${next.id}">${full(next)} →</a>` : `<a href="#cheat">${$t('公式速查卡')} →</a>`);
      if (window.Drill && Drill.D[id]) { const d = document.createElement('div'); if (Drill.mount(d, id, id, c.kp, c.lite)) { q.after(d); last = d; if (only) { d.after(q); last = q; d.addEventListener('drilldone', () => { if (!Drill.left(id)) { setDone(id); done.hidden = false; } }); } } }
      last.after(nv);
    }
    if (c.open) wireOpen(sec, c.open);
    if (window.Gloss) Gloss.link(sec);
    marks();
  }

  /* ---------- 首页、速查卡、术语表 ---------- */
  function home(sec) {
    const h = cfg.home, w = document.createElement('div'); w.className = 'wrap'; sec.appendChild(w);
    w.innerHTML = `<div class="hero"><div><div class="kicker">${T(h.kicker)}</div><h1>${T(h.h)}</h1></div><p>${T(h.p)}</p></div>${h.fig ? '<div class="homefig" id="hFig"></div>' : ''}${h.cap ? `<p class="cap">${T(h.cap)}</p>` : ''}
      ${h.paths ? `<div class="w"><h3>${$t('第一次来？选一条路')}</h3><div class="start">${h.paths.map(p => `<div><b>${T(p.t)}</b><p>${T(p.p)}</p><div class="path">${p.go.map(x => `<a href="#${x}">${x === 'lab' ? $t('实验台') : by[x].n}</a>`).join('')}</div></div>`).join('')}</div><p class="how" style="margin-top:12px">${$t('考前复习：直接看 <a href="#cheat">公式速查卡</a>。每章自测全对会自动记为"学完"，导航栏和下面的路线上会出现 ✓（只记在这台设备的浏览器里）。')}</p></div>` : ''}
      ${h.how ? `<div class="w"><h3>${T(h.how.t)}</h3><ol class="tasks">${h.how.li.map(x => `<li>${T(x)}</li>`).join('')}</ol></div>` : ''}
      <div class="w"><h3>${$t(cfg.book ? '选一章开始' : '学习路线')}</h3><p class="how">${$t(cfg.book ? '每张卡片下面写着题数和你做对了几题；一章全部做对，卡片上会出现 ✓（只记在这台设备的浏览器里）。' : '只看每章标 <span class="tag b">基础</span> 的内容，就能走完一条完整的入门路线；<span class="tag a">进阶</span> 覆盖国内和德国本科这门课的考试范围。')}</p><div class="route" id="hRoute">${ch.filter(c => c.n != null).map(c => `<a href="#${c.id}"><span class="n">${c.n}</span><b>${T(c.t)}</b><i>${T(c.s)}</i>${cfg.book ? `<em data-d="${c.id}"></em>` : ''}</a>`).join('')}</div></div>
      ${h.soft && h.hard ? `<div class="w"><h3>${$t('两种读法：软核和硬核')}</h3><p class="how">${$t('右上角随时切换。两种读法用的是同一套交互图、同一个模型，只换讲法。')}</p><div class="g2"><div class="analog"><h3>${T(h.soft.t)}</h3><p>${T(h.soft.p)}</p><table><tbody>${h.soft.rows.map(r => `<tr><td>${T(r[0])}</td><td>${T(r[1])}</td></tr>`).join('')}</tbody></table></div><div class="eq"><h3>${$t('硬核：公式、推导、例题')}</h3>${h.hard.map(x => `<p>${T(x)}</p>`).join('')}</div></div></div>` : ''}
      ${h.limits ? `<div class="w"><h3>${$t('比喻在哪里会误导你')}</h3><p class="how">${$t('任何比喻都有"推不下去"的地方。下面每个比喻，先说它帮你想通了什么，再说在哪类题上容易推错，最后给一个换着用的第二个比喻。做题推不通时，回来看一眼。')}</p><div class="scroll"><table class="stack dev"><thead><tr><th>${$t('比喻')}</th><th>${$t('帮你想通了')}</th><th>${$t('在哪类题上会推错')}</th><th>${$t('换一个比喻')}</th></tr></thead><tbody>${h.limits.map(r => `<tr>${r.map(x => `<td>${T(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>` : ''}`;
    if (h.fig) App.def('home', () => h.fig(document.getElementById('hFig'), { anim: fn => App.anim('home', fn) }));
  }
  const cheatTable = c => `<table><tbody>${(c.cheat || []).map(r => `<tr><td>${T(r[0])}</td><td>${T(r[1])}</td></tr>`).join('')}</tbody></table>`;
  function cheat(sec) {
    sec.innerHTML = `<div class="wrap"><div class="kicker">${$t('附录')}</div><h2>${$t('公式速查卡：每章只留最该记住的')}</h2><p class="lede">${$t('考前、实习时翻这一页就够了。左边是公式，右边是它在说什么。每章最上面一行是"一句话记住"。')}</p><div class="cheat" id="cheatBody"></div></div>`;
    App.def('cheat', () => { sec.querySelector('#cheatBody').innerHTML = ch.filter(c => c.n != null).map(c => `<div class="cc"><h3><span>${c.n} ${T(c.t)}</span><a href="#${c.id}">${$t('去本章 →')}</a></h3><p class="one hard">${T(c.sum)}</p><p class="one soft">${T(c.sumS || c.sum)}</p>${cheatTable(c)}${c.flow ? `<div class="cap" style="margin-top:10px">${$t('本章一图')}</div>` + flow(c.flow, true) : ''}</div>`).join(''); });
  }
  function terms(sec) {
    const L = I18N.lang, H = { zh: ['中文', 'Deutsch', 'English'], en: ['English', 'Deutsch', '中文'], de: ['Deutsch', 'English', '中文'] }[L];
    sec.innerHTML = `<div class="wrap"><div class="kicker">${$t('附录')}</div><h2>${$t('术语表：')}${H.map(x => `<span lang="${x === '中文' ? 'zh' : x === 'English' ? 'en' : 'de'}">${x}</span>`).join(' · ')}</h2><p class="lede">${$t('读德国讲义、看英文资料、和中文同学讨论时，同一个概念有三种叫法。下面按章节排列，可以搜索任一语言。')}</p>
      <input class="tsearch" id="tq" type="search" placeholder="${$t('搜索任一语言的写法')}" aria-label="${$t('搜索术语')}"><table class="terms stack" id="tt"></table>${cfg.syms ? `<div class="sym"><h3>${$t('符号对照')}</h3><table class="terms stack" id="ts"></table></div>` : ''}</div>`;
    App.def('terms', () => {
      const rows = (window.Gloss ? Gloss.D.map(e => ({ zh: e[0][0], de: e[2], en: e[3], c: e[4] })) : []).concat((cfg.terms || []).map(t => ({ zh: t[0], de: t[1], en: t[2], c: t[3] }))).filter((r, i, a) => r.de && a.findIndex(x => x.zh === r.zh) === i).sort((a, b) => a.c - b.c);
      const cell = r => { const zh = `<span lang="zh">${KIT.sub(r.zh)}</span>`; const de = KIT.sub(r.de), en = KIT.sub(r.en); return L === 'zh' ? [KIT.sub(r.zh), de, en] : L === 'en' ? [en, de, zh] : [de, en, zh]; };
      const tt = sec.querySelector('#tt'), q = sec.querySelector('#tq'), draw = () => { const s = q.value.trim().toLowerCase(), l = rows.filter(r => !s || [r.zh, r.de, r.en].some(x => String(x).toLowerCase().includes(s))); tt.innerHTML = `<thead><tr>${H.map(x => `<th${x === '中文' && L !== 'zh' ? ' lang="zh"' : ''}>${x}</th>`).join('')}<th>${$t('章节')}</th></tr></thead><tbody>${l.length ? l.map(r => `<tr>${cell(r).map(x => `<td>${x}</td>`).join('')}<td>${by['ch' + r.c] ? `<a href="#ch${r.c}">${name(by['ch' + r.c])}</a>` : ''}</td></tr>`).join('') : `<tr><td colspan="4">${$t('没有找到，换个写法试试。')}</td></tr>`}</tbody>`; };
      q.addEventListener('input', draw); draw();
      if (cfg.syms) sec.querySelector('#ts').innerHTML = `<thead><tr><th>${$t('物理量')}</th><th>${$t('国内教材常见')}</th><th>${$t('德国教材常见')}</th><th>${$t('英美教材常见')}</th><th>${$t('本站写法')}</th></tr></thead><tbody>${cfg.syms.map(r => `<tr>${r.map(x => `<td>${T(x)}</td>`).join('')}</tr>`).join('')}</tbody>`;
    });
  }

  /* ---------- 对外 ---------- */
  function setup(o) { cfg = Object.assign(cfg, o); }
  /* 同一章可以分几次写（正文、习题、速查分文件），后写的字段并进来 */
  function chapter(c) { if (by[c.id]) return Object.assign(by[c.id], c); by[c.id] = c; ch.push(c); return c; }
  function start() {
    I18N.page();
    document.title = $t(cfg.title); if (cfg.accent) document.documentElement.style.setProperty('--acc', `var(--${cfg.accent})`);
    ch.sort((a, b) => (a.n == null ? -1 : a.n) - (b.n == null ? -1 : b.n));
    let main = document.querySelector('main'); if (!main) { main = document.createElement('main'); document.body.prepend(main); }
    const top = D(`<header class="top"><div class="wrap"><a class="brand" href="#home">${T(cfg.title)}<small>${T(cfg.sub)}</small></a><div class="mode" role="group" aria-label="${$t('难度')}"><button type="button" data-m="soft" title="${$t(cfg.softTip || '比喻为主，不出推导')}">${$t('软核')}</button><button type="button" data-m="hard" title="${$t('公式、推导、例题、国内外教材写法')}">${$t('硬核')}</button></div><nav class="lelangs" aria-label="${$t('语言')}"></nav><a class="tohome" href="${cfg.root || '../../'}${I18N.lang}/" title="${$t('回到全部课程')}">← ${$t('全部课程')}</a></div><div class="wrap"><nav class="scroll" id="nav"><a href="#home">${$t('首页')}</a>${by.lab ? `<a href="#lab">${$t('实验台')}</a>` : ''}${ch.filter(c => c.n != null).map(c => `<a href="#${c.id}">${c.n} ${T(c.nav || c.t)}</a>`).join('')}<a href="#cheat">${$t('速查卡')}</a><a href="#terms">${$t('术语表')}</a></nav></div></header>`);
    main.before(top); I18N.nav(top.querySelector('.lelangs')); main.after(D(`<footer><div class="wrap"><p>${T(cfg.foot || '面向本科生的入门教程，不绑定任何一本教材。图里的曲线和读数由页面内的模型实时计算，用来理解趋势；具体器件以数据手册为准。')}</p></div></footer>`));
    const sec = {}; ['home', 'lab', ...ch.filter(c => c.n != null).map(c => c.id), 'cheat', 'terms'].forEach(id => { let s = document.getElementById('v-' + id); if (!s && (id !== 'lab' || by.lab)) { s = document.createElement('section'); s.id = 'v-' + id; s.dataset.view = id; s.hidden = true; s.dataset.todo = '1'; main.appendChild(s); } if (s) sec[id] = s; });
    const links = [...top.querySelectorAll('#nav a')], BUILD = { home, cheat, terms };
    function show() {
      let h = location.hash.slice(1); if (!sec[h]) h = 'home'; const s = sec[h];
      if (s.dataset.todo) { delete s.dataset.todo; (BUILD[h] || (x => build(by[h], x)))(s); }
      for (const k in sec) sec[k].hidden = k !== h;
      links.forEach(a => a.getAttribute('href') === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); const cur = links.find(a => a.getAttribute('href') === '#' + h); if (cur) cur.parentNode.scrollLeft = Math.max(0, cur.offsetLeft - cur.parentNode.clientWidth / 2);
      document.title = (by[h] ? by[h].n == null ? $t(by[h].t) : by[h].n + ' ' + $t(by[h].t) : '').replace(/[_{}]/g, '') + (by[h] ? ' · ' : '') + $t(cfg.title);
      App.activate(h); decorate(h); marks();
    }
    addEventListener('hashchange', () => { show(); scrollTo(0, 0); });
    const mb = [...top.querySelectorAll('.mode button')], setMode = m => { document.documentElement.dataset.mode = m; mb.forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); KIT.put('mode', m); };
    setMode(KIT.get('mode') || 'hard'); mb.forEach(b => b.addEventListener('click', () => setMode(b.dataset.m)));
    /* 手机上表格改成一行一卡：给每格补上列名 */
    new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while (p = p.previousElementSibling) i += p.colSpan; const t = c.closest('table'); c.dataset.l = t.rows[0] && t.rows[0].cells[i] ? t.rows[0].cells[i].textContent : ''; } }).observe(document, { childList: true, subtree: true });
    show(); I18N.keep(() => scrollY, y => setTimeout(() => scrollTo(0, y), 400)); document.documentElement.classList.remove('i18n-wait');
  }
  return { setup, chapter, start, ch, by, decorate, marks, block, why3, guess, tryBox, flow, exBox, T, HS, get cfg() { return cfg; } };
})();
