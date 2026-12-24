/* 第 7 章 多级与差分 */
(function () {
  const f = U.f, C = U.C, k = x => x * 1e3, par = (a, b) => a * b / (a + b), kt = x => +(+x).toPrecision(3) + ' kΩ', dB = x => 20 * Math.log10(x);

  Course.chapter({
    id: 'ch7', n: 7, t: '多级与差分', de: 'Mehrstufige Verstärker, Differenzverstärker', s: '耦合方式、级间负载、零点漂移、差模共模、CMRR',
    h: '一级不够就串起来，漂移就成对抵消',
    lede: ['多级题只要记住"后级的输入电阻是前级的负载"；差分题先把两个输入拆成差模和共模，再各用一套半边电路算。', '几只阀门接力放大；最怕的是第一只自己跑偏。办法是放两只一样的，只看它们的水位差。'],
    learn: '../index.html#ch7',
    kp: ['耦合方式', '级间负载', '零点漂移', '差模和共模', '长尾电路的静态', '差模增益和输入电阻', '共模抑制比', '恒流源尾巴', '输入输出接法'],
    sum: '总增益要带着级间负载算；差分对只认两端之差，长尾对差模不起作用、对共模相当于每边 2R_e。',
    sumS: '两边一起动，尾巴拦住；一推一拉，尾巴不动，高度差被放大。',
    cheat: [
      ['A_u = A_{u1}·A_{u2}…，算 A_{u1} 时负载含 R_{i2}', ''],
      ['折合到输入端的漂移 = 输出漂移 / 总增益', ''],
      ['u_{id} = u_{I1} − u_{I2}，u_{ic} = (u_{I1} + u_{I2}) / 2', '德文 Differenz- und Gleichtaktspannung'],
      ['长尾静态：I_{EQ} = (V_{EE} − U_{BE}) / (2R_e)', '忽略 R_b 上的压降'],
      ['双端：A_d = −β·(R_c ∥ R_L/2) / (R_b + r_{be})', '单端：分母多一个 2，负载是 R_c ∥ R_L'],
      ['R_{id} = 2(R_b + r_{be})，R_o：双端 2R_c，单端 R_c', ''],
      ['单端 A_c ≈ −β·R_c / [R_b + r_{be} + (1+β)·2R_e] ≈ −R_c/(2R_e)', '双端理想对称时 A_c = 0'],
      ['K_{CMR} = |A_d / A_c|，CMRR = 20·lg K_{CMR} (dB)', '国内记 K_{CMR}，英美记 CMRR，德文 Gleichtaktunterdrückung']
    ]
  });

  /* ---------- 图 ---------- */
  /* 长尾差分对。o: { Vcc, Rc, Rc2?, Re, Rb, be, open: [元件], short: [元件] } 电阻 kΩ */
  const dpSch = (el, o) => {
    const gone = id => (o.open || []).includes(id), shr = id => (o.short || []).includes(id);
    const R = (id, at, l, v, side) => gone(id) ? { id, k: 'O', at, l: l + ' 断' } : shr(id) ? { id, k: 'R', at, l: l + ' 短路', v: 0.01, side } : { id, k: 'R', at, l, txt: kt(v), v: k(v), side };
    const src = (id, at, l, side) => ({ id, k: 'V', at, l, txt: '', v: 0, side });
    const parts = [R('Rc1', [10, 2, 10, 6], 'R_{c1}', o.Rc, -1), R('Rc2', [16, 2, 16, 6], 'R_{c2}', o.Rc2 || o.Rc),
      { id: 'T1', k: 'NPN', at: [8, 9], l: '', beta: o.be }, { id: 'T2', k: 'NPN', at: [18, 9], m: true, l: '', beta: o.be },
      R('Rb1', [3.5, 9, 7.5, 9], 'R_b', o.Rb), R('Rb2', [18.5, 9, 22.5, 9], 'R_b', o.Rb), src('u1', [3.5, 9, 3.5, 14], 'u_{I1}', -1), src('u2', [22.5, 9, 22.5, 14], 'u_{I2}'),
      R('Re', [13, 12, 13, 16], 'R_e', o.Re),
      { id: 'Vp', k: 'V', at: [27, 2, 27, 9], l: '', txt: '+' + o.Vcc + ' V', v: o.Vcc, side: -1 }, { id: 'Vn', k: 'V', at: [27, 9, 27, 16], l: '', txt: '−' + o.Vcc + ' V', v: o.Vcc, side: -1 }];
    const wires = [[[10, 2], [27, 2]], [[10, 6], [10, 7]], [[16, 6], [16, 7]], [[7.5, 9], [8, 9]], [[18, 9], [18.5, 9]], [[10, 11], [10, 12], [16, 12], [16, 11]], [[13, 16], [27, 16]], [[25.5, 9], [27, 9]]];
    return Sch(el, { w: 29, h: 17, min: 10, vmax: o.Vcc, gnd: [[3.5, 14], [22.5, 14], [25.5, 9]], wires, parts,
      notes: [{ id: 'c1', at: [10.4, 6.7], t: '', an: 'start', cls: 'b' }, { id: 'c2', at: [15.6, 6.7], t: '', an: 'end', cls: 'b' }, { id: 'e', at: [10, 13.3], t: '', an: 'end', cls: 'b' }] });
  };

  /* 半边等效电路。cm 时发射极带 2R_e（共模），否则直接接地（差模） */
  const halfSch = (el, o) => {
    const parts = [{ id: 'ui', k: 'V', at: [3, 3, 3, 12], l: o.cm ? 'u_{ic}' : 'u_{id}/2', txt: '', v: 1e-3, side: -1 }, { id: 'Rb', k: 'R', at: [4, 3, 8, 3], l: 'R_b', v: k(o.Rb) },
      { id: 'rbe', k: 'R', at: [11, 3, 11, 8], l: 'r_{be}', v: k(o.rbe), side: -1 }, { id: 'G', k: 'G', at: [16, 3, 16, 8], l: 'βi_b', v: o.be, ctl: 'F', of: 'rbe' }, { id: 'RC', k: 'R', at: [21, 3, 21, 12], l: 'R_c', v: k(o.RC), u: 'u_o' }];
    const wires = [[[3, 3], [4, 3]], [[8, 3], [11, 3]], [[3, 12], [21, 12]], [[16, 3], [21, 3]], [[11, 8], [16, 8]]];
    if (o.cm) parts.push({ id: 'RE', k: 'R', at: [13.5, 8, 13.5, 12], l: '2R_e', v: k(o.re2) }); else wires.push([[13.5, 8], [13.5, 12]]);
    const S = Sch(el, { w: 24.5, h: 13.5, min: 11, color: false, dots: false, gnd: [[8, 12]], wires, parts });
    S.solve(); return S;
  };

  const coupFig = (el, v) => Fig.draw(el, 250, (x, w, h, i) => {
    const rows = [['阻容', 'cap'], ['直接', 'wire'], ['变压器', 'tr'], ['光电', 'opto']], W = Math.min(w, 340), x0 = (w - W) / 2;
    rows.forEach(([n, t], j) => {
      const y = 28 + j * 60, a = x0 + W * 0.36, b = x0 + W * 0.8, m = (a + b) / 2;
      const ln = (p, q, r, s) => { x.save(); x.strokeStyle = C.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(p, q); x.lineTo(r, s); x.stroke(); x.restore(); };
      const box = (cx, s) => { x.save(); x.strokeStyle = C.blue; x.lineWidth = 2; x.strokeRect(cx - 24, y - 16, 48, 32); x.restore(); U.text(x, s, cx, y, C.blue, 'center', 12, 700); };
      U.text(x, n, x0 + 2, y, C.ink, 'left', 13.5, 800); box(a, '前级'); box(b, '后级');
      if (t === 'wire') ln(a + 24, y, b - 24, y);
      else if (t === 'cap') { ln(a + 24, y, m - 5, y); ln(m - 5, y - 12, m - 5, y + 12); ln(m + 5, y - 12, m + 5, y + 12); ln(m + 5, y, b - 24, y); }
      else if (t === 'tr') { ln(a + 24, y, m - 12, y); ln(m + 12, y, b - 24, y); x.save(); x.strokeStyle = C.ink; x.lineWidth = 2; [-9, 9].forEach(d => { for (let q = -2; q < 2; q++) { x.beginPath(); x.arc(m + d, y + q * 7 + 3.5, 3.5, -Math.PI / 2, Math.PI / 2, d > 0); x.stroke(); } }); x.restore(); ln(m - 1, y - 14, m - 1, y + 14); ln(m + 1, y - 14, m + 1, y + 14); }
      else { ln(a + 24, y, m - 14, y); ln(m + 14, y, b - 24, y); U.arrow(x, m - 10, y - 5, m + 10, y - 5, C.gold, 2); U.arrow(x, m - 10, y + 5, m + 10, y + 5, C.gold, 2); }
      if (i >= 0) U.text(x, t === 'wire' ? '直流能过' : t === 'opto' ? '两边不共地' : '直流过不去', m, y + 26, t === 'wire' ? C.blue : C.red, 'center', 11, 700);
    });
  });

  const cmFig = (el, v) => Fig.plot(el, {
    h: 250, xr: [0, 2], yr: [v.uc - v.ud * 2.6, v.uc + v.ud * 2.6], xlabel: 't / T', ylabel: 'u / mV', xticks: [0, 0.5, 1, 1.5, 2], left: 52,
    draw(x, F, i) {
      const s = t => Math.sin(2 * Math.PI * t), a = t => v.uc + v.ud / 2 * s(t), b = t => v.uc - v.ud / 2 * s(t);
      F.clip(); U.path(x, F, Fig.pts(0, 2, a, 300), C.blue, 2.4); U.path(x, F, Fig.pts(0, 2, b, 300), C.red, 2.4); if (i >= 0) U.hline(x, F, v.uc, C.gold, [5, 3], 2); F.unclip();
      Fig.tag(x, 'u_{I1}', F.X(0.25), F.Y(v.uc + v.ud / 2) - 13, C.blue, 'center'); Fig.tag(x, 'u_{I2}', F.X(0.75), F.Y(v.uc + v.ud / 2) - 13, C.red, 'center');
      if (i >= 0) Fig.tag(x, 'u_{ic} = ' + v.uc + ' mV', F.X(2) - 4, F.Y(v.uc - v.ud * 1.3), C.gold, 'right');
      if (i >= 0) Fig.tag(x, $t`u_{id} = ${v.ud} mV（幅值）`, F.X(2) - 4, F.Y(v.uc + v.ud * 2), C.ink, 'right');
    }
  });

  const driftFig = (el, v) => Fig.draw(el, 186, (x, w, h, i) => {
    const W = Math.min(w - 12, 340), x0 = (w - W) / 2;
    const box = (cx, t, s) => { x.save(); x.strokeStyle = C.ink; x.lineWidth = 2; x.strokeRect(cx - 32, 44, 64, 42); x.restore(); U.text(x, t, cx, 56, C.ink, 'center', 12.5, 800); U.text(x, s, cx, 74, C.mut, 'center', 12); };
    const a = x0 + W * 0.36, b = x0 + W * 0.74;
    box(a, '第 1 级', '×' + v.A1); box(b, '第 2 级', '×' + v.A2);
    U.arrow(x, x0 + 6, 65, a - 34, 65, C.ink, 2); U.arrow(x, a + 34, 65, b - 34, 65, C.ink, 2); U.arrow(x, b + 34, 65, x0 + W - 4, 65, C.ink, 2);
    U.text(x, $t`漂移 ${v.d} mV`, a - 50, 22, C.red, 'center', 12, 700); U.arrow(x, a - 50, 32, a - 50, 62, C.red, 2);
    U.text(x, $t`漂移 ${v.d} mV`, b - 50, 112, C.gold, 'center', 12, 700); U.arrow(x, b - 50, 102, b - 50, 68, C.gold, 2);
    if (i >= 0) U.text(x, $t`第 1 级那份到输出端：${f(v.o1, 0)} mV`, w / 2, 136, C.red, 'center', 12.5, 700);
    if (i >= 1) U.text(x, $t`第 2 级那份到输出端：${f(v.o2, 0)} mV`, w / 2, 156, C.gold, 'center', 12.5, 700);
    if (i >= 2) U.text(x, $t`折合到输入端：${f(v.ref, 3)} mV`, w / 2, 176, C.ink, 'center', 12.5, 800);
  });

  const casFig = (el, v) => Fig.draw(el, 210, (x, w, h, i) => {
    const W = Math.min(w - 8, 350), x0 = (w - W) / 2;
    [[$t('(a) 第二级是射极跟随器'), v.Ri2a, v.A1a, v.A2a], [$t('(b) 第二级是另一个共射级'), v.Ri2b, v.A1b, v.A2b]].forEach(([t, ri, a1, a2], j) => {
      const y = 18 + j * 102, c = x0 + W * 0.18, d = x0 + W * 0.76;
      U.text(x, t, x0, y, j ? C.red : C.blue, 'left', 13, 800);
      const box = (cx, s1, s2) => { x.save(); x.strokeStyle = C.ink; x.lineWidth = 2; x.strokeRect(cx - 40, y + 16, 80, 46); x.restore(); U.text(x, s1, cx, y + 31, C.ink, 'center', 12, 700); U.text(x, s2, cx, y + 49, C.mut, 'center', 11.5); };
      box(c, '第 1 级', i >= j ? '×' + f(a1, 1) : '×?'); box(d, '第 2 级', '×' + a2);
      U.arrow(x, c + 42, y + 39, d - 42, y + 39, C.ink, 2); U.text(x, 'R_{i2} = ' + ri + ' kΩ', (c + d) / 2, y + 27, j ? C.red : C.blue, 'center', 12, 700);
      if (i >= 2) U.text(x, $t`总增益 ${f(a1 * a2, 0)}`, x0 + W, y + 78, C.ink, 'right', 12.5, 800);
    });
  });

  const tailFig = (el, v) => Fig.views(el, i => i < 2 ? 'dc' : 'half', (key, box) => {
    if (key === 'half') { const S = halfSch(box, { Rb: v.Rb, rbe: +v.rbe.toFixed(2), be: v.be, RC: v.Rc }); return { step: i => S.light(i === 2 ? ['rbe', 'G', 'RC'] : ['Rb', 'rbe']) }; }
    const S = dpSch(box, { Vcc: v.Vcc, Rc: v.Rc, Re: v.Re, Rb: v.Rb, be: v.be }); S.solve();
    return { step: i => { if (i >= 0) S.note('e', 'U_E ≈ −0.7 V'); if (i >= 1) { S.note('c1', f(v.Uc, 1) + ' V'); S.note('c2', f(v.Uc, 1) + ' V'); } S.light(i === 0 ? ['Re'] : i === 1 ? ['Rc1', 'Rc2'] : []); }, tick: dt => S.tick(dt) };
  });

  const loadSch = (el, v, dbl) => {
    const parts = [{ id: 'V', k: 'V', at: [3, 2, 3, 11], l: 'V_{CC}', txt: v.Vcc + ' V', v: v.Vcc, side: -1 }, { id: 'Rc1', k: 'R', at: [8, 2, 8, 6], l: 'R_{c1}', txt: kt(v.Rc), v: k(v.Rc), side: -1 }, { id: 'I1', k: 'I', at: [8, 6, 8, 11], l: 'I_{C1}', txt: v.I + ' mA', v: v.I / 1000, side: -1 }];
    const wires = [[[3, 2], [8, 2]], [[3, 11], [8, 11]]];
    if (dbl) { parts.push({ id: 'Rc2', k: 'R', at: [18, 2, 18, 6], l: 'R_{c2}', txt: kt(v.Rc), v: k(v.Rc) }, { id: 'I2', k: 'I', at: [18, 6, 18, 11], l: 'I_{C2}', txt: v.I + ' mA', v: v.I / 1000, side: -1 }, { id: 'RL', k: 'R', at: [8, 6, 18, 6], l: 'R_L', txt: kt(v.RL), v: k(v.RL) }); wires.push([[8, 2], [18, 2]], [[8, 11], [18, 11]]); }
    else { parts.push({ id: 'RL', k: 'R', at: [15, 6, 15, 11], l: 'R_L', txt: kt(v.RL), v: k(v.RL) }); wires.push([[8, 6], [15, 6]], [[8, 11], [15, 11]]); }
    return Sch(el, { w: 21.5, h: 12.5, min: 12.5, vmax: v.Vcc, gnd: [[5.5, 11]], wires, parts, notes: [{ id: 'u', at: [8.4, 7.2], t: '', an: 'start', cls: 'b' }] });
  };
  const loadFig = (el, v) => Fig.views(el, i => i < 1 ? 'dbl' : 'single', (key, box) => {
    const S = loadSch(box, v, key === 'dbl'); S.solve();
    return { step: i => { if (key === 'single' && i >= 2) S.note('u', f(v.U1, 2) + ' V'); S.light(['RL']); }, tick: dt => S.tick(dt) };
  });

  const cmrrFig = (el, v) => Fig.stack(el, [
    d => Fig.views(d, i => i < 2 ? 'R' : 'S', (key, box) => { const S = halfSch(box, { cm: 1, Rb: v.Rb, rbe: v.rbe, be: v.be, RC: v.Rc, re2: key === 'R' ? 2 * v.Re : 2 * v.ro * 1000 }); return { step: i => S.light(i >= 0 ? ['RE'] : []) }; }),
    d => Fig.draw(d, 92, (x, w, h, i) => {
      const max = 110, W = w - 174;
      [[$t('电阻尾巴'), v.K1, C.blue, 1], [$t('恒流源'), v.K2, C.red, 2]].forEach(([n, K, col, from], j) => {
        const y = 14 + j * 38; U.text(x, n, 6, y + 11, C.ink, 'left', 12.5, 700);
        if (i >= from) { const L = dB(K) / max * W; x.save(); x.fillStyle = col; x.fillRect(108, y, L, 22); x.restore(); U.text(x, f(dB(K), 0) + ' dB', 114 + L, y + 11, col, 'left', 12.5, 800); }
        else U.text(x, '?', 114, y + 11, col, 'left', 14, 800);
      });
    })
  ]);

  const ecgFig = (el, v) => Fig.plot(el, {
    h: 240, xr: [0, 2], yr: [-Math.max(v.so, v.no) * 1.4, Math.max(v.so, v.no) * 1.9], xlabel: 't / s', ylabel: 'u_o / mV', xticks: [0, 0.5, 1, 1.5, 2], left: 52,
    draw(x, F, i) {
      /* 示意的心电波形（每秒一跳）和工频干扰（画得疏一些，看得清） */
      const beat = t => { const p = t % 1; return Math.exp(-(((p - 0.5) / 0.025) ** 2)) - 0.18 * Math.exp(-(((p - 0.56) / 0.025) ** 2)) + 0.18 * Math.exp(-(((p - 0.75) / 0.06) ** 2)); };
      const hum = t => Math.sin(2 * Math.PI * 12 * t), top = Math.max(v.so, v.no);
      F.clip(); if (i >= 1) U.path(x, F, Fig.pts(0, 2, t => v.so * beat(t) + v.no * hum(t), 700), C.red, 1.4); if (i >= 0) U.path(x, F, Fig.pts(0, 2, t => v.so * beat(t), 700), C.blue, 2.4); F.unclip();
      if (i >= 0) Fig.tag(x, $t`有用信号 ${f(v.so, 0)} mV`, F.X(1.96), F.Y(top * 1.68), C.blue, 'right');
      if (i >= 1) Fig.tag(x, $t`加上干扰 ${f(v.no, 1)} mV`, F.X(1.96), F.Y(top * 1.32), C.red, 'right');
    }
  });

  const srcFig = (el, v) => {
    const S = Sch(el, { w: 18, h: 16, min: 12.5, vmax: v.Vee, gnd: [[11, 2]], wires: [[[4, 2], [14, 2]], [[4, 7], [4, 9]], [[4, 8], [7, 8]], [[4, 14], [14, 14]]],
      parts: [{ id: 'R1', k: 'R', at: [4, 2, 4, 7], l: 'R_1', txt: kt(v.R1), v: k(v.R1), side: -1 }, { id: 'R2', k: 'R', at: [4, 9, 4, 14], l: 'R_2', txt: kt(v.R2), v: k(v.R2), side: -1 },
        { id: 'T', k: 'NPN', at: [7, 8], l: 'T_3', beta: 200 }, { id: 'A', k: 'A', at: [9, 2, 9, 6], l: 'I', txt: '?' }, { id: 'R3', k: 'R', at: [9, 10, 9, 14], l: 'R_3', txt: '?', v: k(v.R3) },
        { id: 'Ve', k: 'V', at: [14, 2, 14, 14], l: 'V_{EE}', txt: v.Vee + ' V', v: v.Vee }], notes: [{ id: 'b', at: [5.6, 7.2], t: '', an: 'middle', cls: 'b' }] });
    S.solve();
    return { step: i => { if (i >= 0) S.note('b', f(v.UB, 2) + ' V'); if (i >= 1) { S.label('R3', f(v.R3, 2) + ' kΩ'); S.label('A', v.I + ' mA'); } S.light([['R1', 'R2'], ['R3'], ['T'], ['A']][i] || []); }, tick: dt => S.tick(dt) };
  };

  const faultFig = (el, v) => Fig.views(el, i => ['ok', 'A', 'B', 'C', 'D'][i + 1] || 'D', (key, box) => {
    const o = { Vcc: 15, Rc: 10, Re: 15, Rb: 1, be: 100 };
    if (key === 'A') o.open = ['Re']; if (key === 'B') o.open = ['Rb1']; if (key === 'C') o.short = ['Rc1']; if (key === 'D') o.Rc2 = 20;
    const S = dpSch(box, o), u = { ok: [10.2, 10.2], A: [15, 15], B: [15, 5.5], C: [15, 10.2], D: [10.2, 5.5] }[key];
    S.note('c1', u[0] + ' V'); S.note('c2', u[1] + ' V');
    return { step: () => S.light({ ok: [], A: ['Re'], B: ['Rb1'], C: ['Rc1'], D: ['Rc2'] }[key]) };
  });

  /* ---------- 题 ---------- */
  Drill.add('ch7', [
    {
      id: 'couple', lv: 1, kp: ['耦合方式', '零点漂移'], t: '三个场合各用什么耦合',
      stem: '为下面三种连接各选一种级间耦合方式。',
      fig: coupFig,
      ask: (() => { const O = ['阻容耦合', '直接耦合', '变压器耦合', '光电耦合'], w = m => [0, 1, 2, 3].map(j => j === m ? '' : '看两条：要不要传直流和慢信号；两边能不能共地。'); return [['A：电子秤的称重传感器放大链（读数几秒才变一次）', 1], ['B：分立话筒放大器的两级之间，只要 20 Hz ~ 20 kHz，希望各级工作点互不影响', 0], ['C：把现场 24 V 开关量送进控制器，两边不能有电气连接', 3]].map(([q, a]) => ({ q, o: O, a, why: w(a) })).concat([{ q: '集成电路内部几乎全用直接耦合，主要原因是', o: ['大电容和电感很难做在芯片上', '直接耦合没有零点漂移', '直接耦合的增益最高'], a: 0, why: ['', '恰恰相反，漂移是直接耦合最大的问题。', '增益和耦合方式没有直接关系。'] }]); })(),
      hint: ['电容和变压器都传不了直流。', '"不能有电气连接"指的是隔离。'],
      sol: [
        ['先看能不能过直流', '只有直接耦合能原样传直流和极慢的变化；阻容、变压器耦合都把直流挡掉。'],
        ['A 和 B', '称重信号几乎是直流：直接耦合。音频没有直流要求，用电容隔开后每级工作点单独设计：阻容耦合。'],
        ['C：要隔离', '光电耦合靠光传信号，两边没有导线相连，现场的干扰和高压过不来。'],
        ['芯片里为什么只能直接耦合', '芯片面积上做不出微法级电容。所以运放必须自己解决漂移问题，这就是差分输入级的来历。']
      ],
      chk: '每选一种，回头问一句：它要传的最低频率是多少？',
      way: '耦合方式按三个问题选：直流要不要传、能不能集成、要不要隔离。',
      trap: '认为"直接耦合最简单，所以最好"。它换来的是工作点互相牵连和漂移。'
    },
    {
      id: 'cm', lv: 1, kp: ['差模和共模'], t: '把两个输入拆成差模和共模',
      vars: { u1: [1520, 2010, 810], u2: [1480, 1990, 790], Ad: [-100, -80, -120], Ac: [-0.5, -0.2, -1] },
      calc: v => { const ud = v.u1 - v.u2, uc = (v.u1 + v.u2) / 2; return { ud, uc, du: v.Ad * ud + v.Ac * uc }; },
      stem: v => $t`某差分放大电路单端输出：A_d = ${v.Ad}，A_c = ${v.Ac}。两个输入端的信号电压为 u_{I1} = ${v.u1} mV，u_{I2} = ${v.u2} mV。求差模输入、共模输入和输出电压的变化量。`,
      fig: cmFig,
      ask: [{ l: 'u_{id} =', a: v => v.ud, u: 'mV' }, { l: 'u_{ic} =', a: v => v.uc, u: 'mV' }, { l: 'Δu_O =', a: v => v.du / 1000, u: 'V' }],
      hint: ['差模是"差"，共模是"平均"。', '两部分各乘各的增益，再相加。'],
      sol: [
        ['分解', v => $t`<span class="f">u_{id} = u_{I1} − u_{I2} = ${v.ud} mV，u_{ic} = (u_{I1} + u_{I2}) / 2 = ${v.uc} mV</span>反过来 u_{I1} = u_{ic} + u_{id}/2，u_{I2} = u_{ic} − u_{id}/2。`],
        ['差模部分', v => $t`<span class="f">A_d·u_{id} = ${v.Ad} × ${v.ud} mV = ${f(v.Ad * v.ud / 1000, 2)} V</span>`],
        ['共模部分', v => $t`<span class="f">A_c·u_{ic} = ${v.Ac} × ${v.uc} mV = ${f(v.Ac * v.uc / 1000, 2)} V</span>`],
        ['叠加', v => $t`<span class="f">Δu_O = ${f(v.du / 1000, 2)} V</span>共模增益虽小，共模电压却大得多，它的贡献不能随便丢掉。`]
      ],
      chk: v => $t`把 u_{ic} ± u_{id}/2 代回去应得到原来的两个输入：${v.uc} ± ${v.ud / 2} mV。`,
      way: '任意两个输入 → 一个差模加一个共模 → 分别算 → 相加。线性电路才能这么做。',
      trap: '差模写成 u_{id} = (u_{I1} − u_{I2})/2。定义是整个差，每边各一半。'
    },
    {
      id: 'drift', lv: 1, kp: ['零点漂移'], t: '漂移在哪一级最要命',
      vars: { A1: [-50, -40, -60], A2: [-20, -30, -15], d: [2, 1.5, 2.5] },
      calc: v => { const o1 = v.d * Math.abs(v.A1 * v.A2), o2 = v.d * Math.abs(v.A2); return { o1, o2, ref: (o1 + o2) / Math.abs(v.A1 * v.A2) }; },
      stem: v => $t`两级直接耦合放大器，增益分别为 ${v.A1} 和 ${v.A2}。温度变化使每一级的输入端各产生 ${v.d} mV 的等效漂移。求两份漂移在输出端各有多大（取绝对值），以及最坏情况下折合到总输入端的漂移。`,
      fig: driftFig,
      ask: [{ l: $t('第 1 级引起') + ' =', a: v => v.o1, u: 'mV' }, { l: $t('第 2 级引起') + ' =', a: v => v.o2, u: 'mV' }, { l: $t('折合输入') + ' =', a: v => v.ref, u: 'mV', tol: 0.005 },
        { q: '要减小整机漂移，功夫应该下在', o: ['第一级', '最后一级', '两级同样重要'], a: 0, why: ['', '后级的漂移折合到输入端要除以前面的增益，很小。', '两者到输入端的份量差几十倍。'] }],
      hint: ['第一级的漂移被两级都放大。', '折合到输入端 = 输出漂移 / 总增益。'],
      sol: [
        ['第一级的漂移', v => $t`经过两级：<span class="f">${v.d} mV × ${Math.abs(v.A1)} × ${Math.abs(v.A2)} = ${f(v.o1, 0)} mV</span>`],
        ['第二级的漂移', v => $t`只经过第二级：<span class="f">${v.d} mV × ${Math.abs(v.A2)} = ${f(v.o2, 0)} mV</span>`],
        ['折合到输入端', v => $t`<span class="f">(${f(v.o1, 0)} + ${f(v.o2, 0)}) / ${Math.abs(v.A1 * v.A2)} = ${f(v.ref, 3)} mV</span>几乎就是第一级自己的那 ${v.d} mV。`],
        ['结论', '第一级的漂移和真正的输入信号混在一起，后面再怎么处理也分不开。所以运放的第一级一定是差分对，还要配对、热耦合。']
      ],
      chk: '折合值应该略大于第一级自身的漂移，大出来的部分约等于第二级漂移除以第一级增益。',
      way: '比较漂移、噪声、失调，都先折合到输入端。',
      trap: '把两级漂移在输入端直接相加。'
    },
    {
      id: 'cascade', lv: 2, kp: ['级间负载'], t: '后级把前级拖低了多少',
      vars: { be: [80, 100, 60], rbe: [1.8, 2.2, 1.5], Rc: [4.7, 5.6, 3.9], Ri2a: [80, 100, 60], A2a: [0.98, 0.98, 0.97], Ri2b: [1.2, 1.5, 1], A2b: [-70, -50, -80] },
      calc: v => { const A1a = -v.be * par(v.Rc, v.Ri2a) / v.rbe, A1b = -v.be * par(v.Rc, v.Ri2b) / v.rbe; return { A1a, A1b, Aa: A1a * v.A2a, Ab: A1b * v.A2b }; },
      stem: v => $t`第一级共射：β = ${v.be}，r_{be} = ${v.rbe} kΩ，R_c = ${v.Rc} kΩ。(a) 第二级为射极跟随器：R_{i2} = ${v.Ri2a} kΩ，A_{u2} = ${v.A2a}。(b) 第二级为另一个共射级：R_{i2} = ${v.Ri2b} kΩ，它带上自己的负载后 A_{u2} = ${v.A2b}。分别求总增益。`,
      fig: casFig,
      ask: [{ l: '(a) A_u =', a: v => v.Aa, u: '' }, { l: '(b) A_u =', a: v => v.Ab, u: '' },
        { q: '整个两级电路的输入电阻由谁决定', o: ['第一级', '第二级', '两级相乘'], a: 0, why: ['', '第二级的输入电阻只影响第一级的增益。', '电阻不能这样相乘。'] }],
      hint: ['第一级的负载是 R_c ∥ R_{i2}。'],
      sol: [
        ['(a) 后级输入电阻大', v => $t`<span class="f">A_{u1} = −β·(R_c ∥ R_{i2}) / r_{be} = −${v.be} × (${v.Rc} ∥ ${v.Ri2a}) / ${v.rbe} = ${f(v.A1a, 1)}</span>几乎没被拖累。`],
        ['(b) 后级输入电阻小', v => $t`<span class="f">A_{u1} = −${v.be} × (${v.Rc} ∥ ${v.Ri2b}) / ${v.rbe} = ${f(v.A1b, 1)}</span>第一级增益掉到原来的几分之一。`],
        ['总增益', v => $t`<span class="f">(a) ${f(v.A1a, 1)} × ${v.A2a} = ${f(v.Aa, 0)}；(b) ${f(v.A1b, 1)} × (${v.A2b}) = ${f(v.Ab, 0)}</span>`],
        ['取舍', '(b) 虽然第一级被拖低，但第二级有增益，总增益仍大得多；代价是输出电阻大。实际电路常在最后再加一级跟随器。']
      ],
      chk: '(a) 同号为负（一次反相），(b) 为正（两次反相）。',
      way: '从后往前算：先求后级输入电阻，它就是前级的负载。',
      trap: '把各级空载增益直接相乘。'
    },
    {
      id: 'tail', lv: 2, kp: ['长尾电路的静态', '差模增益和输入电阻'], t: '长尾差分对：静态和差模',
      vars: { Vcc: [15, 12, 9], Rc: [8.2, 9.1, 6.8], Re: [12, 9.1, 6.8], Rb: [1, 2, 1], be: [100, 80, 120] },
      calc: v => { const IE = (v.Vcc - 0.7) / (2 * v.Re), rbe = 0.2 + (1 + v.be) * 0.026 / IE; return { IE, Uc: v.Vcc - IE * v.Rc, rbe, Ad: -v.be * v.Rc / (v.Rb + rbe), Rid: 2 * (v.Rb + rbe) }; },
      stem: v => $t`长尾式差分电路，V_{CC} = V_{EE} = ${v.Vcc} V，R_c = ${v.Rc} kΩ，R_e = ${v.Re} kΩ，R_b = ${v.Rb} kΩ，β = ${v.be}，r_{bb′} = 200 Ω，双端输出空载。求每管 I_{EQ}、U_{CQ}、A_d 和差模输入电阻 R_{id}。`,
      fig: tailFig,
      ask: [{ l: 'I_{EQ} =', a: v => v.IE, u: 'mA' }, { l: 'U_{CQ} =', a: v => v.Uc, u: 'V' }, { l: 'A_d =', a: v => v.Ad, u: '' }, { l: 'R_{id} =', a: v => v.Rid, u: 'kΩ' }],
      hint: ['静态时两管对称，R_e 上流的是两份电流。', '差模时发射极电位不动。'],
      sol: [
        ['静态：R_e 流两份电流', v => $t`基极约 0 V，发射极约 −0.7 V：<span class="f">I_{EQ} = (V_{EE} − 0.7) / (2R_e) = ${f(v.IE, 3)} mA</span>`],
        ['集电极电位', v => $t`<span class="f">U_{CQ} = V_{CC} − I_{CQ}·R_c = ${v.Vcc} − ${f(v.IE, 3)} × ${v.Rc} = ${f(v.Uc, 2)} V</span>两边相等，双端输出为零。`],
        ['差模：取半边电路', v => $t`一管电流增多少、另一管就减多少，R_e 上的电压不变，发射极相当于交流接地：<span class="f">r_{be} = 200 + ${1 + v.be} × 26 / ${f(v.IE, 3)} = ${f(v.rbe, 2)} kΩ，A_d = −β·R_c / (R_b + r_{be}) = ${f(v.Ad, 0)}</span>`],
        ['输入电阻', v => $t`两个基极之间要穿过两边：<span class="f">R_{id} = 2(R_b + r_{be}) = ${f(v.Rid, 1)} kΩ</span>`]
      ],
      chk: '双端输出的 A_d 数值和一个普通共射级相同：用两只管子没有多出增益，换来的是抑制漂移。',
      way: '静态看长尾（两份电流），动态看半边（差模时长尾消失）。',
      trap: '差模增益分母里写上 (1+β)R_e。'
    },
    {
      id: 'load', lv: 2, kp: ['输入输出接法', '差模增益和输入电阻'], t: '负载接两管之间，还是接到地',
      vars: { Vcc: [15, 12, 9], Rc: [8.2, 9.1, 6.8], RL: [20, 30, 15], be: [100, 80, 120], R: [5.6, 5.6, 6.4], I: [0.6, 0.62, 0.61] },
      calc: v => ({ Ad: -v.be * par(v.Rc, v.RL / 2) / v.R, A1: -v.be * par(v.Rc, v.RL) / (2 * v.R), U1: (v.Vcc / v.Rc - v.I) * par(v.Rc, v.RL) }),
      stem: v => $t`差分对：R_c = ${v.Rc} kΩ，β = ${v.be}，R_b + r_{be} = ${v.R} kΩ，静态 I_{CQ} = ${v.I} mA，V_{CC} = ${v.Vcc} V。负载 R_L = ${v.RL} kΩ。① 接在两集电极之间时的 A_d；② 只从 T_1 集电极对地接 R_L 时的 A_d 和该点静态电位。`,
      fig: loadFig,
      ask: [{ l: $t('双端') + ' A_d =', a: v => v.Ad, u: '' }, { l: $t('单端') + ' A_d =', a: v => v.A1, u: '' }, { l: $t('单端带载') + ' U_{CQ1} =', a: v => v.U1, u: 'V' },
        { q: '单端输出时，输入改为"一端加信号、另一端接地"，A_d', o: ['不变', '再减半', '加倍'], a: 0, why: ['', '单端输入可以分解成差模加共模，差模部分和双端输入一样大。', '没有理由加倍。'] }],
      hint: ['R_L 接在两管之间：它的中点电位不动。', '单端带直流负载时，静态电位要重新算。'],
      sol: [
        ['双端：每边分到一半负载', v => $t`R_L 两端电位一升一降，中点是交流地：<span class="f">A_d = −β·(R_c ∥ R_L/2) / (R_b + r_{be}) = ${f(v.Ad, 1)}</span>`],
        ['单端：只取一半的变化', v => $t`输出只用了 T_1 一边的电压变化，分母多一个 2：<span class="f">A_d = −β·(R_c ∥ R_L) / [2(R_b + r_{be})] = ${f(v.A1, 1)}</span>`],
        ['静态电位被负载拉低', v => $t`R_L 对地有直流通路。对集电极节点列方程：<span class="f">(V_{CC} − U)/R_c = I_{CQ} + U/R_L</span><span class="f">U = (V_{CC}/R_c − I_{CQ})·(R_c ∥ R_L) = ${f(v.U1, 2)} V</span>`],
        ['双端接法没有这个问题', '静态时两个集电极电位相等，R_L 两端没有压差，不取电流，工作点保持对称。']
      ],
      chk: '单端增益比双端小；R_L 去掉时，单端正好是双端的一半。',
      way: '先分清输出怎么接，再决定负载在半边电路里等于多少。输入怎么接不影响 A_d。',
      trap: '单端输出忘了除以 2，或静态时忽略了负载电流。'
    },
    {
      id: 'cmrr', lv: 2, kp: ['共模抑制比', '恒流源尾巴'], t: '电阻尾巴换成恒流源，抑制能力差多少',
      vars: { be: [100, 80, 120], Rc: [8.2, 9.1, 6.8], Rb: [1, 2, 1], rbe: [4.6, 3.59, 5.36], Re: [12, 9.1, 6.8], ro: [1, 1.5, 0.8] },
      calc: v => { const R = v.Rb + v.rbe, Ad = -v.be * v.Rc / (2 * R), ac = re => -v.be * v.Rc / (R + (1 + v.be) * 2 * re), A1 = ac(v.Re), A2 = ac(v.ro * 1000); return { Ad, A1, A2, K1: Math.abs(Ad / A1), K2: Math.abs(Ad / A2) }; },
      stem: v => $t`单端输出差分电路：β = ${v.be}，R_c = ${v.Rc} kΩ，R_b = ${v.Rb} kΩ，r_{be} = ${v.rbe} kΩ。(a) 长尾电阻 R_e = ${v.Re} kΩ；(b) 换成等效内阻 ${v.ro} MΩ、电流相同的恒流源。求 (a) 的 A_c 和两种情况的 CMRR（dB）。`,
      fig: cmrrFig,
      ask: [{ l: '(a) A_c =', a: v => v.A1, u: '' }, { l: '(a) CMRR =', a: v => dB(v.K1), u: 'dB', abs: 0.6, tol: 0.015 }, { l: '(b) CMRR =', a: v => dB(v.K2), u: 'dB', abs: 0.6, tol: 0.015 }],
      hint: ['共模时两管电流同增同减，R_e 上的变化是单管的两倍。', 'A_d 单端 = −β·R_c / [2(R_b + r_{be})]。'],
      sol: [
        ['共模半边电路', v => $t`每边相当于发射极接 2R_e：<span class="f">A_c = −β·R_c / [R_b + r_{be} + (1+β)·2R_e] = ${f(v.A1, 3)}</span>约等于 −R_c/(2R_e)。`],
        ['CMRR', v => $t`<span class="f">A_d = ${f(v.Ad, 1)}，K_{CMR} = |A_d / A_c| = ${f(v.K1, 0)}，即 ${f(dB(v.K1), 1)} dB</span>`],
        ['换恒流源', v => $t`2R_e 换成 2 × ${v.ro} MΩ：<span class="f">A_c = ${f(v.A2, 5)}，K_{CMR} = ${f(v.K2, 0)}，即 ${f(dB(v.K2), 1)} dB</span>`],
        ['为什么不直接用大电阻', v => $t`同样的尾电流要在 ${v.ro} MΩ 上产生上千伏压降，电源做不到。恒流源直流上只占几伏，交流上却像一个大电阻。`]
      ],
      chk: '两次 CMRR 之差约等于 20·lg(r_o / R_e)。',
      way: '共模抑制靠尾巴的动态电阻；A_d 和它无关。',
      trap: '把 dB 按 10·lg 算。这是电压比，用 20·lg。'
    },
    {
      id: 'ecg', lv: 3, kp: ['共模抑制比', '差模和共模'], t: '心电放大：干扰比信号大几百倍',
      vars: { ud: [2, 1, 1], uc: [500, 1000, 500], Ad: [200, 200, 150], cmrr: [80, 80, 70], lim: [1, 1, 2] },
      calc: v => { const K = Math.pow(10, v.cmrr / 20), so = v.Ad * v.ud, no = v.Ad / K * v.uc, need = v.uc / (v.ud * v.lim / 100); return { K, so, no, need, needdB: dB(need) }; },
      stem: v => $t`心电电极送来 ${v.ud} mV 的差模信号，同时两根线上感应了 ${v.uc} mV 的 50 Hz 共模干扰。放大级 A_d = ${v.Ad}，CMRR = ${v.cmrr} dB。① 输出中有用信号和干扰各多大？② 要让干扰不超过信号的 ${v.lim} %，CMRR 至少多少 dB？`,
      fig: ecgFig,
      ask: [{ l: $t('信号输出') + ' =', a: v => v.so, u: 'mV' }, { l: $t('干扰输出') + ' =', a: v => v.no, u: 'mV' }, { l: $t('需要的') + ' CMRR =', a: v => v.needdB, u: 'dB', abs: 0.6, tol: 0.015 },
        { q: '芯片的 CMRR 够了，实测干扰仍然很大，最常见的原因是', o: ['两根输入线的阻抗不对称，部分共模变成了差模', '增益调得太高', '电源电压偏高'], a: 0, why: ['', '增益同时放大信号和干扰，比例不变。', '和干扰比例无关。'] }],
      hint: ['共模增益 = A_d / K_{CMR}。', '要求：u_{ic}/K ≤ 百分比 × u_{id}。'],
      sol: [
        ['有用信号', v => $t`<span class="f">A_d·u_{id} = ${v.Ad} × ${v.ud} = ${v.so} mV</span>`],
        ['干扰', v => $t`<span class="f">K_{CMR} = 10^{${v.cmrr}/20} = ${f(v.K, 0)}，A_c = A_d / K_{CMR} = ${f(v.Ad / v.K, 4)}，干扰输出 = ${f(v.no, 2)} mV</span>`],
        ['反推指标', v => $t`要求 (A_d/K)·u_{ic} ≤ ${v.lim} % × A_d·u_{id}，A_d 约掉：<span class="f">K ≥ ${v.uc} / (${v.lim / 100} × ${v.ud}) = ${f(v.need, 0)}，即 ${f(v.needdB, 1)} dB</span>`],
        ['工程上还要做什么', '两根线绞合、屏蔽，保证两路阻抗一致；加右腿驱动把共模电压本身压低；后级用 50 Hz 陷波器。器件手册的 CMRR 是在理想对称的源阻抗下测的。']
      ],
      chk: v => $t`需要的 CMRR 只取决于 u_{ic}/u_{id} 和允许比例，和增益无关。现在的 ${v.cmrr} dB ${v.cmrr >= v.needdB ? $t('够用') : $t('还差一些')}。`,
      way: '把指标折合到输入端：干扰的等效差模值 = u_{ic} / K_{CMR}。',
      trap: '以为提高增益就能改善信号和干扰的比例。'
    },
    {
      id: 'source', lv: 3, kp: ['恒流源尾巴', '长尾电路的静态'], t: '给差分对配一个恒流源尾巴',
      vars: { Vee: [12, 15, 9], R1: [10, 10, 10], R2: [4.7, 4.7, 6.2], I: [1, 1.2, 0.8] },
      calc: v => { const U2 = v.Vee * v.R2 / (v.R1 + v.R2); return { U2, UB: -v.Vee + U2, R3: (U2 - 0.7) / v.I }; },
      stem: v => $t`用 T_3 做尾电流源：R_1 = ${v.R1} kΩ（接地端），R_2 = ${v.R2} kΩ（接 −${v.Vee} V），要求 I = ${v.I} mA。求 T_3 的基极电位和发射极电阻 R_3。（忽略基极电流，U_{BE} = 0.7 V）`,
      fig: srcFig,
      ask: [{ l: 'U_{B3} =', a: v => v.UB, u: 'V' }, { l: 'R_3 =', a: v => v.R3, u: 'kΩ' },
        { q: '共模输入电压往负方向走太多会怎样', o: ['T_3 的集电结失去反偏进入饱和，恒流特性消失', '尾电流变大', '差模增益变大'], a: 0, why: ['', 'T_3 饱和后电流只会减小。', '没有机制让增益变大。'] }],
      hint: ['先算 R_2 上的电压。', 'R_3 上的电压 = U_{R2} − 0.7 V。'],
      sol: [
        ['分压定基极', v => $t`<span class="f">U_{R2} = V_{EE}·R_2/(R_1+R_2) = ${f(v.U2, 2)} V，U_{B3} = −${v.Vee} + ${f(v.U2, 2)} = ${f(v.UB, 2)} V</span>`],
        ['发射极电阻定电流', v => $t`<span class="f">R_3 = (U_{R2} − 0.7) / I = (${f(v.U2, 2)} − 0.7) / ${v.I} = ${f(v.R3, 2)} kΩ</span>`],
        ['为什么它是恒流源', 'U_B 被分压器钉住，R_3 上电压固定，电流就固定，和集电极电位几乎无关。R_3 的负反馈让它的动态输出电阻达到几百千欧以上。'],
        ['使用范围', v => $t`T_3 要留在放大区，它的集电极（也就是差分对的发射极）必须高于基极 ${f(v.UB, 1)} V。这决定了运放"共模输入范围"的下限。集成电路里改用镜像电流源（第 8 章）。`]
      ],
      chk: v => $t`零输入时 T_3 的 U_{CE} ≈ V_{EE} − U_{R2} = ${f(v.Vee - v.U2, 1)} V，处在放大区。`,
      way: '恒流源题就是分压偏置题：U_B → U_E → I。',
      trap: '把分压器的"地"端当成 0 V 基准去算 R_2 上的电压，忘了下端是负电源。'
    },
    {
      id: 'fault', lv: 3, kp: ['长尾电路的静态', '输入输出接法'], t: '量两个集电极电位找故障',
      stem: '长尾差分对：±15 V，R_c = 10 kΩ，R_e = 15 kΩ，R_b = 1 kΩ。输入端接地时正常值 U_{C1} = U_{C2} ≈ 10.2 V。下面四块板各有一个故障。',
      fig: faultFig,
      ask: (() => { const O = ['R_e 断路', 'T_1 基极回路开路', 'R_{c1} 短路', 'R_{c2} 阻值装错（偏大）', 'T_2 基极回路开路'], w = '按这个故障推一遍两个集电极电位。'; return [['A：U_{C1} = U_{C2} = 15 V', 0], ['B：U_{C1} = 15 V，U_{C2} = 5.5 V', 1], ['C：U_{C1} = 15 V，U_{C2} = 10.2 V', 2], ['D：U_{C1} = 10.2 V，U_{C2} = 5.5 V', 3]].map(([q, a]) => ({ q, o: O, a, why: O.map((_, i) => i === a ? '' : w) })); })(),
      hint: ['尾电流总量由 R_e 决定。', 'U_C = 15 V 表示 R_c 上没有压降：要么没电流，要么电阻是零。'],
      sol: [
        ['A：两边都没电流', '两个集电极都等于电源电压，只能是公共支路断了：R_e。'],
        ['B：一边没电流，另一边加倍', 'T_1 基极悬空就没有电流，整条尾电流都走 T_2：压降翻倍，15 − 0.95 mA × 10 kΩ ≈ 5.5 V。'],
        ['C：一边没压降，另一边正常', 'T_2 的电流没变，说明 T_1 也照样分走了一半电流；T_1 集电极却是 15 V，说明 R_c1 上没有电压降：短路。'],
        ['D：电流对称，电压不对称', 'U_C1 正常说明电流分配正常，T2 这边电压掉得多一倍，是 R_c2 阻值偏大。双端输出会有很大的固定偏差。']
      ],
      chk: 'B 和 C 的 U_{C1} 一样，区别全在另一边：看尾电流被谁拿走了。',
      way: '差分对查故障就比两边：对称量哪里不对称，再用"总电流守恒"推。',
      trap: '只量输出那一边的电压。'
    }
  ]);
})();
