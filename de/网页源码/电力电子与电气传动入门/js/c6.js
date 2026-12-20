/* ch6: separately excited DC machine — three speed control methods, operating range */
App.def('ch6', root => {
  M3D.mount(document.getElementById('m3-ch6'), 'dc');
  const C = U.C, RA = 1, k0 = 1.4, UN = 220, IN = 15;
  const rpm = w => w * 60 / (2 * Math.PI);
  const set = U.chips(document.getElementById('k6a'), [{ k: 'n', label: 'Nennbetrieb' }, { k: 'u', label: 'Spannungsstellung 110 V' }, { k: 'r', label: 'Vorwiderstand 3 Ω' }, { k: 'f', label: 'Feldschwächung 70 %' }], k => {
    const P = { n: { U: 220, Rv: 0, phi: 1 }, u: { U: 110, Rv: 0, phi: 1 }, r: { U: 220, Rv: 3, phi: 1 }, f: { U: 220, Rv: 0, phi: 0.7 } };
    sa.set(Object.assign({ ML: 21 }, P[k]));
  }, 'n');
  const sa = U.controls(document.getElementById('c6a'), 'c6a', [
    { k: 'U', label: 'Ankerspannung U<sub>A</sub>', min: 0, max: 220, step: 1, v: 220, fmt: v => v + ' V' },
    { k: 'Rv', label: 'Vorwiderstand R<sub>V</sub>', min: 0, max: 10, step: 0.1, v: 0, fmt: v => v.toFixed(1) + ' Ω' },
    { k: 'phi', label: 'Magnetischer Fluss Φ/Φ<sub>N</sub>', min: 0.4, max: 1, step: 0.01, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' },
    { k: 'ML', label: 'Lastmoment M<sub>L</sub>', min: 0, max: 30, step: 0.5, v: 21, fmt: v => v + ' N·m' }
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
      { v: rpm(sa.U / k).toFixed(0), l: 'Ideale Leerlaufdrehzahl n0 / (r/min)' },
      { v: run ? rpm(w).toFixed(0) : 'läuft nicht', l: 'Drehzahl am Arbeitspunkt n / (r/min)', cls: run ? 'ok' : 'hot' },
      { v: I.toFixed(1) + ' A', l: 'Ankerstrom IA', cls: I > IN * 1.01 ? 'hot' : '' },
      { v: (Pin / 1000).toFixed(2) + ' kW', l: 'Eingangsleistung UA·IA' },
      { v: run && Pin > 0 ? (Pm / Pin * 100).toFixed(0) + ' %' : '—', l: 'Wirkungsgrad (nur Ankerkreis)', cls: run && Pm / Pin < 0.7 ? 'hot' : '' }
    ]);
    const rows = Pin > 0 ? [['Mechanische Ausgangsleistung', Pm / Pin, 'var(--blue)'], ['Erwärmung des Ankerwiderstands R<sub>A</sub>', Pa / Pin, 'var(--red)'], ['Erwärmung des Vorwiderstands R<sub>V</sub>', Pv / Pin, 'var(--gold)']] : [];
    document.getElementById('b6a').innerHTML = rows.map(r => `<div style="display:grid;grid-template-columns:9.5em minmax(0,1fr) 3.5em;gap:8px;align-items:center;margin:8px 0"><span>${r[0]}</span><div style="background:var(--panel);height:22px"><div style="width:${Math.min(100, r[1] * 100).toFixed(1)}%;height:100%;background:${r[2]}"></div></div><b style="text-align:right">${(r[1] * 100).toFixed(0)}%</b></div>`).join('');
    let t;
    if (!run) t = 'Spannung zu niedrig oder Widerstand zu groß: Bei diesem Lastmoment kommt der Motor nicht einmal in Gang (er blockiert), die gesamte aufgenommene elektrische Energie wird im Widerstand zu Wärme.';
    else if (I > IN * 1.01) t = `Nach der Feldschwächung brauchst du für ${sa.ML} N·m Drehmoment ${I.toFixed(1)} A – mehr als die 15 A Nennstrom: Dauerbetrieb würde den Motor überhitzen. Im Feldschwächbereich muss das Lastmoment zugleich sinken; das ist die Bedeutung von „konstanter Leistung“.`;
    else if (sa.Rv > 0.05) t = `Der Vorwiderstand macht die Kennlinie weicher und senkt die Drehzahl auf ${rpm(w).toFixed(0)} r/min, aber R<sub>V</sub> verbraucht ${(Pv / Pin * 100).toFixed(0)} % der Eingangsleistung. Je niedriger die Drehzahl, desto größer die Verschwendung.`;
    else if (sa.U < 219) t = `Die Spannungsstellung verschiebt die Kennlinie, ohne ihre Steigung zu ändern: Der Drehzahlabfall unter Last ist derselbe wie im Nennbetrieb, auch der Strom bleibt gleich (${I.toFixed(1)} A), und der Wirkungsgrad wird im Wesentlichen nur vom Ankerwiderstand bestimmt. Das ist die idealste Drehzahlstellungsart – die Leistungselektronik hat sie günstig gemacht.`;
    else t = 'Nennpunkt: Die graue gestrichelte Linie ist die natürliche Kennlinie. Ziehe an den drei Parametern oder wähle oben eine Voreinstellung.';
    document.getElementById('t6a').innerHTML = t;
  }
  draw();

  /* ---- operating range ---- */
  const wb = (UN - RA * IN) / k0;
  const sb = U.controls(document.getElementById('c6b'), 'c6b', [
    { k: 'n', label: 'Drehzahl n', min: 0, max: 3500, step: 10, v: 2000, fmt: v => v + ' r/min' }
  ], () => pb.redraw());
  const at = n => {
    const w = n * 2 * Math.PI / 60;
    if (w <= wb) { const U = k0 * w + RA * IN; return { phi: 1, U, M: k0 * IN, P: k0 * IN * w }; }
    const kp = (UN - RA * IN) / w; return { phi: kp / k0, U: UN, M: kp * IN, P: kp * IN * w };
  };
  const MN = k0 * IN, PN = MN * wb;
  const pb = U.canvas(document.getElementById('p6b'), w => Math.max(240, Math.min(300, w * 0.32)), o => {
    const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 };
    const F = U.frame(ctx, box, { xr: [0, 3500], yr: [0, 1.25], xlabel: 'n / (r/min)', ylabel: 'Normierter Wert', yticks: [0, 0.25, 0.5, 0.75, 1] });
    const s = { M: [], P: [], phi: [], U: [] };
    for (let n = 0; n <= 3500; n += 20) { const a = at(n); s.M.push([n, a.M / MN]); s.P.push([n, a.P / PN]); s.phi.push([n, a.phi]); s.U.push([n, a.U / UN]); }
    const nb = rpm(wb);
    ctx.save(); ctx.fillStyle = C.blue; ctx.globalAlpha = .07; ctx.fillRect(F.X(0), box.y, F.X(nb) - F.X(0), box.h); ctx.fillStyle = C.gold; ctx.fillRect(F.X(nb), box.y, F.X(3500) - F.X(nb), box.h); ctx.restore();
    F.clip(); U.path(ctx, F, s.U, C.gold, 2, [6, 4]); U.path(ctx, F, s.phi, C.mut, 2, [2, 4]); U.path(ctx, F, s.P, C.blue, 2.6); U.path(ctx, F, s.M, C.red, 2.8); U.vline(ctx, F, sb.n, C.ink, [3, 3], 1.2); F.unclip();
    U.text(ctx, 'Spannungsstellbereich (konstantes Drehmoment)', F.X(nb / 2), box.y + box.h - 12, C.blue, 'center', 13, 700);
    U.text(ctx, 'Feldschwächbereich (konstante Leistung)', F.X((nb + 3500) / 2), box.y + box.h - 12, C.gold, 'center', 13, 700);
    U.text(ctx, 'M_max'.replace('_', ''), F.X(3400), F.Y(at(3400).M / MN) - 10, C.red, 'right', 12, 700);
    U.text(ctx, 'P_max'.replace('_', ''), F.X(3400), F.Y(1) - 10, C.blue, 'right', 12, 700);
    U.text(ctx, 'UA', F.X(nb * 0.6), F.Y(at(nb * 0.6).U / UN) - 10, C.gold, 'center', 12, 700);
    U.text(ctx, 'Φ', F.X(3000), F.Y(at(3000).phi) + 14, C.mut, 'center', 12, 700);
    const a = at(sb.n);
    U.stats(document.getElementById('r6b'), [
      { v: rpm(wb).toFixed(0) + ' r/min', l: 'Eckdrehzahl (Nennspannung, Nennfluss, Nennstrom)' },
      { v: a.U.toFixed(0) + ' V', l: 'Ankerspannung UA' },
      { v: (a.phi * 100).toFixed(0) + ' %', l: 'Magnetischer Fluss Φ/ΦN' },
      { v: a.M.toFixed(1) + ' N·m', l: 'Maximales Drehmoment (I = IN)', cls: 'hot' },
      { v: (a.P / 1000).toFixed(2) + ' kW', l: 'Maximale Leistung', cls: 'ok' }
    ]);
  });

  U.quiz(document.getElementById('q6'), [
    { q: 'Ein fremderregter Gleichstrommotor trägt ein konstantes Nennlastmoment. Die Ankerspannung sinkt von 220 V auf 110 V. Auf etwa welchen Bruchteil der ursprünglichen Drehzahl fällt sie?', o: ['Genau die Hälfte', 'Etwas weniger als die Hälfte', 'Etwas mehr als die Hälfte', 'Sie bleibt gleich'], a: 1, why: 'Die ideale Leerlaufdrehzahl halbiert sich, aber der Drehzahlabfall unter Last Δn = R_A·I_A/(C_eΦ) bleibt gleich. Deshalb ergibt sich (110 − 15)/(220 − 15) ≈ 0.46 – etwas weniger als die Hälfte.' },
    { q: 'Das Lastmoment bleibt gleich, der Fluss wird auf 70 % geschwächt. Was passiert mit dem Ankerstrom im stationären Zustand?', o: ['Er sinkt auf 70 %', 'Er bleibt gleich', 'Er steigt auf etwa das 1.43-Fache', 'Er wird null'], a: 2, why: 'M = kΦ·I_A: Bleibt das Drehmoment gleich und wird Φ kleiner, muss der Strom um den Faktor 1/0.7 ≈ 1.43 steigen. Bei Feldschwächung muss die Last also kleiner werden, sonst fließt zu viel Strom.' },
    { q: 'Welche Art der Drehzahlstellung verschwendet bei niedriger Drehzahl am meisten Energie?', o: ['Ankerspannungsstellung', 'Vorwiderstand im Ankerkreis', 'Feldschwächung', 'Alle drei gleich'], a: 1, why: 'Beim Vorwiderstand bleibt der Strom lastbestimmt unverändert; je niedriger die Drehzahl, desto größer ist der Anteil der Eingangsleistung, der im Widerstand zu Wärme wird. Der Wirkungsgrad beträgt etwa n/n₀.' }
  ]);
});
