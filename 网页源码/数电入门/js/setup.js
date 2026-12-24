/* 课程总设置：标题、首页（从开关到 CPU 的搭积木链）、术语、符号对照 */
(function () {
  /* 首页的积木链：[章号, 名字, 一句话, 小图标（24×24）] */
  const ICON = {
    1: '<path d="M2 18h5V6h5v12h5V6h5"/>',
    2: '<path d="M4 5h8a7 7 0 0 1 0 14H4zM1 9h3M1 15h3M19 12h4"/>',
    3: '<path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18"/>',
    4: '<path d="M2 12h6M8 7v10M11 6v12M11 8h7V3M11 16h7v5"/>',
    5: '<path d="M7 3l10 5v8L7 21zM2 8h5M2 16h5M17 12h5"/>',
    6: '<path d="M6 4h12v16H6zM2 9h4M2 16h4M18 9h4M6 13l4 3-4 3"/>',
    7: '<path d="M3 7h5v10H3zM9.5 7h5v10h-5zM16 7h5v10h-5z"/>',
    8: '<circle cx="6" cy="8" r="3.5"/><circle cx="18" cy="8" r="3.5"/><circle cx="12" cy="18" r="3.5"/><path d="M9.5 8h5M16.5 11l-3 4M10.5 15l-3-4"/>',
    9: '<path d="M2 17h4V7h5v10h4V7h5v10h2"/>',
    10: '<path d="M4 4h16v16H4zM4 9h16M4 15h16M10 4v16"/>',
    11: '<path d="M6 6h12v12H6zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    12: '<path d="M2 20h20M4 20v-4h4v-4h4V8h4V4h4v16"/>',
    13: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 3"/>',
    14: '<path d="M3 4h18v16H3zM7 8h5v4H7zM15 8h3M15 12h3M7 16h11"/>'
  };
  const CHAIN = [
    ['开关 → 数', [[1, '数制与编码', '高低电平表示数和字符'], [2, '逻辑门', '与、或、非做判断']]],
    ['判断', [[3, '化简与卡诺图', '用最少的门做同一件事'], [4, '门电路内部', 'CMOS 里面是什么'], [5, '组合逻辑', '译码器、选择器、加法器']]],
    ['记忆', [[6, '锁存器与触发器', '记住一位'], [7, '寄存器与计数器', '记住一串、会数数'], [8, '状态机', '按步骤做事'], [9, '脉冲与 555', '时钟从哪里来']]],
    ['系统', [[10, '存储器', '记住很多很多'], [11, 'FPGA 与 HDL', '用代码搭电路'], [12, 'ADC 与 DAC', '和模拟世界打交道'], [13, '时序分析', '最快能跑多快'], [14, '从门到 CPU', '拼出一台小计算机']]]
  ];
  function fig(el) {
    el.innerHTML = CHAIN.map(([layer, list]) => `<div class="sd-layer"><span class="sd-layer-t">${$t(layer)}</span>${list.map(([n, t, s]) => {
      const c = Course.by['ch' + n], inner = `<svg viewBox="0 0 24 24" class="sd-ico" aria-hidden="true">${ICON[n]}</svg><b>${n}. ${$t(t)}</b><small>${$t(s)}</small>`;
      return c ? `<a class="sd-blk" href="#ch${n}">${inner}</a>` : `<span class="sd-blk sd-soon" title="${$t('这一章还在制作中')}">${inner}<em>${$t('制作中')}</em></span>`;
    }).join('<i class="sd-arr" aria-hidden="true">→</i>')}</div>`).join('');
  }

  const css = document.createElement('style');
  css.textContent = `#hFig{display:block}
  #hFig .sd-layer{display:flex;flex-wrap:wrap;align-items:stretch;gap:6px;margin:8px 0}
  #hFig .sd-layer-t{flex:0 0 100%;font-size:13px;font-weight:700;color:var(--acc);letter-spacing:.04em}
  #hFig .sd-blk{flex:1 1 140px;max-width:240px;display:grid;grid-template-columns:28px minmax(0,1fr);column-gap:8px;align-items:center;border:2px solid var(--ink);border-radius:8px;background:var(--bg);padding:7px 9px;text-decoration:none;color:var(--ink);font-size:14px;line-height:1.3}
  #hFig a.sd-blk:hover{border-color:var(--acc);background:var(--panel)}
  #hFig .sd-blk small{grid-column:2;color:var(--mut);font-size:12.5px}
  #hFig .sd-blk em{grid-column:2;font-style:normal;font-size:11.5px;color:var(--gold);font-weight:700}
  #hFig .sd-soon{border-style:dashed;border-color:var(--line);color:var(--mut)}
  #hFig .sd-ico{grid-row:span 3;width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  #hFig .sd-arr{align-self:center;color:var(--mut);font-style:normal}
  @media(max-width:600px){#hFig .sd-blk{flex:1 1 100%;max-width:none}#hFig .sd-arr{display:none}}`;
  document.head.appendChild(css);

  Course.setup({
    root: '../../',
    title: '数电入门', sub: '从开关到 CPU',
    accent: 'violet',
    softTip: '用水位和水闸打比方，不出推导',
    home: {
      kicker: '数字电子技术 · Digitaltechnik · Digital Electronics',
      h: '从一个开关，搭到一台 CPU',
      p: '数字电路只认两种状态。把它们一层层搭起来：门、触发器、计数器、状态机、存储器，最后是一台能执行指令的小计算机。',
      fig,
      cap: '每一格是一章，从上往下、从左往右搭。点一格直接跳过去。',
      paths: [
        { t: '零基础，从头开始', p: '按顺序读，每章先看 3D 讲解，再拖交互图。', go: ['ch1', 'ch2', 'ch3', 'ch5', 'ch6', 'ch7'] },
        { t: '想知道 CPU 怎么搭起来', p: '沿着门、加法器、寄存器一路搭到最后一章。', go: ['ch2', 'ch5', 'ch6', 'ch7', 'ch14'] },
        { t: '考试前刷题', p: '每章末尾有分级习题，解答一步一步展开，图跟着变。', go: ['ch3', 'ch6', 'ch7', 'ch8'] },
        { t: '想先动手玩', p: '在实验台上拨开关、打时钟，看不懂再回去翻章节。', go: ['lab', 'ch2'] }
      ],
      soft: {
        t: '软核：水位和水闸', p: '电线想成水槽，水位高是 1，水位低是 0。开关和晶体管想成水闸。',
        rows: [['1 / 0', '水位高 / 水位低'], ['开关、MOS 管', '水闸'], ['触发器', '时钟一响拍一张照片，照片保持到下一次'], ['寄存器', '储物柜'], ['计数器', '里程表'], ['状态机', '红绿灯、售货机']]
      },
      hard: [
        '逻辑表达式、真值表、时序图配齐，推导写清每一步的理由。',
        '所有逻辑电路图都可以点输入、看电平；符号可在国内、德国、英美三种画法间切换。',
        '每章有教材对照，说明中、德、英三边的叫法和符号差别。'
      ],
      limits: [
        ['1 / 0 = 水位高 / 低', '电路里每根线只分两种状态', '高低是按门限判决的，中间那段电压是"不确定"，不能当半个 1；水位低也不等于"没接线"', '红绿灯：只认红和绿，黄灯期间不做决定'],
        ['开关、MOS 管 = 水闸', '控制端决定通路是否导通', 'PMOS 是低电平导通，方向和"开闸放水"相反；CMOS 门静态时几乎不耗电，水闸却会一直漏水', '带互锁的两只开关：一只合上，另一只必定断开'],
        ['与 = 水闸串联，或 = 并联', '与要全部满足，或有一个就够', '低电平有效时与、或要对调：与非门可以读成"反相输入的或"；异或不是简单的串并联', '两道门的房间：串联门都要开，并排门开一扇就行'],
        ['触发器 = 拍一张照片', '只在时钟边沿记下输入，其余时间保持', '照片有曝光时间：边沿前后输入必须稳定（建立、保持时间），违反了会进入亚稳态，照片"糊掉"', '接力棒：交接的那一瞬间两边都要稳'],
        ['寄存器 = 储物柜', '一排触发器各存一位', '储物柜断电还在，寄存器断电就忘；而且写入要等时钟，不是随放随有', '白板：能擦能写，一停电就当没写过'],
        ['计数器 = 里程表', '满位进位、到顶回零', '异步计数器各位不是同时翻，中间会短暂出现错误读数；里程表的齿轮看起来是"同时"的', '秒针带分针：秒针先走，分针晚一点点'],
        ['状态机 = 红绿灯、售货机', '下一步做什么取决于现在在哪一步和输入', 'Mealy 型输出会随输入马上变，不必等到换状态；红绿灯只能表达 Moore 型', '下棋：同样一步，局面不同意义不同'],
        ['卡诺图 = 小区门牌图', '邻居之间只差一个条件', '超过 4 个变量后，纸上的"邻居"不够用了；首尾两端也是邻居', '地球仪：地图左右两端其实接着']
      ]
    },
    syms: [
      ['与（AND）', 'A·B、AB', 'A ∧ B、A·B、AB', 'A·B、AB', 'A·B 或 AB'],
      ['或（OR）', 'A + B', 'A ∨ B、A + B', 'A + B', 'A + B'],
      ['非（NOT）', '!{A}、A′', '¬A、!{A}', 'A′、!{A}、~A（代码里）', '!{A}'],
      ['异或（XOR）', 'A⊕B', 'A ⊕ B、A ↮ B（Antivalenz）', 'A⊕B、A XOR B', 'A⊕B'],
      ['同或（XNOR）', 'A⊙B、!{A⊕B}', 'A ↔ B（Äquivalenz）', '!{A⊕B}、A XNOR B', '!{A⊕B}'],
      ['与非 / 或非', '!{AB}、!{A+B}', '!{A∧B}、!{A∨B}', '!{AB}、!{A+B}', '!{AB}、!{A+B}'],
      ['门的图形符号', 'GB 方框：&、≥1、=1', 'DIN EN 60617-12 方框：&、≥1、=1', 'ANSI 特定外形', '图上可切换三种'],
      ['最小项 / 最大项', 'm_i、M_i', 'Minterm m_i、Maxterm M_i', 'minterm m_i、maxterm M_i', 'm_i、M_i'],
      ['与或式 / 或与式', 'SOP / POS，与-或式', 'DNF / KNF（KDNF、KKNF）', 'SOP / POS', 'Σm、ΠM'],
      ['卡诺图', '卡诺图，行列写 00 01 11 10', 'KV-Diagramm，边框标变量条', 'Karnaugh map（K-map）', '两种画法可切换'],
      ['无关项', '×、d、Φ', 'X、-', 'X、d', '×'],
      ['进制写法', '1011B、0BH、(1011)₂', '1011_2、0x0B、16#0B（PLC）', '0b1011、0x0B', '1011_2、0x0B'],
      ['电源电压', 'U_{DD}、U_{CC}、V_{CC}', 'U_B、U_{CC}', 'V_{DD}、V_{CC}', 'U_{DD}'],
      ['地', 'GND、地', 'Masse、0 V', 'GND、V_{SS}', 'GND'],
      ['时钟引脚', 'CP、CLK', 'C、Takt、CLK', 'CLK、CK', 'CP'],
      ['低电平有效', '上划线，!{RD}', '上划线，nRD', '上划线、_N、#', '上划线，!{RD}'],
      ['最高位 / 最低位', '最高位、最低位', 'MSB、LSB', 'MSB、LSB', 'MSB、LSB'],
      ['传输延迟', 't_{pd}', 't_P、t_{pd}', 't_{pd}', 't_{pd}']
    ]
  });

  /* 术语：[[名称, 别名…], 一两句通俗解释, Deutsch, English, 章号] */
  Gloss.add([
    [['模拟信号', '模拟量'], '在一段范围里可以取任何值的信号，电压的大小本身就是信息。', 'Analogsignal', 'analog signal', 1],
    [['数字信号'], '只取有限几种状态（通常两种）的信号，靠"高还是低"传信息。', 'Digitalsignal', 'digital signal', 1],
    [['比特', '二进制位'], '一个二进制位，只能是 0 或 1。', 'Bit', 'bit', 1],
    [['字节'], '8 个比特，能表示 256 种组合。', 'Byte', 'byte', 1],
    [['二进制'], '只用 0 和 1 的记数法，右起每一位的分量依次是 1、2、4、8……', 'Dualsystem (Binärsystem)', 'binary system', 1],
    [['十六进制'], '用 0–9 和 A–F 记数，一位正好代表四个二进制位。', 'Hexadezimalsystem', 'hexadecimal', 1],
    [['补码'], '计算机里表示负数的通用写法：按位取反再加 1。减法因此能用加法电路做。', 'Zweierkomplement', "two's complement", 1],
    [['反码'], '把每一位取反得到的码。再加 1 就是补码。', 'Einerkomplement', "one's complement", 1],
    [['原码'], '最高位当符号、其余位当大小的写法。', 'Betrag und Vorzeichen', 'sign-magnitude', 1],
    [['溢出'], '运算结果超出这几位能表示的范围，读出来就错了。', 'Überlauf', 'overflow', 1],
    [['BCD 码', 'BCD', '8421 码'], '十进制的每一位分别用 4 个二进制位表示。', 'BCD-Code (8421-Code)', 'binary-coded decimal', 1],
    [['格雷码'], '相邻两个数只有一位不同的编码。', 'Gray-Code', 'Gray code', 1],
    [['ASCII'], '用 7 位二进制给英文字母、数字和符号编号的标准。', 'ASCII-Code', 'ASCII', 1],
    [['奇偶校验', '校验位'], '多传一位，让 1 的个数固定为偶数（或奇数），接收端数一数就能发现单个错位。', 'Paritätsprüfung (Paritätsbit)', 'parity check (parity bit)', 1],
    [['编码器'], '把角度或直线位置变成数字信号的传感器。', 'Drehgeber / Encoder', 'encoder', 1],
    [['判决门限', '门限'], '接收端把电压判成 1 还是 0 的分界电压。', 'Entscheidungsschwelle', 'decision threshold', 1],
    [['逻辑门', '门电路'], '实现一种基本逻辑运算的小电路，输出只由当前输入决定。', 'Gatter (Verknüpfungsglied)', 'logic gate', 2],
    [['真值表'], '把所有输入组合逐行列出、并写出对应输出的表。', 'Wahrheitstabelle', 'truth table', 2],
    [['逻辑代数', '布尔代数'], '只有 0 和 1 两个值、以与或非为基本运算的代数。', 'Schaltalgebra (Boolesche Algebra)', 'Boolean algebra', 2],
    [['与门'], '全部输入为 1 时输出才为 1。', 'UND-Glied', 'AND gate', 2],
    [['或门'], '任何一个输入为 1，输出就是 1。', 'ODER-Glied', 'OR gate', 2],
    [['非门', '反相器'], '输出和输入相反。', 'NICHT-Glied (Inverter)', 'NOT gate (inverter)', 2],
    [['与非门'], '与门后面加一个非：只有全部输入为 1 时输出 0。', 'NAND-Glied', 'NAND gate', 2],
    [['或非门'], '或门后面加一个非：只有全部输入为 0 时输出 1。', 'NOR-Glied', 'NOR gate', 2],
    [['异或门'], '两个输入不同时输出 1，相同时输出 0。', 'XOR-Glied (Antivalenz)', 'XOR gate', 2],
    [['同或门'], '两个输入相同时输出 1。', 'XNOR-Glied (Äquivalenz)', 'XNOR gate', 2],
    [['德摩根定理', '德摩根'], '长非号断开时，与变成或、或变成与。', 'De Morgansche Gesetze', "De Morgan's theorem", 2],
    [['正逻辑'], '把高电平读作 1、低电平读作 0 的约定。', 'positive Logik', 'positive logic', 2],
    [['负逻辑'], '把低电平读作 1、高电平读作 0 的约定。', 'negative Logik', 'negative logic', 2],
    [['低电平有效', '低有效'], '信号为低电平时表示"动作发生"，引脚名上画横线。', 'aktiv low', 'active low', 2],
    [['上拉电阻'], '把一根线通过电阻接到电源，没人拉低时保持高电平。', 'Pull-up-Widerstand', 'pull-up resistor', 2],
    [['最小项'], '每个变量恰好出现一次（原样或取反）的与项，只在一种输入组合下为 1。', 'Minterm (Vollkonjunktion)', 'minterm', 3],
    [['最大项'], '每个变量恰好出现一次的或项，只在一种输入组合下为 0。', 'Maxterm (Volldisjunktion)', 'maxterm', 3],
    [['与或式'], '若干与项再相或的写法。', 'disjunktive Normalform (DNF)', 'sum of products (SOP)', 3],
    [['或与式'], '若干或项再相与的写法。', 'konjunktive Normalform (KNF)', 'product of sums (POS)', 3],
    [['卡诺图'], '把真值表排成方格图，让只差一个变量的格子相邻，用来化简。', 'KV-Diagramm (Karnaugh-Veitch)', 'Karnaugh map', 3],
    [['无关项', '约束项'], '实际上不会出现、或出现了也无所谓的输入组合，化简时可当 0 或 1。', "Don't-care-Term", "don't-care term", 3],
    [['质蕴涵项', '主蕴含项'], '卡诺图上已经大到不能再扩的圈。', 'Primimplikant', 'prime implicant', 3]
  ]);
})();
