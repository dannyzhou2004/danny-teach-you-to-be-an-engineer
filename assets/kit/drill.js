/* 课程公共框架 · 习题：分三级难度，先自己做，再按步看解答；图跟着解答一步步变。

   Drill.add('ch1', [ {
     id: 'ohm1', lv: 1|2|3,                 1 基础（一个知识点、一两步） 2 提高（几个知识点连起来） 3 综合（接近考试或工程问题）
     kp: ['欧姆定律'],                       考查的知识点，和 Course.chapter 里的 kp 清单同名
     t: '标题',
     vars: { U: [12, 24, 9], R: [4, 8, 3] }, 可选：几组数字，"换一组数字"轮流用；下面的函数都会收到 v = { U: 12, R: 4 }
     calc: v => ({ I: v.U / v.R }),          可选：由已知量算出的中间量，合并进 v
     stem: v => $t`…${v.U}…`,                题干（字符串或函数）
     fig: (el, v) => 句柄,                   可选：画图；句柄可以有 step(i)（解答走到第 i 步时调用，-1 = 还没看解答）、tick(dt)（动画）
     ask: [ { l: 'I =', a: v => v.I, u: 'A', tol: 0.02 },            填数（相对误差，默认 2 %）
            { q: '…', o: ['…', '…'], a: 0, why: ['', '错在…'] } ],    选择；why 可以逐项说明为什么错
     hint: ['先…', '再…'],                   一次给一条
     sol: [ ['这一步做什么', v => $t`式子和说明`], … ],                 式子放在 <span class="f">…</span> 里独占一行
     chk: '怎样检验答案',  way: '同类题的通用做法',  trap: '最容易错在哪'
   } ]);                                                                                       */
