/* 第 6 章习题：伏安关系、储能、换路定则、时间常数、三要素法、响应类型 */
(function () {
  const { n, R, V, C, par } = DL, P = x => +x.toFixed(6), E = Math.exp;
  const lit = (S, list) => { S.light(list || []); return S; };
  const sw = (id, at, l, on) => ({ id, k: 'S', at, l, on });
  const ind = (id, at, l, h) => ({ id, k: 'L', at, l, txt: DL.eng(h, 'H'), v: h });
  const draw = (el, spec, light) => lit(DL.sch(el, Object.assign({ w: 26, h: 14, min: 10, color: false, gnd: [[3, 12]] }, spec), false), light);

  /* U —S— R1 —节点— R2 ∥ C */
  const rc2 = (el, v, on, light) => draw(el, { wires: [[[3, 2], [4, 2]], [[7, 2], [8, 2]], [[13, 2], [21, 2]], [[3, 12], [21, 12]]], parts: [V('U', [3, 2, 3, 12], 'U', v.U), sw('S1', [4, 2, 7, 2], 'S', on), R('R1', [8, 2, 13, 2], 'R_1', v.R1 * 1000), R('R2', [15, 2, 15, 12], 'R_2', v.R2 * 1000), C('C', [21, 2, 21, 12], 'C', v.C * 1e-6, { side: -1 })] }, light);
  /* U —R1 —L —(R2 ∥ S) */
  const rl = (el, v, on, light) => draw(el, { wires: [[[3, 2], [4, 2]], [[9, 2], [10, 2]], [[15, 2], [21, 2]], [[21, 2], [21, 3]], [[21, 10], [21, 12]], [[3, 12], [21, 12]], [[21, 3], [17, 3], [17, 4]], [[17, 9], [17, 10], [21, 10]]], parts: [V('U', [3, 2, 3, 12], 'U', v.U), R('R1', [4, 2, 9, 2], 'R_1', v.R1), ind('L', [10, 2, 15, 2], 'L', v.L), R('R2', [21, 3, 21, 10], 'R_2', v.R2, { side: -1 }), sw('S1', [17, 4, 17, 9], 'S', on)] }, light);
  /* 电容经电阻放电 */
  const bleed = (el, v, light) => draw(el, { w: 20, wires: [[[5, 2], [15, 2]], [[5, 12], [15, 12]]], gnd: [[5, 12]], parts: [C('C', [5, 2, 5, 12], 'C', v.C * 1e-6), R('R', [15, 2, 15, 12], 'R', v.R * 1000, { side: -1 })] }, light);
  /* 继电器线圈和开关 */
  const relay = (el, v, diode, light) => {
    const wires = [[[3, 2], [5, 2]], [[17, 2], [19, 2]], [[3, 12], [19, 12]]], parts = [V('U', [3, 2, 3, 12], 'U', v.U), R('R', [5, 2, 11, 2], 'R', v.R), ind('L', [11, 2, 17, 2], 'L', 0.1), sw('S1', [19, 2, 19, 12], 'S 刚断开', false)];
    if (diode) { wires.push([[5, 2], [5, 6]], [[17, 2], [17, 6]]); parts.push({ id: 'D', k: 'D', at: [17, 6, 5, 6], l: 'D' }); }
    return draw(el, { w: 25, wires, parts }, light);
  };
  /* 源经 R 给带初值的电容 */
  const rc1 = (el, v, light) => draw(el, { w: 22, wires: [[[3, 2], [4, 2]], [[7, 2], [8, 2]], [[13, 2], [18, 2]], [[3, 12], [18, 12]]], parts: [V('U', [3, 2, 3, 12], 'U_s', v.Us), sw('S1', [4, 2, 7, 2], 'S', true), R('R', [8, 2, 13, 2], 'R', v.R * 1000), C('C', [18, 2, 18, 12], 'C', v.C * 1e-6, { side: -1 })] }, light);
  /* 充电后转放电的单刀双掷：用两个开关表示 */
  const two = (el, v, mode, light) => draw(el, { wires: [[[3, 2], [4, 2]], [[7, 2], [8, 2]], [[13, 2], [21, 2]], [[3, 12], [21, 12]]], parts: [V('U', [3, 2, 3, 12], 'U', v.U), sw('S1', [4, 2, 7, 2], 'S_1', mode === 1), R('R1', [8, 2, 13, 2], 'R_1', v.R1 * 1000), sw('S2', [15, 2, 15, 6], 'S_2', mode === 2), R('R2', [15, 6, 15, 12], 'R_2', v.R2 * 1000), C('C', [21, 2, 21, 12], 'C', v.C * 1e-6, { side: -1 })] }, light);
  /* 带时刻标记的响应曲线 */
  const curve = (el, f, tr, ym, marks, yl) => DL.cfig(el, 230, (o, s) => {
    const F = DL.plot(o, { xr: [0, tr], yr: [0, ym], xl: 't / s', yl: yl || 'u_C / V', c: [{ f, col: U.C.red }] });
    marks.forEach(([t, v, label, at]) => { if (s < at) return; U.vline(o.ctx, F, t, U.C.blue, [4, 4]); U.dot(o.ctx, F, t, v, U.C.blue, 5); U.text(o.ctx, label, F.X(t) + 6, F.Y(v) - 10, U.C.blue, 'left', 12, 700); });
  });

  Drill.add('ch6', [
    { id: 'iu', lv: 1, kp: ['电容与电感的伏安关系'], t: '由电容电压波形求电流',
      vars: { C: [10, 47, 4.7], U: [12, 10, 20], t1: [2, 1, 4], t2: [1, 2, 1] },
      calc: v => ({ i1: P(v.C * v.U / v.t1 / 1000), i2: P(-v.C * v.U / v.t2 / 1000) }),
      stem: v => $t`电容 C = ${n(v.C)} µF 的电压在 ${v.t1} ms 内从 0 匀速升到 ${v.U} V，保持一段时间，再在 ${v.t2} ms 内匀速降回 0。求上升段和下降段的电流（充电方向为正）。`,
      fig: (el, v) => DL.cfig(el, 220, (o, s) => {
        const a = v.t1, b = a + 2, c = b + v.t2;
        const F = DL.plot(o, { xr: [0, c + 1], yr: [0, v.U * 1.3], xl: 't / ms', yl: 'u_C / V', c: [{ pts: [[0, 0], [a, v.U], [b, v.U], [c, 0], [c + 1, 0]], col: U.C.red }] });
        if (s === 0) U.path(o.ctx, F, [[0, 0], [a, v.U]], U.C.blue, 5); if (s === 1) U.path(o.ctx, F, [[b, v.U], [c, 0]], U.C.blue, 5); if (s === 2) U.path(o.ctx, F, [[a, v.U], [b, v.U]], U.C.blue, 5);
      }),
      ask: [{ l: '上升段电流 =', a: v => v.i1, u: 'A' }, { l: '下降段电流 =', a: v => v.i2, u: 'A' }],
      hint: ['电流只看电压的斜率，和电压本身多大无关。'],
      sol: [['上升段：斜率恒定且为正', v => $t`<span class="f">i = C·Δu/Δt = ${n(v.C)} µF × ${v.U} V / ${v.t1} ms = ${n(v.i1, 4)} A</span>`], ['下降段：斜率为负，电流反向', v => $t`<span class="f">i = −${n(v.C)} µF × ${v.U} V / ${v.t2} ms = ${n(v.i2, 4)} A</span>`], ['保持段电压不变，电流为零', '<span class="f">i = 0</span>']],
      chk: '充进去的电荷 i_1·t_1 等于放出来的电荷。', way: '分段求斜率再乘 C。', trap: '以为电压最高时电流最大。' },

    { id: 'energy', lv: 1, kp: ['电容与电感的伏安关系', '储能与换路定则'], t: '电容和电感里存了多少能量',
      vars: { C: [470, 1000, 2200], U: [310, 400, 24], L: [10, 2, 50], I: [5, 20, 3] },
      calc: v => ({ Wc: P(0.5 * v.C * 1e-6 * v.U * v.U), Wl: P(0.5 * v.L * 1e-3 * v.I * v.I) }),
      stem: v => $t`一个 ${v.C} µF 的电容充到 ${v.U} V；另一个 ${v.L} mH 的电感里流着 ${v.I} A。分别求储能。`,
      fig: (el, v) => DL.fig(i => draw(el, { w: 25, wires: [[[3, 2], [8, 2]], [[3, 12], [8, 12]], [[14, 2], [20, 2]], [[14, 12], [20, 12]]], gnd: [], parts: [V('U', [3, 2, 3, 12], 'U', v.U), C('C', [8, 2, 8, 12], 'C', v.C * 1e-6), { id: 'J', k: 'I', at: [14, 12, 14, 2], l: 'I', txt: v.I + ' A', v: v.I }, ind('L', [20, 2, 20, 12], 'L', v.L * 1e-3)] }, [['C'], ['L']][i])),
      ask: [{ l: 'W_C =', a: v => v.Wc, u: 'J' }, { l: 'W_L =', a: v => v.Wl, u: 'J' }],
      hint: ['两个公式形式对偶。'],
      sol: [['电容储能看电压', v => $t`<span class="f">W_C = C·U²/2 = ${n(v.Wc)} J</span>`], ['电感储能看电流', v => $t`<span class="f">W_L = L·I²/2 = ${n(v.Wl)} J</span>`]],
      chk: '单位：F·V² = J，H·A² = J。', way: '储能只由当前的电压或电流决定。', trap: '漏掉 1/2。' },

    { id: 'tau', lv: 1, kp: ['时间常数'], t: '先求等效电阻再求时间常数',
      vars: { U: [12, 9, 24], R1: [4, 6, 3], R2: [12, 3, 6], C: [10, 100, 50] },
      calc: v => ({ Req: P(par(v.R1, v.R2)), tau: P(par(v.R1, v.R2) * v.C) }),
      stem: v => $t`U = ${v.U} V 经开关和 R_1 = ${v.R1} kΩ 给并联的 R_2 = ${v.R2} kΩ、C = ${v.C} µF 供电。开关合上后，时间常数是多少？`,
      fig: (el, v) => DL.fig(i => rc2(el, v, true, [['R1', 'R2'], ['R1', 'R2', 'C']][i])),
      ask: [{ l: 'R_{eq} =', a: v => v.Req, u: 'kΩ' }, { l: 'τ =', a: v => v.tau, u: 'ms' }],
      hint: ['电压源置零是短路。'],
      sol: [['电源置零后，从电容两端看：R_1 与 R_2 并联', v => $t`<span class="f">R_{eq} = R_1∥R_2 = ${n(v.Req)} kΩ</span>`], ['乘电容量', v => $t`<span class="f">τ = R_{eq}·C = ${n(v.tau)} ms</span>`]],
      chk: 'kΩ × µF = ms。', way: '时间常数里的电阻是从储能元件看出去的等效电阻。', trap: '只用 R_1 或把两个电阻串联。' },

    { id: 'init', lv: 1, kp: ['储能与换路定则'], t: '开关打开瞬间的初始值',
      vars: { U: [12, 24, 9], R1: [2, 4, 1], R2: [4, 8, 2], C: [100, 47, 220] },
      calc: v => { const u = v.U * v.R2 / (v.R1 + v.R2); return { u: P(u), ic: P(-u / v.R2) }; },
      stem: v => $t`开关 S 长期闭合：U = ${v.U} V、R_1 = ${v.R1} kΩ、R_2 = ${v.R2} kΩ、C = ${v.C} µF。t = 0 时打开 S。求 u_C(0+) 和 i_C(0+)（流进电容为正）。`,
      fig: (el, v) => DL.fig(i => rc2(el, v, i < 1, [['R1', 'R2'], ['R2', 'C']][i])),
      ask: [{ l: 'u_C(0+) =', a: v => v.u, u: 'V' }, { l: 'i_C(0+) =', a: v => v.ic, u: 'mA' }],
      hint: ['先在 0− 的稳态里求电容电压。'],
      sol: [['0−：电容开路，电压就是分压；电压连续', v => $t`<span class="f">u_C(0+) = u_C(0−) = U·R_2/(R_1 + R_2) = ${n(v.u)} V</span>`], ['0+：左边断开，电容只能经 R_2 放电', v => $t`<span class="f">i_C(0+) = −u_C(0+)/R_2 = ${n(v.ic)} mA</span>`]],
      chk: '电容电流从 0 跳到负值是允许的，电压没有跳。', way: '0− 求状态量，0+ 再解电阻电路。', trap: '认为电容电流也保持 0。' },

    { id: 'rcstep', lv: 2, kp: ['三要素法'], t: '三要素法求电容电压',
      vars: { U: [12, 18, 10], R1: [4, 6, 2], R2: [8, 3, 8], C: [300, 500, 250], t: [1, 2, 0.8] },
      calc: v => { const inf = v.U * v.R2 / (v.R1 + v.R2), tau = par(v.R1, v.R2) * v.C / 1000; return { inf: P(inf), tau: P(tau), u: P(inf * (1 - E(-v.t / tau))) }; },
      stem: v => $t`U = ${v.U} V、R_1 = ${v.R1} kΩ、R_2 = ${v.R2} kΩ、C = ${v.C} µF，电容原来无电，t = 0 合上开关。求稳态值、时间常数和 t = ${n(v.t)} s 时的 u_C。`,
      fig: (el, v) => DL.fig(i => rc2(el, v, i >= 0, [['R2'], ['R1', 'R2', 'C'], ['C']][i])),
      ask: [{ l: 'u_C(∞) =', a: v => v.inf, u: 'V' }, { l: 'τ =', a: v => v.tau, u: 's' }, { l: '该时刻 u_C =', a: v => v.u, u: 'V' }],
      hint: ['三个量分别算，最后代公式。'],
      sol: [['∞：电容开路', v => $t`<span class="f">u_C(∞) = U·R_2/(R_1 + R_2) = ${n(v.inf)} V</span>`], ['τ：独立源置零看进去', v => $t`<span class="f">τ = (R_1∥R_2)·C = ${n(v.tau)} s</span>`], ['代入三要素公式，初值为 0', v => $t`<span class="f">u_C = ${n(v.inf)}·(1 − e^{−${n(v.t)}/${n(v.tau)}}) = ${n(v.u)} V</span>`]],
      chk: '结果应在初值和终值之间。', way: '初值、终值、时间常数，缺一不可。', trap: '时间单位混用 ms 和 s。' },

    { id: 'rlsw', lv: 2, kp: ['三要素法', '储能与换路定则'], t: 'RL 电路：短接一个电阻',
      vars: { U: [24, 12, 36], R1: [4, 2, 6], R2: [8, 4, 6], L: [0.2, 0.1, 0.6] },
      calc: v => ({ i0: P(v.U / (v.R1 + v.R2)), inf: P(v.U / v.R1), tau: P(v.L / v.R1 * 1000) }),
      stem: v => $t`U = ${v.U} V、R_1 = ${v.R1} Ω、L = ${n(v.L)} H、R_2 = ${v.R2} Ω 串联，电路已稳定。t = 0 时合上并在 R_2 两端的开关。求 i_L(0+)、i_L(∞) 和时间常数。`,
      fig: (el, v) => DL.fig(i => rl(el, v, i >= 1, [['R1', 'R2'], ['R1'], ['R1', 'L']][i])),
      ask: [{ l: 'i_L(0+) =', a: v => v.i0, u: 'A' }, { l: 'i_L(∞) =', a: v => v.inf, u: 'A' }, { l: 'τ =', a: v => v.tau, u: 'ms' }],
      hint: ['开关合上后 R_2 被短接，不再参与。'],
      sol: [['0−：电感短路，电流由两个电阻决定；电流连续', v => $t`<span class="f">i_L(0+) = U/(R_1 + R_2) = ${n(v.i0)} A</span>`], ['∞：R_2 被短接', v => $t`<span class="f">i_L(∞) = U/R_1 = ${n(v.inf)} A</span>`], ['换路后的电阻只剩 R_1', v => $t`<span class="f">τ = L/R_1 = ${n(v.tau)} ms</span>`]],
      chk: '电流从小变大，曲线单调。', way: '时间常数一定用换路后的电路。', trap: '用 R_1 + R_2 算 τ。' },

    { id: 'bleed', lv: 2, kp: ['时间常数', '一阶电路的响应类型'], t: '检修前要等多久',
      vars: { C: [1000, 470, 2200], R: [47, 100, 22], U0: [310, 540, 310] },
      calc: v => { const tau = v.C * 1e-6 * v.R * 1000; return { tau: P(tau), t: P(tau * Math.log(v.U0 / 36)) }; },
      stem: v => $t`直流母线电容 C = ${v.C} µF，断电时电压 ${v.U0} V，并有 R = ${v.R} kΩ 的泄放电阻。求时间常数，以及电压降到 36 V 以下需要多久。`,
      fig: (el, v) => { const tau = v.C * v.R / 1000; return curve(el, t => v.U0 * E(-t / tau), 4 * tau, v.U0 * 1.1, [[tau, v.U0 * E(-1), 'τ', 0], [tau * Math.log(v.U0 / 36), 36, '36 V', 1]]); },
      ask: [{ l: 'τ =', a: v => v.tau, u: 's' }, { l: '降到 36 V 用时 =', a: v => v.t, u: 's' }],
      hint: ['零输入响应：u = U_0·e^{−t/τ}。'],
      sol: [['时间常数', v => $t`<span class="f">τ = R·C = ${n(v.tau)} s</span>`], ['令 u = 36 V 解出时间', v => $t`<span class="f">t = τ·ln(U_0/36) = ${n(v.t)} s</span>实际检修必须用万用表确认，不能只靠计算。`]],
      chk: '时间应在 2τ 到 3τ 之间。', way: '指数方程两边取对数。', trap: '以为过一个 τ 就安全了。' },

    { id: 'fly', lv: 2, kp: ['储能与换路定则'], t: '继电器线圈断电',
      vars: { U: [12, 24, 5], R: [120, 480, 50], Ro: [10, 20, 4] },
      calc: v => ({ i: P(v.U / v.R), u: P(v.U / v.R * v.Ro * 1000), ud: P(v.U + 0.7) }),
      stem: v => $t`继电器线圈电阻 ${v.R} Ω，接 ${v.U} V 已稳定。开关断开时，断开处按 ${v.Ro} kΩ 漏电电阻估计。求 0+ 时的线圈电流、断开处电压；若线圈并上续流二极管（压降 0.7 V），断开处电压又是多少？`,
      fig: (el, v) => DL.fig(i => relay(el, v, i >= 2, [['L'], ['S1'], ['D']][i])),
      ask: [{ l: 'i_L(0+) =', a: v => v.i, u: 'A' }, { l: '无二极管时断开处电压 =', a: v => v.u, u: 'V' }, { l: '有二极管时 =', a: v => v.ud, u: 'V' }],
      hint: ['0+ 时的电流和断电前一样。'],
      sol: [['断电前稳态：电感相当于短路', v => $t`<span class="f">i_L(0+) = U/R = ${n(v.i)} A</span>`], ['这股电流只能流过漏电电阻', v => $t`<span class="f">u = i·R_{漏} = ${n(v.u)} V</span>`], ['有二极管时，线圈电压被钳在 0.7 V', v => $t`<span class="f">u = U + 0.7 = ${n(v.ud)} V</span>`]],
      chk: '无二极管时的电压远大于电源电压。', way: '0+ 时把电感看作电流源。', trap: '认为断开后电压最多等于电源电压。' },

    { id: 'resp', lv: 2, kp: ['一阶电路的响应类型', '三要素法'], t: '零输入、零状态与全响应',
      vars: { Us: [10, 12, 20], U0: [4, 8, 5], R: [2, 5, 1], C: [500, 200, 1000] },
      calc: v => ({ tau: P(v.R * v.C / 1000), zi: P(v.U0 * E(-1)), zs: P(v.Us * (1 - E(-1))), all: P(v.U0 * E(-1) + v.Us * (1 - E(-1))) }),
      stem: v => $t`电容已有电压 ${v.U0} V，t = 0 时经 R = ${v.R} kΩ 接到 U_s = ${v.Us} V，C = ${v.C} µF。求 t = τ 时的零输入分量、零状态分量和电容电压。`,
      fig: (el, v) => DL.fig(i => rc1(el, v, [['C'], ['U', 'R'], ['U', 'R', 'C']][i])),
      ask: [{ l: '零输入分量 =', a: v => v.zi, u: 'V' }, { l: '零状态分量 =', a: v => v.zs, u: 'V' }, { l: 'u_C(τ) =', a: v => v.all, u: 'V' }],
      hint: ['分别令电源为零、初值为零。'],
      sol: [['零输入：没有电源，只靠初始电压放电', v => $t`<span class="f">U_0·e^{−1} = ${n(v.zi)} V</span>`], ['零状态：初值为零，从 0 充向 U_s', v => $t`<span class="f">U_s·(1 − e^{−1}) = ${n(v.zs)} V</span>`], ['线性电路，两者相加就是全响应', v => $t`<span class="f">u_C = ${n(v.all)} V</span>`]],
      chk: '和三要素法 U_s + (U_0 − U_s)·e^{−1} 一致。', way: '全响应 = 零输入 + 零状态 = 稳态分量 + 暂态分量。', trap: '把两种分解方式混在一起。' },

    { id: 'seq', lv: 3, kp: ['三要素法', '储能与换路定则'], t: '先充电、再放电',
      vars: { U: [10, 12, 24], R1: [1, 2, 1], C: [1000, 500, 100], t1: [1, 2, 0.1], R2: [2, 4, 3], t2: [2, 1, 0.3] },
      calc: v => { const a = v.U * (1 - E(-v.t1 / (v.R1 * v.C / 1000))); return { a: P(a), b: P(a * E(-v.t2 / (v.R2 * v.C / 1000))) }; },
      stem: v => $t`C = ${v.C} µF 原来无电。t = 0 时 S_1 合上经 R_1 = ${v.R1} kΩ 向 U = ${v.U} V 充电；t = ${n(v.t1)} s 时 S_1 断开、S_2 合上经 R_2 = ${v.R2} kΩ 放电。求切换瞬间的电压，以及再过 ${n(v.t2)} s 时的电压。`,
      fig: (el, v) => DL.fig(i => two(el, v, i === 1 ? 2 : 1, [['R1', 'C'], ['R2', 'C']][i])),
      ask: [{ l: '切换瞬间 u_C =', a: v => v.a, u: 'V' }, { l: '放电后 u_C =', a: v => v.b, u: 'V' }],
      hint: ['第二段的初值就是第一段的末值。'],
      sol: [['第一段：零状态充电', v => $t`<span class="f">τ_1 = R_1·C = ${n(v.R1 * v.C / 1000)} s，u_C = U·(1 − e^{−t₁/τ₁}) = ${n(v.a)} V</span>`], ['第二段：电压连续，作为放电初值', v => $t`<span class="f">τ_2 = R_2·C = ${n(v.R2 * v.C / 1000)} s，u_C = ${n(v.a)}·e^{−t₂/τ₂} = ${n(v.b)} V</span>`]],
      chk: '两段在切换点接得上。', way: '多次换路逐段做三要素，上一段末值是下一段初值。', trap: '第一段还没充满就当成充满了。' },

    { id: 'timer', lv: 3, kp: ['三要素法', '时间常数'], t: '按延时要求选电阻',
      vars: { T: [30, 10, 60], C: [470, 100, 1000], U: [12, 5, 12], Uth: [8, 3.3, 6] },
      calc: v => ({ R: P(v.T / (v.C * 1e-6 * Math.log(v.U / (v.U - v.Uth))) / 1000) }),
      stem: v => $t`延时电路：电容 ${v.C} µF 从 0 经电阻向 ${v.U} V 充电，电压达到 ${n(v.Uth)} V 时比较器动作。要求延时 ${v.T} s，电阻应取多大？`,
      fig: (el, v) => { const tau = v.T / Math.log(v.U / (v.U - v.Uth)); return curve(el, t => v.U * (1 - E(-t / tau)), v.T * 2.2, v.U * 1.15, [[v.T, v.Uth, '动作时刻', 0]]); },
      ask: [{ l: 'R =', a: v => v.R, u: 'kΩ' }],
      hint: ['先写 u_C(t)，再令它等于门限。'],
      sol: [['写出充电曲线', '<span class="f">u_C = U·(1 − e^{−t/(RC)})</span>'], ['令 t = T 时等于门限，解出时间常数', v => $t`<span class="f">τ = T / ln[U/(U − U_{th})] = ${n(v.T / Math.log(v.U / (v.U - v.Uth)), 2)} s</span>`], ['除以电容量', v => $t`<span class="f">R = τ/C = ${n(v.R, 2)} kΩ</span>电解电容误差大，实际常留可调余量。`]],
      chk: '把 R 代回去，T 时刻电压应等于门限。', way: '到达某电压的时间用对数解。', trap: '直接令 τ = T。' }
  ]);
})();
