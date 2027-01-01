/* 第 3 章习题：直流斩波 */
(function () {
  const f = U.f;
  Course.chapter({ id: 'ch3', kp: ['伏秒平衡和降压', '升压斩波', '电感纹波和输出纹波', '电流断续和临界电流', '四象限 H 桥'] });

  const show = (S, I, on) => { S.by.S.on = on; S.draw(); S.show({ I }); S.tick(0); };
  /* 降压 / 升压主电路，按开关状态走电流 */
  const buckSch = (e, v, ex) => {
    const S = Sch(e, {
      w: 26, h: 13, min: 10, color: false,
      wires: [[[4, 2], [5, 2]], [[10, 2], [12, 2]], [[18, 2], [23, 2]], [[4, 11], [23, 11]]],
      parts: [{ id: 'V', k: 'V', at: [4, 2, 4, 11], l: 'U_e', txt: v.Ue + ' V', v: v.Ue, side: -1 }, { id: 'S', k: 'S', at: [5, 2, 10, 2], l: 'S', on: true, fix: true }, { id: 'D', k: 'D', at: [12, 11, 12, 2], l: 'D', side: -1 },
        { id: 'L', k: 'L', at: [12, 2, 18, 2], l: 'L', txt: ex.L, v: 1 }, { id: 'C', k: 'C', at: [18, 2, 18, 11], l: 'C', v: 1 }, { id: 'R', k: 'R', at: [23, 2, 23, 11], l: '负载', v: 1 }]
    });
    const I = ex.I || 1, set = on => show(S, { V: on ? -I : 0, S: on ? I : 0, D: on ? 0 : I, L: I, C: 0, R: I }, on);
    return { S, set };
  };
  const boostSch = (e, v) => {
    const S = Sch(e, {
      w: 26, h: 13, min: 10, color: false,
      wires: [[[4, 2], [5, 2]], [[11, 2], [13, 2]], [[19, 2], [23, 2]], [[4, 11], [23, 11]]],
      parts: [{ id: 'V', k: 'V', at: [4, 2, 4, 11], l: 'U_e', txt: v.Ue + ' V', v: v.Ue, side: -1 }, { id: 'L', k: 'L', at: [5, 2, 11, 2], l: 'L', v: 1 }, { id: 'S', k: 'S', at: [13, 2, 13, 11], l: 'S', on: true, fix: true },
        { id: 'D', k: 'D', at: [13, 2, 19, 2], l: 'D' }, { id: 'C', k: 'C', at: [19, 2, 19, 11], l: 'C', v: 1 }, { id: 'R', k: 'R', at: [23, 2, 23, 11], l: '负载', v: 1 }]
    });
    const set = on => show(S, { V: -2, L: 2, S: on ? 2 : 0, D: on ? 0 : 2, C: on ? -1 : 1, R: 1 }, on);
    return { S, set };
  };
  const narrow = el => { el.style.maxWidth = '600px'; el.style.margin = '0 auto'; return el; };
  const tri = (lo, hi, D) => x => { const p = x % 1; return p < D ? lo + (hi - lo) * p / D : hi - (hi - lo) * (p - D) / (1 - D); };
  const sq = (a, b, D) => x => (x % 1) < D ? a : b;

  Drill.add('ch3', [
    /* ---------- 基础 ---------- */
    {
      id: 'buck', lv: 1, kp: ['伏秒平衡和降压', '电感纹波和输出纹波'], t: '给单片机供电的降压模块：占空比和电感电流',
      vars: { Ue: [24, 12, 60], Ua: [5, 3.3, 15], L: [22, 4.7, 47], fs: [200, 500, 100], Io: [3, 4, 5] },
      calc: v => { const D = v.Ua / v.Ue, dI = v.Ua * (1 - D) / (v.L * 1e-6 * v.fs * 1e3); return { D, dI, Ip: v.Io + dI / 2 }; },
      stem: v => $t`降压模块把 ${v.Ue} V 变成 ${v.Ua} V，负载电流 ${v.Io} A，开关频率 ${v.fs} kHz，电感 ${v.L} µH（忽略器件压降，电流连续）。求占空比、电感电流纹波峰峰值、电感电流峰值（选电感的饱和电流要用它）。`,
      fig: (el, v) => Dfig.both(el, e => { const b = buckSch(narrow(e), v, { L: v.L + ' µH', I: v.Io }); b.set(true); return { step: i => b.set(i !== 2), tick: dt => b.S.tick(dt) }; },
        e => Dfig.wave(e, {
          x: [0, 3], xt: [0, 1, 2, 3], xl: 't / T', ph: 76, cur: { per: 6, at: -1 },
          panels: [
            { yr: [0, v.Ue * 1.25], yt: [0, v.Ue], lg: [['开关节点电压 / V', 'gold'], ['平均值 = U_a', 'red', [6, 4], 0]], tr: [{ f: sq(v.Ue, 0, v.D), c: 'gold', dot: true }], hl: [{ y: v.Ua, c: 'red', at: 0 }] },
            { yr: [v.Io - v.dI * 1.5, v.Io + v.dI * 1.5], yt: [v.Io], lg: [['电感电流 i_L / A', 'blue'], ['负载电流', 'red', [6, 4]]], tr: [{ f: tri(v.Io - v.dI / 2, v.Ip, v.D), c: 'blue', dot: true }], hl: [{ y: v.Io, c: 'red' }, { y: v.Ip, c: 'gold', at: 2 }], tx: [{ x: 3, y: v.Ip, t: f(v.Ip, 2) + ' A', c: 'gold', al: 'right', dy: -8, at: 2 }] }
          ]
        })),
      ask: [{ l: 'D =', a: v => v.D, u: '' }, { l: 'ΔI_L =', a: v => v.dI, u: 'A' }, { l: 'I_{L,max} =', a: v => v.Ip, u: 'A' }],
      hint: ['伏秒平衡给出 U_a = D·U_e。', '纹波看关断段：电感两端是 −U_a，持续 (1−D)·T。'],
      sol: [
        ['伏秒平衡求占空比', v => $t`导通时电感两端 U_e − U_a，时间 D·T；关断时 −U_a，时间 (1 − D)·T；两块伏秒相等：<span class="f">U_a = D·U_e → D = ${v.Ua} / ${v.Ue} = ${f(v.D, 4)}</span>`],
        ['纹波：用关断段算', v => $t`<span class="f">ΔI_L = U_a·(1 − D) / (L·f_s) = ${v.Ua} × ${f(1 - v.D, 4)} / (${v.L} µH × ${v.fs} kHz) = ${f(v.dI, 3)} A</span>`],
        ['峰值电流', v => $t`电感电流的平均值等于负载电流（电容平均电流为零），峰值再加半个纹波：<span class="f">I_{L,max} = I_o + ΔI_L / 2 = ${v.Io} + ${f(v.dI / 2, 3)} = ${f(v.Ip, 2)} A</span>电感的饱和电流要大于它并留裕量，开关管和二极管也按这个峰值选。`]
      ],
      chk: v => $t`纹波比负载电流小：${f(v.dI, 2)} A 对 ${v.Io} A，谷底 ${f(v.Io - v.dI / 2, 2)} A 大于 0，确实是连续导通。`,
      way: '降压三步：伏秒平衡得 D，关断段得纹波，平均值加半纹波得峰值。最后检查电流是否连续。',
      trap: '以为电感电流峰值就是负载电流，电感选得太小，一满载就饱和。'
    },
    {
      id: 'boost', lv: 1, kp: ['升压斩波', '伏秒平衡和降压'], t: '光伏升压级：占空比和输入电流',
      vars: { Ue: [200, 36, 250], Ua: [400, 60, 650], Po: [2000, 150, 3000], eta: [0.97, 0.95, 0.98] },
      calc: v => { const D = 1 - v.Ue / v.Ua; return { D, Ie: v.Po / v.eta / v.Ue, Ia: v.Po / v.Ua }; },
      stem: v => $t`光伏组串电压 ${v.Ue} V，升压斩波送到 ${v.Ua} V 直流母线，输出功率 ${v.Po} W，效率 ${v.eta * 100} %。按理想公式求占空比；再求输入平均电流和输出平均电流。`,
      fig: (el, v) => Dfig.both(el, e => { const b = boostSch(narrow(e), v); b.set(true); return { step: i => b.set(i !== 1), tick: dt => b.S.tick(dt) }; },
        e => Dfig.wave(e, {
          x: [0, 3], xt: [0, 1, 2, 3], xl: 't / T', ph: 80, cur: { per: 6, at: -1 },
          panels: [
            { yr: [-(v.Ua - v.Ue) * 1.35, v.Ue * 1.35], yt: [0], lg: [['电感电压 u_L / V', 'gold']], tr: [{ f: sq(v.Ue, v.Ue - v.Ua, v.D), c: 'gold', dot: true }], tx: [{ x: v.D / 2, y: v.Ue / 2, t: 'U_e', c: 'gold', at: 0 }, { x: v.D + (1 - v.D) / 2, y: (v.Ue - v.Ua) / 2, t: 'U_e − U_a', c: 'gold', at: 0 }] },
            { yr: [0, v.Ie * 1.5], yt: [0], lg: [['电感电流 i_L（示意）', 'blue'], ['平均值', 'red', [6, 4], 1]], tr: [{ f: tri(v.Ie * 0.85, v.Ie * 1.15, v.D), c: 'blue', dot: true }], hl: [{ y: v.Ie, c: 'red', at: 1 }] }
          ]
        })),
      ask: [{ l: 'D =', a: v => v.D, u: '' }, { l: 'I_e =', a: v => v.Ie, u: 'A' }, { l: 'I_a =', a: v => v.Ia, u: 'A' },
        { q: '如果输出端的负载突然断开，而占空比保持不变，会怎样？', o: ['输出电压仍等于 U_e/(1−D)，很稳定', '输出电压不断升高，可能击穿电容和开关管', '输出电压降到 0'], a: 1, why: ['公式要求电流连续、且能量有去处；空载时不成立。', '每个周期电感都往电容里灌一份能量，却没人取走。升压电路必须有过压保护或闭环。', '二极管仍在给电容充电。'] }
      ],
      hint: ['导通时电感电压 U_e，关断时 U_e − U_a。', '功率守恒：输入功率 = 输出功率 / 效率。'],
      sol: [
        ['伏秒平衡', v => $t`<span class="f">U_e·D = (U_a − U_e)·(1 − D) → U_a = U_e / (1 − D)</span><span class="f">D = 1 − U_e / U_a = 1 − ${v.Ue}/${v.Ua} = ${f(v.D, 4)}</span>`],
        ['输入电流', v => $t`<span class="f">I_e = P_o / (η·U_e) = ${v.Po} / (${v.eta} × ${v.Ue}) = ${f(v.Ie, 2)} A</span>升压电路的电感串在输入端，电感平均电流就是 I_e。`],
        ['输出电流', v => $t`<span class="f">I_a = P_o / U_a = ${v.Po} / ${v.Ua} = ${f(v.Ia, 2)} A</span>电压升高了，电流按比例小；理想时 I_a = (1 − D)·I_e。`],
        ['空载危险', '降压电路空载时输出最多到 U_e；升压电路没有上限，只要开关还在动，电容电压就一直涨。']
      ],
      chk: v => $t`I_e / I_a = ${f(v.Ie / v.Ia, 2)}，略大于 U_a/U_e = ${f(v.Ua / v.Ue, 2)}，多出来的就是损耗。`,
      way: '升压：伏秒平衡求 D，功率守恒求电流。电感和开关管按输入电流选，不是按输出电流。',
      trap: '用输出电流去选电感和开关。升压比越高，输入电流比输出大得越多。'
    },
    {
      id: 'hb', lv: 1, kp: ['四象限 H 桥'], t: 'H 桥：平均电压多少，制动时电流走哪里',
      vars: { Ud: [48, 24, 96], D: [0.75, 0.2, 0.6] },
      calc: v => ({ Ua: (2 * v.D - 1) * v.Ud }),
      stem: v => $t`H 桥母线 ${v.Ud} V，双极性 PWM：S1、S4 导通占周期的 D = ${v.D}，其余时间 S2、S3 导通。求电机两端平均电压。另外，电机正在正转（反电动势为正），控制器让电流反向来制动（电流从 B 流向 A），判断续流路径。`,
      fig: (el, v) => {
        const S = Sch(narrow(el), {
          w: 27, h: 18, min: 10, color: false,
          wires: [[[3, 2], [21, 2]], [[3, 16], [21, 16]], [[7, 2], [10, 2]], [[10, 9], [7, 9]], [[7, 16], [10, 16]], [[21, 2], [24, 2]], [[21, 9], [24, 9]], [[21, 16], [24, 16]]],
          parts: [{ id: 'V', k: 'V', at: [3, 2, 3, 16], l: 'U_d', txt: v.Ud + ' V', v: v.Ud, side: -1 },
            { id: 'S1', k: 'S', at: [10, 2, 10, 9], l: 'S1', on: false }, { id: 'S2', k: 'S', at: [10, 9, 10, 16], l: 'S2', on: false }, { id: 'S3', k: 'S', at: [21, 2, 21, 9], l: 'S3', on: false, side: -1 }, { id: 'S4', k: 'S', at: [21, 9, 21, 16], l: 'S4', on: false, side: -1 },
            { id: 'D1', k: 'D', at: [7, 9, 7, 2], l: 'D1', side: -1 }, { id: 'D2', k: 'D', at: [7, 16, 7, 9], l: 'D2', side: -1 }, { id: 'D3', k: 'D', at: [24, 9, 24, 2], l: 'D3' }, { id: 'D4', k: 'D', at: [24, 16, 24, 9], l: 'D4' },
            { id: 'M', k: 'MO', at: [10, 9, 21, 9], l: '电机', v: 1 }],
          notes: [{ at: [11, 8], t: 'A', cls: 'b' }, { at: [19.6, 8], t: 'B', cls: 'b' }]
        });
        const set = i => {
          const on = { S1: 0, S2: 0, S3: 0, S4: 0 }; let I = {}, lit = [];
          if (i === 1 || i === -1 || i === 0) { on.S1 = on.S4 = i >= 0 ? 1 : 0; }
          if (i === 1) { I = { M: -1, D1: 1, D4: 1, V: 1 }; lit = ['D1', 'M', 'D4']; }
          if (i === 2 || i === 3) { on.S2 = on.S3 = 1; I = { M: -1, S3: 1, S2: 1, V: -1 }; lit = ['S3', 'M', 'S2']; }
          if (i === 0) lit = ['S1', 'S4'];
          Object.keys(on).forEach(k => { S.by[k].on = !!on[k]; }); S.draw(); S.show({ I }); S.light(lit); S.tick(0);
        };
        return { step: set, tick: dt => S.tick(dt) };
      },
      ask: [{ l: 'U_a =', a: v => v.Ua, u: 'V' },
        { q: '制动电流从 B 流向 A。在给 S1、S4 开通信号的那段时间，电流实际流过：', o: ['S1 和 S4', 'D1 和 D4', 'D2 和 D3'], a: 1, why: ['MOSFET/IGBT 模型里电流方向反了，开关管不走，走反并联二极管。', '电流从 A 节点经 D1 回到正母线，从负母线经 D4 进入 B 节点，能量送回电源。', 'D2、D3 是另一对角线的二极管，在另一种电流方向时用。'] },
        { q: '在给 S2、S3 开通信号的那段时间，电流流过：', o: ['S3 和 S2', 'D2 和 D3', '没有电流'], a: 0, why: ['电流从正母线经 S3 进 B、流过电机、从 A 经 S2 回负母线。', '这时开关管导通，方向正好允许电流通过。', '电感电流不会突然消失。'] }
      ],
      hint: ['一周期里 +U_d 占 D，−U_d 占 1−D。', '电流方向由电感决定，开关只决定电压。'],
      sol: [
        ['平均电压', v => $t`<span class="f">U_a = D·U_d + (1 − D)·(−U_d) = (2D − 1)·U_d = (2 × ${v.D} − 1) × ${v.Ud} = ${f(v.Ua, 1)} V</span>D = 0.5 时平均为零，大于 0.5 正、小于 0.5 负。`],
        ['S1、S4 期间：走二极管', '加的电压是 +U_d，但电流 B→A，开关管 S1、S4 流不了反向电流（在图里走反并联的 D1、D4），电流被推回母线：这段在回馈能量。'],
        ['S2、S3 期间：走开关管', '加 −U_d 时电流 B→A 正好顺着 S3、S2 流，电源在给电感补能量。'],
        ['平均看功率方向', '一个周期平均下来，U_a 为正、电流为负时功率回送电源：制动，第二象限。']
      ],
      chk: '功率 U_a·i：U_a > 0 且 i < 0 时为负，能量回母线，符合制动。',
      way: 'H 桥判断：先定电流方向，再看开关状态：开关管方向顺着就走开关管，否则走同一支路的二极管。',
      trap: '认为"S1、S4 被导通就一定是它们流电流"。MOSFET 实际可以反向导通（同步整流），但原理上按反并联二极管分析。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'dcm', lv: 2, kp: ['电流断续和临界电流', '伏秒平衡和降压'], t: '轻载时输出电压为什么比公式高',
      vars: { Ue: [24, 12, 36], D: [0.4, 0.3, 0.25], L: [47, 22, 68], fs: [50, 100, 40], Ia: [0.3, 0.2, 0.25] },
      calc: v => { const L = v.L * 1e-6, fs = v.fs * 1000; return { Ik: v.Ue * v.D * (1 - v.D) / (2 * L * fs), Ua: v.Ue / (1 + 2 * L * v.Ia * fs / (v.D * v.D * v.Ue)) }; },
      stem: v => $t`降压斩波 U_e = ${v.Ue} V，D = ${v.D}，L = ${v.L} µH，f_s = ${v.fs} kHz，没有闭环。负载电流 ${v.Ia} A。求临界负载电流和此时的实际输出电压。`,
      fig: (el, v) => {
        const L = v.L * 1e-6, fs = v.fs * 1000, ua = I => I >= v.Ik ? v.D * v.Ue : v.Ue / (1 + 2 * L * I * fs / (v.D * v.D * v.Ue));
        const ip = (v.Ue - v.Ua) * v.D / (L * fs), d2 = v.D * (v.Ue - v.Ua) / v.Ua;
        const il = x => { const p = x % 1; return p < v.D ? ip * p / v.D : p < v.D + d2 ? ip * (1 - (p - v.D) / d2) : 0; };
        return Dfig.both(el, e => Dfig.xy(e, {
          xr: [0, v.Ik * 1.6], yr: [0, v.Ue * 1.05], xl: 'I_a / A', yl: 'U_a / V', h: 160, lg: [['实际输出电压', 'blue'], ['D·U_e', 'mut', [6, 4]]],
          hl: [{ y: v.D * v.Ue, c: 'mut' }], tr: [{ f: ua, c: 'blue', at: 1, from: 0.0001 }], vl: [{ x: v.Ik, c: 'gold', at: 0 }],
          tx: [{ x: v.Ik, y: v.Ue * 0.92, t: '临界', c: 'gold', at: 0, al: 'left', dx: 5 }],
          pt: [{ x: v.Ia, y: v.Ua, c: 'red', l: f(v.Ua, 1) + ' V', at: 2 }]
        }), e => Dfig.wave(e, {
          x: [0, 3], xt: [0, 1, 2, 3], xl: 't / T', ph: 70, cur: { per: 6, at: -1 },
          panels: [{ yr: [0, ip * 1.35], yt: [0], lg: [['轻载时电感电流（断续）', 'blue'], ['平均值 = I_a', 'red', [6, 4], 1]], tr: [{ f: il, c: 'blue', dot: true, n: 1500 }], hl: [{ y: v.Ia, c: 'red', at: 1 }] }]
        }));
      },
      ask: [{ l: 'I_{a,krit} =', a: v => v.Ik, u: 'A' }, { l: 'U_a =', a: v => v.Ua, u: 'V' }],
      hint: ['临界时电感电流谷底刚好到 0，平均值是纹波的一半。', '负载电流小于临界值时用断续公式。'],
      sol: [
        ['临界电流', v => $t`<span class="f">I_{a,krit} = U_e·D·(1 − D) / (2·L·f_s) = ${v.Ue} × ${v.D} × ${f(1 - v.D, 2)} / (2 × ${v.L} µH × ${v.fs} kHz) = ${f(v.Ik, 3)} A</span>负载 ${v.Ia} A 比它小：电流断续。`],
        ['为什么电压升高', '电流到 0 后二极管截止，电感电流停在 0，开关节点不再被拉到 0 V。伏秒里"关断减压"的时间变短了，输出就被抬高。'],
        ['代入断续公式', v => $t`<span class="f">U_a = U_e / (1 + 2L·I_a·f_s / (D²·U_e)) = ${f(v.Ua, 2)} V</span>比 D·U_e = ${f(v.D * v.Ue, 1)} V 高了 ${f((v.Ua / (v.D * v.Ue) - 1) * 100, 0)} %。`],
        ['怎么办', '闭环控制会自动减小占空比把电压拉回来；要让电流一直连续，可以加大 L、提高频率或加假负载。']
      ],
      chk: v => $t`在临界点两个公式应给出同一个电压 D·U_e = ${f(v.D * v.Ue, 1)} V。`,
      way: '先算临界电流判断模式，再选公式。断续公式推导：电流平均值 = 三角形面积除以周期。',
      trap: '不判断就直接用 U_a = D·U_e。轻载时电压偏高，可能烧坏后级。'
    },
    {
      id: 'cap', lv: 2, kp: ['电感纹波和输出纹波'], t: '输出纹波超标：加大电容还是换电容',
      vars: { Ue: [12, 24, 48], Ua: [3.3, 5, 12], L: [4.7, 10, 33], fs: [500, 300, 200], C: [100, 220, 150], esr: [20, 15, 30] },
      calc: v => { const dI = v.Ua * (1 - v.Ua / v.Ue) / (v.L * 1e-6 * v.fs * 1e3); return { dI, uc: dI / (8 * v.fs * 1e3 * v.C * 1e-6) * 1000, ur: dI * v.esr }; },
      stem: v => $t`降压电路 ${v.Ue} V → ${v.Ua} V，L = ${v.L} µH，f_s = ${v.fs} kHz，输出电容 ${v.C} µF、等效串联电阻（ESR）${v.esr} mΩ。求电感纹波电流、由电容充放电引起的纹波和 ESR 引起的纹波（峰峰值）。`,
      fig: (el, v) => {
        const D = v.Ua / v.Ue, di = v.dI, T = 1 / (v.fs * 1e3), C = v.C * 1e-6;
        const ac = x => tri(-di / 2, di / 2, D)(x);
        const q = []; let s = 0; const N = 1500; for (let k = 0; k <= N; k++) { const x = k / N * 3; if (k) s += ac(x - 0.001) * T * (3 / N) / C; q.push(s); }
        const mean = q.reduce((a, b) => a + b, 0) / q.length;
        const ymax = Math.max(v.ur, v.uc) * 0.75;
        return Dfig.wave(el, {
          x: [0, 3], xt: [0, 1, 2, 3], xl: 't / T', ph: 66, cur: { per: 6, at: -1 },
          panels: [
            { yr: [-di * 0.8, di * 0.8], yt: [0], lg: [['电感纹波电流（流进电容）', 'blue']], tr: [{ f: ac, c: 'blue', dot: true }] },
            { yr: [-ymax, ymax], yt: [0], lg: [['电容充放电引起的电压 / mV', 'gold', null, 1]], tr: [{ p: q.map((u, k) => [k / N * 3, (u - mean) * 1000]), c: 'gold', at: 1 }] },
            { yr: [-ymax, ymax], yt: [0], lg: [['ESR 上的电压 / mV', 'red', null, 2]], tr: [{ f: x => ac(x) * v.esr, c: 'red', at: 2 }] }
          ]
        });
      },
      ask: [{ l: 'ΔI_L =', a: v => v.dI, u: 'A' }, { l: 'ΔU_C =', a: v => v.uc, u: 'mV' }, { l: 'ΔU_{ESR} =', a: v => v.ur, u: 'mV' },
        { q: '要把总纹波压下去，最有效的是：', o: ['换低 ESR 电容（或几只并联）', '把电容量加倍，型号不变的思路、ESR 不变', '把负载电阻加大'], a: 0, why: ['这里 ESR 那一项大得多，并联还能让 ESR 成倍下降。', '只减小本来就很小的电容项。', '纹波由电感电流决定，和负载无关。'] }
      ],
      hint: ['纹波电流几乎全部流进电容。', '电容电压变化量 = 半个周期里正半部分的电荷 / C。', 'ESR 上的电压就是 i × R。'],
      sol: [
        ['电感纹波', v => $t`<span class="f">ΔI_L = U_a·(1 − D) / (L·f_s) = ${f(v.dI, 3)} A</span>`],
        ['电容项', v => $t`纹波电流正半周给电容充电，这块三角形的电荷 ΔQ = ΔI_L·T/8：<span class="f">ΔU_C = ΔI_L / (8·f_s·C) = ${f(v.dI, 3)} / (8 × ${v.fs} kHz × ${v.C} µF) = ${f(v.uc, 2)} mV</span>`],
        ['ESR 项', v => $t`<span class="f">ΔU_{ESR} = ΔI_L·ESR = ${f(v.dI, 3)} × ${v.esr} mΩ = ${f(v.ur, 1)} mV</span>是电容项的 ${f(v.ur / v.uc, 1)} 倍。`],
        ['结论', '两项相位差 90°，实际峰峰值略小于两者之和，但起主导的是 ESR。所以电解电容常配陶瓷电容并联。']
      ],
      chk: v => $t`ESR 项和频率无关，电容项和频率成反比：频率越高，越是 ESR 说了算。`,
      way: '输出纹波分两笔账：电荷（C）和电阻（ESR）。先算 ΔI，再分别乘。',
      trap: '只用公式 ΔI/(8fC) 算，实测纹波比算的大好几倍，就以为电路坏了。'
    },
    {
      id: 'boostd', lv: 2, kp: ['升压斩波', '电感纹波和输出纹波'], t: '设计一级升压：电感和电容各取多大',
      vars: { Ue: [12, 24, 36], Ua: [48, 60, 96], Po: [60, 120, 200], fs: [100, 150, 80], r: [0.3, 0.4, 0.3], du: [0.48, 0.6, 0.96] },
      calc: v => { const D = 1 - v.Ue / v.Ua, Ie = v.Po / v.Ue, Ia = v.Po / v.Ua, dI = v.r * Ie; return { D, Ie, Ia, dI, L: v.Ue * D / (dI * v.fs * 1e3) * 1e6, C: Ia * D / (v.fs * 1e3 * v.du) * 1e6, Ip: Ie + dI / 2 }; },
      stem: v => $t`升压级 ${v.Ue} V → ${v.Ua} V，${v.Po} W，开关频率 ${v.fs} kHz（按无损耗）。要求电感纹波峰峰值为平均输入电流的 ${v.r * 100} %，输出纹波不超过 ${v.du} V（忽略 ESR）。求 L、C 和开关管电流峰值。`,
      fig: (el, v) => Dfig.wave(el, {
        x: [0, 3], xt: [0, 1, 2, 3], xl: 't / T', ph: 72, cur: { per: 6, at: -1 },
        panels: [
          { yr: [0, v.Ie * 1.6], yt: [0], lg: [['i_L / A', 'blue'], ['平均 I_e', 'red', [6, 4], 0]], tr: [{ f: tri(v.Ie - v.dI / 2, v.Ip, v.D), c: 'blue', dot: true }], hl: [{ y: v.Ie, c: 'red', at: 0 }, { y: v.Ip, c: 'gold', at: 2 }], tx: [{ x: 3, y: v.Ip, t: f(v.Ip, 2) + ' A', c: 'gold', al: 'right', dy: -8, at: 2 }] },
          { yr: [-v.Ia * 1.6, v.Ie * 1.6], yt: [0], lg: [['输出电容电流（导通时只有电容供负载）', 'gold', null, 1]], tr: [{ f: x => (x % 1) < v.D ? -v.Ia : tri(v.Ie - v.dI / 2, v.Ip, v.D)(x) - v.Ia, c: 'gold', fill: true, at: 1 }] },
          { yr: [v.Ua - v.du * 1.3, v.Ua + v.du * 1.3], yt: [v.Ua], lg: [['输出电压 u_a / V', 'red', null, 1]], tr: [{ f: x => v.Ua + tri(v.du / 2, -v.du / 2, v.D)(x), c: 'red', at: 1 }] }
        ]
      }),
      ask: [{ l: 'ΔI_L =', a: v => v.dI, u: 'A' }, { l: 'L =', a: v => v.L, u: 'µH' }, { l: 'C =', a: v => v.C, u: 'µF' }, { l: 'I_{peak} =', a: v => v.Ip, u: 'A' }],
      hint: ['导通时电感两端是 U_e。', '导通期间二极管截止，负载电流全由电容提供。'],
      sol: [
        ['平均电流和占空比', v => $t`<span class="f">D = 1 − ${v.Ue}/${v.Ua} = ${f(v.D, 3)}，　I_e = P_o / U_e = ${f(v.Ie, 2)} A，　ΔI_L = ${v.r} × I_e = ${f(v.dI, 2)} A</span>`],
        ['电感', v => $t`导通时间 D·T 里电流上升 ΔI_L：<span class="f">L = U_e·D / (ΔI_L·f_s) = ${v.Ue} × ${f(v.D, 3)} / (${f(v.dI, 2)} A × ${v.fs} kHz) = ${f(v.L, 1)} µH</span>`],
        ['电容', v => $t`导通时二极管截止，负载电流 I_a = ${f(v.Ia, 2)} A 全靠电容，持续 D·T：<span class="f">C = I_a·D / (f_s·ΔU_a) = ${f(v.Ia, 2)} × ${f(v.D, 3)} / (${v.fs} kHz × ${v.du} V) = ${f(v.C, 1)} µF</span>`],
        ['峰值', v => $t`<span class="f">I_{peak} = I_e + ΔI_L/2 = ${f(v.Ip, 2)} A</span>开关管耐压要高于 U_a = ${v.Ua} V。`]
      ],
      chk: '导通时电容放电 I_a·D·T 这么多电荷，关断时由二极管补回来。',
      way: '升压电路：电感按输入电流算，电容按输出电流在导通时间里掉多少算。',
      trap: '把降压的输出纹波公式 ΔI/(8fC) 用在升压上。升压输出是脉冲式充电，纹波大得多。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'sat', lv: 3, kp: ['电感纹波和输出纹波', '电流断续和临界电流'], t: '读电感电流波形：三块板子哪块有问题',
      vars: { Ue: [24, 48, 12], Ua: [12, 12, 5], s1: [0.25, 0.9, 1.0], s2: [1.2, 3.6, 5.0] },
      calc: v => ({ L1: (v.Ue - v.Ua) / v.s1, L2: (v.Ue - v.Ua) / v.s2 }),
      stem: v => $t`降压电路 ${v.Ue} V → ${v.Ua} V。用电流探头看电感电流，三块板子如图。③ 号板导通阶段开头的斜率是 ${v.s1} A/µs，末尾陡到 ${v.s2} A/µs。求 ③ 号板电感在开头和末尾的实际电感量，并判断问题。`,
      fig: (el, v) => {
        const D = v.Ua / v.Ue;
        const sat = x => { const p = x % 1; if (p < D) { const q = p / D; return q < 0.6 ? 0.55 + 0.25 * q / 0.6 : 0.8 + 0.25 * (q - 0.6) / 0.4 + 0.5 * Math.pow((q - 0.6) / 0.4, 2); } return 1.55 - (1.55 - 0.55) * Math.min(1, (p - D) / (1 - D)) ** 0.7; };
        const dcm = x => { const p = x % 1; return p < D * 0.6 ? p / (D * 0.6) : p < D * 1.2 ? 1 - (p - D * 0.6) / (D * 0.6) : 0; };
        return Dfig.wave(el, {
          x: [0, 3], xt: [0, 1, 2, 3], xl: 't / T', ph: 66, cur: { per: 6, at: -1 },
          panels: [
            { yr: [0, 1.7], yt: [0], lg: [['① i_L', 'mut']], tr: [{ f: tri(0.7, 1.2, D), c: 'mut' }] },
            { yr: [0, 1.7], yt: [0], lg: [['② i_L', 'blue']], tr: [{ f: dcm, c: 'blue', n: 1500 }] },
            { yr: [0, 1.7], yt: [0], lg: [['③ i_L', 'red']], tr: [{ f: sat, c: 'red', n: 1500 }], tx: [{ x: D * 0.5, y: 0.3, t: $t`斜率 ${v.s1} A/µs`, c: 'red', at: 0 }, { x: D, y: 1.6, t: $t`斜率 ${v.s2} A/µs`, c: 'red', al: 'left', dx: 6, at: 0 }] }
          ]
        });
      },
      ask: [{ l: 'L_{开头} =', a: v => v.L1, u: 'µH' }, { l: 'L_{末尾} =', a: v => v.L2, u: 'µH' },
        { q: '② 号板电流到零后停一段，说明：', o: ['二极管烧坏了', '负载太轻，进入断续导通，一般是正常现象', '电感饱和'], a: 1, why: ['二极管开路时电感电流没有续流路，会看到开关节点尖峰和器件发热。', '轻载时电流会掉到零并停住，开关节点上还会有寄生振荡。', '饱和表现为斜率变陡。'] },
        { q: '③ 号板应该怎么办？', o: ['换饱和电流更大的电感（或降低峰值电流）', '把开关频率调低', '把输出电容加大'], a: 0, why: ['电流峰值超过了磁芯能承受的值，电感量塌掉。', '频率越低纹波越大、峰值越高，更糟。', '电容管不了电感的磁饱和。'] }
      ],
      hint: ['u_L = L·di/dt。', '导通时电感两端电压是 U_e − U_a。'],
      sol: [
        ['从斜率求电感', v => $t`导通时 u_L = U_e − U_a = ${v.Ue - v.Ua} V，斜率 = u_L / L：<span class="f">L_{开头} = ${v.Ue - v.Ua} V / ${v.s1} A/µs = ${f(v.L1, 1)} µH</span><span class="f">L_{末尾} = ${v.Ue - v.Ua} V / ${v.s2} A/µs = ${f(v.L2, 2)} µH</span>`],
        ['③ 号：磁芯饱和', v => $t`电感量掉到原来的 ${f(v.L2 / v.L1 * 100, 0)} %，电流越到后面越陡。峰值会猛增，开关管发热甚至击穿。`],
        ['② 号：断续', '轻载时正常。如果本来满载却出现断续，要查电感值是否偏小或开关驱动异常。'],
        ['现场怎么查', '电流探头看斜率最直接；没有探头时可以串小电阻看电压。高温时磁芯饱和电流下降，故障常在热机后出现。']
      ],
      chk: '同样电压下斜率和电感量成反比：斜率大几倍，电感量就小几倍。',
      way: '波形读三样：有没有停在零（断续）、斜率是否恒定（饱和）、峰值有多高（器件应力）。',
      trap: '看到断续就当故障；或者看到斜率变陡以为是开关频率的问题。'
    },
    {
      id: 'regen', lv: 3, kp: ['四象限 H 桥', '伏秒平衡和降压'], t: '用 H 桥给电机加速和刹车，刹车能量去哪里',
      vars: { Ud: [48, 60, 96], E: [30, 40, 60], R: [0.4, 0.5, 0.6], I: [10, 8, 15], C: [2, 1.5, 1], tb: [0.2, 0.2, 0.1] },
      calc: v => { const Ua = v.E + v.R * v.I, Ub = v.E - v.R * v.I, W = Ub * v.I * v.tb; return { D1: (1 + Ua / v.Ud) / 2, D2: (1 + Ub / v.Ud) / 2, Pb: Ub * v.I, W, U2: Math.sqrt(v.Ud * v.Ud + 2 * W / (v.C / 1000)) }; },
      stem: v => $t`H 桥（双极性 PWM）母线 ${v.Ud} V，电机正转时反电动势 ${v.E} V，电枢电阻 ${v.R} Ω。需要 +${v.I} A 驱动和 −${v.I} A 制动。分别求占空比。制动持续 ${v.tb} s（转速近似不变），回到母线的功率多大？如果母线只有 ${v.C} mF 电容、电源不能吸收能量，母线电压会升到多少？`,
      fig: (el, v) => Dfig.both(el, e => Dfig.xy(e, {
        xr: [-v.I * 1.7, v.I * 1.7], yr: [-v.Ud * 1.15, v.Ud * 1.15], xl: 'I_a / A', yl: 'U_a / V', h: 200, lg: [['驱动点', 'blue'], ['制动点', 'red']],
        tx: [{ x: v.I * 0.9, y: v.Ud * 0.95, t: 'I：正转驱动' }, { x: -v.I * 0.9, y: v.Ud * 0.95, t: $t('II：正转制动', '图') }, { x: -v.I * 0.9, y: -v.Ud * 0.95, t: 'III：反转驱动' }, { x: v.I * 0.9, y: -v.Ud * 0.95, t: $t('IV：反转制动', '图') }],
        hl: [{ y: v.E, c: 'mut', at: 0 }],
        pt: [{ x: v.I, y: v.E + v.R * v.I, c: 'blue', at: 0, l: '驱动', dy: -12 }, { x: -v.I, y: v.E - v.R * v.I, c: 'red', at: 1, l: '制动', al: 'right', dx: -8 }],
        ar: [{ x0: v.I * 0.8, y0: v.E + v.R * v.I, x1: -v.I * 0.8, y1: v.E - v.R * v.I, c: 'gold', at: 1 }]
      }), e => Dfig.xy(e, {
        xr: [0, v.tb * 1000 * 1.1], yr: [0, v.U2 * 1.2], xl: '制动时间 / ms', yl: '母线电压 / V', h: 130, lg: [['电源不吸收能量时', 'red', null, 3]],
        hl: [{ y: v.Ud, c: 'mut' }], tr: [{ f: x => Math.sqrt(v.Ud * v.Ud + 2 * v.Pb * (x / 1000) / (v.C / 1000)), c: 'red', at: 3, to: v.tb * 1000, from: 0 }],
        pt: [{ x: v.tb * 1000, y: v.U2, c: 'red', l: f(v.U2, 0) + ' V', at: 3, al: 'right', dx: -6 }]
      })),
      ask: [{ l: 'D_{驱动} =', a: v => v.D1, u: '' }, { l: 'D_{制动} =', a: v => v.D2, u: '' }, { l: $t('回到母线功率') + ' =', a: v => v.Pb, u: 'W' }, { l: 'U_{母线} =', a: v => v.U2, u: 'V' },
        { q: '实际系统里应当加什么？', o: ['制动斩波电路加电阻（或能回收能量的电源/电池）', '更大的保险丝', '什么都不用，电容足够'], a: 0, why: ['把多余能量消耗掉或存回去，母线电压就不会失控。', '保险丝解决不了过电压。', '由计算可见电压会远超器件耐压。'] }
      ],
      hint: ['电枢回路：U_a = E + R·I（I 带符号）。', 'U_a = (2D − 1)·U_d。', '能量 ½C(U₂² − U₁²)。'],
      sol: [
        ['驱动', v => $t`<span class="f">U_a = E + R·I = ${v.E} + ${v.R} × ${v.I} = ${f(v.E + v.R * v.I, 1)} V → D = (1 + U_a/U_d) / 2 = ${f(v.D1, 3)}</span>`],
        ['制动：只要把 U_a 调低到比 E 小', v => $t`<span class="f">U_a = E − R·I = ${f(v.E - v.R * v.I, 1)} V → D = ${f(v.D2, 3)}</span>占空比只小了一点，电流就反向：R 小，电流对电压很敏感，所以要电流闭环。`],
        ['回馈功率', v => $t`<span class="f">P = U_a·I = ${f(v.E - v.R * v.I, 1)} × ${v.I} = ${f(v.Pb, 0)} W</span>机械功率 E·I = ${v.E * v.I} W，电阻吃掉 ${f(v.R * v.I * v.I, 0)} W，其余回母线。`],
        ['母线电压', v => $t`<span class="f">W = P·t = ${f(v.W, 0)} J = ½·C·(U_2² − U_d²) → U_2 = √(U_d² + 2W/C) = ${f(v.U2, 0)} V</span>远超过 ${v.Ud} V，开关管和电容会击穿。`],
        ['对策', '母线上加制动斩波（电压超过阈值就接通电阻），或用可回馈的电源、电池。变频器里同样需要。']
      ],
      chk: '回馈功率总小于机械功率，差值就是铜耗；回馈能量越多，母线电容越小，电压越高。',
      way: '四象限题：先画 U_a–I_a 坐标，定象限，再用 U_a = E + R·I 求 D，最后算功率方向和能量去向。',
      trap: '忘记制动能量要有去处，只考虑开关和电机。'
    }
  ]);
})();
