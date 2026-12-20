/* 软核"更软"：第 8、9、10 章 + 实验台(hb)。只覆盖软核字段，硬核不动。须在 x3d.js 之后加载。 */
(function () {
  M3D.extra('rf', [
    { soft: 'Der äußere Ring ist das „Gehäuse“ des Motors (der Stator). Darin sitzen drei Spulengruppen, wie drei Zuschauerreihen im Stadion. Jede Reihe sitzt um ein Drittel des Kreises versetzt.',
      ks: 'Drei Spulengruppen, jeweils um ein Drittel des Kreises (120°) versetzt.' },
    { soft: 'Nur eine Zuschauerreihe steht auf und setzt sich wieder. Die Welle steigt und fällt nur an Ort und Stelle und läuft nicht um das Stadion. Die kleine Magnetnadel in der Mitte wird hierhin und dorthin gezogen und kommt nicht ins Drehen.',
      gs: { q: 'Wenn nur eine Zuschauerreihe aufsteht und sich wieder hinsetzt, was macht die kleine Magnetnadel in der Mitte?', o: ['Sie dreht sich Runde für Runde mit der Welle', 'Sie wird nur hin und her gezogen und kommt nicht ins Drehen', 'Sie bewegt sich überhaupt nicht'], why: 'Eine Reihe steht nur am selben Ort auf und setzt sich wieder hin; die Welle läuft nicht im Kreis. Nichts nimmt die Magnetnadel mit, sie kann nur hin und her schwanken.' },
      misS: 'Eine Welle, die am Ort steigt und fällt, besteht eigentlich aus zwei entgegengesetzt laufenden Wellen, die sich genau aufheben. Deshalb kann ein Einphasenmotor nicht von selbst anlaufen.' },
    { soft: 'Drei Zuschauerreihen stehen nacheinander auf: zuerst die erste, dann die zweite, dann die dritte. Niemand verlässt seinen Platz, und doch läuft die La-Ola-Welle rund ums Stadion! Die kleine Magnetnadel surft auf der Welle und wird die ganze Runde mitgenommen.',
      ks: 'Drei Reihen stehen nacheinander auf, und die Welle läuft rund ums Stadion: Das ist ein Drehfeld.',
      noteS: 'Das echte Magnetfeld entsteht durch die Überlagerung dreier Spulengruppen, nicht durch einzelne Menschen.',
      misS: 'Die Spulen bewegen sich nicht; was sich dreht, ist nur das Magnetfeld.' },
    {},
    { soft: 'Lass die Zuschauer in umgekehrter Reihenfolge aufstehen, und die Welle läuft rückwärts. Um den Motor umzudrehen, musst du also nur zwei beliebige Leitungen vertauschen.',
      gs: { q: 'Was passiert mit dem Magnetfeld, wenn du zwei Leitungen vertauschst?', o: ['Es dreht schneller', 'Es dreht rückwärts', 'Es bleibt stehen'], why: 'Die drei Reihen stehen in umgekehrter Reihenfolge auf, und die Welle läuft rückwärts.' },
      ks: 'Vertausche zwei beliebige Leitungen, und die Welle läuft rückwärts.' },
    { soft: 'Auf dem Feld laufen zwei Wellen gleichzeitig (vier Pole). Die Zuschauer stehen im selben Takt auf und setzen sich wieder, aber jede Welle läuft nur eine halbe Runde, dann übernimmt die nächste. Es sieht aus, als würde sie halb so schnell drehen.',
      ks: 'Je mehr Pole, desto langsamer dreht das Magnetfeld. Bei vier Polen ist es halb so schnell.' }
  ]);

  M3D.extra('im', [
    { soft: 'Der Läufer ist wie ein „Eichhörnchenkäfig“: ein Kranz aus Aluminiumstäben, an beiden Enden mit zwei Ringen verschweißt. Er ist an keine Leitung angeschlossen; das vorbeistreichende Drehfeld „bläst“ ihn ganz allein an, wie den Wind ein Segelboot.',
      ks: 'Ein Käfigläufer ist ein Kranz aus Aluminiumstäben plus zwei Ringe, ohne Bürsten und ohne elektrischen Anschluss.' },
    { soft: 'Der Wind (das Drehfeld) bläst kräftig, das Segelboot (der Läufer) ist festgebunden und bewegt sich nicht. Der Geschwindigkeitsunterschied zwischen Wind und Boot ist am größten, die „Windkraft“ im Segel am stärksten. Rot und Blau zeigen die Stromrichtung.',
      ks: 'Je größer der Unterschied zwischen Wind und Boot, desto größer die Kraft im Segel.',
      noteS: 'Der Vergleich zeigt nur eines: Ohne Geschwindigkeitsunterschied gibt es keinen Schub.',
      misS: 'Beim Anlauf ist der Strom am größten, der Schub muss aber nicht am größten sein.' },
    { soft: 'Löst du das Seil, wird das Boot vom Wind immer schneller getrieben. Je schneller das Boot, desto kleiner der Geschwindigkeitsunterschied zum Wind und desto schwächer die Kraft im Segel. Deshalb bleibt das Boot immer ein kleines bisschen langsamer als der Wind.',
      gs: { q: 'Kann das Boot den Wind einholen, nachdem du es losgebunden hast?', o: ['Ja, es wird genau so schnell wie der Wind', 'Nein, es bleibt immer ein bisschen langsamer als der Wind', 'Es wird schneller als der Wind'], why: 'Je schneller das Boot, desto kleiner der Abstand zum Wind und desto schwächer die Kraft im Segel. Deshalb bleibt immer ein kleiner Unterschied, und dieser Unterschied ist der Schlupf s.' },
      ks: 'Es holt ihn nicht ein, es bleibt immer etwas langsamer als der Wind. Dieser kleine Unterschied ist der Schlupf s.',
      misS: 'Auch ohne Fracht holt das Boot den Wind nicht ein. Würde es ihn einholen, gäbe es keinen Schub, und die Reibung bremst es sofort wieder ab.' },
    { soft: 'Je schwerer die Fracht, desto langsamer das Boot, desto größer der Unterschied zum Wind und desto größer die Kraft im Segel – gerade genug, um sie zu ziehen. Ist es zu schwer beladen, wird das Boot „umgedrückt“ und bleibt stehen.',
      ks: 'Je schwerer die Fracht, desto langsamer das Boot und desto größer die Kraft im Segel. Ist es zu schwer, bleibt das Boot stehen.' },
    { gs: { q: 'Schleppst du das Boot genau so schnell wie den Wind, was macht die Kraft im Segel?', o: ['Sie wird am größten', 'Sie wird null', 'Sie kehrt sich um'], why: 'Fährt das Boot so schnell wie der Wind, spürt das Segel keinen Wind und es gibt keinen Schub.' },
      ks: 'Bei derselben Geschwindigkeit wie der Wind gibt es keinen Schub. Deshalb braucht der Motor einen Schlupf, um Kraft zu erzeugen.' },
    { soft: 'Wird das Boot schneller als der Wind geschleppt, wird das Segel „rückwärts angeblasen“ und wird zum Bremsfallschirm. Der Schwung des Boots wird zu Strom und zurück ins Netz geschickt.',
      gs: { q: 'Wenn du das Boot schneller als den Wind schleppst, wohin geht deine Kraft größtenteils?', o: ['Im Segel wird sie ganz zu Wärme', 'Sie wird zu Strom und ins Netz zurückgeschickt', 'Der Wind „frisst“ sie, sie verschwindet'], why: 'Das Segel wird rückwärts angeblasen, und das Boot wird zu einem Windrad, das Strom erzeugt. Der größte Teil der Kraft wird zu Strom und ins Netz zurückgeschickt. So arbeiten Windkraftanlagen.' },
      ks: 'Das Boot ist schneller als der Wind, der Schub kehrt sich um, der Motor wird zum Generator und speist Strom ins Netz zurück.',
      misS: 'Bremsen muss die Kraft nicht einfach verheizen. Ist das Boot schneller als der Wind, speist der Motor den Strom ins Netz zurück – das nennt man generatorisches Bremsen.' }
  ]);

  M3D.extra('pm', [
    { soft: 'Der Läufer ist selbst ein Magnet; sein Magnetfeld dreht mit ihm. Er ist der „Hund“, der an der Leine mitgeführt werden muss.',
      ks: 'Der Läufer ist selbst ein Magnet und braucht keinen Geschwindigkeitsunterschied, um Kraft zu erzeugen.' },
    { soft: 'Der Mensch (das Drehfeld, goldener Pfeil) geht vorwärts, der Hund (der Läufer, roter Pfeil) wird an der Leine geführt und läuft genauso schnell. Ohne Fracht ist die Leine fast gerade.',
      ks: 'Der Hund wird an der Leine geführt und läuft genauso schnell wie der Mensch.',
      noteS: 'Die echte „Leine“ ist die Magnetkraft; wird die Leine schräger, ändert sich auch die Zugkraft.' },
    { soft: 'Je schwerer die Fracht, die der Hund zieht, desto schräger wird die Leine gezogen (der Polradwinkel δ). Bei 90° ist die Zugkraft am größten. Wird die Fracht noch schwerer, reißt sich der Hund los und wird Runde für Runde herumgeschleudert (Außertrittfallen).',
      gs: { q: 'Die Fracht des Hundes wird schwerer. Was macht seine Geschwindigkeit?', o: ['Sie wird etwas langsamer', 'Sie bleibt gleich, nur die Leine wird schräger', 'Sie bleibt sofort stehen'], why: 'Der Hund kann nur so schnell gehen wie der Mensch. Je schwerer die Fracht, desto schräger die Leine, die Geschwindigkeit bleibt aber gleich. Erst wenn sie zu schräg wird, reißt sich der Hund los.' },
      ks: 'Die Geschwindigkeit bleibt gleich; was sich ändert, ist die Schrägstellung δ der Leine. Wird sie zu schräg, reißt sich der Hund los.',
      misS: 'Wird die Fracht schwerer, wird der Hund nicht langsamer; es ändert sich, wie schräg die Leine gezogen wird.' },
    { soft: 'Nimm einen klugen Hundeführer: Er steht immer genau seitlich vom Hund und zieht, ohne ein bisschen Kraft zu verschwenden. Je kräftiger er zieht, desto schwerer ist die Last, die der Hund zieht.',
      ks: 'Leg den Strom senkrecht zum Magnetfeld an, dann geht die ganze Kraft in den Zug der Last.' },
    { soft: 'Der Hund läuft zu schnell, sein eigener Schwung ist zu groß, und die Kraft des Menschen reicht nicht mit. Zieh die Leine ein wenig zurück und nimm einen Teil seines Schwungs weg, dann kann der Hund schneller laufen. Nur zieht er dann weniger Fracht.',
      gs: { q: 'Die Kraft des Menschen ist am Ende, der Hund will noch schneller. Was tun?', o: ['Die Zugkraft noch weiter erhöhen', 'Die Leine ein wenig zurückziehen und einen Teil des Schwungs wegnehmen', 'Das geht nicht, du musst den Motor wechseln'], why: 'Die Kraft des Menschen ist am Ende, schneller kann der Hund nicht mithalten. Nur wenn du die Leine zurückziehst und einen Teil des Schwungs wegnimmst, kann er noch schneller. Der Preis ist weniger Fracht.' },
      ks: 'Zieh die Leine ein wenig zurück, dann kann der Hund schneller laufen, aber er zieht weniger Fracht.' }
  ]);

  M3D.extra('hb', [
    { soft: '<b>So liest du die Grafik:</b> Die Höhe ist der Wasserdruck, die blauen Tropfen sind der Wasserstrom.<br>Links steht der Wasserturm, in der Mitte sind vier Ventile zu zwei Paaren angeordnet, und das Wasserrad hängt zwischen den Punkten A und B. Die Ventile schalten paarweise, sodass an A und B der Druck mal links hoch und rechts tief, mal links tief und rechts hoch ist.',
      ks: 'Die H-förmig angeordneten Ventile machen den Druck am Wasserrad bald positiv, bald negativ. Je länger er positiv ist, desto schneller dreht das Wasserrad vorwärts.' },
    { ks: 'Vorwärtsdrehen und dabei kräftig ziehen heißt Quadrant I: Das Wasser treibt das Wasserrad vorwärts.' },
    { soft: 'Das Wasserrad wird von seinem Schwung gerade schnell vorwärtsgetrieben, da fällt der vom Wasserturm gelieferte Druck plötzlich ab. Das Wasserrad drückt das Wasser zurück, und das Wasser fließt über das Rückschlagventil zum Wasserturm zurück. Das Wasserrad wird gebremst.',
      gs: { q: 'Das Wasserrad dreht sich, und du senkst den Druck vom Wasserturm unter den Druck, den das Rad selbst „aufbaut“. Was macht das Wasser?', o: ['Es schießt noch kräftiger', 'Es fließt rückwärts, und das Wasserrad beginnt zu bremsen', 'Es bleibt gleich'], why: 'Das Rad baut selbst einen höheren Druck auf als der Wasserturm, deshalb wird das Wasser in den Wasserturm zurückgedrückt. Das Rad wird gebremst, die Kraft wird im Wasserturm gespeichert. Das ist Quadrant II.' },
      ks: 'Der Druck vom Wasserturm ist niedriger als der vom Rad selbst aufgebaute, also fließt Wasser rückwärts in den Wasserturm.',
      misS: 'Bremsen muss die Kraft nicht einfach zu Wärme verbrennen. Der größte Teil wird im Wasserturm gespeichert; erst wenn der Turm nicht mehr hineinpasst, wird der Überschuss verheizt.' },
    { ks: 'Mit einem Tastgrad D kleiner als die Hälfte treibt das Wasser das Wasserrad rückwärts: Quadrant III.' },
    { soft: 'Am Wasserrad hängt ein Gewicht, das es rückwärts zieht. Das Wasserrad zieht kräftig dagegen und lässt das Gewicht langsam sinken. Nebenbei drückt es das Wasser zurück in den Wasserturm.',
      gs: { q: 'Das Gewicht zieht das Wasserrad rückwärts und sinkt langsam. Wohin geht die Kraft des fallenden Gewichts?', o: ['Im Wasserrad wird sie ganz zu Wärme', 'Der größte Teil wird in den Wasserturm zurückgedrückt', 'Sie verschwindet'], why: 'Das Rad wird vom Gewicht mitgezogen und drückt das Wasser zurück in den Wasserturm. Aufzüge und Kräne sparen so Energie. Bremsen heißt nicht, die Kraft zu verheizen.' },
      ks: 'Das Wasserrad dreht rückwärts und zieht trotzdem kräftig dagegen: Quadrant IV. Die Kraft wird im Wasserturm gespeichert.' },
    { ks: 'Drückt das Wasser das Wasserrad vorwärts, ist es motorischer Betrieb; drückt das Wasserrad das Wasser zurück, ist es Bremsen.' }
  ]);
})();
