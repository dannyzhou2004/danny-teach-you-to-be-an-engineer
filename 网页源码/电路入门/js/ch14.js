/* 第 14 章：拉普拉斯变换与复频域分析（附二端口）。习题在 d14.js。 */
(window.SOFTSTAT = window.SOFTSTAT || {}).ch14 = {
  '极点位置': '地图上点的位置', '终值': '最后停在哪', '过冲': '冲过头多少', '是否稳定': '水位稳不稳得住', '系数 K_1': '第一股的分量', '系数 K_2': '第二股的分量', '初始电容电压': '水箱原来的水位', '时间常数': '快慢', 't = 0+ 的电压': '一开始的水位', '阻尼比': '刹车够不够狠', 'Z_{11}': '左口看进去的阻碍', 'Z_{12}': '右边水流在左边造成的水位差', 'Z_{22}': '右口看进去的阻碍', 'A = U_1/U_2': '水位差打几折的倒数', '空载电压比': '右口不取水时传过去几成'
};
Gloss.add([
  [['拉普拉斯变换'], '把时间函数变成复变量 s 的函数的积分变换，微分变成乘以 s。', 'Laplace-Transformation', 'Laplace transform', 14],
  [['复频率'], '复变量 s = σ + jω。', 'komplexe Frequenz', 'complex frequency', 14],
  [['运算阻抗', '运算电路'], '把元件写成 s 域阻抗（和初值电源）后的电路。', 'Bildschaltung, Laplace-Impedanz', 's-domain impedance, s-domain circuit', 14],
  [['传递函数', '网络函数'], '零初始条件下输出与输入的拉普拉斯变换之比。', 'Übertragungsfunktion', 'transfer function', 14],
  [['极点'], '使传递函数分母为零的 s 值，决定响应的形式。', 'Polstelle', 'pole', 14],
  [['零点'], '使传递函数分子为零的 s 值。', 'Nullstelle', 'zero', 14],
  [['二端口', '二端口网络'], '有两对端子的网络，用一组参数描述端口电压电流关系。', 'Zweitor (Vierpol)', 'two-port network', 14]
]);
(function () {
  const { n, R, V, L, C } = DL;
  /* 串联 RLC 阶跃（L = 1、C = 1）：u_C(t)，阻尼比 ζ = r/2 */
  const stepRLC = (z, w0, t) => {
    const a = z * w0;
    if (z < 0.9999) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-a * t) * (Math.cos(wd * t) + a / wd * Math.sin(wd * t)); }
    if (z < 1.0001) return 1 - Math.exp(-a * t) * (1 + a * t);
    const d = w0 * Math.sqrt(z * z - 1), s1 = -a + d, s2 = -a - d;
    return 1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2);
  };
  const poles = (z, w0) => z < 1 ? [[-z * w0, w0 * Math.sqrt(1 - z * z)], [-z * w0, -w0 * Math.sqrt(1 - z * z)]] : [[-w0 * (z - Math.sqrt(z * z - 1)), 0], [-w0 * (z + Math.sqrt(z * z - 1)), 0]];
  const splane = (o, box, list, r, zeros, cols) => {
    const F = DL.plot(o, { box, xr: [-r, r / 2], yr: [-r, r], xl: 'σ', yl: 'jω', c: [] });
    U.vline(o.ctx, F, 0, U.C.ink); U.hline(o.ctx, F, 0, U.C.mut);
    list.forEach(([a, b], k) => { const x = F.X(Math.max(-r, Math.min(r / 2, a))), y = F.Y(Math.max(-r, Math.min(r, b))); o.ctx.strokeStyle = cols ? cols[k] : U.C.red; o.ctx.lineWidth = 2.6; o.ctx.beginPath(); o.ctx.moveTo(x - 6, y - 6); o.ctx.lineTo(x + 6, y + 6); o.ctx.moveTo(x + 6, y - 6); o.ctx.lineTo(x - 6, y + 6); o.ctx.stroke(); });
    (zeros || []).forEach(([a, b]) => { o.ctx.strokeStyle = U.C.blue; o.ctx.lineWidth = 2.6; o.ctx.beginPath(); o.ctx.arc(F.X(a), F.Y(b), 6, 0, 7); o.ctx.stroke(); });
    return F;
  };
  const two = (o) => { const wide = o.w > 520; return { wide, a: wide ? { x: 46, y: 20, w: o.w * 0.36, h: o.h - 50 } : { x: 46, y: 20, w: o.w - 60, h: 160 }, b: wide ? { x: o.w * 0.36 + 100, y: 20, w: o.w - o.w * 0.36 - 114, h: o.h - 50 } : { x: 46, y: 225, w: o.w - 60, h: 150 } }; };

  M3D.story('c14', {
    title: '复频域：把微分方程变成分压',
    softHud: true, wide: 1.15,
    cam: { target: [0, 0.8, 0], r: 15, th: 0.15, ph: 0.55 },
    steps: [
      { t: '合闸：一个跳变的激励', q: '开关一合，电路的全部过程能一次算出来吗？',
        hard: '<p>R = 2 Ω、L = 1 H、C = 1 F。阶跃电压 10 V，电容电压 u_C 从 0 爬向 10 V。时域要解二阶微分方程。</p>',
        qs: '阀门一开，整个过程能一次算出来吗？',
        soft: '<p>阀门一开，水箱水位慢慢爬上去。</p><p>想知道整个过程，原本要解一个带"变化快慢"的方程。</p>',
        k: '暂态 = 微分方程。', ks: '过程里藏着变化的快慢。', hl: '微分方程',
        yt: '为什么要变换', y: { w: '阶数一高，解微分方程和定常数很麻烦。', d: '换一个变量域，让微积分变成乘除。', u: '日常：对数把乘法变加法。工厂：控制系统都在 s 域里设计。' } },
      { t: '元件变成"阻抗"', q: '能不能让电感电容像电阻一样分压？',
        g: { q: '在 s 域里，电容的阻抗是？', o: ['1/(sC)', 'sC', 'C/s'], a: 0, why: 'i = C du/dt 变换后 I = sC·U（零初值）。' },
        hard: '<p>电阻 R、电感 sL、电容 1/(sC)，阶跃源 10/s。于是 U_C(s) = (10/s)·(1/sC)/(R + sL + 1/sC)，就是分压。</p>',
        qs: '长水管和水箱能不能像细管一样分水位？', gs: { q: '变化越快（s 越大），水箱挡水的劲怎样？', o: ['越小', '越大', '不变'], why: '水箱让快的来回很容易过去，对慢的挡得厉害。' },
        soft: '<p>用字母 s 代表"变得多快"，每个零件的阻碍都用 s 写出来。</p><p>写好以后，像分水位一样算。</p>',
        k: '运算电路沿用直流的全部方法。', ks: '换了写法，算法不变。', hl: '分压',
        yt: '运算阻抗', y: { w: '想直接用分压、节点法和戴维南。', d: '元件电压与电流的变换之比。', u: '日常：同一套记账方法换个币种。工厂：仿真软件内部就按此写矩阵。' } },
      { t: '初值变成一个电源', q: '电容原来已经充了电怎么办？',
        g: { q: '初始电压 u_0 的电容在 s 域里等效为？', o: ['1/(sC) 串联电压源 u_0/s', '只有 1/(sC)', '短路'], a: 0, why: '变换 i = C du/dt 时初值项被保留下来。' },
        hard: '<p>让电容预充 5 V 再合闸：曲线从 5 V 出发到 10 V。运算电路里只是多串一个电源 u_C(0)/s。</p>',
        qs: '水箱原来就有水，怎么办？', gs: { q: '水箱原来就有水，换成 s 的写法时要怎么记？', o: ['多串一台小泵', '当作没有水', '把水管堵死'], why: '原来的水一直在顶着，所以记成一台小泵。' },
        soft: '<p>水箱里原来就有半箱水，记成一台额外的小泵。</p><p>水位从 5 V 出发，爬到 10 V。</p>',
        k: '初值自动进方程，不用另定常数。', ks: '原有存货算成一台小泵。', hl: '初值',
        yt: '初值电源', y: { w: '微分方程要靠初值定常数。', d: '储能元件初值在 s 域的等效电源。', u: '日常：账户原有余额记在期初。工厂：重合闸分析要带剩余电压。' } },
      { t: '极点决定走法', q: '不解出表达式，能看出它会不会振荡吗？',
        g: { q: '极点是一对带虚部的共轭复数，响应会？', o: ['振荡着趋近终值', '单调上升', '发散'], a: 0, why: '虚部给出振荡频率，负实部给出衰减。' },
        gs: { q: '地图上两个点偏左，又离开了横线。水位会怎样走？', why: '离开横线就会晃，偏左就会慢慢停下来。' },
        qs: '不算到底，能看出水位会不会晃吗？',
        hard: '<p>分母 s² + Rs/L + 1/(LC) 的根就是极点，在电路后面的 s 平面上画成 ×。拖 R：小电阻根为复数（振荡），大电阻为两个负实根（爬升）。</p>',
        soft: '<p>地图上两个 ×：越靠左，晃动消得越快；离横线越远，晃得越快。</p><p>拖细管的阻力，看两个点搬家。</p>',
        ctl: [{ k: 'r', label: '电阻 R', min: 0.2, max: 6, step: 0.2, v: 0.4, fmt: v => +v.toFixed(1) + ' Ω' }],
        k: '极点的实部管衰减，虚部管振荡。', ks: '左右看快慢，上下看晃不晃。', hl: 'sp_re',
        cam: { target: [0, 2.1, -1.2], r: 17.5, th: 0.05, ph: 0.3 },
        yt: '极点', y: { w: '想不求解就预判响应。', d: '传递函数分母的根。', u: '日常：听敲击声判断瓷器有无裂纹。工厂：调节器按极点位置整定。' } },
      { t: '极点跑到右半平面：失控', q: '如果等效电阻是负的呢？',
        hard: '<p>有源器件能给出负电阻。R = −0.3 Ω 时极点实部为正：s 平面上两个 × 越过虚轴进了红色区域。振荡越来越大，直到器件饱和，这就是振荡器起振。动画里 |u_C| 超过 30 V 就自动重来。</p>',
        qs: '要是刹车变成了油门呢？',
        soft: '<p>刹车变成了油门：每晃一次都被多推一把，越晃越高。</p><p>地图上两个点跨过中间竖线，进了右边红区。水位冲过 30 V 时，动画自动重来。</p>',
        k: '全部极点在左半平面才稳定。', ks: '点跑到右边就失控。', hl: 'sp_rhp',
        cam: { target: [0, 2.1, -1.2], r: 17.5, th: 0.05, ph: 0.3 },
        mis: '"极点在虚轴上也算稳定。" 虚轴上的单极点是等幅振荡，处于临界；重极点则发散。',
        yt: '稳定性', y: { w: '系统设计首先要保证不发散。', d: '有界输入产生有界输出。', u: '日常：话筒靠近音箱啸叫。工厂：反馈控制整定不当会振荡。' } }
    ],
    build(W, P) {
      const B = M3D.board(W, {
        hs: 0.11, hMax: 2.6, Vref: 16, box: [-5, 5.2, -2.8, 2.8],
        nodes: { s: [[-4, 0, -4, -2], [-4, -2, -2.6, -2]], a: [[-0.6, -2, 0.8, -2]], b: [[2.8, -2, 4, -2], [4, -2, 4, -1.1]], o: [[-4, 0, -4, 1.6], [-4, 1.6, 4, 1.6], [4, 1.2, 4, 1.6]] },
        parts: [
          { id: 'U', type: 'V', a: 'o', b: 's', pa: [-4, 0], pb: [-4, 0], lbl: { h: '阶跃源', s: '一开就供水的泵' } },
          { id: 'R', type: 'R', a: 's', b: 'a', pa: [-2.6, -2], pb: [-0.6, -2], lbl: { h: 'R', s: '细管' } },
          { id: 'L', type: 'L', a: 'a', b: 'b', pa: [0.8, -2], pb: [2.8, -2], lbl: { h: 'L', s: '长水管' } },
          { id: 'C', type: 'C', a: 'b', b: 'o', pa: [4, -1.1], pb: [4, 1.2], lbl: { h: 'C', s: '水箱' } }
        ],
        flows: [{ id: 'i', pts: [[-4, 1.6, 'o'], [-4, 0, 'o'], [-4, 0, 's'], [-4, -2, 's'], [-2.6, -2, 's'], [-0.6, -2, 'a'], [0.8, -2, 'a'], [2.8, -2, 'b'], [4, -2, 'b'], [4, -1.1, 'b'], [4, 1.2, 'o'], [4, 1.6, 'o'], [-4, 1.6, 'o']] }],
        nodeLabels: [{ n: 'b', at: [4, -2.8], h: 'u_C', s: '水箱水位', fmt: v => +v.toFixed(1) + ' V' }]
      });
      /* 立在电路后面的 s 平面：左右 = σ，上下 = jω，1 个长度单位 = 1 /s；只在第 4、5 步出现 */
      const T3 = W.T, sp = new T3.Group(); W.scene.add(sp);
      const X0 = 2.2, Y0 = 3.5, Z = -3.8, KS = 3, sx = a => X0 + a, sy = b => Y0 + b;
      const flat = (w, h, col, x, y, op) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, 0.02), new T3.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: op >= 1 })); m.position.set(x, y, Z); sp.add(m); };
      flat(6, 3.2, 0x2e9e5b, sx(-3), Y0, 0.16); flat(1.5, 3.2, 0xd9480f, sx(0.75), Y0, 0.34);
      flat(7.5, 0.035, 0x7f8c9c, sx(-2.25), Y0, 1); flat(0.05, 3.2, 0x7f8c9c, sx(0), Y0, 1);
      const cross = () => { const g = new T3.Group(); [1, -1].forEach(d => { const m = new T3.Mesh(new T3.BoxGeometry(0.46, 0.09, 0.09), new T3.MeshBasicMaterial({ color: 0xff4a3a })); m.rotation.z = d * Math.PI / 4; g.add(m); }); sp.add(g); return g; };
      const x1 = cross(), x2 = cross();
      let step = 0, tt = 0, u = 0, i = 0, last = null, sk = 'hard';
      return {
        step(k) {
          step = k; tt = 0; last = null; B.show(['s', 'a', 'b', 'o', 'U', 'R', 'L', 'C', 'i']);
          sp.visible = k >= 3;
          if (!sp.visible) { B.labels(); return; }
          /* 看 s 平面时电路上只留电阻一个标签，免得挡住 × */
          W.label('p_R', { h: 'R', s: '细管' }, [0, 0, 0], 'dim');
          W.label('sp_re', { h: 'σ 实部（横向放大 3 倍）', s: '左右：快慢（放大 3 倍）' }, [sx(-4.4), sy(-1.95), Z]);
          W.label('sp_im', { h: 'jω 虚部', s: '上下：晃动' }, [sx(-0.1), sy(1.95), Z]);
          W.label('sp_rhp', { h: '不稳定', s: '越晃越大' }, [sx(2.4), sy(0), Z], 'red');
        },
        update(dt) {
          const r = step === 3 ? (P.r != null ? P.r : 0.4) : step === 4 ? -0.3 : 2, u0 = step === 2 ? 5 : 0, T = 8;
          if (last == null || r !== last || tt > T) { tt = 0; u = u0; i = 0; last = r; }
          const on = tt > 0.8, sim = dt * 1.6;
          tt += dt;
          if (on) for (let k = 0; k < 20; k++) { const h = sim / 20; i += h * (10 - u - r * i); u += h * i; }
          if (Math.abs(u) > 30) { tt = 0; u = u0; i = 0; }   /* 发散到阈值：重新起振 */
          B.set({ s: on ? 10 : u0, a: on ? 10 - r * i : u0, b: u, o: 0 }, { i: Math.max(-1, Math.min(1, i / 6)) }, {});
          const d = r * r - 4, re1 = d < 0 ? -r / 2 : (-r + Math.sqrt(d)) / 2, re2 = d < 0 ? -r / 2 : (-r - Math.sqrt(d)) / 2, im = d < 0 ? Math.sqrt(-d) / 2 : 0;
          x1.position.set(sx(Math.max(-6, KS * re1)), sy(im), Z + 0.06); x2.position.set(sx(Math.max(-6, KS * re2)), sy(-im), Z + 0.06);
          if (step >= 3 && KS * re2 < -6) W.label('sp_off', '这个点更靠左，已画到板边', [sx(-4.4), sy(-0.6), Z], 'red'); else if (W.labels.sp_off) W.labels.sp_off.on = false;
          const sep = I18N.lang === 'zh' ? '，' : '; ';
          const pole = sk === 'soft' ? (im ? $t`左右 ${n(re1, 2)}，上下 ±${n(im, 2)}` : $t`左右 ${n(re1, 1)} 和 ${n(re2, 1)}，上下 0`)
            : im ? n(re1, 2) + ' ± j' + n(im, 2) : n(re1, 1) + sep + n(re2, 1);
          W.hud(M3D.rows([['u_C', U.f(u, 1, 'V'), Math.abs(u) / 20], ['电流', U.f(i, 2, 'A'), Math.abs(i) / 8], [sk === 'soft' ? '地图上两个点' : '两个极点', pole, 0]]));
        },
        skin: m => { sk = m; B.skin(m); }
      };
    }
  });

  /* 拖极点看阶跃响应：硬核图和软核简化版共用 */
  const poleInit = ui => {
    const st = U.controls(ui.ctls, ui.id, [{ k: 'z', label: '阻尼比 ζ', min: -0.1, max: 2, step: 0.05, v: 0.2, fmt: v => v.toFixed(2) }, { k: 'w', label: '固有频率 ω_0', min: 1, max: 6, step: 0.5, v: 3, fmt: v => v.toFixed(1) }], go);
    const P = U.canvas(ui.plot, () => ui.plot.clientWidth > 520 ? 250 : 400, o => {
      const L_ = two(o), z = st.z;
      splane(o, L_.a, poles(z, st.w), 12);
      const F = DL.plot(o, { box: L_.b, xr: [0, 8], yr: [-0.6, 2.6], xl: 't / s', yl: 'y(t)', c: [{ f: t => stepRLC(z, st.w, t), col: U.C.red, m: 600 }] });
      U.hline(o.ctx, F, 1, U.C.mut, [4, 4]);
    });
    function go() {
      const p = poles(st.z, st.w), os = st.z > 0 && st.z < 1 ? 100 * Math.exp(-Math.PI * st.z / Math.sqrt(1 - st.z * st.z)) : 0;
      const f = ([a, b]) => n(a, 2) + (Math.abs(b) > 1e-9 ? (b > 0 ? ' + j' : ' − j') + n(Math.abs(b), 2) : '');
      U.stats(ui.stats, [{ l: '极点位置', v: f(p[0]) }, { l: '过冲', v: st.z > 0 ? os.toFixed(1) + ' %' : '—' }, { l: '是否稳定', v: st.z > 0.001 ? '稳定' : st.z < -0.001 ? '不稳定' : '临界', cls: st.z > 0.001 ? 'ok' : 'hot' }]);
      P.redraw();
    }
    go();
  };
  const poleWhy = ['零极点图', '公式长，看不出快慢。', ['位置就是性质。', '看点在哪，就知道走法。'], ['音响的反馈啸叫。', '电源环路的相位裕度调试。']];

  /* 串联 RLC 的运算电路图 */
  const sSpec = more => Object.assign({ w: 27, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [13, 2]], [[21, 2], [23, 2]], [[3, 11], [23, 11]]],
    parts: [{ id: 'U', k: 'V', at: [3, 2, 3, 11], l: 'U(s)', txt: '10/s', v: 1 }, { id: 'R', k: 'R', at: [5, 2, 11, 2], l: 'R', txt: '4', v: 4 }, { id: 'L', k: 'L', at: [13, 2, 21, 2], l: 'sL', txt: 's', v: 1 }, { id: 'C', k: 'C', at: [23, 2, 23, 11], l: '1/(sC)', txt: '3/s', v: 1, side: -1 }] }, more || {});
  const exFig = el => { const S = DL.sch(el, sSpec(), false); return { tick: S.tick }; };

  Course.chapter({
    id: 'ch14', n: 14, lite: true, t: '拉普拉斯变换与复频域分析', nav: '复频域分析', de: 'Laplace-Transformation und Netzwerkanalyse im Bildbereich', s: '变换对、运算电路、部分分式、传递函数与零极点、二端口',
    h: '换一个坐标系，微分方程就变成分压',
    lede: ['拉普拉斯变换把微分变成乘以 s、积分变成除以 s，初值自动进入方程。电路改画成运算电路后，分压、节点法、戴维南全部照用。传递函数的极点直接告诉我们响应的样子和是否稳定。', '用一个字母 s 代表"变得多快"，每个零件的阻碍都用 s 写出来。之后像分水位一样算，还能在一张地图上看出水位会怎么走。'],
    open: {
      q: '两只滤波器最后输出都是 10 V，一上电，一只冲到 18 V 多，另一只平稳爬升。图纸上只差一只电阻。为什么？',
      o: ['其中一只电阻坏了', '电阻改变了电路极点的位置：一对靠近虚轴的复数极点会让响应大幅过冲', '电源质量不好'], a: 1,
      ans: ['L = 10 mH、C = 1 µF。R = 10 Ω 时阻尼比 0.05，极点 −500 ± j9987，过冲约 85 %，10 V 阶跃冲到约 18.5 V；R = 200 Ω 时阻尼比 1，两个极点重合在 −10⁴，单调上升。后级器件若只耐 16 V，第一种电路一上电就可能损坏。', '那只电阻就是刹车。10 Ω 时刹车几乎没有，地图上两个点离横线很远又靠近中间竖线，水位冲到约 18.5 V；200 Ω 时刹车合适，稳稳爬到 10 V。'],
      can: [['怎样用变换法一次求出全部暂态？', '怎样一次算出整个过程？'], ['运算电路里初值怎么处理？', '水箱里原来有水怎么办？'], ['从零极点图能读出什么？', '地图上的点能告诉我们什么？']]
    },
    kp: ['拉普拉斯变换', '运算电路模型', '部分分式反变换', '传递函数与零极点', '稳定性与响应', '二端口参数'],
    pre: ['ch6', 'ch7', 'ch10'],
    story: 'c14',
    intu: {
      p: [['时域里电感、电容的关系是微分和积分；变换到 s 域后变成代数比例，于是整个电路成为"带 s 的电阻网络"。', '用一个字母 s 记"变得多快"，水箱和长水管的阻碍就都能写出来，剩下的就是分水位。'],
        ['响应 = 若干指数项之和，每个指数对应一个极点。极点在左半平面则衰减，带虚部则振荡。', '结果是几股水加起来，每股水是地图上一个点（×）。点在左边，这股水越来越小；离横线越远，晃得越快。']],
      why3: ['拉普拉斯变换', ['高阶暂态解微分方程很费力，还要单独定常数。', '过程复杂，一步步算不过来。'], ['变成代数方程，初值自动带入，用极点判断行为。', '换个写法，难题变成会算的题。'], ['理解为什么有的电源开机会冲高。', '控制系统、滤波器和电源环路设计。']]
    },
    eq: [['F(s) = ∫_{0}^{∞} f(t) e^{−st} dt', '单边拉普拉斯变换，下限取 0−。'], ['ℒ{df/dt} = sF(s) − f(0−)', '微分定理：初值自动出现。'], ['U_L = sL·I − L·i(0−)', '电感的运算模型。'], ['U_C = I/(sC) + u(0−)/s', '电容的运算模型。'], ['H(s) = Y(s)/X(s)', '传递函数（零初值）。'], ['f(∞) = lim_{s→0} sF(s)，f(0+) = lim_{s→∞} sF(s)', '终值和初值定理；终值定理要求 sF(s) 的极点都在左半平面。'], ['U_1 = A·U_2 + B·(−I_2)，I_1 = C·U_2 + D·(−I_2)', '二端口传输参数。']],
    ana: { p: ['水路还是那套水路，另外多了一张地图。'], rows: [['s', '变化快慢的记号'], ['运算阻抗', '带快慢记号的阻碍'], ['初值电源', '水箱原有存货算成的小泵'], ['极点', '地图上的点，一个点管一股水'], ['传递函数', '进水到出水的换算表']] },
    w: [
      { title: '常见变换对和它们的极点', only: 'hard', ui: 'chips / ctls / plot',
        how: ['选一种时间函数，拖参数。左边是 s 平面上的极点（×），右边是时间波形。', '带 × 的图是地图，另一张是水位随时间的样子。拖一拖，看点搬到哪、曲线变成什么样。'],
        ana: '同一个地方的点，总是同一种走法。',
        guess: { q: ['指数衰减 e^{−at} 的 a 变大，极点怎样移动？', '水位掉得更快了，地图上的点会往哪挪？'], o: ['向左', '向右', '向上'], a: 0, why: ['极点在 s = −a。', '越靠左，消得越快。'] },
        try: [[['选阻尼正弦，增大衰减 a。', '选阻尼正弦，把"衰减"拖大。'], ['极点左移，振荡消失得更快。', '点往左搬，晃动消得更快。']], [['增大 ω。', '把 ω 拖大。'], ['极点上下分开，振荡变密。', '两个点上下分开，晃得更密。']]],
        why3: ['变换对', ['每次都积分太慢。', '每次从头算太慢。'], ['记住几个基本对，其余靠性质。', '记住几种常见走法，别的用它们拼出来。'], ['查表就像查单词。', '工程手册都附变换表。']],
        init(ui) {
          const T = {
            step: { l: '阶跃 1', f: () => 1, p: () => [[0, 0]] },
            exp: { l: '衰减指数', f: (t, a) => Math.exp(-a * t), p: a => [[-a, 0]] },
            sin: { l: '正弦', f: (t, a, w) => Math.sin(w * t), p: (a, w) => [[0, w], [0, -w]] },
            dsin: { l: '阻尼正弦', f: (t, a, w) => Math.exp(-a * t) * Math.sin(w * t), p: (a, w) => [[-a, w], [-a, -w]] },
            ramp: { l: 't·e^{−at}', f: (t, a) => t * Math.exp(-a * t), p: a => [[-a, 0], [-a, 0]] }
          };
          let k = 'dsin';
          U.chips(ui.chips, Object.keys(T).map(key => ({ k: key, label: T[key].l })), key => { k = key; go(); }, 'dsin');
          const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: '衰减 a', min: 0.1, max: 3, step: 0.1, v: 0.5, fmt: v => v.toFixed(1) }, { k: 'w', label: '角频率 ω', min: 1, max: 8, step: 0.5, v: 4, fmt: v => v.toFixed(1) }], go);
          const P = U.canvas(ui.plot, () => ui.plot.clientWidth > 520 ? 250 : 400, o => {
            const L_ = two(o);
            splane(o, L_.a, T[k].p(st.a, st.w), 9);
            DL.plot(o, { box: L_.b, xr: [0, 8], yr: [-1.2, 1.3], xl: 't / s', yl: 'f(t)', c: [{ f: t => T[k].f(t, st.a, st.w), col: U.C.red, m: 500 }] });
          });
          function go() { if (st) P.redraw(); }
          go();
        } },
      { title: '运算电路：初值变成电源', only: 'hard', ui: 'ctls / sch + plot / stats / take',
        how: ['电容预先充到 u_0，经 R 接到 10 V。改 u_0 和 R，看运算电路和响应。', '水箱原来有多少水，就记成一台小泵。'],
        ana: '起跑线不一定在零：水箱里原有的水要算进去。',
        guess: { q: ['u_0 = 10 V 时合闸，会有暂态吗？', '水箱里原来就有 10 V，开阀后水位会变吗？'], o: ['没有', '有，先降后升', '有，冲到 20 V'], a: 0, why: ['初值等于终值，运算电路里两个电源抵消，电流为零。', '水位本来就和水源一样高，水不会动。'] },
        try: [['u_0 = 0。', '从零按指数充到 10 V。'], ['u_0 = 16 V。', '从 16 V 放电回到 10 V。']],
        why3: ['运算模型', '初始储能会影响整个过程。', ['把它等效成 s 域电源。', '把原来的水记成一台小泵。'], ['相机闪光灯电容回充。', '断路器重合闸时的残余电荷。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'u', label: '初始电压 u_0', min: -10, max: 20, step: 1, v: 4, fmt: v => v + ' V' }, { k: 'r', label: '电阻 R', min: 1, max: 10, step: 1, v: 4, fmt: v => v + ' kΩ' }], go);
          const P = U.canvas(ui.plot, 220, o => {
            const tau = st.r * 0.1;
            const F = DL.plot(o, { xr: [0, 4], yr: [-12, 22], xl: 't / s', yl: 'u_C / V', c: [{ f: t => 10 + (st.u - 10) * Math.exp(-t / tau), col: U.C.red }] });
            U.hline(o.ctx, F, 10, U.C.mut, [4, 4]); U.dot(o.ctx, F, 0, st.u, U.C.ink, 5);
          });
          function go() {
            if (!st) return;
            S = DL.sch(ui.sch, { w: 20, h: 16, min: 10, color: false, alt: '带初值电源的运算电路', gnd: [[3, 14]], wires: [[[3, 2], [5, 2]], [[11, 2], [15, 2]], [[3, 14], [15, 14]]], parts: [{ id: 'U', k: 'V', at: [3, 2, 3, 14], l: 'U_s', txt: '10/s', v: 1 }, { id: 'R', k: 'R', at: [5, 2, 11, 2], l: 'R', txt: st.r + ' kΩ', v: 1 }, { id: 'C', k: 'C', at: [15, 2, 15, 8], l: '1/(sC)', txt: '', v: 1, side: -1 }, { id: 'E', k: 'V', at: [15, 8, 15, 14], l: 'u_0/s', txt: st.u + '/s', v: 1, side: -1 }] }, false);
            U.stats(ui.stats, [{ l: '初始电容电压', v: st.u + ' V' }, { l: '终值', v: '10 V', cls: 'ok' }, { l: '时间常数', v: U.f(st.r * 100, 0, 'ms') }]);
            const hard = $t`C = 100 µF。U_C(s) = 10/s + (${st.u} − 10)/(s + ${(10 / st.r).toFixed(2)})，反变换得 u_C = 10 + (${st.u} − 10)·e^{−t/τ} V。`;
            const soft = st.u === 10 ? $t`水位本来就是 10 V，和水源一样高，什么都不会发生。` : $t`水位从 ${st.u} V 出发，走向 10 V。大约 ${n(st.r * 0.5)} 秒基本走完。`;
            ui.take.innerHTML = `<span class="hard">${KIT.sub(hard)}</span><span class="soft">${KIT.sub(soft)}</span>`;
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick && S.tick(dt));
        } },
      { title: '部分分式：把响应拆成几股', only: 'hard', ui: 'ctls / plot / stats / take',
        how: ['F(s) = K/((s + a)(s + b))。每个极点反变换后是一项指数，左图的 × 和右图同色的曲线一一对应。拖两个极点，看系数和两条曲线相减成什么。', '地图上每个 × 就是一股水：× 在哪，这股水消得多快就定了。一股慢的减一股快的，合起来先涨后落。'],
        ana: '把混在一起的水流，拆回两股单独的水。',
        guess: { q: ['b 远大于 a 时，后期响应主要由谁决定？', '一股水消得慢，一股消得快。过一阵以后主要看谁？'], o: ['a 对应的慢项', 'b 对应的快项', '两者一样'], a: 0, why: ['快项很快衰减掉，剩下离虚轴近的主导极点。', '快的那股很快就没了，剩下慢的。'] },
        try: [[['a = 1，b = 8。', '把 a 拖到 1，b 拖到 8。'], ['快项只影响开头一小段。', '快的那股只影响开头一小段。']], [['把 a、b 调得接近。', '把两个点拖得很近。'], ['两个系数变大且相反。', '两股水都变得很大，一正一负。']]],
        why3: ['部分分式', ['复杂分式没法直接查表。', '几股水混在一起，看不清每一股。'], ['拆成一次分母之和。', '拆成几股简单的水，一股对应一个点。'], [['分析系统时抓"主导极点"。', '找最靠近中间竖线的那个点，它说了算。'], ['滤波器按二阶节级联。', '复杂滤波器拆成几个小的来做。']]],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: '极点 −a', min: 0.5, max: 4, step: 0.5, v: 1, fmt: v => 'a = ' + v.toFixed(1) }, { k: 'b', label: '极点 −b', min: 4.5, max: 10, step: 0.5, v: 5, fmt: v => 'b = ' + v.toFixed(1) }], go);
          const P = U.canvas(ui.plot, () => ui.plot.clientWidth > 520 ? 250 : 400, o => {
            const K = st.a * st.b / (st.b - st.a), L_ = two(o);
            splane(o, L_.a, [[-st.a, 0], [-st.b, 0]], 11, null, [U.C.blue, U.C.gold]);
            DL.plot(o, { box: L_.b, xr: [0, 5], yr: [-6, 6], xl: 't / s', yl: 'f(t)', c: [{ f: t => K * Math.exp(-st.a * t), col: U.C.blue, w: 1.6, l: '慢项' }, { f: t => -K * Math.exp(-st.b * t), col: U.C.gold, w: 1.6, l: '快项' }, { f: t => K * (Math.exp(-st.a * t) - Math.exp(-st.b * t)), col: U.C.red, l: '合计' }] });
          });
          function go() {
            const K = st.a * st.b / (st.b - st.a);
            U.stats(ui.stats, [{ l: '系数 K_1', v: K.toFixed(3) }, { l: '系数 K_2', v: (-K).toFixed(3).replace('-', '−') }]);
            const hard = $t`F(s) = ${n(st.a * st.b)}/((s + ${n(st.a)})(s + ${n(st.b)})) = ${K.toFixed(3)}/(s + ${n(st.a)}) − ${K.toFixed(3)}/(s + ${n(st.b)})。`;
            const soft = $t`蓝色的慢水减去金色的快水，两股一样大（都是 ${n(K, 2)}），开头正好抵消。所以红线从 0 出发。`;
            ui.take.innerHTML = `<span class="hard">${KIT.sub(hard)}</span><span class="soft">${KIT.sub(soft)}</span>`;
            P.redraw();
          }
          go();
        } },
      { title: '拖动极点，看阶跃响应', only: 'soft', lite: { ctl: ['z'], stat: ['过冲', '是否稳定'] }, ui: 'ctls / plot / stats',
        how: '左边是地图，两个 × 是两个点；右边是水位。拖阻尼比 ζ，也就是刹车够不够狠，看点搬到哪、水位怎么走。',
        ana: '点越靠近中间竖线，"余音"越长。',
        guess: { q: '把刹车几乎松掉（ζ 调到 0.05），水位会冲过头多少？', o: ['约 85 %', '完全不冲过头', '超过一倍'], a: 0, why: '两个点几乎贴着中间竖线，晃动消得极慢，第一下冲到目标的约 1.85 倍。' },
        why3: poleWhy, init: poleInit },
      { title: '拖动极点，看阶跃响应', only: 'hard', ui: 'ctls / plot / stats',
        how: ['二阶系统的两个极点由阻尼比 ζ 和固有频率 ω_0 决定。拖它们，s 平面和阶跃响应同步变化。', '上一张卡里一个点管一股水，这里直接搬两个点。左右决定消得快慢，上下决定晃得多快。拖两个滑块，看水位怎么走。'],
        ana: '点越靠近中间竖线，"余音"越长。',
        guess: { q: ['ζ 不变、ω_0 加倍，响应怎样？', '阻尼比不动，固有频率加倍，水位曲线会怎样？'], o: ['形状不变，快一倍', '过冲加倍', '更慢'], a: 0, why: ['两个极点沿同一射线向外移一倍，时间轴压缩。', '两个点沿原来的方向挪远一倍，整个过程快一倍。'] },
        try: [[['ζ = 0.05。', '把阻尼比拖到 0.05。'], ['过冲约 85 %。', '冲过头约 85 %。']], [['ζ 调到负值。', '把阻尼比拖到负数。'], ['极点进入右半平面，响应发散。', '两个点跨到右边，水位越晃越大。']]],
        why3: poleWhy, init: poleInit },
      { title: '附：只露两个口的盒子（二端口）', only: 'soft', ui: 'ctls / sch / stats',
        how: '另一件事：有些电路像封死的盒子，只露出进水的左口和出水的右口。不打开盒子，量几个数就能知道它的脾气。',
        ana: '只看水龙头和下水口，不拆墙里的管子。',
        guess: { q: '左口加 10 V，把中间那只电阻调大，右口量到的电压会怎样？', o: ['变高', '变低', '不变'], a: 0, why: '中间这条旁路更难走，分走的水少，右口水位就高。' },
        try: [['把中间电阻从 40 Ω 拖到 10 Ω。', '右口从 8 V 掉到 5 V。']],
        why3: ['黑盒子', '很多时候只关心进和出，里面多复杂不重要。', '量几个数，就能算出接上别的东西会怎样。', ['用插线板时只看插口有没有电，不管里面怎么走线。', '放大器、滤波器、长电缆都用这种办法描述。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'c', label: '中间电阻', min: 5, max: 100, step: 5, v: 40, fmt: x => x + ' Ω' }], go);
          function go() {
            if (!st) return;
            S = DL.sch(ui.sch, { w: 26, h: 13, min: 10, color: false, alt: '带两个端口的盒子', gnd: [[2, 11]], wires: [[[2, 3], [5, 3]], [[11, 3], [14, 3]], [[20, 3], [23, 3]], [[2, 11], [23, 11]]], parts: [V('U', [2, 3, 2, 11], '左口', 10), R('a', [5, 3, 11, 3], 'R_a', 10), R('b', [14, 3, 20, 3], 'R_b', 20), R('c', [12.5, 3, 12.5, 11], 'R_c', st.c), { id: 'P', k: 'O', at: [23, 3, 23, 11], l: '右口' }], marks: [{ box: [4, 1, 17, 11], l: '盒子' }] });
            U.stats(ui.stats, [{ l: '左口加的电压', v: '10 V' }, { l: '右口量到的电压', v: n(10 * st.c / (10 + st.c)) + ' V', cls: 'ok' }]);
          }
          go(); api.anim(dt => S && S.tick && S.tick(dt));
        } },
      { title: '附：二端口（T 形网络的几套参数）', adv: true, ui: 'ctls / sch / stats / take',
        how: '这一块和前面的拉普拉斯变换相互独立。三个电阻组成 T 形二端口，拖阻值，看开路阻抗参数和传输参数怎样变化。',
        guess: { q: 'T 形网络的 Z_{12} 等于哪个电阻？', o: ['中间并联臂', '左串联臂', '右串联臂'], a: 0, why: '右口注入电流、左口开路时，左口电压就是并联臂上的压降。' },
        try: [['把中间电阻调大。', 'Z_{12} 变大，两端口联系更紧。'], ['让左右电阻相等。', '网络对称，A = D。']],
        why3: ['二端口参数', '只关心两对端子时不必看内部。', '用四个数描述一个"黑盒"。', ['传输线、滤波器级联。', '晶体管小信号模型、射频 S 参数的前身。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [['a', '左臂 R_a', 10], ['b', '右臂 R_b', 20], ['c', '中间 R_c', 40]].map(([k, label, v]) => ({ k, label, min: 5, max: 100, step: 5, v, fmt: x => x + ' Ω' })), go);
          function go() {
            if (!st) return;
            const z11 = st.a + st.c, z12 = st.c, z22 = st.b + st.c, A = z11 / z12, B = (z11 * z22 - z12 * z12) / z12, C_ = 1 / z12, D = z22 / z12;
            S = DL.sch(ui.sch, { w: 25, h: 13, min: 10, color: false, alt: 'T 形二端口', wires: [[[2, 3], [4, 3]], [[10, 3], [15, 3]], [[21, 3], [23, 3]], [[2, 11], [12, 11]], [[12, 11], [23, 11]]], parts: [R('a', [4, 3, 10, 3], 'R_a', st.a), R('b', [15, 3, 21, 3], 'R_b', st.b), R('c', [12, 3, 12, 11], 'R_c', st.c)], notes: [{ at: [1, 3.4], t: '1', an: 'end' }, { at: [24, 3.4], t: '2', an: 'start' }, { at: [1, 11.4], t: '1′', an: 'end' }, { at: [24, 11.4], t: '2′', an: 'start' }] }, false);
            U.stats(ui.stats, [{ l: 'Z_{11}', v: n(z11) + ' Ω' }, { l: 'Z_{12}', v: n(z12) + ' Ω' }, { l: 'Z_{22}', v: n(z22) + ' Ω' }, { l: '空载电压比', v: n(1 / A) }]);
            ui.take.innerHTML = KIT.sub($t`传输参数：A = ${n(A)}，B = ${n(B)} Ω，C = ${n(C_)} S，D = ${n(D)}。互易网络满足 AD − BC = ${n(A * D - B * C_)}。`);
          }
          go(); api.anim(dt => S && S.tick && S.tick(dt));
        } }
    ],
    derive: [['① 微分定理：', '分部积分<span class="f">∫_{0}^{∞} f′(t)e^{−st}dt = f(t)e^{−st}|_{0}^{∞} + s∫f(t)e^{−st}dt = sF(s) − f(0)</span>'],
      ['② 元件模型：', 'u = L di/dt 变换得 U = sLI − Li(0−)；i = C du/dt 变换得 I = sCU − Cu(0−)，即 U = I/(sC) + u(0−)/s。'],
      ['③ 单极点的系数：', 'F(s) = ΣK_k/(s − p_k)，两边乘 (s − p_k) 再令 s → p_k：<span class="f">K_k = [(s − p_k)F(s)]（代入 s = p_{k}）</span>'],
      ['④ 与相量法的关系：', '稳定系统对正弦激励的稳态增益和相位就是 H(s) 在 s = jω 处的模和角。'],
      ['⑤ 为什么实部管衰减：', '极点 p = σ + jω 反变换出 e^{pt} 项，|e^{pt}| = e^{σt}：σ < 0 衰减，σ = 0 不衰减，σ > 0 发散；虚部 ω 只管转动，也就是振荡。零点只进系数 K_k，不产生新的指数项。'],
      ['⑥ 终值定理用错会怎样：', 'sin ωt 的变换 F(s) = ω/(s² + ω²)，照公式算 lim_{s→0} sF(s) = 0，可是正弦永远在 ±1 之间晃，没有终值。原因是极点 ±jω 正在虚轴上，定理的条件不满足。'],
      ['⑦ 独立验算例题：', '初值：i(0+) = lim sI(s) = 0，di/dt(0+) = 10/L = 10 A/s，解出的 i = 5(e^{−t} − e^{−3t}) 求导正好是 10。能量：电源送出 10·∫i dt ≈ 33.33 J，电阻耗掉 ∫4i² dt ≈ 16.67 J，电容存下 ½·(1/3)·10² ≈ 16.67 J，账平。'],
      ['⑧ 开头的电阻要多大：', '过冲 M_p = e^{−πζ/√(1−ζ²)}。要让峰值不超过 16 V，即过冲不超过 60 %，需要 ζ ≥ 0.16，由 ζ = (R/2)√(C/L) 得 R ≳ 32 Ω。']],
    ex: { t: '一次求出串联 RLC 的全部响应', stem: 'R = 4 Ω、L = 1 H、C = 1/3 F 串联，t = 0 时接 10 V 直流，初值为零。求 i(t) 和 u_C(t)。', fig: exFig,
      sol: ['运算电路：总阻抗 4 + s + 3/s，电源 10/s。', 'I(s) = (10/s)/(s + 4 + 3/s) = 10/(s² + 4s + 3) = 5/(s + 1) − 5/(s + 3)，所以 i = 5(e^{−t} − e^{−3t}) A。', 'U_C(s) = (3/s)·I(s) = 30/(s(s + 1)(s + 3)) = 10/s − 15/(s + 1) + 5/(s + 3)。', 'u_C = 10 − 15e^{−t} + 5e^{−3t} V。t = 0 时为 0，t → ∞ 时为 10 V。'] },
    mis: [['s 就是 jω', ['s = σ + jω 是复变量；只有看正弦稳态时才取 s = jω。', '快慢记号里还包含衰减。'], 'hard'],
      ['运算电路里可以忽略初值', ['零初值时才没有附加电源。漏掉会得到错误的响应。', '水箱里原有的水不能不算。']],
      ['终值定理总能用', ['只有 sF(s) 的极点全在左半平面时成立；等幅振荡或发散时用了会得到假结果。', '一直在晃的东西没有"最后停在哪"。'], 'hard'],
      ['零点决定响应会不会振荡', ['响应形式由极点决定，零点只影响各项的系数大小。', '点在哪决定走法；分子只管每股水有多大。'], 'hard']],
    flow: [['画运算电路', '元件换阻抗，初值换电源', '换写法', 'sL、1/(sC)'], ['代数求解', '分压、节点法、戴维南', '像分水位一样算', 'Y(s) = H(s)X(s)'], ['部分分式', '按极点拆项', '拆成几股水', 'ΣK/(s − p)'], ['反变换和检验', '查表，用初值终值定理核对', '看起点和终点', 'f(0+)、f(∞)']],
    refs: { cn: '"电路"课"线性动态电路的复频域分析"和"二端口网络"部分：变换性质、反变换、运算电路、网络函数、极点与零点、二端口参数。', de: 'Grundlagen der Elektrotechnik / Signale und Systeme：Laplace-Transformation、Übertragungsfunktion、Pol-Nullstellen-Diagramm、Zweitore（Vierpole）。', en: 'Circuit Analysis / Signals and Systems：Laplace transform，s-domain circuit analysis，transfer functions，poles and zeros，two-port networks。', diff: '德国课程常用 p 或 s 表示复频率，传递函数记 G(s) 或 H(s)；传输参数德文称 Kettenparameter（A 矩阵），输出电流方向的约定可能与国内差一个负号，引用公式前先看参考方向。' },
    link: [['游戏模电：滤波器与稳定性', '../电子过山车/index.html'], ['LE-EA：闭环控制与传递函数', '../电力电子与电气传动入门/index.html']],
    key: [['元件变成阻抗', 'm3'], ['极点决定响应', 'w3'], ['右半平面即不稳定', 'm3']],
    sum: '运算电路把暂态问题变成代数问题；部分分式逐极点反变换；极点实部决定衰减、虚部决定振荡；全部极点在左半平面才稳定；二端口用四个参数描述黑盒。',
    sumS: '用 s 写出阻碍，照样分水位。地图上的点：越靠左停得越快，离开横线就晃，跑到右边就失控。',
    cheat: [['1/s ↔ 阶跃', '基本对'], ['1/(s + a) ↔ e^{−at}', '指数'], ['ω/((s + a)² + ω²) ↔ e^{−at}sin ωt', '阻尼正弦'], ['U_C = I/(sC) + u_0/s', '电容模型'], ['K_k = (s − p_k)F(s)，取 s = p_k', '留数'], ['AD − BC = 1', '互易二端口']],
    quiz: [
      { q: '极点为 −3 ± j4（地图上偏左、又离开横线的两个点），响应是？', o: ['衰减振荡', '单调衰减', '等幅振荡'], a: 0, why: '实部为负，虚部非零。' },
      { q: '地图上的点跑到中间竖线右边，水位会怎样？', o: ['越来越大，停不下来', '慢慢停下来', '马上停住'], a: 0, why: '右边的点对应越来越大的那股水。' },
      { q: '刹车（电阻）很小时，接上 10 V，水位会怎样走？', o: ['冲过头再来回晃', '稳稳爬上去', '永远到不了 10 V'], a: 0, why: '两个点靠近中间竖线、又离横线远，晃得大、消得慢。' },
      { q: 'ℒ{e^{−2t}} 等于？', o: ['1/(s + 2)', '1/(s − 2)', '2/s'], a: 0, why: '极点在 −2。', hard: true },
      { q: 'F(s) = 5/(s(s + 1)) 的终值？', o: ['5', '0', '1'], a: 0, why: 'lim sF(s) = 5。', hard: true },
      { q: '初始电流 I_0 的电感，运算模型中的附加电压源大小为？', o: ['L·I_0', 'I_0/s', 'I_0/(sL)'], a: 0, why: 'U = sLI − LI_0。', hard: true }
    ]
  });
})();
