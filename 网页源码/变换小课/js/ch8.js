(() => {
  const { quiz, stat, step, line3, ball, tent, values } = TL;
  const TAU = 2 * Math.PI, f = U.f;
  const KPS = ['三种变换是同一件事', '按信号和问题挑工具', '离散傅里叶变换 DFT', '分辨率、泄漏与 FFT'];
  const use = {
    one: ['统一的看法', '三套公式分开背，容易记混。', '看一眼信号和问题，就知道该拿哪种箭头去对。',
      ['同一首歌，可以看波形，也可以看各个音高。', '同一台电机的记录，调试时看过渡曲线，查故障时看频率。']],
    pick: ['挑工具', '工具选错，式子再熟也答不出问题。', '先分连续还是一串数，再分看过渡还是看频率。',
      ['找铃声的音高用频率，算热水降温用过渡过程。', '变频器找谐波用 DFT，写控制程序用 Z 变换。']],
    dft: ['离散傅里叶变换', '电脑只能存有限个数，也只能算有限个频率。', '把一段读数拆成 N 个等间隔的频率成分。',
      ['手机调音器读一小段声音，找最高的那一格。', '振动分析仪存一段轴承信号，看哪一格突出。']],
    fft: ['快速傅里叶变换', '点数一多，直接算太慢。', '结果和 DFT 一样，乘法次数少得多。',
      ['手机里的频谱动画，每秒要算很多次。', '在线监测装置要一边采样一边出频谱。']]
  };
  const G = Cx.ratio([8], [1, 2, 8]);
  const gain = s => Cx.abs(G(s));
  const T3 = 0.5, W3 = Math.PI / T3, NB = 16, RING = { x: 3.35, r: 1.15 };
  const pulse = k => 8 / Math.sqrt(7) * Math.exp(-k * T3) * Math.sin(Math.sqrt(7) * k * T3);
  const around = (th, n) => {
    let s = Cx.c(0);
    for (let k = 0; k < n; k++) s = Cx.add(s, Cx.polar(T3 * pulse(k), -th * k));
    return Cx.abs(s);
  };

  M3D.story('three-cuts', {
    title: '同一座帐篷，三种切法', cam: { th: 0.55, ph: 0.45 },
    steps: [
      step('竖着切一刀：拉普拉斯', '刀放在哪儿，还能算出这条切口？',
        '帐篷高度是 |8/(s² + 2s + 8)|。沿竖线 s = σ + jω 切开，切口就是 x(t)e^{−σt} 的傅里叶变换的大小，x(t) 是单位冲激响应。刀要在最右极点 σ = −1 的右边。',
        '两根杆撑起一座帐篷，竖着切一刀，切口的高低就是每种转速对得多上。拖滑块挪刀，离杆越远切口越矮。',
        '切在收敛域里的一条竖线。', use.one,
        { qs: '竖着切一刀，切口告诉你什么？', ks: '竖着切，就是拉普拉斯。', ctl: [{ k: 'sigma', label: '刀的位置 σ', min: -0.6, max: 1.2, step: 0.1, v: 0.5 }],
          g: quiz('把刀往右移，切口的最高处会怎样？', ['变矮', '变高', '一点不变'], 0, '离两根杆越远，帐篷越低。') }),
      step('刀放到虚轴：傅里叶', '刀正好放在 σ = 0，切口是什么？',
        '虚轴落在收敛域里，代 s = jω 就是傅里叶变换。切口 |G(jω)| 就是主课波特图的幅值，在 ω = 2.449 rad/s 处最高，约 1.51 倍。',
        '刀正好放在中线上，箭头只转不缩。切口告诉你电机对每种快慢放大多少：约 2.45 弧度每秒时最高，约 1.5 倍。',
        '虚轴上的切口就是频率响应。', use.one, { ks: '刀放正中间，就是傅里叶。' }),
      step('虚轴卷成圆：Z', '改成每 0.5 s 读一次，这条线会变成什么？',
        '采样以后，相隔 2π/T 的频率重合，所以虚轴只需留下 −6.28 到 6.28 rad/s 这一段并卷成圆。圈上高度用采样冲激响应的 T·Σ h(kT)z^{−k} 算，z = e^{jθ}。',
        '每半秒看一次，快慢相差整圈的箭头分不开。所以那条线只留中间一段，弯成一个圆圈就够了。',
        '虚轴卷成单位圆。', use.one,
        { ks: '一拍一拍看，那条线卷成圆：这就是 Z。', note: '圆上的高度含有别层叠进来的值（混叠），所以和虚轴上的高度略有差别；这里 T = 0.5 s。' }),
      step('圆上只取 16 个点：DFT', '电脑里只有 16 个读数，能算圆上多少处？',
        'DFT 只算单位圆上等间隔的 N 处，这里 N = 16，相邻两点在虚轴上隔 2π/(NT) = 0.785 rad/s。衰减很快的响应到第 16 拍已经几乎为零，点正好落在圆圈的高度上。',
        '电脑手里只有 16 个数，就在圆圈上挑 16 个等间隔的地方量高度。两个点之间的起伏，它没有去看。',
        'DFT 是圆上的 N 个取样点。', use.dft, { ks: 'DFT 就是在圆上挑几个地方量。' }),
      step('三种放在一张图', '三种变换差在哪儿？',
        '同一个函数在不同的地方取值：竖线是拉普拉斯，虚轴是傅里叶，单位圆是 Z（离散时间傅里叶），圆上的点是 DFT。信号是连续还是离散，决定用哪一族。',
        '红线、金线、圆圈和小点，是同一件事的几种看法。看的是过渡还是频率、手里是曲线还是一串数，决定挑哪一种。',
        '一件事，几个取值的地方。', use.pick)
    ],
    build(W, P) {
      const land = tent(W, G, { re: [-3, 1.6], im: [-7, 7], cap: 2.6, sx: 0.8, sz: 0.3, sy: 0.72, y0: 0.05, n: [70, 100] });
      const knife = line3(W, 0xf0503c, 161, true), axis = line3(W, 0xf2b134, 161, true);
      const crown = line3(W, 0x55c78a, 161, true), base = line3(W, 0x55c78a, 161, true);
      const stems = Array.from({ length: NB }, () => line3(W, 0x55c78a, 2)), dots = Array.from({ length: NB }, () => ball(W, 0xf4f1e8, 0.065));
      const runner = ball(W, 0xffffff, 0.085);
      const flat = w => [0.012, land.h(0, w) + 0.012, -0.3 * w];
      const ring = (th, h) => [RING.x + RING.r * Math.cos(th), 0.05 + 0.72 * h, -RING.r * Math.sin(th)];
      const thetas = values(Math.PI, th => th, 150, -Math.PI).map(p => p[0]);
      const heights = thetas.map(th => around(th, 80)), bins = Array.from({ length: NB }, (_, m) => around(TAU * m / NB, NB));
      let index = 0, t = 0, last = null;
      function paint() {
        const sg = P.sigma ?? 0.5, m = index === 2 ? Math.max(0, Math.min(1, (t - 0.5) / 3)) : 1;
        if (index === 0 && last !== sg) { last = sg; land.cut(sg); knife.draw(land.slice(sg)); }
        if (index >= 2) {
          crown.draw(thetas.map((th, i) => {
            const a = flat(th / T3), b = ring(th, heights[i]);
            return [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m + 0.5 * Math.sin(Math.PI * m), a[2] + (b[2] - a[2]) * m];
          }));
          base.draw(thetas.map(th => { const a = [0.012, 0.06, -0.3 * th / T3], b = ring(th, 0); return [a[0] + (b[0] - a[0]) * m, 0.06, a[2] + (b[2] - a[2]) * m]; }));
        }
        const u = 0.5 - 0.5 * Math.cos(t * 0.5), w = -6 + 12 * u;
        if (index === 0) runner.at([0.8 * sg + 0.012, land.h(sg, w) + 0.06, -0.3 * w]);
        else if (index === 1) runner.at([0.012, land.h(0, w) + 0.06, -0.3 * w]);
        else if (index === 2) { const a = flat(w), b = ring(w * T3, around(w * T3, 40)); runner.at(a.map((v, i) => v + (b[i] - v) * m + (i === 1 ? 0.5 * Math.sin(Math.PI * m) : 0))); }
        else runner.at(ring(TAU * (Math.floor(t * 1.5) % NB) / NB, bins[Math.floor(t * 1.5) % NB]));
        W.hud(M3D.rows(index === 0 ? [['刀在 σ', f(sg, 1, 's⁻¹')], ['切口最高处', f(Math.max(...values(7, x => gain(Cx.c(sg, x)), 140).map(p => p[1])), 2)]]
          : index === 1 ? [['最高处 ω', f(Math.sqrt(6), 3, 'rad/s')], ['倍率', f(gain(Cx.c(0, Math.sqrt(6))), 2)], ['ω = 0 处', f(gain(Cx.c(0)), 2)]]
          : index === 2 ? [['采样周期', f(T3, 1, 's')], ['一圈对应', `±${f(W3, 2, 'rad/s')}`]]
          : index === 3 ? [['点数 N', String(NB)], ['点距', f(TAU / (NB * T3), 3, 'rad/s')]]
          : [['红', '拉普拉斯'], ['金', '傅里叶'], ['绿圈', 'Z'], ['白点', 'DFT']]));
      }
      return {
        step(i) {
          index = i; t = 0; last = null;
          W.extent = i < 2 ? [[-2.4, 1.3], [0, 2.1], [-2.1, 2.1]] : [[-2.4, 4.6], [0, 2.1], [-2.1, 2.1]];
          if (i === 1) land.cut(0); else if (i >= 2) land.cut(i === 4 ? 0.6 : 0);
          axis.show(i >= 1); knife.show(i === 0 || i === 4); crown.show(i >= 2); base.show(i >= 2);
          stems.forEach((s, k) => { s.show(i >= 3); dots[k].show(i >= 3); const th = TAU * k / NB; s.draw([ring(th, 0), ring(th, bins[k])]); dots[k].at(ring(th, bins[k])); });
          if (i >= 1) axis.draw(land.slice(0));
          if (i === 4) knife.draw(land.slice(0.6));
          W.label('pole', '两根杆', [-0.8, 2.0, -0.8], 'dim');
          if (i === 0) W.label('k', '切口', [0.5, 0.5, 2.0], 'red');
          if (i === 1) W.label('a', '虚轴上的切口', [0, 0.5, 2.2], 'cur');
          if (i >= 2) W.label('z', '单位圆', [RING.x, 0.15, 1.55], 'volt');
          if (i === 3) W.label('d', '16 个点', [RING.x + 0.2, 1.8, -1.0]);
          if (i === 4) { W.label('l', '红 · 竖线', [0.5, 0.25, 2.3], 'red'); W.label('a', '金 · 虚轴', [-0.4, 1.2, -2.2], 'cur'); }
          paint();
        },
        update(dt) {
          if (dt > 0) { t += dt; paint(); }
          else if (index === 0 && last !== (P.sigma ?? 0.5)) paint();
        }
      };
    }
  });

  /* 按时间减半做的 FFT，顺手数复数乘法次数 */
  function fft(x, count) {
    const n = x.length; if (n === 1) return x;
    const even = fft(x.filter((_, i) => !(i % 2)), count), odd = fft(x.filter((_, i) => i % 2), count), out = Array(n);
    for (let k = 0; k < n / 2; k++) {
      const t = Cx.mul(Cx.polar(1, -TAU * k / n), odd[k]); count.n++;
      out[k] = Cx.add(even[k], t); out[k + n / 2] = Cx.sub(even[k], t);
    }
    return out;
  }
  const dft = x => x.map((_, m) => x.reduce((s, v, k) => Cx.add(s, Cx.mul(v, Cx.polar(1, -TAU * m * k / x.length))), Cx.c(0)));

  const TOOLS = [['F', '傅里叶变换'], ['L', '拉普拉斯变换'], ['Z', 'Z 变换'], ['D', 'DFT（用 FFT 算）']];
  const WRONG = {
    F: '傅里叶看的是整条连续信号里的频率，或稳定系统的正弦稳态，不管起步和初值。',
    L: '拉普拉斯适合连续系统的过渡过程、初值和稳定性。',
    Z: 'Z 变换适合按拍运行的递推和离散系统。',
    D: 'DFT 适合手里只有有限个读数、想找频率。'
  };
  const CASES = [
    ['指令突然加上去，算开机头几秒的转速曲线。', 'L', '阶跃输入的过渡过程。控制入门第 6 章。'],
    ['已知滤波器的传递函数，问一直响着的 50 Hz 干扰会被压掉多少。', 'F', '代 s = jω 读幅值。控制入门第 10 章。'],
    ['把控制器写进单片机，需要一条每拍执行一次的递推式。', 'Z', '从 Z 域的分式变回差分式。控制入门第 16 章。'],
    ['一台带初速度的电机列出了微分方程，要算转速怎样变化。', 'L', '初值和过渡过程，拉普拉斯能一起代进去。控制入门第 4 章。'],
    ['示波器存下 1024 个电流读数，想知道 5 次、7 次谐波有多大。', 'D', '手里只有有限个读数，算 DFT，实际用 FFT。控制入门第 10 章反过来量的办法就是它。'],
    ['看连续闭环的极点，判断指针会不会越摆越大。', 'L', '极点在左半 s 平面才稳定。控制入门第 7 章。'],
    ['比较 0.1 s 和 0.5 s 两个采样周期，哪个会让闭环不稳。', 'Z', '看 z 平面的极点在单位圆里还是外。控制入门第 17 章。'],
    ['录下一段轴承振动，想找出哪个频率在响。', 'D', '读数有限，逐格找最高的那根。']
  ];

  Course.chapter({
    id: 'ch8', n: 8, lite: true, t: '三种变换一张图', de: 'Drei Transformationen im Überblick', s: '同一件事的三种用法，看信号和问题挑一种',
    h: '傅里叶、拉普拉斯、Z：一件事，三种用法',
    lede: ['三种变换的式子很像，因为它们做的是同一件事：拿一支探针箭头乘信号，再全部加起来。差别只在箭头。这一章把它们放在一张图上，再讲电脑实际算的那种：离散傅里叶变换。',
      '三种变换都是拿箭头去对信号。箭头长短不变、会伸缩、一拍一跳，就是三个名字。这一章把它们摆在一起，再看电脑怎样算频率。'],
    open: {
      q: ['同一台电机的一段记录，电脑里存了 1024 个数。想看里面有哪些频率，该用哪种变换？', '电脑里存着 1024 个转速读数。想知道里面有什么节奏，用哪种办法？'],
      o: ['拉普拉斯变换', 'Z 变换', '离散傅里叶变换，用 FFT 算'], a: 2,
      ans: ['手里是有限个样本，只能算有限个频率，这就是 DFT；FFT 是它的快算法。拉普拉斯变换要整条连续函数，Z 变换要无限长的序列或它的公式。',
        '手里只有 1024 个数，就只能在圆上挑 1024 个地方量。这叫离散傅里叶变换，电脑用更快的 FFT 算，结果一样。'],
      can: ['三种变换的差别到底在哪里？', '面对一个问题，怎样挑工具？', '为什么记录越长，频率分得越细？']
    },
    kp: KPS, story: 'three-cuts',
    pre: ['ch5', 'ch6', 'ch7', ['控制入门：傅里叶与频率响应', '../控制入门/index.html#ch10']],
    intu: { p: [
      ['三种变换都写成“信号乘一支探针箭头，再加起来”。傅里叶的箭头是 e^{−jωt}，长短不变；拉普拉斯是 e^{−st}，边转边缩或胀；Z 是 z^{−k}，一拍跳一次。',
        '每种办法都是一样的动作：拿一支箭头一路乘过去，把结果接起来。接得越长，说明这支箭头和信号越对得上。'],
      ['挑工具只问两件事：信号是连续的曲线还是一串数？要看过渡过程，还是看有哪些频率？电脑里的记录是有限个数，只能用 DFT。',
        '先问手里是一条线还是一串数。再问想看起步那一段，还是看里面的节奏。两个回答合起来，就知道用哪种。']
    ], why3: use.one },
    eq: [
      ['X(jω) = ∫x e^{−jωt} dt', '傅里叶：整条时间轴。积分要收敛。'],
      ['X(s) = ∫x e^{−st} dt', '单边拉普拉斯，t 从 0 起，s = σ + jω。'],
      ['X(z) = Σ x[k] z^{−k}', '单边 Z 变换，k 从 0 起。'],
      ['X[m] = Σ x[k]e^{−j2πmk/N}', 'DFT。k、m 从 0 到 N − 1；第 m 格是 m·f_s/N 这个频率。'],
      ['Δf = f_s/N', '相邻两格的间距，也等于 1 除以记录时长。']
    ],
    ana: { p: ['手里有一支会转、会伸缩的箭头。拿它去对信号，看接起来走多远。'],
      rows: [['傅里叶', '长短不变的箭头'], ['拉普拉斯', '会伸缩的箭头'], ['Z 变换', '一拍跳一次的箭头'], ['DFT', '只挑 N 种转速的箭头'], ['FFT', '把重复的乘法合并起来']] },
    w: [
      { title: '点一行，看它在哪条线上取值', only: 'hard', adv: false,
        how: '信号都是 e^{−2t}。点表里一种变换，左图亮出它取值的线或圆，蓝点可以拖。右图把三种“乘箭头再接起来”的折线画在一起；Z 用 T = 0.2 s，并乘上 T 好和积分比较。',
        ui: 'row / ctls / plot + plot2 / stats',
        after: 'σ = 0 时傅里叶和拉普拉斯的折线重合；Z 的折线长得像它们，终点差约 T/2，T 越小越近。三个终点分别等于 1/(2 + jω)、1/(2 + s) 和 T/(1 − e^{−(2 + s)T})。',
        try: [['把 σ 拖到 0，看傅里叶和拉普拉斯两条线。', '两条线完全重合。']],
        why3: use.one,
        init(ui) {
          const T = 0.2; let kind = 'F';
          const st = U.controls(ui.ctls, ui.id, [{ k: 'w', label: '转速 ω', min: 0, max: 8, step: 0.1, v: 2, fmt: v => f(v, 1, 'rad/s') },
            { k: 'sg', label: '伸缩 σ', min: -1, max: 3, step: 0.1, v: 0.5, fmt: v => f(v, 1, 's⁻¹') }], refresh);
          const s = () => Cx.c(kind === 'F' ? 0 : st.sg, st.w);
          const walk = (sv, hop) => {
            const out = [Cx.c(0)], dt = hop || 0.1;
            for (let k = 0; k * dt < 10 - 1e-9; k++) {
              const at = hop ? k * dt : (k + 0.5) * dt;
              out.push(Cx.add(out[k], Cx.scale(Cx.exp(Cx.scale(Cx.c(2 + sv.re, sv.im), -at)), dt)));
            }
            return out;
          };
          const plane = Fig.plane(ui.plot, () => {
            const p = s();
            if (kind === 'Z') {
              const z = Cx.exp(Cx.scale(p, T)), R = Math.max(1.4, Cx.abs(z) * 1.2);
              return { xr: [-R, R], yr: [-R, R], xlabel: '实部', ylabel: '虚部',
                curves: [{ pts: Cx.circle(Cx.c(0), 1, 120), color: 'mut', dash: [4, 4], width: 1.4 }, { pts: Cx.circle(Cx.c(0), Math.exp(st.sg * T), 120), color: 'red', width: 3 }],
                marks: [{ re: z.re, im: z.im, key: 'p', label: 'z' }] };
            }
            const x = kind === 'F' ? 0 : st.sg;
            return { xr: [-2.6, 3.4], yr: [-8.5, 8.5], curves: [{ pts: [[x, -8.5], [x, 8.5]], color: kind === 'F' ? 'gold' : 'blue', width: 3.5 }],
              marks: [{ re: -2, im: 0, kind: 'x' }, { re: p.re, im: p.im, key: 'p', label: 's' }] };
          }, (key, q) => {
            const clamp = (v, a, b) => Math.round(Math.max(a, Math.min(b, v)) * 10) / 10;
            if (kind === 'Z') st.set({ sg: clamp(Math.log(Math.max(1e-3, Cx.abs(q))) / T, -1, 3), w: clamp(Math.abs(Cx.arg(q)) / T, 0, 8) }, true);
            else st.set({ w: clamp(Math.abs(q.im), 0, 8), sg: kind === 'L' ? clamp(q.re, -1, 3) : st.sg }, true);
            refresh();
          });
          const chain = Fig.plane(ui.plot2, () => {
            const list = [['F', walk(Cx.c(0, st.w)), 'gold'], ['L', walk(Cx.c(st.sg, st.w)), 'blue'], ['Z', walk(Cx.c(st.sg, st.w), T), 'red']];
            const all = list.flatMap(l => l[1]), xs = all.map(p => p.re), ys = all.map(p => p.im);
            const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
            const half = 0.58 * Math.max(0.2, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
            return { xr: [cx - half, cx + half], yr: [cy - half, cy + half], xlabel: '实部', ylabel: '虚部',
              curves: list.map(([k, pts, color]) => ({ pts, color, width: k === kind ? 3.2 : 1.2, dash: k === 'F' && kind !== 'F' ? [5, 3] : undefined })),
              marks: list.map(([k, pts, color]) => ({ re: pts.at(-1).re, im: pts.at(-1).im, color })) };
          });
          const rows = [['F', '傅里叶', 'e^{−jωt}', '长短不变，只转', '虚轴'], ['L', '拉普拉斯', 'e^{−st}', '边转边缩或胀', '竖线 σ'], ['Z', 'Z 变换', 'z^{−k}', '一拍跳一次', '圆']];
          const heads = ['变换', '探针箭头', '箭头怎么变', '取值的地方'];
          ui.row.innerHTML = '<table class="stack" style="width:100%;border-collapse:collapse"><thead><tr>' + heads.map(h => `<th style="text-align:start;padding:4px 8px">${$t(h)}</th>`).join('') + '</tr></thead><tbody>' +
            rows.map(r => `<tr data-k="${r[0]}" style="cursor:pointer;border-top:1px solid var(--line)">` + r.slice(1).map((c, j) =>
              `<td data-l="${$t(heads[j])}" style="padding:6px 8px">${j ? KIT.sub($t(c)) : `<button type="button" style="border:1.5px solid var(--ink);border-radius:999px;background:transparent;padding:4px 12px;cursor:pointer;color:inherit">${$t(c)}</button>`}</td>`).join('') + '</tr>').join('') + '</tbody></table>';
          ui.row.addEventListener('click', e => { const tr = e.target.closest('tr[data-k]'); if (!tr) return; kind = tr.dataset.k; refresh(); });
          function refresh() {
            ui.row.querySelectorAll('tr[data-k]').forEach(tr => {
              const on = tr.dataset.k === kind, b = tr.querySelector('button');
              tr.style.background = on ? 'var(--panel)' : ''; b.setAttribute('aria-pressed', on);
              b.style.background = on ? 'var(--ink)' : 'transparent'; b.style.color = on ? 'var(--bg)' : 'inherit';
            });
            plane.redraw(); chain.redraw();
            const p = Cx.c(st.sg, st.w);
            U.stats(ui.stats, [{ l: '傅里叶终点 1/(2 + jω)', v: Cx.f(Cx.div(Cx.c(1), Cx.c(2, st.w)), 3), cls: kind === 'F' ? 'hot' : '' },
              { l: '拉普拉斯终点 1/(2 + s)', v: Cx.f(Cx.div(Cx.c(1), Cx.add(p, Cx.c(2))), 3), cls: kind === 'L' ? 'hot' : '' },
              { l: 'Z 终点 T/(1 − e^{−(2+s)T})', v: Cx.f(Cx.div(Cx.c(T), Cx.sub(Cx.c(1), Cx.exp(Cx.scale(Cx.add(p, Cx.c(2)), -T)))), 3), cls: kind === 'Z' ? 'hot' : '' }]);
          }
          refresh();
        } },
      { title: '给场合挑工具', adv: false, lite: { chip: ['0', '1', '2', 'F', 'L', 'Z', 'D'], hide: ['stats'] },
        how: ['选一个场合，再选工具。下面的小表按“信号连续还是离散”和“看过渡还是看频率”两问排开。',
          '先挑一个场合，再挑一种办法。答对了，小表里会亮起它所在的格子。'],
        ui: 'chips / note / chips2 / row / plot / stats',
        try: [['把八个场合都答一遍。', '连续且看过渡用拉普拉斯，连续看频率用傅里叶，递推用 Z，读数找频率用 DFT。']],
        why3: use.pick,
        init(ui) {
          let n = 0, pick = null; const done = new Set();
          const grid = U.canvas(ui.plot, 150, ({ ctx, w }) => {
            const right = CASES[n][1], shown = pick === right;
            const cell = [['L', '连续 · 过渡', '拉普拉斯'], ['F', '连续 · 频率', '傅里叶'], ['Z', '离散 · 过渡', 'Z 变换'], ['D', '离散 · 频率', 'DFT']];
            cell.forEach(([k, head, name], i) => {
              const x = (i % 2) * w / 2 + 3, y = Math.floor(i / 2) * 75 + 3;
              ctx.fillStyle = shown && k === right ? U.C.gold : U.C.panel; ctx.fillRect(x, y, w / 2 - 6, 69);
              ctx.strokeStyle = U.C.line; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w / 2 - 6, 69);
              const col = shown && k === right ? U.C.bg : U.C.ink;
              U.text(ctx, head, x + w / 4 - 3, y + 22, shown && k === right ? U.C.bg : U.C.mut, 'center', 12);
              U.text(ctx, name, x + w / 4 - 3, y + 48, col, 'center', 16, 700);
            });
          });
          U.chips(ui.chips, CASES.map((c, i) => ({ k: String(i), label: String(i + 1) })), k => { n = +k; pick = null; refresh(); }, '0');
          const set = U.chips(ui.chips2, TOOLS.map(([k, label]) => ({ k, label })), k => { pick = k; if (k === CASES[n][1]) done.add(n); refresh(); });
          function refresh() {
            set(pick); const [text, right, why] = CASES[n];
            ui.note.innerHTML = KIT.sub($t`场合 ${n + 1}：`) + ' ' + KIT.sub($t(text));
            ui.row.innerHTML = '<p class="cap">' + (pick == null ? $t('选一种工具。') : pick === right ? '✓ ' + $t('对。') + ' ' + KIT.sub($t(why)) : '✗ ' + $t('不合适。') + ' ' + KIT.sub($t(WRONG[pick]))) + '</p>';
            grid.redraw();
            U.stats(ui.stats, [stat('已经答对的场合', done.size, 0, '/ 8')]);
          }
          refresh();
        } },
      { title: '同一台电机，三种走一个来回', only: 'hard', adv: false,
        how: '电机是 1/(0.5s + 1)。阶跃给定时，拉普拉斯给出 1 − e^{−2t}，Z 递推每拍给一个值。持续正弦时，傅里叶给稳态倍率和相位；每拍改一次输入的电脑，用 Z 变换算。',
        ui: 'chips / ctls / plot / stats',
        after: '阶跃时金点正好落在蓝线上，因为输入在每拍内本来就不变。正弦时输入被保持成台阶，金点比连续稳态略晚约半拍，ω = 2 rad/s、T = 0.1 s 时约 5.9°。',
        guess: { q: '持续正弦时，电脑每 0.1 s 才改一次输入，输出的相位和连续电机相比会怎样？', o: ['再晚大约半拍', '提前半拍', '完全相同'], a: 0, why: '保持住的输入相当于整体晚了约半个采样周期。' },
        try: [['选持续正弦，ω = 2，看相位。', '连续 −45.0°，离散约 −50.9°。'], ['把 T 拖到 0.05 s。', '离散的结果靠近连续的。']],
        why3: use.one,
        init(ui) {
          let kind = 'step';
          const st = U.controls(ui.ctls, ui.id, [{ k: 'w', label: '正弦转速 ω', min: 0.5, max: 8, step: 0.1, v: 2, fmt: v => f(v, 1, 'rad/s') },
            { k: 'T', label: '采样周期 T', min: 0.05, max: 0.5, step: 0.01, v: 0.1, fmt: v => f(v, 2, 's') }], refresh);
          const input = t => kind === 'step' ? 1 : Math.sin(st.w * t);
          const H = () => Cx.div(Cx.c(1), Cx.c(1, 0.5 * st.w));
          const y = t => kind === 'step' ? 1 - Math.exp(-2 * t) : Cx.abs(H()) * (Math.sin(st.w * t + Cx.arg(H())) - Math.sin(Cx.arg(H())) * Math.exp(-2 * t));
          const recur = n => { const a = Math.exp(-2 * st.T), out = [0]; for (let k = 0; k < n; k++) out.push(a * out[k] + (1 - a) * input(k * st.T)); return out; };
          const view = Ctl.plot(ui.plot, () => {
            const end = 5, ys = recur(Math.floor(end / st.T + 1e-9));
            const traces = [{ points: values(end, input, 400), color: 'mut', dash: [4, 4] }, { points: values(end, y, 400) }];
            return { xr: [0, end], yr: kind === 'step' ? [-0.05, 1.2] : [-1.2, 1.2], ylabel: '转速', traces, marks: ys.map((v, k) => ({ x: k * st.T, y: v })) };
          }, 250);
          U.chips(ui.chips, [{ k: 'step', label: '阶跃给定' }, { k: 'sine', label: '持续正弦' }], k => { kind = k; refresh(); }, 'step');
          function refresh() {
            view.redraw();
            const a = Math.exp(-2 * st.T);
            if (kind === 'step') {
              const k = Math.round(1 / st.T), at = k * st.T;
              U.stats(ui.stats, [{ l: '拉普拉斯', v: '1 − e^{−2t}' }, stat('离 1 s 最近的那一拍：连续值', 1 - Math.exp(-2 * at), 4),
                stat('同一拍的递推值', recur(k)[k], 4)]);
              return;
            }
            const g = H(), d = Cx.div(Cx.c(1 - a), Cx.sub(Cx.polar(1, st.w * st.T), Cx.c(a)));
            /* 稳态部分用最小二乘拟合回递推值，和公式互相核对 */
            const n = Math.ceil(30 / st.T), ys = recur(n);
            let ss = 0, cc = 0, sc = 0, sy = 0, cy = 0;
            for (let k = Math.floor(n / 2); k <= n; k++) {
              const u = Math.sin(st.w * k * st.T), v = Math.cos(st.w * k * st.T);
              ss += u * u; cc += v * v; sc += u * v; sy += u * ys[k]; cy += v * ys[k];
            }
            const det = ss * cc - sc * sc, p = (sy * cc - cy * sc) / det, q = (cy * ss - sy * sc) / det;
            U.stats(ui.stats, [stat('傅里叶：连续倍率', Cx.abs(g), 3), stat('傅里叶：连续相位', Cx.arg(g) * 180 / Math.PI, 1, '°'),
              stat('Z：离散倍率', Cx.abs(d), 3), stat('Z：离散相位', Cx.arg(d) * 180 / Math.PI, 1, '°'),
              stat('从递推曲线量出的倍率', Math.hypot(p, q), 3), stat('从递推曲线量出的相位', Math.atan2(q, p) * 180 / Math.PI, 1, '°')]);
          }
          refresh();
        } },
      { title: '拖频率，看 DFT 的格子', adv: false, lite: { ctl: ['f'], stat: ['最高的格子在', '读数里装下的周期数'], hide: ['plot3', 'row'] },
        how: ['每秒读 8 次，记录 N 个读数，输入是 cos(2πft)。右图竖线是 N 个 DFT 值的大小，虚线是同一段读数在所有频率上算出的连续曲线。下图把第 m 格的 N 支小箭头接起来，终点就是那一格。',
          '左图是读到的点，右图每根竖线是一个格子量到的多少。现在记录里正好装下 2 圈，只站起两根：一支正着转，一支反着转。把频率拖到 2.5 Hz 看看。'],
        ui: 'chips / ctls / plot + plot2 / plot3 / row / stats',
        after: ['f·N/8 是整数时，读数正好装下整数个周期，只有两格不为零；否则能量摊到每一格，这就是泄漏。f 取 0、4、8 Hz 时两格并成一格。格距 f_s/N 只由记录时长决定。超过 4 Hz 后看到的是镜像频率，接第 7 章的混叠。',
          '记录里装下整数圈，才有格子正好对得上；差半圈，每一格都分到一点，这叫泄漏。点 N = 16 记久一倍，2.5 Hz 又只剩两根。'],
        try: [['N = 8，f 从 2.0 拖到 2.5 Hz。', '两根高为 4 的线变成八根高低不一的线。'], ['保持 f = 2.5，改成 N = 16。', '2.5 Hz 正好落在第 5 格，泄漏消失。']],
        guess: { q: 'N 从 8 改成 32，相邻两格在频率上怎样变？', o: ['间距变成四分之一', '间距变成四倍', '间距不变'], a: 0, why: '间距是 8 Hz 除以 N。' },
        why3: use.dft,
        init(ui) {
          let N = 8; const FS = 8;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'f', label: '信号频率 f', min: 0, max: 8, step: 0.05, v: 2, fmt: v => f(v, 2, 'Hz') },
            { k: 'm', label: '看第 m 格', min: 0, max: 31, step: 1, v: 2, fmt: v => String(v) }], refresh);
          const data = () => Array.from({ length: N }, (_, k) => Math.cos(TAU * st.f * k / FS));
          const at = hz => { const x = data(); let s = Cx.c(0); x.forEach((v, k) => { s = Cx.add(s, Cx.polar(v, -TAU * hz * k / FS)); }); return s; };
          const wave = Ctl.plot(ui.plot, () => ({ xr: [0, N / FS], yr: [-1.25, 1.25], ylabel: '读数', traces: [{ points: values(N / FS, t => Math.cos(TAU * st.f * t), 600), color: 'mut' }],
            marks: data().map((v, k) => ({ x: k / FS, y: v })) }));
          const spec = Fig.stem(ui.plot2, () => ({ xr: [-0.3, FS], yr: [0, N * 1.08], xlabel: 'Hz', ylabel: '|X|',
            sets: [{ points: Array.from({ length: N }, (_, m) => [m * FS / N, Cx.abs(at(m * FS / N))]) }],
            traces: [{ points: values(FS, v => Cx.abs(at(v)), 480), color: 'gold', dash: [4, 3] }] }));
          const chain = Fig.plane(ui.plot3, () => {
            const m = Math.min(N - 1, st.m), pts = [Cx.c(0)];
            data().forEach((v, k) => pts.push(Cx.add(pts[k], Cx.polar(v, -TAU * m * k / N))));
            const r = Math.max(1.5, ...pts.map(Cx.abs)) * 1.15;
            return { xr: [-r, r], yr: [-r, r], xlabel: '实部', ylabel: '虚部', curves: [{ pts, width: 1.6 }, { pts, dots: true, width: 1 }], arrows: [{ to: pts.at(-1), color: 'gold' }] };
          });
          U.chips(ui.chips, [8, 16, 32].map(k => ({ k: String(k), label: 'N = ' + k })), k => { N = +k; refresh(); }, '8');
          function refresh() {
            wave.redraw(); spec.redraw(); chain.redraw();
            const m = Math.min(N - 1, st.m), mags = Array.from({ length: N }, (_, j) => Cx.abs(at(j * FS / N))), top = Math.max(...mags.slice(0, N / 2 + 1));
            ui.row.innerHTML = N > 16 ? '' : '<p class="cap">' + KIT.sub($t`各格大小：${mags.map(v => f(v, 3)).join('　')}`) + '</p>';
            U.stats(ui.stats, [stat('格距 f_s/N', FS / N, 2, 'Hz'), stat('记录时长', N / FS, 0, 's'),
              { l: '最高的格子在', v: f(mags.indexOf(top) * FS / N, 2, 'Hz') }, { l: $t`第 ${m} 格的值`, v: Cx.f(at(m * FS / N), 3) },
              { l: '读数里装下的周期数', v: f(st.f * N / FS, 2) }, { l: '超过 4 Hz 了吗', v: st.f > 4 ? '超过了，看到的是混叠' : '没有', cls: st.f > 4 ? 'hot' : 'ok' }]);
          }
          refresh();
        } },
      { title: 'FFT 省下多少乘法', only: 'hard', adv: false,
        how: '拖点数 N = 2^p。图里比较直接算 DFT 的 N² 次复数乘法和基 2 FFT 的 (N/2)·log_2 N 次。N 不超过 256 时，页面两种都算一遍，比较结果。',
        ui: 'ctls / plot / stats',
        after: 'N = 1024 时 1 048 576 次对 5120 次，约少 200 倍。FFT 不是近似：它把同样的和拆成两半，重复用到的乘积只算一次。',
        try: [['把 p 从 3 拖到 10。', 'N² 每加一档变四倍，FFT 只比两倍多一点。']],
        why3: use.fft,
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'p', label: 'N = 2^p 里的 p', min: 3, max: 14, step: 1, v: 10, fmt: v => String(v) }], refresh);
          const view = U.canvas(ui.plot, 220, ({ ctx, w, h }) => {
            const F = U.frame(ctx, { x: 62, y: 24, w: w - 76, h: h - 62 }, { xr: [3, 14], yr: [10, 1e9], ylog: true, xlabel: 'p', fy: v => v >= 1e6 ? v / 1e6 + 'M' : v >= 1e3 ? v / 1e3 + 'k' : String(v) });
            U.text(ctx, $t('复数乘法次数'), 62, 11, U.C.mut, 'left', 12);
            F.clip();
            const ps = Array.from({ length: 12 }, (_, i) => i + 3);
            U.path(ctx, F, ps.map(p => [p, 4 ** p]), U.C.red, 2.4); U.path(ctx, F, ps.map(p => [p, 2 ** (p - 1) * p]), U.C.blue, 2.4);
            U.dot(ctx, F, st.p, 4 ** st.p, U.C.red, 5); U.dot(ctx, F, st.p, 2 ** (st.p - 1) * st.p, U.C.blue, 5); F.unclip();
            U.text(ctx, 'N²', F.X(9.4), F.Y(4 ** 10), U.C.red, 'right', 13, 700);
            U.text(ctx, 'FFT', F.X(11.5), F.Y(2 ** 11 * 6) + 14, U.C.blue, 'left', 13, 700);
          });
          function refresh() {
            view.redraw();
            const p = st.p, N = 2 ** p;
            let gap = '只比次数', done = 0;
            if (N <= 256) {
              const x = Array.from({ length: N }, (_, k) => Cx.c(Math.cos(TAU * 3 * k / N) + 0.5 * Math.sin(TAU * 5 * k / N))), count = { n: 0 };
              const a = fft(x, count), b = dft(x), worst = Math.max(...a.map((v, k) => Cx.abs(Cx.sub(v, b[k]))));
              gap = worst < 1e-8 ? '小于 0.00000001' : String(worst); done = count.n;
            }
            U.stats(ui.stats, [stat('点数 N', N, 0), stat('直接算 DFT', N * N, 0), stat('FFT', done || N / 2 * p, 0),
              stat('省下的倍数', N * N / (N / 2 * p), 1), { l: '两种结果的最大差', v: gap }]);
          }
          refresh();
        } }
    ],
    derive: [
      ['① 三个式子怎样互相变来：', '在单边拉普拉斯 X(s) 里令 σ = 0 得到 jω，收敛域含虚轴时它就是傅里叶变换。把采样信号代进拉普拉斯变换并记 z = e^{sT}，就是第 7 章的 Z 变换。'],
      ['② 为什么 DFT 只要 N 个频率：', '读数只有 N 个，在单位圆上取 z = e^{j2πm/N}，m = 0…N − 1，就得到<span class="f">X[m] = Σ x[k]e^{−j2πmk/N}</span>这 N 个值正好能把 N 个读数还原回来，靠的是第 1 章的单位根：不同格子的小箭头加起来是零。反过来算是 x[k] = (1/N)·Σ X[m]e^{j2πmk/N}。'],
      ['③ FFT 为什么能省：', '把求和按偶数下标和奇数下标分开，两个半长的 DFT 算出以后，前后两半的输出只差一个正负号。反复对半分 log_2 N 层，每层 N/2 次乘法。'],
      ['④ 为什么记录时长决定能分多细：', '两个频率相差 Δf，整段记录 T_w 里只多转 Δf·T_w 圈；这个数远不到 1 时，两串读数几乎一样。2.0 和 2.4 Hz 两个余弦叠在一起：记 1 s（8 点）只差 0.4 圈，补零到 1024 点也只有一个峰，在 2.21 Hz；记 4 s（32 点）差 1.6 圈，两个峰出现在 2.00 和 2.40 Hz。补的零乘什么都是零，和式没变，只是把同一条曲线取得更密。'],
      ['⑤ 怎样独立验算一组 DFT：', '第 0 格应等于读数之和；读数平方和应等于 (1/N)Σ|X[m]|²。f = 2.5 Hz、N = 8 时，X[0] = 1，两边的平方和都是 4。任一边对不上，就是某一格算错了。'],
      ['⑥ 为什么保持器让相位晚半拍：', '输入每拍只改一次，台阶的中心比原信号晚 T/2，所以约多落后 ωT/2。ω = 2 rad/s：T = 0.05 s 时这个估计是 2.86°，实际 2.91°；T = 0.1 s 时 5.73° 对 5.92°；T = 0.5 s 时 28.6° 对 33.4°。拍越长，估计越不够用。']
    ],
    ex: { t: '1024 个读数要乘多少次', stem: '采样率 2048 Hz，记录 1024 个读数。格距多宽？直接做 DFT 和用 FFT 各要多少次复数乘法？',
      sol: ['先求记录时长，因为分辨能力由它决定：1024/2048 = 0.5 s。', '格距是采样率除以点数，2048/1024 = 2 Hz，正好等于 1/0.5 s。',
        '直接算是每格 N 次乘法，共 N² = 1 048 576 次。', 'FFT 是 (N/2)·log_2 N = 512 × 10 = 5120 次，约少 205 倍。'],
      end: '检验：最高能看到一半采样率，即 1024 Hz；从 0 到 1024 Hz 共 513 个互不重复的格子，其余是镜像。' },
    mis: [
      ['DFT 和 FFT 是两种变换', ['FFT 只是计算 DFT 的算法，结果相同。', '它们算出的结果完全一样，FFT 只是算得快。']],
      ['补很多零就能分得更细', ['补零只是在同一条连续曲线上取更密的点。分开两个靠近的频率，要靠更长的记录。', '后面填零不会多出信息。想分得细，只能记得更久。']],
      ['任何信号的傅里叶变换都能代 s = jω 得到', '只有拉普拉斯变换的收敛域含虚轴时成立。例如阶跃的虚轴上还缺一个冲激项。', 'hard']
    ],
    flow: [['同一个动作', '信号乘探针再求和', '拿箭头去对', '∫x e^{−st}dt'], ['不缩的箭头', 'σ = 0 就是傅里叶', '只转不缩', 's = jω'],
      ['一拍一跳', '离散序列用 Z', '每拍乘一次', 'Σ x[k]z^{−k}'], ['有限个点', '单位圆上取 N 处', '只量 N 个地方', 'X[m]'], ['快算', 'FFT 合并乘法', '少乘很多次', 'N²→(N/2)log_2 N']],
    refs: { cn: '信号与系统里三种变换分章讲，数字信号处理里讲 DFT 与 FFT。', de: '德国课程叫 Signale und Systeme，DFT 和 FFT 常放在 digitale Signalverarbeitung，泄漏叫 Leck-Effekt。',
      en: 'Signals and systems 讲三种变换；digital signal processing 讲 DFT、FFT、spectral leakage 和 frequency resolution。',
      diff: 'DFT 的 1/N 因子放在正变换还是反变换，各书不同；本课放在反变换。德文常把采样频率写 f_A，本课写 f_s。' },
    link: [['拉普拉斯回控制入门第 4 章：解方程、看过渡', '../控制入门/index.html#ch4'], ['傅里叶回第 10 章：波特图和谐波', '../控制入门/index.html#ch10'],
      ['Z 回第 16 章：递推和脉冲传递函数', '../控制入门/index.html#ch16'], ['单位圆和采样周期回第 17 章', '../控制入门/index.html#ch17']],
    key: [['三种变换是拿不同的箭头去对信号', 'w0'], ['挑工具只问两件事', 'w1'], ['DFT 的格距是 1 除以记录时长', 'w3']],
    sum: '信号乘一支箭头再求和：箭头不缩是傅里叶，会缩是拉普拉斯，一拍一跳是 Z，只挑 N 种就是 DFT。所以主课每一章用哪种，看信号连续还是离散、看过渡还是看频率。',
    sumS: '三种变换是同一个动作。连续还是一串数，看过渡还是看频率，这两问决定拿哪种箭头。',
    cheat: [['X(s) = ∫x e^{−st}dt', '连续信号的过渡过程'], ['X(jω)', '虚轴上的频率响应'], ['X(z) = Σ x[k]z^{−k}', '离散递推与稳定'], ['X[m] = Σ x[k]e^{−j2πmk/N}', '有限读数的频谱'], ['Δf = f_s/N', '格距，等于 1/记录时长'], ['(N/2)·log_2 N', 'FFT 的复数乘法次数']],
    quiz: [
      quiz('采样率 8 Hz，记录 32 个点。频率格距是多少？', ['0.25 Hz', '4 Hz', '0.5 Hz'], 0, '8 除以 32。'),
      quiz(['8 Hz 采样的 8 个点里装了 2.5 Hz 的余弦，频谱会怎样？', '记录里装不下整数圈时，那些格子会怎样？'], ['只有两根线', '摊到每一格', '全部为零'], 1, ['记录里不是整数个周期，发生泄漏。', '每一格都分到一点，这叫泄漏。']),
      quiz(['带初值的电机方程，想求起步过程，用哪种？', '想看电机开机那一段怎样爬上去，用哪种？'], ['傅里叶变换', '拉普拉斯变换', 'DFT'], 1, ['过渡过程和初值是拉普拉斯的长处。', '看起步那一段，用拉普拉斯。']),
      { ...quiz('FFT 和直接算 DFT 相比？', ['结果相同，乘法少', '结果更精确但更慢', '只给一半频率'], 0, 'FFT 是算法，不是另一种变换。'), hard: true }
    ]
  });
})();
