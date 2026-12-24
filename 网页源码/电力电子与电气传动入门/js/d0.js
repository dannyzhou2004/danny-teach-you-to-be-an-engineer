/* 第 0 章习题：全局图与前置复习 */
(function () {
  const f = U.f, RT2 = Math.SQRT2, RT3 = Math.sqrt(3);
  const neg = (x, d) => f(x, d).replace('-', '−');

  Course.chapter({ id: 'ch0', kp: ['用开关调电压', '电感电流和续流二极管', 'RL 时间常数和纹波', '平均值与有效值', '三相电'] });

  /* 续流电路：电源、开关、二极管、线圈（R 串 L） */
  const narrow = el => { el.style.maxWidth = '560px'; el.style.margin = '0 auto'; return el; };
  const coil = (el, v, zener) => Sch(narrow(el), {
    w: 22, h: 13, min: 12, color: false,
    wires: [[[3, 2], [5, 2]], [[10, 2], [15, 2]], [[3, 11], [15, 11]]],
    parts: [{ id: 'V', k: 'V', at: [3, 2, 3, 11], l: 'U', txt: v.U + ' V', v: v.U, side: -1 }, { id: 'S', k: 'S', at: [5, 2, 10, 2], l: 'S', on: true, fix: true },
      zener ? { id: 'D', k: 'D', at: [11, 11, 11, 6.5], l: 'D', side: -1 } : { id: 'D', k: 'D', at: [11, 11, 11, 2], l: 'D', side: -1 },
      ...(zener ? [{ id: 'Z', k: 'ZD', at: [11, 2, 11, 6.5], l: 'Z', side: -1 }] : []),
      { id: 'R', k: 'R', at: [15, 2, 15, 6.5], l: 'R', txt: v.R + ' Ω', v: v.R }, { id: 'L', k: 'L', at: [15, 6.5, 15, 11], l: 'L', txt: v.L + ' H', v: v.L }],
    notes: [{ at: [19.2, 6.5], t: '线圈', an: 'start', cls: 'b' }]
  });
  const flow = (S, I, on) => {
    if (S.by.S.on !== on) { S.by.S.on = on; S.draw(); }
    S.show({ I: { V: on ? -I : 0, S: on ? I : 0, D: on ? 0 : I, Z: on ? 0 : -I, R: I, L: I } });
  };

  Drill.add('ch0', [
    /* ---------- 基础 ---------- */
    {
      id: 'rms', lv: 1, kp: ['平均值与有效值'], t: '正负两段的方波：平均值、有效值、发热',
      vars: { U1: [12, 24, 20], U2: [4, 6, 10], D: [0.5, 0.25, 0.6], R: [10, 20, 8] },
      calc: v => { const Um = v.D * v.U1 - (1 - v.D) * v.U2, Ur = Math.sqrt(v.D * v.U1 * v.U1 + (1 - v.D) * v.U2 * v.U2); return { Um, Ur, P: Ur * Ur / v.R }; },
      stem: v => $t`一个周期性方波电压：在周期的前 ${v.D * 100} % 时间里是 +${v.U1} V，其余时间是 −${v.U2} V。把它加在 ${v.R} Ω 的电阻上。求平均值、有效值和电阻的平均发热功率。`,
      fig: (el, v) => Dfig.wave(el, {
        x: [0, 2], xl: 't / T', xt: [0, 0.5, 1, 1.5, 2], cur: { per: 6, at: 0 },
        panels: [
          { yr: [-v.U2 * 1.6, v.U1 * 1.25], yt: [-v.U2, 0, v.U1], lg: [['u / V', 'blue'], ['平均值', 'red', [6, 4], 0]], tr: [{ f: x => (x % 1) < v.D ? v.U1 : -v.U2, c: 'blue', dot: true }], hl: [{ y: v.Um, c: 'red', at: 0 }] },
          { yr: [0, v.U1 * v.U1 * 1.25], yt: [0, v.U2 * v.U2, v.U1 * v.U1], lg: [['u² / V²', 'gold', null, 1], ['u² 的平均值', 'red', [6, 4], 1]], tr: [{ f: x => (x % 1) < v.D ? v.U1 * v.U1 : v.U2 * v.U2, c: 'gold', fill: true, at: 1 }], hl: [{ y: v.Ur * v.Ur, c: 'red', at: 1 }] }
        ]
      }),
      ask: [{ l: $t('平均值') + ' =', a: v => v.Um, u: 'V' }, { l: 'U_{rms} =', a: v => v.Ur, u: 'V' }, { l: 'P =', a: v => v.P, u: 'W' }],
      hint: ['平均值是一个周期里的"净面积"除以周期，负的那段要带负号。', '有效值：先平方，再平均，最后开方。平方以后负号就没有了。'],
      sol: [
        ['平均值：正负面积相抵', v => $t`两段面积分别是 +${v.U1} V × ${v.D}T 和 −${v.U2} V × ${f(1 - v.D, 2)}T，加起来除以 T：<span class="f">Ū = D·U_1 − (1 − D)·U_2 = ${v.D} × ${v.U1} − ${f(1 - v.D, 2)} × ${v.U2} = ${neg(v.Um, 2)} V</span>`],
        ['有效值：先平方再平均', v => $t`电阻发热和 u² 成正比，所以要平均的是 u²（图下半部分），平方后负电压同样发热：<span class="f">U_{rms} = √(D·U_1² + (1 − D)·U_2²) = √(${v.D} × ${v.U1}² + ${f(1 - v.D, 2)} × ${v.U2}²) = ${f(v.Ur, 2)} V</span>`],
        ['功率用有效值算', v => $t`<span class="f">P = U_{rms}² / R = ${f(v.Ur * v.Ur, 1)} / ${v.R} = ${f(v.P, 2)} W</span>如果错用平均值，会算成 ${f(v.Um * v.Um / v.R, 2)} W，差得很远。`]
      ],
      chk: '有效值一定不小于平均值的绝对值，也不会超过波形的最大绝对值。不在这个范围里就是算错了。',
      way: '平均值：面积除以周期（带符号）。有效值：平方、平均、开方。发热、导线和保险丝看有效值；直流电机转矩、电容上的直流电压看平均值。',
      trap: '先求平均再平方：(Ū)² 和 u² 的平均值不是一回事。'
    },
    {
      id: 'star', lv: 1, kp: ['三相电'], t: '同样三只电阻：星形和三角形接法差多少',
      vars: { UL: [400, 400, 208], R: [23, 46, 12] },
      calc: v => { const Up = v.UL / RT3, I = Up / v.R; return { Up, I, PY: 3 * Up * I, PD: 3 * v.UL * v.UL / v.R }; },
      stem: v => $t`一台电加热器有三只相同的电阻，每只 ${v.R} Ω，接到线电压 ${v.UL} V 的三相电网。先接成星形（Y），求每只电阻上的电压、线电流和总功率；再改接成三角形（Δ），总功率变成多少？`,
      fig: (el, v) => {
        const k = v.UL / RT3, u = a => ({ re: Math.cos(a) * k, im: Math.sin(a) * k }), d2 = Math.PI / 180;
        return Dfig.phasor(el, {
          max: k * 1.75, ring: [k], h: 270,
          lg: [['相电压（星形接法）', 'red'], ['线电压 U_{12} = U_1 − U_2', 'blue', null, 1]],
          list: i => {
            const a = u(90 * d2), b = u(-30 * d2), c = u(210 * d2);
            const L = [{ ...a, c: 'red', l: 'U_1' }, { ...b, c: 'red', l: 'U_2' }, { ...c, c: 'red', l: 'U_3' }];
            if (i >= 1) L.push({ re: a.re - b.re, im: a.im - b.im, from: [b.re, b.im], c: 'blue' }, { re: a.re - b.re, im: a.im - b.im, c: 'blue', dash: [6, 5], l: 'U_{12}' });
            return L;
          }
        });
      },
      ask: [{ l: 'U_{ph} =', a: v => v.Up, u: 'V' }, { l: 'I =', a: v => v.I, u: 'A' }, { l: 'P_Y =', a: v => v.PY / 1000, u: 'kW' }, { l: 'P_{Δ} =', a: v => v.PD / 1000, u: 'kW' }],
      hint: ['星形接法里，每只电阻接在一根相线和中性点之间。', '三角形接法里，每只电阻直接接在两根相线之间。'],
      sol: [
        ['星形：每只电阻得到相电压', v => $t`电阻一端接相线，另一端接公共的中性点，承受的是相电压。三相对称时中性点电位为 0，有没有中线都一样：<span class="f">U_{ph} = U_L / √3 = ${v.UL} / √3 = ${f(v.Up, 1)} V</span>`],
        ['线电压为什么是相电压的 √3 倍', '两根相线之间的电压是两个相电压之差。两个相量夹角 120°，差的长度是 2·sin 60° = √3 倍（图上蓝色箭头）。'],
        ['星形：电流和功率', v => $t`星形接法的线电流就是流过电阻的电流：<span class="f">I = U_{ph} / R = ${f(v.Up, 1)} / ${v.R} = ${f(v.I, 2)} A</span><span class="f">P_Y = 3·U_{ph}·I = 3 × ${f(v.Up, 1)} × ${f(v.I, 2)} = ${f(v.PY / 1000, 2)} kW</span>`],
        ['三角形：电阻上直接是线电压', v => $t`<span class="f">P_{Δ} = 3·U_L² / R = 3 × ${v.UL}² / ${v.R} = ${f(v.PD / 1000, 2)} kW</span>电压是原来的 √3 倍，功率和电压平方成正比，所以正好是 3 倍。`]
      ],
      chk: '用 P = √3·U_L·I_{线} 再算一遍星形功率，应该得到同一个数。三角形接法的线电流是星形的 3 倍。',
      way: '先问"每个元件两端接到哪两点"，定下元件电压；再算元件电流；最后区分线量和相量。德国教材写 U_{Str}（Strangspannung），国内常写 U_{φ} 或 U_{ph}。',
      trap: '把星形接法里的线电压直接加到电阻上。还有：星–三角切换功率差 3 倍，绕组按星形设计的电机接成三角形会烧。'
    },
    {
      id: 'coil', lv: 1, kp: ['电感电流和续流二极管', 'RL 时间常数和纹波'], t: '断开继电器线圈：电流走哪里，开关上多高电压',
      vars: { U: [24, 24, 12], R: [48, 120, 24], L: [0.48, 0.6, 0.12] },
      calc: v => ({ I: v.U / v.R, tau: v.L / v.R, t: 3 * v.L / v.R * 1000 }),
      stem: v => $t`${v.U} V 直流继电器线圈，电阻 ${v.R} Ω，电感 ${v.L} H，并联续流二极管（正向压降 0.7 V）。开关 S 闭合很久以后断开。求：断开前的线圈电流；刚断开时开关两端的电压；电流大约经过多长时间降到原来的 5 %（估算时间时忽略二极管压降）。`,
      fig: (el, v) => Dfig.both(el, e => {
        const S = coil(e, v); flow(S, v.I, true);
        return { step: i => { flow(S, v.I, i < 1); S.light([['S', 'R', 'L'], ['D', 'R', 'L'], ['S'], ['D', 'R', 'L']][i] || []); S.tick(0); }, tick: dt => S.tick(dt) };
      }, e => Dfig.wave(e, {
        x: [-1, 5], xt: [-1, 0, 1, 2, 3, 4, 5], xl: 't / τ', ph: 90,
        panels: [{ yr: [0, v.I * 1000 * 1.25], yt: [0], lg: [['线圈电流 i / mA', 'red']], tx: [{ x: -0.5, y: v.I * 1000, t: f(v.I * 1000, 0) + ' mA', c: 'red', dy: -10, at: 0 }], tr: [{ f: x => (x < 0 ? v.I : v.I * Math.exp(-x)) * 1000, c: 'red' }], vl: [{ x: 0, c: 'ink' }, { x: 3, c: 'gold', at: 3 }], pt: [{ x: 3, y: v.I * 1000 * Math.exp(-3), c: 'gold', l: '5 %', at: 3, dy: -14 }] }]
      })),
      ask: [{ l: 'I =', a: v => v.I * 1000, u: 'mA' }, { l: 'u_S =', a: v => v.U + 0.7, u: 'V' }, { l: 't ≈', a: v => v.t, u: 'ms', tol: 0.03 }],
      hint: ['稳态直流时电感两端没有电压。', '开关一断，电感电流不能突变，它只剩一条路可走。', 'e^{−3} ≈ 0.05。'],
      sol: [
        ['断开前：电感相当于一根导线', v => $t`开关闭合很久，电流不再变化，u_L = L·di/dt = 0，电流只由电阻决定。二极管此时反偏，不导通：<span class="f">I = U / R = ${v.U} / ${v.R} = ${f(v.I * 1000, 0)} mA</span>`],
        ['刚断开：电流改走二极管', '电感电流不能突变。开关支路断了，电感自己把二极管顶到导通，电流在"线圈 → 二极管"这个小圈里继续流，方向不变（图上的小圆点）。'],
        ['开关两端的电压', v => $t`二极管导通后，线圈下端比电源正极高 0.7 V。开关一端接电源正极 ${v.U} V，另一端经过上方导线接二极管阴极，二极管把它钳在比下母线低 0.7 V 处：<span class="f">u_S = U + U_F = ${v.U} + 0.7 = ${f(v.U + 0.7, 1)} V</span>没有二极管时，这个电压会冲到几百伏。`],
        ['电流衰减的时间', v => $t`小圈里只有 L 和 R，电流按指数衰减，时间常数<span class="f">τ = L / R = ${v.L} / ${v.R} = ${f(v.tau * 1000, 1)} ms</span><span class="f">e^{−t/τ} = 0.05 → t ≈ 3τ = ${f(v.t, 1)} ms</span>继电器要过这么一段时间才释放，这是续流二极管的代价。`]
      ],
      chk: '电感里的能量 ½·L·I² 最后全部变成线圈电阻和二极管上的热，没有别的去处。',
      way: '开关电路分三步：断开前算稳态电流 → 断开瞬间保持这个电流，找它能走的路 → 在新回路里按 τ = L/R 衰减。',
      trap: '以为开关一断，电流立刻为零。那等于要求 di/dt 无穷大，实际结果是电压冲高、开关击穿。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'why', lv: 2, kp: ['用开关调电压', '平均值与有效值'], t: '串电阻还是开关？电机和加热器的占空比为什么不同',
      vars: { U: [48, 24, 60], Uo: [12, 9, 24], I: [5, 4, 3] },
      calc: v => ({ PL: (v.U - v.Uo) * v.I, eta: v.Uo / v.U, Dm: v.Uo / v.U, Dh: (v.Uo / v.U) * (v.Uo / v.U) }),
      stem: v => $t`电源 ${v.U} V。负载在 ${v.Uo} V 直流下正常工作，电流 ${v.I} A。① 用串联电阻降压，电阻发热多少、效率多高？② 改用开关 PWM：负载是直流小电机（电感足够大，电流几乎不抖），占空比 D 取多少？③ 如果负载换成纯电阻加热丝，要发同样的热，D 又取多少？`,
      fig: (el, v) => Dfig.wave(el, {
        x: [0, 4], xt: [0, 1, 2, 3, 4], xl: 't / T', ph: 80, cur: { per: 7, at: 1 },
        panels: [
          { yr: [0, v.U * 1.2], yt: [0, v.Uo, v.U], lg: [['电机：u / V', 'blue', null, 1], ['目标值', 'red', [6, 4]]], tr: [{ f: x => (x % 1) < v.Dm ? v.U : 0, c: 'blue', at: 1, dot: true }], hl: [{ y: v.Uo, c: 'red' }] },
          { yr: [0, v.U * 1.2], yt: [0, v.Uo, v.U], lg: [['加热丝：u / V', 'gold', null, 2], ['目标值', 'red', [6, 4]]], tr: [{ f: x => (x % 1) < v.Dh ? v.U : 0, c: 'gold', at: 2, dot: true, n: 1600 }], hl: [{ y: v.Uo, c: 'red' }] }
        ]
      }),
      ask: [{ l: $t('电阻发热') + ' =', a: v => v.PL, u: 'W' }, { l: 'η =', a: v => v.eta * 100, u: '%' }, { l: $t('电机 D') + ' =', a: v => v.Dm, u: '' }, { l: $t('加热丝 D') + ' =', a: v => v.Dh, u: '' }],
      hint: ['串联电阻里流的是同一个电流，分掉多余的电压。', '电机看平均电压；电阻发热看有效值。'],
      sol: [
        ['串电阻：多余电压全变成热', v => $t`电阻和负载串联，电流同样是 ${v.I} A，分掉 ${v.U - v.Uo} V：<span class="f">P_R = (U − U_o)·I = (${v.U} − ${v.Uo}) × ${v.I} = ${f(v.PL, 0)} W</span><span class="f">η = U_o / U = ${f(v.eta * 100, 1)} %</span>`],
        ['电机：让平均电压等于 U_o', v => $t`电感把电流抹平，电机只"感到"平均电压；转矩看平均电流：<span class="f">Ū = D·U → D = U_o / U = ${v.Uo} / ${v.U} = ${f(v.Dm, 3)}</span>开关导通时压降几乎为零、断开时电流为零，几乎不发热。`],
        ['加热丝：让有效值等于 U_o', v => $t`电阻没有惯性，电流跟着电压一起开关，发热看 u² 的平均值：<span class="f">U_{rms} = U·√D = U_o → D = (U_o / U)² = ${f(v.Dh, 4)}</span>`],
        ['比较两个 D', v => $t`加热丝的 D 小得多。如果照电机的 D = ${f(v.Dm, 2)} 去开加热丝，发热会是原来的 ${f(v.U / v.Uo, 2)} 倍。`]
      ],
      chk: v => $t`加热丝的功率：D·U²/R = ${f(v.Dh, 4)} × ${v.U}² / ${f(v.Uo / v.I, 2)} = ${f(v.Uo * v.I, 0)} W，和 ${v.Uo} V 直流时的 ${v.Uo} × ${v.I} W 一致。`,
      way: '先问负载有没有"惯性"（电感、热惯性不算）：电流能抹平的，按平均值；电流跟着电压跳的电阻，按有效值。占空比国内教材也写 α，德国写 Tastgrad D 或 a。',
      trap: '不分负载类型，一律用 D = U_o / U。'
    },
    {
      id: 'ripple', lv: 2, kp: ['RL 时间常数和纹波', '平均值与有效值'], t: '纹波有多大，开关频率至少要多高',
      vars: { U: [36, 48, 60], R: [3, 4, 6], L: [12, 20, 15], fs: [2.5, 1, 4], D: [0.4, 0.25, 0.6], lim: [0.1, 0.2, 0.12] },
      calc: v => { const tau = v.L / v.R, T = 1 / v.fs, I = v.D * v.U / v.R, dI = v.U * v.D * (1 - v.D) * T / v.L; return { tau, T, I, dI, fmin: v.U * v.D * (1 - v.D) / (v.L * v.lim) }; },
      stem: v => $t`开关以 ${v.fs} kHz、占空比 ${v.D} 把 ${v.U} V 电源接到 RL 负载（R = ${v.R} Ω，L = ${v.L} mH），有续流二极管（忽略其压降）。求时间常数、平均电流、电流纹波峰峰值 ΔI。要让 ΔI 不超过 ${v.lim} A，开关频率至少多少？`,
      fig: (el, v) => {
        const a = Math.exp(-v.D * v.T / v.tau), b = Math.exp(-(1 - v.D) * v.T / v.tau), Imax = v.U / v.R, hi = Imax * (1 - a) / (1 - a * b), lo = hi * b;
        const i = x => { const p = x % 1; return p < v.D ? Imax + (lo - Imax) * Math.exp(-p * v.T / v.tau) : hi * Math.exp(-(p - v.D) * v.T / v.tau); };
        return Dfig.wave(el, {
          x: [0, 3], xt: [0, 1, 2, 3], xl: 't / T', ph: 120, cur: { per: 6, at: 0 },
          panels: [{ yr: [v.I - v.dI * 1.4, v.I + v.dI * 1.4], yt: [], pt: [{ x: 3, y: v.I, hide: true, l: f(v.I, 2) + ' A', c: 'red', al: 'right', dx: -4, dy: -9, at: 1 }, { x: 3, y: v.I + v.dI / 2, hide: true, l: f(v.I + v.dI / 2, 3) + ' A', c: 'ink', al: 'right', dx: -4, dy: -9, at: 2 }, { x: 3, y: v.I - v.dI / 2, hide: true, l: f(v.I - v.dI / 2, 3) + ' A', c: 'ink', al: 'right', dx: -4, dy: 10, at: 2 }], lg: [['稳态电流 i / A', 'blue'], ['平均值', 'red', [6, 4], 1]], tr: [{ f: i, c: 'blue', dot: true }], hl: [{ y: v.I, c: 'red', at: 1 }, { y: v.I + v.dI / 2, c: 'gold', at: 2 }, { y: v.I - v.dI / 2, c: 'gold', at: 2 }] }]
        });
      },
      ask: [{ l: 'τ =', a: v => v.tau, u: 'ms' }, { l: $t('平均电流') + ' =', a: v => v.I, u: 'A' }, { l: 'ΔI =', a: v => v.dI, u: 'A', tol: 0.03 }, { l: 'f_{min} =', a: v => v.fmin, u: 'kHz', tol: 0.03 }],
      hint: ['稳态时电感的平均电压为零，平均电流只看平均电压和电阻。', 'T 远小于 τ 时，指数曲线可以当直线：Δi = u_L·Δt / L。'],
      sol: [
        ['先比较 T 和 τ', v => $t`<span class="f">τ = L / R = ${v.L} mH / ${v.R} Ω = ${f(v.tau, 2)} ms</span><span class="f">T = 1 / f_s = ${f(v.T, 2)} ms</span>T 只有 τ 的 ${f(v.T / v.tau * 100, 0)} %，一个周期里指数曲线几乎是直线。`],
        ['平均电流', v => $t`稳态时一个周期里电流回到原值，电感平均电压为零，所以平均电压全落在电阻上：<span class="f">Ī = D·U / R = ${v.D} × ${v.U} / ${v.R} = ${f(v.I, 2)} A</span>`],
        ['纹波：看导通那一段', v => $t`开关导通时，电感上的电压约为 U − R·Ī = (1 − D)·U，持续 D·T：<span class="f">ΔI ≈ U·D·(1 − D)·T / L = ${v.U} × ${v.D} × ${f(1 - v.D, 2)} × ${f(v.T, 2)} ms / ${v.L} mH = ${f(v.dI, 3)} A</span>`],
        ['反过来求频率', v => $t`ΔI 和频率成反比：<span class="f">f_s ≥ U·D·(1 − D) / (L·ΔI_{max}) = ${v.U} × ${v.D} × ${f(1 - v.D, 2)} / (${v.L} mH × ${v.lim} A) = ${f(v.fmin, 2)} kHz</span>`]
      ],
      chk: v => $t`用精确的指数解算一遍（图上的曲线就是它），峰峰值和直线近似相差不到 1 %。频率提高到 ${f(v.fmin, 2)} kHz，是原来的 ${f(v.fmin / v.fs, 1)} 倍，纹波也缩小同样的倍数。`,
      way: '先确认 T ≪ τ，再用直线近似 Δi = u_L·Δt/L。平均值问题看电阻，纹波问题看电感。',
      trap: '用 U·D·T / L 算纹波，漏掉 (1 − D)：导通时电感上的电压不是整个 U。'
    },
    {
      id: 'scope', lv: 2, kp: ['三相电', '平均值与有效值'], t: '从示波器图读出三相电网的数据',
      vars: { Up: [325, 170, 566], fq: [50, 60, 50] },
      calc: v => ({ U: v.Up / RT2, UL: v.Up / RT2 * RT3, T: 1000 / v.fq, dt: 1000 / v.fq / 3 }),
      stem: '图中是差分探头测得的三相对中性点电压。只看图读出：频率、相电压有效值、线电压有效值，以及 u_2 比 u_1 晚多少毫秒。',
      fig: (el, v) => {
        const w = 2 * Math.PI * v.fq / 1000, T = v.T, ph = k => x => v.Up * Math.sin(w * x - k * 2 * Math.PI / 3);
        const tk = [0, +(T / 4).toFixed(2), +(T / 2).toFixed(2), +(3 * T / 4).toFixed(2), +T.toFixed(2), +(1.25 * T).toFixed(2), +(1.5 * T).toFixed(2)];
        return Dfig.wave(el, {
          x: [0, 1.5 * T], xt: tk, fx: x => String(+x.toFixed(1)), xl: 't / ms', ph: 170,
          panels: [{ yr: [-v.Up * 1.3, v.Up * 1.3], yt: [-v.Up, 0, v.Up], lg: [['u_1', 'red'], ['u_2', 'blue'], ['u_3', 'gold']], tr: [{ f: ph(0), c: 'red' }, { f: ph(1), c: 'blue' }, { f: ph(2), c: 'gold' }],
            vl: [{ x: T, c: 'ink', at: 0 }, { x: T / 4, c: 'red', at: 3 }, { x: T / 4 + T / 3, c: 'blue', at: 3 }],
            pt: [{ x: T / 4, y: v.Up, c: 'red', at: 1 }, { x: T / 4 + T / 3, y: v.Up, c: 'blue', at: 3 }] }]
        });
      },
      ask: [{ l: 'f =', a: v => v.fq, u: 'Hz' }, { l: 'U_{ph} =', a: v => v.U, u: 'V' }, { l: 'U_L =', a: v => v.UL, u: 'V' }, { l: 'Δt =', a: v => v.dt, u: 'ms' }],
      hint: ['一个完整周期：u_1 从零向上出发，到下一次同样出发。', '纵轴上标的是峰值。'],
      sol: [
        ['读周期', v => $t`u_1 在 t = 0 从零向上，下一次在 t = ${f(v.T, 2)} ms（图上竖线）：<span class="f">f = 1 / T = 1 / ${f(v.T, 2)} ms = ${v.fq} Hz</span>`],
        ['读峰值，换成有效值', v => $t`峰值读数 ${v.Up} V，正弦的有效值是峰值除以 √2：<span class="f">U_{ph} = Û / √2 = ${v.Up} / 1.414 = ${f(v.U, 1)} V</span>`],
        ['线电压', v => $t`<span class="f">U_L = √3·U_{ph} = 1.732 × ${f(v.U, 1)} = ${f(v.UL, 0)} V</span>这就是工程上说的电网电压（${f(v.U, 0)} / ${f(v.UL, 0)} V）。`],
        ['读相位差', v => $t`比较 u_1、u_2 的峰值时刻，u_2 晚三分之一个周期（120°）：<span class="f">Δt = T / 3 = ${f(v.dt, 2)} ms</span>`]
      ],
      chk: '三条曲线在任一时刻加起来都是零，可以挑一个时刻目测验证。',
      way: '示波器读正弦：先找周期得频率，再读峰值除以 √2，三相再乘 √3 得线值。',
      trap: '把峰值 325 V 当有效值，或当成线电压。线电压的峰值是 565 V。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'clamp', lv: 3, kp: ['电感电流和续流二极管', 'RL 时间常数和纹波'], t: '开关管老是坏，又嫌电磁阀放得慢：查原因、做取舍',
      vars: { U: [24, 24, 12], R: [12, 24, 8], L: [0.12, 0.24, 0.08], UZ: [24, 36, 18] },
      calc: v => ({ I: v.U / v.R, tau: v.L / v.R * 1000, uS: v.U + v.UZ + 0.7, tz: v.L / v.R * Math.log(1 + v.U / (v.UZ + 0.7)) * 1000 }),
      stem: v => $t`${v.U} V 电磁阀（R = ${v.R} Ω，L = ${v.L} H）由一只开关管控制。现场反映开关管经常击穿。维修后并了续流二极管，管子不坏了，但阀门关得太慢。于是在二极管上串一只 ${v.UZ} V 稳压管。示波器上三条波形是开关管两端的电压。`,
      fig: (el, v) => {
        const tau = v.tau, i0 = v.I, pk = 8 * v.U;
        const spike = x => x < 0 ? 0 : x < 0.04 * tau ? pk : v.U + (pk - v.U) * Math.exp(-(x - 0.04 * tau) / (0.05 * tau));
        const diode = x => x < 0 ? 0 : x < tau * Math.log(1 + v.U / 0.7) ? v.U + 0.7 : v.U;
        const zen = x => x < 0 ? 0 : x < v.tz ? v.uS : v.U;
        const top = Math.max(v.uS * 1.35, v.U * 2.2);
        return Dfig.wave(el, {
          x: [-0.5 * tau, 4 * tau], xt: [0, +tau.toFixed(1), +(2 * tau).toFixed(1), +(3 * tau).toFixed(1), +(4 * tau).toFixed(1)], xl: 't / ms', ph: 78,
          panels: [
            { yr: [0, pk * 1.15], yt: [0, pk], hl: [{ y: v.U, c: 'mut' }], lg: [['① u_S / V', 'red'], ['电源电压', 'mut', [6, 4]]], tr: [{ f: spike, c: 'red', n: 1500 }] },
            { yr: [0, top], yt: [0, v.U], lg: [['② u_S / V', 'blue']], tr: [{ f: diode, c: 'blue' }] },
            { yr: [0, top], yt: [0, v.U], pt: [{ x: v.tz / 2, y: v.uS, hide: true, l: f(v.uS, 1) + ' V', c: 'gold', al: 'center', dx: 0, dy: -10, at: 2 }], lg: [['③ u_S / V', 'gold']], tr: [{ f: zen, c: 'gold' }], vl: [{ x: v.tz, c: 'gold', at: 3 }], tx: [{ x: v.tz, y: top * 0.88, t: '电流到 0', c: 'gold', al: 'left', dx: 5, at: 3 }] }
          ]
        });
      },
      ask: [
        { q: '波形 ① 说明什么？', o: ['没有续流回路（二极管没装或开路）', '二极管装反了', '开关管驱动电压太低'], a: 0, why: ['关断瞬间电感电流没有路走，电压冲到远高于电源的值。', '装反时，开关一导通电源就经二极管短路，根本轮不到关断尖峰。', '驱动不足只会让导通压降变大，不会产生高于电源许多倍的尖峰。'] },
        { q: '如果续流二极管装反了，会怎样？', o: ['只是续流慢一些', '开关一导通，电源经二极管和开关直接短路', '阀门关得更快'], a: 1, why: ['装反的二极管在导通时处于正偏，不是"慢一些"。', '二极管和开关串在电源两端，电流只受导线电阻限制。', '装反后首先是短路。'] },
        { l: '③ u_S =', a: v => v.uS, u: 'V' },
        { l: $t('③ 电流降到零要') + ' t =', a: v => v.tz, u: 'ms', tol: 0.03 }
      ],
      hint: ['开关刚断开时，电流还是 U/R，看它被迫流过哪些元件。', '稳压管反向击穿时两端电压固定为 U_Z，衰减回路里要把它和二极管压降一起算上。', 'L di/dt = −R·i − (U_Z + 0.7)。'],
      sol: [
        ['认波形 ①', v => $t`开关一断，电压冲到约 ${8 * v.U} V，远超电源：电感电流被硬切断。这就是管子击穿的原因。`],
        ['波形 ②：加了续流二极管', v => $t`开关电压被钳在 ${f(v.U + 0.7, 1)} V。但线圈上只剩 0.7 V 和它自己的电阻压降在让电流减小，时间常数<span class="f">τ = L / R = ${f(v.tau, 1)} ms</span>要 3τ ≈ ${f(3 * v.tau, 0)} ms 才基本放完，阀门释放慢。`],
        ['波形 ③：开关上的电压', v => $t`续流时电流流过二极管和稳压管，稳压管反向击穿、两端 ${v.UZ} V：<span class="f">u_S = U + U_F + U_Z = ${v.U} + 0.7 + ${v.UZ} = ${f(v.uS, 1)} V</span>开关管的耐压必须明显高于它。`],
        ['电流降到零的时间', v => $t`回路方程 L·di/dt = −R·i − (U_F + U_Z)，从 I = U/R 出发，降到 0 时：<span class="f">t = τ·ln(1 + R·I / (U_F + U_Z)) = ${f(v.tau, 1)} × ln(1 + ${v.U} / ${f(v.UZ + 0.7, 1)}) = ${f(v.tz, 2)} ms</span>`],
        ['取舍', v => $t`反向电压越高，电流掉得越快，但开关管要更高耐压、稳压管要吃掉线圈能量（½·L·I² = ${f(0.5 * v.L * v.I * v.I * 1000, 0)} mJ）。阀门开关频繁时，还要算稳压管的平均功率 = 这份能量 × 每秒次数。`]
      ],
      chk: v => $t`稳压值越大，t 越短：U_Z → 0 时回到普通二极管的慢衰减。开关管耐压按 ${f(v.uS, 0)} V 留裕量，常选 60 V 或 100 V 的管子。`,
      way: '查尖峰：先看关断瞬间的电压比电源高多少。改钳位：衰减快慢由线圈两端的反向电压决定，开关耐压 = 电源 + 钳位电压。',
      trap: '以为续流二极管没有任何代价。它保护了开关，却让电流衰减得最慢。'
    },
    {
      id: 'rating', lv: 3, kp: ['电感电流和续流二极管', '平均值与有效值', '用开关调电压'], t: '开关管和续流二极管，各按什么电流选',
      vars: { I: [10, 8, 12], D: [0.3, 0.5, 0.8], Ron: [20, 30, 15], U: [24, 48, 36] },
      calc: v => ({ Is: v.D * v.I, Id: (1 - v.D) * v.I, Isr: Math.sqrt(v.D) * v.I, PS: v.Ron / 1000 * v.D * v.I * v.I, PD: 0.7 * (1 - v.D) * v.I }),
      stem: v => $t`${v.U} V 电源经 MOSFET（导通电阻 ${v.Ron} mΩ）给直流电机供电，PWM 占空比 ${v.D}，电机电流基本恒定为 ${v.I} A，续流二极管正向压降 0.7 V。求开关管电流的平均值和有效值、二极管电流的平均值，以及两个器件各自的导通损耗。哪个发热多？`,
      fig: (el, v) => Dfig.both(el, e => {
        const S = Sch(narrow(e), {
          w: 22, h: 13, min: 12, color: false,
          wires: [[[3, 2], [5, 2]], [[10, 2], [17, 2]], [[3, 11], [17, 11]]],
          parts: [{ id: 'V', k: 'V', at: [3, 2, 3, 11], l: 'U', txt: v.U + ' V', v: v.U, side: -1 }, { id: 'S', k: 'S', at: [5, 2, 10, 2], l: 'S', on: true, fix: true }, { id: 'D', k: 'D', at: [11, 11, 11, 2], l: 'D', side: -1 }, { id: 'M', k: 'MO', at: [17, 2, 17, 11], l: '电机', v: 2 }]
        });
        const set = on => { if (S.by.S.on !== on) { S.by.S.on = on; S.draw(); } S.show({ I: { V: on ? -v.I : 0, S: on ? v.I : 0, D: on ? 0 : v.I, M: v.I } }); S.light(on ? ['S', 'M'] : ['D', 'M']); S.tick(0); };
        set(true);
        return { step: i => set(!(i === 2)), tick: dt => S.tick(dt) };
      }, e => Dfig.wave(e, {
        x: [0, 3], xt: [0, 1, 2, 3], xl: 't / T', ph: 62, cur: { per: 6, at: -1 },
        panels: [
          { yr: [0, v.I * 1.3], yt: [0, v.I], lg: [['开关电流 i_S / A', 'blue'], ['平均值', 'red', [6, 4], 1]], tr: [{ f: x => (x % 1) < v.D ? v.I : 0, c: 'blue', dot: true }], hl: [{ y: v.D * v.I, c: 'red', at: 1 }] },
          { yr: [0, v.I * 1.3], yt: [0, v.I], lg: [['二极管电流 i_D / A', 'gold'], ['平均值', 'red', [6, 4], 2]], tr: [{ f: x => (x % 1) < v.D ? 0 : v.I, c: 'gold', dot: true }], hl: [{ y: (1 - v.D) * v.I, c: 'red', at: 2 }] }
        ]
      })),
      ask: [{ l: $t('开关平均') + ' =', a: v => v.Is, u: 'A' }, { l: $t('开关有效值') + ' =', a: v => v.Isr, u: 'A' }, { l: $t('二极管平均') + ' =', a: v => v.Id, u: 'A' }, { l: 'P_S =', a: v => v.PS, u: 'W' }, { l: 'P_D =', a: v => v.PD, u: 'W' }],
      hint: ['任一时刻电机电流要么走开关，要么走二极管。', 'MOSFET 导通时像电阻，损耗看有效值；二极管按固定压降算，损耗看平均值。'],
      sol: [
        ['分清两段时间', '开关导通（D·T）时电流走开关；开关断开（(1 − D)·T）时电感电流走二极管。两条电流都是方块，高度都是 I。'],
        ['开关管的电流', v => $t`<span class="f">Ī_{S} = D·I = ${v.D} × ${v.I} = ${f(v.Is, 2)} A</span><span class="f">I_{S,rms} = √D·I = ${f(Math.sqrt(v.D), 3)} × ${v.I} = ${f(v.Isr, 2)} A</span>`],
        ['二极管的电流', v => $t`<span class="f">Ī_{D} = (1 − D)·I = ${f(1 - v.D, 2)} × ${v.I} = ${f(v.Id, 2)} A</span>`],
        ['两个损耗', v => $t`MOSFET 是电阻特性，用有效值；二极管按 0.7 V 恒压降，用平均值：<span class="f">P_S = R_{DS(on)}·I_{S,rms}² = ${v.Ron} mΩ × ${f(v.Isr, 2)}² = ${f(v.PS, 2)} W</span><span class="f">P_D = U_F·Ī_{D} = 0.7 × ${f(v.Id, 2)} = ${f(v.PD, 2)} W</span>`],
        ['结论', v => $t`二极管发热 ${f(v.PD / v.PS, 1)} 倍于 MOSFET。所以低压大电流时常用第二只 MOSFET 代替续流二极管（同步整流），把 0.7 V 换成几十毫伏。开关损耗另算（第 1 章）。`]
      ],
      chk: '开关平均电流加二极管平均电流，正好等于电机电流 I。电源平均电流 = 开关平均电流，电源功率 U·D·I 等于电机得到的平均功率（忽略损耗）。',
      way: '先画两个开关状态下的电流路径，再画每个器件的电流波形，最后分别求平均值和有效值。',
      trap: '按电机电流 I 给两个器件都算连续损耗，或者用平均值算 MOSFET 的损耗。'
    }
  ]);
})();
