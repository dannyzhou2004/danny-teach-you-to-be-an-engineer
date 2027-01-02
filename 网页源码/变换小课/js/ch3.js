(() => {
  const { values, stat, quiz, step, line3 } = TL;
  const deg = a => a * 180 / Math.PI, TAU = 2 * Math.PI;
  const tidy = v => Math.round(v * 20) / 20 || 0;
  const tall = w => w < 470 ? 260 : 340;
  /* 沿路累加辐角：相邻两点之间只取小于半圈的那个转角 */
  const unwrap = list => { let sum = 0; return list.map((z, i) => { if (i) sum += Cx.arg(Cx.div(z, list[i - 1])); return sum; }); };
  /* 离原点超过 2 的部分按对数缩进来，角度不变，圈数也不变 */
  const squeeze = z => { const r = Cx.abs(z); return r <= 2 ? z : Cx.scale(z, (2 + 2 * Math.log(r / 2)) / r); };
  const L16 = Cx.ratio([16], [0.05, 0.6, 1, 0]);
  const F1 = Cx.ratio([1, 1], [1, 2, 5]);
  const POLES1 = [Cx.c(-1, 2), Cx.c(-1, -2)], ZERO1 = Cx.c(-1);
  const segment = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => Cx.add(a, Cx.scale(Cx.sub(b, a), i / n)));
  const arc = (r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => Cx.polar(r, from + (to - from) * i / n));
  /* D 形路径：沿虚轴向上，原点处从右边绕一个小半圆，再沿大半圆顺时针回来 */
  const dPath = (R, eps) => [
    ...segment(Cx.c(0, -R), Cx.c(0, -eps), 700), ...arc(eps, -Math.PI / 2, Math.PI / 2, 200),
    ...segment(Cx.c(0, eps), Cx.c(0, R), 700), ...arc(R, Math.PI / 2, -Math.PI / 2, 300)
  ];

  const uses = {
    each: ['每个因子各转各的', '复杂函数一圈下来转了几圈，逐点跟踪很费事。', '只看哪些零点、极点在圈里，立刻知道净圈数。', ['绕着一根柱子走一圈，自己也转了一整圈；柱子在圈外就转不出来。', '控制软件沿一条边界累加角度，就能查出这一块里有没有危险的根。']],
    argument: ['辐角原理', '想知道一个区域里有几个根，不想把根解出来。', '沿边界走一圈数圈数，就得到零点数减极点数。', ['围着树林走一圈数脚印，推断里面发生过什么。', '滤波器设计时用相位的总变化检查有没有右半平面的零点。']],
    nyquist: ['奈奎斯特判据', '闭环传递函数的极点不好直接看，参数一变又要重解。', '只看开环频率响应绕 −1 的圈数，就知道闭环稳不稳定。', ['音响离话筒太近会啸叫，声音绕一圈回来反而更大，正对应绕过临界点。', '伺服调试时用扫频测得开环曲线，看它离 −1 还有多远。']],
    count: ['方向和数法', '曲线绕来绕去，凭眼睛数容易多数或少数。', '两种机械的数法给出同一个带符号的整数。', ['判断一个停车场的出入记录：进一次记正，出一次记负。', '自动整定程序用角度累加或射线交点来计数。']]
  };

  M3D.story('bh3-walk', {
    title: '走一圈，箭头转几圈', cam: { th: 0.25, ph: 0.82 },
    steps: [
      step('地上走一圈，头顶一支箭头', '箭头指向代表什么？',
        '地面是 s 平面。走到点 s，头顶的箭头指向 f(s) 的辐角。f(s) = s − z，零点 z 在圈外。走完一圈，箭头左右摆了摆，净转 0 圈。',
        '沿地上的圈走，头顶的箭头指着：从绿色零点看过来，你在哪个方向。零点在圈外，走完一圈，箭头只是晃了晃。',
        '圈外的零点不贡献圈数。', uses.each),
      step('零点搬进圈里', '这次箭头会怎样？',
        '从圈里的零点看出去，从它指向行人的连线转了整整一圈，箭头跟着逆时针转 +1 圈。',
        '零点搬进圈里。你绕着它走了整整一圈，箭头也跟着转一整圈，方向和你走的一样。',
        '圈内零点 +1。', uses.each, { g: quiz('走一圈后箭头净转几圈？', ['+1', '0', '−1'], 0, '连线绕了一整圈。') }),
      step('换成一个极点', '方向会反吗？',
        'f(s) = 1/(s − p) 的辐角是分母辐角的相反数。极点在圈内，箭头顺时针转一圈。',
        '换成一根杆（极点）。它在分母里，除以一个数就反着转，所以这回箭头倒着转一圈。',
        '圈内极点 −1。', uses.each),
      step('一零一极都在圈里', '两个会相互抵消吗？',
        'f(s) = (s − z)/(s − p)，辐角 = arg(s − z) − arg(s − p)。一个 +1，一个 −1，加起来 0 圈。',
        '零点和杆都在圈里：一个让箭头正转一圈，一个让它倒转一圈，合起来白转。',
        '净圈数 = 零点数 − 极点数。', uses.argument),
      step('把圈放大成整个右半平面', '这一圈里藏着什么？',
        '路沿虚轴向上，原点处从右边绕个小弯，再顺时针走大半圆，圈住整个右半平面。f(s) = 1 + L(s)，L = 16/[s(0.5s + 1)(0.1s + 1)]。箭头顺时针转两圈，说明圈里有两个闭环极点。',
        '这回把整个右半边圈起来，顺时针走。箭头顺时针转了两圈：右半边藏着两个让系统越晃越大的点。',
        '顺时针两圈就是两个不稳定根。', uses.nyquist, { cam: { th: 0.0, ph: 1.0 }, ks: '顺时针两圈：右半边有两个捣乱的点。', note: '地面按比例缩小；大半圆半径取 8。' })
    ],
    build(W) {
      const rod = color => {
        const g = new W.T.Group(), shaft = new W.T.Mesh(new W.T.CylinderGeometry(0.06, 0.06, 1, 10), W.mat(color)), head = new W.T.Mesh(new W.T.ConeGeometry(0.17, 0.32, 14), W.mat(color));
        g.add(shaft, head); W.add(g);
        return {
          set(from, angle, len) {
            const dir = new W.T.Vector3(Math.cos(angle), 0, -Math.sin(angle));
            g.position.set(...from); g.quaternion.setFromUnitVectors(new W.T.Vector3(0, 1, 0), dir);
            shaft.scale.y = len; shaft.position.y = len / 2; head.position.y = len;
          }
        };
      };
      const floor = W.add(new W.T.Mesh(new W.T.PlaneGeometry(5.2, 5.2), new W.T.MeshBasicMaterial({ color: 0x35507a, transparent: true, opacity: 0.22, side: W.T.DoubleSide })));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -0.02;
      const road = line3(W, 0x8ea4c4, 2100), axis = line3(W, 0x55688c, 2), cross = line3(W, 0x55688c, 2);
      const walker = W.add(new W.T.Mesh(new W.T.SphereGeometry(0.11, 18, 14), W.mat(0xffc857)));
      const stem = W.add(new W.T.Mesh(new W.T.CylinderGeometry(0.02, 0.02, 0.6, 8), W.mat(0xffc857)));
      const arrow = rod(0x63d5af);
      const zeros = [0, 1].map(() => { const m = W.add(new W.T.Mesh(new W.T.TorusGeometry(0.15, 0.045, 8, 24), W.mat(0x63d5af))); m.rotation.x = -Math.PI / 2; return m; });
      const poles = [0, 1].map(() => W.add(new W.T.Mesh(new W.T.CylinderGeometry(0.06, 0.06, 0.7, 14), W.mat(0xff6b6b))));
      let index = 0, time = 0, path, scale = 0.9, shift = 0;
      const pos = (s, y = 0) => [(s.re - shift) * scale, y, -s.im * scale];
      const setups = [
        { zeros: [Cx.c(2.4, 0.4)], poles: [], f: s => Cx.sub(s, Cx.c(2.4, 0.4)), name: 's − z' },
        { zeros: [Cx.c(0.5, 0.3)], poles: [], f: s => Cx.sub(s, Cx.c(0.5, 0.3)), name: 's − z' },
        { zeros: [], poles: [Cx.c(-0.5, -0.3)], f: s => Cx.div(Cx.c(1), Cx.sub(s, Cx.c(-0.5, -0.3))), name: '1/(s − p)' },
        { zeros: [Cx.c(0.5, 0.3)], poles: [Cx.c(-0.5, -0.3)], f: s => Cx.div(Cx.sub(s, Cx.c(0.5, 0.3)), Cx.sub(s, Cx.c(-0.5, -0.3))), name: '(s − z)/(s − p)' },
        { zeros: [Cx.c(0.228, 5.063), Cx.c(0.228, -5.063)], poles: [], f: s => Cx.add(Cx.c(1), L16(s)), name: '1 + L(s)' }
      ];
      /* 行人时间：一半按路程，一半按箭头转角，转得快的地方走慢一点 */
      const prepare = i => {
        const s = i === 4 ? dPath(8, 0.8) : Cx.circle(Cx.c(0), 1.5, 720);
        const th = unwrap(s.map(setups[i].f));
        const len = [0], turn = [0];
        for (let k = 1; k < s.length; k++) { len[k] = len[k - 1] + Cx.abs(Cx.sub(s[k], s[k - 1])); turn[k] = turn[k - 1] + Math.abs(th[k] - th[k - 1]); }
        const t = len.map((v, k) => 0.5 * v / len.at(-1) + 0.5 * turn[k] / Math.max(1e-9, turn.at(-1)));
        return { s, th, t, start: Cx.arg(setups[i].f(s[0])) };
      };
      function paint() {
        const set = setups[index], period = index === 4 ? 9 : 6, u = Math.min(1, (time % (period + 1)) / period);
        let k = path.t.findIndex(v => v >= u); if (k < 0) k = path.t.length - 1;
        const at = path.s[k], here = pos(at, 0.1), angle = path.start + path.th[k];
        walker.position.set(...here);
        stem.position.set(here[0], 0.4, here[2]);
        arrow.set([here[0], 0.72, here[2]], angle, 0.85);
        W.label('s', '行人', [here[0], -0.3, here[2]], 'cur');
        W.hud(M3D.rows([['函数', set.name], ['箭头累计', $t`${U.f(path.th[k] / TAU, 2)} 圈`]]));
      }
      return {
        step(i) {
          index = i; time = 0;
          scale = i === 4 ? 0.28 : 0.9; shift = i === 4 ? 3.5 : 0;
          path = prepare(i);
          road.draw(path.s.map(s => pos(s, 0.02)));
          const x = i === 4 ? [-1, 8] : [-2.6, 2.6], y = i === 4 ? 9 : 2.6;
          axis.draw([pos(Cx.c(x[0]), 0), pos(Cx.c(x[1]), 0)]);
          cross.draw([pos(Cx.c(0, -y), 0), pos(Cx.c(0, y), 0)]);
          floor.position.x = 0;
          const set = setups[i];
          zeros.forEach((m, k) => { const z = set.zeros[k]; m.visible = !!z; if (z) m.position.set(...pos(z, 0.05)); });
          poles.forEach((m, k) => { const p = set.poles[k]; m.visible = !!p; if (p) m.position.set(...pos(p, 0.35)); });
          if (set.zeros[0]) W.label('z', i === 4 ? '闭环极点' : '零点', pos(set.zeros[0], 0.35), 'volt');
          if (set.poles[0]) W.label('p', '极点', pos(set.poles[0], 1), 'red');
          W.label('x', '实部 σ', pos(Cx.c(x[1]), 0.1), 'dim');
          W.extent = [[-2.8, 2.8], [0, 1.6], [-2.8, 2.8]];
          paint();
        },
        update(dt) { if (dt > 0) { time += dt; paint(); } }
      };
    }
  });

  Course.chapter({
    id: 'ch3', n: 3, lite: true, t: '数圈', de: 'Argumentprinzip', s: '沿路走一圈，映像绕原点几圈，就知道圈里有什么',
    h: '沿一条路走一圈，数映像绕原点几圈',
    lede: ['上一章说函数把平面搬到平面。这一章只问一件事：沿 s 平面里的一条闭合路走一圈，映出去的曲线绕原点几圈？答案告诉你圈里藏着多少零点和极点。', '沿一条圈走一圈，看函数值那支箭头转了几圈。数出这个数，就知道圈里藏着什么。'],
    open: {
      q: ['沿一条路逆时针走一圈，映出去的线逆时针绕了原点 2 圈。圈里藏着什么？', '沿一个圈逆时针走一遍，函数值那支箭头逆时针转了 2 圈。圈里藏着什么？'],
      o: ['两个零点，别的不用管', '零点比极点多 2 个', '两个极点'], a: 1,
      ans: ['圈数等于圈内零点数减极点数。绕 2 圈只说明 Z − P = 2，可能是 2 个零点 0 个极点，也可能是 3 个零点 1 个极点。主课第 11 章数 −1 的圈数，用的就是这条。', '只能知道零点比极点多 2 个：两个零点可以，三个零点加一个极点也行。因为零点让箭头正转一圈，极点倒转一圈，你看到的只是总账。'],
      can: ['圈里的零点和极点各让箭头转几圈？', ['为什么奈奎斯特图绕 −1 能判稳定？', '为什么数圈就能知道系统稳不稳？'], ['顺时针和逆时针的圈数怎样记？', '圈外的为什么不算数？']]
    },
    kp: ['每个零点极点各贡献一圈', '辐角原理', '从辐角原理到奈奎斯特', '方向和数法'],
    pre: ['ch2', ['控制入门：奈奎斯特与裕度', '../控制入门/index.html#ch11']],
    story: 'bh3-walk',
    intu: {
      p: [['把 f(s) 写成几个因子的乘除，辐角就是各因子辐角的加减。走一圈，圈里的因子转满一圈，圈外的因子只来回摆。', '圈里的一个零点让箭头正着转一圈，一个极点让它倒着转一圈。为什么倒着？极点在分母里，除以一个数就反着转。'],
        ['于是只要数映像绕原点的净圈数，就得到圈内 Z − P，不需要解任何方程。把圈放大到整个右半平面，就能判闭环稳定。', '圈外的只晃不转，因为你没把它围住。把圈放大到右半边，数一数圈数，就知道系统会不会越晃越大。']],
      why3: uses.argument
    },
    eq: [['arg f(s) = Σ arg(s − z_i) − Σ arg(s − p_k)', '常数因子只带固定角度。'],
      ['N = Z − P', 'C 逆时针时 N 逆时针计数；C 顺时针时 N 顺时针计数。'],
      ['1 + L(s) = 0', '根就是闭环极点。L 是开环传递函数。'],
      ['Z = N + P', 'N：L 绕 −1 顺时针净圈数。P：开环右半平面极点数。'],
      ['L(jω) 负实轴交点', '对本章例子在 ω = √20，值为 −K/12。']],
    ana: { p: ['你沿着圈走，手里一支箭头指着函数值。里面每根柱子让你多转一圈，方向看它是坑还是杆。'], rows: [['圈里的零点', '正着转一圈'], ['圈里的极点', '倒着转一圈'], ['圈外的', '晃一晃回原位'], ['整个右半平面', '藏着不稳定的根']] },
    w: [
      { title: '一个点在圈里还是圈外', lite: { ctl: ['u'], stat: ['走完一圈', '零点位置'] }, ui: 'ctls / chips / plot + plot2 / stats',
        how: ['拖圈里或圈外的零点。进度滑条让行人沿圆走。曲线图是从零点指向行人的连线累计转过的角度。', '拖左图的圆圈（零点），圈里圈外都试试。点“走起来”，右图记下连线一共转了多少度。'],
        after: ['零点在圈内，曲线从 0° 爬到 360°；在圈外，爬上去又降回 0°。', '在圈里，走完是 360°，整整一圈。在圈外，角度上去又下来，回到 0°。'],
        guess: { q: '把零点从圆心慢慢拖到圈外，一圈下来的总角度会怎样变？', o: ['从 360° 突然跳到 0°', '从 360° 平滑减到 0°', '保持 360°'], a: 0, why: ['总角度只能是 360° 的整数倍，跨过圆周的瞬间才会跳。', '走完一圈，连线回到原来的方向，只能转了整数圈。没有“半圈”，只能一下子从 1 圈跳到 0 圈。'] },
        try: [['零点放在圆心，走一圈。', '角度匀速增加到 360°。'], ['零点拖到 (2.6, 0)，走一圈。', '角度先增后减，最后回到 0°。'], ['零点拖到靠近圆周。', '曲线在经过它附近时陡然变化；正好压在圆周上时没有定义。']],
        why3: uses.each,
        init(ui, api) {
          let z = Cx.c(0.4, 0.3), playing = false;
          const R = 2;
          const s = U.controls(ui.ctls, ui.id, [{ k: 'u', label: '行人走到', min: 0, max: 360, step: 1, v: 120, fmt: v => v + '°' }], refresh);
          const pts = () => Cx.circle(Cx.c(0), R, 360);
          const onPath = () => Math.abs(Cx.abs(z) - R) < 0.06;
          const angles = () => unwrap(pts().map(p => Cx.sub(p, z))).map(deg);
          const left = Fig.plane(ui.plot, () => {
            const at = Cx.polar(R, s.u * Math.PI / 180);
            return { xr: [-3.4, 3.4], yr: [-3, 3], xlabel: '实部', ylabel: '虚部', curves: [{ pts: Cx.circle(Cx.c(0), R, 100), color: 'mut', width: 1.4, arrow: true }], arrows: [{ from: z, to: at, color: 'blue' }], marks: [{ re: z.re, im: z.im, kind: 'o', color: 'blue', key: 'z', label: '零点' }, { re: at.re, im: at.im, kind: '.', color: 'gold', label: '行人' }] };
          }, (key, q) => { z = Cx.c(tidy(q.re), tidy(q.im)); refresh(); }, tall);
          const right = Ctl.plot(ui.plot2, () => {
            const a = onPath() ? [] : angles();
            return { xr: [0, 360], yr: [-200, 420], xlabel: '行人走到 / °', ylabel: '累计角度 / °', xticks: [0, 90, 180, 270, 360], traces: onPath() ? [] : [{ points: a.slice(0, s.u + 1).map((v, i) => [i, v]) }, { points: a.map((v, i) => [i, v]), color: 'mut', dash: [2, 5] }], marks: onPath() ? [] : [{ x: s.u, y: a[s.u], color: 'red' }] };
          }, 300);
          function refresh() {
            left.redraw(); right.redraw();
            const a = onPath() ? null : angles();
            U.stats(ui.stats, [stat('此刻累计', a ? a[s.u] : '没有定义', 1, '°'), stat('走完一圈', a ? a[360] : '没有定义', 0, '°'), { l: '零点位置', v: onPath() ? '在路上，角度没有定义' : Cx.abs(z) < R ? '圈内' : '圈外' }]);
          }
          U.chips(ui.chips, [{ k: 'run', label: '走起来' }, { k: 'stop', label: '停' }], k => { playing = k === 'run'; }, 'stop');
          let carry = 0;
          api.anim(dt => { if (!playing || dt <= 0) return; carry += 60 * dt; const n = Math.floor(carry); if (!n) return; carry -= n; s.set({ u: s.u + n > 360 ? 0 : s.u + n }); });
          refresh();
        }
      },
      { title: '零点数减极点数就是圈数', lite: { ctl: ['r'], stat: ['Z − P', '累加角度数出的圈数'] }, ui: 'ctls / plot + plot2 / stats',
        how: ['f(s) = (s + 1)/(s² + 2s + 5)，零点 −1，极点 −1 ± j2。拖圆心、改半径。第二张图是圆映过去的曲线（离原点远处按对数压缩，角度不变）。', '左图有一个零点（○）和两根杆（×），灰圈是走的路。拖半径，看右图的曲线绕原点几圈。'],
        after: ['第二张图里的圈数和“零点数减极点数”总是一致。', '现在灰圈只圈住零点，右边的曲线绕原点 1 圈。把半径拖到 3，两根杆也进来，再看曲线往哪边转。'],
        guess: { q: '半径取 3、圆心在原点时，一个零点两个极点都在圈内，圈数是？', o: ['−1', '+1', '+3'], a: 0, why: ['1 个零点减 2 个极点。', '零点正着转 1 圈，两根杆各倒转 1 圈，合起来是倒转 1 圈。'] },
        try: [['圆心原点，半径 1.5。', '只圈住零点，绕原点 +1 圈。'], ['半径改到 3。', '两个极点也进来，变成 −1 圈。'], ['把圆心拖到某个极点上方，半径调小。', '只圈住一个极点时是 −1 圈。']],
        why3: uses.argument,
        init(ui) {
          let c = Cx.c(0);
          const s = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '圆的半径', min: 0.3, max: 4, step: 0.1, v: 1.5 }], refresh);
          const feats = [{ z: ZERO1, kind: 'o', sign: 1 }, ...POLES1.map(z => ({ z, kind: 'x', sign: -1 }))];
          const near = () => feats.some(f => Math.abs(Cx.abs(Cx.sub(f.z, c)) - s.r) < 0.04);
          const pts = () => Cx.circle(c, s.r, 500);
          const left = Fig.plane(ui.plot, () => ({
            xr: [-4, 3], yr: [-3.6, 3.6], xlabel: 'σ', ylabel: 'ω', curves: [{ pts: pts(), color: 'mut', width: 1.6, arrow: true }],
            marks: [{ re: ZERO1.re, im: 0, kind: 'o', color: 'blue', label: '零点' }, ...POLES1.map((p, i) => ({ re: p.re, im: p.im, kind: 'x', label: i ? '' : '极点' })), { re: c.re, im: c.im, kind: '.', color: 'ink', key: 'c', label: '圆心', dy: 16 }]
          }), (key, q) => { c = Cx.c(Math.max(-3.5, Math.min(2.5, tidy(q.re))), Math.max(-3, Math.min(3, tidy(q.im)))); refresh(); }, tall);
          const right = Fig.plane(ui.plot2, () => {
            if (near()) return { xr: [-2.5, 2.5], yr: [-2.5, 2.5], xlabel: 'Re f', ylabel: 'Im f', marks: [{ re: 0, im: 0, kind: '.', color: 'red', label: '原点' }] };
            const out = pts().map(p => squeeze(F1(p))), max = Math.max(1, ...out.map(Cx.abs));
            return { xr: [-max * 1.15, max * 1.15], yr: [-max * 1.15, max * 1.15], xlabel: 'Re f', ylabel: 'Im f', curves: [{ pts: out, color: 'blue', width: 2, arrow: true }], marks: [{ re: 0, im: 0, kind: '.', color: 'red', label: '原点' }] };
          }, null, tall);
          function refresh() {
            left.redraw(); right.redraw();
            const inside = f => Cx.abs(Cx.sub(f.z, c)) < s.r;
            const Z = feats.filter(f => f.sign > 0 && inside(f)).length, P = feats.filter(f => f.sign < 0 && inside(f)).length;
            const hit = near();
            U.stats(ui.stats, [stat('圈内零点 Z', Z, 0), stat('圈内极点 P', P, 0), stat('Z − P', Z - P, 0), { l: '累加角度数出的圈数', v: hit ? '路过了零点或极点，角度没有定义' : U.f(Cx.turns(pts().map(F1), Cx.c(0)), 2) }]);
          }
          refresh();
        }
      },
      { title: '奈奎斯特：绕 −1 几圈', only: 'hard', ui: 'ctls / plot + plot2 / stats',
        how: 'L(s) = K/[s(0.5s + 1)(0.1s + 1)]。第一张图是 s 平面上的 D 形路（顺时针）和闭环极点；第二张图是 L(jω) 曲线和点 −1。拖 K 过 12。',
        after: '蓝线是 ω > 0，金线是 ω < 0。原点处从右侧绕的小半圆，对应第二张图里一个向右的巨大半圆，画面放不下。',
        guess: { q: 'K 从 4 加到 16，绕 −1 的净顺时针圈数怎样变？', o: ['0 变成 2', '1 变成 2', '一直是 0'], a: 0, why: '过了临界 K = 12，曲线把 −1 圈进去两次。' },
        try: [['K 取 4。', '曲线在 −1 右侧穿过负实轴（−1/3），N = 0，稳定。'], ['K 取 12。', '曲线穿过 −1，闭环极点落在虚轴上 ±j4.47。'], ['K 取 16。', 'N = 2，直接解方程也有 2 个右半平面根。']],
        why3: uses.nyquist,
        init(ui) {
          const s = U.controls(ui.ctls, ui.id, [{ k: 'K', label: '开环增益 K', min: 1, max: 24, step: 0.5, v: 4 }], refresh);
          const loop = () => Ctl.tf([s.K], [0.05, 0.6, 1, 0]);
          const roots = () => Ctl.roots([0.05, 0.6, 1, s.K]);
          const left = Fig.plane(ui.plot, () => ({
            xr: [-14, 9], yr: [-9.5, 9.5], xlabel: 'σ', ylabel: 'ω',
            curves: [{ pts: dPath(8, 0.8).filter((_, i) => i % 10 === 0).concat(Cx.c(0, -8)), color: 'mut', width: 1.6, arrow: true }],
            marks: [...[0, -2, -10].map((p, i) => ({ re: p, im: 0, kind: 'x', color: 'mut', label: i === 2 ? '开环极点' : '' })), ...roots().map((r, i) => ({ re: r.re, im: r.im, kind: '.', color: r.re > 1e-6 ? 'red' : 'blue', label: i === 1 ? '闭环极点' : '' }))]
          }), null, tall);
          const right = Fig.plane(ui.plot2, () => {
            const n = Ctl.nyquist(loop(), { indent: true });
            return {
              xr: [-2.4, 0.8], yr: [-1.6, 1.6], xlabel: 'Re L', ylabel: 'Im L',
              curves: [{ pts: n.plus.map(p => Cx.c(p.re, p.im)), color: 'blue', width: 2, arrow: true }, { pts: n.minus.map(p => Cx.c(p.re, p.im)), color: 'gold', width: 2, arrow: true }],
              marks: [{ re: -1, im: 0, kind: 'x', label: '−1' }, { re: -s.K / 12, im: 0, kind: '.', color: 'ink', label: '交点' }]
            };
          }, null, tall);
          function refresh() {
            left.redraw(); right.redraw();
            const critical = Math.abs(s.K - 12) < 0.01;
            const N = critical ? null : Ctl.nyquist(loop(), { indent: true }).turns;
            const Z = roots().filter(r => r.re > 1e-6).length;
            U.stats(ui.stats, [stat('开环右半平面极点 P', 0, 0), { l: '顺时针净圈数 N', v: N == null ? '曲线穿过 −1' : U.f(N, 0) }, { l: 'Z = N + P', v: N == null ? '临界' : U.f(N, 0) }, { l: '直接解方程的右半平面根数', v: critical ? '一对根在虚轴上' : U.f(Z, 0) }, stat('负实轴交点', -s.K / 12, 3)]);
          }
          refresh();
        }
      },
      { title: '开环本身不稳定时', only: 'hard', ui: 'ctls / plot + plot2 / stats',
        how: 'L(s) = K/(s − 1) 有一个右半平面极点，P = 1。要闭环稳定，曲线必须逆时针绕 −1 一圈。',
        after: '曲线是一个圆，圆心 −K/2，半径 K/2。',
        guess: { q: 'K = 0.5 时闭环稳定吗？', o: ['不稳定', '稳定', '临界'], a: 0, why: '圆没有圈到 −1，N = 0，Z = 0 + 1 = 1。' },
        try: [['K 取 0.5。', '闭环极点 0.5，在右半平面。'], ['K 取 2。', '圆圈住 −1，逆时针一圈，N = −1，Z = 0。']],
        why3: uses.nyquist,
        init(ui) {
          const s = U.controls(ui.ctls, ui.id, [{ k: 'K', label: '增益 K', min: 0.25, max: 4, step: 0.25, v: 0.5 }], refresh);
          const loop = () => Ctl.tf([s.K], [1, -1]);
          const left = Fig.plane(ui.plot, () => ({
            xr: [-3.6, 2], yr: [-2.4, 2.4], xlabel: 'σ', ylabel: 'ω',
            marks: [{ re: 1, im: 0, kind: 'x', color: 'mut', label: '开环极点' }, { re: 1 - s.K, im: 0, kind: '.', color: 1 - s.K > 1e-9 ? 'red' : 'blue', label: '闭环极点', dy: 18 }]
          }), null, tall);
          const right = Fig.plane(ui.plot2, () => {
            const n = Ctl.nyquist(loop());
            const reach = Math.max(1.6, s.K) + 0.4;
            return { xr: [-reach, 0.6], yr: [-(s.K / 2 + 0.8), s.K / 2 + 0.8], xlabel: 'Re L', ylabel: 'Im L', curves: [{ pts: n.plus.map(p => Cx.c(p.re, p.im)), color: 'blue', width: 2, arrow: true }, { pts: n.minus.map(p => Cx.c(p.re, p.im)), color: 'gold', width: 2, arrow: true }], marks: [{ re: -1, im: 0, kind: 'x', label: '−1' }] };
          }, null, tall);
          function refresh() {
            left.redraw(); right.redraw();
            const critical = Math.abs(s.K - 1) < 1e-9;
            const N = critical ? null : Ctl.nyquist(loop()).turns;
            U.stats(ui.stats, [stat('开环右半平面极点 P', 1, 0), { l: '顺时针净圈数 N', v: N == null ? '曲线穿过 −1' : U.f(N, 0) }, { l: 'Z = N + P', v: N == null ? '临界' : U.f(N + 1, 0) }, stat('闭环极点 1 − K', 1 - s.K, 2)]);
          }
          refresh();
        }
      },
      { title: '两种数法，数出同一个数', only: 'hard', ui: 'chips / plot + stats',
        how: '拖金色点，看这个点被曲线绕了几圈。累加角度和数射线交点是两种独立的算法：向上穿过记 +1，向下记 −1。本图逆时针为正。',
        after: '从点向右画一条射线。曲线穿过射线一次记 +1 或 −1，加起来就是圈数。',
        try: [['选“两圈”，点放在最里面。', '两种数法都得 2。'], ['选“8 字”，点放在左右两个瓣里。', '一边 +1，另一边 −1。']],
        why3: uses.count,
        init(ui) {
          const curves = {
            double: Array.from({ length: 401 }, (_, i) => { const t = TAU * 2 * i / 400; return Cx.polar(1.5 + 0.6 * Math.cos(t / 2), t); }),
            eight: Array.from({ length: 401 }, (_, i) => { const t = TAU * i / 400; return Cx.c(2 * Math.sin(t), Math.sin(2 * t)); }),
            limacon: Array.from({ length: 401 }, (_, i) => { const t = TAU * i / 400; return Cx.polar(0.6 + 1.6 * Math.cos(t), t); })
          };
          let kind = 'double', p = Cx.c(0, 0);
          const near = () => curves[kind].some(q => Cx.abs(Cx.sub(q, p)) < 0.05);
          const rays = () => {
            const list = [];
            curves[kind].forEach((a, i, all) => {
              const b = all[i + 1]; if (!b || (a.im <= p.im) === (b.im <= p.im)) return;
              const x = a.re + (p.im - a.im) / (b.im - a.im) * (b.re - a.re);
              if (x > p.re) list.push({ x, sign: b.im > a.im ? 1 : -1 });
            });
            return list;
          };
          const view = Fig.plane(ui.plot, () => ({
            xr: [-2.6, 2.6], yr: [-2.4, 2.4], xlabel: '实部', ylabel: '虚部', curves: [{ pts: curves[kind], color: 'blue', width: 2, arrow: true }, { pts: [p, Cx.c(3.4, p.im)], color: 'gold', dash: [4, 4], width: 1.4 }],
            marks: [...rays().map(r => ({ re: r.x, im: p.im, kind: '.', color: r.sign > 0 ? 'red' : 'ink', label: r.sign > 0 ? '+1' : '−1' })), { re: p.re, im: p.im, kind: '.', color: 'gold', key: 'p', label: '点' }]
          }), (key, q) => { p = Cx.c(tidy(q.re), tidy(q.im)); refresh(); }, w => w < 470 ? 300 : 380);
          function refresh() {
            view.redraw();
            const hit = near();
            U.stats(ui.stats, [{ l: '射线交点带符号相加', v: hit ? '点在线上' : String(rays().reduce((a, r) => a + r.sign, 0)) }, { l: '角度累加除以 360°', v: hit ? '点在线上' : U.f(Cx.turns(curves[kind], p), 2) }]);
          }
          U.chips(ui.chips, [{ k: 'double', label: '两圈' }, { k: 'eight', label: '8 字' }, { k: 'limacon', label: '带内圈' }], k => { kind = k; refresh(); }, 'double');
          refresh();
        }
      }
    ],
    derive: [
      ['① 辐角相加：', 'f(s) = K·Π(s − z)/Π(s − p)，取辐角后乘变加、除变减。常数 K 的角度固定，走一圈时不变化。'],
      ['② 圈内与圈外：', '点 s 沿 C 走一圈，若 a 在圈内，向量 s − a 的方向转满 360°；若 a 在圈外，它只在一个小于 180° 的范围里来回摆，回到起点时净变化 0。'],
      ['③ 辐角原理：', 'C 不经过任何零点极点时，映像 f(C) 绕原点的净圈数 = Z − P。方向按走路方向一致：逆时针走逆时针记正，顺时针走顺时针记正。重根按重数计。'],
      ['④ 奈奎斯特：', '取 f = 1 + L(s)，C 为顺时针包住右半平面的 D 形路。f 的零点是闭环极点，极点就是开环极点。于是顺时针圈数 N = Z − P，即 Z = N + P。f 绕 0 的圈数等于 L 绕 −1 的圈数。'],
      ['⑤ 虚轴上的开环极点：', 'L 在 s = 0 有极点时，C 从右侧绕小半圆 s = εe^{jθ}，θ 从 −90° 到 90°。此时 L ≈ K/(εe^{jθ})，在 L 平面是半径 K/ε 的大半圆，顺时针从 +90° 到 −90°。'],
      ['⑥ 本章例子的临界点：', 'L(jω) = K/[−0.6ω² + j(ω − 0.05ω³)]。虚部为零时 ω² = 20，L = −K/12。所以临界增益是 12。'],
      ['⑦ 为什么圈数不会悄悄变：', '走完一圈，f 回到原值，角度只能差 360° 的整数倍。参数连续变化时，整数不能慢慢滑，只能在曲线扫过原点的那一刻跳。本章的 L 随 K 按比例放大：K = 4 时交点在 −1/3，还要放大 3 倍才扫过 −1。这 3 倍就是增益裕度，约 9.5 dB。'],
      ['⑧ 大半圆要够大：', '判稳定要圈住整个右半平面。K = 16 时两个捣乱的根在 0.23 ± j5.06，离原点 5.07。半径只取 4 的 D 形路圈不住它们，数出来是 0 圈，会误判成稳定；取 8 或 100 都是顺时针 2 圈。实际画图时取半径无穷大；真分式 L 在大半圆上趋于 0，在 L 平面缩成一点。'],
      ['⑨ 不看图的数法：', '角度的增量是 ln f 虚部的增量，而 d(ln f) = f′/f ds，所以圈数 = (1/2πj)∮ f′/f ds。对 f = (s − z)/(s − p)，f′/f = 1/(s − z) − 1/(s − p)。每一项绕一圈的积分只可能是 2πj（在圈内）或 0（在圈外），又得到 Z − P。第 4 章会证明这个积分。']],
    ex: [{
      t: '圈住了谁', stem: 'f(s) = (s + 1)/(s² + 2s + 5)。C 是圆心在原点、半径 1.5 的圆，逆时针走。映像绕原点几圈？',
      fig(el) {
        Fig.plane(el, () => ({ xr: [-3.4, 2.4], yr: [-3, 3], xlabel: 'σ', ylabel: 'ω', curves: [{ pts: Cx.circle(Cx.c(0), 1.5, 96), color: 'mut', arrow: true }], marks: [{ re: -1, im: 0, kind: 'o', color: 'blue', label: '零点' }, { re: -1, im: 2, kind: 'x', label: '极点' }, { re: -1, im: -2, kind: 'x' }] }), null, 240);
      },
      sol: ['零点 −1 到原点距离 1 < 1.5，在圈内。极点 −1 ± j2 距离 √5 ≈ 2.236 > 1.5，在圈外。', 'Z = 1，P = 0，所以逆时针 1 圈。']
    }, {
      t: '增益翻倍以后', stem: '开环 L = 16/[s(0.5s + 1)(0.1s + 1)]，P = 0。闭环有几个右半平面极点？',
      sol: ['负实轴交点在 −16/12 = −1.33，在 −1 左边。', '曲线顺时针绕 −1 两圈，N = 2，Z = 2。解方程 0.05s³ + 0.6s² + s + 16 = 0 得 0.23 ± j5.06，吻合。']
    }],
    mis: [['绕几圈就是有几个零点', ['圈数是 Z − P，极点会抵消零点。', '杆和坑会互相抵消，只能看出差几个。']],
      ['开环不稳定时，只要不绕 −1 就稳定', 'P > 0 时必须逆时针绕 P 圈，N = −P 才有 Z = 0。', 'hard'],
      ['顺时针逆时针都一样', ['方向决定符号。路怎样走，圈数就按同一方向记。', '正着走和倒着走，数出来的符号相反。']]],
    flow: [['每个因子各转各的', '辐角相加', '圈内转一圈', 'arg f = Σ − Σ'], ['数圈', '辐角原理', '零点减极点', 'N = Z − P'], ['放大路径', 'D 形路', '包住右半平面', 'f = 1 + L'], ['判稳定', '奈奎斯特', '看绕 −1 几圈', 'Z = N + P']],
    refs: {
      cn: '复变函数中的辐角原理；自控原理中的奈奎斯特稳定判据，多用“N = P − Z”一类写法，看清圈数方向的约定。',
      de: 'Funktionentheorie 的 Argumentprinzip、Windungszahl；Regelungstechnik 的 Nyquist-Kriterium，多画 ω ≥ 0 一半，用角度变化量表述。',
      en: 'Complex analysis：argument principle, winding number；control texts：Nyquist stability criterion, encirclements of −1.',
      diff: '本课和控制入门一致：D 形路顺时针走，顺时针圈数记 N，Z = N + P。有的书逆时针记正，写成 N = P − Z，数值一样、符号相反。'
    },
    link: [['控制入门第 11 章：奈奎斯特与裕度', '../控制入门/index.html#ch11'], ['控制入门第 7 章：稳定性', '../控制入门/index.html#ch7']],
    key: [['圈内零点 +1，极点 −1', 'w0'], ['映像圈数 = Z − P', 'w1'], ['Z = N + P', 'w2']],
    sum: '沿闭合路走一圈，映像绕原点的圈数等于路内零点数减极点数。取 f = 1 + L、路包住右半平面，就得到奈奎斯特判据 Z = N + P。',
    sumS: '走一圈，箭头转几圈，就是里面坑比杆多几个。把圈放到右半边，就知道系统会不会发散。',
    cheat: [['N = Z − P', '辐角原理'], ['Z = N + P', '顺时针为正'], ['f = 1 + L', '绕 0 等于 L 绕 −1'], ['L ≈ K/(εe^{jθ})', '原点极点 → 大半圆'], ['L(j√20) = −K/12', '本章例子临界']],
    quiz: [
      quiz(['圈内有 1 个零点 3 个极点，映像绕原点几圈？（逆时针走）', '圈里有 1 个零点、3 个极点。逆时针走一圈，箭头怎么转？'], ['顺时针 2 圈', '逆时针 2 圈', '逆时针 4 圈'], 0, ['Z − P = −2，负号表示顺时针。', '正转 1 圈，倒转 3 圈，合起来倒转 2 圈。倒着就是顺时针。']),
      quiz('零点在圈外。沿圈走一遍，箭头一共净转几圈？', ['0 圈', '1 圈', '半圈'], 0, '箭头只是晃了晃，回到起点时指向和出发时一样。'),
      { ...quiz('开环稳定，闭环稳定的条件是？', ['曲线不圈 −1', '曲线绕 −1 一圈', '曲线经过 −1'], 0, 'P = 0，Z = N。'), hard: true },
      { ...quiz('开环有一个右半平面极点，闭环稳定时需要？', ['逆时针绕 −1 一圈', '顺时针绕一圈', '不绕'], 0, 'N = −P = −1。'), hard: true },
      { ...quiz('K/[s(0.5s + 1)(0.1s + 1)] 的临界增益是？', ['12', '6', '20'], 0, '交点 −K/12 = −1。'), hard: true },
      { ...quiz('本章的 K = 4。K 再放大到几倍，闭环开始不稳定？', ['3 倍', '4 倍', '12 倍'], 0, '交点在 −1/3，放大 3 倍到达 −1，即 K = 12。'), hard: true }
    ]
  });
})();
