/* M3D: step-by-step 3D explainers with animated field lines. One shared WebGL renderer, moved between chapter panels. */
var M3D = (function () {
  const CDN = '../../../assets/vendor/three.min.js';   /* 本地托管的 three.js 0.160.0，路径相对页面文档 */
  const stories = {}, panels = [];
  let T = null, R = null, loading = false, active = null, last = 0, waiting = [];
  const mode = () => document.documentElement.dataset.mode === 'soft' ? 'soft' : 'hard';

  function loadThree(cb) {
    if (window.THREE) { T = THREE; return cb(); }
    waiting.push(cb); if (loading) return; loading = true;
    const s = document.createElement('script'); s.src = CDN;
    s.onload = () => { T = window.THREE; waiting.forEach(f => f()); waiting = []; };
    s.onerror = () => panels.forEach(p => p.ui.load.textContent = 'Die 3D-Bibliothek konnte nicht geladen werden (assets/vendor/three.min.js nicht gefunden). Die 2D-Interaktionsgrafiken unten sind davon nicht betroffen.');
    document.head.appendChild(s);
  }

  function story(id, def) { stories[id] = def; }
  function extra(id, arr) { const d = stories[id]; if (d) arr.forEach((x, i) => d.steps[i] && Object.assign(d.steps[i], x)); }
  /* soft-mode HUD wording per story: [[electrical label, analogy label], ...]; applied in one pass, longest key first */
  function soft(id, pairs) { const d = stories[id]; if (d) { d.softMap = (d.softMap || []).concat(pairs); d._sre = undefined; } }
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function softRe(def) {
    if (def._sre !== undefined) return def._sre;
    const m = {}; (def.softHud ? SOFTHUD : []).forEach(r => m[r[0]] = r[1]); (def.softMap || []).forEach(r => m[r[0]] = r[1]);
    const ks = Object.keys(m).sort((a, b) => b.length - a.length);
    return def._sre = ks.length ? { re: new RegExp(ks.map(esc).join('|'), 'g'), m } : null;
  }
  const sub = t => t ? t.replace(/([A-Za-zα-ωΦΨ])_([A-Za-z0-9α]+)/g, '$1<sub>$2</sub>') : t;
  const SOFTHUD = [['Freilaufdiode', 'Bypass-Rückschlagventil'], ['Spannung am Schalter', 'Druckdifferenz am Ventil'], ['Schalter', 'Ventil'], ['Diode', 'Rückschlagventil'], ['Induktivitätsstrom', 'Wasserstrom im langen Rohr'], ['Strom', 'Durchfluss'], ['oberer Zwischenkreis', 'obere Sammelleitung'], ['unterer Zwischenkreis', 'untere Sammelleitung'], ['Zwischenkreis', 'Sammelleitung'], ['Spannung', 'Druck'], ['Ausgang', 'Abfluss']];

  /* ---------- panel DOM ---------- */
  function mount(el, id) {
    const def = stories[id]; if (!def) return;
    el.classList.add('m3d');
    el.innerHTML = `<div class="m3d-stage"><div class="m3d-lbls"></div><div class="m3d-hud"></div>
      <div class="m3d-tools"><button type="button" data-a="play" title="Pause / Weiter">❚❚</button><button type="button" data-a="cam" title="Ansicht zurücksetzen">⟲</button>${App.speedHTML()}</div>
      <div class="m3d-hint">Ziehen zum Drehen · Strg gedrückt halten und scrollen zum Zoomen</div><div class="m3d-load">3D wird geladen …</div></div>
      <div class="m3d-card"><div class="m3d-kick">3D-Erklärung · ${def.title}</div>
      <div class="m3d-nav"><button type="button" data-a="prev" aria-label="Schritt zurück">◀</button><div class="m3d-dots"></div><button type="button" data-a="next" aria-label="Nächster Schritt">▶</button></div>
      <div class="m3d-why"></div><p class="m3d-q"></p><h3 class="m3d-t"></h3><div class="m3d-guess"></div><div class="m3d-body"></div><div class="m3d-ctl ctls"></div><p class="m3d-k"></p><p class="m3d-note"></p><div class="m3d-mis"></div><div class="m3d-recap"></div><button type="button" class="m3d-go" hidden>Ziehe nun an der Interaktionsgrafik unten und prüfe es nach ↓</button></div>`;
    const ui = { stage: el.querySelector('.m3d-stage'), lbls: el.querySelector('.m3d-lbls'), hud: el.querySelector('.m3d-hud'), load: el.querySelector('.m3d-load'), t: el.querySelector('.m3d-t'), body: el.querySelector('.m3d-body'), ctl: el.querySelector('.m3d-ctl'), mis: el.querySelector('.m3d-mis'), q: el.querySelector('.m3d-q'), why: el.querySelector('.m3d-why'), k: el.querySelector('.m3d-k'), note: el.querySelector('.m3d-note'), go: el.querySelector('.m3d-go'), guess: el.querySelector('.m3d-guess'), recap: el.querySelector('.m3d-recap'), card: el.querySelector('.m3d-card'), dots: el.querySelector('.m3d-dots'), play: el.querySelector('[data-a=play]') };
    const p = { el, id, def, ui, step: 0, playing: !App.reduced, W: null, S: null, params: {}, guessed: {} };
    ui.dots.innerHTML = def.steps.map((s, i) => `<button type="button" data-i="${i}" title="${i + 1}. ${s.t.replace(/<[^>]+>/g, '')}">${i + 1}</button>`).join('');
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.g != null) { answer(p, +b.dataset.g); return; }
      if (b.dataset.i != null) go(p, +b.dataset.i);
      else if (b.dataset.a === 'prev') go(p, p.step - 1);
      else if (b.dataset.a === 'next') go(p, p.step + 1);
      else if (b.dataset.a === 'play') { p.playing = !p.playing; b.textContent = p.playing ? '❚❚' : '▶'; }
      else if (b.dataset.a === 'cam' && p.W) p.W.camTo(def.steps[p.step].cam || def.cam, true);
      else if (b.classList.contains('m3d-go')) { const sec = el.closest('section'), w = sec && sec.querySelector('.w'); if (w) w.scrollIntoView({ behavior: App.reduced ? 'auto' : 'smooth', block: 'start' }); }
    });
    ui.play.textContent = p.playing ? '❚❚' : '▶';
    let seen = false; try { seen = localStorage.getItem('leea.hint3d') === '1'; } catch (e) { }
    const nx = el.querySelector('[data-a=next]');
    if (!seen) { nx.classList.add('hint'); nx.title = 'Hier klicken für den nächsten Schritt'; }
    el.querySelector('.m3d-nav').addEventListener('click', () => { try { localStorage.setItem('leea.hint3d', '1'); } catch (e) { } document.querySelectorAll('.m3d-nav .hint').forEach(b => b.classList.remove('hint')); });
    panels.push(p);
    card(p);
    const io = new IntersectionObserver(es => { p.inView = es[0].isIntersecting; if (p.inView) activate(p); }, { threshold: 0.05 });
    io.observe(ui.stage);
    return p;
  }

  function card(p, fresh) {
    const s = p.def.steps[p.step], m = mode();
    p.ui.t.innerHTML = (p.step + 1) + ' / ' + p.def.steps.length + ' · ' + s.t;
    /* 文中"放慢了 N 倍"随倍速换算；不是 1× 时再加一句说明 */
    const sp = App.speed, slow = h => sp === 1 || !h ? h : h.replace(/\u653e\u6162(\u4e86?)(\u7ea6 ?)?(\d+) \u500d/g, (x, a, b, n) => '\u653e\u6162' + a + (b || '') + Math.round(n / sp) + ' \u500d');
    p.ui.body.innerHTML = slow((m === 'soft' ? s.soft : s.hard) || s.hard) + (sp === 1 ? '' : `<p class="m3d-spd">⏱ Jetzt ${sp}× Tempo: Die Animation läuft ${sp < 1 ? Math.round(1 / sp) + '-mal langsamer als oben beschrieben' : sp + '-mal schneller als oben beschrieben'}.</p>`);
    const mi = m === 'soft' ? (s.misS || s.mis) : s.mis; p.ui.mis.innerHTML = mi ? '<b>Häufige Missverständnisse:</b>' + mi : '';
    const q = m === 'soft' ? (s.qs || s.q) : s.q, k = m === 'soft' ? (s.ks || s.k) : s.k, nt = m === 'soft' ? s.noteS : s.note, y = m === 'soft' ? (s.ys || s.y) : s.y;
    /* y: a string (one line) or {w: why we need it, d: what it does, u: where it is used} */
    const why = !y ? '' : typeof y === 'string' ? '<span class="why"><span>Wozu brauchst du es:</span>' + sub(y) + '</span>'
      : [['w', 'Wozu brauchst du es'], ['d', 'Was es kann'], ['u', 'Wo es vorkommt']].map(([f, l]) => y[f] ? `<span class="why"><span>${l}:</span>${sub(y[f])}</span>` : '').join('');
    p.ui.why.innerHTML = why;
    p.ui.q.innerHTML = q ? '<span>Diese Frage klärt der Schritt:</span>' + sub(q) : '';
    p.ui.k.innerHTML = k ? '<b>In einem Satz merken:</b>' + sub(k) : '';
    p.ui.note.innerHTML = nt ? '<b>' + (m === 'soft' ? 'Wo das Bild hinkt:' : 'Was dieser Schritt vereinfacht:') + '</b>' + sub(nt) : '';
    p.ui.go.hidden = p.step !== p.def.steps.length - 1;
    const last = p.step === p.def.steps.length - 1;
    p.ui.recap.innerHTML = last ? '<b>Rückblick auf diese ' + p.def.steps.length + ' Schritte (Titel anklicken, um dorthin zu springen):</b><ol>' + p.def.steps.map((x, j) => `<li><button type="button" class="rc" data-i="${j}">${x.t}</button></li>`).join('') + '</ol>' : '';
    const g = m === 'soft' && s.gs ? Object.assign({}, s.g, s.gs) : s.g;
    if (g && !p.guessed[p.step]) {
      const order = g.o.map((_, j) => j); let r = 0; for (const c of g.q) r = (r * 31 + c.charCodeAt(0)) >>> 0;
      for (let j = order.length - 1; j > 0; j--) { r = (r * 1103515245 + 12345) >>> 0; const k = r % (j + 1); [order[j], order[k]] = [order[k], order[j]]; }
      p.ui.guess.innerHTML = `<p class="gq"><b>Erst raten:</b>${sub(g.q)}</p><div class="go">${order.map(j => `<button type="button" data-g="${j}">${sub(g.o[j])}</button>`).join('')}</div><p class="gs">Schau dir danach Animation und Erklärung an.</p>`;
      p.ui.card.classList.add('locked'); p.el.classList.add('guessing'); p.wasPlaying = p.wasPlaying != null ? p.wasPlaying : p.playing; p.playing = false; p.ui.play.textContent = '▶';
    } else if (g) {
      p.ui.guess.innerHTML = `<p class="gq"><b>Deine Vermutung:</b>${sub(g.o[p.guessed[p.step].pick])} ${p.guessed[p.step].pick === g.a ? '<span class="ok">✓ Richtig</span>' : '<span class="no">✗ Richtige Antwort: ' + sub(g.o[g.a]) + '</span>'}</p><p class="gw">${sub(g.why)}</p>`;
      p.ui.card.classList.remove('locked'); p.el.classList.remove('guessing');
    } else { p.ui.guess.innerHTML = ''; p.ui.card.classList.remove('locked'); p.el.classList.remove('guessing'); }
    if (!(g && !p.guessed[p.step]) && p.wasPlaying != null) { p.playing = p.wasPlaying; p.wasPlaying = null; p.ui.play.textContent = p.playing ? '❚❚' : '▶'; }
    [p.ui.body, p.ui.why, p.ui.q, p.ui.k, p.ui.note, p.ui.mis, p.ui.guess, p.ui.recap].forEach(e => e.dataset.gl = '');
    if (window.Gloss) Gloss.link(p.ui.card);
    p.ui.dots.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', i === p.step));
    p.el.querySelector('[data-a=prev]').disabled = p.step === 0;
    p.el.querySelector('[data-a=next]').disabled = p.step === p.def.steps.length - 1;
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
    i = Math.max(0, Math.min(p.def.steps.length - 1, i)); if (i === p.step && p.S) return;
    p.step = i; card(p, true);
    if (p.S) {
      p.W.clearLabels();
      p.S.step(i, p.def.steps[i], p.params);
      /* 光圈：步骤里写了 hl（标签文字里的一段），就在那个标签外面套一圈金色脉冲圈，提示"看这里" */
      const hl = p.def.steps[i].hl;
      if (hl) for (const k in p.W.labels) { const l = p.W.labels[k], r = l.raw; let t = r && typeof r === 'object' ? (r.h || '') + (r.s || '') : String(r || ''); t = t.replace(/<[^>]+>/g, '') + l.el.textContent; if (hl.split('|').some(x => x && t.includes(x))) { l.isNew = true; l.el.classList.add('m3d-new'); } }
      p.W.camTo(p.def.steps[i].cam || p.def.cam);
    }
  }

  /* ---------- activation: move the single renderer into the visible panel ---------- */
  function activate(p) {
    if (active === p && p.S) return;
    loadThree(() => {
      if (!R) { R = new T.WebGLRenderer({ antialias: true }); R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); requestAnimationFrame(loop); }
      if (active && active !== p && active.W) { active.W.dispose(); active.W = null; active.S = null; }
      active = p;
      p.ui.stage.prepend(R.domElement); p.ui.load.style.display = 'none';
      p.W = world(p); p.S = p.def.build(p.W, p.params);
      p.S.step(p.step, p.def.steps[p.step], p.params); p.W.camTo(p.def.steps[p.step].cam || p.def.cam, true);
      p.W.skin(mode()); p.S.skin && p.S.skin(mode());
    });
  }
  addEventListener('hashchange', () => setTimeout(() => { const v = panels.find(q => q.el.offsetParent !== null && q.inView); if (v) activate(v); }, 50));
  document.addEventListener('leea-speed', () => panels.forEach(p => card(p)));
  new MutationObserver(() => panels.forEach(p => { card(p); if (p.W) { p.W.skin(mode()); p.S.skin && p.S.skin(mode()); } })).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    const p = active;
    if (p && p.W && p.inView && !document.hidden && p.el.offsetParent !== null) {
      const W = p.W;
      W.resize(); W.stepCam(dt);
      const d = p.playing ? dt * App.speed : 0;   /* 倍速只乘在时间推进上：暂停（含"先猜再看"锁定）时仍是 0 */
      W.time += d;
      p.S.update(d, p.params);
      W.fields.forEach(f => f.update(d));
      R.render(W.scene, W.camera); W.placeLabels();
    }
    requestAnimationFrame(loop);
  }

  /* ---------- world: scene, camera, labels, helpers ---------- */
  function world(p) {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, 0.05, 200);
    const hemi = new T.HemisphereLight(0xffffff, 0x777777, 1.0); scene.add(hemi);
    const dir = new T.DirectionalLight(0xffffff, 1.5); dir.position.set(5, 9, 12); scene.add(dir);
    const W = { T, scene, camera, time: 0, fields: [], labels: {}, mode: mode() };
    const cam = { target: new T.Vector3(), r: 14, th: 0.35, ph: 0.3, goal: null };
    const apply = () => { const r = cam.r * Math.max(1, (p.def.wide || 1.0) / (camera.aspect || 1)); camera.position.set(cam.target.x + r * Math.sin(cam.th) * Math.cos(cam.ph), cam.target.y + r * Math.sin(cam.ph), cam.target.z + r * Math.cos(cam.th) * Math.cos(cam.ph)); camera.lookAt(cam.target); };
    W.camTo = (g, now) => { g = g || {}; const G = { target: new T.Vector3().fromArray(g.target || [0, 0, 0]), r: g.r || 14, th: g.th != null ? g.th : 0.35, ph: g.ph != null ? g.ph : 0.3 }; if (now) { cam.target.copy(G.target); cam.r = G.r; cam.th = G.th; cam.ph = G.ph; cam.goal = null; apply(); } else cam.goal = G; };
    W.stepCam = dt => { const g = cam.goal; if (g) { const a = 1 - Math.exp(-dt * 2.5); cam.target.lerp(g.target, a); cam.r += (g.r - cam.r) * a; cam.th += (g.th - cam.th) * a; cam.ph += (g.ph - cam.ph) * a; if (Math.abs(g.r - cam.r) < 0.01) cam.goal = null; } apply(); };
    const el = R.domElement; let drag = null;
    const pd = e => { drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); cam.goal = null; };
    const pm = e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; cam.th -= dx * 0.006; cam.ph = Math.max(-1.2, Math.min(1.35, cam.ph + dy * 0.006)); };
    const pu = () => drag = null;
    const wh = e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); cam.goal = null; cam.r = Math.max(4, Math.min(40, cam.r * Math.exp(e.deltaY * 0.002))); };
    el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm); el.addEventListener('pointerup', pu); el.addEventListener('wheel', wh, { passive: false });
    el.style.touchAction = 'pan-y'; el.style.cursor = 'grab';
    let lw = 0, lh = 0;
    W.resize = () => { const w = p.ui.stage.clientWidth, h = p.ui.stage.clientHeight; if (w !== lw || h !== lh) { lw = w; lh = h; R.setSize(w, h, false); el.style.width = w + 'px'; el.style.height = h + 'px'; camera.aspect = w / h; camera.updateProjectionMatrix(); } };
    /* labels */
    const v = new T.Vector3();
    W.label = (id, text, pos, cls) => { let l = W.labels[id]; if (!l) { l = W.labels[id] = { el: document.createElement('div'), pos: new T.Vector3(), on: true }; p.ui.lbls.appendChild(l.el); } l.el.className = 'm3d-l ' + (cls || '') + (l.isNew ? ' m3d-new' : ''); if (text != null) l.el.innerHTML = typeof text === 'object' ? text[W.mode === 'soft' ? 's' : 'h'] : text; l.raw = text; if (pos) l.pos.fromArray(pos); l.on = true; return l; };
    W.clearLabels = () => { for (const k in W.labels) { W.labels[k].el.remove(); } W.labels = {}; };
    W.placeLabels = () => {
      const w = p.ui.stage.clientWidth, h = p.ui.stage.clientHeight;
      for (const k in W.labels) { const l = W.labels[k]; if (!l.on) { l.el.style.display = 'none'; continue; } v.copy(l.pos); if (l.obj) l.obj.localToWorld(v); v.project(camera); if (v.z > 1) { l.el.style.display = 'none'; continue; } l.el.style.display = 'block'; l.el.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px) translate(-50%,-50%)`; }
    };
    W.hud = html => { const s = W.mode === 'soft' && softRe(p.def); if (s) html = html.replace(s.re, k => s.m[k]); p.ui.hud.innerHTML = html; };
    W.skin = m => {
      W.mode = m;
      scene.background = new T.Color(m === 'soft' ? 0xf4ede2 : 0x0d1320);
      hemi.intensity = m === 'soft' ? 1.15 : 0.75; dir.intensity = m === 'soft' ? 1.4 : 1.6;
      for (const k in W.labels) { const l = W.labels[k]; if (l.raw && typeof l.raw === 'object') l.el.innerHTML = l.raw[m === 'soft' ? 's' : 'h']; }
      p.ui.stage.dataset.skin = m;
      W.fields.forEach(f => f.skin(m));
    };
    W.dispose = () => {
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(mm => mm.dispose()); });
      W.clearLabels(); p.ui.hud.innerHTML = '';
      el.removeEventListener('pointerdown', pd); el.removeEventListener('pointermove', pm); el.removeEventListener('pointerup', pu); el.removeEventListener('wheel', wh);
    };
    /* material helpers */
    W.mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.1 }, o || {}));
    W.add = (o, parent) => { (parent || scene).add(o); return o; };
    W.arrow = (col, parent) => { const a = new T.ArrowHelper(new T.Vector3(1, 0, 0), new T.Vector3(), 1, col, 0.35, 0.22); a.line.material.linewidth = 2; (parent || scene).add(a); return a; };
    W.setArrow = (a, from, vec, minLen) => { const L = Math.hypot(vec[0], vec[1], vec[2] || 0); a.visible = L > (minLen || 0.02); if (!a.visible) return; a.position.fromArray(from); a.setDirection(new T.Vector3(vec[0] / L, vec[1] / L, (vec[2] || 0) / L)); a.setLength(L, Math.min(0.4, L * 0.35), Math.min(0.26, L * 0.22)); };
    W.field = opts => { const f = fieldLines(W, opts); W.fields.push(f); return f; };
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

  return { story, extra, soft, mount, trace, mode };
})();
