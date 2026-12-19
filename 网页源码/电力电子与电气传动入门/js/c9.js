/* ch9: induction machine — Kloss curve, speed control, power flow, starting */
App.def('ch9', root => {
  M3D.mount(document.getElementById('m3-ch9'), 'im');
  const C = U.C, MK0 = 180, sK0 = 0.12, MN = 72, dnK = sK0 * 1500;
  let mode = 'f', boost = true, st;
  const mk = () => {
    const defs = {
      f: [{ k: 'f', label: '频率 f<sub>1</sub>', min: 5, max: 100, step: 1, v: 30, fmt: v => v + ' Hz' }],
      u: [{ k: 'u', label: '电压 U/U<sub>N</sub>', min: 0.4, max: 1, step: 0.01, v: 0.8, fmt: v => (v * 100).toFixed(0) + ' %' }],
      r: [{ k: 'r', label: '转子电阻倍数 R<sub>2</sub>′', min: 1, max: 8, step: 0.1, v: 3, fmt: v => '×' + v.toFixed(1) }]
    }[mode].concat([{ k: 'ML', label: '负载转矩 M<sub>L</sub>', min: 0, max: 200, step: 1, v: st ? st.ML : 72, fmt: v => v + ' N·m' }]);
    st = U.controls(document.getElementById('c9a'), 'c9a' + mode, defs, () => pa.redraw());
    document.getElementById('c9ak').style.display = mode === 'f' ? '' : 'none';
  };
  U.chips(document.getElementById('k9a'), [{ k: 'f', label: '变频（U/f 恒定）' }, { k: 'u', label: '降压' }, { k: 'r', label: '转子串电阻（绕线式）' }], k => { mode = k; mk(); pa.redraw(); }, 'f');
  U.check(document.getElementById('c9ak'), '低频电压补偿（Boost）', true, v => { boost = v; pa.redraw(); });
  const curve = () => {
    if (mode === 'f') {
      const f = st.f, ns = 30 * f;
      const MK = f <= 50 ? MK0 * (boost ? 1 : (f / (f + 6)) / (50 / 56)) : MK0 * (50 / f) ** 2;
      return { ns, MK, sK: dnK / ns };
    }
    if (mode === 'u') return { ns: 1500, MK: MK0 * st.u ** 2, sK: sK0 };
    return { ns: 1500, MK: MK0, sK: sK0 * st.r };
  };
  const kloss = (c, n) => { const s = (c.ns - n) / c.ns; if (Math.abs(s) < 1e-6) return 0; return 2 * c.MK / (s / c.sK + c.sK / s); };
  const pa = U.canvas(document.getElementById('p9a'), w => Math.max(300, Math.min(400, w * 0.42)), o => {
    const ctx = o.ctx, c = curve(), box = { x: 56, y: 14, w: o.w - 68, h: o.h - 40 };
    const ymax = Math.max(1700, c.ns * 1.08);
    const F = U.frame(ctx, box, { xr: [0, 200], yr: [0, ymax], xlabel: 'M / N·m', ylabel: 'n / (r/min)' });
    const nat = { ns: 1500, MK: MK0, sK: sK0 }, pn = [], pc = [];
    for (let n = 0; n <= ymax; n += 6) { pn.push([kloss(nat, n), n]); pc.push([kloss(c, n), n]); }
    F.clip(); U.path(ctx, F, pn, C.mut, 1.6, [6, 4]); U.path(ctx, F, pc, C.red, 2.8); U.vline(ctx, F, st.ML, C.ink, null, 2.4); U.hline(ctx, F, c.ns, C.blue, [2, 4], 1.2); F.unclip();
    U.text(ctx, 'ns = ' + c.ns.toFixed(0), box.x + box.w - 4, F.Y(c.ns) - 9, C.blue, 'right', 12, 700);
    const k = c.MK / Math.max(st.ML, 1e-6);
    let s = null; if (st.ML > 0 && k >= 1) s = c.sK * (k - Math.sqrt(k * k - 1)); else if (st.ML === 0) s = 0;
    if (s != null) U.dot(ctx, F, st.ML, c.ns * (1 - s), C.blue, 7);
    U.dot(ctx, F, c.MK, c.ns * (1 - c.sK), C.red, 4);
    U.text(ctx, 'MK', F.X(c.MK) + 8, F.Y(c.ns * (1 - c.sK)), C.red, 'left', 12, 700);
    const ws = c.ns * 2 * Math.PI / 60;
    U.stats(document.getElementById('r9a'), [
      { v: c.ns.toFixed(0) + ' r/min', l: '同步转速 ns' },
      { v: s != null ? (c.ns * (1 - s)).toFixed(0) + ' r/min' : '堵转', l: '工作点转速 n', cls: s != null ? 'ok' : 'hot' },
      { v: s != null ? (s * 100).toFixed(1) + ' %' : '—', l: '转差率 s' },
      { v: c.MK.toFixed(0) + ' N·m', l: '最大转矩 MK' },
      { v: s != null ? (s * st.ML * ws).toFixed(0) + ' W' : '—', l: '转子铜耗 s·Pδ', cls: s != null && s * st.ML * ws > 800 ? 'hot' : '' }
    ]);
  });
  mk();

  /* ---- power flow ---- */
  const sb = U.controls(document.getElementById('c9b'), 'c9b', [{ k: 's', label: '转差率 s', min: -0.6, max: 1.6, step: 0.005, v: 0.025, fmt: v => v.toFixed(3) }], () => pf());
  function pf() {
    const s = sb.s, nat = { ns: 1500, MK: MK0, sK: sK0 }, n = 1500 * (1 - s), M = kloss(nat, n), ws = 1500 * 2 * Math.PI / 60;
    const Pd = M * ws, Pcu = s * Pd, Pm = (1 - s) * Pd;
    const mx = Math.max(Math.abs(Pd), Math.abs(Pcu), Math.abs(Pm), 1);
    const row = (lab, v, pos, neg) => `<div style="display:grid;grid-template-columns:10em minmax(0,1fr) minmax(0,1fr) 5.5em;gap:0;align-items:center;margin:8px 0"><span>${lab}</span>
      <div style="height:24px;display:flex;justify-content:flex-end;border-right:2px solid var(--ink)"><div style="width:${v < 0 ? Math.abs(v) / mx * 100 : 0}%;background:var(--gold)"></div></div>
      <div style="height:24px"><div style="width:${v > 0 ? v / mx * 100 : 0}%;height:100%;background:var(--blue)"></div></div><b style="text-align:right">${U.f(v / 1000, 2)} kW</b></div><div style="font-size:13px;color:var(--mut);margin:-6px 0 6px 10em">${v >= 0 ? pos : neg}</div>`;
    document.getElementById('b9b').innerHTML = row('气隙功率 Pδ', Pd, '定子 → 转子（从电网取用）', '转子 → 定子（送回电网）') + row('转子铜耗 s·Pδ', Pcu, '变成热', '—') + row('机械功率 (1−s)·Pδ', Pm, '电机 → 负载（输出）', '负载 → 电机（被拖动、吸收机械功率）');
    U.stats(document.getElementById('r9b'), [
      { v: n.toFixed(0) + ' r/min', l: '转速' },
      { v: U.f(M, 1) + ' N·m', l: '电磁转矩' },
      { v: s > 0 && s < 1 ? ((1 - s) * 100).toFixed(1) + ' %' : '—', l: '转子效率 1 − s' }
    ]);
    document.getElementById('t9b').innerHTML = s < 0 ? '<b>发电运行（s &lt; 0）。</b>转子被拖得比旋转磁场还快，转矩反向，机械功率从轴上送进来，扣掉转子铜耗后经气隙送回电网。风力发电机和电动车下坡回馈都是这种状态。'
      : s > 1 ? '<b>反接制动（s &gt; 1）。</b>转子和旋转磁场反向转。电网通过气隙送进功率，负载也往电机里送机械功率，两者全部烧成转子铜耗，所以反接制动发热极大。'
      : s === 0 ? '同步转速：没有切割，没有电流，没有转矩。' : '<b>电动运行（0 &lt; s &lt; 1）。</b>气隙功率里 s 那一份成了转子铜耗，所以转差越大，转子效率越低：s = 0.5 时一半的气隙功率变成热。这就是低速时用降压或串电阻调速很浪费的原因。';
  }
  pf();

  /* ---- starting methods ---- */
  const data = [['直接起动', 6.5, 2.2], ['Y–Δ 起动', 2.2, 0.73], ['自耦变压器（65%）', 2.7, 0.93], ['软起动器（约 60% 电压）', 3.9, 0.79], ['变频器', 1.5, 1.5]];
  document.getElementById('b9c').innerHTML = `<div style="display:flex;gap:18px;font-size:14px;margin:6px 0"><span><i style="display:inline-block;width:12px;height:12px;background:var(--red)"></i> 起动电流 / I<sub>N</sub></span><span><i style="display:inline-block;width:12px;height:12px;background:var(--blue)"></i> 起动转矩 / M<sub>N</sub></span></div>` +
    data.map(d => `<div style="display:grid;grid-template-columns:11em minmax(0,1fr);gap:10px;align-items:center;margin:10px 0"><span>${d[0]}</span><div>
      <div style="display:flex;align-items:center;gap:8px"><div style="height:14px;width:${d[1] / 7 * 100}%;background:var(--red)"></div><b>${d[1]}</b></div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:3px"><div style="height:14px;width:${d[2] / 7 * 100}%;background:var(--blue)"></div><b>${d[2]}</b></div></div></div>`).join('') +
    '<p class="cap">典型数值，不同电机差别较大。直接起动的转矩用的是笼型电机的典型实测值，而不是 Kloss 公式的估算值。</p>';

  U.quiz(document.getElementById('q9'), [
    { q: '一台 4 极、50 Hz 异步电机，转速 1440 r/min，转差率是多少？', o: ['0.04', '0.4', '0.96', '0.06'], a: 0, why: 'n_s = 1500 r/min，s = (1500 − 1440)/1500 = 0.04。' },
    { q: '绕线式异步电机转子串电阻后，最大转矩 M_K 会怎样？', o: ['增大', '不变，但临界转差率 s_K 增大', '减小', '变为零'], a: 1, why: 'M_K = 3U²/(2ω_s X_σ) 与 R_2′ 无关；s_K = R_2′/X_σ 随电阻成正比增大，所以曲线的峰往低速方向挪。' },
    { q: '电源电压降到额定的 80%，最大转矩变为原来的多少？', o: ['80%', '64%', '89%', '不变'], a: 1, why: 'M_K ∝ U²，0.8² = 0.64。这也是电网电压跌落时电机容易"失速"的原因。' }
  ]);
});
