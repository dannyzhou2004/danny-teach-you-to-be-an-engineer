/* 第 5 章 傅里叶变换：级数到变换、拿箭头去对、脉冲频谱、重建、通过电机、哪些算不出 */
(() => {
  const { c, add, sub, mul, div, scale, abs, arg, polar, exp, f: cf } = Cx;
  const { values, stat, quiz, line3, ball, tent } = TL;
  const TAU = 2 * Math.PI;
  /* 宽 w、高 1、以 0 为中心的脉冲 */
  const sinc = (om, w = 1) => Math.abs(om) < 1e-9 ? w : 2 * Math.sin(om * w / 2) / om;
  const periodic = (T0, lim) => {
    const pts = [[-lim, 0]];
    for (let k = Math.ceil((-lim - 0.5) / T0); k <= Math.floor((lim + 0.5) / T0); k++) pts.push([k * T0 - 0.5, 0], [k * T0 - 0.5, 1], [k * T0 + 0.5, 1], [k * T0 + 0.5, 0]);
    pts.push([lim, 0]);
    return pts.filter(p => Math.abs(p[0]) <= lim);
  };

  /* ---------- 3D：前排时间信号，后排谱线 ---------- */
  const use = [
    ['时间信号', '要分析一段信号，先得看清它长什么样。', '按周期不停重复的方波，能用级数拆开。', ['闹钟每隔一会儿响一次。', '控制器周期性给出的脉冲指令。']],
    ['谱线', '波形看不出里面有几种节奏。', '周期信号拆成频率为基频整数倍的一根根线。', ['分辨一段音乐里的几个音。', '看电机电流里各次谐波。']],
    ['周期拉长', '一次性的动作没有周期。', '周期越长，线越密，趋向没有周期的情形。', ['敲门声隔很久才响一次。', '启动电机时只给一个短脉冲。']],
    ['包络', '线越来越多，需要一条不随周期变的曲线。', '每根线乘上周期后都落在同一条曲线上。', ['看音色的整体轮廓。', '一次脉冲实验测到的输入频谱。']],
    ['连续频谱', '周期无限长时，线挤成一片。', '用一条连续曲线描述只出现一次的信号。', ['一声巴掌里的声音频率分布。', '给机器一下敲击后分析振动。']]
  ];
  const TS = 1 / 3, WS = 0.15, AH = 1.5;                     /* 时间、频率、高度的画面比例 */
  M3D.story('spectrum-grow', {
    title: '周期拉长，谱线连成一片', cam: { th: 0.34, ph: 0.4 }, wide: 1.2,
    steps: [
      TL.step('先看重复的方波', '一段每隔 2 s 重复一次的脉冲，看得出节奏吗？',
        '前排是周期方波：脉冲宽 1 s，周期 T₀ = 2 s。横轴是时间，每个脉冲高 1。',
        '一排脉冲，每次 1 秒，隔 2 秒再来一次。',
        '周期信号一直重复。', use[0]),
      TL.step('拆成一根根谱线', '这个方波由哪些转速合成？',
        '后排横轴是角频率 ω。线只能出现在 ω = n·2π/T₀ 处，这里间距约 3.14 rad/s。高度是 T₀·cₙ，cₙ 是傅里叶级数的系数。',
        '后排竖起一根根线，每根说一种转速有多少。重复的信号只有这些等距的转速。',
        '周期信号只有离散的谱线。', use[1], { g: quiz('周期是 2 s，相邻两条线隔多远？', ['约 3.14 rad/s', '2 rad/s'], 0, '间距是 2π 除以周期。'), note: '向下的线表示这一项是负的。' }),
      TL.step('把周期拉长', '脉冲隔得越来越远，谱线怎样变？',
        '周期从 2 s 拉到 16 s，间距从 3.14 减到 0.39 rad/s，线越来越密。第 0 根高度 T₀·c₀ 一直是 1。',
        '脉冲隔得越远，后排的线越挤，高低轮廓不变。因为重复越慢，最慢的节奏就越慢，相邻两档也挨得越近。',
        '周期越长，线越密。', use[2]),
      TL.step('线头都在同一条曲线上', '不同周期的线，高度怎样统一？',
        '每根高度是 T₀·cₙ = 2 sin(ω/2)/ω，只由 ω 决定，和周期无关。这条曲线叫包络。',
        '把线头连起来是一条曲线，它只由那一下脉冲决定。重复得快还是慢，线只是在它下面挪位置。',
        '包络和周期无关。', use[3]),
      TL.step('周期无限长，连成一片', '只响一下，频谱长什么样？',
        '周期无限长时只剩一次脉冲，线挤得没有缝隙，变成连续频谱 X(jω) = 2 sin(ω/2)/ω。',
        '最后只响一下。线挤到一起，成了一片连续的面。',
        '单次信号对应连续频谱。', use[4], { note: '这里只画实数的频谱；延后的脉冲还会带相位。' })
    ],
    build(W) {
      const T = W.T;
      const sig = line3(W, 0x62a9ff, 100), env = line3(W, 0xffc857, 241), baseT = line3(W, 0x9ca9bb, 2), baseW = line3(W, 0x9ca9bb, 2);
      const NL = 110, cyl = new T.CylinderGeometry(0.022, 0.022, 1, 8), mat = W.mat(0x8fe3ff);
      const bars = Array.from({ length: NL }, () => { const m = W.add(new T.Mesh(cyl, mat)); m.userData.nofit = true; return m; });
      const curtain = (() => {
        const n = 240, pos = new Float32Array((n + 1) * 2 * 3), idx = [];
        const geo = new T.BufferGeometry(), at = new T.BufferAttribute(pos, 3);
        for (let i = 0; i < n; i++) { const k = 2 * i; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
        geo.setAttribute('position', at); geo.setIndex(idx);
        const mesh = W.add(new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xe0a050, side: T.DoubleSide, transparent: true, opacity: 0.55 })));
        return { mesh, draw(part) { for (let i = 0; i <= n; i++) { const om = -20 + 40 * i / n, v = sinc(om) * part; pos.set([om * WS, 0, -1.1, om * WS, v * AH, -1.1], 6 * i); } at.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); geo.computeBoundingBox(); } };
      })();
      let index = 0, clock = 0;
      const T0of = () => index === 4 ? 1000 : index === 2 ? Math.min(16, 2 * Math.pow(8, Math.min(1, clock / 8))) : index === 3 ? 4 : 2;
      function paint() {
        const T0 = T0of(), shown = index === 4 ? [[-9, 0], [-0.5, 0], [-0.5, 1], [0.5, 1], [0.5, 0], [9, 0]] : periodic(T0, 9);
        if (index === 0) { /* 第一步：曲线从左往右画出来 */ const x = -9 + 18 * Math.min(1, (clock + 0.15) / 2.5), cut = shown.filter(([t]) => t <= x); if (cut.length < shown.length) cut.push([x, cut.length ? cut[cut.length - 1][1] : 0]); shown.splice(0, shown.length, ...cut); }
        sig.draw(shown.map(([t, v]) => [t * TS, v * 0.7, 1.1]));
        const w0 = TAU / T0, nmax = index >= 1 && index < 4 ? Math.floor(20 / w0) : -1, order = [];
        for (let n = -nmax; n <= nmax; n++) order.push(n);
        /* 第 2 步：从中间往两边一根根立起来 */
        const reveal = index === 1 ? Math.floor(clock / 0.35) : 999;
        bars.forEach((m, i) => {
          const n = order[i];
          if (n == null || Math.abs(n) > reveal) { m.visible = false; return; }
          const v = sinc(n * w0) * AH, h = Math.max(0.012, Math.abs(v));
          m.visible = true; m.scale.set(1, h, 1); m.position.set(n * w0 * WS, v / 2, -1.1);
        });
        const draw = index === 3 ? Math.min(1, clock / 3) : index === 4 ? 1 : 0;
        const pts = values(20, om => sinc(om), 240, -20).slice(0, Math.max(2, Math.round(240 * draw) + 1));
        env.draw(pts.map(([om, v]) => [om * WS, v * AH, -1.1])); env.show(index >= 3 && draw > 0);
        curtain.mesh.visible = index === 4 && clock > 0;
        curtain.draw(Math.min(1, clock / 3));
        baseW.show(index >= 1);
        const rows = [['周期 T₀', index === 4 ? '无限长' : U.f(T0, 2, 's')]];
        if (index >= 1 && !(index === 1 && reveal < 1)) rows.push(['线距 2π/T₀', index === 4 ? '0' : U.f(w0, 3, 'rad/s')]);
        if (index >= 1 && index < 4) rows.push(['第 0 根高度 T₀c₀', '1']);
        W.hud(M3D.rows(rows));
      }
      return {
        step(i) {
          index = i; clock = 0;
          W.extent = [[-3, 3], [-0.45, 1.7], [-1.35, 1.35]];
          baseT.draw([[-3, 0, 1.1], [3, 0, 1.1]]);
          baseW.draw([[-3, 0, -1.1], [3, 0, -1.1]]);
          W.label('t', '时间 t', [2.55, 0.25, 1.1], 'blue');
          if (i >= 1) W.label('om', '频率 ω', [2.9, 0.15, -1.1], 'volt');
          if (i === 3 || i === 4) W.label('env', i === 3 ? '包络' : '连续频谱 X(jω)', [0, AH + 0.2, -1.1], 'volt');
          paint();
        },
        update(dt) {
          if (!(dt > 0)) return;
          clock += dt;
          if (index === 2 && clock > 10) clock = 0;
          if (index === 3 && clock > 5) clock = 3;
          paint();
        }
      };
    }
  });

  /* ---------- 页面 ---------- */
  const uses = [
    ['级数到变换', '非周期信号不能直接套级数。', '周期拉长到无穷，级数的和变成积分。', ['单次敲击声的频率分析。', '电机一次性短脉冲试验。']],
    ['频谱怎么读', '只看时间曲线分不清含哪些节奏。', '量每个转速分量的大小和相位。', ['辨认音响里混进的嗡声。', '从电流记录找干扰频率。']],
    ['脉冲与带宽', '短而尖的动作会带出很高的频率。', '脉宽决定主瓣宽度，估算需要的带宽。', ['用硬东西敲比用软东西敲接触更短，声音更脆，高频更多。', '逆变器开关沿越陡，电磁干扰频段越宽。']],
    ['边界', '有些信号的积分算不出数。', '先判断能不能算，算不出就换工具。', ['一直匀速增长的读数没有总量。', '不稳定过程的曲线不能直接做傅里叶。']]
  ];

  Course.chapter({
    id: 'ch5', n: 5, lite: true, t: '傅里叶变换', de: 'Fourier-Transformation', s: '把只出现一次的信号拆成连续排开的频率',
    h: '只响一下，也含着许多频率',
    lede: ['主课第 10 章把周期方波拆成一根根正弦。这次只按一下，不再重复。周期没了，那排谱线去哪了？答案是挤成一条连续的曲线。',
      '只敲一下桌子，里面照样有高低不同的声音。这一章看它们怎么量出来。'],
    open: {
      q: ['只响一下、不再重复的“啪”一声，里面有哪些频率？', '只敲一下、不重复，里面有哪些高低不同的声音？'],
      o: ['只有一个特定频率', '几乎所有频率都有一点', '不重复就谈不上频率'], a: 1,
      ans: ['单个短脉冲的频谱是一条连续曲线。宽 τ 秒、高 1 的脉冲，X(jω) = 2 sin(ωτ/2)/ω，只在 ω 等于 2π/τ 的非零整数倍处为零。脉冲越短，主瓣越宽。主课第 10 章的频率响应可以直接拿来乘它。',
        '短短一下几乎什么节奏都有一点。1 秒长的脉冲，到约 6.28 rad/s 才第一次归零；脉冲越短，铺得越宽。'],
      can: ['周期拉到很长时，谱线变成什么？', '怎样量出某个频率的分量有多大？', '哪些信号直接算不出来？']
    },
    kp: ['从级数到变换', '频谱怎么读', '短脉冲宽频谱', '边界：哪些信号算不出'], story: 'spectrum-grow',
    pre: ['ch1', ['控制入门：频率响应与波特图', '../控制入门/index.html#ch10']],
    intu: {
      p: [['周期方波是一排间隔相等的谱线。周期拉长一倍，线距减半，线更密。周期无限长，只剩一次脉冲，线连成一条曲线。',
        '同一个脉冲，隔得越久才再来一次，谱线排得越挤。最后只响一下，线就挤成连续的曲线。'],
        ['要问频率 ω 的分量有多大，就拿一支以 ω 反着转的箭头去乘信号，把每一刻的结果首尾接起来。节奏对上了，链子越接越长。',
          '拿一支反着转的箭头去乘信号，每一刻接一小段。节奏对上，小段偏向同一边，链子越接越长；对不上就绕回来。']],
      why3: uses[1]
    },
    eq: [['cₙ = (1/T₀)∫x e^{−jnω₀t}dt', '周期级数系数，ω₀ = 2π/T₀，积分取一个周期。'],
      ['X(jω) = ∫x(t)e^{−jωt}dt', '积分从 −∞ 到 ∞；信号的绝对值总面积有限时一定算得出。'],
      ['x(t) = (1/2π)∫X(jω)e^{jωt}dω', '反变换。改用频率 f（ω = 2πf）时，因子 1/2π 消失。'],
      ['X = 2 sin(ωτ/2)/ω', '宽 τ、高 1、以 0 为中心的脉冲；ω = 0 处取 τ。'],
      ['Y(jω) = G(jω)X(jω)', '线性时不变的稳定系统，输入从负无穷算起（或初值为零）。']],
    ana: { p: ['信号像很多支转速不同的箭头叠在一起。变换就是一支一支量出有多长。'],
      rows: [['频率', '箭头转多快'], ['分量大小', '这支箭头有多长'], ['反变换', '把所有转着的箭头加回去']] },
    w: [
      { title: '周期越长，谱线越密', only: 'hard', how: '左图是宽 1 s 的脉冲串。右图是系数乘上周期 T₀·cₙ，金色是包络。拉长 T₀，或按“播放”。', ui: 'chips / ctls / plot + plot2 / stats',
        after: '线距 2π/T₀：T₀ = 2、4、8、16 s 时约为 3.142、1.571、0.785、0.393 rad/s。原始系数 cₙ 随周期变小（c₀ = 1/T₀），乘上 T₀ 以后才停在同一条曲线上。',
        try: [['把周期从 2 拖到 16，看第 0 根线。', '它一直是 1；左右的线越来越多，不超过包络。']], why3: uses[0],
        init(ui, api) {
          let playing = false, phase = 0, hold = 0;
          const s = U.controls(ui.ctls, ui.id, [{ k: 'T0', label: '周期 T₀ / s', min: 2, max: 16, step: 0.25, v: 4 }], () => { playing = false; setChip('stop'); refresh(); });
          const left = Fig.plot(ui.plot, () => ({ xr: [-9, 9], yr: [-0.15, 1.3], ylabel: 'x(t)', traces: [{ points: periodic(s.T0, 9) }] }));
          const right = Fig.stem(ui.plot2, () => {
            const w0 = TAU / s.T0, n = Math.floor(20 / w0);
            return { xr: [-20, 20], yr: [-0.35, 1.2], xlabel: 'ω / rad/s', ylabel: 'T₀cₙ', xticks: [-20, -10, 0, 10, 20],
              sets: [{ points: Array.from({ length: 2 * n + 1 }, (_, i) => [(i - n) * w0, sinc((i - n) * w0)]), dot: 2 }],
              traces: [{ points: values(20, sinc, 300, -20), color: 'gold' }] };
          });
          function refresh() {
            left.redraw(); right.redraw();
            U.stats(ui.stats, [stat('线距 2π/T₀', TAU / s.T0, 3, 'rad/s'), stat('系数 c₀ = 1/T₀', 1 / s.T0, 4), stat('高度 T₀c₀', 1, 2)]);
          }
          const setChip = U.chips(ui.chips, [{ k: 'play', label: '播放拉长' }, { k: 'stop', label: '停' }], k => { playing = k === 'play'; phase = 0; hold = 0; }, 'stop');
          api.anim(dt => {
            if (!playing || !(dt > 0)) return;
            if (phase >= 1) { hold += dt; if (hold > 1.5) { phase = 0; hold = 0; } return; }
            phase = Math.min(1, phase + dt / 8);
            s.set({ T0: Math.round(2 * Math.pow(8, phase) * 4) / 4 }, true); refresh();
          });
          refresh();
        }
      },
      { title: '拿反着转的箭头去对信号', lite: { stat: ['总和长度 |X|'], hide: ['plot2'] }, how: ['选信号，拖 ω。中间图把 x(t)e^{−jωt} 画出来，右图把它一段段积起来。总箭头就是 X(jω)。',
        '选一段信号，改转速 ω。看下面的链子什么时候接得最长。'], ui: 'chips / ctls / plot / plot2 + plot3 / stats',
        after: ['三拍余弦在 ω = 2π ≈ 6.28 rad/s 时链子长到约 1.5。换别的 ω，各段方向不同，链子绕回来。单脉冲是一段圆弧：ω 越大绕得越多。',
          '三拍余弦每秒一拍。转速拨到约 6.3，小段大多偏向右边，链子伸到约 1.5；单个脉冲在转速 0 时最长。'],
        try: [['选三拍余弦，把 ω 从 3 拖到 6.3。', '链子越接越长，终点走到约 1.5。'], ['选单脉冲，拖到 6.28。', '箭头绕满一圈，总和是 0。']], why3: uses[1],
        init(ui) {
          const sig = { pulse: { a: -0.5, b: 0.5, x: () => 1 }, burst: { a: 0, b: 3, x: t => Math.cos(TAU * t) } };
          let key = 'burst';
          const N = 600;
          const terms = () => { const g = sig[key], dt = (g.b - g.a) / N; return Array.from({ length: N }, (_, i) => { const t = g.a + (i + 0.5) * dt; return [t, scale(polar(1, -s.om * t), g.x(t)), dt]; }); };
          const s = U.controls(ui.ctls, ui.id, [{ k: 'om', label: '转速 ω / rad/s', min: 0, max: 15, step: 0.05, v: 3 }], refresh);
          let data, sum;
          function calc() {
            data = terms(); let acc = c(0); sum = [acc];
            data.forEach(([, z, dt]) => { acc = add(acc, scale(z, dt)); sum.push(acc); });
          }
          calc();
          const time = Fig.plot(ui.plot, () => ({ xr: [-1, 4], yr: [-1.2, 1.3], ylabel: 'x(t)', traces: [{ points: key === 'pulse' ? [[-1, 0], [-0.5, 0], [-0.5, 1], [0.5, 1], [0.5, 0], [4, 0]] : [[-1, 0], [0, 0], ...values(3, t => Math.cos(TAU * t), 160), [3, 0], [4, 0]] }] }));
          const wind = Fig.plane(ui.plot2, () => ({ xr: [-1.6, 1.6], yr: [-1.6, 1.6], xlabel: '实部', ylabel: '虚部', curves: [{ pts: data.map(d => d[1]), color: 'blue' }],
            arrows: [{ to: sum[sum.length - 1], color: 'red', label: 'X(jω)', width: 3 }] }));
          const chain = Fig.plane(ui.plot3, () => ({ xr: [-0.9, 1.8], yr: [-1, 1], xlabel: '实部', ylabel: '虚部', curves: [{ pts: sum, color: 'gold', width: 2.6, arrow: 3 }],
            marks: [{ re: 0, im: 0, kind: '.', color: 'ink', label: '起点' }, { re: sum[sum.length - 1].re, im: sum[sum.length - 1].im, kind: '.', color: 'red' }] }));
          function refresh() {
            calc(); time.redraw(); wind.redraw(); chain.redraw();
            const X = sum[sum.length - 1];
            U.stats(ui.stats, [stat('总和长度 |X|', abs(X), 3), stat('总和角度', abs(X) < 5e-4 ? '无定义' : U.f(arg(X) * 180 / Math.PI, 1) + '°')]);
          }
          U.chips(ui.chips, [{ k: 'burst', label: '三拍余弦' }, { k: 'pulse', label: '单个 1 s 脉冲' }], k => { key = k; refresh(); }, key);
          refresh();
        }
      },
      { title: '脉冲越短，频谱越宽', lite: { ctl: ['tau'], stat: ['第一个零点 2π/τ'], chip: ['0'], hide: ['plot3'] }, how: ['拖脉宽 τ 和延后 t₀，看右图大小和下图相位。再选一个上限 W，只用 |ω| 不超过 W 的成分把脉冲拼回去。',
        '拖脉宽：左边脉冲越窄，右边的峰就越宽。'], ui: 'chips / ctls / plot + plot2 / plot3 / stats',
        after: ['第一个零点在 2π/τ，τ 缩短时主瓣变宽。主瓣内的能量占总能量约 90.3%，和 τ 无关。推迟只改相位不改大小。重建在边沿处总在 0.5 附近，靠近边沿的过冲约 9% 不会消失，只是变窄；上限很低时例外，τ = 1、W = 2π 时中间就冲到 1.179。',
          '1 秒长的脉冲，转速到约 6.28 才第一次归零；缩到 0.5 秒要到约 12.6。因为箭头得在脉冲这段时间里转满一圈，才能抵干净。'],
        try: [['把 τ 从 1 拖到 0.3。', '第一个零点从 6.28 跑到约 21，主瓣变宽。'], ['τ = 1，依次选 2π、10π、40π。', '拼得越来越像，边沿旁的尖角变窄但高度留着。']], why3: uses[2],
        init(ui) {
          let W = 0;
          const s = U.controls(ui.ctls, ui.id, [{ k: 'tau', label: '脉宽 τ / s', min: 0.2, max: 2, step: 0.05, v: 1 }, { k: 't0', label: '延后 t₀ / s', min: 0, max: 1, step: 0.05, v: 0 }], refresh);
          /* 只留 |ω| ≤ W：辛普森积分 */
          const rebuild = (t, tau) => {
            const n = 800, h = W / n; let sum = 0;
            for (let i = 0; i <= n; i++) { const om = i * h, v = sinc(om, tau) * Math.cos(om * (t - s.t0)); sum += v * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); }
            return sum * h / 3 / Math.PI;
          };
          let curve = [], peak = 0;
          function calc() {
            if (!W) { curve = []; peak = 0; return; }
            curve = values(2.5, t => rebuild(t, s.tau), 300, -1.5);
            const e = s.t0 - s.tau / 2; let m = 0;
            for (let i = 0; i <= 120; i++) m = Math.max(m, rebuild(e + Math.min(s.tau / 2, 3 * Math.PI / W) * i / 120, s.tau));
            peak = m;
          }
          const time = Fig.plot(ui.plot, () => {
            const a = s.t0 - s.tau / 2, b = s.t0 + s.tau / 2;
            return { xr: [-1.5, 2.5], yr: [-0.3, 1.4], ylabel: 'x(t)', traces: [{ points: [[-1.5, 0], [a, 0], [a, 1], [b, 1], [b, 0], [2.5, 0]], color: 'mut' }, ...(W ? [{ points: curve, color: 'gold' }] : [])] };
          });
          const size = Fig.plot(ui.plot2, () => ({ xr: [-25, 25], yr: [0, 2.1], xlabel: 'ω / rad/s', ylabel: '|X(jω)|', xticks: [-20, -10, 0, 10, 20],
            traces: [{ points: values(25, om => Math.abs(sinc(om, s.tau)), 500, -25) }, ...(W && W <= 25 ? [-W, W].map(v => ({ points: [[v, 0], [v, 2.1]], color: 'gold', dash: [4, 4] })) : [])] }));
          const phase = Fig.plot(ui.plot3, () => {
            const pts = []; let last = null;
            for (let i = 0; i <= 500; i++) {
              const om = -25 + i * 0.1, X = sinc(om, s.tau);
              if (Math.abs(X) < 1e-9) continue;
              let d = -om * s.t0 * 180 / Math.PI + (X < 0 ? 180 : 0); d = ((d + 180) % 360 + 360) % 360 - 180;
              if (last != null && Math.abs(d - last) > 150) pts.push([NaN, NaN]);
              pts.push([om, d]); last = d;
            }
            return { xr: [-25, 25], yr: [-200, 200], xlabel: 'ω / rad/s', ylabel: '相位 / °', xticks: [-20, -10, 0, 10, 20], traces: [{ points: pts, color: 'red' }] };
          });
          function refresh() {
            calc(); time.redraw(); size.redraw(); phase.redraw();
            const items = [stat('X(0) = τ', s.tau, 2), stat('第一个零点 2π/τ', TAU / s.tau, 3, 'rad/s'), stat('ω = π 处的大小', Math.abs(sinc(Math.PI, s.tau)), 3), stat('主瓣内能量占比', '90.3 %')];
            if (W) items.push(stat('重建峰值', peak, 3), stat('边沿处', rebuild(s.t0 + s.tau / 2, s.tau), 3));
            U.stats(ui.stats, items);
          }
          U.chips(ui.chips, [{ k: '0', label: '不拼回' }, { k: '2', label: '只留到 2π' }, { k: '10', label: '只留到 10π' }, { k: '40', label: '只留到 40π' }], k => { W = +k * Math.PI; refresh(); }, '0');
          refresh();
        }
      },
      { title: '脉冲通过指针电机', only: 'hard', how: '输入是 0 到 τ 秒的 1 V 脉冲。“大小”那张图比较 |X|、|G| 和 |Y| = |G||X|。时间图把 Y 反变换回去，和直接解叠在一起。拖 ω 看三支箭头。', ui: 'ctls / plot + plot2 / plot3 / stats',
        after: 'G(s) = 1/(0.5s + 1)。e^{−2t}（t ≥ 0）的变换是 1/(2 + jω)，ω = 2 时为 0.354∠−45°；G(j2) 是它的两倍，0.707∠−45°。两条时间曲线的差来自积分只算到 ω = 200。',
        try: [['把脉宽从 1 s 拖到 0.2 s。', '输入在高频处更宽，输出更矮，两条时间曲线仍然重合。']], why3: uses[1],
        init(ui) {
          const s = U.controls(ui.ctls, ui.id, [{ k: 'tau', label: '脉宽 τ / s', min: 0.2, max: 2, step: 0.05, v: 1 }, { k: 'om', label: '看哪个 ω / rad/s', min: 0, max: 20, step: 0.1, v: 2 }], k => { if (k === 'tau' || !k) calc(); refresh(); });
          const G = om => div(c(2), c(2, om));
          const X = om => om < 1e-9 ? c(s.tau) : div(sub(c(1), polar(1, -om * s.tau)), c(0, om));
          const WM = 200, N = 2000, dw = WM / N, yre = new Float64Array(N), yim = new Float64Array(N);
          let inv = [], direct = [], gap = 0;
          const g = t => t <= 0 ? 0 : -Math.expm1(-2 * t);
          function calc() {
            for (let i = 0; i < N; i++) { const om = (i + 0.5) * dw, y = mul(G(om), X(om)); yre[i] = y.re; yim[i] = y.im; }
            inv = values(4, t => { let sum = 0; for (let i = 0; i < N; i++) { const om = (i + 0.5) * dw; sum += yre[i] * Math.cos(om * t) - yim[i] * Math.sin(om * t); } return sum * dw / Math.PI; }, 100);
            direct = values(4, t => g(t) - g(t - s.tau), 100);
            gap = Math.max(...inv.map((p, i) => Math.abs(p[1] - direct[i][1])));
          }
          calc();
          const time = Fig.plot(ui.plot, () => ({ xr: [0, 4], yr: [-0.15, 1.2], ylabel: 'y(t)', traces: [{ points: [[0, 1], [s.tau, 1], [s.tau, 0], [4, 0]], color: 'mut', dash: [4, 4] }, { points: direct }, { points: inv, color: 'gold', dash: [6, 4] }] }));
          const spec = Fig.plot(ui.plot2, () => ({ xr: [0, 20], yr: [0, 2.1], xlabel: 'ω / rad/s', ylabel: '大小', traces: [
            { points: values(20, om => abs(X(om)), 300) }, { points: values(20, om => abs(G(om)), 300), color: 'red' }, { points: values(20, om => abs(mul(G(om), X(om))), 300), color: 'gold' }],
            marks: [{ x: s.om, y: abs(mul(G(s.om), X(s.om))), color: 'gold' }] }));
          const phasor = Fig.plane(ui.plot3, () => {
            const Gv = G(s.om), Xv = X(s.om), Y = mul(Gv, Xv);
            return { xr: [-1.2, 1.8], yr: [-1.2, 0.8], xlabel: '实部', ylabel: '虚部', arrows: [{ to: Xv, color: 'blue', label: 'X' }, { to: Gv, color: 'red', label: 'G' }, { to: Y, color: 'gold', label: 'Y = GX', dy: 14 }] };
          });
          function refresh() {
            time.redraw(); spec.redraw(); phasor.redraw();
            const Gv = G(s.om);
            U.stats(ui.stats, [{ l: '电机倍率 |G|', v: U.f(abs(Gv), 3) + ' ∠ ' + U.f(arg(Gv) * 180 / Math.PI, 1) + '°' }, stat('输入分量 |X|', abs(X(s.om)), 3), stat('输出分量 |Y|', abs(mul(Gv, X(s.om))), 3), stat('两条时间曲线最大差', gap, 4)]);
          }
          refresh();
        }
      },
      { title: '哪些信号加不出有限值', only: 'hard', how: '积分从 0 加到 T，拖大 T 看链子有没有停下来。四种信号分别试一试，再改 ω。', ui: 'chips / ctls / plot + plot2 / plot3 / stats',
        after: '脉冲和 e^{−2t} 的链子停在一个点。阶跃在 ω ≠ 0 时一直绕圈，ω = 0 时越接越长。e^{0.5t} 越接越长。阶跃和正弦可以借冲激函数写出频谱，本课不展开；增长的信号只能换工具，见第 6 章。',
        try: [['选阶跃，把 T 从 5 拖到 20。', '终点一直绕着同一个圆转，停不下来。'], ['选增长指数。', '链子一圈比一圈大，数字很快到上万。']], why3: uses[3],
        init(ui) {
          let key = 'pulse';
          const grow = 0.5;
          const I = (T, om) => {
            const one = (k, u) => Math.abs(k.re) + Math.abs(k.im) < 1e-9 ? c(u) : div(sub(exp(scale(k, u)), c(1)), k);
            if (key === 'pulse') return one(c(0, -om), Math.min(T, 1));
            if (key === 'decay') return one(c(-2, -om), T);
            if (key === 'step') return one(c(0, -om), T);
            return one(c(grow, -om), T);
          };
          const s = U.controls(ui.ctls, ui.id, [{ k: 'T', label: '积到 T / s', min: 1, max: 20, step: 0.5, v: 8 }, { k: 'om', label: 'ω / rad/s', min: 0, max: 5, step: 0.1, v: 1 }], refresh);
          const x = t => key === 'pulse' ? +(t <= 1) : key === 'decay' ? Math.exp(-2 * t) : key === 'step' ? 1 : Math.exp(grow * t);
          const time = Fig.plot(ui.plot, () => { const top = key === 'grow' ? Math.exp(grow * s.T) : 1.3; return { xr: [0, s.T], yr: [0, top * 1.05], ylabel: 'x(t)', traces: [{ points: values(s.T, x, 400) }] }; });
          const path = () => values(s.T, t => 0, 400).map(([t]) => I(t, s.om));
          const chain = Fig.plane(ui.plot2, () => {
            const p = path(), xs = p.map(z => z.re).concat(0), ys = p.map(z => z.im).concat(0);
            const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), span = Math.max(1, x1 - x0, y1 - y0) * 1.2;
            return { xr: [(x0 + x1 - span) / 2, (x0 + x1 + span) / 2], yr: [(y0 + y1 - span) / 2, (y0 + y1 + span) / 2], xlabel: '实部', ylabel: '虚部', curves: [{ pts: p, color: 'gold', width: 2 }],
              marks: [{ re: 0, im: 0, kind: '.', color: 'ink', label: '起点' }, { re: p[p.length - 1].re, im: p[p.length - 1].im, kind: '.', color: 'red' }] };
          });
          const size = Fig.plot(ui.plot3, () => {
            const pts = values(s.T, t => abs(I(t, s.om)), 400), top = Math.max(1.2, ...pts.map(p => p[1]));
            return { xr: [0, s.T], yr: [0, top * 1.1], xlabel: 'T / s', ylabel: '|积分|', traces: [{ points: pts, color: 'red' }] };
          });
          function refresh() {
            time.redraw(); chain.redraw(); size.redraw();
            const word = key === 'pulse' || key === 'decay' ? '停下来了，有确定的值' : key === 'step' ? (s.om === 0 ? '越接越长，没有尽头' : '一直在绕圈，停不下来') : '越接越长，没有尽头';
            U.stats(ui.stats, [stat('积到 T 的长度', U.fnum(Math.round(abs(I(s.T, s.om)) * 1000) / 1000)), { l: '结果', v: word, cls: key === 'pulse' || key === 'decay' ? 'ok' : 'hot' }]);
          }
          U.chips(ui.chips, [{ k: 'pulse', label: '1 s 脉冲' }, { k: 'decay', label: 'e^{−2t}' }, { k: 'step', label: '阶跃' }, { k: 'grow', label: 'e^{0.5t}' }], k => { key = k; refresh(); }, key);
          refresh();
        }
      }
    ],
    derive: [
      ['① 从级数到积分：', '一个周期里 cₙ = X_T(nω₀)/T₀，X_T 是一个周期内的积分。于是 x(t) = Σ X_T(nω₀)e^{jnω₀t}/T₀。线距 Δω = 2π/T₀，所以 1/T₀ = Δω/2π：<span class="f">x = (1/2π) Σ X_T(nω₀)e^{jnω₀t} Δω</span>周期趋于无穷，求和变成积分。'],
      ['② 矩形脉冲：', '直接积分 <span class="f">∫_{−τ/2}^{τ/2} e^{−jωt}dt = 2 sin(ωτ/2)/ω</span>结果是实数，因为脉冲左右对称。'],
      ['③ 时间延后：', '把 t 换成 t − t₀，积分里提出 e^{−jωt₀}。长度为 1，只转角度，所以大小不变。'],
      ['④ 能量：', '帕塞瓦尔关系 ∫|x|²dt = (1/2π)∫|X|²dω。矩形脉冲总能量是 τ，主瓣内约 0.9028τ。'],
      ['⑤ 通过系统：', '输入分解成 e^{jωt}，稳定系统对每一支只乘 G(jω)，叠加回去得到 Y = GX。'],
      ['⑥ 主瓣占比为什么和 τ 无关：', '令 u = ωτ/2，主瓣 |ω| ≤ 2π/τ 变成 |u| ≤ π，主瓣里的能量变成 (2τ/π)∫_{0}^{π}(sin u/u)²du。再除以总能量 τ，τ 约掉，剩下 (2/π) × 1.4182 = 0.9028。换多窄的脉冲，都是把同一条曲线横向拉伸。'],
      ['⑦ 过冲为什么去不掉：', '只留 |ω| ≤ W 时，拼回的结果能写成 <span class="f">x_{W}(t) = [Si(W(t + τ/2)) − Si(W(t − τ/2))]/π</span>Si(z) 是 sin u/u 从 0 积到 z。紧挨左边沿内侧取 t = −τ/2 + π/W，第一项是 Si(π) = 1.852；Wτ 很大时第二项接近 −π/2，合起来 0.5 + 1.852/π = 1.089。W 只改横向尺度，不改高度。τ = 1、W = 2π 时第二项是 Si(−π)，所以冲到 1.179。'],
      ['⑧ 用 ω = 0 验算：', 'X(0) 就是信号下面的面积，是最快的检查。过电机后 Y(0) = G(0)X(0)，这里 G(0) = 1，所以输出的总面积等于输入的总面积：宽 1 s 的 1 V 脉冲进去是 1 V·s，出来的指数上升和下降加起来也是 1 V·s。']
    ],
    ex: { t: '短脉冲通过电机', stem: '宽 0.5 s、高 1、以 0 为中心的脉冲。求 ω = 4 rad/s 处的 X(jω)，再求它通过 G(s) = 1/(0.5s + 1) 后的输出分量。',
      fig: el => Ctl.plot(el, () => ({ xr: [0, 20], yr: [0, 0.6], xlabel: 'ω / rad/s', ylabel: '大小', traces: [{ points: values(20, om => Math.abs(sinc(om, 0.5)), 300) }, { points: values(20, om => Math.abs(sinc(om, 0.5)) * 2 / Math.hypot(2, om), 300), color: 'gold' }], marks: [{ x: 4, y: Math.abs(sinc(4, 0.5)) }] })),
      sol: ['X = 2 sin(ωτ/2)/ω = 2 sin(1)/4，约 0.4207，对称脉冲相位为零。',
        '电机倍率 G(j4) = 1/(1 + 2j)，大小 1/√5 ≈ 0.4472，角度 −63.4°。',
        '相乘：|Y| = 0.4207 × 0.4472 ≈ 0.1882，角度 0 − 63.4° = −63.4°。'],
      end: '检查：频率越高电机倍率越小，输出分量应小于输入分量。' },
    mis: [
      ['只响一下就没有频率', ['单次脉冲有连续频谱，只是不再是一根根分开的线。', '响一下里也有很多节奏，只是它们挤成一片。']],
      ['频谱上的值就是某一刻的振幅', ['连续频谱是单位频率上的密度，量纲是 V·s。要取一小段 dω 才得到一个分量。', '曲线的高度是分量的浓淡，要乘上一段宽度才算一份。']],
      ['推迟信号会改变频率成分的大小', '延后只乘 e^{−jωt₀}，大小不变，只有相位变。', 'hard'],
      ['任何信号都能直接做傅里叶', '积分要有有限值。增长信号没有。阶跃和正弦要借冲激谱。', 'hard']
    ],
    flow: [['周期信号', '谱线间距 2π/T₀', '一根根线', 'cₙ'], ['周期拉长', '线越来越密，T₀cₙ 落在包络上', '线挤成一条曲线'], ['变换', '积分得到连续频谱', '拿转着的箭头去对', 'X(jω)'], ['过系统', '输出谱等于倍率乘输入谱', '每种节奏各乘一次', 'Y = GX']],
    refs: { cn: '信号与系统课叫傅里叶变换，X(jω) 常叫频谱密度函数；自动控制原理把 G(jω) 叫频率特性。', de: 'Signale und Systeme 使用 Fourier-Transformation、Spektrum，频率常写 ω 或 f。', en: 'Signals and systems 使用 Fourier transform 和 spectrum，通信类教材常用 f。',
      diff: '用角频率 ω 时，反变换前有 1/2π；用频率 f（Hz）时正反变换都没有这个因子。同一信号的曲线高度一致，换变量时横轴缩放 2π 倍。德国、国内、英美有的写 F(jω)、F(ω)、X(f)，本课写 X(jω)。' },
    link: [['控制入门：频率响应与波特图', '../控制入门/index.html#ch10']],
    key: [['周期越长，线越密，连成频谱', 'w0'], ['拿反着转的箭头去对信号', 'w1'], ['脉冲越短，频谱越宽', 'w2']],
    sum: '不重复的信号有连续频谱 X(jω)：拿 e^{−jωt} 乘上信号再积分；脉冲越短频谱越宽，过系统时乘 G(jω)。',
    sumS: '只响一下也含各种节奏；拿反着转的箭头去对，对上了链子就长。脉冲越短，节奏铺得越宽。',
    cheat: [['X(jω) = ∫x e^{−jωt}dt', '变换'], ['2 sin(ωτ/2)/ω', '宽 τ 的单位脉冲频谱'], ['零点 2π/τ', '脉宽与带宽成反比'], ['Y(jω) = G(jω)X(jω)', '通过稳定系统']],
    quiz: [
      quiz('周期从 4 s 拉到 8 s，谱线间距怎么变？', ['加倍', '减半', '不变'], 1, '间距是 2π 除以周期。'),
      quiz('脉宽从 1 s 缩到 0.5 s，第一个零点在哪？', ['约 3.14 rad/s', '约 6.28 rad/s', '约 12.57 rad/s'], 2, ['零点是 2π/τ。', '脉宽减半，箭头要快一倍才转得满一圈。']),
      quiz('拿反着转的箭头去对，链子接着接着又绕回了起点。说明什么？', ['信号里几乎没有这个转速', '这个转速在信号里最强', '信号早就停了'], 0, '各小段朝四面八方，互相抵掉了。'),
      { ...quiz('脉冲整体推后 0.3 s，频谱大小怎么变？', ['变小', '不变', '变大'], 1, '延后只转相位。'), hard: true },
      { ...quiz('e^{0.5t}（t ≥ 0）的傅里叶积分能算出有限值吗？', ['能', '不能'], 1, '信号越长越大，积分不收敛。'), hard: true },
      { ...quiz('宽 1 s 的单位脉冲只留 |ω| ≤ 40π 拼回来，边沿旁最高冲到约多少？', ['1.09', '1.00', '1.50'], 0, '峰高是 0.5 + Si(π)/π = 1.09。W 再大也只是把尖角压窄。'), hard: true }
    ]
  });
})();
