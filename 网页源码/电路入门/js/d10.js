/* 第 10 章习题：谐振、品质因数、并联谐振、滤波器与分贝 */
(function () {
  const { n, eng, R, L, C } = DL, P = x => +x.toFixed(6), PI = Math.PI, TAU = 2 * PI;
  const lit = (S, list) => { S.light(list || []); return S; };
  const src = (at, v, l) => ({ id: 'U', k: 'AC', at, l: l || 'U', txt: typeof v === 'string' ? v : eng(v, 'V'), v: typeof v === 'string' ? 1 : v });
  const X = (id, k, at, l, txt, more) => Object.assign({ id, k, at, l, txt, v: 1 }, more || {});
  const series = (el, u, r, l, c, light) => lit(DL.sch(el, { w: 27, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [13, 2]], [[21, 2], [23, 2]], [[3, 11], [23, 11]]],
    parts: [src([3, 2, 3, 11], u), X('R', 'R', [5, 2, 11, 2], 'R', r), X('L', 'L', [13, 2, 21, 2], 'L', l), X('C', 'C', [23, 2, 23, 11], 'C', c, { side: -1 })] }, false), light);
  const parallel = (el, is, r, l, c, light) => lit(DL.sch(el, { w: 27, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [21, 2]], [[3, 11], [21, 11]]],
    parts: [X('I', 'I', [3, 11, 3, 2], 'I_s', is), X('R', 'R', [9, 2, 9, 11], 'R', r), X('L', 'L', [15, 2, 15, 11], 'L', l), X('C', 'C', [21, 2, 21, 11], 'C', c)] }, false), light);
  const two = (el, a, b, light) => lit(DL.sch(el, { w: 22, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [20, 2]], [[3, 11], [20, 11]]],
    parts: [src([3, 2, 3, 11], 'u_i', 'u_i'), X(a[0], a[0] === 'R' ? 'R' : 'C', [5, 2, 11, 2], a[0], a[1]), X(b[0], b[0] === 'R' ? 'R' : 'C', [15, 2, 15, 11], b[0], b[1]), { id: 'O', k: 'O', at: [20, 2, 20, 11], l: 'u_o' }] }, false), light);
  /* 谐振曲线：随解答标出峰值和半功率点 */
  const curve = (el, f0, Q) => DL.cfig(el, 220, (o, s) => {
    const H = f => 1 / Math.sqrt(1 + (Q * (f / f0 - f0 / f)) ** 2), F = DL.plot(o, { xr: [f0 * 0.5, f0 * 1.5], yr: [0, 1.12], xl: 'f / Hz', yl: 'I / I_0', c: [{ f: H, col: U.C.red, m: 500 }] });
    if (s >= 0) U.vline(o.ctx, F, f0, U.C.ink, [4, 4]);
    if (s >= 1) { const a = Math.sqrt(1 + 1 / (4 * Q * Q)), b = 1 / (2 * Q); U.hline(o.ctx, F, Math.SQRT1_2, U.C.mut, [5, 4]); [f0 * (a - b), f0 * (a + b)].forEach(f => U.dot(o.ctx, F, f, Math.SQRT1_2, U.C.blue, 5)); }
  });
  const bode = (el, fc, kind, f) => DL.cfig(el, 220, (o, s) => {
    const m = x => { const r = x / fc; return 20 * Math.log10(kind === 'lp' ? 1 / Math.sqrt(1 + r * r) : r / Math.sqrt(1 + r * r)); };
    const F = DL.plot(o, { xr: [fc / 100, fc * 100], yr: [-45, 6], xlog: true, xticks: [fc / 100, fc / 10, fc, fc * 10, fc * 100], fx: v => v >= 1000 ? +(v / 1000).toPrecision(3) + 'k' : String(+v.toPrecision(3)), xl: 'f / Hz', yl: '增益 / dB', c: [{ f: x => m(x), col: U.C.red, m: 300 }] });
    if (s >= 0) U.vline(o.ctx, F, fc, U.C.blue, [4, 4]);
    if (s >= 1) U.dot(o.ctx, F, f, Math.max(-45, m(f)), U.C.ink, 6);
  });

  Drill.add('ch10', [
    { id: 'f0', lv: 1, kp: ['谐振条件'], t: '谐振频率和谐振阻抗',
      vars: { L: [10, 1, 100], C: [1, 0.1, 10], R: [10, 4, 50] },
      calc: v => { const w = 1 / Math.sqrt(v.L * 1e-3 * v.C * 1e-6); return { w: P(w), f: P(w / TAU) }; },
      stem: v => $t`RLC 串联电路：R = ${v.R} Ω，L = ${n(v.L)} mH，C = ${n(v.C)} µF。求谐振角频率、谐振频率和谐振时的阻抗模。`,
      fig: (el, v) => DL.fig(i => series(el, 'u', v.R + ' Ω', n(v.L) + ' mH', n(v.C) + ' µF', [['L', 'C'], ['L', 'C'], ['R']][i])),
      ask: [{ l: 'ω_0 =', a: v => v.w, u: 'rad/s' }, { l: 'f_0 =', a: v => v.f, u: 'Hz' }, { l: '|Z| =', a: v => v.R, u: 'Ω' }],
      hint: ['先把 mH、µF 换成基本单位。'],
      sol: [['先求谐振角频率：谐振就是感抗和容抗相等、互相抵消，由 ωL = 1/(ωC) 解出 ω', v => $t`<span class="f">ω_0 = 1/√(LC) = ${n(v.w, 1)} rad/s</span>`], ['再换算成频率：角频率按弧度计，一个周期是 2π 弧度，所以除以 2π 得到赫兹数', v => $t`<span class="f">f_0 = ω_0/(2π) = ${n(v.f, 1)} Hz</span>`], ['最后求阻抗模：感抗和容抗抵消后虚部为零，整个电路的阻抗只剩下电阻', v => $t`<span class="f">|Z| = R = ${v.R} Ω</span>`]],
      chk: '此时 ω_{0}L 应等于 1/(ω_{0}C)。', way: '谐振 = 虚部为零。', trap: '忘记 2π，把 ω_0 当成 f_0。' },

    { id: 'qbw', lv: 1, kp: ['品质因数与带宽'], t: 'Q 值和带宽',
      vars: { R: [5, 10, 20], L: [10, 4, 40], C: [1, 0.1, 0.4] },
      calc: v => { const x0 = Math.sqrt(v.L * 1e-3 / (v.C * 1e-6)), f0 = 1 / (TAU * Math.sqrt(v.L * 1e-9 * v.C)); return { x0: P(x0), Q: P(x0 / v.R), f0: P(f0), bw: P(f0 / (x0 / v.R)) }; },
      stem: v => $t`串联电路 R = ${v.R} Ω，L = ${n(v.L)} mH，C = ${n(v.C)} µF。求特征阻抗、品质因数和通频带宽度。`,
      fig: (el, v) => curve(el, 1 / (TAU * Math.sqrt(v.L * 1e-9 * v.C)), Math.sqrt(v.L * 1e3 / v.C) / v.R),
      ask: [{ l: 'X_0 =', a: v => v.x0, u: 'Ω' }, { l: 'Q =', a: v => v.Q, abs: 0.02 }, { l: 'Δf =', a: v => v.bw, u: 'Hz' }],
      hint: ['X_0 = √(L/C)。'],
      sol: [['先算特征阻抗和谐振频率：特征阻抗就是谐振时的感抗，后面求 Q 和带宽要用到', v => $t`<span class="f">X_0 = √(L/C) = ${n(v.x0)} Ω，f_0 = ${n(v.f0, 1)} Hz</span>`], ['再算品质因数：串联电路里用特征阻抗除以电阻，电阻越小，Q 就越高', v => $t`<span class="f">Q = X_0/R = ${n(v.Q)}</span>`], ['最后算通频带宽度：Q 越高谐振曲线越窄，带宽就等于谐振频率除以 Q', v => $t`<span class="f">Δf = f_0/Q = ${n(v.bw, 1)} Hz</span>`]],
      chk: 'Δf 也等于 R/(2πL)。', way: '先 X_0，再 Q，再带宽。', trap: '把 Q 写成 R/X_0（那是并联的形式）。' },

    { id: 'uc', lv: 1, kp: ['品质因数与带宽', '谐振条件'], t: '谐振时的电容电压',
      vars: { U: [10, 5, 2], R: [5, 20, 2], X: [100, 500, 200] },
      calc: v => ({ I: P(v.U / v.R), UC: P(v.U / v.R * v.X), Q: P(v.X / v.R) }),
      stem: v => $t`串联 RLC 电路接 ${v.U} V 正弦电源并处于谐振，R = ${v.R} Ω，X_L = ${v.X} Ω。求电流、电容电压和品质因数。`,
      fig: (el, v) => DL.fig(i => series(el, v.U + ' V', v.R + ' Ω', 'X_L = ' + v.X + ' Ω', 'X_C = ?', [['R'], ['C'], ['C', 'R']][i])),
      ask: [{ l: 'I =', a: v => v.I, u: 'A' }, { l: 'U_C =', a: v => v.UC, u: 'V' }, { l: 'Q =', a: v => v.Q }],
      hint: ['谐振时 X_C = X_L。'],
      sol: [['先求电流：谐振时电感和电容的电压互相抵消，电源电压全部落在电阻上', v => $t`<span class="f">I = U/R = ${n(v.I)} A</span>`], ['再求电容电压：谐振时容抗等于感抗，用电流乘容抗即可，结果能远超电源电压', v => $t`<span class="f">U_C = I·X_C = ${n(v.UC)} V</span>`], ['最后求品质因数：串联谐振时电容电压是电源电压的 Q 倍，两者一除就得到', v => $t`<span class="f">Q = U_C/U = ${n(v.Q)}</span>`]],
      chk: 'U_L 与 U_C 相等反相。', way: '谐振：先求电流，再乘电抗。', trap: '认为元件电压不可能超过电源电压。' },

    { id: 'lp', lv: 1, kp: ['低通与高通'], t: 'RC 低通的截止频率',
      vars: { R: [1, 10, 4.7], C: [100, 10, 47], k: [1, 2, 3] },
      calc: v => { const fc = 1 / (TAU * v.R * 1e3 * v.C * 1e-9); return { fc: P(fc), H: P(1 / Math.sqrt(1 + v.k * v.k)) }; },
      stem: v => $t`RC 低通滤波器 R = ${n(v.R)} kΩ，C = ${v.C} nF。求截止频率，以及频率为截止频率 ${v.k} 倍时的电压增益。`,
      fig: (el, v) => DL.fig(i => two(el, ['R', n(v.R) + ' kΩ'], ['C', v.C + ' nF'], [['R', 'C'], ['C']][i])),
      ask: [{ l: 'f_c =', a: v => v.fc, u: 'Hz' }, { l: '增益 |H| =', a: v => v.H, abs: 0.002 }],
      hint: ['|H| = 1/√(1 + (f/f_c)²)。'],
      sol: [['先算截止频率：它是容抗大小正好等于电阻的那个频率，由 R = 1/(2πfC) 解出', v => $t`<span class="f">f_c = 1/(2πRC) = ${n(v.fc, 1)} Hz</span>`], ['再算增益：电阻和电容串联分压，两者电压差 90°，分母要平方相加再开方', v => $t`<span class="f">|H| = 1/√(1 + ${v.k}²) = ${n(v.H)}</span>`]],
      chk: '频率越高增益越小。', way: '低通：从电容取输出。', trap: '把 nF 当 µF。' },

    { id: 'db', lv: 1, kp: ['分贝与波特图'], t: '分贝换算',
      vars: { a: [10, 100, 2], b: [0.1, 0.5, 0.01] },
      calc: v => ({ A: P(20 * Math.log10(v.a)), B: P(20 * Math.log10(v.b)), T: P(20 * Math.log10(v.a * v.b)) }),
      stem: v => $t`两级电路串接，第一级电压增益 ${n(v.a)} 倍，第二级 ${n(v.b)} 倍（相互不影响）。求各级和总增益的分贝值。`,
      fig: (el, v) => DL.cfig(el, 200, (o, s) => {
        const vals = [20 * Math.log10(v.a), 20 * Math.log10(v.b), 20 * Math.log10(v.a * v.b)], x = o.ctx, mid = o.h / 2, k = (o.h / 2 - 30) / 42, w = o.w / 3;
        U.text(x, '0 dB', 6, mid - 8, U.C.mut, 'left', 12); x.strokeStyle = U.C.mut; x.beginPath(); x.moveTo(0, mid); x.lineTo(o.w, mid); x.stroke();
        ['第一级', '第二级', '合计'].forEach((t, i) => { if (s < i) return; const h = vals[i] * k; x.fillStyle = i === 2 ? U.C.red : U.C.blue; x.fillRect(w * i + w * 0.3, h > 0 ? mid - h : mid, w * 0.4, Math.abs(h)); U.text(x, t, w * i + w / 2, o.h - 10, U.C.ink, 'center', 13, 700); U.text(x, n(vals[i], 1) + ' dB', w * i + w / 2, h > 0 ? mid - h - 10 : mid - h + 12, U.C.ink, 'center', 13, 700); });
      }),
      ask: [{ l: '第一级 =', a: v => v.A, u: 'dB', abs: 0.1 }, { l: '第二级 =', a: v => v.B, u: 'dB', abs: 0.1 }, { l: '总增益 =', a: v => v.T, u: 'dB', abs: 0.1 }],
      hint: ['倍数相乘，分贝相加。'],
      sol: [['先换算第一级：这是电压比，所以取常用对数后乘 20（功率比才乘 10）', v => $t`<span class="f">20·lg ${n(v.a)} = ${n(v.A, 2)} dB</span>`], ['再换算第二级：公式相同，增益小于 1 时说明信号被衰减，分贝值会是负数', v => $t`<span class="f">20·lg ${n(v.b)} = ${n(v.B, 2)} dB</span>`], ['最后求总增益：两级的倍数要相乘，而对数把乘法变成加法，所以分贝直接相加', v => $t`<span class="f">${n(v.A, 2)} + (${n(v.B, 2)}) = ${n(v.T, 2)} dB</span>`]],
      chk: '倍数小于 1 时分贝为负。', way: '记住 ×10 是 +20 dB，×2 约 +6 dB。', trap: '电压比用了 10 lg。' },

    { id: 'design', lv: 2, kp: ['谐振条件', '品质因数与带宽'], t: '按指标设计串联谐振电路',
      vars: { f: [1000, 5000, 10000], Q: [10, 20, 5], L: [10, 2, 100] },
      calc: v => { const w = TAU * v.f, l = v.L * 1e-3; return { C: P(1 / (w * w * l) * 1e9), R: P(w * l / v.Q) }; },
      stem: v => $t`要做一个串联谐振电路：谐振频率 ${v.f} Hz，品质因数 ${v.Q}，电感取 ${v.L} mH。求电容和允许的总电阻。`,
      fig: (el, v) => curve(el, v.f, v.Q),
      ask: [{ l: 'C =', a: v => v.C, u: 'nF' }, { l: 'R =', a: v => v.R, u: 'Ω' }],
      hint: ['先由 f_0 定 C，再由 Q 定 R。'],
      sol: [['先求电容：谐振频率只由 L 和 C 决定，电感已经选好，由谐振条件就能解出 C', v => $t`<span class="f">C = 1/((2πf_0)²·L) = ${n(v.C, 2)} nF</span>`], ['再求总电阻：由 Q = 感抗/电阻反解；线圈电阻和电源内阻都在回路里，也要算进去', v => $t`<span class="f">R = 2πf_0·L/Q = ${n(v.R, 2)} Ω</span>`]],
      chk: '带宽 f_0/Q 应等于 R/(2πL)。', way: '两个指标对应两个未知量。', trap: '忘记实际线圈本身有电阻。' },

    { id: 'para', lv: 2, kp: ['并联谐振'], t: '并联谐振',
      vars: { I: [10, 2, 5], R: [2, 10, 4], L: [10, 1, 4], C: [1, 0.1, 0.4] },
      calc: v => { const x0 = Math.sqrt(v.L * 1e-3 / (v.C * 1e-6)), Q = v.R * 1000 / x0; return { U: P(v.I * v.R), Q: P(Q), IL: P(Q * v.I), f: P(1 / (TAU * Math.sqrt(v.L * 1e-9 * v.C))) }; },
      stem: v => $t`并联 RLC：R = ${v.R} kΩ，L = ${n(v.L)} mH，C = ${n(v.C)} µF，电流源有效值 ${v.I} mA，处于谐振。求频率、端电压、品质因数和电感支路电流。`,
      fig: (el, v) => DL.fig(i => parallel(el, v.I + ' mA', v.R + ' kΩ', n(v.L) + ' mH', n(v.C) + ' µF', [['L', 'C'], ['R'], ['R', 'L'], ['L']][i])),
      ask: [{ l: 'f_0 =', a: v => v.f, u: 'Hz' }, { l: 'U =', a: v => v.U, u: 'V' }, { l: 'Q =', a: v => v.Q }, { l: 'I_L =', a: v => v.IL, u: 'mA' }],
      hint: ['谐振时 L、C 的电流互相抵消。'],
      sol: [['先算谐振频率：理想的 L、C 并联时，两路电流抵消的条件和串联谐振是同一个式子', v => $t`<span class="f">f_0 = 1/(2π√(LC)) = ${n(v.f, 1)} Hz</span>`], ['再求端电压：L 和 C 的电流大小相等、相位相反，所以电源电流全部流过电阻', v => $t`<span class="f">U = I_s·R = ${n(v.U)} V</span>`], ['接着求品质因数：并联电路用电阻除以特征阻抗，和串联时倒过来，电阻越大 Q 越高', v => $t`<span class="f">Q = R·√(C/L) = ${n(v.Q)}</span>`], ['最后求电感支路电流：它等于端电压除以感抗，算下来正好是电源电流的 Q 倍', v => $t`<span class="f">I_L = Q·I_s = ${n(v.IL)} mA</span>`]],
      chk: 'U/(ω_{0}L) 应等于 I_L。', way: '并联谐振是串联谐振的对偶。', trap: '认为支路电流不会超过总电流。' },

    { id: 'hp', lv: 2, kp: ['低通与高通', '分贝与波特图'], t: 'RC 高通的增益和相位',
      vars: { fc: [1000, 200, 500], f: [100, 200, 2000] },
      calc: v => { const x = v.f / v.fc, H = x / Math.sqrt(1 + x * x); return { H: P(H), dB: P(20 * Math.log10(H)), ph: P(90 - Math.atan(x) * 180 / PI) }; },
      stem: v => $t`一阶 RC 高通滤波器截止频率 ${v.fc} Hz。求 ${v.f} Hz 处的增益（倍数和分贝）以及输出超前输入的相位角。`,
      fig: (el, v) => bode(el, v.fc, 'hp', v.f),
      ask: [{ l: '|H| =', a: v => v.H, abs: 0.002 }, { l: '增益 =', a: v => v.dB, u: 'dB', abs: 0.1 }, { l: '相位 =', a: v => v.ph, u: '°', abs: 0.3 }],
      hint: ['H = jx/(1 + jx)，x = f/f_c。'],
      sol: [['先算频率比 x 和增益大小：高通的增益只看频率是截止频率的几倍，用不到 R、C', v => $t`<span class="f">x = ${n(v.f / v.fc)}，|H| = x/√(1 + x²) = ${n(v.H)}</span>`], ['再换算成分贝：这里的增益是电压比，所以要取常用对数后乘 20', v => $t`<span class="f">20·lg|H| = ${n(v.dB, 2)} dB</span>`], ['最后算相位：H = jx/(1 + jx) 的分子带来 90°，减掉分母的角 arctan x 就是超前角', v => $t`<span class="f">φ = 90° − arctan x = ${n(v.ph, 1)}°</span>`]],
      chk: '高频时增益趋于 1、相位趋于 0。', way: '用归一化频率 x。', trap: '把高通的相位写成负值。' },

    { id: 'detune', lv: 2, kp: ['谐振条件', '品质因数与带宽'], t: '偏离谐振以后',
      vars: { Q: [10, 20, 5], k: [1.1, 1.05, 2] },
      calc: v => { const x = v.Q * (v.k - 1 / v.k); return { z: P(Math.sqrt(1 + x * x)), ph: P(Math.atan(x) * 180 / PI), r: P(100 / Math.sqrt(1 + x * x)) }; },
      stem: v => $t`串联谐振电路 Q = ${v.Q}。电源频率为谐振频率的 ${n(v.k)} 倍时，阻抗模是 R 的几倍？阻抗角多少？电流是谐振电流的百分之几？`,
      fig: (el, v) => curve(el, 1000, v.Q),
      ask: [{ l: '|Z|/R =', a: v => v.z, abs: 0.02 }, { l: '阻抗角 =', a: v => v.ph, u: '°', abs: 0.3 }, { l: 'I/I_0 =', a: v => v.r, u: '%', abs: 0.3 }],
      hint: ['Z/R = 1 + jQ(k − 1/k)。'],
      sol: [['先把阻抗除以 R：频率变成 k 倍时感抗乘 k、容抗除以 k，式子里就只剩 Q 和 k', v => $t`<span class="f">Z/R = 1 + j${v.Q}·(${n(v.k)} − 1/${n(v.k)}) = 1 + j${n(v.Q * (v.k - 1 / v.k))}</span>`], ['再求阻抗模和阻抗角：上一步得到一个复数，模用勾股定理算，角用反正切算', v => $t`<span class="f">|Z|/R = ${n(v.z)}，φ = ${n(v.ph, 1)}°</span>`], ['最后求电流百分比：电源电压不变时电流与阻抗模成反比，而谐振时阻抗模就是 R', v => $t`<span class="f">I/I_0 = ${n(v.r, 1)} %</span>`]],
      chk: 'k = 1 时应得 1、0°、100 %。', way: '归一化后只和 Q、k 有关。', trap: '以为 Q 高时偏一点影响很小，实际正相反。' },

    { id: 'measure', lv: 3, kp: ['品质因数与带宽', '谐振条件'], t: '从测量曲线反推元件值',
      vars: { U: [1, 2, 5], f0: [1000, 2000, 500], bw: [100, 250, 50], I: [100, 100, 100] },
      calc: v => { const r = v.U / (v.I * 1e-3), l = r / (TAU * v.bw), c = 1 / ((TAU * v.f0) ** 2 * l); return { R: P(r), L: P(l * 1e3), C: P(c * 1e6), Q: P(v.f0 / v.bw) }; },
      stem: v => $t`对一个串联 RLC 做扫频：电源保持 ${v.U} V，在 ${v.f0} Hz 处电流最大为 ${v.I} mA；电流降到 0.707 倍的两个频率相差 ${v.bw} Hz。求 R、L、C。`,
      fig: (el, v) => curve(el, v.f0, v.f0 / v.bw),
      ask: [{ l: 'R =', a: v => v.R, u: 'Ω' }, { l: 'L =', a: v => v.L, u: 'mH' }, { l: 'C =', a: v => v.C, u: 'µF' }],
      hint: ['峰值给出 R，带宽给出 L，谐振频率给出 C。'],
      sol: [['先求电阻：电流最大说明正在谐振，电抗互相抵消，电流只由电阻决定', v => $t`<span class="f">R = U/I_{max} = ${n(v.R)} Ω</span>`], ['再求电感：降到 0.707 倍的两个频率之差就是带宽，它等于 R/(2πL)，反解出 L', v => $t`<span class="f">L = R/(2πΔf) = ${n(v.L, 2)} mH</span>`], ['最后求电容：电流最大处就是谐振频率，电感已经知道，由谐振条件解出 C', v => $t`<span class="f">C = 1/((2πf_0)²L) = ${n(v.C, 3)} µF</span>`]],
      chk: 'Q = f_0/Δf 应等于 √(L/C)/R。', way: '一个测量量对应一个元件。', trap: '把半功率点当成电流减半的点。' },

    { id: 'coil', lv: 3, kp: ['并联谐振'], t: '实际线圈并电容',
      vars: { r: [10, 5, 20], L: [1, 4, 2], C: [1, 0.1, 0.2] },
      calc: v => { const l = v.L * 1e-3, c = v.C * 1e-6, w = Math.sqrt(1 / (l * c) - (v.r / l) ** 2); return { w: P(w), Z: P(l / (v.r * c)), w0: P(1 / Math.sqrt(l * c)) }; },
      stem: v => $t`线圈（r = ${v.r} Ω 串联 L = ${n(v.L)} mH）与 C = ${n(v.C)} µF 并联。求使端口呈纯电阻的角频率和此时的端口阻抗。`,
      fig: (el, v) => DL.fig(i => lit(DL.sch(el, { w: 19, h: 16, min: 10, color: false, gnd: [[3, 14]], wires: [[[3, 2], [15, 2]], [[3, 14], [15, 14]]],
        parts: [src([3, 2, 3, 14], 'u'), X('r', 'R', [9, 2, 9, 8], 'r', v.r + ' Ω'), X('L', 'L', [9, 8, 9, 14], 'L', n(v.L) + ' mH'), X('C', 'C', [15, 2, 15, 14], 'C', n(v.C) + ' µF', { side: -1 })] }, false), [['r', 'L'], ['r', 'L', 'C']][i])),
      ask: [{ l: 'ω =', a: v => v.w, u: 'rad/s' }, { l: '|Z| =', a: v => v.Z, u: 'Ω' }],
      hint: ['用导纳：让总导纳的虚部为零。'],
      sol: [['先求角频率：端口呈纯电阻就是总导纳没有虚部，并联支路的导纳可以直接相加', v => $t`<span class="f">ωC = ωL/(r² + ω²L²)，得 ω = √(1/(LC) − r²/L²) = ${n(v.w, 0)} rad/s</span>`], ['再求端口阻抗：虚部已经抵消，导纳只剩实部，取倒数即可，还能化简成 L/(rC)', v => $t`<span class="f">|Z| = (r² + ω²L²)/r = L/(rC) = ${n(v.Z)} Ω</span>`]],
      chk: 'r 很小时 ω 接近 1/√(LC)。', way: '并联电路优先用导纳。', trap: '直接套用 ω_0 = 1/√(LC)。' }
  ]);
})();
