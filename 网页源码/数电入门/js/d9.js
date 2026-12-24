/* 第 9 章习题。波形图随解答步骤逐段画出。 */
(function () {
  const LN2 = Math.LN2;
  /* 通用曲线图：curves(k) 返回要画的 [点列, 颜色]，k 是解答进度（0 = 还没开始） */
  function plot(el, range, curves, marks) {
    let k = 0;
    const P = U.canvas(el, 190, o => {
      const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, range);
      (marks ? marks() : []).forEach(m => U.hline(x, F, m, U.C.mut, [4, 4], 1));
      curves(k).forEach(c => U.path(x, F, c[0], c[1], 2.3));
    });
    return { step: i => { k = i + 1; P.redraw(); } };
  }
  const exp = (t0, t1, u0, uinf, tau) => [...Array(61)].map((_, i) => { const t = t0 + (t1 - t0) * i / 60; return [t, uinf + (u0 - uinf) * Math.exp(-(t - t0) / tau)]; });

  Drill.add('ch9', [
    { id: 'rc', lv: 1, kp: ['RC 充放电'], t: '充到一半要多久',
      vars: { r: [10, 47, 100], c: [100, 10, 22] }, calc: v => { const tau = v.r * 1e3 * v.c * 1e-6; return { tau: +tau.toPrecision(3), h: +(tau * LN2).toPrecision(3) }; },
      stem: v => $t`电容 ${v.c} µF 从 0 开始经 ${v.r} kΩ 充电到电源电压。时间常数是多少秒？充到电源电压的一半要多少秒？`,
      fig: (el, v) => plot(el, { xr: [0, 4], yr: [0, 1.1], xlabel: 't / τ', ylabel: 'u/U' }, k => k ? [[exp(0, k > 1 ? 4 : 1, 0, 1, 1), U.C.blue]] : [], () => [0.5]),
      ask: [{ l: 'τ =', a: v => v.tau, u: 's' }, { l: 't_{1/2} =', a: v => v.h, u: 's' }],
      hint: ['τ = R·C。', '一半对应 ln 2 个时间常数。'],
      sol: [['时间常数', v => $t`<span class="f">τ = ${v.r} kΩ × ${v.c} µF = ${v.tau} s</span>`], ['解指数方程', v => $t`<span class="f">1 − e^{−t/τ} = 0.5 → t = τ·ln 2 = ${v.h} s</span>`]],
      way: 't = τ·ln[(U_∞ − U_0)/(U_∞ − U_1)]。', trap: '把一半的时间当成 τ/2。' },

    { id: 'pins', lv: 1, kp: ['555 内部结构'], t: '读 555 的功能表',
      vars: { k: [0, 1, 2, 3] }, calc: v => { const c = [[2, 4, 1], [5, 7, 1], [5, 4, 1], [2, 4, 0]][v.k]; return { tr: c[0], th: c[1], rs: c[2], a: [0, 1, 2, 1][v.k] }; },
      stem: v => $t`555 的电源 9 V。触发端（2 脚）${v.tr} V，阈值端（6 脚）${v.th} V，复位端（4 脚）为${v.rs ? $t('高电平') : $t('低电平')}。输出端如何？`,
      fig: (el, v) => { const T = SD.table(el, ['条件', '输出'], [['RESET 为低', '低'], ['TRIG < 3 V', '高'], ['THRES > 6 V 且 TRIG > 3 V', '低'], ['其他', '保持']]); return { step: i => T.hl(i < 0 ? null : [[1, 2, 3, 0][v.k]]) }; },
      ask: [{ q: '输出：', o: ['高电平', '低电平', '保持原状态'], a: v => v.a, why: [] }],
      hint: ['先看复位端，再看触发端，最后看阈值端。'],
      sol: [['两个门限', () => $t('9 V 的三分之一和三分之二是 3 V 和 6 V。')], ['对照功能表', v => v.rs === 0 ? $t('复位端为低，优先级最高，输出为低。') : v.tr < 3 ? $t`触发端 ${v.tr} V 低于 3 V，输出置高。` : v.th > 6 ? $t`阈值端 ${v.th} V 高于 6 V 且触发端高于 3 V，输出置低。` : $t('两个比较器都不动作，保持。')]],
      way: '优先级：RESET > TRIG > THRES。', trap: '忽略复位端。' },

    { id: 'sch', lv: 1, kp: ['施密特触发器'], t: '带回差的输出',
      vars: { k: [0, 1, 2] }, calc: v => { const x = [[0, 2, 3.5, 2.5, 1.5, 2.5], [4, 2.5, 1, 2, 3.5, 2.5], [1, 3.5, 2.5, 3.2, 1.8, 2.5]][v.k]; let y = x[0] > 3 ? 1 : 0; const q = x.map(u => (y = u > 3 ? 1 : u < 2 ? 0 : y)); const s = q.join(''), single = x.map(u => u > 2.5 ? 1 : 0).join(''), inv = s.split('').map(c => 1 - c).join(''); const o = [...new Set([single, inv, '010101', '111000'].filter(z => z !== s))]; return { x, xs: SD.list(x), q, s, o: [o[0], s, o[1]] }; },
      stem: v => $t`同相施密特触发器的上门限 3 V、下门限 2 V。输入依次为 ${v.xs} V（两点之间单调变化）。各点处输出依次是什么？`,
      fig: (el, v) => plot(el, { xr: [0, 5], yr: [-1.6, 4.5], xlabel: 'n', ylabel: 'V' }, k => [[v.x.map((u, i) => [i, u]), U.C.ink]].concat(k ? [[v.q.slice(0, k > 1 ? 6 : 3).map((b, i) => [i, b * 0.9 - 1.3]), U.C.red]] : []), () => [2, 3]),
      ask: [{ q: '输出：', o: [v => v.o[0], v => v.o[1], v => v.o[2]], a: 1, why: ['检查两个门限之间的点：应该保持。', '', '再对一下门限。'] }],
      hint: ['超过 3 V 置 1，低于 2 V 置 0，之间保持。'],
      sol: [['前三点', v => $t`输出 ${v.s.slice(0, 3)}。`], ['后三点', v => $t`完整序列 ${v.s}。`]],
      way: '逐点判断，中间区沿用上一个值。', trap: '用 2.5 V 一个门限去判断。' },

    { id: 'mono', lv: 1, kp: ['单稳态触发器'], t: '脉宽',
      vars: { r: [100, 470, 22], c: [47, 22, 220] }, calc: v => ({ t: +(v.r * 1e3 * v.c * 1e-6 * Math.log(3)).toPrecision(3) }),
      stem: v => $t`555 单稳态电路 R = ${v.r} kΩ，C = ${v.c} µF。触发一次，输出高电平持续多少秒？`,
      fig: (el, v) => plot(el, { xr: [0, 2], yr: [-0.6, 1.1], xlabel: 't / τ', ylabel: 'u/U_{CC}' }, k => k ? [[exp(0.2, 0.2 + Math.log(3), 0, 1, 1), U.C.blue], [[[0, -0.5], [0.2, -0.5], [0.2, -0.1], [0.2 + Math.log(3), -0.1], [0.2 + Math.log(3), -0.5], [2, -0.5]], U.C.red]] : [], () => [2 / 3]),
      ask: [{ l: 't_W =', a: v => v.t, u: 's' }],
      hint: ['t_W = R·C·ln 3。'],
      sol: [['从 0 充到 2/3', () => $t('脉宽就是电容从 0 充到 2U_{CC}/3 的时间。')], ['代入', v => $t`<span class="f">t_W = ${v.r} kΩ × ${v.c} µF × 1.099 = ${v.t} s</span>`]],
      way: '单稳态 1.1RC。', trap: '用多谐振荡器的 0.69。' },

    { id: 'asta', lv: 2, kp: ['多谐振荡器', '占空比'], t: '频率和占空比',
      vars: { a: [10, 4.7, 1], b: [47, 10, 68], c: [10, 0.1, 1] }, calc: v => { const T = (v.a + 2 * v.b) * 1e3 * v.c * 1e-6 * LN2; return { f: +(1 / T).toPrecision(3), d: +(100 * (v.a + v.b) / (v.a + 2 * v.b)).toFixed(1) }; },
      stem: v => $t`555 多谐振荡器 R_A = ${v.a} kΩ，R_B = ${v.b} kΩ，C = ${v.c} µF。求频率和占空比。`,
      fig: (el, v) => { const tH = v.a + v.b, tL = v.b, T = tH + tL, h = tH / T; return plot(el, { xr: [0, 2], yr: [0, 1], xlabel: 't / T', ylabel: 'u/U_{CC}' }, k => { if (!k) return []; const out = []; for (let n = 0; n < (k > 1 ? 2 : 1); n++) { out.push([exp(n, n + h, 1 / 3, 1, h / LN2), U.C.blue]); out.push([exp(n + h, n + 1, 2 / 3, 0, (1 - h) / LN2), U.C.red]); } return out; }, () => [1 / 3, 2 / 3]); },
      ask: [{ l: 'f =', a: v => v.f, u: 'Hz' }, { l: 'D =', a: v => v.d, u: '%' }],
      hint: ['充电经两个电阻，放电经 R_B。'],
      sol: [['周期', v => $t`<span class="f">T = 0.693 × (${v.a} + 2 × ${v.b}) kΩ × ${v.c} µF</span>`], ['频率', v => $t`<span class="f">f = 1/T = ${v.f} Hz</span>`], ['占空比', v => $t`<span class="f">D = (${v.a} + ${v.b}) / (${v.a} + 2 × ${v.b}) = ${v.d} %</span>`]],
      way: '先算两段时间，再相加。', trap: 'R_B 只算一次。' },

    { id: 'des', lv: 2, kp: ['多谐振荡器'], t: '按频率选电阻',
      vars: { f: [2, 1000, 50], c: [4.7, 0.1, 1] }, calc: v => ({ r: +(1 / (3 * LN2 * v.f * v.c * 1e-6) / 1e3).toPrecision(3) }),
      stem: v => $t`555 多谐振荡器取 R_A = R_B = R，C = ${v.c} µF，要求频率 ${v.f} Hz。R 应为多少 kΩ？`,
      fig: el => { const T = SD.table(el, ['量', '关系'], [['T', '0.693 (R_A + 2R_B) C'], ['R_A = R_B = R', 'T = 0.693 × 3R × C'], ['R', '1 / (2.08 f C)']]); return { step: i => T.hl(i < 0 ? null : [Math.min(i + 1, 2)]) }; },
      ask: [{ l: 'R =', a: v => v.r, u: 'kΩ' }],
      hint: ['代入后周期里出现 3R。'],
      sol: [['化简周期公式', () => $t('<span class="f">T = 0.693 × 3R·C</span>')], ['解出 R', v => $t`<span class="f">R = 1/(3 × 0.693 × ${v.f} × ${v.c} × 10^{−6}) = ${v.r} kΩ</span>`]],
      way: '把约束代进周期公式再解。', trap: '单位没换算。' },

    { id: 'duty', lv: 2, kp: ['占空比'], t: '要 60 % 的占空比',
      vars: { d: [60, 75, 55], b: [20, 10, 45] }, calc: v => { const D = v.d / 100; return { a: +(v.b * (2 * D - 1) / (1 - D)).toPrecision(3) }; },
      stem: v => $t`555 基本多谐振荡器要得到 ${v.d} % 的占空比，已取 R_B = ${v.b} kΩ。R_A 应为多少 kΩ？`,
      fig: (el, v) => plot(el, { xr: [0, 2], yr: [-0.2, 1.3], xlabel: 't / T', ylabel: 'OUT' }, k => { const p = []; for (let n = 0; n < 2; n++) p.push([n, 0], [n, 1], [n + v.d / 100, 1], [n + v.d / 100, 0], [n + 1, 0]); return [[p, k ? U.C.red : U.C.mut]]; }),
      ask: [{ l: 'R_A =', a: v => v.a, u: 'kΩ' }],
      hint: ['写出占空比公式，解 R_A。'],
      sol: [['列方程', v => $t`<span class="f">(R_A + R_B)/(R_A + 2R_B) = ${v.d / 100}</span>`], ['解出', v => $t`<span class="f">R_A = R_B·(2D − 1)/(1 − D) = ${v.a} kΩ</span>`]],
      chk: () => $t('D 必须大于 0.5，否则 R_A 为负：基本接法做不到。'), way: '占空比只由电阻比决定。', trap: '以为 C 会影响占空比。' },

    { id: 'dis', lv: 2, kp: ['RC 充放电'], t: '上电复位延时',
      vars: { r: [10, 100, 47], c: [10, 1, 4.7], p: [70, 63, 80] }, calc: v => ({ t: +(v.r * 1e3 * v.c * 1e-6 * Math.log(1 / (1 - v.p / 100)) * 1000).toPrecision(3) }),
      stem: v => $t`复位电路：R = ${v.r} kΩ 上拉，C = ${v.c} µF 对地。上电后复位引脚电压达到电源的 ${v.p} % 时芯片退出复位。复位持续多少毫秒？`,
      fig: (el, v) => plot(el, { xr: [0, 3], yr: [0, 1.1], xlabel: 't / τ', ylabel: 'u/U' }, k => k ? [[exp(0, 3, 0, 1, 1), U.C.blue]] : [], () => [v.p / 100]),
      ask: [{ l: 't =', a: v => v.t, u: 'ms' }],
      hint: ['从 0 充向电源电压。'],
      sol: [['列式', v => $t`<span class="f">1 − e^{−t/τ} = ${v.p / 100}</span>`], ['解出', v => $t`<span class="f">t = R·C·ln[1/(1 − ${v.p / 100})] = ${v.t} ms</span>`]],
      way: '同一个指数公式。', trap: '直接用 τ 乘百分数。' },

    { id: 'ctrl', lv: 3, kp: ['555 内部结构', '多谐振荡器'], t: '控制端改变频率',
      vars: { vc: [6, 8, 4], a: [10, 10, 10], b: [10, 10, 10], c: [1, 1, 1] }, calc: v => { const U0 = 12, th = (v.a + v.b) * 1e3 * v.c * 1e-6 * Math.log((U0 - v.vc / 2) / (U0 - v.vc)), tl = v.b * 1e3 * v.c * 1e-6 * LN2; return { f: +(1 / (th + tl)).toPrecision(3), th: +(th * 1000).toPrecision(3), tl: +(tl * 1000).toPrecision(3) }; },
      stem: v => $t`555 多谐振荡器，电源 12 V，R_A = R_B = 10 kΩ，C = 1 µF。控制端（5 脚）外加 ${v.vc} V。求频率。`,
      fig: (el, v) => plot(el, { xr: [0, 4], yr: [0, 12], xlabel: 't / τ', ylabel: 'u_C / V' }, k => { if (!k) return []; const a = Math.log((12 - v.vc / 2) / (12 - v.vc)), b = LN2 / 2; return [[exp(0, a, v.vc / 2, 12, 1), U.C.blue], [exp(a, a + b, v.vc, 0, 0.5), U.C.red]]; }, () => [v.vc, v.vc / 2]),
      ask: [{ l: 'f =', a: v => v.f, u: 'Hz' }],
      hint: ['新门限是 U_V 和 U_V/2。', '充电趋向仍是 12 V。'],
      sol: [['新门限', v => $t`上门限 ${v.vc} V，下门限 ${v.vc / 2} V。`], ['充电时间', v => $t`<span class="f">t_H = 20 kΩ × 1 µF × ln[(12 − ${v.vc / 2})/(12 − ${v.vc})] = ${v.th} ms</span>`], ['放电时间与频率', v => $t`<span class="f">t_L = 10 kΩ × 1 µF × ln 2 = ${v.tl} ms，f = ${v.f} Hz</span>`]],
      way: '门限变了就回到通式。', trap: '仍然套用 1.44 公式。' },

    { id: 'two', lv: 3, kp: ['单稳态触发器', '施密特触发器'], t: '两级单稳态：延时后出脉冲',
      vars: { d: [2, 5, 1], w: [0.5, 1, 0.2] }, calc: v => ({ r1: +(v.d / (Math.log(3) * 10e-6) / 1e3).toPrecision(3), r2: +(v.w / (Math.log(3) * 10e-6) / 1e3).toPrecision(3) }),
      stem: v => $t`要求：按钮按下后延时 ${v.d} s，然后输出宽 ${v.w} s 的脉冲。用两级 555 单稳态实现（第一级的下降沿触发第二级），两个电容都取 10 µF。求 R_1、R_2。`,
      fig: (el, v) => plot(el, { xr: [0, v.d + v.w + 1], yr: [0, 3.3], xlabel: 't / s' }, k => { const p1 = [[0, 1.8], [0.3, 1.8], [0.3, 2.6], [0.3 + v.d, 2.6], [0.3 + v.d, 1.8], [v.d + v.w + 1, 1.8]], p2 = [[0, 0.3], [0.3 + v.d, 0.3], [0.3 + v.d, 1.1], [0.3 + v.d + v.w, 1.1], [0.3 + v.d + v.w, 0.3], [v.d + v.w + 1, 0.3]]; return (k > 0 ? [[p1, U.C.blue]] : []).concat(k > 1 ? [[p2, U.C.red]] : []); }),
      ask: [{ l: 'R_1 =', a: v => v.r1, u: 'kΩ' }, { l: 'R_2 =', a: v => v.r2, u: 'kΩ' }],
      hint: ['第一级的脉宽就是延时。'],
      sol: [['第一级定延时', v => $t`<span class="f">R_1 = ${v.d} s / (1.099 × 10 µF) = ${v.r1} kΩ</span>`], ['第二级定脉宽', v => $t`<span class="f">R_2 = ${v.w} s / (1.099 × 10 µF) = ${v.r2} kΩ</span>`], ['级间接法', () => $t('第一级输出经微分电路接第二级触发端，使触发脉冲比第二级脉宽短。')]],
      way: '延时 = 第一级脉宽。', trap: '把第一级输出直接长时间拉低第二级触发端。' },

    { id: 'osc', lv: 3, kp: ['施密特触发器', '多谐振荡器'], t: '一只反相器做振荡器',
      vars: { r: [10, 47, 100], c: [100, 10, 1] }, calc: v => { const U0 = 5, hi = 3, lo = 2, tau = v.r * 1e3 * v.c * 1e-9, T = tau * (Math.log((U0 - lo) / (U0 - hi)) + Math.log(hi / lo)); return { f: +(1 / T / 1000).toPrecision(3), k: +(Math.log(1.5) * 2).toFixed(3) }; },
      stem: v => $t`施密特反相器的输出经 R = ${v.r} kΩ 接回输入，输入对地接 C = ${v.c} nF。电源 5 V，输出高低电平按 5 V 和 0 V 计，门限 3 V 和 2 V。振荡频率是多少 kHz？`,
      fig: (el, v) => plot(el, { xr: [0, 2.5], yr: [0, 5.2], xlabel: 't / τ', ylabel: 'u_i / V' }, k => { if (!k) return []; const h = Math.log(1.5), out = []; let t = 0; for (let n = 0; n < (k > 1 ? 3 : 1); n++) { out.push([exp(t, t + h, 2, 5, 1), U.C.blue]); t += h; out.push([exp(t, t + h, 3, 0, 1), U.C.red]); t += h; } return out; }, () => [2, 3]),
      ask: [{ l: 'f =', a: v => v.f, u: 'kHz' }],
      hint: ['输入在 2 V 和 3 V 之间来回。', '充电趋向 5 V，放电趋向 0 V。'],
      sol: [['充电段', () => $t('<span class="f">t_1 = τ·ln[(5 − 2)/(5 − 3)] = τ·ln 1.5</span>')], ['放电段', () => $t('<span class="f">t_2 = τ·ln(3/2) = τ·ln 1.5</span>')], ['频率', v => $t`<span class="f">f = 1/(${v.k}·R·C) = ${v.f} kHz</span>`]],
      way: '施密特振荡器：门限决定系数，RC 决定尺度。', trap: '套 555 的公式。' }
  ]);
})();
