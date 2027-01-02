/* ch6: separately excited DC machine — three speed control methods, operating range */
App.def('ch6', root => {
  M3D.mount(document.getElementById('m3-ch6'), 'dc');
  const C = U.C, RA = 1, k0 = 1.4, UN = 220, IN = 15;
  const rpm = w => w * 60 / (2 * Math.PI);
  const set = U.chips(document.getElementById('k6a'), [{ k: 'n', label: '额定' }, { k: 'u', label: '调压 110 V' }, { k: 'r', label: '串电阻 3 Ω' }, { k: 'f', label: '弱磁 70 %' }], k => {
    const P = { n: { U: 220, Rv: 0, phi: 1 }, u: { U: 110, Rv: 0, phi: 1 }, r: { U: 220, Rv: 3, phi: 1 }, f: { U: 220, Rv: 0, phi: 0.7 } };
    sa.set(Object.assign({ ML: 21 }, P[k]));
  }, 'n');
  const sa = U.controls(document.getElementById('c6a'), 'c6a', [
    { k: 'U', label: '电枢电压 U<sub>A</sub>', min: 0, max: 220, step: 1, v: 220, fmt: v => v + ' V' },
    { k: 'Rv', label: '串联电阻 R<sub>V</sub>', min: 0, max: 10, step: 0.1, v: 0, fmt: v => v.toFixed(1) + ' Ω' },
    { k: 'phi', label: '磁通 Φ/Φ<sub>N</sub>', min: 0.4, max: 1, step: 0.01, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' },
    { k: 'ML', label: '负载转矩 M<sub>L</sub>', min: 0, max: 30, step: 0.5, v: 21, fmt: v => v + ' N·m' }
  ], () => draw());
  const pa = U.canvas(document.getElementById('p6a'), w => Math.max(260, Math.min(360, w * 0.7)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 60], yr: [0, 3000], xlabel: 'M / N·m', ylabel: 'n / (r/min)' });
    const k = k0 * sa.phi, R = RA + sa.Rv;
    const nat = [0, 60].map(M => [M, rpm((UN - RA * M / k0) / k0)]);
    const cur = [0, 60].map(M => [M, rpm((sa.U - R * M / k) / k)]);
    F.clip(); U.path(ctx, F, nat, C.mut, 1.8, [6, 4]); U.path(ctx, F, cur, C.red, 2.8); U.vline(ctx, F, sa.ML, C.ink, null, 2.6);
    U.vline(ctx, F, k * IN, C.line, [3, 4], 1.2); F.unclip();
    U.text(ctx, 'I = IN', F.X(k * IN) + 4, box.y + box.h - 10, C.mut, 'left', 11);
    const w = (sa.U - R * sa.ML / k) / k;
    if (w > 0) U.dot(ctx, F, sa.ML, rpm(w), C.blue, 7);
  });
  function draw() {
    pa.redraw();
    const k = k0 * sa.phi, I = sa.ML / k, w = (sa.U - (RA + sa.Rv) * I) / k;
    const Pin = sa.U * I, Pa = RA * I * I, Pv = sa.Rv * I * I, Pm = Math.max(0, sa.ML * w);
    const run = w > 0;
    U.stats(document.getElementById('r6a'), [
      { v: rpm(sa.U / k).toFixed(0), l: '理想空载转速 n0 / (r/min)' },
      { v: run ? rpm(w).toFixed(0) : '转不动', l: '工作点转速 n / (r/min)', cls: run ? 'ok' : 'hot' },
      { v: I.toFixed(1) + ' A', l: '电枢电流 IA', cls: I > IN * 1.01 ? 'hot' : '' },
      { v: (Pin / 1000).toFixed(2) + ' kW', l: '输入功率 UA·IA' },
      { v: run && Pin > 0 ? (Pm / Pin * 100).toFixed(0) + ' %' : '—', l: '效率（只计电枢回路）', cls: run && Pm / Pin < 0.7 ? 'hot' : '' }
    ]);
    const rows = Pin > 0 ? [[$t('机械输出'), Pm / Pin, 'var(--blue)'], [$t('电枢电阻 R<sub>A</sub> 发热'), Pa / Pin, 'var(--red)'], [$t('串联电阻 R<sub>V</sub> 发热'), Pv / Pin, 'var(--gold)']] : [];
    document.getElementById('b6a').innerHTML = rows.map(r => `<div style="display:grid;grid-template-columns:9.5em minmax(0,1fr) 3.5em;gap:8px;align-items:center;margin:8px 0"><span>${r[0]}</span><div style="background:var(--panel);height:22px"><div style="width:${Math.min(100, r[1] * 100).toFixed(1)}%;height:100%;background:${r[2]}"></div></div><b style="text-align:right">${(r[1] * 100).toFixed(0)}%</b></div>`).join('');
    let t, u;
    if (!run) { t = $t('电压太低或电阻太大：负载转矩下，电机连起动都做不到（堵转），输入的电能全部变成电阻的热。'); u = $t('电压太低，推不动这个坡。车一动不动，电全变成了热。'); }
    else if (I > IN * 1.01) { t = $t`磁通减弱后，要产生 ${sa.ML} N·m 的转矩需要 ${I.toFixed(1)} A，超过额定电流 15 A：长期运行会过热。弱磁区必须同时减小负载转矩，这就是"恒功率"的含义。`; u = $t`磁场弱了，车是快了，可同样的坡要 ${I.toFixed(1)} A，超过了额定的 15 A。时间长了会过热。`; }
    else if (sa.Rv > 0.05) { t = $t`串电阻让特性变软，转速降到 ${rpm(w).toFixed(0)} r/min，但 R<sub>V</sub> 吃掉了 ${(Pv / Pin * 100).toFixed(0)}% 的输入功率。转速越低，浪费越多。`; u = $t`串电阻让车慢到 ${rpm(w).toFixed(0)} r/min，可 ${(Pv / Pin * 100).toFixed(0)}% 的电在电阻上变成了热。`; }
    else if (sa.U < 219) { t = $t`调压让特性平移、斜率不变：负载下的转速降落和额定时一样，电流也不变（${I.toFixed(1)} A），效率基本只由电枢电阻决定。这是最理想的调速方式，电力电子让它变得便宜。`; u = $t`电压调低，车就慢了。坡没变，电流还是 ${I.toFixed(1)} A，从电池拿的电也少了。`; }
    else { t = $t('额定点：灰虚线是自然特性。拖动三个参数，或者点上面的预设。'); u = $t('现在是原来的样子。点上面的按钮，换一种办法试试。'); }
    document.getElementById('t6a').innerHTML = `<span class="hard">${t}</span><span class="soft">${u}</span>`;
  }
  draw();

  /* ---- operating range ---- */
  const wb = (UN - RA * IN) / k0;
  const sb = U.controls(document.getElementById('c6b'), 'c6b', [
    { k: 'n', label: '转速 n', min: 0, max: 3500, step: 10, v: 2000, fmt: v => v + ' r/min' }
  ], () => pb.redraw());
  const at = n => {
    const w = n * 2 * Math.PI / 60;
    if (w <= wb) { const U = k0 * w + RA * IN; return { phi: 1, U, M: k0 * IN, P: k0 * IN * w }; }
    const kp = (UN - RA * IN) / w; return { phi: kp / k0, U: UN, M: kp * IN, P: kp * IN * w };
  };
  const MN = k0 * IN, PN = MN * wb;
  const pb = U.canvas(document.getElementById('p6b'), w => Math.max(240, Math.min(300, w * 0.32)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 3500], yr: [0, 1.25], xlabel: 'n / (r/min)', ylabel: '标幺值', yticks: [0, 0.25, 0.5, 0.75, 1] });
    const s = { M: [], P: [], phi: [], U: [] };
    for (let n = 0; n <= 3500; n += 20) { const a = at(n); s.M.push([n, a.M / MN]); s.P.push([n, a.P / PN]); s.phi.push([n, a.phi]); s.U.push([n, a.U / UN]); }
    const nb = rpm(wb);
    ctx.save(); ctx.fillStyle = C.blue; ctx.globalAlpha = .07; ctx.fillRect(F.X(0), box.y, F.X(nb) - F.X(0), box.h); ctx.fillStyle = C.gold; ctx.fillRect(F.X(nb), box.y, F.X(3500) - F.X(nb), box.h); ctx.restore();
    F.clip(); U.path(ctx, F, s.U, C.gold, 2, [6, 4]); U.path(ctx, F, s.phi, C.mut, 2, [2, 4]); U.path(ctx, F, s.P, C.blue, 2.6); U.path(ctx, F, s.M, C.red, 2.8); U.vline(ctx, F, sb.n, C.ink, [3, 3], 1.2); F.unclip();
    U.text(ctx, '调压区（恒转矩）', F.X(nb / 2), box.y + box.h - 12, C.blue, 'center', 13, 700);
    U.text(ctx, '弱磁区（恒功率）', F.X((nb + 3500) / 2), box.y + box.h - 12, C.gold, 'center', 13, 700);
    U.text(ctx, 'M_max', F.X(3400), F.Y(at(3400).M / MN) - 10, C.red, 'right', 12, 700);
    U.text(ctx, 'P_max', F.X(3400), F.Y(1) - 10, C.blue, 'right', 12, 700);
    U.text(ctx, 'UA', F.X(nb * 0.6), F.Y(at(nb * 0.6).U / UN) - 10, C.gold, 'center', 12, 700);
    U.text(ctx, 'Φ', F.X(3000), F.Y(at(3000).phi) + 14, C.mut, 'center', 12, 700);
    const a = at(sb.n);
    U.stats(document.getElementById('r6b'), [
      { v: rpm(wb).toFixed(0) + ' r/min', l: '基速（额定电压、额定磁通、额定电流）' },
      { v: a.U.toFixed(0) + ' V', l: '电枢电压 UA' },
      { v: (a.phi * 100).toFixed(0) + ' %', l: '磁通 Φ/ΦN' },
      { v: a.M.toFixed(1) + ' N·m', l: '最大转矩（I = IN）', cls: 'hot' },
      { v: (a.P / 1000).toFixed(2) + ' kW', l: '最大功率', cls: 'ok' }
    ]);
  });

  U.quiz(document.getElementById('q6'), [
    { q: ['他励直流电机带额定恒转矩负载，电枢电压从 220 V 降到 110 V，转速大约变成原来的多少？', '同一个坡，电池电压从 220 V 降到 110 V，车速大约变成原来的多少？'], o: ['正好一半', '比一半略低', '比一半略高', $t('不变', 'c6')], a: 1, why: ['理想空载转速减半，但负载下的转速降落 Δn = R_A·I_A/(C_eΦ) 不变，所以 (110 − 15)/(220 − 15) ≈ 0.46，比一半略低。', '空载车速正好减半，可同一个坡掉下去的速度还是那么多。所以剩下的比一半略低。'] },
    { q: ['负载转矩不变，把磁通减弱到 70%，稳态电枢电流会怎样？', '同一个坡，把磁场减到 70%，车稳下来后电流会怎样？'], o: ['减小到 70%', $t('不变', 'c62'), '增大到约 1.43 倍', '变为零'], a: 2, why: ['M = kΦ·I_A，转矩不变、Φ 变小，电流必须按 1/0.7 ≈ 1.43 倍增大。所以弱磁时要减小负载，否则过流。', '力气靠磁场和电流一起出。磁场只剩 70%，电流就要变成约 1.43 倍。'] },
    { q: ['哪种调速方式在低速时最浪费能量？', '哪种办法在车开得慢时最费电？'], o: ['电枢调压', '电枢串电阻', '减弱磁场', '三种一样'], a: 1, why: ['串电阻时电流由负载决定不变，转速越低，越大比例的输入功率变成电阻的热，效率约为 n/n₀。', '坡一样，电流就一样。车越慢，在电阻上白白发热的那一份越大。'] }
  ]);
});
