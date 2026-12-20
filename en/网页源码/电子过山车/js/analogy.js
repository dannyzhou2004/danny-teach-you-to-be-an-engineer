/* 软核比喻对照表：每章一张。每个比喻都是"拐杖"——标出它对应真实里的什么，以及在哪类问题上会推错；
   关键地方再给第二个比喻，说清各自适用在哪、不适用在哪。出现在章末总结图的下方（"比喻对照表"）。
   rows：[比喻里的东西, 真实里对应, 在哪类问题上会推错]；second：[第二个比喻, 适合讲什么, 不适合讲什么]。 */
window.Analogy = (function () {
  const WATER = 'Water pipes: pump = supply V_CC, water level = voltage (height), flow = current, narrow pipe = resistance, tank surface = ground (0 V), rubber membrane = capacitor';
  return {
    1: {
      base: 'Marble board: marbles = electrons, pits = holes, shaking = thermal motion, hill = potential barrier, jack = applied voltage',
      rows: [
        ['Marble', 'Electron', 'Gravity pulls the marbles, but electrons carry negative charge. Higher electric potential means lower electron energy. To work out which way electrons move, keep that inverse relationship in mind.'],
        ['Pit (hole)', 'Vacancy in a bond', 'Neighboring electrons fill the vacancy one by one, so the vacancy appears to move in the opposite direction. A hole in the crystal does not behave like a marble with the same mass.'],
        ['Hill', 'Built-in electric field / potential barrier', 'Ions fixed in the lattice create the hill. It stays there even when the mobile electrons have left.'],
        ['Jack raises the hill', 'Reverse bias', 'A few marbles on the P side can still roll downhill. They represent the reverse saturation current, which increases with temperature.']
      ],
      second: [['One-way valve (water pipe)', 'Shows why current flows one way (rectification and reverse-polarity protection)', 'Go back to the marble board to see why temperature changes the current and why current depends exponentially on voltage.']]
    },
    2: {
      base: 'Marble slide: cliff = collector junction, narrow bridge = thin base, road worker refilling pits = base current, jacks ①② = U_BE, U_CE',
      rows: [
        ['Cliff', 'Reverse-biased collector junction', 'However deep the cliff, the number falling off per second stays the same (constant current). Do not push it to "a deeper cliff means more fall off": that would treat U_CE as the control variable.'],
        ['Narrow bridge', 'Thin base', 'What sets β is the "length" of the bridge (base thickness), not its width; thinner means more marbles pass before falling into a pit. Do not push it to "a wider base is better".'],
        ['Road worker refilling pits', 'Base current I_B', 'The road worker only replaces the few that fell into pits; what really sets how many start is jack ① (U_BE). I_B does not "push" I_C along.'],
        ['Raising the collector table', 'Saturation', 'The marbles roll back: I_C is no longer β·I_B. The transistor has "hit its limit", it is not broken.']
      ],
      second: [['Tap + valve', 'Shows "a small flow controls a big flow" (the basic idea of amplification)', 'Cannot explain why β is roughly fixed or why I_C follows U_BE exponentially']]
    },
    3: {
      base: 'Marble table + electromagnet: electromagnet = gate, pulling the raised platform down = forming the channel, river = current in the channel, waterfall = pinch-off',
      rows: [
        ['Electromagnet', 'Gate (uses an electric field)', 'A real gate sits behind an insulator and works by an electric field, not a magnetic one; at DC it draws almost no current. Do not push it to "the gate needs current like an electromagnet coil".'],
        ['Platform will not sink', 'Threshold voltage U_th', 'Below threshold there is still a tiny current (subthreshold, exponentially small); "none at all" is an approximation.'],
        ['River tail becomes a waterfall', 'Pinch-off', 'Pinch-off is not disconnection: the river still flows, but its flow rate stops changing with the drain-side table height. Do not push it to "a higher U_DS makes the current zero".']
      ],
      second: [['Tap opening', 'Shows "voltage control; after saturation the flow stops changing"', 'Cannot explain "why the gate draws no current"']]
    },
    4: {
      base: WATER + '; valve = transistor, control port = base',
      rows: [
        ['Water level = voltage', 'Voltage (potential)', 'Water level stands for voltage, not current. With the same water level at both ends of a resistor, there is no current through it.'],
        ['Control port of the valve', 'Base', 'A real base also draws a little current I_B itself; in the water analogy the control port acts like a narrow pipe that drinks no water, so it is easy to forget this.'],
        ['Rubber membrane', 'Coupling capacitor', 'Water does not pass through the membrane; the membrane bulges out when pushed and then returns, which is "blocks DC, passes AC"; but a real capacitor gets fully charged by slow signals, so the gain drops at low frequencies.'],
        ['Small piston', 'Signal source', 'The piston is open to the tank, so it drains water from the control port; a real microphone is not like that, so connecting it directly "pulls the base down near 0 V" — do not copy the piston.']
      ],
      second: [['Lever (fulcrum in the middle)', 'Explains the minus sign in A_u: push one end down and the other end tips up = inversion', 'Cannot explain energy: a lever does not amplify power; an amplifier gets its power from the supply']]
    },
    5: {
      base: WATER + '; outlet narrow pipe R_e = a float that brakes by itself',
      rows: [
        ['Float corrects the water level', 'Negative feedback through R_e', 'The float has to move slowly; in a circuit a set of equations holds at the same time — there is no "first overshoot, then pulled back" sequence. To find the DC operating point, solve the equations together, not in story order.'],
        ['Valve gets loose', 'β increases / temperature rises', 'A valve usually gets loose from wear and does not return; β changes with temperature do return when it cools down again.'],
        ['Pinned water level', 'U_B (from the divider)', 'The divider current must be much larger than the base current for the level to stay "pinned"; otherwise U_B gets pulled down.']
      ],
      second: [['Thermostat', 'Captures the idea of "automatically correcting a deviation"', 'Cannot capture "several DC quantities hold at the same time": that takes equations']]
    },
    6: {
      base: WATER + '；控制口接大膜 / 小膜 = 输入电阻大 / 小',
      rows: [
        ['接大膜', '输入电阻大', '"晃不动"只是对晃动；平时的水位仍在。别推成"共基输入端没有直流"。'],
        ['0.7 V 的差', '共集：发射极跟着基极', '0.7 V 会随电流略变，所以跟随略小于 1，不是恰好等于 1。'],
        ['不放大电压的"跟随"', '电流放大 + 阻抗变换', '别推成"共集没用"：它让重负载、高内阻信号源也能被带动。']
      ],
      second: [['变速箱（齿轮）', '讲阻抗变换：电压不变、换成大力气', '讲不了相位（同相 / 反相）']]
    },
    7: {
      base: WATER + '；两个水箱 = 两只管子，尾巴 = 共用的恒流水源',
      rows: [
        ['两个水箱一起涨潮', '共模信号', '真实两管是独立的，只共用尾巴；水箱连通会拉平差别，电路里没有这回事。'],
        ['一边升一边降', '差模信号', '差模能被放大，是因为尾巴电流不变，一边多一边少。'],
        ['负的尾巴水位', '负电源 V_EE', '负电压并不神秘，只是比水池水面还低一层。']
      ],
      second: [['跷跷板', '讲"差模一上一下 / 共模整体抬高"最直观', '讲不了 K_CMR 的大小：那要看尾巴的内阻']]
    },
    8: {
      base: WATER + '；电流镜 = 共用一个手柄的两个水龙头',
      rows: [
        ['共用手柄', '镜像电流源', '真实两只管子不完全一样，复制有 1%–2% 的误差，还受 β、输出电压影响；"一样大"只是近似。'],
        ['自动调节的负载', '有源负载', '增益上千是因为"对直流压降小、对信号像很大的电阻"；别推成"负载越大越好"，直流压降会吃掉管子的电压。'],
        ['超级阀门', '运放', '真实的运放要接正、负电源，输出到不了电源值，只能到约 ±11 V。']
      ],
      second: [['复印机', '讲"电流镜 = 复制一份电流"', '讲不了"为什么复制的电流能当高阻值负载"']]
    },
    9: {
      base: WATER + '；橡皮膜 = 电容，水的惯性 = 频率上的延迟',
      rows: [
        ['水有惯性', '电容充放电需要时间', '电路里的电子几乎没有惯性；延迟全来自电容充放电，不要把"水的质量"当成原因。'],
        ['小膜（结电容）', 'C_π、C_μ', '结电容拆不掉，还随电压变；水路里的膜拆得掉。'],
        ['密勒放大', 'C_μ × (1+|A|)', '"放大 100 倍"其实是膜两边的压差大了约 101 倍；不是膜自己变大了。']
      ],
      second: [['弹簧 + 重物', '讲"快了就跟不上"（高频下降）', '讲不了"放大倍数为什么还按指数 / 倍频程掉"']]
    },
    10: {
      base: WATER + '；回流细管 = 反馈网络，超级阀门 = 运放',
      rows: [
        ['浮球式回流', '负反馈', '增益的"稳"来自 A 远大于 1/F；别推成"反馈让运放自己变好了"。运放没变，是整个电路对它不敏感了。'],
        ['关死的阀门', '饱和输出', '"关死"其实是 −11 V，不是 0 V。'],
        ['迟到的回流', '相移 → 自激', '水路里的延迟靠水的惯性；运放里是各级电容造成的相位滞后。']
      ],
      second: [['恒温器 / 自动驾驶', '讲"偏了就往回拉"的想法', '讲不了"增益换带宽"这笔账：那要看 GBW']]
    },
    11: {
      base: WATER + '；水位计 = 虚短，− 口水位 = 虚地',
      rows: [
        ['− 口水位 = 水面', '虚地', '实际有几十微伏，不是真的接了水池；加大反馈电阻时偏差才会显出来。'],
        ['不吃水的口', '虚断', '真实运放也有 nA 级输入电流；"不吃水"只是近似。'],
        ['不漏的橡皮膜', '理想电容（积分）', '真实电容会漏、输出会飘到饱和；输入带一点直流时尤其明显。']
      ],
      second: [['跷跷板', '讲"虚短：两个口跟着一起动"', '讲不了求和、积分']]
    },
    12: {
      base: WATER + '；细管 + 水箱 = RC，筛子 = 滤波',
      rows: [
        ['筛子', '滤波器', '筛子挡"大小"；RC 低通挡的是"快慢"：快的被水箱分流到地，慢的通过。'],
        ['水箱分流', 'RC 低通', '一接负载，负载就并在水箱上一起分流，特性会变；这是"无源滤波怕负载"的原因。'],
        ['加一个跟随器', '有源滤波', '跟随器只是隔开，本身并不滤波；滤波的仍然是前面的 RC。']
      ],
      second: [['水坝 + 泄洪道', '讲"快的洪峰被泄掉、慢的水位保留"', '讲不了截止频率、−40 dB / 十倍频这些定量']]
    },
    13: {
      base: WATER + '；滞回 = 带死区的跷跷板',
      rows: [
        ['跷跷板翻倒', '比较器翻转', '跷跷板靠重量；比较器靠电压比较，翻转的门限是两个电压。'],
        ['死区', '滞回', '死区的宽度（回差）由电阻比决定，不是"摩擦"，调大反馈电阻回差就变小。'],
        ['水桶一翻一翻', '方波发生器', '真实的翻转时刻由 RC 充放电到门限决定，周期 T = 2RC·ln(1+2R_2/R_f)。']
      ],
      second: [['钟摆 + 擒纵机构', '讲"自己持续来回翻转"', '讲不了起振：钟摆起摆要有人推一下，电路靠噪声就起振']]
    },
    14: {
      base: WATER + '；大水管 = 大电流，喇叭 = 重负载',
      rows: [
        ['大水管', '功率放大', '放大的是"力气"（电流），不是水位：电压增益可以只有 1。'],
        ['一直开着的大水管', '甲类', '不响也发烫：效率只有约 4%，其余全变成热。'],
        ['两个人轮流推拉', '乙类推挽', '交接班的时刻两只管子都没开，才有交越失真；别推成"两只管子一样大就没有失真"。']
      ],
      second: [['接力赛', '讲"交接棒时的掉棒"（交越失真）', '讲不了效率 78.5% 这个数']]
    },
    15: {
      base: WATER + '；单向阀 = 二极管，水箱 = 滤波电容，溢流阀 = 稳压管',
      rows: [
        ['水泵出多少给多少', '电源', '电源不是"要多少给多少"的恒流源，输出电流取决于后面的负载；这是"电池当恒流源"的误解。'],
        ['楼顶水箱', '滤波电容', '电容越大纹波越小，但开机瞬间的充电电流也越大，会冲击二极管。'],
        ['溢流阀', '稳压管', '所有水都要先挤过细管 R：细管最多能过多少，下游最多能拿到多少，溢流阀再大也没用。']
      ],
      second: [['弹簧减震', '讲"鼓包被填平"', '讲不了稳压：减震只管平滑，不管均值']]
    },
    16: {
      base: WATER + '；电磁铁阀 = MOS 管，电磁铁 = 栅极，最低吸力 = U_th',
      rows: [
        ['电磁铁隔空吸', '栅极电压控制（栅极不取电流）', '电磁铁不耗水是真的，可“不耗水”不等于水压可以随便：吸力（U_GS）要过最低吸力，否则阀门关死。'],
        ['出口细管 R_s', '源极电阻（负反馈）', '刹车是同时发生的，不是“先冲高再拉回”；它还会偷走晃动，所以要并旁路膜 C_s。'],
        ['进口两根分压细管', '输入电阻 R_g1 ∥ R_g2', '进口“轻”取决于分压细管，不是阀门；它再大也不是无穷大，活塞的推力仍会被分掉一部分。']
      ],
      second: [['杠杆', '讲“g_m：吸力动一点，流量动多少（斜率）”', '讲不了平方律的弯：杠杆是直的，g_m 会随工作点变']]
    },
    17: {
      base: WATER + '；超级阀门 = 运放，回流细管 = 反馈网络，单向阀 = 二极管，橡皮膜 = 电容',
      rows: [
        ['供水管的惯性', '电源线的杂散电感 L_s', '水的惯性是“流速变快才顶回落差”，和电感同理；但真实电感的数值要看走线长度和布局，没有一个固定的“管长”。'],
        ['备用小水箱放在供水口旁', '去耦电容 C_d 贴着电源脚', '比喻里“放哪都是水箱”，真实里连线也有电感：贴着约 22 mV，3 cm 远约 47 mV，放在电源入口约 103 mV。'],
        ['出口串一根小细管 R_iso', '输出隔离电阻', '平时几乎没有落差（电缆无直流电流），但不是“完全免费”：有直流负载时会损失 R_iso/(R_L + R_iso)，高频还会被削弱。']
      ],
      second: [['弹簧拉重物', '讲“相位滞后越多，越冲过头、来回晃（相位裕度）”', '讲不了电源去耦：弹簧只有一个自由度，没有“距离”造成的电感']]
    },
    18: {
      base: WATER + '；水表 = 万用表，探头 = 软管加小水盆，橡皮膜 = 电容，水的惯性 = 电感',
      rows: [
        ['水表自带的测量细管 R_m', '万用表的输入电阻 10 MΩ', '真水表不会“偷喝”水；电压表也不是真的取走“电荷”，只是并联了一条很大的电阻。记住的是：量会改变被测点，被测点的等效电阻越大，影响越明显。'],
        ['探头的小水盆 C_p 要先灌满', '探头加示波器输入的电容（×1 约 120 pF，×10 约 15 pF）', '真水盆灌满是“装水”，电容是“装电荷”；这里只借“边沿越快、越来不及灌满”这一层，上升时间 2.2·R_s·C 是真实的公式。'],
        ['又长又细的回水管，水有惯性', '接地夹的长引线电感 L_g（约 100 nH）', '真回水管的惯性不会是这个数；这里借的是“惯性加小水盆一冲就晃（振铃）”，换短管（弹簧接地针）就不晃了。']
      ],
      second: [['快门（相机）', '讲“触发：从信号的哪个点开始记”', '讲不了触发沿和触发电平的细节：相机快门没有“上升沿、下降沿”']]
    },
    19: {
      base: WATER + '；放大阀门 = 仪放，细管加橡皮膜 = RC 低通，量水尺 = ADC（一格 = 1 LSB），刻度板 = 基准 V_ref',
      rows: [
        ['量水尺的一格', 'ADC 的 1 LSB', '真实 ADC 的每一格也有误差（非线性、噪声），“格越细越准”是错的：最低几格常常在记录噪声。'],
        ['每隔 1 ms 拍一张照', '采样（f_s = 1 kHz）', '拍照比喻能讲“漏看变化”；真正要记的是：快的变化不会消失，而是变成假的慢变化，之后分不开。'],
        ['刻度板会伸缩', '基准电压漂移', '真基准是电压，不是塑料尺子；“比例测量”（激励和基准同源）在水路里没有现成的对应，是电路设计的办法。']
      ],
      second: [['慢放的车轮', '讲“采样太慢，快的被看成慢的”（混叠）', '讲不了“为什么滤波要在采样之前”的算账：车轮拍完就补救不了，但它不告诉你 RC 压多少倍']]
    }
  };
})();
