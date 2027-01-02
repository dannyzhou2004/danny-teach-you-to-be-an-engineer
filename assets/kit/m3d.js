/* 课程公共框架 · 3D 分步讲解。全页共用一个 WebGL 渲染器，哪一章可见就挪到哪一章。
   用法：M3D.story(id, { title, steps:[…], cam, build(W, 参数) → { step, update, skin } })，页面里 M3D.mount(元素, id)。 */
var M3D = (function () {
  const CDN = new URL('../vendor/three.min.js', document.currentScript.src).href;   /* 本地托管的 three.js 0.160.0 */
  const stories = {}, panels = [];
  let T = null, R = null, loading = false, active = null, last = 0, waiting = [];
  const mode = () => document.documentElement.dataset.mode === 'soft' ? 'soft' : 'hard';

  function loadThree(cb) {
    if (window.THREE) { T = THREE; return cb(); }
    waiting.push(cb); if (loading) return; loading = true;
    const s = document.createElement('script'); s.src = CDN;
    s.onload = () => { T = window.THREE; waiting.forEach(f => f()); waiting = []; };
    s.onerror = () => panels.forEach(p => p.ui.load.textContent = $t('3D 库没有加载成功（assets/vendor/three.min.js 未找到）。下面的 2D 交互图不受影响。'));
    document.head.appendChild(s);
  }

  function story(id, def) { stories[id] = def; }
  function extra(id, arr) { const d = stories[id]; if (d) arr.forEach((x, i) => d.steps[i] && Object.assign(d.steps[i], x)); }
  /* soft-mode HUD wording per story: [[electrical label, analogy label], ...]; applied in one pass, longest key first */
  function soft(id, pairs) { const d = stories[id]; if (d) { d.softMap = (d.softMap || []).concat(pairs); d._sre = undefined; } }
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function softRe(def) {
    if (def._sre !== undefined) return def._sre;
    const m = {}; (def.softHud ? SOFTHUD : []).concat(def.softMap || []).forEach(r => m[$t(r[0])] = $t(r[1]));
    const ks = Object.keys(m).sort((a, b) => b.length - a.length);
    return def._sre = ks.length ? { re: new RegExp(ks.map(esc).join('|'), 'g'), m } : null;
  }
  const sub = t => t ? KIT.sub($t(t)) : '', plain = t => $t(t).replace(/<[^>]+>/g, '');
  const SOFTHUD = [['续流二极管', '旁路单向阀'], ['开关两端电压', '阀门两端压差'], ['开关', '阀门'], ['二极管', '单向阀'], ['电感电流', '长水管流量'], ['电流', '流量'], ['上母线', '上总管'], ['下母线', '下总管'], ['母线', '总管'], ['电压', '压力'], ['输出', '出水']];

  /* ---------- panel DOM ---------- */
  const kept = {}; I18N.keep(() => panels.map(p => [p.id, p.step, p.guessed]), l => l.forEach(x => kept[x[0]] = x));
  function mount(el, id) {
    const def = stories[id]; if (!def) return;
    el.classList.add('m3d');
    el.innerHTML = `<div class="m3d-stage"><div class="m3d-lbls"></div><div class="m3d-hud"></div>
      <div class="m3d-tools"><button type="button" data-a="play" title="${$t('暂停 / 继续')}">❚❚</button><button type="button" data-a="cam" title="${$t('复位视角')}">⟲</button>${App.speedHTML()}</div>
      <div class="m3d-hint">${$t('左键拖动：旋转 · Shift + 左键拖动：平移 · Ctrl + 滚轮：缩放')}</div><div class="m3d-load">${$t('正在载入 3D…')}</div></div>
      <div class="m3d-card"><div class="m3d-kick">${$t('3D 讲解')} · ${sub(def.title)}</div>
      <div class="m3d-nav"><button type="button" data-a="prev" aria-label="${$t('上一步')}">◀</button><div class="m3d-dots"></div><button type="button" data-a="next" aria-label="${$t('下一步')}">▶</button></div>
      <h3 class="m3d-t"></h3><p class="m3d-q"></p><div class="m3d-guess"></div><div class="m3d-body"></div><div class="m3d-ctl ctls"></div><p class="m3d-k"></p><p class="m3d-note"></p><div class="m3d-mis"></div><div class="m3d-why"></div><div class="m3d-recap"></div><button type="button" class="m3d-go" hidden>${$t('接着拖下面的交互图，验证一下 ↓')}</button></div>`;
    const ui = { stage: el.querySelector('.m3d-stage'), lbls: el.querySelector('.m3d-lbls'), hud: el.querySelector('.m3d-hud'), load: el.querySelector('.m3d-load'), t: el.querySelector('.m3d-t'), body: el.querySelector('.m3d-body'), ctl: el.querySelector('.m3d-ctl'), mis: el.querySelector('.m3d-mis'), q: el.querySelector('.m3d-q'), why: el.querySelector('.m3d-why'), k: el.querySelector('.m3d-k'), note: el.querySelector('.m3d-note'), go: el.querySelector('.m3d-go'), guess: el.querySelector('.m3d-guess'), recap: el.querySelector('.m3d-recap'), card: el.querySelector('.m3d-card'), dots: el.querySelector('.m3d-dots'), play: el.querySelector('[data-a=play]') };
    const p = { el, id, def, ui, step: 0, playing: !App.reduced, W: null, S: null, params: {}, guessed: {} };
    ui.dots.innerHTML = def.steps.map((s, i) => `<button type="button" data-i="${i}" title="${i + 1}. ${plain(s.t)}">${i + 1}</button>`).join('');
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.g != null) { answer(p, +b.dataset.g); return; }
      if (b.dataset.i != null) go(p, +b.dataset.i);
      else if (b.dataset.a === 'prev') go(p, p.step - 1);
      else if (b.dataset.a === 'next') go(p, p.step + 1);
      else if (b.dataset.a === 'play') { p.playing = !p.playing; b.textContent = p.playing ? '❚❚' : '▶'; }
      else if (b.dataset.a === 'cam' && p.W) p.W.camTo(def.steps[p.step].cam || def.cam);
      else if (b.classList.contains('m3d-go')) { const sec = el.closest('section'), w = sec && [...sec.querySelectorAll('.w')].find(x => x.getClientRects().length); if (w) w.scrollIntoView({ behavior: App.reduced ? 'auto' : 'smooth', block: 'start' }); }
    });
    ui.play.textContent = p.playing ? '❚❚' : '▶';
    const seen = KIT.get('hint3d') === '1';
    const nx = el.querySelector('[data-a=next]');
    if (!seen) { nx.classList.add('hint'); nx.title = $t('点这里看下一步'); }
    el.querySelector('.m3d-nav').addEventListener('click', () => { KIT.put('hint3d', '1'); document.querySelectorAll('.m3d-nav .hint').forEach(b => b.classList.remove('hint')); });
    panels.push(p);
    if (kept[id]) { p.step = Math.min(kept[id][1], def.steps.length - 1); p.guessed = kept[id][2] || {}; }
    card(p);
    const io = new IntersectionObserver(es => { p.inView = es[0].isIntersecting; if (p.inView) activate(p); }, { threshold: 0.05 });
    io.observe(ui.stage);
    return p;
  }

  const SLOW = { zh: /(放慢了?(?:约 ?)?)(\d+)( 倍)/g, en: /(\b(?:slowed down|slower)(?:\s+by)?\s+(?:about )?)(\d+)(\s*(?:×|x| times))/gi, de: /()(\d+)(-mal (?:langsamer|schneller|verlangsamt))/g }[I18N.lang];
  function card(p, fresh) {
    const s = p.def.steps[p.step], m = mode();
    p.ui.t.innerHTML = (p.step + 1) + ' / ' + p.def.steps.length + '　' + sub(s.t);
    /* 文中"放慢了 N 倍"随倍速换算；不是 1× 时再加一句说明 */
    const sp = App.speed, slow = h => sp === 1 || !SLOW ? h : h.replace(SLOW, (x, a, n, b) => a + Math.round(n / sp) + b);
    p.ui.body.innerHTML = slow(sub((m === 'soft' ? s.soft : s.hard) || s.hard)) + (sp === 1 ? '' : '<p class="m3d-spd">' + (sp < 1 ? $t`⏱ 现在是 ${sp}× 倍速：动画比上面写的再慢 ${Math.round(1 / sp)} 倍。` : $t`⏱ 现在是 ${sp}× 倍速：动画比上面写的快 ${sp} 倍。`) + '</p>');
    const lite = m === 'soft' && !!p.el.closest('.lite'), mi = lite ? s.misS : m === 'soft' ? (s.misS || s.mis) : s.mis; p.ui.mis.innerHTML = mi ? '<b>' + $t('常见误解：') + '</b>' + sub(mi) : '';
    const q = m === 'soft' ? (s.qs || s.q) : s.q, k = m === 'soft' ? (s.ks || s.k) : s.k, nt = m === 'soft' ? s.noteS : s.note, y = m === 'soft' ? (s.ys || s.y) : s.y;
    /* y: a string (one line) or {w: why we need it, d: what it does, u: where it is used} */
    const why = !y ? '' : typeof y === 'string' ? '<span class="why"><span>' + $t('为什么需要它：') + '</span>' + sub(y) + '</span>'
      : [['w', '为什么需要它：'], ['d', '它能做什么：'], ['u', '用在哪：']].map(([f, l]) => y[f] ? `<span class="why"><span>${$t(l)}</span>${sub(y[f])}</span>` : '').join('');
    p.ui.why.innerHTML = !why || (lite && !s.ys) ? '' : `<h4>${$t('学它有什么用')} · ${sub(s.yt || s.t)}</h4>` + why;
    p.ui.q.innerHTML = q ? '<span>' + $t('这一步要回答：') + '</span>' + sub(q) : '';
    p.ui.k.innerHTML = k ? '<b>' + $t('一句话记住：') + '</b>' + sub(k) : '';
    p.ui.note.innerHTML = nt ? '<b>' + $t(m === 'soft' ? '比喻不准的地方：' : '这一步简化了什么：') + '</b>' + sub(nt) : '';
    p.ui.go.hidden = p.step !== p.def.steps.length - 1;
    const last = p.step === p.def.steps.length - 1;
    p.ui.recap.innerHTML = last ? '<b>' + $t`回顾这 ${p.def.steps.length} 步（点标题可回到那一步）：` + '</b><ol>' + p.def.steps.map((x, j) => `<li><button type="button" class="rc" data-i="${j}">${sub(x.t)}</button></li>`).join('') + '</ol>' : '';
    const g = m === 'soft' && s.gs ? Object.assign({}, s.g, s.gs) : s.g;
    if (g && !p.guessed[p.step]) {
      const order = g.o.map((_, j) => j); let r = 0; for (const c of g.q) r = (r * 31 + c.charCodeAt(0)) >>> 0;
      for (let j = order.length - 1; j > 0; j--) { r = (r * 1103515245 + 12345) >>> 0; const k = r % (j + 1); [order[j], order[k]] = [order[k], order[j]]; }
      p.ui.guess.innerHTML = `<p class="gq"><b>${$t('先猜一猜：')}</b>${sub(g.q)}</p><div class="go">${order.map(j => `<button type="button" data-g="${j}">${sub(g.o[j])}</button>`).join('')}</div><p class="gs">${$t('猜完再看动画和讲解。')}</p>`;
      p.ui.card.classList.add('locked'); p.el.classList.add('guessing'); p.wasPlaying = p.wasPlaying != null ? p.wasPlaying : p.playing; p.playing = false; p.ui.play.textContent = '▶';
    } else if (g) {
      p.ui.guess.innerHTML = `<p class="gq"><b>${$t('你猜的：')}</b>${sub(g.o[p.guessed[p.step].pick])} ${p.guessed[p.step].pick === g.a ? '<span class="ok">✓ ' + $t('对了') + '</span>' : '<span class="no">✗ ' + $t('正确答案：') + sub(g.o[g.a]) + '</span>'}</p><p class="gw">${sub(g.why)}</p>`;
      p.ui.card.classList.remove('locked'); p.el.classList.remove('guessing');
    } else { p.ui.guess.innerHTML = ''; p.ui.card.classList.remove('locked'); p.el.classList.remove('guessing'); }
    if (!(g && !p.guessed[p.step]) && p.wasPlaying != null) { p.playing = p.wasPlaying; p.wasPlaying = null; p.ui.play.textContent = p.playing ? '❚❚' : '▶'; }
    [p.ui.body, p.ui.why, p.ui.q, p.ui.k, p.ui.note, p.ui.mis, p.ui.guess, p.ui.recap].forEach(e => e.dataset.gl = '');
    if (window.Gloss) Gloss.link(p.ui.card);
    p.ui.dots.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', i === p.step));
    p.el.querySelector('[data-a=prev]').disabled = p.step === 0;
    p.el.querySelector('[data-a=next]').disabled = p.step === p.def.steps.length - 1;
    if (fresh) for (const k in p.params) if (!(s.ctl || []).some(d => d.k === k)) delete p.params[k];   /* 上一步的滑块值不带到没有这个滑块的步骤 */
    if (s.ctl) {
      const keep = {}; s.ctl.forEach(d => { const v = p.params[d.k]; keep[d.k] = !fresh && v != null && v >= d.min && v <= d.max ? v : d.v; });
      const st = U.controls(p.ui.ctl, 'm3' + p.id + p.step, s.ctl.map(d => Object.assign({}, d, { v: keep[d.k] })), k => { if (k) p.params[k] = st[k]; });
      s.ctl.forEach(d => p.params[d.k] = st[d.k]);
    } else p.ui.ctl.innerHTML = '';
  }
  function answer(p, j) {
    p.guessed[p.step] = { pick: j };
    if (p.wasPlaying != null) { p.playing = p.wasPlaying; p.wasPlaying = null; } else p.playing = !App.reduced;
    p.ui.play.textContent = p.playing ? '❚❚' : '▶';
    card(p);
  }
  function go(p, i) {
    i = Math.max(0, Math.min(p.def.steps.length - 1, i)); const again = i === p.step && p.S;   /* 点当前这一步 = 从头再放一遍，滑块保持不动 */
    p.step = i; if (!again) card(p, true);
    if (p.S) {
      p.W.clearLabels();
      p.S.step(i, p.def.steps[i], p.params); settle(p);
      /* 光圈：步骤里写了 hl（标签文字里的一段），就在那个标签外面套一圈金色脉冲圈，提示"看这里" */
      const hl = p.def.steps[i].hl;
      if (hl) for (const k in p.W.labels) { const l = p.W.labels[k], r = l.raw; let t = r && typeof r === 'object' ? $t(r.h || '') + $t(r.s || '') : $t(String(r || '')); t = t.replace(/<[^>]+>/g, '') + l.el.textContent; if (k === hl || $t(hl).split('|').some(x => x && t.includes(x))) { l.isNew = true; l.el.classList.add('m3d-new'); } }
      if (!again) p.W.camTo(p.def.steps[i].cam || p.def.cam);
    }
  }
  /* 切步以后先不走时间算一遍，物体、标签和读数表都就位，取景才量得准 */
  function settle(p) { p.W.resize(); p.S.update(0, p.params); p.W.fields.forEach(f => f.update(0)); p.W.hudMax = null; }

  /* ---------- activation: move the single renderer into the visible panel ---------- */
  function activate(p) {
    if (active === p && p.S) return;
    loadThree(() => {
      if (active === p && p.S) return;   /* 3D 库载入期间可能排了好几次队：只搭一次，否则旧的标签会留在左上角 */
      if (!R) { R = new T.WebGLRenderer({ antialias: true }); R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); requestAnimationFrame(loop); }
      if (active && active !== p && active.W) { active.W.dispose(); active.W = null; active.S = null; }
      active = p;
      p.ui.stage.prepend(R.domElement); p.ui.load.style.display = 'none';
      p.W = world(p); p.S = p.def.build(p.W, p.params);
      p.S.step(p.step, p.def.steps[p.step], p.params);
      p.W.skin(mode()); p.S.skin && p.S.skin(mode());
      settle(p); p.W.camTo(p.def.steps[p.step].cam || p.def.cam, true);
    });
  }
  addEventListener('hashchange', () => setTimeout(() => { const v = panels.find(q => q.el.offsetParent !== null && q.inView); if (v) activate(v); }, 50));
  document.addEventListener('kit-speed', () => panels.forEach(p => card(p)));
  new MutationObserver(() => panels.forEach(p => { card(p); if (p.W) { p.W.skin(mode()); p.S.skin && p.S.skin(mode()); } })).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

  function loop(t) {
    requestAnimationFrame(loop);   /* 放在最前面：某一帧出错也不会让动画从此停住 */
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    const p = active;
    if (p && p.W && p.inView && !document.hidden && p.el.offsetParent !== null) {
      const W = p.W;
      W.resize(); W.stepCam(dt);
      const d = p.playing ? dt * App.speed : 0;   /* 倍速只乘在时间推进上：暂停（含"先猜再看"锁定）时仍是 0 */
      W.time += d;
      p.S.update(d, p.params);
      W.fields.forEach(f => f.update(d));
      R.render(W.scene, W.camera); W.placeLabels(); W.watch();
    }
  }

  /* ---------- world: scene, camera, labels, helpers ---------- */
  function world(p) {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, 0.05, 200);
    const hemi = new T.HemisphereLight(0xffffff, 0x777777, 1.0); scene.add(hemi);
    const dir = new T.DirectionalLight(0xffffff, 1.5); dir.position.set(5, 9, 12); scene.add(dir);
    const W = { T, scene, camera, time: 0, fields: [], labels: {}, mode: mode() };
    /* 相机：各步只给观察方向（th、ph）；距离和中心由 fit() 按"看得见的物体 + 画面里没被挡住的空处"算出来。
       步骤里的 r 明显比"整个装下"近的，当作特写：保留它的放大程度和目标点 */
    const cam = { target: new T.Vector3(), r: 14, th: 0.35, ph: 0.3, ox: 0, oy: 0, goal: null, user: false, g: {}, fit: null };
    const HALF = Math.tan(camera.fov * Math.PI / 360), KEYS = ['r', 'th', 'ph', 'ox', 'oy'], X3 = new T.Vector3();
    let lw = 0, lh = 0;
    const axes = (th, ph) => ({ f: [Math.sin(th) * Math.cos(ph), Math.sin(ph), Math.cos(th) * Math.cos(ph)], x: [Math.cos(th), 0, -Math.sin(th)], y: [-Math.sin(th) * Math.sin(ph), Math.cos(ph), -Math.cos(th) * Math.sin(ph)] });
    const apply = () => {
      const f = axes(cam.th, cam.ph).f; camera.position.set(cam.target.x + cam.r * f[0], cam.target.y + cam.r * f[1], cam.target.z + cam.r * f[2]); camera.lookAt(cam.target);
      if (lw && lh) camera.setViewOffset(lw, lh, cam.ox, cam.oy, lw, lh);
    };
    /* 看得见的物体上抽样取点（世界坐标），加上标签指着的点、步骤声明的活动范围 */
    const points = () => {
      const out = [], s = p.def.steps[p.step], e = W.extent; scene.updateMatrixWorld(true);
      const zone = s.fz;   /* 只看 z 在这个范围里的部分 */
      const push = v3 => { if (!zone || (v3.z >= zone[0] - 0.4 && v3.z <= zone[1] + 0.4)) out.push([v3.x, v3.y, v3.z]); };
      const walk = o => {
        if (!o.visible || (o.userData && o.userData.nofit)) return;
        const at = (o.isMesh || o.isLine) && !o.isInstancedMesh && o.geometry && o.geometry.attributes.position, mm = o.material;
        if (at && !(mm && mm.transparent && mm.opacity < 0.05)) { const k = Math.max(1, Math.floor(at.count / 48)); for (let i = 0; i < at.count; i += k) push(X3.fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld)); }
        o.children.forEach(walk);
      };
      scene.children.forEach(walk);
      for (const k in W.labels) { const l = W.labels[k]; if (l.on) { X3.copy(l.pos); if (l.obj) l.obj.localToWorld(X3); push(X3); } }
      if (e) { const y = s.fy || e[1], z = zone || e[2]; [0, 1].forEach(i => [0, 1].forEach(j => [0, 1].forEach(k => out.push([e[0][i], y[j], z[k]])))); }
      return out;
    };
    /* 把点集装进以相机轴为中心、半宽 hx·D、半高 hy·D 的框：每个点给一条直线约束，直接解出最近的距离和中心 */
    const solve = (P, ax, hx, hy) => {
      let l = -1e9, rr = -1e9, u = -1e9, d = -1e9, z0 = 1e9, z1 = -1e9;
      P.forEach(q => { const x = q[0] * ax.x[0] + q[2] * ax.x[2], y = q[0] * ax.y[0] + q[1] * ax.y[1] + q[2] * ax.y[2], z = q[0] * ax.f[0] + q[1] * ax.f[1] + q[2] * ax.f[2]; rr = Math.max(rr, x + hx * z); l = Math.max(l, -x + hx * z); u = Math.max(u, y + hy * z); d = Math.max(d, -y + hy * z); z0 = Math.min(z0, z); z1 = Math.max(z1, z); });
      const D = Math.max((rr + l) / (2 * hx), (u + d) / (2 * hy)), cx = (rr - l) / 2, cy = (u - d) / 2, zc = (z0 + z1) / 2;
      return { r: D - zc, target: [0, 1, 2].map(i => ax.x[i] * cx + ax.y[i] * cy + ax.f[i] * zc) };
    };
    /* 画面里没被按钮、读数表、提示文字占掉的矩形；读数表可以从旁边绕，也可以从上下绕，返回两种 */
    const rects = () => {
      const q = c => p.ui.stage.querySelector(c), m = 16, tb = q('.m3d-tools'), hint = q('.m3d-hint'), h = p.ui.hud, H = W.hudMax || (W.hudMax = [0, 0]);
      H[0] = Math.max(H[0], h.offsetWidth); H[1] = Math.max(H[1], h.offsetHeight);
      const y0 = tb ? tb.offsetTop + tb.offsetHeight + 10 : m, y1 = lh - (hint && hint.offsetHeight ? hint.offsetHeight + 16 : m), base = { x0: m, x1: lw - m, y0, y1 };
      rects.base = base; rects.hud = null;
      if (!H[1] || !h.firstChild) return [base];
      const top = h.offsetTop < lh / 2 && getComputedStyle(h).bottom !== '4px' && h.offsetTop < 40;
      { const rx = h.offsetLeft + h.offsetWidth, by = h.offsetTop + h.offsetHeight; rects.hud = top ? [rx - H[0], h.offsetTop, rx, h.offsetTop + H[1]] : [rx - H[0], by - H[1], rx, by]; }
      return [Object.assign({}, base, top ? { y0: Math.max(y0, h.offsetTop + H[1] + 8) } : { y1: Math.min(y1, lh - (lh - h.offsetTop - h.offsetHeight) - H[1] - 8) }), Object.assign({}, base, { x1: lw - (lw - h.offsetLeft - h.offsetWidth) - H[0] - 10 })].filter(t => t.x1 - t.x0 > 120 && t.y1 - t.y0 > 100);
    };
    /* 手机上读数表可能占掉大半个画面：上下左右都剩不下多少空处时，把画面加高，不硬挤 */
    const grow = () => {
      const b = rects.base, h = rects.hud; if (!b || !h || h[0] - b.x0 > 240) return false;
      const free = Math.max(h[1] - b.y0, b.y1 - h[3]) - 8, need = Math.ceil(190 - free); if (need <= 0 || lh > 900) return false;
      p.ui.stage.style.minHeight = lh + need + 'px'; return true;
    };
    W.fit = g => {
      const th = g.th != null ? g.th : 0.35, ph = g.ph != null ? g.ph : 0.3, ax = axes(th, ph), P = points(); if (!P.length || !lh) return null;
      let best = null, list = rects(); if (grow()) { size(); list = rects(); }
      if (!list.length) list.push({ x0: 8, x1: lw - 8, y0: 8, y1: lh - 8 });
      list.forEach(t => { const f = solve(P, ax, HALF * (t.x1 - t.x0) / lh, HALF * (t.y1 - t.y0) / lh); if (!best || f.r < best.r) best = Object.assign(f, { rect: t, ox: lw / 2 - (t.x0 + t.x1) / 2, oy: lh / 2 - (t.y0 + t.y1) / 2 }); });
      /* 读数表只占一个角：距离定了以后，把模型尽量往空处的正中挪，挪到快碰到读数表为止 */
      const hb = rects.hud, b0 = rects.base;
      if (hb && b0 && best.rect !== b0) {
        const k = lh / 2 / HALF, c = best.target, D = best.r, S = P.map(q => { const d = [q[0] - c[0], q[1] - c[1], q[2] - c[2]], w = k / (D - (d[0] * ax.f[0] + d[1] * ax.f[1] + d[2] * ax.f[2])); return [(d[0] * ax.x[0] + d[2] * ax.x[2]) * w, -(d[0] * ax.y[0] + d[1] * ax.y[1] + d[2] * ax.y[2]) * w]; });
        const o0 = [lw / 2 - (b0.x0 + b0.x1) / 2, lh / 2 - (b0.y0 + b0.y1) / 2], o1 = [best.ox, best.oy];
        for (let i = 0; i <= 20; i++) {
          const t = i / 20, ox = o0[0] + (o1[0] - o0[0]) * t, oy = o0[1] + (o1[1] - o0[1]) * t, X = lw / 2 - ox, Y = lh / 2 - oy;
          if (S.every(q => { const x = X + q[0], y = Y + q[1]; return x > b0.x0 - 2 && x < b0.x1 + 2 && y > b0.y0 - 2 && y < b0.y1 + 2 && !(x > hb[0] - 14 && x < hb[2] + 14 && y > hb[1] - 14 && y < hb[3] + 14); })) { best.ox = ox; best.oy = oy; break; }
        }
      }
      const whole = solve(P, ax, HALF * Math.max(1, p.def.wide || 1), HALF), q = (g.r || 14) / whole.r;
      if (q < 0.75) { best.r *= q; best.target = g.target || [0, 0, 0]; best.close = true; }
      best.target = new T.Vector3().fromArray(best.target); best.th = th; best.ph = ph; return best;
    };
    W.cam = cam;
    W.camTo = (g, now) => {
      g = g || {}; const G = W.fit(g) || { target: new T.Vector3().fromArray(g.target || [0, 0, 0]), r: g.r || 14, th: g.th != null ? g.th : 0.35, ph: g.ph != null ? g.ph : 0.3, ox: 0, oy: 0 };
      cam.g = g; cam.fit = G; cam.user = false;
      if (now) { cam.target.copy(G.target); KEYS.forEach(k => cam[k] = G[k]); cam.goal = null; apply(); } else cam.goal = G;
    };
    W.stepCam = dt => {
      const g = cam.goal;
      if (g) { const a = 1 - Math.exp(-dt * 3.5); cam.target.lerp(g.target, a); KEYS.forEach(k => cam[k] += (g[k] - cam[k]) * a); if (cam.target.distanceTo(g.target) < 0.01 && KEYS.every(k => Math.abs(g[k] - cam[k]) < (k[0] === 'o' ? 0.5 : 0.01))) cam.goal = null; }
      apply();
    };
    /* 画面尺寸变了：没动过视角就重新取景；动过就保留方向和放大程度，只换算距离和中心 */
    const refit = now => {
      if (!cam.fit) return;
      if (!cam.user) { W.camTo(cam.g, now); return; }
      const k = cam.r / cam.fit.r, f = W.fit(cam.g); if (!f) return; cam.fit = f; cam.r = f.r * k; cam.ox = f.ox; cam.oy = f.oy;
    };
    const size = () => { let w = p.ui.stage.clientWidth, h = p.ui.stage.clientHeight; if (w && h && (w !== lw || h !== lh)) { if (w !== lw && p.ui.stage.style.minHeight) { p.ui.stage.style.minHeight = ''; h = p.ui.stage.clientHeight; } lw = w; lh = h; R.setSize(w, h, false); el.style.width = w + 'px'; el.style.height = h + 'px'; camera.aspect = w / h; camera.updateProjectionMatrix(); W.tb = null; W.hudMax = null; return true; } return false; };
    W.resize = () => { if (size()) refit(true); };
    /* 每隔一会儿看一眼：读数表变大了、或者东西动到了画面外，就平滑地让开。只往远处让，不来回缩放 */
    let wn = 0;
    W.watch = () => {
      if (++wn % 30 || drag) return;
      const H = W.hudMax, h = p.ui.hud; if (H && (h.offsetWidth > H[0] + 8 || h.offsetHeight > H[1] + 8)) { refit(false); return; }
      if (cam.user || cam.goal || !cam.fit || cam.fit.close) return;
      const f = W.fit(cam.g); if (f && f.r > cam.fit.r * 1.05) { cam.fit = f; cam.goal = f; }
    };
    const el = R.domElement; let drag = null;
    const end = () => { drag = null; el.style.cursor = 'grab'; };
    /* 左键（或手指）= 旋转；Shift + 左键 = 平移。右键也能平移，但有的浏览器（Edge 的鼠标手势）会把右键拖动截走，网页收不到，所以不能只靠它 */
    const pd = e => { if (drag || e.button === 1) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey }; try { el.setPointerCapture(e.pointerId); } catch (x) { /* 指针已经没了 */ } cam.goal = null; cam.user = true; el.style.cursor = drag.pan ? 'move' : 'grabbing'; };
    const pm = e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.pointerType === 'mouse' && !e.buttons) { end(); return; }     // 松开的事件丢了（被浏览器手势截走），不要一直粘着鼠标
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (drag.pan) { const a = axes(cam.th, cam.ph), k = 2 * HALF * cam.r / (lh || 1); cam.target.x += (-dx * a.x[0] + dy * a.y[0]) * k; cam.target.y += dy * a.y[1] * k; cam.target.z += (-dx * a.x[2] + dy * a.y[2]) * k; }
      else { cam.th -= dx * 0.006; cam.ph = Math.max(-1.2, Math.min(1.35, cam.ph + dy * 0.006)); }
    };
    const pu = e => { if (drag && (!e || e.pointerId == null || e.pointerId === drag.id)) end(); };
    const no = e => e.preventDefault();
    const wh = e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); cam.goal = null; cam.user = true; const b = cam.fit ? cam.fit.r : 14; cam.r = Math.max(b * 0.25, Math.min(b * 2.5, cam.r * Math.exp(e.deltaY * 0.002))); };
    const EV = [['pointerdown', pd], ['pointermove', pm], ['pointerup', pu], ['pointercancel', pu], ['lostpointercapture', pu], ['contextmenu', no], ['dragstart', no], ['wheel', wh]];
    EV.forEach(([n, f]) => el.addEventListener(n, f, { passive: false })); addEventListener('blur', pu);
    el.style.touchAction = 'pan-y'; el.style.cursor = 'grab';
    /* labels：文字，或 { h: 硬核写法, s: 软核写法 } */
    const lab = (t, m) => KIT.sub($t(t && typeof t === 'object' ? (m === 'soft' ? t.s || t.h : t.h) : String(t)));
    const v = new T.Vector3();
    W.label = (id, text, pos, cls) => { let l = W.labels[id]; if (!l) { l = W.labels[id] = { el: document.createElement('div'), pos: new T.Vector3(), on: true, part: /^[pn]_/.test(id) }; l.el.style.display = 'none'; p.ui.lbls.appendChild(l.el); } l.el.className = 'm3d-l ' + (cls || '') + (l.isNew ? ' m3d-new' : ''); if (text != null) { l.el.innerHTML = lab(text, W.mode); const n = l.el.textContent.length + (cls || ''); if (n !== l.key) { l.key = n; l.w = l.age = 0; } } l.raw = text; if (pos) l.pos.fromArray(pos); l.on = true; return l; };
    W.clearLabels = () => { for (const k in W.labels) { W.labels[k].el.remove(); } W.labels = {}; };
    /* 标签先按三维位置投影；叠在一起时，靠上的那个再往上让，让位平滑过渡，不跳动 */
    W.placeLabels = () => {
      const w = p.ui.stage.clientWidth, h = p.ui.stage.clientHeight, vis = [];
      for (const k in W.labels) {
        const l = W.labels[k]; if (!l.on) { l.el.style.display = 'none'; continue; }
        v.copy(l.pos); if (l.obj) l.obj.localToWorld(v); v.project(camera);
        if (v.z > 1) { l.el.style.display = 'none'; continue; }
        l.el.style.display = 'block'; l.x = (v.x + 1) / 2 * w; l.y = (1 - v.y) / 2 * h; vis.push(l);
      }
      /* 宽度刚出现时每帧量，以后隔一阵量一次：字体和下标可能晚一步才就位 */
      const again = (W.lf = (W.lf || 0) + 1) % 45 === 0, tb = p.ui.stage.querySelector('.m3d-tools');
      if (tb && (again || !W.tb)) W.tb = [tb.offsetLeft + tb.offsetWidth, tb.offsetTop + tb.offsetHeight];
      vis.forEach(l => {
        if (!l.w || again || (l.age = (l.age || 0) + 1) < 12) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
        if (l.x > 0 && l.x < w) l.x = Math.max(l.w / 2 + 3, Math.min(w - l.w / 2 - 3, l.x));     // 指着的点在画面里，字就不要被左右边缘切掉
      });
      /* 和已经画好的标签比（o.cy 是真正画出来的高度），返回撞上的那个 */
      const hit = (l, y, i) => { for (let j = 0; j < i; j++) { const o = vis[j]; if (Math.abs(l.x - o.x) < (l.w + o.w) / 2 + 2 && Math.abs(y - o.cy) < (l.h + o.h) / 2 + 1.5) return o; } return null; };
      const seek = (l, i, s, y) => { let o; while ((o = hit(l, y, i))) y = o.cy + s * ((l.h + o.h) / 2 + 2); return y; };     // 只朝一个方向让，所以一定会停
      /* 手机上地方小：元件和节点的标签要是会压到曲线板、对比柱上，就先收起来，数值看读数表。退出时多留 8 像素，免得一闪一闪 */
      const keep = w < 520 ? (W.panels || []).filter(q => q.g.visible).map(q => { const r = [1e9, 1e9, -1e9, -1e9]; q.box.forEach(c => { v.fromArray(c); q.g.localToWorld(v); v.project(camera); const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h; r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); }); return r; }) : [];
      vis.sort((a, b) => b.y - a.y).forEach((l, i) => {
        const top = (W.tb && l.x - l.w / 2 < W.tb[0] + 2 ? W.tb[1] : 0) + l.h / 2 + 2; let y = seek(l, i, -1, l.y);     // 左上角留给播放按钮
        if (y < top && l.y > 0) { const q = seek(l, i, 1, Math.max(l.y, top)); y = q > h - l.h / 2 - 2 ? l.y : q; }     // 上面没地方了，改往下找
        if (keep.length && l.part) { const m = l.hid ? 8 : 0; l.hid = keep.some(r => l.x + l.w / 2 > r[0] - m && l.x - l.w / 2 < r[2] + m && y + l.h / 2 > r[1] - m && y - l.h / 2 < r[3] + m); if (l.hid) { l.el.style.display = 'none'; l.cy = -1e6; l.dy = null; return; } } else l.hid = false;
        const d = y - l.y, near = l.dy == null || Math.abs(d - l.dy) < 0.5 ? d : l.dy + (d - l.dy) * 0.25;
        l.dy = hit(l, l.y + near, i) ? d : near; l.cy = l.y + l.dy;     // 平滑途中会压住别人，就直接到位
        l.el.style.transform = `translate(${l.x.toFixed(1)}px,${l.cy.toFixed(1)}px) translate(-50%,-50%)`;
      });
    };
    W.hud = html => { html = KIT.sub($t(html)); const s = W.mode === 'soft' && softRe(p.def); if (s) html = html.replace(s.re, k => s.m[k]); p.ui.hud.innerHTML = html + (html && W.note ? `<div class="m3d-note">${KIT.sub($t(typeof W.note === 'string' ? W.note : W.note[W.mode === 'soft' ? 's' : 'h']))}</div>` : ''); };
    W.skin = m => {
      W.mode = m;
      scene.background = new T.Color(m === 'soft' ? 0xf4ede2 : 0x0d1320);
      hemi.intensity = m === 'soft' ? 1.15 : 0.75; dir.intensity = m === 'soft' ? 1.4 : 1.6;
      for (const k in W.labels) { const l = W.labels[k]; if (l.raw && typeof l.raw === 'object') l.el.innerHTML = lab(l.raw, m); }
      p.ui.stage.dataset.skin = m;
      W.fields.forEach(f => f.skin(m));
    };
    W.dispose = () => {
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(mm => mm.dispose()); });
      W.clearLabels(); p.ui.hud.innerHTML = '';
      EV.forEach(([n, f]) => el.removeEventListener(n, f)); removeEventListener('blur', pu);
    };
    /* material helpers */
    W.mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.1 }, o || {}));
    W.add = (o, parent) => { (parent || scene).add(o); return o; };
    W.arrow = (col, parent) => { const a = new T.ArrowHelper(new T.Vector3(1, 0, 0), new T.Vector3(), 1, col, 0.35, 0.22); /* 自带的箭杆只有一像素宽，套一根细圆柱 */ const c = new T.CylinderGeometry(1, 1, 1, 10); c.translate(0, 0.5, 0); a.shaft = new T.Mesh(c, a.cone.material); a.shaft.scale.set(0.02, 1, 0.02); a.line.add(a.shaft); (parent || scene).add(a); return a; };
    W.setArrow = (a, from, vec, minLen) => { const L = Math.hypot(vec[0], vec[1], vec[2] || 0); a.visible = L > (minLen || 0.02); if (!a.visible) return; a.position.fromArray(from); a.setDirection(new T.Vector3(vec[0] / L, vec[1] / L, (vec[2] || 0) / L)); a.setLength(L, Math.min(0.4, L * 0.35), Math.min(0.26, L * 0.22)); const r = Math.min(0.06, L * 0.035); a.shaft.scale.set(r, 1, r); };
    W.field = opts => { const f = fieldLines(W, opts); W.fields.push(f); return f; };
    /* 让差别看得出来的三件东西，用法见 docs/courses/kit.md 第 6 节 */
    /* 参照影子：照着 obj 复制一个半透明的，摆在“本来应该在的地方” */
    W.ghost = (obj, op, col) => { const g = obj.clone(true); g.traverse(n => { if (n.material) n.material = new T.MeshBasicMaterial({ color: col || 0xf5df9b, transparent: true, opacity: op || 0.28, depthWrite: false }); }); (obj.parent || scene).add(g); return g; };
    /* 差距标尺：从 a 到 b 拉一根粗条，两头带挡板；短于 min 就藏起来 */
    W.gap = (col, o) => {
      o = Object.assign({ w: 0.07, end: 0.26, min: 0.03 }, o); const g = new T.Group(), m = new T.MeshBasicMaterial({ color: col || 0xff5a4f }), mk = (x, y) => { const q = new T.Mesh(new T.BoxGeometry(x, y, o.w), m); g.add(q); return q; };
      const bar = mk(1, o.w), e = [mk(o.w * 0.7, o.end), mk(o.w * 0.7, o.end)], d = new T.Vector3(), X = new T.Vector3(1, 0, 0); (o.parent || scene).add(g);
      g.set = (a, b) => { d.set(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)); const L = d.length(); g.visible = L > o.min; if (!g.visible) return L; g.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ((a[2] || 0) + (b[2] || 0)) / 2); g.quaternion.setFromUnitVectors(X, d.divideScalar(L)); bar.scale.x = L; e[0].position.x = -L / 2; e[1].position.x = L / 2; return L; };
      return g;
    };
    /* 角度差：在 z = 某处的竖直平面里，从角 a0 到 a1 涂一块扇环。w.set(a0, a1) */
    W.wedge = (col, r1, r2, op, parent) => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op || 0.6, side: T.DoubleSide, depthWrite: false })); (parent || scene).add(m); let k = ''; m.set = (a0, a1) => { const d = a1 - a0, q = a0.toFixed(3) + '|' + d.toFixed(3); m.visible = Math.abs(d) > 0.01; if (q === k || !m.visible) return; k = q; m.geometry.dispose(); m.geometry = new T.RingGeometry(r1, r2, Math.max(3, Math.ceil(Math.abs(d) * 10)), 1, Math.min(a0, a1), Math.min(2 * Math.PI, Math.abs(d))); }; return m; };
    /* 有粗细的折线（浏览器自带的线只有一像素宽）：t.draw([[x,y,z],…])，t.line 是网格，可改 visible、material.color。dash = 每几段断一次 */
    W.tube = (color, cap, r, dash) => {
      const N = 7; cap = Math.max(2, cap || 181); r = r || 0.016; const xyz = new Float32Array(cap * N * 3), idx = [], g = new T.BufferGeometry(), at = new T.BufferAttribute(xyz, 3);
      for (let i = 0; i < cap - 1; i++) if (!dash || Math.floor(i / dash) % 2 === 0) for (let k = 0; k < N; k++) { const a = i * N + k, b = i * N + (k + 1) % N; idx.push(a, a + N, b, b, a + N, b + N); }
      const per = i => { let n = 0; for (let j = 0; j < i; j++) if (!dash || Math.floor(j / dash) % 2 === 0) n++; return n * N * 6; };
      g.setAttribute('position', at); g.setIndex(idx); g.setDrawRange(0, 0);
      const line = new T.Mesh(g, new T.MeshBasicMaterial({ color, side: T.DoubleSide })); line.frustumCulled = false; scene.add(line);
      const t = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3(), cs = Array.from({ length: N }, (_, k) => [Math.cos(k * 2 * Math.PI / N) * r, Math.sin(k * 2 * Math.PI / N) * r]);
      return { line, draw(p) {
        const n = Math.min(p.length, cap); u.set(0, 0, 0);
        for (let i = 0; i < n; i++) {
          const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; t.set(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)); if (t.lengthSq() < 1e-14) t.set(1, 0, 0); t.normalize();
          u.addScaledVector(t, -u.dot(t)); if (u.lengthSq() < 1e-6) { u.set(Math.abs(t.y) < 0.9 ? 0 : 1, Math.abs(t.y) < 0.9 ? 1 : 0, 0); u.addScaledVector(t, -u.dot(t)); } u.normalize(); v.crossVectors(t, u);
          for (let k = 0; k < N; k++) { const o = (i * N + k) * 3, [c, s] = cs[k]; xyz[o] = p[i][0] + u.x * c + v.x * s; xyz[o + 1] = p[i][1] + u.y * c + v.y * s; xyz[o + 2] = (p[i][2] || 0) + u.z * c + v.z * s; }
        }
        /* 没用到的点收到最后一点上，取景才不会算到原点 */
        for (let i = n * N; i < cap * N; i++) { const o = i * 3, q = n ? p[n - 1] : [0, 0, 0]; xyz[o] = q[0]; xyz[o + 1] = q[1]; xyz[o + 2] = q[2] || 0; }
        at.needsUpdate = true; g.setDrawRange(0, n > 1 ? per(n - 1) : 0);
      } };
    };
    /* 对比柱：几根并排的柱子，从 0 画起、同一比例。o = { at: [x, y, z] 第一根的脚, h: max 对应的高度, max, gap: 间距, w: 柱宽, items: [{ id, t: 文字, col }], ref: 参照线的数值 }
       step(i) 里先 b.show(开关)，开着才放标签；update 里 b.set([数值…], [淡影数值…])，淡影 = 用来比的另一种情况，可省 */
    W.bars = o => {
      const g = new T.Group(), w = o.w || 0.4, d = o.gap || 0.75, k = o.h / o.max, n = o.items.length; g.position.fromArray(o.at); (o.parent || scene).add(g);
      const mk = (c, op, s) => { const m = new T.Mesh(new T.BoxGeometry(w * s, 1, w * s), new T.MeshStandardMaterial({ color: c, roughness: 0.5, transparent: op < 1, opacity: op, depthWrite: op >= 1 })); g.add(m); return m; };
      const cols = o.items.map((q, i) => ({ m: mk(q.col, 1, 1), s: mk(q.col, 0.25, 1.18), x: i * d })), foot = new T.Mesh(new T.BoxGeometry((n - 1) * d + w * 1.6, 0.03, w * 1.6), new T.MeshBasicMaterial({ color: 0x8899aa })); foot.position.x = (n - 1) * d / 2; g.add(foot);
      const line = new T.Mesh(new T.BoxGeometry((n - 1) * d + w * 2, 0.045, w * 1.5), new T.MeshBasicMaterial({ color: 0xffd866 })); line.position.x = foot.position.x; g.add(line); line.visible = o.ref != null; if (o.ref != null) line.position.y = o.ref * k;
      const put = (m, x, v) => { const y = v == null ? 0 : Math.max(-1.25 * o.h, Math.min(1.25 * o.h, v * k)); m.visible = v != null && Math.abs(y) > 0.004; m.scale.y = Math.max(0.004, Math.abs(y)); m.position.set(x, y / 2, 0); return y; };
      const b = { group: g, ref(v) { line.visible = v != null; if (v != null) line.position.y = v * k; }, show(on) { g.visible = !!on; if (on) o.items.forEach((q, i) => W.label('bar_' + q.id, q.t, [o.at[0] + i * d, o.at[1] - 0.28, o.at[2]], q.cls || 'dim')); },
        set(v, was) { cols.forEach((c, i) => { put(c.m, c.x, v[i]); put(c.s, c.x, was && was[i]); }); } };
      const X = (n - 1) * d + w; (W.panels = W.panels || []).push({ g, box: [[-w, 0, 0], [X, 0, 0], [-w, o.h, 0], [X, o.h, 0]] });
      b.set(o.items.map(() => 0)); return b;
    };
    /* 曲线板：立在 3D 里的一块坐标板。o = { at: [左下角], w, h, xr: [小, 大], yr: [小, 大], lines: [{ col, r: 粗细, dash }] }
       p.draw(第几条, [[x, y]…])；p.dot(第几个, x, y, 颜色)；p.level(y) 横参照线；p.show(开关)。数值超出范围会被截在边上 */
    W.board2 = o => {
      const g = new T.Group(); g.position.fromArray(o.at); (o.parent || scene).add(g); const [x0, x1] = o.xr, [y0, y1] = o.yr;
      const pt = (x, y, z) => [(Math.max(x0, Math.min(x1, x)) - x0) / (x1 - x0) * o.w, (Math.max(y0, Math.min(y1, y)) - y0) / (y1 - y0) * o.h, z || 0];
      const back = new T.Mesh(new T.PlaneGeometry(o.w + 0.2, o.h + 0.2), new T.MeshBasicMaterial({ color: 0x1b2738, transparent: true, opacity: 0.82, side: T.DoubleSide })); back.position.set(o.w / 2, o.h / 2, -0.03); g.add(back);
      const bar = (w, h, x, y, c) => { const m = new T.Mesh(new T.BoxGeometry(w, h, 0.02), new T.MeshBasicMaterial({ color: c })); m.position.set(x, y, 0); g.add(m); return m; };
      bar(o.w, 0.02, o.w / 2, pt(x0, Math.max(y0, 0))[1], 0x9db0c8); bar(0.02, o.h, pt(Math.max(x0, 0), y0)[0], o.h / 2, 0x9db0c8);
      const ref = bar(o.w, 0.03, o.w / 2, 0, 0xffd866); ref.visible = false; const dots = [];
      (W.panels = W.panels || []).push({ g, box: [[0, 0, 0], [o.w, 0, 0], [0, o.h, 0], [o.w, o.h, 0]] });
      const lines = o.lines.map((l, i) => { const t = W.tube(l.col, l.n || 241, l.r || 0.025, l.dash); g.add(t.line); t.z = 0.03 + i * 0.012; return t; });
      return { group: g, pt, show(on) { g.visible = !!on; }, draw(i, p) { lines[i].line.visible = p.length > 1; lines[i].draw(p.map(q => pt(q[0], q[1], lines[i].z))); }, level(y) { ref.visible = y != null; if (y != null) ref.position.y = pt(x0, y)[1]; },
        dot(i, x, y, c) { const m = dots[i] || (dots[i] = (() => { const q = new T.Mesh(new T.SphereGeometry(0.075, 14, 10), new T.MeshBasicMaterial({ color: c || 0xffffff })); g.add(q); return q; })()); m.visible = x != null; if (x != null) m.position.fromArray(pt(x, y, 0.07)); },
        at: (x, y) => { const q = pt(x, y, 0.1); return [q[0] + o.at[0], q[1] + o.at[1], q[2] + o.at[2]]; } };
    };
    /* 起动的那一下最抓眼：重点出现时让它鼓一下再回到原来大小。跟着动画时间走，暂停就停 */
    W.pop = (obj, k) => { const s0 = obj.userData.pop0 || (obj.userData.pop0 = obj.scale.clone()); let t = 0; const f = { skin() { }, update(d) { t += d; const q = Math.min(1, t / 0.6); obj.scale.copy(s0).multiplyScalar(1 + (k || 0.35) * Math.sin(Math.PI * q) * (1 - q * 0.3)); if (q >= 1) { obj.scale.copy(s0); W.fields.splice(W.fields.indexOf(f), 1); } } }; W.fields.push(f); };
    W.flow = opts => { const f = flowParticles(W, opts); W.fields.push(f); return f; };
    W.ring = (r1, r2, len, col, op, seg) => { const s = new T.Shape(); s.absarc(0, 0, r2, 0, Math.PI * 2, false); const hole = new T.Path(); hole.absarc(0, 0, r1, 0, Math.PI * 2, true); s.holes.push(hole); const g = new T.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: seg || 64 }); g.translate(0, 0, -len / 2); return new T.Mesh(g, W.mat(col, { transparent: op < 1, opacity: op, depthWrite: op >= 1 })); };
    W.sector = (r1, r2, a0, a1, len, col, op) => { const s = new T.Shape(); s.absarc(0, 0, r2, a0, a1, false); s.absarc(0, 0, r1, a1, a0, true); const g = new T.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 24 }); g.translate(0, 0, -len / 2); return new T.Mesh(g, W.mat(col, { transparent: op < 1, opacity: op })); };
    return W;
  }

  /* ---------- particles flowing along polylines ---------- */
  function prep(lines) {
    return lines.map(pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], (pts[i][2] || 0) - (pts[i - 1][2] || 0))); return { pts, c, L: c[c.length - 1] }; });
  }
  function at(ln, s, out, tan) {
    const d = ((s % ln.L) + ln.L) % ln.L; let lo = 0, hi = ln.c.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ln.c[m] <= d) lo = m; else hi = m; }
    const a = ln.pts[lo], b = ln.pts[hi], seg = ln.c[hi] - ln.c[lo] || 1, t = (d - ln.c[lo]) / seg;
    out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t);
    tan.set(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)).normalize();
  }
  /* generic flow: polylines (array of [[x,y,z],...]), per = particles per unit length, color, size, line opacity */
  function flowParticles(W, o) {
    const T_ = W.T, grp = new T_.Group(); (o.parent || W.scene).add(grp);
    let lines = [], mesh = null, lineObjs = [], parts = [], amp = 1, speed = o.speed || 1.2;
    const q = new T_.Quaternion(), up = new T_.Vector3(0, 1, 0), pos = new T_.Vector3(), tan = new T_.Vector3(), m4 = new T_.Matrix4(), sc = new T_.Vector3(1, 1, 1);
    const colH = o.color || 0x6fb6ff, colS = o.soft || 0x2f8fe8;
    const geoH = new T_.ConeGeometry(o.size || 0.055, (o.size || 0.055) * 3.2, 8), geoS = new T_.SphereGeometry((o.size || 0.055) * 1.05, 10, 8);
    const matP = new T_.MeshBasicMaterial({ color: colH }), matL = new T_.LineBasicMaterial({ color: colH, transparent: true, opacity: 0.35 });
    let geo = geoH;
    const f = { group: grp };
    f.set = pl => {
      lineObjs.forEach(l => { grp.remove(l); l.geometry.dispose(); }); lineObjs = [];
      if (mesh) { grp.remove(mesh); mesh.dispose && mesh.dispose(); }
      lines = prep(pl.filter(x => x.length > 1));
      if (o.lines !== false) lines.forEach(ln => { const g = new T_.BufferGeometry().setFromPoints(ln.pts.map(p => new T_.Vector3(p[0], p[1], p[2] || 0))); const l = new T_.Line(g, matL); grp.add(l); lineObjs.push(l); });
      parts = []; lines.forEach((ln, i) => { const n = Math.max(1, Math.round(ln.L * (o.per || 2.2))); for (let k = 0; k < n; k++) parts.push({ i, s: ln.L * (k + Math.random() * 0.3) / n }); });
      mesh = new T_.InstancedMesh(geo, matP, Math.max(1, parts.length)); mesh.frustumCulled = false; grp.add(mesh);
      f.update(0);
    };
    f.amp = a => { amp = a; matL.opacity = (o.lo != null ? o.lo : 0.12) + 0.45 * Math.min(1, Math.abs(a)); };
    f.update = dt => {
      if (!mesh) return;
      const s = Math.min(1, Math.abs(amp)) * (o.scale || 1);
      parts.forEach((pt, j) => {
        const ln = lines[pt.i]; pt.s += dt * speed * amp; at(ln, pt.s, pos, tan);
        if (amp < 0) tan.negate();
        q.setFromUnitVectors(up, tan); sc.set(s, s, s); m4.compose(pos, q, sc); mesh.setMatrixAt(j, m4);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    f.skin = m => { matP.color.set(m === 'soft' ? colS : colH); matL.color.set(m === 'soft' ? colS : colH); const ng = m === 'soft' ? geoS : geoH; if (ng !== geo && mesh) { geo = ng; mesh.geometry = geo; } };
    f.visible = v => grp.visible = v;
    f.amp(1);
    return f;
  }
  /* machine air-gap field: p pole pairs, bore radius Rb, yoke R1..R2, n lines per pole, drawn at z */
  function fieldLines(W, o) {
    const p = o.p || 1, Rb = o.Rb, R1 = o.R1, R2 = o.R2, n = o.n || 6, zs = o.z || [0];
    const pl = [];
    for (let k = 0; k < 2 * p; k++) for (let j = 0; j < n; j++) {
      const cr = (j + 0.5) / n, c = cr * Math.pow(Rb, p), as = Math.asin(Math.min(1, cr));
      const ta = (as + k * Math.PI) / p, tb = (Math.PI - as + k * Math.PI) / p;
      const ry = R1 + (R2 - R1) * (0.12 + 0.76 * (1 - cr));
      const bore = []; for (let i = 0; i <= 36; i++) { const th = tb + (ta - tb) * i / 36; const sn = Math.abs(Math.sin(p * th)); let r = sn > 1e-6 ? Math.pow(c / sn, 1 / p) : Rb; r = Math.min(r, Rb); bore.push([r * Math.cos(th), r * Math.sin(th)]); }
      const arc = []; for (let i = 0; i <= 40; i++) { const th = ta + (tb - ta) * i / 40; arc.push([ry * Math.cos(th), ry * Math.sin(th)]); }
      let loop = bore.concat(arc, [bore[0]]);
      if (k % 2) loop = loop.reverse();
      zs.forEach(z => pl.push(loop.map(q => [q[0], q[1], z])));
    }
    const f = flowParticles(W, Object.assign({}, o, { per: o.per || 0.85, size: o.size || 0.045 }));
    f.set(pl);
    f.orient = a => f.group.rotation.z = a;
    return f;
  }

  /* 2D streamline tracing for arbitrary fields: B(x,y) -> [bx,by] */
  function trace(B, seed, o) {
    const pts = [seed.slice()], h = o.h || 0.04; let [x, y] = seed;
    for (let i = 0; i < (o.max || 600); i++) {
      let [bx, by] = B(x, y); let L = Math.hypot(bx, by) || 1; const mx = x + bx / L * h / 2, my = y + by / L * h / 2;
      [bx, by] = B(mx, my); L = Math.hypot(bx, by) || 1; x += bx / L * h; y += by / L * h; pts.push([x, y]);
      if (o.box && (Math.abs(x) > o.box[0] || Math.abs(y) > o.box[1])) break;
      if (i > 20 && Math.hypot(x - seed[0], y - seed[1]) < h * 0.8) { pts.push(seed.slice()); break; }
    }
    return pts;
  }

  /* 角落里的读数表：[[名称, 数值, 条形长度 0–1（可省）], …] */
  const rows = r => '<table>' + r.map(x => `<tr><td>${KIT.sub($t(x[0]))}</td><td><b>${KIT.sub($t(x[1]))}</b></td>${x[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, x[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';
  return { story, extra, soft, mount, trace, mode, rows, has: id => !!stories[id], get: id => stories[id] };
})();

/* 3D 电路板：每根导线抬到它的电压那么高（电压 = 高度），元件斜搭在两个节点之间，电流是流动的小球。
   软核皮肤：同一块板变成水管（高度 = 水压，小球 = 水）。 */
M3D.board = function (W, spec) {
  const T = W.T, g = new T.Group(); W.scene.add(g);
  const hs = spec.hs || 0.05, hMax = spec.hMax || 4.5, Vref = spec.Vref || 50;
  const h = v => Math.max(-hMax, Math.min(hMax, v * hs));
  const B = { group: g, V: {}, I: {}, S: {}, vis: null, mode: W.mode };
  /* reference plane */
  const bx = spec.box || [-6, 6, -3, 3];
  W.extent = [[bx[0], bx[1]], spec.y || [0, 0], [bx[2], bx[3]]];     // 取景用：板子的范围，y 是导线会升降到的高度
  const plane = new T.Mesh(new T.PlaneGeometry(bx[1] - bx[0] + 1, bx[3] - bx[2] + 1), new T.MeshBasicMaterial({ color: 0x8899aa, transparent: true, opacity: 0.12, side: T.DoubleSide, depthWrite: false }));
  plane.rotation.x = -Math.PI / 2; plane.position.set((bx[0] + bx[1]) / 2, 0, (bx[2] + bx[3]) / 2); g.add(plane);
  const grid = new T.GridHelper(Math.max(bx[1] - bx[0], bx[3] - bx[2]) + 1, 24, 0x667788, 0x667788); grid.material.transparent = true; grid.material.opacity = 0.18; grid.position.copy(plane.position); g.add(grid);
  plane.userData.nofit = grid.userData.nofit = true;     // 参考面和网格是背景，取景时不算
  /* wires */
  const wires = [];
  const cPos = new T.Color(0xff5a4a), cNeg = new T.Color(0x4a8cff), cZero = new T.Color(0xf2f2f2), cSoftLo = new T.Color(0x9fd3ff), cSoftHi = new T.Color(0x1f6fd1);
  for (const n in spec.nodes) spec.nodes[n].forEach(sg => {
    const [x1, z1, x2, z2] = sg, len = Math.hypot(x2 - x1, z2 - z1) || 0.001, ang = Math.atan2(-(z2 - z1), x2 - x1);
    const mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.2 });
    const m = new T.Mesh(new T.BoxGeometry(len + 0.12, 0.09, 0.14), mat); m.rotation.y = ang; m.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2); g.add(m);
    const wmat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false });
    const wall = new T.Mesh(new T.PlaneGeometry(len + 0.12, 1), wmat); wall.rotation.y = ang; wall.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2); g.add(wall);
    wires.push({ n, m, mat, wall, wmat });
  });
  /* parts */
  const parts = {};
  const X = new T.Vector3(1, 0, 0);
  const unitHelix = (() => { const pts = []; for (let i = 0; i <= 160; i++) { const t = i / 160, a = t * 6 * 2 * Math.PI; pts.push(new T.Vector3(t - 0.5, 0.16 * Math.sin(a), 0.16 * Math.cos(a))); } return new T.TubeGeometry(new T.CatmullRomCurve3(pts), 200, 0.035, 6, false); })();
  spec.parts.forEach(p => {
    const grp = new T.Group(); g.add(grp);
    const col = p.col || { R: 0xd9c39a, L: 0xc8873a, D: 0x444a55, T: 0x444a55, S: 0x5f6b7a, C: 0x9aa7b8, M: 0x5577aa, V: 0x2e9e5b, B: 0x3a6fb0, X: 0x888888 }[p.type] || 0x888888;
    const mat = new T.MeshStandardMaterial({ color: col, roughness: 0.5, metalness: 0.2, emissive: 0x000000 });
    let body;
    if (p.type === 'R' || p.type === 'M') body = new T.Mesh(new T.BoxGeometry(1, 0.18, 0.22), mat);
    else if (p.type === 'B') body = new T.Mesh(new T.BoxGeometry(1, (p.size || [0.5, 0.7])[0], (p.size || [0.5, 0.7])[1]), mat);
    else if (p.type === 'L') body = new T.Mesh(unitHelix, mat);
    else if (p.type === 'D' || p.type === 'T') { body = new T.Group(); const c = new T.Mesh(new T.ConeGeometry(0.2, 1, 16), mat); c.rotation.z = -Math.PI / 2; body.add(c); const bar = new T.Mesh(new T.BoxGeometry(0.05, 0.42, 0.42), mat); bar.position.x = 0.5; body.add(bar); }
    else if (p.type === 'S') body = new T.Mesh(new T.BoxGeometry(1, 0.1, 0.16), mat);
    else body = new T.Mesh(new T.BoxGeometry(1, 0.1, 0.1), mat);
    grp.add(body);
    let extra = null;
    if (p.type === 'C') { extra = [0, 1].map(() => { const pl = new T.Mesh(new T.BoxGeometry(0.06, 0.06, 0.7), mat); g.add(pl); return pl; }); body.visible = false; }
    if (p.type === 'V') { body.visible = false; extra = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 1, 20), mat); g.add(extra); }
    if (p.type === 'M') { const drum = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.5, 24), new T.MeshStandardMaterial({ color: 0x5577aa, roughness: 0.4, metalness: 0.4 })); drum.rotation.z = Math.PI / 2; grp.add(drum); const mk = new T.Mesh(new T.BoxGeometry(0.52, 0.1, 0.5), new T.MeshStandardMaterial({ color: 0xffcc00 })); mk.position.y = 0; drum.add(mk); extra = drum; }
    if (p.type === 'X') { extra = new T.Mesh(new T.SphereGeometry(0.32, 20, 14), new T.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffc400, emissiveIntensity: 0, transparent: true, opacity: 0.92, roughness: 0.2 })); g.add(extra); }
    if (p.type === 'T') { const gl = new T.Mesh(new T.SphereGeometry(0.1, 12, 8), new T.MeshBasicMaterial({ color: 0xffd000 })); gl.position.set(0.15, 0.28, 0); body.add(gl); p.gate = gl; }
    parts[p.id] = { p, grp, body, mat, extra, col };
  });
  /* flows */
  const flows = {}; let total = 0;
  (spec.flows || []).forEach(f => { const L2 = f.pts.reduce((s, q, i) => i ? s + Math.hypot(q[0] - f.pts[i - 1][0], q[1] - f.pts[i - 1][1]) : 0, 0); const n = Math.max(2, Math.round(L2 * (spec.per || 1.4))); flows[f.id] = { f, n, off: total, u: Array.from({ length: n }, (_, k) => (k + Math.random() * 0.4) / n), amp: 0, pts: f.pts.map(q => [q[0], 0, q[1]]) }; total += n; });
  /* 电流带：每段一根半透明的管子，直径和电流成正比、从 0 开始。快慢差很难比，粗细差一眼就看得出 */
  const nSeg = Object.values(flows).reduce((s, F) => s + F.pts.length - 1, 0), bandR = spec.band != null ? spec.band : 0.23;
  if (nSeg && bandR) W.note = { h: '光带越粗，电流越大', s: '水流越粗，电流越大' };
  const bMat = new T.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.45 }), bm = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 14), bMat, Math.max(1, nSeg)); bm.frustumCulled = false; g.add(bm);
  const Y = new T.Vector3(0, 1, 0), qb = new T.Quaternion();
  const pGeoH = new T.SphereGeometry(0.075, 10, 8), pGeoS = new T.SphereGeometry(0.085, 10, 8);
  const pMat = new T.MeshBasicMaterial({ color: 0xffd166 });
  const pm = new T.InstancedMesh(pGeoH, pMat, Math.max(1, total)); pm.frustumCulled = false; g.add(pm);
  const m4 = new T.Matrix4(), q0 = new T.Quaternion(), sc = new T.Vector3(), pos = new T.Vector3(), A = new T.Vector3(), Bv = new T.Vector3(), d = new T.Vector3();
  const visible = id => !B.vis || B.vis.includes(id);
  B.show = list => { B.vis = list; wires.forEach(w => { w.m.visible = w.wall.visible = visible(w.n); }); for (const k in parts) { const P = parts[k]; const v = visible(k); P.grp.visible = v; if (P.extra) [].concat(P.extra).forEach(e => e.visible = v); } };
  B.set = (V, I, S) => { if (V) Object.assign(B.V, V); if (I) Object.assign(B.I, I); if (S) Object.assign(B.S, S); };
  const colorFor = (v, out) => { const t = Math.min(1, Math.abs(v) / Vref); if (B.mode === 'soft') out.copy(cSoftLo).lerp(cSoftHi, Math.min(1, Math.max(0, (v * hs + hMax) / (2 * hMax)))); else out.copy(cZero).lerp(v >= 0 ? cPos : cNeg, t); return out; };
  const tmpC = new T.Color();
  B.update = dt => {
    const V = n => B.V[n] || 0;
    wires.forEach(w => { const y = h(V(w.n)); w.m.position.y = y; colorFor(V(w.n), tmpC); w.mat.color.copy(tmpC); w.wmat.color.copy(tmpC); w.wall.scale.y = Math.max(0.001, Math.abs(y)); w.wall.position.y = y / 2; });
    for (const k in parts) {
      const P = parts[k], p = P.p; if (!P.grp.visible) continue;
      const ya = h(V(p.a)), yb = h(V(p.b)), st = B.S[k] || {};
      A.set(p.pa[0], ya, p.pa[1]); Bv.set(p.pb[0], yb, p.pb[1]);
      if (p.type === 'V') { const e = P.extra; e.position.set(p.pa[0], (ya + yb) / 2, p.pa[1]); e.scale.y = Math.max(0.02, Math.abs(yb - ya)); continue; }
      if (p.type === 'C') { d.subVectors(Bv, A); const mid = A.clone().add(Bv).multiplyScalar(0.5); const dir2 = new T.Vector3(d.x, 0, d.z).normalize(); P.extra[0].position.set(mid.x - dir2.x * 0.09, ya, mid.z - dir2.z * 0.09); P.extra[1].position.set(mid.x + dir2.x * 0.09, yb, mid.z + dir2.z * 0.09); const ang = Math.atan2(-dir2.z, dir2.x); P.extra.forEach(e => e.rotation.y = ang); continue; }
      if (p.type === 'X') { const e = P.extra; e.position.set((A.x + Bv.x) / 2, (ya + yb) / 2 + 0.05, (A.z + Bv.z) / 2); e.material.emissiveIntensity = 2.2 * (st.glow || 0); }
      if (p.type === 'S' && st.on === false) { d.set(Bv.x - A.x, 0, Bv.z - A.z); const L = d.length() * 0.85; d.normalize(); Bv.set(A.x + d.x * L * Math.cos(0.6), ya + L * Math.sin(0.6), A.z + d.z * L * Math.cos(0.6)); }
      d.subVectors(Bv, A); const L = d.length() || 0.001; d.divideScalar(L);
      P.grp.position.copy(A).add(Bv).multiplyScalar(0.5); P.grp.quaternion.setFromUnitVectors(X, d); P.grp.scale.set(L, 1, 1);
      if (P.extra && p.type === 'M') { P.extra.scale.set(1, 1 / L, 1); P.extra.rotation.x += dt * (st.w || 0); }
      const glow = st.glow != null ? st.glow : (st.on ? 0.6 : 0);
      if (st.heat != null && st.heat > 0.01) { P.mat.emissive.set(0xff3b1f); P.mat.emissiveIntensity = Math.min(1.6, st.heat); }
      else { P.mat.emissive.set(p.type === 'S' || p.type === 'T' || p.type === 'D' ? 0x2fd36b : 0xff8a00); P.mat.emissiveIntensity = p.type === 'X' ? 0 : glow; }
      if (p.gate) p.gate.visible = !!st.fire;
    }
    /* particles */
    let seg = 0;
    for (const k in flows) {
      const F = flows[k], amp = visible(k) ? (B.I[k] || 0) : 0, pts = F.pts;
      F.f.pts.forEach((q, i) => { pts[i][1] = h(V(q[2])) + 0.15; });
      const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
      const Lt = c[c.length - 1] || 1, s = Math.min(1, Math.abs(amp) * 1.5);
      const R = Math.abs(amp) < 0.02 ? 0 : bandR * Math.min(1.5, Math.abs(amp));
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i]; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length();
        if (L < 1e-4 || !R) sc.set(0, 0, 0); else { qb.setFromUnitVectors(Y, d.divideScalar(L)); sc.set(R, L + R * 0.5, R); }
        pos.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m4.compose(pos, qb, sc); bm.setMatrixAt(seg++, m4);
      }
      for (let j = 0; j < F.n; j++) {
        F.u[j] = ((F.u[j] + dt * (spec.speed || 1.6) * amp / Lt) % 1 + 1) % 1;
        const dd = F.u[j] * Lt; let lo = 0; while (lo < c.length - 2 && c[lo + 1] < dd) lo++;
        const a = pts[lo], b = pts[lo + 1], t = (dd - c[lo]) / ((c[lo + 1] - c[lo]) || 1);
        pos.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
        const z = Math.abs(amp) < 0.02 ? 0 : 0.5 + 0.5 * s; sc.set(z, z, z); m4.compose(pos, q0, sc); pm.setMatrixAt(F.off + j, m4);
      }
    }
    pm.instanceMatrix.needsUpdate = bm.instanceMatrix.needsUpdate = true;
    /* part labels follow heights */
    spec.parts.forEach(p => { const l = W.labels['p_' + p.id]; if (!l) return; l.on = visible(p.id); const ya = h(V(p.a)), yb = h(V(p.b)); l.pos.set((p.pa[0] + p.pb[0]) / 2 + (p.lo ? p.lo[0] : 0), Math.max(ya, yb) + 0.55, (p.pa[1] + p.pb[1]) / 2 + (p.lo ? p.lo[1] : 0)); });
    (spec.nodeLabels || []).forEach(nl => { const l = W.labels['n_' + nl.n]; if (!l) return; l.on = visible(nl.n); const v = V(nl.n); l.el.innerHTML = KIT.sub($t(W.mode === 'soft' ? (nl.s || nl.h) : nl.h)) + ' ' + (nl.fmt ? nl.fmt(v) : (Math.abs(v * hs) > hMax ? (v > 0 ? '> ' : '< ') + (Math.sign(v) * hMax / hs).toFixed(0) : U.f(v, 0)) + ' V'); l.pos.set(nl.at[0], h(v) + 0.45, nl.at[1]); });
  };
  B.labels = () => { spec.parts.forEach(p => { if (p.lbl) W.label('p_' + p.id, p.lbl, [0, 0, 0], 'dim'); }); (spec.nodeLabels || []).forEach(nl => W.label('n_' + nl.n, '', [0, 0, 0], 'volt')); };
  B.skin = m => { B.mode = m; pMat.color.set(m === 'soft' ? 0x2f8fe8 : 0xffd166); bMat.color.set(m === 'soft' ? 0x2f8fe8 : 0xffd166); pm.geometry = m === 'soft' ? pGeoS : pGeoH; plane.material.color.set(m === 'soft' ? 0x6aa8d8 : 0x8899aa); };
  W.fields.push(B);
  return B;
};
