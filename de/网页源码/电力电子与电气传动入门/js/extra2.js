/* 补充知识点（第三批）：变频器整机、驱动与保护、传感器与采样。依赖 extra.js 里的 X。 */

/* ===== 拆开一台变频器（第 4 章） ===== */
(function () {
  const BL = [
    { k: 'grid', t: 'Netz 3~ 400 V', h: 'Drehstromnetz 400 V, 50 Hz (verkettete Spannung als Effektivwert). Nach der Gleichrichtung ergibt sich eine Zwischenkreisspannung von etwa 1,35 × 400 ≈ 540 V.', s: 'Der Wasserturm: die Versorgung (das Netz).' },
    { k: 'line', t: 'Netzdrossel / Filter', h: 'Eine Induktivität in der Zuleitung (und ein EMV-Filter). Sie verbreitert die schmalen Stromimpulse der Gleichrichterbrücke, verringert die Oberschwingungen (Kapitel 2) und dämpft Netztransienten.', s: 'Ein Pufferstück im Zulaufrohr, damit das Wasser nicht stoßweise hereinprasselt.' },
    { k: 'rect', t: 'Gleichrichterbrücke (6 Dioden)', h: 'Ungesteuerte Drehstrombrücke (Kapitel 2, B6): Sie macht aus Wechselspannung pulsierende Gleichspannung, aber nur in eine Richtung – deshalb kann sie <b>nicht ins Netz zurückspeisen</b>.', s: 'Eine Gruppe von Rückschlagventilen: Wasser fließt nur vom Turm in den Tank, nicht zurück.' },
    { k: 'pre', t: 'Vorladewiderstand + Bypass-Schütz', h: 'Beim Einschalten ist der Zwischenkreiskondensator leer – wie ein Kurzschluss, der Strom wäre riesig. Erst wird über den Widerstand langsam geladen, bis etwa 540 V erreicht sind (üblich sind über etwa 80 %), dann schließt das Schütz und überbrückt den Widerstand. Bleibt die Vorladung unvollständig, meldet der Umrichter <b>Unterspannung</b> oder begrenzt den Betrieb.', s: 'Einen leeren Tank auf einmal zu füllen sprengt die Rohre; erst mit kleinem Hahn langsam füllen, dann ganz aufdrehen.' },
    { k: 'cap', t: 'Zwischenkreiskondensator (Elektrolytkondensator)', h: 'Er hält die Zwischenkreisspannung stabil, liefert die Impulsströme für die Wechselrichterbrücke und puffert beim Bremsen. Seine Energie ist klein: 1 mF nimmt von 540 V auf 700 V nur etwa 99 J zusätzlich auf – deshalb braucht eine Last mit großer Trägheit zum Bremsen einen Bremswiderstand oder Rückspeisung. Elektrolytkondensatoren mögen keine Hitze und altern; sie sind das häufigste Verschleißteil im Umrichter.', s: 'Ein großer Wassertank: Er hält den Druck ruhig. Der Tank ist nicht groß, auf einmal passt nicht viel hinein.' },
    { k: 'brake', t: 'Bremschopper + Bremswiderstand', h: 'Beim Bremsen des Motors steigt die Zwischenkreisspannung; über einem eingestellten Wert (bei 400-V-Geräten üblich etwa 780 V) schaltet der Bremschopper durch und verheizt die überschüssige Energie im Widerstand, die Spannung fällt zurück. Ohne ihn meldet der Umrichter bei zu schnellem Bremsen <b>Überspannung</b>.', s: 'Ein Überlauf am Tank: Ist zu viel Wasser drin, wird er geöffnet und das überschüssige Wasser abgelassen.' },
    { k: 'inv', t: 'Wechselrichterbrücke (6 IGBTs)', h: 'Zweipunkt-Wechselrichter (Kapitel 4): PWM macht aus der Zwischenkreis-Gleichspannung eine Drehstromspannung mit veränderbarer Amplitude und Frequenz. Hier entsteht im Umrichter die meiste Wärme – Datenblatt und Kühlung sind wichtig.', s: 'Drei Dreiwegeventile schalten schnell um und erzeugen einen Wasserstrom mit einstellbarer Stärke und Taktung.' },
    { k: 'ctrl', t: 'Steuerplatine (Stromregler, Drehzahlregler, Schutz)', h: 'Sie fährt den Strom- und den Drehzahlregler (Kapitel 7) und erzeugt die PWM-Signale; gleichzeitig misst sie Zwischenkreisspannung, Phasenströme (und Drehgeber) und sperrt die Impulse, wenn Überstrom, Überspannung, Unterspannung oder Übertemperatur auftreten.', s: 'Das Gehirn: Es beobachtet Druck und Durchfluss und entscheidet laufend, welches Ventil zu öffnen ist.' },
    { k: 'motor', t: 'Motor (+ Drehgeber)', h: 'Der Motor wandelt elektrische in mechanische Energie; beim Bremsen wird er umgekehrt zum Generator und speist die Bewegungsenergie in den Zwischenkreis zurück. Der Drehgeber meldet Drehzahl und Lage an die Steuerplatine.', s: 'Das Wasserrad: Es wird vom Wasser angetrieben und schiebt beim Bremsen das Wasser zurück.' }
  ];
  const J = 'M Zwischenkreiskondensator 1 mF von 540 V auf 700 V';
  X.block('ch4', {
    id: 'x-drive', title: 'Gesamtbild: Schraub einen Umrichter auf und schau hinein',
    why3: ['Aufbau eines Umrichters', ['Die letzten Kapitel haben Gleichrichtung, Zwischenkreis, Wechselrichter, Bremsen und Steuerung einzeln behandelt – aber wie sind sie in einem Umrichter verbunden? Am ersten Tag im Praktikum bekommst du nur eine Kiste.', 'Du kennst die einzelnen Bauteile, jetzt willst du sehen, wie sie zu einer Maschine zusammengesetzt sind.'], ['Zeichne den Weg „AC–DC–AC“ als Energiepfad: Netz → Gleichrichterbrücke → Zwischenkreiskondensator → Wechselrichterbrücke → Motor, daneben Vorladung, Bremse und Steuerplatine. Klick auf jeden Block und du erfährst, was er tut und woran du ihn im Fehlerfall erkennst.', 'Ein Wasserweg: Wasserturm → Rückschlagventil → großer Tank → Dreiwegeventil → Wasserrad, daneben ein kleiner Hahn (Vorladung), ein Überlauf (Bremse) und das Gehirn (Steuerung).'], ['Alltag: Steuerplatinen von Inverter-Klimaanlagen und -Kühlschränken<br>', 'Werk / Anlage: Umrichter an Ventilatoren, Pumpen, Förderbändern, Kränen; Fehlercodes OC, OV, UV sind Meldungen genau dieser Blöcke']],
    how: 'Wechsle zwischen „Motor“ und „Bremsen“ und sieh dir die Richtung des Energieflusses an (goldene Punkte). Klick auf einen Block unten und lies seine Aufgabe. Die Gleichrichterbrücke besteht aus Dioden, deshalb kann beim Bremsen keine Energie ins Netz zurück – sie geht nur in Zwischenkreiskondensator und Bremswiderstand.',
    ana: 'Das Netz ist der Wasserturm, der Gleichrichter das Rückschlagventil, der Zwischenkreiskondensator der Tank, der Wechselrichter das Dreiwegeventil, der Motor das Wasserrad. Beim Bremsen drückt das Wasserrad das Wasser in den Tank zurück. Ist der Tank voll, wird es am Überlauf abgelassen.',
    html: p => `<div class="chips" id="${p}m"></div><div class="plot" id="${p}f"></div><div class="plate"><div class="plate-g" id="${p}g">${BL.map(b => `<button type="button" data-k="${b.k}" aria-pressed="${b.k === 'cap'}">${b.t}</button>`).join('')}</div><div class="plate-x" id="${p}x"></div></div>`,
    init: p => {
      let mode = 'm', sel = 'cap', ph = 0;
      const g = document.getElementById(p + 'g'), box = document.getElementById(p + 'x');
      const show = k => { sel = k; const x = BL.find(b => b.k === k); box.innerHTML = `<p class="hard"><b>${x.t}</b>: ${x.h}</p><p class="soft"><b>${x.t}</b>: ${x.s}</p>`; g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); cv.redraw(); };
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); });
      U.chips(document.getElementById(p + 'm'), [{ k: 'm', label: 'Motor (beschleunigen, Last ziehen)' }, { k: 'b', label: 'Bremsen (verzögern, Last ablassen)' }], k => { mode = k; cv.redraw(); }, 'm');
      const C = U.C, NODE = [['grid', 'Netz', .1], ['rect', 'Gleichrichter', .3], ['cap', 'Zwischenkreis', .5], ['inv', 'Wechselrichter', .7], ['motor', 'Motor', .9]];
      const cv = U.canvas(document.getElementById(p + 'f'), w => w < 480 ? 210 : 190, o => {
        const ctx = o.ctx, w = o.w, y0 = 62, bw = Math.min(62, w * .15), bh = 40, px = f => w * f;
        ctx.save(); ctx.font = '700 13px ' + U.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const rect = (k, x, y, t, wd) => { const on = k === sel; ctx.fillStyle = C.panel; ctx.strokeStyle = on ? C.gold : C.line; ctx.lineWidth = on ? 4 : 2; ctx.beginPath(); ctx.rect(x - (wd || bw) / 2, y - bh / 2, wd || bw, bh); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillText(t, x, y); };
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(px(NODE[i][2]) + bw / 2, y0); ctx.lineTo(px(NODE[i + 1][2]) - bw / 2, y0); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(px(.5), y0 + bh / 2); ctx.lineTo(px(.5), y0 + 62); ctx.stroke();
        NODE.forEach(n => rect(n[0], px(n[2]), y0, n[1]));
        rect('brake', px(.5), y0 + 82, 'Bremswiderstand', bw + 20);
        rect('pre', px(.39), y0 - 40, 'Vorladung', 44); rect('line', px(.2), y0 - 40, 'Drossel', 54);
        rect('ctrl', px(.7), y0 + 82, 'Steuerplatine', bw + 6);
        ctx.setLineDash([4, 4]); ctx.strokeStyle = C.mut; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px(.7), y0 + bh / 2); ctx.lineTo(px(.7), y0 + 62); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px(.7) + bw / 2 + 4, y0 + 82); ctx.lineTo(px(.9), y0 + 82); ctx.lineTo(px(.9), y0 + bh / 2); ctx.stroke(); ctx.setLineDash([]);
        /* 能量小点 */
        const pts = mode === 'm' ? [[.1, y0], [.9, y0]] : null;
        ctx.fillStyle = C.gold;
        if (mode === 'm') { for (let i = 0; i < 9; i++) { const f = ((i / 9 + ph) % 1); ctx.beginPath(); ctx.arc(px(.1 + .8 * f), y0, 4.5, 0, 7); ctx.fill(); } }
        else { for (let i = 0; i < 5; i++) { const f = ((i / 5 + ph) % 1); ctx.beginPath(); ctx.arc(px(.9 - .4 * f), y0, 4.5, 0, 7); ctx.fill(); } for (let i = 0; i < 3; i++) { const f = ((i / 3 + ph) % 1); ctx.beginPath(); ctx.arc(px(.5), y0 + bh / 2 + 4 + f * 40, 4.5, 0, 7); ctx.fill(); } }
        ctx.fillStyle = C.mut; ctx.font = '600 12px ' + U.FONT; ctx.textAlign = 'left';
        ctx.fillText(mode === 'm' ? 'Energie: Netz → Motor' : 'Energie: Motor → Zwischenkreis → Bremswiderstand (nicht ins Netz)', 8, o.h - 8);
        ctx.restore();
      });
      show('cap');
      App.anim('ch4', dt => { if (App.reduced) return; ph = (ph + dt * 0.35) % 1; cv.redraw(); });
    },
    guess: { q: 'Lässt der Motor eine Last ablassen, arbeitet er als Generator. Geht diese Energie über die Gleichrichterbrücke ins Netz zurück?', opts: ['Ja, die Gleichrichterbrücke ist bidirektional', 'Nein, die Diodenbrücke ist unidirektional, die Energie geht nur in Zwischenkreiskondensator und Bremswiderstand', 'Ja, aber erst über den Vorladewiderstand'], a: 1, why: 'Dioden leiten nur in eine Richtung, deshalb kann die Energie nur im Zwischenkreiskondensator gespeichert werden; reicht er nicht, wird sie im Bremswiderstand verheizt – oder du nimmst einen Umrichter mit Rückspeisefähigkeit („Aktiver Frontend“).' },
    tr: [['Auf „Bremsen“ schalten und die Richtung der goldenen Punkte ansehen', 'Die Punkte starten am Motor, laufen über die Wechselrichterbrücke zum Zwischenkreis und dann nach unten in den Bremswiderstand; kein Punkt läuft nach links zurück ins Netz.'], ['Auf „Zwischenkreiskondensator“ klicken und die Erklärung lesen', '1 mF nimmt von 540 V auf 700 V nur 99 J mehr auf; ein Antrieb mit Trägheitsmoment 0,5 kg·m² bei 1500 r/min hat etwa 6,2 kJ mechanische Energie – der Kondensator schafft davon nur etwa 1,6 %.']],
    ex: ['Reicht der Kondensator für die Bremsenergie?', 'Ein Antrieb hat umgerechnet J = 0,5 kg·m² und wird von 1500 r/min bis zum Stillstand abgebremst; der Zwischenkreiskondensator hat 1 mF, die Zwischenkreisspannung darf von 540 V auf 700 V steigen. Gesucht: Bewegungsenergie, vom Kondensator aufnehmbare Energie und der Anteil, der im Widerstand verheizt werden muss.', ['ω = 2π × 1500/60 = 157,1 rad/s; Bewegungsenergie W = ½ J ω² = ½ × 0,5 × 157,1² = 6168 J.', 'Kondensatoraufnahme: ΔW = ½ C (U₂² − U₁²) = ½ × 10⁻³ × (700² − 540²) = 99 J, nur 1,6 %.', 'Der Rest 6168 − 99 ≈ 6070 J (etwa 98 %) muss im Bremswiderstand verheizt oder über eine Rückspeiseeinheit ins Netz zurückgeführt werden. (Reibung und Motorverluste vernachlässigt.)']]
  });
  X.mis('ch4', ['<b>Missverständnis: Ein Umrichter kann die Bremsenergie des Motors ins Netz zurückspeisen.</b>Bei einem normalen Umrichter besteht der Eingang aus einer Dioden-Gleichrichterbrücke und ist unidirektional; zum Zurückspeisen brauchst du einen Bremswiderstand (verheizen) oder einen rückspeisefähigen Umrichter mit aktivem Frontend.']);
  X.ref('ch4', '<b>Neu: Aufbau eines Umrichters:</b>Deutschland: Schröder, „Leistungselektronische Schaltungen“, Spannungszwischenkreisumrichter; englischsprachig: Mohan, „Electric Machines and Drives“, PWM-Umrichterantriebe.');
})();

