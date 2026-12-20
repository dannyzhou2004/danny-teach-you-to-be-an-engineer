/* 第 2 章：MOS 共源放大（分压偏置）Q 点与增益。由 c2.js 的 ch2 视图激活时调用 mosInit()。
   管子：增强型 NMOS，I_D = K(U_GS-U_th)^2（恒流区），K = 0.5 mA/V²，U_th = 2 V，λ = 0；V_DD = 12 V。
   单位约定：电阻 kΩ、电流 mA、电压 V、跨导 mS。 */
window.mosInit = function () {
  const $ = id => document.getElementById(id), C = U.C;
  const K = 0.5, UTH = 2, VDD = 12, MINUS = '−';
  const par = (a, b) => a * b / (a + b);
  /* 漏极电流模型：截止 / 可变电阻区 / 恒流区 */
  const model = (ugs, uds) => { if (ugs <= UTH || uds <= 0) return 0; const v = ugs - UTH; return uds >= v ? K * v * v : K * (2 * v * uds - uds * uds); };
  const solve = (f, lo, hi) => { for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };

  const s = U.controls($('c2m'), 'm2', [
    { k: 'Rg1', label: 'R_g1 (an V_DD)', min: 100e3, max: 400e3, step: 10e3, v: 200e3, fmt: v => U.eng(v, 'Ω') },
    { k: 'Rg2', label: 'R_g2 (an Masse)', min: 50e3, max: 200e3, step: 5e3, v: 100e3, fmt: v => U.eng(v, 'Ω') },
    { k: 'Rs', label: 'R_s', min: 500, max: 5000, step: 100, v: 2000, fmt: v => U.eng(v, 'Ω') },
    { k: 'Rd', label: 'R_d', min: 2000, max: 20000, step: 500, v: 10000, fmt: v => U.eng(v, 'Ω') },
    { k: 'A', label: 'Eingangsamplitude', min: 0, max: 1, step: 0.01, v: 0.1, fmt: v => v.toFixed(2) + ' V' }
  ], k => {
    if (gnd && (k === 'Rg1' || k === 'Rg2')) { /* 离开"栅极接地"预设：另一只电阻恢复原值，被拖的这只用新值 */
      const moved = s[k]; gnd = false; s.set(prev, true); s.set({ [k]: moved }, true);
    }
    if (k) setPreset(null);
    update();
  });
  let gnd = false, cs = true, rl = false, prev = { Rg1: 200e3, Rg2: 100e3 };
  const setCs = U.chips($('k2m'), [{ k: '1', label: 'Mit Überbrückungskondensator C_s' }, { k: '0', label: 'Ohne C_s' }], k => { cs = k === '1'; update(); }, '1');
  const setRL = U.chips($('l2m'), [{ k: '0', label: 'R_L nicht angeschlossen' }, { k: '1', label: 'R_L = 10 kΩ' }], k => { rl = k === '1'; update(); }, '0');
  const PRE = {
    normal: { Rg1: 200e3, Rg2: 100e3, Rs: 2000, Rd: 10000, A: 0.1, cs: true, rl: false },
    gnd: { Rg1: 400e3, Rg2: 50e3, Rs: 2000, Rd: 10000, A: 0.1, cs: true, rl: false, gnd: true },
    low: { Rg1: 300e3, Rg2: 100e3, Rs: 2000, Rd: 10000, A: 0.8, cs: true, rl: false },
    high: { Rg1: 100e3, Rg2: 100e3, Rs: 1000, Rd: 5000, A: 0.5, cs: true, rl: false }
  };
  const setPreset = U.chips($('pre2m'), [
    { k: 'normal', label: 'Normaler Verstärkerbetrieb' }, { k: 'gnd', label: 'Gate direkt an Masse (gesperrt)' },
    { k: 'low', label: 'Q-Punkt zu niedrig (Spitze zuerst abgeschnitten)' }, { k: 'high', label: 'Q-Punkt zu hoch (ohmscher Bereich)' }
  ], k => {
    const p = PRE[k]; gnd = false;
    prev = { Rg1: 200e3, Rg2: 100e3 };
    s.set({ Rg1: p.Rg1, Rg2: p.Rg2, Rs: p.Rs, Rd: p.Rd, A: p.A }, true);
    if (p.gnd) {
      gnd = true; /* R_g1 = ∞，R_g2 = 0：滑块拉到头，读数写清楚 */
      $('m2-Rg1-o').textContent = '∞ (offen)'; $('m2-Rg2-o').textContent = '0 Ω (kurzgeschlossen)';
    }
    cs = p.cs; rl = p.rl; setCs(cs ? '1' : '0'); setRL(rl ? '1' : '0');
    update();
  }, 'normal');

  /* ---- 直流工作点 ---- */
  function Q() {
    const Rs = s.Rs / 1e3, Rd = s.Rd / 1e3, Rt = Rs + Rd;
    const Vg = gnd ? 0 : VDD * s.Rg2 / (s.Rg1 + s.Rg2);
    const Id = solve(I => I - model(Vg - I * Rs, VDD - I * Rt), 0, VDD / Rt);
    const Ugs = Math.max(0, Vg - Id * Rs), Uds = VDD - Id * Rt, Ud = VDD - Id * Rd;
    const reg = Id < 1e-6 ? 'cut' : (Uds >= Ugs - UTH - 1e-9 ? 'sat' : 'tri');
    /* 转移曲线与偏置线的两个交点（都按平方律公式算）：物理根与应舍去的根 */
    const a = Rs * K; let I2 = null, Ugs2 = null;
    if (Vg > UTH) { const dis = Math.sqrt(1 + 4 * a * (Vg - UTH)); const u2 = (-1 - dis) / (2 * a); Ugs2 = UTH + u2; I2 = K * u2 * u2; }
    /* 小信号参数（在 Q 点处求偏导） */
    const vov = Ugs - UTH; let gm = 0, gds = 0;
    if (reg === 'sat') gm = 2 * K * vov; else if (reg === 'tri') { gm = 2 * K * Uds; gds = 2 * K * (vov - Uds); }
    const Rp = rl ? par(Rd, 10) : Rd;
    const Aucs = -gm * Rp / (1 + gds * Rp), Aunc = -gm * Rp / (1 + gm * Rs + gds * (Rp + Rs));
    const Ri = gnd ? 0 : par(s.Rg1, s.Rg2);
    return { Rs, Rd, Rt, Rp, Vg, Id, Ugs, Uds, Ud, reg, I2, Ugs2, gm, Aucs, Aunc, Ri };
  }

  /* ---- 一个输入周期的波形（逐点解非线性方程，所以削顶是真削） ---- */
  function wave(q) {
    const N = 240, vi = [], vo = [], extra = cs ? 0 : q.Rs;
    let cut = false, tri = false;
    for (let i = 0; i <= N; i++) {
      const v = s.A * Math.sin(4 * Math.PI * i / N); vi.push(v);
      if (s.A === 0) { vo.push(0); continue; }
      const Imax = q.Id + Math.max(0, q.Uds) / (q.Rp + extra);
      const f = I => I - model(q.Ugs + v - (I - q.Id) * extra, q.Uds - (I - q.Id) * (q.Rp + extra));
      const I = solve(f, 0, Imax);
      vo.push(-(I - q.Id) * q.Rp);
      const ugs = q.Ugs + v - (I - q.Id) * extra, uds = q.Uds - (I - q.Id) * (q.Rp + extra);
      if (ugs <= UTH) cut = true; else if (uds < ugs - UTH - 1e-6) tri = true;
    }
    return { vi, vo, cut, tri, N };
  }

  const lab = (ctx, F, box, txt, x, y, color, dx, dy, size, wt) => {
    let px = F.X(x) + (dx == null ? 8 : dx), py = F.Y(y) + (dy || 0), al = 'left';
    if (px > box.x + box.w - 120) { al = 'right'; px = F.X(x) - (dx == null ? 8 : dx); }
    U.text(ctx, txt, px, py, color, al, size || 12, wt || 600);
  };

  /* ---- 转移特性 + 偏置线 ---- */
  const tr = U.canvas($('p2m1'), w => w < 600 ? 270 : 310, o => {
    const { ctx } = o, q = Q();
    const xmax = q.Vg > 6 ? 8 : 6, ymax = Math.max(2.5, 1.25 * Math.max(q.Id, q.I2 || 0));
    const box = { x: 44, y: 10, w: o.w - 58, h: o.h - 44 };
    const F = U.frame(ctx, box, { xr: [0, xmax], yr: [0, ymax], xlabel: 'U_GS (V)', ylabel: 'I_D (mA)', nx: xmax, ny: 5 });
    F.clip();
    const pts = [], ext = [];
    for (let x = 0; x <= xmax + 1e-9; x += 0.05) { const y = K * (x - UTH) * (x - UTH); (x >= UTH ? pts : ext).push([x, y]); }
    ext.push([UTH, 0]);
    U.path(ctx, F, ext, C.mut, 1.5, [5, 4]);
    U.path(ctx, F, [[UTH, 0], [UTH, ymax]], C.mut, 1, [2, 4]);
    U.path(ctx, F, pts, C.teal, 2.5);
    U.path(ctx, F, [[0, q.Vg / q.Rs], [q.Vg, 0]], C.gold, 2);
    F.unclip();
    U.text(ctx, 'U_th = 2 V', F.X(UTH) + 5, box.y + 8, C.mut, 'left', 12);
    U.text(ctx, 'Türkis: Transferkennlinie I_D = K(U_GS−U_th)²', box.x + box.w - 6, box.y + 22, C.teal, 'right', 12, 600);
    U.text(ctx, 'Gold: Vorspannungsgerade U_GS = U_G − I_D·R_s', box.x + box.w - 6, box.y + 40, C.gold, 'right', 12, 600);
    if (q.I2 != null && q.Ugs2 >= 0 && q.I2 <= ymax) {
      U.dot(ctx, F, q.Ugs2, q.I2, C.mut, 4);
      lab(ctx, F, box, `Verworfen (U_GS=${q.Ugs2.toFixed(1)} V < U_th)`, q.Ugs2, q.I2, C.mut, 8, -12, 12, 400);
    }
    U.dot(ctx, F, q.Ugs, q.Id, C.claret, 6);
    const note = q.reg === 'cut' ? 'Q: gesperrt, I_D = 0' : `Q  (${q.Ugs.toFixed(2)} V, ${q.Id.toFixed(2)} mA)` + (q.reg === 'tri' ? ' unterhalb der Kurve' : '');
    lab(ctx, F, box, note, q.Ugs, q.Id, C.claret, 10, -14, 13, 800);
    o.cv.setAttribute('aria-label', `Transferkennlinie und Vorspannungsgerade, Schnittpunkt Q: U_GS ${q.Ugs.toFixed(2)} V, I_D ${q.Id.toFixed(2)} mA`);
  });

  /* ---- 输出特性 + 区域 + 直流负载线 ---- */
  const oc = U.canvas($('p2m2'), w => w < 600 ? 290 : 330, o => {
    const { ctx } = o, q = Q();
    const ymax = Math.max(3, 1.4 * q.Id);
    const box = { x: 44, y: 10, w: o.w - 58, h: o.h - 44 };
    const F = U.frame(ctx, box, { xr: [0, VDD], yr: [0, ymax], xlabel: 'U_DS (V)', ylabel: 'I_D (mA)', nx: 6, ny: 5 });
    F.clip();
    /* 区域底色 */
    const xp = Math.min(VDD, Math.sqrt(ymax / K));
    ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = C.claret; ctx.beginPath(); ctx.moveTo(F.X(0), F.Y(0));
    for (let x = 0; x <= xp + 1e-9; x += 0.1) ctx.lineTo(F.X(x), F.Y(K * x * x));
    ctx.lineTo(F.X(xp), F.Y(ymax)); ctx.lineTo(F.X(0), F.Y(ymax)); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.16; ctx.fillStyle = C.mut; ctx.fillRect(F.X(0), F.Y(ymax * 0.05), F.X(VDD) - F.X(0), F.Y(0) - F.Y(ymax * 0.05));
    ctx.restore();
    /* 特性曲线族 */
    [2.5, 3, 3.5, 4, 4.5].forEach(vg => {
      const p = []; for (let x = 0; x <= VDD + 1e-9; x += 0.1) p.push([x, model(vg, x)]);
      U.path(ctx, F, p, C.mut, 1.2);
      U.text(ctx, vg + ' V', F.X(VDD) - 3, F.Y(model(vg, VDD)) - 7, C.mut, 'right', 11);
    });
    if (q.Ugs > UTH + 0.01) { const p = []; for (let x = 0; x <= VDD + 1e-9; x += 0.1) p.push([x, model(q.Ugs, x)]); U.path(ctx, F, p, C.teal, 2.5); }
    /* 恒流区与可变电阻区的分界线 U_DS = U_GS − U_th */
    const bd = []; for (let x = 0; x <= xp + 1e-9; x += 0.1) bd.push([x, K * x * x]); U.path(ctx, F, bd, C.claret, 1.5, [6, 4]);
    U.path(ctx, F, [[0, VDD / q.Rt], [VDD, 0]], C.gold, 2);
    F.unclip();
    U.text(ctx, 'Ohmscher Bereich', F.X(0.3), F.Y(ymax) + 30, C.claret, 'left', 12, 600);
    U.text(ctx, 'Sättigungsbereich (Verstärkung)', F.X(VDD) - 8, F.Y(ymax) + 12, C.teal, 'right', 12, 600);
    U.text(ctx, 'Sperrbereich (U_GS < U_th)', F.X(VDD * 0.3), F.Y(ymax * 0.025), C.mut, 'left', 12, 600);
    U.text(ctx, 'Gleichstrom-Lastgerade, Steigung −1/(R_d+R_s)', F.X(VDD * 0.3), F.Y(Math.min(ymax, VDD / q.Rt * 0.7)) - 14, C.gold, 'left', 12, 600);
    U.dot(ctx, F, q.Uds, q.Id, C.claret, 6);
    lab(ctx, F, box, q.reg === 'cut' ? 'Q: gesperrt, U_DS = 12 V' : `Q  (${q.Uds.toFixed(2)} V, ${q.Id.toFixed(2)} mA)`, q.Uds, q.Id, C.claret, 10, -14, 13, 800);
    o.cv.setAttribute('aria-label', `Ausgangskennlinie, Q-Punkt U_DS ${q.Uds.toFixed(2)} V, I_D ${q.Id.toFixed(2)} mA`);
  });

  /* ---- 示波器 ---- */
  const sc = U.canvas($('p2m3'), w => w < 600 ? 210 : 240, o => {
    const { ctx } = o, q = Q(), W = wave(q), SCn = U.SC;
    U.screen(ctx, o);
    const box = { x: 6, y: 8, w: o.w - 12, h: o.h - 16 };
    U.scopeFrame(ctx, box, 10, 6);
    const peak = Math.max(1e-3, ...W.vi.map(Math.abs), ...W.vo.map(Math.abs)), step = U.divStep(peak, 2.9);
    const cy = box.y + box.h / 2, pp = box.h / 6 / step;
    const tr1 = (arr, col) => {
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.beginPath();
      arr.forEach((v, i) => { const x = box.x + box.w * i / W.N, y = cy - v * pp; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke(); ctx.restore();
    };
    tr1(W.vi, SCn.y1); tr1(W.vo, SCn.y2);
    $('m2s1').textContent = 'CH1 u_i Spitze ' + U.eng(s.A, 'V');
    $('m2s2').textContent = 'CH2 u_o (nur Wechselanteil) Spitze ' + U.eng(Math.max(...W.vo.map(Math.abs)), 'V');
    $('m2s3').textContent = U.eng(step, 'V') + '/Raster (beide Kanäle gleiches Raster)';
    o.cv.setAttribute('aria-label', 'Eingangs- und Ausgangswellenform');
    o.W = W;
  });

  const sign = v => (v < 0 ? MINUS : '') + Math.abs(v).toFixed(2);
  function update() {
    const q = Q();
    tr.redraw(); oc.redraw(); sc.redraw();
    const W = sc.W || wave(q);
    const stName = { cut: 'gesperrt', sat: 'Sättigungsbereich (Verstärkung)', tri: 'Ohmscher Bereich' }[q.reg];
    const cur = cs ? q.Aucs : q.Aunc, oth = cs ? q.Aunc : q.Aucs;
    U.stats($('r2m'), [
      { v: q.Id.toFixed(3) + ' mA', l: 'I_D (Ruhewert)' },
      { v: q.Ugs.toFixed(2) + ' V', l: 'U_GS', cls: q.reg === 'cut' ? 'hot' : '' },
      { v: q.Uds.toFixed(2) + ' V', l: 'U_DS' },
      { v: q.Ud.toFixed(2) + ' V', l: 'U_D (Gleichspannungspegel am Ausgang)' },
      { v: q.gm.toFixed(2) + ' mS', l: 'g_m (Steilheit)' },
      { v: sign(cur), l: cs ? 'A_u (mit C_s, R_L' + (rl ? '=10 kΩ' : ' offen') + ')' : 'A_u (ohne C_s, R_L' + (rl ? '=10 kΩ' : ' offen') + ')', cls: 'ok' },
      { v: sign(oth), l: cs ? 'Vergleich: A_u ohne C_s' : 'Vergleich: A_u mit C_s' },
      { v: q.Ri === 0 ? '0 Ω' : U.eng(q.Ri * 1, 'Ω'), l: 'R_i = R_g1 ∥ R_g2' },
      { v: stName, l: 'Zustand des Transistors', cls: q.reg === 'sat' ? 'ok' : 'hot' }
    ]);
    let msg;
    if (q.reg === 'cut') msg = gnd ? 'Gate direkt an Masse: U_GS = 0 < U_th, der Transistor sperrt, I_D = 0, der Drain wird über R_d auf V_DD gezogen, U_O = 12 V, keine Verstärkung. Das Gate zieht keinen Strom, aber die Spannung muss durch die Vorspannwiderstände über U_th „festgenagelt“ werden.' : `U_G = ${q.Vg.toFixed(2)} V ≤ U_th, der Transistor sperrt, der Ausgang bleibt bei 12 V, keine Verstärkung.`;
    else if (W.cut && W.tri) msg = 'Eingang zu groß: oben wird im Sperrbereich abgeschnitten, unten im ohmschen Bereich plattgedrückt.';
    else if (W.cut) msg = 'Q-Punkt zu niedrig, Eingang zu groß: Die negative Halbwelle drückt U_GS unter U_th, der Transistor sperrt, I_D = 0, und die <b>Spitze</b> des (invertierten) Ausgangs wird zuerst abgeschnitten.';
    else if (W.tri) msg = q.reg === 'tri' ? 'Der Q-Punkt liegt bereits im ohmschen Bereich: U_DS ist zu klein, die Verstärkung sinkt, der <b>Boden</b> des Ausgangs wird plattgedrückt. Verringere R_d oder R_s, damit der Q-Punkt in den Sättigungsbereich zurückkehrt.' : 'Eingang groß: U_DS fällt in der positiven Halbwelle unter U_GS−U_th, der Transistor gerät in den ohmschen Bereich, der <b>Boden</b> des Ausgangs wird abgeschnitten.';
    else msg = q.reg === 'tri' ? 'Der Q-Punkt liegt bereits im ohmschen Bereich, die Verstärkung ist sehr klein.' : (s.A > 0 ? 'Lineare Verstärkung: Ausgang gegen Eingang phasenverkehrt, Amplitude etwa |A_u|-mal so groß wie der Eingang.' : 'Ziehe „Eingangsamplitude“ größer und sieh, welche Seite zuerst abgeschnitten wird.');
    $('t2m').innerHTML = msg;
    $('a2m').setAttribute('aria-label', 'MOS-Sourceschaltung: ' + stName);
  }
  update();
};
