/* 频率特性图（幅频特性）：横轴频率按 10 倍一格（对数刻度），纵轴是放大倍数的大小。
   series：[{ d: [{f, m}], col, w, label }]；opts：{ f0, f1, ymax, mark: 当前频率, show: 0..1 只画出前一部分, cut: 标出 f_L / f_H, title, ylab, db } */
(function () {
  const fmtF = f => f >= 1e6 ? (f / 1e6).toPrecision(f >= 1e7 ? 2 : 2).replace(/\.0$/, '') + ' MHz' : f >= 1e3 ? +(f / 1e3).toPrecision(3) + ' kHz' : +f.toPrecision(3) + ' Hz';
  function cuts(d) {
    let mx = 0, im = 0; d.forEach((p, i) => { if (p.m > mx) { mx = p.m; im = i; } });
    const lv = mx / Math.SQRT2, cross = (i, j) => { const a = d[i], b = d[j], la = Math.log10(a.f), lb = Math.log10(b.f), t = (lv - a.m) / (b.m - a.m); return Math.pow(10, la + (lb - la) * t); };
    let fL = null, fH = null;
    for (let i = im; i > 0; i--) if (d[i - 1].m < lv && d[i].m >= lv) { fL = cross(i - 1, i); break; }
    for (let i = im; i < d.length - 1; i++) if (d[i + 1].m < lv && d[i].m >= lv) { fH = cross(i, i + 1); break; }
    return { mx, lv, fL, fH };
  }
  function draw(c, g, series, o) {
    const { X0, Y0, PW, PH, mut, soft } = g, f0 = o.f0 || 1, f1 = o.f1 || 1e7, L0 = Math.log10(f0), L1 = Math.log10(f1);
    const db = !!o.db, V = m => db ? 20 * Math.log10(Math.max(m, 1e-9)) : m;
    const X = f => X0 + (Math.log10(f) - L0) / (L1 - L0) * PW, ym = o.ymax || (db ? Math.ceil(V(Math.max(...series.map(s => Math.max(...s.d.map(p => p.m))))) / 20) * 20 + 10 : Math.max(...series[0].d.map(p => p.m)) * 1.18) || 1, y0 = db ? (o.ymin != null ? o.ymin : -20) : 0;
    const Y = m => Y0 - Math.max(-0.02, Math.min(1.05, (V(m) - y0) / (ym - y0))) * (PH - 10);
    c.font = '800 34px sans-serif'; c.fillStyle = g.ink; c.textAlign = 'left';
    c.fillText(o.title || (soft ? 'Wie stark das Wackeln verstärkt wird – je nach Wackelgeschwindigkeit (Frequenz)' : 'Betragsgang: |A_u| über der Frequenz f'), X0, 34);
    c.font = '600 22px sans-serif'; c.fillStyle = mut; c.strokeStyle = 'rgba(120,110,100,.25)'; c.lineWidth = 2;
    for (let L = Math.ceil(L0); L <= L1; L++) { const x = X(Math.pow(10, L)); c.beginPath(); c.moveTo(x, 44); c.lineTo(x, Y0); c.stroke(); c.textAlign = 'center'; c.fillText(fmtF(Math.pow(10, L)), x, Y0 + 26); }
    c.textAlign = 'left'; c.fillText(soft ? 'Wackelgeschwindigkeit (Frequenz), je Raster ×10 →' : 'f (logarithmische Skala: ×10 pro Rasterfeld) →', X0 + PW - 360, Y0 + 54);
    if (db) { for (let v = Math.ceil(y0 / 20) * 20; v < ym; v += 20) { const m = Math.pow(10, v / 20); c.fillText(v + ' dB', X0 - 100, Y(m) + 8); c.beginPath(); c.moveTo(X0, Y(m)); c.lineTo(X0 + PW, Y(m)); c.stroke(); c.fillText('×' + (m >= 1e3 ? (m >= 1e4 ? m / 1e4 + '0k' : m) : +m.toPrecision(2)), X0 + 8, Y(m) - 6); } }
    else { const step = [0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(s => ym / s <= 6) || 1000; for (let i = 1; i * step < ym; i++) { const v = i * step; c.fillText(String(+v.toFixed(2)), X0 - 70, Y(v) + 8); c.beginPath(); c.moveTo(X0, Y(v)); c.lineTo(X0 + PW, Y(v)); c.stroke(); } }
    c.fillText(o.ylab || (soft ? 'Faktor' : db ? '20lg|A|' : '|A_u|'), 14, 64);
    const show = o.show == null ? 1 : o.show;
    series.forEach((s, k) => {
      const n = Math.max(2, Math.round(s.d.length * show));
      c.strokeStyle = s.col || '#1d1b19'; c.lineWidth = s.w || 6; c.setLineDash(s.dash || []); c.beginPath();
      s.d.slice(0, n).forEach((p, i) => { const x = X(p.f), y = Y(p.m); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.setLineDash([]);
      if (s.label) { const p = s.d[Math.min(n - 1, s.labAt != null ? s.labAt : Math.floor(s.d.length * 0.45))]; c.font = '700 24px sans-serif'; c.fillStyle = s.col; c.fillText(s.label, X(p.f) + 8, Y(p.m) - 14); }
    });
    let cu = null;
    if (o.cut && show >= 0.999) {
      cu = cuts(series[o.cutIdx || 0].d); c.strokeStyle = '#c2410c'; c.lineWidth = 3; c.setLineDash([10, 8]);
      c.beginPath(); c.moveTo(X0, Y(cu.lv)); c.lineTo(X0 + PW, Y(cu.lv)); c.stroke();
      c.font = '700 22px sans-serif'; c.fillStyle = '#c2410c'; c.fillText(soft ? '0,7-mal das Maximum' : '0.707·|A_um| (−3 dB)', X0 + 10, Y(cu.lv) - 10);
      [['fL', cu.fL, soft ? 'untere Grenzfrequenz' : 'f_L'], ['fH', cu.fH, soft ? 'obere Grenzfrequenz' : 'f_H']].forEach(([k, f, t]) => { if (!f) return; c.beginPath(); c.moveTo(X(f), Y(cu.lv)); c.lineTo(X(f), Y0); c.stroke(); c.fillText(t + ' ≈ ' + fmtF(f), X(f) + (k === 'fL' ? 8 : -200), Y0 - 16); });
      c.setLineDash([]);
      if (cu.fL && cu.fH) { c.fillStyle = 'rgba(31,95,224,.07)'; c.fillRect(X(cu.fL), 44, X(cu.fH) - X(cu.fL), Y0 - 44); c.fillStyle = '#1f5fe0'; c.textAlign = 'center'; c.fillText(soft ? 'Bereich gleicher Verstärkung' : 'Durchlassband BW', (X(cu.fL) + X(cu.fH)) / 2, 74); c.textAlign = 'left'; }
    }
    if (o.mark) {
      const s0 = series[0].d, f = o.mark, i = s0.findIndex(p => p.f >= f), p = s0[Math.max(0, i)], m = o.markM != null ? o.markM : (p ? p.m : 0);
      c.fillStyle = '#d97706'; c.beginPath(); c.arc(X(f), Y(m), 13, 0, 7); c.fill();
      c.font = '700 24px sans-serif'; c.fillText(fmtF(f), Math.min(X(f) + 16, X0 + PW - 120), Y(m) - 18);
    }
    return cu;
  }
  window.Bode = { draw, cuts, fmtF, logs: (f0, f1, n) => Array.from({ length: n }, (_, i) => Math.pow(10, Math.log10(f0) + (Math.log10(f1) - Math.log10(f0)) * i / (n - 1))) };
})();
