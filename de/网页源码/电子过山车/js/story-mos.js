/* 第 3 章剧本（硬核）：增强型 N 沟道 MOS 管怎样从"两块 N 夹一段 P"长出来。
   术语按童诗白：夹断区、可变电阻区、恒流区、预夹断。 */
(function () {
  window.StoryMOS = function (W, ctx) {
    const sim = W.sim, V = W.V, L = SimB.C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    const fI = I => W.fmtI(I);
    const cams = {
      all: { target: [-2.6, 2.0, 2.3], r: 30.5, th: 0, ph: 0.5 },
      crys: { target: [-1.6, 0.4, 1.2], r: 21, th: 0, ph: 0.7 },
      chart: { target: [-2.0, 2.6, 1.0], r: 26, th: 0, ph: 0.34 }
    };
    function setup(o) {
      W.defaults(); Object.assign(V, o.view || {});
      sim.xJE = -4; sim.xJC = 4; sim.hasC = true;
      sim.UBE = o.UGS || 0; sim.UCE = o.UDS || 0; sim.Tc = o.T == null ? 27 : o.T; sim.recOn = false; sim.frozen = false; sim.bend = 1;
      sim.reset(); W.hero = null; W.autoHero = false; W.autoLaunch = false; W.netE = 0; W.netC = 0;
      W.wireDots.forEach(d => d.m.visible = false); W.wireDots = [];
      if (o.warm) for (let i = 0; i < o.warm * 30; i++) sim.step(1 / 30);
      sim.events.length = 0;
      W.cnt0 = Object.assign({}, sim.stats); W.info = ''; W.timeScale = o.speed || 1;
      W.chart.curves = []; W.chart.live = null; W.chart.scope = []; W.chartDirty = true;
      if (o.hero) { W.autoHero = true; W.autoLaunch = true; W.pickHero(); }
    }
    function iAt(ugs, uds) { const a = sim.UBE, b = sim.UCE; sim.UBE = ugs; sim.UCE = uds; const R = sim.real(); sim.UBE = a; sim.UCE = b; return R; }
    const chanN = () => sim.e.filter(c => !c.dying && c.x > sim.xJE && c.x < sim.xJC).length;
    const S = [];
    const LB = ['E', 'B', 'C', 'jE', 'jC', 'bAxE', 'bump', 'cliff', 'hero', 'gate', 'chan'];
    const LC = ['vbb', 'vcc', 'rail', 'amE', 'amB', 'amC', 'flowC'];

    /* ================= 0 总览 ================= */
    S.push({
      sec: '0 Überblick', title: 'MOS-Transistoren im Schaltkreis: Die Spannung öffnet den großen Strom, das Gate zieht keinen Strom',
      q: 'Lass die Innereien erst mal beiseite: Was macht ein MOS-Transistor im Schaltkreis?',
      body: 'Ein MOS-Transistor hat auch drei Anschlüsse: <b>Gate G, Drain D, Source S</b>. Die kleine Batterie links wird über einen Schalter mit dem Gate verbunden, die große Batterie rechts über eine Glühlampe mit dem Drain; die Source liegt am − beider Batterien.<br>Ist der Schalter offen, bleibt die Lampe dunkel; schließt du ihn, leuchtet die Lampe und durch den Drain fließen 2 mA. Doch sieh dir das Amperemeter am Gate an: <b>Es zeigt immer 0</b> – das Gate will keinen Strom, nur <b>Spannung</b>.',
      one: 'MOS-Transistor: Die Gate-Spannung steuert den großen Drainstrom, das Gate selbst zieht keinen Strom.', next: 'Wie kann es ohne Strom steuern? Schau hinein.',
      hard: 'Vergleich mit dem Bipolartransistor: Er wird durch Strom gesteuert (i_C ≈ β·i_B), der MOS-Transistor durch Spannung (i_D wird von u_GS bestimmt); sein Eingangswiderstand liegt über 10⁹ Ω.',
      mis: 'Das Gate führt keinen Strom, also hat es nichts mit dem Schaltkreis zu tun – es wirkt über das elektrische Feld, wie ein Magnet, der durch Glas hindurch Dinge anzieht.',
      why: ['Der Bipolartransistor braucht ständig Basisstrom, um zu leiten; ihn anzusteuern kostet Strom und Leistung.', 'Allein über die Spannung gesteuert, verbraucht das Gate fast keinen Strom – die Vorstufe hat es viel leichter.', 'Alltag: Handy-Netzteilschalter, Hauptplatine im Computer nutzen MOS-Transistoren; in CMOS-Chips stecken Milliarden davon ｜ Industrie: Hauptschalter in Schaltnetzteilmodulen, MOS-Transistoren in H-Brücken von Niederspannungs-Servo- und Gleichstrom-Motortreibern'],
      whyS: ['Der Bipolartransistor will, dass der Straßenarbeiter ständig Löcher stopft (die Basis braucht immer Strom), bevor er Murmeln durchlässt.', 'Ein anderer Schalter: Er steuert aus der Ferne und braucht selbst keinen Strom.', 'Im Alltag: In Handys und Computerchips stecken Milliarden solcher kleinen Schalter; nur durch sie sparen sie Strom und werden nicht heiß ｜ In der Fabrik: Schalttransistoren in Schaltnetzteilmodulen und Motorsteuerungsplatinen'],
      note: 'Die Lampe gilt als fester Widerstand; „Am Gate fließt immer 0 Strom“ gilt nur bei unveränderter Gate-Spannung: Zwischen Gate und Kanal liegt ein kleiner Kondensator, der beim Schalten kurz geladen oder entladen wird – dabei fließt ein sehr kurzer Strom.',
      noteS: 'Dieser Schritt benutzt noch kein Gleichnis; du siehst einen echten Schaltplan. „Am Gate fließt 0 Strom“ gilt nur bei unveränderter Gate-Spannung; beim Schalten fließt kurz ein Ladestrom.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ UGS: 0, UDS: 0, view: { circuit: false, board: 0 } }); W.ov.show({ baseOn: false, k: 0 }); },
      tick(t) { const ph = t % 9, on = ph > 2.5 && ph < 8; W.ov.state.baseOn = on; W.ov.state.k = on ? Math.min(1, (ph - 2.5) / 0.8) : 0; }
    });
    S.push({
      sec: '0 Überblick', title: 'Blick in den MOS-Transistor',
      q: 'Wie kann es ohne Strom steuern? Schau hinein.',
      body: 'Zoome an den MOS-Transistor heran: Das echte Bauteil ist auch ein schwarzer Halbzylinder, seine drei Beine sind von links nach rechts <b>S, G, D</b>. Das Gehäuse wird durchsichtig, darin liegt ein Siliziumkristall: Links ist das <b>Source-Gebiet</b>, rechts das <b>Drain-Gebiet</b>, beide n-dotiert (Elektronen starten im Source-Gebiet und fließen ins Drain-Gebiet, daher „Source“ und „Drain“); dazwischen liegt ein langes <b>p-dotiertes Gebiet</b>. Vor diesem mittleren Stück sitzt eine Schicht <b>Glas</b> (Oxidschicht) und darauf eine <b>Metallplatte</b> (das Gate) – das Gate berührt das Silizium gar nicht.',
      one: 'Im MOS-Transistor = zwei n-Gebiete mit einem p-Gebiet dazwischen, vorne eine Metallplatte, getrennt durch Glas.', next: 'Nimm zuerst das Gate weg: Leitet eine Anordnung aus zwei n-Gebieten und einem p-Gebiet dazwischen?',
      mis: 'Ein MOS-Transistor ist auch n-p-n, also dasselbe wie ein Bipolartransistor – die Struktur ähnelt sich, die Steuerung ist völlig anders: Der Bipolartransistor arbeitet mit Basisstrom, der MOS-Transistor mit Gate-Spannung durch Glas; das mittlere p-Gebiet ist außerdem viel länger und hängt nicht von „dünn“ ab.',
      note: 'Die Reihenfolge S-G-D ist eine gängige Anschlussbelegung bei kleinen MOS-Transistoren im TO-92-Gehäuse; je nach Typ ist sie anders – maßgeblich ist das Datenblatt. In echten Bauteilen liegt das Gate auf der Oberseite des Kristalls; hier ist es zur besseren Sichtbarkeit auf die Vorderseite gezeichnet.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, view: { circuit: false, board: 0 } }); W.ov.show({ dive: true, endCam: cams.crys, onArrive: () => W.showStepLabels(['E', 'B', 'C', 'gate']) }); }
    });

    /* ================= A 沟道是怎么长出来的 ================= */
    S.push({
      sec: 'A Kanal', title: 'Zwei n-Gebiete mit einem p-Gebiet dazwischen: Auch U_DS schaltet nicht durch',
      q: 'Nimm zuerst das Gate weg: Leitet eine Anordnung aus zwei n-Gebieten und einem p-Gebiet dazwischen?',
      body: 'Das Source-Gebiet links und das Drain-Gebiet rechts haben viele Elektronen, das p-Gebiet in der Mitte ist voller Löcher. Schau auf die Schautafel: Elektronen wandern vom Source-Gebiet nach rechts und müssen zuerst <b>einen hohen Hügel hinauf</b> ins p-Gebiet.<br>Legst du zwischen Drain und Source <b>U_DS = 3 V</b> an (die Spannung des Drains gegenüber der Source): Die Drain-Seite wird heruntergezogen, doch der Hügel am Source-Ende bleibt – die Elektronen kommen nicht hinüber, <b>I_D ≈ 0</b>. Das sind zwei Rücken an Rücken liegende PN-Übergänge: Einer ist immer in Sperrrichtung.',
      one: 'Zwei n-Gebiete mit einem p-Gebiet dazwischen: Egal wie du U_DS anlegst, es leitet nicht.', next: 'Was wäre, wenn du diesen Hügel absenken könntest?',
      hard: 'Dann besteht I_D nur aus den Sperrströmen der beiden PN-Übergänge in Sperrrichtung (Größenordnung pA).',
      mis: 'Erhöhe U_DS weiter, dann kommen die Elektronen schon hinüber – ein größeres U_DS sperrt den Übergang an der Drain-Seite nur noch stärker; der Hügel am Source-Ende bleibt unverändert, der Strom bleibt nahezu 0.',
      note: 'In echten Bauteilen ist das mittlere p-Gebiet (das Substrat) meist mit der Source verbunden; diese Verbindung ist hier nicht eingezeichnet. Source- und Drain-Gebiet sind hier gleich gezeichnet; auch echte Bauteile sind weitgehend symmetrisch.',
      labels: ['E', 'B', 'C', 'jE', 'jC', 'bAxE', 'bump', 'vcc', 'amC', 'amE', 'rail'], cam: cams.all,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, view: { gate: false } }); },
      tick(t) { sim.UCE = 3 * seg(t, 1, 4); W.info = `U_DS = <b>${sim.UCE.toFixed(2)} V</b> · realer I_D = <b>${fI(sim.real().IC)}</b>`; }
    });
    S.push({
      sec: 'A Kanal', title: 'Eine Glasschicht auflegen, dann eine Metallplatte: das Gate',
      q: 'Was wäre, wenn du diesen Hügel absenken könntest?',
      body: 'Auf das p-Gebiet kommt zuerst eine Schicht <b>Glas</b> (Siliziumdioxid, eine isolierende Oxidschicht), dann eine <b>Metallplatte</b>; die herausgeführte Metallplatte ist das <b>Gate G</b>.<br>Achtung: Glas isoliert – weder Elektronen noch Löcher kommen hindurch. Deshalb <b>führt das Gate niemals Strom</b> (I_G = 0). Es kann nur durch das Glas mit einem <b>elektrischen Feld</b> Ladungen im Kristall „anziehen“ oder „wegdrücken“, wie ein Magnet, der durch eine Tischplatte hindurch Büroklammern anzieht.',
      one: 'Das Gate wirkt durch Isolierglas allein über das elektrische Feld – ohne Strom.', next: 'Was passiert unter dem Glas, wenn du eine positive Spannung ans Gate legst?',
      hard: 'MOS = Metal (Metall-Gate) – Oxide (Oxidschicht) – Semiconductor (Halbleiter). Die Oxidschicht ist nur wenige Nanometer dick, daher ist das Feld stark (bei gleicher Spannung: je kleiner der Abstand, desto stärker das Feld: E = U/d).',
      why: ['Vorher: Der Hügel am Source-Ende blockiert die Elektronen; du willst ihn absenken, aber keinen Strom hineinpumpen wie beim Bipolartransistor.', 'Durch die Isolierschicht mit dem elektrischen Feld steuern: Das Gate verbraucht fast keinen Strom.', 'Alltag: Schalttransistoren in elektrischen Zahnbürsten und Elektrowerkzeugen, deren Gate direkt vom Steuerchip angesteuert wird ｜ Industrie: Schutz- und Lastschalter im Batteriemanagement (BMS), deren Gate direkt vom Steuerchip angesteuert wird'],
      mis: 'Je dicker das Glas, desto besser – die Isolation ist sicherer. Je dünner das Glas, desto stärker das Gate-Feld und desto empfindlicher die Steuerung; in Wirklichkeit ist es nur wenige Nanometer dick. Der Preis: Es ist empfindlich gegen statische Aufladung und zu hohe Gate-Spannung und schlägt sofort durch.',
      note: 'Das Gate liegt in echten Bauteilen auf der Oberseite des Kristalls (hier auf der Vorderseite gezeichnet); heute wird für das Gate meist dotiertes Polysilizium statt Metall verwendet, der Name MOS bleibt trotzdem.',
      labels: ['E', 'B', 'C', 'gate', 'amB', 'vbb', 'bAxE', 'bump'], cam: cams.all,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, view: { gateK: 0 } }); },
      tick(t) { V.gateK = seg(t, 0.8, 3.2); }
    });
    S.push({
      sec: 'A Kanal', title: 'Positive Spannung am Gate: Der Kanal entsteht',
      q: 'Was passiert unter dem Glas, wenn du eine positive Spannung ans Gate legst?',
      body: 'Erhöhe <b>U_GS</b> (die Gate-Source-Spannung) langsam von 0 auf 2.5 V. Das Gate ist positiv geladen und wirkt durch das Glas:<br>• Es <b>drückt die Löcher</b> im p-Gebiet <b>weg</b> (sie wandern nach hinten).<br>• Es <b>zieht Elektronen unter das Glas</b>. Die Elektronen im Source-Gebiet merken: In der Schicht nah am Glas ist der Hügel <b>eingeebnet</b>, also strömen sie herein und legen sich als dünne Schicht unter dem Glas ab – diese Elektronenschicht verbindet Source- und Drain-Gebiet und heißt <b>leitender Kanal</b>. Die p-dotierte Oberfläche wird „n-dotiert“, daher heißt sie <b>Inversionsschicht</b>.',
      one: 'Die positive Gate-Spannung zieht Elektronen unter das Glas und bildet einen Kanal, der Source und Drain verbindet.', next: 'Wie groß muss die Gate-Spannung sein, damit der Kanal entsteht?',
      hard: 'Bei einer Oberflächenspannung von 2φ_F setzt starke Inversion ein; die Ladung der Inversionsschicht ist Q_n ≈ −C_ox(U_GS − U_th). Woher: Gate und Kanal sind wie zwei Platten eines Kondensators; der Teil der Gate-Spannung über U_th zieht nach Q = C·U die gleiche Menge Elektronen an.',
      why: ['Vorher: Das Gate ist da; jetzt geht es darum, wie es den Hügel im Weg absenkt.', 'Zwischen Source- und Drain-Gebiet entsteht ein Elektronenkanal – der Transistor leitet.', 'Alltag: In CMOS-Chips von Handys und Computern leitet jeder MOS-Transistor über diese Kanalschicht ｜ Industrie: Der Einschaltwiderstand des Hauptschalttransistors im Schaltnetzteilmodul hängt von der „Dicke“ des Kanals ab'],
      mis: 'Die Elektronen im Kanal „erzeugt“ das Gate – das Gate ist durch Glas getrennt und kann kein einziges Elektron liefern; alle Elektronen im Kanal stammen aus dem Source-Gebiet (und dem Drain-Gebiet).',
      note: 'Der echte Kanal ist nur wenige Nanometer dick; im Bild „drängen“ sich die Elektronen nur zur Gate-Seite. Das Tempo ist verdoppelt.',
      labels: ['E', 'B', 'C', 'gate', 'chan', 'amB', 'vbb', 'bAxE', 'bump'], cam: cams.all,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, speed: 2 }); },
      tick(t) { sim.UBE = 2.5 * seg(t, 1, 7); W.info = `U_GS = <b>${sim.UBE.toFixed(2)} V</b> · Elektronen im Kanal: <b>${chanN()}</b> · I_G = <b>0</b>`; }
    });
    S.push({
      sec: 'A Kanal', title: 'Schwellenspannung: Reicht die Gate-Spannung nicht, entsteht kein Kanal', g: { q: 'Die Gate-Spannung steigt langsam von 0 an. Was macht der Drainstrom?', o: ['Anfangs fast 0, ab einer bestimmten Schwelle deutlich vorhanden', 'Steigt von 0 an proportional zur Gate-Spannung', 'Bei der ersten Gate-Spannung sofort voll auf'], a: 0, why: 'Die Gate-Spannung muss erst die Löcher im p-Gebiet wegschieben und den Hügel einebnen, bevor sich Elektronen zu einer Schicht sammeln; diese Schwelle ist die Schwellenspannung U_th. Darunter entsteht kein Kanal, also fließt fast kein Strom.' },
      q: 'Wie groß muss die Gate-Spannung sein, damit der Kanal entsteht?',
      body: 'U_DS ist fest auf 1 V, U_GS wird schrittweise erhöht. Bei kleiner Gate-Spannung ändert sich der Hügel kaum, im Kanal sind fast keine Elektronen, I_D ≈ 0 – das heißt <b>Sperrbereich</b> (Abschnürbereich). Übersteigt die Gate-Spannung einen bestimmten Wert, bildet sich der Kanal plötzlich und der Strom steigt schnell. Dieser Wert heißt <b>Einsatzspannung (Schwellenspannung) U_th</b>, bei diesem Demo-Transistor etwa 1 V.<br>Warum gibt es eine Schwelle: Die Gate-Spannung muss zuerst die Löcher unter dem Glas wegschieben und den Hügel einebnen – dieser Teil ist „verloren“; erst der Überschuss zieht Elektronen an und bildet den Kanal.',
      one: 'U_GS < U_th: kein Kanal (Sperrbereich); U_GS > U_th: Kanal gebildet.', next: 'Der Kanal ist da – was passiert, wenn du jetzt U_DS anlegst?',
      hard: 'Unterhalb von U_th fließt noch ein sehr kleiner Subthreshold-Strom, der sich wie e^{u_GS/(nU_T)} ändert.',
      why: ['Vorher: Die Gate-Spannung steigt von 0 an, aber der Kanal entsteht nicht sofort.', 'Unter U_th ist der Transistor aus, über U_th an: So erkennst du den Schaltzustand auf einen Blick.', 'Alltag: Bei MOS-Transistoren im Schnellladegerät des Handys musst du prüfen, ob der Steuerchip die Einsatzspannung direkt ansteuern kann ｜ Industrie: Bei der Auswahl von MOS-Transistoren für Niederspannungs-Servo- und Gleichstrom-Motortreiber muss U_th zur Treiberspannung passen'],
      mis: 'Sobald Gate-Spannung anliegt, ist der Kanal da – zuerst muss die Gate-Spannung die Löcher an der Oberfläche wegschieben und den Hügel einebnen; erst über U_th beginnen sich Elektronen anzusammeln.',
      note: '„Bildet sich plötzlich“ ist vereinfacht: In Wirklichkeit wächst der Strom bei U_th stetig. Bei diesem Demo-Transistor ist U_th = 1 V, bei echten Leistungs-MOS-Transistoren sind 1–4 V üblich.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UGS: 0.6, UDS: 1, warm: 2, speed: 2, hero: true }); this.st = [0.6, 0.9, 1.2, 1.5, 2.0]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(4, Math.floor(t / 8)); if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE }; }
        const r = this.rows[k]; r.n = chanN(); r.I = sim.real().IC;
        W.info = '<table class="stair"><tr><th>U_GS</th><th>Bild: Elektronen im Kanal</th><th>realer I_D</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(1)} V</td><td>${x.n}</td><td>${fI(x.I)}</td></tr>`).join('') + '</table>';
      }
    });

    /* ================= B 加漏极电压 ================= */
    S.push({
      sec: 'B U_DS anlegen', title: 'Kleines U_DS: Der Kanal wirkt wie ein Widerstand',
      q: 'Der Kanal ist da – was passiert, wenn du jetzt U_DS anlegst?',
      body: 'U_GS = 2 V, der Kanal ist bereits ausgebildet. Erhöhe U_DS langsam von 0 auf 0.3 V: Auf der Schautafel wird der Kanalabschnitt zu einer <b>gleichmäßigen Schräge</b>, Elektronen fließen mit dem Gefälle vom Source- zum Drain-Gebiet. Je größer U_DS, desto steiler die Schräge und desto größer der Strom: <b>I_D ist nahezu proportional zu U_DS</b> – der Kanal wirkt wie ein Widerstand.<br>Die Größe dieses Widerstands bestimmt U_GS (je dicker der Kanal, desto kleiner der Widerstand), deshalb heißt dieser Bereich <b>Widerstandsbereich</b> (variabler Widerstandsbereich).',
      one: 'Kleines U_DS: Der Kanal ≈ ein von U_GS gesteuerter Widerstand.', next: 'Was passiert, wenn U_DS weiter steigt?',
      hard: 'i_D ≈ K[2(u_GS − U_th)u_DS − u_DS²]; für sehr kleines u_DS gilt R_DS ≈ 1/[2K(u_GS − U_th)]. Woher: Die Elektronenzahl im Kanal ∝ (u_GS − U_th), ihre Geschwindigkeit ∝ dem Gefälle u_DS; beides multipliziert ergibt den Strom. Wird u_DS groß, wird der Kanal am Drain dünner – daher der abgezogene Term u_DS².',
      why: ['Vorher: Der Kanal ist gebaut; jetzt fehlt noch, wie der Strom fließt, wenn am Drain Spannung anliegt.', 'Bei kleinem U_DS ist der MOS-Transistor ein Widerstand, dessen Wert die Gate-Spannung einstellt.', 'Alltag: Im Netzschalter des Handys liegt der MOS-Transistor geschlossen in diesem Bereich; sein Einschaltwiderstand kann nur wenige Milliohm betragen ｜ Industrie: Einschaltwiderstand bei der Synchrongleichrichtung im Schaltnetzteilmodul und bei geschlossenen BMS-Schutzschaltern'],
      mis: 'Der Widerstand im Widerstandsbereich ist fest – er ändert sich mit U_GS: Je höher die Gate-Spannung, desto dicker der Kanal und desto kleiner der Widerstand.',
      note: 'Hier gilt der Kanal überall als gleich dick; wird U_DS größer, wird der Kanal am Drain dünner und der Strom nicht mehr proportional zu U_DS (nächster Schritt).',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UGS: 2, UDS: 0, warm: 2, hero: true }); },
      tick(t) { sim.UCE = 0.3 * seg(t, 1, 8); const I = sim.real().IC; W.info = `U_DS = <b>${sim.UCE.toFixed(3)} V</b> · I_D = <b>${fI(I)}</b>` + (sim.UCE > 0.02 ? ` · U_DS / I_D = <b>${(sim.UCE / I).toFixed(0)} Ω</b>` : ''); }
    });
    S.push({
      sec: 'B U_DS anlegen', title: 'Noch größeres U_DS: Voreinschnürung, der Drain wird zum Wasserfall, der Strom steigt nicht mehr', g: { q: 'Die Gate-Spannung bleibt gleich, U_DS wird immer größer. Was macht der Drainstrom?', o: ['Er steigt zuerst und dann fast nicht mehr', 'Er steigt ständig proportional, wie bei einem Widerstand', 'Ab einem Punkt reißt der Kanal ab, der Strom wird 0'], a: 0, why: 'Ist der Kanal am Drain so dünn geworden, dass er „abschnürt“, wird er dort zum Wasserfall: Elektronen fallen hinunter, und wie viele fallen, bestimmt allein, wie viele der Kanal von oben liefert. Der Strom steigt also nicht mehr mit U_DS, wird aber auch nicht 0 – Abschnürung ist kein Abreißen.' },
      q: 'Was passiert, wenn U_DS weiter steigt?',
      body: 'Erhöhe U_DS von 0.3 V auf 3 V. Das Drain-Potenzial steigt, die Spannung zwischen Gate und Kanal am Drain-Ende (U_GD = U_GS − U_DS) wird immer kleiner, der Kanal dort immer <b>dünner</b>. Sinkt U_GD auf U_th, also bei U_DS = U_GS − U_th, reicht die Gate-Spannung am Drain-Ende gerade nicht mehr für einen Kanal – der Kanal verschwindet am Drain: <b>Voreinschnürung</b>.<br>Erhöhst du U_DS weiter, fällt die zusätzliche Spannung ganz am kurzen Drain-Stück ab: Auf der Tafel entsteht ein <b>Wasserfall</b>, die Elektronen stürzen dort direkt hinunter. Die Menge bestimmt der Oberlauf (der Kanal); ein höherer Wasserfall bringt nicht mehr – <b>I_D bleibt fast unverändert</b>, das heißt <b>Konstantstrombereich</b>.',
      one: 'Nach der Voreinschnürung macht ein größeres U_DS nur den „Wasserfall“ höher, I_D bleibt im Wesentlichen gleich.', next: 'Wer bestimmt dann die Größe des Konstantstroms?',
      hard: 'Bedingung für die Voreinschnürung: u_DS = u_GS − U_th (also u_GD = U_th). Im Konstantstrombereich: i_D ≈ K(u_GS − U_th)²(1 + λu_DS).',
      mis: '„Abgeschnürt“ heißt, es fließt kein Strom mehr – die Voreinschnürung lässt nur das kleine Kanalstück am Drain verschwinden; die Elektronen werden vom starken Feld weiter „hinuntergerissen“, der Strom fließt weiter, steigt nur nicht mehr.',
      why: ['Vorher: Im Widerstandsbereich folgt I_D dem U_DS; was passiert bei noch größerem U_DS?', 'Nach der Voreinschnürung hängt I_D nur von U_GS ab und nicht mehr von U_DS – das ist die Voraussetzung fürs Verstärken.', 'Alltag: MOS-Verstärkertransistoren in Audio- und Kopfhörerverstärkern müssen im Konstantstrombereich arbeiten ｜ Industrie: Auch LED-Konstantstromtreiber und elektronische Lasten (Messgeräte) mit MOS-Transistoren beruhen darauf'],
      note: 'Im Bild bleibt I_D im Konstantstrombereich völlig gleich; in Wirklichkeit frisst sich der „Wasserfall“ am Drain etwas in den Kanal hinein, I_D steigt leicht mit U_DS (Kanallängenmodulation, das λ in der Formel). Achtung: Viele Lehrbücher und englischsprachige Quellen nennen den Konstantstrombereich „Sättigungsbereich“ – beim Bipolartransistor bedeutet Sättigung das Gegenteil.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UGS: 2, UDS: 0.3, warm: 2, hero: true }); },
      tick(t) { sim.UCE = 0.3 + 2.7 * seg(t, 1, 9); const I = sim.real().IC, pin = sim.UCE >= sim.Vov(); W.info = `U_DS = <b>${sim.UCE.toFixed(2)} V</b> (U_GS − U_th = ${sim.Vov().toFixed(2)} V) · I_D = <b>${fI(I)}</b> · <b>${pin ? 'voreingeschnürt: Konstantstrombereich' : 'noch nicht voreingeschnürt: Widerstandsbereich'}</b>`; }
    });
    S.push({
      sec: 'B U_DS anlegen', title: 'U_GS bestimmt die Größe des Konstantstroms: das quadratische Gesetz',
      q: 'Wer bestimmt dann die Größe des Konstantstroms?',
      body: 'U_DS ist fest auf 3 V (im Konstantstrombereich), U_GS wird schrittweise erhöht. Je höher die Gate-Spannung, desto dicker der Kanal und desto mehr Elektronen, desto größer der „Oberlauf“: <b>I_D ist etwa proportional zu (U_GS − U_th)²</b>.<br>Warum quadratisch: Jedes bisschen mehr Gate-Spannung bringt mehr Elektronen im Kanal; gleichzeitig wandert der Punkt der Voreinschnürung nach hinten, sodass das Gefälle im Kanal ebenfalls zunimmt – beides ist proportional zu (U_GS − U_th), multipliziert ergibt sich das Quadrat.<br>So steuert man einen MOS-Transistor: <b>Mit der Gate-Spannung den Drainstrom steuern</b>, nicht wie beim Bipolartransistor mit dem Basisstrom.',
      one: 'Konstantstrombereich: I_D ≈ K(U_GS − U_th)², bestimmt von der Gate-Spannung.', next: 'Jetzt selbst ausprobieren: zurück zum Schaltplan vom Anfang.',
      hard: 'Steilheit g_m = ∂i_D/∂u_GS = 2K(u_GS − U_th) = 2√(K·I_D).',
      why: ['Vorher: Der Strom im Konstantstrombereich hängt nicht von U_DS ab – wer bestimmt ihn dann, und nach welcher Regel?', 'Kennst du U_GS, kannst du I_D berechnen; umgekehrt legst du aus dem gewünschten Strom die Gate-Spannung fest.', 'Alltag: MOS-Verstärker in Vorstufen von Audio- und Kopfhörerverstärkern werden mit dieser Formel vorgespannt ｜ Industrie: MOS-Verstärkerstufen in Messgeräten und in der Sensor-Signalaufbereitung legen damit ihren Arbeitspunkt fest'],
      mis: 'Ein MOS-Transistor verhält sich wie ein Bipolartransistor exponentiell – im Konstantstrombereich gilt ein quadratisches Gesetz; bei höherer Gate-Spannung steigt der Strom viel „sanfter“ als beim Bipolartransistor.',
      note: 'Das quadratische Gesetz ist eine Näherung für Langkanal-MOS-Transistoren; Kurzkanaltransistoren in modernen Chips liegen eher auf einer Geraden, nahe U_th wird es wieder exponentiell.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UGS: 1.5, UDS: 3, warm: 2, speed: 2, hero: true }); this.st = [1.5, 2.0, 2.5]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(2, Math.floor(t / 10)); if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE }; }
        const r = this.rows[k]; r.I = sim.real().IC; r.ov = sim.UBE - sim.Vth();
        W.info = '<table class="stair"><tr><th>U_GS</th><th>U_GS − U_th</th><th>(U_GS − U_th)²</th><th>realer I_D</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(1)} V</td><td>${x.ov.toFixed(2)} V</td><td>${(x.ov * x.ov).toFixed(2)}</td><td>${fI(x.I)}</td></tr>`).join('') + '</table>';
      }
    });
    S.push({
      sec: 'B U_DS anlegen', title: 'Selbst spielen: der Schaltplan vom Anfang', play: 'B',
      q: 'Probier es selbst aus: Geh zurück zum Schaltplan vom Anfang und dreh selbst an den Spannungsquellen.',
      body: 'Der Schaltkreis ist wie die Abbildung am Anfang: <b>V_GG</b> geht über einen Schalter direkt an das Gate (kein Widerstand nötig, es fließt ja kein Strom), <b>V_DD</b> geht über eine <b>Glühlampe</b> an den Drain, die Source ist der gemeinsame Anschluss.<br>Probiere: ① Ziehe V_GG auf 0.8 V (unter U_th) → Sperrbereich, die Lampe ist aus, I_D ≈ 0; ② ziehe auf 2 V → Konstantstrombereich, I_D etwa 1 mA, am U_DS liegen noch etwa 4 V; ③ halte V_GG = 2 V und ziehe V_DD von 6 V auf 12 V → U_DS steigt um 6 V, I_D nur ein kleines bisschen (Konstantstrom); ④ ziehe V_DD zurück auf 6 V und V_GG auf 4 V → Die Lampe nimmt den größten Teil der Spannung, U_DS fällt auf wenige Zehntelvolt, unter U_GS − U_th, der Transistor geht in den Widerstandsbereich und wirkt wie ein geschlossener Schalter. Beobachte die ganze Zeit das Gate-Amperemeter: <b>Es bleibt immer 0</b>.',
      one: 'Die Gate-Spannung bestimmt den Arbeitspunkt: Sperren, Konstantstrom, Widerstandsbereich; am Gate fließt nie Strom.', next: 'Als Nächstes: Aus diesen Messwerten werden Kennlinien.',
      hard: 'Drain-Kreis: V_DD = I_D·R_D + U_DS (R_D ist die Glühlampe).',
      note: 'Demo-Transistor: U_th ≈ 1 V, K ≈ 1 mA/V²; die Glühlampe wird als fester Widerstand von 2 kΩ gerechnet.',
      labels: LB.concat(LC, ['lampL']), cam: cams.all,
      enter() { setup({ UGS: 2, UDS: 3, warm: 2, hero: true, view: { full: true } }); Object.assign(W.circ, { VBB: 2, RB: 0, VCC: 6, RC: 2e3, sw: true }); W.solve(); },
      tick() { W.solve(); const I = sim.real().IC, st = sim.Vov() <= 0.02 ? 'Sperrbereich (Lampe aus)' : sim.UCE >= sim.Vov() ? 'Konstantstrombereich (I_D von U_GS bestimmt)' : 'Widerstandsbereich (wie ein geschlossener Schalter)'; W.info = `U_GS = <b>${sim.UBE.toFixed(2)} V</b> · U_DS = <b>${sim.UCE.toFixed(2)} V</b> · I_D = <b>${fI(I)}</b> · I_G = <b>0</b><br>Zustand: <b>${st}</b>`; },
      knobs: [
        { type: 'chips', label: 'Schalter S', opts: [['on', 'geschlossen'], ['off', 'offen']], cur: () => W.circ.sw ? 'on' : 'off', on: v => { W.circ.sw = v === 'on'; } },
        { k: 'VBB', label: 'V_GG', min: 0, max: 4, step: 0.05, get: () => W.circ.VBB, set: v => W.circ.VBB = v, fmt: v => v.toFixed(2) + ' V' },
        { k: 'VCC', label: 'V_DD', min: 0, max: 12, step: 0.1, get: () => W.circ.VCC, set: v => W.circ.VCC = v, fmt: v => v.toFixed(1) + ' V' },
        { k: 'Tc', label: 'Temperatur', min: -20, max: 120, step: 1, fmt: v => v + ' °C' },
        { k: 'speed', label: 'Wiedergabegeschwindigkeit', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= C 曲线与放大 ================= */
    const ugsSet = [1.5, 1.75, 2.0, 2.25];
    S.push({
      sec: 'C Kennlinien und Verstärkung', title: 'Ausgangskennlinien: erst schräg, dann flach',
      q: 'Zeichne diese Messwerte auf – welche Form ergibt sich?',
      body: 'Halte U_GS fest, fahre U_DS von 0 bis 5 V und notiere I_D – so entsteht eine Linie; nimm ein anderes U_GS und fahre die nächste ab.<br>Jede Linie verläuft: <b>anfangs schräg nach oben</b> (Widerstandsbereich) → dann ein Knick an der <b>Voreinschnürung</b> → <b>danach fast waagerecht</b> (Konstantstrombereich). Verbindest du die Knickpunkte der Linien, erhältst du die Voreinschnürungskurve u_DS = u_GS − U_th. U_GS steigt jedes Mal um denselben Betrag, doch die Abstände zwischen den Linien werden größer – das ist das quadratische Gesetz (I_D ∝ (U_GS − U_th)²; je höher, desto mehr zusätzlicher Strom pro 0.25 V).',
      one: 'Ausgangskennlinie = für jedes U_GS eine Linie, die „erst schräg, dann flach“ verläuft.', next: 'Wie verstärkt man mit so flachen Linien ein Signal?',
      mis: 'Jede Linie knickt beim selben U_DS ab – der Knick liegt bei U_DS = U_GS − U_th; je höher die Gate-Spannung, desto weiter rechts.',
      note: 'Die vier Linien sind für U_GS = 1.5, 1.75, 2.0, 2.25 V gezeichnet; im Bild ist der Konstantstromabschnitt fast waagerecht, die echte Kurve steigt leicht an (Kanallängenmodulation).',
      labels: ['vbb', 'vcc', 'amB', 'amC'], cam: cams.chart,
      enter() { setup({ UGS: 1.5, UDS: 0, warm: 1, view: { chartMode: 'curve' } }); W.chart.ymax = iAt(2.25, 5).IC * 1.2; this.k = -1; },
      tick(t) {
        V.board = 1 - seg(t, 0.3, 1.8); V.chart = seg(t, 1.2, 2.6); if (t < 2.6) return;
        const T = 6, k = Math.min(ugsSet.length - 1, Math.floor((t - 2.6) / T)), u = Math.min(1, (t - 2.6 - k * T) / (T - 0.6));
        if (k !== this.k) { this.k = k; sim.UBE = ugsSet[k]; W.chart.curves[k] = { label: 'U_GS = ' + ugsSet[k].toFixed(2) + ' V', pts: [] }; }
        sim.UCE = 5 * u * u; const I = sim.real().IC; if (u < 1) W.chart.curves[k].pts.push([sim.UCE, I]); W.chart.live = [sim.UCE, I];
        W.info = `U_GS = <b>${sim.UBE.toFixed(2)} V</b> · U_DS = <b>${sim.UCE.toFixed(2)} V</b> · I_D = <b>${fI(I)}</b>`;
      }
    });
    S.push({
      sec: 'C Kennlinien und Verstärkung', title: 'Verstärkung: Das Gate wackelt ein wenig, der Drainstrom wackelt stark',
      q: 'Wie verstärkt man mit so flachen Linien ein Signal?',
      body: 'Lass U_GS um 2 V herum <b>leicht um ±50 mV schwanken</b> (Kleinsignal). Der Hügel am Source-Ende geht mit auf und ab, im Kanal sind mal mehr, mal weniger Elektronen, <b>I_D schwankt kräftig mit</b>: Δi_D = g_m·Δu_GS (g_m heißt <b>Steilheit</b>: Wie viel sich der Drainstrom ändert, wenn die Gate-Spannung um 1 V schwankt. Sie ist die Steigung der quadratischen Kurve aus dem vorigen Schritt bei 2 V; je höher die Gate-Spannung, desto steiler die Kurve und desto größer g_m). Auf dem Oszilloskop ist die durchgezogene Linie g_m × Δu_GS, die gestrichelte i_D – beide liegen fast übereinander.<br>Schaltest du einen Widerstand in den Drain, wird aus der Stromschwankung eine Spannungsschwankung – das ist die <b>Verstärkerschaltung in Sourceschaltung</b>. Anders als beim Bipolartransistor <b>fließt am Gate dabei kein bisschen Strom</b>.',
      one: 'Kleines Δu_GS → g_m-faches Δi_D; das Gate zieht keinen Strom.', next: 'Wiederholung: Wie ist der MOS-Transistor Schritt für Schritt entstanden?',
      hard: 'g_m = 2K(U_GS − U_th), hier etwa 2 mS. Sourceschaltung: A_u ≈ −g_m·R_D (Der Strom schwankt um g_m·Δu_GS und erzeugt an R_D eine Spannungsschwankung; das Minus kommt daher, dass ein größerer Strom den Spannungsabfall an R_D erhöht und die Drain-Spannung dadurch sinkt).',
      why: ['Um Signale zu verstärken, musst du wissen, wie stark der Drainstrom schwankt, wenn die Gate-Spannung ein wenig wackelt.', 'Eine einzige Zahl, g_m, beschreibt die Verstärkungsfähigkeit des Transistors: Spannungsverstärkung ≈ g_m × R_D.', 'Alltag: MOS-Transistoren in RF-Frontends von Handys und in Kopfhörerverstärkern werden über g_m für die Verstärkung ausgelegt ｜ Industrie: MOS-Verstärkerstufen in Eingangsverstärkern von Messgeräten und in der Sensor-Signalaufbereitung'],
      mis: 'g_m ist wie das β des Bipolartransistors ein „Stromverstärkungsfaktor“ – g_m hat die Einheit mS (Strom ÷ Spannung) und sagt, wie viel Strom sich pro 1 V Gate-Spannungsänderung ändert; am Gate eines MOS-Transistors fließt kein Strom, von Stromverstärkung kann also keine Rede sein.',
      note: 'Auf dem Oszilloskop ist nur der Strom dargestellt; für eine Spannungsverstärkung brauchst du zusätzlich einen Widerstand im Drain (Sourceschaltung). ±50 mV sind klein genug, damit die quadratische Kurve wie eine Gerade wirkt; bei zu großem Ausschlag verzerrt die Wellenform.',
      labels: LB.concat(['vbb', 'vcc', 'amB', 'amC']), cam: cams.chart,
      enter() { setup({ UGS: 2, UDS: 4, warm: 2, hero: true, view: { board: 0, chart: 1, chartMode: 'scope' } }); this.I0 = sim.real().IC; this.gm = (iAt(2.01, 4).IC - iAt(1.99, 4).IC) / 0.02; W.chart.betaDraw = 1; this.ts = 0; },
      tick(t) {
        sim.UBE = 2 + 0.05 * Math.sin(2 * Math.PI * t / 4); const I = sim.real().IC;
        if (t - this.ts > 0.05) { this.ts = t; W.chart.scope.push([t, I, this.I0 + this.gm * (sim.UBE - 2)]); if (W.chart.scope.length > 300) W.chart.scope.shift(); }
        W.info = `u_GS = <b>${(sim.UBE * 1000).toFixed(0)} mV</b> · i_D = <b>${fI(I)}</b> · g_m ≈ <b>${(this.gm * 1000).toFixed(2)} mS</b> · i_G = <b>0</b>`;
      }
    });

    /* ================= D 回放 ================= */
    S.push({
      sec: 'D Wiederholung', title: 'Rückblick: Wie der MOS-Transistor entstanden ist',
      q: 'Schau zurück: Wie ist der MOS-Transistor Schritt für Schritt entstanden?',
      body: '<b>Zwei n-Gebiete mit einem p-Gebiet dazwischen</b> (PN-Übergänge Rücken an Rücken, kein Durchlass) → <b>Glas + Metallplatte auflegen</b> (Gate, isoliert, kein Strom) → <b>positive Spannung ans Gate</b> (Elektronen werden unter das Glas gezogen, ein Kanal entsteht) → <b>Schwellenspannung</b> (darunter kein Kanal: Sperrbereich) → <b>kleines U_DS</b> (der Kanal wirkt wie ein Widerstand: Widerstandsbereich) → <b>großes U_DS</b> (Voreinschnürung, der Drain wird zum Wasserfall: Konstantstrombereich) → <b>U_GS steuert den Strom</b> (quadratisches Gesetz) → <b>als Kurve aufgetragen</b>.',
      one: 'Jedes neue Bauteil beantwortet eine Frage, die der vorige Schritt offen ließ.', next: 'Alle drei Bauelemente sind geschafft: Diode, Bipolartransistor, MOS-Transistor.',
      labels: ['E', 'B', 'C', 'gate', 'chan', 'bump', 'cliff'], cam: cams.all,
      enter() { setup({ UGS: 0, UDS: 0, warm: 2, view: { gateK: 0 } }); this.s = 0; this.cam2 = false; },
      tick(t) {
        V.gateK = seg(t, 0.5, 2); sim.UBE = 2 * seg(t, 2.5, 5); sim.UCE = 3 * seg(t, 6, 9);
        if (t > 6.5 && this.s === 0) { this.s = 1; W.autoHero = W.autoLaunch = true; W.pickHero(); }
        if (t > 11 && !this.cam2) { this.cam2 = true; ctx.goCam(cams.chart); W.chart.ymax = iAt(2.25, 5).IC * 1.2; W.chart.curves = ugsSet.map(u => ({ label: 'U_GS = ' + u.toFixed(2) + ' V', pts: Array.from({ length: 80 }, (_, i) => { const x = 5 * Math.pow(i / 79, 1.6); return [x, iAt(u, x).IC]; }) })); W.chartDirty = true; }
        if (t > 11) { V.board = 1 - seg(t, 11, 12.5); V.chart = seg(t, 12, 13.5); }
      }
    });
    S.setup = setup; S.cams = cams; S.iAt = iAt;
    return S;
  };
})();
