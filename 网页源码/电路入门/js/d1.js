/* 第 1 章习题：电流与参考方向、电压与电位、关联参考方向、功率与电能、欧姆定律 */
(function () {
  const N = (x, d) => U.f(x, d == null ? (Math.abs(x - Math.round(x)) < 1e-9 ? 0 : 2) : d);
  const P = x => +x.toFixed(6);
  /* 画布小图：导线里电子向左走，参考箭头和实际电流箭头 */
  const wireFig = (el, v) => {
    let s = -1, t = 0;
    const cv = U.canvas(el, 170, o => {
      const x = o.ctx, L = 30, W = o.w - 60, y = 70;
      x.fillStyle = U.C.panel; x.fillRect(L, y - 18, W, 36);
      U.hline(x, { box: { x: L, w: W }, Y: q => q }, y - 18, U.C.line, null, 2); U.hline(x, { box: { x: L, w: W }, Y: q => q }, y + 18, U.C.line, null, 2);
      for (let k = 0; k < 9; k++) {
        const p = L + W - (((k / 9) * W + t * 40) % W);
        x.beginPath(); x.arc(p, y, 8, 0, 7); x.fillStyle = U.C.blue; x.fill();
        U.text(x, '−', p, y, U.C.bg, 'center', 14, 800);
      }
      U.text(x, '电子实际从右向左移动', o.w / 2, y + 36, U.C.blue, 'center', 12, 700);
      U.arrow(x, L + W * 0.72, y - 38, L + W * 0.38, y - 38, U.C.gold, 3);
      U.text(x, '参考方向 I', L + W * 0.55, y - 52, U.C.gold, 'center', 13, 700);
      if (s >= 0) { x.save(); x.strokeStyle = U.C.ink; x.setLineDash([4, 3]); x.beginPath(); x.moveTo(o.w / 2, y - 24); x.lineTo(o.w / 2, y + 24); x.stroke(); x.restore(); U.text(x, $t`截面：${v.t} s 内过 ${v.Q} C`, o.w / 2, y + 56, U.C.ink, 'center', 12); }
      if (s >= 1) { U.arrow(x, L + W * 0.38, o.h - 18, L + W * 0.72, o.h - 18, U.C.red, 3); U.text(x, '约定电流方向', L + W * 0.38 - 8, o.h - 18, U.C.red, 'right', 13, 700); }
      if (s >= 2) U.text(x, $t`I = −${N(v.Im)} A`, L + W * 0.72 + 10, o.h - 18, U.C.red, 'left', 14, 800);
    });
    return { step: i => { s = i; cv.redraw(); }, tick: dt => { t += dt; cv.redraw(); } };
  };

  /* 电位高度图 */
  const levelFig = (el, v) => {
    let s = -1;
    const cv = U.canvas(el, 230, o => {
      const x = o.ctx, pts = [['a', v.a], ['b', v.b], ['c', v.c], ['d', 0]], lo = Math.min(v.a, v.b, v.c, 0) - 2, hi = Math.max(v.a, v.b, v.c, 0) + 2;
      const Y = q => 16 + (hi - q) / (hi - lo) * (o.h - 40), W = (o.w - 40) / 4;
      const ref = s >= 2 ? v.b : 0;
      x.save(); x.setLineDash([5, 4]); x.strokeStyle = U.C.mut; x.beginPath(); x.moveTo(8, Y(ref)); x.lineTo(o.w - 8, Y(ref)); x.stroke(); x.restore();
      U.text(x, '0 V 参考线', o.w - 8, Y(ref) - 9, U.C.mut, 'right', 11);
      pts.forEach((p, i) => {
        const cx = 20 + W * i + W / 2;
        x.fillStyle = U.C.ink; x.fillRect(cx - W * 0.3, Y(p[1]) - 2.5, W * 0.6, 5);
        U.text(x, p[0] + (I18N.lang === 'zh' ? '：' : ': ') + N(p[1] - ref) + ' V', cx, Y(p[1]) - 12, U.C.ink, 'center', 13, 700);
      });
      const br = (i, j, c, lab) => { const xx = 20 + W * i + W / 2 + W * (j - i) * 0.5; U.arrow(x, xx, Y(pts[j][1]), xx, Y(pts[i][1]), U.C[c], 3); U.text(x, lab, xx + 6, (Y(pts[i][1]) + Y(pts[j][1])) / 2, U.C[c], 'left', 13, 800); };
      if (s === 0) br(0, 1, 'red', 'U_{ab} = ' + N(v.a - v.b) + ' V');
      if (s === 1) br(1, 2, 'red', 'U_{bc} = ' + N(v.b - v.c) + ' V');
    });
    return { step: i => { s = i; cv.redraw(); } };
  };

  const cableFig = (el, v) => {
    const S = Sch(el, { w: 24, h: 12, min: 12, color: false, wires: [[[3, 2], [7, 2]], [[12, 2], [20, 2]], [[3, 10], [7, 10]], [[12, 10], [20, 10]]],
      parts: [{ id: 'U', k: 'V', at: [3, 2, 3, 10], l: 'U', txt: '230 V', v: 230 }, { id: 'R1', k: 'R', at: [7, 2, 12, 2], l: '去线电阻', v: v.R / 2 }, { id: 'R2', k: 'R', at: [12, 10, 7, 10], l: '回线电阻', v: v.R / 2, side: -1 }, { id: 'L', k: 'Z', at: [20, 2, 20, 10], l: '电器' }] });
    S.show({ I: { U: -v.I, R1: v.I, L: v.I, R2: v.I } });
    return { step: i => S.light([['R1', 'R2'], ['R1', 'R2'], ['R1', 'R2']][i] || []), tick: S.tick };
  };

  const boxFig = (el, v) => {
    const S = Sch(el, { w: 27, h: 13, min: 11, color: false, dots: false,
      parts: [{ id: 'A', k: 'R', at: [6, 2, 6, 9], l: 'A', v: 1, u: 'U_A', i: 'I_A' }, { id: 'B', k: 'R', at: [15, 2, 15, 9], l: 'B', v: 1, u: 'U_B', i: 'I_B' }, { id: 'C', k: 'R', at: [23, 2, 23, 9], l: 'C', v: 1, u: 'U_C', i: 'I_C', irev: true, iat: 'b' }],
      notes: [{ at: [6, 10.4], t: $t`U_A = ${v.ua} V`, an: 'middle' }, { at: [6, 11.8], t: $t`I_A = ${v.ia} A`, an: 'middle' }, { at: [15, 10.4], t: $t`U_B = ${v.ub} V`, an: 'middle' }, { at: [15, 11.8], t: $t`I_B = ${v.ib} A`, an: 'middle' }, { at: [23, 10.4], t: $t`U_C = ${v.uc} V`, an: 'middle' }, { at: [23, 11.8], t: $t`I_C = ${v.ic} A`, an: 'middle' }] });
    return { step: i => S.light([['A'], ['B'], ['C']][i] || []) };
  };

  const billFig = (el, v) => {
    let s = -1;
    const cv = U.canvas(el, 130, o => {
      const x = o.ctx, L = 90, W = o.w - L - 80, mh = v.P1 * v.h * 30 / 1000, ms = v.Ps * 24 * 30 / 1000, mx = mh * 1.05;
      [['加热', mh, 'red', 0], ['待机', ms, 'gold', 1]].forEach(([n, m, c, i]) => {
        const y = 14 + i * 40;
        U.text(x, n, L - 8, y + 12, s === i ? U.C[c] : U.C.ink, 'right', 13, s === i ? 800 : 400);
        x.fillStyle = U.C[c]; x.globalAlpha = s < 0 || s === i || s >= 2 ? 1 : 0.3; x.fillRect(L, y + 2, Math.max(2, W * m / mx), 20); x.globalAlpha = 1;
        U.text(x, $t`${U.f(m, 2)} kWh`, L + W * m / mx + 6, y + 12, U.C.ink, 'left', 12, 700);
      });
      U.text(x, '每月电能（30 天）', o.w - 4, o.h - 10, U.C.mut, 'right', 11);
    });
    return { step: i => { s = i; cv.redraw(); } };
  };

  const pvFig = (el, v) => {
    let s = -1;
    const cv = U.canvas(el, 230, o => {
      const xmax = Math.max(v.Ut, v.Um) * 1.15, ymax = Math.max(v.Pt, v.Pn) * 1.2;
      const F = U.frame(o.ctx, { x: 46, y: 16, w: o.w - 62, h: o.h - 46 }, { xr: [0, xmax], yr: [0, ymax], xlabel: 'U / V', ylabel: 'P / W' });
      const pts = []; for (let k = 0; k <= 100; k++) { const u = xmax * k / 100; pts.push([u, u * u / v.R]); }
      F.clip(); U.path(o.ctx, F, pts, U.C.blue, 2.6); F.unclip();
      U.hline(o.ctx, F, v.Pn, U.C.red, [6, 4]); U.text(o.ctx, $t`额定 ${v.Pn} W`, F.box.x + 40, F.Y(v.Pn) - 9, U.C.red, 'left', 12, 700);
      if (s >= 0) { U.vline(o.ctx, F, v.Um, U.C.mut, [3, 3]); U.dot(o.ctx, F, v.Um, v.Pn, U.C.red, 6); }
      if (s >= 2) { U.dot(o.ctx, F, v.Ut, v.Pt, U.C.gold, 7); U.text(o.ctx, $t`接 ${v.Ut} V：${U.f(v.Pt, 2)} W`, F.X(v.Ut) - 8, F.Y(v.Pt) - 4, U.C.gold, 'right', 12, 800); }
    });
    return { step: i => { s = i; cv.redraw(); } };
  };

  const revFig = (el, v) => {
    const S = Sch(el, { w: 18, h: 9, min: 14, color: false, wires: [[[2, 5], [4, 5]], [[14, 5], [16, 5]]], parts: [{ id: 'R', k: 'R', at: [4, 5, 14, 5], l: 'R', txt: v.R + ' Ω', v: v.R, u: 'U', i: 'I', irev: true, side: -1 }] });
    S.show({ I: { R: -v.I } });                              /* 元件电流按从左到右记，和参考箭头相反 */
    return { step: i => S.light([['R'], ['R'], []][i] || []), tick: S.tick };
  };

  const loopFig = (el, v) => {
    const S = Sch(el, { w: 22, h: 12, min: 12, gnd: [[3, 10]], wires: [[[3, 2], [6, 2]], [[10, 2], [12, 2]], [[16, 2], [19, 2]], [[3, 10], [19, 10]]],
      parts: [{ id: 'U1', k: 'V', at: [3, 2, 3, 10], l: 'U_1', txt: v.U1 + ' V', v: v.U1 }, { id: 'R1', k: 'R', at: [6, 2, 10, 2], l: 'R_1', txt: v.R1 + ' Ω', v: v.R1, i: 'I' }, { id: 'R2', k: 'R', at: [12, 2, 16, 2], l: 'R_2', txt: v.R2 + ' Ω', v: v.R2 }, { id: 'U2', k: 'V', at: [19, 2, 19, 10], l: 'U_2', txt: v.U2 + ' V', v: v.U2, side: -1 }] });
    S.solve();
    return { step: i => S.light([['R1', 'R2'], ['U1'], ['U2'], ['R1', 'R2'], []][i] || []), tick: S.tick };
  };

  const lineFig = (el, v) => {
    let s = -1;
    const cv = U.canvas(el, 220, o => {
      const lo = 230, hi = Math.max(v.Uh * 1.2, 1000), loss = u => (v.P * 1000 / u) ** 2 * v.R;
      const F = U.frame(o.ctx, { x: 52, y: 16, w: o.w - 68, h: o.h - 46 }, { xr: [lo, hi * 1.25], xlog: true, yr: [loss(hi) / 6, loss(lo) * 3], ylog: true, xlabel: 'U / V', ylabel: '线损 / W', xticks: [230, 1000, hi], fx: q => String(Math.round(q)) });
      const pts = []; for (let k = 0; k <= 80; k++) { const u = lo * Math.pow(hi / lo, k / 80); pts.push([u, loss(u)]); }
      F.clip(); U.path(o.ctx, F, pts, U.C.red, 2.6); F.unclip();
      if (s >= 1) { U.dot(o.ctx, F, lo, loss(lo), U.C.red, 6); U.text(o.ctx, U.eng(loss(lo), 'W'), F.X(lo) + 10, F.Y(loss(lo)) - 2, U.C.red, 'left', 12, 800); }
      if (s >= 2) { U.dot(o.ctx, F, v.Uh, loss(v.Uh), U.C.gold, 6); U.text(o.ctx, U.eng(loss(v.Uh), 'W'), F.X(v.Uh) - 8, F.Y(loss(v.Uh)) + 14, U.C.gold, 'right', 12, 800); }
    });
    return { step: i => { s = i; cv.redraw(); } };
  };

  const dualFig = (el, v) => {
    const S = Sch(el, { w: 24, h: 16, min: 11, gnd: [[7, 8]], wires: [[[3, 2], [18, 2]], [[3, 14], [18, 14]], [[3, 8], [11, 8]]],
      parts: [{ id: 'B1', k: 'V', at: [3, 2, 3, 8], l: 'B_1', txt: v.Ub + ' V', v: v.Ub }, { id: 'B2', k: 'V', at: [3, 8, 3, 14], l: 'B_2', txt: v.Ub + ' V', v: v.Ub }, { id: 'R1', k: 'R', at: [11, 2, 11, 8], l: 'R_1', txt: v.R1 + ' Ω', v: v.R1 }, { id: 'R2', k: 'R', at: [11, 8, 11, 14], l: 'R_2', txt: v.R2 + ' Ω', v: v.R2 }, { id: 'R3', k: 'R', at: [18, 2, 18, 14], l: 'R_3', txt: v.R3 + ' Ω', v: v.R3 }] });
    S.solve();
    return { step: i => S.light([['B2', 'R2'], ['R3'], ['R1', 'R2', 'R3'], ['B1', 'R1', 'R3']][i] || []), tick: S.tick };
  };

  Drill.add('ch1', [
    { id: 'i-ref', lv: 1, kp: ['电流与参考方向'], t: '电子往左跑，电流是几安',
      vars: { Q: [6, 1.2, 15], t: [2, 0.5, 5] }, calc: v => ({ Im: v.Q / v.t }),
      stem: v => $t`一段导线上标着参考方向"从右向左"。测得 ${v.t} s 内有总量 ${v.Q} C 的<b>电子</b>从右向左穿过一个截面。按参考方向，电流 I 是多少？`,
      fig: wireFig,
      ask: [{ l: 'I =', a: v => -v.Im, u: 'A' }, { q: '约定的实际电流方向是？', o: ['从左向右', '从右向左'], a: 0, why: ['', '电子带负电，它运动的方向和电流方向正好相反。'] }],
      hint: ['先算电流的大小：单位时间通过的电荷量。', '再想电子带什么电，电流方向怎么规定。'],
      sol: [['先算大小：单位时间过了多少电荷', v => $t`<span class="f">|I| = Q / t = ${v.Q} C / ${v.t} s = ${N(v.Im)} A</span>`], ['定实际方向：电流按正电荷的运动方向规定', v => $t`电子带负电，向左跑相当于正电荷向右跑。约定电流方向<b>从左向右</b>。`], ['和参考方向比较，写出带号的值', v => $t`参考方向从右向左，实际从左向右，两者相反：<span class="f">I = −${N(v.Im)} A</span>`]],
      chk: '符号只由"实际方向和参考方向是否相同"决定，和电子还是正电荷无关。', way: '凡是给了载流子的运动方向：先算大小，再定电流方向（正电荷运动方向），最后和参考方向比较。', trap: '把电子的运动方向当成电流方向，结果正好差一个负号。' },

    { id: 'potential', lv: 1, kp: ['电压与电位'], t: '电位、电压和换参考点',
      vars: { a: [9, 12, 5], b: [4, -3, 8], c: [-2, 6, 1] },
      stem: v => $t`以 d 点为参考点，测得电位 V_a = ${v.a} V、V_b = ${v.b} V、V_c = ${v.c} V。求 U_{ab}、U_{bc}。如果改以 b 点为参考点，a 点和 d 点的电位各是多少？`,
      fig: levelFig,
      ask: [{ l: 'U_{ab} =', a: v => v.a - v.b, u: 'V', abs: 0.01 }, { l: 'U_{bc} =', a: v => v.b - v.c, u: 'V', abs: 0.01 }, { l: '新的 V_a =', a: v => v.a - v.b, u: 'V', abs: 0.01 }, { l: '新的 V_d =', a: v => -v.b, u: 'V', abs: 0.01 }],
      hint: ['电压是两点电位相减，下标顺序就是"前减后"。', '换参考点：所有电位减去新参考点原来的电位。'],
      sol: [['U_{ab} = V_a − V_b，下标顺序就是相减顺序', v => $t`<span class="f">U_{ab} = ${v.a} − (${v.b}) = ${N(v.a - v.b)} V</span>`], ['同样求 U_{bc}', v => $t`<span class="f">U_{bc} = ${v.b} − (${v.c}) = ${N(v.b - v.c)} V</span>`], ['换参考点：每个电位都减去原来的 V_b', v => $t`<span class="f">V_a' = ${v.a} − (${v.b}) = ${N(v.a - v.b)} V</span><span class="f">V_d' = 0 − (${v.b}) = ${N(-v.b)} V</span>`]],
      chk: '换参考点前后 U_{ab} 应该不变：换点后 V_b 变成 0，所以新的 V_a 正好等于原来的 U_{ab}。', way: '换参考点就是"整体平移"：全部电位减去同一个数，任意两点的电压不变。', trap: '把 U_{ab} 写成 V_b − V_a，符号就反了。' },

    { id: 'cable', lv: 1, kp: ['欧姆定律'], t: '长电缆上掉了多少电压',
      vars: { L: [20, 50, 30], A: [1.5, 2.5, 4], I: [10, 16, 20] }, calc: v => { const R = 0.0175 * 2 * v.L / v.A; return { R, dU: v.I * R }; },
      stem: v => $t`一台电器离配电箱 ${v.L} m，用的电缆里有一去一回两根铜芯线，每根截面积 ${v.A} mm²。电器取 ${v.I} A。两根线一共掉多少电压？铜的电阻率按 ρ = 0.0175 Ω·mm²/m。`,
      fig: cableFig,
      ask: [{ l: '线路总电阻 R =', a: v => v.R, u: 'Ω' }, { l: '压降 ΔU =', a: v => v.dU, u: 'V' }],
      hint: ['电流要走去线和回线两段，长度是两倍。', 'R = ρ·长度/截面积，再用 ΔU = I·R。'],
      sol: [['先算导线长度：电流一去一回', v => $t`<span class="f">l = 2 × ${v.L} m = ${2 * v.L} m</span>`], ['代入电阻公式', v => $t`<span class="f">R = ρ·l / A = 0.0175 × ${2 * v.L} / ${v.A} = ${N(v.R, 3)} Ω</span>`], ['用欧姆定律算压降', v => $t`<span class="f">ΔU = I·R = ${v.I} × ${N(v.R, 3)} = ${N(v.dU, 2)} V</span>占 230 V 的 ${N(v.dU / 230 * 100, 1)} %。`]],
      chk: '单位自检：Ω·mm²/m × m / mm² = Ω。', way: '长导线问题三步：定总长（一去一回）、算 R、用欧姆定律。', trap: '只算一根线的长度，压降少了一半。' },

    { id: 'who', lv: 2, kp: ['关联参考方向', '功率与电能'], t: '三个元件，谁在发电',
      vars: { ua: [6, 10, -9], ia: [2, -0.5, -2], ub: [-4, 8, 3], ib: [3, 1.5, -4], uc: [5, 12, -6], ic: [-1, 2, 0.5] }, calc: v => ({ pa: P(v.ua * v.ia), pb: P(v.ub * v.ib), pc: P(-v.uc * v.ic) }),
      stem: '三个元件的参考方向如图（C 的电流箭头是向上的）。分别求各元件<b>吸收</b>的功率（正数 = 吸收，负数 = 发出）。',
      fig: boxFig,
      ask: [{ l: 'P_A =', a: v => v.pa, u: 'W', abs: 0.01 }, { l: 'P_B =', a: v => v.pb, u: 'W', abs: 0.01 }, { l: 'P_C =', a: v => v.pc, u: 'W', abs: 0.01 }],
      hint: ['先看电流箭头是从电压 + 端流进元件，还是流出去。', '从 + 端流进是关联，P = U·I；否则 P = −U·I。'],
      sol: [['A：箭头向下，从 + 端流进，是关联', v => $t`<span class="f">P_A = U_A·I_A = (${v.ua}) × (${v.ia}) = ${N(v.pa)} W</span>`], ['B：也是关联', v => $t`<span class="f">P_B = U_B·I_B = (${v.ub}) × (${v.ib}) = ${N(v.pb)} W</span>`], ['C：箭头向上，电流从 + 端流出，是非关联', v => $t`<span class="f">P_C = −U_C·I_C = −(${v.uc}) × (${v.ic}) = ${N(v.pc)} W</span>正号表示吸收，负号表示发出。`]],
      way: '两步：第一步只看箭头和 + 号的相对位置定"关联/非关联"，第二步连同数值的正负号一起代入。', trap: '看到数值是负的就先把它当正数用。代入时一定要带着原来的正负号。' },

    { id: 'bill', lv: 2, kp: ['功率与电能'], t: '热水器一个月的电费',
      vars: { P1: [2000, 1500, 3000], h: [1.5, 2, 1], Ps: [3, 5, 2], c: [0.55, 0.6, 0.8] }, calc: v => ({ E: P((v.P1 * v.h + v.Ps * 24) / 1000 * 30), F: P((v.P1 * v.h + v.Ps * 24) / 1000 * 30 * v.c), S: P(v.Ps * 24 * 365 / 1000) }),
      stem: v => $t`一台热水器加热功率 ${v.P1} W，每天加热 ${v.h} h；另外有 ${v.Ps} W 的待机功率全天 24 h 消耗。电价每度 ${v.c} 元。求一个月（30 天）的电能和电费，以及只算待机一年要多少度电。`,
      fig: billFig,
      ask: [{ l: '月电能 =', a: v => v.E, u: 'kWh' }, { l: '月电费 =', a: v => v.F, u: '元' }, { l: '待机年电能 =', a: v => v.S, u: 'kWh' }],
      hint: ['1 kWh = 1000 W 开 1 小时。', '加热和待机分开算，再相加。'],
      sol: [['每天加热用的电能', v => $t`<span class="f">${v.P1} W × ${v.h} h = ${v.P1 * v.h} Wh = ${N(v.P1 * v.h / 1000, 2)} kWh</span>`], ['待机每天用的电能', v => $t`<span class="f">${v.Ps} W × 24 h = ${v.Ps * 24} Wh = ${N(v.Ps * 24 / 1000, 3)} kWh</span>`], ['合计一个月，再乘电价', v => $t`<span class="f">W = (${N(v.P1 * v.h / 1000, 2)} + ${N(v.Ps * 24 / 1000, 3)}) × 30 = ${N(v.E, 2)} kWh</span><span class="f">电费 = ${N(v.E, 2)} × ${v.c} = ${N(v.F, 2)} 元</span>`], ['待机一年', v => $t`<span class="f">${v.Ps} × 24 × 365 / 1000 = ${N(v.S, 2)} kWh</span>`]],
      way: '电能题就一个式子 W = P·t，注意把时间单位和功率单位配对：W 配小时得 Wh。', trap: '功率用 W、时间用小时，结果是 Wh，要除以 1000 才是度。' },

    { id: 'rating', lv: 2, kp: ['欧姆定律', '功率与电能'], t: '小功率电阻能接多大电压',
      vars: { R: [100, 220, 1000], Pn: [0.25, 0.25, 0.5], Ut: [12, 12, 24] }, calc: v => ({ Um: Math.sqrt(v.Pn * v.R), Im: Math.sqrt(v.Pn / v.R) * 1000, Pt: v.Ut ** 2 / v.R }),
      stem: v => $t`一个 ${v.R} Ω、额定功率 ${v.Pn} W 的电阻。它两端最多能加多大电压、通多大电流？直接接到 ${v.Ut} V 上会怎样？`,
      fig: pvFig,
      ask: [{ l: 'U_{max} =', a: v => v.Um, u: 'V' }, { l: 'I_{max} =', a: v => v.Im, u: 'mA' }, { q: v => $t`接到 ${v.Ut} V 上会怎样？`, o: ['安全，远低于额定功率', '超过额定功率，会过热'], a: 1, why: ['用 P = U²/R 算一下，已经超过额定功率了。', ''] }],
      hint: ['额定功率限制的是 P = U²/R = I²R。'],
      sol: [['由 P = U²/R 反解最大电压', v => $t`<span class="f">U_{max} = √(P·R) = √(${v.Pn} × ${v.R}) = ${N(v.Um, 2)} V</span>`], ['由 P = I²R 反解最大电流', v => $t`<span class="f">I_{max} = √(P/R) = √(${v.Pn} / ${v.R}) = ${N(v.Im, 1)} mA</span>`], ['直接接高电压，看实际功率', v => $t`<span class="f">P = ${v.Ut}² / ${v.R} = ${N(v.Pt, 2)} W</span>是额定值 ${v.Pn} W 的 ${N(v.Pt / v.Pn, 1)} 倍，会过热甚至烧毁。`]],
      way: '额定功率给的是发热上限。先用它反算出允许的 U、I，再和实际工作值比较。', trap: '以为"额定 0.25 W"就一定只消耗 0.25 W：实际功率由两端电压决定。' },

    { id: 'reverse', lv: 2, kp: ['关联参考方向', '欧姆定律', '电流与参考方向'], t: '箭头画反了的电阻',
      vars: { R: [20, 47, 150], I: [-0.5, 0.2, -0.04] }, calc: v => ({ Uv: P(-v.R * v.I), Pa: P(v.I * v.I * v.R) }),
      stem: v => $t`电阻 R = ${v.R} Ω，电压参考方向左端为 +，电流参考箭头却是<b>从右向左</b>的。按箭头读到 I = ${v.I} A。求 U 和电阻吸收的功率，并判断实际电流方向。`,
      fig: revFig,
      ask: [{ l: 'U =', a: v => v.Uv, u: 'V', abs: 0.01 }, { l: '吸收功率 =', a: v => v.Pa, u: 'W' }, { q: '实际电流从哪边流向哪边？', o: ['从左向右', '从右向左'], a: v => v.I > 0 ? 1 : 0, why: ['', ''] }],
      hint: ['参考电流从 − 端流进，是非关联。', '非关联时欧姆定律要带负号。'],
      sol: [['判断关联与否', v => $t`电流箭头从右端（−）流进元件，和 U 的 + 端不是同一端：<b>非关联</b>。`], ['非关联时欧姆定律带负号', v => $t`<span class="f">U = −R·I = −${v.R} × (${v.I}) = ${N(v.Uv, 2)} V</span>`], ['电阻吸收功率永远是 I²R', v => $t`<span class="f">P = I²R = (${v.I})² × ${v.R} = ${N(v.Pa, 3)} W</span>电阻只吸收、不发出，所以一定是正数。`], ['实际方向：看 I 的正负', v => v.I > 0 ? $t`I 为正，实际和箭头一致：从右向左。` : $t`I 为负，实际和箭头相反：从左向右。`]],
      chk: '电阻的实际电流总是从高电位流向低电位：U 为正时左端高，电流从左向右；U 为负时反过来。', way: '先认关联还是非关联，再套带正负号的欧姆定律，最后用"电阻里电流从高到低"检查。', trap: '无论箭头朝哪都写 U = R·I。' },

    { id: 'balance', lv: 3, kp: ['功率与电能', '关联参考方向', '欧姆定律'], t: '两个电源顶着接，功率对得上吗',
      vars: { U1: [24, 12, 36], U2: [9, 18, 12], R1: [3, 2, 5], R2: [2, 4, 3] }, calc: v => { const I = (v.U1 - v.U2) / (v.R1 + v.R2); return { I, p1: P(v.U1 * I), p2: P(v.U2 * I), pr: P(I * I * (v.R1 + v.R2)) }; },
      stem: v => $t`回路里 U_1 = ${v.U1} V、U_2 = ${v.U2} V 顶着接，串联 R_1 = ${v.R1} Ω、R_2 = ${v.R2} Ω。求顺时针电流 I，左电源发出的功率、右电源吸收的功率和电阻总功率（负数表示方向相反）。`,
      fig: loopFig,
      ask: [{ l: 'I =', a: v => v.I, u: 'A', abs: 0.01 }, { l: 'U_1 发出 =', a: v => v.p1, u: 'W', abs: 0.01 }, { l: 'U_2 吸收 =', a: v => v.p2, u: 'W', abs: 0.01 }, { l: '电阻吸收 =', a: v => v.pr, u: 'W' }],
      hint: ['推动电流的是两个电源电压之差。', '功率守恒：发出的总和 = 吸收的总和。'],
      sol: [['两个电源方向相反，只有差值推电流', v => $t`<span class="f">I = (U_1 − U_2) / (R_1 + R_2) = (${v.U1} − ${v.U2}) / (${v.R1} + ${v.R2}) = ${N(v.I, 2)} A</span>`], ['左电源：参考电流从 + 端流出', v => $t`<span class="f">P_1 = U_1·I = ${v.U1} × ${N(v.I, 2)} = ${N(v.p1, 1)} W</span>正数表示在发出。`], ['右电源：参考电流从 + 端流入', v => $t`<span class="f">P_2 = U_2·I = ${v.U2} × ${N(v.I, 2)} = ${N(v.p2, 1)} W</span>正数表示在吸收。`], ['电阻只吸收', v => $t`<span class="f">P_R = I²(R_1 + R_2) = ${N(v.pr, 1)} W</span>`], ['验算功率守恒', v => $t`<span class="f">P_1 = P_2 + P_R：${N(v.p1, 1)} = ${N(v.p2, 1)} + ${N(v.pr, 1)}</span>两边相等。`]],
      chk: '无论 I 是正是负，P_1 = P_2 + P_R 都成立；I 为负时只是谁发谁收换了角色。', way: '先求电流，再逐个元件带着参考方向算功率，最后用守恒验算。考试里守恒是最便宜的检查工具。', trap: '把两个电源当成一定都在"供电"。顶着接时，电压低的那个在吸收。' },

    { id: 'transmit', lv: 3, kp: ['功率与电能', '欧姆定律'], t: '升压能省多少电',
      vars: { P: [10, 5, 20], R: [0.5, 1, 0.2], Uh: [2300, 400, 6000] }, calc: v => { const i1 = v.P * 1000 / 230, i2 = v.P * 1000 / v.Uh; return { i1, l1: i1 * i1 * v.R, l2: i2 * i2 * v.R }; },
      stem: v => $t`向一处送 ${v.P} kW，线路（来回合计）电阻 ${v.R} Ω。比较用 230 V 和用 ${v.Uh} V 送电时的线损。近似认为负载端电压等于送电电压。`,
      fig: lineFig,
      ask: [{ l: '230 V 时电流 =', a: v => v.i1, u: 'A' }, { l: '230 V 线损 =', a: v => v.l1, u: 'W' }, { l: '高压线损 =', a: v => v.l2, u: 'W' }],
      hint: ['先由功率和电压求电流 I = P/U。', '线损是 I²R。'],
      sol: [['由功率求电流', v => $t`<span class="f">I = P / U = ${v.P * 1000} / 230 = ${N(v.i1, 2)} A</span>`], ['230 V 时的线损', v => $t`<span class="f">P_{线} = I²R = ${N(v.i1, 2)}² × ${v.R} = ${N(v.l1, 0)} W</span>`], ['高压时同样算', v => $t`<span class="f">I = ${v.P * 1000} / ${v.Uh} = ${N(v.P * 1000 / v.Uh, 2)} A</span><span class="f">P_{线} = ${N(v.P * 1000 / v.Uh, 2)}² × ${v.R} = ${N(v.l2, 2)} W</span>`], ['看比例', v => $t`电压提高到 ${N(v.Uh / 230, 1)} 倍，线损降为原来的 1/${N((v.Uh / 230) ** 2, 0)}，正好是电压比的平方。`]],
      way: '固定送的功率时：I ∝ 1/U，线损 ∝ 1/U²。', trap: '用 P_{线} = U²/R 代入送电电压。那个 U 是线上的压降 I·R，不是送电电压。' },

    { id: 'dual', lv: 3, kp: ['电压与电位', '欧姆定律', '功率与电能'], t: '双电源供电的负载',
      vars: { Ub: [9, 12, 5], R1: [900, 600, 100], R2: [450, 1200, 250], R3: [1800, 2400, 1000] }, calc: v => { const i1 = v.Ub / v.R1, i2 = v.Ub / v.R2, i3 = 2 * v.Ub / v.R3; return { i1, i2, i3, Pt: P(v.Ub * i1 + v.Ub * i2 + 2 * v.Ub * i3), h: 0.5 / (i1 + i3) }; },
      stem: v => $t`两节 ${v.Ub} V 电池串联，接点定为 0 V。R_1 = ${v.R1} Ω 接在正端和接点之间，R_2 = ${v.R2} Ω 接在接点和负端之间，R_3 = ${v.R3} Ω 跨在正端和负端之间。求负端电位、R_3 两端电压、总功率，以及上面那节 500 mAh 的电池大约能撑几小时。`,
      fig: dualFig,
      ask: [{ l: '负端电位 =', a: v => -v.Ub, u: 'V', abs: 0.01 }, { l: 'U_{R3} =', a: v => 2 * v.Ub, u: 'V' }, { l: '总功率 =', a: v => v.Pt, u: 'W' }, { l: '上电池约 =', a: v => v.h, u: 'h' }],
      hint: ['负端比接点低一节电池。', '上面那节电池同时给 R_1 和 R_3 供电。'],
      sol: [['定电位：接点是 0 V', v => $t`正端 <span class="f">+${v.Ub} V</span>负端比接点低一节电池：<span class="f">V_{负} = −${v.Ub} V</span>`], ['R_3 两端是两节电池', v => $t`<span class="f">U_{R3} = (+${v.Ub}) − (−${v.Ub}) = ${2 * v.Ub} V</span>`], ['逐个电阻算电流和功率，相加', v => $t`<span class="f">I_1 = ${N(v.i1 * 1000, 1)} mA，I_2 = ${N(v.i2 * 1000, 1)} mA，I_3 = ${N(v.i3 * 1000, 1)} mA</span><span class="f">P = ${v.Ub}·I_1 + ${v.Ub}·I_2 + ${2 * v.Ub}·I_3 = ${N(v.Pt, 3)} W</span>`], ['上面那节电池的电流是 I_1 + I_3', v => $t`<span class="f">t ≈ 500 mAh / (${N((v.i1 + v.i3) * 1000, 1)} mA) = ${N(v.h, 1)} h</span>实际还要看电压跌到多低算没电。`]],
      chk: '总功率应等于两节电池发出功率之和。', way: '多电源题先定参考点、标出各点电位，再看每个电阻两端的电位差。', trap: '以为 R_3 只承受一节电池的电压。' }
  ]);
})();
