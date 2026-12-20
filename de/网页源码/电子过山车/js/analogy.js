/* 软核比喻对照表：每章一张。每个比喻都是"拐杖"——标出它对应真实里的什么，以及在哪类问题上会推错；
   关键地方再给第二个比喻，说清各自适用在哪、不适用在哪。出现在章末总结图的下方（"比喻对照表"）。
   rows：[比喻里的东西, 真实里对应, 在哪类问题上会推错]；second：[第二个比喻, 适合讲什么, 不适合讲什么]。 */
window.Analogy = (function () {
  const WATER = 'Wasserweg: Pumpe = Versorgung V_CC, Wasserstand = Spannung (Höhe), Wasserfluss = Strom, dünnes Rohr = Widerstand, Wasserbecken-Oberfläche = Masse (0 V), Gummimembran = Kondensator';
  return {
    1: {
      base: 'Murmeltisch: Murmeln = Elektronen, Mulden = Löcher, Rütteln des Tisches = Wärmebewegung, Rampe = Potenzialbarriere, Wagenheber = angelegte Spannung',
      rows: [
        ['Murmeln', 'Elektronen', 'Auf die Murmeln wirkt nur die Schwerkraft. Elektronen sind negativ geladen: Wo das elektrische Potenzial höher ist, ist ihre Energie niedriger. Wenn du wissen willst, wohin sich Elektronen bewegen, denk an diesen Zusammenhang.'],
        ['Mulde (Loch)', 'Unbesetzter Platz in einer Bindung', 'Benachbarte Elektronen rücken nacheinander nach. Dadurch scheint die freie Stelle in die Gegenrichtung zu wandern. Ein Loch ist daher kein Kügelchen mit derselben Masse wie ein Elektron.'],
        ['Rampe', 'Inneres Feld / Potenzialbarriere', 'Die ortsfesten Ionen im Gitter erzeugen die Rampe. Selbst wenn die freien Elektronen weg sind, bleibt die Barriere bestehen.'],
        ['Wagenheber hebt die Rampe an', 'Sperrbetrieb', 'Ein paar Murmeln vom P-Tisch rollen die Rampe hinunter. Das entspricht dem Sperrsättigungsstrom. Je höher die Temperatur, desto mehr kommen durch.']
      ],
      second: [['Rückschlagventil (Wasserrohr)', 'Durchlass in einer Richtung, Sperre in der anderen (Gleichrichtung, Verpolschutz)', 'Für die Temperaturabhängigkeit des Stroms und den exponentiellen Zusammenhang zwischen Strom und Spannung brauchst du wieder den Murmeltisch.']]
    },
    2: {
      base: 'Murmelbahn: Klippe = Kollektorübergang, schmale Brücke = dünne Basis, Bauarbeiter füllt Löcher = Basisstrom, Wagenheber ①② = U_BE, U_CE',
      rows: [
        ['Klippe', 'Kollektorübergang in Sperrrichtung', 'So tief die Klippe auch ist: Die Zahl derer, die pro Sekunde hinunterfallen, bleibt gleich (Konstantstrom). Leite daraus nicht ab „je tiefer die Klippe, desto mehr fallen hinunter“ – das würde U_CE zur Steuergröße machen.'],
        ['Schmale Brücke', 'Dünne Basis', 'β wird von der „Länge“ der Brücke (Basisdicke) bestimmt, nicht von der Breite; je dünner, desto mehr Murmeln schaffen es, bevor sie ins Loch fallen. Leite nicht ab „je breiter die Basis, desto besser“.'],
        ['Bauarbeiter füllt Löcher', 'Basisstrom I_B', 'Der Bauarbeiter ersetzt nur die wenigen, die ins Loch gefallen sind; wer wirklich bestimmt, wie viele starten, ist Wagenheber ① (U_BE). I_B „schiebt“ I_C nicht an.'],
        ['Kollektor-Tisch anheben', 'Sättigung', 'Die Murmeln rollen zurück: I_C ist nicht mehr β·I_B. Der Transistor ist „am Limit“, nicht kaputt.']
      ],
      second: [['Wasserhahn + Ventil', 'Zeigt „kleiner Fluss steuert großen Fluss“ (die Grundidee der Verstärkung)', 'Kann nicht erklären, warum β ungefähr fest ist und I_C exponentiell von U_BE abhängt']]
    },
    3: {
      base: 'Murmelbrett + Elektromagnet: Elektromagnet = Gate, das heruntergezogene Podest = gebildeter Kanal, Fluss = Strom im Kanal, Wasserfall = Abschnürung',
      rows: [
        ['Elektromagnet', 'Gate (elektrisches Feld)', 'Ein echtes Gate liegt hinter einer Isolierschicht und arbeitet mit einem elektrischen Feld, nicht mit einem magnetischen; bei Gleichstrom zieht es fast keinen Strom. Leite nicht ab „das Gate braucht Strom wie eine Magnetspule“.'],
        ['Podest sinkt nicht', 'Schwellenspannung U_th', 'Unterhalb der Schwelle fließt noch ein winziger Strom (Subthreshold, exponentiell klein); „gar keiner“ ist nur eine Näherung.'],
        ['Flussende wird zum Wasserfall', 'Abschnürung', 'Abschnürung heißt nicht Abschalten: Der Fluss fließt weiter, aber seine Stärke ändert sich nicht mehr mit der Höhe des drainseitigen Tisches. Leite nicht ab „bei größerem U_DS wird der Strom null“.'],
      ],
      second: [['Wasserhahn-Öffnung', 'Zeigt „Spannungssteuerung; nach der Sättigung ändert sich der Fluss nicht mehr“', 'Kann nicht erklären, „warum das Gate keinen Strom zieht“']]
    },
    4: {
      base: WATER + '; Ventil = Bipolartransistor, Steueranschluss = Basis',
      rows: [
        ['Wasserstand = Spannung', 'Spannung (Potenzial)', 'Der Wasserstand steht für Spannung, nicht für Strom. Steht das Wasser an beiden Enden eines Widerstands gleich hoch, fließt kein Strom.'],
        ['Steueranschluss des Ventils', 'Basis', 'Auch die echte Basis zieht selbst ein wenig Strom I_B; im Wasserweg verhält sich der Steueranschluss wie ein dünnes Rohr, das kein Wasser trinkt – das vergisst man leicht.'],
        ['Gummimembran', 'Koppelkondensator', 'Wasser geht nicht durch die Membran; sie wölbt sich, wenn man drückt, und geht zurück – daher „blockt Gleichstrom, lässt Wechselstrom durch“. Ein echter Kondensator wird von langsamen Signalen aber voll geladen, deshalb fällt die Verstärkung bei niedrigen Frequenzen ab.'],
        ['Kleiner Kolben', 'Signalquelle', 'Der Kolben ist zum Becken offen und lässt das Wasser am Steueranschluss entweichen; ein echtes Mikrofon ist nicht so. Schließt du es direkt an, wird die Basis in die Nähe von 0 V gezogen – übernimm den Kolben also nicht eins zu eins.']
      ],
      second: [['Hebel (Drehpunkt in der Mitte)', 'Zeigt das Minuszeichen bei A_u: Ein Ende drückst du nach unten, das andere schnippt nach oben = Phasenumkehr', 'Erklärt keine Energie: Ein Hebel verstärkt keine Leistung, die Leistung des Verstärkers kommt aus der Versorgung']]
    },
    5: {
      base: WATER + '; Auslassrohr R_e = ein Schwimmer, der von selbst bremst',
      rows: [
        ['Schwimmer korrigiert den Wasserstand', 'Gegenkopplung durch R_e', 'Der Schwimmer bewegt sich langsam; in der Schaltung gilt ein Gleichungssystem gleichzeitig – es gibt kein Nacheinander von „erst hochschießen, dann zurückgeholt werden“. Für die Berechnung des Arbeitspunkts löst du die Gleichungen direkt zusammen, nicht in der Reihenfolge der Geschichte.'],
        ['Ventil wird locker', 'β steigt / Temperatur steigt', 'Ein Ventil wird meist durch Verschleiß locker und springt nicht zurück; die Temperaturabhängigkeit von β geht nach dem Abkühlen wieder zurück.'],
        ['Festgenagelter Wasserstand', 'U_B (Spannungsteiler)', 'Der Teilerstrom muss viel größer als der Basisstrom sein, damit der Stand „festgenagelt“ bleibt; sonst wird U_B heruntergezogen.']
      ],
      second: [['Thermostat', 'Zeigt die Idee „Abweichung automatisch korrigieren“', 'Erklärt nicht, dass mehrere Gleichstromgrößen gleichzeitig gelten: Dafür brauchst du Gleichungen']]
    },
    6: {
      base: WATER + '; große / kleine Membran am Steueranschluss = großer / kleiner Eingangswiderstand',
      rows: [
        ['Große Membran anschließen', 'Großer Eingangswiderstand', '„Lässt sich kaum bewegen“ gilt nur für das Wackeln; der Wasserstand im Ruhezustand bleibt. Leite daraus nicht ab, dass „der Eingang der Basisschaltung keinen Gleichstrom hat“.'],
        ['Der Unterschied von 0.7 V', 'Kollektorschaltung: Der Emitter folgt der Basis', 'Die 0.7 V ändern sich mit dem Strom ein wenig; deshalb ist die Verstärkung etwas kleiner als 1 und nicht genau gleich 1.'],
        ['„Folgen“ ohne Spannungsverstärkung', 'Stromverstärkung + Impedanzwandlung', 'Leite daraus nicht ab, dass „die Kollektorschaltung nutzlos ist“: Sie treibt auch schwere Lasten und Quellen mit hohem Innenwiderstand an.']
      ],
      second: [['Getriebe (Zahnräder)', 'Erklärt die Impedanzwandlung: Die Spannung bleibt, die Kraft wird groß', 'Kann die Phase nicht erklären (phasengleich / phasenverkehrt)']]
    },
    7: {
      base: WATER + '; zwei Wasserbehälter = zwei Transistoren, der Schwanz = die gemeinsame Konstantstromquelle',
      rows: [
        ['Beide Behälter steigen gemeinsam', 'Gleichtaktsignal', 'In Wirklichkeit sind die beiden Transistoren getrennt und teilen nur den Schwanz; verbundene Behälter würden die Unterschiede ausgleichen – das gibt es in der Schaltung nicht.'],
        ['Einer steigt, der andere sinkt', 'Gegentaktsignal', 'Gegentakt lässt sich verstärken, weil der Schwanzstrom gleich bleibt: Auf der einen Seite mehr, auf der anderen weniger.'],
        ['Negativer Wasserstand am Schwanz', 'Negative Versorgung V_EE', 'Negative Spannung ist nichts Geheimnisvolles – sie liegt nur eine Ebene tiefer als der Wasserspiegel des Beckens.']
      ],
      second: [['Wippe', 'Macht „Gegentakt: einer rauf, einer runter / Gleichtakt: alles hebt sich gemeinsam“ am anschaulichsten', 'Kann die Größe von K_CMR nicht erklären: Dafür musst du den Innenwiderstand des Schwanzes ansehen']]
    },
    8: {
      base: WATER + '; Stromspiegel = zwei Wasserhähne mit einem gemeinsamen Griff',
      rows: [
        ['Gemeinsamer Griff', 'Stromspiegel', 'In Wirklichkeit sind die beiden Transistoren nicht ganz gleich; das Kopieren hat einen Fehler von 1%–2% und hängt auch von β und der Ausgangsspannung ab; „gleich groß“ gilt nur näherungsweise.'],
        ['Selbst einstellende Last', 'Aktive Last', 'Die Verstärkung in die Tausende kommt daher, dass sie „für Gleichstrom nur einen kleinen Spannungsabfall macht, für das Signal aber wie ein sehr großer Widerstand wirkt“; leite daraus nicht ab, dass „eine größere Last immer besser ist“ – der Gleichspannungsabfall frisst die Spannung des Transistors auf.'],
        ['Superventil', 'OPV', 'Ein echter OPV braucht positive und negative Versorgung; der Ausgang erreicht die Versorgungsspannung nicht, sondern nur etwa ±11 V.']
      ],
      second: [['Fotokopierer', 'Erklärt „Stromspiegel = eine Kopie des Stroms“', 'Kann nicht erklären, „warum der kopierte Strom als hochohmige Last dienen kann“']]
    },
    9: {
      base: WATER + '; Gummimembran = Kondensator, Trägheit des Wassers = Verzögerung über der Frequenz',
      rows: [
        ['Das Wasser hat Trägheit', 'Laden und Entladen des Kondensators braucht Zeit', 'Die Elektronen im Stromkreis haben kaum Trägheit; die Verzögerung kommt allein vom Laden und Entladen der Kondensatoren. Schiebe nicht die „Masse des Wassers“ als Ursache vor.'],
        ['Kleine Membran (Sperrschichtkapazität)', 'C_π, C_μ', 'Sperrschichtkapazitäten kannst du nicht ausbauen, und sie ändern sich mit der Spannung; die Membran im Wasserkreis schon.'],
        ['Millerverstärkung', 'C_μ × (1+|A|)', '„100-fache Vergrößerung“ heißt in Wahrheit, dass die Spannungsdifferenz an der Membran etwa 101-mal so groß ist; die Membran selbst wird nicht größer.']
      ],
      second: [['Feder + Masse', 'Erklärt „zu schnell kann nicht mehr folgen“ (Hochfrequenzabfall)', 'Kann nicht erklären, „warum die Verstärkung trotzdem exponentiell / pro Oktave fällt“']]
    },
    10: {
      base: WATER + '; Rücklaufrohr = Rückkopplungsnetzwerk, Superventil = OPV',
      rows: [
        ['Schwimmer-Rücklauf', 'Gegenkopplung', 'Die „Stabilität“ der Verstärkung kommt daher, dass A viel größer als 1/F ist; leite daraus nicht ab, „die Rückkopplung macht den OPV selbst besser“. Der OPV ist unverändert, nur die ganze Schaltung ist ihm gegenüber unempfindlich geworden.'],
        ['Geschlossenes Ventil', 'Gesättigter Ausgang', '„Geschlossen“ heißt in Wirklichkeit −11 V, nicht 0 V.'],
        ['Verspäteter Rücklauf', 'Phasenverschiebung → Selbsterregung', 'Die Verzögerung im Wasserkreis beruht auf der Trägheit des Wassers; im OPV ist es die Phasenverzögerung durch die Kapazitäten der einzelnen Stufen.']
      ],
      second: [['Thermostat / Tempomat', 'Erklärt die Idee „weicht es ab, wird zurückgezogen“', 'Kann die Rechnung „Verstärkung gegen Bandbreite“ nicht erklären: Dafür musst du die GBW ansehen']]
    },
    11: {
      base: WATER + '; Wasserstandsanzeiger = virtueller Kurzschluss, Wasserstand am −-Anschluss = virtuelle Masse',
      rows: [
        ['Wasserstand am −-Anschluss = Wasseroberfläche', 'Virtuelle Masse', 'In Wirklichkeit sind es einige zehn Mikrovolt – er ist nicht wirklich an den Wassertank angeschlossen. Erst bei größerem Rückkopplungswiderstand wird die Abweichung sichtbar.'],
        ['Ein Anschluss, der kein Wasser trinkt', 'Virtueller Leerlauf', 'Ein echter OPV hat auch einen Eingangsstrom im nA-Bereich; „trinkt kein Wasser“ ist nur eine Näherung.'],
        ['Eine dichte Gummimembran', 'Idealer Kondensator (Integration)', 'Ein echter Kondensator hat Leckstrom, und der Ausgang läuft bis in die Sättigung – besonders wenn am Eingang etwas Gleichspannung liegt.']
      ],
      second: [['Wippe', 'Erklärt „virtueller Kurzschluss: Beide Anschlüsse bewegen sich gemeinsam“', 'Kann Summieren und Integrieren nicht erklären']]
    },
    12: {
      base: WATER + '; dünnes Rohr + Wassertank = RC, Sieb = Filter',
      rows: [
        ['Sieb', 'Filter', 'Das Sieb hält „groß“ zurück; der RC-Tiefpass hält „schnell“ zurück: Schnelles wird vom Wassertank gegen Masse abgeleitet, Langsames kommt durch.'],
        ['Der Tank zweigt Wasser ab', 'RC-Tiefpass', 'Schließt du eine Last an, liegt sie parallel zum Tank und zweigt mit ab – dadurch ändert sich das Verhalten. Deshalb „fürchten“ passive Filter die Last.'],
        ['Eine Folgerstufe ergänzen', 'Aktiver Filter', 'Der Folger trennt nur ab und filtert selbst nicht; gefiltert wird weiterhin vom RC davor.']
      ],
      second: [['Damm + Hochwasserüberlauf', 'Erklärt „die schnelle Flutspitze wird abgeleitet, der langsame Wasserstand bleibt“', 'Kann Größen wie die Grenzfrequenz oder −40 dB pro Dekade nicht erklären']]
    },
    13: {
      base: WATER + '; Hysterese = Wippe mit Totzone',
      rows: [
        ['Die Wippe kippt', 'Der Komparator kippt', 'Die Wippe kippt durch Gewicht; der Komparator vergleicht Spannungen, und seine beiden Umschlagschwellen sind Spannungen.'],
        ['Totzone', 'Hysterese', 'Die Breite der Totzone (die Hysterese) hängt vom Widerstandsverhältnis ab, nicht von „Reibung“; mach den Rückkopplungswiderstand größer, und die Hysterese wird kleiner.'],
        ['Der Eimer kippt immer wieder', 'Rechteckgenerator', 'Wann wirklich gekippt wird, entscheidet das Laden und Entladen von RC bis zur Schwelle; die Periode ist T = 2RC·ln(1+2R_2/R_f).']
      ],
      second: [['Pendel + Hemmung', 'Erklärt „kippt von selbst immer wieder hin und her“', 'Kann das Anschwingen nicht erklären: Ein Pendel braucht einen Anstoß, die Schaltung schwingt allein durch Rauschen an']]
    },
    14: {
      base: WATER + '; dickes Rohr = großer Strom, Lautsprecher = schwere Last',
      rows: [
        ['Dickes Rohr', 'Leistungsverstärkung', 'Verstärkt wird „Kraft“ (Strom), nicht der Wasserstand: Die Spannungsverstärkung kann bei 1 liegen.'],
        ['Ein ständig offenes dickes Rohr', 'Klasse A', 'Wird auch ohne Ton heiß: Der Wirkungsgrad liegt nur bei etwa 4 %, der Rest wird zu Wärme.'],
        ['Zwei Leute drücken und ziehen abwechselnd', 'Klasse-B-Gegentakt', 'Im Moment der Übergabe ist keiner der beiden Transistoren offen – daher kommt die Übergangsverzerrung; mach daraus nicht „Sind beide Transistoren gleich groß, gibt es keine Verzerrung“.'],
      ],
      second: [['Staffelwettbewerb', 'Erklärt „den Stab bei der Übergabe fallen lassen“ (Übergangsverzerrung)', 'Kann die Zahl 78.5 % beim Wirkungsgrad nicht erklären']]
    },
    15: {
      base: WATER + '; Rückschlagventil = Diode, Wassertank = Siebkondensator, Überlaufventil = Zenerdiode',
      rows: [
        ['Die Pumpe gibt nur, was sie hergibt', 'Versorgung', 'Eine Versorgung ist keine Konstantstromquelle, die „gibt, was du verlangst“: Der Ausgangsstrom hängt von der Last dahinter ab. Das ist das Missverständnis „Batterie als Konstantstromquelle“.'],
        ['Wassertank auf dem Dach', 'Siebkondensator', 'Je größer der Kondensator, desto kleiner die Welligkeit – aber desto größer auch der Ladestrom im Einschaltaugenblick, der die Dioden belastet.'],
        ['Überlaufventil', 'Zenerdiode', 'Das ganze Wasser muss zuerst durch das dünne Rohr R: So viel, wie das dünne Rohr höchstens durchlässt, kann auch stromabwärts höchstens ankommen; ein noch so großes Überlaufventil hilft nicht.']
      ],
      second: [['Federdämpfer', 'Erklärt „die Buckel werden aufgefüllt“', 'Kann die Spannungsstabilisierung nicht erklären: Ein Dämpfer glättet nur, den Mittelwert kümmert er nicht']]
    },
    16: {
      base: WATER + '; Elektromagnetventil = MOS-Transistor, Elektromagnet = Gate, Mindestsaugkraft = U_th',
      rows: [
        ['Der Elektromagnet zieht aus der Ferne', 'Gate-Spannungssteuerung (am Gate fließt kein Strom)', 'Dass der Elektromagnet kein Wasser verbraucht, stimmt – aber „kein Wasser“ heißt nicht, dass der Druck beliebig sein darf: Die Saugkraft (U_GS) muss die Mindestsaugkraft überschreiten, sonst bleibt das Ventil geschlossen.'],
        ['Dünnes Ausgangsrohr R_s', 'Source-Widerstand (Gegenkopplung)', 'Die Bremse wirkt gleichzeitig, nicht erst „hoch schießen, dann zurückziehen“; außerdem nimmt sie einen Teil der Schwingung weg, deshalb liegt die Überbrückungsmembran C_s parallel.'],
        ['Zwei dünne Teilerrohre am Eingang', 'Eingangswiderstand R_g1 ∥ R_g2', 'Wie „leicht“ der Eingang ist, hängt von den dünnen Teilerrohren ab, nicht vom Ventil; auch sie sind nicht unendlich groß, ein Teil des Kolbendrucks geht weiterhin verloren.']
      ],
      second: [['Hebel', 'Erklärt „g_m: Saugkraft ändert sich ein wenig, wie viel ändert sich der Durchfluss (Steigung)“', 'Kann die Krümmung des Quadratgesetzes nicht erklären: Ein Hebel ist gerade, g_m ändert sich mit dem Arbeitspunkt']]
    },
    17: {
      base: WATER + '; Superventil = OPV, Rückkopplungsrohr = Rückkopplungsnetzwerk, Rückschlagventil = Diode, Gummimembran = Kondensator',
      rows: [
        ['Die Trägheit der Zuleitung', 'Streuinduktivität L_s der Zuleitung', 'Die Trägheit des Wassers „drückt erst zurück, wenn die Strömung schneller wird“ – wie bei einer Induktivität; der Wert einer echten Induktivität hängt aber von Leiterlänge und Layout ab, eine feste „Rohrlänge“ gibt es nicht.'],
        ['Der kleine Reservebehälter direkt am Zulauf', 'Abkoppelkondensator C_d direkt am Versorgungsanschluss', 'Im Bild ist „ein Tank halt ein Tank, egal wo“; in Wirklichkeit hat auch die Leitung eine Induktivität: direkt am Anschluss etwa 22 mV, 3 cm entfernt etwa 47 mV, am Netzeingang etwa 103 mV.'],
        ['Ein kleines dünnes Rohr R_iso in Reihe am Ausgang', 'Isolationswiderstand am Ausgang', 'Im Normalfall gibt es kaum Gefälle (das Kabel zieht keinen Gleichstrom), aber „völlig kostenlos“ ist es nicht: Bei einer Gleichstromlast geht R_iso/(R_L + R_iso) verloren, und hohe Frequenzen werden zusätzlich gedämpft.']
      ],
      second: [['Feder mit angehängter Masse', 'Erklärt „je mehr Phasennacheilung, desto stärker das Überschwingen und Nachschwingen (Phasenrand)“', 'Kann die Versorgungsentkopplung nicht erklären: Eine Feder hat nur einen Freiheitsgrad, sie kennt keine Induktivität durch „Entfernung“']]
    },
    18: {
      base: WATER + '; Wasserzähler = Multimeter, Tastkopf = Schlauch mit kleinem Wasserbecken, Gummimembran = Kondensator, Trägheit des Wassers = Induktivität',
      rows: [
        ['Das dünne Messrohr R_m im Wasserzähler selbst', 'Eingangswiderstand des Multimeters 10 MΩ', 'Ein echter Wasserzähler „trinkt“ kein Wasser; auch ein Voltmeter entzieht nicht wirklich „Ladung“, es schaltet nur einen sehr großen Widerstand parallel. Merke: Messen verändert den Messpunkt, und je größer dessen Ersatzwiderstand, desto deutlicher ist der Effekt.'],
        ['Das kleine Becken C_p des Tastkopfs muss erst vollaufen', 'Kapazität von Tastkopf plus Oszilloskopeingang (×1 etwa 120 pF, ×10 etwa 15 pF)', 'Ein echtes Becken füllt sich mit „Wasser“, ein Kondensator mit „Ladung“; hier leihen wir uns nur die Schicht „je schneller die Flanke, desto weniger Zeit zum Vollaufen“, und die Anstiegszeit 2.2·R_s·C ist eine echte Formel.'],
        ['Ein langes, dünnes Rücklaufrohr – das Wasser hat Trägheit', 'Induktivität der Massezuleitung L_g (etwa 100 nH)', 'Die Trägheit eines echten Rücklaufrohrs wäre nicht diese Zahl; geliehen ist „Trägheit plus kleines Becken“: Bei jedem Stoß schwappt es (Nachschwingen); mit kurzem Rohr (Federmassekontaktstift) schwappt nichts mehr.']
      ],
      second: [['Kameraauslöser (Verschluss)', 'Erklärt „Triggern: ab welchem Punkt des Signals die Aufzeichnung beginnt“', 'Kann die Details von Triggerflanke und Triggerpegel nicht erklären: Ein Kameraverschluss hat keine „steigende oder fallende Flanke“']]
    },
    19: {
      base: WATER + '; Verstärkerventil = Instrumentenverstärker, dünnes Rohr plus Gummimembran = RC-Tiefpass, Messlineal = ADC (ein Teil = 1 LSB), Skalenplatte = Referenz V_ref',
      rows: [
        ['Ein Teil des Messlineals', '1 LSB des ADC', 'Auch jedes Teil eines echten ADC hat Fehler (Nichtlinearität, Rauschen); „feinere Teile bedeuten genauer“ ist falsch: Die untersten paar Teile zeichnen oft nur Rauschen auf.'],
        ['Alle 1 ms ein Foto machen', 'Abtastung (f_s = 1 kHz)', 'Die Foto-Analogie erklärt „Änderungen verpassen“; richtig merken musst du: Schnelle Änderungen verschwinden nicht, sondern werden zu falsch langsamen Änderungen, die sich hinterher nicht mehr trennen lassen.'],
        ['Die Skalenplatte dehnt sich und schrumpft', 'Drift der Referenzspannung', 'Eine echte Referenz ist eine Spannung, kein Plastiklineal; „ratiometrische Messung“ (Erregung und Referenz aus derselben Quelle) hat im Wassermodell kein fertiges Gegenstück – das ist ein Kniff im Schaltungsentwurf.']
      ],
      second: [['Langsam drehende Räder', 'Erklärt „zu langsames Abtasten lässt Schnelles langsam aussehen“ (Aliasing)', 'Kann die Rechnung zu „warum muss vor der Abtastung gefiltert werden“ nicht erklären: Ein einmal aufgenommenes Rad lässt sich hinterher nicht retten, aber die Analogie sagt nicht, um welchen Faktor ein RC dämpft']]
    }
  };
})();
