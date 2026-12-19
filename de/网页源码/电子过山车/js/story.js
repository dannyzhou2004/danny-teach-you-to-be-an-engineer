/* 第 1 章剧本：PN 结怎样一步步长出来。每步：上一步的问题 → 新零件 → 一句话 → 下一个问题 */
(function () {
  window.Story = function (W, ctx) {
    const sim = W.sim, V = W.V, C = Sim.C, L = C.L;
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
    const seg = (t, a, b) => ease((t - a) / (b - a));
    const cams = {
      atom: { target: [0, 0, -0.36], r: 5.2, th: 0, ph: 1.0 },
      pair: { target: [0.3, 0, -0.36], r: 5.8, th: 0, ph: 1.0 },
      crys: { target: [0.6, 0, 0.6], r: 19.5, th: 0, ph: 0.8 },
      crysC: { target: [0.6, 0.4, 1.6], r: 22, th: 0, ph: 0.68 },
      both: { target: [0.8, 3.0, -0.8], r: 26, th: 0, ph: 0.38 },
      bothC: { target: [0.8, 2.8, 0.2], r: 28, th: 0, ph: 0.4 },
      junc: { target: [0, 1.0, 0.3], r: 15, th: 0, ph: 0.72 }
    };
    function setup(o) {
      W.defaults(); Object.assign(V, o.view || {});
      sim.mode = o.mode || 'slab'; sim.dope = o.dope || 'i'; sim.Vs = o.Vs || 0; sim.V = o.V || 0; sim.Tc = o.T == null ? 27 : o.T;
      sim.bend = o.bend == null ? 1 : o.bend; sim.genOn = o.gen !== false; sim.recOn = o.rec !== false; sim.replenish = o.rep !== false; sim.frozen = false;
      sim.reset(); W.hero = null; W.heroHole = null; W.seatReveal = null; W.wireDots.forEach(d => d.m.visible = false); W.wireDots = []; W.netAcc = 0; W.slides = [];
      if (o.dopants !== false && sim.mode !== 'slab' || (sim.mode === 'slab' && sim.dope !== 'i')) W.assignDopants(o.dopOpts);
      else W.dopants = [];
      if (o.warm) { const f = sim.frozen; for (let i = 0; i < o.warm * 30; i++) sim.step(1 / 30); sim.frozen = f; }
      sim.events.length = 0; for (const k in sim.rate) sim.rate[k] = 0;
      W.counters = { d: sim.stats.eDiff + sim.stats.hDiff, r: sim.stats.eDrift + sim.stats.hDrift };
      W.info = ''; W.timeScale = o.speed || 1;
    }
    const pairAt = (x, z, heroE, heroH) => {
      const e = sim.add('e', x, z, 'gen'), h = sim.add('h', x, z, 'gen'); e.born = h.born = true; e.noRec = h.noRec = true;
      sim.emit({ type: 'gen', x, z }); if (heroE) W.hero = e; if (heroH) { W.heroHole = h; h.hold = true; } return { e, h };
    };
    const S = [];

    /* ================= 0 总览：先看二极管在电路里干什么，再钻进去 ================= */
    const OVL = ['ovA', 'ovK', 'ovPkg'];
    S.push({
      sec: '0 Überblick', title: 'Was macht die Diode im Stromkreis?',
      g: { q: 'Die Lampe leuchtet. Wo ist der Strom größer, im Draht <b>vor</b> oder <b>hinter</b> der Lampe?', o: ['Davor. Die Lampe „verbraucht“ einen Teil des Stroms.', 'Er ist auf beiden Seiten gleich groß.', 'Dahinter. Die Lampe beschleunigt den Strom.'], a: 1, why: 'In einem unverzweigten Stromkreis ist der Strom überall gleich groß. Die Lampe „verbraucht“ <b>Energie</b> und wandelt sie in Licht und Wärme um. Jede Ladung, die am + Pol losläuft, kommt am − Pol wieder an. (Typischer Denkfehler: Strom wird verbraucht.)' },
      q: 'Lass das Innenleben erst mal beiseite. Was macht eine Diode im Stromkreis?',
      why: ['In Schaltungen soll Strom oft nur in eine Richtung fließen, etwa zur Gleichrichtung von Wechselstrom oder zum Schutz vor verpolten Batterien.', 'In einer Richtung lässt die Diode Strom durch. In der Gegenrichtung sperrt sie.', 'Alltag: Brückengleichrichter im Handy-Ladegerät, Verpolschutz im Batteriefach. Industrie: Eingangsbrückengleichrichter im Frequenzumrichter, Gleichrichterdioden in PLC-Netzteilmodulen mit 24 V.'],
      note: 'Die Batterie hat im Modell keinen Innenwiderstand. Die Lampe hat einen festen Widerstand, und die Leitungen sind ideal und widerstandslos.',
      body: 'Eine Batterie, eine Diode und eine Glühlampe bilden einen unverzweigten Stromkreis. Der <b>+ Pol der Batterie ist mit der Anode der Diode verbunden</b> (die Dreieckseite im Symbol). Der Strom fließt vom + Pol <b>in die Richtung, in die das Dreieck zeigt</b>, durch die Diode und die Lampe zurück zum − Pol. Die Lampe leuchtet, und das Amperemeter zeigt 12 mA an.',
      one: 'In Durchlassrichtung fließt Strom, und die Lampe leuchtet.', next: 'Was passiert, wenn du die Batterie umpolst?',
      hard: 'Im Vorwärtsbetrieb fallen an der Siliziumdiode nur etwa 0.6–0.7 V ab. Die übrige Spannung liegt an der Lampe.',
      mis: 'Denkfehler: Eine Diode kannst du wie einen Draht in beide Richtungen anschließen. Im nächsten Schritt siehst du, was sich beim Umpolen ändert.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ mode: 'joined', warm: 1 }); W.ov.show({ fwd: true }); }
    });
    S.push({
      sec: '0 Überblick', title: 'Batterie umpolen: Die Diode sperrt',
      q: 'Was passiert, wenn du die Batterie umpolst?',
      body: 'Dreh die Batterie um. Der + Pol ist jetzt mit der <b>Kathode</b> verbunden (die Seite mit dem senkrechten Strich). In Gegenrichtung <b>sperrt die Diode</b>. Die Lampe erlischt, und das Amperemeter zeigt ≈ 0 an (tatsächlich fließen nur einige Nanoampere oder sogar nur Pikoampere).<br>Die Diode wirkt also wie ein <b>Rückschlagventil</b> in einer Wasserleitung. Sie lässt Strom nur in die Richtung durch, in die das Dreieck zeigt. Darauf beruhen Gleichrichtung (Wechselstrom in Gleichstrom umwandeln), Verpolschutz und Schutzschaltungen.',
      one: 'Eine Diode gibt dem Strom die Richtung vor.', next: 'Wie unterscheidet sie die Richtungen? Schau in die Diode hinein.',
      hard: 'Im Sperrbetrieb fließt ein winziger Sperrsättigungsstrom I_S. Wie er zustande kommt, siehst du später in diesem Kapitel. Bei zu hoher Sperrspannung kommt es zum Rückwärtsdurchbruch. Dazu mehr bei der Z-Diode.',
      mis: 'Denkfehler: Bei umgepolter Batterie liegt keine Spannung an der Diode. Tatsächlich fällt die gesamte Batteriespannung an der Diode ab, und es fließt praktisch kein Strom.',
      note: 'Die Anzeige rundet den Sperrstrom auf 0. In einer echten Diode fließt ein winziger Leckstrom. Eine zu hohe Sperrspannung führt zum Rückwärtsdurchbruch.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ mode: 'joined', warm: 1 }); W.ov.show({ fwd: false }); }
    });
    S.push({
      sec: '0 Überblick', title: 'Ein Blick ins Innere der Diode',
      q: 'Wie unterscheidet sie die Richtungen? Schau in die Diode hinein.',
      body: 'Richte die Kamera auf die Diode im Schaltplan und zoome heran. Zuerst siehst du das Bauteil mit schwarzem Gehäuse und zwei Anschlüssen. <b>Die Seite mit dem silbernen Ring ist die Kathode</b>. Jetzt wird das Gehäuse durchsichtig. Darin steckt ein kleiner <b>Siliziumkristall</b>. Links liegt das <b>P-Gebiet</b> an der Anode, rechts das <b>N-Gebiet</b> an der Kathode. Die Grenze dazwischen heißt <b>PN-Übergang</b>.<br>In diesem Kapitel findest du heraus, warum dieser Übergang Strom nur in einer Richtung durchlässt.',
      one: 'Im Inneren der Diode steckt Silizium mit einer P- und einer N-Hälfte.', next: 'Wo fängst du an? Beim kleinsten Baustein, dem Atom.',
      mis: 'Denkfehler: In der Diode öffnet und schließt sich ein Ventil. Die Richtungswirkung entsteht im Silizium selbst, ganz ohne bewegliche Bauteile.',
      note: 'Der Chip ist tatsächlich nur einen Bruchteil eines Millimeters breit und lang. Die Atome im Kristall sind hier als flaches quadratisches Gitter dargestellt.',
      labels: [], cam: W.ov.cam,
      enter() { setup({ mode: 'joined', warm: 2 }); W.ov.show({ fwd: true, dive: true, endCam: cams.crys, onArrive: () => W.showStepLabels(['pReg', 'nReg']) }); }
    });

    /* ================= A 原子与键 ================= */
    S.push({
      sec: 'A Atome und Bindungen', title: 'Ein Siliziumatom',
      q: 'Wo fängst du an? Bei etwas, das du schon kennst: dem Atom.',
      why: ['Wenn du wissen willst, warum Silizium manchmal leitet und manchmal kaum, schau dir seinen kleinsten Baustein an.', 'Die äußeren Elektronen bestimmen, ob ein Material leitet.', 'Alltag: Handy-Chips und Solarzellen bestehen aus Silizium. Industrie: Auch Gleichrichterdioden am Eingang von Frequenzumrichtern und Chips in PLCs bestehen aus Silizium.'],
      body: 'Hier siehst du ein Siliziumatom von oben. In der Mitte liegen der Atomkern und die inneren Elektronen, die zur Leitung nichts beitragen. Entscheidend sind die <b>4 äußeren Elektronen</b>. Warum gerade die? Der Atomkern hält die inneren Elektronen fest. Die äußeren sind am weitesten vom Kern entfernt und lösen sich am leichtesten. Ob das Material leitet, hängt davon ab, ob sich diese 4 Elektronen frei bewegen können.',
      one: 'Ein Siliziumatom hat 4 äußere Elektronen.', next: 'Was passiert, wenn zwei Siliziumatome zusammenkommen?',
      hard: 'Silizium: Z = 14, Elektronenkonfiguration 1s²2s²2p⁶3s²3p². Die 4 Elektronen in 3s und 3p sind die Valenzelektronen.',
      mis: 'Denkfehler: Die Elektronen kreisen auf Bahnen wie Planeten. Der Kreis zeigt hier nur, zu welchem Atom sie gehören.',
      note: 'Die Größenverhältnisse von Atom und Elektronen sind schematisch.',
      labels: ['atom', 'outer'], cam: cams.atom,
      enter() { setup({ view: { atomR: 0, orbit: 1, carriersOn: false } }); }
    });
    S.push({
      sec: 'A Atome und Bindungen', title: 'Kovalente Bindung: Zwei Atome reichen sich die Hand',
      q: 'Was passiert, wenn zwei Siliziumatome zusammenkommen?',
      why: ['Im letzten Schritt hast du ein einzelnes Atom gesehen. Um ein Stück Silizium zu verstehen, schau dir an, wie seine Atome verbunden sind.', 'Die kovalente Bindung verbindet die Atome und hält zugleich die äußeren Elektronen fest.', 'Alltag: Siliziumwafer für Handy-Chips und Solarzellen. Industrie: In Photovoltaikmodulen und PLC-Steuerchips halten kovalente Bindungen das Silizium zusammen.'],
      body: 'Jedes Atom steuert 1 äußeres Elektron bei. Beide <b>teilen sich die Elektronen zwischen sich</b>. Dieses Elektronenpaar gehört zu beiden Atomen und hält sie zusammen. Das nennt man eine <b>kovalente Bindung</b>. Warum teilen sie die Elektronen? Mit 8 äußeren Elektronen ist die Schale besonders stabil. Silizium hat selbst nur 4. Den Rest teilt es mit seinen Nachbarn.',
      one: 'Kovalente Bindung = ein Elektronenpaar, das sich zwei Atome teilen.', next: 'Was entsteht, wenn sich viele Atome so die Hand reichen?',
      note: 'Du siehst hier nur zwei Atome und ein Elektronenpaar. Im Kristall bildet jedes Siliziumatom je eine Bindung zu 4 Nachbarn, wie du im nächsten Schritt siehst.',
      hard: 'Die beiden Elektronen in der kovalenten Bindung haben entgegengesetzten Spin. Die Bindungsenergie beträgt etwa 2.3 eV (Si–Si).',
      mis: 'Denkfehler: Eine Bindung ist ein Stäbchen. Das Stäbchen in der Grafik markiert die Verbindung, die das Elektronenpaar herstellt.',
      labels: ['atom', 'bond'], cam: cams.pair,
      enter() { setup({ view: { atomR: 0, orbit: 1, pair: 0.001, carriersOn: false } }); },
      tick(t) { V.pair = Math.max(0.001, seg(t, 0.8, 3)); }
    });
    S.push({
      sec: 'A Atome und Bindungen', title: 'Ein Kristall entsteht: Alle äußeren Elektronen sind gebunden',
      q: 'Was entsteht, wenn sich viele Atome so die Hand reichen?',
      why: ['Im letzten Schritt waren es zwei Atome. In einem Stück Silizium sind unzählige Atome miteinander verbunden.', 'Jetzt siehst du, was das für die äußeren Elektronen im ganzen Material bedeutet. Sie sind alle an Bindungen gebunden.', 'Alltag: Einkristalline Siliziumwafer für Handy-Chips. Industrie: Kristalline Siliziumzellen in Photovoltaikmodulen haben ebenfalls diese regelmäßige Struktur.'],
      body: 'Jedes Siliziumatom bildet mit seinen 4 äußeren Elektronen zu 4 Nachbarn je 1 Bindung. So wächst ein regelmäßiger <b>Kristall</b>. Du siehst eine Schicht von oben. Achte darauf: <b>Jedes äußere Elektron steckt in einer Bindung</b> und kann sich darin nicht frei bewegen.',
      one: 'Im reinen Siliziumkristall stecken alle äußeren Elektronen in Bindungen.', next: 'Kann reines Silizium trotz der gebundenen Elektronen Strom leiten?',
      hard: 'Silizium hat eine Diamantstruktur (jedes Atom ist tetraedrisch mit 4 Nachbarn verbunden). Die Gitterkonstante beträgt 0.543 nm, die Atomdichte etwa 5×10²² cm⁻³.',
      mis: 'Denkfehler: Der Kristall ist ein flaches Raster. In Wirklichkeit ist er dreidimensional. Eine einzelne Schicht ist hier leichter zu überblicken.',
      note: 'Die räumliche Tetraederstruktur ist hier als flaches quadratisches Raster dargestellt.',
      labels: ['crys'], cam: cams.crys,
      enter() { setup({ view: { atomR: 0, orbit: 1, pair: 1, carriersOn: false } }); },
      tick(t) { V.atomR = 12 * seg(t, 0.8, 5); V.orbit = 1 - seg(t, 0.3, 1.2); if (V.orbit < 0.01) { V.orbit = 0; V.pair = 0; } }
    });

    /* ================= B 自由电子与空穴 ================= */
    S.push({
      sec: 'B Freie Elektronen und Löcher', title: 'Wärme: Ein Elektron löst sich',
      q: 'Kann reines Silizium trotz der gebundenen Elektronen Strom leiten?',
      why: ['Im letzten Schritt saßen alle äußeren Elektronen in Bindungen. Reines Silizium leitet deshalb kaum.', 'Ein freies Elektron kann sich durch den Kristall bewegen und zum Strom beitragen.', 'Alltag: Temperaturmessung mit Thermistoren, Geräte, die sich im Sommer aufheizen. Industrie: Temperatursensoren in Chips und Kennwerte, die sich bei steigender Temperatur im Schaltschrank verschieben.'],
      body: 'Kaum. Durch Wärme schwingen die Atome im ganzen Kristall. Gelegentlich schwingt eine Bindung so stark, dass sich <b>ein Elektron löst</b>. Es bewegt sich frei durch den Kristall und heißt daher <b>freies Elektron</b>. Folge der blauen Kugel. Wir nennen sie <b>Blaui</b>.<br>Bei Raumtemperatur ist das selten. Auf mehrere Billionen Siliziumatome kommt nur ein freies Elektron. Deshalb leitet reines Silizium den Strom so schlecht.',
      one: 'Durch Wärme lösen sich sehr wenige Elektronen aus ihren Bindungen und werden zu freien Elektronen.', next: 'Was bleibt in der Bindung zurück, wenn sich das Elektron löst?',
      hard: 'In reinem Silizium beträgt die Konzentration freier Elektronen bei Raumtemperatur n_i ≈ 10¹⁰ cm⁻³. Auf 5×10¹² Atome kommt also nur 1 freies Elektron.',
      mis: 'Denkfehler: Freie Elektronen kommen von außen. Sie waren schon im Kristall und haben sich aus ihren Bindungen gelöst.',
      note: 'Das freie Elektron bewegt sich in der Darstellung langsamer und nur in der Ebene.',
      labels: ['crys', 'hero', 'hole'], cam: cams.crys,
      enter() { setup({ gen: false, rec: false, view: { jiggle: 1 } }); this.done = false; },
      tick(t) { if (!this.done && t > 1.6) { this.done = true; pairAt(0.3, -0.36, true, true); } }
    });
    S.push({
      sec: 'B Freie Elektronen und Löcher', title: 'Loch: In einer Bindung fehlt ein Elektron',
      q: 'Was bleibt in der Bindung zurück, wenn sich das Elektron löst?',
      body: 'In der Bindung <b>fehlt ein Elektron</b>. Diese freie Stelle heißt <b>Loch</b> (roter Kreis). Schau hin: Ein Elektron aus der Nachbarbindung springt auf die freie Stelle. Dort, wo es herkam, ist jetzt die Lücke. <b>Springt ein Elektron eine Stelle nach links, rückt das Loch eine Stelle nach rechts.</b> Das Loch ist eine Fehlstelle. Weil dort ein Elektron fehlt, wirkt die Stelle positiv geladen. Du kannst sie deshalb als bewegliche <b>positive Ladung</b> behandeln.',
      one: 'Loch = eine Stelle, an der ein Elektron fehlt. Füllt ein Nachbarelektron die Stelle, wandert das Loch weiter.', next: 'Wohin bewegen sich freie Elektronen und Löcher, wenn du eine Batterie anschließt?',
      why: ['Im letzten Schritt blieb nach dem Lösen eines Elektrons eine freie Stelle in der Bindung zurück.', 'Ein Nachbarelektron kann die Stelle füllen. So wandert das Loch, verhält sich wie eine bewegliche positive Ladung und trägt zum Strom bei.', 'Alltag: In Solarzellen und LEDs wirken Elektronen und Löcher zusammen. Industrie: In den p-dotierten Bereichen von Gleichrichterdioden und Photovoltaikmodulen tragen Löcher den Strom.'],
      hard: 'Die kollektive Bewegung vieler Elektronen im Valenzband lässt sich durch ein Quasiteilchen mit der Ladung +q und der effektiven Masse m_p* beschreiben.',
      mis: 'Denkfehler: Ein Loch ist eine echte kleine Kugel wie das Elektron. Es ist eine freie Stelle, die durch das Springen benachbarter Elektronen wandert.',
      note: 'In der Grafik wandert das Loch schrittweise in eine Richtung, damit du das Auffüllen der Lücke gut siehst. Ohne Batterie bewegen sich Löcher und freie Elektronen ungeordnet.',
      labels: ['crys', 'hero', 'hole'], cam: { target: [1.2, 0, -0.2], r: 9, th: 0, ph: 0.9 },
      enter() { setup({ gen: false, rec: false, view: { jiggle: 0.4 } }); this.p = pairAt(0.3, -0.36, true, true); this.tn = 1.5; },
      tick(t) { if (t > this.tn && t < 18) { this.p.h.x += 0.6; this.tn = t + 1.3; } }
    });
    S.push({
      sec: 'B Freie Elektronen und Löcher', title: 'Mit Batterie: Elektronen und Löcher driften in Gegenrichtungen',
      q: 'Wohin bewegen sich freie Elektronen und Löcher, wenn du eine Batterie anschließt?',
      why: ['Im letzten Schritt konnten sich Elektronen und Löcher bewegen. Ihre ungeordnete Bewegung allein ergibt keinen Strom.', 'Das elektrische Feld überlagert der ungeordneten Bewegung eine gerichtete Bewegung. Dadurch entsteht Strom.', 'Alltag: Strom in den Leitungen zwischen Batterie und Lampe einer Taschenlampe. Industrie: Auch in den Leitungen vom 24 V Netzteil im Schaltschrank zum Sensor treibt ein elektrisches Feld den Strom an.'],
      body: 'Schließ an beiden Enden Elektroden an und schalte Batterie und Amperemeter in Reihe. <b>Der + Pol der Batterie liegt links</b>. Links ist das Potenzial höher, und im Kristall entsteht ein <b>elektrisches Feld</b> von links nach rechts. Die negativ geladenen Elektronen werden zum + Pol gezogen und <b>driften nach links</b>. Löcher verhalten sich wie positive Ladungen und <b>driften nach rechts</b>. Diese gerichtete Bewegung durch das Feld, die zur ungeordneten Bewegung hinzukommt, heißt <b>Drift</b>. Elektronen und Löcher driften in Gegenrichtungen, tragen aber beide <b>zum Strom von links nach rechts</b> bei (die Stromrichtung folgt der Bewegung positiver Ladungen). Die Elektronen verlassen die linke Elektrode und gelangen über die Leitungen und die Batterie zur rechten zurück. <b>In den Leitungen bewegen sich die Elektronen entgegen der Stromrichtung.</b>',
      one: 'Das elektrische Feld lässt Elektronen und Löcher in Gegenrichtungen driften. Beide tragen zum Strom in derselben Richtung bei.', next: 'In reinem Silizium gibt es so wenige freie Elektronen, dass das Amperemeter nur einige Dutzend Nanoampere anzeigt. Wie kannst du Silizium deutlich leitfähiger machen?',
      hard: 'Leitfähigkeit σ = q(nμ_n + pμ_p). Für Elektronen und Löcher rechnest du jeweils „Konzentration (n, p) × Beweglichkeit im elektrischen Feld (μ) × Ladungsbetrag (q)“ und addierst beide Beiträge. In reinem Silizium gilt n = p = n_i und σ ≈ 3×10⁻⁶ S/cm. Bei einer Probe von 1 cm Länge und 1 mm² Querschnitt fließen bei 1.5 V etwa 44 nA.',
      mis: 'Denkfehler: Die Stromrichtung folgt den Elektronen. Elektronen bewegen sich entgegen der technischen Stromrichtung.',
      note: 'Die Drift ist hier beschleunigt dargestellt. In Wirklichkeit ist sie viel langsamer als die Wärmebewegung. Auch thermische Anregung und Rekombination treten in der Darstellung häufiger auf.',
      labels: ['crys', 'batt', 'amm', 'cur', 'curE', 'curH', 'wireE', 'cP', 'cN'], cam: cams.crysC,
      enter() { setup({ Vs: 1.5, warm: 25, view: { circuit: 'battery', ammeterOn: true } }); W.pickHero(); }
    });

    /* ================= C 掺杂 ================= */
    S.push({
      sec: 'C Dotierung', title: 'n-dotiert: Phosphor liefert ein zusätzliches Elektron',
      q: 'In reinem Silizium gibt es zu wenige freie Elektronen. Wie kannst du Silizium deutlich leitfähiger machen?',
      why: ['Im letzten Schritt flossen in reinem Silizium nur einige Dutzend Nanoampere, weil es so wenige freie Elektronen gibt.', 'Schon etwas Phosphor bringt etwa eine Million Mal so viele freie Elektronen. So kannst du die Leitfähigkeit gezielt einstellen.', 'Alltag: Dioden in Handy-Chips und N-Gebiete in LEDs. Industrie: Bei Gleichrichterdioden in Frequenzumrichtern und Chips in PLCs wird gezielt festgelegt, wo, womit und wie stark dotiert wird.'],
      body: 'Gib etwas <b>Phosphor</b> (orange) in den Kristall. Der gezielte Einbau fremder Atome in reines Silizium heißt <b>Dotierung</b>. Phosphor hat <b>5 äußere Elektronen</b>. 4 bilden Bindungen mit den Nachbarn. <b>Für das 5. gibt es keine Bindung</b>. Schon wenig Wärme löst es, und es wird zu einem freien Elektron. Dem Phosphor fehlt jetzt ein Elektron, und es bleibt ein <b>ortsfestes ⊕-Ion</b> zurück. Dieses Silizium heißt <b>n-dotiert</b> (n steht für negativ, da die negativ geladenen Elektronen den Strom tragen).',
      one: 'n-dotiertes Silizium: Jedes Phosphoratom liefert ein freies Elektron und bleibt als ortsfestes ⊕ zurück.', next: 'Geht es auch umgekehrt? Kannst du viele Löcher erzeugen?',
      hard: 'Die Ionisierungsenergie des Donators beträgt etwa 0.045 eV und liegt weit unter E_g. Bei Raumtemperatur sind fast alle Donatoren ionisiert: n ≈ N_D.',
      mis: 'Denkfehler: n-dotiertes Silizium ist negativ geladen. Es enthält gleich viele ⊕-Ionen und freie Elektronen und bleibt insgesamt elektrisch neutral.',
      note: 'Der Anteil der Fremdatome ist um mehrere Millionen überhöht. In echten Bauelementen kommt etwa ein Phosphoratom auf fünf Millionen Siliziumatome.',
      labels: ['nReg', 'pAtom'], cam: cams.crys,
      enter() {
        setup({ dope: 'n', gen: false, dopOpts: { hold: true, reveal: 0 } });
        W.dopants.forEach((d, i) => { d.t0 = 0.4 + i * 0.05; d.t1 = 2.6 + i * 0.12; });
        const d0 = W.dopants[0]; if (d0) { const a = W.atomPos(d0.atom); ctx.label('pAtom').pos.set(a.x, 0.35, a.z); }
      },
      tick(t) { W.dopants.forEach(d => { d.reveal = seg(t, d.t0, d.t0 + 0.5); if (!d.ionized && t > d.t1) { d.ionized = true; d.carrier.hold = false; d.carrier.orbitAt = null; Engine.audio.tick(); } }); }
    });
    S.push({
      sec: 'C Dotierung', title: 'p-dotiert: Bor schnappt sich ein Elektron',
      q: 'Geht es auch umgekehrt? Kannst du viele Löcher erzeugen?',
      why: ['Die n-Dotierung hat zusätzliche Elektronen geliefert. Für ein richtungsabhängiges Bauteil brauchst du noch Material mit vielen Löchern.', 'Die Dotierung mit Bor erzeugt viele Löcher. In diesem p-dotierten Halbleiter tragen die Löcher den Strom.', 'Alltag: Gleichrichterdioden in Handy-Ladegeräten und LED-Anzeigen (p-dotiertes neben n-dotiertem Silizium). Industrie: NPN / PNP Bipolartransistoren in PLC-Transistorausgängen (drei Schichten).'],
      body: 'Dotiere diesmal mit <b>Bor</b> (violett). Bor hat nur <b>3 äußere Elektronen</b>. Beim Bilden der Bindungen mit 4 Nachbarn <b>fehlt eines</b>. Das Boratom „schnappt“ sich ein Elektron aus einer Nachbarbindung und wird zu einem <b>ortsfesten ⊖-Ion</b>. In der Nachbarbindung bleibt ein <b>Loch</b> zurück. Dieses Silizium heißt <b>p-dotiert</b> (p steht für positiv, da die Löcher den Strom tragen).',
      one: 'p-dotiertes Silizium: Jedes Boratom erzeugt ein Loch und bleibt als ortsfestes ⊖ zurück.', next: 'Wie viele freie Elektronen und Löcher gibt es jeweils im selben Stück Material?',
      hard: 'Die Ionisierungsenergie des Akzeptors beträgt etwa 0.045 eV. Bei Raumtemperatur gilt p ≈ N_A.',
      mis: 'Denkfehler: p-dotiertes Silizium ist positiv geladen. Es enthält gleich viele ⊖-Ionen und Löcher und bleibt insgesamt elektrisch neutral.',
      note: 'Auch hier ist der Anteil der Fremdatome überhöht.',
      labels: ['pReg', 'bAtom'], cam: cams.crys,
      enter() {
        setup({ dope: 'p', gen: false, dopOpts: { hold: true, reveal: 0 } });
        W.dopants.forEach((d, i) => { d.t0 = 0.4 + i * 0.05; d.t1 = 2.6 + i * 0.12; d.carrier.hidden = true; });
        const d0 = W.dopants[0]; if (d0) { const a = W.atomPos(d0.atom); ctx.label('bAtom').pos.set(a.x, 0.35, a.z); }
      },
      tick(t) {
        W.dopants.forEach(d => {
          d.reveal = seg(t, d.t0, d.t0 + 0.5);
          if (!d.ionized && t > d.t1) {
            d.ionized = true; const h = d.carrier, a = W.atomPos(d.atom);
            const from = new THREE.Vector3(); W.holeBondPos(h, from);
            W.flyTo(from, new THREE.Vector3(a.x, 0.05, a.z), 0.35, W.mats.dotM, () => { h.hidden = false; h.hold = false; });
            Engine.audio.tick();
          }
        });
      }
    });
    S.push({
      sec: 'C Dotierung', title: 'Majoritäts- und Minoritätsladungsträger',
      q: 'Wie viele freie Elektronen und Löcher gibt es jeweils im selben Stück Material?',
      why: ['Im letzten Schritt hast du gesehen, dass dotiertes Silizium sowohl Elektronen als auch Löcher enthält, aber in sehr unterschiedlichen Mengen.', 'Darauf kommt es an: Im Vorwärtsbetrieb tragen Majoritätsladungsträger den großen Strom. Im Sperrbetrieb tragen Minoritätsladungsträger den winzigen Strom.', 'Alltag: In Geräten, die sich im Sommer aufheizen, steigt der Leckstrom von Dioden. Industrie: In Schaltschränken und Außengeräten ändert sich der Leckstrom in Sperrrichtung bei −40 ~ 85 °C. Dafür musst du bei der Auslegung Spielraum lassen.'],
      body: 'Freie Elektronen und Löcher können Strom tragen. Zusammen heißen sie <b>Ladungsträger</b>. In n-dotiertem Silizium sind die freien Elektronen die <b>Majoritätsladungsträger</b>. Es gibt ungefähr so viele wie Phosphoratome. Durch Wärme entsteht hin und wieder ein Elektron-Loch-Paar. Das Loch ist ein <b>Minoritätsladungsträger</b>. Es ist von Elektronen umgeben und wird rasch aufgefüllt (ein kurzes Aufblitzen). In p-dotiertem Silizium ist es umgekehrt: Löcher sind Majoritätsladungsträger, Elektronen sind Minoritätsladungsträger.',
      one: 'Die Dotierung liefert die Majoritätsladungsträger, die thermische Anregung die Minoritätsladungsträger. Ihre Anzahlen unterscheiden sich gewaltig.', next: 'Probier aus, wie stark die Dotierung die Leitfähigkeit verändert.',
      hard: 'Massenwirkungsgesetz n·p = n_i². Wärme erzeugt pro Sekunde eine feste Zahl von Elektron-Loch-Paaren. Die Rekombinationsrate ist proportional zu n·p. Sind beide Raten gleich, liegt n·p fest: Je mehr Elektronen, desto weniger Löcher. Bei N_D = 10¹⁶ cm⁻³ gilt p = 10⁴ cm⁻³, also 12 Größenordnungen weniger als bei den Majoritätsladungsträgern.',
      mis: 'Denkfehler: Es gibt ungefähr gleich viele Majoritäts- und Minoritätsladungsträger. Ihre Anzahlen unterscheiden sich um einen Faktor von mehreren Billionen.',
      note: 'Die Darstellung zeigt viel mehr Minoritätsladungsträger, damit du überhaupt welche sehen kannst.',
      labels: ['nReg'], cam: cams.crys,
      enter() { setup({ dope: 'n', T: 80 }); },
      tick() { const ne = sim.e.filter(c => !c.dying).length, nh = sim.h.filter(c => !c.dying).length; W.info = `Momentan: freie Elektronen <b>${ne}</b> (Majoritätsladungsträger) · Löcher <b>${nh}</b> (Minoritätsladungsträger)`; }
    });
    S.push({
      sec: 'C Dotierung', title: 'Probier es aus: Dotierung und Leitfähigkeit', play: 'C',
      q: 'Probier aus, wie stark die Dotierung die Leitfähigkeit verändert.',
      body: 'Probier Folgendes: ① Wähle bei Dotierung „Reines Silizium“, stell die Batterie auf 1.5 V und notier den Messwert am Amperemeter. ② Wechsle zu „n-dotiert“ und schau, um wie viele Größenordnungen der Wert steigt. Im Kristall bewegen sich vor allem blaue Kugeln (Elektronen). ③ Wechsle zu „p-dotiert“. Jetzt bewegen sich vor allem rote Kreise (Löcher). ④ Geh zurück zu „Reines Silizium“, zieh die Temperatur auf 120 °C und sieh dir an, wie stark sich der Messwert ändert.',
      one: 'Die Dotierung hat die Leitfähigkeit ungefähr um den Faktor eine Million erhöht.', next: 'Als Nächstes schaust du dir an, welche Energie ein Elektron braucht, um sich zu lösen.',
      labels: ['crys', 'batt', 'amm', 'cur', 'curE', 'curH', 'wireE', 'cP', 'cN', 'nReg', 'pReg'], cam: cams.crysC,
      enter() { setup({ dope: 'i', Vs: 1.5, warm: 20, view: { circuit: 'battery', ammeterOn: true } }); },
      knobs: [{ k: 'dope', type: 'chips', label: 'Dotierung', opts: [['i', 'Reines Silizium'], ['n', 'n-dotiert'], ['p', 'p-dotiert']] }, { k: 'Vs', label: 'Batteriespannung', min: 0, max: 3, step: 0.1, fmt: v => v.toFixed(1) + ' V' }, { k: 'Tc', label: 'Temperatur', min: -20, max: 120, step: 1, fmt: v => v + ' °C' }]
    });

    /* ================= D 能量展板 ================= */
    S.push({
      sec: 'D Energiediagramm', title: 'Eine Tafel mit der Energie auf der Hochachse',
      q: 'Was braucht ein Elektron, um sich aus der Bindung zu lösen?',
      body: 'Es braucht <b>Energie</b>. Gebundene Elektronen haben wenig Energie, freie haben mehr. Um die Energie sichtbar zu machen, stellen wir hinter dem Kristall eine <b>Tafel</b> auf. <b>Die Hochachse zeigt die Energie des Elektrons, die waagerechte Achse seinen Ort im Kristall davor</b> (schau auf die senkrechten gestrichelten Linien). Merk dir: Die Tafel ist eine abstrakte Darstellung wie die Feldlinien eines Magnetfelds. <b>Sie zeigt Energie und Ort, keine Bauteile oder Schaltungen.</b>',
      one: 'Auf der Tafel gilt: Waagerechte Achse = Ort im Kristall, Hochachse = Energie des Elektrons.', next: 'Wie ordnen sich die Elektronen an, wenn du sie nach ihrer Energie auf die Tafel setzt?',
      why: ['Im letzten Schritt ging es um die Energie zum Lösen eines Elektrons. Im Bild des Kristalls kannst du diese Energie nicht sehen.', 'Trägst du die Energie als Höhe auf, siehst du auf einen Blick, welche Elektronen gebunden und welche frei sind.', 'Alltag: Lichtemission in LEDs und Stromerzeugung in Solarzellen verstehen. Industrie: Mit demselben Bändermodell untersuchst du das Temperaturverhalten von Photovoltaikmodulen und Leistungsbauelementen (IGBT / MOSFET).'],
      hard: 'So entsteht das Energiebänderdiagramm (energy band diagram), ein E–x Diagramm.',
      mis: 'Denkfehler: Die Höhe auf der Tafel ist die räumliche Höhe. Du liest dort die Energie ab.',
      note: 'Die Tafel bildet nur die Position x von links nach rechts ab. Die Tiefe des Kristalls ist in der Darstellung zusammengefasst.',
      labels: ['crys', 'board', 'bAxE', 'bAxX'], cam: cams.both,
      enter() { setup({ gen: false, rec: false, warm: 0, view: { board: 0, boardFill: -1, boardCarriers: false, egOn: false } }); for (let i = 0; i < 4; i++) { const x = -7 + i * 4.5; pairAt(x, (i % 2 ? 0.4 : -0.8)); } sim.e.forEach(c => c.noRec = false); },
      tick(t) { V.board = seg(t, 0.5, 3); }
    });
    S.push({
      sec: 'D Energiediagramm', title: 'Elektronen nach Energie sortiert: Zwei Ebenen',
      q: 'Wie ordnen sich die Elektronen an, wenn du sie nach ihrer Energie auf die Tafel setzt?',
      body: 'Setz zuerst die <b>gebundenen Elektronen</b> auf die Tafel. Ihre Energien sind ähnlich niedrig. Unten bilden sie eine Reihe mit „besetzten Plätzen“, das <b>Valenzband</b>. Setz dann die wenigen <b>freien Elektronen</b> auf die Tafel. Sie haben mehr Energie und landen oben im <b>Leitungsband</b>. Ein Elektron an der Position x im Kristall bleibt auch auf der Tafel an derselben Position x.',
      one: 'Gebundene Elektronen sitzen unten (Valenzband), freie Elektronen oben (Leitungsband).', next: 'Warum ist der Bereich zwischen beiden Ebenen leer?',
      why: ['Im letzten Schritt hast du die Tafel aufgestellt. Jetzt trägst du die Elektronen nach ihrer Energie ein.', 'So entstehen zwei Ebenen: Unten (Valenzband) sitzen die gebundenen Elektronen, oben (Leitungsband) die frei beweglichen.', 'Alltag: Leuchtende LEDs und Solarzellen, die Strom erzeugen. Industrie: Stromerzeugung in Photovoltaikmodulen und Diodenübergänge als Temperatursensoren im Chip. In allen Fällen zählt, in welchem Band die Elektronen sind.'],
      hard: 'Im Festkörper verbreitern sich die atomaren Energieniveaus zu Bändern. Bindende Zustände bilden das Valenzband, antibindende das Leitungsband.',
      mis: 'Denkfehler: Die beiden Ebenen liegen an verschiedenen Orten im Kristall. Sie können zum selben Ort gehören und zeigen verschiedene Energien.',
      note: 'Jeder „Sitzplatz“ steht für eine große Gruppe von Elektronen. Im echten Valenzband gibt es unzählige Elektronen, und ihre Energien liegen nicht in gleichmäßigen Stufen.',
      labels: ['crys', 'board', 'bAxE', 'bAxX', 'cb', 'vb'], cam: cams.both,
      enter() {
        setup({ gen: false, rec: false, view: { board: 1, boardFill: 1, boardCarriers: true, egOn: false } });
        for (let i = 0; i < 4; i++) { const x = -7 + i * 4.5; const p = pairAt(x, (i % 2 ? 0.4 : -0.8)); p.e.onBoard = false; p.h.onBoard = false; }
        W.seatReveal = new Set(); this.col = 0; this.tn = 0.6; this.eDone = false;
      },
      tick(t) {
        const NXA = 31;
        if (this.col < NXA && t > this.tn) {
          const i = this.col++; this.tn = t + 0.09;
          for (let r = 0; r < 3; r++) { const k = i * 3 + r, x = -L + i * 0.6, z = -1.6 + r * 1.4; const to = new THREE.Vector3(); W.seatPos(k, to); W.flyTo(new THREE.Vector3(x, 0.05, z), to, 0.9, W.mats.dotM, () => W.seatReveal && W.seatReveal.add(k)); }
        }
        if (this.col >= NXA && !this.eDone && t > this.tn + 1) {
          this.eDone = true;
          sim.e.forEach(c => { const a = new THREE.Vector3(); W.freePos(c, a); const b = new THREE.Vector3(); W.boardElecPos(c, b); W.flyTo(a, b, 1.1, W.mats.eM, () => { c.onBoard = true; }); });
          sim.h.forEach(h => h.onBoard = true);
          setTimeout(() => { W.seatReveal = null; }, 1500);
        }
      }
    });
    S.push({
      sec: 'D Energiediagramm', title: 'Bandlücke: Die Mindestenergie zum Lösen eines Elektrons',
      q: 'Warum ist der Bereich zwischen beiden Ebenen leer?',
      body: 'Ein Elektron ist <b>entweder gebunden oder frei</b>. Einen „halb gebundenen“ Zustand gibt es hier nicht, deshalb sind dazwischen keine Plätze für Elektronen. Der Abstand zwischen den Ebenen gibt an, <b>wie viel Energie du mindestens brauchst</b>, um ein Elektron aus einer Bindung zu lösen. Das ist die <b>Bandlückenenergie E_g</b>. Schau hin: Bei thermischer Anregung bricht im Kristall eine Bindung auf. Auf der Tafel springt ein Elektron von unten nach oben und hinterlässt unten einen freien Platz.',
      one: 'Bandlückenenergie E_g = Mindestenergie, um ein Elektron aus einer Bindung zu lösen.', next: 'Was ist der freie Platz, den das Elektron unten zurücklässt?',
      why: ['Im letzten Schritt hast du den leeren Bereich zwischen den beiden Ebenen gesehen. Was bedeutet er?', 'Die Bandlückenenergie zeigt, wie schwer sich ein Elektron lösen lässt. Sie entscheidet mit darüber, ob ein Material Leiter, Halbleiter oder Isolator ist.', 'Alltag: Galliumnitrid mit seiner größeren Bandlücke steckt in Schnellladegeräten und blauen LEDs. Industrie: Silizium (1.12 eV) eignet sich für Chips und Leistungsbauelemente in PLCs und Frequenzumrichtern.'],
      hard: 'E_g(Si) ≈ 1.12 eV. Es gilt n_i ∝ T^{3/2}·e^{−E_g/2kT}. Je größer E_g, desto weniger intrinsische Ladungsträger. Woher kommt der Exponent? Die typische Energie der Wärmebewegung liegt bei kT (bei Raumtemperatur 0.026 eV). Je weiter die Energie über kT liegt, desto seltener sind solche Elektronen, und zwar exponentiell. Deshalb sind Sprünge über die Bandlücke von 1.12 eV so selten.',
      mis: 'Denkfehler: Elektronen können mitten in der Bandlücke bleiben. Im reinen Kristall gibt es dort keine Zustände. Dotieratome können zusätzliche Zustände erzeugen.',
      note: 'Hier siehst du reines Silizium. Phosphor und Bor schaffen zusätzliche „Sitzplätze“ (Störstellenniveaus) nahe den Rändern der Bandlücke. Sie sind hier ausgeblendet.',
      labels: ['crys', 'board', 'bAxE', 'bAxX', 'cb', 'vb', 'eg', 'hero'], cam: cams.both,
      enter() { setup({ gen: false, rec: false, view: { board: 1, egOn: true, proj: true } }); for (let i = 0; i < 3; i++) pairAt(-7 + i * 5, -0.8); this.k = 0; },
      tick(t) { if (this.k < 3 && t > 1.5 + this.k * 4) { const x = -4 + this.k * 4; pairAt(x, 0.4, true, false); this.k++; } }
    });
    S.push({
      sec: 'D Energiediagramm', title: 'Das Loch auf der Tafel: Ein freier Platz unten',
      q: 'Was ist der freie Platz, den das Elektron unten zurücklässt?',
      body: 'Das ist das <b>Loch</b>. Die Bindung, in der ein Elektron fehlt, und der freie Platz auf der unteren Ebene der Tafel haben <b>genau dieselbe Position x</b> (schau auf die gestrichelte Verbindungslinie). Füllt ein Nachbarelektron die Lücke und wandert das Loch, wandert auf der Tafel der freie Platz mit. Denk daran: Auf der Tafel gibt es keine Leitungen, und die beiden Ebenen bilden keinen Stromkreis. Du siehst nur Energie und Ort.',
      one: 'Loch = freier Platz im Valenzband, der einer Bindung mit fehlendem Elektron entspricht.', next: 'Was passiert, wenn p-dotiertes und n-dotiertes Silizium aneinandergrenzen?',
      hard: 'Die Energie eines Lochs nimmt nach unten zu. Je tiefer der freie Platz liegt, desto geringer ist die Energie des fehlenden Elektrons und desto größer die Energie des Lochs.',
      mis: 'Denkfehler: Die zwei Ebenen der Tafel bilden wie zwei Drähte einen Stromkreis. Sie zeigen lediglich zwei Energiebänder.',
      note: 'Damit du die Bewegung verfolgen kannst, rückt der freie Platz hier schrittweise in eine Richtung. Ohne elektrisches Feld bewegt er sich in Wirklichkeit ungeordnet.',
      labels: ['crys', 'board', 'bAxE', 'bAxX', 'cb', 'vb', 'hero', 'hole', 'bhole'], cam: cams.both,
      enter() { setup({ gen: false, rec: false, view: { board: 1, egOn: true, proj: true } }); this.p = pairAt(0.3, -0.36, true, true); this.tn = 1.5; },
      tick(t) { if (t > this.tn && t < 25) { this.p.h.x += 0.6; this.tn = t + 1.4; } }
    });
    S.push({
      sec: 'D Energiediagramm', title: 'Probier es aus: Temperatur und Dotierung im Energiediagramm', play: 'D',
      q: 'Probier aus, wie sich Temperatur und Dotierung im Energiediagramm zeigen.',
      body: 'Probier Folgendes: ① Wähle reines Silizium und zieh die Temperatur von −20 °C auf 120 °C. Beobachte, wie die Elektronen oben und die freien Plätze unten <b>gleichzeitig</b> mehr werden. ② Wechsle zu „n-dotiert“. Oben sind auf einmal viel mehr Elektronen und unten kaum freie Plätze. ③ Wechsle zu „p-dotiert“. Jetzt ist es umgekehrt. Vergleich jedes Mal die Tafel mit dem Kristall davor. Welcher Punkt steht für welchen Ladungsträger?',
      one: 'Auf der Tafel siehst du sofort, welche Ladungsträger überwiegen.', next: 'Als Nächstes grenzen p-dotiertes und n-dotiertes Silizium aneinander.',
      labels: ['crys', 'board', 'bAxE', 'bAxX', 'cb', 'vb', 'eg', 'nReg', 'pReg'], cam: cams.both,
      enter() { setup({ dope: 'i', warm: 15, view: { board: 1 } }); },
      knobs: [{ k: 'dope', type: 'chips', label: 'Dotierung', opts: [['i', 'Reines Silizium'], ['n', 'n-dotiert'], ['p', 'p-dotiert']] }, { k: 'Tc', label: 'Temperatur', min: -20, max: 120, step: 1, fmt: v => v + ' °C' }]
    });

    /* ================= E PN 结形成 ================= */
    S.push({
      sec: 'E Entstehung des PN-Übergangs', title: 'Zusammengefügt: Diffusion und Rekombination',
      q: 'Was passiert, wenn p-dotiertes und n-dotiertes Silizium aneinandergrenzen?',
      why: ['Ein einzelnes Stück n- oder p-dotiertes Silizium sieht an beiden Enden gleich aus. Die Richtungswirkung entsteht erst an der Grenze zwischen beiden Bereichen.', 'Dotiere ein Stück Silizium auf der einen Seite p und auf der anderen n. Dazwischen liegt der PN-Übergang, das Herzstück der Diode.', 'Alltag: PN-Übergänge in LED-Anzeigen und Solarzellen. Industrie: Eingangsbrückengleichrichter im Frequenzumrichter und Freilaufdioden an Relaisspulen im Schaltschrank.'],
      body: 'Links liegt p-dotiertes Silizium (viele Löcher), rechts n-dotiertes Silizium (viele Elektronen). Ihre Grenze ist der <b>PN-Übergang</b>. Elektronen wandern von Bereichen hoher zu Bereichen niedriger Konzentration. Das heißt <b>Diffusion</b> und funktioniert wie bei einem Tropfen Tinte, der sich im Wasser verteilt. Die Elektronen rechts diffundieren nach links, die Löcher links nach rechts. Treffen sie sich nahe der Grenze, <b>rekombinieren sie</b>: Ein Elektron füllt ein Loch. Beide verschwinden als freie Ladungsträger (ein kurzes Aufblitzen).',
      one: 'Elektronen und Löcher diffundieren aufgrund des Konzentrationsunterschieds über die Grenze und rekombinieren, wenn sie sich treffen.', next: 'Was bleibt nach der Rekombination nahe der Grenze zurück?',
      hard: 'Der Diffusionsstrom J = qD·dn/dx entsteht durch den Konzentrationsgradienten, unabhängig vom elektrischen Feld. Stell dir vor, jedes Elektron bewegt sich zufällig und hat die gleiche Chance, nach links oder rechts zu laufen. Sind links wenige und rechts viele Elektronen, überqueren mehr Elektronen die Grenze von rechts nach links als umgekehrt. Je steiler das Konzentrationsgefälle, desto größer der Nettostrom.',
      mis: 'Denkfehler: Positive Ladungen „ziehen“ die Elektronen hinüber. Hier gibt es noch kein elektrisches Feld. Die Konzentrationsdifferenz führt bei zufälliger Bewegung zur Diffusion.',
      note: 'In der Darstellung dauert der Vorgang etwas mehr als zehn Sekunden, in Wirklichkeit liegt er im Pikosekundenbereich.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb'], cam: cams.junc,
      enter() { setup({ mode: 'joined', bend: 0, rep: false, gen: false, view: { board: 1 } }); },
      tick(t) { if (t > 12 && !sim.frozen) { sim.frozen = true; W.info = '<b>Halt kurz inne.</b> Was hat sich nahe der Grenze verändert?'; } }
    });
    S.push({
      sec: 'E Entstehung des PN-Übergangs', title: 'Zurückbleibende Ionen erzeugen ein elektrisches Feld',
      q: 'Was bleibt nach der Rekombination nahe der Grenze zurück?',
      why: ['Im letzten Schritt haben Diffusion und Rekombination nahe der Grenze Ionen zurückgelassen, deren Ladung nicht mehr ausgeglichen ist.', 'Das Feld der Ionen hemmt die Diffusion. Dadurch entsteht am Übergang eine Barriere, auf der die Richtungswirkung beruht.', 'Alltag: Kapazitätsdioden zur Radioabstimmung nutzen, dass die Verarmungsschicht mit der Spannung ihre Breite ändert. Industrie: Auch in Dioden von Schaltnetzteilen entsteht die Sperrschichtkapazität durch diese Schicht.'],
      body: 'Zurück bleiben <b>ortsfeste Ionen</b>. Rechts von der Grenze liegen ⊕ (Phosphorionen, deren Elektronen abgewandert sind). Links liegen ⊖ (Borionen, die das aufgenommene Elektron behalten haben, während das zugehörige Loch gefüllt wurde). Der Bereich ohne freie Ladungsträger heißt <b>Verarmungsschicht</b>. Zwischen den positiven und negativen Ionen entsteht von selbst das <b>innere Feld</b> des PN-Übergangs. Es zeigt <b>von ⊕ nach ⊖, also von N nach P</b> (orangefarbene Pfeile). Dieses Feld drängt Elektronen ins N-Gebiet und Löcher ins P-Gebiet zurück und hemmt so die Diffusion.',
      one: 'Die Ionen in der Verarmungsschicht erzeugen das innere Feld (N → P), das die Diffusion hemmt.', next: 'Ein elektrisches Feld bedeutet einen Potenzialunterschied. Auf welcher Seite ist das Potenzial höher?',
      hard: 'Die Breite der Verarmungsschicht W = √(2ε(N_A+N_D)V_bi/(qN_AN_D)) beträgt etwa 0.1–1 µm. Stell es dir so vor: Je stärker die Dotierung, desto dichter sitzen die Ionen, und desto schmaler kann der Bereich bei derselben Spannung sein. Darum stehen N_A und N_D im Nenner.',
      mis: 'Denkfehler: Die Verarmungsschicht ist völlig leer. In ihr sitzen ortsfeste Ionen, die das elektrische Feld erzeugen.',
      note: 'Die Tafel wird vorübergehend dunkler. Schau dir erst an, was im Kristall passiert. In den nächsten zwei Schritten wird die Tafel aktualisiert.',
      labels: ['pReg', 'nReg', 'field', 'dep', 'board'], cam: cams.junc,
      enter() { setup({ mode: 'joined', bend: 0, rep: false, gen: false, view: { board: 1, boardDim: 0.75, boardBend: 0, ionGlow: true } }); for (let i = 0; i < 300; i++) sim.step(1 / 30); sim.events.length = 0; },
      tick(t) { sim.bend = Math.max(0.0, seg(t, 1, 6)); V.fieldLines = sim.bend; if (t > 6.5) { sim.replenish = true; sim.genOn = true; } }
    });
    S.push({
      sec: 'E Entstehung des PN-Übergangs', title: 'Wo ist das Potenzial höher? Miss nach',
      q: 'Ein elektrisches Feld bedeutet einen Potenzialunterschied. Auf welcher Seite ist das Potenzial höher?',
      body: 'Stell dir vor, du misst mit einem Voltmeter Punkt für Punkt entlang des Kristalls. Die Messwerte ergeben die <b>orangefarbene Mauer</b> vor dem Kristall. <b>Das Potenzial ist im N-Gebiet höher und im P-Gebiet niedriger</b> (im N-Gebiet sind Elektronen abgewandert und ⊕ zurückgeblieben). Die Mauer steigt nur innerhalb der Verarmungsschicht an und bleibt auf beiden Seiten waagerecht. Dieser Höhenunterschied heißt <b>Diffusionsspannung</b> und beträgt bei Silizium etwa 0.7 V.',
      one: 'Das innere Feld hebt das Potenzial des N-Gebiets gegenüber dem P-Gebiet um etwa 0.7 V an.', next: 'Was bedeutet die Höhe des Potenzials für ein Elektron?',
      why: ['Im letzten Schritt ist in der Verarmungsschicht ein elektrisches Feld entstanden. Damit gibt es einen Potenzialunterschied.', 'Die Diffusionsspannung gibt an, wie „hoch“ die Barriere ist. Bei Silizium beträgt sie etwa 0.7 V.', 'Alltag: Die Dioden im Brückengleichrichter eines Handy-Ladegeräts leiten ab etwa 0.6–0.7 V deutlich. Industrie: Etwa 0.7 V fallen aus demselben Grund auch an Gleichrichterdioden in PLC-Netzteilen mit 24 V und in Brückengleichrichtern von Frequenzumrichtern ab.'],
      hard: 'V_bi = (kT/q)·ln(N_A·N_D/n_i²). Bei N_A = N_D = 10¹⁶ cm⁻³ sind es etwa 0.72 V. Woher kommt das? Die Elektronenkonzentrationen auf beiden Seiten unterscheiden sich um den Faktor N_D÷(n_i²/N_A). Steigt die Barriere um kT/q (26 mV), kommt nur noch der Anteil 1/e der Elektronen hinüber. Um den Konzentrationsunterschied auszugleichen, muss die Barriere kT/q mal den Logarithmus dieses Faktors betragen.',
      mis: 'Denkfehler: Ein PN-Übergang kann wie eine Batterie Strom liefern. Beim Anschließen von Leitungen gleichen die Spannungen an den Metallkontakten die Diffusionsspannung gerade aus. Von außen misst du sie nicht, und es fließt kein Strom (zwei Schritte weiter zeigt das Amperemeter im dynamischen Gleichgewicht 0 an).',
      note: 'Die punktweise Messung mit dem Voltmeter ist ein Gedankenexperiment. In einer echten Messung heben die Spannungen an den Kontakten die Diffusionsspannung auf (siehe den Denkfehler). Auch die Potenzialmauer ist als glatte Linie vereinfacht.',
      labels: ['pReg', 'nReg', 'field', 'phi', 'phiHi', 'phiLo'], cam: { target: [0.6, 1.2, 2.2], r: 16, th: 0, ph: 0.28 },
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, boardDim: 0.75, boardBend: 0, ionGlow: true, fieldLines: 1 } }); },
      tick(t) { V.phiWall = seg(t, 0.6, 3.2); }
    });
    S.push({
      sec: 'E Entstehung des PN-Übergangs', title: 'Auf den Kopf gestellt: Die Elektronenenergie bildet eine Steigung',
      q: 'Was bedeutet die Höhe des Potenzials für ein Elektron?',
      body: 'Elektronen sind negativ geladen. <b>Je höher das Potenzial, desto niedriger die Energie eines Elektrons.</b> Wenn du die Potenzialmauer <b>auf den Kopf stellst</b>, erhältst du den Verlauf der Elektronenenergie. Schau, wie die orangefarbene Linie zur Tafel fliegt und sich umdreht. Die beiden Bänder <b>biegen sich zu einer Steigung</b>: Im N-Gebiet liegen sie tiefer, im P-Gebiet höher. Diese Steigung heißt <b>Potenzialbarriere</b>. Ein Elektron muss bergauf, wenn es von N nach P will. Für Löcher ist es umgekehrt (die freien Plätze „treiben“ nach oben).',
      one: 'Elektronenenergie = umgedrehtes Potenzial. Dadurch biegen sich die beiden Bänder zu einer Steigung (Potenzialbarriere).', next: 'Die Steigung hemmt die Diffusion. Stehen die Elektronen jetzt still?',
      why: ['Die Potenzialmauer bezieht sich auf positive Ladungen. Für Elektronen, die negativ geladen sind, musst du ihre eigene Energie betrachten.', 'An der Potenzialbarriere liest du ab, wie weit Elektronen bergauf müssen, um hinüberzukommen.', 'Alltag: LED-Anzeigen und Verpolschutz in Batteriefächern. Industrie: Freilaufdioden in PLC-Ausgangsmodulen und galvanisch getrennte Optokopplereingänge nutzen das Absenken oder Anheben der Barriere.'],
      hard: 'Potenzielle Energie eines Elektrons E = −qφ (bei höherem Potenzial hat eine negative Ladung weniger Energie, daher die Umkehrung). Im Gleichgewicht ist das Fermi-Niveau überall gleich. Die Bänder verbiegen sich um qV_bi.',
      mis: 'Denkfehler: Im Kristall gibt es tatsächlich einen Hang. Der Kristall ist eben. Die Steigung siehst du nur im Energiediagramm.',
      note: 'Die Steigung ist geglättet dargestellt. Tatsächlich schließen sich zwei entgegengesetzt gekrümmte Parabelstücke aneinander an.',
      labels: ['pReg', 'nReg', 'phi', 'board', 'cb', 'vb'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, boardDim: 0.75, boardBend: 0, ionGlow: true, fieldLines: 1, phiWall: 1, flip: 0 } }); },
      tick(t) { V.flip = seg(t, 0.8, 4); if (t > 4.2) V.flip = -1; V.boardBend = seg(t, 4.0, 6.5); V.boardDim = 0.75 * (1 - seg(t, 4.0, 6.5)); }
    });
    S.push({
      sec: 'E Entstehung des PN-Übergangs', title: 'Dynamisches Gleichgewicht: Bewegung in beide Richtungen, Nettostrom null',
      g: { q: 'Verbinde beide Enden nur mit einer Leitung, ohne Batterie. Was zeigt das Amperemeter an? Was machen die Elektronen am Übergang?', o: ['Es zeigt 0 an, aber Elektronen überqueren den Übergang weiterhin in beide Richtungen.', 'Es zeigt 0 an, weil alle Elektronen stillstehen.', 'Es fließt ein kleiner Strom. Weil es im N-Gebiet viele Elektronen gibt, diffundieren sie ständig ins P-Gebiet.'], a: 0, why: 'Die Wärmebewegung hört nie auf. Hin und wieder überwindet ein Elektron die Steigung (Diffusion), und hin und wieder gleitet ein Minoritätsladungsträger zurück (Drift). Im Mittel überqueren gleich viele den Übergang in beide Richtungen, der Nettostrom ist null. Schau auf die Zähler: Beide zeigen ungefähr gleich viele Übergänge.' },
      q: 'Die Steigung hemmt die Diffusion. Stehen die Elektronen jetzt still?',
      body: 'Sie bewegen sich weiter! Manchmal schafft es ein besonders energiereiches Elektron über die Steigung (<b>Diffusion</b>). Manchmal gleitet ein Elektron aus dem P-Gebiet als Minoritätsladungsträger die Steigung hinunter (<b>Drift</b>). Schau auf die Zähler: In beiden Richtungen sind es ungefähr gleich viele Übergänge. Verbindest du die Enden mit einer Leitung, <b>zeigt das Amperemeter 0 an, und es kreisen keine Elektronen durch die Leitung</b>. Das heißt <b>dynamisches Gleichgewicht</b>. Mikroskopisch gibt es Bewegung in beide Richtungen, makroskopisch ist der Nettostrom null.',
      one: 'Im Gleichgewicht heben sich Diffusion und Drift auf. Der Nettostrom ist null.', next: 'Was passiert, wenn du mit einer Batterie die Steigung absenkst oder anhebst?',
      why: ['Im letzten Schritt hat die Steigung die Diffusion gehemmt, doch die Wärmebewegung geht weiter.', 'Ohne angelegte Spannung heben sich die beiden Teilströme auf. Mit einer angelegten Spannung kannst du das Gleichgewicht stören.', 'Alltag: Ohne Strom leuchtet eine LED-Anzeige nicht. Industrie: Nach dem Abschalten liefern der Eingangsbrückengleichrichter eines Frequenzumrichters und die Freilaufdiode eines Relais von sich aus keinen Strom (der PN-Übergang ist keine Batterie).'],
      hard: 'J_n = qμ_n·n·E + qD_n·dn/dx = 0. Diffusions- und Driftterm sind gleich groß und haben entgegengesetzte Vorzeichen.',
      mis: 'Denkfehler: Bei null Strom stehen alle Ladungsträger still. Sie bewegen sich weiter, und die Teilströme in beide Richtungen heben sich auf.',
      note: 'Dieser Schritt läuft 4-mal so schnell ab. In der Darstellung ist die Temperatur erhöht, damit Elektronen öfter über die Steigung kommen. Die Zählwerte schwanken zufällig. Je länger du zusiehst, desto ähnlicher werden sie im Verhältnis.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cnt', 'cP', 'cN'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, speed: 4, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'short', ammeterOn: true, counters: true } }); }
    });

    /* ================= F 加电压 ================= */
    S.push({
      sec: 'F Spannung anlegen', title: 'Vorwärtsbetrieb: Die Steigung absenken',
      q: 'Was passiert, wenn du mit einer Batterie die Steigung absenkst?',
      body: 'Schließ die Batterie mit <b>+ an P und − an N</b> an. Das ist der <b>Vorwärtsbetrieb</b>. Die angelegte Spannung wirkt der Diffusionsspannung entgegen. Die Potenzialmauer wird niedriger, <b>die Steigung auf der Tafel flacher</b>, und die Verarmungsschicht wird schmaler. Plötzlich kommen viel mehr Elektronen hinüber. Es blitzt öfter durch Rekombination, das Amperemeter zeigt mehr an, und die Elektronen bewegen sich durch den geschlossenen Stromkreis. <b>Der Strom fließt von P nach N</b>.',
      one: 'Im Vorwärtsbetrieb sinkt die Barriere, und der Strom nimmt stark zu.', next: 'Wie stark nimmt der Strom zu, wenn du die Spannung etwas erhöhst?',
      why: ['Ohne angelegte Spannung heben sich die beiden Teilströme auf. Damit Strom fließt, musst du das Gleichgewicht stören.', 'Im Vorwärtsbetrieb sinkt die Steigung. Viele Majoritätsladungsträger kommen hinüber, und die Diode leitet.', 'Alltag: Eine leuchtende LED und leitende Gleichrichterdioden im Ladegerät. Industrie: Das jeweils leitende Diodenpaar im Eingangsbrückengleichrichter eines Frequenzumrichters und die Freilaufdiode beim Abschalten einer Relaisspule sind im Vorwärtsbetrieb.'],
      hard: 'Die Potenzialbarriere sinkt auf q(V_bi − u). Die angelegte Spannung wirkt der Diffusionsspannung entgegen und wird direkt von der Höhe der Barriere abgezogen. Auf der anderen Seite diffundieren und rekombinieren die injizierten Minoritätsladungsträger. Bei LEDs werden bei der Rekombination Photonen frei.',
      mis: 'Denkfehler: Die Batterie „schiebt“ die Elektronen durch die Diode. Durch ihre Wärmebewegung überwinden die Elektronen die abgesenkte Barriere. Die Batterie liefert Elektronen nach.',
      note: 'In der Darstellung kommen viel weniger Elektronen hinüber, und sie bewegen sich viel langsamer. In einer echten Diode überqueren bei 0.62 V pro Sekunde Billionen Elektronen den Übergang. Schau auf das Amperemeter: 1 mA entspricht etwa 6 Billiarden Elektronen pro Sekunde.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cur', 'curE', 'curH', 'wireE', 'cP', 'cN', 'phi'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'battery', ammeterOn: true } }); W.pickHero(c => c.x > 2); },
      tick(t) { sim.V = 0.62 * seg(t, 1, 5); }
    });
    S.push({
      sec: 'F Spannung anlegen', title: 'Exponentielles Wachstum: Etwas weniger Steigung, viel mehr Strom',
      q: 'Wie stark nimmt der Strom zu, wenn du die Spannung etwas erhöhst?',
      body: 'Senkst du die Steigung ein wenig, <b>vervielfacht sich die Zahl der Elektronen, die hinüberkommen</b>. Denn je höher die Energie, desto seltener sind solche Elektronen, und ihre Zahl fällt exponentiell ab. In einer echten Siliziumdiode gilt: <b>Je 60 mV mehr Spannung wächst der Strom auf das 10-Fache</b>. Unter 0.5 V leitet die Diode daher kaum. Oberhalb von 0.7 V nimmt der Strom stark zu. Schau in die Tabelle, während die Spannung stufenweise steigt.',
      one: 'Der Strom wächst exponentiell mit der Spannung: je 60 mV auf das Zehnfache.', next: 'Was passiert, wenn du die Batterie umpolst?',
      why: ['Im Vorwärtsbetrieb fließt Strom. Doch wie hängen Strom und Spannung zusammen?', 'Merk dir „je 60 mV auf das Zehnfache“. Damit kannst du Spannung und Strom an einer Diode abschätzen.', 'Alltag: Erhöhst du den Strom durch eine LED-Anzeige etwas, ändert sich ihre Helligkeit merklich. Industrie: Diodenübergänge als Temperatursensoren im Chip nutzen ebenfalls den exponentiellen Zusammenhang.'],
      hard: 'i = I_S(e^{u/U_T} − 1)，U_T = kT/q ≈ 26 mV，U_T·ln10 ≈ 60 mV。',
      mis: 'Denkfehler: Die Diode schaltet bei 0.7 V plötzlich ein. Die Kennlinie steigt stetig und exponentiell. Bei 0.7 V erreicht der Strom eine merkliche Größe.',
      note: 'Die Temperatur ist in der Darstellung erhöht. Dadurch nimmt die Zahl der Überquerungen weniger steil zu. Rechts in der Tabelle stehen die Werte einer echten Diode.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cur'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, ionGlow: true, phiWall: 1, circuit: 'battery', ammeterOn: true } }); this.st = [0, 0.2, 0.4, 0.6]; this.k = -1; this.rows = []; },
      tick(t) {
        const k = Math.min(3, Math.floor(t / 9)); const cnt = () => sim.stats.eDiff + sim.stats.hDiff - sim.stats.eDrift - sim.stats.hDrift;
        if (k !== this.k) { this.k = k; sim.V = this.st[k]; this.rows[k] = { V: sim.V, c0: cnt(), t0: t }; }
        const r = this.rows[k]; r.rate = Math.max(0, (cnt() - r.c0) / Math.max(1, t - r.t0)); r.I = sim.realI();
        W.info = '<table class="stair"><tr><th>Angelegte Spannung</th><th>Simulation: Nettoüberquerungen pro Sekunde</th><th>Strom der echten Diode</th></tr>' + this.rows.map(x => `<tr><td>${x.V.toFixed(2)} V</td><td>${x.rate.toFixed(2)}</td><td>${W.fmtI(x.I)}</td></tr>`).join('') + '</table>';
      }
    });
    S.push({
      sec: 'F Spannung anlegen', title: 'Sperrbetrieb: Höhere Barriere, nur Minoritätsladungsträger kommen durch',
      g: { q: 'Du polst die Batterie um (Sperrbetrieb). Was geschieht mit dem Strom, wenn du die Sperrspannung verdoppelst?', o: ['Er ändert sich kaum und bleibt winzig.', 'Er beträgt genau 0. Es fließt überhaupt kein Strom.', 'Er verdoppelt sich wie bei einem Widerstand.'], a: 0, why: 'Im Sperrbetrieb treibt das Feld nur thermisch erzeugte Minoritätsladungsträger über die Barriere. Auch ein stärkeres Feld liefert keine zusätzlichen Ladungsträger. Darum bleibt der Strom winzig (im fA-Bereich) und ändert sich mit der Spannung kaum. Das ist der Sperrsättigungsstrom. Sein Betrag ist größer als 0.' },
      q: 'Was passiert, wenn du die Batterie umpolst?',
      body: 'Schließ die Batterie mit <b>+ an N und − an P</b> an. Das ist der <b>Sperrbetrieb</b>. Die Potenzialmauer wird höher, <b>die Steigung auf der Tafel höher und steiler</b>, und die Verarmungsschicht wird breiter. Majoritätsladungsträger schaffen es nicht mehr hinüber. Das Feld treibt nur thermisch erzeugte Minoritätsladungsträger über die Barriere, sobald sie diese erreichen. Der Strom ist <b>winzig</b> (das Amperemeter zeigt Werte im fA-Bereich an, 1 fA ist ein Billiardstel Ampere). <b>Selbst bei höherer Sperrspannung ändert sich der Strom kaum.</b> Auch ein stärkeres Feld kann nur die vorhandenen Minoritätsladungsträger hinübertreiben. Darum heißt der Strom <b>Sperrsättigungsstrom</b>.',
      one: 'Im Sperrbetrieb steigt die Barriere, und es bleibt nur der winzige Strom der Minoritätsladungsträger.', next: 'Beeinflusst die Temperatur diesen kleinen Strom?',
      why: ['Im letzten Schritt hat die Diode im Vorwärtsbetrieb geleitet. Wie sperrt das „Rückschlagventil“, wenn du die Batterie umpolst?', 'Im Sperrbetrieb steigt die Barriere. Die Majoritätsladungsträger kommen nicht mehr hinüber, und die Diode sperrt bis auf einen winzigen Sperrsättigungsstrom.', 'Alltag: Jede Diode im Brückengleichrichter eines Ladegeräts sperrt die Hälfte der Zeit. Industrie: Bypassdioden in Photovoltaik-Anschlussdosen sind normalerweise im Sperrbetrieb.'],
      hard: 'Sperrstrom ≈ −I_S. Entscheidend ist, wie viele Minoritätsladungsträger entstehen. Die Breite der Verarmungsschicht folgt W ∝ √(V_bi − u). Je höher die Sperrspannung, desto mehr freiliegende Ionen braucht es für die höhere Barriere, und desto breiter wird die Verarmungsschicht. Die Ionen auf beiden Seiten wirken wie die Platten eines Kondensators. Mit größerem Abstand sinkt die Kapazität. Daher nimmt die Sperrschichtkapazität mit höherer Sperrspannung ab.',
      mis: 'Denkfehler: Im Sperrbetrieb fließt überhaupt kein Strom. Es fließt ein winziger Strom, der stark von der Temperatur abhängt.',
      note: 'Im Sperrbetrieb ist die Höhe der Steigung gestaucht dargestellt. Die Erzeugungsrate der Minoritätsladungsträger ist stark überhöht.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cur', 'curE', 'curH', 'cP', 'cN', 'phi', 'field'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'battery', ammeterOn: true } }); },
      tick(t) { sim.V = -2 * seg(t, 1, 4); }
    });
    S.push({
      sec: 'F Spannung anlegen', title: 'Höhere Temperatur: Mehr Minoritätsladungsträger, größerer Sperrstrom',
      g: { q: 'Die Diode bleibt bei derselben Sperrspannung, und die Temperatur steigt um 10 °C. Wie ändert sich der Sperrstrom ungefähr?', o: ['Er ändert sich kaum. Die Temperatur beeinflusst nur sehr kleine Dinge.', 'Er verdoppelt sich ungefähr.', 'Er sinkt auf ein Zehntel.'], a: 1, why: 'Der Sperrstrom beruht auf thermisch erzeugten Minoritätsladungsträgern. Beim Lösen aus der Bindung muss ein Elektron die ganze Bandlücke überwinden. Mit steigender Temperatur wächst die Zahl der Elektronen mit genügend Energie exponentiell. Pro 10 °C verdoppelt sich der Strom ungefähr. Hier liegt die Ursache der Temperaturdrift.' },
      q: 'Beeinflusst die Temperatur diesen kleinen Strom?',
      body: 'Ja, und zwar stark. Mit steigender Temperatur entstehen durch thermische Anregung immer mehr Elektron-Loch-Paare (im Kristall „ploppt“ es öfter), und das Feld treibt entsprechend mehr Minoritätsladungsträger hinüber. <b>Je 10 °C Temperaturanstieg verdoppelt sich der Sperrstrom ungefähr.</b> Woher kommt die starke Abhängigkeit? Beim Lösen aus der Bindung muss das Elektron die ganze Bandlücke überwinden. Nur sehr wenige Elektronen haben genug Energie. Schon bei einem kleinen Temperaturanstieg nimmt ihre Zahl exponentiell zu. Wenn sich die Eigenschaften eines Bauelements mit der Temperatur verschieben, heißt das <b>Temperaturdrift</b>. Hier siehst du, wie sie zustande kommt.',
      one: 'Höhere Temperatur → mehr Minoritätsladungsträger → größerer Sperrstrom.', next: 'Spiel den Aufbau des ganzen Modells noch einmal von Anfang an ab.',
      why: ['Der Sperrstrom beruht auf thermisch erzeugten Minoritätsladungsträgern, und deren Zahl hängt von der Temperatur ab.', 'Kennst du die Temperaturabhängigkeit, kannst du bei der Auslegung genug Spielraum für hohe Temperaturen einplanen.', 'Alltag: In Autoelektronik steigt der Leckstrom, wenn das Auto im Sommer in der Sonne steht. Industrie: Leckstromdrift in Schaltschränken und Außengeräten bei −40 ~ 85 °C sowie Diodenübergänge als Temperatursensoren in Chips.'],
      hard: 'I_S ∝ n_i² ∝ T³·e^{−E_g/kT}. Warum n_i²? Die Konzentration der Minoritätsladungsträger = n_i² ÷ Dotierkonzentration. Die Dotierkonzentration bleibt bei einer Temperaturänderung konstant. Deshalb folgt die Konzentration der Minoritätsladungsträger n_i².',
      mis: 'Denkfehler: Die Temperatur beeinflusst nur den winzigen Sperrstrom. Bei gleichem Strom in Durchlassrichtung sinkt auch die Durchlassspannung um etwa 2 mV pro Grad.',
      note: '„Verdopplung je 10 °C“ ist eine grobe Faustregel. Je nach Bauelement verdoppelt sich der Strom schon bei einem Anstieg um 6–10 °C. In der Darstellung entstehen viel mehr Minoritätsladungsträger, als maßstabsgetreu zu sehen wären.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', V: -2, warm: 3, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'battery', ammeterOn: true } }); },
      tick(t) { sim.Tc = 27 + 50 * seg(t, 1.5, 7); W.info = `Temperatur <b>${sim.Tc.toFixed(0)} °C</b> · Sperrstrom der echten Diode <b>${W.fmtI(sim.realI())}</b>`; }
    });
    S.push({
      sec: 'F Spannung anlegen', title: 'Probier es aus: Der Stromkreis vom Anfang', play: 'F',
      q: 'Probier es selbst: Geh zum ersten Stromkreis zurück und stell die Batteriespannung ein.',
      body: 'Der Stromkreis ist derselbe wie am Anfang: <b>Batterie + Diode + Glühlampe</b> in Reihe. Du stellst die <b>Batteriespannung</b> ein (negativer Wert = umgepolte Batterie). Wie viel Spannung tatsächlich an der Diode abfällt, ergibt sich aus der Schaltung.<br>Achte auf drei Dinge: Wer überquert im Kristall den Übergang? Wie hoch ist die Steigung auf der Tafel? Was zeigen Lampe und Amperemeter? Probier Folgendes: ① Erhöhe die Spannung langsam von 0 aus. Wann fängt die Lampe an zu leuchten? ② Stell eine negative Spannung ein. Die Lampe erlischt und die Steigung wird höher. ③ Stell in Durchlassrichtung 3 V ein. An der Diode liegen trotzdem nur etwa 0.7 V. Drück F, um auf Blaui mitzureiten.',
      one: 'In Durchlassrichtung fallen etwa 0.7 V an der Diode ab, der Rest an der Lampe. In Sperrrichtung fällt die ganze Batteriespannung an der Diode ab, Strom ≈ 0.', next: 'Zum Schluss siehst du noch einmal, wie das ganze Modell entstanden ist.',
      hard: 'Maschengleichung: V_S = U_D + I·R, I = I_S(e^{U_D/U_T} − 1). Der Schnittpunkt der beiden Kurven ist der Arbeitspunkt (Lastgeradenverfahren).',
      mis: 'Denkfehler: Die Spannung an der Diode steigt mit der Batteriespannung. In Durchlassrichtung bleibt sie fast bei 0.6–0.7 V. Die zusätzliche Spannung fällt an der Lampe ab.',
      note: 'Für die Lampe rechnen wir mit einem festen Widerstand von 150 Ω. Die Höhe der Steigung folgt der Spannung U_D an der Diode und damit nur indirekt der Batteriespannung.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'batt', 'amm', 'cur', 'curE', 'curH', 'wireE', 'cP', 'cN', 'phi', 'field', 'hero', 'lampL'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', V: 0.6, warm: 3, view: { board: 1, ionGlow: true, fieldLines: 1, phiWall: 1, circuit: 'battery', ammeterOn: true, lamp: true } }); W.Vsrc = 2; W.solve(); W.pickHero(c => c.x > 2); W.autoHero = true; },
      tick() { W.solve(); const I = sim.realI(); W.info = `Batterie <b>${W.Vsrc.toFixed(2)} V</b> = Diode <b>${W.Vd.toFixed(3)} V</b> + Lampe <b>${Math.abs(I * W.Rlamp) < 5e-4 ? '0.000' : (I * W.Rlamp).toFixed(3)} V</b> · Strom <b>${W.fmtI(I)}</b>`; },
      knobs: [{ k: 'Vsrc', label: 'Batteriespannung', min: -3, max: 3, step: 0.01, get: () => W.Vsrc, set: v => W.Vsrc = v, fmt: v => (v >= 0 ? '+' : '') + v.toFixed(2) + ' V' }, { k: 'Tc', label: 'Temperatur', min: -20, max: 120, step: 1, fmt: v => v + ' °C' }, { k: 'speed', label: 'Wiedergabegeschwindigkeit', min: 0.1, max: 3, step: 0.05, fmt: v => v.toFixed(2) + '×' }]
    });

    /* ================= G 回放 ================= */
    S.push({
      sec: 'G Wiederholung', title: 'Wiederholung: Wie das Modell entstanden ist',
      q: 'Schau zurück: Wie ist das Modell Schritt für Schritt entstanden?',
      body: '<b>Atom</b> (4 äußere Elektronen) → <b>Bindung</b> (ein gemeinsames Elektronenpaar) → <b>Kristall</b> (alle äußeren Elektronen gebunden) → <b>Thermische Anregung</b> (freies Elektron + Loch) → <b>Dotierung</b> (n-dotiert ⊕, p-dotiert ⊖) → <b>Energiediagramm</b> (Valenzband, Leitungsband, Bandlücke) → <b>PN-Übergang</b> (Diffusion, Rekombination, Ionen, elektrisches Feld) → <b>Potenzialmauer</b> (N hoch, P niedrig) → <b>Umkehrung</b> (beide Bänder bilden eine Steigung = Potenzialbarriere) → <b>Dynamisches Gleichgewicht</b> (Teilströme heben sich auf) → <b>Spannung anlegen</b> (Steigung absenken oder anheben).',
      one: 'Jeder neue Baustein beantwortet eine Frage aus dem vorherigen Schritt.', next: 'Nächstes Kapitel: Zwei entgegengesetzt angeordnete PN-Übergänge = Bipolartransistor.',
      labels: ['pReg', 'nReg', 'board', 'cb', 'vb', 'phi'], cam: cams.bothC,
      enter() { setup({ mode: 'joined', warm: 3, view: { atomR: 0, carriersOn: false, dopantsOn: false, board: 0, phiWall: 0, boardBend: 0 } }); },
      tick(t) {
        V.atomR = 12 * seg(t, 0.3, 3); V.carriersOn = t > 3.2; V.dopantsOn = t > 3.2;
        V.board = seg(t, 4, 5.5); V.phiWall = seg(t, 6, 7.5); V.flip = t > 7.6 && t < 9.6 ? seg(t, 7.6, 9.6) : -1; V.boardBend = seg(t, 9.4, 10.8);
        if (t > 11 && V.circuit === 'none') V.circuit = 'battery', V.ammeterOn = true; if (t > 11) sim.V = 0.55 * seg(t, 11, 13);
      }
    });
    S.setup = setup; S.cams = cams;
    return S;
  };
})();
