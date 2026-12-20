/* ch1: device table, MOSFET vs IGBT conduction, thyristor phase control, switching losses */
App.def('ch1', root => {
  M3D.mount(document.getElementById('m3-ch1'), 'dev');
  const C = U.C, SC = U.SC;

  document.getElementById('t1').innerHTML = '<thead><tr><th>Bauteil</th><th>Einschalten</th><th>Ausschalten</th><th>Typische Spannungsklasse</th><th>Typische Schaltfrequenz</th><th>Häufige Anwendungen</th></tr></thead><tbody>' + [
    ['Diode', 'Nicht steuerbar: leitet, sobald die Vorwärtsspannung anliegt', 'Nicht steuerbar: sperrt, sobald der Strom durch null geht', 'bis einige kV', 'je nach Schaltung', 'Gleichrichtung, Freilauf'],
    ['Thyristor', 'Gate-Impuls (danach verriegelt er sich selbst)', '<b>Nicht</b> über das Gate abschaltbar, wartet auf die Strom-Nullstelle', 'bis über 8 kV', 'Netzfrequenz 50 Hz', 'Hochleistungsgleichrichtung, HGÜ, Sanftanlasser'],
    ['MOSFET', 'Gate-Spannung', 'Gate-Spannung', 'Si meist ≤ 900 V; SiC bis über 1.7 kV', 'einige zehn kHz bis MHz', 'Schaltnetzteile, Niederspannungs-Motorantriebe, E-Autos (SiC)'],
    ['IGBT', 'Gate-Spannung', 'Gate-Spannung', '600 V bis 6.5 kV', 'einige kHz bis einige zehn kHz', 'Industrieumrichter, Bahnantriebe, E-Autos']
  ].map(r => `<tr>${r.map((c, j) => j ? `<td>${c}</td>` : `<td><b>${c}</b></td>`).join('')}</tr>`).join('') + '</tbody>';
  document.getElementById('t1').classList.add('stack');

  /* ---- (a) conduction ---- */
  const sa = U.controls(document.getElementById('c1a'), 'c1a', [
    { k: 'I', label: 'Strom I', min: 0, max: 80, step: 1, v: 20, fmt: v => v + ' A' },
    { k: 'T', label: 'Sperrschichttemperatur T<sub>j</sub>', min: 25, max: 150, step: 5, v: 25, fmt: v => v + ' °C' }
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
      { v: uM(I, T).toFixed(2) + ' V', l: 'MOSFET-Spannungsabfall' },
      { v: uI(I, T).toFixed(2) + ' V', l: 'IGBT-Spannungsabfall' },
      { v: PM.toFixed(1) + ' W', l: 'MOSFET-Durchlassverluste', cls: PM < PI ? 'ok' : 'hot' },
      { v: PI.toFixed(1) + ' W', l: 'IGBT-Durchlassverluste', cls: PI < PM ? 'ok' : 'hot' },
      { v: Ix.toFixed(1) + ' A', l: 'Schnittpunktstrom (bei dieser Sperrschichttemperatur)' }
    ]);
  });

  /* ---- (b) thyristor ---- */
  const sb = U.controls(document.getElementById('c1b'), 'c1b', [
    { k: 'a', label: 'Steuerwinkel α', min: 0, max: 180, step: 1, v: 60, fmt: v => v + '°' }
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
      { v: avg.toFixed(1) + ' V', l: 'Mittelwert der Lastspannung', cls: 'ok' },
      { v: rms.toFixed(1) + ' V', l: 'Effektivwert der Lastspannung' },
      { v: (rms * rms / 50).toFixed(0) + ' W', l: 'Leistung am 50-Ω-Widerstand' },
      { v: ((180 - a) / 360 * 20).toFixed(2) + ' ms', l: 'Leitdauer pro Periode' }
    ]);
  });

  /* ---- (c) switching loss ---- */
  const sc = U.controls(document.getElementById('c1c'), 'c1c', [
    { k: 'ts', label: 'Schaltzeit t<sub>s</sub>', min: 20e-9, max: 1e-6, log: true, v: 100e-9, fmt: v => U.eng(v, 's') },
    { k: 'fs', label: 'Schaltfrequenz f<sub>s</sub>', min: 1e3, max: 100e3, log: true, v: 10e3, fmt: v => U.eng(v, 'Hz') },
    { k: 'I', label: 'Laststrom', min: 5, max: 50, step: 1, v: 20, fmt: v => v + ' A' }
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
    U.text(ctx, 'Einschalten', F.X(t), box.y + 10, C.mut, 'center', 13, 600); U.text(ctx, 'Ausschalten', F.X(5 * t), box.y + 10, C.mut, 'center', 13, 600);
  });
  const pd = U.canvas(document.getElementById('p1d'), w => Math.max(220, Math.min(280, w * 0.6)), o => {
    const ctx = o.ctx, Ls = loss();
    const E2 = Ls.Eon + Ls.Eoff, ymax = U.nice(Math.max(Ls.Pc + E2 * 100e3, 20) * 1.05);
    const box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [1e3, 100e3], yr: [0, ymax], xlog: true, xlabel: 'f_s / Hz'.replace('_s', 's'), ylabel: 'P / W', fx: v => U.eng(v, '') });
    const ps = [], pt = [];
    for (let e = 3; e <= 5.001; e += 0.02) { const f = Math.pow(10, e); ps.push([f, E2 * f]); pt.push([f, E2 * f + Ls.Pc]); }
    F.clip(); U.hline(ctx, F, Ls.Pc, C.blue, [6, 4], 2.2); U.path(ctx, F, ps, C.red, 2.2, [6, 4]); U.path(ctx, F, pt, C.ink, 2.8); F.unclip();
    U.dot(ctx, F, sc.fs, E2 * sc.fs + Ls.Pc, C.ink, 6);
    U.text(ctx, 'Durchlassverluste', box.x + 6, F.Y(Ls.Pc) - 10, C.blue, 'left', 13, 700);
    U.text(ctx, 'Gesamtverluste', box.x + box.w - 6, F.Y(E2 * 100e3 + Ls.Pc) + 14, C.ink, 'right', 13, 700);
    const Pt = Ls.Psw + Ls.Pc;
    U.stats(document.getElementById('r1c'), [
      { v: U.eng(Ls.Eon, 'J'), l: 'Einschaltenergie E_on'.replace('E_on', 'Eon') },
      { v: U.eng(Ls.Eoff, 'J'), l: 'Ausschaltenergie E_off'.replace('E_off', 'Eoff') },
      { v: Ls.Psw.toFixed(1) + ' W', l: 'Schaltverluste', cls: 'hot' },
      { v: Ls.Pc.toFixed(1) + ' W', l: 'Durchlassverluste (D = 0.5)', cls: 'ok' },
      { v: (Ls.Psw / Pt * 100).toFixed(0) + ' %', l: 'Anteil der Schaltverluste' }
    ]);
  });

  U.quiz(document.getElementById('q1'), [
    { q: 'Welches Bauteil lässt sich mit einem Gate-Signal einschalten, aber nicht mit einem Gate-Signal ausschalten?', o: ['Diode', 'Thyristor', 'MOSFET', 'IGBT'], a: 1, why: 'Ein Thyristor verriegelt sich nach einem Gate-Impuls selbst und schaltet erst ab, wenn der Hauptstrom durch null geht (oder eine Gegenspannung anliegt). Genau daher kommt in Kapitel 2 die „Netzkommutierung“: Das Abschalten übernimmt die natürliche Kommutierung durch die Netzspannung.' },
    { q: 'Bei 50 A: Wer hat die geringeren Durchlassverluste – ein MOSFET mit 40 mΩ oder ein IGBT mit U_CE0 = 0.8 V und r = 12 mΩ?', o: ['MOSFET', 'IGBT', 'gleich groß', 'Die Angaben reichen nicht aus'], a: 1, why: 'MOSFET: 0.04 × 50 = 2.0 V, Verlust 100 W; IGBT: 0.8 + 0.012 × 50 = 1.4 V, Verlust 70 W. Je höher der Strom, desto stärker gerät der „widerstandsartige“ MOSFET ins Hintertreffen.' },
    { q: 'Alle anderen Bedingungen bleiben gleich, nur die Schaltfrequenz verdoppelt sich. Was verdoppelt sich ebenfalls?', o: ['Durchlassverluste', 'Schaltverluste', 'Beide verdoppeln sich', 'Nichts davon ändert sich'], a: 1, why: 'Die Energie pro Schaltvorgang bleibt gleich, die Anzahl verdoppelt sich – also verdoppeln sich die Schaltverluste P_sw = (E_on + E_off)·f_s. Die Durchlassverluste hängen nur von Strom und Tastgrad ab.' }
  ]);
});
