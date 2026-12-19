/* 第 1 章 软核：弹珠乐园。每一步都标明对应硬核的哪几步（phys，从 0 数）。
   和硬核用同一个仿真：弹珠就是电子，坑就是空穴，所以两边的逻辑一一对应。 */
(function () {
  window.StoryM1 = function (W, M, ctx, P) {
    const sim = W.sim, V = M.V, setup = P.setup, L = Sim.C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a));
    const cams = {
      table: { target: [-0.8, 0.2, 1.0], r: 23, th: 0, ph: 0.58 },
      low: { target: [-0.8, 0.4, 1.2], r: 23, th: 0, ph: 0.32 },
      wide: { target: [-0.8, 0.0, 2.0], r: 25.5, th: 0, ph: 0.45 },
      cmp: { target: [-1.6, 1.8, -2.2], r: 29, th: 0, ph: 0.42 }
    };
    /* 先按硬核的方式设好仿真（同一个 sim），再设比喻场景 */
    function mset(o, mv) { setup(Object.assign({ warm: 2 }, o)); M.defaults(); Object.assign(V, mv || {}); M.compare = 0; M.resetCounts(); }
    const S = [];
    /* 圆盘先托着自己的弹珠（或守着自己的坑），再一个接一个地送出去 */
    function release(t) { W.dopants.forEach(d => { if (!d.ionized && t > d.t1) { d.ionized = true; d.carrier.hold = false; d.carrier.orbitAt = null; Engine.audio.tick(); } }); }
    const wrap = (i, extra) => Object.assign({}, P[i], { phys: [i] }, extra || {});
    const ML = ['mMarble', 'mPit', 'mShake', 'mHigh', 'mHero'], ML2 = ['mShake', 'mHigh', 'mHero'];

    /* ================= 0 总览（两版共用） ================= */
    S.push(wrap(0, {
      why: ['Viele Geräte sollen Strom nur in eine Richtung fließen lassen, wie durch ein Tor mit Einbahnregelung.', 'In der einen Richtung lässt das Tor den Strom durch, in der anderen sperrt es.', 'Im Alltag: Ladegeräte machen aus dem Wechselstrom der Steckdose Gleichstrom, und ein Verpolschutz schützt die Schaltung, wenn du die Batterie falsch herum einlegst. ｜ In der Industrie: Frequenzumrichter richten den Wechselstrom gleich, bevor sie ihn weiterverarbeiten. Auch 24 V-Netzteile nutzen Gleichrichtung.'],
      note: 'In diesem Schritt siehst du die echte Schaltung ganz ohne Modell.'
    }));
    S.push(wrap(1, {
      note: 'Ein Rückschlagventil hält das Wasser mit einer beweglichen Klappe zurück. In der Diode übernimmt eine „Rampe“ diese Aufgabe ganz ohne bewegliche Teile. Die Rampe siehst du gleich.'
    }));
    S.push({
      sec: '0 Überblick', title: 'Schau hinein: Das Innere sieht aus wie ein Murmeltisch', phys: [2, 3, 4, 5],
      q: 'Wie kann die Diode die Richtungen unterscheiden? Schau hinein.',
      body: 'Zoome an die Diode heran, dann wird das Gehäuse durchsichtig. Stell dir das Innere als <b>Murmeltisch</b> vor:<br>• <b>Blaue Murmeln</b> = freie Elektronen<br>• <b>Kleine Mulden</b> = Löcher (freie Plätze, die Murmeln zurücklassen)<br>• <b>Höhe der Tischfläche</b> = Energie der Murmeln. Bergauf brauchen sie Energie.<br>Links (P) gibt es lauter Mulden, rechts (N) lauter Murmeln. Dazwischen liegt eine Rampe. Gleich fängst du mit einem leeren Tisch an und baust ihn Stück für Stück auf.',
      one: 'Das Innere einer Diode ≈ ein Murmeltisch mit einer Rampe in der Mitte.', next: 'Fang mit einem leeren, ebenen Tisch an. Woher kommen die Murmeln?',
      why: ['Im Inneren der Diode sind Atome und Elektronen, die du nicht sehen kannst. Ihre Bewegung ist schwer vorstellbar.', 'Mit Murmeln und Höhenunterschieden siehst du sofort, was wohin rollt.', 'Im Alltag: So kannst du dir vorstellen, wohin sich Elektronen im Handyladegerät oder in einer LED bewegen. ｜ In der Industrie: Denk auch bei Dioden in Gleichrichterbrücken von Frequenzumrichtern oder in SPS-Netzteilen daran, wie „Elektronen bergab rollen“ oder „eine Rampe überwinden“.'],
      mis: 'Der Murmeltisch ist ein Modell für deine Vorstellung. In der echten Diode stecken Siliziumatome und Elektronen.',
      note: 'Die Höhe der Tischfläche steht für die Energie der Elektronen.',
      labels: [], cam: cams.table,
      enter() { mset({ mode: 'joined' }, {}); W.ov.show({ fwd: true, dive: true, endCam: cams.table, onArrive: () => W.showStepLabels(['mP', 'mN', 'mMarble', 'mPit', 'mSlope']) }); }
    });

    /* ================= 1 弹珠与坑 ================= */
    S.push({
      sec: '1 Murmeln und Mulden', title: 'Der Tisch rüttelt, eine Murmel springt heraus und lässt eine Mulde zurück', phys: [6, 7, 13, 14, 15, 16],
      q: 'Fang mit einem leeren, ebenen Tisch an. Woher kommen die Murmeln?',
      body: 'Reines Silizium ist wie ein <b>gefliester</b> Tisch. Alle Murmeln stecken im Boden, die Tischfläche ist leer.<br>Der Tisch ist aber ständig <b>am Rütteln</b>. Das steht für die <b>Temperatur</b>. Gelegentlich rüttelt er so heftig, dass eine Murmel <b>auf die Tischfläche springt</b> und eine <b>Mulde</b> zurücklässt.<br>Die befreite Murmel rollt kreuz und quer. Trifft sie auf eine Mulde, <b>fällt sie hinein</b>. Murmel und Mulde verschwinden gemeinsam.',
      one: 'Temperatur = Rütteln. Springt eine Murmel heraus, bleibt eine Mulde zurück. Fällt eine Murmel hinein, verschwinden beide.', next: 'Murmeln und Mulden bewegen sich kreuz und quer. Wie bringst du sie dazu, sich in eine Richtung zu bewegen?',
      why: ['Auf dem leeren Tisch ist nichts. Damit Strom fließt, brauchst du erst Murmeln, die sich bewegen können.', 'Beim Rütteln springen Murmeln heraus und lassen Mulden zurück. Beide können zum Strom beitragen.', 'Im Alltag: Temperaturmessung mit Thermistoren und Geräte, die im Sommer heiß werden. ｜ In der Industrie: Temperatursensoren in Chips und Kennwerte, die sich bei Hitze im Schaltschrank verschieben (je wärmer, desto mehr Murmeln springen heraus).'],
      hard: 'Die Mindestenergie zum Herausspringen entspricht der Tiefe der Mulde = Bandlücke E_g (bei Silizium etwa 1.12 eV). Tischfläche = Unterkante des Leitungsbands, Muldenboden = Oberkante des Valenzbands.',
      mis: 'Woher kommen die Murmeln? Sie springen paarweise mit den Mulden aus dem Tisch. Für jede befreite Murmel entsteht eine Mulde.',
      note: 'Grenze des Modells: Ein echtes Loch wandert, wenn ein benachbartes Elektron auf den freien Platz springt. Für die Animation rüttelt der Tisch besonders heftig.',
      labels: ML, cam: cams.table,
      enter() { mset({ mode: 'slab', dope: 'i', T: 55, warm: 4 }, { posts: false }); W.pickHero(); }
    });
    S.push({
      sec: '1 Murmeln und Mulden', title: 'Der Wagenheber hebt eine Seite an: Murmeln rollen bergab, Mulden wandern bergauf', phys: [8],
      q: 'Murmeln und Mulden bewegen sich kreuz und quer. Wie bringst du sie dazu, sich in eine Richtung zu bewegen?',
      body: 'Wenn du die Batterie anschließt, ist es, als würdest du mit einem <b>Wagenheber</b> <b>eine Seite des Tisches anheben</b> (die Seite am + Pol der Batterie liegt tiefer, denn die Elektronen bewegen sich zum + Pol).<br>Die Murmeln rollen <b>bergab</b>. Am Ende bringt sie ein <b>Förderband</b> (die äußere Leitung) nach oben zurück.<br>Und die Mulden? Murmeln von weiter unten füllen die Mulden, die dadurch Platz für Platz <b>bergauf</b> wandern. Murmeln und Mulden bewegen sich in entgegengesetzte Richtungen. Beide tragen zum Strom bei.',
      one: 'Batterie = Tisch kippen. Murmeln rollen bergab, Mulden wandern bergauf. Beides trägt zum Strom bei.', next: 'In reinem Silizium gibt es zu wenige Murmeln und Mulden. Wie bekommst du mehr Murmeln auf den Tisch?',
      why: ['Die Murmeln und Mulden bewegen sich mal hierhin, mal dorthin. So entsteht kein Strom.', 'Hebst du eine Seite an, rollen die Murmeln gemeinsam bergab und es fließt Strom.', 'Im Alltag: Schaltest du eine Taschenlampe ein, kippt die Batterie den „Tisch“. ｜ In der Industrie: Das 24 V-Netzteil einer SPS versorgt Sensoren. Auch hier werden die Elektronen in der Leitung auf diese Weise angetrieben.'],
      hard: 'Die Neigung steht für das elektrische Feld E. Kraft auf eine Murmel = −dE_c/dx. Strom = Murmelstrom + Muldenstrom (Driftstrom).',
      mis: 'Schiebt das Förderband die Murmeln auf den Tisch? Die Murmeln rollen von selbst bergab. Das Förderband bringt sie am Ende nur zum Start zurück.',
      note: 'Grenze des Modells: In einer echten Leitung rücken die Elektronen über die ganze Leitung hinweg gemeinsam ein kleines Stück weiter.',
      labels: ML.concat(['mJack', 'mBelt']), cam: cams.wide,
      enter() { mset({ mode: 'slab', dope: 'i', T: 75, Vs: 0, warm: 3, view: { circuit: 'battery', ammeterOn: true } }, { posts: false, jack: true, belt: true }); W.pickHero(); },
      tick(t) { sim.Vs = 1.5 * seg(t, 0.8, 3.5); }
    });

    /* ================= 2 两种台子 ================= */
    S.push({
      sec: '2 Zwei Arten von Tischen', title: 'N-Tisch: Du setzt orangefarbene Scheiben ein, die Murmeln verschenken', phys: [9],
      q: 'In reinem Silizium gibt es zu wenige Murmeln und Mulden. Wie bekommst du mehr Murmeln auf den Tisch?',
      body: 'Setze ein paar <b>bündig eingelassene</b> <b>orangefarbene Scheiben</b> (Phosphoratome) in die Tischfläche ein. Die Murmeln können ungehindert darüberrollen.<br>Auf jeder Scheibe liegt <b>eine überschüssige Murmel</b>, die beim Rütteln wegrollt. Die Scheibe ist wie <b>jemand, der Bonbons verteilt</b>. Auf ihr bleibt ein <b>+</b> zurück.<br>Der Tisch hat jetzt <b>viele Murmeln und wenige Mulden</b>. Der Halbleiter ist <b>n-dotiert</b>. Der Tisch bleibt insgesamt elektrisch neutral: Auf jede weggerollte Murmel kommt eine Scheibe mit +.',
      one: 'N-Tisch = eingesetzte Scheiben geben Murmeln ab: viele Murmeln, wenige Mulden.', next: 'Geht das auch umgekehrt? Kannst du einen Tisch voller Mulden bauen?',
      why: ['Auf einem Tisch aus reinem Silizium gibt es so wenige Murmeln, dass der Strom kaum messbar ist.', 'Die eingesetzten Murmelspender erhöhen die Zahl der Murmeln ungefähr auf das Millionenfache.', 'Im Alltag: Dioden in Handychips und LEDs. ｜ In der Industrie: Dioden in Gleichrichterbrücken von Frequenzumrichtern und Chips in SPS. In all diesen Fällen dotiert man Silizium mit wenigen Fremdatomen und stellt so die Leitfähigkeit ein.'],
      hard: 'Bei einer Donatorkonzentration N_D ≫ n_i gilt für die Elektronenkonzentration n ≈ N_D und für die Löcherkonzentration p = n_i²/N_D.',
      mis: 'Ist n-dotiertes Silizium negativ geladen? Es bleibt neutral, weil es genauso viele abgegebene Murmeln (−) wie zurückbleibende Scheiben mit + gibt.',
      note: 'Grenze des Modells: Die Scheiben sind in der Animation stark überrepräsentiert. In Wirklichkeit kommt auf etwa fünf Millionen Siliziumatome ein Fremdatom.',
      labels: ML.concat(['mPostN']), cam: cams.table,
      enter() { mset({ mode: 'slab', dope: 'n', gen: false, warm: 0, dopOpts: { hold: true, reveal: 1 } }, {}); W.dopants.forEach((d, i) => d.t1 = 2.2 + i * 0.16); },
      tick(t) { release(t); if (t > 4 && !W.hero) W.pickHero(); }
    });
    S.push({
      sec: '2 Zwei Arten von Tischen', title: 'P-Tisch: Du setzt violette Scheiben ein, die eine Mulde mitbringen', phys: [10, 11, 12, 17],
      q: 'Geht das auch umgekehrt? Kannst du einen Tisch voller Mulden bauen?',
      body: 'Nimm diesmal <b>violette Scheiben</b> (Boratome) und setze sie wieder bündig in die Tischfläche ein.<br>Neben jeder violetten Scheibe <b>fehlt von Anfang an ein Stück</b>. Dort ist eine <b>Mulde</b>. Rollt eine Murmel hinein, wandert die Mulde woandershin. Die Scheibe hat nun eine Murmel mehr und trägt ein <b>−</b>.<br>Dieser Tisch hat <b>viele Mulden und wenige Murmeln</b>. Der Halbleiter ist <b>p-dotiert</b>. Die häufigeren Ladungsträger heißen <b>Majoritätsladungsträger</b>, die selteneren <b>Minoritätsladungsträger</b>. Auf dem N-Tisch sind die Murmeln in der Mehrheit, auf dem P-Tisch die Mulden.',
      one: 'P-Tisch = eingesetzte Scheiben bringen Mulden mit: viele Mulden, wenige Murmeln.', next: 'Was passiert, wenn du einen P-Tisch mit einem N-Tisch verbindest?',
      why: ['Der N-Tisch aus dem letzten Schritt hat vor allem Murmeln. Damit es einen Unterschied zwischen den Richtungen gibt, brauchst du auch einen Tisch mit vielen Mulden.', 'Aus Scheiben, die eine Mulde mitbringen, baust du den P-Tisch mit vielen Mulden.', 'Im Alltag: Gleichrichterdioden in Ladegeräten und LEDs. ｜ In der Industrie: Dioden in 24 V-Netzteilen und in Gleichrichterbrücken von Frequenzumrichtern. Sie alle bestehen aus einer P- und einer N-Seite.'],
      note: 'Grenze des Modells: In Wirklichkeit nimmt das Fremdatom ein Elektron aus seiner Nachbarschaft auf. Das Loch entsteht dort, wo das Elektron fehlt.',
      hard: 'Bei einer Akzeptorkonzentration N_A ≫ n_i gilt p ≈ N_A und n = n_i²/N_A. Minoritätsladungsträger sind selten, sorgen später aber für den gesamten Sperrstrom.',
      mis: 'Zählt eine leere Mulde überhaupt? Sie kann sich bewegen und wie ein kleines positiv geladenes Teilchen zum Strom beitragen.',
      labels: ML.concat(['mPostP']), cam: cams.table,
      enter() { mset({ mode: 'slab', dope: 'p', gen: false, warm: 0, dopOpts: { hold: true, reveal: 1 } }, {}); W.dopants.forEach((d, i) => d.t1 = 2.2 + i * 0.16); },
      tick(t) { release(t); }
    });

    /* ================= 3 拼在一起 ================= */
    S.push({
      sec: '3 Tische verbinden', title: 'Du verbindest die Tische: Murmeln rollen hinüber und fallen in die Mulden', phys: [18],
      q: 'Was passiert, wenn du einen P-Tisch mit einem N-Tisch verbindest?',
      body: 'Links steht der P-Tisch (viele Mulden), rechts der N-Tisch (viele Murmeln). Zuerst bilden sie zusammen einen <b>ebenen</b> Tisch.<br>Auf der N-Seite sind viele Murmeln unterwegs. Einige rollen zufällig auf die P-Seite. Das heißt <b>Diffusion</b> (wie Tinte, die sich in Wasser verteilt).<br>Auf der P-Seite sind überall Mulden. Die Murmeln <b>fallen schnell hinein</b>, und Murmel und Mulde verschwinden gemeinsam (<b>Rekombination</b>).',
      one: 'Murmeln rollen von der Seite mit vielen Murmeln auf die Seite mit wenigen (Diffusion). Treffen sie auf eine Mulde, fallen sie hinein (Rekombination).', next: 'Nahe am Übergang sind Murmeln und Mulden verschwunden. Was bleibt dort übrig?',
      why: ['Ein einzelner N- oder P-Tisch sieht an beiden Enden gleich aus. Er unterscheidet keine Richtung.', 'Erst wenn du beide zusammenfügst, entsteht am Übergang eine Sperre mit Einbahnwirkung.', 'Im Alltag: PN-Übergänge in LEDs und Solarmodulen. ｜ In der Industrie: Gleichrichterbrücken am Eingang von Frequenzumrichtern und Freilaufdioden an Relaisspulen.'],
      hard: 'Diffusionsstromdichte J = qD·dn/dx. Angetrieben wird sie vom Konzentrationsgefälle.',
      mis: 'Zieht die P-Seite die Murmeln an? Zu diesem Zeitpunkt wirkt noch keine Kraft auf die Murmeln. Einige rollen rein zufällig hinüber.',
      note: 'Die Animation ist stark verlangsamt. Der Vorgang dauert in Wirklichkeit nur einige Pikosekunden.',
      labels: ML2.concat(['mP', 'mN']).filter(x => x !== 'mPit'), cam: cams.table,
      enter() { mset({ mode: 'joined', bend: 0, rep: false, gen: false, warm: 0 }, {}); },
      tick(t) { if (t > 12 && !sim.frozen) { sim.frozen = true; W.info = '<b>Halt kurz inne.</b> Was bleibt nahe am Übergang übrig?'; } }
    });
    S.push({
      sec: '3 Tische verbinden', title: 'Wo nur Scheiben übrig bleiben, wölbt sich der Tisch zu einer Rampe', phys: [19, 20, 21],
      q: 'Nahe am Übergang sind Murmeln und Mulden verschwunden. Was bleibt dort übrig?',
      body: 'Auf beiden Seiten des Übergangs entsteht ein <b>leerer Streifen</b>. Murmeln und Mulden sind verschwunden, übrig bleiben die <b>Scheiben</b>. Die orangefarbenen Scheiben auf der N-Seite tragen ein <b>+</b>, die violetten auf der P-Seite ein <b>−</b>.<br>Diese beiden Reihen geladener Scheiben <b>wölben die Tischfläche zu einer Rampe</b>. <b>Der P-Tisch steigt, der N-Tisch sinkt</b>.<br>Um von der N-Seite auf die P-Seite zu kommen, müssen die Murmeln <b>bergauf rollen</b>. Die meisten schaffen es nicht, und die Diffusion kommt zum Erliegen.',
      one: 'Die Scheiben mit + und − auf beiden Seiten des Übergangs wölben die Tischfläche zu einer Rampe, die die Murmeln aufhält.', next: 'Die Rampe hält die Murmeln auf. Kommt jetzt überhaupt noch eine hinüber?',
      why: ['Nahe am Übergang sind Murmeln und Mulden verschwunden. Nur die geladenen Scheiben bleiben zurück.', 'Die Scheiben wölben die Fläche zu einer Rampe, die die Murmeln aufhält. So entsteht die Einbahnwirkung.', 'Im Alltag: Dioden in Handyladegeräten leiten bei etwa 0.7 V merklich. ｜ In der Industrie: Auch in 24 V-Netzteilen und in Gleichrichterbrücken von Frequenzumrichtern fallen an den Dioden etwa 0.7 V ab. In jedem Fall muss erst die Rampe flacher werden.'],
      hard: 'Die Ladungen in der Verarmungsschicht erzeugen ein inneres Feld. Die Diffusionsspannung beträgt V_bi ≈ 0.7 V. Elektronenenergie = −q × Potenzial. Deshalb liegen die Murmeln auf der N-Seite mit dem höheren Potenzial tiefer.',
      mis: 'Liegt die P-Seite von Anfang an höher? Beide Tischflächen sind vor dem Zusammenbau gleich hoch. Erst wenn du sie verbindest, entsteht die Rampe.',
      note: 'Grenze des Modells: In Wirklichkeit erzeugen die Ladungen ein elektrisches Feld. Die gewölbte Tischfläche stellt die Energie der Elektronen als Höhe dar.',
      labels: ML2.concat(['mP', 'mN', 'mSlope']), cam: cams.low,
      enter() { mset({ mode: 'joined', bend: 0, warm: 2 }, {}); },
      tick(t) { sim.bend = seg(t, 1, 5); }
    });
    S.push({
      sec: '3 Tische verbinden', title: 'Gleichgewicht: Mal rollt eine Murmel hinüber, mal zurück, die Bilanz ist null', phys: [22],
      g: { q: 'Der Tisch rüttelt weiter und der Wagenheber ist außer Betrieb. Was zeigt die Zählstelle am Übergang als Bilanz an?', o: ['Die Bilanz bleibt um 0: In beide Richtungen rollen ungefähr gleich viele Murmeln.', 'Die Zählstelle erfasst keine einzige Murmel, weil alle stillstehen.', 'Die Zahl steigt ständig, weil Murmeln immer weiter vom N-Tisch zum P-Tisch rollen.'], a: 0, why: 'Der Tisch rüttelt weiter. Gelegentlich überwindet eine Murmel mit genug Energie die Rampe. Ab und zu rollt auch eine Murmel vom P-Tisch die Rampe hinunter. In beide Richtungen sind es gleich viele. Deshalb leuchtet die Lampe nicht und das Förderband steht still. Die Murmeln bewegen sich weiter.' },
      q: 'Die Rampe hält die Murmeln auf. Kommt jetzt überhaupt noch eine hinüber?',
      body: 'Der Tisch rüttelt weiter. Ab und zu springt eine Murmel so hoch, dass sie <b>über die Rampe</b> auf die P-Seite kommt. Von dort können die wenigen Murmeln auch zufällig <b>die Rampe hinunterrollen</b>.<br>Schau auf die <b>Zählstelle</b> am Übergang. In beide Richtungen sind es ungefähr gleich viele Murmeln, die <b>Bilanz ist 0</b>. Das Förderband steht still und <b>es fließt kein Strom</b>. Das heißt <b>dynamisches Gleichgewicht</b>.',
      one: 'Die Murmeln rollen ständig hin und her. Weil es in beide Richtungen gleich viele sind, ist der Nettostrom null.', next: 'Was passiert, wenn du die Rampe mit dem Wagenheber flacher machst?',
      why: ['Die Rampe hält die meisten Murmeln auf, während der Tisch weiter rüttelt.', 'So siehst du, warum ohne Batterie kein Strom fließt. Die Beiträge aus beiden Richtungen heben sich auf.', 'Im Alltag: Ohne Strom bleibt die LED dunkel. ｜ In der Industrie: Nach dem Abschalten liefert die Gleichrichterbrücke eines Frequenzumrichters aus sich heraus keine Spannung (Dioden erzeugen keine Versorgungsspannung).'],
      hard: 'Diffusionsstrom = Driftstrom. Beide hängen von e^{−qV_bi/kT} ab und heben sich genau auf.',
      mis: 'Stehen die Murmeln still, wenn kein Strom fließt? Sie bewegen sich weiter. Ihre Beiträge zum Strom heben sich gegenseitig auf.',
      note: 'Die Animation läuft mit 4-facher Geschwindigkeit. Der Tisch rüttelt stärker als in Wirklichkeit, damit du Murmeln über die Rampe kommen siehst. Die Zählstelle erfasst nur Murmeln. Wie die Mulden hin- und herwandern, zeigt die Animation nicht.',
      labels: ML2.concat(['mP', 'mN', 'mSlope', 'mBelt']), cam: cams.low,
      enter() { mset({ mode: 'joined', warm: 3, speed: 4, view: { circuit: 'short' } }, { gate: true, belt: true }); W.pickHero(c => c.x > 2); W.autoHero = true; }
    });

    /* ================= 4 千斤顶 ================= */
    S.push({
      sec: '4 Wagenheber', title: 'Vorwärtsbetrieb: Der Wagenheber senkt die Rampe, und ganze Gruppen von Murmeln rollen hinüber', phys: [23, 24],
      q: 'Was passiert, wenn du die Rampe mit dem Wagenheber flacher machst?',
      body: 'Schließt du die Batterie mit <b>Pluspol an P und Minuspol an N</b> an, ist die Diode im Vorwärtsbetrieb. Stell dir vor, du senkst den P-Tisch mit einem <b>Wagenheber</b> ab. Die Rampe wird flacher.<br>Auf einmal kommen <b>viel mehr Murmeln</b> über die Rampe, und ihre Zahl wächst exponentiell. Mit jeder Erhöhung der Batteriespannung um 60 mV kommen 10 Mal so viele Murmeln hinüber. Nur wenige Murmeln springen besonders hoch. Sobald du die Rampe flacher machst, schaffen es gleich mehrere Male so viele bis an den oberen Rand.<br>Drüben fallen die Murmeln in die Mulden auf der P-Seite. Das Förderband bringt sie wieder zurück. Die Zählstelle zählt weiter und <b>es fließt Strom</b>.',
      one: 'Vorwärtsbetrieb = Rampe absenken. Die Zahl der Murmeln, die hinüberkommen, vervielfacht sich und der Strom steigt.', next: 'Was passiert, wenn du die Batterie umpolst?',
      why: ['Im letzten Schritt haben sich die Beiträge ohne Batterie aufgehoben. Damit Strom fließt, musst du die Rampe flacher machen.', 'Sobald die Rampe flacher ist, rollen ganze Gruppen von Murmeln hinüber und der Strom steigt rasch.', 'Im Alltag: Wenn eine LED leuchtet oder ein Ladegerät dein Handy lädt, arbeiten die leitenden Dioden im Vorwärtsbetrieb. ｜ In der Industrie: Das gilt für die gerade leitenden Dioden in einer Gleichrichterbrücke und für die Freilaufdiode beim Abschalten einer Relaisspule.'],
      note: 'In Wirklichkeit verändert die angelegte Spannung die Energie der Elektronen auf beiden Seiten. In der Animation überwinden viel weniger Murmeln die Rampe als Elektronen in der echten Diode.',
      hard: 'i = I_S(e^{u/U_T} − 1), U_T ≈ 26 mV. Rampenhöhe = q(V_bi − u).',
      mis: 'Schaltet die Diode bei 0.7 V schlagartig ein? Die Rampe wird allmählich flacher und der Strom steigt dabei immer schneller. Bei 0.7 V ist er groß genug, um deutlich aufzufallen.',
      labels: ML2.concat(['mP', 'mN', 'mSlope', 'mJack', 'mBelt']), cam: cams.wide,
      enter() { mset({ mode: 'joined', warm: 3, view: { circuit: 'battery', ammeterOn: true } }, { gate: true, belt: true, jack: true }); W.pickHero(c => c.x > 2); W.autoHero = true; },
      tick(t) { sim.V = 0.62 * seg(t, 1, 5); W.info = `Batterie <b>${sim.V.toFixed(2)} V</b> · Tatsächlicher Diodenstrom <b>${W.fmtI(sim.realI())}</b>`; }
    });
    S.push({
      sec: '4 Wagenheber', title: 'Sperrbetrieb: Der Wagenheber hebt die Rampe an, fast keine Murmel kommt hinüber', phys: [25],
      g: { q: 'Jetzt hebt der Wagenheber die Rampe an. Was zeigt die Zählstelle an, wenn du die Höhe verdoppelst?', o: ['Die Bilanz bleibt fast gleich und ist sehr klein.', 'Es kommt keine einzige Murmel durch, die Bilanz ist genau 0.', 'Die Bilanz steigt proportional zur Höhe der Rampe.'], a: 0, why: 'Die meisten Murmeln schaffen die hohe Rampe nicht. Nur die wenigen Murmeln, die auf dem P-Tisch herausgeschüttelt werden, rollen bergab. Auch eine höhere Rampe bringt keine weiteren hervor. Deshalb bleibt die Bilanz klein und ändert sich durch den Wagenheber kaum.' },
      q: 'Was passiert, wenn du die Batterie umpolst?',
      body: 'Schließt du die Batterie mit <b>Pluspol an N und Minuspol an P</b> an, ist die Diode im Sperrbetrieb. Der Wagenheber hebt den P-Tisch <b>noch weiter an</b>. Die Rampe ist jetzt hoch und steil, und von der N-Seite kommt keine Murmel mehr hinüber.<br>Nur die wenigen Murmeln, die auf der P-Seite hin und wieder herausspringen, rollen die Rampe hinunter. Darum ist der Strom <b>winzig</b>.<br>Auch wenn die Rampe noch höher wird, ändert sich der Strom kaum. Mehr als diese paar Murmeln können gar nicht hinunterrollen.',
      one: 'Sperrbetrieb = Rampe anheben. Nur ganz wenige Murmeln rollen hinunter. Der Strom ist fast null.', next: 'Was passiert, wenn der Tisch stärker rüttelt (wenn also die Temperatur steigt)?',
      why: ['Im letzten Schritt konnte der Strom im Vorwärtsbetrieb durch. Wie funktioniert die andere Seite des Rückschlagventils, also das Sperren bei umgekehrter Polung?', 'Hebst du die Rampe an, kommt fast keine Murmel mehr hinüber und der Strom sinkt fast auf null.', 'Im Alltag: In einem Ladegerät sperrt jede Gleichrichterdiode für die Hälfte der Zeit auf diese Weise. ｜ In der Industrie: Auch die Dioden in Gleichrichterbrücken von Frequenzumrichtern und die Bypassdioden in Anschlussdosen von Solarmodulen sperren so.'],
      hard: 'Der Sperrsättigungsstrom I_S hängt davon ab, wie schnell Minoritätsladungsträger entstehen. Die Sperrspannung beeinflusst ihn kaum.',
      mis: 'Fließt im Sperrbetrieb Strom? Ja, aber nur sehr wenig.',
      note: 'In der Animation ist die Rampe niedriger dargestellt. Außerdem springen die Murmeln auf der P-Seite viel häufiger heraus als in Wirklichkeit.',
      labels: ML2.concat(['mP', 'mN', 'mSlope', 'mJack', 'mBelt']), cam: cams.wide,
      enter() { mset({ mode: 'joined', warm: 3, view: { circuit: 'battery', ammeterOn: true } }, { gate: true, belt: true, jack: true }); },
      tick(t) { sim.V = -2 * seg(t, 1, 4); W.info = `Batterie <b>${sim.V.toFixed(2)} V</b> · Tatsächlicher Diodenstrom <b>${W.fmtI(sim.realI())}</b>`; }
    });
    S.push({
      sec: '4 Wagenheber', title: 'Der Tisch rüttelt stärker: Mehr von den wenigen Murmeln rollen bergab', phys: [26],
      q: 'Was passiert, wenn der Tisch stärker rüttelt (wenn also die Temperatur steigt)?',
      body: 'Die Diode bleibt im Sperrbetrieb. Je stärker der Tisch rüttelt (je höher die Temperatur), desto mehr Murmeln springen auf der P-Seite heraus und rollen die Rampe hinunter.<br><b>Pro Temperaturanstieg um 10 °C verdoppelt sich der Sperrstrom ungefähr</b>. So siehst du, wie empfindlich Halbleiter auf Wärme reagieren und warum es <b>Temperaturdrift</b> gibt.',
      one: 'Höhere Temperatur → mehr von den wenigen Murmeln → größerer Sperrstrom.', next: 'Jetzt bist du dran. Geh zurück zur Schaltung vom Anfang.',
      why: ['Der kleine Strom im Sperrbetrieb entsteht allein durch die wenigen Murmeln, die der Tisch herausrüttelt.', 'Wenn du weißt, wie stark die Temperatur den Strom beeinflusst, kannst du Schaltungen auch für hohe Temperaturen auslegen.', 'Im Alltag: In der Sonne steigen die Leckströme in der Elektronik eines Autos. ｜ In der Industrie: In Schaltschränken und Außengeräten ändern sich die Leckströme bei −40 ~ 85 °C. In Chips dienen Diodenübergänge auch als Temperatursensoren.'],
      hard: 'I_S ∝ T³·e^{−E_g/kT}: Mit zunehmender Muldenhöhe nimmt die Zahl der Murmeln, die genug Energie zum Herausspringen haben, exponentiell ab. Steigt die Temperatur, nimmt ihre Zahl exponentiell zu.',
      mis: 'Auch im Vorwärtsbetrieb spielt die Temperatur eine Rolle. Steigt sie um 1 °C, brauchst du für denselben Strom etwa 2 mV weniger Spannung.',
      note: 'Grenze des Modells: Das Rütteln steht für die thermische Schwingung der Atome. Die Verdopplung ist ein grober Richtwert.',
      labels: ML2.concat(['mP', 'mN', 'mSlope', 'mJack']), cam: cams.wide,
      enter() { mset({ mode: 'joined', V: -2, warm: 3, view: { circuit: 'battery', ammeterOn: true } }, { jack: true, belt: true }); },
      tick(t) { sim.Tc = 27 + 50 * seg(t, 1.5, 7); W.info = `Temperatur <b>${sim.Tc.toFixed(0)} °C</b> · Tatsächlicher Sperrstrom <b>${W.fmtI(sim.realI())}</b>`; }
    });
    S.push({
      sec: '4 Wagenheber', title: 'Spiel selbst: Die Schaltung vom Anfang', play: 'M', phys: [27],
      q: 'Geh zurück zur Schaltung vom Anfang und stell die Batteriespannung selbst ein.',
      body: 'Du siehst dieselbe Schaltung wie am Anfang: <b>Batterie + Diode + Glühlampe</b>. Wenn du die Batteriespannung einstellst (negativ = Sperrbetrieb), hebt oder senkt sich der Wagenheber automatisch. Förderband und Glühlampe reagieren darauf.<br>Probier es aus: ① Erhöhe die Spannung langsam ab 0. Wann fängt die Lampe an zu leuchten? ② Zieh den Regler auf eine negative Spannung. Die Rampe wird höher, die Lampe geht aus. ③ Stell 3 V ein. An der Diode fallen nur etwa 0.7 V ab. Entsprechend weit senkt sich die Rampe. Der Rest der Spannung fällt an der Lampe ab. Drück F, um auf der kleinen blauen Murmel mitzufahren.',
      one: 'Im Vorwärtsbetrieb ist die Rampe niedrig, der Strom groß und die Lampe leuchtet. Im Sperrbetrieb ist die Rampe hoch und der Strom fast null.', next: 'Vergleiche zum Schluss den Murmeltisch mit dem echten Kristall.',
      hard: 'V_S = U_D + I·R，I = I_S(e^{U_D/U_T} − 1)。',
      note: 'Für die Glühlampe rechnet die Simulation mit einem festen Widerstand von 150 Ω. Die Höhe des Wagenhebers folgt der Spannung an der Diode.',
      labels: ML2.concat(['mP', 'mN', 'mSlope', 'mJack', 'mBelt', 'mLamp']), cam: cams.wide,
      enter() { mset({ mode: 'joined', V: 0.6, warm: 3, view: { circuit: 'battery', ammeterOn: true, lamp: true } }, { jack: true, belt: true, lamp: true, gate: true }); W.Vsrc = 2; W.solve(); W.pickHero(c => c.x > 2); W.autoHero = true; },
      tick() { W.solve(); const I = sim.realI(); W.info = `Batterie <b>${W.Vsrc.toFixed(2)} V</b> = Diode <b>${W.Vd.toFixed(3)} V</b> + Glühlampe <b>${Math.abs(I * W.Rlamp) < 5e-4 ? '0.000' : (I * W.Rlamp).toFixed(3)} V</b> · Strom <b>${W.fmtI(I)}</b>`; },
      knobs: [{ k: 'Vsrc', label: 'Batteriespannung', min: -3, max: 3, step: 0.01, get: () => W.Vsrc, set: v => W.Vsrc = v, fmt: v => (v >= 0 ? '+' : '') + v.toFixed(2) + ' V' }, { k: 'Tc', label: 'Rütteln (Temperatur)', min: -20, max: 120, step: 1, fmt: v => v + ' °C' }, { k: 'speed', label: 'Wiedergabegeschwindigkeit', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= 5 对照 ================= */
    S.push({
      sec: '5 Vergleich', title: 'Im Vergleich: Der Murmeltisch und der echte Kristall', phys: [28],
      q: 'Wie entspricht der Murmeltisch der echten Diode?',
      body: 'Schau dir beide zusammen an. <b>Vorn</b> siehst du den echten Kristall aus dem Hard-Core-Modus, <b>hinten</b> den Murmeltisch. In beiden Bildern bewegen sich <b>dieselben</b> Elektronen. Wo das kleine blaue Elektron im Kristall hinwandert, rollt seine Murmel auf dem Tisch mit.<br>Die Zuordnung: <b>Murmel = freies Elektron</b>, <b>Mulde = Loch</b>, <b>Höhe der Tischfläche = Elektronenenergie</b>, <b>Rütteln = Temperatur</b>, <b>Scheibe = Fremdatom</b>, <b>Rampe = Potenzialbarriere am PN-Übergang</b>, <b>Wagenheber = angelegte Spannung</b>, <b>Förderband = Leitung</b>.<br>Wenn du wissen willst, warum das so ist, wechsel oben zu <b>Hard-Core</b>.',
      one: 'Soft-Core und Hard-Core zeigen dasselbe Modell auf zwei Arten.', next: 'Im nächsten Kapitel geht es um den Bipolartransistor und die Murmelbahn.',
      mis: 'Fragst du dich, ob Soft-Core und Hard-Core etwas Verschiedenes zeigen? Achte darauf, wie sich dieselben Elektronen in beiden Darstellungen bewegen.',
      note: 'Grenze des Modells: Der Murmeltisch stellt Energie nur als Höhe dar. So werden die beiden Bänder (Valenzband und Leitungsband) zu „Tischfläche + Mulde“.',
      labels: ['mHero', 'pReg', 'nReg', 'mP', 'mN', 'mSlope', 'hero'], cam: cams.cmp,
      enter() { mset({ mode: 'joined', V: 0.45, warm: 3, view: { circuit: 'none' } }, { shake: false }); W.pickHero(c => c.x > 2); W.autoHero = true; this.k = 0; },
      tick(t, dt) { M.compare = seg(t, 0.5, 3); }
    });
    return S;
  };
})();
