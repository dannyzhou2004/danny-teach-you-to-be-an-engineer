/* 第 1 章剧本：PN 结怎样一步步长出来。每步：上一步的问题 → 新零件 → 一句话 → 下一个问题 */
(function () {
  window.Story = function (W, ctx) {
    const sim = W.sim, V = W.V, C = Sim.C, L = C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
    const seg = (t, a, b) => ease((t - a) / (b - a));
    const cams = {
      atom: { target: [0, 0, -0.36], r: 5.2, th: 0, ph: 1.0 },
      pair: { target: [0.3, 0, -0.36], r: 5.8, th: 0, ph: 1.0 },
      crys: { target: [0.6, 0, 0.6], r: 19.5, th: 0, ph: 0.8 },
      crysC: { target: [0.6, 0.4, 1.6], r: 22, th: 0, ph: 0.68 },
      both: { target: [0.8, 3.0, -0.8], r: 26, th: 0, ph: 0.38 },
      bothC: { target: [0.8, 2.8, 0.2], r: 28, th: 0, ph: 0.4 },
      junc: { target: [0, 1.0, 0.3], r: 15, th: 0, ph: 0.72 }
    };
    function setup(o) {
      W.defaults(); Object.assign(V, o.view || {});
      sim.mode = o.mode || 'slab'; sim.dope = o.dope || 'i'; sim.Vs = o.Vs || 0; sim.V = o.V || 0; sim.Tc = o.T == null ? 27 : o.T;
      sim.bend = o.bend == null ? 1 : o.bend; sim.genOn = o.gen !== false; sim.recOn = o.rec !== false; sim.replenish = o.rep !== false; sim.frozen = false;
      sim.reset(); W.hero = null; W.heroHole = null; W.seatReveal = null; W.wireDots.forEach(d => d.m.visible = false); W.wireDots = []; W.netAcc = 0; W.slides = [];
      if (o.dopants !== false && sim.mode !== 'slab' || (sim.mode === 'slab' && sim.dope !== 'i')) W.assignDopants(o.dopOpts);
      else W.dopants = [];
      if (o.warm) { const f = sim.frozen; for (let i = 0; i < o.warm * 30; i++) sim.step(1 / 30); sim.frozen = f; }
      sim.events.length = 0; for (const k in sim.rate) sim.rate[k] = 0;
      W.counters = { d: sim.stats.eDiff + sim.stats.hDiff, r: sim.stats.eDrift + sim.stats.hDrift };
      W.info = ''; W.timeScale = o.speed || 1;
    }
    const pairAt = (x, z, heroE, heroH) => {
      const e = sim.add('e', x, z, 'gen'), h = sim.add('h', x, z, 'gen'); e.born = h.born = true; e.noRec = h.noRec = true;
      sim.emit({ type: 'gen', x, z }); if (heroE) W.hero = e; if (heroH) { W.heroHole = h; h.hold = true; } return { e, h };
    };
    const S = [];

    /* ================= 0 总览：先看二极管在电路里干什么，再钻进去 ================= */
    const OVL = ['ovA', 'ovK', 'ovPkg'];
    S.push({
      sec: '0 总览', title: '二极管在电路里干什么',
      g: { q: '灯亮着。灯泡<b>前面</b>那段导线和<b>后面</b>那段导线里，电流哪边大？', o: ['前面大：灯泡把一部分电流“用掉”了', '一样大', '后面大：电流被灯泡加速了'], a: 1, why: '串成一圈的电路里，电流处处一样大。灯泡“用掉”的是<b>能量</b>（变成光和热），不是电流：从 + 极出发的电荷，一个不少地回到 − 极。（经典误解：电流被用掉）' },
      q: '先别管里面，二极管在电路里到底干什么？',
      why: ['电路里常常需要电流只朝一个方向走：把交流变成直流、防止电池装反。', '让电流顺着一个方向通过，反方向挡住。', '日常：手机充电器里的整流桥、电池盒防反接｜工业现场：变频器输入端的整流桥、PLC 24 V 电源模块里的整流二极管'],
      note: '电池当成没有内阻，灯泡当成固定电阻；导线当成理想的，没有电阻。',
      body: '一节电池、一个二极管、一个灯泡串成一圈。电池的 <b>+ 极接二极管的阳极</b>（符号里三角形那头）。电流从 + 极出发，<b>顺着三角形指的方向</b>穿过二极管，点亮灯泡，再回到 − 极。电流表读 12 mA。',
      one: '正着接：电流能过去，灯亮。', next: '把电池反过来接呢？',
      hard: '正向导通时硅二极管两端只有约 0.6–0.7 V，其余电压落在灯泡上。',
      mis: '二极管像导线一样，接哪个方向都行——下一步就会看到，反过来接完全不一样。',
      labels: [], cam: W.ov.cam,
      enter() { setup({ mode: 'joined', warm: 1 }); W.ov.show({ fwd: true }); }
    });
    S.push({
      sec: '0 总览', title: '反过来接：电流过不去',
      q: '把电池反过来接呢？',
      body: '电池翻个身，+ 极现在接到<b>阴极</b>（有竖杠的那头）。电流想反着走，到了二极管就<b>被挡住</b>：灯灭了，电流表读 ≈ 0（真实值只有纳安甚至皮安）。<br>所以二极管就像水管里的<b>单向阀</b>：只许电流朝三角形指的方向流。整流（把交流变成直流）、防反接、保护电路，用的都是这一点。',
      one: '二极管的核心作用：给电流定方向。', next: '它凭什么能分辨方向？钻进去看看。',
      hard: '反向时并非绝对为零：有极小的反向饱和电流 I_S，这一章后面会"长"出来；反压太大还会击穿，留到讲稳压管时再说。',
      mis: '反接时二极管两端没有电压——恰恰相反，电池的全部电压都落在二极管上，只是没有电流。',
      note: '反向电流画成了 0；真实二极管反接时还有一点极小的漏电流，反压太大还会被击穿。',
      labels: [], cam: W.ov.cam,
      enter() { setup({ mode: 'joined', warm: 1 }); W.ov.show({ fwd: false }); }
    });
    S.push({
      sec: '0 总览', title: '钻进二极管里面',
      q: '它凭什么能分辨方向？钻进去看看。',
      body: '把镜头对准电路图里的二极管，一直推近：先看到真实的元件——黑色外壳，两根引脚，<b>银色环那头是阴极</b>。再让外壳变透明，里面是一小块<b>硅晶体</b>：左半边 <b>P 区</b>接阳极，右半边 <b>N 区</b>接阴极，中间的交界叫 <b>PN 结</b>。<br>这一整章就是要搞懂：这个交界为什么只许电流单向通过。',
      one: '二极管里面 = 一块一半 P、一半 N 的硅。', next: '从哪儿开始？从最小的零件——一个原子开始。',
      mis: '二极管里有个会开合的小阀门——里面没有任何会动的零件，单向全靠这块硅本身。',
      note: '真实的芯片只有零点几毫米见方，比画面里小得多；晶体里的原子被画成了平面方格。',
      labels: [], cam: W.ov.cam,
      enter() { setup({ mode: 'joined', warm: 2 }); W.ov.show({ fwd: true, dive: true, endCam: cams.crys, onArrive: () => W.showStepLabels(['pReg', 'nReg']) }); }
    });

    /* ================= A 原子与键 ================= */
    S.push({
      sec: 'A 原子与键', title: '一个硅原子',
      q: '从哪儿开始？从你已经认识的东西开始：原子。',
      why: ['想知道硅为什么“有时导电、有时不导电”，得从它最小的零件看起。', '外层电子决定一种材料导不导电。', '日常：手机芯片、太阳能电池板都用硅做｜工业现场：变频器输入端的整流二极管、PLC 里的芯片也用硅做'],
      body: '这是一个硅原子（俯视）。中间是原子核和里层电子，它们不参与导电；外面这 <b>4 个外层电子</b>才是主角。为什么只看外层？里层电子被原子核抓得很牢，外层的离核最远，最容易被拉走。导电不导电，全看这 4 个电子能不能动。',
      one: '硅原子有 4 个外层电子。', next: '两个硅原子靠在一起会怎样？',
      hard: '硅 Z = 14，电子排布 1s²2s²2p⁶3s²3p²，3s、3p 上的 4 个是价电子。',
      mis: '电子像行星一样沿圆轨道转——这里的圆只表示"属于这个原子"，不是真实轨道。',
      note: '原子和电子的大小比例完全是示意。',
      labels: ['atom', 'outer'], cam: cams.atom,
      enter() { setup({ view: { atomR: 0, orbit: 1, carriersOn: false } }); }
    });
    S.push({
      sec: 'A 原子与键', title: '共价键：两个原子手拉手',
      q: '两个硅原子靠在一起会怎样？',
      why: ['上一步：单个原子不是材料；要看一块硅，得先看原子之间怎么连起来。', '共价键把原子牢牢连在一起，同时也把外层电子拴住了。', '日常：手机芯片、太阳能电池板用的硅片｜工业现场：光伏组件、PLC 里的控制芯片，都是靠共价键连成的一整块硅'],
      body: '两个原子各拿出 1 个外层电子，<b>放在两者中间共用</b>。这一对电子同时属于两个原子，把它们拴在一起——这叫<b>共价键</b>。为什么要共用？原子凑够 8 个外层电子时最稳定，硅自己只有 4 个，和邻居共用就能凑上。',
      one: '共价键 = 两个原子共用的一对电子。', next: '很多原子都这样手拉手，会变成什么？',
      note: '只画了两个原子、一对电子；真实里每个硅原子同时和 4 个邻居各组一个键（下一步）。',
      hard: '共价键中两个电子自旋相反，成键能约 2.3 eV（Si–Si）。',
      mis: '键是一根"棍子"——图里的细棍只是为了看清谁和谁相连，真正把原子连起来的是那一对电子。',
      labels: ['atom', 'bond'], cam: cams.pair,
      enter() { setup({ view: { atomR: 0, orbit: 1, pair: 0.001, carriersOn: false } }); },
      tick(t) { V.pair = Math.max(0.001, seg(t, 0.8, 3)); }
    });
    S.push({
      sec: 'A 原子与键', title: '长成晶体：每个电子都被拴住',
      q: '很多原子都这样手拉手，会变成什么？',
      why: ['上一步只有两个原子；真实的一块硅里有无数个原子连在一起。', '看清整块材料里电子的处境：全部被键拴住。', '日常：手机芯片用的单晶硅片｜工业现场：光伏组件里的晶体硅电池片，都是这样排得整整齐齐的晶体'],
      body: '每个硅原子用 4 个外层电子，和 4 个邻居各组 1 个键，一圈圈长成整齐的<b>晶体</b>。图里是俯视的一层。现在请注意：<b>每一个外层电子都被拴在某个键上</b>，没有一个能自由走动。',
      one: '纯硅晶体里，外层电子全都被键拴住。', next: '电子都被拴住了，纯硅还能导电吗？',
      hard: '真实的硅是金刚石结构（每个原子连 4 个邻居，呈四面体），晶格常数 0.543 nm，原子密度约 5×10²² cm⁻³。',
      mis: '晶体是平面的方格——真实是立体的，这里压成一层方便看。',
      note: '把立体的四面体结构画成了平面方格。',
      labels: ['crys'], cam: cams.crys,
      enter() { setup({ view: { atomR: 0, orbit: 1, pair: 1, carriersOn: false } }); },
      tick(t) { V.atomR = 12 * seg(t, 0.8, 5); V.orbit = 1 - seg(t, 0.3, 1.2); if (V.orbit < 0.01) { V.orbit = 0; V.pair = 0; } }
    });

    /* ================= B 自由电子与空穴 ================= */
    S.push({
      sec: 'B 自由电子与空穴', title: '热：一个电子挣脱出来',
      q: '电子都被拴住了，纯硅还能导电吗？',
      why: ['上一步：电子全被键拴住，纯硅几乎不导电。', '自由电子能在晶体里到处跑，是能运载电流的东西。', '日常：热敏电阻测温、夏天发热的设备｜工业现场：芯片里的温度传感器、控制柜里温度升高后参数的漂移'],
      body: '几乎不能。但温度会让整块晶体里的原子不停抖动，偶尔某个键抖得太厉害，<b>一个电子挣脱出来</b>，在晶体里到处乱跑——这就是<b>自由电子</b>。跟住这个蓝球，我们叫它<b>小蓝</b>。<br>这种事很少见：室温下要几万亿个硅原子，才轮得到一个电子挣脱。所以纯硅只能导一点点电。',
      one: '热让极少数电子挣脱，成为自由电子。', next: '它挣脱后，原来那个键上留下了什么？',
      hard: '室温下纯硅中自由电子浓度 n_i ≈ 10¹⁰ cm⁻³，即每 5×10¹² 个原子才有 1 个。',
      mis: '自由电子是从外面加进来的——它本来就在晶体里，只是挣脱了键。',
      note: '自由电子的运动被放慢、而且只画了平面上的运动。',
      labels: ['crys', 'hero', 'hole'], cam: cams.crys,
      enter() { setup({ gen: false, rec: false, view: { jiggle: 1 } }); this.done = false; },
      tick(t) { if (!this.done && t > 1.6) { this.done = true; pairAt(0.3, -0.36, true, true); } }
    });
    S.push({
      sec: 'B 自由电子与空穴', title: '空穴：键上缺了一个电子',
      q: '它挣脱后，原来那个键上留下了什么？',
      body: '那个键上<b>少了一个电子</b>，这个空位叫<b>空穴</b>（红圈）。看：旁边键上的电子跳过来补位，空位就跑到了旁边。<b>电子往左跳一格，空穴就往右挪一格</b>。空穴本身不是一个粒子，它是"缺了一个"；但缺了电子的地方带正电，所以可以把它当作一个会移动的<b>正电荷</b>。',
      one: '空穴 = 键上缺的那个电子；邻居补位，它就移动。', next: '接上电池，自由电子和空穴会往哪走？',
      why: ['上一步：电子挣脱后，原来的键上留下了一个空位。', '空位会被邻居补、会移动，相当于一个会跑的正电荷，也能导电。', '日常：太阳能电池、LED 里电子和空穴一起工作｜工业现场：整流二极管、光伏组件里的 P 型一侧就靠空穴导电'],
      hard: '价带中大量电子的集体运动，可等效为一个带 +q、有效质量 m_p* 的准粒子。',
      mis: '空穴是和电子一样的真实小球——它是空位，真正在动的是邻居电子。',
      note: '画面里空穴一格一格朝同一个方向挪，是为了看清“补位”；真实里没接电池时，空穴和自由电子一样是乱跑的。',
      labels: ['crys', 'hero', 'hole'], cam: { target: [1.2, 0, -0.2], r: 9, th: 0, ph: 0.9 },
      enter() { setup({ gen: false, rec: false, view: { jiggle: 0.4 } }); this.p = pairAt(0.3, -0.36, true, true); this.tn = 1.5; },
      tick(t) { if (t > this.tn && t < 18) { this.p.h.x += 0.6; this.tn = t + 1.3; } }
    });
    S.push({
      sec: 'B 自由电子与空穴', title: '接上电池：电子和空穴反向漂移',
      q: '接上电池，自由电子和空穴会往哪走？',
      why: ['上一步：有了能跑的电子和空穴，可它们只是乱跑，乱跑不成电流。', '电场把电子和空穴拉向固定方向，乱跑之外多了一个整体方向，电流就有了。', '日常：手电筒电池接上灯泡，导线里的电流｜工业现场：控制柜里 24 V 电源给传感器供电的导线，电流同样是被电场拉着走'],
      body: '两端接上电极，串上电池和电流表。<b>电池 + 接左端</b>，所以左边电位高，晶体里出现了从左指向右的<b>电场</b>。电子带负电，被拉向 + 端，<b>往左漂</b>；空穴相当于正电荷，<b>往右漂</b>。这种被电场拉着、一边乱跑一边整体挪动的运动叫<b>漂移</b>。两者方向相反，但<b>电流方向相同：从左往右</b>（电流方向按正电荷运动的方向规定）。电子从左电极出去，经导线和电池绕回右电极，所以<b>导线里电子的方向和电流相反</b>。',
      one: '电场让电子和空穴反向漂移，形成同一方向的电流。', next: '纯硅里自由电子太少，电流表只有几十纳安。怎样才能让它导电好得多？',
      hard: '电导率 σ = q(nμ_n + pμ_p)：导电能力 = 电子、空穴各自“有多少（n、p）× 在电场里跑多快（迁移率 μ）× 带多少电（q）”，两份加起来。纯硅 n = p = n_i，σ ≈ 3×10⁻⁶ S/cm，1 cm 长、1 mm² 截面的样品加 1.5 V 约 44 nA。',
      mis: '电流方向就是电子运动的方向——正好相反。',
      note: '漂移速度被放大显示；真实漂移远比热运动慢。热激发和复合的频率也被调高了。',
      labels: ['crys', 'batt', 'amm', 'cur', 'curE', 'curH', 'wireE', 'cP', 'cN'], cam: cams.crysC,
      enter() { setup({ Vs: 1.5, warm: 25, view: { circuit: 'battery', ammeterOn: true } }); W.pickHero(); }
    });

    /* ================= C 掺杂 ================= */
    S.push({
      sec: 'C 掺杂', title: 'N 型：掺磷，多出一个电子',
      q: '纯硅里自由电子太少。怎样才能让它导电好得多？',
      why: ['上一步：纯硅里自由电子太少，电流只有几十纳安。', '掺一点磷，自由电子多出约一百万倍，导电多少可以由人来定。', '日常：手机芯片里的二极管、LED 的 N 区｜工业现场：变频器整流桥二极管、PLC 里的芯片，哪里掺什么、掺多少都由人来定'],
      body: '往晶体里掺一点<b>磷</b>（橙色）——故意往纯硅里加一点别的原子，叫<b>掺杂</b>。磷有 <b>5 个外层电子</b>：4 个和邻居组成键，<b>第 5 个没有键可去</b>，稍微一点热就挣脱，成为自由电子。磷自己少了一个电子，变成<b>固定不动的 ⊕ 离子</b>。这样的硅叫 <b>N 型</b>（N 表示负，靠带负电的电子导电）。',
      one: 'N 型：每个磷原子贡献一个自由电子，自己变成固定的 ⊕。', next: '能不能反过来，造出很多空穴？',
      hard: '施主电离能约 0.045 eV，远小于 E_g，室温下几乎全部电离：n ≈ N_D。',
      mis: 'N 型硅带负电——⊕ 离子和自由电子一样多，整块仍是电中性的。',
      note: '杂质被夸大了几百万倍：真实器件里约五百万个硅原子才有一个磷原子。',
      labels: ['nReg', 'pAtom'], cam: cams.crys,
      enter() {
        setup({ dope: 'n', gen: false, dopOpts: { hold: true, reveal: 0 } });
        W.dopants.forEach((d, i) => { d.t0 = 0.4 + i * 0.05; d.t1 = 2.6 + i * 0.12; });
        const d0 = W.dopants[0]; if (d0) { const a = W.atomPos(d0.atom); ctx.label('pAtom').pos.set(a.x, 0.35, a.z); }
      },
      tick(t) { W.dopants.forEach(d => { d.reveal = seg(t, d.t0, d.t0 + 0.5); if (!d.ionized && t > d.t1) { d.ionized = true; d.carrier.hold = false; d.carrier.orbitAt = null; Engine.audio.tick(); } }); }
    });
    S.push({
      sec: 'C 掺杂', title: 'P 型：掺硼，抢走一个电子',
      q: '能不能反过来，造出很多空穴？',
      why: ['上一步的 N 型只多了电子；要造出“分得清方向”的东西，还缺一块空穴多的材料。', '掺硼造出大量空穴，得到靠空穴导电的 P 型。', '日常：手机充电器里的整流二极管、LED 指示灯（P 型挨着 N 型）｜工业现场：PLC 晶体管输出里的 NPN / PNP 三极管（三层）'],
      body: '这次掺<b>硼</b>（紫色）。硼只有 <b>3 个外层电子</b>，和 4 个邻居组键时<b>差一个</b>。它从旁边的键上"抢"来一个电子补上，自己变成<b>固定不动的 ⊖ 离子</b>，被抢的那个键上就留下了一个<b>空穴</b>。这样的硅叫 <b>P 型</b>（P 表示正，靠空穴导电）。',
      one: 'P 型：每个硼原子制造一个空穴，自己变成固定的 ⊖。', next: '同一块材料里，自由电子和空穴各有多少？',
      hard: '受主电离能约 0.045 eV，室温下 p ≈ N_A。',
      mis: 'P 型硅带正电——⊖ 离子和空穴一样多，整块仍是电中性的。',
      note: '杂质比例同样被夸大。',
      labels: ['pReg', 'bAtom'], cam: cams.crys,
      enter() {
        setup({ dope: 'p', gen: false, dopOpts: { hold: true, reveal: 0 } });
        W.dopants.forEach((d, i) => { d.t0 = 0.4 + i * 0.05; d.t1 = 2.6 + i * 0.12; d.carrier.hidden = true; });
        const d0 = W.dopants[0]; if (d0) { const a = W.atomPos(d0.atom); ctx.label('bAtom').pos.set(a.x, 0.35, a.z); }
      },
      tick(t) {
        W.dopants.forEach(d => {
          d.reveal = seg(t, d.t0, d.t0 + 0.5);
          if (!d.ionized && t > d.t1) {
            d.ionized = true; const h = d.carrier, a = W.atomPos(d.atom);
            const from = new THREE.Vector3(); W.holeBondPos(h, from);
            W.flyTo(from, new THREE.Vector3(a.x, 0.05, a.z), 0.35, W.mats.dotM, () => { h.hidden = false; h.hold = false; });
            Engine.audio.tick();
          }
        });
      }
    });
    S.push({
      sec: 'C 掺杂', title: '多子和少子',
      q: '同一块材料里，自由电子和空穴各有多少？',
      why: ['上一步：掺杂后，同一块材料里电子和空穴都有，但多少悬殊。', '分清谁多谁少：正着接的大电流靠多子，反着接的那点小电流靠少子。', '日常：夏天发热的设备里，二极管的漏电流变大｜工业现场：控制柜、户外设备在 −40 ~ 85 °C 下反向漏电流的变化，设计时要留余量'],
      body: '自由电子和空穴都能运载电流，合称<b>载流子</b>。在 N 型里，自由电子是<b>多数载流子（多子）</b>，数量差不多等于磷原子数。热也会偶尔激发出一对电子-空穴，但这个空穴是<b>少数载流子（少子）</b>，周围全是电子，很快就被填上（一闪就没了）。P 型正好反过来：空穴是多子，电子是少子。',
      one: '多子来自掺杂，少子来自热激发，数量差得极远。', next: '先亲手试试：掺杂让导电能力差多少？',
      hard: '质量作用定律 n·p = n_i²（热每秒产生的电子-空穴对是个定数，复合的快慢正比于 n·p；两者相等时 n·p 就固定了，电子越多，空穴越少）：N_D = 10¹⁶ cm⁻³ 时，p = 10⁴ cm⁻³，比多子少 12 个数量级。',
      mis: '少子和多子差不多多——差了上万亿倍。',
      note: '画面里少子被放大了很多倍，否则一个也看不到。',
      labels: ['nReg'], cam: cams.crys,
      enter() { setup({ dope: 'n', T: 80 }); },
      tick() { const ne = sim.e.filter(c => !c.dying).length, nh = sim.h.filter(c => !c.dying).length; W.info = $t`此刻：自由电子 <b>${ne}</b> 个（多子） · 空穴 <b>${nh}</b> 个（少子）`; }
    });
    S.push({
      sec: 'C 掺杂', title: '自己玩：掺杂与导电', play: 'C',
      q: '亲手试试：掺杂让导电能力差多少？',
      body: '试试这几件事：① 掺杂选“纯硅”、电池 1.5 V，记下电流表读数；② 切到“N 型”，看读数涨了几个数量级，晶体里主要是蓝球（电子）在动；③ 切到“P 型”，这回主要是红圈（空穴）在动；④ 回到纯硅，把温度拖到 120 °C，看读数变了多少。',
      one: '掺杂让导电能力提高了约一百万倍。', next: '接下来：给"挣脱"找一个能量的说法。',
      labels: ['crys', 'batt', 'amm', 'cur', 'curE', 'curH', 'wireE', 'cP', 'cN', 'nReg', 'pReg'], cam: cams.crysC,
      enter() { setup({ dope: 'i', Vs: 1.5, warm: 20, view: { circuit: 'battery', ammeterOn: true } }); },
      knobs: [{ k: 'dope', type: 'chips', label: '掺杂', opts: [['i', '纯硅'], ['n', 'N 型'], ['p', 'P 型']] }, { k: 'Vs', label: '电池电压', min: 0, max: 3, step: 0.1, fmt: v => v.toFixed(1) + ' V' }, { k: 'Tc', label: '温度', min: -20, max: 120, step: 1, fmt: v => v + ' °C' }]
    });

    /* ================= D 能量展板 ================= */
    S.push({
      sec: 'D 能量展板', title: '立起一块展板：竖轴是能量',
      q: '"挣脱"到底需要什么？',
      body: '需要<b>能量</b>：被键拴住的电子能量低，挣脱出来的电子能量高。为了把"能量"画出来，我们在晶体后面立起一块<b>展板</b>：<b>竖轴是电子的能量，横轴和前面的晶体一一对齐</b>（看那几条竖直的虚线）。记住：展板是抽象出来的图，就像磁感线，<b>它不是实物，也不是电路</b>。',
      one: '展板：横轴 = 晶体里的位置，竖轴 = 电子的能量。', next: '把晶体里的电子按能量放到展板上，会排成什么样？',
      why: ['上一步：“挣脱”要花能量，可能量在晶体图里看不见。', '把每个电子的能量画成高度，谁被拴住、谁自由，一眼可见。', '日常：分析 LED 发光、太阳能电池发电｜工业现场：分析光伏组件、功率器件（IGBT / MOSFET）的温度特性，画的都是这张能带图'],
      hard: '这就是能带图（energy band diagram）的由来：E–x 图。',
      mis: '展板上的高度是空间高度——不是，是能量。',
      note: '展板只对齐了左右位置 x，晶体前后方向的位置都压到了一起。',
      labels: ['crys', 'board', 'bAxE', 'bAxX'], cam: cams.both,
      enter() { setup({ gen: false, rec: false, warm: 0, view: { board: 0, boardFill: -1, boardCarriers: false, egOn: false } }); for (let i = 0; i < 4; i++) { const x = -7 + i * 4.5; pairAt(x, (i % 2 ? 0.4 : -0.8)); } sim.e.forEach(c => c.noRec = false); },
      tick(t) { V.board = seg(t, 0.5, 3); }
    });
    S.push({
      sec: 'D 能量展板', title: '电子按能量排队：两层',
      q: '把晶体里的电子按能量放到展板上，会排成什么样？',
      body: '先搬<b>被拴住的电子</b>：它们的能量差不多都很低，在展板下方排成一层"坐满的座位"——这一层叫<b>价带</b>。再搬那几个<b>自由电子</b>：它们能量高，落在上方那一层——叫<b>导带</b>。同一个位置 x 的电子，在展板上也在同一个 x。',
      one: '被拴住的电子在下层（价带），自由电子在上层（导带）。', next: '两层之间为什么是空的？',
      why: ['上一步立好了展板，现在要把电子按能量放上去。', '分出两层：下层（价带）坐满了被拴住的电子，上层（导带）是能自由跑的电子。', '日常：LED 发光、太阳能电池板发电｜工业现场：光伏组件发电、芯片里用二极管结当温度传感，都从“电子在哪一层”说起'],
      hard: '固体中原子能级展宽成能带：成键态组成价带，反键态组成导带。',
      mis: '上下两层是晶体里两个不同的地方——它们在晶体里是同一个地方，只是能量不同。',
      note: '每个“座位”代表一大群电子；真实的价带里电子多得数不清，能量也不是一格一格整齐排开的。',
      labels: ['crys', 'board', 'bAxE', 'bAxX', 'cb', 'vb'], cam: cams.both,
      enter() {
        setup({ gen: false, rec: false, view: { board: 1, boardFill: 1, boardCarriers: true, egOn: false } });
        for (let i = 0; i < 4; i++) { const x = -7 + i * 4.5; const p = pairAt(x, (i % 2 ? 0.4 : -0.8)); p.e.onBoard = false; p.h.onBoard = false; }
        W.seatReveal = new Set(); this.col = 0; this.tn = 0.6; this.eDone = false;
      },
      tick(t) {
        const NXA = 31;
        if (this.col < NXA && t > this.tn) {
          const i = this.col++; this.tn = t + 0.09;
          for (let r = 0; r < 3; r++) { const k = i * 3 + r, x = -L + i * 0.6, z = -1.6 + r * 1.4; const to = new THREE.Vector3(); W.seatPos(k, to); W.flyTo(new THREE.Vector3(x, 0.05, z), to, 0.9, W.mats.dotM, () => W.seatReveal && W.seatReveal.add(k)); }
        }
        if (this.col >= NXA && !this.eDone && t > this.tn + 1) {
          this.eDone = true;
          sim.e.forEach(c => { const a = new THREE.Vector3(); W.freePos(c, a); const b = new THREE.Vector3(); W.boardElecPos(c, b); W.flyTo(a, b, 1.1, W.mats.eM, () => { c.onBoard = true; }); });
          sim.h.forEach(h => h.onBoard = true);
          setTimeout(() => { W.seatReveal = null; }, 1500);
        }
      }
    });
    S.push({
      sec: 'D 能量展板', title: '禁带：挣脱需要的最小能量',
      q: '两层之间为什么是空的？',
      body: '因为电子<b>要么被拴住，要么自由</b>，没有"半拴半自由"的状态，所以中间没有电子能待的位置。两层之间的距离，就是挣脱一个键<b>最少需要的能量</b>，叫<b>禁带宽度 E_g</b>。看：热激发时，晶体里一个键断开，展板上就有一个电子从下层跳到上层，同时下层留下一个空座。',
      one: '禁带宽度 E_g = 挣脱一个键最少需要的能量。', next: '跳上去之后，下层留下的那个空座是什么？',
      why: ['上一步：两层之间是一段空白，它是什么意思？', '禁带宽度量出“挣脱”有多难，决定了材料是导体、半导体还是绝缘体。', '日常：禁带更宽的氮化镓用来做快充充电头和蓝光 LED｜工业现场：硅（1.12 eV）适合做 PLC、变频器里的芯片和功率器件'],
      hard: 'E_g(Si) ≈ 1.12 eV；n_i ∝ T^{3/2}·e^{−E_g/2kT}，E_g 越大，本征载流子越少。指数从哪来：热运动的能量大约是 kT（室温 0.026 eV），能量比 kT 高得越多的电子越罕见，按指数减少；要跨过 1.12 eV 的禁带，靠运气的程度是指数级的。',
      mis: '电子可以停在禁带中间——纯净晶体里不行（杂质能级是另一回事）。',
      note: '只画了纯硅；掺进去的磷、硼会在禁带里贴着边缘添一点“座位”（杂质能级），这里没画。',
      labels: ['crys', 'board', 'bAxE', 'bAxX', 'cb', 'vb', 'eg', 'hero'], cam: cams.both,
      enter() { setup({ gen: false, rec: false, view: { board: 1, egOn: true, proj: true } }); for (let i = 0; i < 3; i++) pairAt(-7 + i * 5, -0.8); this.k = 0; },
      tick(t) { if (this.k < 3 && t > 1.5 + this.k * 4) { const x = -4 + this.k * 4; pairAt(x, 0.4, true, false); this.k++; } }
    });
    S.push({
      sec: 'D 能量展板', title: '空穴在展板上：下层的空座',
      q: '跳上去之后，下层留下的那个空座是什么？',
      body: '它就是<b>空穴</b>。晶体里缺电子的那个键，和展板上下层的那个空座，<b>x 位置完全一样</b>（看连接它们的虚线）。邻居电子补位、空穴挪动时，展板上的空座也跟着挪。再强调一次：展板上没有导线，上下两层不会连成回路——它只是一张"能量—位置"图。',
      one: '空穴 = 价带里的空座，和晶体里缺电子的键一一对应。', next: '把 P 型和 N 型贴在一起，会发生什么？',
      hard: '空穴的能量向下为高：空座越往下，说明缺的电子能量越低，这个空穴的能量反而越高。',
      mis: '展板上的两层像两条导线连成回路——展板上什么导线都没有。',
      note: '空座同样画成一格一格朝一个方向挪；真实里没有电场时它是乱跑的。',
      labels: ['crys', 'board', 'bAxE', 'bAxX', 'cb', 'vb', 'hero', 'hole', 'bhole'], cam: cams.both,
      enter() { setup({ gen: false, rec: false, view: { board: 1, egOn: true, proj: true } }); this.p = pairAt(0.3, -0.36, true, true); this.tn = 1.5; },
      tick(t) { if (t > this.tn && t < 25) { this.p.h.x += 0.6; this.tn = t + 1.4; } }
    });
    S.push({
      sec: 'D 能量展板', title: '自己玩：温度与掺杂在展板上的样子', play: 'D',
      q: '亲手试试：温度和掺杂在展板上是什么样？',
      body: '试试这几件事：① 纯硅，把温度从 −20 °C 拖到 120 °C，看上层的电子和下层的空座<b>同时</b>变多；② 切到“N 型”，上层电子一下子多了，下层空座几乎看不到；③ 切到“P 型”，正好反过来。每次都对照前面的晶体，看展板上的点是晶体里的谁。',
      one: '展板让"谁多谁少"一眼可见。', next: '接下来：P 型和 N 型贴在一起。',
      labels: ['crys', 'board', 'bAxE', 'bAxX', 'cb', 'vb', 'eg', 'nReg', 'pReg'], cam: cams.both,
      enter() { setup({ dope: 'i', warm: 15, view: { board: 1 } }); },
      knobs: [{ k: 'dope', type: 'chips', label: '掺杂', opts: [['i', '纯硅'], ['n', 'N 型'], ['p', 'P 型']] }, { k: 'Tc', label: '温度', min: -20, max: 120, step: 1, fmt: v => v + ' °C' }]
    });

    /* ================= E PN 结形成 ================= */
    S.push({
      sec: 'E PN 结形成', title: '贴在一起：扩散与复合',
      q: '把 P 型和 N 型贴在一起，会发生什么？',
      why: ['单独一块 N 型或 P 型，两头一模一样，分不出方向；单向得从两者的交界来。', '在同一块硅里一边做成 P、一边做成 N，交界处就是 PN 结——二极管的心脏。', '日常：LED 指示灯、太阳能电池板里的 PN 结｜工业现场：变频器输入端的整流桥、控制柜里继电器线圈两端的续流二极管'],
      body: '左边 P 型（空穴多），右边 N 型（电子多），它们的交界就是 <b>PN 结</b>。电子会从多的地方往少的地方跑——这叫<b>扩散</b>，就像一滴墨水在水里散开。右边的电子往左扩散，左边的空穴往右扩散。它们在交界附近相遇就<b>复合</b>：电子落进空穴，两个都消失（一闪）。',
      one: '浓度差让电子和空穴越过交界扩散，相遇就复合。', next: '复合之后，交界附近还剩下什么？',
      hard: '扩散电流 J = qD·dn/dx，由浓度梯度驱动，与电场无关。直觉：每个电子都在乱跑，往左往右机会一样；左边少右边多，从右往左过界的就比反过来的多，浓度变化越陡，净流越大。',
      mis: '电子是被正电荷"吸"过去的——这里还没有电场，纯粹是浓度差导致的随机扩散。',
      note: '这一步的过程被放慢到十几秒，真实只需皮秒量级。',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb'], cam: cams.junc,
      enter() { setup({ mode: 'joined', bend: 0, rep: false, gen: false, view: { board: 1 } }); },
      tick(t) { if (t > 12 && !sim.frozen) { sim.frozen = true; W.info = $t('<b>先停一下。</b>交界附近发生了什么变化？'); } }
    });
    S.push({
      sec: 'E PN 结形成', title: '剩下的离子产生电场',
      q: '复合之后，交界附近还剩下什么？',
      why: ['上一步：扩散和复合在交界附近留下了没人中和的离子。', '离子的电场把扩散挡住，交界从此变成一道“关卡”，单向导电就从这里来。', '日常：耗尽层宽度随电压变，收音机调台用的变容二极管就靠这一点｜工业现场：开关电源模块里二极管的结电容也来自这层耗尽层'],
      body: '剩下的是<b>不能动的离子</b>：交界右侧是 ⊕（磷离子，它的电子跑了），左侧是 ⊖（硼离子，它抢来的电子还在，但对应的空穴被填了）。这一段没有自由载流子，叫<b>耗尽层</b>。正负离子之间产生电场，它是 PN 结自己长出来的，叫<b>内建电场</b>，<b>方向从 ⊕ 指向 ⊖，也就是从 N 指向 P</b>（橙色箭头）。这个电场把电子推回 N 区、把空穴推回 P 区，扩散就被挡住了。',
      one: '耗尽层里的离子产生内建电场（N → P），挡住继续扩散。', next: '有电场就有电压差。哪边电压高？',
      hard: '耗尽层宽度 W = √(2ε(N_A+N_D)V_bi/(qN_AN_D))，约 0.1–1 µm。直觉：掺杂越浓，同样多的离子挤在越窄的地方就够撑起这么高的电压，所以 N_A、N_D 在分母里。',
      mis: '耗尽层里什么都没有——有：固定的离子，正是它们产生了电场。',
      note: '展板暂时变暗：先看实物里发生了什么，下两步再更新展板。',
      labels: ['pReg', 'nReg', 'field', 'dep', 'board'], cam: cams.junc,
      enter() { setup({ mode: 'joined', bend: 0, rep: false, gen: false, view: { board: 1, boardDim: 0.75, boardBend: 0, ionGlow: true } }); for (let i = 0; i < 300; i++) sim.step(1 / 30); sim.events.length = 0; },
      tick(t) { sim.bend = Math.max(0.0, seg(t, 1, 6)); V.fieldLines = sim.bend; if (t > 6.5) { sim.replenish = true; sim.genOn = true; } }
    });
    S.push({
      sec: 'E PN 结形成', title: '哪边电压高？测一测',
      q: '有电场就有电压差。哪边电压高？',
      body: '沿着晶体用电压表一点点测过去，把读数画成晶体前面这道<b>橙色的墙</b>：<b>N 区电位高，P 区电位低</b>（N 区失去了电子，带着 ⊕）。墙只在耗尽层里爬升，两边是平的。这个高度差叫<b>内建电压</b>，硅约 0.7 V。',
      one: '内建电场让 N 区的电位比 P 区高约 0.7 V。', next: '电位的高低，对电子来说意味着什么？',
      why: ['上一步：耗尽层里有了电场，有电场就有电压差。', '内建电压量出这道关卡有多“高”：硅约 0.7 V。', '日常：手机充电器整流桥里的二极管要约 0.6–0.7 V 才明显导通｜工业现场：PLC 24 V 电源里的整流二极管、变频器整流桥同样有这约 0.7 V 的压降，根子就在这里'],
      hard: 'V_bi = (kT/q)·ln(N_A·N_D/n_i²)，N_A = N_D = 10¹⁶ cm⁻³ 时约 0.72 V。怎么来的：两边电子浓度差了 N_D÷(n_i²/N_A) 倍，坡高每多 kT/q（26 mV），能翻过去的电子就少到 1/e；要把这么大的浓度差“挡平”，坡高就得是 kT/q 乘以这个倍数的对数。',
      mis: 'PN 结是个电池，能对外供电——两端接上导线时，金属接触处的电压正好把它抵消，外面测不到，也没有电流（两步之后的“动态平衡”里，电流表读 0）。',
      note: '“用电压表一点点测”只是想象中的实验：真实电压表接上去，接触处的电压会把它抵消，测不出来（见“常见误解”）。电位墙也画成了一条平滑的线。',
      labels: ['pReg', 'nReg', 'field', 'phi', 'phiHi', 'phiLo'], cam: { target: [0.6, 1.2, 2.2], r: 16, th: 0, ph: 0.28 },
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, boardDim: 0.75, boardBend: 0, ionGlow: true, fieldLines: 1 } }); },
      tick(t) { V.phiWall = seg(t, 0.6, 3.2); }
    });
    S.push({
      sec: 'E PN 结形成', title: '翻过来：电子的能量弯成一道坡',
      q: '电位的高低，对电子来说意味着什么？',
      body: '电子带负电：<b>电位越高的地方，电子的能量越低</b>。所以把这道电位墙<b>上下翻过来</b>，就是电子的能量。看这条橙线飞到展板上、翻了个面——展板上的两层跟着<b>弯成一道坡</b>：N 区低、P 区高。这道能量坡叫<b>势垒</b>。电子要从 N 区去 P 区，就得爬坡；空穴正好相反（空座往上“浮”）。',
      one: '电子能量 = 电位翻过来；两层因此弯成一道坡（势垒）。', next: '坡挡住了扩散，那现在电子就不动了吗？',
      why: ['上一步：电位墙是按正电荷说的；电子带负电，得换成它自己的能量来看。', '势垒直接告诉你：电子要过去，得爬多高。', '日常：LED 指示灯、电池盒防反接｜工业现场：PLC 输出模块里的续流二极管、光耦隔离输入，全靠压低或抬高这道坡'],
      hard: '电子势能 E = −qφ（负电荷在高电位处能量反而低，所以翻个面）；平衡时费米能级处处相等，能带弯曲量为 qV_bi。',
      mis: '坡是晶体里真实的高低起伏——晶体是平的，坡只存在于能量展板上。',
      note: '坡的形状画得很平滑；真实形状是两段弯曲方向相反的抛物线拼起来的。',
      labels: ['pReg', 'nReg', 'phi', 'board', 'cb', 'vb'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, boardDim: 0.75, boardBend: 0, ionGlow: true, fieldLines: 1, phiWall: 1, flip: 0 } }); },
      tick(t) { V.flip = seg(t, 0.8, 4); if (t > 4.2) V.flip = -1; V.boardBend = seg(t, 4.0, 6.5); V.boardDim = 0.75 * (1 - seg(t, 4.0, 6.5)); }
    });
    S.push({
      sec: 'E PN 结形成', title: '动态平衡：来来往往，净电流为零',
      g: { q: '不接电池，只用导线把两端连起来。电流表读多少？交界处的电子在干什么？', o: ['读 0，但电子一直在来来往往地跨过交界', '读 0，因为电子都停住不动了', '有一点电流：N 区电子多，一直往 P 区扩散'], a: 0, why: '热运动从不停：偶尔有电子翻过坡（扩散），也偶尔有少子顺坡滑回（漂移），两个方向次数相等，净电流为零。看画面里的计数器：两边的数差不多。' },
      q: '坡挡住了扩散，那现在电子就不动了吗？',
      body: '还在动！偶尔有能量特别高的电子翻过坡去（<b>扩散</b>）；也偶尔有 P 区里的少子电子顺着坡滑下来（<b>漂移</b>）。看计数器：两个方向的次数差不多。两端用导线连起来，<b>电流表读 0，导线里也没有电子绕圈</b>。这叫<b>动态平衡</b>：微观上来来往往，宏观上净电流为零。',
      one: '平衡时扩散和漂移相互抵消，净电流为零。', next: '如果加一个电池，把坡压低或者抬高呢？',
      why: ['上一步：坡挡住了扩散，可热运动从来不停。', '说明不加电压时为什么没有电流：两股流正好抵消；加电压就是打破这个平衡。', '日常：LED 指示灯不通电就不亮｜工业现场：断电后变频器输入整流桥、继电器续流二极管自己不会输出电（PN 结不是电池）'],
      hard: 'J_n = qμ_n·n·E + qD_n·dn/dx = 0，扩散项与漂移项大小相等、方向相反。',
      mis: '没有电流就说明载流子都不动——它们一直在动，只是两个方向抵消了。',
      note: '这一步快进了 4 倍；画面温度被调高，翻坡才不至于太罕见。计数有随机涨落，时间越长越接近相等。',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cnt', 'cP', 'cN'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, speed: 4, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'short', ammeterOn: true, counters: true } }); }
    });

    /* ================= F 加电压 ================= */
    S.push({
      sec: 'F 加电压', title: '正偏：把坡压低',
      q: '如果加一个电池，把坡压低会怎样？',
      body: '电池 <b>+ 接 P、− 接 N</b>，这叫<b>正偏</b>。外加电压和内建电压方向相反，电位墙变矮，展板上的<b>坡被压低</b>，耗尽层变窄。翻坡的电子一下子多了，复合闪光变多，电流表读数上升，导线里的电子开始绕圈：<b>电流从 P 流向 N</b>。',
      one: '正偏压低了坡，电流大增。', next: '电压每加一点，电流增加多少？',
      why: ['上一步：不加电压时两股流抵消；想要电流，就得打破平衡。', '正偏把坡压低，多子大量翻坡，二极管导通。', '日常：点亮的 LED、充电器里导通的整流二极管｜工业现场：变频器输入整流桥里导通的那一对、继电器线圈断电瞬间导通的续流二极管，都处在正偏'],
      hard: '势垒降为 q(V_bi − u)（外加电压和内建电压方向相反，直接从坡高里减掉），注入的少子在对面边扩散边复合。LED 就是让这些复合放出光子。',
      mis: '正偏时电子从电池"推"着穿过二极管——电子是自己热运动翻过变低的坡，电池负责把它们补回来。',
      note: '画面里翻坡的电子少得多、也慢得多；真实二极管在 0.62 V 时，每秒越过交界的电子数以万亿计（看电流表读数，1 mA 就是每秒约 6 千万亿个）。',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cur', 'curE', 'curH', 'wireE', 'cP', 'cN', 'phi'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'battery', ammeterOn: true } }); W.pickHero(c => c.x > 2); },
      tick(t) { sim.V = 0.62 * seg(t, 1, 5); }
    });
    S.push({
      sec: 'F 加电压', title: '指数：坡低一点，电流多很多',
      q: '电压每加一点，电流增加多少？',
      body: '坡每低一点，能翻过去的电子<b>不是多一点，而是成倍增加</b>——因为电子的能量分布是"越高的越少，按指数减少"。真实硅二极管里，<b>电压每加 60 mV，电流变成 10 倍</b>。所以二极管在 0.5 V 以下几乎不通，一过 0.7 V 电流就猛增。下面电压一级一级往上加，对照表格。',
      one: '电流随电压按指数增长：每 60 mV 十倍。', next: '如果把电池反过来接呢？',
      why: ['上一步：正偏有了电流，可电流和电压到底是什么关系？', '记住“每 60 mV 十倍”，就能估算二极管在电路里的电压和电流。', '日常：LED 指示灯电流稍微增大，亮度就明显变化｜工业现场：芯片里用二极管结当温度传感器，靠的都是这条指数关系'],
      hard: 'i = I_S(e^{u/U_T} − 1)，U_T = kT/q ≈ 26 mV，U_T·ln10 ≈ 60 mV。',
      mis: '二极管像开关一样在 0.7 V 突然导通——它是连续的指数曲线，0.7 V 只是"电流开始变得可观"的位置。',
      note: '画面温度被调高，所以画面里的翻坡次数增长得没那么陡；表格右列是真实器件的数值。',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cur'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, ionGlow: true, phiWall: 1, circuit: 'battery', ammeterOn: true } }); this.st = [0, 0.2, 0.4, 0.6]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(3, Math.floor(t / 9)); const cnt = () => sim.stats.eDiff + sim.stats.hDiff - sim.stats.eDrift - sim.stats.hDrift;
        if (k !== this.k) { this.k = k; sim.V = this.st[k]; this.rows[k] = { V: sim.V, c0: cnt(), t0: t }; }
        const r = this.rows[k]; r.rate = Math.max(0, (cnt() - r.c0) / Math.max(1, t - r.t0)); r.I = sim.realI();
        W.info = $t`<table class="stair"><tr><th>外加电压</th><th>画面：每秒净翻坡</th><th>真实二极管电流</th></tr>${this.rows.map(x => `<tr><td>${x.V.toFixed(2)} V</td><td>${x.rate.toFixed(2)}</td><td>${W.fmtI(x.I)}</td></tr>`).join('')}</table>`;
      }
    });
    S.push({
      sec: 'F 加电压', title: '反偏：坡更高，只剩少子',
      g: { q: '电池反过来接（反偏）。如果再把反向电压加大一倍，电流会怎样？', o: ['几乎不变，而且极小', '完全是 0，一点电流都没有', '跟着翻一倍，像电阻一样'], a: 0, why: '反偏时只剩热激发出来的少子被坡扫过去；少子就那么多，坡再陡也多不出来，所以电流极小（fA 级）且几乎不随电压变——这就是“反向饱和电流”。它不是 0。' },
      q: '如果把电池反过来接呢？',
      body: '电池 <b>+ 接 N、− 接 P</b>，这叫<b>反偏</b>。电位墙变高，展板上的<b>坡变陡、变高</b>，耗尽层变宽。多子再也翻不过去了，只剩下热激发出来的少子一碰到坡就被扫过去。这个电流<b>极小</b>（电流表在 fA 量级，1 fA 是一千万亿分之一安），而且<b>再加大反向电压它也几乎不变</b>——少子本来就只有那么多，坡再陡也只能把它们全扫过去，多不出来——所以叫<b>反向饱和电流</b>。',
      one: '反偏抬高了坡，只剩极小的少子电流。', next: '温度会影响这个小电流吗？',
      why: ['上一步：正偏能导通；单向阀的另一半——反着接时“关住”——是怎么做到的？', '反偏把坡抬高，多子过不去，二极管截止，只漏一点反向饱和电流。', '日常：充电器整流桥里每个二极管有一半时间在反偏挡电流｜工业现场：光伏接线盒里的旁路二极管，平时就处于反偏'],
      hard: '反向电流 ≈ −I_S，由少子的产生决定；耗尽层宽度 W ∝ √(V_bi − u)：反压越大，要露出更多离子才撑得起更高的坡，耗尽层就变宽。耗尽层两侧的离子像电容的两块板，板距越大电容越小，所以反压越大结电容越小。',
      mis: '反偏时二极管完全没有电流——有，只是极小，而且对温度很敏感。',
      note: '反偏时坡的高度做了压缩显示；少子的产生率被放大了很多倍。',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cur', 'curE', 'curH', 'cP', 'cN', 'phi', 'field'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'battery', ammeterOn: true } }); },
      tick(t) { sim.V = -2 * seg(t, 1, 4); }
    });
    S.push({
      sec: 'F 加电压', title: '升温：少子变多，反向电流变大',
      g: { q: '反偏不变，温度升高 10 °C。反向电流大约变成原来的多少？', o: ['几乎不变：温度只影响很小的东西', '大约翻一倍', '变成原来的十分之一'], a: 1, why: '反向电流全靠热激发的少子；挣脱要跨过整个禁带，温度一升，够能量的电子按指数变多：大约每升 10 °C 翻一倍。这就是温漂的根源。' },
      q: '温度会影响这个小电流吗？',
      body: '会，而且很厉害。温度升高，热激发出来的电子-空穴对成倍增加（晶体里"啵"的次数变多），被坡扫过去的少子也就成倍增加：<b>温度每升 10 °C，反向电流大约翻一倍</b>。为什么这么敏感？挣脱要跨过整个禁带，够能量的电子本来就极少，温度稍一升高，这批“够格”的电子就会按指数多出一大截。器件性能随温度跑偏，叫<b>温漂</b>，这里就是它的根源。',
      one: '温度升高 → 少子变多 → 反向电流变大。', next: '把整个模型从头回放一遍。',
      why: ['上一步：反向电流全靠热激发的少子，而少子多少取决于温度。', '知道它多怕热，设计时才能给高温留够余量。', '日常：夏天晒着的汽车里的电子设备，漏电会变大｜工业现场：控制柜、户外设备 −40 ~ 85 °C 下的漏电漂移、芯片里把二极管结当温度传感器'],
      hard: 'I_S ∝ n_i² ∝ T³·e^{−E_g/kT}。为什么是 n_i²：少子浓度 = n_i² ÷ 掺杂浓度，掺杂不随温度变，所以少子跟着 n_i² 走。',
      mis: '温度只影响很小的反向电流，无关紧要——正向时同样的电流需要的电压也会每度降低约 2 mV。',
      note: '“每 10 °C 翻一倍”是粗略的经验值，不同器件在每升 6–10 °C 翻一倍之间；画面里少子的产生被放大了很多倍。',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', V: -2, warm: 3, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'battery', ammeterOn: true } }); },
      tick(t) { sim.Tc = 27 + 50 * seg(t, 1.5, 7); W.info = $t`温度 <b>${sim.Tc.toFixed(0)} °C</b> · 真实反向电流 <b>${W.fmtI(sim.realI())}</b>`; }
    });
    S.push({
      sec: 'F 加电压', title: '自己玩：开头那张电路图', play: 'F',
      q: '亲手试试：回到开头那张电路图，自己拧电池。',
      body: '现在的电路和开头那张图一样：<b>电池 + 二极管 + 灯泡</b>串成一圈。你拧的是<b>电池电压</b>（拖到负数 = 电池反过来接），二极管两端真正分到多少电压由电路自己"算"出来。<br>同时看三处：晶体里谁在越过交界、展板上坡的高低、灯泡和电流表。试试：① 从 0 慢慢加正电压，灯什么时候开始亮？② 拖到负电压，灯灭，坡变高；③ 正接时把电压加到 3 V，二极管两端却始终只有 0.7 V 左右。按 F 可以骑到小蓝身上。',
      one: '正接：二极管只吃掉约 0.7 V，其余给灯泡；反接：电池电压全落在二极管上，电流 ≈ 0。', next: '最后：回放整个模型是怎么长出来的。',
      hard: '回路方程：V_S = U_D + I·R，I = I_S(e^{U_D/U_T} − 1)。两条曲线的交点就是工作点（负载线法）。',
      mis: '电池电压越高，二极管两端电压也跟着越高——正向时它几乎钉在 0.6–0.7 V，多出来的电压都落在灯泡上。',
      note: '灯泡按固定电阻 150 Ω 计算；画面里坡的高低跟着二极管两端电压 U_D 变，不是跟着电池电压。',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cur', 'curE', 'curH', 'wireE', 'cP', 'cN', 'phi', 'field', 'hero', 'lampL'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', V: 0.6, warm: 3, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'battery', ammeterOn: true, lamp: true } }); W.Vsrc = 2; W.solve(); W.pickHero(c => c.x > 2); W.autoHero = true; },
      tick() { W.solve(); const I = sim.realI(); W.info = $t`电池 <b>${W.Vsrc.toFixed(2)} V</b> = 二极管 <b>${W.Vd.toFixed(3)} V</b> + 灯泡 <b>${Math.abs(I * W.Rlamp) < 5e-4 ? '0.000' : (I * W.Rlamp).toFixed(3)} V</b> · 电流 <b>${W.fmtI(I)}</b>`; },
      knobs: [{ k: 'Vsrc', label: '电池电压', min: -3, max: 3, step: 0.01, get: () => W.Vsrc, set: v => W.Vsrc = v, fmt: v => (v >= 0 ? '+' : '') + v.toFixed(2) + ' V' }, { k: 'Tc', label: '温度', min: -20, max: 120, step: 1, fmt: v => v + ' °C' }, { k: 'speed', label: '播放速度', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= G 回放 ================= */
    S.push({
      sec: $t('G 回放', 'story'), title: '回放：模型是怎么长出来的',
      q: '回头看：这个模型是怎么一步步长出来的？',
      body: '<b>原子</b>（4 个外层电子）→ <b>键</b>（共用一对）→ <b>晶体</b>（全被拴住）→ <b>热激发</b>（自由电子 + 空穴）→ <b>掺杂</b>（N 型 ⊕、P 型 ⊖）→ <b>能量展板</b>（价带、导带、禁带）→ <b>贴在一起</b>（扩散、复合、离子、电场）→ <b>电位墙</b>（N 高 P 低）→ <b>翻过来</b>（展板两层弯成坡 = 势垒）→ <b>动态平衡</b>（来往抵消）→ <b>加电压</b>（压低或抬高坡）。',
      one: '每一个新零件，都回答了上一步留下的一个问题。', next: '下一章：两个 PN 结背靠背 = 三极管。',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'phi'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { atomR: 0, carriersOn: false, dopantsOn: false, board: 0, phiWall: 0, boardBend: 0 } }); },
      tick(t) {
        V.atomR = 12 * seg(t, 0.3, 3); V.carriersOn = t > 3.2; V.dopantsOn = t > 3.2;
        V.board = seg(t, 4, 5.5); V.phiWall = seg(t, 6, 7.5); V.flip = t > 7.6 && t < 9.6 ? seg(t, 7.6, 9.6) : -1; V.boardBend = seg(t, 9.4, 10.8);
        if (t > 11 && V.circuit === 'none') V.circuit = 'battery', V.ammeterOn = true; if (t > 11) sim.V = 0.55 * seg(t, 11, 13);
      }
    });
    S.setup = setup; S.cams = cams;
    return S;
  };
})();
