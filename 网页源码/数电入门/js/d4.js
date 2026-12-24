/* 第 4 章习题 */
(function () {
  const F = () => SD4.FAM;
  const sg = x => (x < 0 ? '−' : '') + Math.abs(x).toFixed(1);
  const PAIR = [['ls', 'hc'], ['hct', 'ls'], ['lv', 'hct'], ['lv', 'hc']];
  /* 电平图：左输出、右输入 */
  function levels(el, A, B, step) {
    el.innerHTML = '';
    const T = SD.table(el, ['', '高电平', '低电平'], [[$t`输出保证（${$t(A.n)}）`, $t`至少 ${A.voh} V`, $t`至多 ${A.vol} V`], [$t`输入要求（${$t(B.n)}）`, $t`至少 ${B.vih} V`, $t`至多 ${B.vil} V`], ['余量', step >= 1 ? sg(A.voh - B.vih) + ' V' : '?', step >= 2 ? sg(B.vil - A.vol) + ' V' : '?']]);
    T.hl(step === 1 || step === 2 ? [2] : null);
  }
  const lv = (ka, kb) => (el, v) => { const draw = s => levels(el, F()[v ? v[ka] : ka], F()[v ? v[kb] : kb], s + 1); draw(-1); return { step: draw }; };

  Drill.add('ch4', [
    { id: 'nm', lv: 1, kp: ['噪声容限'], t: '从手册数据算噪声容限',
      vars: { voh: [4.4, 2.7, 2.4], vol: [0.33, 0.5, 0.4], vih: [3.5, 2.0, 2.0], vil: [1.5, 0.8, 0.8] }, calc: v => ({ nh: +(v.voh - v.vih).toFixed(2), nl: +(v.vil - v.vol).toFixed(2) }),
      stem: v => $t`某系列门电路：U_{OH} = ${v.voh} V，U_{OL} = ${v.vol} V，U_{IH} = ${v.vih} V，U_{IL} = ${v.vil} V。同系列互连时，高、低电平噪声容限各是多少？`,
      fig: (el, v) => { const T = SD.table(el, ['', '高电平', '低电平'], [['前级输出', v.voh + ' V', v.vol + ' V'], ['后级门限', v.vih + ' V', v.vil + ' V']]); return { step: i => T.hl(i === 0 || i === 1 ? [0, 1] : null) }; },
      ask: [{ l: 'NM_H =', a: v => v.nh, u: 'V' }, { l: 'NM_L =', a: v => v.nl, u: 'V' }],
      hint: ['高电平看"输出下限减输入下限"。', '低电平看"输入上限减输出上限"。'],
      sol: [['高电平容限：前级最差能给多高，减去后级至少要多高', v => $t`<span class="f">NM_H = U_{OH} − U_{IH} = ${v.voh} − ${v.vih} = ${v.nh} V</span>`], ['低电平容限：后级最多认到多高，减去前级最差给多低', v => $t`<span class="f">NM_L = U_{IL} − U_{OL} = ${v.vil} − ${v.vol} = ${v.nl} V</span>`]],
      way: '两个容限都是"门限和保证值之间的缝"，永远用大的减小的；结果为负就说明接不通。', trap: '把 U_{OH} − U_{OL} 当成容限。那只是输出摆幅。' },

    { id: 'inv', lv: 1, kp: ['CMOS 反相器与传输特性'], t: '哪只管子导通',
      vars: { x: [0, 1] }, calc: v => ({ in: v.x ? 5 : 0, out: v.x ? 0 : 5 }),
      stem: v => $t`CMOS 反相器 U_{DD} = 5 V，输入接 ${v.in} V。哪只管子导通，输出多少伏？`,
      fig: (el, v) => {
        const S = Sch(el, { w: 18, h: 14, gnd: [[8, 12]], wires: [[[4, 7], [4, 10], [6, 10]], [[4, 7], [4, 4], [6, 4]], ['P.d', 'N.d'], [[8, 7], [13, 7]], [[2, 7], [4, 7]], [[8, 2], [15, 2]], [[8, 12], [15, 12]]],
          parts: [{ id: 'Vd', k: 'V', at: [15, 2, 15, 12], l: 'U_{DD}', txt: '5 V', v: 5 }, { id: 'P', k: 'PM', at: [6, 4], l: 'T_P' }, { id: 'N', k: 'NM', at: [6, 10], l: 'T_N' }, { id: 'o', k: 'O', at: [13, 7, 13, 12], l: 'U_O' }], notes: [{ at: [2, 6], t: 'U_I', cls: 'b' }], color: false });
        return { step: i => S.light(i === 0 ? [v.x ? 'N' : 'P'] : i === 1 ? [v.x ? 'N' : 'P', 'o'] : []) };
      },
      ask: [{ q: '导通的管子：', o: ['只有上面的 PMOS', '只有下面的 NMOS', '两只都导通'], a: v => v.x, why: [] }, { l: '输出电压 =', a: v => v.out, u: 'V' }],
      hint: ['NMOS 栅极高导通，PMOS 栅极低导通。'],
      sol: [['看栅极电压决定导通的管子', v => v.x ? $t`输入 5 V：NMOS 的栅源电压 5 V，导通；PMOS 的栅源电压为 0，截止。` : $t`输入 0 V：PMOS 的栅极比源极低 5 V，导通；NMOS 的栅源电压为 0，截止。`], ['输出接到导通的那一侧', v => $t`静态没有电流，导通管上几乎没有压降，输出为 ${v.out} V。`]],
      way: '先判断每只管子通断，再看输出接到了电源还是地。', trap: '以为 PMOS 栅极高导通。它和 NMOS 相反。' },

    { id: 'float', lv: 1, kp: ['CMOS 反相器与传输特性', '电平转换与 TTL'], t: '多余的输入脚怎么办',
      vars: { k: [0, 1] }, calc: v => ({ g: v.k ? $t('与非门') : $t('或非门'), tie: v.k ? 0 : 1, val: v.k ? 1 : 0 }),
      stem: v => $t`CMOS 二输入${v.g}只需要一路信号 A，要实现 Y = !{A}。另一个输入端应当怎样处理？`,
      fig: (el, v) => { const T = SD.table(el, ['A', 'B', 'Y'], [[0, 0, v.k ? 1 : 1], [0, 1, v.k ? 1 : 0], [1, 0, v.k ? 1 : 0], [1, 1, 0]]); return { step: i => T.hl(i < 0 ? null : v.k ? [1, 3] : [0, 2]) }; },
      ask: [{ q: '另一个输入端 B：', o: ['悬空', '接地', '接 U_{DD}'], a: v => v.k ? 2 : 1, why: ['CMOS 输入悬空电平不确定。', '', ''] }],
      hint: ['要让另一个输入"不起作用"。'],
      sol: [['找让另一个输入"透明"的电平', v => v.k ? $t`与非门：B = 1 时 Y = !{A·1} = !{A}。所以 B 接 U_{DD}。` : $t`或非门：B = 0 时 Y = !{A+0} = !{A}。所以 B 接地。`], ['顺带排除另外两种', '悬空会让电平不确定；接成与 A 并联虽然逻辑对，但让前级多带一个负载。']],
      way: '与类门的多余输入接 1，或类门的多余输入接 0。', trap: '凭 TTL 的经验让它悬空当 1。CMOS 绝对不行。' },

    { id: 'drv', lv: 2, kp: ['电平转换与 TTL', '噪声容限'], t: '能不能直接接',
      vars: { k: [0, 1, 2, 3] }, calc: v => { const [a, b] = PAIR[v.k], A = F()[a], B = F()[b]; return { a, b, nh: +(A.voh - B.vih).toFixed(2), nl: +(B.vil - A.vol).toFixed(2), ans: A.voh >= B.vih && B.vil >= A.vol ? 0 : 1 }; },
      stem: v => $t`${$t(F()[v.a].n)} 的输出直接接到 ${$t(F()[v.b].n)} 的输入（接收端耐压足够）。用图中的保证值判断：高电平容限是多少？能否可靠连接？`,
      fig: lv('a', 'b'),
      ask: [{ l: 'NM_H =', a: v => v.nh, u: 'V' }, { q: '结论：', o: ['可以直接连接', '不可靠，需要电平转换'], a: v => v.ans, why: [] }],
      hint: ['分别算高、低电平两个容限。'],
      sol: [['高电平：输出下限减输入下限', v => $t`<span class="f">${F()[v.a].voh} − ${F()[v.b].vih} = ${v.nh} V</span>`], ['低电平：输入上限减输出上限', v => $t`<span class="f">${F()[v.b].vil} − ${F()[v.a].vol} = ${v.nl} V</span>`], ['两个都不小于 0 才算可靠', v => v.ans ? $t`高电平容限为负：输出的"1"可能被认错。常用办法是改用 HCT 型接收端。` : $t`两个容限都为正，可以直接连接。`]],
      way: '查四个数，做两个减法。', trap: '只比电源电压。3.3 V 输出接 5 V 的 HCT 是可以的，接 5 V 的 HC 却不行。' },

    { id: 'fan', lv: 2, kp: ['扇出与功耗'], t: '算扇出',
      vars: { ioh: [0.4, 0.8, 0.4], iol: [8, 16, 4], iih: [20, 40, 20], iil: [0.4, 1.6, 0.2] }, calc: v => { const h = v.ioh * 1000 / v.iih, l = v.iol / v.iil; return { h: +h.toFixed(0), l: +l.toFixed(0), n: Math.floor(Math.min(h, l) + 1e-9) }; },
      stem: v => $t`某门输出能力 |I_{OH}| = ${v.ioh} mA、I_{OL} = ${v.iol} mA；同系列输入需要 I_{IH} = ${v.iih} µA、|I_{IL}| = ${v.iil} mA。扇出是多少？`,
      fig: (el, v) => { const draw = s => SD.table(el, ['状态', '输出能力', '每个输入', '能带几个'], [['高', v.ioh + ' mA', v.iih + ' µA', s >= 0 ? v.h : '?'], ['低', v.iol + ' mA', v.iil + ' mA', s >= 1 ? v.l : '?']]).hl(s === 0 ? [0] : s === 1 ? [1] : null); draw(-1); return { step: draw }; },
      ask: [{ l: '扇出 =', a: v => v.n }],
      hint: ['高、低两种状态分别算。', '单位先统一。'],
      sol: [['高电平时能带几个', v => $t`<span class="f">${v.ioh} mA / ${v.iih} µA = ${v.h}</span>`], ['低电平时能带几个', v => $t`<span class="f">${v.iol} mA / ${v.iil} mA = ${v.l}</span>`], ['取较小值', v => $t`两种状态都要满足，扇出是 ${v.n}。`]],
      way: '"能给的 / 每个要的"，两种状态取最小，向下取整。', trap: 'µA 和 mA 混着除，差 1000 倍。' },

    { id: 'pw', lv: 2, kp: ['扇出与功耗'], t: '动态功耗估算',
      vars: { n: [8, 16, 32], c: [20, 15, 10], u: [3.3, 5, 3.3], f: [10, 20, 50] }, calc: v => ({ p: +(v.n * v.c * 1e-12 * v.u * v.u * v.f * 1e6 * 1000).toFixed(2), half: +(v.n * v.c * 1e-12 * v.u * v.u * v.f * 1e6 * 500).toFixed(2) }),
      stem: v => $t`一组 ${v.n} 位总线，每根线的负载电容 ${v.c} pF，电压 ${v.u} V。最坏情况下每根线都以 ${v.f} MHz 的周期高低翻转，驱动这组总线的动态功耗是多少？`,
      fig: (el, v) => { const W = SD.wave(el, [{ k: 'D', l: '每根数据线' }], { D: [0, 1, 0, 1, 0, 1, 0, 1] }); W.show(8); return { step: () => { } }; },
      ask: [{ l: 'P =', a: v => v.p, u: 'mW' }],
      hint: ['每根线 P = C·U²·f，再乘线数。'],
      sol: [['一根线每个周期从电源取能量 C·U²', v => $t`充电时取走 C·U²，一半存进电容，放电时再耗掉。`], ['乘以频率得一根线的功率，再乘线数', v => $t`<span class="f">P = ${v.n} × ${v.c} pF × (${v.u} V)² × ${v.f} MHz = ${v.p} mW</span>`]],
      chk: v => $t`单位：pF × V² × MHz = 10^{-6} W。`, way: 'P = 翻转节点数 × C·U²·f。实际数据不会每拍都翻，再乘一个"活动因子"。', trap: '多乘或漏掉 1/2。这里的 f 是完整周期（充一次放一次）的频率，不带 1/2。' },

    { id: 'tpd', lv: 2, kp: ['传输延迟'], t: '一串门的总延迟和最高速度',
      vars: { a: [3, 4, 2], ta: [8, 10, 9], b: [2, 1, 3], tb: [12, 14, 11] }, calc: v => ({ t: v.a * v.ta + v.b * v.tb, f: +(1000 / (v.a * v.ta + v.b * v.tb)).toFixed(2) }),
      stem: v => $t`信号依次经过 ${v.a} 个与非门（t_{pd} = ${v.ta} ns）和 ${v.b} 个异或门（t_{pd} = ${v.tb} ns）。总延迟是多少？若要求每个输入周期内结果必须稳定下来，输入最快多少 MHz？`,
      fig: (el, v) => { const draw = s => SD.table(el, ['门', '个数', '单级延迟', '小计'], [['与非门', v.a, v.ta + ' ns', s >= 0 ? v.a * v.ta + ' ns' : '?'], ['异或门', v.b, v.tb + ' ns', s >= 0 ? v.b * v.tb + ' ns' : '?']]).hl(s === 0 ? [0, 1] : null); draw(-1); return { step: draw }; },
      ask: [{ l: '总延迟 =', a: v => v.t, u: 'ns' }, { l: '最高频率 =', a: v => v.f, u: 'MHz' }],
      hint: ['串联的延迟直接相加。'],
      sol: [['串联路径的延迟相加', v => $t`<span class="f">t = ${v.a} × ${v.ta} + ${v.b} × ${v.tb} = ${v.t} ns</span>`], ['周期不能短于总延迟', v => $t`<span class="f">f_{max} = 1 / ${v.t} ns = ${v.f} MHz</span>真实时序电路还要加触发器的延迟和建立时间（第 13 章）。`]],
      way: '先找最长的一条路径，再相加。', trap: '把并联的支路也加进去。并联支路取最长的那条。' },

    { id: 'wand', lv: 2, kp: ['OD / 三态 / 线与'], t: '线与实现什么逻辑',
      vars: { k: [0, 1] }, calc: v => ({ g: v.k ? $t('反相器') : $t('与非门'), y: v.k ? '!{A}·!{B}' : '!{A·B}·!{C·D}' }),
      stem: v => $t`两个开漏输出的${v.g}接到同一根带上拉电阻的线 Y 上。Y 的表达式是什么？`,
      fig: (el, v) => { const T = SD.table(el, ['第一个门', '第二个门', 'Y'], [['松开', '松开', 1], ['松开', '拉低', 0], ['拉低', '松开', 0], ['拉低', '拉低', 0]]); return { step: i => T.hl(i === 0 ? [1, 2, 3] : i === 1 ? [0] : null) }; },
      ask: [{ q: 'Y =', o: [v => v.k ? '!{A}·!{B}' : '!{A·B} + !{C·D}', v => v.k ? '!{A} + !{B}' : '!{A·B}·!{C·D}', v => v.k ? '!{A·B}' : 'A·B·C·D'], a: v => v.k ? 0 : 1, why: [] }],
      hint: ['任何一个拉低，Y 就是 0。'],
      sol: [['任一输出拉低，整根线就低', '只有两个门都"松开"（逻辑 1）时上拉电阻才能把线拉高。'], ['所以 Y 是两个门输出的"与"', v => $t`<span class="f">Y = ${v.y}</span>用德摩根还可以写成 ${v.k ? '!{A+B}' : '!{A·B + C·D}'}。`]],
      way: '线与 = 各输出表达式相与。', trap: '以为接在一起是"或"。高电平要所有门都同意。' },

    { id: 'i2c', lv: 3, kp: ['OD / 三态 / 线与'], t: 'I²C 上拉电阻选多大',
      vars: { u: [3.3, 5, 3.3], cb: [100, 200, 50], tr: [1000, 1000, 300] }, calc: v => ({ min: +((v.u - 0.4) / 3).toFixed(3), max: +(v.tr / (0.847 * v.cb)).toFixed(3) }),
      stem: v => $t`I²C 总线电源 ${v.u} V，总线电容 ${v.cb} pF。要求：拉低时 U_{OL} ≤ 0.4 V 且灌电流不超过 3 mA；从 30 % 升到 70 % 的时间不超过 ${v.tr} ns。上拉电阻的最小值和最大值各是多少 kΩ？`,
      fig: (el, v) => { const W = U.canvas(el, 180, o => { const x = o.ctx, Fr = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [0, 3], yr: [0, 1.15], xlabel: 't / τ', ylabel: 'U/U_{DD}' }); const p = []; for (let t = 0; t <= 3; t += 0.03) p.push([t, 1 - Math.exp(-t)]); U.path(x, Fr, p, U.C.blue, 2.4); [0.3, 0.7].forEach(y => U.hline(x, Fr, y, U.C.mut, [4, 4], 1)); U.vline(x, Fr, 0.357, U.C.red, [4, 3], 1.4); U.vline(x, Fr, 1.204, U.C.red, [4, 3], 1.4); U.text(x, 't_r = 0.847 τ', Fr.X(0.78), Fr.Y(1.05), U.C.red, 'center', 12, 800); }); return { step: () => W.redraw() }; },
      ask: [{ l: 'R_{min} =', a: v => v.min, u: 'kΩ' }, { l: 'R_{max} =', a: v => v.max, u: 'kΩ' }],
      hint: ['最小值由灌电流决定。', '最大值由 RC 上升时间决定，τ = R·C_b。'],
      sol: [['拉低时电阻两端的电压决定电流，电流不能超限', v => $t`<span class="f">R_{min} = (${v.u} − 0.4) V / 3 mA = ${v.min} kΩ</span>`], ['上升沿是 R 给总线电容充电', v => $t`从 30 % 到 70 % 需要 τ·ln(0.7/0.3) = 0.847 τ。`], ['由上升时间上限反推电阻', v => $t`<span class="f">R_{max} = ${v.tr} ns / (0.847 × ${v.cb} pF) = ${v.max} kΩ</span>`]],
      way: '下限看电流，上限看速度；在区间里取一个常用值，例如 2.2 kΩ 或 4.7 kΩ。', trap: '忘了线越长电容越大，上限随之变小。高速模式常常要换更小的电阻。' },

    { id: 'div', lv: 3, kp: ['电平转换与 TTL', '扇出与功耗'], t: '用电阻分压把 5 V 变成 3.3 V',
      vars: { r2: [20, 10, 33] }, calc: v => ({ r1: +(v.r2 * 1.7 / 3.3).toFixed(3), i: +(5 / (v.r2 * 1.7 / 3.3 + v.r2)).toFixed(3) }),
      stem: v => $t`5 V 单片机的输出经 R_1（上）、R_2（下）分压后接 3.3 V 器件的输入。已取 R_2 = ${v.r2} kΩ，要让输出高电平为 3.3 V，R_1 应为多少？输出为高时分压器耗电多少 mA？`,
      fig: (el, v) => { const S = Sch(el, { w: 18, h: 12, gnd: [[3, 10]], wires: [[[3, 2], [9, 2]], [[9, 6], [13, 6]], [[3, 10], [13, 10]]], parts: [{ id: 'V', k: 'V', at: [3, 2, 3, 10], v: 5, l: '输出', txt: '5 V' }, { id: 'R1', k: 'R', at: [9, 2, 9, 6], v: v.r2 * 1700 / 3.3, l: 'R_1', txt: '?' }, { id: 'R2', k: 'R', at: [9, 6, 9, 10], v: v.r2 * 1000, l: 'R_2', txt: v.r2 + ' kΩ' }, { id: 'o', k: 'O', at: [13, 6, 13, 10], l: 'U_O' }] }); S.solve(); return { step: i => { S.light(i === 0 ? ['R2'] : i === 1 ? ['R1'] : []); if (i >= 1) S.label('R1', v.r1 + ' kΩ'); } }; },
      ask: [{ l: 'R_1 =', a: v => v.r1, u: 'kΩ' }, { l: '电流 =', a: v => v.i, u: 'mA' }],
      hint: ['分压比 R_2/(R_1+R_2) = 3.3/5。'],
      sol: [['串联电阻电流相同，电压按阻值分配', v => $t`<span class="f">R_2 / (R_1 + R_2) = 3.3 / 5</span>`], ['解出 R_1', v => $t`<span class="f">R_1 = R_2 × (5 − 3.3) / 3.3 = ${v.r1} kΩ</span>`], ['电流由总电阻决定', v => $t`<span class="f">I = 5 V / (${v.r1} + ${v.r2}) kΩ = ${v.i} mA</span>`]],
      way: '分压只适合单向、慢速的信号。快速或双向信号用专门的电平转换芯片。', trap: '电阻取得很大省电，却和输入电容形成 RC 低通，沿变得很慢。' }
  ]);
})();
