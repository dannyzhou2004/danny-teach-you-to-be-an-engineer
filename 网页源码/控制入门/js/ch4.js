(() => {
  const { values, stat, quiz, lessonStep, box, line3 } = ControlLesson;
  const speed = t => -Math.expm1(-2 * t);
  const uses = [
    ['时域方程', '先要有能验算的时间曲线。', '从电机的初始转速和加速规律可以算出任意时刻的读数。', ['测汽车从静止起步后 0.5 s 的实际车速。', '向小电机施加 1 V，用半秒读到的 0.63 rad/s 核对惯性模型。']],
    ['拉普拉斯变换', '带初值的微分方程用普通代数更好整理。', '给时间曲线做加权，再把微分方程写成关于 s 的式子。', ['推算定速时车速多久接近目标。', '从电机方程预估开机速度。']],
    ['基本变换对', '每次从定义重算会重复很多工作。', '把常见时间曲线与 s 写法对应起来。', ['认出车速记录里逐渐消失的变化。', '恢复电机试验的暂态波形。']],
    ['部分分式与反变换', '较复杂的分式要整理成能查表的形状。', '拆出各项，查回时间曲线，再把它们加在一起。', ['比较定速车两段不同快慢的变化。', '用电机在 1 V 下的升速曲线，比较起点 0 与终点 1 rad/s。']],
    ['初值与终值', '两个起点条件都通过、曲线也确实收敛，才有依据继续核对最终读数。', '先检查条件，再判断开始值和能否停到某个值。', ['核对上坡前后两端车速。', '代回初速和稳态指令检查驱动计算。']]
  ];
  const pairs = [
    ['step', '常数 1', '1/s', () => 1, 'Re s > 0'],
    ['ramp', '斜坡 t', '1/s²', t => t, 'Re s > 0'],
    ['decay', '衰减指数 e^{−2t}', '1/(s + 2)', t => Ctl.decay(2, t), 'Re s > −2'],
    ['double', '先升后降 t·e^{−2t}', '1/(s + 2)²', t => t * Ctl.decay(2, t), 'Re s > −2'],
    ['sin', '正弦 sin 2t', '2/(s² + 4)', t => Math.sin(2 * t), 'Re s > 0'],
    ['cos', '余弦 cos 2t', 's/(s² + 4)', t => Math.cos(2 * t), 'Re s > 0'],
    ['damped', '阻尼正弦 e^{−t}sin 2t', '2/((s + 1)² + 4)', t => Ctl.mode(-1, 2, t).im, 'Re s > −1']
  ];
  const poles = [
    [[0, 0]], [[0, 0]], [[-2, 0]], [[-2, 0]], [[0, 2], [0, -2]], [[0, 2], [0, -2]], [[-1, 2], [-1, -2]]
  ];
  const signs = ['起步就是 1，之后不动。', '从 0 开始，一直按固定速度增加。', '从 1 开始，越往后下降越慢。',
    '先从 0 升起，到头后又降回 0。', '从 0 向上穿过横轴。', '从 1 出发，随后降低。', '从 0 开始振荡，后面的峰越来越低。'];
  const poleText = ['原点一个单极点。', '原点一个二重极点。', '实轴 −2 处一个单极点。', '实轴 −2 处一个二重极点。',
    '虚轴上 ±j2 两个单极点。', '虚轴上 ±j2 两个单极点，分子与正弦不同。', '左半平面 −1 ± j2 两个单极点。'];
  M3D.story('laplace-motor', {
    title: '用两种办法算一台电机', cam: { th: 0.3, ph: 0.42 },
    steps: [
      lessonStep('先在时间里算', '电机从静止上电后，怎样找到每个时刻的转速？',
        '给小电机 1 V，初速为 0。令 v 为转速，t 为时间，v′ 为转速对时间的导数，方程是 0.5v′ + v = 1。把 v 移到右边，就看出剩余速度差越大，加速越快。直接解要分离变量、积分，再用初速确定积分常数。',
        '电机刚通电时涨速最快，越靠近 1 rad/s 涨得越慢。想知道半秒时多快，得把这段变化算出来。',
        '先拿到一条能独立核对的曲线。', uses[0], { note: '这里的电机是线性模型，电压保持 1 V。' }),
      lessonStep('先看指数，再看变换', '哪一种曲线的变化率始终是高度的同一倍？',
        '指数 e^{st} 的导数是 s·e^{st}，其中 s 是复频率，t 是时间。试探 s 取实数时，可以直接在图上量斜率除以高度。以平方曲线作对照，它的比值会随时间改变。用指数作组成成分时，每一项求导仍是原来的形状，只换倍数；重根可以带上时间因子。变换用同一个 s 的指数权重处理整个时间信号，于是微分能改写成乘 s 和一项起点修正。',
        '指数曲线有个怪脾气：爬得多快，总是当时高度的固定几倍。这个脾气让我们能换一种算法。',
        '指数曲线的变化率和自身高度成固定比例。', uses[1],
        { qs: '哪种曲线，越高就爬得越快？', ks: '指数曲线越高，爬得越快。', g: quiz('在指数曲线上把测量点移到后面，斜率相对高度的倍数会变吗？', ['会', '不会'], 1, '固定试探值时，斜率和高度同时按同一比例改变。'),
          note: '图中用实数 s 演示；带振荡的复数情形沿用同一导数规则。' }),
      lessonStep('用小抄认出两种成分', '为什么一条升速曲线可以拆成高低两条？',
        '上带固定在 1 rad/s，下带从 −1 rad/s 逐渐回到零。下带的衰减率是 2 s⁻¹，所以对应 s = −2 的实极点。上带对应 s = 0 的常值项。把同一时刻的两条带子相加，就是转速。',
        '金色带一直是 1 rad/s。红色带开头比零低 1，再慢慢回到零；两条相加就是转速。',
        '先认出各自的形状，再逐时刻相加。', uses[2], { note: '红带是表示速度差的数学分量，并不表示电机正在反转。' }),
      lessonStep('把两条算法叠起来', '从两条成分查回来的转速能对上吗？',
        '静止起步时，转速的变换为 V(s) = 1/[s(0.5s + 1)]。分子、分母同时乘 2，得到 2/[s(s + 2)]。拆成 1/s − 1/(s + 2)，查表后逐点相加。绿色虚线与蓝色直接解重合。',
        '把两条带子逐点相加，绿线正好盖住直接算出的蓝线。半秒时都约 0.63 rad/s。',
        '查表回来的结果要用原曲线核对。', uses[3], { note: '直接解用时间模型，叠线用按变换表得到的两个成分。' }),
      lessonStep('换一个起点', '初速改成 0.5 rad/s，哪一条带子要变？',
        '现在电机初速是 0.5 rad/s，输入与电机参数保持不变。变换转速的导数时，要减去这个初值。终值仍是 1 rad/s，所以常值分量不变。衰减分量改为从 −0.5 rad/s 起步，才能对上新的初速。',
        '这次上电前，电机已经转到 0.5 rad/s。金带不变，红带只要从比零低 0.5 开始。',
        '先定起点和终点，再检查变换有没有漏初值。', uses[4],
        { ks: '先看从哪起步，最后停在哪。', g: quiz('初速变了，哪一部分应随之改变？', ['持续到最后的 1 rad/s', '慢慢消失的那一部分'], 1, '稳态输入没变，变化只来自初始转速。') })
    ],
    build(W) {
      box(W, [1.45, 0.34, 1.25], 0x455b70, [-1.65, 0.2, 1.3]);
      const rotor = W.add(new W.T.Mesh(new W.T.CylinderGeometry(0.56, 0.56, 0.21, 32), W.mat(0x5c7290)));
      rotor.rotation.x = Math.PI / 2; rotor.position.set(-1.65, 1.05, 1.3);
      const pointer = W.arrow(0x72b5ff);
      const direct = line3(W, 0x61a7ff), inverse = line3(W, 0x64d6a0, 181, 0.026, 3);
      function band(color) {
        const segments = 120, xyz = new Float32Array(6 * (segments + 1)), indices = [];
        for (let j = 0; j < segments; j++) {
          const k = 2 * j;
          indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
        const geom = new W.T.BufferGeometry(), attr = new W.T.BufferAttribute(xyz, 3);
        geom.setIndex(indices); geom.setAttribute('position', attr);
        const mesh = W.add(new W.T.Mesh(geom,
          new W.T.MeshBasicMaterial({ color, side: W.T.DoubleSide })));
        mesh.userData.nofit = true; mesh.frustumCulled = false;
        return { mesh, draw(end, sample) {
          for (let j = 0; j <= segments; j++) {
            const t = end * j / segments, x = -2 + 1.1 * t, y = 1.15 + 1.02 * sample(t);
            xyz.set([x, y, -0.75, x, y, -0.55], 6 * j);
          }
          attr.needsUpdate = true;
        } };
      }
      const constant = band(0xf3bd55), decay = band(0xff807b);
      const axis = line3(W, 0x9ca9bb, 3);
      axis.draw([[-2, 2.45, 0], [-2, 1.15, 0], [2.4, 1.15, 0]]);
      let i, t;
      function paint() {
        const initial = i === 4 ? 0.5 : 0;
        const state = Ctl.motorHold({ y: 0, v: initial }, 1, t);
        W.setArrow(pointer, [-1.65, 1.05, 1.43], [0.5 * Math.cos(state.y), 0.5 * Math.sin(state.y), 0]);
        const draw = (curve, fn, z, offset = 0) => {
          curve.draw(values(t, at => fn(at), 120).map(([at, v]) => [-2 + at * 1.1, 1.15 + 1.02 * v + offset, z]));
        };
        draw(direct, at => Ctl.motorHold({ y: 0, v: initial }, 1, at).v, 0);
        constant.draw(t, () => 1);
        decay.draw(t, at => (initial - 1) * Ctl.decay(2, at));
        draw(inverse, at => 1 + (initial - 1) * Ctl.decay(2, at), 0.012, 0.006);
        constant.mesh.visible = decay.mesh.visible = i >= 2;
        inverse.line.visible = i >= 3;
        W.hud(M3D.rows([['时间', U.f(t, 2, 's')], ['直接解转速', U.f(state.v, 3, 'rad/s')],
          ...(i >= 3 ? [['查表叠加', U.f(1 + (initial - 1) * Ctl.decay(2, t), 3, 'rad/s')]] : [])]));
      }
      return {
        step(index) {
          i = index; t = 0;
          W.extent = [[-2.5, 2.6], [0, 2.6], [-0.95, 1.7]];
          W.label('sim', '转速', [-2, 2.45, 0]);
          W.label('time', '时间 t', [2.4, 1.15, 0]);
          if (i >= 2) {
            W.label('constant', '恒定分量', [1.45, 2.2, -0.75], 'volt');
            W.label('decay', '负的衰减分量', [-1.2, 0.38, -0.75], 'red');
          }
          paint();
        },
        update(dt) { if (dt > 0) { t = (t + dt) % 4; paint(); } }
      };
    }
  });

  Course.chapter({
    id: 'ch4', n: 4, lite: true, t: '拉普拉斯变换', de: 'Laplace-Transformation', s: '从电机微分方程变过去、算一遍、再回来',
    h: '把微分方程变成代数，再还原电机速度',
    lede: ['微分方程只告诉我们眼下加速多快。要找到每个时刻的读数，还要带着初值解方程。先求一次直接解，再学怎样把导数换成代数并查回曲线。',
      '电机接上 1 V，半秒转到约 0.63 rad/s，最后接近 1 rad/s。这条升速曲线，能用两条简单曲线拼出来吗？'],
    open: { q: ['用查表法求同一台电机的转速，电机开始时已经在转，能沿用静止起步的答案吗？', '电机上电前已经在转，还能照搬“从静止起步”的那条曲线吗？'],
      o: ['能，电压一样', '要重新带入起始转速', '只改最后的转速'], a: 1,
      ans: ['初值会通过微分变换进入 V(s)，改变暂态。这个稳定的一阶系统在输入不变时，初值只改变衰减项，终值仍为 1 rad/s。', '已经转到 0.5 rad/s，曲线就从 0.5 起步。终点还是 1 rad/s，变的只是前面那一段。'],
      can: ['不用变换时怎样算同一台电机？', '怎样拆项并查回时间曲线？', '怎样从方程和初值自己做一题？'] },
    kp: ['基本变换对', '带初值的微分性质', '部分分式与反变换', '初值与终值条件'], story: 'laplace-motor', pre: ['ch3'],
    intu: { p: [['本章盯住转速 v。电机从静止开始，接上 1 V，半秒后转速约为 0.63 rad/s。你要找的是任意时刻的 v(t)。', '难算的变化，拆成几条认识的曲线。'],
      ['第 3 章从一个点读出一种变化。现在把整条转速曲线 v(t) 写成 V(s)。小写 v 的自变量 t 是时间，大写 V 的自变量 s 是复频率。要求 1 s 的转速，先把 V(s) 查回 v(t)，再代入 t = 1。直接算 V(1) 得到的是加权积分。','每一条都查得到，最后逐点加起来，原来的曲线就回来了。'],
      ['容易混淆的两个 1/s：给 1 V 阶跃时，转速 V(s) 中的 1/s 来自输入。第 5 章从电压到转角的模型中也有 1/s，它来自把转速积分成角度。两个式子长得一样，表示的量不同。',null]], why3: ['拉普拉斯变换', [uses[1][1], '直接解这类题要分离变量、积分。'], [uses[1][2], '换一种写法，查表就能把曲线拼回来。'], [[uses[1][3][0], '估一估开机后风扇多久转稳。'], uses[1][3][1]]] },
    eq: [['F(s) = ∫_{0}^{∞} f(t)e^{−st}dt', '单边变换；本课普通信号在 t ≥ 0 考察，分段连续且增长有指数上界，在实部足够大时积分存在。'],
      ['ℒ{f′} = sF(s) − f(0+)', '此处在 t > 0 做普通微分，f 在 0 右边有有限初值且无冲激。二阶多扣 s·f(0+) 和 f′(0+)。'],
      ['f(0+) = lim_{s→+∞} sF(s)', 's 沿正实轴；f 在起点有有限右极限，无冲激，且变换存在。'],
      ['f(∞) = lim_{s→0+} sF(s)', '对本章有理 F(s)，先约分并确认 sF(s) 的全部极点在严格左半平面。']],
    w: [
      { title: '不用变换，先直接解一次', only: 'hard', how: ['先从 0.5v′ + v = 1 得到 v′ = 2(1 − v)：离最后的速度越远，加速越快。拖时间读出数值积分结果，然后用下面的步骤核对。', '起步时离最后的速度还远，电机加速最明显；接近 1 rad/s 时，加速就慢下来。拖到半秒，可以读到约 0.63 rad/s。'], ui: 'ctls / plot / stats',
        after: ['把只含 v 和只含 t 的部分分开：dv/(1 − v) = 2dt。积分后 −ln|1 − v| = 2t + C，C 是积分常数；v(0) = 0 给出 C = 0。因此 1 − v = e^{−2t}。再试 y″ + 4y′ + 4y = 0，起点 1、斜率 0：此时不能照搬变量分离，要试指数、处理重根，并定出两个常数。', '再把时间拖到 4 s，转速已接近 1 rad/s。本例只要知道起步时的转速。换成研究指针位置的二阶方程，还要记下起步时指针指在哪儿。'],
        try: [['先读零时刻，再读半秒，最后读 4 s。', '速度从 0 升到约 0.63 rad/s，4 s 时已接近 1 rad/s。']], why3: uses[0],
        init(ui) {
          const points = Ctl.step(Ctl.tf([1], [0.5, 1]), { end: 4, dt: 0.01 });
          const s = U.controls(ui.ctls, ui.id, [{ k: 't', label: '读数时间 / s', min: 0, max: 4, step: 0.01, v: 0.5 }], refresh);
          const read = () => points[Math.round(s.t * 100)][1];
          const view = Ctl.plot(ui.plot, () => ({ xr: [0, 4], yr: [0, 1.1], ylabel: 'v / (rad/s)', traces: [{ points }], marks: [{ x: s.t, y: read() }] }));
          function refresh() { view.redraw(); U.stats(ui.stats, [stat('直接积分转速', read(), 3, 'rad/s')]); }
          refresh();
        }
      },
      { title: '指数的斜率和高度为什么成固定比例', only: 'hard', how: [
          '先比较蓝色指数与红色平方曲线。把 t 从 1 s 拖到 2 s，查看读数里的斜率与高度之比。再改试探值 s，看看蓝线的比值怎样跟着变。',
          '两条线都可以在画出的地方量斜率。先把时间从 1 s 拖到 2 s，再看斜率分别是各自高度的几倍。蓝线的倍数保持不变，红线从 2 变成 1。'],
        ui: 'ctls / plot / stats',
        after: ['指数函数在求导后仍是同一种函数，仅多乘 s。对时间信号 f(t)，我们用 e^{−st} 加权整个信号再求和，得到对应这个试探 s 的数 F(s)；让 s 变化，就得到一整套描述。在积分收敛时，微分只需乘 s，再处理起点。',
          '蓝线的斜率始终是所在高度的同一倍。把试探值换成 0.5，这个倍数就一直是 0.5。这个特性让我们能换一种方法处理曲线里的变化快慢。'],
        try: [['试探值设为 0.5，依次选 1 s、2 s。', '蓝线两次都读 0.5，红线依次读 2 和 1。']], why3: uses[1],
        init(ui) {
          const s = U.controls(ui.ctls, ui.id, [{ k: 'sigma', label: '试探值 s / s⁻¹', min: -1, max: 1, step: 0.1, v: 0.5 },
            { k: 't', label: '量斜率的时间 / s', min: 0.5, max: 2, step: 0.05, v: 1 }], refresh);
          const f = t => Math.exp(s.sigma * t);
          const view = Ctl.plot(ui.plot, () => {
            const t = s.t, e = f(t), a = t * t, tang = (y, m) => [-0.16, 0.16].map(h => [t + h, y + m * h]);
            return { xr: [0, 2.2], yr: [0, 10], ylabel: '曲线高度', traces: [
              { points: values(2.2, f) }, { points: values(2.2, t => t * t), color: 'red' },
              { points: tang(e, s.sigma * e), color: 'blue', dash: [3, 3] },
              { points: tang(a, 2 * t), color: 'red', dash: [3, 3] }], marks: [{ x: t, y: e, color: 'blue' }, { x: t, y: a, color: 'red' }] };
          });
          function refresh() { view.redraw(); U.stats(ui.stats, [stat('蓝线 · 斜率除以高度', s.sigma * f(s.t) / f(s.t), 2), stat('红线 · 斜率除以高度', 2 * s.t / (s.t * s.t), 2)]); }
          refresh();
        }
      },
      { title: '同一个试探值怎样给时间曲线加权', only: 'hard', how: [
          '蓝线是电机转速。选正实数 s 后，把每个时刻的转速乘上该时刻的权重，得到金线。变换值是从零到无穷远的加权面积；图中的读数只累加画出的 5 s。',
          '蓝线展示从起步到接近 1 rad/s 的过程。把衰减调快，金线的尾部会更接近零。读数把图里 5 s 内的金线面积加起来。'], ui: 'ctls / plot / stats',
        after: ['s 是选来试探信号的复频率；不是电机的极点本身。能在定义式中使用哪些试探值，由积分是否存在决定。图中转速有界，正实数 s 使权重向零衰减，保证完整积分存在。', '滑块改变的是观察转速曲线的方法。电机还是用原来的电压，蓝线没有变。'],
        try: [['把试探值向右拖，看尾部和面积。', '越往右，金线后半段越低，5 s 的加权面积随之减小。']], why3: uses[1],
        init(ui) {
          const end = 5, n = 400;
          const s = U.controls(ui.ctls, ui.id, [{ k: 'sigma', label: '试探值 s / s⁻¹', min: 0.2, max: 3, step: 0.1, v: 1 }], refresh);
          const weighted = () => values(end, t => speed(t) * Ctl.decay(s.sigma, t), n);
          const view = Ctl.plot(ui.plot, () => ({ xr: [0, end], yr: [0, 1.05], ylabel: '曲线高度', traces: [{ points: values(end, speed) }, { points: weighted(), color: 'gold' }] }));
          function refresh() {
            view.redraw();
            const pts = weighted();
            const area = pts.slice(1).reduce((sum, [, y], i) => sum + (y + pts[i][1]) * end / (2 * n), 0);
            U.stats(ui.stats, [stat('5 s 内的加权面积', area, 3)]);
          }
          refresh();
        }
      },
      { title: '七对小抄，点开就能看波形', lite: { chip: ['step', 'decay', 'sin'], hide: ['plot2'] }, how: ['点选时间信号，看图、象函数和变换的成立范围。正弦和余弦的两个分子要分清。', '点一个名字，下面就会画出它的时间曲线。'], ui: 'chips / plot + plot2 / row / stats',
        after: ['同一位置的二重极点画成一个标记，文字标明重数。左边的波形还受分子影响，因此正弦与余弦可以共用一对极点。', '为什么只记这几条？复杂的曲线，大多能用它们叠出来。'], guess: quiz('“衰减指数”那条线，最后会走到哪里？', ['回到 0', '停在 1', '越走越高'], 0, '它从 1 出发，下降得越来越慢，最后贴近 0。'),
        try: [['先选正弦，再选余弦。', '两个极点还在虚轴原处；左图的起点换了。']], why3: ['基本变换对', [uses[2][1], '每次从头算，会重复很多工作。'], uses[2][2], [[uses[2][3][0], '热水放凉，一开始掉得快，后来掉得慢。'], uses[2][3][1]]],
        init(ui) {
          let pair = pairs[0];
          const view = Ctl.plot(ui.plot, () => {
            const points = values(4, pair[3]), ys = points.map(p => p[1]);
            return { xr: [0, 4], yr: [Math.min(-0.15, ...ys) - 0.1, Math.max(0.25, ...ys) + 0.1], ylabel: 'f(t)', traces: [{ points }] };
          });
          const map = Ctl.plot(ui.plot2, () => ({ xr: [-3, 1], yr: [-3, 3], xlabel: '实部 σ', ylabel: '虚部 ω', equal:true,
            marks: poles[pairs.indexOf(pair)].map(([x, y]) => ({ x, y, color: 'red' })) }));
          function refresh() {
            view.redraw(); map.redraw();
            const i = pairs.indexOf(pair);
            ui.row.innerHTML = '<p>' + $t(signs[i]) + ' <span class="hard">' + $t(poleText[i]) + '</span></p><p class="hard">' + KIT.sub($t(pair[2])) + ' · ' + $t(pair[4]) + '</p>';
            U.stats(ui.stats, [stat('开始时的值', pair[3](0)), stat('1 s 时的值', pair[3](1))]);
          }
          U.chips(ui.chips, pairs.map(([k, label]) => ({ k, label: $t(label).replace(/\s(1|t|t·e.*|e\^.*|(sin|cos) 2t)$/, '') })), k => { pair = pairs.find(x => x[0] === k); refresh(); }, pair[0]);
          refresh();
        }
      },
      { title: '变过去、整理、拆开、查回来', only: 'hard',
        how: ['从第一步开始逐项点击。左侧留下到目前为止的计算，右侧画出已知输入或已经认出的时间分量。拆出系数后再查表，最后才比较两种完整结果。',
          '先看电压接通。第三步会出现两条分量，一条一直是 1 rad/s，另一条从低于零的位置升回来。最后看它们相加，能不能盖住直接算出的转速。'],
        ui: 'chips / row + plot / stats', why3: uses[3],
        after: ['核对重合时只对照蓝线与深色虚线。其余线是输入或分量，不是另一种完整的计算结果。', '最后出现的两条转速线几乎分不开，说明同一个起点和输入得出了同一条曲线。'],
        try: [['点到第三步，看看两项的起点。', '一项从 1 出发，另一项从 −1 出发；两项起初恰好相抵。']],
        init(ui) {
          let index = 0;
          const direct = Ctl.step(Ctl.tf([1], [0.5, 1]), { end: 4, dt: 0.01 });
          const lines = [
            ['ℒ{1} = 1/s。v(0+) = 0，因此 ℒ{v′} = sV。', '先把输入电压换一种写法。起步时转速为零。'],
            ['0.5sV + V = 1/s，所以 V = 1/[s(0.5s + 1)] = 2/[s(s + 2)]。', '把同一个转速量的两项放在一起，先求出完整结果。右图暂时仍用直接积分的转速作参照。'],
            ['写成 A/s + B/(s + 2)。乘 s，再令 s = 0，A = 2/(0 + 2) = 1。乘 (s + 2)，再令 s = −2，B = 2/(−2) = −1。', '金线留在 1。红线从 −1 回到零。先看这两条怎么走。'],
            ['逐项查表，v(t) = 1 − e^{−2t}。虚线是查表结果，实线是直接积分。', '在每一时刻，把金线和红线的读数相加。得到的虚线和蓝线重合。']
          ];
          const view = Ctl.plot(ui.plot, () => {
            const traces = [{ points: values(4, () => 1), color: 'gold' }];
            if (index >= 1) traces.push({ points: direct });
            if (index >= 2) traces.push({ points: values(4, t => -Ctl.decay(2, t)), color: 'red' });
            if (index === 3) traces.push({ points: direct.map(([t]) => [t, speed(t)]), color: 'ink', dash: [4, 4] });
            return { xr: [0, 4], yr: [-1.12, 1.12], ylabel: '电压或转速', traces };
          });
          function refresh() {
            view.redraw();
            ui.row.innerHTML = '<ol>' + lines.slice(0, index + 1).map(([h, s]) =>
              '<li><span class="hard">' + KIT.sub($t(h)) + '</span><span class="soft">' + $t(s) + '</span></li>').join('') + '</ol>';
            const error = Math.max(...direct.map(([t, v]) => Math.abs(v - speed(t))));
            U.stats(ui.stats, index === 3 ? [{ l: '两条速度线最大读数差', v: error.toExponential(2) + ' rad/s' }] : []);
          }
          U.chips(ui.chips, [{ k: '0', label: '变过去' }, { k: '1', label: '整理' }, { k: '2', label: '拆开' }, { k: '3', label: '查回来' }],
            k => { index = +k; refresh(); }, '0');
          refresh();
        }
      },
      { title: '选两条曲线，拼出电机起步的形状', only: 'soft', lite: { chip: ['one', 'zero', 'slow', 'correct', 'positive'] },
        guess: quiz('想让虚线从 0 起步、最后到 1。上面选“恒为 1”，下面那条该从哪儿出发？', ['从 −1 出发', '从 0 出发', '从 1 出发'], 0, '开头两条要正好抵消：1 加上 −1 等于 0。'),
        how: '目标是蓝线，从零起步并逐渐靠近 1 rad/s。先选一条负责最后的读数，再选一条在前面抵消一部分。深色虚线是你选的两条曲线相加后的结果。',
        ui: 'chips / chips2 / plot / stats',
        after: '先比起点和终点。两处都对，再看它们在中间爬得一样快不快。',
        try: [['选了两条以后观察深色虚线，再把衰减曲线换慢一点。', '起点和终点还对得上，中间却会落在蓝线下方。']], why3: ['部分分式与反变换', uses[3][1], uses[3][2], [[uses[3][3][0], '起步车速可以看成“最后的车速”减去“还差的那一截”。'], uses[3][3][1]]],
        init(ui) {
          const steady = { one: 1, zero: 0, two: 2 };
          const shapes = { correct: t => -Ctl.decay(2, t), slow: t => -Ctl.decay(1, t), positive: t => Ctl.decay(2, t), weak: t => -0.5 * Ctl.decay(2, t) };
          let a = 'one', b = 'slow';
          const selected = t => steady[a] + shapes[b](t);
          const view = Ctl.plot(ui.plot, () => ({ xr: [0, 4], yr: [-1.2, 3.2], ylabel: '转速 / (rad/s)', traces: [
            { points: values(4, speed) }, { points: values(4, selected), color: 'ink', dash: [4, 4] }] }));
          function refresh() {
            view.redraw();
            const messages = [];
            if (steady[a] !== 1) messages.push('最后应接近 1 rad/s，换一条恒定的曲线。');
            if (selected(0) !== 0) messages.push('起点应为零，检查两条选项在起点能否互相抵消。');
            if (!messages.length && b !== 'correct') messages.push('起点和终点对了，中途还偏低；选一条更快回到零的分量。');
            U.stats(ui.stats, [{ l: '对照结果', v: messages.length ? messages.map(x => $t(x)).join(' ') : '蓝线和虚线重合。' }]);
          }
          U.chips(ui.chips, [{ k: 'one', label: '恒为 1' }, { k: 'zero', label: '恒为 0' }, { k: 'two', label: '恒为 2' }], k => { a = k; refresh(); }, a);
          U.chips(ui.chips2, [{ k: 'slow', label: '从 −1 较慢回零' }, { k: 'positive', label: '从 1 回零' },
            { k: 'correct', label: '从 −1 较快回零' }, { k: 'weak', label: '从 −0.5 回零' }], k => { b = k; refresh(); }, b);
          refresh();
        }
      },
      { title: '从填一格到独立做完整题', adv: true, how: ['先填一项系数，再依次练习两个初值和完整受迫方程。每次通过检查后才进入下一步；最后把你填出的曲线和数值积分叠起来。', '软核可以用上面的两条分量拼图。'], only: 'hard', ui: 'row / plot',
        after: '叠图时检查起点、起始斜率和终值。三个读数各自约束不同部分。',
        try: [['最后一题先检查输入变换，再乘开分母、逐根求系数。', '完成后两种算法的曲线重合，从零开始，接近 1。']], why3: uses[4],
        init(ui) {
          const prompts = [
            ['单位电压、零初速。V(s) = A/s + B/(s + 2)，先填 A。', [1], ['乘 s 后代入 s = 0，先找最后转速。']],
            ['继续上一问。已知零初速，填 B。', [-1], ['开始时两部分的值相加应是 0，注意负号。']],
            ['独立做整题。y″ + 3y′ + 2y = 0，y(0) = 1，y′(0) = 0。设 y = A e^{−t} + B e^{−2t}，依次填 A、B。', [2, -1],
              ['先写变换后的分子 s + 3，再乘掉 s + 1 并代入 −1。', '乘掉 s + 2 后代入 −2，或用 A + B = 1 复核。']],
            ['新题。y″ + 3y′ + 2y = 2，两个初值都为零。先填阶跃输入变换 P/s 的系数 P，再填 Y(s) 的分母 (s³ + b s² + c s) 中 b、c。', [2, 3, 2],
              ['常数右端 2 的变换是 2/s。', '把微分算子换成 s² + 3s + 2，再乘输入带来的 s。', '分母乘开后，原常数项变成 s 的系数。']],
            ['部分分式 Y(s) = A/s + B/(s + 1) + C/(s + 2)。依次填 A、B、C；检查后会画出你的曲线。', [1, -2, 1],
              ['乘 s 后代入零，分母余下 1 × 2。', '乘 s + 1 后令 s = −1，余下 (−1) × 1。', '乘 s + 2 后令 s = −2，余下 (−2) × (−1)。']]
          ];
          let i = 0, submitted = null;
          const direct = Ctl.step(Ctl.tf([2], [1, 3, 2]), { end: 5, dt: 0.01 });
          const view = Ctl.plot(ui.plot, () => ({ xr: [0, 5], yr: [0, 1.1], ylabel: 'y(t)', traces: submitted ? [
            { points: direct }, { points: values(5, t => submitted[0] + submitted[1] * Ctl.decay(1, t) + submitted[2] * Ctl.decay(2, t)), color: 'ink', dash: [4, 4] }
          ] : [] }));
          ui.plot.hidden = true;
          const form = document.createElement('form');
          function draw() {
            const [q, answers] = prompts[i];
            form.innerHTML = '<p>' + KIT.sub($t(q)) + '</p>' + answers.map((_, j) =>
              '<label>' + [['A'], ['B'], ['A', 'B'], ['P', 'b', 'c'], ['A', 'B', 'C']][i][j] + ' <input type="text" inputmode="decimal" size="5"></label> ').join('') +
              '<button type="submit">' + $t('检查') + '</button> <p role="status"></p>';
          }
          form.addEventListener('submit', event => {
            event.preventDefault();
            const [, answers, hints] = prompts[i];
            const inputs = [...form.querySelectorAll('input')];
            const wrong = answers.findIndex((a, j) => {
              const text = inputs[j].value.trim().replace('−', '-').replace(',', '.');
              return !text || !Number.isFinite(Number(text)) || Math.abs(Number(text) - a) > 0.001;
            });
            const msg = form.querySelector('[role=status]');
            if (wrong >= 0) { msg.textContent = $t(hints[wrong]); inputs[wrong].focus(); return; }
            msg.textContent = $t(i === 4 ? '全对。蓝线是数值积分，虚线是你填出的曲线；检查起点、起始斜率和终值。' : '这一步对了。');
            if (i === 4) {
              submitted = inputs.map(el => Number(el.value.trim().replace('−', '-').replace(',', '.')));
              ui.plot.hidden = false; view.redraw();
            }
            form.querySelector('[type=submit]').disabled = true;
            if (i < prompts.length - 1) {
              const next = document.createElement('button');
              next.type = 'button'; next.textContent = $t('下一步');
              next.addEventListener('click', () => { i++; draw(); form.querySelector('input').focus(); });
              form.appendChild(next);
            }
          });
          draw(); ui.row.appendChild(form);
        }
      },
      { title: '终值定理：先查极点，再决定能不能用', only: 'hard', ui: 'chips / plot / stats',
        how: ['先切换算例，从读数找 sF(s) 约分后留下的极点，再看直接把 s 代到零会得到什么。最后用时间曲线检查这个数是不是真正的终值。',
          '切换波形，看看它最后是停住、一直晃，还是越长越高。只凭一个代数读数，不能认定它真的会停在那个值上。'],
        after: ['sin 2t 套式子会算出 0，但 sF(s) 在虚轴有两个极点；e^t 套式子也会算出 0，但有右半平面极点 +1。两者都不满足条件。', '正弦一直晃，向上长的曲线越走越高。两条都没有一个最后能停住的读数。'],
        try: [['先看正弦，再看增长指数。', '代数读数都是 0，但时间曲线一种不停止振荡，一种持续增长。']], why3: uses[4],
        init(ui) {
          const cases = { sine: [t => Math.sin(2 * t), '±j2（虚轴）', '持续振荡', '0'],
            grow: [t => Math.exp(t), '+1（右半平面）', '持续增长', '0'],
            valid: [speed, '−2（左半平面）', '收敛到 1', '1'] };
          let k = 'sine';
          const view = Ctl.plot(ui.plot, () => ({ xr: [0, 3], yr: k === 'grow' ? [0, 22] : [-1.1, 1.1], traces: [{ points: values(3, cases[k][0]) }] }));
          function refresh() {
            view.redraw(); const [, pole, actual, formal] = cases[k];
            U.stats(ui.stats, [{ l: 'sF(s) 的极点', v: pole }, { l: '直接代到零的读数', v: formal }, { l: '实际曲线', v: actual }]);
          }
          U.chips(ui.chips, [{ k: 'sine', label: '一直晃' }, { k: 'grow', label: '持续增长' }, { k: 'valid', label: '停在一个值' }], v => { k = v; refresh(); }, k);
          refresh();
        }
      },
      { ...ControlPractice.block('laplace','同时换掉输入和初值，再算一条完整曲线',uses[3]), only: 'hard' },
      PulseLab.laplace
    ],
    derive: [['二阶式为什么多几步：', '设 y 是输出，y′ 是斜率，y″ 是二阶导数。试代 e^{λt}，λ 为待定增长率，得到 (λ + 2)² = 0。重根只直接给出一个指数；令 y = e^{−2t}w(t) 并代回，剩 w″ = 0，才找出第二个成分 t·e^{−2t}。最后用初始值和斜率确定两个常数。'], ['微分为什么变成代数？', '在起点有有限右极限、边界项在无穷远消失时，对导数变换做分部积分。<span class="f">ℒ{f′} = sF(s) − f(0+)，ℒ{f″} = s²F(s) − s f(0+) − f′(0+)</span>'],
      ['先把转速解出来：', '先保留起始转速 v₀。由 0.5(sV − v₀) + V = 1/s，得到 V = 1/s + (v₀ − 1)/(s + 2)。查回去是 v(t) = 1 + (v₀ − 1)e^{−2t}。取 v₀ = 0.5，起点是 0.5 rad/s，末值仍为 1 rad/s。'],
      ['拆分再找对应曲线：', 'V = 1/[s(0.5s + 1)] = 1/s − 1/(s + 2)。一般不同实根逐项求系数；重根保留各次幂；共轭根把分母配方成平方和。'],
      ['最后检查初值、终值：', '用上面的 V 做两次检验。sV = 1 + (v₀ − 1)s/(s + 2)。让 s 沿正实轴趋于无穷，读回起点 v₀。约分后只可能剩下极点 −2，可以令 s 趋于零，读到终值 1。换成 sin 2t，sF(s) 还留有 ±j2 两个极点，代出的 0 不能当终值。'],
      ['终值定理为什么要求极点在左半面：', '把 F(s) 拆项后，时间曲线是各极点指数之和。s → 0 时，sF(s) 只留下原点单极点的那一项系数，也就是常数项。只有当其余指数的实部都为负、全部消失时，这个常数才是终值。虚轴上的项一直晃，右半面的项一直长，它们被 s → 0 漏掉了，时间曲线里却还在。'],
      ['第三个独立检验：起始斜率：', '由原方程直接得 v′(0) = 2(1 − v₀)。查表结果 v = 1 + (v₀ − 1)e^{−2t} 在零时刻的导数是 −2(v₀ − 1)，两边相同。v₀ = 0.5 时两者都是 1 rad/s²，半秒时 v = 1 − 0.5e^{−1} ≈ 0.816 rad/s。']],
    ex: { t: '带两个初值的二阶响应', stem: 'y″ + 4y′ + 4y = 0，y(0) = 1，y′(0) = 0。求时间曲线。',
      fig: el => Ctl.plot(el, () => ({ xr: [0, 4], yr: [0, 1.1], traces: [{ points: values(4, t => (1 + 2 * t) * Ctl.decay(2, t)) }] })),
      sol: ['二阶导数给出 s²Y − s，一阶导数的 4 倍给出 4sY − 4，所以 (s² + 4s + 4)Y = s + 4，其中 Y 是 y 的变换。',
        '把分子写成 (s + 2) + 2。约去第一项的一个因子，另一项保留平方。Y = 1/(s + 2) + 2/(s + 2)²。',
        '查表得到 y = (1 + 2t)e^{−2t}。值和斜率在起点分别为 1 和 0。'] },
    mis: [['换算完了，开始时的转速可以不管', ['把每个导数的起点条件都写出来，再决定哪些可以省略。两个初值都为零时，二阶导数的两项修正才都为零。', '如果开始已是 0.5 rad/s，曲线就必须从 0.5 rad/s 画起；照搬静止起步的曲线会在开头少算这部分。']],
      ['把 s 直接设为零就有终值', ['先检查 sF(s) 约分后的极点。sin 2t 套公式会给出假终值 0。', '一直晃的速度没有最后停下来的位置。'], 'hard'],
      ['转角和转速公式一样', ['转角是转速对时间的积分，初角为零时在 s 域多除以 s。', '电机可以一直维持 1 rad/s，指针却还按这个速度继续转。一个读数是转得有多快，另一个读数是已经走过多少角度。']]],
    flow: [['从时间开始', '写方程和起点', '先记开始时是 0 还是 0.5 rad/s'], ['变换', '导数变成 s 和初值项', '把方程换一种写法'],
      ['拆项', '按简单分母拆开', '逐项认出小抄里的曲线'], ['回到时间', '叠加后检查起点和终点', '逐时刻相加，再同蓝色直解核对起点和终点']],
    refs: { cn: '自动控制原理与电路课程分别使用拉普拉斯变换和运算电路。', de: 'Systemtheorie 使用 Laplace-Transformation 与 Partialbruchzerlegung。', en: 'Control systems 使用 Laplace transform 与 partial fractions。',
      diff: '本章用 s 表示复频率；部分德国教材用 p。初值取本章定义的 t = 0 右侧状态。' },
    link: [['想知道为什么：拉普拉斯变换从哪里来','../变换小课/index.html#ch6'],['想知道为什么：拆分式的系数就是留数','../变换小课/index.html#ch4'],['电路入门：拉普拉斯的电路例子', '../电路入门/index.html#ch14']],
    key: [['先做一次直接解', 'w0'], ['拆成查得回来的分式', 'w3'], ['带初值从头做', 'w5']],
    sum: '先把带初值的微分方程变成代数，再按分母拆项、查表、回代；使用终值前检查 sF(s) 的极点。',
    sumS: '难算的变化，拆成几条认识的曲线，查表再拼回去。别忘了开始时的转速。',
    cheat: pairs.map(p => [$t(p[1]) + ' ↔ ' + p[2], p[4]]),
    quiz: [
      quiz('“恒为 1”和“从 −1 回到零”两条相加，开头是多少？', ['0', '1', '−1'], 0, '1 加上 −1 等于 0，正是静止起步。'),
      quiz('电机上电前已转到 0.5 rad/s，仍用 1 V，最后停在多快？', ['0.5 rad/s', '1 rad/s', '1.5 rad/s'], 1, '终点只看电压和摩擦，开始的速度不影响它。'),
      { ...quiz('变换一阶导数时，非零初值应该怎么办？', ['从 sF 中减去', '加进 sF', '直接略过'], 0, '初值来自时间起点的边界项。'), hard: true },
      { ...quiz('同样的负实极点出现两次，小抄里的新项有什么特征？', ['与原来同一条指数曲线', '先升后降，带一个时间因子', '一直向上走的斜坡'], 1, '二重分母的逆变换有时间因子，起点为零，最后重新趋近零。'), hard: true },
      { ...quiz('某曲线一直以相同幅度振荡，能直接套终值定理吗？', ['能', '不能'], 1, '持续振荡没有终值。'), hard: true }
    ]
  });
})();
