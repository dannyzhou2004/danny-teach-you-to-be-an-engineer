/* 第 10 章习题：永磁同步电机 */
(function () {
  const f = U.f, D = Math.PI / 180, RT3 = Math.sqrt(3);
  Course.chapter({ id: 'ch10', kp: ['PMSM 结构和负载角', 'dq 模型和转矩', '基速和电压极限', '弱磁和电流圆电压圆', '六步换相和 BLDC', 'FOC 链路'] });
  const vec = (r, a, o) => Object.assign({ re: r * Math.cos(a), im: r * Math.sin(a) }, o);
  const baseN = (p, psi, L, I, Ud) => Ud / RT3 / Math.hypot(psi, L / 1000 * I) / p * 30 / Math.PI;

  /* 三相逆变桥接星形绕组，on 为接通的开关 */
  const bridge = (e, upd) => Dfig.sch(e, {
    w: 32, h: 19, min: 10, maxw: 560, color: false, dots: false,
    wires: [[[4, 2], [19, 2]], [[4, 17], [19, 17]], [[9, 6], [9, 13]], [[14, 6], [14, 13]], [[19, 6], [19, 13]], [[9, 7.5], [23, 7.5]], [[14, 9.5], [23, 9.5]], [[19, 11.5], [23, 11.5]], [[28, 7.5], [28, 11.5]]],
    parts: [{ id: 'V', k: 'V', at: [4, 2, 4, 17], l: 'U_d', v: 1, side: -1 },
      ...[9, 14, 19].flatMap((x, i) => [{ id: 'H' + i, k: 'S', at: [x, 2, x, 6], on: false }, { id: 'L' + i, k: 'S', at: [x, 13, x, 17], on: false }]),
      ...[7.5, 9.5, 11.5].map((y, i) => ({ id: 'W' + i, k: 'L', at: [23, y, 28, y] }))],
    notes: [{ at: [29.5, 7.5], t: 'a', cls: 'b' }, { at: [29.5, 9.5], t: 'b', cls: 'b' }, { at: [29.5, 11.5], t: 'c', cls: 'b' }, { id: 'st', at: [24, 3], t: ' ', an: 'middle', cls: 'b' }]
  }, upd);
  /* FOC 信号链方框图 */
  const chain = (el, hiOf) => {
    let s = -1;
    const names = ['电流采样', 'Clarke', 'Park', 'd、q PI', '反 Park', 'SVPWM', '逆变器'];
    const cv = U.canvas(el, w => w < 520 ? 104 : 50, c => {
      const x = c.ctx, C = U.C, two = c.w < 520, per = two ? 4 : 7, bw = c.w / per - 10, hi = hiOf(s);
      names.forEach((t, k) => {
        const cx = (k % per + 0.5) * c.w / per, cy = 25 + Math.floor(k / per) * 54;
        x.save(); x.fillStyle = C.panel; x.strokeStyle = hi.includes(k) ? C.gold : C.line; x.lineWidth = hi.includes(k) ? 4 : 2; x.beginPath(); x.rect(cx - bw / 2, cy - 17, bw, 34); x.fill(); x.stroke(); x.restore();
        Dfig.boxText(x, t, cx, cy, bw - 4, 11);
        if (k % per !== per - 1 && k < names.length - 1) U.arrow(x, cx + bw / 2, cy, cx + bw / 2 + 10, cy, C.mut, 2);
      });
    });
    return { step: i => { s = i; cv.redraw(); } };
  };

  Drill.add('ch10', [
    /* ---------- 基础 ---------- */
    {
      id: 'torque', lv: 1, kp: ['dq 模型和转矩'], t: '要这么大的转矩，需要多少电流',
      vars: { p: [3, 5, 4], psi: [0.15, 0.06, 0.2], M: [20, 6, 50], R: [0.2, 0.5, 0.1] },
      calc: v => { const iq = v.M / (1.5 * v.p * v.psi), I = iq / Math.SQRT2; return { iq, I, P: 3 * I * I * v.R }; },
      stem: v => $t`表贴式永磁同步电机：极对数 ${v.p}，ψ_{PM} = ${v.psi} V·s，每相电阻 ${v.R} Ω。控制器取 i_d = 0。输出 ${v.M} N·m 需要多大的 i_q？相电流有效值和三相铜耗是多少？`,
      fig: (el, v) => Dfig.phasor(el, {
        max: v.iq * 1.35, h: 230, axes: true,
        lg: [['磁铁方向（d 轴）', 'mut'], ['定子电流', 'red', null, 0]],
        list: i => { const L = [vec(v.iq * 1.15, 0, { c: 'mut', l: 'ψ_{PM}', w: 5 })]; if (i >= 0) L.push(vec(v.iq, Math.PI / 2, { c: 'red', w: 4, l: 'i_q' })); return L; }
      }),
      ask: [{ l: 'i_q =', a: v => v.iq, u: 'A' }, { l: 'I_{rms} =', a: v => v.I, u: 'A' }, { l: 'P_{Cu} =', a: v => v.P, u: 'W' },
        { q: '表贴式电机为什么基速以下取 i_d = 0？', o: ['i_d 会让转速下降', '转矩只和 i_q 有关，i_d 只增加铜耗', 'i_d 无法控制'], a: 1, why: ['i_d 不直接决定转速。', 'L_d = L_q 时没有磁阻转矩，单位电流转矩最大（MTPA）就是 i_d = 0。', 'i_d 和 i_q 都能独立控制。'] }
      ],
      hint: ['M = (3/2)·p·ψ_{PM}·i_q。', 'dq 量是幅值不变变换下的峰值。'],
      sol: [
        ['由转矩公式反解', v => $t`<span class="f">i_q = M / (1.5·p·ψ_{PM}) = ${v.M} / (1.5 × ${v.p} × ${v.psi}) = ${f(v.iq, 2)} A</span>`],
        ['换成有效值', v => $t`i_q 是相电流峰值：<span class="f">I = i_q/√2 = ${f(v.I, 2)} A</span>电机铭牌和电流钳读数一般是有效值。`],
        ['铜耗', v => $t`<span class="f">P_{Cu} = 3·I²·R = ${f(v.P, 0)} W</span>`]
      ],
      chk: v => $t`功率形式：(3/2)·i_q²·R = ${f(1.5 * v.iq * v.iq * v.R, 0)} W，和 3I²R 一致。`,
      way: '永磁电机当直流电机看：转矩常数 1.5·p·ψ_PM（按峰值电流）。厂家给的 k_t 常按有效值定义，注意换算。',
      trap: '把峰值和有效值混用，电流差 √2 倍。'
    },
    {
      id: 'angle', lv: 1, kp: ['PMSM 结构和负载角', 'dq 模型和转矩'], t: '同样的电流，方向不同转矩差多少',
      vars: { I: [20, 10, 40], g: [60, 120, 30], p: [4, 3, 2], psi: [0.1, 0.2, 0.15] },
      calc: v => { const id = v.I * Math.cos(v.g * D), iq = v.I * Math.sin(v.g * D), Mm = 1.5 * v.p * v.psi * v.I; return { id, iq, M: 1.5 * v.p * v.psi * iq, r: Math.sin(v.g * D) * 100, Mm }; },
      stem: v => $t`表贴式永磁同步电机（p = ${v.p}，ψ_{PM} = ${v.psi} V·s）。定子电流矢量幅值 ${v.I} A，和转子磁铁方向（d 轴）成 ${v.g}° 电角度。求 i_d、i_q、转矩，以及它占同样电流下最大转矩的百分之几。`,
      fig: (el, v) => Dfig.both(el, e => Dfig.phasor(e, {
        max: v.I * 1.35, h: 220, axes: true, ring: [v.I],
        lg: [['磁铁方向', 'mut'], ['定子电流', 'red'], ['分量', 'blue', [5, 4], 0]],
        list: i => { const a = v.g * D, L = [vec(v.I * 1.2, 0, { c: 'mut', w: 5, l: 'd' }), vec(v.I, a, { c: 'red', w: 4, l: 'i' })]; if (i >= 0) L.push({ re: v.id, im: 0, c: 'blue', dash: [5, 4] }, { re: 0, im: v.iq, from: [v.id, 0], c: 'blue', dash: [5, 4] }); return L; }
      }), e => Dfig.xy(e, {
        xr: [0, 180], yr: [0, v.Mm * 1.2], xl: '电流和磁铁的夹角 / °', yl: 'M / N·m', h: 130, xt: [0, 45, 90, 135, 180], yt: [0, +v.Mm.toFixed(1)],
        tr: [{ f: a => v.Mm * Math.sin(a * D), c: 'red', at: 1 }], vl: [{ x: v.g, c: 'ink', at: 0 }], pt: [{ x: v.g, y: v.M, c: 'gold', at: 1, l: f(v.M, 1), dy: -12 }]
      })),
      ask: [{ l: 'i_d =', a: v => v.id, u: 'A', abs: 0.1 }, { l: 'i_q =', a: v => v.iq, u: 'A' }, { l: 'M =', a: v => v.M, u: 'N·m' }, { l: $t('占最大值') + ' =', a: v => v.r, u: '%' },
        { q: '负载转矩超过电机能给的最大值时，开环拖动的同步电机会：', o: ['像异步电机一样慢一点继续转', '失步：转子跟不上磁场，转矩平均值为零，剧烈振动', '自动增大磁铁磁场'], a: 1, why: ['同步电机没有稳定的转差运行。', '夹角超过 90° 后转矩反而下降。带位置闭环的控制一直把电流放在 q 轴上，就不会失步。', '磁铁磁场固定。'] }
      ],
      hint: ['i_d = I·cos γ，i_q = I·sin γ。', '转矩只由 i_q 决定。'],
      sol: [
        ['分解电流', v => $t`<span class="f">i_d = ${v.I}·cos ${v.g}° = ${f(v.id, 2)} A，　i_q = ${v.I}·sin ${v.g}° = ${f(v.iq, 2)} A</span>${v.id < 0 ? $t('i_d 为负：削弱磁场方向。') : $t('i_d 为正：增强磁场方向。')}`],
        ['转矩', v => $t`<span class="f">M = 1.5·p·ψ_{PM}·i_q = ${f(v.M, 2)} N·m</span>`],
        ['和最大值比', v => $t`90° 时最大 ${f(v.Mm, 1)} N·m：<span class="f">sin ${v.g}° = ${f(v.r, 0)} %</span>`],
        ['负载角', '这个夹角决定转矩。有位置传感器时由控制器给定；直接接电网的同步电机则随负载自动变化，超过极限就失步。']
      ],
      chk: 'γ 和 180° − γ 转矩相同，但一个增磁、一个去磁。',
      way: '永磁同步电机控制的核心：知道磁铁在哪（角度），把电流放在想要的方向上。',
      trap: '把电角度当机械角度。'
    },
    {
      id: 'six', lv: 1, kp: ['六步换相和 BLDC'], t: '六步换相：哪两个开关导通，多久换一次',
      vars: { p: [2, 7, 4], n: [6000, 3000, 1500] },
      calc: v => { const fe = v.p * v.n / 60; return { fe, c: 6 * fe, dt: 1e6 / (6 * fe) }; },
      stem: v => $t`无刷直流电机：极对数 ${v.p}，转速 ${v.n} r/min，三相逆变桥六步换相。求电频率、每秒换相次数和每段持续时间。`,
      fig: (el, v) => bridge(el, (S, i) => {
        const on = [['H0', 'L1'], ['H0', 'L2'], ['H1', 'L2']][Math.max(0, Math.min(2, i))];
        for (const k of [0, 1, 2]) { S.by['H' + k].on = on.includes('H' + k) && i >= 0; S.by['L' + k].on = on.includes('L' + k) && i >= 0; }
        S.note('st', i < 0 ? ' ' : ['a 接 +，b 接 −', 'a 接 +，c 接 −', 'b 接 +，c 接 −'][Math.min(2, i)]);
        S.light(i < 0 ? [] : on.concat(on.map(s => 'W' + s.slice(1)))); S.draw();
      }),
      ask: [{ l: 'f_e =', a: v => v.fe, u: 'Hz' }, { l: $t('换相次数') + ' =', a: v => v.c, u: '1/s' }, { l: $t('每段') + ' =', a: v => v.dt, u: 'µs' },
        { q: '每一段里第三相：', o: ['接到母线中点', '上下管都关断（悬空），无传感器控制正好用它检测反电动势过零', '两个管子都导通'], a: 1, why: ['两电平逆变器没有这个连接。', '两相通电、一相悬空。', '上下管同时导通是直通短路。'] },
        { q: '一个霍尔传感器坏了（输出恒定），现象是：', o: ['转速变高', '有些区间识别错误：抖动、电流大、可能起动不了', '没有影响'], a: 1, why: ['换相错误不会让它更快。', '6 个状态里会出现非法的 000 或 111，应报故障。', '换相完全依赖位置信号。'] }
      ],
      hint: ['一个电周期换相 6 次。'],
      sol: [
        ['电频率', v => $t`<span class="f">f_e = p·n/60 = ${v.p} × ${v.n}/60 = ${f(v.fe, 0)} Hz</span>`],
        ['换相频率', v => $t`每个电周期 6 段：<span class="f">6 × ${f(v.fe, 0)} = ${f(v.c, 0)} 次/s</span>`],
        ['每段时间', v => $t`<span class="f">1/${f(v.c, 0)} = ${f(v.dt, 0)} µs</span>控制器的换相延迟必须远小于这个时间。图里按步骤换了三段，每次只换一个开关。`]
      ],
      chk: '顺序 a+b−、a+c−、b+c−、b+a−、c+a−、c+b−，每步只改变一相。',
      way: '六步 = 每 60° 换一次、两两通电。德国叫 Blockkommutierung。',
      trap: '用机械频率算换相次数，忘了极对数。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'volt', lv: 2, kp: ['dq 模型和转矩', '基速和电压极限'], t: '这个工作点逆变器给得出电压吗',
      vars: { p: [3, 4, 5], psi: [0.15, 0.08, 0.06], L: [3, 0.5, 1], R: [0.2, 0.05, 0.5], iq: [20, 80, 8], n: [4000, 3000, 2400], Ud: [540, 300, 310] },
      calc: v => { const w = v.p * v.n * Math.PI / 30, ud = -w * v.L / 1000 * v.iq, uq = v.R * v.iq + w * v.psi, u = Math.hypot(ud, uq); return { w, ud, uq, u, um: v.Ud / RT3 }; },
      stem: v => $t`永磁同步电机 p = ${v.p}，ψ_{PM} = ${v.psi} V·s，L_d = L_q = ${v.L} mH，R = ${v.R} Ω。稳态 i_d = 0，i_q = ${v.iq} A，转速 ${v.n} r/min，母线 ${v.Ud} V（SVPWM）。求 u_d、u_q、电压幅值和可用上限。`,
      fig: (el, v) => Dfig.phasor(el, {
        max: v.um * 1.2, h: 240, axes: true, ring: [v.um],
        lg: [['电压上限圆', 'mut'], ['u_q', 'gold', null, 1], ['u_d', 'blue', null, 0], ['合成电压', 'red', null, 2]],
        list: i => {
          const L = [];
          if (i >= 0) L.push({ re: v.ud, im: 0, c: 'blue', l: 'u_d' });
          if (i >= 1) L.push({ re: 0, im: v.uq, c: 'gold', l: 'u_q' });
          if (i >= 2) L.push({ re: v.ud, im: v.uq, c: 'red', w: 4 });
          return L;
        }
      }),
      ask: [{ l: 'u_d =', a: v => v.ud, u: 'V' }, { l: 'u_q =', a: v => v.uq, u: 'V' }, { l: '|u| =', a: v => v.u, u: 'V' }, { l: 'U_{max} =', a: v => v.um, u: 'V' }],
      hint: ['ω_{el} = p·2πn/60。', 'u_d = R·i_d − ω·L·i_q；u_q = R·i_q + ω·(L·i_d + ψ_{PM})。'],
      sol: [
        ['电角速度', v => $t`<span class="f">ω_{el} = ${v.p} × 2π × ${v.n}/60 = ${f(v.w, 0)} rad/s</span>`],
        ['d 轴', v => $t`<span class="f">u_d = −ω_{el}·L·i_q = ${f(v.ud, 1)} V</span>这是 q 轴电流在旋转坐标系里耦合到 d 轴的电压。`],
        ['q 轴', v => $t`<span class="f">u_q = R·i_q + ω_{el}·ψ_{PM} = ${f(v.uq, 1)} V</span>主要是反电动势。`],
        ['和上限比', v => $t`<span class="f">|u| = ${f(v.u, 1)} V，　U_{max} = ${v.Ud}/√3 = ${f(v.um, 1)} V</span>${v.u < v.um ? $t('还有余量，这个点可以到达。') : $t('超过上限：必须弱磁或降低转矩。')}`]
      ],
      chk: '高速时 u 主要由 ω·ψ_PM 决定；低速大电流时 R·i 的份额变大。',
      way: '判断工作点可行性：算 |u| 比 U_max，算 |i| 比 I_max，两个都要满足。德国称 Spannungsgrenze 和 Stromgrenze。',
      trap: '把 U_d（母线）直接当 U_max，或者 ω 用机械角速度。'
    },
    {
      id: 'base', lv: 2, kp: ['基速和电压极限', '弱磁和电流圆电压圆'], t: '求基速和包络线',
      vars: { p: [3, 5, 4], psi: [0.12, 0.05, 0.18], L: [2, 0.8, 4], I: [30, 60, 15], Ud: [540, 300, 600] },
      calc: v => { const um = v.Ud / RT3, ps = Math.hypot(v.psi, v.L / 1000 * v.I); return { um, ps, n: baseN(v.p, v.psi, v.L, v.I, v.Ud), M: 1.5 * v.p * v.psi * v.I, P: 1.5 * v.p * v.psi * v.I * baseN(v.p, v.psi, v.L, v.I, v.Ud) * Math.PI / 30 / 1000 }; },
      stem: v => $t`表贴式永磁同步电机：p = ${v.p}，ψ_{PM} = ${v.psi} V·s，L = ${v.L} mH，电流上限 ${v.I} A（峰值），母线 ${v.Ud} V。忽略电阻。求最大转矩、基速和基速时的机械功率。`,
      fig: (el, v) => Dfig.xy(el, {
        xr: [0, v.n * 2.2], yr: [0, v.M * 1.25], xl: 'n / r/min', yl: 'M_{max} / N·m', h: 190, fx: x => String(x), xt: [0, +v.n.toFixed(0), +(v.n * 2).toFixed(0)], yt: [0, +v.M.toFixed(1)],
        lg: [['恒转矩区', 'blue'], ['弱磁区（示意）', 'red', [6, 4], 2]],
        tr: [{ p: [[0, v.M], [v.n, v.M]], c: 'blue', at: 0 }, { f: n => v.M * v.n / n, c: 'red', d: [6, 4], from: v.n, to: v.n * 2.2, at: 2 }], vl: [{ x: v.n, c: 'ink', at: 1 }]
      }),
      ask: [{ l: 'M_{max} =', a: v => v.M, u: 'N·m' }, { l: $t('基速') + ' =', a: v => v.n, u: 'r/min' }, { l: 'P =', a: v => v.P, u: 'kW' }],
      hint: ['基速：|u| = ω_{el}·√(ψ_{PM}² + (L·I)²) = U_d/√3。'],
      sol: [
        ['最大转矩', v => $t`i_d = 0、i_q = I_{max}：<span class="f">M = 1.5·p·ψ_{PM}·I = ${f(v.M, 1)} N·m</span>`],
        ['满电流时的定子磁链', v => $t`<span class="f">|ψ| = √(${v.psi}² + (${v.L}×10⁻³ × ${v.I})²) = ${f(v.ps, 4)} V·s</span>`],
        ['电压用满时的转速', v => $t`<span class="f">ω_{el} = (${v.Ud}/√3)/${f(v.ps, 4)} = ${f(v.um / v.ps, 0)} rad/s，　n = ω_{el}/p × 60/(2π) = ${f(v.n, 0)} r/min</span>`],
        ['功率', v => $t`<span class="f">P = M·ω_m = ${f(v.P, 2)} kW</span>再往上要弱磁，转矩大致按 1/n 下降。`]
      ],
      chk: v => $t`忽略电感会得到 ${f(v.um / v.psi / v.p * 30 / Math.PI, 0)} r/min，偏高：带满载时基速要低一些。`,
      way: '基速由母线电压和磁链决定：电压高、磁链小、极对数少，基速就高。',
      trap: '用空载反电动势算基速后直接当满载基速。'
    },
    {
      id: 'fw', lv: 2, kp: ['弱磁和电流圆电压圆'], t: '超过基速：需要多少负 i_d，断控会怎样',
      vars: { p: [3, 5, 4], psi: [0.12, 0.05, 0.18], L: [2, 0.8, 4], Ud: [540, 300, 600], n: [10000, 7000, 6000], iq: [20, 30, 8] },
      calc: v => { const w = v.p * v.n * Math.PI / 30, um = v.Ud / RT3, L = v.L / 1000, id = (Math.sqrt((um / w) ** 2 - (L * v.iq) ** 2) - v.psi) / L; return { w, um, id, i: Math.hypot(id, v.iq), e: RT3 * w * v.psi, M: 1.5 * v.p * v.psi * v.iq }; },
      stem: v => $t`同类电机：p = ${v.p}，ψ_{PM} = ${v.psi} V·s，L = ${v.L} mH，母线 ${v.Ud} V。要在 ${v.n} r/min 输出 i_q = ${v.iq} A 对应的转矩（忽略 R）。求需要的 i_d、电流幅值，以及此时空载线反电动势的峰值。`,
      fig: (el, v) => {
        const L = v.L / 1000, c = -v.psi / L, r = v.um / v.w / L, Im = Math.max(v.i, v.psi / L * 0.6) * 1.15;
        const circ = (cx, rad) => Array.from({ length: 181 }, (_, k) => [cx + rad * Math.cos(k * 2 * D), rad * Math.sin(k * 2 * D)]);
        return Dfig.xy(el, {
          xr: [Math.min(c - r * 0.2, -Im), Math.max(c + r, Im) * 1.05], yr: [-Im * 0.25, Math.max(Im, r) * 1.1], sq: true, h: 220, xl: 'i_d / A', yl: 'i_q / A', xt: [0], yt: [0],
          lg: [['电流圆', 'mut'], ['电压圆', 'blue', null, 0], ['工作点', 'red', null, 1]],
          tr: [{ p: circ(0, v.i), c: 'mut' }, { p: circ(c, r), c: 'blue', at: 0 }], hl: [{ y: v.iq, c: 'gold', at: 0 }],
          pt: [{ x: c, y: 0, c: 'blue', l: f(c, 0) + ' A', al: 'center', dx: 0, dy: 14, at: 0 }, { x: v.id, y: v.iq, c: 'red', at: 1, r: 6, l: 'i', al: 'right', dx: -8, dy: -10 }],
          ar: [{ x0: 0, y0: 0, x1: v.id, y1: v.iq, c: 'red', at: 1, w: 3 }]
        });
      },
      ask: [{ l: 'i_d =', a: v => v.id, u: 'A' }, { l: '|i| =', a: v => v.i, u: 'A' }, { l: 'Ê_{LL} =', a: v => v.e, u: 'V' },
        { q: '高速弱磁运行时逆变器突然封锁脉冲，会：', o: ['电机自由停车，没有任何风险', '反电动势高于母线电压，经续流二极管整流给母线充电，可能过压损坏', '电流立刻反向变为电动'], a: 1, why: ['反电动势超过母线时就会有电流。', '所以高速永磁驱动要有母线过压保护，例如主动短路（三个下管同时导通）或制动斩波。', '封锁后没有控制。'] }
      ],
      hint: ['电压极限：(ψ_{PM} + L·i_d)² + (L·i_q)² = (U_{max}/ω_{el})²。', '线反电动势峰值 = √3·ω_{el}·ψ_{PM}。'],
      sol: [
        ['允许的磁链', v => $t`<span class="f">ω_{el} = ${f(v.w, 0)} rad/s，　U_{max}/ω_{el} = ${f(v.um, 1)}/${f(v.w, 0)} = ${f(v.um / v.w, 4)} V·s</span>`],
        ['解出 i_d', v => $t`<span class="f">i_d = [√((U_{max}/ω)² − (L·i_q)²) − ψ_{PM}]/L = ${f(v.id, 2)} A</span>负值：抵消一部分磁铁磁链。`],
        ['电流幅值', v => $t`<span class="f">|i| = √(i_d² + i_q²) = ${f(v.i, 2)} A</span>转矩 ${f(v.M, 1)} N·m 和低速时一样，但电流和铜耗更大。`],
        ['失控风险', v => $t`<span class="f">√3·ω_{el}·ψ_{PM} = ${f(v.e, 0)} V</span>${v.e > v.Ud ? $t`大于母线 ${v.Ud} V：一旦封锁，二极管导通向母线充电。` : $t('低于母线电压。')}`]
      ],
      chk: '把 i_d、i_q 代回电压方程，电压幅值应刚好等于上限。',
      way: '画两个圆：电流圆以原点为心，电压圆以 (−ψ/L, 0) 为心、随转速缩小；工作点在两圆重叠区。',
      trap: '弱磁时只看转矩，忘了电流和过压风险。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'foc', lv: 3, kp: ['FOC 链路', 'dq 模型和转矩'], t: '走一遍 FOC 的一个控制周期',
      vars: { ia: [10, -4, 12], ib: [-2, 9, -6], th: [40, 200, 75] },
      calc: v => { const al = v.ia, be = (v.ia + 2 * v.ib) / RT3, c = Math.cos(v.th * D), s = Math.sin(v.th * D); return { al, be, d: al * c + be * s, q: -al * s + be * c }; },
      stem: v => $t`某个控制周期：采到 i_a = ${v.ia} A，i_b = ${v.ib} A，编码器给出电角度 θ = ${v.th}°。按 FOC 的顺序算出 i_α、i_β、i_d、i_q。`,
      fig: (el, v) => Dfig.both(el, e => chain(e, i => i === 0 ? [0, 1] : i === 1 ? [2] : i === 2 ? [3, 4, 5, 6] : []), e => Dfig.phasor(e, {
        max: Math.hypot(v.al, v.be) * 1.4, h: 220, axes: true,
        lg: [['电流矢量', 'red', null, 0], ['d 轴', 'blue', null, 1], ['q 轴', 'gold', null, 1]],
        list: i => { const m = Math.hypot(v.al, v.be), L = []; if (i >= 0) L.push({ re: v.al, im: v.be, c: 'red', w: 4, l: 'i' }); if (i >= 1) L.push(vec(m * 1.2, v.th * D, { c: 'blue', l: 'd' }), vec(m * 1.2, v.th * D + Math.PI / 2, { c: 'gold', l: 'q' })); return L; }
      })),
      ask: [{ l: 'i_α =', a: v => v.al, u: 'A' }, { l: 'i_β =', a: v => v.be, u: 'A' }, { l: 'i_d =', a: v => v.d, u: 'A', abs: 0.08 }, { l: 'i_q =', a: v => v.q, u: 'A', abs: 0.08 },
        { q: '算出 i_d、i_q 之后，下一步是：', o: ['直接给逆变器发 PWM', '和给定比较，两个 PI 输出 u_d、u_q，再反 Park 变换到 αβ，交给 SVPWM', '再做一次 Clarke 变换'], a: 1, why: ['还没有控制量。', '控制在 dq 里做，输出要变回静止坐标系才能调制。', '顺序不对。'] },
        { q: '速度环在这条链里输出什么？', o: ['i_q 的给定值', 'PWM 占空比', '电角度'], a: 0, why: ['级联结构：速度 PI 给出转矩电流给定，内层电流环执行（第 7 章）。', '占空比由 SVPWM 决定。', '角度由传感器给出。'] }
      ],
      hint: ['先 Clarke：i_β = (i_a + 2i_b)/√3。', '再 Park：用电角度。'],
      sol: [
        ['Clarke', v => $t`<span class="f">i_α = ${v.al} A，　i_β = (${v.ia} + 2 × (${v.ib}))/√3 = ${f(v.be, 2)} A</span>`],
        ['Park', v => $t`<span class="f">i_d = i_α·cos ${v.th}° + i_β·sin ${v.th}° = ${f(v.d, 2)} A</span><span class="f">i_q = −i_α·sin ${v.th}° + i_β·cos ${v.th}° = ${f(v.q, 2)} A</span>`],
        ['控制与输出', 'i_d 与给定（通常 0 或弱磁值）、i_q 与速度环给定分别进 PI；加上解耦和反电动势前馈后得 u_d、u_q，反 Park、SVPWM、写比较寄存器。一圈通常 50 到 100 µs。']
      ],
      chk: v => $t`幅值不变：i_d² + i_q² = ${f(v.d * v.d + v.q * v.q, 1)} = i_α² + i_β² = ${f(v.al * v.al + v.be * v.be, 1)}。`,
      way: 'FOC 记住一句话：测三相 → 变到转子坐标系 → 当直流电机控 → 变回去调制。德国称 feldorientierte Regelung。',
      trap: '角度用机械角，或正反变换用了不同时刻的角度而不做延迟补偿。'
    },
    {
      id: 'select', lv: 3, kp: ['基速和电压极限', 'dq 模型和转矩', '弱磁和电流圆电压圆'], t: '按转矩和转速要求选电机',
      vars: { M: [40, 30, 50], n: [4000, 4500, 2500] },
      calc: v => ({ Ma: 1.5 * 4 * 0.12 * 80, na: baseN(4, 0.12, 1.2, 80, 300), Mb: 1.5 * 4 * 0.06 * 120, nb: baseN(4, 0.06, 0.5, 120, 300) }),
      stem: v => $t`母线 300 V 的驱动要求在 ${v.n} r/min 还能输出 ${v.M} N·m（希望不靠弱磁）。两台表贴式电机都是 p = 4：电机 A：ψ_{PM} = 0.12 V·s，L = 1.2 mH，电流上限 80 A；电机 B：ψ_{PM} = 0.06 V·s，L = 0.5 mH，电流上限 120 A。分别求最大转矩和满载基速，并选型。`,
      fig: (el, v) => {
        const Ma = 57.6, Mb = 43.2, na = baseN(4, 0.12, 1.2, 80, 300), nb = baseN(4, 0.06, 0.5, 120, 300);
        return Dfig.xy(el, {
          xr: [0, 6000], yr: [0, 75], xl: 'n / r/min', yl: 'M / N·m', h: 220, xt: [0, 2000, 4000, 6000], yt: [0, 25, 50, 75],
          lg: [['电机 A', 'blue', null, 0], ['电机 B', 'red', null, 1], ['要求点', 'gold']],
          tr: [{ p: [[0, Ma], [na, Ma], [na, 0]], c: 'blue', at: 0 }, { p: [[0, Mb], [nb, Mb], [nb, 0]], c: 'red', at: 1 }],
          pt: [{ x: v.n, y: v.M, c: 'gold', r: 7, l: '要求', dy: -12 }]
        });
      },
      ask: [{ l: 'M_A =', a: v => v.Ma, u: 'N·m' }, { l: 'n_A =', a: v => v.na, u: 'r/min' }, { l: 'M_B =', a: v => v.Mb, u: 'N·m' }, { l: 'n_B =', a: v => v.nb, u: 'r/min' },
        { q: '应选：', o: ['电机 A', '电机 B'], a: v => v.M <= v.Ma && v.n <= v.na ? 0 : 1, why: ['要求点必须在这台电机的恒转矩框内。', '要求点必须在这台电机的恒转矩框内。'] },
        { q: '磁链小的电机 B 能跑得更快，代价是：', o: ['同样转矩需要更大的电流，逆变器和铜耗更大', '效率一定更高', '极对数变少'], a: 0, why: ['转矩常数小，电流就要大。', '取决于工作点，低速大转矩时铜耗更大。', '极对数相同。'] }
      ],
      hint: ['M = 1.5·p·ψ_{PM}·I。', '基速 = (U_d/√3)/√(ψ² + (L·I)²)/p。'],
      sol: [
        ['电机 A', v => $t`<span class="f">M = 1.5 × 4 × 0.12 × 80 = ${f(v.Ma, 1)} N·m，　n = ${f(v.na, 0)} r/min</span>`],
        ['电机 B', v => $t`<span class="f">M = 1.5 × 4 × 0.06 × 120 = ${f(v.Mb, 1)} N·m，　n = ${f(v.nb, 0)} r/min</span>`],
        ['对照要求', v => $t`要求 ${v.M} N·m 于 ${v.n} r/min：${v.M <= v.Ma && v.n <= v.na ? $t('落在 A 的框内（B 的最大转矩不够或没有必要）。') : $t('A 的基速不够，B 的框包含要求点。')}`],
        ['还要核对', '连续转矩（发热，第 5 章）、逆变器电流额定、弱磁后的过压风险、成本。']
      ],
      chk: '图上要求点应落在所选电机的框内。',
      way: '选型先画包络线，看要求点在不在里面，再查热和过载。磁链和母线电压决定转矩与转速的分配。',
      trap: '只比较最大转矩，不看在要求转速下还出不出得来。'
    }
  ]);
})();