/* ===== 驱动与保护：门极电阻、米勒效应、短路保护（第 1 章） ===== */
(function () {
  const Ug = 400, Qgd = 15e-9, Vdr = 12, Vmil = 5, Ls = 50e-9, fs = 50e3;
  function calc(Rg, I) {
    const tsw = Qgd * Rg / (Vdr - Vmil), E = Ug * I * tsw;        /* E_on = E_off = ½UI(t_ri + t_fu)，t_ri = t_fu = t_sw */
    return { tsw, dvdt: Ug / tsw / 1e9, didt: I / tsw / 1e9, over: Ls * I / tsw, P: 2 * E * fs, dead: 2 * tsw };
  }
  window.GDRV = calc;
  X.block('ch1', {
    id: 'x-gate', title: 'Ansteuerung und Schutz: Je schneller geschaltet, desto besser?',
    why3: ['Gate-Ansteuerung und Schutz', ['Kapitel 1 hat schon gesagt: Je langsamer geschaltet wird, desto größer die Verluste. Warum also nicht einfach so schnell wie möglich schalten? Die häufigste Ursache für durchgebrannte Bauteile im Praktikum ist genau das: zu schnell ein- oder ausschalten, oder bei Kurzschluss nicht rechtzeitig abschalten.', 'Je schneller du das Ventil zudrehst, desto heftiger der Wasserschlag; je langsamer, desto heißer das Ventil. Beides kostet.'], ['Die Treiberschaltung legt mit einem Gate-Widerstand R_g die Schaltgeschwindigkeit fest: Kleines R_g heißt schnell schalten, kleine Verluste, aber großes dv/dt und hohe Spannungsspitzen, eventuell auch Fehleinschalten; großes R_g wirkt umgekehrt. Die Schutzschaltung schaltet bei Kurzschluss innerhalb weniger Mikrosekunden ab. Beides zusammen heißt „Ansteuerung und Schutz“.', 'Schnell drehen spart Wärme, macht aber Wasserschlag; langsam drehen vermeidet den Schlag, aber das Ventil wird heiß. Du musst einen Kompromiss finden und ein „Not-Aus-Ventil“ dabeihaben.'], ['Alltag: Treiber-ICs in Elektrowerkzeugen und Ladegeräten<br>', 'Werk / Anlage: Treiberplatine im Umrichter (Optokoppler, Treiber-IC, Entsättigungserkennung); nach einem „IGBT durchgebrannt“ zuerst den Treiber prüfen']],
    how: 'Beispielbauteil (Q_gd = 15 nC, Treiber 12 V, Zwischenkreis 400 V, Streuinduktivität 50 nH, Schaltfrequenz 50 kHz). Zieh an Gate-Widerstand und Strom und beobachte Schaltzeit, dv/dt, Spannungsspitze und Schaltverluste.',
    ana: 'Wie schnell sich das Ventil dreht, bestimmt die „Reibung am Griff“ (R_g). Wenig Reibung: Es öffnet sofort, das Bauteil wird nicht heiß, aber der Wasserschlag ist heftig. Viel Reibung: Es öffnet langsam, kein Wasserschlag, dafür wird das Ventil selbst heiß.',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}g"></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'rg', label: 'Gate-Widerstand R_g', min: 2, max: 100, step: 0.5, log: true, v: 10, fmt: v => v.toFixed(0) + ' Ω' },
        { k: 'i', label: 'Schaltstrom', min: 2, max: 30, step: 0.5, v: 10, fmt: v => v.toFixed(1) + ' A' }], draw);
      const C = U.C;
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(220, Math.min(280, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 50, y: 12, w: o.w - 62, h: o.h - 40 };
        const F = U.frame(ctx, box, { xr: [2, 100], yr: [0, 1.05], xlog: true, xticks: [2, 5, 10, 20, 50, 100], yticks: [0, 0.5, 1], fx: v => String(v), xlabel: 'R_g / Ω'.replace('R_g', 'Rg'), ylabel: 'relative Größe (jeweils auf 1 normiert)' });
        const a = [], b = []; const c0 = calc(2, st.i), c1 = calc(100, st.i);
        for (let r = 2; r <= 100; r *= 1.06) { const c = calc(r, st.i); a.push([r, c.P / c1.P]); b.push([r, c.over / c0.over]); }
        F.clip(); U.path(ctx, F, a, C.red, 2.6); U.path(ctx, F, b, C.blue, 2.6); U.vline(ctx, F, st.rg, C.gold, [4, 4], 2); F.unclip();
        U.text(ctx, 'Schaltverluste', F.X(60), F.Y(0.95), C.red, 'left', 12, 700); U.text(ctx, 'Spannungsspitze', F.X(2.6), F.Y(0.94), C.blue, 'left', 12, 700);
      });
      function draw() {
        const c = calc(st.rg, st.i);
        U.stats(document.getElementById(p + 's'), [{ l: 'Schaltzeit t_sw', v: (c.tsw * 1e9).toFixed(0) + ' ns' }, { l: 'dv/dt', v: c.dvdt.toFixed(1) + ' V/ns', cls: c.dvdt > 10 ? 'bad' : '' }, { l: 'Ausschalt-Spannungsspitze L·di/dt', v: c.over.toFixed(0) + ' V', cls: c.over > 40 ? 'bad' : '' }, { l: 'Schaltverluste (50 kHz)', v: c.P.toFixed(1) + ' W', cls: c.P > 40 ? 'bad' : '' }, { l: 'Totzeit mindestens', v: (c.dead * 1e9).toFixed(0) + ' ns' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: 'Du erhöhst den Gate-Widerstand von 10 Ω auf 47 Ω. Wie ändern sich Schaltverluste und Spannungsspitze?', opts: ['Verluste größer, Spitze kleiner', 'Verluste kleiner, Spitze kleiner', 'Beide größer'], a: 0, why: 'Großes R_g schaltet langsamer: Strom und Spannung überlappen länger, die Verluste steigen; aber di/dt ist kleiner, also auch die Spitze L·di/dt. Es ist ein Kompromiss, beides zugleich geht nicht.' },
    tr: [['R_g = 10 Ω, Strom 10 A: Schaltzeit, dv/dt, Spitze, Verluste ablesen', 't_sw ≈ 21 ns, dv/dt ≈ 18,7 V/ns, Spitze etwa 23 V, Schaltverluste etwa 8,6 W.'], ['R_g auf 47 Ω ziehen', 't_sw ≈ 101 ns, dv/dt etwa 4 V/ns, Spitze etwa 5 V, aber die Verluste steigen auf etwa 40 W: etwa das 4,7-Fache.'], ['Die Zeile „Totzeit mindestens“ ansehen und an die Totzeit aus Kapitel 4 denken', 'Je langsamer geschaltet wird, desto länger muss die Totzeit sein: R_g von 10 Ω auf 47 Ω erhöht sie von etwa 43 ns auf etwa 200 ns.']],
    ex: ['Warum kann der Millereffekt ein Bauteil fälschlich einschalten?', 'Der untere Schalter schaltet aus, während der obere einschaltet; die Spannung am Brückenmittelpunkt steigt mit dv/dt = 20 V/ns und treibt über die Miller-Kapazität des unteren Schalters C_rss = 10 pF Strom ins Gate. Das Gate hängt über R_g,off = 10 Ω an der Ausschaltspannung (0 V). Wie hoch wird das Gate angehoben – im Vergleich zur Schwellenspannung von 2 V bei Hitze?', ['Eingespeister Strom: i = C_rss·dv/dt = 10 pF × 20 V/ns = 0,2 A.', 'Dieser Strom fließt über den Ausschaltwiderstand: ΔU_GS = i·R = 0,2 A × 10 Ω = 2 V.', '2 V erreicht bereits die untere Grenze von V_GS(th) bei Hitze (2 V): Der untere Schalter wird „hochgezogen“ und leitet gleichzeitig mit dem oberen – der Brückenzweig schießt durch. Gegenmittel: negative Ausschaltspannung, kleinerer Ausschaltwiderstand oder ein Miller-Clamp zwischen Gate und Source.']]
  });
  const g = document.getElementById('x-gate');
  if (g) {
    const d = document.createElement('div'); d.className = 'ex hard';
    d.innerHTML = `<h3>Kurzschlussschutz: Entsättigungserkennung (Desat)</h3><p>Im leitenden Zustand hat ein IGBT normalerweise nur U<sub>CE(sat)</sub> = 1,5–2 V; bei Kurzschluss steigt der Strom steil an, das Bauteil verlässt den Sättigungsbereich und U<sub>CE</sub> schnellt auf mehrere zehn Volt. Das Treiber-IC überwacht U<sub>CE</sub>: Überschreitet sie die Schwelle (üblich etwa 7 V) und bleibt sie länger als die Blindzeit (etwa 2–3 µs, damit die Spitze beim Einschalten nicht stört), schaltet der Treiber <b>weich ab</b> und meldet der Steuerplatine einen Fehler. Ein IGBT hält einen Kurzschluss etwa 10 µs aus; der Treiber muss vorher fertig sein. Zu schnelles Abschalten ergäbe ein zu großes di/dt, dessen Spitze das Bauteil durchschlägt – deshalb <b>weich</b> abschalten.</p>`;
    const ex = g.nextElementSibling; (ex && ex.classList.contains('ex') ? ex : g).after(d);
  }
  X.mis('ch1', ['<b>Missverständnis: Je schneller geschaltet wird, desto besser.</b>Schnell heißt kleine Verluste, aber großes dv/dt und di/dt: Spannungsspitzen, EMV-Störungen, Fehleinschalten über den Millereffekt und Belastung der Motorisolation werden schlimmer. Du musst zwischen Verlusten und diesen Nachteilen vermitteln.']);
  X.ref('ch1', '<b>Neu: Gate-Ansteuerung und Schutz:</b>Deutschland: Probst, „Leistungselektronik für Bachelors“, Ansteuerung und Schutz; englischsprachig: Mohan, „Power Electronics“, gate and base drive circuits, snubber circuits.');
})();

