/* 第 3 章 软核：MOS 管 = 源区台、漏区台中间一座高台；高台下面一块电磁铁（= 栅压，隔着空隙，不接触）。
   和硬核共用同一个仿真；phys = 对应硬核的步骤（从 0 数）。 */
(function () {
  window.StoryM3 = function (W, M, ctx, P) {
    const sim = W.sim, V = M.V, setup = P.setup;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    const fI = I => W.fmtI(I);
    const cams = {
      slide: { target: [-0.8, -0.9, 1.0], r: 25.5, th: 0, ph: 0.42 },
      low: { target: [-0.8, -0.6, 1.2], r: 24.5, th: 0, ph: 0.26 },
      wide: { target: [-0.8, -1.2, 2.0], r: 27.5, th: 0, ph: 0.4 },
      cmp: { target: [-1.6, 0.8, -2.6], r: 32, th: 0, ph: 0.4 }
    };
    function mset(o, mv) { setup(Object.assign({ warm: 2 }, o)); W.V.circuit = !!(mv && mv.belt); W.V.board = 0; M.defaults(); Object.assign(V, { worker: false }, mv || {}); M.compare = 0; M.resetCounts(); }
    const S = [], wrap = (i, x) => Object.assign({}, P[i], { phys: [i] }, x || {});
    const BL = ['bE', 'bB', 'bC', 'bBump', 'bCliff', 'bJ1', 'bJ2', 'bHero'];
    const chanN = () => sim.e.filter(c => !c.dying && c.x > sim.xJE && c.x < sim.xJC).length;

    S.push(wrap(0));
    S.push({
      sec: '0 Überblick', title: 'Blick hinein: Zwischen zwei Tischen steht ein hohes Podest', phys: [1],
      q: 'Wie kann es ohne Strom steuern? Schau hinein.',
      body: 'Zoome an den MOS-Transistor heran, das Gehäuse wird durchsichtig – darin ist es wieder ein Murmelbahn-Aufbau:<br>• Links der <b>Source-Tisch S</b>, rechts der <b>Drain-Tisch D</b>, beide voller <b>Murmeln</b> (Elektronen)<br>• In der Mitte ein langes <b>Podest</b> (p-Gebiet), das die Murmeln nicht hinaufschaffen<br>• Unter dem Podest ein <b>Elektromagnet</b> (das Gate), der <b>durch einen Spalt getrennt</b> ist und das Podest nicht berührt',
      one: 'Im MOS-Transistor ≈ zwei Murmeltische mit einem Podest dazwischen, darunter ein Elektromagnet ohne Berührung.', next: 'Erst ohne Spannung: Wenn du den Drain-Tisch tiefer stellst, kommen die Murmeln hinüber?',
      mis: 'Der Elektromagnet klebt am Podest und schiebt die Murmeln hinein – er ist durch einen Spalt vom Tisch getrennt und kann keine einzige Murmel hineinschicken.',
      note: 'Vergleich mit dem Bipolartransistor: Hier gibt es nicht das Kabel des „Straßenarbeiters“; die Steuerung läuft ganz über den berührungslosen Elektromagneten.',
      labels: [], cam: cams.slide,
      enter() { mset({ UGS: 0, UDS: 0, warm: 2 }, {}); W.ov.show({ dive: true, endCam: cams.slide, onArrive: () => W.showStepLabels(['bE', 'bB', 'bC', 'bJ1']) }); }
    });
    S.push({
      sec: '1 Podest und Elektromagnet', title: 'Ein hohes Podest in der Mitte: Auch ein tieferer Drain-Tisch hilft nicht', phys: [2],
      q: 'Erst ohne Spannung: Wenn du den Drain-Tisch tiefer stellst, kommen die Murmeln hinüber?',
      body: 'Senke den <b>Drain-Tisch</b> mit einem Wagenheber ab (U_DS = 3 V anlegen, die Spannung des Drains gegenüber der Source). Doch dazwischen steht ein <b>Podest</b>: Die Murmeln vom Source-Tisch schaffen es nicht hinauf, das Förderband steht still, <b>I_D ≈ 0</b>.<br>Der tiefere Drain-Tisch macht nur die Schräge <b>rechts</b> vom Podest zur Klippe; <b>links</b>, die Schräge, die die Murmeln hinaufmüssen, bleibt unverändert – wie die Schräge in der Diode aus dem letzten Kapitel, sie blockiert komplett.',
      one: 'Das Podest in der Mitte hält die Murmeln auf: Ohne Gate-Spannung leitet der MOS-Transistor nicht.', next: 'Was passiert, wenn der Elektromagnet unter dem Podest Strom bekommt?',
      mis: 'Stell den Drain-Tisch nur tief genug, dann kommen die Murmeln schon hinüber – egal wie tief, die Schräge am Source-Tisch bleibt gleich hoch, der Strom bleibt nahezu 0.',
      note: 'Wo das Gleichnis hinkt: Das echte „Podest“ ist p-dotiertes Silizium mit vielen Löchern; die sind hier nicht gezeichnet.',
      labels: ['bE', 'bB', 'bC', 'bBump', 'bJ2'], cam: cams.slide,
      enter() { mset({ UGS: 0, UDS: 0, warm: 2 }, { jacks: true }); },
      tick(t) { sim.UCE = 3 * seg(t, 1, 4); W.info = `Wagenheber U_DS = <b>${sim.UCE.toFixed(2)} V</b> · realer I_D = <b>${fI(sim.real().IC)}</b>`; }
    });
    S.push({
      sec: '1 Podest und Elektromagnet', title: 'Strom an: Der Elektromagnet zieht das Podest nach unten, die Murmeln fließen herein und bilden einen Fluss', phys: [3, 4],
      q: 'Was passiert, wenn der Elektromagnet unter dem Podest Strom bekommt?',
      body: 'Leg Spannung an den Elektromagneten (<b>U_GS</b>, die Gate-Source-Spannung): Je größer die Spannung, desto stärker die Anziehung. Das Podest wird <b>aus der Entfernung heruntergezogen</b> und liegt fast auf Höhe des Source-Tisches.<br>Die Murmeln vom Source-Tisch rollen auf das Podest und legen sich als dünne Schicht darüber; sie verbinden Source- und Drain-Gebiet – dieser „Murmelfluss“ ist der <b>leitende Kanal</b>.<br>Der Elektromagnet <b>berührt den Tisch von Anfang bis Ende nicht</b>, es fließt keine Murmel hinein: <b>Am Gate fließt kein Strom</b>.',
      one: 'Der Elektromagnet (die Gate-Spannung) zieht das Podest aus der Entfernung herunter, die Murmeln fließen herein und bilden einen Kanal; am Gate fließt kein Strom.', next: 'Wie stark muss der Elektromagnet sein, damit das Podest sinkt?',
      mis: 'Die Murmeln im Fluss stammen vom Elektromagneten – keine einzige; sie kommen alle vom Source-Tisch (und vom Drain-Tisch).',
      why: ['Das Podest versperrt den Weg; du willst es absenken, aber keinen Straßenarbeiter hineinschicken wie beim Bipolartransistor.', 'Der Elektromagnet zieht das Podest aus der Entfernung herunter, die Murmeln bilden einen Fluss, Source- und Drain-Gebiet sind verbunden.', 'Im Alltag: Milliarden „berührungslose Schalter“ in Handys und Computerchips, die kaum Strom verbrauchen ｜ In der Fabrik: Hauptschalttransistoren in Schaltnetzteilmodulen und Transistoren in H-Brücken von Niederspannungs-Servo-Motortreibern werden ebenso per Spannung „aus der Ferne“ geöffnet'],
      note: 'Wo das Gleichnis hinkt: In Wirklichkeit zieht das Gate die Elektronen per elektrischem Feld unter die Oxidschicht; das „Absinken des Podests“ stellt die Elektronenenergie als Höhe dar.',
      labels: BL, cam: cams.slide,
      enter() { mset({ UGS: 0, UDS: 0, warm: 2, speed: 2 }, {}); },
      tick(t) { sim.UBE = 2.5 * seg(t, 1, 7); W.info = `Elektromagnet U_GS = <b>${sim.UBE.toFixed(2)} V</b> · Murmeln im Fluss: <b>${chanN()}</b> · Gate-Strom <b>0</b>`; }
    });
    S.push({
      sec: '1 Podest und Elektromagnet', title: 'Die Anziehung reicht nicht: Das Podest sinkt nicht (Schwellenspannung)', phys: [5],
      q: 'Wie stark muss der Elektromagnet sein, damit das Podest sinkt?',
      body: 'Der Elektromagnet bekommt schrittweise mehr Spannung. Bei kleiner Anziehung bewegt sich das Podest kaum, im Fluss sind keine Murmeln, I_D ≈ 0 (<b>Sperrbereich</b>).<br>Über einer bestimmten Spannung sinkt das Podest plötzlich ab und der Fluss entsteht auf einmal. Diese Spannung heißt <b>Einsatzspannung U_th</b> (hier etwa 1 V).<br>Die Schwelle gibt es, weil die Anziehung das Podest zuerst auf die Höhe des Source-Tisches drücken muss – diese Kraft ist „verloren“; erst der Rest baut den Fluss.',
      one: 'U_GS < U_th: Das Podest sinkt nicht, kein Fluss; über U_th: Der Fluss entsteht.', next: 'Der Fluss ist da – was passiert, wenn du den Drain-Tisch weiter absenkst?',
      why: ['Die Spannung am Elektromagneten steigt langsam, aber der Fluss entsteht nicht von Anfang an.', 'Unter U_th ist „aus“, über U_th „an“ – so erkennst du den Schaltzustand sofort.', 'Im Alltag: Reicht eine kleine Spannung von etwa 3 V im Handy, um einen MOS-Transistor zu öffnen? ｜ In der Fabrik: Bei der Auswahl von MOS-Transistoren in Niederspannungs-Servo-Motortreibern und Lastschaltern musst du diese Schwelle prüfen – reicht die Spannung des Steuersignals, um ihn zu öffnen?'],
      mis: 'Sobald der Elektromagnet Strom hat, sinkt das Podest und der Fluss ist da – bei zu schwacher Anziehung bewegt sich das Podest kaum, erst über U_th entsteht der Fluss.',
      note: 'Wo das Gleichnis hinkt: „Plötzlich absinken“ ist vereinfacht; in Wirklichkeit wächst der Strom bei U_th stetig.',
      labels: BL, cam: cams.slide,
      enter() { mset({ UGS: 0.6, UDS: 1, warm: 2, speed: 2, hero: true }, {}); this.st = [0.6, 0.9, 1.2, 1.5, 2.0]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(4, Math.floor(t / 8)); if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE }; }
        const r = this.rows[k]; r.n = chanN(); r.I = sim.real().IC;
        W.info = '<table class="stair"><tr><th>Elektromagnet U_GS</th><th>Bild: Murmeln im Fluss</th><th>realer I_D</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(1)} V</td><td>${x.n}</td><td>${fI(x.I)}</td></tr>`).join('') + '</table>';
      }
    });
    S.push({
      sec: '2 Fluss und Wasserfall', title: 'Den Drain-Tisch ein Stück absenken: Der Fluss kommt in Gang', phys: [6],
      q: 'Der Fluss ist da – was passiert, wenn du den Drain-Tisch weiter absenkst?',
      body: 'Der Elektromagnet bleibt bei 2 V. Senke den Drain-Tisch <b>ein wenig ab</b> (U_DS von 0 auf 0.3 V): Die Oberfläche des Flusses wird zu einer <b>sanften Schräge</b>, die Murmeln fließen mit dem Gefälle zum Drain, das Förderband läuft an.<br>Je tiefer du absenkst, desto steiler die Schräge und desto schneller der Fluss: <b>I_D wächst nahezu proportional zu U_DS</b>, der Fluss wirkt wie ein Widerstand (<b>Widerstandsbereich</b>).',
      one: 'Drain etwas tiefer: Die Flussoberfläche wird schräg, der Durchfluss wächst mit U_DS.', next: 'Was passiert, wenn du den Drain-Tisch noch tiefer stellst?',
      why: ['Der Fluss ist gebaut; noch ist offen, wie die Murmeln fließen, wenn der Drain-Tisch tiefer liegt.', 'Liegt der Drain ein kleines Stück tiefer, wirkt der Fluss wie ein Wasserrohr: Je stärker der Elektromagnet, desto dicker das Rohr.', 'Im Alltag: Ist der Schalttransistor im Handy-Schnellladegerät „offen“, bremst er den Strom kaum und wird nicht heiß ｜ In der Fabrik: Ebenso verhält sich ein leitender Schutz- oder Lastschalter im Batteriemanagement (BMS)'],
      mis: 'Der Fluss ist wie ein Rohr mit fester Dicke – in Wirklichkeit ist er bei stärkerem Elektromagneten tiefer und hat weniger Widerstand.',
      note: 'Wo das Gleichnis hinkt: Hier gilt der ganze Fluss als gleich tief; in Wirklichkeit wird er am Drain-Ende flacher, sobald du den Drain-Tisch absenkst.',
      labels: BL.concat(['bBelt']), cam: cams.wide,
      enter() { mset({ UGS: 2, UDS: 0, warm: 2, hero: true }, { belt: true, gate: true }); },
      tick(t) { sim.UCE = 0.3 * seg(t, 1, 8); W.info = `U_DS = <b>${sim.UCE.toFixed(3)} V</b> · I_D = <b>${fI(sim.real().IC)}</b>`; }
    });
    S.push({
      sec: '2 Fluss und Wasserfall', title: 'Noch tiefer: Das Flussende wird zum Wasserfall, der Durchfluss ändert sich nicht mehr', g: { q: 'Der Elektromagnet bleibt gleich, der Drain-Tisch wird immer weiter abgesenkt. Was macht der Durchfluss?', o: ['Erst größer, später fast unverändert', 'Er wird ständig proportional größer', 'Irgendwann reißt der Fluss ab, keine Murmel fließt mehr'], a: 0, why: 'Sobald das Flussende zum Wasserfall wird, hängt der Durchfluss nur noch davon ab, wie viel der Oberlauf liefert (wie tief der Elektromagnet das Podest zieht); ein tieferer Unterlauf macht nur den Wasserfall höher. Der Fluss reißt nicht ab, der Durchfluss ändert sich nur nicht mehr.' }, phys: [7],
      q: 'Was passiert, wenn du den Drain-Tisch noch tiefer stellst?',
      body: 'Senke den Drain-Tisch weiter ab (U_DS bis 3 V). Der Fluss nahe dem Drain wird immer <b>flacher</b>; ab einem bestimmten Punkt wird das Flussende zum <b>Wasserfall</b> (<b>Voreinschnürung</b>).<br>Senkst du weiter ab, wird nur der Wasserfall höher, <b>die von oben zufließende Menge bleibt gleich</b>, I_D steigt kaum noch – das heißt <b>Konstantstrombereich</b>. Wie bei einem Stausee mit Schleuse: Egal wie hoch der Wasserfall stromabwärts ist, die Menge bestimmt die Schleuse.',
      one: 'Nach der Voreinschnürung macht ein tieferer Drain nur den Wasserfall höher, der Durchfluss bleibt gleich.', next: 'Wer bestimmt dann die Menge?',
      mis: '„Abschnürung“ heißt, der Fluss reißt und es fließt kein Strom mehr – die Murmeln stürzen weiter den Wasserfall hinunter, der Strom fließt, er steigt nur nicht mehr.',
      why: ['Solange die Flussoberfläche geneigt ist, folgt der Durchfluss dem Drain-Tisch; was passiert bei weiterem Absenken?', 'Wird das Flussende zum Wasserfall, richtet sich der Durchfluss nur nach dem Elektromagneten – egal wie tief der Drain-Tisch liegt. Das ist die Voraussetzung fürs Verstärken.', 'Im Alltag: MOS-Transistoren in Lautsprechern und Kopfhörern zum Verstärken ｜ In der Fabrik: MOS-Transistoren in Eingangsverstärkern von Messgeräten (Oszilloskope, Datenerfassungskarten) arbeiten alle im Zustand „mit Wasserfall“'],
      note: 'Wo das Gleichnis hinkt: Viele Lehrbücher nennen diesen Bereich „Sättigungsbereich“ – beim Bipolartransistor bedeutet Sättigung das Gegenteil.',
      labels: BL.concat(['bBelt']), cam: cams.wide,
      enter() { mset({ UGS: 2, UDS: 0.3, warm: 2, hero: true }, { belt: true, gate: true }); },
      tick(t) { sim.UCE = 0.3 + 2.7 * seg(t, 1, 9); const pin = sim.UCE >= sim.Vov(); W.info = `U_DS = <b>${sim.UCE.toFixed(2)} V</b> · I_D = <b>${fI(sim.real().IC)}</b> · <b>${pin ? 'Flussende wird zum Wasserfall: Konstantstrombereich' : 'Noch eine schräge Flussbahn: Widerstandsbereich'}</b>`; }
    });
    S.push({
      sec: '2 Fluss und Wasserfall', title: 'Je stärker der Elektromagnet, desto tiefer und größer der Fluss', phys: [8],
      q: 'Wer bestimmt dann die Menge?',
      body: 'Der Drain-Tisch liegt ganz tief (Konstantstrombereich), der Elektromagnet bekommt schrittweise mehr Spannung. Je stärker die Anziehung, desto tiefer sinkt das Podest, desto tiefer und voller der Fluss mit Murmeln, desto größer der Durchfluss.<br>Der Durchfluss wächst schneller als die Spannung: etwa mit dem Quadrat des Teils, der über der Einsatzspannung liegt.<br>Also: <b>Der Elektromagnet (die Gate-Spannung) bestimmt den Durchfluss; wie tief der Drain liegt, ist fast egal</b>.',
      one: 'Im Konstantstrombereich bestimmt der Elektromagnet (U_GS) den Strom.', next: 'Jetzt selbst ausprobieren: zurück zum Schaltplan vom Anfang.',
      why: ['Nach dem Wasserfall richtet sich der Durchfluss nicht mehr nach dem Drain-Tisch – wer bestimmt ihn dann, und nach welcher Regel?', 'Kennst du die Spannung des Elektromagneten, kennst du den Durchfluss; willst du einen bestimmten Durchfluss, kannst du die Spannung zurückrechnen.', 'Im Alltag: MOS-Transistoren in Kopfhörerverstärkern auslegen ｜ In der Fabrik: Beim Auslegen von MOS-Transistoren in Eingangsverstärkern von Messgeräten nutzen Ingenieure diese quadratische Beziehung, um die „Öffnung“ des Elektromagneten festzulegen'],
      mis: 'Je tiefer der Drain-Tisch, desto größer der Durchfluss – beim Wasserfall macht ein tieferer Drain nur den Wasserfall höher; der Durchfluss hängt nur vom Elektromagneten ab.',
      note: 'Wo das Gleichnis hinkt: Die quadratische Beziehung ist im Bild kaum zu erkennen; schau auf die Zahlen in der Tabelle.',
      labels: BL.concat(['bBelt']), cam: cams.wide,
      enter() { mset({ UGS: 1.5, UDS: 3, warm: 2, speed: 2, hero: true }, { belt: true, gate: true }); this.st = [1.5, 2.0, 2.5]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(2, Math.floor(t / 10)); if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE }; }
        const r = this.rows[k]; r.I = sim.real().IC;
        W.info = '<table class="stair"><tr><th>Elektromagnet U_GS</th><th>realer I_D</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(1)} V</td><td>${fI(x.I)}</td></tr>`).join('') + '</table>';
      }
    });
    S.push({
      sec: '2 Fluss und Wasserfall', title: 'Selbst spielen: der Schaltplan vom Anfang', play: 'M', phys: [9],
      q: 'Probier es selbst aus: Geh zurück zum Schaltplan vom Anfang und dreh selbst an den Spannungsquellen.',
      body: 'Der Schaltkreis ist wie die Abbildung am Anfang: <b>V_GG</b> speist über einen Schalter den Elektromagneten, <b>V_DD</b> geht über eine <b>Glühlampe</b> an den Drain. Du drehst an der äußeren Spannungsquelle; Elektromagnet und Wagenheber stellen sich selbst so ein, wie es der Schaltkreis zulässt.<br>Probiere: ① Schalter öffnen: Das Podest hebt sich, die Lampe erlischt. ② V_GG langsam erhöhen: Der Fluss entsteht, die Lampe wird heller. ③ V_GG weiter erhöhen: Die Lampe nimmt den größten Teil der Spannung, der Drain-Tisch wird angehoben, der Wasserfall verschwindet (Widerstandsbereich), der MOS-Transistor wirkt wie ein geschlossener Schalter.',
      one: 'Die Gate-Spannung bestimmt den Arbeitspunkt; der Elektromagnet berührt den Tisch nie, am Gate fließt kein Strom.', next: 'Was passiert, wenn du den Elektromagneten leicht wackeln lässt?',
      note: 'Die Glühlampe wird als fester Widerstand von 2 kΩ gerechnet.',
      labels: BL.concat(['bBelt', 'bLamp']), cam: cams.wide,
      enter() { mset({ UGS: 2, UDS: 3, warm: 2, hero: true, view: { full: true } }, { belt: true, lamp: true, gate: true }); Object.assign(W.circ, { VBB: 2, RB: 0, VCC: 6, RC: 2e3, sw: true }); W.solve(); },
      tick() { W.solve(); const st = sim.Vov() <= 0.02 ? 'Sperrbereich (Lampe aus)' : sim.UCE >= sim.Vov() ? 'Konstantstrombereich' : 'Widerstandsbereich (wie ein geschlossener Schalter)'; W.info = `U_GS = <b>${sim.UBE.toFixed(2)} V</b> · U_DS = <b>${sim.UCE.toFixed(2)} V</b> · I_D = <b>${fI(sim.real().IC)}</b> · Gate-Strom <b>0</b><br>Zustand: <b>${st}</b>`; },
      knobs: [
        { type: 'chips', label: 'Schalter S', opts: [['on', 'geschlossen'], ['off', 'offen']], cur: () => W.circ.sw ? 'on' : 'off', on: v => { W.circ.sw = v === 'on'; } },
        { k: 'VBB', label: 'V_GG', min: 0, max: 4, step: 0.05, get: () => W.circ.VBB, set: v => W.circ.VBB = v, fmt: v => v.toFixed(2) + ' V' },
        { k: 'VCC', label: 'V_DD', min: 0, max: 12, step: 0.1, get: () => W.circ.VCC, set: v => W.circ.VCC = v, fmt: v => v.toFixed(1) + ' V' },
        { k: 'speed', label: 'Wiedergabegeschwindigkeit', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });
    S.push({
      sec: '3 Verstärkung und Vergleich', title: 'Den Elektromagneten leicht wackeln, die Lampe flackert kräftig', phys: [10, 11],
      q: 'Was passiert, wenn du den Elektromagneten leicht wackeln lässt? Wozu ist das gut?',
      body: 'Lass die Spannung des Elektromagneten <b>leicht auf und ab schwanken</b> (U_GS um ±50 mV). Das Podest sinkt und steigt, mal mehr, mal weniger Murmeln im Fluss, der Drainstrom schwankt <b>kräftig</b>, die Lampe wird hell und dunkel – das ist <b>Verstärkung</b>.<br>Die Energie kommt aus der großen Batterie V_DD. Der Elektromagnet bestimmt nur, „wie weit geöffnet“ wird, und <b>braucht selbst keinen Strom</b>.',
      one: 'Kleines Wackeln der Gate-Spannung → kräftiges Wackeln des Drainstroms; das Gate zieht keinen Strom.', next: 'Zum Schluss: Vergleich mit dem echten Kristall.',
      why: ['Um ein Signal zu verstärken, musst du wissen, wie stark der Durchfluss wackelt, wenn der Elektromagnet ein wenig wackelt.', 'Der Elektromagnet wackelt ein wenig, der Durchfluss wackelt stark; je stärker der Elektromagnet, desto mehr wackelt der Durchfluss beim selben Wackeln.', 'Im Alltag: Wenn das Handy Signale empfängt oder Kopfhörer Musik spielen, verstärken MOS-Transistoren das schwache Wackeln ｜ In der Fabrik: Auch Eingangsverstärker von Datenerfassungskarten und Oszilloskopen verstärken schwache Signale mit MOS-Transistoren'],
      mis: 'Beim Verstärken braucht das Gate des MOS-Transistors auch etwas Strom – der Elektromagnet berührt den Tisch nicht, der Gate-Strom ist immer 0, deshalb belastet es die vorhergehende Schaltung kaum.',
      note: 'Wo das Gleichnis hinkt: Bei zu großem Ausschlag folgt der Durchfluss nicht mehr im selben Verhältnis, die Wellenform verzerrt.',
      labels: BL.concat(['bLamp']), cam: cams.wide,
      enter() { mset({ UGS: 2, UDS: 4, warm: 2, hero: true }, { lamp: true, gate: true }); Object.assign(W.circ, { RC: 2e3 }); },
      tick(t) { sim.UBE = 2 + 0.05 * Math.sin(2 * Math.PI * t / 4); W.info = `u_GS = <b>${(sim.UBE * 1000).toFixed(0)} mV</b> · i_D = <b>${fI(sim.real().IC)}</b> · i_G = <b>0</b>`; }
    });
    S.push({
      sec: '3 Verstärkung und Vergleich', title: 'Vergleich: Hinter der Murmelbahn steckt der echte Kristall', phys: [12],
      q: 'Wie entsprechen sich Murmelbahn und echter MOS-Transistor?',
      body: '<b>Vorne</b> liegt der echte Kristall aus dem Hard-Core, <b>hinten</b> die Murmelbahn; in beiden laufen <b>dieselben</b> Elektronen.<br>Vergleichstabelle: <b>Murmeln = Elektronen</b>, <b>Source-Tisch / Drain-Tisch = Source-Gebiet / Drain-Gebiet</b>, <b>Podest = p-Substrat</b>, <b>Elektromagnet = Gate</b>, <b>Spalt = Oxidschicht</b> (daher kein Gate-Strom), <b>Murmelfluss = leitender Kanal</b>, <b>Wagenheber = U_DS</b>, <b>Wasserfall = Voreinschnürung</b>.',
      one: 'Soft-Core und Hard-Core sind zwei Darstellungen desselben Modells.', next: 'Alle drei Bauelemente sind geschafft: Diode, Bipolartransistor, MOS-Transistor.',
      mis: 'Das Gate zieht Elektronen mit einem Magnetfeld an – in Wirklichkeit wirkt das Gate über das elektrische Feld (die Spannung), nicht über ein Magnetfeld; das Gleichnis „Elektromagnet“ ist nur deshalb gewählt, weil er ebenfalls berührungslos anzieht.',
      note: 'Wo das Gleichnis hinkt: „Das Podest sinkt“ bedeutet in Wirklichkeit eine Absenkung der Elektronenenergie; der echte Kanal liegt nur wenige Nanometer unter der Oxidschicht, nicht das ganze Podest sinkt ab.',
      labels: ['bHero', 'E', 'B', 'C', 'hero', 'gate', 'bB', 'bJ1'], cam: cams.cmp,
      enter() { mset({ UGS: 2, UDS: 3, warm: 3, hero: true }, { gate: false }); W.V.circuit = true; },
      tick(t) { M.compare = seg(t, 0.5, 3); }
    });
    return S;
  };
})();
