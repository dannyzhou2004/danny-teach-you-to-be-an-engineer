/* 第 6 章：锁存器与触发器。引入问题：按一下按钮，计数器为什么加了三次。 */
(function () {
  Gloss.add([
    [['时序逻辑'], '输出不仅看当前输入，还看以前发生过什么的电路：它有记忆。', 'Schaltwerk (sequentielle Logik)', 'sequential logic', 6],
    [['锁存器'], '电平敏感的一位存储单元：使能有效期间输出跟着输入走。', 'Latch (zustandsgesteuertes Flipflop)', 'latch', 6],
    [['触发器'], '只在时钟边沿那一刻取样并保持的一位存储单元。', 'Flipflop (flankengesteuert)', 'flip-flop', 6],
    [['建立时间'], '时钟沿到来之前，数据必须已经稳定的时间。', 'Setup-Zeit (Vorbereitungszeit)', 'setup time', 6],
    [['保持时间'], '时钟沿过去之后，数据还必须保持不变的时间。', 'Hold-Zeit (Haltezeit)', 'hold time', 6],
    [['亚稳态'], '触发器停在既不是 0 也不是 1 的中间状态，过一段不确定的时间才倒向一边。', 'Metastabilität', 'metastability', 6],
    [['抖动', '弹跳'], '机械触点闭合或断开时在几毫秒内反复通断。', 'Prellen', 'contact bounce', 6]
  ]);
  (window.SOFTSTAT = window.SOFTSTAT || {}).ch6 = { '状态': '现在记着什么', '手指按了': '你实际按了几下', '计数器记到': '机器以为你按了几下', 'D 端现在': '门口的人', '锁存器输出': '开着门的那一位', '触发器输出': '只拍一张照的那一位', 'Q（记住的值）': '现在记着的', '下一个时钟沿后': '下一拍会变成', '结果': '这次拍清楚了吗' };

  /* ---------- 3D：两道闸门、三个水池 ---------- */
  M3D.story('ms', {
    title: '两道轮流开的闸门：边沿触发是怎么做出来的',
    wide: 1.32, cam: { target: [0, 0, 0], r: 15, th: 0, ph: 0.3 },
    steps: [
      { t: '两个非门咬住尾巴', q: '门电路没有记忆，记忆从哪里来？',
        hard: '<p>把两个反相器首尾相接：A 是 1，B 就是 0，B 是 0 又使 A 保持 1。这个回路有两个稳定状态，不加外力就一直停在其中一个，这就是一位存储。想改写它，需要有个开关能从外面把它推到另一边。</p>',
        soft: '<p>两个人互相盯着：你举手我就放下，我放下你就继续举。谁也不会自己改，这样就"记住"了一个状态。</p>',
        k: '反馈回路 = 记忆。', ks: '互相咬住，就能记事。', y: { w: '没有记忆就没有计数、状态、程序。', d: '用两个门的反馈存一位。', u: '日常：电灯的双稳态开关。工厂：启停控制的自保持回路（起保停）。' } },
      { t: 'CLK = 0：前闸开', q: '时钟为低时，数据走到哪里停下？',
        hard: '<p>主从结构用两个锁存器串起来。CLK = 0 时主锁存器透明，中间节点跟着 D 走；从锁存器关闭，Q 保持旧值。</p>',
        soft: '<p>第一道门开着，外面的水位一变，中间池跟着变。第二道门关着，里面的人完全不知道。</p>',
        k: '前级跟随，后级保持。', ks: '前门开着，里面跟着变；后门关着。' },
      { t: '上升沿：交接', q: 'Q 什么时候更新？',
        g: { q: 'CLK 从 0 跳到 1 的那一刻，Q 取什么值？', o: ['那一刻之前中间节点已经拿到的 D', '之后任意时刻的 D', '总是 0'], a: 0, why: '前闸在这一刻关上，中间节点冻结；后闸同时打开，把冻结的值送到 Q。' },
        hard: '<p>上升沿时主锁存器关闭、从锁存器打开。Q 拿到的是<b>沿到来瞬间</b>的 D。从外面看，输出只在时钟沿改变，这就是<b>边沿触发</b>。</p>',
        soft: '<p>一关一开：中间池的水定格，再放到后面的池子。就像按快门，只记下按下那一刻。</p>',
        gs: { q: '时钟从 0 跳到 1 的那一下，后面的池子放进什么？', o: ['快门按下那一刻中间池里的水', '之后外面再变的水', '总是空的'], a: 0, why: '前门在这一刻关上，中间池定格；后门同时打开，把定格的值放过去。' },
        k: '只认时钟沿那一瞬间的 D。', ks: '按快门那一下看到什么就记什么。' },
      { t: 'CLK = 1：D 再变也没用', q: '沿过去以后，输入变化能穿过去吗？',
        hard: '<p>CLK = 1 期间前闸一直关着，D 的任何变化都到不了中间节点，Q 保持。任何时刻都至少有一道闸是关的，所以数据不会一口气从 D 直穿到 Q。</p>',
        soft: '<p>第一道门关上以后，外面怎么闹都不影响里面。</p>',
        k: '两道闸永不同时打开。', mis: '"时钟为高时触发器跟着输入走。" 那是电平锁存器，不是边沿触发器。' },
      { t: '正关门时 D 在变', q: '快门按下的瞬间东西在动，拍到什么？',
        hard: '<p>如果 D 在时钟沿附近变化（违反建立时间或保持时间），中间节点被定格在半高电平。反馈回路终究会倒向 0 或 1，但<b>何时倒、倒向哪边</b>都不确定。这就是<b>亚稳态</b>。</p>',
        soft: '<p>关门的瞬间水正在涨，中间池停在半中间。它早晚会倒向"满"或"空"，但要多久、倒哪边，说不准。</p>',
        k: '数据必须在时钟沿前后稳定。', ks: '拍照时别动。' }
    ],
    build(W) {
      const T = W.T, G = new T.Group(); W.add(G);
      const tank = x => {
        const g = new T.Group(); g.position.set(x, 0, 0); G.add(g);
        const shell = new T.Mesh(new T.BoxGeometry(2.4, 3.2, 1.6), new T.MeshBasicMaterial({ color: 0x8b97b5, wireframe: true, transparent: true, opacity: 0.35 })); g.add(shell);
        const w = new T.Mesh(new T.BoxGeometry(2.2, 1, 1.4), W.mat(0x4f7cff)); g.add(w);
        return { set(v) { const h = 0.2 + 2.8 * v; w.scale.y = h; w.position.y = -1.55 + h / 2; }, mesh: w };
      };
      const tD = tank(-4.8), tM = tank(0), tQ = tank(4.8);
      const gate = x => { const m = new T.Mesh(new T.BoxGeometry(0.3, 2.6, 1.9), W.mat(0xd9822b)); m.position.set(x, 0, 0); G.add(m); const p = new T.Mesh(new T.BoxGeometry(2.4, 0.25, 0.6), W.mat(0x5a6478)); p.position.set(x, -1.45, 0); G.add(p); return { m, o: 0, set(open, dt) { const to = open ? 1 : 0; this.o = dt > 0 ? this.o + (to - this.o) * Math.min(1, dt * 8) : to; m.position.y = 0.1 + this.o * 2.4; } }; };
      const g1 = gate(-2.4), g2 = gate(2.4);
      const L = new T.Group(); W.add(L);
      const inv = x => { const m = new T.Mesh(new T.ConeGeometry(0.9, 1.7, 3), W.mat(0x7a5ad0)); m.rotation.z = x < 0 ? -Math.PI / 2 : Math.PI / 2; m.position.set(x, x < 0 ? 1.3 : -1.3, 0); L.add(m); };
      inv(-0.2); inv(0.2);
      const push = W.arrow(0xffd166, L);                                   /* 外力写入的箭头，指向节点 A */
      [[0, 1.3, 5.6, 0.12], [0, -1.3, 5.6, 0.12], [-2.8, 0, 0.12, 2.7], [2.8, 0, 0.12, 2.7]].forEach(r => { const m = new T.Mesh(new T.BoxGeometry(r[2], r[3], 0.12), W.mat(0x8b97b5)); m.position.set(r[0], r[1], 0); L.add(m); });
      const nA = new T.Mesh(new T.SphereGeometry(0.45, 24, 16), new T.MeshBasicMaterial({ color: 0x333a55 })), nB = nA.clone(); nB.material = nA.material.clone(); nA.position.set(2.8, 0, 0.2); nB.position.set(-2.8, 0, 0.2); L.add(nA, nB);
      let step = 0, t = 0, m = 0, q = 0;
      const lab = (id, text, pos, cls, on) => { W.label(id, text, pos, cls); if (W.labels[id]) W.labels[id].on = on; };
      return {
        step(i) { W.extent = i === 0 ? [[-3.8, 5.2], [-1.8, 2], [0, 0.6]] : null; step = i; t = 0; m = 0; q = i === 3 ? 1 : 0; if (i === 3) m = 1; },
        update(dt) {
          t += dt;
          const loop = step === 0;
          L.visible = loop; G.visible = !loop;
          /* 第 1 步：平时一直保持；出现"外力写入"之后才翻到另一个稳态 */
          const wk = Math.floor(t / 5), wp = t % 5, write = wp >= 3.8, a = wp >= 4.4 ? 1 - wk % 2 : wk % 2;
          if (loop) { nA.material.color.setHex(a ? 0xff5a4a : 0x333a55); nB.material.color.setHex(a ? 0x333a55 : 0xff5a4a); }
          let D = 0, clk = 0, meta = false;
          if (step === 1) { D = Math.floor(t / 1.3) % 2; clk = 0; m = D; q = 0; }
          if (step === 2) { const k = Math.floor(t / 4), ph = t % 4; D = k % 2 ? 0 : 1; clk = ph >= 2 ? 1 : 0; if (!clk) { m = D; } else q = m; }
          if (step === 3) { D = Math.floor(t / 0.9) % 2; clk = 1; m = 1; q = 1; }
          if (step === 4) { const k = Math.floor(t / 6), ph = t % 6; D = ph >= 1.5 ? 1 : 0; clk = ph >= 1.5 ? 1 : 0; const held = k ? ((k - 1) % 2 ? 0 : 1) : 0; if (ph < 1.5) { m = 0; } else if (ph < 4.2) { m = 0.5 + 0.06 * Math.sin(t * 23) * (1 + (ph - 1.5)); meta = true; } else m = k % 2 ? 0 : 1; q = ph < 1.5 ? held : m; }
          tD.set(D); tM.set(m); tQ.set(q);
          tM.mesh.material.color.setHex(meta ? 0xff5a4a : 0x4f7cff); tQ.mesh.material.color.setHex(meta ? 0xff5a4a : 0x4f7cff);
          g1.set(!clk, dt); g2.set(clk, dt);
          lab('d', 'D = ' + D, [-4.8, -2.3, 0], D ? 'volt' : 'dim', !loop);
          lab('m', meta ? { h: '中间节点 ？', s: '半高！' } : { h: $t('中间节点 ') + Math.round(m), s: $t('中间池 ') + Math.round(m) }, [0, -2.3, 0], meta ? 'red' : 'dim', !loop);
          lab('q', meta ? 'Q = ?' : 'Q = ' + Math.round(q), [4.8, -2.3, 0], meta ? 'red' : q > 0.5 ? 'volt' : 'dim', !loop);
          lab('g1', { h: clk ? '主锁存器关' : '主锁存器开', s: clk ? '前门关' : '前门开' }, [-2.4, -3.2, 0], 'dim', !loop);
          lab('g2', { h: clk ? '从锁存器开' : '从锁存器关', s: clk ? '后门开' : '后门关' }, [2.4, -3.2, 0], 'dim', !loop);
          lab('na', 'A = ' + a, [3.7, 0, 0], a ? 'volt' : 'dim', loop);
          lab('nb', 'B = ' + (1 - a), [-3.7, 0, 0], a ? 'dim' : 'volt', loop);
          W.setArrow(push, [4.7, 1.1, 0.6], loop && write ? [-1.55, -0.85, -0.3] : [0, 0, 0]);
          lab('wr', { h: $t`外力写入 A = ${1 - wk % 2}`, s: $t`外面推一把：A = ${1 - wk % 2}` }, [4.6, 1.7, 0.6], 'cur', loop && write);
          if (loop) W.hud(M3D.rows([['A', String(a)], ['B', String(1 - a)]]));
          else W.hud(M3D.rows([['CLK', String(clk)], ['D', String(D)], ['Q', meta ? '?' : String(Math.round(q))]]));
        },
        skin() { }
      };
    }
  });

  /* 开关抖动：常开触点 S、常闭触点 R 以及经 SR 锁存器后的 Q */
  const S_NO = '000000000101101111111111010000000000', R_NC = '111111010000000000000000000010101111';
  const bits = s => s.split('').map(Number);
  const latchSR = (s, r) => { let q = 0; return s.map((v, i) => { if (v && !r[i]) q = 1; else if (r[i] && !v) q = 0; return q; }); };
  const rises = a => a.reduce((n, v, i) => n + (v && i && !a[i - 1] ? 1 : 0), 0);

  Course.chapter({
    id: 'ch6', n: 6, lite: true, t: '锁存器与触发器', nav: '触发器', de: 'Latches und Flipflops', s: '让电路记住一位', pre: ['ch3'],
    h: '记忆的最小单位：锁存器、触发器和时钟',
    lede: ['前几章的电路输出只看当前输入。要计数、要记状态、要按步骤做事，电路必须能"记住"。本章从两个门的反馈讲起：SR 锁存器、D 锁存器、边沿触发器，以及使用它们必须遵守的时间规则。', '这一章让电路"长记性"：从两个互相咬住的门，到只在一瞬间拍照的触发器。'],
    open: {
      q: '单片机程序写的是"每按一次按钮，计数加 1"。实际按一下，数字常常一下子跳 3、跳 4。按钮没坏，程序逻辑也没错。为什么？',
      o: ['手指抖了', '触点闭合的瞬间弹跳了好几次', '芯片受到静电干扰'], a: 1,
      ans: ['机械触点闭合时会像小球落地一样弹几下，在几毫秒内反复通断，每一次都是一个真实的上升沿。对人来说是一下，对每秒能看几百万次的电路来说是好几下。解决办法是让电路<b>记住</b>"已经按下了"，不理会后续的弹跳，SR 锁存器正好能做到（软件延时、RC 加施密特触发器也可以）。', '开关的金属片碰上时会弹几下。电路眼睛太快，把每一下都当成一次按键。让它"认定按下了就不改口"，问题就解决了。'],
      can: ['最简单的"记一位"电路怎样搭出来。', '锁存器和触发器差在哪，为什么现代数字电路几乎都用边沿触发。', '数据为什么必须在时钟沿前后保持稳定。']
    },
    kp: ['SR 锁存器', 'D 锁存器', '边沿 D 触发器', 'JK 与 T 触发器', '建立与保持时间', '亚稳态'],
    story: 'ms',
    intu: {
      p: [['<b>锁存器</b>是电平敏感的：使能有效时输出跟着输入，无效时保持。<b>触发器</b>是边沿敏感的：只在时钟的上升沿（或下降沿）取样一次。整个同步数字系统的基本节奏就是：时钟沿到来，所有触发器同时更新，然后组合电路在下一个沿之前算好新值。', '锁存器像开着的门：开多久，里面就跟着外面变多久。触发器像照相机：只在按快门那一下记一张。'],
        ['四种常见触发器只是"下一状态怎么算"不同：SR（置位、复位）、D（照抄）、JK（置位、复位、翻转、保持都行）、T（翻转或保持）。实际芯片和 FPGA 里以 D 触发器为主。', '最常用的是 D 触发器：时钟一响，把门口的值抄下来。'],
        [null, '拍照前的一小段时间，数据就得站稳，这叫建立时间，记作 t_{su}。快门之后还得再稳一小会儿，叫保持时间。比如建立时间是 3 ns，快门前 3 ns 里数据就不许再变。']],
      why3: ['记忆单元', ['组合电路不知道"刚才发生过什么"。', '没记性就没法数数、没法记步骤。'], ['用反馈存住一位，用时钟统一更新。', '记住一个 0 或 1，听到口令才改。'], ['电梯记住按过的楼层。', 'PLC 的置位复位指令（S / R）。']]
    },
    eq: [
      ['Q* = S + !{R}·Q（S·R = 0）', 'SR 锁存器；Q* 表示下一状态'],
      ['Q* = D', 'D 触发器'],
      ['Q* = J·!{Q} + !{K}·Q', 'JK 触发器'],
      ['Q* = T ⊕ Q', 'T 触发器；T = 1 时每来一个时钟翻转一次'],
      ['t_{su}：沿之前稳定；t_h：沿之后稳定', '违反任一项就可能进入亚稳态'],
      ['f_{out} = f_{clk} / 2', 'T = 1 的触发器输出是时钟的二分频']
    ],
    ana: { p: ['锁存器 = 开着的门；触发器 = 快门。'], rows: [['反馈回路', '两个人互相盯着不改口'], ['时钟沿', '快门按下的瞬间'], ['建立 / 保持时间', '按快门前后别动'], ['亚稳态', '硬币立住了，早晚要倒']] },
    w: [
      { title: 'SR 锁存器：两个或非门互相咬住', only: 'hard', ui: 'sch / chips / stats / take',
        how: ['两个或非门交叉反馈。S = 1 置位（Q = 1），R = 1 复位（Q = 0），都为 0 时保持。点 S、R；再按下面的按钮试试"两个一起撤掉"。', 'S 是"开"，R 是"关"。松手后它记得最后一次按的是哪个。'],
        ana: '像带两个按钮的自锁开关：按"开"亮，按"关"灭，松手保持原样。',
        guess: { q: 'S 和 R 同时为 1 时，两个或非门的输出是？', o: ['一个 1 一个 0', '两个都是 0', '两个都是 1'], a: 1, why: '或非门只要有一个输入是 1 就输出 0，Q 和 !{Q} 同时为 0，已经不再互为反相。' },
        try: [['点 S 置 1 再置 0。', 'Q 变 1 后保持。'], ['点 R 置 1 再置 0。', 'Q 变 0 后保持。'], ['按"S、R 同时从 1 撤到 0"。', '结果不确定：谁快一点点谁赢。所以规定 S·R = 0。']],
        why3: ['SR 锁存器', ['需要一个能被"置位"和"复位"的记忆。', '要能记住开还是关。'], ['用最少的门存一位。', '两个门记一位。'], ['楼梯间的开灯、关灯按钮。', '电机启停的自保持回路、开关消抖。']],
        init(ui) {
          const S = Sch(ui.sch, { w: 24, h: 11, alt: 'SR 锁存器', wires: [[[3, 1], [9, 1]], [[3, 9], [9, 9]], [[14, 2], [20, 2]], [[14, 8], [20, 8]], [[17, 2], [17, 4.5], [6, 4.5], [6, 7], [9, 7]], [[16, 8], [16, 5.5], [8, 5.5], [8, 3], [9, 3]]],
            parts: [{ id: 'R', k: 'IN', at: [3, 1], l: 'R', v: 1 }, { id: 'S', k: 'IN', at: [3, 9], l: 'S', v: 0 }, { id: 'g1', k: 'NOR', at: [9, 2] }, { id: 'g2', k: 'NOR', at: [9, 8] }, { id: 'Q', k: 'OUT', at: [20, 2], l: 'Q' }, { id: 'Qn', k: 'OUT', at: [20, 8], l: '!{Q}' }] });
          S.set({ R: 0 });
          let unsure = false;
          function show() {
            const s = S.q('S'), r = S.q('R'), q = S.q('Q'), qn = S.q('Qn');
            const txt = unsure ? $t('不确定') : s && r ? $t('禁止') : s ? $t('置位') : r ? $t('复位') : $t('保持');
            U.stats(ui.stats, [{ l: 'Q', v: unsure ? '?' : String(q), cls: 'hot' }, { l: '!{Q}', v: unsure ? '?' : String(qn) }, { l: '状态', v: txt, cls: unsure || s && r ? 'hot' : 'ok' }]);
            ui.take.innerHTML = KIT.sub(unsure ? $t('两个输入同时撤掉，两个或非门都想变 1，又互相把对方压回去。实际电路里由两个门的快慢决定结果。') : s && r ? $t('两个输出都是 0。此时还没出问题，问题出在下一步同时撤掉。') : $t('输入都为 0 时，输出靠反馈保持原值。'));
          }
          S.on = () => { unsure = false; S.eval(); show(); };
          U.chips(ui.chips, [{ k: 'a', label: '正常拨动' }, { k: 'b', label: 'S、R 同时从 1 撤到 0' }], k => { if (k === 'b') { S.set({ S: 1, R: 1 }); S.set({ S: 0, R: 0 }); unsure = true; } else { unsure = false; S.reset(); S.set({ S: 0, R: 1 }); S.set({ R: 0 }); } show(); }, 'a');
          show();
        } },
      { title: '按键抖动：锁存器怎样消抖', lite: { hide: ['take'] }, ui: 'chips / plot / stats / take',
        how: ['切换开关有常开、常闭两个触点。按下时常闭先断开（弹几下），动片飞过去，常开再接通（又弹几下）。比较直接数常开触点和经过 SR 锁存器两种做法。', '按一次键，电路看到的是一串“啪啪啪”。点下面两个按钮比一比：直接数，还是先让一个记忆单元记住第一下。'],
        ana: '门铃按钮接触不良时响一串；有记性的门铃只响一声。',
        guess: { q: ['为什么两个触点不会让 S、R 同时为 1？', '开关里的金属片在两个触点之间弹。为什么两边的信号不会同时为 1？'], o: ['动片不能同时碰到两边', '锁存器禁止', '程序控制'], a: 0, why: '动片在两个触点之间，弹跳时只会在同一侧时通时断，不会跨到另一侧。' },
        try: [['看"直接接常开触点"。', '按一次记成好几次。'], ['切到"经 SR 锁存器"。', 'Q 只跳一次，弹跳时锁存器处于保持状态。']],
        why3: ['消抖', ['机械触点一定会弹。', '金属片碰上会弹几下。'], ['把一串跳变变成一个干净的沿。', '只认第一下。'], ['手机按键、遥控器。', '现场的按钮、限位开关输入要做滤波或消抖。']],
        init(ui) {
          let lat = false;
          U.chips(ui.chips, [{ k: '0', label: '直接接常开触点' }, { k: '1', label: '经 SR 锁存器' }], k => { lat = k === '1'; go(); }, '0');
          const s = bits(S_NO), r = bits(R_NC), q = latchSR(s, r);
          const W = SD.wave(ui.plot, [{ k: 'S', l: 'S（常开）' }, { k: 'R', l: 'R（常闭）' }, { k: 'Q', l: '送给计数器', c: 'red' }], {}, s.length);
          function go() {
            const out = lat ? q : s;
            W.set({ S: s, R: r, Q: out }).show(s.length);
            const n = rises(out);
            U.stats(ui.stats, [{ l: '手指按了', v: '1' }, { l: '计数器记到', v: String(n), cls: n === 1 ? 'ok' : 'hot' }]);
            ui.take.innerHTML = lat ? $t('R 弹跳时 S 为 0，锁存器要么复位要么保持；S 第一次碰上就置位，之后保持。') : $t`常开触点的上升沿有 ${n} 个，计数器每个都认。`;
          }
          go();
        } },
      { title: '锁存器与触发器：同样的输入，不同的输出', lite: { stat: ['锁存器输出', '触发器输出'] }, ui: 'sch / row / plot / stats / take',
        how: ['两个单元接同一个 D 和 CLK：上面是 D 锁存器（CLK = 1 时透明），下面是上升沿 D 触发器。点 D、CLK，或按"下一步"走预设的波形。', '同一扇门口站着两位记录员：一位开门期间一直抄，一位只在开门那一下抄一次。按“下一步”看他们什么时候抄得不一样。'],
        ana: '一个是直播，一个是拍照。',
        guess: { q: ['CLK 为高期间 D 变了两次，哪个输出会跟着变？', '门开着的时候，门口的值变了两次。哪个输出会跟着变？'], o: ['锁存器', '触发器', '都会'], a: 0, why: '锁存器电平透明；触发器只在上升沿看 D。' },
        try: [['连走几步，看 CLK 为高时 D 变化的那几格。', '锁存器跟着变，触发器不动。'], ['把 CLK 置 0 再改 D。', '两个都不变。']],
        why3: ['边沿触发', ['电平透明时信号可能一口气穿过好几级。', '门开着时数据会乱窜。'], ['每个时钟只前进一步。', '一拍走一格。'], ['数码相机的快门。', 'CPU、FPGA 里全部寄存器都用边沿触发。']],
        init(ui) {
          const S = Sch(ui.sch, { w: 22, h: 14, alt: 'D 锁存器与 D 触发器', wires: [[[4, 2], [9, 2]], [[5, 2], [5, 9], [9, 9]], [[4, 5], [7, 5], [7, 3], [9, 3]], [[7, 5], [7, 10], [9, 10]], [[15, 2], [18, 2]], [[15, 9], [18, 9]]],
            parts: [{ id: 'D', k: 'IN', at: [4, 2], l: 'D', v: 0 }, { id: 'CK', k: 'IN', at: [4, 5], l: 'CLK', v: 0 }, { id: 'L', k: 'BOX', at: [10, 1], ff: 'DL', nc: true }, { id: 'F', k: 'BOX', at: [10, 8], ff: 'D', nc: true },
              { id: 'QL', k: 'OUT', at: [18, 2], l: 'Q_L' }, { id: 'QF', k: 'OUT', at: [18, 9], l: 'Q_F' }] });
          const W = U.wave(ui.plot, { rows: [{ k: 'CLK' }, { k: 'D' }, { k: 'L', l: '锁存器 Q', c: 'blue' }, { k: 'F', l: '触发器 Q', c: 'red' }], n: 28 });
          const SEQ = [[0, 0], [0, 1], [1, 1], [1, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1], [1, 1], [0, 1], [0, 0], [1, 0], [1, 1], [1, 0], [0, 0]];
          let i = 0;
          const push = () => { W.push({ CLK: S.q('CK'), D: S.q('D'), L: S.q('QL'), F: S.q('QF') }); U.stats(ui.stats, [{ l: 'D 端现在', v: String(S.q('D')) }, { l: '锁存器输出', v: String(S.q('QL')), cls: 'hot' }, { l: '触发器输出', v: String(S.q('QF')), cls: 'hot' }]); ui.take.innerHTML = S.q('QL') === S.q('QF') ? $t('两个输出此刻相同。') : $t('两个输出分开了：锁存器跟过 D 的变化，触发器还停在上升沿那一刻的值。'); };
          /* 先改时钟、再改数据：上升沿取到的是沿之前的 D */
          const step = () => { const [c, d] = SEQ[i++ % SEQ.length]; S.set({ CK: c }); S.set({ D: d }); push(); };
          const reset = () => { i = 0; S.set({ CK: 0, D: 0 }); S.reset(); W.clear(); push(); };
          SD.stepper(ui.row, step, reset);
          S.on = push; reset(); for (let k = 0; k < 4; k++) step();      /* 打开时先走 4 步，两个输出已经分开 */
        } },
      { title: 'JK 和 T：一个时钟能做四件事', only: 'hard', ui: 'sch / row / plot / tbl / stats',
        after: [null, '表里的 Q* 读作"Q 星"，意思是时钟响过以后记住的值。'],
        how: ['J、K 决定下一个上升沿做什么：保持、置 0、置 1 或翻转。设好 J、K 后按"来一个时钟"。J = K = 1 时就是 T = 1。', 'J 是"开"，K 是"关"，两个一起按是"换个状态"。'],
        ana: '两个按钮的台灯：都不按保持，按开、按关，一起按就切换。',
        guess: { q: 'J = K = 1，连续 8 个时钟，Q 翻转几次？', o: ['8 次', '4 次', '1 次'], a: 0, why: '每个上升沿翻一次。于是 Q 的频率是时钟的一半。' },
        try: [['J = K = 1，连走 4 步两次。', 'Q 的周期是时钟周期的两倍：二分频。'], ['J = 1、K = 0 走一步，再改成 J = K = 0。', '先置 1，之后一直保持。']],
        why3: ['JK / T', ['有时需要"翻转"这个动作。', '想要一按一换。'], ['翻转就是计数和分频的基础。', '能翻转就能数数。'], ['台灯的单键开关。', '分频器、计数器（第 7 章）。']],
        init(ui) {
          const S = Sch(ui.sch, { w: 20, h: 7, alt: 'JK 触发器', wires: [[[4, 1], [9, 1]], [[4, 3], [6, 3], [6, 2], [9, 2]], [[4, 5], [7, 5], [7, 3], [9, 3]], [[15, 1], [16, 1]]],
            parts: [{ id: 'J', k: 'IN', at: [4, 1], l: 'J', v: 1 }, { id: 'CK', k: 'IN', at: [4, 3], l: 'CLK', v: 0 }, { id: 'K', k: 'IN', at: [4, 5], l: 'K', v: 1 }, { id: 'F', k: 'BOX', at: [10, 0], ff: 'JK', nc: true }, { id: 'Q', k: 'OUT', at: [16, 1], l: 'Q' }] });
          const W = U.wave(ui.plot, { rows: [{ k: 'CLK' }, { k: 'J' }, { k: 'K' }, { k: 'Q', c: 'red' }], n: 32 });
          const T = SD.table(ui.tbl, ['J', 'K', 'Q*', '动作'], [[0, 0, 'Q', '保持'], [0, 1, 0, '置 0'], [1, 0, 1, '置 1'], [1, 1, '!{Q}', '翻转']]);
          const push = () => W.push({ CLK: S.q('CK'), J: S.q('J'), K: S.q('K'), Q: S.q('Q') });
          const show = () => { const j = S.q('J'), k = S.q('K'), q = S.q('Q'), nx = j && k ? 1 - q : j ? 1 : k ? 0 : q; T.hl(j * 2 + k); U.stats(ui.stats, [{ l: 'Q（记住的值）', k: 'Q（记住的值）', v: String(q), cls: 'hot' }, { l: '下一个时钟沿后', v: String(nx) }]); };
          SD.stepper(ui.row, () => { S.set({ CK: 1 }); push(); S.set({ CK: 0 }); push(); show(); }, () => { S.set({ CK: 0 }); S.reset(); W.clear(); push(); show(); }, '来一个时钟 ▶');
          S.on = () => { push(); show(); }; push(); show();
        } },
      { title: '拍照时别动：建立与保持时间', only: 'soft', ui: 'ctls / plot / take',
        how: '快门就是时钟响的那一下。拖动"数据什么时候变"，看这张照片拍得清不清楚。快门前 3 ns、快门后 1 ns 之内，数据都不许变。',
        ana: '拍照：快门前后都得站稳。',
        guess: { q: '数据在快门前 1 ns 才变，照片会怎样？', o: ['清楚，拍到新值', '清楚，拍到旧值', '可能拍糊'], a: 2, why: '1 ns 比要求的 3 ns 短，正好落在不许动的时间里。' },
        try: [['把滑块拖到快门前 4 ns，再拖到快门后 3 ns。', '前者拍到 1，后者拍到 0，都很清楚。'], ['拖进灰色区域。', '照片糊了：到底记下 0 还是 1，说不准。']],
        why3: ['建立与保持时间', '里面要花一点时间才记得住，来不及就记不清。', '告诉你什么时候数据不能动。', ['拍照时喊一声"别动"。', '单片机读按键时，要先用同步电路接一下，免得正好撞上时钟。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'd', label: '数据什么时候变', min: -5, max: 5, step: 0.5, v: -4, fmt: v => +v < 0 ? $t`快门前 ${-v} ns` : +v > 0 ? $t`快门后 ${+v} ns` : $t('正好按快门时') }], () => go());
          const state = d => d <= -3 ? 1 : d >= 1 ? 0 : null;
          const P = U.canvas(ui.plot, 240, o => {
            const x = o.ctx, F = U.frame(x, { x: 8, y: 8, w: o.w - 16, h: o.h - 34 }, { xr: [-6, 6], yr: [0, 3.4], xlabel: 't / ns', xticks: [-4, -2, 0, 2, 4], yticks: [] });
            const d = +st.d, v = state(d);
            x.save(); x.globalAlpha = 0.14; x.fillStyle = U.C.ink; x.fillRect(F.X(-3), F.box.y, F.X(1) - F.X(-3), F.box.h); x.restore();
            U.path(x, F, [[-6, 1.85], [d, 1.85], [d + 0.15, 2.55], [6, 2.55]], U.C.blue, 2.8);
            U.vline(x, F, 0, U.C.red, [5, 4], 2);
            U.text(x, $t('快门'), F.X(0) + 6, F.Y(3.15), U.C.red, 'left', 13, 800);
            U.text(x, $t('数据'), F.X(-5.8), F.Y(2.95), U.C.blue, 'left', 13, 800);
            U.text(x, $t('不许变'), F.X(-1.5), F.Y(1.55), U.C.mut, 'center', 12, 700);
            /* 照片 */
            const cx = F.X(0), top = F.Y(1.25), h = F.Y(0.1) - top;
            x.save(); x.fillStyle = U.C.bg; x.strokeStyle = U.C.ink; x.lineWidth = 2; x.fillRect(cx - 46, top, 92, h); x.strokeRect(cx - 46, top, 92, h); x.restore();
            U.text(x, $t('照片'), cx - 56, top + h / 2, U.C.mut, 'right', 13, 700);
            if (v === null) { x.save(); x.globalAlpha = 0.25; for (const [dx, c] of [[-14, '0'], [-7, '1'], [0, '0'], [7, '1'], [14, '0']]) U.text(x, c, cx + dx, top + h / 2, U.C.red, 'center', 38, 800); x.restore(); }
            else U.text(x, String(v), cx, top + h / 2, U.C.ink, 'center', 38, 800);
          });
          function go() {
            const v = state(+st.d);
            P.redraw();
            ui.take.innerHTML = v === null ? $t('照片糊了：数据在不许变的时间里改了，记下 0 还是 1 说不准。') : v ? $t('照片很清楚：拍到的是新值 1。') : $t('照片很清楚：拍到的是旧值 0。');
          }
          go();
        } },
      { title: '建立与保持时间：快门按下时别动', adv: true, ui: 'ctls / plot / stats / take',
        how: ['时钟上升沿在 0 时刻。拖动 D 从 0 跳到 1 的时刻。灰色区是禁区：t_su = 2 ns（沿前），t_h = 1 ns（沿后）。示意值，实际以数据手册为准。', '拖动"数据变化的时刻"，看看离快门太近会怎样。'],
        ana: '离快门越近，照片越糊，要等越久才看得清。',
        guess: { q: 'D 在时钟沿之后 3 ns 才跳到 1，这一拍 Q 是？', o: ['1', '0', '不确定'], a: 1, why: '沿到来时 D 还是 0，且保持时间已经满足，Q 稳稳地取到 0。' },
        try: [['把时刻拖到 −4 ns，再拖到 +3 ns。', '前者 Q = 1，后者 Q = 0，都很干脆。'], ['拖进灰色区。', 'Q 在半高处停留一段时间才倒向一边。']],
        why3: ['时序参数', ['内部节点需要时间充放电。', '里面的水要时间流动。'], ['给出安全使用触发器的规则。', '知道什么时候数据不能动。'], ['过红灯前后不能抢行。', '时序分析（第 13 章）就是逐条路径检查这两项。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'dt', label: 'D 跳变时刻（相对时钟沿）', min: -5, max: 5, step: 0.1, v: -3.5, fmt: v => (+v).toFixed(1).replace('-', '−') + ' ns' }], () => go());
          const P = U.canvas(ui.plot, 230, o => {
            const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [-6, 8], yr: [-0.2, 3.9], xlabel: 't / ns', yticks: [] });
            x.save(); x.globalAlpha = 0.16; x.fillStyle = U.C.ink; x.fillRect(F.X(-2), F.box.y, F.X(1) - F.X(-2), F.box.h); x.restore();
            const d = st.dt, row = (pts, base, c) => U.path(x, F, pts.map(p => [p[0], base + p[1] * 0.8]), c, 2.4);
            row([[-6, 0], [0, 0], [0.15, 1], [8, 1]], 2.7, U.C.ink);
            row([[-6, 0], [d, 0], [d + 0.15, 1], [8, 1]], 1.45, U.C.blue);
            const bad = d > -2 && d < 1, pts = [[-6, 0], [1.2, 0]];
            if (!bad) { if (d <= -2) pts.push([1.6, 1], [8, 1]); else pts.push([8, 0]); }
            else {
              const extra = Math.min(5, 0.9 - 1.4 * Math.log(Math.max(Math.abs(d + 0.5) / 1.5, 0.02)));
              pts.push([1.6, 0.5]);
              for (let t = 1.7; t < 1.6 + extra; t += 0.12) pts.push([t, 0.5 + 0.07 * Math.sin(t * 9) * (0.4 + (t - 1.6) / extra)]);
              const end = d < -0.5 ? 1 : 0; pts.push([1.9 + extra, end], [8, end]);
            }
            row(pts, 0.2, U.C.red);
            [['CLK', 2.7], ['D', 1.45], ['Q', 0.2]].forEach(n => U.text(x, n[0], F.X(-5.7), F.Y(n[1] + 0.45), U.C.ink, 'left', 12.5, 800));
            U.text(x, 't_{su}', F.X(-1), F.Y(3.72), U.C.mut, 'center', 12, 700); U.text(x, 't_h', F.X(0.55), F.Y(3.72), U.C.mut, 'center', 12, 700);
          });
          function go() {
            P.redraw();
            const d = st.dt, bad = d > -2 && d < 1;
            U.stats(ui.stats, [{ l: '结果', v: bad ? $t('亚稳态风险') : d <= -2 ? $t('取到 1') : $t('取到 0'), cls: bad ? 'hot' : 'ok' }]);
            ui.take.innerHTML = bad ? $t('数据在禁区里变化：Q 可能停在中间电平，多久以后倒向哪边无法预知（图中只是一种可能）。') : $t('数据在禁区之外变化，结果确定。');
          }
          go();
        } }
    ],
    derive: [
      ['① SR 锁存器为什么能保持：', 'S = R = 0 时两个或非门都退化成非门，首尾相接成环。环里只有两种自洽的状态：Q = 1、!{Q} = 0 或反过来。'],
      ['② 从 SR 到 D 锁存器：', '令 S = D·C，R = !{D}·C，S 与 R 永远不会同时为 1；C = 0 时两者都是 0，保持。<span class="f">Q* = C·D + !{C}·Q</span>'],
      ['③ 主从结构得到边沿触发：', '两个 D 锁存器串联，使能互为反相。任何时刻至多一个透明，数据每个时钟周期只能前进一级。'],
      ['④ 用 D 触发器做 JK、T：', '把目标触发器的特性方程接到 D 端：<span class="f">D = J·!{Q} + !{K}·Q　　D = T ⊕ Q</span>'],
      ['⑤ 亚稳态只能降低概率：', '同步器的平均无故障时间<span class="f">MTBF = e^{t_r/τ} / (T_0 · f_{clk} · f_{data})</span>t_r 是留给它稳定下来的时间，τ 与 T_0 是器件参数。多等一点时间，MTBF 按指数增长。示意值 τ = 0.5 ns、T_0 = 1 ns、f_{clk} = 50 MHz、f_{data} = 1 MHz：只给 5 ns，MTBF 约 0.44 s；给 10 ns，约 2.7 小时；给 18 ns，约 2700 年。'],
      ['⑥ 建立时间从哪来：', '时钟上升时，主锁存器要靠自己的反馈环把值锁住。新数据必须在这之前走完输入门和环里的两级门，环两边对上了再关门。来不及，环里两边就是一新一旧，锁住的是个中间值。所以 t_{su} 大致就是这条内部路径的延迟，快门再快也省不掉。'],
      ['⑦ 保持时间的账里没有周期：', '发送端和接收端看的是同一个时钟沿。新数据最早在 t_{cq,min} + t_{logic,min} 后到达，必须晚于 t_h 加时钟偏移：<span class="f">t_{cq,min} + t_{logic,min} ≥ t_h + t_{skew}</span>例如 0.5 + 0.3 = 0.8 ns，而 1 + 0.2 = 1.2 ns，差 0.4 ns。只能在数据路径上补延迟，时钟调多慢都没用。']
    ],
    ex: [
      { t: '同一组波形下的两种输出', stem: 'D 锁存器（C 高电平透明）和上升沿 D 触发器接相同的 C 与 D，初态都是 0。画出两个输出。',
        fig: el => { const C = bits('00110011001100'), D = bits('01101110000101'); let l = 0, f = 0; const L = C.map((c, i) => c ? (l = D[i]) : l), F = C.map((c, i) => { if (i && c && !C[i - 1]) f = D[i]; return f; }); SD.wave(el, [{ k: 'C' }, { k: 'D' }, { k: 'L', l: '锁存器', c: 'blue' }, { k: 'F', l: '触发器', c: 'red' }], { C, D, L, F }, C.length).show(C.length); },
        sol: ['先标出 C 为高的区间和 C 的上升沿。', '锁存器：高区间内逐格照抄 D，低区间保持最后一个值。', '触发器：只在每个上升沿看一次 D，然后保持到下一个上升沿。', '检验：两者在每个上升沿处的值相同，之后在高区间内可能分开。'] }
    ],
    mis: [['锁存器和触发器是一回事', ['锁存器看电平，触发器看边沿。混用会让数据在一个周期里穿过多级。', '开着门和按快门是两回事。']],
      ['S = R = 1 时输出是随机的', ['施加期间输出是确定的（或非型两个都为 0）。不确定的是两者同时撤掉之后。', '按着时很确定，一起松手才说不准。'], 'hard'],
      ['亚稳态可以通过精心设计完全消除', ['只要两个时钟不相关，就总有概率撞上。只能用两级同步器等方法把概率压到可以忽略。', '只能让它几乎碰不到，不能让它不存在。']],
      ['保持时间违例，把时钟调慢就好了', ['保持时间检查的是同一个时钟沿，与周期无关。需要增加数据路径延迟或减小时钟偏移。', '放慢节拍救不了保持时间。'], 'hard']],
    flow: [['反馈', '两个门交叉连接记一位', '互相咬住'], ['使能', 'D 锁存器：高电平透明', '开门抄写'], ['边沿', '主从两级：只认时钟沿', '按快门'], ['时序', '建立、保持时间与亚稳态', '拍照时别动']],
    refs: {
      cn: '"数字电子技术基础"的触发器：SR 锁存器、电平触发、边沿触发，SR / D / JK / T 逻辑功能与特性方程，动态参数。',
      de: '"Digitaltechnik" 的 Flipflops：RS-Latch, taktzustands- und taktflankengesteuerte Flipflops, Master-Slave, Setup- und Hold-Zeit, Metastabilität, Entprellen。',
      en: '"Digital Design" 的 latches and flip-flops：SR, D latch, edge-triggered D, JK, T, characteristic equations, timing parameters, metastability, switch debouncing。',
      diff: '术语差别要留意：中文和德文教材常把锁存器也叫"触发器"（taktzustandsgesteuertes Flipflop）；英美教材严格区分 latch（电平）和 flip-flop（边沿）。下一状态国内记 Q*，也有记 Q^{n+1} 的。'
    },
    key: [['反馈回路 = 记忆', 'm3'], ['锁存器看电平，触发器看边沿', 'w2'], ['数据在时钟沿前后要稳定', 'w4']],
    sum: '两个门反馈存一位；SR、D 锁存器电平控制；主从结构得到边沿触发器；使用时满足建立与保持时间，否则可能亚稳态。',
    sumS: '两个门互相咬住就能记事；触发器只在时钟沿拍一张；拍的时候数据别动。',
    cheat: [['Q* = D', 'D 触发器'], ['Q* = J·!{Q} + !{K}·Q', 'JK：保持、置 0、置 1、翻转'], ['Q* = T ⊕ Q', 'T：T = 1 二分频'], ['SR 锁存器要求 S·R = 0', '或非型高有效，与非型低有效'], ['沿前 t_su、沿后 t_h 内数据不变', '违反可能亚稳态'], ['消抖：SR 锁存器 / RC + 施密特 / 软件延时', '机械触点一定抖']],
    quiz: [
      { q: '上升沿 D 触发器在 CLK = 1 期间 D 从 0 变 1，Q：', o: ['立刻变 1', '不变，等下一个上升沿'], a: 1, why: '只在上升沿取样。' },
      { q: '数据在时钟沿前 0.5 ns 变化，而建立时间 t_{su} = 2 ns：', o: ['一定取到新值', '一定取到旧值', '违反建立时间，结果不保证'], a: 2, why: '落在禁区内。' },
      { q: '或非门组成的 SR 锁存器，S = 0、R = 0 时：', o: ['置位', '复位', '保持'], a: 2, why: '两个输入都无效。', hard: true },
      { q: 'T 触发器 T = 1，时钟 1 MHz，Q 的频率是：', o: ['2 MHz', '1 MHz', '500 kHz'], a: 2, why: '两个时钟翻转一个完整周期。', hard: true }
    ]
  });
})();
