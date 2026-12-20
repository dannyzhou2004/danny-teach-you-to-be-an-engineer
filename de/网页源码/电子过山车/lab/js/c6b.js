/* 第 6 章第一张图（讲义 6.1）：判断反馈组态。点选"取样"和"比较"，电路图跟着变，并显示组态、它稳住什么、对输入/输出电阻的影响。
   "输出短路法"按钮：把负载短路（u_O = 0），看反馈还在不在——消失 = 电压反馈，还在 = 电流反馈。 */
(function () {
  const box = document.getElementById('w6b'); if (!box) return;
  const st = { samp: 'v', cmp: 'ser', short: false };
  const INFO = {
    'v-ser': { name: 'Spannungs-Reihen-Gegenkopplung', keep: 'hält die Ausgangsspannung u_O stabil', ri: 'größer (≈ ×(1+AF))', ro: 'kleiner (≈ ÷(1+AF))', gain: 'A_uf = u_O/u_I ≈ 1/F = 1 + R_f/R_1', eg: 'nicht invertierender Verstärker, Spannungsfolger; Sensorbuffer, ADC-Treiber' },
    'v-sh': { name: 'Spannungs-Parallel-Gegenkopplung', keep: 'hält die Ausgangsspannung u_O stabil', ri: 'kleiner (der Eingang wird zum „virtuellen Massepunkt“)', ro: 'kleiner', gain: 'A_r = u_O/i_I ≈ −R_f', eg: 'invertierender Verstärker; Strom→Spannung-Wandlung einer Fotodiode (Transimpedanzverstärker)' },
    'i-ser': { name: 'Strom-Reihen-Gegenkopplung', keep: 'hält den Ausgangsstrom i_O stabil', ri: 'größer', ro: 'größer (wie eine Stromquelle)', gain: 'A_g = i_O/u_I ≈ 1/R_S', eg: 'spannungsgesteuerte Stromquelle: LED-Konstantstromtreiber, 4–20-mA-Transmitter; R_e in der Spannungsteiler-Vorspannung' },
    'i-sh': { name: 'Strom-Parallel-Gegenkopplung', keep: 'hält den Ausgangsstrom i_O stabil', ri: 'kleiner', ro: 'größer', gain: 'A_i = i_O/i_I ≈ −(1 + R_f/R_S)', eg: 'Stromverstärker, Treiber nach Art eines Stromspiegels' }
  };
  box.insertAdjacentHTML('beforeend',
    '<div class="chips" id="k6b1" role="group" aria-label="Abtastung"><span class="cap" style="align-self:center;min-width:5.5em">Abtastung am Ausgang:</span><button data-k="samp" data-v="v">Parallel zum Ausgang (Spannung abtasten)</button><button data-k="samp" data-v="i">In Reihe im Lastkreis (Strom abtasten)</button></div>' +
    '<div class="chips" id="k6b2" role="group" aria-label="Vergleich"><span class="cap" style="align-self:center;min-width:5.5em">Vergleich am Eingang:</span><button data-k="cmp" data-v="ser">Signal an +, Rückkopplung an − (Reihe)</button><button data-k="cmp" data-v="sh">Signal und Rückkopplung am selben Knoten (Parallel)</button></div>' +
    '<div class="chips"><button data-k="short" id="b6bs">Ausgang kurzschließen: u_O = 0 setzen</button></div>' +
    '<style>.fbt{border-collapse:collapse;width:100%;margin:6px 0 12px;font-size:16px}.fbt th,.fbt td{text-align:left;padding:7px 10px;border-bottom:1px solid var(--line);vertical-align:top}.fbt th{color:var(--mut);font-weight:600;white-space:nowrap;width:7em}.fbt b{color:var(--claret);font-size:18px}</style>' +
    '<div class="g2"><div class="sch"><svg id="s6b" viewBox="0 0 620 300" role="img" aria-label="Schaltbild der Rückkopplungsart"></svg></div><div><div id="r6b"></div><div class="take" id="t6b"></div></div></div>');
  box.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; if (b.dataset.k === 'short') st.short = !st.short; else { st[b.dataset.k] = b.dataset.v; st.short = false; } draw(); });
  const css = getComputedStyle(document.documentElement), col = n => css.getPropertyValue(n).trim() || '#333';
  function draw() {
    box.querySelectorAll('button[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === 'short' ? String(st.short) : String(st[b.dataset.k] === b.dataset.v)));
    const ink = 'currentColor', claret = col('--claret') || '#990f3d', teal = col('--teal') || '#0d7680', mut = col('--mut') || '#777';
    const ser = st.cmp === 'ser', vs = st.samp === 'v';
    const fbAlive = !(st.short && vs);   // 电压取样时把输出短路，反馈网络两端都是 0，反馈消失
    const fbc = fbAlive ? teal : mut, fbd = fbAlive ? '' : ' stroke-dasharray="6 6"';
    const L = (pts, c = ink, w = 2.2, extra = '') => `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}"${extra}/>`;
    const T = (x, y, t, c = ink, a = 'middle', s = 15, wgt = 600) => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="${s}" font-weight="${wgt}">${t}</text>`;
    const gnd = (x, y) => L([[x, y], [x, y + 8]]) + L([[x - 12, y + 8], [x + 12, y + 8]]) + L([[x - 7, y + 13], [x + 7, y + 13]]) + L([[x - 3, y + 18], [x + 3, y + 18]]);
    const res = (x1, y1, x2, y2, lab, c = ink) => { const hor = y1 === y2; const r = hor ? `<rect x="${(x1 + x2) / 2 - 22}" y="${y1 - 8}" width="44" height="16" fill="none" stroke="${c}" stroke-width="2.2"/>` : `<rect x="${x1 - 8}" y="${(y1 + y2) / 2 - 22}" width="16" height="44" fill="none" stroke="${c}" stroke-width="2.2"/>`;
      return (hor ? L([[x1, y1], [(x1 + x2) / 2 - 22, y1]], c) + L([[(x1 + x2) / 2 + 22, y1], [x2, y2]], c) : L([[x1, y1], [x1, (y1 + y2) / 2 - 22]], c) + L([[x1, (y1 + y2) / 2 + 22], [x2, y2]], c)) + r + (lab ? T(hor ? (x1 + x2) / 2 : x1 + 16, hor ? y1 - 14 : (y1 + y2) / 2 + 5, lab, c, hor ? 'middle' : 'start', 14) : ''); };
    const dot = (x, y, c = ink) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`;
    const pol = (x, y, p, c) => T(x, y, p ? '⊕' : '⊖', c, 'middle', 17, 800);
    let g = '';
    // 放大器
    g += `<polygon points="250,80 250,180 350,130" fill="none" stroke="${ink}" stroke-width="2.4"/>` + T(285, 136, 'A', ink, 'middle', 20, 800) + T(262, 112, '+', ink, 'middle', 16) + T(262, 160, '−', ink, 'middle', 18);
    // 信号源
    const sy = ser ? 105 : 155;
    g += `<circle cx="50" cy="${sy + 50}" r="18" fill="none" stroke="${ink}" stroke-width="2.2"/>` + T(50, sy + 56, '~', ink, 'middle', 20, 800) + T(50, sy + 92, 'u_I', ink) + gnd(50, sy + 68);
    g += L([[50, sy + 32], [50, sy], [ser ? 90 : 90, sy]]) + res(90, sy, 160, sy, ser ? '' : 'R_1') + L([[160, sy], [250, sy]]);
    if (!ser) g += L([[230, 105], [250, 105]]) + L([[230, 105], [230, 118]]) + gnd(230, 118);   // 并联：+ 端接地
    g += dot(ser ? 200 : 200, sy);
    // 输出与负载
    g += L([[350, 130], [460, 130]]) + dot(420, 130) + T(470, 120, 'u_O', claret, 'start', 15, 800);
    if (vs) g += res(460, 130, 460, 250, 'R_L') + gnd(460, 250);
    else g += res(460, 130, 460, 200, 'R_L') + dot(460, 200) + res(460, 200, 460, 262, 'R_S', teal) + gnd(460, 262) + T(476, 285, 'Abtastwiderstand', teal, 'start', 12, 600);
    if (st.short) g += L([[468, 130], [530, 130], [530, vs ? 250 : 200], [468, vs ? 250 : 200]], claret, 3) + T(536, vs ? 196 : 170, 'Kurzschlussbrücke', claret, 'start', 13, 800);
    // 反馈网络 F
    const sx = vs ? 420 : 460, syy = vs ? 130 : 200;
    g += L([[sx, syy], [sx === 420 ? 420 : 440, syy === 130 ? 130 : 200]], fbc, 2.6, fbd);
    g += L(vs ? [[420, 130], [420, 245], [360, 245]] : [[460, 200], [420, 200], [420, 245], [360, 245]], fbc, 2.6, fbd);
    g += `<rect x="290" y="228" width="70" height="34" rx="4" fill="none" stroke="${fbc}" stroke-width="2.4"${fbd}/>` + T(325, 251, 'F', fbc, 'middle', 18, 800);
    g += L([[290, 245], [200, 245], [200, 155], [250, 155]], fbc, 2.6, fbd) + dot(200, 155, fbc);
    g += T(325, 285, vs ? 'Rückkopplungsnetzwerk F: greift die Ausgangsspannung ab' : 'Rückkopplungsnetzwerk F: greift die Spannung an R_S ab ∝ i_O', fbc, 'middle', 12, 600);
    // 瞬时极性
    const inP = true, outP = ser;   // 串联：信号进 +，输出同相；并联：信号进 −，输出反相
    g += pol(ser ? 230 : 182, sy - 12, inP, claret) + pol(392, 120, outP, claret) + (fbAlive ? pol(215, 172, outP, teal) : '');
    document.getElementById('s6b').innerHTML = g;
    const k = (vs ? 'v' : 'i') + '-' + (ser ? 'ser' : 'sh'), I = INFO[k];
    document.getElementById('r6b').innerHTML = '<table class="fbt">' + [['Art', '<b>' + I.name + '</b>'], ['Was es stabil hält', I.keep], ['Eingangswiderstand', I.ri], ['Ausgangswiderstand', I.ro], ['Bei tiefer Gegenkopplung', I.gain]].map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('') + '</table>';
    document.getElementById('t6b').innerHTML = (st.short
      ? (vs ? '<b>Nach dem Kurzschluss am Ausgang verschwindet die Rückkopplung</b> (an beiden Enden von F liegen 0 V) → Die Rückkopplungsgröße ist proportional zur Ausgangs<b>spannung</b>, es ist Spannungsgegenkopplung.'
            : '<b>Nach dem Kurzschluss am Ausgang ist die Rückkopplung noch da</b>: Die Last ist kurzgeschlossen, der Strom fließt trotzdem durch R_S, F bekommt weiterhin ein Signal → Die Rückkopplungsgröße ist proportional zum Ausgangs<b>strom</b>, es ist Stromgegenkopplung.')
      : (ser ? '<b>Reihe</b>: Signal und Rückkopplung liegen an zwei verschiedenen Eingängen des Verstärkers und werden im Eingangskreis als <b>Spannungen</b> voneinander abgezogen (u_ID = u_I − u_F).'
             : '<b>Parallel</b>: Signal und Rückkopplung liegen am selben Knoten und werden als <b>Ströme</b> voneinander abgezogen (i_ID = i_I − i_F).')) +
      '<br>Momentanpolarität (⊕⊖): Die Rückkopplung kommt am Eingang mit umgekehrter Richtung an wie die ursprüngliche Änderung und verkleinert den Netto-Eingang → <b>Gegenkopplung</b>.<br>In der Praxis: ' + I.eg + '. ';
  }
  draw();
})();
