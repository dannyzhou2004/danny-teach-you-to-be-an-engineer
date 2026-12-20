/* 软核更软：第 1 章 dev、第 2 章 rc。只覆盖软核文字。 */
(function () {
  const VS = '<b>So liest du die Grafik:</b> Je höher das Wasserrohr, desto größer der Wasserdruck. Die blauen Tropfen sind der Wasserstrom – je schneller sie fließen, desto mehr Wasser.';
  M3D.extra('dev', [
    { soft: '<b>So liest du die Grafik:</b> Höhe ist Wasserdruck, die blauen Tropfen sind der Wasserstrom. Ist das ideale Ventil ganz offen, stehen beide Seiten gleich hoch. Ist es ganz zu, fließt kein einziger Tropfen. Also kostet es keine Kraft und wird nicht heiß.',
      ys: { w: 'Wasser mit einem halb offenen Ventil zu regeln kostet unnötig Kraft. Deshalb nimmt man Ventile, die ganz auf oder ganz zu sind. Aber strengen sich die Ventile selbst an?', d: 'Ein ideales Ventil ganz offen: kein Druckunterschied davor und dahinter. Ganz zu: kein Durchfluss. Es kostet überhaupt keine Kraft.' },
      ks: 'Ideales Ventil: ganz offen stehen beide Seiten gleich hoch, ganz zu fließt kein Wasser, und es wird nicht heiß.' },
    { soft: 'Bei einem echten Ventil, das ganz offen ist, hat das durchströmende Wasser noch ein wenig Widerstand; vor und hinter dem Ventil bleibt ein kleiner Druckunterschied. Je mehr Wasser fließt, desto mehr müht sich das Ventil ab und desto heißer wird es (rotes Leuchten).',
      ys: { w: 'Auch ein echtes Ventil ganz offen hat noch ein wenig Widerstand.', d: 'Je mehr Wasser fließt, desto heißer wird das Ventil.' },
      ks: 'Ein echtes Ventil ganz offen hat noch ein wenig Widerstand; je mehr Wasser fließt, desto heißer wird es.' },
    { soft: 'Im Augenblick, in dem das Ventil gerade öffnet oder schließt, ist der Druckunterschied groß und das Wasser schießt kräftig – da prallt es am heftigsten auf das Ventil. Bei jedem Öffnen und Schließen bekommt das Ventil einen Stoß.',
      ys: { w: 'Ein ganz offenes Ventil hat Widerstand. Und im Augenblick des Öffnens und Schließens?', d: 'Im Augenblick, in dem das Ventil halb offen ist, ist der Druckunterschied groß und das Wasser schießt kräftig. Da prallt es am heftigsten auf das Ventil.' },
      ks: 'Im Augenblick des Öffnens und Schließens prallt es am heftigsten auf das Ventil.',
      gs: { q: 'Wann prallt es am heftigsten auf das Ventil?', o: ['Wenn es dauernd ganz offen ist', 'Wenn es dauernd ganz zu ist', 'Im Augenblick, in dem es gerade öffnet oder schließt'], why: 'Im Augenblick des Schaltens sind Druckunterschied und Wasserstrom zugleich groß – beides kommt zusammen. Dann müht sich das Ventil am meisten ab und wird am heißesten.' } },
    { soft: 'Je häufiger das Ventil schaltet, desto mehr Stöße bekommt es ab und desto heißer wird es. Überschreitet die Temperatur die rote Linie, geht das Ventil kaputt.',
      ys: { w: 'Je fleißiger das Ventil schaltet, desto gleichmäßiger wird der Wasserstrom und desto kleiner der Tank. Geht das beliebig oft?', d: 'Jedes Schalten gibt einen Stoß. Je häufiger, desto heißer; über die rote Linie hinaus geht es kaputt.' },
      ks: 'Je häufiger es schaltet, desto heißer wird es; über die rote Linie hinaus geht es kaputt.' },
    { soft: 'Jetzt kommen eine Wechselstrom-Wasserpumpe, ein Klappentor und eine Wasserradlampe. Der Torwächter stößt das Tor in jedem Zyklus zum Zeitpunkt α auf, und das Tor bleibt offen. Erst wenn das Wasser steht, schließt es sich von selbst. Je später er stößt, desto kürzer fließt Wasser, und desto dunkler wird die Lampe.',
      ys: { w: 'Elektronische Ventile sind teuer und empfindlich gegen Stöße. Gibt es ein robusteres und billigeres Tor?', d: 'Klappentor: Der Torwächter stößt es einmal an, dann geht es auf; es schließt sich erst von selbst, wenn das Wasser steht. Je später er stößt, desto kürzer fließt Wasser.' },
      ks: 'Ein Klappentor geht mit einem Stoß auf und schließt erst, wenn das Wasser steht. Je später gestoßen wird, desto dunkler die Lampe.',
      misS: 'Ist es nur noch halb so lange offen, wird die Lampe nicht halb so hell. Sie wird nur ein kleines bisschen dunkler.',
      gs: { q: 'Der Torwächter stößt später, und das Tor ist nur noch halb so lange offen. Was macht die Lampe?', o: ['Sie wird auch halb so hell', 'Sie wird nur ein bisschen dunkler und leuchtet noch zu etwa siebzig Prozent', 'Sie ändert sich überhaupt nicht'], why: 'Die Helligkeit der Lampe hängt nicht direkt von der Öffnungsdauer ab. Ist die Öffnungsdauer halbiert, sinkt die Helligkeit nur auf etwa 71 %.' } }
  ]);
  M3D.extra('rc', [
    { soft: VS + '<br>Drei Wasserpumpen drücken abwechselnd, und die Drücke in den drei Rohren steigen und fallen nacheinander. Zu jedem Zeitpunkt ist eines am höchsten und eines am tiefsten.',
      ys: { w: 'Der Verbraucher will einen gleichmäßigen, einseitig gerichteten Wasserstrom, doch das Netz liefert drei Pumpen, die abwechselnd hin und her drücken.', d: 'Schau zuerst die drei Wasserrohre an: Die Drücke steigen und fallen; zu jedem Zeitpunkt ist eines am höchsten und eines am tiefsten.' },
      ks: 'Die drei Wasserrohre steigen und fallen; eines ist immer am höchsten und eines am tiefsten.' },
    { soft: 'An jedes der drei Rohre kommt ein Rückschlagventil, das zum oberen Sammelrohr führt. Im Sammelrohr herrscht immer der Druck des höchsten der drei Rohre. Nur dieses eine Rückschlagventil ist offen (grün).',
      ys: { w: 'Wie bekommst du aus dem hin und her gepumpten Wasser einen einseitigen Wasserstrom?', d: 'Ein Rückschlagventil lässt Wasser nur in eine Richtung durch und verbindet automatisch das Rohr mit dem höchsten Druck mit dem Sammelrohr.' },
      ks: 'Welches Rohr am höchsten ist, dessen Rückschlagventil ist offen, und das Sammelrohr folgt ihm.',
      gs: { q: 'An jedes der drei Rohre kommt ein Rückschlagventil, das zum oberen Sammelrohr führt. Wie hoch wird der Druck im oberen Sammelrohr?', o: ['Immer der Druck des ersten Rohres', 'Der des gerade höchsten Rohres', 'Der Mittelwert der drei'], why: 'Nur beim Rohr mit dem höchsten Druck ist das Rückschlagventil offen. Es drückt das Sammelrohr auf dieselbe Höhe, und die anderen beiden Rückschlagventile werden zugehalten.' } },
    { soft: 'Darunter kommt eine Reihe umgekehrt eingebauter Rückschlagventile; das untere Sammelrohr folgt immer dem tiefsten Rohr. Der Verbraucher hängt zwischen dem oberen und dem unteren Sammelrohr. Das Wasser fließt aus dem höchsten Rohr heraus und durch das tiefste zurück.',
      ys: { w: 'Mit nur dem oberen Sammelrohr kann das Wasser nicht zurückfließen, und der Druckunterschied schwankt noch.', d: 'Dazu kommt eine weitere Reihe Rückschlagventile, die mit dem tiefsten Rohr verbunden ist. Der Druckunterschied schwankt viel weniger.' },
      ks: 'Oben wird das Höchste gewählt, unten das Tiefste; der Verbraucher sitzt dazwischen, und der Druckunterschied schwankt weniger.' },
    { soft: 'Ersetze die Rückschlagventile durch <b>Klappentore + Torwächter</b>. Der Torwächter öffnet das neue Tor absichtlich etwas später, sodass das alte Tor länger offen bleibt. Der Druck im Sammelrohr wird mit nach unten gezogen, und der mittlere Druckunterschied wird kleiner.',
      ys: { w: 'Ein Rückschlagventil lässt sich nicht steuern; der Druckunterschied ist fest. Der Verbraucher will aber einen einstellbaren Druckunterschied.', d: 'Nimm Klappentore mit Torwächter. Je später der Torwächter öffnet, desto kleiner wird der mittlere Druckunterschied.' },
      ks: 'Je später der Torwächter öffnet, desto kleiner wird der Druckunterschied beim Verbraucher.' },
    { soft: 'Stromabwärts gibt es eine Pumpe (einen Motor, der von einem Gewicht mitgedreht wird), die zurückdrückt. Wartet der Torwächter zu lange, liegt das obere Sammelrohr sogar tiefer als das untere, doch das Wasser fließt trotzdem noch in die alte Richtung. Diese Pumpe stromabwärts drückt das Wasser ins Netz zurück.',
      ys: { w: 'Die Pumpe stromabwärts wird von einem Gewicht mitgedreht und drückt jetzt gegen die Strömung. Kann dieses Wasser zurückgeschickt werden?', d: 'Wartet der Torwächter noch etwas länger, liegt das obere Sammelrohr tiefer als das untere, und trotzdem fließt das Wasser in die alte Richtung. Das Wasser wird ins Netz zurückgedrückt.' },
      ks: 'Wartet der Torwächter lange genug, wird das Wasser ins Netz zurückgedrückt.',
      gs: { q: 'Was passiert mit der Fließrichtung des Wassers, wenn der Torwächter länger als einen halben Takt wartet?', o: ['Sie kehrt sich um', 'Sie bleibt in der alten Richtung', 'Sie kommt zum Stillstand'], why: 'Ein Klappentor lässt Wasser nur in eine Richtung durch; die Fließrichtung ändert sich nicht. Was sich ändert, ist der Druckunterschied: Er kehrt sich um, und das Wasser wird ins Netz zurückgedrückt.' } }
  ]);
})();
