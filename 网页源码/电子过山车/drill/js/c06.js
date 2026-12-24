/* 第 6 章 三种组态 */
(function () {
  const f = U.f, C = U.C, k = x => x * 1e3, par = (a, b) => a * b / (a + b), kt = x => +(+x).toPrecision(3) + ' kΩ';

  Course.chapter({
    id: 'ch6', n: 6, t: '三种组态', de: 'Grundschaltungen', s: '共射、共集（射极跟随器）、共基的特点和选用',
    h: '同一只管子，三种接法',
    lede: ['组态题先认公共端，再套对应的 A_u、R_i、R_o。三套公式不用死记：它们都从同一个微变模型来，差别只在信号从哪进、从哪出。', '同一只阀门，换个口进水、换个口出水，脾气就完全不同：有的专门放大，有的专门带负载，有的专门跑得快。'],
    learn: '../index.html#ch6',
    kp: ['组态判断', '信号源和负载的分压', '共射的两块短板', '射极跟随器的增益和输入电阻', '射极跟随器的输出电阻和摆幅', '共基电路', '三种组态比较和选型'],
    sum: '共射放大电压（反相），共集做缓冲（R_i 大、R_o 小），共基跑高频（R_i 小、同相）。',
    sumS: '没力气的源用共集打头，重负载用共集收尾，要电压增益用共射。',
    cheat: [
      ['判断：交流接地、既不进也不出的那个极是公共端', ''],
      ['u_o/u_s = R_i/(R_s+R_i) · A_{uo} · R_L/(R_o+R_L)', '任何放大级都能这样看'],
      ['共射：A_u = −β·R_L′/r_{be}，R_i = R_B ∥ r_{be}，R_o ≈ R_c', '德文 Emitterschaltung'],
      ['共集：A_u = (1+β)R_L′ / [r_{be} + (1+β)R_L′] ≈ 1', '德文 Kollektorschaltung（Emitterfolger）'],
      ['共集：R_i = R_B ∥ [r_{be} + (1+β)R_L′]，R_o = R_e ∥ (r_{be} + R_s′)/(1+β)', 'R_s′ = R_s ∥ R_B'],
      ['共基：A_u = +β·R_L′/r_{be}，R_i = R_e ∥ r_{be}/(1+β)，R_o ≈ R_c', '德文 Basisschaltung'],
      ['射极跟随器负半周不削波：U_{om} ≤ I_E·(R_e ∥ R_L)', '']
    ]
  });

  /* ---------- 图 ---------- */
  /* 三种组态的交流通路。o: { cfg: 'ce' | 'cc' | 'cb', plain: 不标元件名 } */
  const confSch = (el, o) => {
    const c = o.cfg, us = at => ({ id: 'us', k: 'AC', at, l: 'u_i', v: 0, side: -1 }), R = (id, at, l, side) => ({ id, k: 'R', at, l: o.plain ? (id === 'RB' || (id === 'RE' && c === 'cb') ? 'R_1' : 'R_2') : l, v: 1000, side }), O = at => ({ id: 'O', k: 'O', at, u: 'u_o', side: -1 }), T = at => ({ id: 'T', k: 'NPN', at, l: 'T', beta: 100 });
    let parts, wires, gnd;
    if (c === 'ce') { parts = [us([3, 6, 3, 12]), R('RB', [7, 6, 7, 12], 'R_B'), T([10, 6]), R('RC', [16, 4, 16, 12], 'R_c'), O([21, 4, 21, 12])]; wires = [[[3, 6], [10, 6]], [[12, 8], [12, 12]], [[12, 4], [21, 4]], [[3, 12], [21, 12]]]; gnd = [[9, 12]]; }
    else if (c === 'cc') { parts = [us([3, 6, 3, 12]), R('RB', [7, 6, 7, 12], 'R_B'), T([10, 6]), R('RE', [16, 8, 16, 12], 'R_e'), O([21, 8, 21, 12])]; wires = [[[3, 6], [10, 6]], [[12, 4], [15, 4]], [[12, 8], [21, 8]], [[3, 12], [21, 12]]]; gnd = [[9, 12], [15, 4]]; }
    else { parts = [us([3, 8, 3, 13]), R('RE', [8, 8, 8, 13], 'R_e'), T([10, 6]), R('RC', [16, 4, 16, 13], 'R_c'), O([21, 4, 21, 13])]; wires = [[[3, 8], [12, 8]], [[10, 6], [7, 6]], [[12, 4], [21, 4]], [[3, 13], [21, 13]]]; gnd = [[12, 13], [7, 6]]; }
    return Sch(el, { w: 23.5, h: c === 'cb' ? 14.5 : 13.5, min: 11.5, color: false, dots: false, gnd, wires, parts, notes: o.title ? [{ at: [12, 1.4], t: o.title, an: 'middle', cls: 'b' }] : [] });
  };

  /* 射极跟随器完整电路 */
  const efSch = (el, v, rs) => {
    const parts = [{ id: 'us', k: 'AC', at: [3, 7, 3, 14], l: 'u_s', v: 0, side: -1 }, { id: 'C1', k: 'C', at: [8.5, 7, 10.5, 7], l: 'C_1', v: 1e-5 },
      { id: 'RB', k: 'R', at: [12, 2, 12, 7], l: 'R_B', txt: kt(v.RB), v: k(v.RB), side: -1 }, { id: 'T', k: 'NPN', at: [13, 7], l: '', beta: v.be },
      { id: 'RE', k: 'R', at: [15, 9, 15, 14], l: 'R_e', txt: kt(v.RE), v: k(v.RE), side: -1 }, { id: 'C2', k: 'C', at: [16.5, 9, 19, 9], l: 'C_2', v: 1e-5 },
      { id: 'RL', k: 'R', at: [20, 9, 20, 14], l: 'R_L', txt: kt(v.RL), v: k(v.RL), side: -1 }, { id: 'V', k: 'V', at: [23, 2, 23, 14], l: 'V_{CC}', txt: v.Vcc + ' V', v: v.Vcc }];
    const wires = [[[12, 2], [23, 2]], [[15, 5], [15, 2]], [[10.5, 7], [13, 7]], [[15, 9], [16.5, 9]], [[19, 9], [20, 9]], [[3, 14], [23, 14]]];
    if (rs) parts.push({ id: 'Rs', k: 'R', at: [4, 7, 8, 7], l: 'R_s', txt: kt(v.Rs), v: k(v.Rs) }), wires.push([[3, 7], [4, 7]], [[8, 7], [8.5, 7]]); else wires.push([[3, 7], [8.5, 7]]);
    return Sch(el, { w: 26, h: 15.5, min: 11, vmax: v.Vcc, gnd: [[9, 14]], wires, parts, notes: [{ id: 'ue', at: [14.4, 9.3], t: '', an: 'end', cls: 'b' }] });
  };

  const identFig = (el, v) => Fig.views(el, () => 0, (key, box) => {
    const S = confSch(box, { cfg: ['ce', 'cc', 'cb'][v.cfg], plain: true });
    return { step: i => S.light([['us'], ['O'], ['T'], ['T']][i] || []) };
  });

  const efFig = (el, v) => {
    const S = efSch(el, v, false); S.solve();
    return { step: i => { if (i >= 0) S.note('ue', 'U_E = ' + f(v.UE, 2) + ' V'); S.light([['RB', 'RE'], ['T'], ['RE', 'RL'], ['RB', 'T']][i] || []); }, tick: dt => S.tick(dt) };
  };
  const roFig = (el, v) => {
    const S = efSch(el, v, true); S.solve();
    return { step: i => S.light([['Rs', 'RB'], ['T'], ['RE'], ['RL']][i] || []), tick: dt => S.tick(dt) };
  };

  /* 分压的两道关：长度代表电压 */
  const dividerBars = (el, v) => Fig.draw(el, 150, (x, w, h, i) => {
    const rows = [['u_s', 1, C.ink], ['u_i', v.k1, C.blue], ['u_o', v.k1 * Math.abs(v.A), C.red]], W = w - 136, max = Math.max(1, v.k1 * Math.abs(v.A));
    rows.forEach(([n, q, col], j) => {
      const y = 14 + j * 42, show = i >= [0, 0, 2][j];
      U.text(x, n, 8, y + 10, col, 'left', 14, 800);
      if (show) { const L = Math.max(3, q / max * W); x.save(); x.fillStyle = col; x.fillRect(38, y, L, 20); x.restore(); U.text(x, f(q, 2) + ' × u_s', 44 + L, y + 10, col, 'left', 12, 700); }
      else U.text(x, '?', 44, y + 10, col, 'left', 14, 800);
    });
  });
  const divFig = (el, v) => Fig.stack(el, [
    d => { const S = Fig.box(d, { Us: 10, Rs: v.Rs, Ri: v.Ri, Uoo: 0, Ro: v.Ro, RL: v.RL }); return { step: i => S.light([['Rs', 'Ri'], ['E', 'Ro'], ['Ro', 'RL']][i] || []) }; },
    d => dividerBars(d, v)
  ]);

  const cbFig = (el, v) => Fig.stack(el, [
    d => { const S = confSch(d, { cfg: 'cb' }); return { step: i => S.light([['RE'], ['RC', 'O'], ['RE', 'us'], ['T']][i] || []) }; },
    d => Fig.draw(d, 92, (x, w, h, i) => {
      const W = w - 20, a = v.Ri / (v.Rs + v.Ri);
      U.text(x, '信号源电压怎样分', 10, 12, C.ink, 'left', 13, 700);
      x.save(); x.fillStyle = C.mut; x.globalAlpha = 0.35; x.fillRect(10, 30, W * (1 - a), 24); x.restore(); x.save(); x.fillStyle = C.blue; x.fillRect(10 + W * (1 - a), 30, W * a, 24); x.restore();
      if (i >= 2) { U.text(x, 'R_s = ' + v.Rs + ' Ω', 12, 70, C.mut, 'left', 12.5, 700); U.text(x, 'R_i = ' + f(v.Ri, 1) + ' Ω', w - 10, 70, C.blue, 'right', 12.5, 700); }
    })
  ]);

  const threeFig = (el, v) => Fig.views(el, i => ['ce', 'ce', 'cc', 'cb', 'ce'][i + 1] || 'ce', (key, box) => {
    const S = confSch(box, { cfg: key, title: { ce: $t('共射'), cc: $t('共集'), cb: $t('共基') }[key] });
    return { step: i => S.light([['RC', 'O'], ['RE', 'O'], ['RE', 'us'], ['us', 'O']][i] || []) };
  });

  const swingFig = (el, v) => Fig.plot(el, {
    h: 250, xr: [0, 2], yr: [-v.Um * 1.35, v.Um * 1.6], xlabel: 't / T', ylabel: 'u_o / V', xticks: [0, 0.5, 1, 1.5, 2], axes0: true,
    draw(x, F, i) {
      const want = t => v.Um * Math.sin(2 * Math.PI * t), got = t => Math.max(-v.lim, want(t));
      F.clip(); U.path(x, F, Fig.pts(0, 2, want, 300), C.mut, 1.6, [5, 4]); U.path(x, F, Fig.pts(0, 2, got, 400), C.red, 2.8); if (i >= 2) U.path(x, F, Fig.pts(0, 2, want, 300), C.blue, 2.2); F.unclip();
      if (i >= 0) { U.hline(x, F, -v.lim, C.gold, [4, 3]); Fig.tag(x, $t`削波线 −${f(v.lim, 2)} V`, F.X(1.02), F.Y(-v.lim) - 11, C.ink, 'left'); }
      Fig.tag(x, '想要的输出', F.X(0.55), F.Y(v.Um * 1.3), C.mut, 'left', 11.5);
      if (i >= 2) Fig.tag(x, $t`I_E 加大到 ${f(v.Ineed, 0)} mA 后`, F.X(1.02), F.Y(v.Um * 1.3), C.blue, 'left', 11.5);
    }
  });

  const labFig = (el, v) => Fig.stack(el, [
    d => { const S = Fig.box(d, { Us: v.us, Rs: v.R, Ri: 1, Uoo: 0, Ro: 1, RL: v.RL }); return { step: i => S.light([['Rs', 'Ri'], ['E', 'Ro', 'RL'], [], []][i] || []) }; },
    d => Fig.draw(d, 120, (x, w, h, i) => {
      const W = Math.min(w - 16, 320), x0 = (w - W) / 2, rows = [[$t('输入端'), 'u_s = ' + v.us + ' mV', 'u_i = ' + v.ui + ' mV'], [$t('输出端'), $t`空载 ${v.uoo} mV`, $t`带载 ${v.uol} mV`]];
      rows.forEach(([a, b, c], j) => { const y = 20 + j * 28; U.text(x, a, x0, y, C.mut, 'left', 12.5, 700); U.text(x, b, x0 + W * 0.45, y, C.ink, 'center', 12.5); U.text(x, c, x0 + W * 0.82, y, C.ink, 'center', 12.5); });
      if (i >= 0) U.text(x, 'R_i = ' + (v.Ri < 1 ? f(v.Ri * 1000, 0) + ' Ω' : f(v.Ri, 1) + ' kΩ'), x0, 84, C.blue, 'left', 13, 800);
      if (i >= 1) U.text(x, 'R_o = ' + (v.Ro < 1 ? f(v.Ro * 1000, 0) + ' Ω' : f(v.Ro, 1) + ' kΩ'), x0 + W * 0.52, 84, C.red, 'left', 13, 800);
      if (i >= 2) U.text(x, 'A_u = ' + f(v.A, v.A < 2 ? 2 : 0), x0, 108, C.ink, 'left', 13, 800);
    })
  ]);

  const selFig = (el) => Fig.draw(el, 200, (x, w, h, i) => {
    const rows = [['', 'CE', 'CC', 'CB'], ['A_u', '大，反相', '≈ 1，同相', '大，同相'], ['电流增益', 'β', '1+β', '≈ 1'], ['R_i', '中', '大', '小'], ['R_o', '较大', '小', '较大'], ['高频', '差', '好', '最好']], c0 = 72, cw = (w - c0 - 8) / 3;
    rows.forEach((r, m) => { const y = 18 + m * 32; r.forEach((t, j) => U.text(x, t, j === 0 ? 8 : c0 + cw * (j - 1) + cw / 2, y, m === 0 ? C.blue : C.ink, j === 0 ? 'left' : 'center', m === 0 ? 14 : 12.5, m === 0 || j === 0 ? 800 : 500)); x.save(); x.strokeStyle = C.line; x.beginPath(); x.moveTo(4, y + 16); x.lineTo(w - 4, y + 16); x.stroke(); x.restore(); });
  });

  /* ---------- 题 ---------- */
  const O3 = ['共射', '共集', '共基'];
  Drill.add('ch6', [
    {
      id: 'ident', lv: 1, kp: ['组态判断'], t: '看交流通路认组态',
      vars: { cfg: [1, 2, 0] },
      stem: '图是某放大级的交流通路。它是哪一种组态？输出和输入的相位关系怎样？',
      fig: identFig,
      ask: [{ q: '组态', o: O3, a: v => v.cfg, why: ['看哪个极直接接地。', '看哪个极直接接地。', '看哪个极直接接地。'] }, { q: '相位', o: ['反相', '同相'], a: v => v.cfg === 0 ? 0 : 1, why: ['只有共射是反相的。', '只有一种组态是反相的，想想是哪一种。'] }],
      hint: ['先找信号从哪个极进、哪个极出。', '剩下的那个极就是公共端。'],
      sol: [
        ['找输入极', v => [$t('信号接在基极。'), $t('信号接在基极。'), $t('信号接在发射极。')][v.cfg]],
        ['找输出极', v => [$t('输出从集电极取。'), $t('输出从发射极取。'), $t('输出从集电极取。')][v.cfg]],
        ['剩下的就是公共端', v => [$t('发射极接地：共射。'), $t('集电极接地：共集，也叫射极跟随器。'), $t('基极接地：共基。')][v.cfg]],
        ['相位', v => v.cfg === 0 ? $t('基极电压升高 → 集电极电流增大 → 集电极电压下降：反相。') : v.cfg === 1 ? $t('发射极电压跟着基极走：同相。') : $t('发射极电压升高 → u_{BE} 减小 → 电流减小 → 集电极电压升高：同相。')]
      ],
      chk: '共射是唯一反相的组态。',
      way: '进、出、公共三个角色，一极一个。画交流通路时电容和电源都当短路。',
      trap: '按"哪个极画在下面"或"哪个极接了电阻到地"来判断。'
    },
    {
      id: 'follow', lv: 1, kp: ['射极跟随器的增益和输入电阻'], t: '射极跟随器的工作点和放大',
      vars: { Vcc: [12, 15, 9], RB: [270, 330, 200], RE: [3.6, 4.7, 2.7], RL: [2, 4.7, 1], be: [80, 100, 120] },
      calc: v => { const IB = (v.Vcc - 0.7) / (v.RB + (1 + v.be) * v.RE) * 1000, IE = (1 + v.be) * IB / 1000, rbe = 0.2 + (1 + v.be) * 0.026 / IE, RLp = par(v.RE, v.RL), R = rbe + (1 + v.be) * RLp; return { IB, IE, UE: IE * v.RE, rbe, RLp, Au: (1 + v.be) * RLp / R, Ri: par(v.RB, R), R }; },
      stem: v => $t`V_{CC} = ${v.Vcc} V，R_B = ${v.RB} kΩ，R_e = ${v.RE} kΩ，R_L = ${v.RL} kΩ，β = ${v.be}，r_{bb′} = 200 Ω。求 I_E、A_u 和 R_i。`,
      fig: efFig,
      ask: [{ l: 'I_E =', a: v => v.IE, u: 'mA' }, { l: 'A_u =', a: v => v.Au, u: '', tol: 0.005 }, { l: 'R_i =', a: v => v.Ri, u: 'kΩ' }],
      hint: ['基极回路里发射极电阻要乘 (1+β)。', '交流时 R_e 和 R_L 并联。'],
      sol: [
        ['静态', v => $t`<span class="f">I_B = (V_{CC} − 0.7) / [R_B + (1+β)R_e] = ${f(v.IB, 1)} µA，I_E = (1+β)I_B = ${f(v.IE, 2)} mA</span>`],
        ['r_be', v => $t`<span class="f">r_{be} = 200 + ${1 + v.be} × 26 / ${f(v.IE, 2)} = ${f(v.rbe, 2)} kΩ</span>`],
        ['电压增益', v => $t`<span class="f">R_L′ = R_e ∥ R_L = ${f(v.RLp, 2)} kΩ，A_u = (1+β)R_L′ / [r_{be} + (1+β)R_L′] = ${f(v.Au, 3)}</span>略小于 1，同相。`],
        ['输入电阻', v => $t`<span class="f">R_i = R_B ∥ [r_{be} + (1+β)R_L′] = ${v.RB} ∥ ${f(v.R, 1)} = ${f(v.Ri, 1)} kΩ</span>比同样的共射大几十倍；限制它的主要是偏置电阻。`]
      ],
      chk: v => $t`A_u 应该非常接近 1：这里 r_{be} 只有 (1+β)R_L′ 的 ${f(v.rbe / v.R * 100, 1)} % 左右。`,
      way: '共集：先直流（发射极电阻 ×(1+β) 进基极回路），再交流（R_L′ 同样 ×(1+β)）。',
      trap: '以为增益约 1 就是"没用的电路"。'
    },
    {
      id: 'divide', lv: 1, kp: ['信号源和负载的分压', '共射的两块短板'], t: '接上信号源和负载，增益剩多少',
      vars: { Rs: [10, 5, 20], Ri: [1.5, 2, 1.2], A: [-150, -120, -200], Ro: [3, 4, 2.7], RL: [1, 2, 0.6] },
      calc: v => { const k1 = v.Ri / (v.Rs + v.Ri), k2 = v.RL / (v.Ro + v.RL); return { k1, k2, Aus: k1 * v.A * k2 }; },
      stem: v => $t`一级共射放大电路：R_i = ${v.Ri} kΩ，R_o = ${v.Ro} kΩ，空载电压增益 ${v.A}。信号源内阻 ${v.Rs} kΩ，负载 ${v.RL} kΩ。求 u_i/u_s 和总增益 u_o/u_s。`,
      fig: divFig,
      ask: [{ l: 'u_i / u_s =', a: v => v.k1, u: '' }, { l: 'u_o / u_s =', a: v => v.Aus, u: '' },
        { q: '要改善这两处损失，最有效的办法', o: ['前面和后面各加一级射极跟随器', '换一只 β 大三倍的管子', '把 R_c 再加大'], a: 0, why: ['', 'β 大了 r_{be} 跟着大一些，但两处分压还在。', 'R_c 加大会让 R_o 更大，负载端损失更多。'] }],
      hint: ['两处分压：输入端一次，输出端一次。'],
      sol: [
        ['输入端分压', v => $t`<span class="f">u_i/u_s = R_i / (R_s + R_i) = ${v.Ri} / ${f(v.Rs + v.Ri, 1)} = ${f(v.k1, 3)}</span>信号大部分掉在内阻上了。`],
        ['输出端分压', v => $t`<span class="f">R_L / (R_o + R_L) = ${v.RL} / ${f(v.Ro + v.RL, 1)} = ${f(v.k2, 3)}</span>`],
        ['连乘', v => $t`<span class="f">u_o/u_s = ${f(v.k1, 3)} × (${v.A}) × ${f(v.k2, 3)} = ${f(v.Aus, 1)}</span>标称一百多倍的放大器，实际只剩这么点。`],
        ['对症下药', '射极跟随器输入电阻大、输出电阻小，放在前面几乎不分掉信号源电压，放在后面能带重负载。']
      ],
      chk: v => $t`如果 R_s = 0、R_L 开路，结果应回到 ${v.A}。`,
      way: '任何放大级都可以看成"输入电阻 + 受控源 + 输出电阻"，算总增益就是三个数相乘。',
      trap: '直接用空载增益当实际增益。'
    },
    {
      id: 'ro', lv: 2, kp: ['射极跟随器的输出电阻和摆幅', '信号源和负载的分压'], t: '射极跟随器的输出电阻',
      vars: { Vcc: [12, 15, 9], RB: [270, 330, 200], RE: [3.6, 4.7, 2.7], RL: [2, 4.7, 1], be: [80, 100, 120], rbe: [1.5, 1.66, 1.85], Rs: [2, 10, 5] },
      calc: v => { const Rsp = par(v.Rs, v.RB), r = (v.rbe + Rsp) * 1000 / (1 + v.be); return { Rsp, r, Ro: par(r, v.RE * 1000) }; },
      stem: v => $t`射极跟随器：R_B = ${v.RB} kΩ，R_e = ${v.RE} kΩ，β = ${v.be}，r_{be} = ${v.rbe} kΩ，信号源内阻 R_s = ${v.Rs} kΩ。求输出电阻 R_o。`,
      fig: roFig,
      ask: [{ l: 'R_o =', a: v => v.Ro, u: 'Ω' },
        { q: '信号源内阻变大时，R_o 会', o: ['变大', '变小', '不变'], a: 0, why: ['', 'R_s′ 在分子上。', '跟随器的 R_o 和前级有关，这一点和共射不同。'] },
        { q: '共射电路的 R_o ≈ R_c 是几千欧，跟随器只有几十欧，根本原因', o: ['从发射极看回去，基极侧的电阻被除以 (1+β)', 'R_e 比 R_c 小', '跟随器没有电压增益'], a: 0, why: ['', 'R_e 并不小，决定结果的是折算过来的那一路。', '增益小不是原因。'] }],
      hint: ['从输出端往回看，信号源置零但内阻保留。', '基极侧总电阻折算到发射极要除以 (1+β)。'],
      sol: [
        ['信号源置零，保留内阻', v => $t`基极对地：R_s 和 R_B 并联 <span class="f">R_s′ = ${v.Rs} ∥ ${v.RB} = ${f(v.Rsp, 2)} kΩ</span>`],
        ['折算到发射极', v => $t`<span class="f">(r_{be} + R_s′) / (1+β) = (${v.rbe} + ${f(v.Rsp, 2)}) kΩ / ${1 + v.be} = ${f(v.r, 1)} Ω</span>`],
        ['再和 R_e 并联', v => $t`<span class="f">R_o = R_e ∥ ${f(v.r, 1)} Ω = ${f(v.Ro, 1)} Ω</span>R_e 几千欧，几乎不起作用。`],
        ['意义', '几十欧的输出电阻，接几百欧的负载也几乎不掉电压。但注意：小信号的输出电阻小，不代表能给出任意大的电流。']
      ],
      chk: v => $t`R_o 一定小于 ${f(v.r, 1)} Ω（并联只会变小）。`,
      way: '求输出电阻三步：源置零 → 从输出端看进去 → 把另一侧电阻按电流倍数折算。',
      trap: '漏掉信号源内阻，或者折算时乘了 (1+β)。'
    },
    {
      id: 'cb', lv: 2, kp: ['共基电路', '信号源和负载的分压'], t: '共基放大级',
      vars: { IE: [1.2, 2, 0.8], be: [100, 100, 120], RC: [4.7, 3, 5.6], RL: [10, 10, 10], RE: [2.2, 1.5, 3.3], Rs: [50, 50, 75] },
      calc: v => { const rbe = 0.1 + (1 + v.be) * 0.026 / v.IE, RLp = par(v.RC, v.RL), Ri = par(rbe * 1000 / (1 + v.be), v.RE * 1000), A = v.be * RLp / rbe; return { rbe, RLp, Ri, A, Aus: A * Ri / (v.Rs + Ri) }; },
      stem: v => $t`共基电路：I_E = ${v.IE} mA，β = ${v.be}，r_{bb′} = 100 Ω，R_e = ${v.RE} kΩ，R_c = ${v.RC} kΩ，R_L = ${v.RL} kΩ，信号源内阻 ${v.Rs} Ω。求 R_i、A_u 和 u_o/u_s。`,
      fig: cbFig,
      ask: [{ l: 'R_i =', a: v => v.Ri, u: 'Ω' }, { l: 'A_u =', a: v => v.A, u: '' }, { l: 'u_o / u_s =', a: v => v.Aus, u: '' },
        { q: '共基常和共射串成"共射–共基"（cascode），主要图的是', o: ['消除共射级的密勒效应，带宽更宽', '提高输入电阻', '节省一只管子'], a: 0, why: ['', '输入级仍是共射，输入电阻没变。', '反而多用了一只。'] }],
      hint: ['从发射极看进去是 r_{be}/(1+β)。', '增益大小和共射一样，只是不反相。'],
      sol: [
        ['r_be', v => $t`<span class="f">r_{be} = 100 + ${1 + v.be} × 26 / ${v.IE} = ${f(v.rbe, 2)} kΩ</span>`],
        ['增益', v => $t`<span class="f">R_L′ = ${v.RC} ∥ ${v.RL} = ${f(v.RLp, 2)} kΩ，A_u = +β·R_L′/r_{be} = ${f(v.A, 0)}</span>`],
        ['输入电阻和源增益', v => $t`<span class="f">R_i = R_e ∥ r_{be}/(1+β) = ${f(v.Ri, 1)} Ω</span><span class="f">u_o/u_s = A_u · R_i/(R_s+R_i) = ${f(v.Aus, 0)}</span>哪怕内阻只有 ${v.Rs} Ω，也分掉了大半。`],
        ['适合什么', '电流型信号源（光电二极管）、低内阻的射频信号（50 Ω 天线、同轴线）。它没有密勒效应，高频特性最好。']
      ],
      chk: '电流增益 α 略小于 1：输出电流几乎等于输入电流，电压增益来自阻抗从几十欧变到几千欧。',
      way: '共基 = 电流跟随器 + 大的集电极电阻。',
      trap: '把 R_i 写成 r_{be}，少除了 (1+β)。'
    },
    {
      id: 'three', lv: 2, kp: ['三种组态比较和选型', '射极跟随器的增益和输入电阻', '共基电路', '共射的两块短板'], t: '同一工作点，三种接法比一比',
      vars: { be: [100, 120, 80], rbe: [1.5, 2, 1.2], R: [3, 4.7, 2.4], RE: [2, 2.2, 1.5] },
      calc: v => { const A = v.be * (v.R / 2) / v.rbe, Rcc = v.rbe + (1 + v.be) * par(v.RE, v.R), Rcb = par(v.rbe * 1000 / (1 + v.be), v.RE * 1000); return { Ace: A, Ricc: Rcc, Ricb: Rcb, RLp: v.R / 2 }; },
      stem: v => $t`同一只管子、同一工作点：β = ${v.be}，r_{be} = ${v.rbe} kΩ。共射和共基时 R_c = R_L = ${v.R} kΩ，发射极电阻 R_e = ${v.RE} kΩ；共集时 R_e = ${v.RE} kΩ、R_L = ${v.R} kΩ。忽略偏置电阻，求：共射的 A_u、共集和共基的 R_i。`,
      fig: threeFig,
      ask: [{ l: $t('共射') + ' A_u =', a: v => -v.Ace, u: '' }, { l: $t('共集') + ' R_i =', a: v => v.Ricc, u: 'kΩ' }, { l: $t('共基') + ' R_i =', a: v => v.Ricb, u: 'Ω' },
        { q: '三种组态里既放大电压又放大电流的是', o: O3, a: 0, why: ['', '共集电压增益约 1。', '共基电流增益约 1。'] }],
      hint: ['共射看 r_{be}；共集把 R_L′ 乘 (1+β)；共基把 r_{be} 除 (1+β)。'],
      sol: [
        ['共射', v => $t`<span class="f">A_u = −β·R_L′/r_{be} = −${v.be} × ${f(v.RLp, 2)} / ${v.rbe} = −${f(v.Ace, 0)}</span>R_i ≈ r_{be} = ${v.rbe} kΩ。`],
        ['共集', v => $t`<span class="f">R_i = r_{be} + (1+β)(R_e ∥ R_L) = ${f(v.Ricc, 0)} kΩ</span>`],
        ['共基', v => $t`<span class="f">R_i = R_e ∥ r_{be}/(1+β) = ${f(v.Ricb, 1)} Ω</span>`],
        ['三个数量级', v => $t`同一只管子，输入电阻从十几欧（共基）、几千欧（共射）到上百千欧（共集），跨了近一万倍。选组态首先看信号源内阻。`]
      ],
      chk: v => $t`共集和共基的 R_i 之比约 ${f(v.Ricc * 1000 / v.Ricb, 0)}，接近 (1+β) 的平方量级。`,
      way: '记住一个模型、两条折算规则，三套公式都能现场推出来。',
      trap: '把三种组态的 R_i 都写成 r_{be}。'
    },
    {
      id: 'swing', lv: 3, kp: ['射极跟随器的输出电阻和摆幅'], t: '跟随器带喇叭，下半波怎么被削了',
      vars: { RE: [1, 1.5, 0.68], RL: [100, 220, 150], Um: [2, 2.5, 1.5] },
      calc: v => { const IE = 6 / v.RE, p = par(v.RE * 1000, v.RL), lim = IE * p / 1000, Rn = (6 / v.Um - 1) * v.RL, Ineed = 6 / Rn * 1000; return { IE, p, lim, Rn, Ineed, P: 6 * Ineed / 1000 }; },
      stem: v => $t`射极跟随器：V_{CC} = 12 V，静态 U_E = 6 V，R_e = ${v.RE} kΩ，经大电容接负载 R_L = ${v.RL} Ω。① 输出负半周最大能到几伏？② 要输出幅值 ${v.Um} V 的完整正弦，静态电流至少多大（仍保持 U_E = 6 V，改 R_e）？③ 这时管子静态功耗多少？`,
      fig: swingFig,
      ask: [{ l: $t('最大负向幅值') + ' =', a: v => v.lim, u: 'V' }, { l: 'I_{E,min} =', a: v => v.Ineed, u: 'mA' }, { l: 'P_T =', a: v => v.P * 1000, u: 'mW' },
        { q: '不想白白浪费这么大的静态电流，更好的办法是', o: ['用 NPN、PNP 两只管子推挽输出（互补对称）', '把 R_e 再加大', '换一只 β 更大的管子'], a: 0, why: ['', 'R_e 加大只会让静态电流更小、削得更早。', '限制来自电阻放电，不是 β。'] }],
      hint: ['负半周时管子电流在减小，减到零就是极限。', '管子关断后，只剩电容通过 R_e 和 R_L 放电。'],
      sol: [
        ['负半周靠谁', v => $t`正半周管子可以给出大电流；负半周只能"少给"，最少给到零。这时输出端只剩 R_e 往地拉，极限是 <span class="f">U_{om} = I_E·(R_e ∥ R_L) = ${f(v.IE, 1)} mA × ${f(v.p, 0)} Ω = ${f(v.lim, 2)} V</span>`],
        ['反推所需电流', v => $t`要求 6 V × (R_L)/(R_e + R_L) ≥ U_om，解出 <span class="f">R_e ≤ (6/${v.Um} − 1) × ${v.RL} = ${f(v.Rn, 0)} Ω，I_E = 6 / R_e = ${f(v.Ineed, 0)} mA</span>`],
        ['代价', v => $t`<span class="f">P_T = U_{CE}·I_E = 6 V × ${f(v.Ineed, 0)} mA = ${f(v.P * 1000, 0)} mW</span>没有信号时也一直这么耗着，R_e 上还要再耗一份。`],
        ['推挽', '让一只管子负责往外推、另一只负责往回拉，静态电流可以很小。这就是功率放大电路（第 17 章）的起点。']
      ],
      chk: v => $t`新电流下 I_E·(R_e ∥ R_L) = ${f(v.Ineed * par(v.Rn, v.RL) / 1000, 2)} V，正好等于要求的幅值。`,
      way: '带交流负载的跟随器，两个方向的能力不对称：一定要单独检查"拉"的那个方向。',
      trap: '只看小信号输出电阻很小，就认为能推任何负载。'
    },
    {
      id: 'lab', lv: 3, kp: ['组态判断', '信号源和负载的分压', '三种组态比较和选型'], t: '实验室：从四个读数认出黑盒子里的电路',
      vars: { R: [2, 100, 0.051], us: [20, 200, 10], ui: [8.6, 120, 3], uoo: [1290, 118, 420], uol: [645, 103, 247], RL: [3, 0.1, 4.7], inv: [1, 0, 0], cfg: [0, 1, 2] },
      calc: v => ({ Ri: v.R * v.ui / (v.us - v.ui), Ro: (v.uoo / v.uol - 1) * v.RL, A: v.uoo / v.ui }),
      stem: v => $t`一个放大模块：信号源经串联电阻 ${v.R < 1 ? v.R * 1000 + ' Ω' : v.R + ' kΩ'} 接入。测得 u_s = ${v.us} mV，u_i = ${v.ui} mV；空载 u_o = ${v.uoo} mV，接 ${v.RL < 1 ? v.RL * 1000 + ' Ω' : v.RL + ' kΩ'} 负载后 u_o = ${v.uol} mV。示波器显示输出与输入${v.inv ? $t('反相') : $t('同相')}。求 R_i、R_o、A_u，并判断是哪种组态。`,
      fig: labFig,
      ask: [{ l: 'R_i =', a: v => v.Ri * 1000, u: 'Ω' }, { l: 'R_o =', a: v => v.Ro * 1000, u: 'Ω', tol: 0.04 }, { q: '组态', o: O3, a: v => v.cfg, why: ['看增益大小、相位和两个电阻。', '看增益大小、相位和两个电阻。', '看增益大小、相位和两个电阻。'] }],
      hint: ['串联电阻上的电压是 u_s − u_i，电流就知道了。', '空载和带载两个读数给出输出分压比。'],
      sol: [
        ['输入电阻', v => $t`<span class="f">i = (u_s − u_i)/R，R_i = u_i / i = R·u_i/(u_s − u_i) = ${v.Ri < 1 ? f(v.Ri * 1000, 1) + ' Ω' : f(v.Ri, 2) + ' kΩ'}</span>`],
        ['输出电阻', v => $t`<span class="f">R_o = (u_{oo}/u_{oL} − 1)·R_L = ${v.Ro < 1 ? f(v.Ro * 1000, 1) + ' Ω' : f(v.Ro, 2) + ' kΩ'}</span>`],
        ['增益', v => $t`<span class="f">A_u = u_{oo}/u_i = ${f(v.A, 2)}</span>${v.inv ? $t('反相') : $t('同相')}。`],
        ['对号入座', v => [$t('增益大且反相，输入输出电阻都是千欧级：共射。'), $t('增益约 1、同相，输入电阻上百千欧、输出电阻十几欧：共集。'), $t('增益大但同相，输入电阻只有几十欧：共基。')][v.cfg]]
      ],
      chk: '串联电阻要选得和 R_i 同一数量级，两个电压差别明显，读数误差才小。',
      way: '测 R_i 用串联电阻，测 R_o 用空载和带载两次读数。输出不能失真时测才有效。',
      trap: '直接用万用表电阻档去量放大电路的"输入电阻"。'
    },
    {
      id: 'select', lv: 3, kp: ['三种组态比较和选型', '共射的两块短板'], t: '给四个场合挑组态',
      stem: '分别为下面四个位置选一种最合适的组态。',
      fig: selFig,
      ask: (() => { const w = m => [0, 1, 2].map(j => j === m ? '' : '想想这个位置最缺什么：电压增益、高输入电阻、低输出电阻，还是带宽。'); return [['A：驻极体或压电传感器后面的第一级（内阻很大）', 1], ['B：天线（50 Ω）过来的射频小信号，要放大且带宽尽量宽', 2], ['C：中间级，需要把几十毫伏放大到几伏', 0], ['D：最后一级，要驱动阻值很低的负载', 1]].map(([q, a]) => ({ q, o: O3, a, why: w(a) })); })(),
      hint: ['先问信号源内阻和负载电阻。', '再问要不要电压增益、频率多高。'],
      sol: [
        ['A：源内阻大', '要输入电阻大才不把信号分掉：共集。偏置电阻也要选大。'],
        ['B：高频、低内阻源', '共基没有密勒效应，低输入电阻还正好接近匹配 50 Ω 的传输线。'],
        ['C：要电压增益', '只有共射能又大又稳地给出电压增益（共基也有增益，但输入电阻太小，接在中间会拖垮前级）。'],
        ['D：负载重', '共集输出电阻小：射极跟随器或互补推挽。']
      ],
      chk: '常见的分立放大链就是"共集—共射—共集"：两头做阻抗变换，中间出增益。',
      way: '从两端往中间选：源决定第一级，负载决定最后一级，增益指标决定中间。',
      trap: '每一级都用共射，增益算起来很大，实际在级间分压里损失掉了。'
    }
  ]);
})();
