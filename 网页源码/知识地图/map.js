/* 首页的城市和说明。看到什么全由网址里的 # 决定：
   空 或 #1  全城，选一个街区进去   #lit/c1  刚修好 c1，回来看它亮   #all  全修好以后，再看一遍全城亮灯
   #2（选哪门课）  #2/c（只留这个街区，所有章节名都看得到）  #2/c5（某一章）  #3  #3/c5  #4  #4/ev（目标）  #4/e10/e3（到 e10，已经懂 e3） */
District.ready.then(function () {
  'use strict';
  const M = window.MAP, ROOT = '../', HOME = '../../' + I18N.lang + '/', $ = id => document.getElementById(id);
  const LAYERS = I18N.deep(['城市', '找一章', '谁连着谁', '我想做成…']), PLAY = h => I18N.link('play.html#' + h);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- 数据 ---------- */
  const N = {}, ORDER = []; const PLAYS = [...(window.LEVELS || []), ...(window.CTL_LEVELS || [])];      /* 电路关和控制关 */
  for (const k in M.nodes) M.nodes[k].forEach(([n, nav, t, s, plain]) => { const id = k + n; N[id] = { id, k, n, nav, t, s, plain, pre: [], next: [] }; ORDER.push(id); });
  /* 街区大关：不属于哪一章，自己占一栋楼 */
  PLAYS.filter(l => l.boss && M.courses[l.id[0]]).forEach(l => { N[l.id] = { id: l.id, k: l.id[0], n: '★', nav: $t('大关'), t: l.t, s: '', plain: l.story, pre: [], next: [], boss: 1 }; ORDER.push(l.id); });
  /* 城中心：跨课的大关，要的课都装了才出现 */
  const HUB = PLAYS.filter(l => l.needs && l.needs.every(k => M.courses[k])), AREA = { ...M.courses }; if (HUB.length) AREA.x = { name: $t('城中心'), q: $t('几门课合在一起，才修得好。'), color: '#ffd36b' };
  HUB.forEach(l => { N[l.id] = { id: l.id, k: 'x', n: '★', nav: l.t, t: l.t, s: '', plain: l.story, pre: [], next: [], boss: 1, uses: l.uses.filter(id => N[id]) }; ORDER.push(l.id); });
  const chapNo = x => x.boss ? $t('大关') : $t`第 ${x.n} 章`, stopsOf = k => ORDER.filter(id => N[id].k === k);
  const LINKS = [...M.NEED.map(l => [...l, true]), ...M.HELP.map(l => [...l, false])].map(([a, b, why, need], i) => ({ i, a, b, why, need }));
  LINKS.forEach(l => { N[l.b].pre.push(l); N[l.a].next.push(l); });
  const url = x => I18N.link(ROOT + encodeURIComponent(M.courses[x.k].dir) + '/index.html#ch' + x.n);
  function closure(ids) { const s = new Set(), go = id => { if (s.has(id)) return; s.add(id); N[id].pre.forEach(l => l.need && go(l.a)); }; ids.forEach(go); return s; }
  /* 排出学习顺序：先修在前；同一门课尽量连着学 */
  function sorted(set) {
    const out = [], left = new Set(set); let last = '';
    while (left.size) {
      const ok = [...left].filter(id => N[id].pre.every(l => !l.need || !left.has(l.a)));
      if (!ok.length) throw new Error('prerequisite cycle: ' + [...left]);
      ok.sort((x, y) => (N[y].k === last) - (N[x].k === last) || ORDER.indexOf(x) - ORDER.indexOf(y));
      out.push(ok[0]); left.delete(ok[0]); last = N[ok[0]].k;
    }
    return out;
  }

  /* ---------- 城市和楼上的字 ---------- */
  const names = $('names'), stop = {}, zone = {}, GAMES = PLAYS.filter(l => N[l.id]), COLOR = {};
  const css = document.createElement('style'); for (const k in AREA) { COLOR[k] = AREA[k].color; css.textContent += `.k-${k}{--k:${COLOR[k]}}`; } document.head.append(css);
  const starsOf = id => { try { return ((JSON.parse(localStorage.getItem('city.v1')) || {})[id] || []).filter(Boolean).length; } catch (e) { return 0; } };
  const won = () => { try { const w = JSON.parse(localStorage.getItem('city.v1')) || {}, o = {}; GAMES.forEach(l => { if ((w[l.id] || [])[0]) o[l.id] = true; }); return o; } catch (e) { return {}; } };
  const next = k => GAMES.find(l => N[l.id].k === k && !won()[l.id]), broken = k => GAMES.filter(l => N[l.id].k === k && !won()[l.id]).length, chaps = k => $t`${M.nodes[k].length} 章`, size = k => k === 'x' ? broken(k) ? $t`${broken(k)} 处坏了` : $t('修好了，灯亮着。') : chaps(k) + (broken(k) ? ' · ' + $t`${broken(k)} 处坏了` : '');
  for (const k in AREA) { const b = zone[k] = document.createElement('button'); b.type = 'button'; b.className = 'zone k-' + k; b.dataset.h = '2/' + k; b.innerHTML = `<b>${esc(AREA[k].name)}</b><small>${k === 'x' ? $t('大关') : chaps(k)}</small>`; names.append(b); }
  ORDER.forEach(id => { const b = stop[id] = document.createElement('button'), g = GAMES.find(l => l.id === id); b.type = 'button'; b.className = 'stop k-' + N[id].k + (g ? ' game' : ''); b.dataset.id = id; b.innerHTML = g ? `<i>${N[id].n}</i><span class="g">${esc(g.t)}</span><span class="c">${esc(N[id].nav)}</span><em></em>` : `<i>${N[id].n}</i><span>${esc(N[id].nav)}</span>`; names.append(b); });
  const city = City.mount($('city'), { courses: M.courses, nodes: Object.fromEntries(Object.keys(M.nodes).map(k => [k, stopsOf(k).map(id => [id.slice(1)])])), center: HUB.map(l => l.id), games: GAMES.map(l => l.id), color: COLOR, hover: k => point(k), pick: (id, k) => { if (id && near()) go('2/' + id); else if (k && k !== sole) go('2/' + k); } });
  /* 只看一个街区时 sole 是它的编号。放大到两栋楼之间放得下一个名字，章节名就出现 */
  let showing = new Set(), sole = null; const near = () => !!sole || city.gap > (phone() ? 60 : 110);
  const onshow = () => /^(lit|all)$/.test(read()[0]);      /* 正在看灯亮起来：别的先不动 */
  function point(k) { if (!document.body.classList.contains('home') || onshow()) return; city.mark(k ? { on: stopsOf(k) } : null); document.querySelectorAll('[data-zone]').forEach(b => b.classList.toggle('hot', b.dataset.zone === k)); for (const j in zone) zone[j].classList.toggle('hot', j === k); }
  /* 看全城时，每个街区最多挂两块牌子，先挂还没修的，免得挤成一团 */
  const signs = () => { const w = won(), o = new Set(); for (const k in AREA) GAMES.filter(l => N[l.id].k === k).sort((a, b) => !!w[a.id] - !!w[b.id]).slice(0, 2).forEach(l => o.add(l.id)); return o; }; let hung = signs();
  city.tick = () => {
    const w = $('city').clientWidth, h = $('city').clientHeight, used = [], close = near(), gap = city.gap, H = $('hero'), edge = phone() || !document.body.classList.contains('home') ? 0 : H.offsetLeft + H.offsetWidth + 14, floor = phone() && document.body.classList.contains('home') && !close ? H.offsetTop + H.querySelector('h2').offsetTop : 1e9;      /* 说明占到哪里：电脑在左边，手机在下边 */ let mid = null, far = 1e9;
    document.body.classList.toggle('browse', close && document.body.classList.contains('home') && !onshow());
    names.classList.toggle('near', close); names.classList.toggle('slim', close && gap < (I18N.lang === 'zh' ? 165 : 300)); names.classList.toggle('tight', close && gap < 125); names.style.setProperty('--w', Math.floor(Math.max(56, gap - 5)) + 'px');
    /* 重要的先摆；会压住别人的就先不显示。只看一个街区时，它的名字一个都不藏 */
    ORDER.map(id => [id, showing.has(id) ? 1 : stop[id].classList.contains('game') ? 2 : 3]).sort((a, b) => a[1] - b[1]).forEach(([id, lv]) => {
      const b = stop[id], p = city.at(id, close ? Math.min(city.place[id].h, 3.4) : null); let on = p.ok && p.x > -40 && p.x < w + 40 && p.y > (close ? 86 : 0) && p.y < h + 20 && (sole ? N[id].k === sole : (lv < 2 || lv === 2 && hung.has(id) && N[id].k !== 'x') && !(phone() && lv === 2) || close);
      if (on) { const s = b.offsetWidth / 2 || 40, t = b.offsetHeight || 32; if (!close) p.x = Math.max(s + Math.max(6, edge), Math.min(w - s - 6, p.x)); const q = [p.x - s, p.y - t, p.x + s, p.y]; if (!sole && used.some(u => q[0] < u[2] && q[2] > u[0] && q[1] < u[3] && q[3] > u[1])) on = false; else used.push(q); }
      b.classList.toggle('off', !on); b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`;
    });
    /* 课名：全城时四个都在；放大以后，留下画面中间那个，贴在上边，一直看得到自己在哪门课 */
    for (const k in zone) { const p = city.zone(k), S = stopsOf(k).filter(id => k === 'x' || !N[id].boss), c = city.at(S[Math.floor(S.length / 2)], 0), d = Math.hypot(c.x - w * (city.free[0] + city.free[2]) / 2, c.y - h * (city.free[1] + city.free[3]) / 2); zone[k].p = p; if (d < far) { far = d; mid = k; } }
    for (const k in zone) {
      const p = zone[k].p, s = zone[k].offsetWidth / 2 || 50, t = zone[k].offsetHeight / 2 || 20, top = (phone() ? h * city.free[1] : 74) + t; let on = sole ? k === sole : close ? !showing.size && (k === mid || p.x > 0 && p.x < w && p.y > top && p.y < h - 20) : !showing.size;
      if (!close) p.x = Math.max(s + Math.max(6, edge), Math.min(w - s - 6, p.x)); if (on && close && k !== mid) p.y -= 24;
      if (on && close && k === mid) { p.y = Math.max(p.y - 24, top); p.x = Math.max(s + 8, Math.min(w * city.free[2] - s - 8, p.x)); }
      const y0 = p.y, slot = k === 'x' && !close, hit = () => used.some(u => p.x - s < u[2] && p.x + s > u[0] && p.y - t < u[3] && p.y + t > u[1]); for (let n = 0; n < (close ? 9 : 3) && hit() && !slot; n++) p.y -= 24; if (slot) { const d = [0, 24, -24, 48, -48, 72].find(q => { p.y = y0 + q; return !hit(); }); if (d == null) on = false; }      /* 城中心夹在四个街区中间，牌子最后摆，只在自己跟前找空地 */ if (close && k === mid) p.y = Math.max(p.y, top);
      if (!close && !slot && (p.y < top || hit())) for (p.y = Math.max(y0, top); p.y < h - t - 20 && hit();) p.y += 12;      /* 上面没有空地就往下找 */
      if (p.y + t > floor) on = false;      /* 手机上被标题盖住的不显示，下面的四个入口有名字 */
      if (!close && on) used.push([p.x - s, p.y - t, p.x + s, p.y + t]);      /* 街区的牌子也互相让开 */
      zone[k].style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`; zone[k].classList.toggle('off', !on);
    }
  };
  function lamps() { hung = signs(); const w = won(), n = sole && next(sole); city.power(w); city.target(n && n.id); GAMES.forEach(l => { const c = stop[l.id].classList; c.toggle('fixed', !!w[l.id]); c.toggle('aim', !!n && n.id === l.id); stop[l.id].lastElementChild.textContent = w[l.id] ? $t('亮了') : $t('坏了'); }); }
  /* 画面里哪一块没被说明挡住：[左, 上, 右, 下] */
  const phone = () => innerWidth <= 920, room = panel => phone() ? [0, 0.17, 1, panel ? (sole ? 0.6 : 0.5) : 0.56] : panel ? [0, 0.08, 1 - 400 / innerWidth, 1] : [0.42, 0.06, 0.98, 0.98];
  function paint({ on = [], lit = [], near = [], links = [], dim = false, soft = false }) {
    const A = new Set(on), B = new Set(lit), C = new Set(near); showing = new Set([...on, ...lit, ...near]);
    for (const id in stop) { const c = stop[id].classList; c.toggle('on', A.has(id)); c.toggle('lit', B.has(id)); A.has(id) ? stop[id].setAttribute('aria-current', 'true') : stop[id].removeAttribute('aria-current'); }
    city.mark(showing.size ? { on: [...A, ...C], lit, dim } : null); city.links(links.map(l => [l.a, l.b, COLOR[N[l.a].k], soft || !l.need]));
    const small = innerWidth < (phone() ? 921 : 1300);      /* 地方小，就更俯视一点，行距才拉得开 */
    if (sole) return city.fly({ k: sole, free: room(true), pad: phone() ? 8 : small ? 10.5 : 13, el: small ? 1.02 : 0, min: 26, speed: 2.4 });
    if (phone() && on.length) city.fly({ ids: on.slice(0, 1), free: room(true), min: 44 });      /* 手机上只装得下它自己 */
    else if (showing.size) city.fly({ ids: on.length && !lit.length && near.length < 9 ? [...A, ...C] : [...showing], free: room(true), min: 40 });
  }

  /* ---------- 右侧 ---------- */
  const side = $('side');
  const gameRow = l => `<li><a class="row k-${N[l.id].k}" href="${PLAY(l.id)}"><span class="n">${N[l.id].n}</span><b>${esc(l.t)}</b><small>${won()[l.id] ? `<span class="stars" role="img" aria-label="${$t`三颗星里拿到 ${starsOf(l.id)} 颗`}">${[1, 2, 3].map(i => `<i${i <= starsOf(l.id) ? ' class="on"' : ''}>★</i>`).join('')}</span> <span class="done">${$t('修好了，灯亮着。')}</span>` : esc(l.story)}</small></a></li>`;
  const row = (id, text) => `<li><button type="button" class="row k-${N[id].k}" data-id="${id}"><span class="n">${N[id].n}</span><b>${esc(N[id].t)}</b><small>${esc(text)}</small></button></li>`;
  const linkRow = l => `<li><button type="button" class="row link" data-id="${l.b}" data-hot="${l.i}"><b><em class="k-${N[l.a].k}">${esc(N[l.a].nav)}</em> → <em class="k-${N[l.b].k}">${esc(N[l.b].nav)}</em></b><small>${esc(l.why)}</small></button></li>`;
  const list = items => `<ul class="list">${items.join('')}</ul>`;
  const where = x => `<p class="where k-${x.k}">${esc(AREA[x.k].name)} · ${chapNo(x)}</p>`;
  const cross = LINKS.filter(l => N[l.a].k !== N[l.b].k);
  const dash = d => `<svg width="30" height="8" aria-hidden="true"><path d="M0 4h30" stroke="currentColor" stroke-width="2.2"${d ? ' stroke-dasharray="6 5"' : ''}/></svg>`;
  const legend = `<p class="key"><span>${dash(0)}${$t('先学它')}</span><span>${dash(1)}${$t('卡住时再补')}</span></p>`;
  const around = x => ({ on: [x.id], near: [...x.pre.map(l => l.a), ...x.next.map(l => l.b)], links: [...x.pre, ...x.next], dim: true });

  function whyLists(x) {
    const need = x.pre.filter(l => l.need), help = x.pre.filter(l => !l.need);
    return (need.length ? `<h3>${$t('先要懂')}</h3>${list(need.map(l => row(l.a, l.why)))}` : '')
      + (help.length ? `<h3>${$t('卡住时可以补')}</h3>${list(help.map(l => row(l.a, l.why)))}` : '')
      + (x.next.length ? `<h3>${$t('学完能用在')}</h3>${list(x.next.map(l => row(l.b, l.why)))}` : '');
  }
  function chapter(x) {
    if (x.boss) { side.innerHTML = `${where(x)}<h2>${esc(x.t)}</h2><p>${esc(x.plain)}</p><a class="go" href="${PLAY(x.id)}">${won()[x.id] ? $t`再玩一次：${esc(x.t)}` : $t`去修：${esc(x.t)}`}</a><button type="button" class="go alt" data-h="2/${x.k}">${x.uses ? $t('看城中心') : $t('看整个街区')}</button>${x.uses ? `<h3>${$t('用到这几章')}</h3>${list(x.uses.map(id => `<li><button type="button" class="row k-${N[id].k}" data-id="${id}"><span class="n">${N[id].n}</span><b>${esc(N[id].t)}</b><small>${esc(M.courses[N[id].k].name)}</small></button></li>`))}` : ''}`; return paint({ on: [x.id], dim: true }); }
    const need = x.pre.filter(l => l.need).map(l => N[l.a].nav);
    side.innerHTML = `${where(x)}<h2>${esc(x.t)}</h2><p>${esc(x.plain)}</p><p class="m">${esc(x.s)}</p>
      <p>${need.length ? $t`先要懂：${esc(need.join($t('、')))}。都会了就直接进去。` : $t('不需要先修，可以直接开始。')}</p>
      ${GAMES.filter(l => l.id === x.id).map(l => `<a class="go k-${x.k}" href="${PLAY(l.id)}">${won()[l.id] ? $t`再玩一次：${esc(l.t)}` : $t`去修：${esc(l.t)}`}</a>`).join('')}<a class="go k-${x.k}${GAMES.some(l => l.id === x.id) ? ' alt' : ''}" href="${esc(url(x))}">${$t('进入这一章')}</a><button type="button" class="go alt" data-h="4/${x.id}">${$t('怎么学到这里')}</button>${whyLists(x)}`;
    const q = around(x), mine = id => N[id].k === x.k; paint({ ...q, near: q.near.filter(mine), links: q.links.filter(l => mine(l.a) && mine(l.b)) });      /* 别的街区收起来了，跨课的联系写在右边 */
  }
  /* 全修好了。从最后修好的那一处开始亮，铺满全城 */
  function finale(back, w) {
    const n = GAMES.length, stars = GAMES.reduce((s, l) => s + starsOf(l.id), 0), more = GAMES.find(l => starsOf(l.id) < 3), w2 = { ...w };
    $('hero').innerHTML = `<h2>${$t('全城来电了')}</h2><p>${back ? $t`最后一处，“${esc(back.t)}”，也修好了。` : ''}${$t`${n} 处全都修好，${3 * n} 颗星拿到 ${stars} 颗。这座城的每一盏灯，都是你点亮的。`}</p>${more ? `<a class="start" href="${PLAY(more.id)}"><small>${$t('还有星星没拿满')}</small>${$t`再试试：${esc(more.t)}`}</a>` : `<a class="start" href="${PLAY('lab')}"><small>${$t('星星拿满了')}</small>${$t('去工坊，搭一个自己的')}</a>`}<p class="more"><button type="button" class="learn" data-h="all">${$t('再看一遍')}</button> <button type="button" class="learn" data-h="1">${$t('回到城里')}</button></p>`;
    showing = new Set(); for (const id in stop) stop[id].classList.remove('on', 'lit'); city.mark(null); city.links([]); side.innerHTML = ''; city.target(null);
    if (back) { delete w2[back.id]; city.power(w2); city.fly({ ids: [back.id], free: room(false), min: 40, speed: 5 }); } else { city.power({}); city.fly({ free: room(false), speed: 2.4 }); }
    V.t1 = setTimeout(() => city.finale(back && back.id), 1100); V.t2 = setTimeout(() => city.fly({ free: room(false), speed: 0.8 }), 2600);
  }
  const V = {
    /* 首页：选一个街区。不替人决定先学哪门 */
    1(a) {
      const w = won(), done = Object.keys(w).length, back = a && GAMES.find(l => l.id === a && w[l.id]), k = back && N[a].k, n = back && next(k), left = GAMES.length - done, party = !left && done && (back || a === 'all'); document.body.classList.toggle('party', !!party); if (party) return finale(back, w);
      $('hero').innerHTML = back
        ? `<h2>${$t('这一片亮了')}</h2><p>${$t`${esc(back.t)}修好了，附近的楼都有电了。`}</p>${n ? `<a class="start" href="${PLAY(n.id)}"><small>${$t('这个街区还有一处')}</small>${$t`去修：${esc(n.t)}`}</a>` : `<button type="button" class="start" data-h="2/${k}">${$t`逛逛${esc(AREA[k].name)}`}</button>`}<p class="more"><button type="button" class="learn" data-h="1">${$t('换一个街区')}</button></p>`
        : `<h2>${!done ? $t('全城停电了') : left ? $t('还有地方是黑的') : $t('全城都亮着')}</h2><p>${$t('想从哪个街区开始？一个街区是一门课，挑想学的直接进去。')}</p><div class="doors">${Object.keys(M.courses).map(j => `<button type="button" class="door k-${j}" data-h="2/${j}" data-zone="${j}"><b>${esc(M.courses[j].name)}</b><span>${esc(M.courses[j].q)}</span><small>${size(j)}</small></button>`).join('')}</div>${HUB.length ? `<button type="button" class="door hub k-x" data-h="2/x" data-zone="x"><b>${esc(AREA.x.name)}</b><span>${esc(AREA.x.q)}</span><small>${size('x')}</small></button>` : ''}<button type="button" class="learn" data-h="4">${$t('不知道选哪个？从想做成的东西倒着找')}</button><p class="rest">${left ? '' : `<a href="#all">${$t('再看一遍全城亮灯')}</a>`}<a href="${HOME}#film">${$t('宣传片')}</a><a href="${HOME}#notes">${$t('讲义和答案')}</a><a href="${HOME}#main">${$t('全部课程')}</a></p>`;
      showing = new Set(); for (const id in stop) stop[id].classList.remove('on', 'lit'); city.mark(null); city.links([]); side.innerHTML = '';
      if (back) { const w2 = { ...w }; delete w2[back.id]; city.power(w2); city.fly({ ids: [back.id], free: room(false), min: 40, speed: 5 }); V.t1 = setTimeout(() => city.wave(back.id), 900); V.t2 = setTimeout(() => { sole = k; city.only(k); city.fly({ k, free: room(false), pad: phone() ? 8 : 11, el: phone() ? 1.02 : 0, speed: 1.1 }); }, 4200); }
      else city.fly({ free: room(false), speed: 2.4 });
    },
    2(a) {
      if (N[a]) return chapter(N[a]);
      const doors = j => `<div class="pick">${Object.keys(AREA).map(i => `<button type="button" data-h="2/${i}" aria-pressed="${i === j}">${esc(AREA[i].name)}</button>`).join('')}</div>`;
      if (!sole) { side.innerHTML = `<h2>${$t('想学哪一门？')}</h2><p>${$t('选一门，城里只留下它的街区。知道要找什么，就在上面搜。')}</p><ul class="list">${Object.keys(AREA).map(j => `<li><button type="button" class="row link k-${j}" data-h="2/${j}"><b class="kc">${esc(AREA[j].name)}</b><small>${esc(AREA[j].q)} ${size(j)}</small></button></li>`).join('')}</ul>`; paint({}); return city.fly({ free: room(true) }); }
      if (sole === 'x') { side.innerHTML = `${doors('x')}<h2 class="k-x kc">${esc(AREA.x.name)}</h2><p>${$t('各个街区在这里碰头。这里坏了的东西，一门课修不好，要几门课合起来。全修好，钟楼就亮。')}</p><h3>${$t('这里坏了的地方')}</h3>${list(HUB.map(gameRow))}`; return paint({ near: stopsOf('x'), dim: true }); }
      const k = sole, first = N[k + M.nodes[k][0][0]], G = GAMES.filter(l => N[l.id].k === k);
      side.innerHTML = `${doors(k)}<h2 class="k-${k} kc">${esc(M.courses[k].name)}</h2><p>${esc(M.courses[k].q)}</p><a class="go" href="${esc(url(first))}">${$t('从第一章开始')}</a>${G.length ? `<h3>${$t('这里坏了的地方')}</h3>${list(G.map(gameRow))}` : ''}<h3>${$t`全部 ${M.nodes[k].length} 章`}</h3>${list(M.nodes[k].map(([n, , , t]) => row(k + n, t)))}`;
      paint({ near: stopsOf(k), dim: true });
    },
    3(a) {
      const x = N[a];
      if (x) {
        side.innerHTML = `${where(x)}<h2>${$t`${esc(x.nav)}和谁连着`}</h2>${legend}<button type="button" class="x-btn" data-h="3">${$t('看全部跨课程的联系')}</button>${whyLists(x)}`;
        return paint(around(x));
      }
      side.innerHTML = `<h2>${$t('各门课在哪里接上')}</h2><p>${$t`一共 ${cross.length} 处。点任意一站，看它和前后各章为什么连着。`}</p>${list(cross.map(linkRow))}`;
      paint({ near: cross.flatMap(l => [l.a, l.b]), links: cross, dim: true, soft: true });
    },
    4(a, b) {
      const g = M.goals.find(q => q.id === a) || (N[a] && { id: a, t: $t`学会${N[a].t}`, to: [a], d: N[a].s });
      const chips = `<div class="pick">${M.goals.map(q => `<button type="button" data-h="4/${q.id}" aria-pressed="${!!g && q.id === g.id}">${esc(q.t)}</button>`).join('')}</div>`;
      if (!g) {
        side.innerHTML = `<h2>${$t('你想做成什么？')}</h2><p>${$t('选一个目标，城里会亮出一条路，照着走就行。')}</p>${chips}`;
        paint({}); return city.fly({ free: room(true) });
      }
      const all = closure(g.to), known = N[b] ? closure([b]) : new Set(), path = sorted([...all].filter(id => !known.has(id))), inPath = new Set(path);
      const seen = new Set(), help = LINKS.filter(l => !l.need && inPath.has(l.b) && !all.has(l.a) && !known.has(l.a) && !seen.has(l.a) && seen.add(l.a));
      const later = [...new Set(path.map(id => N[id].k))].map(k => [k, M.nodes[k].map(q => k + q[0]).filter(id => !all.has(id) && !known.has(id) && !seen.has(id))]).filter(q => q[1].length);
      const skip = N[b] ? `<p>${$t`已经懂“${esc(N[b].t)}”，它和它的先修都跳过了。`} <button type="button" class="x-btn" data-h="4/${g.id}">${$t('不跳过')}</button></p>` : '';
      const ask = !N[b] && path.length > 1 ? `<h3>${$t('有些已经懂了？')}</h3><p>${$t('选最靠后的一章，它的先修会一起跳过。')}</p><div class="pick">${path.slice(0, -1).map(id => `<button type="button" data-h="4/${g.id}/${id}">${esc(N[id].nav)}</button>`).join('')}</div>` : '';
      side.innerHTML = `<h2>${esc(g.t)}</h2><p>${esc(g.d)}</p>${skip}
        ${path.length ? `<h3>${$t`现在先学这 ${path.length} 章，按这个顺序`}</h3>${list(path.map(id => row(id, N[id].s)))}` : `<p>${$t('这个目标需要的你都懂了，可以换下一个目标。')}</p>`}
        ${help.length ? `<h3>${$t('卡住时再补')}</h3>${list(help.map(l => row(l.a, l.why)))}` : ''}
        ${later.length ? `<h3>${$t('可以以后再学')}</h3>${later.map(([k, ids]) => `<p><b class="kc k-${k}">${esc(M.courses[k].name)}</b>${$t`：${ids.map(id => esc(N[id].nav)).join($t('、'))}。`}</p>`).join('')}` : ''}${ask}<h3>${$t('换一个目标')}</h3>${chips}`;
      paint({ on: g.to.filter(id => inPath.has(id)), lit: path, near: help.map(l => l.a), links: path.slice(1).map((id, i) => ({ i: 'p' + i, a: path[i], b: id, need: true })), dim: true });
    }
  };

  /* ---------- 网址 ↔ 画面 ---------- */
  const read = () => location.hash.slice(1).split('/');
  const tabs = document.querySelector('.layers');
  tabs.innerHTML = LAYERS.map((t, i) => `<button type="button" data-tab="${i + 1}">${t}</button>`).join('');
  function render() {
    let [l, a, b] = read(); if (!V[l] || l === 'save') { b = null; a = l === 'lit' ? a : l === 'all' ? 'all' : null; l = '1'; } else if (l === '1') a = null;
    sole = l === '2' ? (N[a] ? N[a].k : AREA[a] ? a : null) : null; city.only(sole);
    document.body.classList.toggle('home', l === '1'); document.body.classList.toggle('one', !!sole); clearTimeout(V.t1); clearTimeout(V.t2); document.body.classList.remove('party'); city.finale(false); lamps();
    [...tabs.children].forEach(t => t.setAttribute('aria-pressed', t.dataset.tab === l));
    V[l](a, b); side.scrollTop = 0;
  }
  const go = h => { if (location.hash.slice(1) === h) render(); else location.hash = h; };
  addEventListener('hashchange', render);
  const q = $('q'), hits = $('hits'), hide = () => { hits.hidden = true; };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const [l, a] = read(), d = b.dataset;
    if (d.h) return go(d.h);
    if (d.tab) return go(d.tab === '1' || l === '1' || !N[a] || N[a].boss ? d.tab : d.tab + '/' + a);      /* 换层时留着选中的那一章 */
    if (!d.id) return;
    if (GAMES.some(g => g.id === d.id) && names.contains(b) && !near() && l !== '3' && l !== '4') { location.href = PLAY(d.id); return; }      /* 坏了的地方，一点就进去修 */
    if (N[d.id].boss) return go('2/' + d.id);
    if (hits.contains(b)) { q.value = ''; hide(); go('2/' + d.id); }
    else if (l === '3' || (l === '4' && b.classList.contains('stop'))) go(l + '/' + d.id);   /* 第四层点地图是换终点，点右边清单是看这一章 */
    else go('2/' + d.id);
  });

  /* ---------- 从一个知道的词找到位置 ---------- */
  const IDX = [];
  ORDER.forEach(id => {
    const x = N[id]; IDX.push([x.nav.replace(/\u00ad/g, ""), id, 0], [x.t, id, 0]); x.s.split(/[，、；,;]\s*/).forEach(w => IDX.push([w, id, 1]));
    (window.MAP_TERMS[id] || []).forEach(s => s.split('|').forEach(w => IDX.push([w, id, 1])));
  });
  function find(text) {
    const s = text.trim().toLowerCase(), best = {}; if (!s) return [];
    IDX.forEach(([w, id, lv]) => {
      const t = w.toLowerCase(), i = t.indexOf(s); if (i < 0) return;
      const v = (t === s ? 0 : i === 0 ? 2 : 4) + lv + t.length / 100;
      if (!best[id] || v < best[id][0]) best[id] = [v, w];
    });
    return Object.keys(best).sort((x, y) => best[x][0] - best[y][0]).slice(0, 8).map(id => [id, best[id][1]]);
  }
  function search() {
    if (!q.value.trim()) return hide();
    const top = find(q.value);
    hits.innerHTML = top.length ? top.map(([id, w], i) => `<li><button type="button" data-id="${id}" class="${i ? '' : 'on'}"><b>${esc(w)}</b><small>${esc(AREA[N[id].k].name)} · ${chapNo(N[id])} · ${esc(N[id].t)}</small></button></li>`).join('') : `<li><p>${$t('地图上没有这个词。换个短一点的，或者从“我想做成…”里选目标。')}</p></li>`;
    hits.hidden = false;
  }
  q.addEventListener('input', search); q.addEventListener('focus', search);
  q.addEventListener('keydown', e => {
    const B = [...hits.querySelectorAll('button')], i = B.findIndex(b => b.classList.contains('on'));
    if (e.key === 'Escape') hide();
    else if (e.key === 'Enter' && !hits.hidden && B[i]) { e.preventDefault(); B[i].click(); }
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && B.length) {
      e.preventDefault(); const j = (i + (e.key === 'ArrowDown' ? 1 : B.length - 1)) % B.length;
      B[i].classList.remove('on'); B[j].classList.add('on'); B[j].scrollIntoView({ block: 'nearest' });
    }
  });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.find')) hide(); });
  /* 指到首页的入口或城里的课名，那个街区就亮起来 */
  ['pointerover', 'focusin'].forEach(t => $('hero').addEventListener(t, e => { const b = e.target.closest('[data-zone]'); point(b ? b.dataset.zone : null); })); $('hero').addEventListener('pointerleave', () => point(null));
  for (const k in zone) { zone[k].addEventListener('pointerenter', () => point(k)); zone[k].addEventListener('pointerleave', () => point(null)); }

  document.querySelector('.lab').href = PLAY('lab');
  render();
  /* 窗口变宽变窄，重新对准（手机地址栏收放只变高度，不管） */
  let wide = innerWidth, wait = 0; addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; clearTimeout(wait); wait = setTimeout(() => { if (!onshow()) render(); }, 200); });
  addEventListener('pageshow', e => { if (e.persisted) render(); });      /* 修完按后退回来，灯也要亮 */
  window.MapApp = { city, N, AREA, stopsOf, LINKS, closure, sorted, url, find };
});
