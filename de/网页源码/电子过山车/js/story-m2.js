/* 第 2 章 软核：弹珠滑道。phys = 对应硬核的步骤（从 0 数）。和硬核共用同一个三极管仿真。 */
(function () {
  window.StoryM2 = function (W, M, ctx, P) {
    const sim = W.sim, V = M.V, setup = P.setup, THIN = P.THIN, THICK = P.THICK, L = SimB.C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    const fI = I => W.fmtI(I);
    const cams = {
      slide: { target: [-0.8, -0.9, 1.0], r: 25.5, th: 0, ph: 0.42 },
      low: { target: [-0.8, -0.7, 1.2], r: 24.5, th: 0, ph: 0.26 },
      wide: { target: [-0.8, -1.2, 2.0], r: 27.5, th: 0, ph: 0.4 },
      cmp: { target: [-1.6, 0.8, -2.6], r: 32, th: 0, ph: 0.4 }
    };
    /* 先用硬核的方式设好仿真（同一个 sim），再设比喻场景 */
    function mset(o, mv) { setup(Object.assign({ warm: 2 }, o)); W.V.circuit = false; W.V.board = 0; M.defaults(); Object.assign(V, mv || {}); M.compare = 0; M.resetCounts(); ctx.label('bB', 'Schmale Brücke: Die Brücke hat Löcher (Basiszone B)'); }
    const S = [], wrap = (i, x) => Object.assign({}, P[i], { phys: [i] }, x || {});
    const BL = ['bE', 'bB', 'bC', 'bBump', 'bCliff', 'bJ1', 'bJ2', 'bHero'];

    /* ================= 0 总览 ================= */
    S.push(wrap(0));
    S.push({
      sec: '0 Überblick', title: 'Hinein: Darin liegt eine Murmelbahn', phys: [1],
      q: 'Was passiert in seinem Inneren? Schau mal hinein.',
      body: 'Fahre näher an den Bipolartransistor heran und mach das Gehäuse transparent. Wie im letzten Kapitel stellst du dir sein Inneres als <b>Holzrutsche</b> vor:<br>• Links die <b>Startrampe</b> (Emitterzone E), voll mit <b>Murmeln</b> (Elektronen)<br>• In der Mitte eine <b>schmale Brücke</b> (Basiszone B) mit ein paar <b>Löchern</b> (Elektronenlöcher) auf der Fahrbahn<br>• Rechts eine <b>Klippe</b>, unten davor die <b>Auffangplattform</b> (Kollektorzone C)<br>Die Höhe steht wieder für die Energie der Murmeln. Wir setzen die Bahn nun Stück für Stück zusammen, ausgehend von der Diode aus dem letzten Kapitel.',
      one: 'Im Bipolartransistor ≈ Startrampe → schmale Brücke → Klippe → Auffangplattform.', next: 'Schau zunächst nur auf die linke Hälfte: Sie ist genau wie die Diode aus dem letzten Kapitel.',
      mis: 'Die drei Abschnitte sind ungefähr gleich groß und beliebig vertauschbar – tatsächlich sind sie sehr verschieden: Auf der Startrampe liegen die meisten Murmeln, die schmale Brücke ist extrem kurz, und die Auffangplattform ist am breitesten.',
      note: 'Die Form der Rutsche entspricht genau der Linie auf der Energietafel im Hard-Core-Modus.',
      labels: [], cam: cams.slide,
      enter() { mset({ UBE: 0.65, UCE: 5, warm: 2, hero: true }, { gate: true }); W.ov.show({ dive: true, endCam: cams.slide, onArrive: () => W.showStepLabels(['bE', 'bB', 'bC', 'bBump', 'bCliff']) }); }
    });

    /* ================= 1 从二极管出发 ================= */
    S.push({
      sec: '1 Von der Diode aus', title: 'Die linke Hälfte ist die Diode aus dem letzten Kapitel', phys: [2, 3],
      q: 'Schau zunächst nur auf die linke Hälfte: Sie ist genau wie die Diode aus dem letzten Kapitel.',
      body: 'Links liegt die <b>Startrampe</b> mit vielen Murmeln (N), rechts die <b>P-Plattform</b> mit vielen Löchern, dazwischen ein Hang – das ist die Diode aus dem letzten Kapitel.<br>Mit <b>Wagenheber ①</b> senkst du die P-Plattform ab (in Durchlassrichtung, U_BE angelegt, die Basis-Emitter-Spannung): Der Hang wird zur <b>kleinen Stufe</b>, die Murmeln kullern in Scharen hinüber.<br>Doch die P-Plattform ist voller Löcher, die Murmeln fallen <b>schon nach kurzem Weg hinein</b>. Der Straßenarbeiter füllt rasch ein neues Loch auf: <b>So oft er auffüllt, so viel Strom fließt durch die Basis</b>.',
      one: 'Murmeln, die über die kleine Stufe kommen, fallen auf der P-Plattform früher oder später ins Loch; Auffüllen durch den Straßenarbeiter = Strom.', next: 'Was wäre, wenn sie vorher von irgendwo aufgefangen würden, bevor sie ins Loch fallen?',
      mis: 'Sind die Murmeln erst über die Stufe, ist der Übergang „leitend“ – tatsächlich hängt der Diodenstrom davon ab, wie schnell die Murmeln auf der P-Plattform in Löcher fallen.',
      note: 'Wo der Vergleich hinkt: Das Auffüllen durch den Straßenarbeiter entspricht in Wirklichkeit der Basisleitung, die überschüssige Elektronen abzieht und Löcher wieder auffüllt.',
      labels: ['bE', 'bBump', 'bJ1', 'bWorker', 'bHero', 'bMarble', 'bPit'], cam: cams.slide,
      enter() { mset({ hasC: false, xJC: L, UBE: 0, UCE: 0, warm: 2 }, { gate: true }); ctx.label('bB', 'P-Plattform: viele Löcher (später Basiszone genannt)'); this.go = false; },
      tick(t) { sim.UBE = 0.65 * seg(t, 0.8, 3.5); if (t > 3.5 && !this.go) { this.go = true; M.resetCounts(); W.autoHero = W.autoLaunch = true; W.pickHero(); } }
    });
    S.push({
      sec: '1 Von der Diode aus', title: 'Hinter die P-Plattform kommt eine Klippe', phys: [4],
      q: 'Was wäre, wenn sie vorher von irgendwo aufgefangen würden, bevor sie ins Loch fallen?',
      body: 'Ans Ende der P-Plattform schließt du ein <b>abschüssiges Brett</b> an und daran eine <b>Auffangplattform</b> (noch ein N-Bereich). Die Bahn lautet nun: <b>Startrampe → kleine Stufe → P-Plattform → abwärts → Auffangplattform</b>.<br>Unter der Auffangplattform sitzt außerdem Wagenheber ②: Lässt du ihn ab, wird der Hang steiler und tiefer – eine <b>Klippe</b>.',
      one: 'Bipolartransistor = zwei Dioden Rücken an Rücken: eine Stufe hinauf, eine Klippe hinunter.', next: 'Kommen die Murmeln mit den beiden Wagenhebern bis zur Auffangplattform?',
      why: ['Murmeln, die über die kleine Stufe kommen, fallen auf der P-Plattform früher oder später ins Loch und sind verloren.', 'Bevor sie ins Loch fallen, fängt sie ein abwärts führender Hang auf und leitet sie auf einen anderen Weg.', 'Alltag: Die kleinen schwarzen Käfer mit drei Beinen auf Platinen von ferngesteuerten Autos und Radios | Fabrik: Bipolartransistoren in Transistorausgängen einer SPS und in Ausgangsstufen von Näherungsschaltern – in ihnen steckt genauso „eine Stufe + eine Klippe“'],
      mis: 'Zwei Dioden Rücken an Rücken zu löten ergibt noch keinen Bipolartransistor – nein: Die mittlere P-Plattform muss Teil desselben Kristalls und sehr kurz sein.',
      note: 'Wo der Vergleich hinkt: Der „Hang“ ist in Wirklichkeit das elektrische Feld am zweiten PN-Übergang, kein Holzbrett.',
      labels: BL, cam: cams.slide,
      enter() { mset({ hasC: false, xJC: THICK, UBE: 0, UCE: 0, warm: 2, view: { cReveal: 0 } }, {}); this.done = false; },
      tick(t) { W.V.cReveal = seg(t, 0.8, 3.2); if (t > 3.3 && !this.done) { this.done = true; sim.hasC = true; sim.fit(); sim.events.length = 0; Engine.audio.pop(); } }
    });
    S.push({
      sec: '1 Von der Diode aus', title: 'Zwei Wagenheber: die kleine Stufe wird flach gedrückt, die Klippe tiefer', phys: [5],
      q: 'Kommen die Murmeln mit den beiden Wagenhebern bis zur Auffangplattform?',
      body: 'Wagenheber ① ablassen (U_BE ≈ 0.65 V): Die kleine Stufe wird niedriger, die Murmeln starten in Scharen.<br>Wagenheber ② ablassen (U_CE = 5 V, die Kollektor-Emitter-Spannung): Die Auffangplattform sinkt tief ab, die Klippe wird hoch und steil.<br>Doch diese Brücke ist <b>sehr lang</b> (die Basiszone ist dick): Die meisten Murmeln <b>fallen ins Loch</b>, bevor sie den Klippenrand erreichen; nur wenige stürzen hinunter. Schau auf die Zähltafel: <b>Mehr fallen ins Loch als über die Klippe</b>.',
      one: 'Die Brücke ist zu lang: Die meisten Murmeln fallen unterwegs ins Loch, auf der Auffangplattform kommt kaum etwas an.', next: 'Was wäre, wenn du die Brücke sehr kurz machst?',
      why: ['Selbst wenn die Bahn fertig gebaut ist, kommen die Murmeln nicht über die linke Stufe, solange kein Wagenheber bewegt wird.', 'Wagenheber ① bringt die Murmeln ins Rollen, Wagenheber ② gräbt die Klippe tief genug, um sie aufzufangen.', 'Alltag: Ist der Bipolartransistor im Radio oder Hörgerät eingeschaltet | Fabrik: Ist der Bipolartransistor in der Ausgangsstufe eines Näherungsschalters oder optoelektronischen Sensors unter Spannung, werden zuerst beide „Wagenheber“ in diese Stellung gebracht'],
      mis: 'Sind beide Wagenheber abgelassen, verstärkt der Bipolartransistor doch – nein: Bei zu langer Brücke fallen die meisten Murmeln ins Loch, weniger stürzen über die Klippe, und verstärkt wird nichts.',
      note: 'Wo der Vergleich hinkt: Die „lange Brücke“ dient nur dem Vergleich; bei echten Bipolartransistoren ist die Basiszone immer sehr dünn.',
      labels: BL.concat(['bWorker']), cam: cams.slide,
      enter() { mset({ xJC: THICK, UBE: 0, UCE: 0, warm: 2 }, { gate: true }); this.go = false; },
      tick(t) { sim.UBE = 0.65 * seg(t, 0.8, 3); sim.UCE = 0.65 * seg(t, 0.8, 3) + 4.35 * seg(t, 3, 5); if (t > 5 && !this.go) { this.go = true; M.resetCounts(); W.autoHero = W.autoLaunch = true; W.pickHero(); } }
    });

    /* ================= 2 窄桥 ================= */
    S.push({
      sec: '2 Schmale Brücke', title: 'Kurze Brücke: Die Murmeln stürzen über die Klippe, bevor sie ins Loch fallen', phys: [6],
      q: 'Was wäre, wenn du die Brücke sehr kurz machst?',
      body: 'Mach die Brücke ganz <b>kurz</b> (eine echte Basiszone ist weniger als 1 Mikrometer dick). Die Murmeln überwinden die kleine Stufe und sind <b>am Klippenrand, noch bevor sie auf ein Loch treffen</b>. Sie stürzen kopfüber hinunter, landen auf der Auffangplattform und können nicht mehr heraufklettern.<br>Warum hilft die kurze Brücke? Die Murmeln rollen ungeordnet über die Brücke; je länger sie unterwegs sind, desto eher treffen sie ein Loch. Ist die Brücke kurz, erreichen sie den Rand nach wenigen Rollen.<br>Jetzt zeigt die Zähltafel: <b>Weit mehr stürzen über die Klippe als ins Loch</b>.',
      one: 'Kurze Brücke: Fast alle Murmeln stürzen über die Klippe.', next: 'Und wozu taugt der kleine Teil, der noch ins Loch fällt?',
      why: ['Die Brücke war zu lang: Die meisten Murmeln fielen unterwegs ins Loch, auf der Auffangplattform kam kaum etwas an.', 'Nach dem Kürzen der Brücke erreichen die Murmeln den Klippenrand, bevor sie ins Loch fallen, und werden fast alle von der Auffangplattform aufgefangen.', 'Alltag: Bipolartransistoren in Radios und Hörgeräten | Fabrik: In den Transistoren von SPS-Transistorausgängen ist die „Brücke“ über hundertmal dünner als ein Haar und lässt sich nur mit höchster Präzision fertigen'],
      note: 'Wo der Vergleich hinkt: Echte Elektronen gelangen durch ungeordnete Bewegung (Diffusion) an den Basis-Kollektor-Übergang und werden vom dortigen elektrischen Feld hinübergezogen; die „Klippe“ ist in Wahrheit dieses Feld.',
      mis: 'Die Klippe liegt angeblich „verkehrt herum“, deshalb kämen die Murmeln nicht hinüber – doch die Sperrrichtung hält nur Murmeln auf, die hinaufklettern wollen. Murmeln, die von der Brücke kommen, fallen nach unten; je tiefer die Klippe, desto bereitwilliger fallen sie.',
      labels: BL.concat(['bWorker']), cam: cams.slide,
      enter() { mset({ xJC: THICK, UBE: 0.65, UCE: 5, warm: 3 }, {}); this.done = false; },
      tick(t) {
        if (t > 1 && t < 5) { sim.xJC = THICK + (THIN - THICK) * seg(t, 1, 5); sim.fit(); }
        if (t >= 5 && !this.done) { this.done = true; sim.xJC = THIN; sim.fit(); M.resetCounts(); V.gate = true; W.autoHero = W.autoLaunch = true; W.pickHero(); }
      }
    });
    S.push({
      sec: '2 Schmale Brücke', title: 'Auffüllen durch den Straßenarbeiter = Basisstrom; daher kommt β', phys: [7],
      q: 'Und wozu taugt der kleine Teil, der noch ins Loch fällt?',
      body: 'Einige wenige Murmeln <b>fallen auf der Brücke in ein Loch</b>. Für jede davon füllt der Straßenarbeiter ein neues Loch auf – das ist der <b>Basisstrom I_B</b>.<br>Die gestarteten Murmeln stürzen entweder über die Klippe (I_C) oder fallen ins Loch (I_B); die Gesamtzahl I_E ist die Summe beider.<br>Wie kurz die Brücke ist, bestimmt das Verhältnis „über die Klippe : ins Loch“, und dieses Verhältnis ist die <b>Stromverstärkung β</b>. Jede Murmel hat dieselbe Chance, beim Überqueren ins Loch zu fallen; deshalb ist β ungefähr fest.',
      why: ['Ein kleiner Strom fällt noch ins Loch; nun müssen wir das Verhältnis von Starten, Über-die-Klippe-Stürzen und Ins-Loch-Fallen klären.', 'Kennst du „über die Klippe : ins Loch“, kannst du aus der Zahl der aufgefüllten Löcher ablesen, wie viele über die Klippe gestürzt sind.', 'Alltag: Der auf dem Datenblatt von Transistoren in Radios und Hörgeräten angegebene „Verstärkungsfaktor“ ist genau dieses Verhältnis | Fabrik: Treibt ein Transistorausgang einer SPS eine kleine Relaisspule an, berechnet man mit diesem Verhältnis den nötigen Basisstrom'],
      one: 'β = über die Klippe : ins Loch – bestimmt durch die Länge der Brücke.', next: 'Und wer steuert nun, wie viele Murmeln starten?',
      mis: 'Der Straßenarbeiter „erzeugt“ mit dem Auffüllen den großen Strom – nein: Er erzeugt keine Murmeln; alle starten von der Startrampe. Er ist nur der „Zähler“.',
      note: 'Der Demonstrationstransistor hat β ≈ 15 (damit man das Fallen in die Löcher sieht); bei echten liegt β meist bei 100–300. 3-fache Wiedergabegeschwindigkeit.',
      labels: BL.concat(['bWorker', 'bBelt']), cam: cams.wide,
      enter() { mset({ UBE: 0.65, UCE: 5, warm: 3, speed: 3, hero: true }, { gate: true, belt: true }); W.V.circuit = true; },
      tick() { const d = k => sim.stats[k] - M.cnt0[k], R = sim.real(); W.info = `Zähl mit: gestartet <b>${d('IE')}</b> · über die Klippe <b>${d('IC')}</b> · ins Loch <b>${d('rec')}</b>${d('rec') ? `, Verhältnis ≈ <b>${(d('IC') / d('rec')).toFixed(1)}</b>` : ''}<br>Echte Messwerte: I_E ${fI(R.IE)} = I_C ${fI(R.IC)} + I_B ${fI(R.IB)}, β = <b>${(R.IC / R.IB).toFixed(0)}</b>`; }
    });

    /* ================= 3 谁控制谁 ================= */
    S.push({
      sec: '3 Was steuert was?', title: 'Wagenheber ① steuert, wie viele starten (exponentiell)', phys: [8],
      q: 'Und wer steuert nun, wie viele Murmeln starten?',
      body: 'Wie viele starten, hängt nur davon ab, <b>wie hoch die kleine Stufe ist</b>, also von Wagenheber ① und U_BE. Wie im letzten Kapitel gilt: Wird die Stufe etwas niedriger, <b>vervielfacht</b> sich die Zahl der hinüberrollenden Murmeln.<br>Die über die Klippe stürzenden und die ins Loch fallenden Murmeln sind dieselbe Schar, im festen Verhältnis aufgeteilt; deshalb <b>vervielfachen sie sich gemeinsam</b>, und das Verhältnis β bleibt fast konstant.',
      one: 'Wagenheber ① bestimmt, wie viele starten; die Länge der Brücke bestimmt die Aufteilung.', next: 'Und Wagenheber ②? Was passiert, wenn die Klippe tiefer wird?',
      hard: 'i_C ≈ I_S·e^{u_BE/U_T}, i_B = i_C/β.',
      why: ['β regelt nur die Aufteilung der Murmeln; es fehlt noch etwas, das bestimmt, wie viele insgesamt starten.', 'Bewegt sich Wagenheber ① nur ein wenig, vervielfacht sich die Zahl der startenden Murmeln – das ist der „Griff“, mit dem man den Bipolartransistor steuert.', 'Alltag: Das zu verstärkende Audiosignal im Radio oder Mikrofonverstärker drückt diesen Wagenheber ① ganz leicht | Fabrik: Auch das schwache Signal in der Vorverstärkerstufe eines Sensor-Messumformers drückt ihn nur ganz leicht'],
      mis: 'Angeblich starten die Murmeln erst, weil der Straßenarbeiter mehr Löcher auffüllt (I_B größer wird) – tatsächlich senkt Wagenheber ① die kleine Stufe, und I_B ändert sich nur mit.',
      note: 'Wo der Vergleich hinkt: In Wirklichkeit wird die Zahl der Startenden bei jedem Absenken von Wagenheber ① um 60 mV um den Faktor 10 größer; im Bild ist der Anstieg nicht so steil.',
      labels: BL.concat(['bWorker']), cam: cams.slide,
      enter() { mset({ UBE: 0.55, UCE: 5, warm: 3, speed: 2, hero: true }, { gate: true }); this.k = -1; this.st = [0.55, 0.6, 0.65, 0.7]; this.rows = []; },
      tick(t) {
        const k = Math.min(3, Math.floor(t / 12));
        if (k !== this.k) { this.k = k; sim.UBE = this.st[k]; this.rows[k] = { V: sim.UBE, c0: sim.stats.IE, t0: t }; }
        const r = this.rows[k]; r.rate = Math.max(0, (sim.stats.IE - r.c0) / Math.max(1, t - r.t0)); r.R = sim.real();
        W.info = '<table class="stair"><tr><th>Wagenheber ① U_BE</th><th>Bild: Start pro Sekunde</th><th>Echt I_B</th><th>Echt I_C</th><th>β</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(2)} V</td><td>${x.rate.toFixed(1)}</td><td>${fI(x.R.IB)}</td><td>${fI(x.R.IC)}</td><td>${(x.R.IC / x.R.IB).toFixed(0)}</td></tr>`).join('') + '</table>';
      }
    });
    S.push({
      sec: '3 Was steuert was?', title: 'Wagenheber ② weiter ablassen: Die Zahl der über die Klippe Stürzenden bleibt gleich (Konstantstrom)', g: { q: 'Wagenheber ① bleibt stehen; Wagenheber ② wird weiter abgelassen, die Klippe tiefer. Was passiert mit den Murmeln, die pro Sekunde über die Klippe stürzen?', o: ['Sie bleiben nahezu gleich', 'Es werden mehr: Je tiefer die Klippe, desto mehr fallen hinunter', 'Es werden weniger'], a: 0, why: 'Wie viele Murmeln pro Sekunde starten, hängt nur davon ab, wie tief Wagenheber ① die kleine Stufe drückt. Eine tiefere Klippe lässt sie nur heftiger fallen – die Zahl bleibt gleich. Das ist der „Konstantstrom“.' }, phys: [9],
      q: 'Und Wagenheber ②? Was passiert, wenn die Klippe tiefer wird?',
      body: 'Wagenheber ① bleibt stehen; lässt du Wagenheber ② ab (U_CE steigt von 1 V auf 5 V), wird die Klippe immer tiefer, doch die Zahl der hinunterfallenden Murmeln <b>ändert sich kaum</b>.<br>Eine Murmel, die an den Klippenrand gelangt, fällt auf jeden Fall hinunter; eine noch tiefere Klippe lässt nicht mehr Murmeln starten.<br>In diesem Bereich wirkt der Kollektor also wie eine <b>Konstantstromquelle</b>: I_C hängt nur von Wagenheber ① ab. Das heißt <b>Verstärkerbereich</b>.',
      one: 'Verstärkerbereich: I_C hängt nur von der kleinen Stufe (U_BE) ab, nicht davon, wie tief die Klippe ist (U_CE).', next: 'Was passiert, wenn Wagenheber ② zu hoch angehoben wird und die Klippe verschwindet?',
      why: ['Vorher war nur geklärt, dass Wagenheber ① das Starten steuert; offen war, ob Wagenheber ② eine Rolle spielt.', 'Die Tiefe der Klippe beeinflusst den Durchfluss nicht; wie viele über die Klippe stürzen, bestimmt allein Wagenheber ①.', 'Alltag: Manche LED-Leuchten halten den Strom mit einem Transistor stabil; sinkt die Batteriespannung langsam, ändert sich die Helligkeit kaum | Fabrik: In der Stromausgangsstufe von 4–20-mA-Messumformern bleibt der Strom trotz wechselnder Last konstant'],
      mis: 'Je tiefer Wagenheber ② steht, desto mehr Murmeln würden „hinuntergesaugt“ – doch jede Murmel, die an den Klippenrand gelangt, fällt ohnehin; eine noch tiefere Klippe lässt nicht mehr starten.',
      note: 'Wo der Vergleich hinkt: In Wirklichkeit wird die Brücke bei tieferer Klippe etwas kürzer und I_C steigt leicht an (Early-Effekt).',
      labels: BL, cam: cams.slide,
      enter() { mset({ UBE: 0.65, UCE: 1, warm: 3, hero: true }, { gate: true }); },
      tick(t) { sim.UCE = 1 + 4 * seg(t, 1, 9); const R = sim.real(); W.info = `Wagenheber ② U_CE = <b>${sim.UCE.toFixed(2)} V</b> · Echter I_C = <b>${fI(R.IC)}</b>`; }
    });
    S.push({
      sec: '3 Was steuert was?', title: 'Auffangplattform zu hoch: Die Murmeln rollen zurück (Sättigung)', phys: [10],
      q: 'Was passiert, wenn Wagenheber ② zu hoch angehoben wird und die Klippe verschwindet?',
      body: 'Hebe Wagenheber ② an (U_CE sinkt unter 0.2 V): Die Auffangplattform steigt, bis sie <b>fast so hoch liegt wie die Brücke</b>; aus der Klippe wird ein <b>flacher Hang</b>, und Murmeln von der Auffangplattform können <b>auf die Brücke zurückrollen</b>.<br>Die beiden Murmelströme laufen einander entgegen, der Nettoanteil, der über die Klippe stürzt, sinkt. Das heißt <b>Sättigungsbereich</b>: Der Bipolartransistor wirkt wie ein <b>geschlossener Schalter</b>.',
      one: 'Sättigung: Die Klippe ist weg, die Murmeln rollen hin und zurück, I_C gehorcht nicht mehr I_B.', next: 'Und umgekehrt: Was passiert, wenn Wagenheber ① zu hoch angehoben wird?',
      why: ['Der Konstantstrom braucht eine ausreichend tiefe Klippe; wird Wagenheber ② zu hoch angehoben, ist sie weg.', 'Dann liegt die Auffangplattform fast so hoch wie die Startrampe, und der Bipolartransistor ist wie ein „geschlossener Schalter“.', 'Alltag: Sagt der Chip im ferngesteuerten Auto „ein“, geht der Bipolartransistor in Sättigung und der Motor läuft mit voller Drehzahl | Fabrik: Schaltet ein Transistorausgang einer SPS kleine Relaisspulen oder Alarmleuchten, ist der leitende Zustand die Sättigung'],
      mis: '„Sättigung“ heißt angeblich, dass zu viele Murmeln die Bahn verstopfen – tatsächlich ist die Klippe verschwunden (U_CE zu klein), die Murmeln rollen hin und her, und der Nettoanteil über die Klippe kommt nicht hoch.',
      note: 'Wo der Vergleich hinkt: In echter Sättigung bleiben zwischen C und E noch 0.1–0.3 V.',
      labels: BL, cam: cams.low,
      enter() { mset({ UBE: 0.66, UCE: 3, warm: 3, hero: true }, { gate: true }); },
      tick(t) { sim.UCE = 3 - 2.92 * seg(t, 1, 7); const R = sim.real(); W.info = `U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_C = <b>${fI(R.IC)}</b> · β·I_B = ${fI(R.IB * sim.beta())}`; }
    });
    S.push({
      sec: '3 Was steuert was?', title: 'Kleine Stufe zu hoch: Keine Murmel startet (Sperren)', phys: [11],
      q: 'Und umgekehrt: Was passiert, wenn Wagenheber ① zu hoch angehoben wird?',
      body: 'Hebe Wagenheber ① an (U_BE sinkt unter 0.3 V): Die kleine Stufe wird wieder zum hohen Hang, <b>kaum eine Murmel kommt noch hinüber</b>.<br>Startet niemand, fällt auch niemand ins Loch oder über die Klippe: <b>I_B und I_C sind beide ungefähr 0</b>. Der Bipolartransistor wirkt wie ein <b>geöffneter Schalter</b>; das heißt <b>Sperrbereich</b>.',
      one: 'Sperren: Die kleine Stufe ist zu hoch, alle drei Ströme sind ≈ 0.', next: 'Selbst ausprobieren: Zurück zum Schaltplan von Anfang.',
      why: ['Ein Schalter muss nicht nur „geschlossen“, sondern auch „offen“ sein können: Was passiert, wenn Wagenheber ① zu hoch steht?', 'Startet keine Murmel, fließt nirgends etwas, und der Bipolartransistor ist wie ein „geöffneter Schalter“.', 'Alltag: Sagt der Chip im ferngesteuerten Auto „aus“, sperrt der Bipolartransistor, der Motor bleibt stehen und die Lampen gehen aus | Fabrik: Wird ein Transistorausgang einer SPS gesperrt, ist die kleine Relaisspule stromlos und die Leuchtanzeige erlischt'],
      mis: 'Sobald Wagenheber ① ein wenig abgelassen wird (U_BE größer als 0), sollen die Murmeln in Scharen starten – tatsächlich muss er auf etwa 0.6 V gedrückt werden, damit merklich Murmeln hinüberkommen; bei 0.3 V gibt es fast keine.',
      note: 'Wo der Vergleich hinkt: „Niemand startet“ gilt nicht absolut; ein echter Bipolartransistor hat im Sperrbereich noch einen winzigen Leckstrom.',
      labels: BL, cam: cams.slide,
      enter() { mset({ UBE: 0.65, UCE: 5, warm: 3, hero: true }, { gate: true }); },
      tick(t) { sim.UBE = 0.65 - 0.4 * seg(t, 1, 5); const R = sim.real(); W.info = `U_BE = <b>${sim.UBE.toFixed(2)} V</b> · I_B = <b>${fI(R.IB)}</b> · I_C = <b>${fI(R.IC)}</b>`; }
    });
    S.push({
      sec: '3 Was steuert was?', title: 'Selbst ausprobieren: der Schaltplan von Anfang', play: 'M', phys: [12],
      q: 'Probier es selbst aus: Geh zurück zum Schaltplan von Anfang und dreh selbst an den Spannungsquellen.',
      body: 'Die Schaltung ist wie am Anfang: <b>V_BB</b> gelangt über einen Schalter und R_B an die Basis, <b>V_CC</b> über die <b>Lampe</b> an den Kollektor. Du drehst an den äußeren Spannungsquellen, und die beiden Wagenheber heben und senken sich von selbst.<br>Probier es aus: ① Schalter offen: Niemand startet, Lampe aus. ② V_BB langsam erhöhen: Die kleine Stufe wird niedriger, die Lampe immer heller. ③ V_BB weiter erhöhen: Die Klippe verschwindet, die Lampe wird nicht mehr heller (Sättigung). ④ Brücke auf lang stellen: Weniger stürzen über die Klippe als ins Loch, die Lampe leuchtet kaum.',
      one: 'Äußere Spannungsquellen und Widerstände bestimmen die Stellung der beiden Wagenheber; der Bipolartransistor landet von selbst im Verstärker-, Sättigungs- oder Sperrbereich.', next: 'Was passiert, wenn du Wagenheber ① ganz leicht hin und her bewegst?',
      hard: 'V_BB = I_B·R_B + U_BE; V_CC = I_C·R_C + U_CE.',
      note: 'Demonstrationstransistor β ≈ 16; die Lampe wird als fester Widerstand von 2 kΩ behandelt.',
      labels: BL.concat(['bWorker', 'bBelt', 'bLamp']), cam: cams.wide,
      enter() { mset({ UBE: 0.65, UCE: 4, warm: 2, hero: true, view: { full: true } }, { gate: true, belt: true, lamp: true }); W.V.circuit = true; Object.assign(W.circ, { VBB: 2, RB: 22e3, VCC: 6, RC: 2e3, sw: true }); W.solve(); },
      tick() { W.solve(); const R = sim.real(), st = R.IC < 1e-6 ? 'Sperren (Lampe aus)' : sim.UBC() > 0 ? 'Sättigung (Lampe am hellsten)' : 'Verstärkung'; W.info = `U_BE = <b>${sim.UBE.toFixed(3)} V</b> · U_CE = <b>${sim.UCE.toFixed(2)} V</b> · I_B = ${fI(R.IB)} · I_C = ${fI(R.IC)}<br>Zustand: <b>${st}</b>`; },
      knobs: [
        { type: 'chips', label: 'Schalter S', opts: [['on', 'geschlossen'], ['off', 'offen']], cur: () => W.circ.sw ? 'on' : 'off', on: v => { W.circ.sw = v === 'on'; } },
        { k: 'VBB', label: 'V_BB', min: 0, max: 5, step: 0.05, get: () => W.circ.VBB, set: v => W.circ.VBB = v, fmt: v => v.toFixed(2) + ' V' },
        { k: 'RB', label: 'R_B', min: 5, max: 200, step: 1, get: () => W.circ.RB / 1e3, set: v => W.circ.RB = v * 1e3, fmt: v => v.toFixed(0) + ' kΩ' },
        { k: 'VCC', label: 'V_CC', min: 0, max: 12, step: 0.1, get: () => W.circ.VCC, set: v => W.circ.VCC = v, fmt: v => v.toFixed(1) + ' V' },
        { type: 'chips', label: 'Brücke', opts: [['thin', 'kurz'], ['thick', 'lang']], cur: () => sim.xJC < 0 ? 'thin' : 'thick', on: v => { sim.xJC = v === 'thin' ? THIN : THICK; sim.fit(); W.hero = null; } },
        { k: 'speed', label: 'Wiedergabegeschwindigkeit', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= 4 放大与对照 ================= */
    S.push({
      sec: '4 Verstärkung und Vergleich', title: 'Wagenheber ① leicht bewegen: Die Lampe schwankt stark', phys: [13, 14],
      q: 'Was passiert, wenn du Wagenheber ① ganz leicht hin und her bewegst? Wozu ist das gut?',
      body: 'Lass Wagenheber ① <b>leicht auf und ab wackeln</b> (U_BE schwankt nur um ±8 mV – das ist das kleine Signal, das verstärkt werden soll). Die kleine Stufe ist mal hoch, mal niedrig: mal starten mehr Murmeln, mal weniger, und auch die Zahl derer, die über die Klippe stürzen, schwankt mit. Die Lampe wird sichtbar mal hell, mal dunkel.<br>Die Energie kommt aus <b>der großen Batterie V_CC im Kreis von Wagenheber ②</b>. Der Bipolartransistor ist nur ein <b>Ventil</b>, das Wagenheber ① steuert – so wie du am <b>Wasserhahn</b> nur leicht drehst und damit einen großen Wasserstrom regelst. Das ist <b>Verstärkung</b>.',
      one: 'Kleines Signal bewegt die kleine Stufe → die Zahl der Startenden schwankt → der Kollektorstrom schwankt β-mal so stark.', next: 'Zum Schluss: der Vergleich mit dem echten Kristall.',
      mis: 'Der Bipolartransistor erzeugt die Energie selbst – die Energie kommt aus V_CC; der Transistor ist nur das Ventil.',
      why: ['Das Signal vom Mikrofon oder von der Antenne ist zu schwach: Es bewegt Wagenheber ① nur ganz leicht und treibt keinen Lautsprecher an.', 'Bewegt sich Wagenheber ① ein wenig, schwankt der Murmelstrom über die Klippe stark: Aus kleinem Wackeln wird großes Wackeln.', 'Alltag: Radios, Hörgeräte und Mikrofonverstärker machen leise Töne laut | Fabrik: Die Vorverstärkerstufe eines Sensor-Messumformers verstärkt das schwache Sensorsignal'],
      note: 'Wo der Vergleich hinkt: Wackelt es zu stark, schwankt der Durchfluss nicht mehr proportional mit, und der Klang verzerrt (Verzerrung).',
      labels: BL.concat(['bLamp']), cam: cams.wide,
      enter() { mset({ UBE: 0.64, UCE: 5, warm: 3, hero: true }, { gate: true, lamp: true }); Object.assign(W.circ, { RC: 2e3 }); },
      tick(t) { sim.UBE = 0.64 + 0.008 * Math.sin(2 * Math.PI * t / 4); const R = sim.real(); W.info = `u_BE = <b>${(sim.UBE * 1000).toFixed(0)} mV</b> · i_B = ${fI(R.IB)} · i_C = <b>${fI(R.IC)}</b>`; }
    });
    S.push({
      sec: '4 Verstärkung und Vergleich', title: 'Vergleich: Hinter der Rutsche steckt der echte Kristall', phys: [15],
      q: 'Wie genau entspricht die Murmelbahn dem echten Bipolartransistor?',
      body: '<b>Vorn</b> siehst du den echten Kristall aus dem Hard-Core-Modus, <b>hinten</b> die Murmelbahn; in beiden läuft <b>dieselbe Schar</b> Elektronen, und gestrichelte Linien verbinden denselben kleinen Blauen.<br>Die Zuordnung: <b>Murmel = Elektron</b>, <b>Loch in der Brücke = Loch (Defektelektron)</b>, <b>Startrampe = Emitterzone</b>, <b>schmale Brücke = Basiszone</b>, <b>kleine Stufe = Emitter-Basis-Übergang</b>, <b>Klippe = Basis-Kollektor-Übergang</b>, <b>Wagenheber ① = U_BE</b>, <b>Wagenheber ② = U_CE</b>, <b>Auffüllen durch den Straßenarbeiter = I_B</b>, <b>über die Klippe : ins Loch = β</b>.<br>Willst du das „Warum“ sehen, wechsle oben in der Leiste zum <b>Hard-Core-Modus</b>.',
      one: 'Soft-Core und Hard-Core sind zwei Darstellungen desselben Modells.', next: 'Nächstes Kapitel: Feldeffekttransistoren.',
      mis: 'Murmelbahn und echter Kristall seien zwei verschiedene Erklärungen mit womöglich anderen Ergebnissen – tatsächlich laufen in beiden dieselben Elektronen in derselben Simulation, nur die Darstellung ist anders.',
      note: 'Wo der Vergleich hinkt: Die Rutsche zeigt die Löcher als unbeweglich; echte Löcher bewegen sich ebenfalls.',
      labels: ['bHero', 'E', 'B', 'C', 'hero', 'bB', 'bBump', 'bCliff'], cam: cams.cmp,
      enter() { mset({ UBE: 0.65, UCE: 5, warm: 3, hero: true }, { gate: false, worker: false }); },
      tick(t) { M.compare = seg(t, 0.5, 3); }
    });
    return S;
  };
})();
