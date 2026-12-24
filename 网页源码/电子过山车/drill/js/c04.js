/* 第 4 章 放大电路（固定偏置共射）。写法样板：其余各章照这个来 */
(function () {
  const f = U.f, UBE = 0.7, UCES = 0.3, RBB = 200;
  /* 静态工作点和微变参数：电阻 kΩ，电流 mA，IB 用 µA */
  const dc = v => { const IB = (v.Vcc - UBE) / v.RB * 1000, IC = v.be * IB / 1000; return { IB, IC, UCE: v.Vcc - IC * v.RC }; };
  const small = v => { const q = dc(v), IE = (1 + v.be) * q.IB / 1000, rbe = (RBB + (1 + v.be) * 26 / IE) / 1000, Rp = v.RL ? v.RC * v.RL / (v.RC + v.RL) : v.RC; return { ...q, IE, rbe, Rp, Au: -v.be * Rp / rbe, Auo: -v.be * v.RC / rbe, Ri: v.RB * rbe / (v.RB + rbe) }; };
  const neg = (x, d) => f(x, d).replace('-', '−');

  Course.chapter({
    id: 'ch4', n: 4, t: '放大电路', de: 'Verstärkerschaltung', s: '静态工作点、负载线、微变等效、失真',
    h: '共射放大电路：先算静态，再算动态',
    lede: ['放大电路的题几乎都分两步：先用直流通路求静态工作点，再用交流通路和微变等效电路求放大倍数、输入电阻、输出电阻。顺序不能反，因为 r_{be} 要用静态电流来算。', '做这类题就两步：先看没有信号时阀门停在哪儿，再看信号来了水位晃多大。先后不能颠倒。'],
    learn: '../index.html#ch4',
    kp: ['静态工作点', '三种工作状态', '直流通路和交流通路', '直流负载线', '微变等效和 r_{be}', '电压放大倍数', '输入电阻和输出电阻', '失真和最大输出幅度'],
    sum: '先静态后动态：Q 点定 r_{be}，r_{be} 定 A_u；Q 点离截止和饱和哪边近，就先在哪边失真。',
    sumS: '阀门平时停在中间，信号来了才能上下都晃得开。',
    cheat: [
      ['I_{BQ} = (V_{CC} − U_{BE}) / R_B', '固定偏置的基极电流'],
      ['I_{CQ} = β·I_{BQ}', '只在放大区成立'],
      ['U_{CEQ} = V_{CC} − I_{CQ}·R_C', '算出来小于 U_{CES}，说明其实已经饱和'],
      ['r_{be} = r_{bb′} + (1 + β)·26 mV / I_{EQ}', 'r_{bb′} 常取 200 Ω；英美教材写 r_π = β / g_m'],
      ['A_u = −β·R_L′ / r_{be}，R_L′ = R_C ∥ R_L', '负号表示输出和输入反相'],
      ['R_i = R_B ∥ r_{be}，R_o ≈ R_C', '求 R_i 时不包括信号源内阻，求 R_o 时不包括负载'],
      ['U_{om} = min(I_{CQ}·R_L′，U_{CEQ} − U_{CES})', '前一项小：先截止失真；后一项小：先饱和失真']
    ]
  });

  const OPT = ['放大', '饱和', '截止'];
  Drill.add('ch4', [
    /* ---------- 基础 ---------- */
    {
      id: 'qp', lv: 1, kp: ['静态工作点'], t: '求固定偏置电路的静态工作点',
      vars: { Vcc: [12, 15, 9], RB: [560, 680, 390], RC: [3, 2.7, 2], be: [100, 80, 120] }, calc: dc,
      stem: v => $t`固定偏置共射电路：V_{CC} = ${v.Vcc} V，R_B = ${v.RB} kΩ，R_C = ${v.RC} kΩ，β = ${v.be}，U_{BE} = 0.7 V。求 I_{BQ}、I_{CQ} 和 U_{CEQ}。`,
      fig: (el, v) => Fig.lit(Fig.ce(el, v, { mode: 'dc' }), [['V', 'RB'], ['T'], ['RC'], ['T']]),
      ask: [{ l: 'I_{BQ} =', a: v => v.IB, u: 'µA' }, { l: 'I_{CQ} =', a: v => v.IC, u: 'mA' }, { l: 'U_{CEQ} =', a: v => v.UCE, u: 'V', tol: 0.03 }],
      hint: ['从电源出发，经 R_B、发射结回到地，这条回路上只有 R_B 和 0.7 V。', '集电极回路里，R_C 上的压降是 I_{CQ}·R_C。'],
      sol: [
        ['沿基极回路求 I_{BQ}', v => $t`电源电压由 R_B 和发射结分担，发射结固定吃掉 0.7 V，剩下的全在 R_B 上：<span class="f">I_{BQ} = (V_{CC} − U_{BE}) / R_B = (${v.Vcc} − 0.7) V / ${v.RB} kΩ = ${f(v.IB, 1)} µA</span>`],
        ['用 β 求 I_{CQ}', v => $t`先假设管子在放大区，集电极电流是基极电流的 β 倍：<span class="f">I_{CQ} = β·I_{BQ} = ${v.be} × ${f(v.IB, 1)} µA = ${f(v.IC, 2)} mA</span>`],
        ['沿集电极回路求 U_{CEQ}', v => $t`电源电压减去 R_C 上的压降，就是管子两端的电压：<span class="f">U_{CEQ} = V_{CC} − I_{CQ}·R_C = ${v.Vcc} − ${f(v.IC, 2)} × ${v.RC} = ${f(v.UCE, 2)} V</span>`],
        ['回头验证假设', v => $t`U_{CEQ} = ${f(v.UCE, 2)} V，比饱和压降 0.3 V 大得多，也没有贴近 V_{CC}，管子确实在放大区，前面的 I_{CQ} = β·I_{BQ} 可以用。`]
      ],
      chk: '把三段电压加起来看：U_{CEQ} 加上 R_C 的压降应该正好等于 V_{CC}。',
      way: '基极回路求 I_B → 乘 β 得 I_C → 集电极回路求 U_{CE} → 检查是不是真在放大区。',
      trap: '忘了最后一步。U_{CEQ} 算出负数或者小于 0.3 V 时，说明管子已经饱和，I_{CQ} = β·I_{BQ} 不成立。'
    },
    {
      id: 'state', lv: 1, kp: ['三种工作状态'], t: '量三个脚的电位，判断工作状态',
      stem: '用万用表量四只硅管三个电极对地的电位，结果标在图上（①②③ 是 NPN，④ 是 PNP）。判断每只管子的状态。',
      fig: el => {
        const T = (id, x, kk) => ({ id, k: kk || 'NPN', at: [x, 6], l: '' }), n = (x, c, b, e, i, pnp) => [{ at: [x + 2, 2.7], t: (pnp ? 'E ' : 'C ') + (pnp ? e : c) + ' V', an: 'middle', cls: 'b' }, { at: [x - 0.3, 5.2], t: 'B', an: 'end', cls: 'b' }, { at: [x - 0.3, 6.9], t: b + ' V', an: 'end', cls: 'b' }, { at: [x + 2, 9.3], t: (pnp ? 'C ' : 'E ') + (pnp ? c : e) + ' V', an: 'middle', cls: 'b' }, { at: [x + 1, 11], t: '①②③④'[i], an: 'middle', cls: 'b' }];
        const S = Sch(el, { w: 29.5, h: 12, min: 10, dots: false, color: false, wires: [[[3, 6], [4, 6]], [[10, 6], [11, 6]], [[17, 6], [18, 6]], [[24, 6], [25, 6]], [[6, 3.2], [6, 4]], [[13, 3.2], [13, 4]], [[20, 3.2], [20, 4]], [[27, 3.2], [27, 4]]],
          parts: [T('T1', 4), T('T2', 11), T('T3', 18), T('T4', 25, 'PNP')], notes: [].concat(n(4, 8, 2.7, 2, 0), n(11, 2.2, 2.7, 2, 1), n(18, 12, 2, 2, 2), n(25, 5, 11.3, 12, 3, true)) });
        return Fig.lit(S, [['T1', 'T2', 'T3', 'T4'], ['T1'], ['T2'], ['T3'], ['T4']]);
      },
      ask: [
        { q: '① U_C = 8 V，U_B = 2.7 V，U_E = 2 V', o: OPT, a: 0, why: ['发射结导通，U_{CE} = 6 V，集电结反偏。', '饱和时 U_{CE} 只有零点几伏，这里是 6 V。', 'U_{BE} = 0.7 V，发射结是导通的。'] },
        { q: '② U_C = 2.2 V，U_B = 2.7 V，U_E = 2 V', o: OPT, a: 1, why: ['U_C 比 U_B 还低，集电结正偏了，不是放大区。', 'U_{CE} 只有 0.2 V，集电结也正偏。', 'U_{BE} = 0.7 V，发射结是导通的。'] },
        { q: '③ U_C = 12 V，U_B = 2 V，U_E = 2 V', o: OPT, a: 2, why: ['U_{BE} = 0，没有基极电流，谈不上放大。', '饱和要有足够大的基极电流，这里没有。', 'U_{BE} = 0，发射结没导通。'] },
        { q: '④ PNP：U_E = 12 V，U_B = 11.3 V，U_C = 5 V', o: OPT, a: 0, why: ['发射极比基极高 0.7 V，集电极电位最低。', '|U_{CE}| = 7 V，离饱和很远。', 'U_{EB} = 0.7 V，发射结是导通的。'] }
      ],
      hint: ['先看发射结：|U_{BE}| 有没有 0.7 V 左右？没有就是截止。', '导通以后再看 |U_{CE}|：只剩零点几伏就是饱和。'],
      sol: [
        ['定下判断的顺序', '第一问发射结通不通，第二问 U_{CE} 还剩多少。两问就够了：<span class="f">|U_{BE}| ≪ 0.6 V → 截止；|U_{BE}| ≈ 0.7 V 且 |U_{CE}| ≤ 0.3 V → 饱和；其余 → 放大</span>'],
        ['① 放大', 'U_{BE} = 2.7 − 2 = 0.7 V，发射结导通；U_{CE} = 8 − 2 = 6 V，还很宽裕；电位顺序是 U_C > U_B > U_E。'],
        ['② 饱和', 'U_{BE} = 0.7 V，发射结导通；但 U_{CE} = 2.2 − 2 = 0.2 V，集电极电位低于基极，两个结都正偏。'],
        ['③ 截止', 'U_{BE} = 2 − 2 = 0，发射结没有导通，I_C ≈ 0。这时 R_C 上没有压降，集电极电位就等于电源电压。'],
        ['④ 放大（PNP 倒过来看）', 'PNP 的发射极电位最高：U_{EB} = 12 − 11.3 = 0.7 V 导通；U_{EC} = 12 − 5 = 7 V，宽裕；电位顺序是 U_E > U_B > U_C。']
      ],
      way: '先看 U_{BE}，再看 U_{CE}。PNP 把所有大小关系反过来。',
      trap: '只看 U_{BE} = 0.7 V 就说"放大"。放大和饱和时发射结都导通，区别在 U_{CE}。'
    },
    {
      id: 'path', lv: 1, kp: ['直流通路和交流通路'], t: '画出直流通路和交流通路',
      stem: '图中是带负载的共射放大电路，C_1、C_2 容量足够大。分别考虑直流和交流，哪些元件留下来，怎么连？',
      fig: el => {
        const v = { Vcc: 12, RB: 560, RC: 3, RL: 3, be: 100 }, modes = { '-1': 'full', 0: 'full', 1: 'dc', 2: 'ac', 3: 'ac' }, hl = { 0: ['C1', 'C2', 'V'], 3: ['RC', 'RL'] }; let S = null, m = '';
        const go = i => { const w = modes[i] || 'full'; if (w !== m) { m = w; el.innerHTML = ''; S = Fig.ce(el, v, { mode: w, hide: ['RB', 'RC', 'RL', 'V'] }); } S.light(hl[i] || []); };
        go(-1); return { step: go, tick: dt => S.tick(dt) };
      },
      ask: [
        { q: '求静态工作点时，图里还剩哪些元件？', o: ['V_{CC}、R_B、R_C、T', 'V_{CC}、R_B、R_C、R_L、T', 'u_i、R_B、R_C、R_L、T'], a: 0, why: ['电容隔直，u_i 和 R_L 都碰不到直流。', 'R_L 前面有 C_2，直流过不去。', '求静态时没有信号，也必须有直流电源。'] },
        { q: '交流通路里，R_C 的上端接到哪里？', o: ['还是接 V_{CC}', '接地', '悬空'], a: 1, why: ['V_{CC} 的电压不随信号变，对交流来说变化量为 0。', '理想直流电源对交流相当于短路。', '电源是通的，不会断开。'] },
        { q: '所以集电极带的交流负载是', o: ['R_C', 'R_C + R_L', 'R_C ∥ R_L'], a: 2, why: ['漏了 R_L：C_2 对交流是通的。', '两只电阻都是一端接集电极、一端接地，是并联。', '两只电阻都接在集电极和地之间。'] }
      ],
      hint: ['电容的规矩：对直流是断开，对交流（容量够大）是导线。', '直流电源的规矩：电压不会变，所以对交流来说是导线。'],
      sol: [
        ['先认出两类要改的元件', '一类是电容 C_1、C_2，一类是直流电源 V_{CC}。其他元件原样保留。'],
        ['直流通路：电容断开', 'C_1 断开，信号源碰不到基极；C_2 断开，R_L 碰不到集电极。留下 V_{CC}、R_B、R_C 和管子。'],
        ['交流通路：电容和电源都变成导线', 'V_{CC} 的电压是死的，信号来了也不动，所以对变化量来说它就是一根导线：R_B、R_C 的上端都接到了地。'],
        ['看清谁和谁并联', 'R_C 一端接集电极、一端接地，R_L 也是，两只并联：<span class="f">R_L′ = R_C ∥ R_L</span>R_B 则并在输入端和地之间。']
      ],
      way: '直流：电容断开，信号去掉。交流：大电容和直流电源都换成导线，再把图重新画一遍。',
      trap: '在交流通路里还把 R_C 接到 V_{CC} 上，于是看不出 R_C 和 R_L 是并联。'
    },
    {
      id: 'rbe', lv: 1, kp: ['微变等效和 r_{be}'], t: '由静态电流求 r_{be}',
      vars: { IE: [1, 2, 0.5], be: [100, 50, 100] }, calc: v => ({ rbe: (RBB + (1 + v.be) * 26 / v.IE) / 1000, gm: v.IE * v.be / (1 + v.be) / 26 * 1000 }),
      stem: v => $t`一只三极管 I_{EQ} = ${v.IE} mA，β = ${v.be}，r_{bb′} = 200 Ω，室温。求 r_{be}，再按英美教材的习惯求跨导 g_m = I_{CQ} / U_T（U_T = 26 mV）。`,
      fig: (el, v) => Fig.input(el, { IE: v.IE, be: v.be, rbb: RBB }),
      ask: [{ l: 'r_{be} =', a: v => v.rbe, u: 'kΩ' }, { l: 'g_m =', a: v => v.gm, u: 'mS', tol: 0.025 }, { q: '静态电流加大一倍，r_{be} 会', o: ['差不多减小一半', '不变', '差不多加大一倍'], a: 0, why: ['主要的一项和 I_{EQ} 成反比。', 'r_{be} 不是固定的零件参数，它跟着工作点走。', '方向反了：电流越大，曲线越陡，电阻越小。'] }],
      hint: ['r_{be} 有两部分：基区的体电阻 r_{bb′}，加上发射结的动态电阻折算到基极。', '动态电阻是 26 mV / I_{EQ}，折算到基极要乘 (1 + β)。'],
      sol: [
        ['先弄清 r_{be} 是什么', '它是输入特性曲线在 Q 点的切线斜率的倒数：基极电压变一点点，基极电流变多少。信号很小时，弯的曲线可以用这条切线代替。'],
        ['代公式', v => $t`发射结的动态电阻是 26 mV / I_{EQ}。流过它的是 i_e，比 i_b 大 (1 + β) 倍，所以从基极看进去要乘 (1 + β)：<span class="f">r_{be} = r_{bb′} + (1 + β)·26 mV / I_{EQ} = 200 + ${1 + v.be} × 26 / ${v.IE} = ${f(v.rbe * 1000, 0)} Ω ≈ ${f(v.rbe, 2)} kΩ</span>`],
        ['求跨导', v => $t`I_{CQ} = I_{EQ}·β / (1 + β)，几乎等于 I_{EQ}：<span class="f">g_m = I_{CQ} / U_T = ${f(v.IE * v.be / (1 + v.be), 3)} mA / 26 mV = ${f(v.gm, 1)} mS</span>意思是基极电压每变 1 mV，集电极电流变 ${f(v.gm / 1000, 4)} mA。`],
        ['看电流加倍会怎样', v => $t`第二项和 I_{EQ} 成反比，而且比 200 Ω 大得多。I_{EQ} 从 ${v.IE} mA 变成 ${2 * v.IE} mA，r_{be} 从 ${f(v.rbe, 2)} kΩ 降到 ${f((RBB + (1 + v.be) * 13 / v.IE) / 1000, 2)} kΩ。`]
      ],
      chk: '两套教材的参数对得上：r_{be} − r_{bb′} = β / g_m。英美教材常把 r_{bb′} 忽略，直接写 r_π = β / g_m。',
      way: '看到 r_{be} 就先去找 I_{EQ}；没给就先求静态工作点。',
      trap: '把 26 mV / I_{EQ} 直接当成 r_{be}，忘了乘 (1 + β)。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'gain', lv: 2, kp: ['电压放大倍数', '微变等效和 r_{be}', '输入电阻和输出电阻'], t: '求放大倍数、输入电阻、输出电阻',
      vars: { RB: [470, 750, 560], RC: [2.7, 3.9, 3], RL: [5.1, 10, 1.5], be: [100, 120, 80], Vcc: [12] }, calc: small,
      stem: v => $t`共射放大电路：V_{CC} = 12 V，R_B = ${v.RB} kΩ，R_C = ${v.RC} kΩ，R_L = ${v.RL} kΩ，β = ${v.be}，r_{bb′} = 200 Ω，电容足够大。求带负载时的 A_u，以及 R_i、R_o。`,
      fig: (el, v) => {
        let S = null, m = 0; const hl = { 0: ['RB', 'RC', 'T'], 1: ['rbe'], 2: ['RC', 'RL'], 3: ['G', 'rbe'], 4: ['RB', 'rbe'], 5: ['RC'] };
        const go = i => { const w = i < 1 ? 1 : 2; if (w !== m) { m = w; el.innerHTML = ''; S = w === 1 ? Fig.ce(el, v) : Fig.ac(el, v); } S.light(hl[i] || []); };
        go(-1); return { step: go, tick: dt => S.tick(dt) };
      },
      ask: [{ l: 'A_u =', a: v => v.Au, u: '', tol: 0.03 }, { l: 'R_i =', a: v => v.Ri, u: 'kΩ', tol: 0.03 }, { l: 'R_o =', a: v => v.RC, u: 'kΩ' }],
      hint: ['没有静态电流就没有 r_{be}：先求 I_{BQ}、I_{EQ}。', 'R_C 和 R_L 在交流通路里并联。', '求 R_o 时把 u_i 短路，βi_b = 0，从输出端往里看只剩 R_C。'],
      sol: [
        ['先求静态电流', v => $t`r_{be} 要用 I_{EQ}，所以先算静态：<span class="f">I_{BQ} = (12 − 0.7) / ${v.RB} kΩ = ${f(v.IB, 1)} µA</span><span class="f">I_{EQ} = (1 + β)·I_{BQ} = ${f(v.IE, 2)} mA，U_{CEQ} = ${f(v.UCE, 2)} V（在放大区）</span>`],
        ['求 r_{be}，换成微变等效电路', v => $t`<span class="f">r_{be} = 200 + ${1 + v.be} × 26 / ${f(v.IE, 2)} ≈ ${f(v.rbe, 2)} kΩ</span>管子换成两样东西：b、e 之间一只电阻 r_{be}，c、e 之间一个受控电流源 β·i_b。`],
        ['求集电极的交流负载', v => $t`R_C、R_L 都接在集电极和地之间，并联：<span class="f">R_L′ = ${v.RC} ∥ ${v.RL} = ${f(v.Rp, 2)} kΩ</span>`],
        ['写出 u_o 和 u_i，相除', v => $t`u_i 全加在 r_{be} 上：u_i = i_b·r_{be}。β·i_b 从集电极往下流，在 R_L′ 上产生上负下正的电压：u_o = −β·i_b·R_L′。i_b 约掉：<span class="f">A_u = −β·R_L′ / r_{be} = −${v.be} × ${f(v.Rp, 2)} / ${f(v.rbe, 2)} ≈ ${neg(v.Au, 0)}</span>负号表示反相：输入往上，输出往下。`],
        ['从输入端看进去求 R_i', v => $t`u_i 同时加在 R_B 和 r_{be} 上，两只并联，R_B 大得多，几乎不起作用：<span class="f">R_i = R_B ∥ r_{be} = ${v.RB} ∥ ${f(v.rbe, 2)} ≈ ${f(v.Ri, 2)} kΩ</span>`],
        ['从输出端看进去求 R_o', v => $t`u_i 短路后 i_b = 0，受控电流源没有电流，等于断开，只剩 R_C：<span class="f">R_o ≈ R_C = ${v.RC} kΩ</span>`]
      ],
      chk: v => $t`用英美教材的写法再算一遍：g_m = I_{CQ} / 26 mV = ${f(v.IC / 26 * 1000, 0)} mS，A_u ≈ −g_m·R_L′ = ${neg(-v.IC / 26 * 1000 * v.Rp, 0)}。数值大一些，因为这种写法忽略了 r_{bb′}，量级和符号都对得上。`,
      way: '静态电流 → r_{be} → 画微变等效电路 → A_u、R_i、R_o 三个量各看一眼图。',
      trap: '忘了并上 R_L，算成空载放大倍数；或者把 R_L 也算进 R_o。R_o 是放大电路自己的，不包括负载。'
    },
    {
      id: 'line', lv: 2, kp: ['直流负载线', '静态工作点'], t: '从负载线读出整个电路',
      vars: { Vcc: [12, 15, 10], RC: [3, 3, 4], IBQ: [20, 25, 10], IB: [[10, 20, 30, 40], [10, 25, 40, 50], [5, 10, 15, 20]], top: [5, 6, 3], be: [100] }, calc: v => ({ isc: v.Vcc / v.RC, IC: v.be * v.IBQ / 1000, UCE: v.Vcc - v.be * v.IBQ / 1000 * v.RC, RB: (v.Vcc - UBE) / v.IBQ * 1000 }),
      stem: v => $t`图中是三极管的输出特性和电路的直流负载线（蓝线）。静态基极电流是 ${v.IBQ} µA。只看图，求 V_{CC}、R_C、β 和 R_B（固定偏置，U_{BE} = 0.7 V）。`,
      fig: (el, v) => Fig.line(el, v, { steps: i => ({ dc: 1, q: i >= 2, ends: i >= 0 }) }),
      ask: [{ l: 'V_{CC} =', a: v => v.Vcc, u: 'V' }, { l: 'R_C =', a: v => v.RC, u: 'kΩ', tol: 0.03 }, { l: 'β =', a: v => v.be, u: '', tol: 0.05 }, { l: 'R_B =', a: v => v.RB, u: 'kΩ', tol: 0.03 }],
      hint: ['负载线和横轴的交点：i_C = 0，管子两端的电压就是电源电压。', '负载线和纵轴的交点：u_{CE} = 0，电流是 V_{CC} / R_C。', 'Q 点是负载线和 I_{BQ} 那条曲线的交点。'],
      sol: [
        ['看横轴交点', v => $t`i_C = 0 时 R_C 上没有压降，u_{CE} 等于电源电压：<span class="f">V_{CC} = ${v.Vcc} V</span>`],
        ['看纵轴交点', v => $t`u_{CE} = 0 时，电源电压全在 R_C 上，电流是 ${f(v.isc, 1)} mA：<span class="f">R_C = V_{CC} / ${f(v.isc, 1)} mA = ${v.Vcc} / ${f(v.isc, 1)} = ${v.RC} kΩ</span>负载线的斜率就是 −1 / R_C。`],
        ['找 Q 点，读 I_{CQ}', v => $t`负载线和 I_B = ${v.IBQ} µA 那条曲线相交于 Q：u_{CE} = ${f(v.UCE, 1)} V，i_C = ${f(v.IC, 1)} mA。<span class="f">β = I_{CQ} / I_{BQ} = ${f(v.IC, 1)} mA / ${v.IBQ} µA = ${v.be}</span>`],
        ['由 I_{BQ} 反推 R_B', v => $t`基极回路：V_{CC} 减去 0.7 V 全加在 R_B 上：<span class="f">R_B = (${v.Vcc} − 0.7) V / ${v.IBQ} µA = ${f(v.RB, 0)} kΩ</span>`]
      ],
      chk: v => $t`代回去：U_{CEQ} = ${v.Vcc} − ${f(v.IC, 1)} × ${v.RC} = ${f(v.UCE, 1)} V，和图上的 Q 点一致。`,
      way: '横轴交点给 V_{CC}，斜率给 R_C，Q 点给 I_{CQ}、U_{CEQ}，哪条曲线给 I_{BQ}。',
      trap: '以为换 R_B 会移动负载线。负载线只由 V_{CC} 和 R_C 决定，换 R_B 只是让 Q 点沿着它滑动。'
    },
    {
      id: 'meas', lv: 2, kp: ['输入电阻和输出电阻', '电压放大倍数'], t: '实验里怎么测 R_i 和 R_o',
      vars: { Us: [10, 20, 15], Rs: [1, 2, 1.5], Ui: [6, 8, 10], Uoo: [1.2, 1.6, 1.5], Uo: [0.8, 1, 0.9], RL: [6, 4, 3] }, calc: v => ({ Ri: v.Ui * v.Rs / (v.Us - v.Ui), Ro: (v.Uoo / v.Uo - 1) * v.RL, Au: -v.Uo * 1000 / v.Ui, Ii: (v.Us - v.Ui) / v.Rs }),
      stem: v => $t`实验测一个反相放大电路。信号源 ${v.Us} mV 经串联电阻 R = ${v.Rs} kΩ 接到输入端，测得输入端 U_i = ${v.Ui} mV。输出端空载时 ${v.Uoo} V，接上 R_L = ${v.RL} kΩ 后降到 ${v.Uo} V（都是有效值，波形无失真）。求 R_i、R_o 和带负载的 A_u。`,
      fig: (el, v) => Fig.lit(Fig.box(el, v), [['Rs'], ['Ri'], ['Ro', 'RL'], ['E']]),
      ask: [{ l: 'R_i =', a: v => v.Ri, u: 'kΩ' }, { l: 'R_o =', a: v => v.Ro, u: 'kΩ', tol: 0.03 }, { l: 'A_u =', a: v => v.Au, u: '', tol: 0.02 }],
      hint: ['输入端：R 和 R_i 串联分压，先求出流过 R 的电流。', '输出端：接上负载后少掉的电压，落在 R_o 上了。'],
      sol: [
        ['由串联电阻求输入电流', v => $t`直接测微安级的交流电流很难，所以串一只已知电阻，量它两端的电压差：<span class="f">I_i = (U_s − U_i) / R = (${v.Us} − ${v.Ui}) mV / ${v.Rs} kΩ = ${f(v.Ii, 2)} µA</span>`],
        ['求输入电阻', v => $t`输入电阻就是输入电压除以输入电流：<span class="f">R_i = U_i / I_i = ${v.Ui} mV / ${f(v.Ii, 2)} µA = ${f(v.Ri, 2)} kΩ</span>`],
        ['由掉压求输出电阻', v => $t`空载时 R_o 里没有电流，量到的 ${v.Uoo} V 就是内部电压。接上负载，R_o 和 R_L 分压：<span class="f">U_o = U_o′·R_L / (R_o + R_L) → R_o = (U_o′ / U_o − 1)·R_L</span><span class="f">R_o = (${v.Uoo} / ${v.Uo} − 1) × ${v.RL} = ${f(v.Ro, 2)} kΩ</span>`],
        ['求带负载的放大倍数', v => $t`用带负载时的输出除以输入端的电压，反相取负号：<span class="f">A_u = −U_o / U_i = −${v.Uo * 1000} mV / ${v.Ui} mV = ${neg(v.Au, 0)}</span>`]
      ],
      chk: v => $t`负载电流 ${v.Uo} V / ${v.RL} kΩ = ${f(v.Uo / v.RL, 3)} mA，乘 R_o 得 ${f(v.Uo / v.RL * v.Ro, 2)} V，正好是少掉的电压。`,
      way: '输入端串电阻看分压，输出端接负载看掉压。这两招对任何放大电路都管用，不用知道里面是什么。',
      trap: 'A_u 用 U_i 做分母，不是信号源电压 U_s。用 U_s 做分母得到的是源电压放大倍数 A_{us}，要小一些。'
    },
    {
      id: 'sat', lv: 2, kp: ['三种工作状态', '静态工作点'], t: '算出来的 U_{CE} 是负数，怎么办',
      vars: { RB: [180, 150, 100], RC: [3, 2, 1.5], be: [100, 100, 120], Vcc: [12] }, calc: v => { const q = dc(v), ICS = (v.Vcc - UCES) / v.RC; return { ...q, ICS, IBS: ICS / v.be * 1000, Rmin: (v.Vcc - UBE) / (ICS / v.be) }; },
      stem: v => $t`V_{CC} = 12 V，R_B = ${v.RB} kΩ，R_C = ${v.RC} kΩ，β = ${v.be}，U_{CES} = 0.3 V。实际的 I_C 是多少？想让管子留在放大区，R_B 至少要多大？`,
      fig: (el, v) => { const S = Fig.ce(el, v, { mode: 'dc', volt: true }); return { step: i => { const fix = i >= 3; S.set({ RB: fix ? v.Rmin * 1000 : v.RB * 1000 }); S.label('RB', fix ? '≥ ' + U.f(v.Rmin, 0) + ' kΩ' : v.RB + ' kΩ'); S.show2(); S.light([['RB'], ['T'], ['RC'], ['RB']][i] || []); }, tick: dt => S.tick(dt) }; },
      ask: [{ q: '管子工作在', o: ['放大区', '饱和区', '截止区'], a: 1, why: ['按放大区算，U_{CE} 会是负数，不可能。', '基极电流给得太多，集电极电流已经被 R_C 限住。', '基极电流好几十微安，离截止很远。'] }, { l: 'I_C =', a: v => v.ICS, u: 'mA' }, { l: 'R_B ≥', a: v => v.Rmin, u: 'kΩ', tol: 0.03 }],
      hint: ['先按放大区算一遍，看看 U_{CE} 合不合理。', '饱和时 I_C 由谁决定？看 R_C 这条回路。'],
      sol: [
        ['先假设放大，算算看', v => $t`<span class="f">I_B = 11.3 / ${v.RB} = ${f(v.IB, 1)} µA，β·I_B = ${f(v.IC, 2)} mA</span><span class="f">U_{CE} = 12 − ${f(v.IC, 2)} × ${v.RC} = ${neg(v.UCE, 1)} V</span>`],
        ['负数说明假设错了', 'NPN 管的 U_{CE} 不可能是负的：电源只有 12 V，R_C 上的压降最多也就 12 V。所以管子已经饱和，I_C = β·I_B 不能再用。'],
        ['改用集电极回路求真实的 I_C', v => $t`饱和时管子两端只剩 0.3 V，电流由 R_C 决定：<span class="f">I_{CS} = (V_{CC} − U_{CES}) / R_C = (12 − 0.3) / ${v.RC} = ${f(v.ICS, 2)} mA</span>`],
        ['求临界的 R_B', v => $t`刚好到饱和边缘时，β·I_{BS} = I_{CS}。基极电流不能超过这个值：<span class="f">I_{BS} = ${f(v.ICS, 2)} mA / ${v.be} = ${f(v.IBS, 1)} µA</span><span class="f">R_B ≥ (12 − 0.7) V / ${f(v.IBS, 1)} µA = ${f(v.Rmin, 0)} kΩ</span>`]
      ],
      chk: v => $t`比较 I_B = ${f(v.IB, 1)} µA 和 I_{BS} = ${f(v.IBS, 1)} µA：I_B 更大，确实饱和，而且深了 ${f(v.IB / v.IBS, 1)} 倍。`,
      way: '拿不准就比较 I_B 和 I_{BS} = (V_{CC} − U_{CES}) / (β·R_C)：I_B 大就饱和，小就放大。',
      trap: '把 β·I_B 当成任何时候都对。它是集电极电流的上限，外电路给不了那么多时，就由外电路说了算。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'swing', lv: 3, kp: ['失真和最大输出幅度', '直流负载线'], t: '最大不失真输出，Q 点放哪儿最好',
      vars: { RB: [560, 330, 430], RC: [3, 2, 3], RL: [3, 3, 6], be: [100, 100, 120], Vcc: [12] },
      calc: v => { const q = small(v), up = q.IC * q.Rp, dn = q.UCE - UCES, Ib = (v.Vcc - UCES) / (v.RC + q.Rp); return { ...q, up, dn, Uom: Math.min(up, dn), Ib, Rbest: (v.Vcc - UBE) / (Ib / v.be), Ubest: Ib * q.Rp }; },
      stem: v => $t`共射放大电路：V_{CC} = 12 V，R_B = ${v.RB} kΩ，R_C = ${v.RC} kΩ，R_L = ${v.RL} kΩ，β = ${v.be}，U_{CES} = 0.3 V。① 最大不失真输出电压（峰值）是多少，信号再大先出现哪种失真？② 只换 R_B，换成多大时不失真输出最大？`,
      fig: (el, v) => {
        const mk = best => Fig.line(el, { Vcc: v.Vcc, RC: v.RC, RL: v.RL, be: v.be, IB: [best ? v.Ib / v.be * 1000 : v.IB], IBQ: best ? v.Ib / v.be * 1000 : v.IB, top: U.nice(v.Vcc / v.RC * 1.5 / 5) * 5 }, { wave: true, steps: i => ({ dc: 1, q: 1, ac: i >= 1, swing: i < 1 ? 0 : i === 3 ? v.Uom * 1.5 : best ? v.Ubest : v.Uom }) });
        let b = false, G = mk(false); return { step: i => { const w = i >= 4; if (w !== b) { b = w; el.innerHTML = ''; G = mk(w); } G.step(i); }, tick: dt => G.tick(dt) };
      },
      ask: [{ l: $t('最大不失真输出（峰值）') + ' =', a: v => v.Uom, u: 'V', tol: 0.03 }, { q: '信号再大，先出现', o: ['截止失真，输出顶部被削平', '饱和失真，输出底部被削平'], a: v => v.up < v.dn ? 0 : 1, why: ['比较往上和往下的余量：哪边小，哪边先碰到头。', '比较往上和往下的余量：哪边小，哪边先碰到头。'] }, { l: $t('最合适的 R_B') + ' =', a: v => v.Rbest, u: 'kΩ', tol: 0.03 }],
      hint: ['带负载后，信号沿交流负载线走，斜率由 R_L′ 决定，不是 R_C。', '往上最多能升 I_{CQ}·R_L′（电流减到 0），往下最多能降 U_{CEQ} − U_{CES}。', '两边余量相等时，不失真输出最大。'],
      sol: [
        ['求 Q 点', v => $t`<span class="f">I_{BQ} = 11.3 / ${v.RB} = ${f(v.IB, 1)} µA，I_{CQ} = ${f(v.IC, 2)} mA，U_{CEQ} = 12 − ${f(v.IC, 2)} × ${v.RC} = ${f(v.UCE, 2)} V</span>`],
        ['画交流负载线', v => $t`C_2 对交流是通的，所以电流变化时负载是 R_L′：<span class="f">R_L′ = ${v.RC} ∥ ${v.RL} = ${f(v.Rp, 2)} kΩ</span>交流负载线也过 Q 点（没有信号时就停在 Q），但比直流负载线更陡。`],
        ['比较上下两边的余量', v => $t`往上：电流最多减到 0，电压最多升高 I_{CQ}·R_L′ = ${f(v.IC, 2)} × ${f(v.Rp, 2)} = ${f(v.up, 2)} V。往下：最多降到 0.3 V，也就是 ${f(v.UCE, 2)} − 0.3 = ${f(v.dn, 2)} V。取小的一边：<span class="f">U_{om} = min(${f(v.up, 2)}，${f(v.dn, 2)}) = ${f(v.Uom, 2)} V（峰值）</span>`],
        ['判断先出现哪种失真', v => v.up < v.dn ? $t`往上的余量小，信号再大，管子先截止。NPN 共射电路截止时 u_{CE} 最高，所以输出<b>顶部</b>被削平：截止失真。图里故意把信号加大到 1.5 倍，看红点停在哪儿。` : $t`往下的余量小，信号再大，管子先饱和。NPN 共射电路饱和时 u_{CE} 最低，所以输出<b>底部</b>被削平：饱和失真。图里故意把信号加大到 1.5 倍，看红点停在哪儿。`],
        ['让两边余量相等', v => $t`设最合适的电流是 I，令往上等于往下：<span class="f">I·R_L′ = (12 − I·R_C) − 0.3 → I = 11.7 / (R_C + R_L′) = 11.7 / ${f(v.RC + v.Rp, 2)} = ${f(v.Ib, 2)} mA</span><span class="f">R_B = 11.3 / (I / β) = 11.3 V / ${f(v.Ib / v.be * 1000, 1)} µA ≈ ${f(v.Rbest, 0)} kΩ</span><span class="f">U_{om} = ${f(v.Ib, 2)} × ${f(v.Rp, 2)} = ${f(v.Ubest, 2)} V</span>`]
      ],
      chk: v => $t`换完以后 U_{CEQ} = 12 − ${f(v.Ib, 2)} × ${v.RC} = ${f(12 - v.Ib * v.RC, 2)} V，减去 0.3 V 正好也是 ${f(v.Ubest, 2)} V，两边一样。`,
      way: '先求 Q 点和 R_L′，再比较 I_{CQ}·R_L′ 与 U_{CEQ} − U_{CES}：小的是最大幅度，也告诉你先出哪种失真。',
      trap: '把 Q 点放在 V_{CC} / 2 就以为最好。带负载以后交流负载线变陡，最合适的 U_{CEQ} 会低于 V_{CC} / 2。'
    },
    {
      id: 'design', lv: 3, kp: ['静态工作点', '电压放大倍数'], t: '自己选电阻，设计一级放大',
      stem: '给一只 β = 100 的 NPN 管和 12 V 电源，负载 R_L = 5.1 kΩ。要求 |A_u| ≥ 100，U_{CEQ} 大约 6 V，I_{CQ} 取 2 mA。先算出 R_C 和 R_B，再换成标准阻值（E24）验算。r_{bb′} = 200 Ω。',
      calc: () => { const v = { Vcc: 12, RB: 560, RC: 3, RL: 5.1, be: 100 }, s = small(v), h = dc({ ...v, be: 200 }); return { ...v, ...s, RB0: 565, h }; },
      fig: (el, v) => { const S = Fig.ce(el, v, { volt: true, hide: ['RB', 'RC'] }); const go = i => { S.label('RC', i >= 0 ? '3 kΩ' : '?'); S.label('RB', i >= 1 ? '560 kΩ' : '?'); S.by.T.beta = i >= 4 ? 200 : 100; S.show2(); S.light([['RC'], ['RB'], ['RB', 'RC', 'T'], ['RL'], ['T']][i] || []); if (i < 2) { S.note('ub', ''); S.note('uc', ''); } }; go(-1); return { step: go, tick: dt => S.tick(dt) }; },
      ask: [{ l: 'R_C =', a: 3, u: 'kΩ' }, { l: 'R_B ' + $t('（计算值）') + ' =', a: 565, u: 'kΩ', tol: 0.015 }, { l: $t('换标准值以后') + ' A_u =', a: v => v.Au, u: '', tol: 0.03 }, { q: '同一批管子里换一只 β = 200 的装上去，会怎样？', o: ['放大倍数翻倍，更好了', '管子饱和，放大电路失灵', '没有影响'], a: 1, why: ['先看静态：I_{CQ} 也翻倍了。', 'I_{CQ} 要变成 4 mA，R_C 上放不下这么大的压降。', '固定偏置的 I_{CQ} 和 β 成正比，影响很大。'] }],
      hint: ['从结果倒推：U_{CEQ} 和 I_{CQ} 定了，R_C 就定了。', 'I_{BQ} = I_{CQ} / β，再由基极回路求 R_B。', '标准值选最近的一档，然后重新算一遍 Q 点，不能直接用原来的数。'],
      sol: [
        ['由 U_{CEQ} 定 R_C', '电源 12 V，管子分 6 V，剩下 6 V 给 R_C：<span class="f">R_C = (12 − 6) V / 2 mA = 3 kΩ（正好是标准值）</span>'],
        ['由 I_{CQ} 定 R_B', '<span class="f">I_{BQ} = 2 mA / 100 = 20 µA，R_B = (12 − 0.7) V / 20 µA = 565 kΩ</span>E24 里最近的是 560 kΩ。'],
        ['用标准值重算 Q 点', v => $t`<span class="f">I_{BQ} = 11.3 / 560 = ${f(v.IB, 1)} µA，I_{CQ} = ${f(v.IC, 2)} mA，U_{CEQ} = ${f(v.UCE, 2)} V</span>和目标差不到 1 %，可以。`],
        ['检查放大倍数够不够', v => $t`<span class="f">r_{be} = 200 + 101 × 26 / ${f(v.IE, 2)} = ${f(v.rbe, 2)} kΩ，R_L′ = 3 ∥ 5.1 = ${f(v.Rp, 2)} kΩ</span><span class="f">A_u = −100 × ${f(v.Rp, 2)} / ${f(v.rbe, 2)} ≈ ${neg(v.Au, 0)}</span>大于 100，满足要求。`],
        ['换一只管子再看', v => $t`同型号管子的 β 从 100 到 200 都算合格。β = 200 时：<span class="f">I_{CQ} = 200 × ${f(v.IB, 1)} µA = ${f(v.h.IC, 2)} mA，U_{CEQ} = 12 − ${f(v.h.IC, 2)} × 3 = ${neg(v.h.UCE, 2)} V</span>不可能，管子饱和了。这就是固定偏置的死穴，下一章的分压偏置专门解决它。`]
      ],
      chk: '设计题的检验就是用标准值从头再算一遍，看每一条要求是不是都满足。',
      way: '从要求倒推电阻 → 换成标准值 → 正着验算 → 再问一句：参数变了还行不行。',
      trap: '算完理论值就停笔。换标准值和考虑 β 的离散，才是设计题真正考的地方。'
    },
    {
      id: 'fault', lv: 3, kp: ['三种工作状态', '静态工作点'], t: '量两个电压，找出故障',
      stem: '一块共射放大板没有输出。正常时 U_B ≈ 0.7 V，U_C ≈ 6 V（V_{CC} = 12 V，R_B = 560 kΩ，R_C = 3 kΩ，β = 100）。四块坏板分别量到下面四组读数，找出各自的故障。',
      fig: el => {
        const v = { Vcc: 12, RB: 560, RC: 3, be: 100 }, S = Fig.ce(el, v, { mode: 'dc', volt: true }), bad = { 1: { RC: 1e-3 }, 2: { RB: 1e12 }, 3: { RC: 1e12 } };
        return { step: i => { S.set({ RB: 560e3, RC: 3e3 }); S.set(bad[i] || {}); S.label('RC', i === 1 ? '短路' : i === 3 ? '断开' : '3 kΩ'); S.label('RB', i === 2 ? '断开' : '560 kΩ'); S.show2(); if (i === 4) { S.show({ I: { T: 0, 'T.b': 0, RB: 0, RC: 0, V: 0 } }); S.note('ub', 'U_B = 12 V'); S.note('uc', 'U_C = 12 V'); } S.light([['T'], ['RC'], ['RB'], ['RC'], ['T']][i] || []); }, tick: dt => S.tick(dt) };
      },
      ask: (() => { const O = ['R_C 短路，或者集电极引线断开', 'R_B 断开，或者 B、E 之间短路', 'R_C 断开，或者 C、E 之间击穿短路', '发射极断开'], w = '把这个故障代进电路，算一算 U_B 和 U_C 会是多少。'; return [['A：U_B = 0.7 V，U_C = 12 V', 0], ['B：U_B = 0 V，U_C = 12 V', 1], ['C：U_B = 0.7 V，U_C ≈ 0 V', 2], ['D：U_B = 12 V，U_C = 12 V', 3]].map(([q, a]) => ({ q, o: O, a, why: O.map((_, i) => i === a ? '' : w) })); })(),
      hint: ['U_C = 12 V 说明 R_C 上没有压降：要么没电流，要么 R_C 没有电阻。', 'U_B = 0.7 V 说明发射结还通着；不是 0.7 V，毛病就在基极这一侧或者发射极。'],
      sol: [
        ['先看两个电压各能说明什么', 'U_B 管"发射结通没通"，U_C 管"R_C 上有没有压降"。正常时一个是 0.7 V，一个在中间。'],
        ['A：U_B 正常，U_C 等于电源', '发射结通着，基极电流也有。U_C = 12 V 说明 R_C 上没有压降：R_C 被短路，或者集电极引线断了、电流流不过来。再测电源电流就能分清：R_C 短路时约 2 mA，集电极断开时只有 20 µA。'],
        ['B：U_B = 0，U_C 等于电源', '发射结没有导通，管子截止。R_B 断了，没有基极电流；或者 B、E 短路，电流绕过了发射结。断电以后用电阻挡量 R_B 就能分清。'],
        ['C：U_B 正常，U_C 接近 0', '集电极被拉到了地。R_C 断开时，集电极没有电源供电，管子饱和，把它拉到零点几伏；C、E 击穿时，也是直接接地。断电以后量 C、E 之间的电阻就能分清。'],
        ['D：两个都是 12 V', '基极到了 12 V，说明 R_B 里一点电流都没有，发射结这条路断了：发射极没接地。管子里没有任何电流，R_B、R_C 上都没有压降。']
      ],
      chk: '把每个故障代回电路算一遍 U_B 和 U_C，应该和表里的读数一致（图上就是这样算出来的）。',
      way: '先量静态，再看信号。静态不对，信号一定不对；两个直流电压就能把范围缩到一两个元件。',
      trap: '一上来就用示波器找信号，或者直接换管子。先花半分钟量 U_B、U_C，多数故障当场就能定位。'
    }
  ]);
})();
