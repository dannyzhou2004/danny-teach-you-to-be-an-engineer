/* Clickable terms: plain-language definitions, auto-linked in text blocks (first occurrence per block). Blue dashed = clickable. */
var Gloss = (function () {
  /* [names (first = title), plain definition, Deutsch, English, chapter] */
  const D = [
    [['电压'], '两点之间推动电荷的"压力差"，单位伏特（V）。在 3D 电路板上就是两根导线的高度差。', 'Spannung', 'voltage', 0],
    [['电流'], '每秒流过导线截面的电荷量，单位安培（A）。在 3D 电路板上是黄色小球的流速。', 'Strom', 'current', 0],
    [['电阻'], '阻碍电流、把电能变成热的元件。欧姆定律：电压 = 电阻 × 电流。', 'Widerstand', 'resistor', 0],
    [['电感'], '一圈圈的线圈。电流一变化，它两端就产生电压 u = L·di/dt，所以它让电流不能突变，像有惯性的水柱。', 'Induktivität', 'inductor', 0],
    [['电容'], '两块隔开的极板，能存电荷。它让电压不能突变，常用来稳住电压，像水箱。', 'Kondensator', 'capacitor', 0],
    [['时间常数'], '电路"反应快慢"的尺度。RL 电路 τ = L/R：过一个 τ，变化大约完成 63%，过 5 个 τ 基本结束。', 'Zeitkonstante', 'time constant', 0],
    [['平均值'], '一个周期里电压或电流的平均高度。电机的转矩、电容上的直流电压都看平均值。', 'Mittelwert', 'average value', 0],
    [['有效值'], '产生同样发热的等效直流值（RMS）。电阻、导线发热看有效值。', 'Effektivwert', 'RMS value', 0],
    [['占空比'], '开关在一个周期里"开着"的时间所占的比例，0 到 1 之间，常写成 D。', 'Tastgrad', 'duty cycle', 3],
    [['开关频率'], '开关每秒开合多少次。越高，电流越平稳，但开关损耗越大。', 'Schaltfrequenz', 'switching frequency', 1],
    [['相电压'], '每根相线对中性点的电压。德国家用电网是 230 V（有效值）。', 'Strangspannung', 'phase voltage', 0],
    [['线电压'], '两根相线之间的电压，等于相电压的 √3 倍：400 V。', 'verkettete Spannung', 'line voltage', 0],
    [['三相电', '三相'], '三根相线的交流电，彼此错开三分之一个周期（120°）。三相加起来功率平稳，还能产生旋转磁场。', 'Drehstrom', 'three-phase', 0],
    [['中性点'], '三相电源或星形绕组的公共连接点，电位约为 0。', 'Sternpunkt', 'neutral point', 2],
    [['续流二极管'], '反并在感性负载两端的二极管。开关断开时给电感电流留一条路，避免电压尖峰。', 'Freilaufdiode', 'freewheeling diode', 0],
    [['电压尖峰', '尖峰'], '电感电流被突然切断时产生的极高电压，可能击穿开关。', 'Spannungsspitze', 'voltage spike', 0],
    [['二极管'], '只让电流单向流动的器件：正向导通（约 0.7 V 压降），反向截止。像单向阀。', 'Diode', 'diode', 1],
    [['晶闸管'], '门极给一个脉冲就导通，之后自己保持导通，要等电流降到零才关断。像一推就开、水停才合上的翻板门。', 'Thyristor', 'thyristor', 1],
    [['MOSFET'], '用门极电压控制通断的开关，导通时像一个小电阻，开关速度很快，适合中低压。', 'MOSFET', 'MOSFET', 1],
    [['IGBT'], '门极电压控制的大功率开关，导通时像"二极管 + 小电阻"，适合高压、大电流。', 'IGBT', 'IGBT', 1],
    [['门极'], '开关器件上专门用来控制通断的那只"控制脚"。', 'Gate', 'gate', 1],
    [['导通损耗'], '开关导通时，电流流过它那一点点压降所产生的热。', 'Durchlassverluste', 'conduction losses', 1],
    [['开关损耗'], '开关切换的那一瞬间电压和电流同时不为零而产生的热。切换越频繁越多。', 'Schaltverluste', 'switching losses', 1],
    [['结温'], '半导体芯片内部的温度，是器件真正的极限，通常 150–175 °C。', 'Sperrschichttemperatur', 'junction temperature', 1],
    [['整流'], '把交流变成直流。', 'Gleichrichtung', 'rectification', 2],
    [['直流母线', '母线'], '变流器里的直流"总线"：一根正、一根负，其他部分都从这里取电。', 'Zwischenkreis', 'DC link', 2],
    [['控制角'], '晶闸管比"本该自然导通的时刻"推迟多少角度才触发。α 越大，直流平均电压越低。', 'Steuerwinkel', 'firing angle', 2],
    [['换相'], '电流从一只器件转移到另一只器件的过程。', 'Kommutierung', 'commutation', 2],
    [['重叠角'], '因为电网有电感，换相不是瞬间完成的，两相同时导通持续的那段角度。', 'Überlappungswinkel', 'overlap angle', 2],
    [['逆变运行'], 'α > 90° 时直流平均电压变负，能量从直流侧回到电网。', 'Wechselrichterbetrieb', 'inverter operation', 2],
    [['纹波'], '叠加在直流电压或电流上的起伏。', 'Welligkeit', 'ripple', 2],
    [['谐波'], '频率是基波整数倍的正弦成分。任何非正弦波形都能拆成基波 + 各次谐波。', 'Oberschwingung', 'harmonic', 2],
    [['位移因数', '功率因数'], '电流波形落后电压多少的度量，cos φ 越接近 1 越好；越小，电网要额外输送越多的无功。', 'Verschiebungsfaktor', 'displacement factor', 2],
    [['降压斩波'], '用开关把直流电压"切"低：U_a = D·U_e。', 'Tiefsetzsteller', 'buck converter', 3],
    [['升压斩波'], '利用电感的"冲劲"把直流电压抬高：U_a = U_e/(1 − D)。', 'Hochsetzsteller', 'boost converter', 3],
    [['斩波器', '斩波'], '用开关把一个直流电压变成另一个直流电压的电路。', 'Gleichstromsteller', 'DC chopper', 3],
    [['伏秒平衡'], '稳态时电感一个周期里"充进去"的伏秒等于"放出来"的伏秒。几乎所有斩波器公式都从它推出来。', 'Spannungs-Zeit-Fläche', 'volt-second balance', 3],
    [['断续'], '电感电流在每个周期里降到零、停住一段时间。这时输出电压不再只由占空比决定。', 'lückender Betrieb', 'discontinuous conduction', 3],
    [['H 桥', 'H桥'], '四个开关组成的桥，能给负载加正或负的电压，电流也能双向流：四象限都能运行。', 'Vierquadrantensteller', 'H-bridge', 3],
    [['制动电阻'], '电机回馈的能量送不回电网时，用来把这部分能量烧成热的电阻。', 'Bremswiderstand', 'braking resistor', 3],
    [['逆变器'], '把直流变成交流的电路。', 'Wechselrichter', 'inverter', 4],
    [['桥臂'], '上下两个开关串联组成的"一条腿"，中点就是输出。两个开关绝不能同时导通。', 'Brückenzweig', 'bridge leg', 4],
    [['PWM', '脉宽调制'], '开关频率不变，调节每个周期里"开"的宽度，让平均值按需要变化。', 'Pulsweitenmodulation', 'pulse-width modulation', 4],
    [['调制比'], '正弦调制波和三角载波的幅值之比，决定输出电压大小。', 'Modulationsgrad', 'modulation index', 4],
    [['载波'], 'PWM 里用来和调制波比较的高频三角波，它的频率就是开关频率。', 'Trägersignal', 'carrier', 4],
    [['空间矢量调制'], '把三相看成一个旋转的矢量，用相邻两个开关状态和零矢量按比例凑出它。电压利用率比正弦三角波调制高约 15%。', 'Raumzeigermodulation', 'space vector modulation', 4],
    [['零矢量'], '三个桥臂同时接正或同时接负的开关状态，线电压为零。', 'Nullzeiger', 'zero vector', 4],
    [['死区'], '同一桥臂上下管换向时故意留出的"两个都关"的时间，防止直通短路。', 'Totzeit', 'dead time', 4],
    [['共模电压'], '三个输出电压的平均值。PWM 下它会跳变，可能在电机轴承里引起电流。', 'Gleichtaktspannung', 'common-mode voltage', 4],
    [['转矩'], '让东西转起来的"力 × 力臂"，单位 N·m。德国教材写 M，英美和国内常写 T。', 'Drehmoment', 'torque', 5],
    [['转速'], '每分钟转多少圈（r/min）。ω = 2πn/60 是每秒转过的弧度。', 'Drehzahl', 'speed', 5],
    [['转动惯量'], '转动的物体有多"沉"：越大越难加速，也越难刹住。', 'Trägheitsmoment', 'moment of inertia', 5],
    [['负载转矩'], '负载对电机的"阻力"转矩，比如摩擦、风阻、重物的重力。', 'Lastmoment', 'load torque', 5],
    [['工作点'], '电机转矩等于负载转矩的那个转速，电机在这里匀速转。', 'Arbeitspunkt', 'operating point', 5],
    [['四象限'], '按转速正负和转矩正负分成的四种运行状态：正转电动、正转制动、反转电动、反转制动。', 'Vierquadrantenbetrieb', 'four-quadrant operation', 5],
    [['位能性负载'], '像重物、电梯这样的负载：重力转矩的方向不随转速方向改变，下放时会拖着电机转。', 'potenzielle Last', 'active (gravitational) load', 5],
    [['回馈制动'], '电机当发电机用来刹车，把动能变成电能送回电源。', 'generatorisches Bremsen', 'regenerative braking', 5],
    [['传动比'], '电机转速和负载转速之比，比如减速齿轮。', 'Übersetzung', 'gear ratio', 5],
    [['反电动势'], '电机转起来时线圈切割磁感线产生的电压，方向和外加电压相反：E = kΦ·ω。转得越快越大。', 'induzierte Gegenspannung', 'back EMF', 6],
    [['电枢'], '直流电机里通着主电流、在磁场中转动的那部分线圈。', 'Anker', 'armature', 6],
    [['换向器'], '直流电机转子上的分片铜环，和电刷配合，每转半圈把线圈电流反过来，让力矩始终同向。', 'Kommutator', 'commutator', 6],
    [['电刷'], '固定不动、压在换向器上给转子送电的碳块。', 'Bürste', 'brush', 6],
    [['磁通'], '穿过线圈的磁感线"总量"。磁场越强、面积越大，磁通越大。', 'magnetischer Fluss', 'magnetic flux', 6],
    [['磁感线'], '画出来表示磁场方向和强弱的线：从 N 极出发回到 S 极，在铁里闭合；越密磁场越强。', 'Feldlinie', 'field line', 6],
    [['弱磁'], '减小磁通，让电机在同样的电压下转得更快；代价是同样电流下转矩变小。', 'Feldschwächung', 'field weakening', 6],
    [['他励'], '磁场由单独的励磁电源或永磁体提供，和电枢电流无关。', 'fremderregt', 'separately excited', 6],
    [['基速'], '额定电压、额定磁通、额定电流下的转速。再往上只能靠弱磁。', 'Eckdrehzahl', 'base speed', 6],
    [['运动方程'], 'J·dω/dt = M_M − M_L：电机转矩和负载转矩之差，决定转速变化得多快。', 'Bewegungsgleichung', 'equation of motion', 5],
    [['飞轮'], '装在轴上的重圆盘，用来增大转动惯量，让转速变化变慢、更平稳。', 'Schwungrad', 'flywheel', 5],
    [['开环'], '只发命令、不检查结果的控制方式；负载一变，输出就跟着变。', 'Steuerung', 'open-loop control', 7],
    [['反馈'], '把输出测量回来，和目标比较。', 'Rückführung', 'feedback', 7],
    [['给定'], '希望达到的目标值，比如希望的转速。', 'Sollwert', 'reference / setpoint', 7],
    [['偏差'], '给定减去实际值。控制器根据它来调整输出。', 'Regelabweichung', 'control error', 7],
    [['闭环控制', '闭环'], '测量输出、和目标比较、按偏差自动调整的控制方式。', 'Regelung', 'closed-loop control', 7],
    [['PI 控制器', 'PI'], '比例（差多少就补多少）+ 积分（只要还有偏差就一直累加）的控制器。积分能消除稳态误差。', 'PI-Regler', 'PI controller', 7],
    [['级联控制'], '内环（电流）套在外环（转速）里面的控制结构；内环要比外环快得多。', 'Kaskadenregelung', 'cascade control', 7],
    [['超调'], '响应冲过目标值的那一部分，常用百分比表示。', 'Überschwingen', 'overshoot', 7],
    [['稳态误差'], '过渡过程结束后，输出和目标之间剩下的差。', 'bleibende Regelabweichung', 'steady-state error', 7],
    [['限幅'], '给控制器的输出设上下限，例如电流不超过额定值的 2 倍。', 'Begrenzung', 'limiting', 7],
    [['旋转磁场'], '三相绕组通三相电流后合成的磁场：大小不变、匀速旋转。', 'Drehfeld', 'rotating field', 8],
    [['脉振磁场', '脉振'], '方向固定、只是强弱和正负来回变化的磁场。单相绕组只能产生它。', 'Wechselfeld', 'pulsating field', 8],
    [['同步转速'], '旋转磁场的转速：n_s = 60·f/p。', 'synchrone Drehzahl', 'synchronous speed', 8],
    [['极对数'], '磁场里 N–S 极对的数量。两极电机 p = 1，四极 p = 2。', 'Polpaarzahl', 'number of pole pairs', 8],
    [['定子'], '电机里固定不动的部分，通常嵌着绕组。', 'Stator', 'stator', 8],
    [['转子'], '电机里转动的部分。', 'Rotor / Läufer', 'rotor', 8],
    [['绕组'], '嵌在定子或转子槽里的一组组线圈。', 'Wicklung', 'winding', 8],
    [['空间矢量'], '把三相电流（或电压）合成为平面上的一个箭头，用来描述旋转磁场。', 'Raumzeiger', 'space vector', 8],
    [['dq 坐标系', 'dq 坐标'], '跟着转子（或磁场）一起旋转的坐标系：d 轴沿磁场方向，q 轴和它垂直。在这个坐标系里交流量变成直流量。', 'dq-Koordinaten', 'dq frame', 8],
    [['异步电机'], '转子转速略低于旋转磁场的交流电机，靠"转差"在转子里感应出电流。', 'Asynchronmaschine', 'induction machine', 9],
    [['鼠笼', '鼠笼转子'], '由导条和两端短路环组成的转子，样子像松鼠笼，没有电刷、不接电源。', 'Käfigläufer', 'squirrel cage rotor', 9],
    [['转差率', '转差'], '转子比旋转磁场慢多少的比例：s = (n_s − n)/n_s。有转差才有转矩。', 'Schlupf', 'slip', 9],
    [['最大转矩'], 'Kloss 曲线的峰值。负载超过它，电机就失速停转。', 'Kippmoment', 'breakdown torque', 9],
    [['失速'], '负载超过最大转矩后转速一路下降直到停转。', 'Kippen', 'stalling', 9],
    [['变频'], '改变电源频率（同时按比例改变电压），把整条转矩–转速曲线平移，是现代调速的主要方法。', 'Frequenzumrichter', 'variable frequency', 9],
    [['永磁同步电机', '永磁同步'], '转子是永磁体、和旋转磁场同步转动的电机。', 'permanenterregte Synchronmaschine', 'PMSM', 10],
    [['负载角'], '同步电机的转子磁极落后定子旋转磁场的角度 δ。越大转矩越大，超过 90° 就失步。', 'Polradwinkel', 'load angle', 10],
    [['失步'], '同步电机负载过大时，转子被旋转磁场甩开、不再同步。', 'Außertrittfallen', 'pole slipping', 10],
    [['磁场定向控制'], '根据转子位置，把定子电流放到想要的 d、q 位置的控制方法，让交流电机像直流电机一样好控。', 'feldorientierte Regelung', 'field-oriented control', 10],
    [['畸变因数'], '电流波形"歪了多少"的度量，1/√(1+THD²)。波形越歪越小。总功率因数 = 位移因数 × 畸变因数。', 'Verzerrungsfaktor', 'distortion factor', 2],
    [['工作制'], '电机按什么节奏工作：S1 连续、S2 短时、S3 断续等。额定值只对铭牌上写的那种工作制成立。', 'Betriebsart', 'duty type', 5],
    [['温升'], '绕组温度比环境高出多少（单位 K）。绝缘等级规定了它的上限；F 级是 105 K。', 'Übertemperatur', 'temperature rise', 5],
    [['绝缘等级'], '绝缘材料耐多高温度的分级：B 级 130 °C、F 级 155 °C、H 级 180 °C。超过它，绝缘老化，寿命急剧缩短。', 'Isolierstoffklasse', 'insulation class', 5],
    [['防护等级', 'IP55'], 'IP 后第一位防固体异物和灰尘，第二位防水。IP55 = 防尘 + 防各方向喷水。', 'Schutzart', 'ingress protection', 5],
    [['霍尔传感器', '霍尔信号'], '能感知磁场的小芯片。装在无刷电机里，用 3 个相差 120° 的霍尔信号告诉控制器转子在哪个 60° 区间。', 'Hallsensor', 'Hall sensor', 10],
    [['六步换相'], '每转过 60° 电角度，换一次通电的两相（一相接正、一相接负、一相悬空）。简单便宜，转矩有脉动。', 'Blockkommutierung', 'six-step commutation', 10],
    [['无刷直流电机', 'BLDC'], '转子是永磁体、定子三相绕组、靠霍尔信号电子换相的电机；转速正比于电压，特性像直流电机。', 'EC-Motor / BLDC', 'brushless DC motor', 10],
    [['PFC', '功率因数校正'], '整流桥和母线电容之间加的一级升压电路，让输入电流跟着电压形状走，功率因数接近 1，THD 降到约 10 %。', 'Leistungsfaktorkorrektur (PFC)', 'power factor correction', 2],
    [['安全工作区', 'SOA'], '器件能同时承受的电压和电流范围。开关过程的轨迹必须落在它里面，脉冲越短范围越大。', 'sicherer Arbeitsbereich (SOA)', 'safe operating area', 1],
    [['栅极电荷'], '把 MOSFET 栅极充满所需的电荷，决定驱动电流和驱动损耗；越大，开关越慢、越费驱动功率。', 'Gateladung', 'gate charge', 1],
    [['编码器'], '装在电机轴上的角度/转速传感器。增量式每转发固定数量脉冲（线数），绝对值式直接给出角度。', 'Drehgeber / Encoder', 'encoder', 7],
    [['旋转变压器', '旋变'], '没有电子元件的角度传感器，输出正余弦信号，耐高温耐振动，电动汽车驱动电机常用。', 'Resolver', 'resolver', 7],
    [['米勒效应'], '桥臂中点电压快速变化时，通过管子的栅漏电容向栅极注入电流，把关断的管子"拉起来"，造成误导通。', 'Millereffekt', 'Miller effect', 1],
    [['去饱和检测', 'desat'], '检测 IGBT 导通时的 U_CE：短路时它会升高，超过阈值就软关断，来保护管子（短路耐受时间约 10 µs）。', 'Entsättigungserkennung', 'desaturation detection', 1],
    [['预充电'], '变频器上电时先经电阻给母线电容慢慢充电，充到接近正常值再合上接触器，防止空电容像短路一样冲击。', 'Vorladung', 'pre-charge', 4],
    [['V/f 控制', 'U/f 控制'], '让电压和频率按比例一起变（U/f 近似不变），保持电机磁通不变的最简单的变频调速办法。低频时要加转矩提升。', 'U/f-Steuerung', 'V/f control', 9],
    [['转矩提升'], 'V/f 控制里在低频时多加的一点电压，用来补偿定子电阻的压降，让磁通不至于太小。加多了会过磁。', 'Spannungsanhebung', 'torque boost', 9],
    [['FOC', '矢量控制'], '把三相电流变换成转子坐标里的 d、q 两个直流量（Clarke + Park），分别用 PI 控制，再变回去用 SVPWM 驱动，让交流电机像直流电机一样好控制。', 'feldorientierte Regelung (FOC)', 'field-oriented control', 10],
  ];
  const map = {}; const names = [];
  D.forEach((e, i) => e[0].forEach(n => { map[n] = i; names.push(n); }));
  names.sort((a, b) => b.length - a.length);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RE = new RegExp(names.map(n => /^[A-Za-z]/.test(n) ? '\\b' + esc(n) + '\\b' : esc(n)).join('|'), 'g');
  const SKIP = 'button,a,h1,h2,h3,label,output,sub,sup,.gt,.eq,.stat,svg,canvas,.qo,.tag,.kicker,script,style,.m3d-hud,.m3d-lbls,.m3d-nav,.chips,.ctls';
  function link(root) {
    if (!root) return;
    const SEL = '.gblock,.m3d-guess .gw,.m3d-recap,.trybox details,.lede,.intu>div>p,.how,.ana,.mis>div,.derive>p,.m3d-body,.m3d-q,.m3d-k,.m3d-note,.m3d-mis,.analog>p,.sum p,.guide p';
    const blocks = [].concat(root.matches && root.matches(SEL) ? [root] : [], [...root.querySelectorAll(SEL)]);
    const U3 = { C: new Set(), S: new Set(), H: new Set() };
    blocks.forEach(b => {
      if (b.dataset.gl === '1') return; b.dataset.gl = '1';
      const kind = b.closest('.soft') ? 'S' : b.closest('.hard') ? 'H' : 'C';
      const used = { has: i => U3.C.has(i) || (kind !== 'C' && U3[kind].has(i)), add: i => U3[kind].add(i) };
      const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
      nodes.forEach(node => {
        const txt = node.nodeValue; let m, last = 0, frag = null; RE.lastIndex = 0;
        while ((m = RE.exec(txt))) {
          const i = map[m[0]]; if (used.has(i)) continue; used.add(i);
          frag = frag || document.createDocumentFragment();
          frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
          const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'gt'; btn.dataset.t = i; btn.textContent = m[0]; frag.appendChild(btn);
          last = m.index + m[0].length;
        }
        if (frag) { frag.appendChild(document.createTextNode(txt.slice(last))); node.parentNode.replaceChild(frag, node); }
      });
    });
  }
  /* popover */
  const pop = document.createElement('div'); pop.className = 'gpop'; pop.setAttribute('role', 'dialog'); pop.hidden = true; document.body.appendChild(pop);
  let stack = [], anchor = null;
  function render() {
    const i = stack[stack.length - 1], e = D[i];
    const ch = e[4], chName = ch === 0 ? '第 0 章' : '第 ' + ch + ' 章';
    pop.innerHTML = `<div class="gpop-h">${stack.length > 1 ? '<button type="button" class="gb" data-a="back" aria-label="返回">←</button>' : ''}<b>${e[0][0]}</b><button type="button" class="gb" data-a="x" aria-label="关闭">×</button></div>
      <p class="gblock">${e[1].replace(/([A-Za-zα-ωΦΨ])_([A-Za-z0-9α]+)/g, '$1<sub>$2</sub>')}</p><p class="gpop-l">${e[2]} · ${e[3]}　<a href="#ch${ch}">${chName}</a></p>`;
    link(pop);
  }
  function place() {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect(), w = Math.min(340, innerWidth - 20);
    pop.style.width = w + 'px';
    let x = Math.min(innerWidth - w - 10, Math.max(10, r.left + r.width / 2 - w / 2));
    pop.style.left = x + 'px';
    const below = r.bottom + 8, ph = pop.offsetHeight;
    pop.style.top = (below + ph < innerHeight - 8 ? below : Math.max(8, r.top - ph - 8)) + 'px';
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('.gt');
    if (t) { e.preventDefault(); const i = +t.dataset.t; if (pop.hidden || !pop.contains(t)) { stack = [i]; anchor = t; } else stack.push(i); pop.hidden = false; render(); place(); return; }
    const b = e.target.closest('.gpop .gb');
    if (b) { if (b.dataset.a === 'back') { stack.pop(); render(); place(); } else { pop.hidden = true; stack = []; } return; }
    if (!e.target.closest('.gpop')) { pop.hidden = true; stack = []; }
    if (e.target.closest('.gpop a')) { pop.hidden = true; stack = []; }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { pop.hidden = true; stack = []; } });
  addEventListener('scroll', () => { if (!pop.hidden) place(); }, { passive: true });
  return { link, D };
})();
