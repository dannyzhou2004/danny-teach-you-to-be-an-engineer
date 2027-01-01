/* 第 2 章剧本：三极管怎样从一个 PN 结长出来。每步：上一步的问题 → 新零件 → 一句话 → 下一个问题 */
(function () {
  window.StoryB = function (W, ctx) {
    const sim = W.sim, V = W.V, L = SimB.C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
    const seg = (t, a, b) => ease((t - a) / (b - a));
    const THIN = -0.8, THICK = 6;
    const cams = {
      diode: { target: [-2.6, 2.0, 2.3], r: 30, th: 0, ph: 0.5 },
      all: { target: [-2.6, 2.0, 2.3], r: 30.5, th: 0, ph: 0.5 },
      chart: { target: [-2.0, 2.6, 1.0], r: 26, th: 0, ph: 0.34 },
      crysB: { target: [-1.6, 0.4, 0.8], r: 22, th: 0, ph: 0.75 }
    };
    function setup(o) {
      W.defaults(); Object.assign(V, o.view || {});
      sim.xJE = -2; sim.xJC = o.xJC == null ? THIN : o.xJC; sim.hasC = o.hasC !== false;
      sim.UBE = o.UBE || 0; sim.UCE = o.UCE == null ? 5 : o.UCE; sim.Tc = o.T == null ? 27 : o.T; sim.recOn = true; sim.frozen = false; sim.bend = 1;
      sim.reset(); W.hero = null; W.autoHero = false; W.autoLaunch = false;
      W.wireDots.forEach(d => d.m.visible = false); W.wireDots = [];
      if (o.warm) for (let i = 0; i < o.warm * 30; i++) sim.step(1 / 30);
      sim.events.length = 0; for (const k in sim.rate) sim.rate[k] = 0;
      W.cnt0 = Object.assign({}, sim.stats); W.info = ''; W.timeScale = o.speed || 1;
      W.chart.curves = []; W.chart.live = null; W.chart.scope = []; W.chartDirty = true;
      ctx.label('E', $t('发射区 E（N 型，掺得很多）')); ctx.label('B', $t('基区 B（P 型）')); ctx.label('C', $t('集电区 C（N 型）'));
      if (o.hero) { W.autoHero = true; W.autoLaunch = true; W.pickHero(); }
    }
    const fI = I => W.fmtI(I);
    const counts = () => { const s = sim.stats, d = k => s[k] - W.cnt0[k]; return { IE: d('IE'), IB: d('IB'), IC: d('IC'), rec: d('rec') }; };
    /* 按真实比例的柱子用：这只管子在给定电压下的集电极（漏极）电流 */
    const icAt = (u, v) => { const a = sim.UBE, b = sim.UCE; sim.UBE = u; if (v != null) sim.UCE = v; const I = sim.real().IC; sim.UBE = a; sim.UCE = b; return I; };
    const S = [];
    const LB = ['E', 'B', 'C', 'jE', 'jC', 'bAxE', 'bump', 'cliff', 'hero'];
    const LC = ['vbb', 'vcc', 'rail', 'amE', 'amB', 'amC', 'flowC', 'flowB'];

    /* ================= 0 总览 ================= */
    S.push({
      sec: '0 总览', title: '三极管在电路里：小电流开大电流',
      q: '先别管里面，三极管在电路里干什么？',
      body: '三极管有三只脚：<b>基极 B、集电极 C、发射极 E</b>。左边小电池经开关和电阻接基极，右边大电池经灯泡接集电极，两路共用发射极回到电池 −。<br>开关断开时，<b>灯不亮</b>。开关一闭合，基极只流进 <b>20 µA</b>，集电极却流过 <b>2 mA</b>，灯亮了。两股电流在发射极汇合流出：<b>I_E = I_B + I_C</b>。',
      one: '基极的小电流，控制集电极的大电流。', next: '它里面发生了什么？钻进去看看。',
      hard: '这里用的是一只普通小功率管，β = I_C/I_B = 100。开关反复通断，就是三极管当"开关"用；如果基极电流连续变化，就是"放大"。',
      mis: '集电极的大电流是从基极"放大"出来的——它其实来自右边的大电池，基极只是在控制它。',
      why: ['二极管只能单向放行，没法让一路小电流去指挥另一路大电流。', '基极几十微安就能开关、调节集电极几毫安甚至几安的电流。', '日常：遥控车、玩具里单片机驱动电机和灯｜工业现场：PLC 晶体管输出驱动小继电器、电磁阀线圈'],
      whyS: ['上一章的弹珠台只会单向放行，没法用小力气去管大流量。', '基极这边轻轻一推，集电极那边就放过一大股弹珠：小力气管大流量。', '日常里：遥控车、玩具里的小芯片靠三极管去开电机和灯｜工厂里：PLC 的晶体管输出靠它去推小继电器和指示灯'],
      note: '灯泡当成固定电阻；"20 µA / 2 mA"是按 β = 100 取的示意数字，真实三极管每只的 β 都不一样。',
      noteS: '这一步还没开始比喻，看的是真实电路图；灯泡当成固定电阻，"20 µA / 2 mA"只是示意数字。',
      labels: [], cam: W.ov.cam,
      enter() { setup({ UBE: 0, UCE: 5, view: { circuit: false, board: 0 } }); W.ov.show({ baseOn: false, k: 0 }); },
      tick(t) { const ph = t % 9, on = ph > 2.5 && ph < 8; W.ov.state.baseOn = on; W.ov.state.k = on ? Math.min(1, (ph - 2.5) / 0.8) : 0; }
    });
    S.push({
      sec: '0 总览', title: '钻进三极管里面',
      q: '它里面发生了什么？钻进去看看。',
      body: '镜头推近电路图里的三极管：真实元件是一个<b>黑色半圆柱</b>，三根腿从左到右是 <b>E、B、C</b>。让外壳变透明，里面是一小块硅晶体，分成三段：<b>发射区</b>（接 E）、很薄的<b>基区</b>（接 B）、<b>集电区</b>（接 C）——一块 <b>N-P-N 三明治</b>。<br>接下来的所有故事都发生在这块晶体里。先从你已经认识的部分开始：左半边的 PN 结。',
      one: '三极管里面 = 一块 N-P-N 三明治晶体。', next: '先从认识的部分开始：左半边那个 PN 结是什么样？',
      mis: '三段一样厚、一样"浓"，所以 E 和 C 可以随便对调——三段做得很不一样：发射区杂质最多，基区非常薄，集电区面积最大（后面会讲为什么）。',
      note: '画面里的腿序 E-B-C 是常见 TO-92 封装小功率 NPN 管的一种排列；不同型号排列不同，以数据手册为准。',
      labels: [], cam: W.ov.cam,
      enter() { setup({ UBE: 0, UCE: 0, warm: 2, view: { circuit: false, board: 0 } }); W.ov.show({ dive: true, endCam: cams.crysB, onArrive: () => W.showStepLabels(['E', 'B', 'C', 'jE', 'jC']) }); }
    });

    /* ================= A 从二极管出发 ================= */
    S.push({
      sec: 'A 从二极管出发', title: '回顾：一个 PN 结',
      q: '先从认识的部分开始：左半边那个 PN 结是什么样？',
      body: '先只拿出上一章的老朋友：左边 <b>N 型</b>（橙色 ⊕ 杂质，多电子），右边 <b>P 型</b>（紫色 ⊖ 杂质，多空穴）。后面的能量展板上，交界处是一道<b>坡</b>，电子要往右走就得往上爬。现在没加电压，两边相安无事。',
      one: '三极管的左半边，就是一个普通的 PN 结。', next: '给它正偏，电子冲进 P 区以后会怎样？',
      hard: '本章把左边这个 N 区叫"发射区"，它比 P 区掺得多得多（N⁺P 结），所以正偏时几乎全是电子从左往右注入，空穴从右往左注入可以忽略。',
      mis: '不加电压时，N 区的电子会一直往 P 区流——交界处那道坡挡着，往右爬和往左滚的电子一样多，净电流是 0（上一章的零偏）。',
      note: '本章简化：只画电子从发射区注入基区，忽略空穴从基区注入发射区的那一小部分。',
      labels: ['E', 'B', 'jE', 'bAxE', 'bump', 'vbb', 'rail', 'amE', 'amB', 'flowB'], cam: cams.diode,
      enter() { setup({ hasC: false, xJC: L, UBE: 0, warm: 2 }); ctx.label('B', $t('P 型（之后叫"基区"）')); ctx.label('E', $t('N 型（之后叫"发射区"）')); }
    });
    S.push({
      sec: 'A 从二极管出发', title: '正偏：电子冲进 P 区，然后掉坑',
      q: '给它正偏，电子冲进 P 区以后会怎样？',
      body: '电池 <b>+ 接 P、− 接 N</b>，坡被压低，电子大批翻过来。可一到 P 区，电子就成了<b>少数派</b>，四周全是空穴（红圈）。它边乱走边找，<b>走不了多远就掉进一个空穴</b>（闪一下，叫复合）。每复合一次，电池就得从 P 端抽走一个电子、补上一个新空穴——所以两块表读数一样：<b>流进来多少，就流出去多少</b>。',
      one: '注入 P 区的电子，迟早会掉进空穴。', next: '要是在它们掉坑之前，有个地方把它们接走呢？',
      hard: '注入的少子边扩散边复合，浓度按 e^{−x/L_n} 衰减，L_n 叫扩散长度（硅里几十微米）。怎么来的：每往前走同样一小段，都有同样比例的电子掉坑，剩下的就按指数减少。',
      mis: '电子翻过坡就算"导通"了，后面怎样无所谓——其实二极管电流的大小，就取决于这些电子在 P 区里掉坑的速度。',
      note: '电子在 P 区里的乱走画成了平面上的走动，真实是在三维晶体里扩散；空穴从 P 区往左注入的那一小股也没画。',
      labels: ['E', 'B', 'jE', 'bAxE', 'bump', 'vbb', 'rail', 'amE', 'amB', 'flowB', 'hero'], cam: cams.diode,
      enter() { setup({ hasC: false, xJC: L, UBE: 0, warm: 2, view: { counters: true, eRoute: true } }); ctx.label('B', $t('P 型（之后叫"基区"）')); ctx.label('E', $t('N 型（之后叫"发射区"）')); },
      tick(t) { sim.UBE = 0.65 * seg(t, 0.8, 3.5); if (t > 3.5 && !W.autoHero) { W.cnt0 = Object.assign({}, sim.stats); W.autoHero = W.autoLaunch = true; W.pickHero(); } }
    });
    S.push({
      sec: 'A 从二极管出发', title: '在 P 区背后再接一块 N',
      q: '要是在它们掉坑之前，有个地方把它们接走呢？',
      body: '在 P 区背后再贴一块 <b>N 型</b>，晶体就变成 <b>N-P-N</b> 三明治，这就是 NPN 三极管。三块各有名字：<b>发射区 E</b>（发出电子）、<b>基区 B</b>（夹在中间）、<b>集电区 C</b>（收集电子）。两个交界：<b>发射结</b>（E-B）和<b>集电结</b>（B-C）。先不加电压，看展板：电子从左往右，先<b>上一道坎</b>，再<b>下一道坡</b>——一座<b>小山</b>。',
      one: '三极管 = 两个 PN 结背靠背，展板上是一座小山。', next: '发射结正偏、集电结反偏，电子能过山吗？',
      hard: '右边这道坡就是集电结的内建势垒，高度和发射结的一样（都是 qV_bi），只是方向相反。',
      mis: '三极管就是两个二极管反向串起来——两个分立二极管串起来不能放大，关键在于中间那层 P 必须做在同一块晶体里，而且要薄（后面会看到）。',
      why: ['上一步：注入 P 区的电子迟早掉坑，全变成了普通二极管电流。', '在电子掉坑之前，由第二个结把它们接走，送进另一个电极（集电极）。', '日常：收音机、助听器里的小功率放大管｜工业现场：接近开关、光电传感器的输出级'],
      note: '展板上的"小山"只画了电子的能量（导带底）；空穴那条能量线没画。两个结也画得一样大，真实集电结面积大得多。',
      labels: ['E', 'B', 'C', 'jE', 'jC', 'bAxE', 'bump', 'cliff'], cam: cams.all,
      enter() { setup({ hasC: false, xJC: THICK, UBE: 0, UCE: 0, warm: 2, view: { cReveal: 0, circuit: false } }); this.done = false; },
      tick(t) {
        V.cReveal = seg(t, 0.8, 3.2);
        if (t > 3.3 && !this.done) { this.done = true; sim.hasC = true; sim.fit(); sim.events.length = 0; Engine.audio.pop(); }
      }
    });
    S.push({
      sec: 'A 从二极管出发', title: '加两块电池：小坎压低，悬崖加深',
      q: '发射结正偏、集电结反偏，电子能过山吗？',
      body: '接上两块电池，两块电池都以发射极为<b>公共端</b>（前面那根深蓝线），所以叫<b>共射接法</b>：<br>• 左边电池让 <b>U_BE</b>（基极对发射极的电压）≈ 0.65 V：发射结正偏，左边那道坎被<b>压低成小坎</b>；<br>• 右边电池让 <b>U_CE</b>（集电极对发射极的电压）= 5 V：集电结反偏，右边那道坡被<b>拉成悬崖</b>。<br>电子翻过小坎进入基区……可这块基区<b>很厚</b>，大部分电子还没走到悬崖边就<b>掉坑了</b>，只有少数掉下悬崖。看三块电流表：<b>I_C 比 I_B 还小</b>。',
      one: '基区太厚，电子大多在半路掉坑，集电极收不到多少。', next: '如果把基区做得很薄呢？',
      hard: '厚基区（W_B ≫ L_n）时，这只"管子"就是两个背靠背的二极管：α = I_C/I_E ≈ e^{−W_B/L_n} 很小，没有放大作用（就是上一步那条按指数减少的曲线，走到 W_B 处还剩多少）。',
      mis: '接上两块电池，三极管就能放大了——基区太厚时它只是两个背靠背的二极管，I_C 比 I_B 还小，什么也放大不了。',
      why: ['上一步：光有三明治、不加电压，电子翻不过左边那道坎。', '左边电池让电子出发（发射结正偏），右边电池挖好悬崖接电子（集电结反偏）。', '日常：收音机、话筒放大器的第一级，都先设好偏置｜工业现场：传感器变送器的前级放大，也先设偏置'],
      note: '两块电池画成直接加在两个结上，没有电阻；"厚基区"只是为了对比，真实三极管没有这样做的。',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ xJC: THICK, UBE: 0, UCE: 0, warm: 2, view: { counters: true, eRoute: true } }); },
      tick(t) { sim.UBE = 0.65 * seg(t, 0.8, 3); sim.UCE = 0.65 * seg(t, 0.8, 3) + 4.35 * seg(t, 3, 5); if (t > 5 && !W.autoHero) { W.cnt0 = Object.assign({}, sim.stats); W.autoHero = W.autoLaunch = true; W.pickHero(); } }
    });

    /* ================= B 薄基区 ================= */
    S.push({
      sec: 'B 薄基区', title: '把基区做薄：电子来不及掉坑',
      q: '如果把基区做得很薄呢？',
      body: '把基区压到<b>很薄</b>（真实器件不到 1 微米）。电子翻过小坎后，<b>还没来得及碰上空穴，就已经走到悬崖边，一头栽进集电区</b>（听见"咻"一声）。掉下悬崖的电子再也爬不回来，只能顺着集电极的导线流走。现在看电流表：<b>I_C 一下子变得和 I_E 差不多大</b>，I_B 只剩一点点。',
      one: '基区薄，电子几乎全部掉下悬崖被集电区收走。', next: '那剩下那一小点 I_B 是什么？',
      hard: 'α = I_C/I_E ≈ 1 − W_B²/(2L_n²)，基区越薄 α 越接近 1。怎么来的：电子是乱走着穿过基区的，乱走穿过宽度 W_B 要花的时间和 W_B² 成正比，路上掉坑的比例也就跟 W_B² 走。',
      mis: '集电结反偏，所以不该有电流过去——反偏只挡住"想从 N 往 P 爬"的电子；从基区过来的电子是往下掉，悬崖越深掉得越干脆。',
      why: ['上一步：基区太厚，电子大多半路掉坑，集电极收不到多少。', '电子来不及掉坑就到了悬崖边，绝大部分被集电极收走。', '日常：助听器、收音机里的放大管｜工业现场：4–20 mA 变送器的电流输出级'],
      note: '画面里的"薄"只是相对的：真实基区不到 1 微米，比画面里还要薄得多。"咻"一声只是提示有电子掉崖。',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ xJC: THICK, UBE: 0.65, UCE: 5, warm: 3, view: { eRoute: true } }); this.done = false; },
      tick(t) {
        if (t > 1 && t < 5) { sim.xJC = THICK + (THIN - THICK) * seg(t, 1, 5); sim.fit(); }
        if (t >= 5 && !this.done) { this.done = true; sim.xJC = THIN; sim.fit(); W.cnt0 = Object.assign({}, sim.stats); V.counters = true; W.autoHero = W.autoLaunch = true; W.pickHero(); }
      }
    });
    S.push({
      sec: 'B 薄基区', title: '掉坑的少数 = 基极电流，β 由此而来',
      q: '那剩下那一小点 I_B 是什么？',
      body: '还是有少数电子在穿过薄基区时<b>掉进了空穴</b>。每掉一个，基区就少一个空穴，基极电池就得从基区抽走一个电子、补上一个空穴——<b>这就是基极电流 I_B</b>。<br>所以三块表之间有一条铁律：<b>I_E = I_B + I_C</b>（进来的电子，要么掉坑、要么掉崖）。<br>而"掉崖的"和"掉坑的"之比由基区多薄决定，是个大致固定的数，叫<b>电流放大系数 β = I_C / I_B</b>。为什么固定：每个电子穿过基区时掉坑的机会都一样，出发的人多了，掉崖的和掉坑的就按同样比例一起多。',
      why: ['上一步还剩一小点 I_B，需要说清三股电流之间是什么关系。', '只要知道 β，就能由 I_B 算出 I_C，反过来也行。', '日常：遥控车里单片机经三极管驱动电机，按 I_C ÷ β 选基极电阻｜工业现场：PLC 晶体管输出驱动电磁阀线圈，同样按 β 选基极电阻'],
      one: 'I_E = I_B + I_C；β = I_C / I_B 由基区结构决定。', next: '那谁能控制有多少电子出发？',
      hard: '发射区掺得浓（注入效率高）、基区薄且掺得淡（复合少）、集电结面积大（收得全），这三条就是三极管的结构要求。所以 E 和 C 不能对调使用：对调后 β 会小很多。',
      mis: 'β 是基极电流"产生"集电极电流的放大倍数——I_B 并不生出 I_C，两者都是发射区出发的同一批电子，只是去向不同。',
      note: '这只演示管的 β 约 15（为了让掉坑的过程看得见），真实小功率三极管 β 一般是 100–300。快进 3 倍。',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.65, UCE: 5, warm: 3, speed: 3, hero: true, view: { eRoute: true } }); },
      tick() {
        const c = counts(), R = sim.real();
        W.info = $t`数个数：出发 <b>${c.IE}</b> = 掉崖 <b>${c.IC}</b> + 掉坑 <b>${c.rec}</b>${c.rec ? $t`，比值 ≈ <b>${(c.IC / c.rec).toFixed(1)}</b>` : ''}<br>真实读数：I_E ${fI(R.IE)} = I_C ${fI(R.IC)} + I_B ${fI(R.IB)}，β = <b>${(R.IC / R.IB).toFixed(0)}</b>`;
      }
    });

    /* ================= C 谁控制谁 ================= */
    S.push({
      sec: 'C 谁控制谁', title: 'U_BE 控制小坎：指数控制',
      q: '那谁能控制有多少电子出发？',
      body: '出发的电子数只看<b>小坎有多高</b>，小坎的高度由 <b>U_BE</b> 决定。和上一章一样，坎低一点，翻过去的电子就<b>成倍增加</b>（每 60 mV 十倍）——因为能量越高的电子越稀少，坎每低一点，够得着坎顶的电子就按比例多出一截。而 I_B 和 I_C 是同一批电子按固定比例分出来的，所以它们<b>一起</b>按指数变，<b>比值 β 几乎不变</b>。下面 U_BE 一级一级往上加，看表格。',
      one: 'U_BE 管出发人数，β 管分配比例。', next: '那 U_CE 呢？悬崖更深会怎样？',
      hard: 'i_C ≈ I_S·e^{u_BE/U_T}，i_B = i_C/β。所以输入特性 i_B–u_BE 就是一条二极管曲线。',
      mis: '三极管是"基极电流控制集电极电流"，所以 I_B 是原因——从物理上讲，是 U_BE 同时决定了两者；电路分析里常把 I_B 当输入，只是因为它们成正比，用起来方便。',
      note: '画面温度被调高，所以画面里的人数增长没有真实器件那么陡；表格右三列是真实器件的数值。',
      why: ['上一步：β 只管怎么分，还缺一个东西决定一共出发多少电子。', 'U_BE 改一点点，电流就成倍变化——这就是控制三极管的"把手"。', '日常：话筒放大器里，信号叠在 U_BE 上被放大，估算常取硅管 U_BE ≈ 0.7 V｜工业现场：传感器变送器的前级放大，信号也是叠在 U_BE 上'],
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.55, UCE: 5, warm: 3, speed: 2, hero: true }); this.st = [0.55, 0.6, 0.65, 0.7]; this.k = -1; this.rows = []; },
      side() { return { low: true, title: $t('真实 I_C 的柱子（从 0 画起）'), max: icAt(0.7, 5), items: this.rows.filter(x => x && x.R).map(x => ({ label: x.V.toFixed(2) + ' V', v: x.R.IC, text: W.fmtI(x.R.IC) })) }; },
      tick(t) {
        const k = Math.min(3, Math.floor(t / 12)); const cnt = () => sim.stats.IE;
        if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE, c0: cnt(), t0: t }; }
        const r = this.rows[k]; r.rate = Math.max(0, (cnt() - r.c0) / Math.max(1, t - r.t0)); r.R = sim.real();
        W.info = $t`<table class="stair"><tr><th>U_BE</th><th>画面：每秒出发</th><th>真实 I_B</th><th>真实 I_C</th><th>β</th></tr>${this.rows.map(x => `<tr><td>${x.V.toFixed(2)} V</td><td>${x.rate.toFixed(1)}</td><td>${fI(x.R.IB)}</td><td>${fI(x.R.IC)}</td><td>${(x.R.IC / x.R.IB).toFixed(0)}</td></tr>`).join('')}</table>`;
      }
    });
    S.push({
      sec: 'C 谁控制谁', title: 'U_CE 加大，I_C 几乎不变：恒流', g: { q: 'I_B 不变，把 U_CE 从 2 V 加到 6 V（三倍）。I_C 会怎样？', o: ['几乎不变', '也变成大约三倍：电压大了电流就大', '变小：电压都被管子吃掉了'], a: 0, why: '电子能不能出发由 U_BE（小坎）决定；U_CE 只是把悬崖挖得更深，掉下去的人数不变。所以 I_C 几乎不随 U_CE 变，集电极像一个恒流源——这和电阻“电压大电流就大”完全不同。' },
      q: '那 U_CE 呢？悬崖更深会怎样？',
      body: 'U_BE 不动，把 U_CE 从 1 V 慢慢加到 5 V。展板上<b>悬崖越来越深</b>，可掉下去的电子数<b>几乎没变</b>——因为一个电子只要走到悬崖边就一定会掉下去，悬崖再深也不会让更多电子出发。出发多少，由小坎说了算。<br>所以在这个区域，集电极像一个<b>恒流源</b>（不管两端电压多大，电流都一样）：I_C 由 U_BE（或 I_B）决定，<b>几乎不随 U_CE 变化</b>。这叫<b>放大区</b>。',
      one: '放大区里，I_C 只看 U_BE，不看 U_CE。', next: '如果 U_CE 太小，悬崖没了会怎样？',
      hard: '实际上 U_CE 增大会让集电结耗尽层变宽、有效基区变薄，I_C 略增，这叫基区宽度调制（厄利效应）：i_C ≈ I_S e^{u_BE/U_T}(1 + u_CE/U_A)。',
      mis: '集电极电压越高，电子被"吸"得越多——电子只要到了悬崖边都会掉下去，多加的电压只是让悬崖更深。',
      why: ['上一步只讲了 U_BE 管出发，还不知道集电极那边的电压起不起作用。', 'I_C 不随 U_CE 变，集电极就像恒流源：外面电路怎么分电压，电流都由 U_BE 说了算。', '日常：LED 恒流驱动也用三极管这个性质｜工业现场：4–20 mA 变送器的电流输出级，电流不随负载变'],
      note: '画面里掉崖人数完全不变；真实器件 U_CE 加大时 I_C 会略微增加（厄利效应，见"显示公式"）。',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.65, UCE: 1, warm: 3, hero: true }); },
      tick(t) { sim.UCE = 1 + 4 * seg(t, 1, 9); const R = sim.real(); W.info = $t`U_CE = <b>${sim.UCE.toFixed(2)} V</b> · 真实 I_C = <b>${fI(R.IC)}</b> · I_B = ${fI(R.IB)}`; }
    });
    S.push({
      sec: 'C 谁控制谁', title: '饱和：悬崖变浅，电子往回爬', g: { q: '把 U_CE 一路降到只剩 0.2 V 左右，I_C 还等于 β·I_B 吗？', o: ['不等于了，I_C 比 β·I_B 小，由外电路限住', '还等于，β 是三极管的固定参数', '比 β·I_B 更大'], a: 0, why: '悬崖太浅，集电结抓不住电子，I_C 不再听 I_B 的，只剩外电路（电源和电阻）允许的那么多。I_C = β·I_B 只在放大区成立——这时管子像一个闭合的开关，叫饱和。' },
      q: '如果 U_CE 太小，悬崖没了会怎样？',
      body: '把 U_CE 降到 0.2 V 以下。这时集电区的电位已经<b>低于</b>基区（U_BC > 0），集电结也变成了<b>正偏</b>：悬崖变浅，集电区那边的电子也能<b>反过来爬进基区</b>。两股电子对冲，I_C 不再跟着 I_B 走，<b>I_C < β·I_B</b>。这叫<b>饱和区</b>，三极管像一个<b>闭合的开关</b>，C-E 之间只剩零点几伏。',
      one: '饱和：两个结都正偏，I_C 不再受 I_B 控制。', next: '反过来，U_BE 太小呢？',
      hard: '饱和压降 U_CE(sat) 小功率管约 0.1–0.3 V。临界饱和条件 u_CE = u_BE（即 u_BC = 0）。',
      mis: '饱和就是电流大到"饱和"了——饱和指的是 I_C 不再随 I_B 增大，是因为 U_CE 不够，不是电流到了上限。',
      why: ['上一步的恒流要靠一道够深的悬崖；U_CE 太小时，悬崖就撑不住了。', '饱和时 C-E 之间只剩零点几伏，三极管就是一个"闭合的开关"。', '日常：遥控车、玩具里单片机经三极管开灯和电机，“开”就是饱和｜工业现场：PLC 晶体管输出驱动继电器线圈、指示灯，“开”就是饱和'],
      note: '画面只画了集电区的电子往回爬，没画基区空穴往集电区跑的那一股；饱和时基区里还会囤积多余的电子，所以从饱和关断要多花一点时间。',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.66, UCE: 3, warm: 3, hero: true }); },
      tick(t) { sim.UCE = 3 - 2.92 * seg(t, 1, 7); const R = sim.real(); W.info = $t`U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_C = <b>${fI(R.IC)}</b> · β·I_B = ${fI(R.IB * sim.beta())} · 比值 I_C/I_B = <b>${(R.IC / R.IB).toFixed(1)}</b>`; }
    });
    S.push({
      sec: 'C 谁控制谁', title: '截止：小坎太高，没人出发',
      q: '反过来，U_BE 太小呢？',
      body: '把 U_BE 降到 0.3 V 以下。小坎几乎恢复成原来那道高坡，<b>几乎没有电子翻得过去</b>（小蓝冲上去又滑回来）。没人出发，就没人掉坑、也没人掉崖：<b>I_B ≈ 0、I_C ≈ 0</b>。三极管像一个<b>断开的开关</b>，这叫<b>截止区</b>。',
      one: '截止：发射结不够正偏，三路电流都≈0。', next: '自己动手试试三个区。',
      hard: '截止时集电极只剩 I_CEO = (1+β)I_CBO 的穿透电流，硅管在 nA 量级，锗管大得多。',
      mis: 'U_BE 只要大于 0 就会有明显电流——电流随 U_BE 按指数变，0.3 V 时小到可以忽略，硅管要到 0.6–0.7 V 才明显导通。',
      why: ['开关有"闭合"也得有"断开"：U_BE 太小时会怎样？', '截止时三路电流都约为 0，三极管就是一个"断开的开关"。', '日常：玩具蜂鸣器、遥控车的灯，IO 输出低电平就关断｜工业现场：PLC 晶体管输出关断，电磁阀线圈断电'],
      note: '"0.3 V 以下"只是粗略的界线；真实电流随 U_BE 连续地按指数减小，没有一刀切的开关点。',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.65, UCE: 5, warm: 3, hero: true }); },
      tick(t) { sim.UBE = 0.65 - 0.4 * seg(t, 1, 5); const R = sim.real(); W.info = `U_BE = <b>${sim.UBE.toFixed(2)} V</b> · I_B = <b>${fI(R.IB)}</b> · I_C = <b>${fI(R.IC)}</b>`; }
    });
    S.push({
      sec: 'C 谁控制谁', title: '自己玩：开头那张电路图', play: 'C',
      q: '亲手试试：回到开头那张电路图，自己拧电源。',
      body: '现在的电路和开头那张图一模一样：<b>V_BB</b> 经开关和 <b>R_B</b> 接基极，<b>V_CC</b> 经<b>灯泡</b>接集电极，发射极是公共端。你拧的是<b>外部电源和电阻</b>，三极管两端的 U_BE、U_CE 由电路自己"算"出来——这才是真实电路里的样子。<br>试试：① 开关断开 → 截止，灯灭；② 慢慢加大 V_BB → 放大区，灯越来越亮；③ V_BB 继续加大 → 灯不再变亮，U_CE 掉到零点几伏 → 饱和；④ 把基区换成厚的，看 I_C 掉到比 I_B 还小、灯几乎不亮。',
      one: '外部电源和电阻决定工作点；三极管自己"落"到放大、饱和或截止。', next: '下一步：把这些读数画成特性曲线。',
      hard: '基极回路：V_BB = I_B·R_B + U_BE；集电极回路：V_CC = I_C·R_C + U_CE（R_C 就是灯泡）。饱和的条件：β·I_B·R_C > V_CC − U_CE(sat)。',
      mis: 'V_BB 越大，灯一直越来越亮——不会，灯两端最多只能分到 V_CC 减去零点几伏，三极管饱和后电流就被 R_C 限死了。',
      note: '演示管 β ≈ 16（真实管 100–300）；灯泡按固定电阻 2 kΩ 计算；三极管的电流用 Ebers–Moll 模型。',
      labels: LB.concat(LC, ['rb', 'lampL']), cam: cams.all,
      enter() { setup({ UBE: 0.65, UCE: 4, warm: 2, hero: true, view: { full: true } }); Object.assign(W.circ, { VBB: 2, RB: 22e3, VCC: 6, RC: 2e3, sw: true }); W.solve(); },
      tick() {
        W.solve(); const R = sim.real(), st = R.IC < 1e-6 ? $t('截止（灯灭）') : sim.UBC() > 0 ? $t('饱和（灯最亮，再加 V_BB 也不变）') : $t('放大（I_C ≈ β·I_B）');
        W.info = $t`U_BE = <b>${sim.UBE.toFixed(3)} V</b> · U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_B = ${fI(R.IB)} · I_C = ${fI(R.IC)}<br>状态：<b>${st}</b>`;
      },
      knobs: [
        { type: 'chips', label: '开关 S', opts: [['on', '闭合'], ['off', '断开']], cur: () => W.circ.sw ? 'on' : 'off', on: v => { W.circ.sw = v === 'on'; } },
        { k: 'VBB', label: 'V_BB', min: 0, max: 5, step: 0.05, get: () => W.circ.VBB, set: v => W.circ.VBB = v, fmt: v => v.toFixed(2) + ' V' },
        { k: 'RB', label: 'R_B', min: 5, max: 200, step: 1, get: () => W.circ.RB / 1e3, set: v => W.circ.RB = v * 1e3, fmt: v => v.toFixed(0) + ' kΩ' },
        { k: 'VCC', label: 'V_CC', min: 0, max: 12, step: 0.1, get: () => W.circ.VCC, set: v => W.circ.VCC = v, fmt: v => v.toFixed(1) + ' V' },
        { type: 'chips', label: '基区', opts: [['thin', '薄'], ['thick', '厚']], cur: () => sim.xJC < 0 ? 'thin' : 'thick', on: v => { sim.xJC = v === 'thin' ? THIN : THICK; sim.fit(); W.hero = null; } },
        { k: 'Tc', label: '温度', min: -20, max: 120, step: 1, fmt: v => v + ' °C' },
        { k: 'speed', label: '播放速度', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= D 从电子到曲线 ================= */
    /* 按等间距的 I_B（15/30/45/60 µA）反推 U_BE，曲线才像课本上那样等距 */
    function ubeFor(IB) { let lo = 0.4, hi = 0.72; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (iAt(m, 5).IB < IB) lo = m; else hi = m; } return (lo + hi) / 2; }
    let curveSet = null; const curves = () => curveSet || (curveSet = [15e-6, 30e-6, 45e-6, 60e-6].map(ubeFor));
    function iAt(ube, uce) { const a = sim.UBE, b = sim.UCE; sim.UBE = ube; sim.UCE = uce; const R = sim.real(); sim.UBE = a; sim.UCE = b; return R; }
    S.push({
      sec: 'D 从电子到曲线', title: '输出特性曲线是怎么画出来的',
      q: '把这些读数画下来，会是什么形状？',
      body: '把能量展板换成一块<b>记录板</b>。固定一个 U_BE（也就是固定一个 I_B），把 U_CE 从 0 扫到 5 V，每一时刻记下 I_C，就描出一条线；换一个 U_BE 再扫一条。<br>每条线都是：<b>开头陡升</b>（饱和区，悬崖还没形成）→ <b>然后几乎水平</b>（放大区，恒流）。线和线之间的间距由 β 决定；最下面贴着横轴的是<b>截止区</b>。',
      one: '输出特性 = 每个 I_B 一条"先陡后平"的线。', next: '这么平的线，怎么拿来放大信号？',
      hard: '每条线都有轻微上翘，延长线交于横轴负方向的 −U_A（厄利电压，常见几十到上百伏）。',
      mis: '"饱和区"在曲线最上面、电流最大的地方——饱和区是每条线左边陡升的那一小段（U_CE 很小）；电流最大的地方其实在放大区。',
      why: ['上一步：三个区的读数东一个西一个，需要一张图一眼看全。', '从图上直接读出任一 I_B、U_CE 下的 I_C，看出管子在哪个区。', '日常：收音机、助听器的放大电路，在图上选工作点｜工业现场：设计传感器变送器的前级放大时，先查管子数据手册的输出特性曲线'],
      note: '按等间距的 I_B（15/30/45/60 µA）画了四条线，所以线也等距；真实曲线每只管子都不一样，温度一变整组曲线都会移动。',
      labels: ['vbb', 'vcc', 'amE', 'amB', 'amC'], cam: cams.chart,
      enter() { setup({ UBE: 0.6, UCE: 0, warm: 2, view: { chartMode: 'curve' } }); W.chart.ymax = iAt(curves()[3], 5).IC * 1.2; this.k = -1; },
      tick(t) {
        V.board = 1 - seg(t, 0.3, 1.8); V.chart = seg(t, 1.2, 2.6);
        if (t < 2.6) return;
        const curveSet = curves(), T = 6, k = Math.min(curveSet.length - 1, Math.floor((t - 2.6) / T)), u = Math.min(1, (t - 2.6 - k * T) / (T - 0.6));
        if (k !== this.k) { this.k = k; sim.UBE = curveSet[k]; W.chart.curves[k] = { label: 'I_B = ' + fI(iAt(curveSet[k], 5).IB), pts: [] }; }
        sim.UCE = 5 * u * u; const R = sim.real(); const cv = W.chart.curves[k]; if (u < 1) cv.pts.push([sim.UCE, R.IC]); W.chart.live = [sim.UCE, R.IC];
        W.info = `U_BE = <b>${sim.UBE.toFixed(2)} V</b> · U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_C = <b>${fI(R.IC)}</b>`;
      }
    });
    S.push({
      sec: 'D 从电子到曲线', title: '放大：基极晃一点，集电极晃很多',
      q: '这么平的线，怎么拿来放大信号？',
      body: '让 U_BE 在 0.64 V 附近<b>轻轻晃动 ±8 mV</b>（这就是要放大的小信号）。小坎跟着一高一低，出发的电子一多一少；I_B 和 I_C 一起晃，<b>I_C 的晃动幅度是 I_B 的 β 倍</b>（同一批电子按固定比例分，晃动也就按同一比例分）。示波器上把 i_B 乘以 β 画（实线），和 i_C（虚线）完全重合。<br>只要在集电极串一个电阻，这个大幅晃动的电流就变成大幅晃动的电压——这就是<b>共射放大电路</b>，第 4 章的内容。',
      one: '小 u_BE 变化 → 小 i_B 变化 → β 倍的 i_C 变化。', next: '回放：三极管是怎么一步步长出来的。',
      hard: '小信号下 Δi_C = g_m·Δu_BE，g_m = I_C/U_T；Δi_C = β·Δi_B，所以 r_be = β/g_m = βU_T/I_C。怎么来的：指数曲线 I_S·e^{u/U_T} 的斜率正好等于它自己除以 U_T，所以 g_m = I_C/U_T。',
      mis: '三极管自己产生了能量——放大的能量来自集电极电池 V_CC，三极管只是一个被 U_BE 控制的"阀门"。',
      why: ['真实信号（话筒、天线、传感器）往往只有几毫伏，推不动喇叭和表头。', '让 u_BE 的微小变化，变成 β 倍的集电极电流变化。', '日常：话筒前置放大、收音机、助听器里的第一级｜工业现场：传感器变送器的前级放大'],
      note: '示波器上只画了电流；要得到电压放大，还要在集电极串一个电阻（第 4 章）。±8 mV 很小，波形才仍是正弦；晃得太大，指数关系会让波形变形（失真）。',
      labels: LB.concat(['vbb', 'vcc', 'amB', 'amC']), cam: cams.chart,
      enter() { setup({ UBE: 0.64, UCE: 5, warm: 3, hero: true, view: { board: 0, chart: 1, chartMode: 'scope' } }); const R = sim.real(); W.chart.betaDraw = R.IC / R.IB; this.ts = 0; },
      tick(t) {
        sim.UBE = 0.64 + 0.008 * Math.sin(2 * Math.PI * t / 4);
        if (t - this.ts > 0.05) { this.ts = t; const R = sim.real(); W.chart.scope.push([t, R.IC, R.IB]); if (W.chart.scope.length > 300) W.chart.scope.shift(); }
        const R = sim.real(); W.info = `u_BE = <b>${(sim.UBE * 1000).toFixed(0)} mV</b> · i_B = ${fI(R.IB)} · i_C = <b>${fI(R.IC)}</b>`;
      }
    });

    /* ================= E 回放 ================= */
    S.push({
      sec: 'E 回放', title: '回放：三极管是怎么长出来的',
      q: '回头看：三极管是怎么一步步长出来的？',
      body: '<b>一个 PN 结</b>（正偏时电子注入 P 区，迟早掉坑）→ <b>背后再贴一块 N</b>（两个结，展板上一座小山）→ <b>两块电池</b>（小坎压低、悬崖加深）→ <b>基区做薄</b>（电子来不及掉坑就掉崖）→ <b>掉坑的少数 = I_B</b>（I_E = I_B + I_C，β = I_C/I_B）→ <b>U_BE 管出发人数</b>（指数）→ <b>悬崖管收走</b>（恒流；太浅就饱和）→ <b>画成曲线</b>（输出特性）。',
      one: '每一个新零件，都回答了上一步留下的一个问题。', next: '下一章：场效应管——用电压"吸"出一条电子通道。',
      labels: ['E', 'B', 'C', 'jE', 'jC', 'bump', 'cliff'], cam: cams.all,
      enter() { setup({ hasC: false, xJC: THICK, UBE: 0, UCE: 0, warm: 2, view: { cReveal: 0, circuit: false } }); this.s = 0; this.cam2 = false; },
      tick(t) {
        V.cReveal = seg(t, 0.5, 2);
        if (t > 2 && this.s === 0) { this.s = 1; sim.hasC = true; sim.fit(); V.circuit = true; }
        if (this.s >= 1 && t < 6) { sim.UBE = 0.65 * seg(t, 2.2, 3.5); sim.UCE = 0.65 * seg(t, 2.2, 3.5) + 4.35 * seg(t, 3.5, 5); }
        if (t > 6 && t < 9) { sim.xJC = THICK + (THIN - THICK) * seg(t, 6, 9); sim.fit(); }
        if (t > 9.2 && this.s === 1) { this.s = 2; W.autoHero = W.autoLaunch = true; W.pickHero(); }
        if (t > 13 && !this.cam2) { this.cam2 = true; ctx.goCam(cams.chart); }
        if (t > 13) { V.board = 1 - seg(t, 13, 14.5); V.chart = seg(t, 14, 15.5); if (this.s === 2) { this.s = 3; W.chart.ymax = iAt(curves()[3], 5).IC * 1.2; W.chart.curves = curves().map(u => ({ label: 'I_B = ' + fI(iAt(u, 5).IB), pts: Array.from({ length: 80 }, (_, i) => { const x = 5 * Math.pow(i / 79, 1.6); return [x, iAt(u, x).IC]; }) })); W.chartDirty = true; } }
      }
    });
    S.setup = setup; S.cams = cams; S.THIN = THIN; S.THICK = THICK; S.iAt = iAt;
    return S;
  };
})();
