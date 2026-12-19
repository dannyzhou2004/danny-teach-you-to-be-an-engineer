/* 第 2 章剧本：三极管怎样从一个 PN 结长出来。每步：上一步的问题 → 新零件 → 一句话 → 下一个问题 */
(function () {
  window.StoryB = function (W, ctx) {
    const sim = W.sim, V = W.V, L = SimB.C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
    const seg = (t, a, b) => ease((t - a) / (b - a));
    const THIN = -0.8, THICK = 6;
    const cams = {
      diode: { target: [-2.6, 2.0, 2.3], r: 30, th: 0, ph: 0.5 },
      all: { target: [-2.6, 2.0, 2.3], r: 30.5, th: 0, ph: 0.5 },
      chart: { target: [-2.0, 2.6, 1.0], r: 26, th: 0, ph: 0.34 },
      crysB: { target: [-1.6, 0.4, 0.8], r: 22, th: 0, ph: 0.75 }
    };
    function setup(o) {
      W.defaults(); Object.assign(V, o.view || {});
      sim.xJE = -2; sim.xJC = o.xJC == null ? THIN : o.xJC; sim.hasC = o.hasC !== false;
      sim.UBE = o.UBE || 0; sim.UCE = o.UCE == null ? 5 : o.UCE; sim.Tc = o.T == null ? 27 : o.T; sim.recOn = true; sim.frozen = false; sim.bend = 1;
      sim.reset(); W.hero = null; W.autoHero = false; W.autoLaunch = false;
      W.wireDots.forEach(d => d.m.visible = false); W.wireDots = [];
      if (o.warm) for (let i = 0; i < o.warm * 30; i++) sim.step(1 / 30);
      sim.events.length = 0; for (const k in sim.rate) sim.rate[k] = 0;
      W.cnt0 = Object.assign({}, sim.stats); W.info = ''; W.timeScale = o.speed || 1;
      W.chart.curves = []; W.chart.live = null; W.chart.scope = []; W.chartDirty = true;
      ctx.label('E', 'Emitterzone E (n-dotiert, stark dotiert)'); ctx.label('B', 'Basiszone B (p-dotiert)'); ctx.label('C', 'Kollektorzone C (n-dotiert)');
      if (o.hero) { W.autoHero = true; W.autoLaunch = true; W.pickHero(); }
    }
    const fI = I => W.fmtI(I);
    const counts = () => { const s = sim.stats, d = k => s[k] - W.cnt0[k]; return { IE: d('IE'), IB: d('IB'), IC: d('IC'), rec: d('rec') }; };
    const S = [];
    const LB = ['E', 'B', 'C', 'jE', 'jC', 'bAxE', 'bump', 'cliff', 'hero'];
    const LC = ['vbb', 'vcc', 'rail', 'amE', 'amB', 'amC', 'flowC', 'flowB'];

    /* ================= 0 总览 ================= */
    S.push({
      sec: '0 Überblick', title: 'Bipolartransistor in der Schaltung: kleiner Strom schaltet großen Strom',
      q: 'Noch egal, was innen passiert: Was macht der Bipolartransistor in einer Schaltung?',
      body: 'Ein Bipolartransistor hat drei Anschlüsse: <b>Basis B, Kollektor C und Emitter E</b>. Die kleine Batterie links ist über einen Schalter und einen Widerstand mit der Basis verbunden, die große Batterie rechts über eine Lampe mit dem Kollektor; beide Wege nutzen den Emitter gemeinsam als Rückweg zum Minuspol (−) der Batterien.<br>Ist der Schalter offen, <b>leuchtet die Lampe nicht</b>. Schließt du ihn, fließen in die Basis nur <b>20 µA</b>, durch den Kollektor aber <b>2 mA</b> – die Lampe leuchtet. Beide Ströme treffen sich am Emitter und fließen gemeinsam ab: <b>I_E = I_B + I_C</b>.',
      one: 'Der kleine Basisstrom steuert den großen Kollektorstrom.', next: 'Was passiert in seinem Inneren? Schau mal hinein.',
      hard: 'Hier wird ein gewöhnlicher Kleinleistungstransistor mit β = I_C/I_B = 100 verwendet. Schaltest du ihn immer wieder ein und aus, nutzt du den Bipolartransistor als „Schalter“; ändert sich der Basisstrom kontinuierlich, arbeitet er als „Verstärker“.',
      mis: 'Der große Kollektorstrom wird aus der Basis heraus „verstärkt“ – tatsächlich stammt er aus der großen Batterie rechts; die Basis steuert ihn nur.',
      why: ['Eine Diode lässt nur in eine Richtung Strom durch und kann keinen kleinen Strom zur Steuerung eines großen Stroms nutzen.', 'Schon einige zehn Mikroampere im Basisstrom können einige Milliampere oder sogar Ampere im Kollektor schalten und steuern.', 'Alltag: In ferngesteuerten Autos und Spielzeugen treibt ein Mikrocontroller über den Transistor Motoren und Lampen an | Industrie: Transistorausgänge einer SPS treiben kleine Relais und Magnetventilspulen an'],
      whyS: ['Die Murmelbahn aus dem letzten Kapitel lässt nur in eine Richtung durch und kann mit wenig Kraft keinen großen Durchfluss steuern.', 'Ein leichter Schubs auf der Basis-Seite lässt auf der Kollektor-Seite einen großen Murmelstrom durch: wenig Kraft steuert großen Durchfluss.', 'Alltag: Kleine Chips in ferngesteuerten Autos und Spielzeugen schalten mit dem Transistor Motoren und Lampen | Fabrik: Transistorausgänge einer SPS schalten damit kleine Relais und Leuchtanzeigen'],
      note: 'Die Lampe wird als fester Widerstand behandelt; „20 µA / 2 mA“ sind Beispielwerte für β = 100. Bei echten Bipolartransistoren hat jedes Exemplar ein eigenes β.',
      noteS: 'Dieser Schritt kommt noch ohne Metapher aus und zeigt den echten Schaltplan; die Lampe wird als fester Widerstand behandelt, „20 µA / 2 mA“ sind nur Beispielwerte.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ UBE: 0, UCE: 5, view: { circuit: false, board: 0 } }); W.ov.show({ baseOn: false, k: 0 }); },
      tick(t) { const ph = t % 9, on = ph > 2.5 && ph < 8; W.ov.state.baseOn = on; W.ov.state.k = on ? Math.min(1, (ph - 2.5) / 0.8) : 0; }
    });
    S.push({
      sec: '0 Überblick', title: 'Hinein in den Bipolartransistor',
      q: 'Was passiert in seinem Inneren? Schau mal hinein.',
      body: 'Die Kamera fährt im Schaltplan auf den Bipolartransistor zu: Das echte Bauteil ist ein <b>schwarzer Halbzylinder</b>, seine drei Beine heißen von links nach rechts <b>E, B, C</b>. Mach das Gehäuse transparent: Darin sitzt ein kleines Siliziumkristall, aufgeteilt in drei Abschnitte: die <b>Emitterzone</b> (an E), die sehr dünne <b>Basiszone</b> (an B) und die <b>Kollektorzone</b> (an C) – ein <b>N-P-N-Sandwich</b>.<br>Alles Weitere spielt sich in diesem Kristall ab. Fang mit dem an, was du schon kennst: mit dem PN-Übergang in der linken Hälfte.',
      one: 'Im Bipolartransistor steckt ein N-P-N-Sandwichkristall.', next: 'Fang mit dem Bekannten an: Wie sieht der PN-Übergang in der linken Hälfte aus?',
      mis: 'Alle drei Abschnitte sind gleich dick und gleich „stark“ dotiert, deshalb kann man E und C beliebig vertauschen – in Wahrheit sind sie sehr verschieden: Die Emitterzone ist am stärksten dotiert, die Basiszone extrem dünn und die Kollektorzone hat die größte Fläche (warum, erfährst du später).',
      note: 'Die Beinanordnung E-B-C im Bild ist eine übliche Anordnung bei kleinen NPN-Transistoren im TO-92-Gehäuse; andere Typen sind anders beschaltet – maßgeblich ist das Datenblatt.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ UBE: 0, UCE: 0, warm: 2, view: { circuit: false, board: 0 } }); W.ov.show({ dive: true, endCam: cams.crysB, onArrive: () => W.showStepLabels(['E', 'B', 'C', 'jE', 'jC']) }); }
    });

    /* ================= A 从二极管出发 ================= */
    S.push({
      sec: 'A Von der Diode aus', title: 'Rückblick: ein PN-Übergang',
      q: 'Fang mit dem Bekannten an: Wie sieht der PN-Übergang in der linken Hälfte aus?',
      body: 'Nimm zunächst nur den alten Bekannten aus dem letzten Kapitel: links <b>n-dotiert</b> (orange ⊕-Störstellen, viele Elektronen), rechts <b>p-dotiert</b> (lila ⊖-Störstellen, viele Löcher). Auf der Energietafel dahinter bildet die Grenze einen <b>Hang</b>; ein Elektron, das nach rechts will, muss hinaufsteigen. Im Moment liegt keine Spannung an, und beide Seiten lassen einander in Ruhe.',
      one: 'Die linke Hälfte des Bipolartransistors ist einfach ein gewöhnlicher PN-Übergang.', next: 'Was passiert mit den Elektronen, wenn du ihn in Durchlassrichtung vorspannst und sie in die p-Zone stürmen?',
      hard: 'In diesem Kapitel heißt der linke n-Bereich „Emitterzone“. Er ist viel stärker dotiert als die p-Zone (N⁺P-Übergang), deshalb werden bei Vorwärtsspannung fast ausschließlich Elektronen von links nach rechts injiziert; die Injektion von Löchern von rechts nach links ist vernachlässigbar.',
      mis: 'Ohne Spannung würden die Elektronen aus der n-Zone ständig in die p-Zone strömen – doch der Hang an der Grenze hält sie zurück: Genauso viele Elektronen klettern nach rechts wie nach links rollen, der Nettostrom ist 0 (die Nullvorspannung aus dem letzten Kapitel).',
      note: 'Vereinfachung in diesem Kapitel: Gezeigt wird nur die Injektion von Elektronen aus der Emitterzone in die Basiszone; der kleine Anteil an Löchern, die von der Basiszone in die Emitterzone injiziert werden, bleibt außen vor.',
      labels: ['E', 'B', 'jE', 'bAxE', 'bump', 'vbb', 'rail', 'amE', 'amB', 'flowB'], cam: cams.diode,
      enter() { setup({ hasC: false, xJC: L, UBE: 0, warm: 2 }); ctx.label('B', 'p-dotiert (wird später „Basiszone“ genannt)'); ctx.label('E', 'n-dotiert (wird später „Emitterzone“ genannt)'); }
    });
    S.push({
      sec: 'A Von der Diode aus', title: 'Vorwärtsbetrieb: Elektronen stürmen in die p-Zone und fallen ins Loch',
      q: 'Was passiert mit den Elektronen, wenn du ihn in Durchlassrichtung vorspannst und sie in die p-Zone stürmen?',
      body: 'Die Batterie liegt mit <b>+ an P und − an N</b>: Der Hang wird flacher, und Elektronen strömen in Scharen hinüber. Kaum sind sie in der p-Zone, sind sie in der <b>Minderheit</b> – überall Löcher (rote Kreise). Sie irren umher und suchen, doch <b>schon nach kurzem Weg fallen sie in ein Loch</b> (es blitzt kurz auf: Rekombination). Bei jeder Rekombination muss die Batterie am P-Anschluss ein Elektron abziehen und ein neues Loch bereitstellen – deshalb zeigen beide Messgeräte dasselbe: <b>Was hineinfließt, fließt auch wieder hinaus</b>.',
      one: 'Elektronen, die in die p-Zone injiziert werden, fallen früher oder später in ein Loch.', next: 'Was wäre, wenn sie vorher von irgendwo aufgefangen würden, bevor sie ins Loch fallen?',
      hard: 'Die injizierten Minoritätsladungsträger diffundieren und rekombinieren dabei; ihre Konzentration fällt gemäß e^{−x/L_n}, wobei L_n die Diffusionslänge heißt (in Silizium einige zehn Mikrometer). Woher kommt das? Auf jedem gleich langen Wegstück fällt derselbe Anteil der Elektronen in ein Loch, der Rest nimmt daher exponentiell ab.',
      mis: 'Sobald die Elektronen den Hang überwunden haben, ist der Übergang „leitend“ – was danach passiert, sei egal. Tatsächlich hängt die Höhe des Diodenstroms gerade davon ab, wie schnell diese Elektronen in der p-Zone in Löcher fallen.',
      note: 'Das Umherirren der Elektronen in der p-Zone ist als Bewegung in einer Ebene gezeichnet; in Wirklichkeit diffundieren sie in einem dreidimensionalen Kristall. Auch der kleine Löcherstrom, der von der p-Zone nach links injiziert wird, ist nicht dargestellt.',
      labels: ['E', 'B', 'jE', 'bAxE', 'bump', 'vbb', 'rail', 'amE', 'amB', 'flowB', 'hero'], cam: cams.diode,
      enter() { setup({ hasC: false, xJC: L, UBE: 0, warm: 2, view: { counters: true, eRoute: true } }); ctx.label('B', 'p-dotiert (wird später „Basiszone“ genannt)'); ctx.label('E', 'n-dotiert (wird später „Emitterzone“ genannt)'); },
      tick(t) { sim.UBE = 0.65 * seg(t, 0.8, 3.5); if (t > 3.5 && !W.autoHero) { W.cnt0 = Object.assign({}, sim.stats); W.autoHero = W.autoLaunch = true; W.pickHero(); } }
    });
    S.push({
      sec: 'A Von der Diode aus', title: 'Hinter die p-Zone kommt noch ein n-Bereich',
      q: 'Was wäre, wenn sie vorher von irgendwo aufgefangen würden, bevor sie ins Loch fallen?',
      body: 'Klebst du hinter die p-Zone noch einen <b>n-dotierten Bereich</b>, entsteht ein <b>N-P-N</b>-Sandwich: ein NPN-Bipolartransistor. Die drei Abschnitte haben Namen: <b>Emitterzone E</b> (gibt Elektronen ab), <b>Basiszone B</b> (liegt in der Mitte), <b>Kollektorzone C</b> (sammelt Elektronen). Dazu kommen zwei Grenzflächen: der <b>Emitter-Basis-Übergang</b> (E-B) und der <b>Basis-Kollektor-Übergang</b> (B-C). Noch keine Spannung angelegt – schau auf die Tafel: Elektronen von links nach rechts müssen erst <b>eine Stufe hinauf</b> und dann <b>einen Hang hinunter</b> – ein <b>kleiner Hügel</b>.',
      one: 'Bipolartransistor = zwei Rücken an Rücken liegende PN-Übergänge; auf der Tafel ist das ein kleiner Hügel.', next: 'Kommen die Elektronen über den Hügel, wenn der Emitter-Basis-Übergang in Durchlass- und der Basis-Kollektor-Übergang in Sperrrichtung liegt?',
      hard: 'Der Hang rechts ist die eingebaute Potenzialbarriere des Basis-Kollektor-Übergangs. Sie ist genauso hoch wie die des Emitter-Basis-Übergangs (beide qV_bi), nur entgegengesetzt gerichtet.',
      mis: 'Ein Bipolartransistor ist einfach eine Gegenreihenschaltung aus zwei Dioden – doch zwei einzelne Dioden in Reihe verstärken nicht. Entscheidend ist, dass die mittlere p-Schicht im selben Kristall sitzt und dünn ist (das siehst du gleich).',
      why: ['Vorher: Die in die p-Zone injizierten Elektronen fallen früher oder später in Löcher und werden alle zu einem gewöhnlichen Diodenstrom.', 'Bevor die Elektronen in Löcher fallen, fängt sie der zweite Übergang ab und leitet sie zum anderen Anschluss (Kollektor).', 'Alltag: Kleinleistungs-Verstärkertransistoren in Radios und Hörgeräten | Industrie: Ausgangsstufen von Näherungsschaltern und optoelektronischen Sensoren'],
      note: 'Der „kleine Hügel“ auf der Tafel zeigt nur die Energie der Elektronen (Unterkante des Leitungsbands); die Energie für Löcher ist nicht eingezeichnet. Auch beide Übergänge sind gleich groß gezeichnet, obwohl der Basis-Kollektor-Übergang in Wahrheit viel größer ist.',
      labels: ['E', 'B', 'C', 'jE', 'jC', 'bAxE', 'bump', 'cliff'], cam: cams.all,
      enter() { setup({ hasC: false, xJC: THICK, UBE: 0, UCE: 0, warm: 2, view: { cReveal: 0, circuit: false } }); this.done = false; },
      tick(t) {
        V.cReveal = seg(t, 0.8, 3.2);
        if (t > 3.3 && !this.done) { this.done = true; sim.hasC = true; sim.fit(); sim.events.length = 0; Engine.audio.pop(); }
      }
    });
    S.push({
      sec: 'A Von der Diode aus', title: 'Zwei Batterien: die kleine Stufe wird flacher, die Klippe tiefer',
      q: 'Kommen die Elektronen über den Hügel, wenn der Emitter-Basis-Übergang in Durchlass- und der Basis-Kollektor-Übergang in Sperrrichtung liegt?',
      body: 'Schließe zwei Batterien an, beide mit dem Emitter als <b>gemeinsamem Bezugspunkt</b> (die dunkelblaue Leitung vorn). Das nennt man <b>Emitterschaltung</b>:<br>• Die linke Batterie stellt <b>U_BE</b> (Basis-Emitter-Spannung) ≈ 0.65 V ein: Der Emitter-Basis-Übergang liegt in Durchlassrichtung, die Stufe links wird <b>flach gedrückt</b>;<br>• Die rechte Batterie stellt <b>U_CE</b> (Kollektor-Emitter-Spannung) = 5 V ein: Der Basis-Kollektor-Übergang liegt in Sperrrichtung, der Hang rechts wird <b>zur Klippe gezogen</b>.<br>Die Elektronen überwinden die kleine Stufe und gelangen in die Basiszone … doch diese Basiszone ist <b>sehr dick</b>: Die meisten Elektronen <b>fallen ins Loch</b>, bevor sie den Rand der Klippe erreichen; nur wenige stürzen hinunter. Schau auf die drei Strommesser: <b>I_C ist sogar kleiner als I_B</b>.',
      one: 'Die Basiszone ist zu dick: Die meisten Elektronen fallen unterwegs ins Loch, beim Kollektor kommt kaum etwas an.', next: 'Was wäre, wenn du die Basiszone sehr dünn machst?',
      hard: 'Bei einer dicken Basiszone (W_B ≫ L_n) ist dieser „Transistor“ einfach eine Rücken-an-Rücken-Anordnung zweier Dioden: α = I_C/I_E ≈ e^{−W_B/L_n} ist sehr klein, eine Verstärkung findet nicht statt (es ist genau die exponentiell abfallende Kurve von vorhin: Wie viel ist bei W_B übrig?).',
      mis: 'Mit zwei Batterien verstärkt der Bipolartransistor doch – nein: Bei zu dicker Basiszone ist er nur eine Rücken-an-Rücken-Schaltung zweier Dioden. I_C ist sogar kleiner als I_B, verstärkt wird nichts.',
      why: ['Vorher: Mit dem Sandwich allein, aber ohne Spannung, kommen die Elektronen nicht über die linke Stufe.', 'Die linke Batterie setzt die Elektronen in Bewegung (Emitter-Basis-Übergang in Durchlassrichtung), die rechte gräbt die Klippe und fängt sie auf (Basis-Kollektor-Übergang in Sperrrichtung).', 'Alltag: In Radios und in der ersten Stufe von Mikrofonverstärkern wird zuerst die Vorspannung eingestellt | Industrie: Auch die Vorverstärkerstufe eines Sensor-Messumformers braucht zuerst ihre Vorspannung'],
      note: 'Die beiden Batterien sind direkt an den Übergängen gezeichnet, ohne Widerstände; die „dicke Basiszone“ dient nur dem Vergleich – echte Bipolartransistoren werden so nicht gebaut.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ xJC: THICK, UBE: 0, UCE: 0, warm: 2, view: { counters: true, eRoute: true } }); },
      tick(t) { sim.UBE = 0.65 * seg(t, 0.8, 3); sim.UCE = 0.65 * seg(t, 0.8, 3) + 4.35 * seg(t, 3, 5); if (t > 5 && !W.autoHero) { W.cnt0 = Object.assign({}, sim.stats); W.autoHero = W.autoLaunch = true; W.pickHero(); } }
    });

    /* ================= B 薄基区 ================= */
    S.push({
      sec: 'B Dünne Basiszone', title: 'Dünne Basiszone: Die Elektronen schaffen es nicht bis ins Loch',
      q: 'Was wäre, wenn du die Basiszone sehr dünn machst?',
      body: 'Drück die Basiszone ganz <b>dünn</b> (bei echten Bauelementen weniger als 1 Mikrometer). Nach der kleinen Stufe sind die Elektronen <b>am Rand der Klippe, bevor sie überhaupt auf ein Loch treffen, und stürzen kopfüber in die Kollektorzone</b> (es macht „Wusch“). Einmal über die Klippe, können sie nicht mehr heraufklettern; sie fließen durch die Kollektorleitung ab. Jetzt schau auf die Strommesser: <b>I_C ist auf einmal fast so groß wie I_E</b>, von I_B bleibt nur ein winziger Rest.',
      one: 'Dünne Basiszone: Fast alle Elektronen stürzen die Klippe hinunter und werden von der Kollektorzone aufgefangen.', next: 'Und was ist dann der winzige Rest I_B?',
      hard: 'α = I_C/I_E ≈ 1 − W_B²/(2L_n²); je dünner die Basiszone, desto näher kommt α an 1. Woher kommt das? Die Elektronen durchqueren die Basiszone auf einem Zufallsweg. Die Zeit für diesen Weg über die Breite W_B wächst mit W_B², also wächst auch der Anteil, der unterwegs in ein Loch fällt, mit W_B².',
      mis: 'Der Basis-Kollektor-Übergang liegt in Sperrrichtung, also dürfte kein Strom fließen – doch die Sperrrichtung hält nur Elektronen auf, die von N nach P hinaufsteigen wollen. Die Elektronen aus der Basiszone fallen nach unten; je tiefer die Klippe, desto bereitwilliger fallen sie.',
      why: ['Vorher: Die Basiszone war zu dick, die meisten Elektronen fielen unterwegs ins Loch, und beim Kollektor kam kaum etwas an.', 'Die Elektronen erreichen die Klippe, bevor sie ins Loch fallen; der größte Teil wird vom Kollektor aufgefangen.', 'Alltag: Verstärkertransistoren in Hörgeräten und Radios | Industrie: Die Stromausgangsstufe von 4–20-mA-Messumformern'],
      note: 'Das „dünn“ im Bild ist nur relativ: Eine echte Basiszone ist weniger als 1 Mikrometer dick und damit noch viel dünner als dargestellt. Das „Wusch“ zeigt nur an, dass ein Elektron über die Klippe gestürzt ist.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ xJC: THICK, UBE: 0.65, UCE: 5, warm: 3, view: { eRoute: true } }); this.done = false; },
      tick(t) {
        if (t > 1 && t < 5) { sim.xJC = THICK + (THIN - THICK) * seg(t, 1, 5); sim.fit(); }
        if (t >= 5 && !this.done) { this.done = true; sim.xJC = THIN; sim.fit(); W.cnt0 = Object.assign({}, sim.stats); V.counters = true; W.autoHero = W.autoLaunch = true; W.pickHero(); }
      }
    });
    S.push({
      sec: 'B Dünne Basiszone', title: 'Die wenigen, die ins Loch fallen = Basisstrom; daher kommt β',
      q: 'Und was ist dann der winzige Rest I_B?',
      body: 'Einige wenige Elektronen <b>fallen auf ihrem Weg durch die dünne Basiszone in ein Loch</b>. Für jedes davon fehlt der Basiszone ein Loch; die Basisbatterie muss ein Elektron aus der Basiszone abziehen und ein Loch nachliefern – <b>das ist der Basisstrom I_B</b>.<br>Damit gilt zwischen den drei Messgeräten eine eiserne Regel: <b>I_E = I_B + I_C</b> (Jedes ankommende Elektron fällt entweder ins Loch oder über die Klippe).<br>Das Verhältnis von „über die Klippe“ zu „ins Loch“ hängt davon ab, wie dünn die Basiszone ist. Es ist eine ziemlich feste Zahl und heißt <b>Stromverstärkung β = I_C / I_B</b>. Warum ist sie fest? Jedes Elektron hat beim Durchqueren der Basiszone dieselbe Chance, in ein Loch zu fallen. Starten mehr Elektronen, wachsen die Zahlen derer, die über die Klippe stürzen, und derer, die ins Loch fallen, im selben Verhältnis.',
      why: ['Vorher blieb ein kleiner Rest I_B; jetzt müssen wir klären, wie die drei Ströme zusammenhängen.', 'Kennst du β, kannst du aus I_B auf I_C schließen – und umgekehrt.', 'Alltag: Treibt ein Mikrocontroller im ferngesteuerten Auto über den Transistor einen Motor an, wählt man den Basiswiderstand nach I_C ÷ β | Industrie: Auch wenn ein Transistorausgang einer SPS eine Magnetventilspule schaltet, wird der Basiswiderstand nach β gewählt'],
      one: 'I_E = I_B + I_C; β = I_C / I_B wird durch den Aufbau der Basiszone bestimmt.', next: 'Und wer steuert nun, wie viele Elektronen starten?',
      hard: 'Die Emitterzone ist stark dotiert (hoher Injektionswirkungsgrad), die Basiszone dünn und schwach dotiert (wenig Rekombination), der Basis-Kollektor-Übergang großflächig (damit alles aufgefangen wird) – diese drei Punkte sind die konstruktiven Anforderungen an den Bipolartransistor. Deshalb darf man E und C nicht vertauschen: Dann wäre β viel kleiner.',
      mis: 'β sei der Verstärkungsfaktor, mit dem der Basisstrom den Kollektorstrom „erzeugt“ – doch I_B erzeugt kein I_C: Beide entstehen aus denselben Elektronen, die in der Emitterzone starten; nur ihr Weg ist verschieden.',
      note: 'Dieser Demonstrationstransistor hat β ≈ 15 (damit das Fallen in die Löcher sichtbar bleibt); bei echten Kleinleistungstransistoren liegt β meist bei 100–300. 3-fache Wiedergabegeschwindigkeit.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.65, UCE: 5, warm: 3, speed: 3, hero: true, view: { eRoute: true } }); },
      tick() {
        const c = counts(), R = sim.real();
        W.info = `Zähl mit: gestartet <b>${c.IE}</b> = über die Klippe <b>${c.IC}</b> + ins Loch <b>${c.rec}</b>${c.rec ? `, Verhältnis ≈ <b>${(c.IC / c.rec).toFixed(1)}</b>` : ''}<br>Echte Messwerte: I_E ${fI(R.IE)} = I_C ${fI(R.IC)} + I_B ${fI(R.IB)}, β = <b>${(R.IC / R.IB).toFixed(0)}</b>`;
      }
    });

    /* ================= C 谁控制谁 ================= */
    S.push({
      sec: 'C Was steuert was?', title: 'U_BE steuert die kleine Stufe: exponentielle Steuerung',
      q: 'Und wer steuert nun, wie viele Elektronen starten?',
      body: 'Die Zahl der startenden Elektronen hängt nur davon ab, <b>wie hoch die kleine Stufe ist</b>, und deren Höhe bestimmt <b>U_BE</b>. Wie im letzten Kapitel gilt: Wird die Stufe etwas niedriger, <b>vervielfacht sich</b> die Zahl der Elektronen, die darüberkommen (je 60 mV um den Faktor zehn) – denn Elektronen mit höherer Energie sind seltener, und sinkt die Stufe, wächst der Anteil, der bis zur Stufe hinaufreicht, entsprechend an. I_B und I_C werden aus denselben Elektronen im festen Verhältnis gebildet, deshalb ändern sie sich <b>gemeinsam</b> exponentiell und <b>ihr Verhältnis β bleibt fast konstant</b>. Gleich wird U_BE Stufe für Stufe erhöht – schau auf die Tabelle.',
      one: 'U_BE bestimmt, wie viele starten; β bestimmt, wie sie sich aufteilen.', next: 'Und U_CE? Was passiert, wenn die Klippe tiefer wird?',
      hard: 'i_C ≈ I_S·e^{u_BE/U_T}, i_B = i_C/β. Die Eingangskennlinie i_B–u_BE ist also eine Diodenkennlinie.',
      mis: 'Der Bipolartransistor werde vom Basisstrom gesteuert, I_B sei also die Ursache – physikalisch bestimmt jedoch U_BE beide Ströme zugleich. In der Schaltungsanalyse nimmt man I_B gern als Eingang, weil beide proportional sind und sich so bequem rechnen lässt.',
      note: 'Im Bild ist die Temperatur erhöht; deshalb wächst die Zahl der startenden Elektronen dort nicht so steil wie bei einem echten Bauelement. Die drei rechten Tabellenspalten zeigen die Werte eines echten Bauelements.',
      why: ['Vorher: β regelte nur die Aufteilung; es fehlte noch etwas, das bestimmt, wie viele Elektronen insgesamt starten.', 'Ändert sich U_BE ein wenig, vervielfacht sich der Strom – das ist der „Griff“, mit dem man den Bipolartransistor steuert.', 'Alltag: Im Mikrofonverstärker wird das Signal auf U_BE aufgesetzt und verstärkt; als Faustwert nimmt man bei Siliziumtransistoren U_BE ≈ 0.7 V | Industrie: Auch in der Vorverstärkerstufe eines Sensor-Messumformers liegt das Signal auf U_BE'],
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.55, UCE: 5, warm: 3, speed: 2, hero: true }); this.st = [0.55, 0.6, 0.65, 0.7]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(3, Math.floor(t / 12)); const cnt = () => sim.stats.IE;
        if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE, c0: cnt(), t0: t }; }
        const r = this.rows[k]; r.rate = Math.max(0, (cnt() - r.c0) / Math.max(1, t - r.t0)); r.R = sim.real();
        W.info = '<table class="stair"><tr><th>U_BE</th><th>Bild: Start pro Sekunde</th><th>Echt I_B</th><th>Echt I_C</th><th>β</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(2)} V</td><td>${x.rate.toFixed(1)}</td><td>${fI(x.R.IB)}</td><td>${fI(x.R.IC)}</td><td>${(x.R.IC / x.R.IB).toFixed(0)}</td></tr>`).join('') + '</table>';
      }
    });
    S.push({
      sec: 'C Was steuert was?', title: 'U_CE erhöhen, I_C bleibt fast gleich: Konstantstrom', g: { q: 'I_B bleibt konstant; U_CE wird von 2 V auf 6 V erhöht (dreifach). Was passiert mit I_C?', o: ['Bleibt nahezu unverändert', 'Wird ebenfalls etwa dreimal so groß: mehr Spannung, mehr Strom', 'Wird kleiner: Der Transistor „verbraucht“ die ganze Spannung'], a: 0, why: 'Ob Elektronen starten, entscheidet U_BE (die kleine Stufe); U_CE gräbt nur die Klippe tiefer, die Zahl der Hinunterfallenden bleibt gleich. Deshalb ändert sich I_C kaum mit U_CE: Der Kollektor verhält sich wie eine Konstantstromquelle – ganz anders als ein Widerstand, bei dem „mehr Spannung, mehr Strom“ gilt.' },
      q: 'Und U_CE? Was passiert, wenn die Klippe tiefer wird?',
      body: 'U_BE bleibt fest; erhöhe U_CE langsam von 1 V auf 5 V. Auf der Tafel wird die <b>Klippe immer tiefer</b>, doch die Zahl der hinunterfallenden Elektronen <b>ändert sich kaum</b> – denn ein Elektron, das am Klippenrand ankommt, fällt auf jeden Fall hinunter; eine noch tiefere Klippe lässt nicht mehr Elektronen starten. Wie viele starten, entscheidet die kleine Stufe.<br>In diesem Bereich wirkt der Kollektor also wie eine <b>Konstantstromquelle</b> (unabhängig von der anliegenden Spannung fließt derselbe Strom): I_C wird von U_BE (oder I_B) bestimmt und <b>hängt kaum von U_CE ab</b>. Das heißt <b>Verstärkerbereich</b>.',
      one: 'Im Verstärkerbereich richtet sich I_C nur nach U_BE, nicht nach U_CE.', next: 'Was passiert, wenn U_CE zu klein wird und die Klippe verschwindet?',
      hard: 'Tatsächlich verbreitert ein größeres U_CE die Raumladungszone des Basis-Kollektor-Übergangs und verkleinert damit die wirksame Basisbreite; I_C steigt etwas an. Das heißt Basisweitenmodulation (Early-Effekt): i_C ≈ I_S e^{u_BE/U_T}(1 + u_CE/U_A).',
      mis: 'Je höher die Kollektorspannung, desto stärker würden die Elektronen „angezogen“ – doch jedes Elektron, das an den Klippenrand gelangt, fällt ohnehin hinunter; die zusätzliche Spannung macht die Klippe nur tiefer.',
      why: ['Vorher haben wir nur gesehen, dass U_BE das Starten steuert; offen war, ob die Spannung auf der Kollektorseite eine Rolle spielt.', 'I_C ändert sich nicht mit U_CE, der Kollektor wirkt wie eine Konstantstromquelle: Wie die äußere Schaltung die Spannung aufteilt, ist egal – den Strom bestimmt U_BE.', 'Alltag: Auch die Konstantstrom-Ansteuerung von LEDs nutzt diese Eigenschaft des Transistors | Industrie: In der Stromausgangsstufe von 4–20-mA-Messumformern bleibt der Strom trotz wechselnder Last konstant'],
      note: 'Im Bild bleibt die Zahl der über die Klippe stürzenden Elektronen völlig gleich; bei einem echten Bauelement steigt I_C mit größerem U_CE leicht an (Early-Effekt, siehe „Formel anzeigen“).',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.65, UCE: 1, warm: 3, hero: true }); },
      tick(t) { sim.UCE = 1 + 4 * seg(t, 1, 9); const R = sim.real(); W.info = `U_CE = <b>${sim.UCE.toFixed(2)} V</b> · Echter I_C = <b>${fI(R.IC)}</b> · I_B = ${fI(R.IB)}`; }
    });
    S.push({
      sec: 'C Was steuert was?', title: 'Sättigung: Die Klippe wird flach, Elektronen klettern zurück', g: { q: 'Wenn du U_CE bis auf etwa 0.2 V senkst: Gilt dann noch I_C = β·I_B?', o: ['Nein, I_C ist kleiner als β·I_B und wird von der äußeren Schaltung begrenzt', 'Ja, β ist eine feste Kenngröße des Bipolartransistors', 'I_C wird größer als β·I_B'], a: 0, why: 'Die Klippe ist zu flach, der Basis-Kollektor-Übergang kann die Elektronen nicht mehr fassen: I_C folgt nicht mehr I_B, sondern nur dem, was die äußere Schaltung (Versorgung und Widerstände) zulässt. I_C = β·I_B gilt nur im Verstärkerbereich – jetzt wirkt der Transistor wie ein geschlossener Schalter; das nennt man Sättigung.' },
      q: 'Was passiert, wenn U_CE zu klein wird und die Klippe verschwindet?',
      body: 'Senke U_CE unter 0.2 V. Dann liegt das Potenzial der Kollektorzone bereits <b>unter</b> dem der Basiszone (U_BC > 0), und auch der Basis-Kollektor-Übergang wird <b>in Durchlassrichtung vorgespannt</b>: Die Klippe wird flach, und Elektronen aus der Kollektorzone können <b>umgekehrt in die Basiszone hinaufklettern</b>. Zwei Elektronenströme laufen gegeneinander, I_C folgt nicht mehr I_B, <b>I_C < β·I_B</b>. Das heißt <b>Sättigungsbereich</b>: Der Bipolartransistor wirkt wie ein <b>geschlossener Schalter</b>, zwischen C und E bleiben nur wenige Zehntelvolt.',
      one: 'Sättigung: Beide Übergänge liegen in Durchlassrichtung, I_C gehorcht nicht mehr I_B.', next: 'Und umgekehrt: Was passiert, wenn U_BE zu klein wird?',
      hard: 'Die Sättigungsspannung U_CE(sat) liegt bei Kleinleistungstransistoren bei etwa 0.1–0.3 V. Die Bedingung für die Grenze zur Sättigung lautet u_CE = u_BE (also u_BC = 0).',
      mis: 'Sättigung heißt nicht, dass der Strom „gesättigt“ ist – gemeint ist, dass I_C nicht mehr mit I_B wächst, weil U_CE nicht ausreicht, und nicht, dass der Strom an eine Obergrenze stößt.',
      why: ['Der Konstantstrom von vorhin braucht eine ausreichend tiefe Klippe; ist U_CE zu klein, trägt sie nicht mehr.', 'Bei Sättigung bleiben zwischen C und E nur wenige Zehntelvolt – der Bipolartransistor ist ein „geschlossener Schalter“.', 'Alltag: Schaltet ein Mikrocontroller im ferngesteuerten Auto oder Spielzeug über den Transistor Lampen und Motoren, bedeutet „ein“ Sättigung | Industrie: Treibt ein Transistorausgang einer SPS Relaisspulen oder Leuchtanzeigen an, bedeutet „ein“ ebenfalls Sättigung'],
      note: 'Das Bild zeigt nur die Elektronen, die aus der Kollektorzone zurückklettern; der Strom der Löcher von der Basiszone in die Kollektorzone fehlt. Bei Sättigung sammeln sich außerdem überschüssige Elektronen in der Basiszone an, deshalb dauert das Abschalten aus der Sättigung etwas länger.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.66, UCE: 3, warm: 3, hero: true }); },
      tick(t) { sim.UCE = 3 - 2.92 * seg(t, 1, 7); const R = sim.real(); W.info = `U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_C = <b>${fI(R.IC)}</b> · β·I_B = ${fI(R.IB * sim.beta())} · Verhältnis I_C/I_B = <b>${(R.IC / R.IB).toFixed(1)}</b>`; }
    });
    S.push({
      sec: 'C Was steuert was?', title: 'Sperren: Die kleine Stufe ist zu hoch, niemand startet',
      q: 'Und umgekehrt: Was passiert, wenn U_BE zu klein wird?',
      body: 'Senke U_BE unter 0.3 V. Die kleine Stufe wird fast wieder zu dem hohen Hang von zuvor, <b>kaum ein Elektron kommt noch darüber</b> (der kleine Blaue stürmt hinauf und rutscht wieder zurück). Startet niemand, fällt auch niemand ins Loch oder über die Klippe: <b>I_B ≈ 0, I_C ≈ 0</b>. Der Bipolartransistor wirkt wie ein <b>geöffneter Schalter</b>; das heißt <b>Sperrbereich</b>.',
      one: 'Sperren: Der Emitter-Basis-Übergang ist nicht ausreichend in Durchlassrichtung vorgespannt, alle drei Ströme sind ≈ 0.', next: 'Probier die drei Bereiche selbst aus.',
      hard: 'Im Sperrbereich bleibt am Kollektor nur der Reststrom I_CEO = (1+β)I_CBO; bei Silizium liegt er in der Größenordnung von nA, bei Germanium ist er deutlich größer.',
      mis: 'Sobald U_BE größer als 0 ist, fließt angeblich ein deutlicher Strom – tatsächlich ändert sich der Strom exponentiell mit U_BE: Bei 0.3 V ist er vernachlässigbar klein, bei Silizium wird er erst ab etwa 0.6–0.7 V deutlich.',
      why: ['Ein Schalter muss nicht nur „geschlossen“, sondern auch „offen“ sein können: Was passiert bei zu kleinem U_BE?', 'Im Sperrbereich sind alle drei Ströme ungefähr 0; der Bipolartransistor ist ein „geöffneter Schalter“.', 'Alltag: Spielzeug-Summer und Lampen im ferngesteuerten Auto werden abgeschaltet, sobald der IO-Ausgang Low ausgibt | Industrie: Ist der Transistorausgang einer SPS gesperrt, ist die Magnetventilspule stromlos'],
      note: '„Unter 0.3 V“ ist nur eine grobe Grenze; in Wirklichkeit sinkt der Strom mit U_BE kontinuierlich exponentiell – einen scharf definierten Schaltpunkt gibt es nicht.',
      labels: LB.concat(LC), cam: cams.all,
      enter() { setup({ UBE: 0.65, UCE: 5, warm: 3, hero: true }); },
      tick(t) { sim.UBE = 0.65 - 0.4 * seg(t, 1, 5); const R = sim.real(); W.info = `U_BE = <b>${sim.UBE.toFixed(2)} V</b> · I_B = <b>${fI(R.IB)}</b> · I_C = <b>${fI(R.IC)}</b>`; }
    });
    S.push({
      sec: 'C Was steuert was?', title: 'Selbst ausprobieren: der Schaltplan von Anfang', play: 'C',
      q: 'Probier es selbst aus: Geh zurück zum Schaltplan von Anfang und dreh selbst an den Spannungsquellen.',
      body: 'Die Schaltung ist jetzt genau dieselbe wie am Anfang: <b>V_BB</b> gelangt über einen Schalter und <b>R_B</b> an die Basis, <b>V_CC</b> über die <b>Lampe</b> an den Kollektor, und der Emitter ist der gemeinsame Bezugspunkt. Du drehst an den <b>äußeren Spannungsquellen und Widerständen</b>; U_BE und U_CE am Bipolartransistor „rechnet“ die Schaltung selbst aus – so ist es auch in einer echten Schaltung.<br>Probier es aus: ① Schalter offen → Sperren, Lampe aus; ② V_BB langsam erhöhen → Verstärkerbereich, Lampe wird immer heller; ③ V_BB weiter erhöhen → Lampe wird nicht mehr heller, U_CE fällt auf wenige Zehntelvolt → Sättigung; ④ Basiszone auf dick stellen und beobachten, wie I_C unter I_B fällt und die Lampe kaum noch leuchtet.',
      one: 'Äußere Spannungsquellen und Widerstände bestimmen den Arbeitspunkt; der Bipolartransistor „landet“ von selbst im Verstärker-, Sättigungs- oder Sperrbereich.', next: 'Weiter geht es: Aus diesen Messwerten zeichnen wir Kennlinien.',
      hard: 'Basiskreis: V_BB = I_B·R_B + U_BE; Kollektorkreis: V_CC = I_C·R_C + U_CE (R_C ist die Lampe). Bedingung für Sättigung: β·I_B·R_C > V_CC − U_CE(sat).',
      mis: 'Je größer V_BB, desto heller die Lampe – nein: An der Lampe können höchstens V_CC minus ein paar Zehntelvolt abfallen; sobald der Transistor sättigt, wird der Strom von R_C begrenzt.',
      note: 'Demonstrationstransistor β ≈ 16 (echte Transistoren 100–300); die Lampe wird als fester Widerstand von 2 kΩ gerechnet; die Transistorströme folgen dem Ebers–Moll-Modell.',
      labels: LB.concat(LC, ['rb', 'lampL']), cam: cams.all,
      enter() { setup({ UBE: 0.65, UCE: 4, warm: 2, hero: true, view: { full: true } }); Object.assign(W.circ, { VBB: 2, RB: 22e3, VCC: 6, RC: 2e3, sw: true }); W.solve(); },
      tick() {
        W.solve(); const R = sim.real(), st = R.IC < 1e-6 ? 'Sperren (Lampe aus)' : sim.UBC() > 0 ? 'Sättigung (Lampe am hellsten, mehr V_BB ändert nichts)' : 'Verstärkung (I_C ≈ β·I_B)';
        W.info = `U_BE = <b>${sim.UBE.toFixed(3)} V</b> · U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_B = ${fI(R.IB)} · I_C = ${fI(R.IC)}<br>Zustand: <b>${st}</b>`;
      },
      knobs: [
        { type: 'chips', label: 'Schalter S', opts: [['on', 'geschlossen'], ['off', 'offen']], cur: () => W.circ.sw ? 'on' : 'off', on: v => { W.circ.sw = v === 'on'; } },
        { k: 'VBB', label: 'V_BB', min: 0, max: 5, step: 0.05, get: () => W.circ.VBB, set: v => W.circ.VBB = v, fmt: v => v.toFixed(2) + ' V' },
        { k: 'RB', label: 'R_B', min: 5, max: 200, step: 1, get: () => W.circ.RB / 1e3, set: v => W.circ.RB = v * 1e3, fmt: v => v.toFixed(0) + ' kΩ' },
        { k: 'VCC', label: 'V_CC', min: 0, max: 12, step: 0.1, get: () => W.circ.VCC, set: v => W.circ.VCC = v, fmt: v => v.toFixed(1) + ' V' },
        { type: 'chips', label: 'Basiszone', opts: [['thin', 'dünn'], ['thick', 'dick']], cur: () => sim.xJC < 0 ? 'thin' : 'thick', on: v => { sim.xJC = v === 'thin' ? THIN : THICK; sim.fit(); W.hero = null; } },
        { k: 'Tc', label: 'Temperatur', min: -20, max: 120, step: 1, fmt: v => v + ' °C' },
        { k: 'speed', label: 'Wiedergabegeschwindigkeit', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= D 从电子到曲线 ================= */
    /* 按等间距的 I_B（15/30/45/60 µA）反推 U_BE，曲线才像课本上那样等距 */
    function ubeFor(IB) { let lo = 0.4, hi = 0.72; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (iAt(m, 5).IB < IB) lo = m; else hi = m; } return (lo + hi) / 2; }
    let curveSet = null; const curves = () => curveSet || (curveSet = [15e-6, 30e-6, 45e-6, 60e-6].map(ubeFor));
    function iAt(ube, uce) { const a = sim.UBE, b = sim.UCE; sim.UBE = ube; sim.UCE = uce; const R = sim.real(); sim.UBE = a; sim.UCE = b; return R; }
    S.push({
      sec: 'D Von Elektronen zur Kennlinie', title: 'So entstehen die Ausgangskennlinien',
      q: 'Welche Form ergibt sich, wenn man diese Messwerte aufzeichnet?',
      body: 'Ersetze die Energietafel durch eine <b>Aufzeichnungstafel</b>. Halte U_BE fest (also auch I_B) und fahre U_CE von 0 bis 5 V; zu jedem Zeitpunkt wird I_C notiert, und es entsteht eine Linie. Dann nimmst du ein anderes U_BE und fährst die nächste.<br>Jede Linie beginnt <b>steil ansteigend</b> (Sättigungsbereich, die Klippe ist noch nicht ausgebildet) und wird <b>dann fast waagerecht</b> (Verstärkerbereich, Konstantstrom). Den Abstand zwischen den Linien bestimmt β; ganz unten liegt an der waagerechten Achse der <b>Sperrbereich</b>.',
      one: 'Ausgangskennlinie = für jedes I_B eine Linie, die erst steil ansteigt und dann flach wird.', next: 'Wie kann man mit so flachen Linien ein Signal verstärken?',
      hard: 'Jede Linie steigt leicht an; verlängert man sie, schneiden sie die waagerechte Achse auf der negativen Seite bei −U_A (Early-Spannung, typisch einige zehn bis hundert Volt).',
      mis: 'Der „Sättigungsbereich“ liegt angeblich ganz oben bei den größten Strömen – tatsächlich ist er das kurze steil ansteigende Stück links an jeder Linie (sehr kleines U_CE); die größten Ströme gehören zum Verstärkerbereich.',
      why: ['Vorher lagen die Messwerte der drei Bereiche verstreut umher; jetzt brauchen wir eine Grafik, die alles auf einen Blick zeigt.', 'Aus der Grafik lässt sich I_C für jedes I_B und U_CE direkt ablesen, und man erkennt, in welchem Bereich der Transistor gerade arbeitet.', 'Alltag: In Verstärkerschaltungen von Radios und Hörgeräten wählt man den Arbeitspunkt aus der Grafik | Industrie: Wer die Vorverstärkerstufe eines Sensor-Messumformers entwirft, sieht zuerst im Datenblatt des Transistors die Ausgangskennlinien nach'],
      note: 'Gezeichnet sind vier Linien für gleichmäßig abgestufte I_B (15/30/45/60 µA), deshalb liegen auch sie gleichmäßig auseinander. Echte Kennlinien unterscheiden sich von Exemplar zu Exemplar, und bei einer Temperaturänderung verschiebt sich die ganze Kurvenschar.',
      labels: ['vbb', 'vcc', 'amE', 'amB', 'amC'], cam: cams.chart,
      enter() { setup({ UBE: 0.6, UCE: 0, warm: 2, view: { chartMode: 'curve' } }); W.chart.ymax = iAt(curves()[3], 5).IC * 1.2; this.k = -1; },
      tick(t) {
        V.board = 1 - seg(t, 0.3, 1.8); V.chart = seg(t, 1.2, 2.6);
        if (t < 2.6) return;
        const curveSet = curves(), T = 6, k = Math.min(curveSet.length - 1, Math.floor((t - 2.6) / T)), u = Math.min(1, (t - 2.6 - k * T) / (T - 0.6));
        if (k !== this.k) { this.k = k; sim.UBE = curveSet[k]; W.chart.curves[k] = { label: 'I_B = ' + fI(iAt(curveSet[k], 5).IB), pts: [] }; }
        sim.UCE = 5 * u * u; const R = sim.real(); const cv = W.chart.curves[k]; if (u < 1) cv.pts.push([sim.UCE, R.IC]); W.chart.live = [sim.UCE, R.IC];
        W.info = `U_BE = <b>${sim.UBE.toFixed(2)} V</b> · U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_C = <b>${fI(R.IC)}</b>`;
      }
    });
    S.push({
      sec: 'D Von Elektronen zur Kennlinie', title: 'Verstärkung: Die Basis wackelt ein wenig, der Kollektor heftig',
      q: 'Wie kann man mit so flachen Linien ein Signal verstärken?',
      body: 'Lass U_BE um 0.64 V herum <b>leicht um ±8 mV schwanken</b> (das ist das kleine Signal, das verstärkt werden soll). Die kleine Stufe geht mit: mal höher, mal tiefer, und es starten mal mehr, mal weniger Elektronen. I_B und I_C schwanken gemeinsam, und <b>die Schwankungsamplitude von I_C ist β-mal so groß wie die von I_B</b> (dieselben Elektronen, im festen Verhältnis aufgeteilt – also schwanken sie auch im selben Verhältnis). Im Oszilloskop wird i_B mit β multipliziert dargestellt (durchgezogene Linie) und deckt sich vollständig mit i_C (gestrichelte Linie).<br>Ein in Reihe zum Kollektor geschalteter Widerstand macht aus diesem stark schwankenden Strom eine stark schwankende Spannung – das ist die <b>Emitterschaltung als Verstärker</b>, Thema von Kapitel 4.',
      one: 'Kleine Änderung von u_BE → kleine Änderung von i_B → β-mal so große Änderung von i_C.', next: 'Wiederholung: Wie ist der Bipolartransistor Schritt für Schritt entstanden?',
      hard: 'Für kleine Signale gilt Δi_C = g_m·Δu_BE mit g_m = I_C/U_T; außerdem Δi_C = β·Δi_B, also r_be = β/g_m = βU_T/I_C. Woher kommt das? Die Steigung der Exponentialkurve I_S·e^{u/U_T} ist genau ihr eigener Wert geteilt durch U_T, daher g_m = I_C/U_T.',
      mis: 'Der Bipolartransistor erzeugt die Energie selbst – die Verstärkerenergie kommt aus der Kollektorbatterie V_CC; der Transistor ist nur ein von U_BE gesteuertes „Ventil“.',
      why: ['Echte Signale (Mikrofon, Antenne, Sensor) haben oft nur wenige Millivolt und treiben weder Lautsprecher noch Zeigerinstrumente an.', 'Eine winzige Änderung von u_BE wird zu einer β-mal so großen Änderung des Kollektorstroms.', 'Alltag: Mikrofonvorverstärker und die erste Stufe in Radios und Hörgeräten | Industrie: Die Vorverstärkerstufe von Sensor-Messumformern'],
      note: 'Im Oszilloskop sind nur Ströme dargestellt; für eine Spannungsverstärkung braucht man zusätzlich einen Widerstand in Reihe zum Kollektor (Kapitel 4). ±8 mV sind so klein, dass die Kurve noch sinusförmig bleibt; bei zu großer Auslenkung verzerrt die Exponentialbeziehung die Wellenform (Verzerrung).',
      labels: LB.concat(['vbb', 'vcc', 'amB', 'amC']), cam: cams.chart,
      enter() { setup({ UBE: 0.64, UCE: 5, warm: 3, hero: true, view: { board: 0, chart: 1, chartMode: 'scope' } }); const R = sim.real(); W.chart.betaDraw = R.IC / R.IB; this.ts = 0; },
      tick(t) {
        sim.UBE = 0.64 + 0.008 * Math.sin(2 * Math.PI * t / 4);
        if (t - this.ts > 0.05) { this.ts = t; const R = sim.real(); W.chart.scope.push([t, R.IC, R.IB]); if (W.chart.scope.length > 300) W.chart.scope.shift(); }
        const R = sim.real(); W.info = `u_BE = <b>${(sim.UBE * 1000).toFixed(0)} mV</b> · i_B = ${fI(R.IB)} · i_C = <b>${fI(R.IC)}</b>`;
      }
    });

    /* ================= E 回放 ================= */
    S.push({
      sec: 'E Wiederholung', title: 'Wiederholung: So ist der Bipolartransistor entstanden',
      q: 'Rückblick: Wie ist der Bipolartransistor Schritt für Schritt entstanden?',
      body: '<b>Ein PN-Übergang</b> (bei Vorwärtsspannung werden Elektronen in die p-Zone injiziert und fallen früher oder später ins Loch) → <b>hinten noch ein n-Bereich</b> (zwei Übergänge, auf der Tafel ein kleiner Hügel) → <b>zwei Batterien</b> (die kleine Stufe wird flach gedrückt, die Klippe tiefer) → <b>dünne Basiszone</b> (die Elektronen stürzen über die Klippe, bevor sie ins Loch fallen) → <b>die wenigen ins Loch Gefallenen = I_B</b> (I_E = I_B + I_C, β = I_C/I_B) → <b>U_BE bestimmt, wie viele starten</b> (exponentiell) → <b>die Klippe fängt sie auf</b> (Konstantstrom; zu flach → Sättigung) → <b>als Kennlinien gezeichnet</b> (Ausgangskennlinien).',
      one: 'Jedes neue Bauteil beantwortet eine Frage, die der vorherige Schritt offen ließ.', next: 'Nächstes Kapitel: Feldeffekttransistoren – mit einer Spannung einen Elektronenkanal „herbeiziehen“.',
      labels: ['E', 'B', 'C', 'jE', 'jC', 'bump', 'cliff'], cam: cams.all,
      enter() { setup({ hasC: false, xJC: THICK, UBE: 0, UCE: 0, warm: 2, view: { cReveal: 0, circuit: false } }); this.s = 0; this.cam2 = false; },
      tick(t) {
        V.cReveal = seg(t, 0.5, 2);
        if (t > 2 && this.s === 0) { this.s = 1; sim.hasC = true; sim.fit(); V.circuit = true; }
        if (this.s >= 1 && t < 6) { sim.UBE = 0.65 * seg(t, 2.2, 3.5); sim.UCE = 0.65 * seg(t, 2.2, 3.5) + 4.35 * seg(t, 3.5, 5); }
        if (t > 6 && t < 9) { sim.xJC = THICK + (THIN - THICK) * seg(t, 6, 9); sim.fit(); }
        if (t > 9.2 && this.s === 1) { this.s = 2; W.autoHero = W.autoLaunch = true; W.pickHero(); }
        if (t > 13 && !this.cam2) { this.cam2 = true; ctx.goCam(cams.chart); }
        if (t > 13) { V.board = 1 - seg(t, 13, 14.5); V.chart = seg(t, 14, 15.5); if (this.s === 2) { this.s = 3; W.chart.ymax = iAt(curves()[3], 5).IC * 1.2; W.chart.curves = curves().map(u => ({ label: 'I_B = ' + fI(iAt(u, 5).IB), pts: Array.from({ length: 80 }, (_, i) => { const x = 5 * Math.pow(i / 79, 1.6); return [x, iAt(u, x).IC]; }) })); W.chartDirty = true; } }
      }
    });
    S.setup = setup; S.cams = cams; S.THIN = THIN; S.THICK = THICK; S.iAt = iAt;
    return S;
  };
})();
