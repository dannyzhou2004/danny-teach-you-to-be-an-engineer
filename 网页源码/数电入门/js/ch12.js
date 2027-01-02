/* 第 12 章：ADC 与 DAC。引入问题：车轮向前转，视频里却倒着转。 */
(function () {
  Gloss.add([
    [['采样'], '每隔固定时间取一次信号的瞬时值。', 'Abtastung', 'sampling', 12],
    [['混叠'], '采样太慢时，高频信号冒充成低频信号。', 'Aliasing', 'aliasing', 12],
    [['量化'], '把连续的电压归到有限个台阶上。', 'Quantisierung', 'quantization', 12],
    [['分辨率'], '能区分的最小电压步长，常用位数表示。', 'Auflösung', 'resolution', 12],
    [['逐次逼近', 'SAR'], '从最高位开始一位位试探比较的 ADC。', 'sukzessive Approximation', 'successive approximation', 12],
    [['过采样'], '用远高于必需的速率采样，再通过平均换取精度。', 'Überabtastung', 'oversampling', 12]
  ]);
  (window.SOFTSTAT = window.SOFTSTAT || {}).ch12 = { '看到的频率': '眼睛以为的快慢', '采样定理上限': '最快能看清多快', '量化步长': '尺子最小一格', '最大量化误差': '最多读差多少', '输出电压': '出来多高', '数字码': '拨的开关', '当前试探码': '这次试哪几个砝码', '结果': '称出来的数', '比较器状态': '哪几盏灯亮', '编码输出': '翻译成数字', '放电时间': '倒回零用多久', '计数值': '数了几下', '码流平均值': '硬币正面的比例', '输入值': '真正的比例' };
  const PI = Math.PI;

  /* ---------- 3D：采样、量化、砝码、天平、比较器梯子 ---------- */
  M3D.story('sar', {
    title: 'ADC 就是用砝码称电压',
    wide: 1.28, cam: { target: [0, 0, 0], r: 16, th: 0.15, ph: 0.25 },
    steps: [
      { t: '采样：按节拍看一眼', q: '连续变化的电压，电脑怎么记下来？',
        hard: '<p>每隔 T_s 取一次瞬时值。只要采样频率大于信号最高频率的两倍（<b>采样定理</b>），原信号就能无失真恢复。取值期间用采样保持电路稳住电压。</p>',
        soft: '<p>电脑每隔一小段时间看一眼电压，记下一个数。</p><p>两眼之间发生什么它看不到，所以快的波一个来回至少要看两眼多。</p>',
        k: 'f_s > 2 f_max。', ks: '看得够勤，才认得对。', y: { w: '电脑只能处理一个个数。', d: '把连续时间变成离散时间。', u: '录音、传感器读数。' } },
      { t: '量化：归到台阶上', q: '每个样本能取任意值吗？',
        hard: '<p>N 位只有 2^N 个台阶，步长 LSB = V_{ref}/2^N。样本归到台阶上，产生<b>量化误差</b>。位数每加一位，误差减半。</p>',
        soft: '<p>尺子只有刻度，读数只能落在刻度上。</p><p>4 位有 16 格，8 位有 256 格。格子越密，读得越准。</p>',
        k: 'LSB = V_{ref} / 2^N。', ks: '位数多一位，格子密一倍。', note: '这里归到最近的台阶（四舍五入），最大误差是半个 LSB。只舍不入的 ADC 最大误差接近 1 个 LSB；实际芯片常把台阶错开半个 LSB，来减小它。' },
      { t: 'DAC：二进制砝码', q: '反过来，怎样由数字造出电压？',
        hard: '<p>每一位控制一个权值：V_{ref}/2、V_{ref}/4、V_{ref}/8……位为 1 就加上。R-2R 电阻网络只用两种阻值就能实现这些权。</p>',
        soft: '<p>反过来由数造电压，靠一套砝码 8、4、2、1。</p><p>开关拨到 1 的才放上去，加起来就是那个数。</p>',
        k: '输出 = 各位权值之和。', ks: '开了哪几位，就加哪几份。' },
      { t: '逐次逼近：天平称重', q: '4 位 ADC 要比较几次？',
        g: { q: '用逐次逼近法做 8 位转换，需要比较几次？', o: ['8 次', '128 次', '255 次'], a: 0, why: '每次比较定下一位，从高位到低位。' },
        gs: { q: '8 个砝码从大到小试，一共试几次？', why: '一个砝码试一次，试完就知道了。' },
        hard: '<p>逐次逼近寄存器从最高位开始：先置 1，让 DAC 输出与输入比较；不超过就保留，超过就清 0；再试下一位。N 位比较 N 次。</p>',
        soft: '<p>先放最大的砝码：太重就拿下来，不重就留着，再换小一号。</p><p>每试一次，要猜的范围就少一半，所以 4 个砝码只试 4 次。</p>',
        k: 'N 位，比 N 次。', ks: '几个砝码，就试几次。' },
      { t: '并行比较型（Flash）：一次全比', q: '还能更快吗？代价是什么？',
        hard: '<p>用 2^N − 1 个比较器同时与各级参考电压比较，一步得出结果，再编码成二进制。速度最快，但比较器数目随位数指数增长。</p>',
        soft: '<p>另一个办法：一排从矮到高的感应灯，水涨到哪亮到哪，一眼看完。</p><p>快是快，可 8 位要 255 盏灯。</p>',
        k: '快，但硬件翻倍增长。', ks: '最快，可灯要很多。' }
    ],
    build(W) {
      const T = W.T, grp = () => { const g = new T.Group(); W.add(g); return g; };
      const box = (g, w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), W.mat(c)); m.position.set(x, y, z); g.add(m); return m; };
      const ball = (g, r, c) => { const m = new T.Mesh(new T.SphereGeometry(r, 16, 12), new T.MeshBasicMaterial({ color: c })); g.add(m); return m; };
      const sig = x => 2.2 * Math.sin(x * 0.9) + 0.6 * Math.sin(x * 1.9);
      /* 0、1：曲线、样本、台阶 */
      const g0 = grp();
      for (let i = 0; i <= 120; i++) { const x = -6 + i * 0.1, p = ball(g0, 0.06, 0x8b97b5); p.position.set(x, sig(x), 0); }
      const smp = [...Array(13)].map((_, i) => { const x = -6 + i, b = box(g0, 0.08, 1, 0.08, 0x4f7cff, x, 0, 0), d = ball(g0, 0.2, 0xffd166); return { x, b, d }; });
      const stairs = smp.map(s => box(g0, 0.95, 0.08, 0.8, 0xd9822b, s.x, 0, 0));
      /* 量化步：每个样本从原来的电压到台阶之间的红色误差段 */
      const errs = smp.map(s => { const m = box(g0, 0.18, 1, 0.1, 0xff4a3a, s.x + 0.27, 0, 0.5); m.material = new T.MeshBasicMaterial({ color: 0xff4a3a }); return m; });
      const worst = smp.reduce((w, s, i) => Math.abs(sig(s.x) - Math.round(sig(s.x))) > Math.abs(sig(smp[w].x) - Math.round(sig(smp[w].x))) ? i : w, 0);
      /* 2、3：砝码和天平 */
      const g2 = grp(), ws = [8, 4, 2, 1].map((w, i) => box(g2, 0.5 + w * 0.12, 0.4 + w * 0.14, 0.9, 0x3b4466, 0, 0, 0));
      const beam = box(g2, 9, 0.18, 0.4, 0x8b97b5, 0, 0, 0), post = box(g2, 0.3, 2.4, 0.3, 0x5a6478, 0, -1.3, 0), unk = box(g2, 1.8, 1.8, 1.2, 0x4f7cff, -3.6, 1, 0);
      /* 4：比较器梯子 */
      const g4 = grp(), lamps = [...Array(7)].map((_, i) => { box(g4, 2.4, 0.12, 0.5, 0x5a6478, 0.6, -3 + i, 0); const b = ball(g4, 0.3, 0x333a55); b.position.set(2.4, -3 + i, 0); return b; });
      const water = box(g4, 1.6, 1, 1, 0x4f7cff, -2, 0, 0);
      let step = 0, t = 0;
      const tag = (id, on, text, pos, cls) => { if (on) W.label(id, text, pos, cls); if (W.labels[id]) W.labels[id].on = on; };
      return {
        step(i) { step = i; t = 0; W.extent = [[[-6.5, 6.5], [-2.9, 3.4], [-0.4, 0.4]], [[-6.5, 6.5], [-2.9, 3.4], [-0.4, 0.4]], [[1.1, 5.7], [-2.5, 3], [-0.4, 0.4]], [[-4.8, 5.7], [-2.5, 3], [-0.4, 0.4]], [[-2.9, 2.8], [-4.2, 3.6], [-0.5, 0.5]]][i]; },
        update(dt) {
          t += dt;
          g0.visible = step <= 1; g2.visible = step === 2 || step === 3; g4.visible = step === 4;
          const n = Math.floor(t / 0.4) % 14;
          smp.forEach((s, i) => { const v = sig(s.x), q = step === 1 ? Math.round(v) : v, on = i <= n; s.b.visible = s.d.visible = on; s.d.position.set(s.x, q, 0); s.b.scale.y = Math.abs(q) || 0.01; s.b.position.y = q / 2; stairs[i].visible = on && step === 1; stairs[i].position.y = q; const e = q - v; errs[i].visible = on && step === 1; errs[i].scale.y = Math.abs(e) || 0.001; errs[i].position.y = v + e / 2; });
          /* 称的目标值 11（4 位） */
          const code = step === 2 ? Math.floor(t / 0.8) % 16 : 0;
          let shown = [0, 0, 0, 0], cur = 0, sum = 0, trial = -1, keep = true;
          if (step === 2) { shown = [8, 4, 2, 1].map(w => code & w ? 1 : 0); sum = code; }
          if (step === 3) {
            const k = Math.floor(t / 1.6) % 5, frac = (t / 1.6) % 1;
            for (let i = 0; i < 4; i++) { const w = 8 >> i; if (i < k) { if (cur + w <= 11) { cur += w; shown[i] = 1; } } else if (i === k) { trial = i; keep = cur + w <= 11; shown[i] = 1; sum = cur + w; } }
            if (k === 4 || (trial >= 0 && !keep && frac > 0.6)) { if (trial >= 0) shown[trial] = 0; sum = cur; } else if (trial >= 0) sum = cur + (8 >> trial);
          }
          let x = 1.2;
          const tilt = step === 3 ? Math.max(-0.3, Math.min(0.3, (11 - sum) * 0.1)) : 0,   /* 倾角和差值成正比：每差 1 是 0.1 弧度，最多 0.3 */
             cs = Math.cos(tilt), sn = Math.sin(tilt);
          const onBeam = (m, px, py) => { m.position.set(px * cs - py * sn, px * sn + py * cs, 0); m.rotation.z = tilt; };   /* 盘里的东西随横梁一起转 */
          ws.forEach((m, i) => { const w = 8 >> i, wd = 0.5 + w * 0.12, h = 0.4 + w * 0.14; if (shown[i]) { onBeam(m, x + wd / 2, 0.1 + h / 2); x += wd + 0.15; m.material.color.setHex(i === trial ? 0xffd166 : 0x4f7cff); } else { m.position.set(1.4 + i * 1.3, -2.4 + h / 2, 0); m.rotation.z = 0; m.material.color.setHex(0x3b4466); } });
          beam.rotation.z = tilt; unk.visible = step === 3; post.visible = beam.visible = step === 3; onBeam(unk, -3.6, 1);
          /* 水面高度 lv（单位 LSB，零点在 y = −4），第 i 盏灯在 lv = i + 1 处：水到哪亮到哪（只舍不入） */
          const lv = 3.85 + 3.7 * Math.sin(t * 0.9), cnt = Math.max(0, Math.min(7, Math.floor(lv)));
          lamps.forEach((l, i) => l.material.color.setHex(i < cnt ? 0xffd166 : 0x333a55));
          water.scale.y = lv; water.position.y = -4 + lv / 2;
          tag('smp', step === 0, '样本', [-6, 3.2, 0], 'cur'); tag('qz', step === 1, '台阶 = 1 LSB', [-5, 3.4, 0], 'volt');
          tag('un', step === 3, '待测 11', [-3.6, 2.6, 0], 'volt'); tag('su', step === 2 || step === 3, $t('砝码和 ') + sum, [3.4, 3, 0], 'cur');
          ws.forEach((m, i) => tag('w' + i, step === 2 || step === 3, String(8 >> i), [m.position.x, m.position.y, 0.6], i === trial ? 'cur' : 'dim'));
          tag('err', step === 1 && n >= worst, '红色段 = 量化误差', [smp[worst].x + 0.3, -2.7, 0.5], 'red');
          tag('df', step === 3, sum === 11 ? '刚好平' : sum < 11 ? $t`比 11 少 ${11 - sum}` : $t`比 11 多 ${sum - 11}`, [-0.6, 2.2, 0], 'red');
          tag('th', step === 4, '比较器梯子', [0.6, -4, 0], 'dim');
          W.hud(M3D.rows(step === 0 ? [['样本数', String(Math.min(n + 1, 13))]] : step === 1 ? [['步长', '1 LSB'], ['最大误差', '0.5 LSB']] : step === 2 ? [['数字码', SD.bin(code, 4)], ['输出', String(code)]] : step === 3 ? [['当前和', String(sum)], ['目标', '11'], ['结果位', shown.join('')]] : [['亮灯数', String(cnt)], ['编码', SD.bin(cnt, 3)]]));
        },
        skin() { }
      };
    }
  });

  Course.chapter({
    id: 'ch12', n: 12, lite: true, t: 'ADC 与 DAC', nav: 'ADC/DAC', de: 'A/D- und D/A-Umsetzer', s: '模拟和数字之间的翻译', pre: ['ch7', 'ch9'],
    h: '模数与数模转换：采样、量化、R-2R、逐次逼近、双积分、并行比较与 Δ-Σ',
    hs: '把电压变成数：多久看一眼，分多少格',
    lede: ['世界上的温度、声音、电压是连续的，电路里处理的是一串二进制数。两者之间要翻译：ADC 把电压变成数，DAC 把数变回电压。本章讲翻译时丢掉了什么、几种常见结构各自快在哪、准在哪。', '这一章讲怎样把"多高的电压"变成"几号数"，再变回来。'],
    open: {
      q: '电影里汽车向前开，车轮辐条却看起来在慢慢倒转。摄像机没坏，车轮也确实在向前转。为什么？',
      o: ['胶片曝光有误差', '每秒拍的帧数不够，两帧之间轮子转了将近一整格，看起来像倒退', '人眼的错觉，摄像机拍到的是正确的'], a: 1,
      ans: ['摄像机在按固定节拍<b>采样</b>。两帧之间辐条转过了接近一个辐条间距，眼睛按"最短路径"理解，就看成后退了一小步。这叫<b>混叠</b>：采样太慢时，快的变化冒充成慢的变化，而且事后分不出来。', '两张照片之间，辐条差一点就走满一个间隔，眼睛以为它往回退了一点。拍得不够勤，快就会冒充慢。'],
      can: ['按信号频率选采样频率，算出混叠频率。', '由位数和参考电压算步长、误差和输出码。', '说清几种 ADC 的比较次数、速度和用途。']
    },
    kp: ['采样与奈奎斯特', '量化与分辨率', '权电阻与 R-2R DAC', '逐次逼近型 ADC', '双积分与并行比较型', 'Δ-Σ 与性能指标'],
    link: [['《过山车》：单片机 ADC 读传感器', '../电子过山车/index.html'], ['《LE-EA》：控制环里的采样', '../电力电子与电气传动入门/index.html']],
    story: 'sar',
    intu: {
      p: [['ADC 做两件事：在时间上<b>采样</b>，在幅值上<b>量化</b>。前者由采样频率决定能看清多快的变化，后者由位数决定能看清多细的差别。', '就两件事：多久看一眼，分多少格。看得太少会认错，格子太粗会读糙。'],
        ['DAC 是反过程：按各位的权值把参考电压分份相加。很多 ADC 内部就带一个 DAC，用"猜一个数、变回电压、比一比"的办法工作。', '称电压像称东西：先得有一套砝码，才能一个个试。']],
      why3: ['模数转换', ['处理器只认数，传感器给的是电压。', '两边语言不同。'], ['把连续量变成数，或反过来。', '当翻译。'], ['体温计把温度变成读数。', '单片机读电位器、声卡、电机电流采样。']]
    },
    eq: [
      ['f_s > 2 f_{max}', '采样定理'],
      ['f_a = |f − k·f_s|，k 为最接近 f/f_s 的整数', '混叠频率'],
      ['LSB = V_{ref} / 2^N', '步长'],
      ['DAC：U_o = D·V_{ref} / 2^N', 'D 为输入数'],
      ['ADC（只舍不入）：D = ⌊U_I / LSB⌋', '上限 2^N − 1'],
      ['理想 SNR ≈ 6.02 N + 1.76 dB', '满幅正弦']
    ],
    ana: { p: ['用天平和一套砝码称东西。'], rows: [['待测物', '输入电压'], ['砝码组', 'DAC'], ['指针偏哪边', '比较器'], ['记录放了哪些', '输出数字']] },
    w: [
      { title: '采样和量化：太慢会认错，太粗会读糙', lite: { ctl: ['s'], stat: ['采样定理上限', '看到的频率'] }, ui: 'ctls / plot / stats / take',
        how: ['灰线是原信号，圆点是采到并量化后的样本，红色虚线是只看样本时会认为的信号。拖动三个滑块。', '灰线是一个 9 Hz 的波，蓝点是每次看到的值。拖动快慢：看得太少，红虚线就认成了另一个慢波。'],
        ana: '频闪灯下的风扇，看起来可以停住。',
        guess: { q: ['9 Hz 的正弦用 10 Hz 采样，看起来像几赫兹？', '9 Hz 的波，一秒只看 10 眼。看起来像几赫兹？'], o: ['9 Hz', '1 Hz', '19 Hz'], a: 1, why: ['|9 − 10| = 1 Hz。', '两眼之间波走了 0.9 圈，看着像退了 0.1 圈，一秒就退 1 圈。'] },
        try: [['f = 9 Hz，f_s = 10 Hz。', '样本连起来是 1 Hz 的波。'], ['把 f_s 提到 30 Hz，再把位数降到 2。', '频率认对了，但台阶很粗。']],
        why3: ['采样定理', ['采样丢掉了两次之间的信息。', '两次中间发生什么不知道。'], ['规定多快采样才不会认错。', '一个周期里要看不止两次。'], [['CD 用 44.1 kHz。', 'CD 一秒看 4 万多眼，人耳听得见的声音都认得对。'], 'ADC 前面放抗混叠低通滤波器。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'f', label: '信号频率 f', min: 0.5, max: 12, step: 0.5, v: 9, fmt: v => (+v).toFixed(1) + ' Hz' }, { k: 's', label: '采样频率 f_s', min: 4, max: 40, step: 1, v: 10, fmt: v => v + ' Hz' }, { k: 'n', label: '位数 N', min: 1, max: 8, step: 1, v: 4, fmt: v => v + '' }], () => go());
          const q = v => { const L = 2 / 2 ** st.n, c = Math.max(0, Math.min(2 ** st.n - 1, Math.floor((v + 1) / L))); return -1 + (c + 0.5) * L; };
          const alias = () => st.f - Math.round(st.f / st.s) * st.s;
          const P = U.canvas(ui.plot, 250, o => {
            const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [0, 1], yr: [-1.25, 1.25], xlabel: 't / s', ylabel: 'u / V' });
            const a = [], b = [], fa = alias();
            for (let i = 0; i <= 600; i++) { const t = i / 600; a.push([t, Math.sin(2 * PI * st.f * t)]); b.push([t, Math.sin(2 * PI * fa * t)]); }
            U.path(x, F, a, U.C.mut, 1.4); U.path(x, F, b, U.C.red, 2, [6, 4]);
            for (let k = 0; k <= st.s; k++) { const t = k / st.s; U.dot(x, F, t, q(Math.sin(2 * PI * st.f * t)), U.C.blue, 4); }
          });
          function go() {
            P.redraw();
            const fa = Math.abs(alias()), L = 2 / 2 ** st.n, bad = st.f >= st.s / 2;
            U.stats(ui.stats, [{ l: '采样定理上限', v: (st.s / 2).toFixed(1) + ' Hz' }, { l: '看到的频率', v: fa.toFixed(1) + ' Hz', cls: bad ? 'hot' : 'ok' }, { l: '量化步长', v: (L * 1000).toFixed(1) + ' mV' }, { l: '最大量化误差', v: (L * 500).toFixed(1) + ' mV' }]);
            ui.take.innerHTML = '<span class="hard">' + KIT.sub(bad ? $t('f 不低于 f_s 的一半：样本分不清原信号和那个低频。') : $t('f 低于 f_s 的一半：频率认得出来。')) + '</span><span class="soft">' + (bad ? $t('看得太少了：快慢认错了。') : $t('看得够勤：快慢认得对。')) + '</span>';
          }
          go();
        } },
      { title: 'R-2R 网络：只用两种电阻做 DAC', only: 'hard', ui: 'row / sch / stats / take',
        how: ['三位输入 b2 b1 b0 各接到 0 或 V_ref = 8 V。按按钮切换，看输出端电压。电路是真的按电路定律解出来的。', '三个开关分别加上 4 V、2 V、1 V。'],
        ana: '每往下游走一级，影响力减半。',
        guess: { q: 'b2 b1 b0 = 101 时输出多少？', o: ['3 V', '5 V', '6 V'], a: 1, why: '4 + 1 = 5 V。' },
        try: [['只让 b2 为 1，再换成只让 b0 为 1。', '输出分别是 4 V 和 1 V。'], ['三位全 1。', '7 V，比 V_ref 少一个 LSB。']],
        why3: ['R-2R', ['权电阻 DAC 需要阻值从 R 到很大倍数，精度难保证。', '阻值种类太多做不准。'], ['只用 R 和 2R，靠逐级分压得到二进制权。', '两种零件搭出所有砝码。'], ['分蛋糕时每次切走剩下的一半：一半、四分之一、八分之一。', '集成 DAC、简易波形发生。']],
        init(ui) {
          const bit = [1, 0, 1];
          const S = Sch(ui.sch, { w: 29, h: 13, alt: '3 位 R-2R 梯形网络', gnd: [[3, 11]], nodes: [['Y', 22, 3]],
            wires: [[[3, 3], [8, 3]], [[22, 3], [26, 3]], [[3, 7], [3, 11]], [[3, 11], [26, 11]]],
            parts: [{ id: 'Rt', k: 'R', at: [3, 3, 3, 7], v: 20000, l: '2R' }, { id: 'R1', k: 'R', at: [8, 3, 15, 3], v: 10000, l: 'R' }, { id: 'R2', k: 'R', at: [15, 3, 22, 3], v: 10000, l: 'R' },
              ...[[8, 0], [15, 1], [22, 2]].flatMap(([x, i]) => [{ id: 'S' + i, k: 'R', at: [x, 3, x, 7], v: 20000, l: '2R' }, { id: 'V' + i, k: 'V', at: [x, 7, x, 11], v: 0, l: 'b' + i }]),
              { id: 'o', k: 'O', at: [26, 3, 26, 11], l: 'U_O' }], color: false });
          ui.row.classList.add('chips');
          function go() {
            const D = bit[0] * 4 + bit[1] * 2 + bit[2];
            ui.row.innerHTML = [2, 1, 0].map((i, j) => `<button type="button" data-j="${j}" aria-pressed="${!!bit[j]}">b${i} = ${bit[j]}</button>`).join('');
            [2, 1, 0].forEach((i, j) => S.by['V' + i].v = bit[j] * 8);
            const r = S.solve();
            U.stats(ui.stats, [{ l: '数字码', v: bit.join('') }, { l: '输出电压', v: U.f(Math.abs(r.v('Y')), 2, 'V'), cls: 'hot' }]);
            ui.take.innerHTML = KIT.sub($t`U_O = ${D} × 8 V / 8 = ${D} V`);
          }
          ui.row.addEventListener('click', e => { const b = e.target.closest('button[data-j]'); if (!b) return; bit[+b.dataset.j] ^= 1; go(); });
          go();
        } },
      { title: '逐次逼近：一位一位试', lite: { ctl: ['u'], stat: ['当前试探码', '结果'] }, ui: 'ctls / row / tb / stats',
        how: ['4 位，V_ref = 8 V，步长 0.5 V。拖动输入电压，再单步：每步试一位，DAC 电压不超过输入就保留。', '砝码是 4 V、2 V、1 V、0.5 V。按“比较一次”，从大的试起：不超过就留下，超过就拿掉。'],
        ana: '猜数字游戏：每次猜中间值，答案是"大了"或"不大"。',
        guess: { q: ['输入 5.7 V，4 位结果是？', '称 5.7 V，砝码有 4、2、1、0.5 V。留下哪几个（1 = 留下）？'], o: ['1010', '1011', '1100'], a: 1, why: ['5.7/0.5 = 11.4，取 11 = 1011。', '4 留下；再加 2 超了，拿掉；加 1 是 5，留下；加 0.5 是 5.5，留下。'] },
        try: [['输入 5.7 V，单步四次。', '依次保留、丢弃、保留、保留。'], ['输入拖到 8 V。', '结果停在 1111：超出量程就饱和。']],
        why3: ['逐次逼近', ['逐个台阶去数太慢，全部同时比又太费硬件。', '一个个数太慢。'], ['每次比较确定一位，N 步完成。', '每次排除一半。'], ['查字典时对半翻。', '单片机内置 ADC 大多是这种。']],
        init(ui) {
          let k = 0, code = 0, rows = [];
          const st = U.controls(ui.ctls, ui.id, [{ k: 'u', label: '输入电压', min: 0, max: 8, step: 0.1, v: 5.7, fmt: v => (+v).toFixed(1) + ' V' }], () => reset());
          const T = SD.table(ui.tb, ['步', '试探码', 'DAC 电压', '保留？'], []);
          function show() {
            T.set(rows);
            U.stats(ui.stats, [{ l: '当前试探码', v: SD.bin(k < 4 ? code | 8 >> k : code, 4) }, { l: '结果', v: k >= 4 ? SD.bin(code, 4) + ' = ' + code : $t('进行中'), cls: k >= 4 ? 'hot' : '' }]);
          }
          function step() {
            if (k >= 4) return;
            const tr = code | 8 >> k, v = tr * 0.5, keep = st.u >= v - 1e-9;
            rows.push([k + 1, SD.bin(tr, 4), v.toFixed(1) + ' V', keep ? '保留' : '清 0']);
            if (keep) code = tr; k++; show();
          }
          function reset() { k = 0; code = 0; rows = []; show(); }
          SD.stepper(ui.row, step, reset, '比较一次 ▶');
          reset();
        } },
      { title: '并行比较型：比较器一排，编码器翻译', only: 'hard', ui: 'ctls / sch / stats',
        how: ['2 位，V_ref = 4 V。三个比较器的门限是 1、2、3 V，输出 C1 C2 C3 接到编码电路。拖动输入电压。', '水位到哪条线，下面的灯全亮，再把"亮了几盏"写成二进制。'],
        ana: '手机信号格：几格亮就是几。',
        guess: { q: '8 位并行比较型 ADC 需要多少个比较器？', o: ['8', '64', '255'], a: 2, why: '2^8 − 1 = 255。' },
        try: [['把电压从 0 拖到 4 V。', 'C1、C2、C3 依次变 1，输出 00→11。'], ['停在 2.5 V。', 'C1 = C2 = 1、C3 = 0，输出 10。']],
        why3: ['温度计码编码', ['比较器给出的是"一串 1"，处理器要二进制数。', '灯的样子要翻译成数。'], ['优先编码器完成翻译。', '数一数亮到第几盏。'], ['楼层指示灯。', '示波器等高速采集常用并行比较型或它的变体。']],
        init(ui) {
          const S = Sch(ui.sch, { w: 32, h: 13, alt: '温度计码到二进制的编码电路', wires: [[[4, 2], [22, 2]], [[4, 5], [7, 5], [7, 6], [8, 6]], [[7, 6], [7, 11], [29, 11]], [[4, 9], [15, 9]], [[13, 6], [14, 6], [14, 7], [15, 7]], [[20, 8], [21, 8], [21, 4], [22, 4]], [[27, 3], [29, 3]]],
            parts: [{ id: 'C3', k: 'IN', at: [4, 2], l: 'C3', fix: true }, { id: 'C2', k: 'IN', at: [4, 5], l: 'C2', fix: true }, { id: 'C1', k: 'IN', at: [4, 9], l: 'C1', fix: true },
              { id: 'n', k: 'NOT', at: [8, 6] }, { id: 'a', k: 'AND', at: [15, 8] }, { id: 'o', k: 'OR', at: [22, 3] }, { id: 'D0', k: 'OUT', at: [29, 3], l: 'D0' }, { id: 'D1', k: 'OUT', at: [29, 11], l: 'D1' }] });
          const st = U.controls(ui.ctls, ui.id, [{ k: 'u', label: '输入电压', min: 0, max: 4, step: 0.05, v: 2.5, fmt: v => (+v).toFixed(2) + ' V' }], () => go());
          function go() {
            const c = [1, 2, 3].map(t => st.u > t ? 1 : 0);
            S.set({ C1: c[0], C2: c[1], C3: c[2] });
            U.stats(ui.stats, [{ l: '比较器状态', v: c[2] + '' + c[1] + c[0] }, { l: '编码输出', v: '' + S.q('D1') + S.q('D0'), cls: 'hot' }]);
          }
          go();
        } },
      { title: '另外两条路：双积分和 Δ-Σ', adv: true, ui: 'chips / ctls / plot / stats / take',
        how: ['双积分：先对输入积分固定时间，再用反向参考电压积回零，计回零时间。Δ-Σ：很快地输出 1 位码流，让码流平均值等于输入。', '一个用时间量电压；一个用"正面占几成"表示大小。'],
        ana: '双积分像量水：先按未知水流灌固定时间，再用已知水泵抽空，看抽多久。',
        guess: { q: '双积分型里电阻电容漂移 5 %，结果会差多少？', o: ['约 5 %', '几乎不差', '10 %'], a: 1, why: '充和放用同一组 R、C，比值里消掉了。' },
        try: [['双积分：拖动 RC 系数。', '积分斜坡高度变了，放电时间不变。'], ['Δ-Σ：把点数加大。', '平均值越来越接近输入。']],
        why3: ['高精度结构', ['逐次逼近受元件匹配限制，位数很难做高。', '砝码本身做不了那么准。'], ['用时间或次数换精度。', '多花时间，量得更细。'], ['家里的数字万用表，读数很稳。', '万用表用双积分，音频和称重用 Δ-Σ。']],
        init(ui) {
          let mode = 'dual';
          U.chips(ui.chips, [{ k: 'dual', label: '双积分' }, { k: 'ds', label: 'Δ-Σ' }], k => { mode = k; build(); }, 'dual');
          let st, P;
          function bits(u, n) { let acc = 0; const out = []; for (let i = 0; i < n; i++) { acc += u; if (acc >= 1 - 1e-9) { out.push(1); acc -= 1; } else out.push(0); } return out; }
          function build() {
            ui.ctls.innerHTML = ''; ui.plot.innerHTML = '';
            const dual = mode === 'dual';
            st = U.controls(ui.ctls, ui.id, dual ? [{ k: 'u', label: '输入电压（参考 2 V）', min: 0.1, max: 2, step: 0.05, v: 1.2, fmt: v => (+v).toFixed(2) + ' V' }, { k: 'rc', label: 'RC 系数', min: 0.5, max: 2, step: 0.05, v: 1, fmt: v => (+v).toFixed(2) }]
              : [{ k: 'u', label: '输入（满量程的几成）', min: 0, max: 1, step: 0.01, v: 0.3, fmt: v => (+v).toFixed(2) }, { k: 'n', label: '码流点数', min: 8, max: 200, step: 1, v: 20, fmt: v => v + '' }], () => go());
            P = U.canvas(ui.plot, 220, o => {
              const x = o.ctx;
              if (mode === 'dual') {
                const F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [0, 200], yr: [-4.4, 0.6], xlabel: 't / ms', ylabel: '积分器' });
                const h = st.u / st.rc * 1, t2 = 100 * st.u / 2;
                U.path(x, F, [[0, 0], [100, -h], [100 + t2, 0], [200, 0]], U.C.blue, 2.6); U.vline(x, F, 100, U.C.mut, [4, 4], 1); U.vline(x, F, 100 + t2, U.C.red, [4, 3], 1.4);
              } else {
                const n = Math.round(st.n), F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [0, n], yr: [-0.1, 1.2], xlabel: '点数', ylabel: '' });
                const p = [], av = []; let s = 0;
                bits(st.u, n).forEach((v, i) => { p.push([i, v], [i + 1, v]); s += v; av.push([i + 1, s / (i + 1)]); });
                U.path(x, F, p, U.C.mut, 1.2); U.hline(x, F, st.u, U.C.red, [5, 4], 1.4); U.path(x, F, av, U.C.blue, 2.4);
              }
            });
            go();
          }
          function go() {
            P.redraw();
            if (mode === 'dual') {
              U.stats(ui.stats, [{ l: '放电时间', v: (100 * st.u / 2).toFixed(1) + ' ms', cls: 'hot' }, { l: '计数值', v: String(Math.round(1000 * st.u / 2)) }]);
              ui.take.innerHTML = KIT.sub($t('T_2 = T_1·U_I / V_{ref}，与 R、C 无关。T_1 取 20 ms 的整数倍还能抵消 50 Hz 工频干扰。'));
            } else {
              const n = Math.round(st.n), m = bits(st.u, n).reduce((a, b) => a + b, 0) / n;
              U.stats(ui.stats, [{ l: '输入值', v: (+st.u).toFixed(3) }, { l: '码流平均值', v: m.toFixed(3), cls: 'hot' }]);
              ui.take.innerHTML = $t('这里是一阶调制器的简化示意：实际芯片在码流后接数字滤波和抽取。');
            }
          }
          build();
        } }
    ],
    derive: [
      ['① 混叠频率：', '在时刻 n/f_s，频率 f 和 f − k·f_s 的正弦取值完全相同：<span class="f">sin(2πf·n/f_s) = sin(2π(f − k f_s)·n/f_s)</span>'],
      ['② R-2R 的权：', '从任一节点向终端方向看进去的等效电阻都是 2R，所以每向高位方向远一级，该位的贡献减半。由叠加得 <span class="f">U_O = V_{ref}·(b_2/2 + b_1/4 + b_0/8)</span>'],
      ['③ 量化噪声与 6 dB：', '误差在一个 LSB 内均匀分布，均方值 LSB²/12；与满幅正弦功率相比得 <span class="f">SNR ≈ 6.02N + 1.76 dB</span>'],
      ['④ 双积分：', '两段面积相等：U_I·T_1/RC = V_{ref}·T_2/RC，RC 消去。'],
      ['⑤ 有效位数：', '实测信纳比 SINAD 换算：<span class="f">ENOB = (SINAD − 1.76) / 6.02</span>'],
      ['⑥ 为什么正好两倍还不够：', '取 f_s = 2f，第 n 个样本是<span class="f">sin(πn + φ) = (−1)^n · sin φ</span>所有样本只剩 sin φ 这一个数，幅值和相位分不开：φ = 0 时样本全是 0；φ = 30° 时看起来幅值只有原来的一半。'],
      ['⑦ 为什么逐次逼近只要 N 次、定了就不用回头：', '一次比较只回答一个“是或否”，最多定 1 位，要分清 2^N 个码至少得比 N 次。从高位试起不用回头，是因为更低位全加起来也比这一位少 1 LSB（4 位里 4 + 2 + 1 = 7 &lt; 8），这一位的去留后面改变不了。'],
      ['⑧ R-2R 的 2R 从哪来，电阻不准会怎样：', '终端 2R 和最低位支路的 2R 并联得 R，再串上级间的 R 又是 2R，逐级重复，所以每个节点看出去都一样。位数一高，对匹配就很敏感：10 位 DAC 只要最高位支路的 2R 大 1 %，最高位单独的输出就低 2.5 LSB，数码从 0111111111 进到 1000000000 时电压反而下降约 4 LSB（不单调）。3 位时同样的 1 % 只差 0.02 LSB。']
    ],
    ex: [
      { t: '给温度测量选 ADC', stem: '传感器输出 0～3.3 V 对应 0～165 °C。要求分辨到 0.1 °C，至少要几位？',
        fig: el => { SD.table(el, ['量', '数值'], [['温度范围', '165 °C'], ['分辨要求', '0.1 °C'], ['参考电压', '3.3 V']]); },
        sol: ['需要的台阶数不少于 165/0.1 = 1650。', '2^{10} = 1024 不够，2^{11} = 2048 够。至少 11 位，实际常选 12 位。', '12 位时步长 3.3 V/4096 ≈ 0.81 mV，对应 0.04 °C。', '检验：分辨率够不代表精度够，传感器和参考电压的误差要另算。'] }
    ],
    mis: [['位数越高，测量就越准', ['位数是分辨率；准确度还取决于参考电压、偏移、增益误差和噪声。', '尺子刻得细，不代表刻得对。']],
      ['采样频率等于两倍信号频率就够了', ['正好两倍时可能每次都采在过零点上，要大于两倍，实际留更多余量。', '刚好两次不保险。'], 'hard'],
      ['混叠可以事后用软件滤掉', ['混叠后的频率与真实低频无法区分，要在采样前用模拟低通滤波。', '记下来的点和一个慢波一模一样，事后分不出来。只能在看之前先挡掉快的。']],
      ['DAC 输出是平滑的曲线', ['输出是台阶状的，需要低通滤波平滑。', '出来的是楼梯，不是斜坡。'], 'hard']],
    flow: [['采样', 'f_s > 2 f_max', '拍得够勤'], ['量化', 'LSB = V_ref/2^N', '刻度够细'], ['DAC', '按权相加', '挑砝码'], ['ADC', '并行比较、SAR、积分、Δ-Σ', '几种称法']],
    refs: {
      cn: '"数字电子技术基础"的数模和模数转换：权电阻与倒 T 形电阻网络 DAC、并联比较型、逐次逼近型、双积分型 ADC、转换精度和速度。',
      de: '"Digitaltechnik / Messtechnik / Signale" 的 D/A- und A/D-Umsetzer：Abtasttheorem, Quantisierung, R-2R-Netzwerk, Wägeverfahren (SAR), Dual-Slope, Parallelumsetzer, Delta-Sigma。',
      en: '"Electronics / Signals" 的 data converters：Nyquist sampling, quantization, R-2R ladder, SAR, dual-slope, flash, delta-sigma, ENOB。',
      diff: '术语：德语里逐次逼近常叫 Wägeverfahren（称量法），并行比较型叫 Parallelverfahren；它的英文名 flash ADC 只是说快，和闪存（flash memory）没有关系。国内教材多画"倒 T 形"R-2R（电流型），本章画的是电压型，权的结论相同。'
    },
    key: [['采样频率大于信号两倍，否则混叠', 'w0'], ['R-2R 用两种阻值得到二进制权', 'w1'], ['SAR：N 位比 N 次', 'w2']],
    sum: 'ADC = 采样 + 量化；采样定理防混叠，位数决定步长；DAC 按权求和；ADC 在速度、精度、硬件量之间取舍：并行比较型最快，逐次逼近通用，双积分抗干扰，Δ-Σ 精度高。',
    sumS: '看得勤才认得对，格子密才读得准；称电压就像拿砝码一个个试。',
    cheat: [['f_s > 2 f_max', ''], ['f_a = |f − k f_s|', '混叠'], ['LSB = V_ref/2^N', ''], ['U_o = D·V_ref/2^N', 'DAC'], ['SAR：N 次比较；并行比较型：2^N − 1 个比较器', ''], ['双积分：N_2 = N_1·U_I/V_ref', ''], ['SNR ≈ 6.02N+1.76 dB', '理想值']],
    quiz: [
      { q: '8 位 ADC，V_ref = 2.56 V，步长是？', o: ['10 mV', '20 mV', '2.56 mV'], a: 0, why: '2.56/256。' },
      { q: '7 kHz 正弦以 10 kHz 采样，看到的频率是？', o: ['7 kHz', '3 kHz', '17 kHz'], a: 1, why: '|7 − 10|。' },
      { q: '同样位数，转换最快的是？', o: ['双积分型', '逐次逼近型', '并行比较型'], a: 2, why: '一步完成。' },
      { q: '要抑制工频干扰、速度无所谓，常选？', o: ['并行比较型', '双积分型', '逐次逼近型'], a: 1, why: '积分平均掉周期干扰。', hard: true }
    ]
  });
})();