/* ===== 传感器：编码器测速、电流采样（第 7 章） ===== */
(function () {
  const Ts = 1e-3, fc = 1e6;
  const dnM = ppr => 60 / (4 * ppr * Ts);                 /* M 法分辨率（四倍频），r/min */
  const errM = (ppr, n) => Math.min(1, dnM(ppr) / n);
  const errT = (ppr, n) => Math.min(1, n * 4 * ppr / (60 * fc));
  const cross = ppr => Math.sqrt(3600 * fc / (16 * ppr * ppr * Ts));
  window.ENC = { dnM, errM, errT, cross };
  const SEN = [
    { k: 'shunt', t: 'Shunt-Widerstand', h: 'Ein Milliohm-Widerstand in Reihe im Stromkreis; misst du seine Spannung, hast du den Strom. Günstig, schnell, linear, aber ohne galvanische Trennung und mit Verlusten. Sitzt oft im unteren Brückenzweig.', s: 'Eine kleine Engstelle im Rohr: Aus dem Druckunterschied vor und hinter der Engstelle ergibt sich der Durchfluss.' },
    { k: 'hall', t: 'Hall-Stromsensor', h: 'Misst das Magnetfeld um den Leiter und daraus den Strom. Galvanisch getrennt, verlustarm, teurer; üblich bei großen Strömen (einige zehn bis hunderte Ampere).', s: 'Er fasst das Rohr nicht an, sondern misst außen die „Kraft“, die der Wasserstrom erzeugt.' },
    { k: 'enc', t: 'Inkremental-Drehgeber', h: 'Gibt pro Umdrehung eine feste Anzahl Impulse aus (PPR, z. B. 1024), zwei Spuren A und B um 90° versetzt – daraus erkennt man die Richtung und zählt vierfach; dazu ein Z-Impuls pro Umdrehung. Die Lage ergibt sich aus der Impulszählung, nach Spannungsausfall ist der Nullpunkt weg.', s: 'Teilstriche auf einer Scheibe: Jede Marke macht „Piep“; aus der Zahl der Piepser kennst du Weg und Geschwindigkeit.' },
    { k: 'abs', t: 'Absolutwert-Drehgeber', h: 'Jede Lage hat einen eindeutigen Code; nach dem Einschalten kennt der Antrieb sofort den Rotorwinkel (Einturnen) oder die Umdrehungszahl (Mehrturnen), ohne Referenzfahrt. Üblich in Servoantrieben und Roboterachsen.', s: 'Eine Scheibe mit Zahlen: Du siehst jederzeit, wo der Zeiger steht.' },
    { k: 'res', t: 'Resolver (Drehmelder)', h: 'Wie ein kleiner Motor, der zwei Sinus-/Cosinus-Signale liefert: keine Elektronik im Geber, hitze- und vibrationsfest. Antriebe von Elektroautos nutzen ihn oft zur Lageerfassung.', s: 'Ein rein metallischer, robuster Winkelmesser – unempfindlich gegen Hitze und Rütteln.' },
    { k: 'hs', t: 'Hall-Lagesensor', h: 'Drei um 120° versetzte Hallsensoren melden nur, in welchem der sechs 60°-Abschnitte der Rotor steht; geringe Genauigkeit, aber günstig. Für die Blockkommutierung des BLDC (Kapitel 10).', s: 'Drei Wachen, die nur „Abschnitt Nummer so-und-so“ melden.' },
    { k: 'sl', t: 'Sensorlos (Beobachter)', h: 'Ohne Drehgeber werden aus Spannung und Strom Gegenspannung oder Fluss geschätzt und daraus Rotorlage und Drehzahl zurückgerechnet. Spart Kosten, aber bei <b>Stillstand und sehr kleinen Drehzahlen</b> gibt es zu wenig Information, die Schätzung wird ungenau – oft muss ein Hochfrequenzsignal eingespeist werden.', s: 'Statt auf die Scheibe zu schauen, hörst du am „Ton“ des Wasserrads die Drehzahl; steht das Rad, hörst du nichts.' }
  ];
  X.block('ch7', {
    id: 'x-enc', title: 'Sensoren: die „Augen“ des Regelkreises – und wie ein Drehgeber die Drehzahl misst',
    why3: ['Sensoren und Drehgeber', ['Die bisherigen Strom- und Drehzahlregler gingen davon aus, „Strom und Drehzahl sind bekannt“. Der Regler ist aber ein Chip und kann nur über Sensoren „sehen“, und Sensoren haben Genauigkeit und Verzögerung.', 'So klug die Regelung auch ist – zuerst muss sie sehen können: Falsch gemessen heißt falsch geregelt.'], ['Den Strom misst du mit Shunt oder Hallsensor, Drehzahl und Lage mit Drehgeber, Resolver oder Hallsensoren; dazu kommt die sensorlose Schätzung. Besonders geht es um die Drehzahlmessung: Impulse zählen (M-Verfahren) oder Impulsabstand messen (T-Verfahren) – und wann welches genau ist.', 'Klick auf jeden Sensor und du erfährst, was er „sieht“ und wo seine Schwächen liegen; dann siehst du die beiden Zählverfahren und wer bei langsam bzw. schnell genauer ist.'], ['Alltag: Hallsensoren und Drehgeber in Aufzug, Waschmaschine, E-Bike<br>', 'Werk / Anlage: Drehgeber am Servomotor, Strommessung im Umrichter; „Drehgeberfehler“ oder „Drehzahlrückmeldung fehlt“ gehören zu den häufigsten Meldungen']],
    how: 'Klick auf die Sensorkarten oben und lies die Erklärungen. Unten zieh an Drehzahl und Strichzahl des Gebers: Das M-Verfahren (Impulse in 1 ms zählen) ist bei hoher Drehzahl genau, bei kleiner schlecht; das T-Verfahren (Impulsabstand messen, Takt 1 MHz) ist bei kleiner Drehzahl genau, bei hoher schlecht.',
    ana: 'Drehzahlmessung ist wie das Zählen der Teilstriche auf einer Scheibe. Dreht sie schnell, zählst du in einer Sekunde viele „Piep“ und rechnest leicht. Dreht sie sehr langsam, hörst du nur ein oder zwei – ungenau, also misst du stattdessen den Abstand zwischen zwei „Piep“.',
    html: p => `<div class="plate"><div class="plate-h"><b>Sensorübersicht</b><span>Zum Anklicken</span></div><div class="plate-g" id="${p}g">${SEN.map(s => `<button type="button" data-k="${s.k}" aria-pressed="${s.k === 'enc'}">${s.t}</button>`).join('')}</div><div class="plate-x" id="${p}x"></div></div><div class="chips" id="${p}m"></div><div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}p"></div>`,
    init: p => {
      const g = document.getElementById(p + 'g'), box = document.getElementById(p + 'x');
      const show = k => { const x = SEN.find(s => s.k === k); box.innerHTML = `<p class="hard"><b>${x.t}</b>: ${x.h}</p><p class="soft"><b>${x.t}</b>: ${x.s}</p>`; g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); }); show('enc');
      let ppr = 1024;
      U.chips(document.getElementById(p + 'm'), [{ k: '256', label: '256 Striche' }, { k: '1024', label: '1024 Striche' }, { k: '4096', label: '4096 Striche' }], k => { ppr = +k; draw(); }, '1024');
      const st = U.controls(document.getElementById(p + 'c'), p, [{ k: 'n', label: 'Drehzahl', min: 1, max: 3000, step: 1, log: true, v: 10, fmt: v => v.toFixed(0) + ' r/min' }], draw);
      const C = U.C;
      const cv = U.canvas(document.getElementById(p + 'p'), w => Math.max(220, Math.min(280, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 50, y: 12, w: o.w - 62, h: o.h - 40 };
        const F = U.frame(ctx, box, { xr: [1, 3000], yr: [0.0001, 1], xlog: true, ylog: true, xticks: [1, 10, 100, 1000], yticks: [0.0001, 0.001, 0.01, 0.1, 1], fx: v => String(v), fy: v => (v * 100) + '%', xlabel: 'n / (r/min)', ylabel: 'relativer Messfehler der Drehzahl (±1 Zählimpuls)' });
        const a = [], b = []; for (let n = 1; n <= 3000; n *= 1.05) { a.push([n, Math.max(1e-4, errM(ppr, n))]); b.push([n, Math.max(1e-4, errT(ppr, n))]); }
        F.clip(); U.path(ctx, F, a, C.red, 2.6); U.path(ctx, F, b, C.blue, 2.6); U.vline(ctx, F, st.n, C.gold, [4, 4], 2); F.unclip();
        U.text(ctx, 'M-Verfahren (Impulse zählen)', F.X(1.3), F.Y(0.4), C.red, 'left', 12, 700); U.text(ctx, 'T-Verfahren (Abstand messen)', F.X(3000) - 4, F.Y(0.00025), C.blue, 'right', 12, 700);
      });
      function draw() {
        const m = errM(ppr, st.n), t = errT(ppr, st.n), cnt = st.n / 60 * 4 * ppr * Ts;
        U.stats(document.getElementById(p + 's'), [{ l: 'Auflösung M-Verfahren', v: dnM(ppr).toFixed(1) + ' r/min' }, { l: 'Impulse in 1 ms bei dieser Drehzahl', v: cnt.toFixed(1), cls: cnt < 5 ? 'bad' : '' }, { l: 'Fehler M-Verfahren', v: (m * 100).toFixed(m < 0.01 ? 2 : 0) + ' %', cls: m > 0.05 ? 'bad' : '' }, { l: 'Fehler T-Verfahren', v: (t * 100).toFixed(t < 0.01 ? 2 : 0) + ' %', cls: t > 0.05 ? 'bad' : '' }, { l: 'Drehzahl, bei der beide Verfahren gleich genau sind', v: cross(ppr).toFixed(0) + ' r/min' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: 'Ein Motor dreht sehr langsam (10 r/min), der Drehgeber hat 1024 Striche und wird vierfach ausgewertet; der Drehzahlregler zählt alle 1 ms die Impulse (M-Verfahren). Wie viele Impulse kommen in 1 ms etwa an?', opts: ['einige zehn', 'etwa 0,7 (oft 0 oder 1)', 'über tausend'], a: 1, why: '10 r/min = 1/6 Umdrehung pro Sekunde, 4096 Zählschritte pro Umdrehung, also 683 pro Sekunde und nur 0,68 in 1 ms. Die Drehzahl springt daher zwischen 0 und 14,6 r/min – das ist der Grund für das Ruckeln des Drehzahlreglers bei kleiner Drehzahl.' },
    tr: [['„1024 Striche“ wählen, Drehzahl auf 10 r/min ziehen', 'Fehler des M-Verfahrens 100 % (nur 0,7 Impulse gezählt), Fehler des T-Verfahrens nur etwa 0,07 %: Bei kleiner Drehzahl brauchst du das T-Verfahren (Abstand messen).'], ['Drehzahl auf 1500 r/min ziehen', 'Fehler des M-Verfahrens etwa 1 %, des T-Verfahrens etwa 10 %: Bei hoher Drehzahl brauchst du das M-Verfahren (Impulse zählen). Die beiden Kurven kreuzen sich bei etwa 463 r/min – das ist der Grundgedanke des M/T-Verfahrens: langsam Abstand messen, schnell Impulse zählen.'], ['Strichzahl auf 4096 wechseln, Drehzahl bleibt 10 r/min', 'Die Auflösung des M-Verfahrens steigt von 14,6 r/min auf 3,7 r/min, in 1 ms kommen 2,7 Impulse, der Fehler sinkt auf etwa 37 % – trotzdem nicht gut genug: Mehr Striche mildern das Problem bei kleiner Drehzahl nur, sie beseitigen es nicht.']],
    ex: ['Wie viele Striche braucht der Drehgeber?', 'Der Drehzahlregler tastet alle 1 ms ab und verlangt bei 100 r/min einen Auflösungsfehler von höchstens 5 % (M-Verfahren, vierfache Auswertung). Wie viele Striche braucht der Geber mindestens?', ['Auflösung des M-Verfahrens Δn = 60/(4·PPR·T_s); gefordert Δn/n ≤ 5 %, also Δn ≤ 5 r/min.', 'PPR ≥ 60/(4 × 0,001 × 5) = 3000 Striche.', 'Übliche 4096 Striche reichen; mit nur 1024 Strichen läge der Fehler bei 100 r/min etwa bei 14,6 %, dann brauchst du das T-Verfahren oder eine längere Abtastzeit.']]
  });
  X.block('ch7', {
    id: 'x-samp', title: 'Strommessung: Zu welchem Zeitpunkt ist der Messwert der Mittelwert?',
    why3: ['Zeitpunkt der Strommessung', ['PWM lässt den Phasenstrom um seinen Mittelwert pendeln (Welligkeit), der Stromregler braucht aber den „mittleren Strom“. Misst du irgendwann, bekommst du einen schwankenden Augenblickswert – das bringt Fehler und kann den Stromregler durcheinanderbringen.', 'Bei schwankendem Wasserstrom zu regeln: Ein beliebiger Blick trifft vielleicht gerade das Maximum oder Minimum, und schon ist die Entscheidung falsch.'], ['Gemessen wird zu einem bestimmten Zeitpunkt in der PWM-Periode: Bei symmetrischer (mittenorientierter) PWM liegt der Mittelwert des Stroms genau am Periodenanfang und in der Periodenmitte. Ist der Messzeitpunkt mit der PWM synchron, misst du direkt den Mittelwert.', 'Willst du den mittleren Wasserstrom ablesen, schau genau in dem Moment hin, in dem das Wasser gleich dem Mittelwert ist – dieser Moment liegt in jeder Periode an derselben Stelle.'], ['Alltag: Strommessung im Controller von E-Fahrzeugen<br>', 'Werk / Anlage: Einstellung des ADC-Auslösezeitpunkts in Umrichtern und Servoantrieben; Offset oder Rauschen der Strommessung sind häufige Fehlerquellen']],
    how: 'Gezeichnet ist der Phasenstrom in einer PWM-Periode (Mittelwert 10 A, Welligkeit 4 A Spitze-Spitze, symmetrische PWM). Zieh an Messzeitpunkt und Tastgrad und schau, wie weit der Messwert vom Mittelwert entfernt liegt.',
    ana: 'Der Wasserstrom ist mal stark, mal schwach, aber in jeder Periode gibt es einen Moment, in dem er genau dem Mittelwert entspricht. Sieh in diesem Moment auf die Uhr, dann stimmt der Wert.',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}g"></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'd', label: 'Tastgrad D', min: 0.2, max: 0.8, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) },
        { k: 't', label: 'Messzeitpunkt (Anteil einer PWM-Periode)', min: 0, max: 1, step: 0.01, v: 0.25, fmt: v => v.toFixed(2) + ' T' }], draw);
      const I = 10, dI = 4;
      /* 对称 PWM：导通区间 [a, b] 电流从 I − dI/2 升到 I + dI/2；其余时间下降。 */
      const ic = (t, d) => { t = ((t % 1) + 1) % 1; const a = (1 - d) / 2, b = (1 + d) / 2; if (t >= a && t <= b) return I - dI / 2 + dI * (t - a) / d; const x = t > b ? t - b : t + (1 - b); return I + dI / 2 - dI * x / (1 - d); };
      window.ISAMP = ic;
      const C = U.C;
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(200, Math.min(260, w * 0.4)), o => {
        const ctx = o.ctx, box = { x: 50, y: 12, w: o.w - 62, h: o.h - 40 };
        const F = U.frame(ctx, box, { xr: [0, 1], yr: [6, 14], xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [8, 10, 12], fx: v => v + ' T', xlabel: 't', ylabel: 'i / A' });
        const pts = []; for (let t = 0; t <= 1; t += 0.005) pts.push([t, ic(t, st.d)]);
        F.clip(); U.hline(ctx, F, I, C.mut, [6, 4]); U.path(ctx, F, pts, C.red, 2.6); F.unclip();
        U.vline(ctx, F, st.t, C.gold, [4, 4], 2); U.dot(ctx, F, st.t, ic(st.t, st.d), C.gold, 6);
      });
      function draw() {
        const v = ic(st.t, st.d), e = (v - I) / I * 100;
        U.stats(document.getElementById(p + 's'), [{ l: 'Gemessener Strom', v: v.toFixed(1) + ' A' }, { l: 'Echter Mittelwert', v: '10.0 A' }, { l: 'Fehler', v: (e > 0 ? '+' : '') + e.toFixed(0) + ' %', cls: Math.abs(e) > 5 ? 'bad' : '' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: 'Bei symmetrischer (mittenorientierter) PWM mit Tastgrad 0,5: Zu welchem Zeitpunkt entspricht der gemessene Strom genau dem Mittelwert?', opts: ['Mitte der Einschalt- und Mitte der Ausschaltzeit (Periodenanfang und Periodenmitte)', 'im Moment des Umschaltens', 'zu jedem Zeitpunkt gleich'], a: 0, why: 'Der Strom steigt in der Einschaltzeit linear an und fällt in der Ausschaltzeit linear ab; der Mittelwert liegt genau in der Mitte der Einschalt- und in der Mitte der Ausschaltzeit – bei D = 0,5 also bei 0 und 0,5 T. Im Schaltmoment liegt gerade das Maximum oder Minimum, dort ist der Fehler am größten.' },
    tr: [['D = 0,5, Messzeitpunkt auf 0,25 T ziehen', 'Genau im Schaltmoment (kleinster Strom), gemessen werden 8,0 A, Fehler −20 %.'], ['Messzeitpunkt auf 0,5 T ziehen', 'Gemessen werden 10,0 A, Fehler 0 %: Das ist die „Abtastung in der PWM-Mitte“.'], ['Tastgrad auf 0,3 ändern, Messzeitpunkt bleibt 0,5 T', 'Weiter 10,0 A: Die Mitte des Einschaltintervalls liegt bei symmetrischer PWM immer bei 0,5 T, unabhängig vom Tastgrad.']],
    ex: ['Wie viel Fehler bringt ein verschobener Messzeitpunkt?', 'Strommittelwert 10 A, Welligkeit 4 A Spitze-Spitze, D = 0,5, symmetrische PWM. Der Messzeitpunkt weicht um 0,05 T von der richtigen Stelle (0,5 T) ab. Wie groß ist der Fehler etwa?', ['Einschaltintervall 0,25 T–0,75 T, Steigung des Stroms = 4 A / 0,5 T = 8 A/T.', 'Abweichung 0,05 T heißt 8 × 0,05 = 0,4 A Abweichung vom Mittelwert.', 'Fehler 0,4/10 = 4 %; verzögert sich der Abtast-ADC auch nur um 5 % der Periode (bei 20 kHz 2,5 µs), sieht der Stromregler schon ein um 4 % falsches Signal.']]
  });
  X.mis('ch7', ['<b>Missverständnis: Je mehr Striche der Drehgeber hat, desto genauer ist die Messung bei kleiner Drehzahl.</b>Mehr Striche mildern das Problem nur; wenn in 1 ms nur wenige Impulse ankommen, ist das M-Verfahren grundsätzlich ungeeignet – dann brauchst du T- oder M/T-Verfahren.', '<b>Missverständnis: Der Strom ist zu jedem Messzeitpunkt derselbe.</b>Unter PWM pendelt der Phasenstrom; den Mittelwert misst du nahe der PWM-Mitte, und der Messzeitpunkt muss mit der PWM synchron sein.']);
  X.ref('ch7', '<b>Neu: Sensoren, Drehgeber und Abtastung:</b>Deutschland: Schröder, „Regelung von Antriebssystemen“, Messwerterfassung, Abtastung; englischsprachig: Krishnan, „Electric Motor Drives“, Drehzahl- und Lagesensoren.');
})();
