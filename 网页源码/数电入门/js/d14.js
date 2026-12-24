/* 第 14 章习题。机器定义同正文（ch14.js 里的 CPU14）。 */
(function () {
  const b = (v, n) => SD.bin(v, n);
  const hl = (T, seq) => ({ step: i => T.hl(i < 0 ? null : seq[Math.min(i, seq.length - 1)]) });
  const r3 = x => +x.toPrecision(3);
  const OPTAB = [['NOP', 0], ['LDI', 1], ['LDA', 2], ['STA', 3], ['ADD', 4], ['SUB', 5], ['JMP', 6], ['JZ', 7], ['OUT', 8], ['HLT', 15]];
  const optable = el => SD.table(el, ['指令', '操作码'], OPTAB.map(o => [o[0], o[1]]));

  Drill.add('ch14', [
    { id: 'enc', lv: 1, kp: ['指令格式与译码'], t: '把指令编成字节',
      vars: { k: [0, 1, 2] }, calc: v => { const [s, op, x] = [['ADD 14', 4, 14], ['STA 9', 3, 9], ['JZ 5', 7, 5]][v.k]; return { s, op, x, byte: op * 16 + x }; },
      stem: v => $t`本章机器里，指令 ${v.s} 的操作码是多少？整个指令字节的十进制值是多少？`,
      fig: (el, v) => { const T = optable(el); const row = OPTAB.findIndex(o => o[1] === v.op); return hl(T, [[row]]); },
      ask: [{ l: '操作码', a: v => v.op, tol: 0, abs: 0.1 }, { l: '字节（十进制）', a: v => v.byte, tol: 0, abs: 0.5 }],
      hint: ['高 4 位是操作码：字节 = 操作码 × 16 + 操作数。'],
      sol: [['查表', v => $t`操作码是 ${v.op}（二进制 ${b(v.op, 4)}）。`], ['拼接', v => $t`<span class="f">${v.op} × 16 + ${v.x} = ${v.byte} = ${b(v.byte, 8)}</span>`]],
      way: '操作码放高 4 位，操作数放低 4 位。', trap: '把两部分直接相加。' },

    { id: 'dec', lv: 1, kp: ['指令格式与译码'], t: '这个字节是什么指令',
      vars: { k: [0, 1, 2] }, calc: v => { const [byte, o] = [[0x2C, ['LDA 12', 'LDI 12', 'ADD 2']], [0x5F, ['ADD 15', 'SUB 15', 'JMP 15']], [0x63, ['JZ 3', 'JMP 3', 'STA 6']]][v.k]; return { byte, hx: byte.toString(16).toUpperCase().padStart(2, '0'), bin: b(byte, 8), o, a: [0, 1, 1][v.k] }; },
      stem: v => $t`存储器某单元内容是 ${v.hx}H（二进制 ${v.bin}）。当作指令执行时是哪一条？`,
      fig: (el, v) => hl(optable(el), [[OPTAB.findIndex(o => o[1] === v.byte >> 4)]]),
      ask: [{ q: '指令：', o: [v => v.o[0], v => v.o[1], v => v.o[2]], a: v => v.a, why: [] }],
      hint: ['先拆成两个 4 位。'],
      sol: [['拆字节', v => $t`高 4 位 ${v.bin.slice(0, 4)}，低 4 位 ${v.bin.slice(4)}。`], ['查表', v => $t`这是 ${v.o[v.a]}。`]],
      way: '高半字节查操作码表，低半字节是操作数。', trap: '把操作数当操作码。' },

    { id: 'alu', lv: 1, kp: ['ALU'], t: '8 位加法和标志位',
      vars: { a: [200, 128, 75], c: [100, 128, 30] }, calc: v => { const s = v.a + v.c; return { r: s & 255, z: (s & 255) === 0 ? 1 : 0, cy: s > 255 ? 1 : 0 }; },
      stem: v => $t`8 位 ALU 计算无符号数 ${v.a} + ${v.c}。结果寄存器里是多少？零标志和进位各是多少？`,
      fig: (el, v) => { const T = SD.bitTable(el, { head: ['128', '64', '32', '16', '8', '4', '2', '1'], rows: [{ l: 'A', b: b(v.a, 8) }, { l: 'B', b: b(v.c, 8) }, { l: '和', b: b(v.r, 8) }], hidden: [2] }); return { step: i => T.show(i >= 0 ? [2] : []) }; },
      ask: [{ l: '结果', a: v => v.r, tol: 0, abs: 0.5 }, { l: '零标志', a: v => v.z, tol: 0, abs: 0.1 }, { l: '进位', a: v => v.cy, tol: 0, abs: 0.1 }],
      hint: ['超过 255 就丢掉 256。'],
      sol: [['按位相加', v => $t`${v.a} + ${v.c} = ${v.a + v.c}。`], ['截成 8 位', v => $t`结果 ${v.r}，进位 ${v.cy}。`], ['零标志', v => $t`结果的 8 位${v.z ? $t('全为 0') : $t('不全为 0')}，Z = ${v.z}。`]],
      way: '寄存器只留低 8 位。', trap: '进位为 1 时忘了结果要减 256。' },

    { id: 'rf', lv: 1, kp: ['寄存器堆'], t: '写完再读',
      vars: { k: [0, 1, 2] }, calc: v => { const [ops, ra] = [[[[1, 2, 9], [1, 0, 5], [0, 2, 7]], 2], [[[1, 1, 3], [1, 1, 8], [1, 3, 4]], 1], [[[1, 3, 6], [0, 0, 2], [1, 0, 1]], 0]][v.k]; const R = [0, 0, 0, 0], hist = [R.slice()]; ops.forEach(([we, wa, d]) => { if (we) R[wa] = d; hist.push(R.slice()); }); return { ops, ra, hist, q: R[ra], txt: SD.list(ops.map(o => `(${o[0]}, ${o[1]}, ${o[2]})`)) }; },
      stem: v => $t`4 个寄存器 R0～R3 初值全 0。三个时钟沿上的（写使能, 写地址, 写数据）依次是 ${v.txt}。之后读地址为 ${v.ra}，读出多少？`,
      fig: (el, v) => { const rows = n => v.hist.slice(0, n + 1).map((r, i) => [i ? $t`沿 ${i}` : '初值'].concat(r)); const T = SD.table(el, ['时刻', 'R0', 'R1', 'R2', 'R3'], rows(0)); return { step: i => T.set(rows(i < 0 ? 0 : [1, 3][Math.min(i, 1)])) }; },
      ask: [{ l: '读出值', a: v => v.q, tol: 0, abs: 0.5 }],
      hint: ['写使能为 0 的那一拍什么也不改。'],
      sol: [['第一个沿', v => $t`写使能 ${v.ops[0][0]}，地址 ${v.ops[0][1]}，数据 ${v.ops[0][2]}。`], ['后两个沿', v => $t`最后读 R${v.ra} 得 ${v.q}。`]],
      way: '逐沿更新表格。', trap: '把写使能为 0 的那次也写进去。' },

    { id: 'ctrl', lv: 2, kp: ['控制器'], t: '哪些开关打开',
      vars: { k: [0, 1, 2] }, calc: v => ({ s: ['ADD 9', 'STA 9', 'JMP 9'][v.k], a: v.k }),
      stem: v => $t`执行 ${v.s} 时，控制器让哪些控制信号有效？`,
      fig: (el, v) => hl(SD.table(el, ['指令', '有效的控制信号'], [['ADD', 'A写、Z写'], ['STA', '存储器写'], ['JMP', 'PC装载']]), [[v.k]]),
      ask: [{ q: '有效信号：', o: ['A写、Z写', '存储器写', 'PC装载', '输出写'], a: v => v.a, why: [] }],
      hint: ['这条指令改变了哪个寄存器或存储单元？'],
      sol: [['看指令做什么', v => [$t('ADD 改 A，也更新零标志。'), $t('STA 把 A 写进存储器，寄存器都不变。'), $t('JMP 只改程序计数器。')][v.k]], ['写出信号', v => $t`有效的是：${[$t('A写、Z写'), $t('存储器写'), $t('PC装载')][v.k]}。`]],
      way: '指令改了什么，对应的写使能就有效。', trap: 'STA 时让 A 也写入。' },

    { id: 'path', lv: 2, kp: ['数据通路'], t: '数据走哪条路',
      vars: { k: [0, 1, 2] }, calc: v => ({ s: ['LDA 7', 'LDI 7', 'JMP 7'][v.k], a: v.k }),
      stem: v => $t`${v.s} 在执行拍里，数据从哪里流到哪里？`,
      fig: (el, v) => hl(SD.table(el, ['指令', '来源', '目的'], [['LDA x', '存储器 M[x]', 'A'], ['LDI n', 'IR 低 4 位', 'A'], ['JMP x', 'IR 低 4 位', 'PC']]), [[v.k]]),
      ask: [{ q: '通路：', o: ['存储器 → A', 'IR 低 4 位 → A', 'IR 低 4 位 → PC', 'A → 存储器'], a: v => v.a, why: [] }],
      hint: ['分清操作数是"地址"还是"数本身"。'],
      sol: [['操作数的含义', v => [$t('7 是地址，要先读存储器。'), $t('7 就是要装入的数。'), $t('7 是跳转目标地址。')][v.k]], ['通路', v => [$t('存储器 → A'), $t('IR 低 4 位 → A'), $t('IR 低 4 位 → PC')][v.k]]],
      way: '先问操作数是地址还是立即数。', trap: '把 LDA 7 当成把数 7 装进 A。' },

    { id: 'trace', lv: 2, kp: ['取指–译码–执行'], t: '手工单步',
      vars: { k: [0, 1, 2] }, calc: v => { const [lines, data, cell] = [[['LDI 5', 'STA 13', 'ADD 13', 'OUT', 'HLT'], {}, 13], [['LDA 14', 'SUB 15', 'STA 14', 'HLT'], { 14: 9, 15: 4 }, 14], [['LDI 7', 'ADD 15', 'ADD 15', 'STA 12', 'HLT'], { 15: 3 }, 12]][v.k]; const s = CPU14.init(CPU14.asm(lines, data)), rows = []; while (!s.halt && rows.length < 20) { const pc = s.pc; CPU14.phase(s); CPU14.phase(s); CPU14.phase(s); rows.push([pc, lines[pc], s.a, s.m[cell]]); } return { lines, data, cell, rows, A: s.a, M: s.m[cell], txt: lines.join('; '), d: Object.keys(data).map(k => `M[${k}] = ${data[k]}`).join(', ') || '—' }; },
      stem: v => $t`从地址 0 起的程序：${v.txt}。初始数据：${v.d}（其余为 0）。停机时 A 和 M[${v.cell}] 各是多少？`,
      fig: (el, v) => { const rows = n => v.rows.map((r, i) => [r[0], r[1], i < n ? r[2] : '?', i < n ? r[3] : '?']); const T = SD.table(el, ['PC', '指令', 'A', `M[${v.cell}]`], rows(0)); return { step: i => T.set(rows(i < 0 ? 0 : [2, v.rows.length][Math.min(i, 1)])) }; },
      ask: [{ l: 'A =', a: v => v.A, tol: 0, abs: 0.5 }, { l: '该存储单元 =', a: v => v.M, tol: 0, abs: 0.5 }],
      hint: ['一条一条做，每条只改一处。'],
      sol: [['前两条', v => $t`执行两条后 A = ${v.rows[1][2]}。`], ['到停机', v => $t`A = ${v.A}，M[${v.cell}] = ${v.M}。`]],
      way: '列表格记录每条指令后的状态。', trap: 'STA 之后以为 A 被清空。' },

    { id: 'sub', lv: 2, kp: ['ALU'], t: '用加法器做减法',
      vars: { a: [45, 20, 100], c: [20, 45, 100] }, calc: v => { const nb = 255 ^ v.c, s = v.a + nb + 1; return { nb, r: s & 255, cy: s > 255 ? 1 : 0 }; },
      stem: v => $t`8 位 ALU 按 A + (非 B) + 1 计算 ${v.a} − ${v.c}。非 B 的十进制值、结果字节（无符号十进制）和第 9 位进位各是多少？`,
      fig: (el, v) => { const T = SD.bitTable(el, { head: ['128', '64', '32', '16', '8', '4', '2', '1'], rows: [{ l: 'A', b: b(v.a, 8) }, { l: 'B', b: b(v.c, 8) }, { l: '非 B', b: b(v.nb, 8) }, { l: '结果', b: b(v.r, 8) }], hidden: [2, 3] }); return { step: i => T.show(i < 0 ? [] : i === 0 ? [2] : [2, 3]) }; },
      ask: [{ l: '非 B =', a: v => v.nb, tol: 0, abs: 0.5 }, { l: '结果', a: v => v.r, tol: 0, abs: 0.5 }, { l: '进位', a: v => v.cy, tol: 0, abs: 0.1 }],
      hint: ['非 B = 255 − B。'],
      sol: [['按位取反', v => $t`非 B = 255 − ${v.c} = ${v.nb}。`], ['相加再加 1', v => $t`<span class="f">${v.a} + ${v.nb} + 1 = ${v.a + v.nb + 1}</span>`], ['截成 8 位', v => $t`结果 ${v.r}，进位 ${v.cy}（1 表示够减）。`]],
      chk: '结果为 ≥128 且没有进位时，按补码读就是负数。', way: '取反加一就是取相反数。', trap: '忘了加 1。' },

    { id: 'perf', lv: 2, kp: ['取指–译码–执行'], t: '这台机器有多快',
      vars: { f: [12, 6, 24], n: [1000, 500, 3000] }, calc: v => ({ mips: r3(v.f / 3), t: r3(v.n * 3 / v.f) }),
      stem: v => $t`时钟 ${v.f} MHz，每条指令取指、译码、执行共 3 拍。每秒执行多少百万条指令？执行 ${v.n} 条指令要多少微秒？`,
      fig: (el, v) => hl(SD.table(el, ['量', '算式'], [['指令速率', `${v.f} MHz / 3`], ['总拍数', `${v.n} × 3`], ['时间', '总拍数 / 时钟频率']]), [[0], [1, 2]]),
      ask: [{ l: 'MIPS =', a: v => v.mips }, { l: '时间 =', a: v => v.t, u: 'µs' }],
      hint: ['1 MHz 时每拍 1 µs。'],
      sol: [['速率', v => $t`<span class="f">${v.f} / 3 = ${v.mips} 百万条/秒</span>`], ['时间', v => $t`<span class="f">${v.n} × 3 / ${v.f} = ${v.t} µs</span>`]],
      way: '时间 = 指令数 × 每条拍数 / 频率。', trap: '当成一拍一条。' },

    { id: 'loop', lv: 3, kp: ['取指–译码–执行', '控制器'], t: '循环执行了多少条指令',
      vars: { n: [3, 5, 10] }, calc: v => { const s = CPU14.run(CPU14.asm([`LDI ${v.n}`, 'OUT', 'SUB 15', 'JZ 5', 'JMP 1', 'OUT', 'HLT'], { 15: 1 }), 900); return { cnt: s.n, outs: s.outs.length, clk: s.n * 3 }; },
      stem: v => $t`程序：0: LDI ${v.n}；1: OUT；2: SUB 15；3: JZ 5；4: JMP 1；5: OUT；6: HLT。M[15] = 1。到停机共执行多少条指令？输出几次？用了多少拍？`,
      fig: (el, v) => hl(SD.table(el, ['部分', '指令', '执行次数'], [['开头', 'LDI', '1'], ['完整循环', 'OUT SUB JZ JMP', `${v.n} − 1`], ['最后一轮', 'OUT SUB JZ', '1'], ['收尾', 'OUT HLT', '1']]), [[0], [1], [2, 3]]),
      ask: [{ l: '指令条数', a: v => v.cnt, tol: 0, abs: 0.5 }, { l: '输出次数', a: v => v.outs, tol: 0, abs: 0.5 }, { l: '总拍数', a: v => v.clk, tol: 0, abs: 0.5 }],
      hint: ['最后一轮 JZ 跳走，不执行 JMP。'],
      sol: [['开头', () => $t('LDI 执行 1 次。')], ['循环', v => $t`完整的 4 条循环 ${v.n - 1} 次，最后一轮 3 条。`], ['合计', v => $t`共 ${v.cnt} 条指令，输出 ${v.outs} 次，${v.clk} 拍。`]],
      chk: '指令条数 = 4n + 2。', way: '把首轮、循环体、末轮分开数。', trap: '最后一轮多算一条 JMP。' },

    { id: 'crit', lv: 3, kp: ['数据通路'], t: '单周期实现能跑多快',
      vars: { m: [4, 8, 10], d: [1, 1, 2], u: [3, 4, 5] }, calc: v => { const T = 0.5 + v.m + v.d + v.m + v.u + 0.5; return { T: r3(T), f: r3(1000 / T) }; },
      stem: v => $t`假如改成一拍做完一条 ADD：PC 输出延迟 0.5 ns，存储器读 ${v.m} ns（取指一次、取操作数一次），译码 ${v.d} ns，ALU ${v.u} ns，寄存器建立时间 0.5 ns。最小时钟周期和最高频率是多少？`,
      fig: (el, v) => { const seg = [['PC', 0.5], ['取指读存储器', v.m], ['译码', v.d], ['读操作数', v.m], ['ALU', v.u], ['建立', 0.5]]; const rows = n => seg.map((s, i) => [s[0], s[1] + ' ns', i < n ? r3(seg.slice(0, i + 1).reduce((x, y) => x + y[1], 0)) + ' ns' : '?']); const T = SD.table(el, ['环节', '延迟', '累计'], rows(0)); return { step: i => T.set(rows(i < 0 ? 0 : [3, 6][Math.min(i, 1)])) }; },
      ask: [{ l: 'T_{min} =', a: v => v.T, u: 'ns' }, { l: 'f_{max} =', a: v => v.f, u: 'MHz' }],
      hint: ['这条路径上存储器出现两次。'],
      sol: [['串起路径', () => $t('PC → 存储器 → 译码 → 存储器 → ALU → A。')], ['求和', v => $t`<span class="f">T = ${v.T} ns，f = ${v.f} MHz</span>`]],
      way: '单周期结构的周期由最长指令决定；分拍可以缩短每一拍。', trap: '存储器只算一次。' },

    { id: 'design', lv: 3, kp: ['控制器', 'ALU'], t: '给机器加一条 AND 指令',
      vars: { a: [182, 204, 255], m: [15, 170, 60] }, calc: v => ({ r: v.a & v.m, z: (v.a & v.m) === 0 ? 1 : 0 }),
      stem: v => $t`想增加指令 AND x：A ← A 与 M[x]（按位），用空闲的操作码 9。除了 ALU 要选"与"运算，控制器应让哪些写信号有效？若 A = ${v.a}、M[x] = ${v.m}，执行后 A 是多少？`,
      fig: (el, v) => { const T = SD.bitTable(el, { head: ['128', '64', '32', '16', '8', '4', '2', '1'], rows: [{ l: 'A', b: b(v.a, 8) }, { l: 'M[x]', b: b(v.m, 8) }, { l: '新 A', b: b(v.r, 8) }], hidden: [2] }); return { step: i => T.show(i >= 1 ? [2] : []) }; },
      ask: [{ q: '写信号：', o: ['A写、Z写', '存储器写', 'PC装载'], a: () => 0, why: [] }, { l: '新的 A', a: v => v.r, tol: 0, abs: 0.5 }],
      hint: ['和 ADD 走同一条通路。'],
      sol: [['对照 ADD', () => $t('结果写回 A 并更新零标志；译码器里在 A写 和 Z写 的"或"项中加上操作码 9 的最小项。')], ['按位与', v => $t`<span class="f">${b(v.a, 8)} AND ${b(v.m, 8)} = ${b(v.r, 8)} = ${v.r}</span>`]],
      way: '新指令尽量复用现有数据通路，只加控制项。', trap: '以为要新增一套寄存器。' }
  ]);
})();
