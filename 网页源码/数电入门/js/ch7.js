/* 第 7 章：寄存器与计数器。引入问题：异步计数器从 7 到 8，中间为什么闪过 6、4、0。 */
(function () {
  Gloss.add([
    [['寄存器'], '一组共用时钟的触发器，一次存一个多位数。', 'Register', 'register', 7],
    [['移位寄存器'], '每个时钟沿所有位整体挪一格的寄存器。', 'Schieberegister', 'shift register', 7],
    [['异步计数器', '行波计数器'], '前一级的输出当后一级的时钟，翻转一级一级传下去。', 'asynchroner Zähler (Ripple-Zähler)', 'ripple (asynchronous) counter', 7],
    [['同步计数器'], '所有触发器共用一个时钟，同时翻转。', 'synchroner Zähler', 'synchronous counter', 7],
    [['分频'], '让输出频率是输入频率的整数分之一。', 'Frequenzteilung', 'frequency division', 7],
    [['模', '进制'], '计数器循环一圈经过的状态个数。', 'Modulus (Zählumfang)', 'modulus', 7]
  ]);
  (window.SOFTSTAT = window.SOFTSTAT || {}).ch7 = { '寄存器内容': '架子上现在摆的', '按二进制读': '当个数读', '稳定前读到的值': '灯乱闪时看到的', '最终值': '停下来后的数', '一圈经过几个状态': '几拍走一圈', '过渡态': '有没有一闪而过的数', '当前计数': '现在数到几', '输出频率': '出来的节拍', '分频系数': '几拍并一拍', '用到的状态': '走得到的样子', '用不到的状态': '走不到的样子' };
  const b4 = v => SD.bin(v, 4);

  /* ---------- 3D：四个格子传球，再看翻牌 ---------- */
  M3D.story('shift', {
    title: '四个触发器排成一排：存、传、数',
    wide: 1.45, cam: { target: [0, 0, 0], r: 15.5, th: 0, ph: 0.3 },
    steps: [
      { t: '寄存器：同时拍照', q: '四位数据怎样一起存下来？',
        hard: '<p>四个 D 触发器共用一个时钟：时钟沿到来时，四个输入<b>同时</b>被锁进去，之后一直保持到下一个沿。这就是一个 4 位<b>寄存器</b>。</p>',
        soft: '<p>四个小盒子，喊一声"拍！"，四个一起记下面前的球是亮是灭。</p>',
        k: '寄存器 = 共用时钟的一排触发器。', ks: '一声口令，一起记下。', y: { w: 'CPU 里的数都放在寄存器里。', d: '一次存、一次取一个多位数。', u: '日常：计算器记住上一个结果。工厂：PLC 的数据寄存器。' } },
      { t: '移位：往右传一格', q: '把前一级的输出接后一级的输入会怎样？',
        hard: '<p>Q_0 → D_1，Q_1 → D_2 …… 每个时钟沿，所有触发器同时取前一级的<b>旧值</b>，整串数据右移一格，左端补进串行输入。</p>',
        soft: '<p>排队传球：口令一响，每个人同时把球交给右边的人。</p>',
        k: '一拍移一位。' },
      { t: '串进并出', q: '只用一根数据线，怎样送 4 位数？',
        g: { q: '串行送入 4 位数据，最少要几个时钟？', o: ['1 个', '4 个', '16 个'], a: 1, why: '每个时钟只进一位。' },
        gs: { q: '门口一次只能塞一个球。把四个盒子塞满，要喊几次口令？', why: '每喊一次口令只进一个。' },
        hard: '<p>数据一位一位从左端送入，4 个时钟后 4 个输出端同时给出完整的数。74HC595 就是这样用 3 根线扩展出很多输出；反过来"并进串出"用于读很多按键。</p>',
        soft: '<p>球一个一个从门口塞进去，塞满四个以后，四盏灯一起看。</p>',
        k: '用时间换导线。', ks: '少接线，多等几拍。' },
      { t: '异步计数：一个碰一个', q: '多米诺式翻牌时，中间能看到什么？',
        hard: '<p>每一级接成翻转模式，后一级拿前一级的输出当时钟（下降沿翻转）。计数正确，但翻转<b>逐级传递</b>：0111 → 1000 时依次出现 0110、0100、0000、1000。</p>',
        soft: '<p>四块翻牌，前一块翻回去才碰到下一块。翻到一半时看上去是个完全不相干的数。</p>',
        k: '异步计数器有过渡态。', ks: '翻到一半，看到的是假数。', mis: '"异步计数器数错了。" 最终值是对的，只是稳定之前的值不能用。' },
      { t: '同步计数：一起翻', q: '怎样让四位同时变？',
        hard: '<p>四个触发器接同一个时钟，每一位是否翻转由组合逻辑提前算好：T_0 = 1，T_1 = Q_0，T_2 = Q_1·Q_0，T_3 = Q_2·Q_1·Q_0。时钟一到，该翻的同时翻。</p>',
        soft: '<p>不再一个碰一个。每块牌子事先看好"轮到我没有"，口令一响一起翻。</p>',
        k: '同一个时钟，提前算好谁翻。', ks: '先想好，再一起动。' }
    ],
    build(W) {
      const T = W.T, G = new T.Group(); W.add(G);
      const X = i => (i - 1.5) * 3;                                          /* 移位时 i 从左到右；计数时最低位在右 */
      const boxes = [0, 1, 2, 3].map(i => { const m = new T.Mesh(new T.BoxGeometry(2.2, 2.2, 1), W.mat(0x5a6478, { transparent: true, opacity: 0.55 })); m.position.set(X(i), 0, -0.4); G.add(m); return m; });
      const balls = [0, 1, 2, 3].map(i => { const m = new T.Mesh(new T.SphereGeometry(0.72, 28, 18), new T.MeshBasicMaterial({ color: 0x333a55 })); m.position.set(X(i), 0, 0.5); G.add(m); return m; });
      const fly = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.SphereGeometry(0.34, 18, 12), new T.MeshBasicMaterial({ color: 0xffd166 })); G.add(m); return m; });
      for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.BoxGeometry(0.8, 0.12, 0.12), W.mat(0x8b97b5)); m.position.set(X(i) + 1.5, 0, 0); G.add(m); }
      let step = 0, t = 0;
      const PAT = [[1, 0, 1, 1], [0, 1, 1, 0], [1, 1, 0, 0]];
      const SIN = [1, 1, 0, 1, 0, 0, 1, 0];
      return {
        step(i) { step = i; t = 0; },
        update(dt) {
          t += dt;
          const P = step >= 3 ? 3.2 : 2.2, k = Math.floor(t / P), ph = (t % P) / P;
          let q = [0, 0, 0, 0], val = 0;
          fly.forEach(f => f.visible = false);
          if (step === 0) {
            const now = PAT[k % 3], prev = k ? PAT[(k - 1) % 3] : [0, 0, 0, 0];
            q = ph < 0.55 ? prev : now;
            if (ph < 0.55) now.forEach((b, i) => { fly[i].visible = !!b; fly[i].position.set(X(i), 3.4 - ph / 0.55 * 3.4, 0.9); });
          } else if (step <= 2) {
            const n = k + 1, seq = []; for (let j = 0; j < n; j++) seq.push(SIN[j % 8]);
            const at = m => [0, 1, 2, 3].map(i => m - 1 - i >= 0 ? seq[m - 1 - i] : 0);
            const moving = ph < 0.5; q = moving ? at(n - 1) : at(n);
            if (moving) { const from = [seq[n - 1]].concat(at(n - 1).slice(0, 3)); from.forEach((b, i) => { fly[i].visible = !!b; fly[i].position.set((i ? X(i - 1) : -6.4) + (X(i) - (i ? X(i - 1) : -6.4)) * ph / 0.5, 0, 1.4); }); }
          } else {
            /* 计数：box 0 在左但表示最高位 */
            /* 从 7 开始：第一拍就是进位链最长的 7 → 8 */
            const v = (7 + k) % 16, nx = (v + 1) % 16;
            let s = v;
            if (step === 3) { if (ph > 0.3) { const st = Math.floor((ph - 0.3) / 0.14); for (let j = 0; j <= Math.min(st, 3); j++) { const before = s; s ^= 1 << j; if (!(before >> j & 1)) break; } } }
            else s = ph > 0.45 ? nx : v;
            val = s; q = [3, 2, 1, 0].map(j => s >> j & 1);
          }
          balls.forEach((m, i) => m.material.color.setHex(q[i] ? 0xffd166 : 0x333a55));
          [0, 1, 2, 3].forEach(i => { W.label('f' + i, step >= 3 ? 'Q_' + (3 - i) : 'Q_' + i, [X(i), -1.7, 0], 'dim'); W.label('v' + i, String(q[i]), [X(i), 1.75, 0], q[i] ? 'volt' : 'dim'); });
          W.label('in', { h: '串行输入', s: '进球口' }, [-6.6, 1.0, 0], 'cur'); if (W.labels.in) W.labels.in.on = step === 1 || step === 2;
          W.hud(step >= 3 ? M3D.rows([['Q_3 Q_2 Q_1 Q_0', q.join('')], ['十进制', String(val)]]) : M3D.rows([['时钟第几拍', String(k + 1)], ['内容', q.join('')]]));
        },
        skin() { }
      };
    }
  });

  Course.chapter({
    id: 'ch7', n: 7, lite: true, t: '寄存器与计数器', nav: '计数器', de: 'Register und Zähler', s: '一排触发器能做什么', pre: ['ch6'],
    h: '把触发器排起来：存数、移位、计数、分频',
    lede: ['单个触发器只记一位。把若干触发器排在一起，加上简单的组合逻辑，就得到寄存器、移位寄存器和计数器。它们是数字系统里出现最多的时序模块。', '一个触发器记一位。排成一排就能一拍传一格，还能数数，每过一级慢一半。'],
    open: {
      q: '用四个触发器接成异步计数器，数到 7（0111）后再来一个脉冲应该得到 8（1000）。如果后面接一个"等于 0 就报警"的电路，它偶尔会在 7 到 8 之间误报一下。计数结果明明是对的，0 是哪来的？',
      o: ['时钟干扰多打了一拍', '翻转一级一级传递，途中经过了别的数', '译码电路接错了'], a: 1,
      ans: ['异步计数器的下一级要等上一级翻完才动。0111 先变 0110（最低位翻了），再变 0100，再变 <b>0000</b>，最后才到 1000。每个过渡值只存在几纳秒，但组合电路反应得过来，于是译码出了"0"。同步计数器让四位在同一个时钟沿一起变，就没有这一串过渡值。', '四块牌子是一块碰一块翻的。翻到一半的时候，看上去正好是 0。眼睛看不清，电路看得清。'],
      can: ['寄存器、移位寄存器和串并转换。', '异步与同步计数器的区别，怎样做任意进制。', '怎样用 74 系列计数器和分频链得到需要的节拍。']
    },
    kp: ['寄存器与移位寄存器', '异步计数器', '同步计数器', '任意进制计数器', '74 系列计数器用法', '分频'],
    link: [['《LE-EA》：PWM 就是计数器加比较器', '../电力电子与电气传动入门/index.html']],
    story: 'shift',
    intu: {
      p: [['<b>寄存器</b>用一个时钟沿同时装入多位数据。把各级首尾相接就成了<b>移位寄存器</b>，用于串并转换、延时和序列产生。', '一排盒子：可以一起装，也可以一格一格往后传。'],
        ['<b>计数器</b>是状态按固定顺序循环的时序电路。一圈经过的状态数叫模。异步结构省器件但慢、有过渡态；同步结构同时翻转。中规模计数器（如 74HC161）带清零、置数和进位端，改几根线就能得到任意进制。', '计数器是会自己往下数的寄存器，数到头从零开始。右数第二位起，每一位都比右边那位慢一半。']],
      why3: ['计数器', ['很多事需要数次数、定时间、分频率。', '数数、计时都要它。'], ['对时钟脉冲计数并循环。', '来一下加一。'], ['电子表、微波炉定时。', '流水线计件、编码器脉冲计数、PWM 发生器。']]
    },
    eq: [
      ['D_i = Q_{i−1}', '右移（i = 0 端接串行输入）'],
      ['T_0 = 1，T_i = Q_{i−1}·…·Q_0', '同步二进制加法计数器'],
      ['f_{max,异步} ≤ 1 / (n·t_{pd})', '需等进位走完才能读数'],
      ['f_{max,同步} ≤ 1 / (t_{pd} + t_{逻辑} + t_{su})', '与位数关系很小'],
      ['M = 16 − D', '74161 同步置数：从 D 数到 15 再装 D'],
      ['f_{out} = f_{in} / M', 'M 进制计数器同时是 M 分频器']
    ],
    ana: { p: ['计数器像里程表。异步：低位轮子转满一圈才拨动高位；同步：所有轮子看好自己该不该动，一起动。'], rows: [['寄存器', '一排储物格'], ['移位', '传球'], ['进制', '表盘几格转一圈'], ['过渡态', '翻牌翻到一半']] },
    w: [
      { title: '移位寄存器：一拍传一格', lite: { stat: ['寄存器'] }, ui: 'sch / row / tbl / stats',
        how: ['四个 D 触发器串联，左端是串行输入。设好 DIN，按"来一个时钟"。', '点 DIN 决定下一个球是亮是灭，再按“来一个时钟”喊口令。看那个球一格一格往右走。'],
        ana: '四个人排队传话，口令响一次传一位。',
        guess: { q: ['DIN 依次给 1、0、1、1，四拍后 Q_0 Q_1 Q_2 Q_3 是？', '依次塞进 1、0、1、1。四拍以后，从左到右四盏灯是什么样？'], o: ['1011', '1101', '0100'], a: 1, why: ['最先进去的位走得最远：Q_3 是第一个 1，Q_0 是最后一个。', '最先塞进去的走得最远，排到了最右边。'] },
        try: [['先复位。DIN = 1 走一步，再 DIN = 0 走三步。', '那个 1 依次出现在 Q_0、Q_1、Q_2、Q_3。'], ['连续给 1 四步。', '四盏灯全亮。']],
        why3: ['移位寄存器', ['引脚和导线不够用。', '线不够，想一根线传好几位。'], ['串行与并行互相转换。', '一个个进，一起出。'], ['LED 点阵屏。', '74HC595 扩展输出、SPI 通信。']],
        init(ui) {
          const xs = [8, 16, 24, 32];
          const wires = [[[4, 3], [7, 3]], [[4, 7], [6, 7], [6, 4], [7, 4]]];
          xs.forEach((x, i) => { if (i < 3) wires.push([[x + 5, 3], [x + 7, 3]]); else wires.push([[x + 5, 3], [x + 5.5, 3]]); wires.push([[x + 5.5, 3], [x + 5.5, 1], [x + 6, 1]]); if (i) wires.push([[6, 7], [x - 2, 7], [x - 2, 4], [x - 1, 4]]); });
          const S = Sch(ui.sch, { w: 42, h: 9, alt: '4 位移位寄存器', wires,
            parts: [{ id: 'D', k: 'IN', at: [4, 3], l: 'DIN', v: 1 }, { id: 'CK', k: 'IN', at: [4, 7], l: 'CLK', v: 0, fix: true }]
              .concat(xs.map((x, i) => ({ id: 'F' + i, k: 'BOX', at: [x, 2], w: 4, ff: 'D', nc: true })))
              .concat(xs.map((x, i) => ({ id: 'Q' + i, k: 'OUT', at: [x + 6, 1], l: 'Q_' + i }))) });
          const T = SD.table(ui.tbl, ['时钟', 'DIN', 'Q_0', 'Q_1', 'Q_2', 'Q_3'], []);
          let hist = [];
          const read = () => [0, 1, 2, 3].map(i => S.q('F' + i + '.Q'));
          const show = () => { const q = read(); T.set(hist.slice(-6)); U.stats(ui.stats, [{ l: '寄存器内容 Q_0…Q_3', k: '寄存器内容', v: q.join(''), cls: 'hot' }, { l: '按二进制读（Q_3 为高位）', k: '按二进制读', v: String(q.reduce((s, b, i) => s + (b << i), 0)) }]); };
          const step = () => { const d = S.q('D'); S.set({ CK: 1 }); S.set({ CK: 0 }); hist.push([(hist.length ? hist[hist.length - 1][0] : 0) + 1, d].concat(read())); show(); };
          const reset = () => { S.set({ CK: 0 }); S.reset(); hist = []; show(); };
          SD.stepper(ui.row, step, reset, '来一个时钟 ▶');
          reset();
          step(); S.set({ D: 0 }); step(); step(); S.set({ D: 1 });      /* 打开时先走 3 拍，表里看得见那个 1 在往右走 */
        } },
      { title: '异步与同步：放大看 7 → 8', ui: 'chips / plot / stats / take',
        how: ['每个触发器按 1 格延迟仿真。异步：Q_{i} 的下降沿触发 Q_{i+1}；同步：四位在时钟沿后同时变。看最下面一行读到的数。', '这是把 7 变成 8 的一瞬间放慢很多倍。点“异步”和“同步”，比一比最下面那行读到的数。'],
        ana: '接力翻牌和齐步走。',
        guess: { q: '异步计数器从 15 回到 0，中间会依次经过？', o: ['14、12、8、0', '直接到 0', '7、3、1、0'], a: 0, why: '从最低位开始逐位清 0：1110、1100、1000、0000。' },
        try: [['选"异步"，看 7 → 8。', '依次出现 6、4、0、8。'], ['切到"同步"。', '7 之后直接是 8。']],
        why3: ['同步设计', ['过渡值会让后级误动作。', '半路的数会骗人。'], ['让所有位同时更新。', '一起动。'], ['红绿灯倒计时不能乱跳。', '计数值要参与控制时一律用同步计数器。']],
        init(ui) {
          let sync = false;
          U.chips(ui.chips, [{ k: '0', label: '异步' }, { k: '1', label: '同步' }], k => { sync = k === '1'; go(); }, '0');
          const W = SD.wave(ui.plot, [{ k: 'CLK' }, { k: 'Q0', l: 'Q_0' }, { k: 'Q1', l: 'Q_1' }, { k: 'Q2', l: 'Q_2' }, { k: 'Q3', l: 'Q_3' }, { k: 'N', l: '读数', bus: true }], {}, 16);
          function go() {
            const v = [];
            /* 第 0 到 3 格是 7，第 4 格时钟沿到来 */
            let s = 7;
            for (let i = 0; i < 16; i++) {
              if (i >= 5) { if (sync) s = 8; else if (i - 5 < 4) s ^= 1 << (i - 5); }
              v.push(s);
            }
            W.set({ CLK: v.map((_, i) => i >= 4 && i < 10 ? 1 : 0), Q0: v.map(x => x & 1), Q1: v.map(x => x >> 1 & 1), Q2: v.map(x => x >> 2 & 1), Q3: v.map(x => x >> 3 & 1), N: v.map(String) }).show(16);
            const mid = [...new Set(v)].filter(x => x !== 7 && x !== 8);
            U.stats(ui.stats, [{ l: '稳定前读到的值', v: mid.length ? SD.list(mid) : $t('无'), cls: mid.length ? 'hot' : 'ok' }, { l: '最终值', v: '8' }]);
            ui.take.innerHTML = KIT.sub(sync ? $t('四位在同一时刻翻转，读数从 7 直接变 8（实际器件各位仍有细小差别）。') : $t('每一级都要等前一级，位数越多，过渡过程越长。'));
          }
          go();
        } },
      { title: '任意进制：74161 清零法和置数法', only: 'hard', ui: 'chips / ctls / sch / row / plot / stats',
        how: ['74HC161 是 4 位同步加法计数器：!{CR} 异步清零（立即生效），!{LD} 同步置数（下一个时钟沿生效，本例装入 0）。拖动进制 M，看译码门接哪几个输出。', '想数几下就回零：在合适的数上接一个门，让它自己归零。'],
        ana: '清零法是"看到第 M 个数立刻擦掉"；置数法是"看到最后一个数，下一拍换成起点"。',
        guess: { q: '用异步清零做十进制，译码门应该在计数值是几时动作？', o: ['9', '10', '11'], a: 1, why: '清零立即生效，所以要等到 10 才清；10 只闪一下，稳定状态是 0 到 9。同步置数则在 9 时动作。' },
        try: [['M = 10，清零法。', '门接 Q_1、Q_3（1010），波形上 10 短暂出现。'], ['切到置数法。', '门接 Q_0、Q_3（1001），没有过渡态。']],
        why3: ['改进制', ['芯片只有 16 或 10 进制，实际要 6、12、24、60。', '要数到别的数。'], ['用清零或置数截断计数循环。', '提前回头。'], ['时钟的 60 秒、24 小时。', '定长打包计数、节拍分配。']],
        init(ui) {
          let load = false, S = null, val = 0;
          U.chips(ui.chips, [{ k: '0', label: '异步清零法' }, { k: '1', label: '同步置数法' }], k => { load = k === '1'; make(); }, '0');
          const st = U.controls(ui.ctls, ui.id, [{ k: 'm', label: '进制 M', min: 2, max: 15, step: 1, v: 10, fmt: v => String(v) }], () => make());
          const rowB = document.createElement('div'); ui.row.appendChild(rowB);
          let W = null;
          function make() {
            const M = st.m, code = load ? M - 1 : M, used = [0, 1, 2, 3].filter(i => code >> i & 1), n = used.length;
            ui.sch.innerHTML = '';
            const gx = 17, gy = 5, ys = n === 1 ? [gy] : n === 2 ? [gy - 1, gy + 1] : n === 3 ? [gy - 1, gy, gy + 1] : [gy - 1.5, gy - 0.5, gy + 0.5, gy + 1.5];
            const wires = [[[4, 6], [7, 6]]];
            used.forEach((b, j) => { const py = 2 * (b + 1), xb = 14 + j * 0.6; wires.push([[13, py], [xb, py], [xb, ys[j]], [gx, ys[j]]]); });
            const back = load ? 4 : 2;
            wires.push([[gx + 5, gy], [gx + 6, gy], [gx + 6, 12], [5.5, 12], [5.5, back], [7, back]]);
            wires.push(load ? [[4, 2], [7, 2]] : [[4, 4], [7, 4]]);
            const parts = [{ id: 'CK', k: 'IN', at: [4, 6], l: 'CLK', v: 0, fix: true }, { id: 'one', k: 'HI', at: [4, load ? 2 : 4] },
              { id: 'c', k: 'BOX', at: [8, 0], w: 4, ps: 2, mid: '161', l: ['~CR', '~LD', '>C'], r: ['Q0', 'Q1', 'Q2', 'Q3'], h: 10, st0: { v: 0 },
                clr: i => i.CR === 0 ? { v: 0 } : undefined, seq: (i, s) => ({ v: i.LD === 0 ? 0 : (s.v + 1) & 15 }), f: (i, s) => ({ Q0: s.v & 1, Q1: s.v >> 1 & 1, Q2: s.v >> 2 & 1, Q3: s.v >> 3 & 1 }), nc: true },
              { id: 'g', k: n === 1 ? 'NOT' : 'NAND', at: [gx, gy], n: n === 1 ? undefined : n }];
            S = Sch(ui.sch, { w: 25, h: 13, alt: '74161 任意进制', wires, parts });
            const seq = [];
            for (let i = 0; i <= M; i++) seq.push(i % M);
            const cols = [];
            seq.forEach((v, i) => { if (!load && i === M) cols.push(String(M)); cols.push(String(v), String(v)); });
            ui.plot.innerHTML = '';
            W = SD.wave(ui.plot, [{ k: 'N', l: '计数值', bus: true }], { N: cols }, cols.length);
            W.show(cols.length);
            val = 0; show();
          }
          function show() {
            U.stats(ui.stats, [{ l: '当前计数', v: String(val), cls: 'hot' }, { l: '一圈经过几个状态', v: String(st.m) }, { l: '过渡态', v: load ? $t('没有') : String(st.m), cls: load ? 'ok' : 'hot' }]);
          }
          const read = () => [0, 1, 2, 3].reduce((s, i) => s + (S.state.c.v >> i & 1) * (1 << i), 0);
          make();
          SD.stepper(rowB, () => { S.set({ CK: 1 }); S.set({ CK: 0 }); val = read(); show(); }, () => { make(); }, '来一个时钟 ▶');
        } },
      { title: '分频链：从 32768 Hz 到 1 Hz', ui: 'ctls / plot / stats / take',
        how: ['手表里的石英晶体振荡在 32768 Hz。每过一级二分频，频率减半。拖动级数。', '拖滑块：一级一级对半砍，看几刀能砍到每秒一次。'],
        ana: '齿轮组：每级转速减半。',
        guess: { q: '为什么晶体偏偏选 32768 Hz？', o: ['它等于 2^{15}', '它是质数', '耳朵听不见'], a: 0, why: ['2^{15} = 32768，15 级二分频正好得到 1 Hz（它同时高于可听频率，但选它的决定性原因是便于分频和功耗低）。', '对半砍 15 次，正好每秒一下。'] },
        try: [['拖到 15 级。', '输出正好 1 Hz。'], ['拖到 5 级。', '1024 Hz。']],
        why3: ['分频', ['系统里只有一个快时钟，却需要各种慢节拍。', '一个钟要分出很多节拍。'], ['得到精确的低频信号。', '快的变慢的，还很准。'], ['石英表的秒针。', '单片机定时器的预分频器。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'n', label: '二分频级数 n', min: 0, max: 15, step: 1, v: 3, fmt: v => String(v) }], () => go());
          const P = U.canvas(ui.plot, 170, o => {
            const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [0, 8], yr: [-0.2, 2.7], xlabel: '输出周期内的刻度', yticks: [] });
            const sq = (per, base, c) => { const p = []; for (let i = 0; i < 8 / per; i++) p.push([i * per, base], [i * per + per / 2, base], [i * per + per / 2, base + 0.9], [(i + 1) * per, base + 0.9], [(i + 1) * per, base]); U.path(x, F, p, c, 2); };
            sq(st.n ? Math.max(8 / Math.pow(2, Math.min(st.n, 5)), 0.25) : 1, 1.4, U.C.mut); sq(st.n ? 8 / 1 : 1, 0.1, U.C.red);
            U.text(x, $t('输入'), F.X(0.1), F.Y(2.5), U.C.mut, 'left', 12, 800); U.text(x, $t('输出'), F.X(0.1), F.Y(1.2), U.C.red, 'left', 12, 800);
          });
          function go() {
            P.redraw();
            const f = 32768 / Math.pow(2, st.n);
            U.stats(ui.stats, [{ l: '分频系数', v: String(Math.pow(2, st.n)) }, { l: '输出频率', v: (+f.toFixed(3)) + ' Hz', cls: 'hot' }]);
            ui.take.innerHTML = KIT.sub(st.n > 5 ? $t('级数多于 5 时，输入波形太密，图上只画到 32 倍示意。') : $t`每个输出周期里有 ${Math.pow(2, st.n)} 个输入周期。`);
          }
          go();
        } },
      { title: '环形与扭环形计数器', adv: true, ui: 'chips / row / tbl / stats / take',
        how: ['移位寄存器首尾相接。环形：Q_3 接回 D_0，初值 1000；扭环形（约翰逊）：!{Q_3} 接回 D_0，初值 0000。走步看状态。', '让球转圈传；或者转到头时把颜色反一下再放回去。'],
        ana: '环形像跑马灯；扭环形像先逐个点亮再逐个熄灭。',
        guess: { q: '4 级扭环形计数器一圈几个状态？', o: ['4', '8', '16'], a: 1, why: '先 4 拍填满 1，再 4 拍填满 0。' },
        try: [['环形走 4 步。', '唯一的 1 走一圈回来。'], ['扭环形走 8 步。', '每一步只有一位变化。']],
        why3: ['节拍分配', ['需要轮流启动几个动作。', '要一个接一个轮流干活。'], ['直接得到顺序节拍，不用译码器。', '哪盏亮就轮到谁。'], ['跑马灯。', '步进电机的相序发生、时序分配。']],
        init(ui) {
          let tw = false, q, n;
          const T = SD.table(ui.tbl, ['时钟', 'Q_0', 'Q_1', 'Q_2', 'Q_3'], []);
          let hist = [];
          const show = () => { T.set(hist.slice(-9)); const used = tw ? 8 : 4; U.stats(ui.stats, [{ l: '用到的状态', v: String(used), cls: 'ok' }, { l: '用不到的状态', v: String(16 - used) }]); ui.take.innerHTML = KIT.sub(tw ? $t('相邻状态只变一位，译码不会产生毛刺；用不到的 8 个状态需要能回到主循环，否则要加自启动逻辑。') : $t('每个状态只有一个 1，不需要译码；但一旦受干扰出现两个 1，就会一直错下去。')); };
          const reset = () => { q = tw ? [0, 0, 0, 0] : [1, 0, 0, 0]; n = 0; hist = [[0].concat(q)]; show(); };
          const step = () => { q = [tw ? 1 - q[3] : q[3], q[0], q[1], q[2]]; hist.push([++n].concat(q)); show(); };
          U.chips(ui.chips, [{ k: '0', label: '环形' }, { k: '1', label: '扭环形' }], k => { tw = k === '1'; reset(); }, '0');
          SD.stepper(ui.row, step, reset, '来一个时钟 ▶');
          reset();
        } }
    ],
    derive: [
      ['① 同步加法计数器的翻转条件：', '二进制加 1 时，某一位翻转当且仅当它下面所有位都是 1：<span class="f">T_i = Q_0·Q_1·…·Q_{i−1}</span>'],
      ['② 异步计数器的速度限制：', 'n 级依次翻转，读数稳定要 n·t_{pd}。时钟周期必须大于它再加上读数电路的时间。取 t_{pd} = 10 ns：4 位要 40 ns，时钟最高约 25 MHz；16 位要 160 ns，只剩约 6 MHz。同步计数器的各级不用排队，位数多了主要是译码门变复杂。'],
      ['③ 清零法与置数法：', '异步清零不需要时钟，在状态 M 出现时立即清零，所以稳定循环是 0 … M−1，M 是过渡态；同步置数要等时钟沿，所以在状态 M−1 处译码。清零法还有一个隐患：只要有一位先被清掉，译码门就松开，清零脉冲可能短到让慢的那几位来不及清。置数信号在整个时钟周期里都稳定，没有这个问题。'],
      ['④ 级联：', '两片 4 位计数器用进位端 RCO 控制高位片的计数使能，时钟仍然公用，得到 8 位同步计数器（模 256）。'],
      ['⑤ 分频：', 'M 进制计数器的最高位或进位输出每 M 个时钟出现一个周期：<span class="f">f_{out} = f_{in} / M</span>占空比不一定是 50 %。'],
      ['⑥ 一拍为什么只走一格：', '时钟沿到来时前级和后级同时采样，而前级的 Q 要过 t_{cq} 才改。只要新值到得比后级的保持时间晚，后级拿到的一定是旧值：<span class="f">t_{cq,min} ≥ t_h + t_{skew}</span>例如 t_{cq,min} = 2 ns、t_h = 0.5 ns，后级时钟最多可以晚 1.5 ns。晚得更多，数据就可能一拍走两格。']
    ],
    ex: [
      { t: '用 74HC161 做十二进制', stem: '用一片 74HC161 和门电路构成十二进制计数器，分别给出清零法和置数法（装入 0）的接法。',
        fig: el => { SD.table(el, ['方法', '译码的状态', '二进制', '接哪些输出'], [['异步清零', '12', '1100', 'Q_3、Q_2 → 与非门 → !{CR}'], ['同步置数', '11', '1011', 'Q_3、Q_1、Q_0 → 与非门 → !{LD}']]); },
        sol: ['清零法：!{CR} = !{Q_3·Q_2}。计数到 1100 时立即清零，状态 0 … 11 共 12 个。', '置数法：D_3 D_2 D_1 D_0 = 0000，!{LD} = !{Q_3·Q_1·Q_0}。到 1011 时，下一个时钟沿装入 0。', '检验：两种方法稳定状态都是 0 到 11。清零法里 1100 会短暂出现；需要干净输出时用置数法。'] }
    ],
    mis: [['移位寄存器里数据会在一拍内从头流到尾', ['所有触发器在同一沿取的是前级的旧值，一拍只走一格。', '口令响一次只传一下。']],
      ['异步清零法的计数状态包括那个译码的数', ['译码状态只存在极短时间，不算一个稳定状态。', '闪一下的不算数。'], 'hard'],
      ['分频器输出一定是方波', ['只有按 2 的幂分频或专门设计时占空比才是 50 %。', '亮和灭不一定一样长。'], 'hard'],
      ['用计数器的输出直接当别处的时钟没问题', ['组合译码可能有毛刺。正确做法是全系统一个时钟，用译码结果做使能。', '别拿半路的信号当口令。']]],
    flow: [['装入', '寄存器同时锁存', '一起记'], ['移位', 'D_i = Q_{i−1}', '传球'], ['计数', '翻转条件决定同步或异步', '一拍加一'], ['改模与分频', '清零、置数、级联', '数到 M 回头']],
    refs: {
      cn: '"数字电子技术基础"的时序逻辑电路：寄存器、移位寄存器、同步与异步计数器、任意进制计数器的构成（清零法、置数法）。',
      de: '"Digitaltechnik" 的 Register und Zähler：Schieberegister, asynchrone und synchrone Zähler, Modulo-n-Zähler, Frequenzteiler。',
      en: '"Digital Design" 的 registers and counters：shift registers, ripple and synchronous counters, modulo-N counters, ring and Johnson counters。',
      diff: '74 系列器件号通用。德国教材常用 DIN 方框符号描述计数器和寄存器，和数据手册里的逻辑图画法不同，内容一致。'
    },
    key: [['所有位用同一个时钟沿更新', 'w0'], ['异步计数器有过渡值', 'm3'], ['做 M 进制：清零法数到 M 立刻清，置数法数到 M−1 等下一拍', 'w2']],
    sum: '寄存器同时锁存多位；移位寄存器做串并转换；同步计数器同时翻转，异步逐级传递；清零或置数得到任意进制，计数器同时是分频器。',
    sumS: '一排触发器：能一起记，能依次传，能一下一下数。',
    cheat: [['D_i = Q_{i−1}', '移位'], ['T_i = Q_0·…·Q_{i−1}', '同步加法'], ['异步清零：译 M', '同步置数：译 M−1'], ['74161：!{CR} 异步、!{LD} 同步', '74163 两者都同步'], ['f_{out} = f_{in} / M', '分频'], ['环形 n 个状态，扭环形 2n 个', '']],
    quiz: [
      { q: '8 位移位寄存器串行装满需要几个时钟？', o: ['1', '8', '16'], a: 1, why: '每拍进一位。' },
      { q: '4 位异步计数器每级延迟 10 ns，最坏情况读数稳定需要：', o: ['10 ns', '40 ns', '160 ns'], a: 1, why: '4 × 10 ns。' },
      { q: '100 kHz 时钟经十进制计数器后的频率是：', o: ['1 kHz', '10 kHz', '50 kHz'], a: 1, why: '除以 10。' },
      { q: '74161 用同步置数（装入 0）做七进制，应在计数值为几时置数有效？', o: ['6', '7', '8'], a: 0, why: '下一拍装 0。', hard: true }
    ]
  });
})();
