/* 第 4 章 绕一圈的积分：沿路接箭头、柯西积分定理、留数、用留数算反变换 */
(() => {
  const { c, add, sub, mul, div, scale, conj, abs, arg, polar, exp, ratio, circle, rect, integral, f: cf } = Cx;
  const { values, stat, quiz, line3, ball, tent } = TL;
  const TAU = 2 * Math.PI;
  const inv = ratio([1], [1, 2]);                                   /* 1/(s + 2) */
  const two = s => add(inv(s), div(c(0.5), s));                     /* 1/(s + 2) + 0.5/s */
  /* 沿路累加：返回每个路点处的链子位置。path 的点数要能被 per 整除 */
  const chainOf = (fn, path) => path.reduce((all, p, i) => { if (i) all.push(add(all[i - 1], integral(fn, [path[i - 1], p]))); return all; }, [c(0)]);
  const at = (path, u) => { const x = Math.max(0, Math.min(1, u)) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(x)); return add(path[i], scale(sub(path[i + 1], path[i]), x - i)); };

  /* ---------- 3D ---------- */
  const use = [
    ['沿路积分', '边界上的读数怎样决定圈里的东西，要先会沿着边界走。', '一步一支小箭头，接出一条链子。', ['沿小区围墙走一圈，一路记路上看到的方向。', '沿一圈传感器读数，判断里面有没有源。']],
    ['链子', '单看每一步，看不出整圈有没有结果。', '把所有小步接起来，只看起点和终点。', ['记下散步每一步的方向，最后看离家多远。', '把编码器每拍的位移接起来，检查有没有回到原点。']],
    ['缺口', '圈里套住杆子时，链子接不回起点。', '缺口的长短和方向，直接告诉你里面有什么。', ['把钥匙绕在一根杆上一圈，绳子不会回到原样。', '用边界积分检查圈里有没有极点。']],
    ['与路无关', '每换一种走法都重新算，太麻烦。', '只要套住的杆子不变，路可以任意改。', ['绕着同一根树走大圈还是小圈，绕树圈数一样。', '算反变换时挑一条好算的路。']],
    ['相加', '一个函数常常有好几个极点。', '每根杆各给一截缺口，全部加起来。', ['两个水源的流量直接相加。', '主课里把几项部分分式的时间曲线相加。']]
  ];
  M3D.story('residue-walk', {
    title: '在帐篷旁走一圈，另一边接链子', cam: { th: 0.28, ph: 0.46 }, wide: 1.15,
    steps: [
      TL.step('沿地面走一圈', '沿这个圈走一周，每一步的函数值一样吗？',
        '左边是 |1/(s + 2)| 的地形，绿线是一条不经过极点的闭合路。沿绿线逆时针走，函数值的大小和方向一直在变。圈里现在没有套住任何极点。',
        '左边的地形只有一根帐篷杆，绿圈没有套住它。小球沿圈走，脚下的高低一直在变。',
        '路是闭合的，路上每点的函数值都不同。', use[0], { note: '地形高度超过约 2.4 倍就截平；极点处真实值没有上限。' }),
      TL.step('一步接一支小箭头', '走完一圈，接出来的链子回到起点吗？',
        '右边把每一小步的 F(s)·ds 首尾相接，F(s) = 1/(s + 2)。圈内没有极点，链子最后闭合，积分为零。',
        '每走一步，函数让这一步转一下、伸一下，接成链子。圈里没有杆子，走完一圈链子正好回到起点。',
        '圈里没极点，链子闭合。', use[1], { g: quiz('圈里没有极点，链子最后在哪？', ['回到起点', '差出一截'], 0, '函数在圈里处处光滑，进出相抵。') }),
      TL.step('让圈套住杆子', '套住极点后，链子还能闭合吗？',
        '把圈移到以 −2 为中心、半径 1.1。在这条路上 F·ds = j dθ，每一小步都朝正上方。走满一圈缺口是 j6.283，也就是 2πj。',
        '这回圈套住了帐篷杆，每支小箭头都朝正上方。走完一圈回不到起点，缺口长约 6.28。',
        '套住一个极点，链子留下一截。', use[2], { g: quiz('绕着极点走，每一小步箭头朝哪？', ['绕着圆转', '一直朝上'], 1, '角度和长度正好抵消，只剩固定的 90°。'), gs: quiz('绕着极点走，每一小步箭头朝哪？', ['绕着圆转', '一直朝上'], 1, '路的方向转过去多少，函数的箭头就倒转多少，合起来总朝上。') }),
      TL.step('换个形状，缺口不变', '把圆换成长方框，缺口会变吗？',
        '长方框和另一个偏心圆都套住 −2。链子中途的形状不同，终点完全一样。只要没有新的极点进出，积分不变。',
        '圆换成方框，链子弯得不一样，终点还在原来的地方。拿圆心在杆上的圆想：半径大一倍，每步长一倍，函数值只剩一半，抵掉了。',
        '只要套住的杆子不变，结果就不变。', use[3], { note: '路不能压在极点上；压上去时这个积分没有定义。' }),
      TL.step('两根杆，缺口相加', '再套住第二根杆，缺口怎样变？',
        '这次函数是 1/(s + 2) + 0.5/s。大圈套住 −2 和 0，链子终点是两截缺口之和：j6.283 加 j3.142，共 j9.425。',
        '大圈一次套住两根杆。缺口就是两根各给的一截接在一起，右边叠给你看。',
        '每根杆各给一截，直接相加。', use[4], { note: '0 处的杆矮一些，因为它的系数是 0.5。' })
    ],
    build(W) {
      const tm = tent(W, inv, { re: [-4, 1.2], im: [-2.2, 2.2], cap: 2.4, sx: 0.72, sz: 0.55, sy: 0.62, y0: 0.06, n: [70, 70] });
      const SC = 0.3, O = [2.25, 0.55, 0.2];
      const ring = line3(W, 0x63d5af, 241), walked = line3(W, 0xa489ef, 241), axis = line3(W, 0x9ca9bb, 2), axisY = line3(W, 0x9ca9bb, 2);
      const walker = ball(W, 0x63d5af, 0.09), tail = ball(W, 0xffc857, 0.06), start = ball(W, 0xdfe7f2, 0.07);
      const chain = Array.from({ length: 12 }, (_, k) => W.arrow(k % 2 ? 0xff8a3d : 0xffc857));
      const dsArrow = W.arrow(0xa489ef), gap = W.arrow(0xff6b6b), part1 = W.arrow(0xff6b6b), part2 = W.arrow(0xffc857);
      const node = z => [O[0] + SC * z.re, O[1] + SC * z.im, O[2]];
      const loops = [
        { path: circle(c(-0.3), 1.2, 240) }, { path: circle(c(-0.3), 1.2, 240) }, { path: circle(c(-2), 1.1, 240) },
        { path: rect(c(-3.6, -0.7), c(0.8, 0.7), 60), path2: circle(c(-1.5, 0.2), 1.6, 240) }, { path: circle(c(-1, 0), 1.7, 240) }
      ];
      let index = 0, clock = 0, path = loops[0].path, chainPts = [], which = 0;
      const surface = z => tm.pos(z.re, z.im, 0.05);
      function load() {
        const L = loops[index];
        path = which && L.path2 ? L.path2 : L.path;
        chainPts = chainOf(index === 4 ? two : inv, path);
        ring.draw(path.map(surface));
        const s0 = surface(path[0]); start.at(s0);
      }
      const DUR = 7.2;
      function paint() {
        const u = Math.min(1, clock / DUR), z = at(path, u), I = at(chainPts, u), p = surface(z);
        walker.at(p);
        const ahead = surface(at(path, u + 0.02)), back = surface(at(path, u - 0.02)), d = [ahead[0] - back[0], ahead[1] - back[1], ahead[2] - back[2]], L = Math.hypot(...d) || 1;
        W.setArrow(dsArrow, p, d.map(v => v * 0.5 / L));
        const n = chainPts.length - 1, upto = Math.round(u * n);
        walked.draw(path.slice(0, upto + 1).map(surface));
        walked.show(upto > 0);
        const onChain = index >= 1;
        chain.forEach((a, k) => {
          const from = node(chainPts[k * n / 12]), to = node(at(chainPts, Math.min(u, (k + 1) / 12)));
          const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy);
          a.visible = false;
          if (onChain && u > k / 12) { W.setArrow(a, from, [dx, dy, 0], 0.01); a.setLength(L, Math.min(0.15, L * 0.7), Math.min(0.11, L * 0.55)); }
        });
        tail.at(node(I)); tail.show(onChain && u > 0);
        axis.show(onChain); axisY.show(onChain);
        const end = chainPts[n], done = u >= 1, open = abs(end) > 0.05;
        gap.visible = false;
        if (onChain && done && open) W.setArrow(gap, [O[0], O[1], O[2] + 0.04], [SC * end.re, SC * end.im, 0]);
        part1.visible = part2.visible = false;
        if (index === 4 && done) {
          const x = O[0] + 0.75;
          W.setArrow(part1, [x, O[1], O[2]], [0, SC * TAU, 0]);
          W.setArrow(part2, [x, O[1] + SC * TAU, O[2]], [0, SC * Math.PI, 0]);
        }
        const rows = [['走了', U.f(100 * u, 0, '%')]];
        if (onChain) rows.push(['链子现在指向', cf(I, 3)]);
        if (onChain && done) rows.push(['缺口', open ? cf(end, 3) : '0']);
        W.hud(M3D.rows(rows));
        ['gap', 'p1', 'p2'].forEach(k => { if (W.labels[k]) W.labels[k].on = done; });
      }
      return {
        step(i) {
          index = i; clock = 0; which = 0;
          tm.set(i === 4 ? two : inv);
          load();
          W.extent = i === 0 ? [[-3.1, 1.1], [0, 2], [-1.35, 1.35]] : [[-3.1, 4], [0, i === 4 ? 3.6 : 2.7], [-1.35, 1.35]];
          axis.draw([[O[0] - 0.7, O[1], O[2]], [O[0] + 0.7, O[1], O[2]]]);
          axisY.draw([[O[0], O[1] - 0.45, O[2]], [O[0], O[1] + 2.9, O[2]]]);
          W.label('pole', '极点 −2', tm.pos(-2, 0, 0.2), 'red');
          if (i === 4) W.label('pole0', '极点 0', tm.pos(0, 0, 0.2), 'volt');
          if (i >= 1 && i < 4) W.label('chain', '接出的链子', [O[0], O[1] - 0.45, O[2]], 'dim');
          if (i >= 2 && i < 4) W.label('gap', '缺口 j6.283', [O[0], O[1] + SC * TAU + 0.18, O[2]], 'red');
          if (i === 4) { W.label('p1', '杆 −2 给 j6.283', [O[0] + 0.85, O[1] + SC * Math.PI, O[2]], 'red'); W.label('p2', '杆 0 给 j3.142', [O[0] + 0.85, O[1] + SC * TAU + SC * Math.PI / 2, O[2]], 'volt'); }
          paint();
        },
        update(dt) {
          if (!(dt > 0)) return;
          clock += dt;
          if (clock > DUR + 2.4) { clock = 0; which = 1 - which; if (loops[index].path2) load(); }
          paint();
        }
      };
    }
  });

  /* ---------- 画布小工具 ---------- */
  const marksPole = (list, color) => list.map(p => ({ re: p, im: 0, kind: 'x', color }));
  /* 自动给链子找范围 */
  const fit = pts => {
    const all = pts.concat([c(0)]), xs = all.map(z => z.re), ys = all.map(z => z.im);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const span = Math.max(1.4, x1 - x0, y1 - y0) * 1.25;
    return { xr: [(x0 + x1 - span) / 2, (x0 + x1 + span) / 2], yr: [(y0 + y1 - span) / 2, (y0 + y1 + span) / 2] };
  };

  Course.chapter({
    id: 'ch4', n: 4, lite: true, t: '绕一圈的积分', de: 'Residuensatz', s: '沿路把小箭头接起来，看最后回没回到起点',
    h: '绕一圈回不到起点，是因为圈里有极点',
    lede: ['前三章看的是函数本身。这一章把函数值沿一条路一点点加起来。走完一圈剩下多少，只和圈里的极点有关，和路走成什么样无关。',
      '沿着一个圈走，每走一小步接一支小箭头。走完一圈链子没回到起点，说明圈里藏着极点。'],
    open: {
      q: ['沿一个圆走一圈，把 1/(s + 2) 一小步一小步加起来。圈里套着极点和没套极点，结果差在哪？', '绕一个圈走，每步接一支小箭头。圈里有没有那根帐篷杆，结果差在哪？'],
      o: ['套住时总和变得无穷大', '没套住时回到起点，套住时差出固定的一截', '两种都回到起点，毕竟走了一整圈'], a: 1,
      ans: ['圈里没有极点时，小箭头首尾正好闭合，积分是 0。套住 −2 时积分是 2πj，约 j6.283，和圈的大小、形状无关。主课第 4 章查表求反变换，背后就是这些缺口相加。',
        '没套住杆子，链子接回起点。套住了就剩一支朝上、长约 6.28 的缺口，圈画大画小都一样：路长了，函数值也跟着小了。'],
      can: ['沿路积分到底在加什么？', '为什么套住极点后总剩 2πj？', '怎么用留数算出 1 − e^{−2t}？']
    },
    kp: ['沿路积分', '圈里没极点就是零', '留数', '用留数算反变换'], story: 'residue-walk',
    pre: ['ch2', ['控制入门：拉普拉斯变换', '../控制入门/index.html#ch4']],
    intu: {
      p: [['积分 ∮F(s)ds 可以拆开看。把闭合路切成很多小段，每段是一支小箭头 ds；在那一段取函数值 F(s)，两者相乘，得到一支新箭头。把新箭头首尾相接，从起点指向终点的那支，就是积分值。',
        '路切成很多小步，函数让每一步转一下、伸一下。把改过的小步首尾接起来，看最后停在哪。'],
        ['脚下的路回到了原处，接出的链子却未必回到原处。没回去的那一截，就是这一章要找的东西。', '圈里没有杆子，链子就一定回得去。因为把圈里铺满小格，公共的边一去一回抵掉，每个小格各自都接回原点。']],
      why3: ['沿路积分', '只知道函数在每一点的值，看不出一整圈里藏着什么。', '走一圈把值接起来，从缺口读出圈里极点给了多少。', ['沿院子围墙走一圈记方向，能判断里面有没有漩涡。', '主课里从象函数求时间曲线，可以靠绕圈来算。']]
    },
    eq: [['∮F(s)ds', '沿逆时针闭合路，把 F(s)·ds 接起来再取极限。路上不能有极点。'],
      ['F 解析 ⇒ ∮F ds = 0', '柯西积分定理：圈里和路上处处解析（没有极点或其他奇点）。'],
      ['∮ds/(s − a) = 2πj', 'a 在圈内，逆时针一圈。a 在圈外时为 0。'],
      ['∮F ds = 2πj·ΣRes', '留数定理：只加圈里极点的留数，路上没有极点。'],
      ['Res = lim (s − p)F(s)', 's 趋于 p，单极点。二重极点改用 d/ds[(s − p)²F] 在 p 处的值。'],
      ['f(t) = ΣRes F(s)e^{st}', '圈住全部极点；F 是分母次数高于分子的有理函数，t 大于 0。理由见第 6 章。']],
    ana: { p: ['函数值是一支箭头，让你这一步转一下、伸一下。改过的步子接成链，这条链就是积分。'],
      rows: [['函数值', '让小步转一下、伸一下的那支箭头'], ['积分', '小步接成的链子'], ['极点', '帐篷杆'], ['留数', '这根杆的缺口是几个 j6.28']] },
    w: [
      { title: '把小步接起来', lite: { stat: ['走完一圈的缺口'] }, how: ['左图沿路走，标着 ds 的小箭头是这一步，金色箭头是该处的 F(s) = 1/(s + 2)。右图把 F·ds 接成链。拖进度，看链子走完回不回起点。',
        '左图沿圈走，标着 ds 的是这一小步，金箭头是函数给的。右图把改过的小步接起来，拖到 100% 看缺口。'], ui: 'chips / ctls / plot + plot2 / stats',
        after: ['积分值就是链子终点。三条路依次是：没套住极点、刚好以极点为圆心、大圈套住。', '后两条路大小差三倍，缺口却一样。圈大，每步就长，可离杆远、函数值小，两样抵掉。'],
        try: [['依次选三条路，把进度拖到 100%。', '第一条链子闭合；后两条都差出约 j6.28，虽然链子的样子不一样。']],
        why3: ['沿路积分', '只看函数值，不知道一整圈的结果。', '把每一步接起来，结果一眼看出。', ['走完散步路线后看离起点多远。', '沿圈记录一组仿真读数，加起来检查闭合。']],
        init(ui) {
          const paths = { out: circle(c(0), 1, 96), on: circle(c(-2), 1, 96), big: circle(c(0), 3, 96) };
          let key = 'on', chain = chainOf(inv, paths[key]);
          const s = U.controls(ui.ctls, ui.id, [{ k: 'u', label: '走到哪', min: 0, max: 100, step: 1, v: 65, fmt: v => v + ' %' }], refresh);
          const left = Fig.plane(ui.plot, () => {
            const path = paths[key], u = s.u / 100, z = at(path, u), n = path.length - 1, upto = Math.round(u * n);
            const t = sub(at(path, u + 0.02), at(path, u - 0.02)), ds = scale(t, 0.7 / abs(t)), F = inv(z);
            return { xr: [-4, 3.5], yr: [-3.6, 3.6], curves: [{ pts: path, color: 'mut', dash: [4, 4] }, { pts: path.slice(0, upto + 1), color: 'blue', width: 2.6 }],
              arrows: [{ from: z, to: add(z, ds), color: 'ink', label: 'ds' }, { from: z, to: add(z, F), color: 'gold', label: 'F(s)' }],
              marks: [...marksPole([-2]), { re: z.re, im: z.im, kind: '.' }] };
          });
          const right = Fig.plane(ui.plot2, () => {
            const u = s.u / 100, n = chain.length - 1, I = at(chain, u);
            const arrows = Array.from({ length: 24 }, (_, k) => ({ from: chain[k * n / 24], to: at(chain, Math.min(u, (k + 1) / 24)), color: 'gold' })).filter((_, k) => u > k / 24);
            if (s.u === 100 && abs(chain[n]) > 0.01) arrows.push({ from: [0, 0], to: chain[n], color: 'red', label: '缺口', width: 3 });
            return { ...fit(chain), xlabel: '实部', ylabel: '虚部', arrows, marks: [{ re: 0, im: 0, kind: '.', color: 'ink', label: '起点' }, { re: I.re, im: I.im, kind: '.', color: 'gold' }] };
          });
          function refresh() {
            left.redraw(); right.redraw();
            const end = chain[chain.length - 1];
            U.stats(ui.stats, [{ l: '链子现在指向', v: cf(at(chain, s.u / 100), 3) }, { l: '走完一圈的缺口', v: abs(end) > 0.01 ? cf(end, 3) : '0' }]);
          }
          U.chips(ui.chips, [{ k: 'out', label: '没套住' }, { k: 'on', label: '以杆为圆心' }, { k: 'big', label: '大圈套住' }], k => { key = k; chain = chainOf(inv, paths[k]); refresh(); }, key);
          refresh();
        }
      },
      { title: '拖圈、换形状、换函数', lite: { ctl: ['r'], stat: ['圈里的极点', '数值积分'], chip: ['circle', 'square', 'inv'] }, how: ['拖动左图圆心（或用方向键），用滑块改大小，再切换圆和方框。右图链子走完一圈，金圈是按定理直接算出的预测值。两种算法应当落在同一点。',
        '拖圆心、改大小、换成方框。右图链子终点总落在金圈里，金圈是事先算好的答案。'], ui: 'chips / chips2 / ctls / plot + plot2 / stats',
        after: ['1/(s + 2) 只看 −2 是否在圈内。1/s² 在 0 处是二重极点，但缺口为 0。取共轭不解析，结果随形状和大小变。',
          '杆在圈里，缺口就是 j6.283；拖到圈外，缺口变 0。大小和形状怎么改都不管，只看杆在里还是在外。'],
        try: [['选 1/(s + 2)，把圆从套住 −2 拖到套不住，再换成方框。', '缺口只在 j6.283 和 0 之间跳，和大小、形状无关。'],
          ['换成取共轭，半径 1 时比较圆和边长 2 的方框。', '圆给 j6.283，方框给 j8，不一样。']],
        why3: ['围线可以变形', '有些路很难算，换一条好算的路结果相同。', '只要没有极点被跨过，积分值不变。', ['绕树一圈，走大走小都是一圈。', '算反变换时，把路换成方便的大半圆。']],
        init(ui) {
          let shape = 'circle', key = 'inv', center = c(-2, 0);
          const funs = { inv: { f: inv, poles: [[-2, 1]] }, sq: { f: s => div(c(1), mul(s, s)), poles: [[0, 0]] }, conj: { f: conj, poles: [] } };
          const s = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '大小（半径）', min: 0.3, max: 3, step: 0.05, v: 1 }], refresh);
          const inside = p => shape === 'circle' ? Math.hypot(p - center.re, center.im) < s.r : Math.abs(p - center.re) < s.r && Math.abs(center.im) < s.r;
          const dist = p => {
            if (shape === 'circle') return Math.abs(Math.hypot(p - center.re, center.im) - s.r);
            const dx = Math.abs(p - center.re) - s.r, dy = Math.abs(center.im) - s.r;
            return dx < 0 && dy < 0 ? Math.min(-dx, -dy) : Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
          };
          function calc() {
            const fn = funs[key], near = fn.poles.length ? Math.min(...fn.poles.map(p => dist(p[0]))) : 9, bad = near < 0.05, n = near < 0.2 ? 1440 : 360;
            const path = shape === 'circle' ? circle(center, s.r, n) : rect(c(center.re - s.r, center.im - s.r), c(center.re + s.r, center.im + s.r), n / 4);
            const chain = bad ? [] : chainOf(fn.f, path);
            const area = shape === 'circle' ? Math.PI * s.r * s.r : 4 * s.r * s.r;
            const predict = key === 'conj' ? c(0, 2 * area) : c(0, TAU * fn.poles.reduce((a, [p, res]) => a + (inside(p) ? res : 0), 0));
            return { fn, bad, path, chain, predict, count: fn.poles.filter(p => inside(p[0])).length };
          }
          let now = calc();
          const left = Fig.plane(ui.plot, () => ({ xr: [-5, 3], yr: [-4, 4], curves: [{ pts: now.path, color: now.bad ? 'red' : 'blue', arrow: 3 }],
            marks: [...now.fn.poles.map(p => ({ re: p[0], im: 0, kind: 'x' })), { re: center.re, im: center.im, kind: '.', key: 'c', color: 'ink', label: '圆心' }] }),
            (k, z) => { center = c(Math.round(z.re * 100) / 100, Math.round(z.im * 100) / 100); refresh(); });
          const right = Fig.plane(ui.plot2, () => {
            const { chain, predict, bad } = now;
            if (bad) return { xr: [-1, 1], yr: [-1, 1], xlabel: '实部', ylabel: '虚部', marks: [{ re: 0, im: 0, kind: '.', color: 'red', label: '路压在极点上' }] };
            const end = chain[chain.length - 1], thin = chain.filter((_, i) => i % (chain.length > 400 ? 8 : 2) === 0).concat([end]);
            return { ...fit(thin.concat([predict])), xlabel: '实部', ylabel: '虚部', curves: [{ pts: thin, color: 'gold', width: 2.6, arrow: 4 }],
              arrows: abs(end) > 0.01 ? [{ to: end, color: 'red', width: 2 }] : [],
              marks: [{ re: 0, im: 0, kind: '.', color: 'ink', label: '起点' }, { re: end.re, im: end.im, kind: '.', color: 'red' }, { re: predict.re, im: predict.im, kind: 'o', color: 'gold', label: '预测' }] };
          });
          function refresh() {
            now = calc(); left.redraw(); right.redraw();
            const end = now.chain.length ? now.chain[now.chain.length - 1] : null;
            U.stats(ui.stats, now.bad ? [{ l: '提示', v: '路正好压在极点上，这个积分没有定义', cls: 'hot' }] :
              [{ l: '圈里的极点', v: key === 'conj' ? '不解析' : now.count ? $t`${now.count} 个` : '没有' },
                { l: '数值积分', v: abs(end) > 5e-4 ? cf(end, 3) : '0' },
                { l: key === 'conj' ? '面积乘 2j' : '按定理预测', v: abs(now.predict) > 5e-4 ? cf(now.predict, 3) : '0' }]);
          }
          U.chips(ui.chips, [{ k: 'circle', label: '圆' }, { k: 'square', label: '方框' }], k => { shape = k; refresh(); }, shape);
          U.chips(ui.chips2, [{ k: 'inv', label: '1/(s + 2)' }, { k: 'sq', label: '1/s²' }, { k: 'conj', label: '取共轭' }], k => { key = k; refresh(); }, key);
          refresh();
        }
      },
      { title: '为什么偏偏剩 2πj', only: 'hard', how: '取绕 a 的圆 s − a = re^{jθ}，函数换成 (s − a)^n。看右图：n = −1 时每一小步都指向正上方，长度也和半径无关。', ui: 'chips / ctls / plot + plot2 / stats',
        after: '小步 ds = jre^{jθ}dθ，乘上 (s − a)^n 后长度是 r^{n+1}，方向是 (n + 1)θ 再转 90°。只有 n + 1 = 0 时方向不随 θ 转，也不随 r 变。',
        try: [['在 1/(s − a) 上拖半径，看缺口。', '缺口一直是 6.28，半径不起作用。'],
          ['换成 (s − a)^{−2}，走到 360°。', '链子绕回原点，缺口为 0。']],
        why3: ['只有一次分母留下缺口', '不同的项很多，需要知道哪种会算出数。', '绕圈积分时，只有分母一次的那项活下来。', ['在很多项里只挑对结果有用的一项。', '拆分式里绕一圈只留下各一次项的系数。']],
        init(ui) {
          let n = -1;
          const s = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '半径 r', min: 0.5, max: 2, step: 0.05, v: 1.3 }, { k: 'deg', label: '走到角度', min: 0, max: 360, step: 5, v: 135, fmt: v => v + '°' }], refresh);
          const I = phi => n === -1 ? c(0, phi) : scale(sub(polar(1, (n + 1) * phi), c(1)), Math.pow(s.r, n + 1) / (n + 1));
          const left = Fig.plane(ui.plot, () => {
            const th = s.deg * Math.PI / 180, z = polar(s.r, th), ds = polar(0.6, th + Math.PI / 2), dir = polar(0.9, (n + 1) * th + Math.PI / 2);
            return { xr: [-2.8, 2.8], yr: [-2.8, 2.8], xlabel: '实部', ylabel: '虚部', curves: [{ pts: circle(c(0), s.r, 120), color: 'mut', dash: [4, 4] }],
              arrows: [{ to: z, color: 'blue', label: 's − a' }, { from: z, to: add(z, ds), color: 'ink', label: 'ds' }, { from: z, to: add(z, dir), color: 'gold', label: '这步的方向' }],
              marks: [{ re: 0, im: 0, kind: n < 0 ? 'x' : '.', color: n < 0 ? 'red' : 'mut', label: 'a' }] };
          });
          const right = Fig.plane(ui.plot2, () => {
            const th = s.deg * Math.PI / 180, arrows = [];
            for (let k = 0; k < 24 && th > k * TAU / 24 + 1e-9; k++) arrows.push({ from: I(k * TAU / 24), to: I(Math.min(th, (k + 1) * TAU / 24)), color: 'gold' });
            const end = I(th);
            return { xr: [-6, 4.5], yr: [-3.2, 7.2], xlabel: '实部', ylabel: '虚部', arrows, marks: [{ re: 0, im: 0, kind: '.', color: 'ink', label: '起点' }, { re: end.re, im: end.im, kind: '.', color: 'red' }] };
          });
          function refresh() {
            left.redraw(); right.redraw();
            const full = integral(z => Cx.pow(z, n), circle(c(0), s.r, 360));
            U.stats(ui.stats, [stat('这一步的方向', (((n + 1) * s.deg + 90) % 360 + 360) % 360, 0, '°'), stat('长度倍数', Math.pow(s.r, n + 1), 2),
              { l: '走满一圈的数值积分', v: abs(full) > 5e-4 ? cf(full, 3) : '0' }]);
          }
          U.chips(ui.chips, [{ k: '-2', label: '(s − a)^{−2}' }, { k: '-1', label: '1/(s − a)' }, { k: '0', label: '常数 1' }, { k: '1', label: 's − a' }, { k: '2', label: '(s − a)²' }], k => { n = +k; refresh(); }, '-1');
          refresh();
        }
      },
      { title: '留数就是拆分式的系数', only: 'hard', how: '选一个函数和一个极点。小圈积分除以 2πj、盖住因子代入、拆分式里 1/(s − p) 的系数，三种算法要给出同一个数。右图把拆开的各项加回去，和原函数叠合。', ui: 'chips / chips2 / ctls / plot + plot2 / stats',
        after: '4/[s(s + 2)²] = 1/s − 1/(s + 2) − 2/(s + 2)²。在 −2 处留数是 −1，不是 −2：二次分母那一项绕一圈为 0（见上一张图）。',
        try: [['看二重极点的 −2 处，把小圈半径从 0.3 拖到 1.5。', '留数一直读作 −1。'], ['把半径拖过 2。', '小圈把另一个极点也套进去了，读数变成 0：两个留数 1 和 −1 相加。']],
        why3: ['留数', '要在很多项里挑出绕圈后活下来的数。', '用局部信息直接读出系数。', ['把收支里某一项单独挑出来核对。', '主课第 4 章拆部分分式时的系数。']],
        init(ui) {
          let kind = 'single', pole = 0;
          const F = x => kind === 'single' ? 2 / (x * (x + 2)) : 4 / (x * (x + 2) * (x + 2));
          const fc = z => kind === 'single' ? div(c(2), mul(z, add(z, c(2)))) : div(c(4), mul(z, mul(add(z, c(2)), add(z, c(2)))));
          const cover = () => pole === 0 ? (kind === 'single' ? 2 / (0 + 2) : 4 / 4) : (kind === 'single' ? 2 / (-2) : -4 / 4);
          const coef = () => pole === 0 ? 1 : -1;
          const s = U.controls(ui.ctls, ui.id, [{ k: 'rho', label: '小圈半径', min: 0.2, max: 2.4, step: 0.05, v: 0.8 }], refresh);
          const left = Fig.plane(ui.plot, () => ({ xr: [-4.6, 2.6], yr: [-3, 3], curves: [{ pts: circle(c(pole), s.rho, 180), color: 'gold', arrow: 2 }],
            marks: [{ re: 0, im: 0, kind: 'x', label: '0' }, { re: -2, im: 0, kind: 'x', label: kind === 'single' ? '−2' : '−2（二重）' }] }));
          const terms = () => kind === 'single' ? [x => 1 / x, x => -1 / (x + 2)] : [x => 1 / x, x => -1 / (x + 2), x => -2 / ((x + 2) * (x + 2))];
          const curve = fn => values(2, x => Math.abs(x) < 0.05 || Math.abs(x + 2) < 0.05 ? NaN : fn(x), 600, -4);
          const right = Fig.plot(ui.plot2, () => ({ xr: [-4, 2], yr: [-6, 6], xlabel: 's（实轴上）', ylabel: 'F(s)', traces: [
            { points: curve(F) }, { points: curve(x => terms().reduce((a, t) => a + t(x), 0)), color: 'ink', dash: [5, 5] },
            { points: curve(terms()[pole === 0 ? 0 : 1]), color: 'gold' }] }));
          function refresh() {
            left.redraw(); right.redraw();
            const near = Math.abs(2 - s.rho) < 0.05;
            const num = near ? null : div(integral(fc, circle(c(pole), s.rho, 720)), c(0, TAU));
            U.stats(ui.stats, [{ l: '小圈积分除以 2πj', v: near ? '压在另一个极点上' : cf(num, 3) }, stat('盖住因子代入', cover(), 3), stat('拆分式系数', coef(), 3)]);
          }
          U.chips(ui.chips, [{ k: 'single', label: '2/[s(s + 2)]' }, { k: 'double', label: '4/[s(s + 2)²]' }], k => { kind = k; refresh(); }, 'single');
          U.chips(ui.chips2, [{ k: '0', label: '极点 0' }, { k: '-2', label: '极点 −2' }], k => { pole = +k; refresh(); }, '0');
          refresh();
        }
      },
      { title: '用留数把象函数变回时间', only: 'hard', how: 'F(s) = 1/[s(0.5s + 1)] 乘上 e^{st} 再绕圈，除以 2πj。圈住两个极点，应得到指针电机的阶跃响应 1 − e^{−2t}。右图实线是绕圈数值积分，虚线是闭式。', ui: 'chips / ctls / plot + plot2 / stats',
        after: 't = 0.5 时：圈住两个得 0.6321，只圈 0 得 1，只圈 −2 得 −0.3679。只圈一部分，得到的是其中一个分量。为什么绕一个大圈就行，留到第 6 章。',
        try: [['依次选三种圈，停在 t = 0.5。', '结果是 0.632、1、−0.368，前两个分量相加就是第一个。']],
        why3: ['用留数算反变换', '不想查表时，仍要能从象函数算回时间曲线。', '把各极点的留数加起来，每个时刻直接得到函数值。', ['推算起步后车速随时间变化。', '从电机象函数算出 0.5 s 时的转速。']],
        init(ui) {
          const sets = { both: { o: c(0), r: 3, exact: t => -Math.expm1(-2 * t) }, zero: { o: c(0), r: 1, exact: () => 1 }, two: { o: c(-2), r: 1, exact: t => -Math.exp(-2 * t) } };
          let key = 'both', curve = [];
          const value = (k, t) => div(integral(z => div(scale(exp(scale(z, t)), 2), mul(z, add(z, c(2)))), circle(sets[k].o, sets[k].r, 480)), c(0, TAU)).re;
          const rebuild = () => { curve = values(3, t => value(key, t), 60); };
          rebuild();
          const s = U.controls(ui.ctls, ui.id, [{ k: 't', label: '时刻 t / s', min: 0, max: 3, step: 0.05, v: 0.5 }], refresh);
          const left = Fig.plane(ui.plot, () => ({ xr: [-4, 3], yr: [-3.5, 3.5], curves: [{ pts: circle(sets[key].o, sets[key].r, 180), color: 'gold', arrow: 3 }],
            marks: [{ re: 0, im: 0, kind: 'x', label: '0' }, { re: -2, im: 0, kind: 'x', label: '−2' }] }));
          const right = Fig.plot(ui.plot2, () => ({ xr: [0, 3], yr: [-1.15, 1.15], ylabel: 'f(t)', traces: [
            { points: curve, color: 'gold' }, { points: values(3, sets[key].exact, 60), color: 'ink', dash: [5, 5] }], marks: [{ x: s.t, y: value(key, s.t), color: 'red' }] }));
          function refresh() {
            left.redraw(); right.redraw();
            U.stats(ui.stats, [stat('绕圈积分除以 2πj', value(key, s.t), 4), stat('闭式在同一时刻', sets[key].exact(s.t), 4)]);
          }
          U.chips(ui.chips, [{ k: 'both', label: '两个都圈住' }, { k: 'zero', label: '只圈 0' }, { k: 'two', label: '只圈 −2' }], k => { key = k; rebuild(); refresh(); }, key);
          refresh();
        }
      }
    ],
    derive: [
      ['① 圈里解析时为什么是零：', '把圈里切成很多小方格，相邻格的公共边来回走两次，互相抵消，只剩外圈。小格里解析函数近似为“一个常数加上一个转和伸”（第 2 章），常数项和一次项绕小格一圈都是零，余下的误差比格子面积还小。格子越切越细，总和趋于零。'],
      ['② 1/(s − a) 为什么剩 2πj：', '令 s = a + re^{jθ}，则 ds = jre^{jθ}dθ。<span class="f">∮ds/(s − a) = ∫_{0}^{2π} j dθ = 2πj</span>半径在分子分母里约掉了。'],
      ['③ 别的次方为什么不留：', '同样代入，(s − a)^n ds = jr^{n+1}e^{j(n+1)θ}dθ。n ≠ −1 时指数里的角度走整数圈，积分为 0。'],
      ['④ 为什么路可以变形：', '两条路之间没有极点时，从一条走过去再从另一条走回来，围住的区域解析，积分为零，所以两条路的积分相等。'],
      ['⑤ 留数等于系数：', '在极点附近写 F = A/(s − p) + 其余部分，其余部分在小圈内解析，积分为零，只剩 2πjA。于是 <span class="f">A = lim_{s→p} (s − p)F(s)</span>'],
      ['⑥ 二重极点：', '(s − p)²F = B + A(s − p) + … ，对它求导再代 p 就得 A；B/(s − p)² 绕一圈为零。'],
      ['⑦ 取共轭为什么不行：', '小格抵消靠的是“每个小格绕一圈为零”。取共轭时，边长 h 的小格绕一圈得 j2h²，和面积成正比，h = 0.1 时是 j0.02。格子越切越细，个数按 1/h² 增加，总和始终是两倍面积再乘 j。所以半径 1 的圆给 j6.283，边长 2 的方框给 j8。'],
      ['⑧ 路压在极点上会怎样：', '这时积分没有定义。如果在穿过极点处两边对称地挖掉一小段，再让它趋于零（柯西主值），1/(s + 2) 得 jπ，正好是 2πj 的一半。圆心 −1、半径 1 的圆两边各挖 0.01 rad，数值是 j3.1316。挖得不对称，结果就跟着变。'],
      ['⑨ 怎样独立验算留数：', '绕一个半径 R 很大的圆。分母次数比分子高 2 次以上时，|F| 按 1/R² 减小，路长只按 R 增长，积分趋于 0，所以全部留数之和是 0：4/[s(s + 2)²] 的留数 1 和 −1 正好抵消。只高 1 次时，和等于 |s| 很大时 sF(s) 的值，1/(s + 2) + 0.5/s 给 1.5。这个和就是 f(0)，与初值定理一致。']
    ],
    ex: { t: '带二重极点的时间曲线', stem: 'F(s) = 4/[s(s + 2)²]。圈住全部极点，求 f(t) = (1/2πj)∮F(s)e^{st}ds，并算 t = 1 时的值。',
      fig: el => Ctl.plot(el, () => ({ xr: [0, 4], yr: [0, 1.05], ylabel: 'f(t)', traces: [{ points: values(4, t => 1 - (1 + 2 * t) * Math.exp(-2 * t)) }] })),
      sol: ['极点在 0（单）和 −2（二重）。分别算留数，再相加。',
        '0 处：盖住 s 代入 s = 0：4e^{0}/(0 + 2)² = 1。',
        '−2 处：先乘 (s + 2)² 得 4e^{st}/s，对 s 求导得 4e^{st}(ts − 1)/s²，代 s = −2 得 −(1 + 2t)e^{−2t}。',
        '相加：f(t) = 1 − (1 + 2t)e^{−2t}。t = 1 时 1 − 3e^{−2}，约 0.5940。'],
      end: '检查 t = 0：1 − 1 = 0，和分母次数比分子高三次相符。' },
    mis: [
      ['路走回起点了，积分一定是零', ['路回到起点，但接出的链子不一定回到起点。圈里有非零留数时就差一截。', '脚下回到原处，链子不一定回到原处。圈里有杆子，就差一截。']],
      ['圈越大，积分越大', ['只要没有新的极点被套进来，圈大小不改变结果。', '圈画大画小，缺口一样长。只有套进新的帐篷杆，才会变。']],
      ['留数就是极点处的函数值', '极点处函数值趋于无穷大。留数是乘掉 (s − p) 之后剩下的有限系数。', 'hard'],
      ['任何函数都能这样绕', '取共轭不解析，圈里没有极点积分也不为零，而且随圈的形状变。圆和方框给出不同的数。', 'hard']
    ],
    flow: [['沿路接箭头', '∮F(s)ds', '一步一支小箭头', '∮F ds'], ['圈里没极点', '解析区域上积分为零', '链子回到起点', '0'], ['套住极点', '留下 2πj 乘留数之和', '剩一截缺口', '2πj·ΣRes'], ['变回时间', 'F(s)e^{st} 的留数和是 f(t)', '缺口除以 2πj 就是那一刻的值', 'f(t) = ΣRes']],
    refs: { cn: '复变函数课叫柯西积分定理、留数定理；自动控制原理里求拉普拉斯反变换时常说“留数法”。', de: 'Funktionentheorie 里叫 Integralsatz von Cauchy 和 Residuensatz；Systemtheorie 用它做 Laplace-Rücktransformation。', en: 'Complex analysis 里叫 Cauchy’s integral theorem 和 residue theorem；signals 课程用 residues 做 inverse Laplace 和 inverse z-transform。',
      diff: '本课用 j 表示虚数单位，数学书写 i。闭合路一律按逆时针为正；德文把留数记作 Res 或 Residuum。' },
    link: [['控制入门：拉普拉斯变换', '../控制入门/index.html#ch4'], ['控制入门：复数和 s', '../控制入门/index.html#ch3']],
    key: [['积分就是小箭头首尾接起来', 'w0'], ['套住极点才剩缺口，和路的形状无关', 'w1'], ['留数相加就是时间曲线', 'w4']],
    sum: '绕一圈的积分只看圈里的极点：每个极点贡献 2πj 乘它的留数；F(s)e^{st} 的留数和就是时间曲线。',
    sumS: '走一圈接小箭头：没套住杆回到起点，套住杆留下固定的缺口。',
    cheat: [['∮F ds = 2πj·ΣRes', '逆时针，圈里的极点'], ['Res = lim (s − p)F(s)', '单极点'], ['d/ds[(s − p)²F]', '二重极点的留数，代 s = p'], ['f(t) = ΣRes F e^{st}', 't 大于 0，极点全圈住']],
    quiz: [
      quiz(['圈里没有任何极点时，∮F(s)ds 等于多少？', '圈里没有极点，走一圈把小箭头全接起来，得到多少？'], ['0', '2πj', '圈的周长'], 0, ['函数解析，链子闭合。', '链子正好回到起点，缺口是 0。']),
      quiz(['绕套住 a 的圈一圈算 1/(s − a)。半径从 1 改成 3，结果？', '圈套着杆子。把圆的半径从 1 改成 3，缺口怎么变？'], ['变成 3 倍', '不变，仍是 2πj', '变成三分之一'], 1, ['长度和角度在分子分母里约掉了。', '每步长了 3 倍，函数值只剩三分之一，抵掉了。']),
      { ...quiz('F(s) = 3/(s + 4) 在 −4 处的留数是？', ['3', '−4', '3/4'], 0, '乘上 (s + 4) 只剩 3。'), hard: true },
      { ...quiz('F(s) = 2/[s(s + 2)]，只套住 −2，(1/2πj)∮F e^{st}ds 得到？', ['1', '−e^{−2t}', '1 − e^{−2t}'], 1, '只有 −2 处的留数。'), hard: true },
      { ...quiz('F(s) = (3s + 2)/[s(s + 2)]。绕半径 100 的大圆一圈，∮F ds 是多少？', ['2πj × 3，约 j18.85', '0', '2πj，约 j6.283'], 0, '两个留数是 1 和 2，和为 3。它也等于 |s| 很大时 sF(s) 的值。'), hard: true }
    ]
  });
})();
