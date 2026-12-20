/* ch9: induction machine — Kloss curve, speed control, power flow, starting */
App.def('ch9', root => {
  M3D.mount(document.getElementById('m3-ch9'), 'im');
  const C = U.C, MK0 = 180, sK0 = 0.12, MN = 72, dnK = sK0 * 1500;
  let mode = 'f', boost = true, st;
  const mk = () => {
    const defs = {
      f: [{ k: 'f', label: 'Frequenz f<sub>1</sub>', min: 5, max: 100, step: 1, v: 30, fmt: v => v + ' Hz' }],
      u: [{ k: 'u', label: 'Spannung U/U<sub>N</sub>', min: 0.4, max: 1, step: 0.01, v: 0.8, fmt: v => (v * 100).toFixed(0) + ' %' }],
      r: [{ k: 'r', label: 'Läuferwiderstands-Faktor R<sub>2</sub>′', min: 1, max: 8, step: 0.1, v: 3, fmt: v => '×' + v.toFixed(1) }]
    }[mode].concat([{ k: 'ML', label: 'Lastmoment M<sub>L</sub>', min: 0, max: 200, step: 1, v: st ? st.ML : 72, fmt: v => v + ' N·m' }]);
    st = U.controls(document.getElementById('c9a'), 'c9a' + mode, defs, () => pa.redraw());
    document.getElementById('c9ak').style.display = mode === 'f' ? '' : 'none';
  };
  U.chips(document.getElementById('k9a'), [{ k: 'f', label: 'Frequenzstellung (U/f konstant)' }, { k: 'u', label: 'Spannungsabsenkung' }, { k: 'r', label: 'Läufervorwiderstand (Schleifringläufer)' }], k => { mode = k; mk(); pa.redraw(); }, 'f');
  U.check(document.getElementById('c9ak'), 'Spannungsanhebung bei niedriger Frequenz (Boost)', true, v => { boost = v; pa.redraw(); });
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
      { v: c.ns.toFixed(0) + ' r/min', l: 'Synchrone Drehzahl ns' },
      { v: s != null ? (c.ns * (1 - s)).toFixed(0) + ' r/min' : 'blockiert', l: 'Drehzahl am Arbeitspunkt n', cls: s != null ? 'ok' : 'hot' },
      { v: s != null ? (s * 100).toFixed(1) + ' %' : '—', l: 'Schlupf s' },
      { v: c.MK.toFixed(0) + ' N·m', l: 'Kippmoment MK' },
      { v: s != null ? (s * st.ML * ws).toFixed(0) + ' W' : '—', l: 'Läufer-Kupferverluste s·Pδ', cls: s != null && s * st.ML * ws > 800 ? 'hot' : '' }
    ]);
  });
  mk();

  /* ---- power flow ---- */
  const sb = U.controls(document.getElementById('c9b'), 'c9b', [{ k: 's', label: 'Schlupf s', min: -0.6, max: 1.6, step: 0.005, v: 0.025, fmt: v => v.toFixed(3) }], () => pf());
  function pf() {
    const s = sb.s, nat = { ns: 1500, MK: MK0, sK: sK0 }, n = 1500 * (1 - s), M = kloss(nat, n), ws = 1500 * 2 * Math.PI / 60;
    const Pd = M * ws, Pcu = s * Pd, Pm = (1 - s) * Pd;
    const mx = Math.max(Math.abs(Pd), Math.abs(Pcu), Math.abs(Pm), 1);
    const row = (lab, v, pos, neg) => `<div style="display:grid;grid-template-columns:10em minmax(0,1fr) minmax(0,1fr) 5.5em;gap:0;align-items:center;margin:8px 0"><span>${lab}</span>
      <div style="height:24px;display:flex;justify-content:flex-end;border-right:2px solid var(--ink)"><div style="width:${v < 0 ? Math.abs(v) / mx * 100 : 0}%;background:var(--gold)"></div></div>
      <div style="height:24px"><div style="width:${v > 0 ? v / mx * 100 : 0}%;height:100%;background:var(--blue)"></div></div><b style="text-align:right">${U.f(v / 1000, 2)} kW</b></div><div style="font-size:13px;color:var(--mut);margin:-6px 0 6px 10em">${v >= 0 ? pos : neg}</div>`;
    document.getElementById('b9b').innerHTML = row('Luftspaltleistung Pδ', Pd, 'Stator → Läufer (Entnahme aus dem Netz)', 'Läufer → Stator (Rückspeisung ins Netz)') + row('Läufer-Kupferverluste s·Pδ', Pcu, 'wird zu Wärme', '—') + row('Mechanische Leistung (1−s)·Pδ', Pm, 'Motor → Last (Ausgang)', 'Last → Motor (wird angetrieben, nimmt mechanische Leistung auf)');
    U.stats(document.getElementById('r9b'), [
      { v: n.toFixed(0) + ' r/min', l: 'Drehzahl' },
      { v: U.f(M, 1) + ' N·m', l: 'Elektromagnetisches Drehmoment' },
      { v: s > 0 && s < 1 ? ((1 - s) * 100).toFixed(1) + ' %' : '—', l: 'Läuferwirkungsgrad 1 − s' }
    ]);
    document.getElementById('t9b').innerHTML = s < 0 ? '<b>Generatorbetrieb (s &lt; 0).</b> Der Läufer wird schneller angetrieben als das Drehfeld, das Drehmoment kehrt sich um, mechanische Leistung kommt über die Welle herein und wird nach Abzug der Läufer-Kupferverluste über den Luftspalt ins Netz zurückgespeist. Windkraftanlagen und Elektrofahrzeuge bei Bergabfahrt mit Rekuperation arbeiten in diesem Zustand.'
      : s > 1 ? '<b>Gegenstrombremsung (s &gt; 1).</b> Läufer und Drehfeld drehen entgegengesetzt. Das Netz speist über den Luftspalt Leistung ein, und die Last liefert dem Motor zusätzlich mechanische Leistung – beides wird vollständig in Läufer-Kupferverluste umgesetzt, deshalb entsteht bei der Gegenstrombremsung sehr viel Wärme.'
      : s === 0 ? 'Synchrone Drehzahl: kein Schneiden der Feldlinien, kein Strom, kein Drehmoment.' : '<b>Motorischer Betrieb (0 &lt; s &lt; 1).</b> Der Anteil s der Luftspaltleistung wird zu Läufer-Kupferverlusten; je größer der Schlupf, desto schlechter der Läuferwirkungsgrad: Bei s = 0.5 wird die Hälfte der Luftspaltleistung zu Wärme. Deshalb ist die Drehzahlstellung durch Spannungsabsenkung oder Läufervorwiderstand bei niedriger Drehzahl so verschwenderisch.';
  }
  pf();

  /* ---- starting methods ---- */
  const data = [['Direktanlauf', 6.5, 2.2], ['Y–Δ-Anlauf', 2.2, 0.73], ['Spartransformator (65 %)', 2.7, 0.93], ['Sanftanlasser (ca. 60 % Spannung)', 3.9, 0.79], ['Frequenzumrichter', 1.5, 1.5]];
  document.getElementById('b9c').innerHTML = `<div style="display:flex;gap:18px;font-size:14px;margin:6px 0"><span><i style="display:inline-block;width:12px;height:12px;background:var(--red)"></i> Anlaufstrom / I<sub>N</sub></span><span><i style="display:inline-block;width:12px;height:12px;background:var(--blue)"></i> Anlaufmoment / M<sub>N</sub></span></div>` +
    data.map(d => `<div style="display:grid;grid-template-columns:11em minmax(0,1fr);gap:10px;align-items:center;margin:10px 0"><span>${d[0]}</span><div>
      <div style="display:flex;align-items:center;gap:8px"><div style="height:14px;width:${d[1] / 7 * 100}%;background:var(--red)"></div><b>${d[1]}</b></div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:3px"><div style="height:14px;width:${d[2] / 7 * 100}%;background:var(--blue)"></div><b>${d[2]}</b></div></div></div>`).join('') +
    '<p class="cap">Typische Werte; je nach Motor gibt es große Unterschiede. Für das Anlaufmoment beim Direktanlauf ist ein typischer Messwert eines Käfigläufers angesetzt, nicht die Schätzung nach der Kloss-Formel.</p>';

  U.quiz(document.getElementById('q9'), [
    { q: 'Eine vierpolige Asynchronmaschine an 50 Hz läuft mit 1440 r/min. Wie groß ist der Schlupf?', o: ['0.04', '0.4', '0.96', '0.06'], a: 0, why: 'n_s = 1500 r/min, s = (1500 − 1440)/1500 = 0.04.' },
    { q: 'Was passiert mit dem Kippmoment M_K einer Schleifringläufer-Asynchronmaschine, wenn man dem Läufer einen Widerstand vorschaltet?', o: ['Es wird größer', 'Es bleibt gleich, aber der Kippschlupf s_K wird größer', 'Es wird kleiner', 'Es wird null'], a: 1, why: 'M_K = 3U²/(2ω_s X_σ) ist unabhängig von R_2′; s_K = R_2′/X_σ wächst proportional zum Widerstand. Die Kurvenspitze wandert also in Richtung niedrigerer Drehzahl.' },
    { q: 'Die Netzspannung sinkt auf 80 % des Nennwerts. Auf welchen Anteil des ursprünglichen Werts sinkt das Kippmoment?', o: ['80 %', '64 %', '89 %', 'Es bleibt gleich'], a: 1, why: 'M_K ∝ U², 0.8² = 0.64. Deshalb kippt ein Motor bei Netzspannungseinbrüchen leicht.' }
  ]);
});
