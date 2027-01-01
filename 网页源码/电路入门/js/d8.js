/* 第 8 章习题：有效值、相量、阻抗导纳、相量图 */
(function () {
  const { n, R, V, I } = DL, P = x => +x.toFixed(6), PI = Math.PI, D2R = PI / 180, RT2 = Math.SQRT2;
  const plus = x => (x < 0 ? '− ' : '+ ') + n(Math.abs(x));      /* 接在式子后面的带号数：+ 30、− 45 */
  const lit = (S, list) => { S.light(list || []); return S; };
  const ac = (at, v) => ({ id: 'U', k: 'AC', at, l: 'U', txt: DL.eng(v, 'V'), v });
  const X = (id, k, at, l, txt, more) => Object.assign({ id, k, at, l, txt, v: 1 }, more || {});
  /* 串联回路：parts 是依次排在上边的元件，最后一个放在右边竖支路 */
  const loop = (el, v, parts, light) => {
    const top = parts.slice(0, -1), last = parts[parts.length - 1], w = 9 + top.length * 6;
    const wires = [], list = [ac([3, 2, 3, 11], v)]; let x = 3;
    top.forEach(p => { wires.push([[x, 2], [x + 1, 2]]); list.push(X(p[0], p[1], [x + 1, 2, x + 6, 2], p[2], p[3])); x += 6; });
    wires.push([[x, 2], [x + 3, 2]], [[3, 11], [x + 3, 11]]); list.push(X(last[0], last[1], [x + 3, 2, x + 3, 11], last[2], last[3], { side: -1 }));
    return lit(DL.sch(el, { w: w + 1, h: 13, min: 10, color: false, gnd: [[3, 11]], wires, parts: list }, false), light);
  };
  /* 并联支路 */
  const par = (el, v, parts, light) => {
    const list = [ac([3, 2, 3, 11], v)]; parts.forEach((p, k) => list.push(X(p[0], p[1], [9 + k * 6, 2, 9 + k * 6, 11], p[2], p[3])));
    const x = 9 + (parts.length - 1) * 6;
    return lit(DL.sch(el, { w: x + 5, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [x, 2]], [[3, 11], [x, 11]]], parts: list }, false), light);
  };
  /* 随解答步骤逐支画出的相量图：list[i] = [相量, 从第几步起显示] */
  const zg = (el, list, max) => DL.cfig(el, 260, (o, s) => { U.phasor(o.ctx, { x: 0, y: 0, w: o.w, h: o.h }, list.filter(([, at]) => s >= at).map(([p]) => p), { max }); });
  const sine = (el, f, T, ym, yl) => DL.cfig(el, 210, o => DL.plot(o, { xr: [0, 2 * T], yr: [-ym, ym], xl: 't / ms', yl, c: [{ f, col: U.C.red }] }));

  Drill.add('ch8', [
    { id: 'rms', lv: 1, kp: ['正弦量三要素与有效值'], t: '从表达式读出有效值和频率',
      vars: { Um: [311, 17, 141.4], w: [314, 1000, 628], p: [30, -45, 60] },
      calc: v => ({ U: P(v.Um / RT2), f: P(v.w / 2 / PI), T: P(2 * PI / v.w * 1000) }),
      stem: v => $t`正弦电压 u = ${n(v.Um)}·sin(${v.w}t ${plus(v.p)}°) V。求有效值、频率和周期。`,
      fig: (el, v) => sine(el, t => v.Um * Math.sin(v.w * t / 1000 + v.p * D2R), 2 * PI / v.w * 1000, v.Um * 1.2, 'u / V'),
      ask: [{ l: 'U =', a: v => v.U, u: 'V' }, { l: 'f =', a: v => v.f, u: 'Hz' }, { l: 'T =', a: v => v.T, u: 'ms' }],
      hint: ['sin 前面是幅值，t 前面是角频率。'],
      sol: [['sin 前面的数是幅值，正弦量的有效值等于幅值除以 √2，先把它算出来', v => $t`<span class="f">U = ${n(v.Um)}/√2 = ${n(v.U, 2)} V</span>`], ['t 前面的数是角频率 ω，一个周期是 2π 弧度，所以除以 2π 才是频率', v => $t`<span class="f">f = ω/(2π) = ${n(v.f, 2)} Hz</span>`], ['周期是波形重复一次花的时间，和频率互为倒数，所以用 1 除以频率', v => $t`<span class="f">T = 1/f = ${n(v.T, 2)} ms</span>`]],
      chk: '万用表测得的是有效值，示波器看到的峰值更大。', way: '先认清表达式里的三个位置。', trap: '把幅值当有效值。' },

    { id: 'lead', lv: 1, kp: ['相量表示'], t: '谁超前谁',
      vars: { a: [30, -20, 100], b: [-30, 40, -140], U: [220, 110, 36], I: [5, 2, 3] },
      calc: v => { let d = v.a - v.b; while (d > 180) d -= 360; while (d < -180) d += 360; return { d, k: d > 0 ? 0 : 1 }; },
      stem: v => $t`u = ${v.U}√2·sin(ωt ${plus(v.a)}°) V，i = ${v.I}√2·sin(ωt ${plus(v.b)}°) A。求电压与电流的相位差 φ = φ_u − φ_i（取 −180° 到 180°），并判断谁超前。`,
      fig: (el, v) => zg(el, [[{ re: 6 * Math.cos(v.a * D2R), im: 6 * Math.sin(v.a * D2R), c: 'red', l: 'U' }, -1], [{ re: 4 * Math.cos(v.b * D2R), im: 4 * Math.sin(v.b * D2R), c: 'blue', l: 'I' }, -1]], 7.5),
      ask: [{ l: 'φ =', a: v => v.d, u: '°', abs: 0.5 }, { q: '哪个超前？', o: ['电压超前电流', '电流超前电压'], a: v => v.k, why: ['φ 为正才是电压超前。', 'φ 为负才是电流超前。'] }],
      hint: ['超过 180° 要加减 360°。'],
      sol: [['用电压初相减去电流初相得相位差；两者频率相同，这个差不随时间变', v => $t`<span class="f">φ_u − φ_i = ${n(v.a)}° − (${n(v.b)}°) = ${n(v.a - v.b)}°</span>`], ['结果超出 −180° 到 180° 就加减 360°：多转或少转一整圈，位置不变', v => $t`<span class="f">φ = ${n(v.d)}°</span>`], ['看 φ 的正负判断谁超前：φ 是电压减电流，为正说明电压走在前面', v => $t`${v.d > 0 ? $t('电压超前电流') : $t('电流超前电压')}。`]],
      chk: '相量图上逆时针方向在前的那支超前。', way: '相位差只在同频率的量之间有意义。', trap: '不化到 180° 以内就下结论。' },

    { id: 'react', lv: 1, kp: ['元件的相量伏安关系'], t: '电感和电容在工频下的电流',
      vars: { U: [230, 220, 24], L: [100, 31.8, 500], C: [31.8, 100, 10] },
      calc: v => { const XL = 2 * PI * 50 * v.L / 1000, XC = 1 / (2 * PI * 50 * v.C * 1e-6); return { XL: P(XL), XC: P(XC), IL: P(v.U / XL), IC: P(v.U / XC) }; },
      stem: v => $t`${v.U} V、50 Hz 电源分别接 L = ${n(v.L)} mH 的电感和 C = ${n(v.C)} µF 的电容。求各自的电抗和电流有效值。`,
      fig: (el, v) => DL.fig(i => par(el, v.U, [['XL', 'L', 'L', n(v.L) + ' mH'], ['XC', 'C', 'C', n(v.C) + ' µF']], [['XL'], ['XC'], ['XL', 'XC']][i])),
      ask: [{ l: 'X_L =', a: v => v.XL, u: 'Ω' }, { l: 'X_C =', a: v => v.XC, u: 'Ω' }, { l: 'I_L =', a: v => v.IL, u: 'A' }, { l: 'I_C =', a: v => v.IC, u: 'A' }],
      hint: ['ω = 2π × 50 ≈ 314 rad/s。'],
      sol: [['先算感抗：电感对交流的阻碍随频率变大，要先按 ωL 换成欧姆数', v => $t`<span class="f">X_L = ωL = ${n(v.XL, 2)} Ω</span>`], ['再算容抗：电容的脾气和电感相反，频率越高、电容越大，阻碍反而越小', v => $t`<span class="f">X_C = 1/(ωC) = ${n(v.XC, 2)} Ω</span>`], ['有效值照样能用欧姆定律：电压除以电抗得电流，超前还是滞后要另外标出', v => $t`<span class="f">I_L = ${n(v.IL)} A（滞后 90°），I_C = ${n(v.IC)} A（超前 90°）</span>`]],
      chk: '频率越高感抗越大、容抗越小。', way: '先算 ω，再算电抗。', trap: '忘了 2π，直接用 f。' },

    { id: 'tri', lv: 1, kp: ['相量图与 KVL/KCL'], t: '电压三角形',
      vars: { a: [6, 12, 9], b: [8, 5, 12] },
      calc: v => ({ U: Math.hypot(v.a, v.b), p: P(-Math.atan2(v.b, v.a) / D2R) }),
      stem: v => $t`R、C 串联，测得 U_R = ${v.a} V、U_C = ${v.b} V。求电源电压有效值，以及电源电压相对电流的相位角。`,
      fig: (el, v) => zg(el, [[{ re: v.a, im: 0, c: 'blue', l: 'U_R' }, -1], [{ re: 0, im: -v.b, from: [v.a, 0], c: 'red', l: 'U_C', mid: true }, 0], [{ re: v.a, im: -v.b, c: 'ink', l: 'U', w: 3 }, 1]], Math.max(v.a, v.b) * 1.25),
      ask: [{ l: 'U =', a: v => v.U, u: 'V' }, { l: '相位角 =', a: v => v.p, u: '°', abs: 0.3 }],
      hint: ['U_C 比电流滞后 90°。'],
      sol: [['串联电路电流处处相同，就拿电流当参考，和电流同相的 U_R 画在实轴上', v => $t`<span class="f">U̇_{R} = ${v.a}∠0°</span>`], ['U_C 比电流滞后 90°，所以从 U_R 箭头尖向下画，首尾相接就是两者相加', v => $t`<span class="f">U̇ = ${v.a} − j${v.b} V</span>`], ['总电压是这个直角三角形的斜边，用勾股定理求大小，用反正切求相位角', v => $t`<span class="f">U = ${n(v.U)} V，φ = ${n(v.p, 2)}°</span>`]],
      chk: '总电压小于两者之和，大于任一个。', way: '串联以电流为参考相量。', trap: '把 U_R 和 U_C 直接相加。' },

    { id: 'z', lv: 2, kp: ['阻抗与导纳', '元件的相量伏安关系'], t: '串联 RLC 的阻抗和电流',
      vars: { U: [10, 100, 50], R: [6, 30, 8], XL: [12, 80, 4], XC: [4, 40, 10] },
      calc: v => { const x = v.XL - v.XC, z = Math.hypot(v.R, x); return { Z: z, p: P(Math.atan2(x, v.R) / D2R), I: P(v.U / z), x }; },
      stem: v => $t`串联电路 R = ${v.R} Ω、X_L = ${v.XL} Ω、X_C = ${v.XC} Ω，接 ${v.U} V。求阻抗模、阻抗角和电流。`,
      fig: (el, v) => DL.fig(i => loop(el, v.U, [['Re', 'R', 'R', v.R + ' Ω'], ['Le', 'L', 'X_L', v.XL + ' Ω'], ['Ce', 'C', 'X_C', v.XC + ' Ω']], [['Le', 'Ce'], ['Re', 'Le', 'Ce'], ['U']][i])),
      ask: [{ l: '|Z| =', a: v => v.Z, u: 'Ω' }, { l: 'φ =', a: v => v.p, u: '°', abs: 0.3 }, { l: 'I =', a: v => v.I, u: 'A' }],
      hint: ['电抗是 X_L − X_C，带符号。'],
      sol: [['先把两个电抗相减合并：电感和电容上的电压方向相反，会互相抵消', v => $t`<span class="f">X = X_L − X_C = ${n(v.x)} Ω</span>`], ['电阻和电抗的电压相差 90°，不能直接相加，按直角三角形求阻抗模和角', v => $t`<span class="f">|Z| = √(R² + X²) = ${n(v.Z)} Ω，φ = ${n(v.p, 2)}°</span>`], ['阻抗模是电压与电流有效值之比，相除得电流；再看 X 正负判断超前滞后', v => $t`<span class="f">I = U/|Z| = ${n(v.I)} A</span>${v.x > 0 ? $t('感性，电流滞后。') : $t('容性，电流超前。')}`]],
      chk: '阻抗角的符号和电抗一致。', way: '阻抗按复数相加。', trap: '写成 R + X_L + X_C。' },

    { id: 'kcl', lv: 2, kp: ['相量图与 KVL/KCL'], t: '并联支路的总电流',
      vars: { a: [3, 8, 5], l: [8, 2, 12], c: [4, 8, 12] },
      calc: v => ({ I: P(Math.hypot(v.a, v.c - v.l)), p: P(Math.atan2(v.c - v.l, v.a) / D2R) }),
      stem: v => $t`R、L、C 并联在同一电源上，三条支路电流有效值为 I_R = ${v.a} A、I_L = ${v.l} A、I_C = ${v.c} A。求总电流有效值，以及它相对电压的相位角。`,
      fig: (el, v) => zg(el, [[{ re: v.a, im: 0, c: 'blue', l: 'I_R' }, -1], [{ re: 0, im: v.c, from: [v.a, 0], c: 'red', l: 'I_C', mid: true }, 0], [{ re: 0, im: -v.l, from: [v.a + 0.4, v.c], c: 'gold', l: 'I_L', mid: true }, 0], [{ re: v.a, im: v.c - v.l, c: 'ink', l: 'I', w: 3 }, 1]], Math.max(v.a, v.c, v.l) * 1.3),
      ask: [{ l: 'I =', a: v => v.I, u: 'A' }, { l: '相位角 =', a: v => v.p, u: '°', abs: 0.3 }],
      hint: ['并联以电压为参考。'],
      sol: [['以电压为参考：I_C 超前 90°、I_L 滞后 90°，两者方向相反，所以先相减', v => $t`<span class="f">İ = ${v.a} + j(${v.c} − ${v.l}) A</span>`], ['电阻电流和合并后的电抗电流互相垂直，按直角三角形求总电流大小和角度', v => $t`<span class="f">I = ${n(v.I)} A，θ = ${n(v.p, 2)}°</span>`]],
      chk: '总电流可以比某条支路电流还小。', way: '并联以电压为参考相量，电流按复数相加。', trap: '三个电流直接相加。' },

    { id: 'adm', lv: 2, kp: ['阻抗与导纳'], t: '用导纳算并联阻抗',
      vars: { R: [10, 6, 20], XC: [10, 8, 15] },
      calc: v => { const g = 1 / v.R, b = 1 / v.XC, y = Math.hypot(g, b); return { g: P(g), b: P(b), Y: P(y), Z: P(1 / y), p: P(-Math.atan2(b, g) / D2R) }; },
      stem: v => $t`R = ${v.R} Ω 与容抗 X_C = ${v.XC} Ω 的电容并联。求总导纳的模、总阻抗的模和阻抗角。`,
      fig: (el, v) => DL.fig(i => par(el, 10, [['Re', 'R', 'R', v.R + ' Ω'], ['Ce', 'C', 'X_C', v.XC + ' Ω']], [['Re', 'Ce'], ['Re', 'Ce']][i])),
      ask: [{ l: '|Y| =', a: v => v.Y, u: 'S' }, { l: '|Z| =', a: v => v.Z, u: 'Ω' }, { l: '阻抗角 =', a: v => v.p, u: '°', abs: 0.3 }],
      hint: ['并联时导纳直接相加。'],
      sol: [['并联时导纳直接相加，所以先写总导纳：电阻给实部 G，电容给虚部 B', v => $t`<span class="f">Y = G + jB = ${n(v.g, 4)} + j${n(v.b, 4)} S</span>`], ['阻抗是导纳的倒数：导纳的模取倒数得阻抗模，导纳角变号得阻抗角', v => $t`<span class="f">|Y| = ${n(v.Y, 4)} S，|Z| = ${n(v.Z)} Ω，φ = ${n(v.p, 2)}°</span>`]],
      chk: '并联后的阻抗模小于任一支路。', way: '并联用导纳，串联用阻抗。', trap: '按直流并联公式只用模值计算。' },

    { id: 'lamp', lv: 2, kp: ['相量图与 KVL/KCL', '元件的相量伏安关系'], t: '镇流器和灯管',
      vars: { U: [220, 230, 220], Ur: [110, 90, 103], I: [0.36, 0.4, 0.37] },
      calc: v => { const ul = Math.sqrt(v.U * v.U - v.Ur * v.Ur); return { ul: P(ul), L: P(ul / v.I / (2 * PI * 50)) }; },
      stem: v => $t`荧光灯管（看作电阻）与镇流器（看作纯电感）串联接 ${v.U} V、50 Hz。灯管电压 ${v.Ur} V，电流 ${n(v.I)} A。求镇流器电压和电感量。`,
      fig: (el, v) => DL.fig(i => loop(el, v.U, [['Le', 'L', '镇流器', ''], ['Re', 'R', '灯管', v.Ur + ' V']], [['U', 'Re'], ['Le']][i])),
      ask: [{ l: 'U_L =', a: v => v.ul, u: 'V' }, { l: 'L =', a: v => v.L, u: 'H' }],
      hint: ['两个电压相差 90°。'],
      sol: [['灯管和镇流器的电压相差 90°，电源电压是斜边，用勾股定理反求另一条边', v => $t`<span class="f">U_L = √(U² − U_R²) = ${n(v.ul, 2)} V</span>`], ['电压除以电流得感抗，感抗等于 2πf 乘电感，再除以 2πf 就是电感量', v => $t`<span class="f">L = (U_L/I)/(2πf) = ${n(v.L)} H</span>`]],
      chk: '两个分电压之和大于电源电压，属于正常现象。', way: '串联电路里电阻电压和电抗电压垂直。', trap: '用电源电压直接减去灯管电压，当成镇流器电压。' },

    { id: 'shift', lv: 2, kp: ['相量图与 KVL/KCL', '阻抗与导纳'], t: 'RC 移相电路',
      vars: { f: [50, 1000, 400], C: [10, 0.1, 1], th: [45, 60, 30] },
      calc: v => ({ R: P(Math.tan(v.th * D2R) / (2 * PI * v.f * v.C * 1e-6)), k: P(Math.cos(v.th * D2R)) }),
      stem: v => $t`RC 串联电路从电容两端取输出。频率 ${v.f} Hz、C = ${n(v.C)} µF，要求输出电压比输入滞后 ${v.th}°。R 应取多大？此时输出与输入的有效值之比是多少？`,
      fig: (el, v) => DL.fig(i => loop(el, 10, [['Re', 'R', 'R', '?'], ['Ce', 'C', 'C', n(v.C) + ' µF']], [['Re'], ['Ce']][i])),
      ask: [{ l: 'R =', a: v => v.R, u: 'Ω' }, { l: '有效值之比 =', a: v => v.k, abs: 0.002 }],
      hint: ['输出/输入 = 1/(1 + jωRC)。'],
      sol: [['先写复数分压比：R 和 C 串联，输出就是电容在总阻抗里分到的那一份', '<span class="f">U̇_{o}/U̇_{i} = 1/(1 + jωRC)</span>'], ['分母的角 arctan(ωRC) 就是输出滞后角，让它等于要求值，再解出 R', v => $t`<span class="f">R = tan ${v.th}°/(ωC) = ${n(v.R, 1)} Ω</span>`], ['分压比取模就是有效值之比；因为 ωRC = tan θ，化简后正好是 cos θ', v => $t`<span class="f">|U_o/U_i| = 1/√(1 + (ωRC)²) = cos θ = ${n(v.k)}</span>`]],
      chk: '滞后角越大，输出越小。', way: '移相角由 ωRC 决定。', trap: '要求 90° 移相：单级 RC 做不到。' },

    { id: 'three', lv: 3, kp: ['相量图与 KVL/KCL'], t: '三电压表法测线圈参数',
      vars: { R: [10, 20, 5], I: [2, 1, 4], r: [3, 12, 3], x: [4, 16, 4] },
      calc: v => { const UR = v.R * v.I, Uc = Math.hypot(v.r, v.x) * v.I, Ut = Math.hypot(v.R + v.r, v.x) * v.I; return { UR, Uc: P(Uc), Ut: P(Ut), cos: P((Ut * Ut - UR * UR - Uc * Uc) / (2 * UR * Uc)) }; },
      stem: v => $t`一个线圈（电阻 r 和电抗 X 串联）与已知电阻 R = ${v.R} Ω 串联。测得总电压 ${n(v.Ut, 2)} V、R 上 ${v.UR} V、线圈上 ${n(v.Uc, 2)} V。求 r 和 X。`,
      fig: (el, v) => { const th = Math.atan2(v.x, v.r), a = v.UR, b = v.Uc; return zg(el, [[{ re: a, im: 0, c: 'blue', l: 'U_R' }, -1], [{ re: b * Math.cos(th), im: b * Math.sin(th), from: [a, 0], c: 'red', l: '线圈电压', mid: true }, 0], [{ re: a + b * Math.cos(th), im: b * Math.sin(th), c: 'ink', l: 'U', w: 3 }, 1]], (a + b) * 0.85); },
      ask: [{ l: 'r =', a: v => v.r, u: 'Ω' }, { l: 'X =', a: v => v.x, u: 'Ω' }],
      hint: ['三个电压组成一个三角形，用余弦定理。'],
      sol: [['串联电流处处相同，先用已知电阻求出电流，再得到线圈的阻抗模', v => $t`<span class="f">I = U_R/R = ${n(v.I)} A，线圈阻抗模 = U_{线圈}/I = ${n(v.Uc / v.I, 2)} Ω</span>`], ['三个电压首尾相接成三角形，三边已知，用余弦定理求出线圈阻抗角', v => $t`<span class="f">cos θ = (U² − U_R² − U_{线圈}²)/(2·U_R·U_{线圈}) = ${n(v.cos)}</span>`], ['阻抗模乘 cos θ 是电阻分量，乘 sin θ 是电抗分量，r 和 X 就分开了', v => $t`<span class="f">r = (U_{线圈}/I)·cos θ = ${n(v.r)} Ω，X = (U_{线圈}/I)·sin θ = ${n(v.x)} Ω</span>`]],
      chk: '(R + r)² + X² 应等于 (U/I)²。', way: '测不出相位时，用三个有效值反推三角形。', trap: '直接用 U − U_R 当线圈电压。' },

    { id: 'thev', lv: 3, kp: ['阻抗与导纳', '相量表示', '相量图与 KVL/KCL'], t: '交流戴维南等效',
      vars: { U: [10, 20, 12], R: [10, 8, 6], X: [10, 6, 8] },
      calc: v => { const z = Math.hypot(v.R, v.X); return { Uo: P(v.U * v.X / z), a: P(90 - Math.atan2(v.X, v.R) / D2R), Z: P(v.R * v.X / z) }; },
      stem: v => $t`电源 ${v.U}∠0° V 经 R = ${v.R} Ω 接到节点，节点对地接 X_L = ${v.X} Ω 的电感。求该节点与地之间端口的开路电压相量和等效阻抗模。`,
      fig: (el, v) => DL.fig(i => loop(el, v.U, [['Re', 'R', 'R', v.R + ' Ω'], ['Le', 'L', 'X_L', v.X + ' Ω']], [['Le'], ['Le'], ['Re', 'Le']][i])),
      ask: [{ l: 'U_{oc} =', a: v => v.Uo, u: 'V' }, { l: 'U_{oc} 的相角 =', a: v => v.a, u: '°', abs: 0.3 }, { l: '|Z_{eq}| =', a: v => v.Z, u: 'Ω' }],
      hint: ['和直流分压、并联的写法一样，只是换成复数。'],
      sol: [['端口开路时不向外送电流，R 和电感就是串联，按复数分压求电感上的电压', v => $t`<span class="f">U̇_{oc} = U̇·jX_L/(R + jX_L) = ${n(v.Uo)}∠${n(v.a, 2)}° V</span>`], ['求等效阻抗要把电压源短路，这时从端口看进去，R 和电感是并联的', v => $t`<span class="f">Z_{eq} = R∥jX_L，|Z_{eq}| = R·X_L/√(R² + X_L²) = ${n(v.Z)} Ω</span>`]],
      chk: '开路电压超前电源电压，幅值小于电源。', way: '直流定理在相量域照用。', trap: '把阻抗模值直接相加再分压。' }
  ]);
})();
