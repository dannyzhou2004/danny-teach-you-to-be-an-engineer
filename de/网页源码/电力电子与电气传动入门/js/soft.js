/* Soft-Modus-Formulierungen für die Anzeigen.
   1) 3D-HUD: M3D.soft(story, [[Label wie im HUD-HTML, Analogie-Formulierung]]) — der Begriff bleibt in Klammern, so lernt der
      Leser ihn nebenbei. Geschichten auf Leiterplatten bekommen zusätzlich die allgemeinen Wasserwörter aus m3d.js (softHud).
   2) 2D-Anzeigen: SOFTSTAT[view][Labelpräfix] = Analogie-Formulierung; U.stats zeigt das ursprüngliche Label klein darunter. */
M3D.soft('dc', [
  ['Strom I', 'Der Fluss in der Leitung (Strom I)'], ['Kraft F = B·I·l', 'Schub (F = B·I·l)'], ['nach oben ', 'nach oben drücken '], ['nach unten ', 'nach unten drücken '],
  ['Drehmoment τ', 'die Drehkraft (Drehmoment τ)'], ['Drehzahl', 'wie schnell es sich dreht (Drehzahl)'], ['Drehmomentwelligkeit', 'wie ruckartig es läuft (Drehmomentwelligkeit)'], ['Kommutator', 'schaltet von selbst um (Kommutator)'],
  ['Spannung U', 'wie „voll“ die Batterie ist (Spannung U)'], ['Gegenspannung E', 'das Pedal drückt zurück (Gegenspannung E)'], ['Drehzahl n', 'Fahrtempo (Drehzahl n)'], ['Drehmoment M', 'Trittkraft (Drehmoment M)']
]);
M3D.soft('rf', [
  ['i<sub>L1</sub>', 'die 1. Zuschauerreihe (i<sub>L1</sub>)'], ['i<sub>L2</sub>', 'die 2. Zuschauerreihe (i<sub>L2</sub>)'], ['i<sub>L3</sub>', 'die 3. Zuschauerreihe (i<sub>L3</sub>)'],
  ['Resultierende Amplitude', 'die Höhe der La-Ola-Welle (Resultierende Amplitude)'], ['Magnetfeld', 'die La-Ola-Welle (Magnetfeld)'], ['pulsierend, steht', 'hebt und senkt sich am Ort, läuft nicht im Kreis (pulsierend)'],
  ['Synchrondrehzahl (50 Hz)', 'das Tempo, mit dem die Welle durchs Stadion läuft (Synchrondrehzahl, 50 Hz)'], [', rückwärts', ', rückwärts laufen'], ['Strom', 'das Publikum (Strom)'], ['keiner', 'alle sitzen']
]);
M3D.soft('im', [
  ['Felldrehzahl n<sub>s</sub>', 'die Windgeschwindigkeit (Felldrehzahl n<sub>s</sub>)'], ['Rotordrehzahl n', 'die Bootsgeschwindigkeit (Rotordrehzahl n)'], ['Schlupf s', 'wie viel langsamer das Boot als der Wind ist (Schlupf s)'],
  ['Drehmoment M / M<sub>N</sub>', 'der Schub im Segel (Drehmoment M/M<sub>N</sub>)'], ['Zustand', 'der Zustand des Bootes'],
  ['Kippen (Stillstand)', 'zu schwere Fracht, das Boot bleibt stehen (Kippen)'], ['Generatorisch', 'schneller als der Wind: erzeugt rückwärts Strom'], ['Synchron: kein Drehmoment', 'genauso schnell wie der Wind: kein Schub'],
  ['Blockierter Anlauf', 'das Boot ist festgebunden (Blockierter Anlauf)'], ['Motorisch', 'der Wind schiebt das Boot (Motorisch)'], ['Rotor', 'das Segelboot (Rotor)'], ['ohne externe Stromquelle', 'kein Motor, nur Wind']
]);
M3D.soft('pm', [
  ['Statorstrom', 'die Zugkraft des Menschen (Statorstrom)'], ['Luftspaltfeld', 'die Kraft in der Leine (Luftspaltfeld)'], ['nur der Rotormagnet', 'nur die eigene Magnetkraft des Hundes'],
  ['Drehzahl des Statorfelds', 'das Tempo des Menschen (Statorfeld)'], ['Rotor', 'der Hund (Rotor)'], ['Außertrittfallen, rutscht ab!', 'der Hund reißt sich los (Außertrittfallen)!'], ['synchron', 'gleich schnell (synchron)'],
  ['Polradwinkel δ', 'wie schräg die Leine steht (Polradwinkel δ)'], ['Drehmoment / Kippmoment', 'Zugkraft / größte Zugkraft (Drehmoment)'],
  ['i<sub>d</sub>', 'nach vorn schieben / nach hinten ziehen (i<sub>d</sub>)'], ['i<sub>q</sub>', 'von der Seite ziehen (i<sub>q</sub>)'],
  ['Drehmoment ∝ ψ<sub>PM</sub>·i<sub>q</sub>', 'die gezogene Last (Drehmoment ∝ ψ<sub>PM</sub>·i<sub>q</sub>)'],
  ['Luftspalt-Flussverkettung |ψ| / ψ<sub>PM</sub>', 'wie viel Schwung der Hund noch hat (Flussverkettung |ψ|/ψ<sub>PM</sub>)'], ['Stromamplitude', 'die gesamte Kraft des Menschen (Stromamplitude)']
]);
M3D.soft('mech', [
  ['Motordrehmoment M<sub>M</sub>', 'die Kraft in deiner Hand (Motordrehmoment M<sub>M</sub>)'], ['Lastmoment M<sub>L</sub>', 'das Ziehen des Eimers oder des Windes (Lastmoment M<sub>L</sub>)'],
  ['M<sub>M</sub> − M<sub>L</sub>', 'Kraft − Ziehen (M<sub>M</sub> − M<sub>L</sub>)'], ['Drehzahl n', 'die Drehzahl der Winde n'],
  ['schneller', 'Es wird immer schneller'], ['langsamer', 'Es wird immer langsamer'], ['gleichförmig', 'gleichförmig (Kraft = Zug)'],
  ['Quelle → Last', 'Du arbeitest (Quelle → Last)'], ['Last → Quelle (Rückspeisung)', 'Der Eimer führt dich, Energie wird zurückgewonnen (Rückspeisung)'], ['Energie', 'Wohin die Energie fließt']
]);
M3D.soft('ctl', [
  ['Sollwert n*', 'die Wunschgeschwindigkeit (Sollwert n*)'], ['Ist-Drehzahl n', 'die tatsächliche Geschwindigkeit (n)'], ['Regelabweichung e', 'wie viel noch fehlt (Regelabweichung e)'], ['(wird nicht gemessen)', '(kein Blick auf den Tacho)'],
  ['Last', 'die Steigung (Last)'], ['Strom-Sollwert i*', 'die Kraft, die das Hirn verlangt (Strom-Sollwert i*)'], ['Ist-Strom i', 'die Kraft, die die Beine tatsächlich aufbringen (Strom i)'], ['(begrenzt)', '(am Anschlag)'], ['Animation', 'Animation']
]);
M3D.soft('hb', [
  ['Drehzahl n', 'die Drehzahl des Wasserrads n'], ['Quadrant', 'Quadrant'], ['Zwischenkreisleistung ū·i', 'die Leistung, die der Wasserturm abgibt (ū·i)'], [' (Rückspeisung)', ' (das Wasser wird zurück in den Wasserturm gedrückt)'],
  ['jetzt', 'jetzt das Ventil'], ['Mittelspannung ū', 'die mittlere Druckdifferenz am Wasserrad ū'], ['Strom i (A→B positiv)', 'der Wasserstrom i (A→B positiv)']
]);
M3D.soft('dev', [
  ['Momentanleistung am Schalter u·i', 'der Stoß, den das Ventil abbekommt (Momentanleistung u·i)'], ['Sperrschichttemperatur (schematisch)', 'die Ventiltemperatur (Sperrschichttemperatur, schematisch)'], ['schaltet gerade!', 'Das Ventil schaltet gerade!'],
  ['ideal: u·i = 0', 'ideal: kein Stoß (u·i = 0)'], ['ein', 'ganz offen (Ein-Zustand)'], ['aus', 'ganz zu (Aus-Zustand)'], ['über 150 °C', 'über 150 °C – das Ventil geht kaputt'],
  ['Quellenspannung', 'der Druck der Wechselstrompumpe'], ['Steuerwinkel α', 'wann der Türsteher die Tür anstößt (α)'], ['Thyristor', 'die Klapptür (Thyristor)'], ['Effektivspannung an der Lampe', 'der „wirksame“ Druck an der Lampe (Effektivwert, bestimmt die Helligkeit)']
]);
M3D.soft('rc', [
  ['α', 'der Türsteher wartet länger (α)'], ['u<sub>d</sub> momentan', 'die Druckdifferenz zwischen oberer und unterer Sammelleitung (u<sub>d</sub>, jetzt)'], ['U<sub>d</sub> theoretischer Mittelwert', 'die mittlere Druckdifferenz (U<sub>d</sub>)'],
  ['Wirkleistungsrichtung', 'Wohin das Wasser geschickt wird'], ['Netz → Last', 'Wassernetz → Verbraucher'], ['Motor → Netz', 'Pumpe stromabwärts → Wassernetz']
]);
M3D.soft('iv', [
  ['Ausgang a', 'der Druck am Auslass a'], ['Mittelwert von a (grüner Ring)', 'der mittlere Druck am Auslass a (grüner Ring)'], ['verkettete Spannung u<sub>ab</sub>', 'die Druckdifferenz zwischen Rohr a und b (verkettete Spannung)'],
  ['Sternpunktspannung', 'der Druck am Treffpunkt der drei Rohre (Sternpunkt)'], ['i<sub>a</sub>', 'der Durchfluss in Rohr a (i<sub>a</sub>)'], ['Vektor', 'die Kombination'],
  ['Nullzeiger', 'alle drei Ventile auf derselben Seite (Nullzeiger)'], ['wirksamer Vektor', 'die drei Ventile nicht auf derselben Seite (wirksamer Vektor)']
]);
M3D.soft('bk', [
  ['Tastgrad D', 'wie viel Zeit das Ventil offen ist (D)'], ['Betriebsart', 'die Wassersäule'], ['lückend', 'steht jede Periode still (lückend)'], ['durchgehend', 'fließt durchgehend (durchgehend)'], ['Spitze: Schalter durchschlagen', 'Wasserschlag: Das Ventil wird zerschlagen'],
  ['Ausgang U<sub>a</sub>', 'der Druck im Wassertank (U<sub>a</sub>)'], ['geschlossen', 'offen (Schalter geschlossen)'], ['offen', 'zu (Schalter offen)']
]);
M3D.soft('rl', [['Spitze: Schalter durchschlagen', 'Wasserschlag: Das Ventil wird zerschlagen'], ['keine', 'kein Bypass'], ['geschlossen', 'offen (Schalter geschlossen)'], ['offen', 'zu (Schalter offen)']]);

