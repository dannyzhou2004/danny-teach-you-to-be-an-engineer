/* 正文里的 R_b、U_om、V_CC 显示成真正的下标。页面文字和脚本后来写进去的文字都处理；画布和下拉选项不动。 */
{
const RE = /([A-Za-z\u0370-\u03ff]+)_(\{[^}]+\}|[A-Za-z0-9\u0370-\u03ff]+)/g, SVG = 'http://www.w3.org/2000/svg';
const one = t => {
  const p = t.parentElement; RE.lastIndex = 0;
  if (!p || !RE.test(t.data) || p.closest('script,style,title,option,textarea')) return;
  const f = document.createDocumentFragment(), svg = p instanceof SVGElement; let i = 0;
  t.data.replace(RE, (m, a, b, at) => {
    f.append(t.data.slice(i, at) + a);
    const e = svg ? document.createElementNS(SVG, 'tspan') : document.createElement('sub');
    if (svg) { e.setAttribute('baseline-shift', '-25%'); e.setAttribute('font-size', '75%'); }
    e.textContent = b.replace(/[{}]/g, ''); f.append(e); i = at + m.length;
  });
  f.append(t.data.slice(i)); t.replaceWith(f);
};
const walk = n => { if (n.nodeType === 3) return one(n); if (n.nodeType !== 1) return; const w = document.createTreeWalker(n, 4), l = []; while (w.nextNode()) l.push(w.currentNode); l.forEach(one); };
walk(document.body);
new MutationObserver(ms => ms.forEach(m => m.type === 'characterData' ? one(m.target) : m.addedNodes.forEach(walk))).observe(document.body, { childList: true, characterData: true, subtree: true });
}
