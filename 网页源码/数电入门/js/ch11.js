/* 第 11 章：HDL 与 FPGA。引入问题：a 和 b 互相赋值，C 里换不了，Verilog 里能换。 */
(function () {
  Gloss.add([
    [['FPGA'], '现场可编程门阵列：大量查找表、触发器和可编程连线，下载配置后变成指定的数字电路。', 'FPGA', 'field-programmable gate array', 11],
    [['查找表', 'LUT'], '用一小块存储器存真值表，输入当地址，读出即结果。', 'Look-up-Tabelle (LUT)', 'lookup table', 11],
    [['硬件描述语言', 'HDL'], '用文字描述电路结构和行为的语言，如 Verilog、VHDL。', 'Hardwarebeschreibungssprache', 'hardware description language', 11],
    [['综合'], '工具把 HDL 代码翻译成门、查找表和触发器的过程。', 'Synthese', 'synthesis', 11],
    [['仿真'], '在电脑里按时间推演电路的波形，用来检查设计。', 'Simulation', 'simulation', 11],
    [['非阻塞赋值'], 'Verilog 的 <=：先用旧值算完所有右边，时钟沿后一起更新。', 'nicht-blockierende Zuweisung', 'non-blocking assignment', 11]
  ]);
  (window.SOFTSTAT = window.SOFTSTAT || {}).ch11 = { '当前输出': '查出来的答案', '配置值': '抽屉里装的那串数', '时钟沿': '打了几下拍子', '第一级': '第一个记性', '第二级': '第二个记性', '当前拍': '演到第几拍', '计数值': '数到几', '推断出的器件': '工具给你造了什么', '输出': '灯' };
  if (!document.getElementById('hdl-css')) { const c = document.createElement('style'); c.id = 'hdl-css'; c.textContent = '.hdl{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:10px 12px;font:13px/1.55 ui-monospace,Consolas,monospace;overflow:auto;white-space:pre;margin:6px 0;text-align:left}.hdl-t{font-weight:700;font-size:13px}'; document.head.appendChild(c); }
  /* 代码要原样显示：^ 和 _ 写成实体，免得被当成上下标 */
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/_/g, '&#95;').replace(/\^/g, '&#94;');
  const pre = (title, lines) => `<div><div class="hdl-t">${title}</div><pre class="hdl">${esc(lines.join('\n'))}</pre></div>`;

  const CODE = {
    gate: [['module top(input a, b, c, output y);', '  assign y = (a & b) | c;', 'endmodule'],
      ['entity top is', "  port (a, b, c : in  std_logic;", '        y       : out std_logic);', 'end entity;', 'architecture rtl of top is', 'begin', '  y <= (a and b) or c;', 'end architecture;']],
    mux: [['module mux(input a, b, s, output y);', '  assign y = s ? b : a;', 'endmodule'],
      ['entity mux is', '  port (a, b, s : in  std_logic;', '        y       : out std_logic);', 'end entity;', 'architecture rtl of mux is', 'begin', "  y <= b when s = '1' else a;", 'end architecture;']],
    dff: [['module ff(input clk, rst, d,', '          output reg q);', '  always @(posedge clk)', "    if (rst) q <= 1'b0;", '    else     q <= d;', 'endmodule'],
      ['process (clk)', 'begin', '  if rising_edge(clk) then', "    if rst = '1' then q <= '0';", '    else              q <= d;', '    end if;', '  end if;', 'end process;']],
    cnt: [['module cnt(input clk, rst, en,', '           output reg [3:0] q);', '  always @(posedge clk)', '    if (rst)     q <= 0;', '    else if (en) q <= q + 1;', 'endmodule'],
      ['-- q : unsigned(3 downto 0)  (numeric_std)', 'process (clk)', 'begin', '  if rising_edge(clk) then', "    if rst = '1' then q <= (others => '0');", "    elsif en = '1' then q <= q + 1;", '    end if;', '  end if;', 'end process;']]
  };
  function circuit(el, k) {
    el.innerHTML = '';
    if (k === 'gate') return Sch(el, { w: 25, h: 9, alt: '与或电路', wires: [[[4, 2], [7, 2]], [[4, 4], [7, 4]], [[4, 7], [13, 7], [13, 5], [14, 5]], [[12, 3], [14, 3]], [[19, 4], [21, 4]]],
      parts: [{ id: 'a', k: 'IN', at: [4, 2], l: 'a', v: 1 }, { id: 'b', k: 'IN', at: [4, 4], l: 'b' }, { id: 'c', k: 'IN', at: [4, 7], l: 'c' }, { id: 'g', k: 'AND', at: [7, 3] }, { id: 'o', k: 'OR', at: [14, 4] }, { id: 'y', k: 'OUT', at: [21, 4], l: 'y' }] });
    if (k === 'mux') return Sch(el, { w: 30, h: 12, alt: '2 选 1 选择器', wires: [[[4, 2], [13, 2]], [[4, 6], [5, 6], [5, 5], [6, 5]], [[11, 5], [12, 5], [12, 4], [13, 4]], [[5, 6], [5, 8], [13, 8]], [[4, 10], [13, 10]], [[18, 3], [19, 3], [19, 5], [20, 5]], [[18, 9], [19, 9], [19, 7], [20, 7]], [[25, 6], [27, 6]]],
      parts: [{ id: 'a', k: 'IN', at: [4, 2], l: 'a', v: 1 }, { id: 's', k: 'IN', at: [4, 6], l: 's' }, { id: 'b', k: 'IN', at: [4, 10], l: 'b' }, { id: 'n', k: 'NOT', at: [6, 5] }, { id: 'g1', k: 'AND', at: [13, 3] }, { id: 'g2', k: 'AND', at: [13, 9] }, { id: 'o', k: 'OR', at: [20, 6] }, { id: 'y', k: 'OUT', at: [27, 6], l: 'y' }] });
    if (k === 'dff') return Sch(el, { w: 30, h: 10, alt: '带同步复位的 D 触发器', wires: [[[4, 2], [13, 2]], [[4, 5], [6, 5]], [[11, 5], [12, 5], [12, 4], [13, 4]], [[18, 3], [19, 3]], [[4, 8], [18, 8], [18, 4], [19, 4]], [[25, 3], [27, 3]]],
      parts: [{ id: 'd', k: 'IN', at: [4, 2], l: 'd', v: 1 }, { id: 'r', k: 'IN', at: [4, 5], l: 'rst' }, { id: 'ck', k: 'IN', at: [4, 8], l: 'clk' }, { id: 'n', k: 'NOT', at: [6, 5] }, { id: 'g', k: 'AND', at: [13, 3] }, { id: 'f', k: 'BOX', at: [20, 2], w: 4, ff: 'D', nc: true }, { id: 'q', k: 'OUT', at: [27, 3], l: 'q' }] });
    return Sch(el, { w: 22, h: 12, alt: '4 位计数器', wires: [[[4, 3], [8, 3]], [[4, 5], [8, 5]], [[4, 7], [8, 7]], [[14, 3], [18, 3]], [[14, 5], [18, 5]], [[14, 7], [18, 7]], [[14, 9], [18, 9]]],
      parts: [{ id: 'ck', k: 'IN', at: [4, 3], l: 'clk' }, { id: 'en', k: 'IN', at: [4, 5], l: 'en', v: 1 }, { id: 'r', k: 'IN', at: [4, 7], l: 'rst' },
        { id: 'u', k: 'BOX', at: [9, 1], w: 4, ps: 2, name: 'cnt', l: ['>C', 'EN', 'R'], r: ['Q3', 'Q2', 'Q1', 'Q0'], st0: { v: 0 }, seq: (i, s) => i.R === 1 ? { v: 0 } : i.EN === 1 ? { v: (s.v + 1) % 16 } : null, f: (i, s) => ({ Q3: s.v >> 3 & 1, Q2: s.v >> 2 & 1, Q1: s.v >> 1 & 1, Q0: s.v & 1 }) },
        ...[3, 2, 1, 0].map((n, i) => ({ id: 'q' + n, k: 'OUT', at: [18, 3 + 2 * i], l: 'q' + n }))] });
  }

  /* ---------- 3D：查找表、逻辑单元、布线、配置、流程 ---------- */
  M3D.story('fpga', {
    title: 'FPGA 不是在跑程序，是在改接线',
    wide: 1.3, cam: { target: [0, 0, 0], r: 16, th: 0.3, ph: 0.7 },
    steps: [
      { t: '查找表：背答案的小抽屉', q: '一个硬件怎么能"变成"任意一种门？',
        hard: '<p>4 输入查找表就是 16×1 位的存储器：4 个输入当地址，读出的那一位就是函数值。改存储内容，就换了一个逻辑函数。</p>',
        soft: '<p>16 个小抽屉，每个里面事先放好 0 或 1。输入是抽屉号，拉开就是答案。</p>',
        k: 'LUT = 存起来的真值表。', ks: '答案早写好了，查一下就行。' },
      { t: '查找表 + 触发器', q: '只有查找表，能做计数器吗？',
        g: { q: '只用查找表（组合逻辑），不加任何存储元件，能做出计数器吗？', o: ['能', '不能'], a: 1, why: '计数要记住当前值，需要触发器。' },
        gs: { q: '只有小抽屉，没有记事本。能做一个会数数的电路吗？', why: '数数要记住现在数到几，得有记事本。' },
        hard: '<p>基本逻辑单元里，查找表后面跟一个 D 触发器，可选择直接输出或寄存后输出。组合逻辑和时序逻辑就都有了。</p>',
        soft: '<p>小抽屉旁边配一个记事本：需要记住的就记一下，下一拍再用。</p>',
        k: '逻辑单元 = LUT + D 触发器。', ks: '小表负责算，记事本负责记。' },
      { t: '可编程的连线', q: '几万个单元怎么连起来？',
        hard: '<p>单元之间铺满导线，交叉处有受配置位控制的开关。"编程"主要就是决定哪些开关接通。布线延迟常常比查找表本身的延迟还大。</p>',
        soft: '<p>像城市道路网：路早就铺好了，配置决定每个路口往哪拐。</p>',
        k: '逻辑靠 LUT，连接靠开关矩阵。', ks: '路早铺好，只拨路口。' },
      { t: '下载配置', q: '断电再上电，电路还在吗？',
        hard: '<p>多数 FPGA 的配置位存在 SRAM 里，断电即失，上电时从外部 Flash 重新装载。CPLD 和部分 FPGA 把配置存在片内非易失存储器里。</p>',
        soft: '<p>多数芯片记接线的地方一断电就忘，所以每次开机，要把接线图重新抄进去一遍。</p>',
        k: 'SRAM 型 FPGA 上电要重新配置。', ks: '断电就忘，开机重抄。', y: { w: '同一块板子要能换功能。', d: '出厂后还能改硬件。', u: '通信设备、原型验证、工业相机。' } },
      { t: '从代码到芯片', q: '写下的几行字怎么变成接线？',
        hard: '<p>流程：HDL → <b>综合</b>（变成门、触发器）→ <b>布局布线</b>（放进具体单元并连线）→ 时序分析 → 生成配置文件下载。</p>',
        soft: '<p>先写说明书，工具把它换算成零件清单，再决定每个零件放哪、线怎么走。</p>',
        k: 'HDL 描述的是电路，不是一步步执行的指令。', ks: '写的是接线图，不是待办清单。', mis: '"Verilog 和 C 一样逐行执行。" 代码里的每一块都是同时存在、同时工作的电路。' }
    ],
    build(W) {
      const T = W.T, grp = () => { const g = new T.Group(); W.add(g); return g; };
      const box = (g, w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), W.mat(c)); m.position.set(x, y, z); g.add(m); return m; };
      const ball = (g, r, c) => { const m = new T.Mesh(new T.SphereGeometry(r, 16, 12), new T.MeshBasicMaterial({ color: c })); g.add(m); return m; };
      /* 0、1：16 格查找表（外加触发器） */
      const g0 = grp(), tbl = [0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0], cells = [];
      tbl.forEach((v, i) => cells.push(box(g0, 1, v ? 0.9 : 0.3, 1, 0x3b4466, ((i % 4) - 1.5) * 1.3 - 2.4, 0, ((i >> 2) - 1.5) * 1.3)));
      const ff = box(g0, 1.8, 1.6, 2.4, 0x3b4466, 3.6, 0.4, 0), wire = box(g0, 2.6, 0.12, 0.12, 0x8b97b5, 1.6, 0.4, 0), bit = ball(g0, 0.28, 0xffd166);
      /* 2、3：单元阵列和布线 */
      const g2 = grp(), blocks = [], hw = [], vw = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) blocks.push(box(g2, 1.5, 0.7, 1.5, 0x3b4466, (c - 1.5) * 2.6, 0, (r - 1.5) * 2.6));
      for (let k = 0; k < 3; k++) { hw.push(box(g2, 10.4, 0.08, 0.16, 0x4a5270, 0, 0, (k - 1) * 2.6)); vw.push(box(g2, 0.16, 0.08, 10.4, 0x4a5270, (k - 1) * 2.6, 0, 0)); }
      const route = [[-3.9, -2.6], [-2.6, -2.6], [-2.6, 0], [2.6, 0], [2.6, 2.6], [3.9, 2.6]];
      const pkt = ball(g2, 0.32, 0xffd166), segs = route.slice(1).map((p, i) => { const q = route[i], m = box(g2, Math.abs(p[0] - q[0]) || 0.22, 0.14, Math.abs(p[1] - q[1]) || 0.22, 0xd9822b, (p[0] + q[0]) / 2, 0.12, (p[1] + q[1]) / 2); return m; });
      /* 4：流程 */
      const g4 = grp(), stages = [-4.8, -1.6, 1.6, 4.8].map(x => box(g4, 2.2, 1.4, 2.2, 0x3b4466, x, 0, 0)), tok = ball(g4, 0.4, 0xffd166);
      [-3.2, 0, 3.2].forEach(x => box(g4, 1, 0.12, 0.12, 0x8b97b5, x, 0, 0));
      let step = 0, t = 0;
      const tag = (id, on, text, pos, cls) => { if (on) W.label(id, text, pos, cls); if (W.labels[id]) W.labels[id].on = on; };
      return {
        step(i) { step = i; t = 0; },
        update(dt) {
          t += dt;
          g0.visible = step <= 1; g2.visible = step === 2 || step === 3; g4.visible = step === 4;
          const a = Math.floor(t / 0.9) % 16;
          cells.forEach((m, i) => m.material.color.setHex(i === a ? 0xffd166 : tbl[i] ? 0x4f7cff : 0x3b4466));
          ff.visible = wire.visible = step === 1; bit.visible = step === 1;
          const ph = (t / 0.9) % 1; bit.position.set(0.3 + ph * 2.6, 0.4, 0);
          ff.material.color.setHex(tbl[(a + 15) % 16] ? 0x4f7cff : 0x3b4466);
          tag('addr', step <= 1, { h: $t('地址 ') + SD.bin(a, 4), s: $t`抽屉号 ${SD.bin(a, 4)}` }, [-2.4, 2.2, 0], 'volt'); tag('out', step === 0, { h: $t('读出 ') + tbl[a], s: $t`拿出 ${tbl[a]}` }, [1.6, 0.6, 0], 'cur'); tag('ff', step === 1, { h: 'D 触发器', s: '记事本' }, [3.6, 2.1, 0], 'cur');
          const cfg = step === 3 ? Math.min(16, Math.floor((t % 7) / 0.25)) : 16, on = step === 2 || cfg >= 16;
          blocks.forEach((m, i) => m.material.color.setHex(step === 3 ? (i < cfg ? 0x4f7cff : 0x2a3048) : [0, 5, 6, 15].includes(i) ? 0x4f7cff : 0x3b4466));
          segs.forEach(m => m.visible = on);
          const u = (t * 0.7) % 5, k = Math.floor(u), f = u - k, p = route[k], q = route[k + 1];
          pkt.visible = on; pkt.position.set(p[0] + (q[0] - p[0]) * f, 0.5, p[1] + (q[1] - p[1]) * f);
          tag('cfg', step === 3, cfg < 16 ? $t('装载配置 ') + cfg + ' / 16' : '开始工作', [0, 2.2, 0], 'cur');
          tag('rt', step === 2, '可编程开关决定走哪条路', [0, 1.8, 0], 'volt');
          const s = Math.floor(t / 1.2) % 4;
          stages.forEach((m, i) => m.material.color.setHex(i === s ? 0x4f7cff : 0x3b4466)); tok.position.set(-4.8 + 3.2 * s, 1.3, 0);
          ['HDL', '综合', '布局布线', '下载'].forEach((n, i) => tag('s' + i, step === 4, n, [-4.8 + 3.2 * i, -1.5, 0], i === s ? 'cur' : 'dim'));
          W.hud(M3D.rows(step === 0 ? [['LUT 内容', '16 位'], ['当前地址', SD.bin(a, 4)]] : step === 1 ? [['LUT 输出', String(tbl[a])], ['触发器 Q', String(tbl[(a + 15) % 16])]] : step === 2 ? [['使用单元', '4 / 16'], ['布线段', '5']] : step === 3 ? [['已装载', cfg + ' / 16']] : [['阶段', ['HDL', '综合', '布局布线', '下载'][s]]]));
        },
        skin() { }
      };
    }
  });

  Course.chapter({
    id: 'ch11', n: 11, lite: true, t: 'HDL 与 FPGA', nav: 'FPGA', de: 'VHDL, Verilog und FPGA', s: '用文字描述电路', pre: ['ch5', 'ch8', 'ch10'],
    h: '可编程逻辑与硬件描述语言：LUT、FPGA、Verilog 与 VHDL',
    hs: '换一张接线图，同一块芯片就变成另一个电路',
    lede: ['前面的电路都是一根线一根线画出来的。规模到几万个门，画图就不现实了。本章讲可编程器件怎样用查找表和可编程连线"变成"任意电路，以及怎样用硬件描述语言把电路写出来、仿真、综合。', '这一章讲怎样"写"出一块电路：写几行字，芯片里的接线就按它改。'],
    open: {
      q: ['寄存器 a = 3、b = 7。C 语言写 a = b; b = a; 结果两个都是 7。Verilog 在时钟沿上写 a <= b; b <= a; 却能把两个值交换，连临时变量都不要。为什么？', '两个格子，一个装 3，一个装 7。普通程序一句一句做“把 b 给 a，再把 a 给 b”，两个都成了 7。写给芯片的两句话看着差不多，两个数却交换了。为什么？'],
      o: ['Verilog 编译器偷偷加了临时变量', '两句描述的是两个同时动作的触发器，都在时钟沿采样对方的旧值', '这是个写错的代码，结果不确定'], a: 1,
      ans: ['这两行不是"先做第一步再做第二步"，而是两个触发器的接线说明：a 的 D 端接 b 的输出，b 的 D 端接 a 的输出。时钟沿到来时两个触发器<b>同时</b>采样对方沿前的值，于是交换。HDL 描述的是同时存在的电路。', '两个人同时把手里的东西递给对方，不需要先放到桌上。代码里写的是"谁的线接到谁"，不是先后顺序。'],
      can: [['解释 FPGA 为什么能实现任意数字电路。', '一块芯片怎么能“变成”各种电路？'], ['读懂基本的 Verilog / VHDL，知道它综合成什么。', '写几行字，为什么就变成了接线？'], ['分清非阻塞和阻塞赋值、仿真和综合。', '为什么要先在电脑里演一遍？']]
    },
    kp: ['LUT 与 FPGA 结构', '可编程器件分类', 'HDL 基本写法', '组合与时序描述', '阻塞与非阻塞赋值', '综合与仿真'],
    link: [['《过山车》：同样的控制，单片机靠程序，FPGA 靠电路', '../电子过山车/index.html']],
    story: 'fpga',
    intu: {
      p: [['FPGA 里有大量<b>查找表</b>、<b>触发器</b>和<b>可编程连线</b>。配置文件决定每个查找表存什么、哪些线接通，芯片就变成了指定的电路。', '一大盒通用积木加一张接线图，换图就换作品。积木里最要紧的是小表：换了表里的内容，就换了功能。'],
        ['<b>硬件描述语言</b>用文字描述电路。同一段代码可以拿去<b>仿真</b>（在电脑里看波形）和<b>综合</b>（生成真正的电路）。但不是所有语法都能综合。', '写下的是“谁接到谁”，不是一步步做的清单，所以各块电路同时干活。写好先在电脑里演一遍，再真正造出来。']],
      why3: ['可编程逻辑', ['做专用芯片周期长、费用高，功能又常要修改。', '开一次模很贵，改不起。'], ['用一块通用芯片实现任意数字电路。', '一块芯片想变什么变什么。'], ['可以反复擦写的黑板。', '原型验证、小批量设备、高速接口和信号处理。']]
    },
    eq: [
      ['k 输入 LUT = 2^k × 1 位存储', '真值表'],
      ['assign y = 表达式;　　→ 组合逻辑', 'Verilog'],
      ['always @(posedge clk) q <= d;　　→ D 触发器', ''],
      ['always @(*) 分支不全　　→ 锁存器', '通常是错误'],
      ['时序块用 <=，组合块用 =', '常用约定']
    ],
    ana: { p: ['盖楼图纸和施工。'], rows: [['HDL 代码', '图纸'], ['仿真', '在电脑里试走一遍'], ['综合和布线', '备料、确定位置、接水电'], ['配置下载', '按图装好']] },
    w: [
      { title: '查找表：改 16 个格子就换一种门', lite: { stat: ['当前输出'], chip: ['and', 'maj', ...[...Array(16).keys()].map(String)] }, ui: 'chips / sch / tb / stats',
        how: ['A 是地址最高位，D 是最低位。点输入端看读出哪一格；点表里的输出位可以改内容。', '四个开关拼出抽屉号，芯片只是把那个抽屉里的 0 或 1 拿出来。点下面的抽屉改里面的数，同一块硬件就成了另一种门。'],
        ana: '背乘法表的人不做乘法，只查记忆。',
        guess: { q: ['一个 4 输入查找表能实现多少种不同的逻辑函数？', '16 个抽屉，每个放 0 或 1。一共有多少种不同的放法？'], o: ['16', '256', '65536'], a: 2, why: ['16 个格子各有两种取值，2^{16} = 65536。', '每个抽屉两种选择，16 个抽屉就是 16 个 2 连乘：65536。'] },
        try: [['选"4 输入与"。', '只有地址 1111 那一格是 1。'], ['选"多数"。', '至少三个 1 时输出 1，电路结构没变，只换了内容。']],
        why3: ['LUT', ['固定的门没法出厂后再改。', '焊死的门改不了。'], ['用存储器模拟任意组合函数。', '存什么就是什么。'], ['可替换内容的密码本。', 'FPGA 的基本组合单元。']],
        init(ui) {
          const f = { and: a => a === 15 ? 1 : 0, xor: a => SD.ones(a) & 1, maj: a => SD.ones(a) >= 3 ? 1 : 0 };
          let tb = [...Array(16)].map((_, a) => f.and(a));
          const S = Sch(ui.sch, { w: 22, h: 12, alt: '4 输入查找表', wires: [[[4, 3], [8, 3]], [[4, 5], [8, 5]], [[4, 7], [8, 7]], [[4, 9], [8, 9]], [[15, 3], [18, 3]]],
            parts: [...'ABCD'].map((n, i) => ({ id: n, k: 'IN', at: [4, 3 + 2 * i], l: n, v: 1 })).concat([
              { id: 'L', k: 'BOX', at: [9, 1], w: 5, ps: 2, name: 'LUT4', l: ['A', 'B', 'C', 'D'], r: ['Y'], f: i => ({ Y: tb[(i.A === 1) * 8 + (i.B === 1) * 4 + (i.C === 1) * 2 + (i.D === 1) * 1] }) },
              { id: 'Y', k: 'OUT', at: [18, 3], l: 'Y' }]) });
          ui.tb.classList.add('chips');
          const addr = () => S.q('A') * 8 + S.q('B') * 4 + S.q('C') * 2 + S.q('D');
          function draw() {
            const a = addr();
            ui.tb.innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:360px">${tb.map((v, k) => `<button type="button" data-k="${k}" aria-pressed="${k === a}">${SD.bin(k, 4)} → ${v}</button>`).join('')}</div>`;
            U.stats(ui.stats, [{ l: '当前输出', v: String(tb[a]), cls: 'hot' }, { l: '配置值', v: SD.hex(tb.reduce((s, v, k) => s | v << k, 0), 16) }]);
          }
          ui.tb.addEventListener('click', e => { const bt = e.target.closest('button[data-k]'); if (!bt) return; tb[+bt.dataset.k] ^= 1; S.eval(); draw(); });
          U.chips(ui.chips, [{ k: 'and', label: '4 输入与' }, { k: 'xor', label: '4 输入异或' }, { k: 'maj', label: '多数（至少 3 个 1）' }], k => { tb = [...Array(16)].map((_, a) => f[k](a)); S.eval(); draw(); }, 'and');
          S.on = draw; S.eval(); draw();
        } },
      { title: '同一个电路的两种写法：Verilog 和 VHDL', only: 'hard', ui: 'chips / v + h / sch / take',
        how: ['选一个例子，左右对照两种语言，下面是综合出来的电路，可以点输入端试。时钟要从 0 点到 1 才算一个上升沿。', '两种"方言"说同一件事，最后造出的电路一样。'],
        ana: '同一份菜谱的中文版和德文版。',
        guess: { q: 'assign y = s ? b : a; 综合出来是什么？', o: ['一段顺序执行的判断', '2 选 1 数据选择器', '触发器'], a: 1, why: '没有时钟，是纯组合电路。' },
        try: [['选"D 触发器"，改 d 后再点 clk。', 'q 只在 clk 上升沿才更新。'], ['选"计数器"，把 en 拨成 0 再给时钟。', '计数停住。']],
        why3: ['HDL', ['电路规模大了，画原理图无法维护。', '线太多，画不过来。'], ['用文字描述，工具自动生成电路。', '写出来，让工具去接线。'], ['建筑的参数化设计。', '芯片设计和 FPGA 开发；德国高校多教 VHDL，业界两种都用。']],
        init(ui) {
          const tips = { gate: '连续赋值描述组合逻辑：输入一变，输出跟着变。', mux: '条件运算符综合成数据选择器。', dff: '敏感列表里只有时钟沿，被赋值的量就成了触发器。', cnt: '加法器和寄存器一起被推断出来。' };
          U.chips(ui.chips, [{ k: 'gate', label: '与或门' }, { k: 'mux', label: '2 选 1' }, { k: 'dff', label: 'D 触发器' }, { k: 'cnt', label: '计数器' }], k => show(k), 'gate');
          function show(k) {
            ui.v.innerHTML = pre('Verilog', CODE[k][0]); ui.h.innerHTML = pre('VHDL', CODE[k][1]);
            circuit(ui.sch, k);
            ui.take.innerHTML = $t(tips[k]);
          }
          show('gate');
        } },
      { title: '非阻塞 <= 和阻塞 =：造出来的不是一个电路', only: 'hard', ui: 'chips / code / sch / row / plot / stats / take',
        how: ['两段代码只差赋值符号。按时钟按钮单步，输入 d 按固定序列变化，看 q1、q2。', '一种写法是两个人排队传东西，一种是两个人同时抄同一张纸。'],
        ana: '接力传话：非阻塞是每拍传一个人；阻塞是一句话当场传到队尾。',
        guess: { q: '时钟块里写 q1 = d; q2 = q1;（阻塞），一个时钟沿后 q2 是？', o: ['q1 的旧值', 'd', '不确定'], a: 1, why: '第一句执行完 q1 立刻是 d，第二句拿到的就是 d。' },
        try: [['非阻塞下连按几次时钟。', 'q2 总比 q1 晚一拍：两级移位寄存器。'], ['换成阻塞再按。', 'q1 和 q2 一模一样，第二级没有起到延迟作用。']],
        why3: ['非阻塞赋值', ['触发器是同时更新的，代码要能表达"同时"。', '硬件里大家一起动。'], ['右边全部取沿前旧值，沿后一起更新。', '先记下旧值，再一起换。'], ['排队的人听口令一起向前一步。', '移位寄存器、流水线。']],
        init(ui) {
          const pat = [1, 0, 0, 1, 1, 0, 1, 0];
          let mode = 'nb', S = null, k = 0;
          const W = U.wave(ui.plot, { rows: [{ k: 'd', l: 'd' }, { k: 'q1', l: 'q1', c: 'red' }, { k: 'q2', l: 'q2', c: 'blue' }], n: 16 });
          function build() {
            const nb = mode === 'nb', op = nb ? '<=' : '=';
            ui.code.innerHTML = pre('Verilog', ['always @(posedge clk) begin', `  q1 ${op} d;`, `  q2 ${op} q1;`, 'end']);
            ui.sch.innerHTML = '';
            S = Sch(ui.sch, { w: 27, h: 10, alt: nb ? '两级移位寄存器' : '两个触发器接同一输入',
              wires: [[[4, 4], [7, 4]], [[4, 8], [6, 8], [6, 5], [7, 5]], [[6, 8], [15, 8], [15, 5], [16, 5]], [[22, 4], [24, 4]]].concat(nb ? [[[13, 4], [16, 4]]] : [[[5, 4], [5, 1], [15, 1], [15, 4], [16, 4]]]),
              parts: [{ id: 'D', k: 'IN', at: [4, 4], l: 'd', fix: true }, { id: 'CK', k: 'CLK', at: [4, 8], l: 'clk' }, { id: 'f1', k: 'BOX', at: [8, 3], w: 4, ff: 'D', name: 'q1', nc: true }, { id: 'f2', k: 'BOX', at: [17, 3], w: 4, ff: 'D', name: 'q2', nc: true }, { id: 'Q', k: 'OUT', at: [24, 4], l: 'q2' }] });
            ui.take.innerHTML = nb ? $t('非阻塞：两级串联。同样道理，a <= b; b <= a; 能交换两个寄存器。') : $t('阻塞：两级都接到 d。时序块里用阻塞赋值容易得到意料之外的电路。');
            reset();
          }
          function reset() { k = 0; S.reset(); W.clear(); stats(); }
          function stats() { U.stats(ui.stats, [{ l: '时钟沿', v: String(k) }, { l: '第一级', k: '第一级', v: String(S.state.f1 ? S.state.f1.q : 0) }, { l: '第二级', v: String(S.state.f2 ? S.state.f2.q : 0) }]); }
          function step() { const d = pat[k % 8]; S.set({ D: d }); S.pulse('CK'); W.push({ d, q1: S.state.f1.q, q2: S.state.f2.q }); k++; stats(); }
          SD.stepper(ui.row, step, reset, '来一个时钟 ▶');
          U.chips(ui.chips, [{ k: 'nb', label: '非阻塞 <=' }, { k: 'b', label: '阻塞 =' }], m => { mode = m; build(); }, 'nb');
          build();
        } },
      { title: '仿真：在电脑里给电路喂信号', lite: { stat: ['当前拍', '计数值'] }, ui: 'tb / row / plot / stats',
        how: ['测试平台（testbench）按时间给输入赋值，仿真器算出输出波形。对计数器单步走一遍，对照预期值。', '表是“剧本”：哪一拍清零，哪一拍允许数数。已经演了 4 拍，接着按“来一个时钟”，看数到的和表里预期的一不一样。'],
        ana: '新机器上电前先在图纸上走一遍流程。',
        guess: { q: '仿真通过，是否说明板子上一定能正常工作？', o: ['是', '否'], a: 1, why: ['功能仿真不含真实延迟、时钟域和管脚问题，还要时序分析和实测。', '电脑里演得对，只说明想法对。真芯片有延迟、有管脚接线，还得实测。'] },
        try: [['连按时钟，看 rst、en 怎样影响 q。', '复位清零，使能为 0 时保持。'], ['数一数第几拍 q 第一次到 3。', '和表里的预期值对照。']],
        why3: ['仿真', ['下载到芯片里再找错，看不见内部信号。', '芯片里面看不见。'], ['在电脑里观察任意内部波形。', '想看哪根线就看哪根。'], ['飞行员先上模拟器。', '芯片流片前必须做大量仿真。']],
        init(ui) {
          const seq = [[1, 0], [0, 1], [0, 1], [0, 1], [0, 0], [0, 0], [0, 1], [1, 1], [0, 1], [0, 1]];
          const exp = []; let q = 0; seq.forEach(([r, e]) => { q = r ? 0 : e ? (q + 1) % 16 : q; exp.push(q); });
          const T = SD.table(ui.tb, ['拍', 'rst', 'en', '预期 q'], seq.map((s, i) => [i + 1, s[0], s[1], exp[i]]));
          const W = U.wave(ui.plot, { rows: [{ k: 'r', l: 'rst' }, { k: 'e', l: 'en', c: 'blue' }, { k: 'q', l: 'q', bus: true, c: 'red' }], n: seq.length });
          let k = 0, touched = false;
          const tick = () => { if (k >= seq.length) return; W.push({ r: seq[k][0], e: seq[k][1], q: exp[k] }); T.hl(k); k++; stats(); };
          function reset() { k = 0; W.clear(); T.hl(null); stats(); }
          function stats() { U.stats(ui.stats, [{ l: '当前拍', v: k + ' / ' + seq.length }, { l: '计数值', v: k ? String(exp[k - 1]) : '—', cls: 'hot' }]); }
          SD.stepper(ui.row, tick, reset, '来一个时钟 ▶');
          const boot = () => { if (touched) return; reset(); if (document.documentElement.dataset.mode === 'soft') for (let j = 0; j < 4; j++) tick(); };      /* 软核打开时先走 4 拍，看得见数字在涨 */
          ui.row.addEventListener('click', () => { touched = true; });
          new MutationObserver(boot).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
          boot();
        } },
      { title: '少写一个 else，多出一个锁存器', adv: true, ui: 'chips / code / sch / stats / take',
        how: ['组合逻辑块里有一种情况没给输出赋值，工具只能让它"保持原值"，于是推断出锁存器。点 en、d 对比两种写法。', '没说清楚"否则怎么办"，芯片就自己记住上一次的值。'],
        ana: '只交代了"下雨就关窗"，没说晴天怎么办：窗户就一直保持原样。',
        guess: { q: 'always @(*) if (en) y = d;　en = 0 时 y 是？', o: ['0', '保持上一次的值', '高阻'], a: 1, why: '没有赋值就保持，这需要记忆元件。' },
        try: [['缺 else：en = 1 时改 d，再把 en 拨 0 后改 d。', 'y 停在 en 变 0 前的值。'], ['换成写全的版本。', 'en = 0 时 y 恒为 0，是一个与门。']],
        why3: ['避免意外锁存器', ['锁存器对毛刺敏感，时序难分析。', '这种记忆多半不是你想要的。'], ['给每个分支赋值或先给默认值。', '每种情况都交代清楚。'], ['合同写明"其他情况"。', '代码检查工具会对推断锁存器报警告。']],
        init(ui) {
          U.chips(ui.chips, [{ k: 'bad', label: '缺少 else' }, { k: 'ok', label: '写全了' }], k => show(k), 'bad');
          function show(k) {
            const bad = k === 'bad';
            ui.code.innerHTML = pre('Verilog', bad ? ['always @(*)', '  if (en) y = d;'] : ['always @(*)', '  if (en) y = d;', "  else    y = 1'b0;"]);
            ui.sch.innerHTML = '';
            const S = bad ? Sch(ui.sch, { w: 18, h: 7, alt: '推断出的锁存器', wires: [[[4, 2], [7, 2]], [[4, 5], [6, 5], [6, 3], [7, 3]], [[13, 2], [15, 2]]],
              parts: [{ id: 'd', k: 'IN', at: [4, 2], l: 'd', v: 1 }, { id: 'en', k: 'IN', at: [4, 5], l: 'en', v: 1 }, { id: 'L', k: 'BOX', at: [8, 1], w: 4, ff: 'DL', nc: true }, { id: 'y', k: 'OUT', at: [15, 2], l: 'y' }] })
              : Sch(ui.sch, { w: 18, h: 7, alt: '与门', wires: [[[4, 2], [8, 2]], [[4, 5], [6, 5], [6, 4], [8, 4]], [[13, 3], [15, 3]]],
                parts: [{ id: 'd', k: 'IN', at: [4, 2], l: 'd', v: 1 }, { id: 'en', k: 'IN', at: [4, 5], l: 'en', v: 1 }, { id: 'g', k: 'AND', at: [8, 3] }, { id: 'y', k: 'OUT', at: [15, 3], l: 'y' }] });
            const go = () => U.stats(ui.stats, [{ l: '推断出的器件', v: bad ? $t('锁存器') : $t('与门'), cls: bad ? 'hot' : 'ok' }, { l: '输出', v: String(S.q('y')) }]);
            S.on = go; S.eval(); go();
            ui.take.innerHTML = bad ? $t('en = 0 时没有赋值：y 必须记住旧值。') : $t('两个分支都赋了值：纯组合逻辑。');
          }
          show('bad');
        } }
    ],
    derive: [
      ['① LUT 能实现的函数数：', 'k 个输入有 2^k 行，每行 0 或 1：<span class="f">2^{2^k} 种函数</span>LUT 不能随便做大：存储位数按 2^k 涨，4 输入要 16 位，6 输入要 64 位，8 输入要 256 位。'],
      ['② 输入不够怎么办：', '多个 LUT 级联。n 输入与/异或用 4 输入 LUT 成树，至少需要 <span class="f">⌈(n − 1)/3⌉ 个</span>每加一个 LUT 多消化 3 个输入。<br>为什么少不了：一个 LUT4 最多吃进 4 根信号、吐出 1 根，待处理的信号最多减 3；从 n 根减到 1 根要减掉 n − 1 根。与、异或可以分组先算，能达到这个数；一般的 6 输入函数常要更多，按 e、f 拆成 4 张子表加 3 个 2 选 1，7 个 LUT4 一定够。'],
      ['③ 非阻塞的语义：', '时钟沿时先计算块内所有 <= 右边（用沿前的值），再统一赋给左边。这正是一组触发器同时采样的行为。<br>a <= b 和 b <= a 就算分在两个 always 块里，照样交换。换成阻塞赋值分在两个块里，先执行哪一块没有规定，仿真结果就可能和硬件对不上。'],
      ['④ 不能综合的语法：', '延时 #10、initial 里的激励、$display 是给仿真器用的；芯片里没有对应的电路。（FPGA 工具对 initial 赋初值有部分支持，以工具手册为准。）'],
      ['⑤ 并行性：', '多个 always 块和 assign 描述的是同时工作的电路，书写先后无关。']
    ],
    ex: [
      { t: '6 输入与门要几个 4 输入 LUT', stem: '用 4 输入查找表实现 y = a·b·c·d·e·f，最少几个 LUT？几级？',
        fig: el => { SD.table(el, ['级', '输入', '输出'], [['LUT 1', 'a b c d', 'p'], ['LUT 2', 'p e f', 'y']]); },
        sol: ['一个 LUT4 最多接 4 个变量，先算 p = abcd。', '第二个 LUT 接 p、e、f，空出的第 4 个输入不用。', '共 2 个 LUT，2 级延迟。', '检验：⌈(6 − 1)/3⌉ = 2。'] }
    ],
    mis: [['HDL 代码从上到下一行行执行', ['各个 always 块和 assign 是并行存在的电路。', '它是接线说明，不是待办清单。']],
      ['仿真能过的代码一定能综合', ['延时、部分循环和系统任务只在仿真里有意义。', '电脑里演得出，不一定造得出。'], 'hard'],
      ['时序块里用 = 和 <= 只是风格差别', ['会综合出不同的电路，仿真和硬件还可能对不上。', '符号不同，接线就不同。'], 'hard'],
      ['FPGA 就是一颗更快的单片机', ['单片机按顺序执行指令；FPGA 里是专门接成的并行电路。', '一个是照菜谱做菜的厨师，一个是为这道菜搭的流水线。']]],
    flow: [['LUT + FF', '通用逻辑单元', '抽屉加记事本'], ['布线', '可编程开关连接', '修路口'], ['HDL', 'Verilog / VHDL 描述', '写图纸'], ['仿真与综合', '先验证，再生成电路', '先演后造']],
    refs: {
      cn: '"数字电子技术基础"的可编程逻辑器件（PLD、CPLD、FPGA）以及 Verilog HDL 入门；部分学校单开"EDA 技术"。',
      de: '"Digitaltechnik / Entwurf digitaler Systeme"：PLD, CPLD, FPGA, Look-up-Tabelle, VHDL (entity, architecture, process), Synthese, Simulation, Testbench。',
      en: '"Digital Design"：programmable logic, FPGA architecture, Verilog and VHDL, blocking and non-blocking assignments, synthesis, testbench。',
      diff: '德语区高校和工业界常见 VHDL，国内教材多用 Verilog。VHDL 里信号赋值 <= 的更新时机类似 Verilog 的非阻塞赋值；VHDL 变量用 :=，立即生效。'
    },
    key: [['LUT 存真值表，改内容即改逻辑', 'w0'], ['时序用 <=', 'w2'], ['分支不全 → 锁存器', 'w4']],
    sum: 'FPGA 由查找表、触发器和可编程连线组成；HDL 描述并行的电路，时钟沿块生成触发器，非阻塞赋值表达同时更新；仿真验证、综合生成，部分语法只用于仿真。',
    sumS: '积木盒加图纸：写清楚谁接谁，工具替你接线。',
    cheat: [['k 输入 LUT：2^k 位，2^{2^k} 种函数', ''], ['assign / always @(*) → 组合', 'Verilog'], ['always @(posedge clk) + <= → 触发器', ''], ['VHDL：rising_edge(clk) 内赋值 → 触发器', ''], ['组合块：分支要写全', '否则推断锁存器'], ['#延时、$display 只用于仿真', ''], ['SRAM 型 FPGA 上电要配置', '']],
    quiz: [
      { q: '3 个输入的查找表，里面要存几个 0 或 1？', o: ['3', '6', '8'], a: 2, why: '3 个输入有 2^3 = 8 种组合，每种存一个答案。' },
      { q: '写给 FPGA 的硬件描述代码，说的是什么？', o: ['哪些线接到哪里', '按顺序一步步做什么', '只能做哪几种加法'], a: 0, why: '它描述的是电路，各块电路同时工作。' },
      { q: '哪个描述生成触发器？', o: ['assign q = d;', 'always @(posedge clk) q <= d;', 'always @(*) q = d;'], a: 1, why: '只在时钟沿更新。', hard: true },
      { q: 'a = 1, b = 0，时钟沿执行 a <= b; b <= a; 之后：', o: ['a = 0, b = 1', 'a = 0, b = 0', 'a = 1, b = 1'], a: 0, why: '同时用旧值。', hard: true },
      { q: 'VHDL 中与 Verilog 的 y = s ? b : a 对应的是：', o: ["y <= b when s = '1' else a;", 'y := a and b and s;', 'if s then y = b;'], a: 0, why: '条件信号赋值。', hard: true }
    ]
  });
})();
