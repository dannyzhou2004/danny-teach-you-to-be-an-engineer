/* chapter list, plans for chapters in progress, glossary */
var More = (function () {
  const ch = [
    { id: 'ch0', n: 0, tr: [['w0', [['把"续流二极管"勾掉，看示波器上开关两端的电压', '断开的瞬间冲到约 600 V（开关被击穿、被钳住），电流被硬切断。勾回去以后，最高只有约 25 V。'], ['把开关频率从最左（20 Hz）慢慢拖到 2 kHz', '平均电流几乎不变（约 5.9 A），纹波从约 12 A 降到不到 1 A：频率只影响纹波，不影响平均值。']]], ['w1', [['选"PWM 方波"，把占空比拖到 0.25', '平均值 2.5 V，有效值 5 V：占空比越小，有效值比平均值大得越多，发热越"吃亏"。']]]], key: [['电感电流不能突变：断开感性负载时，必须给电流留条路（续流二极管）', 'w0'], ['平均值决定电机转矩，有效值决定发热', 'w1'], ['线电压 = √3 × 相电压：400 V = √3 × 230 V', 'w2']], pre: [], sum: '开关几乎不发热；电感把开关的"开开关关"抹成平均值；电感电流不能突变，所以感性负载必须配续流二极管。', sumS: '飞快开关的水龙头 + 有惯性的长水管 = 平稳的平均流量；关水龙头之前，要给水柱留一条旁路。', t: '全局图与前置复习', s: '电感电流、平均值与有效值、三相相量', ok: 1 },
    { id: 'ch1', n: 1, tr: [['w1', [['把电流从 10 A 慢慢拖到 60 A，看谁的导通损耗更小', '大约 29 A（交点）以下 MOSFET 更省，以上 IGBT 更省。'], ['把结温拖到 150 °C', 'MOSFET 的电阻变大，交点从约 29 A 左移到约 12 A：高温时 IGBT 更早占优。']]], ['w2', [['把控制角 α 从 0° 拖到 150°', '负载上只剩正弦的一小段尾巴，平均电压从约 104 V 降到约 7 V。']]]], key: [['四种器件：谁能用门极开、谁能用门极关', 'w0'], ['MOSFET 像电阻，IGBT 像"二极管 + 电阻"：小电流选前者，大电流选后者', 'w1'], ['晶闸管一触即通，电流过零才断', 'w2']], pre: ['ch0'], sum: '选开关看两件事：导通时压降多小（导通损耗），切换得多快（开关损耗）；晶闸管能开不能关，MOSFET 和 IGBT 都能控制开和关。', sumS: '四种阀门：单向阀、一推就开的翻板门、两种电磁阀。好阀门全开时阻力小、开关动作快。', t: '功率半导体', s: '二极管、晶闸管、MOSFET、IGBT；导通与开关损耗', ok: 1 },
    { id: 'ch2', n: 2, tr: [['w1', [['把 α 拖到 90°', '平均电压约为 0：u_d 的正、负面积相等；a 相电流方块比相电压晚 90°（基波位移因数 0）。'], ['把 α 拖到 120°', '平均电压约 −270 V，功率为负：逆变运行，能量回电网。']]]], key: [['三相桥：上排选最高相，下排选最低相', 'm3'], ['U_dα = 1.35·U_L·cos α（国内写 2.34·U_2·cos α）', 'w1'], ['α > 90°：平均电压变负、电流方向不变，能量回电网', 'w1']], pre: ['ch0', 'ch1'], sum: '三相桥：上排选最高、下排选最低；晶闸管推迟 α 角导通，平均电压按 cos α 下降，α > 90° 时能量回电网。', sumS: '上排单向阀选压力最高的水管，下排选最低的；守门人晚开门，压差就变小，拖得太晚，水反而被下游推回水网。', t: '电网换相整流', s: 'B2、B6、B6C；控制角 α；换相重叠', ok: 1 },
    { id: 'ch3', n: 3, tr: [['w0', [['选"降压"，占空比 0.5，把负载电流从 5 A 慢慢拖到 1 A', '电流低于约 3 A 时变成断续：电感电流掉到零停住，输出电压从 24 V 往上升。'], ['负载拖回 5 A，再把电感从 100 µH 拖到约 400 µH', '纹波从 6 A 降到约 1.5 A，临界电流从 3 A 降到约 0.75 A：电感越大，越不容易断续。']]]], key: [['伏秒平衡 → 降压 U_a = D·U_e', 'w0'], ['升压 U_a = U_e/(1 − D)', 'w0'], ['负载太轻会断续，输出电压比公式值高', 'w0']], pre: ['ch0', 'ch1'], sum: '稳态时电感伏秒平衡：降压 U_a = D·U_e，升压 U_a = U_e/(1 − D)；电流断续时公式失效，输出偏高。', sumS: '快速开关的阀门 + 长水管 + 水箱 = 可调的稳定水压；升压就是水锤泵。', t: '直流斩波', s: '降压、升压、电流断续、四象限 H 桥', ok: 1 },
    { id: 'ch4', n: 4, tr: [['w0', [['把调制比 m 拖到 1.2', '状态变成"过调制"：电压不再和 m 成正比（仿真约 378 V，而公式 0.612·m·U_d 给出 343 V，只在 m ≤ 1 时成立）。'], ['先把载波比拖到最左（9），再拖到最右（45）', '电流畸变率 THD 从约 7.4% 降到约 1.4%：谐波被推到更高的频率，电感更容易把它滤掉。']]]], key: [['一个桥臂只有接正、接负两种状态，PWM 调的是平均值', 'm3'], ['正弦三角波调制：U_L1 ≈ 0.612·m·U_d', 'w0'], ['空间矢量调制能多出约 15% 的电压', 'w1']], pre: ['ch3'], sum: '每个桥臂只有接正、接负两种状态；PWM 让局部平均值沿正弦走，电机的电感把电流抹成正弦。', sumS: '三个三通阀飞快地在水塔和水池之间切换，比例按正弦慢慢变，长水管里的水流就前后晃成正弦。', ok: 1, t: '逆变器', s: '两电平逆变器、PWM 调制、空间矢量调制',
      h: '两电平逆变器只有 8 种开关状态，正弦是"平均"出来的', l: '三相逆变器每个桥臂只有上管通或下管通两种状态，合起来只有 8 种开关组合。调制的任务，是让这 8 种状态在每个开关周期里按合适的比例轮流出现。',
      p: [['正弦三角波调制', '基础', '载波与调制波比较生成 PWM，看输出电压的频谱和调制比 m 的作用。'], ['空间矢量调制（Raumzeigermodulation）', '进阶', '在六边形里用相邻两个基本矢量合成参考矢量，电压利用率比正弦三角波调制高约 15%。'], ['死区与过调制', '进阶', '死区（Totzeit）造成的电压误差，以及调制比超过线性范围后的波形。']] },
    { id: 'ch5', n: 5, tr: [['w0', [['默认是异步电机 + 恒转矩负载：点"交点 1"（660 r/min 那个），再点"给一个扰动 +80 r/min"', '转速一路跑到 1440 r/min：这个交点不稳定。换成"−80"，电机直接停转。'], ['换成"风机泵类"负载，再给扰动', '只剩一个交点（约 1445 r/min），扰动后转速又回到原处：稳定。']]]], key: [['J·dω/dt = M_M − M_L：转矩差决定加速', 'intu'], ['工作点 = 电机特性和负载特性的交点', 'w0'], ['稳定条件：交点处 dM_M/dn < dM_L/dn', 'w0']], pre: [], sum: 'J·dω/dt = M_M − M_L：转矩差决定加速；两条特性的交点是工作点；交点处电机特性比负载特性下降得更快，才稳定。', sumS: '踩踏的力大于阻力就加速，相等就匀速；被推一把后能自己回到原来的速度，才是稳定的速度。', ok: 1, t: '传动基础', s: '运动方程、负载特性、四象限、稳定性',
      h: 'J·dω/dt = M<sub>M</sub> − M<sub>L</sub>：转矩差决定加速', l: '电机转矩和负载转矩相等时转速不变，这就是工作点。所有调速和制动问题，归根结底是改变电机特性，让它和负载特性在想要的地方相交。',
      p: [['负载特性族与工作点', '基础', '恒转矩、风机泵类、恒功率、位能性负载，和电机特性的交点。'], ['四象限运行', '基础', '电动和制动、正转和反转，配合主打实验台。'], ['静态稳定判据', '进阶', '在交点附近加一个转速扰动，看工作点被拉回还是跑掉。'], ['齿轮折算', '进阶', '把负载侧的转矩和惯量折算到电机轴，以及最佳传动比。']] },
    { id: 'ch6', n: 6, tr: [['w0', [['点"串电阻 3 Ω"，看右边的功率去向', '效率从 93% 掉到 73%：约 20% 的输入功率烧在电阻上，转速从 1398 降到约 1090 r/min。'], ['点"弱磁 70 %"', '转速升到约 1935 r/min，但电枢电流升到约 21 A，超过额定 15 A：弱磁时必须减小负载。']]]], key: [['E = kΦ·ω，M = kΦ·I：反电动势让电机自动限流', 'm3'], ['调压平移特性；串电阻浪费能量；弱磁转得更快但力气变小', 'w0'], ['基速以下恒转矩，基速以上恒功率', 'w1']], pre: ['ch5'], sum: 'E = kΦ·ω，M = kΦ·I：调电压平移特性，串电阻浪费能量，弱磁转得更快但力气变小。', sumS: '换电池电压、捏刹车、换高速档：三种办法改变车速，只有换电压既好用又不浪费。', ok: 1, t: '直流电机', s: '等效电路、调压调速、弱磁',
      h: '基速以下调电枢电压，基速以上减弱磁场', l: '他励直流电机的转矩正比于电枢电流，感应电压正比于转速，所以控制起来最直观，是理解所有电机控制的起点。',
      p: [['等效电路与 n–M 特性', '基础', '拖动电枢电压、电枢电阻、磁通，看机械特性怎么平移、变斜。'], ['三种调速方式对比', '基础', '调压、串电阻、弱磁：哪种省电、哪种特性硬。'], ['弱磁区恒功率', '进阶', '转速超过基速后，转矩上限按 1/n 下降。'], ['起动暂态', '进阶', '直接起动的电流冲击，以及限流起动。']] },
    { id: 'ch7', n: 7, tr: [['w0', [['点"只用 P"', '突加负载后，转速回不到给定值：最终稳态误差不为零。'], ['先点"按 BO / SO 整定"，再点"SO + 给定滤波"，比较超调', '超调从约 46% 降到约 5%：给定滤波把 PI 零点引起的超调削掉了。']]]], key: [['电流环在内、转速环在外，内环要快得多', 'intu'], ['P 让响应快，I 消除稳态误差', 'w0'], ['BO 超调约 4.3%，SO 约 43%（加给定滤波约 8%）', 'w0']], pre: ['ch6'], sum: '内环电流要快，外环转速可以慢；P 管反应快，I 管最终准；电流环按 BO 整定，转速环按 SO 整定。', sumS: '腿（内环）反应要比眼睛看速度表（外环）快得多；"差多少补多少"再加上"一直慢就一直加力"，速度才稳。', ok: 1, t: '级联控制', s: '电流环、转速环、BO 与 SO 整定',
      h: '电流环在内，转速环在外，内环要比外环快得多', l: '级联控制（Kaskadenregelung）把一个难调的问题拆成两个好调的问题：内环让电流（也就是转矩）听话，外环再用它去控制转速。',
      p: [['PI 控制器的直观作用', '基础', 'P 让响应变快，I 消除稳态误差，拖动看两者的配合。'], ['阶跃响应与突加负载', '基础', '转速给定阶跃后，再突加负载，看转速下跌和恢复。'], ['BO / SO 整定', '进阶', '按模最佳整定电流环、按对称最佳整定转速环，以及给定滤波的作用。']] },
    { id: 'ch8', n: 8, tr: [['w0', [['选"三相不对称"，把 L2 电流幅值拖到 0', '合成箭头尖端画出的轨迹从圆变成椭圆：磁场转得不匀，大小也在变。'], ['回到"三相对称"，勾选"相序反转"', '红色合成箭头反着转。']]]], key: [['三相电流 + 三相绕组 = 幅值不变的旋转磁场', 'm3'], ['同步转速 n_s = 60·f/p；对调两相就反转', 'm3'], ['Park 变换后，交流量变成直流量', 'w1']], pre: ['ch0'], sum: '三个只会脉振的线圈，在空间和时间上各错开 120°，合成一个幅值不变的旋转磁场：n_s = 60·f/p。', sumS: '三排观众按顺序站起来，没有人离开座位，人浪却绕着体育场跑起来了。', ok: 1, t: '旋转磁场与空间矢量', s: '三相合成旋转磁场、Clarke / Park 变换',
      h: '三相电流合成一个转动的矢量', l: '三个空间上错开 120° 的绕组，通入时间上错开 120° 的电流，合成的磁动势就以同步转速旋转。空间矢量把三相量压缩成一个复数，是后面所有交流电机控制的语言。',
      p: [['旋转磁场动画', '基础', '三相电流与合成磁动势；三相不平衡时轨迹变成椭圆。'], ['空间矢量', '进阶', '从三相量到一个复平面上的矢量。'], ['Clarke / Park 变换', '进阶', 'abc → αβ → dq：转到同步坐标系后，交流量变成直流量。']] },
    { id: 'ch9', n: 9, tr: [['w0', [['在"变频"模式下把频率拖到 25 Hz', '整条曲线往下平移，同步转速 750 r/min，最大转矩不变。'], ['频率拖到 10 Hz，再把"低频电压补偿"勾掉', '最大转矩从 180 N·m 掉到约 126 N·m：低频时定子电阻的压降不能忽略。']]]], key: [['转差率 s = (n_s − n)/n_s：有转差才有转矩', 'm3'], ['Kloss 曲线：最大转矩和转子电阻无关，只看 (U/f)²', 'w0'], ['变频调速把整条曲线平移，是最好的调速方法', 'w0']], pre: ['ch8', 'ch5'], sum: '有转差才有转矩：负载越大转差越大，超过最大转矩就失速；变频调速把整条曲线平移。', sumS: '帆船永远比风慢一点，货越重慢得越多，帆上的力越大；太重就翻船。改风速（变频）是最好的调速办法。', ok: 1, t: '异步电机', s: 'Kloss 公式、U/f 调速、磁场定向控制',
      h: '转差率决定转矩', l: '异步电机（Asynchronmaschine）转子跟不上旋转磁场，靠这点"落后"在转子里感应出电流、产生转矩。落后得越多，转矩越大，直到最大转矩（Kippmoment）。',
      p: [['Kloss 曲线', '基础', 'M/M<sub>K</sub> = 2/(s/s<sub>K</sub> + s<sub>K</sub>/s)；拖动转子电阻看临界转差率移动、最大转矩不变。'], ['U/f 调速', '基础', '基频以下恒 U/f、基频以上弱磁的曲线族。'], ['等效电路与功率流', '进阶', '从输入功率到气隙功率、转子铜耗和机械功率。'], ['磁场定向控制', '进阶', '和 U/f 控制比较突加负载时的转矩响应。']] },
    { id: 'ch10', n: 10, tr: [['w0', [['把母线电压从 300 V 拖到 450 V', '基速从约 2900 r/min 升到约 4400 r/min：电压越高，恒转矩区越宽。']]]], key: [['同步运行：负载角 δ 超过 90° 就失步', 'm3'], ['i_q 出转矩：M = 1.5·p·ψ_PM·i_q', 'm3'], ['负 i_d 弱磁：基速以上转矩下降、功率大致不变', 'w0']], pre: ['ch8', 'ch9'], sum: '转子磁铁被旋转磁场牵着同步转；i_q 出转矩，负 i_d 弱磁；负载角超过 90° 就失步。', sumS: '狗被绳子牵着同步走：侧着拉最省力，拉得太斜就挣脱；跑得太快时，往回拽一点绳子才能跟上。', ok: 1, t: '永磁同步电机', s: 'dq 模型、转矩–转速包络、弱磁',
      h: 'i<sub>q</sub> 出转矩，负 i<sub>d</sub> 用来弱磁', l: '永磁同步电机（PMSM）在 dq 坐标系里像一台直流电机：q 轴电流管转矩，d 轴电流管磁场。转速升高到电压极限后，只能注入负 d 轴电流来"抵消"一部分永磁磁链。',
      p: [['转矩–转速包络', '基础', '恒转矩区和恒功率区，以及它们的分界。'], ['dq 平面电流圆与电压椭圆', '进阶', '转速升高时电压椭圆缩小，工作点被迫向负 i<sub>d</sub> 方向移动。']] }
  ];

  function soon(id) {
    const c = ch.find(x => x.id === id); if (!c) return;
    document.getElementById('soonK').textContent = '第 ' + c.n + ' 章 · ' + c.t + '（制作中）';
    document.getElementById('soonH').innerHTML = c.h;
    document.getElementById('soonL').textContent = c.l;
    document.getElementById('soonP').innerHTML = c.p.map(p => `<div><b>${p[0]}<span class="tag ${p[1] === '基础' ? 'b' : 'a'}">${p[1]}</span></b>${p[2]}</div>`).join('');
  }

  const terms = [
    ['续流二极管', 'Freilaufdiode', 'freewheeling diode', 0],
    ['时间常数', 'Zeitkonstante', 'time constant', 0],
    ['有效值', 'Effektivwert', 'RMS value', 0],
    ['线电压 / 相电压', 'verkettete Spannung / Strangspannung', 'line / phase voltage', 0],
    ['功率半导体', 'Leistungshalbleiter', 'power semiconductor', 1],
    ['晶闸管', 'Thyristor', 'thyristor (SCR)', 1],
    ['门极', 'Gate', 'gate', 1],
    ['导通损耗', 'Durchlassverluste', 'conduction losses', 1],
    ['开关损耗', 'Schaltverluste', 'switching losses', 1],
    ['开关频率', 'Schaltfrequenz', 'switching frequency', 1],
    ['阻断电压', 'Sperrspannung', 'blocking voltage', 1],
    ['电网换相变流器', 'netzgeführter Stromrichter', 'line-commutated converter', 2],
    ['控制角', 'Steuerwinkel', 'firing (delay) angle', 2],
    ['换相', 'Kommutierung', 'commutation', 2],
    ['换相重叠角', 'Überlappungswinkel', 'overlap angle', 2],
    ['理想空载直流电压', 'ideelle Leerlaufgleichspannung', 'ideal no-load DC voltage', 2],
    ['整流运行', 'Gleichrichterbetrieb', 'rectifier operation', 2],
    ['逆变运行', 'Wechselrichterbetrieb', 'inverter operation', 2],
    ['换相失败（逆变颠覆）', 'Wechselrichterkippen', 'commutation failure', 2],
    ['基波位移因数', 'Verschiebungsfaktor', 'displacement factor', 2],
    ['电网谐波', 'Netzrückwirkungen, Oberschwingungen', 'line harmonics', 2],
    ['直流斩波器', 'Gleichstromsteller', 'DC chopper, DC–DC converter', 3],
    ['降压斩波', 'Tiefsetzsteller', 'buck converter', 3],
    ['升压斩波', 'Hochsetzsteller', 'boost converter', 3],
    ['占空比', 'Tastgrad', 'duty cycle', 3],
    ['电流断续', 'lückender Betrieb', 'discontinuous conduction (DCM)', 3],
    ['伏秒平衡', 'Spannungs-Zeit-Flächen-Gleichgewicht', 'volt-second balance', 3],
    ['四象限斩波器（H 桥）', 'Vierquadrantensteller', 'four-quadrant chopper, H-bridge', 3],
    ['直流母线', 'Zwischenkreis', 'DC link', 3],
    ['制动斩波器 / 制动电阻', 'Bremschopper / Bremswiderstand', 'brake chopper / braking resistor', 3],
    ['逆变器', 'Wechselrichter', 'inverter', 4],
    ['空间矢量调制', 'Raumzeigermodulation', 'space vector modulation', 4],
    ['死区时间', 'Totzeit, Verriegelungszeit', 'dead time', 4],
    ['运动方程', 'Bewegungsgleichung', 'equation of motion', 5],
    ['负载转矩', 'Lastmoment', 'load torque', 5],
    ['转动惯量', 'Trägheitsmoment', 'moment of inertia', 5],
    ['直流电机', 'Gleichstrommaschine', 'DC machine', 6],
    ['他励', 'fremderregt', 'separately excited', 6],
    ['电枢', 'Anker', 'armature', 6],
    ['弱磁', 'Feldschwächung', 'field weakening', 6],
    ['级联控制', 'Kaskadenregelung', 'cascade control', 7],
    ['模最佳', 'Betragsoptimum (BO)', 'modulus optimum', 7],
    ['对称最佳', 'Symmetrisches Optimum (SO)', 'symmetrical optimum', 7],
    ['空间矢量', 'Raumzeiger', 'space vector', 8],
    ['旋转磁场', 'Drehfeld', 'rotating field', 8],
    ['异步电机', 'Asynchronmaschine', 'induction machine', 9],
    ['转差率', 'Schlupf', 'slip', 9],
    ['最大转矩 / 临界转差率', 'Kippmoment / Kippschlupf', 'breakdown torque / slip', 9],
    ['磁场定向控制', 'feldorientierte Regelung', 'field-oriented control', 9],
    ['永磁同步电机', 'permanenterregte Synchronmaschine', 'PM synchronous machine (PMSM)', 10],
    ['逆变角 β = π − α', 'β = 180° − α（德国教材少单独命名，常直接用 α）', 'advance angle', 2],
    ['载波比 / 调制比', 'Pulszahl / Modulationsgrad', 'frequency ratio / modulation index', 4],
    ['过调制', 'Übermodulation', 'overmodulation', 4],
    ['静差率 / 调速范围', 'statische Drehzahlabweichung / Stellbereich', 'speed regulation / speed range', 6],
    ['恒转矩区 / 恒功率区', 'Ankerstellbereich / Feldschwächbereich', 'constant-torque / constant-power region', 6],
    ['典型 I 型 / II 型系统', 'Betragsoptimum / Symmetrisches Optimum', 'modulus / symmetrical optimum', 7],
    ['给定滤波', 'Sollwertglättung', 'reference prefilter', 7],
    ['坐标变换（3s/2s、2s/2r）', 'Clarke- / Park-Transformation', 'Clarke / Park transform', 8],
    ['机械特性实用表达式（Kloss 公式）', 'Kloss\'sche Formel', 'Kloss formula', 9],
    ['星–三角起动', 'Stern-Dreieck-Anlauf', 'star-delta starting', 9],
    ['最大转矩电流比控制', 'MTPA', 'maximum torque per ampere (MTPA)', 10],
    ['表贴式 / 内置式永磁', 'Oberflächen- / vergrabene Magnete', 'surface-mounted / interior PM', 10]
  ];
  const syms = [
    ['转矩', 'M', 'T', 'M'],
    ['转速', 'n（1/min）', 'n 或 ω<sub>m</sub>（rad/s）', 'n，换算用 ω = 2πn/60'],
    ['电枢电压 / 电流', 'U<sub>A</sub>, I<sub>A</sub>', 'V<sub>a</sub>, I<sub>a</sub>', 'U<sub>A</sub>, I<sub>A</sub>'],
    ['斩波器输入 / 输出电压', 'U<sub>e</sub> / U<sub>a</sub>（Eingang / Ausgang）', 'V<sub>in</sub> / V<sub>out</sub>', 'U<sub>e</sub> / U<sub>a</sub>（注意和电枢 U<sub>A</sub> 大小写不同）'],
    ['占空比', 'a 或 D', 'D', 'D'],
    ['磁链', 'ψ', 'λ', 'ψ'],
    ['转动惯量', 'J（部分教材写 Θ）', 'J', 'J'],
    ['线电压', 'U<sub>L</sub>, U<sub>verk</sub>', 'V<sub>LL</sub>', 'U<sub>L</sub>'],
    ['直流侧电压 / 电流', 'U<sub>d</sub>, I<sub>d</sub>', 'V<sub>d</sub>, I<sub>d</sub>', 'U<sub>d</sub>, I<sub>d</sub>'],
    ['控制角', 'α', 'α', 'α']
  ];

  App.def('terms', () => {
    const tt = document.getElementById('tt'), q = document.getElementById('tq');
    const name = n => n === 0 ? '第 0 章' : '第 ' + n + ' 章';
    const draw = () => {
      const s = q.value.trim().toLowerCase();
      const rows = terms.filter(t => !s || t.slice(0, 3).some(x => x.toLowerCase().includes(s))).sort((a, b) => a[3] - b[3]);
      tt.innerHTML = '<thead><tr><th>中文</th><th>Deutsch</th><th>English</th><th>章节</th></tr></thead><tbody>' +
        (rows.length ? rows.map(t => `<tr><td>${t[0]}</td><td>${t[1]}</td><td>${t[2]}</td><td>${name(t[3])}</td></tr>`).join('') : '<tr><td colspan="4">没有找到，换个写法试试。</td></tr>') + '</tbody>';
    };
    q.addEventListener('input', draw); draw();
    document.getElementById('ts').innerHTML = '<thead><tr><th>物理量</th><th>德国教材常见</th><th>英美教材常见</th><th>本站写法</th></tr></thead><tbody>' +
      syms.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') + '</tbody>';
  });

  const DONE = () => { try { return JSON.parse(localStorage.getItem('leea.done') || '{}'); } catch (e) { return {}; } };
  const setDone = id => { try { const d = DONE(); d[id] = 1; localStorage.setItem('leea.done', JSON.stringify(d)); } catch (e) { } marks(); };
  function marks() {
    const d = DONE();
    document.querySelectorAll('#nav a').forEach(a => { const id = a.getAttribute('href').slice(1); a.classList.toggle('done', !!d[id]); });
    document.querySelectorAll('#hRoute a').forEach(a => { const id = a.getAttribute('href').slice(1); a.classList.toggle('done', !!d[id]); });
  }
  const sb = t => t.replace(/([A-Za-zα-ωΦΨ])_([A-Za-z0-9α]+)/g, '$1<sub>$2</sub>');
  function target(sec, t) {
    if (t === 'm3') return sec.querySelector('[id^=m3-]');
    if (t === 'intu') return sec.querySelector('.intu');
    return sec.querySelectorAll('.w')[+t.slice(1)];
  }
  function decorate(id) {
    const sec = document.getElementById('v-' + id); if (!sec || sec.dataset.dec) return; sec.dataset.dec = '1';
    const c = ch.find(x => x.id === id);
    if (c && c.ok) {
      const lede = sec.querySelector('.lede'), has3d = !!sec.querySelector('[id^=m3-]');
      /* fold advanced widgets */
      sec.querySelectorAll('.w.adv').forEach(w => {
        w.classList.add('fold');
        const b = document.createElement('button'); b.type = 'button'; b.className = 'foldbtn';
        b.innerHTML = '进阶内容，第一次学可以先跳过　<b>展开 ▾</b>';
        b.addEventListener('click', () => { w.classList.toggle('fold'); b.innerHTML = w.classList.contains('fold') ? '进阶内容，第一次学可以先跳过　<b>展开 ▾</b>' : '<b>收起 ▴</b>'; });
        w.querySelector('h3').after(b);
      });
      /* key points */
      const kb = document.createElement('div'); kb.className = 'keys';
      kb.innerHTML = '<h3>本章 3 个重点</h3><ol>' + c.key.map((k, i) => { const el = target(sec, k[1]); const adv = el && el.classList.contains('adv'); return `<li class="${adv ? 'hard' : ''}"><button type="button" data-k="${i}">${sb(k[0])}</button></li>` + (adv ? `<li class="soft">${sb(k[0])}<span class="cap">（硬核里有对应的进阶图）</span></li>` : ''); }).join('') + '</ol>';
      kb.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; const el = target(sec, c.key[+b.dataset.k][1]); if (!el) return; if (el.classList.contains('fold')) el.querySelector('.foldbtn').click(); el.scrollIntoView({ behavior: App.reduced ? 'auto' : 'smooth', block: 'start' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); });
      c.key.forEach(k => { const el = target(sec, k[1]); if (el && el.classList.contains('w') && !el.querySelector('.tag.k')) el.querySelector('h3').insertAdjacentHTML('beforeend', '<span class="tag k">★ 重点</span>'); });
      const g = document.createElement('div'); g.className = 'guide';
      g.innerHTML = `<p><b>本章怎么学：</b>${has3d ? '① 先看下面的 3D 讲解，用 ▶ 一步步往下点（每一步只多一样新东西）；② ' : '① '}拖动标了 <span class="tag k">★ 重点</span> 的交互图，验证自己的理解；${has3d ? '③' : '②'} 最后做 3 道自测，全对就算学完。<span class="soft">遇到蓝色虚线的词，点一下就有通俗解释。</span><span class="hard">蓝色虚线的词可以点开看解释；进阶内容默认折叠。</span></p>` +
        (c.pre && c.pre.length ? `<p class="pre"><b>先看过这些会更轻松：</b>${c.pre.map(x => { const d = ch.find(y => y.id === x); return `<a href="#${x}">第 ${d.n} 章 ${d.t}</a>`; }).join('　')}</p>` : '');
      if (lede) { lede.after(g); g.after(kb); }
      (c.tr || []).forEach(([t, list]) => { const el = target(sec, t); if (!el) return; const d = document.createElement('div'); d.className = 'trybox'; d.innerHTML = '<b>试一试：先猜结果，再动手，最后点开对答案</b><ol class="tasks">' + list.map(x => `<li>${sb(x[0])}<details><summary>应该看到什么</summary>${sb(x[1])}</details></li>`).join('') + '</ol>'; el.appendChild(d); });
      const q = sec.querySelector('.quiz');
      if (q && c.sum) { const sm = document.createElement('div'); sm.className = 'sum'; sm.innerHTML = `<p class="hard"><b>一句话记住：</b>${sb(c.sum)}</p><p class="soft"><b>一句话记住：</b>${sb(c.sumS || c.sum)}</p>`; q.before(sm); }
      if (q) {
        const i = ch.indexOf(c), prev = ch[i - 1], next = ch[i + 1];
        const done = document.createElement('p'); done.className = 'qdone'; done.hidden = !DONE()[id]; done.innerHTML = '✓ 本章自测全对，已记为学完。' + (next ? `<a href="#${next.id}">接着学第 ${next.n} 章 ${next.t} →</a>` : '<a href="#cheat">去看公式速查卡 →</a>');
        q.appendChild(done);
        q.addEventListener('quizdone', () => { setDone(id); done.hidden = false; });
        const nv = document.createElement('div'); nv.className = 'chnav';
        nv.innerHTML = (prev ? `<a href="#${prev.id}">← 第 ${prev.n} 章 ${prev.t}</a>` : '<a href="#home">← 首页</a>') + (next ? `<a href="#${next.id}">第 ${next.n} 章 ${next.t} →</a>` : '<a href="#cheat">公式速查卡 →</a>');
        q.after(nv);
      }
    }
    if (window.Gloss) Gloss.link(sec);
    marks();
  }
  return { ch, soon, decorate, marks };
})();
