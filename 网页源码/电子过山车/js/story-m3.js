/* 第 3 章 软核：MOS 管 = 源区台、漏区台中间一座高台；高台下面一块电磁铁（= 栅压，隔着空隙，不接触）。
   和硬核共用同一个仿真；phys = 对应硬核的步骤（从 0 数）。 */
(function () {
  window.StoryM3 = function (W, M, ctx, P) {
    const sim = W.sim, V = M.V, setup = P.setup;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    const fI = I => W.fmtI(I);
    const cams = {
      slide: { target: [-0.8, -0.9, 1.0], r: 25.5, th: 0, ph: 0.42 },
      low: { target: [-0.8, -0.6, 1.2], r: 24.5, th: 0, ph: 0.26 },
      wide: { target: [-0.8, -1.2, 2.0], r: 27.5, th: 0, ph: 0.4 },
      cmp: { target: [-1.6, 0.8, -2.6], r: 32, th: 0, ph: 0.4 }
    };
    function mset(o, mv) { setup(Object.assign({ warm: 2 }, o)); W.V.circuit = !!(mv && mv.belt); W.V.board = 0; M.defaults(); Object.assign(V, { worker: false }, mv || {}); M.compare = 0; M.resetCounts(); }
    /* 按真实比例的柱子用：这只管子在给定电压下的集电极（漏极）电流 */
    const icAt = (u, v) => { const a = sim.UBE, b = sim.UCE; sim.UBE = u; if (v != null) sim.UCE = v; const I = sim.real().IC; sim.UBE = a; sim.UCE = b; return I; };
    const S = [], wrap = (i, x) => Object.assign({}, P[i], { phys: [i] }, x || {});
    const BL = ['bE', 'bB', 'bC', 'bBump', 'bCliff', 'bJ1', 'bJ2', 'bHero'];
    const chanN = () => sim.e.filter(c => !c.dying && c.x > sim.xJE && c.x < sim.xJC).length;

    S.push(wrap(0));
    S.push({
      sec: '0 总览', title: '钻进去：两座台子中间夹一座高台', phys: [1],
      q: '它凭什么不要电流就能控制？钻进去看看。',
      body: '推近 MOS 管，外壳变透明，里面还是一张弹珠台：<br>• 左边<b>源区台 S</b>、右边<b>漏区台 D</b>，堆满<b>弹珠</b>（电子）<br>• 中间一座长长的<b>高台</b>（P 区），弹珠爬不上去<br>• 高台下面一块<b>电磁铁</b>（栅极），和台子<b>隔着一道空隙</b>，不碰台子',
      one: 'MOS 管里面 ≈ 两座弹珠台夹一座高台，高台下面有一块不接触的电磁铁。', next: '先不通电：漏区台放低一些，弹珠能过去吗？',
      mis: '电磁铁贴着高台，把弹珠送进去——它和台子隔着空隙，一颗弹珠也送不过去。',
      note: '和三极管比：这里没有“养路工”那根线，控制全靠隔空的电磁铁。',
      labels: [], cam: cams.slide,
      enter() { mset({ UGS: 0, UDS: 0, warm: 2 }, {}); W.ov.show({ dive: true, endCam: cams.slide, onArrive: () => W.showStepLabels(['bE', 'bB', 'bC', 'bJ1']) }); }
    });
    S.push({
      sec: '1 高台和电磁铁', title: '中间一座高台：漏区放低也过不去', phys: [2],
      q: '先不通电：漏区台放低一些，弹珠能过去吗？',
      body: '用千斤顶把<b>漏区台放低</b>（加 U_DS = 3 V，漏极对源极的电压）。可中间隔着一座<b>高台</b>，源区的弹珠爬不上去，传送带不动，<b>I_D ≈ 0</b>。<br>漏区台放低，只是让高台<b>右边</b>那道坡变成悬崖；<b>左边</b>、弹珠要爬的那道坡一点没变，像上一章二极管里的坡，挡得死死的。',
      one: '中间的高台挡住了弹珠：没有栅压，MOS 管不通。', next: '高台下面那块电磁铁通上电会怎样？',
      mis: '漏区台放得够低，弹珠总能冲过去——漏区台再低，源区那边的坡还是一样高，电流还是约等于 0。',
      note: '比喻不准的地方：真实的“高台”是 P 型硅，上面有很多坑，这里没画。',
      labels: ['bE', 'bB', 'bC', 'bBump', 'bJ2'], cam: cams.slide,
      enter() { mset({ UGS: 0, UDS: 0, warm: 2 }, { jacks: true }); },
      tick(t) { sim.UCE = 3 * seg(t, 1, 4); W.info = $t`千斤顶 U_DS = <b>${sim.UCE.toFixed(2)} V</b> · 真实 I_D = <b>${fI(sim.real().IC)}</b>`; }
    });
    S.push({
      sec: '1 高台和电磁铁', title: '通电：电磁铁把高台吸下去，弹珠流进来铺成一条河', phys: [3, 4],
      q: '高台下面那块电磁铁通上电会怎样？',
      body: '给电磁铁通电（加 <b>U_GS</b>，栅极对源极的电压），电压越大吸力越强。高台被<b>隔空吸下去</b>，和源区台差不多平。<br>源区的弹珠滚上高台，铺成薄薄一层，把源区和漏区连起来，这条“弹珠河”就是<b>导电沟道</b>。<br>电磁铁<b>从头到尾不碰台子</b>，没有弹珠流进去：<b>栅极没有电流</b>。',
      one: '电磁铁（栅压）隔空把高台吸下去，弹珠流进来铺成沟道；栅极没有电流。', next: '电磁铁要多强，高台才会沉下去？',
      mis: '河里的弹珠是电磁铁放出来的——一颗也不是，它们全从源区台（和漏区台）流过来。',
      why: ['高台挡路，要把它压下去，又不想像三极管那样派养路工往里补。', '电磁铁隔空把高台吸下去，弹珠铺成一条河，源区和漏区就通了。', '日常里：手机、电脑芯片里几十亿个"隔空开关"，几乎不费电｜工厂里：开关电源模块里的主开关管、低压伺服驱动板 H 桥里的管子，也是这样被电压"隔空"打开'],
      note: '比喻不准的地方：真实里栅极靠电场把电子吸到氧化层下面，“高台下沉”是把电子能量画成了高度。',
      labels: BL, cam: cams.slide,
      enter() { mset({ UGS: 0, UDS: 0, warm: 2, speed: 2 }, {}); },
      tick(t) { sim.UBE = 2.5 * seg(t, 1, 7); W.info = $t`电磁铁 U_GS = <b>${sim.UBE.toFixed(2)} V</b> · 河里的弹珠 <b>${chanN()}</b> 颗 · 栅极电流 <b>0</b>`; }
    });
    S.push({
      sec: '1 高台和电磁铁', title: '吸力不够，高台不下沉（阈值电压）', phys: [5],
      q: '电磁铁要多强，高台才会沉下去？',
      body: '电磁铁一级一级加电。吸力小时，高台几乎不动，河里没有弹珠，I_D ≈ 0（<b>夹断区</b>）。<br>超过某个电压，高台突然沉下去，河一下子形成。这个电压叫<b>开启电压 U_th</b>（这只约 1 V）。<br>有门槛，是因为吸力先得把高台压到和源区台一样平，这部分力气“白花”了；剩下的才用来铺河。',
      one: 'U_GS < U_th：高台不沉，没有河；超过 U_th：河形成。', next: '河形成了，漏区台再放低会怎样？',
      why: ['电磁铁的电压慢慢加，河并不是一开始就出现。', '低于 U_th 是“关”，高于 U_th 是“开”，一看就知道开关状态。', '日常里：手机里 3 V 左右的小电压能不能把 MOS 管打开｜工厂里：选低压伺服驱动板、负载开关里的 MOS 管时，要看这个门槛，控制信号的电压够不够把它打开'],
      mis: '电磁铁一通电，高台就开始沉、河就有了——吸力不够时高台几乎不动，过了 U_th 才形成河。',
      note: '比喻不准的地方：“突然沉下去”是简化，真实电流在 U_th 附近是连续变大的。',
      labels: BL, cam: cams.slide,
      enter() { mset({ UGS: 0.6, UDS: 1, warm: 2, speed: 2, hero: true }, {}); this.st = [0.6, 0.9, 1.2, 1.5, 2.0]; this.k = -1; this.rows = []; },
      side() { return { title: $t('真实 I_D 的柱子（从 0 画起）'), max: icAt(2, 1), items: this.rows.filter(x => x && x.I != null).map(x => ({ label: x.V.toFixed(1) + ' V', v: x.I, text: W.fmtI(x.I) })) }; },
      tick(t) {
        const k = Math.min(4, Math.floor(t / 8)); if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE }; }
        const r = this.rows[k]; r.n = chanN(); r.I = sim.real().IC;
        W.info = $t`<table class="stair"><tr><th>电磁铁 U_GS</th><th>画面：河里的弹珠</th><th>真实 I_D</th></tr>${this.rows.map(x => `<tr><td>${x.V.toFixed(1)} V</td><td>${x.n}</td><td>${fI(x.I)}</td></tr>`).join('')}</table>`;
      }
    });
    S.push({
      sec: '2 河与瀑布', title: '漏区台放低一点：河水流起来', phys: [6],
      q: '河形成了，漏区台再放低会怎样？',
      body: '电磁铁保持 2 V。把漏区台<b>稍稍放低</b>（U_DS 从 0 加到 0.3 V）：河面变成<b>平缓的斜坡</b>，弹珠顺坡往漏区流，传送带开始转。<br>放得越低，坡越斜，流得越快：<b>I_D 随 U_DS 差不多成正比地增大</b>，河像一段电阻（<b>可变电阻区</b>）。',
      one: '漏区放低一点：河面变斜，流量跟着 U_DS 一起增大。', next: '漏区台再放低呢？',
      why: ['河铺好了，还不知道漏区台放低以后弹珠怎么流。', '漏区放低一点时，河像一段水管，电磁铁越强，水管越粗。', '日常里：手机快充的开关管"打开"时几乎不挡电流、不发烫｜工厂里：电池管理（BMS）里的保护开关、负载开关导通时也是这样'],
      mis: '河像一根粗细固定的水管——其实电磁铁越强，河越深，阻力越小。',
      note: '比喻不准的地方：这里把整条河当成一样深；其实漏区台一放低，靠漏区那头的河就开始变浅。',
      labels: BL.concat(['bBelt']), cam: cams.wide,
      enter() { mset({ UGS: 2, UDS: 0, warm: 2, hero: true }, { belt: true, gate: true }); },
      tick(t) { sim.UCE = 0.3 * seg(t, 1, 8); W.info = `U_DS = <b>${sim.UCE.toFixed(3)} V</b> · I_D = <b>${fI(sim.real().IC)}</b>`; }
    });
    S.push({
      sec: '2 河与瀑布', title: '再放低：河尾变成瀑布，流量不再变', g: { q: '电磁铁不动，把漏区台一直往下放。河的流量会怎样？', o: ['先变大，后来几乎不变', '一直按比例变大', '放到某处河就断了，一颗都不流'], a: 0, why: '河尾一旦变成瀑布，流量就只看上游河道送来多少（电磁铁吸得多深），下游再低也只是瀑布更高。河没断，只是流量不再变了。' }, phys: [7],
      q: '漏区台再放低呢？',
      body: '继续把漏区台往下放（U_DS 加到 3 V）。靠近漏区那头的河越来越<b>浅</b>，放到一定程度，河尾变成一道<b>瀑布</b>（<b>预夹断</b>）。<br>再往下放，瀑布只是更高，<b>上游流来的水量不变</b>，I_D 几乎不再增加，这叫<b>恒流区</b>。就像水库开闸，下游瀑布再高，流量也由闸口决定。',
      one: '预夹断后，漏区再低也只是瀑布更高，流量不变。', next: '那流量由谁决定？',
      mis: '"夹断"就是河断了、没有电流了——弹珠照样冲下瀑布，电流还在，只是不再增加。',
      why: ['河面斜着时，流量跟着漏区台变；再放低会怎样？', '河尾一成瀑布，流量只听电磁铁的，不管漏区台多低，这是放大的前提。', '日常里：音箱、耳机里做放大用的 MOS 管｜工厂里：测量仪器（示波器、数据采集卡）输入放大里的 MOS 管，都让它待在"有瀑布"的状态'],
      note: '比喻不准的地方：很多教材把这个区叫“饱和区”，和三极管的饱和区意思正好相反。',
      labels: BL.concat(['bBelt']), cam: cams.wide,
      enter() { mset({ UGS: 2, UDS: 0.3, warm: 2, hero: true }, { belt: true, gate: true }); },
      tick(t) { sim.UCE = 0.3 + 2.7 * seg(t, 1, 9); const pin = sim.UCE >= sim.Vov(); W.info = `U_DS = <b>${sim.UCE.toFixed(2)} V</b> · I_D = <b>${fI(sim.real().IC)}</b> · <b>${pin ? $t('河尾成了瀑布：恒流区') : $t('还是一条斜河：可变电阻区')}</b>`; }
    });
    S.push({
      sec: '2 河与瀑布', title: '电磁铁越强，河越深，流量越大', phys: [8],
      q: '那流量由谁决定？',
      body: '漏区台放得很低（恒流区），电磁铁一级一级加电。吸力越强，高台沉得越深，河越深、弹珠越多，流量越大。<br>流量涨得比电压快：大约是“超出开启电压那部分”的平方。<br>所以：<b>电磁铁（栅压）管流量，漏区放多低几乎无所谓</b>。',
      one: '恒流区的电流由电磁铁（U_GS）决定。', next: '自己动手：回到开头那张电路图。',
      why: ['瀑布以后流量不再看漏区台，那到底由谁定、按什么规律？', '知道电磁铁的电压，就能知道流量；想要多大流量，也能反推电压。', '日常里：设计耳机放大器里的 MOS 管｜工厂里：设计测量仪器输入放大里的 MOS 管时，工程师都用这个平方关系来定电磁铁"开多大"'],
      mis: '漏区台放得越低，流量越大——到了有瀑布的时候，漏区再低也只是瀑布更高，流量只看电磁铁。',
      note: '比喻不准的地方：平方关系在画面里看不太出来，看表格里的数。',
      labels: BL.concat(['bBelt']), cam: cams.wide,
      enter() { mset({ UGS: 1.5, UDS: 3, warm: 2, speed: 2, hero: true }, { belt: true, gate: true }); this.st = [1.5, 2.0, 2.5]; this.k = -1; this.rows = []; },
      side() { return { title: $t('真实 I_D 的柱子（从 0 画起）'), max: icAt(2.5, 3), items: this.rows.filter(x => x && x.I != null).map(x => ({ label: x.V.toFixed(1) + ' V', v: x.I, text: W.fmtI(x.I) })) }; },
      tick(t) {
        const k = Math.min(2, Math.floor(t / 10)); if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE }; }
        const r = this.rows[k]; r.I = sim.real().IC;
        W.info = $t`<table class="stair"><tr><th>电磁铁 U_GS</th><th>真实 I_D</th></tr>${this.rows.map(x => `<tr><td>${x.V.toFixed(1)} V</td><td>${fI(x.I)}</td></tr>`).join('')}</table>`;
      }
    });
    S.push({
      sec: '2 河与瀑布', title: '自己玩：开头那张电路图', play: 'M', phys: [9],
      q: '亲手试试：回到开头那张电路图，自己拧电源。',
      body: '电路和开头那张图一样：<b>V_GG</b> 经开关给电磁铁通电，<b>V_DD</b> 经<b>灯泡</b>接漏极。你拧外部电源，电磁铁和千斤顶自己调到电路允许的位置。<br>试试：① 断开开关：高台浮起来，灯灭。② 慢慢加 V_GG：河形成，灯变亮。③ V_GG 再加：灯泡分走大部分电压，漏区台被抬高，瀑布没了（可变电阻区），MOS 管像闭合的开关。',
      one: '栅压决定工作点；电磁铁始终不碰台子，栅极没有电流。', next: '轻轻晃电磁铁，会怎样？',
      note: '灯泡按固定电阻 2 kΩ 计算。',
      labels: BL.concat(['bBelt', 'bLamp']), cam: cams.wide,
      enter() { mset({ UGS: 2, UDS: 3, warm: 2, hero: true, view: { full: true } }, { belt: true, lamp: true, gate: true }); Object.assign(W.circ, { VBB: 2, RB: 0, VCC: 6, RC: 2e3, sw: true }); W.solve(); },
      tick() { W.solve(); const st = sim.Vov() <= 0.02 ? $t('夹断区（灯灭）') : sim.UCE >= sim.Vov() ? $t('恒流区', 'story-m3') : $t('可变电阻区（像闭合的开关）'); W.info = $t`U_GS = <b>${sim.UBE.toFixed(2)} V</b> · U_DS = <b>${sim.UCE.toFixed(2)} V</b> · I_D = <b>${fI(sim.real().IC)}</b> · 栅极电流 <b>0</b><br>状态：<b>${st}</b>`; },
      knobs: [
        { type: 'chips', label: '开关 S', opts: [['on', '闭合'], ['off', '断开']], cur: () => W.circ.sw ? 'on' : 'off', on: v => { W.circ.sw = v === 'on'; } },
        { k: 'VBB', label: 'V_GG', min: 0, max: 4, step: 0.05, get: () => W.circ.VBB, set: v => W.circ.VBB = v, fmt: v => v.toFixed(2) + ' V' },
        { k: 'VCC', label: 'V_DD', min: 0, max: 12, step: 0.1, get: () => W.circ.VCC, set: v => W.circ.VCC = v, fmt: v => v.toFixed(1) + ' V' },
        { k: 'speed', label: '播放速度', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });
    S.push({
      sec: '3 放大与对照', title: '轻轻晃电磁铁，灯泡大幅闪', phys: [10, 11],
      q: '轻轻晃电磁铁，会怎样？这有什么用？',
      body: '让电磁铁的电压<b>轻轻上下晃</b>（U_GS 晃 ±50 mV）。高台一沉一浮，河里的弹珠一多一少，漏极电流<b>大幅</b>晃动，灯泡一亮一暗，这就是<b>放大</b>。<br>能量来自 V_DD 那节大电池。电磁铁只管“开多大”，而且<b>自己一点电流都不用</b>。',
      one: '小小晃动栅压 → 漏极电流大幅晃动；栅极不吃电流。', next: '最后：和真实晶体对照。',
      why: ['要放大信号，得知道电磁铁晃一点，流量跟着晃多少。', '电磁铁晃一点，流量晃很多；电磁铁越强，同样一晃，流量晃得越多。', '日常里：手机收信号、耳机放音乐，MOS 管把微弱的晃动放大｜工厂里：数据采集卡、示波器的输入放大，也靠 MOS 管把微弱的晃动放大'],
      mis: 'MOS 管放大时栅极也要吃一点电流——电磁铁不碰台子，栅极电流始终是 0，所以它几乎不给前面的电路添负担。',
      note: '比喻不准的地方：晃得太大，流量就不再按同样比例跟着晃，波形会变形。',
      labels: BL.concat(['bLamp']), cam: cams.wide,
      enter() { mset({ UGS: 2, UDS: 4, warm: 2, hero: true }, { lamp: true, gate: true }); Object.assign(W.circ, { RC: 2e3 }); },
      side() { const I = sim.real().IC, hi = icAt(2 + 0.05, 4), lo = icAt(2 - 0.05, 4); return { title: $t('灯泡亮度（= I_D，从 0 画起）'), max: hi * 1.08, items: [{ label: $t('现在') + ' ' + W.fmtI(I), v: I, text: '' }], lines: [{ v: hi, label: $t('最亮') + ' ' + W.fmtI(hi) }, { v: lo, label: $t('最暗') + ' ' + W.fmtI(lo), below: true }] }; },
      tick(t) { sim.UBE = 2 + 0.05 * Math.sin(2 * Math.PI * t / 4); W.info = `u_GS = <b>${(sim.UBE * 1000).toFixed(0)} mV</b> · i_D = <b>${fI(sim.real().IC)}</b> · i_G = <b>0</b>`; }
    });
    S.push({
      sec: '3 放大与对照', title: '对照：弹珠台背后，就是真实的晶体', phys: [12],
      q: '弹珠台和真实的 MOS 管到底怎么对应？',
      body: '<b>前面</b>是硬核里的真实晶体，<b>后面</b>是弹珠台，两边跑的是<b>同一批</b>电子。<br>对照表：<b>弹珠 = 电子</b>，<b>源区台 / 漏区台 = 源区 / 漏区</b>，<b>高台 = P 型衬底</b>，<b>电磁铁 = 栅极</b>，<b>空隙 = 氧化层</b>（所以没有栅极电流），<b>弹珠河 = 导电沟道</b>，<b>千斤顶 = U_DS</b>，<b>瀑布 = 预夹断</b>。',
      one: '软核和硬核是同一个模型的两种画法。', next: '三种器件都学完了：二极管、三极管、MOS 管。',
      mis: '栅极靠磁场吸电子——真实栅极靠的是电场（电压），不是磁场；比喻成"电磁铁"只是因为它也能隔空吸东西。',
      note: '比喻不准的地方："高台下沉"其实是电子能量降低；真实沟道只在氧化层下面几纳米，不是整个高台都沉下去。',
      labels: ['bHero', 'E', 'B', 'C', 'hero', 'gate', 'bB', 'bJ1'], cam: cams.cmp,
      enter() { mset({ UGS: 2, UDS: 3, warm: 3, hero: true }, { gate: false }); W.V.circuit = true; },
      tick(t) { M.compare = seg(t, 0.5, 3); }
    });
    return S;
  };
})();
