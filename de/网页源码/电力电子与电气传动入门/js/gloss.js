/* Clickable terms: plain-language definitions, auto-linked in text blocks (first occurrence per block). Blue dashed = clickable. */
var Gloss = (function () {
  /* [names (first = title), plain definition, Deutsch, English, chapter] */
  const D = [
    [['Spannung'], 'Der „Druckunterschied“, der Ladungen zwischen zwei Punkten antreibt; Einheit Volt (V). Auf der 3D-Platine ist er der Höhenunterschied zwischen zwei Leitungen.', 'Spannung', 'voltage', 0],
    [['Strom'], 'Die Ladungsmenge, die pro Sekunde durch einen Leiterquerschnitt fließt; Einheit Ampere (A). Auf der 3D-Platine ist er die Fließgeschwindigkeit der gelben Kugeln.', 'Strom', 'current', 0],
    [['Widerstand'], 'Ein Bauteil, das den Strom hemmt und elektrische Energie in Wärme umwandelt. Ohmsches Gesetz: Spannung = Widerstand × Strom.', 'Widerstand', 'resistor', 0],
    [['Induktivität'], 'Eine Spule aus vielen Windungen. Ändert sich der Strom, entsteht an ihr die Spannung u = L·di/dt; sie lässt den Strom nicht springen, wie eine Wassersäule mit Trägheit.', 'Induktivität', 'inductor', 0],
    [['Kondensator'], 'Zwei getrennte Platten, die Ladung speichern. Er lässt die Spannung nicht springen und wird oft zum Stabilisieren der Spannung benutzt, wie ein Wasserbehälter.', 'Kondensator', 'capacitor', 0],
    [['Zeitkonstante'], 'Das Maß dafür, wie „schnell“ eine Schaltung reagiert. Im RL-Kreis gilt τ = L/R: Nach einem τ ist etwa 63 % der Änderung geschafft, nach 5τ ist der Vorgang im Wesentlichen beendet.', 'Zeitkonstante', 'time constant', 0],
    [['Mittelwert'], 'Die mittlere Höhe von Spannung oder Strom in einer Periode. Das Motordrehmoment und die Gleichspannung am Kondensator richten sich nach dem Mittelwert.', 'Mittelwert', 'average value', 0],
    [['Effektivwert'], 'Der äquivalente Gleichstromwert, der dieselbe Erwärmung erzeugt (RMS). Widerstände und Leitungen werden nach dem Effektivwert beurteilt.', 'Effektivwert', 'RMS value', 0],
    [['Tastgrad'], 'Der Anteil einer Periode, in der der Schalter „ein“ ist; zwischen 0 und 1, oft als D geschrieben.', 'Tastgrad', 'duty cycle', 3],
    [['Schaltfrequenz'], 'Wie oft sich der Schalter pro Sekunde öffnet und schließt. Höher heißt: ruhigerer Strom, aber größere Schaltverluste.', 'Schaltfrequenz', 'switching frequency', 1],
    [['Strangspannung'], 'Die Spannung jeder Phase gegen den Sternpunkt. Das deutsche Hausnetz hat 230 V (Effektivwert).', 'Strangspannung', 'phase voltage', 0],
    [['verkettete Spannung'], 'Die Spannung zwischen zwei Phasen; sie ist √3-mal die Strangspannung: 400 V.', 'verkettete Spannung', 'line voltage', 0],
    [['Drehstrom', 'Dreiphasenstrom'], 'Wechselstrom in drei Phasen, um ein Drittel einer Periode (120°) gegeneinander versetzt. Die Summe der drei Phasen liefert gleichmäßige Leistung und kann ein Drehfeld erzeugen.', 'Drehstrom', 'three-phase', 0],
    [['Sternpunkt'], 'Der gemeinsame Verbindungspunkt der drei Phasen einer Quelle oder einer Sternwicklung; sein Potenzial liegt bei etwa 0.', 'Sternpunkt', 'neutral point', 2],
    [['Freilaufdiode'], 'Eine Diode, die antiparallel zur induktiven Last liegt. Beim Öffnen des Schalters lässt sie dem Induktivitätsstrom einen Weg und verhindert Spannungsspitzen.', 'Freilaufdiode', 'freewheeling diode', 0],
    [['Spannungsspitze', 'Spitze'], 'Die sehr hohe Spannung, die entsteht, wenn ein Induktivitätsstrom abrupt abgeschnitten wird; sie kann den Schalter durchschlagen.', 'Spannungsspitze', 'voltage spike', 0],
    [['Diode'], 'Ein Bauteil, das Strom nur in einer Richtung durchlässt: in Vorwärtsrichtung leitend (ca. 0.7 V Abfall), in Sperrrichtung sperrend. Wie ein Rückschlagventil.', 'Diode', 'diode', 1],
    [['Thyristor'], 'Ein Gate-Impuls schaltet ihn ein, danach bleibt er selbstständig leitend und schaltet erst ab, wenn der Strom auf null gefallen ist. Wie eine Klapptür, die nach einem Stoß offen bleibt und erst bei stillstehendem Wasser zufällt.', 'Thyristor', 'thyristor', 1],
    [['MOSFET'], 'Ein Schalter, der über die Gate-Spannung ein- und ausgeschaltet wird. Im leitenden Zustand verhält er sich wie ein kleiner Widerstand, schaltet sehr schnell und eignet sich für niedrige bis mittlere Spannungen.', 'MOSFET', 'MOSFET', 1],
    [['IGBT'], 'Ein Hochleistungsschalter, der über die Gate-Spannung gesteuert wird; leitend ähnelt er „Diode + kleiner Widerstand“ und eignet sich für hohe Spannungen und große Ströme.', 'IGBT', 'IGBT', 1],
    [['Gate'], 'Der „Steueranschluss“ am Schaltelement, über den Ein- und Ausschalten gesteuert wird.', 'Gate', 'gate', 1],
    [['Durchlassverluste'], 'Die Wärme, die durch den kleinen Spannungsabfall entsteht, während der Schalter leitet und Strom durch ihn fließt.', 'Durchlassverluste', 'conduction losses', 1],
    [['Schaltverluste'], 'Die Wärme, die im Augenblick des Umschaltens entsteht, weil Spannung und Strom gleichzeitig nicht null sind. Je häufiger geschaltet wird, desto größer sind sie.', 'Schaltverluste', 'switching losses', 1],
    [['Sperrschichttemperatur'], 'Die Temperatur im Inneren des Halbleiterchips; sie ist die eigentliche Grenze des Bauteils, meist 150–175 °C.', 'Sperrschichttemperatur', 'junction temperature', 1],
    [['Gleichrichtung'], 'Wechselspannung in Gleichspannung umwandeln.', 'Gleichrichtung', 'rectification', 2],
    [['Zwischenkreis', 'Gleichstrombus'], 'Der Gleichspannungs-„Bus“ im Umrichter: ein positiver und ein negativer Leiter, aus denen sich alle anderen Teile versorgen.', 'Zwischenkreis', 'DC link', 2],
    [['Steuerwinkel'], 'Um wie viel Grad der Thyristor später als der natürliche Zündzeitpunkt gezündet wird. Je größer α, desto niedriger die mittlere Gleichspannung.', 'Steuerwinkel', 'firing angle', 2],
    [['Kommutierung'], 'Der Vorgang, bei dem der Strom von einem Ventil auf ein anderes übergeht.', 'Kommutierung', 'commutation', 2],
    [['Überlappungswinkel'], 'Weil das Netz Induktivitäten hat, läuft die Kommutierung nicht momentan ab; der Winkel, um den zwei Phasen gleichzeitig leiten.', 'Überlappungswinkel', 'overlap angle', 2],
    [['Wechselrichterbetrieb'], 'Für α > 90° wird die mittlere Gleichspannung negativ, und Energie fließt von der Gleichstromseite zurück ins Netz.', 'Wechselrichterbetrieb', 'inverter operation', 2],
    [['Welligkeit'], 'Die Schwankung, die einer Gleichspannung oder einem Gleichstrom überlagert ist.', 'Welligkeit', 'ripple', 2],
    [['Oberschwingung'], 'Eine Sinuskomponente, deren Frequenz ein ganzzahliges Vielfaches der Grundschwingung ist. Jede nichtsinusförmige Kurve lässt sich in Grundschwingung + Oberschwingungen zerlegen.', 'Oberschwingung', 'harmonic', 2],
    [['Verschiebungsfaktor', 'Leistungsfaktor'], 'Ein Maß dafür, um welchen Winkel der Strom hinter der Spannung zurückbleibt; je näher cos φ an 1, desto besser. Je kleiner er ist, desto mehr Blindleistung muss das Netz zusätzlich liefern.', 'Verschiebungsfaktor', 'displacement factor', 2],
    [['Tiefsetzsteller'], 'Eine Gleichspannung mit einem Schalter „herunterschneiden“: U_a = D·U_e.', 'Tiefsetzsteller', 'buck converter', 3],
    [['Hochsetzsteller'], 'Mit dem „Schwung“ der Induktivität die Gleichspannung anheben: U_a = U_e/(1 − D).', 'Hochsetzsteller', 'boost converter', 3],
    [['Gleichstromsteller', 'Steller'], 'Eine Schaltung, die mit einem Schalter aus einer Gleichspannung eine andere Gleichspannung macht.', 'Gleichstromsteller', 'DC chopper', 3],
    [['Spannungs-Zeit-Fläche'], 'Im stationären Zustand ist die „hineingepumpte“ Spannungs-Zeit-Fläche der Induktivität pro Periode gleich der „herausgelassenen“. Fast alle Stellerformeln werden daraus hergeleitet.', 'Spannungs-Zeit-Fläche', 'volt-second balance', 3],
    [['lückender Betrieb'], 'Der Induktivitätsstrom fällt in jeder Periode auf null und bleibt eine Weile dort. Dann hängt die Ausgangsspannung nicht mehr allein vom Tastgrad ab.', 'lückender Betrieb', 'discontinuous conduction', 3],
    [['Vierquadrantensteller', 'H-Brücke'], 'Eine Brücke aus vier Schaltern, die an die Last positive oder negative Spannung anlegen kann und den Strom in beide Richtungen fließen lässt: Betrieb in allen vier Quadranten möglich.', 'Vierquadrantensteller', 'H-bridge', 3],
    [['Bremswiderstand'], 'Ein Widerstand, der die Rückspeiseenergie des Motors in Wärme umwandelt, wenn sie nicht ins Netz zurückgespeist werden kann.', 'Bremswiderstand', 'braking resistor', 3],
    [['Wechselrichter'], 'Eine Schaltung, die Gleichspannung in Wechselspannung umwandelt.', 'Wechselrichter', 'inverter', 4],
    [['Brückenzweig'], 'Ein „Bein“ aus zwei in Reihe geschalteten Schaltern; sein Mittelpunkt ist der Ausgang. Beide Schalter dürfen niemals gleichzeitig leiten.', 'Brückenzweig', 'bridge leg', 4],
    [['Pulsweitenmodulation', 'PWM'], 'Die Schaltfrequenz bleibt gleich, und die Breite des „Ein“ in jeder Periode wird so verändert, dass der Mittelwert dem Bedarf folgt.', 'Pulsweitenmodulation', 'pulse-width modulation', 4],
    [['Modulationsgrad'], 'Das Verhältnis der Amplituden von sinusförmigem Modulationssignal und Dreiecks-Trägersignal; es bestimmt die Größe der Ausgangsspannung.', 'Modulationsgrad', 'modulation index', 4],
    [['Trägersignal'], 'Das hochfrequente Dreieckssignal, mit dem in der PWM das Modulationssignal verglichen wird; seine Frequenz ist die Schaltfrequenz.', 'Trägersignal', 'carrier', 4],
    [['Raumzeigermodulation'], 'Man betrachtet die drei Phasen als einen rotierenden Vektor und setzt ihn aus zwei benachbarten Schaltzuständen und den Nullzeigern anteilig zusammen. Die Spannungsausnutzung ist etwa 15 % höher als bei der Sinus-Dreieck-Modulation.', 'Raumzeigermodulation', 'space vector modulation', 4],
    [['Nullzeiger'], 'Der Schaltzustand, in dem alle drei Brückenzweige zugleich auf Plus oder zugleich auf Minus liegen; die verkettete Spannung ist dann null.', 'Nullzeiger', 'zero vector', 4],
    [['Totzeit'], 'Die absichtlich eingefügte Zeit, in der beim Umkommutieren die oberen und unteren Schalter desselben Brückenzweigs beide aus sind, um einen Durchgangskurzschluss zu verhindern.', 'Totzeit', 'dead time', 4],
    [['Gleichtaktspannung'], 'Der Mittelwert der drei Ausgangsspannungen. Unter PWM springt er und kann in den Motorlagern Ströme verursachen.', 'Gleichtaktspannung', 'common-mode voltage', 4],
    [['Drehmoment'], 'Die „Kraft × Hebelarm“, die etwas in Drehung versetzt; Einheit N·m. Deutsche Lehrbücher schreiben M, angelsächsische und chinesische häufig T.', 'Drehmoment', 'torque', 5],
    [['Drehzahl'], 'Wie viele Umdrehungen pro Minute (r/min). ω = 2πn/60 ist die Winkelgeschwindigkeit in Radiant pro Sekunde.', 'Drehzahl', 'speed', 5],
    [['Trägheitsmoment'], 'Wie „träge“ ein rotierender Körper ist: Je größer, desto schwerer zu beschleunigen und auch schwerer abzubremsen.', 'Trägheitsmoment', 'moment of inertia', 5],
    [['Lastmoment'], 'Das „Widerstands“-Moment der Last gegenüber dem Motor, etwa Reibung, Luftwiderstand oder die Gewichtskraft einer Last.', 'Lastmoment', 'load torque', 5],
    [['Arbeitspunkt'], 'Die Drehzahl, bei der das Motormoment gleich dem Lastmoment ist; hier läuft der Motor mit konstanter Drehzahl.', 'Arbeitspunkt', 'operating point', 5],
    [['Vierquadrantenbetrieb'], 'Die vier Betriebszustände nach Vorzeichen von Drehzahl und Drehmoment: Vorwärts-Motor, Vorwärts-Bremsen, Rückwärts-Motor, Rückwärts-Bremsen.', 'Vierquadrantenbetrieb', 'four-quadrant operation', 5],
    [['potenzielle Last'], 'Eine Last wie ein Gewicht oder ein Aufzug: Die Richtung des Gewichtsmoments ändert sich nicht mit der Drehrichtung; beim Absenken treibt sie den Motor mit.', 'potenzielle Last', 'active (gravitational) load', 5],
    [['generatorisches Bremsen'], 'Der Motor arbeitet als Generator zum Bremsen und wandelt kinetische Energie in elektrische um, die ins Netz zurückgespeist wird.', 'generatorisches Bremsen', 'regenerative braking', 5],
    [['Übersetzung'], 'Das Verhältnis von Motordrehzahl zu Lastdrehzahl, etwa bei einem Untersetzungsgetriebe.', 'Übersetzung', 'gear ratio', 5],
    [['induzierte Gegenspannung'], 'Die Spannung, die entsteht, wenn die laufenden Spulen des Motors Feldlinien schneiden; sie wirkt der angelegten Spannung entgegen: E = kΦ·ω. Je schneller, desto größer.', 'induzierte Gegenspannung', 'back EMF', 6],
    [['Anker'], 'Der Teil der Spulen eines Gleichstrommotors, der den Hauptstrom führt und im Magnetfeld rotiert.', 'Anker', 'armature', 6],
    [['Kommutator'], 'Der aus Segmenten bestehende Kupferring auf dem Läufer des Gleichstrommotors. Zusammen mit den Bürsten kehrt er alle halbe Umdrehung die Spulenstromrichtung um, damit das Moment immer gleich gerichtet bleibt.', 'Kommutator', 'commutator', 6],
    [['Bürste'], 'Ein fester Kohleblock, der auf dem Kommutator schleift und dem Läufer Strom zuführt.', 'Bürste', 'brush', 6],
    [['magnetischer Fluss'], 'Die „Gesamtmenge“ der Feldlinien, die eine Spule durchsetzen. Je stärker das Feld und je größer die Fläche, desto größer der Fluss.', 'magnetischer Fluss', 'magnetic flux', 6],
    [['Feldlinie'], 'Gezeichnete Linie für Richtung und Stärke des Magnetfelds: Sie tritt aus dem N-Pol aus und kehrt in den S-Pol zurück, im Eisen schließt sie sich; je dichter, desto stärker das Feld.', 'Feldlinie', 'field line', 6],
    [['Feldschwächung'], 'Den Fluss verkleinern, damit der Motor bei gleicher Spannung schneller läuft; der Preis ist ein kleineres Drehmoment bei gleichem Strom.', 'Feldschwächung', 'field weakening', 6],
    [['fremderregt'], 'Das Feld wird von einer eigenen Erregerquelle oder von Permanentmagneten geliefert und ist unabhängig vom Ankerstrom.', 'fremderregt', 'separately excited', 6],
    [['Eckdrehzahl'], 'Die Drehzahl bei Nennspannung, Nennfluss und Nennstrom. Darüber geht es nur noch über Feldschwächung.', 'Eckdrehzahl', 'base speed', 6],
    [['Bewegungsgleichung'], 'J·dω/dt = M_M − M_L: Die Differenz zwischen Motor- und Lastmoment bestimmt, wie schnell sich die Drehzahl ändert.', 'Bewegungsgleichung', 'equation of motion', 5],
    [['Schwungrad'], 'Eine schwere Scheibe auf der Welle, die das Trägheitsmoment vergrößert und Drehzahländerungen langsamer und gleichmäßiger macht.', 'Schwungrad', 'flywheel', 5],
    [['Steuerung'], 'Eine Betriebsart, die nur Befehle gibt und das Ergebnis nicht kontrolliert; ändert sich die Last, ändert sich auch der Ausgang.', 'Steuerung', 'open-loop control', 7],
    [['Rückführung'], 'Den Ausgang messen und mit dem Sollwert vergleichen.', 'Rückführung', 'feedback', 7],
    [['Sollwert'], 'Der angestrebte Zielwert, zum Beispiel die gewünschte Drehzahl.', 'Sollwert', 'reference / setpoint', 7],
    [['Regelabweichung'], 'Sollwert minus Istwert. Der Regler stellt seinen Ausgang danach ein.', 'Regelabweichung', 'control error', 7],
    [['Regelung', 'geschlossener Regelkreis'], 'Eine Betriebsart, die den Ausgang misst, mit dem Sollwert vergleicht und über die Abweichung automatisch nachstellt.', 'Regelung', 'closed-loop control', 7],
    [['PI-Regler', 'PI'], 'Ein Regler aus Proportionalanteil (so viel, wie fehlt) + Integralanteil (solange eine Abweichung besteht, wird weiter aufsummiert). Das Integral beseitigt die bleibende Regelabweichung.', 'PI-Regler', 'PI controller', 7],
    [['Kaskadenregelung'], 'Eine Regelstruktur, bei der der innere Kreis (Strom) im äußeren Kreis (Drehzahl) steckt; der innere muss deutlich schneller sein als der äußere.', 'Kaskadenregelung', 'cascade control', 7],
    [['Überschwingen'], 'Der Teil der Antwort, der über den Sollwert hinausschießt; oft in Prozent angegeben.', 'Überschwingen', 'overshoot', 7],
    [['bleibende Regelabweichung'], 'Die Differenz, die nach dem Abklingen des Übergangsvorgangs zwischen Ausgang und Sollwert übrig bleibt.', 'bleibende Regelabweichung', 'steady-state error', 7],
    [['Begrenzung'], 'Obere und untere Grenzen für den Reglerausgang, zum Beispiel Strom nicht über das 2-Fache des Nennwerts.', 'Begrenzung', 'limiting', 7],
    [['Drehfeld'], 'Das Feld, das drei um 120° versetzte Stränge mit dreiphasigem Strom erzeugen: konstante Größe, gleichförmige Drehung.', 'Drehfeld', 'rotating field', 8],
    [['Wechselfeld', 'pulsierendes Feld'], 'Ein Feld mit fester Richtung, das nur in Stärke und Vorzeichen hin und her schwankt. Eine einphasige Wicklung erzeugt nur dieses.', 'Wechselfeld', 'pulsating field', 8],
    [['synchrone Drehzahl'], 'Die Drehzahl des Drehfelds: n_s = 60·f/p.', 'synchrone Drehzahl', 'synchronous speed', 8],
    [['Polpaarzahl'], 'Die Anzahl der N-S-Polpaare im Feld. Ein zweipoliger Motor hat p = 1, ein vierpoliger p = 2.', 'Polpaarzahl', 'number of pole pairs', 8],
    [['Stator'], 'Der feststehende Teil des Motors, in dessen Nuten meist die Wicklungen sitzen.', 'Stator', 'stator', 8],
    [['Rotor', 'Läufer'], 'Der rotierende Teil des Motors.', 'Rotor / Läufer', 'rotor', 8],
    [['Wicklung'], 'Die Gruppen von Spulen, die in den Nuten von Stator oder Läufer sitzen.', 'Wicklung', 'winding', 8],
    [['Raumzeiger'], 'Die Zusammenfassung der drei Strangströme (oder -spannungen) zu einem Pfeil in der Ebene, mit dem das Drehfeld beschrieben wird.', 'Raumzeiger', 'space vector', 8],
    [['dq-Koordinaten', 'dq-Koordinatensystem'], 'Ein Koordinatensystem, das mit dem Läufer (oder dem Feld) mitrotiert: Die d-Achse zeigt in Feldrichtung, die q-Achse steht senkrecht darauf. In diesem System werden Wechselgrößen zu Gleichgrößen.', 'dq-Koordinaten', 'dq frame', 8],
    [['Asynchronmaschine'], 'Eine Wechselstrommaschine, deren Läufer etwas langsamer dreht als das Drehfeld und über den „Schlupf“ im Läufer Strom induziert.', 'Asynchronmaschine', 'induction machine', 9],
    [['Käfigläufer', 'Kurzschlussläufer'], 'Ein Läufer aus Stäben und Kurzschlussringen an beiden Enden, der wie ein Eichhörnchenkäfig aussieht; ohne Bürsten, ohne externe Stromzufuhr.', 'Käfigläufer', 'squirrel cage rotor', 9],
    [['Schlupf', 'Schlupfgrad'], 'Der Anteil, um den der Läufer hinter dem Drehfeld zurückbleibt: s = (n_s − n)/n_s. Ohne Schlupf kein Drehmoment.', 'Schlupf', 'slip', 9],
    [['Kippmoment'], 'Der Spitzenwert der Kloss-Kennlinie. Übersteigt die Last ihn, kippt der Motor und bleibt stehen.', 'Kippmoment', 'breakdown torque', 9],
    [['Kippen'], 'Der Motor fällt außer Tritt: Übersteigt die Last das Kippmoment, sinkt die Drehzahl immer weiter bis zum Stillstand.', 'Kippen', 'stalling', 9],
    [['Frequenzumrichter'], 'Die Netzfrequenz ändern (und die Spannung proportional mitändern) und so die ganze Drehmoment-Drehzahl-Kennlinie verschieben; die wichtigste Methode der modernen Drehzahlstellung.', 'Frequenzumrichter', 'variable frequency', 9],
    [['permanenterregte Synchronmaschine', 'PMSM'], 'Ein Motor mit Permanentmagneten im Läufer, der synchron mit dem Drehfeld rotiert.', 'permanenterregte Synchronmaschine', 'PMSM', 10],
    [['Polradwinkel'], 'Der Winkel δ, um den die Läuferpole einer Synchronmaschine hinter dem Ständerdrehfeld zurückbleiben. Je größer, desto größer das Drehmoment; über 90° kippt sie außer Tritt.', 'Polradwinkel', 'load angle', 10],
    [['Außertrittfallen'], 'Bei zu großer Last wird der Läufer einer Synchronmaschine vom Drehfeld abgeworfen und läuft nicht mehr synchron.', 'Außertrittfallen', 'pole slipping', 10],
    [['feldorientierte Regelung'], 'Ein Regelverfahren, das den Ständerstrom je nach Läuferlage in die gewünschte d- und q-Richtung bringt, sodass sich die Wechselstrommaschine so gut steuern lässt wie eine Gleichstrommaschine.', 'feldorientierte Regelung', 'field-oriented control', 10],
    [['Verzerrungsfaktor'], 'Ein Maß dafür, wie „verbogen“ die Stromkurve ist: 1/√(1+THD²). Je verzerrter die Kurve, desto kleiner. Gesamtleistungsfaktor = Verschiebungsfaktor × Verzerrungsfaktor.', 'Verzerrungsfaktor', 'distortion factor', 2],
    [['Betriebsart'], 'In welchem Rhythmus der Motor arbeitet: S1 Dauerbetrieb, S2 Kurzzeitbetrieb, S3 Aussetzbetrieb usw. Die Nennwerte gelten nur für die auf dem Typenschild angegebene Betriebsart.', 'Betriebsart', 'duty type', 5],
    [['Übertemperatur'], 'Um wie viel die Wicklungstemperatur über der Umgebung liegt (Einheit K). Die Isolierstoffklasse legt die Obergrenze fest; Klasse F ist 105 K.', 'Übertemperatur', 'temperature rise', 5],
    [['Isolierstoffklasse'], 'Die Einteilung, welche Temperatur das Isoliermaterial aushält: Klasse B 130 °C, F 155 °C, H 180 °C. Darüber altert die Isolation und die Lebensdauer sinkt rapide.', 'Isolierstoffklasse', 'insulation class', 5],
    [['Schutzart', 'IP55'], 'Die erste Ziffer nach IP steht für den Schutz gegen Festkörper und Staub, die zweite für Wasserschutz. IP55 = staubgeschützt + Schutz gegen Strahlwasser aus allen Richtungen.', 'Schutzart', 'ingress protection', 5],
    [['Hallsensor', 'Hallsignal'], 'Ein kleiner Chip, der Magnetfelder erkennt. In bürstenlosen Motoren teilen drei um 120° versetzte Hallsignale dem Regler mit, in welchem 60°-Bereich sich der Läufer befindet.', 'Hallsensor', 'Hall sensor', 10],
    [['Blockkommutierung'], 'Alle 60° elektrisch wird das bestromte Phasenpaar gewechselt (eine Phase an Plus, eine an Minus, eine offen). Einfach und billig, aber das Drehmoment pulsiert.', 'Blockkommutierung', 'six-step commutation', 10],
    [['EC-Motor / BLDC', 'BLDC'], 'Ein Motor mit Permanentmagneten im Läufer, dreiphasigen Ständerwicklungen und elektronischer Kommutierung über Hallsignale; die Drehzahl ist proportional zur Spannung, die Kennlinie ähnelt der eines Gleichstrommotors.', 'EC-Motor / BLDC', 'brushless DC motor', 10],
    [['Leistungsfaktorkorrektur (PFC)', 'PFC', 'Leistungsfaktorkorrektur'], 'Eine Hochsetzstellerstufe zwischen Gleichrichterbrücke und Zwischenkreiskondensator, die den Eingangsstrom der Spannungsform nachführen lässt; der Leistungsfaktor geht gegen 1, der THD sinkt auf etwa 10 %.', 'Leistungsfaktorkorrektur (PFC)', 'power factor correction', 2],
    [['sicherer Arbeitsbereich (SOA)', 'SOA'], 'Der Bereich aus Spannung und Strom, den das Bauteil zugleich aushält. Die Bahn des Schaltvorgangs muss darin liegen; je kürzer der Impuls, desto größer der Bereich.', 'sicherer Arbeitsbereich (SOA)', 'safe operating area', 1],
    [['Gateladung'], 'Die Ladung, die zum Aufladen des MOSFET-Gates nötig ist; sie bestimmt Treiberstrom und Treiberverluste. Je größer, desto langsamer schaltet er und desto mehr Treiberleistung braucht er.', 'Gateladung', 'gate charge', 1],
    [['Drehgeber / Encoder', 'Encoder'], 'Ein Winkel- und Drehzahlsensor auf der Motorwelle. Inkrementalgeber liefern pro Umdrehung eine feste Anzahl Impulse (Strichzahl), Absolutgeber geben den Winkel direkt an.', 'Drehgeber / Encoder', 'encoder', 7],
    [['Resolver', 'Drehmelder'], 'Ein Winkelsensor ohne Elektronik, der Sinus- und Kosinussignale abgibt; temperatur- und vibrationsfest, häufig in E-Auto-Antrieben.', 'Resolver', 'resolver', 7],
    [['Millereffekt'], 'Ändert sich die Spannung am Brückenmittelpunkt schnell, injiziert die Gate-Drain-Kapazität Strom in das Gate, „zieht“ den gesperrten Schalter hoch und verursacht ein Fehleinschalten.', 'Millereffekt', 'Miller effect', 1],
    [['Entsättigungserkennung', 'Desat'], 'Überwacht U_CE beim leitenden IGBT: Bei Kurzschluss steigt es an; überschreitet es die Schwelle, wird sanft abgeschaltet, um das Bauteil zu schützen (Kurzschlussfestigkeitszeit etwa 10 µs).', 'Entsättigungserkennung', 'desaturation detection', 1],
    [['Vorladung'], 'Beim Einschalten des Umrichters wird der Zwischenkreiskondensator zuerst über einen Widerstand langsam geladen, bis er fast den normalen Wert erreicht, und erst dann wird das Schaltschütz geschlossen. So wirkt ein leerer Kondensator nicht wie ein Kurzschluss.', 'Vorladung', 'pre-charge', 4],
    [['U/f-Steuerung', 'V/f-Steuerung'], 'Spannung und Frequenz gemeinsam proportional ändern (U/f näherungsweise konstant), damit der Motorfluss konstant bleibt – die einfachste Art der Frequenzumrichter-Drehzahlstellung. Bei niedriger Frequenz braucht man Spannungsanhebung.', 'U/f-Steuerung', 'V/f control', 9],
    [['Spannungsanhebung'], 'Die zusätzliche Spannung, die bei U/f-Steuerung im niedrigen Frequenzbereich zugegeben wird, um den Spannungsabfall am Ständerwiderstand auszugleichen und den Fluss nicht zu klein werden zu lassen. Zu viel davon führt zur Übermagnetisierung.', 'Spannungsanhebung', 'torque boost', 9],
    [['feldorientierte Regelung (FOC)', 'FOC', 'Vektorregelung'], 'Die drei Strangströme werden in die Läuferkoordinaten in zwei Gleichgrößen d und q umgerechnet (Clarke + Park), getrennt per PI geregelt und zurückgewandelt über SVPWM ausgegeben, sodass sich die Wechselstrommaschine wie eine Gleichstrommaschine regeln lässt.', 'feldorientierte Regelung (FOC)', 'field-oriented control', 10],
  ];
  const map = {}; const names = [];
  D.forEach((e, i) => e[0].forEach(n => { map[n] = i; names.push(n); }));
  names.sort((a, b) => b.length - a.length);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RE = new RegExp(names.map(n => /^[A-Za-z]/.test(n) ? '\\b' + esc(n) + '\\b' : esc(n)).join('|'), 'g');
  const SKIP = 'button,a,h1,h2,h3,label,output,sub,sup,.gt,.eq,.stat,svg,canvas,.qo,.tag,.kicker,script,style,.m3d-hud,.m3d-lbls,.m3d-nav,.chips,.ctls';
  function link(root) {
    if (!root) return;
    const SEL = '.gblock,.m3d-guess .gw,.m3d-recap,.trybox details,.lede,.intu>div>p,.how,.ana,.mis>div,.derive>p,.m3d-body,.m3d-q,.m3d-k,.m3d-note,.m3d-mis,.analog>p,.sum p,.guide p';
    const blocks = [].concat(root.matches && root.matches(SEL) ? [root] : [], [...root.querySelectorAll(SEL)]);
    const U3 = { C: new Set(), S: new Set(), H: new Set() };
    blocks.forEach(b => {
      if (b.dataset.gl === '1') return; b.dataset.gl = '1';
      const kind = b.closest('.soft') ? 'S' : b.closest('.hard') ? 'H' : 'C';
      const used = { has: i => U3.C.has(i) || (kind !== 'C' && U3[kind].has(i)), add: i => U3[kind].add(i) };
      const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
      nodes.forEach(node => {
        const txt = node.nodeValue; let m, last = 0, frag = null; RE.lastIndex = 0;
        while ((m = RE.exec(txt))) {
          const i = map[m[0]]; if (used.has(i)) continue; used.add(i);
          frag = frag || document.createDocumentFragment();
          frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
          const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'gt'; btn.dataset.t = i; btn.textContent = m[0]; frag.appendChild(btn);
          last = m.index + m[0].length;
        }
        if (frag) { frag.appendChild(document.createTextNode(txt.slice(last))); node.parentNode.replaceChild(frag, node); }
      });
    });
  }
  /* popover */
  const pop = document.createElement('div'); pop.className = 'gpop'; pop.setAttribute('role', 'dialog'); pop.hidden = true; document.body.appendChild(pop);
  let stack = [], anchor = null;
  function render() {
    const i = stack[stack.length - 1], e = D[i];
    const ch = e[4], chName = ch === 0 ? 'Kapitel 0' : 'Kapitel ' + ch;
    pop.innerHTML = `<div class="gpop-h">${stack.length > 1 ? '<button type="button" class="gb" data-a="back" aria-label="Zurück">←</button>' : ''}<b>${e[0][0]}</b><button type="button" class="gb" data-a="x" aria-label="Schließen">×</button></div>
      <p class="gblock">${e[1].replace(/([A-Za-zα-ωΦΨ])_([A-Za-z0-9α]+)/g, '$1<sub>$2</sub>')}</p><p class="gpop-l">${e[2]} · ${e[3]} · <a href="#ch${ch}">${chName}</a></p>`;
    link(pop);
  }
  function place() {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect(), w = Math.min(340, innerWidth - 20);
    pop.style.width = w + 'px';
    let x = Math.min(innerWidth - w - 10, Math.max(10, r.left + r.width / 2 - w / 2));
    pop.style.left = x + 'px';
    const below = r.bottom + 8, ph = pop.offsetHeight;
    pop.style.top = (below + ph < innerHeight - 8 ? below : Math.max(8, r.top - ph - 8)) + 'px';
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('.gt');
    if (t) { e.preventDefault(); const i = +t.dataset.t; if (pop.hidden || !pop.contains(t)) { stack = [i]; anchor = t; } else stack.push(i); pop.hidden = false; render(); place(); return; }
    const b = e.target.closest('.gpop .gb');
    if (b) { if (b.dataset.a === 'back') { stack.pop(); render(); place(); } else { pop.hidden = true; stack = []; } return; }
    if (!e.target.closest('.gpop')) { pop.hidden = true; stack = []; }
    if (e.target.closest('.gpop a')) { pop.hidden = true; stack = []; }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { pop.hidden = true; stack = []; } });
  addEventListener('scroll', () => { if (!pop.hidden) place(); }, { passive: true });
  return { link, D };
})();
