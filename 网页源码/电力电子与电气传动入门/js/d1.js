/* 第 1 章习题：功率半导体 */
(function () {
  const f = U.f, RT2 = Math.SQRT2;

  Course.chapter({ id: 'ch1', kp: ['器件分类和控制能力', '导通损耗', '晶闸管相控', '开关损耗', '结温和散热', '数据手册和降额', '门极驱动', '保护：米勒效应和短路'] });

  Drill.add('ch1', [
    /* ---------- 基础 ---------- */
    {
      id: 'pick', lv: 1, kp: ['器件分类和控制能力'], t: '三个场合各选什么器件',
      stem: '要为三个地方选功率器件：(a) 把 400 V 工频电整成直流，输出电压不需要调节；(b) 48 V 电动车控制器里的开关，开关频率 30 kHz，电流几十安；(c) 工业变频器的逆变桥，直流母线 700 V，电流 100 A，开关频率 8 kHz。另外问一个晶闸管的问题。',
      fig: el => {
        const R = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
        return Dfig.xy(el, {
          xr: [1, 6], yr: [1.3, 4], xt: [1, 2, 3, 4, 5, 6], yt: [2, 3],
          fx: v => ['10', '100', '1k', '10k', '100k', '1M'][v - 1], fy: v => v === 2 ? '100 V' : '1 kV', h: 220,
          xl: '开关频率 / Hz', yl: '耐压', lg: [['晶闸管', 'gold'], ['IGBT', 'blue'], ['MOSFET（硅）', 'red']],
          area: [{ p: R(1, 3, 3, 3.9), c: 'gold' }, { p: R(2.8, 4.6, 2.8, 3.8), c: 'blue' }, { p: R(3.8, 6, 1.35, 2.9), c: 'red' }],
          pt: [{ x: 1.7, y: Math.log10(1600), l: '(a) 二极管整流', c: 'ink', at: 0 }, { x: Math.log10(30000), y: 2, l: '(b)', c: 'red', at: 1 }, { x: Math.log10(8000), y: Math.log10(1200), l: '(c)', c: 'blue', at: 2 }]
        });
      },
      ask: [
        { q: '(a) 不控整流用：', o: ['二极管', '晶闸管', 'MOSFET', 'IGBT'], a: 0, why: ['不需要调电压，二极管最简单、最便宜，也不用驱动电路。', '晶闸管能调压，但要触发电路，这里用不着。', 'MOSFET 要驱动电路，做工频整流没有必要。', 'IGBT 要驱动电路，做工频整流没有必要。'] },
        { q: '(b) 48 V、30 kHz：', o: ['晶闸管', 'MOSFET', 'IGBT', '二极管'], a: 1, why: ['晶闸管在直流电路里关不掉。', '低压 MOSFET 导通电阻小、开关快，正合适。', 'IGBT 有约 1 V 的门槛电压，48 V 系统里损耗偏大，30 kHz 开关损耗也大。', '二极管不能控制通断。'] },
        { q: '(c) 700 V 母线、100 A、8 kHz：', o: ['硅 MOSFET', '晶闸管', 'IGBT（通常 1200 V）', '二极管'], a: 2, why: ['1200 V 的硅 MOSFET 导通电阻很大，100 A 时损耗受不了。', '晶闸管不能自己关断，做不了 PWM 逆变。', '大电流高电压、几千赫兹，是 IGBT 的主场；700 V 母线选 1200 V 耐压。', '二极管不能控制通断（它在模块里做续流用）。'] },
        { q: '晶闸管接在直流电路里，导通以后怎样才能关断它？', o: ['撤掉门极信号', '给门极加负脉冲', '让主电流降到维持电流以下（比如切断回路或反向电压强迫换流）', '降低门极电压到 0 以下并保持'], a: 2, why: ['普通晶闸管导通后自锁，门极不再起作用。', '门极负脉冲关不掉普通晶闸管（能关的是 GTO）。', '晶闸管只认主电流：低于维持电流才恢复阻断。交流电路里电流自己过零，直流电路里要额外强迫换流。', '同样无效，门极失去控制能力。'] }
      ],
      hint: ['先看需要控制什么：完全不控、只控制导通、导通关断都控制。', '再看电压电流和开关频率。'],
      sol: [
        ['(a) 不控：二极管', '输出不需要调，二极管在电压正向时自己导通、反向时自己关断，不要驱动。'],
        ['(b) 低压高频：MOSFET', '全控器件里，低压档 MOSFET 的导通电阻只有几毫欧，开关又快，30 kHz 没问题。'],
        ['(c) 中高压大电流：IGBT', '耐压要给母线加尖峰留裕量（700 V 母线用 1200 V），电流 100 A、频率 8 kHz，IGBT 导通压降约 2 V 左右且基本不随电压等级急剧变差。'],
        ['晶闸管为什么关不掉', '内部两个晶体管互相提供基极电流，形成正反馈，门极只能"点火"。要关断必须让阳极电流低于维持电流并保持一段时间（关断时间 t_q）。']
      ],
      chk: '对照右上图：三个工作点都落在所选器件的区域里（区域是大致的常用范围，边界有重叠）。',
      way: '选器件顺序：控制能力（不控、半控、全控）→ 耐压（母线加尖峰，留裕量）→ 电流和损耗 → 开关频率。国内叫不控、半控、全控器件；德国按 nicht abschaltbar / abschaltbar 分。',
      trap: '以为"越新越快的器件越好"。高压大电流时硅 MOSFET 反而更差；SiC 器件在改变这个界线，但价格更高。'
    },
    {
      id: 'cond', lv: 1, kp: ['导通损耗'], t: 'MOSFET 和 IGBT：这个电流下谁更省',
      vars: { R: [65, 80, 50], U0: [1.0, 0.9, 0.8], r: [20, 16, 15], I: [15, 30, 40], D: [0.4, 0.5, 0.6] },
      calc: v => { const R = v.R / 1000, r = v.r / 1000; return { PM: v.D * R * v.I * v.I, PI: v.D * (v.U0 * v.I + r * v.I * v.I), Ix: v.U0 / (R - r) }; },
      stem: v => $t`开关管导通电流为 ${v.I} A 的方波，占空比 D = ${v.D}。两个备选：MOSFET（热态 R_{DS(on)} = ${v.R} mΩ）和 IGBT（U_{CE0} = ${v.U0} V，r_T = ${v.r} mΩ）。分别求导通损耗，并求两者导通压降相等时的电流。`,
      fig: (el, v) => {
        const top = Math.max(v.I, v.Ix) * 1.5, um = f => Math.round(f * 2) / 2, R = v.R / 1000, r = v.r / 1000, ym = Math.ceil(Math.max(R * top, v.U0 + r * top));
        return Dfig.xy(el, {
          xr: [0, top], yr: [0, ym], xl: 'I / A', yl: '导通压降 u / V', h: 220, lg: [['MOSFET：u = R·i', 'red'], ['IGBT：u = U_{CE0} + r·i', 'blue']],
          tr: [{ f: x => R * x, c: 'red' }, { f: x => v.U0 + r * x, c: 'blue' }],
          vl: [{ x: v.I, c: 'ink', at: 0 }, { x: v.Ix, c: 'gold', at: 2 }],
          pt: [{ x: v.I, y: R * v.I, c: 'red', at: 0 }, { x: v.I, y: v.U0 + r * v.I, c: 'blue', at: 1 }, { x: v.Ix, y: R * v.Ix, c: 'gold', l: f(v.Ix, 1) + ' A', at: 2, al: 'right', dx: -8 }]
        });
      },
      ask: [{ l: 'P_{MOSFET} =', a: v => v.PM, u: 'W' }, { l: 'P_{IGBT} =', a: v => v.PI, u: 'W' }, { l: $t('相等电流') + ' =', a: v => v.Ix, u: 'A' }],
      hint: ['导通时间内电流恒定，损耗 = D × 导通时的瞬时功率。', '让两条 u–i 直线相交。'],
      sol: [
        ['MOSFET：导通时就是一个电阻', v => $t`<span class="f">P = D·R_{DS(on)}·I² = ${v.D} × ${v.R} mΩ × ${v.I}² = ${f(v.PM, 2)} W</span>`],
        ['IGBT：门槛电压加电阻', v => $t`和教材的 P = U_{CE0}·Ī + r_T·I_{rms}² 一样，这里 Ī = D·I、I_{rms}² = D·I²：<span class="f">P = D·(U_{CE0}·I + r_T·I²) = ${v.D} × (${v.U0} × ${v.I} + ${v.r} mΩ × ${v.I}²) = ${f(v.PI, 2)} W</span>`],
        ['相等点', v => $t`<span class="f">R·I = U_{CE0} + r_T·I → I = U_{CE0} / (R − r_T) = ${v.U0} / (${v.R - v.r} mΩ) = ${f(v.Ix, 1)} A</span>电流小于它时 MOSFET 压降小，大于它时 IGBT 压降小。本题 ${v.I} A ${v.I < v.Ix ? $t('在交点左边，选 MOSFET') : $t('在交点右边，选 IGBT')}。`]
      ],
      chk: v => $t`比较两个损耗：${f(v.PM, 2)} W 对 ${f(v.PI, 2)} W，和交点判断一致。`,
      way: '导通损耗模型：u = U_0 + r·i，平均功率 = U_0·Ī + r·I_{rms}²。MOSFET 的 U_0 = 0。注意用热态电阻，MOSFET 的 R_{DS(on)} 在 150 °C 约是 25 °C 的 2 倍。',
      trap: '用 25 °C 的电阻值算，结果比实际小一半；或者 MOSFET 损耗用平均电流算。开关损耗没算进来，频率高时结论可能反过来。'
    },
    {
      id: 'firing', lv: 1, kp: ['晶闸管相控'], t: '一只晶闸管给电阻调压：什么时候触发，平均电压多少',
      vars: { a: [60, 90, 135], Un: [230, 230, 120], R: [10, 23, 6], fq: [50, 50, 60] },
      calc: v => { const rad = v.a * Math.PI / 180, Um = v.Un * RT2; return { t: v.a / 360 / v.fq * 1000, Ud: Um / (2 * Math.PI) * (1 + Math.cos(rad)), Id: Um / (2 * Math.PI) * (1 + Math.cos(rad)) / v.R, Ur: Um }; },
      stem: v => $t`${v.Un} V / ${v.fq} Hz 交流电源经一只晶闸管给 ${v.R} Ω 电阻供电，控制角 α = ${v.a}°（忽略晶闸管压降）。求：过零后多少毫秒给触发脉冲；负载电压和电流的平均值；晶闸管要承受的最高反向电压。`,
      fig: (el, v) => {
        const Um = v.Un * RT2, a = v.a, s = x => Um * Math.sin(x * Math.PI / 180);
        const uR = x => { const p = x % 360; return p >= a && p < 180 ? s(x) : 0; };
        return Dfig.wave(el, {
          x: [0, 720], xt: [0, 180, 360, 540, 720], fx: x => x + '°', xl: 'ωt', ph: 80, cur: { per: 6, at: -1 },
          panels: [
            { yr: [-Um * 1.15, Um * 1.15], yt: [0], lg: [['电源 u_s', 'mut']], tr: [{ f: s, c: 'mut' }] },
            { yr: [0, 1.4], yt: [0], h: 26, lg: [['门极脉冲', 'red']], tr: [{ f: x => { const p = x % 360; return p >= a && p < a + 8 ? 1 : 0; }, c: 'red', n: 1440 }] },
            { yr: [-Um * 1.15, Um * 1.15], yt: [0], lg: [['负载 u_R', 'blue'], ['平均值', 'gold', [6, 4], 1]], tr: [{ f: uR, c: 'blue', dot: true, n: 1440 }], hl: [{ y: v.Ud, c: 'gold', at: 1 }], vl: [{ x: a, c: 'red', at: 0 }] },
            { yr: [-Um * 1.15, Um * 1.15], yt: [0], lg: [['晶闸管 u_T', 'red', null, 2]], tr: [{ f: x => s(x) - uR(x), c: 'red', at: 2, n: 1440 }] }
          ]
        });
      },
      ask: [{ l: 't =', a: v => v.t, u: 'ms' }, { l: 'U_d =', a: v => v.Ud, u: 'V' }, { l: 'I_d =', a: v => v.Id, u: 'A' }, { l: $t('最高反压') + ' =', a: v => v.Ur, u: 'V' }],
      hint: ['一个周期 360° 对应多少毫秒？', '电阻负载：从 α 到 180° 导通，对整个周期求平均。'],
      sol: [
        ['角度换时间', v => $t`一个周期 ${f(1000 / v.fq, 2)} ms 对应 360°：<span class="f">t = α / 360° × T = ${v.a} / 360 × ${f(1000 / v.fq, 2)} ms = ${f(v.t, 2)} ms</span>`],
        ['平均电压：对导通段积分', v => $t`电阻负载时电流和电压同相，在 180° 处过零，晶闸管自己关断，只导通 α 到 180°：<span class="f">U_d = (1/2π)∫_{α}^{π} √2·U·sin ωt d(ωt) = (√2·U / 2π)·(1 + cos α) = ${f(v.Ud, 1)} V</span><span class="f">I_d = U_d / R = ${f(v.Id, 2)} A</span>`],
        ['反向电压', v => $t`阻断时负载上没有电压，电源电压全部落在晶闸管上，负半周的峰值：<span class="f">U_{RM} = √2·U = 1.414 × ${v.Un} = ${f(v.Ur, 0)} V</span>实际选型再留 2 倍左右裕量。`]
      ],
      chk: 'α = 0 时公式给出 0.45·U（半波整流），α = 180° 时给出 0。结果应在两者之间，且 α 越大越小。',
      way: '相控电路：先画电源波形，标出 α，按负载性质决定何时关断，画出负载电压，再积分求平均。德国教材常把控制角写作 α（Steuerwinkel），和国内一致。',
      trap: '角度和时间换算时用错周期（50 Hz 半周是 10 ms 对 180°）；或者以为脉冲撤掉晶闸管就关断。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'sw', lv: 2, kp: ['开关损耗'], t: '用数据手册的开关能量估损耗和最高频率',
      vars: { Ud: [400, 300, 450], I: [30, 40, 20], fs: [12, 8, 20], Eon: [2.4, 2.4, 1.8], Eoff: [1.8, 2.0, 1.5], Pm: [40, 30, 36] },
      calc: v => { const E = (v.Eon + v.Eoff) * v.Ud / 600 * v.I / 50; return { E, P: E * v.fs, fm: v.Pm / E }; },
      stem: v => $t`IGBT 数据手册给出：在 600 V、50 A 下 E_{on} = ${v.Eon} mJ，E_{off} = ${v.Eoff} mJ。实际电路母线 ${v.Ud} V、电流 ${v.I} A、开关频率 ${v.fs} kHz。求一个开关周期的开关能量、开关损耗；如果开关损耗预算是 ${v.Pm} W，开关频率最高多少？`,
      fig: (el, v) => {
        const E = v.E, fm = v.Pm / E, top = Math.max(fm, v.fs) * 1.35, ym = Math.max(v.Pm, v.P) * 1.5;
        const u = x => x < 20 ? 1 : x < 45 ? 1 : x < 70 ? 1 - (x - 45) / 25 : x < 120 ? 0 : x < 145 ? (x - 120) / 25 : 1;
        const i = x => x < 20 ? 0 : x < 45 ? (x - 20) / 25 : x < 145 ? 1 : x < 170 ? 1 - (x - 145) / 25 : 0;
        return Dfig.both(el, e => Dfig.wave(e, {
          x: [0, 190], xt: [], ph: 70, xl: '时间（示意）',
          panels: [{ yr: [0, 1.25], yt: [0], lg: [['u（示意）', 'gold'], ['i（示意）', 'blue']], tr: [{ f: u, c: 'gold' }, { f: i, c: 'blue' }] },
            { yr: [0, 1.6], yt: [0], h: 56, lg: [['瞬时功率 p = u·i', 'red']], tr: [{ f: x => u(x) * i(x), c: 'red', fill: true }], tx: [{ x: 45, y: 1.34, t: 'E_{on}', c: 'red' }, { x: 145, y: 1.34, t: 'E_{off}', c: 'red' }] }]
        }), e => Dfig.xy(e, {
          xr: [0, top], yr: [0, ym], xl: 'f_s / kHz', yl: 'P_{sw} / W', h: 150, lg: [['开关损耗', 'blue'], ['预算', 'red', [6, 4], 2]],
          tr: [{ f: x => E * x, c: 'blue', at: 1 }], hl: [{ y: v.Pm, c: 'red', at: 2 }],
          pt: [{ x: v.fs, y: v.P, c: 'blue', l: f(v.P, 1) + ' W', at: 1, al: 'right' }, { x: fm, y: v.Pm, c: 'red', l: f(fm, 1) + ' kHz', at: 2, al: 'right' }]
        }));
      },
      ask: [{ l: 'E =', a: v => v.E, u: 'mJ' }, { l: 'P_{sw} =', a: v => v.P, u: 'W' }, { l: 'f_{max} =', a: v => v.fm, u: 'kHz' }],
      hint: ['开关能量近似和电压、电流成正比。', '功率 = 每次能量 × 每秒次数。'],
      sol: [
        ['把手册能量折算到实际工作点', v => $t`硬开关的能量 ½·U·I·t 和电压、电流成正比：<span class="f">E = (E_{on} + E_{off}) × U/600 × I/50 = (${v.Eon} + ${v.Eoff}) × ${v.Ud}/600 × ${v.I}/50 = ${f(v.E, 3)} mJ</span>`],
        ['乘开关频率', v => $t`每个周期开通一次、关断一次：<span class="f">P_{sw} = E·f_s = ${f(v.E, 3)} mJ × ${v.fs} kHz = ${f(v.P, 1)} W</span>`],
        ['反求最高频率', v => $t`<span class="f">f_{max} = P_{max} / E = ${v.Pm} W / ${f(v.E, 3)} mJ = ${f(v.fm, 1)} kHz</span>导通损耗另外算，两者之和才决定结温。`]
      ],
      chk: 'mJ 乘 kHz 正好得到 W。频率减半，开关损耗减半。',
      way: '手册给的 E_on、E_off 有测试条件（电压、电流、结温、门极电阻），先折算到自己的条件，再乘频率。结温越高、门极电阻越大，能量越大。',
      trap: '直接用手册值不折算；或者漏掉二极管的反向恢复损耗（本题没给，实际设计要加）。'
    },
    {
      id: 'heat', lv: 2, kp: ['结温和散热'], t: '把散热问题画成电路：结温多少，散热器要多大',
      vars: { P: [30, 45, 20], Rjc: [0.8, 0.5, 1.2], Rch: [0.3, 0.2, 0.5], Rha: [2.0, 1.4, 1.8], Ta: [40, 45, 50] },
      calc: v => { const R = v.Rjc + v.Rch + v.Rha; return { Tj: v.Ta + v.P * R, Th: v.Ta + v.P * v.Rha, Rmax: (125 - v.Ta) / v.P - v.Rjc - v.Rch }; },
      stem: v => $t`一只器件总损耗 ${v.P} W。热阻：结到外壳 ${v.Rjc} K/W，外壳到散热器（导热垫）${v.Rch} K/W，散热器到空气 ${v.Rha} K/W，柜内空气 ${v.Ta} °C。求散热器表面温度和结温；若要求结温不超过 125 °C，散热器热阻最大多少？`,
      fig: (el, v) => {
        const fig = Dfig.sch(el, {
          w: 24, h: 22, min: 10, maxw: 400, color: false,
          wires: [[[3, 2], [16, 2]], [[3, 20], [16, 20]]],
          gnd: [[9.5, 20]],
          parts: [{ id: 'P', k: 'I', at: [3, 20, 3, 2], l: 'P', txt: v.P + ' W', v: v.P }, { id: 'a', k: 'R', at: [16, 2, 16, 6.5], l: 'R_{jc}', txt: v.Rjc + ' K/W', v: v.Rjc }, { id: 'b', k: 'R', at: [16, 6.5, 16, 11], l: 'R_{ch}', txt: v.Rch + ' K/W', v: v.Rch }, { id: 'c', k: 'R', at: [16, 11, 16, 15.5], l: 'R_{ha}', txt: v.Rha + ' K/W', v: v.Rha }, { id: 'T', k: 'V', at: [16, 15.5, 16, 20], l: 'T_a', txt: v.Ta + ' °C', v: v.Ta }],
          notes: [{ id: 'j', at: [15, 3], t: '结', an: 'end', cls: 'b' }, { id: 'h', at: [15, 11], t: '散热器', an: 'end', cls: 'b' }]
        }, (S, i) => {
          S.show({ I: { P: v.P, a: v.P, b: v.P, c: v.P, T: v.P } });
          S.note('h', i >= 0 ? $t`散热器 ${f(v.Th, 0)} °C` : $t('散热器'));
          S.note('j', i >= 1 ? $t`结 ${f(v.Tj, 0)} °C` : $t('结'));
          S.light([['c', 'T'], ['a', 'b', 'c'], ['c']][i] || []);
        });
        return fig;
      },
      ask: [{ l: 'T_h =', a: v => v.Th, u: '°C' }, { l: 'T_j =', a: v => v.Tj, u: '°C' }, { l: 'R_{ha,max} =', a: v => v.Rmax, u: 'K/W' }],
      hint: ['温度相当于电压，热流（功率）相当于电流，热阻相当于电阻。', '从环境温度开始一段一段往上加。'],
      sol: [
        ['类比成电路', '功率 P 是一个电流源，三个热阻串联，环境温度是末端的电压源。温差 = P × 热阻。图里节点"电压"就是温度。'],
        ['从环境往芯片加', v => $t`<span class="f">T_h = T_a + P·R_{ha} = ${v.Ta} + ${v.P} × ${v.Rha} = ${f(v.Th, 1)} °C</span><span class="f">T_j = T_a + P·(R_{jc} + R_{ch} + R_{ha}) = ${v.Ta} + ${v.P} × ${f(v.Rjc + v.Rch + v.Rha, 2)} = ${f(v.Tj, 1)} °C</span>`],
        ['反求散热器', v => $t`<span class="f">R_{ha} ≤ (125 − T_a) / P − R_{jc} − R_{ch} = (125 − ${v.Ta}) / ${v.P} − ${v.Rjc} − ${v.Rch} = ${f(v.Rmax, 2)} K/W</span>热阻越小散热器越大。现在用的 ${v.Rha} K/W ${v.Rha <= v.Rmax ? $t('够用') : $t('不够，要换大一号或加风扇')}。`]
      ],
      chk: v => $t`用 R_{ha} = ${f(v.Rmax, 2)} 代回去，结温正好 125 °C。`,
      way: '热路当电路算：T 对应 U，P 对应 I，R_th 对应 R。壳温可以用热电偶测，结温 = 壳温 + P·R_jc。',
      trap: '漏掉导热垫的热阻；或者用 25 °C 当柜内温度。柜子里常有 40～55 °C。'
    },
    {
      id: 'sheet', lv: 2, kp: ['数据手册和降额', '结温和散热'], t: '手册上写的 30 A，实际能用多少',
      vars: { In: [30, 24, 45], R25: [0.09, 0.12, 0.05], Rhot: [0.18, 0.25, 0.1], Rth: [0.6, 0.75, 0.45], Tc: [100, 90, 110] },
      calc: v => { const P = (150 - v.Tc) / v.Rth; return { Pm: P, I: Math.sqrt(P / v.Rhot), P25: 125 / v.Rth }; },
      stem: v => $t`一只 650 V MOSFET 的手册首页写着 I_D = ${v.In} A（T_C = 25 °C）。其他数据：R_{DS(on)} = ${v.R25} Ω（25 °C）、${v.Rhot} Ω（150 °C），R_{th(j−c)} = ${v.Rth} K/W，T_{j,max} = 150 °C。实际散热器让外壳温度在 ${v.Tc} °C。只考虑导通损耗，直流导通时最多允许多大电流？`,
      fig: (el, v) => {
        const top = v.In * 1.45, I = T => Math.sqrt(Math.max(0, (150 - T) / v.Rth) / v.Rhot);
        return Dfig.xy(el, {
          xr: [25, 155], yr: [0, Math.max(top, I(25) * 1.1)], xt: [25, 50, 75, 100, 125, 150], xl: 'T_C / °C', yl: 'I_D 允许值 / A', h: 200,
          lg: [['按 150 °C 结温算出', 'blue', null, 1], ['手册首页数字', 'red', [6, 4]]],
          hl: [{ y: v.In, c: 'red' }], tr: [{ f: I, c: 'blue', at: 1, to: 150 }], vl: [{ x: v.Tc, c: 'gold', at: 0 }],
          pt: [{ x: v.Tc, y: v.I, c: 'gold', l: f(v.I, 1) + ' A', at: 2 }]
        });
      },
      ask: [{ l: $t('允许损耗') + ' P =', a: v => v.Pm, u: 'W' }, { l: 'I_{max} =', a: v => v.I, u: 'A' },
        { q: '设计时母线电压 400 V，关断尖峰最高 470 V。这只 650 V 管子：', o: ['耐压完全不够', '约用到额定的 72 %，有裕量，可以用', '尖峰没超过 650 V 就随便用，裕量无所谓'], a: 1, why: ['470 V 远低于 650 V。', '一般让尖峰不超过额定耐压的约 80 %。', '要给器件离散性、低温耐压下降、浪涌留裕量。'] }
      ],
      hint: ['能散掉的功率由温差和热阻决定。', '150 °C 时的电阻比 25 °C 大一倍。'],
      sol: [
        ['能散掉多少热', v => $t`结最多 150 °C，外壳已经 ${v.Tc} °C：<span class="f">P_{max} = (150 − T_C) / R_{th(j−c)} = (150 − ${v.Tc}) / ${v.Rth} = ${f(v.Pm, 1)} W</span>`],
        ['换成电流：用热态电阻', v => $t`<span class="f">I = √(P_{max} / R_{DS(on),150°C}) = √(${f(v.Pm, 1)} / ${v.Rhot}) = ${f(v.I, 1)} A</span>`],
        ['和手册数字比', v => $t`首页的 ${v.In} A 是在外壳保持 25 °C（要理想的无限大散热器）下的数。外壳 ${v.Tc} °C 时只剩 ${f(v.I, 1)} A。开关损耗再占掉一部分，电流还要更小。`]
      ],
      chk: v => $t`T_C = 25 °C 时同样的算法给出 ${f(Math.sqrt(v.P25 / v.Rhot), 1)} A，和手册首页的量级一致。`,
      way: '读手册：额定值看测试条件，特别是温度；导通电阻用热态值；耐压看最大尖峰；再看 SOA 曲线有没有超脉冲限制。',
      trap: '把首页最大的数字当可用电流。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'gate', lv: 3, kp: ['门极驱动', '开关损耗'], t: '门极电阻选多大：du/dt 和开关损耗的取舍',
      vars: { Q: [20, 30, 12], Qg: [90, 140, 60], Vdr: [15, 15, 12], Vm: [6, 6, 5], Ud: [400, 400, 300], I: [20, 30, 15], fs: [40, 20, 100], lim: [10, 8, 15] },
      calc: v => { const t = v.Ud / v.lim; return { Rg: t * (v.Vdr - v.Vm) / v.Q, ts: t, Psw: v.Ud * v.I * t * 1e-9 * v.fs * 1e3, Pdr: v.Qg * 1e-9 * v.Vdr * v.fs * 1e3 * 1000 }; },
      stem: v => $t`MOSFET 半桥：母线 ${v.Ud} V，电流 ${v.I} A，开关频率 ${v.fs} kHz，栅漏电荷 Q_{gd} = ${v.Q} nC，总门极电荷 Q_g = ${v.Qg} nC，驱动电压 ${v.Vdr} V，米勒平台 ${v.Vm} V。EMC 要求 du/dt 不超过 ${v.lim} V/ns（假设开通和关断一样快，电压线性变化）。求门极电阻的最小值、这时的开关时间和开关损耗，以及驱动电路要提供的功率。`,
      fig: (el, v) => {
        const Rg = v.Rg, tg = v.Q / ((v.Vdr - v.Vm) / Rg), t1 = tg * 0.5, t2 = t1 + tg * 0.3, t3 = t2 + tg, t4 = t3 + tg * 0.8, end = t4 + tg * 0.6;
        const ugs = x => x < t1 ? v.Vm * x / t1 * 0.8 : x < t2 ? v.Vm * (0.8 + 0.2 * (x - t1) / (t2 - t1)) : x < t3 ? v.Vm : x < t4 ? v.Vm + (v.Vdr - v.Vm) * (x - t3) / (t4 - t3) : v.Vdr;
        const ud = x => x < t2 ? 1 : x < t3 ? 1 - (x - t2) / (t3 - t2) : 0, id = x => x < t1 ? 0 : x < t2 ? (x - t1) / (t2 - t1) : 1;
        return Dfig.both(el, e => Dfig.wave(e, {
          x: [0, end], xt: [], xl: '时间（开通过程示意）', ph: 70,
          panels: [{ yr: [0, v.Vdr * 1.2], yt: [0, v.Vm, v.Vdr], lg: [['u_{GS} / V', 'red'], ['米勒平台', 'gold', [6, 4]]], tr: [{ f: ugs, c: 'red' }], hl: [{ y: v.Vm, c: 'gold' }], band: [{ x0: t2, x1: t3, at: 0 }] },
            { yr: [0, 1.2], yt: [0], lg: [['u_{DS}', 'blue'], ['i_D', 'gold']], tr: [{ f: ud, c: 'blue' }, { f: id, c: 'gold' }], band: [{ x0: t2, x1: t3, at: 0 }] }]
        }), e => Dfig.wave(e, {
          x: [Rg * 0.45, Rg * 2.5], xt: [+Rg.toPrecision(3), +(Rg * 2).toPrecision(3)], xl: 'R_g / Ω', ph: 66,
          panels: [{ yr: [0, v.lim * 2.4], yt: [0, v.lim], lg: [['du/dt（V/ns）', 'blue'], ['上限', 'red', [6, 4]]], tr: [{ f: r => v.lim * Rg / r, c: 'blue', at: 1 }], hl: [{ y: v.lim, c: 'red' }], pt: [{ x: Rg, y: v.lim, c: 'blue', at: 1 }] },
            { yr: [0, v.Psw * 2.7], yt: [0], lg: [['开关损耗 / W', 'gold', null, 2]], tr: [{ f: r => v.Psw * r / Rg, c: 'gold', at: 2 }], pt: [{ x: Rg, y: v.Psw, c: 'gold', l: f(v.Psw, 1) + ' W', at: 2, dy: 12 }] }]
        }));
      },
      ask: [{ l: 'R_{g,min} =', a: v => v.Rg, u: 'Ω' }, { l: 't_{sw} =', a: v => v.ts, u: 'ns' }, { l: 'P_{sw} =', a: v => v.Psw, u: 'W' }, { l: $t('驱动功率') + ' =', a: v => v.Pdr, u: 'mW' },
        { q: '把 R_g 再加大一倍，会怎样？', o: ['du/dt 更小、开关损耗更小', 'du/dt 减半、开关损耗约加倍', '两者都不变'], a: 1, why: ['慢下来损耗只会变大。', '平台电流减半，电压变化时间加倍：du/dt 减半，重叠面积加倍。', '平台电流由 R_g 决定。'] }
      ],
      hint: ['电压下降发生在米勒平台上，这段时间里门极电流全部给 C_gd 充电。', '平台电流 = (V_dr − V_mil) / R_g。'],
      sol: [
        ['谁决定 du/dt', '开通时 u_GS 停在米勒平台，门极电流全部流过 C_gd，搬走电荷 Q_gd 的这段时间里 u_DS 从母线降到零（图上阴影段）。'],
        ['由 du/dt 上限求时间和电阻', v => $t`<span class="f">t_{sw} = U / (du/dt) = ${v.Ud} V / ${v.lim} V/ns = ${f(v.ts, 1)} ns</span><span class="f">I_g = Q_{gd} / t_{sw} = (V_{dr} − V_{mil}) / R_g → R_g = t_{sw}·(V_{dr} − V_{mil}) / Q_{gd} = ${f(v.ts, 1)} × ${v.Vdr - v.Vm} / ${v.Q} = ${f(v.Rg, 1)} Ω</span>`],
        ['开关损耗', v => $t`开通和关断各损失约 ½·U·I·t_{sw}：<span class="f">P_{sw} = U·I·t_{sw}·f_s = ${v.Ud} × ${v.I} × ${f(v.ts, 1)} ns × ${v.fs} kHz = ${f(v.Psw, 1)} W</span>`],
        ['驱动功率', v => $t`每个周期把 Q_g 从 0 充到 V_dr 再放掉：<span class="f">P = Q_g·V_{dr}·f_s = ${v.Qg} nC × ${v.Vdr} V × ${v.fs} kHz = ${f(v.Pdr, 0)} mW</span>`],
        ['取舍', 'R_g 越小开关越快、损耗越小，但 du/dt、di/dt 大，电磁干扰、过电压和电机绝缘应力都大。实际常让开通和关断用不同电阻（开通电阻串二极管分路）。']
      ],
      chk: 'R_g 和 du/dt 成反比、和开关损耗成正比；两条曲线在 R_g,min 处分别对上上限和算出的损耗。',
      way: '门极驱动题抓住米勒平台：平台电流定电压变化速度，总电荷定驱动功率。',
      trap: '用 Q_g 去算电压变化时间。决定 du/dt 的是 Q_gd。'
    },
    {
      id: 'fault', lv: 3, kp: ['保护：米勒效应和短路', '门极驱动'], t: '下管莫名其妙导通，还要赶在烧毁前关断短路',
      vars: { C: [50, 80, 40], dudt: [10, 8, 15], Rg: [10, 12, 9], Vth: [3.5, 4, 3], Ud: [600, 700, 400], Isc: [300, 200, 160], td: [2.5, 3, 2], toff: [2, 1.5, 2] },
      calc: v => ({ ug: v.C * 1e-12 * v.dudt * 1e9 * v.Rg, t: v.td + v.toff, E: v.Ud * v.Isc * (v.td + v.toff) * 1e-6 }),
      stem: v => $t`半桥里下管已关断（门极经 R_g = ${v.Rg} Ω 接到源极），上管开通时下管两端电压以 ${v.dudt} V/ns 上升。下管 C_{gd} = ${v.C} pF，开启电压 ${v.Vth} V。① 估算门极尖峰（忽略 C_{gs}，取最坏情况）。② 另外，直通短路时母线 ${v.Ud} V、电流限制在 ${v.Isc} A。去饱和检测要 ${v.td} µs 才动作，之后软关断 ${v.toff} µs；器件短路耐受时间 10 µs。求总动作时间和短路期间的能量。`,
      fig: (el, v) => Dfig.both(el, e => Dfig.sch(e, {
        w: 26, h: 17, min: 10, maxw: 560, color: false, dots: false,
        wires: [[[5, 2], [14, 2], [14, 3]], [[14, 7], [14, 10]], [[14, 14], [14, 15], [5, 15]], [[14, 9], [12, 9]], [[12, 9], [12, 10]], [[12, 12], [9, 12]], [[14, 9], [20, 9]], [[20, 15], [14, 15]], [[12, 5], [10, 5]]],
        parts: [{ id: 'V', k: 'V', at: [5, 2, 5, 15], l: 'U_{dc}', txt: v.Ud + ' V', v: v.Ud, side: -1 }, { id: 'T1', k: 'NM', at: [12, 5], l: 'T_1' }, { id: 'T2', k: 'NM', at: [12, 12], l: 'T_2' }, { id: 'C', k: 'C', at: [12, 10, 12, 12], l: 'C_{gd}', side: -1 }, { id: 'R', k: 'R', at: [9, 12, 9, 15], l: 'R_g', side: -1 }, { id: 'L', k: 'L', at: [20, 9, 20, 15], l: '负载' }],
        notes: [{ at: [8.4, 5], t: '开通', an: 'middle', cls: 'b' }]
      }, (S, i) => { S.light([['T1'], ['C', 'R'], ['C', 'R', 'T2'], ['T1', 'T2'], ['T1', 'T2']][i] || []); }),
      e => Dfig.wave(e, {
        x: [0, 4], xt: [], ph: 70, xl: '时间（示意）',
        panels: [{ yr: [0, v.Ud * 1.25], yt: [0, v.Ud], lg: [['下管 u_{DS} / V', 'blue']], tr: [{ f: x => x < 1 ? 0 : x < 1.6 ? v.Ud * (x - 1) / 0.6 : v.Ud, c: 'blue' }] },
          { yr: [0, Math.max(v.ug, v.Vth) * 1.35], yt: [0], lg: [['下管门极尖峰', 'red', null, 1], ['开启电压', 'gold', [6, 4]]], tr: [{ f: x => x < 1 ? 0 : x < 1.6 ? v.ug * (1 - Math.exp(-(x - 1) * 12)) : v.ug * Math.exp(-(x - 1.6) * 8), c: 'red', at: 1 }], hl: [{ y: v.Vth, c: 'gold' }], pt: [{ x: 1.6, y: v.ug, c: 'red', l: f(v.ug, 1) + ' V', at: 1, dy: -8 }] }]
      })),
      ask: [{ l: $t('门极尖峰') + ' ≈', a: v => v.ug, u: 'V' },
        { q: '下面哪个办法不能解决误导通？', o: ['关断时给门极负电压（如 −5 V）', '加米勒钳位：关断后用低阻直接把门极拉到源极', '减小下管的关断门极电阻', '把上管开通门极电阻改小，让它开得更快'], a: 3, why: ['负压给尖峰留出更大余量，有效。', '钳位把放电路径电阻降到约 1 Ω，尖峰只剩零点几伏，有效。', '电阻小，同样的电流压降小，有效。', '上管开得越快，du/dt 越大，尖峰越高，反而更糟。'] },
        { l: $t('总动作时间') + ' =', a: v => v.t, u: 'µs' }, { l: $t('短路能量') + ' ≈', a: v => v.E, u: 'J' }
      ],
      hint: ['电压变化时，C_gd 里的电流 i = C·du/dt。', '能量 = 电压 × 电流 × 时间。'],
      sol: [
        ['米勒电流', v => $t`上管开通，下管漏源电压快速上升，经 C_{gd} 往门极灌电流：<span class="f">i = C_{gd}·du/dt = ${v.C} pF × ${v.dudt} V/ns = ${f(v.C * v.dudt / 1000, 2)} A</span>`],
        ['在 R_g 上产生的电压', v => $t`这股电流流过 R_g 到源极：<span class="f">u_G = i·R_g = ${f(v.C * v.dudt / 1000, 2)} × ${v.Rg} = ${f(v.ug, 2)} V</span>超过开启电压 ${v.Vth} V，下管会短暂导通，和上管直通。实际 C_{gs} 会分掉一部分电流，尖峰比这个估算小，但方向是对的。`],
        ['对策', '关断负压、米勒钳位、减小关断电阻、或放慢上管开通。布线上缩短门极回路。'],
        ['短路要多快关掉', v => $t`<span class="f">t = ${v.td} + ${v.toff} = ${f(v.t, 1)} µs ＜ 10 µs</span>来得及。软关断是为了避免 di/dt 过大、在寄生电感上打出高压把器件击穿。`],
        ['短路能量', v => $t`<span class="f">E ≈ U·I_{sc}·t = ${v.Ud} V × ${v.Isc} A × ${f(v.t, 1)} µs = ${f(v.E, 2)} J</span>全部在几微秒内变成芯片里的热，器件来不及散，全靠芯片自身热容扛住，所以必须快。`]
      ],
      chk: '钳位后放电电阻约 1 Ω，尖峰只有原来的 1/R_g，远低于开启电压。总时间小于短路耐受时间才算合格。',
      way: '查直通类故障：先看关断管门极有没有尖峰（差分探头、短接地线），再查死区和驱动负压；短路保护看检测时间 + 关断时间是否小于耐受时间。',
      trap: '以为门极接着 0 V 就一定关断。快速变化的漏极电压会经 C_gd 把门极顶高。'
    }
  ]);
})();
