/* ch3: buck / boost with CCM-DCM, H-bridge quadrants */
App.def('ch3', root => {
  M3D.mount(document.getElementById('m3-ch3'), 'bk');
  const C = U.C, SC = U.SC;
  let topo = 'buck';
  U.chips(document.getElementById('k3a'), [{ k: 'buck', label: '降压斩波 Tiefsetzsteller（48 V 输入）' }, { k: 'boost', label: '升压斩波 Hochsetzsteller（24 V 输入）' }], k => { topo = k; draw(); }, 'buck');
  const sa = U.controls(document.getElementById('c3a'), 'c3a', [
    { k: 'D', label: '占空比 D', min: 0.05, max: 0.95, step: 0.01, v: 0.5, fmt: v => v.toFixed(2) },
    { k: 'I', label: '负载电流 I<sub>a</sub>', min: 0.1, max: 10, log: true, v: 5, fmt: v => v.toFixed(2) + ' A' },
    { k: 'L', label: '电感 L', min: 10e-6, max: 1e-3, log: true, v: 100e-6, fmt: v => U.eng(v, 'H') },
    { k: 'f', label: '开关频率', min: 5e3, max: 200e3, log: true, v: 20e3, fmt: v => U.eng(v, 'Hz') }
  ], () => draw());

  function solve(D, I, L, f) {
    const T = 1 / f;
    if (topo === 'buck') {
      const Ue = 48, Icrit = Ue * D * (1 - D) * T / (2 * L);
      if (I >= Icrit) { const Ua = D * Ue, dI = (Ue - Ua) * D * T / L; return { Ue, Ua, ccm: true, dI, Imin: I - dI / 2, Imax: I + dI / 2, D2: 1 - D, Icrit, T }; }
      const Ua = Ue / (1 + 2 * L * I / (D * D * T * Ue)), Ipk = (Ue - Ua) * D * T / L, D2 = (Ue - Ua) * D / Ua;
      return { Ue, Ua, ccm: false, dI: Ipk, Imin: 0, Imax: Ipk, D2, Icrit, T };
    } else {
      const Ue = 24, Icrit = (1 - D) * Ue * D * T / (2 * L);
      if (I >= Icrit) { const Ua = Ue / (1 - D), IL = I / (1 - D), dI = Ue * D * T / L; return { Ue, Ua, ccm: true, dI, Imin: IL - dI / 2, Imax: IL + dI / 2, D2: 1 - D, Icrit, T }; }
      const Ua = Ue + Ue * Ue * D * D * T / (2 * L * I), Ipk = Ue * D * T / L, D2 = Ue * D / (Ua - Ue);
      return { Ue, Ua, ccm: false, dI: Ipk, Imin: 0, Imax: Ipk, D2, Icrit, T };
    }
  }
  const step = (v, n) => [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200].find(s => s * n >= v) || 500;

  const pa = U.canvas(document.getElementById('p3a'), w => Math.max(220, Math.min(280, w * 0.5)), o => {
    const ctx = o.ctx; U.screen(ctx, o);
    const r = solve(sa.D, sa.I, sa.L, sa.f), D = sa.D, T = r.T;
    const box = { x: 8, y: 8, w: o.w - 16, h: o.h - 16 };
    const F = U.frame(ctx, box, { xr: [0, 3 * T], yr: [-4, 4], scope: true, noxlab: true, noylab: true, xticks: Array.from({ length: 11 }, (_, j) => j * 0.3 * T), yticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4] });
    const uMax = topo === 'buck' ? r.Ue : Math.min(r.Ua, 999);
    const uD = step(uMax, 3.6), iD = step(r.Imax, 3.6);
    const u = [], i = [];
    for (let p = 0; p < 3; p++) {
      const t0 = p * T, t1 = t0 + D * T, t2 = t1 + Math.min(r.D2, 1 - D) * T, t3 = t0 + T;
      const on = topo === 'buck' ? r.Ue : 0, off = topo === 'buck' ? 0 : r.Ua, idle = topo === 'buck' ? r.Ua : r.Ue;
      u.push([t0, on], [t1, on], [t1, off], [t2, off]);
      if (!r.ccm) u.push([t2, idle], [t3, idle]); else u.push([t3, off]);
      i.push([t0, r.Imin], [t1, r.Imax], [t2, r.ccm ? r.Imin : 0], [t3, r.ccm ? r.Imin : 0]);
    }
    F.clip();
    U.path(ctx, F, u.map(p => [p[0], p[1] / uD - 2]), SC.y1, 2);
    U.path(ctx, F, i.map(p => [p[0], p[1] / iD - 2]), SC.y2, 2.2);
    U.path(ctx, F, [[0, -2], [3 * T, -2]], SC.axis, 1);
    F.unclip();
    U.text(ctx, '0 →', box.x + 2, F.Y(-2) - 8, SC.txt, 'left', 11);
    document.getElementById('s3a').textContent = `${uD} V/div · ${iD} A/div · ${U.eng(0.3 * T, 's')}/div`;
  });
  const pb = U.canvas(document.getElementById('p3b'), w => Math.max(220, Math.min(280, w * 0.62)), o => {
    const ctx = o.ctx, box = { x: 44, y: 14, w: o.w - 56, h: o.h - 40 };
    const ymax = topo === 'buck' ? 1 : 8;
    const F = U.frame(ctx, box, { xr: [0, 1], yr: [0, ymax], xlabel: 'D', ylabel: 'Ua / Ue' });
    const ideal = [], act = [];
    for (let d = 0.02; d <= 0.98; d += 0.01) {
      ideal.push([d, topo === 'buck' ? d : 1 / (1 - d)]);
      const r = solve(d, sa.I, sa.L, sa.f); act.push([d, r.Ua / r.Ue]);
    }
    F.clip(); U.path(ctx, F, ideal, C.mut, 2, [6, 4]); U.path(ctx, F, act, C.red, 2.6); F.unclip();
    const r = solve(sa.D, sa.I, sa.L, sa.f);
    U.dot(ctx, F, sa.D, Math.min(ymax, r.Ua / r.Ue), r.ccm ? C.blue : C.red, 6);
  });
  function draw() {
    pa.redraw(); pb.redraw();
    const r = solve(sa.D, sa.I, sa.L, sa.f);
    const ideal = topo === 'buck' ? sa.D * r.Ue : r.Ue / (1 - sa.D);
    U.stats(document.getElementById('r3a'), [
      { v: r.ccm ? '连续 CCM' : '断续 DCM', l: '导通模式', cls: r.ccm ? 'ok' : 'hot' },
      { v: (r.Ua > 999 ? '> 999' : r.Ua.toFixed(1)) + ' V', l: '输出电压 Ua', cls: r.ccm ? '' : 'hot' },
      { v: ideal.toFixed(1) + ' V', l: '连续导通公式值' },
      { v: r.dI.toFixed(2) + ' A', l: '电感电流纹波 ΔI_L' },
      { v: r.Icrit.toFixed(2) + ' A', l: '临界负载电流（低于它就断续）' }
    ]);
  }
  draw();

  /* ---- H-bridge quadrants ---- */
  const P = {
    'p+': [[40, 30], [90, 30], [90, 130], [270, 130], [270, 230], [40, 230]],
    'p-': [[40, 230], [90, 230], [90, 130], [270, 130], [270, 30], [40, 30]],
    'n+': [[40, 230], [270, 230], [270, 130], [90, 130], [90, 30], [40, 30]],
    'n-': [[40, 30], [270, 30], [270, 130], [90, 130], [90, 230], [40, 230]]
  };
  const DV = { 'p+': ['T1', 'T4'], 'p-': ['D2', 'D3'], 'n+': ['D1', 'D4'], 'n-': ['T3', 'T2'] };
  function hb(key) {
    const on = DV[key];
    const dev = (n, x, y) => {
      const t = on.includes('T' + n), d = on.includes('D' + n);
      return `<rect x="${x - 13}" y="${y - 18}" width="26" height="36" rx="3" fill="var(--bg)" stroke="${t ? 'var(--red)' : 'var(--ink)'}" stroke-width="${t ? 3.5 : 2}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">T${n}</text>
      <path d="M${x + 19} ${y + 8} h16 l-8 -14 z M${x + 19} ${y - 6} h16 M${x + 27} ${y - 6} v-14 M${x + 27} ${y + 8} v12" fill="none" stroke="${d ? 'var(--red)' : 'var(--ink)'}" stroke-width="${d ? 3.5 : 2}"/><text x="${x + 40}" y="${y + 2}" font-size="11" fill="var(--mut)">D${n}</text>`;
    };
    const back = key === 'p-' || key === 'n+';
    return $t`<svg viewBox="0 0 360 262" role="img" aria-label="H 桥导通状态"><path d="M40 30 H270 M40 230 H270 M90 30 V112 M90 148 V230 M270 30 V112 M270 148 V230 M90 112 V148 M270 112 V148 M90 130 H158 M202 130 H270 M40 30 V112 M40 148 V230 M26 112 H54 M32 148 H48" stroke="var(--ink)" stroke-width="2" fill="none"/>
      <path d="M${P[key].map(p => p.join(' ')).join(' L')}" fill="none" stroke="var(--red)" stroke-width="5" stroke-dasharray="9 10" stroke-linecap="round" opacity=".85"/>
      ${dev(1, 90, 72)}${dev(2, 90, 190)}${dev(3, 270, 72)}${dev(4, 270, 190)}
      <circle cx="180" cy="130" r="22" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/><text x="180" y="136" text-anchor="middle" font-size="16" font-weight="800" fill="var(--ink)">M</text>
      <text x="12" y="104" font-size="13" fill="var(--ink)">+</text><text x="8" y="134" font-size="12" fill="var(--mut)">Ud</text>
      <text x="180" y="256" text-anchor="middle" font-size="13" font-weight="700" fill="${back ? 'var(--red)' : 'var(--blue)'}">${back ? $t('能量：电机 → 母线') : $t('能量：母线 → 电机')}</text></svg>`;
  }
  const Q = {
    I: { s: '+', d: 0.8, t: $t('第 I 象限：ū &gt; 0，i &gt; 0，正向电动。') },
    II: { s: '-', d: 0.7, t: $t('第 II 象限：ū &gt; 0，i &lt; 0，正向制动（回馈）。') },
    III: { s: '-', d: 0.2, t: $t('第 III 象限：ū &lt; 0，i &lt; 0，反向电动。') },
    IV: { s: '+', d: 0.3, t: $t('第 IV 象限：ū &lt; 0，i &gt; 0，反向制动（如下放重物）。') }
  };
  function quad(q) {
    const c = Q[q], sg = c.s === '+' ? 'p' : 'n';
    document.getElementById('p3c1').innerHTML = hb(sg + '+');
    document.getElementById('p3c2').innerHTML = hb(sg + '-');
    document.getElementById('cap3c1').innerHTML = $t`状态 +U<sub>d</sub>（T1、T4 有开通信号），时间占比 D = ${c.d}`;
    document.getElementById('cap3c2').innerHTML = $t`状态 −U<sub>d</sub>（T2、T3 有开通信号），时间占比 1 − D = ${(1 - c.d).toFixed(1)}`;
    const ub = (2 * c.d - 1);
    document.getElementById('t3c').innerHTML = $t`${c.t}这里 D = ${c.d}，平均电压 ū = (2D − 1)·U<sub>d</sub> = ${U.f(ub, 1)}·U<sub>d</sub>。电流方向由电机的反电动势和负载决定，开关只管加 +U<sub>d</sub> 还是 −U<sub>d</sub>：同一个开关状态下，电流为正时走开关管，为负时就走与之反并联的二极管。一个周期里两种状态的能量方向相反，净功率的方向由 ū·i 的符号决定。`;
  }
  U.chips(document.getElementById('k3c'), ['I', 'II', 'III', 'IV'].map(k => ({ k, label: $t`第 ${k} 象限` })), quad, 'I');
  quad('I');

  U.quiz(document.getElementById('q3'), [
    { q: '降压斩波，U_e = 48 V，D = 0.25，电感电流连续。输出电压是多少？', o: ['12 V', '24 V', '36 V', '64 V'], a: 0, why: ['U_a = D·U_e = 0.25 × 48 V = 12 V。', '开着的时间占四分之一，输出就是 48 V 的四分之一。'] },
    { q: '升压斩波，U_e = 24 V，D = 0.5，电感电流连续。输出电压是多少？', o: ['12 V', '24 V', '48 V', '96 V'], a: 2, why: ['U_a = U_e/(1 − D) = 24 V / 0.5 = 48 V。D 越接近 1，理论输出越高，实际上会被损耗限制。', 'D = 0.5 时正好翻一倍，24 V 升到 48 V。图上选升压就能看到。'] },
    { q: '降压斩波的负载电流降到临界值以下进入断续导通后，输出电压会怎样？', o: ['高于 D·U_e', '低于 D·U_e', '保持 D·U_e 不变', $t('变为零', 'c3')], a: 0, why: '断续时电感电流在一部分时间里为零，二极管不导通，开关节点电压浮到 U_a 而不是 0，伏秒平衡被打破，输出电压升高。所以轻载时斩波器的输出不再只由 D 决定。', hard: true }
  ]);
});
