/* 第 8 章：正弦稳态与相量法。习题在 d8.js。 */
(window.SOFTSTAT = window.SOFTSTAT || {}).ch8 = {
  '横竖写法': '横走几步、竖走几步', '长度': '指针多长', '角度': '指向哪个角度', '有效值': '相当于多大的直流', '周期': '一个来回多久', '角频率 ω': '转得多快', '此刻的值': '这一刻的水位', '两路相位差': '两个节拍差多少', '合成有效值': '加起来有多大', '有效值直接相加': '不管节拍硬加', '阻抗模': '对水流的总阻碍', '阻抗角': '节拍差几度，负的是晚到', '电流有效值': '水流大小', '电阻电压': '细管两头的落差', '电感电压': '长水管两头的落差', '电容电压': '软膜两边的落差', '电路性质': '谁占上风', '导纳': '让水通过的本事'
};
Gloss.add([
  [['有效值', '均方根值'], '和交流在同一个电阻上发热相同的直流值。正弦量的有效值是幅值除以 √2。', 'Effektivwert', 'RMS value', 8],
  [['相位', '初相位'], '正弦量在周期里走到了哪一步，用角度表示。', 'Phasenwinkel', 'phase angle', 8],
  [['相量'], '用一个复数代表一个正弦量的有效值和初相位。', 'Zeiger', 'phasor', 8],
  [['阻抗'], '电压相量除以电流相量，单位欧姆。', 'Impedanz', 'impedance', 8],
  [['导纳'], '阻抗的倒数，单位西门子。', 'Admittanz', 'admittance', 8],
  [['感抗'], '电感阻抗的大小 ωL。', 'induktiver Blindwiderstand', 'inductive reactance', 8],
  [['容抗'], '电容阻抗的大小 1/(ωC)。', 'kapazitiver Blindwiderstand', 'capacitive reactance', 8]
]);
(function () {
  const { n, R, V } = DL, RT2 = Math.SQRT2, D2R = Math.PI / 180;
  /* 串联 RLC 的阻抗 */
  const series = (U0, r, L, C, f) => { const w = 2 * Math.PI * f, xl = w * L, xc = C ? 1 / (w * C) : 0, x = xl - xc, z = Math.hypot(r, x), phi = Math.atan2(x, r) / D2R, i = U0 / z; return { w, xl, xc, x, z, phi, i, ur: i * r, ul: i * xl, uc: i * xc }; };

  M3D.story('c8', {
    title: '交流电路：高度在起伏，节拍各不同',
    softHud: true, wide: 1.15,
    cam: { target: [0, 0.9, 0], r: 15.5, th: 0.2, ph: 0.45 },
    steps: [
      { t: '交流：高度一直在变', q: '说电源是"10 V 交流"，是指它最高 10 V 吗？',
        g: { q: '有效值 10 V 的正弦电压，最高瞬时值是多少？', o: ['约 14.1 V', '10 V', '20 V'], a: 0, why: '幅值是有效值的 √2 倍。' },
        gs: { q: '"10 V 交流"，水位最高能到多少？', why: '最高处约 14.1 V。10 V 说的是做功顶得上 10 V 直流。' },
        hard: '<p>左端节点的高度按正弦规律上下起伏：u_s = 10√2·sin(ωt − 53°) V（以电流为 0° 参考）。画面放慢成 4 s 一个周期。</p>',
        soft: '<p>水泵来回推拉，出水口的水位一会儿高一会儿低。</p><p>最高到 14.1 V，却叫"10 V 交流"：水位大多数时间够不到最高处，<b>做功只顶 10 V 直流</b>。</p>',
        k: '有效值 = 幅值/√2。', ks: '摆动要按做功效果来记大小。', hl: 'u_s',
        yt: '正弦量', y: { w: '电网和绝大多数信号是随时间变化的。', d: '用幅值、频率、初相三个数描述一个正弦量。', u: '日常：插座 230 V 指有效值，峰值约 325 V。工厂：绝缘耐压按峰值选。' } },
      { t: '电阻：电压和电流同步', q: '电阻上的电压和电流，哪个先到最大？',
        hard: '<p>R = 6 Ω 上 u_R = R·i，任意时刻成比例，所以<b>同相</b>。有效值 U_R = 6 V，I = 1 A。</p>',
        soft: '<p>细管两头的落差和水流一个节拍：水流最猛时，落差也最大。</p><p>因为细管不存水，推多大劲就流多快。</p>',
        k: '电阻：同相。', ks: '细管上落差和水流同步。', hl: 'u_R',
        yt: '电阻的相量关系', y: { w: '要知道每种元件的节拍关系才能相加。', d: '电阻不改变相位。', u: '日常：电热器的电流和电压同步。工厂：电阻负载的功率因数为 1。' } },
      { t: '电容：电压比电流慢四分之一拍', q: '电容两端电压什么时候最大？',
        g: { q: '电容电压达到最大值的那一刻，电流是多少？', o: ['零', '最大', '一半'], a: 0, why: 'i = C·du/dt，电压在峰顶时斜率为零。' },
        gs: { q: '软膜鼓得最满的那一刻，水流有多大？', why: '鼓到顶就要往回缩，这一瞬间水是停的。' },
        hard: '<p>i = C·du_C/dt，电容电压<b>滞后</b>电流 90°。看 u_C：电流到峰值时它才经过零点。</p>',
        soft: '<p>软膜要靠水灌进去才鼓起来。</p><p>水流最猛时膜还没鼓，膜鼓到顶时水刚好停。所以<b>落差比水流慢四分之一拍</b>。</p>',
        k: '电容：电压滞后电流 90°。', ks: '先有水流，后有水位。', hl: 'u_C',
        mis: '"电容的电压和电流像电阻一样同时到最大。" 它们差四分之一个周期。',
        yt: '电容的相位', y: { w: '储能元件里的变化有先后。', d: '微分关系对应 90° 的相位差。', u: '日常：风扇电容利用相位差帮电机起转。工厂：无功补偿用电容抵消电感的相位。' } },
      { t: '瞬时值能相加，有效值不能', q: 'U_R = 6 V，U_C = 8 V，电源是多少伏？', cam: { target: [0.4, 2.3, -1.6], r: 16.5, th: 0.08, ph: 0.24 },
        g: { q: '三个表分别量电源、电阻、电容的有效值。U_R = 6 V、U_C = 8 V，U_s = ？', o: ['10 V', '14 V', '2 V'], a: 0, why: '两个电压相差 90°，按直角三角形合成：√(6² + 8²) = 10。' },
        gs: { q: '细管两头 6 V，软膜两边 8 V。水泵是几伏？', why: '两段落差差四分之一拍，像走直角，合起来是 10 V。' },
        hard: '<p>每一瞬间 u_s = u_R + u_C 都成立（KVL）。但两者的峰值不在同一时刻，所以有效值要按相位合成：√(6² + 8²) = 10 V。</p>',
        soft: '<p>每一刻，两段落差都能相加。可它们不是同时最大，6 + 8 = 14 V 就算多了。</p><p>合起来只有 10 V：红色那段是多算的 4 V。</p>',
        k: 'KVL 对瞬时值和相量成立，对有效值不成立。', ks: '节拍不同，不能直接加大小。', hl: 'u_s',
        yt: 'KVL 与相位', y: { w: '直接相加会得到错误的电压。', d: '给出正确的合成方法。', u: '日常：镇流器和灯管电压之和大于 230 V 是正常的。工厂：测量分压时要考虑相位。' } },
      { t: '相量：转动的箭头', q: '能不能不画波形就看出相位关系？', qs: '不画波形，怎么看出谁快谁慢？', cam: { target: [0.4, 2.3, -1.6], r: 16.5, th: 0.08, ph: 0.24 },
        hard: '<p>电路后方三支箭头以角速度 ω 旋转，箭头尖的高度就是此刻的瞬时值。它们之间的夹角固定不变，于是只需画一张静止的相量图。</p>',
        soft: '<p>每个电压画成一根转动的指针：长短是大小，夹角是节拍差。</p><p>大家晃得一样快，夹角就永远不变，看一张静止的图就够了。</p>',
        k: '相量 = 有效值 ∠ 初相位。', ks: '一根指针记下大小和节拍。', hl: '相量',
        yt: '相量法', y: { w: '三角函数相加太繁。', d: '把微分方程变成复数代数方程。', u: '日常：相序表、矢量图都基于它。工厂：电网调度看的就是电压相量。' } }
    ],
    build(W, P) {
      const hs = 0.14;
      const B = M3D.board(W, {
        hs, hMax: 2.4, Vref: 14, box: [-5, 5, -2.8, 2.8],
        nodes: { s: [[-4, 0, -4, -2], [-4, -2, -2.4, -2]], m: [[-0.4, -2, 1.4, -2], [1.4, -2, 1.4, -1.2]], o: [[-4, 0, -4, 1.4], [-4, 1.4, 1.4, 1.4], [1.4, 1.4, 1.4, 1.2]] },
        parts: [
          { id: 'U', type: 'V', a: 'o', b: 's', pa: [-4, 0], pb: [-4, 0], lbl: { h: '10 V 交流', s: '往复泵' } },
          { id: 'R', type: 'R', a: 's', b: 'm', pa: [-2.4, -2], pb: [-0.4, -2], lbl: { h: 'R = 6 Ω', s: '细管' } },
          { id: 'C', type: 'C', a: 'm', b: 'o', pa: [1.4, -1.2], pb: [1.4, 1.2], lbl: { h: 'X_C = 8 Ω', s: '软膜' } }
        ],
        flows: [{ id: 'i', pts: [[-4, 1.4, 'o'], [-4, 0, 'o'], [-4, 0, 's'], [-4, -2, 's'], [-2.4, -2, 's'], [-0.4, -2, 'm'], [1.4, -2, 'm'], [1.4, -1.2, 'm'], [1.4, 1.2, 'o'], [1.4, 1.4, 'o'], [-4, 1.4, 'o']] }],
        nodeLabels: [{ n: 's', at: [-3.6, -2.8], h: 'u_s =', s: '出水口', fmt: v => +v.toFixed(1) + ' V' }, { n: 'm', at: [1.8, -2.8], h: 'u_C =', s: '软膜', fmt: v => +v.toFixed(1) + ' V' }]
      });
      /* 第 5 步的"表盘"：立在电路后上方，箭头再低也不会钻到地板下面 */
      const O = [1.2, 3.5, -4.2], ha = 0.2, RA = 10 * RT2 * ha, dial = new W.T.Group();
      const face = W.ring(RA - 0.035, RA, 0.02, 0x8a94a6, 0.7), zero = new W.T.Mesh(new W.T.BoxGeometry(2 * RA + 0.6, 0.03, 0.02), W.mat(0x8a94a6));
      dial.add(face, zero); dial.position.fromArray(O); W.scene.add(dial);
      const arr = [W.arrow(0x2e9e5b), W.arrow(0xd9480f), W.arrow(0x1c5fd4)];
      const names = [{ h: 'U_s', s: '电源' }, { h: 'U_C', s: '软膜' }, { h: 'U_R', s: '细管' }];
      let step = 0, tt = 0, sk = 'hard', tips = [];
      /* 第 4、5 步：表盘旁立两根长度对照条。实线 = 首尾相接得到的 10 V，虚线 = 直接相加的 14 V，红色是多算出来的 4 V */
      const CX = O[0] + RA + 1.3, Y0 = O[1] - 2, kv = RT2 * ha, cmp = new W.T.Group(); W.scene.add(cmp);
      const stick = (x, v, col, dash) => { const t = W.tube(col, 29, 0.07, dash); cmp.add(t.line); t.draw(Array.from({ length: 29 }, (_, j) => [x, Y0 + j / 28 * v * kv, O[2]])); };
      stick(CX, 10, 0x2e9e5b); stick(CX + 0.9, 14, 0x9db0c8, 2);
      const over = W.gap(0xff4a3a, { w: 0.14, end: 0.5, parent: cmp }); over.set([CX + 0.45, Y0 + 10 * kv, O[2]], [CX + 0.45, Y0 + 14 * kv, O[2]]);
      return {
        step(i) {
          step = i; tt = 0; B.show(['s', 'm', 'o', 'U', 'R', 'C', 'i']); arr.forEach(a => a.visible = false); dial.visible = cmp.visible = i >= 3; tips = [];
          if (i < 3) { B.labels(); return; }
          W.label('cmp10', '首尾相接：10 V', [CX - 0.2, Y0 - 0.35, O[2]], 'volt');
          W.label('cmp14', '虚线，直接相加：6 + 8 = 14 V', [CX + 1.4, Y0 + 14 * kv + 0.35, O[2]]);
          W.label('cmp4', '多算了 4 V', [CX + 1.6, Y0 + 12 * kv, O[2]], 'red');
          W.label('ph', { h: '相量', s: '指针' }, [O[0], O[1] + RA + 0.55, O[2]]);
          tips = names.map((t, k) => W.label('tip' + k, t, O, k === 1 ? 'red' : ''));
        },
        update(dt) {
          tt += dt;
          const th = tt * 2 * Math.PI / 4, us = 10 * RT2 * Math.sin(th - 53.13 * D2R), uc = 8 * RT2 * Math.sin(th - 90 * D2R), i = RT2 * Math.sin(th), ur = us - uc;
          B.set({ s: us, m: uc, o: 0 }, { i: i / 1.5 });
          if (step >= 3) {
            /* 首尾相接：U_R 从圆心出发，U_C 接在它的尖上，终点正好是 U_s 的尖 */
            const vec = [[10, -53.13], [8, -90], [6, 0]].map(([a, p]) => { const len = a * RT2 * ha, ang = th + p * D2R; return [len * Math.cos(ang), len * Math.sin(ang), 0]; });
            const from = [O, [O[0] + vec[2][0], O[1] + vec[2][1], O[2]], O];
            vec.forEach((v3, k) => { W.setArrow(arr[k], from[k], v3); if (!tips[k]) return; const m = k === 0 ? 1.14 : k === 1 ? 0.5 : 0.6; tips[k].pos.set(from[k][0] + v3[0] * m + (k === 1 ? 0.35 : 0), from[k][1] + v3[1] * m, O[2]); });
          }
          const v = x => U.f(x, 1, 'V'), bar = x => Math.abs(x) / 14.2;
          W.hud(M3D.rows(step === 0 ? [['u_s', v(us), bar(us)], ['有效值', '10 V'], ['幅值', '14.1 V']]
            : step === 1 ? [['u_R', v(ur), bar(ur)], ['i', U.f(i, 2, 'A'), Math.abs(i) / 1.5]]
              : step === 2 ? [['u_C', v(uc), bar(uc)], ['i', U.f(i, 2, 'A'), Math.abs(i) / 1.5]]
                : step === 3 ? [['u_R', v(ur), bar(ur)], ['u_C', v(uc), bar(uc)], ['u_s = u_R + u_C', v(us), bar(us)]]
                  : sk === 'soft' ? [['电源（绿）', '长 10，慢 53°'], ['软膜（红）', '长 8，慢 90°'], ['细管（蓝）', '长 6，同步']]
                    : [['U_s（绿）', '10 ∠ −53°'], ['U_C（红）', '8 ∠ −90°'], ['U_R（蓝）', '6 ∠ 0°']]));
        },
        skin: m => { sk = m; B.skin(m); }
      };
    }
  });

  /* 串联 RLC 电路图 */
  const rlcSpec = (U0, r, L, C, more) => Object.assign({ w: 25, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [4, 2]], [[9, 2], [10, 2]], [[15, 2], [21, 2]], [[21, 2], [21, 3]], [[3, 11], [21, 11]]],
    parts: [{ id: 'U', k: 'AC', at: [3, 2, 3, 11], l: 'U', txt: DL.eng(U0, 'V'), v: U0 }, R('R', [4, 2, 9, 2], 'R', r), { id: 'L', k: 'L', at: [10, 2, 15, 2], l: 'L', txt: DL.eng(L, 'H'), v: L }, { id: 'C', k: 'C', at: [21, 3, 21, 11], l: 'C', txt: DL.eng(C, 'F'), v: C, side: -1 }] }, more || {});
  const exFig = el => { const S = DL.sch(el, rlcSpec(10, 6, 0.008, 6.25e-5), false); return { tick: S.tick }; };

  Course.chapter({
    id: 'ch8', n: 8, lite: true, t: '正弦稳态与相量法', nav: '相量与阻抗', de: 'Wechselstromrechnung mit Zeigern', s: '有效值、相量、阻抗与导纳、相量图',
    h: '交流电路里的"欧姆定律"：大小和节拍一起算',
    lede: ['正弦激励下的稳态电路，所有电压电流都是同频率的正弦量，只差幅值和相位。用一个复数同时记下这两样，电容电感就像电阻一样有"欧姆定律"，直流电路的全部方法都能搬过来。', '交流就是来回晃。整个电路晃得一样快，所以每个量只记两样：晃多大、早还是晚。记成一根指针，就能像直流那样算。'],
    open: {
      q: '10 V 交流电源接 R 和 C 串联。量得电阻上 6 V，电容上是多少？',
      o: ['4 V', '8 V', '16 V'], a: 1,
      ans: ['两个电压相位差 90°，要按直角三角形合成：√(10² − 6²) = 8 V。8 V 加 6 V 是 14 V，大于电源的 10 V，并不矛盾，因为两者不同时到达最大。', '两段落差不是同时最大，不能直接加。像走直角：向东 6 步、向南 8 步，离起点 10 步。所以软膜上是 8 V。'],
      can: ['怎样用一个复数表示一个正弦量？', '电容和电感的"电阻"是多少？', '相量图怎么画？']
    },
    kp: ['正弦量三要素与有效值', '相量表示', '元件的相量伏安关系', '阻抗与导纳', '相量图与 KVL/KCL'],
    pre: ['ch6'],
    story: 'c8',
    intu: {
      p: [['线性电路在正弦激励下，稳态响应仍是同频率正弦量。要确定它只需两个数：有效值和初相位。', '水泵推多快，别处就跟着晃多快。所以每处只记两样：晃多大、差几拍。'],
        ['微分对应乘 jω：电感 U = jωL·I，电容 U = I/(jωC)。于是 KCL、KVL、节点法、戴维南全部照用，只是数变成复数。', '把电容电感也当成一种"会改节拍的电阻"，老办法就都能用。']],
      why3: ['相量法', ['含电容电感的交流电路要解微分方程，手算很难。', '带着三角函数相加太累。'], ['把微分方程变成复数代数方程。', '用指针代替波形。'], [['分析电网里的电压电流和功率。', '两块电压表的读数加起来比电源大，靠它解释得清。'], '滤波器、电机、补偿装置的设计计算。']]
    },
    eq: [['u(t) = √2·U·sin(ωt + φ)', '正弦量由有效值、角频率、初相位三个要素决定。'], ['U̇ = U∠φ', '相量是有效值和初相位组成的复数。'], ['Z_R = R，Z_L = jωL，Z_C = 1/(jωC)', '三种元件的阻抗。'], ['U̇ = Z·İ', '相量形式的欧姆定律。'], ['Σİ = 0，ΣU̇ = 0', '相量形式的 KCL 和 KVL，按复数相加。'], ['Y = 1/Z = G + jB', '导纳，并联时直接相加。']],
    ana: { p: ['把水路换成往复运动。'], rows: [['交流电源', '来回推拉的活塞泵'], ['电阻', '细管，落差和水流同步'], ['电感', '长水管，要先有落差水流才慢慢起来'], ['电容', '中间一张软膜，先有水流膜才鼓起来'], ['相量', '一根指针：长短是大小，角度是节拍']] },
    w: [
      { title: '三要素：多大、多快、从哪起', only: 'hard', ui: 'ctls / plot / stats',
        how: ['拖幅值、频率和初相位，看波形怎样变。灰色虚线是固定的参考波形。', '一个个拖，看指针长短、快慢和起步位置各管什么。'],
        ana: '摆得多高、摆得多快、从哪个位置开始摆。',
        guess: { q: '初相位从 0° 改到 +90°，波形相对参考波形怎样移动？', o: ['向左移四分之一周期（超前）', '向右移四分之一周期', '向上平移'], a: 0, why: '相位为正表示更早到达峰值。' },
        try: [['把频率从 50 Hz 调到 100 Hz。', '周期从 20 ms 变成 10 ms，幅值不变。'], ['把有效值设为 230 V 左右。', '峰值约 325 V。']],
        why3: ['三要素与有效值', '描述交流要说清三件事。', '用有效值比较做功能力，用相位比较先后。', ['电器铭牌写 230 V、50 Hz。', '并网时要让三要素都对上。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'u', label: '有效值 U', min: 10, max: 250, step: 5, v: 230, fmt: v => v + ' V' }, { k: 'f', label: '频率 f', min: 25, max: 200, step: 5, v: 50, fmt: v => v + ' Hz' }, { k: 'p', label: '初相位 φ', min: -180, max: 180, step: 15, v: 0, fmt: v => v + '°' }], go);
          const P = U.canvas(ui.plot, 250, o => {
            const Um = st.u * RT2;
            const F = DL.plot(o, { xr: [0, 40], yr: [-400, 400], xl: 't / ms', yl: 'u / V', c: [{ f: t => 230 * RT2 * Math.sin(2 * Math.PI * 50 * t / 1000), col: U.C.mut, dash: [5, 4], w: 1.4 }, { f: t => Um * Math.sin(2 * Math.PI * st.f * t / 1000 + st.p * D2R), col: U.C.red, m: 600 }] });
            U.hline(o.ctx, F, st.u, U.C.blue, [3, 4]); U.text(o.ctx, '有效值', F.box.x + F.box.w - 4, F.Y(st.u) - 9, U.C.blue, 'right', 12, 700);
          });
          function go() { U.stats(ui.stats, [{ l: '有效值', v: U.f(st.u, 0, 'V') }, { l: '周期', v: U.f(1000 / st.f, 2, 'ms') }, { l: '角频率 ω', v: U.f(2 * Math.PI * st.f, 0, 'rad/s') }, { l: '此刻的值', v: U.f(st.u * RT2 * Math.sin(st.p * D2R), 0, 'V') }]); P.redraw(); }
          go();
        } },
      { title: '两个同频正弦量相加', lite: { ctl: ['p'], stat: ['合成有效值', '有效值直接相加'] }, ui: 'ctls / plot / stats',
        how: ['左边是旋转的相量（按平行四边形合成），右边是波形。改相位差，看合成有效值。', '拖滑块改节拍差，看两根指针首尾相接后有多长。节拍错得越开，合起来越短。'],
        ana: '两段路：方向一致才能直接相加。',
        guess: { q: ['两个有效值都是 10 V 的电压相位差 120°，相加后有效值是？', '两个 10 V 的电压，节拍差 120°（三分之一拍），加起来多大？'], o: ['10 V', '20 V', '0'], a: 0, why: ['两支指针和它们的和构成等边三角形。三相电里常见。', '两根指针和它们的和正好围成等边三角形，所以还是 10 V。'] },
        try: [['把相位差设为 90°，U_2 = 8 V，U_1 = 6 V。', '合成 10 V。'], ['把相位差设为 180°。', '两者相减。']],
        why3: ['相量合成', '有效值直接相加几乎总是错的。', '按复数加法，图上就是首尾相接。', ['两路音频反相会互相抵消。', '三相电线电压是相电压的 √3 倍。']],
        init(ui, api) {
          let th = 0;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: 'U_1 有效值', min: 0, max: 12, step: 1, v: 6, fmt: v => v + ' V' }, { k: 'b', label: 'U_2 有效值', min: 0, max: 12, step: 1, v: 8, fmt: v => v + ' V' }, { k: 'p', label: 'U_2 超前 U_1', min: -180, max: 180, step: 15, v: 90, fmt: v => v + '°' }], go);
          const calc = () => { const re = st.a + st.b * Math.cos(st.p * D2R), im = st.b * Math.sin(st.p * D2R); return { re, im, m: Math.hypot(re, im), ph: Math.atan2(im, re) }; };
          const P = U.canvas(ui.plot, w => w > 560 ? 320 : 470, o => {
            const s = calc(), wide = o.w > 560, pw = wide ? 300 : o.w, ph = wide ? o.h : 290, c = Math.cos(th), sn = Math.sin(th), side = st.p >= 0 ? 1 : -1;
            const rot = (re, im) => ({ re: re * c - im * sn, im: re * sn + im * c });
            const a = rot(st.a, 0), b = rot(st.b * Math.cos(st.p * D2R), st.b * Math.sin(st.p * D2R)), t = rot(s.re, s.im);
            /* 半径固定取景：转的时候箭头大小不变 */
            DL.phasor(o.ctx, { x: 0, y: 0, w: pw, h: ph }, [Object.assign({ c: 'blue', l: 'U_1', side: -side }, a), Object.assign({ c: 'gold', l: 'U_2', from: [a.re, a.im], side: -side }, b), Object.assign({ c: 'red', l: $t`和 ${n(Math.round(s.m * 10) / 10)} V`, side, w: 3.2 }, t)], { r: Math.max(9, st.a, s.m), ring: [5, 10, 15, 20], pad: 26 });
            const box = wide ? { x: pw + 44, y: 20, w: o.w - pw - 58, h: o.h - 50 } : { x: 46, y: 300, w: o.w - 60, h: o.h - 328 };
            const F = DL.plot(o, { box, xr: [0, 720], yr: [-34, 34], xl: 'ωt / °', yl: 'u / V', c: [{ f: x => st.a * RT2 * Math.sin(x * D2R), col: U.C.blue, w: 1.6 }, { f: x => st.b * RT2 * Math.sin((x + st.p) * D2R), col: U.C.gold, w: 1.6 }, { f: x => s.m * RT2 * Math.sin(x * D2R + s.ph), col: U.C.red }] });
            U.vline(o.ctx, F, (th / D2R) % 720, U.C.mut, [4, 4]);
          });
          function go() { const s = calc(); U.stats(ui.stats, [{ l: '合成有效值', v: U.f(s.m, 2, 'V'), cls: 'ok' }, { l: '有效值直接相加', v: U.f(st.a + st.b, 0, 'V') }, { l: '两路相位差', v: st.p + '°' }]); P.redraw(); }
          go(); api.anim(dt => { th = (th + dt * 1.2) % (4 * Math.PI); P.redraw(); });
        } },
      { title: 'j 是什么：把指针转 90°', only: 'hard', ui: 'chips / ctls / plot / stats / take',
        how: ['j 是虚数单位（数学里写 i，电路里 i 已经表示电流）。指针写成 a + jb：a 是实部，b 是虚部。给它乘 j，看长度和角度怎样变。', '一根指针有两种说法：横走几步、竖走几步，或者指针多长、朝哪个角度。写在数字前面的 j 意思是"这个数竖着走"，再乘一个 j 就是把指针逆时针转 90°。正数朝右、朝上，负数朝左、朝下。'],
        ana: '"向东 6 步、向南 8 步"和"直线 10 步、偏南 53°"说的是同一个地方。',
        guess: { q: '一根朝右、长 1 的指针，连续转两次 90°（乘两次 j），会指向哪里？', o: ['朝左，也就是 −1', '回到朝右', '朝下'], a: 0, why: '两次 90° 是半圈，指针反向。所以 j × j = −1。' },
        try: [['保持横 6、竖 −8，读长度和角度。', '长 10，角度 −53.1°。串联 RC 那个 6 V、8 V、10 V 就是这个三角形。'], ['依次点"× j"和"× j × j"。', '长度一直是 10，角度每次加 90°。']],
        why3: ['复数 j', ['交流量有大小和相位两样，一个普通的数只能记一样。', '一个普通的数只记得住大小，记不住快慢差几拍。'], ['用一个复数同时记下两样，乘除 j 就对应相位 ±90°。', '一种写法记下指针的长短和方向。'], ['地图上"往东 600 米、往南 800 米"和"偏南 53°、直线 1 公里"是同一个地方。', '电能质量分析仪把电流拆成两部分：和电压同步的、和电压差 90° 的。']],
        init(ui, api) {
          let k = 0, rot = 0;
          const r1 = v => n(Math.round(v * 10) / 10), r2 = v => n(Math.round(v * 100) / 100);
          const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: '横向 a（实部）', min: -10, max: 10, step: 1, v: 6, fmt: v => n(v) }, { k: 'b', label: '竖向 b（虚部）', min: -10, max: 10, step: 1, v: -8, fmt: v => n(v) }], go);
          /* 乘 k 次 j：(a, b) → (−b, a)；0 − im 避免出现 −0 */
          const turned = () => { let re = st.a, im = st.b; for (let q = 0; q < k; q++) [re, im] = [0 - im, re]; return { re, im, m: Math.hypot(re, im), ph: re || im ? Math.atan2(im, re) / D2R : 0 }; };
          const P = U.canvas(ui.plot, 340, o => {
            const c = Math.cos(rot), s = Math.sin(rot), tiny = v => Math.abs(v) < 0.05 ? 0 : v, x = tiny(st.a * c - st.b * s), y = tiny(st.a * s + st.b * c), len = Math.hypot(x, y);
            const list = [{ re: x, im: 0, c: 'blue', dash: [5, 4] }, { re: 0, im: y, from: [x, 0], c: 'gold', dash: [5, 4] }, { re: x, im: y, c: 'red', l: len ? $t`长 ${r1(len)}` : '', w: 3.2 }];
            if (k) list.unshift({ re: st.a, im: st.b, c: 'mut', dash: [3, 4], w: 1.4 });
            const F = U.phasor(o.ctx, { x: 0, y: 0, w: o.w, h: o.h }, list, { max: 12, ring: [5, 10], axes: false });
            if (!len) return;
            /* 两条直角边的标签放在三角形外侧，给角度标签让位置 */
            if (x) U.text(o.ctx, $t`横 ${r1(x)}`, F.X(x / 2), F.Y(0) + (y >= 0 ? 13 : -13), U.C.blue, 'center', 13, 700);
            if (y) U.text(o.ctx, $t`竖 ${r1(y)}`, F.X(x) + (x >= 0 ? 8 : -8), F.Y(y / 2), U.C.gold, x >= 0 ? 'left' : 'right', 13, 700);
            const ang = Math.atan2(y, x), r = 24, ctx = o.ctx;
            ctx.save(); ctx.strokeStyle = U.C.red; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(F.X(0), F.Y(0), r, 0, -ang, ang > 0); ctx.stroke(); ctx.restore();
            U.text(ctx, r1(ang / D2R) + '°', F.X(0) + (r + 17) * Math.cos(ang / 2), F.Y(0) - (r + 17) * Math.sin(ang / 2), U.C.red, 'center', 12, 700);
          });
          function go() {
            const z = turned(), sq = v => v < 0 ? `(${n(v)})²` : `${n(v)}²`, from = DL.rect({ re: st.a, im: st.b }), to = DL.rect(z), m = r2(z.m), ph = r1(z.ph);
            U.stats(ui.stats, [{ l: '横竖写法', v: to }, { l: '长度', v: m }, { l: '角度', v: ph + '°' }]);
            const hard = !k ? $t`长度 √(${sq(st.a)} + ${sq(st.b)}) = ${m}，角度 ${ph}°，所以 ${to} = ${m}∠${ph}°。a < 0 时，arctan(b/a) 的结果要再加或减 180°。`
              : $t`(${from}) × ${['', 'j', 'j²', 'j³'][k]} = ${to}。长度不变，仍是 ${m}；角度转了 ${k * 90}°。`;
            const soft = !k ? $t`横 ${n(st.a)}、竖 ${n(st.b)}，和"长 ${m}、角度 ${ph}°"是同一根指针。`
              : $t`转了 ${k * 90}°：长短没变，现在是横 ${n(z.re)}、竖 ${n(z.im)}。`;
            ui.take.innerHTML = `<span class="hard">${hard}</span><span class="soft">${soft}</span>`;
            P.redraw();
          }
          U.chips(ui.chips, [{ k: '0', label: '原指针' }, { k: '1', label: '× j' }, { k: '2', label: '× j × j' }, { k: '3', label: '× j × j × j' }], v => { k = +v; go(); }, '0');
          go();
          api.anim(dt => { const goal = k * Math.PI / 2; if (rot === goal) return; rot += Math.sign(goal - rot) * Math.min(Math.abs(goal - rot), dt * 2.2); P.redraw(); });
        } },
      { title: '三种元件：R、L、C 的电压和电流', lite: { ctl: [], stat: ['阻抗角'] }, ui: 'chips / ctls / sch + plot / stats',
        how: ['电流固定为 1 A 有效值，切换元件并拖频率，看电压的大小和相位。', '点一下换元件，水流大小不变。红线（落差）的峰比蓝线（水流）靠左是早到，靠右是晚到。'],
        ana: '长水管有惯性，先要落差，水流才起得来；软膜要先灌进水，才有落差。',
        guess: { q: ['把元件换成电感。电压和电流，哪个先到最大？', '换成长水管（电感）。落差和水流，谁先到顶？'], o: ['电压先到', '电流先到', '同时到'], a: 0, why: ['u = L·di/dt：电流过零时变化最快，这时电压最大，所以电压超前四分之一周期。', '长水管里的水有惯性：落差先到顶，水流过四分之一拍才到顶。'] },
        try: [['电感下把频率从 50 Hz 拖到 500 Hz。', '电压有效值变为 10 倍，相位仍超前 90°。'], ['电容下做同样操作。', '电压降到十分之一，仍滞后 90°。']],
        why3: ['元件的相量关系', '这是所有交流计算的基础。', 'R 同相，L 超前 90°，C 滞后 90°。', ['分频器让高音走电容、低音走电感。', '滤波、补偿、起动电容都靠这条。']],
        init(ui, api) {
          let m = 'C', S = null, th = 0;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'f', label: '频率 f', min: 50, max: 500, step: 10, v: 100, fmt: v => v + ' Hz' }], go);
          const calc = () => { const w = 2 * Math.PI * st.f; return m === 'R' ? { z: 10, p: 0 } : m === 'L' ? { z: w * 0.016, p: 90 } : { z: 1 / (w * 160e-6), p: -90 }; };
          const P = U.canvas(ui.plot, 240, o => {
            const q = calc(), ym = Math.max(20, q.z * RT2 * 1.15);
            const F = DL.plot(o, { xr: [0, 720], yr: [-ym, ym], xl: 'ωt / °', yl: 'u / V、i / A×10', c: [{ f: x => 10 * RT2 * Math.sin(x * D2R), col: U.C.blue, l: '电流 ×10' }, { f: x => q.z * RT2 * Math.sin((x + q.p) * D2R), col: U.C.red, l: '电压' }] });
            U.vline(o.ctx, F, (th / D2R) % 720, U.C.mut, [4, 4]);
          });
          function go() {
            const q = calc(), part = m === 'R' ? R('X', [13, 2, 13, 11], 'R', 10) : m === 'L' ? { id: 'X', k: 'L', at: [13, 2, 13, 11], l: 'L', txt: '16 mH', v: 0.016 } : { id: 'X', k: 'C', at: [13, 2, 13, 11], l: 'C', txt: '160 µF', v: 160e-6 };
            S = DL.sch(ui.sch, { w: 19, h: 13, min: 11, color: false, alt: '电流源驱动单个元件', gnd: [[4, 11]], wires: [[[4, 2], [13, 2]], [[4, 11], [13, 11]]], parts: [{ id: 'J', k: 'I', at: [4, 11, 4, 2], l: 'i', txt: '1 A', v: 1 }, part] }, false);
            U.stats(ui.stats, [{ l: '阻抗模', v: U.f(q.z, 2, 'Ω') }, { l: '阻抗角', v: q.p + '°' }, { l: m === 'R' ? '电阻电压' : m === 'L' ? '电感电压' : '电容电压', v: U.f(q.z, 2, 'V') }]);
            P.redraw();
          }
          U.chips(ui.chips, [{ k: 'R', label: '电阻' }, { k: 'L', label: '电感' }, { k: 'C', label: '电容' }], k => { m = k; go(); }, 'C');
          go(); api.anim(dt => { th = (th + dt * 1.2) % (4 * Math.PI); const i = Math.sin(th); if (S) { S.show({ V: {}, I: { J: i, X: i } }); S.tick(dt); } P.redraw(); });
        } },
      { title: '串联 RLC 的相量图', only: 'hard', ui: 'ctls / sch + plot / stats / take',
        how: ['电流相量放在实轴上作参考，三个元件电压首尾相接得到电源电压。拖频率，看电感电压和电容电压此消彼长。', '一根接一根画指针，最后从起点连到终点就是电源。'],
        ana: '向东走电阻那段，向北走电感那段，再向南走电容那段。',
        guess: { q: '串联 RLC 中，电感电压或电容电压能不能比电源电压还大？', o: ['能', '不能，违反 KVL', '只有电阻为 0 才能'], a: 0, why: '两者反相，相互抵消后再和电阻电压合成，各自可以远大于电源电压。' },
        try: [['把频率拖到约 225 Hz。', 'U_L 和 U_C 相等抵消，电流最大。'], ['把 R 调到 2 Ω，看这时的 U_C。', '远大于电源的 10 V。']],
        why3: ['相量图', '复数算出的结果看不直观。', '相量图一眼看出谁超前、是否抵消。', ['解释为什么两块表读数之和大于电源。', '分析补偿和谐振时常画它。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'f', label: '频率 f', min: 100, max: 500, step: 5, v: 160, fmt: v => v + ' Hz' }, { k: 'r', label: '电阻 R', min: 2, max: 20, step: 1, v: 6, fmt: v => v + ' Ω' }], go);
          const L = 0.008, C = 62.5e-6;
          const P = U.canvas(ui.plot, 360, o => {
            const q = series(10, st.r, L, C, st.f), ur = q.ur, ul = q.ul, uc = q.uc, side = ul < uc ? 1 : -1, v = x => n(Math.round(x * 10) / 10);
            /* 总电压永远是 10 V，末端总落在 10 V 的虚线圆上；U_L、U_C 可以伸到圆外 */
            DL.phasor(o.ctx, { x: 0, y: 0, w: o.w, h: o.h }, [
              { re: ur, im: 0, c: 'blue', l: `U_R ${v(ur)} V`, side }, { re: 0, im: ul, from: [ur, 0], c: 'gold', l: `U_L ${v(ul)} V`, side: 1 }, { re: 0, im: -uc, from: [ur, ul], px: 8, c: 'red', l: `U_C ${v(uc)} V`, side: 1 }, { re: ur, im: ul - uc, c: 'ink', l: `U ${v(q.i * q.z)} V`, side: -side, w: 3 }],
              { ring: 10, ringL: $t`电源 10 V`, pad: 30 });
          });
          function go() {
            const q = series(10, st.r, L, C, st.f);
            S = DL.sch(ui.sch, rlcSpec(10, st.r, L, C, { alt: '串联 RLC' }), false);
            S.show({ V: {}, I: { U: -q.i, R: q.i, L: q.i, C: q.i } });
            U.stats(ui.stats, [{ l: '阻抗模', v: U.f(q.z, 2, 'Ω') }, { l: '阻抗角', v: n(q.phi, 1) + '°' }, { l: '电流有效值', v: U.f(q.i, 3, 'A') }, { l: '电路性质', v: Math.abs(q.x) < 0.3 ? '纯电阻性' : q.x > 0 ? '感性' : '容性', cls: Math.abs(q.x) < 0.3 ? 'ok' : '' }]);
            ui.take.innerHTML = KIT.sub($t`X_L = ${n(q.xl, 2)} Ω，X_C = ${n(q.xc, 2)} Ω。U_R = ${n(q.ur, 2)} V，U_L = ${n(q.ul, 2)} V，U_C = ${n(q.uc, 2)} V。`);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '阻抗和导纳：串联用一个，并联用另一个', adv: true, ui: 'chips / ctls / plot / stats / take',
        how: '同一对 R、C，串联时阻抗相加，并联时导纳相加。看频率变化时两种接法的阻抗模和阻抗角。',
        guess: { q: 'R 和 C 并联，频率很高时总阻抗接近？', o: ['接近 0', '接近 R', '无穷大'], a: 0, why: '高频时容抗很小，电流几乎全走电容。' },
        try: [['并联下把频率拖到最低。', '阻抗接近 R = 10 Ω。'], ['串联下把频率拖到最低。', '阻抗非常大，电容几乎是开路。']],
        why3: ['阻抗与导纳', '并联支路用阻抗算要通分，很繁。', '并联直接把导纳相加，再取倒数。', ['示波器输入标注 1 MΩ 并 15 pF。', '电力系统节点法用导纳矩阵。']],
        init(ui) {
          let m = 's';
          const st = U.controls(ui.ctls, ui.id, [{ k: 'f', label: '频率 f', min: 100, max: 10000, log: true, v: 1600, fmt: v => v.toFixed(0) + ' Hz' }], go);
          const calc = f => { const w = 2 * Math.PI * f, r = 10, C = 10e-6; if (m === 's') { const x = -1 / (w * C); return { re: r, im: x }; } const g = 1 / r, b = w * C, d = g * g + b * b; return { re: g / d, im: -b / d }; };
          const P = U.canvas(ui.plot, 240, o => {
            DL.plot(o, { xr: [100, 10000], yr: [0, 50], xlog: true, xl: 'f / Hz', yl: '阻抗模 / Ω', left: true, c: [{ f: f => { const z = calc(f); return Math.hypot(z.re, z.im); }, col: U.C.red }] });
            const F = U.frame(o.ctx, { x: 46, y: 20, w: o.w - 60, h: o.h - 50 }, { xr: [100, 10000], yr: [0, 50], xlog: true });
            const z = calc(st.f); U.dot(o.ctx, F, st.f, Math.min(50, Math.hypot(z.re, z.im)), U.C.red, 6);
          });
          function go() {
            const z = calc(st.f), mag = Math.hypot(z.re, z.im), ph = Math.atan2(z.im, z.re) / D2R;
            U.stats(ui.stats, [{ l: '阻抗模', v: U.f(mag, 2, 'Ω') }, { l: '阻抗角', v: n(ph, 1) + '°' }, { l: '导纳', v: U.f(1 / mag, 3, 'S') }]);
            ui.take.innerHTML = KIT.sub(m === 's' ? $t`串联：Z = R + 1/(jωC) = ${DL.rect(z, 2)} Ω` : $t`并联：Y = 1/R + jωC = 0.1 + j${n(2 * Math.PI * st.f * 1e-5, 3)} S，Z = 1/Y = ${DL.rect(z, 2)} Ω`);
            P.redraw();
          }
          U.chips(ui.chips, [{ k: 's', label: 'R 串 C' }, { k: 'p', label: 'R 并 C' }], k => { m = k; go(); }, 's');
          go();
        } }
    ],
    derive: [['① 欧拉公式：', '正弦量是旋转复数的虚部：<span class="f">√2·U·sin(ωt + φ) = Im[√2·U·e^{jφ}·e^{jωt}]</span>所有量都带同一个 e^{jωt}，可以约去，只留 U∠φ。'],
      ['② 微分变乘法：', '对 e^{jωt} 求导等于乘 jω。因此 u = L·di/dt 变成<span class="f">U̇ = jωL·İ</span>i = C·du/dt 变成 İ = jωC·U̇。'],
      ['③ 定律照搬：', 'KCL、KVL 是线性的，对相量同样成立。于是串并联、分压分流、节点法、戴维南定理都可直接使用，只是运算用复数。'],
      ['④ 有效值：', '电阻平均发热 (1/T)∫i²R dt = I²R，所以有效值是"先平方、再平均、再开方"。'],
      ['⑤ 为什么正弦是 √2：', '<span class="f">sin²x = (1 − cos 2x)/2</span>cos 2x 在整周期里平均为 0，所以 sin² 的平均值正好是 1/2，I = I_m/√2。这个 √2 只属于正弦波：峰值 10 V 的方波有效值是 10 V，三角波是 10/√3 ≈ 5.77 V。只会取整流平均值、再按正弦定标（乘 1.11）的万用表，量这个方波显示 11.1 V，偏高 11 %；量三角波显示 5.55 V，偏低 4 %。要量非正弦波，得用"真有效值"表。'],
      ['⑥ 一根指针为什么够用：', '同频率的两个正弦量相加，结果还是同频率的正弦量，所以仍能用一根指针表示，合成有效值是 √(U_1² + U_2² + 2·U_1·U_2·cos φ)：6 V 和 8 V 在 φ = 0°、90°、180° 时分别是 14、10、2 V。频率不同就不能画在同一张相量图上，但有效值仍可按平方和开方，例如 50 Hz 的 6 V 加 150 Hz 的 8 V 是 10 V，与初相位无关。'],
      ['⑦ 频率改变阻抗：', 'X_L = ωL 正比于频率，X_C = 1/(ωC) 反比于频率。16 mH 在 50 Hz 时是 5.03 Ω，500 Hz 时是 50.3 Ω；160 µF 从 19.9 Ω 降到 1.99 Ω。直流时 ω = 0：电感相当于短路，电容相当于开路。']],
    ex: { t: '串联 RLC 的电流和各段电压', stem: '电源 10 V、ω = 1000 rad/s，串联 R = 6 Ω、L = 8 mH、C = 62.5 µF。求电流和各元件电压。', fig: exFig,
      sol: ['X_L = ωL = 8 Ω，X_C = 1/(ωC) = 16 Ω。', 'Z = 6 + j(8 − 16) = 6 − j8 = 10∠−53.13° Ω。', '取电源电压初相为 0：İ = 10/Z = 1∠53.13° A（容性，电流超前）。', 'U_R = 6 V，U_L = 8 V（∠143.13°），U_C = 16 V（∠−36.87°）。注意 U_C 大于电源电压。'],
      end: '两条独立的验算。一是 KVL 按复数相加：(3.6 + j4.8) + (−6.4 + j4.8) + (12.8 − j9.6) = 10 + j0，正是电源电压；若把有效值直接相加会得到 30 V。二是功率：I²R = 1² × 6 = 6 W，U·I·cos φ = 10 × 1 × 0.6 = 6 W，两边一致。' },
    mis: [['有效值满足 KVL，可以直接相加', ['KVL 对瞬时值和相量成立。有效值丢掉了相位，相加一般得不到正确结果。', '节拍不同的大小不能直接加。']],
      ['电容在交流电路里是开路', ['只有直流稳态才是开路。交流下容抗 1/(ωC)，频率越高通得越好。', '软膜来回鼓动，水流照样能来回走。'], 'hard'],
      ['阻抗是相量', ['阻抗是复数，但不代表任何正弦量，上面不加点。相量只用于电压电流。', '它是换算比例，不是一个在晃的量。'], 'hard'],
      ['电流总是滞后电压', ['感性电路电流滞后，容性电路电流超前。要看电抗的符号。', '长水管里水流比落差慢四分之一拍；软膜里反过来，水流快四分之一拍。']]],
    flow: [['写相量', '把正弦量换成 有效值∠初相', '一个量一根指针', 'u → U̇'], ['写阻抗', 'R、jωL、1/(jωC)', '每个元件一个比例', 'Z'], ['按直流方法解', '串并联、节点法、戴维南', '老办法照用', 'U̇ = Z·İ'], ['翻译回去', '由模和角写出时间函数', '指针变回波形', '√2·U·sin(ωt + φ)']],
    refs: { cn: '"电路"课"正弦稳态电路的分析"部分：正弦量、相量、阻抗和导纳、相量图。国内相量多用大写字母加点表示。', de: 'Grundlagen der Elektrotechnik：Wechselstromrechnung，komplexe Rechnung，Zeigerdiagramm，Impedanz / Admittanz，Blindwiderstand。', en: 'Circuit Analysis：sinusoidal steady-state analysis，phasors，impedance and admittance，phasor diagrams。', diff: '德国用下划线表示复数（U 下划线），国内加点，英美常用粗体或上划线。美国教材常用幅值和余弦作相量基准，国内和德国常用有效值；做题先看清约定。' },
    link: [['游戏模电：滤波电容对交流意味着什么', '../电子过山车/index.html'], ['LE-EA：交流电机和逆变器里的相量', '../电力电子与电气传动入门/index.html']],
    key: [['有效值相加要看相位', 'm3'], ['L 超前、C 滞后各 90°', 'w3'], ['相量图首尾相接', 'w4']],
    sum: '正弦稳态下用相量表示电压电流、用阻抗表示元件，KCL、KVL 和一切线性电路方法照用；大小和相位要一起算。',
    sumS: '节拍不同，大小就不能直接加：6 V 和 8 V 合起来是 10 V。细管同步，长水管和软膜各差四分之一拍。',
    cheat: [['U = U_m/√2', '有效值'], ['ω = 2πf = 2π/T', '角频率'], ['X_L = ωL', '感抗'], ['X_C = 1/(ωC)', '容抗'], ['|Z| = √(R² + X²)，φ = arctan(X/R)', '串联阻抗'], ['j² = −1，a + jb = √(a² + b²) ∠ arctan(b/a)', '复数的两种写法；a < 0 时角度加或减 180°'], ['Y = G + jB = 1/Z', '导纳'], ['U = √(U_R² + (U_L − U_C)²)', '串联电压三角形']],
    quiz: [
      { q: '纯电感上的电压相对电流？', o: ['超前 90°', '滞后 90°', '同相'], a: 0, why: '长水管有惯性：要先有落差，水流才慢慢起来。' },
      { q: '两条并联支路电流 3 A（电阻）和 4 A（电容），总电流是？', o: ['5 A', '7 A', '1 A'], a: 0, why: '两股电流节拍差 90°，像走直角：3 和 4 合成 5。' },
      { q: 'u = 311 sin(314t) V 的有效值和频率约为？', o: ['220 V，50 Hz', '311 V，50 Hz', '220 V，314 Hz'], a: 0, why: '311/√2 ≈ 220；314/2π ≈ 50。', hard: true },
      { q: '指针 3 + j4 换成长度和角度是？', o: ['长 5，角度约 53°', '长 7，角度 45°', '长 5，角度约 37°'], a: 0, why: '√(3² + 4²) = 5；竖的比横的长，角度大于 45°。', hard: true },
      { q: 'R = 3 Ω 与 X_L = 4 Ω 串联，阻抗模是？', o: ['5 Ω', '7 Ω', '1 Ω'], a: 0, why: '√(9 + 16) = 5。', hard: true }
    ]
  });
})();
