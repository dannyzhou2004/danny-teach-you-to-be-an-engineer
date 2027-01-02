/* 第 9 章：脉冲电路与 555。引入问题：没有人给时钟，一颗 8 脚芯片为什么自己一直闪灯。 */
(function () {
  Gloss.add([
    [['施密特触发器'], '上升和下降用两个不同门限的比较电路，对噪声不敏感。', 'Schmitt-Trigger', 'Schmitt trigger', 9],
    [['回差', '滞回'], '施密特触发器两个门限之差。', 'Hysterese', 'hysteresis', 9],
    [['单稳态触发器'], '触发一次，输出一个固定宽度的脉冲后自己回到原状态。', 'monostabile Kippstufe (Monoflop)', 'monostable (one-shot)', 9],
    [['多谐振荡器'], '没有稳定状态、自己持续输出方波的电路。', 'astabile Kippstufe (Multivibrator)', 'astable multivibrator', 9],
    [['占空比'], '一个周期里高电平时间所占的比例。', 'Tastgrad', 'duty cycle', 9],
    [['时间常数'], 'R 乘 C，决定 RC 电路充放电快慢。', 'Zeitkonstante', 'time constant', 9]
  ]);
  (window.SOFTSTAT = window.SOFTSTAT || {}).ch9 = { '输出跳变次数': '灯开关了几次', '回差': '迟钝的宽度', '电容电压': '桶里的水位', '高位比较器': '上水位报警', '低位比较器': '下水位报警', '输出 OUT': '灯', '放电管': '排水阀', '振荡频率': '每秒闪几次', '占空比': '亮着的时间占几成', '高电平时间': '亮多久', '低电平时间': '灭多久', '脉冲宽度': '亮多久', '时间常数': '桶灌水的快慢', '需要的时间': '要等多久' };
  const LN2 = Math.LN2;
  const si = (v, u) => { const a = Math.abs(v); return a >= 1e3 ? +(v / 1e3).toPrecision(3) + ' k' + u : a >= 1 ? +v.toPrecision(3) + ' ' + u : a >= 1e-3 ? +(v * 1e3).toPrecision(3) + ' m' + u : +(v * 1e6).toPrecision(3) + ' µ' + u; };

  /* ---------- 3D：一只水桶、两条水位线、一个排水阀 ---------- */
  M3D.story('timer', {
    title: '555 就是盯着水位开关排水阀',
    wide: 1.26, cam: { target: [0, 0, 0], r: 15, th: 0, ph: 0.25 },
    steps: [
      { t: '电容像水桶', q: '接上电阻和电容，电压怎样上升？',
        hard: '<p>电容经电阻充电：u_C = U_{CC}(1 − e^{−t/τ})，τ = R·C。开始快、越接近电源越慢。电容电压是这类电路的"计时器"。</p>',
        soft: '<p>电阻是细水管，电容是桶。桶里水越高，进水越慢。看水位就知道过了多久。</p>',
        k: 'τ = R·C 决定快慢。', ks: '水管越细、桶越大，灌得越慢。', y: { w: '没有时钟源时，靠它产生时间。', d: '用电压爬升的快慢来计时。', u: '日常：楼道灯延时熄灭。工厂：接触器的延时吸合。' } },
      { t: '两条水位线', q: '什么时候该做动作？',
        hard: '<p>芯片内部三只 5 kΩ 电阻把电源分成 U_{CC}/3 和 2U_{CC}/3，两个比较器分别盯着这两个门限：低于 1/3 触发置位，高于 2/3 触发复位。</p>',
        soft: '<p>桶上画两条线。水低于下面那条线喊一声，高过上面那条线喊另一声。</p>',
        k: '门限是 1/3 和 2/3 电源电压。', ks: '两条线：三分之一和三分之二。' },
      { t: '记住喊过什么', q: '水位在两线之间时，该进水还是排水？',
        g: { q: '电容电压在 1/3 和 2/3 之间时，555 的输出是？', o: ['一定为高', '一定为低', '保持上一次的状态'], a: 2, why: '两个比较器都不动作，内部锁存器保持。正在充电就继续充，正在放电就继续放。' },
        gs: { q: '水位在两条线中间，灯是亮还是灭？', o: ['一定亮', '一定灭', '看刚才是在灌还是在放'], why: '两条线都没碰到，没人喊话，保持原样。' },
        hard: '<p>两个比较器的输出接到内部的 SR 锁存器，锁存器决定输出和放电管。两线之间锁存器保持，所以同一个电压下，"正在充"和"正在放"是两种状态。</p>',
        soft: '<p>芯片心里记着"现在是在灌还是在放"。只有碰到线才改主意。</p>',
        k: '比较器 + 锁存器 = 带回差。', ks: '两条线中间，不改主意。' },
      { t: '自己循环：闪灯', q: '怎样让它永远不停？',
        hard: '<p>充电经 R_A + R_B，碰到 2/3 后放电管导通，经 R_B 放电；降到 1/3 又置位、重新充电。没有稳定状态，输出是方波：这就是<b>多谐振荡器</b>。</p>',
        soft: '<p>满到上线就开阀放水，放到下线就关阀灌水。一遍又一遍，灯跟着闪。</p>',
        k: '在两个门限之间来回充放电。', ks: '在两条线之间来回跑，就是节拍。' },
      { t: '只响应一次：定时', q: '怎样做"按一下亮 10 秒"？',
        hard: '<p>平时放电管导通，电容被短路在 0。触发端给一个低脉冲：输出置高、电容开始充电；到 2/3 时复位，电容放空，回到等待。脉宽 t_W = R·C·ln 3 ≈ 1.1 R·C。</p>',
        soft: '<p>按一下铃，开始灌水；灌到上线，灯灭，桶倒空，等下一次。</p>',
        k: '单稳态：脉宽约 1.1RC。', ks: '亮多久由水桶大小和水管粗细决定。', mis: '"按住按钮越久，灯亮越久。" 正常情况下脉宽由 RC 决定；触发脉冲要比它短。' }
    ],
    build(W) {
      const T = W.T, G = new T.Group(); W.add(G);
      const H = 5, Y0 = -2.6;
      const shell = new T.Mesh(new T.CylinderGeometry(1.8, 1.8, H, 32, 1, true), new T.MeshBasicMaterial({ color: 0x8b97b5, wireframe: true, transparent: true, opacity: 0.3 })); shell.position.y = Y0 + H / 2; G.add(shell);
      const water = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, 1, 32), W.mat(0x4f7cff)); G.add(water);
      const rings = [1 / 3, 2 / 3].map(f => { const m = new T.Mesh(new T.TorusGeometry(1.86, 0.07, 10, 48), new T.MeshBasicMaterial({ color: 0xffd166 })); m.rotation.x = Math.PI / 2; m.position.y = Y0 + H * f; G.add(m); return m; });
      const pipe = (x, y, w, h) => { const m = new T.Mesh(new T.BoxGeometry(w, h, 0.35), W.mat(0x5a6478)); m.position.set(x, y, 0); G.add(m); return m; };
      pipe(-2.4, 2.9, 2.2, 0.35); pipe(-1.35, 2.7, 0.35, 0.6); pipe(2.7, Y0 + 0.15, 1.9, 0.35);
      const valve = new T.Mesh(new T.BoxGeometry(0.3, 1, 1), W.mat(0xd9822b)); valve.position.set(2.5, Y0 + 0.15, 0); G.add(valve);
      const lamp = new T.Mesh(new T.SphereGeometry(0.8, 28, 18), new T.MeshBasicMaterial({ color: 0x333a55 })); lamp.position.set(4.9, 1.4, 0); G.add(lamp);
      const drops = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.SphereGeometry(0.14, 12, 8), new T.MeshBasicMaterial({ color: 0x4f7cff })); G.add(m); return m; });
      let step = 0, t = 0, u = 0, fill = true, wait = 0;
      return {
        step(i) { step = i; t = 0; u = i === 3 ? 1 / 3 : i === 2 ? 0.5 : 0; fill = true; wait = 0; },
        update(dt) {
          t += dt;
          let out = 0, drain = false;
          if (step === 0) { u = 1 - Math.exp(-(t % 7) / 1.7); out = 0; }
          else if (step === 4) {
            if (wait < 1.6) { wait += dt; u = 0; fill = false; drain = true; }
            else { fill = true; u += (1 - u) * dt / 2.2; out = 1; if (u >= 2 / 3) { wait = 0; u = 0; } }
          } else {
            /* 取 R_A = R_B：充电经 R_A + R_B，时间常数是放电（只经 R_B）的两倍，占空比 2/3 */
            if (fill) { u = 1 - (1 - u) * Math.exp(-dt / 2); if (u >= 2 / 3) { u = 2 / 3; fill = false; } }
            else { u *= Math.exp(-dt / 1); if (u <= 1 / 3) { u = 1 / 3; fill = true; } }
            out = fill ? 1 : 0; drain = !fill;
          }
          const h = Math.max(u, 0.01) * H; water.scale.y = h; water.position.y = Y0 + h / 2;
          rings.forEach(r => r.visible = step >= 1);
          rings[0].material.color.setHex(step >= 1 && u <= 0.36 ? 0xff5a4a : 0xffd166); rings[1].material.color.setHex(u >= 0.64 ? 0xff5a4a : 0xffd166);
          valve.position.y = Y0 + 0.15 + (drain ? 1.1 : 0); valve.visible = step >= 2;
          lamp.visible = step >= 2; lamp.material.color.setHex(out ? 0xffd166 : 0x333a55);
          const flowing = step === 0 ? u < 0.97 : step === 1 ? fill : out === 1;
          drops.forEach((d, i) => { d.visible = flowing; d.position.set(-1.35, 2.3 - ((t * 3 + i * 0.6) % 2.4), 0); });
          W.label('uc', 'u_C = ' + u.toFixed(2) + ' U_{CC}', [0, -3.3, 1.2], 'volt');
          [['lo', '1/3', 1 / 3], ['hi', '2/3', 2 / 3]].forEach(r => { W.label(r[0], r[1], [-2.5, Y0 + H * r[2], 0], 'cur'); if (W.labels[r[0]]) W.labels[r[0]].on = step >= 1; });
          W.label('o', 'OUT = ' + out, [4.9, 2.7, 0], out ? 'cur' : 'dim'); if (W.labels.o) W.labels.o.on = step >= 2;
          W.label('v', { h: drain ? '放电管导通' : '放电管截止', s: drain ? '阀门开' : '阀门关' }, [3.6, Y0 - 0.7, 0], 'dim'); if (W.labels.v) W.labels.v.on = step >= 2;
          /* 单稳态：刚开始充电时显示触发脉冲 */
          W.label('trg', { h: '触发 ↓', s: '按一下 ↓' }, [-3.8, -1.7, 0], 'cur'); if (W.labels.trg) W.labels.trg.on = step === 4 && fill && u < 0.22;
          W.hud(M3D.rows([['u_C / U_{CC}', u.toFixed(2)], ['OUT', step >= 2 ? String(out) : '—']].concat(step === 3 ? [['R_A : R_B', '1 : 1'], ['占空比', '2/3']] : [])));
        },
        skin() { }
      };
    }
  });

  Course.chapter({
    id: 'ch9', n: 9, lite: true, t: '脉冲电路与 555', nav: '555', de: 'Kippstufen und Timer 555', s: '时间是充放电充出来的', pre: ['ch6'],
    h: '脉冲的产生与整形：施密特、单稳态、多谐振荡',
    hs: '在两条线之间来回跑，就有了节拍',
    lede: ['前面几章一直默认"有一个时钟"。时钟和定时脉冲从哪里来？本章用 RC 充放电加比较门限回答：施密特触发器整形，单稳态定时，多谐振荡器产生方波，而 555 定时器把这三种功能装进了一颗芯片。', '这一章讲怎么"造时间"：让一只小水桶灌满、放空，电路就有了节拍。'],
    open: {
      q: ['面包板上只有一颗 8 脚芯片、两个电阻、一个电容和一只 LED。没有单片机、没有晶振、没有任何输入信号，通上直流电以后 LED 却一直有节奏地闪。节奏是哪来的？', '一块小板子上只有一颗 8 脚芯片、两个电阻、一个电容和一盏灯。没人给它发信号，通电后灯却一直有节奏地闪。节奏哪来的？'],
      o: ['芯片里藏着晶振', '电容在两个电压门限之间反复充放电', '电源电压本身在波动'], a: 1,
      ans: ['电容经电阻充电，电压爬到电源的 2/3 时芯片翻转并开始放电，降到 1/3 时又翻回来继续充。<b>一充一放的时间由 R 和 C 决定</b>，这就是节奏的来源。两个门限之间的"记忆"由芯片内部的 SR 锁存器提供。', '电容像一只小桶，灌到三分之二就开始放，放到三分之一又开始灌。灌和放要多长时间，灯就亮和灭多长时间。'],
      can: [['RC 充放电到某个电压要多长时间。', '灯为什么自己会一闪一闪？'], ['施密特触发器的两个门限有什么用。', '画两条线，为什么就能不理小抖动？'], ['用 555 做定时和振荡，算出时间、频率和占空比。', '电阻、电容换大换小，节奏怎么变？']]
    },
    kp: ['RC 充放电', '施密特触发器', '单稳态触发器', '多谐振荡器', '占空比', '555 内部结构'],
    link: [['《过山车》：比较器就是 555 里那两只眼睛', '../电子过山车/index.html'], ['《LE-EA》：PWM 的占空比', '../电力电子与电气传动入门/index.html']],
    story: 'timer',
    intu: {
      p: [['脉冲电路靠两样东西：一个<b>缓慢变化</b>的量（RC 充放电）和一个<b>判决</b>它的门限。门限决定动作时刻，RC 决定多久到达门限。', '慢慢涨的水，加上两条水位线。'],
        ['按稳定状态的个数分三类：<b>双稳态</b>（触发器，两个都稳定）、<b>单稳态</b>（一个稳定，触发后暂时离开）、<b>无稳态</b>（没有稳定状态，持续振荡）。', '为什么要两条线？过了上面那条才翻一次，要落到下面那条才翻回来，中间怎么晃都不理。'],
        [null, '按一下能亮多久？看电阻和电容：大约是两个数相乘，再乘 1.1。100 kΩ 配 100 µF，差不多 11 秒。']],
      why3: ['定时电路', ['系统需要节拍、延时和干净的脉冲边沿。', '要有节奏、要能定时。'], ['用几个无源元件产生时间基准。', '用电阻电容就能计时。'], ['楼道延时灯、转向灯。', '蜂鸣器驱动、看门狗、按键整形、简易 PWM。']]
    },
    eq: [
      ['u_C(t) = U_{∞} + (U_0 − U_{∞})·e^{−t/τ}', 'τ = R·C'],
      ['t = τ·ln[(U_{∞} − U_0)/(U_{∞} − U_1)]', '从 U_0 到 U_1 所需时间'],
      ['t_W = R·C·ln 3 ≈ 1.1 R·C', '555 单稳态脉宽'],
      ['t_H = (R_A + R_B)·C·ln 2　　t_L = R_B·C·ln 2', '555 多谐振荡器'],
      ['f ≈ 1.44 / ((R_A + 2R_B)·C)', '振荡频率'],
      ['D = (R_A + R_B) / (R_A + 2R_B)', '占空比，这种接法总大于 50 %']
    ],
    ana: { p: ['带两条水位线的水桶。进水管细，灌得慢；阀门一开，水流走。'], rows: [['电容', '桶'], ['电阻', '水管粗细'], ['1/3 和 2/3', '两条水位线'], ['锁存器', '记着现在是灌还是放']] },
    w: [
      { title: '施密特触发器：有回差就不怕毛刺', lite: { ctl: ['h'], stat: ['输出跳变次数'] }, ui: 'ctls / plot / stats / take',
        how: ['输入是一个带噪声的缓慢三角波。拖动回差 ΔU（两门限以 2.5 V 为中心），看输出翻转几次。', '输入带着小抖动。现在两道门槛叠在一起（回差 0），输出乱翻。拖回差把两条线拉开，小抖动就翻不过去了。'],
        ana: '空调：26 度开、24 度关。要是只设 25 度一个值，会不停地开开关关。',
        guess: { q: '回差为 0 时，带噪声的输入穿过门限，输出会？', o: ['只翻一次', '来回翻很多次', '不翻'], a: 1, why: '噪声让输入在门限附近反复穿越。' },
        try: [['ΔU 拖到 0。', '每次经过门限都翻好几下。'], ['慢慢加大 ΔU。', '大约到 0.8 V 以后，上升和下降各只翻一次。']],
        why3: ['回差', ['慢信号或有噪声的信号会在单一门限附近抖动。', '在门槛上晃来晃去。'], ['把缓慢、带噪声的信号变成干净方波。', '只认大动作。'], ['温控器。', '传感器信号整形、按键消抖（74HC14）。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'h', label: '回差 ΔU', min: 0, max: 2.4, step: 0.1, v: 0, fmt: v => (+v).toFixed(1) + ' V' }], () => go());
          const noise = i => 0.45 * Math.sin(i * 1.9) + 0.25 * Math.sin(i * 4.3 + 1);
          const vin = i => { const p = i / 400; return (p < 0.5 ? 0.5 + 8 * p : 4.5 - 8 * (p - 0.5)) + noise(i); };
          let pts = [], out = [], n = 0;
          const P = U.canvas(ui.plot, 260, o => {
            const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [0, 400], yr: [-2.4, 5.6], xlabel: 't', ylabel: 'V', xticks: [] });
            U.hline(x, F, 2.5 + st.h / 2, U.C.red, [5, 4], 1.4); U.hline(x, F, 2.5 - st.h / 2, U.C.blue, [5, 4], 1.4);
            U.path(x, F, pts, U.C.ink, 1.8);
            U.path(x, F, out.map((v, i) => [i, v * 1.5 - 2]), U.C.red, 2.2);
            U.text(x, 'u_o', F.X(6), F.Y(-0.2), U.C.red, 'left', 12, 800); U.text(x, 'u_i', F.X(6), F.Y(1.6), U.C.ink, 'left', 12, 800);
          });
          function go() {
            const up = 2.5 + st.h / 2, dn = 2.5 - st.h / 2;
            let y = 0; pts = []; out = []; n = 0;
            for (let i = 0; i <= 400; i++) { const v = vin(i); pts.push([i, v]); const ny = v > up ? 1 : v < dn ? 0 : y; if (ny !== y) n++; y = ny; out.push(y); }
            P.redraw();
            U.stats(ui.stats, [{ l: '回差 ΔU', k: '回差', v: (+st.h).toFixed(1) + ' V' }, { l: '输出跳变次数', v: String(n), cls: n === 2 ? 'ok' : 'hot' }]);
            ui.take.innerHTML = KIT.sub(n === 2 ? $t('上升、下降各翻转一次，噪声被完全挡住。') : $t('翻转次数多于 2：回差还盖不住噪声。'));
          }
          go();
        } },
      { title: '555 内部：两个比较器加一个锁存器', only: 'hard', ui: 'ctls / sch / stats / take',
        how: ['阈值端和触发端接在一起，就是电容电压 u_C（U_{CC} = 9 V）。来回拖动 u_C，看锁存器什么时候改主意。', '手动当那只水桶：把水位拉高拉低，看灯什么时候变。'],
        ana: '两个哨兵各看一条线，记录员只在哨兵喊话时改记录。',
        guess: { q: 'u_C 从 0 升到 5 V（在两个门限之间），输出是？', o: ['高', '低'], a: 0, why: '经过低于 3 V 时已经置位，之后在 3 V 到 6 V 之间保持。' },
        try: [['从 0 慢慢拖到 9 V。', '超过 6 V 时 OUT 变 0。'], ['再慢慢拖回 0。', '要低于 3 V 才变回 1：同样是 5 V，来回两趟输出不同。']],
        why3: ['555', ['门限、比较、记忆、放电开关是常用组合。', '这几样总在一起用。'], ['一颗芯片实现定时和振荡。', '接几个元件就能计时。'], ['闪灯、蜂鸣器小制作。', '工业延时继电器、脉冲发生。']],
        init(ui) {
          const S = Sch(ui.sch, { w: 29, h: 9, alt: '555 内部逻辑', wires: [[[5, 2], [9, 2]], [[5, 6], [7, 6], [7, 3], [9, 3]], [[14, 2], [22, 2]], [[19, 2], [19, 7], [20, 7]], [[25, 7], [26, 7]]],
            parts: [{ id: 'S', k: 'IN', at: [5, 2], l: 'u_C<3V', v: 1, fix: true }, { id: 'R', k: 'IN', at: [5, 6], l: 'u_C>6V', v: 0, fix: true },
              { id: 'L', k: 'BOX', at: [10, 1], w: 3, ff: 'SRL', nc: true }, { id: 'Q', k: 'OUT', at: [22, 2], l: 'OUT' }, { id: 'n', k: 'NOT', at: [20, 7] }, { id: 'D', k: 'OUT', at: [26, 7], l: 'DIS' }] });
          const st = U.controls(ui.ctls, ui.id, [{ k: 'u', label: '电容电压 u_C', min: 0, max: 9, step: 0.1, v: 0, fmt: v => (+v).toFixed(1) + ' V' }], () => go());
          let dir = 0, last = 0;
          function go() {
            const u = st.u, s = u < 3 ? 1 : 0, r = u > 6 ? 1 : 0;
            dir = u > last ? 1 : u < last ? -1 : dir; last = u;
            S.set({ S: s, R: r });
            const q = S.q('Q');
            U.stats(ui.stats, [{ l: '电容电压', v: (+u).toFixed(1) + ' V' }, { l: '低位比较器', v: s ? $t('置位') : $t('不动') }, { l: '高位比较器', v: r ? $t('复位') : $t('不动') }, { l: '输出 OUT', v: String(q), cls: 'hot' }, { l: '放电管', v: q ? $t('截止') : $t('导通') }]);
            ui.take.innerHTML = KIT.sub(s || r ? $t('有一个比较器在发话，锁存器按它说的改。') : $t('两个比较器都不发话：锁存器保持上一次的结果。'));
          }
          go();
        } },
      { title: '多谐振荡器：灯自己一直闪', lite: { ctl: ['b'], stat: ['振荡频率', '高电平时间'] }, ui: 'ctls / plot / stats',
        how: ['充电路径 R_A + R_B，放电路径只有 R_B。拖动三个元件值。', '蓝线是桶里的水位，在两条虚线之间来回跑；红线是灯。拖 R_B：水管越细（电阻越大），灌和放都越慢，闪得越慢。'],
        ana: '进水经过两段管子，放水只经过一段：所以灌得比放得慢。',
        guess: { q: ['只把 C 加大一倍，频率和占空比怎样变？', '想一想：换一个大一倍的电容（桶大一倍），灯会闪得怎样？'], o: ['频率减半，占空比不变', '频率不变，占空比减半', '两个都减半'], a: 0, why: ['两段时间都和 C 成正比。', '灌和放都慢一倍：每秒闪的次数少一半，亮和灭的比例不变。'] },
        try: [['把 C 从 10 µF 改到 1 µF。', '频率变为 10 倍，波形形状不变。'], ['R_A 拖到最小、R_B 拖到最大。', '占空比接近 50 %，但永远不低于它。']],
        why3: ['多谐振荡器', ['没有时钟源时需要自己产生节拍。', '自己打拍子。'], ['频率和占空比由元件决定。', '换零件就换节奏。'], ['转向灯的滴答。', '报警器、简易时钟源。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: 'R_A', min: 1, max: 100, step: 1, v: 10, fmt: v => v + ' kΩ' }, { k: 'b', label: 'R_B', min: 1, max: 100, step: 1, v: 47, fmt: v => v + ' kΩ' }, { k: 'c', label: 'C', min: 0.1, max: 100, step: 0.1, v: 10, fmt: v => (+v).toFixed(1) + ' µF' }], () => go());
          const P = U.canvas(ui.plot, 240, o => {
            /* 软核：横轴用秒、长度固定 3 s，拖电阻时看得见节奏变快变慢；硬核：横轴用周期数 */
            const soft = document.documentElement.dataset.mode === 'soft', per = soft ? (st.a + 2 * st.b) * 1e3 * st.c * 1e-6 * LN2 : 1, N = Math.min(6000, Math.max(600, Math.ceil(72 / per)));
            const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [0, 3], yr: [-0.75, 1.1], xlabel: soft ? 't / s' : 't / T', ylabel: 'u / U_{CC}' });
            const tH = (st.a + st.b) * LN2, tL = st.b * LN2, T = tH + tL, h = tH / T, uc = [], q = [];
            for (let i = 0; i <= N; i++) {
              const t = 3 * i / N, ph = (t / per) % 1, up = ph < h;
              const v = up ? 1 - (2 / 3) * Math.exp(-ph * T / (st.a + st.b)) : (2 / 3) * Math.exp(-(ph - h) * T / st.b);
              uc.push([t, v]); q.push([t, up ? -0.15 : -0.65]);
            }
            U.hline(x, F, 2 / 3, U.C.mut, [4, 4], 1); U.hline(x, F, 1 / 3, U.C.mut, [4, 4], 1);
            U.path(x, F, uc, U.C.blue, 2.4); U.path(x, F, q, U.C.red, 2.2);
            U.text(x, 'u_C', F.X(0.02), F.Y(0.93), U.C.blue, 'left', 12, 800); U.text(x, 'OUT', F.X(0.02), F.Y(-0.02), U.C.red, 'left', 12, 800);
          });
          function go() {
            P.redraw();
            const c = st.c * 1e-6, tH = (st.a + st.b) * 1e3 * c * LN2, tL = st.b * 1e3 * c * LN2;
            U.stats(ui.stats, [{ l: '振荡频率', v: si(1 / (tH + tL), 'Hz'), cls: 'hot' }, { l: '占空比', v: (100 * tH / (tH + tL)).toFixed(1) + ' %' }, { l: '高电平时间', v: si(tH, 's') }, { l: '低电平时间', v: si(tL, 's') }]);
          }
          new MutationObserver(() => P.redraw()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
          go();
        } },
      { title: '单稳态：按一下，亮固定时间', only: 'hard', ui: 'ctls / row / plot / stats',
        how: ['按"触发"给 2 脚一个短低脉冲。输出立刻变高，电容从 0 开始充电，到 2/3 时结束。', '按一下铃开始计时，时间到自动熄灯。'],
        ana: '楼道里的延时开关。',
        guess: { q: 'R = 100 kΩ，C = 100 µF，灯大约亮多久？', o: ['1 秒', '11 秒', '110 秒'], a: 1, why: '1.1 × 100 kΩ × 100 µF = 11 s。' },
        try: [['按触发，看波形走到 2/3。', '到达那一刻输出回 0，电容瞬间放空。'], ['把 R 加倍。', '脉宽也加倍。']],
        why3: ['单稳态', ['需要"固定长度"的脉冲或延时。', '要亮固定的一段时间。'], ['把任意短的触发变成确定宽度的脉冲。', '轻点一下，亮足时间。'], ['感应水龙头、楼道灯。', '脉冲展宽、延时启动、超时检测。']],
        init(ui, api) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: 'R', min: 10, max: 1000, step: 10, v: 100, fmt: v => v + ' kΩ' }, { k: 'c', label: 'C', min: 1, max: 100, step: 1, v: 100, fmt: v => v + ' µF' }], () => go());
          let fired = true, p = 1;                       /* 打开时先放好一次触发的完整波形；再按触发就从头走一遍，p 是走到了几成 */
          ui.row.classList.add('chips'); ui.row.innerHTML = `<button type="button" data-a="t">${$t('触发')}</button><button type="button" data-a="r">${$t('复位')}</button>`;
          const P = U.canvas(ui.plot, 270, o => {
            const x = o.ctx, tau = st.r * 1e3 * st.c * 1e-6, tw = tau * Math.log(3), X = Math.max(tw * 1.6, 1e-3), t0 = X * 0.12;
            const F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [0, X], yr: [-0.95, 1.35], xlabel: 't / s', ylabel: 'u / U_{CC}' });
            const uc = [], q = [], tr = [], n = fired ? Math.round(500 * p) : 500;
            for (let i = 0; i <= n; i++) { const t = X * i / 500, on = fired && t >= t0 && t < t0 + tw; uc.push([t, on ? 1 - Math.exp(-(t - t0) / tau) : 0]); q.push([t, on ? -0.15 : -0.65]); tr.push([t, fired && t >= t0 && t < t0 + X * 0.03 ? 0.85 : 1]); }
            U.hline(x, F, 2 / 3, U.C.mut, [4, 4], 1);
            U.path(x, F, tr, U.C.mut, 1.6); U.path(x, F, uc, U.C.blue, 2.4); U.path(x, F, q, U.C.red, 2.2);
            if (fired && p < 1) { U.dot(x, F, ...uc[n], U.C.blue, 5); U.dot(x, F, ...q[n], U.C.red, 5); }
            U.text(x, $t('触发'), F.X(X * 0.99), F.Y(0.92), U.C.mut, 'right', 12, 800); U.text(x, 'u_C', F.X(X * 0.99), F.Y(0.1), U.C.blue, 'right', 12, 800); U.text(x, 'OUT', F.X(X * 0.99), F.Y(-0.4), U.C.red, 'right', 12, 800);
          });
          function go() {
            P.redraw();
            const tau = st.r * 1e3 * st.c * 1e-6;
            U.stats(ui.stats, [{ l: '时间常数', v: si(tau, 's') }, { l: '脉冲宽度', v: si(tau * Math.log(3), 's'), cls: 'hot' }]);
          }
          ui.row.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b) return; fired = b.dataset.a === 't'; p = App.reduced ? 1 : 0; go(); });
          api.anim(dt => { if (fired && p < 1) { p = Math.min(1, p + dt / 2.5); P.redraw(); } });
          go();
        } },
      { title: 'RC 通式：任意起点到任意终点', adv: true, ui: 'ctls / plot / stats / take',
        how: ['电源 U_{CC}，电容从 U_0 出发趋向 U_{∞}，走到 U_1 要几个时间常数？三个电压都用 U_{CC} 的倍数表示。', '从任意水位灌到任意水位要多久。'],
        ana: '离目标越远，跑得越快；接近目标时越来越慢。',
        guess: { q: '从 0 充到 U_{CC}/2 大约要多少个 τ？', o: ['0.5', '0.69', '1'], a: 1, why: 'ln 2 ≈ 0.693。' },
        try: [['U_0 = 0.33，U_1 = 0.67，U_{∞} = 1。', '约 0.71 τ。门限精确取 1/3 和 2/3 时是 ln 2 ≈ 0.69 τ，即 555 的充电时间。'], ['U_1 拖得接近 U_{∞}。', '时间迅速变长。']],
        why3: ['通式', ['门限和起点会因接法改变。', '换了接法，公式要会自己推。'], ['任何 RC 定时都能算。', '一个式子通吃。'], ['手机充电末段变慢。', '上拉电阻的上升时间、复位电路延时。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: '起点 U_0', min: 0, max: 1, step: 0.01, v: 0.33, fmt: v => (+v).toFixed(2) }, { k: 'b', label: '终点 U_1', min: 0, max: 1, step: 0.01, v: 0.67, fmt: v => (+v).toFixed(2) }, { k: 'e', label: '趋向值 U_{∞}', min: 0, max: 1, step: 0.01, v: 1, fmt: v => (+v).toFixed(2) }], () => go());
          const P = U.canvas(ui.plot, 220, o => {
            const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [0, 5], yr: [0, 1.08], xlabel: 't / τ', ylabel: 'u / U_{CC}' });
            const p = []; for (let t = 0; t <= 5; t += 0.05) p.push([t, st.e + (st.a - st.e) * Math.exp(-t)]);
            U.path(x, F, p, U.C.blue, 2.4); U.hline(x, F, st.b, U.C.red, [5, 4], 1.4);
            const k = (st.e - st.a) / (st.e - st.b);
            if (isFinite(k) && k >= 1 && Math.log(k) <= 5) U.vline(x, F, Math.log(k), U.C.red, [4, 3], 1.4);
          });
          function go() {
            P.redraw();
            const k = (st.e - st.a) / (st.e - st.b), ok = isFinite(k) && k >= 1;
            U.stats(ui.stats, [{ l: '需要的时间', v: ok ? Math.log(k).toFixed(3) + ' τ' : $t('到不了'), cls: ok ? 'hot' : '' }]);
            ui.take.innerHTML = KIT.sub(ok ? $t('t = τ·ln[(U_{∞} − U_0)/(U_{∞} − U_1)]') : $t('终点不在起点和趋向值之间，电压永远走不到那里。'));
          }
          go();
        } }
    ],
    derive: [
      ['① RC 响应：', '由 i = C·du/dt 和 R·i = U_{∞} − u 得一阶方程，解为 <span class="f">u(t) = U_{∞} + (U_0 − U_{∞})·e^{−t/τ}</span>令 u = U_1 解出时间。'],
      ['② 单稳态：', 'U_0 = 0，U_{∞} = U_{CC}，U_1 = 2U_{CC}/3：<span class="f">t_W = τ·ln[1 / (1/3)] = τ·ln 3</span>'],
      ['③ 多谐振荡器：', '充电从 1/3 到 2/3（趋向 U_{CC}）：ln 2；放电从 2/3 到 1/3（趋向 0）：也是 ln 2。两段的电阻不同。<br>为什么与电源无关：门限按电源的比例给，通式里的 U_{CC} 上下约掉。若门限是固定的 2 V 和 4 V，电源从 5 V 换到 9 V，充电时间就从 1.10 τ 缩到 0.34 τ，差 3 倍多。<br>刚上电时电容从 0 充起，第一个高电平是 τ·ln 3，比以后的 τ·ln 2 长 58 %。'],
      ['④ 占空比为什么总大于一半：', '充电电阻 R_A + R_B 大于放电电阻 R_B。在 R_B 上并一只二极管旁路它的充电电流，可近似得到 D = R_A/(R_A + R_B)，能做到小于 50 %。这个式子假设二极管没有压降；U_{CC} = 5 V、管压降 0.7 V 时，充电要 1.00 τ 而不是 0.69 τ，高电平长约 45 %。'],
      ['⑤ 控制端：', '5 脚外加电压 U_V 会把两个门限改为 U_V 和 U_V/2，从而调节频率，可做压控振荡。不用时对地接一只约 10 nF 的电容。']
    ],
    ex: [
      { t: '做一个 1 Hz 左右的闪灯', stem: '用 555 做频率约 1 Hz 的闪灯，取 C = 10 µF，R_A = 10 kΩ。R_B 取多少？',
        fig: el => { SD.table(el, ['量', '数值'], [['f', '≈ 1 Hz'], ['C', '10 µF'], ['R_A', '10 kΩ']]); },
        sol: ['由 f ≈ 1.44/((R_A + 2R_B)·C) 得 R_A + 2R_B = 1.44/(1 × 10 × 10^{−6}) = 144 kΩ。', 'R_B = (144 − 10)/2 = 67 kΩ，取标称值 68 kΩ。', '实际频率 1.44/((10 + 136) kΩ × 10 µF) ≈ 0.99 Hz。', '检验：电解电容误差可达 ±20 %，实测频率会有相应偏差。'] }
    ],
    mis: [['555 的输出占空比可以随便调', ['基本接法里 D 总大于 50 %；要对称或更小需加二极管或后接二分频。', '亮的时间总比灭的长。'], 'hard'],
      ['定时时间和电源电压成正比', ['门限按电源电压的比例设定，时间基本与 U_{CC} 无关。', '电压换了，水位线也跟着换。'], 'hard'],
      ['RC 充到电源电压需要正好一个 τ', ['一个 τ 只到约 63 %，一般认为 5τ 后基本充满。', '一个 τ 只充到六成多，越往后越慢，大约 5 个 τ 才算满。']],
      ['施密特触发器就是普通比较器', ['普通比较器只有一个门限；施密特有两个，输出还取决于从哪边来。', '从下往上和从上往下，门槛不一样。']]],
    flow: [['RC', '电压按指数规律变化', '水慢慢涨'], ['门限', '两个比较点 1/3、2/3', '两条线'], ['记忆', 'SR 锁存器保持', '记着在灌还是放'], ['三种用法', '整形、定时、振荡', '整形、定时、闪烁']],
    refs: {
      cn: '"数字电子技术基础"的脉冲波形的产生和整形：施密特触发器、单稳态触发器、多谐振荡器、555 定时器及其应用。',
      de: '"Digitaltechnik / Elektronik" 的 Kippstufen：Schmitt-Trigger, monostabile und astabile Kippstufe, Timer 555, Tastgrad, RC-Glied。',
      en: '"Electronics / Digital Design" 的 multivibrators and timers：Schmitt trigger, monostable and astable operation of the 555, duty cycle, RC timing。',
      diff: '术语：德语里占空比是 Tastgrad（0…1），另有 Tastverhältnis 一词历史上含义不一，读资料时看它的定义。引脚名 TRIG、THRES、DISCH、CTRL 各地通用。'
    },
    key: [['RC 给出时间，门限给出时刻', 'w2'], ['555 = 两个比较器 + 锁存器 + 放电管', 'w1'], ['亮多久、闪多快，都由 R 和 C 的乘积定', 'w2']],
    sum: 'RC 充放电按指数规律；施密特用两个门限抗噪；单稳态给固定脉宽；多谐振荡器在两门限间往复；555 把这些集成在一起。',
    sumS: '水桶加两条线，就能整形、定时、打拍子。',
    cheat: [['t = τ·ln[(U_{∞}−U_0)/(U_{∞}−U_1)]', 'RC 通式'], ['t_W ≈ 1.1RC', '单稳态'], ['t_H = 0.69(R_A+R_B)C，t_L = 0.69R_B C', '多谐'], ['f ≈ 1.44/((R_A+2R_B)C)', ''], ['D = (R_A+R_B)/(R_A+2R_B)', ''], ['门限 U_{CC}/3、2U_{CC}/3', '5 脚可改变']],
    quiz: [
      { q: '施密特触发器：输入升过 3 V 输出才变高，降过 2 V 才变低。输入从 5 V 降到 2.5 V，输出是？', o: ['保持高', '变低'], a: 0, why: '还没低于 2 V。' },
      { q: '用 555 闪灯，想让它闪得慢一些，可以怎么做？', o: ['换一个更大的电容', '换一个更小的电容', '换一个颜色的灯'], a: 0, why: '桶越大，灌和放都越慢。' },
      { q: 'R = 10 kΩ，C = 100 µF，单稳态脉宽约为？', o: ['1 s', '1.1 s', '11 s'], a: 1, why: '1.1 × 1 s。', hard: true },
      { q: '555 多谐振荡器中只增大 R_A，占空比：', o: ['增大', '减小', '不变'], a: 0, why: '只让高电平时间变长。', hard: true },
      { q: '555 的 4 脚（RESET）接低时，输出：', o: ['高', '低'], a: 1, why: '复位优先。', hard: true }
    ]
  });
})();
