/* 关卡和工坊的页面。#c1 = 某一关；#lab、#lab/mirror = 工坊（某个模板）。
   过关记录只存在本机：localStorage 'city.v1' = { c1: [1, 1, 0], … }，三个数是三颗星。 */
(function () {
  'use strict';
  const KEY = 'city.v1', main = document.getElementById('main'), title = document.getElementById('title');
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let live = null, timers = [], tick = 0;
  const wait = (f, ms) => timers.push(setTimeout(f, ms));

  /* ---------- 关卡 ---------- */
  function level(L) {
    title.textContent = L.t; document.title = L.t + ' · ' + $t('全城来电'); document.getElementById('back').href = I18N.link('index.html#2/' + L.id.replace(/(\d+|X)$/, '')); document.body.className = 'level';
    let v = 0, hints = 0, goal = 1, set = null, busy = false, fresh = true, tried = false, idle = 0, fixed = null, tall = {}, since = Date.now(); const got = (read()[L.id] || [0, 0, 0]).slice(), now = [0, 0, 0];
    main.innerHTML = `<section class="goal" id="goal" aria-live="polite"></section><div class="hint" id="hint" hidden></div><div id="bench"></div>`;
    const $ = id => document.getElementById(id);
    const save = n => { now[n - 1] = got[n - 1] = 1; try { const a = read(); a[L.id] = got; localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { } };
    const bench = live = Bench.mount($('bench'), { circuit: LevelKit.start(L, 0), size: L.size, edit: L.edit, swap: L.swap, turn: L.turn, alt: L.alt, loud: L.loud, lists: L.lists, rms: L.rms, line: L.line, sound: L.sound, flick: L.flick, gates: L.gates, map: L.map, logic: L.logic, tip: L.tip, noprobe: !!L.tip, float: true, lamp: L.lamp, rough: L.rough, tight: L.tight, beat: L.beat, on: judge, touch: lead }), fx = bench.fx;
    window.PLAY = { bench, L, skip: () => fx.skip(), state: () => ({ v, goal, got, now, busy }), hand: () => { help = Date.now() + 20000; rest = 0; lead(); } };

    /* 手：每个街区的第一关一直带着走；后面的关先让人自己想，35 秒没有进展、手也停下了，或者要了提示，才出来指一下 */
    const coach = /^[^x]1$/.test(L.id), STUCK = 35000; let key = null, rest = 0, help = 0, step = 0; const act = () => { rest = Date.now() + 7000; lead(); };
    function lead() {
      if (!live || live !== bench || busy || fx.busy()) return; const won1 = now[0] || goal > 1, q = won1 ? null : L.guide({ c: bench.circuit(), sel: bench.sel, wire: bench.wire, n: step }), k = q && q[1] + (/\./.test(q[0]) ? q[0] : '');
      const t = Date.now(), led = coach || t < help; if (k !== key) { key = k; if (led) rest = 0; } fx.point(q && t >= (led ? rest : Math.max(rest, since + STUCK)) ? q[0] : null, q && q[1]);
    }
    tick = setInterval(() => { step++; lead(); }, 1600); $('bench').addEventListener('input', act); $('bench').addEventListener('click', act);
    if (got[0]) lead(); else { busy = 'intro'; fx.play(L.intro.map(q => ({ at: q.at, t: esc(q.t) })), () => { if (busy === 'intro') busy = false; since = Date.now(); lead(); }); }

    function judge(r, c) {
      if (busy === 'demo' || busy === 'after') return; const s = goal < 3 ? L['star' + goal] : null, off = LevelKit.detour(L, c); let ok = false, why = '';
      if (s) { ok = r.ok && !r.msg.some(m => m.lv === 'err') && !off && s.ok(r, c); if (!ok && r.ok) why = off || s.why(r, c); }
      since = Date.now(); if (live) bench.tell(ok || goal > 2 ? '' : why); jobs(r, c, ok);
      /* 正拖着滑块时只是路过，松手才算数；结果不对了，庆祝也收起来 */
      if (live && !ok) bench.fx.calm();
      if (ok && live && bench.sliding && !now[goal - 1]) { fresh = false; show('go', goal, $t('就是这里，松手就行。')); return nag(); }
      if (ok && !now[goal - 1] && live) { bench.fx.win(L.lamp); bench.fx.point(null); }
      if (ok) { save(goal); if (goal === 1 && !(live && bench.sliding) && L.star2.ok(r, c)) { save(2); show('win', 2); } else show('win', goal); } else show('go', goal, why);
      fresh = false; nag();
    }
    /* 有几处坏的关：修好一处就打勾，当场说一声 */
    function jobs(r, c, all) {
      if (!L.jobs) return; const was = fixed; fixed = L.jobs.map(q => all || !!(r.ok && q.ok(r, c))); if (!was || !live || all || fresh || bench.sliding) { if (live && bench.sliding) fixed = was; return; }
      const i = fixed.findIndex((x, i) => x && !was[i]), left = fixed.filter(x => !x).length; if (i < 0) return; fx.good(L.jobs[i].at); bench.say(left ? $t`修好一处：${L.jobs[i].t}。还剩 ${left} 处。` : $t`修好一处：${L.jobs[i].t}。`);
    }
    function list() { return L.jobs && goal === 1 && fixed ? `<ul class="jobs">${L.jobs.map((q, i) => `<li${fixed[i] ? ' class="on"' : ''}>${esc(q.t)}</li>`).join('')}</ul>` : ''; }
    /* 一阵子没过关，提示按钮闪一下；不自己弹出来 */
    function nag() { clearTimeout(idle); idle = setTimeout(() => { const b = $('goal') && $('goal').querySelector('[data-a=hint]'); if (b) b.classList.add('nudge'); }, 20000); timers.push(idle); }

    function show(what, n, why) {
      const g = $('goal'); if (!g) return; g.className = 'goal' + (what === 'win' ? ' win' : '');
      if (what === 'win') {
        const more = n === 1 ? 2 : n === 2 ? 3 : 0;
        g.innerHTML = `<div>${starRow(got)}<b>${n === 3 ? $t('算得准，一次就亮。') : n === 2 ? $t('调得正好！') : $t('修好了！')}</b><p>${esc(L.win)}</p>${more ? `<p>${$t`还可以试试：${esc(L['star' + more].t)}。`}</p>` : ''}</div><div class="acts">${nextOf(L)}${more ? `<button type="button" class="btn" data-a="more" data-n="${more}">${$t('试试看')}</button>` : ''}</div>`;
      } else g.innerHTML = `<div><b>${esc(L['star' + n].t)}</b><p>${esc(fresh ? L.story : why || '')}</p>${list()}</div><div class="acts"><button type="button" class="btn" data-a="hint">${hints >= L.hints.length ? $t('看演示') : hints ? $t('再给一点提示') : $t('给个提示')}</button><button type="button" class="btn" data-a="reset">${$t('从头来')}</button></div>`;
      /* 说明变短了也不缩回去：手机上板子在下面，一缩就跟着往上跳，下一下会点空 */
      if (what !== 'win') { const d = g.firstElementChild, id = n + '/' + innerWidth; if (tall.id !== id) tall = { id, h: 0 }; tall.h = Math.max(tall.h, d.offsetHeight); d.style.minHeight = tall.h + 'px'; }
    }
    function ask() {
      goal = 3; fx.calm(); const S = L.star3; set = S.sets[(ask.i = (ask.i == null ? Math.floor(Math.random() * S.sets.length) : ask.i + 1)) % S.sets.length];
      busy = 'demo'; const c = LevelKit.solved(L, 0); LevelKit.put(c, set.set); if (S.hold) S.hold.forEach(id => { c.parts.find(p => p.id === id).lock = 1; }); if (S.clear) S.clear(c); c.parts.forEach(p => { if ((S.put || []).includes(p.id)) p.hold = p.lock = 1; }); bench.load(c, !!S.bits); busy = false; tried = false; $('hint').hidden = true;
      form('');
    }
    function aced() { fx.win(L.lamp); if (tried) form($t('这组对了。换一组数，一次算对，就拿到了。')); else { save(3); show('win', 3); } }
    const eg = id => bench.circuit().parts.find(p => p.id === id).k === 'CH' ? $t('例如 40%') : bench.circuit().parts.find(p => p.id === id).k === 'FC' ? $t('例如 40') : ({ F: $t('例如 470u'), H: $t('例如 4.7m'), Hz: $t('例如 20k'), '°': $t('例如 45'), '': $t('例如 12'), A: $t('例如 12'), V: $t('例如 12') })[Bench.K[bench.circuit().parts.find(p => p.id === id).k].u] || $t('例如 1.5k');
    function form(why) {
      const S = L.star3, g = $('goal'); g.className = 'goal';
      g.innerHTML = `<div><b>${esc(S.ask(set.set))}</b>${why ? `<p>${esc(why)}</p>` : ''}<form class="calc">${S.bits ? `<label>${esc(S.bits.t)} =<input name="bits" autocomplete="off" inputmode="numeric" placeholder="${$t`例如 ${S.bits.eg}`}"></label>` : S.put.map(id => `<label>${id} =<input name="${id}" autocomplete="off" inputmode="text" placeholder="${eg(id)}"></label>`).join('')}<button class="btn main">${$t('通电')}</button></form></div><div class="acts"><button type="button" class="btn" data-a="other">${$t('换一组数')}</button>${nextOf(L)}</div>`;
      g.querySelector('form').addEventListener('submit', e => {
        e.preventDefault(); if (S.bits) { word(e.target.bits.value); return; } const val = {}; for (const id of S.put) { let x = Sim.parse(e.target[id].value); if ((x > 1 || /[%％]/.test(e.target[id].value)) && bench.circuit().parts.find(p => p.id === id).k === 'CH') x /= 100;      /* 占空比写 25% 或 0.25 都行 */
          if (!(x > 0)) { form($t`${id} 没看懂。写成 680、1.5k 或 470u 这样。`); return; } val[id] = x; }
        busy = 'demo'; const c = LevelKit.put(bench.circuit(), val); c.parts.forEach(p => { delete p.hold; }); bench.load(c); busy = false; fx.calm(); const r = bench.result(), off = LevelKit.detour(L, c), typed = S.put.map(id => e.target[id].value);
        if (r.ok && !off && S.ok(r, c, set.set)) aced(); else { if (r.ok) tried = true; form(off || (r.ok ? S.why(r, c, set.set) : r.msg[0].t)); S.put.forEach((id, i) => { $('goal').querySelector(`[name=${id}]`).value = typed[i]; }); }
      });
      g.querySelector('input').focus({ preventScroll: true });
      /* 答案是一串 0 和 1：先写，再通电，由算出来的结果说对不对 */
      function word(raw) {
        const w = raw.replace(/[\s,，、/]/g, '').replace(/[\uff10-\uff19]/g, x => x.charCodeAt(0) - 0xff10); if (!RegExp(`^[${S.bits.of || '01'}]{${S.bits.n}}$`).test(w)) { form(S.bits.of ? S.bits.of.length > 4 ? $t`要写 ${S.bits.n} 个数字，中间不用空，例如 ${S.bits.eg}。` : $t`要写 ${S.bits.n} 个数字，每个是 0 到 3，中间不用空，例如 ${S.bits.eg}。` : $t`要写 ${S.bits.n} 个 0 或 1，中间不用空，例如 ${S.bits.eg}。`); return; }
        busy = 'demo'; const c = bench.circuit(); S.apply(c, w, set.set); bench.load(c); busy = false; fx.calm(); const r = bench.result();
        if (r.ok && S.ok(r, c, set.set, w)) aced(); else { if (r.ok) tried = true; form(r.ok ? S.why(r, c, set.set, w) : r.msg[0].t); $('goal').querySelector('[name=bits]').value = raw; }
      }
    }
    function hint() {
      const h = $('hint'); if (hints < L.hints.length) { hints++; h.hidden = false; h.innerHTML = L.hints.slice(0, hints).map(q => typeof q === 'string' ? `<p>${esc(q)}</p>` : `<p>${esc(q.t)} <a href="${esc(q.go)}" target="_blank" rel="noopener">${$t('打开教程')}</a></p>`).join(''); show('go', goal, ''); judge(bench.result(), bench.circuit()); help = Date.now() + 20000; rest = 0; lead(); return; }
      demo();
    }
    /* 演示：手从头做一遍给他看，然后换一组数让他自己来 */
    function demo() {
      busy = 'demo'; bench.load(LevelKit.start(L, v)); const h = $('hint'), g = $('goal'), list = L.demo(v % L.variants.length); h.hidden = false; h.innerHTML = '';
      g.className = 'goal'; g.innerHTML = `<div><b>${$t('看我做一遍')}</b></div><div class="acts"></div>`; let t = 700; const at = (ms, f) => { t += ms; wait(f, t); }, show = (q, s) => () => fx.point(q, s, { doing: 1 });
      list.forEach(([s, a, x, y], i) => {
        wait(() => { h.innerHTML += `<p>${i + 1}. ${esc(s)}</p>`; }, t);
        if (a === 'sel') { at(0, show(x, s)); at(1500, fx.tap); at(200, () => bench.do('sel', x)); at(900, () => { }); }
        if (a === 'swap') { at(0, () => { if (bench.sel !== x) bench.do('sel', x); fx.point('.b-info [data-do=swap]', s, { doing: 1 }); }); at(1500, fx.tap); at(200, () => bench.do('swap', x)); at(700, () => { }); }
        if (a === 'turn') { at(0, () => { if (bench.sel !== x) bench.do('sel', x); fx.point('.b-info [data-do=turn]', s, { doing: 1 }); }); at(1500, fx.tap); at(200, () => bench.do('turn', x)); at(700, () => { }); }
        if (a === 'flick') { at(0, show(x, s)); at(1300, fx.tap); at(200, () => bench.do('flick', x)); at(700, () => { }); }
        if (a === 'cell') { at(0, () => fx.point(bench.cellAt(x, y), s, { doing: 1 })); at(1500, fx.tap); at(200, () => bench.do('cell', x, y)); at(700, () => { }); }
        if (a === 'gate') { at(0, () => { if (bench.sel !== x) bench.do('sel', x); fx.point(`.b-info [data-gate=${y}]`, s, { doing: 1 }); }); at(1500, fx.tap); at(200, () => bench.do('gate', x, y)); at(700, () => { }); }
        if (a === 'alt') { at(0, () => fx.point('.b-bar [data-do=alt]', s, { doing: 1 })); at(1500, fx.tap); at(200, () => bench.do('alt')); at(700, () => { }); }
        if (a === 'val') {      /* 滑块一档一档走过去，灯跟着变 */
          at(0, () => { if (bench.sel !== x) bench.do('sel', x); fx.point('.b-info [type=range]', s, { doing: 1 }); }); t += 1200;
          const all = bench.list(x), from = bench.circuit().parts.find(p => p.id === x).v, A = all.findIndex(q => q >= from), B = all.findIndex(q => q >= y), n = Math.min(14, Math.abs(B - A)); for (let k = 1; k <= n; k++) at(110, () => bench.do('val', x, k === n ? y : all[Math.round(A + (B - A) * k / n)])); at(700, () => { });
        }
        if (a === 'wire') {
          at(0, show(x, s)); at(1300, fx.tap); at(150, () => { const p = bench.pinAt(x); bench.do('ghost', x, p); });
          for (let k = 1; k <= 16; k++) at(45, () => { const p = bench.pinAt(x), q = bench.pinAt(y), u = k / 16, z = { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u }; bench.do('ghost', x, z); fx.point(z, s, { doing: 1 }); });
          at(150, fx.tap); at(150, () => { bench.do('ghost', null, null); bench.do('wire', x, y); }); at(700, () => { });
        }
      });
      at(300, () => { fx.point(null); fx.win(L.lamp); busy = 'after'; g.innerHTML = `<div><b>${$t('这样就好了。换一组数，你来一遍，灯就亮。')}</b></div><div class="acts"><button type="button" class="btn main" data-a="mine">${$t('我来')}</button></div>`; });
    }
    main.onclick = e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'hint') hint(); else if (a === 'reset') { fresh = true; bench.load(LevelKit.start(L, v)); }
      else if (a === 'more') { goal = +b.dataset.n; $('hint').hidden = true; if (goal === 3) ask(); else judge(bench.result(), bench.circuit()); }
      else if (a === 'other') ask(); else if (a === 'mine') { busy = false; fx.calm(); v++; hints = 0; goal = 1; fresh = true; $('hint').hidden = true; bench.load(LevelKit.start(L, v)); }
    };
  }
  const starRow = g => `<span class="stars" role="img" aria-label="${$t`三颗星里拿到 ${g.filter(Boolean).length} 颗`}">${g.map(x => `<i${x ? ' class="on"' : ''}>★</i>`).join('')}</span>`;
  const nextOf = L => `<a class="btn main" href="${I18N.link('index.html#lit/' + L.id)}">${$t('回城里看灯亮')}</a>`;

  /* 控制街区的关：不接电路，调一个控制器。画面和操作在 control.js */
  function control(L) {
    title.textContent = L.t; document.title = L.t + ' · ' + $t('全城来电'); document.getElementById('back').href = I18N.link('index.html#2/' + L.id[0]); document.body.className = 'level control';
    live = CtlPlay.open(L, { main, read, esc, stars: starRow, home: nextOf, save: (id, got) => { try { const a = read(); a[id] = got; localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { } } }); window.PLAY = { ctl: live, L };
  }

  /* ---------- 工坊 ---------- */
  const ALL = ['R', 'C', 'L', 'D', 'LED', 'BULB', 'SW', 'ZD', 'NPN', 'PNP', 'NMOS', 'OA', 'PWR', 'GND', 'V', 'S', 'TR', 'SPK', 'A', 'IN', 'GT', 'INV', 'FA', 'DSP', 'CK', 'FF', 'CNT', 'FS', 'ROM', 'T5', 'LUT', 'ACC', 'CH', 'SCR', 'PQ', 'WR', 'DM', 'SR', 'CR', 'IM', 'FC', 'PM', 'PC'];
  function lab(id) {
    document.body.className = 'free-lab'; title.textContent = $t('工坊'); document.title = $t('工坊') + ' · ' + $t('全城来电'); document.getElementById('back').href = I18N.link('index.html');
    const won = read(), extra = LEVELS.filter(l => (won[l.id] || [])[0]).map(l => ({ id: 'g-' + l.id, kind: $t('修好的'), name: l.t, why: l.win, tries: [], ...LevelKit.solved(l, 0) })), all = [...TEMPLATES, ...extra, { id: 'blank', name: $t('空白板'), why: $t('从上面的元件栏里挑。电压从“地”量起；不放“地”，就把电源的负极当 0 V。'), tries: [], parts: [], wires: [] }];
    let mine = null; try { mine = JSON.parse(localStorage.getItem('city.lab')); } catch (e) { } if (mine) all.push({ id: 'mine', name: $t('我上次搭的'), why: $t('自动存下来的，只在这台电脑上。'), tries: [], ...mine });
    let older = null; try { older = JSON.parse(localStorage.getItem('city.lab2')); } catch (e) { } if (older) all.push({ id: 'older', name: $t('再早一块'), why: $t('自动存下来的，只在这台电脑上。'), tries: [], ...older });
    const T = all.find(t => t.id === id) || all[0];
    main.innerHTML = `<div class="shelf" role="group" aria-label="${$t('选一个电路')}">${all.map((t, i) => `${t.kind !== (all[i - 1] || {}).kind ? `<span>${t.kind || $t('自己来')}</span>` : ''}<button type="button" class="btn" data-t="${t.id}" aria-pressed="${t === T}">${esc(t.name)}</button>`).join('')}</div>
      <section class="about"><p>${esc(T.why)}</p>${T.tries.length ? `<dl>${T.tries.map(q => `<dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd>`).join('')}</dl>` : ''}</section><div id="bench" class="free"></div>`;
    const c = { parts: T.parts.map(p => ({ ...p, lock: 0 })), wires: T.wires.map(w => [w[0], w[1]]), probes: T.probes }; const shape = k => k.parts.map(p => p.id + p.k).sort() + '|' + k.wires.map(w => [w[0], w[1]].sort().join('-')).sort(); let first = true, was = '', own = T.id === 'mine';
    const bench = live = Bench.mount(document.getElementById('bench'), { circuit: c, palette: ALL, sound: true, tip: $t('点元件改数值，拖着走能挪动；从一个脚拖到另一个脚，就接上线。'), on: (r, k) => {
      if (first) { first = false; was = shape(k); return; } if (!own && shape(k) === was) return;      /* 只在现成的电路里拨拨数值，不算搭了新的 */
      try { if (!own && mine) localStorage.setItem('city.lab2', JSON.stringify(mine)); own = true; localStorage.setItem('city.lab', JSON.stringify(k)); } catch (e) { }
    } });
    const now = main.querySelector('.shelf [aria-pressed=true]'), row = now.parentNode; row.scrollLeft = now.offsetLeft - row.offsetLeft - (row.clientWidth - now.offsetWidth) / 2;
    window.PLAY = { bench, T };
    main.onclick = e => { const b = e.target.closest('[data-t]'); if (b) location.hash = 'lab/' + b.dataset.t; };
  }

  function go() { timers.forEach(clearTimeout); timers = []; clearInterval(tick); if (live) live.end(); live = null; const [a, b] = location.hash.slice(1).split('/'), L = LevelKit.by(a), C = CtlPlay.by(a); C ? control(C) : L ? level(L) : lab(b); scrollTo(0, 0); }
  addEventListener('hashchange', go); go();
})();
