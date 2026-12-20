/* 界面：分段导航、问题链卡片、小沙盒旋钮、工具栏、主循环 */
{
  const $ = id => document.getElementById(id);
  const store = { get(k, d) { try { const v = localStorage.getItem('coaster2.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('coaster2.' + k, JSON.stringify(v)); } catch (e) { } } };
  if (typeof THREE === 'undefined') document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;inset:auto 20px 20px 20px;background:#fff;padding:16px;border-radius:12px">Die 3D-Bibliothek konnte nicht geladen werden. Prüfe deine Internetverbindung und lade die Seite neu.</p>');
  const ctx = Engine.create($('stage'));
  ctx.setSkin(store.get('skin', 'toy')); document.body.dataset.skin = ctx.skin;
  /* 全部章节（第二项 = 已经做好）；新章节只要在这里打开、并在 CIRCS 里登记 */
  const CHAPTERS = [['PN-Übergang', 1], ['Bipolartransistor', 1], ['MOSFET', 1], ['Verstärkerschaltungen', 1], ['Stabilisierung des Arbeitspunkts', 1], ['Drei Transistor-Grundschaltungen', 1], ['Mehrstufige Verstärker und Differenzverstärker', 1], ['Integrierte Operationsverstärker', 1], ['Frequenzgang', 1], ['Gegenkopplung', 1], ['Rechenschaltungen mit OPV', 1], ['Aktive Filter', 1], ['Oszillatoren und Komparatoren', 1], ['Leistungsverstärker', 1], ['Gleichspannungsversorgung', 1], ['MOSFET-Verstärker in Sourceschaltung', 1], ['Operationsverstärker in der Praxis', 1], ['Fehlersuche und Messung', 1], ['Signalaufbereitungskette und ADC', 1]];
  const CH = Math.min(CHAPTERS.length, Math.max(1, parseInt((location.hash.match(/#ch(\d+)/) || [])[1] || (/^#lab/.test(location.hash) && sessionStorage.getItem('coaster2.ch')) || '1'))), CIRC = CH >= 4;
  window.__CH = CH; try { sessionStorage.setItem('coaster2.ch', CH); } catch (e) { }
  const CIRCS = { 4: ['ce', () => StoryCE], 5: ['dv', () => StoryDV], 6: ['cfg', () => StoryCFG], 7: ['diff', () => StoryDIFF], 8: ['opa', () => StoryOPA], 9: ['fr', () => StoryFR], 10: ['fb', () => StoryFB], 11: ['op', () => StoryOP], 12: ['flt', () => StoryFLT], 13: ['osc', () => StoryOSC], 14: ['pa', () => StoryPA], 15: ['ps', () => StoryPS], 16: ['mosamp', () => StoryMOSAMP], 17: ['opuse', () => StoryOPUSE], 18: ['meas', () => StoryMEAS], 19: ['sig', () => StorySIG] };
  Gloss.build(CH);
  const W = CIRC ? CircuitWorld(ctx, CIRCS[CH][0]) : CH === 3 ? WorldB(ctx, { kind: 'mos' }) : CH === 2 ? WorldB(ctx) : World(ctx), sim = W.sim;
  /* 难度：软核（弹珠乐园）/ 硬核。软核和硬核共用同一个仿真 */
  const M = CIRC ? { root: new THREE.Group(), draw() { }, applySkin() { }, posOf() { }, compare: 0, drawLink() { } } : CH === 1 ? MarbleWorld(ctx, W) : MarbleWorldB(ctx, W, { kind: CH === 3 ? 'mos' : 'bjt' });
  let level = M ? store.get('level', 'easy') : 'phys';
  const RW = { get root() { return level === 'easy' && !CIRC ? M.root : W.root; } };
  const OV = W.ov = Overview(ctx, RW, CH);
  const stepsP = CIRC ? CIRCS[CH][1]()(W, ctx) : CH === 3 ? StoryMOS(W, ctx) : CH === 2 ? StoryB(W, ctx) : Story(W, ctx);
  const stepsE = CIRC ? stepsP : CH === 1 ? StoryM1(W, M, ctx, stepsP) : CH === 2 ? StoryM2(W, M, ctx, stepsP) : StoryM3(W, M, ctx, stepsP);
  let steps = level === 'easy' ? stepsE : stepsP;
  $('brandSub').textContent = 'Kapitel ' + CH + ' · ' + CHAPTERS[CH - 1][0];
  { const sel = $('chSel'); sel.innerHTML = CHAPTERS.map((c, i) => `<option value="${i + 1}"${c[1] ? '' : ' disabled'}${i + 1 === CH ? ' selected' : ''}>Kapitel ${i + 1} · ${c[0]}${c[1] ? '' : ' (in Arbeit)'}</option>`).join(''); sel.addEventListener('change', () => { location.href = location.pathname + '#ch' + sel.value; }); }
  addEventListener('hashchange', () => { if (/^#lab/.test(location.hash)) { if (window.LabView) LabView.open(LabView.fromHash()); return; } location.href = location.pathname + location.hash; });
  let idx = 0, stepT = 0, hard = store.get('hard', false), fp = false;
  W.timeScale = 1;
  /* 全局动画速度（顶栏拖动条）：所有动画、讲解节奏都乘上它；记在浏览器里，换章节不变 */
  let GSPEED = 1;
  { const sl = document.getElementById('gSpeed'), out = document.getElementById('gSpeedV');
    const fmt = v => (v >= 1 ? +v.toFixed(2) : +v.toFixed(2)) + '×', set = lv => { GSPEED = Math.pow(10, lv); if (Math.abs(lv) < 0.02) GSPEED = 1; out.textContent = fmt(GSPEED); };
    try { const v = JSON.parse(localStorage.getItem('coaster2.gspeed')); if (typeof v === 'number') sl.value = v; } catch (e) { }
    set(+sl.value); sl.addEventListener('input', () => { set(+sl.value); try { localStorage.setItem('coaster2.gspeed', JSON.stringify(+sl.value)); } catch (e) { } }); }
  /* 舞台角的倍速 / 暂停（和顶栏拖动条同一个值，记在浏览器里；暂停不记，每次进来都是播放） */
  let PAUSED = false;
  { const box = document.getElementById('spdBox'), sl = document.getElementById('gSpeed'), pb = document.getElementById('spdPause');
    const sync = () => box.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(Math.abs(Math.log10(+b.dataset.v) - (+sl.value)) < 0.03)));
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b === pb) { PAUSED = !PAUSED; pb.classList.toggle('on', PAUSED); pb.textContent = PAUSED ? '▶ Weiter' : '⏸ Pause'; }
      else { sl.value = Math.log10(+b.dataset.v); sl.dispatchEvent(new Event('input')); } sync(); });
    sl.addEventListener('input', sync); sync(); }

  /* ---------- 分段导航 ---------- */
  function buildSecs() {
    const secs = []; steps.forEach((s, i) => { if (!secs.find(x => x.name === s.sec)) secs.push({ name: s.sec, first: i }); });
    $('secs').innerHTML = secs.map((s, i) => `<button type="button" data-i="${s.first}">${s.name}</button>`).join('');
  }
  buildSecs();
  if (window.Quiz) Quiz.mount(CH, CHAPTERS[CH - 1][0]);   // 顶栏：本章小测验、术语表
  if (CIRC && window.Listen) Listen.mount(W);   // 电路章节：示波器波形"听一听"
  /* 难度切换：跳到另一版里对应的那一步 */
  function setLevel(l) {
    if (!M || l === level) return;
    const cur = idx; let to = 0;
    if (CIRC) { level = l; store.set('level', l); W.setLevel(l); markLevel(); if (window.Guide) Guide.setLevel(l); go(cur); return; }
    if (l === 'phys') to = (stepsE[cur].phys || [0])[0];
    else {
      to = stepsE.findIndex(s => (s.phys || []).includes(cur));
      if (to < 0) { let bv = -1; stepsE.forEach((s, i) => { const v = Math.max(-1, ...(s.phys || []).filter(j => j <= cur)); if (v > bv) { bv = v; to = i; } }); }
      to = Math.max(0, to);
    }
    level = l; store.set('level', l); steps = l === 'easy' ? stepsE : stepsP; if (window.Guide) Guide.setLevel(l);
    M.root.visible = l === 'easy'; W.root.visible = l === 'phys'; M.compare = 0; M.drawLink();
    buildSecs(); markLevel(); go(to);
  }
  function markLevel() { document.querySelectorAll('#lvl button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.l === level ? 'true' : 'false'); b.disabled = !M && b.dataset.l === 'easy'; b.title = !M && b.dataset.l === 'easy' ? 'Soft-Core ist für dieses Kapitel noch in Arbeit' : ''; }); }
  $('lvl').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) setLevel(b.dataset.l); });
  markLevel();
  if (M && !CIRC) { M.root.visible = level === 'easy'; W.root.visible = level === 'phys'; }
  if (CIRC) W.setLevel(level);
  if (window.Schem) Schem.show(CIRC);
  document.body.classList.toggle('circ', CIRC);
  $('secs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });

  /* ---------- 卡片 ---------- */
  const guessed = {}, gKey = () => CH + level + idx;
  const guessOf = st => { const g = level === 'easy' && st.gS ? Object.assign({}, st.g, st.gS) : st.g; return g && g.o ? g : null; };
  const guessing = () => !!guessOf(steps[idx]) && guessed[gKey()] == null;
  $('cGuess').addEventListener('click', e => { const b = e.target.closest('button[data-g]'); if (!b) return; guessed[gKey()] = +b.dataset.g; if (W._gHide) { Object.assign(W.V, W._gHide); W._gHide = null; } ctx.showLabels(labelsFor(steps[idx])); render(); });
  const sup = s => (s || '').replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>');
  /* [6,7,13,14,15,16] → "7–8、14–17" */
  function rangeTxt(a) { a = [...a].sort((x, y) => x - y); const out = []; let s0 = a[0], p = a[0]; for (let i = 1; i <= a.length; i++) { if (a[i] === p + 1) { p = a[i]; continue; } out.push(s0 === p ? `${s0 + 1}` : `${s0 + 1}–${p + 1}`); s0 = p = a[i]; } return out.join(', '); }
  function render() {
    const trNote = $('trNote'); if (trNote) trNote.hidden = true;
    const st = steps[idx];
    $('cSec').textContent = st.sec + (st.fault ? '' : st.play ? ' · Zum Ausprobieren' : '') + (level === 'easy' && st.phys && !CIRC ? ` · Hard-Core: Schritt ${rangeTxt(st.phys)}` : '');
    /* 软核：有专门写的 noteS 才叫"比喻不准的地方"；电路章节没写 noteS 时显示的是硬核那段，标题也要说"简化了什么" */
    $('dNote').querySelector('summary').textContent = level === 'easy' && (!CIRC || st.noteS) ? 'Wo der Vergleich an seine Grenzen stößt' : 'Was vereinfacht dieser Schritt?';
    $('cStep').textContent = `Schritt ${idx + 1} / ${steps.length}`; $('cProg').style.width = ((idx + 1) / steps.length * 100).toFixed(1) + '%';
    $('cIntro').innerHTML = idx === 0 && window.Guide ? Guide.intro(CH) : '';
    $('cQ').textContent = st.q; $('cTitle').textContent = st.title;
    const S2 = k => level === 'easy' && st[k + 'S'] ? st[k + 'S'] : st[k];
    /* why / whyS = [为什么要引入, 有什么用, 工程里解决什么]：只写在新概念第一次出现的那一步 */
    { const w = S2('why'); $('cWhy').innerHTML = w ? ['Warum brauchen wir das?', 'Was bringt es?', level === 'easy' ? 'Wo kommt es zum Einsatz?' : 'In der technischen Praxis'].map((h, i) => w[i] ? `<dt>${h}</dt><dd>${i === 2 ? String(w[i]).split(/｜|\s+\|\s+/).map(p => p.trim()).map(p => '<span class="wl">' + p.replace(/^([^:：<]{1,20})([:：])/, '<b>$1$2</b>') + '</span>').join('') : w[i]}</dd>` : '').join('') : ''; }
    /* 先猜再看：g = { q, o: [选项…], a: 正确选项下标, why }（软核 gS 覆盖其中几项）。错误选项写成这一步"常见误解"里的说法。
       没猜之前：动画暂停、3D 读数隐藏、正文收起；猜完再放。 */
    { const g = guessOf(st); if (g && !guessing()) { const pk = guessed[gKey()]; $('cGuess').innerHTML = `<p class="gq"><b>Dein Tipp: </b>${g.o[pk]} ${pk === g.a ? '<span class="ok">✓ Richtig</span>' : '<span class="no">✗ Richtige Antwort: ' + g.o[g.a] + '</span>'}</p><p class="gw">${g.why}</p>`; }
      else if (g) { const ord = g.o.map((_, i) => i).sort((x, y) => ((x * 7 + idx) % 5) - ((y * 7 + idx) % 5)); $('cGuess').innerHTML = `<p class="gq"><b>Erst raten, dann sehen: </b>${g.q}</p><div class="go">${ord.map(j => `<button class="btn" type="button" data-g="${j}">${g.o[j]}</button>`).join('')}</div><p class="gs">Animation pausiert. Die Messwerte bleiben ausgeblendet. Beantworte die Frage, dann geht es weiter.</p>`; }
      else $('cGuess').innerHTML = '';
      $('card').classList.toggle('locked', guessing()); }
    $('cTxt').innerHTML = S2('body');
    $('cHard').innerHTML = hard && st.hard ? sup(st.hard) : ''; $('cHard').style.display = hard && st.hard ? '' : 'none';
    $('cOne').textContent = S2('one'); $('cNext').textContent = st.next;
    $('cMis').textContent = S2('mis') || ''; $('dMis').style.display = S2('mis') ? '' : 'none';
    $('cNote').textContent = S2('note') || ''; $('dNote').style.display = S2('note') ? '' : 'none'; $('dNote').open = hard;
    /* 卡片里的专业词都变成可点的链接（每张卡片里每个词只链第一次出现） */
    const used = new Set(); ['cQ', 'cIntro', 'cWhy', 'cTxt', 'cOne', 'cNext', 'cHard', 'cMis', 'cNote'].forEach(id => Gloss.linkify($(id), used)); Gloss.close();
    $('bPrev').disabled = idx === 0; $('bNext').textContent = idx === steps.length - 1 ? 'Von vorn ansehen' : 'Weiter';
    /* 最后一步：Kapitel-Quiz starten / 去下一章 */
    const last = idx === steps.length - 1, qb = document.querySelector('.qbtns [data-q]');
    $('cEnd').innerHTML = last ? (window.Summary && Summary.has(CH) ? '<button class="btn" type="button" data-e="s">Kapitelübersicht ansehen</button>' : '') + (qb ? '<button class="btn" type="button" data-e="q">Kapitel-Quiz starten</button>' : '') + (CH < CHAPTERS.length ? `<button class="btn pri" type="button" data-e="n">Nächstes Kapitel: ${CHAPTERS[CH][0]} →</button>` : '<span>Du hast alle Kapitel geschafft!</span><a class="btn pri" href="' + LANG_HOME + '">← Zurück zur Sprachauswahl</a>') : '';
    $('cEnd').hidden = !last;
    /* 实验室入口：每章第一步和最后一步 */
    { const lv = window.LabView && LabView.viewFor(CH), bx = $('cLab'); if (bx) { bx.hidden = !(lv && (idx === 0 || last)); bx.innerHTML = lv ? '<button class="btn" type="button" data-lab="' + lv + '">Probier die interaktiven Grafiken zum Kapitel aus →</button>' : ''; } }
    document.querySelectorAll('#secs button').forEach(b => b.setAttribute('aria-current', steps[+b.dataset.i].sec === st.sec ? 'true' : 'false'));
    renderKnobs(st);
  }
  function renderKnobs(st) {
    const box = $('cKnobs'); box.innerHTML = '';
    if (!st.knobs) return;
    st.knobs.forEach(kn => {
      if (kn.type === 'chips') {
        const row = document.createElement('div'); row.className = 'chipsrow';
        row.innerHTML = `<span>${kn.label}</span>` + kn.opts.map(([v, t]) => `<button class="btn" type="button" data-v="${v}" aria-pressed="${kn.cur ? kn.cur() === v : sim[kn.k] === v}">${t}</button>`).join('');
        row.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (kn.on) kn.on(b.dataset.v); else setDope(b.dataset.v); if (kn.rerender) { renderKnobs(st); return; } row.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
        box.appendChild(row); return;
      }
      const id = 'k-' + kn.k, cur = kn.get ? kn.get() : kn.k === 'speed' ? W.timeScale : sim[kn.k];
      const lab = document.createElement('label'); lab.className = 'ctl'; lab.htmlFor = id;
      lab.innerHTML = `<span>${kn.label}</span><input type="range" id="${id}" min="${kn.min}" max="${kn.max}" step="${kn.step}" value="${cur}"><output>${kn.fmt(cur)}</output>`;
      const inp = lab.querySelector('input'), out = lab.querySelector('output');
      inp.addEventListener('input', () => { const v = +inp.value; if (kn.set) kn.set(v); else if (kn.k === 'speed') W.timeScale = v; else sim[kn.k] = v; out.textContent = kn.fmt(v); });
      box.appendChild(lab);
    });
  }
  function setDope(d) {
    sim.dope = d; sim.reset();
    if (d !== 'i') W.assignDopants(); else W.dopants = [];
    for (let i = 0; i < 300; i++) sim.step(1 / 30); sim.events.length = 0; W.hero = null; W.heroHole = null;
  }
  function labelsFor(st) { return $('bLbl').getAttribute('aria-pressed') === 'true' && !fp && !guessing() ? st.labels : []; }
  /* i18n: language switch — keeps chapter & step via ?step=N#chN */
  const LANG = 'de';
  const LANG_HOME = '../../../';
  const LANG_URLS = { zh: '../../../网页源码/电子过山车/index.html', en: '../../../en/网页源码/电子过山车/index.html', de: '../../../de/网页源码/电子过山车/index.html' };
  function syncLangLinks() {
    var q = '?step=' + (idx + 1) + '#ch' + CH;
    var box = document.getElementById('langNav');
    if (box) { var as = box.querySelectorAll('a[data-lang]'); for (var i = 0; i < as.length; i++) { var k = as[i].getAttribute('data-lang'); if (LANG_URLS[k]) as[i].href = LANG_URLS[k] + q; as[i].setAttribute('aria-current', k === LANG ? 'page' : 'false'); } }
    try { history.replaceState(null, '', location.pathname + q); } catch (e) { }
  }
  function go(i) {
    idx = Math.max(0, Math.min(steps.length - 1, i)); stepT = 0; W.autoHero = false;
    const st = steps[idx]; OV.hide(); st.enter.call(st);
    /* 先猜再看：没猜之前把电流表、测压读数、计数器先藏起来（猜完恢复） */
    W._gHide = null; if (guessing() && W.V) { W._gHide = {}; ['ammeterOn', 'probes', 'counters'].forEach(k => { if (W.V[k]) { W._gHide[k] = W.V[k]; W.V[k] = false; } }); }
    ctx.showLabels(labelsFor(st));
    if (!fp) ctx.goCam(st.cam);
    render(); $('card').scrollTop = 0; store.set('pos' + CH + level, idx);
    $('cSpeed').textContent = W.timeScale > 1.01 && !st.play ? `Vorspulen ${W.timeScale}×` : '';
    syncLangLinks();
  }
  $('bPrev').onclick = () => go(idx - 1);
  $('bReplay').onclick = () => go(idx);
  $('bNext').onclick = () => go(idx === steps.length - 1 ? 0 : idx + 1);
  $('cLab').addEventListener('click', e => { const b = e.target.closest('button[data-lab]'); if (b && window.LabView) LabView.open(b.dataset.lab); });
  $('cEnd').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.e === 's') Summary.open(CH, level === 'easy'); else if (b.dataset.e === 'q') document.querySelector('.qbtns [data-q]').click(); else location.hash = '#ch' + (CH + 1); });
  /* 双击 3D 画面：回到这一步的视角 */
  $('stage').addEventListener('dblclick', () => { if (!fp) ctx.goCam(steps[idx].cam); });

  /* ---------- 工具栏 ---------- */
  const tog = (id, on) => $(id).setAttribute('aria-pressed', on ? 'true' : 'false');
  function setSkin(n) { ctx.setSkin(n); document.body.dataset.skin = n; W.applySkin(); if (M) M.applySkin(); tog('bSkin', n === 'doc'); store.set('skin', n); }
  $('bSkin').onclick = () => setSkin(ctx.skin === 'doc' ? 'toy' : 'doc');
  $('bHard').onclick = () => { hard = !hard; tog('bHard', hard); store.set('hard', hard); render(); };
  function setFp(on) {
    if (on && !W.hero) W.pickHero();
    if (on && !W.hero) return;
    fp = on; W.fp = on; ctx.cam.fp = on; tog('bFp', on); ctx.showLabels(labelsFor(steps[idx])); if (!on) ctx.goCam(steps[idx].cam);
  }
  $('bFp').onclick = () => setFp(!fp);
  $('bLbl').onclick = () => { tog('bLbl', $('bLbl').getAttribute('aria-pressed') !== 'true'); ctx.showLabels(labelsFor(steps[idx])); };
  $('bSnd').onclick = () => { Engine.audio.enable(!Engine.audio.on); tog('bSnd', Engine.audio.on); };
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'f' || e.key === 'F') setFp(!fp);
    else if (e.key === 'ArrowRight') $('bNext').click();
    else if (e.key === 'ArrowLeft') $('bPrev').click();
  });
  tog('bHard', hard); tog('bSkin', ctx.skin === 'doc');
  function shift() { const w = innerWidth, h = innerHeight; ctx.setShift(w > 1000 ? Math.min(130, w * 0.09) : 0, w > 1000 ? h * 0.05 : h * 0.18); }
  addEventListener('resize', shift); shift();

  /* ---------- 主循环 ---------- */
  let last = performance.now(), it = 0;
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (!document.hidden) {
      const sdt = (guessing() || PAUSED) ? 0 : dt * W.timeScale * GSPEED; stepT += sdt;   // 先猜再看：没猜之前动画停住
      const st = steps[idx];
      if (st.tick) st.tick.call(st, stepT, sdt);
      OV.update(sdt);
      sim.step(sdt); W.handleEvents();
      if (W.autoHero && (!W.hero || !sim.e.includes(W.hero) || W.hero.dying)) W.pickHero(W.heroPred || (c => sim.mode !== 'joined' || c.x > 1));
      W.draw(sdt);
      if (M && level === 'easy' && !CIRC) { M.draw(sdt); if (!OV.state) { M.root.visible = true; W.root.visible = M.compare > 0.01; } else W.root.visible = false; }
      if (fp && W.hero && sim.e.includes(W.hero)) {
        const p = new THREE.Vector3(); if (M && level === 'easy') M.posOf(W.hero, p); else W.freePos(W.hero, p); const d = Math.sign(W.hero.vx || 1);
        W.fpDir = W.fpDir == null ? d : W.fpDir + (d - W.fpDir) * Math.min(1, dt * 1.2);
        ctx.camera.position.set(p.x - W.fpDir * 1.8, p.y + 0.8, p.z + 0.4); ctx.camera.lookAt(p.x + W.fpDir * 4, 0.1, p.z);
      } else { if (fp) setFp(false); ctx.stepCam(dt); ctx.applyCam(); }
      if ((it++ & 7) === 0) $('cInfo').innerHTML = guessing() ? '' : W.info || '';
    }
    ctx.render();
    requestAnimationFrame(loop);
  }
  const lastPos = store.get('pos' + CH + level, 0);
  let startStep = null; try { const sp = new URLSearchParams(location.search).get('step'); if (sp) { const v = parseInt(sp, 10); if (v >= 1 && v <= steps.length) startStep = v - 1; } } catch (e) { }
  go(startStep == null ? 0 : startStep);
  if (window.Guide) Guide.mount(CH, CIRC, level);
  /* 接着上次看：这一章上次看到第几步 */
  if (startStep == null) { const k = 'pos' + CH + level, last = lastPos;
    if (last > 0 && last < steps.length) {
      const t = document.createElement('div'); t.id = 'resume'; t.innerHTML = `Zuletzt bei Schritt ${last + 1}: „${steps[last].title}“<button class="btn pri" type="button" data-r="go">Weiter ansehen</button><button class="btn" type="button" data-r="x">Von vorn beginnen</button>`;
      document.body.appendChild(t); store.set(k, last);
      const close = () => t.remove(); setTimeout(close, 15000);
      t.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.r === 'go') go(last); close(); });
    } }
  requestAnimationFrame(loop);
  window.__go = go; window.__W = W; window.__steps = () => steps; W.showStepLabels = ids => ctx.showLabels($('bLbl').getAttribute('aria-pressed') === 'true' && !fp && !guessing() ? ids : []);
}
