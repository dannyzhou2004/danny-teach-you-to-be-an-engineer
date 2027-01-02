(() => {
  const { values, stat, quiz, lessonStep, line3 } = ControlLesson;
  const w0 = Math.sqrt(7);
  const uses = [
    ['复数与相位', '一个实数只能记一条轴上的位置。', '用两个坐标记长度与朝向，能看清相位如何改变。', ['把手机从竖持转 90°，同时核对横向和纵向。', '在两路相差 90° 的编码器正弦信号上判断转向。']],
    ['从转动读波形', '只看旋转的一根箭头，不好读出随时间的变化。', '跟着箭头在横轴上的投影，就能看到完整波形。', ['读汽车轮子上标记的水平位置。', '电机编码器一圈产生一轮正弦，转满一圈检查读数是否回到起点。']],
    ['实部与包络', '只知道晃动快慢，还不知道它会不会停。', '读出包络，能估计偏差会剩多少。', ['定速开启后观察 1 s 内速度偏差是否降到原来的约 37%。', '给小电机做一次扰动试验，比较两台驱动器 1 s 后的偏差比例。']],
    ['s 平面', '需要同时比较振荡频率和衰减快慢。', '看一对共轭极点就能估计周期和幅度变化。', ['估算定速后车速还要晃多久。', '从试验曲线检查传动装置的振铃。']]
  ];
  M3D.story('s-motion', {
    title: '一支箭头怎样变成阻尼波形', cam: { th: 0.44, ph: 0.47 },
    steps: [
      lessonStep('两个坐标才找得到箭头尖', '车速偏差的一个读数，能说清它正处在哪段振荡吗？',
        '曲线两次通过同一高度，一次在上升，另一次在下降。只给一个横坐标无法标出旋转箭头所在的位置。用 x 记水平分量，b 记竖直分量，写成 x + jb。乘 j 表示转过 90°；连续乘两次 j 就掉头，所以 j² = −1。',
        '一支长 1 的箭头指向右，每转 90° 换一个朝向。记下左右和上下两个数，才知道箭头尖在哪。',
        '两个分量合起来才能标出一个位置。', uses[0],
        { g: quiz('先向右，连续左转两次 90° 后指向哪里？', ['向上', '向左', '向右'], 1, '两次四分之一圈合成半圈。'), ks: '左右和上下两个数，才能定一个位置。', note: 'j 写在竖直分量前面，用来区分两条轴。' }),
      lessonStep('沿时间轴拉出螺旋', '侧面和底面上为什么各有一条波？',
        '箭头在横截面内匀速旋转，时间轴向右延伸，把每一刻的箭头尖接成螺旋。侧面保留余弦坐标，底面保留正弦坐标。初始方向取实轴正向，长度为 1，旋转角为 ωt，其中 ω 是角速度，t 是时间。此时欧拉公式直接给出两个坐标，不需要另求导。',
        '箭头边转，时间边往前走，尖端画出一条螺旋。两块面上各留下一条波。',
        '一条螺旋可以投出两条错开的波。', uses[1], { note: '图中两块投影面固定在螺旋旁边，颜色和读数对应。' }),
      lessonStep('螺旋渐渐收口', '变小以后还花同样的时间转一圈吗？',
        '把 σ 设为 −1 s⁻¹，σ 是复频率 s 的实部。箭头长度随 e^{σt} 下降，绕轴转动的角速度 ω 仍不变。侧面和底面投影同时变矮，连续波峰之间的时间不变。到 1 s 时，长度是起点的约 36.8%。',
        '螺旋往里收，两条影子都变矮。转的快慢没变，所以每轮仍隔一样久；1 s 后只剩约 37% 长。',
        '收口决定幅度，圈与圈之间的距离决定周期。', uses[2],
        { g: quiz('转得一样快，螺旋收口后相邻两轮隔多久？', ['时间不变', '时间减半'], 0, '这里只改箭头长度。') }),
      lessonStep('让两支箭头方向相反', '真实车速读数里，虚部去了哪？',
        '实系数方程的非实根成共轭对。对初相位为零且等权的示范，两支箭头长度相同，转速大小相同，方向相反。它们的竖直分量一正一负，正好抵消；水平分量相同，相加后仍是实数。这里画平均值，以便和单支的水平投影对齐。',
        '一支箭头往上转，另一支往下转，上下部分正好抵消。剩下左右变化，就是能量到的那条波。',
        '成对的旋转合起来给出一条真实波形。', uses[1], { qs: '量到的车速是一个实数，上下那部分去哪了？', note: '相加得到两倍的水平分量，图中取平均以保持原来的显示尺度。' }),
      lessonStep('在地图上读一对点', '两个坐标分别告诉我们什么？',
        '这台小电机在比例增益 K = 4 时，极点为 −1 ± j√7。横坐标决定幅度随时间缩小，纵坐标的绝对值 √7 rad/s 用来算旋转周期。用一圈的弧度除以角速度得到约 2.37 s。读剩余幅度时只用横坐标，不看此刻波形到了上半圈还是下半圈。',
        '看这一对点：左右在 −1，离横线约 2.65。左右的数管消得快慢，上下的数说明约 2.4 s 晃一圈。',
        '一个坐标读周期，另一个读剩余幅度。', uses[3], { ks: '上下看周期，左右看还剩多大。', note: '读到的剩余幅度是包络比例，不是这一秒的瞬时车速。' })
    ],
    build(W) {
      const axes = line3(W, 0x9ca9bb, 2), spin = line3(W, 0xa489ef);
      const cosine = line3(W, 0x62a9ff), sine = line3(W, 0xffc857), partner = line3(W, 0x63d5af);
      const guideCos = line3(W, 0x62a9ff, 2), guideSin = line3(W, 0xffc857, 2);
      const a = W.arrow(0xa489ef), b = W.arrow(0x63d5af);
      const origin = [-2.7, 1.65, 0], factor = 1.05, limit = 5;
      const side = W.add(new W.T.Mesh(new W.T.PlaneGeometry(5.4, 2.45),
        new W.T.MeshBasicMaterial({ color: 0x62a9ff, opacity: 0.13, transparent: true, depthWrite: false, side: W.T.DoubleSide })));
      const floor = W.add(new W.T.Mesh(new W.T.PlaneGeometry(5.4, 2.4),
        new W.T.MeshBasicMaterial({ color: 0xffc857, opacity: 0.13, transparent: true, depthWrite: false, side: W.T.DoubleSide })));
      side.position.set(0, 1.65, -1.35);
      floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.25, 0);
      side.userData.nofit = floor.userData.nofit = true;
      axes.draw([origin, [2.7, origin[1], 0]]);
      let index, time;
      function paint() {
        const re = index >= 2 ? -1 : 0, im = index ? (index === 4 ? w0 : 2) : 0;
        const frame = t => origin[0] + (index ? t * 1.08 : 0);
        function point(t, sign = 1) {
          const v = index ? Ctl.mode(re, sign * im, t) : Ctl.mode(0, Math.floor(t / 1.35) * Math.PI / 2, 1);
          return [frame(t), origin[1] + factor * v.re, factor * v.im];
        }
        const tip = point(time), mate = point(time, -1), base = [tip[0], origin[1], 0];
        W.setArrow(a, base, [0, tip[1] - base[1], tip[2]]);
        W.setArrow(b, base, [0, mate[1] - base[1], mate[2]]);
        b.visible = index >= 3;
        const samples = values(time, t => point(t), 120).map(p => p[1]);
        spin.draw(samples);
        cosine.draw(samples.map(([x, y]) => [x, y, -1.32]));
        sine.draw(samples.map(([x, , z]) => [x, 0.28, z]));
        partner.draw(values(time, t => point(t, -1), 120).map(p => p[1]));
        side.visible = floor.visible = spin.line.visible = cosine.line.visible = sine.line.visible = index > 0;
        partner.line.visible = index >= 3;
        guideCos.draw([tip, [tip[0], tip[1], -1.32]]);
        guideSin.draw([tip, [tip[0], 0.28, tip[2]]]);
        guideCos.line.visible = guideSin.line.visible = index > 0;
        const v = index ? Ctl.mode(re, im, time) : Ctl.mode(0, Math.floor(time / 1.35) * Math.PI / 2, 1);
        W.hud(M3D.rows([['时间', U.f(time, 2, 's')], ['侧面 · 余弦分量', U.f(v.re, 2)], ['底面 · 正弦分量', U.f(v.im, 2)],
          ...(im ? [['一圈用时', U.f(2 * Math.PI / im, 2, 's')], ['箭头长度', U.f(v.mag, 2)]] : [])]));
      }
      return {
        step(i) {
          index = i; time = 0;
          W.extent = [[-3, 3], [0, 3.1], [-1.6, 1.4]];
          W.label('t', '时间 t', [2.75, 1.65, 0]);
          if (i > 0) {
            W.label('cos', '侧面投影', [-1.1, 2.72, -1.32], 'blue');
            W.label('sin', '底面投影', [0.2, 0.28, 1.18], 'volt');
          }
          paint();
        },
        update(dt) { if (dt > 0) { time = (time + dt) % (index ? limit : 4.05); paint(); } }
      };
    }
  });

  Course.chapter({
    id: 'ch3', n: 3, lite: true, t: '复数和 s', de: 'Komplexe Zahlen und s-Ebene', s: '看两个坐标，读出晃得多快、会不会停',
    h: 's 的两个坐标，分开管衰减和晃动',
    lede: ['指针晃得快，摆幅就一定缩小得快吗？先用一支箭头表示一个复数。再让箭头边转边缩短，观察它在横轴上的投影。我们用 s 的两个坐标分别记录长度变化和旋转快慢。', '车速在目标附近一上一下时，先问多久晃一圈，再问多久会小下去。读两个坐标，就能分开回答。'],
    open: { q: ['两组车速波动的周期一样，一组很快变小，一组久久不变。它们的极点哪个坐标不同？', '两个晃动一样快，一个很快消下去，一个一直晃。图上那两个点差在哪？'],
      o: ['左右位置不同（实部）', '上下位置不同（虚部）', '两个都得不同'], a: 0,
      ans: ['同频时虚部绝对值相同。衰减由实部决定；能看到的振荡还要求该模态在响应中有非零系数。', '两个一圈一样久，所以离横线一样远。差别在左右位置：从 0 挪到 −1，1 s 后就只剩约 37%。'],
      can: ['怎样读一支复数箭头？', '哪个坐标决定振荡周期？', '怎么看出 1 s 后幅度剩多少？'] },
    kp: ['复数的表示与乘法', '复指数与包络', '由极点读周期和幅度'], story: 's-motion', pre: [],
    intu: { p: [['先画一支从原点指向 (3, 4) 的箭头。写成 3 + j4，实部是 3，虚部是 4，长度是 5。换到 s 平面，点 s = σ + jω 描述一种随时间变化的运动。横坐标 σ 给增长或衰减的速率，纵坐标 ω 给旋转角速度。', '把晃动看成一支边转边缩的箭头。缩得快慢看左右，转得快慢看上下。']],
      why3: ['s 平面', [uses[3][1], '只看一条波，分不清它快不快、停不停。'], [uses[3][2], '看一对点，就能估出多久晃一圈、多久消下去。'], [[uses[3][3][0], '车速定住以后，估还要晃多久。'], uses[3][3][1]]] },
    eq: [['z = x + jy，j² = −1', 'x、y 是复平面的实、虚坐标；这里的 y 仅为坐标。'],
      ['|z| = √(x² + y²)，arg z = atan2(y, x)', '箭头非零时才有角度。乘积长度相乘、角度相加。'],
      ['e^{st} = e^{σt}(cos ωt + j sin ωt)', 'e 是自然指数的底数，t 是时间，s = σ + jω。实部 σ 为负时包络衰减，虚部坐标 ω 非零时有旋转。'],
      ['P = 2π/|ω|，A(t)/A(0) = e^{σt}', 'ω 非零时 P 才有意义。A(t) 量包络，瞬时读数还取决于相位。若给的是每秒转几圈的频率 f，先换成 |ω| = 2πf。']],
    w: [
      { title: '让两个复数相乘', only: 'hard', how: ['第一支箭头长度为 1、角度为 30°。改变第二支的幅角和长度，对照乘积。', '把第二支箭头转一转、拉一拉。看结果朝哪边、变多长。'], ui: 'ctls / plot / stats',
        after: '乘积的长度等于两支箭头的长度相乘；方向从第一支再转过第二支所给的带符号角度。',
        try: [['把第二支角度设为 60°，长度设为 1.5。', '第一支是 30° 且长度为 1，所以乘积指向 90°，长度是 1.5。']], why3: uses[0],
        init(ui) {
          const s = U.controls(ui.ctls, ui.id, [{ k: 'deg', label: '第二支角度', min: -180, max: 180, step: 5, v: 60 },
            { k: 'length', label: '第二支长度', min: 0.25, max: 2, step: 0.25, v: 1.5 }], refresh);
          const view = U.canvas(ui.plot, Ctl.complexHeight, ({ ctx, w, h }) => {
            const a = Ctl.mode(0, Math.PI / 6, 1), b = Ctl.mode(0, s.deg * Math.PI / 180, 1);
            const c = Ctl.mode(0, (s.deg + 30) * Math.PI / 180, 1);
            U.phasor(ctx, { x: 14, y: 12, w: w - 28, h: h - 24 }, [
              { ...a, l: 'A', c: U.C.mut }, { re: b.re * s.length, im: b.im * s.length, l: 'B', c: U.C.gold },
              { re: c.re * s.length, im: c.im * s.length, l: 'AB', c: U.C.blue }
            ], { max: 2.25, ring: [1, 2] });
          });
          function refresh() { view.redraw(); U.stats(ui.stats, [stat('乘积长度', s.length), stat('乘积角度（未折回）', s.deg + 30, 0, '°')]); }
          refresh();
        }
      },
      { title: '拖动极点，看波形怎样变', lite: { stat: ['一圈用时', '1 s 后包络相对起点'] }, how: ['点上方四种区域中的一个，先看代表性的波形。再在左图拖红叉，或聚焦后用方向键逐格移动；看右图里每一轮的高度和间隔分别怎么变。', '拖左图的红叉。左右拖，看右图晃动消得快慢；上下拖，看晃得快慢。'], ui: 'chips / plot + plot2 / stats',
        guess: quiz('把红叉只往左拖，高度不变，波形会怎样？', ['消得更快', '晃得更快', '越晃越大'], 0, '往左只改缩小的快慢，波峰之间的时间不变。'),
        after: ['蓝线是车速偏差的一个可能形状，金色虚线包住每一轮的幅度。左半边离虚轴越远，幅度消失越快；右半边方向相反。离横轴越远，每轮晃得越快；放回横轴，曲线就不再来回摆。', '左半边越晃越小，右半边越晃越大。为什么放在横线上不晃？那里没有转动。'], why3: ['s 平面', uses[3][1], uses[3][2], uses[3][3]],
        try: [['先选“左半边 · 越晃越小”，把点向左拖，保持高度不变。再保持横坐标不变，向上拖离横轴。', '第一步只让波形更快缩小，峰间距不变。第二步缩短周期，同一时刻的包络高度不变。']],
        init(ui) {
          let point = { re: -1, im: w0 };
          const plane = Ctl.plane(ui.plot, () => point, p => { point = p; refresh(); });
          const wave = Ctl.plot(ui.plot2, () => {
            const end = 4, limit = 1.15 * Math.max(1, Ctl.mode(point.re, 0, end).mag);
            return { xr: [0, end], yr: [-limit, limit], ylabel: 'A(t)', traces: [
              { points: values(end, t => Ctl.mode(point.re, point.im, t).re) },
              ...[-1, 1].map(sign => ({ points: values(end, t => sign * Ctl.mode(point.re, 0, t).mag), color: 'gold', dash: [4, 4] }))
            ] };
          });
          const modes = { left: { re: -1, im: w0 }, right: { re: 0.5, im: 2 },
            vertical: { re: 0, im: 2 }, horizontal: { re: -1, im: 0 } };
          U.chips(ui.chips, [{ k: 'left', label: '左半边 · 越晃越小' }, { k: 'right', label: '右半边 · 越晃越大' },
            { k: 'vertical', label: '虚轴 · 一直晃' }, { k: 'horizontal', label: '实轴 · 不晃' }], k => { point = modes[k]; refresh(); }, 'left');
          function refresh() {
            plane.redraw(); wave.redraw();
            U.stats(ui.stats, [stat('实部 σ', point.re, 2, 's⁻¹'), stat('虚部大小 |ω|', point.im, 2, 'rad/s'),
              point.im ? stat('一圈用时', 2 * Math.PI / point.im, 2, 's') : { l: '一圈用时', v: '无振荡' },
              stat('1 s 后包络相对起点', 100 * Ctl.mode(point.re, 0, 1).mag, 1, '%')]);
          }
          refresh();
        }
      },
      { title: '只改左右位置（实部）', how: ['三种情况使用同一转速。先选等幅，数相邻波峰隔多久，再选衰减或增长；比较每轮的高度和横向间隔。', '三个按钮，转的快慢一样。点一点，看波峰一轮比一轮高还是低。'], ui: 'chips / plot / stats', after: ['每一条曲线从相同高度出发，三种选择只改幅度随时间的变化。', '为什么周期不变？三条只改了左右位置，转的快慢没动。'], guess: quiz('从“衰减”换到“等幅”，晃一圈的时间变不变？', ['变长', '不变', '变短'], 1, '只改了左右位置。上下位置决定一圈多久。'), try: [['在衰减与等幅之间切换。', '周期读数保持约 2.37 s，1 s 后的包络从约 36.8% 变为 100%。']], why3: ['实部与包络', [uses[2][1], '只知道晃得多快，还不知道它会不会停。'], uses[2][2], [[uses[2][3][0], '推一下秋千，一下比一下荡得低。'], uses[2][3][1]]],
        init(ui) {
          let re = -1;
          const state = { decay: -1, level: 0, grow: 0.3 };
          const view = Ctl.plot(ui.plot, () => ({ xr: [0, 5], yr: [-5, 5], ylabel: 'A(t)', traces: [{ points: values(5, t => Ctl.mode(re, w0, t).re) }] }));
          function refresh() { view.redraw(); U.stats(ui.stats, [stat('1 s 后包络相对起点', 100 * Ctl.mode(re, 0, 1).mag, 1, '%'), stat('振荡周期', 2 * Math.PI / w0, 2, 's')]); }
          U.chips(ui.chips, [{ k: 'decay', label: '衰减' }, { k: 'level', label: '等幅' }, { k: 'grow', label: '增长' }], k => { re = state[k]; refresh(); }, 'decay');
          refresh();
        }
      },
      { ...ControlPractice.block('poles','只看极点，能预报多久晃一圈吗？',uses[3]), only: 'hard' }
    ],
    derive: [['把实部和虚部分开：', 's = σ + jω 中 σ 是实部，ω 是虚部坐标，j 表示四分之一圈旋转，t 是时间。利用指数规则分开 e^{σt} 和 e^{jωt}。当 ω、t 均为实数且角度 ωt 用弧度时，直接用欧拉公式读横向余弦、竖向正弦。这里先记住怎么用。'],
      ['用一整圈读周期：', '相位变化 ωP 是 ±2π，所以周期为 2π/|ω|。ω = 0 时没有周期振荡。'],
      ['配成实波形：', '实系数模型的非实极点成对出现，等权相加时虚部互相抵消。一般的共轭系数改变实波形的幅度和初相位。'],
      ['为什么虚部不影响幅度：', 'e^{jωt} = cos ωt + j sin ωt 的长度是 √(cos² ωt + sin² ωt) = 1，只转不伸缩。所以 |e^{st}| = e^{σt}，幅度全部交给实部 σ。'],
      ['每一圈缩小同一个比例：', '相隔一个周期 P，包络比为 e^{σP} = e^{2πσ/|ω|}。对 −1 ± j√7，P ≈ 2.37 s，每圈只剩约 9.3%。这个比例只由 σ 与 ω 的比值决定，也就是点与原点连线的方向：同一条射线上的点，每圈缩得一样多。第 6 章的阻尼比 ζ = −σ/√(σ² + ω²) 说的就是它，这里 ζ = 1/√8 ≈ 0.354。']],
    ex: { t: '读出电机的主要振荡', stem: 'K = 4 的电机闭环极点为 −1 ± j√7，响应中这一模态确实出现。读周期和 1 s 后包络。', sol: [
      '先用虚部绝对值求周期。√7 约为 2.65 rad/s，每圈走过 2π rad，故 2π/√7 约为 2.37 s。',
      '再用实部求同一时刻的包络。实部是 −1 s⁻¹，乘上 1 s 后代入指数，幅度就剩 e^{−1}，约 36.8%。',
      '周期描述波峰间的时间，36.8% 描述包络。瞬时曲线还取决于初相位。'
    ] },
    mis: [['虚部越大，晃动一定越大', ['虚部决定角速度，幅值由系数和实部共同决定。', '离横轴更远，晃得更快。晃得大不大还要看另外的量。']],
      ['点在虚轴就会逐渐停下', ['非零虚轴单极点的非零响应项为等幅振荡。', '点在正中线上，已经有的晃动会一直保持。']]],
    flow: [['确定坐标', '读 σ 和 ω', '先标横坐标和到横轴的距离'], ['读转动', '用 |ω| 读周期', '看一圈多久', 'P = 2π/|ω|'],
      ['读包络', '用 σ 读衰减或增长', '看幅度剩多少', 'e^{σt}'], ['合成实响应', '共轭项配对', '回到真正会画出来的曲线']],
    refs: { cn: '自动控制原理用复频率与 s 平面描述模态。', de: 'Regelungstechnik 使用 komplexe Frequenz、Polstelle 与 s-Ebene。', en: 'Control systems 使用 complex frequency、pole 与 s-plane。',
      diff: '本课用 j 表示虚数单位；数学书经常写 i。频率 f 用 Hz，角频率 ω 用 rad/s。' },
    link: [['想知道为什么：复数相乘就是转和伸','../变换小课/index.html#ch1'],['电路入门：相量与正弦稳态', '../电路入门/index.html#ch8']],
    key: [['先把复数画成箭头', 'w0'], ['周期看虚部', 'w1'], ['包络看实部', 'w2']],
    sum: '极点实部定包络增长率，虚部定振荡角速度，系数决定该模态在实际曲线中的幅度和相位。',
    sumS: '左右看晃动会不会小下去，上下看晃一圈要多久。',
    cheat: [['P = 2π/|ω|', 'ω 非零时的周期'], ['A(t)/A(0) = e^{σt}', '包络倍率'], ['arg(AB) = arg A + arg B', '角度允许相差整圈']],
    quiz: [
      quiz('左右位置（实部）相同，上下距离（虚部）翻倍，周期怎么变？', ['加倍', '减半', '不变'], 1, '每秒转过的角度翻倍。'),
      quiz('两个点在左右 −1、上下 ±2.65。1 s 后晃动大约剩多少？', ['37%', '不变', '0'], 0, '左右位置 −1 给出约 37%。'),
      { ...quiz('复数相乘时，两个角度怎样处理？', ['相加', '相乘', '保持第一个'], 0, '乘法叠加转角。'), hard: true },
      { ...quiz('想让包络在 1 s 后不超过起点的 5%，极点实部要多小？', ['σ ≤ −1', 'σ ≤ −2', 'σ ≤ 约 −3'], 2, '由 e^{σ} ≤ 0.05 得 σ ≤ ln 0.05 ≈ −3.0。虚部多大都不影响。'), hard: true }
    ]
  });
})();
