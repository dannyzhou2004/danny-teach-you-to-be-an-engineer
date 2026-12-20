/* Soft-Kern „noch weicher“ (Muster: Kapitel 0 und 3): kurze Sätze, mündlich, ohne Formelzeichen, Zahlen durch Vergleiche ersetzt;
   die Namen der Bilder entsprechen der Übersichtstabelle der Startseite. Deckt nur die Soft-Texte ab (soft / misS / gs), nicht den harten Kern. */
(function () {
  const VS = '<b>So liest du die Grafik:</b> Je höher das Wasserrohr, desto größer der Wasserdruck. Die blauen Tropfen sind der Wasserstrom – je schneller sie fließen, desto mehr Wasser.';
  M3D.extra('rl', [
    { soft: VS + '<br>Die Pumpe hebt das linke Rohr auf 24 V Höhe. Öffnet sich das Ventil, fließt das Wasser durch das dünne Rohr (den Widerstand) nach unten. Schließt das Ventil, steht das Wasser sofort.',
      misS: 'Das Wasser wird vom dünnen Rohr nicht „verbraucht“. So viel, wie hineinfließt, fließt auch heraus; verbraucht wird der Druck, der in Wärme übergeht.',
      gs: { q: 'Wie viel Wasser kommt nach dem Durchlauf durch das dünne Rohr zur Pumpe zurück, verglichen mit dem, was sie losgeschickt hat?', o: ['Etwas weniger – ein Teil bleibt im dünnen Rohr', 'Genauso viel; verbraucht wird der Druck, nicht das Wasser', 'Es wird null'], why: 'Das Rohr bildet einen ganzen Kreis: Was hineinfließt, fließt auch wieder heraus. Das Wasser fällt von oben nach unten; abgebaut wird der Druck, der in Wärme übergeht – kein Tropfen geht verloren. Beim Strom ist es genauso.' } },
    { soft: 'Eine Induktivität ist wie ein langes, schweres Wasserrohr. Die Wassersäule hat Trägheit; öffnet sich das Ventil, kann der Durchfluss nur allmählich ansteigen.',
      misS: 'Eine Induktivität staut das Wasser nicht auf – sie lässt den Wasserstrom nur nicht plötzlich anders werden. Ist der Strom stabil, gibt es an ihren beiden Enden keine Druckdifferenz mehr.' },
    { soft: 'Der Wasserstrom schießt gerade kräftig, da schließt du das Ventil hart – <b>Wasserschlag</b>! Der Druck schießt blitzartig extrem hoch, das Ventil kann zerschlagen werden.',
      misS: 'Ist das Ventil zu, hält die Wassersäule nicht sofort an, sondern schießt mit aller Kraft weiter. Wie heftig das wird, hängt davon ab, wie schnell du schließt – nicht vom Druck im Wasserturm.',
      gs: { q: 'Du schließt das Ventil hart, während der Wasserstrom kräftig läuft – was passiert mit dem Rohr hinter dem Ventil?', o: ['Der Druck sinkt langsam auf null', 'Der Druck schießt blitzartig ins Extreme', 'Nichts ändert sich'], why: 'Die lange Wassersäule kann nicht einfach anhalten und schießt mit aller Kraft weiter; der Druck schießt blitzartig ins Extreme. Der Abschnitt, der im Bild aus der Skala schießt und rot wird, ist der Wasserschlag.' } },
    { soft: 'Neben dem Ventil kommt ein kleiner Bypass mit Rückschlagventil dazu. Schließt das Ventil, läuft die Wassersäule über den kleinen Weg aus und kommt langsam zur Ruhe, statt das Ventil zu treffen.',
      gs: { q: 'Mit Bypass – was macht das Wasser im langen Rohr, wenn das Ventil schließt?', o: ['Es bleibt sofort stehen', 'Es nimmt den Bypass und kommt dann langsam zur Ruhe', 'Es fließt sofort rückwärts'], why: 'Die Wassersäule hat Trägheit und bleibt nicht einfach stehen. Ohne Weg zerschlägt sie das Ventil; mit Bypass kreist sie über den kleinen Weg und kommt langsam zur Ruhe.' } },
    { soft: 'Öffne und schließe das Ventil blitzschnell: Die lange Wassersäule kommt nicht hinterher, der Wasserstrom schwankt nur leicht um seinen Mittelwert. Je länger das Ventil offen bleibt, desto mehr Wasser fließt im Mittel.' }
  ]);
  M3D.extra('mech', [{}, {}, { misS: 'Die Spannung bestimmt nicht direkt die Drehzahl. Die Spannung ändert zuerst das Drehmoment; die Drehzahl entsteht, indem die Drehmomentdifferenz langsam beschleunigt, und stellt sich dort ein, wo deine Kraft gleich dem Ziehen des Eimers ist.' }]);
  M3D.extra('bk', [
    { soft: VS + '<br>Der Wasserturm (48 V) speist direkt den Verbraucher. Öffnet und schließt das Ventil, schwankt der Wasserdruck beim Verbraucher mal hoch, mal tief.' },
    { soft: 'Ein langes Rohr soll den Wasserstrom beruhigen. Doch schließt das Ventil, gibt es wieder Wasserschlag.' },
    { soft: 'Ein kleiner Bypass mit Rückschlagventil dazu. Schließt das Ventil, saugt die Wassersäule aus dem Becken darunter und fließt weiter. Der Wasserstrom schwankt nur noch leicht.' },
    { soft: 'Vor den Verbraucher kommt ein Wassertank. Ist mal mehr, mal weniger Wasser da, nimmt der Tank es auf und gibt es wieder ab; der Wasserdruck beim Verbraucher schwankt kaum noch.',
      gs: { q: 'Mit Wassertank – was macht der Durchfluss im langen Rohr?', o: ['Er wird ebenfalls eine ruhige Gerade', 'Er schwankt weiter; die Wellenanteile nimmt der Tank auf und gibt sie wieder ab', 'Er wird stoßweise'], why: 'Der Tank stabilisiert den Wasserdruck beim Verbraucher. Der Durchfluss im langen Rohr schwankt weiter mit dem Öffnen und Schließen des Ventils; was zu viel ist, geht in den Tank, was fehlt, kommt aus ihm.' } },
    { soft: 'Je länger das Ventil offen ist, desto höher steigt das Wasser im Tank. Willst du halb so viel Druck wie im Wasserturm, lass das Ventil die Hälfte der Zeit offen (Tastgrad D = 0.5).' },
    { soft: 'Braucht der Verbraucher nur wenig Wasser, kommt die lange Wassersäule in jeder Periode ganz zum Stillstand und ruht sich kurz aus. Dann steht das Wasser im Tank höher, als die übliche Rechnung ergibt.',
      gs: { q: 'Braucht der Verbraucher nur wenig Wasser – was macht der Wasserstand im Tank?', o: ['Er sinkt auf null', 'Er wird höher, als „Tastgrad D × Wasserturmdruck“ ergibt', 'Er bleibt genauso wie berechnet'], why: 'Die Wassersäule kommt in jeder Periode zum Stillstand und ruht sich aus; dadurch wird das Wasser im Tank sogar höher gedrückt. Bei wenig Verbrauch ist der tatsächliche Druck also höher als üblich berechnet.' } }
  ]);
})();
