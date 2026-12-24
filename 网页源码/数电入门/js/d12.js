/* 第 12 章习题。 */
(function () {
  const hl = (T, seq) => ({ step: i => T.hl(i < 0 ? null : seq[Math.min(i, seq.length - 1)]) });
  const PI = Math.PI;
  const r3 = x => +x.toPrecision(3);
  function plot(el, range, curves, dots) {
    let k = 0;
    const P = U.canvas(el, 190, o => {
      const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, range);
      curves(k).forEach(c => U.path(x, F, c[0], c[1], 2, c[2]));
      (dots ? dots(k) : []).forEach(d => U.dot(x, F, d[0], d[1], U.C.blue, 4));
    });
    return { step: i => { k = i + 1; P.redraw(); } };
  }
  const wave = (f, n) => [...Array(n + 1)].map((_, i) => [i / n, Math.sin(2 * PI * f * i / n)]);

  Drill.add('ch12', [
    { id: 'lsb', lv: 1, kp: ['量化与分辨率'], t: '步长是多少',
      vars: { n: [8, 10, 12], v: [5, 3.3, 2.5] }, calc: v => ({ l: r3(v.v / 2 ** v.n * 1000), e: r3(v.v / 2 ** v.n * 500) }),
      stem: v => $t`${v.n} 位 ADC，V_{ref} = ${v.v} V。1 LSB 是多少毫伏？若按舍入量化，最大量化误差是多少毫伏？`,
      fig: (el, v) => hl(SD.table(el, ['量', '算式'], [['台阶数', `2^{${v.n}}`], ['步长', `${v.v} V / 2^{${v.n}}`], ['最大误差', '步长的一半']]), [0, 1, 2]),
      ask: [{ l: 'LSB =', a: v => v.l, u: 'mV' }, { l: '最大误差 =', a: v => v.e, u: 'mV' }],
      hint: ['先算 2^N。'],
      sol: [['台阶数', v => $t`2^{${v.n}} = ${2 ** v.n}`], ['步长', v => $t`<span class="f">${v.v} V / ${2 ** v.n} = ${v.l} mV</span>`], ['误差', v => $t`舍入量化最多差半个台阶：${v.e} mV。`]],
      way: '步长 = 量程 / 台阶数。', trap: '除以 N 而不是 2^N。' },

    { id: 'code', lv: 1, kp: ['量化与分辨率'], t: '读出来是几',
      vars: { u: [1.3, 2.71, 0.42] }, calc: v => ({ d: Math.floor(v.u / 3.3 * 1024) }),
      stem: v => $t`10 位 ADC，V_{ref} = 3.3 V，按只舍不入编码。输入 ${v.u} V 时读数（十进制）是多少？`,
      fig: (el, v) => hl(SD.table(el, ['步骤', '算式'], [['比例', `${v.u} / 3.3`], ['乘台阶数', '× 1024'], ['取整', '向下取整']]), [0, 1, 2]),
      ask: [{ l: '读数', a: v => v.d, tol: 0, abs: 0.5 }],
      hint: ['D = ⌊U/V_{ref} × 2^N⌋。'],
      sol: [['比例', v => $t`输入占量程的 ${r3(v.u / 3.3)}。`], ['换成码', v => $t`<span class="f">⌊${v.u} × 1024 / 3.3⌋ = ${v.d}</span>`]],
      chk: '读数应在 0 到 1023 之间。', way: '按比例换算。', trap: '四舍五入（题目要求只舍）。' },

    { id: 'dac', lv: 1, kp: ['权电阻与 R-2R DAC'], t: 'DAC 输出电压',
      vars: { d: [180, 64, 201] }, calc: v => ({ u: +(v.d * 5 / 256).toFixed(3), b: SD.bin(v.d, 8) }),
      stem: v => $t`8 位 DAC，V_{ref} = 5 V，U_O = D·V_{ref}/256。输入 D = ${v.d} 时输出多少伏？`,
      fig: (el, v) => hl(SD.bitTable(el, { head: ['128', '64', '32', '16', '8', '4', '2', '1'], rows: [{ l: 'D', b: v.b }] }) && SD.table(el.appendChild(document.createElement('div')), ['步骤', '内容'], [['D 占满度', `${v.d} / 256`], ['乘参考电压', '× 5 V']]), [0, 1]),
      ask: [{ l: 'U_O =', a: v => v.u, u: 'V' }],
      hint: ['比例乘参考电压。'],
      sol: [['比例', v => $t`D/256 = ${r3(v.d / 256)}`], ['电压', v => $t`<span class="f">${v.d} × 5 V / 256 = ${v.u} V</span>`]],
      way: '按权相加等于按比例。', trap: '分母用 255。' },

    { id: 'nyq', lv: 1, kp: ['采样与奈奎斯特'], t: '最低采样频率',
      vars: { f: [3.4, 20, 0.15] }, calc: v => ({ fs: r3(2 * v.f), t: r3(1000 / (2 * v.f)) }),
      stem: v => $t`信号最高频率 ${v.f} kHz。采样频率必须大于多少 kHz？对应的采样间隔要小于多少微秒？`,
      fig: (el, v) => plot(el, { xr: [0, 1], yr: [-1.2, 1.2], xlabel: 't', ylabel: 'u' }, () => [[wave(3, 200), U.C.mut]], k => k ? [...Array(k > 1 ? 9 : 7)].map((_, i) => { const t = i / (k > 1 ? 8 : 6); return [t, Math.sin(2 * PI * 3 * t + 0)]; }) : []),
      ask: [{ l: 'f_s >', a: v => v.fs, u: 'kHz' }, { l: 'T_s <', a: v => v.t, u: 'µs' }],
      hint: ['f_s > 2 f_{max}。'],
      sol: [['采样定理', v => $t`<span class="f">f_s > 2 × ${v.f} kHz = ${v.fs} kHz</span>`], ['间隔', v => $t`<span class="f">T_s < 1 / ${v.fs} kHz = ${v.t} µs</span>`]],
      way: '两倍是下限，实际再留余量。', trap: '取等号当成够用。' },

    { id: 'alias', lv: 2, kp: ['采样与奈奎斯特'], t: '混叠后的频率',
      vars: { f: [9, 13, 27], fs: [10, 8, 20] }, calc: v => ({ a: Math.abs(v.f - Math.round(v.f / v.fs) * v.fs), k: Math.round(v.f / v.fs) }),
      stem: v => $t`${v.f} kHz 的正弦干扰混进信号，采样频率 ${v.fs} kHz，前面没有滤波器。采样后它表现为多少 kHz？`,
      fig: (el, v) => plot(el, { xr: [0, 1], yr: [-1.2, 1.2], xlabel: 't / ms', ylabel: 'u' }, k => [[wave(v.f, 600), U.C.mut]].concat(k > 1 ? [[wave(v.f - Math.round(v.f / v.fs) * v.fs, 200), U.C.red, [6, 4]]] : []), k => k ? [...Array(v.fs + 1)].map((_, i) => [i / v.fs, Math.sin(2 * PI * v.f * i / v.fs)]) : []),
      ask: [{ l: 'f_a =', a: v => v.a, u: 'kHz', abs: 0.05 }],
      hint: ['减去最接近的 f_s 整数倍，取绝对值。'],
      sol: [['找最近的整数倍', v => $t`${v.f} 最接近 ${v.k} × ${v.fs} = ${v.k * v.fs} kHz。`], ['取差', v => $t`<span class="f">f_a = |${v.f} − ${v.k * v.fs}| = ${v.a} kHz</span>`]],
      chk: '结果不超过 f_s/2。', way: '把频率折回 0 到 f_s/2。', trap: '认为高频会自动消失。' },

    { id: 'sar', lv: 2, kp: ['逐次逼近型 ADC'], t: '走一遍逐次逼近',
      vars: { u: [5.7, 2.3, 6.6] }, calc: v => { let code = 0; const rows = []; for (let k = 0; k < 4; k++) { const tr = code | 8 >> k, x = tr * 0.5, keep = v.u >= x; rows.push([k + 1, SD.bin(tr, 4), x.toFixed(1), keep]); if (keep) code = tr; } return { code, rows, s: SD.bin(code, 4) }; },
      stem: v => $t`4 位逐次逼近 ADC，V_{ref} = 8 V，DAC 电压不超过输入就保留该位。输入 ${v.u} V，结果（十进制）是多少？第二次比较时 DAC 输出几伏？`,
      fig: (el, v) => { const draw = n => v.rows.map((r, i) => i < n ? [r[0], r[1], r[2] + ' V', r[3] ? '保留' : '清 0'] : [r[0], '?', '?', '?']); const T = SD.table(el, ['步', '试探码', 'DAC 电压', '保留？'], draw(0)); return { step: i => T.set(draw(i < 0 ? 0 : [1, 2, 4][Math.min(i, 2)])) }; },
      ask: [{ l: '结果 D =', a: v => v.code, tol: 0, abs: 0.1 }, { l: '第二次比较的 DAC 电压', a: v => +v.rows[1][2], u: 'V' }],
      hint: ['第一次试 1000 = 4 V。'],
      sol: [['第 1 步', v => $t`试 1000（4.0 V）：${v.rows[0][3] ? $t('保留') : $t('清 0')}。`], ['第 2 步', v => $t`试 ${v.rows[1][1]}（${v.rows[1][2]} V）：${v.rows[1][3] ? $t('保留') : $t('清 0')}。`], ['第 3、4 步', v => $t`最后得到 ${v.s} = ${v.code}。`]],
      chk: '结果应等于 ⌊U/0.5⌋。', way: '从高位到低位，试一位定一位。', trap: '清掉的位后面又加回来。' },

    { id: 'r2r', lv: 2, kp: ['权电阻与 R-2R DAC'], t: 'R-2R 各位的贡献',
      vars: { d: [11, 6, 13] }, calc: v => ({ b: SD.bin(v.d, 4), u: v.d, msb: (v.d & 8) }),
      stem: v => $t`4 位电压型 R-2R DAC，V_{ref} = 16 V。输入 b_3 b_2 b_1 b_0 = ${v.b}。输出多少伏？其中最高位单独贡献多少伏？`,
      fig: (el, v) => hl(SD.table(el, ['位', 'b3', 'b2', 'b1', 'b0'], [['权 / V', 8, 4, 2, 1], ['输入'].concat(v.b.split(''))]), [[0], [1]]),
      ask: [{ l: 'U_O =', a: v => v.u, u: 'V' }, { l: '最高位贡献', a: v => v.msb, u: 'V', abs: 0.05 }],
      hint: ['权依次是 V_{ref}/2、/4、/8、/16。'],
      sol: [['各位权值', () => $t('16 V 时依次是 8、4、2、1 V。')], ['相加', v => $t`把为 1 的位加起来：${v.u} V；最高位贡献 ${v.msb} V。`]],
      way: '叠加：每位单独算再相加。', trap: '高低位的权搞反。' },

    { id: 'flash', lv: 2, kp: ['双积分与并行比较型'], t: '并行比较型的硬件量',
      vars: { n: [4, 6, 8] }, calc: v => ({ c: 2 ** v.n - 1, r: 2 ** v.n }),
      stem: v => $t`${v.n} 位并行比较型 ADC 用电阻串分压产生门限（等值电阻，台阶 1 LSB）。需要几个比较器、几个分压电阻？`,
      fig: (el, v) => hl(SD.table(el, ['位数', '台阶数', '比较器', '电阻'], [[2, 4, 3, 4], [3, 8, 7, 8], [v.n, `2^{${v.n}}`, '?', '?']]), [[0], [1], [2]]),
      ask: [{ l: '比较器', a: v => v.c, tol: 0 }, { l: '电阻', a: v => v.r, tol: 0 }],
      hint: ['看 2 位的情形：门限有几个？'],
      sol: [['门限个数', v => $t`2^{${v.n}} 个台阶之间有 ${v.c} 条分界线，每条一个比较器。`], ['电阻', v => $t`把 V_{ref} 分成 ${v.r} 等份需要 ${v.r} 个电阻。`]],
      way: '比较器数 = 台阶数 − 1。', trap: '答成 N 个。' },

    { id: 'conv', lv: 2, kp: ['逐次逼近型 ADC', '双积分与并行比较型'], t: '转换要多久',
      vars: { n: [8, 10, 12], f: [1, 2, 4] }, calc: v => ({ sar: r3(v.n / v.f), dual: r3(2 ** (v.n + 1) / v.f) }),
      stem: v => $t`${v.n} 位，时钟 ${v.f} MHz。逐次逼近型每位用 1 个时钟；双积分型第一段固定 2^{${v.n}} 个时钟，第二段最长 2^{${v.n}} 个时钟。两者最长各要多少微秒？（不计采样和控制开销）`,
      fig: (el, v) => hl(SD.table(el, ['结构', '时钟数'], [['逐次逼近', `${v.n}`], ['双积分（最长）', `2 × 2^{${v.n}}`]]), [0, 1]),
      ask: [{ l: '逐次逼近', a: v => v.sar, u: 'µs' }, { l: '双积分', a: v => v.dual, u: 'µs' }],
      hint: ['时间 = 时钟数 / 时钟频率。'],
      sol: [['逐次逼近', v => $t`<span class="f">${v.n} / ${v.f} MHz = ${v.sar} µs</span>`], ['双积分', v => $t`<span class="f">${2 ** (v.n + 1)} / ${v.f} MHz = ${v.dual} µs</span>`]],
      way: '时钟数随 N 线性还是指数增长。', trap: '把两种都当成 N 个时钟。' },

    { id: 'dual', lv: 3, kp: ['双积分与并行比较型'], t: '双积分读数',
      vars: { u: [1.2, 0.45, 1.75] }, calc: v => ({ t2: r3(100 * v.u / 2), n: Math.round(2000 * v.u / 2) }),
      stem: v => $t`双积分 ADC：V_{ref} = 2 V，第一段积分 T_1 = 100 ms（2000 个时钟）。输入 ${v.u} V 时第二段多长？计数值多少？若积分电容偏大 10 %，计数值变成多少？`,
      fig: (el, v) => plot(el, { xr: [0, 200], yr: [-2.2, 0.4], xlabel: 't / ms', ylabel: '积分器' }, k => k ? [[[[0, 0], [100, -v.u]].concat(k > 1 ? [[100 + 50 * v.u, 0], [200, 0]] : []), U.C.blue]] : []),
      ask: [{ l: 'T_2 =', a: v => v.t2, u: 'ms' }, { l: '计数值', a: v => v.n, tol: 0, abs: 0.5 }, { l: '电容偏大后的计数值', a: v => v.n, tol: 0, abs: 0.5 }],
      hint: ['两段的电压 × 时间相等。'],
      sol: [['第二段时间', v => $t`<span class="f">T_2 = 100 ms × ${v.u} / 2 = ${v.t2} ms</span>`], ['计数', v => $t`<span class="f">N_2 = 2000 × ${v.u} / 2 = ${v.n}</span>`], ['电容的影响', v => $t`两段斜率同样变小，时间比不变，仍是 ${v.n}。`]],
      way: '抓住"面积相等"。', trap: '认为电容误差会直接进结果。' },

    { id: 'enob', lv: 3, kp: ['Δ-Σ 与性能指标', '量化与分辨率'], t: '有效位数',
      vars: { s: [62, 68, 86], n: [12, 14, 16] }, calc: v => ({ ideal: +(6.02 * v.n + 1.76).toFixed(1), e: +((v.s - 1.76) / 6.02).toFixed(2) }),
      stem: v => $t`某 ${v.n} 位 ADC 实测信纳比 SINAD = ${v.s} dB。理想 ${v.n} 位的信噪比是多少 dB？它的有效位数 ENOB 是多少？`,
      fig: (el, v) => hl(SD.table(el, ['量', '公式'], [['理想 SNR', '6.02 N + 1.76'], ['ENOB', '(SINAD − 1.76) / 6.02']]), [0, 1]),
      ask: [{ l: '理想 SNR', a: v => v.ideal, u: 'dB' }, { l: 'ENOB', a: v => v.e, u: '位' }],
      hint: ['两个公式互为反函数。'],
      sol: [['理想值', v => $t`<span class="f">6.02 × ${v.n} + 1.76 = ${v.ideal} dB</span>`], ['有效位数', v => $t`<span class="f">(${v.s} − 1.76) / 6.02 = ${v.e}</span>`]],
      chk: 'ENOB 应小于标称位数。', way: '用实测值反推。', trap: '把标称位数当实际精度。' },

    { id: 'sys', lv: 3, kp: ['采样与奈奎斯特', '量化与分辨率'], t: '设计一个采集通道',
      vars: { f: [200, 1000, 50], r: [5, 1, 10] }, calc: v => { const n = Math.ceil(Math.log2(10000 / v.r) - 1e-9), fs = v.f * 5; return { fs, n, rate: fs * 2 }; },
      stem: v => $t`信号最高 ${v.f} Hz，量程 0～10 V，要求步长不大于 ${v.r} mV。采样频率取信号最高频率的 5 倍。求采样频率、最少位数；每个样本占 2 字节时每秒产生多少字节？`,
      fig: (el, v) => hl(SD.table(el, ['量', '算式'], [['f_s', `5 × ${v.f}`], ['台阶数 ≥', `10 V / ${v.r} mV`], ['数据率', 'f_s × 2 字节']]), [0, 1, 2]),
      ask: [{ l: 'f_s =', a: v => v.fs, u: 'Hz', tol: 0 }, { l: '最少位数', a: v => v.n, tol: 0 }, { l: '每秒字节数', a: v => v.rate, tol: 0 }],
      hint: ['先算需要多少个台阶，再找最小的 2^N。'],
      sol: [['采样频率', v => $t`5 × ${v.f} = ${v.fs} Hz。`], ['位数', v => $t`需要不少于 ${10000 / v.r} 个台阶，2^{${v.n}} = ${2 ** v.n} 够，少一位不够。`], ['数据率', v => $t`${v.fs} × 2 = ${v.rate} 字节/秒。`]],
      way: '时间指标定 f_s，幅值指标定 N。', trap: '位数向下取整。' }
  ]);
})();
