/* 第 3 章习题：等效、串并联、分压分流、电源互换、Y–Δ */
(function () {
  const N = (x, d) => U.f(x, d == null ? (Math.abs(x - Math.round(x)) < 1e-9 ? 0 : 2) : d);
  const P = x => +x.toFixed(6), par = (a, b) => a * b / (a + b);
  const R = (id, at, l, v, more) => Object.assign({ id, k: 'R', at, l, txt: +(+v).toFixed(3) + ' Ω', v }, more || {});
  const V = (id, at, l, v, more) => Object.assign({ id, k: 'V', at, l, txt: v + ' V', v }, more || {});
  const lit = (S, list) => ({ step: i => S.light(list[i] || []), tick: S.tick });

  const spFig = (el, v) => {
    const S = Sch(el, { w: 23, h: 13, min: 11, color: false, gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[10, 2], [19, 2]], [[3, 11], [19, 11]]],
      parts: [V('U', [3, 2, 3, 11], 'U', 12), R('R1', [5, 2, 10, 2], 'R_1', v.R1), R('R2', [12, 2, 12, 11], 'R_2', v.R2), R('R3', [19, 2, 19, 11], 'R_3', v.R3, { side: -1 })] });
    S.solve(); return lit(S, [['R2', 'R3'], ['R1'], ['U']]);
  };

  const divFig = (el, v) => {
    const S = Sch(el, { w: 27, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [8, 2]], [[3, 11], [8, 11]], [[15, 2], [24, 2]], [[15, 11], [24, 11]]], notes: [{ at: [6, 12.4], t: '串联分压', an: 'middle' }, { at: [20, 12.4], t: '并联分流', an: 'middle' }],
      parts: [V('U', [3, 2, 3, 11], 'U', v.U), R('A1', [8, 2, 8, 6], 'R_1', v.R1), R('A2', [8, 6, 8, 11], 'R_2', v.R2), { id: 'J', k: 'I', at: [15, 11, 15, 2], l: 'I', txt: v.I + ' A', v: v.I }, R('B1', [18, 2, 18, 11], 'R_1', v.R1), R('B2', [24, 2, 24, 11], 'R_2', v.R2, { side: -1 })] });
    S.show({ I: { U: -v.U / (v.R1 + v.R2), A1: v.U / (v.R1 + v.R2), A2: v.U / (v.R1 + v.R2), J: v.I, B1: v.I * v.R2 / (v.R1 + v.R2), B2: v.I * v.R1 / (v.R1 + v.R2) } });
    return lit(S, [['A2'], ['B1'], []]);
  };

  const riFig = (el, v) => {
    let s = -1;
    const make = () => {
      el.innerHTML = '';
      const S = Sch(el, { w: 21, h: 13, min: 11, color: false, gnd: [[3, 11]], wires: [[[9, 2], [17, 2]], [[3, 11], [17, 11]], [[3, 2], [4, 2]]],
        parts: [V('Us', [3, 2, 3, 11], 'U_0', v.U0), { id: 'Ri', k: 'R', at: [4, 2, 9, 2], l: 'R_i', txt: s >= 2 ? N(v.Ri) + ' Ω' : '?', v: v.Ri }, R('L', [17, 2, 17, 11], 'R_L', v.RL, { side: -1 })] });
      S.solve(); S.light([['L'], ['Ri'], ['Ri']][s] || []); return S;
    };
    let S = make();
    return { step: i => { s = i; S = make(); }, tick: dt => S.tick(dt) };
  };

  const ladFig = (el, v) => {
    let s = -1, S = null;
    const make = () => {
      const k = s < 0 ? 0 : s >= 3 ? 0 : s + 1;
      el.innerHTML = '';
      const base = [V('U', [3, 3, 3, 11], 'U', v.U)];
      let parts, more;
      const a = [R('R1', [5, 3, 9, 3], 'R_1', v.R1), R('R2', [11, 3, 11, 11], 'R_2', v.R2)];
      if (k === 0) { parts = a.concat([R('R3', [12, 3, 16, 3], 'R_3', v.R3), R('R4', [18, 3, 18, 11], 'R_4', v.R4), R('R5', [23, 3, 23, 11], 'R_5', v.R5, { side: -1 })]); more = [[[3, 3], [5, 3]], [[9, 3], [12, 3]], [[16, 3], [23, 3]], [[3, 11], [23, 11]]]; }
      else if (k === 1) { parts = a.concat([R('R3', [12, 3, 16, 3], 'R_3', v.R3), R('R45', [18, 3, 18, 11], 'R_{45}', v.R45)]); more = [[[3, 3], [5, 3]], [[9, 3], [12, 3]], [[16, 3], [18, 3]], [[3, 11], [18, 11]]]; }
      else if (k === 2) { parts = a.concat([R('R345', [18, 3, 18, 11], 'R_{345}', v.R345)]); more = [[[3, 3], [5, 3]], [[9, 3], [18, 3]], [[3, 11], [18, 11]]]; }
      else { parts = [R('Re', [11, 3, 11, 11], 'R_{eq}', v.Req)]; more = [[[3, 3], [11, 3]], [[3, 11], [11, 11]]]; }
      S = Sch(el, { w: 27, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: more, parts: base.concat(parts) });
      S.solve(); S.light([['R45'], ['R345'], ['Re']][s] || (s >= 3 ? [['R2', 'R3'], ['R4']][s - 3] : []) || []);
    };
    make();
    return { step: i => { s = i; make(); }, tick: dt => S.tick(dt) };
  };

  const eqFig = (el, v) => {
    const S = Sch(el, { w: 29, h: 13, min: 9.5, color: false, wires: [[[3, 2], [4, 2]], [[9, 2], [11, 2]], [[3, 11], [11, 11]], [[16, 2], [26, 2]], [[16, 11], [26, 11]]],
      notes: [{ at: [7, 12.4], t: '原电源', an: 'middle' }, { at: [21, 12.4], t: '电流源画法', an: 'middle' }, { at: [11.6, 2], t: 'a' }, { at: [11.6, 11], t: 'b' }, { at: [26.6, 2], t: 'a' }, { at: [26.6, 11], t: 'b' }],
      parts: [V('Us', [3, 2, 3, 11], 'U_s', v.Us), R('Ri', [4, 2, 9, 2], 'R_i', v.Ri), { id: 'J', k: 'I', at: [16, 11, 16, 2], l: 'I_s', txt: '?', v: 1 }, { id: 'Rp', k: 'R', at: [22, 2, 22, 11], l: 'R', txt: '?', v: v.Ri }] });
    S.show({ I: { J: v.Is, Rp: v.Is, Us: 0, Ri: 0 } });
    return { step: i => { if (i >= 0) { S.label('J', N(v.Is) + ' A'); S.label('Rp', v.Ri + ' Ω'); } else { S.label('J', '?'); S.label('Rp', '?'); } S.light([['J', 'Rp'], ['Us', 'Ri'], ['Rp']][i] || []); }, tick: S.tick };
  };

  const twoFig = (el, v) => {
    const S = Sch(el, { w: 23, h: 14, min: 11, color: false, gnd: [[3, 12]], wires: [[[3, 2], [19, 2]], [[3, 12], [19, 12]]],
      parts: [R('R1', [3, 2, 3, 7], 'R_1', v.R1), V('U1', [3, 7, 3, 12], 'U_1', v.U1), R('R2', [11, 2, 11, 7], 'R_2', v.R2), V('U2', [11, 7, 11, 12], 'U_2', v.U2), R('RL', [19, 2, 19, 12], 'R_L', v.RL, { i: 'I', u: 'U', side: -1 })] });
    S.solve(); return lit(S, [['U1', 'R1', 'U2', 'R2'], ['R1', 'R2'], ['RL'], ['R1', 'R2']]);
  };

  /* Δ 和 Y 并排（三个端子 ①②③） */
  const dyFig = (el, v) => {
    let s = -1;
    const cv = U.canvas(el, 210, o => {
      const x = o.ctx, w = o.w / 2;
      const res = (p, q, label, col, dx, dy, an) => {
        x.strokeStyle = U.C.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke();
        const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, a = Math.atan2(q[1] - p[1], q[0] - p[0]);
        x.save(); x.translate(mx, my); x.rotate(a); x.fillStyle = U.C.bg; x.strokeStyle = col || U.C.ink; x.lineWidth = col ? 3 : 2; x.fillRect(-18, -7, 36, 14); x.strokeRect(-18, -7, 36, 14); x.restore();
        U.text(x, label, mx + dx, my + dy, col || U.C.ink, an, 12, 700);
      };
      const tri = cx => [[cx, 30], [cx - Math.min(80, w * 0.36), 160], [cx + Math.min(80, w * 0.36), 160]];
      const t = tri(w / 2), y = tri(w * 1.5), c = [w * 1.5, 112];
      res(t[0], t[1], v.R12 + ' Ω', null, -18, -4, 'right'); res(t[1], t[2], v.R23 + ' Ω', null, 0, 20, 'center'); res(t[2], t[0], v.R31 + ' Ω', null, 18, -4, 'left');
      res(y[0], c, s >= 0 ? N(v.r1) + ' Ω' : 'R_1', s === 0 ? U.C.red : null, 16, 4, 'left'); res(y[1], c, s >= 1 ? N(v.r2) + ' Ω' : 'R_2', s === 1 ? U.C.red : null, -10, -18, 'center'); res(y[2], c, s >= 2 ? N(v.r3) + ' Ω' : 'R_3', s === 2 ? U.C.red : null, 10, -18, 'center');
      [t, y].forEach(q => q.forEach((p, i) => { x.beginPath(); x.arc(p[0], p[1], 4, 0, 7); x.fillStyle = U.C.ink; x.fill(); U.text(x, ['①', '②', '③'][i], p[0] + [0, -14, 14][i], p[1] + [-14, 8, 8][i], U.C.ink, 'center', 14, 800); }));
      U.text(x, 'Δ', w / 2, 196, U.C.mut, 'center', 14, 800); U.text(x, 'Y', w * 1.5, 196, U.C.mut, 'center', 14, 800);
    });
    return { step: i => { s = i; cv.redraw(); } };
  };

  const bridgeFig = (el, v) => {
    let s = -1, S = null;
    const make = () => {
      el.innerHTML = '';
      const y = s >= 0, U1 = V('U', [3, 1, 3, 13], 'U', 12);
      const F = (id, at, l, x, more) => R(id, at, l, x, more);
      S = Sch(el, !y ? { w: 25, h: 15, min: 10, color: false, dots: false, gnd: [[3, 13]], wires: [[[3, 1], [21, 1]], [[3, 13], [21, 13]]], parts: [U1, F('R1', [9, 1, 9, 6], 'R_1', v.R1), F('R2', [21, 1, 21, 6], 'R_2', v.R2, { side: -1 }), F('R5', [9, 6, 21, 6], 'R_5', v.R5), F('R3', [9, 6, 9, 13], 'R_3', v.R3), F('R4', [21, 6, 21, 13], 'R_4', v.R4, { side: -1 })] }
        : { w: 25, h: 15, min: 10, color: false, dots: false, gnd: [[3, 13]], wires: [[[3, 1], [15, 1]], [[3, 13], [21, 13]]], parts: [U1, F('Rt', [15, 1, 15, 6], 'R_T', v.rt), F('Ra', [9, 6, 15, 6], 'R_a', v.ra), F('Rb', [15, 6, 21, 6], 'R_b', v.rb), F('R3', [9, 6, 9, 13], 'R_3', v.R3), F('R4', [21, 6, 21, 13], 'R_4', v.R4, { side: -1 })] });
      S.solve(); S.light([['Rt', 'Ra', 'Rb'], ['Ra', 'R3', 'Rb', 'R4'], ['Rt']][s] || []);
    };
    make();
    return { step: i => { s = i; make(); }, tick: dt => S.tick(dt) };
  };

  const meterFig = (el, v) => {
    const S = Sch(el, { w: 27, h: 11, min: 10, color: false, dots: false, wires: [[[2, 3], [3, 3]], [[7, 3], [8, 3]], [[13, 3], [14, 3]], [[16, 3], [18, 3]], [[23, 3], [25, 3]], [[18, 3], [18, 7]], [[23, 3], [23, 7]]],
      notes: [{ at: [8, 10], t: '扩成电压表', an: 'middle' }, { at: [20.5, 10], t: '扩成电流表', an: 'middle' }],
      parts: [{ id: 'M1', k: 'A', at: [3, 3, 7, 3], l: '表头' }, { id: 'Rv', k: 'R', at: [8, 3, 13, 3], l: 'R_{串}', txt: '?', v: 1 }, { id: 'M2', k: 'A', at: [18, 3, 23, 3], l: '表头' }, { id: 'Rs', k: 'R', at: [18, 7, 23, 7], l: 'R_{分}', txt: '?', v: 1, side: -1 }] });
    return { step: i => { S.label('Rv', i >= 0 ? U.eng(v.Rv, 'Ω') : '?'); S.label('Rs', i >= 1 ? N(v.Rs, 4) + ' Ω' : '?'); S.light([['Rv'], ['Rs'], []][i] || []); } };
  };

  const lineFig = (el, v) => {
    let s = -1;
    const cv = U.canvas(el, 230, o => {
      const Ik = v.Us / v.Ri, xmax = s >= 2 ? Ik * 1.08 : Math.max(v.Ia, v.Ib) * 1.8;
      const F = U.frame(o.ctx, { x: 40, y: 16, w: o.w - 54, h: o.h - 46 }, { xr: [0, xmax], yr: [0, v.Us * 1.3], xlabel: 'I / A', ylabel: 'U / V' });
      U.dot(o.ctx, F, v.Ia, v.Ua, U.C.blue, 6); U.dot(o.ctx, F, v.Ib, v.Ub, U.C.blue, 6);
      U.text(o.ctx, '测量点 A', F.X(v.Ia), F.Y(v.Ua) - 14, U.C.blue, 'center', 12, 700); U.text(o.ctx, '测量点 B', F.X(v.Ib), F.Y(v.Ub) + 18, U.C.blue, 'center', 12, 700);
      if (s >= 1) { F.clip(); U.path(o.ctx, F, [[0, v.Us], [Ik, 0]], U.C.red, 2.4); F.unclip(); U.dot(o.ctx, F, 0, v.Us, U.C.red, 6); U.text(o.ctx, 'U_s = ' + N(v.Us) + ' V', F.X(0) + 10, F.Y(v.Us) - 12, U.C.red, 'left', 12, 800); }
      if (s >= 2) { U.dot(o.ctx, F, Ik, 0, U.C.gold, 6); U.text(o.ctx, 'I_k = ' + N(Ik) + ' A', F.X(Ik) - 6, F.Y(0) - 14, U.C.gold, 'right', 12, 800); }
    });
    return { step: i => { s = i; cv.redraw(); } };
  };

  Drill.add('ch3', [
    { id: 'sp', lv: 1, kp: ['串并联化简'], t: '一串一并：总电阻和总电流',
      vars: { R1: [2, 10, 1], R2: [6, 20, 12], R3: [3, 30, 4] }, calc: v => { const Req = v.R1 + par(v.R2, v.R3); return { Rp: par(v.R2, v.R3), Req, I: 12 / Req }; },
      stem: v => $t`12 V 电源，R_1 = ${v.R1} Ω 串联一组并联的 R_2 = ${v.R2} Ω 和 R_3 = ${v.R3} Ω。求总电阻和电源电流。`,
      fig: spFig,
      ask: [{ l: 'R_{eq} =', a: v => v.Req, u: 'Ω' }, { l: 'I =', a: v => v.I, u: 'A' }],
      hint: ['先合并并联的那一对。'],
      sol: [['并联部分', v => $t`<span class="f">R_{23} = ${v.R2} × ${v.R3} / (${v.R2} + ${v.R3}) = ${N(v.Rp, 2)} Ω</span>`], ['再和 R_1 串联', v => $t`<span class="f">R_{eq} = ${v.R1} + ${N(v.Rp, 2)} = ${N(v.Req, 2)} Ω</span>`], ['欧姆定律', v => $t`<span class="f">I = 12 / ${N(v.Req, 2)} = ${N(v.I, 2)} A</span>`]],
      chk: '并联结果应比 R_2、R_3 中较小的还小。', way: '从离电源最远处开始两两合并。', trap: '把三个电阻直接相加，或把 R_1 也算进并联。' },

    { id: 'div', lv: 1, kp: ['分压与分流'], t: '分压和分流各算一次',
      vars: { U: [24, 12, 30], R1: [3, 4, 10], R2: [5, 8, 20], I: [6, 3, 9] }, calc: v => ({ U2: v.U * v.R2 / (v.R1 + v.R2), I1: v.I * v.R2 / (v.R1 + v.R2) }),
      stem: v => $t`R_1 = ${v.R1} Ω、R_2 = ${v.R2} Ω。左图串联接在 ${v.U} V 上，求 R_2 的电压；右图并联、总电流 ${v.I} A，求流过 R_1 的电流。`,
      fig: divFig,
      ask: [{ l: '串联时 U_2 =', a: v => v.U2, u: 'V' }, { l: '并联时 I_1 =', a: v => v.I1, u: 'A' }],
      hint: ['分压的分子是自己的电阻，分流的分子是对面的电阻。'],
      sol: [['分压：分子是要求的那个电阻', v => $t`<span class="f">U_2 = ${v.U} × ${v.R2} / (${v.R1} + ${v.R2}) = ${N(v.U2, 2)} V</span>`], ['分流：分子是另一条支路的电阻', v => $t`<span class="f">I_1 = ${v.I} × ${v.R2} / (${v.R1} + ${v.R2}) = ${N(v.I1, 2)} A</span>`], ['检查', '串联时大电阻分到的电压大；并联时小电阻分到的电流大。']],
      way: '先写分母"两电阻之和"，再想清楚谁该分得多，决定分子。', trap: '分流公式的分子写成本支路电阻。' },

    { id: 'ri', lv: 1, kp: ['实际电源与互换'], t: '从掉压算内阻',
      vars: { U0: [9, 12, 1.5], RL: [10, 5, 4], Uc: [8, 10, 1.2] }, calc: v => ({ I: v.Uc / v.RL, Ri: (v.U0 - v.Uc) / (v.Uc / v.RL) }),
      stem: v => $t`一个电源空载时测得 ${v.U0} V；接上 ${v.RL} Ω 负载后端电压变成 ${v.Uc} V。求它的内阻。`,
      fig: riFig,
      ask: [{ l: '负载电流 I =', a: v => v.I, u: 'A' }, { l: 'R_i =', a: v => v.Ri, u: 'Ω' }],
      hint: ['先求带载时的电流。', '少掉的那部分电压落在内阻上。'],
      sol: [['负载电流', v => $t`<span class="f">I = ${v.Uc} / ${v.RL} = ${N(v.I, 3)} A</span>`], ['内阻上的压降', v => $t`<span class="f">ΔU = U_0 − U = ${v.U0} − ${v.Uc} = ${N(v.U0 - v.Uc, 2)} V</span>`], ['内阻', v => $t`<span class="f">R_i = ΔU / I = ${N(v.Ri, 3)} Ω</span>`]],
      chk: '用分压公式代回：U_0 × R_L/(R_i + R_L) 应等于带载电压。', way: '空载电压给 U_0，带载电压给出内阻。实验室里就是这么测的。', trap: '用空载电压去算负载电流。' },

    { id: 'ladder', lv: 2, kp: ['串并联化简', '分压与分流'], t: '梯形网络：化简再倒推',
      vars: { U: [18, 36, 24], R1: [2, 6, 4], R2: [6, 12, 6], R3: [1, 4, 1], R4: [4, 3, 3], R5: [4, 6, 6] }, calc: v => { const R45 = par(v.R4, v.R5), R345 = v.R3 + R45, Rp = par(v.R2, R345), Req = v.R1 + Rp, I = v.U / Req, Va = I * Rp, I3 = Va / R345, Vb = I3 * R45; return { R45, R345, Rp, Req, I, Va, I3, Vb, I4: Vb / v.R4 }; },
      stem: v => $t`梯形网络由 ${v.U} V 供电。求总电阻、电源电流、R_5 两端电压和流过 R_4 的电流。`,
      fig: ladFig,
      ask: [{ l: 'R_{eq} =', a: v => v.Req, u: 'Ω' }, { l: 'I =', a: v => v.I, u: 'A' }, { l: 'U_{R5} =', a: v => v.Vb, u: 'V' }, { l: 'I_{R4} =', a: v => v.I4, u: 'A' }],
      hint: ['从最右端开始：R_4 和 R_5 是什么关系？', '求出总电流后回原图，一级一级往右推。'],
      sol: [['末端并联 R_4 ∥ R_5', v => $t`<span class="f">R_{45} = ${v.R4} × ${v.R5} / (${v.R4} + ${v.R5}) = ${N(v.R45, 2)} Ω</span>`], ['串上 R_3', v => $t`<span class="f">R_{345} = ${v.R3} + ${N(v.R45, 2)} = ${N(v.R345, 2)} Ω</span>`], ['并上 R_2，串上 R_1', v => $t`<span class="f">R_{eq} = ${v.R1} + ${v.R2} ∥ ${N(v.R345, 2)} = ${N(v.Req, 2)} Ω</span><span class="f">I = ${v.U} / ${N(v.Req, 2)} = ${N(v.I, 2)} A</span>`], ['回原图：先求 R_2 处电位，再分压到末端', v => $t`<span class="f">V_A = ${v.U} − ${v.R1} × ${N(v.I, 2)} = ${N(v.Va, 2)} V</span><span class="f">I_{R3} = V_A / R_{345} = ${N(v.I3, 2)} A，U_{R5} = I_{R3} × R_{45} = ${N(v.Vb, 2)} V</span>`], ['R_4 的电流', v => $t`<span class="f">I_{R4} = ${N(v.Vb, 2)} / ${v.R4} = ${N(v.I4, 2)} A</span>`]],
      chk: '末节点上 I_{R3} = I_{R4} + I_{R5}。', way: '两个方向：从末端往电源合并，再从电源往末端分配。', trap: '化简后的 R_{45} 里的电流当成 R_4 的电流。' },

    { id: 'equiv', lv: 2, kp: ['等效的含义', '实际电源与互换'], t: '两个"等效"的电源哪里一样、哪里不一样',
      vars: { Us: [12, 24, 9], Ri: [4, 6, 3], RL: [8, 18, 6] }, calc: v => { const Is = v.Us / v.Ri, Ul = v.Us * v.RL / (v.Ri + v.RL); return { Is, Ul, Po: Is * Is * v.Ri }; },
      stem: v => $t`一个电源是 U_s = ${v.Us} V 串 R_i = ${v.Ri} Ω。把它换成电流源模型，然后比较两种模型。`,
      fig: eqFig,
      ask: [{ l: 'I_s =', a: v => v.Is, u: 'A' }, { l: v => $t`接 ${v.RL} Ω 负载时端电压 =`, a: v => v.Ul, u: 'V' }, { l: '开路时电流源模型内部功率 =', a: v => v.Po, u: 'W' }, { q: '开路时电压源模型内部功率是多少？这说明什么？', o: ['0 W：等效只对端口外面成立', '和电流源模型一样：等效就是处处相同', '无法确定'], a: 0, why: ['', '开路时串联内阻里没有电流，不发热。', '开路时内阻电流是确定的。'] }],
      hint: ['I_s = U_s / R_i，电阻改成并联。', '开路时电流源的电流只能走并联电阻。'],
      sol: [['换成电流源', v => $t`<span class="f">I_s = U_s / R_i = ${v.Us} / ${v.Ri} = ${N(v.Is, 2)} A，并联 ${v.Ri} Ω</span>`], ['带负载：两种模型端口结果相同', v => $t`<span class="f">U = ${v.Us} × ${v.RL} / (${v.Ri} + ${v.RL}) = ${N(v.Ul, 2)} V</span>电流源模型算：I_s × (R_i ∥ R_L) 得到同一个数。`], ['开路时看内部', v => $t`电流源模型：<span class="f">P = I_s²·R_i = ${N(v.Po, 1)} W</span>电压源模型：内阻里没有电流，0 W。`]],
      way: '等效 = 端口 u–i 关系相同。凡是问电源"内部"的量，要回到原模型。', trap: '以为等效电路里每个物理量都和原来一样。' },

    { id: 'two', lv: 2, kp: ['实际电源与互换', '串并联化简'], t: '两个电源并联带负载',
      vars: { U1: [12, 24, 10], R1: [6, 4, 2], U2: [6, 12, 20], R2: [3, 12, 8], RL: [2, 3, 1.6] }, calc: v => { const Is = v.U1 / v.R1 + v.U2 / v.R2, Rp = par(v.R1, v.R2), I = Is * Rp / (Rp + v.RL); return { Is, Rp, I, Ul: I * v.RL, I1: (v.U1 - I * v.RL) / v.R1 }; },
      stem: v => $t`U_1 = ${v.U1} V 串 R_1 = ${v.R1} Ω，U_2 = ${v.U2} V 串 R_2 = ${v.R2} Ω，两路并联后带 R_L = ${v.RL} Ω。求负载电压、电流，以及第一路送出的电流。`,
      fig: twoFig,
      ask: [{ l: '负载电流 I =', a: v => v.I, u: 'A' }, { l: '负载电压 U =', a: v => v.Ul, u: 'V' }, { l: '第一路电流 I_1 =', a: v => v.I1, u: 'A', abs: 0.01 }],
      hint: ['把两路都换成电流源。'],
      sol: [['各换成电流源', v => $t`<span class="f">I_{s1} = ${v.U1}/${v.R1} = ${N(v.U1 / v.R1, 2)} A，I_{s2} = ${v.U2}/${v.R2} = ${N(v.U2 / v.R2, 2)} A</span>`], ['合并', v => $t`<span class="f">I_s = ${N(v.Is, 2)} A，R_p = ${v.R1} ∥ ${v.R2} = ${N(v.Rp, 2)} Ω</span>`], ['负载上分流', v => $t`<span class="f">I = ${N(v.Is, 2)} × ${N(v.Rp, 2)} / (${N(v.Rp, 2)} + ${v.RL}) = ${N(v.I, 2)} A，U = ${N(v.Ul, 2)} V</span>`], ['回原图求第一路电流', v => $t`<span class="f">I_1 = (U_1 − U) / R_1 = (${v.U1} − ${N(v.Ul, 2)}) / ${v.R1} = ${N(v.I1, 3)} A</span>`]],
      chk: '两路电流之和应等于负载电流。', way: '并联的实际电源，先全部换成电流源再相加。', trap: '直接把两个电压相加或取平均。' },

    { id: 'dy', lv: 2, kp: ['Y–Δ 变换'], t: '三角形换星形',
      vars: { R12: [20, 6, 10], R23: [30, 12, 20], R31: [50, 18, 20] }, calc: v => { const s = v.R12 + v.R23 + v.R31; return { s, r1: v.R12 * v.R31 / s, r2: v.R12 * v.R23 / s, r3: v.R23 * v.R31 / s }; },
      stem: v => $t`Δ 接法：R_{12} = ${v.R12} Ω、R_{23} = ${v.R23} Ω、R_{31} = ${v.R31} Ω。求等效 Y 接法中接在端子 ①②③ 上的电阻 R_1、R_2、R_3。`,
      fig: dyFig,
      ask: [{ l: 'R_1 =', a: v => v.r1, u: 'Ω' }, { l: 'R_2 =', a: v => v.r2, u: 'Ω' }, { l: 'R_3 =', a: v => v.r3, u: 'Ω' }],
      hint: ['分母是三个 Δ 电阻之和。', '分子是夹着这个端子的两条边的乘积。'],
      sol: [['端子 ① 夹着 R_{12} 和 R_{31}', v => $t`<span class="f">R_1 = ${v.R12} × ${v.R31} / ${v.s} = ${N(v.r1, 2)} Ω</span>`], ['端子 ② 夹着 R_{12} 和 R_{23}', v => $t`<span class="f">R_2 = ${v.R12} × ${v.R23} / ${v.s} = ${N(v.r2, 2)} Ω</span>`], ['端子 ③ 夹着 R_{23} 和 R_{31}', v => $t`<span class="f">R_3 = ${v.R23} × ${v.R31} / ${v.s} = ${N(v.r3, 2)} Ω</span>`]],
      chk: '端子 ①② 间（③ 悬空）：R_1 + R_2 应等于 R_{12} ∥ (R_{23} + R_{31})。', way: 'Δ→Y 记一句："邻边乘积除以总和"。', trap: '分子用了对面的那条边。' },

    { id: 'bridge', lv: 3, kp: ['Y–Δ 变换', '串并联化简'], t: '不平衡电桥的总电阻',
      vars: { R1: [2, 1, 10], R2: [4, 1, 20], R3: [4, 2, 5], R4: [2, 4, 5], R5: [8, 2, 10] }, calc: v => { const s = v.R1 + v.R2 + v.R5, rt = v.R1 * v.R2 / s, ra = v.R1 * v.R5 / s, rb = v.R2 * v.R5 / s, Req = rt + par(ra + v.R3, rb + v.R4); return { s, rt, ra, rb, Req, I: 12 / Req }; },
      stem: v => $t`电桥：R_1 = ${v.R1}、R_2 = ${v.R2}、R_3 = ${v.R3}、R_4 = ${v.R4}、桥臂 R_5 = ${v.R5}（单位 Ω），接 12 V。求从电源看进去的总电阻和电源电流。`,
      fig: bridgeFig,
      ask: [{ l: 'R_{eq} =', a: v => v.Req, u: 'Ω', tol: 0.01 }, { l: 'I =', a: v => v.I, u: 'A', tol: 0.01 }],
      hint: ['没有现成的串并联。把 R_1、R_2、R_5 这个三角形换成星形。'],
      sol: [['把上面的 Δ 换成 Y', v => $t`<span class="f">R_T = ${v.R1}×${v.R2}/${v.s} = ${N(v.rt, 3)}，R_a = ${v.R1}×${v.R5}/${v.s} = ${N(v.ra, 3)}，R_b = ${v.R2}×${v.R5}/${v.s} = ${N(v.rb, 3)} Ω</span>`], ['两条支路各串联后并联', v => $t`<span class="f">(R_a + R_3) ∥ (R_b + R_4) = ${N(v.ra + v.R3, 3)} ∥ ${N(v.rb + v.R4, 3)} = ${N(par(v.ra + v.R3, v.rb + v.R4), 3)} Ω</span>`], ['串上 R_T，求电流', v => $t`<span class="f">R_{eq} = ${N(v.rt, 3)} + ${N(par(v.ra + v.R3, v.rb + v.R4), 3)} = ${N(v.Req, 3)} Ω</span><span class="f">I = 12 / ${N(v.Req, 3)} = ${N(v.I, 3)} A</span>`]],
      chk: '总电阻一定介于"R_5 开路"和"R_5 短路"两种情况算出的值之间。', way: '桥式结构：先看是否平衡（对角积相等则 R_5 可去掉），不平衡再做 Y–Δ。', trap: '不平衡时直接把 R_5 去掉。' },

    { id: 'meter', lv: 3, kp: ['分压与分流'], t: '一只微安表头改成电压表和电流表',
      vars: { Rm: [1000, 2000, 500], Ig: [50, 100, 200], Um: [10, 30, 5], Im: [1, 0.5, 2] }, calc: v => ({ Ug: v.Ig * 1e-6 * v.Rm * 1000, Rv: v.Um / (v.Ig * 1e-6) - v.Rm, Rs: v.Ig * 1e-6 * v.Rm / (v.Im - v.Ig * 1e-6) }),
      stem: v => $t`表头内阻 ${v.Rm} Ω，满偏电流 ${v.Ig} µA。(1) 串多大电阻能做成量程 ${v.Um} V 的电压表？(2) 并多大电阻能做成量程 ${v.Im} A 的电流表？`,
      fig: meterFig,
      ask: [{ l: '串联电阻 =', a: v => v.Rv / 1000, u: 'kΩ', tol: 0.003 }, { l: '分流电阻 =', a: v => v.Rs, u: 'Ω', tol: 0.01 }],
      hint: ['满量程时表头正好流过满偏电流。', '电压表：多出的电压让串联电阻承担；电流表：多出的电流走并联电阻。'],
      sol: [['扩电压量程：串联分压', v => $t`满量程时回路电流就是 ${v.Ig} µA：<span class="f">R_{串} = ${v.Um} V / ${v.Ig} µA − ${v.Rm} Ω = ${N(v.Rv / 1000, 2)} kΩ</span>`], ['扩电流量程：并联分流', v => $t`表头两端电压 ${N(v.Ug, 1)} mV，分流电阻流过其余电流：<span class="f">R_{分} = ${N(v.Ug, 1)} mV / (${v.Im} A − ${v.Ig} µA) = ${N(v.Rs, 4)} Ω</span>`], ['看数量级', '电压表内阻很大（少取电流），电流表内阻很小（少掉电压）。']],
      way: '量程扩展题就是分压和分流：先写表头满偏时的电压、电流。', trap: '忘记减去表头自己的内阻或电流。' },

    { id: 'measure', lv: 3, kp: ['实际电源与互换'], t: '两次带载测量，反推电源',
      vars: { Ra: [5, 3, 10], Ua: [10, 6, 20], Rb: [11, 7.5, 22], Ub: [11, 7.5, 22] }, calc: v => { const Ia = v.Ua / v.Ra, Ib = v.Ub / v.Rb, Ri = (v.Ub - v.Ua) / (Ia - Ib), Us = v.Ua + Ri * Ia; return { Ia: P(Ia), Ib: P(Ib), Ri: P(Ri), Us: P(Us), Ik: P(Us / Ri) }; },
      stem: v => $t`一个黑盒电源：接 ${v.Ra} Ω 时端电压 ${v.Ua} V，接 ${v.Rb} Ω 时端电压 ${v.Ub} V。求它的电压源模型 U_s、R_i 和短路电流 I_k。（不允许真的把它短路。）`,
      fig: lineFig,
      ask: [{ l: 'R_i =', a: v => v.Ri, u: 'Ω' }, { l: 'U_s =', a: v => v.Us, u: 'V' }, { l: 'I_k =', a: v => v.Ik, u: 'A' }],
      hint: ['两次测量是外特性直线上的两个点。', '直线方程 U = U_s − R_i·I。'],
      sol: [['算出两个工作点的电流', v => $t`<span class="f">I_A = ${v.Ua}/${v.Ra} = ${N(v.Ia, 3)} A，I_B = ${v.Ub}/${v.Rb} = ${N(v.Ib, 3)} A</span>`], ['两点定直线：斜率是 −R_i', v => $t`<span class="f">R_i = (U_B − U_A) / (I_A − I_B) = ${N(v.Ri, 3)} Ω</span><span class="f">U_s = U_A + R_i·I_A = ${N(v.Us, 2)} V</span>`], ['延长到 U = 0', v => $t`<span class="f">I_k = U_s / R_i = ${N(v.Ik, 2)} A</span>`]],
      chk: '把第二个点代入 U = U_s − R_i·I 应成立。', way: '线性电源的外特性是直线：任意两个工作点就能确定它。', trap: '把两个负载电阻的差当作内阻。' }
  ]);
})();
