/* 第 2 章 三极管 */
(function () {
  const f = U.f, C = U.C, k = x => x * 1e3, PIN = ['①', '②', '③'];

  Course.chapter({
    id: 'ch2', n: 2, t: '三极管', de: 'Bipolartransistor', s: '电流分配、特性曲线、三种状态、开关应用',
    h: '三极管：小电流怎么管住大电流',
    lede: ['三极管的题绕着三件事转：三个电流怎么分、管子现在处在哪个区、会不会超过它的极限。β·I_B 只在放大区成立，这是全章最容易被忘掉的前提。', '这只阀门有三种活法：关死、按比例开、开到底。先认出它在哪一种，再算水流。'],
    learn: '../index.html#ch2',
    kp: ['结构和放大条件', '电流分配和 β', '特性曲线', '三种工作状态', '管脚和管型判别', '极限参数', '温度影响', '开关应用'],
    sum: '发射结正偏、集电结反偏才放大；放大区 I_C = β·I_B，饱和区 I_C 由外电路决定。',
    sumS: '手柄拧一点，大水管跟着开很多；可水泵和水管就那么大，开到底以后再拧也没用。',
    cheat: [
      ['I_E = I_B + I_C', '任何工作区都成立（节点电流）'],
      ['I_C = β·I_B + I_{CEO}，α = β / (1 + β)', '只在放大区；德国教材直流值记 B、交流值记 β，英美记 h_{FE}、h_{fe}'],
      ['I_{CEO} = (1 + β)·I_{CBO}', '穿透电流，随温度很快变大'],
      ['r_{ce} ≈ U_A / I_C', '厄利效应：放大区曲线略微上翘'],
      ['I_B > I_{BS} = (V_{CC} − U_{CES}) / (β·R_C) → 饱和', '做开关时让 I_B = 2 ~ 5 倍 I_{BS}'],
      ['I_C ≤ I_{CM}，U_{CE} ≤ U_{(BR)CEO}，I_C·U_{CE} ≤ P_{CM}', '三条都满足才安全；高温下 P_{CM} 要降额'],
      ['U_{BE}: −2 mV/K；β: +0.5 ~ 1 %/K；I_{CBO}: 每 10 K 翻倍', '三项都让 I_C 变大']
    ]
  });

  /* ---------- 图 ---------- */
  const ampsFig = (el, v) => {
    const S = Sch(el, { w: 24, h: 13.5, min: 11, gnd: [[14, 12]], wires: [[[4, 7], [5, 7]], [[9, 7], [10, 7]], [[13, 7], [14, 7]], [[16, 2], [20, 2]], [[4, 12], [20, 12]]],
      parts: [{ id: 'Vb', k: 'V', at: [4, 7, 4, 12], l: 'V_{BB}', v: 3, side: -1 }, { id: 'RB', k: 'R', at: [5, 7, 9, 7], l: 'R_B', v: 2.3 / (v.IB * 1e-6) }, { id: 'Ab', k: 'A', at: [10, 7, 13, 7], l: 'I_B', txt: v.IB + ' µA' },
        { id: 'T', k: 'NPN', at: [14, 7], l: '', beta: v.IC * 1000 / v.IB }, { id: 'Ac', k: 'A', at: [16, 2, 16, 5], l: 'I_C', txt: v.IC + ' mA' }, { id: 'Ae', k: 'A', at: [16, 9, 16, 12], l: 'I_E', txt: '?' }, { id: 'Vc', k: 'V', at: [20, 2, 20, 12], l: 'V_{CC}', txt: '12 V', v: 12 }] });
    S.solve();
    return { step: i => { if (i >= 2) S.label('Ae', f(v.IC + v.IB / 1000, 2) + ' mA'); S.light([['Ac', 'Ab'], ['Ac', 'Ab'], ['Ae'], ['T']][i] || []); }, tick: dt => S.tick(dt) };
  };

  const pinsFig = (el, v) => Fig.draw(el, 230, (x, w, h, i) => {
    const P = v.V, max = Math.max(...P), min = Math.min(...P, 0), Y = u => 206 - (u - min) / (max - min) * 180, ax = 46;
    U.arrow(x, ax, 214, ax, 8, C.line, 1.5); U.text(x, 'U / V', ax + 8, 12, C.mut, 'left', 12);
    U.text(x, '0', ax - 8, Y(0), C.mut, 'right', 12);
    const role = [v.b, v.c, v.e], name = j => i >= 1 && j === v.c ? 'C' : i >= 2 && j === v.b ? 'B' : i >= 2 && j === v.e ? 'E' : '';
    /* 两个靠得很近的电位，标签上下错开 */
    const ys = P.map(u => Y(u)), lab = ys.slice(), ord = [0, 1, 2].sort((a, b) => ys[a] - ys[b]);
    for (let n = 1; n < 3; n++) if (lab[ord[n]] - lab[ord[n - 1]] < 20) lab[ord[n]] = lab[ord[n - 1]] + 20;
    P.forEach((u, j) => {
      const y = ys[j], col = i >= 1 && j === v.c ? C.gold : i >= 0 && j !== v.c ? C.blue : C.ink;
      x.save(); x.strokeStyle = col; x.lineWidth = 2.5; x.beginPath(); x.moveTo(ax - 5, y); x.lineTo(ax + 34, y); x.lineTo(ax + 48, lab[j]); x.stroke(); x.restore();
      U.text(x, PIN[j] + '  ' + u + ' V' + (name(j) ? '  → ' + name(j) : ''), ax + 54, lab[j], col, 'left', 14, 700);
    });
    if (i >= 0) U.text(x, $t`差 ${f(Math.abs(P[v.b] - P[v.e]), 1)} V`, w - 8, (ys[v.b] + ys[v.e]) / 2, C.blue, 'right', 13, 700);
  });

  const curveFig = (el, v) => {
    const I0 = v.be * v.IB / 1000, ic = (ib, u) => v.be * ib / 1000 * (1 + u / v.UA) * (1 - Math.exp(-u / 0.12)), top = I0 * 1.55;
    return Fig.plot(el, {
      h: 280, xr: [0, 12], yr: [0, top], xlabel: 'u_{CE} / V', ylabel: 'i_C / mA',
      draw(x, F, i) {
        const list = [v.IB / 2, v.IB, v.IB * 1.3];
        F.clip(); list.forEach(ib => U.path(x, F, Fig.pts(0, 12, u => ic(ib, u), 300), ib === v.IB ? C.blue : C.mut, ib === v.IB ? 2.6 : 1.4));
        if (i >= 1) U.path(x, F, [[2, ic(v.IB, 2)], [10, ic(v.IB, 2)], [10, ic(v.IB, 10)]], C.gold, 2, [4, 3]);
        if (i >= 2) U.path(x, F, [[0, I0], [12, ic(v.IB, 12)]], C.red, 1.6, [6, 4]); F.unclip();
        list.forEach(ib => Fig.tag(x, f(ib, 0) + ' µA', F.X(11.9), F.Y(ic(ib, 11.5)) - 11, ib === v.IB ? C.blue : C.mut, 'right', 11.5));
        [[2, 'A'], [10, 'B']].forEach(([u, n]) => { const y = ic(v.IB, u); U.dot(x, F, u, y, C.ink, 5); Fig.tag(x, n + ' (' + u + ' V, ' + f(y, 3) + ' mA)', F.X(u) - (u > 5 ? 0 : 6), F.Y(y) + 17, C.ink, u > 5 ? 'center' : 'left', 11.5); });
      }
    });
  };

  const tempFig = (el, v) => Fig.draw(el, 210, (x, w, h, i) => {
    const cols = [['β', v.be, v.b2, ''], ['U_{BE}', 0.7, v.ube2, ' V'], ['I_{CEO}', (1 + v.be) * v.Icbo, v.iceo, ' µA']], cw = (w - 8) / 3, base = 172;
    cols.forEach(([n, a, b, u], j) => {
      const cx = 4 + cw * j + cw / 2, m = Math.max(a, b), H = q => q / m * 118, d = j === 0 ? 0 : j === 1 ? 3 : 1;
      U.text(x, n, cx, 14, C.ink, 'center', 14, 800);
      [[a, -1, C.blue, '25 °C'], [b, 1, C.red, v.T + ' °C']].forEach(([q, s, col, lab], m2) => {
        const bx = cx + (s < 0 ? -34 : 4), show = m2 === 0 || i >= j;
        if (show) { x.save(); x.fillStyle = col; x.globalAlpha = 0.85; x.fillRect(bx, base - H(q), 30, H(q)); x.restore(); U.text(x, f(q, j === 1 ? 2 : d === 1 && q < 100 ? 1 : 0), bx + 15, base - H(q) - 10, col, 'center', 11.5, 700); }
        else U.text(x, '?', bx + 15, base - 18, col, 'center', 15, 800);
        U.text(x, lab, bx + 15, base + 12, col, 'center', 11);
      });
      U.text(x, u.trim(), cx, base + 30, C.mut, 'center', 11);
    });
    x.save(); x.strokeStyle = C.line; x.beginPath(); x.moveTo(4, base); x.lineTo(w - 4, base); x.stroke(); x.restore();
  });

  const invFig = (el, v) => Fig.stack(el, [
    d => { const S = Sch(d, { w: 22, h: 13, min: 11, vmax: v.Vcc, gnd: [[13, 12]], wires: [[[4, 7], [6, 7]], [[11, 7], [12, 7]], [[14, 2], [19, 2]], [[4, 12], [19, 12]], [[14, 9], [14, 12]], [[14, 5], [16, 5]]],
        parts: [{ id: 'Vi', k: 'V', at: [4, 7, 4, 12], l: 'u_I', txt: v.Ui + ' V', v: v.Ui, side: -1 }, { id: 'RB', k: 'R', at: [6, 7, 11, 7], l: 'R_B', txt: v.RB + ' kΩ', v: k(v.RB) }, { id: 'T', k: 'NPN', at: [12, 7], l: '', beta: v.be },
          { id: 'RC', k: 'R', at: [14, 2, 14, 5], l: 'R_C', txt: v.RC + ' kΩ', v: k(v.RC) }, { id: 'V', k: 'V', at: [19, 2, 19, 12], l: 'V_{CC}', txt: v.Vcc + ' V', v: v.Vcc }],
        notes: [{ id: 'uo', at: [16.3, 5], t: '', an: 'start', cls: 'b' }] });
      const set = u => { S.set({ Vi: u }); S.label('Vi', f(u, 2) + ' V'); const r = S.solve(); if (r.ok) S.note('uo', 'u_O = ' + f(r.v(S.node([14, 5])), 2) + ' V'); };
      set(v.Ui);
      return { step: i => { set(i === 2 ? v.Umin : v.Ui); S.light([['T'], ['RC'], ['RB'], ['T']][i] || []); }, tick: dt => S.tick(dt) }; },
    d => Fig.plot(d, {
      h: 220, xr: [0, v.Vcc], yr: [-v.Vcc * 0.14, v.Vcc * 1.12], xlabel: 'u_I / V', ylabel: 'u_O / V',
      draw(x, F, i) {
        const uo = u => { const ib = Math.max(0, (u - 0.7) / v.RB); return Math.max(0.3, v.Vcc - v.be * ib * v.RC); };
        F.clip(); U.path(x, F, Fig.pts(0, v.Vcc, uo, 400), C.blue, 2.6); F.unclip();
        U.vline(x, F, 0.7, C.mut, [3, 3], 1); if (i >= 2) U.vline(x, F, v.Umin, C.gold, [3, 3], 1.6);
        const u = i === 2 ? v.Umin : v.Ui; if (i >= 0) U.dot(x, F, u, uo(u), C.red, 6);
        if (i >= 3) { Fig.tag(x, '截止', F.X(0.35), F.Y(v.Vcc) + 13, C.ink, 'center', 11.5); Fig.tag(x, '放大', F.X((0.7 + v.Umin) / 2) + 16, F.Y(v.Vcc * 0.62), C.ink, 'left', 11.5); Fig.tag(x, '饱和', F.X((v.Umin + v.Vcc) / 2), F.Y(0.3) - 13, C.ink, 'center', 11.5); }
      }
    })
  ]);

  /* 继电器驱动：mode 'ok' 完整；'e' 发射极悬空；'c' 集电极虚焊；'coil' 线圈断线；'rev' 续流二极管接反；'pd' 缺下拉电阻（IO 高阻） */
  const relaySch = (el, v, mode, volt) => {
    const open = (id, at, l) => ({ id, k: 'O', at, l });
    const parts = [mode === 'pd' ? open('Vi', [4, 9, 4, 14], '高阻') : { id: 'Vi', k: 'V', at: [4, 9, 4, 14], l: 'IO', txt: v.Vio + ' V', v: v.Vio, side: -1 },
      { id: 'RB', k: 'R', at: [6, 9, 10, 9], l: 'R_B', txt: v.RBt, v: v.RBv }, { id: 'T', k: 'NPN', at: [11, 9], l: 'T', beta: v.bmin },
      mode === 'coil' ? open('K', [13, 2, 13, 6], '断线') : { id: 'K', k: 'R', at: [13, 2, 13, 6], l: '线圈', txt: v.Rc + ' Ω', v: v.Rc, side: -1 },
      { id: 'D', k: 'D', at: mode === 'rev' ? [17, 2, 17, 6] : [17, 6, 17, 2], l: 'D' },
      { id: 'V', k: 'V', at: [22, 2, 22, 14], l: 'V_{CC}', txt: v.Vcc + ' V', v: v.Vcc }];
    if (mode === 'c') parts.push(open('Xc', [13, 6, 13, 7], ''));
    if (mode === 'e') parts.push(open('Xe', [13, 11, 13, 14], '虚焊'));
    const wires = [[[4, 9], [6, 9]], [[10, 9], [11, 9]], [[13, 2], [22, 2]], [[4, 14], [22, 14]], [[13, 6], [17, 6]]];
    if (mode !== 'c') wires.push([[13, 6], [13, 7]]);
    if (mode !== 'e') wires.push([[13, 11], [13, 14]]);
    const S = Sch(el, { w: 25.5, h: 15, min: 10.5, vmax: v.Vcc, gnd: [[8, 14]], wires, parts, notes: volt ? [{ id: 'ub', at: [8.5, 11.2], t: '', an: 'middle', cls: 'b' }, { id: 'uc', at: [14.5, 7.2], t: '', an: 'start', cls: 'b' }] : [] });
    return S;
  };

  const relayFig = (el, v) => {
    const vv = { ...v, RBt: '?', RBv: v.RB * 1000, Rc: v.Rcoil };
    return Fig.stack(el, [
      d => { const S = relaySch(d, vv, 'ok'); S.solve(); return { step: i => { if (i >= 1) { S.label('RB', f(v.RB, 2) + ' kΩ'); } S.solve(); S.light([['K', 'T'], ['RB'], ['T'], ['D', 'K']][i] || []); }, tick: dt => S.tick(dt) }; },
      d => Fig.plot(d, {
        h: 200, xr: [0, 10], yr: [0, v.Vcc * 4], xlabel: 't', ylabel: 'u_{CE} / V', xticks: [], left: 40,
        draw(x, F, i) {
          if (i < 3) { Fig.tag(x, '走到第 4 步：看关断瞬间', F.X(5), F.Y(v.Vcc * 2), C.mut, 'center'); return; }
          const clamp = v.Vcc + 0.7, no = t => t < 3 ? 0.3 : v.Vcc + v.Vcc * 5 * Math.exp(-(t - 3) / 0.45), yes = t => t < 3 ? 0.3 : t < 7 ? clamp : v.Vcc;
          F.clip(); U.path(x, F, Fig.pts(0, 10, no, 500), C.red, 2, [6, 4]); U.path(x, F, Fig.pts(0, 10, yes, 500), C.blue, 2.8); F.unclip();
          U.hline(x, F, v.Vcc, C.mut, [3, 3], 1);
          Fig.tag(x, '没有二极管：尖峰', F.X(3.6), F.Y(v.Vcc * 3.5), C.red);
          Fig.tag(x, $t`有二极管：钳在 ${f(clamp, 1)} V`, F.X(3.6), F.Y(v.Vcc * 1.65), C.blue);
          Fig.tag(x, '关断', F.X(3), F.Y(v.Vcc * 3.85), C.ink, 'center');
        }
      })
    ]);
  };

  const soaFig = (el, v) => Fig.plot(el, {
    h: 290, xr: [0, v.UBR * 1.3], yr: [-v.ICM * 0.12, v.ICM * 1.25], xlabel: 'u_{CE} / V', ylabel: 'i_C / mA', left: 46,
    draw(x, F, i) {
      const PT = v.PCM - v.d * (v.Th - 25), lim = (u, P) => Math.min(v.ICM, P / u);
      const P = []; for (let u = 0.05; u <= v.UBR; u += v.UBR / 400) P.push([u, lim(u, v.PCM)]);
      x.save(); x.globalAlpha = 0.14; U.fillPath(x, F, [[0.05, v.ICM], ...P, [v.UBR, v.PCM / v.UBR]], C.blue, 0); x.restore();
      F.clip(); U.path(x, F, P, C.blue, 2.4); U.path(x, F, [[v.UBR, 0], [v.UBR, v.PCM / v.UBR]], C.blue, 2.4);
      if (i >= 2) { const Q = []; for (let u = 0.05; u <= v.UBR; u += v.UBR / 400) Q.push([u, lim(u, PT)]); U.path(x, F, Q, C.red, 2.2, [6, 4]); }
      F.unclip();
      Fig.tag(x, 'I_{CM}', F.X(0) + 8, F.Y(v.ICM) - 11, C.blue);
      Fig.tag(x, 'P_{CM}', F.X(v.PCM / v.ICM * 2.2), F.Y(v.ICM / 2.2) - 12, C.blue);
      U.vline(x, F, v.UBR, C.blue, [3, 4], 1.2); Fig.tag(x, 'U_{(BR)CEO}', F.X(v.UBR) - 6, F.Y(v.ICM * 0.62), C.blue, 'right', 11.5);
      v.pt.forEach(([u, c], j) => { const bad = (u > v.UBR) || u * c > v.PCM; U.dot(x, F, u, c, i >= 1 ? (bad ? C.red : C.ink) : C.ink, 5.5); Fig.tag(x, 'ABC'[j], F.X(u) + 9, F.Y(c) - 9, C.ink); });
      if (i >= 2) { U.vline(x, F, 10, C.gold, [3, 3], 1.4); U.dot(x, F, 10, lim(10, PT), C.gold, 5.5); Fig.tag(x, $t`${v.Th} °C 降额后`, F.X(v.UBR) - 4, F.Y(v.ICM * 0.4), C.red, 'right', 11.5); }
    }
  });

  const meterFig = (el, v) => {
    const npn = v.type === 0;
    const mk = show => {
      el.innerHTML = '';
      const b = v.b, c = v.c, e = v.e, nm = (j, r) => show >= 2 ? PIN[j] + ' ' + r : show >= 1 && r === 'B' ? PIN[j] + ' B' : '?';
      return Sch(el, { w: 18, h: 13.5, min: 12, color: false, dots: false, wires: [[[4, 7], [8, 7]]],
        parts: [{ id: 'Dc', k: 'D', at: npn ? [8, 7, 8, 2] : [8, 2, 8, 7], l: show >= 1 ? '集电结' : '', side: -1 }, { id: 'De', k: 'D', at: npn ? [8, 7, 8, 12] : [8, 12, 8, 7], l: show >= 1 ? '发射结' : '', side: -1 }],
        notes: [{ at: [3.6, 7], t: show >= 1 ? PIN[b] + ' B' : '?', an: 'end', cls: 'b' }, { at: [8, 1], t: nm(c, 'C'), an: 'middle', cls: 'b' }, { at: [8, 13], t: nm(e, 'E'), an: 'middle', cls: 'b' }, { at: [12, 4.5], t: show >= 2 ? f(v.vbc, 2) + ' V' : '', an: 'start', cls: 'blue' }, { at: [12, 9.5], t: show >= 2 ? f(v.vbe, 2) + ' V' : '', an: 'start', cls: 'red' }] });
    };
    let n = -1, S = mk(0);
    return { step: i => { const s = i < 0 ? 0 : i === 0 ? 1 : i === 1 ? 1 : 2; if (s !== n) { n = s; S = mk(s); } S.light([['Dc', 'De'], ['Dc', 'De'], ['De'], ['De']][i] || []); } };
  };

  const lampFig = (el, v) => Fig.stack(el, [
    d => { const S = Sch(d, { w: 20, h: 12, min: 12, vmax: v.Vcc, gnd: [[11, 11]], wires: [[[4, 6], [5, 6]], [[9, 6], [10, 6]], [[12, 1], [17, 1]], [[4, 11], [17, 11]], [[12, 8], [12, 11]]],
        parts: [{ id: 'Vi', k: 'V', at: [4, 6, 4, 11], l: 'u_I', v: 5, side: -1 }, { id: 'RB', k: 'R', at: [5, 6, 9, 6], l: 'R_B', v: 1000 }, { id: 'T', k: 'NPN', at: [10, 6], l: 'T', beta: 100 },
          { id: 'X', k: 'X', at: [12, 1, 12, 4], l: '灯', v: v.RL, pn: v.Vcc * v.Vcc / v.RL }, { id: 'V', k: 'V', at: [17, 1, 17, 11], l: 'V_{CC}', txt: v.Vcc + ' V', v: v.Vcc }] });
      /* 线性工作时用基极电阻控制：取让 U_CE 等于一半电源的阻值 */
      const set = half => { S.set({ RB: half ? (5 - 0.7) / (v.Vcc / 2 / v.RL / 100) : (5 - 0.7) / (3 * (v.Vcc - 0.3) / v.RL / 100) }); S.solve(); };
      set(false);
      return { step: i => { set(i === 1); S.light([['T'], ['T', 'X'], ['T'], ['Vi']][i] || []); }, tick: dt => S.tick(dt) }; },
    d => { const Pm = v.Vcc * v.Vcc / 4 / v.RL; return Fig.plot(d, {
      h: 220, xr: [0, v.Vcc], yr: [-Math.max(Pm, v.PCM) * 0.15, Math.max(Pm, v.PCM) * 1.3], xlabel: 'u_{CE} / V', ylabel: 'P_T / W',
      draw(x, F, i) {
        const P = u => u * (v.Vcc - u) / v.RL;
        F.clip(); U.path(x, F, Fig.pts(0, v.Vcc, P), C.blue, 2.6); F.unclip();
        U.hline(x, F, v.PCM, C.red, [6, 4], 1.6); Fig.tag(x, $t`P_{CM} = ${v.PCM} W`, F.X(v.Vcc) - 4, F.Y(v.PCM) - 11, C.red, 'right');
        if (i >= 0) { U.dot(x, F, 0.3, P(0.3), C.ink, 5.5); Fig.tag(x, '饱和', F.X(0.3) + 9, F.Y(P(0.3)) - 9, C.ink); }
        if (i >= 1) { U.dot(x, F, v.Vcc / 2, Pm, C.gold, 6); Fig.tag(x, $t`半亮：${f(Pm, 2)} W`, F.X(v.Vcc / 2), F.Y(Pm) + 16, C.gold, 'center'); }
      }
    }); }
  ]);

  const faultFig = (el, v) => Fig.views(el, i => ['ok', 'e', 'c', 'coil', 'rev', 'pd'][i + 1] || 'pd', (key, box) => {
    const S = relaySch(box, { ...v, RBt: '1 kΩ', RBv: 1000 }, key, true), r = S.solve();
    const node = q => r.v(S.node(q));
    if (key !== 'pd' && key !== 'rev' && r.ok) { S.note('ub', 'U_B = ' + f(node('T.b'), 1) + ' V'); S.note('uc', 'U_C = ' + f(node([13, 6]), 1) + ' V'); }
    const hl = { ok: [], e: ['Xe'], c: ['T'], coil: ['K'], rev: ['D'], pd: ['RB', 'T'] }[key];
    return { step: () => S.light(hl), tick: dt => { if (key !== 'rev') S.tick(dt); } };
  });

  Drill.add('ch2', [
    /* ---------- 基础 ---------- */
    {
      id: 'amps', lv: 1, kp: ['电流分配和 β', '结构和放大条件'], t: '从两个电流表读数求 β、α、I_E',
      vars: { IB: [30, 25, 40], IC: [2.88, 3, 3.2], IB2: [40, 35, 50], IC2: [3.86, 4.23, 4.05] },
      calc: v => { const b = v.IC * 1000 / v.IB; return { b, ac: (v.IC2 - v.IC) * 1000 / (v.IB2 - v.IB), al: b / (1 + b), IE: v.IC + v.IB / 1000 }; },
      stem: v => $t`放大状态的 NPN 管：I_B = ${v.IB} µA 时 I_C = ${v.IC} mA；基极电流加到 ${v.IB2} µA，I_C 变为 ${v.IC2} mA。求直流 β、交流 β（用变化量）、α 和第一组状态下的 I_E。`,
      fig: ampsFig,
      ask: [{ l: $t('直流') + ' β =', a: v => v.b, u: '' }, { l: $t('交流') + ' β =', a: v => v.ac, u: '' }, { l: 'α =', a: v => v.al, u: '', tol: 0.003 }, { l: 'I_E =', a: v => v.IE, u: 'mA', tol: 0.003 },
        { q: '基区为什么要做得很薄、掺杂很轻', o: ['让注入的电子来不及复合就到达集电结', '让基极电阻尽量小', '让集电结能承受更高电压'], a: 0, why: ['', '掺杂轻反而让基区电阻变大，这是为放大付出的代价。', '耐压主要靠集电区掺杂轻、集电结面积大。'] }],
      hint: ['β 是"输出电流比输入电流"，单位要先统一。', '节点电流定律对三极管整体也成立。'],
      sol: [
        ['直流 β：两个静态值相除', v => $t`先把单位统一成 mA 或 µA：<span class="f">β = I_C / I_B = ${v.IC} mA / ${v.IB} µA = ${f(v.b, 0)}</span>德国教材把它记作 B，英美记作 h_{FE}。`],
        ['交流 β：变化量相除', v => $t`放大看的是变化量：<span class="f">β = ΔI_C / ΔI_B = (${v.IC2} − ${v.IC}) mA / (${v.IB2} − ${v.IB}) µA = ${f(v.ac, 0)}</span>两个 β 很接近，手算时通常不区分。`],
        ['α 和 I_E', v => $t`整只管子看成一个节点，流出发射极的等于流进基极和集电极的和：<span class="f">I_E = I_B + I_C = ${f(v.IE, 3)} mA</span><span class="f">α = I_C / I_E = β / (1 + β) = ${f(v.b, 0)} / ${f(v.b + 1, 0)} = ${f(v.al, 4)}</span>`],
        ['联系到内部', v => $t`发射区发射的电子里，约 ${f(v.al * 100, 1)} % 穿过薄基区被集电结收走，不到 ${f((1 - v.al) * 100 + 0.05, 1)} % 在基区复合，复合掉的部分由基极电流补充。这就是"小电流控大电流"的来历。`]
      ],
      chk: 'α 一定略小于 1，I_E 一定略大于 I_C；算反了马上能看出来。',
      way: '三个电流知道两个就能求第三个；β、α 之间用 α = β/(1+β) 换算。',
      trap: '把 µA 和 mA 直接相除，得到 0.096 之类的数。'
    },
    {
      id: 'pins', lv: 1, kp: ['管脚和管型判别', '结构和放大条件'], t: '量出三个电位，认出 B、C、E',
      vars: { V: [[2.5, 9, 3.2], [11.3, 4, 12], [5.8, 1, 6]], type: [0, 2, 3], b: [2, 0, 0], c: [1, 1, 1], e: [0, 2, 2] },
      stem: v => $t`一只工作在放大状态的三极管，三个管脚对地电位：① ${v.V[0]} V，② ${v.V[1]} V，③ ${v.V[2]} V。它是什么管型、什么材料？哪个脚是 B、哪个是 E？`,
      fig: pinsFig,
      ask: [{ q: '管型和材料', o: ['NPN 硅管', 'NPN 锗管', 'PNP 硅管', 'PNP 锗管'], a: v => v.type, why: ['先找相差约 0.7 V 或 0.2 V 的两个脚，再看剩下那个脚最高还是最低。', '先找相差约 0.7 V 或 0.2 V 的两个脚，再看剩下那个脚最高还是最低。', '先找相差约 0.7 V 或 0.2 V 的两个脚，再看剩下那个脚最高还是最低。', '先找相差约 0.7 V 或 0.2 V 的两个脚，再看剩下那个脚最高还是最低。'] },
        { q: '基极是', o: PIN, a: v => v.b, why: ['放大时基极电位夹在另外两个中间。', '放大时基极电位夹在另外两个中间。', '放大时基极电位夹在另外两个中间。'] }, { q: '发射极是', o: PIN, a: v => v.e, why: ['发射极和基极只差一个结压降。', '发射极和基极只差一个结压降。', '发射极和基极只差一个结压降。'] }],
      hint: ['放大时发射结正偏：B、E 之间只差一个结压降。', 'NPN 放大时 U_C > U_B > U_E；PNP 全部反过来。'],
      sol: [
        ['找只差一个结压降的两个脚', v => $t`${PIN[v.b]} 和 ${PIN[v.e]} 只差 ${f(Math.abs(v.V[v.b] - v.V[v.e]), 1)} V，它们是 B 和 E（还不知道谁是谁）。差约 0.7 V 是硅管，约 0.2 V 是锗管。`],
        ['剩下的脚是集电极，看它高低定管型', v => $t`${PIN[v.c]} 是 C。它的电位最${v.type < 2 ? $t('高') : $t('低')}，所以是 ${v.type < 2 ? 'NPN' : 'PNP'} 管：集电结要反偏，NPN 的集电极必须接高电位，PNP 必须接低电位。`],
        ['按发射结正偏区分 B 和 E', v => v.type < 2 ? $t`NPN 发射结正偏要求 U_B > U_E：电位高的 ${PIN[v.b]} 是 B，${PIN[v.e]} 是 E。` : $t`PNP 发射结正偏要求 U_E > U_B：电位高的 ${PIN[v.e]} 是 E，${PIN[v.b]} 是 B。`]
      ],
      chk: '放大状态下基极电位一定排在中间。认出来以后按大小排一遍：NPN 是 C > B > E，PNP 是 E > B > C。',
      way: '找相差一个结压降的两脚 → 第三脚是 C → C 最高为 NPN、最低为 PNP → 按发射结正偏分出 B、E。',
      trap: '一看电位都是正的就认定是 NPN。管型由相对高低决定，不看正负号。'
    },
    {
      id: 'curve', lv: 1, kp: ['特性曲线', '电流分配和 β'], t: '从输出特性读 β 和输出电阻',
      vars: { be: [100, 150, 80], UA: [100, 80, 120], IB: [20, 30, 40] },
      calc: v => { const I0 = v.be * v.IB / 1000, iA = +(I0 * (1 + 2 / v.UA)).toFixed(3), iB = +(I0 * (1 + 10 / v.UA)).toFixed(3), r = 8 / (iB - iA); return { iA, iB, bA: iA * 1000 / v.IB, r, Ua: r * iA - 2 }; },
      stem: v => $t`图中蓝线是 I_B = ${v.IB} µA 的输出特性。A、B 两点的数值标在图上。求 A 点的 β（= i_C / i_B）、管子的输出电阻 r_{ce}，并估计厄利电压 U_A。`,
      fig: curveFig,
      ask: [{ l: 'β =', a: v => v.bA, u: '' }, { l: 'r_{ce} =', a: v => v.r, u: 'kΩ', tol: 0.03 }, { l: 'U_A =', a: v => v.Ua, u: 'V', tol: 0.05 }],
      hint: ['放大区的曲线几乎水平，但略微上翘。', 'r_{ce} 是曲线斜率的倒数：Δu_{CE} / Δi_C。', '把直线往左延长到 i_C = 0，交点在 −U_A。'],
      sol: [
        ['读 A 点求 β', v => $t`<span class="f">β = i_C / i_B = ${v.iA} mA / ${v.IB} µA = ${f(v.bA, 1)}</span>`],
        ['用两点的斜率求 r_{ce}', v => $t`同一条曲线上，u_{CE} 增加 8 V，电流只多了一点点：<span class="f">r_{ce} = Δu_{CE} / Δi_C = (10 − 2) V / (${v.iB} − ${v.iA}) mA = ${f(v.r, 1)} kΩ</span>几十千欧，说明放大区的管子像一个电流源。`],
        ['向左延长求厄利电压', v => $t`直线过 A 点，斜率 1/r_{ce}，和横轴交于 −U_A：<span class="f">U_A = r_{ce}·i_{C,A} − u_{CE,A} = ${f(v.r, 1)} × ${v.iA} − 2 = ${f(v.Ua, 0)} V</span>手算时常用 r_{ce} ≈ U_A / I_C。`],
        ['什么时候要管 r_{ce}', 'R_C 只有几千欧时，r_{ce} 并在旁边影响不到一成，可以忽略；用电流源做负载的集成电路里，r_{ce} 直接决定增益。英美教材写 r_o。']
      ],
      chk: '把 A 点和 B 点的 i_C 代回 i_C = β_0·I_B·(1 + u_{CE}/U_A)，两个点都应该对得上。',
      way: '竖着看两条曲线的间距得 β，横着看一条曲线的坡度得 r_{ce}。',
      trap: '把斜率算成电阻：Δi/Δu 是电导，r_{ce} 要倒过来。'
    },
    {
      id: 'temp', lv: 1, kp: ['温度影响', '电流分配和 β'], t: '管子热了，三个参数怎么变',
      vars: { be: [100, 80, 150], T: [75, 65, 85], Icbo: [0.1, 0.05, 0.02] },
      calc: v => { const d = v.T - 25, b2 = v.be * (1 + 0.01 * d), ub = 0.7 - 0.002 * d, i2 = v.Icbo * Math.pow(2, d / 10); return { b2, ube2: ub, iceo: (1 + b2) * i2, icbo2: i2 }; },
      stem: v => $t`一只硅管 25 °C 时 β = ${v.be}，U_{BE} = 0.7 V，I_{CBO} = ${v.Icbo} µA。按每升 1 K：β 增加 25 °C 时值的 1 %、U_{BE} 降 2 mV；I_{CBO} 每 10 K 翻倍。求 ${v.T} °C 时的 β、U_{BE} 和穿透电流 I_{CEO}。`,
      fig: tempFig,
      ask: [{ l: 'β =', a: v => v.b2, u: '' }, { l: 'U_{BE} =', a: v => v.ube2, u: 'V', tol: 0.005 }, { l: 'I_{CEO} =', a: v => v.iceo, u: 'µA', tol: 0.03 },
        { q: '这三个变化对固定偏置电路的 I_C 合起来是', o: ['都让 I_C 变大', '互相抵消', '都让 I_C 变小'], a: 0, why: ['', '三项方向相同，没有谁在抵消。', 'β 大、U_{BE} 小、漏电大，每一项都让电流更大。'] }],
      hint: ['温差是多少开尔文？', 'I_{CEO} = (1 + β)·I_{CBO}，两个因子都要用高温值。'],
      sol: [
        ['β 随温度增大', v => $t`温差 ${v.T - 25} K：<span class="f">β = ${v.be} × (1 + 0.01 × ${v.T - 25}) = ${f(v.b2, 0)}</span>`],
        ['U_{BE} 下降', v => $t`<span class="f">U_{BE} = 0.7 − 0.002 × ${v.T - 25} = ${f(v.ube2, 2)} V</span>同样的基极电路，这会让基极电流变大。`],
        ['漏电流增长得最猛', v => $t`<span class="f">I_{CBO} = ${v.Icbo} × 2^{${f((v.T - 25) / 10, 0)}} = ${f(v.icbo2, 2)} µA，I_{CEO} = (1 + β)·I_{CBO} = ${f(v.iceo, 0)} µA</span>基区把 I_{CBO} 当成了基极电流一起放大。`],
        ['对电路意味着什么', '三项叠加，Q 点往饱和方向漂。所以实用电路要靠负反馈稳定工作点（第 5 章的分压偏置），而不是指望管子参数不变。']
      ],
      chk: v => $t`I_{CEO} 从 ${f((1 + v.be) * v.Icbo, 1)} µA 涨到 ${f(v.iceo, 0)} µA，是三项里倍数最大的；不过硅管的绝对值仍然很小。`,
      way: '温度题记三件事：U_{BE} 降、β 升、漏电翻倍，三者同向。',
      trap: '把"β 增加 1 %/K"当成复利连乘，或者把 ℃ 的数值直接当温差。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'region', lv: 2, kp: ['三种工作状态', '开关应用'], t: '输入从低到高，管子经过哪三个区',
      vars: { Vcc: [5, 12, 9], RB: [47, 100, 68], RC: [2, 3, 2.2], be: [80, 100, 120], Ui: [1.5, 3, 1.8] },
      calc: v => { const IB = (v.Ui - 0.7) / v.RB * 1000, IC = v.be * IB / 1000, ICS = (v.Vcc - 0.3) / v.RC; return { IB, IC, Uo: v.Vcc - IC * v.RC, ICS, Umin: 0.7 + v.RB * ICS / v.be }; },
      stem: v => $t`V_{CC} = ${v.Vcc} V，R_C = ${v.RC} kΩ，R_B = ${v.RB} kΩ，β = ${v.be}，U_{BE} = 0.7 V，U_{CES} = 0.3 V。① u_I = 0 时 u_O 多少？② u_I = ${v.Ui} V 时 u_O 多少？③ 要让管子饱和，u_I 至少多高？`,
      fig: invFig,
      ask: [{ l: 'u_O (u_I = 0) =', a: v => v.Vcc, u: 'V' }, { l: v => 'u_O (u_I = ' + v.Ui + ' V) =', a: v => v.Uo, u: 'V', tol: 0.03 }, { l: 'u_{I,min} =', a: v => v.Umin, u: 'V' },
        { q: '用它做开关（反相器）时，输入应该停在', o: ['只在低电平和"足够高"两处，快速跨过中间', '中间的放大区，灵敏度高', '哪里都可以'], a: 0, why: ['', '停在中间，输出是半高不低的电压，管子还白白发热。', '中间区域的输出既不是逻辑 0 也不是逻辑 1。'] }],
      hint: ['三步：发射结通不通 → 按放大算 → 检查 U_{CE} 还够不够。', '临界饱和：β·I_B = I_{CS} = (V_{CC} − U_{CES}) / R_C。'],
      sol: [
        ['u_I = 0：截止', v => $t`发射结没有正偏，I_B = 0、I_C ≈ 0，R_C 上没有压降：<span class="f">u_O = V_{CC} = ${v.Vcc} V</span>`],
        ['中间电压：先假设放大', v => $t`<span class="f">I_B = (${v.Ui} − 0.7) / ${v.RB} kΩ = ${f(v.IB, 1)} µA，I_C = β·I_B = ${f(v.IC, 2)} mA</span><span class="f">u_O = ${v.Vcc} − ${f(v.IC, 2)} × ${v.RC} = ${f(v.Uo, 2)} V > 0.3 V</span>假设成立，在放大区。`],
        ['求饱和的门槛', v => $t`管子最多让 R_C 通过 I_{CS} = ${f(v.ICS, 2)} mA。要达到它：<span class="f">u_I ≥ 0.7 + R_B·I_{CS}/β = 0.7 + ${v.RB} × ${f(v.ICS, 2)} / ${v.be} = ${f(v.Umin, 2)} V</span>`],
        ['看整条传输特性', '低于 0.7 V 是截止，输出高；高于门槛是饱和，输出低；中间一段陡坡是放大区。放大电路要停在陡坡上，开关电路要躲开它。']
      ],
      chk: v => $t`u_{I,min} 处用放大区公式算出的 u_O 正好等于 U_{CES}，两段曲线接得上。`,
      way: '判断状态永远三步：发射结 → 假设放大 → 验证 U_{CE}。',
      trap: '看到 u_I 高于 0.7 V 就说"导通 = 饱和"。导通只是第一关，饱和还要基极电流够大。'
    },
    {
      id: 'relay', lv: 2, kp: ['开关应用', '极限参数'], t: '单片机通过三极管驱动继电器',
      vars: { Vcc: [24, 12, 24], Rcoil: [480, 160, 960], bmin: [60, 80, 50], Vio: [3.3, 5, 3.3] },
      calc: v => { const IC = (v.Vcc - 0.3) / v.Rcoil * 1000, IB = 3 * IC / v.bmin; return { IC, IB, RB: (v.Vio - 0.7) / IB, PT: 0.3 * IC }; },
      stem: v => $t`${v.Vio} V 单片机控制一只 ${v.Vcc} V 继电器，线圈电阻 ${v.Rcoil} Ω。三极管 β_{min} = ${v.bmin}，U_{CES} = 0.3 V。要求基极电流是临界饱和值的 3 倍。求线圈电流、基极电阻 R_B 和导通时管子的功耗。`,
      fig: relayFig,
      ask: [{ l: 'I_C =', a: v => v.IC, u: 'mA' }, { l: 'R_B =', a: v => v.RB, u: 'kΩ', tol: 0.03 }, { l: 'P_T =', a: v => v.PT, u: 'mW' },
        { q: '线圈两端并的二极管起什么作用', o: ['限制线圈电流', '关断时给线圈电流一条回路，不让集电极电压冲高', '防止电源接反'], a: 1, why: ['导通时它反偏，根本没有电流。', '', '它并在线圈上，管不了电源的极性。'] }],
      hint: ['先看输出回路：饱和时电流由线圈电阻决定。', '留 3 倍余量是为了 β 偏小、低温时仍然饱和。'],
      sol: [
        ['由负载定 I_C', v => $t`管子饱和后相当于闭合的开关：<span class="f">I_C = (V_{CC} − U_{CES}) / R = (${v.Vcc} − 0.3) / ${v.Rcoil} = ${f(v.IC, 1)} mA</span>`],
        ['按最小 β 加过驱动定 R_B', v => $t`临界值 I_C/β_{min}，再乘 3：<span class="f">I_B = 3 × ${f(v.IC, 1)} / ${v.bmin} = ${f(v.IB, 2)} mA</span><span class="f">R_B = (${v.Vio} − 0.7) V / ${f(v.IB, 2)} mA = ${f(v.RB, 2)} kΩ</span>取不超过它的标准值，同时确认单片机引脚给得出这么大的电流。`],
        ['算功耗', v => $t`<span class="f">P_T ≈ U_{CES}·I_C = 0.3 V × ${f(v.IC, 1)} mA = ${f(v.PT, 0)} mW</span>很小。这就是开关工作省电的原因。`],
        ['续流二极管不能省', v => $t`线圈是电感，电流不能突变。管子一关，电流找不到路，集电极电压会冲到远高于 ${v.Vcc} V，超过 U_{(BR)CEO} 就击穿。二极管让电流在线圈里打个圈慢慢消掉，集电极最高只到 V_{CC} + 0.7 V。`]
      ],
      chk: v => $t`I_B·β_{min} = ${f(v.IB * v.bmin, 0)} mA，远大于需要的 ${f(v.IC, 0)} mA，最差的管子也能饱和。`,
      way: '开关电路设计：负载定 I_C → β_{min} 和过驱动定 I_B → 定 R_B → 查极限参数 → 感性负载加续流。',
      trap: '用典型 β 设计。手册里 β 的下限可能只有典型值的一半，低温下更小。'
    },
    {
      id: 'soa', lv: 2, kp: ['极限参数', '温度影响'], t: '对着数据手册查：工作点安全吗',
      vars: { PCM: [625, 500, 1000], ICM: [500, 100, 800], UBR: [25, 45, 40], d: [5, 4, 8], Th: [70, 85, 60], pt: [[[2, 300], [10, 100], [30, 10]], [[20, 40], [50, 5], [4, 90]], [[45, 10], [1, 700], [12, 150]]] },
      calc: v => { const PT = v.PCM - v.d * (v.Th - 25), code = ([u, c]) => u > v.UBR ? 2 : u * c > v.PCM ? 1 : 0; return { PT, Imax: Math.min(v.ICM, PT / 10), s0: code(v.pt[0]), s1: code(v.pt[1]), s2: code(v.pt[2]) }; },
      stem: v => $t`数据手册（25 °C）：P_{CM} = ${v.PCM} mW，I_{CM} = ${v.ICM} mA，U_{(BR)CEO} = ${v.UBR} V；环境温度超过 25 °C 每升 1 K，P_{CM} 降 ${v.d} mW。① 图中 A(${v.pt[0][0]} V, ${v.pt[0][1]} mA)、B(${v.pt[1][0]} V, ${v.pt[1][1]} mA)、C(${v.pt[2][0]} V, ${v.pt[2][1]} mA) 在 25 °C 下是否安全？② ${v.Th} °C 时，U_{CE} = 10 V 最多允许多大的 I_C？`,
      fig: soaFig,
      ask: [0, 1, 2].map(j => ({ q: 'ABC'[j] + ':', o: ['安全', '超过 P_{CM}', '超过 U_{(BR)CEO}'], a: v => v['s' + j], why: ['两条都查一遍：电压超没超，乘积超没超。', '把这一点的电压和电流乘起来，和 P_{CM} 比。', '看这一点的电压和 U_{(BR)CEO} 比。'] })).concat([{ l: 'I_{C,max} =', a: v => v.Imax, u: 'mA' }]),
      hint: ['功耗 = U_{CE} × I_C（基极那一点可以忽略）。', '降额是从 25 °C 起算的温差。'],
      sol: [
        ['认出三条边界', '电流一条水平线 I_{CM}，电压一条竖线 U_{(BR)CEO}，功耗是一条双曲线 I_C = P_{CM} / U_{CE}。三条围起来的区域才能用。'],
        ['逐点检查', v => { const t = j => $t`${'ABC'[j]}：${v.pt[j][0]} V × ${v.pt[j][1]} mA = ${v.pt[j][0] * v.pt[j][1]} mW，${[$t('在边界内'), $t('功耗超了'), $t('电压超了（功耗小也不行）')][v['s' + j]]}。`; return t(0) + '<br>' + t(1) + '<br>' + t(2); }],
        ['高温降额', v => $t`<span class="f">P_{CM}(${v.Th} °C) = ${v.PCM} − ${v.d} × (${v.Th} − 25) = ${v.PT} mW</span><span class="f">I_{C,max} = ${v.PT} mW / 10 V = ${f(v.Imax, 0)} mA（也不能超过 I_{CM} = ${v.ICM} mA）</span>`],
        ['实际再留余量', '手册上的极限是"超过就可能坏"，不是推荐工作值。工业设计一般按额定值的 50 % ~ 80 % 使用。']
      ],
      chk: '图上红点都应该落在阴影区外面。',
      way: '查三条：电压、电流、功耗；温度高时先把功耗线往下压。',
      trap: '只看功耗。有的点功耗很小但电压超了，照样击穿。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'meter', lv: 3, kp: ['管脚和管型判别', '结构和放大条件'], t: '只有万用表，认一只没有字的三极管',
      vars: { type: [0, 1, 0], b: [1, 0, 2], c: [2, 1, 0], e: [0, 2, 1], vbe: [0.68, 0.71, 0.69], vbc: [0.66, 0.68, 0.66] },
      stem: v => { const r = (j, m) => v.type === 0 ? [PIN[v.b], PIN[j]] : [PIN[j], PIN[v.b]], rows = [[r(v.c), v.vbc], [r(v.e), v.vbe]].sort((a, b) => a[0].join('') < b[0].join('') ? -1 : 1); return $t`用数字万用表二极管档测一只三脚器件，六种接法里只有两种有读数，其余显示超量程：` + `<div class="scroll"><table><tbody><tr><th>${$t('红表笔')}</th><th>${$t('黑表笔')}</th><th>${$t('读数')}</th></tr>${rows.map(([p, u]) => `<tr><td>${p[0]}</td><td>${p[1]}</td><td>${f(u, 2)} V</td></tr>`).join('')}</tbody></table></div>` + $t`认出基极、管型和发射极。`; },
      fig: meterFig,
      ask: [{ q: '基极是', o: PIN, a: v => v.b, why: ['哪只脚在两次导通里都出现？', '哪只脚在两次导通里都出现？', '哪只脚在两次导通里都出现？'] }, { q: '管型', o: ['NPN', 'PNP'], a: v => v.type, why: ['看导通时接在基极上的是红表笔还是黑表笔。', '看导通时接在基极上的是红表笔还是黑表笔。'] }, { q: '发射极是', o: PIN, a: v => v.e, why: ['比较两个结的压降，发射区掺得浓，压降略大。', '比较两个结的压降，发射区掺得浓，压降略大。', '比较两个结的压降，发射区掺得浓，压降略大。'] },
        { q: '同一块板上另一只管子：基极和另一脚之间，正反两个方向都读到 0.00 V。它', o: ['这个结击穿短路了', '这个结开路了', '是好的，硅管本来如此'], a: 0, why: ['', '开路时两个方向都显示超量程。', '好的结只有一个方向导通，读数约 0.6 ~ 0.7 V。'] }],
      hint: ['把三极管想成两个背靠背的二极管，公共端是基极。', '二极管档红表笔是正。'],
      sol: [
        ['把三极管当两个二极管', v => $t`两次有读数的接法里都有 ${PIN[v.b]}，它就是两个结的公共端：基极。`],
        ['看极性定管型', v => v.type === 0 ? '红表笔（正）接基极时导通，说明基极是两个结的阳极：P 型基区，NPN 管。' : '黑表笔（负）接基极时导通，说明基极是两个结的阴极：N 型基区，PNP 管。'],
        ['比压降分 C、E', v => $t`发射区掺杂最浓，发射结压降略大：${f(v.vbe, 2)} V 的是发射结，${PIN[v.e]} 是 E，${PIN[v.c]} 是 C。差别只有 0.02 V 左右，拿不准就用表上的 h_{FE} 档：C、E 插对时读数大得多。`],
        ['顺便学会判坏管', '某个结两个方向都近 0 是击穿短路，两个方向都超量程是开路；C、E 之间正常时两个方向都不通。功率管内部可能自带阻尼二极管和电阻，读数会不一样，要对照手册。']
      ],
      chk: '认完以后应该满足：基极对另外两脚各一个单向结，C、E 之间正反都不通。',
      way: '找公共脚 → 看哪支表笔在公共脚 → 比两个压降（或用 h_{FE} 档）。',
      trap: '以为两个二极管接在一起就能当三极管用。放大靠的是很薄的公共基区，两只分立二极管做不到。'
    },
    {
      id: 'lamp', lv: 3, kp: ['三种工作状态', '极限参数', '开关应用'], t: '想给灯调亮度，三极管为什么烫手',
      vars: { Vcc: [12, 24, 12], RL: [60, 120, 24], PCM: [0.625, 1, 0.8] },
      calc: v => ({ Ps: 0.3 * (v.Vcc - 0.3) / v.RL, Pm: v.Vcc * v.Vcc / 4 / v.RL, Is: (v.Vcc - 0.3) / v.RL * 1000 }),
      stem: v => $t`三极管串着一只灯（按 ${v.RL} Ω 电阻算）接在 ${v.Vcc} V 上，管子 P_{CM} = ${v.PCM} W。① 开到最亮（饱和，U_{CES} = 0.3 V）时管子功耗多少？② 用基极电流把灯调到电压一半时管子功耗多少？③ 怎样调光才安全？`,
      fig: lampFig,
      ask: [{ l: $t('饱和时') + ' P_T =', a: v => v.Ps, u: 'W', tol: 0.03 }, { l: $t('半亮时') + ' P_T =', a: v => v.Pm, u: 'W', tol: 0.03 },
        { q: '要在任意亮度下管子都不超功耗，最合理的办法', o: ['让管子只在截止和饱和间快速切换，改变导通时间的比例（PWM）', '换一只 β 更大的管子', '基极再串一只电阻'], a: 0, why: ['', 'β 改变的是需要多少基极电流，功耗 U_{CE}·I_C 一点没变。', '只是改变了工作点，半亮时管子照样发热。'] }],
      hint: ['管子的功耗是 U_{CE}·I_C，灯分走的越多，管子剩下的电压越少。', 'P(U_{CE}) = U_{CE}·(V_{CC} − U_{CE}) / R_L 在哪里最大？'],
      sol: [
        ['全亮：饱和', v => $t`<span class="f">I_C = (${v.Vcc} − 0.3) / ${v.RL} = ${f(v.Is, 0)} mA，P_T = 0.3 V × I_C = ${f(v.Ps, 3)} W</span>电流最大，可管子两端几乎没电压，功耗很小。`],
        ['半亮：线性区', v => $t`灯上一半电压，另一半落在管子上：<span class="f">P_T = (V_{CC}/2)² / R_L = ${f(v.Vcc / 2, 0)}² / ${v.RL} = ${f(v.Pm, 2)} W</span>这正是功耗抛物线的顶点。${v.Pm > v.PCM ? $t('超过了 P_{CM}，管子会烧。') : $t`离 P_{CM} = ${v.PCM} W 只剩一点余量，夏天或者散热差时就危险了。`}`],
        ['为什么线性调光这么热', '灯少用的电压全由管子接走，能量变成管子里的热。电流和电压都不小的时候乘积最大。'],
        ['改用开关方式', '让管子要么饱和、要么截止，两种状态功耗都很小；用几百赫兹以上的频率切换，眼睛看到的是平均亮度。电机调速、开关电源、数字功放都是同一个想法。']
      ],
      chk: v => $t`半亮时灯和管子各得 ${f(v.Pm, 2)} W，电源一共给出 ${f(2 * v.Pm, 2)} W，是全亮时的一半左右，对得上。`,
      way: '功率器件先算最坏功耗点。线性串联调节时，最坏点在器件分到一半电压处。',
      trap: '只验算全开状态。电流最大的时候往往不是功耗最大的时候。'
    },
    {
      id: 'fault', lv: 3, kp: ['三种工作状态', '开关应用'], t: '继电器不动作或管子总烧：查故障',
      vars: { Vcc: [24], Rc: [480], Vio: [3.3], bmin: [60] },
      stem: '单片机 3.3 V 引脚经 1 kΩ 驱动 NPN 管，带 24 V 继电器（线圈 480 Ω）并续流二极管。正常时引脚为高：U_B ≈ 0.7 V，U_C ≈ 0.3 V，继电器吸合。下面四块板引脚都输出高，分别判断故障。',
      fig: faultFig,
      ask: (() => { const O = ['发射极虚焊（没接地）', '三极管集电极引脚虚焊', '继电器线圈断线', '续流二极管焊反了', '基极缺下拉电阻'], w = '把这个故障代进电路：三个量（U_B、U_C、继电器动作）对得上吗？'; return [['A：U_B = 3.3 V，U_C = 24 V', 0], ['B：U_B = 0.7 V，线圈下端 24 V，不吸合', 1], ['C：U_B = 0.7 V，U_C 接近 0，不吸合', 2], ['D：引脚一输出高管子就发烫损坏，换新的还是一样', 3]].map(([q, a]) => ({ q, o: O, a, why: O.map((_, i) => i === a ? '' : w) })); })(),
      hint: ['线圈下端是 24 V，说明线圈里没有电流。', 'U_B 等于引脚电压，说明基极里一点电流也没有。'],
      sol: [
        ['A：基极没有电流', '1 kΩ 上没有压降，U_B 就等于引脚电压：发射结这条回路断了，发射极没有接地。管子不工作，线圈没有电流，U_C = 24 V。'],
        ['B：发射结通着，线圈却没电流', 'U_B = 0.7 V 说明基极回路正常；线圈下端仍是 24 V，说明集电极这边接不过来：集电极引脚虚焊。'],
        ['C：集电极被拉到地，继电器还是不动', '管子饱和正常，可线圈断线没有电源给到集电极，于是集电极电压被拉到接近 0。'],
        ['D：二极管接反，电源直接压在管子上', '二极管变成正向接在电源和集电极之间。管子一导通，U_{CE} 降不下来（约 23 V），电流升到 β·I_B（β = 60 时约 150 mA，好管子 β 更大时更高），功耗几瓦，远超小功率管的 P_{CM}。'],
        ['顺带记一条：复位期间乱动作', '单片机复位时引脚是高阻，基极悬空，干扰或漏电可能让管子半导通。基极对地加一只 10 kΩ 左右的下拉电阻就解决了。']
      ],
      chk: '每个判断都应该能同时解释 U_B、U_C 和继电器的现象，少解释一个就再想。',
      way: '顺着两个回路查：基极回路看 U_B，集电极回路看 U_C；电压等于电源说明没有电流，接近 0 说明供不上或已饱和。',
      trap: '一烧管子就换更大的管子。先找烧的原因，接反的二极管换什么管子都会烧。'
    }
  ]);
})();
