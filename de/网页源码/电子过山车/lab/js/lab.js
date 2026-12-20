/* 共射放大电路实验台：指数模型逐点求解 */
App.def('lab', function (root) {
  const VCC = 12, RS = 2000, RBB = 200, IS = 1e-14, UT = 0.02585, N = 400;
  const $ = id => document.getElementById(id);
  const C = U.C, SC = U.SC;

  /* ---------- schematic ---------- */
  const res = (x, y, w, h, id) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/>` + (id ? '' : '');
  $('labSch').innerHTML = `
<svg viewBox="0 0 520 400" role="img" aria-label="Schaltbild der Emitterschaltung mit fester Basisvorspannung und animierten Strömen in Echtzeit">
<title>Emitterschaltung</title>
<g fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M190 40 H470"/>
  <path d="M200 40 V80 M200 150 V240 H244"/>
  <path d="M300 40 V70 M300 140 V196 L262 222"/>
  <path d="M262 258 L300 284 V350"/>
  <path d="M244 214 V266" stroke-width="5"/>
  <path d="M300 196 H362 M372 196 H430 V226 M430 296 V350"/>
  <path d="M362 178 V214 M372 178 V214" stroke-width="3"/>
  <path d="M200 240 H168 M158 222 V258 M168 222 V258" stroke-width="3"/>
  <path d="M158 240 H134 M84 240 H50 V262 M50 302 V350"/>
  <path d="M40 350 H440"/>
  <path d="M224 362 H256 M230 370 H250 M236 378 H244"/>
  <path d="M240 350 V362"/>
</g>
<path d="M284 276 L300 284 L292 268 Z" fill="var(--ink)"/>
<circle id="lsT" cx="270" cy="240" r="40" fill="var(--teal)" fill-opacity=".16" stroke="var(--teal)" stroke-width="2"/>
${res(186, 80, 28, 70)}${res(286, 70, 28, 70)}${res(416, 226, 28, 70)}${res(84, 226, 50, 28)}
<circle cx="50" cy="282" r="20" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/>
<path d="M38 282 q6 -12 12 0 t12 0" fill="none" stroke="var(--ink)" stroke-width="2"/>
<g fill="none" stroke-width="3.5" class="flow">
  <path id="lfC" d="M300 44 V196 L262 222 V258 L300 284 V346" stroke="var(--claret)"/>
  <path id="lfB" d="M200 44 V240 H244" stroke="var(--gold)"/>
  <path id="lfL" d="M300 196 H430 V346" stroke="var(--teal)"/>
</g>
<g font-size="15">
  <text x="470" y="30" text-anchor="end" font-weight="800">+V_CC = 12 V</text>
  <text x="178" y="112" text-anchor="end" font-weight="600">R_b</text><text x="178" y="130" text-anchor="end" id="lsRb">565k</text>
  <text x="322" y="98" font-weight="600">R_c</text><text x="322" y="116" id="lsRc">3k</text>
  <text x="452" y="258" font-weight="600">R_L</text><text x="452" y="276" id="lsRL">3k</text>
  <text x="109" y="276" text-anchor="middle" font-weight="600">R_s 2k</text>
  <text x="163" y="276" text-anchor="middle" font-size="13">C₁</text><text x="380" y="186" font-size="13">C₂</text>
  <text x="12" y="320" font-size="14">u_s</text>
  <text x="312" y="234" font-weight="600" id="lsBeta">β=100</text>
  <text x="192" y="206" text-anchor="end" font-size="13" id="lsUB">U_B</text>
  <text x="308" y="162" font-size="13" id="lsUC">U_C</text>
  <text x="270" y="312" text-anchor="middle" font-size="14" font-weight="600" id="lsReg">Verstärkerbereich</text>
  <text x="340" y="70" font-size="14" fill="var(--claret)" id="lsIc">i_C</text>
  <text x="192" y="176" text-anchor="end" font-size="13" fill="var(--gold)" id="lsIb">i_B</text>
</g>
</svg>`;

  /* ---------- controls ---------- */
  const fo = v => U.eng(v, 'Ω');
  const st = U.controls($('labCtl'), 'lab', [
    { k: 'Rb', label: 'R_b', min: 100e3, max: 2e6, log: true, v: 565e3, fmt: fo },
    { k: 'Rc', label: 'R_c', min: 1e3, max: 10e3, log: true, v: 3e3, fmt: fo },
    { k: 'RL', label: 'R_L', min: 1e3, max: 100e3, log: true, v: 3e3, fmt: fo },
    { k: 'b', label: 'β', min: 50, max: 250, step: 1, v: 100, fmt: v => String(v) },
    { k: 'Us', label: 'Signal U_sm', min: 2e-3, max: 0.5, log: true, v: 0.02, fmt: v => U.eng(v, 'V') }
  ], () => { setPreset(null); recalc(); });
  const presets = {
    normal: { Rb: 565e3, Rc: 3e3, RL: 3e3, b: 100, Us: 0.02 },
    cut: { Rb: 1e6, Rc: 3e3, RL: 3e3, b: 100, Us: 0.12 },
    sat: { Rb: 360e3, Rc: 3e3, RL: 3e3, b: 100, Us: 0.08 },
    both: { Rb: 565e3, Rc: 3e3, RL: 3e3, b: 100, Us: 0.3 }
  };
  const pBtns = $('labPresets');
  function setPreset(k) { pBtns.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === k)); }
  pBtns.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.p;
    if (k === 'best') {
      const RLp = st.Rc * st.RL / (st.Rc + st.RL), I = (VCC - 0.3) / (st.Rc + RLp);
      st.set({ Rb: Math.min(2e6, Math.max(100e3, (VCC - 0.67) * st.b / I)) }, true);
    } else st.set(presets[k], true);
    setPreset(k); recalc();
  });

  /* ---------- model ---------- */
  let S = null, k = 0;
  function recalc() {
    const { Rb, Rc, RL, b, Us } = st;
    const fB = u => IS / b * (Math.exp(u / UT) - 1);
    const sat = v => v <= 0 ? 0 : Math.tanh(v / 0.1);
    const u0 = U.bisect(u => (VCC - u - fB(u) * RBB) / Rb - fB(u), 0, 1.0);
    const IB = fB(u0), UBQ = u0 + IB * RBB;
    const UCEQ = U.bisect(v => (VCC - v) / Rc - b * IB * sat(v), 0, VCC);
    const ICQ = b * IB * sat(UCEQ);
    const ui = [], uo = [], ic = [], ib = [], uce = [], ube = [], il = [];
    for (let n = 0; n < N; n++) {
      const us = Us * Math.sin(4 * Math.PI * n / N);
      const u = U.bisect(x => (us + UBQ - x - fB(x) * RBB) / RS + (VCC - x - fB(x) * RBB) / Rb - fB(x), -0.5, 1.2);
      const i_b = fB(u);
      const v = U.bisect(y => (VCC - y) / Rc - b * i_b * sat(y) - (y - UCEQ) / RL, 0, VCC);
      ui.push(u + i_b * RBB - UBQ); uo.push(v - UCEQ); ib.push(i_b); ic.push(b * i_b * sat(v)); uce.push(v); ube.push(u + i_b * RBB); il.push((v - UCEQ) / RL);
    }
    const RLp = Rc * RL / (Rc + RL), IEQ = (1 + b) * IB, rbe = RBB + (1 + b) * UT / Math.max(IEQ, 1e-12);
    const Auth = -b * RLp / rbe, Uomth = Math.max(0, Math.min(UCEQ - 0.3, ICQ * RLp));
    const H1 = U.dft(uo, 2).amp, I1 = U.dft(ui, 2).amp;
    const harm = []; let s2 = 0; for (let h = 2; h <= 6; h++) { const a = U.dft(uo, 2 * h).amp; harm.push(a / H1); s2 += a * a; }
    const thd = Math.sqrt(s2) / H1;
    const minUce = Math.min(...uce), minIc = Math.min(...ic);
    let state, cls;
    const staticSat = UCEQ < 0.5, staticCut = ICQ < 20e-6;
    const sClip = minUce < 0.3, cClip = minIc < 0.06 * ICQ;
    if (staticSat) { state = 'Q-Punkt bereits im Sättigungsbereich'; cls = 'bad'; }
    else if (staticCut) { state = 'Q-Punkt bereits im Sperrbereich'; cls = 'bad'; }
    else if (sClip && cClip) { state = 'Beidseitig abgeschnitten: Eingang zu groß'; cls = 'bad'; }
    else if (sClip) { state = 'Sättigungsverzerrung: Ausgang unten abgeflacht'; cls = 'bad'; }
    else if (cClip) { state = 'Abschneideverzerrung: Ausgang oben abgeflacht'; cls = 'bad'; }
    else if (thd > 0.05) { state = 'Nichtlineare Verzerrung: gekrümmte Eingangskennlinie'; cls = 'mid'; }
    else { state = 'Lineare Verstärkung'; cls = ''; }
    S = { Rb, Rc, RL, b, Us, IB, UBQ, UCEQ, ICQ, ui, uo, ic, ib, uce, ube, il, RLp, rbe, Auth, Uomth, H1, I1, harm, thd, state, cls, sClip, cClip, staticSat, staticCut, fB, sat };
    report();
    scope.redraw(); outp.redraw(); inp.redraw();
  }

  function report() {
    const s = S;
    $('labState').innerHTML = `<span class="badge ${s.cls}">${s.state}</span>`;
    $('lsRb').textContent = U.eng(s.Rb, 'Ω'); $('lsRc').textContent = U.eng(s.Rc, 'Ω'); $('lsRL').textContent = U.eng(s.RL, 'Ω');
    $('lsBeta').textContent = 'β=' + s.b;
    $('lsUB').textContent = 'U_B=' + s.UBQ.toFixed(2) + ' V'; $('lsUC').textContent = 'U_C=' + s.UCEQ.toFixed(2) + ' V';
    U.stats($('labStats'), [
      { v: U.eng(s.IB, 'A'), l: 'Ruhestrom I_BQ' },
      { v: U.eng(s.ICQ, 'A'), l: 'Ruhestrom I_CQ' },
      { v: s.UCEQ.toFixed(2) + ' V', l: 'Ruhespannung U_CEQ', cls: s.UCEQ < 1 ? 'hot' : '' },
      { v: U.eng(s.rbe, 'Ω'), l: 'r_be = r_bb\' + (1+β)U_T/I_EQ' },
      { v: s.Auth.toFixed(1), l: 'Theorie A_u = −βR_L\'/r_be' },
      { v: (-s.H1 / s.I1).toFixed(1), l: 'Simulation A_u (Grundschwingung)' },
      { v: s.Uomth.toFixed(2) + ' V', l: 'Theorie U_om (unverzerrter Spitzenwert)' },
      { v: (s.thd * 100).toFixed(1) + '%', l: 'Gesamtklirrfaktor THD', cls: s.thd > 0.05 ? 'hot' : 'ok' }
    ]);
    $('labSpec').innerHTML = s.harm.map((h, i) => `<div style="height:${Math.min(100, h / 0.3 * 100)}%;background:${h > 0.05 ? 'var(--claret)' : 'var(--teal)'}"><em>${(h * 100).toFixed(1)}%</em><span>${i + 2}. Oberschw.</span></div>`).join('');
    const lim1 = s.UCEQ - 0.3, lim2 = s.ICQ * s.RLp;
    let t;
    if (s.staticSat) t = `R_b ist zu klein: Der Ruhe-Basisstrom ${U.eng(s.IB, 'A')} treibt β·I_B über den größten Strom, den R_c liefern kann, V_CC/R_c = ${U.eng(VCC / s.Rc, 'A')}; der Transistor ist schon ohne Signal gesättigt. Vergrößere R_b.`;
    else if (s.sClip || s.cClip) t = `Der maximal unverzerrte Ausgangshub hängt von zwei Reserven ab: nach unten (Richtung Sättigung) U_CEQ − U_CES ≈ ${lim1.toFixed(2)} V, nach oben (Richtung Sperrbereich) I_CQ·R_L' ≈ ${lim2.toFixed(2)} V. ` +
      (lim1 < lim2 ? ' Die Sättigungsreserve ist kleiner → der Q-Punkt liegt zu hoch, vergrößere R_b.' : ' Die Reserve zum Sperrbereich ist kleiner → der Q-Punkt liegt zu niedrig, verkleinere R_b.') + ' Klicke auf „Bester Q-Punkt“, um beide gleich zu machen, und verringere dann die Eingangsamplitude.';
    else if (s.thd > 0.05) t = 'Kein Abschneiden, aber der Emitter-Basis-Übergang ist exponentiell: In der positiven Halbwelle steigt i_B stärker, als er in der negativen fällt; die negative Ausgangshalbwelle (untere Hälfte) ist deutlich größer. Deshalb liegt in echten Schaltungen ein nicht überbrückter Teil von R_e im Emitter (lokale Gegenkopplung).';
    else t = `Der Arbeitspunkt liegt in der Mitte des Verstärkerbereichs. Die theoretische Verstärkung ${s.Auth.toFixed(1)} und die simulierte Grundschwingungsverstärkung ${(-s.H1 / s.I1).toFixed(1)} stimmen im Wesentlichen überein; ${(s.thd * 100).toFixed(1)}% Verzerrung stammen weiterhin von der Exponentialkennlinie des Emitter-Basis-Übergangs. Erhöhe testweise das Signal und sieh, welche Seite zuerst begrenzt.`;
    $('labTake').textContent = t;
  }

  /* ---------- scope ---------- */
  const scope = U.canvas($('labScope'), w => Math.max(220, Math.min(320, w * 0.62)), o => {
    const { ctx } = o, s = S; if (!s) return;
    U.screen(ctx, o);
    const box = { x: 6, y: 6, w: o.w - 12, h: o.h - 12 };
    U.scopeFrame(ctx, box, 10, 8);
    const dv = box.h / 8, cx = i => box.x + box.w * i / (N - 1);
    const a1 = Math.max(...s.ui.map(Math.abs)), a2 = Math.max(...s.uo.map(Math.abs));
    const d1 = U.divStep(a1, 1.4), d2 = U.divStep(a2, 2.6);
    const y1 = box.y + 2 * dv, y2 = box.y + 5.2 * dv;
    $('sc1').textContent = 'CH1 u_i ' + U.eng(d1, 'V') + '/div'; $('sc2').textContent = 'CH2 u_o ' + U.eng(d2, 'V') + '/div';
    ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
    const lim = (v, c) => { ctx.strokeStyle = c; ctx.setLineDash([6, 5]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(box.x, v); ctx.lineTo(box.x + box.w, v); ctx.stroke(); ctx.setLineDash([]); };
    lim(y2 - (s.ICQ * s.RLp) / d2 * dv, 'rgba(255,122,156,.7)');
    lim(y2 + (s.UCEQ - 0.3) / d2 * dv, 'rgba(255,122,156,.7)');
    const tr = (arr, y0, d, c) => { ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.beginPath(); arr.forEach((v, i) => { const y = y0 - v / d * dv; i ? ctx.lineTo(cx(i), y) : ctx.moveTo(cx(i), y); }); ctx.stroke(); };
    tr(s.ui, y1, d1, SC.y1); tr(s.uo, y2, d2, SC.y2);
    const kk = Math.floor(k) % N, x = cx(kk);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, box.y); ctx.lineTo(x, box.y + box.h); ctx.stroke();
    [[y1 - s.ui[kk] / d1 * dv, SC.y1], [y2 - s.uo[kk] / d2 * dv, SC.y2]].forEach(([y, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); });
    ctx.restore();
    ctx.fillStyle = SC.y1; ctx.font = '600 12px ' + U.FONT; ctx.textBaseline = 'middle'; ctx.fillText('1▸', box.x + 2, y1);
    ctx.fillStyle = SC.y2; ctx.fillText('2▸', box.x + 2, y2);
    ctx.fillStyle = 'rgba(255,122,156,.95)'; ctx.textAlign = 'right'; ctx.fillText('Sperrgrenze', box.x + box.w - 4, y2 - (s.ICQ * s.RLp) / d2 * dv - 9); ctx.fillText('Sättigungsgrenze', box.x + box.w - 4, y2 + (s.UCEQ - 0.3) / d2 * dv + 9);
    o.cv.setAttribute('aria-label', `Oszilloskop: Eingangsamplitude ${U.eng(s.I1, 'V')}, Ausgangsgrundschwingung ${U.eng(s.H1, 'V')}, Zustand ${s.state}`);
  });

  /* ---------- output characteristics ---------- */
  const outp = U.canvas($('labOut'), w => Math.max(260, Math.min(380, w * 0.68)), o => {
    const { ctx } = o, s = S; if (!s) return;
    const box = { x: 52, y: 10, w: o.w - 64, h: o.h - 40 };
    const ymax = Math.max(VCC / s.Rc, s.ICQ + s.UCEQ / s.RLp, Math.max(...s.ic)) * 1.12 * 1000;
    const F = U.frame(ctx, box, { xr: [0, VCC * 1.04], yr: [0, ymax], xlabel: 'u_CE / V', ylabel: 'i_C / mA' });
    F.clip();
    ctx.fillStyle = 'rgba(153,15,61,.10)'; ctx.fillRect(box.x, box.y, F.X(0.3) - box.x, box.h);
    ctx.fillStyle = 'rgba(120,120,120,.16)'; ctx.fillRect(box.x, F.Y(ymax * 0.025), box.w, box.y + box.h - F.Y(ymax * 0.025));
    const dI = U.nice(ymax / 1000 / s.b / 6);
    for (let j = 1; j <= 12; j++) {
      const iB = j * dI; if (s.b * iB * 1000 > ymax * 0.98) break;
      const pts = []; for (let v = 0; v <= VCC * 1.04; v += 0.04) pts.push([v, s.b * iB * s.sat(v) * 1000]);
      U.path(ctx, F, pts, C.mut, 1.2);
      U.text(ctx, U.eng(iB, 'A'), F.X(VCC * 1.03), F.Y(s.b * iB * 1000) - 8, C.mut, 'right', 11);
    }
    U.path(ctx, F, [[VCC, 0], [0, VCC / s.Rc * 1000]], C.mut, 1.6, [7, 5]);
    U.path(ctx, F, [[s.UCEQ + s.ICQ * s.RLp, 0], [0, (s.ICQ + s.UCEQ / s.RLp) * 1000]], C.claret, 2);
    U.path(ctx, F, s.uce.map((v, i) => [v, s.ic[i] * 1000]), C.teal, 5);
    U.dot(ctx, F, s.UCEQ, s.ICQ * 1000, C.ink, 6);
    const kk = Math.floor(k) % N; U.dot(ctx, F, s.uce[kk], s.ic[kk] * 1000, C.claret, 7);
    F.unclip();
    U.text(ctx, 'Sättigungsbereich', F.X(0.3) + 4, box.y + 34, C.claret, 'left', 12, 600);
    U.text(ctx, 'Sperrbereich', box.x + box.w * 0.5, F.Y(ymax * 0.025) - 8, C.mut, 'left', 11, 600);
    U.text(ctx, 'Q', F.X(s.UCEQ) + 9, F.Y(s.ICQ * 1000) - 10, C.ink, 'left', 14, 800);
    o.cv.setAttribute('aria-label', `Ausgangskennlinie, Q-Punkt U_CEQ=${s.UCEQ.toFixed(2)} V, I_CQ=${U.eng(s.ICQ, 'A')}`);
  });

  /* ---------- input characteristic ---------- */
  const inp = U.canvas($('labIn'), w => Math.max(200, Math.min(260, w * 0.6)), o => {
    const { ctx } = o, s = S; if (!s) return;
    const box = { x: 52, y: 10, w: o.w - 64, h: o.h - 40 };
    const ymax = Math.max(Math.max(...s.ib) * 1.25, s.IB * 2) * 1e6;
    const lo = s.UBQ - 0.12, hi = s.UBQ + 0.08;
    const F = U.frame(ctx, box, { xr: [lo, hi], yr: [0, ymax], xlabel: 'u_BE / V', ylabel: 'i_B / µA', nx: 4 });
    F.clip();
    const pts = []; for (let u = lo - 0.3; u < hi + 0.05; u += 0.0015) { const i = s.fB(u); pts.push([u + i * RBB, i * 1e6]); }
    U.path(ctx, F, pts, C.mut, 2);
    U.path(ctx, F, s.ube.map((v, i) => [v, s.ib[i] * 1e6]), C.teal, 5);
    U.dot(ctx, F, s.UBQ, s.IB * 1e6, C.ink, 6);
    const kk = Math.floor(k) % N; U.dot(ctx, F, s.ube[kk], s.ib[kk] * 1e6, C.claret, 7);
    F.unclip();
  });

  /* ---------- animation ---------- */
  let oc = 0, ob = 0, ol = 0;
  const fc = $('lfC'), fb = $('lfB'), fl = $('lfL'), tC = $('lsT'), reg = $('lsReg'), tIc = $('lsIc'), tIb = $('lsIb');
  function frameUpdate() {
    const s = S, kk = Math.floor(k) % N;
    let rg, col;
    if (s.uce[kk] < 0.3) { rg = 'Sättigungsbereich'; col = 'var(--claret)'; } else if (s.ic[kk] < 0.06 * s.ICQ || s.ic[kk] < 2e-6) { rg = 'Sperrbereich'; col = 'var(--mut)'; } else { rg = 'Verstärkerbereich'; col = 'var(--teal)'; }
    tC.setAttribute('fill', col); tC.setAttribute('stroke', col); reg.textContent = rg; reg.setAttribute('fill', col);
    tIc.textContent = 'i_C = ' + U.eng(s.ic[kk], 'A'); tIb.textContent = 'i_B = ' + U.eng(s.ib[kk], 'A');
  }
  App.anim('lab', dt => {
    if (!S) return;
    k = (k + dt * N / 2.6) % N;
    const kk = Math.floor(k);
    oc -= dt * 18000 * S.ic[kk]; ob -= dt * 600000 * S.ib[kk]; ol -= dt * 18000 * S.il[kk];
    fc.style.strokeDashoffset = oc; fb.style.strokeDashoffset = ob; fl.style.strokeDashoffset = ol;
    frameUpdate(); scope.redraw(); outp.redraw(); inp.redraw();
  });
  recalc(); frameUpdate();
});
