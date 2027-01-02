/* 第 3 章：化简与卡诺图。引入问题：三人表决电路能省掉多少门。 */
(function () {
  const PI = Math.PI, GR = [0, 1, 3, 2], W0 = 12, H0 = 6;
  const EX = [0, 1, 2, 5, 8, 9, 10];
  const ON = i => EX.includes(i);
  const at = i => ({ r: GR.indexOf(i >> 2), c: GR.indexOf(i & 3) });

  /* ---------- 3D：把卡诺图卷成圆环面，看哪些格子本来就相邻 ---------- */
  M3D.story('kv', {
    title: '卡诺图的边其实是连着的',
    wide: 1.6, cam: { target: [-0.55, 0.1, 0], r: 15.6, th: 0, ph: 0.08 },
    steps: [
      { t: '16 种输入摆成 4×4', q: '4 个变量的真值表有 16 行，为什么要摆成方格？', qs: '16 种开关组合，怎么摆才好找规律？',
        hard: '<p>行写 AB，列写 CD，每格对应一个最小项：格子里的大数字是输出值，下面是最小项编号和 ABCD。注意行列的顺序是 <b>00、01、11、10</b>，不是按二进制大小排。深色格子是本章例题里输出为 1 的项。</p>',
        soft: '<p>把 16 种开关组合摆成一张棋盘，每一格记下灯亮不亮。</p><p>涂色的是亮的格子。</p>',
        k: '卡诺图就是换了排法的真值表。',
        yt: '卡诺图', y: { w: '代数化简要靠眼力找"能合并的两项"，容易漏。', d: '把能合并的项摆成邻居，一眼就能看出来。', u: '日常：几个条件决定一件事时，画格子比列式子清楚。工厂：改造继电器逻辑时手工化简 3–4 个变量。' } },
      { t: '邻居只差一位', q: '黄色格子和它上下左右的格子有什么关系？',
        hard: '<p>黄色是 m5（0101）。四个邻居 0100、0001、0111、1101 都只和它差一位。两个只差一个变量的最小项可以合并，消掉那个变量：!{A}·B·!{C}·D + !{A}·!{B}·!{C}·D = !{A}·!{C}·D。行列按 00 01 11 10 排，就是为了保证这一点。</p>',
        soft: '<p>从黄格子往上下左右走一步，四个开关里只有一个变了。</p><p>两个邻居都亮，这个开关就说了不算，可以不接。</p>',
        k: '几何上相邻 ＝ 只差一个变量 ＝ 可以合并。' },
      { t: '上下两边连起来', q: '最上一行和最下一行算不算邻居？',
        g: { q: '最上面一行是 AB=00，最下面一行是 AB=10。它们算相邻吗？', o: ['不算，隔得最远', '算，只差 A 这一位', '只有四个角算'], a: 1, why: '00 和 10 只有 A 不同。纸上画得远，是因为纸是平的。' },
        hard: '<p>把图纸上下卷起来，最后一行就贴到了第一行上。黄色的 m0（0000）和蓝色的 m8（1000）紧挨着。行的编码 00 → 01 → 11 → 10 → 00 首尾相接，每一步都只变一位。</p>',
        soft: '<p>把棋盘卷成一个纸筒，头尾就碰上了。碰上的两格也只差一个开关。</p>',
        k: '上下边是同一条缝。', cam: { target: [0, 0, -0.9], r: 14.5, th: 0.55, ph: 0.3 } },
      { t: '左右两边也连起来：圆环', q: '左右两列呢？',
        hard: '<p>纸筒再首尾相接，成为一个圆环面。列的编码同样是循环的：黄色 m0（CD=00）和蓝色 m2（CD=10）只差 C。整张图<b>没有边界</b>：任何一格都恰好有 4 个邻居。</p>',
        soft: '<p>把纸筒两头也接上，变成一个甜甜圈。现在哪一格都不在边上，每格都有四个邻居。</p>',
        k: '卡诺图其实画在一个圆环面上。', cam: { target: [0, 0, -1.9], r: 13.5, th: 0, ph: 0.85 } },
      { t: '四个角其实是一块', q: '图上分在四个角的格子，能圈成一个圈吗？',
        hard: '<p>圆环面上没有哪条缝是特别的。换一处剪开再摊平（整张图上下、左右各循环移两格），原来分在四个角的 m0、m2、m8、m10 就拼成了正中间的一个 2×2 方块。四项里 A 和 C 各种取值都有，只有 B=0、D=0 保持不变，所以这一块就是 <b>!{B}·!{D}</b>。行列标号也跟着移了。</p>',
        soft: '<p>把甜甜圈换一个地方剪开，再摊平。原来躲在四个角的格子凑到了正中间，是一个整整齐齐的"田"字。</p>',
        k: '四个角可以圈在一起。',
        mis: '"圈只能画在图的内部。"跨过边界的圈是合法的，而且常常是最大的那个。' },
      { t: '摊平，画圈', q: '整个函数最少用几个圈盖住全部的 1？',
        hard: '<p>摊回平面。输出为 1 的是 m0、1、2、5、8、9、10。三个圈就能盖全：拖滑块逐个看。圈越大，这一项里的变量越少；圈越少，项越少。结果 Y = !{B}·!{D} + !{B}·!{C} + !{A}·!{C}·D。</p>',
        soft: '<p>再摊平，用最少、最大的框把涂色格子全罩住。</p><p>一共三个框，拖滑块看看。</p>',
        k: '圈要尽量大、尽量少，可以重叠。',
        ctl: [{ k: 'g', label: '看第几个圈', min: 1, max: 3, step: 1, v: 1, fmt: v => $t`第 ${v} 个` }] }
    ],
    build(W, P) {
      const T = W.T, group = new T.Group(); W.scene.add(group);
      const GRP = [{ m: 5, v: 0 }, { m: 6, v: 0 }, { m: 11, v: 1 }];     /* !B·!D、!B·!C、!A·!C·D */
      const PAL = { hard: { bg: '#232c4a', one: '#3f5a9c', fg: '#eef2ff', one1: '#ffd166', mut: '#9aa7c9', y: '#ffd166', b: '#3aa0ff', yfg: '#1b2238' }, soft: { bg: '#efe6d6', one: '#bfe0f7', fg: '#3a3428', one1: '#0f5fae', mut: '#7a7266', y: '#ffb443', b: '#2f8fe8', yfg: '#2a2418' } };
      const N = 8, cells = [...Array(16)].map((_, i) => {
        const cv = document.createElement('canvas'); cv.width = 384; cv.height = 192;
        const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
        const geo = new T.PlaneGeometry(1, 1, N, N), mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }));
        mesh.frustumCulled = false; group.add(mesh);
        return { i, cv, tex, geo, ...at(i) };
      });
      let step = 0, skin = 'hard', a = 0, b = 0, du = 0, dv = 0, sh = 0, shown = '';   /* sh = 1：换一处剪开，花纹上下左右各移两格 */
      const paintKey = () => [step, skin, step === 5 ? Math.round(P.g || 1) : 0].join('|');
      function paint() {
        const C = PAL[skin], gi = Math.round(P.g || 1) - 1;
        cells.forEach(c => {
          const x = c.cv.getContext('2d'), i = c.i, one = ON(i);
          let bg = one ? C.one : C.bg, fg = C.fg;
          const mark = col => { bg = col; fg = C.yfg; };
          if (step === 1) { if (i === 5) mark(C.y); else if ([1, 4, 7, 13].includes(i)) mark(C.b); }
          if (step === 2) { if (i === 0) mark(C.y); else if (i === 8) mark(C.b); }
          if (step === 3) { if (i === 0) mark(C.y); else if (i === 2) mark(C.b); }
          if (step === 4 && [0, 2, 8, 10].includes(i)) mark(C.y);
          if (step === 5) { const t = GRP[gi]; if ((i & t.m) === t.v) mark(C.y); }
          x.fillStyle = bg; x.fillRect(0, 0, 384, 192);
          x.strokeStyle = C.mut; x.lineWidth = 3; x.strokeRect(2, 2, 380, 188);
          x.textBaseline = 'middle';
          x.fillStyle = one && fg === C.fg ? C.one1 : fg; x.font = '800 112px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText(one ? '1' : '0', 104, 100);
          x.fillStyle = fg; x.textAlign = 'left'; x.font = '700 52px system-ui, sans-serif'; x.fillText('m' + i, 198, 66); x.font = '500 46px system-ui, sans-serif'; x.fillText(i.toString(2).padStart(4, '0'), 198, 134);
          c.tex.needsUpdate = true;
        });
        shown = paintKey();
      }
      /* u 从左到右 0…1，v 从上到下 0…1。a：上下卷成筒；b：筒再左右接成环；du、dv：花纹沿两个方向转动（单位：半圈），把接缝转到看得见的地方 */
      function place(u, v, out) {
        const s = (0.5 - v) * H0; let y = s, z = 0;
        if (a > 0.001) { const rho = H0 / (2 * PI * a), th = s / rho + PI * dv * a * a; y = rho * Math.sin(th); z = rho * (Math.cos(th) - 1); }
        let x = (u - 0.5) * W0;
        if (b > 0.001) {
          const zc = z + a * H0 / (2 * PI), R = W0 / (2 * PI * b), t = (u - 0.5) * W0 / R + PI * du * b * b, sn = Math.sin(t), cs = Math.cos(t);
          return out.set(R * sn + sn * zc, y, R * cs - R + cs * zc);
        }
        return out.set(x, y, z);
      }
      const tmp = new T.Vector3();
      function shape() {
        cells.forEach(c => {
          const pos = c.geo.attributes.position; let k = 0;
          for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++, k++) {
            place(((c.c + 2 * sh) % 4 + 0.008 + i / N * 0.984) / 4, ((c.r + 2 * sh) % 4 + 0.012 + j / N * 0.976) / 4, tmp);
            pos.setXYZ(k, tmp.x, tmp.y, tmp.z);
          }
          pos.needsUpdate = true;
        });
      }
      const goal = () => [{ a: 0, b: 0, du: 0, dv: 0 }, { a: 0, b: 0, du: 0, dv: 0 }, { a: 1, b: 0, du: 0, dv: 1 }, { a: 1, b: 1, du: 1, dv: -0.5 }, { a: 0, b: 0, du: 0, dv: 0 }, { a: 0, b: 0, du: 0, dv: 0 }][step];
      function labels() {
        const flat = a + b < 0.04;
        for (let k = 0; k < 4; k++) {
          const code = GR[(k + 2 * sh) % 4].toString(2).padStart(2, '0'), r = W.label('r' + k, 'AB=' + code, [-W0 / 2 - 0.85, H0 / 2 - (k + 0.5) * H0 / 4, 0], 'dim'), c = W.label('c' + k, 'CD=' + code, [-W0 / 2 + (k + 0.5) * W0 / 4, H0 / 2 + 0.4, 0], 'dim');
          [W.labels['r' + k], W.labels['c' + k]].forEach(l => { if (l) l.on = flat; });
        }
      }
      return {
        step(i) {
          step = i;
          const want = i === 4 ? 1 : 0;       /* 在圆环面上，移两格等于两个方向各转半圈：同时改 du、dv，画面不跳 */
          if (want !== sh) { sh = want; du += want ? -1 : 1; dv += want ? -1 : 1; shape(); }
          paint(); labels(); if (App.reduced) { ({ a, b, du, dv } = goal()); shape(); }
        },
        update(dt) {
          const g = goal(), l0 = W.labels.r0;
          /* 暂停时直接到目标形状；"先猜再看"还没猜时不动，免得提前露答案 */
          if (dt === 0 && !(l0 && l0.el.closest('.guessing'))) ({ a, b, du, dv } = g);
          const move = (x, to) => x < to ? Math.min(to, x + dt * 0.8) : Math.max(to, x - dt * 0.8);
          a = move(a, g.a); b = a >= 0.999 || g.b === 0 ? move(b, g.b) : b; du = move(du, g.du); dv = move(dv, g.dv);
          if (paintKey() !== shown) paint();
          shape(); labels();
          const t = GRP[Math.round(P.g || 1) - 1];
          const rows = [null, [['黄格', 'm5 = 0101'], ['邻居', 'm1 m4 m7 m13']], [['黄格', 'm0 = 0000'], ['蓝格', 'm8 = 1000'], ['只差', 'A']], [['黄格', 'm0 = 0000'], ['蓝格', 'm2 = 0010'], ['只差', 'C']], [['四个角', 'm0 m2 m8 m10'], ['不变的', 'B=0, D=0']], [['这个圈', KIT.sub(KMap.text(['A', 'B', 'C', 'D'], t))], ['盖住', KMap.cells(4, t).map(i => 'm' + i).join(' ')]]][step];
          W.hud(rows ? M3D.rows(skin === 'soft' && step === 5 ? rows.slice(1) : rows) : M3D.rows([['输出为 1', 'm0 1 2 5 8 9 10']]));   /* 软核不显示式子 */
        },
        skin(m) { skin = m; paint(); }
      };
    }
  });

  /* ---------- 正文 ---------- */
  (window.SOFTSTAT = window.SOFTSTAT || {}).ch3 = { '最简与或式': '最短说法（列亮的情况）', '最简或与式': '最短说法（排除灭的情况）', '圈了几格': '框住几格', '判定': '这个框行不行', '圈的个数': '用了几个框', '变量出现次数': '一共要接几根线', '不能再扩大的圈（质蕴涵项）': '能画的最大框有几个', '其中少不了的（必要的）': '非用不可的框', '输出 Y': '灯亮不亮', '门的总数': '用几个零件', '用到的门': '零件种类' };
  const V3 = ['A', 'B', 'C'], V4 = ['A', 'B', 'C', 'D'];
  const vals = (n, ones, dc) => [...Array(1 << n)].map((_, i) => ones.includes(i) ? 1 : (dc || []).includes(i) ? 'x' : 0);
  const SEG7 = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
  const segVals = s => [...Array(16)].map((_, i) => i > 9 ? 'x' : SEG7[i].includes(s) ? 1 : 0);

  /* 七段译码器：硬核是进阶图；软核用同一套程序再放一份浅的 */
  const SEG_W = { title: '无关项：七段译码器少接很多线', adv: true, ui: 'chips / tbl / sch / take',
        how: ['输入是 8421 BCD 码（D 为最高位），输出点亮数码管的某一段。1010–1111 这 6 种输入正常情况下不会出现，记作 ×，化简时想当 1 就当 1。选一段看它的卡诺图，拨下面的开关看整个数码管。', '数字只有 0 到 9，另外 6 种开关组合用不上。用不上的格子，想圈进去就圈进去，框能画得更大。'],
        ana: '永远没人住的房间，刷不刷漆随你，怎么方便怎么来。',
        guess: { q: '按这样化简好的电路，万一输入了 1010（十进制 10），数码管会怎样？', o: ['保持全灭', '显示一个奇怪的图案', '电路烧坏'], a: 1, why: '化简时已经随意决定了 × 格的取值，电路对这些输入仍然有输出，只是不保证有意义。需要全灭就不能当无关项处理。' },
        try: [['把开关拨成 0000 到 1001 逐个看。', '显示 0 到 9，和要求完全一致。'], ['拨成 1010。', '出现一个不是数字的图案。']],
        why3: ['无关项', ['有些输入组合在系统里根本不会发生，为它们浪费门不值得。', '有些情况永远不会出现，不必为它操心。'], ['借助 × 把圈画大，进一步减少项数。', '让话更短。'], ['时钟只显示 0–59，不用考虑"第 73 分钟"。', '带自检的安全系统里不能随便当无关项：传感器坏了恰恰会给出"不可能"的组合。']],
        init(ui) {
          const names = ['D', 'C', 'B', 'A'], mins = {}; 'abcdefg'.split('').forEach(s => mins[s] = KMap.minimize(4, segVals(s)).terms);
          let seg = 'a';
          const K = KMap(ui.tbl, { vars: names, vals: segVals('a') });
          U.chips(ui.chips, 'abcdefg'.split('').map(s => ({ k: s, label: s })), k => { seg = k; go(); }, 'a');
          const bx = { id: 'u', k: 'BOX', at: [9, 1], w: 6, name: '译码', l: ['', 'D', '', 'C', '', 'B', '', 'A'], r: 'abcdefg'.split(''),
            f: i => { const n = (i.D === 1 ? 8 : 0) + (i.C === 1 ? 4 : 0) + (i.B === 1 ? 2 : 0) + (i.A === 1 ? 1 : 0), o = {}; for (const s in mins) o[s] = mins[s].some(t => KMap.covers(t, n)) ? 1 : 0; return o; } };
          const S = Sch(ui.sch, { w: 24, h: 11, alt: 'BCD 到七段译码器', wires: ['D', 'C', 'B', 'A'].map((n, i) => [[3, 3 + 2 * i], [8, 3 + 2 * i]]).concat('abcdefg'.split('').map((s, i) => [[16, 2 + i], [17, 2 + i]])),
            parts: ['D', 'C', 'B', 'A'].map((n, i) => ({ id: n, k: 'IN', at: [3, 3 + 2 * i], l: n, v: [0, 0, 1, 0][i] })).concat([bx, { id: 'hex', k: 'SEG', at: [17, 1] }]) });
          function go() {
            const n = S.q('D') * 8 + S.q('C') * 4 + S.q('B') * 2 + S.q('A');
            K.set(segVals(seg)); K.sel([n]); K.groups(mins[seg].map((t, i) => ({ m: t.m, v: t.v, c: i })));
            ui.take.innerHTML = KIT.sub(`<span class="hard"><b>${seg}</b> = ${KMap.expr(names, mins[seg])}<br></span>` + (n <= 9 ? $t`当前输入 ${SD.bin(n, 4)}，显示数字 ${n}。` : $t`当前输入 ${SD.bin(n, 4)} 属于无关项，显示的图案没有意义。`));
          }
          S.on = go; go();
        } };

  Course.chapter({
    id: 'ch3', n: 3, lite: true, t: '化简与卡诺图', nav: '卡诺图', de: 'Minimierung und KV-Diagramm', s: '用一张图把表达式变到最短', pre: ['ch2'],
    h: '卡诺图：把"能合并的项"摆成邻居',
    lede: ['从真值表直接写出的表达式是对的，但通常很啰嗦：每个输出 1 都占一个与项。化简就是反复用 X·Y + X·!{Y} = X 合并只差一个变量的项。卡诺图（德国叫 KV-Diagramm）把真值表重新排版，使这样的两项在图上正好相邻。', '照着表格直接接线，门会用很多。把能"合并着说"的情况摆在一起，画几个框，就能把话说短、把电路做小。'],
    open: {
      q: '三个评委各按一个按钮，至少两人同意才亮灯。照着真值表直接接线要 3 个非门、4 个三输入与门、1 个四输入或门。最多能省到什么程度？',
      o: ['省不了多少，每种情况都得单独认', '3 个两输入与门加 1 个或门就够了', '一个异或门就够了'], a: 1,
      ans: ['Y = A·B + B·C + A·C：3 个两输入与门加 1 个三输入或门，非门一个都不需要。把三个与门和或门全换成与非门，4 个与非门即可。原式里的 A·B·C 这一项被三个圈同时用了三次，这是允许的。', '只要三个两两组合：A 和 B、B 和 C、A 和 C，有一对同意就亮。"谁不同意"根本不用检查，所以非门全省了。'],
      can: ['怎样从真值表直接写出表达式。', '卡诺图上的圈为什么必须是 1、2、4、8 格，可以跨过边界。', '"这种输入永远不会出现"怎样帮你进一步省门。']
    },
    kp: ['最小项与最大项', '标准式 DNF / KNF', '卡诺图化简', '无关项', '与非–与非实现'],
    link: [['《LE-EA》：门极驱动前的联锁逻辑也要化简', '../电力电子与电气传动入门/index.html']],
    story: 'kv',
    intu: {
      p: [['<b>最小项</b>是包含全部变量的与项，只在一种输入下为 1；把输出为 1 的各行最小项相或，就得到标准与或式（DNF）。<b>最大项</b>是包含全部变量的或项，只在一种输入下为 0；把输出为 0 的各行最大项相与，得到标准或与式（KNF）。两者描述同一个函数。', '两种情况只差一个开关，灯却都亮：说明这个开关在这里说了不算，可以不接它。'],
        ['合并的依据只有一条：两项里其余变量相同、只有一个变量一正一反，那个变量就可以消掉。合并 2^{k} 个相邻的 1，消掉 k 个变量。', '卡诺图就是把只差一个开关的情况摆成邻居。画框盖住亮的格子，框越大，要提的开关越少，线就越省。']],
      why3: ['化简', ['直接照真值表接线，门又多又慢，还费电。', '照抄表格太啰嗦，浪费零件。'], ['找到与项数和变量数都最少的等价表达式。', '把话说到最短。'], ['"周一下雨带伞、周一不下雨也带伞"就是"周一带伞"。', 'PLC 程序里化简联锁条件，扫描更快，现场查线也容易。']]
    },
    eq: [
      ['Y = Σm(i, …)', '与或式写法：列出输出为 1 的最小项编号'],
      ['Y = ΠM(j, …)', '或与式写法：列出输出为 0 的最大项编号，与 Σm 的编号互补'],
      ['M_i = !{m_i}', '同一编号的最大项是最小项取反'],
      ['X·Y + X·!{Y} = X', '合并律：卡诺图上的一个圈'],
      ['A·B + C·D = <span class="ov">!{A·B}·!{C·D}</span>', '两次取反：与或式可以原样换成与非–与非']
    ],
    ana: { p: ['卡诺图像一张"楼层平面图"：每个房间是一种开关组合，隔壁房间只有一个开关不同。'], rows: [['一个格子', '一种开关组合'], ['格子里的 1', '这种组合下灯要亮'], ['一个圈', '一句能盖住好几种情况的短话'], ['× （无关项）', '永远不会有人住的房间，划进哪个圈都行']] },
    w: [
      { title: '真值表直接写出两种标准式', only: 'hard', ui: 'chips / tbl / take',
        how: ['点最后一列改输出。下面实时写出标准与或式和标准或与式。', '点最后一列，决定哪些情况要亮灯。下面两种说法会跟着变。'],
        ana: '一种是把亮灯的情况一条条报出来，另一种是把灭灯的情况一条条排除掉。',
        guess: { q: '输出有 5 行是 1、3 行是 0。哪种写法项数少？', o: ['与或式', '或与式', '一样'], a: 1, why: '与或式每个 1 一项（5 项），或与式每个 0 一项（3 项）。1 多时从 0 入手更省。' },
        try: [['选"表决"预设。', '与或式 4 项，编号 3、5、6、7；或与式 4 项，编号 0、1、2、4。两组编号正好互补。'], ['把所有行都点成 1。', '与或式有 8 项，或与式一项都没有：函数恒为 1。']],
        why3: ['标准式', ['需要一种不靠灵感、照表就能写出式子的办法。', '不想猜式子，想照表直接写。'], ['任何真值表都能机械地写成表达式，再交给化简。', '有表就一定写得出电路。'], ['点菜单上打勾的组合逐条抄下来。', '可编程逻辑器件内部的"与阵列 + 或阵列"正是按与或式组织的。']],
        init(ui) {
          let y = [0, 0, 0, 1, 0, 1, 1, 1];
          const set = U.chips(ui.chips, [{ k: 'maj', label: '表决' }, { k: 'xor', label: '奇数个 1' }, { k: 'zero', label: '全 0' }], k => { y = k === 'maj' ? [0, 0, 0, 1, 0, 1, 1, 1] : k === 'xor' ? [0, 1, 1, 0, 1, 0, 0, 1] : Array(8).fill(0); go(); }, 'maj');
          ui.tbl.innerHTML = `<div class="scroll"><table class="tt1 pick"><thead><tr><th>i</th><th>A</th><th>B</th><th>C</th><th class="o">Y</th></tr></thead><tbody>${[...Array(8)].map((_, i) => `<tr data-i="${i}" tabindex="0"><td>${i}</td><td>${i >> 2 & 1}</td><td>${i >> 1 & 1}</td><td>${i & 1}</td><td class="o"></td></tr>`).join('')}</tbody></table></div>`;
          const hit = e => { const r = e.target.closest('tr[data-i]'); if (!r) return; y[+r.dataset.i] ^= 1; set(''); go(); };
          ui.tbl.addEventListener('click', hit);
          ui.tbl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(e); } });
          function go() {
            ui.tbl.querySelectorAll('tbody tr').forEach((r, i) => { r.lastElementChild.textContent = y[i]; r.lastElementChild.classList.toggle('hi', !!y[i]); });
            const ones = [], zeros = []; y.forEach((v, i) => (v ? ones : zeros).push(i));
            const dnf = ones.map(i => KMap.text(V3, { m: 7, v: i })).join(' + '), knf = zeros.map(i => KMap.text(V3, { m: 7, v: i }, true)).join('·');
            ui.take.innerHTML = KIT.sub(`<span class="hard"><b>${$t('标准与或式 DNF')}</b>　Y = ${ones.length === 8 ? 'Σm(0–7) = 1' : ones.length ? `Σm(${ones.join(', ')}) = ${dnf}` : '0'}<br><b>${$t('标准或与式 KNF')}</b>　Y = ${zeros.length === 8 ? 'ΠM(0–7) = 0' : zeros.length ? `ΠM(${zeros.join(', ')}) = ${knf}` : '1'}</span><span class="soft">${$t`要亮灯的行：${ones.length ? SD.list(ones) : '—'}。`}<br>${$t`要灭灯的行：${zeros.length ? SD.list(zeros) : '—'}。`}</span>`);
          }
          go();
        } },
      { title: '卡诺图实验台：点格子，看最简圈法', lite: { chip: ['ex', 'corner', 'clr'], stat: ['圈的个数', '变量出现次数'], hide: ['chips2', 'take'] }, ui: 'chips + chips2 / tbl / stats / take',
        how: ['点格子让它在 0 → 1 → ×（无关项）之间循环。程序给出项数最少、其次变量最少的一组圈；每个圈和下面同色的那一项对应。右上角可以切换两种标法。', '点格子改它：0、1、×。彩色框是程序找到的最省圈法，框越大、越少，线就越省。'],
        ana: '像用最少的几块大地毯，盖住所有要盖的格子，不要盖的格子一块都不能压。',
        guess: { q: '16 格里 1 和 0 像国际象棋棋盘那样交错，能合并多少？', o: ['能大大化简', '一个也合并不了', '能合并一半'], a: 1, why: ['每个 1 的上下左右全是 0，没有两个 1 相邻。这是异或函数 A⊕B⊕C⊕D，与或式要 8 项、每项 4 个变量。', '每个 1 的上下左右全是 0，没有两个 1 挨着，框扩不大。'] },
        try: [['选"四个角"。', '一个圈就够：!{B}·!{D}。圈被边界切成四块画出来。'], ['选"棋盘"。', '8 个单格圈。这类函数应当直接用异或门。'], ['选"例题"，切到"圈 0"。', '圈 0 得到或与式。两种结果都对，哪个门少用哪个。']],
        why3: ['卡诺图', ['合并律好用，但从一长串式子里找配对很费眼。', '让人一眼看出谁和谁能合并。'], ['4 个变量以内，手工得到最简结果。', '画几个框就化简完了。'], ['把课程表按时间和教室排成格子，一眼看出空档。', '考试和现场改造中最常用的手工化简工具；变量多时交给软件。']],
        init(ui) {
          const PRE = { ex: vals(4, EX), corner: vals(4, [0, 2, 8, 10]), chess: vals(4, [1, 2, 4, 7, 8, 11, 13, 14]), bcd: vals(4, [5, 6, 7, 8, 9], [10, 11, 12, 13, 14, 15]), clr: vals(4, []) };
          let zero = false;
          const K = KMap(ui.tbl, { vars: V4, vals: PRE.ex, edit: 'tri', onChange: () => { set(''); go(); } });
          const set = U.chips(ui.chips, [{ k: 'ex', label: '例题' }, { k: 'corner', label: '四个角' }, { k: 'chess', label: '棋盘' }, { k: 'bcd', label: 'BCD ≥ 5' }, { k: 'clr', label: '清空' }], k => { K.set(PRE[k]); go(); }, 'ex');
          U.chips(ui.chips2, [{ k: '1', label: '圈 1（与或式）' }, { k: '0', label: '圈 0（或与式）' }], k => { zero = k === '0'; go(); }, '1');
          function go() {
            const r = KMap.minimize(4, K.vals, zero);
            K.groups(r.terms.map((t, i) => ({ m: t.m, v: t.v, c: i })));
            const e = KMap.expr(V4, r.terms, zero);
            U.stats(ui.stats, [{ l: '圈的个数', v: String(r.terms.length), cls: 'hot' }, { l: '变量出现次数', v: String(KMap.literals(r.terms)) }, { l: '不能再扩大的圈（质蕴涵项）', v: String(r.primes.length) }, { l: '其中少不了的（必要的）', v: String(r.essential.length), cls: 'ok' }]);
            ui.take.innerHTML = KIT.sub(`<b>${zero ? $t('最简或与式') : $t('最简与或式')}</b>　Y = ${e}` + (r.terms.length ? '<br>' + r.terms.map((t, i) => `<span style="color:${KMap.color(i)};font-weight:700">■ ${KMap.text(V4, t, zero)}</span>`).join('　') : ''));
          }
          go();
        } },
      { title: '自己圈一圈：这个圈合法吗', only: 'hard', ui: 'chips / tbl / stats / take',
        how: ['这是例题 Σm(0,1,2,5,8,9,10)。点格子把它选进圈里（再点取消），下面马上判断：能不能圈、能不能再扩大。', '点几个格子当作一个框，看看这个框行不行。'],
        ana: '框必须是整齐的长方形，边长是 1、2、4；贴着对边的格子也算挨在一起。',
        guess: { q: '选中 m0、m1、m2 三格（都是 1），能圈成一个圈吗？', o: ['能，它们连在一起', '不能，个数不是 2 的幂'], a: 1, why: '一个与项盖住的格子数一定是 1、2、4、8、16。三格要拆成两个两格的圈。' },
        try: [['依次选 m0、m2、m8、m10。', '合法，并且不能再扩大：这就是 !{B}·!{D}。'], ['只选 m0、m1。', '合法，但还能扩大：加上 m8、m9 就少一个变量。'], ['选 m0、m5。', '斜对角不相邻，形状不对。']],
        why3: ['合法的圈', ['画错一个圈，式子就和真值表对不上。', '框乱画，结果就错。'], ['保证每个圈确实对应一个与项，而且已经最大。', '知道什么样的框才算数。'], ['铺地砖只能铺整块长方形的。', '检查别人或软件给出的化简结果。']],
        init(ui) {
          const v = vals(4, EX); let sel = [];
          const K = KMap(ui.tbl, { vars: V4, vals: v, onCell: i => { sel = sel.includes(i) ? sel.filter(x => x !== i) : sel.concat(i); set(''); go(); } });
          const set = U.chips(ui.chips, [{ k: 'clr', label: '清除选择' }, { k: 'c', label: '示例：四个角' }, { k: 'd', label: '示例：两个对角格' }], k => { sel = k === 'c' ? [0, 2, 8, 10] : k === 'd' ? [0, 5] : []; go(); }, 'clr');
          function go() {
            const r = KMap.check(4, v, sel);
            K.sel(sel); K.groups(r.ok ? [{ m: r.t.m, v: r.t.v, c: r.prime ? 1 : 2 }] : []);
            const msg = { none: '还没有选格子。', size: '格子数必须是 1、2、4、8 或 16。', shape: '这些格子拼不成一个整块：它们对应不了一个与项。', zero: '圈里混进了 0：这个与项会在不该亮的时候让灯亮。', allx: '全是无关项的圈没有用处。' };
            U.stats(ui.stats, [{ l: '圈了几格', v: String(sel.length) }, { l: '判定', v: r.ok ? (r.prime ? $t('合法，且已最大') : $t('合法，但还能扩大')) : $t('不合法'), cls: r.ok ? (r.prime ? 'ok' : '') : 'hot' }]);
            ui.take.innerHTML = r.ok ? KIT.sub($t`这个圈对应与项 ${KMap.text(V4, r.t)}，里面有 ${sel.length} 格，4 个变量消掉了 ${Math.log2(sel.length)} 个。`) : $t(msg[r.why]);
          }
          go();
        } },
      { title: '与或式直接换成与非门', only: 'hard', ui: 'chips / sch / stats / take',
        how: ['表决电路 Y = A·B + B·C + A·C。两种接法的连线完全一样，只是门换了种类。点输入试试输出。', '把与门、或门一起换成与非门，连线一根不动。拨开关看灯变不变。'],
        ana: '前面反一次，后面再反一次，等于没反。',
        guess: { q: '把图里 3 个与门和 1 个或门全部换成与非门，输出会怎样？', o: ['整个取反', '完全不变', '变成全 0'], a: 1, why: '第一级多出的 3 个小圆圈和第二级输入上的取反正好抵消（德摩根：与非门 = 输入取反后的或门）。' },
        try: [['在两种接法之间切换，保持 A=1、B=1、C=0。', '输出都是 1。换 8 种组合都一样。']],
        why3: ['与非–与非', ['一块电路板上最好只用一种芯片，备件好管，也省晶体管。', '只想备一种零件。'], ['任何最简与或式都能直接用与非门实现，不用重新化简。', '画好的电路，原样换成与非门。'], ['乐高只用一种砖也能搭出各种形状。', '维修时手头只有 74HC00 和 74HC10。']],
        init(ui) {
          let nand = false, S = null;
          U.chips(ui.chips, [{ k: 'ao', label: '与门 + 或门' }, { k: 'nn', label: '全部与非门' }], k => { nand = k === 'nn'; make(); }, 'ao');
          function make() {
            const old = S ? [S.q('A'), S.q('B'), S.q('C')] : [1, 1, 0];
            ui.sch.innerHTML = '';
            const g1 = nand ? 'NAND' : 'AND', g2 = nand ? 'NAND' : 'OR';
            S = Sch(ui.sch, { w: 28, h: 14, alt: '三人表决电路', wires: [[[3, 1], [4.5, 1], [4.5, 10], [10, 10]], [[4.5, 2], [10, 2]], [[3, 5], [5.5, 5], [5.5, 4], [10, 4]], [[5.5, 5], [5.5, 6], [10, 6]], [[3, 9], [6.5, 9], [6.5, 8], [10, 8]], [[6.5, 9], [6.5, 12], [10, 12]],
                [[15, 3], [17, 3], [17, 6], [18, 6]], [[15, 7], [18, 7]], [[15, 11], [17, 11], [17, 8], [18, 8]], [[23, 7], [24, 7]]],
              parts: [{ id: 'A', k: 'IN', at: [3, 1], l: 'A', v: old[0] }, { id: 'B', k: 'IN', at: [3, 5], l: 'B', v: old[1] }, { id: 'C', k: 'IN', at: [3, 9], l: 'C', v: old[2] },
                { id: 'g1', k: g1, at: [10, 3] }, { id: 'g2', k: g1, at: [10, 7] }, { id: 'g3', k: g1, at: [10, 11] }, { id: 'o', k: g2, at: [18, 7], n: 3 }, { id: 'Y', k: 'OUT', at: [24, 7], l: 'Y' }] });
            S.on = stats; stats();
          }
          function stats() {
            U.stats(ui.stats, [{ l: '输出 Y', v: String(S.q('Y')), cls: 'hot' }, { l: '门的总数', v: '4' }, { l: '用到的门', v: nand ? $t('只有与非门') : $t('与门和或门') }]);
            ui.take.innerHTML = nand ? $t`芯片：一片 74HC00（两输入与非门）加一片 74HC10（三输入与非门）。` : $t`芯片：一片 74HC08（两输入与门）加一片 74HC4075（三输入或门）。`;
          }
          make();
        } },
      Object.assign({}, SEG_W, { adv: false, only: 'soft', lite: { chip: ['a', 'e'] },
        how: [null, '数码管只要显示 0 到 9，另外 6 种开关组合用不上。拨左边的开关看它变数字；用不上的格子打 ×，想框就框。'],
        guess: { q: [null, '万一拨出 1010（十进制 10），数码管会怎样？'], o: ['保持全灭', '显示一个奇怪的图案', '电路烧坏'], a: 1, why: [null, '打 × 的格子是随手决定的，电路照样有输出，只是那图案没有意义。'] } }),
      SEG_W
    ],
    derive: [
      ['① 合并律从哪来：', '分配律提出公共部分：<span class="f">X·Y + X·!{Y} = X·(Y + !{Y}) = X·1 = X</span>四个相邻的 1 就是合并两次，消掉两个变量。'],
      ['② 为什么用 00 01 11 10：', '格雷码序保证相邻两列只差一位，首尾也只差一位。按 00 01 10 11 排的话，中间两列差两位，相邻就不再等于可合并。变量超过 4 个，平面上很难让所有"只差一位"的格子都挨着，实际就改用算法（奎因–麦克拉斯基法或启发式工具）。'],
      ['③ 圈 0 得或与式：', '先圈 0，得到 !{Y} 的与或式，再整体取反、按德摩根展开：<span class="f">!{Y} = !{B}·!{C}  →  Y = B + C</span>'],
      ['④ 与非–与非：', '对与或式取两次反，只拆里面一层：<span class="f">A·B + C·D = <span class="ov">!{A·B}·!{C·D}</span></span>外层是与非，里层两个也是与非。'],
      ['⑤ 为什么圈的格子数只能是 1、2、4、8、16：', '一个与项对每个变量只有三种态度：要它为 1、要它为 0、不提它。提到 m 个变量，其余 4 − m 个随便取，盖住的格子就是 2^{4 − m} 个，所以不可能盖 3 格或 6 格。四个变量一共有 3^{4} = 81 个与项：盖 1 格的 16 个、2 格的 32 个、4 格的 24 个、8 格的 8 个、16 格的 1 个。'],
      ['⑥ 为什么例题三个圈不能再少：', 'm10 只有四角圈 {m0, m2, m8, m10} 能盖成最大的圈，m5 只有 {m1, m5}，而 m9 这两个圈都盖不到。三个 1 各要一个不同的圈，所以至少三个。把结果代回 16 行真值表，逐行都对得上。']
    ],
    ex: [
      { t: '化简 Σm(0,1,2,5,8,9,10)', stem: '用卡诺图化简 Y(A,B,C,D) = Σm(0,1,2,5,8,9,10)。',
        fig: el => { KMap(el, { vars: ['A', 'B', 'C', 'D'], vals: [1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0] }).groups([{ m: 5, v: 0, c: 0 }, { m: 6, v: 0, c: 1 }, { m: 11, v: 1, c: 2 }]); },
        sol: ['先找只能被一种大圈盖住的 1：m10 只在四角圈里，圈 m0、m2、m8、m10，得 !{B}·!{D}。', 'm9 还没盖住：m0、m1、m8、m9 成一圈，得 !{B}·!{C}。', '剩下 m5：和 m1 合并，得 !{A}·!{C}·D。', '结果 Y = !{B}·!{D} + !{B}·!{C} + !{A}·!{C}·D。原来 7 个四变量与项（28 个变量），现在 3 项 7 个变量。'] }
    ],
    mis: [['圈越多越保险', ['多余的圈就是多余的门。当每个 1 都已被覆盖，新增的圈若没有盖到新的 1，就应当去掉。（为了消除竞争冒险而特意保留时除外，见第 5 章。）', '框够用就行。多画的框就是多接的零件。']],
      ['每个 1 只能圈一次', ['可以重复使用，因为 X + X = X。重叠往往能让圈更大。', '同一个格子被两个框盖住没有问题。'], 'hard'],
      ['边上的格子不算相邻', ['最左和最右、最上和最下都相邻，四个角也能成一圈。看上面的 3D。', '纸的两边其实是连着的。']],
      ['无关项必须全部圈进去', ['× 只在能让圈变大或让圈变少时使用；单独为它画圈是浪费。', '用得上的 × 才拿来用，用不上的当它不存在。'], 'hard']],
    flow: [['真值表', '列出所有输入组合的输出', '什么时候灯要亮'], ['填图', '按 00 01 11 10 排格子', '摆成只差一个开关的邻居'], ['画圈', '2^{k} 格、尽量大、尽量少', '画几个大框', 'X·Y + X·!{Y} = X'], ['接门', '与或式，或直接用与非门', '照着框接线']],
    refs: {
      cn: '"数字电子技术基础"的逻辑函数化简：公式法与卡诺图法，最小项、最大项，具有无关项（约束项、任意项）的化简。',
      de: '"Digitaltechnik" 的 Minimierung：disjunktive / konjunktive Normalform (DNF / KNF)，Minterme / Maxterme，KV-Diagramm (Karnaugh-Veitch)，Primimplikanten，Quine–McCluskey，don\'t care。',
      en: '"Digital Design" 的 gate-level minimization：sum of products / product of sums，Karnaugh map，prime implicant，essential prime implicant，don\'t-care conditions。',
      diff: '德国教材常用边框变量条的 KV-Diagramm，变量常记作 x_0、x_1…，x_0 通常是最低位；本章按 A 为最高位、行列写 00 01 11 10。读图前先确认哪个变量是高位，编号才对得上。'
    },
    key: [['只差一个变量的两项可以合并', 'w1'], ['圈尽量大、尽量少，首尾相邻', 'm3'], ['与或式可以直接换成与非门', 'w3']],
    sum: '真值表能机械地写成 DNF 或 KNF；卡诺图把可合并的项排成邻居，圈 2^{k} 个格子消掉 k 个变量；无关项按需使用；结果可直接用与非门实现。',
    sumS: '把只差一个开关的情况摆在一起，用最少的大框盖住要亮的格子。',
    cheat: [['Σm：列 1；ΠM：列 0', '编号互补'], ['X·Y + X·!{Y} = X', '合并律'], ['圈 2^{k} 格消 k 个变量', '个数只能是 1、2、4、8、16'], ['边和角都相邻', '图其实是圆环面'], ['× 可当 0 也可当 1', '只在能帮忙时用'], ['与–或 = 与非–与非', '连线不变']],
    quiz: [
      { q: '四变量图里，2 号格（0010）和 6 号格（0110）能合并吗？', o: ['能', '不能'], a: 0, why: '0010 和 0110 只差 B 这一位，能合并，合并后不用再提 B，即 !{A}·C·!{D}。' },
      { q: '无关项 × 应当怎样处理？', o: ['一律当 0', '一律当 1', '能让圈更大时当 1，否则当 0'], a: 2, why: '它们对应不会出现的输入，取什么值都不影响正常工作。' },
      { q: '三变量函数 Σm(1,3,5,7)（编号 1、3、5、7 的行输出 1）化简为？', o: ['A', 'C', '!{C}'], a: 1, why: '1、3、5、7 的最低位 C 都是 1，A、B 各种取值都有。', hard: true },
      { q: '四变量卡诺图上一个 4 格的圈，对应的那一小段"并且"（与项）里有几个变量？', o: ['1 个', '2 个', '3 个'], a: 1, why: '4 = 2^{2}，消掉 2 个变量，4 − 2 = 2。', hard: true }
    ]
  });
})();
