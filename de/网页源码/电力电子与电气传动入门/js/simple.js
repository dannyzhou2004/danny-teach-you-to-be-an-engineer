/* 软核专用：5 个进阶图的"简化版"。每个只有一个滑块、两三根比例条和一句话，逻辑和硬核进阶图一致。
   硬核里这些块是隐藏的（.soft-only），进阶图在软核里是隐藏的（.adv）。 */
(function () {
  let uid = 0;
  function build(before, o) {
    const target = [...document.querySelectorAll('.w.adv')].find(w => (w.querySelector('h3') || {}).textContent.startsWith(before));
    if (!target) return;
    const id = 'sx' + (uid++);
    const box = document.createElement('div');
    box.className = 'w soft-only';
    box.innerHTML = `<h3>${o.title}<span class="tag b">Vereinfachte Version</span></h3>
      <div class="why3"><p><b>Wozu brauchst du es:</b>${o.why[0]}</p><p><b>Was es kann:</b>${o.why[1]}</p><p><b>Wo es vorkommt:</b>${o.why[2]}</p></div>
      <p class="ana soft"><b>Bildlich gesagt:</b>${o.ana}</p>
      <div class="ctls" id="${id}c"></div><div id="${id}b"></div><div class="take" id="${id}t"></div>
      <p class="cap">Für die vollständigen Kurven und Formeln wechsle in den Modus „Formeln, Herleitung, Beispiele“.</p>`;
    target.parentNode.insertBefore(box, target);
    const s = U.controls(document.getElementById(id + 'c'), id, [o.ctl], draw);
    function draw() {
      const r = o.calc(s[o.ctl.k]);
      document.getElementById(id + 'b').innerHTML = r.rows.map(x => `<div style="display:grid;grid-template-columns:11em minmax(0,1fr) 5em;gap:8px;align-items:center;margin:8px 0"><span>${x.l}</span><div style="height:20px;background:var(--panel);border:1px solid var(--line,#8884)"><div style="height:100%;width:${Math.max(0, Math.min(1, x.v / (x.max || 1))) * 100}%;background:var(--${x.c || 'blue'})"></div></div><b>${x.t}</b></div>`).join('');
      document.getElementById(id + 't').innerHTML = r.say;
    }
    draw();
  }
  const pc = v => (v * 100).toFixed(0) + ' %';

  /* ch2 换相重叠 */
  build('Kommutierungsüberlappung', {
    title: 'Die Übergabezeit beim Wachwechsel',
    why: ['Bisher wurde angenommen, dass der „Schichtwechsel“ sofort abgeschlossen ist – aber ein Wasserrohr hat Trägheit, der Wasserstrom kann nicht von jetzt auf gleich umschwenken.', 'Der Wechsel dauert eine kurze Übergabezeit: Währenddessen sind altes und neues Tor zugleich offen, die obere und untere Sammelleitung sind kurzgeschlossen, und an der Druckdifferenz entsteht eine Lücke.', 'Alltag: Beim Einschalten von Schweißgeräten oder Ladestationen flackern die Lampen im selben Netz leicht<br>Fabrik / Praxis: Die Ausgangsspannung großer Gleichrichter sinkt mit steigender Last, die Netzspannungskurve bekommt eine Beule'],
    ana: 'Bei der Übergabe zweier Torwächter ist das alte Tor noch nicht zu und das neue schon offen; das Wasser drückt von beiden Seiten. Je schwerfälliger das Rohr (größere Trägheit) und je heftiger der Strom, desto länger die Übergabe und desto größer die Lücke.',
    ctl: { k: 'x', label: 'Trägheit × Wasserstrom (in Prozent der idealen Druckdifferenz)', min: 0, max: 0.2, step: 0.005, v: 0.05, fmt: pc },
    calc: x => ({ rows: [{ l: 'Ideale mittlere Druckdifferenz', v: 1, max: 1, t: '100 %' }, { l: 'Tatsächliche mittlere Druckdifferenz', v: 1 - x, max: 1, t: pc(1 - x), c: x > 0.1 ? 'red' : 'blue' }], say: x === 0 ? 'Keine Trägheit: Die Übergabe ist sofort fertig, die Druckdifferenz entspricht genau dem Idealwert.' : `Die Übergabe zieht sich hin, die Druckdifferenz fehlt um <b>${pc(x)}</b>. Je größer die Trägheit und je heftiger der Wasserstrom, desto größer die Lücke – und zwar proportional.` })
  });

  /* ch4 SVPWM */
  build('Raumzeigermodulation', {
    title: 'Kluge Schaltkombinationen holen 15 % mehr Druck heraus',
    why: ['Das gewöhnliche „Rasterverfahren“ nutzt nur einen Teil des Turmdrucks, der Rest geht verloren.', 'Mit der klugen Kombinationsmethode verteilt man die Zeit direkt auf die 8 Schaltzustände und holt etwa 15 % mehr Druck heraus.', 'Alltag: Der Motorregler eines Elektroautos lässt den Motor auch bei gleicher Zwischenkreisspannung schneller drehen<br>Fabrik / Praxis: Frequenzumrichter, Servoregler, Photovoltaik-Wechselrichter'],
    ana: 'Das gewöhnliche Verfahren hat eine Obergrenze für die Drucktiefe. Das kluge Verfahren staffelt die Schaltzeiten der drei Ventile und kommt etwas tiefer – weiterhin ganz gleichmäßig.',
    ctl: { k: 'x', label: 'Gewünschter Druck (in Prozent der Obergrenze des gewöhnlichen Verfahrens)', min: 0.5, max: 1.2, step: 0.01, v: 0.9, fmt: pc },
    calc: x => ({ rows: [{ l: 'Gewünschter Druck', v: x, max: 1.2, t: pc(x), c: 'gold' }, { l: 'Das gewöhnliche Verfahren liefert', v: Math.min(x, 1), max: 1.2, t: pc(Math.min(x, 1)), c: x > 1 ? 'red' : 'blue' }, { l: 'Das kluge Verfahren liefert', v: Math.min(x, 1.1547), max: 1.2, t: pc(Math.min(x, 1.1547)), c: x > 1.1547 ? 'red' : 'blue' }], say: x <= 1 ? 'Diesen Druck liefern beide Verfahren.' : x <= 1.1547 ? '<b>Nur das kluge Verfahren schafft das.</b> Genau dieser Bereich sind die zusätzlichen 15 %.' : 'Keines der beiden Verfahren schafft das: Es liegt über der Grenze des Turms selbst (115.5 % der gewöhnlichen Obergrenze).' })
  });

  /* ch6 调压区和弱磁区 */
  build('Betriebsbereich', {
    title: 'Je schneller du fährst, desto weniger Kraft pro Tritt',
    why: ['Ist die Batteriespannung am Anschlag, kann sie nicht weiter steigen – aber du willst noch schneller fahren.', 'Über der „Eckdrehzahl“ hilft ein höherer Gang (Feldschwächung) weiter: Die Kraft pro Tritt sinkt, „Kraft × Geschwindigkeit“ bleibt gleich.', 'Alltag: Bei hoher Geschwindigkeit wird das E-Bike schwächer<br>Fabrik / Praxis: Werkzeugmaschinenspindeln und Wickler brauchen genau diesen Bereich'],
    ana: 'Im kleinen Gang ist die Kraft pro Tritt groß, die Beine drehen sich langsam. Im hohen Gang ist jeder Tritt leichter, aber eine Kurbelumdrehung bringt dich weiter. Die „Leistung“ der Batterie ist am Ende – schnell und kräftig geht nicht gleichzeitig.',
    ctl: { k: 'x', label: 'Geschwindigkeit (Vielfaches der Eckdrehzahl)', min: 0.1, max: 2, step: 0.05, v: 1.5, fmt: v => v.toFixed(2) + ' ×' },
    calc: x => { const F = x <= 1 ? 1 : 1 / x, P = x <= 1 ? x : 1; return { rows: [{ l: 'Maximale Kraft pro Tritt', v: F, max: 1, t: pc(F), c: 'red' }, { l: 'Kraft × Geschwindigkeit (Leistung)', v: P, max: 1, t: pc(P), c: 'blue' }], say: x <= 1 ? '<b>Niedriger Gang (unter der Eckdrehzahl):</b> Die Kraft pro Tritt wird voll genutzt; je höher die Geschwindigkeit, desto größer ist die abgegebene „Kraft × Geschwindigkeit“.' : '<b>Hoher Gang (über der Eckdrehzahl):</b> Nach dem Hochschalten bleibt „Kraft × Geschwindigkeit“ gleich; je schneller, desto kleiner die Kraft pro Tritt.' }; }
  });

  /* ch9 功率流 */
  build('Leistungsfluss', {
    title: 'Wie viel langsamer das Boot als der Wind ist, so viel Kraft geht verloren',
    why: ['Nur an der Schubkurve siehst du nicht, wohin die Kraft des Windes tatsächlich geht.', 'Die Kraft des Windes teilt sich auf: Ein Teil treibt das Boot an, ein Teil geht am Segel verloren. Je langsamer das Boot als der Wind, desto mehr geht verloren.', 'Alltag: Bei niedriger Drehzahl arbeitet der Motor mit schlechtem Wirkungsgrad und wird leicht heiß<br>Fabrik / Praxis: Bei der Gegenstrombremsung wird der Läufer extrem heiß; Energieberechnung von Windkraftanlagen'],
    ana: 'Die Gesamtkraft des Windes auf das Segel ist fest. Je näher das Boot an die Windgeschwindigkeit herankommt, desto mehr bekommt es ab; je fester das Boot festgebunden ist, desto vollständiger wird die Windkraft am Segel zu Wärme.',
    ctl: { k: 'x', label: 'Wie viel langsamer das Boot als der Wind (Schlupf)', min: 0, max: 1, step: 0.01, v: 0.05, fmt: pc },
    calc: x => ({ rows: [{ l: 'Gesamtkraft des Windes am Segel', v: 1, max: 1, t: '100 %', c: 'gold' }, { l: 'Treibende Kraft für das Boot', v: 1 - x, max: 1, t: pc(1 - x), c: 'blue' }, { l: 'Am Segel als Wärme verloren', v: x, max: 1, t: pc(x), c: 'red' }], say: x < 0.1 ? 'Boot und Wind sind fast gleich schnell: Die Kraft treibt das Boot an, der Wirkungsgrad ist hoch.' : x < 0.5 ? 'Das Boot ist deutlich langsamer; ein Teil der Kraft geht am Segel verloren.' : 'Das Boot ist fast festgebunden: Der größte Teil der Kraft geht als Wärme verloren. Deshalb ist diese Art der Drehzahlstellung bei niedriger Drehzahl so verschwenderisch.' })
  });

  /* ch10 电流圆与电压圆（表贴式，ψ/L = I_max，与硬核图同一组参数：基速处 id = 0、iq = I_max） */
  build('dq-Ebene', {
    title: 'Die Kraft des Menschen ist begrenzt, und der Schwung des Hundes zieht dagegen',
    why: ['In jedem Augenblick musst du entscheiden: Wie ziehst du an der Leine, um möglichst viel zu ziehen, ohne die eigene Kraft zu überschreiten?', 'Die Kraft des Menschen hat eine Obergrenze (Stromkreis); je schneller der Hund läuft, desto größer sein Zug und desto kleiner der Kreis der verfügbaren Kraft (Spannungskreis). Beide Grenzen müssen eingehalten werden.', 'Alltag: Auch bei hoher Geschwindigkeit bleibt das Elektroauto kräftig<br>Fabrik / Praxis: MTPA- und Feldschwächung-Kennfelder in der Steuerung von Elektrofahrzeugen'],
    ana: 'Langsam kann der Mensch seine ganze Kraft für die Fracht einsetzen. Läuft der Hund schnell, zieht sein eigener Zug gegen ihn; ein Teil der Kraft muss die Leine „nach hinten“ halten, um den Zug auszugleichen, und die eigentliche Zugkraft für die Fracht wird kleiner.',
    ctl: { k: 'x', label: 'Geschwindigkeit des Hundes (Vielfaches der Eckdrehzahl)', min: 0.2, max: 3, step: 0.05, v: 2, fmt: v => v.toFixed(2) + ' ×' },
    calc: x => { const r = 141.42 / Math.max(x, 1); let id = 0, iq = 100; if (x > 1) { id = Math.min(100, (20000 - r * r) / 200); iq = Math.sqrt(Math.max(0, 10000 - id * id)); } return { rows: [{ l: 'Kraft für die Fracht', v: iq, max: 100, t: iq.toFixed(0) + ' %', c: 'blue' }, { l: 'Kraft zum „Zurückhalten“', v: id, max: 100, t: id.toFixed(0) + ' %', c: 'gold' }], say: x <= 1 ? '<b>Langsam:</b> Der Zug des Hundes ist noch klein; die ganze Kraft wird für die Fracht genutzt, nichts muss zurückgehalten werden.' : `<b>Schnell:</b> Der Zug des Hundes arbeitet dagegen; ${id.toFixed(0)} % der Kraft werden zum „Zurückhalten“ gebraucht, für die Fracht bleiben nur ${iq.toFixed(0)} %.` }; }
  });
})();
