/* 第 8 章：状态机。引入问题：同一个按钮、同样的"按一下"，为什么结果不一样。 */
(function () {
  Gloss.add([
    [['有限状态机', '状态机'], '状态个数有限的时序电路模型：下一状态由现状态和输入决定。', 'endlicher Automat (Zustandsautomat)', 'finite state machine (FSM)', 8],
    [['状态图'], '用圆圈表示状态、箭头表示转移的图。', 'Zustandsgraph (Automatengraph)', 'state diagram', 8],
    [['状态表', '状态转换表'], '列出每个现状态在每种输入下的次状态和输出的表。', 'Zustandsfolgetabelle', 'state table', 8],
    [['Moore 型'], '输出只由当前状态决定的状态机。', 'Moore-Automat', 'Moore machine', 8],
    [['Mealy 型'], '输出由当前状态和当前输入共同决定的状态机。', 'Mealy-Automat', 'Mealy machine', 8],
    [['状态编码'], '给每个状态指定一组触发器取值。', 'Zustandskodierung', 'state assignment', 8]
  ]);
  (window.SOFTSTAT = window.SOFTSTAT || {}).ch8 = { '现在的状态': '走到哪一格了', '刚才的输入': '刚喂进去的', '输出 Z': '报没报"找到了"', 'Moore 输出': '站稳了才亮', 'Mealy 输出': '一碰就亮', '南北方向': '南北灯', '东西方向': '东西灯', '本状态还剩': '还要等几拍', '识别到的次数': '找到几回了', '状态编码': '这一格的号码', '需要的触发器': '要几个记性', '化简后状态数': '合并后剩几格' };

  /* 101 序列检测器（允许重叠）：S0 什么都没有，S1 收到 1，S2 收到 10 */
  const NEXT = [[0, 1], [2, 1], [0, 1]], OUT = [[0, 0], [0, 0], [0, 1]], NAME = ['S0', 'S1', 'S2'];
  const run = str => { let s = 0; return str.split('').map(c => { const x = +c, r = { s, x, z: OUT[s][x], n: NEXT[s][x] }; s = r.n; return r; }); };

  /* 101 检测器的状态图。箭头写"输入 / 输出"；返回 show(现在的状态, 刚走过的 [起点, 输入]) */
  const css = document.createElement('style');
  css.textContent = `.sd-fsm{display:block;width:100%;max-width:560px;margin:8px auto}
  .sd-fsm circle{fill:var(--bg);stroke:var(--ink);stroke-width:2}
  .sd-fsm path{fill:none;stroke:var(--mut);stroke-width:1.6}
  .sd-fsm marker path{fill:var(--mut);stroke:none}
  .sd-fsm text{fill:var(--ink);text-anchor:middle;font-size:11.5px}
  .sd-fsm text.n{font-size:17px;font-weight:800}
  .sd-fsm text.e{font-size:14px;font-weight:700;fill:var(--mut)}
  .sd-fsm .on circle{fill:color-mix(in srgb,var(--red) 18%,var(--bg));stroke:var(--red);stroke-width:4}
  .sd-fsm .on path{stroke:var(--red);stroke-width:3.6}
  .sd-fsm .on text.e{fill:var(--red);font-size:16px}
  .sd-fsm marker.hot path{fill:var(--red)}`;
  document.head.appendChild(css);
  function diagram(el, id) {
    /* [起点, 输入, 线, 标签 x, 标签 y] */
    const EDGE = [[0, 0, 'M62 86C36 22 124 22 98 86', 80, 26], [0, 1, 'M125 122L212 122', 170, 112], [1, 1, 'M242 86C216 22 304 22 278 86', 260, 26],
      [1, 0, 'M298 101Q350 62 402 101', 350, 72], [2, 1, 'M399 143Q350 178 301 143', 350, 179], [2, 0, 'M440 171C410 262 110 262 80 171', 260, 230]];
    const marker = (k, cls) => `<marker id="${id}${k}" class="${cls}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z"/></marker>`;
    const MEAN = ['还没匹配', '已收到 1', '已收到 10'];
    el.innerHTML = `<svg class="sd-fsm" viewBox="0 0 520 262" role="img" aria-label="${$t('101 序列检测器的状态图')}"><defs>${marker('a', '')}${marker('b', 'hot')}</defs>` +
      EDGE.map(e => `<g data-e="${e[0]}${e[1]}"><path d="${e[2]}" marker-end="url(#${id}a)"/><text class="e" x="${e[3]}" y="${e[4]}">${e[1]} / ${OUT[e[0]][e[1]]}</text></g>`).join('') +
      MEAN.map((m, i) => `<g data-s="${i}"><circle cx="${80 + 180 * i}" cy="126" r="45"/><text class="n" x="${80 + 180 * i}" y="122">${NAME[i]}</text><text x="${80 + 180 * i}" y="143">${KIT.sub($t(m))}</text></g>`).join('') + '</svg>';
    return (s, last) => {
      el.querySelectorAll('[data-s]').forEach(g => g.classList.toggle('on', +g.dataset.s === s));
      el.querySelectorAll('[data-e]').forEach(g => { const on = !!last && g.dataset.e === '' + last[0] + last[1]; g.classList.toggle('on', on); g.querySelector('path').setAttribute('marker-end', `url(#${id}${on ? 'b' : 'a'})`); });
    };
  }

  /* ---------- 3D：一个球在几个平台之间跳 ---------- */
  M3D.story('fsm', {
    title: '状态机：球停在哪个台子上，就是记住了什么',
    wide: 1.35, cam: { target: [0, 0, 0], r: 15, th: 0, ph: 0.55 },
    steps: [
      { t: '状态 = 记住的经历', q: '要认出"101"这三个连续的位，需要记住什么？',
        hard: '<p>不需要记住全部历史，只需记住"已经匹配到哪一步"：什么都没匹配（S0）、匹配了 1（S1）、匹配了 10（S2）。这三种情况就是三个<b>状态</b>。</p>',
        soft: '<p>像对暗号。你只要记着"对到第几个字了"，前面说过的废话都可以忘掉。台子就是进度。</p>',
        k: '状态 = 对过去的最小总结。', ks: '状态就是“走到哪一步了”。', y: { w: '让电路按步骤做事。', d: '把需要记住的情况列成有限个状态。', u: '日常：密码锁、售货机。工厂：PLC 的顺序功能图（步与转换）。' } },
      { t: '来一个 1：S0 → S1', q: '输入决定球往哪跳？',
        hard: '<p>每个时钟沿读一位输入 X。S0 下收到 1 转到 S1，收到 0 留在 S0。状态只在时钟沿改变。</p>',
        soft: '<p>每打一下节拍看一个新数字：对上了，球就往前跳一格。</p>',
        k: '时钟沿 + 输入 → 下一状态。', ks: '打一拍，看一个数，决定跳不跳。' },
      { t: '凑成 101：输出', q: '什么时候算找到了？',
        g: { q: '在 S2（已收到 10）时又来一个 1，下一状态应是？', o: ['回到 S0', '去 S1，因为这个 1 可以当下一组的开头', '停在 S2'], a: 1, why: '允许重叠时，最后这个 1 同时是下一组 101 的第一个字符。' },
        gs: { q: '球在第三个台子（已经对上 1、0），又来一个 1。它该跳到哪？', o: ['回到第一个台子', '跳到第二个台子，这个 1 能当下一轮的开头', '停在第三个台子'], why: '这个 1 一身两用：凑齐了这一回，又开了下一回的头。' },
        hard: '<p>S2 下收到 1：输出 Z = 1，同时转到 S1 而不是 S0，这样 10101 能识别出两次。</p>',
        soft: '<p>第三个数也对上了，灯亮。这个 1 还能当下一轮的开头，所以球跳回第二个台子。</p>',
        k: '输出可以出现在转移的瞬间。', ks: '凑齐的那一下，灯就亮。' },
      { t: '走错一步', q: '对到一半错了怎么办？',
        hard: '<p>S1 下收到 1：仍在 S1（连续的 1，最后一个仍可作开头）。S2 下收到 0："100"没有任何可用的后缀，回到 S0。</p>',
        soft: '<p>对错了不一定全部重来：看看刚才的尾巴还能不能接着用。</p>',
        k: '退回到"还能用上的最长部分"。', ks: '错了不一定从头来。', mis: '"错一个就回起点。" 会漏掉像 1101 里的 101。' },
      { t: '换成寄存器和门', q: '这几个台子在电路里是什么？',
        hard: '<p>三个状态用两个触发器编码（00、01、10）。组合逻辑由现状态和 X 算出次态与输出，时钟沿把次态装进触发器。任何状态机都是这个结构：<b>状态寄存器 + 次态逻辑 + 输出逻辑</b>。</p>',
        soft: '<p>台子的号码用两盏小灯记着。一套固定的规则看灯、看新数字，决定下一拍哪盏亮。</p>',
        k: '寄存器记现状态，组合逻辑算下一步。', ks: '两盏灯记着，一套规则管着。' }
    ],
    build(W) {
      const T = W.T, G = new T.Group(); W.add(G);
      const POS = [[-4.6, 0, 1], [0, 0, -2], [4.6, 0, 1]];
      const pads = POS.map(p => { const m = new T.Mesh(new T.CylinderGeometry(1.35, 1.35, 0.6, 32), W.mat(0x5a6478)); m.position.set(p[0], -0.6, p[2]); G.add(m); return m; });
      const ball = new T.Mesh(new T.SphereGeometry(0.65, 28, 18), W.mat(0xff5a4a)); G.add(ball);
      const lamp = new T.Mesh(new T.SphereGeometry(0.55, 24, 16), new T.MeshBasicMaterial({ color: 0x333a55 })); lamp.position.set(0, 2.6, 1.5); G.add(lamp);
      const bitsG = [0, 1].map(i => { const m = new T.Mesh(new T.BoxGeometry(0.9, 0.9, 0.9), new T.MeshBasicMaterial({ color: 0x333a55 })); m.position.set(-0.6 + i * 1.2, -0.3, 3.4); G.add(m); return m; });
      const SEQ = ['0', '1', '101', '11001', '10101'];
      let step = 0, t = 0;
      return {
        step(i) { step = i; t = 0; },
        update(dt) {
          t += dt;
          const str = SEQ[step], P = 1.8, k = Math.floor(t / P) % (str.length + 1), ph = (t % P) / P;
          const tr = run(str), cur = k < str.length ? tr[k] : null;
          /* 读完一串后多走一拍"复位"，球跳回 S0 */
          const last = tr[str.length - 1].n, from = cur ? cur.s : last, dest = cur ? cur.n : 0;
          const u = ph > 0.35 && (cur || from !== 0) ? Math.min(1, (ph - 0.35) / 0.4) : 0;
          const now = u >= 1 ? dest : from;                                  /* 台子、标签、读数用同一个状态 */
          const a = POS[from], b = POS[dest];
          const x = a[0] + (b[0] - a[0]) * u, z = a[2] + (b[2] - a[2]) * u;
          ball.position.set(x, 0.3 + Math.sin(u * Math.PI) * 2.2 + (from === dest && u > 0 && u < 1 ? Math.sin(u * Math.PI) * 0.6 : 0), z);
          const hit = !!(cur && OUT[now][cur.x]);                            /* Mealy：当前状态 + 当前输入 */
          lamp.material.color.setHex(hit ? 0xffd166 : 0x333a55);
          bitsG.forEach((m, i) => { m.visible = step === 4; m.material.color.setHex(now >> (1 - i) & 1 ? 0xffd166 : 0x333a55); });
          pads.forEach((p, i) => p.material.color.setHex(i === now ? 0x4f7cff : 0x5a6478));
          const DESC = [{ h: 'S0：还没匹配', s: 'S0：还没开头' }, { h: 'S1：已收到 1', s: 'S1：对上第一个' }, { h: 'S2：已收到 10', s: 'S2：对上两个' }];
          POS.forEach((p, i) => W.label('p' + i, DESC[i], [p[0], -1.55, p[2]], i === now ? 'volt' : 'dim'));
          W.label('z', hit ? { h: 'Z = 1', s: '认出来了' } : { h: 'Z = 0', s: '还没认出' }, [0, 3.6, 1.5], hit ? 'cur' : 'dim');
          W.label('code', { h: 'Q_1 Q_0 = ' + SD.bin(now, 2), s: $t`两盏小灯：${SD.bin(now, 2)}` }, [0, -1.4, 3.4], 'blue'); if (W.labels.code) W.labels.code.on = step === 4;
          W.label('rst', { h: '复位：回到 S0', s: '复位：从头再来' }, [0, 1.3, 1], 'cur'); if (W.labels.rst) W.labels.rst.on = !cur && last !== 0;
          W.hud(M3D.rows([['输入串', str], ['现在读', cur ? String(cur.x) : '—'], ['状态', NAME[now]]]));
        },
        skin() { }
      };
    }
  });

  Course.chapter({
    id: 'ch8', n: 8, lite: true, t: '状态机', nav: '状态机', de: 'Endliche Automaten (Schaltwerke)', s: '按步骤做事的电路', pre: ['ch6'],
    h: '状态机：让电路记住"做到哪一步了"',
    lede: ['计数器只会按固定顺序走。很多控制任务要根据输入决定下一步：红绿灯、售货机、通信协议。描述和设计这类电路的工具是有限状态机。本章讲状态图、状态表、Moore 与 Mealy、编码和化简，以及完整的设计流程。', '让电路像人一样"记着做到哪一步了，听到什么就换到哪一步"。'],
    open: {
      q: ['一个按钮控制一盏台灯：按一下亮，再按一下灭。两次输入一模一样（都是"按一下"），输出却不同。有人想只用与门、或门、非门做出来，门加得再多也不行。为什么？', '台灯按一下亮，再按一下灭。同样是“按一下”，结果却相反。只用与门、或门、非门，为什么做不出来？'],
      o: ['门的延迟太大', '组合电路的输出只由当前输入决定，分不出第几次按', '需要更高的电源电压'], a: 1,
      ans: ['组合电路没有记忆：同样的输入一定给同样的输出。要让"同样的按下"产生不同结果，电路必须记住自己现在是开还是关，这个记住的量就是<b>状态</b>。台灯是最小的状态机：两个状态，一个输入事件，每次事件换到另一个状态。', '门电路只看眼前。要知道"这是第几下"，就得有记性。记着"现在亮着还是灭着"，下次按才知道该干什么。'],
      can: [['把一段控制要求画成状态图和状态表。', '电路怎么记住“做到哪一步了”？'], ['Moore 和 Mealy 两种输出方式的区别。', '同一个输入，结果为什么能不一样？'], ['从状态图一步步做出触发器和门的电路。', '红绿灯这类按步骤办事的东西是怎么转的？']]
    },
    kp: ['状态与状态图', 'Moore 与 Mealy', '状态表与状态编码', '状态化简', '同步时序设计流程', '时序电路分析'],
    link: [['《LE-EA》：电机启停与保护逻辑就是状态机', '../电力电子与电气传动入门/index.html']],
    story: 'fsm',
    intu: {
      p: [['状态机由三部分组成：<b>状态寄存器</b>存现状态；<b>次态逻辑</b>根据现状态和输入算下一状态；<b>输出逻辑</b>给出输出。时钟沿到来时次态变成现态。', '状态机就两样东西：记性（现在在哪一步）和规则（听到什么去哪一步）。'],
        ['设计的难点不在画门电路，而在<b>想清楚需要哪些状态</b>。每个状态代表一种"过去发生过的情况"，凡是将来行为相同的情况可以合并。', '为什么只记“哪一步”就够？往后该怎么做只看现在走到哪，不用管是怎么走来的。']],
      why3: ['状态机', ['要求"根据先后顺序"做出反应。', '同一个动作，先后不同结果不同。'], ['用有限个状态穷举所有情况。', '把每一步都写清楚。'], ['自动售货机、洗衣机程序。', 'PLC 顺序控制、通信协议解析、电机启动顺序。']]
    },
    eq: [
      ['S^{+} = f(S, X)', '次态函数；S^{+} 表示下一状态'],
      ['Moore：Z = g(S)', '输出只看状态'],
      ['Mealy：Z = g(S, X)', '输出看状态和输入'],
      ['n ≥ ⌈log_2 M⌉', 'M 个状态至少需要 n 个触发器（二进制编码）'],
      ['独热编码：n = M', '每个状态一个触发器，逻辑简单']
    ],
    ana: { p: ['像售货机：它只记着“已经投了几块钱”，不管你是分几次投的。再投一枚，看记着的数和这枚币，决定出不出货。'], rows: [['状态', '已经投了多少钱'], ['输入', '刚投的这枚币'], ['规则', '够了就出货，不够接着等'], ['时钟', '每投一次']] },
    w: [
      { title: '101 序列检测器：一位一位喂进去', lite: { stat: ['现在的状态', '识别到的次数'], hide: ['tbl', 'plot'] }, ui: 'row / dia / tbl / plot / stats / take',
        how: ['按 0 或 1 给机器喂一位。状态图里红圈是现状态，红箭头是刚走过的转移，箭头上写"输入 / 输出"；下表是同一件事。试试 10101。', '它要认出暗号 1、0、1。已经按过 1、0，红圈停在第三个圈。再按“输入 1”，看它认出来：每个圈记着暗号对到哪了。'],
        ana: '像门禁对密码：对一位进一格，错了退到还能接上的地方。',
        guess: { q: ['依次输入 1 0 1 0 1，输出几次 1？', '先点“复位”，再依次按 1、0、1、0、1。会认出几回？'], o: ['1 次', '2 次', '3 次'], a: 1, why: ['第 3 位和第 5 位各一次，中间的 1 重复使用。', '第 3 下和第 5 下各一回，中间那个 1 用了两次。'] },
        try: [['输入 1、0、1、0、1。', '第 3、5 拍 Z = 1。'], ['复位后输入 1、1、0、1。', '连续的 1 不影响：第 4 拍 Z = 1。']],
        why3: ['序列检测', ['数据是一位一位来的，看不到"整体"。', '字母一个一个来。'], ['用状态记住匹配进度。', '记着对到第几个了。'], ['手机解锁图案。', '串行通信里找帧头。']],
        init(ui) {
          const T = SD.table(ui.tbl, ['现态', '含义', 'X=0 → 次态 / Z', 'X=1 → 次态 / Z'], [['S0', '还没匹配', 'S0 / 0', 'S1 / 0'], ['S1', '已收到 1', 'S2 / 0', 'S1 / 0'], ['S2', '已收到 10', 'S0 / 0', 'S1 / 1']]);
          ui.row.classList.add('chips'); ui.row.innerHTML = `<button type="button" data-x="0">${$t('输入 0')}</button><button type="button" data-x="1">${$t('输入 1')}</button><button type="button" data-x="r">${$t('复位')}</button>`;
          const W = U.wave(ui.plot, { rows: [{ k: 'X' }, { k: 'S', l: '状态', bus: true }, { k: 'Z', c: 'red' }], n: 18 });
          const D = diagram(ui.dia, ui.id);
          let s = 0, n = 0, last = '—', z = 0, edge = null, touched = false;
          function show() {
            T.hl(s); D(s, edge);
            U.stats(ui.stats, [{ l: '现在的状态', v: NAME[s], cls: 'hot' }, { l: '刚才的输入', v: last }, { l: '输出 Z', v: String(z), cls: z ? 'ok' : '' }, { l: '识别到的次数', v: String(n) }]);
            ui.take.innerHTML = KIT.sub(z ? $t('刚刚凑齐了 101。注意状态去了 S1：这个 1 还能接着用。') : [$t('等一个 1 开头。'), $t('有了 1，等 0。'), $t('有了 10，再来 1 就成功。')][s]);
          }
          const feed = x => { z = OUT[s][x]; W.push({ X: x, S: NAME[s], Z: z }); edge = [s, x]; s = NEXT[s][x]; n += z; last = String(x); show(); };
          const zero = () => { s = 0; n = 0; z = 0; last = '—'; edge = null; W.clear(); };
          const boot = () => { if (touched) return; zero(); if (document.documentElement.dataset.mode === 'soft') { feed(1); feed(0); } else show(); };      /* 软核打开时先喂 1、0：红圈停在第三格，再按一个 1 就认出来 */
          ui.row.addEventListener('click', e => { const b = e.target.closest('button[data-x]'); if (!b) return; touched = true; if (b.dataset.x === 'r') { zero(); show(); } else feed(+b.dataset.x); });
          new MutationObserver(boot).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
          boot();
        } },
      { title: 'Moore 和 Mealy：同一个任务的两种写法', only: 'hard', ui: 'chips / plot / stats / take',
        how: ['两种机器读同一串输入。Mealy 的输出在状态上叠加当前输入，输入一到就变；Moore 要多一个状态 S3，在下一个时钟周期才输出。', '一个是"碰到就喊"，一个是"站稳了再喊"。'],
        ana: '抢答器一碰就响，和裁判确认后才亮灯。',
        guess: { q: '实现同一个序列检测，哪种通常状态更少？', o: ['Moore', 'Mealy', '一定一样'], a: 1, why: 'Mealy 把信息放在转移上，不必为"刚刚成功"单开一个状态。' },
        try: [['选第一组输入。', 'Moore 的 Z 比 Mealy 晚半拍左右出现，且宽度正好一个周期。'], ['选带毛刺的输入。', 'Mealy 的 Z 会跟着输入毛刺抖动，Moore 不会。']],
        why3: ['两类输出', ['输出快慢和是否干净要取舍。', '快一点还是稳一点。'], ['Mealy 快且省状态，Moore 输出与时钟对齐。', '按需要选。'], ['按键提示音与确认灯。', '控制执行机构时常用寄存后的 Moore 输出，避免毛刺驱动负载。']],
        init(ui) {
          let glitch = false;
          U.chips(ui.chips, [{ k: '0', label: '干净的输入 1 0 1 0 1 1' }, { k: '1', label: '两拍之间有毛刺' }], k => { glitch = k === '1'; go(); }, '0');
          const W = SD.wave(ui.plot, [{ k: 'CLK' }, { k: 'X' }, { k: 'Mealy', l: 'Mealy 的 Z', c: 'blue' }, { k: 'Moore', l: 'Moore 的 Z', c: 'red' }], {}, 24);
          function go() {
            const inp = '101011', CLK = [], X = [], A = [], B = [];
            let s = 0, hitPrev = 0;
            for (let k = 0; k < 6; k++) {
              const x = +inp[k];
              for (let j = 0; j < 4; j++) {
                const xv = glitch && j === 2 && k === 3 ? 1 - x : x;        /* 状态已到 S2，输入上冒出一个毛刺 */
                CLK.push(j >= 2 ? 1 : 0); X.push(xv);
                /* 时钟沿在每拍的第 3 格 */
                if (j === 2) { hitPrev = OUT[s][x]; s = NEXT[s][x]; }
                A.push(OUT[s][xv]); B.push(hitPrev);
              }
            }
            W.set({ CLK, X, Mealy: A, Moore: B }).show(24);
            const n = a => a.reduce((m, v, i) => m + (v && !a[i - 1] ? 1 : 0), 0);
            U.stats(ui.stats, [{ l: 'Mealy 输出脉冲数', k: 'Mealy 输出', v: String(n(A)) }, { l: 'Moore 输出脉冲数', k: 'Moore 输出', v: String(n(B)), cls: 'hot' }]);
            ui.take.innerHTML = KIT.sub(glitch ? $t('输入在时钟沿之前的抖动会直接出现在 Mealy 输出上；Moore 只在时钟沿更新，不受影响。') : $t('Mealy 的脉冲出现在时钟沿之前（输入一到就有），Moore 的脉冲出现在时钟沿之后，持续整整一个周期。'));
          }
          go();
        } },
      { title: '十字路口红绿灯', lite: { stat: ['南北方向', '东西方向'], hide: ['plot'] }, ui: 'row / tbl / plot / stats',
        how: ['四个状态循环：南北绿、南北黄、东西绿、东西黄。绿灯停 3 拍，黄灯 1 拍。"有车请求"没来时停在南北绿。', '按“来一个时钟”走一拍。不点“东西有车”，它一直让南北走；点了再走，看灯一步步换。它记着现在轮到哪一步。'],
        ana: '值班交警：没有车过来就不换灯。',
        guess: { q: ['要表示"绿灯停 3 拍"，最直接的做法是？', '绿灯要亮满 3 拍。电路怎么知道已经亮了几拍？'], o: ['把绿灯拆成 3 个状态或加一个计时计数器', '把时钟调慢', '多接几个门'], a: 0, why: ['状态机只在时钟沿转移；停留时间要靠状态个数或计数器来记。', '它得自己数着：多留几格记性，一拍记一下。'] },
        try: [['不请求，连走 4 步。', '一直停在南北绿。'], ['按下"东西有车"，连走几步。', '依次经过黄灯、东西绿、东西黄，再回到南北绿。']],
        why3: ['控制时序', ['多个动作要按固定先后、按条件切换。', '谁先谁后不能乱。'], ['状态机加计数器描述时间和条件。', '一步一步按规矩换。'], ['路口信号灯。', '冲压机、传送带的联锁顺序控制。']],
        init(ui) {
          const NAMES = ['南北绿', '南北黄', '东西绿', '东西黄'], DUR = [3, 1, 3, 1], LAMP = [['绿', '红'], ['黄', '红'], ['红', '绿'], ['红', '黄']];
          const T = SD.table(ui.tbl, ['状态', '南北灯', '东西灯', '离开条件'], NAMES.map((n, i) => [n, LAMP[i][0], LAMP[i][1], ['满 3 拍且东西有请求', '1 拍', '满 3 拍', '1 拍'][i]]));
          ui.row.classList.add('chips'); ui.row.innerHTML = `<button type="button" data-a="c">${$t('来一个时钟 ▶')}</button><button type="button" data-a="q">${$t('东西有车')}</button><button type="button" data-a="r">${$t('复位')}</button>`;
          const W = U.wave(ui.plot, { rows: [{ k: 'req', l: '请求' }, { k: 'S', l: '状态', bus: true }], n: 16 });
          let s = 0, t = 1, req = 0;
          const show = () => { T.hl(s); U.stats(ui.stats, [{ l: '南北方向', v: $t(LAMP[s][0]), cls: s < 2 ? 'ok' : 'hot' }, { l: '东西方向', v: $t(LAMP[s][1]), cls: s >= 2 ? 'ok' : 'hot' }, { l: '本状态还剩', v: s === 0 && t >= 3 && !req ? $t('等请求') : String(DUR[s] - Math.min(t, DUR[s]) + 1) }]); };
          ui.row.addEventListener('click', e => {
            const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'q') req = 1;
            else if (a === 'r') { s = 0; t = 1; req = 0; W.clear(); }
            else { W.push({ req, S: $t(NAMES[s]) }); if (t >= DUR[s] && (s !== 0 || req)) { s = (s + 1) % 4; t = 1; if (s === 2) req = 0; } else t++; }
            show();
          });
          show();
        } },
      { title: '从状态图到电路', only: 'hard', ui: 'sch / row / plot / stats / take',
        how: ['101 检测器用两个 D 触发器：S0 = 00，S1 = 01，S2 = 10。化简得 D_0 = X，D_1 = !{X}·Q_0，Z = X·Q_1。点 X，再来时钟。', '上一张表的规则，翻译成两个记性加几个门。'],
        ana: '规则表被"刻"进了门电路里。',
        guess: { q: '状态 11 在本设计中没用到，化简时它的次态和输出当作什么？', o: ['无关项', '必须是 0', '必须回到 S0'], a: 0, why: '作无关项可以让表达式更简单；但要检查万一进入 11 能否回到主循环。' },
        try: [['依次设 X = 1、0、1，每次设好后来一个时钟。', '第三拍（设好 X = 1、时钟到来前）Z = 1。'], ['对照上面的表走一遍。', 'Q_1 Q_0 与状态一一对应。']],
        why3: ['设计流程', ['凭感觉接门容易漏情况。', '想到哪接到哪会错。'], ['状态图 → 状态表 → 编码 → 化简 → 电路，一步一步可检查。', '照着流程抄。'], ['任何带步骤的小控制器。', '数字电路课的必考题，也是写 HDL 状态机的底子。']],
        init(ui) {
          const S = Sch(ui.sch, { w: 41, h: 18, alt: '101 序列检测器电路', wires: [
            [[4, 2], [18, 2]], [[5.5, 2], [5.5, 6], [7, 6]], [[5.5, 6], [5.5, 15], [31, 15]],
            [[12, 6], [13, 6], [13, 7], [15, 7]],
            [[23, 2], [25, 2], [25, 4.5], [14, 4.5], [14, 9], [15, 9]],
            [[20, 8], [24, 8]],
            [[4, 17], [17, 17], [17, 3], [18, 3]], [[17, 11], [22, 11], [22, 9], [24, 9]],
            [[29, 8], [30, 8], [30, 13], [31, 13]], [[36, 14], [38, 14]]],
            parts: [{ id: 'X', k: 'IN', at: [4, 2], l: 'X', v: 1 }, { id: 'CK', k: 'IN', at: [4, 17], l: 'CLK', v: 0, fix: true },
              { id: 'n', k: 'NOT', at: [7, 6] }, { id: 'a', k: 'AND', at: [15, 8] },
              { id: 'f0', k: 'BOX', at: [19, 1], w: 3, ff: 'D', nc: true, name: 'Q0' }, { id: 'f1', k: 'BOX', at: [25, 7], w: 3, ff: 'D', nc: true, name: 'Q1' },
              { id: 'z', k: 'AND', at: [31, 14] }, { id: 'Z', k: 'OUT', at: [38, 14], l: 'Z' }] });
          const W = U.wave(ui.plot, { rows: [{ k: 'X' }, { k: 'Q1', l: 'Q_1' }, { k: 'Q0', l: 'Q_0' }, { k: 'Z', c: 'red' }], n: 20 });
          const code = () => S.q('f1.Q') * 2 + S.q('f0.Q');
          const show = () => {
            const c = code(), z = S.q('Z');
            U.stats(ui.stats, [{ l: '现在的状态', v: (NAME[c] || $t('无效')) + $t('（') + SD.bin(c, 2) + $t('）'), cls: 'hot' }, { l: '输出 Z', v: String(z), cls: z ? 'ok' : '' }]);
            ui.take.innerHTML = KIT.sub($t`时钟沿到来后：Q_1 变为 ${S.q('X') ? 0 : S.q('f0.Q')}，Q_0 变为 ${S.q('X')}。`);
          };
          const step = () => { W.push({ X: S.q('X'), Q1: S.q('f1.Q'), Q0: S.q('f0.Q'), Z: S.q('Z') }); S.set({ CK: 1 }); S.set({ CK: 0 }); show(); };
          const reset = () => { S.set({ CK: 0 }); S.reset(); W.clear(); show(); };
          SD.stepper(ui.row, step, reset, '来一个时钟 ▶');
          S.on = show; reset();
        } },
      { title: '状态化简：哪两个状态其实是一个', adv: true, ui: 'chips / tbl / stats / take',
        how: ['两个状态若在每种输入下输出相同、次态也等价，就可以合并。逐步看一个 5 状态表怎样缩成 3 状态。', '两个台子要是"以后的表现一模一样"，留一个就够。'],
        ana: '两张内容完全一样的纸条，扔掉一张。',
        guess: { q: '判断两个状态等价，首先看什么？', o: ['输出是否相同', '名字是否相近', '编码是否相邻'], a: 0, why: '输出不同的状态一定不等价。' },
        try: [['依次点三个步骤。', 'D 并入 B，E 并入 C。']],
        why3: ['状态化简', ['多余状态意味着多余的触发器和门。', '多记了没用的东西。'], ['用最少状态实现同样行为。', '合并一样的。'], ['整理重复的操作步骤。', '压缩控制器规模。']],
        init(ui) {
          const FULL = [['A', 'B / 0', 'C / 0'], ['B', 'D / 0', 'E / 0'], ['C', 'B / 0', 'A / 1'], ['D', 'B / 0', 'E / 0'], ['E', 'D / 0', 'A / 1']];
          const STAGE = [
            { rows: FULL, n: 5, hl: [], t: '原始状态表。输出列分成两类：X = 1 时输出 1 的只有 C、E。' },
            { rows: FULL, n: 5, hl: [2, 4], t: 'C 与 E：输出相同；次态 X=0 时分别是 B、D，X=1 时都是 A。只要 B 与 D 等价，C 与 E 就等价。' },
            { rows: FULL, n: 5, hl: [1, 3], t: 'B 与 D：输出相同；X=0 时次态 D、B（就是它们自己这一对），X=1 时都是 E。因此 B ≡ D，从而 C ≡ E。' },
            { rows: [['A', 'B / 0', 'C / 0'], ['B', 'B / 0', 'C / 0'], ['C', 'B / 0', 'A / 1']], n: 3, hl: [], t: '用 B 代替 D、C 代替 E。再检查：A 与 B 的次态、输出完全相同，A ≡ B。' },
            { rows: [['A', 'A / 0', 'C / 0'], ['C', 'A / 0', 'A / 1']], n: 2, hl: [], t: '把 B 并入 A，只剩两个状态，一个触发器就够。' }
          ];
          const T = SD.table(ui.tbl, ['现态', 'X=0 次态/Z', 'X=1 次态/Z'], FULL);
          const show = i => { const s = STAGE[i]; T.set(s.rows).hl(s.hl.length ? s.hl : null); U.stats(ui.stats, [{ l: '化简后状态数', v: String(s.n), cls: 'hot' }, { l: '需要的触发器', v: String(Math.ceil(Math.log2(s.n))) }]); ui.take.innerHTML = KIT.sub($t(s.t)); };
          U.chips(ui.chips, [{ k: '0', label: '原表' }, { k: '1', label: '看 C、E' }, { k: '2', label: '看 B、D' }, { k: '3', label: '合并' }, { k: '4', label: '再查一遍' }], k => show(+k), '0');
          show(0);
        } }
    ],
    derive: [
      ['① 设计流程：', '分析要求 → 定义状态 → 画状态图 → 列状态表 → 化简 → 状态编码 → 选触发器、求驱动方程和输出方程 → 画电路 → 检查自启动。'],
      ['② 101 检测器的编码与化简：', '取 S0 = 00、S1 = 01、S2 = 10，11 作无关项。由次态表得：<span class="f">D_1 = !{X}·Q_0　　D_0 = X　　Z = X·Q_1</span>无关项省了什么：若硬要求状态 11 的次态是 00，D_1 就要写成 !{X}·!{Q_1}·Q_0，与门多一个输入。'],
      ['为什么状态不能少于 3 个：', 'S0、S1、S2 两两分得开。喂一个 1，只有 S2 输出 1；喂 0、1 两位，S1 第二位输出 1，S0 不输出。喂同一串输入、输出不同的两个状态不能合并，所以至少 3 个状态，也就是至少 2 个触发器。'],
      ['③ 自启动检查：', '进入 11 时：D_1 = !{X}，D_0 = X，即下一拍到 10 或 01，都在主循环内。<br>只查次态还不够：停在 11 时若 X = 1，Z = X·Q_1 = 1，会误报一次。要连这一拍也干净，改用 Z = X·Q_1·!{Q_0}。'],
      ['④ 时序电路分析（反过来）：', '由电路写驱动方程与输出方程 → 代入触发器特性方程得次态方程 → 列状态表 → 画状态图 → 说明功能。'],
      ['⑤ 编码的选择：', '二进制编码省触发器；格雷编码相邻状态只变一位；独热编码触发器多、逻辑浅，FPGA 里常用。']
    ],
    ex: [
      { t: '台灯的状态机', stem: '一个按钮脉冲 P（每按一次持续恰好一个时钟周期）控制台灯：按一下亮，再按一下灭。设计之。',
        fig: el => { SD.table(el, ['现态 Q', 'P=0 → Q^{+}', 'P=1 → Q^{+}', '输出 L'], [[0, 0, 1, 0], [1, 1, 0, 1]]); },
        sol: ['状态只需两个：灭（Q = 0）、亮（Q = 1）。', '由表得 Q^{+} = P ⊕ Q，即 D = P ⊕ Q。', '输出 L = Q，是 Moore 型。', '检验：实际按钮脉冲远长于时钟周期且会抖动，要先消抖并做边沿检测，否则灯会快速翻转。'],
        end: '为什么题目要求 P 只持续一个周期：D = P ⊕ Q 在每个时钟沿都生效，P = 1 期间灯每拍翻一次。时钟 1 kHz、手指按住 0.2 s，灯要翻 200 次，最后是亮是灭只看翻了奇数次还是偶数次。' }
    ],
    mis: [['状态个数就是触发器个数', ['二进制编码时 n 个触发器可表示 2^n 个状态；只有独热编码才一一对应。', '两盏灯就有四种亮法，能记四步。']],
      ['Mealy 和 Moore 随便换，结果一模一样', ['输出的出现时刻不同，Mealy 可能早一个周期并带毛刺。接口时序要按实际需要选。', '喊得早晚不一样。'], 'hard'],
      ['没用到的状态不用管', ['上电或干扰可能进入无效状态，要确认能回到主循环，必要时加复位。', '万一走到地图外面，要有路回来。'], 'hard'],
      ['按钮可以直接当状态机输入', ['异步输入要先同步（两级触发器），机械按钮还要消抖和取边沿。', '手按一下很"长"，机器会以为按了很多下。']]],
    flow: [['定状态', '需要记住哪些情况', '分几步'], ['状态图和表', '每个状态对每种输入去哪', '画圈画箭头'], ['编码化简', '选编码，卡诺图求 D', '翻译成 0 和 1'], ['电路与检查', '寄存器 + 逻辑，查自启动', '接好再试']],
    refs: {
      cn: '"数字电子技术基础"的时序逻辑电路分析与设计：驱动方程、状态方程、状态转换表与状态图、状态化简与分配、自启动。',
      de: '"Digitaltechnik" 的 Schaltwerke / Automaten：Moore- und Mealy-Automat, Zustandsgraph, Zustandsfolgetabelle, Zustandsminimierung, Entwurfsablauf。',
      en: '"Digital Design" 的 finite state machines：state diagrams and tables, Moore vs Mealy, state reduction and assignment, design procedure。',
      diff: '德语里 Schaltnetz 指组合电路、Schaltwerk 指时序电路，容易看混。英美教材常用硬件描述语言写状态机，国内教材多从触发器和卡诺图手工设计。'
    },
    key: [['状态是对过去的最小总结', 'm3'], ['Moore 看状态，Mealy 还看输入', 'w1'], ['按固定流程：图 → 表 → 编码 → 化简 → 电路', 'w3']],
    sum: '状态机 = 状态寄存器 + 次态逻辑 + 输出逻辑；先定义状态，再列表、编码、化简，最后检查无效状态。',
    sumS: '记着走到哪一步，听到什么换哪一步。',
    cheat: [['S^{+} = f(S, X)', '次态'], ['Moore：Z = g(S)；Mealy：Z = g(S, X)', ''], ['n ≥ ⌈log_2 M⌉', '触发器个数'], ['D 触发器：D = Q^{+}', '驱动方程直接从次态表读'], ['等价：输出同、次态等价', '状态化简'], ['查无效状态能否回到主循环', '自启动']],
    quiz: [
      { q: '7 个状态用二进制编码至少要几个触发器？', o: ['2', '3', '7'], a: 1, why: '2^3 = 8 ≥ 7。' },
      { q: '101 检测器（允许重叠）对输入 1101011 输出几个 1？', o: ['1', '2', '3'], a: 1, why: '第 4 位和第 6 位。' },
      { q: '红绿灯电路一直在打拍子，但“东西有车”从没按过。灯会怎样？', o: ['照样轮流换', '一直停在南北绿', '全部熄灭'], a: 1, why: '它记着现在是南北绿。换灯的条件没来，就留在这一步。' },
      { q: '输出只由状态决定的是：', o: ['Moore 型', 'Mealy 型'], a: 0, why: '定义。', hard: true },
      { q: '两个状态输出不同，它们：', o: ['一定不等价', '可能等价'], a: 0, why: '等价要求任何输入序列下输出都相同。', hard: true }
    ]
  });
})();
