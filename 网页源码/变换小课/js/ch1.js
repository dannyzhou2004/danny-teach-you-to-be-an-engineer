(() => {
  const { values, stat, quiz, step, line3 } = TL;
  const rad = d => d * Math.PI / 180, deg = a => a * 180 / Math.PI;
  const tidy = v => Math.round(v * 10) / 10 || 0;
  const mag = z => Cx.abs(z);
  const bounds = (pts, minHalf = 1.5, pad = 1.15) => {
    const xs = pts.map(p => p.re), ys = pts.map(p => p.im);
    const cx = (Math.max(0, ...xs) + Math.min(0, ...xs)) / 2, cy = (Math.max(0, ...ys) + Math.min(0, ...ys)) / 2;
    const half = Math.max(minHalf, (Math.max(0, ...xs) - Math.min(0, ...xs)) / 2 * pad, (Math.max(0, ...ys) - Math.min(0, ...ys)) / 2 * pad);
    return { xr: [cx - half, cx + half], yr: [cy - half, cy + half] };
  };
  const flag = [[1, 0], [1, 3], [3, 2.4], [1, 1.8], [1, 0]].map(([x, y]) => Cx.c(x, y));

  /* 加粗的 3D 箭头：圆柱加圆锥，自带的箭头线太细。set(from, to) */
  function rod(W, color, r = 0.032) {
    const T = W.T, g = W.add(new T.Group()), up = new T.Vector3(0, 1, 0), d = new T.Vector3();
    const stem = W.add(new T.Mesh(new T.CylinderGeometry(r, r, 1, 10), W.mat(color)), g), head = W.add(new T.Mesh(new T.ConeGeometry(r * 2.8, r * 7, 14), W.mat(color)), g);
    return {
      set(from, to) {
        d.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]); const len = d.length(); g.visible = len > 0.04;
        if (!g.visible) return;
        d.multiplyScalar(1 / len); const tip = Math.min(r * 7, len * 0.45), body = len - tip;
        stem.scale.y = body; stem.position.set(0, body / 2, 0); head.scale.y = tip / (r * 7); head.position.set(0, body + tip / 2, 0);
        g.position.set(...from); g.quaternion.setFromUnitVectors(up, d);
      },
      show(on) { g.visible = !!on; }
    };
  }

  const tall = w => w < 470 ? 300 : 390;

  const uses = {
    mul: ['复数乘除', '只记横竖两个数，乘法看起来像一堆交叉项。', '换成长度和角度，一眼看出结果转了多少、放大了多少。', ['照片软件里把图片转 90°，每个像素点都做同一次乘法。', '正弦信号连过两级放大器，倍数相乘，相位相加。']],
    euler: ['欧拉公式', '指数和正弦原本是两套东西，算起来各走各的。', '把旋转写成一个指数，求导、相乘都只需改指数。', ['看摩天轮座舱绕圈，读它的高度和前后位置。', '变频器里三相电压就按相差 120° 的旋转箭头合成。']],
    freq: ['正反两支箭头', '量得到的读数是实数，而单支旋转箭头带虚部。', '用一对反向箭头拼出正弦，频率分析就有了统一写法。', ['手机听到单音，示波器上只看到上下起伏的一条波。', '振动传感器的频谱在正负频率两侧对称出现。']],
    roots: ['单位根', '不同频率为什么可以分开，先要知道等分的箭头会抵光。', '判断一组采样加起来是剩下还是抵消。', ['把圆桌均分给五个人，五个方向的拉力互相抵消。', '三相电机的三支相量之和为零，省去一根回线。']]
  };

  M3D.story('bh1-spin', {
    title: '朝正侧面走，为什么只转不变长', cam: { th: 0.5, ph: 0.24 },
    steps: [
      step('一支箭头和它的侧向速度', '速度总和箭头垂直，长度会变吗？',
        '箭头尖在 z，速度取 jz，也就是把 z 逆时针转 90°。速度和位置永远垂直，没有沿箭头方向的分量。所以长度不变，只改变角度。',
        '紫箭头是位置。金箭头是它此刻往哪走，永远朝侧面。往侧面走不会把它拉长。',
        '速度朝侧面，就只转不伸。', uses.euler,
        { g: quiz('站在箭头尖上，一直朝箭头的正侧面走。离原点的距离会怎样？', ['保持不变', '越来越远', '越来越近'], 0, '沿箭头方向的速度分量是零，距离就不变。'), cam: { th: 0.2, ph: 0.12 }, note: '图里的箭头每秒转约 34°。' }),
      step('走过的路是一个圆', '一直这样走，留下什么形状？',
        '长度不变、只改变角度，轨迹就是以原点为圆心的单位圆。速度大小等于长度 1，所以走过的弧长数值上等于转过的弧度。走到弧度 θ 时的位置记作 e^{jθ}。',
        '箭头尖留下一个圆。走过的弧有多长，箭头就转了多少弧度。走完一圈，弧长正好是 2π。',
        '匀速朝侧面走，得到单位圆。', uses.euler, { cam: { th: 0.2, ph: 0.12 } }),
      step('沿时间往后拉出螺旋', '同一个圆，为什么随时间看是条螺旋？',
        '让角度 θ = ωt，时间轴朝画面深处。当前的箭头在最前面，过去的位置留在后面，连成一条等半径的螺旋。半径仍是 1。',
        '时间往后退，圆就拉成了螺旋。最靠前的是现在，越靠后越早。螺旋一圈一样粗。',
        '圆加上时间就是螺旋。', uses.euler, { cam: { th: 0.72, ph: 0.3 }, note: '时间只画最近两圈。' }),
      step('反着转的另一支', '再放一支转向相反的箭头，会怎样？',
        '绿箭头是 e^{−jθ}。它与紫箭头长度相同、角度相反，竖直分量一正一负。在频率的写法里，它叫作负频率。',
        '绿箭头反着转。紫箭头往上，它就往下。离横轴一样远，左右位置完全一样。',
        '负频率就是反着转的那支。', uses.freq, { cam: { th: 0.72, ph: 0.3 } }),
      step('两支相加只剩左右摆', '两支加起来，为什么没有上下分量？',
        '两支相加，虚部抵消，实部变为两倍。取一半就是 cos θ。同样把两支相减再除以 2j，得到 sin θ。',
        '上下两份正好抵掉，剩下左右来回。红箭头是两支之和的一半。它的轨迹就是一条正弦波。',
        '正弦是一对反向旋转的箭头。', uses.freq, { cam: { th: 0.55, ph: 0.62 } })
    ],
    build(W) {
      const C = [0, 1.7, 0], R = 1.25, KZ = 0.26, w = 0.9, span = 4 * Math.PI / w;
      const axes = [line3(W, 0x8e9bb0, 2), line3(W, 0x8e9bb0, 2)], timeAxis = line3(W, 0x8e9bb0, 2);
      const circle = line3(W, 0x62a9ff, 181), helix = line3(W, 0xa489ef, 401), mate = line3(W, 0x63d5af, 401), wave = line3(W, 0xff6b6b, 401);
      const gA = line3(W, 0xa489ef, 2), gB = line3(W, 0x63d5af, 2), right = line3(W, 0x9ca9bb, 3);
      const a = rod(W, 0xa489ef), v = rod(W, 0xffc857, 0.028), b = rod(W, 0x63d5af), s = rod(W, 0xff6b6b, 0.04);
      axes[0].draw([[-1.75, C[1], 0], [1.75, C[1], 0]]);
      axes[1].draw([[0, C[1] - 1.55, 0], [0, C[1] + 1.55, 0]]);
      let index = 0, time = 0;
      const at = (angle, z = 0) => [R * Math.cos(angle), C[1] + R * Math.sin(angle), z];
      function paint() {
        const slow = index === 0 ? 0.6 : w, angle = slow * time, tip = at(angle);
        a.set(C, tip);
        const vel = [-Math.sin(angle) * 0.75, Math.cos(angle) * 0.75, 0];
        v.set(tip, [tip[0] + vel[0], tip[1] + vel[1], 0]);
        if (index >= 3) v.show(false);
        const kz = KZ * (index === 2 ? Math.min(1, time / 2.5) : 1);
        const k = 0.16, u = [Math.cos(angle), Math.sin(angle)], n = [-Math.sin(angle), Math.cos(angle)];
        right.draw([[tip[0] - u[0] * k, tip[1] - u[1] * k, 0], [tip[0] - u[0] * k + n[0] * k, tip[1] - u[1] * k + n[1] * k, 0], [tip[0] + n[0] * k, tip[1] + n[1] * k, 0]]);
        right.show(index === 0);
        circle.show(index >= 1);
        if (index >= 1) circle.draw(values(Math.min(2 * Math.PI, index === 1 ? angle : 2 * Math.PI), p => p, 160).map(p => at(p[1])));
        const from = time - span;
        const trail = f => values(time, f, 300, from).map(p => p[1]);
        helix.show(index >= 2);
        timeAxis.show(index >= 2);
        if (index >= 2) helix.draw(trail(x => at(w * x, -(time - x) * kz)));
        mate.show(index >= 3);
        b.show(index >= 3);
        if (index >= 3) {
          mate.draw(trail(x => at(-w * x, -(time - x) * kz)));
          b.set(C, at(-angle));
        }
        const sum = [R * Math.cos(angle), C[1], 0];
        s.show(index >= 4);
        wave.show(index >= 4);
        gA.show(index >= 4);
        gB.show(index >= 4);
        if (index >= 4) {
          s.set(C, sum);
          wave.draw(trail(x => [R * Math.cos(w * x), C[1], -(time - x) * kz]));
          gA.draw([tip, sum]);
          gB.draw([at(-angle), sum]);
        }
        W.label('now', '箭头', [tip[0] * 1.02, tip[1] + 0.22, 0]);
        if (index < 3) W.label('vel', '侧向速度', [tip[0] + vel[0], tip[1] + vel[1], 0], 'volt');
        W.hud(M3D.rows([['转过的角', U.f(angle, 2, 'rad')], ['长度', U.f(1, 2)], ['左右位置', U.f(Math.cos(angle), 2)], ['上下位置', U.f(Math.sin(angle), 2)]]));
      }
      return {
        step(i) {
          index = i; time = 0;
          W.extent = i < 2 ? [[-2, 2], [0.1, 3.4], [-0.3, 0.3]] : [[-2, 2], [0.1, 3.4], [-3.8, 0.4]];
          timeAxis.draw([[0, C[1], 0], [0, C[1], -3.7]]);
          W.label('re', '实轴', [1.95, C[1], 0], 'dim');
          W.label('im', '虚轴', [0, C[1] + 1.75, 0], 'dim');
          if (i === 1) W.label('path', '走过的路', [-1.1, C[1] + 1.05, 0], 'blue');
          if (i >= 2) W.label('tm', '越往里越早', [0, C[1] - 0.3, -3.4], 'dim');
          if (i === 3) W.label('mate', '反着转', [0.5, C[1] - 1.5, 0], 'cur');
          if (i === 4) W.label('sum', '和的一半', [0.55, C[1] - 0.3, 0], 'red');
          paint();
        },
        update(dt) { if (dt > 0) { time += dt; paint(); } }
      };
    }
  });

  Course.chapter({
    id: 'ch1', n: 1, lite: true, t: '会转的数', de: 'Zeiger, die sich drehen', s: '乘法怎样让箭头转和伸',
    h: '复数是一支箭头，乘法让它转和伸',
    lede: ['主课第 3 章已经把复数画成箭头。这一章问两件事：两个复数相乘为什么一定是“转和伸”，欧拉公式 e^{jθ} = cos θ + j sin θ 又从哪里来。最后把正弦拆成两支反向转的箭头。', '复数就是一支箭头。乘一个数，箭头就转一下、伸一下。再拿两支反着转的箭头，就能拼出一条波。'],
    open: {
      q: '站在 (1, 0)，每次都朝自己箭头的正侧面走一小步。步子越来越小，最后会走成什么形状？',
      o: ['越走越远的一条直线', '一个绕原点的圆', '越绕越大的螺旋'], a: 1,
      ans: ['步子方向总与箭头垂直，长度的变化是二阶小量。分 n 步走完角度 θ，长度是 (1 + (θ/n)²)^{n/2}，n 增大时趋于 1，轨迹趋于单位圆，走到 θ 处的位置就是 e^{jθ}。所以主课第 3 章把 e^{st} 拆成包络乘旋转，旋转那一半就是这个圆。', '一个圆。朝正侧面走一小步，离原点几乎不变远。走半圈，分 1 步走会跑到 3.3 那么远；分 1000 步，只到 1.005。'],
      can: ['两个复数相乘，长度和角度怎样变？', 'e^{jθ} 为什么长度总是 1？', '一条正弦波里藏着哪两支箭头？']
    },
    kp: ['乘法是转和伸', '欧拉公式从哪来', '正弦是两支箭头的和', '整数次幂与单位根'],
    pre: [['控制入门：复数和 s', '../控制入门/index.html#ch3']],
    story: 'bh1-spin',
    intu: {
      p: [['把一个数乘以 w，等于对整个复平面做同一件事：绕原点转 arg w，再放大 |w| 倍。除以 w 就反着转，再除以 |w|。这个性质是后面所有“变换”的基础。', '乘一个数，就是把整张图一起转一下、伸一下。除以它，就反着转、再缩回去。'],
        ['欧拉公式不需要当作天外来物。“速度等于 j 乘位置”要求只转不伸，这样走出来的位置就是 e^{jθ}。下面的交互图用有限步走给你看。', '为什么朝侧面走会走出圆？因为侧面这一步不往外也不往里，只改方向。圆上转过角度 θ 的那一点，写作 e^{jθ}。']],
      why3: uses.mul
    },
    eq: [['z = r e^{jθ}', 'r = |z| 是长度，θ = arg z 是角度。z ≠ 0 时角度才有定义，相差整圈算同一个方向。'],
      ['z_1·z_2 = r_{1}r_{2} e^{j(θ_1+θ_2)}', '长度相乘，角度相加。'],
      ['z_1/z_2 = (r_1/r_2) e^{j(θ_1−θ_2)}', '要求 z_2 ≠ 0。'],
      ['e^{jθ} = cos θ + j sin θ', 'θ 用弧度。长度恒为 1。'],
      ['cos θ = (e^{jθ}+e^{−jθ})/2', '两支反向箭头的平均。'],
      ['sin θ = (e^{jθ}−e^{−jθ})/(2j)', '分母的 2j 先把两支各转 90°。'],
      ['Σ e^{2πjk/n} = 0', 'n ≥ 2，k 从 0 到 n − 1。']],
    ana: { p: ['一支会转、会伸缩的箭头。乘一个数，就是让它再转一下、再伸一下。'], rows: [['长度 |z|', '箭头多长'], ['角度 arg z', '箭头指向'], ['乘 j', '逆时针转四分之一圈'], ['负频率', '反着转的箭头']] },
    w: [
      { title: '拖第二个数，整面小旗一起转和伸', lite: { stat: ['结果长度', '结果角度'], chip: ['mul'] }, ui: 'chips / plot + stats',
        how: ['灰色小旗是原图，蓝色是把旗上每一点都乘以 w 的结果。拖红点 w（也可以点图后用方向键），再拖金点 z，对照两种算法给出的 z·w。', '拖红点 w。整面小旗一起转、一起变大变小。金箭头也一样，蓝箭头就是它转完、伸完的样子。'],
        after: ['两个读数给出同一个结果：一个按坐标展开，一个按长度和角度合成。', '一开始 w 长 1.41、朝 45°。所以金箭头从长 5 变成 7.07，多转了 45°。'],
        guess: { q: 'w = j（长度 1、角度 90°）时，小旗会怎样？', o: ['整面旗逆时针转 90°，大小不变', '旗只往上平移', '旗只被纵向拉长'], a: 0, why: 'j 的长度是 1、角度是 90°，乘它就是整张图一起逆时针转 90°。' },
        try: [['把 w 拖到 (0, 1)，再拖到 (−1, 0)。', '第一次旗逆时针转 90°；第二次转 180°，旗倒过来。大小都没变。'], ['切到“除以 w”，把 z 拖到 (2, 1)，w 拖到 (1, −1)。', '结果是 0.5 + j1.5。角度加 45°，长度除以 1.41。']],
        why3: uses.mul,
        init(ui) {
          let z = Cx.c(3, 4), w = Cx.c(1, 1), mode = 'mul';
          const result = () => mode === 'mul' ? Cx.mul(z, w) : Cx.div(z, w);
          const view = Fig.plane(ui.plot, () => {
            const moved = flag.map(p => mode === 'mul' ? Cx.mul(p, w) : Cx.div(p, w)), r = result();
            return {
              xr: [-6, 6], yr: [-3, 8], xlabel: '实部', ylabel: '虚部',
              curves: [{ pts: flag, color: 'mut', width: 2 }, { pts: moved, color: 'blue', width: 2.4 }],
              arrows: [{ to: z, color: 'gold' }, { to: w, color: 'red' }, { to: r, color: 'blue' }],
              marks: [{ re: z.re, im: z.im, kind: '.', color: 'gold', key: 'z', label: 'z', dy: 14 }, { re: w.re, im: w.im, kind: '.', color: 'red', key: 'w', label: 'w', dy: -14 }, { re: r.re, im: r.im, kind: '.', color: 'blue', label: mode === 'mul' ? 'z·w' : 'z/w' }]
            };
          }, (key, p) => {
            if (key === 'z') z = Cx.c(tidy(p.re), tidy(p.im));
            else {
              let q = Cx.c(tidy(p.re), tidy(p.im)); const m = mag(q);
              if (m < 0.3) q = m ? Cx.scale(q, 0.3 / m) : Cx.c(0.3); else if (m > 2.5) q = Cx.scale(q, 2.5 / m);
              w = q;
            }
            show();
          }, tall);
          U.chips(ui.chips, [{ k: 'mul', label: '乘以 w' }, { k: 'div', label: '除以 w' }], k => { mode = k; view.redraw(); show(); }, 'mul');
          function show() {
            const a = result(), r = mode === 'mul' ? mag(z) * mag(w) : mag(z) / mag(w), t = mode === 'mul' ? Cx.arg(z) + Cx.arg(w) : Cx.arg(z) - Cx.arg(w), b = Cx.polar(r, t);
            U.stats(ui.stats, [stat('z', Cx.f(z, 2)), stat('w', Cx.f(w, 2)), stat('按坐标算', Cx.f(a, 2)), stat('按长度和角度算', Cx.f(b, 2)), stat('结果长度', r, 2), stat('结果角度', mag(a) > 1e-9 ? deg(Cx.arg(a)) : 0, 1, '°')]);
          }
          show();
        }
      },
      { title: '朝正侧面一步步走', lite: { ctl: [], stat: ['终点离原点'], chip: ['1', '10', '1000'] }, ui: 'chips / ctls / plot + stats',
        how: ['把角度 θ 分成 n 小步，每一步乘上 (1 + jθ/n)，也就是往当前箭头的正侧面走。折线的终点趋向 e^{jθ}，长度趋向 1。', '从起点走半圈，每一步都朝正侧面。点三个按钮，看步数越多，蓝线越贴着金色的圆。'],
        after: '金色虚线是单位圆，红点是目标 e^{jθ}，蓝点是走出来的终点。',
        guess: { q: '把半圈（θ = π）分成 1000 步走完，终点离原点多远？', o: ['约 1.005', '约 3.3', '恰好 0'], a: 0, why: ['每步只把长度放大 √(1 + (θ/n)²) 倍。n 很大时累积起来几乎不变。', '步子小了，每一步几乎都不往外走。分 10 步还会走到 1.6，分 1000 步就只差 0.005。'] },
        try: [['θ 保持 π，依次点 1 步、10 步、100 步、1000 步。', '终点离原点约 3.30、1.60、1.05、1.005，越来越靠近 −1。']],
        why3: uses.euler,
        init(ui) {
          const s = U.controls(ui.ctls, ui.id, [{ k: 'th', label: '角度 θ（弧度）', min: 0, max: 6.28, step: 0.01, v: 3.14, fmt: v => U.f(v, 2) }, { k: 'n', label: '步数 n', min: 1, max: 1000, step: 1, log: true, v: 10 }], refresh);
          const walk = () => {
            const th = Math.abs(s.th - 3.14) < 0.006 ? Math.PI : s.th, pts = [Cx.c(1)], f = Cx.c(1, th / s.n);
            for (let i = 0; i < s.n; i++) pts.push(Cx.mul(pts.at(-1), f));
            return { th, pts };
          };
          const view = Fig.plane(ui.plot, () => {
            const { th, pts } = walk(), end = pts.at(-1), exact = Cx.polar(1, th);
            return {
              ...bounds([...pts, Cx.c(-1, -1), Cx.c(1, 1)], 1.6), xlabel: '实部', ylabel: '虚部',
              curves: [{ pts: Cx.circle(Cx.c(0), 1, 120), color: 'gold', dash: [5, 4], width: 1.5 }, { pts, color: 'blue', width: 2 }, ...(pts.length < 40 ? [{ pts, color: 'blue', dots: true, width: 2 }] : [])],
              marks: [{ re: 1, im: 0, kind: '.', color: 'mut', label: '起点' }, { re: exact.re, im: exact.im, kind: '.', color: 'red', label: '目标', dy: 14 }, { re: end.re, im: end.im, kind: '.', color: 'blue', label: '终点' }]
            };
          }, null, tall);
          U.chips(ui.chips, [1, 2, 10, 100, 1000].map(n => ({ k: String(n), label: $t`${n} 步` })), k => { s.set({ n: +k }); }, '10');
          function refresh() {
            view.redraw();
            const { th, pts } = walk(), end = pts.at(-1);
            ui.chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === s.n));
            U.stats(ui.stats, [stat('终点', Cx.f(end, 3)), stat('终点离原点', mag(end), 3), stat('目标 cos θ + j sin θ', Cx.f(Cx.polar(1, th), 3)), stat('终点到目标', mag(Cx.sub(end, Cx.polar(1, th))), 3)]);
          }
          refresh();
        }
      },
      { title: '一项一项接箭头', only: 'hard', ui: 'chips / ctls / plot + stats',
        how: '级数 e^{jθ} = Σ (jθ)^k/k!。偶数项是实数，合成 cos θ；奇数项带 j，合成 sin θ。蓝箭头是偶数项，金箭头是奇数项。',
        after: '接到第 10 项（k = 10）时，θ = π 的和是 −1.0018 + j0.0069。',
        guess: { q: '第 3 支箭头（k = 2）指向哪边？', o: ['向左', '向上', '向右'], a: 0, why: 'j² = −1，所以 (jθ)²/2 是一个负实数。' },
        try: [['把项数一格一格往上拖，θ 保持 π。', '和在 −1 附近绕着靠近，每支箭头都比前面的短（从第 5 支起）。']],
        why3: uses.euler,
        init(ui, api) {
          let playing = false, hold = 0;
          const s = U.controls(ui.ctls, ui.id, [{ k: 'N', label: '接到第几项 k', min: 0, max: 12, step: 1, v: 2 }, { k: 'th', label: '角度 θ（弧度）', min: 0.2, max: 3.14, step: 0.02, v: 3.14, fmt: v => U.f(v, 2) }], refresh);
          const terms = () => {
            const th = s.th > 3.13 ? Math.PI : s.th, list = [Cx.c(1)];
            for (let k = 1; k <= 12; k++) list.push(Cx.mul(list.at(-1), Cx.c(0, th / k)));
            return { th, list };
          };
          const chain = () => {
            const { th, list } = terms(), sums = [Cx.c(0)];
            for (let k = 0; k <= s.N; k++) sums.push(Cx.add(sums.at(-1), list[k]));
            return { th, list, sums };
          };
          const view = Fig.plane(ui.plot, () => {
            const { th, sums } = chain(), exact = Cx.polar(1, th);
            const all = terms().list.reduce((acc, t) => { acc.push(Cx.add(acc.at(-1), t)); return acc; }, [Cx.c(0)]);
            return {
              ...bounds(all, 1.6), xlabel: '实部', ylabel: '虚部',
              curves: [{ pts: Cx.circle(Cx.c(0), 1, 120), color: 'mut', dash: [3, 4], width: 1.2 }],
              arrows: sums.slice(1).map((p, k) => ({ from: sums[k], to: p, color: k % 2 ? 'gold' : 'blue', width: 2 })),
              marks: [{ re: exact.re, im: exact.im, kind: '.', color: 'red', label: '目标', dy: 14 }, { re: sums.at(-1).re, im: sums.at(-1).im, kind: '.', color: 'ink', label: '当前和' }]
            };
          }, null, tall);
          function refresh() {
            view.redraw();
            const { th, sums } = chain();
            U.stats(ui.stats, [{ l: $t`前 ${s.N + 1} 支箭头之和`, v: Cx.f(sums.at(-1), 4), k: '和' }, stat('目标', Cx.f(Cx.polar(1, th), 4)), stat('还差', mag(Cx.sub(sums.at(-1), Cx.polar(1, th))), 4)]);
          }
          U.chips(ui.chips, [{ k: 'play', label: '一支一支接' }, { k: 'stop', label: '停' }], k => { playing = k === 'play'; if (playing) { s.set({ N: 0 }); hold = 0; } });
          api.anim(dt => { if (!playing || dt <= 0) return; hold += dt; if (hold < 0.7) return; hold = 0; if (s.N >= 12) { playing = false; return; } s.set({ N: s.N + 1 }); });
          refresh();
        }
      },
      { title: '两支反向的箭头拼出 cos 和 sin', only: 'hard', ui: 'chips / chips2 / ctls / plot + plot2 / stats',
        how: '上排选要拼的函数。蓝箭头按正方向转，金箭头反着转，两支首尾相接。和永远落在实轴上，读出来就是实数。',
        after: '左图是两支箭头，右图是和随角度画出的波形。拼 sin 时，两支都先转过 90°，这就是分母里的 j。',
        guess: { q: '反着转的那支箭头，角频率写成什么？', o: ['−ω', 'ω 的一半', '它没有角频率'], a: 0, why: '转向相反，角度随时间减少，角频率带负号。' },
        try: [['把角度拖到 90°，分别看 cos 和 sin。', 'cos 这时两支一上一下，和为 0；sin 这时两支同向，和为 1。']],
        why3: uses.freq,
        init(ui, api) {
          let kind = 'cos', playing = false;
          const s = U.controls(ui.ctls, ui.id, [{ k: 'th', label: '角度 θ', min: 0, max: 360, step: 1, v: 40, fmt: v => v + '°' }], refresh);
          const pair = () => {
            const t = rad(s.th);
            if (kind === 'cos') return [Cx.scale(Cx.polar(1, t), 0.5), Cx.scale(Cx.polar(1, -t), 0.5)];
            const d = Cx.c(0, 2);
            return [Cx.div(Cx.polar(1, t), d), Cx.scale(Cx.div(Cx.polar(1, -t), d), -1)];
          };
          const left = Fig.plane(ui.plot, () => {
            const [p, q] = pair(), sum = Cx.add(p, q);
            return {
              xr: [-1.35, 1.35], yr: [-1.1, 1.1], xlabel: '实部', ylabel: '虚部',
              curves: [{ pts: Cx.circle(Cx.c(0), 0.5, 90), color: 'mut', dash: [3, 4], width: 1.2 }],
              arrows: [{ to: p, color: 'blue', label: '+ω' }, { from: p, to: sum, color: 'gold', label: '−ω', dy: 14 }],
              marks: [{ re: sum.re, im: sum.im, kind: '.', color: 'red', label: '和', dy: -14 }]
            };
          });
          const right = Ctl.plot(ui.plot2, () => {
            const f = kind === 'cos' ? Math.cos : Math.sin;
            return { xr: [0, 360], yr: [-1.25, 1.25], xlabel: 'θ / °', xticks: [0, 90, 180, 270, 360], traces: [{ points: values(360, t => f(rad(t)), 180) }], marks: [{ x: s.th, y: Cx.add(...pair()).re, color: 'red' }] };
          }, 260);
          function refresh() {
            left.redraw(); right.redraw();
            const [p, q] = pair(), sum = Cx.add(p, q), t = rad(s.th);
            U.stats(ui.stats, [stat('两支相加', Cx.f(sum, 3)), stat(kind === 'cos' ? '直接算 cos θ' : '直接算 sin θ', kind === 'cos' ? Math.cos(t) : Math.sin(t), 3)]);
          }
          U.chips(ui.chips, [{ k: 'cos', label: '拼 cos θ' }, { k: 'sin', label: '拼 sin θ' }], k => { kind = k; refresh(); }, 'cos');
          U.chips(ui.chips2, [{ k: 'run', label: '转起来' }, { k: 'stop', label: '停' }], k => { playing = k === 'run'; }, 'stop');
          let carry = 0;
          api.anim(dt => { if (!playing || dt <= 0) return; carry += 45 * dt; const n = Math.floor(carry); if (!n) return; carry -= n; s.set({ th: (s.th + n) % 360 }); });
          refresh();
        }
      },
      { title: '等分箭头加起来，为什么是零', only: 'hard', ui: 'chips / ctls / plot + stats',
        how: '把圆周分成 n 等份，取 n 支单位箭头首尾相接。参数 m 决定每一支比上一支多转几格。m 不是 n 的整数倍时，和为 0。另一档看 (1 + j) 连乘。',
        after: '第 8 章会用到：不同频率的采样互相抵消，一个频率才能单独读出来。',
        guess: { q: '圆周五等分的 5 支箭头加起来是多少？', o: ['0', '5', '1'], a: 0, why: '首尾相接正好围成一个正五边形，回到起点。' },
        try: [['取 n = 6，依次让 m = 1、2、6。', 'm = 1、2 时和为 0；m = 6 时六支全指向右，和为 6。'], ['切到“(1 + j) 连乘”，把次数拖到 8。', '长度 16，角度正好转满一圈，所以 (1 + j)^8 = 16。']],
        why3: uses.roots,
        init(ui) {
          let kind = 'root', s;
          const view = Fig.plane(ui.plot, () => {
            if (kind === 'root') {
              const list = Array.from({ length: s.n }, (_, k) => Cx.polar(1, 2 * Math.PI * s.m * k / s.n)), sums = [Cx.c(0)];
              list.forEach(z => sums.push(Cx.add(sums.at(-1), z)));
              return {
                ...bounds(sums.concat(list, [Cx.c(-1, -1)]), 1.6), xlabel: '实部', ylabel: '虚部',
                curves: [{ pts: Cx.circle(Cx.c(0), 1, 120), color: 'mut', dash: [3, 4], width: 1.2 }],
                arrows: list.map(z => ({ to: z, color: 'mut', width: 1.4 })).concat(sums.slice(1).map((p, k) => ({ from: sums[k], to: p, color: 'blue', width: 2.2 }))),
                marks: [{ re: sums.at(-1).re, im: sums.at(-1).im, kind: '.', color: 'red', label: '和' }]
              };
            }
            const list = Array.from({ length: s.k + 1 }, (_, k) => Cx.pow(Cx.c(1, 1), k));
            return {
              ...bounds(list, 2), xlabel: '实部', ylabel: '虚部',
              curves: [{ pts: list, color: 'mut', dash: [3, 4], width: 1.4 }],
              arrows: list.map((z, k) => ({ to: z, color: k === s.k ? 'red' : 'blue', width: k === s.k ? 2.4 : 1.4 })),
              marks: [{ re: list.at(-1).re, im: list.at(-1).im, kind: '.', color: 'red', label: $t`第 ${s.k} 次` }]
            };
          }, null, tall);
          function make() {
            s = U.controls(ui.ctls, ui.id, kind === 'root'
              ? [{ k: 'n', label: '等分数 n', min: 2, max: 12, step: 1, v: 6 }, { k: 'm', label: '每支多转 m 格', min: 0, max: 12, step: 1, v: 1 }]
              : [{ k: 'k', label: '连乘次数', min: 0, max: 8, step: 1, v: 8 }], refresh);
            refresh();
          }
          function refresh() {
            view.redraw();
            if (kind === 'root') {
              const sum = Array.from({ length: s.n }, (_, k) => Cx.polar(1, 2 * Math.PI * s.m * k / s.n)).reduce(Cx.add, Cx.c(0));
              U.stats(ui.stats, [stat('和的长度', mag(sum), 2), stat('m 除以 n 的余数', s.m % s.n, 0), { l: '和', v: s.m % s.n === 0 ? $t`${s.n}（全指向同一方向）` : $t('抵消为 0') }]);
            } else {
              const z = Cx.pow(Cx.c(1, 1), s.k);
              U.stats(ui.stats, [stat('长度', mag(z), 3), stat('角度（未折回）', 45 * s.k, 0, '°'), stat('结果', Cx.f(z, 2))]);
            }
          }
          U.chips(ui.chips, [{ k: 'root', label: '单位根' }, { k: 'power', label: '(1 + j) 连乘' }], k => { kind = k; make(); }, 'root');
          make();
        }
      }
    ],
    derive: [
      ['① 从坐标到长度和角度：', '写 z_1 = r_1(cos α + j sin α)，z_2 = r_2(cos β + j sin β)。展开相乘，用 j² = −1 和三角函数的和角公式，实部是 r_{1}r_{2} cos(α + β)，虚部是 r_{1}r_{2} sin(α + β)。所以长度相乘，角度相加。'],
      ['② 欧拉公式（级数）：', 'e^x = 1 + x + x²/2! + x³/3! + … 对任何复数 x 都收敛。代入 x = jθ，按 j 的幂分组：<span class="f">e^{jθ} = (1 − θ²/2! + …) + j(θ − θ³/3! + …) = cos θ + j sin θ</span>'],
      ['③ 欧拉公式（速度）：', '令 z(θ) 满足 dz/dθ = jz，z(0) = 1。长度平方的导数是 2 Re(z̄ · jz) = 0，所以长度恒为 1；角度的变化率是 1，所以角度就是 θ。这条路线解释了开头的走法。'],
      ['④ 单位根之和：', '令 w = e^{2πj/n}。n ≥ 2 时 w ≠ 1，等比数列求和 <span class="f">1 + w + … + w^{n−1} = (1 − w^n)/(1 − w) = 0</span> 因为 w^n = 1。把每一项写成 m 倍角度，m 不是 n 的整数倍时仍然是 0。'],
      ['⑤ 为什么乘一个数不会把图形拉歪：', '设 w = a + jb。乘法把 1 送到 w，把 j 送到 jw，这两支箭头一样长，又互相垂直。其他点都是 1 和 j 的组合，所以整张方格仍是方格，只是转了、放大了。面积放大 a² + b² = |w|² 倍：w = 1 + j 时，面积 1.2 的小旗变成 2.4。一般的平面变换没有这条限制，可以只拉一个方向；第 2 章的“解析”说的就是每一点附近都守住这条限制。'],
      ['⑥ 侧着走，误差收得多快：', '分 n 步，长度是 (1 + (θ/n)²)^{n/2} ≈ 1 + θ²/(2n)，角度少走 θ³/(3n²)。θ = π、n = 100 时，长度实际是 1.0506，估算是 1.0493；角度只少 0.0010 rad。步数乘 10，长度误差约除以 10，角度误差约除以 100。所以步数不够时，先看出来的是“跑远了”，不是“方向偏了”。']],
    ex: {
      t: '用长度和角度算高次幂', stem: '算 (1 + j√3)^3。',
      fig(el) {
        const base = Cx.c(1, Math.sqrt(3)), list = [base, Cx.mul(base, base), Cx.pow(base, 3)];
        Fig.plane(el, () => ({ xr: [-9, 3], yr: [-2, 7], xlabel: '实部', ylabel: '虚部', arrows: list.map((z, i) => ({ to: z, color: i === 2 ? 'red' : 'blue' })), marks: list.map((z, i) => ({ re: z.re, im: z.im, kind: '.', color: i === 2 ? 'red' : 'blue', label: ['z', 'z²', 'z³'][i] })) }), null, 250);
      },
      sol: ['把 1 + j√3 换成长度和角度：长度是 √(1 + 3) = 2，角度是 atan(√3/1) = 60°。', '乘 3 次，长度是 2³ = 8，角度是 3 × 60° = 180°。', '180° 指向负实轴，结果是 −8。用坐标展开 (1 + j√3)² = −2 + j2√3，再乘一次也得 −8。']
    },
    mis: [['j 是个不存在的数，只是数学技巧', ['j 表示逆时针转 90°。连续两次就是转 180°，也就是乘 −1。', '乘 j 就是把箭头转四分之一圈。转两次，正好掉头。']],
      ['两个复数相乘，长度相加', ['长度相乘，角度相加。长度 2 和 3 的乘积长度是 6。', '长度是相乘，不是相加。2 倍接着 3 倍是 6 倍。']],
      ['θ 越大，e^{jθ} 也越大', '实数指数 e^{t} 才单调增长；纯虚数指数只转圈，长度恒为 1。', 'hard']],
    flow: [['相乘', '长度相乘，角度相加', '转一下、伸一下', 'z_1·z_2 = r_{1}r_{2}∠(θ_1+θ_2)'], ['侧向走', 'dz/dθ = jz，长度不变', '只转不变长', 'e^{jθ}'], ['一正一反', '合成实正弦', '上下抵掉，剩左右', 'cos θ'], ['等分相加', '单位根之和为零', '绕一圈全抵光', 'Σ = 0']],
    refs: {
      cn: '“复变函数与积分变换”课里的复数运算与欧拉公式；电路课里的相量。',
      de: 'Höhere Mathematik 或 Funktionentheorie：komplexe Zahlen、Eulersche Formel、Zeiger、Einheitswurzeln。电工课叫 Zeigerrechnung。',
      en: 'Engineering mathematics / complex analysis：complex numbers, Euler\'s formula, phasor, roots of unity.',
      diff: '虚数单位本课写 j，数学书写 i。极坐标在电气书里常写 r∠φ，数学书写 r e^{iφ}。德国电工书常给复数量加下划线。'
    },
    link: [['控制入门第 3 章：复数和 s', '../控制入门/index.html#ch3'], ['控制入门第 10 章：傅里叶与频率响应', '../控制入门/index.html#ch10']],
    key: [['相乘：长度相乘、角度相加', 'w0'], ['朝侧面走只转不伸，得到 e^{jθ}', 'w1'], ['正弦是一对反向旋转的箭头', 'w3']],
    sum: '复数乘法是整张平面的转和伸；e^{jθ} 是长度 1、角度 θ 的箭头；实正弦是一对反向旋转的箭头之和。',
    sumS: '乘一个数就是转一下、伸一下。一对反着转的箭头拼出一条波。',
    cheat: [['z_1·z_2 = r_{1}r_{2}∠(θ_1+θ_2)', '长度相乘，角度相加'], ['e^{jθ} = cos θ + j sin θ', '长度 1 的旋转'], ['cos θ = (e^{jθ}+e^{−jθ})/2', '两支反向箭头的平均'], ['sin θ = (e^{jθ}−e^{−jθ})/(2j)', '先各转 90° 再平均'], ['Σ e^{2πjk/n} = 0', 'n 等分箭头抵消']],
    quiz: [
      quiz('一支箭头乘以 j，再乘一次 j。它最后朝哪边？', ['正好掉头', '回到原来的方向', '转了四分之一圈'], 0, '乘一次 j 转 90°。两次是 180°，也就是乘 −1。'),
      quiz(['cos ωt 里的负频率那一项是什么？', '一条波由两支箭头拼成。一支正着转，另一支呢？'], ['反着转的箭头', '一支不转的箭头', '一支变短的箭头'], 0, ['e^{−jωt} 角度随时间减少。', '两支一正一反，上下正好抵掉，只剩左右来回。']),
      { ...quiz('(3 + j4)(1 + j) 是多少？', ['−1 + j7', '3 + j4', '7 + j1'], 0, '展开：3 + j3 + j4 − 4 = −1 + j7。'), hard: true },
      { ...quiz('e^{jπ/2} 指向哪里？', ['正虚轴', '负实轴', '正实轴'], 0, 'π/2 弧度是 90°，长度是 1。'), hard: true },
      { ...quiz('圆周六等分的 6 支箭头之和是？', ['0', '6', '1'], 0, '首尾相接回到起点。'), hard: true },
      { ...quiz('整面小旗乘以 1 + j，面积变成原来的几倍？', ['2 倍', '1.41 倍', '4 倍'], 0, '每个方向都放大 |w| = 1.41 倍，面积放大 |w|² = 2 倍。'), hard: true }
    ]
  });
})();
