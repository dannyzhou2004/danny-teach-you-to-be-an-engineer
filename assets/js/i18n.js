// 语言包：全站只有一套页面，中文直接写在代码里；换语言 = 换一个包（lang/<语言>/ 文件夹）。说明见 docs/i18n/README.md。
//
// 页面 <head> 里引用，* 会换成当前语言（中文不加载任何包）：
//   <script src="../../assets/js/i18n.js" data-packs="../../assets/kit/lang/*/ui.js lang/*/page.js"></script>
// 语言由网址决定：?lang=en；没写就沿用这个标签页里上次选的，再没有就是中文。
//
// $t('中文')            取译文；包里没有就显示中文，不会空白
// $t('中文', '场合')     同一句中文在不同地方译法不同：包里写 '中文@@场合'
// $t`第 ${n} 章`        带数值的句子：包里写 '第 ${0} 章'，译文里 ${0} ${1} 的顺序可以换
// $h`<p>…</p>`          一段不带数值的 HTML，原样返回；插进页面以后用 I18N.dom(元素) 翻译
// I18N.deep(数据)        一整块数据（步骤、题目、图例……）里的中文一次译完，返回同一个对象；写数据的人不用管语言
// I18N.dom(元素)         翻译静态 HTML：凡是自己直接含中文的元素，整段（含 <b>、<sub> 这些标签）作为一条去查包
// I18N.add({ '中文': '译文', … })   包文件里用
(function () {
  'use strict';
  var LANGS = { zh: { s: '中', n: '中文', tag: 'zh-CN' }, en: { s: 'EN', n: 'English', tag: 'en' }, de: { s: 'DE', n: 'Deutsch', tag: 'de' } };
  var CJK = /[\u3001-\u303f\u3400-\u9fff\uff00-\uffef]/, SEP = '@@', SLOT = /\$\{(\d+)\}/;
  var me = document.currentScript, root = document.documentElement, D = Object.create(null), miss = new Set(), lang = 'zh', ask = null;
  try { ask = new URLSearchParams(location.search).get('lang'); if (LANGS[ask]) sessionStorage.setItem('lang', ask); else ask = sessionStorage.getItem('lang'); } catch (e) { }
  if (LANGS[ask]) lang = ask;
  root.lang = LANGS[lang].tag; root.dataset.lang = lang;

  /* ---------- 查包 ---------- */
  function look(k, ctx) {
    if (lang === 'zh' || typeof k !== 'string') return k;
    var t = ctx != null ? D[k + SEP + ctx] : undefined;
    if (t === undefined) t = D[k];
    if (t !== undefined) return t;
    if (CJK.test(k)) miss.add(ctx != null ? k + SEP + ctx : k);
    return k;
  }
  var sites = new WeakMap();                      /* 模板字符串：每处代码只解析一次，动画里反复调用也不慢 */
  function fill(parts, vals) { var s = ''; for (var i = 0; i < parts.length; i++) s += i % 2 ? vals[+parts[i]] : parts[i]; return s; }
  function tagged(ctx, strs, vals) {
    var p = sites.get(strs);
    if (!p) { var k = strs[0]; for (var i = 1; i < strs.length; i++) k += '${' + (i - 1) + '}' + strs[i]; p = look(k, ctx).split(SLOT); sites.set(strs, p); }
    return fill(p, vals);
  }
  function $t(k) {
    if (k && k.raw) return tagged(null, k, Array.prototype.slice.call(arguments, 1));
    return look(k, arguments[1]);
  }
  /* 带"场合"的模板：$t.in('场合')`…${x}…` */
  $t.in = function (ctx) { return function (strs) { return tagged(ctx, strs, Array.prototype.slice.call(arguments, 1)); }; };
  function $h(strs) { return strs[0]; }
  /* 就地翻译：只进普通对象和数组，函数、取值器、类的实例不碰；重复调用没有副作用 */
  function deep(x, seen) {
    if (lang === 'zh' || x === null || typeof x !== 'object') return typeof x === 'string' ? look(x) : x;
    var p = Object.getPrototypeOf(x); if (p !== Object.prototype && p !== Array.prototype) return x;
    seen = seen || new Set(); if (seen.has(x)) return x; seen.add(x);
    Object.keys(x).forEach(function (k) {
      var d = Object.getOwnPropertyDescriptor(x, k), v = d.value;
      if (typeof v === 'string') { if (d.writable && CJK.test(v)) x[k] = look(v); } else if (v && typeof v === 'object') deep(v, seen);
    });
    return x;
  }

  /* ---------- 静态 HTML ---------- */
  var html = null, ws = function (s) { return s.replace(/\s+/g, ' ').trim(); };
  function index() {                              /* 用浏览器自己的解析器把包里的键规范化，这样属性引号、实体写法不同也能对上 */
    html = new Map(); var t = document.createElement('template');
    for (var k in D) { if (/[<&>]/.test(k)) { t.innerHTML = k; html.set(ws(t.innerHTML), D[k]); } else html.set(ws(k), D[k]); }
  }
  function unit(el) {
    var k = ws(el.innerHTML), c = el.getAttribute('data-t'), v = c ? html.get(k + SEP + c) : undefined;
    if (v === undefined) v = html.get(k);
    if (v === undefined) { if (CJK.test(k)) miss.add(c ? k + SEP + c : k); return; }
    el.innerHTML = v;
  }
  function walk(el) {
    if (/^(SCRIPT|STYLE|TEMPLATE)$/i.test(el.tagName)) return;
    var own = el.hasAttribute('data-t');
    for (var n = el.firstChild; n && !own; n = n.nextSibling) if (n.nodeType === 3 && CJK.test(n.nodeValue)) own = true;
    if (own) { unit(el); return; }
    for (var i = 0, ch = Array.prototype.slice.call(el.children); i < ch.length; i++) walk(ch[i]);
  }
  var ATTR = ['title', 'aria-label', 'placeholder', 'alt'];
  function dom(el) {
    if (lang === 'zh' || !el) return el;
    if (!html) index();
    walk(el);
    ATTR.forEach(function (a) {
      [el].concat(Array.prototype.slice.call(el.querySelectorAll('[' + a + ']'))).forEach(function (e) {
        var v = e.getAttribute && e.getAttribute(a); if (v && CJK.test(v)) e.setAttribute(a, look(v));
      });
    });
    return el;
  }
  /* 整页：标题、简介、正文。放在静态 HTML 之后、其他脚本之前；只做一次，之后加进来的内容由加的人负责 */
  var paged = false;
  function page() {
    if (paged) return; paged = true;
    if (lang !== 'zh') {
      document.title = look(document.title);
      document.querySelectorAll('meta[name="description"],meta[name="danny:search"]').forEach(function (m) { m.content = look(m.content); });
      dom(document.body);
    }
    document.querySelectorAll('[data-langs]').forEach(switcher);
    root.classList.remove('i18n-wait');
  }

  /* ---------- 切换语言：同一页、同一章、同一步，只换包 ---------- */
  var state = [];
  function url(code) { var u = new URL(location.href); u.searchParams.set('lang', code); return u.pathname + u.search + u.hash; }
  function switcher(nav) {
    nav.innerHTML = Object.keys(LANGS).map(function (c) { return '<a data-lang="' + c + '" lang="' + LANGS[c].tag + '" title="' + LANGS[c].n + '" href="' + url(c) + '"' + (c === lang ? ' aria-current="page"' : '') + '>' + LANGS[c].s + '</a>'; }).join('');
    var sync = function () { nav.querySelectorAll('a[data-lang]').forEach(function (a) { a.setAttribute('href', url(a.dataset.lang)); }); };
    ['pointerover', 'focusin', 'pointerdown'].forEach(function (e) { nav.addEventListener(e, sync); });
    nav.addEventListener('click', function (e) { var a = e.target.closest('a[data-lang]'); if (!a) return; sync(); try { sessionStorage.setItem('lang.keep', JSON.stringify(state.map(function (f) { return f(); }))); } catch (x) { } });
  }
  /* 页面可以登记"换语言时要记住的东西"：save() 返回一个值，新页面打开后交给 restore(值) */
  function keep(save, restore) {
    var i = state.push(save) - 1;
    try { var s = JSON.parse(sessionStorage.getItem('lang.keep') || 'null'); if (s && s[i] != null) { restore(s[i]); s[i] = null; sessionStorage.setItem('lang.keep', JSON.stringify(s)); } } catch (e) { }
  }

  window.$t = $t; window.$h = $h;
  window.I18N = {
    lang: lang, langs: LANGS, miss: miss, deep: deep, dom: dom, page: page, url: url, keep: keep, nav: switcher,
    add: function (o) { for (var k in o) D[k] = o[k]; html = null; },
    /* 给站内链接带上当前语言 */
    link: function (href) { if (lang === 'zh') return href; var m = /^([^?#]*)(\?[^#]*)?(#.*)?$/.exec(href); return m[1] + (m[2] ? m[2] + '&' : '?') + 'lang=' + lang + (m[3] || ''); },
    /* CSS 里 content:"…" 的文字：包里写 I18N.vars({ '--t-q': '"Question "' })，样式里写 content:var(--t-q,"问题 ") */
    vars: function (o) { for (var k in o) root.style.setProperty(k, o[k]); }
  };

  var packs = ((me && me.dataset.packs) || '').split(/\s+/).filter(Boolean);
  if (lang !== 'zh' && packs.length) {
    root.classList.add('i18n-wait');              /* 译好之前先不显示，免得闪一下中文 */
    document.write('<style>html.i18n-wait body{visibility:hidden}</style>' + packs.map(function (p) { return '<script src="' + p.replace(/\*/g, lang) + '"><\/script>'; }).join(''));
    addEventListener('DOMContentLoaded', function () { root.classList.remove('i18n-wait'); });
  }
})();