var Drill = (function () {
  const D = {}, LV = ['', '基础', '提高', '综合'];
  const add = (ch, list) => { D[ch] = (D[ch] || []).concat(list); };
  const done = () => { try { return JSON.parse(KIT.get('drill') || '{}'); } catch (e) { return {}; } };
  const mark = (id, v) => { const d = done(); d[id] = v; KIT.put('drill', JSON.stringify(d)); };
  const num = s => parseFloat(String(s).trim().replace(/\s/g, '').replace(',', '.').replace(/[−–]/g, '-').replace(/[x×*]10\^?/i, 'e'));
  const show = x => { const a = Math.abs(x); return (a !== 0 && (a >= 1e5 || a < 1e-3) ? x.toExponential(2) : String(+x.toPrecision(4))).replace('-', '−'); };

  function card(ch, q, live) {
    const el = document.createElement('details'); el.className = 'dq'; el.dataset.lv = q.lv; const key = ch + '.' + q.id;
    let set = 0, v = {}, step = -1, hints = 0, fig = null, built = false, right = [];
    const val = x => KIT.sub($t(typeof x === 'function' ? x(v) : x));
    const load = () => { v = {}; for (const k in q.vars || {}) { const a = q.vars[k]; v[k] = a[set % a.length]; } if (q.calc) Object.assign(v, q.calc(v)); };
    el.innerHTML = `<summary><span class="lv">${$t(LV[q.lv], '难度')}</span><span class="tt">${val(q.t)}</span><span class="kp">${(q.kp || []).map(k => KIT.sub($t(k))).join(' · ')}</span><span class="st"></span></summary><div class="in"></div>`;
    const inner = el.querySelector('.in'), st = el.querySelector('.st'), stat = () => { const d = done()[key]; st.textContent = d ? '✓' : ''; };
    const sets = q.vars ? Math.max(...Object.values(q.vars).map(a => a.length)) : 1;
    function build() {
      built = true; load(); step = -1; hints = 0; right = (q.ask || []).map(() => false);
      inner.innerHTML = `<div class="stem">${val(q.stem)}</div>${q.fig ? '<div class="fig"></div>' : ''}<div class="ask">${(q.ask || []).map((a, i) => a.o ?
        `<div data-i="${i}">${a.q ? `<p>${val(a.q)}</p>` : ''}<div class="po">${a.o.map((t, j) => `<button type="button" data-j="${j}">${val(t)}</button>`).join('')}</div><span class="msg" role="status"></span></div>` :
        `<label data-i="${i}"><span>${val(a.l)}</span><input class="fill" inputmode="decimal" autocomplete="off" aria-label="${$t('填数')}"><span>${a.u ? KIT.sub($t(a.u)) : ''}</span><span class="msg" role="status"></span></label>`).join('')}</div>
        <div class="hint" hidden></div><ol class="sol"></ol><div class="end" hidden></div>
        <div class="act">${(q.hint || []).length ? `<button type="button" data-a="hint">${$t('给个提示')}</button>` : ''}<button type="button" class="pri" data-a="sol">${$t('看解答第 1 步')}</button><button type="button" data-a="all">${$t('全部展开')}</button>${sets > 1 ? `<button type="button" data-a="new">${$t('换一组数字')}</button>` : ''}</div>`;
      if (q.fig) { const box = inner.querySelector('.fig'); fig = q.fig(box, v) || null; if (fig && fig.step) fig.step(-1); }
      if (window.Gloss) Gloss.link(inner);
    }
    const seen = () => { if (right.length && right.every(Boolean)) { mark(key, 1); stat(); el.dispatchEvent(new CustomEvent('drilldone', { bubbles: true })); } };
    function solve(to) {
      const ol = inner.querySelector('.sol');
      while (step < to && step < q.sol.length - 1) {
        step++; const s = q.sol[step], li = document.createElement('li'); li.innerHTML = `<b class="h">${val(s[0])}</b>${val(s[1])}`; ol.appendChild(li);
        if (fig && fig.step) fig.step(step);
      }
      [...ol.children].forEach((l, i) => l.classList.toggle('now', i === step));
      const b = inner.querySelector('[data-a=sol]'), all = inner.querySelector('[data-a=all]'), last = step >= q.sol.length - 1;
      b.disabled = all.disabled = last; b.textContent = last ? $t('解答完') : $t`看第 ${step + 2} 步（共 ${q.sol.length} 步）`;
      if (last) {
        const e = inner.querySelector('.end'); e.hidden = false;
        e.innerHTML = [['检验：', q.chk], ['这类题怎么做：', q.way], ['最容易错在：', q.trap]].filter(r => r[1]).map(r => `<p><b>${$t(r[0])}</b>${val(r[1])}</p>`).join('') || ''; e.hidden = !e.innerHTML;
        (q.ask || []).forEach((a, i) => { if (a.o) return; const m = inner.querySelector(`[data-i="${i}"] .msg`); if (!right[i]) { m.className = 'msg'; m.textContent = $t`答案：${show(typeof a.a === 'function' ? a.a(v) : a.a)}` + (a.u ? ' ' + $t(a.u) : ''); } });
      }
      if (window.Gloss) Gloss.link(ol);
    }
    inner.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.closest('.schx')) return; const a = b.dataset.a;
      if (a === 'hint') { const h = inner.querySelector('.hint'); h.hidden = false; h.innerHTML = q.hint.slice(0, ++hints).map((t, i) => `<p><b>${$t`提示 ${i + 1}：`}</b>${val(t)}</p>`).join(''); if (hints >= q.hint.length) b.disabled = true; }
      else if (a === 'sol') solve(step + 1); else if (a === 'all') solve(q.sol.length - 1);
      else if (a === 'new') { set = (set + 1) % sets; build(); }
      else if (b.dataset.j != null) {
        const w = b.closest('[data-i]'), i = +w.dataset.i, k = q.ask[i], j = +b.dataset.j, ans = typeof k.a === 'function' ? k.a(v) : k.a, ok = j === ans, m = w.querySelector('.msg');
        w.querySelectorAll('.po button').forEach(x => x.removeAttribute('data-r')); b.dataset.r = ok ? 'ok' : 'no'; right[i] = ok;
        m.className = 'msg ' + (ok ? 'ok' : 'bad'); m.innerHTML = $t(ok ? '对。' : '不对，再想想。') + ' ' + (k.why && k.why[j] ? val(k.why[j]) : ''); seen();
      }
    });
    inner.addEventListener('input', e => {
      const f = e.target; if (!f.classList.contains('fill')) return; const w = f.closest('[data-i]'), i = +w.dataset.i, k = q.ask[i], m = w.querySelector('.msg'), x = num(f.value), a = typeof k.a === 'function' ? k.a(v) : k.a;
      f.classList.remove('ok', 'bad'); m.className = 'msg'; m.textContent = ''; right[i] = false; if (f.value.trim() === '' || isNaN(x)) return;
      const tol = Math.max(Math.abs(a) * (k.tol || 0.02), k.abs || 1e-9), ok = Math.abs(x - a) <= tol; f.classList.add(ok ? 'ok' : 'bad'); right[i] = ok;
      const r = a ? x / a : NaN, near = (y, t) => Math.abs(y / t - 1) < 0.03;                     /* 常见错误能认出来就直接说 */
      const say = ok ? '✓' : near(r, -1) ? $t('大小对了，正负号反了：检查参考方向。') : [1e3, 1e-3, 1e6, 1e-6].some(t => near(r, t)) ? $t('差了 1000 倍：检查单位（m、k、µ）。') : near(r, Math.SQRT2) || near(r, Math.SQRT1_2) ? $t('差了 √2 倍：有效值和峰值弄混了？') : near(r, Math.sqrt(3)) || near(r, 1 / Math.sqrt(3)) ? $t('差了 √3 倍：线值和相值弄混了？') : near(r, 2) || near(r, 0.5) ? $t('正好差 2 倍：再看一遍式子。') : '';
      m.textContent = say; m.classList.toggle('ok', ok); if (say && !ok) m.classList.add('bad'); seen();
    });
    el.addEventListener('toggle', () => { if (el.open && !built) build(); live(); });
    stat();
    return { el, q, get fig() { return el.open && fig; } };
  }

  /* 在 box 里放一章的习题；view 用来挂动画 */
  function mount(box, ch, view, kpAll, lite) {
    const list = D[ch]; if (!list || !list.length) return false;
    list.sort((a, b) => a.lv - b.lv); const n = [0, 0, 0, 0]; list.forEach(q => n[q.lv]++);
    const kps = kpAll && kpAll.length ? kpAll : [...new Set(list.flatMap(q => q.kp || []))];
    box.classList.add('dr');
    box.innerHTML = `<h3>${$t('习题')}</h3><p class="how">${$t`共 ${list.length} 题：基础 ${n[1]}、提高 ${n[2]}、综合 ${n[3]}。先自己算，填数后立刻告诉你对不对；卡住了先看提示，再一步步看解答，图会跟着解答变。`}</p>
      <div class="dr-bar"><div class="chips lvc"></div></div><div class="dr-kp" role="group" aria-label="${$t('按知识点筛选')}">${kps.map((k, i) => `<button type="button" data-k="${i}" aria-pressed="false">${KIT.sub($t(k))}</button>`).join('')}</div><div class="dr-l"></div>`;
    const L = box.querySelector('.dr-l'); let lv = '0', kp = null, cards = [];
    const live = () => {}; cards = list.map(q => { const c = card(ch, q, live); L.appendChild(c.el); return c; });
    const filt = () => cards.forEach(c => c.el.hidden = (lv !== '0' && String(c.q.lv) !== lv) || (kp != null && !(c.q.kp || []).includes(kps[kp])));
    const setLv = U.chips(box.querySelector('.lvc'), [{ k: '0', label: $t('全部难度') }, ...[1, 2, 3].filter(i => n[i]).map(i => ({ k: String(i), label: $t(LV[i], '难度') }))], k => { lv = k; picked = true; filt(); }, '0');
    /* 轻软核的章：软核默认只列基础题，读者自己选过难度就不再动 */
    let picked = false; if (lite && n[1]) { const auto = () => { if (picked) return; lv = document.documentElement.dataset.mode === 'soft' ? '1' : '0'; setLv(lv); filt(); }; auto(); new MutationObserver(auto).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] }); }
    const kb = box.querySelector('.dr-kp'), marks = () => { const d = done(); kb.querySelectorAll('button').forEach((b, i) => { const qs = list.filter(q => (q.kp || []).includes(kps[i])); b.classList.toggle('done', qs.length > 0 && qs.every(q => d[ch + '.' + q.id])); }); };
    kb.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.k; kp = kp === i ? null : i; kb.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', j === kp)); filt(); });
    box.addEventListener('drilldone', marks); marks();
    App.anim(view, dt => cards.forEach(c => { const f = c.fig; if (f && f.tick) f.tick(dt); }));
    return true;
  }
  /* 制作时检查：哪些知识点还没有题 */
  const gaps = (ch, kpAll) => kpAll.filter(k => !(D[ch] || []).some(q => (q.kp || []).includes(k)));
  /* 还有几题没做对 */
  const left = ch => { const d = done(); return (D[ch] || []).filter(q => !d[ch + '.' + q.id]).length; };
  return { add, mount, gaps, left, D, show };
})();
