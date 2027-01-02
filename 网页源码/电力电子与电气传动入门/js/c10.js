/* ch10: PMSM — torque-speed envelope, dq current and voltage limits */
App.def('ch10', root => {
  M3D.mount(document.getElementById('m3-ch10'), 'pm');
  const C = U.C, p = 4, psi = 0.1, L = 1e-3, Imax = 100, psiL = psi / L, Kt = 1.5 * p * psi;
  const wel = n => n * 2 * Math.PI / 60 * p;
  function best(n, Ud) {
    const w = wel(n), Rv = w > 0 ? Ud / Math.sqrt(3) / (w * L) : 1e9;
    let bi = -1, bd = 0;
    for (let j = 0; j <= 600; j++) {
      const id = -Imax * j / 600;
      const v2 = Rv * Rv - (id + psiL) ** 2;
      if (v2 < 0) continue;
      const iq = Math.min(Math.sqrt(Math.max(0, Imax * Imax - id * id)), Math.sqrt(v2));
      if (iq > bi + 1e-9) { bi = iq; bd = id; }
    }
    return bi < 0 ? { id: 0, iq: 0, ok: false, Rv } : { id: bd, iq: bi, ok: true, Rv };
  }
  const nb = Ud => { const w = Ud / Math.sqrt(3) / Math.sqrt(psi * psi + (L * Imax) ** 2); return w / p * 60 / (2 * Math.PI); };

  const sa = U.controls(document.getElementById('c10a'), 'c10a', [
    { k: 'Ud', label: '母线电压 U<sub>d</sub>', min: 150, max: 600, step: 10, v: 300, fmt: v => v + ' V' },
    { k: 'n', label: '转速 n', min: 0, max: 10000, step: 50, v: 5000, fmt: v => v + ' r/min' }
  ], () => pa.redraw());
  const pa = U.canvas(document.getElementById('p10a'), w => Math.max(360, Math.min(460, w * 0.45)), o => {
    const ctx = o.ctx, soft = document.documentElement.dataset.mode === 'soft', H = (o.h - 24) / (soft ? 1 : 3);
    const pts = { M: [], P: [], id: [] };
    for (let n = 0; n <= 10000; n += 50) { const b = best(n, sa.Ud); pts.M.push([n, Kt * b.iq]); pts.P.push([n, Kt * b.iq * n * 2 * Math.PI / 60 / 1000]); pts.id.push([n, b.id]); }
    const base = nb(sa.Ud), cur = best(sa.n, sa.Ud);
    const strips = [
      { k: 'M', yr: [0, 70], l: soft ? $t('最多拉多重 / N·m') : 'Mmax / N·m', c: C.red, yt: [0, 30, 60] },
      { k: 'P', yr: [0, U.nice(Math.max(...pts.P.map(q => q[1])) * 1.2)], l: 'Pmax / kW', c: C.blue },
      { k: 'id', yr: [-110, 10], l: 'id / A', c: C.gold, yt: [-100, -50, 0] }
    ];
    strips.slice(0, soft ? 1 : 3).forEach((s, j) => {
      const F = U.frame(ctx, { x: 56, y: 8 + j * H, w: o.w - 68, h: H - 16 }, { xr: [0, 10000], yr: s.yr, noxlab: !soft && j < 2, xlabel: soft || j === 2 ? 'n / (r/min)' : '', ylabel: s.l, yticks: s.yt, ny: 3, axes0: true });
      ctx.save(); ctx.fillStyle = C.gold; ctx.globalAlpha = .07; ctx.fillRect(F.X(Math.min(base, 10000)), F.box.y, F.X(10000) - F.X(Math.min(base, 10000)), F.box.h); ctx.restore();
      F.clip(); U.path(ctx, F, pts[s.k], s.c, 2.6); U.vline(ctx, F, base, C.mut, [4, 4], 1.2); U.vline(ctx, F, sa.n, C.ink, [2, 3], 1.2); F.unclip();
      const v = s.k === 'M' ? Kt * cur.iq : s.k === 'P' ? Kt * cur.iq * sa.n * 2 * Math.PI / 60 / 1000 : cur.id;
      U.dot(ctx, F, sa.n, v, s.c, 5);
      if (j === 0) { U.text(ctx, soft ? $t('全力区') : '恒转矩区', F.X(base / 2), F.box.y + F.box.h - 12, C.mut, 'center', 12, 700); if (base < 9000) U.text(ctx, soft ? $t('力气变小区') : '弱磁区', F.X((base + 10000) / 2), F.box.y + 12, C.gold, 'center', 12, 700); }
    });
    U.stats(document.getElementById('r10a'), [
      { v: nb(sa.Ud).toFixed(0) + ' r/min', l: '基速' },
      { v: cur.ok ? (Kt * cur.iq).toFixed(1) + ' N·m' : '超出', l: '此转速最大转矩', cls: 'hot' },
      { v: cur.ok ? (Kt * cur.iq * sa.n * 2 * Math.PI / 60 / 1000).toFixed(1) + ' kW' : '—', l: '此转速最大功率', cls: 'ok' },
      { v: U.f(cur.id, 0) + ' A', l: '需要的 id' },
      { v: cur.iq.toFixed(0) + ' A', l: 'iq' }
    ]);
  });

  /* ---- dq plane ---- */
  const sb = U.controls(document.getElementById('c10b'), 'c10b', [
    { k: 'n', label: '转速 n', min: 0, max: 10000, step: 50, v: 4500, fmt: v => v + ' r/min' },
    { k: 'M', label: '转矩指令 M*', min: 0, max: 60, step: 1, v: 40, fmt: v => v + ' N·m' }
  ], () => pb.redraw());
  const pb = U.canvas(document.getElementById('p10b'), w => Math.max(280, Math.min(380, w * 0.95)), o => {
    const ctx = o.ctx, Ud = 300, w = wel(sb.n), Rv = w > 0 ? Ud / Math.sqrt(3) / (w * L) : 1e9;
    const xr = [-230, 60], ys = (o.w - 60) / (xr[1] - xr[0]), yr = [-10, (o.h - 40) / ys - 10];
    const box = { x: 46, y: 10, w: o.w - 60, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr, yr, axes0: true, xlabel: 'id / A', ylabel: 'iq / A', xticks: [-200, -100, 0], yticks: [0, 50, 100] });
    const circ = (cx, cy, r, col, w, fill) => { ctx.save(); ctx.beginPath(); ctx.arc(F.X(cx), F.Y(cy), Math.abs(F.X(cx + r) - F.X(cx)), 0, 7); if (fill) { ctx.fillStyle = col; ctx.globalAlpha = .1; ctx.fill(); ctx.globalAlpha = 1; } ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.restore(); };
    F.clip();
    circ(0, 0, Imax, C.mut, 2, true);
    if (Rv < 2000) circ(-psiL, 0, Rv, C.blue, 2.4, true);
    U.vline(ctx, F, 0, C.ink, [5, 4], 1.4);
    const iqs = sb.M / Kt; U.hline(ctx, F, iqs, C.red, [5, 4], 1.4);
    let pt, msg, ok = true;
    if (psiL ** 2 + iqs ** 2 <= Rv ** 2 && iqs <= Imax) { pt = [0, iqs]; msg = $t('电压圆还很大，i<sub>d</sub> = 0 就够了（MTPA）。每安培电流产生的转矩最大，铜耗最小。'); }
    else if (Rv >= iqs && (-psiL + Math.sqrt(Rv * Rv - iqs * iqs)) ** 2 + iqs * iqs <= Imax * Imax) { pt = [-psiL + Math.sqrt(Rv * Rv - iqs * iqs), iqs]; msg = $t('电压圆挡住了 i<sub>d</sub> = 0 的点：只能沿着等转矩线向左（负 i<sub>d</sub>）移，直到落进电压圆。这就是弱磁。电流幅值变大了，转矩却没变。'); }
    else { const b = best(sb.n, Ud); pt = [b.id, b.iq]; ok = false; msg = $t('这个转速下，电流圆和电压圆的重叠区域里够不到这条等转矩线：转矩指令超出了电机在此转速的能力，只能给出两圆交点处的最大转矩。'); }
    U.path(ctx, F, [[0, 0], pt], C.red, 3);
    F.unclip();
    U.dot(ctx, F, pt[0], pt[1], ok ? C.red : C.gold, 7);
    U.text(ctx, '电流极限', F.X(Imax * 0.72), F.Y(Imax * 0.72) - 6, C.mut, 'left', 12, 700);
    if (Rv < 2000) U.text(ctx, '电压极限', F.X(-psiL), F.Y(Math.min(Rv, yr[1] - 15)) + (Rv > yr[1] - 15 ? 14 : -8), C.blue, 'center', 12, 700);
    U.text(ctx, '等转矩线', box.x + box.w - 4, F.Y(iqs) - 8, C.red, 'right', 12, 700);
    document.getElementById('t10b').innerHTML = msg;
    U.stats(document.getElementById('r10b'), [
      { v: U.f(pt[0], 1) + ' A', l: 'id' },
      { v: pt[1].toFixed(1) + ' A', l: 'iq' },
      { v: Math.hypot(pt[0], pt[1]).toFixed(1) + ' A', l: $t('电流幅值', 'c10') },
      { v: (Kt * pt[1]).toFixed(1) + ' N·m', l: '实际转矩', cls: ok ? 'ok' : 'hot' },
      { v: Rv < 2000 ? Rv.toFixed(0) + ' A' : '∞', l: '电压圆半径 Umax/(ωL)' }
    ]);
  });

  /* 软核：误解只留两条；六步换相默认看"一段一段地推"；切换模式后重画包络 */
  const sec = document.getElementById('v-ch10');
  sec.querySelectorAll('.mis>div').forEach((d, i) => { if (i > 1) d.classList.add('hard'); });
  const mode = () => {
    pa.redraw();
    const on = sec.querySelector('#x-bldc button[data-k][aria-pressed="true"]');
    if (document.documentElement.dataset.mode === 'soft' && on && on.dataset.k === 'bldc') sec.querySelector('#x-bldc button[data-k="six"]').click();
  };
  mode(); document.querySelectorAll('.mode button').forEach(b => b.addEventListener('click', mode));

  U.quiz(document.getElementById('q10'), [
    { q: ['高速时为什么要注入负的 i_d？', '转得太快时，为什么要分一部分电流去顶磁铁？'], o: ['增大转矩', '抵消一部分永磁磁链，降低端电压', '减小铜耗', '让电机反转'], a: 1, why: ['端电压约为 ω·|ψ|，转速高到电源电压顶不住时，负 i_d 让 ψ_d = L_d·i_d + ψ_PM 变小，电压降下来，电机才能继续升速。', '磁铁顶回来的电压随转速升高。抵消掉它一部分磁力，电压才压得住，电机才能再快。'] },
    { q: ['转速超过基速后，电机能输出的最大转矩会怎样？', '转到顶以后还想更快，最多能拉的货会怎样？'], o: [$t('保持不变', 'c10'), '下降', '上升', $t('变为零', 'c10')], a: 1, why: ['负 i_d 占用了电流额度，留给 i_q 的变少，转矩下降；功率大致保持（恒功率区）。', '一部分力气拿去抵消磁铁了，拉货的就少了。'] },
    { q: '表贴式永磁同步电机（L_d = L_q）的电磁转矩只取决于哪个量？', o: ['i_d', 'i_q', $t('电流幅值', 'c10'), '转速'], a: 1, why: 'M = 1.5·p·[ψ_PM·i_q + (L_d − L_q)·i_d·i_q]，L_d = L_q 时第二项为零，只剩 ψ_PM·i_q。', hard: true }
  ]);
});
