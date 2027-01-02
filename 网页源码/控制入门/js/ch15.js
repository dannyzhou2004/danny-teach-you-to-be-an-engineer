(() => {
  const { values, stat, quiz, lessonStep, box, line3 } = ControlLesson;
  const uses = [
    ['采样', '电脑只在规定时刻读到速度。', '按采样周期安排读数，能看清两次之间漏了多少。', ['司机每隔 0.2 s 看一眼速度表。', '驱动器每 0.1 s 读取一次电机编码器。']],
    ['混叠', '快慢不同的曲线可能留下相同的一串读数。', '比较原波和采样点，可以判断要加快采样还是先低通。', ['车速表隔太久才刷新会漏过快速变化。', '电机振动若以 5 Hz 采样，先滤掉不希望折到 1 Hz 的 4 Hz 干扰。']],
    ['量化', '数字读数只能落在有限的档位。', '选档位的多少，可以控制读数差。', ['车速在仪表上通常只显示有限位数。', '在 0–2 V 端点量化中，把 2 位换成 4 位以缩小档距。']],
    ['零阶保持', '计算之间电机仍一直在动。', '把控制量保持到下一次更新，就能预估步内的响应。', ['司机下次看表前先保持原油门。', '数字驱动器在更新间隔内保持指令。']],
    ['采样周期', '同一电机用不同更新速度，暂态会不一样。', '把连续响应和精确的步内仿真并排，比较真实峰值。', ['定速时更常看速度表，能更早松油门。', '选电机控制器的主循环周期。']]
  ];
  const cosine = f => t => Math.cos(2 * Math.PI * f * t);
  function samples(f, T, end) {
    return Array.from({ length: Math.floor(end / T + 1e-10) + 1 }, (_, k) => [k * T, f(k * T)]);
  }
  function alias(f, T) {
    const fs = 1 / T, folded = f % fs;
    return Math.min(folded, fs - folded);
  }
  const control = s => 4 * (1 - s.y);
  const loop = Ctl.series(Ctl.gain(4), Ctl.motor());
  const wc = Math.sqrt(2 * (Math.sqrt(17) - 1));
  const degrees = omega => omega * 180 / Math.PI;
  const margin = 180 + degrees(Ctl.frequency(loop, wc).phase);
  const closed = Ctl.feedback(loop);
  const end = 7, continuous = Ctl.step(closed, { end, dt: 0.005 });
  const a = Ctl.hybrid({ T: 0.1, control, end }), b = Ctl.hybrid({ T: 0.2, control, end });
  const continuousPeak = continuous.reduce((best, [t, y]) => y > best.y ? { t, y } : best, { t: 0, y: 0 });
  M3D.story('sample-motor', {
    title: '电脑之间没算，指针仍在动', cam: { th: 0.26, ph: 0.46 },
    steps: [
      lessonStep('只在约好的时候读', '速度连续变化，电脑什么时候读到它？',
        '把采样周期 T 设为 0.2 s，控制器在 0、0.2、0.4 s 等时刻读数。相邻两读数之间隔了 0.2 s；一秒钟对应 5 个更新间隔。蓝针是连续信号，金针停留在最近一次读数。改变 T 会改变你能看到哪些时刻。',
        '蓝针一直在动，金针每 0.2 s 才跳一次。两眼之间发生的事，读数里没有。',
        '看读数前，先找它们的时间。', uses[0], { note: '这里是等间隔采样，真实控制器还可能有定时抖动。' }),
      lessonStep('用闪光看快针', '每 0.2 s 闪一次，4 Hz 的转动看起来有多快？',
        '左针按 4 Hz 连续转，每隔 0.2 s 把它的位置打在右盘上。相邻闪光间它已转了整圈的五分之四，从离散位置看相当于反向走五分之一圈。依次连起右盘采到的位置，会像中间那支反向以 1 Hz 转的针。对只看水平投影的余弦信号，正向 1 Hz 也留下同一组读数。',
        '左边快针每秒 4 圈，右边每 0.2 s 闪一下。只看闪到的位置，针像在倒着慢慢转。',
        '采样后，同样的一串位置可以来自不同的转速。', uses[1],
        { g: quiz('只剩每次闪光的位置，可以从这些点确定原来转的是 4 Hz 吗？', ['可以', '不可以'], 1, '反向 1 Hz 和正向 4 Hz 在这些时刻有同样的位置。'),
          note: '左盘一直可见作参照；右盘的指针只在闪光时显现，细线保留这些采样位置。' }),
      lessonStep('给每个读数选一档', '在同一时刻读到的数字需要舍入吗？',
        '采样已经固定读取时刻，接着把幅值分配到有限等级。本图用从 −1 到 1 的四档，档距相同。当读数落在两档之间，采用最近档，档距的一半给出量程内最大舍入误差。增加位数改变幅值的分辨率。',
        '读数只能从四个数字里挑最近的一个，最多差半档。',
        '采样管何时读，量化管显示哪个数。', uses[2], { note: '图中包含两个量程端点；越界时还会发生饱和。' }),
      lessonStep('两拍之间维持油门', '油门平着不动，指针会卡住吗？',
        '控制误差乘增益 4，得到这一拍的电压指令。保持器把电压维持到下次更新，位置和速度仍按电机的连续模型演化。如果位置已经很接近目标，旧电压仍可能暂时推动它越过目标。',
        '补了油以后，下一眼之前油门不变。指针还在往前走，可能已经过了目标。',
        '保持的是指令，电机会继续走。', uses[3],
        { g: quiz('两次计算之间，什么保持原样？', ['油门指令', '指针位置'], 0, '对象仍按连续规律运动。'), note: '这里每次采样后立即更新电压。' }),
      lessonStep('换更新时间，量三个峰', '哪套控制冲过目标更多？',
        '蓝、金、红针分别用连续、0.1 s 与 0.2 s 的控制指令。每条曲线都指向同一目标 1 rad，电机参数与增益相同。峰值要从拍内的连续轨迹读取：连续约超 30.5%，金线约 39.8%，红线约 50.9%。慢更新会让原指令持续更久。',
        '蓝针随时可调，金针 0.1 s 一次，红针 0.2 s 一次。红针冲得最高，超了约 51%。',
        '峰值可能出现在两次计算之间。', uses[4], { note: '这里只改变更新周期；下一节的相位估算用来解释趋势，超调用拍内模型求出。' })
    ],
    build(W) {
      const colors = [0x3679ca, 0xc98d27, 0xbf4f45];
      const needles = colors.map(c => W.arrow(c));
      const bases = [-1.9, 0, 1.9];
      const trail = line3(W, 0xffc857, 6);
      trail.line.userData.onWheel = true;
      const flash = W.add(new W.T.Mesh(new W.T.RingGeometry(0.65, 0.78, 32),
        new W.T.MeshBasicMaterial({ color: 0xffdc7e, transparent: true, opacity: 0.75, side: W.T.DoubleSide })));
      flash.position.set(bases[2], 1.05, 0.16);
      const disks = bases.map(x => {
        box(W, [1.35, 0.28, 1.25], 0x455b70, [x, 0.12, 0]);
        const disk = W.add(new W.T.Mesh(new W.T.CylinderGeometry(0.65, 0.65, 0.15, 28), W.mat(0x637b91)));
        disk.rotation.x = Math.PI / 2; disk.position.set(x, 1.05, 0);
        return disk;
      });
      const clamp = x => Math.max(0, Math.min(1, x));
      let time, i, tick, T, heat, coarse;
      function follow(state, span) {
        while (span > 1e-9) {
          const rest = T - state.phase, h = Math.min(span, rest);
          const next = Ctl.motorHold(state, state.u, h);
          Object.assign(state, next);
          state.phase += h; span -= h;
          if (state.phase >= T - 1e-9) { state.phase = 0; state.u = control(state); }
        }
      }
      function paint() {
        let vals, rows;
        if (i < 3) {
          const t = tick * 0.2, f = cosine(i ? 4 : 1);
          const actual = f(time), seen = f(t), quant = Math.round((seen + 1) * 1.5) / 1.5 - 1;
          vals = [actual, i === 1 ? cosine(1)(time) : seen, quant];
          rows = [
            ['连续读数', U.f(actual, 2), clamp((actual + 1) / 2)],
            ['最近一次采样', U.f(seen, 2), clamp((seen + 1) / 2)],
            ...(i === 2 ? [['量化读数', U.f(quant, 2), clamp((quant + 1) / 2)]] : [])
          ];
        } else {
          const w = Math.sqrt(7), y = 1 - Ctl.decay(1, time) * (Math.cos(w * time) + Math.sin(w * time) / w);
          vals = i === 3 ? [coarse.y, coarse.u / 4] : [y, heat.y, coarse.y];
          rows = i === 3 ? [['指针 y', U.f(coarse.y, 3, 'rad')], ['保持电压 u', U.f(coarse.u, 2, 'V')]]
            : [['连续调节', U.f(y, 3, 'rad')], ['每 0.1 s 更新', U.f(heat.y, 3, 'rad')], ['每 0.2 s 更新', U.f(coarse.y, 3, 'rad')]];
        }
        const shining = i === 1 && time - tick * 0.2 < 0.065;
        const angles = i === 1 ? [8 * Math.PI * time, -2 * Math.PI * time, 8 * Math.PI * tick * 0.2] : vals.map(v => 1.45 * v);
        needles.forEach((needle, k) => {
          const angle = angles[k] ?? 0;
          W.setArrow(needle, [bases[k], 1.05, 0.13], [0.61 * Math.sin(angle), 0.61 * Math.cos(angle), 0]);
        });
        const k0 = Math.max(0, tick - 4);
        trail.draw(Array.from({ length: tick - k0 + 1 }, (_, j) => {
          const angle = 8 * Math.PI * (k0 + j) * 0.2;
          return [bases[2] + 0.61 * Math.sin(angle), 1.05 + 0.61 * Math.cos(angle), 0.14];
        }));
        trail.line.visible = i === 1;
        flash.visible = shining;
        needles[2].visible = shining || i === 2 || i === 4;
        W.hud(M3D.rows([['时间', U.f(time, 2, 's')], ...rows]));
      }
      function reset() {
        time = tick = 0;
        heat = { y: 0, v: 0, phase: 0, u: 4 };
        coarse = { ...heat };
      }
      return {
        step(index) {
          i = index; reset();
          W.extent = [[-2.8, 2.8], [0, 2.1], [-0.75, 0.75]];
          disks[2].visible = i === 1 || i === 2 || i === 4;
          const labels = [['连续信号', '最近采样'], ['快针 4 Hz', '反向慢针 1 Hz', '闪光采样'], ['连续信号', '最近采样', '量化读数'],
            ['电机位置', '保持电压'], ['连续更新', '0.1 s 更新', '0.2 s 更新']][i];
          labels.forEach((name, j) => W.label('dial' + j, name, [bases[j], 1.85, 0]));
          paint();
        },
        update(dt) {
          if (!(dt > 0)) return;
          const cycle = i < 3 ? 5 : 6, next = time + dt;
          if (next >= cycle) reset();
          const span = next % cycle - time;
          if (i >= 3) {
            T = 0.1; follow(heat, span);
            T = 0.2; follow(coarse, span);
          }
          time += span; tick = Math.floor((time + 1e-9) / 0.2);
          paint();
        }
      };
    }
  });

  Course.chapter({
    id: 'ch15', n: 15, lite: true, t: '采样与保持', de: 'Abtastung und Halten', s: '电脑每拍算一次，电机在两拍之间怎样走',
    h: '电脑每 0.2 s 看一眼，会漏掉什么',
    lede: ['控制器开始按拍计算以后，必须区分读数的时刻、读数归到的幅值档，以及输出更新之间一直保持的指令。先用快慢针同点解释混叠，再让同一台小电机以 K = 4 比较连续和两种定时更新。', '司机隔一阵看一次表，看过才改油门。电脑每 0.2 s 看一眼，两眼之间指针还在转。'],
    open: { q: '用电脑每 0.2 s 算一次油门，两次计算之间电机会停着等吗？',
      o: ['会，下一拍才继续转', '电机继续动，控制量先保持', '电机与控制量都在连续更新'], a: 1,
      ans: ['零阶保持器保持控制量 u，电机用连续状态方程演化。数字控制比连续控制多了一段信息等待，某些周期会让超调变大。', '不会停。电压设好后指针照样转，就算已经过了目标，也要等下一眼才改。'],
      can: ['为什么两种频率可能采成同一串点？', '量化和零阶保持各改变什么？', '同一电机换成 0.1 s 和 0.2 s，峰值如何变？'] },
    kp: ['采样与混叠', '量化档位与误差', '零阶保持与半拍近似', '控制周期与步内峰值'],
    story: 'sample-motor', pre: ['ch1', 'ch4'],
    intu: { p: [['采样选择读数的时间，量化选择允许的幅值档，保持处理两次更新之间的输出。即使采得很勤，读数仍可能因档位太少误差很大；即使读数很细，时间太稀也仍可能混叠。最后还要单独检查执行指令在两拍之间维持多久。', '每 0.2 s 看一眼，两眼之间的变化看不见。命令要保持到下次，变化慢时就像晚了半拍。']], why3: [uses[3][0], [uses[3][1], '两次计算之间电机还在动。'], [uses[3][2], '算出下一眼之前会走多远。'], uses[3][3]] },
    eq: [['f_s = 1/T，f_N = f_s/2', 'f_s 是采样频率，T 是采样周期，f_N 是奈奎斯特频率，f_max 是经过前置滤波后需保留的最高信号频率。要求 f_s > 2f_max，并为真实滤波器的过渡带留余量。'],
      ['Δ = (x_max − x_min)/(2^N − 1)', 'Δ 为相邻档位间距，N 是位数，x_min、x_max 是量程两端。本章两端点均可表示；取最近档且不超量程时误差不超过 Δ/2。'],
      ['H(jω) = e^{−jωT/2} sin(ωT/2)/(ωT/2)', 'H 是归一化保持器的频率响应，j 表示虚数单位，ω 为角频率。ωT 远小于 1 时幅因子接近 1，才近似成纯延迟 T/2。'],
      ['u_k = K(1 − y_k)，u(t) = u_k', 'k 是当前拍号，y_k 是该拍读取的转角，K 是比例增益，u_k 是输出电压指令，u(t) 是连续时间的保持电压。目标取 1 rad，该拍内部的电机转角和速度连续变化。']],
    w: [
      { title: '让两种速度变化落到同一串点', how: ['先只看金色采样点，然后对照蓝线和红虚线。对 4 Hz 与 1 Hz 同相余弦，默认设置中它们都通过这些点。再把采样周期拖短，找出两个信号何时能区分。', '金点是电脑读到的值。拖周期，看看蓝线和红虚线能不能从这些点里分出来。'], ui: 'ctls / plot / stats',
        guess: quiz('每 0.2 s 读一次 4 Hz 余弦，这串点也可能来自谁？', ['1 Hz 余弦', '2 Hz 余弦', '0 Hz 常数'], 0, ['采样频率为 5 Hz，5 减 4 等于 1。', '每秒读 5 次时，4 Hz 和 1 Hz 的点完全重合。']),
        lite: { ctl: ['T'], stat: ['采样频率', '采样能分辨的频率'] },
        after: ['一旦两个不同信号留下同一组数据，事后滤波无法知道哪一个才是原信号。应先使用模拟低通限制最高频率，再采样；采样率严格大于最高信号频率的 2 倍。对控制，常把采样频率初选为闭环带宽的约 10–20 倍，再验证延迟、裕度和响应；这是工程起点，留出的余量兼顾两拍间状态变化与实际滤波过渡带。',
          '两条不同的曲线留下一模一样的点，电脑没法倒推。每秒读超过 8 次，才分得开这两条。'],
        try: [['把采样周期从 0.2 s 改成 0.1 s，原频率继续取 4 Hz。', '采样频率从 5 Hz 变成 10 Hz，折回的读数频率也从 1 Hz 回到 4 Hz。']],
        why3: uses[1],
        init(ui) {
          const s = U.controls(ui.ctls, ui.id, [{ k: 'T', label: '采样周期 / s', min: 0.05, max: 0.4, step: 0.01, v: 0.2 },
            { k: 'f', label: '原频率 / Hz', min: 0.5, max: 8, step: 0.5, v: 4 }], refresh);
          const view = Ctl.plot(ui.plot, () => {
            const f = cosine(s.f), fa = alias(s.f, s.T);
            return { xr: [0, 2], yr: [-1.15, 1.15], ylabel: '读数', traces: [
              { points: values(2, f, 400) }, { points: values(2, cosine(fa), 400), color: 'red', dash: [4, 4] }],
              marks: samples(f, s.T, 2).map(([x, y]) => ({ x, y })) };
          });
          function refresh() { view.redraw(); U.stats(ui.stats, [stat('采样频率', 1 / s.T, 2, 'Hz'), stat('采样能分辨的频率', alias(s.f, s.T), 2, 'Hz')]); }
          refresh();
        }
      },
      { title: '同一个读数，换不同档数', only: 'hard', how: '蓝点标出原读数对应的量化档，金色阶梯是舍入后对应的输出档。减小位数，看看台阶和误差怎样变。', ui: 'ctls / plot / stats',
        after: '两个相邻的档位之间，实际读数可以连续变化，量化结果要到分界处才跳到下一档。',
        try: [['保持读数 1.17 V，把位数从 2 调到 4。', '档距由约 0.667 V 缩到约 0.133 V；读数可选的档更多。']], why3: uses[2],
        init(ui) {
          const s = U.controls(ui.ctls, ui.id, [{ k: 'bits', label: '量化位数', min: 1, max: 6, step: 1, v: 2 },
            { k: 'x', label: '待量化读数', min: 0, max: 2, step: 0.01, v: 1.17 }], refresh);
          const delta = () => 2 / (2 ** s.bits - 1);
          const quant = x => Math.round(x / delta()) * delta();
          const view = Ctl.plot(ui.plot, () => {
            const d = delta(), n = 2 ** s.bits;
            const steps = [[0, 0], ...Array.from({ length: n - 1 }, (_, i) => [(i + 0.5) * d, (i + 1) * d]), [2, 2]];
            return { xr: [0, 2], yr: [-0.1, 2.1], xlabel: '实际读数', ylabel: '量化结果',
              traces: [{ points: Ctl.staircase(steps), color: 'gold' }],
              marks: [{ x: s.x, y: quant(s.x), color: 'blue' }] };
          });
          function refresh() { view.redraw(); U.stats(ui.stats, [stat('相邻档位差', delta(), 3), stat('量化后', quant(s.x), 3), stat('量化误差', quant(s.x) - s.x, 3)]); }
          refresh();
        }
      },
      { title: '看保持台阶和半拍滞后', how: ['金线是保持后的电压，蓝线是原波形，深色虚线是纯半拍延迟的比较线。低频时可用虚线近似基带变化；台阶本身仍保留。', '电脑每拍才改一次命令：金线是保持住的台阶，虚线是晚半拍的蓝线。拖周期，看台阶晚多少。'], ui: 'ctls / plot / stats',
        after: ['一拍内电压不变，矩形脉冲的重心落在半拍处。对缓慢变化的分量，可把保持效果近似成晚半拍。每周期采样至少 10 次时，基带幅值损失不到 1.7%。程序若再晚一整拍才输出，还要单独加上这段等待。', '整体看上去晚了半拍。周期 0.2 s 时，晚约 0.1 s。'],
        try: [['先取 T 为 0.2 s，频率为 0.5 Hz，再试 2 Hz。', '半拍始终是 0.1 s；频率提高后，幅值损失明显变大。']], why3: uses[3], lite: { ctl: ['T'], stat: ['半拍时间'] },
        guess: quiz('把拍间隔从 0.2 s 拉到 0.4 s，台阶比蓝线大约晚多少？', ['还是 0.1 s', '约 0.2 s', '一点不晚'], 1, '晚的时间是半个周期。拖到 0.4 s 看“半拍时间”。'),
        init(ui) {
          const s = U.controls(ui.ctls, ui.id, [{ k: 'T', label: '采样周期 / s', min: 0.05, max: 0.4, step: 0.01, v: 0.2 },
            { k: 'f', label: '频率 / Hz', min: 0.25, max: 2, step: 0.05, v: 0.5 }], refresh);
          const view = Ctl.plot(ui.plot, () => {
            const f = cosine(s.f), pts = samples(f, s.T, 2);
            if (pts.at(-1)[0] < 2) pts.push([2, pts.at(-1)[1]]);
            return { xr: [0, 2], yr: [-1.15, 1.15], ylabel: 'u / V', traces: [
              { points: values(2, f) }, { points: Ctl.staircase(pts), color: 'gold' },
              ...(2 * s.f * s.T < 1 ? [{ points: values(2, t => f(t - s.T / 2)), color: 'ink', dash: [4, 4] }] : [])] };
          });
          function refresh() {
            view.redraw();
            const p = Math.PI * s.f * s.T, valid = 2 * s.f * s.T < 1;
            U.stats(ui.stats, [stat('半拍时间', s.T / 2, 3, 's'), valid ? stat('基带幅值减少', 100 * (1 - Math.sin(p) / p), 1, '%') : { l: '频率检查', v: '已到或超过奈奎斯特频率' },
              stat('电机穿越角频率', wc, 2, 'rad/s'), stat('电机余下的相位裕度估计', margin - degrees(wc * s.T / 2), 1, '°')]);
          }
          refresh();
        }
      },
      { title: '同一电机对比真实超调', how: ['同为 K = 4、同一单位阶跃。上图比较三条转角曲线和峰值，下图对照两种保持电压。', '还是同一台电机，指针要转到 1 rad。蓝线随时调，金线 0.1 s 调一次，红线 0.2 s 调一次。看谁冲得最高。'], ui: 'chips / plot / plot2 / stats',
        after: ['图里蓝线用连续反馈，金线每 0.1 s 更新，红线每 0.2 s 更新。下图电压保持水平时，上图指针仍在动。第 17 章再把周期拉长到 0.63 s，检查摆动还能不能消退。', '命令换得越慢，冲过头越多。两次读数之间，指针一直在动。'],
        try: [['先选“对照 0.1 s”，再选“对照 0.2 s”。', '红线冲得更高。峰值可能落在两次采样之间。']],
        why3: uses[4], lite: { hide: ['chips', 'plot2'], stat: ['蓝 · 连续超调', '红 · 0.2 s 超调'] },
        guess: quiz('命令每 0.2 s 才换一次（红线），和随时能换（蓝线）比，第一下冲过头会怎样？', ['更少', '更多', '一样'], 1, '蓝线约超 30.5%，红线约超 50.9%。'),
        init(ui) {
          let key = 'all';
          const selected = () => [{ key: 'fast', series: a, color: 'gold' }, { key: 'slow', series: b, color: 'red' }].filter(x => key === 'all' || x.key === key);
          const angle = Ctl.plot(ui.plot, () => ({ xr: [0, end], yr: [0, 1.65], ylabel: 'y / rad',
            traces: [{ points: continuous }, ...selected().map(x => ({ points: x.series.points, color: x.color }))],
            marks: [{ x: continuousPeak.t, y: continuousPeak.y, color: 'blue' }, ...selected().map(x => ({ x: x.series.peak.t, y: x.series.peak.y, color: x.color }))] }));
          const hold = Ctl.plot(ui.plot2, () => ({ xr: [0, end], yr: [-2.4, 4.3], ylabel: 'u / V',
            traces: selected().map(x => ({ points: Ctl.staircase(x.series.holds), color: x.color })) }), 190);
          function refresh() {
            angle.redraw(); hold.redraw();
            U.stats(ui.stats, [stat('蓝 · 连续超调', (continuousPeak.y - 1) * 100, 1, '%'),
              stat('金 · 0.1 s 超调', (a.peak.y - 1) * 100, 1, '%'), stat('红 · 0.2 s 超调', (b.peak.y - 1) * 100, 1, '%')]);
          }
          U.chips(ui.chips, [{ k: 'all', label: '显示全部' }, { k: 'fast', label: '对照 0.1 s' }, { k: 'slow', label: '对照 0.2 s' }],
            k => { key = k; refresh(); }, 'all');
          refresh();
        }
      }
    ],
    derive: [['采样只看整数拍：', '两个频率相差整数个 f_s 时，在每个 kT 上的相位只差整圈。同相余弦还满足 f 与 f_s − f 读数相同。'],
      ['保持器为什么像半拍：', '把每拍的矩形保持脉冲按其中点 T/2 拆开：居中的矩形是对称的，积分只留下实数幅值；移回原位置才产生相位乘子。ω 为角频率，ω·T/2 就是晚半拍少掉的相位（弧度）。当信号远低于采样频率、幅度因子接近 1 时，才可把保持当作纯延迟。'],
      ['代入小电机的穿越频率：', '穿越处开环增益为 1；相位裕度 γ 是那里离 −180° 还剩的角度，第 11 章再细讲。K = 4 时穿越频率约 2.50 rad/s。T = 0.2 s 的半拍是 0.1 s，相位少约 0.25 rad，即 14.3°；用未舍入的数得裕度从 38.7° 降到约 24.3°。余量变小，响应更容易晃；真实超调 50.9% 由下面的连续拍内轨迹量得。'],
      ['为什么要求严格大于 2 倍：', '恰好 f_s = 2f 时，取 sin(2πft) 并在 t = kT 读数，T = 1/(2f)，每一点都是 sin(πk) = 0，和“没有信号”分不开；换成余弦才能碰巧读到正负交替。相位能把信号藏起来，所以边界值本身不够用，实际再给滤波过渡带留余量。'],
      ['半拍近似到底有多准：', '把零阶保持换成纯延迟 T/2 独立仿真同一台电机：T = 0.1 s 时超调约 39.8%，与拍内精确解的 39.8% 几乎相同；T = 0.2 s 时 51.0% 对 50.9%。因为交越频率 2.5 rad/s 远低于采样角频率 31 rad/s，保持的幅值损失很小。把周期拉长到接近奈奎斯特边界，幅值项和台阶不能再忽略。'],
      ['让电机在两拍之间继续积分：', '每拍先用 y_k 算 u_k。拍内速度 v(t) = u_k + (v_k − u_k)e^{−2t}，t 从本拍起点计。把速度积分加到 y_k 得转角，检查拍端和 v = 0 处的峰值。']],
    ex: { t: '区分采样混叠与半拍延迟', stem: '采样 T = 0.2 s，先观察 4 Hz 同相余弦，再看 0.5 Hz 的控制变化。', sol: [
      'f_s = 5 Hz，奈奎斯特频率 2.5 Hz。每过 0.2 s，4 Hz 走 0.8 圈，1 Hz 走 0.2 圈。第 k 拍两者相位分别是 2πk − 0.4πk 和 0.4πk，余弦读数完全相同。',
      '0.5 Hz 每周期有 10 拍，保持器基带幅值倍率约 0.984；可用 0.1 s 延迟近似基带相位。',
      '用同一台小电机核对半拍影响：2.50 rad/s 乘 0.1 s 得约 0.25 rad，即损失约 14.3°，裕度由 38.7° 估成约 24.3°。再用拍内仿真量峰值，实际超调为 50.9%。'
    ] },
    mis: [['采样点上没超，真实针尖也没超', ['步内状态连续演化，最大值可能在速度为零的两拍之间。', '两次看表时，指针已经可能先冲过再退回。仅看那两个读数，会漏掉中间更高的峰。']],
      ['多几位就不会混叠', ['位数改幅值分辨率，采样频率和前置滤波决定混叠。', '数字显示得更细，也不会让速度表看得更勤。'], 'hard'],
      ['保持就是把所有波形晚半拍', ['把矩形保持器当成半拍纯延迟，只适用于低频基带。频率靠近采样边界时，幅值变化大，且真实指令仍有台阶。', '只有变化慢的时候，台阶才看着像晚了半拍。']]],
    flow: [['读一次', '先定周期 T，在 kT 上采样；过快的成分先做模拟低通', '司机按约好的时间看表'], ['选一档', '幅值量化', '在有限格里挑最近值'],
      ['算并保持', '计算 u_k，保持到下次更新', '油门暂时不改'], ['对象继续动', '用连续解找两拍之间指针转速为零的位置，再与拍端比较', '看指针两眼之间怎么走']],
    refs: { cn: '计算机控制原理介绍采样、量化、保持器。', de: 'Digitale Regelung 使用 Abtastung、Quantisierung、Halteglied nullter Ordnung。', en: 'Digital control 使用 sampling、quantization、zero-order hold。',
      diff: '本章 T 表示采样周期，f_s 用 Hz，ω 用 rad/s。采样周期 T 与积分时间 T_n 是不同的量。' },
    link: [['数电入门：ADC 与采样', '../数电入门/index.html#ch12']],
    key: [['先找混叠', 'w0'], ['保持与半拍近似', 'w2'], ['超调看步内峰值', 'w3']],
    sum: '采样取时间点，量化取幅值档，保持让 u 在拍间恒定。缩短采样周期会改变闭环响应，峰值要从连续对象上读。',
    sumS: '两眼之间发生的事看不见。命令保持到下一拍，变化慢时像晚了半拍。',
    cheat: [['f_s = 1/T', '采样频率'], ['|量化误差| ≤ Δ/2', '最近档且不超量程'], ['T/2', '低频基带的保持延迟近似'], ['v(t) = 0', '拍内角度极值候选']],
    quiz: [
      quiz('每 0.2 s 采样一次，f_s 是多少？', ['0.2 Hz', '2.5 Hz', '5 Hz'], 2, '一秒采样 5 次。'),
      quiz('同一电机 K = 4，三种更新里哪种超调最大？', ['连续', '每 0.1 s', '每 0.2 s'], 2, '每 0.2 s 一次时约超 51%，读得越稀冲得越高。'),
      quiz('两次读数之间发生了一个很快的抖动，电脑会知道吗？', ['不会，读数里没有它', '会，下一拍自动补上', '会，只要档位够细'], 0, '电脑只看见约好时刻的值。'),
      { ...quiz('量化位数提高，首先改变什么？', ['两次采样间隔', '相邻档位间距', '电机机械时间常数'], 1, '同一量程分给更多档，间隔变小。'), hard: true },
      { ...quiz('哪种情况可把保持近似成纯半拍延迟？', ['基带频率远小于采样频率', '接近奈奎斯特频率', '出现严重混叠'], 0, '低频基带的幅度倍率才近似为 1。'), hard: true }
    ]
  });
})();
