/* 章末总结图（R9：动画一闪而过，章末给一张静态图）：每章 4–6 个关键帧，按"问题链"用箭头串起来。
   每帧：t 标题、d 一句话（硬核）、s 一句话（软核比喻，可省）、f 关键公式（可省）、k 小图标类型。
   打开方式：每章最后一步卡片上的"看本章总结图"，或 Summary.open(章号)。 */
(function () {
  const D = {
    1: { t: 'PN-Übergang: Warum leitet er nur in eine Richtung?', f: [
      { k: 'atom', t: 'Siliziumkristall', d: '4 Valenzelektronen in kovalenter Bindung. Si leitet kaum.', s: 'Die Murmeln stecken im Tisch fest.' },
      { k: 'pair', t: 'Elektron + Loch', d: 'Wärme löst ein Elektron. Ein bewegliches Loch bleibt zurück.', s: 'Der Tisch rüttelt. Eine Murmel lässt eine Mulde zurück.', f: 'n·p = n_i²' },
      { k: 'np', t: 'n- / p-Dotierung', d: 'Phosphor liefert Elektronen, Bor Löcher. So wählst du die Mehrheit.', s: 'N-Tisch mit mehr Murmeln, P-Tisch mit mehr Mulden.' },
      { k: 'hill', t: 'PN-Übergang', d: 'Diffusion erzeugt ein inneres Feld. Barriere bremst. Gleichgewicht.', s: 'Am Übergang bildet sich eine Rampe.', f: 'V_bi ≈ 0.7 V' },
      { k: 'fwd', t: 'Durchlass / Sperre', d: 'Flache Rampe: exponentieller Anstieg von I. Steil: Minderheit.', s: 'Der Wagenheber senkt oder hebt die Rampe.', f: 'I = I_S(e^{U/U_T} − 1)' }
    ] },
    2: { t: 'Bipolartransistor: kleiner Strom steuert großen Strom', f: [
      { k: 'np', t: 'Noch ein N anfügen', d: 'Hinter dem PN-Übergang entsteht ein Kollektorübergang – ein kleiner Hügel auf der Tafel', s: 'Hinter dem Murmelbrett geht es eine Klippe hinunter' },
      { k: 'thin', t: 'Basis dünn machen', d: 'Elektronen haben keine Zeit zu rekombinieren; die meisten stürzen über den Kollektorübergang', s: 'Schmale Brücke: die meisten fallen die Klippe hinab, nur wenige ins Loch' },
      { k: 'beta', t: 'I_E = I_B + I_C', d: 'Klippe : Loch = β', f: 'I_C = β·I_B' },
      { k: 'ctrl', t: 'U_BE bestimmt wie viele, U_CE nicht', d: 'U_BE steuert I_C exponentiell; ist U_CE groß genug, bleibt I_C fast unverändert', s: 'Wagenheber ① bestimmt die Startzahl, ② nur die Klippentiefe' },
      { k: 'amp', t: 'Verstärkung', d: 'Ein kleiner Ausschlag an der Basis lässt den Kollektorstrom kräftig mitschwingen', s: 'Wagenheber ① leicht bewegen – die Lampe flackert stark', f: 'Δi_C = β·Δi_B' }
    ] },
    3: { t: 'MOSFET: mit dem elektrischen Feld einen Kanal öffnen', f: [
      { k: 'np', t: 'N–P–N sperrt', d: 'Zwei N-Gebiete mit P dazwischen: zwei Übergänge Rücken an Rücken', s: 'Zwei Tische mit einem hohen Podest dazwischen' },
      { k: 'gate', t: 'Gate + Isolierschicht', d: 'Spannung durch Glas anlegen – das Gate zieht keinen Strom', s: 'Ein Elektromagnet zieht über den Spalt hinweg', f: 'I_G = 0' },
      { k: 'chan', t: 'Kanal (Inversionsschicht)', d: 'Gate-Spannung über der Schwelle zieht eine Elektronenschicht heraus, die beide Seiten verbindet', s: 'Das Podest wird heruntergezogen, die Murmeln bilden einen Fluss', f: 'U_GS > U_th' },
      { k: 'pinch', t: 'Abschnürung → Konstantstrom', d: 'Wird U_DS groß genug, wird das Drainende zum „Wasserfall“; der Strom steigt nicht mehr mit U_DS', s: 'Der Fluss endet als Wasserfall', f: 'I_D = K(U_GS − U_th)²' },
      { k: 'amp', t: 'Verstärkung', d: 'Ein kleiner Ausschlag der Gate-Spannung lässt den Drainstrom mitschwingen', f: 'g_m = 2K(U_GS − U_th)' }
    ] },
    4: { t: 'Wie die Emitterschaltung entsteht', f: [
      { k: 'rc', t: 'Bipolartransistor + R_C + V_CC', d: 'R_C wandelt eine Stromänderung in eine Spannungsänderung um', s: 'Ventil + dünnes Rohr + Pumpe' },
      { k: 'q', t: 'Q-Punkt in die Mitte legen', d: 'R_B liefert der Basis einen passenden Gleichstrom', f: 'I_B = (V_CC − 0.7)/R_B' },
      { k: 'cap', t: 'Koppelkondensatoren C_1, C_2', d: 'Blockt Gleichstrom, lässt Wechselstrom durch: Das Signal kommt herein, die Gleichspannungen stören sich nicht gegenseitig', s: 'Gummimembran: überträgt das Wackeln, nicht das Wasser' },
      { k: 'amp', t: 'Verstärkung', d: 'Ein kleiner Eingang, am Ausgang verstärkt und invertiert', f: 'A_u = −β·R_L′/r_be' },
      { k: 'clip', t: 'Verzerrung', d: 'Q-Punkt zu tief → Sperrbereich (oben abgeschnitten), zu hoch → Sättigungsbereich (unten abgeschnitten)', s: 'Der Wasserstand stößt an die Decke / an den Boden' }
    ] },
    5: { t: 'Q-Punkt stabilisieren: Spannungsteilerbias', f: [
      { k: 'q', t: 'Feste Vorspannung: empfindlich bei Transistorwechsel und Hitze', d: 'β verdoppelt sich oder die Temperatur steigt → I_C läuft mit, bis zur Sättigung' },
      { k: 'fb', t: 'R_e ergänzen', d: 'Steigt I_C, steigt U_E, sinkt U_BE, und I_C wird zurückgeholt (Gegenkopplung)', f: 'I_C ≈ (U_B − 0.7)/R_e' },
      { k: 'div', t: 'R_b1, R_b2 nageln U_B fest', d: 'Der Teilerstrom ist viel größer als der Basisstrom, U_B bewegt sich kaum', f: 'U_B ≈ V_CC·R_b2/(R_b1 + R_b2)' },
      { k: 'cap', t: 'C_e überbrückt', d: 'Gleichstrom bleibt genauso stabil, Wechselstrom geht an R_e vorbei, die Verstärkung ist wieder da', f: 'A_u ≈ −R_L′/R_e → −β·R_L′/r_be' }
    ] },
    6: { t: '三种组态：各有所长', f: [
      { k: 'amp', t: '共射', d: '电压放大大，但输入电阻不大、输出电阻不小', f: 'A_u = −β·R_L′/r_be' },
      { k: 'buf', t: '共集（射极跟随器）', d: 'A_u ≈ 1，输入电阻大、输出电阻小：当缓冲', f: 'R_i ≈ (1+β)R_e′' },
      { k: 'cb', t: '共基', d: '同相放大，输入电阻只有十几欧，高频好', f: 'R_i ≈ r_be/(1+β)' },
      { k: 'tbl', t: '怎么选', d: '要增益用共射，要带负载/接高内阻源用共集，要高频用共基' }
    ] },
    7: { t: '多级与差分：放大"差"，压住"共"', f: [
      { k: 'dc', t: '直接耦合', d: '电容挡慢信号，去掉电容就能放大直流' },
      { k: 'drift', t: '零点漂移', d: '温度一变，输出自己漂', s: '没人动阀门，水位自己跑' },
      { k: 'diff', t: '两只一样的管子取差', d: '漂移两边一样，相减抵消' },
      { k: 'tail', t: '长尾 / 恒流源', d: '差模照样放大，共模被尾巴压住', f: 'K_CMR = |A_d/A_c|' }
    ] },
    8: { t: '集成运放：几级拼成一个三角形', f: [
      { k: 'mirror', t: '电流镜', d: '一只管子定电流，另一只照抄', s: '共用一根手柄的两个水龙头' },
      { k: 'act', t: '有源负载', d: '电流源当 R_c：增益大、又不饱和', f: 'A_u ≈ −1500' },
      { k: 'opa', t: '差分输入 + 中间级 + 输出级', d: '缩成一个三角形：运放', s: '超级阀门' },
      { k: 'vtc', t: '开环只有 ±0.1 mV 线性区', d: '必须接反馈才能用', f: 'u_O = A_od(u_P − u_N)' }
    ] },
    9: { t: '频率响应：两头都会掉', f: [
      { k: 'low', t: '低频掉', d: '耦合 / 旁路电容的容抗变大', f: 'X_C = 1/(2πfC)' },
      { k: 'bode', t: '频率特性曲线', d: '横轴对数频率，中间平、两头掉', f: '−3 dB：0.707 倍' },
      { k: 'cpi', t: '高频掉：结电容', d: 'C_π、C_μ 在高频把信号短路' },
      { k: 'miller', t: '密勒效应', d: 'C_μ 被放大 (1 + |A|) 倍，成了最大的拦路虎', f: 'C_M ≈ (1 + |A|)·C_μ' },
      { k: 'bw', t: '通频带', d: 'f_L 到 f_H 之间', f: 'BW = f_H − f_L' }
    ] },
    10: { t: '负反馈：用增益换稳定', f: [
      { k: 'open', t: '开环太大', d: '1 mV 就饱和成方波' },
      { k: 'fb', t: '接回一部分输出', d: '只接回 F，闭环增益几乎只看 F', f: 'A_f = A/(1+AF) ≈ 1/F' },
      { k: 'good', t: '换来的好处', d: 'A 变化不影响 A_f；带宽变宽；输出电阻变小' },
      { k: 'pos', t: '接反 = 正反馈', d: '输出顶到电源一边，锁死' },
      { k: 'osc', t: '延迟太多 = 自激', d: '相移转了半圈，负反馈变正反馈；补偿后停振' }
    ] },
    11: { t: '运算电路：虚短 + 虚断', f: [
      { k: 'inv', t: '反相比例', d: '输入电流全部流过 R_f', f: 'u_O = −(R_f/R_1)·u_I' },
      { k: 'vg', t: '虚短、虚断、虚地', d: '负反馈下 u_P ≈ u_N，输入端不取电流' },
      { k: 'sum', t: '求和、减法', d: '几路电流在虚地处相加', f: 'u_O = −R_f(u_1/R_1 + u_2/R_2)' },
      { k: 'int', t: '积分 / 微分', d: '电容换进来：方波 → 三角波，三角波 → 方波', f: 'u_O = −(1/RC)∫u_I dt' }
    ] },
    12: { t: '有源滤波：留下想要的频率', f: [
      { k: 'noise', t: '信号 + 干扰', d: '300 Hz 有用信号上叠着 3 kHz 干扰' },
      { k: 'rc', t: 'RC 低通', d: '电容把快的干扰分流到地', f: 'f_c = 1/(2πRC)' },
      { k: 'load', t: '一接负载就变样', d: '无源滤波怕负载' },
      { k: 'buf', t: '加跟随器：有源', d: '前面安心滤，后面安心用' },
      { k: 'two', t: '二阶更陡；R、C 对调成高通', d: '干扰从 32% 降到 11%' }
    ] },
    13: { t: '振荡与比较器：故意用正反馈', f: [
      { k: 'cmp', t: '比较器', d: '开环运放：输入过门限，输出翻到一边' },
      { k: 'hys', t: '滞回比较器', d: '正反馈给出两个门限，干扰不再让输出乱跳' },
      { k: 'sq', t: '方波 / 三角波发生器', d: '滞回比较器 + RC（或积分器）自己翻来翻去' },
      { k: 'wien', t: '文氏桥', d: '正反馈在 f_0 处 1/3，放大 3 倍刚好起振', f: 'f_0 = 1/(2πRC)，A ≥ 3' },
      { k: 'amp', t: '稳幅', d: '二极管让幅度大时增益自动降到 3' }
    ] },
    14: { t: '功率放大：要力气，也要效率', f: [
      { k: 'spk', t: '喇叭要大电流', d: '电压放大器带不动 8 Ω' },
      { k: 'a', t: '甲类', d: '静态电流大，不响也发烫', f: 'η 很低' },
      { k: 'pp', t: '乙类推挽', d: '两只管子轮流上，静态不耗电', f: 'η_max = π/4 ≈ 78.5%' },
      { k: 'cross', t: '交越失真', d: '过零附近两只都没导通', s: '交接时两人手都松开' },
      { k: 'ab', t: '甲乙类', d: '两只二极管预先偏置，交接不断', f: '静态约 17 mA' }
    ] },
    15: { t: '直流电源：从插座到稳定的直流', f: [
      { k: 'ac', t: '变压', d: '220 V 交流降到合适的峰值' },
      { k: 'rect', t: '整流', d: '二极管让负半周也朝一个方向', f: 'U_O(AV) ≈ 0.9·U_2（桥式）' },
      { k: 'cap', t: '电容滤波', d: '在鼓包之间补水，纹波变小', f: '纹波 ≈ I_O/(2fC)' },
      { k: 'zen', t: '稳压管', d: '电网变化时输出不动；电流大了带不动', s: '溢流阀' },
      { k: 'reg', t: '串联型稳压', d: '调整管 + 误差放大，像三端稳压器 7805', f: 'U_O = U_Z(1 + R_1/R_2)' }
    ] },
    16: { t: 'MOS 共源放大：栅极不取电流，也要偏置', f: [
      { k: 'gate', t: '栅极接地 = 截止', d: '栅极电流为零，但 U_GS 要超过 U_th 才有沟道；直接接地，U_D = V_DD，不放大', s: '电磁铁不耗水，但水压要过最低吸力', f: 'U_GS > U_th' },
      { k: 'div', t: 'R_g1、R_g2 分压 + R_s', d: 'U_G 由分压定，U_GS = U_G − I_D·R_s；解平方律，舍去使 U_GS < U_th 的根', s: '两根细管分出水压，出口细管自动刹车', f: 'I_D = K(U_GS − U_th)²' },
      { k: 'q', t: 'Q 点在恒流区中间', d: 'I_D = 0.5 mA，U_GS = 3 V，U_D = 7 V，U_DS ≥ U_GS − U_th', f: 'U_G = V_DD·R_g2/(R_g1 + R_g2)' },
      { k: 'amp', t: '跨导 g_m 与放大倍数', d: 'g_m = 2K(U_GS − U_th) = 1 mS；有 C_s：A_u = −g_m R_d = −10，去掉 C_s 只剩 −3.3', s: '吸力多一点，流量多多少', f: 'A_u = −g_m R_d' },
      { k: 'buf', t: '输入电阻大', d: 'R_i = R_g1 ∥ R_g2 = 66.7 kΩ，比共射（约 1.3 kΩ）大得多；选讲共漏：A_u ≈ 0.67，输出电阻小', f: 'R_i = R_g1 ∥ R_g2' }
    ] },
    17: { t: '运放的实际使用：纸上算对，板上还要补四个细节', f: [
      { k: 'amp', t: '标准电路', d: '同相放大器 R_f = 10 kΩ、R_1 = 1 kΩ：增益 11，0.2 V 输入 → 2.2 V 输出，闭环带宽约 GBW/11 = 91 kHz', s: '回流细管定下放大 11 倍', f: 'A = 1 + R_f/R_1' },
      { k: 'buf', t: '电源去耦', d: '电源线杂散电感 100 nH，输出级 20 mA/10 ns 的突变顶出约 210 mV 毛刺；0.1 µF 贴着电源脚约 22 mV，3 cm 远约 47 mV', s: '备用小水箱要贴着供水口放', f: 'U = L·di/dt' },
      { k: 'gate', t: '输入保护', d: 'R_in = 10 kΩ + 两只二极管：误接 30 V 时输入脚夹在约 ±12.7 V，电流约 1.73 mA', s: '限流细管 + 单向阀把高水位引走', f: 'I = (30 − 12.7)/R_in' },
      { k: 'clip', t: '容性负载与 R_iso', d: '100 nF 电缆：相位裕度约 33°，过冲约 38%；串 47 Ω 后约 74°，过冲约 1.9%，1 kHz 衰减约 0.04%', s: '出口串一根小细管，不再冲过头', f: 'f = 1/(2π·R_iso·C_L) ≈ 33.9 kHz' },
      { k: 'div', t: '单电源：偏置与轨到轨', d: '2.5 V 偏置让输出在 0.3 ~ 4.7 V；普通运放只有 1.5 ~ 3.5 V（0.2 V 输入约 70% 削顶），轨到轨 0.05 ~ 4.95 V', s: '垫半高水位；出口能晃多大看阀门', f: '2.5 V ± 2.2 V' }
    ] },
    18: { t: '调试与测量：量的动作本身会改变电路', f: [
      { k: 'div', t: '万用表也有输入电阻', d: '10 V 经 1 MΩ/1 MΩ 分压，理论 5.00 V；10 MΩ 的表读 4.76 V（−4.8%），换 100 kΩ 分压只差 0.5%', s: '水表的测量细管会偷喝一点水', f: 'U = 10 × (R_2∥R_m)/(R_1 + R_2∥R_m)' },
      { k: 'buf', t: '探头 ×1 与 ×10', d: '信号源内阻 10 kΩ：×1（120 pF）上升时间约 2.64 µs，×10（15 pF）约 0.33 µs；1 MHz 基波只通过 0.13 与 0.73', s: '探头是个小水盆，灌满要时间', f: 't_r = 2.2·R_s·C' },
      { k: 'clip', t: '探头补偿', d: 'C_1 = R_2C_2/R_1 = 15 pF 方波才平；12 pF 只有 82%，18 pF 冲到 118%', s: '拧小水盆，两边比例要一样', f: 'R_1C_1 = R_2C_2' },
      { k: 'gate', t: '接地夹与带宽', d: '100 nH 长接地夹在约 130 MHz 振铃，过冲约 36%（弹簧针 10 nH 不振铃）；100 MHz 示波器看 5 ns 边沿显示约 6.1 ns', s: '长回水管惯性大；记录仪也有反应速度', f: 't_r = 0.35/BW' },
      { k: 'amp', t: '耦合、触发与分级排查', d: 'AC 耦合让 50 mV 纹波在 10 mV/格占 5 格；触发电平设在信号里画面才稳；故障先查 V_CC，再查 U_B ≈ 2.28 V、U_C ≈ 7.32 V，再看信号（增益 −159，C_e 开路 −2.9）', s: '顺着水流方向一级一级查', f: '电源 → 静态 → 信号' }
    ] },
    19: { t: '信号调理链与 ADC：传感器 → 放大 → 滤波 → ADC', f: [
      { k: 'amp', t: '放大到刚好占满量程', d: '称重电桥满量程 10 mV，不放大只占 3.3 V 量程的 0.3%（码 12，每码约 400 g）；仪放 G = 330（R_G = 152 Ω）后 3.3 V，码 4095，每码约 1.2 g', s: '小活塞推出的水位太低，先放大涨满量水尺', f: 'G = 1 + 50 kΩ/R_G' },
      { k: 'div', t: '位数与 LSB', d: '12 位：1 LSB = 3.3 V/4096 = 0.806 mV，折到传感器端 2.44 µV；8 / 10 / 16 位为 39.1 / 9.77 / 0.153 µV；位数高不等于准', s: '量水尺切成多少格', f: '1 LSB = V_ref/2^N' },
      { k: 'buf', t: '滤波去 50 Hz', d: '5 mV 的 50 Hz 干扰：一阶 RC（10 Hz）只剩 0.196（0.98 mV，约 400 码），不够；二阶 0.040（约 82 码）再加数字平均；稳定约 0.13 s', s: '细管加橡皮膜，一节不够，两节加平均', f: '|A| = 1/√(1 + (f/f₀)²)' },
      { k: 'clip', t: '采样与混叠', d: '1 kHz 采样，900 Hz 被折成 100 Hz；10 Hz 抗混叠低通：一阶 55.6 µV ≈ 23 LSB，二阶 0.62 µV ≈ 0.25 LSB；必须在采样之前滤', s: '拍照太慢，快的被拍成假的慢', f: '|f − k·f_s|' },
      { k: 'gate', t: '基准与 4–20 mA', d: '基准漂 0.1%：满量程码 4091.9，偏小 4.1 个 LSB（比例测量可抵消）；电流环线上电流不变，250 Ω 上 1–5 V，0 mA = 线断了', s: '刻度板会伸缩；管子再长水流不变', f: '码 = V_in/V_ref × 2^N' }
    ] }
  };
  /* 小图标：几笔线条示意（不追求像，只做视觉锚点） */
  const ICON = {
    atom: '<circle cx="0" cy="0" r="10" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="0" cy="0" r="3"/>',
    pair: '<circle cx="-8" cy="0" r="6" fill="#1f5fe0"/><circle cx="8" cy="0" r="6" fill="none" stroke="#c2410c" stroke-width="2.5"/>',
    np: '<rect x="-20" y="-10" width="20" height="20" fill="#e9d5ff"/><rect x="0" y="-10" width="20" height="20" fill="#fed7aa"/>',
    hill: '<path d="M-22 6 L-6 6 Q0 -12 6 -12 L22 -12" fill="none" stroke="currentColor" stroke-width="2.5"/>',
    fwd: '<path d="M-14 -10 L6 0 L-14 10 Z"/><path d="M8 -10 V10" stroke="currentColor" stroke-width="3"/>',
    amp: '<path d="M-22 0 Q-16 -6 -10 0 T2 0" fill="none" stroke="#1f5fe0" stroke-width="2"/><path d="M4 0 Q10 -14 16 0 T28 0" fill="none" stroke="#c2410c" stroke-width="2.5"/>',
    clip: '<path d="M-20 4 Q-12 -14 -4 -10 L4 -10 Q12 -14 20 4" fill="none" stroke="#c2410c" stroke-width="2.5"/>'
  };
  const ic = k => ICON[k] || '';   // 没有专门图标的帧就不画，免得出现没意义的空圈
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const sup = s => esc(s).replace(/\^\{([^}]*)\}/g, '<tspan baseline-shift="super" font-size="10">$1</tspan>');
  /* Wrap summary text. CJK: ~n chars per line; Latin: word-wrap at ~26 chars. */
  const wrapT = (s, n) => {
    const str = String(s);
    if (/\s/.test(str) && !/[\u4e00-\u9fff]/.test(str)) {
      const out = []; let cur = '';
      for (const w of str.split(/\s+/)) { if (!w) continue; if (!cur) cur = w; else if ((cur + ' ' + w).length > 26) { out.push(cur); cur = w; } else cur += ' ' + w; }
      if (cur) out.push(cur); return out;
    }
    const out = []; let cur = ''; for (const ch of str) { cur += ch; if (cur.length >= n && /[，、；：。 ）)]/.test(ch)) { out.push(cur); cur = ''; } else if (cur.length >= n + 4) { out.push(cur); cur = ''; } } if (cur) out.push(cur); return out;
  };
  function svg(ch, soft) {
    const c = D[ch]; if (!c) return '';
    const lines = c.f.map(fr => wrapT(soft && fr.s ? fr.s : fr.d, 14));
    const maxL = Math.max(...lines.map(l => l.length));
    const n = c.f.length, cols = n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), W = 220, H = (soft ? 130 : 170) + Math.max(0, maxL - 4) * 20, gx = 46, gy = 40;
    const w = cols * W + (cols - 1) * gx + 20, h = rows * H + (rows - 1) * gy + 60;
    let g = `<text x="${w / 2}" y="30" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${esc(c.t)}</text>`;
    const pos = i => { const r = Math.floor(i / cols), cc = r % 2 ? cols - 1 - (i % cols) : i % cols; return [10 + cc * (W + gx), 50 + r * (H + gy)]; };   // 蛇形排列：第二行从右往左，箭头不交叉
    c.f.forEach((fr, i) => {
      const [x, y] = pos(i);
      g += `<g transform="translate(${x},${y})"><rect width="${W}" height="${H}" rx="12" fill="var(--sumbg,#fffdf8)" stroke="currentColor" stroke-opacity=".25"/>`;
      g += `<circle cx="22" cy="22" r="13" fill="#1f5fe0"/><text x="22" y="27" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${i + 1}</text>`;
      g += `<g transform="translate(${W - 34},24)" fill="currentColor" color="currentColor">${ic(fr.k)}</g>`;
      g += `<text x="42" y="28" font-size="15" font-weight="800" fill="currentColor">${esc(fr.t)}</text>`;
      lines[i].forEach((ln, j) => { g += `<text x="14" y="${58 + j * 20}" font-size="13.5" fill="currentColor" fill-opacity=".85">${esc(ln)}</text>`; });
      if (fr.f && !soft) g += `<rect x="10" y="${H - 38}" width="${W - 20}" height="28" rx="6" fill="#1f5fe0" fill-opacity=".09"/><text x="${W / 2}" y="${H - 19}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1f5fe0">${sup(fr.f)}</text>`;
      g += '</g>';
      if (i < n - 1) { const [x2, y2] = pos(i + 1); let a, b;
        if (y2 === y) { const dir = x2 > x ? 1 : -1; a = [dir > 0 ? x + W + 4 : x - 4, y + H / 2]; b = [dir > 0 ? x2 - 6 : x2 + W + 6, y2 + H / 2]; }
        else { a = [x + W / 2, y + H + 4]; b = [x2 + W / 2, y2 - 6]; }
        g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#c2410c" stroke-width="3" marker-end="url(#sumArr)"/>`; }
    });
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${esc(c.t)}: Kapitelübersicht"><defs><marker id="sumArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#c2410c"/></marker></defs>${g}</svg>`;
  }
  /* 软核比喻对照表（数据在 analogy.js）：每个比喻对应真实里的什么、在哪类问题上会推错 */
  function analogy(ch, soft) {
    const a = window.Analogy && Analogy[ch]; if (!a) return '';
    return '<details class="sumana"' + (soft ? ' open' : '') + '><summary>Soft-Core im Vergleich: Wo stößt jedes Modell an seine Grenzen?</summary><p class="sab">' + esc(a.base) + '</p>' +
      '<table><tr><th>Im Modell</th><th>In der Schaltung</th><th>Wo führt dich das Modell zu falschen Schlüssen?</th></tr>' + a.rows.map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>').join('') + '</table>' +
      (a.second ? '<p class="sab"><b>Ein anderes Modell:</b></p><table><tr><th>Zweites Modell</th><th>Erklärt gut</th><th>Grenzen</th></tr>' + a.second.map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>').join('') + '</table>' : '') + '</details>';
  }
  function open(ch, soft) {
    let box = document.getElementById('sumBox');
    if (!box) { box = document.createElement('div'); box.id = 'sumBox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Kapitelübersicht'); document.body.appendChild(box);
      box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-x]')) box.hidden = true; });
      addEventListener('keydown', e => { if (e.key === 'Escape') box.hidden = true; }); }
    box.innerHTML = `<div class="sumin"><button type="button" class="sumx" data-x aria-label="Schließen">×</button><div class="sumk">Kapitelübersicht · Kapitel ${ch}${soft ? ' (Soft-Core)' : ''} · Lies von 1 → ${D[ch] ? D[ch].f.length : ''}. Jedes Feld beantwortet die Frage aus dem vorherigen.</div>${svg(ch, soft)}${analogy(ch, soft)}<p class="sumt">Schließ die Übersicht und erklär alles selbst vom ersten bis zum letzten Feld. Wozu brauchst du jeden Schritt? Was löst er? Wenn du hängen bleibst, schau dir den entsprechenden Schritt noch einmal an.</p></div>`;
    box.hidden = false;
  }
  window.Summary = { open, svg, has: ch => !!D[ch] };
})();
