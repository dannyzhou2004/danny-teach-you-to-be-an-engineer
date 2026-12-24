/* 第 14 章 功率放大 */
(function () {
  const f = U.f, C = U.C, PI = Math.PI;
  const R = (id, at, l, txt, extra) => Object.assign({ id, k: 'R', at, l, txt: txt || '', v: 1000 }, extra);
  const T = (at, t, an, cls, id) => ({ id, at, t, an: an || 'middle', cls: cls || '' });
  const sch = o => Object.assign({ min: 12, color: false, dots: false }, o);

  Course.chapter({
    id: 'ch14', n: 14, t: '功率放大', de: 'Leistungsverstärker', s: '甲类、乙类、甲乙类，效率、管耗、散热',
    h: '功率放大：把电源的功率尽量多地交给负载',
    lede: ['算功放就是算三笔账：负载得到多少 P_o，电源付出多少 P_V，差额 P_V − P_o 全部变成管子的热。然后按最坏情况选管子和散热器，再处理交越失真。', '喇叭要的是"力气"。一直开着水龙头等着用（甲类）很浪费；两个人轮流推拉（乙类）省力，但交接时会漏一拍；让两人都稍微扶着（甲乙类）就顺了。'],
    learn: '../index.html#ch14',
    kp: ['功放的分类', '甲类功放的效率', '乙类推挽的功率和效率', '交越失真', '甲乙类偏置', '管耗', '功放管的选择', 'OTL和BTL', '复合管', '散热设计', 'D类功放', '功放的故障'],
    sum: 'OCL 乙类：P_om = (V_CC − U_CES)²/(2R_L)，η = (π/4)·U_om/V_CC，每管最大管耗约 0.2 P_om，出现在中等偏大的输出；偏置成甲乙类消除交越失真。',
    sumS: '没给喇叭的都变成热；最烫的时候不是最响的时候。',
    cheat: [
      ['P_o = U_{om}²/(2R_L)', '正弦输出功率'],
      ['P_V = 2V_CC·U_{om}/(πR_L)', '双电源乙类的电源功率'],
      ['η = (π/4)·U_{om}/V_CC', '最大 78.5 %'],
      ['P_{T1max} = V_CC²/(π²R_L) ≈ 0.2 P_{om}', '每管最大管耗，U_om ≈ 0.64 V_CC'],
      ['P_CM > 0.2 P_{om}，U_CEO > 2V_CC，I_CM > V_CC/R_L', '选管三条'],
      ['U_{CE} = (1 + R_1/R_2)·U_{BE}', 'U_BE 倍增偏置电路'],
      ['β ≈ β_1·β_2', '复合管'],
      ['T_j = T_a + P_T·(R_{θjc} + R_{θcs} + R_{θsa})', '结温']
    ]
  });

  /* ---------- 图 ---------- */
  const waves = (el, rows, T1, unit, h) => Fig.cv(el, rows.length * (h || 112) + 26, (c, i) => {
    const x = c.ctx, L = 46, W = c.w - L - 12, H = h || 112;
    rows.forEach((r, k) => {
      const F = U.frame(x, { x: L, y: 8 + k * H, w: W, h: H - 20 }, { xr: [0, T1], yr: r.yr, ylabel: r.t, ny: 4, noxlab: k < rows.length - 1, xlabel: k === rows.length - 1 ? unit : '' });
      U.hline(x, F, 0, C.line, null, 1);
      if (i >= (r.from === undefined ? -1 : r.from)) { F.clip(); Fig.curve(x, F, r.f, 0, T1, C[r.c || 'blue'], 2.4, null, 600); F.unclip(); }
      if (r.note) r.note(x, F, i);
    });
  });
  /* 互补推挽。o: { ab: 二极管偏置, otl: 单电源加电容, rl: 文字 } */
  const ppSpec = o => {
    const s = sch({ w: 20, h: 15, gnd: [[2, 11], [16, 11]].concat(o.otl ? [[10, 13]] : []), wires: [[[2, 7], [8, 7]], [[8, 4], [8, 4]], [[10, 6], [10, 7]], [[10, 7], [10, 8]]], parts: [{ id: 'us', k: 'AC', at: [2, 7, 2, 11], l: 'u_i', v: 1, side: -1 }, { id: 'T1', k: 'NPN', at: [8, 4] }, { id: 'T2', k: 'PNP', at: [8, 10] }, R('RL', [16, 7, 16, 11], 'R_L', o.rl)], notes: [T([10, 1.3], o.otl ? 'V_CC' : '+V_CC')] });
    s.wires.splice(1, 1);
    if (!o.otl) s.notes.push(T([10, 13.6], '−V_CC'));
    if (o.otl) { s.wires.push([[10, 12], [10, 13]]); s.wires.push([[10, 7], [11, 7]], [[15, 7], [16, 7]]); s.parts.push({ id: 'C', k: 'C', at: [11, 7, 15, 7], l: 'C', txt: '', v: 1 }); }
    else s.wires.push([[10, 7], [16, 7]]);
    if (o.ab) s.parts.push({ id: 'D1', k: 'D', at: [8, 4, 8, 7], l: 'D_1', v: 1, side: -1 }, { id: 'D2', k: 'D', at: [8, 7, 8, 10], l: 'D_2', v: 1, side: -1 });
    else s.wires.push([[8, 4], [8, 7]], [[8, 7], [8, 10]]);
    if (o.ab) { s.parts.push(R('Ra', [8, 1, 8, 4], 'R', '', { side: -1 }), R('Rb', [8, 10, 8, 13], 'R', '', { side: -1 })); s.wires.push([[8, 1], [10, 1]], [[10, 1], [10, 2]], [[8, 13], [10, 13]], [[10, 12], [10, 13]]); s.notes = [T([10, 0.3], o.otl ? 'V_CC' : '+V_CC'), T([10, 13.8], '−V_CC')]; }
    return s;
  };
  const powerFig = (el, V, RL, pts) => Fig.cv(el, 230, (c, i) => {
    const x = c.ctx, L = 46, W = c.w - L - 14;
    const pv = a => 2 * V * V * a / (PI * RL), po = a => (V * a) ** 2 / (2 * RL), pt = a => (pv(a) - po(a)) / 2;
    const top = pv(1) * 1.12;
    const F = U.frame(x, { x: L, y: 14, w: W, h: 186 }, { xr: [0, 1], yr: [0, top], xlabel: 'U_{om}/V_CC', ylabel: 'P / W', ny: 4 });
    F.clip(); [[pv, 'ink', 0, 'P_V'], [po, 'blue', 0, 'P_o'], [pt, 'red', 1, 'P_{T1}']].forEach(([fn, col, from]) => { if (i >= from) Fig.curve(x, F, fn, 0, 1, C[col], 2.4); }); F.unclip();
    U.text(x, 'P_V', F.X(0.66), F.Y(pv(0.66)) - 11, C.ink, 'right', 12, 700);
    U.text(x, 'P_o', F.X(0.9), F.Y(po(0.9)) - 12, C.blue, 'right', 12, 700);
    if (i >= 1) U.text(x, 'P_{T1}', F.X(0.3), F.Y(pt(0.3)) - 11, C.red, 'right', 12, 700);
    if (i >= 2) { U.vline(x, F, 2 / PI, C.red, [4, 4], 1.3); U.dot(x, F, 2 / PI, pt(2 / PI), C.red, 4.5); U.text(x, f(pt(2 / PI), 1) + ' W', F.X(2 / PI) + 6, F.Y(pt(2 / PI)) - 10, C.red, 'left', 12, 700); }
  });

  Drill.add('ch14', [
    /* ---------- 基础 ---------- */
    {
      id: 'classes', lv: 1, kp: ['功放的分类', 'D类功放'], t: '从集电极电流认类别',
      stem: '下面是四个功放中一只输出管的集电极电流波形（输入都是正弦）。分别属于哪一类？另外，靠电池供电的小音箱最常用哪一类？',
      fig: el => waves(el, [['①', t => 1 + 0.8 * Math.sin(2 * PI * t)], ['②', t => Math.max(0, 1.6 * Math.sin(2 * PI * t))], ['③', t => Math.max(0, 0.25 + 1.45 * Math.sin(2 * PI * t))], ['④', t => Math.max(0, 2.4 * Math.sin(2 * PI * t) - 1.3)]].map(([n, fn]) => ({ t: n + ' i_C', f: fn, yr: [-0.3, 2.1] })), 2, 't / T', 88),
      ask: [
        { q: '①', o: ['甲类', '乙类', '甲乙类', '丙类'], a: 0, why: ['', '乙类只导通半周。', '甲乙类有一段时间截止。', '丙类导通不到半周。'] },
        { q: '②', o: ['甲类', '乙类', '甲乙类', '丙类'], a: 1, why: ['甲类整周导通。', '', '甲乙类导通时间比半周长。', '丙类导通时间比半周短。'] },
        { q: '③', o: ['甲类', '乙类', '甲乙类', '丙类'], a: 2, why: ['有一段电流为 0。', '导通时间比半周长一点。', '', '导通时间超过半周。'] },
        { q: '④', o: ['甲类', '乙类', '甲乙类', '丙类'], a: 3, why: ['大部分时间截止。', '导通明显不到半周。', '导通明显不到半周。', ''] },
        { q: '电池供电的小音箱', o: ['甲类', '乙类', 'D 类（开关功放）'], a: 2, why: ['静态也耗大电流。', '有交越失真，效率仍不够高。', ''] }
      ],
      hint: ['看一个周期里电流不为 0 的时间占多少。'],
      sol: [
        ['按导通角分类', '整周导通（360°）是甲类；半周（180°）是乙类；比半周长一点是甲乙类；不到半周是丙类。'],
        ['① 到 ④', '① 电流一直大于 0：甲类。② 正好半周：乙类。③ 多一点：甲乙类。④ 只有尖顶：丙类，只能配谐振回路用在射频。'],
        ['失真与效率', '导通角越小，静态浪费越少、效率越高，单管波形缺得也越多；缺的部分靠另一只管子或谐振回路补。'],
        ['D 类', '管子只工作在全开和全关两个状态，开着时电压几乎为 0、关着时电流几乎为 0，自身发热很小，效率可超过 90 %。输入信号与三角波比较得到 PWM，再经 LC 滤波还原。']
      ],
      way: '功放类别 = 导通角。',
      trap: '把甲乙类当成甲类：甲乙类静态电流很小，大部分时间一只管子是截止的。'
    },
    {
      id: 'classa', lv: 1, kp: ['甲类功放的效率'], t: '甲类：不出声也发热',
      vars: { V: [12, 20, 9], R: [100, 50, 16] },
      calc: v => ({ Iq: v.V / (2 * v.R) * 1000, Pv: v.V * v.V / (2 * v.R), Po: v.V * v.V / (8 * v.R), Pidle: v.V * v.V / (4 * v.R) }),
      stem: v => $t`甲类放大级：电源 ${v.V} V，集电极负载（即输出负载）${v.R} Ω，忽略饱和压降，Q 点取在负载线中点。求静态电流、电源功率、最大正弦输出功率、效率，以及没有信号时管子的功耗。`,
      fig: (el, v) => Fig.cv(el, 220, (c, i) => {
        const x = c.ctx, L = 52, W = c.w - L - 16, Im = v.V / v.R * 1000;
        const F = U.frame(x, { x: L, y: 14, w: W, h: 176 }, { xr: [0, v.V * 1.08], yr: [0, Im * 1.15], xlabel: 'u_CE / V', ylabel: 'i_C / mA', ny: 4 });
        Fig.wire(x, [[F.X(0), F.Y(Im)], [F.X(v.V), F.Y(0)]], C.ink, 2);
        if (i < 0) return;
        U.dot(x, F, v.V / 2, Im / 2, C.blue, 5); U.text(x, 'Q', F.X(v.V / 2) + 9, F.Y(Im / 2) - 9, C.blue, 'left', 13, 700);
        if (i >= 2) { Fig.wire(x, [[F.X(0), F.Y(Im)], [F.X(v.V), F.Y(0)]], C.red, 3.5); U.text(x, $t`摆幅 ±${f(v.V / 2, 1)} V`, F.X(v.V / 2) - 14, F.Y(Im / 2) + 24, C.red, 'right', 12, 700); }
      }),
      ask: [{ l: 'I_{CQ} =', a: v => v.Iq, u: 'mA' }, { l: 'P_V =', a: v => v.Pv, u: 'W' }, { l: 'P_{om} =', a: v => v.Po, u: 'W' }, { l: 'η =', a: () => 25, u: '%' }, { l: $t('无信号时管子功耗') + ' =', a: v => v.Pidle, u: 'W' }],
      hint: ['Q 点在负载线中点：U_CEQ = V_CC/2。', '最大摆幅峰值是 V_CC/2。'],
      sol: [
        ['静态工作点', v => $t`<span class="f">U_{CEQ} = V_CC/2 = ${f(v.V / 2, 1)} V，I_{CQ} = (V_CC − U_{CEQ})/R = ${f(v.Iq, 1)} mA</span>`],
        ['电源功率', v => $t`正弦摆动时平均电流仍是 I_{CQ}，所以电源功率和有没有信号无关：<span class="f">P_V = V_CC·I_{CQ} = ${f(v.Pv, 3)} W</span>`],
        ['最大输出', v => $t`电压峰值最多 V_CC/2：<span class="f">P_{om} = (V_CC/2)²/(2R) = V_CC²/(8R) = ${f(v.Po, 3)} W，η = P_{om}/P_V = 25 %</span>`],
        ['静态时管子最热', v => $t`无信号时：<span class="f">P_T = U_{CEQ}·I_{CQ} = V_CC²/(4R) = ${f(v.Pidle, 3)} W = 2 P_{om}</span>输出越大，管子反而越凉。`]
      ],
      chk: '甲类电阻负载的效率上限 25 %，用变压器耦合可到 50 %。',
      way: '甲类：静态功耗固定，是最大输出功率的两倍。',
      trap: '以为没有输入就不耗电。'
    },
    {
      id: 'ocl', lv: 1, kp: ['乙类推挽的功率和效率'], t: 'OCL：最大输出功率和效率',
      vars: { V: [12, 15, 24], RL: [8, 8, 4], Us: [1, 2, 1] },
      calc: v => { const Um = v.V - v.Us, Po = Um * Um / (2 * v.RL), Pv = 2 * v.V * Um / (PI * v.RL); return { Um, Po, Pv, eta: Po / Pv * 100 }; },
      stem: v => $t`OCL 互补对称电路：±V_CC = ±${v.V} V，R_L = ${v.RL} Ω，管子饱和压降 U_CES = ${v.Us} V。输入足够大，求最大不失真输出功率、此时的电源功率和效率。`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.hl(d, ppSpec({ rl: v.RL + ' Ω' }), [['T1', 'RL'], ['T1', 'T2'], []]),
        d => waves(d, [{ t: 'u_o / V', f: t => v.Um * Math.sin(2 * PI * t), yr: [-v.V * 1.25, v.V * 1.25], from: 0, note: (x, F, i) => { if (i < 0) return; [v.V, -v.V].forEach(y => U.hline(x, F, y, C.gold, [5, 4], 1.4)); U.text(x, '±V_CC', F.box.x + F.box.w - 4, F.Y(v.V) - 9, C.gold, 'right', 12, 700); } }], 2, 't / T', 140)
      ]),
      ask: [{ l: 'P_{om} =', a: v => v.Po, u: 'W' }, { l: 'P_V =', a: v => v.Pv, u: 'W' }, { l: 'η =', a: v => v.eta, u: '%' }],
      hint: ['输出峰值最多到 V_CC − U_CES。', '每个电源只在半个周期供电，电流是半个正弦。'],
      sol: [
        ['最大输出幅度', v => $t`射极跟随器的输出最高到电源减去饱和压降：<span class="f">U_{om} = V_CC − U_CES = ${v.Um} V</span>`],
        ['输出功率', v => $t`<span class="f">P_{om} = U_{om}²/(2R_L) = ${v.Um}² / (2 × ${v.RL}) = ${f(v.Po, 2)} W</span>`],
        ['电源功率', v => $t`每个电源的平均电流是半波正弦的平均值 U_om/(πR_L)，两个电源合计：<span class="f">P_V = 2V_CC·U_{om}/(πR_L) = ${f(v.Pv, 2)} W</span>`],
        ['效率', v => $t`<span class="f">η = P_o/P_V = (π/4)·U_{om}/V_CC = ${f(v.eta, 1)} %</span>只有 U_CES = 0 时才到 78.5 %。`]
      ],
      way: '三步：U_om → P_o → P_V，效率是两者之比。',
      trap: '把峰值当有效值，功率算大一倍。'
    },
    {
      id: 'cross', lv: 1, kp: ['交越失真', '甲乙类偏置'], t: '小信号时的"台阶"',
      vars: { Um: [1, 2, 5] },
      calc: v => ({ peak: v.Um - 0.6, dead: 2 / PI * Math.asin(0.6 / v.Um) * 100 }),
      stem: v => $t`乙类推挽级（两基极直接相连），管子导通电压按 0.6 V 计，导通后射极跟随。输入正弦峰值 ${v.Um} V。输出峰值约多少？一个周期里两只管子都不导通的时间占百分之几？`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.sch(d, ppSpec({ rl: '8 Ω' }), (S, i) => S.light(i >= 0 ? ['T1', 'T2'] : [])),
        d => waves(d, [{ t: 'u_i / V', f: t => v.Um * Math.sin(2 * PI * t), yr: [-v.Um * 1.25, v.Um * 1.25], note: (x, F) => { [0.6, -0.6].forEach(y => U.hline(x, F, y, C.gold, [4, 4], 1.3)); } }, { t: 'u_o / V', f: t => { const u = v.Um * Math.sin(2 * PI * t); return u > 0.6 ? u - 0.6 : u < -0.6 ? u + 0.6 : 0; }, yr: [-v.Um * 1.25, v.Um * 1.25], c: 'red', from: 0 }], 2, 't / T')
      ]),
      ask: [{ l: $t('输出峰值') + ' =', a: v => v.peak, u: 'V' }, { l: $t('两管都截止的时间占比') + ' =', a: v => v.dead, u: '%', tol: 0.03 }, { q: '要消除它，应当', o: ['给两基极之间加约 1.2 V 偏置，使两管静态微导通', '提高电源电压', '在输出端并一只电容'], a: 0, why: ['', '死区由 U_BE 决定，和电源无关。', '电容只能滤高频，填不平台阶。'] }],
      hint: ['输入在 −0.6～+0.6 V 之间时输出为 0。', '解 U_m·sin θ = 0.6 V。'],
      sol: [
        ['为什么有台阶', '发射结要约 0.6 V 才导通。输入在 ±0.6 V 之内时两只管子都截止，输出是 0。'],
        ['输出峰值', v => $t`<span class="f">${v.Um} − 0.6 = ${f(v.peak, 1)} V</span>`],
        ['死区占比', v => $t`每个过零点两侧各占角度 θ₀ = arcsin(0.6/${v.Um}) = ${f(Math.asin(0.6 / v.Um) * 180 / PI, 1)}°，一个周期两个过零点：<span class="f">占比 = 4θ₀/360° = ${f(v.dead, 1)} %</span>信号越小占比越大，所以小音量时最难听。`],
        ['甲乙类', '用两只二极管（或 U_BE 倍增电路）给两基极之间垫上约两个 U_BE，让两管在过零处都微微导通。']
      ],
      way: '交越失真看小信号；大信号时它被掩盖。',
      trap: '以为音量越大失真越明显。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'heat', lv: 2, kp: ['管耗', '乙类推挽的功率和效率'], t: '什么时候管子最热',
      vars: { V: [15, 24, 20], RL: [8, 8, 4] },
      calc: v => ({ Pom: v.V * v.V / (2 * v.RL), Ux: 2 * v.V / PI, Pmax: v.V * v.V / (PI * PI * v.RL), Pfull: (2 * v.V * v.V / (PI * v.RL) - v.V * v.V / (2 * v.RL)) / 2 }),
      stem: v => $t`OCL 乙类电路，±${v.V} V，R_L = ${v.RL} Ω，忽略 U_CES。求理想最大输出功率；每只管子管耗最大时的输出幅度和管耗值；输出最大时每管管耗又是多少？`,
      fig: (el, v) => powerFig(el, v.V, v.RL),
      ask: [{ l: 'P_{om} =', a: v => v.Pom, u: 'W' }, { l: $t('管耗最大时') + ' U_{om} =', a: v => v.Ux, u: 'V' }, { l: 'P_{T1max} =', a: v => v.Pmax, u: 'W' }, { l: $t('满输出时每管管耗') + ' =', a: v => v.Pfull, u: 'W' }],
      hint: ['管耗 = (电源功率 − 输出功率)/2。', '把它写成 U_om 的函数，求导。'],
      sol: [
        ['写出管耗函数', '<span class="f">P_{T1} = (1/2)·[2V_CC·U_{om}/(πR_L) − U_{om}²/(2R_L)]</span>第一项随 U_om 直线增长，第二项按平方增长，差值中间有一个极大值。'],
        ['求极值', v => $t`对 U_om 求导等于 0：<span class="f">U_{om} = 2V_CC/π = ${f(v.Ux, 2)} V ≈ 0.64 V_CC</span>代回：<span class="f">P_{T1max} = V_CC²/(π²R_L) = ${f(v.Pmax, 2)} W</span>`],
        ['和最大输出功率比', v => $t`<span class="f">P_{om} = V_CC²/(2R_L) = ${f(v.Pom, 2)} W，P_{T1max}/P_{om} = 2/π² ≈ 0.2</span>`],
        ['满输出时', v => $t`<span class="f">P_{T1} = ${f(v.Pfull, 2)} W</span>比最大管耗小。散热器按 ${f(v.Pmax, 2)} W 设计，而不是按最响时设计。`]
      ],
      way: '记结论：每管最大管耗 ≈ 0.2 P_om，在 0.64 V_CC 处。',
      trap: '按满输出时的管耗选散热器。'
    },
    {
      id: 'select', lv: 2, kp: ['功放管的选择', '乙类推挽的功率和效率'], t: '按目标功率定电源、选管子',
      vars: { P: [20, 50, 10], RL: [8, 8, 4], Us: [2, 2, 1] },
      calc: v => { const V = Math.sqrt(2 * v.P * v.RL) + v.Us; return { V, Icm: V / v.RL, Uceo: 2 * V, Pcm: V * V / (PI * PI * v.RL) }; },
      stem: v => $t`要做一个 OCL 功放：${v.RL} Ω 负载上输出 ${v.P} W，U_CES = ${v.Us} V。求所需的每路电源电压 V_CC，以及功放管的 I_CM、U_CEO、P_CM 下限（按理论值，不含余量）。`,
      fig: (el, v) => Fig.hl(el, ppSpec({ rl: v.RL + ' Ω' }), [['RL'], ['T1', 'RL'], ['T2'], ['T1', 'T2']]),
      ask: [{ l: 'V_CC =', a: v => v.V, u: 'V' }, { l: 'I_{CM} ≥', a: v => v.Icm, u: 'A' }, { l: 'U_{CEO} ≥', a: v => v.Uceo, u: 'V' }, { l: 'P_{CM} ≥', a: v => v.Pcm, u: 'W' }, { q: '实际选型时应该', o: ['在每项下限上再留余量（常取 1.5～2 倍）', '正好等于下限', '只看 P_CM'], a: 0, why: ['', '电源波动、喇叭感性负载都会超过理论值。', '耐压和电流同样会烧管。'] }],
      hint: ['由 P = U_om²/(2R_L) 反求 U_om。', '一只管子导通到饱和时，另一只承受两倍电源电压。'],
      sol: [
        ['求电源', v => $t`<span class="f">U_{om} = √(2PR_L) = √(2 × ${v.P} × ${v.RL}) = ${f(v.V - v.Us, 2)} V，V_CC = U_{om} + U_CES = ${f(v.V, 2)} V</span>`],
        ['电流', v => $t`考虑输出可能顶到电源：<span class="f">I_{CM} ≥ V_CC/R_L = ${f(v.Icm, 2)} A</span>`],
        ['耐压', v => $t`T1 饱和时输出接近 +V_CC，T2 的集电极在 −V_CC：<span class="f">U_{CEO} ≥ 2V_CC = ${f(v.Uceo, 1)} V</span>`],
        ['功耗', v => $t`<span class="f">P_{CM} ≥ V_CC²/(π²R_L) = ${f(v.Pcm, 2)} W（在装好散热器的条件下）</span>数据手册的 P_CM 通常是壳温 25 °C 时的值，实际壳温高要降额。`]
      ],
      way: '顺序：功率 → 幅度 → 电源 → 三个极限参数。',
      trap: '忘了耐压是两倍电源电压。'
    },
    {
      id: 'otl', lv: 2, kp: ['OTL和BTL'], t: '单电源：OTL 和 BTL',
      vars: { V: [24, 12, 32], RL: [8, 4, 8], fl: [20, 50, 20] },
      calc: v => ({ Po: (v.V / 2 - 1) ** 2 / (2 * v.RL), Cmin: 1e6 / (2 * PI * v.RL * v.fl), Potl: v.V * v.V / (8 * v.RL), Pbtl: v.V * v.V / (2 * v.RL) }),
      stem: v => $t`单电源 ${v.V} V，R_L = ${v.RL} Ω。① OTL 接法，U_CES = 1 V，最大输出功率多少？② 要求下限频率 ${v.fl} Hz，输出电容至少多大？③ 忽略 U_CES，同一电源改用 BTL（两路反相推挽接在负载两端），最大功率是多少？`,
      fig: (el, v) => Fig.hl(el, ppSpec({ otl: true, rl: v.RL + ' Ω' }), [['T1', 'T2'], ['C', 'RL'], []]),
      ask: [{ l: 'P_{om}（OTL） =', a: v => v.Po, u: 'W' }, { l: 'C_{min} =', a: v => v.Cmin, u: 'µF' }, { l: 'P_{om}（BTL） =', a: v => v.Pbtl, u: 'W' }],
      hint: ['OTL 静态时输出点在 V_CC/2，每只管子可用的电压只有一半。', '电容和 R_L 构成高通。', 'BTL 的负载两端电压摆幅加倍。'],
      sol: [
        ['OTL 的有效电源是一半', v => $t`静态时电容充到 V_CC/2，上管用 V_CC − V_CC/2，下管用电容上的电压：<span class="f">U_{om} = V_CC/2 − U_CES = ${v.V / 2 - 1} V，P_{om} = U_{om}²/(2R_L) = ${f(v.Po, 2)} W</span>`],
        ['输出电容', v => $t`电容与 R_L 是高通，截止频率 1/(2πR_LC)：<span class="f">C ≥ 1/(2π × ${v.RL} Ω × ${v.fl} Hz) = ${f(v.Cmin, 0)} µF</span>实际取更大的电解电容。`],
        ['BTL', v => $t`两路反相，负载两端电压差的峰值可达 V_CC：<span class="f">P_{om} = V_CC²/(2R_L) = ${f(v.Pbtl, 2)} W</span>是同电源理想 OTL（${f(v.Potl, 2)} W）的 4 倍，而且不需要输出电容。车载功放常用。`],
        ['代价', 'BTL 要两套功放，负载两端都不能接地；电流加倍，管耗也要重新算。']
      ],
      way: 'OTL：把公式里的 V_CC 换成 V_CC/2。',
      trap: 'BTL 时把示波器探头的地夹到喇叭一端，直接短路输出。'
    },
    {
      id: 'darl', lv: 2, kp: ['复合管'], t: '大功率管 β 太小：用复合管',
      vars: { b1: [80, 100, 60], b2: [20, 30, 25], Im: [2, 1.5, 3] },
      calc: v => ({ beta: v.b1 * v.b2, ib1: v.Im / v.b2 * 1000, ib: v.Im / (v.b1 * v.b2) * 1000 }),
      stem: v => $t`输出级要给负载峰值电流 ${v.Im} A。功率管 β_2 = ${v.b2}，前面配一只 β_1 = ${v.b1} 的小功率管组成复合管。① 只用功率管时前级要给多大基极电流？② 用复合管时 β 约多少、前级只需多少电流？`,
      fig: (el, v) => Fig.hl(el, sch({ w: 16, h: 13, wires: [[[2, 6], [4, 6]], [[6, 8], [9, 8]], [[6, 4], [6, 2]], [[6, 2], [11, 2]], [[11, 2], [11, 6]], [[11, 1], [11, 2]], [[11, 10], [11, 12]]], parts: [{ id: 'T1', k: 'NPN', at: [4, 6] }, { id: 'T2', k: 'NPN', at: [9, 8] }], notes: [T([1.4, 6], 'B', 'end'), T([11, 0.4], 'C'), T([11, 12.6], 'E'), T([3.6, 4.2], 'T_1', 'end', 'b'), T([8.6, 9.6], 'T_2', 'end', 'b')] }), [['T2'], ['T1', 'T2'], ['T1']]),
      ask: [{ l: $t('单管时基极电流') + ' =', a: v => v.ib1, u: 'mA' }, { l: 'β ≈', a: v => v.beta, u: '' }, { l: $t('复合管基极电流') + ' =', a: v => v.ib, u: 'mA' }, { q: '这个复合管的 U_BE 约为', o: ['0.7 V', '1.4 V', '0 V'], a: 1, why: ['两个发射结串联。', '', '总要把两个结都开启。'] }, { q: 'PNP 小管驱动 NPN 功率管组成的复合管，整体等效为', o: ['NPN', 'PNP'], a: 1, why: ['类型由第一只管子决定。', ''] }],
      hint: ['T1 的发射极电流就是 T2 的基极电流。'],
      sol: [
        ['单管', v => $t`<span class="f">I_B = ${v.Im} A / ${v.b2} = ${f(v.ib1, 0)} mA</span>运放和小信号级给不出这么大的电流。`],
        ['复合管', v => $t`T1 把输入电流放大 β_1 倍送进 T2 基极：<span class="f">β ≈ β_1·β_2 = ${v.b1} × ${v.b2} = ${v.beta}，I_B = ${v.Im} A / ${v.beta} = ${f(v.ib, 2)} mA</span>`],
        ['两个代价', '导通要两个 U_BE（约 1.4 V），甲乙类偏置电压也要相应加大；T2 的漏电流会被放大，通常在它的 b-e 间并一只电阻。'],
        ['类型看第一只', '复合管整体是 NPN 还是 PNP，由第一只管子决定。所以可以用同一种大功率 NPN 配不同的小管，做出"准互补"输出级。']
      ],
      way: '复合管：β 相乘，U_BE 相加，类型看首管。',
      trap: '把类型看成由功率管决定。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'sink', lv: 3, kp: ['散热设计', '管耗'], t: '读手册算散热器',
      vars: { P: [15, 8, 25], jc: [1.5, 3, 1], cs: [0.5, 0.5, 0.3], Ta: [40, 50, 40], ja: [62.5, 62.5, 40] },
      calc: v => { const sa = (125 - v.Ta) / v.P - v.jc - v.cs; return { sa, tj0: v.Ta + v.P * v.ja, pfree: (125 - v.Ta) / v.ja }; },
      stem: v => $t`数据手册：结到壳热阻 ${v.jc} °C/W，结到空气（不装散热器）${v.ja} °C/W。最大管耗 ${v.P} W，绝缘垫 ${v.cs} °C/W，机箱内环境温度 ${v.Ta} °C，要求结温不超过 125 °C。① 不装散热器结温会到多少？不装最多能耗散几瓦？② 散热器热阻最大是多少？`,
      fig: (el, v) => Fig.cv(el, 150, (c, i) => {
        const x = c.ctx, W = c.w, y = 70, xs = [34, W * 0.34, W * 0.64, W - 34];
        const temps = [v.Ta + v.P * (v.jc + v.cs + Math.max(0, v.sa)), v.Ta + v.P * (v.cs + Math.max(0, v.sa)), v.Ta + v.P * Math.max(0, v.sa), v.Ta];
        for (let k = 0; k < 3; k++) { Fig.wire(x, [[xs[k], y], [xs[k + 1], y]], C.ink, 2); Fig.block(x, (xs[k] + xs[k + 1]) / 2, y, Math.min(78, (xs[k + 1] - xs[k]) - 34), 34, ['R_{θjc}', 'R_{θcs}', 'R_{θsa}'][k], { hot: i >= 2 && k === 2 }); }
        xs.forEach((px, k) => { x.save(); x.fillStyle = C.ink; x.beginPath(); x.arc(px, y, 4, 0, 7); x.fill(); x.restore(); U.text(x, ['T_j', 'T_c', 'T_s', 'T_a'][k], px, y - 28, C.ink, 'center', 13, 700); if (i >= 2 || k === 3 || (i >= 0 && k === 0)) U.text(x, f(k === 0 ? 125 : temps[k], 0) + ' °C', px, y + 32, C.blue, 'center', 12, 700); });
        U.text(x, $t`热流 P = ${v.P} W →`, W / 2, 130, C.red, 'center', 12, 700);
      }),
      ask: [{ l: $t('不装散热器时') + ' T_j =', a: v => v.tj0, u: '°C' }, { l: $t('不装散热器允许的功耗') + ' =', a: v => v.pfree, u: 'W' }, { l: 'R_{θsa,max} =', a: v => v.sa, u: '°C/W', tol: 0.03 }, { q: '货架上两款散热器热阻分别是计算值的一半和两倍，选', o: ['一半的那款', '两倍的那款', '都可以'], a: 0, why: ['', '热阻越大散热越差，结温超标。', '两倍的那款会超温。'] }],
      hint: ['热阻像电阻一样串联：温差 = 功率 × 热阻。', '总热阻允许值 = (T_jmax − T_a)/P。'],
      sol: [
        ['把散热看成电路', '功率相当于电流，温差相当于电压，热阻相当于电阻，串联相加。'],
        ['不装散热器', v => $t`<span class="f">T_j = T_a + P·R_{θja} = ${v.Ta} + ${v.P} × ${v.ja} = ${f(v.tj0, 0)} °C</span>早就烧毁了（125 °C 是上限）。裸管最多：<span class="f">(125 − ${v.Ta}) / ${v.ja} = ${f(v.pfree, 2)} W</span>`],
        ['允许的总热阻', v => $t`<span class="f">(125 − ${v.Ta}) / ${v.P} = ${f((125 - v.Ta) / v.P, 2)} °C/W，R_{θsa} ≤ 总热阻 − ${v.jc} − ${v.cs} = ${f(v.sa, 2)} °C/W</span>`],
        ['实际考虑', '散热器手册给的热阻通常是竖直放置、自然对流的值；放在闷着的机箱里要再加余量，或加风扇。绝缘垫和硅脂别忘了装。']
      ],
      chk: v => $t`代回：${v.Ta} + ${v.P} × (${v.jc} + ${v.cs} + ${f(v.sa, 2)}) = 125 °C。`,
      way: '散热题：写热阻链，反求未知的那一段。',
      trap: '忘了环境温度是机箱里的温度，不是房间 25 °C。'
    },
    {
      id: 'fault', lv: 3, kp: ['甲乙类偏置', '功放的故障', '交越失真'], t: '偏置电路和三种故障',
      vars: { Ub: [1.2, 1.3, 1.5] },
      calc: v => ({ R1: v.Ub / 0.6 - 1 }),
      stem: v => $t`某 OCL 功放用 U_BE 倍增电路代替两只二极管：需要两基极间电压 ${v.Ub} V，偏置管 U_BE = 0.6 V，R_2（b-e 之间）= 1 kΩ。① R_1（c-b 之间）取多大？② 再判断三个故障。`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.sch(d, sch({ w: 16, h: 14, wires: [[[5, 2], [8, 2]], [[5, 2], [5, 3]], [[8, 2], [8, 5]], [[8, 9], [8, 11]], [[8, 11], [5, 11]], [[5, 7], [6, 7]], [[8, 1], [8, 2]], [[8, 11], [8, 12]]], parts: [R('R1', [5, 3, 5, 7], 'R_1', '?', { side: -1 }), R('R2', [5, 7, 5, 11], 'R_2', '1 kΩ', { side: -1 }), { id: 'Q', k: 'NPN', at: [6, 7] }], notes: [T([8, 0.4], '接 T_1 基极'), T([8, 12.8], '接 T_2 基极'), T([11, 7], 'U_{CE}', 'start', 'b')] }), (S, i) => { S.label('R1', i >= 1 ? f(v.R1, 2) + ' kΩ' : '?'); S.light(i === 0 ? ['Q', 'R2'] : i === 1 ? ['R1'] : []); }),
        d => Fig.hl(d, ppSpec({ ab: true, rl: '8 Ω' }), [[], [], ['D1', 'D2'], ['T1', 'T2']])
      ]),
      ask: [{ l: 'R_1 =', a: v => v.R1, u: 'kΩ' },
        { q: '故障甲：小音量时发"沙"，示波器上过零处有台阶', o: ['偏置电路短路（两基极间电压接近 0）', '偏置电路开路', '电源电压偏高'], a: 0, why: ['', '开路时偏置过大，不会出现台阶。', '电源高只影响最大功率。'] },
        { q: '故障乙：不接信号两只功率管就很烫，电源电流很大', o: ['偏置电压过高（如 R_2 开路或二极管开路）', '喇叭开路', '输入耦合电容开路'], a: 0, why: ['', '喇叭开路时没有负载电流，管子不会因此发烫。', '没有输入信号更不会发热。'] },
        { q: '故障丙：一接喇叭就有很大的"嗡"声，断开喇叭量输出端直流电压接近 +V_CC', o: ['上管击穿短路（或下管开路、直流反馈断开）', '偏置略偏小', '散热器没装'], a: 0, why: ['', '偏置略小只造成交越失真。', '散热问题不会让输出停在电源上。'] }],
      hint: ['偏置管的 U_BE 固定，R_2 上的电流确定，同一电流流过 R_1。', 'OCL 输出静态应为 0 V。'],
      sol: [
        ['倍增关系', v => $t`忽略基极电流，R_1、R_2 串联分 U_CE，R_2 上恰好是 U_BE：<span class="f">U_{CE} = (1 + R_1/R_2)·U_{BE} → R_1 = (${v.Ub}/0.6 − 1) × 1 kΩ = ${f(v.R1, 2)} kΩ</span>实际用电位器，从最小电压开始往上调静态电流。`],
        ['为什么用它', '偏置电压可调，偏置管贴在散热器上，功率管越热、U_BE 越小，偏置电压也跟着减小，抑制热失控。发射极上的零点几欧电阻同样起稳定作用。'],
        ['故障甲、乙', '台阶 = 偏置太小；静态发烫 = 偏置太大。两者正好相反。调试前先把偏置调到最小，串电流表再慢慢加。'],
        ['故障丙', 'OCL 直接耦合，输出直流应接近 0 V。停在电源电压上说明某只管子短路或反馈断了；这时接喇叭会烧音圈，实际功放都带直流保护继电器。']
      ],
      way: '功放维修先量输出直流、再量静态电流、最后看波形。',
      trap: '不接假负载、不量直流就直接接喇叭试。'
    }
  ]);
})();
