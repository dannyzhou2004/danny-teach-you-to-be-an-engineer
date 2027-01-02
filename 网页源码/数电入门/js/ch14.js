/* 第 14 章：从门到 CPU。引入问题：CPU 里没有一个零件"懂"指令，它怎么按程序做事。
   本章的小机器：8 位累加器 A，16 字节存储器，指令 = 4 位操作码 + 4 位操作数。 */
var CPU14 = (function () {
  const OPS = { NOP: 0, LDI: 1, LDA: 2, STA: 3, ADD: 4, SUB: 5, JMP: 6, JZ: 7, OUT: 8, HLT: 15 };
  const NAME = {}; for (const k in OPS) NAME[OPS[k]] = k;
  const NOARG = ['NOP', 'OUT', 'HLT'];
  const hex2 = v => v.toString(16).toUpperCase().padStart(2, '0');
  const dis = b => { const n = NAME[b >> 4]; return n == null ? '?' : NOARG.includes(n) ? n : n + ' ' + (b & 15); };
  /* 程序：指令行 + { 地址: 数据 }。返回 16 字节；出错时抛出行号 */
  function asm(lines, data) {
    const m = Array(16).fill(0);
    let a = 0;
    lines.forEach((ln, i) => {
      const s = ln.replace(/;.*$/, '').trim(); if (!s) return;
      const p = s.toUpperCase().split(/\s+/);
      if (a > 15) throw i + 1;
      if (p[0] === 'DAT') { const at = +p[1], v = +p[2]; if (!(at >= 0 && at < 16 && v >= 0 && v < 256) || p.length !== 3) throw i + 1; m[at] = v; return; }
      const op = OPS[p[0]], need = !NOARG.includes(p[0]), arg = need ? +p[1] : 0;
      if (op == null || p.length !== (need ? 2 : 1) || !(arg >= 0 && arg < 16 && Number.isInteger(arg))) throw i + 1;
      m[a++] = op << 4 | arg;
    });
    for (const k in data || {}) m[k] = data[k];
    return m;
  }
  const init = mem => ({ m: mem.slice(), pc: 0, ir: 0, a: 0, z: 0, c: 0, out: null, outs: [], halt: false, ph: 0, n: 0 });
  /* 走一个阶段：0 取指，1 译码，2 执行 */
  function phase(s) {
    if (s.halt) return s;
    if (s.ph === 0) { s.ir = s.m[s.pc]; s.pc = (s.pc + 1) & 15; }
    else if (s.ph === 2) {
      const op = s.ir >> 4, x = s.ir & 15;
      if (op === 1) s.a = x; else if (op === 2) s.a = s.m[x]; else if (op === 3) s.m[x] = s.a;
      else if (op === 4) { const r = s.a + s.m[x]; s.c = r > 255 ? 1 : 0; s.a = r & 255; s.z = s.a === 0 ? 1 : 0; }
      else if (op === 5) { s.c = s.a >= s.m[x] ? 1 : 0; s.a = (s.a - s.m[x]) & 255; s.z = s.a === 0 ? 1 : 0; }
      else if (op === 6) s.pc = x; else if (op === 7) { if (s.z) s.pc = x; }
      else if (op === 8) { s.out = s.a; s.outs.push(s.a); } else if (op === 15) s.halt = true;
      s.n++;
    }
    s.ph = (s.ph + 1) % 3;
    return s;
  }
  const run = (mem, max) => { const s = init(mem); let g = 0; while (!s.halt && g++ < (max || 600)) phase(s); return s; };
  const PROG = {
    add: { name: '3 + 4', lines: ['LDA 14', 'ADD 15', 'OUT', 'HLT'], data: { 14: 3, 15: 4 } },
    down: { name: '倒数 3 到 0', lines: ['LDI 3', 'OUT', 'SUB 15', 'JZ 5', 'JMP 1', 'OUT', 'HLT'], data: { 15: 1 } },
    mul: { name: '连加求 3 × 4', lines: ['LDA 13', 'ADD 14', 'STA 13', 'LDA 12', 'SUB 15', 'STA 12', 'JZ 8', 'JMP 0', 'LDA 13', 'OUT', 'HLT'], data: { 12: 4, 13: 0, 14: 3, 15: 1 } }
  };
  return { OPS, NAME, hex2, dis, asm, init, phase, run, PROG };
})();

