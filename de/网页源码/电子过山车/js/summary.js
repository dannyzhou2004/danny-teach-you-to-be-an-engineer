/* 章末总结图（R9：动画一闪而过，章末给一张静态图）：每章 4–6 个关键帧，按"问题链"用箭头串起来。
   每帧：t 标题、d 一句话（硬核）、s 一句话（软核比喻，可省）、f 关键公式（可省）、k 小图标类型。
   打开方式：每章最后一步卡片上的"看本章总结图"，或 Summary.open(章号)。 */
(function () {
  const D = {
    1: { t: 'PN-Übergang: Warum leitet er nur in eine Richtung?', f: [
      { k: 'atom', t: 'Siliziumkristall', d: '4 Valenzelektronen in kovalenter Bindung. Si leitet kaum.', s: 'Die Murmeln stecken im Tisch fest.' },
      { k: 'pair', t: 'Elektron + Loch', d: 'Wärme löst ein Elektron. Ein bewegliches Loch bleibt zurück.', s: 'Der Tisch rüttelt. Eine Murmel lässt eine Mulde zurück.', f: 'n·p = n_i²' },
      { k: 'np', t: 'n- / p-Dotierung', d: 'Phosphor liefert Elektronen, Bor Löcher. So wählst du die Mehrheit.', s: 'N-Tisch mit mehr Murmeln, P-Tisch mit mehr Mulden.' },
      { k: 'hill', t: 'PN-Übergang', d: 'Diffusion erzeugt ein inneres Feld. Barriere bremst. Gleichgewicht.', s: 'Am Übergang bildet sich eine Rampe.', f: 'V_bi ≈ 0.7 V' },
      { k: 'fwd', t: 'Durchlass / Sperre', d: 'Flache Rampe: exponentieller Anstieg von I. Steil: Minderheit.', s: 'Der Wagenheber senkt oder hebt die Rampe.', f: 'I = I_S(e^{U/U_T} − 1)' }
    ] },
    2: { t: 'Bipolartransistor: kleiner Strom steuert großen Strom', f: [
      { k: 'np', t: 'Noch ein N anfügen', d: 'Hinter dem PN-Übergang entsteht ein Kollektorübergang – ein kleiner Hügel auf der Tafel', s: 'Hinter dem Murmelbrett geht es eine Klippe hinunter' },
      { k: 'thin', t: 'Basis dünn machen', d: 'Elektronen haben keine Zeit zu rekombinieren; die meisten stürzen über den Kollektorübergang', s: 'Schmale Brücke: die meisten fallen die Klippe hinab, nur wenige ins Loch' },
      { k: 'beta', t: 'I_E = I_B + I_C', d: 'Klippe : Loch = β', f: 'I_C = β·I_B' },
      { k: 'ctrl', t: 'U_BE bestimmt wie viele, U_CE nicht', d: 'U_BE steuert I_C exponentiell; ist U_CE groß genug, bleibt I_C fast unverändert', s: 'Wagenheber ① bestimmt die Startzahl, ② nur die Klippentiefe' },
      { k: 'amp', t: 'Verstärkung', d: 'Ein kleiner Ausschlag an der Basis lässt den Kollektorstrom kräftig mitschwingen', s: 'Wagenheber ① leicht bewegen – die Lampe flackert stark', f: 'Δi_C = β·Δi_B' }
    ] },
    3: { t: 'MOSFET: mit dem elektrischen Feld einen Kanal öffnen', f: [
      { k: 'np', t: 'N–P–N sperrt', d: 'Zwei N-Gebiete mit P dazwischen: zwei Übergänge Rücken an Rücken', s: 'Zwei Tische mit einem hohen Podest dazwischen' },
      { k: 'gate', t: 'Gate + Isolierschicht', d: 'Spannung durch Glas anlegen – das Gate zieht keinen Strom', s: 'Ein Elektromagnet zieht über den Spalt hinweg', f: 'I_G = 0' },
      { k: 'chan', t: 'Kanal (Inversionsschicht)', d: 'Gate-Spannung über der Schwelle zieht eine Elektronenschicht heraus, die beide Seiten verbindet', s: 'Das Podest wird heruntergezogen, die Murmeln bilden einen Fluss', f: 'U_GS > U_th' },
      { k: 'pinch', t: 'Abschnürung → Konstantstrom', d: 'Wird U_DS groß genug, wird das Drainende zum „Wasserfall“; der Strom steigt nicht mehr mit U_DS', s: 'Der Fluss endet als Wasserfall', f: 'I_D = K(U_GS − U_th)²' },
      { k: 'amp', t: 'Verstärkung', d: 'Ein kleiner Ausschlag der Gate-Spannung lässt den Drainstrom mitschwingen', f: 'g_m = 2K(U_GS − U_th)' }
    ] },
    4: { t: 'Wie die Emitterschaltung entsteht', f: [
      { k: 'rc', t: 'Bipolartransistor + R_C + V_CC', d: 'R_C wandelt eine Stromänderung in eine Spannungsänderung um', s: 'Ventil + dünnes Rohr + Pumpe' },
      { k: 'q', t: 'Q-Punkt in die Mitte legen', d: 'R_B liefert der Basis einen passenden Gleichstrom', f: 'I_B = (V_CC − 0.7)/R_B' },
      { k: 'cap', t: 'Koppelkondensatoren C_1, C_2', d: 'Blockt Gleichstrom, lässt Wechselstrom durch: Das Signal kommt herein, die Gleichspannungen stören sich nicht gegenseitig', s: 'Gummimembran: überträgt das Wackeln, nicht das Wasser' },
      { k: 'amp', t: 'Verstärkung', d: 'Ein kleiner Eingang, am Ausgang verstärkt und invertiert', f: 'A_u = −β·R_L′/r_be' },
      { k: 'clip', t: 'Verzerrung', d: 'Q-Punkt zu tief → Sperrbereich (oben abgeschnitten), zu hoch → Sättigungsbereich (unten abgeschnitten)', s: 'Der Wasserstand stößt an die Decke / an den Boden' }
    ] },
    5: { t: 'Q-Punkt stabilisieren: Spannungsteilerbias', f: [
      { k: 'q', t: 'Feste Vorspannung: empfindlich bei Transistorwechsel und Hitze', d: 'β verdoppelt sich oder die Temperatur steigt → I_C läuft mit, bis zur Sättigung' },
      { k: 'fb', t: 'R_e ergänzen', d: 'Steigt I_C, steigt U_E, sinkt U_BE, und I_C wird zurückgeholt (Gegenkopplung)', f: 'I_C ≈ (U_B − 0.7)/R_e' },
      { k: 'div', t: 'R_b1, R_b2 nageln U_B fest', d: 'Der Teilerstrom ist viel größer als der Basisstrom, U_B bewegt sich kaum', f: 'U_B ≈ V_CC·R_b2/(R_b1 + R_b2)' },
      { k: 'cap', t: 'C_e überbrückt', d: 'Gleichstrom bleibt genauso stabil, Wechselstrom geht an R_e vorbei, die Verstärkung ist wieder da', f: 'A_u ≈ −R_L′/R_e → −β·R_L′/r_be' }
    ] },
    6: { t: 'Die drei Grundschaltungen: jede mit ihren Stärken', f: [
      { k: 'amp', t: 'Emitterschaltung', d: 'Große Spannungsverstärkung, aber kleiner Eingangs- und nicht gerade kleiner Ausgangswiderstand', f: 'A_u = −β·R_L′/r_be' },
      { k: 'buf', t: 'Kollektorschaltung (Emitterfolger)', d: 'A_u ≈ 1, großer Eingangs- und kleiner Ausgangswiderstand: als Puffer', f: 'R_i ≈ (1+β)R_e′' },
      { k: 'cb', t: 'Basisschaltung', d: 'Phasengleiche Verstärkung, Eingangswiderstand nur einige zehn Ohm, gut für hohe Frequenzen', f: 'R_i ≈ r_be/(1+β)' },
      { k: 'tbl', t: 'Wie wählst du?', d: 'Für Verstärkung die Emitterschaltung, für schwere Lasten/Quellen mit hohem Innenwiderstand die Kollektorschaltung, für hohe Frequenzen die Basisschaltung' }
    ] },
    7: { t: 'Mehrstufig & Differenz: die „Differenz“ verstärken, den „Gleichtakt“ unterdrücken', f: [
      { k: 'dc', t: 'Direktkopplung', d: 'Ein Kondensator sperrt langsame Signale; ohne ihn kannst du auch Gleichspannung verstärken' },
      { k: 'drift', t: 'Nullpunktdrift', d: 'Ändert sich die Temperatur, läuft der Ausgang von selbst davon', s: 'Niemand rührt das Ventil an, und der Wasserstand läuft trotzdem davon' },
      { k: 'diff', t: 'Zwei gleiche Transistoren, die Differenz zählt', d: 'Die Drift ist auf beiden Seiten gleich und fällt bei der Subtraktion weg' },
      { k: 'tail', t: 'Langer Schwanz / Konstantstromquelle', d: 'Gegentakt wird genauso verstärkt, Gleichtakt wird vom Schwanz gebremst', f: 'K_CMR = |A_d/A_c|' }
    ] },
    8: { t: 'Integrierter OPV: mehrere Stufen zu einem Dreieck zusammengesetzt', f: [
      { k: 'mirror', t: 'Stromspiegel', d: 'Ein Transistor gibt den Strom vor, der andere kopiert ihn', s: 'Zwei Wasserhähne mit einem gemeinsamen Griff' },
      { k: 'act', t: 'Aktive Last', d: 'Die Stromquelle als R_c: hohe Verstärkung, ohne in die Sättigung zu geraten', f: 'A_u ≈ −1500' },
      { k: 'opa', t: 'Differenzeingang + Zwischenstufe + Ausgangsstufe', d: 'Zusammengeschrumpft zu einem Dreieck: der OPV', s: 'Das Superventil' },
      { k: 'vtc', t: 'Leerlauf: linearer Bereich nur ±0.1 mV', d: 'Nur mit Rückkopplung nutzbar', f: 'u_O = A_od(u_P − u_N)' }
    ] },
    9: { t: 'Frequenzgang: An beiden Enden fällt die Verstärkung ab', f: [
      { k: 'low', t: 'Tiefenabfall', d: 'Der Blindwiderstand von Koppel- / Überbrückungskondensatoren wird größer', f: 'X_C = 1/(2πfC)' },
      { k: 'bode', t: 'Frequenzgangkurve', d: 'Waagerecht: Frequenz logarithmisch; in der Mitte flach, an beiden Enden fallend', f: '−3 dB: 0.707-fach' },
      { k: 'cpi', t: 'Hochfrequenzabfall: Sperrschichtkapazitäten', d: 'C_π und C_μ schließen das Signal bei hohen Frequenzen kurz' },
      { k: 'miller', t: 'Millereffekt', d: 'C_μ wird um (1 + |A|) vergrößert und wird zum größten Hindernis', f: 'C_M ≈ (1 + |A|)·C_μ' },
      { k: 'bw', t: 'Durchlassbereich', d: 'zwischen f_L und f_H', f: 'BW = f_H − f_L' }
    ] },
    10: { t: 'Gegenkopplung: Stabilität gegen Verstärkung eingetauscht', f: [
      { k: 'open', t: 'Leerlaufverstärkung zu groß', d: 'Schon 1 mV treibt sie in die Sättigung zum Rechteck' },
      { k: 'fb', t: 'Einen Teil des Ausgangs zurückführen', d: 'Nur der Faktor F wird zurückgeführt; die geschlossene Verstärkung hängt fast nur von F ab', f: 'A_f = A/(1+AF) ≈ 1/F' },
      { k: 'good', t: 'Der Gewinn', d: 'Änderungen von A wirken nicht auf A_f; die Bandbreite wächst; der Ausgangswiderstand sinkt' },
      { k: 'pos', t: 'Falsch angeschlossen = Mitkopplung', d: 'Der Ausgang klebt an einer Versorgungsschiene und bleibt dort' },
      { k: 'osc', t: 'Zu viel Verzögerung = Selbsterregung', d: 'Die Phasenverschiebung dreht sich um eine halbe Periode, aus Gegenkopplung wird Mitkopplung; mit Kompensation schwingt nichts mehr' }
    ] },
    11: { t: 'Rechenschaltungen: virtueller Kurzschluss + virtueller Leerlauf', f: [
      { k: 'inv', t: 'Invertierender Verstärker', d: 'Der gesamte Eingangsstrom fließt über R_f', f: 'u_O = −(R_f/R_1)·u_I' },
      { k: 'vg', t: 'Virtueller Kurzschluss, virtueller Leerlauf, virtuelle Masse', d: 'Unter Gegenkopplung gilt u_P ≈ u_N, und die Eingänge ziehen keinen Strom' },
      { k: 'sum', t: 'Summieren, Subtrahieren', d: 'Mehrere Ströme addieren sich am Punkt der virtuellen Masse', f: 'u_O = −R_f(u_1/R_1 + u_2/R_2)' },
      { k: 'int', t: 'Integrieren / Differenzieren', d: 'Tausch den Kondensator ein: Rechteck → Dreieck, Dreieck → Rechteck', f: 'u_O = −(1/RC)∫u_I dt' }
    ] },
    12: { t: 'Aktive Filter: die gewünschte Frequenz behalten', f: [
      { k: 'noise', t: 'Signal + Störung', d: 'Auf dem 300-Hz-Nutzsignal liegt eine 3-kHz-Störung' },
      { k: 'rc', t: 'RC-Tiefpass', d: 'Der Kondensator leitet die schnelle Störung gegen Masse ab', f: 'f_c = 1/(2πRC)' },
      { k: 'load', t: 'Mit Last ändert sich alles', d: 'Passive Filter reagieren empfindlich auf die Last' },
      { k: 'buf', t: 'Folgerstufe dazu: aktiv', d: 'Vorne in Ruhe filtern, hinten in Ruhe nutzen' },
      { k: 'two', t: 'Zweite Ordnung ist steiler; R und C tauschen ergibt einen Hochpass', d: 'Die Störung sinkt von 32 % auf 11 %' }
    ] },
    13: { t: 'Oszillatoren und Komparatoren: absichtlich Mitkopplung', f: [
      { k: 'cmp', t: 'Komparator', d: 'OPV im Leerlauf: Überschreitet der Eingang die Schwelle, kippt der Ausgang auf eine Seite' },
      { k: 'hys', t: 'Schmitt-Trigger', d: 'Mitkopplung liefert zwei Schwellen; Störungen lassen den Ausgang nicht mehr wild springen' },
      { k: 'sq', t: 'Rechteck- / Dreieckgenerator', d: 'Schmitt-Trigger + RC (oder Integrator) kippen von selbst hin und her' },
      { k: 'wien', t: 'Wien-Brücke', d: 'Die Mitkopplung liefert bei f_0 den Faktor 1/3; 3-fache Verstärkung reicht gerade fürs Anschwingen', f: 'f_0 = 1/(2πRC), A ≥ 3' },
      { k: 'amp', t: 'Amplitudenstabilisierung', d: 'Dioden senken die Verstärkung bei großer Amplitude automatisch auf 3' }
    ] },
    14: { t: 'Leistungsverstärkung: Kraft und Wirkungsgrad', f: [
      { k: 'spk', t: 'Der Lautsprecher braucht viel Strom', d: 'Ein Spannungsverstärker schafft 8 Ω nicht' },
      { k: 'a', t: 'Klasse A', d: 'Großer Ruhestrom, wird auch ohne Ton heiß', f: 'η sehr niedrig' },
      { k: 'pp', t: 'Klasse-B-Gegentakt', d: 'Zwei Transistoren wechseln sich ab, im Ruhezustand kein Verbrauch', f: 'η_max = π/4 ≈ 78.5%' },
      { k: 'cross', t: 'Übergangsverzerrung', d: 'Nahe am Nulldurchgang leitet keiner der beiden', s: 'Bei der Übergabe lassen beide die Hände los' },
      { k: 'ab', t: 'Klasse AB', d: 'Zwei Dioden sorgen für Vorspannung, die Übergabe reißt nicht ab', f: 'Ruhestrom etwa 17 mA' }
    ] },
    15: { t: 'Gleichspannungsversorgung: von der Steckdose zur stabilen Gleichspannung', f: [
      { k: 'ac', t: 'Transformieren', d: '220 V Wechselspannung werden auf einen passenden Scheitelwert heruntergesetzt' },
      { k: 'rect', t: 'Gleichrichtung', d: 'Dioden lassen auch die negative Halbwelle in dieselbe Richtung fließen', f: 'U_O(AV) ≈ 0.9·U_2 (Brücke)' },
      { k: 'cap', t: 'Kapazitive Glättung', d: 'Füllt zwischen den Buckeln nach, die Welligkeit wird kleiner', f: 'Welligkeit ≈ I_O/(2fC)' },
      { k: 'zen', t: 'Zenerdiode', d: 'Schwankt das Netz, bleibt der Ausgang stehen; bei großem Strom kann sie nicht mehr', s: 'Überlaufventil' },
      { k: 'reg', t: 'Längsregler', d: 'Stelltransistor + Fehlerverstärker, wie der Festspannungsregler 7805', f: 'U_O = U_Z(1 + R_1/R_2)' }
    ] },
    16: { t: 'MOS-Sourceschaltung: Am Gate fließt kein Strom, trotzdem braucht sie einen Bias', f: [
      { k: 'gate', t: 'Gate an Masse = gesperrt', d: 'Der Gate-Strom ist null, aber erst mit U_GS über U_th gibt es einen Kanal; direkt an Masse bleibt U_D = V_DD, keine Verstärkung', s: 'Der Elektromagnet verbraucht kein Wasser, aber die Saugkraft muss die Mindestgrenze überschreiten', f: 'U_GS > U_th' },
      { k: 'div', t: 'Spannungsteiler R_g1, R_g2 + R_s', d: 'U_G kommt vom Teiler, U_GS = U_G − I_D·R_s; Quadratgesetz lösen und die Wurzel mit U_GS < U_th verwerfen', s: 'Zwei dünne Rohre teilen den Wasserdruck, das dünne Ausgangsrohr bremst von selbst', f: 'I_D = K(U_GS − U_th)²' },
      { k: 'q', t: 'Der Q-Punkt liegt mitten im Konstantstrombereich', d: 'I_D = 0.5 mA, U_GS = 3 V, U_D = 7 V, U_DS ≥ U_GS − U_th', f: 'U_G = V_DD·R_g2/(R_g1 + R_g2)' },
      { k: 'amp', t: 'Steilheit g_m und Verstärkung', d: 'g_m = 2K(U_GS − U_th) = 1 mS; mit C_s: A_u = −g_m R_d = −10, ohne C_s nur −3.3', s: 'Etwas mehr Saugkraft, wie viel mehr Durchfluss?', f: 'A_u = −g_m R_d' },
      { k: 'buf', t: 'Großer Eingangswiderstand', d: 'R_i = R_g1 ∥ R_g2 = 66.7 kΩ, viel größer als bei der Emitterschaltung (etwa 1.3 kΩ); als Bonus die Drainschaltung: A_u ≈ 0.67, kleiner Ausgangswiderstand', f: 'R_i = R_g1 ∥ R_g2' }
    ] },
    17: { t: 'OPV in der Praxis: Auf dem Papier stimmt es, auf der Platine brauchst du noch vier Details', f: [
      { k: 'amp', t: 'Standardschaltung', d: 'Nicht invertierender Verstärker R_f = 10 kΩ, R_1 = 1 kΩ: Verstärkung 11, 0.2 V Eingang → 2.2 V Ausgang, Bandbreite bei geschlossener Schleife etwa GBW/11 = 91 kHz', s: 'Das dünne Rückkopplungsrohr legt den Faktor 11 fest', f: 'A = 1 + R_f/R_1' },
      { k: 'buf', t: 'Versorgungsentkopplung', d: 'Streuinduktivität der Zuleitung 100 nH, der Sprung von 20 mA/10 ns der Ausgangsstufe erzeugt etwa 210 mV Störimpuls; mit 0.1 µF direkt am Versorgungsanschluss etwa 22 mV, 3 cm entfernt etwa 47 mV', s: 'Der kleine Reservebehälter gehört direkt an den Zulauf', f: 'U = L·di/dt' },
      { k: 'gate', t: 'Eingangsschutz', d: 'R_in = 10 kΩ + zwei Dioden: Bei versehentlichen 30 V wird der Eingang bei etwa ±12.7 V geklemmt, der Strom beträgt etwa 1.73 mA', s: 'Ein dünnes Strombegrenzungsrohr und Rückschlagventile leiten den hohen Wasserstand ab', f: 'I = (30 − 12.7)/R_in' },
      { k: 'clip', t: 'Kapazitive Last und R_iso', d: 'Kabel mit 100 nF: Phasenrand etwa 33°, Überschwingen etwa 38 %; mit 47 Ω in Reihe etwa 74°, Überschwingen etwa 1.9 %, bei 1 kHz Dämpfung etwa 0.04 %', s: 'Ein kleines dünnes Rohr am Ausgang, und es schießt nicht mehr über', f: 'f = 1/(2π·R_iso·C_L) ≈ 33.9 kHz' },
      { k: 'div', t: 'Einfachversorgung: Bias und Rail-to-Rail', d: '2.5-V-Bias hält den Ausgang zwischen 0.3 und 4.7 V; ein gewöhnlicher OPV schafft nur 1.5 bis 3.5 V (bei 0.2 V Eingang etwa 70 % begrenzt), Rail-to-Rail 0.05 bis 4.95 V', s: 'Halbe Höhe als Fundament; wie weit der Ausgang schwingen kann, hängt vom Ventil ab', f: '2.5 V ± 2.2 V' }
    ] },
    18: { t: 'Fehlersuche und Messung: Der Messvorgang selbst verändert die Schaltung', f: [
      { k: 'div', t: 'Auch Multimeter haben einen Eingangswiderstand', d: '10 V an einem 1-MΩ/1-MΩ-Teiler ergeben theoretisch 5.00 V; ein 10-MΩ-Multimeter liest 4.76 V (−4.8%), bei einem 100-kΩ-Teiler beträgt der Unterschied nur 0.5%', s: 'Das dünne Messrohr des Wasserzählers nimmt ein wenig Wasser mit', f: 'U = 10 × (R_2∥R_m)/(R_1 + R_2∥R_m)' },
      { k: 'buf', t: 'Tastkopf ×1 und ×10', d: 'Signalquellen-Innenwiderstand 10 kΩ: ×1 (120 pF) Anstiegszeit etwa 2.64 µs, ×10 (15 pF) etwa 0.33 µs; die 1-MHz-Grundwelle kommt nur mit 0.13 bzw. 0.73 durch', s: 'Ein Tastkopf ist ein kleines Wasserbecken; es dauert, bis es gefüllt ist', f: 't_r = 2.2·R_s·C' },
      { k: 'clip', t: 'Tastkopfkompensation', d: 'Nur mit C_1 = R_2C_2/R_1 = 15 pF ist die Rechteckwelle flach; 12 pF ergeben nur 82%, 18 pF schießen auf 118%', s: 'Dreh am kleinen Becken, bis beide Seiten dasselbe Verhältnis haben', f: 'R_1C_1 = R_2C_2' },
      { k: 'gate', t: 'Masseklemme und Bandbreite', d: 'Eine lange Masseklemme mit 100 nH schwingt bei etwa 130 MHz nach, Überschwingen etwa 36% (Federmassekontaktstift 10 nH schwingt nicht nach); ein 100-MHz-Oszilloskop zeigt eine 5-ns-Flanke als etwa 6.1 ns', s: 'Ein langes Rücklaufrohr hat viel Trägheit; auch der Schreiber hat eine Reaktionsgeschwindigkeit', f: 't_r = 0.35/BW' },
      { k: 'amp', t: 'Kopplung, Trigger und stufenweise Fehlersuche', d: 'Mit AC-Kopplung belegt die 50-mV-Welligkeit bei 10 mV/Teil 5 Teile; steht der Triggerpegel im Signal, bleibt das Bild ruhig; bei einer Störung prüfst du zuerst V_CC, dann U_B ≈ 2.28 V und U_C ≈ 7.32 V, danach das Signal (Verstärkung −159, bei unterbrochenem C_e −2.9)', s: 'Folge dem Wasserfluss und prüfe Stufe für Stufe', f: 'Versorgung → Arbeitspunkt → Signal' }
    ] },
    19: { t: 'Signalaufbereitungskette und ADC: Sensor → Verstärker → Filter → ADC', f: [
      { k: 'amp', t: 'Genau bis zum Vollausschlag verstärken', d: 'Wägebrücke: Vollausschlag 10 mV, ohne Verstärkung nur 0.3% des 3.3-V-Bereichs (Code 12, etwa 400 g pro Code); mit Instrumentenverstärker G = 330 (R_G = 152 Ω) dann 3.3 V, Code 4095, etwa 1.2 g pro Code', s: 'Der kleine Kolben drückt den Wasserstand zu niedrig; verstärke zuerst, bis das Messlineal voll ist', f: 'G = 1 + 50 kΩ/R_G' },
      { k: 'div', t: 'Bitanzahl und LSB', d: '12 Bit: 1 LSB = 3.3 V/4096 = 0.806 mV, auf die Sensorseite bezogen 2.44 µV; 8 / 10 / 16 Bit ergeben 39.1 / 9.77 / 0.153 µV; mehr Bits heißt nicht genauer', s: 'In wie viele Teile das Messlineal unterteilt ist', f: '1 LSB = V_ref/2^N' },
      { k: 'buf', t: '50 Hz herausfiltern', d: '5 mV Störung bei 50 Hz: RC erster Ordnung (10 Hz) lässt nur 0.196 übrig (0.98 mV, etwa 400 Codes), zu wenig; zweite Ordnung ergibt 0.040 (etwa 82 Codes) plus digitale Mittelung; Einschwingen etwa 0.13 s', s: 'Dünnes Rohr plus Gummimembran; eine Stufe reicht nicht, zwei Stufen plus Mittelung', f: '|A| = 1/√(1 + (f/f₀)²)' },
      { k: 'clip', t: 'Abtastung und Aliasing', d: 'Abtastung mit 1 kHz faltet 900 Hz auf 100 Hz; ein Antialiasing-Tiefpass bei 10 Hz: erste Ordnung 55.6 µV ≈ 23 LSB, zweite Ordnung 0.62 µV ≈ 0.25 LSB; gefiltert werden muss vor der Abtastung', s: 'Machst du zu langsam Fotos, werden schnelle Dinge zu falsch langsamen', f: '|f − k·f_s|' },
      { k: 'gate', t: 'Referenz und 4–20 mA', d: 'Referenz driftet 0.1%: Vollausschlag-Code 4091.9, 4.1 LSB zu klein (ratiometrische Messung gleicht es aus); in der Stromschleife ist der Strom entlang der Leitung gleich, an 250 Ω liegen 1–5 V, 0 mA = Leitung unterbrochen', s: 'Die Skalenplatte dehnt sich und schrumpft; so lang die Leitung auch ist, der Fluss bleibt gleich', f: 'Code = V_in/V_ref × 2^N' }
    ] }
  };
  /* 小图标：几笔线条示意（不追求像，只做视觉锚点） */
  const ICON = {
    atom: '<circle cx="0" cy="0" r="10" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="0" cy="0" r="3"/>',
    pair: '<circle cx="-8" cy="0" r="6" fill="#1f5fe0"/><circle cx="8" cy="0" r="6" fill="none" stroke="#c2410c" stroke-width="2.5"/>',
    np: '<rect x="-20" y="-10" width="20" height="20" fill="#e9d5ff"/><rect x="0" y="-10" width="20" height="20" fill="#fed7aa"/>',
    hill: '<path d="M-22 6 L-6 6 Q0 -12 6 -12 L22 -12" fill="none" stroke="currentColor" stroke-width="2.5"/>',
    fwd: '<path d="M-14 -10 L6 0 L-14 10 Z"/><path d="M8 -10 V10" stroke="currentColor" stroke-width="3"/>',
    amp: '<path d="M-22 0 Q-16 -6 -10 0 T2 0" fill="none" stroke="#1f5fe0" stroke-width="2"/><path d="M4 0 Q10 -14 16 0 T28 0" fill="none" stroke="#c2410c" stroke-width="2.5"/>',
    clip: '<path d="M-20 4 Q-12 -14 -4 -10 L4 -10 Q12 -14 20 4" fill="none" stroke="#c2410c" stroke-width="2.5"/>'
  };
  const ic = k => ICON[k] || '';   // 没有专门图标的帧就不画，免得出现没意义的空圈
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const sup = s => esc(s).replace(/\^\{([^}]*)\}/g, '<tspan baseline-shift="super" font-size="10">$1</tspan>');
  /* Wrap summary text. CJK: ~n chars per line; Latin: word-wrap at ~26 chars. */
  const wrapT = (s, n) => {
    const str = String(s);
    if (/\s/.test(str) && !/[\u4e00-\u9fff]/.test(str)) {
      const out = []; let cur = '';
      for (const w of str.split(/\s+/)) { if (!w) continue; if (!cur) cur = w; else if ((cur + ' ' + w).length > 26) { out.push(cur); cur = w; } else cur += ' ' + w; }
      if (cur) out.push(cur); return out;
    }
    const out = []; let cur = ''; for (const ch of str) { cur += ch; if (cur.length >= n && /[，、；：。 ）)]/.test(ch)) { out.push(cur); cur = ''; } else if (cur.length >= n + 4) { out.push(cur); cur = ''; } } if (cur) out.push(cur); return out;
  };
  const wrapBy = (s, max) => { const str = String(s); const out = []; let cur = ''; for (const w of str.split(/\s+/)) { if (!w) continue; if (!cur) { } else if ((cur + ' ' + w).length <= max) { cur += ' ' + w; continue; } else { out.push(cur); cur = ''; } if (w.length > max) { const parts = Math.ceil(w.length / (max - 1)); let at = 0; for (let k = 0; k < parts; k++) { const sz = Math.ceil((w.length - at) / (parts - k)); const chunk = w.slice(at, at + sz); at += sz; if (k < parts - 1) out.push(chunk + '-'); else cur = chunk; } } else cur = w; } if (cur) out.push(cur); return out.length ? out : ['']; };
  function svg(ch, soft) {
    const c = D[ch]; if (!c) return '';
    const W = 220, gx = 46, gy = 40;
    const lines = c.f.map(fr => wrapT(soft && fr.s ? fr.s : fr.d, 14));
    const titleLines = c.f.map(fr => wrapBy(fr.t, Math.max(8, Math.floor((W - 42 - 66) / 8.4))));
    const maxL = Math.max(...lines.map(l => l.length));
    const maxTL = Math.max(...titleLines.map(l => l.length));
    const n = c.f.length, cols = n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), H = (soft ? 130 : 170) + Math.max(0, maxL - 4) * 20 + Math.max(0, maxTL - 1) * 19;
    const w = cols * W + (cols - 1) * gx + 20;
    const chLines = wrapBy(c.t, Math.max(12, Math.floor((w - 24) / 11.2)));
    const topExtra = (chLines.length - 1) * 26;
    const h = rows * H + (rows - 1) * gy + 60 + topExtra;
    let g = chLines.map((ln, j) => `<text x="${w / 2}" y="${30 + j * 26}" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${esc(ln)}</text>`).join('');
    const pos = i => { const r = Math.floor(i / cols), cc = r % 2 ? cols - 1 - (i % cols) : i % cols; return [10 + cc * (W + gx), 50 + topExtra + r * (H + gy)]; };   // 蛇形排列：第二行从右往左，箭头不交叉
    c.f.forEach((fr, i) => {
      const [x, y] = pos(i);
      g += `<g transform="translate(${x},${y})"><rect width="${W}" height="${H}" rx="12" fill="var(--sumbg,#fffdf8)" stroke="currentColor" stroke-opacity=".25"/>`;
      g += `<circle cx="22" cy="22" r="13" fill="#1f5fe0"/><text x="22" y="27" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${i + 1}</text>`;
      g += `<g transform="translate(${W - 34},24)" fill="currentColor" color="currentColor">${ic(fr.k)}</g>`;
      titleLines[i].forEach((ln, j) => { g += `<text x="42" y="${28 + j * 18}" font-size="15" font-weight="800" fill="currentColor">${esc(ln)}</text>`; });
      lines[i].forEach((ln, j) => { g += `<text x="14" y="${58 + (titleLines[i].length - 1) * 18 + j * 20}" font-size="13.5" fill="currentColor" fill-opacity=".85">${esc(ln)}</text>`; });
      if (fr.f && !soft) { const fsz = fr.f.length > 30 ? 10.5 : fr.f.length > 24 ? 12 : 13.5; g += `<rect x="10" y="${H - 38}" width="${W - 20}" height="28" rx="6" fill="#1f5fe0" fill-opacity=".09"/><text x="${W / 2}" y="${H - 19}" text-anchor="middle" font-size="${fsz}" font-weight="700" fill="#1f5fe0">${sup(fr.f)}</text>`; }
      g += '</g>';
      if (i < n - 1) { const [x2, y2] = pos(i + 1); let a, b;
        if (y2 === y) { const dir = x2 > x ? 1 : -1; a = [dir > 0 ? x + W + 4 : x - 4, y + H / 2]; b = [dir > 0 ? x2 - 6 : x2 + W + 6, y2 + H / 2]; }
        else { a = [x + W / 2, y + H + 4]; b = [x2 + W / 2, y2 - 6]; }
        g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#c2410c" stroke-width="3" marker-end="url(#sumArr)"/>`; }
    });
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${esc(c.t)}: Kapitelübersicht"><defs><marker id="sumArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#c2410c"/></marker></defs>${g}</svg>`;
  }
  /* 软核比喻对照表（数据在 analogy.js）：每个比喻对应真实里的什么、在哪类问题上会推错 */
  function analogy(ch, soft) {
    const a = window.Analogy && Analogy[ch]; if (!a) return '';
    return '<details class="sumana"' + (soft ? ' open' : '') + '><summary>Soft-Core im Vergleich: Wo stößt jedes Modell an seine Grenzen?</summary><p class="sab">' + esc(a.base) + '</p>' +
      '<table><tr><th>Im Modell</th><th>In der Schaltung</th><th>Wo führt dich das Modell zu falschen Schlüssen?</th></tr>' + a.rows.map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>').join('') + '</table>' +
      (a.second ? '<p class="sab"><b>Ein anderes Modell:</b></p><table><tr><th>Zweites Modell</th><th>Erklärt gut</th><th>Grenzen</th></tr>' + a.second.map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>').join('') + '</table>' : '') + '</details>';
  }
  function open(ch, soft) {
    let box = document.getElementById('sumBox');
    if (!box) { box = document.createElement('div'); box.id = 'sumBox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Kapitelübersicht'); document.body.appendChild(box);
      box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-x]')) box.hidden = true; });
      addEventListener('keydown', e => { if (e.key === 'Escape') box.hidden = true; }); }
    box.innerHTML = `<div class="sumin"><button type="button" class="sumx" data-x aria-label="Schließen">×</button><div class="sumk">Kapitelübersicht · Kapitel ${ch}${soft ? ' (Soft-Core)' : ''} · Lies von 1 → ${D[ch] ? D[ch].f.length : ''}. Jedes Feld beantwortet die Frage aus dem vorherigen.</div>${svg(ch, soft)}${analogy(ch, soft)}<p class="sumt">Schließ die Übersicht und erklär alles selbst vom ersten bis zum letzten Feld. Wozu brauchst du jeden Schritt? Was löst er? Wenn du hängen bleibst, schau dir den entsprechenden Schritt noch einmal an.</p></div>`;
    box.hidden = false;
  }
  window.Summary = { open, svg, has: ch => !!D[ch] };
})();
