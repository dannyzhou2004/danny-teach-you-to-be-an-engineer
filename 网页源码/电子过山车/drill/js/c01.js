/* 第 1 章 PN 结与二极管 */
(function () {
  const f = U.f, C = U.C, UT = 0.026, sci = x => { const e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); return +m.toPrecision(3) + ' × 10^{' + e + '}'; };
  const k = x => x * 1e3;

  Course.chapter({
    id: 'ch1', n: 1, t: 'PN 结与二极管', de: 'PN-Übergang und Diode', s: '掺杂、单向导电、二极管模型、稳压管',
    h: '二极管：先搞清它通不通，再算电流',
    lede: ['二极管的题几乎都从一句话开始：它是导通还是截止？判断清楚以后，按需要的精度换一个模型，剩下的就是欧姆定律。半导体本身的题，考的是谁多谁少、谁怕热。', '做二极管的题，第一步永远是问：这扇单向阀现在是开着还是关着？问清楚了，后面就是算水流。'],
    learn: '../index.html#ch1',
    kp: ['载流子与掺杂', 'PN 结与单向导电', '伏安特性', '温度特性', '二极管模型和通断判断', '动态电阻 r_d', '击穿和稳压管', '结电容和特殊二极管'],
    sum: '先判通断，再选模型；直流用约 0.7 V 的恒压降，叠上去的小信号用 r_d = U_T / I_D。',
    sumS: '单向阀：顶开要大约 0.7 V 的水压，开了以后水再大，水压也只多一点点。',
    cheat: [
      ['n·p = n_i²', '热平衡下成立；掺杂后多子浓度 ≈ 掺杂浓度，少子 = n_i² / 多子'],
      ['i_D = I_S·(e^{u_D/U_T} − 1)，U_T = kT/q ≈ 26 mV', '英美教材把 U_T 写成 V_T；德国教材写 U_T（Temperaturspannung）'],
      ['Δu_D = U_T·ln(i_2 / i_1)', '电流每变 10 倍，压降变约 60 mV（室温）'],
      ['du_D/dT ≈ −2 mV/K', '电流不变时；反向电流大约每升 10 °C 翻一倍'],
      ['r_d = U_T / I_D', '只对叠在直流上的小信号成立'],
      ['(U_{Imax} − U_Z)/(I_{Zmax} + I_{Lmin}) ≤ R ≤ (U_{Imin} − U_Z)/(I_{Zmin} + I_{Lmax})', '稳压管限流电阻的范围'],
      ['C_j = C_{j0} / √(1 + U_R / V_{bi})', '突变结的势垒电容：反向电压越大，电容越小']
    ]
  });

  /* ---------- 图 ---------- */
  const niT = T => { const K = T + 273; return 1.5e10 * Math.pow(K / 300, 1.5) * Math.exp(6499 * (1 / 300 - 1 / K)); };
  const carrierFig = (el, v) => Fig.plot(el, {
    h: 270, xr: [-25, 175], yr: [1e2, 1e19], ylog: true, xlabel: 't / °C', ylabel: 'cm⁻³', yticks: [1e4, 1e8, 1e12, 1e16], fy: Fig.pow10,
    draw(x, F, i) {
      F.clip();
      U.path(x, F, [[-25, v.ND], [175, v.ND]], C.blue, 2.6);
      if (i >= 1) U.path(x, F, Fig.pts(-25, 175, niT), C.mut, 1.6, [5, 4]);
      if (i >= 1) U.path(x, F, Fig.pts(-25, 175, T => niT(T) * niT(T) / v.ND), C.red, 2.6);
      F.unclip();
      Fig.tag(x, '多子 n ≈ N_D', F.X(-18), F.Y(v.ND) - 11, C.blue);
      if (i >= 0) U.dot(x, F, 27, v.ND, C.blue, 5);
      if (i >= 1) {
        Fig.tag(x, 'n_i', F.X(62), F.Y(niT(62)) - 12, C.mut, 'right');
        Fig.tag(x, '少子 p = n_i² / N_D', F.X(172), F.Y(niT(95) * niT(95) / v.ND) + 16, C.red, 'right');
        U.dot(x, F, 27, 1.5e10 * 1.5e10 / v.ND, C.red, 5);
      }
      if (i >= 2) { U.vline(x, F, v.T, C.gold, [4, 3], 1.6); U.dot(x, F, v.T, v.ni2 * v.ni2 / v.ND, C.red, 6); U.dot(x, F, v.T, v.ND, C.blue, 5); Fig.tag(x, v.T + ' °C', F.X(v.T) - 6, F.box.y + 26, C.ink, 'right'); }
    }
  });

  const ivFig = (el, v) => {
    const U3 = v.U1 - 0.002 * v.dT, lo = Math.min(v.U1, U3) - 0.05, hi = Math.max(v.U2, U3, v.U1) + 0.05, yr = [v.I1 / 8, Math.max(v.I2, v.I1) * 5];
    const I = (u, U0) => v.I1 * Math.exp((u - U0) / UT), ticks = []; for (let e = Math.ceil(Math.log10(yr[0])); e <= Math.floor(Math.log10(yr[1])); e++) ticks.push(Math.pow(10, e));
    return Fig.plot(el, {
      h: 270, xr: [lo, hi], yr, ylog: true, xlabel: 'u_D / V', ylabel: 'i_D / mA（对数）', yticks: ticks,
      draw(x, F, i) {
        F.clip();
        U.path(x, F, Fig.pts(lo, hi, u => I(u, v.U1)), C.blue, 2.6);
        if (i >= 2) U.path(x, F, Fig.pts(lo, hi, u => I(u, U3)), C.red, 2.4, [7, 4]);
        if (i >= 1) U.path(x, F, [[v.U1, v.I1], [v.U2, v.I1], [v.U2, v.I2]], C.gold, 2, [4, 3]);
        F.unclip();
        U.dot(x, F, v.U1, v.I1, C.ink, 5.5); Fig.tag(x, 'Q_1', F.X(v.U1) - 8, F.Y(v.I1) - 12, C.ink, 'right');
        if (i >= 1) { U.dot(x, F, v.U2, v.I2, C.ink, 5.5); Fig.tag(x, 'Q_2', F.X(v.U2) - 8, F.Y(v.I2) - 10, C.ink, 'right'); Fig.tag(x, $t`+${f((v.U2 - v.U1) * 1000, 0)} mV`, F.X((v.U1 + v.U2) / 2), F.Y(v.I1) + 13, C.gold, 'center'); }
        if (i >= 2) { U.dot(x, F, U3, v.I1, C.red, 5.5); Fig.tag(x, $t`温度 ${v.dT > 0 ? '+' : '−'}${Math.abs(v.dT)} K`, F.X(U3) + (v.dT > 0 ? -9 : 9), F.Y(v.I1 * 3.2), C.red, v.dT > 0 ? 'right' : 'left'); }
      }
    });
  };

  /* 分压 + 二极管 + 第二个电源。mode: 'full' 原电路、'open' 断开二极管、'on' 换成 0.7 V 电压源 */
  const onoffSch = (el, v, mode) => {
    const D = mode === 'open' ? { id: 'D', k: 'O', at: [12, 3, 16, 3], l: '断开' } : mode === 'on' ? { id: 'D', k: 'V', at: [12, 3, 16, 3], l: '', txt: '0.7 V', v: 0.7 } : { id: 'D', k: 'D', at: [12, 3, 16, 3], l: 'D' };
    const S = Sch(el, { w: 23, h: 12.5, min: 11, dots: false, gnd: [[11, 11]], wires: [[[5, 3], [6, 3]], [[10, 3], [12, 3]], [[16, 3], [18, 3]], [[5, 11], [18, 11]]],
      parts: [{ id: 'V1', k: 'V', at: [5, 3, 5, 11], l: 'V_1', txt: v.V1 + ' V', v: v.V1, side: -1 }, { id: 'R1', k: 'R', at: [6, 3, 10, 3], l: 'R_1', txt: v.R1 + ' kΩ', v: k(v.R1) },
        { id: 'R2', k: 'R', at: [11, 3, 11, 11], l: 'R_2', txt: v.R2 + ' kΩ', v: k(v.R2) }, D, { id: 'V2', k: 'V', at: [18, 3, 18, 11], l: 'V_2', txt: v.V2 + ' V', v: v.V2 }],
      notes: [{ id: 'ua', at: [11, 1.2], t: 'A', an: 'middle', cls: 'b' }] });
    const r = S.solve(); if (r.ok) S.note('ua', 'U_A = ' + f(r.v(S.node([11, 3])), 2) + ' V');
    return S;
  };

  const cjFig = (el, v) => Fig.stack(el, [
    d => Fig.draw(d, 130, (x, w, h, i) => {
      const UR = i < 1 ? 0 : i === 1 ? v.U1 : v.U2, W = Math.sqrt(1 + UR / 0.7), wpx = Math.min(w * 0.6, 34 * W), cx = w / 2, y = 22, H = 72, L = 8, R = w - 8;
      x.save(); x.fillStyle = 'rgba(231,120,60,.22)'; x.fillRect(L, y, cx - wpx / 2 - L, H); x.fillStyle = 'rgba(31,95,224,.18)'; x.fillRect(cx + wpx / 2, y, R - cx - wpx / 2, H);
      x.strokeStyle = C.ink; x.lineWidth = 1.5; x.strokeRect(L, y, R - L, H); x.setLineDash([4, 3]); x.strokeRect(cx - wpx / 2, y, wpx, H); x.restore();
      for (let j = 0; j < 3; j++) { const yy = y + 16 + j * 22; for (let s = 9; s < wpx / 2; s += 16) { U.text(x, '−', cx - s, yy, C.red, 'center', 14, 800); U.text(x, '+', cx + s, yy, C.blue, 'center', 14, 800); } }
      U.text(x, 'P 区', L + 8, y + H / 2, C.ink, 'left', 13, 700); U.text(x, 'N 区', R - 8, y + H / 2, C.ink, 'right', 13, 700);
      U.text(x, $t`反向电压 ${UR} V`, cx, 10, C.ink, 'center', 13, 700);
      U.arrow(x, cx - wpx / 2, y + H + 9, cx + wpx / 2, y + H + 9, C.gold, 2); U.arrow(x, cx + wpx / 2, y + H + 9, cx - wpx / 2, y + H + 9, C.gold, 2);
      U.text(x, '耗尽层', cx, y + H + 24, C.gold, 'center', 12.5, 700);
    }),
    d => Fig.plot(d, {
      h: 220, xr: [0, Math.ceil(v.U2 * 1.3 / 5) * 5], yr: [0, U.nice(v.C0 * 1.1 / 5) * 5], xlabel: 'U_R / V', ylabel: 'C_j / pF',
      draw(x, F, i) {
        const cj = u => v.C0 / Math.sqrt(1 + u / 0.7);
        F.clip(); U.path(x, F, Fig.pts(0, 30, cj, 400), C.blue, 2.6); F.unclip();
        [[v.U1, i >= 1], [v.U2, i >= 2]].forEach(([u, on], j) => { if (!on) return; U.dot(x, F, u, cj(u), C.red, 5.5); Fig.tag(x, f(cj(u), 1) + ' pF', F.Y(cj(u)) < 56 ? Math.max(F.X(u) + 9, F.X(0) + 62) : F.X(u) + 9, F.Y(cj(u)) - 11, C.red, 'left'); });
      }
    })
  ]);

  const ledSch = (el, v, rev) => {
    const parts = [{ id: 'V', k: 'V', at: rev ? [5, 9, 5, 3] : [5, 3, 5, 9], l: 'U_s', txt: rev ? $t('接反') : v.Us + ' V', v: v.Us, side: -1 }, { id: 'R', k: 'R', at: [8, 3, 13, 3], l: 'R', txt: '?', v: k(v.Rs) },
      { id: 'L', k: 'LED', at: [15, 3, 15, 9], l: 'LED', v: 0, vf: v.UF }].concat(rev ? [{ id: 'Dp', k: 'D', at: [21, 9, 21, 3], l: 'D' }] : []);
    return Sch(el, { w: 24, h: 10.5, min: 11, gnd: [[10, 9]], wires: [[[5, 3], [8, 3]], [[13, 3], [15, 3]], [[5, 9], [15, 9]]].concat(rev ? [[[15, 3], [21, 3]], [[15, 9], [21, 9]]] : []), parts,
      notes: [{ id: 'i', at: [10.5, 5], t: '', an: 'middle', cls: 'b' }] });
  };

  const attenSch = (el, v, ac) => {
    if (!ac) return Sch(el, { w: 26.5, h: 13.5, min: 10.5, color: false, dots: false, gnd: [[12, 12]], wires: [[[5, 6], [6, 6]], [[13, 6], [19, 6]], [[14.5, 1], [22, 1]], [[5, 12], [22, 12]]],
      parts: [{ id: 'u', k: 'AC', at: [5, 6, 5, 12], l: 'u_i', txt: '10 mV', v: 0.01, side: -1 }, { id: 'Rs', k: 'R', at: [6, 6, 10, 6], l: 'R_s', txt: '1 kΩ', v: 1000 }, { id: 'C', k: 'C', at: [10, 6, 13, 6], l: 'C', v: 1e-5 },
        { id: 'Rb', k: 'R', at: [14.5, 1, 14.5, 6], l: 'R_b', txt: v.Rb + ' kΩ', v: k(v.Rb) }, { id: 'D', k: 'D', at: [14.5, 6, 14.5, 12], l: 'D', side: -1 }, { id: 'O', k: 'O', at: [19, 6, 19, 12], u: 'u_o', side: -1 },
        { id: 'Vc', k: 'V', at: [22, 1, 22, 12], l: 'V_c', txt: v.Vc + ' V', v: v.Vc }] });
    return Sch(el, { w: 22, h: 13.5, min: 11, color: false, dots: false, gnd: [[10, 12]], wires: [[[4, 4], [5, 4]], [[9, 4], [19, 4]], [[4, 12], [19, 12]]],
      parts: [{ id: 'u', k: 'AC', at: [4, 4, 4, 12], l: 'u_i', txt: '10 mV', v: 0.01, side: -1 }, { id: 'Rs', k: 'R', at: [5, 4, 9, 4], l: 'R_s', txt: '1 kΩ', v: 1000 },
        { id: 'Rb', k: 'R', at: [11, 4, 11, 12], l: 'R_b', txt: v.Rb + ' kΩ', v: k(v.Rb) }, { id: 'D', k: 'R', at: [16, 4, 16, 12], l: 'r_d', txt: '', v: v.rd }, { id: 'O', k: 'O', at: [19, 4, 19, 12], u: 'u_o', side: -1 }] });
  };

  const clipFig = (el, v) => Fig.stack(el, [
    d => { const S = Sch(d, { w: 28, h: 13.5, min: 10.5, color: false, dots: false, gnd: [[9, 12]], wires: [[[4, 3], [6, 3]], [[11, 3], [24, 3]], [[4, 12], [24, 12]]],
        parts: [{ id: 'u', k: 'AC', at: [4, 3, 4, 12], l: 'u_i', v: 0, side: -1 }, { id: 'R', k: 'R', at: [6, 3, 11, 3], l: 'R', txt: '1 kΩ', v: 1000 },
          { id: 'D1', k: 'D', at: [13, 3, 13, 7], l: 'D_1' }, { id: 'V1', k: 'V', at: [13, 7, 13, 12], l: 'V_1', txt: v.V1 + ' V', v: v.V1 },
          { id: 'D2', k: 'D', at: [18, 7, 18, 3], l: 'D_2' }, { id: 'V2', k: 'V', at: [18, 12, 18, 7], l: 'V_2', txt: v.V2 + ' V', v: v.V2 }, { id: 'O', k: 'O', at: [24, 3, 24, 12], u: 'u_o', side: -1 }] });
      return { step: i => S.light([[], ['D1', 'V1'], ['D2', 'V2'], ['R', v.Um - v.hi > v.Um + v.lo ? 'D1' : 'D2']][i] || []) }; },
    d => Fig.plot(d, {
      h: 230, xr: [0, 2], yr: [-v.Um * 1.15, v.Um * 1.15], xlabel: 't / T', ylabel: 'u / V', xticks: [0, 0.5, 1, 1.5, 2], axes0: true,
      draw(x, F, i) {
        const ui = t => v.Um * Math.sin(2 * Math.PI * t), uo = t => Math.max(i >= 2 ? v.lo : -1e9, Math.min(i >= 1 ? v.hi : 1e9, ui(t)));
        F.clip(); U.path(x, F, Fig.pts(0, 2, ui, 300), C.mut, 1.6, [5, 4]); if (i >= 1) U.path(x, F, Fig.pts(0, 2, uo, 400), C.red, 2.8);
        if (i >= 1) U.hline(x, F, v.hi, C.gold, [3, 3]); if (i >= 2) U.hline(x, F, v.lo, C.gold, [3, 3]); F.unclip();
        Fig.tag(x, 'u_i', F.X(0.25) + 14, F.Y(v.Um) + 4, C.mut);
        if (i >= 1) Fig.tag(x, $t`上限 ${f(v.hi, 1)} V`, F.X(2) - 4, F.Y(v.hi) - 11, C.ink, 'right');
        if (i >= 2) Fig.tag(x, $t`下限 ${f(v.lo, 1)} V`, F.X(1) - 4, F.Y(v.lo) + 12, C.ink, 'right');
      }
    })
  ]);

  const tsenseFig = (el, v) => Fig.views(el, i => i < 2 ? 'line' : 'ptat', (key, box) => {
    if (key === 'ptat') return Fig.plot(box, {
      h: 240, xr: [0, 440], yr: [0, 100], xlabel: 'T / K', ylabel: 'ΔU / mV',
      draw(x, F) {
        const dU = T => 0.08617 * T * Math.log(v.N);
        F.clip(); U.path(x, F, Fig.pts(0, 440, dU), C.blue, 2.6); F.unclip();
        U.dot(x, F, v.T + 273, dU(v.T + 273), C.red, 6); Fig.tag(x, f(dU(v.T + 273), 1) + ' mV', F.X(v.T + 273) - 7, F.Y(dU(v.T + 273)) - 12, C.red, 'right');
        Fig.tag(x, $t`过原点的直线：和绝对温度成正比`, F.X(436), F.Y(12), C.blue, 'right');
      }
    });
    const line = T => 0.6 - 0.0021 * (T - 25);
    return Fig.plot(box, {
      h: 240, xr: [-40, 150], yr: [0.3, 0.8], xlabel: 't / °C', ylabel: 'U_D / V', left: 46,
      draw(x, F, i) {
        F.clip(); U.path(x, F, Fig.pts(-40, 150, line), C.blue, 2.6); if (i >= 1) U.path(x, F, Fig.pts(-40, 150, T => line(T) + UT * Math.log(1.1)), C.red, 1.8, [6, 4]); F.unclip();
        U.dot(x, F, 25, 0.6, C.ink, 5); Fig.tag(x, '25 °C，0.600 V', F.X(25) + 8, F.Y(0.6) - 11, C.ink);
        if (i >= 0) { U.hline(x, F, v.U, C.gold, [4, 3]); U.dot(x, F, v.T, v.U, C.red, 6); Fig.tag(x, f(v.T, 0) + ' °C', F.X(v.T) - 6, F.Y(v.U) + 14, C.red, 'right'); }
        if (i >= 1) Fig.tag(x, $t`红虚线：电流大 10 %（几乎重合）`, F.X(148), F.Y(0.77), C.red, 'right');
      }
    });
  });

  const zenerSch = (el, v) => {
    const S = Sch(el, { w: 25, h: 12, min: 11, gnd: [[11, 10]], wires: [[[5, 3], [7, 3]], [[12, 3], [20, 3]], [[5, 10], [20, 10]]],
      parts: [{ id: 'V', k: 'V', at: [5, 3, 5, 10], l: 'U_I', txt: v.Un + ' V', v: v.Un, side: -1 }, { id: 'R', k: 'R', at: [7, 3, 12, 3], l: 'R', txt: '?', v: v.Rs },
        { id: 'Z', k: 'ZD', at: [14, 10, 14, 3], l: 'D_Z', txt: v.Uz + ' V', vz: v.Uz }, { id: 'RL', k: 'R', at: [20, 3, 20, 10], l: 'R_L', txt: '', v: v.Uz / v.IL * 1000 }],
      notes: [{ id: 'iz', at: [13.3, 11.3], t: '', an: 'end', cls: 'b' }, { id: 'il', at: [15, 11.3], t: '', an: 'start', cls: 'b' }] });
    S.show2 = () => { const r = S.solve(); if (r.ok) { S.note('iz', 'I_Z = ' + f(-r.i('Z') * 1000, 1) + ' mA'); S.note('il', 'I_L = ' + f(r.i('RL') * 1000, 1) + ' mA'); } };
    S.show2(); return S;
  };

  /* mode: 'n' 正常；'f1' D_1 短路、电源 1 停电；'f2' 备用二极管开路、主路拔掉 */
  const orSch = (el, v, mode) => {
    const hi1 = v.U1 > v.U2, vm = mode === 'f1', act = hi1 ? 1 : 2, sby = 3 - act;
    const src = (n, at, side) => vm && n === 1 ? { id: 'V1', k: 'VM', at, l: 'U_1', txt: '?', side, show: r => f(r.u('V1'), 1, 'V') } : mode === 'f2' && n === act ? { id: 'V' + n, k: 'O', at, l: 'U_' + n, side } : { id: 'V' + n, k: 'V', at, l: 'U_' + n, txt: v['U' + n] + ' V', v: v['U' + n], side };
    const dio = (n, at) => vm && n === 1 ? { id: 'D1', k: 'R', at, l: '短路', v: 0.01 } : mode === 'f2' && n === sby ? { id: 'D' + n, k: 'O', at, l: '开路' } : { id: 'D' + n, k: 'D', at, l: 'D_' + n, vf: 0.9 };
    const S = Sch(el, { w: 25, h: 16, min: 11, gnd: [[14, 14]], wires: [[[5, 3], [8, 3]], [[12, 3], [20, 3]], [[10, 8], [12, 8]], [[16, 8], [18, 8], [18, 3]], [[5, 14], [20, 14]]],
      parts: [src(1, [5, 3, 5, 14], -1), dio(1, [8, 3, 12, 3]), src(2, [10, 8, 10, 14], 1), dio(2, [12, 8, 16, 8]), { id: 'RL', k: 'R', at: [20, 3, 20, 14], l: 'R_L', txt: v.RL + ' Ω', v: v.RL }],
      notes: [{ id: 'uo', at: [20.5, 1.2], t: 'U_o', an: 'end', cls: 'b' }].concat(vm ? [{ at: [5, 15.2], t: '停电', an: 'middle', cls: 'red' }] : mode === 'f2' ? [{ at: [act === 1 ? 5 : 10, 15.2], t: '拔掉', an: 'middle', cls: 'red' }] : []) });
    S.show2 = () => { const r = S.solve(); if (r.ok) S.note('uo', 'U_o = ' + f(r.v(S.node([20, 3])), 2) + ' V'); };
    S.show2(); return S;
  };
  Drill.add('ch1', [
    /* ---------- 基础 ---------- */
    {
      id: 'carrier', lv: 1, kp: ['载流子与掺杂', '温度特性'], t: '掺杂硅里，谁多谁少，谁怕热',
      vars: { ND: [1e16, 5e15, 2e16], T: [125, 100, 150], ni2: [5e12, 1.4e12, 1.4e13] }, calc: v => ({ p: 2.25e20 / v.ND, p2: v.ni2 * v.ni2 / v.ND }),
      stem: v => $t`一片硅掺了磷，N_D = ${sci(v.ND)} cm⁻³。室温下本征载流子浓度 n_i = 1.5 × 10^{10} cm⁻³，升到 ${v.T} °C 时 n_i = ${sci(v.ni2)} cm⁻³。求室温下的电子浓度 n、空穴浓度 p，以及 ${v.T} °C 时的空穴浓度。（大数可以写成 2.25e4 这样。）`,
      fig: carrierFig,
      ask: [{ l: 'n =', a: v => v.ND, u: 'cm⁻³' }, { l: 'p =', a: v => v.p, u: 'cm⁻³' }, { l: $t('高温下') + ' p =', a: v => v.p2, u: 'cm⁻³', tol: 0.03 },
        { q: '从室温升到高温，多子和少子浓度怎么变', o: ['多子几乎不变，少子猛增', '两者按同样的倍数增加', '多子猛增，少子几乎不变'], a: 0, why: ['', '多子是掺进去的杂质给的，早就电离完了，温度再高也就是那么多。', '反过来了：受温度摆布的是靠热激发产生的那一部分。'] }],
      hint: ['磷是五价元素：每个磷原子交出一个自由电子。', '不管掺不掺杂，热平衡下都有 n·p = n_i²。'],
      sol: [
        ['先认清掺的是什么', v => $t`磷有 5 个外层电子，4 个和硅结合，多出的 1 个在室温下就自由了。所以电子是多子，数目基本等于掺杂浓度（热激发的那一点可以忽略）：<span class="f">n ≈ N_D = ${sci(v.ND)} cm⁻³</span>`],
        ['用 n·p = n_i² 求少子', v => $t`电子多了，空穴遇到电子复合掉的机会也多了，两者的乘积仍然等于 n_i²：<span class="f">p = n_i² / n = (1.5 × 10^{10})² / ${sci(v.ND)} = ${sci(v.p)} cm⁻³</span>比电子少得多：大约只有 ${sci(v.p / v.ND)} 倍。`],
        ['换成高温再算一次', v => $t`掺杂浓度不随温度变，n 还是 ${sci(v.ND)}；变的是 n_i：<span class="f">p = (${sci(v.ni2)})² / ${sci(v.ND)} = ${sci(v.p2)} cm⁻³</span>涨了约 ${sci(v.p2 / v.p)} 倍。`],
        ['看出后果', '二极管的反向电流、三极管的穿透电流都靠少子，所以它们对温度极其敏感；多子几乎不动，掺杂区的导电能力变化不大。']
      ],
      chk: v => $t`高温下 n_i = ${sci(v.ni2)}，仍比 N_D = ${sci(v.ND)} 小很多，"n ≈ N_D" 的近似还能用。`,
      way: '先认出谁是多子（看掺的是磷还是硼），多子 ≈ 掺杂浓度，少子 = n_i² / 多子。',
      trap: '以为掺磷后硅带负电。磷原子交出电子后自己变成带正电的离子，整块材料仍然是电中性的。'
    },
    {
      id: 'exp', lv: 1, kp: ['伏安特性', '温度特性'], t: '电流翻几十倍，压降多多少',
      vars: { U1: [0.6, 0.66, 0.7], I1: [0.2, 1, 5], I2: [10, 2, 100], dT: [40, 60, -30] },
      calc: v => ({ U2: v.U1 + UT * Math.log(v.I2 / v.I1), U3: v.U1 - 0.002 * v.dT }),
      stem: v => $t`一只硅二极管，室温下 I_D = ${v.I1} mA 时 U_D = ${v.U1} V。① 电流加大到 ${v.I2} mA，U_D 约为多少？② 电流保持 ${v.I1} mA、温度变化 ${v.dT > 0 ? '+' : '−'}${Math.abs(v.dT)} K，U_D 又约为多少？（U_T = 26 mV，温度系数按 −2 mV/K）`,
      fig: ivFig,
      ask: [{ l: '① U_D =', a: v => v.U2, u: 'V', tol: 0.008 }, { l: '② U_D =', a: v => v.U3, u: 'V', tol: 0.008 }, { q: '室温下想让压降再多 60 mV，电流大约要变成原来的', o: ['2 倍', '10 倍', '60 倍'], a: 1, why: ['翻一倍只多 26 mV × ln 2 ≈ 18 mV。', '', '压降和电流是对数关系，不是正比。'] }],
      hint: ['正向导通时 i ≈ I_S·e^{u/U_T}，两个状态相除，I_S 就消掉了。', '温度升高，同样的电流需要的电压变小。'],
      sol: [
        ['把两个状态相除，消掉未知的 I_S', '正向导通后指数项远大于 1，两个电流之比只和电压差有关：<span class="f">i_2 / i_1 = e^{(u_2 − u_1)/U_T} → u_2 − u_1 = U_T·ln(i_2 / i_1)</span>'],
        ['代入电流比', v => $t`<span class="f">U_D = ${v.U1} V + 26 mV × ln(${v.I2} / ${v.I1}) = ${v.U1} + ${f(UT * Math.log(v.I2 / v.I1), 3)} = ${f(v.U2, 3)} V</span>电流变成 ${f(v.I2 / v.I1, 0)} 倍，压降只多了 ${f(UT * Math.log(v.I2 / v.I1) * 1000, 0)} mV。在对数坐标上，指数曲线是一条直线。`],
        ['温度：整条曲线左右平移', v => $t`电流不变时，温度每变 1 K，压降约变 −2 mV：<span class="f">U_D = ${v.U1} − 0.002 × (${v.dT}) = ${f(v.U3, 3)} V</span>${v.dT > 0 ? $t('升温，曲线向左移。') : $t('降温，曲线向右移。')}`]
      ],
      chk: '用"每 10 倍 60 mV"口算对一下：电流比是几个 10 倍，就加几个 60 mV。',
      way: '同一只管子的两个工作状态：比电流用 U_T·ln，比温度用 −2 mV/K。',
      trap: '把压降当成和电流成正比。电流大 50 倍，压降只多约 0.1 V，绝不是 50 倍。'
    },
    {
      id: 'onoff', lv: 1, kp: ['二极管模型和通断判断'], t: '这只二极管到底通不通',
      vars: { V1: [12, 9, 15], R1: [2, 3, 1], R2: [4, 1, 2], V2: [5, 3, 6] },
      calc: v => { const Uo = v.V1 * v.R2 / (v.R1 + v.R2), on = Uo - v.V2 > 0.7, UA = on ? v.V2 + 0.7 : Uo; return { Uo, on, UA, ID: on ? (v.V1 - UA) / v.R1 - UA / v.R2 : 0 }; },
      stem: v => $t`V_1 = ${v.V1} V 经 R_1 = ${v.R1} kΩ 接到节点 A，A 对地接 R_2 = ${v.R2} kΩ；二极管阳极接 A、阴极接 V_2 = ${v.V2} V。用恒压降模型（0.7 V）判断二极管状态，求 U_A 和 I_D。`,
      fig: (el, v) => Fig.views(el, i => i < 0 ? 'full' : i < 2 || !v.on ? (i >= 2 ? 'full' : 'open') : 'on', (key, box) => { const S = onoffSch(box, v, key); return { step: i => S.light([['R1', 'R2'], ['D', 'V2'], ['D'], ['R1', 'R2']][i] || []) }; }),
      ask: [{ q: '二极管', o: ['导通', '截止'], a: v => v.on ? 0 : 1, why: ['先把二极管拿掉，看 A 点电位比 V_2 高出多少。', '先把二极管拿掉，看 A 点电位比 V_2 高出多少。'] }, { l: 'U_A =', a: v => v.UA, u: 'V' }, { l: 'I_D =', a: v => v.ID, u: 'mA' }],
      hint: ['先假装二极管不存在，A 点就是一个普通的分压。', '阳极比阴极高出 0.7 V 以上才会导通。'],
      sol: [
        ['断开二极管，求 A 点电位', v => $t`拿掉二极管后只剩 R_1、R_2 分压：<span class="f">U_A′ = V_1·R_2 / (R_1 + R_2) = ${v.V1} × ${v.R2} / (${v.R1} + ${v.R2}) = ${f(v.Uo, 2)} V</span>`],
        ['看二极管两端的电压', v => v.on ? $t`阳极 ${f(v.Uo, 2)} V，阴极 ${v.V2} V，正向电压 ${f(v.Uo - v.V2, 2)} V，超过 0.7 V，所以一接上就会导通。` : $t`阳极 ${f(v.Uo, 2)} V，阴极 ${v.V2} V，正向电压只有 ${f(v.Uo - v.V2, 2)} V，达不到 0.7 V，二极管截止。`],
        ['按判断结果换模型', v => v.on ? $t`导通的二极管换成 0.7 V 的电压源，A 点被它钉住：<span class="f">U_A = V_2 + 0.7 = ${f(v.UA, 2)} V</span>` : $t`截止的二极管就是开路，电路和刚才断开时一样：<span class="f">U_A = ${f(v.Uo, 2)} V</span>`],
        ['列节点电流求 I_D', v => v.on ? $t`流进 A 的电流减去流入 R_2 的电流，剩下的全走二极管：<span class="f">I_D = (V_1 − U_A)/R_1 − U_A/R_2 = ${f((v.V1 - v.UA) / v.R1, 3)} − ${f(v.UA / v.R2, 3)} = ${f(v.ID, 3)} mA</span>` : '开路支路没有电流：<span class="f">I_D = 0</span>']
      ],
      chk: v => v.on ? '算出的 I_D 是正的（从阳极流向阴极），和"导通"的假设一致。' : '二极管两端电压小于 0.7 V，和"截止"的假设一致。',
      way: '断开 → 求两端电位 → 判通断 → 换模型 → 最后检查假设（导通的电流要为正，截止的电压要小于 0.7 V）。',
      trap: '看到阳极接着"高电压的电源"就说导通。要比较的是二极管两端的实际电位，不是电源的标称值。'
    },
    {
      id: 'cj', lv: 1, kp: ['结电容和特殊二极管', 'PN 结与单向导电'], t: '变容二极管：用电压调电容',
      vars: { C0: [40, 60, 30], U1: [1, 2, 0.5], U2: [8, 12, 5] },
      calc: v => { const c = u => v.C0 / Math.sqrt(1 + u / 0.7); return { c1: c(v.U1), c2: c(v.U2), ratio: Math.sqrt(c(v.U1) / c(v.U2)) }; },
      stem: v => $t`一只变容二极管，零偏结电容 C_{j0} = ${v.C0} pF，内建电压 V_{bi} = 0.7 V，按 C_j = C_{j0} / √(1 + U_R / V_{bi}) 变化。反向电压从 ${v.U1} V 调到 ${v.U2} V，两处的结电容是多少？用它和电感组成调谐回路（f = 1 / (2π√(LC))），频率变为原来的几倍？`,
      fig: cjFig,
      ask: [{ l: v => $t`U_R = ${v.U1} V 时 C_j =`, a: v => v.c1, u: 'pF' }, { l: v => $t`U_R = ${v.U2} V 时 C_j =`, a: v => v.c2, u: 'pF' }, { l: 'f_2 / f_1 =', a: v => v.ratio, u: '' },
        { q: '反向电压加大，耗尽层和结电容', o: ['耗尽层变宽，电容变小', '耗尽层变窄，电容变大', '耗尽层变宽，电容变大'], a: 0, why: ['', '反压是把两边的载流子往外拉，只会更宽。', '像平行板电容器：板距越大，电容越小。'] }],
      hint: ['耗尽层两侧的离子像电容器的两块板，中间没有载流子。', 'f 和 √C 成反比。'],
      sol: [
        ['先想清楚电容从哪来', '耗尽层里没有能动的电荷，像绝缘层；两侧的 P 区、N 区像两块极板。反向电压越大，耗尽层越宽，相当于极板拉远，电容变小。二极管反偏时几乎不过电流，所以能当"用电压调的电容"。'],
        ['代入第一个电压', v => $t`<span class="f">C_1 = ${v.C0} / √(1 + ${v.U1}/0.7) = ${f(v.c1, 2)} pF</span>`],
        ['代入第二个电压', v => $t`<span class="f">C_2 = ${v.C0} / √(1 + ${v.U2}/0.7) = ${f(v.c2, 2)} pF</span>`],
        ['换算成频率比', v => $t`电感不变时频率与 √C 成反比：<span class="f">f_2 / f_1 = √(C_1 / C_2) = √(${f(v.c1, 2)} / ${f(v.c2, 2)}) = ${f(v.ratio, 2)}</span>改一个直流电压就换了台，这就是收音机、压控振荡器里的电调谐。`]
      ],
      chk: '电容变小、频率变高，方向一致；电压增大很多倍，电容只按平方根下降。',
      way: '反偏：看势垒电容，电压越大电容越小；正偏：扩散电容为主，电流越大电容越大。',
      trap: '让变容二极管工作在正偏。正偏会导通，电容既不可控，回路还被二极管短掉。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'led', lv: 2, kp: ['二极管模型和通断判断', '结电容和特殊二极管'], t: '给指示灯 LED 配限流电阻',
      vars: { Us: [24, 12, 24], UF: [2, 3, 1.8], IF: [10, 15, 5], Rs: [2.2, 0.62, 4.3] },
      calc: v => ({ R: (v.Us - v.UF) / v.IF, I: (v.Us - v.UF) / v.Rs, P: Math.pow(v.Us - v.UF, 2) / v.Rs / 1000 }),
      stem: v => $t`用 ${v.Us} V 控制信号点亮一只指示灯 LED，正向压降 ${v.UF} V，希望电流约 ${v.IF} mA。① 限流电阻理论值多大？② 选 E24 标准值 ${v.Rs} kΩ，实际电流和电阻功耗是多少？③ 现场接线把正负接反了会怎样？`,
      fig: (el, v) => Fig.views(el, i => i < 3 ? 'n' : 'rev', (key, box) => { const S = ledSch(box, v, key === 'rev'); return { step: i => { if (i >= 0) S.label('R', i >= 1 ? v.Rs + ' kΩ' : f(v.R, 2) + ' kΩ'); const r = S.solve(); if (i >= 1 && r.ok) S.note('i', 'I = ' + f(Math.abs(r.i('R')) * 1000, 1) + ' mA'); S.light([['R'], ['R'], ['R'], ['Dp', 'L']][i] || []); }, tick: dt => S.tick(dt) }; }),
      ask: [{ l: $t('理论值') + ' R =', a: v => v.R, u: 'kΩ' }, { l: $t('实际') + ' I =', a: v => v.I, u: 'mA' }, { l: 'P_R =', a: v => v.P, u: 'W', tol: 0.03 },
        { q: '电源接反时', o: ['没事：LED 是二极管，反向本来就不导通', 'LED 反向耐压通常只有 5 V 左右，会被击穿；应再加一只二极管保护', '把限流电阻换大一倍就安全了'], a: 1, why: ['整流二极管反向耐压几百伏，LED 通常只有几伏。', '', '反向时 LED 几乎没电流，电阻上没有压降，电源电压全加在 LED 上，电阻再大也没用。'] }],
      hint: ['LED 导通后用恒压降模型，压降换成它自己的 U_F，不是 0.7 V。', '电阻上的电压 = 电源电压 − LED 压降。'],
      sol: [
        ['列回路：剩下的电压给电阻', v => $t`LED 导通时两端约 ${v.UF} V（LED 的禁带比硅宽，压降大）。电阻承受其余部分：<span class="f">R = (U_s − U_F) / I_F = (${v.Us} − ${v.UF}) V / ${v.IF} mA = ${f(v.R, 2)} kΩ</span>`],
        ['换标准值，回算电流', v => $t`<span class="f">I = (${v.Us} − ${v.UF}) / ${v.Rs} kΩ = ${f(v.I, 2)} mA</span>和目标差 ${f(Math.abs(v.I / v.IF - 1) * 100, 1)} %，亮度看不出区别。`],
        ['算电阻功耗，选功率', v => $t`<span class="f">P_R = (U_s − U_F)² / R = ${f(v.Us - v.UF, 1)}² / ${v.Rs * 1000} Ω = ${f(v.P, 3)} W</span>额定功率按实际功耗的两倍左右选，这里取 ${v.P > 0.125 ? '0.5' : '0.25'} W。`],
        ['防反接', '反接时 LED 截止，没有电流，电阻不分压，电源电压整个反加在 LED 上。给 LED 反向并联一只普通二极管：反接时它导通，把 LED 两端钳在约 0.7 V。（串联一只二极管挡住反向电流也可以。）']
      ],
      chk: v => $t`电压分配：${v.UF} V（LED） + ${f(v.I, 2)} mA × ${v.Rs} kΩ = ${f(v.UF + v.I * v.Rs, 1)} V，等于电源电压。`,
      way: '限流电阻 = (电源 − 器件压降) / 目标电流，换标准值后回算电流和功耗。',
      trap: '忘了减去 U_F，直接用 U_s / I_F。电源电压越低，这个错误越大。'
    },
    {
      id: 'atten', lv: 2, kp: ['动态电阻 r_d', '二极管模型和通断判断'], t: '用直流电压控制的衰减器',
      vars: { Vc: [5, 10, 2], Rb: [4.3, 4.3, 13] },
      calc: v => { const I = (v.Vc - 0.7) / v.Rb, rd = 26 / I, Rp = 1 / (1 / rd + 1 / (v.Rb * 1000)); return { I, rd, Rp, uo: 10 * Rp / (1000 + Rp) }; },
      stem: v => $t`图中 V_c = ${v.Vc} V 经 R_b = ${v.Rb} kΩ 给二极管提供直流电流；10 mV（峰值）的小信号经 R_s = 1 kΩ 和电容 C 加到二极管上，C 对信号相当于短路。求二极管的直流电流、动态电阻 r_d 和输出幅度 u_o。`,
      fig: (el, v) => Fig.views(el, i => i < 2 ? 'dc' : 'ac', (key, box) => { const S = attenSch(box, v, key === 'ac'); if (key === 'ac') S.label('D', f(v.rd, 1) + ' Ω'); return { step: i => S.light([['Vc', 'Rb', 'D'], ['D'], ['D', 'Rb'], ['Rs', 'D'], ['D']][i] || []) }; }),
      ask: [{ l: 'I_D =', a: v => v.I, u: 'mA' }, { l: 'r_d =', a: v => v.rd, u: 'Ω' }, { l: 'u_o =', a: v => v.uo, u: 'mV', tol: 0.03 },
        { q: '把 V_c 调高，u_o 会', o: ['变大', '变小', '不变'], a: 1, why: ['电流越大 r_d 越小，分到的信号越少。', '', 'r_d 跟着直流电流走，不是固定值。'] }],
      hint: ['电容隔直：算直流时信号那一路是断开的。', '对小信号，导通的二极管是一个电阻 r_d = U_T / I_D。'],
      sol: [
        ['直流：电容断开，求 I_D', v => $t`只剩 V_c、R_b、二极管。二极管用恒压降模型：<span class="f">I_D = (V_c − 0.7) / R_b = (${v.Vc} − 0.7) / ${v.Rb} = ${f(v.I, 3)} mA</span>`],
        ['由直流电流求 r_d', v => $t`在工作点上把指数曲线看成它的切线，斜率的倒数就是动态电阻：<span class="f">r_d = U_T / I_D = 26 mV / ${f(v.I, 3)} mA = ${f(v.rd, 1)} Ω</span>德国教材叫 differentieller Widerstand，英美叫 small-signal resistance。`],
        ['画交流通路', '电容短路，直流电源 V_c 不随信号变化、相当于接地。于是 R_b 和 r_d 并联在输出端和地之间。'],
        ['分压求 u_o', v => $t`<span class="f">r_d ∥ R_b = ${f(v.Rp, 1)} Ω</span><span class="f">u_o = u_i·(r_d ∥ R_b) / (R_s + r_d ∥ R_b) = 10 mV × ${f(v.Rp, 1)} / (1000 + ${f(v.Rp, 1)}) = ${f(v.uo, 3)} mV</span>`],
        ['看出用处和限制', 'V_c 越高，I_D 越大，r_d 越小，输出越小：一个直流电压就能调音量。限制是二极管上的信号必须很小（几毫伏），否则曲线不能当直线，波形会失真。']
      ],
      chk: v => $t`二极管上的信号只有 ${f(v.uo, 2)} mV，远小于 U_T = 26 mV，小信号模型站得住。`,
      way: '先直流求 Q，再由 Q 求 r_d，最后在交流通路里当电阻算。三极管放大电路就是同一套步骤。',
      trap: '用 0.7 V / I_D 当动态电阻。0.7 V / I_D 是"直流电阻"，比 r_d 大几十倍。'
    },
    {
      id: 'clip', lv: 2, kp: ['二极管模型和通断判断', 'PN 结与单向导电'], t: '双向限幅电路：画出输出波形',
      vars: { Um: [10, 8, 12], V1: [3, 2, 5], V2: [3, 4, 1] },
      calc: v => ({ hi: v.V1 + 0.7, lo: -(v.V2 + 0.7), Ip: Math.max(v.Um - v.V1 - 0.7, v.Um - v.V2 - 0.7) }),
      stem: v => $t`图示限幅电路，u_i 是幅值 ${v.Um} V 的正弦波，R = 1 kΩ，V_1 = ${v.V1} V，V_2 = ${v.V2} V，二极管按恒压降 0.7 V。求 u_o 的上限、下限和流过 R 的最大电流（大小）。`,
      fig: clipFig,
      ask: [{ l: $t('上限') + ' =', a: v => v.hi, u: 'V' }, { l: $t('下限') + ' =', a: v => v.lo, u: 'V' }, { l: 'I_{max} =', a: v => v.Ip, u: 'mA' }],
      hint: ['先分三段想：u_i 不大不小时两只二极管都截止。', '哪只二极管先导通，输出就被它那一路的电位钉住。'],
      sol: [
        ['中间一段：两只都截止', 'u_i 在两个门限之间时，两条支路都不通，R 里没有电流，也就没有压降：<span class="f">u_o = u_i</span>'],
        ['正半周：D_1 导通', v => $t`D_1 的阴极接在 +${v.V1} V 上。输出超过 ${v.V1} + 0.7 时它导通，把输出钉住：<span class="f">u_o ≤ V_1 + 0.7 = ${f(v.hi, 1)} V</span>多出来的电压落在 R 上。`],
        ['负半周：D_2 导通', v => $t`D_2 的阳极接在 −${v.V2} V 上。输出比它低 0.7 V 时导通：<span class="f">u_o ≥ −(V_2 + 0.7) = ${f(v.lo, 1)} V</span>`],
        ['求 R 上的最大电流', v => $t`电流最大发生在 u_i 到峰值、R 两端电压最大的时候。上半周 ${v.Um} − ${f(v.hi, 1)} = ${f(v.Um - v.hi, 1)} V，下半周 ${v.Um} − ${f(-v.lo, 1)} = ${f(v.Um + v.lo, 1)} V，取大的：<span class="f">I_{max} = ${f(v.Ip, 1)} V / 1 kΩ = ${f(v.Ip, 1)} mA</span>`]
      ],
      chk: '限幅电路的输出不可能超过输入本身，也不会超出两个门限之间的范围。',
      way: '找出每只二极管开始导通时的输出电位，那就是门限；门限之间输出跟随输入。',
      trap: '忘了 0.7 V，把门限写成 ±V。门限是电源电位再加（或减）一个二极管压降。'
    },
    {
      id: 'tsense', lv: 2, kp: ['温度特性', '伏安特性'], t: '把二极管当温度计',
      vars: { U: [0.474, 0.663, 0.39], N: [10, 10, 8] },
      calc: v => { const T = 25 + (0.6 - v.U) / 0.0021; return { T, err: 26 * Math.log(1.1) / 2.1, dU: 0.08617 * (T + 273) * Math.log(v.N) }; },
      stem: v => $t`一只二极管用 100 µA 恒流供电，25 °C 时 U_D = 0.600 V，温度系数 −2.1 mV/K。① 现在量到 ${v.U} V，温度多少？② 如果恒流源偏大 10 %，读出的温度差多少度（按 U_T = 26 mV 估算）？③ 改用两档电流法：同一只管子先后通 I 和 ${v.N}·I，两次压降之差 ΔU 是多少？（k/q = 86.17 µV/K）`,
      fig: tsenseFig,
      ask: [{ l: 't =', a: v => v.T, u: '°C', abs: 1, tol: 0.01 }, { l: $t('温度误差') + ' |Δt| =', a: v => v.err, u: 'K', tol: 0.05 }, { l: 'ΔU =', a: v => v.dU, u: 'mV' }],
      hint: ['电流固定时，压降随温度线性下降。', '两次测量相减，未知的 I_S 消掉了。'],
      sol: [
        ['由压降的变化反推温度', v => $t`和 25 °C 时相比，压降变了 ${f((v.U - 0.6) * 1000, 0)} mV，每开尔文 −2.1 mV：<span class="f">t = 25 + (0.600 − ${v.U}) V / 2.1 mV/K = ${f(v.T, 0)} °C</span>`],
        ['电流不准带来的误差', v => $t`电流大 10 %，压降按对数多一点：<span class="f">Δu = U_T·ln 1.1 = 26 × 0.0953 = 2.48 mV，Δt = 2.48 / 2.1 = ${f(v.err, 2)} K</span>读出的温度偏低约 1 K。对数关系很"迟钝"，电流源不需要特别精密。`],
        ['两档电流相减', v => $t`同一个温度下：<span class="f">ΔU = (kT/q)·ln N = 86.17 µV × ${f(v.T + 273, 0)} × ln ${v.N} = ${f(v.dU, 1)} mV</span>T 要用开尔文。结果里没有 I_S，换一只管子也不用重新标定。`],
        ['比较两种做法', '单电流法信号大（−2 mV/K），但每只管子起点不同，要标定一次；两电流法信号小（约 0.2 mV/K），需要低噪声放大，却天生和绝对温度成正比（PTAT）。很多芯片内部的温度传感器用的是后一种。']
      ],
      chk: '压降比 25 °C 时小，说明温度比 25 °C 高；反之更低。先判断方向，再看数值。',
      way: '传感器题先问：被测量改变什么电量、灵敏度多大、什么会造成假读数。',
      trap: '把开尔文和摄氏度混用。温度"差"两者一样，但 kT/q 里的 T 一定是开尔文。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'zener', lv: 3, kp: ['击穿和稳压管'], t: '读数据手册，设计稳压管限流电阻',
      vars: { Un: [24, 12, 15], tl: [15, 10, 10], Uz: [5.1, 5.1, 6.2], IL: [20, 15, 25], Rs: [560, 270, 220] },
      calc: v => { const hi = v.Un * (1 + v.tl / 100), lo = v.Un * (1 - v.tl / 100), Izm = 500 / v.Uz; return { hi, lo, Izm, Rmin: (hi - v.Uz) / Izm * 1000, Rmax: (lo - v.Uz) / (5 + v.IL) * 1000, PR: (hi - v.Uz) * (hi - v.Uz) / v.Rs, PZ: v.Uz * (hi - v.Uz) / v.Rs * 1000 }; },
      stem: v => $t`要从 ${v.Un} V（波动 ±${v.tl} %）的电源得到约 ${v.Uz} V，给一个 0 ~ ${v.IL} mA 的负载（插头可能拔掉）。稳压管数据手册：U_Z = ${v.Uz} V，保证稳压的最小电流 I_{Zmin} = 5 mA，最大耗散功率 P_{ZM} = 500 mW。求限流电阻 R 的范围；若选 ${v.Rs} Ω，电阻的最大功耗是多少？`,
      fig: (el, v) => { const S = zenerSch(el, v); return { step: i => {
        const hiLoad = i === 1, U0 = i === 0 ? v.hi : i === 1 ? v.lo : i >= 2 ? v.hi : v.Un;
        S.set({ V: U0, RL: i === 0 || i >= 3 ? 1e12 : v.Uz / v.IL * 1000, R: v.Rs }); S.label('V', f(U0, 1) + ' V'); S.label('R', i >= 2 ? v.Rs + ' Ω' : '?'); S.label('RL', i === 0 || i >= 3 ? $t('拔掉') : v.IL + ' mA'); S.show2(); if (i < 2) { S.note('iz', ''); S.note('il', ''); }
        S.light([['V', 'Z'], ['V', 'RL'], ['R'], ['R', 'Z']][i] || []);
      }, tick: dt => S.tick(dt) }; },
      ask: [{ l: 'R_{min} =', a: v => v.Rmin, u: 'Ω' }, { l: 'R_{max} =', a: v => v.Rmax, u: 'Ω' }, { l: 'P_{R,max} =', a: v => v.PR, u: 'W', tol: 0.03 },
        { q: '范围里为什么宁可选偏大的 R', o: ['偏小的 R 稳压更可靠，应该选小的', '偏大的 R（留一点余量）电阻和稳压管发热都少', '范围内任何值功耗都一样'], a: 1, why: ['只要 I_Z 不低于 5 mA 就稳得住，多出来的电流只会变成热量。', '', 'R 越小总电流越大，多出的部分全在稳压管和电阻上发热。'] }],
      hint: ['两个最坏情况：稳压管电流最大、最小分别出现在什么时候？', 'I_{Zmax} 由功耗得出：P_{ZM} / U_Z。'],
      sol: [
        ['最危险的情况：输入最高、负载拔掉', v => $t`这时 R 送来的电流全部进稳压管，不能超过 I_{Zmax} = P_{ZM}/U_Z = ${f(v.Izm, 0)} mA：<span class="f">R ≥ (U_{Imax} − U_Z) / I_{Zmax} = (${f(v.hi, 1)} − ${v.Uz}) V / ${f(v.Izm, 0)} mA = ${f(v.Rmin, 0)} Ω</span>`],
        ['最难稳的情况：输入最低、负载最重', v => $t`R 送来的电流要同时喂饱负载，还得给稳压管留 5 mA：<span class="f">R ≤ (U_{Imin} − U_Z) / (I_{Zmin} + I_{Lmax}) = (${f(v.lo, 1)} − ${v.Uz}) V / (5 + ${v.IL}) mA = ${f(v.Rmax, 0)} Ω</span>`],
        ['选标准值', v => $t`取 ${v.Rs} Ω：落在 ${f(v.Rmin, 0)} ~ ${f(v.Rmax, 0)} Ω 之间，偏大但 5 % 的误差仍不越界。图上是输入最高时的实际电流。`],
        ['算两个器件的功耗', v => $t`<span class="f">P_R = (${f(v.hi, 1)} − ${v.Uz})² / ${v.Rs} = ${f(v.PR, 2)} W</span><span class="f">P_Z = U_Z·I_Z = ${v.Uz} × ${f((v.hi - v.Uz) / v.Rs * 1000, 1)} mA = ${f(v.PZ, 0)} mW</span>电阻要选额定功率至少 ${v.PR > 0.5 ? '2' : v.PR > 0.25 ? '1' : '0.5'} W 的；稳压管 ${f(v.PZ, 0)} mW 在 500 mW 以内。`],
        ['知道什么时候该换方案', '这种电路空载时也在耗电，负载电流大时效率很差。负载超过几十毫安，应换成串联型稳压或三端稳压器。']
      ],
      chk: v => $t`把 ${v.Rs} Ω 代回最坏情况②：总电流 ${f((v.lo - v.Uz) / v.Rs * 1000, 1)} mA，减负载 ${v.IL} mA，稳压管还有 ${f((v.lo - v.Uz) / v.Rs * 1000 - v.IL, 1)} mA，大于 5 mA。`,
      way: '两个极端各列一个不等式：输入最高 + 负载最轻保安全；输入最低 + 负载最重保稳压。',
      trap: '只按额定输入、额定负载算一个 R。稳压电路正是在偏离额定时才出事。'
    },
    {
      id: 'redund', lv: 3, kp: ['二极管模型和通断判断', 'PN 结与单向导电', '结电容和特殊二极管'], t: '两路 24 V 冗余供电：算损耗、查故障',
      vars: { U1: [24.2, 24, 23.6], U2: [23.6, 24.5, 24.4], RL: [12, 24, 16] },
      calc: v => { const hi = Math.max(v.U1, v.U2), Uo = hi - 0.9; return { Uo, P: 0.9 * Uo / v.RL, Ps: 0.45 * (hi - 0.45) / v.RL }; },
      stem: v => $t`控制柜里两路电源 U_1 = ${v.U1} V、U_2 = ${v.U2} V 各经一只二极管并到负载 R_L = ${v.RL} Ω 上，一路坏了另一路顶上。硅功率二极管压降按 0.9 V。① 正常时 U_o 和导通二极管的功耗是多少？② 换成压降 0.45 V 的肖特基管，功耗多少？③ 按故障现象判断坏在哪。`,
      fig: (el, v) => Fig.views(el, i => i === 2 ? 'f1' : i >= 3 ? 'f2' : 'n', (key, box) => { const S = orSch(box, v, key); return { step: i => {
        if (key === 'n') { S.by.D1.vf = S.by.D2.vf = i === 1 ? 0.45 : 0.9; S.show2(); S.light([[v.U1 > v.U2 ? 'D1' : 'D2', 'RL'], ['D1', 'D2']][i] || []); }
        else S.light(key === 'f1' ? ['D1', 'V1'] : [v.U1 > v.U2 ? 'D2' : 'D1']);
      }, tick: dt => S.tick(dt) }; }),
      ask: [{ l: 'U_o =', a: v => v.Uo, u: 'V', tol: 0.005 }, { l: $t('硅管功耗') + ' P =', a: v => v.P, u: 'W', tol: 0.03 }, { l: $t('肖特基功耗') + ' P =', a: v => v.Ps, u: 'W', tol: 0.03 },
        { q: '故障甲：电源 1 停电检修，可它的输出端子上仍量到二十几伏', o: ['D_1 击穿短路了', 'D_1 开路了', 'D_2 开路了'], a: 0, why: ['', 'D_1 开路的话，负载那边的电压根本传不过去。', 'D_2 开路的话，电源 2 供不出电，端子上不会有电压。'] },
        { q: '故障乙：平时一切正常，一拉掉电压高的那一路，负载就直接掉电', o: ['备用那一路的二极管开路了', '备用那一路的二极管短路了', '正在供电的那只二极管开路了'], a: 0, why: ['', '短路的话备用电源照样能送到负载，不会掉电。', '那样平时就不该是"一切正常"。'] }],
      hint: ['两只二极管阴极接在一起：阳极电位高的那只先导通。', '二极管万用表档：好管子正向 0.5 ~ 0.7 V、反向显示超量程；正反都接近 0 是短路，正反都超量程是开路。'],
      sol: [
        ['判断谁在供电', v => $t`两只二极管的阴极连在一起。电压高的那一路（${v.U1 > v.U2 ? 'U_1' : 'U_2'}）先导通，输出被抬到 <span class="f">U_o = ${f(Math.max(v.U1, v.U2), 1)} − 0.9 = ${f(v.Uo, 2)} V</span>另一只二极管阳极比阴极低，反偏截止。功耗 <span class="f">P = U_F·I = 0.9 × ${f(v.Uo, 2)}/${v.RL} = ${f(v.P, 2)} W</span>`],
        ['换肖特基', v => $t`<span class="f">P = 0.45 × ${f(Math.max(v.U1, v.U2) - 0.45, 2)}/${v.RL} = ${f(v.Ps, 2)} W</span>约省一半，输出电压还高 0.45 V。代价是反向漏电大得多，而且随温度上升很快，选型要看数据手册里高温下的 I_R，反向耐压也要留够余量。`],
        ['故障甲：被倒灌', '停电的电源端子上还有电压，说明负载侧的电压能反着走回去：D_1 失去了单向导电能力，击穿短路。这时二极管档正反两个方向都接近 0。'],
        ['故障乙：暗故障', '备用二极管开路，平时主路供电看不出任何异常，一到切换就露馅。所以冗余电源要定期断开一路做切换试验，或者监测每只二极管两端的电压。'],
        ['万用表怎么确认', '断电、拆下一脚，用二极管档正反各测一次：好管子正向约 0.5 ~ 0.7 V、反向超量程；两次都近 0 为短路；两次都超量程为开路。在板上直接测，旁边的并联元件会把读数带偏。']
      ],
      chk: '省下的功耗 = 两次管耗之差，应该大约是硅管功耗的一半。',
      way: '多个二极管阴极并在一起：阳极最高者导通（"或"门）；阳极并在一起：阴极最低者导通（"与"门）。',
      trap: '以为两路电源会平分电流。压降模型下只有电压高的那一路出力，除非两路电压几乎完全相等。'
    }
  ]);
})();