(function () {
  Gloss.add([
    [['数据通路'], 'CPU 里数据流动经过的寄存器、运算器、选择器和连线。', 'Datenpfad (Operationswerk)', 'datapath', 14],
    [['ALU', '算术逻辑单元'], '按控制信号做加、减、与、或等运算的组合电路。', 'ALU (Rechenwerk)', 'arithmetic logic unit', 14],
    [['控制器'], '根据指令和标志位发出控制信号的电路。', 'Steuerwerk', 'control unit', 14],
    [['程序计数器', 'PC'], '存放下一条指令地址的寄存器。', 'Befehlszähler', 'program counter', 14],
    [['指令寄存器', 'IR'], '存放当前正在执行的指令。', 'Befehlsregister', 'instruction register', 14],
    [['累加器'], '存放运算数和运算结果的主寄存器。', 'Akkumulator', 'accumulator', 14]
  ]);
  (window.SOFTSTAT = window.SOFTSTAT || {}).ch14 = { '结果': '算出来的数', '零标志': '是不是零的小旗', '进位': '进位小旗', '有符号溢出': '超出范围的小旗', '读出值': '从抽屉里拿到的', '指令': '这条命令', '程序计数器 PC': '读到第几行', '指令寄存器 IR': '手里拿着的命令', '累加器 A': '草稿纸上的数', '输出': '屏幕上的数', '阶段': '现在在做哪一步', '已执行指令': '做完几条命令' };
  const b = (v, n) => SD.bin(v, n);
  const PH = ['取指', '译码', '执行'];
  const INFO = { NOP: '什么也不做', LDI: '把立即数装进 A', LDA: '从存储器读到 A', STA: '把 A 写进存储器', ADD: 'A 加存储器内容', SUB: 'A 减存储器内容', JMP: '跳到指定地址', JZ: '零标志为 1 时跳转', OUT: 'A 送到输出', HLT: '停机' };

  /* ---------- 3D：数据通路上的小球 ---------- */
  M3D.story('cpu', {
    title: 'CPU 就是按节拍搬数据的一套开关',
    wide: 1.55, cam: { target: [0, 0, 0], r: 16, th: 0.1, ph: 0.55 },
    steps: [
      { t: '零件清单', q: '一台计算机最少要哪些零件？',
        hard: '<p>程序计数器 PC、存储器、指令寄存器 IR、控制器、累加器 A、运算器 ALU、输出寄存器。全部由前面各章的触发器、计数器、存储器、加法器和选择器组成。</p>',
        soft: '<p>一台小机器只要几样东西：书签、菜谱本、手里这一行、草稿纸、计算器、屏幕。</p><p>没有一样是新零件，全用前面学过的拼出来。</p>',
        k: '全是学过的零件。', ks: '没有新零件。' },
      { t: '取指', q: '下一步做什么，从哪知道？',
        hard: '<p>PC 给出地址，存储器读出该地址的内容装进 IR，同时 PC 加 1。</p>',
        soft: '<p>看书签在第几行，把那一行抄到手上，书签往后挪一行。</p><p>这样下一条在哪，永远有数。</p>',
        k: '取指：PC → 存储器 → IR。', ks: '先拿下一条命令。', y: { w: '程序和数据都放在存储器里。', d: '按顺序把指令一条条拿出来。', u: '所有处理器。' } },
      { t: '译码', q: '一串 0 和 1，怎么变成动作？',
        g: { q: 'CPU 怎样"知道"0100 代表加法？', o: ['它认识这个单词', '这四个比特经组合电路产生一组开关信号', '靠一段更底层的程序解释'], a: 1, why: '译码器只是组合逻辑：某种输入图样打开某几个开关。' },
        gs: { q: 'CPU 看到 0100，怎么就去做加法了？', o: ['它认识这个词', '这几位直接拨动一组开关', '另有一个小程序在解释它'], why: '像拨码开关：拨的图样不同，接通的路就不同。' },
        hard: '<p>IR 的高 4 位送进控制器，组合逻辑输出各个控制信号：哪个寄存器写入、ALU 做什么、存储器读还是写。</p>',
        soft: '<p>命令就是几个 0 和 1。它们像一排拨码开关，拨成什么样，哪几条路就接通。</p><p>没有谁在"理解"命令。</p>',
        k: '指令是开关的编号。' },
      { t: '执行', q: 'ADD 这条指令具体发生了什么？',
        hard: '<p>IR 的低 4 位作地址读出操作数，与 A 一起进 ALU 相加，时钟沿到来时结果写回 A，同时更新零标志。</p>',
        soft: '<p>按那一行说的，从格子里拿一个数，和草稿纸上的数加起来。</p><p>时钟一响，结果才写回草稿纸，所以一拍只改一次。</p>',
        k: '执行：数据流过 ALU 写回寄存器。', ks: '算完写回草稿纸。' },
      { t: '跳转和循环', q: '怎么做"如果"和"重复"？',
        hard: '<p>跳转指令把操作数装进 PC。条件跳转只在标志位满足时装载。分支和循环就来自这一个动作。</p>',
        soft: '<p>把书签直接插回前面某一行，就开始重复；看小旗决定插不插，就有了"如果"。</p>',
        k: '改 PC 就是改流程。', ks: '挪书签，就能重复和做选择。', mis: '"CPU 知道程序在干什么。" 它每次只看一条指令，改几个寄存器，然后重复。' }
    ],
    build(W) {
      const T = W.T, G = new T.Group(); W.add(G);
      const box = (w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), W.mat(c)); m.position.set(x, y, z); G.add(m); return m; };
      const at = { PC: [-6, -2.2], MEM: [-2, -2.2], IR: [2.4, -2.2], CU: [6, -2.2], A: [-2, 2.4], ALU: [2.4, 2.4], OUT: [6, 2.4] };
      const names = { PC: 'PC', MEM: '存储器', IR: 'IR', CU: '控制器', A: 'A', ALU: 'ALU', OUT: '输出' };
      const boxes = {};
      for (const k in at) boxes[k] = box(k === 'MEM' ? 2.6 : 1.9, 0.9, k === 'MEM' ? 2.4 : 1.6, 0x3b4466, at[k][0], 0, at[k][1]);
      const wire = ([x1, z1], [x2, z2]) => { const len = Math.hypot(x2 - x1, z2 - z1); const m = box(len, 0.06, 0.1, 0x5a6478, (x1 + x2) / 2, -0.3, (z1 + z2) / 2); m.rotation.y = -Math.atan2(z2 - z1, x2 - x1); };
      const bus = (a, c) => wire(at[a], at[c]);
      /* IR → PC 的跳转线从存储器后面绕过去 */
      const JUMP = [at.IR, [at.IR[0], -4.4], [at.PC[0], -4.4], at.PC];
      JUMP.slice(1).forEach((p, i) => wire(JUMP[i], p));
      [['PC', 'MEM'], ['MEM', 'IR'], ['IR', 'CU'], ['MEM', 'ALU'], ['A', 'ALU'], ['ALU', 'OUT']].forEach(p => bus(p[0], p[1]));
      const balls = [0, 1].map(i => { const m = new T.Mesh(new T.SphereGeometry(0.36, 18, 12), new T.MeshBasicMaterial({ color: i ? 0x4f7cff : 0xffd166 })); G.add(m); return m; });
      let step = 0, t = 0;
      const tag = (id, on, text, pos, cls) => { if (on) W.label(id, text, pos, cls); if (W.labels[id]) W.labels[id].on = on; };
      const put = (m, a, c, u) => { const [x1, z1] = at[a], [x2, z2] = at[c]; m.visible = true; m.position.set(x1 + (x2 - x1) * u, 0.9, z1 + (z2 - z1) * u); };
      const along = (m, pts, u) => {
        const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
        let d = u * len.reduce((s, x) => s + x, 0), i = 0; while (i < len.length - 1 && d > len[i]) d -= len[i++];
        const [x1, z1] = pts[i], [x2, z2] = pts[i + 1], k = d / len[i];
        m.visible = true; m.position.set(x1 + (x2 - x1) * k, 0.9, z1 + (z2 - z1) * k);
      };
      return {
        step(i) { step = i; t = 0; },
        update(dt) {
          t += dt;
          balls.forEach(m => m.visible = false);
          const u = (t % 2.4) / 2.4, half = u < 0.5 ? u * 2 : (u - 0.5) * 2;
          let lit = [], hud = [];
          if (step === 0) { const ks = Object.keys(at), k = ks[Math.floor(t / 0.8) % ks.length]; lit = [k]; hud = [['零件', names[k]]]; }
          else if (step === 1) { if (u < 0.5) { put(balls[0], 'PC', 'MEM', half); lit = ['PC', 'MEM']; } else { put(balls[0], 'MEM', 'IR', half); lit = ['MEM', 'IR']; } hud = [['PC', u < 0.5 ? '2' : '3'], ['IR', u < 0.5 ? '—' : '0100 1111']]; }
          else if (step === 2) { put(balls[0], 'IR', 'CU', u); lit = u > 0.6 ? ['CU', 'A', 'ALU', 'MEM'] : ['IR', 'CU']; hud = [['操作码', '0100'], ['含义', 'ADD']]; }
          else if (step === 3) { if (u < 0.6) { put(balls[0], 'MEM', 'ALU', u / 0.6); put(balls[1], 'A', 'ALU', u / 0.6); lit = ['MEM', 'A']; } else { put(balls[0], 'ALU', 'A', (u - 0.6) / 0.4); lit = ['ALU', 'A']; } hud = [['A', u < 0.9 ? '3' : '7'], ['存储器[15]', '4']]; }
          else { along(balls[0], JUMP, u); lit = ['IR', 'PC']; hud = [['指令', 'JMP 1'], ['PC', u < 0.9 ? '5' : '1']]; }
          for (const k in at) { boxes[k].material.color.setHex(lit.includes(k) ? 0x4f7cff : 0x3b4466); tag(k, true, names[k], [at[k][0], 1.6, at[k][1]], lit.includes(k) ? 'cur' : 'dim'); }
          W.hud(M3D.rows(hud));
        },
        skin() { }
      };
    }
  });

  Course.chapter({
    id: 'ch14', n: 14, lite: true, t: '从门到 CPU', nav: 'CPU', de: 'Vom Gatter zum Prozessor', s: '把前面的零件拼成一台机器', pre: ['ch5', 'ch7', 'ch8', 'ch10'],
    h: '从门电路到处理器：ALU、寄存器堆、控制器与取指–译码–执行',
    hs: '一拍一拍拿命令、拨开关：处理器就这么转',
    lede: ['最后一章不引入新元件。用加法器、选择器、寄存器、计数器、存储器和状态机拼出一台只有十条指令的小计算机，让它一步一步执行程序。', '这一章把前面所有积木拼成一台会自己干活的小机器。'],
    open: {
      q: 'CPU 里的每个零件都很笨：门只会与或非，触发器只会记一位。没有任何一个零件认识"加法指令"或"循环"。那么把程序交给它，它凭什么能按你的意思做事？',
      o: ['芯片里内置了能理解指令的智能单元', '指令的比特直接当开关信号用，节拍一到数据就沿接通的路走一步', '操作系统在旁边逐条指挥它'], a: 1,
      ans: ['指令就是一串比特。<b>控制器</b>是组合电路，把这串比特变成"谁写入、ALU 做什么、存储器读还是写"这些开关信号；时钟沿到来时数据走一步。程序计数器指向下一条，周而复始。所谓"执行程序"就是这个循环。', '像八音盒：滚筒上的凸点拨动簧片，没有人懂乐谱，曲子照样响。指令的比特就是凸点。'],
      can: ['说出一台简单计算机的数据通路。', '把指令编码、译码，写出控制信号。', '手工单步执行一段机器程序。']
    },
    kp: ['数据通路', 'ALU', '寄存器堆', '指令格式与译码', '取指–译码–执行', '控制器'],
    link: [['《过山车》：单片机里跑的就是这样的循环', '../电子过山车/index.html']],
    story: 'cpu',
    intu: {
      p: [['本章的机器：8 位累加器 A，16 个字节的存储器（程序和数据共用），每条指令 1 字节：<b>高 4 位操作码，低 4 位操作数</b>。', '一张草稿纸、16 个格子、10 种命令。'],
        ['每条指令分三拍：<b>取指</b>（按 PC 读出）、<b>译码</b>（产生控制信号）、<b>执行</b>（数据写入寄存器或存储器）。', '拿命令、看懂开关、动手做。然后下一条。']],
      why3: ['存储程序计算机', ['为每个任务单独搭电路太费事。', '换个任务就要重新接线。'], ['同一套硬件，换存储器内容就换功能。', '换菜谱不用换厨房。'], ['自动钢琴换一卷纸带就换一首曲子。', '从单片机到服务器都是这个结构。']]
    },
    eq: [
      ['指令字节 = 操作码 × 16 + 操作数', '本章机器'],
      ['PC ← PC + 1（取指）　　PC ← 操作数（跳转）', ''],
      ['A − B = A + (非 B) + 1', 'ALU 用加法器做减法'],
      ['Z = 结果各位全 0', '零标志，只在 ADD、SUB 时更新'],
      ['指令速率 = f_{clk} / 每条指令的时钟数', '']
    ],
    ana: { p: ['照菜谱做菜的机器人。'], rows: [['存储器', '菜谱和食材柜'], ['PC', '书签'], ['控制器', '把一行字变成手部动作'], ['A 和 ALU', '案板和刀']] },
    w: [
      { title: 'ALU：一个盒子，几种运算', lite: { chip: ['add', 'sub'], ctl: ['a'], stat: ['结果', '进位'] }, ui: 'chips / ctls / tb / stats',
        how: ['选运算，拖动两个 8 位数。下表是按位看的样子。减法是把 B 取反再加 1。', '8 位的计算器：A 由你拖，B 固定是 100。8 位最多装到 255，装不下的记在“进位”上。减法是把 B 每一位翻过来再加 1。'],
        ana: '多功能料理机换档位。',
        guess: { q: '8 位机器里 200 + 100 得到多少？', o: ['300', '44，并且进位为 1', '255'], a: 1, why: ['300 − 256 = 44。', '8 位最多装到 255。多出来的绕回头：300 − 256 = 44，进位记 1。'] },
        try: [['ADD：200 和 100。', '结果 44，进位 1。'], ['SUB：两个相等的数。', '结果 0，零标志亮。'], ['ADD：100 和 100。', '无符号是 200，按有符号看是 −56：有符号溢出。']],
        why3: ['ALU', ['每种运算单独布线会很浪费。', '一套线路多种用途。'], ['用控制信号选择运算结果。', '旋钮选功能。'], ['计算器的运算键。', '处理器的运算单元。']],
        init(ui) {
          let op = 'add';
          U.chips(ui.chips, [{ k: 'add', label: 'ADD' }, { k: 'sub', label: 'SUB' }, { k: 'and', label: 'AND' }, { k: 'or', label: 'OR' }, { k: 'xor', label: 'XOR' }], k => { op = k; go(); }, 'add');
          const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: 'A', min: 0, max: 255, step: 1, v: 200, fmt: v => v + '' }, { k: 'b', label: 'B', min: 0, max: 255, step: 1, v: 100, fmt: v => v + '' }], () => go());
          function go() {
            const a = +st.a, v = +st.b;
            const raw = op === 'add' ? a + v : op === 'sub' ? a + (255 ^ v) + 1 : op === 'and' ? a & v : op === 'or' ? a | v : a ^ v;
            const r = raw & 255, arith = op === 'add' || op === 'sub', c = arith && raw > 255 ? 1 : 0;
            const vf = arith ? ((a ^ r) & ((op === 'add' ? v : 255 ^ v) ^ r) & 128 ? 1 : 0) : 0;
            SD.bitTable(ui.tb, { head: ['128', '64', '32', '16', '8', '4', '2', '1'], rows: [{ l: 'A', b: b(a, 8) }, { l: op === 'sub' ? '非 B（再加 1）' : 'B', b: b(op === 'sub' ? 255 ^ v : v, 8) }, { l: '结果', b: b(r, 8) }] });
            U.stats(ui.stats, [{ l: '结果', v: String(r), cls: 'hot' }, { l: '零标志', v: r === 0 ? '1' : '0' }, { l: '进位', v: arith ? String(c) : '—' }, { l: '有符号溢出', v: arith ? String(vf) : '—' }]);
          }
          go();
        } },
      { title: '寄存器堆：写哪个、读哪个', only: 'hard', ui: 'sch / stats / take',
        how: ['两个 1 位寄存器 R0、R1。wa 选写哪个，we 是写使能，clk 从 0 拨到 1 时写入；ra 选读哪个。', '两个抽屉：一个开关决定往哪个里放，另一个决定从哪个里看。'],
        ana: '快递柜：存件选一个格口，取件选另一个。',
        guess: { q: 'we = 0 时给时钟沿，寄存器会？', o: ['写入 d', '保持不变', '清零'], a: 1, why: '没有写使能，两个寄存器都不装载。' },
        try: [['d = 1，wa = 0，we = 1，拨 clk。', 'R0 变 1。'], ['d = 0，wa = 1，再拨 clk 两次（先回 0 再到 1）。', '只有 R1 被写。'], ['只改 ra。', '输出在 R0、R1 之间切换，内容不变。']],
        why3: ['寄存器堆', ['只有一个寄存器时，中间结果得不停地写回存储器。', '草稿纸只有一格太挤。'], ['用地址在一组寄存器里读写。', '几个抽屉按编号用。'], ['工作台上的几个料盘。', '真实处理器有几十个寄存器和多个读写口。']],
        init(ui) {
          const reg = (id, y) => ({ id, k: 'BOX', at: [24, y], w: 4, ps: 2, name: id, l: ['D', '>C', 'EN'], r: ['Q'], st0: { v: 0 }, seq: (i, s) => i.EN === 1 ? { v: i.D === 1 ? 1 : 0 } : null, f: (i, s) => ({ Q: s.v }) });
          const S = Sch(ui.sch, { w: 42, h: 22, alt: '两个寄存器组成的寄存器堆', wires: [
              [[4, 3], [13, 3], [23, 3]], [[13, 3], [13, 13], [23, 13]], [[4, 5], [15, 5], [23, 5]], [[15, 5], [15, 15], [23, 15]],
              [[4, 7], [5, 7]], [[5, 7], [5, 6], [18, 6]], [[5, 7], [5, 16], [18, 16]],
              [[4, 11], [5.5, 11]], [[5.5, 11], [7, 11]], [[5.5, 11], [5.5, 18], [18, 18]], [[12, 11], [17, 11], [17, 8], [18, 8]],
              [[29, 3], [31, 3], [31, 8], [33, 8]], [[29, 13], [31, 13], [31, 10], [33, 10]], [[37, 10], [39, 10]], [[4, 20], [36, 20], [36, 13]]],
            parts: [{ id: 'd', k: 'IN', at: [4, 3], l: 'd', v: 1 }, { id: 'ck', k: 'IN', at: [4, 5], l: 'clk' }, { id: 'we', k: 'IN', at: [4, 7], l: 'we', v: 1 }, { id: 'wa', k: 'IN', at: [4, 11], l: 'wa' }, { id: 'ra', k: 'IN', at: [4, 20], l: 'ra' },
              { id: 'nw', k: 'NOT', at: [7, 11] }, { id: 'g0', k: 'AND', at: [18, 7] }, { id: 'g1', k: 'AND', at: [18, 17] }, reg('R0', 1), reg('R1', 11),
              { id: 'M', k: 'BOX', at: [34, 6], w: 2, ps: 2, mid: 'MUX', l: ['D0', 'D1'], r: ['', 'Y'], b: ['S'], f: i => ({ Y: i.S === 1 ? (i.D1 === 1 ? 1 : 0) : (i.D0 === 1 ? 1 : 0) }) },
              { id: 'q', k: 'OUT', at: [39, 10], l: 'q' }] });
          function go() {
            const r0 = S.state.R0 ? S.state.R0.v : 0, r1 = S.state.R1 ? S.state.R1.v : 0;
            U.stats(ui.stats, [{ l: 'R0', v: String(r0) }, { l: 'R1', v: String(r1) }, { l: '读出值', v: String(S.q('q')), cls: 'hot' }]);
            ui.take.innerHTML = S.q('we') ? $t`写使能有效：下一个上升沿把 d 写进 R${S.q('wa')}。` : $t('写使能无效：时钟沿什么也不改。');
          }
          S.on = go; go();
        } },
      { title: '指令表：本章的 10 条命令', only: 'hard', ui: 'chips / stats / take / tb',
        how: ['一条指令占 1 个字节：高 4 位是操作码，低 4 位是操作数。点一个字节，看它怎样拆开、在表里查到哪一行。', '一条命令是 8 个 0 和 1。前 4 个说做什么，后 4 个说对哪个数。A 就是草稿纸上的那个数。'],
        ana: '按编号点菜：厨房只看号码，对照菜单就知道做什么。',
        guess: { q: '机器取到字节 0x4F，会做什么？', o: ['A 加上 15 号格子里的数', 'A 加上 15', '把 79 读进 A'], a: 0, why: '0100 是 ADD。ADD 的后 4 位是格子号，不是要加的那个数。' },
        try: [['点 0x4F，再点 0x13。', 'ADD 15 和 LDI 3。只有 LDI 把后 4 位当数本身，别的指令把它当格子号。'], ['点 0x80 和 0xF0。', 'OUT 和 HLT 用不到后 4 位。']],
        why3: ['指令表', ['机器只认 0 和 1，要先约好哪一串代表哪件事。', '没有约定，就没法给它下命令。'], ['用 4 位编号区分不同的指令。', '看编号，查表，照做。'], ['按编号点菜。', '处理器手册里的指令集表。']],
        init(ui) {
          const ROWS = [['NOP', '什么也不做'], ['LDI n', '把 n 这个数本身放进 A'], ['LDA n', '把 n 号格子里的数读到 A'], ['STA n', '把 A 里的数写进 n 号格子'], ['ADD n', 'A 加上 n 号格子里的数'], ['SUB n', 'A 减去 n 号格子里的数'], ['JMP n', '下一步改到 n 号格子取指令'], ['JZ n', '上一次加减得 0 时，才跳到 n 号格子'], ['OUT', '把 A 送到输出'], ['HLT', '停机']];
          const CODE = ROWS.map(r => CPU14.OPS[r[0].split(' ')[0]]);
          const T = SD.table(ui.tb, ['操作码', '指令', '做什么'], ROWS.map((r, i) => [b(CODE[i], 4), r[0], r[1]]));
          function go(v) {
            const op = v >> 4, x = v & 15, name = CPU14.NAME[op], h = '0x' + CPU14.hex2(v), d = CPU14.dis(v);
            T.hl(CODE.indexOf(op));
            U.stats(ui.stats, [{ l: '指令字节', k: '-', v: h },{ l: '前 4 位', v: b(op, 4) }, { l: '后 4 位', v: b(x, 4) }, { l: '指令', v: d, cls: 'hot' }]);
            ui.take.innerHTML = name === 'OUT' || name === 'HLT' || name === 'NOP' ? $t`${h} 拆成两半：${b(op, 4)} 和 ${b(x, 4)}。查表，${b(op, 4)} 是 ${name}；它用不到后 4 位。` : $t`${h} 拆成两半：${b(op, 4)} 和 ${b(x, 4)}。查表，${b(op, 4)} 是 ${name}，${b(x, 4)} 是 ${x}，合起来就是 ${d}。`;
          }
          U.chips(ui.chips, [0x4F, 0x13, 0x3D, 0x75, 0x80, 0xF0].map(v => ({ k: String(v), label: '0x' + CPU14.hex2(v) })), k => go(+k), '79');
          go(79);
        } },
      { title: '控制器：操作码怎样变成开关', only: 'hard', ui: 'sch / stats / take',
        how: ['四个输入是操作码，Z 是零标志。右边是发给数据通路的控制信号。', '拨码开关拨出命令编号，看哪几条线通电。'],
        ana: '洗衣机旋钮拨到哪一档，哪几个阀门和电机就接通。',
        guess: { q: 'JZ 指令在 Z = 0 时，哪个控制信号有效？', o: ['PC 装载', '没有任何写信号', 'A 写入'], a: 1, why: '条件不成立，什么都不改，顺序执行下一条。' },
        try: [['拨成 0100（ADD）。', 'A 写和 Z 写有效。'], ['拨成 0111（JZ），切换 Z。', 'PC 装载跟着 Z 变化。']],
        why3: ['控制器', ['数据通路上的开关要有人按时拨。', '得有人发号施令。'], ['组合逻辑把操作码译成控制信号。', '编号对应一组开关位置。'], ['电梯按钮决定电机动作。', '硬布线控制器和微程序控制器。']],
        init(ui) {
          const outs = ['AW', 'ZW', 'SUB', 'MW', 'PCL', 'OW', 'HLT'], lab = ['A写', 'Z写', '做减法', '存储器写', 'PC装载', '输出写', '停机'];
          const S = Sch(ui.sch, { w: 26, h: 18, alt: '指令译码器', wires: [3, 5, 7, 9].map(y => [[5, y], [8, y]]).concat([[[5, 13], [8, 13]]], [3, 5, 7, 9, 11, 13, 15].map(y => [[15, y], [20, y]])),
            parts: [...['op3', 'op2', 'op1', 'op0'].map((n, i) => ({ id: n, k: 'IN', at: [5, 3 + 2 * i], l: n, v: i === 1 ? 1 : 0 })), { id: 'Z', k: 'IN', at: [5, 13], l: 'Z' },
              { id: 'D', k: 'BOX', at: [9, 1], w: 5, ps: 2, name: '译码器', l: ['A3', 'A2', 'A1', 'A0', '', 'Z'], r: outs, f: i => { const op = i.A3 * 8 + i.A2 * 4 + i.A1 * 2 + i.A0 * 1; return { AW: [1, 2, 4, 5].includes(op) ? 1 : 0, ZW: op === 4 || op === 5 ? 1 : 0, SUB: op === 5 ? 1 : 0, MW: op === 3 ? 1 : 0, PCL: op === 6 || (op === 7 && i.Z === 1) ? 1 : 0, OW: op === 8 ? 1 : 0, HLT: op === 15 ? 1 : 0 }; } },
              ...outs.map((n, i) => ({ id: n, k: 'OUT', at: [20, 3 + 2 * i], l: lab[i] }))] });
          function go() {
            const op = S.q('op3') * 8 + S.q('op2') * 4 + S.q('op1') * 2 + S.q('op0'), n = CPU14.NAME[op];
            const on = outs.map((o, i) => S.q(o) ? $t(lab[i]) : null).filter(Boolean);
            U.stats(ui.stats, [{ l: '指令', v: n || $t('未定义'), cls: 'hot' }]);
            ui.take.innerHTML = (n ? $t(INFO[n]) + (I18N.lang === 'zh' ? '。' : '.') : $t('这个编码没有分配指令。')) + (on.length ? $t`有效的控制信号：${SD.list(on)}。` : $t('没有任何写信号。'));
          }
          S.on = go; go();
        } },
      { title: '整机单步：看它自己跑', lite: { chip: ['add', 'down'], stat: ['累加器 A', '输出'], hide: ['plot'] }, ui: 'chips / row / stats / plot / tb / take',
        how: ['选一个程序。"走一拍"依次是取指、译码、执行；"执行一条"走完当前指令。表里高亮的是 PC 指向的那一行。', '表格就是菜谱，最后一列是读得懂的命令：LDI、LDA 拿数，ADD 加、SUB 减，OUT 显示，HLT 停，JMP 跳回去，JZ 得 0 才跳。按“走一拍”，看草稿纸上的数怎么变。'],
        ana: '把八音盒转得很慢，看每个齿拨哪根簧片。',
        guess: { q: '"倒数"程序会输出几个数？', o: ['3 个', '4 个', '无限个'], a: 1, why: '输出 3、2、1、0 后停机。' },
        try: [['选"3 + 4"，一拍一拍走到停机。', '输出 7。'], ['选"倒数"，观察 JZ 那一行。', '只有最后一次才跳走。'], ['选"连加"。', '用循环做出乘法，结果 12。']],
        why3: ['单步执行', ['光看结构图看不出"运行"是怎么回事。', '静止的图不会动。'], ['把每一拍的寄存器变化摊开看。', '慢动作回放。'], ['调试器里的单步按钮。', '嵌入式开发排错。']],
        init(ui) {
          let key = 'add', s = null;
          const Wv = U.wave(ui.plot, { rows: [{ k: 'ph', l: '阶段', bus: true }, { k: 'pc', l: 'PC', bus: true, c: 'blue' }, { k: 'a', l: 'A', bus: true, c: 'red' }, { k: 'o', l: 'OUT', bus: true }], n: 24 });
          ui.row.classList.add('chips');
          ui.row.innerHTML = `<button type="button" data-a="p">${$t('走一拍 ▶')}</button><button type="button" data-a="i">${$t('执行一条')}</button><button type="button" data-a="r">${$t('运行到停')}</button><button type="button" data-a="0">${$t('复位')}</button>`;
          const T = SD.table(ui.tb, ['地址', '内容', '反汇编'], []);
          let len = 0;
          function draw() {
            const rows = s.m.map((v, k) => [k, CPU14.hex2(v), k < len ? CPU14.dis(v) : $t`数据 ${v}`]).filter((r, k) => k < len || s.m[k] || CPU14.PROG[key].data[k] != null);
            T.set(rows).hl(rows.findIndex(r => r[0] === s.pc));
            U.stats(ui.stats, [{ l: '阶段', v: s.halt ? $t('停机') : $t('下一拍：') + $t(PH[s.ph]) }, { l: '程序计数器 PC', v: String(s.pc) }, { l: '指令寄存器 IR', v: s.n || s.ph ? CPU14.dis(s.ir) : '—' }, { l: '累加器 A', v: String(s.a) }, { l: '零标志', v: String(s.z) }, { l: '输出', v: s.outs.length ? s.outs.join(' ') : '—', cls: 'hot' }]);
            ui.take.innerHTML = s.halt ? $t`停机。共执行 ${s.n} 条指令，用了 ${s.n * 3} 拍。` : [$t`取指：按 PC = ${s.pc} 读存储器。`, $t`译码：${CPU14.dis(s.ir)}。`, $t`执行：${CPU14.dis(s.ir)}。`][s.ph];
          }
          function one() { if (s.halt) return; const ph = s.ph; CPU14.phase(s); Wv.push({ ph: $t(PH[ph]).slice(0, 2), pc: s.pc, a: s.a, o: s.out == null ? '-' : s.out }); }
          function reset() { const p = CPU14.PROG[key]; len = p.lines.length; s = CPU14.init(CPU14.asm(p.lines, p.data)); Wv.clear(); draw(); }
          ui.row.addEventListener('click', e => {
            const bt = e.target.closest('button[data-a]'); if (!bt) return;
            const a = bt.dataset.a;
            if (a === '0') return reset();
            if (a === 'p') one(); else if (a === 'i') { do one(); while (!s.halt && s.ph !== 0); } else { let g = 0; while (!s.halt && g++ < 600) one(); }
            draw();
          });
          U.chips(ui.chips, Object.keys(CPU14.PROG).map(k => ({ k, label: CPU14.PROG[k].name })), k => { key = k; reset(); }, 'add');
          reset();
        } },
      { title: '自己写一段机器程序', adv: true, ui: 'row / stats / take',
        how: ['每行一条指令，如 LDI 5、ADD 15、OUT、HLT；DAT 15 1 表示在地址 15 放数据 1。点"汇编并运行"。', '自己写命令单，让小机器照做。'],
        ana: '给机器人写便条，它只认固定的几个词。',
        guess: { q: '程序末尾忘了写 HLT 会怎样？', o: ['自动停止', '继续把后面的存储内容当指令执行'], a: 1, why: '机器分不清指令和数据。' },
        try: [['直接运行给出的程序。', '输出 5、10、15 后停机。'], ['删掉 HLT。', '继续往后执行空白单元（NOP），PC 绕回 0。']],
        why3: ['机器语言', ['高级语言最终要变成这样的字节。', '机器只吃这个。'], ['亲手体会指令集的限制。', '只有十个词时怎么说话。'], ['看反汇编排查故障。', '汇编、引导程序、性能分析。']],
        init(ui) {
          ui.row.classList.add('chips');
          ui.row.innerHTML = `<textarea rows="8" spellcheck="false" style="width:100%;max-width:320px;font:14px/1.5 ui-monospace,Consolas,monospace;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:8px">LDI 0\nADD 15\nOUT\nSUB 14\nJZ 7\nADD 14\nJMP 1\nHLT\nDAT 14 15\nDAT 15 5</textarea><button type="button" data-a="go">${$t('汇编并运行')}</button>`;
          const ta = ui.row.querySelector('textarea');
          function go() {
            let m;
            try { m = CPU14.asm(ta.value.split('\n')); }
            catch (line) { U.stats(ui.stats, [{ l: '输出', v: '—' }]); ui.take.innerHTML = $t`第 ${line} 行看不懂：检查指令名、操作数范围（0～15）。`; return; }
            const s = CPU14.run(m, 600);
            U.stats(ui.stats, [{ l: '输出', v: s.outs.slice(0, 12).join(' ') || '—', cls: 'hot' }, { l: '已执行指令', v: String(s.n) }, { l: '累加器 A', v: String(s.a) }]);
            ui.take.innerHTML = s.halt ? $t('遇到 HLT 停机。') : $t('超过 200 条指令仍未停机，已中断（多半是死循环或漏了 HLT）。');
          }
          ui.row.addEventListener('click', e => { if (e.target.closest('button[data-a]')) go(); });
          go();
        } }
    ],
    derive: [
      ['① 减法复用加法器：', '<span class="f">A − B = A + (255 − B) + 1 − 256</span>取反加 1 后丢掉第 9 位，就是差；第 9 位为 1 表示没有借位。'],
      ['② 零标志：', '把结果的 8 位接到一个 8 输入或非门。'],
      ['③ 控制信号就是最小项之和：', '例如 A 写 = LDI + LDA + ADD + SUB，每一项是 4 位操作码的一个最小项。'],
      ['④ 三拍一条指令：', '一个模 3 的环形计数器给出取指、译码、执行三个节拍，和第 8 章的状态机相同。'],
      ['⑤ 更快的做法：', '取指、译码、执行分给三级硬件同时做，就是流水线；跳转时已经取错的指令要丢掉。'],
      ['⑥ 为什么有符号溢出只看符号位：', '一正一负相加，结果一定在范围内。只有两个同号的数相加、结果符号变了，才是超出了 −128～127。例如 100 + 100 = 200，按有符号读是 200 − 256 = −56，两个正数加出了负数。'],
      ['⑦ 为什么 PC 在取指时就加 1：', '取指一结束，PC 已经指向下一条。跳转指令要改 PC，放在执行拍里覆盖它就行；同一个寄存器在一拍里只被一处写，两件事不打架。条件不成立时什么都不做，自然顺序往下走。'],
      ['⑧ 控制器怎样独立验算：', '输入只有 4 位操作码加 Z，一共 32 种，逐一对照指令表就能证明没写错。例如“PC 装载”只在 3 种输入上有效：JMP 时两种（Z 为 0 或 1），JZ 且 Z = 1 时一种。']
    ],
    ex: [
      { t: '手工执行"3 + 4"', stem: '存储器：地址 0～3 是 LDA 14、ADD 15、OUT、HLT，地址 14 是 3，地址 15 是 4。写出每条指令后 PC、A、输出。',
        fig: el => { SD.table(el, ['指令后', 'PC', 'A', '输出'], [['LDA 14', 1, 3, '—'], ['ADD 15', 2, 7, '—'], ['OUT', 3, 7, 7], ['HLT', 4, 7, 7]]); },
        sol: ['LDA 14：取指时 PC 变 1，执行时 A ← M[14] = 3。', 'ADD 15：A ← 3 + 4 = 7，零标志 0。', 'OUT：输出寄存器 ← 7。', 'HLT：停机，共 4 条指令、12 拍。'] }
    ],
    mis: [['CPU 能分辨哪些字节是指令、哪些是数据', ['存储器里只有比特；PC 指到哪，哪里就被当作指令。', '存储器里全是 0 和 1，书签指到哪，哪里就当命令做，走错房间也照做。']],
      ['指令越复杂，CPU 里的"智能"越高', ['复杂指令只是控制器输出的信号序列更长。', '只是开关动作多几步。']],
      ['时钟频率相同的 CPU 一样快', ['每条指令需要的拍数和能并行的程度不同。', '节拍一样，每拍干的活不一样。'], 'hard'],
      ['条件跳转需要单独的比较器', ['多数情况下用上一次运算留下的标志位。', '看上次留下的小旗就行。'], 'hard']],
    flow: [['零件', '门、触发器、加法器、存储器', '积木'], ['数据通路', '寄存器—ALU—寄存器', '搬数和算数'], ['控制器', '操作码 → 控制信号', '拨开关'], ['循环', '取指、译码、执行', '不停重复']],
    refs: {
      cn: '"计算机组成原理"的数据通路与控制器设计；"数字电子技术基础"课程设计常做简易处理器或模型机。',
      de: '"Technische Informatik / Rechnerarchitektur"：Von-Neumann-Rechner, Operationswerk, Steuerwerk, Befehlszyklus (Fetch–Decode–Execute), Maschinensprache。',
      en: '"Computer Organization / Digital Design"：datapath and control, ALU, register file, instruction format, fetch–decode–execute cycle。',
      diff: '德语教材常把处理器分成 Operationswerk（数据通路）和 Steuerwerk（控制器）。本章的指令集是为教学自定的，不对应任何实际芯片。'
    },
    key: [['指令比特就是开关信号', 'w3'], ['数据通路：寄存器—ALU—寄存器', 'w1'], ['取指、译码、执行循环', 'w4']],
    sum: 'CPU = 数据通路 + 控制器：PC 指出指令，IR 存指令，控制器译码产生开关信号，ALU 运算，结果写回；跳转改写 PC 实现分支和循环。',
    sumS: '一拍一拍地拿命令、拨开关、做动作，转个不停；没有哪个零件看得懂它。',
    cheat: [['指令 = 操作码(4) + 操作数(4)', '本章机器'], ['取指：IR ← M[PC]，PC ← PC+1', ''], ['A−B = A + 非B + 1', ''], ['跳转：PC ← 操作数', ''], ['1 LDI　2 LDA　3 STA　4 ADD', '操作码'], ['5 SUB　6 JMP　7 JZ　8 OUT　F HLT', '操作码'], ['指令速率 = f/3', '三拍一条']],
    quiz: [
      { q: '取指阶段结束后，PC（书签）指向？', o: ['当前指令', '下一条指令', '操作数'], a: 1, why: '取指时就加 1。' },
      { q: '实现"如果相等则跳转"，先做什么？', o: ['SUB，再 JZ', 'ADD，再 JMP', 'OUT，再 JZ'], a: 0, why: '相减为 0 时零标志置位。' },
      { q: '指令字节 0x2E 表示？', o: ['LDA 14', 'ADD 14', 'LDI 14'], a: 0, why: '高 4 位 2 是 LDA。', hard: true },
      { q: '控制器本质上是？', o: ['组合逻辑加节拍状态机', '一块存程序的硬盘', '模拟放大器'], a: 0, why: '第 5 章和第 8 章的内容。', hard: true }
    ]
  });
})();
