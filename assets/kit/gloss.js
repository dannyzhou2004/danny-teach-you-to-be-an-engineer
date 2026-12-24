/* 课程公共框架 · 可点的术语：正文里第一次出现的词自动变成蓝色虚线，点开是通俗解释。
   课程里：Gloss.add([ [['电压', '别名…'], '一两句通俗解释', 'Spannung', 'voltage', 章号], … ]);
   包里只译第一个名称，场合写"术语"：'电压@@术语': 'voltage|voltages'（| 隔开几种写法，都会被认出来，第一个当标题）。 */
var Gloss = (function () {
  const D = [];
  const map = {}, esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); let RE = null;
  const names = i => I18N.lang === 'zh' ? D[i][0] : $t(D[i][0][0], '术语').split('|');
  function compile() {
    const all = []; D.forEach((e, i) => names(i).forEach(n => { if (!(n in map)) { map[n] = i; } all.push(n); }));
    all.sort((a, b) => b.length - a.length);
    RE = all.length ? new RegExp(all.map(n => /^[A-Za-z]/.test(n) ? '\\b' + esc(n) + (/[A-Za-z]$/.test(n) ? '\\b' : '') : esc(n)).join('|'), 'g') : /$^/g;
  }
  const add = list => { D.push(...list); RE = null; };
  const SKIP = '.f,button,a,h1,h2,h3,label,output,sub,sup,.gt,.eq,.stat,svg,canvas,.qo,.tag,.kicker,script,style,.m3d-hud,.m3d-lbls,.m3d-nav,.chips,.ctls';
  function link(root) {
    if (!root || !D.length) return; if (!RE) compile();
    const SEL = '.gblock,.m3d-guess .gw,.m3d-recap,.trybox details,.lede,.intu>div>p,.how,.ana,.mis>div,.derive>p,.m3d-body,.m3d-q,.m3d-k,.m3d-note,.m3d-mis,.analog>p,.sum p,.guide p,.openq p,.openq .can,.dq .stem p,.dq .sol p,.dq .sol li';
    const blocks = [].concat(root.matches && root.matches(SEL) ? [root] : [], [...root.querySelectorAll(SEL)]);
    const U3 = { C: new Set(), S: new Set(), H: new Set() };
    blocks.forEach(b => {
      if (b.dataset.gl === '1') return; b.dataset.gl = '1';
      const kind = b.closest('.soft') ? 'S' : b.closest('.hard') ? 'H' : 'C';
      const used = { has: i => U3.C.has(i) || (kind !== 'C' && U3[kind].has(i)), add: i => U3[kind].add(i) };
      const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
      nodes.forEach(node => {
        const txt = node.nodeValue; let m, last = 0, frag = null; RE.lastIndex = 0;
        while ((m = RE.exec(txt))) {
          const i = map[m[0]]; if (used.has(i)) continue; used.add(i);
          frag = frag || document.createDocumentFragment();
          frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
          const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'gt'; btn.dataset.t = i; btn.textContent = m[0]; frag.appendChild(btn);
          last = m.index + m[0].length;
        }
        if (frag) { frag.appendChild(document.createTextNode(txt.slice(last))); node.parentNode.replaceChild(frag, node); }
      });
    });
  }
  /* popover */
  const pop = document.createElement('div'); pop.className = 'gpop'; pop.setAttribute('role', 'dialog'); pop.hidden = true; document.body.appendChild(pop);
  let stack = [], anchor = null;
  function render() {
    const i = stack[stack.length - 1], e = D[i];
    const ch = e[4], chName = $t`第 ${ch} 章`;
    pop.innerHTML = `<div class="gpop-h">${stack.length > 1 ? `<button type="button" class="gb" data-a="back" aria-label="${$t('返回')}">←</button>` : ''}<b>${KIT.sub(names(i)[0])}</b><button type="button" class="gb" data-a="x" aria-label="${$t('关闭')}">×</button></div>
      <p class="gblock">${KIT.sub($t(e[1]))}</p><p class="gpop-l">${e[2]} · ${e[3]}　<a href="#ch${ch}">${chName}</a></p>`;
    link(pop);
  }
  function place() {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect(), w = Math.min(340, innerWidth - 20);
    pop.style.width = w + 'px';
    let x = Math.min(innerWidth - w - 10, Math.max(10, r.left + r.width / 2 - w / 2));
    pop.style.left = x + 'px';
    const below = r.bottom + 8, ph = pop.offsetHeight;
    pop.style.top = (below + ph < innerHeight - 8 ? below : Math.max(8, r.top - ph - 8)) + 'px';
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('.gt');
    if (t) { e.preventDefault(); const i = +t.dataset.t; if (pop.hidden || !pop.contains(t)) { stack = [i]; anchor = t; } else stack.push(i); pop.hidden = false; render(); place(); return; }
    const b = e.target.closest('.gpop .gb');
    if (b) { if (b.dataset.a === 'back') { stack.pop(); render(); place(); } else { pop.hidden = true; stack = []; } return; }
    if (!e.target.closest('.gpop')) { pop.hidden = true; stack = []; }
    if (e.target.closest('.gpop a')) { pop.hidden = true; stack = []; }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { pop.hidden = true; stack = []; } });
  addEventListener('scroll', () => { if (!pop.hidden) place(); }, { passive: true });
  return { link, D, add };
})();
