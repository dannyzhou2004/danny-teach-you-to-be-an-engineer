/* 第 11 章习题：相序、星形与三角形、三相功率、不对称与中线、两表法 */
(function () {
  const { n } = DL, P = x => +x.toFixed(6), PI = Math.PI, D2R = PI / 180, RT3 = Math.sqrt(3), W0 = 100 * PI;
  const ang = (m, a) => ({ re: m * Math.cos(a * D2R), im: m * Math.sin(a * D2R) });
  const lit = (S, list) => { S.light(list || []); return S; };
  const X = (id, k, at, l, txt, more) => Object.assign({ id, k, at, l, txt, v: 1 }, more || {});
  /* 星形：三个负载接 A、B、C；neu 为 null 时不画中线，true/false 为接通/断开 */
  const star = (el, z, neu, light, kind) => {
    const parts = [0, 1, 2].map(i => X(['ZA', 'ZB', 'ZC'][i], kind || 'R', [8, 2 + i * 6, 16, 2 + i * 6], ['Z_A', 'Z_B', 'Z_C'][i], z[i] || ''));
    const wires = [[[3, 2], [8, 2]], [[3, 8], [8, 8]], [[3, 14], [8, 14]], [[16, 2], [19, 2]], [[16, 8], [19, 8]], [[16, 14], [19, 14]], [[19, 2], [19, 18]]];
    if (neu != null) { parts.push(X('S', 'S', [8, 18, 16, 18], '中线', '', { on: neu })); wires.push([[3, 18], [8, 18]], [[16, 18], [19, 18]]); }
    else wires[wires.length - 1] = [[19, 2], [19, 14]];
    return lit(DL.sch(el, { w: 23, h: 20, min: 10, color: false, wires, notes: [{ at: [2, 2.4], t: 'A', an: 'end' }, { at: [2, 8.4], t: 'B', an: 'end' }, { at: [2, 14.4], t: 'C', an: 'end' }].concat(neu != null ? [{ at: [2, 18.4], t: 'N', an: 'end' }] : []), parts }, false), light);
  };
  const delta = (el, t, light, openCA) => {
    const parts = [X('AB', 'R', [12, 2, 12, 9], 'Z_{AB}', t), X('BC', 'R', [12, 9, 12, 16], 'Z_{BC}', t)];
    if (!openCA) parts.push(X('CA', 'R', [19, 2, 19, 16], 'Z_{CA}', t, { side: -1 }));
    const wires = [[[3, 2], [openCA ? 12 : 19, 2]], [[3, 9], [12, 9]], [[3, 16], [openCA ? 12 : 19, 16]]];
    return lit(DL.sch(el, { w: 24, h: 18, min: 10, color: false, wires, notes: [{ at: [2, 2.4], t: 'A', an: 'end' }, { at: [2, 9.4], t: 'B', an: 'end' }, { at: [2, 16.4], t: 'C', an: 'end' }], parts }, false), light);
  };
  const ph = (el, list, max) => DL.cfig(el, 250, (o, s) => { U.phasor(o.ctx, { x: 0, y: 0, w: o.w, h: o.h }, list.filter(([, at]) => s >= at).map(([p]) => p), { max, axes: false }); });
  const v3 = (m, l, at) => [0, -120, 120].map((a, i) => [Object.assign({ c: ['red', 'gold', 'blue'][i], l: l[i] }, ang(m[i], a + 90)), at]);

  Drill.add('ch11', [
    { id: 'seq', lv: 1, kp: ['三相电源与相序'], t: '写出另外两相和线电压',
      vars: { U: [230, 100, 127], a: [0, 30, -20] },
      calc: v => ({ b: P(((v.a - 120 + 540) % 360) - 180), c: P(((v.a + 120 + 540) % 360) - 180), ab: v.a + 30, UL: P(v.U * RT3) }),
      stem: v => $t`对称正相序三相电源，U̇_{A} = ${v.U}∠${n(v.a)}° V。写出 B、C 相的初相角，以及线电压 U̇_{AB} 的有效值和初相角（角度取 −180° 到 180°）。`,
      fig: (el, v) => ph(el, [[Object.assign({ c: 'red', l: 'U_A' }, ang(v.U, v.a)), -1], [Object.assign({ c: 'gold', l: 'U_B' }, ang(v.U, v.a - 120)), 0], [Object.assign({ c: 'blue', l: 'U_C' }, ang(v.U, v.a + 120)), 0], [{ re: ang(v.U, v.a).re - ang(v.U, v.a - 120).re, im: ang(v.U, v.a).im - ang(v.U, v.a - 120).im, from: [ang(v.U, v.a - 120).re, ang(v.U, v.a - 120).im], c: 'ink', l: 'U_{AB}' }, 1]], v.U * 1.6),
      ask: [{ l: 'B 相角 =', a: v => v.b, u: '°', abs: 0.1 }, { l: 'C 相角 =', a: v => v.c, u: '°', abs: 0.1 }, { l: 'U_{AB} =', a: v => v.UL, u: 'V' }, { l: 'U_{AB} 的角 =', a: v => v.ab, u: '°', abs: 0.1 }],
      hint: ['正相序：B 滞后 A 120°，C 超前 A 120°。'],
      sol: [['先写 B、C 两相：对称电源三相大小相同，正相序时 B 比 A 滞后 120°，C 比 A 超前 120°',v => $t`<span class="f">U̇_{B} = ${v.U}∠${n(v.b)}° V，U̇_{C} = ${v.U}∠${n(v.c)}° V</span>`], ['线电压 U_{AB} 是 A、B 两相电压的相量差，所以大小是相电压的√3倍，角度比 A 相超前 30°',v => $t`<span class="f">U̇_{AB} = √3·${v.U}∠(${n(v.a)}° + 30°) = ${n(v.UL, 1)}∠${n(v.ab)}° V</span>`]],
      chk: '三个线电压也互差 120°。', way: '先相后线，乘 √3、加 30°。', trap: '把 B 相写成超前。' },

    { id: 'ybal', lv: 1, kp: ['星形联结线相关系', '对称三相功率'], t: '星形对称负载',
      vars: { U: [400, 380, 208], R: [30, 6, 12], X: [40, 8, 5] },
      calc: v => { const up = v.U / RT3, z = Math.hypot(v.R, v.X), I = up / z; return { up: P(up), I: P(I), P: P(3 * I * I * v.R) }; },
      stem: v => $t`线电压 ${v.U} V 的对称三相电源接星形负载，每相 Z = ${v.R} + j${v.X} Ω。求相电压、线电流和三相总有功功率。`,
      fig: (el, v) => DL.fig(i => star(el, [0, 1, 2].map(() => v.R + ' + j' + v.X + ' Ω'), null, [['ZA'], ['ZA'], ['ZA', 'ZB', 'ZC']][i], 'Z')),
      ask: [{ l: '相电压 =', a: v => v.up, u: 'V' }, { l: '线电流 =', a: v => v.I, u: 'A' }, { l: '总功率 =', a: v => v.P, u: 'W' }],
      hint: ['对称时只算一相。'],
      sol: [['先求每相负载承受的电压：负载接在相线和中性点之间，对称时只有线电压的√3分之一',v => $t`<span class="f">U_P = U_L/√3 = ${n(v.up, 1)} V</span>`], ['用相电压除以每相阻抗的大小得到电流；星形里相线和负载串联，它也就是线电流',v => $t`<span class="f">I = U_P/|Z| = ${n(v.I)} A</span>`], ['只有电阻部分消耗有功功率，三相情况完全一样，所以算出一相的再乘以三',v => $t`<span class="f">P = 3·I²·R = ${n(v.P, 0)} W</span>`]],
      chk: '与 √3 U_L I_L cos φ 一致。', way: '画单相等效电路。', trap: '用线电压直接除以阻抗。' },

    { id: 'dbal', lv: 1, kp: ['三角形联结线相关系', '对称三相功率'], t: '三角形对称负载',
      vars: { U: [400, 230, 380], R: [40, 8, 16], X: [30, 6, 12] },
      calc: v => { const z = Math.hypot(v.R, v.X), ip = v.U / z; return { ip: P(ip), il: P(ip * RT3), P: P(3 * ip * ip * v.R) }; },
      stem: v => $t`线电压 ${v.U} V，三角形负载每相 Z = ${v.R} + j${v.X} Ω。求相电流、线电流和总有功功率。`,
      fig: (el, v) => DL.fig(i => delta(el, v.R + ' + j' + v.X + ' Ω', [['AB'], ['AB', 'CA'], ['AB', 'BC', 'CA']][i])),
      ask: [{ l: '相电流 =', a: v => v.ip, u: 'A' }, { l: '线电流 =', a: v => v.il, u: 'A' }, { l: '总功率 =', a: v => v.P, u: 'W' }],
      hint: ['每相直接承受线电压。'],
      sol: [['先求相电流：三角形里每相负载直接跨在两根相线之间，承受的就是线电压',v => $t`<span class="f">I_P = U_L/|Z| = ${n(v.ip)} A</span>`], ['每根相线连着两相负载，线电流是两个相电流的相量差，对称时是相电流的√3倍',v => $t`<span class="f">I_L = √3·I_P = ${n(v.il)} A</span>`], ['有功功率只在电阻上消耗，用相电流算出一相的 I²R，三相相同再乘以三', v => $t`<span class="f">P = 3·I_P²·R = ${n(v.P, 0)} W</span>`]],
      chk: '与 √3 U_L I_L cos φ 一致。', way: '三角形先算相电流。', trap: '把 √3 用在电压上。' },

    { id: 'yd', lv: 1, kp: ['三角形联结线相关系', '对称三相功率'], t: '星形改三角形',
      vars: { U: [400, 400, 208], R: [20, 53, 10] },
      calc: v => ({ Y: P(v.U * v.U / v.R / 1000), D: P(3 * v.U * v.U / v.R / 1000) }),
      stem: v => $t`三只 ${v.R} Ω 电热丝接线电压 ${v.U} V。分别求接成星形和三角形时的总功率。`,
      fig: (el, v) => DL.fig(i => i >= 1 ? delta(el, v.R + ' Ω', i === 1 ? ['AB', 'BC', 'CA'] : []) : star(el, [0, 1, 2].map(() => v.R + ' Ω'), null, i === 0 ? ['ZA', 'ZB', 'ZC'] : [])),
      ask: [{ l: '星形功率 =', a: v => v.Y, u: 'kW' }, { l: '三角形功率 =', a: v => v.D, u: 'kW' }],
      hint: ['关键是每只电热丝实际承受多大电压。'],
      sol: [['接成星形时每只电热丝只承受相电压，用它算出单只的功率，再乘以三',v => $t`<span class="f">P_Y = 3·(U_L/√3)²/R = U_L²/R = ${n(v.Y)} kW</span>`], ['改成三角形后每只电热丝直接跨在线电压上，电压变高了，功率要按线电压重新算',v => $t`<span class="f">P_Δ = 3·U_L²/R = ${n(v.D)} kW</span>`], ['把两个功率相除，电压和电阻全都约掉，所以换哪组数字这个比值都一样','P_Δ/P_Y = 3。']],
      chk: '比值与阻值无关。', way: '电热功率看元件两端电压。', trap: '以为比值是 √3。' },

    { id: 'motor', lv: 1, kp: ['对称三相功率'], t: '由电机铭牌求线电流',
      vars: { P: [4, 7.5, 2.2], e: [0.85, 0.88, 0.8], c: [0.82, 0.85, 0.8], U: [400, 400, 400] },
      calc: v => { const pin = v.P * 1000 / v.e; return { pin: P(pin / 1000), I: P(pin / (RT3 * v.U * v.c)) }; },
      stem: v => $t`三相电动机输出机械功率 ${n(v.P)} kW，效率 ${n(v.e)}，功率因数 ${n(v.c)}，接 ${v.U} V 线电压。求输入电功率和线电流。`,
      fig: (el, v) => DL.fig(i => star(el, ['M', 'M', 'M'], null, [['ZA', 'ZB', 'ZC'], ['ZA']][i], 'R')),
      ask: [{ l: '输入功率 =', a: v => v.pin, u: 'kW' }, { l: '线电流 =', a: v => v.I, u: 'A' }],
      hint: ['铭牌功率是输出功率。'],
      sol: [['铭牌功率是轴上输出的机械功率，电机本身有损耗，所以要除以效率才是输入的电功率',v => $t`<span class="f">P_1 = P_2/η = ${n(v.pin)} kW</span>`], ['把三相功率公式反过来解出线电流：公式用的是线电压和线电流，与绕组接法无关',v => $t`<span class="f">I_L = P_1/(√3·U_L·cos φ) = ${n(v.I, 2)} A</span>`]],
      chk: '线电流和接法无关。', way: '功率链：输出除效率得输入。', trap: '把铭牌功率当输入功率。' },

    { id: 'unbn', lv: 2, kp: ['不对称与中线'], t: '有中线的不对称负载',
      vars: { a: [23, 46, 11.5], b: [46, 46, 23], c: [46, 23, 46] },
      calc: v => { const I = [v.a, v.b, v.c].map(r => 230 / r), z = I.map((m, k) => ang(m, [0, -120, 120][k])); return { ia: P(I[0]), ib: P(I[1]), ic: P(I[2]), N: P(Math.hypot(z[0].re + z[1].re + z[2].re, z[0].im + z[1].im + z[2].im)) }; },
      stem: v => $t`230/400 V 三相四线系统，三相接电阻 R_A = ${n(v.a)} Ω、R_B = ${n(v.b)} Ω、R_C = ${n(v.c)} Ω。求各相电流和中线电流有效值。`,
      fig: (el, v) => DL.fig(i => star(el, [n(v.a) + ' Ω', n(v.b) + ' Ω', n(v.c) + ' Ω'], true, [['ZA', 'ZB', 'ZC'], ['S']][i])),
      ask: [{ l: 'I_A =', a: v => v.ia, u: 'A' }, { l: 'I_B =', a: v => v.ib, u: 'A' }, { l: 'I_C =', a: v => v.ic, u: 'A' }, { l: 'I_N =', a: v => v.N, u: 'A' }],
      hint: ['有中线时每相电压仍是 230 V；中线电流是三个相量之和。'],
      sol: [['中线把负载中性点固定住，每相照样承受完整的相电压，所以三相可以分别用欧姆定律算',v => $t`<span class="f">I_A = ${n(v.ia)} A，I_B = ${n(v.ib)} A，I_C = ${n(v.ic)} A</span>`], ['中线要把三相电流一起带回去，它们相位互差 120°，必须按相量相加，不能直接加',v => $t`<span class="f">I_N = |İ_{A} + İ_{B} + İ_{C}| = ${n(v.N)} A</span>`]],
      chk: '中线电流远小于三者代数和。', way: '中线电流要做相量和。', trap: '把三个有效值直接相加。' },

    { id: 'broken', lv: 2, kp: ['不对称与中线'], t: '中线断开后的电压',
      vars: { R: [23, 46, 100], k: [2, 4, 10] },
      calc: v => { const g = [1, 1 / v.k, 1 / v.k], G = g[0] + g[1] + g[2], un = 230 * (1 - 1 / v.k) / G, b = Math.hypot(-115 - un, 230 * RT3 / 2); return { un: P(un), a: P(230 - un), b: P(b) }; },
      stem: v => $t`230/400 V 系统星形负载：R_A = ${v.R} Ω，R_B = R_C = ${v.R * v.k} Ω。中线断开，求中性点位移电压和各相负载实际电压。`,
      fig: (el, v) => DL.fig(i => star(el, [v.R + ' Ω', v.R * v.k + ' Ω', v.R * v.k + ' Ω'], false, [['S'], ['ZA'], ['ZB', 'ZC']][i])),
      ask: [{ l: '|U_N| =', a: v => v.un, u: 'V' }, { l: 'U_A =', a: v => v.a, u: 'V' }, { l: 'U_B = U_C =', a: v => v.b, u: 'V' }],
      hint: ['用节点电压法求负载中性点电位。'],
      sol: [['没有中线，负载中性点的电位就不再固定，先用节点电压法求出它偏移了多少',v => $t`<span class="f">U̇_{N} = Σ(G_k U̇_{k})/ΣG_k = ${n(v.un, 1)}∠0° V</span>`], ['A 相负载接在 A 线和偏移后的中性点之间，两个电压同相位，可以直接相减',v => $t`<span class="f">U_A = 230 − ${n(v.un, 1)} = ${n(v.a, 1)} V</span>`], ['B 相电源电压和中性点偏移电压不同相，要做相量减法再取大小；C 相和它对称',v => $t`<span class="f">U_B = |230∠−120° − U̇_{N}| = ${n(v.b, 1)} V</span>`]],
      chk: '轻载相电压高于 230 V。', way: '先求位移，再做相量减法。', trap: '认为各相仍是 230 V。' },

    { id: 'w2', lv: 2, kp: ['两表法'], t: '由两只表的读数求 P、Q',
      vars: { a: [3000, 5000, 4000], b: [1500, 5000, 1000] },
      calc: v => { const p = v.a + v.b, q = RT3 * (v.a - v.b); return { P: p, Q: P(q), pf: P(p / Math.hypot(p, q)) }; },
      stem: v => $t`对称三相负载用两表法测量，读数 P_1 = ${v.a} W，P_2 = ${v.b} W。求总有功功率、无功功率和功率因数。`,
      fig: (el, v) => DL.cfig(el, 220, (o, s) => {
        const p = v.a + v.b, q = RT3 * (v.a - v.b), k = Math.min((o.w - 130) / p, (o.h - 60) / Math.max(q, 1)), x = o.ctx, ox = 50, oy = o.h - 34;
        if (s >= 0) { U.arrow(x, ox, oy, ox + p * k, oy, U.C.blue, 3); U.text(x, 'P = ' + p + ' W', ox + p * k / 2, oy + 16, U.C.blue, 'center', 13, 700); }
        if (s >= 1 && q > 0) { U.arrow(x, ox + p * k, oy, ox + p * k, oy - q * k, U.C.gold, 3); U.text(x, 'Q', ox + p * k + 10, oy - q * k / 2, U.C.gold, 'left', 14, 700); }
        if (s >= 2) U.arrow(x, ox, oy, ox + p * k, oy - q * k, U.C.red, 3);
        if (s < 0) { U.text(x, 'P_1 = ' + v.a + ' W', o.w / 2, o.h / 2 - 12, U.C.ink, 'center', 15, 700); U.text(x, 'P_2 = ' + v.b + ' W', o.w / 2, o.h / 2 + 12, U.C.ink, 'center', 15, 700); }
      }),
      ask: [{ l: 'P =', a: v => v.P, u: 'W' }, { l: 'Q =', a: v => v.Q, u: 'var', abs: 1 }, { l: 'cos φ =', a: v => v.pf, abs: 0.002 }],
      hint: ['和给出 P，差给出 Q。'],
      sol: [['先把两块表的读数带符号相加：三线制里两表读数的代数和正好是三相总有功功率',v => $t`<span class="f">P = P_1 + P_2 = ${v.P} W</span>`], ['负载对称时，两表读数之差与无功功率成正比，再乘上√3就得到总无功功率',v => $t`<span class="f">Q = √3·(P_1 − P_2) = ${n(v.Q, 0)} var</span>`], ['有功和无功组成功率直角三角形，有功除以斜边（视在功率）就是功率因数', v => $t`<span class="f">cos φ = P/√(P² + Q²) = ${n(v.pf)}</span>`]],
      chk: '两表相等时 cos φ = 1。', way: '记住和与差。', trap: '把读数差直接当 Q。' },

    { id: 'w1', lv: 2, kp: ['两表法', '对称三相功率'], t: '预测两只表的读数',
      vars: { U: [400, 380, 400], I: [10, 5, 4], f: [30, 60, 75] },
      calc: v => ({ a: P(v.U * v.I * Math.cos((v.f - 30) * D2R)), b: P(v.U * v.I * Math.cos((v.f + 30) * D2R)) }),
      stem: v => $t`线电压 ${v.U} V、线电流 ${v.I} A、阻抗角 ${v.f}° 的对称负载。功率表接在 A、B 线，电压参考 C 线，正序供电。求两只表读数。`,
      fig: (el, v) => ph(el, v3([v.U, v.U, v.U], ['U_A', 'U_B', 'U_C'], -1).concat([[Object.assign({ c: 'ink', l: 'I_A', dash: [4, 4] }, ang(v.U * 0.7, 90 - v.f)), 0]]), v.U * 1.25),
      ask: [{ l: 'P_1 =', a: v => v.a, u: 'W', abs: 2 }, { l: 'P_2 =', a: v => v.b, u: 'W', abs: 2 }],
      hint: ['P_1 = U_L I_L cos(φ − 30°)，P_2 = U_L I_L cos(φ + 30°)。'],
      sol: [['第一块表接 A 线电流和电压 U_{AC}，两者的相位差是 φ − 30°，代入功率表公式',v => $t`<span class="f">P_1 = ${v.U}·${v.I}·cos(${v.f}° − 30°) = ${n(v.a, 0)} W</span>`], ['第二块表接 B 线电流和电压 U_{BC}，相位差变成 φ + 30°，所以读数和第一块一般不同',v => $t`<span class="f">P_2 = ${v.U}·${v.I}·cos(${v.f}° + 30°) = ${n(v.b, 0)} W</span>`], ['把两个读数相加核对一下：它们的和应当等于三相总有功功率，否则说明算错了',v => $t`<span class="f">P_1 + P_2 = ${n(v.a + v.b, 0)} W = √3·U_L·I_L·cos ${v.f}°</span>`]],
      chk: '总和等于 √3 U I cos φ。', way: '画出 U_{AC} 与 I_A 的夹角即可。', trap: '丢掉负号。' },

    { id: 'comp3', lv: 3, kp: ['对称三相功率', '三角形联结线相关系'], t: '三相无功补偿',
      vars: { P: [30, 15, 50], c1: [0.6, 0.7, 0.75], c2: [0.95, 0.9, 1], U: [400, 400, 400] },
      calc: v => { const q = v.P * 1000 * (Math.tan(Math.acos(v.c1)) - Math.tan(Math.acos(v.c2))); return { Q: P(q / 1000), C: P(q / 3 / (W0 * v.U * v.U) * 1e6), I: P(v.P * 1000 / (RT3 * v.U * v.c2)) }; },
      stem: v => $t`${v.U} V、50 Hz 对称三相负载 ${v.P} kW，cos φ = ${n(v.c1)}。用三角形接法的电容组把功率因数提高到 ${n(v.c2)}。求电容组总无功、每相电容和补偿后线电流。`,
      fig: (el, v) => DL.fig(i => delta(el, 'C', [['AB', 'BC', 'CA'], ['AB'], []][i])),
      ask: [{ l: 'Q_C =', a: v => v.Q, u: 'kvar' }, { l: 'C =', a: v => v.C, u: 'µF' }, { l: '线电流 =', a: v => v.I, u: 'A' }],
      hint: ['三角形接法时每只电容承受线电压。'],
      sol: [['补偿前后有功功率不变，电容只抵消无功，所以用两个角的正切之差算出要补多少',v => $t`<span class="f">Q_C = P·(tan φ_1 − tan φ_2) = ${n(v.Q, 2)} kvar</span>`], ['三只电容平分总无功，三角形接法每只承受线电压，由此反过来求每相电容',v => $t`<span class="f">C = (Q_C/3)/(ω·U_L²) = ${n(v.C, 1)} µF</span>`], ['补偿后有功功率没变而功率因数提高了，代入新的功率因数就得到变小的线电流',v => $t`<span class="f">I_L = P/(√3·U_L·cos φ_2) = ${n(v.I, 1)} A</span>`]],
      chk: '若改星形接，所需电容是三角形的 3 倍。', way: '总量算完再分到每相。', trap: '漏掉除以 3。' },

    { id: 'dopen', lv: 3, kp: ['三角形联结线相关系', '不对称与中线'], t: '三角形缺了一相',
      vars: { U: [400, 230, 400], R: [40, 23, 100] },
      calc: v => ({ a: P(v.U / v.R), b: P(RT3 * v.U / v.R), c: P(v.U / v.R), P: P(2 * v.U * v.U / v.R) }),
      stem: v => $t`线电压 ${v.U} V 的三角形负载每相 ${v.R} Ω，其中接在 C、A 之间的一相烧断。求此时三根相线的电流和总功率。`,
      fig: (el, v) => DL.fig(i => delta(el, v.R + ' Ω', [['AB'], ['AB', 'BC'], ['BC'], ['AB', 'BC']][i], true)),
      ask: [{ l: 'I_A =', a: v => v.a, u: 'A' }, { l: 'I_B =', a: v => v.b, u: 'A' }, { l: 'I_C =', a: v => v.c, u: 'A' }, { l: 'P =', a: v => v.P, u: 'W' }],
      hint: ['线电压由电源决定，剩下两相各自照常工作。'],
      sol: [['CA 相断了以后，A 线只通向 AB 相，线电流就等于这一相的相电流；C 线同理',v => $t`<span class="f">I_A = U_L/R = ${n(v.a)} A，I_C 同理 = ${n(v.c)} A</span>`], ['B 线还同时接着 AB、BC 两相，它的电流仍是两个相电流的相量差，和断开前一样',v => $t`<span class="f">I_B = √3·U_L/R = ${n(v.b)} A</span>`], ['剩下两相仍承受完整的线电压，照常发热，总功率就是这两只电阻的功率之和',v => $t`<span class="f">P = 2·U_L²/R = ${n(v.P, 0)} W</span>`], ['再和三相都完好时比一比：少了一只电阻发热，看看总功率还剩几分之几','功率降到原来的三分之二。']],
      chk: '三个线电流相量和仍为零。', way: '理想电源下各相互相独立。', trap: '以为剩下的两相变成串联。' },

    { id: 'line', lv: 3, kp: ['星形联结线相关系', '对称三相功率'], t: '考虑线路阻抗',
      vars: { U: [400, 400, 380], Rl: [0.5, 1, 0.2], R: [9.5, 22, 4.3] },
      calc: v => { const up = v.U / RT3, I = up / (v.R + v.Rl); return { I: P(I), UL: P(I * v.R * RT3), loss: P(3 * I * I * v.Rl), eff: P(100 * v.R / (v.R + v.Rl)) }; },
      stem: v => $t`电源线电压 ${v.U} V，经每线 ${n(v.Rl)} Ω 的导线给每相 ${n(v.R)} Ω 的星形电阻负载供电。求线电流、负载端线电压、线路总损耗和输电效率。`,
      fig: (el, v) => DL.fig(i => lit(DL.sch(el, { w: 22, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [17, 2]], [[3, 11], [17, 11]]], parts: [{ id: 'U', k: 'AC', at: [3, 2, 3, 11], l: 'U_P', txt: n(v.U / RT3, 0) + ' V', v: 1 }, X('Rl', 'R', [5, 2, 11, 2], 'R_{线}', n(v.Rl) + ' Ω'), X('R', 'R', [17, 2, 17, 11], 'R', n(v.R) + ' Ω', { side: -1 })] }, false), [['Rl', 'R'], ['R'], ['Rl'], []][i])),
      ask: [{ l: '线电流 =', a: v => v.I, u: 'A' }, { l: '负载线电压 =', a: v => v.UL, u: 'V' }, { l: '总线损 =', a: v => v.loss, u: 'W' }, { l: '效率 =', a: v => v.eff, u: '%' }],
      hint: ['对称时画一相等效电路，回线阻抗不计（中线无电流）。'],
      sol: [['对称时只画一相的等效电路：相电压加在导线电阻和负载电阻的串联上，求出线电流',v => $t`<span class="f">I = (U_L/√3)/(R_{线} + R) = ${n(v.I)} A</span>`], ['电流乘负载电阻得到负载上的相电压；题目要的是线电压，所以还要乘回√3',v => $t`<span class="f">U_L′ = √3·I·R = ${n(v.UL, 1)} V</span>`], ['三根导线流着同样大小的线电流，每根都在发热，所以一根的损耗要乘以三',v => $t`<span class="f">ΔP = 3·I²·R_{线} = ${n(v.loss, 0)} W</span>`], ['效率是负载功率除以电源送出的功率；导线和负载流同一电流，只要比电阻就行', v => $t`<span class="f">η = R/(R + R_{线}) = ${n(v.eff, 1)} %</span>`]],
      chk: '负载线电压略低于电源线电压。', way: '单相等效是对称三相的通用办法。', trap: '线损只算了一根线。' }
  ]);
})();
