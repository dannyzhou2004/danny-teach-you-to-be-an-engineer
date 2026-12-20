/* ch8: rotating MMF from three windings, Clarke/Park */
App.def('ch8', root => {
  M3D.mount(document.getElementById('m3-ch8'), 'rf');
  const C = U.C, d2r = Math.PI / 180;
  const PC = () => [getComputedStyle(document.documentElement).colorScheme === 'dark' ? '#c98a4b' : '#8b5a2b', C.ink, '#8a8a8a'];
  let mode = 'sym', rev = false, dec = false, th = 0;
  U.chips(document.getElementById('k8a'), [{ k: 'sym', label: 'Dreiphasig symmetrisch' }, { k: 'unb', label: 'Dreiphasig unsymmetrisch' }, { k: 'one', label: 'Einphasig' }], k => { mode = k; }, 'sym');
  const sa = U.controls(document.getElementById('c8a'), 'c8a', [
    { k: 'sp', label: 'Wiedergabegeschwindigkeit', min: 0, max: 1, step: 0.05, v: 0.3, fmt: v => v === 0 ? 'Pause' : v.toFixed(2) },
    { k: 'ab', label: 'Stromamplitude von L2 (bei Unsymmetrie)', min: 0, max: 1, step: 0.05, v: 0.5, fmt: v => (v * 100).toFixed(0) + ' %' }
  ], () => { });
  U.check(document.getElementById('c8k1'), 'Phasenfolge umkehren (L2 und L3 tauschen)', false, v => rev = v);
  U.check(document.getElementById('c8k2'), 'Bei Einphasenbetrieb die Zerlegung in zwei gegenläufig rotierende Komponenten anzeigen', false, v => dec = v);
  const cur = t => {
    const s = rev ? -1 : 1;
    const A = [1, mode === 'one' ? 0 : mode === 'unb' ? sa.ab : 1, mode === 'one' ? 0 : 1];
    return [A[0] * Math.cos(t), A[1] * Math.cos(t - s * 120 * d2r), A[2] * Math.cos(t + s * 120 * d2r)];
  };
  const res = t => { const i = cur(t); let x = 0, y = 0; for (let k = 0; k < 3; k++) { x += i[k] * Math.cos(k * 120 * d2r); y += i[k] * Math.sin(k * 120 * d2r); } return [x, y]; };
  const arrow = (ctx, x0, y0, x1, y1, col, w, dash) => {
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
    if (Math.hypot(x1 - x0, y1 - y0) > 6) { const a = Math.atan2(y1 - y0, x1 - x0); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - 11 * Math.cos(a - .4), y1 - 11 * Math.sin(a - .4)); ctx.lineTo(x1 - 11 * Math.cos(a + .4), y1 - 11 * Math.sin(a + .4)); ctx.fill(); }
    ctx.restore();
  };
  const pa = U.canvas(document.getElementById('p8a'), w => Math.max(280, Math.min(360, w * 0.85)), o => {
    const ctx = o.ctx, cx = o.w / 2, cy = o.h / 2, R = Math.min(o.w, o.h) / 2 - 16, s = (R - 30) / 1.6, pc = PC();
    ctx.save(); ctx.strokeStyle = C.line; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, cy, R - 5, 0, 7); ctx.stroke(); ctx.restore();
    for (let k = 0; k < 3; k++) {
      const a = k * 120 * d2r; ctx.save(); ctx.strokeStyle = pc[k]; ctx.globalAlpha = .45; ctx.lineWidth = 1; ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.moveTo(cx - (R - 12) * Math.cos(a), cy + (R - 12) * Math.sin(a)); ctx.lineTo(cx + (R - 12) * Math.cos(a), cy - (R - 12) * Math.sin(a)); ctx.stroke(); ctx.restore();
      U.text(ctx, 'L' + (k + 1) + '-Achse', cx + (R - 26) * Math.cos(a) + (k ? 0 : -12), cy - (R - 26) * Math.sin(a) - 10, pc[k], 'center', 12, 700);
    }
    const tr = []; for (let t = 0; t <= 2 * Math.PI + 0.01; t += 0.04) { const r = res(t); tr.push([cx + r[0] * s, cy - r[1] * s]); }
    ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = .3; ctx.lineWidth = 3; ctx.beginPath(); tr.forEach((p, j) => j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore();
    const i = cur(th);
    for (let k = 0; k < 3; k++) { const a = k * 120 * d2r; arrow(ctx, cx, cy, cx + i[k] * s * Math.cos(a), cy - i[k] * s * Math.sin(a), pc[k], 3); }
    const r = res(th);
    arrow(ctx, cx, cy, cx + r[0] * s, cy - r[1] * s, C.red, 4);
    if (mode === 'one' && dec) {
      const h = 0.5; arrow(ctx, cx, cy, cx + h * s * Math.cos(th), cy - h * s * Math.sin(th), C.blue, 2.5, [5, 3]); arrow(ctx, cx, cy, cx + h * s * Math.cos(-th), cy - h * s * Math.sin(-th), C.gold, 2.5, [5, 3]);
    }
  });
  const pb = U.canvas(document.getElementById('p8b'), w => Math.max(280, Math.min(360, w * 0.85)), o => {
    const ctx = o.ctx, pc = PC(), box = { x: 44, y: 14, w: o.w - 56, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 360], yr: [-1.2, 1.2], axes0: true, xticks: [0, 90, 180, 270, 360], yticks: [-1, 0, 1], xlabel: 'ωt / °', ylabel: 'i / Î' });
    F.clip();
    for (let k = 0; k < 3; k++) { const p = []; for (let t = 0; t <= 360; t += 2) p.push([t, cur(t * d2r)[k]]); U.path(ctx, F, p, pc[k], 2.2); }
    const tn = ((th / d2r) % 360 + 360) % 360; U.vline(ctx, F, tn, C.red, [3, 3], 1.4);
    F.unclip();
    const i = cur(th); for (let k = 0; k < 3; k++) U.dot(ctx, F, tn, i[k], pc[k], 5);
  });
  let tk = 0;
  function info() {
    let mn = 9, mx = 0; for (let t = 0; t < 2 * Math.PI; t += 0.02) { const r = Math.hypot(...res(t)); mn = Math.min(mn, r); mx = Math.max(mx, r); }
    const r = res(th);
    U.stats(document.getElementById('r8a'), [
      { v: Math.hypot(r[0], r[1]).toFixed(2), l: 'Resultierende Amplitude / Einphasenamplitude (momentan)' },
      { v: mn.toFixed(2) + ' – ' + mx.toFixed(2), l: 'Minimum – Maximum in einer Periode' },
      { v: mx - mn < 0.02 ? 'Kreis' : mn < 0.02 ? 'Gerade (Wechselfeld)' : 'Ellipse', l: 'Form der Bahn', cls: mx - mn < 0.02 ? 'ok' : 'hot' },
      { v: mode === 'one' ? 'steht' : rev ? 'im Uhrzeigersinn' : 'gegen den Uhrzeigersinn', l: 'Drehrichtung' }
    ]);
  }

  /* ---- Clarke / Park ---- */
  const sb = U.controls(document.getElementById('c8b'), 'c8b', [
    { k: 'r', label: 'dq-Drehzahl / Drehzahl des Stromvektors', min: 0, max: 1.5, step: 0.05, v: 1, fmt: v => v.toFixed(2) },
    { k: 'g', label: 'Stromwinkel γ (relativ zur d-Achse)', min: -180, max: 180, step: 5, v: 60, fmt: v => v + '°' }
  ], () => { });
  const I = 10;
  const ang = t => ({ s: t + sb.g * d2r, d: sb.r * t });
  const pc2 = U.canvas(document.getElementById('p8c'), w => Math.max(260, Math.min(340, w * 0.8)), o => {
    const ctx = o.ctx, cx = o.w / 2, cy = o.h / 2, s = (Math.min(o.w, o.h) / 2 - 30) / 12;
    ctx.save(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx - 12 * s, cy); ctx.lineTo(cx + 12 * s, cy); ctx.moveTo(cx, cy - 12 * s); ctx.lineTo(cx, cy + 12 * s); ctx.stroke(); ctx.restore();
    U.text(ctx, 'α', cx + 12 * s + 6, cy, C.mut, 'left', 14, 700); U.text(ctx, 'β', cx, cy - 12 * s - 8, C.mut, 'center', 14, 700);
    const a = ang(th);
    const dx = Math.cos(a.d), dy = Math.sin(a.d);
    ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = C.blue; ctx.beginPath(); ctx.moveTo(cx - 11 * s * dx, cy + 11 * s * dy); ctx.lineTo(cx + 11 * s * dx, cy - 11 * s * dy); ctx.stroke();
    ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(cx + 11 * s * dy, cy + 11 * s * dx); ctx.lineTo(cx - 11 * s * dy, cy - 11 * s * dx); ctx.stroke(); ctx.restore();
    U.text(ctx, 'd', cx + 11.6 * s * dx, cy - 11.6 * s * dy, C.blue, 'center', 15, 800); U.text(ctx, 'q', cx - 11.6 * s * dy, cy - 11.6 * s * dx, C.gold, 'center', 15, 800);
    const ix = I * Math.cos(a.s), iy = I * Math.sin(a.s);
    const id = I * Math.cos(a.s - a.d), iq = I * Math.sin(a.s - a.d);
    ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = C.mut; ctx.beginPath();
    ctx.moveTo(cx + ix * s, cy - iy * s); ctx.lineTo(cx + id * dx * s, cy - id * dy * s);
    ctx.moveTo(cx + ix * s, cy - iy * s); ctx.lineTo(cx - iq * dy * s, cy - iq * dx * s); ctx.stroke(); ctx.restore();
    arrow(ctx, cx, cy, cx + ix * s, cy - iy * s, C.red, 3.5);
    U.text(ctx, 'i', cx + ix * s * 1.08, cy - iy * s * 1.08, C.red, 'center', 15, 800);
  });
  const pd = U.canvas(document.getElementById('p8d'), w => Math.max(260, Math.min(340, w * 0.8)), o => {
    const ctx = o.ctx, box = { x: 44, y: 14, w: o.w - 56, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 720], yr: [-12, 12], axes0: true, xticks: [0, 180, 360, 540, 720], xlabel: 'ωt / °', ylabel: 'i / A' });
    const pa_ = [], pb_ = [], pdd = [], pq = [];
    for (let t = 0; t <= 720; t += 3) { const a = ang(t * d2r); pa_.push([t, I * Math.cos(a.s)]); pb_.push([t, I * Math.sin(a.s)]); pdd.push([t, I * Math.cos(a.s - a.d)]); pq.push([t, I * Math.sin(a.s - a.d)]); }
    F.clip(); U.path(ctx, F, pa_, C.mut, 1.3); U.path(ctx, F, pb_, C.mut, 1.3, [4, 3]); U.path(ctx, F, pdd, C.blue, 2.8); U.path(ctx, F, pq, C.gold, 2.8);
    U.vline(ctx, F, ((th / d2r) % 720 + 720) % 720, C.red, [3, 3], 1.2); F.unclip();
    U.text(ctx, 'id', box.x + box.w - 4, F.Y(pdd[pdd.length - 1][1]) - 10, C.blue, 'right', 13, 800);
    U.text(ctx, 'iq', box.x + box.w - 4, F.Y(pq[pq.length - 1][1]) - 10, C.gold, 'right', 13, 800);
  });
  function info2() {
    const a = ang(th);
    U.stats(document.getElementById('r8b'), [
      { v: U.f(I * Math.cos(a.s), 2) + ' A', l: 'iα (dünn durchgezogen)' },
      { v: U.f(I * Math.sin(a.s), 2) + ' A', l: 'iβ (dünn gestrichelt)' },
      { v: U.f(I * Math.cos(a.s - a.d), 2) + ' A', l: 'id', cls: 'ok' },
      { v: U.f(I * Math.sin(a.s - a.d), 2) + ' A', l: 'iq' },
      { v: Math.abs(sb.r - 1) < 1e-6 ? 'Ja' : 'Nein', l: 'Sind d und q konstant?', cls: Math.abs(sb.r - 1) < 1e-6 ? 'ok' : 'hot' }
    ]);
  }
  App.anim('ch8', dt => {
    if (!App.reduced) th += dt * sa.sp * 2 * Math.PI * 0.5;
    pa.redraw(); pb.redraw(); pc2.redraw(); pd.redraw();
    if (++tk % 8 === 0) { info(); info2(); }
  });
  info(); info2();

  U.quiz(document.getElementById('q8'), [
    { q: 'Ein dreiphasig symmetrisches Wicklungssystem wird mit dreiphasig symmetrischen Strömen gespeist. Wie ist das resultierende magnetische Feld?', o: ['Es pulsiert entlang einer festen Richtung', 'Konstante Amplitude, gleichförmige Drehung', 'Amplitude und Drehzahl ändern sich mit der Zeit', 'Es ist null'], a: 1, why: 'Die gleichsinnig drehenden Anteile der drei pulsierenden Durchflutungen addieren sich phasengleich auf das 1.5-Fache, die gegenläufigen Anteile heben sich auf. So entsteht ein Drehfeld mit konstanter Amplitude.' },
    { q: 'Ein vierpoliger Motor liegt an 50 Hz. Wie groß ist die synchrone Drehzahl?', o: ['750 r/min', '1500 r/min', '3000 r/min', '1440 r/min'], a: 1, why: 'Vier Pole heißt p = 2, also n_s = 60 × 50 / 2 = 1500 r/min. 1440 r/min ist die typische tatsächliche Drehzahl einer Asynchronmaschine unter Last.' },
    { q: 'Was werden i_d und i_q, wenn dreiphasig symmetrische Sinusströme per Park-Transformation ins synchron rotierende Koordinatensystem umgerechnet werden?', o: ['Weiterhin Sinusgrößen', 'Gleichgrößen (Konstanten)', 'Sinusgrößen mit doppelter Frequenz', 'Null'], a: 1, why: 'Koordinatensystem und Stromvektor rotieren synchron, ihre relative Lage bleibt unverändert – die Projektionen sind Konstanten. Genau deshalb kann die feldorientierte Regelung mit PI-Reglern arbeiten.' }
  ]);
});
