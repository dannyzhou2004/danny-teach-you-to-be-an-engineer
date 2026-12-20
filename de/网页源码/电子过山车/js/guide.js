/* 初学者向导：
   ① 每章第 1 步的"开始之前"：需要先知道什么（可点回对应章节）+ 学完能回答的 3 个问题；
   ② 第一次打开时的"新手指南"（聚光灯一条条讲：卡片、蓝色词、3D 怎么转、软核硬核、电路图、速度……），顶栏"新手指南"可随时再看；
   ③ 电路章节的"图例"：高度、颜色、箭头、斜坡各代表什么（软核换成水路说法）。 */
(function () {
  const $ = id => document.getElementById(id);
  const get = (k, d) => { try { const v = localStorage.getItem('coaster2.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem('coaster2.' + k, JSON.stringify(v)); } catch (e) { } };

  /* [需要先知道（文字, 章号；0 = 本站没有这一章）], [学完能回答] */
  const META = {
    1: [[['Physik aus der Schule: Strom, Spannung, Leiter und Isolatoren', 0]], ['Warum tragen in einem Halbleiter neben Elektronen auch Löcher zum Strom bei?', 'Wie entstehen p-dotierte und n-dotierte Halbleiter?', 'Warum lässt eine Diode Strom nur in eine Richtung fließen?']],
    2: [[['PN-Übergang, Durchlass- und Sperrbetrieb', 1]], ['Wie wandern die Elektronen im Transistor vom Emitter zum Kollektor?', 'Warum kann ein winziger Basisstrom einen viel größeren Kollektorstrom steuern?', 'Wie sehen die drei Bereiche Verstärkung, Sättigung und Sperren aus?']],
    3: [[['PN-Übergang', 1], ['BJT (zum Vergleich)', 2]], ['Am Gate fließt kein Strom – wie steuert es trotzdem den Strom?', 'Wie wird der Kanal „hervorgezogen“? Was ist die Schwellenspannung?', 'Worin unterscheiden sich der Widerstandsbereich und der Konstantstrombereich?']],
    4: [[['Verstärkerbereich und β des Transistors', 2], ['Ohmsches Gesetz U = IR', 0]], ['Wie wird ein kleines Signal „verstärkt“? Woher kommt die zusätzliche Energie?', 'Warum muss der Q-Punkt in der Mitte liegen?', 'Wofür ist der Koppelkondensator da? Wie berechnet man die Verstärkung?']],
    5: [[['Verstärkerschaltungen, Q-Punkt, feste Vorspannung', 4]], ['Warum wandert der Q-Punkt, wenn man den Transistor tauscht oder die Temperatur steigt?', 'Wie halten Spannungsteiler und R_e den Q-Punkt fest?', 'Warum holt C_e die Verstärkung zurück?']],
    6: [[['Emitterschaltung', 4], ['Spannungsteilerbias', 5]], ['Emitterschaltung, Kollektorschaltung, Basisschaltung – welcher Anschluss ist der „gemeinsame“?', 'Warum sind Eingangs- und Ausgangswiderstand wichtig?', 'Wann solltest du den Emitterfolger einsetzen?']],
    7: [[['Einstufige Verstärkerschaltung', 4], ['Einfluss der Temperatur auf den Q-Punkt', 5]], ['Warum entsteht bei der Direktkopplung eine „Nullpunktdrift“?', 'Wie hebt der Differenzverstärker die Drift auf?', 'Was sind Gegentakt, Gleichtakt und Gleichtaktunterdrückung?']],
    8: [[['Differenzverstärker', 7], ['Emitterfolger', 6]], ['Wie funktionieren Stromquelle und Stromspiegel?', 'Aus welchen Stufen besteht ein OPV?', 'Warum wird der OPV mit seiner riesigen Leerlaufverstärkung fast nie ohne Rückkopplung eingesetzt?']],
    9: [[['Koppel- und Überbrückungskondensatoren', 5], ['Kondensatoren: Je höher die Frequenz, desto leichter geht es durch', 0]], ['Warum sinkt die Verstärkung bei zu tiefen und bei zu hohen Frequenzen?', 'Was sind f_L, f_H und der Durchlassbereich?', 'Warum verschlechtert der Millereffekt die hohen Frequenzen?']],
    10: [[['Integrierter OPV und Spannungsfolger', 8], ['Frequenzgang (wird in der zweiten Hälfte gebraucht)', 9]], ['Wie erreicht die Gegenkopplung, dass die Verstärkung nur von Widerständen abhängt?', 'Welche Vorteile bringt die Gegenkopplung, und was kostet sie?', 'Was passiert, wenn die Rückkopplung falsch angeschlossen ist oder zu stark verzögert?']],
    11: [[['Gegenkopplung, virtueller Kurzschluss', 10]], ['Wie berechnest du invertierende und nicht invertierende Verstärker?', 'Wie addierst und subtrahierst du mit einem OPV?', 'Wie verwandeln Integrator und Differenzierer die Wellenform?']],
    12: [[['Frequenzgang', 9], ['OPV-Schaltungen', 11]], ['Warum ändert sich ein RC-Filter, sobald eine Last angeschlossen wird?', 'Was löst ein zusätzlicher OPV (aktiv)?', 'Was ist der Unterschied zwischen Tiefpass, Hochpass und Filter zweiter Ordnung?']],
    13: [[['Mitkopplung und Gegenkopplung', 10], ['Integrator', 11]], ['Was ist der Unterschied zwischen Komparator und Schmitt-Trigger?', 'Wie entstehen Rechteck- und Dreieckwellen von selbst?', 'Welche Bedingungen muss eine Sinusschwingung erfüllen?']],
    14: [[['Emitterfolger', 6], ['Diode', 1]], ['Warum ist der Wirkungsgrad eines Klasse-A-Verstärkers so niedrig?', 'Wie spart der Klasse-B-Gegentakt Strom? Woher kommt die Übergangsverzerrung?', 'Wie beseitigt Klasse AB die Übergangsverzerrung?']],
    15: [[['Einwegwirkung der Diode', 1], ['Zenerdiode, Gegenkopplung', 10]], ['Wie wird aus Wechselspannung Schritt für Schritt eine gleichmäßige Gleichspannung?', 'Was leisten Gleichrichtung, Glättung und Stabilisierung jeweils?', 'Wie bleibt der Ausgang bei Last- oder Netzschwankungen stabil?']],
    16: [[['MOS-Transistor (Gate, U_th, Konstantstrombereich)', 3], ['Verstärkerschaltungen, Q-Punkt, Überbrückungskondensator', 5]], ['Am Gate fließt kein Strom – warum braucht ein MOS-Transistor trotzdem einen Bias?', 'Wie berechnest du mit der Spannungsteiler-Beschaltung den Q-Punkt? Warum verwirfst du eine Wurzel?', 'Wie bestimmt die Steilheit g_m die Verstärkung? Warum ist der Eingangswiderstand so groß?']],
    17: [[['Integrierter OPV, nicht invertierender Verstärker', 8], ['Gegenkopplung, Phasenrand', 10]], ['Warum entstehen Störimpulse auf der Versorgungsleitung? Warum gehört der Abkoppelkondensator direkt an den Versorgungsanschluss?', 'Welches Problem löst der Eingangsschutz, welches der Isolationswiderstand am Ausgang?', 'Bei Einfachversorgung: Wofür ist der Bias zuständig, wofür „Rail-to-Rail“?']],
    18: [[['Verstärkerschaltungen, Arbeitspunkt, Überbrückungskondensator', 5], ['Frequenzgang, Bandbreite', 9]], ['Warum verändert sich die Schaltung, wenn du ein Multimeter oder einen Oszilloskop-Tastkopf anschließt?', 'Wie beeinflussen Tastkopfkompensation, Masseklemme und Bandbreite jeweils welchen Teil der Wellenform?', 'Warum suchst du bei einer defekten Verstärkerplatine in der Reihenfolge „zuerst Versorgung, dann Arbeitspunkt, dann Signal“?']],
    19: [[['Operationsverstärker, Instrumentenverstärker', 11], ['Aktive Filter, RC-Tiefpass', 12]], ['Warum verstärkst du das Millivolt-Signal eines Sensors so, dass es „gerade den ADC-Bereich ausfüllt“?', 'Warum hält ein Tiefpass erster Ordnung 50 Hz nicht fern? Und warum macht die Abtastung aus 900 Hz 100 Hz?', 'Sind mehr Bits automatisch genauer? Wenn die Referenzspannung ein wenig driftet, um wie viel verschiebt sich der Code?']]
  };
  function intro(ch) {
    const m = META[ch]; if (!m) return '';
    const pre = m[0].map(([t, c]) => c && c !== ch ? `<a href="#ch${c}">Kapitel ${c}</a>: ${t}` : t).join('; ');
    return `<details class="intro" open><summary>Bevor du loslegst</summary><div><b>Das solltest du schon kennen:</b> ${pre}. Wenn dir etwas davon neu ist, schau im passenden Kapitel nach oder klick auf die blau markierten Begriffe.</div><div><b>Nach diesem Kapitel kannst du diese Fragen beantworten:</b><ol>${m[1].map(x => `<li>${x}</li>`).join('')}</ol></div></details>`;
  }

  /* ---------- 图例（电路章节） ---------- */
  const LEG = {
    phys: [['Höhe', 'Je höher die Leitung liegt, desto höher ist die Spannung. Die durchsichtige Ebene liegt bei 0 V (Masse). Darunter ist die Spannung negativ.'], ['Farbe', 'Auch die Farbe der Leitung zeigt die Spannung: Blau = niedrig, Grün und Gelb = mittel, Rot = hoch.'],
      ['Durchsichtige Wand', 'Die Wand reicht von der 0-V-Ebene bis zur Leitung. Je höher die Wand, desto höher die Spannung. So kannst du die Spannungen auf einen Blick vergleichen.'],
      ['Orange Pfeile', 'Die Pfeile zeigen die Stromrichtung an. Positive Ladungen fließen in Pfeilrichtung, Elektronen in die Gegenrichtung. Je schneller die Pfeile, desto größer der Strom.'], ['Rampe', 'Am Widerstand fällt Spannung ab. Deshalb ist er als Rampe gezeichnet: Der Strom fließt vom höheren zum niedrigeren Potenzial.'],
      ['Senkrechte Säule', 'Die Spannungsquelle (Batterie) hebt die Ladungen wie ein Aufzug an. Der Pluspol liegt oben.'], ['Anzeige im Hintergrund', 'Oszilloskop: waagerecht die Zeit, senkrecht die Spannung. Blau = Eingang (oft vergrößert, siehe ×100 oben links), Orange = Ausgang.'],
      ['Schaltplan oben links', 'Der Schaltplan zeigt dieselbe Schaltung mit Standardsymbolen. Jedes Bauteil entspricht einem in der 3D-Ansicht. Neue Bauteile blinken bei jedem Schritt kurz auf.']],
    easy: [['Höhe', 'Je höher das Rohr, desto höher der Wasserstand (Wasserdruck) und damit die Spannung. Die durchsichtige Ebene ist der „Meeresspiegel“ (0 V).'], ['Steigrohr', 'Die durchsichtige blaue „Wasserwand“ unter dem Rohr reicht vom Meeresspiegel bis zum Rohr. Je höher die Wand, desto höher der Wasserstand an dieser Stelle.'],
      ['Wassertropfen', 'Die Tropfen zeigen Stromrichtung und Stromstärke an. Je schneller sie fließen, desto größer der Strom.'], ['Enges Rohr', 'Ein Widerstand ist wie ein enges Rohr. Beim Durchfließen fällt der Wasserstand ab, deshalb ist das Rohr als Rampe gezeichnet.'],
      ['Wasserpumpe', 'Die Spannungsquelle ist eine Pumpe, die das Wasser anhebt.'], ['Gummimembran', 'Kondensator: Wasser kommt nicht durch (Gleichstrom wird gesperrt). Die Membran kann sich aber hin und her wölben (Wechselstrom kann fließen).'], ['Ventil', 'Bipolartransistor: Ein kleiner Wasserstrom schaltet einen großen Wasserstrom.'],
      ['Anzeige im Hintergrund', 'Der Wasserstandsschreiber entspricht dem Oszilloskop. Waagerecht siehst du die Zeit, senkrecht den Wasserstand. Blau = Eingang, Orange = Ausgang.']]
  };
  let legBox = null, legLevel = 'phys';
  function legendHTML() { return `<button class="lx" type="button" aria-label="Schließen">×</button><b class="lh">${legLevel === 'easy' ? 'Legende zur Wasseransicht' : 'Legende zur 3D-Ansicht'}</b><dl>${LEG[legLevel].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><div class="lt">Zieh mit der linken Maustaste zum Drehen, zoome mit dem Mausrad und verschiebe die Ansicht mit der rechten Maustaste oder mit Shift + Ziehen. Ein Doppelklick bringt dich zur Sicht dieses Schritts zurück.</div>`; }
  function legendShow(on) {
    if (!legBox) return; legBox.hidden = !on; const b = $('bLeg'); if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) { legBox.innerHTML = legendHTML(); if (window.Gloss) Gloss.linkify(legBox, new Set()); }
  }
  function mountLegend(circ) {
    if (!circ) return;
    const tb = document.querySelector('.tb'); const b = document.createElement('button'); b.className = 'btn'; b.id = 'bLeg'; b.type = 'button'; b.textContent = 'Legende'; b.title = 'Was Höhe, Farben und Pfeile bedeuten'; b.setAttribute('aria-pressed', 'false');
    tb.prepend(b); legBox = document.createElement('aside'); legBox.id = 'legend'; legBox.hidden = true; document.body.appendChild(legBox);
    b.onclick = () => legendShow(legBox.hidden);
    legBox.addEventListener('click', e => { if (e.target.closest('.lx')) legendShow(false); });
  }

  /* ---------- 新手指南（聚光灯） ---------- */
  function tourSteps(circ, level) {
    return [
      ['#card', 'Erklärkarte', 'Jeder Schritt beginnt mit einer <b>Frage</b>. Such die Antwort in der Ansicht. Klick danach auf <b>„Weiter“</b> oder nutze die Pfeiltasten ← →. Lange Karten kannst du scrollen. Die Schaltflächen bleiben unten.'],
      ['#cTxt .term', 'Blau unterstrichene Begriffe sind anklickbar', 'Ein Klick öffnet eine einfache Erklärung. Blaue Begriffe darin kannst du ebenfalls anklicken. <b>Schlag unbekannte Begriffe direkt nach</b>, wann immer du sie brauchst.'],
      ['#stage', '3D-Ansicht', 'Zieh mit der linken Maustaste zum Drehen, zoome mit dem Mausrad und verschiebe die Ansicht mit der rechten Maustaste. Mit einem <b>Doppelklick</b> kehrst du zur Sicht dieses Schritts zurück.', 'center'],
      ['#lvl', 'Soft-Core / Hard-Core', circ ? 'Soft-Core erklärt die Schaltung mit <b>Wasserrohren</b> (Wasserstand = Spannung, Wasserfluss = Strom). Hard-Core zeigt die echte Schaltung. Beide Ansichten nutzen dieselbe Simulation. Du kannst jederzeit wechseln. Probier für den Einstieg zuerst Soft-Core.' : 'Soft-Core zeigt dir das Prinzip mit <b>Murmeln</b>. In Hard-Core siehst du die Physik dahinter. Beide Ansichten zeigen dieselbe Simulation, und du kannst jederzeit wechseln. Probier für den Einstieg zuerst Soft-Core.'],
      circ && ['#schem', 'Schaltplanfenster', 'Der Schaltplan zeigt dieselbe Schaltung mit Standardsymbolen. Jedes Bauteil entspricht einem in der 3D-Ansicht. Neue Bauteile blinken bei jedem Schritt kurz auf.Klick zum Vergrößern darauf. Oben rechts kannst du den fertigen Schaltplan des Kapitels einblenden.'],
      circ && ['#legend', 'Legende', 'Hier steht, was <b>Höhe, Farben und Pfeile</b> in der 3D-Ansicht bedeuten. Über <b>„Legende“</b> oben kannst du sie jederzeit wieder öffnen.'],
      ['#secs', 'Kapitelabschnitte', 'Du kannst direkt zu einem Abschnitt springen. Am Ende vieler Abschnitte findest du einen <b>Experimentierbereich</b>. Probier dort die Regler aus.'],
      ['.qbtns', 'Kapitel-Quiz und Glossar', 'Nach einem Kapitel kannst du 4 Quizfragen beantworten. Wenn du einen Begriff vergessen hast, such ihn im Glossar.'],
      ['.gspd', 'Wiedergabegeschwindigkeit', 'Die Animation läuft zu schnell? Zieh den Regler auf ein langsameres Tempo.'],
      ['#bHelp', 'Jederzeit wieder öffnen', 'Hier kannst du diese Anleitung jederzeit wieder öffnen. Viel Spaß beim Lernen!']
    ].filter(Boolean);
  }
  let tourEl = null;
  function tour(circ, level) {
    if (tourEl) tourEl.remove();
    const steps = tourSteps(circ, level).filter(s => { if (s[0] === '#legend') return !!legBox; const el = document.querySelector(s[0]); return el && el.getClientRects().length; });
    let i = 0;
    tourEl = document.createElement('div'); tourEl.id = 'tour'; tourEl.innerHTML = '<div class="tdim"></div><div class="tspot"></div><div class="tbub" role="dialog" aria-live="polite"></div>'; document.body.appendChild(tourEl);
    const dim = tourEl.querySelector('.tdim'), spot = tourEl.querySelector('.tspot'), bub = tourEl.querySelector('.tbub');
    function show() {
      const [sel, h, t, mode] = steps[i]; if (sel === '#legend') legendShow(true); const el = document.querySelector(sel), r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
      let x = r.left, y = r.top, w = r.width, hh = r.height;
      if (mode === 'center') { w = Math.min(W * 0.4, 520); hh = Math.min(H * 0.4, 360); x = W * 0.62 - w / 2; y = H * 0.48 - hh / 2; }
      const p = 6; Object.assign(spot.style, { left: x - p + 'px', top: y - p + 'px', width: w + 2 * p + 'px', height: hh + 2 * p + 'px' });
      dim.style.clipPath = `path(evenodd, 'M0 0H${W}V${H}H0Z M${x - p} ${y - p}h${w + 2 * p}v${hh + 2 * p}h${-(w + 2 * p)}Z')`;
      bub.innerHTML = `<div class="tk">Erste Schritte · ${i + 1} / ${steps.length}</div><b class="th">${h}</b><div>${t}</div><div class="tnav"><button class="btn" type="button" data-a="skip">Überspringen</button>${i ? '<button class="btn" type="button" data-a="prev">Zurück</button>' : ''}<button class="btn pri" type="button" data-a="next">${i === steps.length - 1 ? 'Loslegen' : 'Weiter'}</button></div>`;
      const bw = Math.min(340, W - 24), bh = bub.offsetHeight || 180; let bx, by;
      if (x + w + 16 + bw < W) { bx = x + w + 16; by = Math.min(Math.max(12, y), H - bh - 12); }
      else if (x - 16 - bw > 0) { bx = x - 16 - bw; by = Math.min(Math.max(12, y), H - bh - 12); }
      else { bx = Math.min(Math.max(12, x), W - bw - 12); by = y + hh + 16 + bh < H ? y + hh + 16 : Math.max(12, y - 16 - bh); }
      Object.assign(bub.style, { left: bx + 'px', top: by + 'px', width: bw + 'px' });
    }
    function end() { tourEl.remove(); tourEl = null; put('tour', 1); if (circ) put('tourC', 1); removeEventListener('resize', show); removeEventListener('keydown', key, true); }
    function key(e) { if (e.key === 'Escape') { end(); e.stopPropagation(); } else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.stopPropagation(); e.preventDefault(); next(); } else if (e.key === 'ArrowLeft') { e.stopPropagation(); e.preventDefault(); if (i) { i--; show(); } } }
    function next() { if (i === steps.length - 1) end(); else { i++; show(); } }
    tourEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (a === 'skip') end(); else if (a === 'prev') { i--; show(); } else next(); });
    addEventListener('resize', show); addEventListener('keydown', key, true);
    show();
  }

  window.Guide = {
    intro,
    mount(ch, circ, level) {
      legLevel = level === 'easy' ? 'easy' : 'phys';
      mountLegend(circ);
      const tb = document.querySelector('.tb'); const h = document.createElement('button'); h.className = 'btn'; h.id = 'bHelp'; h.type = 'button'; h.textContent = 'Erste Schritte'; tb.appendChild(h);
      h.onclick = () => tour(circ, legLevel);
      /* 第一次来（或第一次进电路章节）自动放一遍；自动化测试时不放 */
      const auto = !navigator.webdriver && (circ ? !get('tourC', 0) : !get('tour', 0));
      if (auto) setTimeout(() => tour(circ, legLevel), 900);
    },
    setLevel(level) { legLevel = level === 'easy' ? 'easy' : 'phys'; if (legBox && !legBox.hidden) legendShow(true); },
    tour, legend: legendShow
  };
})();
