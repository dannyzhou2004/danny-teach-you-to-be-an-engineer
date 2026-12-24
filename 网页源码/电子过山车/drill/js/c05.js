/* 第 5 章 Q 点稳定 */
(function () {
  const f = U.f, C = U.C, k = x => x * 1e3, par = (a, b) => a * b / (a + b), kt = x => +(+x).toPrecision(3) + ' kΩ';

  Course.chapter({
    id: 'ch5', n: 5, t: 'Q 点稳定', de: 'Arbeitspunktstabilisierung', s: '温度漂移、分压偏置、直流负反馈、旁路电容',
    h: '让工作点自己站稳',
    lede: ['固定偏置把 I_B 定死，I_C 就只能跟着 β 走。分压偏置换了个思路：把 U_B 和 R_e 定死，让 I_E 由电阻说了算。本章的题，一半是算这个 I_E，一半是看它付出了什么代价。', '管子有松有紧、天热天冷，工作点会乱跑。办法是在出口加一根细管：水流一大，它自己就把阀门压回去一点。'],
    learn: '../index.html#ch5',
    kp: ['固定偏置的漂移', '发射极电阻的负反馈', '分压偏置的 Q 点', '设计条件和参数选择', '电阻折算', '旁路电容和交流参数', '不旁路时的增益', '故障判断'],
    sum: '分压钉住 U_B，R_e 上的电压决定 I_E ≈ (U_B − U_{BE}) / R_e，和 β 几乎无关；C_e 让交流绕过 R_e，把增益找回来。',
    sumS: '两根细管把控制口水位钉住，出口细管自动刹车；旁边并一张膜，让晃动绕过刹车。',
    cheat: [
      ['固定偏置：I_C = β·(V_{CC} − U_{BE}) / R_B', 'β 变多少倍，I_C 就变多少倍'],
      ['U_B ≈ V_{CC}·R_{b2} / (R_{b1} + R_{b2})', '条件：分压电流 I_1 ≥ (5 ~ 10)·I_B'],
      ['I_{CQ} ≈ I_{EQ} = (U_B − U_{BE}) / R_e', '条件：U_B 明显大于 U_{BE}'],
      ['U_{CEQ} ≈ V_{CC} − I_{CQ}·(R_c + R_e)', ''],
      ['基极看发射极电阻 × (1 + β)；发射极看基极电阻 ÷ (1 + β)', '国内记 r_{be}，英美记 r_π（r_π 不含 r_{bb′} 的写法里另加 r_x）'],
      ['有 C_e：A_u = −β·R_L′ / r_{be}', 'R_i = R_{b1} ∥ R_{b2} ∥ r_{be}'],
      ['无 C_e：A_u = −β·R_L′ / [r_{be} + (1 + β)·R_e] ≈ −R_L′ / R_e', 'R_i = R_{b1} ∥ R_{b2} ∥ [r_{be} + (1 + β)·R_e]'],
      ['设计经验：U_E ≈ (10 ~ 20 %)·V_{CC}，I_1 ≈ 10·I_B', '']
    ]
  });

  /* ---------- 图 ---------- */
  /* 分压偏置共射电路。o: { R1, R2, RC, RE, RE1?, RL, Vcc, be, ce, open: [断开的元件], tx: { id: 文字 } } 电阻单位 kΩ */
  const dvSch = (el, o) => {
    const tx = (id, s) => o.tx && id in o.tx ? o.tx[id] : s, gone = id => (o.open || []).includes(id);
    const R = (id, at, l, v, side) => gone(id) ? { id, k: 'O', at, l: l + ' 断' } : { id, k: 'R', at, l, txt: tx(id, v == null ? '' : kt(v)), v: k(v || 1), side };
    const y = o.RE1 != null ? 17 : 15, parts = [
      R('R1', [8, 2, 8, 7], 'R_{b1}', o.R1, -1), R('R2', [8, 9, 8, y], 'R_{b2}', o.R2, -1), R('RC', [13, 2, 13, 6], 'R_c', o.RC, -1),
      { id: 'T', k: 'NPN', at: [11, 8], l: '', beta: o.be },
      { id: 'us', k: 'AC', at: [3, 8, 3, y], l: 'u_i', v: 0, side: -1 }, { id: 'C1', k: 'C', at: [4, 8, 7, 8], l: 'C_1', v: 1e-5 }, { id: 'C2', k: 'C', at: [14.5, 6, 17.5, 6], l: 'C_2', v: 1e-5 },
      R('RL', [19, 6, 19, y], 'R_L', o.RL, -1), { id: 'V', k: 'V', at: [24, 2, 24, y], l: 'V_{CC}', txt: o.Vcc + ' V', v: o.Vcc }];
    const wires = [[[8, 2], [24, 2]], [[8, 7], [8, 9]], [[7, 8], [11, 8]], [[3, 8], [4, 8]], [[3, y], [24, y]], [[13, 6], [14.5, 6]], [[17.5, 6], [19, 6]]];
    if (o.RE1 != null) parts.push(R('RE1', [13, 10, 13, 13.5], 'R_{e1}', o.RE1, -1), R('RE', [13, 13.5, 13, 17], 'R_{e2}', o.RE, -1));
    else parts.push(R('RE', [13, 10, 13, 15], 'R_e', o.RE, -1));
    if (o.ce !== false) { const top = o.RE1 != null ? 13.5 : 10; parts.push(gone('CE') ? { id: 'CE', k: 'O', at: [16, top, 16, y], l: 'C_e 断' } : { id: 'CE', k: 'C', at: [16, top, 16, y], l: 'C_e', v: 1e-4 }); wires.push([[13, top], [16, top]]); }
    return Sch(el, { w: 27, h: y + 1.5, min: 10.8, vmax: o.Vcc, gnd: [[11, y]], wires, parts,
      notes: [{ id: 'ub', at: [10.2, 9.3], t: '', an: 'middle', cls: 'b' }, { id: 'uc', at: [14, 7.4], t: '', an: 'start', cls: 'b' }, { id: 'ue', at: [14, 9.2], t: '', an: 'start', cls: 'b' }] });
  };
  const volts = (S, ub, uc, ue) => { S.note('ub', ub); S.note('uc', uc); S.note('ue', ue); };

  /* 交流小信号等效电路；re 是没被旁路的发射极电阻（kΩ，0 = 被 C_e 短路） */
  const acSch = (el, o) => {
    const parts = [{ id: 'ui', k: 'V', at: [3, 3, 3, 12], l: 'u_i', txt: '', v: 1e-3, side: -1 }, { id: 'RB', k: 'R', at: [7, 3, 7, 12], l: 'R_B', txt: kt(o.RB), v: k(o.RB) },
      { id: 'rbe', k: 'R', at: [11.5, 3, 11.5, 8], l: 'r_{be}', txt: kt(o.rbe), v: k(o.rbe), side: -1 }, { id: 'G', k: 'G', at: [17, 3, 17, 8], l: 'βi_b', v: o.be, ctl: 'F', of: 'rbe' },
      { id: 'RC', k: 'R', at: [22, 3, 22, 12], l: 'R_C', txt: kt(o.RC), v: k(o.RC), side: -1 }, { id: 'RL', k: 'R', at: [26, 3, 26, 12], l: 'R_L', txt: kt(o.RL), v: k(o.RL), u: 'u_o' }];
    const wires = [[[3, 3], [11.5, 3]], [[3, 12], [26, 12]], [[17, 3], [26, 3]], [[11.5, 8], [17, 8]]];
    if (o.re) parts.push({ id: 'RE', k: 'R', at: [13.5, 8, 13.5, 12], l: 'R_e', txt: kt(o.re), v: k(o.re) }); else wires.push([[13.5, 8], [13.5, 12]]);
    const S = Sch(el, { w: 29.5, h: 13.5, min: 10, color: false, dots: false, gnd: [[9, 12]], wires, parts });
    S.solve(); return S;
  };

  const driftFig = (el, v) => Fig.plot(el, {
    h: 270, xr: [0, v.Vcc * 1.1], yr: [-v.Vcc / v.RC * 0.12, v.Vcc / v.RC * 1.4], xlabel: 'u_{CE} / V', ylabel: 'i_C / mA',
    draw(x, F, i) {
      const isc = v.Vcc / v.RC, curve = ic => Fig.pts(0, v.Vcc * 1.1, u => ic * (1 - Math.exp(-u / 0.12)), 300);
      F.clip(); U.path(x, F, curve(v.IC1), C.blue, 2.2); if (i >= 1) U.path(x, F, curve(v.b2 * v.IB / 1000), C.red, 2, [6, 4]); U.path(x, F, [[0, isc], [v.Vcc, 0]], C.ink, 2); F.unclip();
      Fig.tag(x, '负载线', F.X(v.Vcc * 0.8), F.Y(isc * 0.2) - 13, C.ink);
      if (i >= 0) { U.dot(x, F, v.U1, v.IC1, C.blue, 6); Fig.tag(x, $t`Q（β = ${v.b1}）`, F.X(v.U1) + 8, F.Y(v.IC1) - 11, C.blue); }
      if (i >= 2) { U.dot(x, F, 0.3, v.IC2, C.red, 6); Fig.tag(x, $t`Q（β = ${v.b2}）：饱和`, F.X(0.3) + 10, F.Y(v.IC2) - 14, C.red); }
    }
  });

  const qFig = (el, v) => {
    const S = dvSch(el, { R1: v.R1, R2: v.R2, RC: v.RC, RE: v.RE, RL: 10, Vcc: v.Vcc, be: v.be, tx: { RL: '' } });
    S.solve();
    return { step: i => { if (i >= 0) S.note('ub', 'U_B ≈ ' + f(v.UB, 2) + ' V'); if (i >= 1) S.note('ue', 'U_E = ' + f(v.UB - 0.7, 2) + ' V'); if (i >= 2) S.note('uc', 'U_C = ' + f(v.Vcc - v.IE * v.RC, 1) + ' V'); S.light([['R1', 'R2'], ['RE'], ['RC', 'T', 'RE'], ['R1', 'R2']][i] || []); }, tick: dt => S.tick(dt) };
  };

  const reflFig = (el, v) => Fig.draw(el, 250, (x, w, h, i) => {
    const W = Math.min(w, 380), x0 = (w - W) / 2;
    const box = (cx, y, wd, t, col, show) => { x.save(); x.fillStyle = C.bg; x.fillRect(cx - wd / 2, y, wd, 30); x.strokeStyle = col; x.lineWidth = 2; x.strokeRect(cx - wd / 2, y, wd, 30); x.restore(); U.text(x, show ? t : '?', cx, y + 15, col, 'center', 12.5, 700); };
    const line = (a, b, c, d) => { x.save(); x.strokeStyle = C.ink; x.lineWidth = 1.8; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); x.restore(); };
    U.text(x, '从基极往里看', x0 + 4, 16, C.blue, 'left', 13.5, 800);
    line(x0 + 10, 48, x0 + W - 10, 48); box(x0 + W * 0.27, 33, W * 0.26, f(v.rbe, 2) + ' kΩ', C.ink, true); box(x0 + W * 0.68, 33, W * 0.4, '(1+β)·R_e = ' + f((1 + v.be) * v.RE, 1) + ' kΩ', C.blue, i >= 0);
    U.text(x, 'r_{be}', x0 + W * 0.27, 78, C.mut, 'center', 12.5); U.text(x, 'R_e 放大了 1+β 倍', x0 + W * 0.68, 78, C.mut, 'center', 12);
    U.text(x, '从发射极往里看', x0 + 4, 124, C.red, 'left', 13.5, 800);
    line(x0 + 10, 158, x0 + W - 10, 158); box(x0 + W * 0.45, 143, W * 0.6, 'r_{be} / (1+β) = ' + f(v.rbe * 1000 / (1 + v.be), 1) + ' Ω', C.red, i >= 1);
    U.text(x, 'r_{be} 缩小为 1/(1+β)', x0 + W * 0.45, 188, C.mut, 'center', 12);
    if (i >= 2) { U.text(x, '同一个电压，发射极电流是基极电流的 1+β 倍', w / 2, 224, C.ink, 'center', 12, 600); }
  });

  const threeFig = (el, v) => Fig.draw(el, 236, (x, w, h, i) => {
    const rows = [['固定偏置', v.a1, v.a2, 0], ['加 R_e', v.c1, v.c2, 1], ['分压偏置', v.d1, v.d2, 2]], max = Math.max(v.a2, v.c2, v.d2), W = w - 74;
    rows.forEach(([n, a, b, j], r) => {
      const y = 14 + r * 70; U.text(x, n, 6, y, C.ink, 'left', 13.5, 800);
      [[a, C.blue, 'β = ' + v.b1], [b, C.red, 'β = ' + v.b2]].forEach(([q, col, lab], m) => {
        const yy = y + 13 + m * 22, show = i >= j; U.text(x, lab, 6, yy + 8, col, 'left', 11.5);
        if (show) { x.save(); x.fillStyle = col; x.globalAlpha = 0.85; x.fillRect(64, yy, q / max * (W - 56), 16); x.restore(); U.text(x, f(q, 2) + ' mA', 68 + q / max * (W - 56), yy + 8, col, 'left', 11.5, 700); }
        else U.text(x, '?', 70, yy + 8, col, 'left', 13, 800);
      });
    });
    if (i >= 3) U.text(x, 'I_C 变化越小越稳', w - 6, 228, C.mut, 'right', 11.5);
  });

  const acFig = (el, v) => Fig.views(el, i => i < 1 ? 'dc' : i < 3 ? 'ac1' : 'ac2', (key, box) => {
    if (key === 'dc') { const S = dvSch(box, { R1: v.R1, R2: v.R2, RC: v.RC, RE: v.RE, RL: v.RL, Vcc: v.Vcc, be: v.be }); S.solve(); return { step: i => S.light(i === 0 ? ['R1', 'R2', 'RE'] : []), tick: dt => S.tick(dt) }; }
    const S = acSch(box, { RB: +par(v.R1, v.R2).toFixed(2), rbe: +v.rbe.toFixed(2), be: v.be, RC: v.RC, RL: v.RL, re: key === 'ac2' ? v.RE : 0 });
    return { step: i => S.light([[], ['rbe', 'G', 'RC', 'RL'], ['RB', 'rbe'], ['RE'], ['RE']][i] || []) };
  });

  const splitFig = (el, v) => Fig.views(el, i => i < 2 ? 'dv' : 'ac', (key, box) => {
    if (key === 'ac') { const S = acSch(box, { RB: v.RB, rbe: v.rbe, be: v.be, RC: v.RC, RL: v.RL, re: +(v.Re1 / 1000).toFixed(3) }); return { step: i => S.light(i === 2 ? ['RB', 'rbe', 'RE'] : ['RE']) }; }
    const S = dvSch(box, { R1: v.R1, R2: v.R2, RC: v.RC, RE: v.RE - 0.1, RE1: 0.1, RL: v.RL, Vcc: v.Vcc, be: v.be, tx: { RE: '?', RE1: '?' } });
    S.solve(); return { step: i => { if (i >= 1) { S.label('RE1', f(v.Re1, 0) + ' Ω'); S.label('RE', f(v.Re2, 0) + ' Ω'); } S.light([['RE1'], ['RE1', 'RE']][i] || []); }, tick: dt => S.tick(dt) };
  });

  const desFig = (el, v) => {
    const S = dvSch(el, { R1: v.r1, R2: v.r2, RC: v.rc, RE: v.re, RL: 10, Vcc: v.Vcc, be: v.be, tx: { R1: '?', R2: '?', RC: '?', RE: '?', RL: '' } });
    S.solve();
    return { step: i => { if (i >= 0) { S.label('RE', kt(v.re)); S.note('ue', 'U_E = ' + v.UE + ' V'); } if (i >= 1) { S.label('RC', kt(v.rc)); S.note('uc', 'U_C = ' + f(v.UE + v.UCE, 1) + ' V'); } if (i >= 2) { S.label('R1', kt(v.r1)); S.label('R2', kt(v.r2)); S.note('ub', 'U_B = ' + f(v.UE + 0.7, 1) + ' V'); } S.light([['RE'], ['RC'], ['R1', 'R2'], ['R1', 'R2']][i] || []); }, tick: dt => S.tick(dt) };
  };

  const faultFig = (el, v) => Fig.views(el, i => ['ok', 'R2', 'RE', 'RC', 'CE'][i + 1] || 'CE', (key, box) => {
    const S = dvSch(box, { R1: 47, R2: 10, RC: 3.3, RE: 1.5, RL: 10, Vcc: 15, be: 100, open: key === 'ok' ? [] : [key], tx: { RL: '' } });
    const m = { ok: ['2.5', '11', '1.8'], R2: ['5.4', '4.9', '4.7'], RE: ['2.6', '15', '2.0'], RC: ['1.0', '0.3', '0.3'], CE: ['2.5', '11', '1.8'] }[key];
    volts(S, 'U_B ' + m[0] + ' V', 'U_C ' + m[1] + ' V', 'U_E ' + m[2] + ' V');
    return { step: () => S.light(key === 'ok' ? [] : [key]) };
  });

  const wideFig = (el, v) => Fig.plot(el, {
    h: 260, xr: [0, v.Vcc * 1.1], yr: [-v.isc * 0.12, v.isc * 1.25], xlabel: 'u_{CE} / V', ylabel: 'i_C / mA',
    draw(x, F, i) {
      F.clip(); U.path(x, F, [[0, v.isc], [v.Vcc, 0]], C.ink, 2); F.unclip();
      [[v.Ic, v.Uc, C.blue, '−40 °C', 0], [v.Ih, v.Uh, C.red, '+85 °C', 1]].forEach(([I, u, col, lab, j]) => { if (i < j) return; U.dot(x, F, u, I, col, 6); Fig.tag(x, lab + '  ' + f(I, 2) + ' mA', F.X(u) + 9, F.Y(I) - 10, col); });
      if (i >= 2) { U.vline(x, F, 1, C.gold, [4, 3], 1.5); Fig.tag(x, '别靠近饱和', F.X(1) + 6, F.Y(v.isc * 0.18), C.gold); }
    }
  });

  /* ---------- 题 ---------- */
  Drill.add('ch5', [
    {
      id: 'drift', lv: 1, kp: ['固定偏置的漂移'], t: '固定偏置换一只管子会怎样',
      vars: { Vcc: [12, 15, 9], RB: [510, 680, 390], RC: [3, 3.3, 2.7], b1: [80, 90, 70], b2: [200, 220, 180] },
      calc: v => { const IB = (v.Vcc - 0.7) / v.RB * 1000, IC1 = v.b1 * IB / 1000, ICS = (v.Vcc - 0.3) / v.RC; return { IB, IC1, U1: v.Vcc - IC1 * v.RC, IC2: Math.min(v.b2 * IB / 1000, ICS), ICS }; },
      stem: v => $t`固定偏置共射电路：V_{CC} = ${v.Vcc} V，R_B = ${v.RB} kΩ，R_C = ${v.RC} kΩ。手册上这个型号的 β 在 ${v.b1} 到 ${v.b2} 之间。分别按 β = ${v.b1} 和 β = ${v.b2} 求 I_C（U_{BE} = 0.7 V，U_{CES} = 0.3 V）。`,
      fig: driftFig,
      ask: [{ l: v => $t`β = ${v.b1}：I_C =`, a: v => v.IC1, u: 'mA' }, { l: v => $t`β = ${v.b2}：I_C =`, a: v => v.IC2, u: 'mA', tol: 0.03 },
        { q: '要让这个电路能批量生产，应该', o: ['换一种偏置，让 I_C 不取决于 β', '出厂时逐台调 R_B，之后就一劳永逸', '把 R_C 换大'], a: 0, why: ['', '调好的只是当时的温度和这只管子；温度一变还是漂。', 'R_C 越大越容易饱和。'] }],
      hint: ['基极电流和 β 无关。', '算出 I_C 后别忘了检查 U_{CE} 是不是还有正值。'],
      sol: [
        ['I_B 由 R_B 定死', v => $t`<span class="f">I_B = (${v.Vcc} − 0.7) / ${v.RB} kΩ = ${f(v.IB, 1)} µA</span>`],
        ['β 小的那只', v => $t`<span class="f">I_C = ${v.b1} × ${f(v.IB, 1)} µA = ${f(v.IC1, 2)} mA，U_{CE} = ${v.Vcc} − ${f(v.IC1, 2)} × ${v.RC} = ${f(v.U1, 1)} V</span>在放大区，正常。`],
        ['β 大的那只', v => $t`按放大算 I_C = ${f(v.b2 * v.IB / 1000, 2)} mA，U_{CE} 会变成负数——不可能。管子早就饱和了：<span class="f">I_C = (${v.Vcc} − 0.3) / ${v.RC} = ${f(v.IC2, 2)} mA</span>`],
        ['温度是同一回事', '温度升高时 β 变大、U_BE 变小、漏电增加，Q 点同样往饱和方向走。固定偏置对这些变化一点抵抗力都没有。']
      ],
      chk: v => $t`负载线的顶端是 V_{CC}/R_C = ${f(v.Vcc / v.RC, 2)} mA，任何 I_C 都不可能超过它。`,
      way: '固定偏置：I_B → β·I_B → 查 U_{CE}。参数可能变动时，两个极端都要算。',
      trap: '算出 U_{CE} 为负还照写答案。'
    },
    {
      id: 'qpoint', lv: 1, kp: ['分压偏置的 Q 点', '发射极电阻的负反馈', '设计条件和参数选择'], t: '分压偏置的静态工作点',
      vars: { Vcc: [15, 12, 18], R1: [47, 22, 39], R2: [10, 6.8, 8.2], RE: [1.5, 1, 1.8], RC: [3.3, 2.4, 3.9], be: [100, 120, 80] },
      calc: v => { const UB = v.Vcc * v.R2 / (v.R1 + v.R2), IE = (UB - 0.7) / v.RE; return { UB, IE, UCE: v.Vcc - IE * (v.RC + v.RE), I1: v.Vcc / (v.R1 + v.R2), IB: IE / (1 + v.be) * 1000 }; },
      stem: v => $t`V_{CC} = ${v.Vcc} V，R_{b1} = ${v.R1} kΩ，R_{b2} = ${v.R2} kΩ，R_e = ${v.RE} kΩ，R_c = ${v.RC} kΩ，β = ${v.be}。用估算法求 U_B、I_C、U_{CE}。`,
      fig: qFig,
      ask: [{ l: 'U_B =', a: v => v.UB, u: 'V' }, { l: 'I_C ≈', a: v => v.IE, u: 'mA', tol: 0.08 }, { l: 'U_{CE} =', a: v => v.UCE, u: 'V', tol: 0.09 },
        { q: '把管子的 β 换成两倍，I_C 会', o: ['几乎不变', '也变成两倍', '减半'], a: 0, why: ['', '那是固定偏置的行为。这里 I_E 由 U_B 和 R_e 决定。', '没有让它减小的机制。'] }],
      hint: ['先忽略基极电流，把两只电阻看成单纯的分压器。', 'U_E = U_B − 0.7 V。'],
      sol: [
        ['分压定 U_B', v => $t`<span class="f">U_B ≈ V_{CC}·R_{b2}/(R_{b1}+R_{b2}) = ${v.Vcc} × ${v.R2} / ${v.R1 + v.R2} = ${f(v.UB, 2)} V</span>`],
        ['发射极电压定电流', v => $t`<span class="f">I_E = (U_B − U_{BE}) / R_e = (${f(v.UB, 2)} − 0.7) / ${v.RE} = ${f(v.IE, 2)} mA，I_C ≈ I_E</span>式子里没有 β。`],
        ['输出回路', v => $t`<span class="f">U_{CE} = ${v.Vcc} − ${f(v.IE, 2)} × (${v.RC} + ${v.RE}) = ${f(v.UCE, 2)} V</span>有好几伏，管子在放大区。`],
        ['验证近似条件', v => $t`分压电流 I_1 = ${f(v.I1, 2)} mA，基极电流 I_B = ${f(v.IB, 1)} µA，相差 ${f(v.I1 * 1000 / v.IB, 0)} 倍，大于 10 倍，忽略 I_B 是合理的。`]
      ],
      chk: '用戴维南定理精确算（把分压器化成一个电源和内阻），I_C 会比估算值小百分之几，工程上可以接受。',
      way: 'U_B → U_E → I_E → U_{CE}，最后回头验 I_1 ≫ I_B。',
      trap: '先求 I_B = (U_B − 0.7)/R_{b1} 之类，把固定偏置的做法套进来。'
    },
    {
      id: 'refl', lv: 1, kp: ['电阻折算'], t: '发射极的电阻，从基极看有多大',
      vars: { rbe: [1.2, 2.4, 1.6], RE: [1, 0.5, 2], be: [100, 150, 80] },
      calc: v => ({ Rb: v.rbe + (1 + v.be) * v.RE, Re: v.rbe * 1000 / (1 + v.be) }),
      stem: v => $t`r_{be} = ${v.rbe} kΩ，β = ${v.be}。① 发射极串着 R_e = ${v.RE} kΩ（另一端接地），从基极看进去的电阻是多少？② 基极交流接地，从发射极看进管子的电阻是多少？`,
      fig: reflFig,
      ask: [{ l: $t('基极看进去') + ' R =', a: v => v.Rb, u: 'kΩ' }, { l: $t('发射极看进去') + ' R =', a: v => v.Re, u: 'Ω' },
        { q: '乘还是除 (1+β)，根本原因是', o: ['同一支路里发射极电流是基极电流的 (1+β) 倍', '发射结的压降是 0.7 V', 'R_e 比 r_{be} 小'], a: 0, why: ['', '0.7 V 是直流量，折算是交流关系。', '和谁大谁小没有关系。'] }],
      hint: ['写出 u = i·R 时，看清 i 是哪个电流。', '基极电流 i_b，发射极电流 (1+β)·i_b。'],
      sol: [
        ['基极看进去', v => $t`加电压 u，流进 i_b；R_e 上流的是 (1+β)i_b：<span class="f">u = i_b·r_{be} + (1+β)·i_b·R_e</span><span class="f">R = u / i_b = r_{be} + (1+β)·R_e = ${f(v.Rb, 1)} kΩ</span>`],
        ['发射极看进去', v => $t`这次输入电流是发射极电流 (1+β)i_b，电压还是 i_b·r_be：<span class="f">R = i_b·r_{be} / [(1+β)i_b] = r_{be} / (1+β) = ${f(v.Re, 1)} Ω</span>`],
        ['记法', '往"电流小"的基极看，电阻显得大（乘）；往"电流大"的发射极看，电阻显得小（除）。射极跟随器和共基电路全靠这两条。']
      ],
      chk: v => $t`两个结果相差几千倍：一个几十到几百千欧，一个只有 ${f(v.Re, 0)} Ω。方向搞反了一眼能看出来。`,
      way: '折算电阻时永远问：这个电阻上流的电流，是我看进去那个口电流的几倍。',
      trap: '两个方向都乘 (1+β)。'
    },
    {
      id: 'three', lv: 2, kp: ['固定偏置的漂移', '发射极电阻的负反馈'], t: '三种偏置电路，换管子比一比',
      vars: { Vcc: [12, 12, 12], b1: [80, 80, 80], b2: [160, 160, 160], RB: [510, 560, 470], RB2: [390, 430, 360], RE: [1, 1.2, 0.82], R1: [39, 39, 39], R2: [10, 10, 10] },
      calc: v => {
        const u = v.Vcc - 0.7, th = v.Vcc * v.R2 / (v.R1 + v.R2), Rt = par(v.R1, v.R2), a = b => b * u / v.RB, c = b => b * u / (v.RB2 + (1 + b) * v.RE), d = b => b * (th - 0.7) / (Rt + (1 + b) * v.RE);
        return { a1: a(v.b1), a2: a(v.b2), c1: c(v.b1), c2: c(v.b2), d1: d(v.b1), d2: d(v.b2), th, Rt };
      },
      stem: v => $t`V_{CC} = ${v.Vcc} V。甲：固定偏置 R_B = ${v.RB} kΩ。乙：R_B = ${v.RB2} kΩ，加 R_e = ${v.RE} kΩ。丙：分压偏置 ${v.R1} kΩ / ${v.R2} kΩ，R_e = ${v.RE} kΩ。β 从 ${v.b1} 换到 ${v.b2}，三个电路的 I_C 各变为原来的几倍？（认为都没有饱和）`,
      fig: threeFig,
      ask: [{ l: $t('甲') + ' I_{C2}/I_{C1} =', a: v => v.a2 / v.a1, u: '' }, { l: $t('乙') + ' I_{C2}/I_{C1} =', a: v => v.c2 / v.c1, u: '' }, { l: $t('丙') + ' I_{C2}/I_{C1} =', a: v => v.d2 / v.d1, u: '', tol: 0.03 },
        { q: '乙只比甲多了 R_e，却仍然漂得很厉害，因为', o: ['R_B 远大于 (1+β)R_e，I_B 仍几乎定死', 'R_e 太大了', '负反馈只对温度有效，对换管子无效'], a: 0, why: ['', '恰恰是 R_e 相对 R_B 太小。', '负反馈不管 I_C 是因为什么变大的。'] }],
      hint: ['乙、丙的基极回路里都有 (1+β)·R_e。', '丙先用戴维南定理把分压器化成一个电源和内阻。'],
      sol: [
        ['甲：正比于 β', v => $t`<span class="f">I_C = β·(V_{CC} − 0.7)/R_B：${f(v.a1, 2)} → ${f(v.a2, 2)} mA</span>整整翻倍。`],
        ['乙：有一点刹车', v => $t`<span class="f">I_B = (V_{CC} − 0.7) / [R_B + (1+β)R_e]，I_C：${f(v.c1, 2)} → ${f(v.c2, 2)} mA</span>分母里 R_B 占大头，β 的影响只抵掉一小部分。`],
        ['丙：刹车够狠', v => $t`分压器化为 ${f(v.th, 2)} V 串 ${f(v.Rt, 2)} kΩ：<span class="f">I_C = β(U_{th} − 0.7)/[R_{th} + (1+β)R_e]：${f(v.d1, 2)} → ${f(v.d2, 2)} mA</span>分母由 (1+β)R_e 主导，β 上下约掉了。`],
        ['负反馈在起作用', '关键是让 (1+β)·R_e 远大于基极侧的总电阻。注意这些量是同时平衡的，不是"电流先冲上去、再被拉回来"。']
      ],
      chk: '倍数应该在 1 和 2 之间，刹车越强越接近 1。',
      way: '把基极回路统一写成 I_C = β(U_{th} − U_{BE}) / [R_{th} + (1+β)R_e]，三种电路都是它的特例。',
      trap: '以为只要有 R_e 就稳了，不看它和基极侧电阻的比例。'
    },
    {
      id: 'ac', lv: 2, kp: ['旁路电容和交流参数', '不旁路时的增益', '电阻折算'], t: '有没有 C_e，增益和输入电阻差多少',
      vars: { Vcc: [15, 12, 18], R1: [47, 22, 39], R2: [10, 6.8, 8.2], RE: [1.5, 1, 1.8], RC: [3.3, 2.4, 3.9], RL: [5.1, 4.7, 10], be: [100, 120, 80], rbb: [200, 200, 200] },
      calc: v => { const UB = v.Vcc * v.R2 / (v.R1 + v.R2), IE = (UB - 0.7) / v.RE, rbe = (v.rbb + (1 + v.be) * 26 / IE) / 1000, RLp = par(v.RC, v.RL), RB = par(v.R1, v.R2), re = rbe + (1 + v.be) * v.RE; return { IE, rbe, RLp, RB, re, A1: v.be * RLp / rbe, A2: v.be * RLp / re, Ri1: par(RB, rbe), Ri2: par(RB, re) }; },
      stem: v => $t`V_{CC} = ${v.Vcc} V，R_{b1} = ${v.R1} kΩ，R_{b2} = ${v.R2} kΩ，R_e = ${v.RE} kΩ，R_c = ${v.RC} kΩ，R_L = ${v.RL} kΩ，β = ${v.be}，r_{bb′} = ${v.rbb} Ω。分别求接上和去掉旁路电容 C_e 时的 A_u 和 R_i。`,
      fig: acFig,
      ask: [{ l: $t('有 C_e') + ' A_u =', a: v => -v.A1, u: '', tol: 0.08 }, { l: $t('有 C_e') + ' R_i =', a: v => v.Ri1, u: 'kΩ', tol: 0.06 }, { l: $t('无 C_e') + ' A_u =', a: v => -v.A2, u: '', tol: 0.04 }, { l: $t('无 C_e') + ' R_i =', a: v => v.Ri2, u: 'kΩ', tol: 0.04 }],
      hint: ['直流工作点两种情况一样。', '没有 C_e 时，r_{be} 串上 (1+β)·R_e。'],
      sol: [
        ['静态：求 I_E 和 r_be', v => $t`<span class="f">I_E = ${f(v.IE, 2)} mA，r_{be} = ${v.rbb} + ${1 + v.be} × 26 / ${f(v.IE, 2)} = ${f(v.rbe, 2)} kΩ</span>C_e 不影响直流，这一步只做一次。`],
        ['有 C_e：R_e 被短路', v => $t`<span class="f">R_L′ = ${v.RC} ∥ ${v.RL} = ${f(v.RLp, 2)} kΩ，A_u = −β·R_L′/r_{be} = −${f(v.A1, 1)}</span>`],
        ['有 C_e 时的 R_i', v => $t`<span class="f">R_i = R_{b1} ∥ R_{b2} ∥ r_{be} = ${f(v.RB, 2)} ∥ ${f(v.rbe, 2)} = ${f(v.Ri1, 2)} kΩ</span>`],
        ['无 C_e：R_e 出现在交流回路里', v => $t`<span class="f">A_u = −β·R_L′ / [r_{be} + (1+β)R_e] = −${v.be} × ${f(v.RLp, 2)} / ${f(v.re, 1)} = −${f(v.A2, 2)}</span>约等于 −R_L′/R_e = −${f(v.RLp / v.RE, 2)}。`],
        ['换来了什么', v => $t`<span class="f">R_i = ${f(v.RB, 2)} ∥ ${f(v.re, 1)} = ${f(v.Ri2, 2)} kΩ</span>增益掉到一两倍，但输入电阻大了，增益只由电阻比决定、和 β 无关，失真也小得多。`]
      ],
      chk: '有 C_e 的增益应该是几十到上百；无 C_e 的增益应该略小于 R_L′/R_e。',
      way: '直流只算一次；交流时先问 R_e 有没有被旁路。',
      trap: '去掉 C_e 后重新算静态工作点，或者在直流里也把 R_e 短路。'
    },
    {
      id: 'split', lv: 2, kp: ['不旁路时的增益', '旁路电容和交流参数', '设计条件和参数选择'], t: '把 R_e 拆两段，增益想要多少就多少',
      vars: { A: [10, 20, 8], Vcc: [15, 15, 15], R1: [47, 47, 47], R2: [10, 10, 10], RC: [3.3, 3.3, 3.3], RL: [5.1, 5.1, 5.1], RE: [1.5, 1.5, 1.5], be: [100, 100, 100], rbe: [2.2, 2.2, 2.2] },
      calc: v => { const RLp = par(v.RC, v.RL), Re1 = (v.be * RLp / v.A - v.rbe) / (1 + v.be) * 1000, RB = +par(v.R1, v.R2).toFixed(2); return { RLp, Re1, Re2: v.RE * 1000 - Re1, RB, Ri: par(RB, v.rbe + (1 + v.be) * Re1 / 1000) }; },
      stem: v => $t`分压偏置放大级（V_{CC} = ${v.Vcc} V，R_{b1}∥R_{b2} = ${f(v.RB, 2)} kΩ，R_c = ${v.RC} kΩ，R_L = ${v.RL} kΩ，β = ${v.be}，r_{be} = ${v.rbe} kΩ）要保持发射极总电阻 ${v.RE} kΩ（Q 点不变），同时让 |A_u| = ${v.A}。把 R_e 拆成不旁路的 R_{e1} 和带 C_e 的 R_{e2}，各取多少？此时 R_i 多大？`,
      fig: splitFig,
      ask: [{ l: 'R_{e1} =', a: v => v.Re1, u: 'Ω', tol: 0.04 }, { l: 'R_{e2} =', a: v => v.Re2, u: 'Ω', tol: 0.04 }, { l: 'R_i =', a: v => v.Ri, u: 'kΩ', tol: 0.04 },
        { q: '相比全部旁路，这样做的好处还包括', o: ['增益受 β 和温度影响小，失真也小', '静态电流更小，更省电', '输出电阻变小'], a: 0, why: ['', '直流总电阻没变，静态电流一样。', '输出电阻仍约等于 R_c。'] }],
      hint: ['直流看 R_{e1} + R_{e2}，交流只看 R_{e1}。', '从增益公式里解出 R_{e1}。'],
      sol: [
        ['直流和交流分开管', '直流：两段串联，总阻值不变，Q 点就不变。交流：C_e 把 R_e2 短路，只剩 R_e1 起负反馈。'],
        ['由增益解 R_{e1}', v => $t`<span class="f">|A_u| = β·R_L′ / [r_{be} + (1+β)R_{e1}] = ${v.A}</span><span class="f">R_{e1} = (β·R_L′/${v.A} − r_{be}) / (1+β) = ${f(v.Re1, 0)} Ω，R_{e2} = ${v.RE * 1000} − R_{e1} = ${f(v.Re2, 0)} Ω</span>`],
        ['输入电阻跟着变大', v => $t`<span class="f">R_i = R_B ∥ [r_{be} + (1+β)R_{e1}] = ${f(v.Ri, 2)} kΩ</span>`],
        ['取标准电阻', '实际取最接近的 E24 阻值，增益会有几个百分点的偏差；要求更准就靠后级或用运放加反馈。']
      ],
      chk: v => $t`近似式 R_L′/(R_{e1} + r_{be}/(1+β)) = ${f(v.RLp * 1000 / (v.Re1 + v.rbe * 1000 / (1 + v.be)), 1)}，和目标 ${v.A} 一致。`,
      way: '"直流定 Q、交流定增益"用两个电阻分别解决，这是分立电路最常用的手法。',
      trap: '把 R_{e1} 另外串上去，总阻值变大，Q 点跟着变了。'
    },
    {
      id: 'design', lv: 3, kp: ['设计条件和参数选择', '分压偏置的 Q 点'], t: '从指标反推四只电阻',
      vars: { Vcc: [12, 15, 9], IC: [2, 1.5, 1], UE: [2, 2, 1.5], UCE: [5, 6, 4], be: [100, 120, 100] },
      calc: v => { const I1 = 10 * v.IC / v.be; return { I1, re: +(v.UE / v.IC).toFixed(2), rc: +((v.Vcc - v.UCE - v.UE) / v.IC).toFixed(2), r2: +((v.UE + 0.7) / I1).toFixed(1), r1: +((v.Vcc - v.UE - 0.7) / I1).toFixed(1) }; },
      stem: v => $t`设计一个分压偏置放大级：V_{CC} = ${v.Vcc} V，要求 I_C = ${v.IC} mA，U_E = ${v.UE} V，U_{CE} = ${v.UCE} V，管子 β 最小 ${v.be}。分压电流取 I_1 = 10·I_B。求 R_e、R_c、R_{b2}、R_{b1}。`,
      fig: desFig,
      ask: [{ l: 'R_e =', a: v => v.re, u: 'kΩ' }, { l: 'R_c =', a: v => v.rc, u: 'kΩ' }, { l: 'R_{b2} =', a: v => v.r2, u: 'kΩ' }, { l: 'R_{b1} =', a: v => v.r1, u: 'kΩ' },
        { q: '把 I_1 改成 100·I_B（电阻都缩小到十分之一），代价是', o: ['输入电阻大幅下降，分压器耗电增加', 'Q 点变得不稳', '集电极电流变大'], a: 0, why: ['', '分压电流越大，U_B 越稳。', 'U_B 不变，I_E 就不变。'] }],
      hint: ['从发射极开始往上推。', 'U_B = U_E + 0.7 V。'],
      sol: [
        ['R_e：由 U_E 和电流定', v => $t`<span class="f">R_e = U_E / I_E ≈ ${v.UE} V / ${v.IC} mA = ${v.re} kΩ</span>U_E 取电源的 10 % ~ 20 %：太小稳不住，太大浪费摆幅。`],
        ['R_c：剩下的电压分给它', v => $t`<span class="f">R_c = (V_{CC} − U_{CE} − U_E) / I_C = (${v.Vcc} − ${v.UCE} − ${v.UE}) / ${v.IC} = ${v.rc} kΩ</span>`],
        ['分压器', v => $t`<span class="f">I_1 = 10 × ${v.IC} mA / ${v.be} = ${f(v.I1, 3)} mA</span><span class="f">R_{b2} = (${v.UE} + 0.7) / I_1 = ${v.r2} kΩ，R_{b1} = (${v.Vcc} − ${v.UE} − 0.7) / I_1 = ${v.r1} kΩ</span>`],
        ['取舍', '分压电流大：稳，但输入电阻低、费电；分压电流小：省电、输入电阻高，但 U_B 会被基极电流拉低。10 倍是常用的折中。最后取标准阻值，回代验算一遍 Q 点。']
      ],
      chk: v => $t`三段电压相加：U_E + U_{CE} + I_C·R_c = ${v.UE} + ${v.UCE} + ${f(v.IC * v.rc, 1)} = ${v.Vcc} V。再把电阻代回去用戴维南定理精确算，I_C 会比目标小 10 % 左右（分压器被基极电流拉低了）；要更准就把 I_1 取到 20·I_B，或把 R_{b1} 略减小。`,
      way: '设计顺序：I_C → U_E → R_e → R_c → I_1 → R_{b1}、R_{b2} → 回代。',
      trap: '用 β 的典型值算分压电流；应该用最小值，保证最差的管子也满足 I_1 ≫ I_B。'
    },
    {
      id: 'fault', lv: 3, kp: ['故障判断', '分压偏置的 Q 点', '旁路电容和交流参数'], t: '量三个电压，找出坏掉的元件',
      stem: 'V_{CC} = 15 V，R_{b1} = 47 kΩ，R_{b2} = 10 kΩ，R_e = 1.5 kΩ，R_c = 3.3 kΩ 的分压偏置放大级。R_L = 10 kΩ。正常时 U_B ≈ 2.5 V，U_E ≈ 1.8 V，U_C ≈ 11 V，增益约 100 倍。下面四块板各坏了一个元件。',
      fig: faultFig,
      ask: (() => { const O = ['R_{b1} 断路', 'R_{b2} 断路', 'R_e 断路', 'R_c 断路', 'C_e 断路'], w = '按这个故障推一遍三个电压，对得上吗？'; return [['A：U_B = 5.4 V，U_E = 4.7 V，U_C = 4.9 V', 1], ['B：U_B = 2.6 V，U_E = 2.0 V，U_C = 15 V', 2], ['C：U_B = 1.0 V，U_E = 0.3 V，U_C = 0.3 V', 3], ['D：三个直流电压都正常，增益只有 2 倍左右', 4]].map(([q, a]) => ({ q, o: O, a, why: O.map((_, i) => i === a ? '' : w) })); })(),
      hint: ['先看 U_B 和分压值比是高还是低。', 'U_C = V_{CC} 说明 R_c 里没有电流；U_C 贴着 U_E 说明 U_{CE} 几乎为 0。'],
      sol: [
        ['先记住正常值的关系', 'U_B − U_E ≈ 0.7 V，U_CE = U_C − U_E 有好几伏。哪条不成立，问题就在那附近。'],
        ['A：U_B 被抬高，U_{CE} ≈ 0', '下偏置电阻不见了，R_b1 把大电流灌进基极，管子饱和：R_b2 断路。'],
        ['B：U_C = 15 V，没有电流', 'R_c 上没有压降，说明集电极电流为零；发射极那点电压是浮着的。发射极回不到地：R_e 断路。'],
        ['C：集电极和发射极一起掉到很低', '集电极得不到电源，基极电流只能走发射结和 R_e，U_B 被拉低：R_c 断路。'],
        ['D：直流全对，交流不对', '电容不影响直流。增益从约 100 掉到 R_L′/R_e ≈ 2：C_e 断路。查这种故障必须加信号看波形。']
      ],
      chk: '每个判断要同时解释三个电压。另外"某点有电压"不代表"那里有电流"，判断电流要看电阻两端的压差。',
      way: '直流三点电压先筛偏置和开路故障，直流正常再查交流通路（电容）。',
      trap: '看到 U_E = 2 V 就认为发射极有电流。'
    },
    {
      id: 'wide', lv: 3, kp: ['固定偏置的漂移', '发射极电阻的负反馈', '设计条件和参数选择'], t: '户外产品：−40 到 +85 °C 还能正常放大吗',
      vars: { Vcc: [12, 12, 15], UB: [2.6, 2.2, 3], RE: [1, 0.82, 1.2], RC: [3.3, 3.9, 3.3], ubc: [0.85, 0.83, 0.85], ubh: [0.55, 0.57, 0.55] },
      calc: v => { const Ic = (v.UB - v.ubc) / v.RE, Ih = (v.UB - v.ubh) / v.RE, U = I => v.Vcc - I * (v.RC + v.RE); return { Ic, Ih, Uc: U(Ic), Uh: U(Ih), isc: v.Vcc / (v.RC + v.RE), drift: (Ih - Ic) / Ic * 100 }; },
      stem: v => $t`分压偏置级：V_{CC} = ${v.Vcc} V，U_B = ${v.UB} V（分压足够硬，视为不变），R_e = ${v.RE} kΩ，R_c = ${v.RC} kΩ。数据手册曲线给出 U_{BE}：−40 °C 时 ${v.ubc} V，+85 °C 时 ${v.ubh} V；β 的变化可忽略。求两个极端温度下的 I_C 和高温下的 U_{CE}。`,
      fig: wideFig,
      ask: [{ l: $t('低温') + ' I_C =', a: v => v.Ic, u: 'mA' }, { l: $t('高温') + ' I_C =', a: v => v.Ih, u: 'mA' }, { l: $t('高温') + ' U_{CE} =', a: v => v.Uh, u: 'V', tol: 0.04 },
        { q: '想把温漂再减小一半，最直接的办法', o: ['提高 U_E（同时加大 U_B 和 R_e），让 U_{BE} 的变化占比变小', '换一只 β 更大的管子', '把 R_c 减小'], a: 0, why: ['', '这里的漂移来自 U_{BE}，和 β 无关。', 'R_c 只影响 U_{CE}，不影响 I_C。'] }],
      hint: ['I_E = (U_B − U_{BE}) / R_e。', '温度高时 U_{BE} 小，电流大，U_{CE} 小。'],
      sol: [
        ['两端各算一次', v => $t`<span class="f">−40 °C：I_C = (${v.UB} − ${v.ubc}) / ${v.RE} = ${f(v.Ic, 2)} mA</span><span class="f">+85 °C：I_C = (${v.UB} − ${v.ubh}) / ${v.RE} = ${f(v.Ih, 2)} mA</span>`],
        ['看 U_CE 还剩多少', v => $t`<span class="f">U_{CE} = V_{CC} − I_C(R_c + R_e)：低温 ${f(v.Uc, 1)} V，高温 ${f(v.Uh, 1)} V</span>`],
        ['判断能不能用', v => $t`高温下 U_{CE} 仍有 ${f(v.Uh, 1)} V，离饱和还远，可以工作。但电流变化了 ${f(v.drift, 0)} %，增益也会跟着变（r_{be} 或 g_m 随电流变）。`],
        ['改进方向', 'U_BE 一共变化 0.3 V 左右。U_E 只有 1.5 V 时它占两成；U_E 提到 3 V 就只占一成。代价是可用的输出摆幅变小。要求更高时用二极管补偿或带整体反馈的电路。']
      ],
      chk: 'ΔI_C ≈ ΔU_{BE} / R_e，用这一步直接也能得到电流差。',
      way: '宽温设计按两个极端算，检查低温会不会靠近截止、高温会不会靠近饱和。',
      trap: '只在 25 °C 调试通过就发货。'
    }
  ]);
})();
