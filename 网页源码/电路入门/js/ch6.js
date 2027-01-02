/* 第 6 章：电容、电感与一阶暂态。习题在 d6.js。 */
(window.SOFTSTAT = window.SOFTSTAT || {}).ch6 = {
  '当前时刻': '现在是第几秒', '电容电压 u_C': '水箱里的水位', '电容电流': '进水箱的水流', '时间常数 τ': '灌到大半要多久', '存储能量': '水箱里存的水能', '电流变化量': '水流变了多少', '电压变化量': '水位变了多少', '当前的值': '这一刻的水位', '电阻 R_1 的电流': '进水管的水流', '电阻 R_2 的电流': '漏水管的水流', '线圈电流': '长水管里的水流', '电感电压': '长水管两头的落差', '开关两端最高电压': '阀门两边最大的落差', '衰减到 5 % 用时': '水流停下要多久', '线圈储能': '冲劲里存的能量', '纹波幅度': '水位来回晃多大', 'τ 与周期之比': '反应快慢比节拍', '输出峰值': '出水最高到哪'
};
Gloss.add([
  [['电容元件', '电容器'], '两块隔开的导体，能存电荷。电流等于电容乘电压的变化率。', 'Kondensator', 'capacitor', 6],
  [['电感元件', '电感线圈'], '绕起来的导线，能在磁场里存能量。电压等于电感乘电流的变化率。', 'Spule / Induktivität', 'inductor', 6],
  [['暂态', '过渡过程'], '电路从一个稳定状态走向另一个稳定状态的过程。', 'Ausgleichsvorgang', 'transient', 6],
  [['稳态'], '过渡过程结束后，电压电流不再变化或按固定规律变化的状态。', 'stationärer Zustand', 'steady state', 6],
  [['换路定则'], '换路瞬间电容电压和电感电流不能跳变。', 'Stetigkeitsbedingung', 'continuity condition', 6],
  [['时间常数'], '一阶电路变化快慢的尺度：RC 或 L/R。经过一个时间常数完成约 63 % 的变化。', 'Zeitkonstante', 'time constant', 6],
  [['三要素法'], '一阶电路的任何响应由初始值、稳态值和时间常数三个量决定。', 'Ansatz mit Anfangs- und Endwert', 'three-element method', 6],
  [['续流二极管'], '并在线圈两端的二极管，给断电后的电感电流一条回路。', 'Freilaufdiode', 'flyback diode', 6],
  [['零输入响应'], '没有外加激励，只靠电容或电感里原有的能量产生的响应。', 'freie Antwort', 'natural response', 6],
  [['零状态响应'], '储能元件原来没有能量，只由外加激励产生的响应。', 'erzwungene Antwort', 'step response', 6]
]);
(function () {
  const { n, R, V, C } = DL;

  M3D.story('c6', {
    title: '电容要灌水，电感有惯性',
    softHud: true, wide: 1.15,
    cam: { target: [0, 1.1, 0], r: 14.5, th: 0.25, ph: 0.55 },
    steps: [
      { t: '合上开关，电容电压慢慢爬', q: '12 V 一合上，电容两端马上就是 12 V 吗？',
        g: { q: '电容原来没有电。开关合上的一瞬间，电容电压是多少？', o: ['还是 0 V', '立刻 12 V', '6 V'], a: 0, why: '电容电压由电荷决定，u = q/C。电荷要靠电流一点点搬过去，瞬间搬不了。' },
        hard: '<p>电源经 R = 1.5 kΩ 给 C = 1000 µF 充电。右边节点的高度就是 u_C，它从 0 连续爬到 12 V。每 6 s 重演一次。</p>',
        soft: '<p>电容是水箱，电阻是细水管。合上开关，水位从 0 一点点涨到 12 V。</p><p>水要一点点灌进去，所以水位跳不了。</p>',
        k: '电容电压不能突变。', ks: '水箱的水位跳不了。', hl: 'u_C',
        yt: '充电过程', y: { w: '电路开关、信号翻转的那一段时间里，稳态分析不再适用。', d: '描述从一个状态到另一个状态怎么走。', u: '日常：相机闪光灯按下后要等几秒才能再闪。工厂：变频器上电要先给母线电容预充电。' } },
      { t: '快慢由 RC 决定', q: '换一个电阻，快慢怎么变？',
        g: { q: 'R 加倍，充到同样电压的时间怎么变？', o: ['也加倍', '减半', '不变'], a: 0, why: '时间常数 τ = RC，和 R、C 都成正比。' },
        hard: '<p>拖 R。τ = R·C：1 kΩ × 1000 µF = 1 s。经过 1τ 到 63 %，3τ 到 95 %，5τ 到 99 %。</p>',
        gs: { q: 'R 加倍，灌到同样水位的时间怎么变？', o: ['也加倍', '减半', '不变'], why: '管子细一倍，水流小一倍，灌到同样水位要多一倍时间。' },
        soft: '<p>拖电阻 R。管子越细、水箱越大，灌得越慢。</p><p>两个数一乘就是快慢的尺子 τ：1 kΩ 配 1000 µF 是 1 s，过一个 τ 灌到大约 63 %。</p>',
        ctl: [{ k: 'r', label: '电阻 R', min: 0.5, max: 4, step: 0.5, v: 2, fmt: v => +v.toFixed(1) + ' kΩ' }],
        k: 'τ = RC。', ks: '细管乘大箱等于慢。', hl: 'τ',
        yt: '时间常数', y: { w: '需要一个数来说"多快算快"。', d: '一个乘积就给出整条曲线的时间尺度。', u: '日常：声控灯亮多久由 RC 决定。工厂：单片机复位电路用 RC 保证上电延时。' } },
      { t: '刚合上的瞬间：电容像一根导线', q: '刚合上那一刻，电流有多大？',
        g: { q: '电容初始无电，R = 2 kΩ、电源 12 V。合闸瞬间的电流是？', o: ['6 mA', '0', '无穷大'], a: 0, why: '这一瞬间电容电压为 0，12 V 全部降在电阻上：12/2000 = 6 mA。' },
        hard: '<p>t = 0+ 时 u_C 仍为 0，电容相当于<b>短路</b>（一个 0 V 的电压源）。电流 i(0+) = U/R = 6 mA，是整个过程的最大值。</p>',
        soft: '<p>空水箱刚接上，对面没有水位顶着。</p><p>12 V 全压在细管上，所以这一刻水流最猛：6 mA。</p>',
        k: '0+ 时：未充电的电容看作短路。', ks: '空箱子来者不拒。', hl: 'i',
        yt: '0+ 等效电路', y: { w: '解微分方程需要知道起点。', d: '用连续性直接得到换路后的初值。', u: '日常：插上充电器时插头偶尔打火。工厂：大电容合闸会产生冲击电流，要串限流电阻。' } },
      { t: '很久以后：电容像断开', q: '充满以后还有电流吗？',
        hard: '<p>稳态时 u_C 不再变化，i = C·du/dt = 0，电容相当于<b>开路</b>。电阻没有电流，两端没有电压，电容上就是全部的 12 V。</p>',
        soft: '<p>水箱水位和水源一样高了，两头没有落差，水就不流了：电流 0。</p><p>长水管反过来：水流稳住以后，它就像一根普通直管。</p>',
        k: '直流稳态：电容开路，电感短路。', ks: '满了就不进水。', hl: 'u_C',
        yt: '稳态值', y: { w: '需要知道曲线最后停在哪里。', d: '把电容当开路，就是一个普通电阻电路。', u: '日常：手机充满后充电电流几乎为零。工厂：直流母线稳定后电容只吸收纹波电流。' } },
      { t: '放电：同一个时间常数', q: '把电源断开，让电容经电阻放电，曲线什么样？',
        hard: '<p>u_C = 12·e^{−t/τ}，电流反向。曲线形状和充电一样，只是终点变成 0。</p>',
        soft: '<p>水箱经细管往外漏。水位就是推水的劲，水位越低漏得越慢。</p><p>拖 R：管子越细，漏得越久。</p>',
        ctl: [{ k: 'r', label: '电阻 R', min: 0.5, max: 4, step: 0.5, v: 1.5, fmt: v => +v.toFixed(1) + ' kΩ' }],
        k: '任意一阶响应：终值 + (初值 − 终值)·e^{−t/τ}。', ks: '离终点越远走得越快。', hl: 'e^{−t/τ}',
        yt: '指数衰减', y: { w: '储能元件里的能量总要有去处。', d: '给出放到安全电压需要多久。', u: '日常：拔掉电源的设备指示灯过几秒才灭。工厂：检修前要等母线电容放电，并实测确认。' } },
      { t: '电感：电流不能突变', q: '线圈里正流着 0.1 A，突然把开关拉开，会怎样？',
        g: { q: '12 V 继电器线圈断电瞬间，开关两端电压最高可能是多少？', o: ['远高于 12 V', '正好 12 V', '0 V'], a: 0, why: '电流不能突变，仍是 0.1 A，只能硬挤过断开处很大的电阻，产生很高的电压。' },
        hard: '<p>线圈 L = 0.1 H、R = 120 Ω。开关断开按 10 kΩ 漏电通路算，开关处瞬间跳到约 1000 V。接上续流二极管后，电流改走二极管，开关处只到约 12.7 V。（慢动作演示）</p>',
        soft: '<p>长水管里的水正流着，猛关阀门，它收不住：阀门前冲出约 1000 V。</p><p>拖滑块接上旁路：水绕回去慢慢停下，只剩约 12.7 V。</p>',
        ctl: [{ k: 'd', label: '续流二极管', min: 0, max: 1, step: 1, v: 0, fmt: v => $t(v ? '接上' : '不接') }],
        k: '电感电流不能突变；断电要给它回路。', ks: '流动的水不能说停就停。', hl: '续流二极管',
        mis: '"开关断开了，线圈里立刻没有电流。" 电流要经过一段时间才能降到零，期间一定要有路可走。',
        yt: '电感的续流', y: { w: '切断电感电流时的高压会击穿开关管。', d: '二极管把电压钳在安全范围。', u: '日常：拔掉正在运转的吸尘器插头时有火花。工厂：继电器、电磁阀驱动电路必须并续流二极管或吸收回路。' } }
    ],
    build(W, P) {
      const B = M3D.board(W, {
        hs: 0.22, hMax: 3.2, Vref: 12, box: [-5, 5, -3.2, 2.8],
        nodes: {
          s: [[-4, 0, -4, -2], [-4, -2, -2.6, -2], [-2.6, -2, -2.6, -2.8]], m: [[-1, -2, 0.2, -2], [-0.4, -2, -0.4, -1.2]], c: [[1.8, -2, 3, -2], [3, -2, 3, -1.2]],
          k: [[0.2, -2, 3, -2], [3, -2, 3, -1.2], [0.2, -2, 0.2, -2.8]], o: [[-4, 0, -4, 2], [-4, 2, 3, 2], [3, 2, 3, 1.2], [-0.4, 1.2, -0.4, 2]]
        },
        parts: [
          { id: 'U', type: 'V', a: 'o', b: 's', pa: [-4, 0], pb: [-4, 0], lbl: { h: 'U = 12 V', s: '水源' } },
          { id: 'K', type: 'S', a: 's', b: 'm', pa: [-2.6, -2], pb: [-1, -2], lbl: { h: '开关 S_1', s: '进水阀' } },
          { id: 'K2', type: 'S', a: 'm', b: 'o', pa: [-0.4, -1.2], pb: [-0.4, 1.2], lbl: { h: '开关 S_2', s: '放水阀' } },
          { id: 'R', type: 'R', a: 'm', b: 'c', pa: [0.2, -2], pb: [1.8, -2], lbl: { h: 'R', s: '细管' } },
          { id: 'C', type: 'C', a: 'c', b: 'o', pa: [3, -1.2], pb: [3, 1.2], lbl: { h: 'C = 1000 µF', s: '水箱' } },
          { id: 'Lc', type: 'L', a: 's', b: 'k', pa: [-2.6, -2], pb: [0.2, -2], lbl: { h: '线圈 0.1 H', s: '长水管' } },
          { id: 'K3', type: 'S', a: 'k', b: 'o', pa: [3, -1.2], pb: [3, 1.2], lbl: { h: '开关', s: '阀门' } },
          { id: 'D', type: 'D', a: 'k', b: 's', pa: [0.2, -2.8], pb: [-2.6, -2.8], lbl: { h: '续流二极管', s: '回水旁路' } }
        ],
        flows: [
          { id: 'ch', pts: [[-4, 2, 'o'], [-4, 0, 'o'], [-4, 0, 's'], [-4, -2, 's'], [-2.6, -2, 's'], [-1, -2, 'm'], [0.2, -2, 'm'], [1.8, -2, 'c'], [3, -2, 'c'], [3, -1.2, 'c'], [3, 1.2, 'o'], [3, 2, 'o'], [-4, 2, 'o']] },
          { id: 'dis', pts: [[3, -1.2, 'c'], [3, -2, 'c'], [1.8, -2, 'c'], [0.2, -2, 'm'], [-0.4, -2, 'm'], [-0.4, -1.2, 'm'], [-0.4, 1.2, 'o'], [-0.4, 2, 'o'], [3, 2, 'o'], [3, 1.2, 'o']] },
          { id: 'coil', pts: [[-4, 2, 'o'], [-4, 0, 'o'], [-4, 0, 's'], [-4, -2, 's'], [-2.6, -2, 's'], [0.2, -2, 'k'], [3, -2, 'k'], [3, -1.2, 'k'], [3, 1.2, 'o'], [3, 2, 'o'], [-4, 2, 'o']] },
          { id: 'fw', pts: [[-2.6, -2, 's'], [0.2, -2, 'k'], [0.2, -2.8, 'k'], [-2.6, -2.8, 's'], [-2.6, -2, 's']] }
        ],
        nodeLabels: [{ n: 'c', at: [3.4, -2.7], h: 'u_C =', s: '水箱水位', fmt: v => +v.toFixed(1) + ' V' }, { n: 'k', at: [3.4, -2.7], h: '开关处', s: '阀门前', fmt: v => v.toFixed(v < 100 ? 1 : 0) + ' V' }, { n: 'o', at: [-2, 2.7], h: '0 V 参考', s: '地面', fmt: () => '' }]
      });
      /* 第 6 步不接二极管时，电流硬挤过断开处：沿小球路径画一段发亮的电弧 */
      const arc = W.add(new W.T.Mesh(new W.T.CylinderGeometry(0.05, 0.05, 1, 8), new W.T.MeshBasicMaterial({ color: 0x8fe8ff }))), up = new W.T.Vector3(0, 1, 0), gap = new W.T.Vector3();
      arc.visible = false;
      /* 第 6 步：两种接法的开关处峰值，同一比例、从 0 画起（1000 V 对 12.7 V，不截断） */
      const PK = [0.1 * 10000, 12.7], bar = W.bars({ at: [5.6, 0, -0.4], h: 3.5, max: 1000, gap: 1.7, w: 0.55, items: [{ id: 'hv', t: { h: '不接二极管', s: '不接旁路' }, col: 0xd9480f }, { id: 'fw', t: { h: '接续流二极管', s: '接上旁路' }, col: 0x2e9e5b }] });
      /* 第 2、3、5 步：电路后面立一块 u_C(t) 波形板；虚线是固定 R 的参照 */
      const bd = W.board2({ at: [-3, 3.3, -3.9], w: 6, h: 2.2, xr: [0, 12], yr: [0, 13], lines: [{ col: 0x9db0c8, r: 0.025, dash: 4 }, { col: 0xff5a4a, r: 0.045 }] });
      const curve = (rk, dis) => Array.from({ length: 241 }, (_, k) => { const t = k * 0.05, e = Math.exp(-t / rk); return [t, dis ? 12 * e : 12 * (1 - e)]; });
      let step = 0, tt = 0, sig = '';
      return {
        step(i) {
          step = i; tt = 0; sig = ''; arc.visible = false; B.labels();
          bar.show(i === 5); bd.show(i === 1 || i === 2 || i === 4);
          if (i === 5) {
            bar.set(PK);
            W.label('v_hv', '约 1000 V', [5.6, 3.85, -0.4], 'red'); W.label('v_fw', '约 12.7 V', [7.3, 0.9, -0.4], 'volt');
            W.label('bars', { h: '开关处峰值电压（同一比例）', s: '阀门前最高水位（同一比例）' }, [6.4, 4.5, -0.4]).part = true;
          }
          if (i === 1 || i === 2 || i === 4) {
            W.label('bd', { h: 'u_C 随时间（0–12 s）', s: '水位随时间（0–12 秒）' }, bd.at(6, 13.9));
            W.label('bd12', '12 V', bd.at(12.6, 12));
            if (i !== 2) W.label('bdref', i === 4 ? '虚线：R = 3 kΩ' : '虚线：R = 1 kΩ', bd.at(9.5, i === 4 ? 9.5 : 4));
          }
          B.show(i === 5 ? ['s', 'k', 'o', 'U', 'Lc', 'K3', 'D', 'coil', 'fw'] : i === 4 ? ['s', 'm', 'c', 'o', 'U', 'K', 'K2', 'R', 'C', 'dis'] : ['s', 'm', 'c', 'o', 'U', 'K', 'K2', 'R', 'C', 'ch']);
        },
        update(dt) {
          tt += dt;
          const A = x => U.f(x * 1000, 2, 'mA'), Vv = x => U.f(x, 1, 'V');
          if (step === 5) {
            const d = P.d ? 1 : 0, key = 'd' + d; if (key !== sig) { sig = key; tt = 0; }
            const T = tt % 5, open = T > 1.8, x = Math.max(0, T - 1.8);
            let i, vk;
            if (!open) { i = 0.1; vk = 0; } else if (d) { i = Math.max(0, (0.1 + 0.7 / 120) * Math.exp(-x / 1.1) - 0.7 / 120); vk = i > 0 ? 12.7 : 12; } else { const inf = 12 / 10120; i = inf + (0.1 - inf) * Math.exp(-x / 0.45); vk = i * 10000; }
            B.set({ s: 12, k: vk, o: 0 }, { coil: open && d ? 0 : i / 0.1, fw: open && d ? i / 0.1 : 0 }, { K3: { on: !open }, D: { on: open && d && i > 0 } });
            B.show(d ? ['s', 'k', 'o', 'U', 'Lc', 'K3', 'D', 'coil', 'fw'] : ['s', 'k', 'o', 'U', 'Lc', 'K3', 'coil']);
            arc.visible = open && !d && i / 0.1 > 0.02;
            if (arc.visible) {
              const top = Math.max(-3.2, Math.min(3.2, vk * 0.22)) + 0.15, len = Math.hypot(top - 0.15, 2.4), w = 1 + 0.35 * Math.sin(W.time * 45);
              gap.set(0, 0.15 - top, 2.4).normalize(); arc.quaternion.setFromUnitVectors(up, gap); arc.position.set(3, (top + 0.15) / 2, 0); arc.scale.set(w, len, w);
              W.label('arc', { h: '电弧 / 漏电路径（按 10 kΩ 算）', s: '水硬挤过关死的阀门' }, [3.3, (top + 0.15) / 2 + 0.35, 0], 'red').part = true;
            } else if (W.labels.arc) W.labels.arc.on = false;
            if (open && !d && vk * 0.22 > 3.2) W.label('cut', { h: '导线高度只画到 14.5 V', s: '水位只画到这么高' }, [0.6, 3.75, -2], 'red').part = true; else if (W.labels.cut) W.labels.cut.on = false;
            W.hud(M3D.rows([['开关', open ? '断开' : '闭合'], ['线圈电流', A(i), i / 0.1], ['开关处电压', U.f(vk, vk > 100 ? 0 : 1, 'V'), Math.min(1, vk / 1000)]]));
            return;
          }
          const rk = step === 1 ? (P.r != null ? P.r : 2) : step === 4 ? (P.r != null ? P.r : 1.5) : step === 2 ? 2 : 1.5, tau = rk;
          const key = [step, rk].join(); if (key !== sig) { sig = key; tt = 0; W.label('p_R', { h: $t`R = ${n(rk, 1)} kΩ`, s: $t`细管 ${n(rk, 1)} kΩ` }); }
          const t = step === 2 ? 0 : step === 3 ? 20 : tt % (step === 0 ? 6 : Math.max(4, 5 * tau));
          const e = Math.exp(-t / tau), dis = step === 4, uc = dis ? 12 * e : 12 * (1 - e), i = 12 * e / (rk * 1000), norm = i / 0.016;   /* 按固定的 16 mA 归一，换 R 时光带粗细能直接比 */
          if (step === 1 || step === 2 || step === 4) {
            const bk = [step, rk].join(); if (bk !== bd.key) { bd.key = bk; bd.draw(0, step === 2 ? [] : curve(dis ? 3 : 1, dis)); bd.draw(1, curve(rk, dis)); }
            bd.level(12); bd.dot(0, Math.min(12, t), uc, 0xffffff);
          }
          B.set({ s: 12, m: dis ? 0 : 12, c: uc, o: 0 }, { ch: dis ? 0 : norm, dis: dis ? norm : 0 }, { K: { on: !dis }, K2: { on: dis } });
          W.hud(M3D.rows([['时间 t', step === 2 ? '0+' : step === 3 ? '∞' : U.f(t, 1, 's')], ['u_C', Vv(uc), uc / 12], ['i', A(i), norm / 1.5], ['τ = RC', U.f(tau, 1, 's')]]));
        },
        skin: m => B.skin(m)
      };
    }
  });

  /* 一阶 RC 电路（例题与交互块共用）：U 经开关和 R1 给并联的 R2、C 供电 */
  const rcSpec = (mode, more) => {
    const base = Object.assign({ w: 27, h: 14, min: 10, color: false, gnd: [[3, 12]], wires: [[[3, 2], [4, 2]], [[7, 2], [8, 2]], [[13, 2], [21, 2]], [[3, 12], [21, 12]]] }, more || {});
    const parts = [V('U', [3, 2, 3, 12], 'U', 12), { id: 'S1', k: 'S', at: [4, 2, 7, 2], l: 'S', on: mode !== 'before' }, R('R1', [8, 2, 13, 2], 'R_1', 4000), R('R2', [15, 2, 15, 12], 'R_2', 8000)];
    if (mode === 'zero') parts.push({ id: 'C', k: 'V', at: [21, 2, 21, 12], l: 'u_C(0+)', txt: '0 V', v: 0 });
    else if (mode === 'inf') parts.push({ id: 'P', k: 'O', at: [21, 2, 21, 12], l: 'C 开路' });
    else parts.push({ id: 'C', k: 'C', at: [21, 2, 21, 12], l: 'C', txt: '1000 µF', v: 1e-3 });
    return Object.assign(base, { parts });
  };
  const exFig = el => { const S = DL.sch(el, rcSpec('before'), false); return { tick: S.tick }; };

  Course.chapter({
    id: 'ch6', n: 6, lite: true, t: '电容、电感与一阶暂态', nav: '一阶暂态', de: 'Ausgleichsvorgänge erster Ordnung', s: '储能元件、换路定则、时间常数、三要素法',
    h: '开关动作之后，电路要花一段时间才能走到新状态',
    lede: ['电容储存电场能量，电感储存磁场能量。能量不能瞬间搬走，所以电容电压和电感电流不会跳变。只含一个储能元件的电路，响应都是一条指数曲线，三个数就能写出来。', '电容像水箱，灌满要时间；电感像长水管里的水，冲起来停不下。存进去的能量搬不快，所以开关一拨，总要过一会儿才走到新状态。'],
    open: {
      q: '用开关切断一个 12 V 继电器线圈的电流，开关两端最高会出现多少电压？',
      o: ['最多 12 V', '0 V，断电就没有电压了', '可能上千伏'], a: 2,
      ans: ['线圈 120 Ω、0.1 H，稳态电流 0.1 A。断开瞬间电流不能突变，只能挤过开关处很大的电阻（按 10 kΩ 估计），电压约 0.1 A × 10 kΩ = 1000 V。并一只续流二极管，电压就钳在约 12.7 V。', '正流着的水猛地被关住，会砸出很高的压力：漏电通路按 10 kΩ 估，约 1000 V。给它一条绕回去的路（续流二极管），就只有约 12.7 V。'],
      can: ['换路瞬间哪些量不能跳？', '时间常数怎么求？', '怎样不解微分方程就写出响应？']
    },
    kp: ['电容与电感的伏安关系', '储能与换路定则', '时间常数', '三要素法', '一阶电路的响应类型'],
    pre: ['ch5'],
    story: 'c6',
    intu: {
      p: [['电容的电流正比于电压的变化率 i = C·du/dt；电感的电压正比于电流的变化率 u = L·di/dt。要让 u_C 或 i_L 瞬间跳变，需要无穷大的电流或电压。', '水箱水位要跳变就得瞬间倒进一大桶水；长水管里的水流要跳变就得用无穷大的力。现实里都做不到。'],
        ['只有一个储能元件时，列出的是一阶微分方程，解总是"终值 + 指数衰减项"。', '所以曲线长得都一样：从起点出发，越靠近终点走得越慢，因为剩下的推力越来越小。']],
      why3: ['一阶暂态', ['稳态分析回答不了"开关动作之后那一小段发生什么"。', '开关一拨，中间那一段怎么走？'], ['预测延时、冲击电流和过电压，决定元件耐压和保护。', '知道要等多久、最高冲到哪。'], ['延时关灯、闪光灯充电、拔插头打火。', '继电器驱动、开关电源、复位电路、母线预充电。']]
    },
    eq: [['i_C = C·du_C/dt', '电容的电流等于电容量乘电压的变化率。'], ['u_L = L·di_L/dt', '电感的电压等于电感量乘电流的变化率。'], ['W_C = C·u²/2，W_L = L·i²/2', '电容和电感里储存的能量。'], ['u_C(0+) = u_C(0−)，i_L(0+) = i_L(0−)', '换路定则：电容电压和电感电流在换路瞬间保持不变。'], ['τ = R_{eq}·C 或 L/R_{eq}', 'R_{eq} 是从储能元件两端看进去的等效电阻。'], ['f(t) = f(∞) + [f(0+) − f(∞)]·e^{−t/τ}', '三要素法：直流激励下一阶电路任意电压电流的响应。']],
    ana: { p: ['把电路想成水路。'], rows: [['电容', '一只水箱，水位代表电压'], ['电感', '一段很长的水管，水流有惯性'], ['电阻', '细管，决定灌得快慢'], ['时间常数', '灌到大约六成三需要的时间'], ['续流二极管', '一条只能单向走的回水旁路']] },
    w: [
      { title: '两个元件的伏安关系：看斜率', only: 'hard', ui: 'chips / ctls / plot / stats / take',
        how: ['上面是给定的方波激励，下面是元件的响应。电容给电流看电压，电感给电压看电流。', '看输入是一块一块的，输出怎么变成一条斜线。'],
        ana: '进水量恒定时，水位匀速上涨。',
        guess: { q: '给电容通一个方波电流（正负交替），电容电压是什么形状？', o: ['三角波', '方波', '恒定直线'], a: 0, why: '电压是电流的积分。恒定电流让电压匀速上升，反向恒定电流让它匀速下降。' },
        try: [['把电容值调大。', '三角波的幅度按比例变小。'], ['切到电感。', '电压方波对应电流三角波，关系完全对偶。']],
        why3: ['储能元件的伏安关系', '它们不像电阻那样有固定的 u/i 比值。', '记住"电容看电压斜率、电感看电流斜率"。', ['手机触摸屏靠检测电容变化。', '开关电源电感的纹波电流、滤波电容的纹波电压都这样算。']],
        init(ui) {
          let m = 'C';
          const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: '激励幅值', min: 1, max: 5, step: 0.5, v: 2, fmt: v => +v.toFixed(1) + (m === 'C' ? ' mA' : ' V') }, { k: 'x', label: '元件值', min: 1, max: 10, step: 1, v: 2, fmt: v => v + (m === 'C' ? ' µF' : ' mH') }], go);
          const P = U.canvas(ui.plot, 300, o => {
            const a = st.a, x = st.x, T = 2, drive = t => (t % T) < 1 ? a : -a, dmax = a / x, resp = t => { const p = t % T; return (p < 1 ? p : 2 - p) * a / x; };
            const h = (o.h - 30) / 2;
            DL.plot(o, { box: { x: 46, y: 18, w: o.w - 60, h: h - 30 }, xr: [0, 6], yr: [-6, 6], yl: m === 'C' ? 'i_C / mA' : 'u_L / V', c: [{ pts: DL.sample(drive, [0, 6], 600), col: U.C.blue }] });
            DL.plot(o, { box: { x: 46, y: h + 24, w: o.w - 60, h: h - 24 }, xr: [0, 6], yr: [0, Math.max(1, Math.ceil(dmax))], xl: 't / ms', yl: m === 'C' ? 'u_C / V' : 'i_L / A', c: [{ pts: DL.sample(resp, [0, 6], 600), col: U.C.red }] });
          });
          function go() {
            const a = st.a, x = st.x, d = a / x;
            U.stats(ui.stats, [m === 'C' ? { l: '电压变化量', v: U.f(d, 2, 'V') } : { l: '电流变化量', v: U.f(d, 2, 'A') }, { l: '存储能量', v: m === 'C' ? U.f(0.5 * x * d * d, 2, 'µJ') : U.f(0.5 * x * d * d, 2, 'mJ') }]);
            ui.take.innerHTML = KIT.sub(m === 'C' ? DL.two($t`半个周期 1 ms 内：Δu = i·Δt/C = ${n(a, 1)} mA × 1 ms / ${x} µF = ${n(d, 2)} V。`, $t`用 ${n(a, 1)} mA 往里灌 1 ms，电压涨了 ${n(d, 2)} V。电容越大，涨得越少。`) : DL.two($t`半个周期 1 ms 内：Δi = u·Δt/L = ${n(a, 1)} V × 1 ms / ${x} mH = ${n(d, 2)} A。`, $t`用 ${n(a, 1)} V 推 1 ms，电流涨了 ${n(d, 2)} A。电感越大，涨得越少。`));
            P.redraw();
          }
          U.chips(ui.chips, [{ k: 'C', label: '电容' }, { k: 'L', label: '电感' }], k => { m = k; st.set({ a: st.a, x: st.x }, true); go(); }, 'C');
          go();
        } },
      { title: '充电和放电：开关一拨就开始计时', lite: { ctl: ['r'], stat: ['当前时刻', '电容电压 u_C'], chip: ['chg', 'dis'] }, ui: 'chips / ctls / sch + plot / stats',
        how: ['按钮控制开关，电路实时仿真。电容看 u_C（τ = RC），电感看 i_L（τ = L/R）。拖 R 和 C、L 看快慢。', '点按钮开关阀门，看水箱水位怎么爬。拖细管的粗细 R，看快慢怎么变。'],
        ana: '进水阀和放水阀轮流开。',
        guess: { q: ['把 R 从 2 kΩ 改成 4 kΩ，充到 63 % 所需时间？', '把 R 从 2 kΩ 换成 4 kΩ，水位爬到六成三要多久？'], o: ['从 2 s 变成 4 s', '从 2 s 变成 1 s', '不变'], a: 0, why: ['τ = RC = 4 kΩ × 1000 µF = 4 s。', '管子细一倍，灌到同样水位就多花一倍时间：2 s 变成 4 s。'] },
        try: [['充电，等曲线走到一个时间常数处。', 'u_C 约为 7.6 V，即 12 V 的 63 %。'], ['充到一半时切到放电。', '曲线从当前值开始下降，不会跳到别处。'], ['切到“电感合闸”，看电流怎样起步。', '合上瞬间电流还是 0，然后慢慢爬到 2 A。刚开始爬得最快。']],
        why3: ['RC 充放电', '延时、滤波、定时都靠它。', '用时间常数估计快慢：3τ 基本到位，5τ 认为结束。', ['楼道声控灯延时熄灭。', '按键消抖、上电复位、软启动。']],
        init(ui, api) {
          let S = null, sim = null, m = 'chg', t = 0, hist = [], acc = 0, st = null, kind = '';
          const isL = () => m[0] === 'l';
          const tauOf = () => isL() ? st.l / st.r : st.r * st.c / 1000;
          function controls() {
            const k = isL() ? 'L' : 'C'; if (k === kind) return; kind = k; sim = null;
            st = U.controls(ui.ctls, ui.id, k === 'C'
              ? [{ k: 'r', label: '电阻 R', min: 0.5, max: 5, step: 0.5, v: 2, fmt: v => +v.toFixed(1) + ' kΩ' }, { k: 'c', label: '电容 C', min: 200, max: 2000, step: 200, v: 1000, fmt: v => v + ' µF' }]
              : [{ k: 'r', label: '电阻 R', min: 4, max: 12, step: 1, v: 6, fmt: v => v + ' Ω' }, { k: 'l', label: '电感 L', min: 4, max: 24, step: 4, v: 12, fmt: v => v + ' H' }], build);
            ui.ctls.querySelectorAll('.ctl').forEach(e => e.classList.toggle('hard', !e.htmlFor.endsWith('-r')));   /* 重建滑块后，软核仍只留 R */
          }
          const P = U.canvas(ui.plot, 230, o => {
            if (!st) return;
            const tau = tauOf(), top = isL() ? Math.ceil(12 / st.r + 0.3) : 13;
            const F = DL.plot(o, { xr: [0, 10], yr: [0, top], xl: 't / s', yl: isL() ? 'i_L / A' : 'u_C / V', c: [{ pts: hist, col: U.C.red }] });
            U.hline(o.ctx, F, isL() ? 12 / st.r : 12, U.C.mut, [4, 4]); if (tau < 10) { U.vline(o.ctx, F, tau, U.C.blue, [4, 4]); U.text(o.ctx, 'τ', F.X(tau) + 5, F.Y(top * 0.1), U.C.blue, 'left', 14, 700); }
          });
          const val = () => isL() ? sim.i('L') : sim.u('C');
          function build() {
            const old = sim ? val() : 0, on1 = m === 'chg' || m === 'lchg';
            const last = isL() ? { id: 'L', k: 'L', at: [20, 2, 20, 12], l: 'L', txt: st.l + ' H', v: st.l, ic: old, side: -1 } : { id: 'C', k: 'C', at: [20, 2, 20, 12], l: 'C', txt: st.c + ' µF', v: st.c * 1e-6, ic: old, side: -1 };
            S = DL.sch(ui.sch, { w: 25, h: 14, min: 10, color: false, imax: isL() ? 12 / st.r : 0.006, alt: isL() ? 'RL 合闸与放电电路' : 'RC 充放电电路', gnd: [[3, 12]], wires: [[[3, 2], [4, 2]], [[7, 2], [9, 2]], [[9, 2], [10, 2]], [[15, 2], [20, 2]], [[3, 12], [20, 12]]],
              parts: [V('U', [3, 2, 3, 12], 'U', 12), { id: 'S1', k: 'S', at: [4, 2, 7, 2], l: 'S_1', on: on1 }, { id: 'S2', k: 'S', at: [9, 2, 9, 12], l: 'S_2', on: !on1 }, R('R', [10, 2, 15, 2], 'R', isL() ? st.r : st.r * 1000), last] }, false);
            /* 电感的电流没处可去会冲出极高电压（下一张卡的内容），所以电感模式里点开关就是换一种接法 */
            S.on = (id, on) => { if (isL()) setMode((id === 'S1') === on ? 'lchg' : 'ldis'); else if (on) setMode(id === 'S1' ? 'chg' : 'dis'); else if (sim) { sim.get(id).on = false; sim.kick(); } };
            sim = S.tran(); sim.step(1e-4); sim.show(); t = 0; hist = [[0, val()]]; acc = 0; P.redraw();
          }
          function setMode(k) { m = k; controls(); build(); chips(k); }
          const chips = U.chips(ui.chips, [{ k: 'chg', label: '电容充电' }, { k: 'dis', label: '电容放电' }, { k: 'lchg', label: '电感合闸' }, { k: 'ldis', label: '电感放电' }], setMode, 'chg');
          controls(); build();
          api.anim(dt => {
            if (!S) return; const h = Math.min(dt, 0.05);
            if (t < 10) {
              for (let k = 0; k < 10; k++) sim.step(h / 10); t += h; acc += h;
              if (acc > 0.05) { acc = 0; hist.push([t, val()]); P.redraw(); }
              sim.show();
              U.stats(ui.stats, isL()
                ? [{ l: '当前时刻', v: U.f(t, 1, 's') }, { l: '线圈电流', v: U.f(sim.i('L'), 2, 'A'), cls: 'ok' }, { l: '电感电压', v: U.f(sim.u('L'), 2, 'V') }, { l: '时间常数 τ', v: U.f(tauOf(), 2, 's') }]
                : [{ l: '当前时刻', v: U.f(t, 1, 's') }, { l: '电容电压 u_C', v: U.f(sim.u('C'), 2, 'V'), cls: 'ok' }, { l: '电容电流', v: U.f(sim.i('C') * 1000, 2, 'mA') }, { l: '时间常数 τ', v: U.f(tauOf(), 2, 's') }]);
            }
            S.tick(dt);
          });
        } },
      { title: '三要素法：先找起点、终点和快慢', only: 'hard', ui: 'chips / sch + plot / take',
        how: ['按顺序点 0−、0+、∞，看储能元件在每个时刻换成什么，最后看由三个数画出的曲线。', '跟着按钮走：开关前、刚合上、很久以后。'],
        ana: '记下出发水位、最后水位和灌水快慢，整条曲线就定了。',
        guess: { q: '0+ 时刻，原来没有电的电容应当换成什么？', o: ['0 V 的电压源（相当于短路）', '开路', '8 kΩ 电阻'], a: 0, why: '电容电压不能突变，此刻仍是 0 V。' },
        try: [['看 0+ 时 R_2 的电流。', '为 0：R_2 两端电压就是电容电压，此刻是 0。'], ['看 ∞ 时的 u_C。', '8 V：电容开路后是普通分压。']],
        why3: ['三要素法', '每次都解微分方程太慢，还容易错。', '三个稳态或瞬时的电阻电路，加一次指数公式。', ['估算延时开关能亮多久。', '考试和现场估算一阶响应的标准方法。']],
        init(ui, api) {
          let S = null, m = 'before';
          const P = U.canvas(ui.plot, 220, o => {
            const tau = 8 / 3, f = t => 8 * (1 - Math.exp(-t / tau));
            const F = DL.plot(o, { xr: [-2, 14], yr: [0, 10], xl: 't / s', yl: 'u_C / V', c: m === 'curve' ? [{ pts: [[-2, 0], [0, 0]], col: U.C.red }, { pts: DL.sample(f, [0, 14], 200), col: U.C.red }, { pts: [[0, 0], [tau, 8]], col: U.C.blue, dash: [5, 4], w: 1.6 }] : [] });
            const dot = (t, v, l) => { U.dot(o.ctx, F, t, v, U.C.red, 6); U.text(o.ctx, l, F.X(t) + 8, F.Y(v) - 10, U.C.ink, 'left', 12, 700); };
            if (m === 'before') dot(-1, 0, '0−');
            if (m === 'zero') dot(0, 0, '0+');
            if (m === 'inf' || m === 'curve') { U.hline(o.ctx, F, 8, U.C.mut, [4, 4]); if (m === 'inf') dot(12, 8, '∞'); }
            if (m === 'curve') { U.vline(o.ctx, F, tau, U.C.blue, [4, 4]); dot(tau, f(tau), 'τ：63 %'); }
          });
          function go(k) {
            m = k;
            S = DL.sch(ui.sch, rcSpec(m === 'curve' ? 'run' : m, { alt: '开关合上的 RC 电路' }), false);
            const I = { before: { U: 0, R1: 0, R2: 0 }, zero: { U: -0.003, S1: 0.003, R1: 0.003, R2: 0, C: 0.003 }, inf: { U: -0.001, S1: 0.001, R1: 0.001, R2: 0.001 }, curve: { U: -0.0018, S1: 0.0018, R1: 0.0018, R2: 0.0006, C: 0.0012 } }[m];
            S.show({ V: {}, I });
            ui.take.innerHTML = KIT.sub({
              before: $t`0−：开关还没合上，电容没有电荷，u_C(0−) = 0。`,
              zero: DL.two($t`0+：u_C 仍是 0，电容换成 0 V 电压源。i_1 = 12/4 kΩ = 3 mA，全部进电容，R_2 电流为 0。`, $t`0+：刚合上这一刻，电容里还没有水，两头像直接接通。3 mA 全灌进电容，R_2 一点分不到。`),
              inf: DL.two($t`∞：电容开路。u_C(∞) = 12 × 8/(4 + 8) = 8 V，电流 1 mA。`, $t`∞：等很久，电容灌满，不再进水。水位停在 8 V，只剩 1 mA 流过两根细管。`),
              curve: DL.two($t`R_{eq} = 4 kΩ∥8 kΩ = 2.67 kΩ，τ = 2.67 s。u_C = 8·(1 − e^{−t/2.67}) V。`, $t`水位从 0 出发朝 8 V 爬，越爬越慢。快慢看 τ = 2.67 s：过一个 τ 大约走完六成。`)
            }[m]);
            P.redraw();
          }
          U.chips(ui.chips, [{ k: 'before', label: '0−' }, { k: 'zero', label: '0+' }, { k: 'inf', label: '∞' }, { k: 'curve', label: '合成曲线' }], go, 'before');
          go('before'); api.anim(dt => S && S.tick(dt));
        } },
      { title: '切断电感：续流二极管救了开关', lite: { ctl: ['ro'], stat: ['开关两端最高电压', '衰减到 5 % 用时'] }, ui: 'chips / ctls / sch + plot / stats',
        how: ['线圈 120 Ω，电源 12 V。开关在 t = 0 断开。比较有无续流二极管时开关两端的电压。', '12 V 泵推着 0.1 A 的水流过长水管，突然关阀。拖漏电电阻，再接上二极管比一比。'],
        ana: '猛关阀门和留一条回水旁路。',
        guess: { q: ['不接二极管时，断开处的等效电阻越大（断得越干脆），电压尖峰？', '不接二极管，阀门关得越死，冲出的尖峰会？'], o: ['越高', '越低', '不变'], a: 0, why: ['电流仍是 0.1 A，乘上更大的电阻，电压更高。', '这一瞬间水流还是那么多，缝越窄，要顶过去的压力就越大。'] },
        try: [['不接二极管，把漏电电阻拖到 50 kΩ。', '尖峰约 5000 V，持续时间却更短。'], ['接上二极管。', '开关电压只有约 12.7 V，电流慢慢降到零。']],
        why3: ['电感断电过电压', '晶体管开关的耐压往往只有几十伏。', '给电感电流提供回路，代价是关断变慢。', ['老式点火线圈就是故意利用这个高压。', '电磁阀、直流电机驱动必须有续流回路。']],
        init(ui, api) {
          let S = null, m = 'no';
          const st = U.controls(ui.ctls, ui.id, [{ k: 'l', label: '线圈电感 L', min: 20, max: 500, step: 20, v: 100, fmt: v => v + ' mH' }, { k: 'ro', label: '断开处漏电电阻', min: 2, max: 50, step: 1, v: 10, fmt: v => v + ' kΩ' }], go);
          const calc = () => {
            const L = st.l / 1000, Ro = st.ro * 1000, I0 = 0.1;
            if (m === 'no') { const tau = L / (120 + Ro), inf = 12 / (120 + Ro); return { peak: I0 * Ro, t5: tau * Math.log(20), i: t => inf + (I0 - inf) * Math.exp(-t / tau), u: t => (inf + (I0 - inf) * Math.exp(-t / tau)) * Ro }; }
            const tau = L / 120, k = 0.7 / 120, i = t => Math.max(0, (I0 + k) * Math.exp(-t / tau) - k); return { peak: 12.7, t5: tau * Math.log((I0 + k) / (0.05 * I0 + k)), i, u: t => i(t) > 0 ? 12.7 : 12 };
          };
          const P = U.canvas(ui.plot, 230, o => {
            const q = calc(), span = m === 'no' ? 5 * st.l / 1000 / (120 + st.ro * 1000) : 5 * st.l / 1000 / 120, us = m === 'no';
            const k = us ? 1e6 : 1e3;
            const F = DL.plot(o, { xr: [-span * k / 5, span * k], yr: [0, m === 'no' ? q.peak * 1.15 : 20], xl: us ? 't / µs' : 't / ms', yl: '开关电压 / V', c: [{ pts: [[-span * k / 5, 0], [0, 0]], col: U.C.red }, { pts: [[0, 0], [0, q.peak]], col: U.C.red }, { pts: DL.sample(x => q.u(x / k), [0, span * k], 200), col: U.C.red }] });
            U.hline(o.ctx, F, 12, U.C.mut, [4, 4]); U.text(o.ctx, '电源 12 V', F.box.x + F.box.w - 4, F.Y(12) + (m === 'no' ? -26 : 11), U.C.mut, 'right', 12, 700);
          });
          function go() {
            const q = calc();
            const wires = [[[3, 2], [5, 2]], [[17, 2], [19, 2]], [[3, 12], [19, 12]]], parts = [V('U', [3, 2, 3, 12], 'U', 12), { id: 'R', k: 'R', at: [5, 2, 11, 2], l: 'R', txt: '120 Ω', v: 120 }, { id: 'L', k: 'L', at: [11, 2, 17, 2], l: 'L', txt: st.l + ' mH', v: st.l / 1000 }, { id: 'S1', k: 'S', at: [19, 2, 19, 12], l: 'S 断开', on: false }];
            if (m === 'yes') { wires.push([[5, 2], [5, 6]], [[17, 2], [17, 6]]); parts.push({ id: 'D', k: 'D', at: [17, 6, 5, 6], l: 'D' }); }
            S = DL.sch(ui.sch, { w: 25, h: 14, min: 10, color: false, imax: 0.1, alt: '继电器线圈断电', gnd: [[3, 12]], wires, parts }, false);
            S.show({ V: {}, I: m === 'yes' ? { R: 0.1, L: 0.1, D: 0.1 } : { U: -0.1, R: 0.1, L: 0.1 } });
            U.stats(ui.stats, [{ l: '开关两端最高电压', v: U.f(q.peak, q.peak > 100 ? 0 : 1, 'V'), cls: m === 'no' ? 'hot' : 'ok' }, { l: '衰减到 5 % 用时', v: m === 'no' ? U.f(q.t5 * 1e6, 1, 'µs') : U.f(q.t5 * 1000, 2, 'ms') }, { l: '线圈储能', v: U.f(0.5 * st.l / 1000 * 0.01 * 1000, 2, 'mJ') }]);
            P.redraw();
          }
          U.chips(ui.chips, [{ k: 'no', label: '不接二极管' }, { k: 'yes', label: '接续流二极管' }], k => { m = k; go(); }, 'no');
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '方波反复充放电：时间常数和节拍比', adv: true, ui: 'chips / ctls / plot / stats',
        how: '用周期 T 的方波驱动 RC。稳定后每个周期重复同一段指数。τ 远小于 T 时电容跟得上，τ 远大于 T 时只能在平均值附近小幅摆动。',
        guess: { q: '方波在 0 和 10 V 之间，τ = 10T。u_C 稳定后大致是？', o: ['在 5 V 附近的小三角波', '和输入一样的方波', '恒为 0'], a: 0, why: '每半个周期只来得及变化一点点，长期看停在平均值 5 V 附近。' },
        try: [['把 τ/T 拖到 0.1。', '电容电压接近方波；电阻上是正负尖脉冲。'], ['把 τ/T 拖到 5。', '电容电压近似三角波，可以当积分器用。']],
        why3: ['RC 的方波响应', '数字信号经过线缆和寄生电容时边沿会变钝。', '比较 τ 和周期就能判断波形是否还能用。', ['示波器探头要做补偿。', 'PWM 加 RC 滤波得到模拟电压；RC 微分取边沿。']],
        init(ui) {
          let m = 'C';
          const st = U.controls(ui.ctls, ui.id, [{ k: 'k', label: 'τ 与周期之比 τ/T', min: 0.05, max: 10, log: true, v: 0.3, fmt: v => v.toFixed(v < 1 ? 2 : 1) }], go);
          const calc = () => { const k = st.k, a = Math.exp(-0.5 / k), hi = 10 / (1 + a), lo = hi * a; return { k, a, hi, lo, uc: t => { const p = ((t % 1) + 1) % 1; return p < 0.5 ? 10 + (lo - 10) * Math.exp(-p / k) : hi * Math.exp(-(p - 0.5) / k); } }; };
          const P = U.canvas(ui.plot, 260, o => {
            const q = calc(), sq = t => (((t % 1) + 1) % 1) < 0.5 ? 10 : 0;
            DL.plot(o, { xr: [0, 3], yr: m === 'C' ? [-0.5, 12] : [-12, 12], xl: 't / T', yl: m === 'C' ? 'u_C / V' : 'u_R / V', c: [{ pts: DL.sample(sq, [0, 3], 900), col: U.C.mut, l: '输入', w: 1.6 }, { pts: DL.sample(t => m === 'C' ? q.uc(t) : sq(t) - q.uc(t), [0, 3], 900), col: U.C.red, l: m === 'C' ? '电容电压' : '电阻电压' }] });
          });
          function go() {
            const q = calc();
            U.stats(ui.stats, [{ l: 'τ 与周期之比', v: q.k.toFixed(q.k < 1 ? 2 : 1) }, { l: '纹波幅度', v: U.f(q.hi - q.lo, 2, 'V') }, { l: '输出峰值', v: m === 'C' ? U.f(q.hi, 2, 'V') : U.f(10 - q.lo, 2, 'V') }]);
            P.redraw();
          }
          U.chips(ui.chips, [{ k: 'C', label: '取电容电压' }, { k: 'R', label: '取电阻电压' }], k => { m = k; go(); }, 'C');
          go();
        } }
    ],
    derive: [['① RC 方程：', '开关合上后，KVL 给出 U = R·i + u_C，而 i = C·du_C/dt，于是<span class="f">RC·du_C/dt + u_C = U</span>'],
      ['② 解法：', '解由稳态部分和齐次部分组成。稳态时导数为零，u_C = U；齐次方程 RC·du/dt + u = 0 的解是 A·e^{−t/(RC)}。用初值定 A：<span class="f">u_C = U + (u_C(0+) − U)·e^{−t/τ}，τ = RC</span>'],
      ['③ 推广：', '任意含一个储能元件的电路，对储能元件两端做戴维南等效，就回到上面的形式。所以电路里任何电压电流都是<span class="f">f(t) = f(∞) + [f(0+) − f(∞)]·e^{−t/τ}</span>'],
      ['④ 能量：', '充电时电源送出 CU²，电容只存下 CU²/2，另一半消耗在电阻上，和 R 的大小无关。'],
      ['⑤ 为什么和 R 无关：', '电阻上的电流是 (U/R)·e^{−t/τ}，损耗是<span class="f">∫ i²·R dt = (U²/R)·∫ e^{−2t/τ} dt = (U²/R)·(τ/2) = C·U²/2</span>R 大则电流小但时间长，两者正好抵消。本章的 12 V、1000 µF：电容存 72 mJ，电阻耗掉 72 mJ，电源一共给出 144 mJ。'],
      ['⑥ 换路定则什么时候会失效：', '它的前提是电流有限。两个理想电容直接并到一起、中间没有电阻时，电流变成无穷大的脉冲，电压会跳。这时改用电荷守恒：1000 µF 充到 12 V，并上一个空的 1000 µF，电荷平分，两个都是 6 V；能量从 72 mJ 变成 36 mJ，少掉的一半耗在连接处的电阻上（电阻再小也是这个数）或辐射出去。'],
      ['⑦ 二极管钳住了电压，为什么关得慢：', '电流变化的快慢由线圈两端电压决定：di/dt = u_L/L。不接二极管时 u_L 约 −1000 V，0.1 A 开头以 10 kA/s 下降，时间常数只有约 10 µs；接上二极管后 u_L 只有 −(0.7 + 120 × 0.1) = −12.7 V，下降只有 127 A/s。想关得快又不超压，就让钳位电压高一些，比如串一只稳压管。']],
    ex: { t: '开关合上后的电容电压和支路电流', stem: 'U = 12 V、R_1 = 4 kΩ、R_2 = 8 kΩ、C = 1000 µF。电容原来无电，t = 0 时合上开关。求 u_C(t)，以及 R_1 的电流 i_1(t)。', fig: exFig,
      sol: ['初值：u_C(0+) = 0；此时 i_1(0+) = 12/4 kΩ = 3 mA。', '终值：电容开路，u_C(∞) = 8 V，i_1(∞) = 12/12 kΩ = 1 mA。', '时间常数：电源置零后从电容看进去是 4 kΩ∥8 kΩ = 8/3 kΩ，τ = 8/3 s。', 'u_C = 8·(1 − e^{−0.375t}) V；i_1 = 1 + 2·e^{−0.375t} mA。'] },
    mis: [['换路时电容电流和电感电压也不能突变', ['只有 u_C 和 i_L 连续。电容电流、电感电压、电阻上的量都可以跳变。', '水位跳不了，水流可以突然变。'], 'hard'],
      ['时间常数是过渡过程结束的时间', ['经过 τ 只完成约 63 %。一般认为 3 到 5 个 τ 后结束。', '过一个 τ 只走了约 63 %，要 3 到 5 个 τ 才算走完。']],
      ['求 τ 时直接用串在电路里的那个电阻', ['要把独立电源置零，从储能元件两端看进去求等效电阻。', '要看水箱从出口望出去一共有几条路。'], 'hard'],
      ['开关断开，电感电流立即为零', ['电感电流连续。没有回路时会产生高电压把电流挤过去，甚至击穿器件。', '正流着的水不会凭空停住，硬堵它就冲出高压。']]],
    flow: [['0−', '换路前的稳态：求 u_C、i_L', '记下原来的水位', 'u_C(0−)、i_L(0−)'], ['0+', '用换路定则，储能元件换成电源，求要算的量', '水位不变，其他跟着跳', 'f(0+)'], ['∞', '电容开路、电感短路，解电阻电路', '最后停在哪', 'f(∞)'], ['τ', '独立源置零求 R_{eq}', '快慢的尺子', 'R_{eq}C 或 L/R_{eq}'], ['写出', '代入三要素公式', '一条指数曲线', 'f(∞) + [f(0+) − f(∞)]e^{−t/τ}']],
    refs: { cn: '"电路"课"动态电路的时域分析"部分：换路定则、初始值、零输入响应、零状态响应、全响应、三要素法、阶跃响应与冲激响应。', de: 'Grundlagen der Elektrotechnik：Schaltvorgänge / Ausgleichsvorgänge，Lade- und Entladevorgang am Kondensator，Zeitkonstante，Freilaufdiode。', en: 'Circuit Analysis：first-order RC and RL circuits，natural response，step response，initial and final values，time constant。', diff: '国内按零输入、零状态、全响应分类并强调三要素法；德国课程常直接解微分方程，强调 Anfangsbedingung 和 Zeitkonstante；英美分 natural 和 step response，τ 的写法相同。' },
    link: [['游戏模电：电容怎么把整流后的电压变平', '../电子过山车/index.html'], ['LE-EA：开关电源里的电感续流', '../电力电子与电气传动入门/index.html']],
    key: [['电容电压、电感电流不能跳', 'm3'], ['起点、终点、快慢三个数', 'w2'], ['切断电感要留回路', 'w3']],
    sum: '储能元件使电路有记忆：u_C、i_L 连续；一阶电路在直流激励下的响应都是 f(∞) + [f(0+) − f(∞)]e^{−t/τ}，τ = R_{eq}C 或 L/R_{eq}。',
    sumS: '水箱要慢慢灌，长水管停不下来；找到起点、终点和快慢，曲线就画出来了。',
    cheat: [['i = C·du/dt；u = L·di/dt', '伏安关系'], ['C 串联：1/C = Σ1/C_k；并联：C = ΣC_k', '电容合并'], ['L 串联：L = ΣL_k；并联：1/L = Σ1/L_k', '电感合并'], ['τ = RC；τ = L/R', '时间常数'], ['1τ → 63 %，3τ → 95 %，5τ → 99 %', '进度'], ['t = τ·ln[(f(0+) − f(∞))/(f(t) − f(∞))]', '到达某值的时间']],
    quiz: [
      { q: '开关动作的那一瞬间，一定不会跳变的是？', o: ['电容电压和电感电流', '电容电流和电感电压', '电阻电压'], a: 0, why: '能量不能瞬间搬走，所以这两个量跳不了。' },
      { q: 'R = 10 kΩ、C = 100 µF，时间常数是？', o: ['1 s', '0.1 s', '10 s'], a: 0, why: '10⁴ × 10⁻⁴ = 1 s。' },
      { q: '电容从 0 充向 10 V，经过一个时间常数时约为？', o: ['6.3 V', '5 V', '10 V'], a: 0, why: '1 − e^{−1} ≈ 0.632。' },
      { q: '直流稳态时，电感相当于？', o: ['短路', '开路', '一个电压源'], a: 0, why: '电流不变，di/dt = 0，电压为零。', hard: true },
      { q: '给同一个空电容从 12 V 电源充电，把充电电阻减半。整个过程电阻上耗掉的能量？', o: ['减半', '不变', '加倍'], a: 1, why: '损耗是 C·U²/2，和 R 无关：电流大了，时间也短了。', hard: true }
    ]
  });
})();
