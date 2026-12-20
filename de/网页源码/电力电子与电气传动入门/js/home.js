/* home: energy chain from grid to load, learning route */
App.def('home', root => {
  const PN = 11000, nN = 1460;
  let type = 'fan';
  U.chips(document.getElementById('hType'), [{ k: 'fan', label: 'Lüfter (M ∝ n²)' }, { k: 'belt', label: 'Förderband (konstantes Drehmoment)' }], k => { type = k; upd(); }, 'fan');
  const st = U.controls(document.getElementById('hCtl'), 'h', [
    { k: 'n', label: 'Lastdrehzahl', min: 0, max: 100, step: 1, v: 80, fmt: v => v + ' %' }
  ], () => upd());

  function calc() {
    const x = st.n / 100;
    const Pl = type === 'fan' ? PN * x ** 3 : PN * x;
    const gear = (0.01 * PN * x + 0.02 * Pl);
    const Pm = Pl + gear;
    const MN = PN * 1.03 / (2 * Math.PI * nN / 60);
    const w = 2 * Math.PI * nN * x / 60;
    const m = w > 1e-3 ? Pm / w / MN : (type === 'fan' ? 0 : 1);
    const iRel = Math.sqrt(0.12 + 0.88 * m * m);
    const mot = (x > 0 ? 450 * iRel * iRel : 0) + 250 * x ** 1.5 + 80 * x * x;
    const Pmi = Pm + mot;
    const inv = x > 0 ? 60 + 150 * iRel + 100 * iRel * iRel : 25;
    const Pdc = Pmi + inv;
    const dcl = 15 + 0.002 * Pdc;
    const Pd2 = Pdc + dcl;
    const rec = 20 + 0.012 * Pd2;
    const Pg = Pd2 + rec;
    return { x, Pl, Pg, flows: [Pg, Pd2, Pdc, Pmi, Pm, Pl], loss: [0, rec, dcl, inv, mot, gear, 0] };
  }

  const B = [
    { t: 'Netz', s: '3~ 400 V 50 Hz', go: 'ch0', ic: 'grid' },
    { t: 'Gleichrichter', s: 'B6-Diodenbrücke', go: 'ch2', ic: 'rect' },
    { t: 'Zwischenkreis', s: 'ca. 540 V', go: 'lab', ic: 'cap' },
    { t: 'Wechselrichter', s: 'IGBT · PWM', go: 'ch4', ic: 'inv' },
    { t: 'Motor', s: 'Asynchronmaschine 11 kW', go: 'ch9', ic: 'mot' },
    { t: 'Getriebe', s: 'i = 3', go: 'ch5', ic: 'gear' },
    { t: 'Last', s: '', go: 'ch5', ic: 'load' }
  ];
  const kW = v => (v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 1 : 2) + ' kW' : Math.round(v) + ' W');
  const host = document.getElementById('hChain');
  let off = 0, spd = 0;

  function icon(k, cx, cy) {
    const s = 'stroke="var(--ink)" stroke-width="2" fill="none"';
    switch (k) {
      case 'grid': return `<path d="M${cx - 22} ${cy} q5.5 -12 11 0 t11 0 t11 0 t11 0" ${s}/><text x="${cx}" y="${cy + 24}" text-anchor="middle" font-size="13" fill="var(--mut)">L1 L2 L3</text>`;
      case 'rect': return `<rect x="${cx - 20}" y="${cy - 20}" width="40" height="40" ${s}/><line x1="${cx - 20}" y1="${cy + 20}" x2="${cx + 20}" y2="${cy - 20}" ${s}/><text x="${cx - 9}" y="${cy - 5}" text-anchor="middle" font-size="14" fill="var(--ink)">~</text><text x="${cx + 9}" y="${cy + 14}" text-anchor="middle" font-size="14" fill="var(--ink)">=</text>`;
      case 'cap': return `<line x1="${cx - 16}" y1="${cy - 6}" x2="${cx + 16}" y2="${cy - 6}" ${s} stroke-width="3"/><line x1="${cx - 16}" y1="${cy + 6}" x2="${cx + 16}" y2="${cy + 6}" ${s} stroke-width="3"/><line x1="${cx}" y1="${cy - 22}" x2="${cx}" y2="${cy - 6}" ${s}/><line x1="${cx}" y1="${cy + 6}" x2="${cx}" y2="${cy + 22}" ${s}/>`;
      case 'inv': return `<rect x="${cx - 20}" y="${cy - 20}" width="40" height="40" ${s}/><line x1="${cx - 20}" y1="${cy + 20}" x2="${cx + 20}" y2="${cy - 20}" ${s}/><text x="${cx - 9}" y="${cy - 5}" text-anchor="middle" font-size="14" fill="var(--ink)">=</text><text x="${cx + 9}" y="${cy + 14}" text-anchor="middle" font-size="14" fill="var(--ink)">~</text>`;
      case 'mot': return `<circle cx="${cx}" cy="${cy}" r="21" ${s}/><text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">M</text><text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="11" fill="var(--ink)">3~</text>`;
      case 'gear': return `<circle cx="${cx - 9}" cy="${cy + 4}" r="15" ${s}/><circle cx="${cx + 14}" cy="${cy - 10}" r="8" ${s}/><circle id="hg1" cx="${cx - 9}" cy="${cy + 4}" r="3" fill="var(--ink)"/>`;
      case 'load': return type === 'fan'
        ? `<g id="hfan" transform="translate(${cx} ${cy})">${[0, 120, 240].map(a => `<path d="M0 0 C 6 -8, 6 -20, 0 -22 C -6 -20, -6 -8, 0 0" fill="var(--ink)" transform="rotate(${a})"/>`).join('')}<circle r="4" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/></g>`
        : `<g><circle cx="${cx - 16}" cy="${cy + 6}" r="7" ${s}/><circle cx="${cx + 16}" cy="${cy + 6}" r="7" ${s}/><path d="M${cx - 16} ${cy - 1} H${cx + 16} M${cx - 16} ${cy + 13} H${cx + 16}" ${s}/><rect id="hbox" x="${cx - 8}" y="${cy - 15}" width="14" height="13" fill="var(--red)"/></g>`;
    }
  }

  function upd() {
    const r = calc();
    const W = 1000, H = 300, bw = 86, gap = (W - 7 * bw) / 6, cy = 120;
    const maxP = 12600, sc = 84 / maxP;
    const th = p => Math.max(1.5, p * sc);
    let band = '', blocks = '', drops = '';
    for (let i = 0; i < 6; i++) {
      const x0 = i * (bw + gap) + bw - 4, x1 = (i + 1) * (bw + gap) + 4, t = th(r.flows[i]);
      band += `<rect x="${x0}" y="${cy - t / 2}" width="${x1 - x0}" height="${t}" fill="var(--blue)" opacity=".85"/>`;
      band += `<text x="${(x0 + x1) / 2}" y="${cy - Math.max(t / 2, 8) - 8}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${kW(r.flows[i])}</text>`;
    }
    B.forEach((b, i) => {
      const x = i * (bw + gap), L = r.loss[i];
      if (L > 0) {
        const t = Math.max(2, L * sc * 6);
        drops += `<path d="M${x + bw / 2 - t / 2} ${cy + 46} V${H - 46} M${x + bw / 2 + t / 2} ${cy + 46} V${H - 46}" stroke="none"/><rect x="${x + bw / 2 - t / 2}" y="${cy + 46}" width="${t}" height="${H - 46 - cy - 46}" fill="var(--red)"/>`;
        drops += `<text x="${x + bw / 2}" y="${H - 28}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--red)">−${kW(L)}</text>`;
      }
      blocks += `<g class="blk" tabindex="0" role="link" data-go="${b.go}" aria-label="${b.t}: Zum zugehörigen Kapitel"><rect x="${x}" y="${cy - 46}" width="${bw}" height="92" rx="8" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>${icon(b.ic, x + bw / 2, cy - 4)}</g>`;
      blocks += `<text x="${x + bw / 2}" y="${cy - 62}" text-anchor="middle" font-size="16" font-weight="800" fill="var(--ink)">${b.t}</text>`;
      blocks += `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--mut)">${i === 6 ? (type === 'fan' ? 'Lüfter' : 'Förderband') : b.s}</text>`;
    });
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Energiekette vom Netz bis zur Last: Die blaue Bandbreite steht für Leistung, Rot für Verluste">${band}${drops}${blocks}<text x="${W - 2}" y="${H - 46 - 4}" text-anchor="end" font-size="12" fill="var(--mut)">Rote Verlustbalken 6-fach vergrößert</text></svg>`;
    host.querySelectorAll('.blk').forEach(g => {
      const go = () => location.hash = g.dataset.go;
      g.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    const eta = r.Pg > 1 ? r.Pl / r.Pg : 0;
    const names = ['', 'Gleichrichter', 'Zwischenkreis', 'Wechselrichter', 'Motor', 'Getriebe'];
    let mi = 1; r.loss.forEach((l, i) => { if (l > r.loss[mi]) mi = i; });
    U.stats(document.getElementById('hStats'), [
      { v: kW(r.Pg), l: 'Entnahme aus dem Netz' },
      { v: kW(r.Pl), l: 'An die Last abgegeben', cls: 'ok' },
      { v: (eta * 100).toFixed(1) + ' %', l: 'Gesamtwirkungsgrad', cls: eta < 0.8 ? 'hot' : '' },
      { v: kW(r.Pg - r.Pl), l: 'Gesamtverluste (werden zu Wärme)', cls: 'hot' },
      { v: names[mi], l: 'Glied mit den größten Verlusten' }
    ]);
    spd = st.n / 100;
  }
  upd();
  App.anim('home', dt => {
    if (App.reduced) return;
    off += dt * spd * 360 * 1.6;
    const f = document.getElementById('hfan'), bx = document.getElementById('hbox');
    if (f) { const m = f.getAttribute('transform').match(/translate\(([^)]+)\)/); f.setAttribute('transform', `translate(${m[1]}) rotate(${off % 360})`); }
    if (bx) { const x0 = +bx.dataset.x0 || +bx.getAttribute('x'); bx.dataset.x0 = x0; bx.setAttribute('x', x0 - 10 + ((off / 12) % 24)); }
  });

  document.getElementById('hRoute').innerHTML =
    `<a href="#lab"><span class="n">★</span><b>Hauptprüfstand</b><i>Vierquadrantenantrieb eines Gleichstrommotors mit H-Brücke: PWM, Bremsen, Rückspeisung</i></a>` +
    More.ch.map(c => `<a href="#${c.id}" class="${c.ok ? '' : 'soon'}"><span class="n">${c.n}</span><b>${c.t}</b><i>${c.s}</i>${c.ok ? '' : '<br><em>In Arbeit</em>'}</a>`).join('') +
    `<a href="#terms"><span class="n">A</span><b>Glossar</b><i>Deutsch-Englisch-Chinesisch mit Symbolerklärungen</i></a>`;
});
