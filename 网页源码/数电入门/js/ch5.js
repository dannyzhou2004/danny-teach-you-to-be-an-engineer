/* 第 5 章：组合逻辑电路。引入问题：逻辑上恒为 1 的输出，为什么示波器上冒出一个尖刺。 */
(function () {
  Gloss.add([
    [['组合逻辑'], '输出只取决于当前输入、没有记忆的电路。', 'Schaltnetz (kombinatorische Logik)', 'combinational logic', 5],
    [['译码器'], '把 n 位二进制码翻成 2^n 条线中的一条有效。', 'Decoder (Dekodierer)', 'decoder', 5],
    [['优先编码器'], '多个输入同时有效时，只给出优先级最高那个的编号。', 'Prioritätsencoder', 'priority encoder', 5],
    [['数据选择器', '多路选择器'], '按地址从几路数据里挑一路送到输出。', 'Multiplexer', 'multiplexer (MUX)', 5],
    [['全加器'], '把两个一位数和低位进位相加，给出本位和与进位。', 'Volladdierer', 'full adder', 5],
    [['超前进位'], '不等低位算完，直接由输入同时算出各位进位。', 'Carry-Look-Ahead (Parallelübertrag)', 'carry lookahead', 5],
    [['比较器'], '判断两个二进制数谁大或是否相等的电路。', 'Komparator', 'magnitude comparator', 5],
    [['竞争冒险'], '同一个信号经不同路径到达时间不同，使输出出现短暂的错误脉冲。', 'Hazard', 'hazard (glitch)', 5]
  ]);
  (window.SOFTSTAT = window.SOFTSTAT || {}).ch5 = { '被选中的输出': '亮起的那一路', '函数值': '灯亮不亮', '选中的数据端': '接通的是哪根水管', '输出 Y': '出水', '本位和': '这一位留下的水', '进位': '交给上一位的那一桶', '结果（无符号）': '当个数读的结果', '结果（补码）': '当可正可负的数读', '进位输出': '有没有多出一桶', '有符号溢出': '有没有冲出范围', '毛刺个数': '灯闪了几下', '串行进位延迟': '一个传一个要多久', '超前进位延迟': '同时喊话要多久' };
  const bit = (v, i) => v >> i & 1;

  /* ---------- 3D：四个全加器排成一排，进位像接力一样往高位传 ---------- */
  M3D.story('adder', {
    title: '进位是一位一位传过去的',
    wide: 1.4, cam: { target: [0, 0.1, 0], r: 15.5, th: 0, ph: 0.22 },
    steps: [
      { t: '一个全加器', q: '一位加法需要几个输入、几个输出？',
        hard: '<p>每一位要加三个数：A_i、B_i 和低位来的进位 C_i。给出两个输出：本位和 S_i = A_i ⊕ B_i ⊕ C_i，进位 C_{i+1} = A_i·B_i + C_i·(A_i ⊕ B_i)。这就是<b>全加器</b>。</p>',
        soft: '<p>每一格收三样东西：两个加数的这一位，还有右边传来的"进一"。它留下一个结果，再决定要不要往左边传一个"进一"。</p>',
        k: '全加器：三进二出。', yt: '全加器', y: { w: '加法是所有运算的地基。', d: '把一位加法做成标准积木，接几块就是几位。', u: '日常：计算器。工厂：PLC 里的计数和累加指令。' } },
      { t: '接成四位', q: '0011 + 0001，进位要走多远？',
        hard: '<p>把四个全加器首尾相接：低位的进位输出接高位的进位输入。0011 + 0001 时，第 0 位产生进位，第 1 位接着把它传下去，最后在第 2 位停住：结果 0100。</p>',
        soft: '<p>四个格子排成一排。最右边先进一，左边那格收到后又进一，像多米诺骨牌一张推一张。</p>',
        k: '串行进位：高位必须等低位。' },
      { t: '最坏情况：传到底', q: '什么样的加数让进位走得最远？',
        g: { q: '1111 + 0001 时，最高位的结果什么时候才可靠？', o: ['输入一到立刻可靠', '进位依次经过前面各级以后', '永远不可靠'], a: 1, why: '每一级都要等上一级的进位，级数越多等得越久。' },
        hard: '<p>1111 + 0001：进位要穿过全部 4 级。在那之前，高位输出的是按"没有进位"算出的<b>中间错误值</b>。n 位串行进位加法器的延迟正比于 n。</p>',
        soft: '<p>一排骨牌全要倒完，最左边那格才知道结果。在那之前它显示的是错的。</p>',
        k: '位数越多，串行进位越慢。', mis: '"加法器是组合电路，所以结果瞬间就对。" 每级门都有延迟，结果要等进位走完才对。' },
      { t: '减法：取反再加 1', q: '不另做减法器，怎么算 A − B？',
        hard: '<p>A − B = A + !{B} + 1。把 B 的每一位经异或门按控制位 M 取反，同时让 M 做最低位进位。M = 0 加，M = 1 减。图中 0110 − 0011：加的是 1100 和进位 1，结果 0011。</p>',
        soft: '<p>减法不用新机器：把第二个数每一位翻过来，再在最右边多塞一个 1，照样相加。</p>',
        k: '一套加法器加四个异或门，就能加也能减。' },
      { t: '超前进位：同时算', q: '能不能不等前一级？',
        hard: '<p>定义生成 G_i = A_i·B_i（这一位自己就进位）和传递 P_i = A_i ⊕ B_i（收到进位就往上传）。C_1 = G_0 + P_0·C_0，C_2 = G_1 + P_1·G_0 + P_1·P_0·C_0 …… 每个进位都只由输入直接算出，<b>两级门</b>即得。代价是位数越多，门越宽越多。</p>',
        soft: '<p>不再一个传一个。旁边加一个"总指挥"，一眼看完所有数字，同时告诉每一格要不要进一。</p>',
        k: '用更多的门换时间。', ks: '多花零件，换来快。' }
    ],
    build(W) {
      const T = W.T, G = new T.Group(); W.add(G);
      const X = i => (1.5 - i) * 2.7;                                     /* i = 位号，高位在左 */
      const box = [0, 1, 2, 3].map(i => { const m = new T.Mesh(new T.BoxGeometry(1.7, 1.3, 0.9), W.mat(0x5a6478)); m.position.set(X(i), 0, 0); G.add(m); return m; });
      const ball = (x, y, r) => { const m = new T.Mesh(new T.SphereGeometry(r || 0.27, 20, 14), new T.MeshBasicMaterial({ color: 0x333a55 })); m.position.set(x, y, 0.1); G.add(m); return m; };
      const inA = [0, 1, 2, 3].map(i => ball(X(i) - 0.45, 1.6)), inB = [0, 1, 2, 3].map(i => ball(X(i) + 0.45, 1.6)), out = [0, 1, 2, 3].map(i => ball(X(i), -1.65, 0.34)), c4 = ball(X(3) - 1.55, 0, 0.3);
      for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.BoxGeometry(1.0, 0.1, 0.1), W.mat(0x8b97b5)); m.position.set(X(i) - 1.35, 0, 0); G.add(m); }
      const run = ball(0, 0, 0.22); run.material.color.setHex(0xffd166);
      const boss = new T.Mesh(new T.BoxGeometry(9.6, 0.7, 0.6), W.mat(0x7a5ad0)); boss.position.set(0, -3.0, 0); G.add(boss);
      const CASE = [[1, 1, 0], [3, 1, 0], [15, 1, 0], [6, 3, 1], [15, 1, 0]];
      let step = 0, t = 0;
      return {
        step(i) { step = i; t = 0; },
        update(dt) {
          t += dt;
          const [a, bRaw, sub] = CASE[step], b = sub ? bRaw ^ 15 : bRaw;
          const c = [sub]; for (let i = 0; i < 4; i++) c.push((bit(a, i) & bit(b, i)) | (c[i] & (bit(a, i) ^ bit(b, i))));
          const n = step === 0 ? 1 : 4, T0 = 0.9, period = T0 * 7;
          /* 暂停着切到这一步：直接显示进位走完后的结果 */
          const arrived = dt === 0 && t === 0 ? 4 : step === 4 ? (t % 4 > 1 ? 4 : 0) : Math.min(4, Math.floor((t % period) / T0));       /* 已经有多少级的进位到位 */
          const seen = i => i === 0 || i <= arrived ? c[i] : 0;
          const on = 0xffd166, off = 0x333a55;
          for (let i = 0; i < 4; i++) {
            const show = i < n;
            [box[i], inA[i], inB[i], out[i]].forEach(m => m.visible = show);
            if (!show) { ['a', 'b', 's', 'f'].forEach(k => { const l = W.labels[k + i]; if (l) l.on = false; }); continue; }
            inA[i].material.color.setHex(bit(a, i) ? on : off); inB[i].material.color.setHex(bit(b, i) ? on : off);
            const s = bit(a, i) ^ bit(b, i) ^ seen(i);
            out[i].material.color.setHex(s ? 0xff5a4a : off);
            W.label('f' + i, 'FA' + i, [X(i), 0, 0.6], 'dim');
            W.label('a' + i, 'A_' + i + '=' + bit(a, i), [X(i) - 0.55, 2.15, 0], bit(a, i) ? 'volt' : 'dim');
            W.label('b' + i, (sub ? '!{B}_{' + i + '}' : 'B_' + i) + '=' + bit(b, i), [X(i) + 0.62, 2.15, 0], bit(b, i) ? 'volt' : 'dim');
            W.label('s' + i, 'S_' + i + '=' + s, [X(i), -2.25, 0], s ? 'red' : 'dim');
            [W.labels['a' + i], W.labels['b' + i], W.labels['s' + i], W.labels['f' + i]].forEach(l => { if (l) l.on = true; });
          }
          boss.visible = step === 4; W.label('boss', { h: '超前进位单元', s: '总指挥' }, [0, -3.0, 0.5], 'cur'); if (W.labels.boss) W.labels.boss.on = step === 4;
          c4.visible = n === 4; c4.material.color.setHex(seen(4) ? on : off);
          W.label('c4', 'C_4=' + seen(4), [X(3) - 1.55, -0.65, 0], seen(4) ? 'volt' : 'dim'); if (W.labels.c4) W.labels.c4.on = n === 4;
          run.visible = step >= 1 && step <= 3 && arrived < 4 && c[arrived + 1] === 1;
          const to = arrived < 3 ? X(arrived + 1) : X(3) - 1.55;      /* 最后一段停在 C_4 灯上 */
          if (run.visible) run.position.set(X(arrived) + (to - X(arrived)) * ((t % T0) / T0), 0, 0.7);
          const reach = c.reduce((h, v, i) => v && i >= 1 && i <= arrived ? i : h, 0);   /* 实际出现的最高进位 */
          const res = [0, 1, 2, 3].reduce((s, i) => s | ((bit(a, i) ^ bit(b, i) ^ seen(i)) << i), 0);
          if (step === 0) W.hud(M3D.rows([['A_0 + B_0 + C_0', bit(a, 0) + ' + ' + bit(b, 0) + ' + ' + sub], ['S_0', String(bit(a, 0) ^ bit(b, 0) ^ sub)], ['C_1', String(c[1])]]));
          else W.hud(M3D.rows([[sub ? 'A − B' : 'A + B', SD.bin(a, 4) + (sub ? ' − ' : ' + ') + SD.bin(bRaw, 4)], ['现在的输出', SD.bin(res, 4)], ['进位到了第几级', String(reach)]]));
        },
        skin() { }
      };
    }
  });

  /* ---------- 交互块用到的画图小工具 ---------- */
  const FUN = { maj: { n: '多数表决', m: [3, 5, 6, 7] }, odd: { n: '奇数个 1', m: [1, 2, 4, 7] }, f: { n: 'Σm(0,2,6,7)', m: [0, 2, 6, 7] } };

  Course.chapter({
    id: 'ch5', n: 5, lite: true, t: '组合逻辑电路', nav: '组合逻辑', de: 'Schaltnetze', s: '译码、选择、加法，还有毛刺', pre: ['ch3'],
    h: '常用积木：译码器、选择器、加法器，以及它们的毛刺',
    hs: '会算加法的积木，也会闪一下',
    lede: ['输出只取决于当前输入的电路叫组合逻辑。实际设计时很少从零搭门，而是用几类现成积木：译码器、编码器、数据选择器、加法器、比较器。本章讲它们各做什么、怎样用它们实现任意函数，以及门的延迟带来的副作用：竞争冒险。', '这一章记两件事：加法要一位一位往前送进位；门干活要花时间，所以灯有时会闪一下。'],
    open: {
      q: ['电路 Y = A·B + !{A}·C，让 B = C = 1。按逻辑代数，Y = A + !{A} 恒等于 1。可是每当 A 从 1 变到 0，示波器上总能看到 Y 掉下去一个尖刺。为什么？', '一盏灯有两条路供电：开关 A 开着走一条，关着走另一条，按道理灯一直亮。可是每次把 A 关掉，示波器上灯的电压都会掉下去一个尖刺。为什么？'],
      o: ['示波器探头接触不良', '两条路径经过的门数不同，信号不是同时到', '逻辑代数在高速下不成立'], a: 1,
      ans: ['两条路径经过的门数不同。A 变 0 时，A·B 这一路立刻变 0，!{A}·C 那一路要先经过一个非门才变 1，中间有几纳秒两路都是 0，输出就掉下去一下。这叫<b>静态 1 冒险</b>。补上冗余项 B·C（卡诺图上把两个相邻却不重叠的圈桥接起来），尖刺就消失。', '两条路快慢不一样。旧的一路已经撒手，新的一路要晚几纳秒才接上，灯就暗了一下。多接一条和 A 无关的备用路，灯就不闪了。'],
      can: ['怎样用一片译码器或数据选择器实现任意逻辑函数。', '加法器为什么位数越多越慢，有什么办法加快。', '毛刺什么时候出现，怎样消除。']
    },
    kp: ['组合电路分析与设计', '编码器与译码器', '数据选择器', '加法器', '比较器', '竞争冒险'],
    link: [['《LE-EA》：死区时间也是为了避开两条路径"抢跑"', '../电力电子与电气传动入门/index.html']],
    story: 'adder',
    intu: {
      p: [['<b>分析</b>组合电路：从输入到输出逐级写表达式，化简，列真值表。<b>设计</b>反过来：定义输入输出，列真值表，化简，选器件实现。只要没有反馈回路，输出就只是当前输入的函数。', '这些电路没有记性：现在给什么，就输出什么，之前按过什么一概不记。'],
        ['中规模器件本身就是"现成的最小项"。译码器给出全部最小项，外接一个门就能组合出任意函数；数据选择器是一张可以填写的真值表。', '译码器、选择器、加法器都是现成芯片，一片顶一大堆门。具体怎么接，硬核里有。']],
      why3: ['中规模器件', ['每个函数都从门搭起，连线多、易错。', '零件太多接不过来。'], ['用一两片标准芯片实现常见功能。', '一个现成零件顶一大堆门。'], ['遥控器按键扫描、数码管显示。', 'PLC 的地址选通、ADC 前端的多路开关。']]
    },
    eq: [
      ['S = A ⊕ B ⊕ C_i', '全加器的本位和'],
      ['C_o = A·B + C_i·(A ⊕ B)', '全加器的进位'],
      ['G_i = A_i·B_i，P_i = A_i ⊕ B_i', '生成与传递信号'],
      ['C_{i+1} = G_i + P_i·C_i', '进位递推式；超前进位就是把它展开'],
      ['A − B = A + !{B} + 1', '补码减法'],
      ['Y = Σ m_i·D_i', '数据选择器：地址选中哪个最小项，就输出哪个 D_i'],
      ['A·B + !{A}·C = A·B + !{A}·C + B·C', '冗余项：值不变，但能消除冒险']
    ],
    ana: { p: ['组合电路 = 没有水箱的水管网：阀门一变，出水立刻跟着变（只差水流过去的时间）。'], rows: [['进位', '满了就往左边桶里倒一勺'], ['冒险', '换手的瞬间两手都没抓住']] },
    w: [
      { title: '译码器 + 与非门 = 任意函数', only: 'hard', ui: 'chips / sch / stats / take',
        how: ['3 线–8 线译码器（如 74HC138）输出低有效：输入 ABC 对应的那条 !{Y_i} 为 0。把函数里的最小项对应输出接进一个与非门，就得到这个函数。点 A、B、C。', '三个开关组成一个号码，对应的那一路亮起（低水位）。把想要的几路收进一个门。'],
        ana: '每个号码都有专属的一根线，想在哪几个号码亮灯，就把哪几根收起来。',
        guess: { q: '译码器输出低有效，要把几个最小项"或"起来，应接什么门？', o: ['或门', '与非门', '或非门'], a: 1, why: '任何一个输入为 0，与非门就输出 1：这正是对低有效信号做"或"。' },
        try: [['选"奇数个 1"，逐个拨输入。', '接的是 Y_1、Y_2、Y_4、Y_7，灯在 1 的个数为奇数时亮：这就是全加器的和。'], ['换成"多数表决"。', '连线换成 Y_3、Y_5、Y_6、Y_7，这是全加器的进位。']],
        why3: ['译码器实现函数', ['同一组输入要产生好几个函数时，逐个化简很麻烦。', '一次要做好几盏灯。'], ['一片译码器共享最小项，每个函数只多一个门。', '号码翻译一次，大家都用。'], ['楼层指示灯。', '存储器和外设的片选译码（第 10 章）。']],
        init(ui) {
          let f = 'odd', S = null;
          U.chips(ui.chips, Object.keys(FUN).map(k => ({ k, label: FUN[k].n })), k => { f = k; make(); }, f);
          const dec = i => { const n = (i.A === 1 ? 4 : 0) + (i.B === 1 ? 2 : 0) + (i.C === 1 ? 1 : 0), o = {}; for (let k = 0; k < 8; k++) o['Y' + k] = k === n ? 0 : 1; return o; };
          function make() {
            const old = S ? ['A', 'B', 'C'].map(k => S.q(k)) : [0, 0, 1];
            ui.sch.innerHTML = '';
            const m = FUN[f].m;
            const wires = [[[3, 2], [8, 2]], [[3, 4], [8, 4]], [[3, 6], [8, 6]]];
            m.forEach((k, i) => wires.push([[14, 2 + k], [15 + i * 0.6, 2 + k], [15 + i * 0.6, [3.5, 4.5, 5.5, 6.5][i]], [18, [3.5, 4.5, 5.5, 6.5][i]]]));
            wires.push([[23, 5], [24, 5]]);
            S = Sch(ui.sch, { w: 28, h: 12, alt: '3-8 译码器加与非门', wires,
              parts: ['A', 'B', 'C'].map((n, i) => ({ id: n, k: 'IN', at: [3, 2 + 2 * i], l: n, v: old[i] })).concat([
                { id: 'd', k: 'BOX', at: [9, 1], w: 4, name: '译码器', l: ['A', '', 'B', '', 'C'], r: [...Array(8)].map((_, k) => '~Y' + k), f: i => dec(i) },
                { id: 'g', k: 'NAND', at: [18, 5], n: 4 }, { id: 'Y', k: 'OUT', at: [24, 5], l: 'Y' }]) });
            S.on = stats; stats();
          }
          function stats() {
            const n = S.q('A') * 4 + S.q('B') * 2 + S.q('C'), y = S.q('Y');
            U.stats(ui.stats, [{ l: '被选中的输出', v: 'Y' + n, cls: 'hot' }, { l: '函数值', v: String(y), cls: y ? 'ok' : '' }]);
            ui.take.innerHTML = KIT.sub($t`接进与非门的是 ${SD.list(FUN[f].m.map(k => 'Y_' + k))}，即 Y = Σm(${FUN[f].m.join(', ')})。`);
          }
          make();
        } },
      { title: '4 选 1 实现三变量函数', only: 'hard', ui: 'chips / sch / tbl / stats',
        how: ['地址用 A、B，四个数据端按第三个变量 C 来接：只可能是 0、1、C、!{C} 四种。表里每两行对应一个数据端。', '两个开关决定接通哪根水管，每根水管里放什么由第三个开关决定。'],
        ana: '把 8 行真值表两两分组，每组只问一句：结果跟 C 是什么关系。',
        guess: { q: '用数据选择器实现 n 变量函数，最少需要几路选一？', o: ['2^n 路', '2^(n−1) 路', 'n 路'], a: 1, why: '留一个变量接到数据端，地址只需 n − 1 位。' },
        try: [['选"多数表决"。', 'D_0 = 0，D_1 = C，D_2 = C，D_3 = 1。'], ['选"奇数个 1"。', 'D 端交替是 C 和 !{C}。']],
        why3: ['数据选择器', ['想改函数时不想重新布线。', '换功能别换线。'], ['数据端就是一张可配置的查找表。', '填表就能实现任意函数。'], ['电视的输入源切换。', 'FPGA 里的查找表就是这个思路（第 11 章）。']],
        init(ui) {
          let f = 'maj', S = null;
          U.chips(ui.chips, Object.keys(FUN).map(k => ({ k, label: FUN[k].n })), k => { f = k; make(); }, f);
          const kind = i => { const y0 = FUN[f].m.includes(2 * i) ? 1 : 0, y1 = FUN[f].m.includes(2 * i + 1) ? 1 : 0; return y0 === y1 ? String(y0) : y1 ? 'C' : '!{C}'; };
          const T = SD.table(ui.tbl, ['A', 'B', 'C', 'Y', '数据端'], []);
          function make() {
            const old = S ? ['A', 'B', 'C'].map(k => S.q(k)) : [0, 1, 1];
            ui.sch.innerHTML = '';
            /* C 的干线在 x = 5，!{C} 的干线在 x = 12；数据端从上到下间隔 3 格，给常量符号留位置 */
            const wires = [[[3, 19], [19, 19], [19, 16]], [[3, 21], [22, 21], [22, 16]], [[25, 6], [27, 6]]], parts = [];
            let needNot = false;
            [0, 1, 2, 3].forEach(i => {
              const k = kind(i), y = 3 + 3 * i;
              if (k === '0' || k === '1') { parts.push({ id: 'c' + i, k: k === '1' ? 'HI' : 'LO', at: [14, y] }); wires.push([[14, y], [15, y]]); }
              else if (k === 'C') wires.push([[3, 17], [5, 17], [5, y], [15, y]]);
              else { needNot = true; wires.push([[11, 15], [12, 15], [12, y], [15, y]]); }
            });
            if (needNot) { parts.push({ id: 'inv', k: 'NOT', at: [6, 15] }); wires.push([[3, 17], [5, 17], [5, 15], [6, 15]]); }
            S = Sch(ui.sch, { w: 30, h: 23, alt: '4 选 1 数据选择器', wires,
              parts: parts.concat([{ id: 'C', k: 'IN', at: [3, 17], l: 'C', v: old[2] }, { id: 'A', k: 'IN', at: [3, 19], l: 'A', v: old[0] }, { id: 'B', k: 'IN', at: [3, 21], l: 'B', v: old[1] },
                { id: 'm', k: 'BOX', at: [16, 0], w: 8, ps: 3, mid: 'MUX', l: ['D0', 'D1', 'D2', 'D3'], r: ['', 'Y'], b: ['A1', 'A0'], f: i => ({ Y: [i.D0, i.D1, i.D2, i.D3][(i.A1 === 1 ? 2 : 0) + (i.A0 === 1 ? 1 : 0)] }) },
                { id: 'Y', k: 'OUT', at: [27, 6], l: 'Y' }]) });
            T.set([...Array(8)].map((_, i) => [i >> 2 & 1, i >> 1 & 1, i & 1, FUN[f].m.includes(i) ? 1 : 0, i % 2 ? '' : 'D_' + (i >> 1) + ' = ' + kind(i >> 1)]));
            S.on = stats; stats();
          }
          function stats() {
            const a = S.q('A') * 2 + S.q('B'), y = S.q('Y');
            T.hl(a * 2 + S.q('C'));
            U.stats(ui.stats, [{ l: '选中的数据端', v: KIT.sub('D_' + a + ' = ' + kind(a)) }, { l: '输出 Y', v: String(y), cls: 'hot' }]);
          }
          make();
        } },
      { title: '全加器：用门搭一位加法', only: 'hard', ui: 'sch / stats / take',
        how: ['两个异或门算和，两个与门加一个或门算进位。点三个输入。', '三个开关是两个加数位和右边来的进一。看两盏灯。'],
        ana: '三个里面有奇数个 1，这一位留 1；有两个以上 1，就往上进一。',
        guess: { q: '三个输入都是 1 时，和与进位是？', o: ['S=0, C=1', 'S=1, C=1', 'S=1, C=0'], a: 1, why: '1+1+1 = 3 = 二进制 11。' },
        try: [['依次试 8 种输入。', 'S 在 1 的个数为奇数时亮；进位在至少两个 1 时亮。']],
        why3: ['全加器', ['多位加法需要一个能接进位的单元。', '要能接住右边传来的进一。'], ['级联即得任意位数。', '接几个就能加几位。'], ['算盘的每一档。', '单片机 ALU 的核心就是一串加法器。']],
        init(ui) {
          const S = Sch(ui.sch, { w: 32, h: 13, alt: '全加器', wires: [[[3, 1], [8, 1]], [[3, 3], [8, 3]], [[13, 2], [16, 2]], [[3, 5], [15, 5], [15, 4], [16, 4]], [[5, 1], [5, 10], [8, 10]], [[6, 3], [6, 12], [8, 12]], [[14, 2], [14, 7], [16, 7]], [[15, 5], [15, 9], [16, 9]], [[21, 8], [22, 8], [22, 9], [23, 9]], [[13, 11], [23, 11]], [[21, 3], [24, 3]], [[28, 10], [29, 10]]],
            parts: [{ id: 'A', k: 'IN', at: [3, 1], l: 'A', v: 1 }, { id: 'B', k: 'IN', at: [3, 3], l: 'B', v: 0 }, { id: 'Ci', k: 'IN', at: [3, 5], l: 'C_i', v: 1 },
              { id: 'x1', k: 'XOR', at: [8, 2] }, { id: 'x2', k: 'XOR', at: [16, 3] }, { id: 'a1', k: 'AND', at: [8, 11] }, { id: 'a2', k: 'AND', at: [16, 8] }, { id: 'o', k: 'OR', at: [23, 10] },
              { id: 'S', k: 'OUT', at: [24, 3], l: 'S' }, { id: 'Co', k: 'OUT', at: [29, 10], l: 'C_o' }] });
          function go() {
            U.stats(ui.stats, [{ l: '本位和 S', v: String(S.q('S')), cls: 'hot' }, { l: '进位 C_o', v: String(S.q('Co')), cls: 'hot' }]);
            ui.take.innerHTML = $t`${S.q('A')} + ${S.q('B')} + ${S.q('Ci')} = ${S.q('Co')}${S.q('S')}（二进制）。`;
          }
          S.on = go; go();
        } },
      { title: '拨一拨看进位链', lite: { ctl: ['b'], stat: ['结果（无符号）', '进位'], hide: ['chips'] }, ui: 'chips / ctls / tbl / stats',
        how: ['选加法或减法，拖两个数。表格从右往左列出每一位的进位。减法时 B 逐位取反，最低进位置 1。', '拖滑块 B，看表里最上面的“进位”行：这一位加满了，就往左边送一个 1。另一个数固定是 5（0101）。'],
        ana: '和竖式加法完全一样，只是每位只有 0 和 1。',
        guess: { q: '4 位补码下 0101 + 0100 的结果按补码读是多少？', o: ['+9', '−7', '+1'], a: 1, why: '1001 按补码读是 −7：两个正数相加超过 +7，发生溢出。' },
        try: [['A = 5，B = 4，加法。', '结果 1001，有符号溢出。'], ['A = 3，B = 5，减法。', '结果 1110，即 −2；进位输出为 0 表示发生了借位。']],
        why3: ['加减器', ['加和减分两套硬件太浪费。', '一套机器干两件事。'], ['一个控制位切换加与减。', '拨一下开关就从加变减。'], ['计算器的 + 和 − 键。', 'ALU 的运算选择（第 14 章）。']],
        init(ui) {
          let sub = 0;
          ui.el.querySelector('.pg').classList.add('hard');      /* 软核不讲补码，这道先猜只给硬核 */
          U.chips(ui.chips, [{ k: '0', label: 'A + B' }, { k: '1', label: 'A − B' }], k => { sub = +k; go(); }, '0');
          const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: 'A', min: 0, max: 15, step: 1, v: 5, fmt: v => v + ' = ' + SD.bin(v, 4) }, { k: 'b', label: 'B', min: 0, max: 15, step: 1, v: 3, fmt: v => v + ' = ' + SD.bin(v, 4) }], () => go());
          function go() {
            const a = st.a, b = sub ? st.b ^ 15 : st.b, c = [sub];
            for (let i = 0; i < 4; i++) c.push((bit(a, i) & bit(b, i)) | (c[i] & (bit(a, i) ^ bit(b, i))));
            const r = (a + b + sub) & 15, ov = c[4] ^ c[3];
            const T = SD.bitTable(ui.tbl, { head: ['C_4', 'b_3', 'b_2', 'b_1', 'b_0'], rows: [{ l: '进位', b: [c[4], c[3], c[2], c[1], c[0]] }, { l: 'A', b: ' ' + SD.bin(a, 4) }, { l: sub ? '!{B}' : 'B', b: ' ' + SD.bin(b, 4) }, { l: '和', b: ' ' + SD.bin(r, 4) }] });
            T.hl([3], [1, 2, 3, 4]);
            U.stats(ui.stats, [{ l: '结果（无符号）', v: String(r) }, { l: '结果（补码）', v: String(SD.signed(r, 4)).replace('-', '−'), cls: 'hot' }, { l: '进位输出 C_4', k: '进位输出', v: String(c[4]) }, { l: '有符号溢出', v: ov ? $t('溢出') : $t('没有'), cls: ov ? 'hot' : 'ok' }]);
          }
          go();
        } },
      { title: '冒险：换手的一瞬间，灯会闪', only: 'soft', ui: 'row / plot / stats / take',
        how: '灯由两条路供电：A 开着走上面那条，A 关着走下面那条，按理说灯一直亮。扳一下开关 A，用慢动作看换手的那一瞬间。',
        ana: '接力换人：前一个先松手，后一个还没接住。',
        guess: { q: '现在 A 是开着的。把它关掉，灯会怎样？', o: ['一直亮着', '灭一小下，再亮', '从此灭掉'], a: 1, why: '旧的那条路先松手了。新的那条路要多过一道关，晚到一步。' },
        try: [['扳一下，让 A 从开变关。', '灯灭了一小下，马上又亮。'], ['再扳回来。', '这次不闪：新路先接上，旧路后松手。']],
        why3: ['冒险', '两条路有快有慢，换手时可能出现空档。', '知道灯为什么会无缘无故闪一下。', ['两个人换手扶梯子，一个先松手，梯子就晃一下。', '电路里闪的这一下，可能让后面的计数器多数一次。']],
        init(ui, api) {
          const N = 12, K = 4;               /* 第 K 格扳开关 */
          let a = 1, t = N, Y = [], flipped = false;
          ui.row.classList.add('chips'); ui.row.innerHTML = `<button type="button">${$t('扳一下开关 A')}</button>`;
          const W = SD.wave(ui.plot, [{ k: 'A', l: '开关 A' }, { k: 'p', l: '上面那条路' }, { k: 'q', l: '下面那条路' }, { k: 'Y', l: '灯', c: 'red' }], {}, N);
          let shown = -1;
          function draw() {
            const k = Math.floor(t); if (k === shown) return; shown = k;
            W.show(k);
            const dip = Y.includes(0);
            U.stats(ui.stats, [{ l: '灯', v: Y[k - 1] ? $t('亮') : $t('灭'), cls: Y[k - 1] ? 'ok' : 'hot' }]);
            ui.take.innerHTML = !flipped ? $t('现在 A 开着，灯走上面那条路。扳一下开关试试。') : k < N ? $t('慢动作进行中……') : dip ? $t('灯灭了一小下：旧路已经松手，新路还没接上。') : $t('灯一直亮着：新路先接上，旧路后松手。');
          }
          function set() {
            const A = [...Array(N)].map((_, i) => flipped && i < K ? 1 - a : a), d = (x, i) => x[Math.max(0, i - 1)];
            const nA = A.map((_, i) => 1 - d(A, i)), p = A.map((_, i) => d(A, i)), q = A.map((_, i) => d(nA, i));
            Y = A.map((_, i) => d(p, i) | d(q, i));
            W.set({ A, p, q, Y }); shown = -1; draw();
          }
          ui.row.addEventListener('click', e => { if (!e.target.closest('button')) return; a = 1 - a; flipped = true; t = App.reduced ? N : K; set(); });
          api.anim(dt => { if (t < N) { t = Math.min(N, t + dt * 2); draw(); } });
          set();
        } },
      { title: '冒险：把那个尖刺放大看', adv: true, ui: 'chips / plot / stats / take',
        how: ['Y = A·B + !{A}·C，B = C = 1。每个门按 1 格延迟仿真：非门晚一格，与门晚一格，或门晚一格。加上冗余项 B·C 后再看。', 'A 来回翻，看最下面那盏灯有没有闪。'],
        ana: '接力换人时出现空档；加一个一直扶着棒子的人，就没有空档了。',
        guess: { q: 'Y 在 A 从 0 变 1 时也会有尖刺吗？', o: ['会', '不会'], a: 1, why: 'A 变 1 时，A·B 这一路先接上（经过的门少），!{A}·C 晚一步松手，中间两路都是 1，输出一直是 1。' },
        try: [['不加冗余项。', 'A 每个下降沿之后，Y 都有一个 1 格宽的低脉冲。'], ['加上 B·C。', '尖刺消失，Y 恒为 1。']],
        why3: ['冒险', ['毛刺会被后面的触发器、计数器当成真信号。', '闪一下也可能让后面的电路数错。'], ['识别可能冒险的地方并消除。', '找到会闪的地方补好。'], ['老式路灯控制换档时闪一下。', '用组合电路输出直接做时钟或复位信号是现场常见的故障源；同步设计里在时钟沿采样即可避开。']],
        init(ui) {
          let red = false;
          U.chips(ui.chips, [{ k: '0', label: '原电路' }, { k: '1', label: '加冗余项 B·C' }], k => { red = k === '1'; go(); }, '0');
          const rows = [{ k: 'A' }, { k: 'nA', l: '!{A}' }, { k: 'p', l: 'A·B' }, { k: 'q', l: '!{A}·C' }, { k: 'r', l: 'B·C' }, { k: 'Y', c: 'red' }];
          const W = SD.wave(ui.plot, rows, {}, 24);
          function go() {
            const N = 24, A = [...Array(N)].map((_, i) => Math.floor((i + 4) / 6) % 2 ? 0 : 1), d = (x, i) => x[Math.max(0, i - 1)];
            const nA = A.map((_, i) => 1 - d(A, i)), p = A.map((_, i) => d(A, i)), q = A.map((_, i) => d(nA, i)), r = A.map(() => red ? 1 : 0);
            const Y = A.map((_, i) => d(p, i) | d(q, i) | d(r, i));
            W.set({ A, nA, p, q, r, Y }).show(N);
            let g = 0; for (let i = 1; i < N; i++) if (!Y[i] && Y[i - 1]) g++;
            U.stats(ui.stats, [{ l: '毛刺个数', v: String(g), cls: g ? 'hot' : 'ok' }]);
            ui.take.innerHTML = KIT.sub(red ? $t('冗余项 B·C 与 A 无关，在换手期间一直为 1，把输出撑住了。') : $t('!{A} 比 A 晚一格，A·B 已经变 0 时 !{A}·C 还没变 1。'));
          }
          go();
        } }
    ],
    derive: [
      ['① 全加器：', '和是三个输入里 1 的个数的奇偶，即异或；进位是"至少两个为 1"：<span class="f">C_o = A·B + A·C_i + B·C_i = A·B + C_i·(A ⊕ B)</span>'],
      ['② 超前进位展开：', '<span class="f">C_2 = G_1 + P_1·C_1 = G_1 + P_1·G_0 + P_1·P_0·C_0</span>右边只含输入，可用两级门实现。位数多时改成分组超前进位。'],
      ['③ 延迟比较（每级按两级门估）：', '串行进位 n 位约 2n 级门延迟；超前进位（4 位一组）约为固定的几级。32 位时差距在十倍量级。'],
      ['④ 一位比较器：', '<span class="f">A &gt; B：A·!{B}　A = B：!{A ⊕ B}　A &lt; B：!{A}·B</span>多位比较从最高位开始，高位相等才看下一位。'],
      ['⑤ 冒险的判据：', '某个变量 A 在其他变量取某组值时，表达式化成 A + !{A}（静态 1 冒险）或 A·!{A}（静态 0 冒险）。卡诺图上表现为两个圈相邻却不相交。'],
      ['⑥ 超前进位为什么不能一直展开：', '<span class="f">C_n = G_{n−1} + P_{n−1}·G_{n−2} + … + P_{n−1}·…·P_0·C_0</span>右边有 n + 1 个与项，最长的一项和最后那个或门都要 n + 1 个输入。4 位时是 5 输入，还做得出来；32 位时是 33 输入，实际的门做不了这么宽。所以按 4 位分组：组内展开，组与组之间用同样的办法再超前一次。'],
      ['⑦ 有符号溢出为什么看最高两位进位：', '4 位补码里最高位的权是 −8。低 3 位相加留下和 R_{低}、送出进位 C_3；最高位满足 a_3 + b_3 + C_3 = S_3 + 2·C_4。两式合起来（A、B、R 都按补码读）：<span class="f">A + B + C_0 = R + 16·(C_3 − C_4)</span>C_3 = C_4 时结果就是对的；两者不等时正好差 16，也就是绕了一圈。让 A、B、C_0 取遍全部 512 组，这条式子都成立。'],
      ['⑧ 冗余项为什么不改变逻辑：', '<span class="f">B·C = B·C·(A + !{A}) = A·B·C + !{A}·B·C</span>前一半本来就包含在 A·B 里，后一半包含在 !{A}·C 里，所以加不加它，8 种输入下的输出都一样。区别只在时间上：B·C 不含 A，A 翻转时它不动。不加它时，尖刺的宽度约等于两条路的延迟差，这里是一个非门的延迟（74HC 系列约为几纳秒到十几纳秒）。']
    ],
    ex: [
      { t: '用 74HC138 实现全加器', stem: '用一片 3 线–8 线译码器（输出低有效）和与非门实现全加器的和 S 与进位 C_o。',
        fig: el => { SD.table(el, ['输出', '最小项编号', '接法'], [['S', '1, 2, 4, 7', '4 输入与非门'], ['C_o', '3, 5, 6, 7', '4 输入与非门']]); },
        sol: ['A、B、C_i 接到译码器的三个地址端，使能端接成有效。', '列出 S 的最小项：Σm(1,2,4,7)；C_o：Σm(3,5,6,7)。', '译码器给出的是最小项的非，把四个输出接进与非门即得原函数。', '检验：A=1,B=1,C_i=1 时只有 !{Y_7} 为 0，两个与非门都输出 1，即 S=1、C_o=1。'] }
    ],
    mis: [['组合电路的输出一定干净', ['输入变化后的一小段时间内可能有多次跳变。只在稳定后采样，或设计时消除冒险。', '开关一换，结果要晚几纳秒才对，中间还可能闪一下。']],
      ['译码器和编码器是互逆的，可以随便互换', ['普通编码器假设同一时刻只有一个输入有效；多个同时有效时要用优先编码器。', '两个按钮一起按，得看谁优先。'], 'hard'],
      ['进位输出为 1 就是溢出', ['进位输出只对无符号数表示超范围；有符号数的溢出看最高两位进位是否不同。', '当个数读和当正负数读，出界的标志不一样。'], 'hard'],
      ['加冗余项是浪费', ['在异步场合它是必要的。同步设计里输出由时钟采样，通常不必为冒险加项。', '多接的那条备用路看着多余，换来的是灯不闪。']]],
    flow: [['定义', '输入、输出各是什么', '什么时候灯亮'], ['真值表与化简', '卡诺图或直接用最小项', '把话说短'], ['选器件', '门、译码器、选择器、加法器', '挑现成零件'], ['查时序', '最长路径与冒险', '够不够快、闪不闪']],
    refs: {
      cn: '"数字电子技术基础"的组合逻辑电路：分析与设计方法，编码器、译码器、数据选择器、加法器、数值比较器，竞争—冒险。',
      de: '"Digitaltechnik" 的 Schaltnetze：Codierer / Decodierer, Multiplexer, Halb- und Volladdierer, Ripple-Carry und Carry-Look-Ahead, Komparator, Hazards。',
      en: '"Digital Design" 的 combinational logic：analysis and design procedure, decoders, encoders, multiplexers, adders, comparators, hazards and glitches。',
      diff: '74 系列器件号三地通用。德国教材里数据端常记 e_i、地址端 s_i；进位记 c 或 Ü（Übertrag）。'
    },
    key: [['译码器给出全部最小项，加一个门就是任意函数', 'w0'], ['串行进位慢，超前进位用门换时间', 'w3'], ['A + !{A} 型的换手处可能出尖刺', 'w4']],
    sum: '组合电路 = 当前输入的函数；译码器、选择器是现成的查表器件；加法器靠进位链，延迟决定速度；路径延迟不齐就会冒险。',
    sumS: '现成零件拼功能；进位要时间；换手的瞬间可能闪。',
    cheat: [['分析：逐级写式子 → 化简 → 真值表', '设计反过来'], ['138：输出低有效，接与非门', '函数 = Σm'], ['2^{n−1} 选 1 可实现 n 变量函数', '数据端接 0、1、x、!{x}'], ['C_{i+1} = G_i + P_i·C_i', '超前进位的起点'], ['A − B = A + !{B} + 1', '异或门控制取反'], ['冒险：加冗余项或用时钟采样', '卡诺图上两圈相切处']],
    quiz: [
      { q: '两条快慢不一样的路给同一盏灯供电。换手的时候，灯为什么会闪一下？', o: ['灯泡接触不良', '旧的路先松手，新的路还没接上', '电源电压突然掉了'], a: 1, why: '门干活要花时间，慢的那条路晚到一点，中间两条路都没供上。' },
      { q: '4 位串行进位加法器，每级进位延迟 2 ns，最坏进位延迟约？', o: ['2 ns', '8 ns', '16 ns'], a: 1, why: '4 级 × 2 ns。' },
      { q: '3 线–8 线译码器（输出低有效）地址为 101 时，哪个输出为 0？', o: ['Y_3', 'Y_5', 'Y_6'], a: 1, why: '101 = 5。', hard: true },
      { q: '8 选 1 数据选择器最多能直接实现几个变量的任意函数（数据端只接 0 或 1）？', o: ['3', '4', '8'], a: 0, why: '地址 3 位，对应 3 个变量；允许数据端接第四个变量及其非时可做到 4。', hard: true },
      { q: '表达式 A·B + !{A}·C 的冒险发生在？', o: ['B = C = 1 时 A 变化', 'B = C = 0 时 A 变化'], a: 0, why: '此时化成 A + !{A}。', hard: true }
    ]
  });
})();