var SOFTSTAT = {
  lab: {
    'Drehzahl n': 'die Drehzahl des Wasserrads', 'Elektromagnetisches Drehmoment M': 'der Schub am Wasserrad (Drehmoment)', 'Ankerstrom iA': 'der Wasserstrom durch das Wasserrad', 'Mittlere Spannung ū': 'die mittlere Druckdifferenz am Wasserrad',
    'Induzierte Gegenspannung E': 'der Druck, mit dem das Wasserrad zurückdrückt', 'Ausgangsleistung des Zwischenkreises': 'die Leistung, die der Wasserturm abgibt (negativ = Wasser wird in den Wasserturm zurückgedrückt)', 'Zwischenkreisspannung Ud': 'der Druck im Wasserturm', 'Spitzenstrom': 'der größte Wasserstrom'
  },
  ch0: {
    'Zeitkonstante τ': 'Wie lange die lange Wassersäule braucht, um in Gang zu kommen', 'Schaltperiode T': 'Die Zeit für einen Schaltzyklus des Ventils', 'Mittelwert des Stroms': 'der mittlere Durchfluss', 'Stromwelligkeit ΔI': 'das Auf und Ab des Durchflusses',
    'Höchste Schalterspannung': 'die höchste Druckdifferenz am Ventil (Wasserschlag)', 'Spitzenwert': 'der höchste Druck', 'Mittelwert (bestimmt das Drehmoment)': 'der mittlere Druck (bestimmt den Schub des Wasserrads)', 'Effektivwert (bestimmt die Erwärmung)': 'der „wirksame“ Druck (entscheidet über die Erwärmung)',
    'Formfaktor Effektivwert/Mittelwert': 'wirksamer Druck / mittlerer Druck', 'Strangspannung Effektivwert U_ph': 'der wirksame Druck jeder Pumpe', 'Strangspannung Spitzenwert': 'der höchste Druck jeder Pumpe',
    'Verkettete Spannung Effektivwert': 'die wirksame Druckdifferenz zwischen zwei Rohren', 'Momentan u1': 'die Drücke der drei Pumpen gerade jetzt', 'Summe der drei Phasen': 'die Summe der Drücke der drei Pumpen (immer 0)'
  },
  ch1: {
    'MOSFET-Spannungsabfall': 'die Druckdifferenz über dem MOSFET-Ventil', 'IGBT-Spannungsabfall': 'die Druckdifferenz über dem IGBT-Ventil', 'MOSFET-Durchlassverluste': 'die Erwärmung des MOSFET-Ventils',
    'IGBT-Durchlassverluste': 'die Erwärmung des IGBT-Ventils', 'Schnittpunktstrom': 'der Durchfluss, bei dem beide Ventile gleich heiß werden', 'Mittelwert der Lastspannung': 'der mittlere Druck an der Lampe',
    'Effektivwert der Lastspannung': 'der „wirksame“ Druck an der Lampe (bestimmt die Helligkeit)', 'Leistung am 50-Ω-Widerstand': 'die Heizleistung der Lampe', 'Leitdauer pro Periode': 'wie lange die Klapptür pro Periode offen ist'
  },
  ch2: {
    'Mittelwert Ud': 'die mittlere Druckdifferenz zwischen den Sammelleitungen', 'Mittelwert ≈ 0.9 × 230 V': 'die mittlere Druckdifferenz', 'Mittelwert ≈ 1.35 × 400 V': 'die mittlere Druckdifferenz', 'Welligkeit Spitze–Spitze': 'das Auf und Ab der Druckdifferenz', 'Welligkeit / Mittelwert': 'wie viel das Auf und Ab vom Mittelwert ausmacht', 'Wellenköpfe pro Periode · Welligkeitsfrequenz': 'wie oft pro Periode gewechselt wird · die Frequenz des Auf und Ab',
    'U_di0': 'die mittlere Druckdifferenz, wenn der Türsteher nicht wartet', 'Mittelwert Udα': 'die mittlere Druckdifferenz', 'Leistung (Entnahme aus dem Netz)': 'die aus dem Wassernetz entnommene Leistung', 'Leistung (negativ = Rückspeisung ins Netz)': 'die zurück ins Wassernetz gespeiste Leistung',
    'Verschiebungsfaktor der Grundschwingung': 'wie genau Wasserstrom und Druck „im Takt“ sind', 'Blindleistung der Grundschwingung': 'der Teil, der hin und her schwappt, ohne Arbeit zu leisten (Blindleistung)'
  },
  ch3: {
    'Leitbetriebsart': 'ob die Wassersäule stehen bleibt (Leitbetriebsart)', 'Ausgangsspannung Ua': 'der Druck im Wassertank', 'Formelwert für lückfreien Betrieb': 'der Wert nach „Tastgrad D × Wasserturmdruck“',
    'Stromwelligkeit der Induktivität': 'das Auf und Ab des Durchflusses im langen Rohr', 'Kritischer Laststrom': 'braucht der Verbraucher weniger, bleibt die Wassersäule jede Periode stehen'
  },
  ch4: {
    'Effektivwert der Grundschwingung der verketteten Spannung': 'die geglättete Druckdifferenz zwischen zwei Rohren (Simulation)', 'Formel 0.612': 'die mit der Formel berechnete geglättete Druckdifferenz', 'Effektivwert der Grundschwingung des Strangstroms': 'der geglättete Wasserstrom in jedem Rohr',
    'Gesamt-Oberschwingungsgehalt des Stroms': 'wie viele „Rauheiten“ im Wasserstrom stecken (THD)', 'Modulationszustand': 'reicht der Zeitanteil des Ventils noch aus?'
  },
  ch5: {
    'Anzahl der Schnittpunkte': 'wie oft sich die Handkraftlinie und die Lastlinie schneiden', 'Drehzahl am gewählten Schnittpunkt': 'die Drehzahl dieses Gleichgewichtspunkts', 'Drehmoment am gewählten Schnittpunkt': 'die Kraft an diesem Gleichgewichtspunkt',
    'dMM/dn': 'Fällt die Handkraft mit steigender Drehzahl schneller als der Lastwiderstand?', 'Ergebnis nach der Störung': 'was nach einem leichten Anstoß passiert'
  },
  ch6: {
    'Ideale Leerlaufdrehzahl': 'die Höchstgeschwindigkeit auf ebener Straße ohne Kraftaufwand', 'Drehzahl am Arbeitspunkt': 'das Tempo an diesem Hügel', 'Ankerstrom': 'der Strom aus der Batterie (er fließt hin und auch wieder zurück)',
    'Eingangsleistung': 'die Leistung, die die Batterie abgibt', 'Wirkungsgrad': 'wie viel davon in Fahrt umgewandelt wird'
  },
  ch7: {
    'Überschwingen beim Sollwertsprung': 'wie weit es übers Ziel hinausschießt, wenn das Ziel plötzlich höher gesetzt wird', 'Anstiegszeit': 'wie lange es dauert, bis das neue Ziel erreicht ist', 'Drehzahleinbruch nach Lastaufschaltung': 'wie viel Drehzahl plötzlich verloren geht, wenn es bergauf geht',
    'Bleibende Regelabweichung': 'wie viel am Ende noch fehlt', 'Stromspitzenwert': 'der größte Krafteinsatz (Stromspitzenwert)'
  },
  ch8: {
    'Resultierende Amplitude / Einphasenamplitude': 'Höhe der La-Ola-Welle / Höhe einer aufstehenden Reihe', 'Minimum – Maximum in einer Periode': 'kleinste bis größte Wellenhöhe in einer Runde', 'Form der Bahn': 'die Form, die der Wellenkopf zieht', 'Drehrichtung': 'in welche Richtung die La-Ola-Welle läuft'
  },
  ch9: {
    'Synchrone Drehzahl ns': 'die Windgeschwindigkeit (Synchrondrehzahl)', 'Drehzahl am Arbeitspunkt n': 'die Bootsgeschwindigkeit (Drehzahl am Arbeitspunkt)', 'Schlupf s': 'wie viel langsamer das Boot als der Wind ist (Schlupf)',
    'Kippmoment MK': 'der größte Schub, den das Segel liefern kann', 'Läufer-Kupferverluste': 'der Geschwindigkeitsunterschied, der sich in Wärme verwandelt (Läufer-Kupferverluste)'
  },
  ch10: {
    'Eckdrehzahl': 'die höchste Drehzahl, bei der du noch mithalten kannst (Eckdrehzahl)', 'Maximales Drehmoment bei dieser Drehzahl': 'wie viel Last du bei dieser Drehzahl höchstens ziehen kannst', 'Maximale Leistung bei dieser Drehzahl': 'die größte Leistung bei dieser Drehzahl',
    'Benötigtes id': 'wie viel du nach hinten ziehen musst (i_d)', 'iq': 'wie viel du von der Seite ziehst (i_q)'
  }
};
