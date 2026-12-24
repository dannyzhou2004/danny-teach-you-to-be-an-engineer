/* 第 6 章习题。时序图随解答步骤一步步往右画：还没画到的格子显示为未知。 */
(function () {
  const bits = s => s.split('').map(Number);
  const clk = bits('0011001100110011');
  const DS = ['0110111000010110', '1111000111100111', '0001111100010111'];
  const latch = (c, d) => { let q = 0; return d.map((v, i) => { if (c[i]) q = v; return q; }); };
  const edgeFF = (c, d) => { let q = 0; return d.map((v, i) => { if (i && c[i] && !c[i - 1]) q = v; return q; }); };
  /* rows: 时序图各行；data: 已知行；ans: 待求行（按解答步骤 upto 逐步露出） */
  function qfig(el, rows, data, ans, upto) {
    const n = Object.values(data)[0].length, w = SD.wave(el, rows, {}, n);
    const show = k => { const d = Object.assign({}, data); for (const key in ans) d[key] = ans[key].map((v, i) => i < k ? v : 'x'); w.set(d).show(n); };
    show(0);
    return { step: i => show(i < 0 ? 0 : upto[Math.min(i, upto.length - 1)]) };
  }
  /* 三个选项：正确串放在中间，再配两个和它不同的干扰串 */
  const opts = (right, cands) => { const d = []; for (const c of cands) if (c !== right && !d.includes(c)) d.push(c); return [d[0], right, d[1]]; };
  const inv = s => s.split('').map(c => c === '1' ? '0' : '1').join('');
  const pick = [v => v.o[0], v => v.o[1], v => v.o[2]];

  Drill.add('ch6', [
    { id: 'sr', lv: 1, kp: ['SR 锁存器'], t: '跟踪一个或非型 SR 锁存器',
      vars: { k: [0, 1, 2] }, calc: v => {
        const seq = [['01', '00', '10', '00'], ['10', '00', '01', '00'], ['01', '10', '11', '10', '00']][v.k], S = seq.map(x => +x[0]), R = seq.map(x => +x[1]); let q = 0; const Q = seq.map(x => { if (x === '10') q = 1; else if (x === '01') q = 0; else if (x === '11') q = 0; return q; });
        return { S, R, Q, q: Q[Q.length - 1], s: seq.map(x => '(' + x[0] + ',' + x[1] + ')').join(' → ') };
      },
      stem: v => $t`或非门组成的 SR 锁存器初态 Q = 0。输入 (S, R) 依次为 ${v.s}。最后 Q 是多少？`,
      fig: (el, v) => qfig(el, [{ k: 'S' }, { k: 'R' }, { k: 'Q', c: 'red' }], { S: v.S, R: v.R }, { Q: v.Q }, [2, v.S.length]),
      ask: [{ l: '最后的 Q =', a: v => v.q, tol: 0.001 }],
      hint: ['10 置位，01 复位，00 保持。'],
      sol: [['按规则逐段判断前两段', () => $t('10 使 Q = 1，01 使 Q = 0，00 保持上一段的值。')], ['走到最后一段', v => $t`最后一段是 (0,0)，保持前面的结果：Q = ${v.q}。`]],
      way: '从初态出发一段一段推。', trap: '把 00 当成复位。' },

    { id: 'dl', lv: 1, kp: ['D 锁存器'], t: '画 D 锁存器的输出',
      vars: { k: [0, 1, 2] }, calc: v => { const d = bits(DS[v.k]), q = latch(clk, d), s = [3, 7, 11, 15].map(i => q[i]).join(''), f = [2, 6, 10, 14].map(i => d[i]).join(''); return { d, q, s, o: opts(s, [f, inv(s), '0110', '1001']) }; },
      stem: () => $t('高电平透明的 D 锁存器，初态 0。时钟 C 和数据 D 如图。C 的四次下降沿之后，锁存器保持的值依次是什么？'),
      fig: (el, v) => qfig(el, [{ k: 'C' }, { k: 'D' }, { k: 'Q', c: 'red' }], { C: clk, D: v.d }, { Q: v.q }, [4, 8, 16]),
      ask: [{ q: '四次保持的值：', o: pick, a: 1, why: ['这是 C 上升沿那一刻的值，是触发器的行为。', '', '再对照波形看一下。'] }],
      hint: ['C 为高时 Q 跟着 D，C 为低时 Q 不变。'],
      sol: [['第一个高电平区间内逐格照抄 D', () => $t('第 3、4 格 C = 1，Q 等于同一格的 D。')], ['低电平区间保持', () => $t('C = 0 时停在高区间最后一格的值上。')], ['后面两个周期同样处理', v => $t`四次保持的值是 ${v.s}。`]],
      way: '高区间照抄，低区间画水平线。', trap: '只在上升沿看一次 D。' },

    { id: 'dff', lv: 1, kp: ['边沿 D 触发器'], t: '画 D 触发器的输出',
      vars: { k: [0, 1, 2] }, calc: v => { const d = bits(DS[v.k]), q = edgeFF(clk, d), s = [2, 6, 10, 14].map(i => q[i]).join(''), l = [3, 7, 11, 15].map(i => d[i]).join(''); return { d, q, s, o: opts(s, [l, inv(s), '0110', '1001']) }; },
      stem: () => $t('上升沿 D 触发器，初态 0。CLK 和 D 如图。四个上升沿之后 Q 依次是什么？'),
      fig: (el, v) => qfig(el, [{ k: 'C', l: 'CLK' }, { k: 'D' }, { k: 'Q', c: 'red' }], { C: clk, D: v.d }, { Q: v.q }, [6, 10, 16]),
      ask: [{ q: 'Q 依次为：', o: pick, a: 1, why: ['这是高电平末尾的值，是锁存器的行为。', '', '再数一下上升沿的位置。'] }],
      hint: ['找出 CLK 从 0 到 1 的四个位置。'],
      sol: [['第一个上升沿取 D', () => $t('在第 3 格开头，Q 取此时的 D，之后保持。')], ['第二个上升沿', () => $t('第 7 格开头再取一次。')], ['依次做完', v => $t`四个值是 ${v.s}。`]],
      way: '只看上升沿那一列，然后画水平线到下一个沿。', trap: '让 Q 在高电平期间跟着 D 动。' },

    { id: 'eqn', lv: 1, kp: ['JK 与 T 触发器', '边沿 D 触发器'], t: '用 D 触发器改装',
      vars: { k: [0, 1] }, calc: v => ({ name: v.k ? 'T' : 'JK' }),
      stem: v => $t`手里只有 D 触发器，要做出 ${v.name} 触发器的功能。D 端应接什么？`,
      fig: (el, v) => { const T = SD.table(el, v.k ? ['T', 'Q*'] : ['J', 'K', 'Q*'], v.k ? [[0, 'Q'], [1, '!{Q}']] : [[0, 0, 'Q'], [0, 1, 0], [1, 0, 1], [1, 1, '!{Q}']]); return { step: i => T.hl(i < 0 ? null : v.k ? [1] : [3]) }; },
      ask: [{ q: 'D =', o: [v => v.k ? 'T·Q' : 'J·Q + K·!{Q}', v => v.k ? 'T ⊕ Q' : 'J·!{Q} + !{K}·Q', v => v.k ? 'T + Q' : 'J·K + !{Q}'], a: 1, why: ['代入 T = 0 或 J = 1、K = 0 检查一下。', '', '代入表里的行检查一下。'] }],
      hint: ['D 触发器的下一状态就是 D。'],
      sol: [['让 D 等于目标的下一状态', () => $t('D 触发器满足 Q* = D，所以把目标特性方程直接接到 D。')], ['写出特性方程', v => v.k ? $t('<span class="f">D = T ⊕ Q</span>T = 0 时 D = Q（保持），T = 1 时 D = !{Q}（翻转）。') : $t('<span class="f">D = J·!{Q} + !{K}·Q</span>')]],
      way: '任何触发器互换：D = 目标的 Q*。', trap: '把 J、K 和 Q、!{Q} 的搭配写反。' },

    { id: 'jk', lv: 2, kp: ['JK 与 T 触发器'], t: '五个时钟后的 JK',
      vars: { k: [0, 1, 2] }, calc: v => { const seq = [['10', '00', '11', '01', '11'], ['11', '11', '00', '10', '01'], ['01', '11', '00', '11', '10']][v.k]; let q = 0; const Q = seq.map(x => { q = x === '10' ? 1 : x === '01' ? 0 : x === '11' ? 1 - q : q; return q; }); const s = Q.join(''); return { seq, Q, s, o: opts(s, [inv(s), s.slice(1) + s[0], '01010', '11001']), t: seq.map(x => '(' + x[0] + ',' + x[1] + ')').join(' ') }; },
      stem: v => $t`JK 触发器初态 Q = 0。五个时钟沿处的 (J, K) 依次为 ${v.t}。每个沿之后的 Q 依次是什么？`,
      fig: (el, v) => { const tab = s => SD.table(el, ['时钟', 1, 2, 3, 4, 5], [['J'].concat(v.seq.map(x => x[0])), ['K'].concat(v.seq.map(x => x[1])), ['Q'].concat(v.Q.map((q, i) => i < s ? q : '?'))]); tab(0); return { step: i => tab(i < 0 ? 0 : [2, 4, 5][Math.min(i, 2)]) }; },
      ask: [{ q: 'Q 序列：', o: pick, a: 1, why: ['', '', ''] }],
      hint: ['00 保持，01 置 0，10 置 1，11 翻转。'],
      sol: [['前两拍', v => $t`从 Q = 0 出发，得到 ${v.s.slice(0, 2)}。`], ['第 3、4 拍', v => $t`接着得到 ${v.s.slice(2, 4)}。`], ['第 5 拍', v => $t`完整序列 ${v.s}。`]],
      way: '每一拍只用"当前 Q + 这一拍的 J、K"。', trap: '翻转时忘记以上一拍的 Q 为基准。' },

    { id: 'div', lv: 2, kp: ['JK 与 T 触发器'], t: '分频链',
      vars: { n: [3, 4, 10], f: [8, 48, 512] }, calc: v => ({ out: v.f * 1000 / (1 << v.n), m: 1 << v.n }),
      stem: v => $t`${v.n} 个 T 触发器（T = 1）级联，每一级的输出做下一级的时钟。输入时钟 ${v.f} kHz，最后一级输出频率是多少 Hz？`,
      fig: (el, v) => { const n = 16, c = [...Array(n)].map((_, i) => i % 2), a = [...Array(n)].map((_, i) => Math.floor((i + 1) / 2) % 2), b = [...Array(n)].map((_, i) => Math.floor((i + 1) / 4) % 2); return qfig(el, [{ k: 'CLK' }, { k: 'Q0', l: 'Q_0' }, { k: 'Q1', l: 'Q_1' }], { CLK: c }, { Q0: a, Q1: b }, [8, 16]); },
      ask: [{ l: 'f_{out} =', a: v => v.out, u: 'Hz' }],
      hint: ['每一级把频率除以 2。'],
      sol: [['一级二分频', () => $t('T = 1 的触发器每个输入周期翻转一次，输出周期加倍。')], ['n 级连起来', v => $t`<span class="f">f_{out} = ${v.f} kHz / 2^{${v.n}} = ${v.out} Hz</span>`]],
      way: 'n 级二分频 = 除以 2^n。', trap: '除以 2n。' },

    { id: 'su', lv: 2, kp: ['建立与保持时间'], t: '禁区在哪里',
      vars: { su: [3, 2, 4], h: [1, 1, 2], T: [20, 30, 50], td: [16, 29, 53] }, calc: v => ({ a: v.T - v.su, b: v.T + v.h, r: v.td < v.T - v.su ? 0 : v.td > v.T + v.h ? 1 : 2 }),
      stem: v => $t`触发器 t_{su} = ${v.su} ns，t_h = ${v.h} ns。一个上升沿在 t = ${v.T} ns。数据必须在哪个时间段内保持不变？若数据在 t = ${v.td} ns 时跳变，这一沿的结果如何？`,
      fig: (el, v) => { const P = U.canvas(el, 130, o => { const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [v.T - 8, v.T + 8], yr: [0, 2.6], xlabel: 't / ns', yticks: [] }); if (st > 0) { x.save(); x.globalAlpha = 0.2; x.fillStyle = U.C.ink; x.fillRect(F.X(v.T - v.su), F.box.y, F.X(v.T + v.h) - F.X(v.T - v.su), F.box.h); x.restore(); } U.path(x, F, [[v.T - 8, 1.6], [v.T, 1.6], [v.T + 0.1, 2.3], [v.T + 8, 2.3]], U.C.ink, 2.4); U.path(x, F, [[v.T - 8, 0.3], [v.td, 0.3], [v.td + 0.1, 1.0], [v.T + 8, 1.0]], U.C.blue, 2.4); U.text(x, 'CLK', F.X(v.T - 7.6), F.Y(2.05), U.C.ink, 'left', 12, 800); U.text(x, 'D', F.X(v.T - 7.6), F.Y(0.75), U.C.blue, 'left', 12, 800); }); let st = 0; return { step: i => { st = i + 1; P.redraw(); } }; },
      ask: [{ l: '起点 =', a: v => v.a, u: 'ns', tol: 0.001 }, { l: '终点 =', a: v => v.b, u: 'ns', tol: 0.001 }, { q: '结果：', o: ['稳妥地取到新值', '稳妥地取到旧值', '违反时序，结果不保证'], a: v => v.r, why: [] }],
      hint: ['沿前减去 t_su，沿后加上 t_h。'],
      sol: [['画出禁区', v => $t`从 ${v.T} − ${v.su} = ${v.a} ns 到 ${v.T} + ${v.h} = ${v.b} ns。`], ['看跳变落在哪', v => v.r === 0 ? $t`${v.td} ns 在禁区之前，这一沿取到跳变后的新值。` : v.r === 1 ? $t`${v.td} ns 在禁区之后，这一沿取到跳变前的旧值。` : $t`${v.td} ns 落在禁区内，可能进入亚稳态。`]],
      way: '先画窗口，再放数据沿。', trap: '把保持时间画到沿的前面。' },

    { id: 'deb', lv: 2, kp: ['SR 锁存器'], t: '数一数抖动',
      vars: { k: [0, 1, 2] }, calc: v => { const s = bits(['000010101111111111', '000101111111111111', '000010110101111111'][v.k]), r = bits(['110000000000000000', '100000000000000000', '101000000000000000'][v.k]); let q = 0; const Q = s.map((x, i) => { if (x && !r[i]) q = 1; else if (r[i] && !x) q = 0; return q; }); const n = a => a.reduce((m, x, i) => m + (x && i && !a[i - 1] ? 1 : 0), 0); return { s, r, Q, a: n(s), b: n(Q) }; },
      stem: () => $t('切换开关按下一次，常开触点 S 和常闭触点 R 的波形如图。直接用 S 做计数时钟会记几次？经过 SR 锁存器后记几次？'),
      fig: (el, v) => qfig(el, [{ k: 'S' }, { k: 'R' }, { k: 'Q', c: 'red' }], { S: v.s, R: v.r }, { Q: v.Q }, [6, 18]),
      ask: [{ l: '直接数 =', a: v => v.a, tol: 0.001 }, { l: '经锁存器 =', a: v => v.b, tol: 0.001 }],
      hint: ['数 S 的上升沿。', '锁存器一旦置位，S 再弹也不影响。'],
      sol: [['数 S 从 0 到 1 的次数', v => $t`共 ${v.a} 次。`], ['画锁存器输出', v => $t`S 第一次为 1 时置位，之后 R 一直为 0，Q 保持 1。上升沿只有 ${v.b} 个。`]],
      way: '消抖 = 把第一次接触记住。', trap: '以为锁存器只是把波形延后。' },

    { id: 'meta', lv: 2, kp: ['亚稳态'], t: '同步器多久出一次错',
      vars: { tr: [3, 4, 5] }, calc: v => ({ x: v.tr / 0.2, m: +(Math.exp(v.tr / 0.2) / (0.1e-9 * 100e6 * 1e6)).toPrecision(4) }),
      stem: v => $t`一个同步器留给亚稳态恢复的时间 t_r = ${v.tr} ns。器件参数 τ = 0.2 ns，T_0 = 0.1 ns；时钟 100 MHz，异步信号每秒变化 10^6 次。平均无故障时间 MTBF 约为多少秒？`,
      fig: el => { const T = SD.table(el, ['量', '数值'], [['τ', '0.2 ns'], ['T_0', '0.1 ns'], ['f_{clk}', '100 MHz'], ['f_{data}', '1 MHz']]); return { step: i => T.hl(i < 0 ? null : i === 0 ? [0] : [1, 2, 3]) }; },
      ask: [{ l: 'MTBF =', a: v => v.m, u: 's', tol: 0.03 }],
      hint: ['先算指数 t_r/τ。', '分母是三个量相乘，注意单位化成秒和赫兹。'],
      sol: [['指数部分', v => $t`t_r/τ = ${v.x}。`], ['分母', () => $t('<span class="f">T_0·f_{clk}·f_{data} = 10^{−10} × 10^8 × 10^6 = 10^4</span>')], ['相除', v => $t`<span class="f">MTBF = e^{${v.x}} / 10^4 ≈ ${v.m} s</span>`]],
      way: 't_r 每多一个 τ，MTBF 乘以 e。', trap: '单位没化成秒。' },

    { id: 'chain', lv: 3, kp: ['边沿 D 触发器'], t: '两级移位',
      vars: { k: [0, 1, 2] }, calc: v => { const d = [[1, 0, 1, 1], [0, 1, 1, 0], [1, 1, 0, 1]][v.k]; return { d, ds: d.join(''), q1: d[3], q2: d[2], Q1: d, Q2: [0].concat(d.slice(0, 3)) }; },
      stem: v => $t`两个上升沿 D 触发器串联（FF1 的 Q_1 接 FF2 的 D），共用时钟，初态都是 0。四个时钟沿前，输入 D 依次为 ${v.ds}。第 4 个沿之后 Q_1、Q_2 是多少？`,
      fig: (el, v) => { const box = document.createElement('div'), tb = document.createElement('div'); el.append(box, tb); const S = Sch(box, { w: 26, h: 8, wires: [[[4, 2], [7, 2]], [[13, 2], [15, 2]], [[21, 2], [22, 2]], [[4, 5], [6, 5], [6, 3], [7, 3]], [[6, 5], [14, 5], [14, 3], [15, 3]]], parts: [{ id: 'D', k: 'IN', at: [4, 2], l: 'D' }, { id: 'CK', k: 'IN', at: [4, 5], l: 'CLK' }, { id: 'f1', k: 'BOX', at: [8, 1], ff: 'D', name: 'FF1', nc: true }, { id: 'f2', k: 'BOX', at: [16, 1], ff: 'D', name: 'FF2', nc: true }, { id: 'Q2', k: 'OUT', at: [22, 2], l: 'Q_2' }] }); const tab = s => SD.table(tb, ['沿', 1, 2, 3, 4], [['D'].concat(v.d), ['Q_1'].concat(v.Q1.map((q, i) => i < s ? q : '?')), ['Q_2'].concat(v.Q2.map((q, i) => i < s ? q : '?'))]); tab(0); return { step: i => tab(i < 0 ? 0 : [1, 2, 4][Math.min(i, 2)]) }; },
      ask: [{ l: 'Q_1 =', a: v => v.q1, tol: 0.001 }, { l: 'Q_2 =', a: v => v.q2, tol: 0.001 }],
      hint: ['同一个沿上，FF2 拿到的是 FF1 的旧值。'],
      sol: [['第 1 个沿', v => $t`Q_1 取 D = ${v.d[0]}，Q_2 取 Q_1 的旧值 0。`], ['第 2 个沿', v => $t`Q_1 = ${v.d[1]}，Q_2 = ${v.d[0]}。`], ['到第 4 个沿', v => $t`Q_1 = ${v.q1}，Q_2 = ${v.q2}。`]],
      chk: () => $t('Q_2 总是 Q_1 晚一拍：这就是移位寄存器。'), way: '所有触发器用"沿之前"的值同时更新。', trap: '让数据一个沿穿过两级。' },

    { id: 'xor', lv: 3, kp: ['JK 与 T 触发器', '边沿 D 触发器'], t: '异或反馈：奇偶记录器',
      vars: { k: [0, 1, 2] }, calc: v => { const x = [[1, 0, 1, 1, 0], [1, 1, 0, 0, 1], [0, 1, 1, 1, 0]][v.k]; let q = 0; const Q = x.map(b => (q ^= b)); const s = Q.join(''); return { x, xs: x.join(''), Q, s, o: opts(s, [x.join(''), inv(s), '11111', '01010']) }; },
      stem: v => $t`D 触发器接成 D = X ⊕ Q，初态 0。五个时钟沿处 X 依次为 ${v.xs}。每个沿之后的 Q 是什么？`,
      fig: (el, v) => { const box = document.createElement('div'), tb = document.createElement('div'); el.append(box, tb); Sch(box, { w: 25, h: 9, wires: [[[4, 1], [6, 1]], [[11, 2], [13, 2]], [[19, 2], [20, 2]], [[20, 2], [21, 2]], [[20, 2], [20, 7], [5, 7], [5, 3], [6, 3]], [[4, 5], [12, 5], [12, 3], [13, 3]]], parts: [{ id: 'X', k: 'IN', at: [4, 1], l: 'X' }, { id: 'CK', k: 'IN', at: [4, 5], l: 'CLK' }, { id: 'g', k: 'XOR', at: [6, 2] }, { id: 'f', k: 'BOX', at: [14, 1], ff: 'D', nc: true }, { id: 'Q', k: 'OUT', at: [21, 2], l: 'Q' }] }); const tab = s => SD.table(tb, ['沿', 1, 2, 3, 4, 5], [['X'].concat(v.x), ['Q'].concat(v.Q.map((q, i) => i < s ? q : '?'))]); tab(0); return { step: i => tab(i < 0 ? 0 : [0, 2, 5][Math.min(i, 2)]) }; },
      ask: [{ q: 'Q 序列：', o: pick, a: 1, why: ['这是 X 本身，忘了反馈。', '', '注意初态是 0。'] }],
      hint: ['这就是 T 触发器，T = X。'],
      sol: [['认出结构', () => $t('D = X ⊕ Q 正是 T 触发器的接法，T = X。')], ['前两拍', v => $t`X = 1 翻转，X = 0 保持：${v.s.slice(0, 2)}。`], ['做完五拍', v => $t`Q = ${v.s}。`]],
      chk: () => $t('Q 等于到目前为止 X 中 1 的个数的奇偶。'), way: '先认结构，再列表。', trap: '用同一拍的新 Q 再算一次。' },

    { id: 'race', lv: 3, kp: ['D 锁存器', '边沿 D 触发器'], t: '自己反相接回去会怎样',
      stem: () => $t('把 !{Q} 接回 D。分别用高电平透明的 D 锁存器和上升沿 D 触发器实现，C 端接一个高电平持续时间远大于门延迟的时钟。两种电路各会怎样？'),
      fig: el => { const w = SD.wave(el, [{ k: 'C' }, { k: 'F', l: '触发器 Q', c: 'red' }, { k: 'L', l: '锁存器 Q', c: 'blue' }], {}, 16); const F = clk.map((c, i) => Math.floor((i + 2) / 4) % 2), L = clk.map((c, i) => c ? (i % 2 ? 1 : 0) : 1); const show = s => { w.set({ C: clk, F: F.map(v => s > 0 ? v : 'x'), L: L.map(v => s > 1 ? v : 'x') }).show(16); }; show(0); return { step: i => show(i + 1) }; },
      ask: [{ q: '结果：', o: ['两者都在每个时钟周期翻转一次', '触发器每周期翻转一次；锁存器在高电平期间反复翻转', '两者都保持不变'], a: 1, why: ['锁存器透明期间反馈一直通着。', '', 'D 总是和 Q 相反，不可能稳定保持。'] }],
      hint: ['锁存器透明时，输出变化会立刻回到输入。'],
      sol: [['触发器只取样一次', () => $t('每个上升沿取 !{Q}，翻转一次，之后不管 D 怎么变都不理。这是二分频器。')], ['锁存器一直透明', () => $t('高电平期间 Q 翻转后 D 跟着反相，又使 Q 翻转，按门延迟的节奏反复振荡。停在哪个值上取决于时钟下降的时刻。')]],
      chk: () => $t('这就是主从结构或边沿触发存在的理由。'), way: '有反馈时一定问：回路里有没有一处在任何时刻都是断开的。', trap: '把锁存器当触发器用。' }
  ]);
})();
