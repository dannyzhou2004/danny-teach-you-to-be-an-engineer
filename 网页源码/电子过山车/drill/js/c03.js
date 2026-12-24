/* 第 3 章 MOS 管 */
(function () {
  const f = U.f, C = U.C, k = x => x * 1e3;
  /* 增强型 NMOS 的平方律：恒流区 I_D = K(U_GS − U_th)² */
  const idOf = (K, Uth, ugs, uds) => { const ov = ugs - Uth; return ov <= 0 ? 0 : uds >= ov ? K * ov * ov : K * (2 * ov * uds - uds * uds); };

  Course.chapter({
    id: 'ch3', n: 3, t: 'MOS 管', de: 'MOSFET', s: '增强型 MOS 管、转移特性和输出特性、开关区与恒流区',
    h: 'MOS 管：用电压开阀门',
    lede: ['MOS 管的题几乎都从一个比较开始：U_GS 过没过 U_th，U_DS 过没过 U_GS − U_th。两次比较定出工作区，区定了公式才能用。', '栅极像隔着玻璃的手柄：只用电场推，不往里灌电流。手柄推到什么位置，决定水管开多大。'],
    learn: '../index.html#ch3',
    kp: ['结构和栅极绝缘', '开启电压和三个工作区', '转移和输出特性', '恒流区平方律和 g_m', '可变电阻区和开关应用', '栅电容和驱动', '体二极管、静电和极限参数', 'P 沟道、耗尽型和结型', '和三极管的比较'],
    sum: '先比 U_GS 和 U_th，再比 U_DS 和 U_GS − U_th；恒流区当电流源用，可变电阻区当开关用。',
    sumS: '门槛以下不出水；过了门槛，手柄推得越深水越大；水压够大以后，再加压流量也不变。',
    cheat: [
      ['U_{GS} &lt; U_{th} → 夹断（截止），I_D ≈ 0', '国内也记 U_{GS(th)}；英美记 V_{th}、V_{GS(th)}'],
      ['U_{DS} &lt; U_{GS} − U_{th} → 可变电阻区', 'I_D = K[2(U_{GS}−U_{th})U_{DS} − U_{DS}²]'],
      ['U_{DS} ≥ U_{GS} − U_{th} → 恒流区', 'I_D = K(U_{GS}−U_{th})²；英美叫 saturation，和三极管的"饱和"正好相反'],
      ['g_m = 2K(U_{GS} − U_{th}) = 2√(K·I_D)', '部分教材写 I_D = (k/2)(…)²，那时 k = 2K'],
      ['耗尽型、结型：I_D = I_{DSS}·(1 − U_{GS}/U_{GS(off)})²', 'U_{GS} = 0 时就有电流；结型管的栅结不能正偏'],
      ['R_{DS(on)} ≈ 1 / [2K(U_{GS} − U_{th})]，P = I²·R_{DS(on)}', '手册里的 R_{DS(on)} 只在给定的 U_{GS} 下成立'],
      ['t_{sw} ≈ Q_g / I_G，P_{drv} = Q_g·U_{drv}·f', '直流不要栅极电流，开关瞬间要'],
      ['I_G ≈ 0；|U_{GS}| 不得超过 ±20 V 左右', '怕静电；体二极管反向挡不住']
    ]
  });

  /* ---------- 图 ---------- */
  /* 工作点（和负载线的交点），按平方律数值求 */
  const solveQ = (K, Uth, ugs, Vdd, RD) => { let a = 0, b = Vdd; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (idOf(K, Uth, ugs, m) > (Vdd - m) / RD) b = m; else a = m; } return { U: a, I: (Vdd - a) / RD }; };
  /* 共源电路。画法库里的 MOS 管是开关模型，这里把平方律算出的工作点折算成等效电阻再交给它 */
  const csSch = (el, o) => {
    const S = Sch(el, { w: 22, h: 13, min: 11, vmax: Math.max(o.Vdd, o.ug), gnd: [[13, 12]], wires: [[[4, 7], [12, 7]], [[14, 2], [19, 2]], [[4, 12], [19, 12]], [[14, 9], [14, 12]], [[14, 5], [16, 5]]],
      parts: [{ id: 'G', k: 'V', at: [4, 7, 4, 12], l: o.gl || 'V_{GG}', txt: f(o.ug, 1) + ' V', v: o.ug, side: -1 }, { id: 'T', k: 'NM', at: [12, 7], l: '', vt: o.Uth },
        { id: 'RD', k: 'R', at: [14, 2, 14, 5], l: o.rl || 'R_D', txt: o.rt, v: o.RD }, { id: 'V', k: 'V', at: [19, 2, 19, 12], l: 'V_{DD}', txt: o.Vdd + ' V', v: o.Vdd }],
      notes: [{ id: 'ud', at: [16.3, 5], t: '', an: 'start', cls: 'b' }] });
    S.run = ug => { const q = solveQ(o.K, o.Uth, ug, o.Vdd, o.RD); S.by.T.r = q.I > 0 ? q.U / q.I : 100; S.set({ G: ug }); return S.solve(); };
    return S;
  };
  /* 输出特性 + 负载线 */
  const outPlot = (el, o) => Fig.plot(el, {
    h: o.h || 250, xr: [0, o.xmax], yr: [-o.ymax * 0.12, o.ymax], xlabel: 'u_{DS} / V', ylabel: 'i_D / mA', live: o.live,
    draw(x, F, i, t) {
      F.clip();
      o.list.forEach(g => U.path(x, F, Fig.pts(0, o.xmax, u => idOf(o.K, o.Uth, g, u) * 1000, 300), C.blue, 1.6));
      if (o.edge !== false) U.path(x, F, Fig.pts(0, Math.min(o.xmax, Math.sqrt(o.ymax / 1000 / o.K)), u => o.K * u * u * 1000, 200), C.mut, 1.4, [4, 3]);
      F.unclip();
      o.list.forEach(g => { const y = idOf(o.K, o.Uth, g, o.xmax) * 1000; if (y < o.ymax) Fig.tag(x, f(g, 1) + ' V', F.X(o.xmax) - 2, F.Y(y) - 10, C.blue, 'right', 11.5); });
      if (o.extra) o.extra(x, F, i, t);
    }
  });

  /* ---------- 题 ---------- */
  const regionFig = (el, v) => Fig.views(el, i => i < 2 ? 0 : 1, (key, box) => {
    const ov = v.Ug - v.Uth, top = v.K * ov * ov * 1000 * 1.7, xm = Math.max(10, v.Ud3 * 1.15);
    return outPlot(box, {
      xmax: xm, ymax: top, K: v.K, Uth: v.Uth, list: [v.Ug - 0.5, v.Ug, v.Ug + 0.5], h: 260,
      extra(x, F, i) {
        if (i >= 0) { U.vline(x, F, ov, C.gold, [3, 3], 1.5); Fig.tag(x, 'U_{GS}−U_{th} = ' + f(ov, 1) + ' V', F.X(ov) + 6, F.Y(top * 0.17), C.gold, 'left', 11.5); }
        [v.Ud1, v.Ud3].forEach((u, j) => { if (i < [1, 2][j]) return; const y = idOf(v.K, v.Uth, v.Ug, u) * 1000; U.dot(x, F, u, y, C.red, 5.5); Fig.tag(x, j ? 'B' : 'A', F.X(u), F.Y(y) + 15, C.red, 'center'); });
        if (i >= 3) { U.dot(x, F, v.Ud3, 0, C.ink, 5.5); Fig.tag(x, 'C', F.X(v.Ud3), F.Y(0) - 13, C.ink, 'center'); }
      }
    });
  });

  const transFig = (el, v) => Fig.plot(el, {
    h: 260, xr: [0, v.U2 + 1.2], yr: [-v.I2 * 0.14, v.I2 * 1.7], xlabel: 'u_{GS} / V', ylabel: 'i_D / mA',
    draw(x, F, i) {
      const K = v.K, I = u => u <= v.Uth ? 0 : K * (u - v.Uth) ** 2;
      F.clip(); if (i >= 1) U.path(x, F, Fig.pts(0, v.U2 + 1.2, I, 300), C.blue, 2.6);
      if (i >= 3) { const g = v.gm; U.path(x, F, [[v.U2 - 1, v.I2 - g], [v.U2 + 0.8, v.I2 + g * 0.8]], C.gold, 2, [5, 3]); }
      F.unclip();
      [[v.U1, v.I1], [v.U2, v.I2]].forEach(([u, y]) => { U.dot(x, F, u, y, C.ink, 5.5); Fig.tag(x, '(' + u + ' V, ' + y + ' mA)', F.X(u) - 7, F.Y(y) - 12, C.ink, 'right', 11.5); });
      if (i >= 1) { U.dot(x, F, v.Uth, 0, C.red, 5.5); Fig.tag(x, 'U_{th} = ' + f(v.Uth, 1) + ' V', F.X(v.Uth), F.Y(0) - 14, C.red, 'center', 11.5); }
    }
  });

  const biasFig = (el, v) => Fig.stack(el, [
    d => { const S = csSch(d, { Vdd: v.Vdd, RD: k(v.RD), rt: v.RD + ' kΩ', K: v.K, Uth: v.Uth, ug: v.Ug }); S.run(v.Ug); return { step: i => { if (i >= 2) S.note('ud', 'U_{DS} = ' + f(v.UDS, 1) + ' V'); S.light([['T'], ['T'], ['RD'], ['T'], ['RD']][i] || []); }, tick: dt => S.tick(dt) }; },
    d => Fig.views(d, i => i >= 4 ? 1 : 0, (key, box) => key === 0 ? outPlot(box, {
      h: 220, xmax: v.Vdd, ymax: v.Vdd / v.RD * 1.18, K: v.K, Uth: v.Uth, list: [v.Ug - 0.5, v.Ug, v.Ug + 0.5],
      extra(x, F, i) {
        if (i >= 2) { U.path(x, F, [[0, v.Vdd / v.RD], [v.Vdd, 0]], C.red, 2); const at = v.UDS > v.Vdd * 0.5 ? 0.22 : 0.62; Fig.tag(x, '负载线', F.X(v.Vdd * at), F.Y(v.Vdd / v.RD * (1 - at)) - 12, C.red); U.dot(x, F, v.UDS, v.ID, C.gold, 6); Fig.tag(x, 'Q', F.X(v.UDS) + 7, F.Y(v.ID) - 10, C.ink); }
      }
    }) : Fig.draw(box, 230, (x, w, h, i, t) => {
      /* 上：栅极小信号；下：漏极电压，放大且反相 */
      [[52, 14, $t`u_{gs}（幅值 ${v.um} mV）`, C.blue, 1], [160, 46, $t`u_{ds}（幅值 ${f(v.um * v.Au, 0)} mV）`, C.red, -1]].forEach(([y0, a, lab, col, s]) => {
        x.save(); x.strokeStyle = C.line; x.beginPath(); x.moveTo(6, y0); x.lineTo(w - 6, y0); x.stroke(); x.strokeStyle = col; x.lineWidth = 2.4; x.beginPath();
        for (let px = 6; px <= w - 6; px += 2) { const y = y0 - s * a * Math.sin((px - 6) / 34 - t * 2); px === 6 ? x.moveTo(px, y) : x.lineTo(px, y); } x.stroke(); x.restore();
        Fig.tag(x, lab, 8, y0 - a - 11, col, 'left', 12.5);
      });
      Fig.tag(x, '相位相反', w - 8, 218, C.ink, 'right', 12.5);
    }, () => true))
  ]);
  const cmpFig = (el, v) => Fig.draw(el, 250, (x, w, h, i) => {
    const cw = (w - 12) / 2;
    [['BJT', C.red, ['控制量：I_B', '输入端：发射结正偏', '要持续给电流', 'g_m = I_C / U_T']], ['MOS', C.blue, ['控制量：U_{GS}', '输入端：绝缘的栅', '直流不要电流', 'g_m = 2√(K·I_D)']]].forEach(([n, col, rows], j) => {
      const x0 = 4 + j * (cw + 4);
      x.save(); x.fillStyle = col; x.globalAlpha = 0.09; x.fillRect(x0, 4, cw, h - 8); x.restore();
      U.text(x, n, x0 + cw / 2, 24, col, 'center', 16, 800);
      rows.forEach((r, m) => { if (i >= 0 && (m < 3 || i >= 2)) U.text(x, r, x0 + cw / 2, 60 + m * 30, C.ink, 'center', 12.5, 600); });
      if (i >= 2) U.text(x, j ? v.gmF + ' mS' : v.gmB + ' mS', x0 + cw / 2, 200, col, 'center', 20, 800);
      if (i >= 2) U.text(x, $t`同为 ${v.I} mA`, x0 + cw / 2, 226, C.mut, 'center', 11.5);
    });
  });

  const swFig = (el, v) => Fig.stack(el, [
    d => {
      const S = csSch(d, { Vdd: v.Vdd, RD: v.RL, rt: v.RL + ' Ω', rl: '负载', K: 1 / (2 * v.Ron * (v.Ug2 - v.Uth)), Uth: v.Uth, ug: v.Ug1, gl: 'u_G' });
      const set = u => { S.run(u); S.label('G', u + ' V'); };
      set(v.Ug1);
      return { step: i => { set(i >= 2 ? v.Ug2 : v.Ug1); S.light([['T'], ['T', 'RD'], ['G', 'T'], ['T']][i] || []); }, tick: dt => S.tick(dt) };
    },
    d => Fig.draw(d, 130, (x, w, h, i) => {
      if (i < 0) return;
      const P = [v.P1, v.P2], m = Math.max(...P), W = w - 130;
      [v.Ug1, v.Ug2].forEach((u, j) => {
        const y = 24 + j * 52, show = j === 0 ? i >= 1 : i >= 2;
        U.text(x, 'u_G = ' + u + ' V', 6, y + 10, C.ink, 'left', 13, 700);
        if (show) { x.save(); x.fillStyle = j ? C.blue : C.red; x.fillRect(84, y, Math.max(3, P[j] / m * W), 20); x.restore(); U.text(x, f(P[j], P[j] < 1 ? 2 : 1) + ' W', 88 + Math.max(3, P[j] / m * W), y + 10, C.ink, 'left', 12.5, 700); }
      });
      U.text(x, '管子上的功耗', w - 6, 118, C.mut, 'right', 11.5);
    })
  ]);

  const typesFig = (el, v) => {
    const off2 = v.Uoff * 0.6, c1 = u => u <= 2 ? 0 : v.IDSS / 4 * (u - 2) ** 2, c2 = u => u <= off2 ? 0 : v.IDSS * 0.45 * (1 - u / off2) ** 2, c3 = u => u <= v.Uoff ? 0 : v.IDSS * (1 - u / v.Uoff) ** 2;
    return Fig.plot(el, {
      h: 260, xr: [v.Uoff - 0.6, 5], yr: [-v.IDSS * 0.15, v.IDSS * 1.5], xlabel: 'u_{GS} / V', ylabel: 'i_D / mA', axes0: true,
      draw(x, F, i) {
        F.clip(); U.path(x, F, Fig.pts(2, 5, c1, 200), i === 0 ? C.gold : C.blue, 2.6); U.path(x, F, Fig.pts(off2, 2, c2, 200), i === 1 ? C.gold : C.red, 2.6); U.path(x, F, Fig.pts(v.Uoff, 0, c3, 200), i >= 1 ? C.gold : C.ink, 2.6); F.unclip();
        Fig.tag(x, '①', F.X(4.1), F.Y(c1(4.1)) + 4, C.blue, 'left', 14); Fig.tag(x, '②', F.X(0.7) - 9, F.Y(c2(0.7)) - 6, C.red, 'right', 14); Fig.tag(x, '③', F.X(-0.1), F.Y(v.IDSS) - 12, C.ink, 'right', 14);
        if (i >= 2) { U.dot(x, F, v.Ugs, v.ID, C.gold, 6); U.vline(x, F, v.Ugs, C.gold, [3, 3], 1.2); }
      }
    });
  };

  const gateFig = (el, v) => Fig.plot(el, {
    h: 250, xr: [0, v.ts * 3.2], yr: [-v.Udrv * 0.16, v.Udrv * 1.4], xlabel: 't / µs', ylabel: 'u_{GS} / V',
    draw(x, F, i) {
      /* 简化的栅极充电波形：上升到平台（密勒平台），再升到驱动电压 */
      const wave = T => t => t < 0.25 * T ? v.Udrv * 0.45 * t / (0.25 * T) : t < 0.7 * T ? v.Udrv * 0.45 : t < T ? v.Udrv * (0.45 + 0.55 * (t - 0.7 * T) / (0.3 * T)) : v.Udrv;
      F.clip(); U.path(x, F, Fig.pts(0, v.ts * 3.2, wave(v.ts), 500), C.blue, 2.6); if (i >= 1) U.path(x, F, Fig.pts(0, v.ts * 3.2, wave(v.ts2), 500), C.red, 2.2, [6, 4]); F.unclip();
      Fig.tag(x, $t`I_G = ${v.Ig} mA`, F.X(v.ts * 1.4), F.Y(v.Udrv) - 13, C.blue);
      if (i >= 1) Fig.tag(x, $t`I_G = ${v.Ig2} A`, F.X(v.ts * 0.35), F.Y(v.Udrv * 1.22), C.red);
      if (i >= 0) Fig.tag(x, '密勒平台', F.X(v.ts * 0.48), F.Y(v.Udrv * 0.45) + 14, C.mut, 'center', 11.5);
    }
  });
  /* P 沟道高边开关：用方块画法，标出各点电位 */
  const highFig = (el, v) => Fig.draw(el, 250, (x, w, h, i) => {
    const on = i < 2 ? true : false, G = on ? 0 : v.Vin, D = on ? v.Vin : 0;
    const line = (pts, col, wd) => { x.save(); x.strokeStyle = col || C.ink; x.lineWidth = wd || 2; x.beginPath(); pts.forEach((p, j) => j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); x.restore(); };
    const box = (x0, y0, bw, bh, t, col) => { x.save(); x.fillStyle = 'rgba(128,128,128,.08)'; x.fillRect(x0, y0, bw, bh); x.strokeStyle = col || C.ink; x.lineWidth = 2; x.strokeRect(x0, y0, bw, bh); x.restore(); U.text(x, t, x0 + bw / 2, y0 + bh / 2, col || C.ink, 'center', 12.5, 700); };
    const W = Math.min(w, 420), xs = 20, xm = W * 0.5, xr = W - 46;
    line([[xs, 46], [xm - 34, 46]], C.red); line([[xm + 34, 46], [xr, 46], [xr, 110]], on ? C.red : C.ink);
    box(xm - 34, 30, 68, 32, 'PMOS', on ? C.blue : C.mut);
    line([[xm, 62], [xm, 112]]); line([[xs + 26, 46], [xs + 26, 78]]); box(xs + 10, 78, 32, 40, 'R'); line([[xs + 26, 118], [xs + 26, 130], [xm, 130], [xm, 112]]);
    line([[xm, 130], [xm, 160]]); line([[xm, 160], [on ? xm : xm + 22, 190]], C.ink, 2.6); line([[xm, 192], [xm, 214]]);
    box(xr - 24, 110, 48, 54, '负载'); line([[xr, 164], [xr, 214], [xs, 214]]); line([[xm, 214], [xm, 222]]); line([[xm - 10, 222], [xm + 10, 222]]);
    U.text(x, 'U_{IN} = ' + v.Vin + ' V', xs, 22, C.red, 'left', 13, 700);
    U.text(x, 'S', xm - 42, 36, C.mut, 'right', 12); U.text(x, 'D', xm + 42, 36, C.mut, 'left', 12); U.text(x, 'G', xm + 8, 74, C.mut, 'left', 12);
    U.text(x, on ? '开关闭合' : '开关断开', xm + 28, 180, C.ink, 'left', 12.5, 600);
    if (i >= 1) { U.text(x, 'U_G = ' + G + ' V', xm + 10, 130, C.blue, 'left', 13, 700); U.text(x, 'U_D ≈ ' + D + ' V', xr, 24, C.gold, 'center', 13, 700); }
    if (i >= 2) U.text(x, 'U_{GS} = 0', xm + 10, 100, C.ink, 'left', 12.5, 700);
    else if (i >= 1) U.text(x, 'U_{GS} = −' + v.Vin + ' V', xm + 10, 100, C.ink, 'left', 12.5, 700);
  });

  const selFig = (el, v) => Fig.draw(el, 230, (x, w, h, i) => {
    const cw = (w - 8 - 92) / 3, rows = [['U_{(BR)DS} / V', m => m.U, m => m.U >= v.Vdd * 1.5], [$t('R_{DS(on)} @4.5 V'), m => m.r45 == null ? $t('未给出') : m.r45 + ' mΩ', m => m.r45 != null && v.I * v.I * m.r45 / 1000 <= v.Pmax], ['U_{th} / V', m => m.th, m => m.th < 3], ['Q_g / nC', m => m.Qg, null]];
    ['A', 'B', 'C'].forEach((n, j) => U.text(x, n, 96 + cw * j + cw / 2, 18, C.ink, 'center', 15, 800));
    rows.forEach(([n, get, ok], r) => {
      const y = 56 + r * 42;
      x.save(); x.strokeStyle = C.line; x.beginPath(); x.moveTo(4, y - 21); x.lineTo(w - 4, y - 21); x.stroke(); x.restore();
      U.text(x, n, 6, y, C.mut, 'left', 11.5, 600);
      v.M.forEach((m, j) => { const judged = ok && i >= (r === 0 ? 0 : 1), pass = ok && ok(m); U.text(x, String(get(m)), 96 + cw * j + cw / 2, y, judged ? (pass ? C.blue : C.red) : C.ink, 'center', 13, judged ? 800 : 600); });
    });
    if (i >= 3) { x.save(); x.strokeStyle = C.gold; x.lineWidth = 3; x.strokeRect(96 + cw * v.best + 2, 32, cw - 4, h - 38); x.restore(); }
  });

  const hotFig = (el, v) => Fig.plot(el, {
    h: 250, xr: [0, v.Ug + 1], yr: [-v.ymax * 0.13, v.ymax], xlabel: 'u_{GS} / V', ylabel: 'R_{DS(on)} / mΩ', left: 46,
    draw(x, F, i) {
      const r = u => v.Rn * (v.Ug - v.Uth) / (u - v.Uth);
      F.clip(); U.path(x, F, Fig.pts(v.Uth + 0.05, v.Ug + 1, r, 300), C.blue, 2.6); F.unclip();
      U.dot(x, F, v.Ug, v.Rn, C.blue, 5.5); Fig.tag(x, $t`手册：${v.Rn} mΩ @10 V`, F.X(v.Ug) - 2, F.Y(v.Rn) - 16, C.blue, 'right', 11.5);
      if (i >= 0) { U.vline(x, F, v.Udrv, C.red, [4, 3], 1.5); U.dot(x, F, v.Udrv, r(v.Udrv), C.red, 6); Fig.tag(x, $t`实际：约 ${f(r(v.Udrv), 0)} mΩ @${v.Udrv} V`, F.X(v.Udrv) + 8, F.Y(r(v.Udrv)) - 12, C.red, 'left', 11.5); }
    }
  });

  Drill.add('ch3', [
    /* ---------- 基础 ---------- */
    {
      id: 'region', lv: 1, kp: ['开启电压和三个工作区', '可变电阻区和开关应用'], t: '给出电压，判断在哪个区',
      vars: { Uth: [2, 1.5, 1], Ug: [4, 3.5, 3.5], Ud1: [0.5, 0.8, 0.6], Ud3: [6, 5, 8], K: [0.5e-3, 1e-3, 0.4e-3] },
      stem: v => $t`增强型 NMOS，U_{th} = ${v.Uth} V，源极接地。判断三种情况的工作区：A. U_{GS} = ${v.Ug} V，U_{DS} = ${v.Ud1} V；B. U_{GS} = ${v.Ug} V，U_{DS} = ${v.Ud3} V；C. U_{GS} = ${f(v.Uth - 0.5, 1)} V，U_{DS} = ${v.Ud3} V。`,
      fig: regionFig,
      ask: [['A', 1], ['B', 2], ['C', 0]].map(([n, a]) => ({ q: n + ':', o: ['夹断区（截止）', '可变电阻区', '恒流区'], a, why: [0, 1, 2].map(j => j === a ? '' : '按顺序比两次：先比 U_{GS} 和 U_{th}，再比 U_{DS} 和 U_{GS} − U_{th}。') })).concat([{ q: 'B 状态下把 U_{DS} 再加大一倍，I_D', o: ['几乎不变', '也加大一倍', '变成零'], a: 0, why: ['', '那是电阻的行为，只在可变电阻区近似成立。', '沟道漏端夹断不等于断开，电子照样被电场扫过去。'] }]),
      hint: ['第一问：有没有沟道？', '第二问：漏端那里还有没有沟道？看 U_{DS} 和 U_{GS} − U_{th}。'],
      sol: [
        ['先算过驱动电压', v => $t`超过门槛的那部分栅压才真正铺沟道：<span class="f">U_{GS} − U_{th} = ${v.Ug} − ${v.Uth} = ${f(v.Ug - v.Uth, 1)} V</span>`],
        ['A：U_{DS} 小', v => $t`<span class="f">U_{DS} = ${v.Ud1} V &lt; ${f(v.Ug - v.Uth, 1)} V</span>沟道从源到漏都通着，像一个由栅压调节的电阻：可变电阻区。`],
        ['B：U_{DS} 大', v => $t`<span class="f">U_{DS} = ${v.Ud3} V ≥ ${f(v.Ug - v.Uth, 1)} V</span>漏端沟道被夹断，电流由源端决定，几乎不随 U_{DS} 变：恒流区。`],
        ['C：栅压没过门槛', v => $t`<span class="f">U_{GS} = ${f(v.Uth - 0.5, 1)} V &lt; U_{th} = ${v.Uth} V</span>没有沟道，不管 U_{DS} 多大（只要没击穿）都是截止。`]
      ],
      chk: '图上虚线左边是可变电阻区，右边是恒流区；A、B 两点应该分别落在两边。',
      way: '两次比较：U_{GS} 对 U_{th}，U_{DS} 对 U_{GS} − U_{th}。顺序不能反。',
      trap: '直接拿 U_{DS} 和 U_{GS} 比；或者把 MOS 管的"恒流区"和三极管的"饱和区"当成一回事。'
    },
    {
      id: 'trans', lv: 1, kp: ['转移和输出特性', '恒流区平方律和 g_m', '开启电压和三个工作区'], t: '两个数据点反推 K 和 U_th',
      vars: { U1: [3, 2, 4], I1: [1, 0.5, 2], U2: [4, 3, 6], I2: [4, 4.5, 8] },
      calc: v => { const a = Math.sqrt(v.I1), b = Math.sqrt(v.I2), sk = (b - a) / (v.U2 - v.U1), K = sk * sk, Uth = v.U1 - a / sk; return { K, Uth, gm: 2 * K * (v.U2 - Uth) }; },
      stem: v => $t`一只增强型 NMOS 工作在恒流区，测得 U_{GS} = ${v.U1} V 时 I_D = ${v.I1} mA，U_{GS} = ${v.U2} V 时 I_D = ${v.I2} mA。求开启电压 U_{th}、参数 K，以及第二个工作点的跨导 g_m。`,
      fig: transFig,
      ask: [{ l: 'U_{th} =', a: v => v.Uth, u: 'V' }, { l: 'K =', a: v => v.K, u: 'mA/V²' }, { l: 'g_m =', a: v => v.gm, u: 'mS' }],
      hint: ['平方律开个根号就是直线。', '两式相除可以先消掉 K。'],
      sol: [
        ['开方变成直线关系', v => $t`<span class="f">√I_D = √K·(U_{GS} − U_{th})</span>两点代入：√${v.I1} = √K(${v.U1} − U_{th})，√${v.I2} = √K(${v.U2} − U_{th})。`],
        ['解出 K 和 U_{th}', v => $t`两式相减：<span class="f">√K = (√${v.I2} − √${v.I1}) / (${v.U2} − ${v.U1})，K = ${f(v.K, 2)} mA/V²</span><span class="f">U_{th} = ${v.U1} − √(${v.I1} / ${f(v.K, 2)}) = ${f(v.Uth, 1)} V</span>另一个根会让 U_{th} 高于 U_{GS}，和管子导通矛盾，舍去。`],
        ['转移特性长什么样', '从 U_th 处起步的半条抛物线。输出特性的每一条水平线，高度就是这条曲线上的一个点。'],
        ['跨导是切线斜率', v => $t`<span class="f">g_m = 2K(U_{GS} − U_{th}) = 2 × ${f(v.K, 2)} × (${v.U2} − ${f(v.Uth, 1)}) = ${f(v.gm, 1)} mS</span>工作点越高 g_m 越大，所以 MOS 放大电路的增益和静态电流有关。`]
      ],
      chk: v => $t`代回第一点：${f(v.K, 2)} × (${v.U1} − ${f(v.Uth, 1)})² = ${f(v.K * (v.U1 - v.Uth) ** 2, 2)} mA，吻合。`,
      way: '平方律两点定两参：开方、相减、回代。',
      trap: '把 I_D 当成和 U_{GS} 成正比，用两点连直线求 U_{th}。'
    },
    {
      id: 'cmp', lv: 1, kp: ['和三极管的比较', '结构和栅极绝缘'], t: 'MOS 管和三极管差在哪',
      vars: { I: [1, 2, 0.5], K: [1, 2, 0.5] },
      calc: v => ({ gmB: +(v.I / 26 * 1000).toFixed(1), gmF: +(2 * Math.sqrt(v.K * v.I)).toFixed(1) }),
      stem: v => $t`同样工作在 ${v.I} mA 静态电流：三极管（U_T = 26 mV）和 MOS 管（K = ${v.K} mA/V²，恒流区）的跨导各是多少？`,
      fig: cmpFig,
      ask: [{ l: $t('三极管') + ' g_m =', a: v => v.I / 26 * 1000, u: 'mS' }, { l: $t('MOS 管') + ' g_m =', a: v => 2 * Math.sqrt(v.K * v.I), u: 'mS' },
        { q: 'MOS 管栅极的直流电流几乎为零，原因是', o: ['栅极和沟道之间隔着一层二氧化硅绝缘层', '栅极加的是反向偏置的 PN 结', '栅极掺杂很轻'], a: 0, why: ['', '那是结型场效应管的办法；MOS 管用的是绝缘层。', '轻掺杂挡不住电流，只是电阻大一点。'] },
        { q: '信号源内阻很大（比如几兆欧的传感器），放大电路第一级更适合用', o: ['MOS 管', '三极管', '两者没有区别'], a: 0, why: ['', '三极管要从信号源取基极电流，在大内阻上会丢掉大部分信号。', '输入电阻差好几个数量级。'] }],
      hint: ['三极管 g_m = I_C / U_T。', 'MOS 管 g_m = 2√(K·I_D)。'],
      sol: [
        ['控制方式不同', '三极管是电流进基极，电流控电流（也可以说 u_BE 按指数控制 i_C）；MOS 管栅极绝缘，纯靠电场，电压控电流。'],
        ['输入电阻', '三极管的 r_be 通常几百欧到几千欧；MOS 管栅极对直流几乎开路，输入电阻由外面的偏置电阻决定。'],
        ['同电流比跨导', v => $t`<span class="f">三极管：g_m = I_C / U_T = ${v.I} mA / 26 mV = ${v.gmB} mS</span><span class="f">MOS：g_m = 2√(K·I_D) = 2√(${v.K} × ${v.I}) = ${v.gmF} mS</span>同样的电流，三极管的跨导大一个数量级左右，放大能力更强。`],
        ['怎么选', '要高输入电阻、做开关、做大规模集成，选 MOS；要在小电流下拿高增益、低噪声的低阻信号源，三极管常常更好。']
      ],
      chk: v => $t`两者之比约 ${f(v.gmB / v.gmF, 0)} 倍，符合"同电流下三极管跨导大得多"。`,
      way: '比器件先固定同一个静态电流，再比 g_m、输入电阻、驱动方式。',
      trap: '认为 MOS 管"更先进所以样样更好"。'
    },
    {
      id: 'types', lv: 1, kp: ['P 沟道、耗尽型和结型', '转移和输出特性'], t: '看转移特性认管子',
      vars: { IDSS: [8, 10, 6], Uoff: [-4, -5, -3], Ugs: [-2, -1, -1] },
      calc: v => { const a = 1 - v.Ugs / v.Uoff; return { ID: v.IDSS * a * a, gm: 2 * v.IDSS / -v.Uoff * a }; },
      stem: v => $t`图中是三只 N 沟道场效应管的转移特性。分别认出增强型 MOS 管和结型管（JFET）。其中 ③ 的 I_{DSS} = ${v.IDSS} mA，U_{GS(off)} = ${v.Uoff} V，再求它在 U_{GS} = ${v.Ugs} V 时的 I_D 和 g_m（恒流区）。`,
      fig: typesFig,
      ask: [{ q: '增强型 MOS 管是', o: ['①', '②', '③'], a: 0, why: ['', '② 在 u_{GS} = 0 时已经有电流，沟道是现成的。', '③ 在 u_{GS} = 0 时电流最大，沟道是现成的。'] },
        { q: '结型管是', o: ['①', '②', '③'], a: 2, why: ['① 要加正栅压才开启，是增强型。', '② 的栅压可以取正值，说明栅极是绝缘的。', ''] },
        { l: 'I_D =', a: v => v.ID, u: 'mA' }, { l: 'g_m =', a: v => v.gm, u: 'mS' }],
      hint: ['先看 u_{GS} = 0 处有没有电流。', '结型管的栅极是一个 PN 结，正偏就导通了，所以只能用在 u_{GS} ≤ 0。'],
      sol: [
        ['栅压为零时有没有沟道', '① 在 u_{GS} = 0 时电流为零，要超过开启电压才导通：增强型。②、③ 在零栅压时就有电流：原来就有沟道，要加负栅压才能关掉。'],
        ['区分耗尽型 MOS 和结型', '② 的曲线延伸到正栅压：栅极是绝缘的，正负都能加，是耗尽型 MOS 管。③ 到 u_{GS} = 0 为止：栅极是 PN 结，只能反偏，是结型管。'],
        ['代耗尽型的平方律', v => $t`<span class="f">I_D = I_{DSS}·(1 − U_{GS}/U_{GS(off)})² = ${v.IDSS} × (1 − (${v.Ugs})/(${v.Uoff}))² = ${f(v.ID, 2)} mA</span>`],
        ['跨导', v => $t`对上式求导：<span class="f">g_m = (2·I_{DSS} / |U_{GS(off)}|)·(1 − U_{GS}/U_{GS(off)}) = ${f(v.gm, 2)} mS</span>和增强型一样，工作点电流越大 g_m 越大。`]
      ],
      chk: 'U_{GS} = U_{GS(off)} 时公式给出 0，U_{GS} = 0 时给出 I_{DSS}，两头对得上。',
      way: '认管型三问：零栅压有没有电流 → 有的话能不能加正栅压 → 曲线向哪边开（分 N、P 沟道）。',
      trap: '把耗尽型当增强型用："不给栅压它总该关着吧" — 它是常开的。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'bias', lv: 2, kp: ['恒流区平方律和 g_m', '开启电压和三个工作区', '转移和输出特性'], t: '共源放大：先定工作点，再算增益',
      vars: { Vdd: [12, 15, 10], RD: [3, 2.2, 4.7], K: [0.5e-3, 1e-3, 0.4e-3], Uth: [2, 2.5, 1], Ug: [4, 4, 3], um: [20, 15, 30] },
      calc: v => { const ov = v.Ug - v.Uth, ID = k(v.K) * ov * ov, gm = 2 * k(v.K) * ov; return { ID, UDS: v.Vdd - ID * v.RD, gm, Au: gm * v.RD }; },
      stem: v => $t`V_{DD} = ${v.Vdd} V，R_D = ${v.RD} kΩ，栅极直流偏压 U_{GS} = ${v.Ug} V，源极接地。U_{th} = ${v.Uth} V，K = ${f(k(v.K), 1)} mA/V²。① 求 I_D、U_{DS} 并确认工作区。② 在栅极上叠加幅值 ${v.um} mV 的正弦小信号，求电压增益 A_u（忽略 r_{ds}）。`,
      fig: biasFig,
      ask: [{ l: 'I_D =', a: v => v.ID, u: 'mA' }, { l: 'U_{DS} =', a: v => v.UDS, u: 'V' }, { q: '工作区', o: ['恒流区', '可变电阻区', '夹断区'], a: 0, why: ['', '比一比算出的 U_{DS} 和 U_{GS} − U_{th}。', 'U_{GS} 已经超过 U_{th} 了。'] }, { l: 'A_u =', a: v => -v.Au, u: '' }],
      hint: ['栅极没有电流，U_{GS} 就是偏压。', '先假设恒流区，算完一定要回头验。', 'g_m = 2K(U_{GS} − U_{th})，A_u = −g_m·R_D。'],
      sol: [
        ['栅极回路：没有电流', v => $t`栅极绝缘，导线上没有压降：<span class="f">U_{GS} = ${v.Ug} V > U_{th} = ${v.Uth} V</span>管子导通。`],
        ['假设在恒流区', v => $t`<span class="f">I_D = K(U_{GS} − U_{th})² = ${f(k(v.K), 1)} × (${v.Ug} − ${v.Uth})² = ${f(v.ID, 2)} mA</span>`],
        ['输出回路求 U_{DS}', v => $t`<span class="f">U_{DS} = V_{DD} − I_D·R_D = ${v.Vdd} − ${f(v.ID, 2)} × ${v.RD} = ${f(v.UDS, 2)} V</span>图上就是负载线和 U_{GS} 那条曲线的交点 Q。`],
        ['回头验假设', v => $t`<span class="f">U_{DS} = ${f(v.UDS, 2)} V ≥ U_{GS} − U_{th} = ${f(v.Ug - v.Uth, 1)} V</span>确实在恒流区。如果不满足，就要改用可变电阻区的式子和负载线联立重解。`],
        ['小信号：电压变电流，电流变回电压', v => $t`<span class="f">g_m = 2K(U_{GS} − U_{th}) = ${f(v.gm, 1)} mS，A_u = −g_m·R_D = −${f(v.gm, 1)} × ${v.RD} = ${f(-v.Au, 1)}</span>电流越大，R_D 上压降越大，漏极电压越低，所以输出反相。R_D 不能随便加大，否则直流压降太大，管子掉出恒流区。`]
      ],
      chk: 'mS × kΩ 没有单位，正好是电压倍数；Q 点应该在虚线（预夹断轨迹）右侧。',
      way: '假设恒流区 → 平方律求 I_D → 回路求 U_{DS} → 验证 → 在验证过的工作点上求 g_m。',
      trap: '漏掉增益的负号；或者用直流的 U_{DS}/U_{GS} 当放大倍数。'
    },    {
      id: 'switch', lv: 2, kp: ['可变电阻区和开关应用', '开启电压和三个工作区', '体二极管、静电和极限参数'], t: '单片机直接推功率 MOS 管，为什么发烫',
      vars: { Vdd: [12, 12, 24], RL: [2.4, 4, 6], Uth: [2.5, 2, 2.5], Ron: [0.02, 0.03, 0.04], Ug1: [3.3, 2.9, 3.3], Ug2: [10, 10, 10] },
      calc: v => {
        const K = 1 / (2 * v.Ron * (v.Ug2 - v.Uth)), a = solveQ(K, v.Uth, v.Ug1, v.Vdd, v.RL);
        const I2 = v.Vdd / (v.RL + v.Ron); return { P1: a.U * a.I, P2: I2 * I2 * v.Ron, I2, K };
      },
      stem: v => $t`用 NMOS 控制 ${v.Vdd} V、${v.RL} Ω 的负载。管子 U_{th} = ${v.Uth} V，U_{GS} = ${v.Ug2} V 时 R_{DS(on)} = ${f(v.Ron * 1000, 0)} mΩ。① 栅极给 ${v.Ug2} V 时负载电流和管子功耗多少？② 若直接用单片机给 ${v.Ug1} V，管子会怎样？`,
      fig: swFig,
      ask: [{ l: 'I_D =', a: v => v.I2, u: 'A', tol: 0.03 }, { l: $t('功耗') + ' P =', a: v => v.P2, u: 'W', tol: 0.05 },
        { q: v => $t`栅极只给 ${v.Ug1} V（U_{th} = ${v.Uth} V）时`, o: ['超过 U_{th} 就算完全导通，和 10 V 一样', '只是刚开了一点缝，停在恒流区，功耗很大', '完全不导通，没有任何电流'], a: 1, why: ['U_{th} 只是"开始出现电流"的门槛，不是"开足"的电压。', '', 'U_{GS} 已经超过 U_{th}，有电流。'] }],
      hint: ['开足时管子就是一个几十毫欧的电阻。', '沟道能通过的最大电流由 U_{GS} − U_{th} 决定。'],
      sol: [
        ['10 V 驱动：当小电阻算', v => $t`<span class="f">I_D = V_{DD} / (R_L + R_{DS(on)}) = ${v.Vdd} / (${v.RL} + ${v.Ron}) = ${f(v.I2, 2)} A</span>`],
        ['导通损耗', v => $t`<span class="f">P = I_D²·R_{DS(on)} = ${f(v.I2, 2)}² × ${v.Ron} = ${f(v.P2, 2)} W</span>很小，不用大散热片。R_{DS(on)} 随温度升高而变大，并联的几只管子会自动分流。`],
        [v => $t`${v.Ug1} V 驱动：沟道开不足`, v => $t`过驱动只有 ${f(v.Ug1 - v.Uth, 1)} V，按平方律沟道最多给出 ${f(solveQ(v.K, v.Uth, v.Ug1, v.Vdd, v.RL).I, 2)} A，达不到负载需要的电流，U_{DS} 掉不下去，管子停在恒流区，功耗约 ${f(v.P1, 1)} W。`],
        ['怎么办', '选"逻辑电平"MOS 管（手册在 U_GS = 2.5 V 或 4.5 V 下标了 R_DS(on)），或者加栅极驱动器把栅压抬到 10 V。注意手册：U_GS 一般不许超过 ±20 V。']
      ],
      chk: v => $t`两种驱动功耗差了 ${f(v.P1 / v.P2, 0)} 倍左右。`,
      way: '做开关时看的不是 U_{th}，而是手册里 R_{DS(on)} 是在多大 U_{GS} 下给的。',
      trap: '"阈值 2.5 V，3.3 V 够了。" 阈值处的电流通常只有 250 µA。'
    },
    {
      id: 'gate', lv: 2, kp: ['栅电容和驱动', '结构和栅极绝缘'], t: '栅极不要电流，为什么还要驱动芯片',
      vars: { Qg: [40, 60, 30], Ig: [20, 25, 10], Ig2: [1, 1.5, 0.6], fsw: [100, 50, 200], Udrv: [10, 10, 12] },
      calc: v => ({ ts: v.Qg / v.Ig, ts2: v.Qg / v.Ig2 / 1000, P: v.Qg * v.Udrv * v.fsw / 1e6 }),
      stem: v => $t`功率 MOS 管总栅电荷 Q_g = ${v.Qg} nC，驱动电压 ${v.Udrv} V，开关频率 ${v.fsw} kHz。① 直接用单片机引脚驱动（电流只有约 ${v.Ig} mA），充满栅极要多久？② 换峰值 ${v.Ig2} A 的驱动器呢？③ 驱动器为此消耗多少功率？`,
      fig: gateFig,
      ask: [{ l: $t('引脚') + ' t =', a: v => v.ts, u: 'µs' }, { l: $t('驱动器') + ' t =', a: v => v.ts2 * 1000, u: 'ns' }, { l: 'P_{drv} =', a: v => v.P * 1000, u: 'mW' },
        { q: '开关过渡时间长，坏处是', o: ['过渡期间电压电流同时很大，开关损耗增加', 'R_{DS(on)} 会永久变大', '栅极会有直流电流'], a: 0, why: ['', '过渡慢不会改变导通电阻。', '栅极绝缘，直流电流仍然为零。'] }],
      hint: ['电荷 = 电流 × 时间。', '每个周期给栅极充一次、放一次。'],
      sol: [
        ['充电时间', v => $t`<span class="f">t = Q_g / I_G = ${v.Qg} nC / ${v.Ig} mA = ${f(v.ts, 1)} µs</span>${v.fsw} kHz 的周期只有 ${f(1000 / v.fsw, 0)} µs，过渡占掉了很大一块。`],
        ['换大电流驱动', v => $t`<span class="f">t = ${v.Qg} nC / ${v.Ig2} A = ${f(v.ts2 * 1000, 0)} ns</span>图上红线比蓝线陡得多。中间那段平台是漏极电压在翻转、要给栅漏电容充电，叫密勒平台。`],
        ['驱动功率', v => $t`每周期从驱动电源取走 Q_g 的电荷：<span class="f">P = Q_g·U·f = ${v.Qg} nC × ${v.Udrv} V × ${v.fsw} kHz = ${f(v.P * 1000, 0)} mW</span>频率越高越费电。`],
        ['实际接法', '驱动器和栅极之间串几欧到几十欧电阻压住振铃，栅源之间并下拉电阻保证上电时关断。']
      ],
      chk: 'nC ÷ mA = µs，nC ÷ A = ns；单位能对上。',
      way: '栅极看成要充放电的电容：时间看 Q_g/I_G，功率看 Q_g·U·f。',
      trap: '"栅极电流为零，所以随便什么信号都能驱动。"那只是直流。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'high', lv: 3, kp: ['P 沟道、耗尽型和结型', '可变电阻区和开关应用', '体二极管、静电和极限参数'], t: '高边开关和防反接：P 沟道怎么接',
      vars: { Vin: [12, 9, 15], RL: [24, 18, 30] },
      stem: v => $t`负载一端要固定接地，只能在电源正极这一侧开关（高边开关）。用增强型 PMOS：源极接 U_{IN} = ${v.Vin} V，漏极接 ${v.RL} Ω 负载，栅极经 100 kΩ 接到源极，另经开关 K 接地。忽略管子的导通电阻。`,
      fig: highFig,
      ask: [{ l: $t('K 闭合时') + ' U_{GS} =', a: v => -v.Vin, u: 'V' }, { l: $t('负载电流') + ' I =', a: v => v.Vin / v.RL, u: 'A' },
        { q: 'K 断开时管子', o: ['关断', '导通', '状态不确定'], a: 0, why: ['', '栅极被 100 kΩ 拉到源极电位，U_{GS} = 0。', '有 100 kΩ 把栅极拉住，不会悬空。'] },
        { q: '把这只 PMOS 改作电源防反接，应该怎么接', o: ['漏极接电源正端，源极接负载，栅极接地', '源极接电源正端，漏极接负载，栅极接地', '源极接电源正端，栅极接源极'], a: 0, why: ['', '电源接反时体二极管正向导通，挡不住。', '栅源短接管子永远关断，只剩体二极管在导电。'] }],
      hint: ['PMOS 的所有电压极性和 NMOS 相反。', '栅极没有电流，100 kΩ 上有没有压降只看开关通不通。'],
      sol: [
        ['K 闭合：栅极到地', v => $t`<span class="f">U_{GS} = 0 − ${v.Vin} = −${v.Vin} V</span>PMOS 要 U_{GS} 比 U_{th}（负值）更负才导通，现在远远超过，管子开足。`],
        ['各点电位', v => $t`漏极 ≈ ${v.Vin} V，负载电流 <span class="f">I = ${v.Vin} / ${v.RL} = ${f(v.Vin / v.RL, 2)} A</span>`],
        ['K 断开', '栅极由 100 kΩ 拉到源极电位，U_GS = 0，管子关断。没有这只电阻，栅极悬空，状态就不确定了。'],
        ['注意体二极管和耐压', '体二极管从漏极指向源极。用作开关时它反偏不碍事；用作防反接时反过来接（漏极接电源），电源接反时它和沟道都不通。U_IN 超过约 20 V 时还要给栅源加稳压管限压。']
      ],
      chk: 'K 闭合时 U_{SG} 等于电源电压，一定要在手册允许的 U_{GS} 范围内。',
      way: 'P 沟道题先把源极找出来（接高电位的那端），所有 U_{GS} 都对着源极算。',
      trap: '把 PMOS 的源极接到负载侧，或以为"栅极给高电平就导通"。'
    },
    {
      id: 'select', lv: 3, kp: ['体二极管、静电和极限参数', '可变电阻区和开关应用', '栅电容和驱动'], t: '读参数表选一只 MOS 管',
      vars: { Vdd: [24], I: [5], Pmax: [1], best: [2], M: [[{ U: 30, r45: null, th: 3.5, Qg: 18 }, { U: 30, r45: 90, th: 1.5, Qg: 6 }, { U: 60, r45: 28, th: 1.8, Qg: 25 }]] },
      stem: v => $t`要用 4.5 V 的逻辑信号开关 ${v.Vdd} V、${v.I} A 的电机（PWM）。要求耐压留 1.5 倍余量，导通损耗不超过 ${v.Pmax} W。三只候选管的参数见图，选哪只？`,
      fig: selFig,
      ask: [{ q: '选', o: ['A', 'B', 'C'], a: 2, why: ['A 在 4.5 V 下没给 R_{DS(on)}，开启电压高达 3.5 V，4.5 V 很可能开不足。', 'B 耐压只有 30 V，导通电阻在 5 A 下损耗也超标。', ''] }, { l: $t('C 的导通损耗') + ' P =', a: v => v.I * v.I * 0.028, u: 'W' },
        { q: '电机是感性负载，PWM 关断时的续流', o: ['靠开关管自己的体二极管就行', '要在电机两端并续流二极管', '不需要续流'], a: 1, why: ['低边开关时体二极管方向是从源到漏，关断尖峰是漏极正高压，它并不导通。', '', '电感电流不能突变，不给路就会击穿管子。'] }],
      hint: ['先按耐压筛，再按 4.5 V 下的 R_{DS(on)} 筛。', 'P = I²·R_{DS(on)}。'],
      sol: [
        ['耐压', v => $t`需要至少 <span class="f">1.5 × ${v.Vdd} = ${f(1.5 * v.Vdd, 0)} V</span>A、B 的 30 V 不够，只有 C 过关。`],
        ['按实际栅压查 R_{DS(on)}', v => $t`允许的导通电阻 <span class="f">R ≤ P / I² = ${v.Pmax} / ${v.I}² = ${f(v.Pmax / v.I / v.I * 1000, 0)} mΩ</span>B 的 90 mΩ 超了；A 根本没给 4.5 V 下的数值，不能用典型值去猜。`],
        ['开启电压只是参考', 'A 的 U_th 为 3.5 V，4.5 V 只高出 1 V，沟道开不足。C 的 1.8 V 比较合适。'],
        ['结论和代价', 'C 耐压、导通电阻都满足。代价是 Q_g 最大，开关频率高时驱动器要出更大的电流。']
      ],
      chk: '选定以后再对一遍：耐压、连续电流、导通损耗、驱动电压、栅电荷。',
      way: '选型顺序：耐压 → 实际栅压下的 R_{DS(on)} → 损耗和温升 → Q_g 和频率。',
      trap: '只看首页最显眼的那个 R_{DS(on)}，没注意它是 U_{GS} = 10 V 下的。'
    },
    {
      id: 'fault', lv: 3, kp: ['体二极管、静电和极限参数', '可变电阻区和开关应用', '开启电压和三个工作区'], t: '查故障：负载一直通着，或管子很烫',
      vars: { Rn: [30, 20, 20], Uth: [2.5, 2, 2.5], Ug: [10, 10, 10], Udrv: [4, 3.3, 4], ymax: [200, 160, 140] },
      calc: v => { const K = 1 / (2 * v.Rn / 1000 * (v.Ug - v.Uth)), ov = v.Udrv - v.Uth; return { Uds: ov - Math.sqrt(ov * ov - 4 / K) }; },
      stem: v => $t`一块驱动板用 NMOS 开关 4 A 的灯带。手册：U_{th} = ${v.Uth} V，R_{DS(on)} = ${v.Rn} mΩ @ U_{GS} = 10 V。现场出现三种毛病，分别判断最可能的原因。`,
      fig: hotFig,
      ask: (() => { const O = ['栅极悬空（驱动线断或没有下拉电阻）', '管子被静电或过压打坏，漏源短路', '栅极驱动电压不够，沟道没开足', '体二极管接反了方向（管子装反）'], w = '对照现象再想：控制信号对灯还有没有影响？'; return [[$t('A：拔掉控制信号后灯忽亮忽灭，手碰一下栅极线还会变化'), 0], [$t('B：不管控制信号是什么，灯一直全亮，量得 D、S 之间不到 0.1 Ω'), 1], [$t('C：控制正常，但管子烫手，导通时 U_{DS} 远大于 I·R_{DS(on)}'), 2]].map(([q, a]) => ({ q, o: O, a, why: O.map((_, i) => i === a ? '' : w) })); })(),
      hint: ['栅极几乎不漏电，电荷一旦留在上面会待很久。', '导通时 U_{DS} = I·R_{DS(on)}。按手册值算一算应该是多少。'],
      sol: [
        ['先看手册条件', v => $t`${v.Rn} mΩ 是在 10 V 栅压下的值。驱动只有 ${v.Udrv} V 时过驱动电压小得多，导通电阻按图上曲线大几倍。`],
        ['A：栅极悬空', '栅极是一个几乎不漏电的小电容，没有下拉电阻时电压由干扰和漏电决定。栅源间并 10 kΩ 到 100 kΩ。'],
        ['B：漏源短路', '沟道关不断、万用表量得直通，是器件损坏。常见原因：栅极静电击穿、漏极过压（感性负载没续流）、长期过热。'],
        ['C：开不足', v => $t`按手册 4 A 时只该有 ${f(4 * v.Rn / 1000, 2)} V，实际约 ${f(v.Uds, 2)} V，说明管子没进低阻状态。换逻辑电平管，或用驱动器把栅压提到 10 V。`],
        ['预防', '焊接和拿取时防静电；栅极串电阻、并下拉和限压稳压管；感性负载加续流。']
      ],
      chk: '换件后实测导通时的 U_{DS}，应该约等于 I·R_{DS(on)}。',
      way: '先量三样：U_{GS} 实际多少、导通时 U_{DS} 多少、断电后 D-S 和 G-S 的电阻。',
      trap: '管子烫就加大散热片，不去量栅压。'
    }
  ]);
})();
