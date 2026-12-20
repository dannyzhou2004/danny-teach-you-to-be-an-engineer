/* B：第 4、5、6、7 章 3D 软核"更软"覆盖。只改软核字段；gs 的选项顺序不变（正确答案位置沿用原来的）。 */
(function () {
  const VS = '<b>So liest du die Grafik:</b> Je höher das Wasserrohr, desto größer der Wasserdruck. Die blauen Tropfen sind der Wasserstrom – je schneller sie fließen, desto mehr Wasser.';
  /* 第 4 章 逆变器 */
  M3D.extra('iv', [
    { soft: VS + '<br>Oben steht ein Wasserturm, unten liegt ein Becken. Ein Dreiwegeventil verbindet den Ausgang entweder mit dem Wasserturm oder mit dem Becken. Es gibt nur diese beiden Drücke.',
      qs: 'Mit nur zwei Drücken, hoch und tief, wie bekommst du einen Wasserstrom, der hin und her geht? Schau zuerst, was ein Dreiwegeventil kann.',
      ys: { w: 'Der Wasserturm liefert Druck nur in eine Richtung, das Wasserrad braucht aber einen hin und her gehenden Wasserstrom.', d: 'Mit einem Dreiwegeventil verbindest du den Ausgang mal mit dem Wasserturm, mal mit dem Becken. Schau zuerst, was es kann.' },
      ks: 'Ein Dreiwegeventil, nur zwei Drücke am Ausgang: hoch vom Wasserturm oder tief vom Becken.' },
    { soft: 'Die Zeit, in der das Dreiwegeventil zum Wasserturm durchlässt, wird langsam länger und kürzer, wie eine Sinuskurve. Der Druck hinter dem Ventil hat weiterhin nur zwei Stufen, aber der mittlere Druck (der grüne Ring) steigt und fällt wie eine Sinuskurve.',
      qs: 'Mit nur zwei Druckstufen – wie bekommst du einen weich schwankenden Druck?',
      ys: { w: 'Das Dreiwegeventil kennt nur zwei Druckstufen, doch das Wasserrad will einen weich schwankenden Druck.', d: 'Stell die Zeit am Wasserturm sinusförmig ein, dann schwankt auch der mittlere Druck. Wie ein Foto, das die Zeitung mit Rasterpunkten druckt.' },
      ks: 'Ändere die Zeit, in der das Dreiwegeventil zum Wasserturm durchlässt, und der mittlere Druck folgt dir nach Belieben.',
      noteS: 'In der Grafik wird pro Periode nur 9-mal geschaltet, damit du es gut siehst. Echte Ventile sind Dutzende Male schneller.',
      gs: { q: 'Das Dreiwegeventil kennt nur zwei Druckstufen, hoch und tief. Wie bekommst du einen mittleren Druck dazwischen?', o: ['Hinten einen Widerstand in Reihe schalten und den Druck teilen', 'Etwas länger zum Wasserturm als zum Becken durchlassen', 'Das geht nicht'], why: 'Lässt du es etwas länger zum Wasserturm durch, wird der mittlere Druck etwas höher. Das Ventil selbst verbraucht keine Energie, ein Widerstandsteiler dagegen wird umsonst heiß.' } },
    { soft: 'Drei Dreiwegeventile, um ein Drittel einer Periode versetzt, hängen an den drei langen Rohren des Motors. Die Trägheit der langen Rohre glättet die stoßweise Druckfolge. Dann fließt das Wasser in den drei Rohren langsam wie eine Sinuskurve hin und her.',
      ys: { w: 'Der Motor braucht drei Rohre mit Wasser, das abwechselnd hin und her fließt.', d: 'Drei Dreiwegeventile sind um ein Drittel einer Periode versetzt. Die Trägheit der langen Rohre glättet die stoßweisen Drücke, und der Wasserstrom wird weich.' },
      ks: 'Die Trägheit der langen Rohre glättet die stoßweisen Drücke, und der Strom kommt einer Sinuskurve nahe.',
      gs: { q: 'Das Dreiwegeventil springt zwischen den Stufen hoch und tief hin und her. Was macht das Wasser in den langen Rohren?', o: ['Es wird ebenfalls eine stoßweise Rechteckwelle', 'Es kommt einer Sinuskurve nahe, weil die Trägheit der langen Rohre es glättet', 'Es wird null, weil der mittlere Druck null ist'], why: 'Die Wassersäule hat Trägheit, der Wasserstrom kann sich nicht plötzlich ändern. Der Druck springt schnell hin und her, das Wasser kommt nicht mit und folgt einfach der Sinuskurve des mittleren Drucks.' } },
    { soft: 'Sieh dir die Kombinationen der drei Ventile in Zeitlupe an: Jedes Ventil verbindet entweder nach oben oder nach unten, insgesamt gibt es nur 8. Sind alle drei auf derselben Seite, haben die drei Rohre denselben Druck, und das Wasser fließt nur noch aus Trägheit weiter.',
      qs: 'Wie viele Kombinationen haben drei Ventile insgesamt?',
      ys: { w: 'Wie müssen die drei Ventile zusammenwirken, damit das Wasser am besten fließt?', d: 'Jedes Ventil verbindet nach oben oder nach unten, insgesamt gibt es nur 8. Alle Bilder wechseln nur blitzschnell zwischen diesen 8 hin und her.' },
      ks: 'Drei Ventile, jedes mit zwei Möglichkeiten: insgesamt 8 Kombinationen.' }
  ]);

  /* 第 5 章 卷扬机（辘轳） */
  M3D.extra('mech', [
    { ks: 'Die Kraft deiner Hand und das Gewicht des Eimers wirken in entgegengesetzte Richtungen. Sind beide gleich groß, wird die Winde nicht schneller.',
      noteS: 'Gezeichnet ist nur eine Welle. Die Animation läuft viel langsamer als die Wirklichkeit.' },
    { soft: 'Ist die Kraft deiner Hand größer als das Gewicht des Eimers, dreht sich die Winde immer schneller. Ist sie kleiner, wird sie immer langsamer und schließlich vom Eimer rückwärts mitgezogen.',
      ys: { w: 'Was passiert, wenn die Kraft deiner Hand und der Eimer nicht gleich groß sind?', d: 'Die überschüssige Kraft lässt die Winde immer schneller drehen; reicht sie nicht, wird sie immer langsamer. Je größer der Unterschied, desto schneller ändert sich die Drehzahl.' },
      ks: 'Der Kraftunterschied bestimmt, wie schnell beschleunigt wird, nicht die Drehzahl selbst.',
      gs: { q: 'Die Kraft deiner Hand ist dauernd ein wenig größer als das Gewicht des Eimers. Was macht die Drehzahl der Winde?', o: ['Sie bleibt bei irgendeiner Drehzahl stehen', 'Sie wird immer schneller', 'Sie wird langsam langsamer'], why: 'Es ist immer etwas Kraft übrig, also beschleunigt die Winde immer weiter. Der Kraftunterschied bestimmt, wie schnell beschleunigt wird, nicht die Drehzahl.' } },
    { soft: 'Je schneller du kurbelst, desto kleiner wird die Kraft, die du aufbringen kannst. Beim Kurbeln erreicht die Kraft schließlich genau das Gewicht des Eimers, und die Drehzahl wird stabil. Diese Drehzahl ist der Arbeitspunkt.',
      ys: { w: 'Warum kurbelst du nicht immer schneller?', d: 'Je schneller du kurbelst, desto kleiner die Kraft in deinen Händen. Entspricht sie genau dem Gewicht des Eimers, wird die Drehzahl stabil.' },
      ks: 'Je schneller du kurbelst, desto kleiner die Kraft; am Ende bleibt sie dort, wo die Kraft gleich dem Gewicht des Eimers ist.',
      misS: 'Die Spannung bestimmt nicht direkt die Drehzahl. Sie ändert zuerst die Kraft in deinen Händen; die Drehzahl entsteht erst, indem der Kraftunterschied langsam beschleunigt.',
      gs: { q: 'Du kurbelst plötzlich kräftiger. Was macht die Drehzahl der Winde?', o: ['Sie springt sofort auf die neue Drehzahl', 'Zuerst wird die Kraft in deinen Händen größer, dann beschleunigt die Winde langsam zu einem neuen Gleichgewicht', 'Sie bleibt gleich'], why: 'Kräftigeres Kurbeln ändert zuerst die Kraft. Ist sie größer als das Gewicht des Eimers, beschleunigt die Winde. Dreht sie schneller, wird die Kraft kleiner, bis sie wieder so groß ist wie das Gewicht des Eimers. Die Drehzahl entsteht durch Beschleunigen.' } },
    { soft: 'An die Winde kommt ein schweres großes Rad. Die Enddrehzahl bleibt gleich, aber Anlaufen und Anhalten dauern lange.',
      ys: { w: 'Was passiert, wenn du an der Winde ein schweres großes Rad anbringst?', d: 'Die Enddrehzahl bleibt gleich, aber Anlaufen und Anhalten dauern länger.' },
      ks: 'Das große Rad ändert die Enddrehzahl nicht; es macht nur, dass sie langsamer erreicht wird.',
      noteS: 'Das große Rad in der Grafik ist nur schematisch; es soll den Beschleunigungsvorgang sichtbar machen.' },
    { soft: 'Du lässt den Eimer in den Brunnen hinab, und die Hand lässt nicht los, sondern zieht dauernd nach oben, damit er langsam sinkt. Die Kraft deiner Hand zeigt noch nach oben, der Eimer bewegt sich aber nach unten. Jetzt führt der Eimer dich, und die Energie fließt in die andere Richtung.',
      ys: { w: 'Lässt du den Eimer in den Brunnen hinab, darfst du nicht loslassen.', d: 'Du ziehst dauernd nach oben und lässt den Eimer langsam sinken. Jetzt führt der Eimer dich, und die Energie fließt in die andere Richtung.' },
      ks: 'Kraft nach oben, Winde dreht nach unten: Du hältst den Eimer zurück, und die Energie fließt zur Quelle zurück. Quadrant IV.',
      gs: { q: 'In welche Richtung zeigt die Kraft deiner Hand, während der Eimer hinabgelassen wird?', o: ['Nach unten, sie hilft dem Eimer beim Fallen', 'Noch nach oben, sie hält den Eimer zurück', 'Es gibt keine Kraft'], why: 'Du hältst den Eimer zurück und lässt ihn langsam sinken. Die Kraft zeigt nach oben, der Eimer bewegt sich nach unten – entgegengesetzt, das ist Bremsen.' } },
    { soft: 'Ersetze die Winde durch ein Windrad. Je schneller du kurbelst, desto größer der Windwiderstand. Egal in welche Richtung du kurbelst, der Wind hält immer gegen dich und zieht die Winde nie zurück.',
      ys: { w: 'Nicht jede Last zieht dauernd nach unten wie der Eimer.', d: 'Je schneller das Windrad gedreht wird, desto stärker der Wind. Egal wohin du kurbelst, der Wind hält gegen dich und zieht nie zurück.' },
      ks: 'Ein Windrad hält immer gegen dich. Nur ein Gewicht wie der Eimer zieht dich rückwärts mit.' },
    { soft: 'Versuch es selbst: Wann kurbelst du die Winde (motorischer Betrieb), und wann führt der Eimer dich (Bremsen)?',
      ys: { w: 'Jeder Schritt vorher hat eine Sache erklärt; jetzt beurteilst du selbst: Was passiert, wenn sich die Kraft in deinen Händen oder das Gewicht des Eimers ändert?', d: 'Schau nur auf zwei Dinge: Wohin dreht sich die Winde, wohin drückt deine Hand? Gleiche Richtung: Du kurbelst. Entgegengesetzt: Der Eimer führt dich.' },
      ks: 'Drehrichtung und Kraftrichtung gleich: motorischer Betrieb. Entgegengesetzt: Bremsen.' }
  ]);

  /* 第 6 章 直流电机 */
  M3D.extra('dc', [
    { soft: 'Stell dir das Magnetfeld als einen unsichtbaren Wasserstrom vor. Er strömt aus dem N-Pol heraus, durch die Mitte, in den S-Pol hinein und außen herum wieder zurück: ein geschlossener Kreis. Je dichter die Tropfen fließen, desto stärker ist das Magnetfeld.',
      ks: 'Der Wasserstrom tritt aus dem N-Pol aus, kehrt zum S-Pol zurück und läuft im Kreis. Je dichter, desto stärker das Magnetfeld.',
      noteS: 'Im Magnetfeld gibt es kein echtes Wasser; die Tropfen zeigen nur Richtung und Stärke.' },
    { soft: 'Fließt Strom durch einen Leiter, bildet sich um ihn ein kleiner Wirbel. Auf einer Seite läuft er mit dem großen Strom in dieselbe Richtung, das Wasser wird dichter. Auf der anderen Seite läuft er entgegen, das Wasser wird langsamer. Die dichtere Seite drückt den Leiter zur lockeren Seite. Kehrt der Strom die Richtung um, kehrt sich auch die drückende Richtung um.',
      ks: 'Ein stromdurchflossener Leiter wird im Wasserstrom zur Seite gedrückt. Kehrt der Strom die Richtung um, dreht sich auch die Drückrichtung um.',
      noteS: 'Der Wirbelvergleich zeigt nur, welche Seite dichter ist; wie groß die Kraft ist, kannst du damit nicht abschätzen.' },
    { soft: 'Die beiden Seiten der Spule werden entgegengesetzt gedrückt, die eine nach oben, die andere nach unten, und die Spule beginnt sich zu drehen. Doch nach einer halben Umdrehung drücken beide Hände noch in die alte Richtung und drehen sie zurück; sie pendelt hin und her und bleibt schließlich stehen. Wie beim Fahrrad, wenn du immer nur in eine Richtung trittst: Am tiefsten Punkt des Pedals geht es nicht mehr weiter.',
      ks: 'Die beiden Seiten werden entgegengesetzt gedrückt, die Spule beginnt zu drehen. Ohne Kommutierung pendelt sie nur hin und her.',
      gs: { q: 'Mit nur einer Spule und ohne Kommutator – was macht sie, sobald Strom fließt?', o: ['Sie dreht immer in einer Richtung weiter', 'Sie pendelt um die senkrechte Lage hin und her und bleibt schließlich stehen', 'Sie bewegt sich kein bisschen'], why: 'Nach der senkrechten Lage ist die Kraftrichtung auf beiden Seiten dieselbe geblieben, aber sie dreht die Spule zurück. Deshalb pendelt sie nur hin und her.' } },
    { soft: 'Der Kommutator ist ein Schalter, der von selbst die Füße wechselt: Nach jeder halben Umdrehung kehrt er die Stromrichtung um. Linker und rechter Fuß treten abwechselnd, und das Pedal dreht immer in dieselbe Richtung. Die kleinen gelben Punkte sind der Strom; er läuft nach jeder halben Umdrehung rückwärts.',
      ks: 'Der Kommutator kehrt nach jeder halben Umdrehung die Stromrichtung um, und die Drückrichtung bleibt immer gleich.' },
    { soft: 'Einer allein tritt ungleichmäßig. Vier treten nacheinander an derselben Welle: Irgendwer tritt immer, und das Rad läuft ganz gleichmäßig.',
      ks: 'Mehrere Spulen treten abwechselnd; eine drückt immer, deshalb läuft es gleichmäßig.' },
    { soft: 'Je schneller du fährst, desto stärker drücken die Pedale gegen deine Füße zurück (Gegenspannung). Beim Anfahren sind die Pedale leicht, ein Tritt gibt viel Kraft. Je schneller du fährst, desto kleiner wird die Kraft, die du hineinbringst. Gleicht die Kraft gerade den Widerstand aus, wird die Drehzahl stabil.',
      ks: 'Je schneller es dreht, desto stärker drückt es zurück und desto weniger Kraft kommt hinein, bis die Kraft mit dem Widerstand im Gleichgewicht ist.',
      noteS: 'Das Zurückdrücken der Pedale ist nur ein Vergleich; die echte Gegenspannung ist die Spannung, die in der Spule induziert wird.',
      gs: { q: 'Was macht der Strom, wenn der Motor immer schneller dreht?', o: ['Er wird immer größer', 'Er wird immer kleiner', 'Er bleibt gleich'], why: 'Je schneller es dreht, desto stärker drückt es zurück und desto weniger Kraft kommt hinein, deshalb wird der Strom immer kleiner.' } },
    { soft: 'Die Batterie ist, wie voll sie ist; die Steigung, wie steil sie ist; der magnetische Fluss ist der Gang. Schaltest du in einen hohen Gang, fährt das Rad schneller, aber an derselben Steigung brauchst du mehr Kraft. Die Animation läuft viel langsamer als die Wirklichkeit.',
      ys: { w: 'Das Prinzip ist klar – wie ändern Batterie, Steigung und Gang die Geschwindigkeit und die Kraft?', d: 'Kleinere Batterie: langsamer. Bergauf: mehr Kraft, etwas weniger Geschwindigkeit. Hoher Gang: schneller, aber jeder Tritt wird anstrengender.' },
      ks: 'Kleine Batterie: langsamer. Steile Steigung: mehr Kraft, etwas langsamer. Hoher Gang: schneller, aber anstrengender.' }
  ]);

  /* 第 7 章 控制环 */
  M3D.extra('ctl', [
    { soft: '<b>So liest du die Grafik:</b> Jedes Rohr ist ein Befehl oder ein Messwert, und seine Höhe zeigt die Größe. Bei der Steuerung (offener Kreis) trittst du nur aufs Gaspedal und schaust nie auf den Tacho. Am Berg wirst du langsamer, und du merkst es nicht einmal.',
      ks: 'Steuerung: Ändert sich die Steigung, ändert sich die Drehzahl – und niemand merkt es.' },
    { soft: 'Jetzt schaust du auf den Tacho: So viel, wie du zu langsam bist, so viel mehr trittst du. Aber am Berg trittst du erst mehr, wenn du schon „zu langsam“ bist; deshalb bist du immer ein bisschen langsamer als das Ziel.',
      ks: 'Auf den Tacho schauen, so viel treten, wie du zu langsam bist: Die Lücke wird kleiner, aber ein Rest bleibt immer.',
      gs: { q: 'Mit nur „so viel treten, wie du zu langsam bist“ – kommt die Geschwindigkeit nach einer Steigung wieder genau ans Ziel?', o: ['Ja', 'Nein, ein kleines bisschen bleibt immer übrig', 'Sie schießt sogar noch schneller'], why: 'Du trittst erst mehr, wenn es eine Lücke gibt. Sobald die Lücke null wird, trittst du nicht mehr mehr, deshalb bleibt immer ein kleines bisschen übrig.' } },
    { soft: 'Noch eine Gewohnheit dazu: Solange du die Zielgeschwindigkeit nicht erreicht hast, trittst du Schritt für Schritt ein wenig kräftiger, bis es genau passt. Nach einer Steigung kommt die Geschwindigkeit schließlich wieder ans Ziel.',
      ks: 'Solange du das Ziel nicht erreicht hast, trittst du immer kräftiger, bis die Lücke null ist.' },
    { soft: 'Noch eine Regel dazu: Das Gehirn entscheidet nur, wie viel Kraft du einsetzen willst; die Beine setzen genau diese Kraft um, und zwar höchstens bis zum Doppelten der Nennkraft, damit nichts zerrt.',
      ks: 'Das Gehirn legt die Kraft fest, die Beine setzen sie um. Die Kraft hat eine Obergrenze, es wird nicht überdreht.',
      gs: { q: 'Du startest aus dem Stand, und die Zielgeschwindigkeit wird plötzlich sehr hoch gesetzt. Mit der Regel „höchstens das Doppelte der Nennkraft“ – was machen die Beine?', o: ['Sie setzen auf einmal ein Vielfaches der Kraft ein – Dutzende Male so viel', 'Sie treten dauernd mit der maximal erlaubten Kraft, und die Geschwindigkeit steigt gleichmäßig', 'Sie treten zuerst gar nicht und warten, bis die Geschwindigkeit da ist'], why: 'Der Abstand zum Ziel ist groß; das Gehirn will mehr Kraft als erlaubt, aber sie wird abgeschnitten. Die Kraft bleibt gleich, also beschleunigt das Rad gleichmäßig und lässt erst kurz vor dem Ziel nach.' } },
    { soft: 'Ein bisschen mehr treten (K<sub>p</sub> groß): schnelle Reaktion, aber leicht übers Ziel hinaus. „Immer kräftiger treten“ zu hastig (T<sub>n</sub> klein): Die Geschwindigkeit schwankt hin und her.',
      ks: 'Zu starkes Treten schießt übers Ziel hinaus. Zu hastiges „immer kräftiger“ schwankt hin und her.' }
  ]);
})();
