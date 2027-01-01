/* 街区清单：一门课 = 城里的一个街区。
   加一门新课：① 在 districts/ 里放一份清单，文件名就是 id；② 把 id 加进下面的 LIST。地图的其他代码不用改。
     District.add({
       id: 'f', dir: '课程文件夹名', name: '课名', q: '这门课回答什么问题', color: '#楼顶和街道的颜色', order: 50（排在第几个）, first: 1（第一章的编号）,
       stops: [[编号, '短名', '全名', '讲什么', '用大白话说']],
       need:  [['c5', 'f1', '为什么']],     先修：没学会读不懂。可以连到别的课，写在“后学的”那门课里
       help:  [['a2', 'f3', '为什么']],     有帮助：卡住时再回去补
       goals: [{ id: 'xx', t: '想做成什么', to: ['f9'], d: '学完能做什么' }]
     });
   译文写在 lang/en、lang/de 的 page.js；楼上的牌子地方小，译文太长时另写一条 '短名@@站名'，长词里用 \u00ad 标出可以断开的地方；搜索用的术语由工具从各门课自动取，放在 lang/<语言>/terms.js。
   id 用小写字母，不能和别的课重复，x 留给城中心（跨课的大关，写在 levels.js，缺一门课就不出现）；一章的编号就是 id 加章号，例如 f1。
   连到的课没有装，那条线、那个目标就不出现，不报错。 */
(function () {
  'use strict';
  const LIST = ['c', 'a', 'e', 'd', 'r', 't'], all = [];
  function build() {
    const M = { courses: {}, nodes: {}, NEED: [], HELP: [], goals: [] }, has = {};
    all.sort((a, b) => a.order - b.order).forEach(d => { M.courses[d.id] = { dir: d.dir, name: d.name, q: d.q, first: d.first, color: d.color }; M.nodes[d.id] = d.stops; d.stops.forEach(s => { has[d.id + s[0]] = 1; }); });
    all.forEach(d => { const ok = l => has[l[0]] && has[l[1]]; M.NEED.push(...(d.need || []).filter(ok)); M.HELP.push(...(d.help || []).filter(ok)); M.goals.push(...(d.goals || []).filter(g => g.to.every(id => has[id]))); });
    return window.MAP = M;
  }
  const load = src => new Promise(done => { const s = document.createElement('script'); s.src = src + '.js'; s.async = false; s.onload = done; s.onerror = () => { console.warn('not found: ' + src); done(); }; document.head.append(s); });
  window.District = { add: d => { const dir = d.dir, nav = d.stops.map(s => $t(s[1], '站名')); I18N.deep(d); d.stops.forEach((s, i) => { s[1] = nav[i]; }); all.push({ order: 999, first: 1, color: '#8fb3d9', ...d, dir }); } };
  District.ready = Promise.all([...LIST.map(id => 'districts/' + id), 'lang/' + I18N.lang + '/terms'].map(load)).then(build);
})();
