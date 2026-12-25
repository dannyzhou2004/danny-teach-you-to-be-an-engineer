/* 第 4 章：门电路内部与电气特性。引入问题：输入脚悬空，为什么整块板子会发热、输出乱跳。 */
(function () {
  Gloss.add([
    [['MOS 管', 'MOSFET'], '用栅极电压控制通断的晶体管，几乎不需要输入电流。', 'MOS-Feldeffekttransistor', 'MOSFET', 4],
    [['CMOS'], '用一只 PMOS 和一只 NMOS 配对搭门电路的工艺，静态时几乎不耗电。', 'CMOS-Technik', 'CMOS', 4],
    [['TTL'], '用双极型三极管搭门电路的老工艺，74LS 系列属于它。', 'TTL-Technik (Transistor-Transistor-Logik)', 'transistor-transistor logic', 4],
    [['传输特性'], '输出电压随输入电压变化的曲线。', 'Übertragungskennlinie', 'voltage transfer characteristic', 4],
    [['噪声容限'], '前级输出和后级门限之间留出的余量，干扰小于它就不会认错。', 'Störabstand', 'noise margin', 4],
    [['扇出'], '一个输出最多能可靠地带几个同类输入。', 'Ausgangslastfaktor (Fan-out)', 'fan-out', 4],
    [['传输延迟'], '输入变化到输出跟着变化之间的时间。', 'Gatterlaufzeit', 'propagation delay', 4],
    [['开漏输出', 'OD 门'], '输出级只能把线拉低、不能推高，高电平靠外接电阻。', 'Open-Drain-Ausgang', 'open-drain output', 4],
    [['三态', '高阻态'], '输出除了 0 和 1 还可以"松手"，像没接一样。', 'Tri-State (hochohmig)', 'three-state (high impedance)', 4],
    [['线与'], '几个开漏输出接在同一根线上，任何一个拉低整根线就低。', 'verdrahtetes UND (Wired-AND)', 'wired-AND', 4],
    [['电平转换'], '在两种供电电压的电路之间把高低电平换算过去。', 'Pegelwandlung', 'level shifting', 4]
  ]);
  (window.SOFTSTAT = window.SOFTSTAT || {}).ch4 = { '输出电压': '出水水位', '电源电流': '从水泵直漏到下水道的水', '上管 PMOS': '上面的闸门', '下管 NMOS': '下面的闸门', '高电平噪声容限': '高水位还能掉多少', '低电平噪声容限': '低水位还能涨多少', '能不能直接接': '两家能不能直接接水管', '总线电压': '公共水管的水位', '电阻电流': '细水管漏掉的水', '拉低的器件': '谁打开了下水道', '总线': '公共水管', '正在驱动的门数': '几个人同时往公共水管里推水', '动态功耗': '来回灌水放水费的力', '传输延迟': '灌满水罐要多久', '大约最高频率': '每秒最多翻几次' };

  /* ---------- 平方律 MOS 模型：VDD = 5 V，阈值 ±1 V。只为画出传输特性的形状 ---------- */
  const VDD = 5, VT = 1;
  const ids = (vov, vds) => vov <= 0 ? 0 : vds < vov ? vov * vds - vds * vds / 2 : vov * vov / 2 * (1 + 0.04 * (vds - vov));
  function vtc(vin) {
    const gn = vin - VT, gp = VDD - vin - VT;
    let lo = 0, hi = VDD;
    for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (ids(gp, VDD - m) > ids(gn, m)) lo = m; else hi = m; }
    const v = gn <= 0 ? VDD : gp <= 0 ? 0 : (lo + hi) / 2;
    return { v, i: gn <= 0 || gp <= 0 ? 0 : ids(gn, v) };                  /* 电流单位 mA（取 k = 1 mA/V²） */
  }
  const region = vin => vin <= VT ? [$t('导通'), $t('截止')] : vin >= VDD - VT ? [$t('截止'), $t('导通')] : [$t('导通'), $t('导通')];

  /* ---------- 3D：两道闸门和一个小水罐 ---------- */
  M3D.story('cmos', {
    title: 'CMOS 反相器里面发生什么',
    wide: 1.15, cam: { target: [0.3, 0.1, 0], r: 13, th: 0.25, ph: 0.12 },
    steps: [
      { t: '两只管子叠在一起', q: '一个非门里面到底有什么？',
        hard: '<p>上面一只 PMOS 接电源 U_{DD}，下面一只 NMOS 接地，两个栅极连在一起作输入，两个漏极连在一起作输出。PMOS 在栅极为低时导通，NMOS 在栅极为高时导通，动作正好相反。右边的罐子代表下一级输入的电容。</p>',
        soft: '<p>上下两道水闸，一道接水泵，一道接下水道。一根控制杆同时管两道：一道开，另一道就关。右边的小水罐是下一个门的入口。</p>',
        k: '一上一下、动作相反的两只管子，就是一个非门。',
        yt: 'CMOS 反相器', y: { w: '用电阻做上拉的门，输出为低时一直在耗电。', d: '把上拉电阻换成一只反着动作的管子，静态时没有直通的路。', u: '日常：手机处理器里有上百亿只这样成对的管子。工厂：74HC04 一片里有六个反相器。' } },
      { t: '输入低：上管导通，灌满', q: '输入是 0 时输出是什么？',
        hard: '<p>U_I = 0：PMOS 导通，NMOS 截止。电源经 PMOS 给输出端的电容充电，充到 U_{DD} 后电流停止。输出为 1。</p>',
        soft: '<p>控制杆放低：上闸开、下闸关。水从水泵流进小罐，灌满后就不再流了。出水是"高"。</p>',
        k: '充满之后没有电流：静态几乎不耗电。' },
      { t: '输入高：下管导通，放空', q: '输入是 1 时输出是什么？',
        hard: '<p>U_I = U_{DD}：NMOS 导通，PMOS 截止。电容里的电荷经 NMOS 流到地。输出为 0。</p>',
        soft: '<p>控制杆抬高：上闸关、下闸开。小罐里的水全漏进下水道。出水是"低"。</p>',
        k: '输出和输入总是相反。' },
      { t: '输入停在中间：两道闸都开', q: '输入电压不高不低会怎样？',
        g: { q: '输入悬空或停在 2.5 V 附近，会发生什么？', o: ['两只管子都关着，输出高阻', '两只管子都部分导通，电流从电源直通到地', '输出正好是 2.5 V，不耗电'], a: 1, why: '两个栅源电压都超过了阈值，两只管子同时导通。' },
        hard: '<p>U_I 在阈值之间时两只管子都导通，电源经过它们直接到地，形成<b>直通电流</b>。输出电压对输入极其敏感，一点干扰就让它大幅摆动。所以不用的 CMOS 输入<b>必须</b>接固定电平，不能悬空。</p>',
        soft: '<p>控制杆停在半中间：两道闸都开着一条缝。水直接从水泵漏到下水道，白费还发热；出水水位忽高忽低。</p>',
        k: '悬空的 CMOS 输入：发热、乱跳。',
        ctl: [{ k: 'vin', label: '输入电压', min: 0, max: 5, step: 0.1, v: 2.5, fmt: v => v.toFixed(1) + ' V' }],
        mis: '"输入没接就是 0。" CMOS 输入几乎不流电流，悬空时电压由漏电和干扰决定，可能是任何值。' },
      { t: '每翻一次，搬一罐水', q: '静态不耗电，芯片为什么还会发烫？',
        g: { q: '时钟频率提高一倍，CMOS 芯片的动态功耗大约？', o: ['不变', '变成 2 倍', '变成 4 倍'], a: 1, why: '每个周期充放电一次，搬运的电荷量固定，次数翻倍功率就翻倍。' },
        hard: '<p>每个周期把电容充到 U_{DD} 再放掉，从电源取走的能量是 C·U_{DD}²，全部变成热。平均功耗 P = C·U_{DD}²·f。降电压比降频率见效快，因为电压是平方关系。</p>',
        soft: '<p>每翻一次，就灌一罐水再放掉一罐。翻得越快，水费越高。水泵压力减半，水费只剩四分之一。</p>',
        k: '功耗跟频率成正比，跟电压的平方成正比。', ks: '翻得越勤越费电，电压低一点省很多。',
        ctl: [{ k: 'f', label: '翻转快慢', min: 0.2, max: 2, step: 0.1, v: 0.6, fmt: v => v.toFixed(1) + '×' }] }
    ],
    build(W, P) {
      const T = W.T, G = new T.Group(); W.add(G);
      const mk = (w, h, d, c, x, y, z, op) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), W.mat(c, op ? { transparent: true, opacity: op } : {})); m.position.set(x, y, z || 0); G.add(m); return m; };
      mk(4.2, 0.22, 0.6, 0xd9534f, 0, 3.0); mk(4.2, 0.22, 0.6, 0x5a6478, 0, -3.0);
      mk(0.34, 6.0, 0.34, 0x8b97b5, 0, 0, 0, 0.28);                                        /* 竖直管道 */
      const gateP = mk(0.9, 0.22, 0.7, 0xc9a86a, 0, 1.55), gateN = mk(0.9, 0.22, 0.7, 0xc9a86a, 0, -1.55);
      mk(2.6, 0.16, 0.16, 0x8b97b5, 1.4, 0, 0, 0.5);                                       /* 输出线 */
      mk(1.3, 2.2, 1.0, 0x8b97b5, 3.3, 0, 0, 0.18);                                        /* 电容（水罐） */
      const water = mk(1.14, 1, 0.84, 0x3aa0ff, 3.3, -0.6, 0, 0.85);
      const rod = mk(0.16, 3.1, 0.16, 0xc9a86a, -1.4, 0);
      const lever = mk(0.6, 0.3, 0.4, 0xffd166, -2.6, 0);
      const flow = y0 => Array.from({ length: 7 }, () => { const m = new T.Mesh(new T.SphereGeometry(0.11, 12, 8), new T.MeshBasicMaterial({ color: 0xffd166 })); m.position.y = y0; G.add(m); return m; });
      const up = flow(1.5), dn = flow(-1.5), mid = flow(0);
      let step = 0, v = 0, ph = [0, 0, 0], cyc = 0;
      const run = (balls, i, dt, rate, path) => { ph[i] += dt * rate; balls.forEach((b, k) => { const s = ((k / balls.length + ph[i]) % 1 + 1) % 1; path(b.position, s); b.visible = Math.abs(rate) > 0.04; }); };
      return {
        step(i) { step = i; cyc = 0; if (i === 1) v = 0; if (i === 2) v = VDD; },
        update(dt) {
          cyc += dt * (step === 4 ? (P.f != null ? +P.f : 0.6) : 0);
          let vin = step === 0 ? 0 : step === 1 ? 0 : step === 2 ? VDD : step === 3 ? (P.vin != null ? +P.vin : 2.5) : (Math.floor(cyc) % 2 ? VDD : 0);
          const r = vtc(vin), prev = v;
          v = dt > 0 ? v + (r.v - v) * Math.min(1, dt * (step === 4 ? 6 : 2.5)) : r.v;   /* 暂停时直接给稳态值 */
          const dv = dt > 0 ? (v - prev) / dt : 0;
          const onP = VDD - vin - VT > 0, onN = vin - VT > 0;
          gateP.position.x = onP ? 0.75 : 0; gateN.position.x = onN ? 0.75 : 0;
          rod.position.x = -1.4; lever.position.y = -1.4 + vin / VDD * 2.8;
          water.scale.y = Math.max(0.02, v / VDD * 2.05); water.position.y = -1.08 + water.scale.y / 2;
          const through = r.i * 0.45;
          run(up, 0, dt, Math.max(0, dv) * 0.35 + through, (p, s) => p.set(0, 3 - s * 3, 0));
          run(dn, 1, dt, Math.max(0, -dv) * 0.35 + through, (p, s) => p.set(0, -s * 3, 0));
          run(mid, 2, dt, dv * 0.3, (p, s) => p.set(0.1 + s * 2.6, 0, 0));
          W.label('vdd', { h: 'U_{DD} = 5 V', s: '水泵' }, [-2.6, 3.0, 0], 'red');
          W.label('gnd', { h: '地 0 V', s: '下水道' }, [-2.6, -3.0, 0], 'dim');
          W.label('tp', { h: onP ? 'PMOS 导通' : 'PMOS 截止', s: onP ? '上闸开' : '上闸关' }, [1.9, 1.7, 0], onP ? 'cur' : 'dim');
          W.label('tn', { h: onN ? 'NMOS 导通' : 'NMOS 截止', s: onN ? '下闸开' : '下闸关' }, [1.9, -1.7, 0], onN ? 'cur' : 'dim');
          W.label('in', { h: $t`输入 ${vin.toFixed(1)} V`, s: $t('控制杆') }, [-2.9, lever.position.y + 0.45, 0], 'volt');
          W.label('out', { h: $t`输出 ${v.toFixed(1)} V`, s: $t('出水水位') }, [3.3, 1.55, 0], 'blue');
          const rows = [[$t('输入'), vin.toFixed(1) + ' V'], [$t('输出'), v.toFixed(1) + ' V']];
          if (step === 3) rows.push([$t('直通电流'), r.i.toFixed(2) + ' mA']);
          if (step === 4) rows.push([$t('翻转次数'), String(Math.floor(cyc))]);
          W.hud(M3D.rows(rows));
        },
        skin() { }
      };
    }
  });

  /* ---------- 电平数据：保证值（最坏情况）。VOH/VOL 是输出保证，VIH/VIL 是输入要求 ---------- */
  const FAM = {
    hc: { n: '74HC（5 V）', vcc: 5, voh: 4.4, vol: 0.33, vih: 3.5, vil: 1.5 },
    hct: { n: '74HCT（5 V）', vcc: 5, voh: 4.4, vol: 0.33, vih: 2.0, vil: 0.8 },
    ls: { n: '74LS（5 V）', vcc: 5, voh: 2.7, vol: 0.5, vih: 2.0, vil: 0.8 },
    lv: { n: '3.3 V LVCMOS', vcc: 3.3, voh: 2.4, vol: 0.4, vih: 2.0, vil: 0.8 }
  };
  window.SD4 = { FAM };

  Course.chapter({
    id: 'ch4', n: 4, t: '门电路内部与电气特性', nav: '门电路', de: 'CMOS- und TTL-Schaltungstechnik', s: '0 和 1 在芯片里到底是多少伏', pre: ['ch2'],
    h: '打开一个门：0 和 1 原来是一段电压范围',
    lede: ['前三章把门当作黑盒子：给 0 出 0 或 1。真接电路时，0 和 1 是两段电压范围，输出能推多大电流、能带几个负载、翻得多快、耗多少电，全由里面的晶体管决定。这一章打开 CMOS 反相器，看传输特性、噪声容限、扇出、延迟和功耗，再看开漏、三态和电平转换这几种接线时天天遇到的输出方式。', '门里面是两道水闸。这一章看它们怎么开关，为什么不能让控制杆停在半中间，以及两种不同"水压"的零件怎样接在一起。'],
    open: {
      q: '一片 74HC 芯片里有 6 个反相器，你只用了 1 个，另外 5 个的输入脚什么也没接。上电后这会怎样？',
      o: ['没事，没接的输入就是 0', '可能发热、多耗电，输出乱跳', '芯片会立刻烧毁'], a: 1,
      ans: ['可能发热、多耗电，输出乱跳。CMOS 输入几乎不流电流，悬空时它的电压由漏电和周围干扰决定，常常停在中间区域，让上下两只管子同时导通，电源直通到地。做法很简单：不用的输入直接接 U_{DD} 或地（或经电阻），让它有确定的电平。', '会发热、乱跳。没接的控制杆停在哪儿谁也说不准，停在中间时两道闸都开着，水一直漏。不用的输入要接死：接水泵或接下水道。'],
      can: ['输入电压在什么范围算 0、什么范围算 1，中间那段为什么不能用。', '芯片静态几乎不耗电，为什么跑快了会发烫。', '几个输出能不能接在同一根线上，需要什么条件。']
    },
    kp: ['CMOS 反相器与传输特性', '噪声容限', '扇出与功耗', '传输延迟', 'OD / 三态 / 线与', '电平转换与 TTL'],
    link: [['《游戏模电》：MOS 管的导通条件', '../电子过山车/index.html'], ['《LE-EA》：门极驱动同样要给电容充放电', '../电力电子与电气传动入门/index.html']],
    story: 'cmos',
    intu: {
      p: [['CMOS 反相器由一只 PMOS（接电源）和一只 NMOS（接地）组成。稳态时总有一只截止，电源到地没有通路，所以静态电流只有漏电流。输出电压随输入变化的曲线叫<b>传输特性</b>：两端平、中间陡。平的部分让小干扰传不过去，陡的部分把电压"推"向 0 或 U_{DD}。', '两道闸总是一开一关，所以平时水不会直接漏掉。出水水位几乎只有"满"和"空"两种，中间过渡很快。'],
        ['接电路时要看三组数：输出保证值 U_{OH}、U_{OL}，输入门限 U_{IH}、U_{IL}，以及电流 I_{OH}、I_{OL}、I_{IH}、I_{IL}。老的 TTL（74LS 系列）用双极型三极管，输入要抽电流，输出高电平只有约 3 V；74HCT 是"吃 TTL 电平"的 CMOS。', '两个零件能不能接，就看一件事：前一个送出的"高"够不够高、"低"够不够低，后一个认不认。'],
        [null, '收的一方心里有两条线。拿 5 V 供电的 74HC 说，低于 1.5 V 算 0，高于 3.5 V 算 1。送来的电压比线多出来的那一截叫噪声容限，是抗干扰的本钱。']],
      why3: ['电气特性', ['逻辑图上接得对，实物可能因为电平不够、带载太多或跑得太快而出错。', '图上对了，实物不一定对。'], ['判断两个芯片能不能直接连、一个输出能带几个、系统最快能跑多快、要多少电。', '知道谁能接谁、能带几个、能跑多快。'], ['USB 转串口板上的"3.3 V / 5 V"跳线。', 'PLC 的 24 V 输入不能直接接单片机引脚，要经过光耦或分压。']]
    },
    eq: [
      ['NM_H = U_{OH} − U_{IH}', '高电平噪声容限（前级保证值减后级门限）'],
      ['NM_L = U_{IL} − U_{OL}', '低电平噪声容限'],
      ['N = min( I_{OH} / I_{IH} ,  I_{OL} / I_{IL} )', '扇出（取绝对值，两种状态取较小者）'],
      ['P = C·U_{DD}²·f', '动态功耗：C 是被充放电的总电容，f 是翻转周期的频率'],
      ['t_{pd} ≈ 0.69·R·C', '用导通电阻 R 和负载电容 C 估算延迟（到一半电压）'],
      ['Y = !{A·B}·!{C·D}', '两个开漏与非门线与的结果（与或非）']
    ],
    ana: { p: ['门 = 两道水闸；下一级的输入 = 一个小水罐。'], rows: [['电源 U_{DD}', '水泵'], ['地', '下水道'], ['PMOS / NMOS', '上闸 / 下闸'], ['输入电容', '门口的小水罐'], ['开漏输出', '只会开下水道、不会往里灌的阀门']] },
    w: [
      { title: '传输特性：拖动输入电压', ui: 'ctls / plot / stats / take',
        how: ['拖滑块改变 U_I。蓝线是输出电压（左轴，V），金线是电源直通电流（右轴，mA）。两条竖虚线是斜率等于 −1 的两个点，也就是理论上的 U_{IL} 和 U_{IH}。曲线来自阈值 ±1 V 的平方律模型，形状有代表性，数值随器件而异。', '推动控制杆，看出水水位和"直接漏掉的水"怎么变。'],
        ana: '两头是平地，中间是陡坡。站在平地上晃一晃没事，站在陡坡上一碰就滑下去。',
        guess: { q: '直通电流在输入电压为多少时最大？', o: ['0 V', '约 2.5 V（一半）', '5 V'], a: 1, why: '一半处两只管子的栅源电压一样大，都导通得最充分；两端总有一只截止。' },
        try: [['把 U_I 从 0 拖到 0.9 V。', '输出一直是 5 V，电流是 0：这一段完全看不出输入在变。'], ['拖到 2.5 V。', '输出约 2.5 V，电流最大约 1.1 mA。']],
        why3: ['传输特性', ['想知道输入偏一点时输出会不会跟着偏。', '想知道输入不准时会怎样。'], ['读出 0 和 1 的有效范围与过渡区。', '看清哪段安全、哪段危险。'], ['声控灯的"临界音量"附近会闪。', '慢变化的传感器信号直接进门电路会引起反复翻转，要用施密特触发器（第 9 章）。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'v', label: '输入电压 U_I', min: 0, max: 5, step: 0.05, v: 1.2, fmt: v => v.toFixed(2) + ' V' }], () => go());
          const pts = [...Array(201)].map((_, i) => { const x = i / 40, r = vtc(x); return [x, r.v, r.i]; });
          const VIL = (3 * VDD + 2 * VT) / 8, VIH = (5 * VDD - 2 * VT) / 8;
          const P = U.canvas(ui.plot, 270, o => {
            const x = o.ctx, F = U.frame(x, { x: 8, y: 8, w: o.w - 16, h: o.h - 16 }, { xr: [0, 5], yr: [0, 5.5], xlabel: 'U_I / V', ylabel: 'U_O / V' });
            [[VIL, 'U_{IL}'], [VIH, 'U_{IH}']].forEach(m => { U.vline(x, F, m[0], U.C.mut, [4, 4], 1); U.text(x, m[1], F.X(m[0]), F.Y(5.3), U.C.mut, 'center', 12, 700); });
            U.path(x, F, pts.map(p => [p[0], p[1]]), U.C.blue, 2.6);
            U.path(x, F, pts.map(p => [p[0], p[2] * 4]), U.C.gold, 2.2);
            const r = vtc(st.v); U.dot(x, F, st.v, r.v, U.C.red, 6); U.dot(x, F, st.v, r.i * 4, U.C.gold, 5);
            U.text(x, $t('电流（1 格 = 0.25 mA）'), F.X(3.55), F.Y(0.9), U.C.gold, 'left', 11, 700);
          });
          function go() {
            const r = vtc(st.v), rg = region(st.v);
            U.stats(ui.stats, [{ l: '输出电压', v: r.v.toFixed(2) + ' V', cls: 'hot' }, { l: '电源电流', v: r.i.toFixed(2) + ' mA', cls: r.i > 0.05 ? 'hot' : 'ok' }, { l: '上管 PMOS', v: rg[0] }, { l: '下管 NMOS', v: rg[1] }]);
            ui.take.innerHTML = st.v <= VIL ? $t('输入在低电平范围：输出是稳稳的高电平。') : st.v >= VIH ? $t('输入在高电平范围：输出是稳稳的低电平。') : $t('输入在过渡区：输出对干扰极其敏感，工作时只允许快速穿过这一段，不允许停留。');
            P.redraw();
          }
          go();
        } },
      { title: '噪声容限与电平匹配：A 能不能直接驱动 B', ui: 'chips + chips2 / plot / stats / take',
        how: ['左边选输出方，右边选接收方。红条是输出方保证的电压范围，灰条是接收方认定的范围（手册保证值的典型数字，以数据手册为准）。高电平要 U_{OH} ≥ U_{IH}，低电平要 U_{OL} ≤ U_{IL}。', '选谁来说话、谁来听。两家的"高"和"低"对得上才能直接接。'],
        ana: '说话的人嗓门要够大，听的人才听得清；嗓门大过头还可能震坏耳朵。',
        guess: { q: '74LS 的输出直接接 74HC（5 V 供电）的输入，可靠吗？', o: ['可靠，都是 5 V', '不可靠：LS 的高电平保证值只有 2.7 V，HC 要 3.5 V', '会烧坏'], a: 1, why: '保证值 2.7 V 低于 HC 的 U_{IH}。改用 74HCT 或加上拉电阻。' },
        try: [['输出选 74LS，接收选 74HC。', '高电平容限为负：−0.8 V。'], ['接收改成 74HCT。', '容限变成 +0.7 V，可以直接接。'], ['输出选 74HC，接收选 3.3 V LVCMOS。', '电平认得出，但 4.4 V 超过了对方的电源电压，不耐 5 V 的引脚会受损。']],
        why3: ['噪声容限', ['两个芯片分别合格，接在一起却可能认错电平。', '两边都是好的，接起来也可能出错。'], ['用两个减法判断连接是否可靠、有多少抗干扰余量。', '算出还能忍多大的干扰。'], ['老单片机（5 V）接新传感器（3.3 V）。', '改造老设备时，LS 系列停产，换 HC 还是 HCT 就看这一条。']],
        init(ui) {
          let a = 'ls', b = 'hc';
          const items = Object.keys(FAM).map(k => ({ k, label: FAM[k].n }));
          U.chips(ui.chips, items, k => { a = k; go(); }, a); U.chips(ui.chips2, items, k => { b = k; go(); }, b);
          const P = U.canvas(ui.plot, 250, o => {
            const x = o.ctx, F = U.frame(x, { x: 8, y: 8, w: o.w - 16, h: o.h - 16 }, { xr: [0, 4], yr: [0, 5.5], xlabel: '', ylabel: 'V', xticks: [], axes0: false });
            const A = FAM[a], B = FAM[b], bar = (c, v0, v1, col, lab) => { x.fillStyle = col; x.globalAlpha = 0.32; x.fillRect(F.X(c - 0.38), F.Y(v1), F.X(c + 0.38) - F.X(c - 0.38), F.Y(v0) - F.Y(v1)); x.globalAlpha = 1; U.text(x, lab, F.X(c), (F.Y(v0) + F.Y(v1)) / 2, U.C.ink, 'center', 11.5, 700); };
            bar(1, A.voh, A.vcc, U.C.red, $t('输出 1')); bar(1, 0, A.vol, U.C.red, '');
            bar(2.8, B.vih, B.vcc, U.C.mut, $t('认作 1')); bar(2.8, 0, B.vil, U.C.mut, $t('认作 0'));
            U.hline(x, F, A.voh, U.C.red, [5, 4], 1.6); U.hline(x, F, B.vih, U.C.ink, [2, 3], 1.6); U.hline(x, F, A.vol, U.C.red, [5, 4], 1.6); U.hline(x, F, B.vil, U.C.ink, [2, 3], 1.6);
            U.text(x, A.n, F.X(1), F.Y(5.3), U.C.red, 'center', 12, 800); U.text(x, B.n, F.X(2.8), F.Y(5.3), U.C.ink, 'center', 12, 800);
          });
          function go() {
            const A = FAM[a], B = FAM[b], nh = A.voh - B.vih, nl = B.vil - A.vol, over = A.voh > B.vcc + 0.5, ok = nh >= 0 && nl >= 0 && !over;
            const sg = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2) + ' V';
            U.stats(ui.stats, [{ l: '高电平噪声容限', v: sg(nh), cls: nh >= 0 ? 'ok' : 'hot' }, { l: '低电平噪声容限', v: sg(nl), cls: nl >= 0 ? 'ok' : 'hot' }, { l: '能不能直接接', v: ok ? $t('可以') : $t('不行'), cls: ok ? 'ok' : 'hot' }]);
            ui.take.innerHTML = KIT.sub(ok ? $t('两个方向都有余量，可以直接连接（电流是否够用见扇出）。') : over ? $t('输出高电平高于接收方电源：除非接收引脚标明耐 5 V，否则要用电平转换芯片或电阻分压。') : nh < 0 ? $t('高电平不够高：换 HCT 型接收、加上拉电阻，或用电平转换芯片。') : $t('低电平不够低：需要换器件或加缓冲。'));
            P.redraw();
          }
          go();
        } },
      { title: '开漏与线与：三个器件共用一根线', ui: 'sch / stats / take',
        how: ['三个开漏输出在图上画成三只对地开关（合上 = 这个器件拉低）。总线靠一只上拉电阻回到 3.3 V。点开关试试。', '一根公共水管，细水管一直往里灌水，三个人各管一个下水阀。'],
        ana: '只要有一个人开阀，水位就掉下去；大家都关上，水位才升起来。',
        guess: { q: '两个器件同时拉低总线，会不会短路烧坏？', o: ['会', '不会'], a: 1, why: '开漏输出只能往地拉，两个一起拉只是同一根线接地两次；电流被上拉电阻限制着。' },
        try: [['合上任意一个开关。', '总线约 0 V，电阻里流过约 0.70 mA。'], ['三个全断开。', '总线回到 3.3 V，没有电流。']],
        why3: ['线与', ['多个芯片要在同一根线上喊"我有事"，推挽输出接在一起会打架。', '几个人要共用一根线，不能互相顶牛。'], ['任何一个拉低即为低，天然实现"与"（或低有效的"或"）。', '谁都可以叫停，不会冲突。'], ['几个人抢着按同一个下车铃。', 'I²C 总线的 SDA/SCL、多个传感器共用一根中断线。']],
        init(ui) {
          const S = Sch(ui.sch, { w: 27, h: 12, alt: '开漏线与电路', gnd: [[2, 10]], wires: [[[2, 2], [8, 2]], [[8, 6], [24, 6]], [[2, 10], [24, 10]]], nodes: [['Y', 24, 6]],
            parts: [{ id: 'V', k: 'V', at: [2, 2, 2, 10], v: 3.3, l: 'U_{DD}', txt: '3.3 V' }, { id: 'R', k: 'R', at: [8, 2, 8, 6], v: 4700, l: 'R_P', txt: '4.7 kΩ' },
              { id: 'S1', k: 'S', at: [11, 6, 11, 10], l: '器件 1' }, { id: 'S2', k: 'S', at: [15, 6, 15, 10], l: '器件 2' }, { id: 'S3', k: 'S', at: [20, 6, 20, 10], l: '器件 3' },
              { id: 'o', k: 'O', at: [24, 6, 24, 10], l: 'Y' }] });
          function go() {
            const r = S.solve(), v = r.v('Y'), n = ['S1', 'S2', 'S3'].filter(k => S.by[k].on).length;
            U.stats(ui.stats, [{ l: '总线电压', v: U.f(Math.abs(v), 2, 'V'), cls: v > 1.6 ? 'ok' : 'hot' }, { l: '电阻电流', v: U.f(Math.abs(r.i('R')) * 1000, 2, 'mA') }, { l: '拉低的器件', v: String(n) }]);
            ui.take.innerHTML = n ? $t`有 ${n} 个器件在拉低：总线读作 0。` : $t('没有器件拉低：上拉电阻把总线保持在高电平，读作 1。');
          }
          S.on = go; go();
        } },
      { title: '三态门：总线上同一时刻只许一个说话', ui: 'sch / stats / take',
        how: ['三个三态缓冲器接到同一根总线。D 是各自要发的数据，E 是使能。E = 0 时输出高阻，像没接。金色虚线表示高阻或冲突。', '三个人共用一根水管，每人一个总阀 E。同一时刻只让一个人开总阀。'],
        ana: '会议上拿到话筒的人才说话；两个人抢着说，谁也听不清。',
        guess: { q: '两个使能同时打开，数据一个是 0、一个是 1，总线上是什么？', o: ['0', '1', '冲突：电平不确定，电流很大'], a: 2, why: '一个输出往高推、一个往低拉，相当于电源经两只管子直通到地。' },
        try: [['只打开 E0。', '总线跟着 D0。'], ['三个使能全关。', '总线高阻，实际电路要靠上拉或总线保持器定住。'], ['打开 E0 和 E1，D0、D1 给不同值。', '总线变成 X（冲突）。']],
        why3: ['三态输出', ['存储器、外设有很多个，不可能每个都单独拉一组线到处理器。', '零件太多，线要共用。'], ['让多个器件分时共用同一组数据线。', '轮流用同一根线。'], ['家里几部分机共用一条电话线。', '单片机外部数据总线、SPI 的 MISO 线。']],
        init(ui) {
          const S = Sch(ui.sch, { w: 26, h: 16, alt: '三个三态门接到一根总线', wires: [[[3, 2], [8, 2]], [[3, 7], [8, 7]], [[3, 12], [8, 12]], [[3, 4], [10, 4]], [[3, 9], [10, 9]], [[3, 14], [10, 14]], [[13, 2], [17, 2], [17, 12], [13, 12]], [[13, 7], [17, 7]], [[17, 7], [21, 7]]],
            parts: [{ id: 'D0', k: 'IN', at: [3, 2], l: 'D_0', v: 1 }, { id: 'E0', k: 'IN', at: [3, 4], l: 'E_0', v: 1 }, { id: 'D1', k: 'IN', at: [3, 7], l: 'D_1' }, { id: 'E1', k: 'IN', at: [3, 9], l: 'E_1' }, { id: 'D2', k: 'IN', at: [3, 12], l: 'D_2', v: 1 }, { id: 'E2', k: 'IN', at: [3, 14], l: 'E_2' },
              { id: 't0', k: 'TRI', at: [8, 2] }, { id: 't1', k: 'TRI', at: [8, 7] }, { id: 't2', k: 'TRI', at: [8, 12] }, { id: 'Y', k: 'OUT', at: [21, 7], l: '总线' }] });
          function go() {
            const n = [0, 1, 2].filter(i => S.q('E' + i)).length, v = S.q('Y');
            U.stats(ui.stats, [{ l: '总线', v: v === 'z' ? $t('高阻') : v === 'x' ? $t('冲突') : String(v), cls: v === 'x' ? 'hot' : 'ok' }, { l: '正在驱动的门数', v: String(n), cls: n > 1 ? 'hot' : '' }]);
            ui.take.innerHTML = n === 0 ? $t('没人驱动总线：电平悬空，接收端必须用上拉电阻或保持器给出确定值。') : n === 1 ? $t('正常：总线跟着唯一被使能的那个输出。') : v === 'x' ? $t('总线冲突：两个输出互相顶，电流很大，时间长了会损坏器件。') : $t('两个输出恰好同值，暂时没出事，但设计上仍然不允许。');
          }
          S.on = go; go();
        } },
      { title: '延迟和功耗：负载电容说了算', adv: true, ui: 'ctls / plot / stats / take',
        how: ['用一个导通电阻 R = 100 Ω 给负载电容充放电的模型。负载电容 = 走线 5 pF + 每个扇出 5 pF（估算值）。波形按时间常数 RC 画出，延迟取到一半电压的时间 0.69·RC。', '带的下一级越多，门口的水罐越大，灌得越慢，也越费力。'],
        ana: '一根水管同时灌十个桶，每个桶满得都慢。',
        guess: { q: '电源电压从 5 V 降到 3.3 V，动态功耗大约变为原来的？', o: ['66 %', '44 %', '33 %'], a: 1, why: '功耗与电压平方成正比：(3.3/5)² ≈ 0.44。' },
        try: [['扇出从 1 拖到 20。', '电容从 10 pF 到 105 pF，延迟和功耗都变成约 10 倍。'], ['只把电压降到 3.3 V。', '功耗降到 44 %。实际芯片降压还会变慢，这个简化模型没算进去。']],
        why3: ['延迟与功耗', ['时钟想加快，发热和时序先撞墙。', '想跑快，又怕热。'], ['估算一个节点能跑多快、耗多少电。', '算出快慢和费电量。'], ['手机省电模式降频降压。', '长线驱动时信号沿变慢，要加缓冲器。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'n', label: '扇出', min: 1, max: 20, step: 1, v: 4, fmt: v => String(v) }, { k: 'f', label: '翻转频率', min: 1, max: 100, step: 1, v: 20, fmt: v => v + ' MHz' }, { k: 'u', label: '电源电压', min: 1.8, max: 5, step: 0.1, v: 5, fmt: v => v.toFixed(1) + ' V' }], () => go());
          const R = 100, C = () => (5 + 5 * st.n) * 1e-12;
          const P = U.canvas(ui.plot, 210, o => {
            const x = o.ctx, F = U.frame(x, { x: 8, y: 8, w: o.w - 16, h: o.h - 16 }, { xr: [0, 50], yr: [-0.1, 1.3], xlabel: 't / ns', ylabel: 'U / U_{DD}' });
            const tau = R * C() * 1e9, inp = [[0, 0], [5, 0], [5, 1], [28, 1], [28, 0], [50, 0]], out = [];
            for (let t = 0; t <= 50; t += 0.2) out.push([t, t < 5 ? 0 : t < 28 ? 1 - Math.exp(-(t - 5) / tau) : (1 - Math.exp(-23 / tau)) * Math.exp(-(t - 28) / tau)]);
            U.path(x, F, inp, U.C.mut, 1.8, [5, 4]); U.path(x, F, out, U.C.blue, 2.6); U.hline(x, F, 0.5, U.C.gold, [3, 3], 1);
            const td = 0.69 * tau; if (td < 22) { U.vline(x, F, 5 + td, U.C.red, [4, 3], 1.4); U.text(x, 't_{pd}', F.X(5 + td) + 4, F.Y(1.18), U.C.red, 'left', 12, 800); }
          });
          function go() {
            const c = C(), Pw = c * st.u * st.u * st.f * 1e6, td = 0.69 * R * c * 1e9;
            U.stats(ui.stats, [{ l: '动态功耗', v: U.f(Pw * 1000, 2, 'mW'), cls: 'hot' }, { l: '传输延迟', v: U.f(td, 2, 'ns') }, { l: '大约最高频率', v: U.f(1000 / (2 * td / 0.69 * 3), 0, 'MHz') }]);
            ui.take.innerHTML = $t`负载电容 ${(c * 1e12).toFixed(0)} pF。最高频率按"每个半周期至少 3 个时间常数"估算，只是量级。`;
            P.redraw();
          }
          go();
        } }
    ],
    derive: [
      ['① 翻转点附近的门限：', '两只管子对称（阈值 ±U_T、电流系数相同）时，翻转点在 U_{DD}/2。传输特性斜率等于 −1 的两点是<span class="f">U_{IL} = (3U_{DD} + 2U_T)/8，U_{IH} = (5U_{DD} − 2U_T)/8</span>U_{DD} = 5 V、U_T = 1 V 时得 2.125 V 和 2.875 V。手册给出的门限更保守。'],
      ['② 动态功耗：', '电容从 0 充到 U_{DD}，电源送出电荷 C·U_{DD}，能量 C·U_{DD}²。电容里存下一半，另一半耗在上管；放电时存的那一半耗在下管。每个周期共 C·U_{DD}²，所以<span class="f">P = C·U_{DD}²·f</span>'],
      ['③ 上拉电阻的范围：', '阻值太小，拉低时电流超过器件能吸的 I_{OL}；阻值太大，对总线电容充电太慢。<span class="f">(U_{DD} − U_{OL}) / I_{OL} ≤ R_P ≤ t_r / (0.847·C_b)</span>0.847 = ln(0.7/0.3)，对应从 30 % 升到 70 % 的时间 t_r。']
    ],
    ex: [
      { t: '74LS 能带几个 74LS', stem: '74LS 的典型数据：I_{OH} = −0.4 mA，I_{OL} = 8 mA，I_{IH} = 20 µA，I_{IL} = −0.4 mA。扇出是多少？',
        fig: el => { SD.table(el, ['状态', '输出能给 / 能吸', '每个输入需要', '能带几个'], [['高', '0.4 mA', '0.02 mA', '20'], ['低', '8 mA', '0.4 mA', '20']]); },
        sol: ['高电平时电流从输出流向各输入：0.4 mA / 20 µA = 20。', '低电平时电流从各输入流回输出：8 mA / 0.4 mA = 20。', '取两者较小值，扇出 20。负号只表示电流方向。CMOS 带 CMOS 时直流电流几乎为零，限制扇出的是电容带来的延迟。'] }
    ],
    mis: [['没接的输入就是 0', ['CMOS 悬空输入电平不确定；TTL 悬空输入通常读作 1，但容易受干扰，也应当接死。', '没接的脚停在哪谁也说不准，要接水泵或下水道。']],
      ['两个输出可以并在一起加大驱动能力', ['推挽输出并联时若状态不同就直通短路。只有开漏或三态（保证不同时使能）才能接在一根线上。', '两个普通出水口接一起会对着顶。']],
      ['芯片功耗主要看电压高低时的静态电流', ['CMOS 静态电流很小，主要功耗来自每次翻转给电容充放电。', '平时几乎不费电，费电在来回翻。']],
      ['5 V 和 3.3 V 能认出电平就能直接接', ['认得出还要受得了：高电平超过接收方电源加约 0.5 V，会经保护二极管灌入电流。', '听得清不代表耳朵受得了。']]],
    flow: [['两只管子', 'PMOS 接电源，NMOS 接地', '一上一下两道闸'], ['传输特性', '两端平、中间陡', '只认满和空'], ['电气参数', '噪声容限、扇出', '能不能接、带几个'], ['动态行为', '延迟与功耗随 C 增大', '罐子越大越慢越费', 'P = C·U_{DD}²·f'], ['输出类型', '推挽、开漏、三态', '谁能共用一根线']],
    refs: {
      cn: '"数字电子技术基础"的门电路一章：CMOS 反相器、电压传输特性、噪声容限、传输延迟、功耗、TTL 门、OC / OD 门与三态门。',
      de: '"Digitaltechnik" 或"Elektronische Bauelemente" 中的 Schaltkreisfamilien：CMOS, TTL, Übertragungskennlinie, Störabstand, Fan-out, Gatterlaufzeit, Verlustleistung, Open-Drain, Tri-State, Pegelanpassung。',
      en: '"Digital Design" / "Digital Integrated Circuits" 的 logic families 与 CMOS inverter：VTC, noise margins, fan-out, propagation delay, dynamic power, open-drain, three-state, level shifting。',
      diff: '国内常写 V_{OH}、V_{IH} 或 U_{OH}、U_{IH}，德国用 U；TTL 的开集输出叫 OC（open collector），CMOS 叫 OD（open drain），用法相同。噪声容限记号 U_{NH}、U_{NL} 与 NM_H、NM_L 是一回事。'
    },
    key: [['两只管子总是一通一断，静态不耗电', 'm3'], ['能不能接：送出的"高"够高、"低"够低，对方才认', 'w1'], ['不用的 CMOS 输入必须接固定电平', 'w0']],
    sum: 'CMOS 门稳态不耗电、翻转才耗电（P = C·U_{DD}²·f）；连接前检查电平和电流；共用一根线只能用开漏或三态。',
    sumS: '门里两道闸一开一关；接线先看对方认不认得出；不用的脚接死。',
    cheat: [['NM_H = U_{OH} − U_{IH}；NM_L = U_{IL} − U_{OL}', '两个都要 ≥ 0'], ['扇出 = 两种状态电流比的较小值', 'TTL 有限制，CMOS 主要看电容'], ['P = C·U_{DD}²·f', '电压影响最大'], ['开漏 + 上拉 = 线与', 'I²C 就是这样'], ['三态：同一时刻只使能一个', '否则冲突'], ['不用的输入接 U_{DD} 或地', '不许悬空']],
    quiz: [
      { q: 'CMOS 反相器输入为高电平时，导通的是哪只管子？', o: ['PMOS', 'NMOS', '两只都导通'], a: 1, why: 'NMOS 栅极为高时导通，把输出拉到地。' },
      { q: '后级要高于 U_{IH} = 3.5 V 才算 1，前级保证送出至少 U_{OH} = 4.4 V。高电平噪声容限（多出来的余量）是多少？', o: ['0.9 V', '4.4 V', '7.9 V'], a: 0, why: 'NM_H = 4.4 − 3.5 = 0.9 V。' },
      { q: '时钟频率减半，动态功耗？', o: ['减半', '变为四分之一', '不变'], a: 0, why: '与频率成正比。' },
      { q: '下列哪种输出可以直接并在一根线上（不加任何控制）？', o: ['普通推挽输出', '开漏输出加上拉电阻'], a: 1, why: '开漏只能拉低，不会互相顶。' }
    ]
  });
})();
