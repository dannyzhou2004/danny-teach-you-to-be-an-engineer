/* 每章小测验 + 术语总索引。顶栏右侧两个按钮："本章小测验"、"术语表"。
   题目：q 题干，o 选项，a 正确选项的序号，e 解析。正文里的专业词同样可以点开。 */
(function () {
  const Q = {
    1: [
      { q: 'Wie verhalten sich die Anzahlen freier Elektronen und Löcher in reinem Silizium (einem Eigenhalbleiter)?', o: ['Viel mehr Elektronen', 'Viel mehr Löcher', 'Gleich viele', 'Jeweils null'], a: 2, e: 'Entsteht in einem Eigenhalbleiter ein freies Elektron, bleibt gleichzeitig ein Loch zurück. Deshalb gibt es von beiden gleich viele.' },
      { q: 'Was erhältst du, wenn du Silizium mit etwas Phosphor (5 Valenzelektronen) dotierst?', o: ['p-dotierter Halbleiter mit Löchern als Majoritätsladungsträgern', 'n-dotierter Halbleiter mit Elektronen als Majoritätsladungsträgern', 'n-dotierter Halbleiter mit Löchern als Majoritätsladungsträgern', 'Weiterhin einen Eigenhalbleiter'], a: 1, e: 'Phosphor hat ein Valenzelektron mehr als Silizium. Das zusätzliche Elektron wird zum freien Elektron. Der Halbleiter ist also n-dotiert, und Elektronen sind die Majoritätsladungsträger.' },
      { q: 'Was passiert, wenn du am PN-Übergang eine Durchlassspannung anlegst (Pluspol an die P-Seite)?', o: ['Die Potenzialbarriere steigt. Es fließt kaum Strom.', 'Die Potenzialbarriere sinkt. Der Diffusionsstrom steigt stark an, und die Diode leitet.', 'Die Verarmungsschicht wird breiter.', 'Es fließt nur Driftstrom.'], a: 1, e: 'Im Vorwärtsbetrieb sinkt die Potenzialbarriere (die Rampe wird flacher). Viele Majoritätsladungsträger diffundieren über den Übergang. Der Strom steigt exponentiell mit der Spannung.' },
      { q: 'Ohne angelegte Spannung bewegen sich Elektronen am PN-Übergang hin und her. Warum zeigt das Amperemeter trotzdem 0 an?', o: ['Die Elektronen bewegen sich überhaupt nicht.', 'Diffusionsstrom und Driftstrom heben sich genau auf.', 'Das Amperemeter ist kaputt.', 'Nur die Löcher bewegen sich.'], a: 1, e: 'Im Gleichgewicht sind der Diffusionsstrom über die Potenzialbarriere und der vom inneren Feld verursachte Driftstrom gleich groß und entgegengesetzt. Der Nettostrom ist null.' }
    ],
    2: [
      { q: "Warum ist die Basis eines BJT so d\u00fcnn?", o: ["Um Material zu sparen", "Damit die meisten Elektronen den Kollektor\u00fcbergang erreichen, bevor sie rekombinieren", "Damit der Basisstrom gr\u00f6\u00dfer wird", "Damit der Emitter\u00fcbergang leichter durchbricht"], a: 1, e: "Weil die Basis d\u00fcnn ist, fliegen die meisten aus dem Emitter injizierten Elektronen direkt hindurch und werden von der \u201eKlippe\u201c des Kollektor\u00fcbergangs eingesammelt. Nur wenige fallen in L\u00f6cher und bilden den Basisstrom \u2013 erst das erm\u00f6glicht die Verst\u00e4rkung." },
      { q: "Wie h\u00e4ngen die drei Str\u00f6me zusammen?", o: ["I_C = I_B + I_E", "I_E = I_B + I_C", "I_B = I_C + I_E", "Alle drei sind gleich gro\u00df"], a: 1, e: "Elektronen, die den Emitter verlassen, erreichen entweder den Kollektor (I_C) oder rekombinieren in der Basis (I_B): I_E = I_B + I_C." },
      { q: "Was bestimmt im Verst\u00e4rkerbereich haupts\u00e4chlich den Kollektorstrom I_C?", o: ["U_CE", "U_BE (oder I_B)", "Der Kollektorwiderstand", "Die Versorgungsspannung"], a: 1, e: "Im Verst\u00e4rkerbereich wirkt der Kollektor\u00fcbergang wie eine Klippe: Jedes ankommende Elektron f\u00e4llt hinunter. Deshalb h\u00e4ngt I_C kaum von U_CE ab, sondern wird von U_BE (I_B) gesteuert." },
      { q: "Was kennzeichnet einen Transistor im S\u00e4ttigungsbereich?", o: ["I_C = 0", "U_CE ist sehr klein und I_C steigt nicht mehr mit I_B", "Der Emitter\u00fcbergang ist in Sperrrichtung gepolt", "Die Stromverst\u00e4rkung ist maximal"], a: 1, e: "Im S\u00e4ttigungsbereich ist auch der Kollektor\u00fcbergang in Durchlassrichtung gepolt (die \u201eKlippe\u201c wird flachgedr\u00fcckt): U_CE sinkt auf wenige Zehntelvolt, und I_C wird vom \u00e4u\u00dferen Stromkreis begrenzt statt I_B zu folgen." }
    ],
    3: [
      { q: "Wie gro\u00df ist der Gate-Strom eines MOSFET ungef\u00e4hr?", o: ["Einige Milliampere", "Genau so gro\u00df wie der Drainstrom", "Fast null", "Das h\u00e4ngt von U_DS ab"], a: 2, e: "Zwischen Gate und Kanal liegt eine Siliziumdioxid-Isolierschicht, deshalb flie\u00dft fast kein Strom \u2013 das ist der gr\u00f6\u00dfte Unterschied zwischen MOSFET und Bipolar-Transistor." },
      { q: "Wie entsteht der leitende Kanal bei einem selbstsperrenden N-Kanal-MOSFET (Anreicherungstyp)?", o: ["Er ist schon ab Werk vorhanden", "U_GS \u00fcbersteigt die Schwellenspannung und zieht Elektronen unter das Gate; es bildet sich eine Inversionsschicht", "U_DS treibt ihn heraus", "Er wird vom Basisstrom gesteuert"], a: 1, e: "Sobald die Gate-Spannung U_th \u00fcbersteigt, sammeln sich unter dem Gate gen\u00fcgend Elektronen an der Oberfl\u00e4che des P-Bereichs und bilden einen n-leitenden Kanal (Inversionsschicht)." },
      { q: "Wie ver\u00e4ndert sich I_D nach der Abschn\u00fcrung (im Konstantstrombereich) mit U_DS?", o: ["Er w\u00e4chst proportional", "Er bleibt fast unver\u00e4ndert", "Er f\u00e4llt schnell", "Er wird null"], a: 1, e: "Am Drainende ist der Kanal wie ein \u201eWasserfall\u201c abgeschn\u00fcrt. Ein h\u00f6heres U_DS macht den Wasserfall nur h\u00f6her; die Zahl der durchflie\u00dfenden Elektronen bleibt fast gleich \u2013 daher der Konstantstrombereich." },
      { q: "Wenn U_GS kleiner als die Schwellenspannung ist, befindet sich der MOSFET im ...?", o: ["Widerstandsbereich (variabler Widerstand)", "Konstantstrombereich", "Sperrbereich (Abschn\u00fcrbereich)", "Durchbruchsbereich"], a: 2, e: "Es gibt keinen Kanal; zwischen Drain und Source flie\u00dft kein Strom \u2013 der Transistor sperrt." }
    ],
    4: [
      { q: "Warum liegt zwischen Signalquelle und Basis ein Kondensator C_1 in Reihe?", o: ["Um das Signal zu verst\u00e4rken", "Um Gleichspannung zu sperren und Wechselspannung durchzulassen, damit die Quelle den Arbeitspunkt nicht st\u00f6rt", "Um den Strom zu begrenzen", "Um hohe Frequenzen herauszufiltern"], a: 1, e: "Direkt angeschlossen w\u00fcrde die Signalquelle das Gleichspannungspotenzial der Basis verschieben und den Arbeitspunkt (Q-Punkt) durcheinanderbringen. Der Kondensator sperrt Gleichspannung und l\u00e4sst Wechselspannung durch." },
      { q: "Wie verh\u00e4lt sich der Ausgang eines Emitterschaltungs-Verst\u00e4rkers zum Eingang?", o: ["In Phase", "Phasenverkehrt (180\u00b0 versetzt)", "Um 90\u00b0 voreilend", "V\u00f6llig unabh\u00e4ngig"], a: 1, e: "Basis-Spannung steigt \u2192 I_C wird gr\u00f6\u00dfer \u2192 der Spannungsabfall an R_C w\u00e4chst \u2192 die Kollektorspannung sinkt; deshalb ist der Ausgang invertiert." },
      { q: "Ist der Q-Punkt zu niedrig (I_C zu klein), entsteht bei gro\u00dfem Signal ...", o: ["\u00dcbersteuerungsverzerrung (S\u00e4ttigung)", "Abschneideverzerrung (Cutoff)", "\u00dcbernahmeverzerrung", "Keine Verzerrung"], a: 1, e: "In der negativen Halbwelle geht der Transistor in den Sperrbereich; I_C kann nicht unter null sinken, deshalb wird eine H\u00e4lfte der Ausgangswelle abgeschnitten \u2013 das ist die Abschneideverzerrung." },
      { q: "Wenn man eine Last R_L anschlie\u00dft, wird die Spannungsverst\u00e4rkung ...", o: ["gr\u00f6\u00dfer", "gleich bleiben", "kleiner", "null"], a: 2, e: "F\u00fcr Wechselspannung liegt R_L parallel zu R_C; der wirksame Kollektorwiderstand sinkt, und die Verst\u00e4rkung \u2212\u03b2(R_C \u2225 R_L)/r_be wird kleiner." }
    ],
    5: [
      { q: "Was ist das gr\u00f6\u00dfte Problem der Schaltung mit fester Basisvorspannung?", o: ["Die Verst\u00e4rkung ist zu klein", "Beim Transistorwechsel (\u03b2 \u00e4ndert sich) oder bei Temperaturanstieg \u00e4ndert sich I_C stark \u2013 der Q-Punkt ist instabil", "Der Eingangswiderstand ist zu gro\u00df", "Wechselspannung kann nicht verst\u00e4rkt werden"], a: 1, e: "Bei fester Basisvorspannung ist I_B fest; I_C = \u03b2I_B folgt damit direkt dem \u03b2 und der Temperatur." },
      { q: "Welche Aufgabe hat der Emitterwiderstand R_e?", o: ["Er erh\u00f6ht die Spannungsverst\u00e4rkung", "Er bewirkt eine Gleichstrom-Gegenkopplung, die I_C stabilisiert", "Er sperrt Gleichspannung", "Er liefert eine Referenzspannung"], a: 1, e: "Steigt I_C, w\u00e4chst der Spannungsabfall an R_e, U_BE wird kleiner und I_C wird wieder zur\u00fcckgezogen \u2013 das ist Gegenkopplung." },
      { q: "Welche Rolle spielen R_b1 und R_b2 bei der Spannungsteilerbias?", o: ["Sie halten das Basispotenzial auf einem fast unver\u00e4nderlichen Wert", "Sie erh\u00f6hen den Eingangswiderstand", "Sie \u00fcberbr\u00fccken das Wechselsignal", "Sie begrenzen den Kollektorstrom"], a: 0, e: "Ist der Teilerstrom viel gr\u00f6\u00dfer als der Basisstrom, wird U_B fast nur von den beiden Widerst\u00e4nden bestimmt; zusammen mit R_e bleibt I_C stabil." },
      { q: "Ein gro\u00dfer Kondensator C_e wird parallel zu R_e geschaltet, um ...", o: ["den Q-Punkt zu stabilisieren", "das Wechselsignal an R_e vorbeizuf\u00fchren und die Verst\u00e4rkung zur\u00fcckzugewinnen", "Netzteilrauschen herauszufiltern", "den Eingangswiderstand zu erh\u00f6hen"], a: 1, e: "R_e wirkt auch f\u00fcr Wechselspannung als Gegenkopplung und dr\u00fcckt die Verst\u00e4rkung stark; C_e leitet das Wechselsignal an R_e vorbei, w\u00e4hrend der Gleichstrom-Arbeitspunkt stabil bleibt." }
    ],
    6: [
      { q: '共集电极电路（射极跟随器）的电压放大倍数约为？', o: ['−100', '约 1，同相', '约 1，反相', '无穷大'], a: 1, e: '输出取自发射极，发射极电压紧跟基极电压，所以放大倍数略小于 1、同相。' },
      { q: '三种组态中，输入电阻最小的是？', o: ['共射', '共集', '共基', '一样大'], a: 2, e: '共基电路的信号从发射极输入，输入电阻约为 r_be/(1+β)，只有十几欧。' },
      { q: '信号源内阻很大时，输入级最好用哪种组态？', o: ['共射', '共集', '共基', '都可以'], a: 1, e: '共集电路输入电阻大，能从高内阻信号源"接住"大部分电压。' },
      { q: '"共"哪个极是怎么判断的？', o: ['看哪个极接电源', '看哪个极是输入回路和输出回路的公共端（交流接地）', '看三极管型号', '看放大倍数'], a: 1, e: '交流通路里，既属于输入回路又属于输出回路的那个极，就是"共"的那个极。' }
    ],
    7: [
      { q: '直接耦合多级放大电路中，零点漂移的主要原因是？', o: ['信号太大', '温度变化使各级工作点慢慢变化，并被逐级放大', '电容漏电', '负载太重'], a: 1, e: '温度每升高 1 °C，U_BE 约减小 2 mV，相当于在输入端加了一个慢慢变的假信号。' },
      { q: 'u_I1 = 1.01 V，u_I2 = 0.99 V，差模信号和共模信号分别是？', o: ['0.02 V，1.00 V', '2.00 V，0.02 V', '1.01 V，0.99 V', '0.01 V，1.00 V'], a: 0, e: '差模 u_Id = u_I1 − u_I2 = 0.02 V；共模 u_Ic = (u_I1 + u_I2)/2 = 1.00 V。' },
      { q: '把长尾电阻换成恒流源，主要好处是？', o: ['差模放大倍数变大很多', '共模抑制比大大提高', '输入电阻变小', '省电'], a: 1, e: '恒流源对共模变化相当于极大的电阻，两边一起变时电流不变，共模几乎不被放大。' },
      { q: '理想的差分放大电路，双端输出时共模放大倍数是？', o: ['1', '0', '0.5', '无穷大'], a: 1, e: '两边完全对称，共模信号让两个集电极电压一起变，差值始终为零。' }
    ],
    8: [
      { q: '镜像电流源为什么能"复制"电流？', o: ['两管串联', '两只相同的管子 U_BE 相同，所以 I_C 相同', '用了大电阻', '靠负反馈'], a: 1, e: 'T0 接成二极管，被基准电流定好 U_BE；T1 的 U_BE 与它相同，电流也就相同。' },
      { q: '有源负载能让一级放大倍数上千，是因为？', o: ['直流压降大', '对交流相当于很大的电阻，而直流压降很小', '电流很大', '用了运放'], a: 1, e: '电流源的电流几乎不随电压变，对变化量来说相当于几百 kΩ 的电阻，却不占用多少直流电压。' },
      { q: '开环增益 10 万倍、输出最大 ±11 V 的运放，线性区的输入差大约是？', o: ['±11 V', '±1 V', '±0.1 mV', '±10 mV'], a: 2, e: '11 V ÷ 100000 ≈ 0.1 mV，输入差稍大一点输出就饱和了。' },
      { q: '集成运放的输入级几乎都用什么电路？', o: ['共射放大', '差分放大', '射极跟随', '推挽'], a: 1, e: '差分放大只放大两个输入之差，抗温漂、抗共模干扰。' }
    ],
    9: [
      { q: '低频时放大倍数下降，主要是因为？', o: ['结电容', '耦合电容、旁路电容的容抗变大', '负载太大', '电源不稳'], a: 1, e: '容抗 X_C = 1/(2πfC)，频率越低越大，电容挡住了信号或旁路不住 R_e。' },
      { q: '高频时放大倍数下降，主要是因为？', o: ['耦合电容', '三极管的结电容（以及密勒效应）', '电阻发热', '信号源内阻为零'], a: 1, e: '结电容很小，但高频时容抗变小，把基极的信号旁路掉；C_μ 还被密勒效应放大。' },
      { q: '截止频率 f_L、f_H 的定义是放大倍数下降到中频值的？', o: ['一半', '0.707 倍（−3 dB）', '0.1 倍', '零'], a: 1, e: '−3 dB 对应 1/√2 ≈ 0.707，输出功率正好减半。' },
      { q: '密勒效应说的是？', o: ['电容并联变大', '跨接在输入、输出之间的电容，从输入看相当于放大了 (1+|A_u|) 倍', '电容串联变小', '频率越高增益越大'], a: 1, e: '输出反向大幅摆动，电容两端电压差是输入的 (1+|A_u|) 倍，流过的电流也大这么多倍。' }
    ],
    10: [
      { q: '深度负反馈时，闭环放大倍数 A_f 约等于？', o: ['A', '1/F', 'AF', 'A/F'], a: 1, e: 'A_f = A/(1+AF)，AF ≫ 1 时约等于 1/F，只由反馈网络决定。' },
      { q: '同相比例放大电路，R_f = 9 kΩ，R_1 = 1 kΩ，放大倍数是？', o: ['9', '10', '−9', '0.1'], a: 1, e: 'A_f = 1 + R_f/R_1 = 1 + 9 = 10。' },
      { q: '引入负反馈的主要代价是？', o: ['带宽变窄', '放大倍数降低', '失真变大', '输出电阻变大'], a: 1, e: '负反馈用放大倍数换来稳定、带宽、更小的失真等好处。' },
      { q: '负反馈放大器自激振荡的条件是？', o: ['输入太大', '附加相移达到 180° 时环路增益仍 ≥ 1', '负载开路', '电源电压太低'], a: 1, e: '相移 180° 让负反馈变成正反馈，环路增益 ≥ 1 时噪声越滚越大。' }
    ],
    11: [
      { q: '反相比例电路，R_1 = 10 kΩ，R_f = 100 kΩ，u_I = 0.2 V，u_O = ？', o: ['2 V', '−2 V', '−0.2 V', '20 V'], a: 1, e: 'u_O = −(R_f/R_1)·u_I = −10 × 0.2 = −2 V。' },
      { q: '"虚地"是什么意思？', o: ['反相端真的接了地', '同相端接地时，反相端电压被负反馈维持在接近 0 V', '运放没接电源', '输出端接地'], a: 1, e: '虚短让 u_N ≈ u_P = 0，但反相端并没有真的接地，运放一饱和就不成立了。' },
      { q: '积分电路输入方波，输出是？', o: ['方波', '三角波', '正弦波', '尖脉冲'], a: 1, e: '方波的每一段是恒定电压，产生恒定电流给电容充电，输出匀速变化，连起来就是三角波。' },
      { q: '反相求和电路中，两路输入为什么互不影响？', o: ['因为电阻很大', '因为反相端是虚地，每路电流只由自己的电压和电阻决定', '因为用了两个运放', '其实会互相影响'], a: 1, e: '虚地使反相端一直约为 0 V，各路电流 u_Ii/R_i 互相独立，在节点处相加。' }
    ],
    12: [
      { q: 'RC 低通，R = 1.6 kΩ，C = 0.1 µF，截止频率约为？', o: ['100 Hz', '1 kHz', '10 kHz', '16 kHz'], a: 1, e: 'f_c = 1/(2πRC) = 1/(2π × 1600 × 0.1×10⁻⁶) ≈ 995 Hz。' },
      { q: '无源 RC 滤波器的主要缺点是？', o: ['不能滤波', '特性受负载影响，也不能放大', '太贵', '只能用于高频'], a: 1, e: '负载和电容并联也在分流，接上负载后增益和截止频率都会变。' },
      { q: '二阶低通比一阶低通好在哪里？', o: ['截止频率更高', '过了截止频率衰减得更快（更陡）', '通带增益更大', '不需要电容'], a: 1, e: '一阶每 10 倍频衰减 20 dB，二阶衰减 40 dB。' },
      { q: '只想去掉 50 Hz 的电源干扰，其余频率保留，应选？', o: ['低通', '高通', '带通', '带阻'], a: 3, e: '带阻（陷波）滤波器只挡掉某一段频率。' }
    ],
    13: [
      { q: '运放做电压比较器时，工作在？', o: ['线性区，深度负反馈', '开环或正反馈，输出在高、低两个饱和值之间切换', '截止区', '放大区'], a: 1, e: '比较器不需要线性放大，只要输出"高"或"低"。' },
      { q: '滞回比较器相比单门限比较器的优点是？', o: ['速度快', '抗干扰：输入在门限附近抖动时不会来回乱跳', '不需要电源', '输出是正弦波'], a: 1, e: '两个门限之间有回差，只要干扰小于回差，输出就只翻转一次。' },
      { q: 'RC 桥式（文氏桥）正弦波振荡电路，放大电路的放大倍数至少要？', o: ['1', '2', '3', '10'], a: 2, e: '在 f_0 处 RC 串并联网络的反馈系数 F = 1/3，需要 A ≥ 3 才能使 AF ≥ 1。' },
      { q: '稳幅二极管的作用是？', o: ['整流', '幅度变大时导通，自动降低放大倍数，使 AF 回到 1', '提高频率', '防止反接'], a: 1, e: '二极管的非线性让放大倍数随幅度变化，振荡停在 AF = 1 的幅度上。' }
    ],
    14: [
      { q: '甲类功放效率低的主要原因是？', o: ['管子太小', '静态电流很大，没有信号时也一直耗电', '负载太小', '电源电压太高'], a: 1, e: '甲类的静态电流要大于信号电流峰值，电源一直在付出功率。' },
      { q: '乙类互补推挽电路的理论最高效率是？', o: ['25%', '50%', '78.5%', '100%'], a: 2, e: 'η = (π/4)·U_om/V_CC，U_om 接近 V_CC 时为 π/4 ≈ 78.5%。' },
      { q: '交越失真的原因是？', o: ['电源电压不够', '输入在 ±0.6 V 以内时两管都不导通（死区）', '负载太重', '电容太小'], a: 1, e: '三极管要 U_BE 超过开启电压才导通，过零附近两管都截止。' },
      { q: '甲乙类功放怎样消除交越失真？', o: ['加大负载', '用二极管等给两管加一点预偏置，让它们静态时微微导通', '提高电源电压', '加滤波电容'], a: 1, e: '预偏置让两管处于刚要导通的状态，输入一动就有管子接手。' }
    ],
    15: [
      { q: '桥式整流（不加滤波）输出电压平均值约为？', o: ['0.45 U_2', '0.9 U_2', '1.2 U_2', '1.414 U_2'], a: 1, e: '正负半周都被利用，平均值约 0.9 U_2（U_2 是有效值）；半波整流只有 0.45 U_2。' },
      { q: '滤波电容是怎样减小波动的？', o: ['把交流变成直流', '电压高时充电、电压低时放电给负载，填平鼓包', '降低电压', '限制电流'], a: 1, e: '电容像一个水箱：峰值附近被灌满，空档时慢慢放出来。' },
      { q: '稳压管工作在哪个区？', o: ['正向导通区', '反向击穿区', '截止区', '饱和区'], a: 1, e: '稳压管反着接，工作在反向击穿区，电流变化很大而电压几乎不变。' },
      { q: '带运放的串联型稳压电路，U_Z = 6 V，R_1 = 5 kΩ，R_2 = 10 kΩ，输出约为？', o: ['6 V', '9 V', '12 V', '3 V'], a: 1, e: 'U_O = U_Z·(1 + R_1/R_2) = 6 × 1.5 = 9 V。' }
    ],
    16: [
      { q: '增强型 NMOS 的栅极直接接地（U_GS = 0，U_th = 2 V），V_DD = 12 V，漏极接 R_d。漏极电压约为？', o: ['0 V', '6 V', '12 V', '不确定，要看 R_d'], a: 2, e: '栅极不取电流，但 U_GS = 0 < U_th，沟道没形成，I_D = 0，R_d 上没有压降，漏极 = V_DD = 12 V，完全不放大。' },
      { q: 'V_DD = 12 V，R_g1 = 200 kΩ（接 V_DD），R_g2 = 100 kΩ（接地）。栅极电压 U_G 是多少？', o: ['12 V', '8 V', '6 V', '4 V'], a: 3, e: '栅极几乎不取电流，U_G = 12 × 100/(200 + 100) = 4 V。' },
      { q: '解 I_D 的一元二次方程得到 2 mA 和 0.5 mA 两个根，为什么舍掉 2 mA？', o: ['电流不能超过 1 mA', '2 mA 时 U_GS = 0 < U_th，管子根本不通', '2 mA 时管子会烧坏', '平方律只允许小的那个根'], a: 1, e: 'I_D = 2 mA 对应 U_GS = U_G − I_D·R_s = 4 − 4 = 0 V，低于 U_th，管子不导通，这个根不成立。每次解完都要代回去检查 U_GS > U_th。' },
      { q: 'g_m = 1 mS，R_d = 10 kΩ，R_s 上并了旁路电容 C_s，空载。电压放大倍数 A_u 约为？', o: ['+10', '−10', '−3.3', '−1'], a: 1, e: 'A_u = −g_m R_d = −1 mS × 10 kΩ = −10，负号表示反相。' },
      { q: '同一个电路去掉 C_s（g_m R_s = 2），A_u 变成？', o: ['−10', '−5', '−3.3', '0'], a: 2, e: 'A_u = −g_m R_d/(1 + g_m R_s) = −10/3 ≈ −3.3：R_s 对信号也起负反馈，偷走了一部分栅源信号（和第 5 章 R_e 同理）。' },
      { q: 'MOS 共源放大器的输入电阻为什么比共射大得多？', o: ['因为管子的 g_m 大', '栅极几乎不取电流，输入电阻只剩偏置电阻 R_g1 ∥ R_g2', '因为有旁路电容', '因为输出电阻大'], a: 1, e: '信号源看到的输入电阻是偏置电阻的并联（本章 66.7 kΩ），管子本身几乎不分流；共射的 R_i 只有约 1.3 kΩ。偏置电阻取得再大也不是无穷大。' }
    ],
    17: [
      { q: '电源线杂散电感 100 nH，输出级 10 ns 内多拉 20 mA，电源脚上的毛刺主要来自哪里？', o: ['电阻 0.5 Ω 上的压降', '电感上的 L·di/dt，约 0.2 V', '运放的输入失调', '电源本身的纹波'], a: 1, e: 'L·di/dt = 100 nH × 2×10⁶ A/s = 0.2 V，而电阻只有 0.5 Ω × 20 mA = 10 mV。电流变化越快，电感顶出的电压越大。' },
      { q: '同一只 0.1 µF 去耦电容，贴着电源脚、离 3 cm、放在电源入口，毛刺从小到大的顺序是？', o: ['入口 < 3 cm < 贴着', '三者一样', '贴着（约 22 mV）< 3 cm（约 47 mV）< 入口（约 103 mV）', '3 cm < 贴着 < 入口'], a: 2, e: '电容和电源脚之间的连线也有电感，越远隔得越开：约 22 mV、47 mV、103 mV；没有电容是 210 mV。去耦电容要贴着电源脚。' },
      { q: '输入端串 R_in = 10 kΩ 加两只二极管，输入误接 30 V（夹在 12.7 V），R_in 里的电流约为？', o: ['1.73 mA', '3 mA', '12.7 mA', '17.3 mA'], a: 0, e: '多出来的电压落在 R_in 上：(30 − 12.7)/10 kΩ = 1.73 mA。R_in 短路了电流就不再受限。' },
      { q: '100 nF 电缆直接接在增益 11 运放的输出上，阶跃响应冲过头约 38%，主要原因是？', o: ['电源电压不够', 'R_o 与 C_L 让环路相位裕度只剩约 33°', '增益太低', '输入电阻太大'], a: 1, e: '运放输出电阻 R_o = 50 Ω 和 C_L = 100 nF 形成约 31.8 kHz 的极点，反馈环多出相位滞后，相位裕度只剩约 33°。串 47 Ω 后回到约 74°，过冲约 1.9%。' },
      { q: '"输出串一只 47 Ω 隔离电阻会降低增益，所以不能用。"这句话对吗？', o: ['对，增益会降一半', '只对一半：电容负载没有直流电流，直流增益几乎不变；高频才会被 R_iso·C_L 低通削弱（转折约 33.9 kHz）', '对，而且过冲会更大', '不对，串电阻会让增益变大'], a: 1, e: '电缆电容不取直流电流，R_iso 上没有压降；1 kHz 只衰减约 0.04%。相位裕度却从约 33° 恢复到约 74°。' },
      { q: '+5 V 单电源、2.5 V 偏置、增益 11。普通运放（输出离轨 1.5 V）能不削顶的最大输入幅度是？', o: ['223 mV', '91 mV', '0.2 V', '2.5 V'], a: 1, e: '输出只能在 1.5 ~ 3.5 V 之间，围绕 2.5 V 只有 ±1.0 V，最大输入 = 1.0/11 ≈ 91 mV。轨到轨运放 ±2.45 V，最大约 223 mV。偏置只让输出有了中点，摆幅仍受运放限制。' }
    ],
    18: [
      { q: '10 V 电源经两只 1 MΩ 电阻分压，被测点理论 5.00 V。用输入电阻 10 MΩ 的万用表去量，读数大约是？', o: ['5.00 V，表不影响电路', '4.76 V（约 −4.8%）', '2.5 V', '5.24 V'], a: 1, e: '表的 10 MΩ 并在下面的 1 MΩ 上：0.909 MΩ，读数 = 10 × 0.909/(1 + 0.909) = 4.76 V。被测点的等效电阻越接近表的输入电阻，拉低得越多；换成 100 kΩ 分压，误差约 0.5%。' },
      { q: '信号源内阻 10 kΩ，用 ×1 探头（合计 120 pF）去量 1 MHz 方波，上升时间约多少？换成 ×10（15 pF）呢？', o: ['×1 约 2.6 µs，×10 约 0.33 µs', '两者一样，约 1 µs', '×1 约 0.33 µs，×10 约 2.6 µs', '都小于 10 ns'], a: 0, e: 'τ = R_s·C：×1 为 10 kΩ × 120 pF = 1.2 µs，上升时间 2.2τ ≈ 2.64 µs；×10 为 0.15 µs，约 0.33 µs。方波半个周期只有 0.5 µs，×1 来不及，方波被拖成一条小波纹。' },
      { q: '×10 探头的补偿电容 C_1 调到 12 pF（正好应为 15 pF），量校准方波，会看到什么？', o: ['方波是平的', '边沿刚到只有应有值的约 82%，顶部塌下去（欠补偿）', '边沿有尖角冲到约 118%（过补偿）', '看不到波形'], a: 1, e: 'C_1 偏小，边沿刚到电容分压 12/(12 + 135) = 0.082，只有应有值 0.1 的 82%，再慢慢爬上去。18 pF 则相反，118%，边沿有尖角。正好是 R_1C_1 = R_2C_2，即 C_1 = 15 pF。' },
      { q: '探头的接地夹用约 100 nH 的长引线，量一个干净的阶跃，主要会看到什么？', o: ['没有任何变化', '边沿后面有振铃（约 130 MHz，过冲约 36%），是测量引入的假象', '边沿变得更陡', '直流电平整体抬高'], a: 1, e: '长引线的电感 100 nH 和探头电容 15 pF、回路电阻 50 Ω 串成 RLC：f₀ = 130 MHz，阻尼比 0.31，过冲约 36%。换弹簧接地针（10 nH）阻尼比约 0.97，几乎不振铃。' },
      { q: '一台 100 MHz 示波器看真实上升时间 5 ns 的边沿，显示值最接近？', o: ['5 ns', '约 6.1 ns', '约 8.5 ns', '约 3.5 ns'], a: 1, e: '示波器自身 t_r = 0.35/100 MHz = 3.5 ns，显示 = √(5² + 3.5²) = 6.1 ns，偏大 22%。要量得准，带宽应取信号最高频率成分（约 70 MHz）的 3 ~ 5 倍，即 210 ~ 350 MHz。' },
      { q: '5 V 直流上叠着 50 mV 峰峰值的纹波，想用 10 mV/格看清纹波，应该怎么做？', o: ['DC 耦合，直接放大到 10 mV/格', '用 AC 耦合，纹波占 5 格', '把触发电平调高', '换 ×1 探头'], a: 1, e: 'DC 耦合 10 mV/格时，5 V 直流 = 500 格，波形飞出屏幕；AC 耦合把直流挡住，50 mV ÷ 10 mV = 5 格。代价是几 Hz 以下的低频成分也被衰减。' },
      { q: '一块共射放大板输出信号很小，量得 V_CC = 12 V、U_B ≈ 2.3 V、U_E ≈ 1.6 V、U_C ≈ 7.3 V，最可能的毛病是？', o: ['电源没电', 'R_b1 开路', 'C_e 开路（增益从约 −159 掉到约 −2.9）', '三极管截止'], a: 2, e: '电源和静态工作点都正常，说明直流没问题；只有信号通路出了毛病。C_e 开路后 R_e 对信号起负反馈，增益约 −βR_c/(r_be + (1+β)R_e) ≈ −2.9。分级排查：先电源，再静态，再看信号。' }
    ],
    19: [
      { q: '称重传感器满量程 10 mV，直接接 12 位、0–3.3 V 的 ADC（不放大），满量程时码值大约是？', o: ['4095', '约 12', '约 120', '0'], a: 1, e: '1 LSB = 3.3 V/4096 ≈ 0.806 mV，10 mV ÷ 0.806 mV ≈ 12.4，占量程 0.30%。5 kg 的秤每个码约 400 g，连一个苹果都分辨不出来。' },
      { q: '要把满量程 10 mV 放大到刚好 3.3 V，仪放（G = 1 + 50 kΩ/R_G）的 R_G 约取多少？', o: ['约 152 Ω', '约 505 Ω', '约 50 kΩ', '约 1 kΩ'], a: 0, e: 'G = 330，R_G = 50 kΩ/(330 − 1) = 152 Ω（取标准值，实际 G = 329.9）。放大后满量程 3.3 V，码 4095，每个码约 1.2 g。' },
      { q: '放大倍数取 400（而不是 330），满量程 10 mV 放大后进 3.3 V 量程的 ADC，会怎样？', o: ['读得更细，没有坏处', '放大后 4.0 V，超过 3.3 V，约 82.5% 以上的信号被削顶，码值停在 4095', '码值变成 400', '增益不变'], a: 1, e: '10 mV × 400 = 4.0 V，超出 3.3 V 的部分直接削顶。放大倍数要按“最大信号加余量刚好不超”来定，真实电路还要留约 10% 余量（零点失调）。' },
      { q: '12 位 ADC、3.3 V 量程，放大倍数 330，1 LSB 折算到传感器端约多少？', o: ['0.806 mV', '约 2.44 µV', '约 39 µV', '约 0.15 µV'], a: 1, e: '1 LSB = 3.3 V/4096 = 0.806 mV，÷ 330 = 2.44 µV。8 位是 39.1 µV，16 位是 0.153 µV。位数每加 1，刻度细一半。' },
      { q: '"ADC 位数越高，精度就越高。"这句话对吗？', o: ['对，位数就是精度', '不对：噪声、基准漂移、失调也限制精度，最低几位可能只是在记录噪声', '对，只要放大倍数够大', '不对：位数越高越不准'], a: 1, e: '位数只是“刻度画得多细”，不是“尺子多准”。0.1% 的基准漂移就有约 4 个 LSB，12 位 ADC 的最低 2 位已经不可信。' },
      { q: '传感器端 5 mV 的 50 Hz 干扰，用一阶 RC 低通（f₀ ≈ 10 Hz）去挡，传感器端还剩约多少？', o: ['约 0.98 mV（压到 0.196 倍，不够）', '约 0.2 mV', '约 0.04 mV', '0（完全挡掉）'], a: 0, e: '50 Hz = 5 f₀，|A| = 1/√(1 + 25) = 0.196，剩 0.98 mV，占满量程近 10%，约 400 个码。二阶压到 0.040，再靠数字平均抹平。' },
      { q: '采样率 1 kHz，输入 900 Hz 的信号，ADC 读出来的数据看起来是多少 Hz？', o: ['900 Hz', '100 Hz', '500 Hz', '1900 Hz'], a: 1, e: '混叠频率 = |900 − 1000| = 100 Hz。每个采样点上两个信号的值一模一样，分不开，所以抗混叠滤波必须在采样之前用模拟电路做。' },
      { q: '12 位 ADC，基准电压漂了 +0.1%，满量程时码值大约偏小多少个 LSB？', o: ['约 0.1 个', '约 4 个', '约 41 个', '0 个'], a: 1, e: '4096/1.001 = 4091.9，偏小约 4.1 个 LSB。让传感器激励和基准同源（比例测量），两者一起漂，比值不变，误差就抵消。' },
      { q: '4–20 mA 电流环为什么远距离传输比电压信号好？最小值为什么取 4 mA 而不是 0？', o: ['电流更大，所以更远', '回路电流处处相等，线电阻不改变电流；读到 0 mA 就知道线断了（活零点）', '电流环不怕干扰，所以不用滤波', '4 mA 是为了省电'], a: 1, e: '串联回路里电流处处相等，线电阻 100 Ω 只让线上掉 2 V，电流不变，250 Ω 取样电阻上仍是 1–5 V；电压信号走长线则会少 32.7 mV 并叠上干扰。最小 4 mA，一旦读到 0 就是线断了。' }
    ]
  };

  const css = document.createElement('style');
  css.textContent = `
  .qbtns{display:flex;gap:6px;margin-left:8px}
  .qbtns button{border:1.5px solid var(--line);background:var(--panel);border-radius:999px;padding:6px 11px;min-height:36px;cursor:pointer;font-size:13px;color:var(--ink);white-space:nowrap}
  #qbox{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(20,16,12,.35)}
  #qbox .qp{width:min(640px,92vw);max-height:86vh;overflow:auto;background:var(--panel,#fffaf2);color:var(--ink);border-radius:16px;padding:18px 20px;box-shadow:0 20px 60px rgba(0,0,0,.25);font-size:15px;line-height:1.65}
  #qbox h2{margin:0 0 4px;font-size:19px}#qbox .qsub{color:var(--mut,#7a6f63);font-size:13px;margin-bottom:12px}
  #qbox .qq{border-top:1px solid var(--line,#e5dccd);padding:12px 0}
  #qbox .qq b{display:block;margin-bottom:6px}
  #qbox .qo{display:block;width:100%;text-align:left;margin:4px 0;padding:8px 12px;border:1.5px solid var(--line,#e5dccd);border-radius:10px;background:transparent;color:inherit;font:inherit;cursor:pointer}
  #qbox .qo[data-s=ok]{border-color:#15803d;background:rgba(21,128,61,.1)}#qbox .qo[data-s=no]{border-color:#c2410c;background:rgba(194,65,12,.1)}
  #qbox .qe{display:none;margin-top:6px;padding:8px 12px;border-left:3px solid #1f5fe0;background:rgba(31,95,224,.06);border-radius:6px;font-size:14px}
  #qbox .qx{float:right;border:0;background:transparent;font-size:22px;cursor:pointer;color:inherit}
  #qbox input{width:100%;padding:8px 12px;border:1.5px solid var(--line,#e5dccd);border-radius:10px;font:inherit;background:transparent;color:inherit;margin-bottom:8px}
  #qbox .gi{border-top:1px solid var(--line,#e5dccd);padding:8px 0;cursor:pointer}#qbox .gi .gd{display:none;font-size:14px;margin-top:4px}#qbox .gi[open] .gd{display:block}
  #qbox .score{font-weight:800;margin-top:10px}
  #qbox .pr{margin-top:18px;border-top:2px solid var(--line,#e5dccd);padding-top:10px}#qbox .pr h3{margin:0 0 2px;font-size:17px}
  #qbox .pi{border-top:1px solid var(--line,#e5dccd);padding:10px 0}#qbox .pi:first-of-type{border-top:0}
  #qbox .pi .pt{display:inline-block;font-size:12px;font-weight:800;color:#fff;background:#1f5fe0;border-radius:999px;padding:1px 9px;margin-right:6px}
  #qbox .pi[data-k=f] .pt{background:#c2410c}#qbox .pi[data-k=n] .pt{background:#15803d}
  #qbox .pi ol{margin:6px 0 6px 20px;padding:0}#qbox .pi li{margin:3px 0}
  #qbox .pa{margin-top:6px;padding:8px 12px;border-left:3px solid #15803d;background:rgba(21,128,61,.07);border-radius:6px;font-size:14px}
  #qbox .pa[hidden]{display:none}
  #qbox .prv{border:1.5px solid var(--line,#e5dccd);background:transparent;color:inherit;border-radius:999px;padding:6px 14px;min-height:36px;font:inherit;font-size:13.5px;cursor:pointer}
  #qbox .psrc{font-size:12px;color:var(--mut,#7a6f63);margin-top:8px}`;
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'qbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<div class="qp"></div>'; document.body.appendChild(box);
  const P = box.querySelector('.qp');
  const hide = () => { box.style.display = 'none'; if (window.Gloss) Gloss.close(); };
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('.qx')) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.style.display === 'flex') hide(); });
  const link = el => { if (window.Gloss) Gloss.linkify(el, new Set()); };

  /* 三题渐隐：示范（全给）→ 抹掉最后一步 → 完全独立；软核换成水的说法，数字相同 */
  function practice(ch) {
    const pr = window.Practice && Practice[ch]; if (!pr) return '';
    let soft = false; try { soft = JSON.parse(localStorage.getItem('coaster2.level')) === 'easy'; } catch (e) { }
    const K = ['w', 'f', 'n'], T = ['Schau dir die Rechnung an', 'Ergänze den letzten Schritt', 'Rechne selbst'];
    const it = pr.items.map(x => soft && x.S ? Object.assign({}, x, x.S) : x);
    const li = (a, from) => '<ol start="' + (from || 1) + '">' + a.map(s => '<li>' + s + '</li>').join('') + '</ol>';
    const open = soft ? '<details class="pr"><summary style="cursor:pointer;font-weight:600;padding:6px 0">Aufklappen zum Nachrechnen: ' + pr.t + '</summary><h3>' : '<div class="pr"><h3>';
    const close = soft ? '</details>' : '</div>';
    return open + 'Rechenübung: ' + pr.t + ' (in drei Stufen)</h3><div class="qsub">Aufgabe 1 ist vollständig vorgerechnet. In Aufgabe 2 ergänzt du den letzten Schritt, Aufgabe 3 löst du ganz selbst. Schreib jeden Schritt zuerst auf Papier und klicke dann zum Vergleichen auf die Schaltfläche.</div>' +
      it.map((x, i) => '<div class="pi" data-k="' + K[i] + '"><span class="pt">' + (i + 1) + '</span><b>' + T[i] + '</b><div>' + x.q + '</div>' +
        (i === 0 ? li(x.steps) + '<div class="pa">' + x.a + '</div>'
          : i === 1 ? li(x.steps) + '<button type="button" class="prv">Letzten Schritt anzeigen</button><div class="pa" hidden>' + li([x.last], x.steps.length + 1) + x.a + '</div>'
            : '<button type="button" class="prv">Lösung anzeigen</button><div class="pa" hidden>' + li(x.steps) + x.a + '</div>')
        + '</div>').join('') + (pr.src ? '<div class="psrc">' + pr.src + '</div>' : '') + close;
  }
  function quiz(ch, name) {
    const qs = Q[ch] || []; let right = 0, done = 0;
    P.innerHTML = `<button class="qx" aria-label="Schließen">×</button><h2>Kapitel-Quiz ${ch}: ${name}</h2><div class="qsub">Wähle die Antwort, die du für richtig hältst. Die Erklärung erscheint sofort. Klicke auf blaue Begriffe, um sie nachzuschlagen.</div>` +
      qs.map((x, i) => `<div class="qq" data-i="${i}"><b>${i + 1}. ${x.q}</b>${x.o.map((o, j) => `<button type="button" class="qo" data-j="${j}">${o}</button>`).join('')}<div class="qe">${x.e}</div></div>`).join('') + '<div class="score"></div>' + practice(ch);
    P.querySelectorAll('.pr .prv').forEach(b => b.addEventListener('click', () => { b.nextElementSibling.hidden = false; b.hidden = true; link(b.nextElementSibling); }));
    P.querySelectorAll('.pr .pi').forEach(d => link(d.querySelector('div')));
    P.querySelectorAll('.qq').forEach(d => {
      link(d.querySelector('b')); link(d.querySelector('.qe'));
      d.addEventListener('click', e => {
        const b = e.target.closest('.qo'); if (!b || d.dataset.done) return; d.dataset.done = 1; done++;
        const x = qs[+d.dataset.i], j = +b.dataset.j; if (j === x.a) right++;
        b.dataset.s = j === x.a ? 'ok' : 'no'; d.querySelectorAll('.qo')[x.a].dataset.s = 'ok'; d.querySelector('.qe').style.display = 'block';
        if (done === qs.length) P.querySelector('.score').textContent = `${right} / ${qs.length} richtig` + (right === qs.length ? ' – alles richtig!' : '. Schau dir bei falschen Antworten den passenden Schritt noch einmal an.');
      });
    });
    box.style.display = 'flex'; P.scrollTop = 0;
  }
  function index(ch) {
    const G = (window.Gloss && Gloss.entries) || [];
    const items = G.map((e, i) => ({ e, i })).filter(x => !x.e.ch || x.e.ch.includes(ch)).sort((a, b) => a.e.t.localeCompare(b.e.t, 'de'));
    P.innerHTML = `<button class="qx" aria-label="Schließen">×</button><h2>Glossar (${items.length} Einträge)</h2><div class="qsub">Alphabetisch sortiert. Tippe ein paar Zeichen zum Filtern ein. Klicke auf einen Eintrag, um die Erklärung aufzuklappen. Darin kannst du auch die blauen Begriffe anklicken.</div><input type="search" placeholder="Suche, z. B. Rückkopplung, Q-Punkt, Spannungsstabilisierung …" aria-label="Begriffe suchen">` +
      items.map(x => `<div class="gi" data-k="${(x.e.t + ' ' + x.e.k.join(' ')).toLowerCase()}"><b>${x.e.t}</b><div class="gd">${x.e.d}</div></div>`).join('');
    const inp = P.querySelector('input');
    inp.addEventListener('input', () => { const v = inp.value.trim().toLowerCase(); P.querySelectorAll('.gi').forEach(g => g.style.display = !v || g.dataset.k.includes(v) ? '' : 'none'); });
    P.querySelectorAll('.gi').forEach(g => g.addEventListener('click', e => { if (e.target.closest('.term')) return; if (g.hasAttribute('open')) g.removeAttribute('open'); else { g.setAttribute('open', ''); const d = g.querySelector('.gd'); if (!d.dataset.l) { d.dataset.l = 1; link(d); } } }));
    box.style.display = 'flex'; P.scrollTop = 0; setTimeout(() => inp.focus(), 50);
  }
  window.Quiz = {
    mount(ch, name) {
      const secs = document.getElementById('secs'); if (!secs || document.querySelector('.qbtns')) return;
      const w = document.createElement('div'); w.className = 'qbtns';
      w.innerHTML = (Q[ch] ? '<button type="button" data-q="1">Kapitel-Quiz</button>' : '') + '<button type="button" data-g="1">Glossar</button>';
      secs.after(w);
      w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q) quiz(ch, name); else index(ch); });
    },
    questions: Q
  };
})();
