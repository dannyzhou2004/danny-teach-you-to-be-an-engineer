(() => {
  const { values, stat, quiz, step, line3, ball } = TL;
  const deg = a => a * 180 / Math.PI;
  const tidy = v => Math.round(v * 20) / 20 || 0;
  const G8 = Cx.ratio([8], [1, 2, 8]), G2 = Cx.ratio([1], [1, 2]);
  const tall = w => w < 470 ? 260 : 340;
  const finite = z => Number.isFinite(z.re) && Number.isFinite(z.im);
  /* 一条线搬过去以后，离极点太近的点断开，不连过去 */
  const pieces = (pts, f, limit) => {
    const out = [[]];
    pts.forEach(p => { const w = f(p); if (finite(w) && Cx.abs(w) < limit) out.at(-1).push(w); else if (out.at(-1).length) out.push([]); });
    return out.filter(s => s.length > 1);
  };
  const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

  const uses = {
    map: ['复变函数当成搬运', '一次只算一个点，看不出函数整体在做什么。', '把整张方格纸一起搬过去，一眼看出哪里拉长、哪里压扁。', ['手机全景照片把圆柱面摊成平面，直线会弯。', '仿真软件能把闭环传递函数的幅值画成整张平面上的地形。']],
    local: ['解析', '不知道函数在一点附近做什么，就不能放心地用线性近似。', '附近只有转和伸，频率响应才能读成倍数和相位。', ['地图放大到一个街区，看上去就是平的。', '运放在工作点附近用一个复数增益描述放大和相移。']],
    pole: ['极点和零点', '只看公式，看不出哪些 s 会让输出冲得很大。', '一眼找出放大最厉害和完全压住的位置。', ['乐器的共鸣点让某些音特别响。', '陷波滤波器把零点放在 50 Hz 附近，压掉电网干扰。']],
    terrain: ['极点决定整张地形', '要预测整条响应曲线，逐点计算太慢。', '知道极点在哪、各自系数多大，就知道整个函数。', ['几根帐篷杆撑起整块帆布的形状。', '驱动器工程师先找共振极点，再看各极点的系数。']]
  };

  M3D.story('bh2-tent', {
    title: '极点把地形顶起来', cam: { th: 0.55, ph: 0.62 },
    steps: [
      step('把 s 平面当成地面', '地面上的一个位置代表什么？',
        '横向是 σ，纵深是 ω，这就是 s 平面。下一步开始，地面上每一点的高度表示函数 |G(s)| 的大小。现在高度全是零。',
        '地面就是 s 平面，地上每一点是一个数 s。往后哪里地面高，就说明那个 s 喂进去，结果大。拖动画面转一圈看看。',
        '地面是 s，高度是倍数。', uses.map, { note: '地形在很高处会截平，免得挡住视野。' }),
      step('1/(s + 2) 顶起一根帐篷杆', '哪个地方高得出奇？',
        's = −2 处分母为零，|G| 趋向无穷，这就是极点。离它越远，高度越低，远处压向零。',
        's = −2 那一点分母是零，地面被顶得很高。越靠近它，分母越小，除出来的数越大；走远了，地面就塌回去。',
        '分母为零的地方是极点。', uses.pole, { g: quiz('哪里会被顶得最高？', ['s = −2 附近', 's = 0 附近', '离原点最远处'], 0, '那里分母接近零。') }),
      step('一对共轭极点', '两根杆放在哪里？',
        'G(s) = 8/(s² + 2s + 8) 的分母在 s = −1 ± j√7 处为零，两根杆关于横轴对称。虚部 ±2.646 对应振荡频率，实部 −1 对应衰减。',
        '这个函数描述一台会晃的电机，它有两根杆，上下对称。杆离横轴越远，晃得越快；越往左，晃动停得越快。',
        '实系数的复极点成对出现。', uses.pole, { ks: '离开横轴的杆，总是上下成对。' }),
      step('加一个零点', '零点对地形做什么？',
        '分子变成 8(s + 3)/3 后，s = −3 处函数为零，地面在那里降到底。极点位置没变。',
        '零点是把地面踩到底的地方：分子是零，结果就是零。两根杆还在原地。',
        '零点把函数压到零。', uses.pole, { cam: { th: 0.16, ph: 0.82 }, note: '这里的零点从很远处走过来，停在 s = −3。' }),
      step('沿虚轴切一刀', '切口上的曲线有什么用？',
        '把 σ > 0 的半边切掉，切口就是 |G(jω)|。把它平移出来，横轴是 ω，纵轴是倍数。这正是波特图的幅值曲线（主课第 10 章）。',
        '沿虚轴（jω）切一刀，露出来的边是一条曲线。它告诉你：快慢不同的正弦进去，各被放大几倍。',
        '虚轴上的切口就是幅频曲线。', uses.terrain, { cam: { th: 0.62, ph: 0.45 }, ks: '切口的高度就是放大几倍。', note: '波特图只取 ω ≥ 0 的一半，横轴通常按对数排。' })
    ],
    build(W) {
      const none = () => Cx.c(0);
      const tent = TL.tent(W, none, { re: [-4, 1.5], im: [-5, 5], cap: 3, sx: 0.8, sz: 0.4, sy: 0.65, y0: 0.1, n: [64, 84] });
      const lines = [];
      for (const s of [-4, -3, -2, -1, 0, 1]) lines.push({ line: line3(W, 0x8ea4c4, 81), pts: span(-5, 5, 80).map(w => [s, w]) });
      for (const w of [-4, -2, 0, 2, 4]) lines.push({ line: line3(W, 0x8ea4c4, 81), pts: span(-4, 1.5, 80).map(s => [s, w]) });
      const rods = [0, 1].map(() => W.add(new W.T.Mesh(new W.T.CylinderGeometry(0.035, 0.035, 2.35, 12), W.mat(0xff6b6b))));
      const ring = W.add(new W.T.Mesh(new W.T.TorusGeometry(0.19, 0.05, 8, 24), W.mat(0x63d5af)));
      ring.rotation.x = -Math.PI / 2;
      const cut = line3(W, 0xffc857, 201), base = line3(W, 0xffc857, 2);
      let index = 0, time = 0;
      /* k：从 0 长到 1 的生长进度 */
      const curve = () => {
        const k = Math.min(1, time / 1.6);
        if (index === 0) return none;
        if (index === 1) return s => Cx.scale(G2(s), k);
        if (index === 2) return s => Cx.scale(G8(s), k);
        /* 第 4 步：零点从很远处走过来，停在 −3 */
        const a = index === 3 ? k : 1;
        return s => Cx.mul(G8(s), Cx.add(Cx.c(1), Cx.scale(s, a / 3)));
      };
      const drape = () => {
        const top = index === 4 ? 0 : 1.5;
        lines.forEach(({ line, pts }) => line.draw(pts.filter(([a]) => a <= top + 1e-9).map(([a, w]) => tent.pos(a, w, 0.012))));
      };
      function paint() {
        tent.set(curve());
        tent.cut(index === 4 ? 0 : null);
        drape();
        const peaks = index === 1 ? [[-2, 0]] : index >= 2 ? [[-1, Math.sqrt(7)], [-1, -Math.sqrt(7)]] : [];
        rods.forEach((r, i) => {
          const p = peaks[i];
          r.visible = !!p && time > 0.2;
          if (p) { const q = tent.floor(p[0], p[1]); r.position.set(q[0], 0.1 + 1.175, q[2]); }
        });
        ring.visible = index >= 3;
        if (index >= 3) {
          const a = index === 3 ? Math.min(1, time / 1.6) : 1, pos = a > 0.02 ? Math.max(-4, -3 / a) : -4;
          ring.position.set(...tent.floor(pos, 0, 0.14));
        }
        const slide = Math.min(1, Math.max(0, (time - 0.8) / 1.6)) * 2.6;
        cut.show(index === 4); base.show(index === 4 && slide > 0.02);
        if (index === 4) {
          cut.draw(tent.slice(0, 200).map(p => [p[0] + slide, p[1], p[2]]));
          base.draw([[0.012 + slide, 0.1, 2], [0.012 + slide, 0.1, -2]]);
        }
        W.label('s', '实部 σ', tent.floor(index === 4 ? 0 : 1.5, 5, 0.1), 'dim');
        W.label('w', '虚部 ω', tent.floor(-4, 5, 0.1), 'dim');
        if (index === 1) W.label('p', '极点 −2', [tent.floor(-2, 0)[0], 2.55, 0], 'red');
        if (index >= 2 && index < 4) W.label('p', '极点', [tent.floor(-1, Math.sqrt(7))[0], 2.55, tent.floor(-1, Math.sqrt(7))[2]], 'red');
        if (index === 3) W.label('z', '零点', tent.floor(-3, 0, 0.35), 'cur');
        if (index === 4 && slide > 2) W.label('c', '切口曲线', [2.6, 1.6, 0], 'volt');
        const q = Cx.abs(curve()(Cx.c(0, 2.646)));
        W.hud(M3D.rows([['函数', ['0', '1/(s+2)', '8/(s²+2s+8)', '(8+8s/3)/(s²+2s+8)', $t('沿 σ = 0 切开')][index]], ['|G(j2.65)|', U.f(q, 2)]]));
      }
      return {
        step(i) {
          index = i; time = 0;
          W.extent = [[-3.4, 3.2], [0, 2.7], [-2.2, 2.2]];
          paint();
        },
        update(dt) { if (dt > 0 && time < 2.6) { time += dt; paint(); } }
      };
    }
  });

  /* ---------- 热力图（带能拖的极点和零点） ---------- */
  const heatmap = (el, read, onDrag) => {
    const xr = [-4, 2], yr = [-4.5, 4.5];
    let F, grab = 'p';
    const off = document.createElement('canvas'), nx = 96, ny = 120;
    off.width = nx; off.height = ny;
    const colour = v => {
      const t = Math.max(0, Math.min(1, (Math.log10(v + 1e-9) + 1.3) / 2.6));
      const stops = [[20, 34, 70], [56, 102, 160], [150, 160, 160], [232, 176, 80], [214, 72, 60]];
      const i = Math.min(3, Math.floor(t * 4)), u = t * 4 - i;
      return stops[i].map((c, k) => Math.round(c + (stops[i + 1][k] - c) * u));
    };
    const view = U.canvas(el, w => w < 470 ? 300 : 380, ({ ctx, w, h }) => {
      const s = read();
      F = Ctl.equalFrame(ctx, { x: 40, y: 22, w: w - 52, h: h - 56 }, { xr, yr, xlabel: '', nogrid: true });
      const { x, y, w: iw, h: ih } = F.box, o = off.getContext('2d'), img = o.createImageData(nx, ny);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const re = F.xAt(x + iw * (i + 0.5) / nx), im = F.yAt(y + ih * (j + 0.5) / ny), v = Cx.abs(s.f(Cx.c(re, im))), c = colour(Number.isFinite(v) ? v : 1e3);
        img.data.set([c[0], c[1], c[2], 255], 4 * (j * nx + i));
      }
      o.putImageData(img, 0, 0); ctx.drawImage(off, x, y, iw, ih);
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.2; ctx.beginPath();
      ctx.moveTo(F.X(0), y); ctx.lineTo(F.X(0), y + ih); ctx.moveTo(x, F.Y(0)); ctx.lineTo(x + iw, F.Y(0)); ctx.stroke(); ctx.restore();
      U.text(ctx, 'ω', 12, y + 8, U.C.mut, 'left', 12); U.text(ctx, 'σ', x + iw - 2, y + ih + 22, U.C.mut, 'right', 12);
      const mark = (p, kind, hot) => {
        const X = F.X(p.re), Y = F.Y(p.im);
        ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = hot ? 4 : 3; ctx.beginPath();
        if (kind === 'x') { ctx.moveTo(X - 7, Y - 7); ctx.lineTo(X + 7, Y + 7); ctx.moveTo(X + 7, Y - 7); ctx.lineTo(X - 7, Y + 7); } else ctx.arc(X, Y, 7, 0, 7);
        ctx.stroke(); ctx.restore();
      };
      mark(s.p, 'x', grab === 'p'); mark(Cx.conj(s.p), 'x', false);
      if (s.z != null) mark(Cx.c(s.z), 'o', grab === 'z');
    });
    const cv = view.cv;
    cv.setAttribute('aria-label', $t('复平面热力图'));
    cv.tabIndex = 0; cv.setAttribute('role', 'group'); cv.style.touchAction = 'none'; cv.style.cursor = 'grab';
    const send = (re, im) => { onDrag(grab, re, im); view.redraw(); };
    const at = ev => { const b = cv.getBoundingClientRect(); return [F.xAt(ev.clientX - b.left), F.yAt(ev.clientY - b.top)]; };
    cv.addEventListener('pointerdown', ev => {
      if (!F) return; const [re, im] = at(ev), s = read();
      grab = s.z != null && Math.hypot(re - s.z, im) < Math.hypot(re - s.p.re, Math.abs(im) - s.p.im) ? 'z' : 'p';
      cv.focus({ preventScroll: true }); cv.setPointerCapture(ev.pointerId); send(re, im);
    });
    cv.addEventListener('pointermove', ev => { if (F && cv.hasPointerCapture(ev.pointerId)) send(...at(ev)); });
    cv.addEventListener('keydown', ev => {
      const s = read();
      if (ev.key === ' ') { ev.preventDefault(); grab = grab === 'p' && s.z != null ? 'z' : 'p'; view.redraw(); return; }
      const d = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[ev.key]; if (!d) return;
      ev.preventDefault();
      const now = grab === 'z' ? Cx.c(s.z) : s.p;
      send(now.re + d[0], now.im + d[1]);
    });
    return view;
  };

  const functions = {
    shift: { f: s => Cx.add(s, Cx.c(1)), x: [-3, 1], y: [-2, 2], sx: 1, sy: 1, left: [-4, 3], right: [-4, 3], limit: 20, start: Cx.c(-1, 1) },
    square: { f: s => Cx.mul(s, s), x: [-2, 2], y: [-2, 2], sx: 1, sy: 1, left: [-3, 3], right: [-9, 9], limit: 30, start: Cx.c(1, 1) },
    inverse: { f: G2, x: [-4, 0], y: [-2, 2], sx: 0.5, sy: 0.5, left: [-4.5, 1], right: [-2.6, 2.6], limit: 7, start: Cx.c(0, 0) },
    z: { f: s => Cx.exp(s), x: [-2, 0.5], y: [-Math.PI, Math.PI], sx: 0.5, sy: Math.PI / 4, left: [-3, 1.5], right: [-1.8, 1.8], limit: 20, start: Cx.c(-0.2, 0.8) }
  };

  Course.chapter({
    id: 'ch2', n: 2, lite: true, t: '平面搬到平面', de: 'Abbildung der komplexen Ebene', s: '整张方格纸怎样被函数扭弯、顶起',
    h: '一个复变函数，把一张平面搬到另一张平面',
    lede: ['传递函数 G(s) 对每个复数 s 给一个复数。只算一个点看不出全局，这一章看整张方格纸怎样被搬过去。再看极点和零点怎样决定这张地形。', '函数就是搬运工。给它一张方格纸，看哪里被拉长、哪里压扁，哪里被顶到天上。'],
    open: {
      q: '把整张 s 平面的方格纸喂给 1/(s + 2)，哪个地方会被撑到无穷远？',
      o: ['原点 s = 0', 's = −2 附近', '离原点最远的地方'], a: 1,
      ans: ['s = −2 时分母为零，这个点是极点。s = −1.9 得 10，s = −2 + j0.1 得 −j10，越靠近越大。离得很远的点反而被压向 0。主课第 5 章画零极点图时，× 所在的位置就是这样的帐篷杆。', '是 s = −2 那一带。那里分母快变成零，除出来的数就冲到天上：离 −2 差 0.1 时是 10，差 0.01 时是 100。远处反而压到接近零。'],
      can: ['一个复变函数在搬什么？', '什么样的函数在小范围里只转和伸？', ['为什么知道极点就能知道整个有理函数？', '极点为什么能把地面顶成帐篷？']]
    },
    kp: ['函数是平面之间的搬运', '局部只有转和伸', '极点和零点', '极点决定整张地形'],
    pre: ['ch1', ['控制入门：传递函数', '../控制入门/index.html#ch5']],
    story: 'bh2-tent',
    intu: {
      p: [['复变函数 w = f(s) 的自变量和因变量各占一张平面，所以画不成一条曲线。办法是看它怎样搬运一张方格网：左边画网格，右边画网格的像。', '函数把一张平面搬到另一张。左边画一张方格纸，右边看它被搬成什么样。'],
        ['好的函数（解析函数）在任何一点附近都只做“转一下、伸一下”，小方格搬过去仍然是小方格。极点是例外：那里地形冲上去。', '大部分地方，小方格搬过去还是小方格。为什么？靠得很近时，搬运差不多就是乘同一个数，上一章说过，那就是转一下、伸一下。极点是例外。']],
      why3: uses.map
    },
    eq: [['w = f(s)', 's 和 w 都是复数。'],
      ['f\'(s_0) = lim Δf/Δs', 'Δs 从任何方向趋于零都得同一个值时，f 在 s_0 可导。'],
      ['f(s_0 + Δs) ≈ f(s_0) + f\'(s_0)Δs', 'f\' ≠ 0 时，局部是转 arg f\' 加伸 |f\'|。'],
      ['∂u/∂σ = ∂v/∂ω', '∂u/∂ω = −∂v/∂σ。u、v 是 f 的实部虚部。'],
      ['G(s) = Σ A_k/(s − p_k)', '单极点；分子次数低于分母次数。'],
      ['A_k = lim (s − p_k) G(s)', 's → p_k 时取极限。']],
    ana: { p: ['函数是搬运工。极点是帐篷杆，把地面顶起来。零点是地面被踩到底的地方。'], rows: [['极点', '帐篷杆'], ['零点', '踩到底的坑'], ['解析', '小方格搬过去还是小方格'], ['虚轴上的切口', '每种快慢放大几倍']] },
    w: [
      { title: '一张方格网怎样搬过去', lite: { stat: [], chip: ['inverse', 'square'], hide: ['stats'] }, ui: 'chips / plot + plot2 / stats',
        how: ['第一张图是 s 平面上的方格网，第二张图是它经函数 w = f(s) 的像。蓝线是 σ 恒定的直线，金线是 ω 恒定的直线，红线是虚轴。拖第一张图里的点。', '左边是一张方格纸，右边是它搬过去的样子。拖左边的点 s，右边的点跟着走。'],
        after: ['e^{sT} 这一档的方格纸坐标是 σT 和 ωT，T = 0.1 s。第 7 章会用到它。', '右图的直线弯成了圆弧，可是两条线相交的地方，多半还是直角。'],
        guess: { q: ['1/(s + 2) 这一档里，左边的直线 σ = −2 会搬到哪里？', '选 1/(s + 2)：左边穿过极点的那条竖线，会搬到哪里？'], o: ['撑到很远很远', '缩到原点', '还是一条直线，原样不动'], a: 0, why: ['这条直线经过极点 s = −2，走到极点附近，像就跑向无穷远。', '这条线穿过帐篷杆。走到杆跟前，分母快成零，点就被甩到很远。'] },
        try: [['选 1/(s + 2)，把点拖到 (0, 0)、(−1, 1)、(−1.9, 0)。', '依次得到 0.5、0.5 − j0.5、10。越靠近极点，值越大。'], ['选 s²，把点从 (1, 1) 拖到 (−1, 1)。', '像点从 j2 变到 −j2。平方把角度翻倍。']],
        why3: uses.map,
        init(ui) {
          let kind = 'inverse', p = functions.inverse.start;
          const set = () => functions[kind];
          const grid = () => {
            const s = set(), out = [];
            const nx = Math.round((s.x[1] - s.x[0]) / s.sx), ny = Math.round((s.y[1] - s.y[0]) / s.sy);
            for (let i = 0; i <= nx; i++) { const a = s.x[0] + i * s.sx; out.push({ pts: span(s.y[0], s.y[1], 160).map(b => Cx.c(a, b)), color: Math.abs(a) < 1e-9 ? 'red' : 'blue' }); }
            for (let i = 0; i <= ny; i++) { const b = s.y[0] + i * s.sy; out.push({ pts: span(s.x[0], s.x[1], 160).map(a => Cx.c(a, b)), color: 'gold' }); }
            return out;
          };
          const left = Fig.plane(ui.plot, () => {
            const s = set(), ex = kind === 'z';
            return {
              xr: s.left, yr: [s.y[0] - 0.6, s.y[1] + 0.6], xlabel: ex ? 'σT' : 'σ', ylabel: ex ? 'ωT' : 'ω', curves: grid().map(c => ({ ...c, width: 1.4 })),
              marks: [{ re: p.re, im: p.im, kind: '.', color: 'ink', key: 'p', label: 's' }, ...(kind === 'inverse' ? [{ re: -2, im: 0, kind: 'x', label: '极点' }] : [])]
            };
          }, (key, q) => { p = Cx.c(tidy(q.re), tidy(q.im)); refresh(); }, tall);
          const right = Fig.plane(ui.plot2, () => {
            const s = set(), q = s.f(p);
            const curves = grid().flatMap(c => pieces(c.pts, s.f, s.limit).map(pts => ({ pts, color: c.color, width: 1.4 })));
            return {
              xr: s.right, yr: s.right, xlabel: 'Re w', ylabel: 'Im w', curves,
              marks: finite(q) && Cx.abs(q) < 50 ? [{ re: q.re, im: q.im, kind: '.', color: 'ink', label: 'f(s)' }] : []
            };
          }, null, tall);
          function refresh() {
            left.redraw(); right.redraw();
            const q = set().f(p), ok = finite(q) && Cx.abs(q) < 1e4;
            U.stats(ui.stats, [stat(kind === 'z' ? 'sT' : 's', Cx.f(p, 2)), stat('f(s)', ok ? Cx.f(q, 3) : '极点：没有定义'), stat('|f(s)|', ok ? Cx.abs(q) : '∞', 3), stat('arg f(s)', ok && Cx.abs(q) > 1e-9 ? deg(Cx.arg(q)) : 0, 1, '°')]);
          }
          U.chips(ui.chips, [{ k: 'shift', label: 's + 1' }, { k: 'square', label: 's²' }, { k: 'inverse', label: '1/(s + 2)' }, { k: 'z', label: 'e^{sT}' }], k => { kind = k; p = functions[k].start; refresh(); }, 'inverse');
          refresh();
        }
      },
      { title: '放大镜：小范围里只转和伸', lite: { ctl: [], stat: [], chip: ['inverse', 'conj'], hide: ['plot', 'stats'] }, ui: 'chips / ctls / plot + stats / plot2 + plot3',
        how: ['在 s_0 周围取八支长度 ρ 的小箭头，映过去再除以 ρ。解析函数给出的仍是一圈均匀的箭头，只是整体转了 arg f\'，伸了 |f\'|。取共轭是反例。', '左图是一个点周围的 8 支小箭头，右图是搬过去以后。红箭头原来朝右，现在朝上，长度约一半。点“取共轭”，看一个不听话的。'],
        after: ['拖 s_0，再把“原来的方向”和“搬过去以后”两张图对着看。', null],
        guess: { q: '取共轭这一档，八个方向搬过去会怎样？', o: ['顺序翻了面', '整体转 90°', '全部指向同一方向'], a: 0, why: ['取共轭把虚部反号，相当于照镜子，转向反过来。', '取共轭是对着横轴照镜子：金箭头翻到下面，整圈的顺序倒过来。'] },
        try: [['选 1/(s + 2)，把 s_0 放在 (−1, 1)，ρ 取 0.05。', '像圈约是原圈转 90°、缩到一半，因为 f\' = j0.5。'], ['ρ 拖大到 0.8。', '像圈变歪，不再是均匀的圆。近似只在很小的范围成立。']],
        why3: uses.local,
        init(ui) {
          let kind = 'inverse', s0 = Cx.c(-1, 1);
          const fs = { inverse: G2, square: s => Cx.mul(s, s), conj: s => Cx.conj(s) };
          const s = U.controls(ui.ctls, ui.id, [{ k: 'rho', label: '小圈半径 ρ', min: 0.01, max: 0.8, step: 0.01, log: true, v: 0.05 }], refresh);
          const dirs = Array.from({ length: 8 }, (_, k) => k * Math.PI / 4), colors = ['red', 'blue', 'gold', 'blue', 'ink', 'blue', 'mut', 'blue'];
          const diff = a => { const f = fs[kind], d = Cx.polar(s.rho, a); return Cx.scale(Cx.sub(f(Cx.add(s0, d)), f(s0)), 1 / s.rho); };
          const top = Fig.plane(ui.plot, () => ({
            xr: [-4, 2], yr: [-2.2, 2.2], xlabel: 'σ', ylabel: 'ω',
            curves: [{ pts: Cx.circle(s0, s.rho, 90), color: 'mut', width: 1.4 }],
            marks: [{ re: s0.re, im: s0.im, kind: '.', color: 'ink', key: 's', label: 's_0' }, ...(kind === 'inverse' ? [{ re: -2, im: 0, kind: 'x', label: '极点' }] : [])]
          }), (key, q) => { s0 = Cx.c(tidy(q.re), tidy(q.im)); if (kind === 'inverse' && Cx.abs(Cx.add(s0, Cx.c(2))) < s.rho + 0.05) s0 = Cx.c(-2 + s.rho + 0.05, 0); refresh(); }, w => w < 470 ? 220 : 280);
          const fan = (title, list) => () => {
            const pts = list(), max = Math.max(1, ...pts.map(Cx.abs));
            return { xr: [-max * 1.35, max * 1.35], yr: [-max * 1.35, max * 1.35], xlabel: '', ylabel: title, arrows: pts.map((z, i) => ({ to: z, color: colors[i], width: i % 2 ? 1.3 : 2.4 })), marks: [{ re: pts[0].re, im: pts[0].im, kind: '.', color: 'red', label: '0°' }, { re: pts[2].re, im: pts[2].im, kind: '.', color: 'gold', label: '90°' }] };
          };
          const before = Fig.plane(ui.plot2, fan('原来的方向', () => dirs.map(a => Cx.polar(1, a))), null, tall);
          const after = Fig.plane(ui.plot3, fan('搬过去以后', () => dirs.map(diff)), null, tall);
          function refresh() {
            top.redraw(); before.redraw(); after.redraw();
            const q = a => Cx.f(Cx.div(diff(a), Cx.polar(1, a)), 3);
            const two = Cx.add(s0, Cx.c(2)), exact = kind === 'inverse' ? Cx.f(Cx.div(Cx.c(-1), Cx.mul(two, two)), 3) : kind === 'square' ? Cx.f(Cx.scale(s0, 2), 3) : '不存在';
            U.stats(ui.stats, [stat('公式算的 f\'(s_0)', exact), stat('0° 方向 Δf/Δs', q(0)), stat('45° 方向 Δf/Δs', q(Math.PI / 4)), stat('90° 方向 Δf/Δs', q(Math.PI / 2))]);
          }
          U.chips(ui.chips, [{ k: 'inverse', label: '1/(s + 2)' }, { k: 'square', label: 's²' }, { k: 'conj', label: '取共轭' }], k => { kind = k; if (k === 'inverse' && Cx.abs(Cx.add(s0, Cx.c(2))) < s.rho + 0.05) s0 = Cx.c(-1, 1); refresh(); }, 'inverse');
          refresh();
        }
      },
      { title: '拖极点和零点，看地形和切口', lite: { stat: ['极点', '切口最高处'] }, ui: 'chips / plot + plot2 / stats',
        how: ['热力图用颜色表示 |G(s)|，越亮越高。拖白色 × 移动一对共轭极点；选“放一个零点”后拖 ○。曲线图是沿虚轴的切口 |G(jω)|。', '左图颜色越亮，地面越高。拖杆（×），右图那条沿虚轴切出来的边跟着变。想要一个坑（○），点“放一个零点”。'],
        after: ['切口曲线就是沿虚轴切一刀得到的，也就是波特图的幅值部分。', '虚轴就是左图里那条竖白线。右图画的是：沿着它从下往上走，脚下地面有多高。'],
        guess: { q: ['把极点向左右方向拖近虚轴，切口上的峰会怎样？', '把杆往右拖，靠近竖白线。右图的峰会怎样？'], o: ['变高变窄', '变矮变宽', '完全不变'], a: 0, why: ['极点越靠近虚轴，虚轴上经过它旁边时分母越小，峰越尖。', '切口从杆旁边走过。挨得越近，经过的地面就越高越陡。'] },
        try: [['不放零点，把极点放在 −1 ± j2.65。', '峰约 1.51，出现在 ω ≈ 2.45 rad/s。'], ['把极点向右拖到 −0.3。', '峰涨到 4 以上。拖到虚轴上，曲线冲出图框。'], ['放一个零点并拖到 0。', 'ω = 0 处高度变为 0。']],
        why3: uses.pole,
        init(ui) {
          let p = Cx.c(-1, Math.sqrt(7)), zero = null;
          const G = s => {
            const k = Cx.abs(p) ** 2, den = Cx.mul(Cx.sub(s, p), Cx.sub(s, Cx.conj(p)));
            return zero == null ? Cx.div(Cx.c(k), den) : Cx.div(Cx.scale(Cx.sub(s, Cx.c(zero)), k / 3), den);
          };
          const left = heatmap(ui.plot, () => ({ f: G, p, z: zero }), (key, re, im) => {
            if (key === 'z') zero = Math.max(-4, Math.min(1, tidy(re)));
            else p = Cx.c(Math.max(-4, Math.min(1, tidy(re))), Math.max(0.2, Math.min(4.4, tidy(Math.abs(im)))));
            refresh();
          });
          const right = Ctl.plot(ui.plot2, () => ({ xr: [0, 6], yr: [0, 4], xlabel: 'ω', ylabel: '|G(jω)|', traces: [{ points: values(6, w => Math.min(9, Cx.abs(G(Cx.c(0, w)))), 400) }] }), 380);
          function refresh() {
            left.redraw(); right.redraw();
            const onAxis = Math.abs(p.re) < 0.01;
            const data = values(6, w => Cx.abs(G(Cx.c(0, w))), 1200), peak = data.reduce((a, b) => b[1] > a[1] ? b : a);
            U.stats(ui.stats, [stat('极点', $t`${U.f(p.re, 2)} ± j${U.f(p.im, 2)}`), stat('零点', zero == null ? '无' : U.f(zero, 2)), stat('切口最高处 |G|', onAxis ? '无穷大' : U.f(peak[1], 2)), stat('在 ω =', onAxis ? U.f(p.im, 2) : U.f(peak[0], 2), 2, 'rad/s')]);
          }
          U.chips(ui.chips, [{ k: 'none', label: '不放零点' }, { k: 'zero', label: '放一个零点' }], k => { zero = k === 'zero' ? -3 : null; refresh(); }, 'none');
          refresh();
        }
      },
      { title: '两块拼起来就是整个函数', only: 'hard', ui: 'ctls / plot / stats',
        how: '8/(s² + 2s + 8) 拆成 A/(s − p) + A*/(s − p*)，A = −j1.512。下图沿一条竖线 σ 画 |两块各自|、两块之和的大小和原函数的大小。',
        after: '蓝线是原函数，金色虚线是两块复数相加后的大小，它们完全重合。细线是单独一块。',
        guess: { q: '两块单独的曲线高度相加，是否等于原函数高度？', o: ['不一定，要先按复数相加', '总是相等', '总是差两倍'], a: 0, why: '两块是复数，先加起来再取大小；直接加大小会偏大。' },
        try: [['切口选 σ = 0。', 'ω = 0 处，原函数 1，两块的复数和也是 1。']],
        why3: uses.terrain,
        init(ui) {
          const p = Cx.c(-1, Math.sqrt(7)), A = Cx.div(Cx.c(8), Cx.sub(p, Cx.conj(p))), B = Cx.conj(A);
          const part = (s, k) => k ? Cx.div(B, Cx.sub(s, Cx.conj(p))) : Cx.div(A, Cx.sub(s, p));
          const s = U.controls(ui.ctls, ui.id, [{ k: 'sig', label: '沿竖线 σ', min: -0.8, max: 2, step: 0.1, v: 0 }, { k: 'w', label: '读数点 ω', min: -6, max: 6, step: 0.1, v: 1 }], refresh);
          const line = f => values(6, w => Math.min(9, Cx.abs(f(Cx.c(s.sig, w)))), 400, -6);
          const view = Ctl.plot(ui.plot, () => ({
            xr: [-6, 6], yr: [0, Math.max(1.2, 1.15 * Math.max(...line(G8).map(q => q[1])))], xlabel: 'ω', ylabel: '高度',
            traces: [{ points: line(x => part(x, 0)), color: 'mut', dash: [3, 3] }, { points: line(x => part(x, 1)), color: 'red', dash: [3, 3] }, { points: line(G8) }, { points: line(x => Cx.add(part(x, 0), part(x, 1))), color: 'gold', dash: [7, 6] }],
            marks: [{ x: s.w, y: Cx.abs(G8(Cx.c(s.sig, s.w))), color: 'ink' }]
          }), 340);
          function refresh() {
            view.redraw();
            const at = Cx.c(s.sig, s.w), a = G8(at), b = Cx.add(part(at, 0), part(at, 1));
            U.stats(ui.stats, [stat('系数 A', Cx.f(A, 3)), stat('原函数', Cx.f(a, 3)), stat('两块之和', Cx.f(b, 3)), stat('两者之差', Cx.abs(Cx.sub(a, b)), 6)]);
          }
          refresh();
        }
      },
      { title: '柯西–黎曼方程：两个偏导要对上', ui: 'chips / ctls / stats', adv: true, only: 'hard',
        how: '在一点用中心差分算 u、v 的偏导。解析函数应满足 ∂u/∂σ = ∂v/∂ω 和 ∂u/∂ω = −∂v/∂σ。',
        try: [['选“取共轭”。', '∂u/∂σ = 1 而 ∂v/∂ω = −1，两式不成立。']],
        why3: uses.local,
        init(ui) {
          let kind = 'inverse';
          const fs = { inverse: G2, square: s => Cx.mul(s, s), conj: s => Cx.conj(s) };
          const s = U.controls(ui.ctls, ui.id, [{ k: 'a', label: 'σ', min: -1, max: 1, step: 0.1, v: -1 }, { k: 'b', label: 'ω', min: -2, max: 2, step: 0.1, v: 1 }], refresh);
          function refresh() {
            const f = fs[kind], h = 1e-5, at = (a, b) => f(Cx.c(s.a + a, s.b + b));
            const ds = Cx.scale(Cx.sub(at(h, 0), at(-h, 0)), 1 / (2 * h)), dw = Cx.scale(Cx.sub(at(0, h), at(0, -h)), 1 / (2 * h));
            U.stats(ui.stats, [stat('∂u/∂σ', ds.re, 4), stat('∂v/∂ω', dw.im, 4), stat('∂u/∂ω', dw.re, 4), stat('−∂v/∂σ', -ds.im, 4), { l: '两式是否成立', v: Math.abs(ds.re - dw.im) < 1e-5 && Math.abs(dw.re + ds.im) < 1e-5 ? '成立' : '不成立' }]);
          }
          U.chips(ui.chips, [{ k: 'inverse', label: '1/(s + 2)' }, { k: 'square', label: 's²' }, { k: 'conj', label: '取共轭' }], k => { kind = k; refresh(); }, 'inverse');
          refresh();
        }
      }
    ],
    derive: [
      ['① 放大镜就是一阶近似：', '可导时 f(s_0 + Δs) = f(s_0) + f\'(s_0)Δs + 高阶小量。主项是复数乘法，所以它让所有 Δs 同样转 arg f\'、同样伸 |f\'|。f\' = 0 时主项消失，要看更高阶项（例如 s² 在原点把角度翻倍）。'],
      ['② 为什么要有柯西–黎曼方程：', 'Δs 取实数时，f\' = ∂u/∂σ + j ∂v/∂σ。Δs 取纯虚数 jΔω 时，f\' = ∂v/∂ω − j ∂u/∂ω。两个方向必须给出同一个 f\'，实部和虚部分别相等就是那两条方程。'],
      ['③ 1/(s + 2) 在极点以外都解析：', '差商 (1/(s+2+Δ) − 1/(s+2))/Δ = −1/((s+2)(s+2+Δ))，Δ → 0 时趋于 −1/(s+2)²，与方向无关。在 s = −1 + j 处它等于 −1/(1+j)² = j0.5。'],
      ['④ 部分分式的系数：', '两边乘 (s − p)，再令 s → p，其他项都变成零，剩下 A。8/(s² + 2s + 8) 的 A = 8/(p − p*) = 8/(j2√7) = −j1.512。分子次数与分母相同时还要留一个常数项，例如 (s + 3)/(s + 2) = 1 + 1/(s + 2)。'],
      ['⑤ 为什么解析了就只能转和伸：', 'Δs = dσ + j dω 搬过去，一阶里是一个 2×2 的线性变换，矩阵就是四个偏导。柯西–黎曼要求对角元相等、非对角元相反，矩阵只能长成 (a, −b; b, a)，正是第 1 章的“乘 a + jb”。所以小方格转 arg f′、边长乘 |f′|、面积乘 |f′|²：在 s_0 = −1 + j，边长 0.1 的方格搬过去，面积是原来的 0.251 倍，公式给 0.25。f′ = 0 时不成立：s² 在原点把垂直的两条线搬成夹角 180°。'],
      ['⑥ 放大镜要放多大才算够小：', '对 1/(s + 2)，Δf/Δs 除以 f′ 恰好是 (s_0 + 2)/(s_0 + 2 + Δs)，偏差约等于 |Δs| 除以“到极点的距离”。s_0 = −1 + j 离极点 √2：ρ = 0.05 时偏 3.5% 左右；ρ = 0.8 时随方向偏 36% 到 130%。所以步子小不小，要和到最近极点的距离比。'],
      ['⑦ 为什么几根杆就定下整个函数：', '把每个极点的那一项 A_k/(s − p_k) 从 G 里减掉，剩下的函数在整张平面上没有极点，到远处又趋于 0。刘维尔定理说：处处解析又有界的函数只能是常数，这里常数只能是 0。所以 G 就等于那几项之和。条件是分子次数低于分母；重极点还要带 1/(s − p)² 这样的项。远处看得出抵消：s = 100 时单独一项约 0.015，两项合起来只剩 0.00078，因为 A + A* = 0，1/s 的部分消掉了。'],
      ['⑧ 切口的峰为什么不在 ω = √7：', '切口高度是 8 除以到两根杆的距离之积。ω = √7 时正对着上面那根杆（距离 1），离下面那根却有 5.39，|G| = 1.486。对 ω² 求导，峰在 ω = √6 ≈ 2.45，|G| = 1.512。下面那根杆把峰往原点拉了一点。']],
    ex: [{
      t: '一点附近的转和伸', stem: 'f(s) = 1/(s + 2)，在 s_0 = −1 + j 处，小圆搬过去转多少、缩多少？',
      fig(el) {
        const base = Cx.c(-1, 1);
        Fig.plane(el, () => ({ xr: [-1.6, 1.6], yr: [-1.6, 1.6], xlabel: 'Re', ylabel: 'Im', curves: [{ pts: Cx.circle(Cx.c(0), 1, 90), color: 'mut', dash: [4, 4] }], arrows: [0, 1, 2, 3].map(k => { const a = k * Math.PI / 2, d = Cx.polar(0.001, a); return { to: Cx.scale(Cx.sub(G2(Cx.add(base, d)), G2(base)), 1000), color: k ? 'blue' : 'red', label: k ? '' : '0°' }; }) }), null, 240);
      },
      sol: ['算导数。f\'(s) = −1/(s + 2)²。在 s_0 处 s_0 + 2 = 1 + j，它的平方是 j2。', '所以 f\' = −1/(j2) = j0.5。', '长度是 0.5，角度是 90°：小圆转 90°，缩到一半。']
    }, {
      t: '分子次数等于分母次数', stem: '把 (s + 3)/(s + 2) 拆开。',
      sol: ['分子 = 分母 + 1，所以原式 = 1 + 1/(s + 2)。', '常数项 1 在很远处仍然留着，极点项 1/(s + 2) 在远处衰减为零。']
    }],
    mis: [['极点就是函数值为零的地方', ['零点让函数值为零，极点让分母为零、函数值冲向无穷。', '零点是坑，极点是杆。']],
      ['把实部、虚部任意拼起来都算解析', '要满足柯西–黎曼方程。取共轭的实部虚部看着简单，却不解析。', 'hard'],
      ['极点只影响它附近', ['每一项 A/(s − p) 按 1/距离衰减，在虚轴上也仍有贡献。', '帐篷杆撑起的帆布很大，远处也受它影响。']]],
    flow: [['整张平面搬过去', 'w = f(s)', '方格纸变形'], ['小范围只转伸', '解析函数', '小方格仍是方格', 'f(s_0+Δ) ≈ f(s_0) + f\'Δ'], ['杆和坑', '极点、零点', '顶起和踩到底'], ['拼回整体', '部分分式', '几根杆定形状', 'Σ A_k/(s − p_k)']],
    refs: {
      cn: '“复变函数与积分变换”里的映射、解析函数、奇点；自控原理里画零极点图。',
      de: 'Funktionentheorie：komplexe Abbildung、holomorph、Cauchy–Riemann、Polstelle、Nullstelle；Regelungstechnik 的 Pol-Nullstellen-Diagramm。',
      en: 'Complex variables：mapping, analytic function, Cauchy–Riemann equations, pole, zero；control texts draw a pole–zero map.',
      diff: '虚数单位本课写 j。德语常说 holomorph，英语工程书常说 analytic。“共形映射”一词本课只用它最直观的结论：角度不变。'
    },
    link: [['控制入门第 4 章：拉普拉斯变换', '../控制入门/index.html#ch4'], ['控制入门第 5 章：传递函数与方框图', '../控制入门/index.html#ch5'], ['控制入门第 10 章：傅里叶与频率响应', '../控制入门/index.html#ch10']],
    key: [['函数把一张平面搬到另一张', 'w0'], ['解析函数在小范围里只转和伸', 'w1'], ['极点和零点决定地形', 'w2']],
    sum: '解析函数局部只有转和伸；极点让它冲向无穷，零点让它归零；有理函数由极点位置和各自的系数完全决定。',
    sumS: '函数是搬运工：近处看，小方格只是转一下、伸一下。帐篷杆（极点）和坑（零点）撑出整块地形。',
    cheat: [['f\'(s_0) 与方向无关', '解析'], ['f(s_0+Δ) ≈ f(s_0) + f\'Δ', '局部转伸'], ['G = Σ A/(s − p)', '单极点部分分式'], ['A = lim (s − p)G', '系数'], ['σ = 0 的切口', '幅频曲线']],
    quiz: [
      quiz('1/(s + 2) 在 s = −1.9 处的值是？', ['10', '0.1', '−10'], 0, 's + 2 = 0.1。'),
      quiz(['解析函数在一点附近做什么？', '好的函数，在很近的地方怎样对待小箭头？'], ['转和伸', '随意扭曲', '镜像'], 0, ['一阶项是复数乘法。', '靠得很近时，差不多就是乘同一个数。']),
      { ...quiz('沿虚轴切开 |G(s)| 得到什么？', ['幅频曲线', '阶跃响应', '根轨迹'], 0, 's = jω，高度就是放大倍数。'), hard: true },
      { ...quiz('8/(s² + 2s + 8) 的极点在哪？', ['−1 ± j√7', '±j√8', '−2 与 −4'], 0, '解 s² + 2s + 8 = 0。'), hard: true },
      { ...quiz('f(s) = 1/(s + 2)，在 s_0 = −1 + j 处走一步 |Δs| = 0.1。Δf/Δs 和 f′(s_0) 大约差多少？', ['约 7%', '约 0.1%', '约 50%'], 0, '偏差约等于 0.1 除以到极点的距离 √2。'), hard: true }
    ]
  });
})();
