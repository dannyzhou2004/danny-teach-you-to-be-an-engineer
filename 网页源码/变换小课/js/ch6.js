/* 第 6 章 拉普拉斯变换：先压再转、收敛域、沿竖线变回、换成留数、和部分分式与傅里叶 */
(() => {
  const { c, add, sub, mul, div, scale, abs, polar, exp, ratio, line, circle, integral } = Cx;
  const { values, stat, quiz, line3, ball, tent } = TL;
  const TAU = 2 * Math.PI, W0 = Math.sqrt(7);
  const F3 = ratio([8], [1, 2, 8, 0]), G2 = ratio([8], [1, 2, 8]);       /* 8/[s(s² + 2s + 8)] 和 8/(s² + 2s + 8) */
  const xt = t => t < 0 ? 0 : 1 - Math.exp(-t) * (Math.cos(W0 * t) + Math.sin(W0 * t) / W0);
  /* 沿竖线 Re s = σ 加到 ±wm：先把 F 在线上的值算好，每个时刻只做加法 */
  function bromwich(F, sigma, wm, dwMax = 0.05) {
    const n = Math.max(600, Math.ceil(wm / dwMax)), dw = wm / n, re = new Float64Array(n), im = new Float64Array(n);
    for (let i = 0; i < n; i++) { const v = F(c(sigma, (i + 0.5) * dw)); re[i] = v.re; im[i] = v.im; }
    return t => { let sum = 0; for (let i = 0; i < n; i++) { const w = (i + 0.5) * dw; sum += re[i] * Math.cos(w * t) - im[i] * Math.sin(w * t); } return sum * dw * Math.exp(sigma * t) / Math.PI; };
  }

  /* ---------- 3D：帐篷上的一把刀 ---------- */
  const use = [
    ['帐篷', '要看变换在每个复频率取多大值。', '把大小画成地形，分母为零处顶起一根杆。', ['在地图上看高低地势。', '看电机传递函数哪里响应特别大。']],
    ['竖着切', '反变换要沿一条线取值。', '一刀切出 Re s = σ 上的全部取值。', ['切开蛋糕看一层的断面。', '在虚轴上量频率响应。']],
    ['刀的位置', '只要在最右杆右边，选哪条线好像都行。', '换 σ 切口变，还原的时间曲线不变。', ['换一个角度称重，重量不变。', '用任意合格的 σ 算起步曲线，结果相同。']],
    ['收敛域', '线跨过极点会还原出别的东西。', '知道哪些 σ 对应哪一条时间曲线。', ['翻过一道墙，看到的是另一边。', '检查算出的信号是不是从零时刻开始。']],
    ['虚轴', '工程上常只关心持续正弦。', '刀放在 σ = 0 得到频率响应。', ['看滤波器哪些声音通过。', '读电机波特图的幅值曲线。']]
  ];
  M3D.story('laplace-knife', {
    title: '在帐篷上切一刀', cam: { th: 0.4, ph: 0.44 }, wide: 1.2,
    steps: [
      TL.step('帐篷和三根杆', '8/[s(s² + 2s + 8)] 的大小画出来是什么样？',
        '横向是实部 σ，向里是虚部 ω，高度是 |F(s)|。三根杆在 s = 0 和 −1 ± j2.65。',
        '这是一条起步曲线的变换，画成地形。三根帐篷杆顶起三个尖。',
        '极点处地形冲上去。', use[0], { note: '地形高过约 3 倍就截平，真实值没有上限。', qs: '这个式子画成地形，是什么样？' }),
      TL.step('竖着切一刀', '沿一条竖线取值，切口是什么？',
        '固定实部 σ，切口给出 F(σ + jω) 随 ω 的大小。反变换就沿这条线把箭头加起来。σ 在 0.5 到 2 之间挪动。',
        '刀切在哪，就是压多少。刀在最右那根杆右边来回移，切口跟着变高变低。',
        '切口上每一点是一个复频率的取值。', use[1], { ks: '切口上每一点，对应一种转速。' }),
      TL.step('切口变，曲线不变', '换一刀的位置，还原的时间曲线会变吗？',
        '右边是沿当前切口数值积分算出的 x(t)。σ 从 0.5 到 2，切口换了模样，曲线纹丝不动。',
        '右边是从切口加回去的起步曲线，刀在杆右边怎么挪都不动。因为两刀之间没有杆子，绕这块地走一圈正好抵掉。',
        '只要在最右极点右侧，结果不变。', use[2], { ks: '刀在最右那根杆右边，结果就不变。', g: quiz('把刀从 σ = 1 挪到 2，还原出的曲线？', ['变高', '不变'], 1, '两条线之间没有极点，围线可以平移。'), gs: { q: '把刀从 σ = 1 挪到 2，还原出的曲线会怎样？', why: '两刀中间没有杆子，结果一样。' } }),
      TL.step('刀越过一根杆', '刀移到原点左边，算出来的还是那条曲线吗？',
        'σ 在 −1 和 0 之间时，原点的杆在刀右边。同一个式子变成另一条曲线：t 小于 0 时为 −1，t 大于 0 时是原曲线减 1。',
        '刀越过原点那根杆，曲线整个换了一条，开机前就不是零了。所以压得住的范围，以杆子为界。',
        '收敛域变了，曲线跟着变。', use[3], { ks: '跨过一根杆，曲线就换了。', note: '自控里用从零时刻起算的单边变换，默认取最右边那一块。' }),
      TL.step('刀放在虚轴上', '切到 σ = 0 时，切口是什么？',
        '换成 G(s) = 8/(s² + 2s + 8)：两根杆都在虚轴左边，虚轴在收敛域内。切口就是 |G(jω)|，即频率响应的幅值，ω 约 2.45 时峰值约 1.51。',
        '拿掉原点那根杆，再把刀放到正中间。切口就是机器对每种节奏的放大倍数，最高约 1.51 倍。',
        '虚轴切口就是傅里叶/波特图。', use[4], { ks: '切在正中间，看到的就是傅里叶。', note: '这一步的杆只有两根，原点那根已经换掉。' })
    ],
    build(W) {
      const T = W.T;
      const tm = tent(W, F3, { re: [-2.5, 2], im: [-4, 4], cap: 3, sx: 0.72, sz: 0.38, sy: 0.5, y0: 0.06, n: [60, 80] });
      const cutline = line3(W, 0xff6b6b, 161), curve = line3(W, 0x63d5af, 161), ghost = line3(W, 0x9ca9bb, 161);
      const axT = line3(W, 0x9ca9bb, 2), axY = line3(W, 0x9ca9bb, 2);
      const knife = W.add(new T.Mesh(new T.PlaneGeometry(3.3, 2.0), new T.MeshBasicMaterial({ color: 0x8fb7ff, transparent: true, opacity: 0.18, side: T.DoubleSide, depthWrite: false })));
      knife.rotation.y = Math.PI / 2; knife.userData.nofit = true;
      let index = 0, clock = 0, sigma = 1, last = null, fun = null, shownSigma = null;
      const PX = 2.1, PY = 1.05, TX = 0.38, YS = 0.68, PZ = 0.5;
      const pt = (t, v) => [PX + (t + 1.5) * TX, PY + v * YS, PZ];
      const sigmaAt = () => index === 1 || index === 2 ? 1.25 - 0.75 * Math.cos(TAU * clock / 9) : index === 3 ? 1 - 1.6 * Math.min(1, clock / 5) : index === 4 ? Math.max(0, 1 - clock / 3) : 1;
      /* 还原曲线：右侧的刀位按数值积分，越过原点时换成两侧解 */
      function restore(sg) {
        if (index === 2) { if (last == null || Math.abs(sg - last) > 0.03) { fun = bromwich(F3, sg, 120); last = sg; } return fun; }
        return sg > 0 ? xt : t => xt(t) - 1;
      }
      function paint() {
        sigma = sigmaAt();
        const on = index >= 1; tm.mesh.scale.y = index ? 1 : 0.02 + 0.98 * Math.pow(Math.min(1, clock / 1.6), 0.7);   // 第一步地形从平地长出来
        knife.visible = on; knife.position.set(tm.floor(sigma, 0)[0], 1.0, 0);
        if (shownSigma == null || Math.abs(shownSigma - sigma) > 0.015 || clock === 0) { tm.cut(on ? sigma : null); if (on) cutline.draw(tm.slice(sigma, 160)); shownSigma = sigma; }
        cutline.show(on);
        const panel = index === 2 || index === 3 || index === 4;
        axT.show(panel); axY.show(panel); curve.show(panel); ghost.show(index === 3);
        const rows = [];
        if (on) rows.push(['刀的位置 σ', U.f(sigma, 2)]);
        if (index === 2 || index === 3) {
          const f = restore(sigma);
          curve.draw(values(3.5, t => Math.max(-1.3, Math.min(1.5, f(t))), 100, -1.5).map(([t, v]) => pt(t, v)));
          if (index === 3) ghost.draw(values(3.5, xt, 100, -1.5).map(([t, v]) => pt(t, v)));
          rows.push(['t = 1 时 x', U.f(f(1), 3)]);
          if (index === 3) { rows.push(['收敛域', sigma > 0 ? 'σ 大于 0' : '−1 到 0 之间']); if (W.labels.wr) W.labels.wr.on = sigma < 0; }
        }
        if (index === 4) {
          curve.draw(values(4, w => abs(G2(c(0, w))), 160, -4).map(([w, v]) => [PX + (w + 4) * 0.24, PY - 0.5 + v * YS, PZ]));
          if (sigma === 0) rows.push(['虚轴切口最高', '1.51 倍']);
        }
        W.hud(M3D.rows(rows));
      }
      return {
        step(i) {
          index = i; clock = 0; last = null; shownSigma = null;
          tm.set(i === 4 ? G2 : F3);
          W.extent = i < 2 ? [[-1.85, 1.5], [0, 2.1], [-1.55, 1.55]] : [[-1.85, 4.2], [0, 2.1], [-1.55, 1.55]];
          if (i === 4) { axT.draw([[PX, PY - 0.5, PZ], [PX + 2.0, PY - 0.5, PZ]]); axY.draw([[PX + 0.96, PY - 0.5, PZ], [PX + 0.96, PY + 0.9, PZ]]); }
          else { axT.draw([pt(-1.5, 0), pt(3.5, 0)]); axY.draw([pt(0, -1.2), pt(0, 1.4)]); }
          if (i !== 4) W.label('p0', '极点 0', tm.pos(0, 0, 0.18), 'red');
          W.label('p1', '极点对', tm.pos(-1, W0, 0.18), 'red');
          if (i === 2 || i === 3) W.label('tt', 't', [PX + 5 * TX + 0.1, PY, PZ], 'dim');
          if (i === 3) W.label('wr', '曲线换了', [PX + 1.2, PY + 1.15, PZ], 'volt');
          if (i === 4) W.label('bd', '切口 |G(jω)|', [PX + 0.96, PY + 1.05, PZ], 'volt');
          paint();
        },
        update(dt) {
          if (!(dt > 0)) return;
          clock += dt;
          if (index === 3 && clock > 8) { clock = 0; shownSigma = null; }
          if (index === 4 && clock > 6) { clock = 0; shownSigma = null; }
          paint();
        }
      };
    }
  });

  /* ---------- 页面 ---------- */
  const uses = [
    ['先压再转', '长得太快的信号，直接转加不出结果。', '先乘衰减因子，再按不同转速去对。', ['放大声音太响时先调低音量再录音。', '分析起步暂态和不稳定过程。']],
    ['收敛域', '一个式子可能对应两条曲线。', '收敛域说清是哪一条，还决定能否代 s = jω。', ['同一张照片要知道左右有没有翻。', '判断频率响应是否存在。']],
    ['用留数变回来', '查表查不到时还要能算。', '沿竖线的积分换成圈里留数相加。', ['把几项账目分别算再合计。', '推算复数极点对应的衰减振荡。']]
  ];

  Course.chapter({
    id: 'ch6', n: 6, lite: true, t: '拉普拉斯变换', de: 'Laplace-Transformation', s: '长得太快的信号，先压一压再转',
    h: '先压一下再转，傅里叶加不出的也能算',
    lede: ['上一章卡在增长的信号上。办法是先乘一个衰减得更快的因子 e^{−σt}，压住了再做傅里叶。这一步就是拉普拉斯变换。',
      '信号越长越大，加不完。先乘一个越来越小的数压住它，再拿转着的箭头去对，这就是拉普拉斯变换。'],
    open: {
      q: ['一个越长越大的信号，傅里叶加不出有限值。先做一件什么事，就能加了？', '越长越大的信号加不完。先做什么就能加完？'],
      o: ['把记录时间缩短', '先乘一个压得更快的 e^{−σt}', '把信号整体乘一个常数'], a: 1,
      ans: ['e^{0.5t} 乘上 e^{−σt} 得 e^{(0.5−σ)t}。σ 大于 0.5 时衰减，积分有限：σ = 1 面积是 2，σ = 1.5 面积是 1。之后照样做傅里叶。主课第 4 章的变换对，默认就用了右边那块 σ。',
        '乘一个越来越小的数压一压，压得要比信号长得快。力气 σ = 1 时面积是 2，σ = 1.5 时面积是 1。'],
      can: ['哪些 σ 能让积分有限？', '同一个式子为什么能对应两条时间曲线？', '怎样沿一条竖线变回时间曲线？']
    },
    kp: ['先压再转', '收敛域', '用留数变回来', '和部分分式、傅里叶的关系'], story: 'laplace-knife',
    pre: ['ch4', 'ch5', ['控制入门：拉普拉斯变换', '../控制入门/index.html#ch4']],
    intu: {
      p: [['傅里叶只算得出总量有限的信号。先乘 e^{−σt}：σ 够大，增长的信号也被压下去；两步合起来写成 s = σ + jω。',
        '信号越长越大，就先压：压得比它长得快，乘起来就越来越小，加得完了。σ 是压的力气，ω 是转的快慢，合起来记作 s。'],
        ['能压住的 σ 连成一片，叫收敛域。从零时刻开始的信号，它是最右极点右侧的半平面。', '压得住的范围叫收敛域。最右那根帐篷杆是界线，刀要切在它右边。']],
      why3: uses[0]
    },
    eq: [['X(s) = ∫x e^{−st}dt', '单边变换：从 0 积到无穷，s = σ + jω。'],
      ['X = F{x e^{−σt}}', '固定 σ 时就是压过的信号做傅里叶。'],
      ['Re s > σ₀', '右边信号的收敛域；σ₀ 是最右极点的实部。'],
      ['x = (1/2πj)∫X e^{st}ds', '沿竖线 Re s = σ 从下到上，σ 在收敛域里。'],
      ['x(t) = ΣRes X e^{st}', 't 大于 0；X 是分母次数高于分子的有理式。']],
    ana: { p: ['先压一压，再拿转着的箭头去对。反过来，沿一条竖线把箭头全加回去，时间曲线就回来了。'],
      rows: [['σ', '压的力气，也是刀切在哪'], ['收敛域', '压得住的范围'], ['极点', '帐篷杆，是界线'], ['反变换', '沿一条竖线把箭头加起来']] },
    w: [
      { title: '压一压：让面积变有限', lite: { ctl: ['sigma'], stat: ['一直加下去的面积', '结论'] }, how: ['信号是 e^{0.5t}。拖 σ，看压过的曲线和累计面积。越过 0.5 时注意面积有没有停住。',
        '灰虚线是原信号，一直长大。拖滑块加大力气压它：蓝线是压过的，右图是加起来的面积。'], ui: 'ctls / plot + plot2 / stats',
        after: ['σ 大于 0.5 时面积趋向 1/(σ − 0.5)；σ = 0.5 时面积随上限一直增加；更小的 σ 增长得更快。', '力气超过 0.5，面积停在一个数上，否则停不下来。因为信号长大的快慢正是 0.5，压得比它快，乘起来才越来越小。'],
        try: [['把 σ 从 0.5 拖到 1、1.5。', '面积分别停在 2 和 1 附近；0.5 时一直随 T 变大。']], why3: uses[0],
        init(ui) {
          const s = U.controls(ui.ctls, ui.id, [{ k: 'sigma', label: '压的力气 σ', min: 0, max: 2.5, step: 0.05, v: 1 }, { k: 'T', label: '面积积到 T / s', min: 2, max: 30, step: 1, v: 12 }], refresh);
          const k = () => 0.5 - s.sigma;
          const area = T => Math.abs(k()) < 1e-9 ? T : (Math.exp(k() * T) - 1) / k();
          const left = Fig.plot(ui.plot, () => ({ xr: [0, s.T], yr: [0, 3], ylabel: '曲线高度', traces: [
            { points: values(s.T, t => Math.exp(0.5 * t), 300), color: 'mut', dash: [4, 4] }, { points: values(s.T, t => Math.exp(k() * t), 300), color: 'blue' }] }));
          const right = Fig.plot(ui.plot2, () => { const top = Math.min(20, Math.max(3, area(s.T) * 1.1)); return { xr: [0, s.T], yr: [0, top], ylabel: '累计面积', traces: [
            { points: values(s.T, t => Math.min(1e6, area(t)), 300), color: 'gold' }, ...(k() < 0 ? [{ points: [[0, -1 / k()], [s.T, -1 / k()]], color: 'ink', dash: [4, 4] }] : [])] }; });
          function refresh() {
            left.redraw(); right.redraw();
            const fin = k() < 0;
            U.stats(ui.stats, [stat('积到 T 的面积', U.fnum(Math.round(area(s.T) * 1000) / 1000)), stat('一直加下去的面积', fin ? U.fnum(Math.round(-1 / k() * 1000) / 1000) : '没有有限值'),
              { l: '结论', v: fin ? '压住了，面积有限' : '没压住，面积停不下来', cls: fin ? 'ok' : 'hot' }]);
          }
          refresh();
        }
      },
      { title: '同一个式子，两条时间曲线', only: 'hard', how: '选一个函数，拖金点换 σ。极点右边对应从零起步的曲线，左边对应只在过去的曲线。两边都算数值积分，和 1/(σ − p) 对照。', ui: 'chips / plot + plot2 / stats',
        after: '1/(s + 2)：σ 大于 −2 时是 e^{−2t}（t ≥ 0），小于 −2 时是 −e^{−2t}（t 小于 0）；t = ±0.5 时约为 0.368 和 −2.718。自控常用单边变换，默认取右边那块。1/(s − 0.5) 右边信号的收敛域不含虚轴，直接代 s = jω 是错的。',
        try: [['选 1/(s + 2)，把金点拖过 −2。', '曲线从右半边跳到左半边；数值积分仍等于 1/(σ + 2)。'], ['选 1/(s − 0.5)，把金点拖到 σ = 0。', '这里在极点左边，对应只在过去的信号；从零时刻开始的那条要 σ 大于 0.5，盖不到虚轴。']], why3: uses[1],
        init(ui) {
          let p = -2, sigma = 0;
          const near = () => Math.abs(sigma - p) < 0.1;
          /* x = e^{pt}（t ≥ 0）或 −e^{pt}（t 小于 0）的数值积分 */
          function numeric() {
            const r = Math.abs(sigma - p), n = 1000, h = 30 / r / n; let sum = 0;
            for (let i = 0; i <= n; i++) { const u = i * h; sum += Math.exp(-r * u) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); }
            return (sigma > p ? 1 : -1) * sum * h / 3;
          }
          const left = Fig.plane(ui.plot, () => ({ xr: [-4, 3], yr: [-3, 3], zones: [{ x: [p, 30], color: 'blue' }, { x: [-30, p], color: 'red' }],
            marks: [{ re: p, im: 0, kind: 'x', label: '极点' }, { re: sigma, im: 0, kind: '.', key: 'sig', color: 'gold', label: 'σ' }] }),
            (k, z) => { sigma = Math.round(z.re * 20) / 20; refresh(); });
          const right = Fig.plot(ui.plot2, () => {
            const rightSide = sigma > p;
            const top = p < 0 ? 4 : 3;
            return { xr: [-2, 2], yr: [-top, top], ylabel: 'x(t)', traces: [rightSide ? { points: [[-2, 0], [0, 0], ...values(2, t => Math.exp(p * t), 100)] }
              : { points: [...values(0, t => -Math.exp(p * t), 100, -2), [0, 0], [2, 0]], color: 'red' }] };
          });
          function refresh() {
            left.redraw(); right.redraw();
            const items = near() ? [{ l: '提示', v: 'σ 正好在极点上，积分发散', cls: 'hot' }] :
              [stat('数值积分', numeric(), 4), stat('1/(σ − p)', 1 / (sigma - p), 4), { l: '这一块对应的曲线', v: sigma > p ? '从零开始' : '只在过去' }];
            items.push({ l: '虚轴在收敛域里吗', v: (sigma > p ? 0 > p : 0 < p) ? '在' : '不在' });
            U.stats(ui.stats, items);
          }
          U.chips(ui.chips, [{ k: '-2', label: '1/(s + 2)' }, { k: '0.5', label: '1/(s − 0.5)' }], k => { p = +k; sigma = p + 2; refresh(); }, '-2');
          refresh();
        }
      },
      { title: '沿竖线把箭头加回去', lite: { ctl: ['wm'], stat: ['t = 0.5', 't = 2'], hide: ['plot'] }, how: ['选 σ 和加到的最高频率，看 8/[s(s² + 2s + 8)] 的时间曲线逐渐成形。实线是数值积分，虚线是闭式解。',
        '沿 3D 里那一刀，把箭头加回去。现在只加到很慢的几种；往右拖，快的也加进来，蓝线就越贴着虚线。'], ui: 'ctls / plot + plot2 / stats',
        after: ['σ = 1 和 σ = 2 给出同一条曲线：t = 0.5、1、1.187、2 处分别约 0.629、1.257、1.305（峰）、0.969。只加到低频时，曲线没有细节；加得越高越贴近。',
          '虚线是要找回的曲线：半秒约 0.63，两秒约 0.97。能加回去，是因为变换记下了每种转速的箭头有多少。'],
        try: [['把最高频率从 2 拖到 200。', '曲线从一团模糊变成起步、超调的电机曲线。'], ['固定频率 200，拖 σ。', '切口不同，四个时刻的值不变。']], why3: [uses[2][0], uses[2][1], uses[2][2], [['把几项账目分别算再合计。', '播放器把记下的各种音高叠回成一首歌。'], uses[2][3][1]]],
        init(ui) {
          const s = U.controls(ui.ctls, ui.id, [{ k: 'sigma', label: '刀位 σ', min: 0.3, max: 3, step: 0.1, v: 1 }, { k: 'wm', label: '加到最高频率 ω', min: 2, max: 200, log: true, v: 3, fmt: v => v.toFixed(0) }], refresh);
          let curve = [], vals = [];
          function calc() {
            const f = bromwich(F3, s.sigma, s.wm);
            curve = values(3, f, 100); vals = [0.5, 1, Math.PI / W0, 2].map(f);
          }
          const left = Fig.plane(ui.plot, () => ({ xr: [-4, 4], yr: [-6, 6], curves: [{ pts: [c(s.sigma, -Math.min(s.wm, 6)), c(s.sigma, Math.min(s.wm, 6))], color: 'gold', width: 3, arrow: 2 }],
            marks: [{ re: 0, im: 0, kind: 'x' }, { re: -1, im: W0, kind: 'x' }, { re: -1, im: -W0, kind: 'x' }] }));
          const right = Fig.plot(ui.plot2, () => ({ xr: [0, 3], yr: [-0.2, 1.6], ylabel: 'x(t)', traces: [{ points: curve }, { points: values(3, xt, 100), color: 'ink', dash: [5, 5] }] }));
          function refresh() {
            calc(); left.redraw(); right.redraw();
            U.stats(ui.stats, [stat('t = 0.5', vals[0], 3), stat('t = 1', vals[1], 3), stat('t = 1.187', vals[2], 3), stat('t = 2', vals[3], 3)]);
          }
          refresh();
        }
      },
      { title: '为什么可以换成留数', only: 'hard', how: '用一个大半圆把竖线段左边补上。拖 R 和 t，看左弧积分怎样缩小，竖线段怎样趋于留数之和。', ui: 'ctls / plot + plot2 / stats',
        after: '当 F 的分母次数比分子高，且 t 大于 0 时，左侧大弧上的积分随 R 增大趋于零，于是竖线积分等于圈里留数之和。0 处留数是 1，−1 + j√7 处是 −0.5 + j0.189（长度 0.5345），另一个是它的共轭。R 小于约 3.32 时弧还没套住复数极点。',
        try: [['t = 1，把 R 从 2 拖到 30。', '套住三根杆后，两部分之和锁定在约 1.257；弧的部分越来越小。']], why3: uses[2],
        init(ui) {
          const s = U.controls(ui.ctls, ui.id, [{ k: 'R', label: '大弧半径 R', min: 1.5, max: 30, log: true, v: 5, fmt: v => v.toFixed(1) }, { k: 't', label: '时刻 t / s', min: 0.1, max: 3, step: 0.1, v: 1 }], refresh);
          const sg = 1, dists = [1, Math.hypot(2, W0)];
          const h = z => div(mul(F3(z), exp(scale(z, s.t))), c(0, TAU));
          const arc = (R, n) => integral(h, circle(c(sg), R, n, 90, 270));
          const seg = (R, n) => integral(h, line(c(sg, -R), c(sg, R), n));
          const resP = div(c(8), mul(c(-1, W0), c(0, 2 * W0)));                        /* 8 / [p (p − p̄)] */
          const resSum = R => (R > dists[0] ? 1 : 0) + (R > dists[1] ? 2 * mul(resP, exp(scale(c(-1, W0), s.t))).re : 0);
          const bad = R => dists.some(d => Math.abs(R - d) < 0.06);
          let curveR = [], lastT = null;
          function calc() {
            if (lastT === s.t) return; lastT = s.t;
            curveR = Array.from({ length: 71 }, (_, i) => { const R = 1.5 * Math.pow(20, i / 70); return [R, bad(R) ? NaN : abs(arc(R, 240))]; });
          }
          const left = Fig.plane(ui.plot, () => {
            const R = s.R, lim = Math.max(5, R * 1.1);
            return { xr: [sg - lim, sg + lim * 0.4], yr: [-lim, lim], curves: [{ pts: line(c(sg, -R), c(sg, R), 40), color: 'gold', width: 3, arrow: 1 }, { pts: circle(c(sg), R, 120, 90, 270), color: 'blue', arrow: 3 }],
              marks: [{ re: 0, im: 0, kind: 'x' }, { re: -1, im: W0, kind: 'x' }, { re: -1, im: -W0, kind: 'x' }] };
          });
          const right = Fig.plot(ui.plot2, () => { const ys = curveR.map(p => p[1]).filter(Number.isFinite), top = Math.min(1.5, Math.max(0.05, ...ys)); return { xr: [0, 30], yr: [0, top], xlabel: 'R', ylabel: '左弧大小', traces: [{ points: curveR, color: 'blue' }], marks: bad(s.R) ? [] : [{ x: s.R, y: abs(arc(s.R, 400)) }] }; });
          function refresh() {
            calc(); left.redraw(); right.redraw();
            if (bad(s.R)) { U.stats(ui.stats, [{ l: '提示', v: '弧正好压在极点上，换个半径', cls: 'hot' }]); return; }
            const n = Math.max(600, Math.round(40 * s.R)), a = arc(s.R, n), b = seg(s.R, n), sum = add(a, b);
            U.stats(ui.stats, [stat('竖线段', b.re, 4), stat('左弧', a.re, 4), stat('两部分之和', sum.re, 4), stat('圈里留数相加', resSum(s.R), 4), stat('闭式 x(t)', xt(s.t), 4)]);
          }
          refresh();
        }
      },
      { title: '三种算法和虚轴切口', only: 'hard', how: '上图把留数相加、部分分式查表、直接仿真叠在一起。下图换成 G(s) = 8/(s² + 2s + 8)，拖刀到虚轴，切口和主课的频率曲线对上。', ui: 'plot / stats / ctls / plot2 / stats2',
        after: '部分分式写成 1/s − (s + 2)/(s² + 2s + 8)。σ = 0 在收敛域里，代 s = jω 合法；金点是主课第 10 章的频率响应值。',
        try: [['把 σ 从 2 拖到 0。', '切口抬高，到 0 时和点子重合，峰值约 1.51 倍。']], why3: uses[1],
        init(ui) {
          const resP = div(c(8), mul(c(-1, W0), c(0, 2 * W0)));
          const byRes = t => 1 + 2 * mul(resP, exp(scale(c(-1, W0), t))).re;
          const table = t => 1 - Math.exp(-t) * (Math.cos(W0 * t) + Math.sin(W0 * t) / W0);
          const sim = Ctl.step(Ctl.tf([8], [1, 2, 8]), { end: 4, dt: 0.01 });
          const top = Fig.plot(ui.plot, () => ({ xr: [0, 4], yr: [0, 1.5], ylabel: 'x(t)', traces: [
            { points: values(4, byRes, 200), color: 'blue' }, { points: values(4, table, 80), color: 'gold', dash: [8, 6] }, { points: sim, color: 'red', dash: [2, 5] }] }));
          const s = U.controls(ui.ctls, ui.id, [{ k: 'sigma', label: '刀位 σ', min: 0, max: 2, step: 0.05, v: 1 }], refresh2);
          const dots = values(6, w => Ctl.frequency(Ctl.tf([8], [1, 2, 8]), w).mag, 24);
          const bottom = Fig.plot(ui.plot2, () => ({ xr: [0, 6], yr: [0, 1.8], xlabel: 'ω / rad/s', ylabel: '|G(σ + jω)|', traces: [{ points: values(6, w => abs(G2(c(s.sigma, w))), 200) }], marks: dots.map(([x, y]) => ({ x, y, color: 'gold' })) }));
          function refresh2() {
            bottom.redraw();
            let peak = 0, at = 0;
            for (let w = 0; w <= 6; w += 0.01) { const v = abs(G2(c(s.sigma, w))); if (v > peak) { peak = v; at = w; } }
            U.stats(ui.stats2, [stat('切口最高', peak, 3), stat('在 ω', at, 2, 'rad/s'), { l: '虚轴上', v: s.sigma === 0 ? '这就是频率响应' : '还不是虚轴' }]);
          }
          top.redraw();
          const gap = Math.max(...sim.map(([t, v]) => Math.max(Math.abs(v - byRes(t)), Math.abs(table(t) - byRes(t)))));
          U.stats(ui.stats, [{ l: '三条线最大读数差', v: gap < 1e-5 ? $t('小于 0.00001') : U.f(gap, 5) }]);
          refresh2();
        }
      }
    ],
    derive: [
      ['① 从傅里叶到拉普拉斯：', 'x(t) 在 t 小于 0 时为零。固定 σ，对 x(t)e^{−σt} 做傅里叶：<span class="f">∫_{0}^{∞} x e^{−σt}e^{−jωt}dt = ∫_{0}^{∞} x e^{−st}dt</span>只要积分收敛，就得到 X(σ + jω)。'],
      ['② 反变换公式：', '傅里叶反变换给出 x e^{−σt} = (1/2π)∫X(σ + jω)e^{jωt}dω。两边乘 e^{σt}，换元 ds = j dω：<span class="f">x = (1/2πj)∫_{σ−j∞}^{σ+j∞} X(s)e^{st}ds</span>'],
      ['③ 为什么换成留数：', 't 大于 0 时，在左侧补一个半径 R 的大弧。弧上 Re s 不超过 σ，e^{st} 有界；X 按 1/s² 或更快衰减时，弧长乘上界趋于零。分母只比分子高一次时要用更细的估计（若尔当引理），这里不展开。于是竖线积分等于 2πj 乘圈里留数之和。'],
      ['④ t 小于 0：', '这时向右补弧，弧里没有极点，积分为零，所以单边信号在过去确实为零。'],
      ['⑤ 收敛域和傅里叶：', '当虚轴在收敛域里时，X(jω) 就是傅里叶变换；否则代 jω 只是一个解析延拓的值，不是信号的频谱。'],
      ['⑥ 为什么收敛域一定是右半块：', 'x 在 t 小于 0 时为零。|x(t)e^{−st}| = |x(t)|e^{−σt}，和 ω 无关；t ≥ 0 时 σ 越大，它越小。所以某个 σ_1 处绝对收敛，它右边就全部收敛：能算的范围只能是一整块右半平面，边界是一条竖线。对指数信号之和，这条线正好压在最右的极点上；时长有限的信号整个平面都算得出，也就没有极点。'],
      ['⑦ 只加到有限频率，差多少：', '只加到 |ω| ≤ Ω，丢掉的尾巴最多是 (e^{σt}/π)∫_{Ω}^{∞}|X(σ + jω)|dω。本例线上 |X| 约为 8/ω³，上界约 4e^{σt}/(πΩ²)。σ = 1、t = 1、Ω = 8 时上界 0.054，实际差 0.006。换成 σ = 3，实际差 0.077；到 t = 3 更差到 11。理论上哪条竖线都行，数值计算时 e^{σt} 会放大截掉的部分，所以 σ 取在最右极点右边，但别贪大。']
    ],
    ex: { t: '用留数变回时间', stem: 'X(s) = 3/[(s + 1)(s + 3)]。求 t 大于 0 时的 x(t) 和 t = 1 的值，写出收敛域。',
      fig: el => Ctl.plot(el, () => ({ xr: [0, 4], yr: [0, 0.6], ylabel: 'x(t)', traces: [{ points: values(4, t => 1.5 * (Math.exp(-t) - Math.exp(-3 * t))) }] })),
      sol: ['极点 −1 和 −3 都在左半平面，右边信号的收敛域是 Re s 大于 −1。',
        '−1 处留数：3e^{st}/(s + 3) 代 s = −1 得 1.5e^{−t}。',
        '−3 处留数：3e^{st}/(s + 1) 代 s = −3 得 −1.5e^{−3t}。',
        '相加：x(t) = 1.5(e^{−t} − e^{−3t})，t = 1 时约 0.4771。'],
      end: '检查 t = 0：两项抵消，和分母比分子高两次一致；s 很大时 s²X 趋于 3，正是起始斜率。另一条独立核对：X(0) = 1 应当等于曲线下的总面积，1.5 × (1 − 1/3) = 1。虚轴在收敛域里，所以 X(jω) 就是傅里叶变换。' },
    mis: [
      ['拉普拉斯就是傅里叶换了个字母', '多了一个实部 σ 做衰减，适用的信号更多；虚轴在收敛域里时两者才一致。', 'hard'],
      ['有了 X(s) 就够了，不用收敛域', ['同一个式子可对应右边或左边的信号。自控里常用单边变换，默认取右边，才可以省略。', '同一个式子能配两条曲线，看刀在杆子的哪一边。工程里默认从零时刻开始，取右边。']],
      ['任何情况下都可代 s = jω 得频率响应', '只有虚轴在收敛域里，即稳定时才行。不稳定系统代 jω 只是算出一个数。', 'hard'],
      ['σ 越大结果越不同', ['收敛域里任意 σ 给出同一条时间曲线，只是切口形状不同。', '刀挪来挪去，只要在杆子右边，还原的曲线不变。']]
    ],
    flow: [['先压', '乘 e^{−σt}，压住增长', '压住长大的信号', 'x e^{−σt}'], ['再转', '做傅里叶得到 X(s)', '拿转着的箭头去对', 'X(s)'], ['收敛域', '最右极点右侧', '压得住的范围', 'Re s > σ₀'], ['变回来', '竖线积分等于留数和', '几根杆各给一份', 'ΣRes']],
    refs: { cn: '自动控制原理和信号与系统都用拉普拉斯变换；收敛域常在信号与系统里讲。', de: 'Systemtheorie 使用 Laplace-Transformation、Konvergenzbereich、Partialbruchzerlegung。', en: 'Signals and systems 使用 Laplace transform、region of convergence (ROC)、inverse transform by residues。',
      diff: '自控课几乎只用单边变换，常不写收敛域；信号与系统课区分单边和双边。部分德国教材用 p 表示复频率。' },
    link: [['控制入门：拉普拉斯变换', '../控制入门/index.html#ch4']],
    key: [['先压一压，面积才有限', 'w0'], ['收敛域决定是哪条曲线', 'w1'], ['竖线积分等于留数和', 'w3']],
    sum: '拉普拉斯变换是压过的傅里叶；收敛域里任一竖线都能变回时间曲线，且等于圈里留数之和；虚轴在收敛域里就得到频率响应。',
    sumS: '先压住再转；刀在最右那根杆的右边，切在哪都能还原。',
    cheat: [['X(s) = ∫x e^{−st}dt', '单边变换'], ['Re s > σ₀', '右边信号的收敛域'], ['x = (1/2πj)∫X e^{st}ds', '沿收敛域里的竖线'], ['x(t) = ΣRes X e^{st}', 't 大于 0 的留数和']],
    quiz: [
      quiz(['e^{0.5t}（t ≥ 0）要让积分有限，σ 应该？', '信号长大的快慢是 0.5。压的力气 σ 要多大才加得完？'], ['大于 0.5', '小于 0.5', '任意'], 0, ['要让衰减比增长快。', '压得要比长得快。']),
      quiz(['反变换的积分竖线从 σ = 1 挪到 σ = 2（都在收敛域里），x(t)？', '刀从 1 挪到 2，两刀都在杆子右边。变回来的曲线会怎样？'], ['变大', '不变', '变小'], 1, ['两条线之间没有极点。', '两刀中间没有杆子，结果一样。']),
      { ...quiz('1/(s + 2) 的右边信号，收敛域是？', ['Re s 小于 −2', 'Re s 大于 −2', '整个平面'], 1, '在最右极点右侧。'), hard: true },
      { ...quiz('什么时候可以直接代 s = jω 得频率响应？', ['任何时候', '虚轴在收敛域里时', '从不'], 1, '虚轴在收敛域里才和傅里叶一致。'), hard: true }
    ]
  });
})();
