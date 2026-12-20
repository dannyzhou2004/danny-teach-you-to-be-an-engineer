/* 补充知识点（第二轮）：每条 = 三句式 + 交互图 + 先猜再看 + 试一试 + 例题，插进已有章节。
   用法：X.block(章节id, {...})；动画用 App.anim，已自动跟随倍速。
   教材对应只写主题，不写章号。 */
var X = (function () {
  const sb = s => String(s).replace(/([A-Za-zα-ωΦΨ])_([A-Za-z0-9α]+)/g, '$1<sub>$2</sub>');
  const sec = id => document.getElementById('v-' + id);
  let uid = 0;
  const hs = v => Array.isArray(v) ? `<span class="hard">${v[0]}</span><span class="soft">${v[1]}</span>` : v;
  function why3(t, w, d, u) {
    return `<div class="why3"><h4>Erst mal fragen: Warum? ${t}</h4><p><b>Wozu brauchst du das:</b>${hs(w)}</p><p><b>Was kann es:</b>${hs(d)}</p><p><b>Wo wird es eingesetzt:</b>${u[0].replace(/<br>$/, '')}<br>${u[1]}</p></div>`;
  }
  /* 先猜再看：o = {q, opts:[...], a:正确下标, why} */
  function guess(o) {
    return `<div class="pg" data-a="${o.a}"><p class="pq"><b>Erst raten, dann sehen:</b>${sb(o.q)}</p><div class="po">${o.opts.map((t, j) => `<button type="button" data-j="${j}">${sb(t)}</button>`).join('')}</div><p class="pw" hidden>${sb(o.why)}</p></div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.pg .po button'); if (!b) return;
    const g = b.closest('.pg'), a = +g.dataset.a, j = +b.dataset.j;
    g.querySelectorAll('.po button').forEach(x => x.removeAttribute('data-r'));
    b.dataset.r = j === a ? 'ok' : 'no'; if (j !== a) g.querySelectorAll('.po button')[a].dataset.r = 'hint';
    const w = g.querySelector('.pw'); w.hidden = false; w.innerHTML = (j === a ? '<b>Richtig.</b>' : '<b>Falsch.</b>') + w.innerHTML.replace(/^<b>(Richtig|Falsch)\.<\/b>/, '');
  });
  const tryBox = list => `<div class="trybox"><b>Probier es aus: Erst raten, dann selbst machen, am Ende die Lösung aufklappen</b><ol class="tasks">${list.map(x => `<li>${sb(x[0])}<details><summary>Was du sehen solltest</summary>${sb(x[1])}</details></li>`).join('')}</ol></div>`;
  function anchor(id) { const s = sec(id); return s && (s.querySelector('.derive') || s.querySelector('.ex') || s.querySelector('.mis')); }
  /* 在章节里插一个 .w 块。o: title, tag('基础'|'进阶'), why3:[标题,w,d,u], how, ana(软核比喻), html(控件容器), after(尾部 html), init(ids) */
  function block(id, o) {
    const s = sec(id), a = anchor(id); if (!s || !a) { console.warn('extra: no anchor', id); return null; }
    const pre = 'x' + (uid++), w = document.createElement('div');
    w.className = 'w' + (o.adv ? ' adv' : ''); w.id = o.id || pre;
    w.innerHTML = `<h3>${o.title}<span class="tag ${o.adv ? 'a' : 'b'}">${o.adv ? 'Fortgeschritten' : 'Grundlagen'}</span></h3>` +
      sb(why3(...o.why3)) + (o.how ? `<p class="how">${sb(o.how)}</p>` : '') + (o.ana ? `<p class="ana soft"><b>Bild:</b>${sb(o.ana)}</p>` : '') +
      (o.html ? o.html(pre) : '') + (o.guess ? guess(o.guess) : '') + (o.tr ? tryBox(o.tr) : '');
    a.before(w);
    if (o.ex) {
      const e = document.createElement('div'); e.className = 'ex hard';
      e.innerHTML = `<h3>Beispiel: ${o.ex[0]}</h3><p>${sb(o.ex[1])}</p><details><summary>Lösung ansehen</summary><ol>${o.ex[2].map(x => `<li>${sb(x)}</li>`).join('')}</ol></details>`;
      w.after(e);
    }
    if (o.init) o.init(pre, w);
    return w;
  }
  function mis(id, arr) { const m = sec(id) && sec(id).querySelector('.mis'); if (m) arr.forEach(t => { const d = document.createElement('div'); d.innerHTML = sb(t); m.appendChild(d); }); }
  function ref(id, html) { const r = sec(id) && sec(id).querySelector('.refs'); if (r) { const p = document.createElement('p'); p.innerHTML = html; const h = r.querySelector('.hard'); h ? h.before(p) : r.appendChild(p); } }
  return { sb, block, mis, ref, guess, tryBox, hs };
})();

/* ===== 铭牌、工作制与温升（第 5 章） ===== */
(function () {
  const PLATE = [
    { k: 'mot', t: '3~ Mot.', big: '3~ Mot.', h: 'Drehstrom-Asynchronmaschine (3~ steht für Drehstrom).', s: 'Drehstrom-Asynchronmaschine – die Sorte, die dem Wind hinterhersegelt.' },
    { k: 'p', t: '11 kW', big: '11 kW', h: '<b>Nennleistung: mechanische Leistung an der Welle</b>, nicht die aus dem Netz aufgenommene elektrische Leistung. Netzleistung P<sub>in</sub> = 11 / η = 11 / 0.914 ≈ 12.0 kW.', s: 'Wie viel die Motorwelle „arbeiten“ kann; aus dem Netz kommt etwas mehr, die Differenz wird zu Wärme.' },
    { k: 'u', t: '400 V Δ / 690 V Y', big: '400 V Δ / 690 V Y', h: 'Die Spannung, die eine Wicklung pro Phase aushält. Bei 400 V Netzspannung wird <b>Dreieck (Δ)</b> verschaltet, bei 690 V <b>Stern (Y)</b> – die Spannung je Strang ist dann gleich. Gibt der Umrichter 400 V aus, muss der Motor in Δ geschaltet sein.', s: 'Derselbe Motor hat zwei Schaltungen für zwei Netzspannungen: Falsch verschaltet bekommt die Wicklung entweder zu wenig oder wird „überdehnt“.' },
    { k: 'i', t: '21 A / 12.1 A', big: '21 A / 12.1 A', h: 'Nennstrom in der Leitung, bei Δ an 400 V bzw. Y an 690 V (21/√3 ≈ 12.1). <b>Nach diesem Strom wählst du den Umrichter</b>; sein Nennausgangsstrom darf nicht kleiner sein.', s: 'Der Wasserstrom im Rohr bei Volllast. Die „Pumpe“ (der Umrichter), die du dazustellst, muss mindestens so viel schaffen.' },
    { k: 'cos', t: 'cos φ 0.83', big: 'cos φ 0.83', h: 'Leistungsfaktor bei Nennlast. Der Motor braucht Magnetisierungsstrom (Blindanteil), deshalb ist er kleiner als 1; <b>bei Teillast noch kleiner</b>. Scheinleistung S = P<sub>in</sub> / cos φ ≈ 12.0 / 0.83 ≈ 14.5 kVA.', s: 'Im aufgenommenen „Wasserstrom“ schwappt ein Teil nur hin und her, ohne zu arbeiten. Deshalb muss das Rohr dicker sein als der arbeitende Anteil.' },
    { k: 'n', t: '1460 min⁻¹', big: '1460 min⁻¹', h: 'Nenndrehzahl (min⁻¹ ist dasselbe wie r/min). Sie liegt unter der synchronen Drehzahl 1500 r/min, Schlupf s = (1500 − 1460)/1500 ≈ 2.7 %. Nennmoment M<sub>N</sub> = 9550 × 11 / 1460 ≈ 72 N·m.', s: 'Die Schiffsgeschwindigkeit bei Volllast. Etwas langsamer als der Wind (das Drehfeld) – genau dieses Bisschen Langsamkeit erzeugt den Schub.' },
    { k: 'f', t: '50 Hz', big: '50 Hz', h: 'Nennfrequenz. Der Umrichter kann sie ändern: Unterhalb von 50 Hz musst du die Spannung mit absenken, damit der Fluss konstant bleibt (U/f).', s: 'Der „Takt“ des Netzes, von dem man beim Auslegen ausgeht.' },
    { k: 'ip', t: 'IP55', big: 'IP55', h: 'Schutzart: Die erste 5 = staubgeschützt (nicht völlig staubdicht, aber Staub dringt nicht in schädlicher Menge ein), die zweite 5 = Schutz gegen Wasserstrahlen aus allen Richtungen. Im Freien oder in feuchten Werkstätten mindestens IP55.', s: 'Die „Schutzkleidung“ des Gehäuses: Je höher die Zahl, desto schwerer kommen Staub und Wasser hinein.' },
    { k: 'iso', t: 'Iso.-Kl. F', big: 'Iso.-Kl. F', h: 'Isolierstoffklasse F: Das Isoliermaterial hält dauerhaft 155 °C aus; nach Norm rechnet man mit 40 °C Umgebung und erlaubt 105 K Übertemperatur der Wicklung (Widerstandsverfahren). Klasse B: 130 °C (80 K), Klasse H: 180 °C (125 K).', s: 'Wie heiß die Isolier„jacke“ um die Spulen werden darf. Darüber altert sie, und der Motor lebt deutlich kürzer.' },
    { k: 's', t: 'S1', big: 'S1', h: 'Betriebsart S1 = Dauerbetrieb, du darfst dauernd mit Nennlast fahren. S2 ist Kurzzeitbetrieb, S3 Aussetzbetrieb … siehe die Grafik unten.', s: '„Kann dauernd so arbeiten.“ Eine andere Betriebsart heißt „nur eine Weile“ oder „arbeiten und dann Pause“.' },
    { k: 'ie', t: 'IE3', big: 'IE3', h: 'Wirkungsgradklasse (IE1 Standard, IE2 hoher Wirkungsgrad, IE3 Premium, IE4 Super-Premium). Bei gleicher Leistung steigt der Wirkungsgrad im Nennpunkt mit der IE-Klasse. Dieser 11-kW-Motor mit 4 Polen in IE3 hat etwa 91.4 % Nennwirkungsgrad.', s: 'Die „Sparstufe“: gleiche Arbeit, weniger Strom, weniger Wärme.' }
  ];
  const T = { ton: 20, toff: 40, cyc: 10, dTh: 105 };
  /* 一阶热模型：运行时升温（时间常数 ton，稳态 p²），停转时降温（时间常数 toff，自扇冷电机停转后散热更差）。
     损耗按 p² 计（假设铜损为主）；温升以额定稳态温升 105 K（F 级）为 1。精确到一阶，仅用来讲清楚趋势。 */
  function cycle(T0, p, ED) {
    const a = p * p, on = T.cyc * ED, off = T.cyc * (1 - ED);
    const Tp = a + (T0 - a) * Math.exp(-on / T.ton), Te = Tp * Math.exp(-off / T.toff);
    return [Tp, Te];
  }
  function peak(p, ED) { let T0 = 0, pk = 0; for (let c = 0; c < 60; c++) { const r = cycle(T0, p, ED); pk = r[0]; T0 = r[1]; } return pk; }
  function pmax(ED) { let a = 0.3, b = 6; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (peak(m, ED) > 1) b = m; else a = m; } return a; }
  window.THERM = { peak, pmax, T };

  X.block('ch5', {
    id: 'x-plate', title: 'Ein Typenschild lesen: Wofür steht jede Zahl?',
    why3: ['Typenschild', ['Am ersten Tag im Praktikum, bei der Umrichterauswahl oder bei der Fehlersuche hast du zuerst dieses kleine Metallschild in der Hand – aber die Zahlen darauf sehen alle ähnlich aus.', 'An einem neuen Ort liest du zuerst die „Bedienungsanleitung“; beim Motor ist sie aufs Typenschild graviert, nur stehen dort lauter Abkürzungen.'], ['Jede Zahl auf dem Typenschild entspricht einer Größe aus den früheren Kapiteln: Leistung, Spannung, Strom, Leistungsfaktor, Drehzahl, Isolierung, Betriebsart. Klick darauf und du siehst, was sie ist und wie man sie nutzt.', 'Klick auf jeden Eintrag und du erfährst, was er sagt und welche Punkte du bei der Auswahl von Zubehör brauchst.'], ['Alltag: das Schild an Waschmaschine und Pumpenmotor<br>', 'Werk / Anlage: Umrichter auswählen (Nennstrom), Motor tauschen (Leistung, Drehzahl, Schutzart und Isolierstoffklasse)']],
    how: 'Klick auf einen beliebigen Eintrag des Typenschilds: Unten steht, was er bedeutet und zu welcher Größe aus den früheren Kapiteln er gehört.',
    ana: 'Das Typenschild ist der „Personalausweis“ des Motors: wie viel Kraft er bringt, wie viel Strom er zieht, wie lange er durchhält und wie empfindlich er auf Wasser und Staub ist.',
    html: p => `<div class="plate" id="${p}p"><div class="plate-h"><b>Drehstrom-Asynchronmaschine</b><span>BEISPIEL · 4 Pole</span></div><div class="plate-g">${PLATE.map(x => `<button type="button" data-k="${x.k}" aria-pressed="${x.k === 'p'}">${x.t}</button>`).join('')}</div><div class="plate-x" id="${p}x"></div></div>`,
    init: p => {
      const el = document.getElementById(p + 'p'), box = document.getElementById(p + 'x');
      const show = k => { const x = PLATE.find(y => y.k === k); box.innerHTML = `<p class="hard"><b>${x.t}</b>: ${x.h}</p><p class="soft"><b>${x.t}</b>: ${x.s}</p>`; el.querySelectorAll('.plate-g button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
      el.querySelector('.plate-g').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); });
      show('p');
    },
    guess: { q: 'Auf dem Typenschild eines Motors stehen 11 kW, cos φ 0.83 und ein Wirkungsgrad von 91.4 %. Wie groß ist die aus dem Netz aufgenommene <b>Wirkleistung</b> ungefähr?', opts: ['11 kW', '12.0 kW', '13.3 kW'], a: 1, why: 'Die Typenschildleistung ist die Abgabe an der Welle, die Netzaufnahme = 11 / 0.914 ≈ 12.0 kW. 13.3 kW entstehen, wenn du 11 durch cos φ (0.83) teilst – da hältst du den Leistungsfaktor für den Wirkungsgrad. Die Scheinleistung ist 12.0 / 0.83 ≈ 14.5 kVA.' },
    tr: [['Klick auf „1460 min⁻¹“ und rechne im Kopf: Wie groß ist der Schlupf?', 'Synchrone Drehzahl 1500, Schlupfdrehzahl 40 r/min, Schlupf 40/1500 ≈ 2.7 %. Nennmoment 9550 × 11 / 1460 ≈ 72 N·m (passt zu den 72 N·m aus Kapitel 9).'], ['Klick auf „21 A / 12.1 A“ und rate: Warum gibt es zwei Ströme?', 'Derselbe Motor in Δ (400 V) hat 21 A Leiterstrom; in Y (690 V) sind es 21/√3 ≈ 12.1 A. Gleiche Leistung, √3-fache Spannung – der Strom sinkt auf 1/√3.']],
    ex: ['Kann dieser Motor an einem 15-kW-Umrichter betrieben werden?', 'Typenschild: 11 kW, 400 V Δ, 21 A, cos φ 0.83, η = 91.4 %. Umrichter A: 22 A Nennausgangsstrom (übliche 11-kW-Ausführung); Umrichter B: 32 A (15-kW-Ausführung). Welchen nimmst du?', ['Nach dem Strom auswählen, nicht nach der Leistung: Der Nennausgangsstrom des Umrichters muss ≥ dem Motor-Nennstrom von 21 A sein.', 'Umrichter A (22 A) reicht, B (32 A) geht auch, ist aber teurer und größer – und der Motorschutz wird auf 21 A eingestellt, nicht auf 32 A.', 'Der Motor ist in Δ geschaltet; bei 400 V Ausgang liegen also 400 V an jedem Strang, genau wie auf dem Typenschild. Falsch in Y verdrahtet bekäme jeder Strang nur 231 V, der Fluss reicht nicht und der Motor schleppt die Nennlast nicht.']]
  });
  X.block('ch5', {
    id: 'x-duty', title: 'Betriebsart und Übertemperatur: dauernd, kurz, mit Pausen',
    why3: ['Betriebsart und Übertemperatur', ['Die Nennwerte auf dem Typenschild gelten für „dauernd so arbeiten“. In der Praxis hebt ein Kran aber nur ein paar Minuten, ein Förderband läuft mit Pausen. Darf der Motor dann etwas mehr leisten?', 'Wer „eine Weile arbeitet und dann Pause macht“, kann kräftiger zupacken als einer, der dauernd arbeitet – solange er in der Pause die Wärme loswird.'], ['Die Grenze des Motors ist die Temperatur: Verluste erwärmen die Wicklung, über der Isolierstoffklasse altert sie. Die Temperatur ändert sich langsam (Zeitkonstante etliche zehn Minuten), deshalb darf man bei Kurzzeit- oder Aussetzbetrieb mit mehr als der Nennlast fahren.', 'Die Wärme sammelt sich langsam an, in der Pause kühlt er wieder ab; kurz arbeiten heißt also: mehr Kraft erlaubt.'], ['Alltag: Aufzugsantrieb, Waschmaschinenmotor (arbeiten mit Pausen)<br>', 'Werk / Anlage: Kran, Presse (S3 Aussetzbetrieb); Ventilantrieb (S2 Kurzzeitbetrieb)']],
    how: 'Wärmemodell: Die Übertemperatur steigt mit Zeitkonstante 20 min, beim Stillstand kühlt sie schlechter ab (Konstante 40 min); die Verluste gehen mit Last² (v. a. Kupferverluste), Periode 10 min, Grenze sind 105 K (Klasse F). Zieh an „Last“ und „Einschaltanteil“ und schau, ob die Temperatur über die Linie geht.',
    ana: 'Der Motor ist wie ein Wasserkocher: Unter Strom heizt er, erst im Stand kühlt er ab; Aufheizen und Abkühlen dauern. Lässt du ihn nur kurz laufen, ist das Wasser noch nicht kochend – also darfst du stärker einheizen.',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}g"></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'p', label: 'Last (Vielfaches der Nennlast)', min: 0.5, max: 2, step: 0.05, v: 1.3, fmt: v => v.toFixed(2) + ' ×' },
        { k: 'ed', label: 'Einschaltanteil ED (Periode 10 min)', min: 0.1, max: 1, step: 0.05, v: 0.4, fmt: v => (v * 100).toFixed(0) + ' %' }], draw);
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(240, Math.min(320, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 }, C = U.C;
        const F = U.frame(ctx, box, { xr: [0, 120], yr: [0, 160], xticks: [0, 30, 60, 90, 120], yticks: [0, 40, 80, 105, 160], xlabel: 't / min', ylabel: 'Δθ / K' });
        U.hline(ctx, F, 105, C.red, [6, 4]); U.text(ctx, 'Grenze Klasse F 105 K', box.x + box.w - 4, F.Y(105) - 8, C.red, 'right', 12, 700);
        const pts = []; let T0 = 0;
        for (let t = 0; t <= 120; t += 0.5) {
          const c = Math.floor(t / T.cyc), tc = t - c * T.cyc;
          if (tc === 0 && t > 0) { /* start of new cycle state is continuous */ }
          pts.push([t, 0]);
        }
        /* 逐步积分 */
        let th = 0; const a = st.p * st.p;
        for (let i = 0; i < pts.length; i++) { const t = pts[i][0], tc = t % T.cyc, on = tc < T.cyc * st.ed - 1e-9 && st.ed > 0; if (i > 0) { th += on ? (a - th) / T.ton * 0.5 : -th / T.toff * 0.5; } pts[i][1] = th * T.dTh; }
        F.clip(); U.path(ctx, F, pts, peak(st.p, st.ed) > 1 ? C.red : C.blue, 2.6); F.unclip();
      });
      function draw() {
        const pk = peak(st.p, st.ed), pm = pmax(st.ed);
        U.stats(document.getElementById(p + 's'), [
          { l: 'Spitzen-Übertemperatur im eingeschwungenen Zustand', v: (pk * T.dTh).toFixed(0) + ' K', cls: pk > 1 ? 'bad' : '' },
          { l: 'Anteil an der Grenze (105 K)', v: (pk * 100).toFixed(0) + ' %', cls: pk > 1 ? 'bad' : '' },
          { l: 'Zulässige Höchstlast bei diesem Einschaltanteil', v: pm.toFixed(2) + ' ×' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: 'Nach dem vereinfachten Wärmemodell oben: Welche Last kann derselbe Motor bei „40 % ein, 60 % aus“ (S3 40 %) etwa aushalten, ohne zu heiß zu werden?', opts: ['1,0-fach (Nennlast)', 'etwa 1,3-fach', 'etwa 2-fach'], a: 1, why: 'Das Modell ergibt etwa das 1,28-Fache. Im Aussetzbetrieb wird in der Pause die Wärme abgeführt, deshalb darf man etwas kräftiger zupacken; da die Temperatur aber träge ist, geht nicht beliebig viel: Bei 2-facher Last würde schon der Einschaltabschnitt weit über die Grenze kochen.' },
    tr: [['Zieh den „Einschaltanteil“ auf 100 % und die „Last“ auf 1,0', 'Die Übertemperatur steigt bis 105 K und bleibt dort – genau an der Linie: Das bedeutet Nennbetrieb S1.'], ['Zieh den „Einschaltanteil“ auf 25 % und die „Last“ Schritt für Schritt hoch', 'Zulässige Höchstlast etwa das 1,51-Fache: Je kleiner der Einschaltanteil, desto mehr darfst du drauflegen; das ist aber nur ein Modell – in der Praxis gilt der S3-Nennwert des Herstellers.'], ['„Einschaltanteil“ auf 60 %, „Last“ auf das 1,3-Fache', 'Die Spitzen-Übertemperatur im Beharrungszustand liegt bei etwa dem 1,33-Fachen der Grenze (rund 140 K), also darüber; bei 40 % Einschaltanteil sind es nur etwa 1,04-fach, knapp an der Linie: Gleiche Last, aber längere Einschaltzeit geht nicht.']],
    ex: ['Wie viel mehr geht im Kurzzeitbetrieb S2?', 'Derselbe Motor (thermische Zeitkonstante 20 min) soll nur 30 min am Stück unter Strom stehen und danach ganz auf Umgebungstemperatur abkühlen. Das Wievielfache der Nennlast ist höchstens erlaubt?', ['Nach 30 min: Übertemperatur = p² × (1 − e^(−30/20)) = p² × 0,777.', 'Gleich 1 setzen (nicht über der Grenze): p = 1 / √0,777 = 1,135.', 'Für S2 30 min darfst du also etwa das 1,13-Fache der Nennlast fahren, mehr wird zu heiß. Bei nur 10 min: p = 1/√(1 − e^(−0,5)) = 1,6-fach.']]
  });
  X.mis('ch5', [
    '<b>Missverständnis: Die Leistung auf dem Typenschild ist die Leistung, die der Motor aus dem Netz zieht.</b>11 kW ist die mechanische Leistung an der Welle; aus dem Netz kommen etwa 12.0 kW, die Scheinleistung liegt bei etwa 14.5 kVA.',
    '<b>Missverständnis: Solange man unter der Nennleistung bleibt, kann man den Motor beliebig einsetzen.</b>Zu den Nennwerten gehört die Betriebsart S1 (Dauerbetrieb); im Aussetz- und Kurzzeitbetrieb geht mehr, aber bei häufigem Starten und Stoppen muss auch die Erwärmung durch den Anlaufstrom mitgerechnet werden – dann wählst du nach den S3-/S4-Nennwerten des Herstellers.'
  ]);
  X.ref('ch5', '<b>Neu: Typenschild und Betriebsart:</b>Deutschland: Fischer, „Elektrische Maschinen“, Erwärmung und Betriebsarten (S1–S9), IEC 60034 für Nennwerte; englischsprachig: Chapman, „Electric Machinery Fundamentals“, Abschnitt zu Nennwerten und Erwärmung von Maschinen.');
})();

/* ===== 读一页数据手册（第 1 章） ===== */
(function () {
  const Rds = T => 0.19 * (1 + (T - 25) / 125);                  /* 示例管：25 °C 0.19 Ω，150 °C 0.38 Ω */
  const Rth = 0.8;
  const idmax = Tc => Tc >= 150 ? 0 : Math.sqrt((150 - Tc) / (Rth * Rds(150)));
  function tj(Tc, I) { let T = Tc; for (let k = 0; k < 200; k++) T = Tc + Rth * I * I * Rds(T); return T; }
  window.DSHEET = { idmax, tj, Rds };
  const ROWS = [
    { k: 'v', t: 'V_DSS 600 V', h: 'Drain-Source-Durchbruchsspannung: die höchste Spannung, die er im Aus-Zustand aushält. Bei 325–400 V Zwischenkreis brauchst du Reserve, üblich sind höchstens 70 % des Nennwerts, denn beim Abschalten kommen noch Schaltspitzen dazu.', s: 'Wie viel Druck dieses Rohr aushält.' },
    { k: 'i', t: 'I_D 20 A (T_C = 25 °C)', h: '<b>Wird am häufigsten falsch gelesen.</b> Das ist der Dauerstrom bei konstant 25 °C Gehäusetemperatur – mit Kühlkörper ist das Gehäuse längst wärmer. Bei 100 °C Gehäusetemperatur bleiben nur noch etwa 12,8 A (siehe Kurve rechts).', s: '„20 A“ gilt nur bei kühlem Traumwetter. In der Praxis wird das Gehäuse warm, dann fließt viel weniger.' },
    { k: 'r', t: 'R_DS(on) 0.19 Ω (25 °C, typisch)', h: 'Durchlasswiderstand, bestimmt die Durchlassverluste P = R·I_rms² (Kapitel 1). Je heißer, desto größer: bei 150 °C etwa doppelt so groß (0,38 Ω). Auslegen nach <b>Maximalwert und Heißwert</b>, nicht nach dem typischen Wert.', s: 'Der Reibungswiderstand bei ganz geöffnetem Ventil. Je heißer, desto größer.' },
    { k: 'q', t: 'Q_g 40 nC', h: 'Gateladung: die Ladung, um das Gate zu füllen. Willst du in 40 ns einschalten, brauchst du einen Treiberstrom I_g = Q_g / t ≈ 1 A; Treiberverlust P = Q_g·U_GS·f_s = 40 nC × 10 V × 100 kHz = 0,04 W.', s: 'Wie viel Kraft es kostet, den Ventilknopf ganz durchzudrücken. Je mühsamer, desto langsamer schaltet es.' },
    { k: 't', t: 'V_GS(th) 3 V (2–4 V)', h: 'Gate-Schwellenspannung: Erst darüber beginnt das Bauteil zu leiten. Der Bereich ist breit, und bei Hitze sinkt der Wert – dann schaltet es leichter versehentlich ein.', s: 'Der Druck, bei dem das Ventil gerade locker wird. Zu nah dran reicht eine kleine Störung zum Öffnen.' },
    { k: 'h', t: 'R_thJC 0.8 K/W', h: 'Wärmewiderstand Sperrschicht zu Gehäuse. T_j = T_C + P·R_thJC (dazu kommt der Wärmewiderstand des Kühlkörpers). Je kleiner, desto kühler bleibt der Chip bei gleicher Verlustleistung.', s: 'Wie schwer die Wärme vom Chip ans Gehäuse kommt. Kleiner ist besser.' },
    { k: 'j', t: 'T_j,max 150 °C', h: 'Höchste Sperrschichttemperatur (Chiptemperatur). Beim Auslegen 20–30 K Reserve lassen und nicht genau auf 150 °C rechnen.', s: 'Die Obergrenze, bis zu der der Chip heiß werden darf.' },
    { k: 'd', t: 'V_SD 1.2 V, t_rr 300 ns', h: 'Durchlassspannung und Sperrerholzeit der Body-Diode (der im MOSFET eingebaute Freilaufdiode). Je länger t_rr, desto größer die Verluste und Spitzen beim Schalten des Brückenzweigs.', s: 'Das eingebaute Rückschlagventil. Je langsamer es schließt, desto eher tropft es durch.' },
    { k: 'a', t: 'Sicherer Arbeitsbereich SOA', h: 'Im Diagramm ist die Fläche in der Spannungs-Strom-Ebene gezeichnet, die das Bauteil gleichzeitig aushält; je kürzer der Impuls, desto größer die Fläche. Die Schaltbahn muss ganz innerhalb der SOA liegen – Nennwerte allein reichen nicht.', s: 'Der Bereich, in dem es nicht kaputtgeht. Hohe Spannung und großer Strom zusammen gehen nicht lange gut.' }
  ];
  X.block('ch1', {
    id: 'x-ds', title: 'Ein Datenblatt lesen: Welchen Zahlen darfst du trauen, und wo musst du abziehen?',
    why3: ['Datenblatt', ['Ob du ein Bauteil auswählst oder einen Fehler suchst – am Ende blätterst du im Datenblatt. Aber die große Zahl auf Seite 1 (z. B. 20 A) ist nicht der Strom, den du wirklich nutzen kannst.', 'Beim Einkaufen liest man die Höchstwerte auf der Verpackung, gemessen unter idealsten Bedingungen. Im echten Einsatz musst du Abstriche machen.'], ['Jede Zahl im Datenblatt entspricht einer Größe aus den früheren Kapiteln: Sperrspannung, Durchlasswiderstand (Durchlassverluste), Gateladung (Ansteuerung und Schaltgeschwindigkeit), Wärmewiderstand (Sperrschichttemperatur), SOA (sicherer Bereich). Klick drauf und du weißt, was jede Zahl tut und wo du abziehen musst.', 'Klick auf jede Zahl und du erfährst, was sie sagt – und wann du für heiße Tage abziehen musst.'], ['Alltag: Du willst selbst ein defektes Bauteil in Netzteil oder Ladegerät tauschen und musst das Datenblatt lesen<br>', 'Werk / Anlage: Ersatzauswahl bei der Reparatur von Antrieben, Kühlauslegung von Umrichtern, Suche nach „warum geht dieses Bauteil immer wieder kaputt“']],
    how: 'Klick auf jede Zeile des Datenblatts links und lies, was sie ist und in welchem Kapitel sie vorkommt. Rechts zieh an „Gehäusetemperatur“ und „wirklicher Strom“: Seite 1 verspricht 20 A, bei 100 °C Gehäuse gehen nur noch 12,8 A dauernd – und bei 10 A und 90 °C Gehäuse ist der Chip schon bei 116 °C.',
    ana: 'Die Zahl auf Seite 1 des Datenblatts ist wie die Höchstgeschwindigkeit 250 km/h eines Autos. Sie gilt nur auf idealer Straße bei kühlem Wetter.',
    html: p => `<div class="g2b"><div class="plate"><div class="plate-h"><b>Beispiel: 600-V-MOSFET (TO-220)</b><span>Fiktives Bauteil, nur zur Lehre</span></div><div class="plate-g" id="${p}g">${ROWS.map(r => `<button type="button" data-k="${r.k}" aria-pressed="${r.k === 'i'}">${r.t}</button>`).join('')}</div><div class="plate-x" id="${p}x"></div></div><div><div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="cap">Zulässiger Dauerstrom I_D sinkt mit der Gehäusetemperatur</div><div class="plot" id="${p}p"></div></div></div>`,
    init: p => {
      const g = document.getElementById(p + 'g'), box = document.getElementById(p + 'x');
      const show = k => { const x = ROWS.find(r => r.k === k); box.innerHTML = `<p class="hard"><b>${X.sb(x.t)}</b>: ${X.sb(x.h)}</p><p class="soft"><b>${X.sb(x.t)}</b>: ${x.s}</p>`; g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); }); show('i');
      g.querySelectorAll('button').forEach(b => { b.innerHTML = X.sb(b.innerHTML); });
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'tc', label: 'Gehäusetemperatur T_C', min: 25, max: 125, step: 1, v: 90, fmt: v => v + ' °C' },
        { k: 'i', label: 'Wirklicher Strom (Effektivwert)', min: 1, max: 20, step: 0.5, v: 10, fmt: v => v.toFixed(1) + ' A' }], draw);
      const cv = U.canvas(document.getElementById(p + 'p'), w => Math.max(220, Math.min(280, w * 0.7)), o => {
        const ctx = o.ctx, C = U.C, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 };
        const F = U.frame(ctx, box, { xr: [25, 150], yr: [0, 22], xticks: [25, 50, 75, 100, 125, 150], yticks: [0, 5, 10, 15, 20], xlabel: 'T_C / °C', ylabel: 'I_D / A'.replace('I_D', 'ID') });
        const pts = []; for (let t = 25; t <= 150; t += 1) pts.push([t, idmax(t)]);
        F.clip(); U.path(ctx, F, pts, C.blue, 2.6); F.unclip();
        U.dot(ctx, F, st.tc, st.i, tj(st.tc, st.i) > 150 ? C.red : C.gold, 6);
        U.text(ctx, 'Große Zahl auf Seite 1: 20 A', F.X(28), F.Y(20) - 10, C.mut, 'left', 12, 700);
      });
      function draw() {
        const T = tj(st.tc, st.i), P = st.i * st.i * Rds(T);
        U.stats(document.getElementById(p + 's'), [{ l: 'Zulässiger Dauerstrom bei dieser Gehäusetemperatur', v: idmax(st.tc).toFixed(1) + ' A' }, { l: 'Sperrschichttemperatur T_j', v: T.toFixed(0) + ' °C', cls: T > 150 ? 'bad' : '' }, { l: 'Durchlassverluste', v: P.toFixed(0) + ' W' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: 'Auf Seite 1 des Datenblatts steht I_D = 20 A (T_C = 25 °C). Mit Kühlkörper stellt sich das Gehäuse auf 100 °C ein. Wie viel Dauerstrom geht jetzt noch?', opts: ['immer noch 20 A', 'etwa 12,8 A', 'etwa 5 A'], a: 1, why: 'Mit R_thJC = 0,8 K/W und R_DS(on) = 0,38 Ω bei 150 °C: I = √[(150 − 100)/(0,8 × 0,38)] ≈ 12,8 A. Je höher die Gehäusetemperatur, desto stärker sinkt der zulässige Strom mit der Wurzel – bei 150 °C ist er null.' },
    tr: [['Zieh „Gehäusetemperatur“ auf 25 °C und „Strom“ auf 20 A', 'Die Sperrschichttemperatur liegt bei etwa 143 °C, gerade noch unter 150 °C: 20 A gelten nur bei 25 °C Gehäuse.'], ['„Gehäusetemperatur“ auf 100 °C, „Strom“ weiter 20 A', 'Die Rechnung ergibt etwa 289 °C Sperrschichttemperatur (roter Punkt, weit über 150 °C – in Wirklichkeit wäre das Bauteil längst hin); dreh den Strom auf 12,8 A zurück, dann landest du bei etwa 150 °C.']],
    ex: ['Wird dieses Bauteil auf deinem Kühlkörper zu heiß?', 'Gehäusetemperatur gemessen 90 °C, Effektivstrom 10 A, R_thJC = 0,8 K/W, R_DS(on) steigt mit der Temperatur linear von 0,19 Ω (25 °C) auf 0,38 Ω (150 °C). Gesucht: Sperrschichttemperatur.', ['Erst R_DS(on) schätzen: annahme T_j = 100 °C, R = 0,19 × (1 + 75/125) = 0,304 Ω, P = 10² × 0,304 = 30,4 W.', 'T_j = 90 + 0,8 × 30,4 = 114 °C; mit dem neuen T_j noch einmal: R = 0,19 × (1 + 89/125) = 0,325 Ω, P = 32,5 W, T_j = 90 + 26 = 116 °C; ein weiterer Durchlauf ändert kaum noch etwas.', 'Also T_j ≈ 116 °C, bis 150 °C bleiben 34 K Reserve; das ist vernünftig (üblich sind ≥ 20–30 K).']]
  });
  X.mis('ch1', ['<b>Missverständnis: Der Maximalstrom auf Seite 1 des Datenblatts ist der Strom, den ich nutzen darf.</b>Diese Zahl gilt für 25 °C Gehäuse; im echten Betrieb musst du die Sperrschichttemperatur mit Gehäusetemperatur, Schaltverlusten und Wärmewiderstand neu berechnen (siehe Kasten oben).']);
  X.ref('ch1', '<b>Neu: Datenblatt lesen:</b>Deutschland: Probst, „Leistungselektronik für Bachelors“, Bauteildaten und Derating; englischsprachig: Mohan, „Power Electronics“, Bauteileigenschaften und Auswahl.');
})();

/* ===== 整流桥 + 电容：电流为什么是窄脉冲，以及 PFC（第 2 章） ===== */
(function () {
  const rad = Math.PI / 180;
  /* 单相二极管桥 + 母线电容 + 电阻负载；电网侧有 0.4 mH + 0.5 Ω 的线路阻抗。数值积分到稳态，取最后一个周期。 */
  function rect(P, Cu, pfc) {
    const U = 230, w = 2 * Math.PI * 50, Ls = 0.4e-3, Rs = 0.5, C = Cu * 1e-6, dt = 4e-6, N = Math.round(0.02 / dt);
    const T = [], us = [], is = [], vs = [];
    if (pfc) {
      const I = P / (U * 0.995);
      for (let n = 0; n < N; n += 5) { const x = w * n * dt; T.push(n * dt * 1000); us.push(Math.SQRT2 * U * Math.sin(x)); is.push(Math.SQRT2 * I * (Math.sin(x) + 0.08 * Math.sin(3 * x) + 0.06 * Math.sin(5 * x)) / Math.sqrt(1.01)); vs.push(400); }
    } else {
      let vc = 300, i = 0;
      for (let cyc = 0; cyc < 25; cyc++) for (let n = 0; n < N; n++) {
        const u = Math.SQRT2 * U * Math.sin(w * n * dt), ur = Math.abs(u);
        let ni = i + (ur - vc - Rs * i) / Ls * dt; if (ni < 0) ni = 0;
        vc += (ni - P / Math.max(vc, 60)) / C * dt; i = ni;   /* 恒功率负载（像开关电源后级）*/
        if (cyc === 24 && n % 5 === 0) { T.push(n * dt * 1000); us.push(u); is.push(u >= 0 ? i : -i); vs.push(vc); }
      }
    }
    const n = is.length; let s2 = 0, pw = 0, a = 0, b = 0;
    for (let k = 0; k < n; k++) { s2 += is[k] * is[k]; pw += us[k] * is[k]; const x = 2 * Math.PI * k / n; a += is[k] * Math.sin(x); b += is[k] * Math.cos(x); }
    const Irms = Math.sqrt(s2 / n), I1 = Math.sqrt(a * a + b * b) * 2 / n / Math.SQRT2, thd = Math.sqrt(Math.max(0, Irms * Irms - I1 * I1)) / I1, Pin = pw / n;
    return { T, us, is, vs, Irms, I1, thd, pf: Pin / (U * Irms), Pin, rip: Math.max(...vs) - Math.min(...vs), Ipk: Math.max(...is) };
  }
  window.RECT = rect;
  X.block('ch2', {
    id: 'x-rc', title: 'Gleichrichterbrücke + Kondensator: Der Strom wird zum schmalen Impuls, PFC macht ihn wieder sinusförmig',
    why3: ['Gleichrichterbrücke mit Kondensator und PFC', ['Die bisherigen Gleichrichter arbeiten auf einen Widerstand oder eine große Induktivität und liefern eine pulsierende Ausgangsspannung. Handynetzteile und Umrichter-Zwischenkreise brauchen aber „ruhige Gleichspannung“ – also hängt man nach dem Gleichrichter einen großen Kondensator parallel.', 'Für gleichmäßigen Wasserdruck setzt du hinter das Rohr einen großen Tank. Der Tank ist aber immer voll, Wasser kommt nur in dem kurzen Moment hinein, in dem der Rohrdruck höher ist als im Tank.'], ['Der Kondensator glättet die Gleichspannung, der Preis dafür: Die Dioden leiten nur in dem kurzen Abschnitt, in dem die Netzspannung über der Kondensatorspannung liegt (ein paar Millisekunden pro Halbwelle), und der Strom wird ein schmaler Impuls mit THD weit über 120 %. PFC setzt zwischen Gleichrichterbrücke und Kondensator einen Hochsetzsteller (Kapitel 3), der den Eingangsstrom der Spannungsform nachführt.', 'Der Tank hält den Druck stabil, der Preis ist ein heftiger Schwall nur beim Spitzenwert. PFC ist wie ein kluges Ventil vor dem Tank, das das Wasser gleichmäßig hereinlässt.'], ['Alltag: PFC-Schaltungen in Handy- und PC-Netzteilen, LED-Treibern<br>', 'Werk / Anlage: Gleichrichterbrücke + Zwischenkreiskondensator im Umrichter (oft mit Netzdrossel), Servernetzteile']],
    how: 'Netz 230 V / 50 Hz, Netzimpedanz etwa 0,4 mH + 0,5 Ω, hinter der Gleichrichterbrücke Zwischenkreiskondensator und ohmsche Last. Ändere Leistung und Kapazität und beobachte die Form des Eingangsstroms, THD und Leistungsfaktor. Schalte auf „mit PFC“ und der Strom wird fast wieder sinusförmig.',
    ana: 'Ein großer Tank hält den Druck stabil, aber das Wasser schießt nur in dem kurzen Moment hinein, in dem der Rohrdruck den Tankdruck übersteigt. Je größer der Tank, desto ruhiger der Druck und desto heftiger der Schwall.',
    html: p => `<div class="chips" id="${p}m"></div><div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="g2b"><div><div class="cap">Netzspannung, Zwischenkreisspannung (V)</div><div class="plot" id="${p}a"></div></div><div><div class="cap">Eingangsstrom (A)</div><div class="plot" id="${p}b"></div></div></div>`,
    init: p => {
      let pfc = false, R;
      U.chips(document.getElementById(p + 'm'), [{ k: 'n', label: 'ohne PFC (Gleichrichterbrücke + Kondensator)' }, { k: 'y', label: 'mit PFC (Hochsetzsteller, typische Werte)' }], k => { pfc = k === 'y'; draw(); }, 'n');
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'P', label: 'Lastleistung', min: 200, max: 2300, step: 50, v: 1000, fmt: v => v + ' W' },
        { k: 'C', label: 'Zwischenkreiskondensator', min: 220, max: 2200, step: 1, log: true, v: 470, fmt: v => v.toFixed(0) + ' µF' }], draw);
      const C = U.C;
      const A = U.canvas(document.getElementById(p + 'a'), w => Math.max(220, Math.min(280, w * 0.6)), o => {
        const ctx = o.ctx, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 };
        const F = U.frame(ctx, box, { xr: [0, 20], yr: [-400, 450], xticks: [0, 5, 10, 15, 20], yticks: [-300, 0, 300], xlabel: 't / ms', axes0: true });
        F.clip(); U.path(ctx, F, R.T.map((t, k) => [t, R.us[k]]), C.mut, 2, [5, 4]); U.path(ctx, F, R.T.map((t, k) => [t, R.vs[k]]), C.blue, 2.6); F.unclip();
      });
      const B = U.canvas(document.getElementById(p + 'b'), w => Math.max(220, Math.min(280, w * 0.6)), o => {
        const ctx = o.ctx, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 }, ym = Math.max(20, Math.ceil(R.Ipk / 10) * 10);
        const F = U.frame(ctx, box, { xr: [0, 20], yr: [-ym, ym], xticks: [0, 5, 10, 15, 20], yticks: [-ym, 0, ym], xlabel: 't / ms', axes0: true });
        F.clip(); U.path(ctx, F, R.T.map((t, k) => [t, R.is[k]]), C.red, 2.6); F.unclip();
      });
      function draw() {
        R = rect(st.P, st.C, pfc);
        U.stats(document.getElementById(p + 's'), [{ l: 'Eingangsstrom Effektivwert', v: R.Irms.toFixed(1) + ' A' }, { l: 'Strom-THD', v: (R.thd * 100).toFixed(0) + ' %', cls: R.thd > 0.5 ? 'bad' : '' }, { l: 'Leistungsfaktor', v: R.pf.toFixed(2), cls: R.pf < 0.8 ? 'bad' : '' }, { l: 'Welligkeit der Zwischenkreisspannung', v: R.rip.toFixed(0) + ' V' }]);
        A.redraw(); B.redraw();
      }
      draw();
    },
    guess: { q: 'Was für eine Form hat der Eingangsstrom, wenn hinter der Gleichrichterbrücke ein großer Kondensator sitzt?', opts: ['ein Sinus wie die Spannung', 'pro Halbwelle ein schmaler Impuls nahe der Spannungsspitze', 'ein Rechteck'], a: 1, why: 'Die Dioden leiten nur, wenn die Netzspannung höher ist als die Kondensatorspannung. Deshalb fließt Strom nur in dem kurzen Stück um die Spitze herum – ein schmaler, hoher Impuls statt eines Sinus.' },
    tr: [['„ohne PFC“ wählen, Leistung 1000 W, Kondensator von 220 µF auf 2200 µF ziehen', 'Die Welligkeit der Zwischenkreisspannung sinkt von etwa 117 V auf etwa 11 V (glatter), aber die Stromspitze liegt weiter bei etwa 23 A (ideales PFC bräuchte nur etwa 6 A), THD bleibt über 130 % und der Leistungsfaktor nur bei 0,54–0,59: Ein größerer Kondensator macht die Zwischenspannung glatt, nicht den Strom besser.'], ['Auf „mit PFC“ schalten, sonst nichts ändern', 'Der Strom wird fast sinusförmig, THD etwa 10 %, Leistungsfaktor etwa 0,99, der Effektivstrom ist fast gleich dem Idealwert (P/U).']],
    ex: ['Wie viel mehr Strom zieht das Netz bei denselben 1 kW?', '230 V einphasig, Last 1 kW. Gesucht sind die Effektivströme für eine ideale Last (λ = 1) und für die Gleichrichterbrücke + 470 µF oben (ohne PFC).', ['Ideal: I = P/U = 1000/230 = 4,35 A.', 'Gleichrichterbrücke + 470 µF (Simulation, Netz 0,4 mH + 0,5 Ω): Effektivstrom 8,2 A, Leistungsfaktor 0,55, THD ≈ 149 %, Spitze etwa 27 A.', 'Gegenrechnung mit I = P/(U·λ): 1033 W (mit Leitungsverlusten)/(230 × 0,549) ≈ 8,2 A, also etwa 88 % mehr als ideal; mit PFC nur 4,37 A bei Leistungsfaktor 0,995.']]
  });
  X.mis('ch2', ['<b>Missverständnis: Ein größerer Zwischenkreiskondensator verbessert den Eingangsstrom.</b>Mehr Kapazität macht nur die Zwischenkreisspannung glatter; der Eingangsstrom bleibt ein schmaler Impuls (bei 1 kW über 130 % THD und Leistungsfaktor unter 0,6). Gegen Oberschwingungen helfen eine Netzdrossel oder PFC.']);
  X.ref('ch2', '<b>Neu: Gleichrichterbrücke mit Kondensator und PFC:</b>Deutschland: Probst, „Leistungselektronik für Bachelors“, B2U mit Kondensator, Netzrückwirkungen; englischsprachig: Mohan, „Power Electronics“, diode-rectifier circuits und power-factor-correction.');
})();

/* ===== 故障现象速查（速查卡页） ===== */
(function () {
  const L = (id, t) => `<a href="#${id}">${t}</a>`;
  const ROWS = [
    ['Überstrom beim Beschleunigen (OC)', 'Beschleunigungszeit zu kurz eingestellt; Anhebung des Anlaufmoments zu groß; Kurzschluss in Motor oder Kabel; Last blockiert', L('ch5', 'Kapitel 5 Anlaufzeit') + ', ' + L('ch9', 'Kapitel 9 Anlaufstrom')],
    ['Überstrom bei gleichmäßiger Drehzahl', 'Last plötzlich größer; mechanischer Widerstand; Stromregler-Verstärkung zu hoch und schwingt', L('ch7', 'Kapitel 7 Stromregler') + ', ' + L('ch5', 'Kapitel 5 Arbeitspunkt')],
    ['Überspannung beim Bremsen (OV)', 'Zu schnell gebremst: Der Motor wird zum Generator und speist Energie in den Zwischenkreis zurück, dessen Spannung steigt; kein Bremswiderstand oder Rückspeiseeinheit vorhanden', L('ch6', 'Kapitel 6 Bremsen') + ', ' + L('lab', 'Prüfstand')],
    ['Unterspannung (UV)', 'Netzspannung niedrig oder kurz eingebrochen; Eingangsphase fehlt; Vorladung nicht abgeschlossen; Elektrolytkondensator im Zwischenkreis gealtert', L('ch2', 'Kapitel 2 Gleichrichterbrücke + Kondensator')],
    ['Übertemperatur (OH)', 'Kühlkörper verstaubt, Lüfter steht, Schrank innen zu heiß, Schaltfrequenz zu hoch eingestellt', L('ch1', 'Kapitel 1 Schaltverluste und Datenblatt')],
    ['Motorüberlast (I²t)', 'Lange über dem Nennstrom; bei kleiner Drehzahl liefert der eigenbelüftete Lüfter zu wenig Luft; Motor zu klein gewählt', L('ch5', 'Kapitel 5 Typenschild und Betriebsart')],
    ['Erdschluss (GF)', 'Isolation von Motor oder Kabel beschädigt oder feucht; zu langes Kabel mit hohem Ableitstrom', L('ch5', 'Kapitel 5 Isolierstoffklasse')],
    ['Ausgangsphase fehlt, Motor brummt und dreht nicht', 'Ausgangsanschluss locker; Leistungsschalter einer Phase defekt; Wicklung unterbrochen', L('ch8', 'Kapitel 8 Drehfeld')],
    ['Motor dreht in die falsche Richtung', 'Phasenfolge vertauscht; zwei beliebige Phasen tauschen oder das Vorzeichen der Frequenz ändern', L('ch8', 'Kapitel 8 Zwei Phasen tauschen')],
    ['Ruckeln bei kleiner Drehzahl, ungleiches Moment', 'Einfluss der Totzeit; Drehgeberauflösung zu gering; Momentanhebung unpassend; Momentwelligkeit bei Blockkommutierung', L('ch4', 'Kapitel 4 Totzeit') + ', ' + L('ch10', 'Kapitel 10 Blockkommutierung')],
    ['Drehzahl erreicht den Nennwert nicht', 'Zwischenkreisspannung zu niedrig; Strombegrenzung greift; schon im Feldschwächbereich, Moment reicht nicht', L('ch6', 'Kapitel 6 Feldschwächung') + ', ' + L('ch10', 'Kapitel 10 Eckdrehzahl')],
    ['Trafo wird heiß, Kondensatoranlage auffällig', 'Hohe Oberschwingungsströme; Kompensationskondensatoren schwingen mit der Netzdrossel und verstärken die Oberschwingungen', L('ch2', 'Kapitel 2 Oberschwingungen und Leistungsfaktor')]
  ];
  const body = document.getElementById('cheatBody'); if (!body) return;
  const d = document.createElement('div'); d.className = 'w'; d.id = 'x-fault'; d.style.marginTop = '28px';
  d.innerHTML = `<h3>Praktikums-Spickzettel: Störung → mögliche Ursache → wo du nachliest<span class="tag b">Grundlagen</span></h3>` +
    why3Fault() + `<div class="scroll"><table class="stack dev"><thead><tr><th>Symptom</th><th>Häufige Ursachen</th><th>Nachlesen</th></tr></thead><tbody>${ROWS.map(r => `<tr><td data-l="Symptom"><b>${r[0]}</b></td><td data-l="Häufige Ursachen">${r[1]}</td><td data-l="Nachlesen">${r[2]}</td></tr>`).join('')}</tbody></table></div><p class="cap">Das sind typische Erscheinungen, die bei Umrichtern aller Hersteller vorkommen; die genauen Codes und Rücksetzverfahren stehen im Gerätehandbuch.</p>`;
  body.after(d);
  function why3Fault() { return X.hs && `<div class="why3"><h4>Erst mal fragen: Warum? Schnelle Fehlersuche</h4><p><b>Wozu brauchst du das:</b>Jedes Kapitel erklärt ein Stück Theorie, aber wenn der Umrichter Alarm meldet, siehst du nur einen Code und weißt nicht, wo du nachlesen sollst.</p><p><b>Was kann es:</b>Es geht vom „Symptom“ aus, listet die häufigsten Ursachen und verlinkt das Kapitel dieses Tutorials, das die Sache erklärt.</p><p><b>Wo wird es eingesetzt:</b>Alltag: Fehlercodes an Klimaanlage und Waschmaschine<br>Werk / Anlage: Meldungen an Umrichter- und Servoantrieben (OC, OV, UV, OH)</p></div>`; }
})();

/* ===== 谐波与功率因数（第 2 章） ===== */
(function () {
  X.block('ch2', {
    id: 'x-pf', title: 'Gesamtleistungsfaktor = Verschiebungsfaktor × Verzerrungsfaktor',
    why3: ['Verzerrungsfaktor', ['Bisher ging es nur darum, wie weit der Strom nachhinkt (Verschiebungsfaktor). Manche Geräte haben aber eine längst verbogene Stromform und verschwenden trotzdem Netzkapazität.', 'Bei denselben 2,3 kW muss durch die Leitung umso mehr Strom fließen, je verzerrter die Form ist. Der Überschuss arbeitet nicht.'], ['Zerlege den Gesamtleistungsfaktor in zwei Faktoren: den Verschiebungsfaktor cos φ (wie weit die Welle insgesamt nachhinkt) und den Verzerrungsfaktor 1/√(1+THD²) (wie verbogen die Form ist). Beide müssen nahe 1 sein, keiner allein reicht.', 'Beim Gesamtleistungsfaktor zählt zweierlei: wie spät und wie krumm. Gegen das Späte hilft ein Kondensator, gegen das Krumme nur eine andere Schaltung (PFC) oder ein Filter.'], ['Alltag: PFC in Handynetzteilen und PC-Netzteilen<br>', 'Werk / Anlage: Netzdrossel vor dem Umrichter, Trafo und Kabel nach dem Strom mit Oberschwingungen auslegen, Leistungsfaktor auf der Stromrechnung']],
    how: 'Strom = Grundschwingung (ein Sinus) + 5. und 7. Oberschwingung; THD ist das Verhältnis von Oberschwingungs-Effektivwert zu Grundschwingungs-Effektivwert. Für ein einphasiges Gerät mit fest 230 V und 2,3 kW siehst du, wie sich Gesamtleistungsfaktor und nötiger Strom ändern.',
    ana: 'Stell dir vor, du willst 10 Eimer Wasser auf die andere Seite bringen. Drängen sich die Träger durcheinander, muss der Weg viel breiter sein. Je krummer, desto breiter – aber auf dem breiteren Weg kommt kein Eimer mehr an.',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}g"></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'thd', label: 'Oberschwingungsgehalt des Stroms THD', min: 0, max: 1.5, step: 0.05, v: 1.3, fmt: v => (v * 100).toFixed(0) + ' %' },
        { k: 'phi', label: 'Verschiebungswinkel φ (wie weit der Strom nachhinkt)', min: 0, max: 60, step: 1, v: 0, fmt: v => v + '°' }], draw);
      const calc = () => { const dpf = Math.cos(st.phi * Math.PI / 180), df = 1 / Math.sqrt(1 + st.thd * st.thd), pf = dpf * df; return { dpf, df, pf, I: 2300 / (230 * pf) }; };
      window.PFCALC = (thd, phi) => { const o = { thd, phi }, dpf = Math.cos(phi * Math.PI / 180), df = 1 / Math.sqrt(1 + thd * thd); return { dpf, df, pf: dpf * df, I: 2300 / (230 * dpf * df) }; };
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(220, Math.min(300, w * 0.4)), o => {
        const ctx = o.ctx, C = U.C, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 }, r = calc();
        const F = U.frame(ctx, box, { xr: [0, 40], yr: [-3, 3], xticks: [0, 10, 20, 30, 40], yticks: [-2, 0, 2], xlabel: 't / ms', ylabel: 'i / u', axes0: true });
        const w0 = 2 * Math.PI * 50 / 1000, ph = st.phi * Math.PI / 180, A = Math.SQRT2 * r.I / 1;   /* 以所需电流的有效值作幅度基准 */
        const i1 = A / Math.sqrt(1 + st.thd * st.thd);  /* 基波有效值使 P 不变：I1 = I·DF */
        const pts = [], pu = [];
        for (let t = 0; t <= 40; t += 0.2) { const x = w0 * t; pu.push([t, 2.2 * Math.sin(x)]); const i = Math.SQRT2 * (r.I * r.df) * (Math.sin(x - ph) + st.thd * (0.8 * Math.sin(5 * x - 5 * ph) + 0.6 * Math.sin(7 * x - 7 * ph))); pts.push([t, i / 8]); }
        F.clip(); U.path(ctx, F, pu, C.mut, 2, [5, 4]); U.path(ctx, F, pts, C.red, 2.6); F.unclip();
        U.text(ctx, 'Spannung', box.x + 8, F.Y(2.3), C.mut, 'left', 12, 700); U.text(ctx, 'Strom / 8 (A)', box.x + 60, F.Y(2.3), C.red, 'left', 12, 700);
      });
      function draw() {
        const r = calc();
        U.stats(document.getElementById(p + 's'), [
          { l: 'Verschiebungsfaktor cos φ', v: r.dpf.toFixed(2) }, { l: 'Verzerrungsfaktor 1/√(1+THD²)', v: r.df.toFixed(2), cls: r.df < 0.8 ? 'bad' : '' },
          { l: 'Gesamtleistungsfaktor', v: r.pf.toFixed(2), cls: r.pf < 0.8 ? 'bad' : '' }, { l: 'Nötiger Strom für dieselben 2,3 kW', v: r.I.toFixed(1) + ' A', cls: r.I > 12 ? 'bad' : '' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: 'Bei einem Gerät sind Strom und Spannung <b>in Phase</b> (cos φ = 1), aber der Strom hat starke Oberschwingungen, THD = 100 %. Wie groß ist der Gesamtleistungsfaktor etwa?', opts: ['1,0', 'etwa 0,71', 'etwa 0,5'], a: 1, why: 'Gesamtleistungsfaktor = cos φ × 1/√(1+THD²) = 1 × 1/√2 ≈ 0,71. Selbst bei völliger Phasengleichheit verschwendet eine verbogene Wellenform Netzkapazität.' },
    tr: [['φ auf 0 ziehen, THD von 0 auf 130 % ziehen', 'Der Gesamtleistungsfaktor sinkt von 1,00 auf etwa 0,61, der nötige Strom für dieselben 2,3 kW steigt von 10 A auf etwa 16,4 A: ähnlich wie bei einem Schaltnetzteil ohne PFC.'], ['THD zurück auf 0, φ auf 45° ziehen', 'Gesamtleistungsfaktor 0,71, genauso niedrig wie in der vorigen Frage, aber aus ganz anderem Grund: Diesmal ist der Strom „zu spät“ – ein paralleler Kondensator kann kompensieren; vorher war er „verbogen“, da hilft kein Kondensator.']],
    ex: ['Wie viel zusätzlichen Strom bringen die Oberschwingungen?', 'Einphasig 230 V, aufzunehmen P = 2,3 kW. ① Ideale Last: cos φ = 1, THD = 0; ② Gleichrichternetzteil ohne PFC: cos φ ≈ 1, THD = 130 %; ③ mit PFC: THD = 10 %. Gesucht: der jeweils nötige Strom.', ['① λ = 1: I = P/(U·λ) = 2300/230 = 10,0 A.', '② λ = 1/√(1 + 1,3²) = 0,61: I = 2300/(230 × 0,61) = 16,4 A, 64 % mehr als ideal.', '③ λ = 1/√(1 + 0,1²) = 0,995: I ≈ 10,0 A, fast wie ideal.']]
  });
  X.mis('ch2', ['<b>Missverständnis: Mit einem parallelen Kondensator bekommst du den Leistungsfaktor auf 1.</b>Der Kondensator kompensiert nur die „Verschiebung“ (cos φ); die Verzerrung durch Oberschwingungen kann er nicht kompensieren. Bei vielen Oberschwingungen kann er sogar mit der Netzdrossel schwingen, die Oberschwingungen verstärken und überlastet durchbrennen.']);
  X.ref('ch2', '<b>Neu: Oberschwingungen und Leistungsfaktor:</b>Deutschland: Probst, „Leistungselektronik für Bachelors“, Netzrückwirkungen; englischsprachig: Mohan, „Power Electronics“, Auswirkungen der Leistungselektronik auf das Netz und Oberschwingungsnormen.');
})();

/* ===== BLDC 与六步换相（第 10 章） ===== */
(function () {
  const rad = Math.PI / 180, md = t => ((t % 360) + 360) % 360;
  const trap = t => { t = md(t); return t < 60 ? -1 + 2 * t / 60 : t < 180 ? 1 : t < 240 ? 1 - 2 * (t - 180) / 60 : -1; };
  const blk = t => { t = md(t); return t >= 30 && t < 150 ? 1 : t >= 210 && t < 330 ? -1 : 0; };
  const MODES = { bldc: ['Trapezförmige Gegenspannung + Rechteckstrom (BLDC)', t => trap(t + 30), blk], six: ['Sinusförmige Gegenspannung + Rechteckstrom (PMSM mit Blockkommutierung)', t => Math.sin(t * rad), blk], foc: ['Sinusförmige Gegenspannung + Sinusstrom (FOC)', t => Math.sin(t * rad), t => Math.sin(t * rad)] };
  const SECT = ['A+ B−', 'A+ C−', 'B+ C−', 'B+ A−', 'C+ A−', 'C+ B−'];
  const sector = th => Math.floor(md(th - 30) / 60);
  const hall = th => { const t = md(th - 30);   /* 霍尔边沿和换相点（30° + 60°k）对齐 */ return [t < 180 ? 1 : 0, (t >= 120 && t < 300) ? 1 : 0, (t >= 240 || t < 60) ? 1 : 0]; };
  function torque(mode, th) { const e = MODES[mode][1], i = MODES[mode][2]; return e(th) * i(th) + e(th - 120) * i(th - 120) + e(th - 240) * i(th - 240); }
  function ripple(mode) { let mn = 1e9, mx = -1e9, s = 0, n = 0; for (let t = 0; t < 360; t += 0.5) { const v = torque(mode, t); mn = Math.min(mn, v); mx = Math.max(mx, v); s += v; n++; } return { mn, mx, avg: s / n, pp: (mx - mn) / (s / n) }; }
  window.BLDC = { ripple, sector, hall, torque };

  X.block('ch10', {
    id: 'x-bldc', title: 'Bürstenloser Gleichstrommotor: Blockkommutierung, immer nur zwei Phasen am Strom',
    why3: ['Blockkommutierung', ['Bisher war der Motor ein „rotierender Magnet“, den du mit Strom hinterherziehst. Aber wie geht es am billigsten? Du musst nicht die genaue Rotorlage kennen, nur ungefähr wissen, in welchem 60°-Abschnitt er gerade steht.', 'Eine Schaukel musst du nicht in jedem Moment schieben, nur am richtigen Ort. Den „Schubs“ für den Motor kannst du ebenfalls nur in jedem kleinen Abschnitt einmal wechseln.'], ['Drei Hallsensoren melden, in welchem der sechs 60°-Abschnitte der Rotor ist. Danach schaltet der Controller alle 60° die beiden stromführenden Phasen um (eine Phase an Plus, eine an Minus, die dritte bleibt offen). Der Strom ist blockförmig, kein Sinus – deshalb ist die Schaltung am einfachsten.', 'Drei Wachen melden, „in welchem Abschnitt die Schaukel gerade ist“. In jedem Abschnitt wechselt, wer schiebt, und schiebt nur einmal. Einfach und günstig.'], ['Alltag: PC-Lüfter, Elektrowerkzeuge, Drohnenmotoren<br>', 'Werk / Anlage: Trommelmotoren auf Förderlinien, kleine Kühlpumpen und Ventilatoren']],
    how: 'Links siehst du den Rotor (roter Nordpol) und die 6 Stromzustände, rechts von oben nach unten die drei Hallsignale, die drei Phasenströme und das Moment. Wechsle zwischen den drei Kombinationen aus „Gegenspannung + Strom“ und schau, wie gleichmäßig das Moment ist. Zieh den Regler oder lass ihn von selbst laufen – die Geschwindigkeitstasten wirken auch hier.',
    ana: 'Drei Wachen (Hall) wechseln alle 60° aus, „wer die Schaukel schiebt“; jedes Mal sind nur zwei am Werk. So ist das Schieben einfach, aber im Moment des Wechsels wird es etwas ungleichmäßig. Wenn alle mit sinusförmiger Kraft schieben, wird es gleichmäßig – dann brauchst du aber feinere Wachen.',
    html: p => `<div class="chips" id="${p}m"></div><div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="g2b"><div><div class="cap">Rotorlage und Stromzustand</div><div class="plot" id="${p}a"></div></div><div><div class="cap">Hallsignale, Phasenströme, Moment (senkrechte Linie = aktuelle Lage)</div><div class="plot" id="${p}b"></div></div></div>`,
    init: p => {
      let mode = 'bldc', play = !App.reduced;
      U.chips(document.getElementById(p + 'm'), Object.keys(MODES).map(k => ({ k, label: MODES[k][0] })), k => { mode = k; redraw(); }, 'bldc');
      const st = U.controls(document.getElementById(p + 'c'), p, [{ k: 'th', label: 'Elektrischer Rotorwinkel', min: 0, max: 359, step: 0, v: 75, fmt: v => Math.round(v) + '°' }], redraw);
      const C = U.C;
      const A = U.canvas(document.getElementById(p + 'a'), w => Math.min(300, Math.max(240, w * 0.9)), o => {
        const ctx = o.ctx, cx = o.w / 2, cy = o.h / 2, R = Math.min(o.w, o.h) / 2 - 48, th = st.th, s = sector(th);
        ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = C.line; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
        SECT.forEach((n, k) => { const a = -(150 + 60 * k) * rad, x = cx + (R + 22) * Math.cos(a), y = cy + (R + 22) * Math.sin(a); ctx.font = (k === s ? '800 13px ' : '600 12px ') + U.FONT; ctx.fillStyle = k === s ? C.gold : C.mut; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, x, y); if (k === s) { ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (R - 4) * Math.cos(a), cy + (R - 4) * Math.sin(a)); ctx.stroke(); } });
        const rr = -th * rad, ux = Math.cos(rr), uy = Math.sin(rr), w = R * 0.55;
        ctx.lineWidth = 16; ctx.lineCap = 'butt'; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + ux * w, cy + uy * w); ctx.stroke();
        ctx.strokeStyle = C.blue; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - ux * w, cy - uy * w); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '700 12px ' + U.FONT; ctx.textAlign = 'center'; ctx.fillText('N', cx + ux * w * .55, cy + uy * w * .55); ctx.fillText('S', cx - ux * w * .55, cy - uy * w * .55);
        ctx.restore();
        U.text(ctx, 'Gold = die beiden gerade bestromten Phasen, Feld eilt dem Rotor um etwa 90° voraus', cx, o.h - 6, C.mut, 'center', 11, 600);
      });
      const B = U.canvas(document.getElementById(p + 'b'), w => Math.max(300, Math.min(380, w * 0.9)), o => {
        const ctx = o.ctx, [, e, i] = MODES[mode], pad = { x: 40, w: o.w - 50 }, hh = (o.h - 34) / 3;
        const rows = [{ yr: [-0.4, 3.6], l: 'Hall' }, { yr: [-1.4, 1.4], l: 'Strom' }, { yr: [0, 2.2], l: 'Moment' }];
        const cols = [C.red, C.blue, C.gold];
        rows.forEach((r, k) => {
          const box = { x: pad.x, y: 6 + k * (hh + 8), w: pad.w, h: hh - 6 };
          const F = U.frame(ctx, box, { xr: [0, 360], yr: r.yr, xticks: [0, 90, 180, 270, 360], yticks: k === 0 ? [] : k === 1 ? [-1, 0, 1] : [0, 1, 2], noxlab: k < 2, ylabel: r.l, axes0: k === 1 });
          F.clip();
          if (k === 0) [0, 1, 2].forEach(j => { const pts = []; for (let t = 0; t <= 360; t += 1) pts.push([t, hall(t)[j] + (2 - j) * 1.2 - 0.0]); U.path(ctx, F, pts, cols[j], 2); });
          if (k === 1) [0, 1, 2].forEach(j => { const pts = []; for (let t = 0; t <= 360; t += 1) pts.push([t, i(t - 120 * j)]); U.path(ctx, F, pts, cols[j], 2); });
          if (k === 2) { const pts = []; for (let t = 0; t <= 360; t += 1) pts.push([t, torque(mode, t) / (mode === 'foc' ? 1.5 : mode === 'bldc' ? 2 : 1.5)]); U.path(ctx, F, pts, C.ink, 2.4); }
          F.unclip(); U.vline(ctx, F, st.th, C.gold, null, 2);
        });
        ctx.save(); ctx.font = '700 11px ' + U.FONT; ctx.fillStyle = C.mut; ctx.textAlign = 'left'; [['A', 0], ['B', 1], ['C', 2]].forEach(([n, j]) => { ctx.fillStyle = cols[j]; ctx.fillText(n, pad.x + 6 + j * 18, o.h - 6); }); ctx.restore();
      });
      function redraw() {
        const r = ripple(mode), s = sector(st.th), h = hall(st.th), ic = [0, 1, 2].map(j => MODES[mode][2](st.th - 120 * j));
        U.stats(document.getElementById(p + 's'), [{ l: 'Hallsignale', v: h.join('') }, { l: mode === 'foc' ? 'Bestromte Phasen' : 'Gerade bestromt', v: mode === 'foc' ? 'alle drei zugleich' : SECT[s] }, { l: 'Momentwelligkeit', v: (r.pp * 100).toFixed(1) + ' %', cls: r.pp > 0.01 ? 'bad' : '' }, { l: 'Kommutierungen pro elektrischer Periode', v: mode === 'foc' ? 'keine' : '6' }]);
        A.redraw(); B.redraw();
      }
      redraw();
      App.anim('ch10', dt => { if (!play || App.reduced) return; st.set({ th: (st.th + dt * 90) % 360 }, true); redraw(); });
      const pb = document.createElement('div'); pb.className = 'chips'; pb.innerHTML = '<button type="button" aria-pressed="true">Automatisch drehen</button>';
      pb.firstChild.addEventListener('click', e => { play = !play; e.currentTarget.setAttribute('aria-pressed', play); }); document.getElementById(p + 'm').after(pb);
    },
    guess: { q: 'Wie viele der drei Wicklungsstränge sind bei der Blockkommutierung zu jedem Zeitpunkt am Strom?', opts: ['1 Strang', '2 Stränge (der dritte ist offen)', '3 Stränge'], a: 1, why: 'In jedem 60°-Abschnitt liegt ein Strang an Plus, einer an Minus und der dritte ist nicht bestromt (offen). Genau diesen offenen Strang nutzt man zur Erkennung seiner Gegenspannung – das ist das Prinzip der sensorlosen Blockkommutierung.' },
    tr: [['„Trapezförmige Gegenspannung + Rechteckstrom“ wählen und das unterste Moment ansehen', 'Momentwelligkeit 0,0 %: Der Rechteckstrom liegt genau auf dem flachen Dach der Gegenspannung, das Moment ist eine Gerade.'], ['Auf „Sinusförmige Gegenspannung + Rechteckstrom“ wechseln', 'Momentwelligkeit etwa 14 %: Alle 60° eine kleine „Welle“ – deshalb ruckelt ein PMSM mit Blockkommutierung bei kleiner Drehzahl.'], ['Weiter auf „Sinusförmige Gegenspannung + Sinusstrom (FOC)“', 'Momentwelligkeit 0 %: Auch der Strom ist sinusförmig, alle drei Phasen arbeiten mit; der Preis ist die genaue Rotorlage (Drehgeber oder Beobachter).']],
    ex: ['Wie schnell wird kommutiert?', 'Ein BLDC mit 4 Polpaaren läuft mit 3000 r/min. Gesucht: elektrische Frequenz, Kommutierungen pro Sekunde und Kommutierungsabstand.', ['Elektrische Frequenz f = p·n/60 = 4 × 3000/60 = 200 Hz.', 'Pro elektrischer Periode wird 6-mal kommutiert: 6 × 200 = 1200-mal pro Sekunde.', 'Kommutierungsabstand = 1/1200 ≈ 0,83 ms (also je 60° elektrisch). 3 Hallsignale ergeben pro elektrischer Periode zusammen 6 Flanken.']]
  });
  X.mis('ch10', ['<b>Missverständnis: Ein bürstenloser Gleichstrommotor dreht sich, sobald man Gleichspannung anlegt.</b>Er braucht einen Controller, der nach der Rotorlage kommutiert. „Gleichstrom“ heißt er, weil Drehzahl proportional zur Spannung und Moment proportional zum Strom sind – die Kennlinie ähnelt einer Gleichstrommaschine, nicht weil die Einspeisung Gleichstrom ist.']);
  X.ref('ch10', '<b>Neu: Bürstenloser Gleichstrommotor (BLDC):</b>Deutschland: Schröder, „Elektrische Antriebe“, EC-Motor und Blockkommutierung; englischsprachig: Mohan, „Electric Machines and Drives“, brushless DC drives; Krishnan, „Permanent Magnet Synchronous and Brushless DC Motor Drives“.');
})();
