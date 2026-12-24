/* 第 16 章 MOS 共源放大 */
(function () {
  const f = U.f, C = U.C, PI = Math.PI;
  const R = (id, at, l, txt, extra) => Object.assign({ id, k: 'R', at, l, txt: txt || '', v: 1000 }, extra);
  const Cp = (id, at, l, extra) => Object.assign({ id, k: 'C', at, l, txt: '', v: 1 }, extra);
  const T = (at, t, an, cls, id) => ({ id, at, t, an: an || 'middle', cls: cls || '' });
  const sch = o => Object.assign({ min: 12, color: false, dots: false }, o);

  Course.chapter({
    id: 'ch16', n: 16, t: 'MOS 共源放大', de: 'MOSFET-Verstärker', s: '偏置、跨导、共源与源极跟随器',
    h: 'MOS 放大电路：栅极不取电流，但必须给电压',
    lede: ['固定的三步：分压定 U_G，和平方律联立解出 I_D（舍掉假根、验恒流区），再用 g_m 画小信号算 A_u、R_i、R_o。MOS 的增益不大，赢在输入电阻。', '栅极像一块电磁铁：不耗水，但吸力不够阀门就不开。先把它垫到能开的位置，小信号在上面轻轻晃。'],
    learn: '../index.html#ch16',
    kp: ['MOS管的三个工作区', '分压偏置与静态工作点', '偏置方式的选择', '跨导', '共源电压放大倍数', '源极电阻与旁路电容', '输入电阻和输出电阻', '共源与共射的比较', '最大不失真输出', '源极跟随器', '参数离散与工作点稳定', '共源电路设计', '共源电路的故障'],
    sum: '恒流区 I_D = K(U_GS − U_th)²，g_m = 2K(U_GS − U_th)；共源 A_u = −g_m·R_d′（没有 C_s 时再除以 1 + g_m·R_s），R_i = R_g1 ∥ R_g2。',
    sumS: '先让管子开着，再让信号晃它。',
    cheat: [
      ['U_{GS} < U_{th}', '截止'],
      ['U_{DS} < U_{GS} − U_{th}', '可变电阻区'],
      ['I_D = K(U_{GS} − U_{th})²', '恒流区（饱和区）'],
      ['U_G = V_{DD}·R_{g2}/(R_{g1} + R_{g2})', '分压偏置，栅极无电流'],
      ['g_m = 2K(U_{GS} − U_{th}) = 2√(K·I_D)', '跨导'],
      ['A_u = −g_m·R_d′/(1 + g_m·R_s)', '有 C_s 时分母取 1'],
      ['R_i = R_{g3} + R_{g1} ∥ R_{g2}', '没有 R_{g3} 时取 0'],
      ['A_u = g_m·R_s′/(1 + g_m·R_s′)', '源极跟随器'],
      ['R_o = R_s ∥ (1/g_m)', '源极跟随器输出电阻']
    ]
  });

  /* ---------- 图 ---------- */
  /* 共源 / 共漏。o: { r1, r2, rd, rs, rl, rg3（文字）, nocs, follower, rsig, dd } */
  const csSpec = o => {
    const fo = !!o.follower, out = fo ? 10 : 6;
    const s = sch({ w: 25, h: 16, gnd: [[11, 14]], wires: [[[2, 14], [6, 14]], [[6, 14], [11, 14]], [[6, 2], [11, 2]], [[11, 2], [13, 2]], [[11, out], [14, out]]], parts: [], notes: [T([13.4, 2], o.dd || '+V_DD', 'start')] });
    s.parts.push(R('Rg1', [6, 2, 6, 8], 'R_{g1}', o.r1, { side: -1 }), R('Rg2', [6, 8, 6, 14], 'R_{g2}', o.r2, { side: -1 }), { id: 'Q', k: 'NM', at: [9, 8] });
    if (o.rg3) s.parts.push(R('Rg3', [6, 8, 9, 8], 'R_{g3}', o.rg3)); else s.wires.push([[6, 8], [9, 8]]);
    if (fo) s.wires.push([[11, 2], [11, 6]]); else s.parts.push(R('Rd', [11, 2, 11, 6], 'R_d', o.rd));
    s.parts.push(R('Rs', [11, 10, 11, 14], 'R_s', o.rs));
    if (!fo && !o.nocs) { s.parts.push(Cp('Cs', [16, 10, 16, 14], 'C_s')); s.wires.push([[11, 10], [16, 10]], [[11, 14], [16, 14]]); }
    s.parts.push(Cp('C2', [14, out, 18, out], 'C_2'));
    if (o.rl !== undefined) { s.parts.push(R('RL', [20, out, 20, 14], 'R_L', o.rl)); s.wires.push([[18, out], [20, out]], [[fo || o.nocs ? 11 : 16, 14], [20, 14]]); s.notes.push(T([20, out - 0.8], 'u_o')); }
    else s.notes.push(T([18.4, out], 'u_o', 'start'));
    s.parts.push(Cp('C1', [2, 8, 6, 8], 'C_1'), { id: 'us', k: 'AC', at: [2, 8, 2, 14], l: o.rsig ? 'u_s' : 'u_i', v: 1, side: -1 });
    /* 整体右移，给左边的文字留位置；偏置支路再多让一格，避开信号源 */
    const dx = x => x >= 6 ? x + 2 : x + 1, mv = p => [dx(p[0]), p[1]];
    s.wires = s.wires.map(w => w.map(mv)); s.gnd = s.gnd.map(mv);
    s.parts.forEach(p => { p.at = p.at.length > 2 ? [dx(p.at[0]), p.at[1], dx(p.at[2]), p.at[3]] : mv(p.at); });
    s.notes.forEach(n => { n.at = mv(n.at); });
    return s;
  };
  const idOf = (K, Ut, ugs, uds) => ugs <= Ut ? 0 : uds >= ugs - Ut ? K * (ugs - Ut) ** 2 : K * (2 * (ugs - Ut) * uds - uds * uds);
  const solveQ = (UG, K, Ut, Rs) => { const a = UG - Ut, A = K * Rs * Rs, B = 2 * K * a * Rs + 1, D = Math.sqrt(B * B - 4 * A * K * a * a); return Rs ? [(B - D) / (2 * A), (B + D) / (2 * A)] : [K * a * a]; };

  Drill.add('ch16', [
    /* ---------- 基础 ---------- */
    {
      id: 'region', lv: 1, kp: ['MOS管的三个工作区'], t: '三种状态：关着、当电阻、当电流源',
      vars: { K: [0.5, 1, 0.8], Ut: [2, 1.5, 1] },
      calc: v => ({ Id: v.K * 4, Uds: 3, ron: 1000 / (2 * v.K * 3) }),
      stem: v => $t`增强型 NMOS：K = ${v.K} mA/V²，U_th = ${v.Ut} V。判断下面三个点的工作区：甲 U_GS = ${v.Ut - 0.5} V、U_DS = 6 V；乙 U_GS = ${v.Ut + 2} V、U_DS = 6 V；丙 U_GS = ${v.Ut + 3} V、U_DS = 0.3 V。`,
      fig: (el, v) => Fig.cv(el, 260, (c, i) => {
        const x = c.ctx, L = 46, W = c.w - L - 14, top = v.K * 11;
        const F = U.frame(x, { x: L, y: 14, w: W, h: 208 }, { xr: [0, 8], yr: [0, top], xlabel: 'u_DS / V', ylabel: 'i_D / mA', ny: 4 });
        F.clip();
        [1, 2, 3].forEach(ov => Fig.curve(x, F, u => idOf(v.K, v.Ut, v.Ut + ov, u), 0, 8, C.blue, 2.2));
        if (i >= 0) Fig.curve(x, F, u => v.K * u * u, 0, 8, C.mut, 1.6, [5, 4]);
        F.unclip();
        [1, 2, 3].forEach(ov => U.text(x, $t`U_{GS} = ${v.Ut + ov} V`, F.X(7.9), F.Y(v.K * ov * ov) - 10, C.blue, 'right', 11, 700));
        [['甲', 6, 0, 1], ['乙', 6, v.K * 4, 2], ['丙', 0.3, idOf(v.K, v.Ut, v.Ut + 3, 0.3), 3]].forEach(([n, ux, iy, from]) => { if (i < from - 1) return; U.dot(x, F, ux, iy, C.red, 5); U.text(x, n, F.X(ux) + (n === '丙' ? 12 : 0), F.Y(iy) - 13, C.red, 'center', 13, 700); });
        if (i >= 0) U.text(x, '预夹断边界', F.X(Math.min(3.1, Math.sqrt(top / v.K) - 0.1)) + 6, F.Y(v.K * Math.min(3.1, Math.sqrt(top / v.K) - 0.1) ** 2) - 4, C.mut, 'left', 11);
      }),
      ask: [
        { q: '甲点', o: ['截止区', '可变电阻区', '恒流区'], a: 0, why: ['', 'U_GS 没超过阈值，沟道没有形成。', 'U_GS 没超过阈值，再大的 U_DS 也没有电流。'] },
        { q: '乙点', o: ['截止区', '可变电阻区', '恒流区'], a: 2, why: ['U_GS 已超过阈值。', '这里 U_DS 大于 U_GS − U_th。', ''] },
        { q: '丙点', o: ['截止区', '可变电阻区', '恒流区'], a: 1, why: ['U_GS 远大于阈值。', '', 'U_DS 只有 0.3 V，远小于 U_GS − U_th。'] },
        { l: $t('乙点 I_D') + ' =', a: v => v.Id, u: 'mA' },
        { l: $t('丙点附近的导通电阻') + ' ≈', a: v => v.ron, u: 'Ω' },
        { q: '要用这只管子做放大，Q 点应放在哪个区；做开关时用哪两个区', o: ['放大在恒流区；开关在截止区和可变电阻区', '放大在可变电阻区；开关在恒流区和截止区', '两种用途都在恒流区'], a: 0, why: ['', '可变电阻区里 U_DS 一变电流就变，增益很小。', '开关要么全关要么压降很小。'] }
      ],
      hint: ['先比 U_GS 和 U_th，导通的再比 U_DS 和 U_GS − U_th。'],
      sol: [
        ['分区的两把尺子', v => $t`第一把：U_GS 是否超过 U_th = ${v.Ut} V。第二把：U_DS 是否不小于过驱动电压 U_GS − U_th。虚线右边是恒流区。`],
        ['甲', 'U_GS 低于阈值，没有沟道，I_D ≈ 0：截止。'],
        ['乙', v => $t`过驱动 2 V，U_DS = 6 V ≥ 2 V：恒流区。<span class="f">I_D = K(U_{GS} − U_{th})² = ${v.K} × 2² = ${f(v.Id, 2)} mA</span>`],
        ['丙', v => $t`过驱动 3 V，U_DS = 0.3 V 远小于它：可变电阻区。U_DS 很小时沟道像一只电阻：<span class="f">r_{on} ≈ 1/[2K(U_{GS} − U_{th})] = ${f(v.ron, 0)} Ω</span>`]
      ],
      way: '截止看 U_GS，恒流与电阻区看 U_DS 够不够。',
      trap: '把 MOS 的"饱和区"和三极管的"饱和区"当成一回事：MOS 的饱和区是放大用的恒流区，三极管的饱和区相当于 MOS 的可变电阻区。德文、英文资料里写 Sättigungsbereich / saturation 时尤其要注意。'
    },
    {
      id: 'qpoint', lv: 1, kp: ['分压偏置与静态工作点', '偏置方式的选择'], t: '解 Q 点，舍掉假根',
      vars: { V: [15, 18, 12], R1: [200, 300, 300], R2: [100, 150, 100], Rs: [4, 2, 1], Rd: [10, 5, 4.7], K: [0.5, 1, 2], Ut: [2, 2, 1] },
      calc: v => { const UG = v.V * v.R2 / (v.R1 + v.R2), [I, J] = solveQ(UG, v.K, v.Ut, v.Rs); return { UG, I, J, UGS: UG - I * v.Rs, UD: v.V - I * v.Rd, UDS: v.V - I * (v.Rd + v.Rs) }; },
      stem: v => $t`分压偏置共源电路：V_DD = ${v.V} V，R_g1 = ${v.R1} kΩ，R_g2 = ${v.R2} kΩ，R_d = ${v.Rd} kΩ，R_s = ${v.Rs} kΩ；K = ${v.K} mA/V²，U_th = ${v.Ut} V。求静态工作点并验证工作区。`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.hl(d, csSpec({ r1: v.R1 + ' kΩ', r2: v.R2 + ' kΩ', rd: v.Rd + ' kΩ', rs: v.Rs + ' kΩ' }), [['Rg1', 'Rg2'], ['Rs'], ['Rs', 'Q'], ['Rd', 'Q']]),
        d => Fig.cv(d, 220, (c, i) => {
          const x = c.ctx, L = 46, W = c.w - L - 14, ymax = v.J * 1.4, x0 = Math.min(-0.5, v.UG - v.J * v.Rs - 0.6);
          const F = U.frame(x, { x: L, y: 14, w: W, h: 170 }, { xr: [x0, v.UG * 1.1], yr: [0, ymax], xlabel: 'u_GS / V', ylabel: 'i_D / mA', ny: 4 });
          F.clip();
          Fig.curve(x, F, u => u > v.Ut ? v.K * (u - v.Ut) ** 2 : 0, x0, v.UG * 1.1, C.blue, 2.4);
          if (i >= 2) Fig.curve(x, F, u => v.K * (u - v.Ut) ** 2, x0, v.Ut, C.mut, 1.5, [4, 4]);
          if (i >= 1) Fig.curve(x, F, u => (v.UG - u) / v.Rs, x0, v.UG, C.ink, 2);
          F.unclip();
          if (i >= 2) {
            U.dot(x, F, v.UGS, v.I, C.red, 5); U.text(x, 'Q', F.X(v.UGS) + 9, F.Y(v.I) - 9, C.red, 'left', 13, 700);
            const ug = v.UG - v.J * v.Rs; U.dot(x, F, ug, v.J, C.gold, 5); U.text(x, '假根', F.X(ug) + 9, F.Y(v.J) - 6, C.gold, 'left', 12, 700);
          }
        })
      ]),
      ask: [
        { l: 'U_G =', a: v => v.UG, u: 'V' },
        { l: 'I_D =', a: v => v.I, u: 'mA' },
        { l: 'U_{GS} =', a: v => v.UGS, u: 'V' },
        { l: 'U_D =', a: v => v.UD, u: 'V' },
        { l: 'U_{DS} =', a: v => v.UDS, u: 'V' },
        { q: '为什么增强型 NMOS 不能像耗尽型或结型场效应管那样只靠 R_s "自给偏压"', o: ['自给偏压只能让栅源电压为零或负，达不到正的开启电压', '因为增强型栅极要取电流', '因为 R_s 会烧毁'], a: 0, why: ['', '两种管子的栅极都几乎不取电流。', '和发热无关。'] }
      ],
      hint: ['栅极无电流，U_G 就是分压。', 'U_GS = U_G − I_D·R_s，代入平方律解一元二次方程。'],
      sol: [
        ['栅极电压', v => $t`栅极不取电流：<span class="f">U_G = V_{DD}·R_{g2}/(R_{g1} + R_{g2}) = ${f(v.UG, 2)} V</span>`],
        ['两个关系', v => $t`源极电阻给出一条直线，管子给出一条抛物线：<span class="f">U_{GS} = U_G − I_D·R_s，I_D = K(U_{GS} − U_{th})²</span>电流用 mA、电阻用 kΩ，单位正好配套。`],
        ['解方程、舍根', v => $t`两个根 ${f(v.I, 3)} mA 和 ${f(v.J, 3)} mA。大的那个使 U_GS = ${f(v.UG - v.J * v.Rs, 2)} V，低于阈值，管子根本不导通，是假根。取 <span class="f">I_D = ${f(v.I, 3)} mA，U_{GS} = ${f(v.UGS, 2)} V</span>`],
        ['验工作区', v => $t`<span class="f">U_D = V_{DD} − I_D·R_d = ${f(v.UD, 2)} V，U_{DS} = ${f(v.UDS, 2)} V ≥ U_{GS} − U_{th} = ${f(v.UGS - v.Ut, 2)} V</span>在恒流区。`]
      ],
      way: '分压定 U_G → 联立 → 舍根 → 验区。',
      trap: '不舍根，或者舍错了大小。'
    },
    {
      id: 'gm', lv: 1, kp: ['跨导', '共源与共射的比较'], t: '跨导：转移特性在 Q 点的斜率',
      vars: { K: [0.5, 1, 2], I: [2, 1, 0.5] },
      calc: v => ({ gm: 2 * Math.sqrt(v.K * v.I), gm2: 2 * Math.sqrt(v.K * v.I * 4), gb: v.I / 26 * 1000 }),
      stem: v => $t`某 NMOS：K = ${v.K} mA/V²，Q 点 I_D = ${v.I} mA。① 求 g_m；② 把 I_D 提高到原来的 4 倍，g_m 变为多少？③ 同样 ${v.I} mA 静态电流的三极管，g_m 大约是多少（U_T = 26 mV）？`,
      fig: (el, v) => Fig.cv(el, 230, (c, i) => {
        const x = c.ctx, L = 46, W = c.w - L - 14, Ut = 2, ov = Math.sqrt(v.I / v.K), umax = Ut + 2 * ov + 0.5, top = v.K * (2 * ov + 0.3) ** 2;
        const F = U.frame(x, { x: L, y: 14, w: W, h: 180 }, { xr: [0, umax], yr: [0, top], xlabel: 'u_GS / V', ylabel: 'i_D / mA', ny: 4 });
        F.clip();
        Fig.curve(x, F, u => u > Ut ? v.K * (u - Ut) ** 2 : 0, 0, umax, C.blue, 2.4);
        const tan = (o, col) => { const g = 2 * v.K * o; Fig.curve(x, F, u => v.K * o * o + g * (u - Ut - o), Ut + o - 0.55 * o, Ut + o + 0.6 * o, col, 2, [6, 4]); };
        if (i >= 0) tan(ov, C.red);
        if (i >= 1) tan(2 * ov, C.gold);
        F.unclip();
        if (i >= 0) { U.dot(x, F, Ut + ov, v.I, C.red, 5); U.text(x, $t`斜率 ${f(2 * Math.sqrt(v.K * v.I), 2)} mS`, F.X(Ut + ov) - 10, F.Y(v.I) - 10, C.red, 'right', 12, 700); }
        if (i >= 1) { U.dot(x, F, Ut + 2 * ov, 4 * v.I, C.gold, 5); U.text(x, $t`斜率 ${f(4 * Math.sqrt(v.K * v.I), 2)} mS`, F.X(Ut + 2 * ov) - 10, F.Y(4 * v.I) - 8, C.gold, 'right', 12, 700); }
      }),
      ask: [
        { l: 'g_m =', a: v => v.gm, u: 'mS' },
        { l: $t('4 倍电流时 g_m') + ' =', a: v => v.gm2, u: 'mS' },
        { l: $t('三极管 g_m') + ' ≈', a: v => v.gb, u: 'mS' },
        { q: '所以同样的静态电流和负载电阻下，单级共源与共射相比', o: ['共源电压增益通常小得多，但输入电阻大得多', '两者增益相同', '共源增益更大，因为栅极不取电流'], a: 0, why: ['', '增益正比于 g_m，两者相差很远。', '不取电流决定的是输入电阻，不是增益。'] }
      ],
      hint: ['g_m = 2√(K·I_D)。'],
      sol: [
        ['定义', 'g_m = ΔI_D/ΔU_GS，即转移特性曲线在 Q 点的斜率。'],
        ['代入', v => $t`对平方律求导：<span class="f">g_m = 2K(U_{GS} − U_{th}) = 2√(K·I_D) = ${f(v.gm, 3)} mS</span>电流 4 倍，g_m 只翻一倍：<span class="f">${f(v.gm2, 3)} mS</span>`],
        ['和三极管比', v => $t`三极管 g_m = I_C/U_T，和电流成正比：<span class="f">g_m ≈ ${v.I} / 26 mV = ${f(v.gb, 0)} mS</span>大了一到两个数量级。`]
      ],
      way: 'MOS 的 g_m 随电流开方增长，三极管的随电流正比增长。',
      trap: '以为 g_m 是器件常数：它随 Q 点变。'
    },
    {
      id: 'av', lv: 1, kp: ['共源电压放大倍数', '源极电阻与旁路电容'], t: '共源增益：负载和 C_s 各占多少',
      vars: { gm: [2, 1.5, 3], Rd: [5.1, 10, 3.3], Rs: [1, 2, 0.68], RL: [10, 20, 10] },
      calc: v => { const Rp = v.Rd * v.RL / (v.Rd + v.RL); return { Rp, A0: -v.gm * v.Rd, AL: -v.gm * Rp, An: -v.gm * Rp / (1 + v.gm * v.Rs) }; },
      stem: v => $t`共源放大电路：g_m = ${v.gm} mS，R_d = ${v.Rd} kΩ，R_s = ${v.Rs} kΩ，R_L = ${v.RL} kΩ。求：① 有 C_s、空载的 A_u；② 有 C_s、带 R_L 的 A_u；③ 去掉 C_s、带 R_L 的 A_u。`,
      fig: (el, v) => Fig.hl(el, csSpec({ rd: v.Rd + ' kΩ', rs: v.Rs + ' kΩ', rl: v.RL + ' kΩ' }), [['Q', 'Rd', 'Cs'], ['Rd', 'RL'], ['Rs'], ['Cs']]),
      ask: [
        { l: $t('空载 A_u') + ' =', a: v => v.A0, u: '' },
        { l: $t('带载 A_u') + ' =', a: v => v.AL, u: '' },
        { l: $t('无 C_s 带载 A_u') + ' =', a: v => v.An, u: '' },
        { q: '保留 R_s 而不加 C_s，换来的是', o: ['增益受管子参数影响更小、失真更小', '增益更大', '输入电阻变小'], a: 0, why: ['', '负反馈只会让增益变小。', '栅极端看进去仍是偏置电阻。'] },
        { q: '输出和输入的相位关系', o: ['同相', '反相'], a: 1, why: ['栅压升高时漏极电流增大，漏极电压下降。', ''] }
      ],
      hint: ['漏极交流负载是 R_d ∥ R_L。', '没有 C_s 时分母多出 1 + g_m·R_s。'],
      sol: [
        ['小信号模型', '栅源之间开路，漏源之间是受控电流源 g_m·u_gs，直流电源对交流接地。'],
        ['负载', v => $t`空载 <span class="f">A_u = −g_m·R_d = ${f(v.A0, 2)}</span>接上 R_L 后漏极看到 <span class="f">R_d′ = R_d ∥ R_L = ${f(v.Rp, 2)} kΩ，A_u = ${f(v.AL, 2)}</span>`],
        ['没有 C_s', v => $t`信号电流要流过 R_s，栅源之间只分到一部分输入：<span class="f">u_i = u_{gs}(1 + g_m·R_s)，A_u = −g_m·R_d′/(1 + g_m·R_s) = ${f(v.An, 2)}</span>`],
        ['取舍', 'C_s 让直流仍有负反馈稳 Q 点，交流上把反馈取消、增益拿回来。']
      ],
      way: '共源增益 = 漏极总电阻 ÷ 源极回路总电阻（含 1/g_m），再加负号。',
      trap: '带负载时忘了并上 R_L；有 C_s 时还除以 1 + g_m·R_s。',
      chk: '另一种看法：A_u = −R_d′/(1/g_m + R_s)，和无 C_s 的式子是同一个。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'rio', lv: 2, kp: ['输入电阻和输出电阻', '共源与共射的比较'], t: '高内阻信号源：增益大的反而输了',
      vars: { Rsig: [100, 500, 47], Rg3: [2, 4.7, 1] },
      calc: v => { const Ri = 200 * 100 / 300, Ri3 = v.Rg3 * 1000 + Ri; return { Ri, Ri3, A1: -10 * Ri / (Ri + v.Rsig), A3: -10 * Ri3 / (Ri3 + v.Rsig), Ab: -150 * 1.5 / (1.5 + v.Rsig) }; },
      stem: v => $t`信号源内阻 ${v.Rsig} kΩ。方案甲：共射级，R_i = 1.5 kΩ，A_u = −150。方案乙：共源级，R_g1 = 200 kΩ，R_g2 = 100 kΩ，A_u = −10。求两者对信号源电压的放大倍数 A_us；方案乙在栅极再串 R_g3 = ${v.Rg3} MΩ 后呢？（空载）`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.sch(d, csSpec({ r1: '200 kΩ', r2: '100 kΩ', rg3: v.Rg3 + ' MΩ', rsig: true }), (S, i) => S.light([['Rg1', 'Rg2'], [], ['Rg3'], ['Rg3']][i] || [])),
        d => Fig.cv(d, 126, (c, i) => {
          const x = c.ctx, L = Math.min(132, c.w * 0.4), W = c.w - L - 56;
          [['共射', v.Ab, 0], ['共源', v.A1, 1], ['共源 + R_{g3}', v.A3, 2]].forEach(([n, a, from], k) => {
            const y = 20 + k * 40; U.text(x, n, L - 10, y, C.ink, 'right', 12, 700);
            x.save(); x.fillStyle = C.line; x.fillRect(L, y - 9, W, 18); if (i >= from) { x.fillStyle = k ? C.blue : C.red; x.fillRect(L, y - 9, W * Math.abs(a) / 10, 18); } x.restore();
            if (i >= from) U.text(x, f(a, 2), L + W + 8, y, C.ink, 'left', 12, 700);
          });
        })
      ]),
      ask: [
        { l: $t('共射 A_us') + ' =', a: v => v.Ab, u: '' },
        { l: $t('共源 R_i') + ' =', a: v => v.Ri, u: 'kΩ' },
        { l: $t('共源 A_us') + ' =', a: v => v.A1, u: '' },
        { l: $t('加 R_g3 后 A_us') + ' =', a: v => v.A3, u: '' },
        { q: '串上几兆欧的 R_g3，为什么静态工作点不变', o: ['栅极没有直流电流，R_g3 上没有压降', 'R_g3 很大，分到的电流很小所以忽略', '有电容隔直'], a: 0, why: ['', '不是"很小"可以忽略，而是栅极电流基本为零。', 'R_g3 和栅极之间没有电容。'] },
        { q: '共源级的输出电阻约为', o: ['R_d', 'R_g1 ∥ R_g2', '1/g_m'], a: 0, why: ['', '那是输入电阻。', '1/g_m 是源极端看进去的电阻。'] }
      ],
      hint: ['A_us = A_u × R_i/(R_i + R_S)。'],
      sol: [
        ['分压', '信号先在信号源内阻和放大器输入电阻之间分压，进了放大器的那部分才被放大。'],
        ['共射', v => $t`<span class="f">A_{us} = −150 × 1.5/(1.5 + ${v.Rsig}) = ${f(v.Ab, 2)}</span>`],
        ['共源', v => $t`栅极不取电流，输入电阻由偏置电阻决定：<span class="f">R_i = 200 ∥ 100 = ${f(v.Ri, 1)} kΩ，A_{us} = ${f(v.A1, 2)}</span>`],
        ['加 R_g3', v => $t`<span class="f">R_i = R_{g3} + R_{g1} ∥ R_{g2} = ${f(v.Ri3, 0)} kΩ，A_{us} = ${f(v.A3, 2)}</span>代价：高阻节点容易拾取干扰，电阻本身的噪声也大。`]
      ],
      way: '信号源内阻大时，先比输入电阻，再比增益。',
      trap: '以为 MOS 放大电路的 R_i 无穷大：偏置电阻还在。'
    },
    {
      id: 'follower', lv: 2, kp: ['源极跟随器', '输入电阻和输出电阻'], t: '源极跟随器：不放大电压，为什么还要它',
      vars: { gm: [1, 4, 2], Rs: [2, 1, 4.7], RL: [2, 0.6, 1] },
      calc: v => { const Rp = v.Rs * v.RL / (v.Rs + v.RL); return { A0: v.gm * v.Rs / (1 + v.gm * v.Rs), AL: v.gm * Rp / (1 + v.gm * Rp), Ro: v.Rs / (1 + v.gm * v.Rs) * 1000, Rp }; },
      stem: v => $t`源极跟随器：g_m = ${v.gm} mS，R_s = ${v.Rs} kΩ，负载 R_L = ${v.RL} kΩ。求空载、带载时的 A_u 和输出电阻 R_o。`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.hl(d, csSpec({ follower: true, rs: v.Rs + ' kΩ', rl: v.RL + ' kΩ' }), [['Q', 'Rs'], ['Rs', 'RL'], ['Q'], []]),
        d => Fig.cv(d, 160, (c, i) => {
          const x = c.ctx, L = 46, W = c.w - L - 14, Rp = v.Rs * v.RL / (v.Rs + v.RL);
          const F = U.frame(x, { x: L, y: 12, w: W, h: 122 }, { xr: [0, 2], yr: [-1.2, 1.5], ylabel: '相对幅度', xlabel: 't / T', ny: 4 });
          Fig.curve(x, F, t => Math.sin(2 * PI * t), 0, 2, C.blue, 2.4);
          U.text(x, 'u_i', F.X(0.25) + 16, F.Y(1) - 4, C.blue, 'left', 12, 700);
          if (i < 0) return;
          const a = i >= 1 ? v.gm * Rp / (1 + v.gm * Rp) : v.gm * v.Rs / (1 + v.gm * v.Rs);
          Fig.curve(x, F, t => a * Math.sin(2 * PI * t), 0, 2, C.red, 2.4);
          U.text(x, 'u_o', F.X(1.25), F.Y(a) - 10, C.red, 'center', 12, 700);
        })
      ]),
      ask: [
        { l: $t('空载 A_u') + ' =', a: v => v.A0, u: '' },
        { l: $t('带载 A_u') + ' =', a: v => v.AL, u: '' },
        { l: 'R_o =', a: v => v.Ro, u: 'Ω' },
        { q: '它在电路里的主要用途是', o: ['缓冲：输入电阻大、输出电阻小，把高阻的前级和重负载隔开', '提高电压增益', '产生反相信号'], a: 0, why: ['', '增益小于 1。', '输出与输入同相。'] }
      ],
      hint: ['从栅极进、源极出；A_u = g_m·R_s′/(1 + g_m·R_s′)。'],
      sol: [
        ['空载', v => $t`输出取自源极，u_i = u_gs + u_o：<span class="f">A_u = g_m·R_s/(1 + g_m·R_s) = ${f(v.A0, 3)}</span>`],
        ['带载', v => $t`<span class="f">R_s′ = R_s ∥ R_L = ${f(v.Rp, 3)} kΩ，A_u = ${f(v.AL, 3)}</span>`],
        ['输出电阻', v => $t`从源极看进去是 1/g_m，和 R_s 并联：<span class="f">R_o = R_s ∥ (1/g_m) = ${f(v.Ro, 0)} Ω</span>`],
        ['和射极跟随器比', '同样电流下 MOS 的 g_m 小，所以跟随得没那么"紧"（增益离 1 更远、输出电阻更大），但栅极几乎不取电流。']
      ],
      way: '跟随器：增益约小于 1，看的是阻抗变换。',
      trap: '带重负载时仍当成 A_u = 1。'
    },
    {
      id: 'clip', lv: 2, kp: ['最大不失真输出', 'MOS管的三个工作区'], t: '输出先顶到哪一头',
      vars: { Rd: [10, 4.7, 18] },
      calc: v => { const x = (-1 + Math.sqrt(1 + 4 * (v.Rd / 2) * 11)) / v.Rd, i = 0.5 * x * x, up = 0.5 * v.Rd, dn = (i - 0.5) * v.Rd; return { x, i, up, dn, UD: 12 - 0.5 * v.Rd, om: Math.min(up, dn) }; },
      stem: v => $t`共源级（有 C_s，空载）：V_DD = 12 V，I_D = 0.5 mA，U_S = 1 V，R_d = ${v.Rd} kΩ，K = 0.5 mA/V²，U_th = 2 V。漏极电压从静态值往上、往下最多各能摆多少？哪一侧先失真？`,
      fig: (el, v) => Fig.cv(el, 240, (c, i) => {
        const x = c.ctx, L = 46, W = c.w - L - 14, lo = v.UD - v.dn, om = Math.max(v.up, v.dn);
        const F = U.frame(x, { x: L, y: 14, w: W, h: 190 }, { xr: [0, 2], yr: [0, 14], ylabel: 'u_D / V', xlabel: 't / T', ny: 4 });
        U.hline(x, F, 12, C.gold, [6, 4], 1.6); U.hline(x, F, v.UD, C.mut, [3, 4], 1.2);
        if (i >= 1) U.hline(x, F, lo, C.red, [6, 4], 1.6);
        F.clip();
        const A = i >= 2 ? om : v.om * 0.9;
        Fig.curve(x, F, t => Math.max(lo, Math.min(12, v.UD - A * Math.sin(2 * PI * t))), 0, 2, C.blue, 2.6);
        F.unclip();
        U.text(x, 'V_DD = 12 V', F.box.x + F.box.w - 4, F.Y(12) - 9, C.gold, 'right', 12, 700);
        U.text(x, $t`静态 ${f(v.UD, 2)} V`, F.box.x + 6, F.Y(v.UD) - 9, C.mut, 'left', 11, 700);
        if (i >= 1) U.text(x, $t`进入可变电阻区 ${f(lo, 2)} V`, F.box.x + F.box.w * 0.36, F.Y(lo) + 11, C.red, 'center', 12, 700);
      }),
      ask: [
        { l: $t('向上最多') + ' =', a: v => v.up, u: 'V' },
        { l: $t('向下最多') + ' =', a: v => v.dn, u: 'V' },
        { l: $t('最大对称幅度') + ' =', a: v => v.om, u: 'V' },
        { q: '先出现失真的是', o: ['上半部（管子趋于截止）', '下半部（进入可变电阻区）'], a: v => v.up < v.dn ? 0 : 1, why: [v => $t`上面余量 ${f(v.up, 2)} V，下面 ${f(v.dn, 2)} V，余量小的一侧先失真。`, v => $t`上面余量 ${f(v.up, 2)} V，下面 ${f(v.dn, 2)} V，余量小的一侧先失真。`] }
      ],
      hint: ['向上的极限：i_D = 0，u_D = V_DD。', '向下的极限：u_DS = u_GS − U_th，注意这时 u_GS 也变大了。'],
      sol: [
        ['向上', v => $t`管子关断时 R_d 上没有压降：<span class="f">ΔU_+ = V_{DD} − U_D = I_D·R_d = ${f(v.up, 2)} V</span>`],
        ['向下的边界', v => $t`U_S 被 C_s 固定在 1 V。令 x = u_GS − U_th，边界上 u_DS = x：<span class="f">12 − 1 − 0.5x²·${v.Rd} = x，x = ${f(v.x, 3)} V，i_D = ${f(v.i, 3)} mA</span>`],
        ['向下幅度', v => $t`<span class="f">ΔU_− = (i_D − I_D)·R_d = ${f(v.dn, 2)} V</span>`],
        ['结论', v => $t`对称不失真幅度取两者中小的：<span class="f">${f(v.om, 2)} V</span>R_d 太大会把 Q 点压低、下面先削；太小则上面先削。靠近截止时曲线很弯，实际还要再留余量。`]
      ],
      way: '上限看电源，下限看 u_DS 够不够。',
      trap: '下限写成 0 V 或者直接用静态的 U_GS − U_th 当边界（那只是近似）。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'spread', lv: 3, kp: ['参数离散与工作点稳定', '偏置方式的选择', '源极电阻与旁路电容'], t: '读数据手册：U_th 从 1.5 到 2.5 V',
      vars: { Rs: [3, 5, 2] },
      calc: v => { const UG = 3 + v.Rs, a = solveQ(UG, 1, 1.5, v.Rs)[0], b = solveQ(UG, 1, 2.5, v.Rs)[0]; return { UG, f1: 2.25, f2: 0.25, a, b }; },
      stem: v => $t`数据手册写着某 NMOS 的 U_th = 1.5 ～ 2.5 V（典型 2 V），K 按 1 mA/V² 计。要求 I_D 约 1 mA。方案甲：R_s = 0，栅极固定给 3 V。方案乙：R_s = ${v.Rs} kΩ，栅极固定给 ${v.UG} V。批量生产时两种方案的 I_D 范围各是多少？`,
      fig: (el, v) => Fig.cv(el, 250, (c, i) => {
        const x = c.ctx, L = 46, W = c.w - L - 14;
        const F = U.frame(x, { x: L, y: 14, w: W, h: 200 }, { xr: [1, v.UG + 0.3], yr: [0, 2.8], xlabel: 'u_GS / V', ylabel: 'i_D / mA', ny: 4 });
        F.clip();
        [1.5, 2.5].forEach((t, k) => Fig.curve(x, F, u => u > t ? (u - t) ** 2 : 0, 1, v.UG + 0.3, k ? C.blue : C.gold, 2.4));
        if (i >= 0) U.vline(x, F, 3, C.ink, [6, 4], 1.6);
        if (i >= 1) Fig.curve(x, F, u => (v.UG - u) / v.Rs, 1, v.UG, C.red, 2.2);
        F.unclip();
        U.text(x, 'U_th = 1.5 V', F.box.x + 16, F.box.y + 28, C.gold, 'left', 12, 700);
        U.text(x, 'U_th = 2.5 V', F.box.x + 16, F.box.y + 46, C.blue, 'left', 12, 700);
        if (i >= 0) { U.dot(x, F, 3, 2.25, C.ink, 4.5); U.dot(x, F, 3, 0.25, C.ink, 4.5); U.text(x, '方案甲', F.X(3) + 8, F.Y(2.6), C.ink, 'left', 12, 700); }
        if (i >= 1) { U.dot(x, F, v.UG - v.a * v.Rs, v.a, C.red, 5); U.dot(x, F, v.UG - v.b * v.Rs, v.b, C.red, 5); U.text(x, '方案乙的直线', F.box.x + F.box.w - 4, F.box.y + 9, C.red, 'right', 12, 700); }
      }),
      ask: [
        { l: $t('甲 I_Dmax') + ' =', a: v => v.f1, u: 'mA' },
        { l: $t('甲 I_Dmin') + ' =', a: v => v.f2, u: 'mA' },
        { l: $t('乙 I_Dmax') + ' =', a: v => v.a, u: 'mA' },
        { l: $t('乙 I_Dmin') + ' =', a: v => v.b, u: 'mA' },
        { q: '方案乙付出的代价是', o: ['R_s 占掉一部分电源电压，输出摆幅变小', '输入电阻变小', '需要负电源'], a: 0, why: ['', '栅极端的电阻没有变。', '栅极电压由正电源分压得到。'] },
        { q: '要保住交流增益，应该', o: ['在 R_s 两端并旁路电容', '把 R_s 去掉', '加大栅极电阻'], a: 0, why: ['', '那直流稳定性也没了。', '栅极电阻不影响增益分母。'] }
      ],
      hint: ['甲：直接代平方律。乙：直线和两条抛物线各求一个交点。'],
      sol: [
        ['方案甲', '过驱动电压直接随 U_th 变：1.5 V 和 0.5 V，平方后是 2.25 mA 和 0.25 mA，相差 9 倍，有些板子根本放不好。'],
        ['方案乙', v => $t`解 <span class="f">I_D = (${v.UG} − ${v.Rs}·I_D − U_{th})²</span>得 U_th = 1.5 V 时 ${f(v.a, 3)} mA，2.5 V 时 ${f(v.b, 3)} mA。`],
        ['为什么变稳', '电流偏大 → 源极电压升高 → U_GS 减小 → 电流被拉回。这就是直流负反馈，和三极管的 R_e 一样。'],
        ['工程结论', v => $t`范围从 9 倍缩到 ${f(v.a / v.b, 2)} 倍。R_s 越大越稳，但吃掉的电压越多。按数据手册的最小、最大值各算一遍，不要只算典型值。`]
      ],
      way: '批量设计：按参数的两个极端各算一次 Q 点。',
      trap: '拿一只样片调好固定栅压就投产。'
    },
    {
      id: 'design', lv: 3, kp: ['共源电路设计', '跨导', '分压偏置与静态工作点'], t: '从指标倒推四只电阻',
      vars: { V: [12, 15, 18], Ut: [2, 1.5, 2], K: [0.5, 1, 0.5], I: [2, 1, 0.5], US: [2, 3, 2], UD: [7, 9, 11], R2: [100, 150, 100] },
      calc: v => { const ov = Math.sqrt(v.I / v.K), UG = v.US + v.Ut + ov, Rd = (v.V - v.UD) / v.I, gm = 2 * v.K * ov; return { ov, UG, UGS: v.Ut + ov, Rs: v.US / v.I, Rd, R1: v.R2 * (v.V - UG) / UG, A: -gm * Rd, gm }; },
      stem: v => $t`V_DD = ${v.V} V，管子 K = ${v.K} mA/V²，U_th = ${v.Ut} V。要求 I_D = ${v.I} mA，U_S = ${v.US} V，U_D = ${v.UD} V，取 R_g2 = ${v.R2} kΩ。求 R_s、R_d、R_g1，以及（有 C_s、空载时的）A_u。`,
      fig: (el, v) => Fig.sch(el, csSpec({ r1: '?', r2: v.R2 + ' kΩ', rd: '?', rs: '?' }), (S, i) => {
        S.label('Rs', i >= 0 ? f(v.Rs, 2) + ' kΩ' : '?'); S.label('Rd', i >= 1 ? f(v.Rd, 2) + ' kΩ' : '?'); S.label('Rg1', i >= 2 ? f(v.R1, 0) + ' kΩ' : '?');
        S.light([['Rs'], ['Rd'], ['Rg1', 'Rg2'], ['Q', 'Rd']][i] || []);
      }),
      ask: [
        { l: 'R_s =', a: v => v.Rs, u: 'kΩ' },
        { l: 'R_d =', a: v => v.Rd, u: 'kΩ' },
        { l: 'R_{g1} =', a: v => v.R1, u: 'kΩ' },
        { l: 'A_u =', a: v => v.A, u: '' },
        { q: '手摸栅极引脚或插拔时常把这类管子打坏，电路上常见的保护是', o: ['栅极串小电阻并加钳位二极管', '把 R_d 加大', '去掉 R_g2'], a: 0, why: ['', '和静电无关。', '那样偏置就没了。'] }
      ],
      hint: ['先由 I_D 反推过驱动电压，再得 U_G。'],
      sol: [
        ['源极和漏极电阻', v => $t`<span class="f">R_s = U_S/I_D = ${f(v.Rs, 2)} kΩ，R_d = (V_{DD} − U_D)/I_D = ${f(v.Rd, 2)} kΩ</span>`],
        ['栅极需要多少伏', v => $t`<span class="f">U_{GS} − U_{th} = √(I_D/K) = ${f(v.ov, 2)} V，U_G = U_S + U_{GS} = ${v.US} + ${f(v.UGS, 2)} = ${f(v.UG, 2)} V</span>`],
        ['分压电阻', v => $t`<span class="f">R_{g1} = R_{g2}·(V_{DD} − U_G)/U_G = ${f(v.R1, 0)} kΩ</span>取最接近的标准值。`],
        ['验区和增益', v => $t`U_DS = ${v.UD - v.US} V ≥ ${f(v.ov, 2)} V，在恒流区。<span class="f">g_m = 2K(U_{GS} − U_{th}) = ${f(v.gm, 2)} mS，A_u = −g_m·R_d = ${f(v.A, 2)}</span>`]
      ],
      way: '设计是分析反着走：电流 → 各点电压 → 电阻。',
      trap: '忘了 U_G 要在 U_GS 之上再加 U_S。',
      chk: 'U_th 只给典型值时，还要按上一题的办法校核两个极端。'
    },
    {
      id: 'fault', lv: 3, kp: ['共源电路的故障', '分压偏置与静态工作点'], t: '量三个电压，判断哪里坏了',
      stem: '共源放大电路：V_DD = 15 V，R_g1 = 200 kΩ，R_g2 = 100 kΩ，R_d = 10 kΩ，R_s = 4 kΩ（并 C_s）。正常时 U_G = 5 V，U_S = 2 V，U_D = 10 V，放大倍数约 10。下面四块板各是什么故障？',
      fig: el => {
        const rows = [['正常', '5', '2', '10'], ['甲', '0', '0', '15'], ['乙', '15', '4.2', '4.4'], ['丙', '5', '0', '15'], ['丁', '5', '2', '10']];
        return Fig.stack(el, [
          d => Fig.hl(d, csSpec({ r1: '200 kΩ', r2: '100 kΩ', rd: '10 kΩ', rs: '4 kΩ' }), [[], ['Rg1'], ['Rg2'], ['Q'], ['Cs']]),
          d => Fig.cv(d, 168, (c, i) => {
            const x = c.ctx, W = c.w, xs = [0.14, 0.38, 0.6, 0.82].map(k => k * W);
            ['板', 'U_G / V', 'U_S / V', 'U_D / V'].forEach((t, k) => U.text(x, $t(t), xs[k], 14, C.mut, 'center', 12, 700));
            rows.forEach((r, j) => { const y = 42 + j * 27; if (i === j && j) { x.save(); x.fillStyle = 'rgba(200,60,60,.1)'; x.fillRect(4, y - 12, W - 8, 24); x.restore(); } r.forEach((t, k) => U.text(x, k ? t : $t(t), xs[k], y, C.ink, 'center', 13, k ? 400 : 700)); });
          })
        ]);
      },
      ask: [
        { q: '甲', o: ['R_g1 开路', 'R_g2 开路', 'R_d 开路'], a: 0, why: ['', '那样栅极会被拉到电源电压。', '那样栅极仍应是 5 V。'] },
        { q: '乙', o: ['R_g1 开路', 'R_g2 开路', 'C_s 短路'], a: 1, why: ['那样栅极是 0 V。', '', '那样源极应是 0 V。'] },
        { q: '丙', o: ['R_d 开路', '管子损坏（漏源不导通）', 'C_1 开路'], a: 1, why: ['那样漏极不会是 15 V。', '', '耦合电容不影响直流电压。'] },
        { q: '丁：直流完全正常，放大倍数只有 2 左右', o: ['C_s 开路', 'R_g1 变值', '管子损坏'], a: 0, why: ['', '那样直流电压会变。', '那样直流电压会变。'] },
        { q: '用普通数字表量栅极电压时要注意', o: ['偏置电阻很大时，表的内阻会把读数拉低', '一定要断电量', '栅极不能量'], a: 0, why: ['', '断电量不到工作电压。', '可以量，只是要考虑负载效应。'] }
      ],
      hint: ['先看栅极对不对，再看有没有电流。'],
      sol: [
        ['顺序', '先量 U_G（偏置对不对），再量 U_S、U_D（有没有电流、电流多大），直流都对了才查交流通路。'],
        ['甲', '栅极 0 V：上偏置电阻开路（或栅极对地短路）。管子截止，漏极停在电源电压。'],
        ['乙', '栅极被 R_g1 直接拉到 15 V：下偏置电阻开路。管子完全导通进入可变电阻区，漏源只差零点几伏。'],
        ['丙', '栅压正常却没有电流：管子本身坏了。'],
        ['丁', '直流对、增益从 10 掉到约 2：g_m = 1 mS、R_s = 4 kΩ，1 + g_m·R_s = 5，正是没有旁路电容的值。']
      ],
      way: '直流三点电压能定位大部分偏置故障，剩下的看增益。',
      trap: '一上来就换管子。'
    }
  ]);
})();
