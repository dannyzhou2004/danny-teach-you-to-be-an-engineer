/* 第 2 章 软核：弹珠滑道。phys = 对应硬核的步骤（从 0 数）。和硬核共用同一个三极管仿真。 */
(function () {
  window.StoryM2 = function (W, M, ctx, P) {
    const sim = W.sim, V = M.V, setup = P.setup, THIN = P.THIN, THICK = P.THICK, L = SimB.C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    const fI = I => W.fmtI(I);
    const cams = {
      slide: { target: [-0.8, -0.9, 1.0], r: 25.5, th: 0, ph: 0.42 },
      low: { target: [-0.8, -0.7, 1.2], r: 24.5, th: 0, ph: 0.26 },
      wide: { target: [-0.8, -1.2, 2.0], r: 27.5, th: 0, ph: 0.4 },
      cmp: { target: [-1.6, 0.8, -2.6], r: 32, th: 0, ph: 0.4 }
    };
    /* 先用硬核的方式设好仿真（同一个 sim），再设比喻场景 */
    function mset(o, mv) { setup(Object.assign({ warm: 2 }, o)); W.V.circuit = false; W.V.board = 0; M.defaults(); Object.assign(V, mv || {}); M.compare = 0; M.resetCounts(); ctx.label('bB', $t('窄桥：桥面有坑（基区 B）')); }
    /* 按真实比例的柱子用：这只管子在给定电压下的集电极（漏极）电流 */
    const icAt = (u, v) => { const a = sim.UBE, b = sim.UCE; sim.UBE = u; if (v != null) sim.UCE = v; const I = sim.real().IC; sim.UBE = a; sim.UCE = b; return I; };
    const S = [], wrap = (i, x) => Object.assign({}, P[i], { phys: [i] }, x || {});
    const BL = ['bE', 'bB', 'bC', 'bBump', 'bCliff', 'bJ1', 'bJ2', 'bHero'];

    /* ================= 0 总览 ================= */
    S.push(wrap(0));
    S.push({
      sec: '0 总览', title: '钻进去：里面是一条弹珠滑道', phys: [1],
      q: '它里面发生了什么？钻进去看看。',
      body: '推近三极管，外壳变透明。和上一章一样，里面想成一条<b>木板滑道</b>：<br>• 左边<b>发射台</b>（发射区 E）堆满<b>弹珠</b>（电子）<br>• 中间一段<b>窄桥</b>（基区 B），桥面上有些<b>坑</b>（空穴）<br>• 右边一道<b>悬崖</b>，崖下是<b>集电台</b>（集电区 C）<br>高度还是弹珠的能量。下面从上一章的二极管出发，一段一段拼出来。',
      one: '三极管里面 ≈ 发射台 → 窄桥 → 悬崖 → 集电台。', next: '先只看左半边：它和上一章的二极管一模一样。',
      mis: '三段台子差不多大，可以随便对调——其实三段很不一样：发射台弹珠最多，窄桥非常短，集电台最宽。',
      note: '滑道的形状，就是硬核里能量展板上的那条线。',
      labels: [], cam: cams.slide,
      enter() { mset({ UBE: 0.65, UCE: 5, warm: 2, hero: true }, { gate: true }); W.ov.show({ dive: true, endCam: cams.slide, onArrive: () => W.showStepLabels(['bE', 'bB', 'bC', 'bBump', 'bCliff']) }); }
    });

    /* ================= 1 从二极管出发 ================= */
    S.push({
      sec: '1 从二极管出发', title: '左半边就是上一章的二极管', phys: [2, 3],
      q: '先只看左半边：它和上一章的二极管一模一样。',
      body: '左边是弹珠多的<b>发射台</b>（N），右边是坑多的 <b>P 台</b>，中间一道坡，就是上一章的二极管。<br>用<b>千斤顶①</b>把 P 台往下放（正接，加 U_BE，基极对发射极的电压）：坡变成<b>小坎</b>，弹珠成群翻过去。<br>可 P 台到处是坑，弹珠走不远就<b>掉进坑</b>。养路工赶紧补一个新坑：<b>补了多少次，基极就流过多少电流</b>。',
      one: '翻过小坎的弹珠，在 P 台上迟早掉坑；养路工补坑 = 电流。', next: '要是在它们掉坑之前，有个地方把它们接走呢？',
      mis: '弹珠翻过坎就"通了"——二极管的电流其实取决于弹珠在 P 台上掉坑有多快。',
      note: '比喻不准的地方：养路工补坑，真实里是基极导线把多出来的电子抽走、把空穴补回来。',
      labels: ['bE', 'bBump', 'bJ1', 'bWorker', 'bHero', 'bMarble', 'bPit'], cam: cams.slide,
      enter() { mset({ hasC: false, xJC: L, UBE: 0, UCE: 0, warm: 2 }, { gate: true }); ctx.label('bB', $t('P 台：坑很多（之后叫基区）')); this.go = false; },
      tick(t) { sim.UBE = 0.65 * seg(t, 0.8, 3.5); if (t > 3.5 && !this.go) { this.go = true; M.resetCounts(); W.autoHero = W.autoLaunch = true; W.pickHero(); } }
    });
    S.push({
      sec: '1 从二极管出发', title: '在 P 台后面接一道悬崖', phys: [4],
      q: '要是在弹珠掉坑之前，有个地方把它们接走呢？',
      body: '在 P 台尽头接一段<b>往下的滑板</b>，再接一块<b>集电台</b>（又一块 N）。滑道变成：<b>发射台 → 小坎 → P 台 → 往下 → 集电台</b>。<br>集电台下面还有千斤顶②：往下放，那段坡就越陡、越深，变成一道<b>悬崖</b>。',
      one: '三极管 = 两个二极管背靠背：一道往上的坎，一道往下的崖。', next: '加上两个千斤顶，弹珠能跑到集电台吗？',
      why: ['翻过小坎的弹珠在 P 台上迟早掉坑，白白浪费。', '在它们掉坑之前，用一道往下的坡接走，送进另一条路。', '日常里：遥控车、收音机板子上三条腿的小黑豆子｜工厂里：PLC 晶体管输出、接近开关输出级里的三极管，里面都是这样"一道坎 + 一道崖"'],
      mis: '把两个二极管背靠背焊在一起就是三极管——不行，中间那段 P 台必须是同一块，而且要非常短。',
      note: '比喻不准的地方：真实的“坡”是第二个 PN 结处的电场，不是一块木板。',
      labels: BL, cam: cams.slide,
      enter() { mset({ hasC: false, xJC: THICK, UBE: 0, UCE: 0, warm: 2, view: { cReveal: 0 } }, {}); this.done = false; },
      tick(t) { W.V.cReveal = seg(t, 0.8, 3.2); if (t > 3.3 && !this.done) { this.done = true; sim.hasC = true; sim.fit(); sim.events.length = 0; Engine.audio.pop(); } }
    });
    S.push({
      sec: '1 从二极管出发', title: '两个千斤顶：小坎压低，悬崖加深', phys: [5],
      q: '加上两个千斤顶，弹珠能跑到集电台吗？',
      body: '千斤顶①往下放（U_BE ≈ 0.65 V）：小坎变矮，弹珠成群出发。<br>千斤顶②往下放（U_CE = 5 V，集电极对发射极的电压）：集电台降得很低，悬崖又高又陡。<br>可这座桥<b>很长</b>（基区很厚），大部分弹珠没走到崖边就<b>掉坑</b>了，只有少数掉下悬崖。看计数牌：<b>掉坑的比掉崖的还多</b>。',
      one: '桥太长，弹珠大多在半路掉坑，集电台收不到多少。', next: '如果把桥做得很短呢？',
      why: ['光搭好滑道、千斤顶不动，弹珠翻不过左边那道坎。', '千斤顶①让弹珠出发，千斤顶②把悬崖挖深好接弹珠。', '日常里：收音机、助听器里的三极管通电后｜工厂里：接近开关、光电传感器输出级里的三极管通电后，都先把两个"千斤顶"摆到这样的位置'],
      mis: '两个千斤顶都放下，三极管就能放大了——桥太长时，弹珠大多掉坑，掉崖的比掉坑的少，什么也放大不了。',
      note: '比喻不准的地方：“长桥”只是为了对比，真实三极管的基区都做得很薄。',
      labels: BL.concat(['bWorker']), cam: cams.slide,
      enter() { mset({ xJC: THICK, UBE: 0, UCE: 0, warm: 2 }, { gate: true }); this.go = false; },
      tick(t) { sim.UBE = 0.65 * seg(t, 0.8, 3); sim.UCE = 0.65 * seg(t, 0.8, 3) + 4.35 * seg(t, 3, 5); if (t > 5 && !this.go) { this.go = true; M.resetCounts(); W.autoHero = W.autoLaunch = true; W.pickHero(); } }
    });

    /* ================= 2 窄桥 ================= */
    S.push({
      sec: '2 窄桥', title: '把桥缩短：弹珠来不及掉坑就掉下悬崖', phys: [6],
      q: '如果把桥做得很短呢？',
      body: '把桥缩得<b>很短</b>（真实的基区不到 1 微米）。弹珠翻过小坎，<b>还没碰上坑</b>就到了崖边，一头栽下去，落在集电台上，再也爬不回来。<br>为什么短桥管用？弹珠在桥上乱滚，待得越久越容易碰上坑；桥一短，没滚几下就到崖边了。<br>现在计数牌上，<b>掉崖的远远多于掉坑的</b>。',
      one: '桥短，弹珠几乎全部掉下悬崖。', next: '那还会掉坑的那一小部分，有什么用？',
      why: ['桥太长，弹珠大多半路掉坑，集电台收不到多少。', '桥缩短后，弹珠来不及掉坑就到崖边，几乎全被集电台接走。', '日常里：收音机、助听器里的三极管｜工厂里：PLC 晶体管输出里的三极管，"桥"都比头发丝细上百倍，要用很精密的工艺才做得出来'],
      note: '比喻不准的地方：真实电子是乱走（扩散）到集电结边上，被那里的电场拉过去；“悬崖”其实是电场。',
      mis: '悬崖那边是“反着接”的，所以弹珠过不去——反接只挡往上爬的弹珠；从桥上来的弹珠是往下掉，崖越深掉得越干脆。',
      labels: BL.concat(['bWorker']), cam: cams.slide,
      enter() { mset({ xJC: THICK, UBE: 0.65, UCE: 5, warm: 3 }, {}); this.done = false; },
      tick(t) {
        if (t > 1 && t < 5) { sim.xJC = THICK + (THIN - THICK) * seg(t, 1, 5); sim.fit(); }
        if (t >= 5 && !this.done) { this.done = true; sim.xJC = THIN; sim.fit(); M.resetCounts(); V.gate = true; W.autoHero = W.autoLaunch = true; W.pickHero(); }
      }
    });
    S.push({
      sec: '2 窄桥', title: '养路工补坑 = 基极电流，β 由此而来', phys: [7],
      q: '那还会掉坑的那一小部分，有什么用？',
      body: '还是有少数弹珠在桥上<b>掉进坑</b>。每掉一个，养路工补一个新坑，这就是<b>基极电流 I_B</b>。<br>出发的弹珠，要么掉崖（I_C），要么掉坑（I_B）：出发的总数 I_E 就是这两样加起来。<br>桥有多短，决定“掉崖 : 掉坑”的比值，这个比值就是<b>电流放大系数 β</b>。每颗弹珠过桥掉坑的机会都一样，所以它大致固定。',
      why: ['还剩一小股掉坑的弹珠，要说清出发、掉崖、掉坑三者的关系。', '知道了“掉崖 : 掉坑”，看养路工补了几个坑，就知道掉崖的有多少。', '日常里：收音机、助听器里的三极管，说明书上印的"放大倍数"就是这个比值｜工厂里：PLC 晶体管输出驱动小继电器线圈时，要按这个比值算基极该给多大电流'],
      one: 'β = 掉崖的 : 掉坑的，由桥的长短决定。', next: '那谁能控制有多少弹珠出发？',
      mis: '养路工补坑“产生”了大电流——他不产生弹珠，弹珠都是从发射台出发的；他只是个“计数员”。',
      note: '演示管的 β 约 15（为了让掉坑看得见），真实的一般是 100–300。快进 3 倍。',
      labels: BL.concat(['bWorker', 'bBelt']), cam: cams.wide,
      enter() { mset({ UBE: 0.65, UCE: 5, warm: 3, speed: 3, hero: true }, { gate: true, belt: true }); W.V.circuit = true; },
      tick() { const d = k => sim.stats[k] - M.cnt0[k], R = sim.real(); W.info = $t`数个数：出发 <b>${d('IE')}</b> · 掉崖 <b>${d('IC')}</b> · 掉坑 <b>${d('rec')}</b>${d('rec') ? $t`，比值 ≈ <b>${(d('IC') / d('rec')).toFixed(1)}</b>` : ''}<br>真实读数：I_E ${fI(R.IE)} = I_C ${fI(R.IC)} + I_B ${fI(R.IB)}，β = <b>${(R.IC / R.IB).toFixed(0)}</b>`; }
    });

    /* ================= 3 谁控制谁 ================= */
    S.push({
      sec: '3 谁控制谁', title: '千斤顶①管出发人数（指数）', phys: [8],
      q: '那谁能控制有多少弹珠出发？',
      body: '出发多少，只看<b>小坎有多高</b>，也就是千斤顶① U_BE。和上一章一样，坎每矮一点，翻过去的弹珠就<b>成倍</b>增加。<br>掉崖的和掉坑的是同一批弹珠按固定比例分的，所以它们<b>一起</b>成倍增加，比值 β 几乎不变。',
      one: '千斤顶① 管出发人数；桥的长短管分配比例。', next: '那千斤顶②呢？悬崖更深会怎样？',
      hard: 'i_C ≈ I_S·e^{u_BE/U_T}，i_B = i_C/β。',
      why: ['β 只管弹珠怎么分，还缺一个东西决定一共出发多少。', '千斤顶①动一点点，出发的弹珠就成倍变化，这是控制三极管的“把手”。', '日常里：收音机、话筒放大器里要放大的声音信号，轻轻推这个千斤顶①｜工厂里：传感器变送器前级放大里的微弱信号，也是用来轻轻推它的'],
      mis: '是养路工补坑多了（I_B 大了）才让弹珠出发——其实是千斤顶①压低了小坎，I_B 只是跟着一起变。',
      note: '比喻不准的地方：真实里千斤顶①每压低 60 mV，出发人数就多 10 倍；画面里没这么陡。',
      labels: BL.concat(['bWorker']), cam: cams.slide,
      enter() { mset({ UBE: 0.55, UCE: 5, warm: 3, speed: 2, hero: true }, { gate: true }); this.k = -1; this.st = [0.55, 0.6, 0.65, 0.7]; this.rows = []; },
      side() { return { title: $t('真实 I_C 的柱子（从 0 画起）'), max: icAt(0.7, 5), items: this.rows.filter(x => x && x.R).map(x => ({ label: x.V.toFixed(2) + ' V', v: x.R.IC, text: W.fmtI(x.R.IC) })) }; },
      tick(t) {
        const k = Math.min(3, Math.floor(t / 12));
        if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE, c0: sim.stats.IE, t0: t }; }
        const r = this.rows[k]; r.rate = Math.max(0, (sim.stats.IE - r.c0) / Math.max(1, t - r.t0)); r.R = sim.real();
        W.info = $t`<table class="stair"><tr><th>千斤顶① U_BE</th><th>画面：每秒出发</th><th>真实 I_B</th><th>真实 I_C</th><th>β</th></tr>${this.rows.map(x => `<tr><td>${x.V.toFixed(2)} V</td><td>${x.rate.toFixed(1)}</td><td>${fI(x.R.IB)}</td><td>${fI(x.R.IC)}</td><td>${(x.R.IC / x.R.IB).toFixed(0)}</td></tr>`).join('')}</table>`;
      }
    });
    S.push({
      sec: '3 谁控制谁', title: '千斤顶②再往下放，掉崖的人数也不变（恒流）', g: { q: '千斤顶①不动，把千斤顶②再往下放，悬崖更深。每秒掉崖的弹珠会怎样？', o: [$t('几乎不变', 'story-m2'), '变多：悬崖越深掉得越多', '变少'], a: 0, why: '每秒出发多少弹珠，只看千斤顶①把小坎压多低；悬崖再深，只是让它们掉得更狠，人数不变。这就是“恒流”。' }, phys: [9],
      q: '那千斤顶②呢？悬崖更深会怎样？',
      body: '千斤顶①不动，把千斤顶②往下放（U_CE 从 1 V 加到 5 V）：悬崖越来越深，可掉下去的弹珠数<b>几乎不变</b>。<br>弹珠走到崖边就一定会掉，悬崖再深也不会让更多弹珠出发。<br>所以这时集电极像一个<b>恒流源</b>：I_C 只看千斤顶①。这叫<b>放大区</b>。',
      one: '放大区：I_C 只看小坎（U_BE），不看悬崖多深（U_CE）。', next: '如果千斤顶②抬得太高，悬崖没了呢？',
      why: ['上一步只讲千斤顶①管出发，还不知道千斤顶②管不管用。', '悬崖深浅不影响流量，掉崖的人数只听千斤顶①的。', '日常里：有些 LED 灯用三极管稳住电流，电池电压慢慢掉，亮度也不太变｜工厂里：4–20 mA 变送器的电流输出级，负载变了电流也不变'],
      mis: '千斤顶②放得越低，弹珠被"吸"下去得越多——弹珠只要到了崖边就会掉，悬崖再深也不会让更多弹珠出发。',
      note: '比喻不准的地方：真实里悬崖加深会让桥稍微变短，I_C 略微增加（厄利效应）。',
      labels: BL, cam: cams.slide,
      enter() { mset({ UBE: 0.65, UCE: 1, warm: 3, hero: true }, { gate: true }); },
      tick(t) { sim.UCE = 1 + 4 * seg(t, 1, 9); const R = sim.real(); W.info = $t`千斤顶② U_CE = <b>${sim.UCE.toFixed(2)} V</b> · 真实 I_C = <b>${fI(R.IC)}</b>`; }
    });
    S.push({
      sec: '3 谁控制谁', title: '集电台抬得太高：弹珠又滚回来（饱和）', phys: [10],
      q: '如果千斤顶②抬得太高，悬崖没了呢？',
      body: '把千斤顶②往上抬（U_CE 降到 0.2 V 以下）：集电台抬到<b>快和桥一样高</b>，悬崖变成<b>浅坡</b>，集电台上的弹珠也能<b>滚回桥上</b>。<br>两股弹珠对冲，掉崖的净数变少。这叫<b>饱和区</b>，三极管像一个<b>闭合的开关</b>。',
      one: '饱和：悬崖没了，弹珠来回滚，I_C 不再受 I_B 控制。', next: '反过来，千斤顶①抬得太高呢？',
      why: ['恒流要靠一道够深的悬崖；千斤顶②抬太高，悬崖就没了。', '这时集电台和发射台几乎一样高，三极管像一个“闭合的开关”。', '日常里：遥控车里芯片说"开"，三极管就进入饱和，电机全速转｜工厂里：PLC 晶体管输出驱动小继电器线圈、报警指示灯时，导通状态就是饱和'],
      mis: '"饱和"是弹珠太多、滑道装满了——其实是悬崖没了（U_CE 太小），弹珠来回滚，掉崖的净数上不去。',
      note: '比喻不准的地方：真实饱和时，C 和 E 之间还剩 0.1–0.3 V。',
      labels: BL, cam: cams.low,
      enter() { mset({ UBE: 0.66, UCE: 3, warm: 3, hero: true }, { gate: true }); },
      tick(t) { sim.UCE = 3 - 2.92 * seg(t, 1, 7); const R = sim.real(); W.info = `U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_C = <b>${fI(R.IC)}</b> · β·I_B = ${fI(R.IB * sim.beta())}`; }
    });
    S.push({
      sec: '3 谁控制谁', title: '小坎太高：没有弹珠出发（截止）', phys: [11],
      q: '反过来，千斤顶①抬得太高呢？',
      body: '把千斤顶①往上抬（U_BE 降到 0.3 V 以下）：小坎变回高坡，<b>几乎没有弹珠翻得过去</b>。<br>没人出发，就没人掉坑、也没人掉崖：<b>I_B 和 I_C 都约等于 0</b>。三极管像一个<b>断开的开关</b>，这叫<b>截止区</b>。',
      one: '截止：小坎太高，三路电流都≈0。', next: '自己动手：回到开头那张电路图。',
      why: ['开关有“闭合”也得有“断开”：千斤顶①抬太高会怎样？', '没有弹珠出发，三路都没流量，三极管像一个“断开的开关”。', '日常里：遥控车里芯片说"停"，三极管就截止，电机停转、灯灭｜工厂里：PLC 晶体管输出关断时，小继电器线圈断电、指示灯熄灭'],
      mis: '千斤顶①只要放下一点（U_BE 大于 0），弹珠就成群出发——要压到约 0.6 V 才明显有弹珠翻过去，0.3 V 时几乎没有。',
      note: '比喻不准的地方：“没人出发”不是绝对的，真实三极管截止时还有一点点漏电流。',
      labels: BL, cam: cams.slide,
      enter() { mset({ UBE: 0.65, UCE: 5, warm: 3, hero: true }, { gate: true }); },
      tick(t) { sim.UBE = 0.65 - 0.4 * seg(t, 1, 5); const R = sim.real(); W.info = `U_BE = <b>${sim.UBE.toFixed(2)} V</b> · I_B = <b>${fI(R.IB)}</b> · I_C = <b>${fI(R.IC)}</b>`; }
    });
    S.push({
      sec: '3 谁控制谁', title: '自己玩：开头那张电路图', play: 'M', phys: [12],
      q: '亲手试试：回到开头那张电路图，自己拧电源。',
      body: '电路和开头那张图一样：<b>V_BB</b> 经开关和 R_B 接基极，<b>V_CC</b> 经<b>灯泡</b>接集电极。你拧外部电源，两个千斤顶会自己升降。<br>试试：① 开关断开：没人出发，灯灭。② 慢慢加大 V_BB：小坎变矮，灯越来越亮。③ V_BB 继续加：悬崖消失，灯不再变亮（饱和）。④ 把桥换成长的：掉崖的比掉坑的还少，灯几乎不亮。',
      one: '外部电源和电阻决定两个千斤顶的位置；三极管自己落到放大、饱和或截止。', next: '轻轻晃千斤顶①，会怎样？',
      hard: 'V_BB = I_B·R_B + U_BE；V_CC = I_C·R_C + U_CE。',
      note: '演示管 β ≈ 16；灯泡按 2 kΩ 计算。',
      labels: BL.concat(['bWorker', 'bBelt', 'bLamp']), cam: cams.wide,
      enter() { mset({ UBE: 0.65, UCE: 4, warm: 2, hero: true, view: { full: true } }, { gate: true, belt: true, lamp: true }); W.V.circuit = true; Object.assign(W.circ, { VBB: 2, RB: 22e3, VCC: 6, RC: 2e3, sw: true }); W.solve(); },
      tick() { W.solve(); const R = sim.real(), st = R.IC < 1e-6 ? $t('截止（灯灭）') : sim.UBC() > 0 ? $t('饱和（灯最亮）') : $t('放大', 'story-m2'); W.info = $t`U_BE = <b>${sim.UBE.toFixed(3)} V</b> · U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_B = ${fI(R.IB)} · I_C = ${fI(R.IC)}<br>状态：<b>${st}</b>`; },
      knobs: [
        { type: 'chips', label: '开关 S', opts: [['on', '闭合'], ['off', '断开']], cur: () => W.circ.sw ? 'on' : 'off', on: v => { W.circ.sw = v === 'on'; } },
        { k: 'VBB', label: 'V_BB', min: 0, max: 5, step: 0.05, get: () => W.circ.VBB, set: v => W.circ.VBB = v, fmt: v => v.toFixed(2) + ' V' },
        { k: 'RB', label: 'R_B', min: 5, max: 200, step: 1, get: () => W.circ.RB / 1e3, set: v => W.circ.RB = v * 1e3, fmt: v => v.toFixed(0) + ' kΩ' },
        { k: 'VCC', label: 'V_CC', min: 0, max: 12, step: 0.1, get: () => W.circ.VCC, set: v => W.circ.VCC = v, fmt: v => v.toFixed(1) + ' V' },
        { type: 'chips', label: '桥', opts: [['thin', '短'], ['thick', '长']], cur: () => sim.xJC < 0 ? 'thin' : 'thick', on: v => { sim.xJC = v === 'thin' ? THIN : THICK; sim.fit(); W.hero = null; } },
        { k: 'speed', label: '播放速度', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= 4 放大与对照 ================= */
    S.push({
      sec: '4 放大与对照', title: '轻轻晃千斤顶①，灯泡大幅闪', phys: [13, 14],
      q: '轻轻晃千斤顶①，会怎样？这有什么用？',
      body: '让千斤顶①<b>轻轻上下晃</b>（U_BE 只晃 ±8 mV，这就是要放大的小信号）。小坎一高一低，出发的弹珠一多一少，掉崖的也跟着一多一少，灯泡明显地一亮一暗。<br>能量来自<b>千斤顶②那一路的大电池 V_CC</b>。三极管只是被千斤顶①控制的<b>阀门</b>，就像轻轻转动<b>水龙头</b>手柄，就能控制一大股水流。这就是<b>放大</b>。',
      one: '小信号晃小坎 → 出发人数晃 → 集电极电流 β 倍地晃。', next: '最后：和真实晶体对照。',
      mis: '三极管自己产生了能量——能量来自 V_CC，三极管只是阀门。',
      why: ['话筒、天线送来的信号太弱，只能轻轻晃千斤顶①，推不动喇叭。', '千斤顶①晃一点，掉崖的弹珠流就大幅晃：小晃动变成大晃动。', '日常里：收音机、助听器、话筒放大器，把微弱的声音变大｜工厂里：传感器变送器的前级放大，把微弱的传感器信号变大'],
      note: '比喻不准的地方：晃得太大，流量就不再按比例跟着晃，声音会变形（失真）。',
      labels: BL.concat(['bLamp']), cam: cams.wide,
      enter() { mset({ UBE: 0.64, UCE: 5, warm: 3, hero: true }, { gate: true, lamp: true }); Object.assign(W.circ, { RC: 2e3 }); },
      side() { const I = sim.real().IC, hi = icAt(0.64 + 0.008, 5), lo = icAt(0.64 - 0.008, 5); return { title: $t('灯泡亮度（= I_C，从 0 画起）'), max: hi * 1.08, items: [{ label: $t('现在') + ' ' + W.fmtI(I), v: I, text: '' }], lines: [{ v: hi, label: $t('最亮') + ' ' + W.fmtI(hi) }, { v: lo, label: $t('最暗') + ' ' + W.fmtI(lo), below: true }] }; },
      tick(t) { sim.UBE = 0.64 + 0.008 * Math.sin(2 * Math.PI * t / 4); const R = sim.real(); W.info = `u_BE = <b>${(sim.UBE * 1000).toFixed(0)} mV</b> · i_B = ${fI(R.IB)} · i_C = <b>${fI(R.IC)}</b>`; }
    });
    S.push({
      sec: '4 放大与对照', title: '对照：滑道背后，就是真实的晶体', phys: [15],
      q: '弹珠滑道和真实的三极管到底怎么对应？',
      body: '<b>前面</b>是硬核里的真实晶体，<b>后面</b>是弹珠滑道，两边跑的是<b>同一批</b>电子，虚线连着同一个小蓝。<br>对照表：<b>弹珠 = 电子</b>，<b>坑 = 空穴</b>，<b>发射台 = 发射区</b>，<b>窄桥 = 基区</b>，<b>小坎 = 发射结</b>，<b>悬崖 = 集电结</b>，<b>千斤顶① = U_BE</b>，<b>千斤顶② = U_CE</b>，<b>养路工补坑 = I_B</b>，<b>掉崖 : 掉坑 = β</b>。<br>想看“为什么”，切到顶栏的<b>硬核</b>。',
      one: '软核和硬核是同一个模型的两种画法。', next: '下一章：场效应管。',
      mis: '弹珠滑道和真实晶体是两套不同的说法，结论可能不一样——两边跑的是同一批电子、同一个仿真，只是画法不同。',
      note: '比喻不准的地方：滑道把坑画成不动的，真实的空穴也会移动。',
      labels: ['bHero', 'E', 'B', 'C', 'hero', 'bB', 'bBump', 'bCliff'], cam: cams.cmp,
      enter() { mset({ UBE: 0.65, UCE: 5, warm: 3, hero: true }, { gate: false, worker: false }); },
      tick(t) { M.compare = seg(t, 0.5, 3); }
    });
    return S;
  };
})();
