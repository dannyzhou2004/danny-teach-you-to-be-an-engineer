/* ch1: device table, MOSFET vs IGBT conduction, thyristor phase control, switching losses */
App.def('ch1', root => {
  M3D.mount(document.getElementById('m3-ch1'), 'dev');
  const C = U.C, SC = U.SC;

  document.getElementById('t1').innerHTML = $t`<thead><tr><th>器件</th><th>怎么开通</th><th>怎么关断</th><th>典型电压等级</th><th>典型开关频率</th><th>常见用途</th></tr></thead><tbody>${[
    [$t('二极管 Diode'), $t('不可控：正向电压到了就导通'), $t('不可控：电流过零后关断'), $t('到数 kV'), $t('随电路'), $t('整流、续流')],
    [$t('晶闸管 Thyristor'), $t('门极脉冲（之后自锁）'), $t('<b>不能</b>用门极关断，等电流过零'), $t('到 8 kV 以上'), $t('电网频率 50 Hz'), $t('大功率整流、高压直流输电、软起动器')],
    ['MOSFET', $t('门极电压'), $t('门极电压'), $t('Si 通常 ≤ 900 V；SiC 到 1.7 kV 以上'), $t('几十 kHz 到 MHz'), $t('开关电源、低压电机驱动、电动汽车（SiC）')],
    ['IGBT', $t('门极电压'), $t('门极电压'), $t('600 V 到 6.5 kV'), $t('几 kHz 到几十 kHz'), $t('工业变频器、轨道牵引、电动汽车')]
  ].map(r => `<tr>${r.map((c, j) => j ? `<td>${c}</td>` : `<td><b>${c}</b></td>`).join('')}</tr>`).join('')}</tbody>`;
  document.getElementById('t1').classList.add('stack');
  document.querySelectorAll('#t1 tr').forEach(tr => [3, 4].forEach(j => tr.cells[j] && tr.cells[j].classList.add('hard')));      /* 电压、频率两列只给硬核 */

  /* ---- (a) conduction ---- */
  const sa = U.controls(document.getElementById('c1a'), 'c1a', [
    { k: 'I', label: '电流 I', min: 0, max: 80, step: 1, v: 20, fmt: v => v + ' A' },
    { k: 'T', label: '结温 T<sub>j</sub>', min: 25, max: 150, step: 5, v: 25, fmt: v => v + ' °C' }
  ], () => pa.redraw());
  const uM = (I, T) => 0.04 * (1 + 0.0064 * (T - 25)) * I;
  const uI = (I, T) => I > 0 ? (0.8 - 0.001 * (T - 25)) + 0.012 * (1 + 0.003 * (T - 25)) * I : 0;
  const pa = U.canvas(document.getElementById('p1a'), w => Math.max(240, Math.min(320, w * 0.4)), o => {
    const ctx = o.ctx, T = sa.T, I = sa.I;
    const box = { x: 50, y: 14, w: o.w - 64, h: o.h - 42 };
    const F = U.frame(ctx, box, { xr: [0, 80], yr: [0, 5], xlabel: 'I / A', ylabel: 'U / V' });
    const pM = [], pI = []; for (let i = 0; i <= 80; i += 1) { pM.push([i, uM(i, T)]); pI.push([i, i < 0.5 ? 0.8 * i / 0.5 * 0.2 : uI(i, T)]); }
    F.clip(); U.path(ctx, F, pM, C.blue, 2.6); U.path(ctx, F, pI, C.red, 2.6);
    const r = 0.04 * (1 + 0.0064 * (T - 25)), u0 = 0.8 - 0.001 * (T - 25), r2 = 0.012 * (1 + 0.003 * (T - 25));
    const Ix = u0 / (r - r2);
    if (Ix < 80) U.vline(ctx, F, Ix, C.mut, [4, 4]);
    F.unclip();
    U.text(ctx, 'MOSFET', F.X(70), F.Y(uM(70, T)) - 14, C.blue, 'right', 14, 800);
    U.text(ctx, 'IGBT', F.X(76), F.Y(uI(76, T)) + 16, C.red, 'right', 14, 800);
    U.dot(ctx, F, I, uM(I, T), C.blue, 6); U.dot(ctx, F, I, uI(I, T), C.red, 6);
    const PM = uM(I, T) * I, PI = uI(I, T) * I;
    U.stats(document.getElementById('r1a'), [
      { v: uM(I, T).toFixed(2) + ' V', l: 'MOSFET 压降' },
      { v: uI(I, T).toFixed(2) + ' V', l: 'IGBT 压降' },
      { v: PM.toFixed(1) + ' W', l: 'MOSFET 导通损耗', cls: PM < PI ? 'ok' : 'hot' },
      { v: PI.toFixed(1) + ' W', l: 'IGBT 导通损耗', cls: PI < PM ? 'ok' : 'hot' },
      { v: Ix.toFixed(1) + ' A', l: '交点电流（此结温下）' }
    ]);
  });

  /* ---- (b) thyristor ---- */
  const sb = U.controls(document.getElementById('c1b'), 'c1b', [
    { k: 'a', label: '控制角 α', min: 0, max: 180, step: 1, v: 60, fmt: v => v + '°' }
  ], () => pb.redraw());
  const pb = U.canvas(document.getElementById('p1b'), w => Math.max(200, Math.min(260, w * 0.32)), o => {
    const ctx = o.ctx; U.screen(ctx, o);
    const box = { x: 8, y: 8, w: o.w - 16, h: o.h - 16 }, a = sb.a, Up = 325;
    const F = U.frame(ctx, box, { xr: [0, 720], yr: [-4, 4], scope: true, noxlab: true, noylab: true, xticks: Array.from({ length: 9 }, (_, j) => j * 90), yticks: [-4, -2, 0, 2, 4] });
    const us = [], ur = [];
    for (let t = 0; t <= 720; t += 1) { const v = Up * Math.sin(t * Math.PI / 180); us.push([t, v / 100]); const th = t % 360; ur.push([t, th >= a && th < 180 ? v / 100 : 0]); }
    F.clip(); U.path(ctx, F, us, SC.y1, 1.6, [5, 4]); U.path(ctx, F, ur, SC.y2, 2.6);
    [a, a + 360].forEach(t => { if (a < 180) U.path(ctx, F, [[t, -3.9], [t, -2.9]], SC.y3, 4); });
    F.unclip();
    U.text(ctx, '100 V/div · 2.5 ms/div', box.x + box.w - 6, box.y + 12, SC.txt, 'right', 12);
    const ar = a * Math.PI / 180, Ueff = 230;
    const avg = Math.SQRT2 * Ueff / (2 * Math.PI) * (1 + Math.cos(ar));
    const rms = Ueff * Math.sqrt((Math.PI - ar + Math.sin(2 * ar) / 2) / (2 * Math.PI));
    U.stats(document.getElementById('r1b'), [
      { v: avg.toFixed(1) + ' V', l: '负载电压平均值', cls: 'ok' },
      { v: rms.toFixed(1) + ' V', l: '负载电压有效值' },
      { v: (rms * rms / 50).toFixed(0) + ' W', l: '50 Ω 电阻上的功率' },
      { v: ((180 - a) / 360 * 20).toFixed(2) + ' ms', l: '每周期导通时间' }
    ]);
  });

  /* ---- (c) switching loss ---- */
  const sc = U.controls(document.getElementById('c1c'), 'c1c', [
    { k: 'ts', label: '切换时间 t<sub>s</sub>', min: 20e-9, max: 1e-6, log: true, v: 100e-9, fmt: v => U.eng(v, 's') },
    { k: 'fs', label: '开关频率 f<sub>s</sub>', min: 1e3, max: 100e3, log: true, v: 10e3, fmt: v => U.eng(v, 'Hz') },
    { k: 'I', label: '负载电流', min: 5, max: 50, step: 1, v: 20, fmt: v => v + ' A' }
  ], () => { pc.redraw(); pd.redraw(); });
  const V = 400;
  const loss = () => {
    const E = V * sc.I * sc.ts; /* E_on = E_off = ½UI(2ts) */
    const Pc = 0.5 * (0.8 * sc.I + 0.012 * sc.I * sc.I);
    return { Eon: E, Eoff: E, Pc, Psw: 2 * E * sc.fs };
  };
  const pc = U.canvas(document.getElementById('p1c'), w => Math.max(220, Math.min(280, w * 0.6)), o => {
    const ctx = o.ctx, t = sc.ts * 1e9;
    const box = { x: 44, y: 14, w: o.w - 56, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 8 * t], yr: [0, 1.15], xlabel: 't / ns', yticks: [0, 0.5, 1], fy: v => v === 1 ? 'U, I' : v === 0 ? '0' : '' });
    const u = [[0, 1], [t, 1], [2 * t, 0.01], [4 * t, 0.01], [5 * t, 1], [6 * t, 1], [8 * t, 1]];
    const i = [[0, 0], [t, 1], [2 * t, 1], [4 * t, 1], [5 * t, 1], [6 * t, 0], [8 * t, 0]];
    const p = []; for (let x = 0; x <= 8 * t; x += t / 40) { const iu = s => { for (let k = 1; k < s.length; k++) if (x <= s[k][0]) { const a = s[k - 1], b = s[k]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); } return s[s.length - 1][1]; }; p.push([x, iu(u) * iu(i)]); }
    F.clip();
    ctx.save(); ctx.globalAlpha = 0.25; U.fillPath(ctx, F, p, C.red, 0); ctx.restore(); U.path(ctx, F, p, C.red, 1.6);
    U.path(ctx, F, u, C.gold, 2.4); U.path(ctx, F, i, C.blue, 2.4);
    F.unclip();
    U.text(ctx, '开通', F.X(t), box.y + 10, C.mut, 'center', 13, 600); U.text(ctx, $t('关断', 'c1'), F.X(5 * t), box.y + 10, C.mut, 'center', 13, 600);
  });
  const pd = U.canvas(document.getElementById('p1d'), w => Math.max(220, Math.min(280, w * 0.6)), o => {
    const ctx = o.ctx, Ls = loss();
    const E2 = Ls.Eon + Ls.Eoff, ymax = U.nice(Math.max(Ls.Pc + E2 * 100e3, 20) * 1.05);
    const box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [1e3, 100e3], yr: [0, ymax], xlog: true, xlabel: 'f_s / Hz', ylabel: 'P / W', fx: v => U.eng(v, '') });
    const ps = [], pt = [];
    for (let e = 3; e <= 5.001; e += 0.02) { const f = Math.pow(10, e); ps.push([f, E2 * f]); pt.push([f, E2 * f + Ls.Pc]); }
    F.clip(); U.hline(ctx, F, Ls.Pc, C.blue, [6, 4], 2.2); U.path(ctx, F, ps, C.red, 2.2, [6, 4]); U.path(ctx, F, pt, C.ink, 2.8); F.unclip();
    U.dot(ctx, F, sc.fs, E2 * sc.fs + Ls.Pc, C.ink, 6);
    U.text(ctx, '导通损耗', box.x + 6, F.Y(Ls.Pc) - 10, C.blue, 'left', 13, 700);
    U.text(ctx, '总损耗', box.x + box.w - 6, F.Y(E2 * 100e3 + Ls.Pc) + 14, C.ink, 'right', 13, 700);
    const Pt = Ls.Psw + Ls.Pc;
    U.stats(document.getElementById('r1c'), [
      { v: U.eng(Ls.Eon, 'J'), l: '每次开通能量 E_on' },
      { v: U.eng(Ls.Eoff, 'J'), l: '每次关断能量 E_off' },
      { v: Ls.Psw.toFixed(1) + ' W', l: '开关损耗', cls: 'hot' },
      { v: Ls.Pc.toFixed(1) + ' W', l: '导通损耗（D = 0.5）', cls: 'ok' },
      { v: (Ls.Psw / Pt * 100).toFixed(0) + ' %', l: '开关损耗占比' }
    ]);
  });

  U.quiz(document.getElementById('q1'), [
    { q: '哪种器件能用门极信号开通，却不能用门极信号关断？', o: ['二极管', '晶闸管', 'MOSFET', 'IGBT'], a: 1, why: ['晶闸管一旦被门极脉冲触发就会自锁，必须等主电流过零（或被反压）才关断。这正是第 2 章"电网换相"的由来：靠电网电压的自然换向来关断。', '翻板门一推就开，水停了才自己合上。撤掉推它的手也不会关。'] },
    { q: '其他条件不变，开关频率翻倍。下面哪一项也会翻倍？', o: ['导通损耗', '开关损耗', '两者都翻倍', '都不变'], a: 1, why: ['每次开关损失的能量不变，次数翻倍，开关损耗 P_sw = (E_on + E_off)·f_s 就翻倍；导通损耗只与电流和占空比有关。', '每开关一次阀门就被冲一下。次数翻倍，这部分热就翻倍。'] },
    { q: '50 A 时，40 mΩ 的 MOSFET 和 U_CE0 = 0.8 V、r = 12 mΩ 的 IGBT，谁的导通损耗更小？', o: ['MOSFET', 'IGBT', '一样大', '条件不够，无法判断'], a: 1, why: 'MOSFET：0.04 × 50 = 2.0 V，损耗 100 W；IGBT：0.8 + 0.012 × 50 = 1.4 V，损耗 70 W。电流越大，"像电阻"的 MOSFET 越吃亏。', hard: true }
  ]);
});
