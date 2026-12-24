/* 第 13 章习题。时间轴随解答一段一段画出来。 */
(function () {
  const r2 = x => +x.toFixed(3);
  const hl = (T, seq) => ({ step: i => T.hl(i < 0 ? null : seq[Math.min(i, seq.length - 1)]) });
  /* segs(v): [[起点, 长度, 颜色, 名字, 行]]；upto[i] 是解答第 i 步画到第几段 */
  function line(el, range, segs, upto, edges) {
    let n = 0;
    const P = U.canvas(el, 150, o => {
      const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: range, yr: [0, 3], xlabel: 't / ns', ylabel: '', yticks: [] });
      segs.slice(0, n).forEach(([a, d, c, name, row]) => { const y = 1.9 - (row || 0) * 1.1; x.fillStyle = c; x.globalAlpha = 0.55; x.fillRect(F.X(a), F.Y(y + 0.7), Math.max(2, F.X(a + d) - F.X(a)), F.Y(y) - F.Y(y + 0.7)); x.globalAlpha = 1; U.text(x, name, F.X(a + d / 2), F.Y(y + 0.35), U.C.ink, 'center', 11, 800); });
      (edges || []).forEach(e => U.vline(x, F, e, U.C.ink, [4, 3], 1.8));
    });
    return { step: i => { n = i < 0 ? 0 : upto[Math.min(i, upto.length - 1)]; P.redraw(); } };
  }

  Drill.add('ch13', [
    { id: 'fmax', lv: 1, kp: ['最高时钟频率'], t: '最高时钟频率',
      vars: { q: [1, 0.5, 2], p: [7, 3.5, 12], s: [2, 0.5, 1] }, calc: v => ({ T: r2(v.q + v.p + v.s), f: +(1000 / (v.q + v.p + v.s)).toFixed(1) }),
      stem: v => $t`两级触发器之间：t_{cq} = ${v.q} ns，组合逻辑最大延迟 ${v.p} ns，t_{su} = ${v.s} ns，无时钟偏移。最小周期和最高频率各是多少？`,
      fig: (el, v) => line(el, [0, 18], [[0, v.q, U.C.blue, 'cq'], [v.q, v.p, U.C.gold, 'pd'], [v.q + v.p, v.s, U.C.red, 'su']], [2, 3]),
      ask: [{ l: 'T_{min} =', a: v => v.T, u: 'ns' }, { l: 'f_{max} =', a: v => v.f, u: 'MHz' }],
      hint: ['三段时间首尾相接。'],
      sol: [['数据到达', v => $t`<span class="f">t_{cq} + t_{pd} = ${v.q} + ${v.p} ns</span>`], ['加建立时间', v => $t`<span class="f">T_{min} = ${v.T} ns，f_{max} = 1/T_{min} = ${v.f} MHz</span>`]],
      way: '沿着路径把延迟加起来。', trap: '漏掉 t_{su}。' },

    { id: 'crit', lv: 1, kp: ['关键路径'], t: '哪条是关键路径',
      vars: { k: [0, 1, 2] }, calc: v => { const d = [[2 + 3, 2 + 2 + 2, 3], [1 + 2 + 2, 3 + 3, 2], [3 + 2 + 1, 2, 3 + 2 + 2]][v.k]; const m = Math.max(...d); return { d, m, i: d.indexOf(m), T: m + 2 }; },
      stem: v => $t('下表是三条路径经过的门。门延迟：非门 1 ns、与门和或门 2 ns、异或门 3 ns。t_{cq} = t_{su} = 1 ns。最长的逻辑延迟是多少？最小时钟周期是多少？'),
      fig: (el, v) => { const g = [[['与', '异或'], ['与', '或', '与'], ['异或']], [['非', '与', '或'], ['异或', '异或'], ['或']], [['异或', '与', '非'], ['与'], ['异或', '或', '与']]][v.k]; const rows = n => g.map((p, i) => [$t`路径 ${i + 1}`, p.map(x => $t(x)).join(' → '), i < n ? v.d[i] + ' ns' : '?']); const T = SD.table(el, ['路径', '经过的门', '延迟'], rows(0)); return { step: i => T.set(rows(i < 0 ? 0 : 3)).hl(i > 0 ? [v.i] : null) }; },
      ask: [{ l: '最长逻辑延迟', a: v => v.m, u: 'ns', tol: 0 }, { l: 'T_{min} =', a: v => v.T, u: 'ns', tol: 0 }],
      hint: ['逐条相加再取最大。'],
      sol: [['逐条相加', v => $t`三条路径分别是 ${SD.list(v.d)} ns。`], ['取最大再加寄存器开销', v => $t`<span class="f">T_{min} = 1 + ${v.m} + 1 = ${v.T} ns</span>`]],
      way: '关键路径 = 延迟之和最大的那条。', trap: '按门的个数多少判断。' },

    { id: 'hold', lv: 1, kp: ['保持时间检查'], t: '保持时间够不够',
      vars: { q: [0.3, 0.6, 0.4], p: [0.2, 0.1, 0.9], h: [0.4, 0.9, 0.5] }, calc: v => ({ s: r2(v.q + v.p - v.h), ok: v.q + v.p - v.h >= -1e-9 ? 0 : 1 }),
      stem: v => $t`t_{cq,min} = ${v.q} ns，组合逻辑最小延迟 ${v.p} ns，t_h = ${v.h} ns，无偏移。保持裕量是多少？`,
      fig: (el, v) => line(el, [0, 2], [[0, v.q, U.C.blue, 'cq'], [v.q, v.p, U.C.gold, 'pd'], [0, v.h, U.C.red, 'hold', 1]], [2, 3]),
      ask: [{ l: '保持裕量', a: v => v.s, u: 'ns', abs: 0.01 }, { q: '结论：', o: ['满足', '违例'], a: v => v.ok, why: [] }],
      hint: ['新值最早什么时候到？它要晚于 t_h。'],
      sol: [['新值最早到达', v => $t`<span class="f">${v.q} + ${v.p} ns</span>`], ['和保持时间比较', v => $t`裕量 ${v.s} ns，${v.ok ? $t('为负，违例') : $t('不小于 0，满足')}。`]],
      way: '保持检查用最小延迟。', trap: '拿最大延迟去查保持。' },

    { id: 'skew', lv: 2, kp: ['时钟偏移', '保持时间检查'], t: '带偏移的两项检查',
      vars: { k: [0.5, -0.4, 1.2] }, calc: v => ({ T: r2(1 + 6 + 0.6 - v.k), hd: r2(1 + 0.5 - 0.4 - v.k) }),
      stem: v => $t`t_{cq} = 1 ns（最大最小相同），逻辑延迟 0.5～6 ns，t_{su} = 0.6 ns，t_h = 0.4 ns，偏移（接收减发送）${v.k} ns。最小周期和保持裕量各是多少？`,
      fig: (el, v) => line(el, [-1, 10], [[0, 1, U.C.blue, 'cq'], [1, 6, U.C.gold, 'pd'], [7, 0.6, U.C.red, 'su'], [v.k, 0.4, U.C.red, 'h', 1], [1, 0.5, U.C.gold, 'pd', 1]], [3, 5], [0]),
      ask: [{ l: 'T_{min} =', a: v => v.T, u: 'ns' }, { l: '保持裕量', a: v => v.hd, u: 'ns', abs: 0.01 }],
      hint: ['建立减偏移，保持也要减偏移。'],
      sol: [['建立', v => $t`<span class="f">T_{min} = 1 + 6 + 0.6 − (${v.k}) = ${v.T} ns</span>`], ['保持', v => $t`<span class="f">裕量 = 1 + 0.5 − 0.4 − (${v.k}) = ${v.hd} ns</span>`]],
      chk: '偏移增大时，最小周期减小，保持裕量也减小。', way: '偏移在两式中方向相同。', trap: '偏移符号用反。' },

    { id: 'slack', lv: 2, kp: ['最高时钟频率', '关键路径'], t: '给定频率看裕量',
      vars: { f: [100, 125, 200] }, calc: v => ({ T: r2(1000 / v.f), s: r2(1000 / v.f - (0.8 + 2 + 3 + 2 + 0.7)) }),
      stem: v => $t`下图电路中与门 2 ns、异或门 3 ns、或门 2 ns，t_{cq} = 0.8 ns，t_{su} = 0.7 ns。时钟 ${v.f} MHz。关键路径的建立裕量是多少？`,
      fig: (el, v) => { const S = Sch(el, { w: 32, h: 10, wires: [[[4, 2], [7, 2]], [[4, 4], [7, 4]], [[12, 3], [14, 3]], [[4, 7], [13, 7], [13, 5], [14, 5]], [[19, 4], [21, 4]], [[4, 9], [20, 9], [20, 6], [21, 6]], [[26, 5], [28, 5]]],
          parts: [{ id: 'A', k: 'IN', at: [4, 2], l: 'A' }, { id: 'B', k: 'IN', at: [4, 4], l: 'B' }, { id: 'C', k: 'IN', at: [4, 7], l: 'C' }, { id: 'D', k: 'IN', at: [4, 9], l: 'D' }, { id: 'a', k: 'AND', at: [7, 3] }, { id: 'x', k: 'XOR', at: [14, 4] }, { id: 'o', k: 'OR', at: [21, 5] }, { id: 'Y', k: 'OUT', at: [28, 5], l: 'Y' }] });
        return { step: i => S.light(i >= 0 ? ['A', 'a', 'x', 'o', 'Y'] : []) }; },
      ask: [{ l: '裕量', a: v => v.s, u: 'ns', abs: 0.01 }],
      hint: ['裕量 = 周期 − 路径总时间。'],
      sol: [['找关键路径', () => $t('A（或 B）经与门、异或门、或门：2 + 3 + 2 = 7 ns。')], ['减周期', v => $t`周期 ${v.T} ns，裕量 = ${v.T} − (0.8 + 7 + 0.7) = ${v.s} ns。`]],
      chk: '裕量为负说明该频率达不到。', way: '先找最长路径，再算账。', trap: '把 MHz 换成 ns 时算错。' },

    { id: 'pipe', lv: 2, kp: ['流水线'], t: '切一刀之后',
      vars: { a: [6, 4, 9], b: [4, 7, 5] }, calc: v => ({ f1: +(1000 / (v.a + v.b + 1)).toFixed(1), f2: +(1000 / (Math.max(v.a, v.b) + 1)).toFixed(1), L: 2 * (Math.max(v.a, v.b) + 1) }),
      stem: v => $t`组合逻辑由前后两块组成，延迟 ${v.a} ns 和 ${v.b} ns，寄存器开销 t_{cq} + t_{su} = 1 ns。在两块之间插一级寄存器。插入前后的最高频率各是多少？插入后一个数据从进到出要多久？`,
      fig: (el, v) => line(el, [0, 24], [[0, v.a, U.C.blue, 'A'], [v.a, v.b, U.C.red, 'B'], [0, Math.max(v.a, v.b) + 1, U.C.gold, 'T', 1], [Math.max(v.a, v.b) + 1, Math.max(v.a, v.b) + 1, U.C.gold, 'T', 1]], [2, 3, 4]),
      ask: [{ l: '插入前 f', a: v => v.f1, u: 'MHz' }, { l: '插入后 f', a: v => v.f2, u: 'MHz' }, { l: '插入后延迟', a: v => v.L, u: 'ns' }],
      hint: ['周期由最慢的一级决定。'],
      sol: [['插入前', v => $t`周期 ${v.a} + ${v.b} + 1 ns，f = ${v.f1} MHz。`], ['插入后', v => $t`周期取两级中较慢者加 1 ns，f = ${v.f2} MHz。`], ['延迟', v => $t`两拍，共 ${v.L} ns。`]],
      way: '级间要尽量均分。', trap: '以为频率一定翻倍。' },

    { id: 'fix', lv: 2, kp: ['保持时间检查', '时钟偏移'], t: '插几个缓冲器',
      vars: { s: [-0.5, -0.9, -0.25], d: [0.2, 0.3, 0.15] }, calc: v => ({ n: Math.ceil(-v.s / v.d - 1e-9) }),
      stem: v => $t`某短路径保持裕量 ${v.s} ns。每个缓冲器最小延迟 ${v.d} ns。至少串几个缓冲器？降低时钟频率能不能解决？`,
      fig: (el, v) => hl(SD.table(el, ['办法', '对保持裕量'], [['降低时钟频率', '无影响'], ['路径上加缓冲器', $t`每个 +${v.d} ns`]]), [[0], [1]]),
      ask: [{ l: '缓冲器个数', a: v => v.n, tol: 0 }, { q: '降频：', o: ['能解决', '不能解决'], a: () => 1, why: [] }],
      hint: ['保持条件里没有 T。'],
      sol: [['降频', () => $t('保持检查比较的是同一个时钟沿，与周期无关。')], ['补延迟', v => $t`缺 ${-v.s} ns，每个补 ${v.d} ns，向上取整为 ${v.n} 个。`]],
      chk: '加了缓冲器后要回头确认最长路径的建立时间。', way: '缺多少补多少，向上取整。', trap: '向下取整。' },

    { id: 'cdc', lv: 2, kp: ['跨时钟域'], t: '用什么办法跨时钟域',
      vars: { k: [0, 1, 2] }, calc: v => ({ a: v.k }),
      stem: v => [$t('另一个时钟域送来一个单比特的"完成"电平信号。'), $t('一个时钟域里的二进制计数值要被另一个时钟域读取。'), $t('两个不同时钟的模块之间要连续传送大量数据。')][v.k] + $t('最合适的做法是？'),
      fig: (el, v) => hl(SD.table(el, ['情况', '做法'], [['单比特电平', '两级同步器'], ['递增计数值', '先转格雷码再逐位同步'], ['数据流', '异步 FIFO']]), [[v.k]]),
      ask: [{ q: '做法：', o: ['两级同步器', '格雷码 + 同步器', '异步 FIFO'], a: v => v.a, why: [] }],
      hint: ['几位？是否连续？'],
      sol: [['判断', v => [$t('单比特：两级同步器即可。'), $t('二进制计数进位时多位同时变，可能采到错值；格雷码每次只变一位。'), $t('连续数据需要缓冲和流量控制：异步 FIFO（内部指针也用格雷码）。')][v.k]]],
      way: '按位数和数据量选。', trap: '每一位各接一个两级同步器就完事。' },

    { id: 'mtbf', lv: 3, kp: ['跨时钟域'], t: '多一点恢复时间值多少',
      vars: { tau: [0.2, 0.25, 0.1], a: [2, 3, 1.5], b: [4, 5, 2.2] }, calc: v => ({ r: +Math.exp((v.b - v.a) / v.tau).toPrecision(3) }),
      stem: v => $t`亚稳态时间常数 τ = ${v.tau} ns。其他条件不变，把可用恢复时间从 ${v.a} ns 加到 ${v.b} ns，平均无故障时间变为原来的多少倍？`,
      fig: (el, v) => hl(SD.table(el, ['量', '式子'], [['MTBF', 'e^{t/τ} / (T_0 f_{clk} f_{data})'], ['倍数', `e^{(${v.b} − ${v.a})/${v.tau}}`]]), [0, 1]),
      ask: [{ l: '倍数 ≈', a: v => v.r }],
      hint: ['两式相除，只剩指数。'],
      sol: [['相除', () => $t('<span class="f">MTBF_2 / MTBF_1 = e^{(t2 − t1)/τ}</span>')], ['代入', v => $t`<span class="f">e^{${r2((v.b - v.a) / v.tau)}} ≈ ${v.r}</span>`]],
      way: '指数关系：加几个 τ 就乘几个 e。', trap: '以为按比例增长。' },

    { id: 'range', lv: 3, kp: ['时钟偏移', '保持时间检查', '最高时钟频率'], t: '偏移允许多大',
      vars: { T: [8, 10, 6], p: [6, 8.5, 5] }, calc: v => ({ lo: r2(0.8 + v.p + 0.6 - v.T), hi: r2(0.8 + 0.4 - 0.5) }),
      stem: v => $t`T = ${v.T} ns，t_{cq} = 0.8 ns，逻辑延迟 0.4～${v.p} ns，t_{su} = 0.6 ns，t_h = 0.5 ns。时钟偏移（接收减发送）允许的最小值和最大值是多少？`,
      fig: (el, v) => hl(SD.table(el, ['条件', '对偏移的限制'], [['建立', `t_{skew} ≥ 0.8 + ${v.p} + 0.6 − ${v.T}`], ['保持', 't_{skew} ≤ 0.8 + 0.4 − 0.5']]), [0, 1]),
      ask: [{ l: '下限', a: v => v.lo, u: 'ns', abs: 0.01 }, { l: '上限', a: v => v.hi, u: 'ns', abs: 0.01 }],
      hint: ['两个不等式各给一个界。'],
      sol: [['建立给下限', v => $t`t_{skew} ≥ ${v.lo} ns。`], ['保持给上限', v => $t`t_{skew} ≤ ${v.hi} ns。`]],
      chk: '下限大于上限时，说明这个周期无论怎么调偏移都不行。', way: '把偏移解出来。', trap: '两个不等号方向弄反。' },

    { id: 'design', lv: 3, kp: ['流水线', '最高时钟频率'], t: '要几级流水线',
      vars: { d: [20, 30, 14], f: [200, 250, 300] }, calc: v => { const T = 1000 / v.f, n = Math.ceil(v.d / (T - 1) - 1e-9); return { n, L: r2(n * T), tot: r2((100 + n - 1) * T) }; },
      stem: v => $t`${v.d} ns 的组合逻辑（可任意均分），寄存器开销 1 ns，目标时钟 ${v.f} MHz。最少分几级？按目标时钟运行时，单个结果延迟多少？连续处理 100 个数据总共多久？`,
      fig: (el, v) => hl(SD.table(el, ['步骤', '算式'], [['每级可用逻辑时间', `1000/${v.f} − 1`], ['级数', $t`⌈${v.d} / 每级时间⌉`], ['100 个数据', '(100 + n − 1) 拍']]), [0, 1, 2]),
      ask: [{ l: '级数', a: v => v.n, tol: 0 }, { l: '单个延迟', a: v => v.L, u: 'ns' }, { l: '100 个总时间', a: v => v.tot, u: 'ns' }],
      hint: ['先算一拍里留给逻辑多少时间。'],
      sol: [['每级时间', v => $t`周期 ${r2(1000 / v.f)} ns，减 1 ns 开销。`], ['级数', v => $t`至少 ${v.n} 级。`], ['时间', v => $t`单个 ${v.n} 拍 = ${v.L} ns；100 个共 ${100 + v.n - 1} 拍 = ${v.tot} ns。`]],
      way: '吞吐看拍数，延迟看级数。', trap: '100 个数据按 100 × n 拍计算。' }
  ]);
})();
