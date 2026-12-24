/* main lab: H-bridge (bipolar PWM) feeding a separately excited DC motor, average model + ripple view */
App.def('lab', root => {
  M3D.mount(document.getElementById('m3-lab'), 'hb');
  const R = 1.0, L = 0.01, k = 1.4, IN = 15, Vsrc = 245, Rsrc = 0.5, Cd = 0.002, Rbr = 15, Imax = 30;
  const rpm = w => w * 60 / (2 * Math.PI), rad = n => n * 2 * Math.PI / 60;
  const S = { w: 0, i: 0, Vd: Vsrc, trip: false, chop: false, limiting: false, isrc: 0, ueff: 0, peak: 0 };
  let type = 'react', lim = true, brk = true, phase = 0, simT = 0, hist = [], lastRec = -1;

  const setPre = U.chips(document.getElementById('labPre'), [
    { k: 'start', label: '限流起动' }, { k: 'rated', label: '额定电动' }, { k: 'regen', label: '回馈制动减速' },
    { k: 'rev', label: '反转' }, { k: 'lower', label: '下放重物' }, { k: 'nolim', label: '不限流直接起动' }, { k: 'nobrake', label: '没有制动电阻' }
  ], k => preset(k), null);
  const st = U.controls(document.getElementById('labCtl'), 'lb', [
    { k: 'd', label: '占空比 D', min: 0, max: 1, step: 0.01, v: 0.5, fmt: v => v.toFixed(2) },
    { k: 'ML', label: '负载转矩 M<sub>L</sub>', min: 0, max: 30, step: 0.5, v: 10, fmt: v => v.toFixed(1) + ' N·m' },
    { k: 'fs', label: '开关频率', min: 1, max: 20, step: 0.5, v: 4, fmt: v => v + ' kHz' },
    { k: 'J', label: '转动惯量 J', min: 0.02, max: 0.3, step: 0.01, v: 0.05, log: true, fmt: v => v.toFixed(2) + ' kg·m²' }
  ], () => { });
  const ltEl = document.createElement('div'); ltEl.className = 'chips'; document.getElementById('labCtl').before(ltEl);
  const setType = U.chips(ltEl, [{ k: 'react', label: '摩擦类负载（反抗性）' }, { k: 'pot', label: '吊车（位能性）' }, { k: 'fan', label: '风机' }], k => { type = k; }, 'react');
  const limEl = U.check(document.getElementById('labLim'), '逐周期限流 ±30 A（2·I<sub>N</sub>）', true, v => lim = v);
  const brEl = U.check(document.getElementById('labBr'), '制动斩波器 + 制动电阻', true, v => brk = v);

  function preset(p) {
    const set = (o) => { st.set(o.c, true); type = o.t; setType(o.t); lim = o.lim; limEl.checked = lim; brk = o.br; brEl.checked = brk; if (o.w != null) { S.w = o.w; S.i = o.i || 0; } S.trip = false; S.Vd = Math.max(S.Vd, Vsrc - 5); S.peak = 0; };
    const P = {
      start: { c: { d: 0.96, ML: 10 }, t: 'react', lim: true, br: true, w: 0 },
      rated: { c: { d: 0.96, ML: 21 }, t: 'react', lim: true, br: true },
      regen: { c: { d: 0.6, ML: 4 }, t: 'react', lim: true, br: true, w: Math.max(S.w, rad(1350)), i: 5 },
      rev: { c: { d: 0.04, ML: 10 }, t: 'react', lim: true, br: true },
      lower: { c: { d: 0.4, ML: 15 }, t: 'pot', lim: true, br: true, w: 0 },
      nolim: { c: { d: 0.96, ML: 10 }, t: 'react', lim: false, br: true, w: 0 },
      nobrake: { c: { d: 0.5, ML: 4 }, t: 'react', lim: true, br: false, w: rad(1400), i: 4 }
    };
    set(P[p]);
  }

  function loadT(w, Mm) {
    const ML = st.ML;
    if (type === 'pot') return ML;
    if (type === 'fan') return ML * Math.pow(w / rad(1400), 2) * Math.sign(w);
    if (Math.abs(w) < 0.3) return Math.abs(Mm) <= ML ? Mm : ML * Math.sign(Mm);
    return ML * Math.sign(w);
  }

  function step(h) {
    const E = k * S.w;
    let u;
    if (S.trip) u = S.i > 0.01 ? -S.Vd : S.i < -0.01 ? S.Vd : E + R * S.i;
    else u = (2 * st.d - 1) * S.Vd;
    let di = (u - R * S.i - E) / L;
    S.limiting = false;
    if (lim && !S.trip) {
      if (S.i >= Imax && di > 0) { u = R * S.i + E; di = 0; S.limiting = true; }
      else if (S.i <= -Imax && di < 0) { u = R * S.i + E; di = 0; S.limiting = true; }
    }
    let ni = S.i + di * h;
    if (S.trip && Math.sign(ni) !== Math.sign(S.i) && S.i !== 0) ni = 0;
    S.i = ni; S.ueff = u;
    const Mm = k * S.i, Ml = loadT(S.w, Mm);
    let dw = (Mm - Ml) / st.J;
    if (type === 'react' && Math.abs(S.w) < 0.3 && Math.abs(Mm) <= st.ML) { S.w = 0; dw = 0; }
    S.w += dw * h;
    const idc = u * S.i / Math.max(S.Vd, 1);
    S.isrc = Math.max(0, (Vsrc - S.Vd) / Rsrc);
    if (brk) { if (S.Vd > 275) S.chop = true; else if (S.Vd < 265) S.chop = false; } else S.chop = false;
    const ibr = S.chop ? S.Vd / Rbr : 0;
    S.Vd += (S.isrc - idc - ibr) / Cd * h;
    if (S.Vd < 1) S.Vd = 1;
    if (!brk && S.Vd > 330) S.trip = true;
    S.peak = Math.max(S.peak, Math.abs(S.i));
  }

  /* ---------- schematic ---------- */
  const sch = document.getElementById('labSch');
  const sw = (id, x, y, lbl) => `<g id="sw${id}"><rect x="${x - 15}" y="${y - 22}" width="30" height="44" rx="4" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">T${lbl}</text></g>
    <g id="dd${id}"><path d="M${x + 21} ${y + 10} h18 l-9 -16 z M${x + 21} ${y - 6} h18" fill="none" stroke="var(--ink)" stroke-width="2"/><text x="${x + 46}" y="${y}" font-size="12" fill="var(--mut)">D${lbl}</text><path d="M${x + 30} ${y - 22} v-6 M${x + 30} ${y + 10} v12" stroke="var(--ink)" stroke-width="2"/></g>`;
  sch.innerHTML = $t`<svg viewBox="0 0 600 380" role="img" aria-label="H 桥电路图，显示导通器件和电流路径">
    <path d="M40 50 H500 M40 330 H500 M300 50 V168 M300 212 V330 M500 50 V168 M500 212 V330 M300 190 H374 M426 190 H500" stroke="var(--ink)" stroke-width="2" fill="none"/>
    <path d="M300 168 V212 M500 168 V212" stroke="var(--ink)" stroke-width="2"/>
    <path id="lpath" d="" fill="none" stroke="var(--red)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="10 12" opacity=".9"/>
    ${sw(1, 300, 110, 1)}${sw(2, 300, 270, 2)}${sw(3, 500, 110, 3)}${sw(4, 500, 270, 4)}
    <circle cx="400" cy="190" r="26" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/><text x="400" y="196" text-anchor="middle" font-size="18" font-weight="800" fill="var(--ink)">M</text>
    <text x="300" y="186" text-anchor="end" font-size="13" fill="var(--mut)" dx="-6">A</text><text x="500" y="186" font-size="13" fill="var(--mut)" dx="6">B</text>
    <text x="400" y="240" text-anchor="middle" font-size="13" fill="var(--mut)">u<tspan font-size="10" dy="3">A</tspan><tspan dy="-3"> 从 A 指向 B</tspan></text>
    <g id="src"><rect x="16" y="150" width="48" height="80" rx="6" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="40" y="185" text-anchor="middle" font-size="12" fill="var(--ink)">整流</text><text x="40" y="202" text-anchor="middle" font-size="12" fill="var(--ink)">电源</text><path d="M40 50 V150 M40 230 V330" stroke="var(--ink)" stroke-width="2"/></g>
    <path d="M120 50 V180 M120 200 V330 M104 180 H136 M104 200 H136" stroke="var(--ink)" stroke-width="2.5" fill="none"/><text x="140" y="228" font-size="12" fill="var(--mut)">C</text>
    <g id="brk"><path d="M200 50 V90 M200 140 V200 M200 250 V330" stroke="var(--ink)" stroke-width="2" fill="none"/><rect id="brR" x="190" y="90" width="20" height="50" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><rect id="brS" x="188" y="200" width="24" height="50" rx="4" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="216" y="120" font-size="12" fill="var(--mut)">R<tspan font-size="9" dy="3">Br</tspan></text><text x="216" y="230" font-size="12" fill="var(--mut)">制动管</text></g>
    <text x="70" y="40" font-size="14" font-weight="700" fill="var(--ink)">+</text><text x="70" y="352" font-size="14" font-weight="700" fill="var(--ink)">−</text>
    <text id="vdTxt" x="130" y="372" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)"></text>
    <text id="stTxt" x="400" y="372" text-anchor="middle" font-size="13" fill="var(--ink)"></text>
    <path id="vdBar" d="" stroke="var(--gold)" stroke-width="6"/>
  </svg>`;
  const lpath = sch.querySelector('#lpath');
  const paths = {
    'p+': [[120, 50], [300, 50], [300, 190], [500, 190], [500, 330], [120, 330]],
    'p-': [[120, 330], [300, 330], [300, 190], [500, 190], [500, 50], [120, 50]],
    'n+': [[120, 330], [500, 330], [500, 190], [300, 190], [300, 50], [120, 50]],
    'n-': [[120, 50], [500, 50], [500, 190], [300, 190], [300, 330], [120, 330]]
  };
  const devs = { 'p+': ['sw1', 'sw4'], 'p-': ['dd2', 'dd3'], 'n+': ['dd1', 'dd4'], 'n-': ['sw3', 'sw2'] };
  let dash = 0;
  function drawSch(state) {
    ['sw1', 'sw2', 'sw3', 'sw4', 'dd1', 'dd2', 'dd3', 'dd4'].forEach(id => sch.querySelectorAll('#' + id + ' rect, #' + id + ' path').forEach(e => { e.setAttribute('stroke', 'var(--ink)'); e.setAttribute('stroke-width', 2); }));
    let txt = '';
    if (Math.abs(S.i) < 0.3) { lpath.setAttribute('d', ''); txt = S.trip ? $t('桥臂已封锁') : $t('电流约为零'); }
    else {
      const key = (S.i > 0 ? 'p' : 'n') + state;
      lpath.setAttribute('d', 'M' + paths[key].map(p => p.join(' ')).join(' L'));
      devs[key].forEach(id => sch.querySelectorAll('#' + id + ' rect, #' + id + ' path').forEach(e => { e.setAttribute('stroke', 'var(--red)'); e.setAttribute('stroke-width', 3.5); }));
      const back = key === 'p-' || key === 'n+';
      txt = $t`${(state === '+' ? $t('状态 +U') : $t('状态 −U'))}：${devs[key].map(s => (s[0] === 's' ? 'T' : 'D') + s.slice(2)).join($t('、'))} 导通，${back ? $t('能量流回母线') : $t('母线向电机供能')}`;
    }
    sch.querySelector('#stTxt').textContent = txt;
    sch.querySelector('#vdTxt').textContent = 'Ud = ' + S.Vd.toFixed(0) + ' V';
    sch.querySelector('#brR').setAttribute('fill', S.chop ? 'var(--red)' : 'var(--bg)');
    sch.querySelector('#brS').setAttribute('stroke', S.chop ? 'var(--red)' : 'var(--ink)');
    sch.querySelector('#src rect').setAttribute('stroke', S.isrc > 0.5 ? 'var(--blue)' : 'var(--ink)');
    dash -= (Math.abs(S.i) / 30) * 2 + 0.3;
    lpath.setAttribute('stroke-dashoffset', App.reduced ? 0 : dash);
  }

  /* ---------- scope ---------- */
  const scope = U.canvas(document.getElementById('labScope'), w => Math.max(200, Math.min(280, w * 0.5)), o => {
    const ctx = o.ctx; U.screen(ctx, o);
    const box = { x: 8, y: 8, w: o.w - 16, h: o.h - 16 };
    const fs = st.fs * 1000, T = 1 / fs, d = st.d, Vd = S.Vd, per = 3;
    const ia = S.i, E = k * S.w;
    const dI = S.trip ? 0 : Math.abs((Vd - R * ia - E) * d * T / L);
    const iDiv = [1, 2, 5, 10, 20, 50].find(s => s * 4 >= Math.max(Math.abs(ia) + dI, 4)) || 50;
    const F = U.frame(ctx, box, { xr: [0, per * T], yr: [-4, 4], nx: 10, ny: 8, scope: true, noxlab: true, noylab: true, xticks: Array.from({ length: 11 }, (_, j) => j * per * T / 10), yticks: [-4, -3, -2, -1, 0, 1, 2, 3, 4] });
    const uP = [], iP = [];
    for (let p = 0; p < per; p++) {
      const t0 = p * T, t1 = t0 + d * T, t2 = t0 + T;
      const uHi = S.trip ? 0 : Vd / 100, uLo = S.trip ? 0 : -Vd / 100;
      uP.push([t0, uLo], [t0, uHi], [t1, uHi], [t1, uLo], [t2, uLo]);
      iP.push([t0, (ia - dI / 2) / iDiv], [t1, (ia + dI / 2) / iDiv], [t2, (ia - dI / 2) / iDiv]);
    }
    F.clip(); U.path(ctx, F, uP, U.SC.y1, 2); U.path(ctx, F, iP, U.SC.y2, 2.2);
    U.path(ctx, F, [[0, S.ueff / 100], [per * T, S.ueff / 100]], U.SC.y1, 1.2, [4, 5]); F.unclip();
    document.getElementById('labScopeInfo').textContent = $t`100 V/div · ${iDiv} A/div · ${U.eng(per * T / 10, 's')}/div · 纹波 ΔI ≈ ${dI.toFixed(1)} A`;
  });

  /* ---------- n–M plane ---------- */
  const trail = [];
  const nm = U.canvas(document.getElementById('labNM'), w => Math.max(280, Math.min(400, w * 0.72)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 64, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [-45, 45], yr: [-1800, 1800], nx: 6, ny: 6, axes0: true, xlabel: 'M / N·m', ylabel: 'n / (r/min)' });
    const C = U.C;
    ctx.save(); ctx.font = '600 13px ' + U.FONT; ctx.lineWidth = 4; ctx.strokeStyle = C.bg; ctx.fillStyle = C.mut; ctx.textBaseline = 'middle';
    [[$t('I 正向电动'), 1, 1], [$t('II 正向制动'), -1, 1], [$t('III 反向电动'), -1, -1], [$t('IV 反向制动'), 1, -1]].forEach(q => { ctx.textAlign = q[1] > 0 ? 'right' : 'left'; const x = F.X(q[1] * 43), y = F.Y(q[2] * 1350); ctx.strokeText(q[0], x, y); ctx.fillText(q[0], x, y); });
    ctx.restore();
    F.clip();
    if (lim) { U.vline(ctx, F, k * Imax, C.line, [5, 5]); U.vline(ctx, F, -k * Imax, C.line, [5, 5]); }
    const ub = S.trip ? null : (2 * st.d - 1) * S.Vd;
    if (ub != null) U.path(ctx, F, [-45, 45].map(M => [M, rpm((ub - R * M / k) / k)]), C.red, 2.5);
    const ld = [];
    if (type === 'react') { ld.push([st.ML, 1800], [st.ML, 0], [-st.ML, 0], [-st.ML, -1800]); }
    else if (type === 'pot') { ld.push([st.ML, 1800], [st.ML, -1800]); }
    else for (let n = -1800; n <= 1800; n += 30) ld.push([st.ML * Math.pow(n / 1400, 2) * Math.sign(n), n]);
    U.path(ctx, F, ld, C.ink, 2.5);
    U.path(ctx, F, trail, C.blue, 1.5);
    F.unclip();
    U.dot(ctx, F, Math.max(-45, Math.min(45, k * S.i)), Math.max(-1800, Math.min(1800, rpm(S.w))), C.blue, 7);
  });

  /* ---------- trend ---------- */
  const tr = U.canvas(document.getElementById('labTrend'), w => Math.max(280, Math.min(400, w * 0.9)), o => {
    const ctx = o.ctx, C = U.C, H = (o.h - 20) / 3;
    const rows = [
      { k: 1, r: [-1800, 1800], c: C.blue, l: 'n / (r/min)', t: [-1500, 0, 1500] },
      { k: 2, r: lim ? [-40, 40] : [-200, 200], c: C.red, l: 'i_A / A', t: lim ? [-30, 0, 30] : [-150, 0, 150] },
      { k: 3, r: [0, 360], c: C.gold, l: 'U_d / V', t: [0, 150, 300] }
    ];
    rows.forEach((rw, j) => {
      const box = { x: 46, y: 6 + j * H, w: o.w - 56, h: H - 14 };
      const F = U.frame(ctx, box, { xr: [-1.5, 0], yr: rw.r, yticks: rw.t, xticks: [-1.5, -1, -0.5, 0], noxlab: j < 2, axes0: true, ylabel: rw.l });
      F.clip(); U.path(ctx, F, hist.map(p => [p[0] - simT, Math.max(rw.r[0] - 10, Math.min(rw.r[1] + 10, p[rw.k]))]), rw.c, 2); F.unclip();
    });
    U.text(ctx, 't / s', o.w - 10, o.h - 4, C.mut, 'right', 12, 400, 'bottom');
  });

  const stEl = document.getElementById('labStats'), bEl = document.getElementById('labState'), tk = document.getElementById('labTake');
  let tick = 0;
  function readout() {
    const n = rpm(S.w), M = k * S.i, ub = S.ueff, P = M * S.w, Pb = ub * S.i;
    U.stats(stEl, [
      { v: U.f(n, 0), l: '转速 n / (r/min)', cls: 'ok' },
      { v: U.f(M, 1), l: '电磁转矩 M / N·m' },
      { v: U.f(S.i, 1), l: '电枢电流 iA / A', cls: Math.abs(S.i) > 2 * IN + 0.5 ? 'hot' : '' },
      { v: U.f(ub, 0), l: '平均电压 ū / V' },
      { v: U.f(k * S.w, 0), l: '反电动势 E / V' },
      { v: U.f(Pb / 1000, 2), l: '母线输出功率 / kW', cls: Pb < -50 ? 'hot' : '' },
      { v: U.f(S.Vd, 0), l: '母线电压 Ud / V', cls: S.Vd > 270 ? 'hot' : '' },
      { v: U.f(S.peak, 0), l: '峰值电流 / A', cls: S.peak > 2 * IN + 1 ? 'hot' : '' }
    ]);
    const qs = Math.abs(n) < 5 && Math.abs(M) < 0.5 ? [$t('停止'), 'mid'] : n >= 0 ? (M >= 0 ? [$t('第 I 象限 · 正向电动'), ''] : [$t('第 II 象限 · 正向制动'), 'bad']) : (M <= 0 ? [$t('第 III 象限 · 反向电动'), ''] : [$t('第 IV 象限 · 反向制动'), 'bad']);
    let b = `<span class="badge ${qs[1]}">${qs[0]}</span>`;
    if (S.limiting) b += $t(' <span class="badge mid">限流中</span>');
    if (S.chop) b += $t(' <span class="badge bad">制动电阻工作</span>');
    if (S.trip) b += $t(' <span class="badge bad">母线过压跳闸</span> <button type="button" id="labReset" class="badge" style="border:0;cursor:pointer;min-height:36px">复位</button>');
    bEl.innerHTML = b;
    const rb = document.getElementById('labReset'); if (rb) rb.onclick = () => { S.trip = false; S.Vd = Vsrc; };
    let t;
    if (S.trip) t = $t('没有制动电阻时，回馈的能量只能充进母线电容。二极管整流电源不能把能量送回电网，电压一路升高，变频器只好封锁桥臂保护自己（Überspannungsabschaltung）。电机此后自由滑行。');
    else if (S.chop) t = $t('母线电压超过 275 V，制动斩波器接通，把电机回馈的能量烧在制动电阻上。如果电源换成可回馈电网的有源整流，这部分能量就能送回电网。');
    else if (!lim && S.peak > 2 * IN + 1) t = $t`不限流直接加满电压：起动瞬间反电动势为零，电流只受电枢电阻和电感限制，峰值达到 ${S.peak.toFixed(0)} A，是额定电流的 ${(S.peak / IN).toFixed(0)} 倍。实际驱动器一定会限流。`;
    else if (qs[0].includes('IV')) t = $t('电机在反转，但转矩方向是正的：电机在"拉住"重物慢慢下放，相当于发电机。平均电压 ū 和电流 i 反号，功率 ū·i 为负，能量流回母线。');
    else if (qs[0].includes('II') && !qs[0].includes('III')) t = $t('平均电压低于反电动势 E，电流反向，电机变成发电机，转矩方向与转速相反，电机在减速。动能变成电能回到母线。');
    else if (S.limiting) t = $t('限流把电流钉在 ±30 A，所以转矩恒定，转速按直线上升或下降。加速时间 ≈ J·Δω / (M − M_L)，拖大 J 试试。');
    else t = $t('稳态时电机特性（红）和负载特性（黑）在工作点相交。占空比 D = 0.5 时平均电压为零，D &gt; 0.5 为正、D &lt; 0.5 为负：H 桥用一个 D 就能覆盖四个象限。');
    tk.innerHTML = t;
  }

  App.anim('lab', dt => {
    const simDt = (App.reduced ? 0.05 : dt) / 4, h = 5e-5;
    const n = Math.max(1, Math.round(simDt / h));
    for (let j = 0; j < n; j++) step(h);
    simT += n * h;
    if (simT - lastRec > 0.004) { hist.push([simT, rpm(S.w), S.i, S.Vd]); lastRec = simT; while (hist.length && hist[0][0] < simT - 1.5) hist.shift(); }
    trail.push([k * S.i, rpm(S.w)]); if (trail.length > 160) trail.shift();
    phase = (phase + dt / 1.4) % 1;
    drawSch(phase < st.d ? '+' : '-');
    scope.redraw(); nm.redraw(); tr.redraw();
    if (++tick % 6 === 0) readout();
  });
  preset('start'); setPre('start');
  readout();
});
