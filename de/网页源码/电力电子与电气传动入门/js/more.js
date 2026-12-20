/* chapter list, plans for chapters in progress, glossary */
var More = (function () {
  const ch = [
    { id: 'ch0', n: 0, tr: [['w0', [['Hake „Freilaufdiode“ ab und sieh dir die Spannung am Schalter im Oszilloskop an', 'Im Moment des Abschaltens schießt sie auf etwa 600 V (der Schalter wird durchgeschlagen und begrenzt), der Strom wird hart abgerissen. Hake es wieder an, sind es höchstens etwa 25 V.'], ['Zieh die Schaltfrequenz vom linken Anschlag (20 Hz) langsam auf 2 kHz', 'Der Mittelwert des Stroms bleibt fast gleich (etwa 5,9 A), die Welligkeit sinkt von etwa 12 A auf unter 1 A: Die Frequenz beeinflusst nur die Welligkeit, nicht den Mittelwert.']]], ['w1', [['„PWM-Rechteck“ wählen und den Tastgrad auf 0,25 ziehen', 'Mittelwert 2,5 V, Effektivwert 5 V: Je kleiner der Tastgrad, desto stärker übersteigt der Effektivwert den Mittelwert – desto schlechter für die Erwärmung.']]]], key: [['Der Strom durch eine Induktivität kann nicht springen: Beim Abschalten einer induktiven Last musst du dem Strom einen Weg lassen (Freilaufdiode)', 'w0'], ['Der Mittelwert bestimmt das Motormoment, der Effektivwert die Erwärmung', 'w1'], ['verkettete Spannung = √3 × Strangspannung: 400 V = √3 × 230 V', 'w2']], pre: [], sum: 'Ein Schalter erzeugt fast keine Wärme; die Induktivität glättet das „Ein und Aus“ des Schalters zum Mittelwert; der Strom durch eine Induktivität kann nicht springen, deshalb braucht eine induktive Last eine Freilaufdiode.', sumS: 'Ein schnell schaltender Wasserhahn + ein langes Rohr mit Trägheit = gleichmäßiger mittlerer Durchfluss; bevor du den Hahn schließt, braucht der Wasserstrahl einen Umweg.', t: 'Übersicht und Vorwiederholung', s: 'Induktivitätsstrom, Mittelwert und Effektivwert, Drehstromzeiger', ok: 1 },
    { id: 'ch1', n: 1, tr: [['w1', [['Zieh den Strom langsam von 10 A auf 60 A und schau, wer geringere Durchlassverluste hat', 'Bis etwa 29 A (Schnittpunkt) ist der MOSFET sparsamer, darüber der IGBT.'], ['Zieh die Sperrschichttemperatur auf 150 °C', 'Der Widerstand des MOSFET steigt, der Schnittpunkt wandert von etwa 29 A nach links auf etwa 12 A: Bei Hitze gewinnt der IGBT früher.']]], ['w2', [['Zieh den Steuerwinkel α von 0° auf 150°', 'An der Last bleibt nur ein kleines sinusförmiges Schwänzchen, die mittlere Spannung sinkt von etwa 104 V auf etwa 7 V.']]]], key: [['Vier Bauteile: Welche lassen sich mit dem Gate einschalten, welche mit dem Gate ausschalten?', 'w0'], ['MOSFET wirkt wie ein Widerstand, IGBT wie „Diode + Widerstand“: kleiner Strom → Ersterer, großer Strom → Letzterer', 'w1'], ['Ein Thyristor zündet mit einem Impuls und sperrt erst, wenn der Strom durch Null geht', 'w2']], pre: ['ch0'], sum: 'Bei der Schalterauswahl zählt zweierlei: wie klein der Spannungsabfall im Durchlass ist (Durchlassverluste) und wie schnell geschaltet wird (Schaltverluste); ein Thyristor kann einschalten, aber nicht ausschalten, MOSFET und IGBT lassen sich ein- und ausschalten.', sumS: 'Vier Ventile: Rückschlagventil, Klappe, die sich aufschubsen lässt, zwei Magnetventile. Gute Ventile haben ganz offen wenig Widerstand und schalten schnell.', t: 'Leistungshalbleiter', s: 'Diode, Thyristor, MOSFET, IGBT; Durchlass- und Schaltverluste', ok: 1 },
    { id: 'ch2', n: 2, tr: [['w1', [['Zieh α auf 90°', 'Mittlere Spannung etwa 0: Die positiven und negativen Flächen von u_d sind gleich groß; der Rechteckstrom von Phase a hinkt der Phasenspannung um 90° nach (Grundschwingungs-Verschiebungsfaktor 0).'], ['Zieh α auf 120°', 'Mittlere Spannung etwa −270 V, Leistung negativ: Wechselrichterbetrieb, Energie fließt ins Netz zurück.']]]], key: [['Drehstrombrücke: oben die Phase mit der höchsten Spannung, unten die mit der niedrigsten', 'm3'], ['U_dα = 1,35·U_L·cos α (im deutschen Schrifttum oft 2,34·U_2·cos α)', 'w1'], ['α > 90°: mittlere Spannung wird negativ, Stromrichtung bleibt – Energie fließt ins Netz zurück', 'w1']], pre: ['ch0', 'ch1'], sum: 'Drehstrombrücke: oben die höchste, unten die niedrigste Phase; der Thyristor zündet verzögert um den Winkel α, die mittlere Spannung fällt mit cos α, und bei α > 90° fließt Energie ins Netz zurück.', sumS: 'Die oberen Rückschlagventile wählen das Rohr mit dem höchsten Druck, die unteren das mit dem niedrigsten; der Pförtner öffnet später, dann sinkt die Druckdifferenz – öffnet er zu spät, drückt das nachgelagerte Netz das Wasser zurück.', t: 'Netzgeführte Gleichrichtung', s: 'B2, B6, B6C; Steuerwinkel α; Überlappung bei der Kommutierung', ok: 1 },
    { id: 'ch3', n: 3, tr: [['w0', [['„Tiefsetzsteller“ wählen, Tastgrad 0,5, Laststrom langsam von 5 A auf 1 A ziehen', 'Unter etwa 3 A wird der Betrieb lückend: Der Induktivitätsstrom fällt auf Null und bleibt dort, die Ausgangsspannung steigt von 24 V an.'], ['Last zurück auf 5 A, dann die Induktivität von 100 µH auf etwa 400 µH ziehen', 'Die Welligkeit sinkt von 6 A auf etwa 1,5 A, der kritische Strom von 3 A auf etwa 0,75 A: Je größer die Induktivität, desto schwerer wird der Betrieb lückend.']]]], key: [['Spannungs-Zeit-Fläche → Tiefsetzsteller U_a = D·U_e', 'w0'], ['Hochsetzsteller U_a = U_e/(1 − D)', 'w0'], ['Zu kleine Last führt zu lückendem Betrieb, die Ausgangsspannung liegt dann über dem Formelwert', 'w0']], pre: ['ch0', 'ch1'], sum: 'Im Beharrungszustand ist die Spannungs-Zeit-Fläche der Induktivität ausgeglichen: Tiefsetzsteller U_a = D·U_e, Hochsetzsteller U_a = U_e/(1 − D); im lückenden Betrieb gilt die Formel nicht mehr, die Ausgangsspannung liegt höher.', sumS: 'Schnell schaltendes Ventil + langes Rohr + Tank = einstellbarer, stabiler Druck; der Hochsetzsteller ist eine hydraulische Ramme.', t: 'Gleichstromsteller', s: 'Tiefsetzsteller, Hochsetzsteller, lückender Betrieb, Vierquadrantensteller', ok: 1 },
    { id: 'ch4', n: 4, tr: [['w0', [['Zieh den Modulationsgrad m auf 1,2', 'Der Zustand wechselt in „Übermodulation“: Die Spannung ist nicht mehr proportional zu m (die Simulation liefert etwa 378 V, die Formel 0,612·m·U_d ergibt 343 V – sie gilt nur für m ≤ 1).'], ['Zieh das Pulszahlverhältnis zuerst ganz nach links (9), dann ganz nach rechts (45)', 'Der Oberschwingungsgehalt des Stroms THD sinkt von etwa 7,4 % auf etwa 1,4 %: Die Oberschwingungen werden in höhere Frequenzen geschoben, wo die Induktivität sie leichter herausfiltert.']]]], key: [['Ein Brückenzweig kennt nur „an Plus“ und „an Minus“; die PWM stellt den Mittelwert ein', 'm3'], ['Sinus-Dreieck-Modulation: U_L1 ≈ 0,612·m·U_d', 'w0'], ['Die Raumzeigermodulation holt etwa 15 % mehr Spannung heraus', 'w1']], pre: ['ch3'], sum: 'Jeder Brückenzweig kennt nur „an Plus“ und „an Minus“; die PWM lässt den örtlichen Mittelwert einem Sinus folgen, und die Induktivität des Motors glättet den Strom zum Sinus.', sumS: 'Drei Dreiwegeventile wechseln blitzschnell zwischen Wasserturm und Becken, das Verhältnis folgt langsam einem Sinus – der Wasserstrom im langen Rohr schwankt dann sinusförmig hin und her.', ok: 1, t: 'Wechselrichter', s: 'Zweipunkt-Wechselrichter, PWM-Modulation, Raumzeigermodulation',
      h: 'Ein Zweipunkt-Wechselrichter hat nur 8 Schaltzustände – der Sinus entsteht als „Mittel“', l: 'Bei einem Drehstrom-Wechselrichter ist in jedem Brückenzweig entweder der obere oder der untere Schalter leitend – zusammen gibt es nur 8 Schaltkombinationen. Die Modulation sorgt dafür, dass diese 8 Zustände in jeder Schaltperiode im passenden Verhältnis nacheinander auftreten.',
      p: [['Sinus-Dreieck-Modulation', 'Basis', 'Vergleich von Trägersignal und Modulationssignal erzeugt die PWM; zeigt das Spektrum der Ausgangsspannung und die Wirkung des Modulationsgrads m.'], ['Raumzeigermodulation', 'Fortgeschritten', 'Im Sechseck wird der Soll-Raumzeiger aus zwei benachbarten Grundvektoren zusammengesetzt; die Spannungsausnutzung ist etwa 15 % höher als bei der Sinus-Dreieck-Modulation.'], ['Totzeit und Übermodulation', 'Fortgeschritten', 'Der Spannungsfehler durch die Totzeit (Verriegelungszeit) und die Wellenformen, wenn der Modulationsgrad den linearen Bereich überschreitet.']] },
    { id: 'ch5', n: 5, tr: [['w0', [['Voreingestellt sind Asynchronmaschine + Last mit konstantem Moment: Klick auf „Schnittpunkt 1“ (den bei 660 r/min), dann auf „Störung +80 r/min aufschalten“', 'Die Drehzahl läuft bis 1440 r/min durch: Dieser Schnittpunkt ist instabil. Mit „−80“ bleibt der Motor einfach stehen.'], ['Auf „Ventilator-/Pumpenlast“ wechseln und wieder stören', 'Es bleibt nur ein Schnittpunkt (etwa 1445 r/min), nach der Störung kehrt die Drehzahl an ihren Platz zurück: stabil.']]]], key: [['J·dω/dt = M_M − M_L: Das Momentgefälle bestimmt die Beschleunigung', 'intu'], ['Arbeitspunkt = Schnittpunkt von Motorkennlinie und Lastkennlinie', 'w0'], ['Stabilitätsbedingung: im Schnittpunkt dM_M/dn < dM_L/dn', 'w0']], pre: [], sum: 'J·dω/dt = M_M − M_L: Das Momentgefälle bestimmt die Beschleunigung; der Schnittpunkt der beiden Kennlinien ist der Arbeitspunkt; stabil ist er, wenn die Motorkennlinie dort steiler fällt als die Lastkennlinie.', sumS: 'Ist die Tretkraft größer als der Widerstand, wirst du schneller, bei Gleichheit bleibst du gleich schnell; erst wenn du nach einem Schub von selbst zur alten Geschwindigkeit zurückkommst, ist sie stabil.', ok: 1, t: 'Grundlagen des Antriebs', s: 'Bewegungsgleichung, Lastkennlinien, Vierquadrantenbetrieb, Stabilität',
      h: 'J·dω/dt = M<sub>M</sub> − M<sub>L</sub>: Das Momentgefälle bestimmt die Beschleunigung', l: 'Sind Motormoment und Lastmoment gleich, bleibt die Drehzahl konstant – das ist der Arbeitspunkt. Alle Fragen der Drehzahlstellung und des Bremsens laufen darauf hinaus, die Motorkennlinie so zu ändern, dass sie die Lastkennlinie an der gewünschten Stelle schneidet.',
      p: [['Lastkennlinien und Arbeitspunkt', 'Basis', 'Last mit konstantem Moment, Ventilator-/Pumpenlast, konstante Leistung, potenzielle Last – jeweils im Schnitt mit der Motorkennlinie.'], ['Vierquadrantenbetrieb', 'Basis', 'Motor- und Bremsbetrieb, Vorwärts- und Rückwärtslauf, zusammen mit dem großen Versuchsstand.'], ['Statisches Stabilitätskriterium', 'Fortgeschritten', 'Eine kleine Drehzahlstörung am Schnittpunkt: Wird der Arbeitspunkt zurückgezogen oder läuft er weg?'], ['Getriebeumrechnung', 'Fortgeschritten', 'Moment und Trägheitsmoment der Lastseite auf die Motorwelle umrechnen – und die beste Übersetzung.']] },
    { id: 'ch6', n: 6, tr: [['w0', [['Klick auf „Vorwiderstand 3 Ω“ und sieh dir an, wohin die Leistung rechts geht', 'Der Wirkungsgrad fällt von 93 % auf 73 %: Etwa 20 % der Eingangsleistung werden im Widerstand verheizt, die Drehzahl sinkt von 1398 auf etwa 1090 r/min.'], ['Klick auf „Feldschwächung 70 %“', 'Die Drehzahl steigt auf etwa 1935 r/min, aber der Ankerstrom steigt auf etwa 21 A und übersteigt die 15 A Nennstrom: Bei Feldschwächung musst du die Last verringern.']]]], key: [['E = kΦ·ω, M = kΦ·I: Die Gegenspannung begrenzt den Strom von selbst', 'm3'], ['Spannungsstellung verschiebt die Kennlinie; Vorwiderstand verschwendet Energie; Feldschwächung macht schneller, aber kraftloser', 'w0'], ['Unter der Eckdrehzahl konstantes Moment, darüber konstante Leistung', 'w1']], pre: ['ch5'], sum: 'E = kΦ·ω, M = kΦ·I: Spannungsstellung verschiebt die Kennlinie, Vorwiderstände verschwenden Energie, Feldschwächung macht schneller, aber kraftloser.', sumS: 'Batteriespannung wechseln, bremsen, in den hohen Gang schalten: drei Arten, die Geschwindigkeit zu ändern – nur die Spannung ist bequem und verschwendet nichts.', ok: 1, t: 'Gleichstrommaschine', s: 'Ersatzschaltbild, Drehzahlstellung über die Spannung, Feldschwächung',
      h: 'Unter der Eckdrehzahl Ankerspannung stellen, darüber das Feld schwächen', l: 'Bei der fremderregten Gleichstrommaschine ist das Moment proportional zum Ankerstrom und die induzierte Spannung proportional zur Drehzahl – deshalb ist sie am anschaulichsten zu regeln und der Ausgangspunkt für das Verständnis aller Motorregelungen.',
      p: [['Ersatzschaltbild und n–M-Kennlinie', 'Basis', 'Zieh an Ankerspannung, Ankerwiderstand und Fluss und sieh, wie sich die mechanische Kennlinie verschiebt und neigt.'], ['Drei Arten der Drehzahlstellung im Vergleich', 'Basis', 'Spannung, Vorwiderstand, Feldschwächung: Welche spart Energie, welche ist steif?'], ['Konstante Leistung im Feldschwächbereich', 'Fortgeschritten', 'Über der Eckdrehzahl sinkt die Momentgrenze mit 1/n.'], ['Anlaufvorgang', 'Fortgeschritten', 'Der Anlaufstromstoß beim direkten Anlassen und das Anlassen mit Strombegrenzung.']] },
    { id: 'ch7', n: 7, tr: [['w0', [['Klick auf „Nur P“', 'Nach einer plötzlichen Last kehrt die Drehzahl nicht auf den Sollwert zurück: Die bleibende Regelabweichung ist nicht null.'], ['Erst auf „Einstellung nach BO / SO“ klicken, dann auf „SO + Sollwertfilter“ und das Überschwingen vergleichen', 'Das Überschwingen sinkt von etwa 46 % auf etwa 5 %: Der Sollwertfilter dämpft das Überschwingen, das die PI-Nullstelle verursacht.']]]], key: [['Der Stromregler innen, der Drehzahlregler außen; der innere Kreis muss viel schneller sein', 'intu'], ['P macht die Reaktion schnell, I beseitigt die bleibende Regelabweichung', 'w0'], ['BO überschwingt etwa 4,3 %, SO etwa 43 % (mit Sollwertfilter etwa 8 %)', 'w0']], pre: ['ch6'], sum: 'Der innere Stromkreis muss schnell sein, der äußere Drehzahlkreis darf langsam sein; P sorgt für schnelle Reaktion, I für die endgültige Genauigkeit; der Stromregler wird nach dem Betragsoptimum eingestellt, der Drehzahlregler nach dem Symmetrischen Optimum.', sumS: 'Die Beine (innerer Kreis) müssen viel schneller reagieren als das Auge am Tacho (äußerer Kreis); „so viel nachgeben wie fehlt“ plus „solange es hinkt, weiter nachschieben“ hält die Drehzahl stabil.', ok: 1, t: 'Kaskadenregelung', s: 'Stromregler, Drehzahlregler, Einstellung nach BO und SO',
      h: 'Der Stromregler innen, der Drehzahlregler außen – der innere Kreis muss viel schneller sein als der äußere', l: 'Die Kaskadenregelung zerlegt ein schwierig einzustellendes Problem in zwei leicht einzustellende: Der innere Kreis bringt den Strom (also das Moment) auf Kurs, der äußere nutzt ihn, um die Drehzahl zu regeln.',
      p: [['PI-Regler anschaulich', 'Basis', 'P macht die Reaktion schneller, I beseitigt die bleibende Regelabweichung – zieh und sieh, wie beide zusammenwirken.'], ['Sprungantwort und plötzliche Last', 'Basis', 'Erst springt der Drehzahlsollwert, dann kommt eine Last dazu: Sieh dir den Drehzahleinbruch und die Erholung an.'], ['Einstellung nach BO / SO', 'Fortgeschritten', 'Stromregler nach dem Betragsoptimum, Drehzahlregler nach dem Symmetrischen Optimum – und die Wirkung des Sollwertfilters.']] },
    { id: 'ch8', n: 8, tr: [['w0', [['„Dreiphasig unsymmetrisch“ wählen und die Amplitude des Stroms in L2 auf 0 ziehen', 'Die Spitze des Summenzeigers beschreibt statt eines Kreises eine Ellipse: Das Feld dreht ungleichmäßig und ändert auch seine Größe.'], ['Zurück auf „Dreiphasig symmetrisch“, dann „Phasenfolge umkehren“ anhaken', 'Der rote Summenzeiger dreht in die andere Richtung.']]]], key: [['Drei Phasenströme + drei Wicklungen = ein Drehfeld konstanter Amplitude', 'm3'], ['Synchrone Drehzahl n_s = 60·f/p; zwei Phasen tauschen kehrt die Richtung um', 'm3'], ['Nach der Park-Transformation werden Wechselgrößen zu Gleichgrößen', 'w1']], pre: ['ch0'], sum: 'Drei Spulen, die nur ein Wechselfeld erzeugen könnten, sind räumlich und zeitlich um 120° versetzt und ergeben zusammen ein Drehfeld konstanter Amplitude: n_s = 60·f/p.', sumS: 'Drei Reihen von Zuschauern stehen nacheinander auf, niemand verlässt seinen Platz – und trotzdem läuft die La-Ola-Welle rund um das Stadion.', ok: 1, t: 'Drehfeld und Raumzeiger', s: 'Drehfeld aus drei Phasen, Clarke-/Park-Transformation',
      h: 'Drei Phasenströme ergeben einen rotierenden Zeiger', l: 'Drei räumlich um 120° versetzte Wicklungen, die von zeitlich um 120° versetzten Strömen durchflossen werden, erzeugen eine resultierende Durchflutung, die mit synchroner Drehzahl umläuft. Der Raumzeiger fasst die drei Phasengrößen zu einer komplexen Zahl zusammen – das ist die Sprache aller späteren Wechselstrom-Motorregelungen.',
      p: [['Animation des Drehfelds', 'Basis', 'Drei Phasenströme und die resultierende Durchflutung; bei Unsymmetrie wird die Bahn zur Ellipse.'], ['Raumzeiger', 'Fortgeschritten', 'Von drei Phasengrößen zu einem Zeiger in der komplexen Ebene.'], ['Clarke-/Park-Transformation', 'Fortgeschritten', 'abc → αβ → dq: Im mitlaufenden Koordinatensystem werden Wechselgrößen zu Gleichgrößen.']] },
    { id: 'ch9', n: 9, tr: [['w0', [['Im Modus „Frequenz ändern“ die Frequenz auf 25 Hz ziehen', 'Die ganze Kennlinie verschiebt sich nach unten, die synchrone Drehzahl ist 750 r/min, das Kippmoment bleibt gleich.'], ['Frequenz auf 10 Hz ziehen, dann „Spannungsanhebung bei kleiner Frequenz“ abhaken', 'Das Kippmoment fällt von 180 N·m auf etwa 126 N·m: Bei kleiner Frequenz darf man den Spannungsabfall am Statorwiderstand nicht vernachlässigen.']]]], key: [['Schlupf s = (n_s − n)/n_s: Ohne Schlupf kein Moment', 'm3'], ['Kloss-Kennlinie: Das Kippmoment hängt nicht vom Läuferwiderstand ab, nur von (U/f)²', 'w0'], ['Frequenzumstellung verschiebt die ganze Kennlinie – die beste Art der Drehzahlstellung', 'w0']], pre: ['ch8', 'ch5'], sum: 'Ohne Schlupf kein Moment: Je größer die Last, desto größer der Schlupf, und über dem Kippmoment kippt der Motor; die Frequenzstellung verschiebt die ganze Kennlinie.', sumS: 'Ein Segelboot ist immer etwas langsamer als der Wind, je schwerer die Fracht, desto langsamer, und desto größer die Kraft am Segel; zu schwer und es kentert. Den Wind ändern (Frequenzumrichter) ist die beste Methode der Drehzahlstellung.', ok: 1, t: 'Asynchronmaschine', s: 'Kloss-Formel, U/f-Steuerung, feldorientierte Regelung',
      h: 'Der Schlupf bestimmt das Moment', l: 'Der Läufer der Asynchronmaschine (Käfigläufer) kann dem Drehfeld nicht ganz folgen; durch dieses „Zurückbleiben“ werden im Läufer Ströme induziert und Moment erzeugt. Je größer das Zurückbleiben, desto größer das Moment – bis zum Kippmoment.',
      p: [['Kloss-Kennlinie', 'Basis', 'M/M<sub>K</sub> = 2/(s/s<sub>K</sub> + s<sub>K</sub>/s); zieh am Läuferwiderstand und sieh, wie der Kippschlupf wandert, das Kippmoment aber gleich bleibt.'], ['U/f-Steuerung', 'Basis', 'Kennlinienschar: unter der Grundfrequenz konstantes U/f, darüber Feldschwächung.'], ['Ersatzschaltbild und Leistungsfluss', 'Fortgeschritten', 'Von der Eingangsleistung über die Luftspaltleistung zu Läuferkupferverlusten und mechanischer Leistung.'], ['Feldorientierte Regelung', 'Fortgeschritten', 'Vergleich mit der U/f-Steuerung bei plötzlicher Last: Wie reagiert das Moment?']] },
    { id: 'ch10', n: 10, tr: [['w0', [['Zieh die Zwischenkreisspannung von 300 V auf 450 V', 'Die Eckdrehzahl steigt von etwa 2900 r/min auf etwa 4400 r/min: Je höher die Spannung, desto breiter der Bereich mit konstantem Moment.']]]], key: [['Synchroner Lauf: Überschreitet der Polradwinkel δ 90°, fällt der Motor außer Tritt', 'm3'], ['i_q erzeugt das Moment: M = 1,5·p·ψ_PM·i_q', 'm3'], ['Negatives i_d schwächt das Feld: Über der Eckdrehzahl sinkt das Moment, die Leistung bleibt etwa gleich', 'w0']], pre: ['ch8', 'ch9'], sum: 'Der Rotormagnet wird vom Drehfeld im Gleichtakt mitgezogen; i_q erzeugt das Moment, negatives i_d schwächt das Feld; über einem Polradwinkel von 90° fällt der Motor außer Tritt.', sumS: 'Ein Hund läuft am Seil im Gleichtakt mit: Zieht man seitlich, kostet es am wenigsten Kraft; zieht man zu schräg, reißt er sich los; läuft es zu schnell, musst du das Seil etwas zurückziehen, damit er folgen kann.', ok: 1, t: 'Permanenterregte Synchronmaschine', s: 'dq-Modell, Moment-Drehzahl-Hüllkurve, Feldschwächung',
      h: 'i<sub>q</sub> erzeugt das Moment, negatives i<sub>d</sub> dient der Feldschwächung', l: 'Im dq-Koordinatensystem verhält sich die permanenterregte Synchronmaschine (PMSM) wie eine Gleichstrommaschine: Der q-Achsenstrom steuert das Moment, der d-Achsenstrom das Feld. Steigt die Drehzahl an die Spannungsgrenze, kann man nur noch negativen d-Achsenstrom einspeisen, um einen Teil des Permanentmagnetflusses „aufzuheben“.',
      p: [['Moment-Drehzahl-Hüllkurve', 'Basis', 'Bereich mit konstantem Moment und Bereich mit konstanter Leistung sowie die Grenze dazwischen.'], ['Stromkreis und Spannungsellipse in der dq-Ebene', 'Fortgeschritten', 'Bei steigender Drehzahl schrumpft die Spannungsellipse, der Arbeitspunkt wird in Richtung negatives i<sub>d</sub> gedrängt.']] }
  ];

  function soon(id) {
    const c = ch.find(x => x.id === id); if (!c) return;
    document.getElementById('soonK').textContent = 'Kapitel ' + c.n + ' · ' + c.t + ' (in Arbeit)';
    document.getElementById('soonH').innerHTML = c.h;
    document.getElementById('soonL').textContent = c.l;
    document.getElementById('soonP').innerHTML = c.p.map(p => `<div><b>${p[0]}<span class="tag ${p[1] === 'Basis' ? 'b' : 'a'}">${p[1]}</span></b>${p[2]}</div>`).join('');
  }

  const terms = [
    ['Freilaufdiode', 'Freilaufdiode', 'freewheeling diode', 0],
    ['Zeitkonstante', 'Zeitkonstante', 'time constant', 0],
    ['Effektivwert', 'Effektivwert', 'RMS value', 0],
    ['verkettete Spannung / Strangspannung', 'verkettete Spannung / Strangspannung', 'line / phase voltage', 0],
    ['Leistungshalbleiter', 'Leistungshalbleiter', 'power semiconductor', 1],
    ['Thyristor', 'Thyristor', 'thyristor (SCR)', 1],
    ['Gate', 'Gate', 'gate', 1],
    ['Durchlassverluste', 'Durchlassverluste', 'conduction losses', 1],
    ['Schaltverluste', 'Schaltverluste', 'switching losses', 1],
    ['Schaltfrequenz', 'Schaltfrequenz', 'switching frequency', 1],
    ['Sperrspannung', 'Sperrspannung', 'blocking voltage', 1],
    ['netzgeführter Stromrichter', 'netzgeführter Stromrichter', 'line-commutated converter', 2],
    ['Steuerwinkel', 'Steuerwinkel', 'firing (delay) angle', 2],
    ['Kommutierung', 'Kommutierung', 'commutation', 2],
    ['Überlappungswinkel', 'Überlappungswinkel', 'overlap angle', 2],
    ['ideelle Leerlaufgleichspannung', 'ideelle Leerlaufgleichspannung', 'ideal no-load DC voltage', 2],
    ['Gleichrichterbetrieb', 'Gleichrichterbetrieb', 'rectifier operation', 2],
    ['Wechselrichterbetrieb', 'Wechselrichterbetrieb', 'inverter operation', 2],
    ['Wechselrichterkippen (Kommutierungsversagen)', 'Wechselrichterkippen', 'commutation failure', 2],
    ['Verschiebungsfaktor der Grundschwingung', 'Verschiebungsfaktor', 'displacement factor', 2],
    ['Netzrückwirkungen, Oberschwingungen', 'Netzrückwirkungen, Oberschwingungen', 'line harmonics', 2],
    ['Gleichstromsteller', 'Gleichstromsteller', 'DC chopper, DC–DC converter', 3],
    ['Tiefsetzsteller', 'Tiefsetzsteller', 'buck converter', 3],
    ['Hochsetzsteller', 'Hochsetzsteller', 'boost converter', 3],
    ['Tastgrad', 'Tastgrad', 'duty cycle', 3],
    ['lückender Betrieb', 'lückender Betrieb', 'discontinuous conduction (DCM)', 3],
    ['Spannungs-Zeit-Flächen-Gleichgewicht', 'Spannungs-Zeit-Flächen-Gleichgewicht', 'volt-second balance', 3],
    ['Vierquadrantensteller (H-Brücke)', 'Vierquadrantensteller', 'four-quadrant chopper, H-bridge', 3],
    ['Zwischenkreis', 'Zwischenkreis', 'DC link', 3],
    ['Bremschopper / Bremswiderstand', 'Bremschopper / Bremswiderstand', 'brake chopper / braking resistor', 3],
    ['Wechselrichter', 'Wechselrichter', 'inverter', 4],
    ['Raumzeigermodulation', 'Raumzeigermodulation', 'space vector modulation', 4],
    ['Totzeit, Verriegelungszeit', 'Totzeit, Verriegelungszeit', 'dead time', 4],
    ['Bewegungsgleichung', 'Bewegungsgleichung', 'equation of motion', 5],
    ['Lastmoment', 'Lastmoment', 'load torque', 5],
    ['Trägheitsmoment', 'Trägheitsmoment', 'moment of inertia', 5],
    ['Gleichstrommaschine', 'Gleichstrommaschine', 'DC machine', 6],
    ['fremderregt', 'fremderregt', 'separately excited', 6],
    ['Anker', 'Anker', 'armature', 6],
    ['Feldschwächung', 'Feldschwächung', 'field weakening', 6],
    ['Kaskadenregelung', 'Kaskadenregelung', 'cascade control', 7],
    ['Betragsoptimum (BO)', 'Betragsoptimum (BO)', 'modulus optimum', 7],
    ['Symmetrisches Optimum (SO)', 'Symmetrisches Optimum (SO)', 'symmetrical optimum', 7],
    ['Raumzeiger', 'Raumzeiger', 'space vector', 8],
    ['Drehfeld', 'Drehfeld', 'rotating field', 8],
    ['Asynchronmaschine', 'Asynchronmaschine', 'induction machine', 9],
    ['Schlupf', 'Schlupf', 'slip', 9],
    ['Kippmoment / Kippschlupf', 'Kippmoment / Kippschlupf', 'breakdown torque / slip', 9],
    ['feldorientierte Regelung', 'feldorientierte Regelung', 'field-oriented control', 9],
    ['permanenterregte Synchronmaschine', 'permanenterregte Synchronmaschine', 'PM synchronous machine (PMSM)', 10],
    ['Wechselrichterwinkel β = π − α', 'β = 180° − α (im deutschen Schrifttum selten eigens benannt, oft direkt α)', 'advance angle', 2],
    ['Pulszahlverhältnis / Modulationsgrad', 'Pulszahl / Modulationsgrad', 'frequency ratio / modulation index', 4],
    ['Übermodulation', 'Übermodulation', 'overmodulation', 4],
    ['statische Drehzahlabweichung / Stellbereich', 'statische Drehzahlabweichung / Stellbereich', 'speed regulation / speed range', 6],
    ['Ankerstellbereich / Feldschwächbereich', 'Ankerstellbereich / Feldschwächbereich', 'constant-torque / constant-power region', 6],
    ['Betragsoptimum / Symmetrisches Optimum', 'Betragsoptimum / Symmetrisches Optimum', 'modulus / symmetrical optimum', 7],
    ['Sollwertglättung', 'Sollwertglättung', 'reference prefilter', 7],
    ['Clarke- / Park-Transformation (3s/2s, 2s/2r)', 'Clarke- / Park-Transformation', 'Clarke / Park transform', 8],
    ['Kloss\'sche Formel (praktische Form der mechanischen Kennlinie)', 'Kloss\'sche Formel', 'Kloss formula', 9],
    ['Stern-Dreieck-Anlauf', 'Stern-Dreieck-Anlauf', 'star-delta starting', 9],
    ['MTPA (maximales Moment pro Ampere)', 'MTPA', 'maximum torque per ampere (MTPA)', 10],
    ['Oberflächen- / vergrabene Magnete', 'Oberflächen- / vergrabene Magnete', 'surface-mounted / interior PM', 10]
  ];
  const syms = [
    ['Drehmoment', 'M', 'T', 'M'],
    ['Drehzahl', 'n (1/min)', 'n oder ω<sub>m</sub> (rad/s)', 'n, Umrechnung mit ω = 2πn/60'],
    ['Ankerspannung / -strom', 'U<sub>A</sub>, I<sub>A</sub>', 'V<sub>a</sub>, I<sub>a</sub>', 'U<sub>A</sub>, I<sub>A</sub>'],
    ['Eingangs- / Ausgangsspannung des Stellers', 'U<sub>e</sub> / U<sub>a</sub> (Eingang / Ausgang)', 'V<sub>in</sub> / V<sub>out</sub>', 'U<sub>e</sub> / U<sub>a</sub> (Achtung: andere Groß-/Kleinschreibung als Anker U<sub>A</sub>)'],
    ['Tastgrad', 'a oder D', 'D', 'D'],
    ['Flussverkettung', 'ψ', 'λ', 'ψ'],
    ['Trägheitsmoment', 'J (in manchen Büchern Θ)', 'J', 'J'],
    ['verkettete Spannung', 'U<sub>L</sub>, U<sub>verk</sub>', 'V<sub>LL</sub>', 'U<sub>L</sub>'],
    ['Gleichspannung / -strom', 'U<sub>d</sub>, I<sub>d</sub>', 'V<sub>d</sub>, I<sub>d</sub>', 'U<sub>d</sub>, I<sub>d</sub>'],
    ['Steuerwinkel', 'α', 'α', 'α']
  ];

  App.def('terms', () => {
    const tt = document.getElementById('tt'), q = document.getElementById('tq');
    const name = n => n === 0 ? 'Kapitel 0' : 'Kapitel ' + n + '';
    const draw = () => {
      const s = q.value.trim().toLowerCase();
      const rows = terms.filter(t => !s || t.slice(0, 3).some(x => x.toLowerCase().includes(s))).sort((a, b) => a[3] - b[3]);
      tt.innerHTML = '<thead><tr><th>Begriff</th><th>Deutsch</th><th>Englisch</th><th>Kapitel</th></tr></thead><tbody>' +
        (rows.length ? rows.map(t => `<tr><td>${t[0]}</td><td>${t[1]}</td><td>${t[2]}</td><td>${name(t[3])}</td></tr>`).join('') : '<tr><td colspan="4">Nichts gefunden – versuch es mit einer anderen Schreibweise.</td></tr>') + '</tbody>';
    };
    q.addEventListener('input', draw); draw();
    document.getElementById('ts').innerHTML = '<thead><tr><th>Größe</th><th>Üblich in deutschen Büchern</th><th>Üblich in englischsprachigen Büchern</th><th>Schreibweise hier</th></tr></thead><tbody>' +
      syms.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') + '</tbody>';
  });

  const DONE = () => { try { return JSON.parse(localStorage.getItem('leea.done') || '{}'); } catch (e) { return {}; } };
  const setDone = id => { try { const d = DONE(); d[id] = 1; localStorage.setItem('leea.done', JSON.stringify(d)); } catch (e) { } marks(); };
  function marks() {
    const d = DONE();
    document.querySelectorAll('#nav a').forEach(a => { const id = a.getAttribute('href').slice(1); a.classList.toggle('done', !!d[id]); });
    document.querySelectorAll('#hRoute a').forEach(a => { const id = a.getAttribute('href').slice(1); a.classList.toggle('done', !!d[id]); });
  }
  const sb = t => t.replace(/([A-Za-zα-ωΦΨ])_([A-Za-z0-9α]+)/g, '$1<sub>$2</sub>');
  function target(sec, t) {
    if (t === 'm3') return sec.querySelector('[id^=m3-]');
    if (t === 'intu') return sec.querySelector('.intu');
    return sec.querySelectorAll('.w')[+t.slice(1)];
  }
  function decorate(id) {
    const sec = document.getElementById('v-' + id); if (!sec || sec.dataset.dec) return; sec.dataset.dec = '1';
    const c = ch.find(x => x.id === id);
    if (c && c.ok) {
      const lede = sec.querySelector('.lede'), has3d = !!sec.querySelector('[id^=m3-]');
      /* fold advanced widgets */
      sec.querySelectorAll('.w.adv').forEach(w => {
        w.classList.add('fold');
        const b = document.createElement('button'); b.type = 'button'; b.className = 'foldbtn';
        b.innerHTML = 'Fortgeschritten – beim ersten Lernen darfst du das überspringen <b>Aufklappen ▾</b>';
        b.addEventListener('click', () => { w.classList.toggle('fold'); b.innerHTML = w.classList.contains('fold') ? 'Fortgeschritten – beim ersten Lernen darfst du das überspringen <b>Aufklappen ▾</b>' : '<b>Zuklappen ▴</b>'; });
        w.querySelector('h3').after(b);
      });
      /* key points */
      const kb = document.createElement('div'); kb.className = 'keys';
      kb.innerHTML = '<h3>Die 3 Kernpunkte dieses Kapitels</h3><ol>' + c.key.map((k, i) => { const el = target(sec, k[1]); const adv = el && el.classList.contains('adv'); return `<li class="${adv ? 'hard' : ''}"><button type="button" data-k="${i}">${sb(k[0])}</button></li>` + (adv ? `<li class="soft">${sb(k[0])}<span class="cap">(im Hard-Core gibt es die passende Fortgeschrittenen-Grafik)</span></li>` : ''); }).join('') + '</ol>';
      kb.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; const el = target(sec, c.key[+b.dataset.k][1]); if (!el) return; if (el.classList.contains('fold')) el.querySelector('.foldbtn').click(); el.scrollIntoView({ behavior: App.reduced ? 'auto' : 'smooth', block: 'start' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); });
      c.key.forEach(k => { const el = target(sec, k[1]); if (el && el.classList.contains('w') && !el.querySelector('.tag.k')) el.querySelector('h3').insertAdjacentHTML('beforeend', '<span class="tag k">★ Kernpunkt</span>'); });
      const g = document.createElement('div'); g.className = 'guide';
      g.innerHTML = `<p><b>So lernst du dieses Kapitel:</b>${has3d ? '① Schau dir zuerst die 3D-Erklärung unten an und klick dich mit ▶ Schritt für Schritt vorwärts (jeder Schritt bringt nur eine neue Sache dazu); ② ' : '① '}Zieh an den Interaktiven Grafiken mit <span class="tag k">★ Kernpunkt</span> und prüfe dein Verständnis; ${has3d ? '③' : '②'} mach zum Schluss 3 Selbsttestfragen – alle richtig, dann hast du es geschafft.<span class="soft">Bei Begriffen mit blauer gestrichelter Linie reicht ein Klick für eine einfache Erklärung.</span><span class="hard">Begriffe mit blauer gestrichelter Linie lassen sich zum Nachlesen anklicken; Fortgeschrittenes ist standardmäßig eingeklappt.</span></p>` +
        (c.pre && c.pre.length ? `<p class="pre"><b>Leichter wird es, wenn du das vorher angesehen hast:</b>${c.pre.map(x => { const d = ch.find(y => y.id === x); return `<a href="#${x}">Kapitel ${d.n} ${d.t}</a>`; }).join(' ')}</p>` : '');
      if (lede) { lede.after(g); g.after(kb); }
      (c.tr || []).forEach(([t, list]) => { const el = target(sec, t); if (!el) return; const d = document.createElement('div'); d.className = 'trybox'; d.innerHTML = '<b>Probier es aus: Erst raten, dann selbst machen, am Ende die Lösung aufklappen</b><ol class="tasks">' + list.map(x => `<li>${sb(x[0])}<details><summary>Was du sehen solltest</summary>${sb(x[1])}</details></li>`).join('') + '</ol>'; el.appendChild(d); });
      const q = sec.querySelector('.quiz');
      if (q && c.sum) { const sm = document.createElement('div'); sm.className = 'sum'; sm.innerHTML = `<p class="hard"><b>Merksatz:</b>${sb(c.sum)}</p><p class="soft"><b>Merksatz:</b>${sb(c.sumS || c.sum)}</p>`; q.before(sm); }
      if (q) {
        const i = ch.indexOf(c), prev = ch[i - 1], next = ch[i + 1];
        const done = document.createElement('p'); done.className = 'qdone'; done.hidden = !DONE()[id]; done.innerHTML = '✓ Selbsttest des Kapitels komplett richtig – als gelernt vermerkt.' + (next ? `<a href="#${next.id}">Weiter mit Kapitel ${next.n} ${next.t} →</a>` : '<a href="#cheat">Zur Formelsammlung →</a>');
        q.appendChild(done);
        q.addEventListener('quizdone', () => { setDone(id); done.hidden = false; });
        const nv = document.createElement('div'); nv.className = 'chnav';
        nv.innerHTML = (prev ? `<a href="#${prev.id}">← Kapitel ${prev.n} ${prev.t}</a>` : '<a href="#home">← Startseite</a>') + (next ? `<a href="#${next.id}">Kapitel ${next.n} ${next.t} →</a>` : '<a href="#cheat">Formelsammlung →</a>');
        q.after(nv);
      }
    }
    if (window.Gloss) Gloss.link(sec);
    marks();
  }
  return { ch, soon, decorate, marks };
})();
