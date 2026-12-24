/* 实验台：两只实验箱（组合、时序），开关、时钟、指示灯和七段数码管，配八个照着做的任务。 */
(window.SOFTSTAT = window.SOFTSTAT || {}).lab = {
  '输入 AB': '两个开关', '亮着的灯': '哪几盏亮了', '赞成的开关': '几个人赞成', '表决结果': '通过了没有', '三个输入之和': '一共几个 1', '进位和本位': '两盏灯合起来读', '输入的数': '拨出来的数', '显示的字符': '数码管上的字', '已打时钟': '打了几拍', '保存的 Q': '记住的那一位', '计数值': '数到几', 'q0 到 q3': '四盏灯', '当前状态': '记到哪一步'
};
(function () {
  /* 七段码：a b c d e f g */
  const SEG7 = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011', '1110111', '0011111', '1001110', '0111101', '1001111', '1000111'];
  const CHAR = '0123456789AbCdEF';
  const segOut = v => Object.fromEntries('abcdefg'.split('').map((c, i) => [c, +SEG7[v][i]]));
  const decoder = (at) => ({ id: 'dec', k: 'BOX', at, w: 4, name: '译码器', l: ['D3', '', 'D2', '', 'D1', '', 'D0'], r: ['a', 'b', 'c', 'd', 'e', 'f', 'g'], f: i => segOut((i.D3 === 1 ? 8 : 0) + (i.D2 === 1 ? 4 : 0) + (i.D1 === 1 ? 2 : 0) + (i.D0 === 1 ? 1 : 0)) });
  const IN = (id, at, l, o) => Object.assign({ id, k: 'IN', at, l }, o);
  const OUT = (id, at, l) => ({ id, k: 'OUT', at, l });
  const G = (id, k, at) => ({ id, k, at });

  /* ---------- 组合实验箱 ---------- */
  const COMB = {
    gates: {
      label: '基本门', note: '同一对开关同时喂给五种门。对应第 2 章。',
      spec: () => {
        const list = [['g1', 'AND', 3], ['g2', 'OR', 7], ['g3', 'NAND', 11], ['g4', 'NOR', 15], ['g5', 'XOR', 19]];
        const wires = [[[4, 2], [6, 2], [10, 2]], [[4, 4], [8, 4], [10, 4]], [[6, 2], [6, 6], [6, 10], [6, 14], [6, 18]], [[8, 4], [8, 8], [8, 12], [8, 16], [8, 20]]];
        list.forEach(([, , y], i) => { if (i) wires.push([[6, y - 1], [10, y - 1]], [[8, y + 1], [10, y + 1]]); wires.push([[15, y], [18, y]]); });
        return { w: 23, h: 22, alt: '两个开关接五种逻辑门', wires, parts: [IN('A', [4, 2], 'A'), IN('B', [4, 4], 'B'), ...list.map(([id, k, y]) => G(id, k, [10, y])), ...list.map(([, k, y], i) => OUT('o' + i, [18, y], k))] };
      },
      stats: S => {
        const on = ['AND', 'OR', 'NAND', 'NOR', 'XOR'].filter((k, i) => S.q('o' + i) === 1);
        return [{ l: '输入 AB', v: '' + S.q('A') + S.q('B') }, { l: '亮着的灯', v: on.join(' ') || $t('无'), cls: 'hot' }];
      }
    },
    vote: {
      label: '三人表决', note: 'Y = AB + BC + AC：三个开关里至少两个为 1，灯才亮。对应第 3、5 章。',
      spec: () => ({
        w: 40, h: 18, alt: '三人表决电路', wires: [
          [[4, 2], [6, 2], [12, 2]], [[4, 4], [8, 4], [12, 4]], [[4, 6], [10, 6]],
          [[6, 2], [6, 14], [12, 14]], [[8, 4], [8, 8], [12, 8]], [[10, 6], [10, 10], [12, 10]], [[10, 10], [10, 16], [12, 16]],
          [[17, 3], [19, 3], [19, 5], [20, 5]], [[17, 9], [19, 9], [19, 7], [20, 7]], [[25, 6], [27, 6], [27, 8], [28, 8]], [[17, 15], [27, 15], [27, 10], [28, 10]], [[33, 9], [36, 9]]],
        parts: [IN('A', [4, 2], 'A'), IN('B', [4, 4], 'B'), IN('C', [4, 6], 'C'), G('a1', 'AND', [12, 3]), G('a2', 'AND', [12, 9]), G('a3', 'AND', [12, 15]), G('o1', 'OR', [20, 6]), G('o2', 'OR', [28, 9]), OUT('Y', [36, 9], 'Y')]
      }),
      stats: S => [{ l: '赞成的开关', v: String(S.q('A') + S.q('B') + S.q('C')) }, { l: '表决结果', v: $t(S.q('Y') ? '通过' : '不通过'), cls: S.q('Y') ? 'ok' : 'hot' }]
    },
    add: {
      label: '全加器', note: 'S 是本位，Co 是向高位的进位。对应第 5 章。',
      spec: () => ({
        w: 40, h: 19, alt: '一位全加器', wires: [
          [[4, 2], [6, 2], [10, 2]], [[4, 4], [8, 4], [10, 4]], [[4, 8], [18, 8]], [[18, 8], [18, 6], [20, 6]], [[18, 8], [18, 12], [20, 12]],
          [[15, 3], [17, 3], [17, 4]], [[17, 4], [20, 4]], [[17, 4], [17, 10], [20, 10]],
          [[6, 2], [6, 15], [20, 15]], [[8, 4], [8, 17], [20, 17]],
          [[25, 5], [36, 5]], [[25, 11], [27, 11], [27, 12], [28, 12]], [[25, 16], [27, 16], [27, 14], [28, 14]], [[33, 13], [36, 13]]],
        parts: [IN('A', [4, 2], 'A'), IN('B', [4, 4], 'B'), IN('Ci', [4, 8], 'Ci'), G('x1', 'XOR', [10, 3]), G('x2', 'XOR', [20, 5]), G('a2', 'AND', [20, 11]), G('a1', 'AND', [20, 16]), G('o', 'OR', [28, 13]), OUT('S', [36, 5], 'S'), OUT('Co', [36, 13], 'Co')]
      }),
      stats: S => [{ l: '三个输入之和', v: String(S.q('A') + S.q('B') + S.q('Ci')) }, { l: '进位和本位', v: '' + S.q('Co') + S.q('S'), cls: 'hot' }]
    },
    seg: {
      label: '七段译码', note: '四个开关拨出 0 到 15，译码器决定七段管的哪几段亮。对应第 1、5 章。',
      spec: () => ({
        w: 25, h: 11, alt: '四个开关经译码器驱动七段数码管',
        wires: [3, 5, 7, 9].map(y => [[4, y], [7, y]]).concat([3, 4, 5, 6, 7, 8, 9].map(y => [[13, y], [18, y]])),
        parts: [IN('s3', [4, 3], 'D3', { v: 1 }), IN('s2', [4, 5], 'D2'), IN('s1', [4, 7], 'D1', { v: 1 }), IN('s0', [4, 9], 'D0', { v: 1 }), decoder([8, 2]), { id: 'h', k: 'SEG', at: [18, 2], pins: false }]
      }),
      stats: S => { const v = S.q('s3') * 8 + S.q('s2') * 4 + S.q('s1') * 2 + S.q('s0'); return [{ l: '输入的数', v: v.toString(2).padStart(4, '0') + ' = ' + v }, { l: '显示的字符', v: CHAR[v], cls: 'hot' }]; }
    }
  };

  /* ---------- 时序实验箱 ---------- */
  const SEQ = {
    dff: {
      label: 'D 触发器', note: '只有时钟上升沿那一刻，Q 才跟 D；R = 1 立刻清零，不等时钟。对应第 6 章。',
      rows: [{ k: 'd', l: 'D' }, { k: 'r', l: 'R' }, { k: 'q', l: 'Q', c: 'red' }],
      spec: () => ({
        w: 21, h: 12, alt: '带清零的 D 触发器', wires: [[[4, 5], [8, 5]], [[4, 7], [8, 7]], [[4, 9], [8, 9]], [[14, 5], [17, 5]], [[14, 7], [17, 7]]],
        parts: [IN('d', [4, 5], 'D'), IN('ck', [4, 7], 'clk', { fix: true }), IN('r', [4, 9], 'R'),
          { id: 'f', k: 'BOX', at: [9, 3], w: 4, ps: 2, name: 'FF', l: ['D', '>C', 'R'], r: ['Q', 'Qn'], st0: { q: 0 }, clr: i => i.R === 1 ? { q: 0 } : undefined, seq: i => ({ q: i.D === 1 ? 1 : 0 }), f: (i, s) => ({ Q: s.q, Qn: 1 - s.q }) },
          OUT('Q', [17, 5], 'Q'), OUT('Qn', [17, 7], '!{Q}')]
      }),
      sample: S => ({ d: S.q('d'), r: S.q('r'), q: S.q('Q') }),
      stats: S => [{ l: '保存的 Q', v: String(S.q('Q')), cls: 'hot' }]
    },
    cnt: {
      label: '十进制计数器', note: 'EN = 1 时每拍加 1，到 9 以后回到 0；CO 在 9 这一拍为 1，可以去使能高一位。对应第 7 章。',
      rows: [{ k: 'en', l: 'EN' }, { k: 'r', l: 'R' }, { k: 'v', l: '计数值', bus: true }, { k: 'co', l: 'CO', c: 'red' }],
      spec: () => ({
        w: 35, h: 16, alt: '十进制计数器经译码器驱动七段数码管',
        wires: [[[4, 5], [8, 5]], [[4, 7], [8, 7]], [[4, 9], [8, 9]], [[15, 13], [19, 13]]].concat([5, 7, 9, 11].map(y => [[15, y], [18, y]]), [5, 6, 7, 8, 9, 10, 11].map(y => [[24, y], [28, y]])),
        parts: [IN('ck', [4, 5], 'clk', { fix: true }), IN('en', [4, 7], 'EN', { v: 1 }), IN('r', [4, 9], 'R'),
          { id: 'c', k: 'BOX', at: [9, 3], w: 5, ps: 2, name: '计数器', l: ['>C', 'EN', 'R'], r: ['Q3', 'Q2', 'Q1', 'Q0', 'CO'], st0: { v: 0 }, clr: i => i.R === 1 ? { v: 0 } : undefined, seq: (i, s) => i.EN === 1 ? { v: (s.v + 1) % 10 } : null, f: (i, s) => ({ Q3: s.v >> 3 & 1, Q2: s.v >> 2 & 1, Q1: s.v >> 1 & 1, Q0: s.v & 1, CO: s.v === 9 && i.EN === 1 ? 1 : 0 }) },
          decoder([19, 4]), { id: 'h', k: 'SEG', at: [28, 4], pins: false }, OUT('co', [19, 13], 'CO')]
      }),
      value: S => S.state.c ? S.state.c.v : 0,
      sample: (S, C) => ({ en: S.q('en'), r: S.q('r'), v: String(C.value(S)), co: S.q('co') }),
      stats: (S, C) => [{ l: '计数值', v: String(C.value(S)), cls: 'hot' }]
    },
    shift: {
      label: '移位寄存器', note: '四个 D 触发器首尾相接、共用时钟：每一拍整串向右挪一位。对应第 7 章。',
      rows: [{ k: 'd', l: 'd' }, { k: 'q0', l: 'q0' }, { k: 'q1', l: 'q1' }, { k: 'q2', l: 'q2' }, { k: 'q3', l: 'q3', c: 'red' }],
      spec: () => {
        const wires = [[[4, 4], [7, 4]], [[4, 8], [6, 8], [14, 8], [22, 8], [30, 8]]], parts = [IN('d', [4, 4], 'd', { v: 1 }), IN('ck', [4, 8], 'clk', { fix: true })];
        for (let k = 0; k < 4; k++) {
          const x = 8 * k;
          wires.push([[6 + x, 8], [6 + x, 5], [7 + x, 5]]);
          if (k < 3) wires.push([[13 + x, 4], [14 + x, 4], [15 + x, 4]], [[14 + x, 4], [14 + x, 1], [15 + x, 1]]);
          else wires.push([[13 + x, 4], [14 + x, 4], [14 + x, 1], [15 + x, 1]]);
          parts.push({ id: 'f' + k, k: 'BOX', at: [8 + x, 3], w: 4, ff: 'D', name: '', nc: true }, OUT('o' + k, [15 + x, 1], 'q' + k));
        }
        return { w: 43, h: 10, alt: '四位移位寄存器', wires, parts };
      },
      sample: S => ({ d: S.q('d'), q0: S.q('o0'), q1: S.q('o1'), q2: S.q('o2'), q3: S.q('o3') }),
      stats: S => [{ l: 'q0 到 q3', v: [0, 1, 2, 3].map(k => S.q('o' + k)).join(''), cls: 'hot' }]
    },
    det: {
      label: '序列检测 101', note: 'Moore 型状态机：最近三拍读到 1、0、1 时 Z = 1，前后两段允许重叠。对应第 8 章。',
      rows: [{ k: 'x', l: 'X' }, { k: 'r', l: 'R' }, { k: 's', l: '状态', bus: true }, { k: 'z', l: 'Z', c: 'red' }],
      spec: () => ({
        w: 23, h: 12, alt: '检测 101 序列的状态机', wires: [[[4, 5], [8, 5]], [[4, 7], [8, 7]], [[4, 9], [8, 9]], [[16, 5], [19, 5]], [[16, 7], [19, 7]], [[16, 9], [19, 9]]],
        parts: [IN('x', [4, 5], 'X', { v: 1 }), IN('ck', [4, 7], 'clk', { fix: true }), IN('r', [4, 9], 'R'),
          { id: 'm', k: 'BOX', at: [9, 3], w: 6, ps: 2, name: '状态机', l: ['X', '>C', 'R'], r: ['Z', 'S1', 'S0'], st0: { s: 0 }, clr: i => i.R === 1 ? { s: 0 } : undefined, seq: (i, s) => ({ s: [[0, 1], [2, 1], [0, 3], [2, 1]][s.s][i.X === 1 ? 1 : 0] }), f: (i, s) => ({ Z: s.s === 3 ? 1 : 0, S1: s.s >> 1 & 1, S0: s.s & 1 }) },
          OUT('z', [19, 5], 'Z'), OUT('s1', [19, 7], 's1'), OUT('s0', [19, 9], 's0')]
      }),
      value: S => S.state.m ? S.state.m.s : 0,
      sample: (S, C) => ({ x: S.q('x'), r: S.q('r'), s: 'S' + C.value(S), z: S.q('z') }),
      stats: (S, C) => [{ l: '当前状态', v: 'S' + C.value(S), cls: 'hot' }]
    }
  };

  const pick = map => Object.keys(map).map(k => ({ k, label: map[k].label }));

  Course.chapter({
    id: 'lab', t: '实验台', nav: '实验台', de: 'Labor: Digitaltechnik', s: '拨开关、打时钟，八个任务把前面的电路摸一遍',
    h: '开关、时钟、指示灯：自己动手试',
    lede: ['这里是两只"实验箱"：上面一只是组合电路，输出只看当前开关；下面一只是时序电路，多了一个时钟，输出还看过去。先选电路，再拨开关，最后照着下面的任务做一遍。', '拨开关，看灯亮不亮。下面那只箱子还有一个"拍一下"的时钟按钮。'],
    w: [
      { title: '组合实验箱：开关和指示灯', ui: 'chips / sch / stats / take',
        how: ['选一个电路，点开关（方块里的 0 / 1）改输入，输出灯马上跟着变。', '选一个，拨开关，看哪盏灯亮。'],
        ana: '墙上的开关和灯：拨了就变，不记得以前拨过什么。',
        init(ui) {
          let S = null, key = 'gates';
          function show() {
            const c = COMB[key];
            ui.sch.innerHTML = '';
            S = Sch(ui.sch, c.spec());
            const go = () => U.stats(ui.stats, c.stats(S));
            S.on = go; go();
            ui.take.innerHTML = KIT.sub($t(c.note));
          }
          U.chips(ui.chips, pick(COMB), k => { key = k; show(); }, key);
          show();
        } },
      { title: '时序实验箱：加上时钟', ui: 'chips / sch / row / stats / plot / take',
        how: ['先拨好输入，再按"来一个时钟"。波形每个时钟记一格，记的是这个上升沿之后的值。"自动"会连续打拍。', '拨好开关，按一下时钟，看灯怎么变。'],
        ana: '节拍器：响一下，所有人一起走一步；两下之间谁也不动。',
        init(ui, api) {
          let S = null, W = null, key = 'dff', n = 0, auto = false, last = 0;
          ui.row.classList.add('chips');
          ui.row.innerHTML = `<button type="button" data-a="step">${$t('来一个时钟 ▶')}</button><button type="button" data-a="auto" aria-pressed="false">${$t('自动')}</button><button type="button" data-a="reset">${$t('复位')}</button>`;
          const C = () => SEQ[key];
          const stats = () => U.stats(ui.stats, [{ l: '已打时钟', v: String(n) }, ...C().stats(S, C())]);
          const setAuto = v => { auto = v; last = performance.now(); ui.row.querySelector('[data-a=auto]').setAttribute('aria-pressed', v); };
          function step() { S.pulse('ck'); n++; W.push(C().sample(S, C())); stats(); }
          function show() {
            setAuto(false); n = 0;
            ui.sch.innerHTML = ''; ui.plot.innerHTML = '';
            S = Sch(ui.sch, C().spec());
            W = U.wave(ui.plot, { rows: C().rows, n: 12 });
            S.on = stats; stats();
            ui.take.innerHTML = KIT.sub($t(C().note));
          }
          ui.row.addEventListener('click', e => {
            const b = e.target.closest('button[data-a]'); if (!b) return;
            if (b.dataset.a === 'step') step();
            else if (b.dataset.a === 'auto') setAuto(!auto);
            else { setAuto(false); n = 0; S.reset(); W.clear(); stats(); }
          });
          U.chips(ui.chips, pick(SEQ), k => { key = k; show(); }, key);
          show();
          api.anim(() => { if (auto && performance.now() - last > 700) { last = performance.now(); step(); } });
        } }
    ],
    tasks: [
      ['组合箱选"基本门"。只盯着 OR 和 XOR 两盏灯，找出它们表现不同的那一种输入。', '只有 A = B = 1 时不同：OR 亮，XOR 灭。'],
      ['选"三人表决"。让 A 一直为 1，只拨 B、C：这时 Y 等于 B、C 的什么运算？再让 A = 0 试一次。', 'A = 1 时 Y = B + C；A = 0 时 Y = BC。'],
      ['选"全加器"。要让 S 和 Co 两盏灯都亮，需要几个输入为 1？', '三个全为 1：1 + 1 + 1 = 3，写成二进制是 11。'],
      ['选"七段译码"。开始时开关是 1011，读出数码管上的字符；再只拨一个开关，让它显示 3。', '1011 = 11，显示 b；把 D3 拨成 0 得到 0011，显示 3。'],
      ['时序箱选"D 触发器"。把 D 拨到 1 但先不给时钟，Q 变吗？给一个时钟，再把 D 拨回 0。', '没有时钟时 Q 不变；时钟沿之后 Q = 1；D 拨回 0 时 Q 仍是 1，要到下一个时钟沿才变 0。'],
      ['选"十进制计数器"。从 0 开始连打 10 个时钟，看 CO 在哪一拍亮。', '数到 9 时（第 9 拍之后）CO = 1；第 10 拍回到 0，CO 熄灭。'],
      ['选"移位寄存器"。d = 1 打一拍，然后把 d 拨成 0 连打四拍，说出灯的走法。', '一个 1 从 q0 逐拍移到 q3；第 5 拍之后它移出去了，四盏全灭。'],
      ['选"序列检测 101"。依次让 X = 1、0、1、0、1，每个各打一拍，Z 在哪几拍之后亮？', '第 3 拍和第 5 拍之后。中间那个 1 被两段 101 共用。']
    ]
  });
})();
