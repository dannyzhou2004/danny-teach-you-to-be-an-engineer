/* 控制街区的关卡：不搭电路，调一个控制器。CTL_LEVELS 给地图用（挂牌子、亮灯），CtlPlay.open(关) 给 play.html 用。
   仿真和街景都来自《控制入门》的 street.js，城里和课里算的是同一套东西；打开关卡时才加载。
   一关的写法：
     id, t, story, win    编号（街区加章号）、名字、坏在哪、修好以后说的话
     n                    ControlStreet.simulate 的第几个：0 钟楼，1 浴室，2 小车
     name, unit, min, max, step, start    滑块；model: 1 = 多一个“加预估”的开关
     star1 / star2 { t, ok(r, v, p), why(r, v, p) }   r 是仿真结果，v 是滑块的值，p 是开关
     star3 { sets, ask(q), l, u, eg, ans(q), tol, run(q, x), why(big) }     先算出一个数再试；run 用填的数跑一遍
     hints, demo { v, p, t }                          提示一句句加；看演示 = 滑块走到 v */
(function () {
  'use strict';
  const DIR = '../' + encodeURIComponent('控制入门') + '/', f = (v, d = 2) => String(+v.toFixed(d)), CH = (n, t) => ({ ch: n, t });
  const L = [
    {
      id: 'r6', n: 0, t: $t('停不下来的指针'), at: $t('钟楼'), name: $t('用力大小 Kp'), unit: '', min: 0.3, max: 9, step: 0.1, start: 7, end: 12,
      story: $t('钟楼换了新电机。到整点时，指针总是冲过头，再晃回来。拖滑块换一个力度，松手就试一次。'), win: $t('指针稳稳停在整点，钟楼亮了。'),
      star1: {
        t: $t('冲过头不超过 10%，6 秒内停稳'), ok: r => r.pass,
        why: r => r.peak > 1.1 ? $t`冲过头 ${f((r.peak - 1) * 100, 0)}%，太多了。到整点时它还很快，力气再小一点。` : r.settled == null ? $t('太没力气，12 秒了还没停稳在整点。') : $t`${f(r.settled, 1)} 秒才停稳，太慢了。`
      },
      star2: { t: $t('冲过头不超过 3%，4.5 秒内停稳'), ok: r => r.pass && r.peak <= 1.03 && r.settled <= 4.5, why: r => r.peak > 1.03 ? $t`冲过头 ${f((r.peak - 1) * 100, 1)}%，再收一点点。` : $t`用了 ${f(r.settled == null ? 12 : r.settled, 1)} 秒，还差一点点力气。` },
      star3: {
        sets: [{ z: 0.5 }, { z: 0.8 }, { z: 0.6 }, { z: 0.9 }], l: 'Kp', u: '', eg: '1.2', tol: 0.03, ans: q => 1 / (2 * q.z * q.z), run: (q, x) => ({ v: x }),
        ask: q => $t`先不管采样，这台电机接成一圈以后，特征方程是 0.5s² + s + Kp = 0。要让阻尼比 ζ = ${q.z}，Kp 取多少？`,
        why: big => big ? $t('大了。除以 0.5，对照 s² + 2ζωₙs + ωₙ²：先由中间一项求 ωₙ，再求 Kp。') : $t('小了。除以 0.5，对照 s² + 2ζωₙs + ωₙ²：先由中间一项求 ωₙ，再求 Kp。')
      },
      hints: [$t('Kp 是“差一点，用多大力”。力气越大，到整点时跑得越快，越停不住。'), $t('往小调。先减一半看看，冲过头是不是变少了。'), CH(6, $t('冲过头叫超调，怎样量、和 Kp 是什么关系：'))],
      demo: { v: 0.7, t: $t('把 Kp 从 7 降到 0.7：快到整点时已经慢下来，刚好停住。') }
    },
    {
      id: 'r15', n: 2, t: $t('一直发抖的送货小车'), at: $t('货站'), name: $t('每隔多久算一次'), unit: 'ms', min: 10, max: 160, step: 5, start: 140, end: 6,
      story: $t('送货小车只有两个轮子，靠电脑扶着。换了便宜的慢电脑以后，没走多远就倒。'), win: $t('小车站稳了，货送到了门口。'),
      star1: {
        t: $t('不倒，6 秒内把货送到 16 cm 处'), ok: r => r.pass,
        why: r => r.cut ? $t('倒了。两次计算之间它一直用上次的力，等再看一眼，已经歪得救不回来。') : r.peak > 10 ? $t`没倒，但歪到了 ${f(r.peak, 0)}°，货掉了。让它看得再勤一点。` : $t('站住了，可是没停在门口。让它看得再勤一点。')
      },
      star2: { t: $t('电脑越慢越便宜：找出还站得稳的最慢一档'), ok: (r, v) => r.pass && v >= 110, why: (r, v) => $t`${v} ms 站得稳。再慢一点行不行？` },
      star3: {
        sets: [{ T: 100 }, { T: 60 }, { T: 80 }, { T: 40 }], l: $t('倍数'), u: '', eg: '1.2', tol: 0.02, ans: q => Math.exp(6.264 * q.T / 1000), run: q => ({ v: q.T }),
        ask: q => $t`没人扶的时候，歪斜里会长大的那一份按 e^(6.26t) 变大，t 用秒。每 ${q.T} ms 才算一次，两次之间它变成几倍？`,
        why: big => big ? $t('大了。先把毫秒换成秒，乘 6.26，再求 e 的这么多次方。') : $t('小了。先把毫秒换成秒，乘 6.26，再求 e 的这么多次方。')
      },
      hints: [$t('手心里立一根扫把，闭着眼睛就扶不住。看得越勤，扶得越稳。'), $t('把间隔调小，让它算得更勤。'), CH(15, $t('两次计算之间发生了什么：')), CH(20, $t('这辆小车是怎样站起来的：'))],
      demo: { v: 60, t: $t('把间隔从 140 ms 减到 60 ms：刚一歪，马上就扶回来。') }
    },
    {
      id: 'r19', n: 1, t: $t('忽冷忽热的热水器'), at: $t('浴室'), name: $t('用力大小 Kp'), unit: '', min: 1, max: 6, step: 0.25, start: 4, end: 100, model: $t('先估算管子里的水'),
      story: $t('浴室的热水要走 5 秒管子才到。水一凉，它就使劲加热，等热水到了又太烫。'), win: $t('水温稳在 30 °C，浴室的窗户透出暖光。'),
      star1: {
        t: $t('最高不超过 31 °C，45 秒内稳在 30 °C'), ok: r => r.pass,
        why: r => r.peak > 31 ? $t`最高到了 ${f(r.peak, 1)} °C，烫人。管子里那段水还没到，它就又加热了。` : r.settled == null ? $t('100 秒了，水温还没稳住。') : $t`${f(r.settled, 0)} 秒才稳住，洗澡的人冻坏了。`
      },
      star2: { t: $t('最高不超过 30.2 °C，20 秒内稳住'), ok: r => r.pass && r.peak <= 30.2 && r.settled <= 20, why: (r, v, p) => p ? $t`用了 ${f(r.settled == null ? 100 : r.settled, 0)} 秒。有了估算，力气可以放心加大。` : $t('只调力气，快了就烫，不烫就慢。试试下面那个开关。') },
      star3: {
        sets: [{ m: 4, v: 1, T: 0.5 }, { m: 4.5, v: 1.5, T: 0.25 }, { m: 6, v: 1.2, T: 0.5 }, { m: 3, v: 0.75, T: 0.5 }], l: $t('拍数'), u: '', eg: '6', tol: 0.001, ans: q => Math.round(q.m / q.v / q.T), run: (q, x) => ({ v: 4, p: true, q, x }),
        ask: q => $t`换了一根管子：长 ${q.m} m，水每秒走 ${q.v} m，电脑每 ${q.T} s 算一次。估算程序要往回记多少拍？`,
        why: big => big ? $t('多了，估算比真的水来得晚。先算水在管子里走几秒，再除以每拍多久。') : $t('少了，估算比真的水来得早。先算水在管子里走几秒，再除以每拍多久。')
      },
      hints: [$t('加热以后要等 5 秒才看得到结果。这 5 秒里它以为没用，就一直加。'), $t('有两条路：把 Kp 调小，慢慢来；或者打开“先估算管子里的水”。'), CH(19, $t('管子里的水怎么估算，叫史密斯预估：'))],
      demo: { v: 5.5, p: true, t: $t('打开估算，再把力气加大：它知道热水已经在路上，不会重复加热。') }
    }
  ];
  window.CTL_LEVELS = L;

  /* ---------- 关卡页 ---------- */
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  let kit = null; const ready = () => kit || (kit = ['../../assets/kit/ctl.js', DIR + 'js/workbench.js', DIR + 'js/street.js'].reduce((p, s) => p.then(() => load(s)), Promise.resolve()));
  const BOX = ['0 0 400 340', '286 0 400 340', '560 0 400 340'], SPEED = [2, 12.5, 1], GOAL = [1, 30, 16], BAND = [0.02, 0.2, 0.5], UNIT = ['rad', '°C', 'cm'], RANGE = [[0, 1.75], [18, 40], [-6, 20]], LIGHT = [['clock', '#ffe38b', '#223859'], ['bath', '#ffbc65', '#284a66'], ['depot', '#ffe38b', '#263853']], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function open(Lv, api) {
    const { main, read, save, stars, home, esc } = api, A = {}; let dead = false, raf = 0; A.end = () => { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', size); };
    main.innerHTML = `<section class="goal" id="goal" aria-live="polite"></section><div class="hint" id="hint" hidden></div>
      <div class="ctl"><div class="c-view"><div class="c-stage"></div><p class="c-now" aria-hidden="true"></p></div>
      <div class="c-side"><canvas class="c-plot" role="img"></canvas>
        <div class="c-set"><label class="c-slide"><span>${esc(Lv.name)}</span><input type="range" min="${Lv.min}" max="${Lv.max}" step="${Lv.step}" value="${Lv.start}"><output></output></label>
        ${Lv.model ? `<label class="c-check"><input type="checkbox"><span>${esc(Lv.model)}</span></label>` : ''}
        <div class="acts"><button type="button" class="btn main" data-c="run">${$t('试一次')}</button><button type="button" class="btn" data-c="skip">${$t('直接看结果')}</button></div></div></div></div>`;
    const $q = s => main.querySelector(s), goalBox = $q('#goal'), hintBox = $q('#hint'), rng = $q('[type=range]'), box = $q('[type=checkbox]'), out = $q('output'), cv = $q('.c-plot'), stage = $q('.c-stage'), num = $q('.c-now');
    const got = (read()[Lv.id] || [0, 0, 0]).slice(); let S = null, r = null, was = null, t = 0, on = false, goal = 1, hints = 0, set = null, tried = false, busy = false, done = false, lit = !!got[0], end = Lv.end;
    const val = () => +rng.value, pre = () => !!(box && box.checked), tell = () => { out.textContent = f(val(), 2) + (Lv.unit ? ' ' + Lv.unit : ''); rng.setAttribute('aria-valuetext', out.textContent); };

    /* 说明：和电路关同一个样子 */
    function show(what, n, why) {
      goalBox.className = 'goal' + (what === 'win' ? ' win' : ''); const more = n === 1 ? 2 : n === 2 ? 3 : 0;
      if (what === 'win') goalBox.innerHTML = `<div>${stars(got)}<b>${n === 3 ? $t('算得准，一次就亮。') : n === 2 ? $t('调得正好！') : $t('修好了！')}</b><p>${esc(Lv.win)}</p>${more ? `<p>${$t`还可以试试：${more === 3 ? $t('先算出来，再试') : esc(Lv['star' + more].t)}。`}</p>` : ''}</div><div class="acts">${home(Lv)}${more ? `<button type="button" class="btn" data-a="more" data-n="${more}">${$t('试试看')}</button>` : `<button type="button" class="btn" data-a="other">${$t('换一组数')}</button>`}</div>`;
      else goalBox.innerHTML = `<div><b>${esc(Lv['star' + n].t)}</b><p>${esc(why || Lv.story)}</p></div><div class="acts"><button type="button" class="btn" data-a="hint">${hints >= Lv.hints.length ? $t('看演示') : hints ? $t('再给一点提示') : $t('给个提示')}</button><button type="button" class="btn" data-a="reset">${$t('重来')}</button></div>`;
    }
    function form(why, raw) {
      const q = Lv.star3; goalBox.className = 'goal';
      goalBox.innerHTML = `<div><b>${esc(q.ask(set))}</b>${why ? `<p>${esc(why)}</p>` : ''}<form class="calc"><label>${esc(q.l)} =<input name="x" autocomplete="off" inputmode="decimal" placeholder="${$t`例如 ${q.eg}`}"></label><button class="btn main">${$t('试一次')}</button></form></div><div class="acts"><button type="button" class="btn" data-a="other">${$t('换一组数')}</button><button type="button" class="btn" data-a="reset">${$t('重来')}</button></div>`;
      if (raw != null) goalBox.querySelector('input').value = raw; goalBox.querySelector('input').focus({ preventScroll: true });
      goalBox.querySelector('form').addEventListener('submit', e => {
        e.preventDefault(); const raw = e.target.x.value.trim(), x = +raw.replace(',', '.'); if (!raw || !(x > 0) || x > 1e3) return form($t('没看懂。写一个大于 0 的数。'), raw);
        const a = q.ans(set), ok = Math.abs(x / a - 1) <= q.tol, go = q.run(set, x); busy = 'calc'; start(go, () => {
          busy = false; if (!ok) { tried = true; return form(q.why(x > a), raw); } if (tried) return form($t('这组对了。换一组数，一次算对，就拿到了。'), raw); win(3);
        });
      });
    }
    function ask() { goal = 3; tried = false; const S3 = Lv.star3.sets; ask.i = ask.i == null ? Math.floor(Math.random() * S3.length) : (ask.i + 1) % S3.length; set = S3[ask.i]; hintBox.hidden = true; stop(); r = was = null; t = 0; done = false; end = Lv.end; put(Lv.start, false); lock(true); frame(); form(''); }
    function win(n) { got[n - 1] = 1; save(Lv.id, got); lit = true; stage.classList.remove('good'); void stage.offsetWidth; stage.classList.add('good'); show('win', n); frame(); }
    function judge() {
      done = true; const v = val(), p = pre(); if (busy === 'demo') { busy = 'after'; goalBox.innerHTML = `<div><b>${$t('这样就好了。现在你来调一遍，灯就亮。')}</b></div><div class="acts"><button type="button" class="btn main" data-a="mine">${$t('我来')}</button></div>`; return frame(); }
      if (!Lv.star1.ok(r, v, p)) { if (goal > 2) goal = 1; return show('go', goal, Lv.star1.why(r, v, p)); }
      const two = Lv.star2.ok(r, v, p); if (goal === 1 || two) { if (two) got[0] = 1; win(two ? 2 : 1); } else show('go', 2, Lv.star2.why(r, v, p));
    }
    /* go = 用别的数跑（第三颗星）：{ v, p, q, x } */
    function start(go, then) {
      if (r && done) was = { p: r.points, n: Lv.n }; const g = go || { v: val(), p: pre() }; end = Lv.end;
      if (g.q) { const o = { mode: 'smith', kp: g.v, ki: g.v / 20, T: g.q.T, dt: 0.05, tau: 20, delay: g.q.m / g.q.v, modelDelay: Math.min(60, g.x * g.q.T), end: 100 }, y = Ctl.heatRun(o); r = { points: y.points.map(([a, b]) => [a, 20 + 10 * b]), cut: y.stopped }; }
      else r = S.simulate(Lv.n, g.v, !!g.p);
      if (go) put(g.v, !!g.p); t = 0; done = false; on = true; start.then = then || judge; label(); if (calm) finish();
    }
    function finish() { if (!r) return; on = false; t = r.points.at(-1)[0]; const was = done, g = start.then; done = true; frame(); label(); if (!was) g(); }
    function stop() { on = false; label(); }
    function put(v, p) { rng.value = v; if (box) box.checked = p; tell(); }
    function lock(x) { rng.disabled = x; if (box) box.disabled = x; $q('[data-c=run]').disabled = x; }
    function label() { $q('[data-c=run]').textContent = on ? $t('停') : r ? done ? $t('再放一遍') : $t('接着放') : $t('试一次'); $q('[data-c=skip]').disabled = !on; }

    /* ---------- 画面 ---------- */
    function frame() {
      const n = Lv.n, k = r ? S.at(r, t) : 0, q = r ? r.points[k] : [[0, 0], [0, 20], [0, 0, 5]][n], svg = stage.firstChild, el = s => svg.querySelector(s), w = read();
      LIGHT.forEach(([k, a, b], i) => svg.style.setProperty(`--${k}-light`, (i === n ? lit : (w[['r6', 'r19', 'r15'][i]] || [])[0]) ? a : b));
      const a = n === 0 ? q[1] : 1; el('.town-hand').setAttribute('transform', `rotate(${clamp((a - 1) * 180 / Math.PI, -160, 160)} 169 143)`);
      const T = n === 1 ? q[1] : 24, H = clamp(8 + 5 * (T - 20), 4, 83), m = el('.town-therm'); m.setAttribute('y', 254 - H); m.setAttribute('height', H); m.setAttribute('fill', T > 31 ? '#ff7468' : T >= 29.8 ? '#ffd976' : '#85d5ff');
      const x = n === 2 ? q[1] : 0, d = n === 2 ? q[2] : 0; el('.town-cart').setAttribute('transform', `translate(${clamp(666 + x * 9.7, 587, 927)} 265)`); el('.town-body').setAttribute('transform', `rotate(${d})`);
      num.textContent = `${f(q[0], 1)} s · ` + (n === 0 ? $t`离整点 ${f((q[1] - 1) * 180 / Math.PI, 0)}°` : n === 1 ? $t`水温 ${f(q[1], 1)} °C` : $t`歪 ${f(q[2], 0)}°，走了 ${f(q[1], 0)} cm`); draw(k);
    }
    let W = 0, HH = 0, G = null; function size() { if (A.aim) A.aim(); const b = cv.clientWidth, d = Math.min(2, devicePixelRatio || 1); W = b; HH = cv.clientHeight; cv.width = Math.round(b * d); cv.height = Math.round(HH * d); G = cv.getContext('2d'); G.setTransform(d, 0, 0, d, 0, 0); if (S) frame(); }
    function draw(k) {
      if (!G) return; const n = Lv.n, l = 44, rr = 12, top = 26, bot = 30, [lo, hi] = RANGE[n], X = v => l + v / end * (W - l - rr), Y = v => top + (hi - clamp(v, lo, hi)) / (hi - lo) * (HH - top - bot), font = getComputedStyle(document.body).fontFamily;
      G.clearRect(0, 0, W, HH); G.font = '600 13px ' + font; G.lineWidth = 1; G.textBaseline = 'middle';
      G.fillStyle = 'rgba(25,199,174,.17)'; G.fillRect(l, Y(GOAL[n] + BAND[n]), W - l - rr, Math.max(4, Y(GOAL[n] - BAND[n]) - Y(GOAL[n] + BAND[n])));
      const ys = [[0, 0.5, 1, 1.5], [20, 25, 30, 35, 40], [0, 5, 10, 16]][n], xs = [[0, 3, 6, 9, 12], [0, 25, 50, 75, 100], [0, 1, 2, 3, 4, 5, 6]][n];
      G.strokeStyle = '#2b3d5a'; G.fillStyle = '#a9b8ce'; G.textAlign = 'right'; ys.forEach(v => { G.beginPath(); G.moveTo(l, Y(v)); G.lineTo(W - rr, Y(v)); G.stroke(); G.fillText(v, l - 7, Y(v)); });
      G.textAlign = 'center'; xs.forEach(v => G.fillText(v, Math.min(X(v), W - rr - 8), HH - bot + 13)); G.textAlign = 'left'; G.fillText([$t('指针角度 / rad'), $t('出水温度 / °C'), $t('位置 / cm')][n], 6, 11); G.textAlign = 'right'; G.fillText('t / s', W - rr, 11);
      const line = (P, c, w, dash) => { G.strokeStyle = c; G.lineWidth = w; G.setLineDash(dash || []); G.beginPath(); const s = Math.max(1, Math.floor(P.length / 1200)); P.forEach((p, i) => { if (i % s && i < P.length - 1) return; i ? G.lineTo(X(p[0]), Y(p[1])) : G.moveTo(X(p[0]), Y(p[1])); }); G.stroke(); G.setLineDash([]); };
      line(n === 2 ? [[0, 0], [0.4, 0], [0.4, 16], [end, 16]] : [[0, GOAL[n]], [end, GOAL[n]]], '#19c7ae', 1.6, [6, 5]); if (was) line(was.p, 'rgba(169,184,206,.5)', 1.6);
      if (r) { const P = r.points.slice(0, k + 1), q = P[P.length - 1]; line(P, '#ffc861', 2.6); G.fillStyle = '#ffc861'; G.beginPath(); G.arc(X(q[0]), Y(q[1]), 5, 0, 7); G.fill(); }
      cv.setAttribute('aria-label', r ? $t`曲线：最高 ${f(Math.max(...r.points.map(p => p[1])), 2)} ${UNIT[n]}，虚线是目标 ${GOAL[n]} ${UNIT[n]}` : $t`还没试。虚线是目标 ${GOAL[n]} ${UNIT[n]}`);
    }

    /* ---------- 操作 ---------- */
    rng.addEventListener('input', () => { stop(); if (busy !== 'demo') busy = false; tell(); }); const again = () => { if (busy) return; if (goal > 2) goal = 1; start(); };
    rng.addEventListener('change', again); if (box) box.addEventListener('change', again);
    function demo() {
      hintBox.hidden = true; busy = 'demo'; lock(true); goalBox.className = 'goal'; goalBox.innerHTML = `<div><b>${$t('看我做一遍')}</b><p>${esc(Lv.demo.t)}</p></div><div class="acts"></div>`; stop(); r = null; t = 0; put(Lv.start, false); frame(); const a = Lv.start, b = Lv.demo.v; let i = 0;
      (function go() { if (dead || busy !== 'demo') return; i++; const u = calm ? 1 : Math.min(1, i / 26), e = u * u * (3 - 2 * u); put(Math.round((a + (b - a) * e) / Lv.step) * Lv.step, !!Lv.demo.p && u > 0.5); if (u < 1) return setTimeout(go, 55); put(b, !!Lv.demo.p); setTimeout(() => { if (!dead && busy === 'demo') start(null, judge); }, 500); })();
    }
    main.onclick = e => {
      const c = e.target.closest('[data-c]'), b = e.target.closest('[data-a]');
      if (c && !c.disabled) { if (c.dataset.c === 'skip') finish(); else if (on) stop(); else if (r && done) { const g = start.then; t = 0; on = true; done = false; start.then = () => { start.then = g; };      /* 重放只是再看一遍，不重新评判 */
        label(); } else if (r) { on = true; label(); } else start(); return; }
      if (!b) return; const a = b.dataset.a;
      if (a === 'hint') { if (hints >= Lv.hints.length) return demo(); hints++; hintBox.hidden = false; hintBox.innerHTML = Lv.hints.slice(0, hints).map(q => typeof q === 'string' ? `<p>${esc(q)}</p>` : `<p>${esc(q.t)} <a href="${esc(I18N.link(DIR + 'index.html#ch' + q.ch))}" target="_blank" rel="noopener">${$t('打开教程')}</a></p>`).join(''); const g = goalBox.querySelector('[data-a=hint]'); g.textContent = hints >= Lv.hints.length ? $t('看演示') : $t('再给一点提示'); }
      else if (a === 'reset' || a === 'mine') { busy = false; if (a === 'mine') { hints = 0; } goal = 1; hintBox.hidden = true; lock(false); stop(); r = was = null; t = 0; done = false; put(Lv.start, false); label(); show('go', 1); frame(); }
      else if (a === 'more') { goal = +b.dataset.n; hintBox.hidden = true; if (goal === 3) ask(); else { lock(false); show('go', 2, Lv.star2.ok(r, val(), pre()) ? '' : Lv.star2.why(r, val(), pre())); } }
      else if (a === 'other') ask();
    };
    goalBox.innerHTML = `<div><b>${esc(Lv.star1.t)}</b><p>${esc(Lv.story)}</p></div><div class="acts"></div>`; tell(); lock(true);
    ready().then(() => {
      if (dead) return; S = ControlStreet; stage.innerHTML = S.scene(); const svg = stage.firstChild; /* 手机上画面又扁又宽：钟楼那一关把镜头对准钟面，不然指针指的地方正好被裁掉 */
      A.aim = () => { const a = stage.clientWidth / stage.clientHeight, w = 165 * a; svg.setAttribute('viewBox', Lv.n === 0 && a > 1.4 ? `${Math.max(0, 169 - w / 2)} 70 ${w} 165` : BOX[Lv.n]); svg.setAttribute('preserveAspectRatio', 'xMidYMax slice'); };
      lock(false); show('go', 1); size(); addEventListener('resize', size);
      if (!got[0]) start();      /* 第一次来：先看它坏成什么样 */
      let last = 0; (function loop(now) { if (dead) return; raf = requestAnimationFrame(loop); const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; if (on && r) A.step(dt); })(0);
    }, () => { if (!dead) goalBox.innerHTML = `<div><b>${$t('这一关没加载出来。')}</b><p>${$t('刷新一下再试。')}</p></div>`; });
    A.step = dt => { if (!on || !r) return; t += dt * SPEED[Lv.n]; if (t >= r.points.at(-1)[0]) finish(); else frame(); };
    A.state = () => ({ v: val(), p: pre(), goal, busy, on, done, got: got.slice(), r, set, S, L: Lv }); A.finish = finish; return A;
  }
  window.CtlPlay = { by: id => L.find(q => q.id === id), open };
})();
