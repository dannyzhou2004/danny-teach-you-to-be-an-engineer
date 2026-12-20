/* 第 4 章：运放结构、GBW 与压摆率 */
App.def('ch4', function () {
  const $ = id => document.getElementById(id), C = U.C, SC = U.SC;
  /* block diagram */
  const blk = (x, t, s2, fill) => `<g><rect x="${x}" y="40" width="150" height="86" rx="8" fill="${fill}" fill-opacity=".14" stroke="${fill}" stroke-width="2.5"/><text x="${x + 75}" y="76" text-anchor="middle" font-weight="800" font-size="17">${t}</text><text x="${x + 75}" y="102" text-anchor="middle" font-size="14" fill="var(--mut)">${s2}</text></g>`;
  $('p4s').innerHTML = `<svg viewBox="0 0 760 230" style="width:100%;height:auto;display:block;fill:var(--ink);font-family:var(--F)" role="img" aria-label="Blockschaltbild des Operationsverstärkers">
  <title>Innerer Aufbau des Operationsverstärkers</title>
  <g stroke="var(--ink)" stroke-width="2.5" fill="none"><path d="M4 62 H40 M4 104 H40 M190 83 H260 M410 83 H480 M630 83 H700"/><path d="M335 40 V18 H385 V40" stroke-dasharray="5 4"/></g>
  <path d="M700 76 L714 83 L700 90Z M250 76 L260 83 L250 90Z M470 76 L480 83 L470 90Z"/>
  <text x="4" y="54" font-size="15" font-weight="800">+</text><text x="4" y="122" font-size="15" font-weight="800">−</text>
  ${blk(40, 'Eingangsstufe', 'Differenzverstärker · hoher K_CMR', 'var(--teal)')}${blk(260, 'Zwischenstufe', 'Emitterschaltung + aktive Last', 'var(--claret)')}${blk(480, 'Ausgangsstufe', 'komplementärer Gegentakt · kleines R_o', 'var(--gold)')}
  <text x="360" y="14" text-anchor="middle" font-size="13" fill="var(--mut)">Miller-Kompensationskondensator C_c</text>
  <text x="718" y="88" font-size="15" font-weight="800">u_O</text>
  <rect x="40" y="160" width="590" height="44" rx="8" fill="none" stroke="var(--mut)" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="335" y="188" text-anchor="middle" font-size="15">Vorspannungsschaltung: Stromspiegel / proportionale / Mikrostromquelle, liefert jeder Stufe einen stabilen Ruhestrom</text>
  <g stroke="var(--mut)" stroke-width="2"><path d="M115 160 V126 M335 160 V126 M555 160 V126"/></g>
  </svg>`;

  const amps = { LM358: { gbw: 1e6, sr: 0.3e6, n: 'LM358' }, '741': { gbw: 1e6, sr: 0.5e6, n: 'μA741' }, TL072: { gbw: 3e6, sr: 13e6, n: 'TL072' }, NE5532: { gbw: 10e6, sr: 9e6, n: 'NE5532' }, AD8065: { gbw: 145e6, sr: 180e6, n: 'AD8065' } };
  let amp = amps['741'];
  U.chips($('k4'), Object.keys(amps).map(k => ({ k, label: `${amps[k].n} (${U.eng(amps[k].gbw, 'Hz')}, ${amps[k].sr / 1e6} V/µs)` })), k => { amp = amps[k]; p.redraw(); }, '741');
  const s = U.controls($('c4a'), 'o4', [
    { k: 'G', label: 'Geschlossene Verstärkung', min: 1, max: 1000, log: true, v: 100, fmt: v => v.toFixed(v < 10 ? 1 : 0) },
    { k: 'f', label: 'Eingangsfrequenz', min: 100, max: 1e6, log: true, v: 20e3, fmt: v => U.eng(v, 'Hz') },
    { k: 'A', label: 'Eingangsamplitude', min: 1e-3, max: 5, log: true, v: 0.05, fmt: v => U.eng(v, 'V') }
  ], () => p.redraw());
  const VO = 13;
  const p = U.canvas($('p4a'), 280, o => {
    const { ctx } = o; U.screen(ctx, o);
    const fc = amp.gbw / s.G, T = 1 / s.f, M = 1200, dt = T / M, w = 2 * Math.PI * fc, ea = Math.exp(-w * dt);
    let y = 0; const out = [], ideal = [];
    for (let n = 0; n < M * 6; n++) {
      const t = n * dt, tgt = Math.max(-VO, Math.min(VO, s.G * s.A * Math.sin(2 * Math.PI * s.f * t)));
      let yn = tgt + (y - tgt) * ea; const dmax = amp.sr * dt;
      yn = Math.max(y - dmax, Math.min(y + dmax, yn)); y = Math.max(-VO, Math.min(VO, yn));
      if (n >= M * 4) { out.push(y); ideal.push(s.G * s.A * Math.sin(2 * Math.PI * s.f * t)); }
    }
    const ao = Math.max(...out.map(Math.abs)), ai = Math.abs(s.G * s.A);
    const box = { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }; U.scopeFrame(ctx, box, 10, 8);
    const d = U.divStep(Math.max(ao, Math.min(ai, VO * 1.3)), 3.6), dv = box.h / 8, cy = box.y + box.h / 2;
    ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
    const tr = (a, c, dash) => { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(dash || []); ctx.beginPath(); a.forEach((v, i) => { const x = box.x + box.w * i / (a.length - 1), yy = cy - v / d * dv; i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }); ctx.stroke(); };
    tr(ideal, 'rgba(242,193,78,.75)', [5, 5]); tr(out, SC.y2);
    ctx.restore();
    U.text(ctx, U.eng(d, 'V') + '/div · ' + U.eng(2 * T / 10, 's') + '/div', box.x + 6, box.y + 12, SC.txt, 'left', 12);
    const fp = amp.sr / (2 * Math.PI * Math.max(1e-6, Math.min(ai, VO)));
    const smallAmp = ai / Math.sqrt(1 + (s.f / fc) ** 2);
    let st, cls;
    if (ai > VO) { st = 'Abgeschnitten: außerhalb des Ausgangshubs'; cls = 'bad'; }
    else if (2 * Math.PI * s.f * smallAmp > amp.sr * 1.02) { st = 'Slew-Rate-Verzerrung (wird zum Dreieck)'; cls = 'bad'; }
    else if (s.f > fc / 2) { st = 'Bandbreite zu klein: Verstärkung sinkt, Phasenverzögerung'; cls = 'mid'; }
    else { st = 'Normal'; cls = ''; }
    U.stats($('r4a'), [
      { v: U.eng(fc, 'Hz'), l: 'Kleinsignalbandbreite f_H = GBW/Verstärkung' },
      { v: U.eng(fp, 'Hz'), l: 'Vollleistungsbandbreite SR/(2πU_om)' },
      { v: U.eng(ai, 'V'), l: 'Ideale Ausgangsamplitude' },
      { v: U.eng(ao, 'V'), l: 'Simulierte Ausgangsamplitude', cls: ao < 0.9 * Math.min(ai, VO) ? 'hot' : 'ok' },
      { v: `<span class="badge ${cls}">${st}</span>`, l: amp.n }
    ]);
  });
});
