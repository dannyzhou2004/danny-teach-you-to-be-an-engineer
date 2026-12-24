/* 第 2 章习题 */
(function () {
  const AB = [[0, 0], [0, 1], [1, 0], [1, 1]];
  const G = { AND: (a, b) => a & b, OR: (a, b) => a | b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b, XNOR: (a, b) => 1 - (a ^ b) };
  const NAME = { AND: '与门', OR: '或门', NAND: '与非门', NOR: '或非门', XOR: '异或门', XNOR: '同或门' };
  const out = k => AB.map(([a, b]) => G[k](a, b)).join('');
  /* 两输入门的小电路图 */
  const gateFig = (el, kind) => Sch(el, { w: 18, h: 8, alt: '待识别的门', wires: [[[3, 2], [5, 2], [5, 3], [7, 3]], [[3, 6], [5, 6], [5, 5], [7, 5]], [[12, 4], [14, 4]]],
    parts: [{ id: 'A', k: 'IN', at: [3, 2], l: 'A' }, { id: 'B', k: 'IN', at: [3, 6], l: 'B' }, { id: 'g', k: kind, at: [7, 4] }, { id: 'Y', k: 'OUT', at: [14, 4], l: 'Y' }] });
  /* 带高亮行的真值表：rows(i) 返回第 i 步要亮的行 */
  const tableFig = (el, cols, f, inNames, rows) => {
    const n = inNames.length, combos = [...Array(1 << n)].map((_, i) => inNames.map((_, j) => i >> (n - 1 - j) & 1));
    const draw = s => { const hi = s < 0 ? [] : rows(s); el.innerHTML = `<div class="scroll"><table class="tt1"><thead><tr>${inNames.concat(cols).map(c => `<th>${KIT.sub($t(c))}</th>`).join('')}</tr></thead><tbody>${combos.map((x, i) => `<tr class="${hi.includes(i) ? 'on' : ''}">${x.map(v => `<td>${v}</td>`).join('')}${f(x, s).map(v => `<td><b>${v}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
    draw(-1); return { step: draw };
  };

  const SIMP = [
    { src: 'A·B + A·!{B}', f: (a, b) => (a & b) | (a & (1 - b)), o: ['A', 'B', 'A + B'], a: 0, law: '提出 A：A·(B + !{B}) = A·1 = A。', names: ['A', 'B'] },
    { src: 'A + !{A}·B', f: (a, b) => a | ((1 - a) & b), o: ['A', 'A + B', 'A·B'], a: 1, law: '分配律：(A + !{A})·(A + B) = A + B。', names: ['A', 'B'] },
    { src: 'A·B + !{A}·C + B·C', f: (a, b, c) => (a & b) | ((1 - a) & c) | (b & c), o: ['A·B + C', 'B + !{A}·C', 'A·B + !{A}·C'], a: 2, law: '冗余项定理：B·C 已被另外两项覆盖。', names: ['A', 'B', 'C'] }
  ];
  const BAR = [
    { src: 'A·!{B} + C', f: (a, b, c) => 1 - ((a & (1 - b)) | c), o: ['(!{A} + B)·!{C}', '!{A}·B + !{C}', '!{A}·B·!{C}'], a: 0, s1: '外层是"或"：拆开后变"与"，得 <span class="ov">A·!{B}</span>·!{C}。', s2: '再拆 <span class="ov">A·!{B}</span>：与变或，!{A} + B。两个非号叠在一起抵消。' },
    { src: '(A + B)·!{C}', f: (a, b, c) => 1 - ((a | b) & (1 - c)), o: ['!{A} + !{B} + C', '!{A}·!{B} + C', '!{A}·!{B}·C'], a: 1, s1: '外层是"与"：拆开后变"或"，得 <span class="ov">A + B</span> + C。', s2: '再拆 <span class="ov">A + B</span>：或变与，!{A}·!{B}。' },
    { src: '!{A}·B·C', f: (a, b, c) => 1 - ((1 - a) & b & c), o: ['A·!{B}·!{C}', '!{A} + B + C', 'A + !{B} + !{C}'], a: 2, s1: '三项相与，拆开后变三项相或。', s2: '各项取反：!{A} 取反还原成 A，B 变 !{B}，C 变 !{C}。' }
  ];

  Drill.add('ch2', [
    { id: 'tt', lv: 1, kp: ['复合门', '与或非'], t: '由真值表认门',
      vars: { g: ['NAND', 'XOR', 'AND'] }, calc: v => ({ y: out(v.g) }),
      stem: v => $t`某个两输入门，输入按 00、01、10、11 的顺序给出时，输出依次是 ${SD.list(v.y.split(''))}。它是什么门？`,
      fig: (el, v) => tableFig(el, ['Y'], x => [G[v.g](...x)], ['A', 'B'], s => AB.map(([a, b], i) => [a, b, i]).filter(([a, b]) => G[v.g](a, b) === (s === 0 ? 1 : 0)).map(r => r[2])),
      ask: [{ q: '它是：', o: ['与门', '与非门', '异或门', '或非门'], a: v => ({ AND: 0, NAND: 1, XOR: 2 })[v.g], why: [] }],
      hint: ['看输出 1 出现在哪几行。'],
      sol: [['找出输出为 1 的行', v => $t`输出为 1 的输入组合：${SD.list(AB.filter(([a, b]) => G[v.g](a, b)).map(r => r.join('')))}。`], ['用一句话概括', v => v.g === 'NAND' ? $t('只有 11 时输出 0："全 1 出 0"，是与非门。') : v.g === 'XOR' ? $t('两个输入不同时为 1："不同出 1"，是异或门。') : $t('只有 11 时输出 1："全 1 出 1"，是与门。')]],
      way: '先看哪一行与众不同，再对照"全 1、有 1、不同、相同"几句口诀。', trap: '把与非和或非弄混：与非只有 11 出 0，或非只有 00 出 1。' },

    { id: 'sym', lv: 1, kp: ['逻辑符号', '复合门'], t: '认符号，写表达式',
      vars: { g: ['NOR', 'XOR', 'NAND'] }, calc: v => ({ e: { NOR: '!{A+B}', XOR: 'A ⊕ B', NAND: '!{A·B}' }[v.g] }),
      stem: '下图是什么门？切换国内、德国、英美三种画法，再写出它的表达式。点 A、B 可以试它的行为。',
      fig: (el, v) => { const S = gateFig(el, v.g); return { step: i => { if (i === 0) S.set({ A: 0, B: 0 }); if (i === 1) S.set({ A: 1, B: 0 }); if (i === 2) S.set({ A: 1, B: 1 }); } }; },
      ask: [{ q: '表达式是：', o: ['!{A+B}', 'A ⊕ B', '!{A·B}', 'A + B'], a: v => ({ NOR: 0, XOR: 1, NAND: 2 })[v.g], why: [] }],
      hint: ['IEC 方框里的字：& 是与，≥1 是或，=1 是异或。输出端的小圆圈表示取反。'],
      sol: [['试输入 00', v => $t`A=0、B=0 时输出 ${G[v.g](0, 0)}。`], ['试输入 10', v => $t`A=1、B=0 时输出 ${G[v.g](1, 0)}。`], ['试输入 11，定结论', v => $t`A=1、B=1 时输出 ${G[v.g](1, 1)}。所以是${$t(NAME[v.g])}，Y = ${v.e}。`]],
      way: '方框里的字决定运算，圆圈决定要不要取反。', trap: '漏看输出端的小圆圈。' },

    { id: 'eval', lv: 1, kp: ['与或非'], t: '按运算顺序求值',
      vars: { A: [1, 1, 0], B: [0, 1, 0], C: [0, 0, 1] }, calc: v => ({ nb: 1 - v.B, p: v.A & (1 - v.B), y: (v.A & (1 - v.B)) | v.C }),
      stem: v => $t`Y = A·!{B} + C。当 A = ${v.A}、B = ${v.B}、C = ${v.C} 时，Y 是多少？`,
      fig: (el, v) => {
        const S = Sch(el, { w: 28, h: 11, alt: '表达式对应的电路', wires: [[[3, 2], [11, 2], [11, 3], [12, 3]], [[3, 5], [5, 5]], [[10, 5], [12, 5]], [[3, 9], [18, 9], [18, 7], [19, 7]], [[17, 4], [18, 4], [18, 5], [19, 5]], [[24, 6], [25, 6]]],
          parts: [{ id: 'A', k: 'IN', at: [3, 2], l: 'A', v: v.A, fix: true }, { id: 'B', k: 'IN', at: [3, 5], l: 'B', v: v.B, fix: true }, { id: 'C', k: 'IN', at: [3, 9], l: 'C', v: v.C, fix: true }, { id: 'n', k: 'NOT', at: [5, 5] }, { id: 'a', k: 'AND', at: [12, 4] }, { id: 'o', k: 'OR', at: [19, 6] }, { id: 'Y', k: 'OUT', at: [25, 6], l: 'Y' }] });
        return { step: i => S.light(i === 0 ? ['n'] : i === 1 ? ['a'] : i === 2 ? ['o', 'Y'] : []) };
      },
      ask: [{ l: 'Y =', a: v => v.y, abs: 0.1, tol: 0.001 }],
      hint: ['顺序：先非，再与，最后或。'],
      sol: [['先算非', v => $t`!{B} = ${v.nb}。`], ['再算与', v => $t`A·!{B} = ${v.A}·${v.nb} = ${v.p}。`], ['最后算或', v => $t`Y = ${v.p} + ${v.C} = ${v.y}。`]],
      way: '把式子看成一级级的门，从输入一层层往后算。', trap: '从左到右硬算，忽略了"与"先于"或"。' },

    { id: 'wave', lv: 1, kp: ['复合门'], t: '画输出波形',
      vars: { g: ['NAND', 'NOR', 'XOR'] }, calc: v => { const A = '00110110', B = '01011100', f = k => A.split('').map((a, i) => G[k](+a, +B[i])).join(''); return { A, B, y: f(v.g), d1: f({ NAND: 'AND', NOR: 'OR', XOR: 'XNOR' }[v.g]), d2: f(v.g === 'XOR' ? 'OR' : 'XOR') }; },
      stem: v => $t`${$t(NAME[v.g])}的两个输入 A、B 如图（每格一个时间段）。输出 Y 在 8 个时间段里依次是什么？`,
      fig: (el, v) => {
        const W = U.wave(el, { rows: [{ k: 'A', l: 'A' }, { k: 'B', l: 'B' }, { k: 'Y', l: 'Y', c: 'red' }], rh: 40 });
        const P = s => s.split('').map((c, i) => [i, +c]);
        const set = s => W.set({ T: 8, rows: { A: P(v.A), B: P(v.B), Y: s < 0 ? [[0, 'x']] : s === 0 ? P(v.y.slice(0, 4)).concat([[4, 'x']]) : P(v.y) }, spans: s === 0 ? [{ t0: 0, t1: 4, c: 'gold', k: 'Y' }] : s === 1 ? [{ t0: 4, t1: 8, c: 'gold', k: 'Y' }] : [] });
        set(-1); return { step: set };
      },
      ask: [{ q: 'Y 依次是：', o: [v => v.d1, v => v.y, v => v.d2], a: 1, why: ['每一位都反了，或者用错了对应的门。', '', '这是另一种门的输出。'] }],
      hint: ['一格一格地查：每一格里 A、B 是几，按门的规则写出 Y。'],
      sol: [['前四格', v => $t`A、B 依次是 00、01、10、11，输出 ${v.y.slice(0, 4)}。`], ['后四格', v => $t`A、B 依次是 01、11、10、00，输出 ${v.y.slice(4)}。`]],
      way: '时序图题就是把真值表按时间顺序查一遍，在任一输入跳变的地方划竖线分段。', trap: '只在 A 跳变时更新输出，忘了 B 的跳变。' },

    { id: 'simp', lv: 2, kp: ['逻辑代数定律'], t: '用定律化简',
      vars: { k: [0, 1, 2] }, calc: v => ({ q: SIMP[v.k] }),
      stem: v => $t`化简 Y = ${v.q.src}。`,
      fig: (el, v) => tableFig(el, ['原式', '化简后'], (x, s) => [v.q.f(...x), s >= 1 ? v.q.f(...x) : '?'], v.q.names, s => s < 1 ? [...Array(1 << v.q.names.length).keys()].filter(i => v.q.f(...v.q.names.map((_, j) => i >> (v.q.names.length - 1 - j) & 1))) : []),
      ask: [{ q: '最简结果：', o: [v => v.q.o[0], v => v.q.o[1], v => v.q.o[2]], a: v => v.q.a, why: [] }],
      hint: ['找"只差一个取反变量"的项，或者被别的项整个覆盖的项。'],
      sol: [['用定律', v => $t(v.q.law)], ['用真值表核对', v => $t`结果 ${v.q.o[v.q.a]} 在每一行都与原式相同（看表的两列）。`]],
      way: '常用三招：并项（X·Y + X·!{Y} = X）、吸收（X + X·Y = X）、消非因子（X + !{X}·Y = X + Y）。', trap: '化完不核对。挑两三行代进去，几秒钟就能发现错。' },

    { id: 'dm', lv: 2, kp: ['德摩根定理'], t: '拆掉长非号',
      vars: { k: [0, 1, 2] }, calc: v => ({ q: BAR[v.k] }),
      stem: v => $t`把 Y = <span class="ov">${v.q.src}</span> 改写成只在单个变量上有非号的形式。`,
      fig: (el, v) => tableFig(el, ['Y'], x => [v.q.f(...x)], ['A', 'B', 'C'], () => [0, 1, 2, 3, 4, 5, 6, 7].filter(i => v.q.f(i >> 2 & 1, i >> 1 & 1, i & 1))),
      ask: [{ q: '结果是：', o: [v => v.q.o[0], v => v.q.o[1], v => v.q.o[2]], a: v => v.q.a, why: [] }],
      hint: ['从最外层开始，一次只拆一层：非号断开，与和或对调。', '拆开后别忘了加括号，保持原来的运算次序。'],
      sol: [['拆最外层', v => $t(v.q.s1)], ['拆里层', v => $t(v.q.s2)], ['写出结果并核对', v => $t`Y = ${v.q.o[v.q.a]}。真值表里输出 1 的行和原式一致。`]],
      way: '由外向内逐层拆；每拆一层就把与和或对调一次，并用括号保住次序。', trap: '原来是"与"优先的地方拆成了"或"，忘了补括号。' },

    { id: 'pol', lv: 2, kp: ['正负逻辑'], t: '从电平表判断是什么门',
      vars: { h: ['LLLH', 'LHHH', 'HHHL'] }, calc: v => { const y = v.h.split('').map(c => c === 'H' ? 1 : 0).join(''), ny = AB.map(([a, b]) => 1 - (v.h[(1 - a) * 2 + (1 - b)] === 'H' ? 1 : 0)).join(''); const find = s => Object.keys(G).find(k => out(k) === s); return { p: find(y), n: find(ny), y, ny, list: SD.list(v.h.split('')) }; },
      stem: v => $t`一个两输入器件，输入电平按 LL、LH、HL、HH 的顺序给出时，输出电平依次是 ${v.list}。按正逻辑和负逻辑，它分别是什么门？`,
      fig: (el, v) => {
        const draw = s => { el.innerHTML = `<div class="scroll"><table class="tt1"><thead><tr><th>A</th><th>B</th><th>Y</th>${s >= 0 ? `<th>${$t('正逻辑')} A B Y</th>` : ''}${s >= 1 ? `<th>${$t('负逻辑')} A B Y</th>` : ''}</tr></thead><tbody>${AB.map(([a, b], i) => { const y = v.h[i], t = x => x ? 'H' : 'L', yy = y === 'H' ? 1 : 0; return `<tr><td>${t(a)}</td><td>${t(b)}</td><td>${y}</td>${s >= 0 ? `<td><b>${a} ${b} ${yy}</b></td>` : ''}${s >= 1 ? `<td><b>${1 - a} ${1 - b} ${1 - yy}</b></td>` : ''}</tr>`; }).join('')}</tbody></table></div>`; };
        draw(-1); return { step: draw };
      },
      ask: [{ q: '正逻辑下是：', o: ['与门', '或门', '与非门', '或非门'], a: v => ['AND', 'OR', 'NAND', 'NOR'].indexOf(v.p), why: [] }, { q: '负逻辑下是：', o: ['与门', '或门', '与非门', '或非门'], a: v => ['AND', 'OR', 'NAND', 'NOR'].indexOf(v.n), why: [] }],
      hint: ['正逻辑 H=1、L=0；负逻辑反过来，输入和输出都要换。'],
      sol: [['按正逻辑换成 0/1', v => $t`00、01、10、11 对应输出 ${v.y}，这是${$t(NAME[v.p])}。`], ['按负逻辑换成 0/1', v => $t`全部取反，再按 00、01、10、11 排好，输出 ${v.ny}，这是${$t(NAME[v.n])}。`]],
      chk: '正逻辑的与 ↔ 负逻辑的或，正逻辑的与非 ↔ 负逻辑的或非：总是成对出现。', way: '两套约定各列一张 0/1 表，别在脑子里直接翻。', trap: '只把输出取反，忘了输入也要取反。' },

    { id: 'read', lv: 2, kp: ['与或非', '复合门'], t: '读电路图，数出哪些输入让灯亮',
      vars: { k: [0, 1, 2] }, calc: v => { const C = [{ e: '!{A·B}·!{C}', g1: 'NAND', g2: 'AND', inv: true, f: (a, b, c) => (1 - (a & b)) & (1 - c) }, { e: '!{A+B} + C', g1: 'NOR', g2: 'OR', inv: false, f: (a, b, c) => (1 - (a | b)) | c }, { e: '(A ⊕ B)·C', g1: 'XOR', g2: 'AND', inv: false, f: (a, b, c) => (a ^ b) & c }][v.k]; const rows = [0, 1, 2, 3, 4, 5, 6, 7].filter(i => C.f(i >> 2 & 1, i >> 1 & 1, i & 1)); return { c: C, rows, n: rows.length }; },
      stem: '看下面的电路。A、B、C 的 8 种组合里，有几种使 Y = 1？可以点输入试。',
      fig: (el, v) => {
        const box = document.createElement('div'), tb = document.createElement('div'); el.appendChild(box); el.appendChild(tb);
        const c = v.c, S = Sch(box, { w: 27, h: 11, alt: '两级门电路', wires: [[[3, 2], [5, 2], [5, 3], [7, 3]], [[3, 6], [5, 6], [5, 5], [7, 5]], [[12, 4], [15, 4], [15, 6], [17, 6]], c.inv ? [[3, 9], [8, 9]] : [[3, 9], [15, 9], [15, 8], [17, 8]], [[22, 7], [23, 7]]].concat(c.inv ? [[[13, 9], [15, 9], [15, 8], [17, 8]]] : []),
          parts: [{ id: 'A', k: 'IN', at: [3, 2], l: 'A' }, { id: 'B', k: 'IN', at: [3, 6], l: 'B' }, { id: 'C', k: 'IN', at: [3, 9], l: 'C' }, { id: 'g1', k: c.g1, at: [7, 4] }, { id: 'g2', k: c.g2, at: [17, 7] }, { id: 'Y', k: 'OUT', at: [23, 7], l: 'Y' }].concat(c.inv ? [{ id: 'n', k: 'NOT', at: [8, 9] }] : []) });
        const T = tableFig(tb, ['Y'], x => [c.f(...x)], ['A', 'B', 'C'], () => v.rows);
        tb.hidden = true;
        return { step: i => { tb.hidden = i < 1; if (i >= 1) T.step(i); S.light(i === 0 ? ['g1'] : []); } };
      },
      ask: [{ l: 'Y = 1 的组合数 =', a: v => v.n, abs: 0.1, tol: 0.001 }],
      hint: ['先写出第一级门的表达式，再写整个表达式。'],
      sol: [['逐级写表达式', v => $t`整个电路是 Y = ${v.c.e}。`], ['列出让 Y = 1 的行', v => $t`ABC = ${SD.list(v.rows.map(i => SD.bin(i, 3)))}，共 ${v.n} 种。`]],
      way: '从输入往输出逐级标表达式，最后用真值表数。', trap: '直接猜。三变量只有 8 行，列出来最稳。' },

    { id: 'nandn', lv: 2, kp: ['德摩根定理', '复合门'], t: '只用与非门要几个',
      vars: { k: [0, 1, 2] }, calc: v => { const C = [{ f: 'A + B', n: 3, s1: '先做 !{A}、!{B}：各用 1 个与非门（两脚并接）。', s2: '再把两个结果接进第 3 个与非门：<span class="ov">!{A}·!{B}</span> = A + B。' }, { f: 'A·B', n: 2, s1: '第 1 个与非门得到 !{A·B}。', s2: '第 2 个与非门两脚并接当非门，得 A·B。' }, { f: 'A ⊕ B', n: 4, s1: '先做 m = !{A·B}。', s2: '再做 !{A·m} 和 !{B·m}，最后把这两个送进第 4 个与非门。' }][v.k]; return { c: C }; },
      stem: v => $t`只用二输入与非门实现 Y = ${v.c.f}，最少要几个？（输入只给原变量 A、B）`,
      fig: (el, v) => {
        const draw = i => {
          el.innerHTML = '';
          if (v.k === 0) Sch(el, { w: 24, h: 10, alt: '与非门实现或', wires: [[[3, 2], [5, 2]], [[5, 2], [5, 1], [6, 1]], [[5, 2], [5, 3], [6, 3]], [[3, 8], [5, 8]], [[5, 8], [5, 7], [6, 7]], [[5, 8], [5, 9], [6, 9]], [[11, 2], [13, 2], [13, 4], [14, 4]], [[11, 8], [13, 8], [13, 6], [14, 6]], [[19, 5], [21, 5]]],
            parts: [{ id: 'A', k: 'IN', at: [3, 2], l: 'A', v: 0 }, { id: 'B', k: 'IN', at: [3, 8], l: 'B', v: 1 }, { id: 'na', k: 'NAND', at: [6, 2] }, { id: 'nb', k: 'NAND', at: [6, 8] }, { id: 'o', k: 'NAND', at: [14, 5] }, { id: 'Y', k: 'OUT', at: [21, 5], l: 'Y' }] });
          else if (v.k === 1) Sch(el, { w: 24, h: 8, alt: '与非门实现与', wires: [[[3, 2], [5, 2], [5, 3], [6, 3]], [[3, 6], [5, 6], [5, 5], [6, 5]], [[11, 4], [13, 4]], [[13, 4], [13, 3], [14, 3]], [[13, 4], [13, 5], [14, 5]], [[19, 4], [21, 4]]],
            parts: [{ id: 'A', k: 'IN', at: [3, 2], l: 'A', v: 1 }, { id: 'B', k: 'IN', at: [3, 6], l: 'B', v: 1 }, { id: 'a', k: 'NAND', at: [6, 4] }, { id: 'n', k: 'NAND', at: [14, 4] }, { id: 'Y', k: 'OUT', at: [21, 4], l: 'Y' }] });
          else Sch(el, { w: 31, h: 12, alt: '与非门实现异或', wires: [[[3, 2], [15, 2], [15, 3], [16, 3]], [[5, 2], [5, 5], [7, 5]], [[3, 10], [15, 10], [15, 9], [16, 9]], [[5, 10], [5, 7], [7, 7]], [[12, 6], [14, 6], [14, 5], [16, 5]], [[14, 6], [14, 7], [16, 7]], [[21, 4], [21.5, 4], [21.5, 5], [22, 5]], [[21, 8], [21.5, 8], [21.5, 7], [22, 7]], [[27, 6], [28, 6]]],
            parts: [{ id: 'A', k: 'IN', at: [3, 2], l: 'A', v: 1 }, { id: 'B', k: 'IN', at: [3, 10], l: 'B' }, { id: 'm', k: 'NAND', at: [7, 6] }, { id: 'p', k: 'NAND', at: [16, 4] }, { id: 'q', k: 'NAND', at: [16, 8] }, { id: 'y', k: 'NAND', at: [22, 6] }, { id: 'Y', k: 'OUT', at: [28, 6], l: 'Y' }] });
          el.hidden = i < 0;
        };
        draw(-1); return { step: draw };
      },
      ask: [{ l: '与非门个数 =', a: v => v.c.n, abs: 0.1, tol: 0.001 }],
      hint: ['与非门两脚并接就是非门。', '要做"或"，想想德摩根：A + B = <span class="ov">!{A}·!{B}</span>。'],
      sol: [['第一步', v => $t(v.c.s1)], ['第二步', v => $t(v.c.s2) + ' ' + $t`共 ${v.c.n} 个。`]],
      way: '目标式子先写成"与非的与非"的形状。', trap: '忘了取反本身也要花一个门。' },

    { id: 'car', lv: 3, kp: ['德摩根定理', '与或非'], t: '车门报警器',
      vars: { n: [4, 2, 3] }, calc: v => ({ L: 'ABCD'.slice(0, v.n).split(''), P: 'ABCD'.slice(0, v.n), cnt: (1 << v.n) - 1, tot: 1 << (v.n + 1) }),
      stem: v => $t`报警器：钥匙打开（K = 1）并且 ${v.n} 个车门里任一个没关好时，灯亮（Y = 1）。门开关关好为 1。写出 Y 的表达式；在 K 和门信号的全部 ${v.tot} 种组合里，有几种使灯亮？`,
      fig: (el, v) => {
        const n = v.n, ys = [4, 6, 8, 10].slice(0, n), yg = n === 2 ? 5 : n === 3 ? 6 : 7;
        const pinY = i => n === 2 ? yg + (i ? 1 : -1) : n === 3 ? yg - 1 + i : yg + [-1.5, -0.5, 0.5, 1.5][i];
        const tidy = w => w.filter((p, i) => !i || p[0] !== w[i - 1][0] || p[1] !== w[i - 1][1]);
        const S = Sch(el, { w: 26, h: ys[n - 1] + 2, alt: '车门报警电路', wires: ys.map((y, i) => tidy([[3, y], [6 + i * 0.6, y], [6 + i * 0.6, pinY(i)], [9, pinY(i)]])).concat([[[3, 1.5], [15, 1.5], [15, yg - 2], [16, yg - 2]], [[14, yg], [16, yg]], [[21, yg - 1], [22, yg - 1]]]),
          parts: [{ id: 'K', k: 'IN', at: [3, 1.5], l: 'K', v: 1 }].concat(v.L.map((c, i) => ({ id: c, k: 'IN', at: [3, ys[i]], l: c, v: i ? 1 : 0 })), [{ id: 'g', k: 'NAND', at: [9, yg], n }, { id: 'a', k: 'AND', at: [16, yg - 1] }, { id: 'Y', k: 'OUT', at: [22, yg - 1], l: 'Y' }]) });
        el.hidden = true; return { step: i => { el.hidden = i < 1; S.light(i === 1 ? ['g'] : i === 2 ? ['a', 'Y'] : []); } };
      },
      ask: [{ q: 'Y 的表达式是：', o: [v => 'K·(' + v.L.join('·') + ')', v => 'K·!{' + v.L.join('·') + '}', v => 'K + !{' + v.L.join('·') + '}', v => 'K·!{' + v.L.join('+') + '}'], a: 1, why: ['这是全部关好时亮灯。', '', '钥匙没开也会亮。', '这要求所有门都开着。'] }, { l: '灯亮的组合数 =', a: v => v.cnt, abs: 0.1, tol: 0.001 }],
      hint: ['"任一门没关好" = !{A} + !{B} + …，用德摩根合成一个门。', 'K = 0 时灯一定灭。'],
      sol: [['把"任一门开着"写出来', v => $t`开着的门信号为 0：${v.L.map(c => '!{' + c + '}').join(' + ')}。`], ['用德摩根合并', v => $t`它等于 !{${v.L.join('·')}}，一个 ${v.n} 输入与非门。`], ['加上钥匙条件', v => $t`Y = K·!{${v.L.join('·')}}。K=1 时，门的 ${1 << v.n} 种组合里只有"全部关好"不亮，共 ${v.cnt} 种亮。`]],
      way: '先给每个信号写明 1 代表什么，再逐个条件翻译。', trap: '看到"任一"就直接用或门接原信号。' },

    { id: 'belt', lv: 3, kp: ['逻辑代数定律', '与或非'], t: '传送带的启停条件',
      vars: { N: [1, 1, 0], A: [1, 0, 1], B: [1, 1, 1], C: [0, 1, 1] }, calc: v => { const f = (N, A, B, C) => N & ((A & B) | ((1 - A) & C)); return { y: f(v.N, v.A, v.B, v.C) }; },
      stem: v => $t`传送带电机 Y = N·(A·B + !{A}·C)。N 是"急停未按下"，A 是模式选择，B、C 是两个模式各自的启动条件。当 N=${v.N}、A=${v.A}、B=${v.B}、C=${v.C} 时 Y 是多少？有人建议在括号里再加一项 B·C"更保险"，功能会变吗？`,
      fig: (el, v) => tableFig(el, ['原式', '加上 B·C'], x => [(x[0] & x[1]) | ((1 - x[0]) & x[2]), (x[0] & x[1]) | ((1 - x[0]) & x[2]) | (x[1] & x[2])], ['A', 'B', 'C'], s => s === 0 ? [v.A * 4 + v.B * 2 + v.C] : s === 1 ? [3, 7] : []),
      ask: [{ l: 'Y =', a: v => v.y, abs: 0.1, tol: 0.001 }, { q: '加上 B·C 以后：', o: ['功能改变，多了一些启动情况', '功能完全不变', '急停失效'], a: 1, why: ['把 8 行列出来对比一下。', '', 'B·C 加在括号里面，仍然受 N 控制。'] }],
      hint: ['先算括号里面，再和 N 相与。', '看 B = C = 1 的两行。'],
      sol: [['代入求值', v => $t`A·B = ${v.A & v.B}，!{A}·C = ${(1 - v.A) & v.C}，括号为 ${(v.A & v.B) | ((1 - v.A) & v.C)}，再乘 N=${v.N}，得 Y = ${v.y}。`], ['检查 B·C', '只有 B=C=1 时它才起作用。这时 A=1 则 A·B 已经是 1，A=0 则 !{A}·C 已经是 1。'], ['结论', '这是冗余项定理：加不加功能都一样。（在第 5 章会看到，保留它有时能消除竞争冒险的毛刺。）']],
      way: '判断两个设计是否等价：列真值表，或用定律变换。', trap: '以为"多加一个条件"一定改变功能。已经被覆盖的条件加了等于没加。' }
  ]);
})();
