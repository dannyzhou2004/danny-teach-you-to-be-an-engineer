/* 第 7 章习题：级联控制 */
(function () {
  const f = U.f, W = n => n * Math.PI / 30;
  Course.chapter({ id: 'ch7', kp: ['级联结构和 PI', '电流环 BO 整定', '转速环 SO 整定', '限幅和积分饱和', '稳态误差', '传感器和编码器测速', '电流采样'] });

  /* 双闭环方框图，hi 为高亮的方框序号 */
  const loops = (el, hiOf) => {
    let s = -1;
    const cv = U.canvas(el, () => 150, c => {
      const x = c.ctx, C = U.C, W0 = c.w, names = ['转速 PI', '限幅', '电流 PI', '变流器', '电机'], n = names.length, bw = Math.min(70, W0 / n - 12), y = 45, px = k => (k + 0.5) * W0 / n, hi = hiOf(s);
      for (let k = 0; k < n - 1; k++) U.arrow(x, px(k) + bw / 2, y, px(k + 1) - bw / 2, y, C.mut, 2);
      names.forEach((t, k) => { x.save(); x.fillStyle = C.panel; x.strokeStyle = hi.includes(k) ? C.gold : C.line; x.lineWidth = hi.includes(k) ? 4 : 2; x.beginPath(); x.rect(px(k) - bw / 2, y - 17, bw, 34); x.fill(); x.stroke(); x.restore(); Dfig.boxText(x, t, px(k), y, bw - 4, 12); });
      const back = (from, to, yy, col, label) => { x.save(); x.strokeStyle = col; x.lineWidth = 2.5; x.beginPath(); x.moveTo(px(from), y + 17); x.lineTo(px(from), yy); x.lineTo(px(to), yy); x.stroke(); x.restore(); U.arrow(x, px(to), yy, px(to), y + 19, col, 2.5); U.text(x, label, (px(from) + px(to)) / 2, yy + 14, col, 'center', 12, 700); };
      back(4, 2, 90, C.red, '电流反馈（内环）'); back(4, 0, 125, C.blue, '转速反馈（外环）');
    });
    return { step: i => { s = i; cv.redraw(); } };
  };
  /* 数值仿真：PI + 电流闭环惯性 + 积分对象。返回采样点 [t/Te, n/给定, i] */
  const sim = (o) => {
    const pts = [], h = o.Te / 100; let i = 0, w = 0, xi = 0, ref = 0;
    for (let k = 0; k <= o.N * 100; k++) {
      ref = o.filter ? ref + (o.wr - ref) / o.Tn * h : o.wr;
      const e = ref - w, raw = o.Kp * (e + xi / o.Tn), u = o.lim ? Math.max(-o.lim, Math.min(o.lim, raw)) : raw;
      if (!(o.anti && raw !== u && e * raw > 0)) xi += e * h;
      i += (u - i) / o.Te * h; w += (o.k * i - (o.ML || 0)) / o.J * h;
      if (k % 10 === 0) pts.push([k / 100, w / o.wr, i]);
    }
    return pts;
  };

  Drill.add('ch7', [
    /* ---------- 基础 ---------- */
    {
      id: 'pi', lv: 1, kp: ['级联结构和 PI', '稳态误差'], t: 'PI 调节器对恒定偏差输出什么',
      vars: { Kp: [2.5, 4, 1.5], Tn: [16, 20, 10], e: [2, 1.5, 3], t: [32, 10, 30] },
      calc: v => ({ u0: v.Kp * v.e, u1: v.Kp * v.e * (1 + v.t / v.Tn), u2: v.Kp * v.e }),
      stem: v => $t`PI 调节器 u = K_p·(e + 1/T_n·∫e dt)，K_p = ${v.Kp}，T_n = ${v.Tn} ms，积分初值为 0。t = 0 起输入偏差恒为 ${v.e}。求刚加上偏差时的输出和 ${v.t} ms 时的输出。若此时偏差突然变为 0，输出是多少（只看比例部分消失后剩下的积分值）？`,
      fig: (el, v) => {
        const T = v.t * 2, u = t => t < v.t ? v.Kp * v.e * (1 + t / v.Tn) : v.Kp * v.e * v.t / v.Tn;
        return Dfig.both(el, e => loops(e, i => i >= 0 ? [0] : []), e => Dfig.wave(e, {
          x: [0, T], xt: [0, v.t, T], fx: x => x + ' ms', xl: 't', cur: { per: 6, at: -1 },
          panels: [
            { yr: [-0.2, v.e * 1.3], yt: [0, v.e], h: 55, lg: [['偏差 e', 'mut']], tr: [{ f: t => t < v.t ? v.e : 0, c: 'mut', n: 600 }] },
            { yr: [0, u(v.t - 0.001) * 1.2], yt: [0, +(v.Kp * v.e).toFixed(1)], h: 120, lg: [['输出 u', 'red']], tr: [{ f: u, c: 'red', dot: true, n: 800 }] }
          ]
        }));
      },
      ask: [{ l: 'u(0+) =', a: v => v.u0, u: '' }, { l: v => $t`u(${v.t} ms) =`, a: v => v.u1, u: '' }, { l: $t('偏差归零后') + ' u =', a: v => v.u1 - v.u0, u: '' },
        { q: '纯 P 调节器带恒定负载时为什么有稳态偏差？', o: ['因为 K_p 是负的', '要输出非零的控制量，就必须有非零的偏差 e = u/K_p', '因为没有滤波'], a: 1, why: ['K_p 是正的。', '带负载需要持续的输出，P 调节器只能靠偏差产生输出；积分项能记住这个输出，偏差就可以回到零。', '滤波影响动态，不决定稳态偏差。'] }
      ],
      hint: ['比例部分立即跳变，积分部分按直线增长。', '经过一个 T_n，积分部分长到和比例部分一样大。'],
      sol: [
        ['开始瞬间只有比例部分', v => $t`<span class="f">u = K_p·e = ${v.Kp} × ${v.e} = ${f(v.u0, 2)}</span>`],
        ['积分线性累积', v => $t`<span class="f">u(t) = K_p·e·(1 + t/T_n) = ${f(v.u0, 2)} × (1 + ${v.t}/${v.Tn}) = ${f(v.u1, 2)}</span>`],
        ['偏差归零', v => $t`比例部分消失，积分保持不变：<span class="f">u = ${f(v.u1 - v.u0, 2)}</span>这就是 PI 能在 e = 0 时仍有输出的原因。`]
      ],
      chk: 'T_n 的含义：积分部分重复一次比例部分所需的时间（德国 Nachstellzeit 就是这个意思）。',
      way: '读 PI 阶跃响应：起点跳变高度 = K_p·e；斜率 = K_p·e/T_n。国内也写成 K_p + K_i/s，K_i = K_p/T_n。',
      trap: '把 T_n 当成积分增益：T_n 越大，积分越弱。'
    },
    {
      id: 'perr', lv: 1, kp: ['稳态误差', '级联结构和 PI'], t: '只用比例控制：转速掉多少',
      vars: { n: [1500, 1000, 3000], dn: [80, 60, 150], K: [9, 24, 14] },
      calc: v => { const n = (v.K * v.n - v.dn) / (1 + v.K); return { nl: n, err: v.n - n, Kr: (v.n + v.dn) / (0.005 * v.n) - 1 }; },
      stem: v => $t`转速闭环只用 P 调节器。给定 ${v.n} r/min，开环放大系数 K = ${v.K}，额定负载造成的开环转速降是 ${v.dn} r/min。模型：n = K·(n_{给} − n) − Δn。求带额定负载时的转速和偏差。偏差要小于给定值的 0.5 %，K 至少多大？`,
      fig: (el, v) => Dfig.xy(el, {
        xr: [0, 1.2], yr: [v.n - (v.n - v.nl) * 1.6, v.n + (v.n - v.nl) * 0.4], xl: '负载转矩 / 额定', yl: 'n / r/min', h: 200, xt: [0, 0.5, 1], fy: x => String(x), yt: [+v.nl.toFixed(0), v.n],
        lg: [['只用 P', 'red'], ['PI', 'blue', null, 2]],
        tr: [{ f: x => (v.K * v.n - v.dn * x) / (1 + v.K), c: 'red', at: 0 }, { f: x => v.n, c: 'blue', at: 2 }],
        vl: [{ x: 1, c: 'mut' }], pt: [{ x: 1, y: v.nl, c: 'red', l: f(v.nl, 1), at: 0, dy: 14, al: 'right', dx: -4 }]
      }),
      ask: [{ l: 'n =', a: v => v.nl, u: 'r/min', tol: 0.002 }, { l: $t('偏差') + ' =', a: v => v.err, u: 'r/min' }, { l: 'K ≥', a: v => v.Kr, u: '' },
        { q: '只靠加大 K 消除偏差，实际会遇到：', o: ['没有任何问题', '回路相位裕度不足而振荡、噪声被放大、输出限幅', '偏差反而变大'], a: 1, why: ['每个实际回路都有延迟。', '增益不能无限加大，所以用积分项在稳态时提供无限大的增益。', '稳定范围内 K 越大偏差越小。'] }
      ],
      hint: ['把 n 解出来：n·(1 + K) = K·n_{给} − Δn。'],
      sol: [
        ['解闭环方程', v => $t`<span class="f">n = (K·n_{给} − Δn)/(1 + K) = (${v.K} × ${v.n} − ${v.dn})/(1 + ${v.K}) = ${f(v.nl, 1)} r/min</span>`],
        ['偏差', v => $t`<span class="f">n_{给} − n = (n_{给} + Δn)/(1 + K) = ${f(v.err, 1)} r/min</span>其中一部分来自给定本身（空载也有），一部分来自负载（Δn/(1 + K)）。`],
        ['要求 0.5 %', v => $t`<span class="f">(${v.n} + ${v.dn})/(1 + K) ≤ ${f(0.005 * v.n, 1)} → K ≥ ${f(v.Kr, 0)}</span>这么大的增益在实际回路里通常会振荡。`],
        ['加积分', 'PI 的积分项让稳态偏差为零，不需要巨大的比例增益。']
      ],
      chk: 'K → ∞ 时偏差 → 0；K = 0 时就是开环。',
      way: '闭环把扰动影响缩小到 1/(1 + K)。国内常写 Δn_{cl} = Δn_{op}/(1 + K)。',
      trap: '把负载降落 Δn/(1 + K) 当成全部偏差，忘了 P 控制连空载也到不了给定值。'
    },
    {
      id: 'enc', lv: 1, kp: ['传感器和编码器测速'], t: '低速抖动：编码器一个采样周期能数到几个脉冲',
      vars: { ppr: [2048, 1000, 2500], n: [30, 12, 24], Ts: [1, 2, 0.5] },
      calc: v => ({ res: 60 / (4 * v.ppr * v.Ts / 1000), cnt: 4 * v.ppr * v.n / 60 * v.Ts / 1000, clk: 60 / (4 * v.ppr * v.n) * 1e6 }),
      stem: v => $t`增量编码器 ${v.ppr} 线，四倍频。速度环周期 ${v.Ts} ms，转速 ${v.n} r/min。用 M 法（数周期内的计数）测速，分辨率是多少？一个周期平均数到几个？改用 T 法（量相邻两个计数边沿的时间，时钟 1 MHz），能量到多少个时钟脉冲？`,
      fig: (el, v) => {
        const T = v.Ts * 2, per = v.Ts / v.cnt, sq = t => (t / per) % 1 < 0.5 ? 1 : 0;
        return Dfig.wave(el, {
          x: [0, T], xt: [0, v.Ts, T], fx: x => x + ' ms', xl: 't', cur: { per: 8, at: -1 },
          panels: [{ yr: [-0.2, 1.5], yt: [0, 1], h: 70, lg: [['计数信号（示意：每个周期算一个计数）', 'blue']], tr: [{ f: sq, c: 'blue', n: 1600 }], vl: [{ x: v.Ts, c: 'red', at: 0 }], tx: [{ x: v.Ts / 2, y: 1.3, t: '采样周期 T_s', c: 'red', al: 'center', at: 0 }] }]
        });
      },
      ask: [{ l: 'Δn =', a: v => v.res, u: 'r/min' }, { l: $t('计数') + ' =', a: v => v.cnt, u: '' }, { l: $t('时钟数') + ' =', a: v => v.clk, u: '' },
        { q: '这个转速下应该用哪种方法？', o: ['M 法', 'T 法', '两种都一样'], a: 1, why: ['只有几个计数，量化误差很大，速度值来回跳。', '时钟脉冲有一百个以上，量化误差在 1 % 以内。', '误差相差几十倍以上。'] }
      ],
      hint: ['M 法分辨率 Δn = 60/(4·PPR·T_s)。'],
      sol: [
        ['每转计数', v => $t`四倍频后每转 <span class="f">4 × ${v.ppr} = ${4 * v.ppr}</span>`],
        ['M 法', v => $t`<span class="f">Δn = 60/(4·PPR·T_s) = ${f(v.res, 2)} r/min，　计数 = ${f(v.cnt, 2)}</span>分辨率相对 ${v.n} r/min 是 ${f(v.res / v.n * 100, 0)} %。`],
        ['T 法', v => $t`两个计数边沿间隔 <span class="f">60/(4·PPR·n) = ${f(v.clk / 1000, 3)} ms → ${f(v.clk, 0)} 个时钟</span>量化误差约 ${f(100 / v.clk, 2)} %。`],
        ['实际做法', '低速量间隔（T 法），高速数个数（M 法），合起来是 M/T 法；德国叫 Periodendauer- 和 Frequenzmessung。']
      ],
      chk: '两种方法的误差一个随转速升高而变小，一个变大。',
      way: '测速问题先算"一个采样周期里有几个计数"。少于几十个就不能只靠 M 法。',
      trap: '忘了四倍频，或者把 ms 当成 s。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'bo', lv: 2, kp: ['电流环 BO 整定'], t: '给一台电机整定电流环',
      vars: { R: [0.5, 2, 0.25], L: [5, 30, 2], Ts: [0.3, 0.5, 0.2] },
      calc: v => ({ Tn: v.L / v.R, Kp: v.L / (2 * v.Ts), Te: 2 * v.Ts, fb: 1000 / (2 * Math.PI * 2 * v.Ts) * Math.SQRT2 }),
      stem: v => $t`直流电机 R_A = ${v.R} Ω，L_A = ${v.L} mH；变流器和电流测量的小时间常数之和 T_σ = ${v.Ts} ms。按模最佳（BO）整定电流环，求 T_n、K_p，以及电流闭环的等效时间常数。`,
      fig: (el, v) => {
        const h = k => t => { const z = Math.SQRT1_2 / Math.sqrt(k), wn = Math.sqrt(k / 2), wd = wn * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * wn * t) * (Math.cos(wd * t) + z * wn / wd * Math.sin(wd * t)); };
        return Dfig.xy(el, {
          xr: [0, 14], yr: [0, 1.4], xl: 't / T_σ', yl: '电流 / 给定', h: 200, xt: [0, 2, 4, 8, 12], yt: [0, 0.5, 1],
          lg: [['BO 整定', 'blue'], ['K_p 加倍', 'red', null, 3], ['一阶近似 2T_σ', 'mut', [6, 4], 2]],
          tr: [{ f: h(1), c: 'blue', at: 0 }, { f: h(2), c: 'red', at: 3 }, { f: t => 1 - Math.exp(-t / 2), c: 'mut', d: [6, 4], at: 2 }],
          hl: [{ y: 1, c: 'mut' }]
        });
      },
      ask: [{ l: 'T_n =', a: v => v.Tn, u: 'ms' }, { l: 'K_p =', a: v => v.Kp, u: 'V/A' }, { l: 'T_{ers} =', a: v => v.Te, u: 'ms' },
        { q: '把 K_p 加到整定值的两倍，电流阶跃会：', o: ['更慢，没有超调', '更快但超调明显增大（约 16 %）', '不变'], a: 1, why: ['增益增大响应不会变慢。', '阻尼从 0.71 降到 0.5，超调由 4.3 % 升到约 16 %。', '闭环极点随增益移动。'] }
      ],
      hint: ['T_n 等于电枢时间常数 L/R。', 'K_p = L/(2T_σ)。'],
      sol: [
        ['用零点抵消电枢的大惯性', v => $t`<span class="f">T_n = T_A = L_A/R_A = ${v.L} mH / ${v.R} Ω = ${f(v.Tn, 2)} ms</span>`],
        ['增益让阻尼为 0.707', v => $t`<span class="f">K_p = L_A/(2T_σ) = ${v.L} / (2 × ${v.Ts}) = ${f(v.Kp, 2)} V/A</span>mH/ms = Ω = V/A。`],
        ['闭环等效', v => $t`<span class="f">T_{ers} ≈ 2T_σ = ${f(v.Te, 2)} ms</span>超调约 4.3 %，这就是给外环用的"电流环模型"。`],
        ['实际中', '参数不准或延迟被低估时超调会变大；先用小增益做堵转阶跃试验，再逐步加大。']
      ],
      chk: 'R 不出现在 K_p 里：电流环速度由 L 和延迟决定。',
      way: '两步口诀：T_n = 大时间常数，K_p = L/(2T_σ)。国内叫典型 I 型系统（KT = 0.5）。',
      trap: 'T_n 取成 T_σ，或者单位 mH 和 ms 混乱。'
    },
    {
      id: 'so', lv: 2, kp: ['转速环 SO 整定'], t: '接着整定转速环',
      vars: { J: [0.08, 0.2, 0.02], k: [1.2, 2, 0.5], Te: [4, 6, 2] },
      calc: v => ({ Tn: 4 * v.Te, Kp: v.J / (2 * v.k * v.Te / 1000) }),
      stem: v => $t`转动惯量 J = ${v.J} kg·m²，kΦ = ${v.k} V·s，电流闭环等效时间常数 T_{ers} = ${v.Te} ms。按对称最佳（SO）整定转速环，求 T_n、K_p（单位 A/(rad/s)），给定滤波的时间常数取多大？`,
      fig: (el, v) => {
        const o = { Te: v.Te / 1000, J: v.J, k: v.k, Kp: v.Kp, Tn: v.Tn / 1000, wr: 1, N: 30 }, a = sim(o), b = sim(Object.assign({ filter: true }, o));
        return Dfig.xy(el, {
          xr: [0, 30], yr: [0, 1.65], xl: 't / T_{ers}', yl: '转速 / 给定', h: 200, xt: [0, 4, 10, 20, 30], yt: [0, 0.5, 1, 1.5],
          lg: [['SO，无给定滤波', 'red'], ['加给定滤波', 'blue', null, 2]],
          tr: [{ p: a.map(q => [q[0], q[1]]), c: 'red', at: 0 }, { p: b.map(q => [q[0], q[1]]), c: 'blue', at: 2 }], hl: [{ y: 1, c: 'mut' }]
        });
      },
      ask: [{ l: 'T_n =', a: v => v.Tn, u: 'ms' }, { l: 'K_p =', a: v => v.Kp, u: 'A/(rad/s)' }, { l: 'T_f =', a: v => v.Tn, u: 'ms' },
        { q: 'SO 整定加给定滤波后，改善的是什么？', o: ['负载扰动的恢复速度', '给定阶跃的超调，从约 43 % 降到约 8 %', '稳态误差'], a: 1, why: ['滤波器只在给定通道，扰动响应不变。', '滤波抵消了 PI 零点的"加力"效果。', '有积分项，稳态误差本来就是零。'] }
      ],
      hint: ['T_n = 4T_{ers}。', 'K_p = J/(2·kΦ·T_{ers})。'],
      sol: [
        ['积分时间常数', v => $t`<span class="f">T_n = 4·T_{ers} = ${v.Tn} ms</span>`],
        ['增益', v => $t`<span class="f">K_p = J/(2·kΦ·T_{ers}) = ${v.J}/(2 × ${v.k} × ${v.Te / 1000}) = ${f(v.Kp, 2)} A/(rad/s)</span>`],
        ['给定滤波', v => $t`<span class="f">T_f = T_n = ${v.Tn} ms</span>`],
        ['为什么这样选', '转速环对象是积分环节，没有大极点可抵消；SO 让开环特性在穿越频率两侧对称，扰动抑制好。国内是典型 II 型系统，h = 4（常用 h = 5）。']
      ],
      chk: '惯量越大，需要的 K_p 越大；电流环越慢（T_{ers} 大），能给的 K_p 越小。',
      way: '顺序固定：先电流环，得到 T_{ers}，再整定转速环。',
      trap: '用 T_σ 代替 T_{ers}（差两倍）。'
    },
    {
      id: 'windup', lv: 2, kp: ['限幅和积分饱和', '级联结构和 PI'], t: '大阶跃：电流顶到限幅，之后冲过头',
      vars: { J: [0.08, 0.2, 0.02], k: [1.2, 2, 0.5], Im: [20, 40, 10], ML: [6, 20, 1], n: [1500, 1000, 3000] },
      calc: v => { const M = v.k * v.Im; return { M, t: v.J * W(v.n) / (M - v.ML) }; },
      stem: v => $t`双闭环系统，J = ${v.J} kg·m²，kΦ = ${v.k} V·s，电流限幅 ${v.Im} A，恒定负载 ${v.ML} N·m。转速给定从 0 阶跃到 ${v.n} r/min。求最大电磁转矩和加速时间（忽略电流建立时间）。`,
      fig: (el, v) => {
        const Te = 0.004, o = { Te, J: v.J, k: v.k, Kp: v.J / (2 * v.k * Te), Tn: 4 * Te, wr: W(v.n), ML: v.ML, lim: v.Im, N: Math.ceil(v.t * 3.4 / Te) };
        const a = sim(o), b = sim(Object.assign({ anti: true }, o)), T = o.N * Te;
        return Dfig.wave(el, {
          x: [0, T], xt: [0, +v.t.toFixed(2), +T.toFixed(2)], fx: x => x + ' s', xl: 't', cur: { per: 8, at: -1 },
          panels: [
            { yr: [0, 2.2], yt: [0, 1, 2], h: 110, lg: [['积分一直累加', 'red', null, 1], ['抗饱和', 'blue', null, 2]], tr: [{ p: a.map(q => [q[0] * Te, q[1]]), c: 'red', at: 1 }, { p: b.map(q => [q[0] * Te, q[1]]), c: 'blue', at: 2 }], hl: [{ y: 1, c: 'mut' }] },
            { yr: [-v.Im * 1.25, v.Im * 1.25], yt: [-v.Im, 0, v.Im], h: 90, lg: [['电流（抗饱和）/ A', 'gold', null, 0]], tr: [{ p: b.map(q => [q[0] * Te, q[2]]), c: 'gold', at: 0 }] }
          ]
        });
      },
      ask: [{ l: 'M_{max} =', a: v => v.M, u: 'N·m' }, { l: 't =', a: v => v.t, u: 's' },
        { q: '红色曲线超调特别大，原因是：', o: ['限幅期间偏差一直很大，积分项越积越多，到达给定后要靠反向偏差才能"放掉"', '电流限幅设得太低', '编码器分辨率不够'], a: 0, why: ['这就是积分饱和（windup），国内叫退饱和超调。', '限幅低只会加速慢。', '与分辨率无关。'] },
        { q: '常用的解决办法：', o: ['去掉积分项', '输出限幅时停止积分（或反算积分值）', '把限幅取消'], a: 1, why: ['稳态误差又回来了。', '即抗饱和（anti-windup），几乎所有驱动器都有。', '限幅保护变流器和电机，不能取消。'] }
      ],
      hint: ['限幅期间相当于恒转矩加速。'],
      sol: [
        ['限幅决定最大转矩', v => $t`<span class="f">M_{max} = kΦ·I_{max} = ${v.k} × ${v.Im} = ${f(v.M, 1)} N·m</span>`],
        ['恒流加速', v => $t`<span class="f">t = J·Δω/(M_{max} − M_L) = ${v.J} × ${f(W(v.n), 1)}/(${f(v.M, 1)} − ${v.ML}) = ${f(v.t, 3)} s</span>`],
        ['这段时间里控制器在做什么', '转速调节器输出顶在限幅上，回路实际上是开环的；积分项如果继续累加，就会超过实际需要很多。'],
        ['对策', '限幅时冻结积分或反算；大行程时也可以给转速给定加斜坡（Hochlaufgeber），让回路一直工作在线性区。']
      ],
      chk: '起动过程：电流先顶到限幅，转速直线上升，接近给定时电流退回负载值。',
      way: '波形里电流是一个平台、转速是斜线，就是限幅加速；平台结束时的超调看抗饱和做得好不好。',
      trap: '用线性系统的超调公式预测大阶跃的超调。'
    },
    {
      id: 'sample', lv: 2, kp: ['电流采样'], t: '电流在什么时刻采样才是平均值',
      vars: { Ud: [48, 300, 24], L: [0.2, 4, 0.1], fs: [20, 10, 20], D: [0.4, 0.5, 0.25], I: [10, 8, 5], Rs: [5, 10, 10] },
      calc: v => { const dI = v.Ud * v.D * (1 - v.D) / (v.L / 1000 * v.fs * 1000); return { dI, hi: v.I + dI / 2, err: dI / 2 / v.I * 100, us: v.I * v.Rs, P: v.I * v.I * v.Rs / 1000 }; },
      stem: v => $t`降压斩波驱动直流电机：母线 ${v.Ud} V，电枢电感 ${v.L} mH，开关频率 ${v.fs} kHz，占空比 ${v.D}，平均电流 ${v.I} A。求纹波峰峰值；若恰好在开关管关断瞬间采样，读数偏差百分之几；${v.Rs} mΩ 分流电阻串在电机线上时，平均电流对应的电压是多少 mV，损耗约多少 W？`,
      fig: (el, v) => Dfig.both(el, e => Dfig.sch(e, {
        w: 26, h: 14, min: 10, maxw: 520, color: false, dots: false,
        wires: [[[10, 2], [12, 2]], [[4, 12], [22, 12]]],
        parts: [{ id: 'V', k: 'V', at: [4, 2, 4, 12], l: 'U_d', txt: v.Ud + ' V', v: v.Ud, side: -1 }, { id: 'S', k: 'S', at: [4, 2, 10, 2], l: 'S', on: true }, { id: 'D', k: 'D', at: [12, 12, 12, 2], l: 'D' },
          { id: 'L', k: 'L', at: [12, 2, 17, 2], l: 'L_A', txt: v.L + ' mH' }, { id: 'Rs', k: 'R', at: [17, 2, 22, 2], l: 'R_{sh}', txt: v.Rs + ' mΩ' }, { id: 'E', k: 'V', at: [22, 2, 22, 12], l: 'E', v: 1 }]
      }, (S, i) => { S.by.S.on = i !== 1; S.light(i === 0 ? ['L'] : i === 1 ? ['D'] : i === 2 ? ['Rs'] : []); S.draw(); }), e => {
        const D = v.D, i = x => { const p = ((x + D / 2) % 1 + 1) % 1; return p < D ? v.I - v.dI / 2 + v.dI * p / D : v.I + v.dI / 2 - v.dI * (p - D) / (1 - D); };
        return Dfig.wave(e, {
          x: [0, 2], xt: [0, 1, 2], fx: x => x + ' T', xl: '中心对齐 PWM', cur: { per: 7, at: -1 },
          panels: [
            { yr: [-0.2, 1.3], yt: [0, 1], h: 45, lg: [['开关信号', 'mut']], tr: [{ f: x => { const p = ((x + D / 2) % 1 + 1) % 1; return p < D ? 1 : 0; }, c: 'mut', n: 1600 }] },
            { yr: [v.I - v.dI, v.I + v.dI], yt: [v.I], h: 110, lg: [['电流 / A', 'red'], ['中点采样', 'blue', null, 0], ['关断瞬间采样', 'gold', null, 1]], tr: [{ f: i, c: 'red', n: 1600 }], hl: [{ y: v.I, c: 'mut' }], pt: [{ x: 1, y: v.I, c: 'blue', at: 0, r: 6 }, { x: 1 + D / 2, y: v.hi, c: 'gold', at: 1, r: 6, l: f(v.hi, 2) + ' A' }] }
          ]
        });
      }),
      ask: [{ l: 'ΔI =', a: v => v.dI, u: 'A' }, { l: $t('偏差') + ' =', a: v => v.err, u: '%' }, { l: 'U_{sh} =', a: v => v.us, u: 'mV' }, { l: 'P_{sh} =', a: v => v.P, u: 'W', tol: 0.05 },
        { q: '中心对齐 PWM 下最合适的采样时刻：', o: ['导通区间或关断区间的中点', '任意时刻，多采几次就行', '每个开关边沿处'], a: 0, why: ['电流线性升降，区间中点的值正好等于平均值，而且离开关噪声最远。', '不同步的采样会带来低频拍频误差。', '边沿处是最大或最小值，还叠加开关振铃。'] }
      ],
      hint: ['降压电路纹波 ΔI = U_d·D(1−D)/(L·f_s)。', '关断瞬间电流在峰值。'],
      sol: [
        ['纹波', v => $t`<span class="f">ΔI = U_d·D·(1 − D)/(L·f_s) = ${v.Ud} × ${v.D} × ${f(1 - v.D, 2)} / (${v.L} mH × ${v.fs} kHz) = ${f(v.dI, 2)} A</span>`],
        ['峰值采样的偏差', v => $t`<span class="f">(ΔI/2)/I = ${f(v.dI / 2, 2)}/${v.I} = ${f(v.err, 1)} %</span>`],
        ['分流电阻', v => $t`<span class="f">U = I·R = ${v.us} mV，　P ≈ I²·R = ${f(v.P, 2)} W</span>信号只有几十毫伏，要用差分放大并远离开关噪声。纹波使有效值略大于平均值，损耗略大。`],
        ['同步采样', 'PWM 定时器在计数器顶点或底点触发 ADC。']
      ],
      chk: '图里蓝点落在平均线上，金点在峰值。',
      way: '采样三问：量什么（平均值）、什么时候（中点）、用什么（分流电阻、霍尔、隔离放大器）。',
      trap: '以为多采样取平均就可以不同步。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'inertia', lv: 3, kp: ['转速环 SO 整定', '传感器和编码器测速'], t: '现场没有惯量数据：先测再整定',
      vars: { I: [10, 20, 5], k: [1.2, 2, 0.5], n1: [0, 0, 200], n2: [900, 600, 2200], dt: [0.2, 0.25, 0.3], ML: [2, 6, 0.4], Te: [4, 6, 2] },
      calc: v => { const a = W(v.n2 - v.n1) / v.dt, J = (v.k * v.I - v.ML) / a; return { a, J, Kp: J / (2 * v.k * v.Te / 1000), Tn: 4 * v.Te }; },
      stem: v => $t`调试时给电流环恒定给定 ${v.I} A（kΦ = ${v.k} V·s），示波器上转速在 ${v.dt} s 内从 ${v.n1} 直线升到 ${v.n2} r/min。此前匀速运行时测得摩擦负载约 ${v.ML} N·m。估算总转动惯量，再按 SO 给出转速环参数（T_{ers} = ${v.Te} ms）。`,
      fig: (el, v) => {
        const T = v.dt * 1.5, t0 = v.dt * 0.25, n = t => t < t0 ? v.n1 : t < t0 + v.dt ? v.n1 + (v.n2 - v.n1) * (t - t0) / v.dt : v.n2;
        return Dfig.wave(el, {
          x: [0, T], xt: [0, +t0.toFixed(3), +(t0 + v.dt).toFixed(3)], fx: x => x + ' s', xl: 't', cur: { per: 6, at: -1 },
          panels: [
            { yr: [0, v.n2 * 1.15], yt: [v.n1, v.n2], h: 100, lg: [['转速 r/min', 'blue']], tr: [{ f: n, c: 'blue', dot: true, n: 800 }] },
            { yr: [0, v.I * 1.4], yt: [0, v.I], h: 60, lg: [['电流 / A', 'gold']], tr: [{ f: t => t < t0 ? v.ML / v.k : t < t0 + v.dt ? v.I : v.ML / v.k, c: 'gold', n: 800 }] }
          ]
        });
      },
      ask: [{ l: 'dω/dt =', a: v => v.a, u: 'rad/s²' }, { l: 'J =', a: v => v.J, u: 'kg·m²' }, { l: 'K_p =', a: v => v.Kp, u: 'A/(rad/s)' }, { l: 'T_n =', a: v => v.Tn, u: 'ms' },
        { q: '如果忽略摩擦转矩，算出的 J 会：', o: ['偏大，K_p 偏大', '偏小，K_p 偏小', '不受影响'], a: 0, why: ['把全部转矩都当成加速转矩，除出来的 J 偏大，整定出的增益偏高，裕量变小。', '方向反了。', '摩擦占了一部分转矩。'] }
      ],
      hint: ['J·dω/dt = kΦ·I − M_L。'],
      sol: [
        ['读斜率', v => $t`<span class="f">dω/dt = 2π × (${v.n2} − ${v.n1})/60/${v.dt} = ${f(v.a, 0)} rad/s²</span>`],
        ['运动方程反推惯量', v => $t`<span class="f">J = (kΦ·I − M_L)/(dω/dt) = (${f(v.k * v.I, 1)} − ${v.ML})/${f(v.a, 0)} = ${f(v.J, 4)} kg·m²</span>`],
        ['整定', v => $t`<span class="f">K_p = J/(2kΦ·T_{ers}) = ${f(v.Kp, 2)} A/(rad/s)，　T_n = 4T_{ers} = ${v.Tn} ms</span>`],
        ['稳妥做法', '先用计算值的一半试运行，加给定斜坡，观察阶跃和突加负载的响应再加大。很多驱动器的"自整定"就是自动做这几步。']
      ],
      chk: '反过来代入：这个 J 在给定电流下应当正好得到示波器上的斜率。',
      way: '参数未知时做一个简单的试验：恒转矩加速读斜率得 J，堵转阶跃看电流上升得 L/R。',
      trap: '斜率用 r/min 每秒直接代入。'
    },
    {
      id: 'tune', lv: 3, kp: ['级联结构和 PI', '限幅和积分饱和', '电流环 BO 整定', '传感器和编码器测速'], t: '调试现场：看波形找毛病',
      stem: '一台直流伺服在调试。根据三段示波器记录（自上而下）和现场现象，判断原因。',
      fig: (el) => {
        const A = t => { const z = 0.12, wn = 3; const wd = wn * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * wn * t) * (Math.cos(wd * t) + z * wn / wd * Math.sin(wd * t)); };
        const B = t => t < 2 ? 1 : 1 - 0.35 * Math.exp(-(t - 2) / 5);
        const C = t => 0.3 + 0.22 * (Math.floor(t * 3.3) % 2 ? 1 : -1) * (Math.floor(t * 1.7) % 3 ? 1 : 0.3);
        return Dfig.wave(el, {
          x: [0, 10], xt: [0, 2, 10], xl: 't（各段时间比例不同）', cur: { per: 8, at: -1 },
          panels: [
            { yr: [0, 1.9], yt: [1], h: 62, lg: [['① 电流阶跃', 'red']], tr: [{ f: A, c: 'red', n: 800 }], hl: [{ y: 1, c: 'mut' }] },
            { yr: [0.5, 1.15], yt: [1], h: 62, lg: [['② 突加负载后的转速', 'blue']], tr: [{ f: B, c: 'blue', n: 800 }], hl: [{ y: 1, c: 'mut' }] },
            { yr: [0, 0.6], yt: [0], h: 62, lg: [['③ 极低速时的转速反馈', 'gold']], tr: [{ f: C, c: 'gold', n: 1600 }] }
          ]
        });
      },
      ask: [
        { q: '① 电流阶跃大幅振荡：', o: ['电流环 K_p 过大（或实际延迟比整定时假设的大）', 'T_n 过大', '负载惯量太大'], a: 0, why: ['阻尼不足；降低 K_p 或重新核对 T_σ。', 'T_n 过大使响应拖尾，不是高频振荡。', '电流环几乎与机械惯量无关。'] },
        { q: '② 突加负载后转速掉下去、很久才回来：', o: ['积分太弱（T_n 过大）', '电流限幅太高', '编码器线数太高'], a: 0, why: ['恢复靠积分项补偿负载转矩，T_n 越大恢复越慢。', '限幅高不会让恢复变慢。', '与恢复速度无关。'] },
        { q: '③ 极低速时反馈一跳一跳、电机嗡嗡响：', o: ['电网谐波', 'M 法量化：一个周期只有零点几个计数', '电流环太慢'], a: 1, why: ['转速反馈来自编码器。', '速度值在 0 和一个量化单位之间跳，被 K_p 放大成电流噪声；改用 M/T 法、加长测速周期或用观测器。', '量化发生在测量端。'] },
        { q: '调试顺序应当是：', o: ['先转速环，后电流环', '先电流环，再转速环，最后位置环（如果有）', '两个环同时调'], a: 1, why: ['外环依赖内环。', '从内向外，每一层把里面当成一个简单环节。', '无法判断问题出在哪一环。'] }
      ],
      hint: ['振荡 → 增益或延迟；恢复慢 → 积分；一跳一跳 → 量化。'],
      sol: [
        ['① 阻尼不足', '超调远大于 4 % 并反复振荡，说明开环增益乘延迟超过了设计值。'],
        ['② 积分时间常数', '比例部分只能顶住一部分负载，剩下靠积分慢慢补齐；把 T_n 减小到 SO 的值。'],
        ['③ 测速量化', '这不是控制器参数的问题，是测量分辨率的问题。'],
        ['通法', '先确认测量是对的（零漂、方向、量化），再调内环，再调外环。']
      ],
      chk: '每改一个参数只看它对应的那个现象是否改善。',
      way: '按"测量 → 内环 → 外环"的顺序排查；波形形状指向原因。',
      trap: '看到振荡就只调转速环，实际是电流环的问题。'
    }
  ]);
})();
