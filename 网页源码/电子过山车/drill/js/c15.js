/* 第 15 章 直流电源 */
(function () {
  const f = U.f, C = U.C, PI = Math.PI, SQ2 = Math.SQRT2;
  const R = (id, at, l, txt, extra) => Object.assign({ id, k: 'R', at, l, txt: txt || '', v: 1000 }, extra);
  const T = (at, t, an, cls, id) => ({ id, at, t, an: an || 'middle', cls: cls || '' });
  const sch = o => Object.assign({ min: 12, color: false, dots: false }, o);

  Course.chapter({
    id: 'ch15', n: 15, t: '直流电源', de: 'Netzteil und Spannungsregler', s: '整流、滤波、稳压，线性与开关',
    h: '直流电源：从插座里的交流到电路要的稳定直流',
    lede: ['一台线性电源按顺序算：变压器给多少 U_2，整流后峰值多少，电容放电掉多少（纹波），稳压器最低还有没有余量、最高要烧掉多少功率。故障也沿这条链一级一级量。', '插座给的电一会儿往前一会儿往后。整流是装单向门，滤波是用水缸把一阵一阵的水存起来，稳压是在出口装一个自动阀门。'],
    learn: '../index.html#ch15',
    kp: ['直流电源的组成', '半波与全波整流', '桥式整流', '整流二极管的选择', '电容滤波', '纹波与滤波电容', '电感和π型滤波', '稳压管稳压', '串联型稳压', '调整管的功耗与散热', '稳压器的保护', '三端稳压器', 'LDO', '开关电源', '电源故障排查'],
    sum: '降压 → 整流 → 滤波 → 稳压。桥式加电容：带载约 1.2 U_2，空载 √2 U_2，纹波 I/(2fC)；线性稳压的损耗是 (U_I − U_O)·I_O，压差大、电流大时改用开关电源。',
    sumS: '先量稳压前面，再量后面。',
    cheat: [
      ['U_{O} = 0.45 U_2；0.9 U_2', '半波；全波和桥式（纯电阻负载）'],
      ['U_{RM} = √2 U_2', '桥式每只二极管的最大反向电压'],
      ['U_O ≈ 1.2 U_2（空载 √2 U_2）', '桥式加电容滤波'],
      ['ΔU ≈ I_O/(2fC)', '纹波峰峰值，f 是电网频率'],
      ['R_{min} = (U_{Imax} − U_Z)/(I_{Zmax} + I_{Lmin})', '稳压管限流电阻下限'],
      ['R_{max} = (U_{Imin} − U_Z)/(I_{Zmin} + I_{Lmax})', '稳压管限流电阻上限'],
      ['U_O = U_Z·R_{总}/R_{下}', '串联型稳压：总分压电阻比取样点以下电阻'],
      ['U_O = 1.25 V·(1 + R_2/R_1)', 'LM317'],
      ['P = (U_I − U_O)·I_O', '线性稳压器的功耗'],
      ['U_O = D·U_I；U_I/(1 − D)', 'Buck；Boost']
    ]
  });

  /* ---------- 图 ---------- */
  /* 整流（加电容）的波形，t 单位 ms */
  const sim = (U2, RL, Cap, mode) => {
    const dt = 0.05e-3, out = []; let vc = 0;
    for (let k = -4000; k <= 800; k++) {
      const s = SQ2 * U2 * Math.sin(2 * PI * 50 * k * dt), r = mode === 'half' ? Math.max(0, s) : Math.abs(s);
      vc = !Cap ? r : r > vc ? r : vc - vc / (RL * Cap) * dt;
      if (k >= 0) out.push(vc);
    }
    return t => out[Math.max(0, Math.min(800, Math.round(t / 0.05)))];
  };
  const plots = (el, rows, T1, unit, h) => Fig.cv(el, rows.length * (h || 120) + 28, (c, i) => {
    const x = c.ctx, L = 46, W = c.w - L - 14, H = h || 120;
    rows.forEach((r, k) => {
      const F = U.frame(x, { x: L, y: 10 + k * H, w: W, h: H - 24 }, { xr: [0, T1], yr: r.yr, ylabel: r.t, ny: 4, noxlab: k < rows.length - 1, xlabel: k === rows.length - 1 ? unit : '' });
      if (i >= (r.from === undefined ? -1 : r.from)) { F.clip(); (r.fs || [[r.f, r.c || 'blue']]).forEach(([fn, col, dash, from]) => { if (from === undefined || i >= from) Fig.curve(x, F, fn, 0, T1, C[col], 2.4, dash, 800); }); F.unclip(); }
      if (r.note) r.note(x, F, i);
    });
  });
  const bridge = o => {
    const s = sch({ w: 23, h: 14, gnd: [[15, 11]], wires: [[[3, 5], [5, 5]], [[5, 5], [5, 7]], [[5, 7], [7, 7]], [[3, 9], [4, 9]], [[4, 9], [4, 12]], [[4, 12], [13, 12]], [[13, 12], [13, 7]], [[13, 7], [11, 7]], [[7, 3], [11, 3]], [[11, 3], [15, 3]], [[15, 3], [20, 3]], [[7, 11], [11, 11]], [[11, 11], [15, 11]], [[15, 11], [20, 11]]], parts: [{ id: 'us', k: 'AC', at: [3, 5, 3, 9], l: 'u_2', v: 1, side: -1 }, { id: 'D1', k: 'D', at: [7, 7, 7, 3], l: 'D_1', v: 1 }, { id: 'D2', k: 'D', at: [11, 7, 11, 3], l: 'D_2', v: 1 }, { id: 'D3', k: 'D', at: [7, 11, 7, 7], l: 'D_3', v: 1 }, { id: 'D4', k: 'D', at: [11, 11, 11, 7], l: 'D_4', v: 1 }, R('RL', [20, 3, 20, 11], 'R_L', o.rl)], notes: [T([20, 2.2], 'u_o')] });
    if (o.cap !== undefined) s.parts.push({ id: 'C', k: 'C', at: [15, 3, 15, 11], l: 'C', txt: o.cap, v: 1 });
    return s;
  };
  /* 串联型稳压 */
  const regSpec = o => sch({
    w: 24, h: 21, gnd: [[3, 9], [17, 20], [21, 12]],
    wires: [[[3, 2], [12, 2]], [[12, 2], [12, 4]], [[3, 5], [5, 5]], [[5, 7], [5, 14]], [[5, 14], [17, 14]], [[12, 8], [17, 8]], [[17, 8], [21, 8]]],
    parts: [R('Rz', [3, 2, 3, 5], 'R', '', { side: -1 }), { id: 'DZ', k: 'ZD', at: [3, 9, 3, 5], l: 'D_Z', txt: o.uz, v: 1, side: -1 }, { id: 'A', k: 'OP', at: [5, 6], np: true }, { id: 'T', k: 'NPN', at: [10, 6], l: 'T' }, R('R1', [17, 8, 17, 11], 'R_1', o.r1), R('Ra', [17, 11, 17, 14], 'R_P′', ''), R('Rb', [17, 14, 17, 17], 'R_P″', ''), R('R2', [17, 17, 17, 20], 'R_2', o.r2), R('RL', [21, 8, 21, 12], 'R_L', '')],
    notes: [T([3, 1.2], '+U_I'), T([21, 7.2], 'U_O')]
  });

  Drill.add('ch15', [
    /* ---------- 基础 ---------- */
    {
      id: 'rect', lv: 1, kp: ['半波与全波整流', '桥式整流', '整流二极管的选择'], t: '整流：输出多少，二极管受多大罪',
      vars: { U2: [15, 24, 9], RL: [50, 120, 30] },
      calc: v => ({ Uh: 0.45 * v.U2, Ub: 0.9 * v.U2, Id: 0.9 * v.U2 / v.RL / 2 * 1000, Urm: SQ2 * v.U2 }),
      stem: v => $t`变压器副边 U_2 = ${v.U2} V（有效值），负载 R_L = ${v.RL} Ω，不加滤波电容，二极管按理想的算。求半波整流和桥式整流的输出电压平均值；桥式中每只二极管的平均电流和最大反向电压。`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.hl(d, bridge({ rl: v.RL + ' Ω' }), [[], ['D1', 'D4'], ['D2', 'D3'], ['D1', 'D2', 'D3', 'D4']]),
        d => plots(d, [{ t: 'u_2 / V', f: t => SQ2 * v.U2 * Math.sin(2 * PI * t / 20), yr: [-SQ2 * v.U2 * 1.15, SQ2 * v.U2 * 1.15] }, { t: 'u_o / V', yr: [0, SQ2 * v.U2 * 1.45], from: 0, fs: [[t => SQ2 * v.U2 * Math.abs(Math.sin(2 * PI * t / 20)), 'red'], [() => 0.9 * v.U2, 'ink', [6, 4], 0]], note: (x, F, i) => { if (i >= 0) U.text(x, $t`平均值 ${f(0.9 * v.U2, 1)} V`, F.box.x + F.box.w - 4, F.box.y + 8, C.ink, 'right', 12, 700); } }], 40, 't / ms')
      ]),
      ask: [
        { l: $t('半波 U_O') + ' =', a: v => v.Uh, u: 'V' },
        { l: $t('桥式 U_O') + ' =', a: v => v.Ub, u: 'V' },
        { l: 'I_{D(AV)} =', a: v => v.Id, u: 'mA' },
        { l: 'U_{RM} =', a: v => v.Urm, u: 'V' },
        { q: '改成中心抽头的全波整流（两只二极管，每半个副边仍是 U_2），二极管的最大反向电压', o: ['不变', '变成原来的 2 倍', '变成一半'], a: 1, why: ['截止的那只二极管要承受整个副边两端的电压。', '', '反向电压由整个副边决定，比单个半绕组更高。'] }
      ],
      hint: ['平均值：半波 0.45 U_2，全波 0.9 U_2。', '桥式里四只二极管两两轮流，每只只管一半时间。'],
      sol: [
        ['输出平均值', v => $t`半波只留下正半周，平均值是峰值的 1/π；桥式两个半周都用上，加倍：<span class="f">半波 U_O = 0.45 U_2 = ${f(v.Uh, 2)} V，桥式 U_O = 0.9 U_2 = ${f(v.Ub, 2)} V</span>`],
        ['正半周的电流路径', '副边上端为正时，电流从 D₁ 流到负载顶端，经负载到地，再从 D₄ 回到副边下端。'],
        ['负半周', '换成 D₂、D₃ 导通，电流流过负载的方向没有变，这就是整流。'],
        ['每只二极管的负担', v => $t`负载电流平均 ${f(v.Ub / v.RL * 1000, 0)} mA，两对管子轮流，每只分一半：<span class="f">I_{D(AV)} = I_O/2 = ${f(v.Id, 1)} mA</span>截止的管子承受副边峰值：<span class="f">U_{RM} = √2 U_2 = ${f(v.Urm, 1)} V</span>选管时电流、耐压都要留余量（还要算上电网 +10 %）。`]
      ],
      way: '整流题三个数：平均电压、每管平均电流、反向峰值。',
      trap: '把有效值 U_2 当峰值算耐压。',
      chk: '德国电网 230 V、50 Hz，和中国一样按 50 Hz 算纹波；北美是 120 V、60 Hz。'
    },
    {
      id: 'filter', lv: 1, kp: ['电容滤波', '纹波与滤波电容', '电感和π型滤波'], t: '并上电容以后',
      vars: { U2: [10, 15, 18], RL: [40, 75, 90], Cs: [2200, 1000, 1000] },
      calc: v => { const Uo = 1.2 * v.U2, Io = Uo / v.RL; return { Uo, Io, Cmin: 0.05 / v.RL * 1e6, dU: Io / (100 * v.Cs * 1e-6), Uoc: SQ2 * v.U2 }; },
      stem: v => $t`桥式整流加电容滤波：U_2 = ${v.U2} V，电网 50 Hz，R_L = ${v.RL} Ω。① 带载时输出大约多少伏、负载电流多大？② 按 R_L·C ≥ 5T/2（T = 20 ms）求电容最小值。③ 实际取 C = ${v.Cs} µF，估算纹波峰峰值。④ 负载断开后输出多少伏？`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.hl(d, bridge({ rl: v.RL + ' Ω', cap: v.Cs + ' µF' }), [['C'], ['C', 'RL'], ['C'], []]),
        d => { const w = sim(v.U2, v.RL, v.Cs * 1e-6), top = SQ2 * v.U2 * 1.4; return plots(d, [{ t: 'u_o / V', yr: [0, top], fs: [[t => SQ2 * v.U2 * Math.abs(Math.sin(2 * PI * t / 20)), 'mut', [4, 4]], [w, 'red', null, 0]], note: (x, F, i) => { if (i < 2) return; let lo = 1e9; for (let t = 10; t <= 30; t += 0.05) lo = Math.min(lo, w(t)); U.hline(x, F, lo, C.gold, [5, 4], 1.4); U.hline(x, F, SQ2 * v.U2, C.gold, [5, 4], 1.4); U.text(x, $t`纹波 ≈ ${f(SQ2 * v.U2 - lo, 2)} V`, F.box.x + F.box.w - 4, F.box.y + 8, C.gold, 'right', 12, 700); } }], 40, 't / ms', 170); }
      ]),
      ask: [
        { l: 'U_O ≈', a: v => v.Uo, u: 'V' },
        { l: 'I_O ≈', a: v => v.Io, u: 'A' },
        { l: 'C_{min} =', a: v => v.Cmin, u: 'µF' },
        { l: 'ΔU ≈', a: v => v.dU, u: 'V' },
        { l: $t('空载 U_O') + ' =', a: v => v.Uoc, u: 'V' },
        { q: '滤波电容的耐压应该按什么电压来定', o: ['带载时的 1.2 U_2', '空载且电网偏高时的峰值 1.1·√2 U_2，再留余量', 'U_2 的有效值'], a: 1, why: ['负载一断开电压就升到峰值，会超过这个值。', '', '电容充到的是峰值，不是有效值。'] },
        { q: '负载电流很大（十几安）时，还想减小二极管的电流尖峰，可以用', o: ['更大的电容', '电感滤波或 π 型（LC）滤波', '把二极管换成电阻'], a: 1, why: ['电容越大，充电脉冲越窄越高。', '', '电阻不能整流。'] }
      ],
      hint: ['两次充电之间隔半个周期 10 ms，这段时间电容独自供电。'],
      sol: [
        ['带载电压', v => $t`电容在峰值附近充电，其余时间放电，输出比峰值略低。工程上取：<span class="f">U_O ≈ 1.2 U_2 = ${f(v.Uo, 1)} V，I_O = U_O/R_L = ${f(v.Io, 3)} A</span>`],
        ['电容下限', v => $t`放电时间常数要比充电间隔长得多：<span class="f">C ≥ 5T/(2R_L) = 50 ms / ${v.RL} Ω = ${f(v.Cmin, 0)} µF</span>实际取标准值 ${v.Cs} µF。`],
        ['纹波', v => $t`把放电近似成恒流，10 ms 里掉的电压：<span class="f">ΔU ≈ I_O/(2fC) = ${f(v.Io, 3)} / (100 × ${v.Cs}×10⁻⁶) = ${f(v.dU, 2)} V</span>图上量到的略小，因为电容不用放满 10 ms。`],
        ['空载', v => $t`没有电流放电，电容停在峰值：<span class="f">U_O = √2 U_2 = ${f(v.Uoc, 1)} V</span>耐压要按这个值再加电网偏高的 10 % 来选。`]
      ],
      way: '电容滤波记三个值：1.2 U_2、√2 U_2、I/(2fC)。',
      trap: '有电容还按 0.9 U_2 算，结果电容耐压和后级稳压器都选低了。',
      chk: '二极管只在峰值附近很短的时间里导通，电流是又窄又高的脉冲；上电瞬间电容相当于短路，所以整流桥要看浪涌电流 I_FSM。'
    },
    {
      id: 'zener', lv: 1, kp: ['稳压管稳压'], t: '稳压管的限流电阻怎么取',
      vars: { Ui: [15, 12, 18], Uz: [6.2, 5.1, 9.1], Imin: [5, 5, 5], Imax: [40, 50, 40], IL: [20, 25, 18], Rs: [270, 180, 270] },
      calc: v => ({ Rmin: (1.1 * v.Ui - v.Uz) / v.Imax * 1000, Rmax: (0.9 * v.Ui - v.Uz) / (v.Imin + v.IL) * 1000, Iz: (1.1 * v.Ui - v.Uz) / v.Rs * 1000, P: (1.1 * v.Ui - v.Uz) ** 2 / v.Rs }),
      stem: v => $t`稳压管稳压电路：U_I = ${v.Ui} V ± 10 %，稳压管 U_Z = ${v.Uz} V，工作电流允许范围 ${v.Imin} ～ ${v.Imax} mA；负载电流在 0 ～ ${v.IL} mA 之间变化。求限流电阻 R 的取值范围；取 R = ${v.Rs} Ω 时，稳压管最大电流和电阻最大功耗各是多少？`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.hl(d, sch({ w: 20, h: 11, gnd: [[9, 9], [15, 9]], wires: [[[2, 2], [4, 2]], [[8, 2], [9, 2]], [[9, 2], [15, 2]]], parts: [R('R', [4, 2, 8, 2], 'R', ''), { id: 'DZ', k: 'ZD', at: [9, 9, 9, 2], l: 'D_Z', txt: v.Uz + ' V', v: 1 }, R('RL', [15, 2, 15, 9], 'R_L', (I18N.lang === 'zh' ? '0～' : '0–') + v.IL + ' mA')], notes: [T([1.8, 2.1], 'U_I', 'end'), T([15, 1.2], 'U_O')] }), [['R'], ['DZ'], ['RL', 'DZ'], ['R', 'DZ']]),
        d => Fig.cv(d, 220, (c, i) => {
          const x = c.ctx, L = 46, W = c.w - L - 14, ymax = v.Imax * 1.6, lo = (1.1 * v.Ui - v.Uz) / v.Imax * 1000, hi = (0.9 * v.Ui - v.Uz) / (v.Imin + v.IL) * 1000, xr = [lo * 0.7, hi * 1.3];
          const F = U.frame(x, { x: L, y: 16, w: W, h: 174 }, { xr, yr: [0, ymax], xlabel: 'R / Ω', ylabel: 'I_Z / mA', ny: 4 });
          if (i >= 1) { x.save(); x.fillStyle = 'rgba(40,140,80,.12)'; x.fillRect(F.X(lo), F.box.y, F.X(hi) - F.X(lo), F.box.h); x.restore(); }
          F.clip();
          if (i >= 0) Fig.curve(x, F, r => (1.1 * v.Ui - v.Uz) / r * 1000, xr[0], xr[1], C.red, 2.4);
          if (i >= 1) Fig.curve(x, F, r => (0.9 * v.Ui - v.Uz) / r * 1000 - v.IL, xr[0], xr[1], C.blue, 2.4);
          U.hline(x, F, v.Imax, C.red, [5, 4], 1.3); U.hline(x, F, v.Imin, C.blue, [5, 4], 1.3); F.unclip();
          U.text(x, 'I_{Zmax}', F.box.x + F.box.w - 4, F.Y(v.Imax) - 9, C.red, 'right', 12, 700);
          U.text(x, 'I_{Zmin}', F.box.x + 6, F.Y(v.Imin) - 9, C.blue, 'left', 12, 700);
          if (i >= 1) U.text(x, '可取范围', (F.X(lo) + F.X(hi)) / 2, F.box.y + 10, C.ink, 'center', 12, 700);
        })
      ]),
      ask: [
        { l: 'R_{min} =', a: v => v.Rmin, u: 'Ω' },
        { l: 'R_{max} =', a: v => v.Rmax, u: 'Ω' },
        { l: 'I_{Zmax} =', a: v => v.Iz, u: 'mA' },
        { l: 'P_{Rmax} =', a: v => v.P, u: 'W' },
        { q: '把负载换成电流需求大得多的电路，会发生什么', o: ['稳压管电流变大而发热', '稳压管退出击穿，输出电压下跌', '输出电压升高'], a: 1, why: ['负载多拿电流，留给稳压管的反而变少。', '', '限流电阻上压降变大，输出只会降。'] }
      ],
      hint: ['最危险：U_I 最高而负载断开。最吃力：U_I 最低而负载最重。'],
      sol: [
        ['下限：别烧管子', v => $t`U_I 最高、负载电流为 0 时，电阻上的电流全进稳压管：<span class="f">R_{min} = (1.1 × ${v.Ui} − ${v.Uz}) / ${v.Imax} mA = ${f(v.Rmin, 1)} Ω</span>图中红线必须压在 I_Zmax 以下。`],
        ['上限：别让它退出击穿', v => $t`U_I 最低、负载电流最大时，稳压管分到的最少：<span class="f">R_{max} = (0.9 × ${v.Ui} − ${v.Uz}) / (${v.Imin} + ${v.IL}) mA = ${f(v.Rmax, 1)} Ω</span>图中蓝线要高于 I_Zmin。`],
        ['取值', v => $t`R = ${v.Rs} Ω 落在绿色区间里。负载稍重就会掉出区间，所以稳压管只适合小电流。`],
        ['最坏情况', v => $t`<span class="f">I_{Zmax} = (1.1 U_I − U_Z)/R = ${f(v.Iz, 1)} mA，P_R = (1.1 U_I − U_Z)²/R = ${f(v.P, 3)} W</span>电阻额定功率至少取两倍左右。`]
      ],
      way: '两个极端各列一个式子：一个保护管子，一个保证稳压。',
      trap: '上下限的"最高/最低输入"和"最重/最轻负载"配反。'
    },
    {
      id: 'ic', lv: 1, kp: ['三端稳压器', '调整管的功耗与散热', '稳压器的保护'], t: '7805 为什么烫手',
      vars: { Ui: [10, 15, 24], I: [0.2, 0.4, 0.15] },
      calc: v => { const P = (v.Ui - 5) * v.I; return { P, eta: 500 / v.Ui, Tj: 40 + 60 * P }; },
      stem: v => $t`7805 输入 ${v.Ui} V，输出 5 V、${v.I} A。封装不加散热器时结到环境热阻 60 °C/W，机箱内 40 °C，最高结温 125 °C。求稳压器功耗、效率和不加散热器时的结温。`,
      fig: (el, v) => Fig.cv(el, 210, (c, i) => {
        const x = c.ctx, W = c.w, m = W / 2, bw = Math.min(64, W / 6), y0 = 180, k = 150 / v.Ui;
        const bar = (cx, a, b, col, lab) => { x.save(); x.fillStyle = col; x.fillRect(cx - bw / 2, y0 - b * k, bw, (b - a) * k); x.restore(); U.text(x, lab, cx, y0 - (a + b) / 2 * k, '#fff', 'center', 12, 700); };
        Fig.wire(x, [[m - bw * 2.2, y0], [m + bw * 2.2, y0]], C.ink, 1.5);
        bar(m - bw * 1.1, 0, v.Ui, C.blue, v.Ui + ' V'); U.text(x, 'U_I', m - bw * 1.1, y0 + 14, C.ink, 'center', 12, 700);
        bar(m + bw * 1.1, 0, 5, C.blue, '5 V'); U.text(x, 'U_O', m + bw * 1.1, y0 + 14, C.ink, 'center', 12, 700);
        if (i >= 0) { bar(m + bw * 1.1, 5, v.Ui, C.red, f(v.Ui - 5, 0) + ' V'); U.text(x, '变成热', m + bw * 1.1, y0 - v.Ui * k - 10, C.red, 'center', 12, 700); }
      }),
      ask: [
        { l: 'P =', a: v => v.P, u: 'W' },
        { l: 'η ≈', a: v => v.eta, u: '%' },
        { l: 'T_j =', a: v => v.Tj, u: '°C' },
        { q: '这种情况要不要加散热器（或想别的办法）', o: ['不需要', '需要'], a: v => v.Tj > 125 ? 1 : 0, why: [v => $t`算出的结温是 ${f(v.Tj, 0)} °C，拿它和上限 125 °C 比。`, v => $t`算出的结温是 ${f(v.Tj, 0)} °C，拿它和上限 125 °C 比。`] },
        { q: '真的过热时，常见的 78xx 会', o: ['立刻永久损坏', '内部过热保护动作，输出下降，凉下来再恢复', '输出升到输入电压'], a: 1, why: ['芯片内部有过热和限流保护。', '', '保护动作是把调整管关小。'] }
      ],
      hint: ['稳压器两端的电压乘以电流就是它的功耗。'],
      sol: [
        ['功耗', v => $t`多出来的电压全部落在稳压器上：<span class="f">P = (U_I − U_O)·I_O = (${v.Ui} − 5) × ${v.I} = ${f(v.P, 2)} W</span>`],
        ['效率', v => $t`输入电流约等于输出电流，所以：<span class="f">η ≈ U_O/U_I = ${f(v.eta, 1)} %</span>`],
        ['结温', v => $t`<span class="f">T_j = T_a + P·R_{θja} = 40 + ${f(v.P, 2)} × 60 = ${f(v.Tj, 0)} °C</span>`],
        ['怎么办', '超温时三条路：加散热器；降低输入电压（换抽头、前面加一级开关降压）；直接改用开关稳压模块。芯片输入、输出脚旁各并一个小电容，防止它自激。']
      ],
      way: '线性稳压器先算功耗，再看热阻。',
      trap: '只看电流没超过 1 A 就认为没问题。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'series', lv: 2, kp: ['串联型稳压', '调整管的功耗与散热'], t: '串联型稳压：可调范围和最坏功耗',
      vars: { Uz: [5, 6, 2.5], R1: [2, 1, 3], Rp: [1, 1, 2], R2: [2, 2, 1], Ui: [18, 18, 22], I: [0.5, 1, 0.3] },
      calc: v => { const S = v.R1 + v.Rp + v.R2, lo = S * v.Uz / (v.R2 + v.Rp), hi = S * v.Uz / v.R2; return { lo, hi, Umin: hi + 3, P: (v.Ui - lo) * v.I }; },
      stem: v => $t`图中串联型稳压电路：U_Z = ${v.Uz} V，R_1 = ${v.R1} kΩ，电位器 R_P = ${v.Rp} kΩ（滑动端上下两段记作 R_P′、R_P″），R_2 = ${v.R2} kΩ。① 输出电压的调节范围；② 调整管至少要留 3 V 压差，U_I 最低多少？③ U_I = ${v.Ui} V、负载电流 ${v.I} A 时，调整管的最大功耗（忽略基准和采样支路电流）。`,
      fig: (el, v) => Fig.hl(el, regSpec({ uz: v.Uz + ' V', r1: v.R1 + ' kΩ', r2: v.R2 + ' kΩ' }), [['DZ', 'Rz'], ['R1', 'Ra', 'Rb', 'R2'], ['A', 'T'], ['Ra', 'Rb'], ['T']]),
      ask: [
        { l: 'U_{Omin} =', a: v => v.lo, u: 'V' },
        { l: 'U_{Omax} =', a: v => v.hi, u: 'V' },
        { l: 'U_{Imin} =', a: v => v.Umin, u: 'V' },
        { l: 'P_{Tmax} =', a: v => v.P, u: 'W' },
        { q: '这个电路里的反馈是', o: ['电压串联负反馈', '电流串联负反馈', '电压并联正反馈'], a: 0, why: ['', '取样的是输出电压。', '如果是正反馈，输出不可能稳定。'] },
        { q: 'R_2 虚焊断开后，输出大约', o: ['降到 0', '降到 U_Z 左右', '升到接近 U_I'], a: 1, why: ['运放仍在工作，反相端还能取到输出。', '', '取样电压变高而不是变低，输出被往下压。'] }
      ],
      hint: ['运放在负反馈下：两输入端电压相等，取样点电压 = U_Z。', '滑动端往上，取样比例变大，输出变小。'],
      sol: [
        ['基准', '稳压管经电阻从输入得到偏置，给运放同相端一个几乎不变的电压 U_Z。它只出"标准"，不出力气。'],
        ['取样和输出电压', v => $t`虚短让取样点电压等于 U_Z。分压链总电阻 ${v.R1 + v.Rp + v.R2} kΩ，输出 = U_Z × 总电阻 / 取样点以下电阻。`],
        ['负反馈过程', '输出变高 → 取样电压变高 → 运放输出降低 → 调整管导通变弱 → 输出拉回来。'],
        ['两个端点', v => $t`滑动端在最上，取样点以下最大：<span class="f">U_{Omin} = ${v.R1 + v.Rp + v.R2}/${v.R2 + v.Rp} × ${v.Uz} = ${f(v.lo, 2)} V</span>滑动端在最下：<span class="f">U_{Omax} = ${v.R1 + v.Rp + v.R2}/${v.R2} × ${v.Uz} = ${f(v.hi, 2)} V</span>`],
        ['输入下限和功耗', v => $t`最高输出时也要有压差：<span class="f">U_{Imin} = U_{Omax} + 3 = ${f(v.Umin, 1)} V</span>功耗则在输出调到最低时最大：<span class="f">P_T = (U_I − U_{Omin})·I = ${f(v.P, 2)} W</span>`]
      ],
      way: '压差按最高输出校核，功耗按最低输出校核。',
      trap: '两处都用同一个输出电压。',
      chk: 'R_2 断开后分压链没有下端，运放反相端直接等于输出（运放输入几乎不取电流），输出就稳在 U_Z。'
    },
    {
      id: 'lm317', lv: 2, kp: ['三端稳压器'], t: 'LM317：用两个电阻设定电压',
      vars: { Uo: [9, 3.3, 15], R1: [240, 240, 220] },
      calc: v => { const R2 = v.R1 * (v.Uo / 1.25 - 1); return { R2, err: 50e-6 * R2 * 1000, Io: 1.25 / v.R1 * 1000 }; },
      stem: v => $t`用 LM317（OUT 与 ADJ 之间恒为 1.25 V）做一个 ${v.Uo} V 的电源，R_1 = ${v.R1} Ω。① 忽略 ADJ 脚电流时 R_2 = ？② R_1 上的电流是多少？③ ADJ 脚实际流出约 50 µA，会让输出偏高多少毫伏？`,
      fig: (el, v) => Fig.cv(el, 232, (c, i) => {
        const x = c.ctx, W = c.w, x0 = Math.max(24, W / 2 - 170), x1 = x0 + 95, x2 = x0 + 200, y = 52;
        const res = (cx, cy, lab, hot) => { x.save(); x.fillStyle = C.panel; x.strokeStyle = hot ? C.red : C.ink; x.lineWidth = hot ? 3 : 1.6; x.fillRect(cx - 9, cy - 22, 18, 44); x.strokeRect(cx - 9, cy - 22, 18, 44); x.restore(); U.text(x, lab, cx + 16, cy, hot ? C.red : C.ink, 'left', 13, 700); };
        Fig.wire(x, [[x0, y], [x1 - 46, y]], C.ink, 2); Fig.wire(x, [[x1 + 46, y], [x2 + 40, y]], C.ink, 2);
        Fig.wire(x, [[x2, y], [x2, y + 160]], C.ink, 2); Fig.wire(x, [[x2, y + 90], [x1, y + 90], [x1, y + 20]], C.ink, 2); Fig.wire(x, [[x2 - 14, y + 160], [x2 + 14, y + 160]], C.ink, 2.5);
        Fig.block(x, x1, y, 92, 40, 'LM317', { hot: i < 0 });
        U.text(x, 'U_I', x0, y - 14, C.ink, 'center', 13, 700); U.text(x, 'U_O', x2 + 40, y - 14, C.ink, 'center', 13, 700);
        U.text(x, 'ADJ', x1 - 8, y + 34, C.mut, 'right', 11);
        res(x2, y + 45, 'R_1', i === 0 || i === 1); res(x2, y + 125, i >= 1 ? 'R_2 = ' + f(v.Uo / 1.25 * v.R1 - v.R1, 0) + ' Ω' : 'R_2', i === 1 || i === 2);
        if (i >= 0) U.text(x, '1.25 V', x2 - 16, y + 45, C.red, 'right', 12, 700);
        if (i >= 2) U.text(x, 'I_{ADJ}', (x1 + x2) / 2, y + 104, C.gold, 'center', 12, 700);
      }),
      ask: [
        { l: 'R_2 =', a: v => v.R2, u: 'Ω' },
        { l: 'I_{R1} =', a: v => v.Io, u: 'mA' },
        { l: $t('输出偏高') + ' ≈', a: v => v.err, u: 'mV' },
        { q: 'R_2 开路（比如电位器滑动端接触不良）时，输出会', o: ['降到 1.25 V', '降到 0', '升到接近输入电压'], a: 2, why: ['ADJ 到地的通路断了，R_1 上的电流没有去处。', '输出不会因此关断。', ''] },
        { q: 'R_1 为什么取得比较小（几百欧）', o: ['让分压支路的电流远大于 ADJ 脚电流，并保证最小负载电流', '为了省电', '为了提高输出电流上限'], a: 0, why: ['', '电阻越小越费电。', '输出上限由芯片决定。'] }
      ],
      hint: ['R_1 两端固定 1.25 V，所以它的电流固定；这个电流接着流过 R_2。'],
      sol: [
        ['固定电流', v => $t`R_1 两端恒为 1.25 V：<span class="f">I_{R1} = 1.25 / ${v.R1} = ${f(v.Io, 2)} mA</span>`],
        ['R₂ 上的电压', v => $t`这个电流流过 R_2 抬高 ADJ：<span class="f">U_O = 1.25·(1 + R_2/R_1)，R_2 = R_1·(U_O/1.25 − 1) = ${f(v.R2, 0)} Ω</span>实际用相近的标准值或串一个可调电阻。`],
        ['ADJ 电流的误差', v => $t`这 50 µA 也流过 R_2：<span class="f">ΔU = I_{ADJ}·R_2 = ${f(v.err, 0)} mV</span>`]
      ],
      way: '可调三端稳压器：固定的基准电压 ÷ R_1 得到固定电流，再乘 R_2。',
      trap: '把 1.25 V 当成输出对地的电压。'
    },
    {
      id: 'ldo', lv: 2, kp: ['LDO'], t: '锂电池供 3.3 V',
      vars: { Vd: [0.2, 0.3, 0.15], I: [100, 200, 50], Cap: [2000, 3000, 800] },
      calc: v => ({ Umin: 3.3 + v.Vd, eta: 3.3 / 3.7 * 100, h: v.Cap / v.I, P: 0.9 * v.I }),
      stem: v => $t`单节锂电池（充满 4.2 V，常用 3.7 V）给 3.3 V、${v.I} mA 的电路供电。手上的 LDO 压差 ${v.Vd} V。① 电池最低到多少伏还能稳住？② 电池 4.2 V 时 LDO 功耗是多少？3.7 V 时效率是多少？③ 电池容量 ${v.Cap} mAh，忽略静态电流和截止电压的影响，大约能用几小时？`,
      fig: (el, v) => Fig.cv(el, 230, (c, i) => {
        const x = c.ctx, L = 46, W = c.w - L - 14;
        const F = U.frame(x, { x: L, y: 16, w: W, h: 182 }, { xr: [0, 100], yr: [2.6, 4.8], xlabel: '已放出电量 %', ylabel: 'U / V', ny: 4 });
        const bat = s => 3.7 + 0.5 * Math.exp(-s / 12) - 0.0012 * s - 0.55 * Math.exp((s - 100) / 6);
        F.clip(); Fig.curve(x, F, bat, 0, 100, C.blue, 2.4); U.hline(x, F, 3.3, C.ink, [6, 4], 1.5);
        if (i >= 0) U.hline(x, F, 3.3 + v.Vd, C.red, [5, 4], 1.8);
        if (i >= 3) U.hline(x, F, 4.4, C.gold, [5, 4], 1.8);
        F.unclip();
        U.text(x, '电池电压（示意）', F.X(30), F.Y(bat(30)) - 12, C.blue, 'left', 12, 700);
        U.text(x, '输出 3.3 V', F.X(4), F.Y(3.3) + 11, C.ink, 'left', 12, 700);
        if (i >= 0) U.text(x, $t`最低输入 ${f(3.3 + v.Vd, 2)} V`, F.X(4), F.Y(3.3 + v.Vd) - 9, C.red, 'left', 12, 700);
        if (i >= 3) U.text(x, '压差 1.1 V 的老型号要 4.4 V', F.X(96), F.Y(4.4) - 9, C.gold, 'right', 12, 700);
      }),
      ask: [
        { l: 'U_{Imin} =', a: v => v.Umin, u: 'V' },
        { l: $t('4.2 V 时功耗') + ' =', a: v => v.P, u: 'mW' },
        { l: $t('3.7 V 时效率') + ' ≈', a: v => v.eta, u: '%' },
        { l: $t('续航') + ' ≈', a: v => v.h, u: 'h' },
        { q: '换成压差 1.1 V 的稳压器（如 1117 系列）', o: ['一样能用', '电池低于约 4.4 V 就稳不住，大部分电量用不上', '效率更高'], a: 1, why: ['它需要输入比输出高 1.1 V。', '', '线性稳压的效率由电压比决定，不会更高。'] }
      ],
      hint: ['线性稳压器的输入电流 ≈ 输出电流。'],
      sol: [
        ['最低输入', v => $t`<span class="f">U_{Imin} = U_O + 压差 = 3.3 + ${v.Vd} = ${f(v.Umin, 2)} V</span>`],
        ['功耗与效率', v => $t`<span class="f">P = (4.2 − 3.3) × ${v.I} mA = ${f(v.P, 0)} mW，η ≈ U_O/U_I = 3.3/3.7 = ${f(v.eta, 0)} %</span>压差小时线性稳压的效率并不差。`],
        ['续航', v => $t`线性稳压不"变换"电流，电池流出的就是负载电流：<span class="f">t ≈ ${v.Cap} mAh / ${v.I} mA = ${f(v.h, 1)} h</span>`],
        ['为什么需要 LDO', '7805 一类要求输入比输出高 2 V 左右，这里根本没有这么多余量。LDO 用 PNP 或 PMOS 做调整管，零点几伏就够。注意它对输出电容（容量、ESR）有要求，选错会振荡。']
      ],
      way: '电池供电先问：最低电压减输出，还剩多少压差？',
      trap: '用容量乘电压比去算线性稳压的续航。'
    },
    {
      id: 'buck', lv: 2, kp: ['开关电源', '调整管的功耗与散热'], t: '压差大、电流大：换开关电源',
      vars: { Ui: [12, 24, 18], Uo: [3.3, 5, 5], I: [1, 2, 1.5], eta: [90, 85, 88] },
      calc: v => { const Po = v.Uo * v.I; return { D: v.Uo / v.Ui * 100, Iin: Po / (v.eta / 100) / v.Ui, Pb: Po / (v.eta / 100) - Po, Pl: (v.Ui - v.Uo) * v.I }; },
      stem: v => $t`要从 ${v.Ui} V 得到 ${v.Uo} V、${v.I} A。① 用理想 Buck，占空比 D 是多少？② Buck 模块效率 ${v.eta} %，输入电流和损耗多大？③ 改用线性稳压器，损耗多大？`,
      fig: (el, v) => plots(el, [
        { t: '开关节点 / V', yr: [0, v.Ui * 1.35], from: 0, f: t => (t % 1) < v.Uo / v.Ui ? v.Ui : 0, note: (x, F, i) => { if (i >= 0) U.text(x, 'D = ' + f(v.Uo / v.Ui * 100, 1) + ' %', F.box.x + F.box.w - 4, F.box.y + 8, C.blue, 'right', 12, 700); } },
        { t: '滤波后 / V', yr: [0, v.Ui * 1.35], from: 1, c: 'red', f: t => v.Uo + 0.012 * v.Ui * ((t % 1) < v.Uo / v.Ui ? (t % 1) / (v.Uo / v.Ui) - 0.5 : 0.5 - ((t % 1) - v.Uo / v.Ui) / (1 - v.Uo / v.Ui)), note: (x, F, i) => { if (i >= 1) U.text(x, v.Uo + ' V', F.box.x + F.box.w - 4, F.Y(v.Uo) - 12, C.red, 'right', 12, 700); } }
      ], 4, 't / T_s', 130),
      ask: [
        { l: 'D =', a: v => v.D, u: '%' },
        { l: 'I_{in} =', a: v => v.Iin, u: 'A' },
        { l: $t('Buck 损耗') + ' =', a: v => v.Pb, u: 'W' },
        { l: $t('线性损耗') + ' =', a: v => v.Pl, u: 'W' },
        { q: '同一块板上还要给高精度 ADC 的模拟部分供电，比较稳妥的做法是', o: ['直接用 Buck 输出', 'Buck 先降到略高一点，再接 LDO', '在 Buck 输出端并一个稳压管'], a: 1, why: ['开关纹波和 EMI 会进入测量结果。', '', '稳压管对开关噪声几乎没有抑制作用。'] },
        { q: '要从 3.7 V 得到 5 V，应该用', o: ['Buck', 'Boost', 'LDO'], a: 1, why: ['Buck 只能降压。', '', 'LDO 只能降压。'] }
      ],
      hint: ['理想开关和电感、电容不耗功率：输出是方波的平均值。'],
      sol: [
        ['占空比', v => $t`开关节点在 U_I 和 0 之间切换，LC 滤波取平均：<span class="f">U_O = D·U_I，D = ${v.Uo}/${v.Ui} = ${f(v.D, 1)} %</span>`],
        ['输入侧', v => $t`开关电源按功率算，不按电流算：<span class="f">I_{in} = U_O·I_O/(η·U_I) = ${f(v.Iin, 3)} A</span>损耗：<span class="f">P = P_O/η − P_O = ${f(v.Pb, 2)} W</span>`],
        ['和线性比', v => $t`<span class="f">P = (U_I − U_O)·I_O = ${f(v.Pl, 1)} W</span>差了 ${f(v.Pl / v.Pb, 1)} 倍，线性方案要很大的散热器。`],
        ['代价', '开关电源有纹波和电磁干扰，需要电感和讲究的走线（功率回路面积要小，反馈线远离开关节点）。Boost 的关系是 U_O = U_I/(1 − D)。']
      ],
      way: '线性看压差乘电流，开关看功率除效率。',
      trap: '认为 Buck 的输入电流等于输出电流。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'design', lv: 3, kp: ['直流电源的组成', '纹波与滤波电容', '调整管的功耗与散热', '整流二极管的选择'], t: '设计一个线性稳压电源',
      vars: { Uo: [5, 12, 5], I: [0.5, 0.3, 1], dU: [1.5, 1.5, 2], U2: [9, 15, 9], Cs: [4700, 2200, 6800] },
      calc: v => { const U2min = (v.Uo + 2 + v.dU + 1.4) / (0.9 * SQ2), Cmin = v.I / (100 * v.dU) * 1e6, rip = v.I / (100 * v.Cs * 1e-6), Uhi = SQ2 * 1.1 * v.U2 - 1.4, P = (Uhi - rip / 2 - v.Uo) * v.I; return { U2min, Cmin, Uhi, rip, P }; },
      stem: v => $t`从 230 V 市电做一个 ${v.Uo} V、${v.I} A 的电源：变压器、整流桥（每只二极管压降 0.7 V）、滤波电容、三端稳压器（最小压差 2 V）。电网允许 ±10 %，希望纹波不超过 ${v.dU} V。① 副边额定电压 U_2 至少多少？② 电容至少多大？③ 实际选 U_2 = ${v.U2} V、C = ${v.Cs} µF，电网偏高时稳压器功耗约多少？`,
      fig: (el, v) => {
        const RL = (SQ2 * v.U2 - 1.4) / v.I, w = k => sim(v.U2 * k - 1.4 / SQ2, RL, v.Cs * 1e-6);
        const lo = w(0.9), hi = w(1.1), top = SQ2 * 1.1 * v.U2 * 1.3;
        return Fig.stack(el, [
          d => Fig.cv(d, w => w < 580 ? 132 : 76, (c, i) => {
            const x = c.ctx, W = c.w, n = 4, two = W < 580, bw = two ? Math.min(132, W / 2 - 28) : Math.min(128, (W - 30) / n - 14), gap = two ? (W - 2 * bw) / 3 : (W - n * bw) / (n + 1);
            const names = ['变压器', '整流桥', '滤波电容', '稳压器'], hot = [0, 2, 3, -1];
            const subs = [i >= 0 ? v.U2 + ' V' : '', i >= 0 ? '−1.4 V' : '', i >= 1 ? v.Cs + ' µF' : '', i >= 2 ? v.Uo + ' V' : ''];
            const at = k => [gap + bw / 2 + (two ? k % 2 : k) * (bw + gap), two && k > 1 ? 102 : 30 + (two ? 0 : 8)];
            for (let k = 0; k < n; k++) { const [cx, cy] = at(k); Fig.block(x, cx, cy, bw, 48, $t(names[k]), { sub: subs[k], hot: i >= 0 && hot[i] === k, size: 12 }); if (k < n - 1) { const [nx, ny] = at(k + 1); Fig.wire(x, ny === cy ? [[cx + bw / 2, cy], [nx - bw / 2, ny]] : [[cx, cy + 24], [cx, 66], [nx, 66], [nx, ny - 24]], C.ink, 1.8, true); } }
          }),
          d => plots(d, [{ t: 'u / V', yr: [0, top], fs: [[lo, 'blue'], [hi, 'gold', null, 2], [() => v.Uo + 2, 'red', [6, 4]]], note: (x, F, i) => {
            U.text(x, $t`最低允许 ${v.Uo + 2} V`, F.box.x + 6, F.Y(v.Uo + 2) + 11, C.red, 'left', 12, 700);
            U.text(x, '电网 −10 %', F.box.x + 40, F.box.y + 8, C.blue, 'left', 12, 700);
            if (i >= 2) U.text(x, '电网 +10 %', F.box.x + F.box.w - 4, F.box.y + 8, C.gold, 'right', 12, 700);
          } }], 40, 't / ms', 190)
        ]);
      },
      ask: [
        { l: 'U_{2min} =', a: v => v.U2min, u: 'V' },
        { l: 'C_{min} =', a: v => v.Cmin, u: 'µF' },
        { l: $t('稳压器功耗') + ' ≈', a: v => v.P, u: 'W', tol: 0.05 },
        { q: '图省事选一个电压高得多的变压器，主要坏处是', o: ['纹波变大', '稳压器功耗大增、发热，电容耐压也要更高', '输出电压变高'], a: 1, why: ['纹波由电流和电容决定。', '', '输出由稳压器决定。'] },
        { q: '整流桥的电流额定值应该', o: ['等于负载电流就够', '明显大于负载电流，还要能扛上电浪涌', '按负载电流的一半选整个桥'], a: 1, why: ['电流是窄脉冲，有效值和峰值都远大于平均值。', '', '一半是单只二极管的平均值，没有考虑脉冲和浪涌。'] }
      ],
      hint: ['最坏的低谷：电网 −10 %，峰值减两个二极管压降，再减纹波。'],
      sol: [
        ['电压预算（最低情况）', v => $t`稳压器输入的最低点必须不低于 U_O + 2 V：<span class="f">√2 × 0.9 U_2 − 1.4 − ${v.dU} ≥ ${v.Uo} + 2，U_2 ≥ ${f(v.U2min, 2)} V</span>取标准副边电压 ${v.U2} V。`],
        ['电容', v => $t`<span class="f">C ≥ I/(2f·ΔU) = ${v.I} / (100 × ${v.dU}) = ${f(v.Cmin, 0)} µF</span>电解电容容差大、会老化，取 ${v.Cs} µF。`],
        ['功耗（最高情况）', v => $t`电网 +10 %：峰值约 ${f(v.Uhi, 1)} V，平均值再减半个纹波：<span class="f">P ≈ (${f(v.Uhi, 1)} − ${f(v.rip, 2)}/2 − ${v.Uo}) × ${v.I} = ${f(v.P, 2)} W</span>按这个值选散热器。`],
        ['取舍', '变压器电压余量小了，电网偏低时掉出稳压；大了，热量全压在稳压器上。电容加大能让 U_2 取低一些，但充电尖峰更高、体积和价钱也上去。']
      ],
      way: '低电网校核压差，高电网校核功耗和耐压。',
      trap: '只按 230 V 标称值算，冬天夜里和白天高峰就出问题。'
    },
    {
      id: 'fault', lv: 3, kp: ['电源故障排查', '电容滤波', '桥式整流'], t: '看波形找故障',
      stem: '一台桥式整流、电容滤波、7812 稳压的电源。图上第一行是正常时电容两端的电压，下面三行是三台故障机的波形。各是什么故障？',
      fig: el => {
        const U2 = 15, RL = 60, Cap = 2200e-6, ok = sim(U2, RL, Cap), a = sim(U2, RL, Cap, 'half'), b = sim(U2, RL, 0), c = sim(U2, 1e5, Cap);
        return plots(el, [['正常', ok, 'blue'], ['故障甲', a, 'red'], ['故障乙', b, 'red'], ['故障丙', c, 'red']].map(([n, fn, col], k) => ({ t: $t(n), yr: [0, 32], fs: [[fn, col], [() => 14, 'mut', [4, 4]]], note: (x, F, i) => { if (k === 0) U.text(x, '7812 至少要 14 V', F.box.x + F.box.w - 4, F.Y(14) + 11, C.mut, 'right', 11); if (i >= 1 && k === 1) U.text(x, '每 20 ms 才充一次', F.box.x + F.box.w - 4, F.box.y + 7, C.ink, 'right', 12, 700); if (i >= 2 && k === 2) U.text(x, '每次都掉到 0', F.box.x + F.box.w - 4, F.box.y + 7, C.ink, 'right', 12, 700); } })), 40, 't / ms', 100);
      },
      ask: [
        { q: '故障甲', o: ['一只整流二极管开路', '滤波电容开路', '负载开路'], a: 0, why: ['', '没有电容时电压会掉到 0。', '负载开路时几乎没有纹波。'] },
        { q: '故障乙', o: ['一只整流二极管开路', '滤波电容开路（或干涸失容）', '稳压器短路'], a: 1, why: ['那样电容仍在，不会每次掉到 0。', '', '稳压器短路不会让电容节点变成脉动半波。'] },
        { q: '故障丙', o: ['变压器匝间短路', '稳压器开路或负载没接上', '电容漏电'], a: 1, why: ['那样电压会偏低并发热。', '', '漏电会使纹波变大、电压偏低。'] },
        { q: '若有一只整流二极管击穿短路，通常的现象是', o: ['纹波稍大', '每个周期有半周让变压器副边经另一只二极管短路：熔丝烧断或变压器发烫', '输出电压升高一倍'], a: 1, why: ['短路不是小毛病。', '', '桥式电路里不会倍压。'] },
        { q: '输出端量到 12 V 正常，是否说明电源没问题', o: ['是', '不一定：稳压器可能把前级的问题暂时盖住了，要量电容两端'], a: 1, why: ['电网偏低或负载加重时故障就会露出来。', ''] }
      ],
      hint: ['先看纹波频率（10 ms 还是 20 ms 充一次），再看最低点和平均值。'],
      sol: [
        ['量哪里', '沿能量流向量：变压器副边（交流档）→ 电容两端（示波器）→ 稳压器输出。哪一级的入口正常、出口不对，问题就在那一级。'],
        ['故障甲', '纹波周期从 10 ms 变成 20 ms，幅度约两倍：桥式退化成半波，有一只二极管（或它的焊点）开路。'],
        ['故障乙', '电压跟着整流波形掉到 0：电容没起作用。老设备里电解电容干涸是最常见的原因之一。'],
        ['故障丙', '停在峰值附近、几乎没有纹波：没有电流从电容流出，往后级查（稳压器开路、连线断、负载没接）。'],
        ['安全', '市电侧带电危险：断电、电容放电后再换元件；测原边要有资质和隔离措施。']
      ],
      way: '纹波的频率和形状，比一个直流读数说明的问题多得多。',
      trap: '只量稳压后的输出就下结论。'
    }
  ]);
})();
