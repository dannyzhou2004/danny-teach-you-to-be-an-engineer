/* 第 11 章习题。代码题：解答走到哪一步，表格填到哪一格。 */
(function () {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/_/g, '&#95;').replace(/\^/g, '&#94;');
  const code = lines => `<pre class="hdl">${esc(lines.join('\n'))}</pre>`;
  const hl = (T, seq) => ({ step: i => T.hl(i < 0 ? null : seq[Math.min(i, seq.length - 1)]) });
  const L = a => a.join('');
  /* 按时间填表：upto[i] = 解答第 i 步填到第几列 */
  const fill = (el, head, given, ans, upto) => {
    const n = ans[0][1].length, rows = k => given.map(g => [g[0]].concat(g[1])).concat(ans.map(a => [a[0]].concat(a[1].map((x, i) => i < k ? x : '?'))));
    const T = SD.table(el, [head].concat([...Array(n)].map((_, i) => i + 1)), rows(0));
    return { step: i => T.set(rows(i < 0 ? 0 : upto[Math.min(i, upto.length - 1)])) };
  };
  const opts = (right, wrong) => { const w = [...new Set(wrong)].filter(x => x !== right).slice(0, 2); let p = 0; while (w.length < 2) { const x = right.split('').map((c, i) => i === p ? 1 - +c : c).join(''); if (x !== right && !w.includes(x)) w.push(x); p++; } return [w[0], right, w[1]]; };
  const pick = () => [v => v.o[0], v => v.o[1], v => v.o[2]];

  Drill.add('ch11', [
    { id: 'lut', lv: 1, kp: ['LUT 与 FPGA 结构'], t: '往 LUT 里写什么',
      vars: { k: [0, 1, 2] }, calc: v => ({ a: v.k }),
      stem: v => $t`2 输入 LUT，地址 = {a, b}（a 是高位）。要实现 y = ` + [$t('a 异或 b'), $t('a、b 的或非'), $t('a 且非 b')][v.k] + $t`，按地址 11、10、01、00 的顺序，存储内容是什么？`,
      fig: (el, v) => { const out = [[0, 1, 1, 0], [1, 0, 0, 0], [0, 0, 1, 0]][v.k]; const T = SD.table(el, ['a', 'b', 'y'], [[0, 0, '?'], [0, 1, '?'], [1, 0, '?'], [1, 1, '?']]); return { step: i => T.set([0, 1, 2, 3].map(a => [a >> 1, a & 1, i >= 0 ? out[a] : '?'])) }; },
      ask: [{ q: '内容：', o: ['0110', '0001', '0100', '1000'], a: v => v.a, why: [] }],
      hint: ['先列真值表，再从地址 11 倒着抄。'],
      sol: [['列真值表', () => $t('把四个地址对应的 y 逐个算出来。')], ['按地址从高到低抄', v => $t`内容是 ${['0110', '0001', '0100'][v.k]}。`]],
      way: 'LUT 内容就是真值表的输出列。', trap: '地址顺序写反。' },

    { id: 'cls', lv: 1, kp: ['可编程器件分类'], t: '选哪类器件',
      vars: { k: [0, 1, 2] }, calc: v => ({ a: v.k }),
      stem: v => [$t('逻辑量很小，要求上电立刻工作、配置掉电不丢，并且以后可能改。选哪个？'), $t('要做图像处理原型，需要大量查找表、触发器和存储块，功能会反复修改。选哪个？'), $t('功能已经定型，年产几百万片，追求最低单价和功耗。选哪个？')][v.k],
      fig: (el, v) => hl(SD.table(el, ['器件', '特点'], [['CPLD', '规模小，配置非易失，延时可预测'], ['FPGA', '规模大，多为 SRAM 配置'], ['ASIC', '定制芯片，前期费用高，单价低，不能改']]), [[v.k]]),
      ask: [{ q: '选：', o: ['CPLD', 'FPGA', 'ASIC'], a: v => v.a, why: [] }],
      hint: ['看规模、能否修改、产量。'],
      sol: [['看需求', v => [$t('小规模加掉电保持：CPLD。'), $t('大规模加反复修改：FPGA。'), $t('超大批量且不再改：ASIC，前期费用被产量摊薄。')][v.k]]],
      way: '规模、可改性、产量三项比较。', trap: '什么都选 FPGA。' },

    { id: 'syn', lv: 1, kp: ['HDL 基本写法', '组合与时序描述'], t: '这行代码是什么电路',
      vars: { k: [0, 1, 2] }, calc: v => ({ a: v.k }),
      stem: v => $t('下面的 Verilog 综合出什么？') + code([['// a, b, s : 1 bit', 'assign y = s ? b : a;'], ['// a : [3:0]', 'assign y = &a;'], ['always @(posedge clk)', '  q <= ~q;']][v.k]),
      fig: (el, v) => hl(SD.table(el, ['写法', '含义'], [['条件运算 ?:', '按条件选一路'], ['缩减运算 &a', '所有位相与'], ['posedge + <=', '时钟沿更新的触发器']]), [[v.k]]),
      ask: [{ q: '电路：', o: ['2 选 1 数据选择器', '4 输入与门', '二分频触发器', '4 位计数器'], a: v => v.a, why: [] }],
      hint: ['有没有时钟沿？'],
      sol: [['看有没有时钟', v => v.k < 2 ? $t('没有时钟，是组合逻辑。') : $t('敏感列表是时钟沿，q 是触发器。')], ['看运算', v => [$t('条件选择：2 选 1。'), $t('对 4 位做缩减与：4 输入与门。'), $t('每个沿取反：输出频率是时钟的一半。')][v.k]]],
      way: '先分组合还是时序，再看运算。', trap: '把取反触发器当成一个非门。' },

    { id: 'vec', lv: 2, kp: ['HDL 基本写法'], t: '位拼接和缩减',
      vars: { a: [11, 6, 8] }, calc: v => ({ s: SD.bin(v.a, 4), y: ((v.a << 1) | (v.a >> 3)) & 15, p: SD.ones(v.a) & 1 }),
      stem: v => $t`设 a = 4'b${v.s}。下面的 y（按无符号十进制）和 p 各是多少？` + code(['wire [3:0] y = {a[2:0], a[3]};', 'wire       p = ^a;']),
      fig: (el, v) => { const T = SD.bitTable(el, { head: ['3', '2', '1', '0'], rows: [{ l: 'a', b: v.s }, { l: 'y', b: SD.bin(v.y, 4) }], hidden: [1] }); return { step: i => T.show(i >= 0 ? [1] : []) }; },
      ask: [{ l: 'y =', a: v => v.y, tol: 0, abs: 0.1 }, { l: 'p =', a: v => v.p, tol: 0, abs: 0.1 }],
      hint: ['花括号从左到右是高位到低位。', '^a 是所有位异或。'],
      sol: [['拼接', v => $t`y 的高 3 位是 a 的低 3 位，最低位是 a[3]：循环左移一位，y = ${SD.bin(v.y, 4)} = ${v.y}。`], ['缩减异或', v => $t`a 中 1 的个数决定奇偶，p = ${v.p}。`]],
      way: '拼接按书写顺序排位；缩减运算对所有位做同一种运算。', trap: '把拼接顺序看反。' },

    { id: 'dff', lv: 1, kp: ['组合与时序描述'], t: '带同步复位的触发器',
      vars: { k: [0, 1, 2] }, calc: v => { const r = [[1, 0, 0, 1, 0], [0, 0, 1, 0, 0], [1, 0, 1, 1, 0]][v.k], d = [[1, 1, 0, 1, 1], [1, 0, 1, 1, 0], [1, 1, 1, 0, 1]][v.k]; const q = d.map((x, i) => r[i] ? 0 : x), s = L(q); return { r, d, q, s, o: opts(s, [L(d), L(r.map(x => 1 - x))]) }; },
      stem: v => $t`各时钟沿处 rst 依次为 ${L(v.r)}，d 依次为 ${L(v.d)}。每个沿之后的 q 是什么？` + code(['always @(posedge clk)', "  if (rst) q <= 1'b0;", '  else     q <= d;']),
      fig: (el, v) => fill(el, '沿', [['rst', v.r], ['d', v.d]], [['q', v.q]], [3, 5]),
      ask: [{ q: 'q 序列：', o: pick(), a: 1, why: ['rst 优先于 d。', '', '逐沿核对。'] }],
      hint: ['rst 为 1 时 q 清 0，否则取 d。'],
      sol: [['前三个沿', v => $t`q = ${v.s.slice(0, 3)}。`], ['后两个沿', v => $t`完整序列 ${v.s}。`]],
      way: '每个沿先看复位，再看数据。', trap: '忽略复位。' },

    { id: 'nba', lv: 2, kp: ['阻塞与非阻塞赋值'], t: '非阻塞赋值之后',
      vars: { k: [0, 1, 2] }, calc: v => { const [x, n] = [[[1, 2, 3], 1], [[5, 0, 9], 2], [[4, 7, 2], 1]][v.k]; let [a, b, c] = x; for (let i = 0; i < n; i++) [a, b, c] = [b, c, a]; return { a0: x[0], b0: x[1], c0: x[2], n, a, b, c }; },
      stem: v => $t`初值 a = ${v.a0}，b = ${v.b0}，c = ${v.c0}。经过 ${v.n} 个时钟沿后 a、b、c 各是多少？` + code(['always @(posedge clk) begin', '  a <= b;', '  b <= c;', '  c <= a;', 'end']),
      fig: (el, v) => { const T = SD.table(el, ['时刻', 'a', 'b', 'c'], [['初值', v.a0, v.b0, v.c0]]); return { step: i => { const rows = [['初值', v.a0, v.b0, v.c0]]; let s = [v.a0, v.b0, v.c0]; for (let k = 0; k < v.n && i > 0; k++) { s = [s[1], s[2], s[0]]; rows.push([$t`沿 ${k + 1}`, ...s]); } T.set(rows); } }; },
      ask: [{ l: 'a =', a: v => v.a, tol: 0, abs: 0.1 }, { l: 'b =', a: v => v.b, tol: 0, abs: 0.1 }, { l: 'c =', a: v => v.c, tol: 0, abs: 0.1 }],
      hint: ['右边一律取沿前的值。'],
      sol: [['规则', () => $t('每个沿：三个右边先全部取旧值，再一起更新。')], ['逐沿推', v => $t`结果 a = ${v.a}，b = ${v.b}，c = ${v.c}。`]],
      chk: '三个数只是轮换，没有丢失。', way: '画"旧值 → 新值"两行表。', trap: '按顺序执行。' },

    { id: 'blk', lv: 2, kp: ['阻塞与非阻塞赋值'], t: '换成阻塞赋值',
      vars: { k: [0, 1, 2] }, calc: v => { const x = [[1, 2, 3], [5, 0, 9], [4, 7, 2]][v.k]; return { a0: x[0], b0: x[1], c0: x[2], a: x[1], b: x[2], c: x[1] }; },
      stem: v => $t`初值 a = ${v.a0}，b = ${v.b0}，c = ${v.c0}。经过 1 个时钟沿后 a、b、c 各是多少？` + code(['always @(posedge clk) begin', '  a = b;', '  b = c;', '  c = a;', 'end']),
      fig: (el, v) => { const rows = i => [['初值', v.a0, v.b0, v.c0], ['a = b 之后', v.a, v.b0, v.c0], ['b = c 之后', v.a, v.b, v.c0], ['c = a 之后', v.a, v.b, v.c]].slice(0, i + 2); const T = SD.table(el, ['时刻', 'a', 'b', 'c'], rows(-1)); return { step: i => T.set(rows(i < 0 ? -1 : i + 1)) }; },
      ask: [{ l: 'a =', a: v => v.a, tol: 0, abs: 0.1 }, { l: 'b =', a: v => v.b, tol: 0, abs: 0.1 }, { l: 'c =', a: v => v.c, tol: 0, abs: 0.1 }],
      hint: ['阻塞赋值一句做完才到下一句。'],
      sol: [['前两句', v => $t`a 变成 ${v.a}，b 变成 ${v.b}。`], ['第三句', v => $t`c 取的是新的 a，所以 c = ${v.c}。`]],
      way: '阻塞赋值按语句顺序代入。', trap: '当成非阻塞轮换。' },

    { id: 'sim', lv: 2, kp: ['综合与仿真'], t: '哪句只能用于仿真',
      vars: { k: [0, 1, 2] }, calc: v => { const bad = ['#10 d = 1;', '$display("q = %d", q);', 'initial forever #5 clk = ~clk;'][v.k]; return { bad, o: ['assign y = a & b;', bad, 'always @(posedge clk) q <= d;'] }; },
      stem: () => $t('下面三句中，哪一句不能综合成电路？'),
      fig: el => hl(SD.table(el, ['写法', '能否综合'], [['连续赋值', '能'], ['时钟沿触发的赋值', '能'], ['延时、打印、无限产生时钟', '只用于仿真']]), [[2]]),
      ask: [{ q: '只用于仿真的是：', o: pick(), a: 1, why: ['这是普通组合逻辑。', '', '这是触发器。'] }],
      hint: ['芯片里能不能找到对应的东西？'],
      sol: [['判断', v => $t`${v.bad} 描述的是仿真时间或屏幕打印，芯片里没有对应电路。`]],
      way: '延时和系统任务属于测试平台。', trap: '以为 #10 能在芯片里做出 10 ns 延时。' },

    { id: 'lutn', lv: 3, kp: ['LUT 与 FPGA 结构'], t: '级联要几个 LUT',
      vars: { n: [8, 16, 32] }, calc: v => ({ c: Math.ceil((v.n - 1) / 3), d: Math.ceil(Math.log(v.n) / Math.log(4) - 1e-9) }),
      stem: v => $t`用 4 输入 LUT 实现 ${v.n} 位的异或（奇偶校验），按平衡树连接。最少用几个 LUT？最少几级？`,
      fig: (el, v) => { const rows = []; let left = v.n, lv = 1; while (left > 1) { const k = Math.ceil(left / 4); rows.push([lv++, left, k]); left = k; } return hl(SD.table(el, ['级', '该级输入信号数', '该级 LUT 数'], rows), rows.map((_, i) => [i])); },
      ask: [{ l: 'LUT 数', a: v => v.c, tol: 0 }, { l: '级数', a: v => v.d, tol: 0 }],
      hint: ['每个 LUT 把最多 4 个信号变成 1 个。'],
      sol: [['逐级归并', v => $t`每级每 4 个信号用一个 LUT，直到只剩 1 个信号。`], ['合计', v => $t`共 ${v.c} 个 LUT，${v.d} 级。`]],
      chk: '每个 LUT 最多让信号数减少 3，所以至少 ⌈(n−1)/3⌉ 个。', way: '树形归并。', trap: '连成一长串，级数多、延迟大。' },

    { id: 'cnt', lv: 3, kp: ['综合与仿真', '组合与时序描述'], t: '读计数器代码',
      vars: { k: [0, 1, 2] }, calc: v => { const [M, n, f] = [[10, 23, 1000], [6, 20, 1200], [12, 29, 6000]][v.k]; let q = 0; for (let i = 0; i < n; i++) q = q === M - 1 ? 0 : q + 1; return { M, m: M - 1, n, f, q, ft: f / M }; },
      stem: v => $t`复位释放时 q = 0，时钟 ${v.f} kHz。${v.n} 个时钟沿后 q 是多少？信号 tick 的频率是多少？` + code(['always @(posedge clk)', `  if (rst || q == ${v.m}) q <= 0;`, '  else q <= q + 1;', `assign tick = (q == ${v.m});`]),
      fig: (el, v) => hl(SD.table(el, ['量', '算法'], [['模', $t`0 到 ${v.m}`], ['q', `${v.n} mod ${v.M}`], ['tick 频率', `${v.f} kHz / ${v.M}`]]), [0, 1, 2]),
      ask: [{ l: 'q =', a: v => v.q, tol: 0, abs: 0.1 }, { l: 'tick 频率', a: v => v.ft, u: 'kHz' }],
      hint: ['先看清数到几回 0。'],
      sol: [['找模', v => $t`q 从 0 数到 ${v.m}，模 ${v.M}。`], ['求余数', v => $t`${v.n} 除以 ${v.M} 的余数是 ${v.q}。`], ['频率', v => $t`tick 每 ${v.M} 拍出现一次：${v.ft} kHz。`]],
      way: '计数器问题先定模。', trap: '把模当成最大值。' },

    { id: 'latch', lv: 3, kp: ['组合与时序描述'], t: '缺了 else 之后',
      vars: { k: [0, 1, 2] }, calc: v => { const en = [[1, 0, 0, 1, 0], [1, 1, 0, 0, 1], [0, 1, 0, 1, 0]][v.k], d = [[1, 0, 1, 0, 1], [0, 1, 0, 0, 0], [1, 1, 0, 0, 1]][v.k]; let y = 0; const q = en.map((e, i) => (y = e ? d[i] : y)), s = L(q); return { en, d, q, s, o: opts(s, [L(d.map((x, i) => x & en[i])), L(d)]) }; },
      stem: v => $t`y 初值 0。依次经过五个时段，en 为 ${L(v.en)}，d 为 ${L(v.d)}。各时段的 y 是什么？` + code(['always @(*)', '  if (en) y = d;']),
      fig: (el, v) => fill(el, '时段', [['en', v.en], ['d', v.d]], [['y', v.q]], [0, 3, 5]),
      ask: [{ q: '综合出的器件：', o: ['与门', '锁存器', '上升沿触发器'], a: () => 1, why: [] }, { q: 'y 序列：', o: pick(), a: 1, why: ['en = 0 时不是清零。', '', 'en = 0 时不跟随 d。'] }],
      hint: ['en = 0 时 y 没有被赋值。'],
      sol: [['器件', () => $t('有一个分支没赋值，y 要保持旧值：推断出电平敏感的锁存器。')], ['前三段', v => $t`y = ${v.s.slice(0, 3)}。`], ['后两段', v => $t`完整序列 ${v.s}。`]],
      way: '组合块里每个输出在每条路径上都要赋值。', trap: '以为不写就是 0。' },

    { id: 'fsm', lv: 3, kp: ['组合与时序描述', '综合与仿真'], t: '读状态机代码',
      vars: { k: [0, 1, 2] }, calc: v => { const x = [[1, 0, 1, 1, 0, 0], [0, 1, 1, 0, 1, 0], [1, 1, 0, 0, 1, 0]][v.k]; let s = 0; const st = [], z = x.map(i => { s = s === 0 ? (i ? 1 : 0) : s === 1 ? (i ? 1 : 2) : (i ? 1 : 0); st.push('S' + s); return s === 2 ? 1 : 0; }); const str = L(z); return { x, st, z, s: str, o: opts(str, [L(x.map(i => 1 - i)), L([0].concat(z.slice(0, 5)))]) }; },
      stem: v => $t`状态初值 S0。各时钟沿处 x 依次为 ${L(v.x)}。每个沿之后的 z 是什么？` + code(['always @(posedge clk)', '  case (s)', '    S0: if (x)  s <= S1;', '    S1: if (!x) s <= S2;', '    S2: s <= x ? S1 : S0;', '  endcase', 'assign z = (s == S2);']),
      fig: (el, v) => fill(el, '沿', [['x', v.x]], [['状态', v.st], ['z', v.z]], [0, 3, 6]),
      ask: [{ q: 'z 序列：', o: pick(), a: 1, why: ['逐沿推状态。', '', '注意是沿之后的值。'] }],
      hint: ['没写的情况保持原状态。'],
      sol: [['识别功能', () => $t('S1 表示刚见到 1，S2 表示刚见到 10。这是检测"10"的摩尔型状态机。')], ['前三拍', v => $t`状态 ${v.st.slice(0, 3).join(' → ')}。`], ['后三拍', v => $t`z = ${v.s}。`]],
      way: '把 case 改画成状态图，再走序列。', trap: '时序块里分支不全会保持状态，这里是正常的，和组合块不同。' }
  ]);
})();
