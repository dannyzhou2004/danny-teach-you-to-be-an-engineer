(() => {
  const { quiz, stat, step, line3, ball, values } = TL;
  const TAU = 2 * Math.PI, f = U.f;
  const KPS = ['采样信号的变换', 's 平面卷成 z 平面', '收敛域', '反变换的三种算法'];
  const zOf = (re, im, T) => Cx.exp(Cx.c(re * T, im * T));
  const use = {
    z: ['Z 变换', '电脑里只有一串数，对时间的积分用不上。', '一长串数用一个式子装下，看分母就知道它会不会收住。',
      ['手机隔固定时间读一次加速度来计步。', '驱动器每 0.1 s 读一次转速，再改下一拍的电压。']],
    map: ['混叠', '两支转速不同的箭头，采样后可能给出同一串数。', '知道自己最快能认清多快的抖动，决定要不要先滤波。',
      ['电视里车轮看上去像在倒着转。', '车间测电机抖动，读得太慢会把快抖动当成慢慢晃。']],
    roc: ['收敛域', '同一个分式可以对应两串完全不同的数。', '说清在哪个范围里，这串数加得出结果。',
      ['账本从今天往后记，和往过去倒着翻，是两本账。', '控制器只管开机以后的数，所以认圆外那一块。']],
    inv: ['反变换', '光看分式，看不出第 5 拍是多少。', '把式子拆回一拍一拍的数，和递推逐拍对上。',
      ['把分期账的总式子拆回每个月该付多少。', '调试数字控制器时，拿前几拍的数核对程序。']]
  };

  /* s 平面：横竖比例不同，只给这一章用。read() 返回 { re, im, T } */
  const XR = [-25, 10], YR = [-80, 80];
  function sPlane(el, read, change) {
    let F;
    const view = U.canvas(el, Ctl.complexHeight, ({ ctx, w, h }) => {
      const { re, im, T } = read(), gap = TAU / T;
      F = U.frame(ctx, { x: 44, y: 24, w: w - 58, h: h - 64 }, { xr: XR, yr: YR, xlabel: 'σ / s⁻¹', axes0: true });
      U.text(ctx, $t('ω / rad/s'), 44, 11, U.C.mut, 'left', 12);
      F.clip();
      ctx.save(); ctx.fillStyle = U.C.blue; ctx.globalAlpha = 0.1;
      const top = Math.max(F.Y(gap / 2), F.box.y), bottom = Math.min(F.Y(-gap / 2), F.box.y + F.box.h);
      ctx.fillRect(F.box.x, top, F.box.w, bottom - top); ctx.restore();
      for (let n = -6; n <= 6; n++) U.hline(ctx, F, (n + 0.5) * gap, U.C.mut, [3, 5], 1);
      U.vline(ctx, F, 0, U.C.gold, [], 2.2);
      for (let n = -13; n <= 13; n++) {
        const y = im + n * gap;
        if (!n || y < YR[0] || y > YR[1]) continue;
        ctx.save(); ctx.strokeStyle = U.C.red; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(F.X(re), F.Y(y), 4.5, 0, TAU); ctx.stroke(); ctx.restore();
      }
      U.dot(ctx, F, re, im, U.C.blue, 7);
      F.unclip();
    });
    const cv = view.cv;
    cv.setAttribute('aria-label', $t('拖动 s 平面的点，也可用方向键'));
    cv.tabIndex = 0; cv.setAttribute('role', 'group'); cv.style.touchAction = 'none'; cv.style.cursor = 'grab';
    const set = (x, y) => change(Math.max(-20, Math.min(4, x)), Math.max(YR[0], Math.min(YR[1], y)));
    const move = e => {
      if (!F) return; const r = cv.getBoundingClientRect(), b = F.box;
      set(XR[0] + (e.clientX - r.left - b.x) / b.w * (XR[1] - XR[0]), YR[1] - (e.clientY - r.top - b.y) / b.h * (YR[1] - YR[0]));
    };
    cv.addEventListener('pointerdown', e => { cv.focus({ preventScroll: true }); cv.setPointerCapture(e.pointerId); move(e); });
    cv.addEventListener('pointermove', e => { if (cv.hasPointerCapture(e.pointerId)) move(e); });
    cv.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key]; if (!d) return;
      e.preventDefault(); const p = read(); set(p.re + d[0], p.im + d[1]);
    });
    return view;
  }

  M3D.story('zt-roll', {
    title: 's 平面的带子卷成 z 平面的圆盘', cam: { th: 0.18, ph: 0.95 },
    steps: [
      step('一条竖线卷成圆', '沿虚轴一直往上走，每拍看到的箭头怎么转？',
        'σ = 0 时 |z| = 1，每拍转角 θ = ωT。T = 0.1 s 时，ω 从 −31.4 到 31.4 rad/s，θ 正好走完 −π 到 π。这一段竖线卷起来就是单位圆。',
        '金线上的点，箭头不缩也不胀。把这段金线弯过来，就是一个半径为 1 的圆。',
        '虚轴卷成单位圆。', ['单位圆', '要知道每拍长短不变的情形落在哪里。', '一眼分出衰减、等幅和增长。', ['秒针一格一格跳，一圈后回到原处。', '数字滤波器的频率响应就在单位圆上读。']],
        { ks: '这段竖线卷成一个圆。', g: quiz('这段竖线的最上端和最下端，卷起来以后在哪？', ['落在圆的同一点', '落在圆心两侧', '缩到圆心'], 0, '两端的角是 π 和 −π，指同一个方向。'), gs: { why: '一头往左转半圈，一头往右转半圈，停在同一处。' } }),
      step('左边一条变小圆', '换一条带衰减的竖线，卷出来有多大？',
        '蓝线取 σ = −5 s⁻¹，卷成半径 e^{−0.5} ≈ 0.607 的圆。σ 越负圆越小；σ 为正的竖线卷到单位圆外面。',
        '左边那条蓝线弯过来是个小圆，半径大约 0.61。越靠左缩得越快：这一条每过一拍只剩大约六成。',
        '左右位置定半径。', ['半径', '要知道一拍之内缩掉多少。', '从 z 的长度直接读衰减快慢。', ['热水每过一分钟，和室温的差只剩原来的几成。', '小电机的速度偏差每拍乘 0.819。']]),
      step('整条带子贴上去', '两条竖线之间的那些点，都去了哪里？',
        '高 2π/T = 62.8 rad/s、σ ≤ 0 的水平带一起卷起来，正好铺满单位圆盘一次。σ 越来越负时，像点挤向圆心。',
        '整条带子一起弯过来，刚好铺满圆盘。带子最左边那些点，都挤到圆心附近。',
        '一条带子铺满整个圆盘。', ['主带', '要分清哪些频率采样后还认得出。', '把可分辨的范围画出来：±31.4 rad/s。', ['钟面一圈就把十二个钟点全占满。', '10 Hz 采样时，只有 ±5 Hz 以内的正弦能分清。']]),
      step('上面一条带子盖在同一处', '带子外面还有点，它们落到哪里？',
        '把 ω 加上 62.8 rad/s 的第二条带子同样卷起来。它落在同一个圆盘上，只是角多走了一整圈。两个球原来隔一层，卷完上下对齐。',
        '上面那条红带子每拍正好多转一整圈，卷过来盖在同一处。两个小球就对齐了；红层画得高一点，只为看清。',
        '一层叠一层，这就是混叠。', use.map,
        { note: '两层实际完全重合，这里把红层抬高一点，只为看清叠了两层。' }),
      step('逐拍看两支箭头', '叠到一起以后，还分得出原来是哪一层吗？',
        '两支箭头的角速度是 10 rad/s 和 72.8 rad/s。快的那支每拍多转一整圈；只在整拍时刻留下记录，两次记录总在同一点。画面放慢了 20 倍。',
        '一慢一快两支箭头一起转，每到一拍记一下位置，记下的点总是重在一起。画面放慢了 20 倍。',
        '只看整拍，分不开。', use.z)
    ],
    build(W) {
      const T0 = 0.1, R0 = 1.25, CX = 1.45, LF = 0.38;
      const xf = s => -1.15 + s * 0.085;
      const at = (s, th, m, y, z0 = 0) => {
        const r = R0 * Math.exp(s * T0), x = xf(s) * (1 - m) + (CX + r) * m, L = LF * (1 - m) + r * m, off = z0 * (1 - m);
        return m < 1e-4 ? [x, y, -L * th + off] : [x + L * (Math.cos(m * th) - 1) / m, y, -L * Math.sin(m * th) / m + off];
      };
      function sheet(color, opacity = 0.45, ns = 16, nt = 64) {
        const xyz = new Float32Array(3 * (ns + 1) * (nt + 1)), geo = new W.T.BufferGeometry(), idx = [];
        for (let a = 0; a < ns; a++) for (let b = 0; b < nt; b++) { const k = a * (nt + 1) + b; idx.push(k, k + nt + 1, k + 1, k + 1, k + nt + 1, k + nt + 2); }
        const attr = new W.T.BufferAttribute(xyz, 3); geo.setAttribute('position', attr); geo.setIndex(idx);
        const mesh = W.add(new W.T.Mesh(geo, new W.T.MeshBasicMaterial({ color, transparent: true, opacity, side: W.T.DoubleSide, depthWrite: false })));
        mesh.frustumCulled = false;
        return { mesh, draw(m, y, z0, lift) {
          let i = 0;
          for (let a = 0; a <= ns; a++) for (let b = 0; b <= nt; b++, i += 3) {
            const p = at(-20 + 20 * a / ns, -Math.PI + TAU * b / nt, m, y, z0); p[1] += lift; xyz.set(p, i);
          }
          attr.needsUpdate = true; geo.computeBoundingSphere();
        } };
      }
      const strip = sheet(0x3f7fc4), upper = sheet(0xd96a55);
      const ghost = sheet(0x3f7fc4, 0.14), ghostUp = sheet(0xd96a55, 0.14);   /* 卷之前的原样，留在左边对照 */
      const flatG = line3(W, 0x8a7440, 145, true), flatB = line3(W, 0x41668f, 145, true);
      const gold = line3(W, 0xf2b134, 145, true), blue = line3(W, 0x4f9be8, 145, true), ring = line3(W, 0xf2b134, 145, true);
      const axes = [line3(W, 0x8b98a8, 2), line3(W, 0x8b98a8, 2)];
      axes[0].draw([[CX - 1.5, 0.02, 0], [CX + 1.5, 0.02, 0]]); axes[1].draw([[CX, 0.02, -1.5], [CX, 0.02, 1.5]]);
      const beadG = ball(W, 0xf2b134, 0.085), beadB = ball(W, 0x4f9be8, 0.085), beadR = ball(W, 0xe05a48, 0.085);
      const slow = W.arrow(0xf2b134), fast = W.arrow(0xe05a48);
      const shots = Array.from({ length: 6 }, () => ball(W, 0xf2b134, 0.11)), shotsR = Array.from({ length: 6 }, () => ball(W, 0xe05a48, 0.065));
      const curve = (s, m, y) => values(Math.PI, th => at(s, th, m, y), 144, -Math.PI).map(p => p[1]);
      let index = 0, t = 0;
      function paint() {
        const m = Math.max(0, Math.min(1, (t - 0.6) / 3.2));
        const mg = index ? 1 : m, mb = index > 1 ? 1 : m, ms = index > 2 ? 1 : m, mu = index > 3 ? 1 : m;
        gold.draw(curve(0, mg, 0.09));
        blue.draw(curve(-5, mb, 0.1));
        ring.draw(curve(0, 1, 0.09));
        flatG.draw(curve(0, 0, 0.04));
        flatB.draw(curve(-5, 0, 0.05));
        ghost.draw(0, 0.01, 0, 0);
        ghostUp.draw(0, 0.01, -TAU * LF, 0);
        strip.draw(ms, 0.03, 0, 0);
        upper.draw(mu, 0.03, -TAU * LF, 0.34 * mu + 0.5 * Math.sin(Math.PI * mu));
        const th = Math.sin(t * 0.55) * 2.9;
        beadG.at(at(0, th, mg, 0.16));
        beadB.at(at(-5, 1.0 + 0.6 * Math.sin(t * 0.5), mb, 0.17));
        const phi = 1.0 + 0.8 * Math.sin(t * 0.45);
        beadG.show(index < 3); beadB.show(index === 1 || index === 3); beadR.show(index === 3);
        if (index === 3) {
          beadB.at(at(-5, phi, 1, 0.17));
          beadR.at(at(-5, phi, mu, 0.17 + 0.34 * mu, -TAU * LF));
        }
        const sim = t / 20, beat = Math.floor(sim / T0), a1 = 10 * sim, a2 = (10 + TAU / T0) * sim;
        if (index === 4) {
          W.setArrow(slow, [CX, 0.22, 0], [R0 * Math.cos(a1), 0, -R0 * Math.sin(a1)]);
          W.setArrow(fast, [CX, 0.3, 0], [0.82 * R0 * Math.cos(a2), 0, -0.82 * R0 * Math.sin(a2)]);
        } else slow.visible = fast.visible = false;
        shots.forEach((s, k) => {
          const n = beat - k, on = index === 4 && n >= 0;
          s.show(on); shotsR[k].show(on);
          if (on) { const p = [CX + R0 * Math.cos(n), 0.2, -R0 * Math.sin(n)]; s.at(p); shotsR[k].at([p[0], 0.29, p[2]]); }
        });
        const w = th / T0;
        W.hud(M3D.rows(index === 0 ? [['ω', f(w, 1, 'rad/s')], ['每拍转角', f(th * 180 / Math.PI, 0, '°')], ['|z|', '1']]
          : index === 1 ? [['蓝线 σ', f(-5, 0, 's⁻¹')], ['蓝圆半径', f(Math.exp(-0.5), 3)], ['金圆半径', '1']]
          : index === 2 ? [['带子高度', f(TAU / T0, 1, 'rad/s')], ['最左边的半径', f(Math.exp(-20 * T0), 3)]]
          : index === 3 ? [['金蓝层 ω', f(phi / T0, 1, 'rad/s')], ['红层 ω', f((phi + TAU) / T0, 1, 'rad/s')], ['两者的 z', Cx.f(zOf(-5, phi / T0, T0))]]
          : [['节拍 k', String(beat)], ['慢箭头每拍转', f(180 / Math.PI, 1, '°')], ['快箭头每拍转', f(360 + 180 / Math.PI, 1, '°')]]));
      }
      return {
        step(i) {
          index = i; t = 0;
          W.extent = i === 3 ? [[-2.9, 2.85], [0, 0.95], [-3.6, 1.35]] : i === 4 ? [[0, 2.9], [0, 0.45], [-1.45, 1.45]] : [[-2.9, 2.85], [0, 0.45], [-1.45, 1.45]];
          gold.show(i < 4); blue.show(i > 0 && i < 4); ring.show(i === 4); strip.mesh.visible = i >= 2; upper.mesh.visible = i === 3;
          flatG.show(i < 4); flatB.show(i > 0 && i < 4); ghost.mesh.visible = i === 2 || i === 3; ghostUp.mesh.visible = i === 3;
          W.label('zc', 'z 平面', [CX - 1.3, 0.1, -1.25], 'dim');
          if (i === 0) W.label('g', '金线 σ = 0', [-1.15, 0.2, 1.25], 'cur');
          if (i === 1) W.label('b', '蓝线 σ = −5', [-1.65, 0.2, 1.25], 'blue');
          if (i === 2) W.label('s', '一条带子', [-2.2, 0.2, 0.2]);
          if (i === 3) { W.label('s', '这一层', [-2.2, 0.2, 0.9], 'blue'); W.label('u', '上面一层', [-2.2, 0.5, -2.3], 'red'); }
          if (i === 4) { W.label('slow', '金 · 慢', [CX + 1.45, 0.3, 0.55], 'cur'); W.label('fast', '红 · 快', [CX - 1.45, 0.3, 0.7], 'red'); }
          paint();
        },
        update(dt) { if (dt > 0) { t += dt; if (index === 4 && t > 240) t = 0; paint(); } }
      };
    }
  });

  /* 反变换的三种算法 */
  const longDivide = (a, n) => {
    /* (1 − a)z^{−1} 除以 1 − (1 + a)z^{−1} + a z^{−2}，逐项取商，再减去商乘除数 */
    const rest = [0, 1 - a], q = [];
    for (let k = 0; k <= n; k++) {
      const lead = rest[k] || 0; q.push(lead);
      rest[k + 1] = (rest[k + 1] || 0) + (1 + a) * lead;
      rest[k + 2] = (rest[k + 2] || 0) - a * lead;
    }
    return q;
  };
  const residue = (a, n) => {
    const path = Cx.circle(Cx.c(0), 1.5, 360);
    const X = z => Cx.div(Cx.scale(z, 1 - a), Cx.mul(Cx.sub(z, Cx.c(1)), Cx.sub(z, Cx.c(a))));
    return Array.from({ length: n + 1 }, (_, k) => Cx.div(Cx.integral(z => Cx.mul(X(z), Cx.pow(z, k - 1)), path), Cx.c(0, TAU)).re);
  };

  Course.chapter({
    id: 'ch7', n: 7, lite: true, t: 'Z 变换', de: 'z-Transformation', s: '每 0.1 s 看一眼，s 平面就卷成一个圆',
    h: '每 0.1 s 看一眼，拉普拉斯变换就成了 Z 变换',
    lede: ['主课里 z^{−1} 是“晚一拍”的记号。它其实从拉普拉斯变换长出来：把采样得到的脉冲串代进去，e^{sT} 反复出现，记成 z 就得到 Z 变换。这一章看清 s 平面怎样卷成 z 平面、丢掉了什么、怎样变回来。',
      '电脑不是一直盯着指针，而是每 0.1 s 看一眼，手里只有一串数。这一章看那支会转的箭头改成一拍跳一次以后，哪些还认得出，哪些认不出了。'],
    open: {
      q: ['s 平面上两个点实部相同，虚部相差 62.8 rad/s。每 0.1 s 读一次，从读到的数里分得出来吗？', '两支箭头，一支每秒比另一支多转 10 圈。每 0.1 s 看一眼，从看到的位置分得出谁是谁吗？'],
      o: ['分得出，转得快的那串数变化更快', '分不出，两串数一个不差', '要看箭头有没有在缩短'], a: 1,
      ans: ['分不出。两点满足 e^{(s + j2π/T)kT} = e^{skT}，因为多出的因子是整数圈。T = 0.1 s 时 2π/T = 62.8 rad/s，每个整拍上两串数逐项相等；两条连续曲线只在拍与拍之间不同。',
        '分不出。快的那支在两拍之间正好多转一整圈，再看时又指向同一个方向。每一拍都这样，两串读数完全相同。'],
      can: ['采样信号的拉普拉斯变换为什么会变成 Z 变换？', 's 平面的哪些点落到 z 平面的同一处？', '拿到一个 X(z)，怎样变回一串数？']
    },
    kp: KPS, story: 'zt-roll',
    pre: [['控制入门：差分方程与 Z 变换', '../控制入门/index.html#ch16'], ['控制入门：离散系统的稳定', '../控制入门/index.html#ch17'], 'ch6'],
    intu: { p: [
      ['采样器在 t = 0、T、2T……读数。把读数看成一串强度为 x(kT) 的冲激，它的拉普拉斯变换是 Σ x(kT)e^{−skT}：积分变成了求和。式子里 s 只以 e^{sT} 的样子出现，记 z = e^{sT}，就得到 X(z) = Σ x[k]z^{−k}。',
        '每一拍读一个数。变换就是给第 k 拍的数配一支箭头：每晚一拍，箭头就多转一次、多缩一次。再把它们头尾相接加起来。'],
      ['z 的长度是 e^{σT}，角是 ωT。实部管一拍缩放多少，虚部管一拍转多少。转角差整数圈的两个 s，落到同一个 z。',
        '一拍之内箭头缩到几成、转过几度，记成一支新箭头 z。以后每过一拍，只要再乘它一次。']
    ], why3: use.z },
    eq: [
      ['X(z) = Σ x[k] z^{−k}', '单边 Z 变换，k 从 0 加到无穷；x[k] = x(kT)。只在级数收敛的区域里成立。'],
      ['z = e^{sT}', '长度 e^{σT}，角 ωT（弧度）。T 是采样周期，单位 s。'],
      ['s 与 s + j2πn/T 同一个 z', 'n 是任意整数。采样以后两者分不开，这就是混叠。'],
      ['x[k] = Σ Res X(z)z^{k−1}', '右边序列，k ≥ 0；留数取遍围住全部极点的圆内各点。']
    ],
    ana: { p: ['s 平面里那支一直在转的箭头，现在每一拍拍一张照片。照片上只看得到它这一拍转到哪、还剩多长。'],
      rows: [['采样周期', '两张照片隔多久'], ['z', '一拍里缩几成、转几度'], ['单位圆', '每拍长短都不变的那一圈'], ['混叠', '两支箭头在每张照片里都重合']] },
    w: [
      { title: '读数撑起长条，和面积叠在一起', adv: false, lite: { ctl: [], stat: ['长条面积：逐项加', '多出的部分'] },
        how: ['蓝线是 e^{−(2+s)t}，也就是信号 e^{−2t} 乘上试探箭头 e^{−st}（这里 s 取实数）。金色长条是每拍读数撑起的面积，总面积是 T 乘 Σ x(kT)e^{−skT}。',
          '蓝线是一条往下掉的曲线，金色长条是每隔一段看一眼、拿读数搭起来的。点三个按钮：看得越勤，长条越贴近蓝线。'],
        ui: 'chips / ctls / plot / stats',
        after: ['长条高度取在每拍开头，所以总面积偏大；T 很小时多出约 T/2。T → 0 时 T·X(e^{sT}) → 1/(s + 2)。读数里前两个面积分别逐项加和用公比公式算出，应当相同。',
          '每根长条只用开头那个数，曲线却一路往下掉，所以长条总多出一点。一直盯着看，总面积是 0.333；每 0.5 s 看一眼，变成 0.644。'],
        try: [['s 保持 1，T 依次点 0.5、0.1、0.01。', '总面积从 0.644 降到 0.386、0.338，靠近连续的 0.333。']],
        why3: use.z,
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [
            { k: 'T', label: '采样周期 T', min: 0.01, max: 0.5, step: 0.01, v: 0.5, fmt: v => f(v, 2, 's') },
            { k: 's', label: '试探的 s（实数）', min: 0, max: 3, step: 0.1, v: 1, fmt: v => f(v, 1, 's⁻¹') }], refresh);
          const view = U.canvas(ui.plot, 230, ({ ctx, w, h }) => {
            const F = U.frame(ctx, { x: 43, y: 14, w: w - 61, h: h - 52 }, { xr: [0, 3], yr: [0, 1.1], xlabel: 't / s' }), rate = st.s + 2;
            F.clip(); ctx.save(); ctx.fillStyle = ctx.strokeStyle = U.C.gold;
            for (let k = 0; k * st.T < 3 - 1e-9; k++) {
              const x = F.X(k * st.T), wd = F.X((k + 1) * st.T) - x, y = F.Y(Math.exp(-rate * k * st.T));
              ctx.globalAlpha = 0.34; ctx.fillRect(x, y, wd, F.Y(0) - y);
              if (wd > 5) { ctx.globalAlpha = 1; ctx.strokeRect(x, y, wd, F.Y(0) - y); }
            }
            ctx.restore(); U.path(ctx, F, values(3, t => Math.exp(-rate * t)), U.C.blue, 2.4); F.unclip();
          });
          U.chips(ui.chips, ['0.5', '0.1', '0.01'].map(k => ({ k, label: 'T = ' + k })), k => st.set({ T: +k }), '0.5');
          function refresh() {
            view.redraw();
            const rate = st.s + 2, closed = st.T / -Math.expm1(-rate * st.T);
            let sum = 0;
            for (let k = 0; k < 40000; k++) { const v = Math.exp(-rate * k * st.T); sum += st.T * v; if (v < 1e-12) break; }
            U.stats(ui.stats, [stat('长条面积：逐项加', sum, 4), stat('长条面积：公比公式', closed, 4),
              stat('连续的拉普拉斯值 1/(s + 2)', 1 / rate, 4), stat('多出的部分', sum - 1 / rate, 4)]);
          }
          refresh();
        } },
      { title: '拖 s 平面的点，看它卷到哪里', adv: false, lite: { ctl: [], stat: ['长度 |z|', '落在'], chip: ['h', 'up', 'down'] },
        how: ['左图是 s 平面（横竖比例不同），实心点可以拖或用方向键，红圈是上下相隔 2π/T 的其他层。右图是 z = e^{sT}。下图把实心点和它上面一层画成时间波形，圆点是整拍读数。',
          '左图的蓝点是一种转法，右图是每 0.1 s 看一眼以后的那支箭头 z。拖蓝点，或点“上移一层”；下图里蓝线和红线是上下两层的波形，圆点是每拍看到的数。'],
        ui: 'chips / chips2 / ctls / plot + plot2 / plot3 / stats',
        after: ['竖线 σ = 常数映成半径 e^{σT} 的圆；一条高 2π/T 的水平带铺满整个 z 平面一次。带外的点与带内某点完全重合，信息在采样那一刻就丢了，后面怎么算都补不回来。',
          '左右位置定圆的大小，上下位置定指向几点钟。往上走一层，每拍正好多转一整圈，所以右图纹丝不动，下图圆点仍然重合。'],
        guess: { q: ['T = 0.1 s 时，把点竖直往上搬 62.8 rad/s，右图的点去哪？', '点往上搬一层，右图的点会怎样？'], o: ['绕一整圈回到原处', '跑到圆外', '缩向圆心'], a: 0,
          why: ['角 ωT 增加 2π，方向没变；长度只看 σ，也没变。', '多转了整整一圈，停下来还是原来的方向。长短只看左右位置。'] },
        try: [['依次点 −2、j15.7、j31.4、−2 + j31.4。', '右图落在 0.819、j、−1、−0.819。'], ['点 −1 + j2.65，再点“上移一层”。', '左图的点跳上去，右图纹丝不动，下图圆点仍然全部重合。']],
        why3: use.map,
        init(ui) {
          let re = -1, im = Math.sqrt(7);
          const st = U.controls(ui.ctls, ui.id, [{ k: 'T', label: '采样周期 T', min: 0.05, max: 0.5, step: 0.01, v: 0.1, fmt: v => f(v, 2, 's') }], refresh);
          const unpress = el => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
          const left = sPlane(ui.plot, () => ({ re, im, T: st.T }), (a, b) => { re = a; im = b; unpress(ui.chips); refresh(); });
          const right = Fig.plane(ui.plot2, () => {
            const z = zOf(re, im, st.T), R = Math.max(1.35, Cx.abs(z) * 1.15);
            return { xr: [-R, R], yr: [-R, R], xlabel: '实部', ylabel: '虚部',
              curves: [{ pts: Cx.circle(Cx.c(0), 1, 120), color: 'gold', dash: [5, 4], width: 1.6 }, { pts: Cx.circle(Cx.c(0), Math.exp(re * st.T), 120), color: 'mut', width: 1 }],
              arrows: [{ to: z }], marks: [{ re: z.re, im: z.im, label: 'z' }] };
          });
          const waves = Ctl.plot(ui.plot3, () => {
            const end = 5 * st.T, top = im + TAU / st.T, lim = 1.15 * Math.max(1, Math.exp(re * end));
            const curve = w => values(end, t => Math.exp(re * t) * Math.cos(w * t), 500);
            return { xr: [0, end], yr: [-lim, lim], ylabel: '实部波形', traces: [{ points: curve(top), color: 'red', dash: [5, 4] }, { points: curve(im) }],
              marks: Array.from({ length: 6 }, (_, k) => ({ x: k * st.T, y: Math.exp(re * k * st.T) * Math.cos(im * k * st.T) })) };
          }, 200);
          const presets = { a: [0, 0], b: [-2, 0], c: [1, 0], d: [0, 5 * Math.PI], e: [0, 10 * Math.PI], g: [-2, 10 * Math.PI], h: [-1, Math.sqrt(7)] };
          U.chips(ui.chips, [['a', 's = 0'], ['b', '−2'], ['c', '1'], ['d', 'j15.7'], ['e', 'j31.4'], ['g', '−2 + j31.4'], ['h', '−1 + j2.65']].map(([k, label]) => ({ k, label })), k => { [re, im] = presets[k]; refresh(); }, 'h');
          U.chips(ui.chips2, [{ k: 'up', label: '上移一层' }, { k: 'down', label: '下移一层' }], k => {
            const next = im + (k === 'up' ? 1 : -1) * TAU / st.T;
            if (next >= YR[0] && next <= YR[1]) im = next;
            unpress(ui.chips); unpress(ui.chips2); refresh();
          });
          function refresh() {
            left.redraw(); right.redraw(); waves.redraw();
            const z = zOf(re, im, st.T);
            U.stats(ui.stats, [{ l: 's', v: Cx.f(Cx.c(re, im)) }, { l: 'z = e^{sT}', v: Cx.f(z, 3) }, stat('长度 |z|', Cx.abs(z), 3),
              stat('层与层相隔 2π/T', TAU / st.T, 1, 'rad/s'), { l: '落在', v: Math.abs(re) < 1e-6 ? '圆周上' : re < 0 ? '圆内' : '圆外' }]);
          }
          refresh();
        } },
      { title: '同一个分式，两串不同的数', only: 'hard', adv: false,
        how: '选右边序列 a^k（k ≥ 0）或左边序列 −a^k（k < 0）。右图把 x[k]z^{−k} 一项项头尾相接，金点是分式 z/(z − a) 的值。拖左图的 z：进蓝色区域，折线收到金点；出去就越走越远。',
        ui: 'chips / ctls / plot + plot2 / plot3 / stats',
        after: '收敛域由半径 |a| 的圆划开：右边序列在圆外，左边序列在圆内。对照第 6 章：竖线卷成圆，右侧变成圆外。单位圆落在收敛域里，才能代 z = e^{jωT} 读频率响应。',
        try: [['右边序列、a = 0.8，把 z 从圆外拖进半径 0.8 的圆里。', '折线从收向金点变成越甩越远。'], ['把 a 调到 1.2。', '收敛域缩到半径 1.2 以外，单位圆不再在里面。']],
        why3: use.roc,
        init(ui) {
          let side = 'right', z = Cx.c(1.1, 0.5);
          const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: 'a', min: 0.2, max: 1.5, step: 0.05, v: 0.8, fmt: v => f(v, 2) },
            { k: 'n', label: '加到第几项', min: 1, max: 60, step: 1, v: 25, fmt: v => String(v) }], refresh);
          const term = k => side === 'right' ? Cx.pow(Cx.div(Cx.c(st.a), z), k) : Cx.scale(Cx.pow(Cx.div(z, Cx.c(st.a)), k + 1), -1);
          const sums = () => {
            const out = [Cx.c(0)];
            for (let k = 0; k < st.n; k++) out.push(Cx.add(out[k], term(k)));
            return out;
          };
          const target = () => Cx.div(z, Cx.sub(z, Cx.c(st.a)));
          const plane = Fig.plane(ui.plot, () => ({ xr: [-1.8, 1.8], yr: [-1.8, 1.8], xlabel: '实部', ylabel: '虚部',
            zones: [{ r: side === 'right' ? [st.a, Infinity] : [0, st.a] }],
            curves: [{ pts: Cx.circle(Cx.c(0), st.a, 120), width: 1.6 }, { pts: Cx.circle(Cx.c(0), 1, 120), color: 'gold', dash: [5, 4], width: 1.6 }],
            marks: [{ re: st.a, im: 0, kind: 'x', label: 'a' }, { re: z.re, im: z.im, key: 'z', label: 'z' }] }),
          (key, p) => { z = Cx.abs(p) < 0.05 ? Cx.c(0.05) : Cx.c(p.re, p.im); refresh(); });
          const walk = Fig.plane(ui.plot2, () => {
            const s = sums(), g = target(), ok = Cx.abs(g) < 8;
            const near = s.filter(p => Cx.abs(p) < 8), all = [...near, ok ? g : Cx.c(0), Cx.c(0)];
            const xs = all.map(p => p.re), ys = all.map(p => p.im);
            const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
            const half = 0.6 * Math.max(1.5, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
            const clip = p => Cx.c(Math.max(-60, Math.min(60, p.re)), Math.max(-60, Math.min(60, p.im)));
            return { xr: [cx - half, cx + half], yr: [cy - half, cy + half], xlabel: '实部', ylabel: '虚部',
              curves: [{ pts: s.map(clip), width: 1.6 }, { pts: s.map(clip), dots: true, width: 1 }],
              marks: ok ? [{ re: g.re, im: g.im, color: 'gold', label: '分式的值' }] : [] };
          });
          const seq = Fig.stem(ui.plot3, () => {
            const pts = Array.from({ length: 21 }, (_, i) => { const k = i - 10; return [k, side === 'right' ? (k >= 0 ? st.a ** k : 0) : (k < 0 ? -(st.a ** k) : 0)]; });
            const lim = Math.min(12, Math.max(1.1, ...pts.map(p => Math.abs(p[1]))));
            return { xr: [-10.5, 10.5], yr: [-lim * 1.1, lim * 1.1], xlabel: 'k', ylabel: 'x[k]', sets: [{ points: pts }] };
          }, 170);
          U.chips(ui.chips, [{ k: 'right', label: '右边序列 a^k' }, { k: 'left', label: '左边序列 −a^k' }], k => {
            side = k; z = k === 'right' ? Cx.c(1.1, 0.5) : Cx.c(0.35, 0.3); refresh();
          }, 'right');
          function refresh() {
            plane.redraw(); walk.redraw(); seq.redraw();
            const q = side === 'right' ? st.a / Cx.abs(z) : Cx.abs(z) / st.a, s = sums().at(-1), g = target();
            const show = v => Cx.abs(v) > 1e3 ? $t('很大') : Cx.f(v, 3);
            const circle = side === 'right' ? st.a < 1 : st.a > 1;
            U.stats(ui.stats, [{ l: '接到这里', v: show(s) }, { l: '分式 z/(z − a)', v: show(g) }, stat('每一项是前一项长度的几倍', q, 3),
              { l: '级数', v: Math.abs(q - 1) < 1e-3 ? '正在边界上' : q < 1 ? '收敛' : '发散', cls: q < 0.999 ? 'ok' : 'hot' },
              { l: '单位圆在收敛域里吗', v: circle ? '在' : '不在' }]);
          }
          refresh();
        } },
      { title: '三种办法变回来，叠在逐拍递推上', only: 'hard', adv: false,
        how: 'X(z) = (1 − a)z/[(z − 1)(z − a)]，a = e^{−2T}。它是 1/(0.5s + 1) 带零阶保持、输入单位阶跃时的采样输出。选一种反变换；蓝竖线是逐拍递推，外面的金圈是选中的算法。',
        ui: 'chips / chips2 / ctls / plot / row / stats',
        after: 'T = 0.1 s 时三条路径都给：k = 1 为 0.181，5 为 0.632，10 为 0.865，正是 1 − e^{−2t} 在 0.1 s、0.5 s、1 s 的值。虚线波纹同样穿过所有采样点，X(z) 分不出它和真实响应。',
        guess: { q: '真实曲线在两拍之间鼓起一下，整拍时又回到原值。X(z) 会变吗？', o: ['不会变', '整体变大', '多出一个极点'], a: 0, why: 'X(z) 只由整拍读数决定，拍间发生什么它看不见。' },
        try: [['依次切换三种办法。', '金圈一直套在蓝点外面。'], ['打开“拍间波纹”，再把 T 拖到 0.5 s。', '圆点照样对得上，两点之间可以完全两样。']],
        why3: use.inv,
        init(ui) {
          let method = 'long', wave = false;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'T', label: '采样周期 T', min: 0.05, max: 0.5, step: 0.01, v: 0.1, fmt: v => f(v, 2, 's') }], refresh);
          const N = 15, a = () => Math.exp(-2 * st.T);
          const recur = () => { const y = [0]; for (let k = 0; k < N; k++) y.push(a() * y[k] + (1 - a())); return y; };
          const pick = () => method === 'long' ? longDivide(a(), N) : method === 'part' ? Array.from({ length: N + 1 }, (_, k) => 1 - a() ** k) : residue(a(), N);
          const view = Fig.stem(ui.plot, () => {
            const smooth = values(N, k => 1 - Math.exp(-2 * k * st.T), 300);
            const traces = [{ points: smooth, color: 'mut', dash: [5, 4] }];
            if (wave) traces.push({ points: values(N, k => 1 - Math.exp(-2 * k * st.T) + 0.13 * Math.sin(Math.PI * k), 450), color: 'red', dash: [3, 3] });
            return { xr: [-0.6, N + 0.6], yr: [-0.12, 1.2], xlabel: '拍号 k', ylabel: 'x[k]', traces,
              sets: [{ points: pick().map((v, k) => [k, v]), color: 'gold', dot: 7 }, { points: recur().map((v, k) => [k, v]), dot: 3 }] };
          }, 250);
          U.chips(ui.chips, [{ k: 'long', label: '长除法' }, { k: 'part', label: '部分分式' }, { k: 'res', label: '留数' }], k => { method = k; refresh(); }, 'long');
          U.check(ui.chips2, '拍间波纹：另一条过同样读数的曲线', false, on => { wave = on; view.redraw(); });
          function refresh() {
            view.redraw();
            const q = a(), y = pick(), r = recur(), worst = Math.max(...y.map((v, k) => Math.abs(v - r[k])));
            const lines = method === 'long'
              ? [$t('分子、分母都按 z^{−1} 写，做竖式除法，一次取出一项。'),
                $t`商的前三项：${f(y[1], 3)} z^{−1} + ${f(y[2], 3)} z^{−2} + ${f(y[3], 3)} z^{−3}`,
                $t('第几次方的系数，就是第几拍的值。')]
              : method === 'part'
                ? [$t('先除以 z 再拆开：X(z)/z = 1/(z − 1) − 1/(z − a)。'),
                  $t('乘回 z：X(z) = z/(z − 1) − z/(z − a)。'),
                  $t`查表得 x[k] = 1 − ${f(q, 4)}^k。`]
                : [$t('X(z)z^{k−1} = (1 − a)z^k/[(z − 1)(z − a)]。'),
                  $t`z = 1 处留数为 1；z = ${f(q, 4)} 处留数为 −a^k。`,
                  $t('金圈另用半径 1.5 的圆做数值积分得到。')];
            ui.row.innerHTML = lines.map(s => '<p class="cap">' + KIT.sub(s) + '</p>').join('');
            U.stats(ui.stats, [stat('第 1 拍', y[1], 4), stat('第 5 拍', y[5], 4), stat('第 10 拍', y[10], 4), { l: '与递推的最大差', v: worst < 1e-5 ? '小于 0.00001' : f(worst, 5) }]);
          }
          refresh();
        } }
    ],
    derive: [
      ['① 采样信号的拉普拉斯变换：', '理想采样信号写成 x*(t) = Σ x(kT)δ(t − kT)，每个冲激的变换只取出那一刻的指数：<span class="f">X*(s) = Σ x(kT)e^{−skT}</span>记 z = e^{sT} 就是 X(z)。T·X(e^{sT}) 只是长方形法对 X(s) 的近似。'],
      ['② 为什么周期重叠：', '把 s 换成 s + j2πn/T，每一项多乘 e^{−j2πnk} = 1，因为 n、k 都是整数。z 平面走一圈，对应 s 平面竖直走 2π/T。反过来，读数看上去的角频率，是把 ω 加减 2π/T 的整数倍、收进 −π/T 到 π/T 的那个值：T = 0.1 s 时 72.8 rad/s 看成 10.0 rad/s，50 rad/s 看成 −12.8 rad/s（实部波形和 12.8 rad/s 一样）。'],
      ['③ 反变换积分从哪来：', '在收敛域里取逆时针圆，把 X(z) = Σ x[n]z^{−n} 乘上 z^{k−1}。第 4 章已经看过，只有 1/z 那一项绕一圈剩下 2πj，即 n = k，因此<span class="f">x[k] = (1/2πj) ∮ X(z)z^{k−1} dz</span>圆要在收敛域里；右边序列时它包住全部极点，积分等于这些留数之和。'],
      ['④ 长条面积为什么偏大，偏多少：', '本章第一张图里是等比级数：<span class="f">T Σ e^{−akT} = T/(1 − e^{−aT}) = 1/a + T/2 + aT²/12 + …，a = s + 2</span>第一项就是连续变换，T/2 来自开头那个读数 x(0) = 1。a = 3、T = 0.5 s：0.333 + 0.25 + 0.0625 = 0.646，实际 0.644。把第一个读数减半（梯形法）后是 0.394，误差从 0.310 降到 0.060；T = 0.1 s 时降到 0.0025。所以 T·X(e^{sT}) 只在 T 小时接近 X(s)。'],
      ['⑤ 两头核对，以及什么时候不能用：', 'z → ∞ 时 X(z) → x[0]。当 (z − 1)X(z) 的极点都在单位圆里时，(1 − z^{−1})X(z) 在 z → 1 的极限是终值。本章反变换的 X(z) 分别得 0 和 1。条件不能省：若把 a 换成 1.2，极限照样算出 1，可是 x[10] = 1 − 1.2^{10} = −5.19，序列根本不收住。']
    ],
    ex: { t: '电机闭环的那对极点，每拍乘什么', stem: '闭环 8/(s² + 2s + 8) 的极点是 −1 ± j√7 ≈ −1 ± j2.646。取 T = 0.1 s，它们在 z 平面的哪里？把虚部加上 62.83 rad/s 又落到哪里？',
      sol: ['长度和角分开算，因为实部只管缩放，虚部只管转动。长度 |z| = e^{σT} = e^{−0.1} ≈ 0.905。',
        '角是 ωT = 2.646 × 0.1 = 0.265 rad，约 15.2°。',
        '换成直角坐标，z = 0.905(cos 0.265 + j sin 0.265) ≈ 0.873 + j0.237，另一个极点取共轭。',
        '虚部加 62.83 rad/s，角多 6.283 rad，正好一圈，z 不动。'],
      end: '检验：√(0.873² + 0.237²) ≈ 0.905，与长度一致。' },
    mis: [
      ['z 就是把 s 换一个字母', ['z = e^{sT} 是指数关系：虚轴变成单位圆，左半平面变成圆内。直接把 G(s) 里的 s 换成 z，得不到离散模型。', '它们不是换个名字。s 说每秒怎么变，z 说每一拍乘多少。']],
      ['写出 X(z)，序列就唯一确定了', '还要给收敛域。z/(z − a) 在 |z| > |a| 时是右边序列，在 |z| < |a| 时是左边序列。', 'hard'],
      ['拍与拍之间的曲线能从 X(z) 读出来', ['X(z) 只含整拍的值。两条过同样采样点的曲线给出同一个 X(z)，拍间波纹要回到连续模型去看。', '两张照片之间发生了什么，照片不会告诉你。']]
    ],
    flow: [['读数', '采样后只剩 x(kT)，积分变求和', '一拍记一个数', 'Σ x(kT)e^{−skT}'], ['换记号', '记 z = e^{sT}', '一拍一支箭头', 'Σ x[k]z^{−k}'],
      ['卷成圆', '虚轴变单位圆，左半平面变圆内', '圆里的越缩越小', '|z| = e^{σT}'], ['说清范围', '右边序列取圆外', '说清在哪里加得出', '|z| > |a|'], ['变回来', '长除、拆分、留数三条路', '三种办法同一串数']],
    refs: { cn: '自动控制原理的离散部分、信号与系统里讲 Z 变换、收敛域、脉冲传递函数。',
      de: '信号与系统、数字控制里称 z-Transformation、Abtastfolge、Konvergenzbereich。',
      en: 'Signals and systems 与 digital control 里称 Z-transform、region of convergence、pulse transfer function。',
      diff: '采样周期德国教材常写 T_A，英美写 T_s，本课写 T。离散时间有的书写 n，本课写 k。德国讲义也写 x(k)，和 x[k] 同义。' },
    link: [['控制入门第 16 章：差分方程与 Z 变换', '../控制入门/index.html#ch16'], ['控制入门第 17 章：单位圆与采样周期', '../控制入门/index.html#ch17'], ['控制入门第 15 章：采样、保持和混叠', '../控制入门/index.html#ch15']],
    key: [['采样后积分变成 Z 变换的求和', 'w0'], ['s 平面的带子一层层卷成圆', 'w1'], ['三种反变换给同一串数', 'w3']],
    sum: '记 z = e^{sT}，采样信号的拉普拉斯变换就是 Z 变换：虚轴卷成单位圆，相隔 2π/T 的点重合。所以主课第 17 章判离散稳定，只看极点在不在单位圆里。',
    sumS: '每一拍乘同一支箭头 z。它在圆里，这串数就越来越小；多转整圈的两支，拍出来一个样。',
    cheat: [['X(z) = Σ x[k]z^{−k}', '从第 0 拍往后加'], ['z = e^{sT}', 's 平面搬到 z 平面'], ['2π/T', '竖直方向每隔这么远重叠一层'], ['a^k ↔ z/(z − a)', '右边序列，|z| > |a|'], ['x[k] = Σ Res X(z)z^{k−1}', '圆要包住全部极点']],
    quiz: [
      quiz('每一拍都乘同一支箭头 z，它长 0.5。这串数会怎样？', ['越来越小', '越来越大', '一直不变'], 0, '每过一拍，长度缩到一半。'),
      quiz(['s 平面的左半平面变到哪里？', 's 平面的左半边，就是越缩越小的那些。卷到 z 平面的哪里？'], ['单位圆里面', '单位圆外面', 'z 平面的左半边'], 0, ['长度 e^{σT} 在 σ 为负时小于 1；落在 z 平面左边还是右边，要看角 ωT。', '每过一拍都缩短一点，所以长度小于 1，落在圆里。']),
      { ...quiz('T = 0.1 s，s = −2 落在 z 平面哪里？', ['实轴上 0.819 处', '实轴上 −2 处', '实轴上 −0.2 处'], 0, 'z = e^{−0.2} ≈ 0.8187。'), hard: true },
      { ...quiz('X(z) = z/(z − 0.5)，收敛域 |z| > 0.5。第 2 拍是多少？', ['0.25', '0.5', '2'], 0, '右边序列 0.5^k，k = 2 时为 0.25。'), hard: true }
    ]
  });
})();
