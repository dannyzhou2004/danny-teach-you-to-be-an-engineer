/* 第 3 章剧本（硬核）：增强型 N 沟道 MOS 管怎样从"两块 N 夹一段 P"长出来。
   术语按童诗白：夹断区、可变电阻区、恒流区、预夹断。 */
(function () {
  window.StoryMOS = function (W, ctx) {
    const sim = W.sim, V = W.V, L = SimB.C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    const fI = I => W.fmtI(I);
    const cams = {
      all: { target: [-2.6, 2.0, 2.3], r: 30.5, th: 0, ph: 0.5 },
      crys: { target: [-1.6, 0.4, 1.2], r: 21, th: 0, ph: 0.7 },
      chart: { target: [-2.0, 2.6, 1.0], r: 26, th: 0, ph: 0.34 }
    };
    function setup(o) {
      W.defaults(); Object.assign(V, o.view || {});
      sim.xJE = -4; sim.xJC = 4; sim.hasC = true;
      sim.UBE = o.UGS || 0; sim.UCE = o.UDS || 0; sim.Tc = o.T == null ? 27 : o.T; sim.recOn = false; sim.frozen = false; sim.bend = 1;
      sim.reset(); W.hero = null; W.autoHero = false; W.autoLaunch = false; W.netE = 0; W.netC = 0;
      W.wireDots.forEach(d => d.m.visible = false); W.wireDots = [];
      if (o.warm) for (let i = 0; i < o.warm * 30; i++) sim.step(1 / 30);
      sim.events.length = 0;
      W.cnt0 = Object.assign({}, sim.stats); W.info = ''; W.timeScale = o.speed || 1;
      W.chart.curves = []; W.chart.live = null; W.chart.scope = []; W.chartDirty = true;
      if (o.hero) { W.autoHero = true; W.autoLaunch = true; W.pickHero(); }
    }
    function iAt(ugs, uds) { const a = sim.UBE, b = sim.UCE; sim.UBE = ugs; sim.UCE = uds; const R = sim.real(); sim.UBE = a; sim.UCE = b; return R; }
    const chanN = () => sim.e.filter(c => !c.dying && c.x > sim.xJE && c.x < sim.xJC).length;
    /* 按真实比例的柱子用：这只管子在给定电压下的集电极（漏极）电流 */
    const icAt = (u, v) => { const a = sim.UBE, b = sim.UCE; sim.UBE = u; if (v != null) sim.UCE = v; const I = sim.real().IC; sim.UBE = a; sim.UCE = b; return I; };
    const S = [];
    const LB = ['E', 'B', 'C', 'jE', 'jC', 'bAxE', 'bump', 'cliff', 'hero', 'gate', 'chan'];
    const LC = ['vbb', 'vcc', 'rail', 'amE', 'amB', 'amC', 'flowC'];

    /* ================= 0 总览 ================= */
    S.push({
      sec: '0 总览', title: 'MOS 管在电路里：电压开大电流，栅极不吃电流',
      q: '先别管里面，MOS 管在电路里干什么？',
      body: 'MOS 管也有三只脚：<b>栅极 G、漏极 D、源极 S</b>。左边小电池经开关接栅极，右边大电池经灯泡接漏极，源极回到两节电池的 −。<br>开关断开，灯不亮；开关一闭合，灯亮了，漏极流过 2 mA。可是看栅极的电流表：<b>始终是 0</b>——栅极一点电流都不要，只要<b>电压</b>。',
      one: 'MOS 管：栅极的电压控制漏极的大电流，栅极本身没有电流。', next: '它凭什么不要电流就能控制？钻进去看看。',
      hard: '对比三极管：三极管是电流控制（i_C ≈ β·i_B），MOS 管是电压控制（i_D 由 u_GS 决定），输入电阻高达 10⁹ Ω 以上。',
      mis: '栅极没有电流，所以它和电路没关系——它通过电场起作用，就像隔着玻璃用磁铁吸东西。',
      why: ['三极管要基极一直"吃"电流才肯导通，驱动它要花电流和功率。', '只靠电压控制，栅极几乎不耗电流，前级电路轻松得多。', '日常：手机电源开关、电脑主板供电用 MOS 管，CMOS 芯片里有几十亿个｜工业现场：开关电源模块的主开关管、低压伺服 / 直流电机驱动板的 H 桥用 MOS 管'],
      whyS: ['三极管要养路工一直补坑（基极一直要电流）才肯放弹珠过去。', '换一种开关：隔空就能控制，自己一点电流都不用。', '日常里：手机、电脑芯片里有几十亿个这样的小开关，靠它们才省电、不发烫｜工厂里：开关电源模块、电机驱动板里的开关管'],
      note: '灯泡当成固定电阻；"栅极电流始终为 0"只在栅压不变时成立：栅极和沟道之间像一个小电容，开关的一瞬间要充放电，会有很短的电流。',
      noteS: '这一步还没开始比喻，看的是真实电路图；"栅极电流为 0"只在栅压不变时成立，开关的一瞬间会有很短的充电电流。',
      labels: [], cam: W.ov.cam,
      enter() { setup({ UGS: 0, UDS: 0, view: { circuit: false, board: 0 } }); W.ov.show({ baseOn: false, k: 0 }); },
      tick(t) { const ph = t % 9, on = ph > 2.5 && ph < 8; W.ov.state.baseOn = on; W.ov.state.k = on ? Math.min(1, (ph - 2.5) / 0.8) : 0; }
    });
    S.push({
      sec: '0 总览', title: '钻进 MOS 管里面',
      q: '它凭什么不要电流就能控制？钻进去看看。',
      body: '推近 MOS 管：真实元件也是一个黑色半圆柱，三根腿从左到右是 <b>S、G、D</b>。外壳变透明，里面是一块硅晶体：左边<b>源区</b>、右边<b>漏区</b>都是 N 型（电子从源区出发、流进漏区，所以叫"源"和"漏"），中间一长段是 <b>P 型</b>。中间那段的前面贴着一层<b>玻璃</b>（氧化层）和一块<b>金属板</b>（栅极）——栅极根本没有碰到硅。',
      one: 'MOS 管里面 = 两块 N 夹一段 P，前面隔着玻璃贴一块金属板。', next: '先把栅极拿掉：两块 N 夹一段 P，能导电吗？',
      mis: 'MOS 管也是 N-P-N，所以和三极管是一回事——结构像，控制方式完全不同：三极管靠基极电流，MOS 管靠栅极电压隔着玻璃起作用；中间那段 P 也长得多，不靠"薄"。',
      note: '画面里的腿序 S-G-D 是常见 TO-92 封装小功率 MOS 管的一种排列；不同型号排列不同，以数据手册为准。真实器件里栅极在晶体上表面，这里为了让你看清，画在了晶体的前侧面。',
      labels: [], cam: W.ov.cam,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, view: { circuit: false, board: 0 } }); W.ov.show({ dive: true, endCam: cams.crys, onArrive: () => W.showStepLabels(['E', 'B', 'C', 'gate']) }); }
    });

    /* ================= A 沟道是怎么长出来的 ================= */
    S.push({
      sec: 'A 沟道', title: '两块 N 夹一段 P：加 U_DS 也不通',
      q: '先把栅极拿掉：两块 N 夹一段 P，能导电吗？',
      body: '左边源区、右边漏区都有很多电子，中间的 P 区全是空穴。看展板：电子从源区往右走，先要<b>爬一道高坡</b>进 P 区。<br>在漏极和源极之间加上 <b>U_DS = 3 V</b>（漏极对源极的电压）：漏区那头被拉低了，可源区那道高坡还在，电子还是爬不过去，<b>I_D ≈ 0</b>。这就是两个背靠背的 PN 结：总有一个是反偏的。',
      one: '两块 N 夹一段 P，不管 U_DS 怎么加都不通。', next: '要是能把那道坡压下去呢？',
      hard: '这时 I_D 只有两个反偏 PN 结的漏电流（pA 量级）。',
      mis: 'U_DS 再加大一点，电子总能冲过去——U_DS 加大只是让漏端那个结更反偏，源端那道坡一点没变，电流还是约等于 0。',
      note: '真实器件里中间的 P 区（衬底）通常和源极连在一起，这里没画这根线；源区和漏区画得一模一样，真实器件也基本对称。',
      labels: ['E', 'B', 'C', 'jE', 'jC', 'bAxE', 'bump', 'vcc', 'amC', 'amE', 'rail'], cam: cams.all,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, view: { gate: false } }); },
      tick(t) { sim.UCE = 3 * seg(t, 1, 4); W.info = $t`U_DS = <b>${sim.UCE.toFixed(2)} V</b> · 真实 I_D = <b>${fI(sim.real().IC)}</b>`; }
    });
    S.push({
      sec: 'A 沟道', title: '贴一层玻璃，再放一块金属板：栅极',
      q: '要是能把那道坡压下去呢？',
      body: '在 P 区前面贴一层<b>玻璃</b>（二氧化硅，绝缘的氧化层），再贴一块<b>金属板</b>，金属板引出来就是<b>栅极 G</b>。<br>注意：玻璃是绝缘的，电子和空穴都过不去——所以<b>栅极永远没有电流</b>（I_G = 0）。它只能隔着玻璃用<b>电场</b>去"吸"或"推"晶体里的电荷，就像隔着桌面用磁铁吸桌上的回形针。',
      one: '栅极隔着绝缘玻璃，只能用电场起作用，没有电流。', next: '给栅极加正电压，玻璃下面会发生什么？',
      hard: 'MOS = Metal（金属栅）- Oxide（氧化层）- Semiconductor（半导体）。氧化层只有几纳米厚，所以电场很强（同样的电压，隔得越近，电场越强：E = U/d）。',
      why: ['上一步：源端那道坡挡住电子；想把它压下去，又不想像三极管那样往里灌电流。', '隔着绝缘层用电场去控制，栅极几乎不消耗电流。', '日常：电动牙刷、电动工具里的开关管，由控制芯片直接驱动栅极｜工业现场：电池管理（BMS）里的保护开关、负载开关，由控制芯片直接驱动栅极'],
      mis: '玻璃越厚越好，绝缘更可靠——玻璃越薄，栅极的电场越强、控制越灵；真实只有几纳米厚，代价是怕静电和过高的栅压，一击就穿。',
      note: '真实器件的栅极在晶体上表面（这里画在前侧面）；栅极现在常用掺了杂质的多晶硅而不是金属，但名字仍叫 MOS。',
      labels: ['E', 'B', 'C', 'gate', 'amB', 'vbb', 'bAxE', 'bump'], cam: cams.all,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, view: { gateK: 0 } }); },
      tick(t) { V.gateK = seg(t, 0.8, 3.2); }
    });
    S.push({
      sec: 'A 沟道', title: '栅极加正电压：沟道长出来了',
      q: '给栅极加正电压，玻璃下面会发生什么？',
      body: '把 <b>U_GS</b>（栅极对源极的电压）从 0 慢慢加到 2.5 V。栅极带正电，隔着玻璃：<br>• 把 P 区里的<b>空穴推开</b>（往后跑）；<br>• 把电子<b>吸到玻璃下面</b>。源区的电子发现：靠近玻璃的那一层，坡被<b>压平</b>了，于是纷纷流进来，在玻璃下面铺成薄薄一层——这层电子把源区和漏区连了起来，叫<b>导电沟道</b>。P 型的表面变成了"N 型"，所以叫<b>反型层</b>。',
      one: '栅极的正电压把电子吸到玻璃下面，铺成一条连通源漏的沟道。', next: '栅压要多大，沟道才会出现？',
      hard: '表面电位达到 2φ_F 时发生强反型；反型层电荷 Q_n ≈ −C_ox(U_GS − U_th)。怎么来的：栅极和沟道就像电容的两块极板，栅压里超出 U_th 的那一部分，按 Q = C·U 吸来等量的电子。',
      why: ['上一步：有了栅极，还要看它怎样把挡路的那道坡压下去。', '在源区和漏区之间铺出一条电子通道，管子就导通了。', '日常：手机、电脑 CMOS 芯片里每个 MOS 管都靠这层沟道导通｜工业现场：开关电源模块里主开关管的导通电阻，由沟道的“厚薄”决定'],
      mis: '沟道里的电子是栅极"发"出来的——栅极隔着玻璃，一个电子也给不了；沟道里的电子全部来自源区（和漏区）。',
      note: '真实沟道只有几纳米厚，画面里电子只是"偏向"栅极一侧。快进 2 倍。',
      labels: ['E', 'B', 'C', 'gate', 'chan', 'amB', 'vbb', 'bAxE', 'bump'], cam: cams.all,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, speed: 2 }); },
      tick(t) { sim.UBE = 2.5 * seg(t, 1, 7); W.info = $t`U_GS = <b>${sim.UBE.toFixed(2)} V</b> · 沟道里的电子 <b>${chanN()}</b> 个 · I_G = <b>0</b>`; }
    });
    S.push({
      sec: 'A 沟道', title: '阈值电压：栅压不够，沟道不出现', g: { q: '栅压从 0 慢慢往上加，漏极电流会怎样？', o: ['一开始几乎为 0，过了某个门槛才明显出现', '从 0 开始就和栅压成正比地涨', '栅压一加就立刻全开'], a: 0, why: '栅压先要把 P 区里的空穴推开、把那道坡压平，才轮到电子聚成一层；这道门槛就是阈值电压 U_th。低于它，沟道没长出来，几乎没电流。' },
      q: '栅压要多大，沟道才会出现？',
      body: 'U_DS 固定 1 V，U_GS 一级一级往上加。栅压小的时候，坡几乎没变，沟道里几乎没有电子，I_D ≈ 0——这叫<b>夹断区</b>（截止）。栅压超过某个值以后，沟道一下子就形成了，电流迅速变大。这个值叫<b>开启电压（阈值电压）U_th</b>，这只演示管约 1 V。<br>为什么有门槛：栅压先得把玻璃下面的空穴推走、把那道坡压平，这部分电压"白花"了；超出的部分才用来吸电子铺沟道。',
      one: 'U_GS < U_th：没有沟道（夹断区）；U_GS > U_th：沟道形成。', next: '沟道形成了，再加 U_DS 会怎样？',
      hard: '低于 U_th 时还有很小的亚阈值电流，按 e^{u_GS/(nU_T)} 变化。',
      why: ['上一步：栅压从 0 加上去，沟道并不是一开始就出现。', '低于 U_th 管子关、高于 U_th 管子开：一眼判断开关状态。', '日常：手机快充里的 MOS 管，要看开启电压能否被控制芯片直接驱动｜工业现场：低压伺服 / 直流电机驱动板选 MOS 管，要看 U_th 与驱动电压是否匹配'],
      mis: '栅压一加上就有沟道——栅压先要把表面的空穴推走、把坡压平，超过 U_th 才开始积累电子。',
      note: '"一下子形成"是简化：真实电流在 U_th 附近是连续变大的。这只演示管 U_th 取 1 V，真实功率 MOS 管常见 1–4 V。',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UGS: 0.6, UDS: 1, warm: 2, speed: 2, hero: true }); this.st = [0.6, 0.9, 1.2, 1.5, 2.0]; this.k = -1; this.rows = []; },
      side() { return { low: true, title: $t('真实 I_D 的柱子（从 0 画起）'), max: icAt(2, 1), items: this.rows.filter(x => x && x.I != null).map(x => ({ label: x.V.toFixed(1) + ' V', v: x.I, text: W.fmtI(x.I) })) }; },
      tick(t) {
        const k = Math.min(4, Math.floor(t / 8)); if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE }; }
        const r = this.rows[k]; r.n = chanN(); r.I = sim.real().IC;
        W.info = $t`<table class="stair"><tr><th>U_GS</th><th>画面：沟道电子</th><th>真实 I_D</th></tr>${this.rows.map(x => `<tr><td>${x.V.toFixed(1)} V</td><td>${x.n}</td><td>${fI(x.I)}</td></tr>`).join('')}</table>`;
      }
    });

    /* ================= B 加漏极电压 ================= */
    S.push({
      sec: 'B 加 U_DS', title: 'U_DS 小：沟道像一段电阻',
      q: '沟道形成了，再加 U_DS 会怎样？',
      body: 'U_GS = 2 V，沟道已经铺好。把 U_DS 从 0 慢慢加到 0.3 V：展板上沟道那一段变成一条<b>均匀的斜坡</b>，电子顺坡从源区流到漏区。U_DS 越大，坡越斜，电流越大，<b>I_D 和 U_DS 差不多成正比</b>——沟道就像一个电阻。<br>而这个电阻的大小由 U_GS 决定（沟道越厚，电阻越小），所以这一段叫<b>可变电阻区</b>。',
      one: 'U_DS 小：沟道 ≈ 一个由 U_GS 控制的电阻。', next: 'U_DS 继续加大呢？',
      hard: 'i_D ≈ K[2(u_GS − U_th)u_DS − u_DS²]，u_DS 很小时 R_DS ≈ 1/[2K(u_GS − U_th)]。怎么来的：沟道里的电子数 ∝ (u_GS − U_th)，电子跑多快 ∝ 坡度 u_DS，两者相乘就是电流；u_DS 一大，漏端沟道变薄，于是减去 u_DS² 那一项。',
      why: ['上一步：沟道铺好了，还不知道漏极加上电压后电流怎么走。', 'U_DS 小时 MOS 管就是一个电阻，阻值由栅压来调。', '日常：手机电源开关里的 MOS 管闭合时就在这个区，导通电阻可小到几毫欧｜工业现场：开关电源模块的同步整流、BMS 保护开关闭合时的导通电阻'],
      mis: '可变电阻区的电阻是固定的——它随 U_GS 变：栅压越高，沟道越厚，电阻越小。',
      note: '这里把沟道各处当成一样厚；U_DS 一变大，漏端的沟道就会变薄，电流不再和 U_DS 成正比（下一步）。',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UGS: 2, UDS: 0, warm: 2, hero: true }); },
      tick(t) { sim.UCE = 0.3 * seg(t, 1, 8); const I = sim.real().IC; W.info = `U_DS = <b>${sim.UCE.toFixed(3)} V</b> · I_D = <b>${fI(I)}</b>` + (sim.UCE > 0.02 ? ` · U_DS / I_D = <b>${(sim.UCE / I).toFixed(0)} Ω</b>` : ''); }
    });
    S.push({
      sec: 'B 加 U_DS', title: 'U_DS 再大：预夹断，漏端像瀑布，电流不再涨', g: { q: '栅压不变，U_DS 一路加大。漏极电流会怎样？', o: ['先涨，后来几乎不涨了', '一直按比例涨，像电阻一样', '涨到某处后沟道断开，电流变 0'], a: 0, why: '漏端沟道变薄到“夹断”后，那里变成一段瀑布：电子到了就掉下去，掉多少只由上游沟道送来多少决定。所以电流不再随 U_DS 涨，但也不会变 0——夹断不是断开。' },
      q: 'U_DS 继续加大呢？',
      body: '把 U_DS 从 0.3 V 加到 3 V。漏极电位越来越高，漏极那一端栅极和沟道之间的电压（U_GD = U_GS − U_DS）越来越小，那里的沟道就越来越<b>薄</b>。当 U_GD 降到 U_th、也就是 U_DS = U_GS − U_th 时，漏端那里的栅压刚好不够形成沟道，沟道在漏端消失——<b>预夹断</b>。<br>再往上加，多出来的电压全落在漏端那一小段：展板上像一道<b>瀑布</b>，电子流到那里就直接冲下去。流量由上游（沟道）决定，瀑布再高也不会多流——<b>I_D 几乎不变</b>，这叫<b>恒流区</b>。',
      one: '预夹断以后，多加的 U_DS 只让"瀑布"更高，I_D 基本不变。', next: '那恒流的大小由谁决定？',
      hard: '预夹断条件 u_DS = u_GS − U_th（即 u_GD = U_th）。恒流区 i_D ≈ K(u_GS − U_th)²(1 + λu_DS)。',
      mis: '"夹断"了就没有电流了——预夹断只是漏端那一点点沟道消失，电子照样被强电场"冲"过去，电流还在，只是不再增加。',
      why: ['上一步：可变电阻区里 I_D 跟着 U_DS 变，U_DS 再大会怎样？', '过了预夹断，I_D 只由 U_GS 决定、不随 U_DS 变——这是放大的前提。', '日常：音响、耳机放大电路里的 MOS 放大管要待在恒流区｜工业现场：MOS 管做的 LED 恒流驱动、电子负载（测试仪器）也靠它'],
      note: '画面里恒流区 I_D 完全不变；真实漏端的"瀑布"会往上游吃掉一点沟道，I_D 随 U_DS 略增（沟道长度调制，公式里的 λ）。注意：很多教材和英文资料把恒流区叫"饱和区"，和三极管的饱和区意思正好相反。',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UGS: 2, UDS: 0.3, warm: 2, hero: true }); },
      tick(t) { sim.UCE = 0.3 + 2.7 * seg(t, 1, 9); const I = sim.real().IC, pin = sim.UCE >= sim.Vov(); W.info = $t`U_DS = <b>${sim.UCE.toFixed(2)} V</b>（U_GS − U_th = ${sim.Vov().toFixed(2)} V）· I_D = <b>${fI(I)}</b> · <b>${pin ? $t('已预夹断：恒流区') : $t('还没预夹断：可变电阻区')}</b>`; }
    });
    S.push({
      sec: 'B 加 U_DS', title: 'U_GS 管恒流的大小：平方律',
      q: '那恒流的大小由谁决定？',
      body: 'U_DS 固定 3 V（已在恒流区），U_GS 一级一级加。栅压越高，沟道越厚、电子越多，"上游"流量越大：<b>I_D 大约和 (U_GS − U_th)² 成正比</b>。<br>为什么是平方：栅压每多出一点，沟道里的电子多一份；同时预夹断点也往后挪，沟道上能加的"坡"也多一份——两样都和 (U_GS − U_th) 成正比，乘起来就是平方。<br>这就是 MOS 管的控制方式：<b>用栅极电压控制漏极电流</b>，而不像三极管那样用基极电流。',
      one: '恒流区：I_D ≈ K(U_GS − U_th)²，由栅压决定。', next: '自己动手：回到开头那张电路图。',
      hard: '跨导 g_m = ∂i_D/∂u_GS = 2K(u_GS − U_th) = 2√(K·I_D)。',
      why: ['上一步：恒流区电流不随 U_DS 变，那它到底由谁决定、按什么规律？', '知道 U_GS 就能算出 I_D，反过来也能由想要的电流定栅压。', '日常：音响前级、耳机放大器里的 MOS 放大电路，用这个公式定偏置｜工业现场：测量仪器、传感器信号调理前端的 MOS 放大级，用它定工作点'],
      mis: 'MOS 管和三极管一样是指数关系——恒流区里是平方关系，栅压加多了电流涨得比三极管"温和"得多。',
      note: '平方律是长沟道 MOS 管的近似；现代芯片里的短沟道管更接近直线关系，U_th 附近又变回指数关系。',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UGS: 1.5, UDS: 3, warm: 2, speed: 2, hero: true }); this.st = [1.5, 2.0, 2.5]; this.k = -1; this.rows = []; },
      side() { return { low: true, title: $t('真实 I_D 的柱子（从 0 画起）'), max: icAt(2.5, 3), items: this.rows.filter(x => x && x.I != null).map(x => ({ label: x.V.toFixed(1) + ' V', v: x.I, text: W.fmtI(x.I) })) }; },
      tick(t) {
        const k = Math.min(2, Math.floor(t / 10)); if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE }; }
        const r = this.rows[k]; r.I = sim.real().IC; r.ov = sim.UBE - sim.Vth();
        W.info = $t`<table class="stair"><tr><th>U_GS</th><th>U_GS − U_th</th><th>(U_GS − U_th)²</th><th>真实 I_D</th></tr>${this.rows.map(x => `<tr><td>${x.V.toFixed(1)} V</td><td>${x.ov.toFixed(2)} V</td><td>${(x.ov * x.ov).toFixed(2)}</td><td>${fI(x.I)}</td></tr>`).join('')}</table>`;
      }
    });
    S.push({
      sec: 'B 加 U_DS', title: '自己玩：开头那张电路图', play: 'B',
      q: '亲手试试：回到开头那张电路图，自己拧电源。',
      body: '电路和开头那张图一样：<b>V_GG</b> 经开关直接接栅极（不用电阻，反正没有电流），<b>V_DD</b> 经<b>灯泡</b>接漏极，源极是公共端。<br>试试：① 把 V_GG 拖到 0.8 V（低于 U_th）→ 夹断区，灯灭，I_D ≈ 0；② 拖到 2 V → 恒流区，I_D 约 1 mA，U_DS 还有 4 V 左右；③ 保持 V_GG = 2 V，把 V_DD 从 6 V 拖到 12 V → U_DS 跟着涨了 6 V，I_D 只多一点点（恒流）；④ V_DD 拖回 6 V，V_GG 拖到 4 V → 灯泡分走大部分电压，U_DS 掉到零点几伏、低于 U_GS − U_th，进入可变电阻区，MOS 管像一个闭合的开关。全程看栅极电流表：<b>一直是 0</b>。',
      one: '栅压决定工作点：夹断、恒流、可变电阻；栅极始终没有电流。', next: '下一步：把这些读数画成特性曲线。',
      hard: '漏极回路：V_DD = I_D·R_D + U_DS（R_D 就是灯泡）。',
      note: '演示管 U_th ≈ 1 V，K ≈ 1 mA/V²；灯泡按固定电阻 2 kΩ 计算。',
      labels: LB.concat(LC, ['lampL']), cam: cams.all,
      enter() { setup({ UGS: 2, UDS: 3, warm: 2, hero: true, view: { full: true } }); Object.assign(W.circ, { VBB: 2, RB: 0, VCC: 6, RC: 2e3, sw: true }); W.solve(); },
      tick() { W.solve(); const I = sim.real().IC, st = sim.Vov() <= 0.02 ? $t('夹断区（灯灭）') : sim.UCE >= sim.Vov() ? $t('恒流区（I_D 由 U_GS 决定）') : $t('可变电阻区（像闭合的开关）'); W.info = $t`U_GS = <b>${sim.UBE.toFixed(2)} V</b> · U_DS = <b>${sim.UCE.toFixed(2)} V</b> · I_D = <b>${fI(I)}</b> · I_G = <b>0</b><br>状态：<b>${st}</b>`; },
      knobs: [
        { type: 'chips', label: '开关 S', opts: [['on', '闭合'], ['off', '断开']], cur: () => W.circ.sw ? 'on' : 'off', on: v => { W.circ.sw = v === 'on'; } },
        { k: 'VBB', label: 'V_GG', min: 0, max: 4, step: 0.05, get: () => W.circ.VBB, set: v => W.circ.VBB = v, fmt: v => v.toFixed(2) + ' V' },
        { k: 'VCC', label: 'V_DD', min: 0, max: 12, step: 0.1, get: () => W.circ.VCC, set: v => W.circ.VCC = v, fmt: v => v.toFixed(1) + ' V' },
        { k: 'Tc', label: '温度', min: -20, max: 120, step: 1, fmt: v => v + ' °C' },
        { k: 'speed', label: '播放速度', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= C 曲线与放大 ================= */
    const ugsSet = [1.5, 1.75, 2.0, 2.25];
    S.push({
      sec: 'C 曲线与放大', title: '输出特性曲线：先斜后平',
      q: '把这些读数画下来，会是什么形状？',
      body: '固定一个 U_GS，把 U_DS 从 0 扫到 5 V，记下 I_D，就描出一条线；换一个 U_GS 再扫一条。<br>每条线都是：<b>开头斜着上升</b>（可变电阻区）→ 在<b>预夹断</b>点拐弯 → <b>之后几乎水平</b>（恒流区）。各条线的拐点连起来就是预夹断轨迹 u_DS = u_GS − U_th。U_GS 每次加同样多，线之间的距离却越来越大——这就是平方律（I_D ∝ (U_GS − U_th)²，越往上，每加 0.25 V 多出来的电流越多）。',
      one: '输出特性 = 每个 U_GS 一条"先斜后平"的线。', next: '这么平的线，怎么拿来放大信号？',
      mis: '每条线都在同一个 U_DS 处拐弯——拐点在 U_DS = U_GS − U_th，栅压越高，拐得越靠右。',
      note: '四条线按 U_GS = 1.5、1.75、2.0、2.25 V 画；画面里恒流段几乎水平，真实曲线会略微上翘（沟道长度调制）。',
      labels: ['vbb', 'vcc', 'amB', 'amC'], cam: cams.chart,
      enter() { setup({ UGS: 1.5, UDS: 0, warm: 1, view: { chartMode: 'curve' } }); W.chart.ymax = iAt(2.25, 5).IC * 1.2; this.k = -1; },
      tick(t) {
        V.board = 1 - seg(t, 0.3, 1.8); V.chart = seg(t, 1.2, 2.6); if (t < 2.6) return;
        const T = 6, k = Math.min(ugsSet.length - 1, Math.floor((t - 2.6) / T)), u = Math.min(1, (t - 2.6 - k * T) / (T - 0.6));
        if (k !== this.k) { this.k = k; sim.UBE = ugsSet[k]; W.chart.curves[k] = { label: 'U_GS = ' + ugsSet[k].toFixed(2) + ' V', pts: [] }; }
        sim.UCE = 5 * u * u; const I = sim.real().IC; if (u < 1) W.chart.curves[k].pts.push([sim.UCE, I]); W.chart.live = [sim.UCE, I];
        W.info = `U_GS = <b>${sim.UBE.toFixed(2)} V</b> · U_DS = <b>${sim.UCE.toFixed(2)} V</b> · I_D = <b>${fI(I)}</b>`;
      }
    });
    S.push({
      sec: 'C 曲线与放大', title: '放大：栅压晃一点，漏极电流晃很多',
      q: '这么平的线，怎么拿来放大信号？',
      body: '让 U_GS 在 2 V 附近<b>轻轻晃 ±50 mV</b>（小信号）。源端的坎跟着一高一低，沟道里的电子一多一少，<b>I_D 跟着大幅晃动</b>：Δi_D = g_m·Δu_GS（g_m 叫<b>跨导</b>：栅压每变 1 V，漏极电流变多少。它就是上一步平方律曲线在 2 V 这一点的斜率，栅压越高、曲线越陡，g_m 越大）。示波器上实线是 g_m × Δu_GS，虚线是 i_D，两条几乎重合。<br>在漏极串一个电阻，电流的晃动就变成电压的晃动——这就是<b>共源放大电路</b>。和三极管不同，整个过程<b>栅极没有一点电流</b>。',
      one: '小 Δu_GS → g_m 倍的 Δi_D；栅极不吃电流。', next: '回放：MOS 管是怎么一步步长出来的。',
      hard: 'g_m = 2K(U_GS − U_th)，这里约 2 mS。共源放大 A_u ≈ −g_m·R_D（电流晃 g_m·Δu_GS，流过 R_D 变成电压晃动；负号是因为电流越大，R_D 上压降越大，漏极电压反而越低）。',
      why: ['要放大信号，得知道栅压晃一点，漏极电流到底晃多少。', 'g_m 一个数就说清管子的放大本领：电压放大倍数 ≈ g_m × R_D。', '日常：手机射频前端、耳机放大器里的 MOS 管，按 g_m 来设计放大倍数｜工业现场：测量仪器输入放大、传感器信号调理前端的 MOS 放大级'],
      mis: 'g_m 和三极管的 β 一样是个"电流放大倍数"——g_m 的单位是 mS（电流 ÷ 电压），说的是栅压变 1 V 电流变多少；MOS 管栅极没有电流，谈不上电流放大倍数。',
      note: '示波器上只画了电流；要得到电压放大，还要在漏极串电阻（共源放大）。±50 mV 够小，平方律曲线才能近似成直线；晃得太大，波形会变形。',
      labels: LB.concat(['vbb', 'vcc', 'amB', 'amC']), cam: cams.chart,
      enter() { setup({ UGS: 2, UDS: 4, warm: 2, hero: true, view: { board: 0, chart: 1, chartMode: 'scope' } }); this.I0 = sim.real().IC; this.gm = (iAt(2.01, 4).IC - iAt(1.99, 4).IC) / 0.02; W.chart.betaDraw = 1; this.ts = 0; },
      tick(t) {
        sim.UBE = 2 + 0.05 * Math.sin(2 * Math.PI * t / 4); const I = sim.real().IC;
        if (t - this.ts > 0.05) { this.ts = t; W.chart.scope.push([t, I, this.I0 + this.gm * (sim.UBE - 2)]); if (W.chart.scope.length > 300) W.chart.scope.shift(); }
        W.info = `u_GS = <b>${(sim.UBE * 1000).toFixed(0)} mV</b> · i_D = <b>${fI(I)}</b> · g_m ≈ <b>${(this.gm * 1000).toFixed(2)} mS</b> · i_G = <b>0</b>`;
      }
    });

    /* ================= D 回放 ================= */
    S.push({
      sec: 'D 回放', title: '回放：MOS 管是怎么长出来的',
      q: '回头看：MOS 管是怎么一步步长出来的？',
      body: '<b>两块 N 夹一段 P</b>（背靠背的 PN 结，不通）→ <b>贴玻璃 + 金属板</b>（栅极，绝缘，没有电流）→ <b>栅极加正压</b>（电子被吸到玻璃下面，长出沟道）→ <b>阈值电压</b>（不够就没有沟道：夹断区）→ <b>U_DS 小</b>（沟道像电阻：可变电阻区）→ <b>U_DS 大</b>（预夹断，漏端成瀑布：恒流区）→ <b>U_GS 管电流</b>（平方律）→ <b>画成曲线</b>。',
      one: '每一个新零件，都回答了上一步留下的一个问题。', next: '三种器件都学完了：二极管、三极管、MOS 管。',
      labels: ['E', 'B', 'C', 'gate', 'chan', 'bump', 'cliff'], cam: cams.all,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, view: { gateK: 0 } }); this.s = 0; this.cam2 = false; },
      tick(t) {
        V.gateK = seg(t, 0.5, 2); sim.UBE = 2 * seg(t, 2.5, 5); sim.UCE = 3 * seg(t, 6, 9);
        if (t > 6.5 && this.s === 0) { this.s = 1; W.autoHero = W.autoLaunch = true; W.pickHero(); }
        if (t > 11 && !this.cam2) { this.cam2 = true; ctx.goCam(cams.chart); W.chart.ymax = iAt(2.25, 5).IC * 1.2; W.chart.curves = ugsSet.map(u => ({ label: 'U_GS = ' + u.toFixed(2) + ' V', pts: Array.from({ length: 80 }, (_, i) => { const x = 5 * Math.pow(i / 79, 1.6); return [x, iAt(u, x).IC]; }) })); W.chartDirty = true; }
        if (t > 11) { V.board = 1 - seg(t, 11, 12.5); V.chart = seg(t, 12, 13.5); }
      }
    });
    S.setup = setup; S.cams = cams; S.iAt = iAt;
    return S;
  };
})();
