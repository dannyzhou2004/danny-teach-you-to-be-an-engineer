/* 第 8 章习题 */
(function () {
  const bits = s => s.split('').map(Number);
  /* 逐拍填出来的表：rows 的第一列总是显示 */
  function seqTable(el, head, rows, upto) {
    const show = k => SD.table(el, head, rows.map((r, i) => i < k ? r : r.map((c, j) => j ? '?' : c))).hl(k > 0 && k <= rows.length ? [k - 1] : null);
    show(0);
    return { step: i => show(i < 0 ? 0 : upto[Math.min(i, upto.length - 1)]) };
  }
  function qfig(el, rows, data, ans, upto) {
    const n = Object.values(data)[0].length, w = SD.wave(el, rows, {}, n);
    const show = k => { const d = Object.assign({}, data); for (const key in ans) d[key] = ans[key].map((v, i) => i < k ? v : 'x'); w.set(d).show(n); };
    show(0);
    return { step: i => show(i < 0 ? 0 : upto[Math.min(i, upto.length - 1)]) };
  }
  const opts = (right, cands) => { const d = []; for (const c of cands) if (c !== right && !d.includes(c)) d.push(c); return [d[0], right, d[1]]; };
  const pick = [v => v.o[0], v => v.o[1], v => v.o[2]];
  /* 按转移表跑一遍 */
  const run = (next, out, x) => { let s = 0; return x.map(b => { const r = { s, z: out[s][b], n: next[s][b] }; s = r.n; return r; }); };

  Drill.add('ch8', [
    { id: 'walk', lv: 1, kp: ['状态与状态图'], t: '沿状态图走一遍',
      vars: { k: [0, 1, 2] }, calc: v => { const x = bits(['11010', '01101', '10011'][v.k]), tr = run([[0, 1], [2, 0], [1, 2]], [[0, 0], [0, 0], [0, 0]], x); return { x, xs: x.join(''), tr, end: tr[tr.length - 1].n }; },
      stem: v => $t`状态机有三个状态：S0（0 → S0，1 → S1）、S1（0 → S2，1 → S0）、S2（0 → S1，1 → S2）。从 S0 开始依次输入 ${v.xs}，最后停在哪个状态？（填编号）`,
      fig: (el, v) => seqTable(el, ['拍', '现态', '输入', '次态'], v.tr.map((r, i) => [i + 1, 'S' + r.s, v.x[i], 'S' + r.n]), [1, 3, 5]),
      ask: [{ l: '最终状态编号 =', a: v => v.end, tol: 0.001 }],
      hint: ['一拍一拍走。'],
      sol: [['第 1 拍', v => $t`S0 收到 ${v.x[0]}，到 S${v.tr[0].n}。`], ['第 2、3 拍', v => $t`依次到 S${v.tr[1].n}、S${v.tr[2].n}。`], ['最后两拍', v => $t`到 S${v.tr[3].n}、S${v.end}。`]],
      chk: () => $t('这台机器记录的是"读到的二进制数除以 3 的余数"。'), way: '状态图就是一张查表。', trap: '把次态当成现态连续用两次。' },

    { id: 'type', lv: 1, kp: ['Moore 与 Mealy'], t: '认型号',
      vars: { k: [0, 1, 2] }, calc: v => ({ eq: ['Z = Q_1·!{Q_0}', 'Z = X·Q_1', 'Z = Q_1 ⊕ Q_0'][v.k], t: v.k === 1 ? 1 : 0 }),
      stem: v => $t`某时序电路的输出方程为 ${v.eq}（X 是输入，Q 是状态）。它是哪种状态机？输入在两个时钟沿之间变化时，输出会不会立刻跟着变？`,
      fig: (el, v) => { const T = SD.table(el, ['量', '内容'], [['输出方程', v.eq], ['含输入 X 吗', '?']]); return { step: i => { T.set([['输出方程', v.eq], ['含输入 X 吗', i >= 0 ? (v.t ? '含' : '不含') : '?']]).hl(i >= 0 ? [1] : null); } }; },
      ask: [{ q: '类型：', o: ['Moore 型，不会立刻变', 'Mealy 型，可能立刻变'], a: v => v.t, why: [] }],
      hint: ['看输出方程里有没有输入。'],
      sol: [['看输出方程', v => v.t ? $t('输出里含有输入 X。') : $t('输出只含状态变量。')], ['下结论', v => v.t ? $t('Mealy 型：X 一变，Z 可能马上变，不等时钟。') : $t('Moore 型：只有状态在时钟沿改变时 Z 才变。')]],
      way: '输出方程里找输入。', trap: '看状态方程里有没有输入（两种类型的次态都和输入有关）。' },

    { id: 'nff', lv: 1, kp: ['状态表与状态编码'], t: '要几个触发器',
      vars: { m: [5, 10, 17] }, calc: v => ({ b: Math.ceil(Math.log2(v.m)), un: Math.pow(2, Math.ceil(Math.log2(v.m))) - v.m }),
      stem: v => $t`状态机有 ${v.m} 个状态。二进制编码最少需要几个触发器，多出几个无效编码？若用独热编码需要几个触发器？`,
      fig: (el, v) => seqTable(el, ['编码方式', '触发器数', '无效状态数'], [['二进制', v.b, v.un], ['独热', v.m, '2^n − M']], [1, 2]),
      ask: [{ l: '二进制：触发器数 =', a: v => v.b, tol: 0.001 }, { l: '无效编码数 =', a: v => v.un, tol: 0.001 }, { l: '独热：触发器数 =', a: v => v.m, tol: 0.001 }],
      hint: ['2^n 要不小于状态数。'],
      sol: [['二进制编码', v => $t`<span class="f">n = ⌈log_2 ${v.m}⌉ = ${v.b}</span>无效编码 2^{${v.b}} − ${v.m} = ${v.un}。`], ['独热编码', v => $t`每个状态一个触发器：${v.m} 个。`]],
      way: '2^n ≥ M。', trap: '直接用状态数当二进制编码的位数。' },

    { id: 'mealy', lv: 2, kp: ['Moore 与 Mealy', '状态与状态图'], t: '画 101 检测器的输出',
      vars: { k: [0, 1, 2] }, calc: v => { const x = bits(['11010110', '10101001', '01011101'][v.k]), tr = run([[0, 1], [2, 1], [0, 1]], [[0, 0], [0, 0], [0, 1]], x), z = tr.map(r => r.z), s = z.join(''); return { x, xs: x.join(''), tr, z, s, o: opts(s, [x.map((b, i) => i >= 2 && x[i - 2] && !x[i - 1] && b && !(i >= 4 && x[i - 4] && !x[i - 3] && x[i - 2]) ? 1 : 0).join(''), '0' + s.slice(0, -1), s.split('').reverse().join('')]) }; },
      stem: v => $t`Mealy 型 101 序列检测器（允许重叠），初态 S0，输入依次为 ${v.xs}。输出序列 Z 是什么？`,
      fig: (el, v) => qfig(el, [{ k: 'X' }, { k: 'S', l: '状态', bus: true }, { k: 'Z', c: 'red' }], { X: v.x }, { S: v.tr.map(r => 'S' + r.s), Z: v.z }, [3, 6, 8]),
      ask: [{ q: 'Z =', o: pick, a: 1, why: ['检查是否漏掉了重叠的情况。', '', '再逐拍走一遍。'] }],
      hint: ['状态表：S0(1→S1)、S1(0→S2)、S2(1→S1 且 Z=1)。'],
      sol: [['前三拍', v => $t`Z 的前三位是 ${v.s.slice(0, 3)}。`], ['中间三拍', v => $t`接着是 ${v.s.slice(3, 6)}。`], ['最后两拍', v => $t`完整输出 ${v.s}。`]],
      way: '先写状态序列，输出自然就有了。', trap: '成功后回到 S0，漏掉重叠。' },

    { id: 'reduce', lv: 2, kp: ['状态化简'], t: '哪两个状态可以合并',
      vars: { k: [0, 1] }, calc: v => ({ rows: v.k ? [['A', 'B/0', 'C/0'], ['B', 'A/0', 'D/1'], ['C', 'A/0', 'B/0'], ['D', 'B/0', 'C/0']] : [['A', 'B/0', 'C/0'], ['B', 'C/0', 'A/1'], ['C', 'A/0', 'D/0'], ['D', 'C/0', 'A/1']], a: v.k ? 0 : 1 }),
      stem: () => $t('表中各项是"次态/输出"。哪一对状态等价？'),
      fig: (el, v) => { const T = SD.table(el, ['现态', 'X=0', 'X=1'], v.rows); return { step: i => T.hl(i < 0 ? null : v.k ? [0, 3] : [1, 3]) }; },
      ask: [{ q: '等价对：', o: ['A 与 D', 'B 与 D', 'A 与 C'], a: v => v.a, why: [] }],
      hint: ['先找输出列完全相同的行。', '再看次态是否相同。'],
      sol: [['按输出分组', v => v.k ? $t('输出全 0 的行是 A、C、D；B 在 X = 1 时输出 1。') : $t('X = 1 时输出 1 的是 B、D，输出全 0 的是 A、C。')], ['比较次态', v => v.k ? $t('A 与 D 的次态都是 B、C，完全相同，等价。C 的次态是 A、B，和它们不同。') : $t('B 与 D 的次态都是 C、A，完全相同，等价。A 与 C 的次态不同。')]],
      way: '先分输出类，再在类内比次态。', trap: '只看次态，不看输出。' },

    { id: 'deq', lv: 2, kp: ['同步时序设计流程', '状态表与状态编码'], t: '由次态表求驱动方程',
      vars: { k: [0, 1, 2] }, calc: v => ({ m: [[1, 3], [1, 2], [0, 1, 2, 3]][v.k], e: ['D = X·Q + !{X}·!{Q}', 'D = X ⊕ Q', 'D = !{X}'][v.k] }),
      stem: v => $t`单状态变量状态机，用 D 触发器实现。次态 Q^{+} 为 1 的 (X, Q) 组合编号（X 为高位）是 ${v.k === 2 ? '0, 1' : v.k === 1 ? '1, 2' : '0, 3'}。D 端应接什么？`,
      fig: (el, v) => { const on = [[0, 3], [1, 2], [0, 1]][v.k]; const T = SD.table(el, ['X', 'Q', 'Q^{+}'], [0, 1, 2, 3].map(i => [i >> 1, i & 1, on.includes(i) ? 1 : 0])); return { step: i => T.hl(i < 0 ? null : on) }; },
      ask: [{ q: 'D =', o: [v => ['D = X ⊕ Q', 'D = X·Q + !{X}·!{Q}', 'D = X'][v.k], v => v.e, v => ['D = X·Q', 'D = X + Q', 'D = !{Q}'][v.k]], a: 1, why: ['代入表里的行检查。', '', '代入表里的行检查。'] }],
      hint: ['D 触发器的驱动方程就是次态函数。'],
      sol: [['写出最小项', v => $t`Q^{+} = Σm(${v.k === 2 ? '0, 1' : v.k === 1 ? '1, 2' : '0, 3'})。`], ['化简', v => $t`<span class="f">${v.e}</span>`]],
      way: '次态表 → 卡诺图 → 驱动方程。', trap: '把 X 和 Q 的高低位弄反。' },

    { id: 'ana', lv: 2, kp: ['时序电路分析'], t: '分析一个双触发器电路',
      vars: { k: [0, 1, 2] }, calc: v => { const f = [(a, b) => [b, 1 - a], (a, b) => [b, 1 - (a | b)], (a, b) => [a ^ b, 1 - b]][v.k]; let q = [0, 0]; const seq = ['00']; for (let i = 0; i < 4; i++) { q = f(q[0], q[1]); seq.push(q.join('')); } const m = seq.indexOf('00', 1); return { m, seq, e: ['D_1 = Q_0，D_0 = !{Q_1}', 'D_1 = Q_0，D_0 = !{Q_1 + Q_0}', 'D_1 = Q_1 ⊕ Q_0，D_0 = !{Q_0}'][v.k] }; },
      stem: v => $t`两个 D 触发器：${$t(v.e)}。从 Q_1 Q_0 = 00 开始，几个时钟后第一次回到 00？`,
      fig: (el, v) => seqTable(el, ['时钟', 'Q_1 Q_0'], v.seq.map((s, i) => [i, s]), [2, v.m + 1]),
      ask: [{ l: '周期 =', a: v => v.m, tol: 0.001 }],
      hint: ['把现态代入驱动方程得到下一状态。'],
      sol: [['从 00 出发算两步', v => $t`00 → ${v.seq[1]} → …`], ['直到回到 00', v => $t`序列 ${v.seq.slice(0, v.m + 1).join(' → ')}，周期 ${v.m}。`]],
      way: '驱动方程 → 次态表 → 循环。', trap: '用刚算出的 Q_1 去算同一拍的 Q_0。' },

    { id: 'vend', lv: 3, kp: ['同步时序设计流程', '状态与状态图'], t: '自动售货机要几个状态',
      vars: { p: [2, 3, 5] }, calc: v => ({ n: v.p * 2, half: v.p * 2 }),
      stem: v => $t`售货机只收 5 角和 1 元硬币，商品 ${v.p} 元，投够立即出货并回到初态（多投的钱不找）。以"已投金额"为状态，Mealy 型最少需要几个状态？二进制编码要几个触发器？`,
      fig: (el, v) => seqTable(el, ['状态', '已投金额'], [...Array(v.n)].map((_, i) => ['S' + i, (i / 2) + $t(' 元')]), [2, v.n, v.n]),
      ask: [{ l: '状态数 =', a: v => v.n, tol: 0.001 }, { l: '触发器数 =', a: v => Math.ceil(Math.log2(v.n)), tol: 0.001 }],
      hint: ['列出所有"还没投够"的金额。'],
      sol: [['未投够的金额', v => $t`0，0.5，1，…，${v.p - 0.5} 元。`], ['数状态', v => $t`共 ${v.n} 个（Mealy 型投够的瞬间直接出货回 S0，不需要单独状态）。`], ['定触发器数', v => $t`<span class="f">⌈log_2 ${v.n}⌉ = ${Math.ceil(Math.log2(v.n))}</span>`]],
      chk: () => $t('若改用 Moore 型，还要加一个"出货"状态。'), way: '状态 = 尚未完成时需要记住的全部情况。', trap: '把"出货"也算进 Mealy 的状态。' },

    { id: 'self', lv: 3, kp: ['同步时序设计流程', '时序电路分析'], t: '能不能自启动',
      vars: { k: [0, 1] }, calc: v => ({ e: v.k ? 'D_2 = Q_1，D_1 = Q_0，D_0 = !{Q_2}' : 'D_2 = Q_1，D_1 = Q_0，D_0 = Q_2', start: v.k ? '000' : '001', cyc: v.k ? '000 → 001 → 011 → 111 → 110 → 100 → 000' : '001 → 010 → 100 → 001', bad: v.k ? '010' : '011', nx: v.k ? '101' : '110', back: v.k ? '101 → 010 → 101' : '011 → 110 → 101 → 011' }),
      stem: v => $t`三个 D 触发器：${$t(v.e)}。设计者要的主循环是从 ${v.start} 开始的那一圈。若上电后是 ${v.bad}，下一状态是什么（按十进制填）？电路能否自启动？`,
      fig: (el, v) => seqTable(el, ['循环', '状态序列'], [['主循环', v.cyc], ['从无效状态出发', v.back]], [1, 2]),
      ask: [{ l: '下一状态 =', a: v => parseInt(v.nx, 2), tol: 0.001 }, { q: '能否自启动：', o: ['能', '不能'], a: 1, why: ['无效状态自己形成了另一个循环。', ''] }],
      hint: ['左移一位，最低位按方程补。'],
      sol: [['先走主循环', v => $t`${v.cyc}。`], ['代入无效状态', v => $t`${v.back}，一直回不到主循环。`], ['结论', () => $t('不能自启动。需要修改驱动方程（改变无关项的取值）或在上电时强制复位。')]],
      way: '把每个无效状态都走一遍。', trap: '只验证主循环。' },

    { id: 'moore', lv: 3, kp: ['Moore 与 Mealy', '状态表与状态编码'], t: 'Mealy 改 Moore',
      stem: () => $t('101 序列检测器（允许重叠）的 Mealy 版本有 S0、S1、S2 三个状态。改成 Moore 版本需要几个状态？"成功"状态收到 0 时应转到哪个状态？'),
      fig: el => seqTable(el, ['Moore 状态', '含义', 'X=0', 'X=1', 'Z'], [['S0', '没匹配', 'S0', 'S1', 0], ['S1', '收到 1', 'S2', 'S1', 0], ['S2', '收到 10', 'S0', 'S3', 0], ['S3', '收到 101', 'S2', 'S1', 1]], [2, 3, 4]),
      ask: [{ l: '状态数 =', a: () => 4, tol: 0.001 }, { q: '成功状态收到 0 转到：', o: ['S0', 'S1', 'S2'], a: 2, why: ['101 后面的 0 和前面的 1 组成了 10。', '此时末尾是 0，不是 1。', ''] }],
      hint: ['输出要挂在状态上，所以"刚成功"需要单独的状态。'],
      sol: [['保留原来三个状态', () => $t('S0、S1、S2 的含义不变，输出都是 0。')], ['增加成功状态', () => $t('S3 表示"刚收到 101"，输出 1；S2 收到 1 转到 S3。')], ['确定 S3 的转移', () => $t('收到 0：末尾两位是 10，转到 S2；收到 1：末尾是 1，转到 S1。')]],
      chk: () => $t('输入 10101：S0 S1 S2 S3 S2 S3，两次输出 1。'), way: 'Moore：每种不同输出都要有自己的状态。', trap: 'S3 收到 0 就回 S0。' }
  ]);
})();
