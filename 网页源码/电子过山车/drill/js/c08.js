/* 第 8 章 集成运放 */
(function () {
  const f = U.f, C = U.C, k = x => x * 1e3, par = (a, b) => a * b / (a + b), kt = x => +(+x).toPrecision(3) + ' kΩ';

  Course.chapter({
    id: 'ch8', n: 8, t: '集成运放', de: 'Operationsverstärker (intern)', s: '电流源、有源负载、内部结构、理想化条件、主要参数',
    h: '把几级放大器缩成一个三角形',
    lede: ['这一章的题分两类：芯片里面的电流源和有源负载照着公式算；芯片外面的参数要知道每一项管哪一种误差。', '运放是一套装好的超级阀门。里面靠"照镜子"复制流量，外面要看它哪里不理想。'],
    learn: '../index.html#ch8',
    kp: ['集成电路的特点', '内部结构', '镜像电流源', '比例和微电流源', '有源负载', '传输特性和理想条件', '失调和偏置电流', '带宽和压摆率', '输入输出范围和选型'],
    sum: '运放 = 差分输入级 + 高增益中间级 + 互补输出级 + 电流源偏置；虚短只在负反馈且不饱和时成立。',
    sumS: '里面靠配对和定量泵，外面记住它会跑偏、会跟不上、也有够不到的高度。',
    cheat: [
      ['镜像电流源 I_R = (V_{CC} − U_{BE}) / R，I_{C1} = I_R / (1 + 2/β)', '德文 Stromspiegel'],
      ['比例电流源 I_{C1} ≈ (R_{e0}/R_{e1})·I_R；MOS 镜像按 (W/L) 之比', ''],
      ['微电流源 U_T·ln(I_R/I_{C1}) = I_{C1}·R_e', 'Widlar'],
      ['线性区 u_O = A_{od}·(u_P − u_N)，|u_P − u_N| ≤ U_{OM}/A_{od}', ''],
      ['理想条件：虚短 u_P = u_N（要负反馈），虚断 i_P = i_N = 0', 'virtueller Kurzschluss'],
      ['平衡电阻 R_P = R_1 ∥ R_f，只抵消偏置电流', ''],
      ['小信号带宽 ≈ GBW / 闭环增益', 'GBP = 增益带宽积'],
      ['全功率带宽 f_P = SR / (2π·U_{om})', '']
    ]
  });

  /* ---------- 图 ---------- */
  const rect = (x, a, b, w, h, col, on) => { x.save(); if (on) { x.fillStyle = 'rgba(219,146,0,.18)'; x.fillRect(a, b, w, h); } x.strokeStyle = col; x.lineWidth = on ? 2.6 : 1.8; x.strokeRect(a, b, w, h); x.restore(); };

  const blockFig = (el, v) => Fig.draw(el, 190, (x, w, h, i) => {
    const W = Math.min(w - 4, 350), x0 = (w - W) / 2, bw = (W - 44) / 3;
    const hi = [[0], [1], [2], [0, 1, 2, 3]][i] || [];
    [['输入级', '差分放大'], ['中间级', '有源负载'], ['输出级', '互补推挽']].forEach(([a, b], j) => {
      const X = x0 + 14 + j * (bw + 8);
      rect(x, X, 40, bw, 56, C.ink, hi.includes(j)); U.text(x, a, X + bw / 2, 58, C.ink, 'center', 13, 800); U.text(x, b, X + bw / 2, 79, C.mut, 'center', 11.5);
      U.arrow(x, X + bw / 2, 132, X + bw / 2, 99, C.mut, 1.6);
      if (j) U.arrow(x, X - 8, 68, X, 68, C.ink, 2);
    });
    rect(x, x0 + 14, 134, W - 28, 36, C.blue, hi.includes(3)); U.text(x, '偏置电路：各种电流源', x0 + W / 2, 152, C.blue, 'center', 12.5, 800);
    U.arrow(x, x0, 56, x0 + 14, 56, C.ink, 2); U.arrow(x, x0, 80, x0 + 14, 80, C.ink, 2); U.arrow(x, x0 + W - 14, 68, x0 + W, 68, C.ink, 2);
    U.text(x, 'u_P', x0 + 1, 43, C.ink, 'left', 12, 700); U.text(x, 'u_N', x0 + 1, 94, C.ink, 'left', 12, 700); U.text(x, 'u_O', x0 + W - 1, 26, C.ink, 'right', 12, 700);
  });

  /* 镜像 / 微电流源。o: { Vcc, R, be, Re?, dU?, RL } */
  const mirSch = (el, o) => {
    const parts = [{ id: 'V', k: 'V', at: [3, 2, 3, 15], l: 'V_{CC}', txt: o.Vcc + ' V', v: o.Vcc, side: -1 }, { id: 'R', k: 'R', at: [7, 2, 7, 7], l: 'R', txt: kt(o.R), v: k(o.R) },
      { id: 'T0', k: 'NPN', at: [9, 10], m: true, l: 'T_0', beta: o.be }, { id: 'T1', k: 'NPN', at: [12, 10], l: 'T_1', beta: o.be, ube: 0.7 - (o.dU || 0) }, { id: 'RL', k: 'R', at: [14, 2, 14, 7], l: 'R_L', v: k(o.RL) }];
    const wires = [[[3, 2], [14, 2]], [[7, 7], [7, 8]], [[14, 7], [14, 8]], [[9, 10], [12, 10]], [[7, 8], [10.5, 8], [10.5, 10]], [[3, 15], [14, 15]], [[7, 12], [7, 15]]];
    if (o.Re) parts.push({ id: 'Re', k: 'R', at: [14, 12, 14, 15], l: 'R_e', txt: o.Retxt, v: k(o.Re) }); else wires.push([[14, 12], [14, 15]]);
    return Sch(el, { w: 18.5, h: 16.5, min: 12.5, vmax: o.Vcc, gnd: [[5, 15]], wires, parts,
      notes: [{ id: 'iR', at: [7.3, 13.6], t: '', an: 'start', cls: 'b' }, { id: 'iC', at: [14.5, 8.3], t: '', an: 'start', cls: 'b' }] });
  };
  const mirFig = (el, v) => {
    const S = mirSch(el, { Vcc: v.Vcc, R: v.R, be: v.be, RL: 2 }); S.solve();
    return { step: i => { if (i >= 0) S.note('iR', f(v.IR, 3) + ' mA'); if (i >= 1) S.note('iC', f(v.IC, 3) + ' mA'); S.light([['R', 'T0'], ['T0', 'T1'], [], ['RL']][i] || []); }, tick: dt => S.tick(dt) };
  };
  const widFig = (el, v) => {
    const R = +((v.Vcc - 0.7) / 1).toFixed(2), S = mirSch(el, { Vcc: v.Vcc, R, be: 1000, RL: 20, Re: v.Re, dU: v.dU / 1000, Retxt: '?' }); S.solve();
    return { step: i => { S.note('iR', '1 mA'); if (i >= 0) S.note('iC', v.I + ' µA'); if (i >= 1) S.label('Re', kt(v.Re)); S.light([['T0', 'T1'], ['Re'], ['R'], []][i] || []); }, tick: dt => S.tick(dt) };
  };

  const olFig = (el, v) => Fig.plot(el, {
    h: 240, xr: [-1.2, 1.2], yr: [-v.Um * 1.45, v.Um * 1.45], xlabel: 'u_P − u_N / mV', ylabel: 'u_O / V', xticks: [-1, -0.5, 0, 0.5, 1], left: 46,
    draw(x, F, i) {
      const g = t => Math.max(-v.Um, Math.min(v.Um, v.A * t / 1000));
      F.clip(); if (i >= 1) { U.vline(x, F, v.lim, C.gold, [4, 3], 1.5); U.vline(x, F, -v.lim, C.gold, [4, 3], 1.5); } U.path(x, F, [[-1.2, -v.Um], [-v.lim, -v.Um], [v.lim, v.Um], [1.2, v.Um]], C.blue, 2.6); F.unclip();
      Fig.tag(x, '+U_{OM}', F.X(-0.45), F.Y(v.Um), C.ink, 'center'); Fig.tag(x, '−U_{OM}', F.X(0.45), F.Y(-v.Um), C.ink, 'center');
      if (i >= 1) Fig.tag(x, $t`线性区 ±${f(v.lim, 3)} mV`, F.X(0.22), F.Y(-v.Um * 0.35), C.gold);
      if (i >= 2) { U.dot(x, F, 1, g(1), C.red, 5); Fig.tag(x, $t`1 mV：饱和`, F.X(1.16), F.Y(v.Um) - 13, C.red, 'right'); }
    }
  });

  const branchFig = (el, v) => Fig.draw(el, 172, (x, w, h, i) => {
    const rows = [[$t('基准支路 M_0'), 4, v.Iref], [$t('输入级尾电流 M_1'), 16, v.It], [$t('输出级偏置 M_2'), 40, v.Io]], W = w - 16, max = v.Io;
    rows.forEach(([n, wl, I], j) => {
      const y = 8 + j * 44, known = j === 0 || i >= 0;
      U.text(x, $t`${n}，W/L = ${wl}`, 8, y + 8, C.ink, 'left', 12.5, 700);
      const L = known ? Math.max(6, I / max * (W - 70)) : 40; x.save(); x.fillStyle = known ? (j ? C.red : C.blue) : 'rgba(130,130,130,.25)'; x.fillRect(8, y + 18, L, 14); x.restore();
      U.text(x, known ? f(I, 0) + ' µA' : '?', 14 + L, y + 25, j ? C.red : C.blue, 'left', 12.5, 800);
    });
    if (i >= 1) U.text(x, $t`总静态电流 ${f(v.IQ, 0)} µA`, 8, 152, C.ink, 'left', 13, 800);
    if (i >= 2) U.text(x, $t`压摆率 ${f(v.SR, 1)} V/µs`, w - 8, 152, C.red, 'right', 13, 800);
  });

  const activeFig = (el, v) => Fig.plot(el, {
    h: 250, xr: [0, 14], yr: [0, v.I * 2.4], xlabel: 'u_{CE} / V', ylabel: 'i_C / mA', xticks: [0, 3, 6, 9, 12], left: 48,
    draw(x, F, i) {
      const UQ = 7, ro = v.ro, rc = v.rce;
      const tr = u => u < 0.3 ? (u / 0.3) * (v.I + (0.3 - UQ) / rc) : v.I + (u - UQ) / rc;
      F.clip(); U.path(x, F, Fig.pts(0, 14, tr, 300), C.blue, 2.4);
      U.path(x, F, [[UQ - v.I * v.Rc, v.I * 2], [UQ + v.I * v.Rc, 0]], C.gold, 2.2);
      if (i >= 1) U.path(x, F, [[0, v.I + UQ / ro], [11.6, v.I - 4.6 / ro], [12, 0]], C.red, 2.2);
      F.unclip();
      U.dot(x, F, UQ, v.I, C.ink, 5); Fig.tag(x, 'Q', F.X(UQ) + 2, F.Y(v.I) - 13, C.ink);
      Fig.tag(x, $t`电阻负载线（斜率 −1/R_c）`, F.X(13.8), F.Y(v.I * 2.22), C.gold, 'right');
      if (i >= 1) Fig.tag(x, $t`电流源负载（几乎水平）`, F.X(13.8), F.Y(v.I * 1.9), C.red, 'right');
      Fig.tag(x, $t`管子特性（i_B 固定）`, F.X(13.8), F.Y(v.I * 0.42), C.blue, 'right');
    }
  });

  /* 同相放大器的失调。mode: 'uio' | 'ib' | 'bal' */
  const offSch = (el, v, mode) => {
    const Rp = par(v.R1, v.Rf), IB = v.IB * 1e-9, IO = v.IIO * 1e-9;
    const parts = [{ id: 'A', k: 'OP', at: [11, 6], l: '' },
      { id: 'R1', k: 'R', at: [3, 5, 8, 5], l: 'R_1', txt: kt(v.R1), v: k(v.R1) }, { id: 'Rf', k: 'R', at: [11, 2, 16, 2], l: 'R_f', txt: kt(v.Rf), v: k(v.Rf) },
      { id: 'In', k: 'I', at: [9.5, 5, 9.5, 2], l: '', txt: '', v: mode === 'uio' ? 0 : mode === 'bal' ? IB + IO / 2 : IB },
      { id: 'Uio', k: 'V', at: [8.5, 7, 8.5, 11], l: 'U_{IO}', txt: '', v: mode === 'uio' ? v.Uio / 1000 : 0, side: -1 },
      { id: 'Rp', k: 'R', at: [8.5, 11, 8.5, 15], l: 'R_P', txt: mode === 'bal' ? kt(Rp) : $t('短接'), v: mode === 'bal' ? k(Rp) : 0.001, side: -1 },
      { id: 'Ip', k: 'I', at: [11, 7, 11, 11], l: '', txt: '', v: mode === 'uio' ? 0 : mode === 'bal' ? IB - IO / 2 : IB },
      { id: 'o', k: 'O', at: [19, 6, 19, 11], l: 'u_O', txt: '' }];
    const wires = [[[8, 5], [11, 5]], [[11, 5], [11, 2]], [[8.5, 7], [11, 7]], [[16, 2], [17, 2], [17, 6]], [[16, 6], [19, 6]]];
    return Sch(el, { w: 21.5, h: 17, min: 11, color: false, dots: false, gnd: [[3, 5], [9.5, 2], [8.5, 15], [11, 11], [19, 11]], wires, parts,
      notes: [{ id: 'uo', at: [18.4, 4.6], t: '', an: 'middle', cls: 'b' }] });
  };
  const offFig = (el, v) => Fig.views(el, i => ['uio', 'uio', 'ib', 'bal'][i + 1] || 'bal', (key, box) => {
    const S = offSch(box, v, key); S.solve();
    return { step: i => { if (i >= 0) S.note('uo', f(key === 'uio' ? v.o1 : key === 'ib' ? v.o2 : v.o3, 1) + ' mV'); S.light(key === 'uio' ? ['Uio'] : key === 'ib' ? ['In', 'Rf'] : ['Rp', 'Ip']); } };
  });

  const slewFig = (el, v) => Fig.plot(el, {
    h: 240, xr: [0, 2], yr: [-v.Um * 1.35, v.Um * 1.75], xlabel: 't / T', ylabel: 'u_O / V', xticks: [0, 0.5, 1, 1.5, 2], left: 46,
    draw(x, F, i) {
      const s = t => v.Um * Math.sin(2 * Math.PI * t), tri = t => { const p = (t + 0.25) % 1; return v.tri * (p < 0.5 ? -1 + 4 * p : 3 - 4 * p); };
      F.clip(); U.path(x, F, Fig.pts(0, 2, s, 300), C.blue, 2.2, i >= 2 ? [5, 3] : null); if (i >= 2) U.path(x, F, Fig.pts(0, 2, tri, 400), C.red, 2.4); F.unclip();
      Fig.tag(x, $t`应有的正弦 峰值 ${v.Um} V`, F.X(1.97), F.Y(v.Um * 1.55), C.blue, 'right');
      if (i >= 2) Fig.tag(x, $t`实际：三角波 峰值 ${f(v.tri, 2)} V`, F.X(1.97), F.Y(v.Um * 1.2), C.red, 'right');
    }
  });

  const tabFig = (el, v) => Fig.draw(el, 190, (x, w, h, i) => {
    const rows = [['A', '3 mV', '45 nA', '1 MHz', '0.5', '3~32 V', $t('否')], ['B', '4 mV', '1 pA', '1 MHz', '0.6', '1.8~5.5 V', $t('是')], ['C', '5 µV', '200 pA', '2 MHz', '1.6', '1.8~5.5 V', $t('是')], ['D', '2 mV', '2 pA', '50 MHz', '300', '9~36 V', $t('否')]];
    const W = Math.min(w - 4, 356), x0 = (w - W) / 2, col = [0, 0.085, 0.235, 0.385, 0.545, 0.66, 0.875].map(a => x0 + a * W);
    const hi = [1, 2, 3, 0, 1, 3, 0][i];
    ['型号', 'U_{IO}', 'I_B', 'GBW', 'SR', '电源', '轨到轨'].forEach((t, j) => U.text(x, t, col[j] + 2, 14, C.mut, 'left', 11, 700));
    rows.forEach((r, n) => {
      const y = 36 + n * 30; if (hi === n) { x.save(); x.fillStyle = 'rgba(219,146,0,.2)'; x.fillRect(x0, y - 13, W, 27); x.restore(); }
      r.forEach((t, j) => U.text(x, t, col[j] + 2, y, C.ink, 'left', j ? 11 : 13, j ? 500 : 800));
    });
    U.text(x, 'SR 单位 V/µs', x0 + 3, 156, C.mut, 'left', 10.5);
    U.text(x, 'A 的输入、输出上限约为 V+ − 1.5 V', x0 + 3, 176, C.mut, 'left', 10.5);
  });

  const nonInv = (el, notes) => Sch(el, { w: 22, h: 15, min: 11.5, color: false, dots: false, gnd: [[3, 5], [6, 13], [20, 12]],
    wires: [[[8, 5], [11, 5]], [[11, 5], [11, 2]], [[6, 7], [11, 7]], [[16, 2], [17, 2], [17, 6]], [[16, 6], [20, 6]]],
    parts: [{ id: 'A', k: 'OP', at: [11, 6], l: '' }, { id: 'R1', k: 'R', at: [3, 5, 8, 5], l: 'R_1', txt: '1 kΩ', v: 1000 }, { id: 'Rf', k: 'R', at: [11, 2, 16, 2], l: 'R_f', txt: '9 kΩ', v: 9000 },
      { id: 'ui', k: 'V', at: [6, 7, 6, 13], l: 'u_I', txt: '0.5 V', v: 0.5, side: -1 }, { id: 'o', k: 'O', at: [20, 6, 20, 12], l: 'u_O', txt: '' }],
    notes: [{ id: 'n', at: [10.6, 6], t: notes[0], an: 'end', cls: 'b' }, { id: 'p', at: [10, 8.6], t: notes[1], an: 'middle', cls: 'b' }, { id: 'o', at: [18.4, 4.6], t: notes[2], an: 'middle', cls: 'b' }] });
  const faultFig = (el, v) => Fig.views(el, i => ['ok', 'A', 'B', 'C', 'D'][i + 1] || 'D', (key, box) => {
    const u = { ok: [0.5, 0.5, 5], A: [0, 0.5, 11], B: [0.5, 0.5, 0.5], C: [0, 0, 0], D: [1.1, 0.5, 11] }[key];
    const S = nonInv(box, ['u_N = ' + u[0] + ' V', 'u_P = ' + u[1] + ' V', u[2] + ' V']);
    return { step: () => S.light({ ok: [], A: ['Rf'], B: ['R1'], C: ['ui'], D: ['A'] }[key]) };
  });

  /* ---------- 题 ---------- */
  Drill.add('ch8', [
    {
      id: 'struct', lv: 1, kp: ['内部结构', '集成电路的特点'], t: '运放里面为什么这样搭',
      stem: '下面四问都指通用集成运放的内部电路。',
      fig: blockFig,
      ask: [
        { q: '输入级采用差分放大电路，主要是为了', o: ['抑制零点漂移和共模干扰', '得到尽可能小的输出电阻', '让静态电流尽可能大'], a: 0, why: ['', '输出电阻小是输出级的任务。', '输入级电流很小，这样偏置电流和噪声才小。'] },
        { q: '中间级要单级增益上千，集电极（漏极）负载用', o: ['电流源（有源负载）', '几 MΩ 的电阻', '大电感'], a: 0, why: ['', '几 MΩ 上的直流压降会远超电源电压。', '芯片上做不出大电感，直流和低频下它也几乎是短路。'] },
        { q: '输出级常用互补对称的跟随电路，主要是为了', o: ['输出电阻小、摆幅大、静态功耗低', '提供主要的电压增益', '抑制零点漂移'], a: 0, why: ['', '跟随电路的电压增益约为 1。', '漂移主要靠输入级解决。'] },
        { q: '芯片里电阻、β 的绝对值偏差很大，但相邻元件配对很好。设计上因此', o: ['让关键指标取决于元件之间的比值', '每颗芯片都靠外接电阻校准内部', '尽量不用晶体管'], a: 0, why: ['', '内部节点根本引不出来。', '芯片里晶体管恰恰最便宜。'] }
      ],
      hint: ['按"输入、放大、输出、偏置"四块想各自最怕什么。'],
      sol: [
        ['输入级', '漂移只能在第一级解决：两只配对的管子，漂移成为共模信号被抵消。同时要求输入电阻高。'],
        ['中间级', '增益 = 跨导 × 负载电阻。电流源直流压降只要零点几伏到几伏，交流电阻却有几百 kΩ。'],
        ['输出级', '要能推得动负载：跟随电路输出电阻小；上下两管轮流工作，静态几乎不耗电。'],
        ['偏置和工艺', '芯片里大电容做不出（所以全部直接耦合），大电阻费面积（所以用电流源代替）；配对好（所以用镜像电流源和差分对）。']
      ],
      chk: '每一级都能说出"换成别的接法会坏在哪里"，就算懂了。',
      way: '结构题按级回答：任务 → 需要什么指标 → 用什么电路。',
      trap: '以为运放的高增益是输出级给的。'
    },
    {
      id: 'mirror', lv: 1, kp: ['镜像电流源'], t: '镜像电流源能"照"得多准',
      vars: { Vcc: [12, 15, 9], R: [11.3, 14.3, 8.3], be: [100, 50, 80] },
      calc: v => { const IR = (v.Vcc - 0.7) / v.R, IC = IR / (1 + 2 / v.be); return { IR, IC, err: (IR - IC) / IR * 100 }; },
      stem: v => $t`镜像电流源：V_{CC} = ${v.Vcc} V，R = ${v.R} kΩ，两管完全相同，β = ${v.be}，U_{BE} = 0.7 V。求参考电流 I_R、输出电流 I_{C1} 和两者的相对误差。`,
      fig: mirFig,
      ask: [{ l: 'I_R =', a: v => v.IR, u: 'mA' }, { l: 'I_{C1} =', a: v => v.IC, u: 'mA', tol: 0.008 }, { l: $t('误差') + ' =', a: v => v.err, u: '%', tol: 0.05 },
        { q: '负载电阻 R_L 变大一些（T_1 仍在放大区），I_{C1}', o: ['基本不变', '按欧姆定律成反比减小', '随之变大'], a: 0, why: ['', '这是电流源，不是电压源。', 'I_{C1} 由基极电压决定。'] }],
      hint: ['T_0 集电极和基极短接，它的 U_{CE} = 0.7 V。', 'I_R 要同时供给 T_0 的集电极和两个基极。'],
      sol: [
        ['参考电流由 R 决定', v => $t`T_0 接成二极管，上端电位 0.7 V：<span class="f">I_R = (V_{CC} − 0.7) / R = ${f(v.IR, 3)} mA</span>`],
        ['两管 U_{BE} 相同', v => $t`所以集电极电流相同。对 T_0 上端节点：I_R = I_C + 2I_C/β。<span class="f">I_{C1} = I_R / (1 + 2/β) = ${f(v.IC, 3)} mA</span>`],
        ['误差', v => $t`<span class="f">(I_R − I_{C1}) / I_R = 2/(β+2) = ${f(v.err, 2)} %</span>`],
        ['使用条件', 'T_1 的集电极电位要高于约 0.3 V，否则饱和；实际管子还有厄利效应，I_{C1} 随 U_{CE} 略增。改进型有带缓冲管的镜像源和威尔逊电流源。']
      ],
      chk: '误差应约等于 2/β。',
      way: '电流镜三步：先用左支路定 I_R，再用"U_BE 相同"复制，最后扣掉基极电流。',
      trap: '把 I_R 直接算成 V_{CC}/R，或忘了两个基极都从 I_R 里取电流。'
    },
    {
      id: 'openloop', lv: 1, kp: ['传输特性和理想条件'], t: '开环时线性区有多窄',
      vars: { dB: [100, 106, 94], Um: [11, 13, 3.2] },
      calc: v => { const A = Math.pow(10, v.dB / 20); return { A, lim: v.Um / A * 1000 }; },
      stem: v => $t`某运放开环差模增益 A_{od} = ${v.dB} dB，最大输出电压 ±U_{OM} = ±${v.Um} V。求线性区对应的最大输入差 |u_P − u_N|；若开环时给 u_P − u_N = +1 mV，输出是多少？`,
      fig: olFig,
      ask: [{ l: 'A_{od} =', a: v => v.A, u: '' }, { l: $t('线性区') + ' ±', a: v => v.lim, u: 'mV' }, { l: 'u_O =', a: v => v.Um, u: 'V' },
        { q: '分析电路时能用"虚短 u_P = u_N"的条件是', o: ['接了负反馈，且输出没有饱和', '任何接法都能用', '只在开环时能用'], a: 0, why: ['', '开环或正反馈时输出饱和，两端可以差很多。', '开环时恰恰不能用。'] }],
      hint: ['dB 换算：A = 10^{dB/20}。', '超出线性区后输出停在 U_{OM}。'],
      sol: [
        ['换算增益', v => $t`<span class="f">A_{od} = 10^{${v.dB}/20} = ${f(v.A, 0)}</span>`],
        ['线性区边界', v => $t`输出最多到 U_{OM}：<span class="f">|u_P − u_N| ≤ U_{OM} / A_{od} = ${f(v.lim, 3)} mV</span>`],
        ['1 mV 超出了线性区', v => $t`按公式会算出 ${f(v.A / 1000, 0)} V，电源给不出，输出停在 <span class="f">+${v.Um} V</span>`],
        ['理想运放两条', '负反馈让输出自动调整到 u_P ≈ u_N（虚短）；输入电阻极大，两个输入端几乎不取电流（虚断）。虚断与反馈无关，虚短必须有负反馈。']
      ],
      chk: '线性区只有零点几毫伏，比一般信号小得多，所以放大器一定要接负反馈；开环运放实际是个比较器。',
      way: '拿到运放电路先看反馈接到哪个输入端：接反相端是负反馈，可用虚短；没接或接同相端，按比较器分析。',
      trap: '看见运放就写 u_P = u_N。'
    },
    {
      id: 'widlar', lv: 2, kp: ['比例和微电流源'], t: '用小电阻做出微安级电流',
      vars: { I: [20, 50, 10], Vcc: [9, 12, 15] },
      calc: v => { const dU = 26 * Math.log(1000 / v.I); return { dU, Re: dU / v.I, Rplain: (v.Vcc - 0.7) / v.I * 1000 }; },
      stem: v => $t`微电流源（Widlar）：参考电流 I_R = 1 mA，要求 I_{C1} = ${v.I} µA，U_T = 26 mV。求所需的发射极电阻 R_e。如果不用电流镜，直接用一个电阻从 ${v.Vcc} V 电源（扣掉 0.7 V）取得同样的电流，需要多大？`,
      fig: widFig,
      ask: [{ l: 'U_{BE0} − U_{BE1} =', a: v => v.dU, u: 'mV' }, { l: 'R_e =', a: v => v.Re, u: 'kΩ' }, { l: $t('直接用电阻') + ' =', a: v => v.Rplain, u: 'kΩ' },
        { q: '发射极串入 R_e 之后，输出电阻', o: ['明显变大，电流更稳', '变小', '不变'], a: 0, why: ['', 'R_e 引入负反馈，输出电阻增大。', '负反馈一定会改变它。'] }],
      hint: ['两管 U_{BE} 之差全部落在 R_e 上。', 'U_{BE} = U_T·ln(I_C/I_S)，两管 I_S 相同。'],
      sol: [
        ['两管 U_{BE} 之差', v => $t`T_0 电流大，U_{BE} 大一些：<span class="f">U_{BE0} − U_{BE1} = U_T·ln(I_R/I_{C1}) = 26 × ln(1000/${v.I}) = ${f(v.dU, 1)} mV</span>`],
        ['这个差值落在 R_e 上', v => $t`<span class="f">R_e = (U_{BE0} − U_{BE1}) / I_{C1} = ${f(v.dU, 1)} mV / ${v.I} µA = ${f(v.Re, 2)} kΩ</span>`],
        ['对比直接用电阻', v => $t`<span class="f">R = (${v.Vcc} − 0.7) V / ${v.I} µA = ${f(v.Rplain, 0)} kΩ</span>芯片里几百 kΩ 的电阻占很大面积。`],
        ['同类：比例电流源', '两管发射极都串电阻时，I_{C1} ≈ (R_{e0}/R_{e1})·I_R，用电阻之比定电流之比。']
      ],
      chk: '电流每差 10 倍，U_{BE} 差约 60 mV；据此可以口算 ΔU。',
      way: '微电流源题：ΔU_{BE} = U_T·ln(电流比) = I_{小}·R_e。给电流求电阻很直接，给电阻求电流要试算。',
      trap: '仍按两管 U_{BE} 都是 0.7 V 来算，结果 R_e 上没有电压。'
    },
    {
      id: 'bias', lv: 2, kp: ['比例和微电流源', '带宽和压摆率'], t: '一个基准电流分给整颗芯片',
      vars: { Iref: [10, 5, 20], Cc: [5, 4, 10] },
      calc: v => { const It = v.Iref * 4, Io = v.Iref * 10; return { It, Io, IQ: v.Iref + It + Io, SR: It / v.Cc }; },
      stem: v => $t`某 CMOS 运放用 MOS 电流镜分配偏置：基准管 M_0 的 W/L = 4，电流 ${v.Iref} µA；M_1（输入级尾电流）W/L = 16；M_2（输出级偏置）W/L = 40。三管栅源电压相同。补偿电容 C_c = ${v.Cc} pF，大信号时由尾电流给它充放电。求两路电流、总静态电流和压摆率。`,
      fig: branchFig,
      ask: [{ l: $t('尾电流') + ' =', a: v => v.It, u: 'µA' }, { l: $t('输出级') + ' =', a: v => v.Io, u: 'µA' }, { l: 'I_Q =', a: v => v.IQ, u: 'µA' }, { l: 'SR =', a: v => v.SR, u: 'V/µs' },
        { q: '把基准电流减半做低功耗版本，代价是', o: ['带宽和压摆率跟着下降', '开环增益降为 0', '失调电压按比例变大两倍'], a: 0, why: ['', '增益不会因此消失。', '失调主要由配对精度决定。'] }],
      hint: ['MOS 电流镜：I_1/I_0 = (W/L)_1 / (W/L)_0。', 'i = C·du/dt。'],
      sol: [
        ['按尺寸比复制', v => $t`栅极不取电流，没有 β 误差：<span class="f">I_1 = ${v.Iref} × 16/4 = ${v.It} µA，I_2 = ${v.Iref} × 40/4 = ${v.Io} µA</span>`],
        ['总静态电流', v => $t`三条支路相加：<span class="f">I_Q = ${v.IQ} µA</span>数据手册上的"静态电流"就是这样加出来的（实际支路更多）。`],
        ['压摆率', v => $t`输入差很大时，尾电流全部拿去给 C_c 充电：<span class="f">SR = I_1 / C_c = ${v.It} µA / ${v.Cc} pF = ${f(v.SR, 1)} V/µs</span>`],
        ['功耗和速度是一对', '同一工艺下，想快就得多花电流。所以低功耗运放普遍又慢又窄带。']
      ],
      chk: 'µA 除以 pF 正好得 V/µs。',
      way: '电流镜题只看尺寸比；压摆率题只看"能给电容多大电流"。',
      trap: '按 W/L 的反比去算。宽长比大的管子电流大。'
    },
    {
      id: 'active', lv: 2, kp: ['有源负载'], t: '电阻换成电流源，增益涨多少',
      vars: { be: [100, 120, 80], I: [0.5, 0.2, 1], rce: [200, 500, 100], ro: [200, 500, 100], Rc: [10, 25, 5], Ri2: [20, 50, 10] },
      calc: v => { const rbe = 0.2 + (1 + v.be) * 0.026 / v.I, g = R => -v.be * R / rbe, Ra = par(v.rce, v.ro); return { rbe, A1: g(par(v.Rc, v.rce)), A2: g(Ra), A3: g(par(Ra, v.Ri2)), Ud: v.I * Ra }; },
      stem: v => $t`共射级：β = ${v.be}，I_{CQ} = ${v.I} mA，r_{bb′} = 200 Ω，管子 r_{ce} = ${v.rce} kΩ。(a) 负载是 R_c = ${v.Rc} kΩ；(b) 换成内阻 r_o = ${v.ro} kΩ 的电流源；(c) 在 (b) 的基础上接下一级，R_{i2} = ${v.Ri2} kΩ。求三种增益。`,
      fig: activeFig,
      ask: [{ l: '(a) A_u =', a: v => v.A1, u: '' }, { l: '(b) A_u =', a: v => v.A2, u: '' }, { l: '(c) A_u =', a: v => v.A3, u: '' },
        { q: '要保住 (b) 的高增益，下一级应该', o: ['输入电阻很高，例如用复合管或 MOS 管', '输入电阻很低', '增益越大越好，输入电阻无所谓'], a: 0, why: ['', '低输入电阻会把负载电阻拖下来。', '(c) 说明下一级输入电阻决定了本级增益。'] }],
      hint: ['交流负载是所有并在集电极上的电阻。', 'r_{be} = 200 + (1+β)·26/I_{CQ}。'],
      sol: [
        ['r_{be}', v => $t`<span class="f">r_{be} = 200 + ${1 + v.be} × 26 / ${v.I} = ${f(v.rbe, 2)} kΩ</span>`],
        ['(a) 电阻负载', v => $t`<span class="f">A_u = −β·(R_c ∥ r_{ce}) / r_{be} = ${f(v.A1, 0)}</span>`],
        ['(b) 有源负载', v => $t`<span class="f">A_u = −β·(r_{ce} ∥ r_o) / r_{be} = ${f(v.A2, 0)}</span>若想用纯电阻达到同样效果，它上面要有 ${f(v.Ud, 0)} V 的直流压降。`],
        ['(c) 带上下一级', v => $t`<span class="f">A_u = −β·(r_{ce} ∥ r_o ∥ R_{i2}) / r_{be} = ${f(v.A3, 0)}</span>大部分增益又丢掉了。`],
        ['看图', 'Q 点处负载线越平，同样的 i_b 变化换来的 u_{CE} 摆动越大。电流源让负载线几乎水平。']
      ],
      chk: '(b) 的增益应当比 (a) 大一个数量级左右。',
      way: '有源负载题：直流上它是电流源（定 Q 点），交流上它是电阻 r_o（定增益）。',
      trap: '忘了管子自己的 r_{ce}。有了有源负载，r_{ce} 和 r_o 同一量级，不能忽略。'
    },
    {
      id: 'offset', lv: 2, kp: ['失调和偏置电流'], t: '输入为零，输出为什么不是零',
      vars: { R1: [1, 2, 4.7], Rf: [100, 200, 470], Uio: [2, 0.5, 5], IB: [80, 200, 50], IIO: [10, 30, 5] },
      calc: v => { const G = 1 + v.Rf / v.R1; return { G, o1: G * v.Uio, o2: v.IB * v.Rf / 1000, Rp: par(v.R1, v.Rf), o3: v.IIO * v.Rf / 1000 }; },
      stem: v => $t`同相放大器（输入端接地）：R_1 = ${v.R1} kΩ，R_f = ${v.Rf} kΩ。运放 U_{IO} = ${v.Uio} mV，I_B = ${v.IB} nA，I_{IO} = ${v.IIO} nA。分别求：① 只考虑 U_{IO} 的输出失调；② 同相端直接接地时 I_B 引起的输出；③ 应接的平衡电阻 R_P；④ 接上 R_P 后偏置电流引起的输出。（都取绝对值）`,
      fig: offFig,
      ask: [{ l: '① u_O =', a: v => v.o1, u: 'mV' }, { l: '② u_O =', a: v => v.o2, u: 'mV' }, { l: 'R_P =', a: v => v.Rp, u: 'kΩ' }, { l: '④ u_O =', a: v => v.o3, u: 'mV' },
        { q: '要进一步减小 ① 那一项，应该', o: ['换 U_{IO} 小的运放（或做调零/软件校准）', '把 R_P 再加大', '在输出端并一个电容'], a: 0, why: ['', 'R_P 管不到失调电压。', '电容滤不掉直流偏差。'] }],
      hint: ['U_{IO} 等效串在一个输入端上，按同相增益放大。', '虚短下 n 端电位为 0 时，偏置电流只能从 R_f 流过。'],
      sol: [
        ['① 失调电压', v => $t`U_{IO} 相当于输入信号：<span class="f">u_O = (1 + R_f/R_1)·U_{IO} = ${f(v.G, 0)} × ${v.Uio} mV = ${f(v.o1, 0)} mV</span>`],
        ['② 偏置电流', v => $t`同相端电位 0，反相端虚短也是 0，R_1 上无电流，反相端的 I_B 全部流经 R_f：<span class="f">u_O = I_B·R_f = ${v.IB} nA × ${v.Rf} kΩ = ${f(v.o2, 2)} mV</span>`],
        ['③④ 加平衡电阻', v => $t`让两个输入端看到同样的直流电阻：<span class="f">R_P = R_1 ∥ R_f = ${f(v.Rp, 3)} kΩ</span>两端偏置电流的压降相互抵消，只剩它们的差：<span class="f">u_O = I_{IO}·R_f = ${f(v.o3, 2)} mV</span>`],
        ['排个序', v => $t`这里失调电压那一项（${f(v.o1, 0)} mV）远大于电流项。信号源内阻很大时顺序会反过来，那时应选 pA 级偏置电流的 CMOS 或 JFET 运放。`]
      ],
      chk: '④ 应小于 ②，且两者之比等于 I_{IO}/I_B。',
      way: '失调分析用叠加：信号置零，U_{IO}、I_B 一个一个算。',
      trap: '以为平衡电阻也能抵消 U_{IO}。'
    },
    {
      id: 'slew', lv: 3, kp: ['带宽和压摆率'], t: '带宽够了，波形还是变成了三角',
      vars: { SR: [0.5, 8, 2], GBW: [1, 10, 10], G: [10, 5, 20], Um: [10, 10, 5], ft: [20, 400, 200] },
      calc: v => ({ fP: v.SR * 1e6 / (2 * Math.PI * v.Um) / 1000, fH: v.GBW * 1000 / v.G, tri: v.SR * 1e6 / (4 * v.ft * 1000) }),
      stem: v => $t`运放 SR = ${v.SR} V/µs，GBW = ${v.GBW} MHz，接成 ${v.G} 倍同相放大器，输入使输出应为峰值 ${v.Um} V 的正弦波。求小信号带宽 f_H、这个幅度下的全功率带宽 f_P；当频率为 ${v.ft} kHz 时输出是什么样？`,
      fig: slewFig,
      ask: [{ l: 'f_H =', a: v => v.fH, u: 'kHz' }, { l: 'f_P =', a: v => v.fP, u: 'kHz' },
        { q: v => $t`${v.ft} kHz 时输出波形`, o: ['被压摆率限制，接近三角波', '完好的正弦波，幅度略减', '上下削平的方波'], a: 0, why: ['', '频率虽在小信号带宽内，但要求的斜率超过了 SR。', '削平是输出摆幅不够造成的，这里不是。'] },
        { l: $t('三角波峰值') + ' ≈', a: v => v.tri, u: 'V' }],
      hint: ['小信号带宽 = GBW / 闭环增益。', '正弦波最大斜率 2πf·U_{om}。', '三角波半个周期内以 SR 从 −峰值走到 +峰值。'],
      sol: [
        ['小信号带宽', v => $t`<span class="f">f_H = GBW / ${v.G} = ${f(v.fH, 0)} kHz</span>`],
        ['全功率带宽', v => $t`要求 2π·f·U_{om} ≤ SR：<span class="f">f_P = SR / (2π·U_{om}) = ${f(v.fP, 1)} kHz</span>比 f_H 小得多。`],
        ['在给定频率上', v => $t`${v.ft} kHz &gt; f_P，要求的最大斜率 <span class="f">2π × ${v.ft} kHz × ${v.Um} V = ${f(2 * Math.PI * v.ft * v.Um / 1000, 1)} V/µs</span>超过 SR，输出只能匀速追赶。`],
        ['三角波有多大', v => $t`半个周期 T/2 内变化 2U：<span class="f">U = SR·T/4 = SR / (4f) = ${f(v.tri, 2)} V</span>`],
        ['怎么改', '换 SR 大的运放，或者减小输出幅度。降低闭环增益但保持输出幅度不变，对 SR 失真没有帮助。']
      ],
      chk: '小幅度时 f_P 会高过 f_H，那时只看带宽；大幅度时先看 SR。',
      way: '选运放的速度要过两关：GBW（小信号）和 SR（大信号）。',
      trap: '只核对 GBW 就下结论。'
    },
    {
      id: 'select', lv: 3, kp: ['输入输出范围和选型', '失调和偏置电流'], t: '照着参数表选运放',
      vars: { Rs: [100, 50, 200], fs: [500, 300, 800], Um: [5, 8, 5] },
      calc: v => ({ eA: 45e-9 * v.Rs * 1e6, SR: 2 * Math.PI * v.fs * 1000 * v.Um / 1e6 }),
      stem: v => $t`图中是四种运放的主要参数。(1) pH 电极内阻 ${v.Rs} MΩ，3.3 V 单电源缓冲；(2) 称重电桥满量程 10 mV 的直流小信号，5 V 供电；(3) ±12 V 供电，输出 ${v.fs} kHz、峰值 ${v.Um} V 的正弦波；(4) 用 A 在 5 V 单电源下做电压跟随器。`,
      fig: tabFig,
      ask: [
        { q: '(1) 选', o: ['A', 'B', 'C', 'D'], a: 1, why: ['偏置电流在高内阻上产生伏级误差。', '', '200 pA 在几十到上百 MΩ 上仍有十几 mV 以上的误差。', 'D 要求 9 V 以上电源。'] },
        { q: '(2) 选', o: ['A', 'B', 'C', 'D'], a: 2, why: ['mV 级失调和信号一样大。', '4 mV 失调接近半个量程。', '', '电源不符，失调也大。'] },
        { q: '(3) 选', o: ['A', 'B', 'C', 'D'], a: 3, why: ['SR 只有 0.5 V/µs。', '电源和 SR 都不够。', '电源和 SR 都不够。', ''] },
        { l: $t('(1) 若误用 A，偏置电流造成的误差') + ' =', a: v => v.eA, u: 'V' },
        { l: $t('(3) 要求 SR ≥'), a: v => v.SR, u: 'V/µs' },
        { l: $t('(4) 输出最高约') + ' =', a: () => 3.5, u: 'V' }
      ],
      hint: ['高内阻信号源先看 I_B；直流小信号先看 U_{IO}；大幅度高频先看 SR。', '先用电源电压排除一部分。'],
      sol: [
        ['(1) 看偏置电流', v => $t`A 的 45 nA 会产生 <span class="f">45 nA × ${v.Rs} MΩ = ${f(v.eA, 2)} V</span>B 只有 1 pA，并且能在 3.3 V 下轨到轨工作。`],
        ['(2) 看失调电压', 'C 的失调 5 µV，只占满量程 10 mV 的 0.05 %；其他型号是 mV 级，还会随温度漂移。'],
        ['(3) 看压摆率和电源', v => $t`<span class="f">SR ≥ 2π·f·U_{om} = ${f(v.SR, 1)} V/µs</span>只有 D 满足，并且能用 ±12 V。`],
        ['(4) 看输入输出范围', 'A 不是轨到轨：5 V 时输入共模和输出上限都在 V+ − 1.5 V = 3.5 V 左右。0~5 V 的传感器信号会在 3.5 V 处被削平。']
      ],
      chk: '选完每个场景，再回头查一遍电源电压和输入范围。',
      way: '选型顺序：电源 → 信号范围 → 精度（U_{IO}、I_B）→ 速度（GBW、SR）→ 价格功耗。',
      trap: '觉得参数最"高级"的型号处处适用。高速型失调大、功耗高，还可能不支持低电压。'
    },
    {
      id: 'fault', lv: 3, kp: ['传输特性和理想条件', '输入输出范围和选型'], t: '同相放大器查故障',
      stem: '10 倍同相放大器：R_1 = 1 kΩ，R_f = 9 kΩ，电源 ±12 V（输出最大约 ±11 V），u_I = 0.5 V，正常时 u_O = 5 V。下面四种现象各对应哪个故障？',
      fig: faultFig,
      ask: (() => { const O = ['R_f 断路', 'R_1 断路', '输入线对地短路', '运放损坏'], w = '按这个故障推一遍 u_P、u_N、u_O。'; return [['A：u_O = 11 V，u_P = 0.5 V，u_N = 0', 0], ['B：u_O = 0.5 V，u_P = u_N = 0.5 V', 1], ['C：u_O = 0，u_P = u_N = 0', 2], ['D：u_O = 11 V，u_P = 0.5 V，u_N = 1.1 V', 3]].map(([q, a]) => ({ q, o: O, a, why: O.map((_, i) => i === a ? '' : w) })); })(),
      hint: ['健康的运放：u_P &gt; u_N 时输出向上，反之向下。', 'u_N 由 u_O 经 R_f、R_1 分压得到。'],
      sol: [
        ['A：反馈丢了', 'u_N = 0 说明输出没有被送回反相端：R_f 断路。运放开环，u_P &gt; u_N，输出顶到正向上限。'],
        ['B：增益变成 1', 'R_1 断路后 R_f 上没有电流，u_N = u_O，电路成了跟随器。'],
        ['C：信号没进来', 'u_P 本身就是 0，运放在忠实地放大 0：查输入线。'],
        ['D：运放自己不对', 'u_N &gt; u_P，健康运放的输出应该向负方向走，现在却停在 +11 V：运放损坏（或没装好电源脚）。'],
        ['排查顺序', '先量电源脚，再量 u_P、u_N：只要在线性区，两者应当几乎相等；不相等就看输出方向对不对。']
      ],
      chk: '每种故障下用分压关系重算 u_N，应与测得值一致。',
      way: '运放电路查错：先看虚短还成不成立，不成立就分清是反馈没回来，还是运放坏了。',
      trap: '一看到输出饱和就换运放。更常见的是反馈支路虚焊。'
    }
  ]);
})();
