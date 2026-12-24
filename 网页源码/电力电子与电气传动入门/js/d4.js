/* 第 4 章习题：逆变器 */
(function () {
  const f = U.f, RT2 = Math.SQRT2, RT3 = Math.sqrt(3), D = Math.PI / 180;
  Course.chapter({ id: 'ch4', kp: ['开关状态和桥臂', 'SPWM 和调制比', '过调制、载波比和谐波', '空间矢量调制', '死区', '变频器整机结构', '制动能量和母线'] });

  /* 变频器方框图：hi 是高亮的方框，flow 为 -1 时能量反向 */
  const chain = (el, state) => {
    let s = -1;
    const cv = U.canvas(el, w => w < 500 ? 150 : 140, c => {
      const x = c.ctx, C = U.C, W = c.w, names = [['电网', 'grid'], ['整流桥', 'rect'], ['母线电容', 'cap'], ['逆变桥', 'inv'], ['电机', 'motor']], n = 5, bw = Math.min(78, W / n - 10), y = 30;
      const st = state(s), px = k => (k + 0.5) * W / n;
      const box = (cx, cy, name, key) => { const on = (st.hi || []).includes(key); x.save(); x.fillStyle = C.panel; x.strokeStyle = on ? C.gold : C.line; x.lineWidth = on ? 4 : 2; x.beginPath(); x.rect(cx - bw / 2, cy - 17, bw, 34); x.fill(); x.stroke(); x.restore(); Dfig.boxText(x, name, cx, cy, bw - 4, 12); };
      for (let k = 0; k < n - 1; k++) U.arrow(x, px(k) + bw / 2, y, px(k + 1) - bw / 2, y, C.mut, 2);
      names.forEach(([t, k], i) => box(px(i), y, t, k));
      box(px(2), 105, '制动电阻', 'brake');
      U.arrow(x, px(2), y + 17, px(2), 88, st.flow < 0 ? C.red : C.mut, 2);
      if (st.flow) U.arrow(x, st.flow > 0 ? px(0.5) : px(3.6), 66, st.flow > 0 ? px(1.6) : px(2.4), 66, st.flow > 0 ? C.blue : C.red, 4);
      if (st.note) U.text(x, st.note, px(3.4), 108, st.flow < 0 ? C.red : C.blue, 'center', 12, 800);
    });
    return { step: i => { s = i; cv.redraw(); } };
  };
  const hexPts = R => [0, 1, 2, 3, 4, 5, 6].map(k => [R * Math.cos(k * 60 * D), R * Math.sin(k * 60 * D)]);
  const stateName = ['100', '110', '010', '011', '001', '101'];

  Drill.add('ch4', [
    /* ---------- 基础 ---------- */
    {
      id: 'state', lv: 1, kp: ['开关状态和桥臂'], t: '给出开关状态，电机每相上是多少伏',
      vars: { sa: [1, 1, 0], sb: [0, 1, 1], sc: [0, 0, 0], Ud: [560, 540, 300] },
      calc: v => { const u = k => (k ? 0.5 : -0.5) * v.Ud, a = u(v.sa), b = u(v.sb), c = u(v.sc), n = (a + b + c) / 3; return { uab: a - b, ubc: b - c, uan: a - n }; },
      stem: v => $t`两电平逆变器，母线 ${v.Ud} V。某一时刻三个桥臂状态为 (S_a, S_b, S_c) = (${v.sa}, ${v.sb}, ${v.sc})，1 表示该相接正母线。电机绕组星形连接、三相对称。求线电压 u_{ab}、u_{bc} 和 a 相绕组上的电压 u_{an}。`,
      fig: (el, v) => Dfig.both(el, e => {
        e.style.maxWidth = '520px'; e.style.margin = '0 auto';
        const ids = ['H0', 'L0', 'H1', 'L1', 'H2', 'L2'], S = Sch(e, {
          w: 24, h: 17, min: 10, color: false, dots: false,
          wires: [[[5, 2], [19, 2]], [[5, 15], [19, 15]], [[9, 8.5], [10.5, 8.5]], [[14, 8.5], [15.5, 8.5]], [[19, 8.5], [20.5, 8.5]]],
          parts: [{ id: 'V', k: 'V', at: [5, 2, 5, 15], l: 'U_d', txt: v.Ud + ' V', v: v.Ud, side: -1 },
            ...['a', 'b', 'c'].flatMap((p, i) => [{ id: 'H' + i, k: 'S', at: [9 + 5 * i, 2, 9 + 5 * i, 8.5], on: !!v['s' + p] }, { id: 'L' + i, k: 'S', at: [9 + 5 * i, 8.5, 9 + 5 * i, 15], on: !v['s' + p] }])],
          notes: [{ at: [11, 8.3], t: 'a', cls: 'b' }, { at: [16, 8.3], t: 'b', cls: 'b' }, { at: [21, 8.3], t: 'c', cls: 'b' }]
        });
        return { step: i => S.light(i === 0 ? ids.filter(id => S.by[id].on) : []) };
      }, e => {
        const k = stateName.indexOf('' + v.sa + v.sb + v.sc);
        return Dfig.xy(e, {
          xr: [-1, 1], yr: [-1, 1], xt: [], yt: [], sq: true, h: 190, lg: [['这个状态的电压空间矢量', 'red', null, 1]],
          tr: [{ p: hexPts(0.72), c: 'mut' }], ar: [{ x0: 0, y0: 0, x1: 0.72 * Math.cos(k * 60 * D), y1: 0.72 * Math.sin(k * 60 * D), c: 'red', at: 1, w: 3.5 }],
          pt: stateName.map((n, q) => ({ x: 0.72 * Math.cos(q * 60 * D), y: 0.72 * Math.sin(q * 60 * D), c: 'mut', r: 4, l: n, al: 'center', dx: 22 * Math.cos(q * 60 * D), dy: -15 * Math.sin(q * 60 * D) }))
        });
      }),
      ask: [{ l: 'u_{ab} =', a: v => v.uab, u: 'V', abs: 1 }, { l: 'u_{bc} =', a: v => v.ubc, u: 'V', abs: 1 }, { l: 'u_{an} =', a: v => v.uan, u: 'V' }],
      hint: ['先写各桥臂相对母线中点的电压 ±U_d/2。', '对称星形负载：中性点电位 = 三个桥臂电位的平均值。'],
      sol: [
        ['桥臂电位', v => $t`以母线中点为 0：接正母线 +${v.Ud / 2} V，接负母线 −${v.Ud / 2} V。`],
        ['线电压是两个桥臂之差', v => $t`<span class="f">u_{ab} = u_{a0} − u_{b0} = ${f(v.uab, 0)} V，　u_{bc} = ${f(v.ubc, 0)} V</span>线电压只可能取 +U_d、0、−U_d。`],
        ['相电压：减去中性点', v => $t`对称负载下中性点 u_{n0} 是三个桥臂电位的平均：<span class="f">u_{an} = u_{a0} − (u_{a0} + u_{b0} + u_{c0})/3 = ${f(v.uan, 1)} V</span>它只取 0、±U_d/3、±2U_d/3。图里六个有效矢量长度都是 2U_d/3。`]
      ],
      chk: 'u_{ab} + u_{bc} + u_{ca} = 0；三个相电压之和为 0。',
      way: '开关状态 → 桥臂电位 → 减中性点得相电压。8 种状态里 000 和 111 线电压全为 0（零矢量）。',
      trap: '把相电压当成 ±U_d/2。星形电机中性点不接母线中点，相电压有 ±U_d/3 和 ±2U_d/3。'
    },
    {
      id: 'spwm', lv: 1, kp: ['SPWM 和调制比', '过调制、载波比和谐波'], t: '变频器 30 Hz 运行：调制比和谐波在哪',
      vars: { f1: [30, 40, 20], fc: [4, 8, 6], Ud: [560, 540, 650] },
      calc: v => { const U1 = 400 * v.f1 / 50; return { U1, m: U1 / (Math.sqrt(3) / (2 * RT2) * v.Ud), mf: v.fc * 1000 / v.f1, fh: v.fc - 2 * v.f1 / 1000 }; },
      stem: v => $t`额定 400 V / 50 Hz 的电机用变频器按 V/f 比例调到 ${v.f1} Hz，母线 ${v.Ud} V，载波 ${v.fc} kHz，正弦三角波调制。求需要的线电压基波有效值、调制比 m、载波比。第一组明显的谐波在哪个频率附近？`,
      fig: (el, v) => {
        const m = v.m, mf = 15, tri = x => { const p = ((x * mf / 360) % 1 + 1) % 1; return p < 0.5 ? 4 * p - 1 : 3 - 4 * p; }, ref = x => m * Math.sin(x * D);
        const out = x => ref(x) > tri(x) ? 1 : -1;
        return Dfig.wave(el, {
          x: [0, 360], xt: [0, 90, 180, 270, 360], fx: x => x + '°', xl: 'ω_1 t（图中载波比取 15 便于看清）', cur: { per: 8, at: -1 },
          panels: [
            { yr: [-1.25, 1.25], yt: [-1, 0, 1], h: 110, lg: [['三角载波', 'mut'], ['调制波 m·sin', 'red']], tr: [{ f: tri, c: 'mut', w: 1.4, n: 1800 }, { f: ref, c: 'red', dot: true }] },
            { yr: [-1.4, 1.4], yt: [-1, 0, 1], h: 70, lg: [['桥臂输出 u_{a0}（× U_d/2）', 'blue'], ['基波', 'gold', [6, 4], 1]], tr: [{ f: out, c: 'blue', n: 3600 }, { f: ref, c: 'gold', d: [6, 4], at: 1 }] }
          ]
        });
      },
      ask: [{ l: 'U_{L1} =', a: v => v.U1, u: 'V' }, { l: 'm =', a: v => v.m, u: '' }, { l: 'm_f =', a: v => v.mf, u: '' }, { l: $t('第一组谐波约') + ' =', a: v => v.fc, u: 'kHz', tol: 0.02 }],
      hint: ['V/f：电压和频率成比例。', 'U_{L1} ≈ 0.612·m·U_d。'],
      sol: [
        ['需要多大电压', v => $t`<span class="f">U_{L1} = 400 V × ${v.f1}/50 = ${f(v.U1, 0)} V</span>`],
        ['调制比', v => $t`<span class="f">m = U_{L1} / (0.612·U_d) = ${f(v.U1, 0)} / (0.612 × ${v.Ud}) = ${f(v.m, 3)}</span>小于 1，在线性区。`],
        ['载波比', v => $t`<span class="f">m_f = f_c / f_1 = ${v.fc} kHz / ${v.f1} Hz = ${f(v.mf, 0)}</span>国内常记 N = f_c / f_r。`],
        ['谐波在哪', v => $t`SPWM 的谐波集中在载波频率及其倍数附近（边带 f_c ± 2f_1、2f_c ± f_1 …）。第一组在 ${v.fc} kHz 左右，远高于基波 ${v.f1} Hz，电机漏感很容易滤掉，电流接近正弦。`]
      ],
      chk: v => $t`m = ${f(v.m, 2)} 小于 1。f_1 = 50 Hz 时需要 400 V，m = ${f(400 / (0.612 * v.Ud), 2)}：超过 1 就要用空间矢量调制或三次谐波注入。`,
      way: '调制题：先把要的输出线电压换算成 m；载波比决定谐波离基波多远。',
      trap: '把相电压峰值公式和线电压有效值公式混用。线电压有效值 0.612·m·U_d，相电压峰值 m·U_d/2。'
    },
    {
      id: 'codes', lv: 1, kp: ['变频器整机结构', '制动能量和母线'], t: '变频器报警：故障出在哪一级',
      vars: { U: [400, 380, 690] },
      calc: v => ({ Ud: 1.35 * v.U }),
      stem: v => $t`一台接 ${v.U} V 三相电网的变频器驱动风机。先估算直流母线电压（整流平均值 1.35·U_L），再判断三个现场现象。`,
      fig: (el) => chain(el, i => [{}, { hi: ['rect', 'cap'], flow: 1, note: '整流 → 母线' }, { hi: ['cap', 'brake'], flow: -1, note: '减速：能量倒流' }, { hi: ['cap', 'rect'] }, { hi: ['inv', 'motor'] }][i + 1] || {}),
      ask: [
        { l: 'U_d ≈', a: v => v.Ud, u: 'V' },
        { q: '现象 A：大惯量风机快速停车时报"过压（OV）"。原因和对策：', o: ['电网电压偏高；换电抗器', '减速时电机发电，能量回到母线，整流桥送不回电网；加长减速时间或加制动电阻', '母线电容坏了；换电容'], a: 1, why: ['停车时才出现，和电网电压无关。', '二极管整流桥只能单向送电，回馈能量只能存在电容里或烧在制动电阻里。', '电容老化会让纹波变大，但不会只在减速时过压。'] },
        { q: '现象 B：一上电就报"欠压（UV）"，测量母线电压一直很低：', o: ['预充电回路或整流桥、输入缺相有问题', '电机绝缘不良', '制动电阻阻值太大'], a: 0, why: ['母线充不起来：查三相输入、整流桥、预充电阻和旁路接触器。', '电机问题会在运行输出时表现为过流或接地故障。', '制动电阻只在母线过高时接入。'] },
        { q: '现象 C：一启动输出立刻报"过流（OC）"：', o: ['输入缺相', '输出侧短路、接地或 IGBT 损坏，电机堵转，或加速时间太短', '预充接触器没吸合'], a: 1, why: ['缺相常先报欠压或缺相。', '输出有电流时出现过流，要查电机绝缘、电缆、模块和加速时间。', '那样上电阶段就会表现异常。'] }
      ],
      hint: ['想能量路线：电网 → 整流 → 电容 → 逆变 → 电机。', '二极管整流桥能不能把能量送回电网？'],
      sol: [
        ['母线电压', v => $t`<span class="f">U_d ≈ 1.35 × ${v.U} = ${f(v.Ud, 0)} V</span>空载时接近峰值 √2·U_L = ${f(RT2 * v.U, 0)} V。`],
        ['过压：减速时的能量', '电机在惯性带动下转速高于输出频率对应的同步转速时变成发电机，经逆变桥的二极管给母线充电。'],
        ['欠压：母线充不起来', '从进线往母线查：熔断器、三相电压、整流模块、预充回路。'],
        ['过流：查输出侧', '脱开电机再试：仍报警查逆变桥和检测电路，不报警查电缆和电机绝缘，以及负载是否卡死。']
      ],
      chk: '报警出现的时刻（上电、加速、减速）是最好的线索。',
      way: '把变频器当"交–直–交"能量路线：故障发生在哪个阶段，就查那一段。',
      trap: '一报警就复位重试。过流重复上电可能把模块彻底炸掉。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'svm', lv: 2, kp: ['空间矢量调制', '开关状态和桥臂'], t: '算出一个开关周期里各矢量作用多长时间',
      vars: { Ud: [560, 540, 300], u: [280, 250, 150], th: [20, 45, 10], fs: [10, 8, 16] },
      calc: v => { const T = 1000 / v.fs, k = RT3 * v.u / v.Ud; const t1 = T * k * Math.sin((60 - v.th) * D), t2 = T * k * Math.sin(v.th * D); return { T, t1, t2, t0: T - t1 - t2 }; },
      stem: v => $t`SVPWM：母线 ${v.Ud} V，参考矢量长度（相电压峰值）${v.u} V，位于第 1 扇区，与 u_1（100）夹角 ${v.th}°，开关频率 ${v.fs} kHz。求 u_1（100）、u_2（110）和零矢量各作用多久。`,
      fig: (el, v) => {
        const R = 2 * v.Ud / 3, a = v.th * D, ux = v.u * Math.cos(a), uy = v.u * Math.sin(a), d1 = v.t1 / v.T, d2 = v.t2 / v.T;
        return Dfig.xy(el, {
          xr: [-R * 0.12, R * 1.18], yr: [-R * 0.08, R * 1.02], sq: true, h: 240, xt: [], yt: [], lg: [['u*', 'red'], ['分量 (t_1/T)·u_1', 'blue', null, 1], ['(t_2/T)·u_2', 'gold', null, 2], ['线性圆 U_d/√3', 'mut', [6, 4]]],
          tr: [{ p: [[0, 0], [R, 0], [R / 2, R * RT3 / 2], [0, 0]], c: 'mut', w: 1.5 }, { p: Array.from({ length: 61 }, (_, k) => [v.Ud / RT3 * Math.cos(k * D), v.Ud / RT3 * Math.sin(k * D)]), c: 'mut', d: [6, 4], w: 1.5 }],
          ar: [{ x0: 0, y0: 0, x1: ux, y1: uy, c: 'red', w: 3 }, { x0: 0, y0: 0, x1: d1 * R, y1: 0, c: 'blue', at: 1, w: 3 }, { x0: d1 * R, y0: 0, x1: d1 * R + d2 * R / 2, y1: d2 * R * RT3 / 2, c: 'gold', at: 2, w: 3 }],
          pt: [{ x: R, y: 0, c: 'mut', l: '100', al: 'center', dx: 0, dy: -12 }, { x: R / 2, y: R * RT3 / 2, c: 'mut', l: '110', dx: 9 }]
        });
      },
      ask: [{ l: 't_1 =', a: v => v.t1, u: 'µs' }, { l: 't_2 =', a: v => v.t2, u: 'µs' }, { l: 't_0 =', a: v => v.t0, u: 'µs', tol: 0.03 }],
      hint: ['一个周期 T = 1/f_s。', 't_1 = T·(√3|u*|/U_d)·sin(60° − θ)。'],
      sol: [
        ['开关周期', v => $t`<span class="f">T = 1 / f_s = ${f(v.T, 1)} µs</span>`],
        ['有效矢量时间', v => $t`<span class="f">t_1 = T·(√3·${v.u}/${v.Ud})·sin(60° − ${v.th}°) = ${f(v.t1, 1)} µs</span>`],
        ['第二个矢量', v => $t`<span class="f">t_2 = T·(√3·${v.u}/${v.Ud})·sin ${v.th}° = ${f(v.t2, 1)} µs</span>图上两段首尾相接就是 u*。`],
        ['零矢量填满周期', v => $t`<span class="f">t_0 = T − t_1 − t_2 = ${f(v.t0, 1)} µs</span>零矢量 000 和 111 各分一半，可以让开关次数最少、谐波小。`]
      ],
      chk: v => $t`平均电压：(t_1·u_1 + t_2·u_2)/T 的幅值应等于 ${v.u} V。t_0 ≥ 0 说明 |u*| 在线性区（≤ U_d/√3 = ${f(v.Ud / RT3, 0)} V）。`,
      way: 'SVPWM 三步：判扇区 → 用正弦定理分解到两个相邻矢量 → 剩下的时间给零矢量。',
      trap: '角度从 α 轴量了却没减去扇区起点；或者用相电压有效值代 |u*|。'
    },
    {
      id: 'dead', lv: 2, kp: ['死区', 'SPWM 和调制比'], t: '低速时电流波形"台阶"：死区吃掉多少电压',
      vars: { td: [2, 3, 1.5], fs: [8, 10, 16], Ud: [560, 540, 300], f1: [2, 3, 2] },
      calc: v => { const dU = v.td * 1e-6 * v.fs * 1e3 * v.Ud, Uph = 400 * RT2 / RT3 * v.f1 / 50; return { dU, Uph, k: 4 / Math.PI * dU / Uph * 100 }; },
      stem: v => $t`变频器死区 ${v.td} µs，开关频率 ${v.fs} kHz，母线 ${v.Ud} V。400 V/50 Hz 电机按 V/f 在 ${v.f1} Hz 运行。求每个桥臂的平均电压误差；需要的相电压基波峰值；误差的基波（方波基波幅值 4ΔU/π）占它的百分之几。`,
      fig: (el, v) => {
        const r = x => v.Uph * Math.sin(x * D), i = x => Math.sin((x - 30) * D), out = x => r(x) - v.dU * Math.sign(i(x));
        const top = (v.Uph + v.dU) * 1.25;
        return Dfig.wave(el, {
          x: [0, 720], xt: [0, 180, 360, 540, 720], fx: x => x + '°', xl: 'ω_1 t', cur: { per: 9, at: -1 },
          panels: [
            { yr: [-1.3, 1.3], yt: [0], h: 46, lg: [['相电流方向（滞后电压）', 'mut']], tr: [{ f: i, c: 'mut' }] },
            { yr: [-top, top], yt: [0], h: 130, lg: [['给定电压', 'blue'], ['实际平均电压', 'red', null, 0], ['误差', 'gold', null, 1]], tr: [{ f: r, c: 'blue' }, { f: out, c: 'red', at: 0, n: 1440 }, { f: x => -v.dU * Math.sign(i(x)), c: 'gold', at: 1, n: 1440 }] }
          ]
        });
      },
      ask: [{ l: 'ΔU =', a: v => v.dU, u: 'V' }, { l: 'Û_{ph} =', a: v => v.Uph, u: 'V' }, { l: $t('误差占比') + ' =', a: v => v.k, u: '%' },
        { q: '死区补偿应该怎么做？', o: ['给所有占空比加一个固定正值', '按各相电流的方向，把占空比加上或减去 t_d·f_s', '把死区时间设成 0'], a: 1, why: ['误差的符号随电流方向变，固定偏置无法抵消。', '电流正时实际电压偏低，加回来；电流负时相反。电流过零附近最难补。', '没有死区会直通炸管。'] }
      ],
      hint: ['ΔU = t_d·f_s·U_d。', 'V/f 下电压和频率成比例。'],
      sol: [
        ['每周期丢掉的电压', v => $t`每个开关周期有 t_d 时间输出由电流方向决定：<span class="f">ΔU = t_d·f_s·U_d = ${v.td} µs × ${v.fs} kHz × ${v.Ud} V = ${f(v.dU, 2)} V</span>`],
        ['需要的电压', v => $t`<span class="f">Û_{ph} = √2 × 400/√3 × ${v.f1}/50 = ${f(v.Uph, 1)} V</span>`],
        ['误差有多大', v => $t`误差是和电流同相的反向方波，基波幅值 4ΔU/π：<span class="f">4 × ${f(v.dU, 2)} / π / ${f(v.Uph, 1)} = ${f(v.k, 0)} %</span>低速时这个比例很大，电流过零处出现平台、转矩抖动。`],
        ['对策', '死区补偿、缩短死区（用更快的器件）、低速时适当降低开关频率。']
      ],
      chk: v => $t`50 Hz 时需要 ${f(400 * RT2 / RT3, 0)} V，同样的 ΔU 只占百分之几，所以问题只在低速明显。`,
      way: '低速毛病先查死区和定子电阻压降；示波器看相电流过零处有没有"台阶"。',
      trap: '以为死区误差和母线电压无关。'
    },
    {
      id: 'vmax', lv: 2, kp: ['过调制、载波比和谐波', '空间矢量调制'], t: '母线只有这么高，最多能给电机多少电压',
      vars: { Ud: [540, 565, 300] },
      calc: v => ({ U1: Math.sqrt(3) / (2 * RT2) * v.Ud, U2: v.Ud / RT2, U6: Math.sqrt(6) / Math.PI * v.Ud, U5: Math.sqrt(6) / Math.PI * v.Ud / 5 }),
      stem: v => $t`母线 ${v.Ud} V。分别求正弦三角波调制（m = 1）、空间矢量调制线性上限、六拍（方波）运行时的线电压基波有效值。六拍时 5 次谐波线电压有效值是多少？`,
      fig: (el, v) => Dfig.bars(el, {
        max: 0.8 * v.Ud,
        items: [{ l: '正弦三角波 m = 1', v: 0.612 * v.Ud, t: f(0.612 * v.Ud, 0) + ' V', c: 'blue', at: 0 }, { l: '空间矢量线性上限', v: 0.707 * v.Ud, t: f(0.707 * v.Ud, 0) + ' V', c: 'gold', at: 1 }, { l: '六拍（方波）基波', v: 0.78 * v.Ud, t: f(0.78 * v.Ud, 0) + ' V', c: 'red', at: 2 }, { l: '六拍时的 5 次谐波', v: 0.156 * v.Ud, t: f(0.156 * v.Ud, 0) + ' V', c: 'mut', at: 3 }]
      }),
      ask: [{ l: $t('正弦 m=1') + ' =', a: v => v.U1, u: 'V' }, { l: $t('空间矢量') + ' =', a: v => v.U2, u: 'V' }, { l: $t('六拍') + ' =', a: v => v.U6, u: 'V' }, { l: $t('5 次谐波') + ' =', a: v => v.U5, u: 'V' }],
      hint: ['SPWM：0.612·U_d；SVPWM：U_d/√2。', '六拍线电压是宽 120° 的方波，基波有效值 √6/π·U_d。', '方波的 n 次谐波幅值是基波的 1/n。'],
      sol: [
        ['正弦三角波', v => $t`<span class="f">U_{L1} = 0.612 × ${v.Ud} = ${f(v.U1, 1)} V</span>`],
        ['空间矢量', v => $t`<span class="f">U_{L1} = U_d / √2 = ${f(v.U2, 1)} V</span>多 15 %。`],
        ['过调制的尽头：六拍', v => $t`每个桥臂每周期只开关一次：<span class="f">U_{L1} = (√6/π)·U_d = ${f(v.U6, 1)} V</span>电压最高，但没有 PWM 滤波了。`],
        ['代价', v => $t`低次谐波回来了，5 次：<span class="f">U_5 = U_{L1} / 5 = ${f(v.U5, 1)} V</span>频率低、电机漏感滤不掉，引起发热和 6 倍频转矩脉动。`]
      ],
      chk: '三个电压依次增大：0.612 < 0.707 < 0.78 倍 U_d。',
      way: '输出电压不够时的选择：过调制（代价谐波）、提高母线电压、用弱磁（第 10 章），不能凭空变出来。',
      trap: '以为 m > 1 电压会按比例一直上升。超过约 1.27 倍后就饱和在六拍。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'brake', lv: 3, kp: ['制动能量和母线', '变频器整机结构'], t: '快速停车：制动电阻选多大',
      vars: { J: [0.5, 1.2, 0.2], n: [1450, 1450, 2900], t: [2, 3, 0.8], C: [1.0, 2.2, 0.47] },
      calc: v => { const w = v.n * Math.PI / 30, E = 0.5 * v.J * w * w, Ec = 0.5 * v.C / 1000 * (780 * 780 - 540 * 540), Pk = v.J * (w / v.t) * w; return { w, E: E / 1000, Ec, Pk: Pk / 1000, Rmax: 780 * 780 / Pk }; },
      stem: v => $t`400 V 变频器（母线 540 V，电容 ${v.C} mF，制动斩波阈值 780 V）驱动负载，总转动惯量 ${v.J} kg·m²。从 ${v.n} r/min 以恒定减速度在 ${v.t} s 内停住（忽略摩擦和损耗）。求动能、母线电容从 540 V 升到 780 V 能吸收多少能量、制动功率峰值，以及制动电阻最大值。`,
      fig: (el, v) => {
        const w = v.w, T = v.t, E = v.E * 1000;
        const u = x => { const t = x * T, used = w * w * (t / T - (t / T) ** 2 / 2) * v.J; const uu = Math.sqrt(540 * 540 + 2 * used / (v.C / 1000)); return Math.min(uu, 1100); };
        return Dfig.wave(el, {
          x: [0, 1], xt: [0, 0.5, 1], fx: x => (x * T).toFixed(1) + ' s', xl: '减速时间', ph: 80, cur: { per: T * 2, at: -1 },
          panels: [
            { yr: [0, v.n * 1.15], yt: [0, v.n], lg: [['转速 r/min', 'blue']], tr: [{ f: x => v.n * (1 - x), c: 'blue', dot: true }] },
            { yr: [0, 1150], yt: [0, 540, 780], lg: [['母线电压：无制动电阻（超过 1100 V 后截断）', 'red', null, 1], ['有斩波', 'gold', null, 2]], tr: [{ f: u, c: 'red', at: 1, n: 500 }, { f: x => Math.min(u(x), 780), c: 'gold', at: 2, n: 500, dot: true }], hl: [{ y: 780, c: 'mut' }] },
            { yr: [0, v.Pk * 1.3], yt: [0], lg: [['制动功率 kW', 'gold', null, 2]], tr: [{ f: x => v.Pk * (1 - x), c: 'gold', fill: true, at: 2 }], tx: [{ x: 0.02, y: v.Pk * 1.1, t: f(v.Pk, 2) + ' kW', c: 'gold', al: 'left', at: 2 }] }
          ]
        });
      },
      ask: [{ l: 'E =', a: v => v.E, u: 'kJ' }, { l: 'E_C =', a: v => v.Ec, u: 'J' }, { l: 'P_{max} =', a: v => v.Pk, u: 'kW' }, { l: 'R_{max} =', a: v => v.Rmax, u: 'Ω' },
        { q: '斩波管允许的最大电流 20 A，制动电阻的下限应该是：', o: ['U/I = 780/20 = 39 Ω', '540/20 = 27 Ω', '没有下限，越小越好'], a: 0, why: ['斩波时加在电阻上的是阈值电压 780 V。', '斩波工作时母线在 780 V 左右，不是 540 V。', '电阻太小电流超过斩波管额定值，会烧坏。'] }
      ],
      hint: ['动能 ½·J·ω²，ω = 2πn/60。', '恒减速度时制动功率在开始瞬间最大。'],
      sol: [
        ['要处理多少能量', v => $t`<span class="f">ω = 2π·n/60 = ${f(v.w, 1)} rad/s，　E = ½·J·ω² = ${f(v.E, 2)} kJ</span>`],
        ['电容装得下吗', v => $t`<span class="f">E_C = ½·C·(780² − 540²) = ${f(v.Ec, 0)} J</span>只占 ${f(v.Ec / (v.E * 10), 1)} %，不加制动电阻一定过压。`],
        ['峰值功率', v => $t`恒减速时转矩恒定、转速线性下降：<span class="f">P_{max} = J·(ω/t)·ω = ${f(v.Pk, 2)} kW</span>平均功率是它的一半。`],
        ['电阻上限', v => $t`阈值电压下电阻必须能吸收峰值功率：<span class="f">R ≤ U² / P_{max} = 780² / ${f(v.Pk, 2)} kW = ${f(v.Rmax, 1)} Ω</span>实际还要校核电阻的额定功率（按停车周期算平均）和斩波管电流。`]
      ],
      chk: v => $t`平均制动功率 E/t = ${f(v.E / v.t, 2)} kW，是峰值的一半。`,
      way: '制动三件事：能量（选电阻功率）、峰值功率（定电阻上限）、斩波管电流（定电阻下限）。',
      trap: '以为母线电容能吃下刹车能量。一个几 kJ 的负载只有几百 J 能进电容。'
    },
    {
      id: 'carrier', lv: 3, kp: ['过调制、载波比和谐波', '变频器整机结构'], t: '嫌电机啸叫把载波调高，结果变频器过热报警',
      vars: { In: [32, 45, 16], f1: [4, 4, 4], f2: [12, 8, 16], a: [0.8, 0.9, 0.7], b: [0.05, 0.05, 0.04] },
      calc: v => { const I = v.In * (v.a + v.b * v.f1) / (v.a + v.b * v.f2); return { I, rip: v.f1 / v.f2 }; },
      stem: v => $t`变频器额定输出 ${v.In} A（载波 ${v.f1} kHz）。估算模型：每安培输出电流的损耗 = ${v.a} + ${v.b}·f_c（W/A，f_c 单位 kHz），前一项是导通，后一项是开关；散热能力固定。载波提高到 ${v.f2} kHz 后，电流要降到多少？电机电流纹波变成原来的几倍？`,
      fig: (el, v) => Dfig.xy(el, {
        xr: [0, v.f2 * 1.25], yr: [0, v.In * 1.45], xl: 'f_c / kHz', yl: '允许电流 / A', h: 170, lg: [['降额曲线', 'blue'], ['额定点', 'gold'], ['新载波', 'red']],
        tr: [{ f: x => v.In * (v.a + v.b * v.f1) / (v.a + v.b * x), c: 'blue' }], vl: [{ x: v.f2, c: 'red', at: 0 }],
        pt: [{ x: v.f1, y: v.In, c: 'gold', l: v.In + ' A', dy: -12 }, { x: v.f2, y: v.I, c: 'red', l: f(v.I, 1) + ' A', at: 2, al: 'right', dx: -8 }]
      }),
      ask: [{ l: 'I_{max} =', a: v => v.I, u: 'A' }, { l: $t('纹波倍数') + ' =', a: v => v.rip, u: '' },
        { q: '电机啸叫、但负载电流接近额定时，更合理的做法是：', o: ['把载波开到最高，不管温度', '在允许降额内选较高载波，或加输出电抗器/滤波器', '减小加速时间'], a: 1, why: ['会过热跳闸，IGBT 寿命缩短。', '在热裕量内提高载波，或用电抗器滤掉纹波和 du/dt，同时注意长电缆的绝缘应力。', '和啸叫、发热无关。'] }
      ],
      hint: ['损耗 = I × (a + b·f_c)，两种载波下损耗相等。', '纹波和载波频率成反比。'],
      sol: [
        ['散热能力不变', v => $t`<span class="f">I_1·(a + b·f_1) = I_2·(a + b·f_2)</span>`],
        ['求允许电流', v => $t`<span class="f">I_2 = ${v.In} × (${v.a} + ${v.b} × ${v.f1}) / (${v.a} + ${v.b} × ${v.f2}) = ${f(v.I, 1)} A</span>`],
        ['纹波', v => $t`纹波 ∝ 1/f_c：<span class="f">${v.f1} / ${v.f2} = ${f(v.rip, 2)} 倍</span>电流更平，噪声频率更高（超过约 10 kHz 人耳不敏感）。`],
        ['取舍', '载波高：噪声小、电流平滑，但开关损耗大、du/dt 次数多、长电缆上尖峰和漏电流多。按工况折中。']
      ],
      chk: '载波等于额定值时允许电流就是额定电流；载波越高，曲线越低。',
      way: '变频器选型和设置看"降额曲线"：载波、温度、海拔都会让允许电流降低。',
      trap: '只顾听声音调载波，不看降额表。'
    }
  ]);
})();
