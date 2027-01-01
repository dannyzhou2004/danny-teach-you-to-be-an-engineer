/* 界面：分段导航、问题链卡片、小沙盒旋钮、工具栏、主循环 */
{
  const $ = id => document.getElementById(id);
  const store = { get(k, d) { try { const v = localStorage.getItem('coaster2.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('coaster2.' + k, JSON.stringify(v)); } catch (e) { } } };
  if (typeof THREE === 'undefined') document.body.insertAdjacentHTML('beforeend', $t('<p style="position:fixed;inset:auto 20px 20px 20px;background:#fff;padding:16px;border-radius:12px">3D 库没有加载成功，请检查网络后刷新。</p>'));
  const ctx = Engine.create($('stage'));
  ctx.setSkin(store.get('skin', 'toy')); document.body.dataset.skin = ctx.skin;
  /* 全部章节（第二项 = 已经做好）；新章节只要在这里打开、并在 CIRCS 里登记 */
  const CHAPTERS = I18N.deep([[$t('PN 结', 'main'), 1], [$t('三极管', 'main'), 1], ['MOS 管', 1], ['放大电路', 1], ['Q 点稳定', 1], ['三种组态', 1], ['多级与差分', 1], ['集成运放', 1], [$t('频率响应', 'main'), 1], [$t('负反馈', 'main'), 1], [$t('运算电路', 'main'), 1], [$t('有源滤波', 'main'), 1], ['振荡与比较器', 1], [$t('功率放大', 'main'), 1], ['直流电源', 1], ['MOS 共源放大', 1], [$t('运放的实际使用', 'main'), 1], [$t('调试与测量', 'main'), 1], ['信号调理链与 ADC', 1]]);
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
  const stepsP = I18N.deep(CIRC ? CIRCS[CH][1]()(W, ctx) : CH === 3 ? StoryMOS(W, ctx) : CH === 2 ? StoryB(W, ctx) : Story(W, ctx));
  const stepsE = I18N.deep(CIRC ? stepsP : CH === 1 ? StoryM1(W, M, ctx, stepsP) : CH === 2 ? StoryM2(W, M, ctx, stepsP) : StoryM3(W, M, ctx, stepsP));
  let steps = level === 'easy' ? stepsE : stepsP;
  $('brandSub').textContent = $t`第 ${CH} 章 · ${CHAPTERS[CH - 1][0]}`;
  { const sel = $('chSel'); sel.innerHTML = CHAPTERS.map((c, i) => $t`<option value="${i + 1}"${c[1] ? '' : ' disabled'}${i + 1 === CH ? ' selected' : ''}>第 ${i + 1} 章 · ${c[0]}${c[1] ? '' : $t('（制作中）')}</option>`).join(''); sel.addEventListener('change', () => { location.href = I18N.link(location.pathname + '#ch' + sel.value); }); }
  addEventListener('hashchange', () => { if (/^#lab/.test(location.hash)) { if (window.LabView) LabView.open(LabView.fromHash()); return; } location.href = I18N.link(location.pathname + location.hash); });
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
      if (b === pb) { PAUSED = !PAUSED; pb.classList.toggle('on', PAUSED); pb.textContent = PAUSED ? $t('▶ 继续') : $t('⏸ 暂停'); }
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
  function markLevel() { document.querySelectorAll('#lvl button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.l === level ? 'true' : 'false'); b.disabled = !M && b.dataset.l === 'easy'; b.title = !M && b.dataset.l === 'easy' ? $t('这一章的软核还在制作中') : ''; }); }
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
  function rangeTxt(a) { a = [...a].sort((x, y) => x - y); const out = []; let s0 = a[0], p = a[0]; for (let i = 1; i <= a.length; i++) { if (a[i] === p + 1) { p = a[i]; continue; } out.push(s0 === p ? `${s0 + 1}` : `${s0 + 1}–${p + 1}`); s0 = p = a[i]; } return out.join($t('、')); }
  function render() {
    const st = steps[idx];
    $('cSec').textContent = st.sec + (st.fault ? '' : st.play ? $t(' · 小沙盒') : '') + (level === 'easy' && st.phys && !CIRC ? $t` · 对应硬核第 ${rangeTxt(st.phys)} 步` : '');
    /* 软核：有专门写的 noteS 才叫"比喻不准的地方"；电路章节没写 noteS 时显示的是硬核那段，标题也要说"简化了什么" */
    $('dNote').querySelector('summary').textContent = level === 'easy' && (!CIRC || st.noteS) ? $t('比喻在这里不准的地方') : $t('这一步简化了什么');
    $('cStep').textContent = $t`第 ${idx + 1} / ${steps.length} 步`; $('cProg').style.width = ((idx + 1) / steps.length * 100).toFixed(1) + '%';
    $('cIntro').innerHTML = idx === 0 && window.Guide ? Guide.intro(CH) : '';
    $('cQ').textContent = st.q; $('cTitle').textContent = st.title;
    const S2 = k => level === 'easy' && st[k + 'S'] ? st[k + 'S'] : st[k];
    /* why / whyS = [为什么要引入, 有什么用, 工程里解决什么]：只写在新概念第一次出现的那一步 */
    { const w = S2('why'); $('cWhy').innerHTML = w ? $t`<dt class="wh">学它有什么用 · ${S2('title')}</dt>${[$t('为什么要它'), $t('有什么用'), level === 'easy' ? $t('实际用在哪') : $t('工程里')].map((h, i) => w[i] ? `<dt>${h}</dt><dd>${i === 2 ? String(w[i]).split(/｜|\s+\|\s+/).map(p => '<span class="wl">' + p.trim().replace(/^([\u4e00-\u9fff／、]{1,6}|[^:：<\u4e00-\u9fff]{1,20})([:：])/, '<b>$1$2</b>') + '</span>').join('') : w[i]}</dd>` : '').join('')}` : ''; }
    /* 先猜再看：g = { q, o: [选项…], a: 正确选项下标, why }（软核 gS 覆盖其中几项）。错误选项写成这一步"常见误解"里的说法。
       没猜之前：动画暂停、3D 读数隐藏、正文收起；猜完再放。 */
    { const g = guessOf(st); if (g && !guessing()) { const pk = guessed[gKey()]; $('cGuess').innerHTML = $t`<p class="gq"><b>你猜的：</b>${g.o[pk]} ${pk === g.a ? $t('<span class="ok">✓ 对了</span>') : $t`<span class="no">✗ 正确答案：${g.o[g.a]}</span>`}</p><p class="gw">${g.why}</p>`; }
      else if (g) { const ord = g.o.map((_, i) => i).sort((x, y) => ((x * 7 + idx) % 5) - ((y * 7 + idx) % 5)); $('cGuess').innerHTML = $t`<p class="gq"><b>先猜一猜：</b>${g.q}</p><div class="go">${ord.map(j => `<button class="btn" type="button" data-g="${j}">${g.o[j]}</button>`).join('')}</div><p class="gs">动画已暂停，读数先藏起来。猜完再看。</p>`; }
      else $('cGuess').innerHTML = '';
      $('card').classList.toggle('locked', guessing()); }
    $('cTxt').innerHTML = S2('body');
    $('cHard').innerHTML = hard && st.hard ? sup(st.hard) : ''; $('cHard').style.display = hard && st.hard ? '' : 'none';
    $('cOne').textContent = S2('one'); $('cNext').textContent = st.next;
    $('cMis').textContent = S2('mis') || ''; $('dMis').style.display = S2('mis') ? '' : 'none';
    $('cNote').textContent = S2('note') || ''; $('dNote').style.display = S2('note') ? '' : 'none'; $('dNote').open = hard;
    /* 卡片里的专业词都变成可点的链接（每张卡片里每个词只链第一次出现） */
    const used = new Set(); ['cQ', 'cIntro', 'cTxt', 'cOne', 'cNext', 'cHard', 'cMis', 'cNote', 'cWhy'].forEach(id => Gloss.linkify($(id), used)); Gloss.close();
    $('bPrev').disabled = idx === 0; $('bNext').textContent = idx === steps.length - 1 ? $t('从头再看') : $t('下一步');
    /* 最后一步：做本章小测验 / 去下一章 */
    const last = idx === steps.length - 1, qb = document.querySelector('.qbtns [data-q]');
    $('cEnd').innerHTML = last ? (window.Summary && Summary.has(CH) ? $t('<button class="btn" type="button" data-e="s">看本章总结图</button>') : '') + (qb ? $t('<button class="btn" type="button" data-e="q">做本章小测验</button>') : '') + (CH < CHAPTERS.length ? $t`<button class="btn pri" type="button" data-e="n">下一章：${CHAPTERS[CH][0]} →</button>` : $t`<span>全书完，辛苦了！</span><a class="btn pri" href="../../${I18N.lang}/">← 全部课程</a>`) : '';
    $('cEnd').hidden = !last;
    /* 实验室入口：每章第一步和最后一步 */
    { const lv = window.LabView && LabView.viewFor(CH), bx = $('cLab'); if (bx) { bx.hidden = !(lv && (idx === 0 || last)); bx.innerHTML = lv ? $t`<button class="btn" type="button" data-lab="${lv}">拖一拖这一章的交互图 →</button>` : ''; } }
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
  /* 网址里记着章、步和语言：?step=N&lang=en#chN。刷新、分享、换语言都回到同一步 */
  const syncUrl = () => { try { history.replaceState(null, '', I18N.link(location.pathname + '?step=' + (idx + 1) + '#ch' + CH)); } catch (e) { } };
  function go(i) {
    idx = Math.max(0, Math.min(steps.length - 1, i)); stepT = 0; W.autoHero = false; W._Iref = 0;
    const st = steps[idx]; OV.hide(); st.enter.call(st);
    /* 先猜再看：没猜之前把电流表、测压读数、计数器先藏起来（猜完恢复） */
    W._gHide = null; if (guessing() && W.V) { W._gHide = {}; ['ammeterOn', 'probes', 'counters'].forEach(k => { if (W.V[k]) { W._gHide[k] = W.V[k]; W.V[k] = false; } }); }
    ctx.showLabels(labelsFor(st));
    if (!fp) ctx.goCam(st.cam);
    render(); $('card').scrollTop = 0; store.set('pos' + CH + level, idx);
    $('cSpeed').textContent = W.timeScale > 1.01 && !st.play ? $t`快进 ${W.timeScale}×` : '';
    drawSide(st);
    syncUrl();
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
  /* 宽屏时左边一整栏是文字，3D 画面只占右边（#stage 的 left），各步的镜头原来都给左边的卡片让了位置，这里挪回正中；手机上卡片在下面，画面往上挪 */
  function shift() { const w = innerWidth, h = innerHeight; ctx.setShift(w > 760 ? -0.12 * $('stage').clientWidth : 0, w > 760 ? -h * (CIRC ? 0.12 : 0.03) : h * 0.18); }
  addEventListener('resize', shift); shift();

  /* ---------- 按真实比例的对比柱（步骤里写 side() → { title, items: [{ label, v, text }], max, lines: [{ v, label }] }），从 0 画起 ---------- */
  const side = document.createElement('div'); side.id = 'cmpBars'; side.hidden = true;
  side.style.cssText = 'position:fixed;right:16px;top:184px;z-index:4;pointer-events:none;background:rgba(255,253,248,.95);color:#1d1b19;border:1px solid #d9cfbd;border-radius:12px;padding:8px 12px 6px;font:600 12px/1.3 system-ui,sans-serif';
  document.body.appendChild(side);
  let sideHtml = '';
  function drawSide(st) {
    const d = !guessing() && !OV.state && st.side ? st.side.call(st) : null;
    side.hidden = !d; if (!d) return;
    const H = 110, max = d.max || Math.max(1e-30, ...d.items.map(x => x.v)), h = v => (H * Math.max(0, Math.min(1, v / max))).toFixed(1);
    const html = `<div style="max-width:250px">${d.title}</div><div style="display:flex;align-items:flex-end;gap:10px;justify-content:center;position:relative;height:${H + 40}px;min-width:${d.lines ? 190 : 140}px">` +
      d.items.map(x => `<div style="text-align:center;min-width:44px"><div>${x.text}</div><div style="margin:0 auto;width:26px;height:${h(x.v)}px;background:#d97706"></div><div style="border-top:2px solid #1d1b19;height:16px">${x.label}</div></div>`).join('') +
      (d.lines || []).map(l => `<div style="position:absolute;left:0;right:0;bottom:${(+h(l.v) + 18).toFixed(1)}px;border-top:2px dashed #dc2626;color:#dc2626;text-align:right;height:0"><span style="position:relative;top:${l.below ? 2 : -16}px">${l.label}</span></div>`).join('') + '</div>';
    if (html !== sideHtml) side.innerHTML = sideHtml = html;
    const top = innerWidth <= 760 ? Math.min($('card').getBoundingClientRect().top, ($('spdBox') && $('spdBox').getBoundingClientRect().top) || 1e9) : 0;   // 手机：卡片在下面，柱子放在卡片上沿之上
    side.style.top = top > 220 || d.low ? 'auto' : '184px'; side.style.bottom = top > 220 ? (innerHeight - top + 6) + 'px' : d.low ? '76px' : 'auto'; side.style.right = top > 220 ? '6px' : '16px';
    side.style.transform = top > 220 ? 'scale(.7)' : ''; side.style.transformOrigin = 'right bottom';
  }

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
      if ((it & 7) === 0) drawSide(st);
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
      const t = document.createElement('div'); t.id = 'resume'; t.innerHTML = $t`上次看到第 ${last + 1} 步「${steps[last].title}」<button class="btn pri" type="button" data-r="go">接着看</button><button class="btn" type="button" data-r="x">从头开始</button>`;
      document.body.appendChild(t); store.set(k, last);
      const close = () => t.remove(); setTimeout(close, 15000);
      t.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.r === 'go') go(last); close(); });
    } }
  requestAnimationFrame(loop);
  window.__go = go; window.__W = W; window.__steps = () => steps; W.showStepLabels = ids => ctx.showLabels($('bLbl').getAttribute('aria-pressed') === 'true' && !fp && !guessing() ? ids : []);
}
