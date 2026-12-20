/* 每章一张"本章一图"：把这一章的因果链画成 4–5 格（每格 = 一个关键画面 + 一句话 + 核心公式）。
   页面上放在"常见误解"后面；速查卡里放精简版（只有格子标题和公式）。硬核写公式和术语，软核用比喻。 */
var Summary = (function () {
  const sub = s => s.replace(/_\{([^}]*)\}/g, '<sub>$1</sub>');
  /* 每格：[标题, 硬核一句话, 软核一句话, 公式（硬核）] */
  const S = {
    lab: [
      ['Quadrant I: Motor', 'Drehzahl und Drehmoment sind positiv: Die Quelle treibt den Motor an.', 'Das Wasser treibt das Wasserrad vorwärts.', 'ū > E'],
      ['Quadrant II: Bremsen bei Vorwärtsdrehung', 'Positive Drehzahl, negatives Drehmoment: Der Motor erzeugt Strom, die Energie fließt in den Zwischenkreis zurück.', 'Das Wasserrad dreht vorwärts, drückt das Wasser aber zurück in den Turm.', 'ū < E, I < 0'],
      ['Quadrant III: Rückwärtsdrehung', 'Der Tastgrad ist kleiner als 0.5, die mittlere Spannung negativ.', 'Das Wasser strömt von der anderen Seite, das Rad dreht rückwärts.', 'ū = (2D − 1)·U_{d} < 0'],
      ['Quadrant IV: Last absenken', 'Negative Drehzahl, positives Drehmoment: Der Motor hält die Last und speist zugleich Energie zurück.', 'Die Last zieht das Rad rückwärts, das Rad hält sie und drückt dabei das Wasser in den Turm zurück.', 'n < 0, M > 0']
    ],
    ch0: [
      ['Induktivität: Der Strom kann nicht springen', 'Je schneller sich der Strom ändert, desto größer die Spannung an der Induktivität.', 'Ein langes Rohr hat Trägheit: Das Wasser kann nicht von jetzt auf gleich stehen bleiben.', 'u_{L} = L·di/dt'],
      ['Freilauf: Dem Strom einen Weg lassen', 'Zum Abschalten einer induktiven Last braucht man eine Freilaufdiode, sonst durchschlägt die Spannungsspitze den Schalter.', 'Wird der Rohrausgang verstopft, entsteht ein Druckstoß; man muss dem Wasser einen Bypass öffnen.', 'U_{peak} → ∞ (ohne Freilauf)'],
      ['Der Mittelwert bestimmt das Drehmoment', 'Mittelwert eines Rechtecks = Tastgrad × Amplitude.', 'Wasser in Schüben: Der mittlere Druck bestimmt, wie viel Kraft man ausüben kann.', 'Ū = D·A'],
      ['Der Effektivwert bestimmt die Erwärmung', 'Für die Erwärmung zählt der Effektivwert, nicht der Mittelwert.', 'Für die Schlagkraft muss man das „Quadratmittel“ nehmen; deshalb wird mehr Wärme frei als erwartet.', 'U_{rms} = A·√D'],
      ['Drehstrom', 'Die verkettete Spannung ist √3-mal die Strangspannung.', 'Drei Pumpen, um ein Drittel des Takts versetzt.', 'U_{L} = √3·U_{ph}']
    ],
    ch1: [
      ['Idealer Schalter', 'Leitend ist u = 0, gesperrt ist i = 0 – also entsteht keine Wärme.', 'Ein ganz offenes oder ganz geschlossenes Ventil kostet keine Kraft.', 'u·i = 0'],
      ['Durchlassverluste', 'Im leitenden Zustand fallen Schwellenspannung und Widerstandsspannung ab.', 'Auch ein ganz offenes Ventil hat etwas Widerstand.', 'P_{cond} = U_{T0}·Ī + r_{T}·I_{rms}²'],
      ['Schaltverluste', 'Im Umschaltmoment sind Spannung und Strom zugleich vorhanden; je höher die Frequenz, desto mehr.', 'Im Schaltmoment wird das Ventil am stärksten beansprucht; je häufiger geschaltet wird, desto heißer.', 'P_{sw} = (E_{on} + E_{off})·f_{s}'],
      ['Sperrschichttemperatur', 'Gesamtverluste mal Wärmewiderstand; die Temperatur darf 150–175 °C nicht überschreiten.', 'Wird das Ventil heißer als die rote Linie, geht es kaputt.', 'T_{j} = T_{a} + P·R_{th}']
    ],
    ch2: [
      ['Drehstromquelle', 'Die drei Phasen steigen und fallen nacheinander; zu jedem Zeitpunkt ist eine am höchsten und eine am niedrigsten.', 'Drei Pumpen im versetzten Takt: Immer hat ein Rohr den höchsten Druck.', 'U_{L} = √3·U_{ph}'],
      ['Diodengleichrichtung', 'Die obere Reihe wählt die höchste Phase, die untere die niedrigste.', 'Rückschlagventile verbinden automatisch das höchste und das niedrigste Rohr.', 'U_{di0} = 1.35·U_{L}'],
      ['Thyristor: um den Winkel α verzögert', 'Je größer α, desto niedriger die mittlere Spannung und desto schlechter der Verschiebungsfaktor.', 'Je später der Torwächter öffnet, desto kleiner die Druckdifferenz.', 'U_{dα} = U_{di0}·cos α'],
      ['α > 90°: Wechselrichterbetrieb', 'Die mittlere Spannung wird negativ, der Strom bleibt gleich, die Energie fließt ins Netz zurück.', 'Bei zu großer Verspätung wird das Wasser vom Unterlauf ins Netz zurückgedrückt.', 'U_{d} < 0']
    ],
    ch3: [
      ['Schalter + Induktivität', 'Beim Abschalten braucht der Induktivitätsstrom einen Weg – dafür sorgt die Freilaufdiode.', 'Schließt das Ventil, strömt das Wasser im langen Rohr trotzdem weiter.', 'u_{L} = L·di/dt'],
      ['Spannungs-Zeit-Fläche', 'Im stationären Zustand ist der Mittelwert der Induktivitätsspannung über eine Periode null.', 'Ist der Wasserstrom im Rohr ruhig, sind Anstieg und Abfall gleich groß.', '∫u_{L}dt = 0'],
      ['Tiefsetzen', 'Der Ausgang hängt allein vom Tastgrad ab.', 'Je seltener das Ventil öffnet, desto niedriger der Druck im Behälter.', 'U_{a} = D·U_{e}'],
      ['Hochsetzen', 'Je größer der Tastgrad, desto höher der Ausgang.', 'Wie eine hydraulische Ramme, die den Druck „anhebt“.', 'U_{a} = U_{e}/(1 − D)'],
      ['Lückender Strom', 'Bei zu kleiner Last fällt der Induktivitätsstrom auf null, der Ausgang wird zu hoch.', 'Zu wenig Wasser: Der Strom im langen Rohr reißt ab.', 'I < ΔI_{L}/2']
    ],
    ch4: [
      ['Ein Brückenzweig', 'Er kennt nur zwei Zustände: an Plus oder an Minus.', 'Ein Dreiwegeventil hat nur zwei Druckstufen.', 'u_{a0} = ±U_{d}/2'],
      ['PWM', 'Den Anteil der Einschaltzeit so einstellen, dass der Mittelwert einer Sinuskurve folgt.', 'Wie eine Zeitung, die ein Foto mit Rasterpunkten druckt.', 'ū_{a} = m·U_{d}/2'],
      ['Drei Phasen + Motorwicklung', 'Die Induktivität glättet die Spannungsimpulse zu einem nahezu sinusförmigen Strom.', 'Ein langes Rohr glättet stoßartige Drücke zu einem gleichmäßigen Wasserstrom.', 'U_{L1} = 0.612·m·U_{d}'],
      ['Raumzeiger und Totzeit', 'Aus 8 Schaltzuständen wird ein rotierender Vektor zusammengesetzt; das nutzt etwa 15 % mehr aus. Die Totzeit verursacht einen Spannungsfehler.', 'Die kluge Kombination holt 15 % mehr heraus; die Lücke beim Schichtwechsel führt bei niedriger Drehzahl zu Fehlern.', 'm_{max} = 1.1547, ΔU = t_{d}·f_{s}·U_{d}']
    ],
    ch5: [
      ['Zwei Momente auf einer Welle', 'Das Motormoment zieht vorwärts, das Lastmoment zieht zurück.', 'Die Hand kurbelt nach oben, der Eimer zieht nach unten.', 'J·dω/dt = M_{M} − M_{L}'],
      ['Arbeitspunkt', 'Der Schnittpunkt von Motorkennlinie und Lastkennlinie.', 'Die Geschwindigkeit, bei der Kraft und Widerstand gleich sind.', 'M_{M} = M_{L}'],
      ['Stabilität', 'Stabil ist der Punkt nur, wenn die Motorkennlinie dort steiler abfällt als die Lastkennlinie.', 'Nach einem Stoß findet er von selbst zur ursprünglichen Drehzahl zurück.', 'dM_{M}/dn < dM_{L}/dn'],
      ['Umsetzung durch das Getriebe', 'Das Moment wird durch i geteilt, das Trägheitsmoment durch i².', 'In den kleinen Gang schalten: Weniger Kraft am Pedal, aber die Beine drehen sich schneller.', 'M_{L}′ = M_{L}/(i·η), J_{L}′ = J_{L}/i²']
    ],
    ch6: [
      ['Magnetfeld und Kraft auf einen Leiter', 'Ein stromdurchflossener Leiter erfährt im Magnetfeld eine Kraft.', 'Die kleinen Wirbel im Leiter werden vom großen Wasserstrom zur Seite gedrängt.', 'F = B·I·l'],
      ['Kommutator', 'Alle halbe Umdrehung wird der Strom umgekehrt, damit das Moment stets gleich gerichtet bleibt.', 'Alle halbe Runde wird automatisch „umgestiegen“, sodass es immer in dieselbe Richtung geht.', 'M = kΦ·I'],
      ['Induzierte Gegenspannung', 'Je schneller er dreht, desto größer die Gegenspannung und desto kleiner der Strom.', 'Je schneller du fährst, desto stärker drückt das Pedal zurück und desto kleiner die Kraft, die du hineinsteckst.', 'E = kΦ·ω, U = R·I + E'],
      ['Drehzahlstellung', 'Die Spannung verschiebt die Kennlinie; Flussschwächung erhöht die Drehzahl.', 'Andere Batterie ändert das Tempo; im hohen Gang kostet jeder Tritt mehr Kraft.', 'ω = U/(kΦ) − R·M/(kΦ)²']
    ],
    ch7: [
      ['Steuerung (offener Kreis)', 'Der Sollwert wird direkt zur Spannung; ändert sich die Last, ändert sich die Drehzahl.', 'Ohne Tacho: Am Berg wird es langsam.', 'u = k·n_{soll}'],
      ['P-Regelung', 'Die Drehzahl wird gemessen und je nach Abweichung Spannung zugegeben; eine bleibende Abweichung bleibt.', 'So viel treten, wie fehlt – ein kleiner Rest bleibt immer.', 'e = 1/(1 + K_{p}·K)'],
      ['PI-Regelung', 'Das Integral beseitigt die bleibende Abweichung auf null.', 'Solange das Ziel nicht erreicht ist, wird immer kräftiger getreten.', 'u = K_{p}·(e + ∫e dt / T_{n})'],
      ['Innerer Stromregelkreis', 'Der innere Kreis begrenzt den Strom, das Drehmoment reagiert schneller.', 'Der Kopf beschließt, wie viel Kraft; die Beine setzen sie um.', 'BO: T_{n} = T_{A}']
    ],
    ch8: [
      ['Dreiphasenwicklung', 'Drei Spulengruppen sitzen um 120° versetzt am Stator.', 'Drei Zuschauerreihen, auf ein Drittel des Runds verteilt.', 'um 120° versetzt'],
      ['Einphasig: Wechselfeld', 'Die Feldrichtung steht fest, nur die Stärke schwankt; das Feld dreht sich nicht.', 'Eine Reihe steht auf und setzt sich wieder – die Welle läuft nicht.', 'Θ = Θ̂·cos ωt'],
      ['Dreiphasig: Drehfeld', 'Drei Wechselfelder addieren sich zu einem Drehfeld mit konstanter Amplitude.', 'Drei Reihen stehen nacheinander auf – die La-Ola-Welle läuft durchs Stadion.', 'n_{s} = 60·f/p'],
      ['Raumzeiger und Park', 'Die drei Phasen werden zu einem Vektor, dann geht es ins mitrotierende Koordinatensystem.', 'Pfeile addieren sich zum Wellenkopf; dann steigst du in ein Wägelchen und fährst mit der Welle mit.', 'i_{β} = (i_{a} + 2i_{b})/√3']
    ],
    ch9: [
      ['Schlupf', 'Der Läufer muss etwas langsamer sein als das Drehfeld, damit Induktionsstrom fließt.', 'Das Boot muss etwas langsamer sein als der Wind, damit das Segel Schub liefert.', 's = (n_{s} − n)/n_{s}'],
      ['Lastaufschaltung', 'Der Schlupf wächst, Strom und Drehmoment steigen – bis zum Kippmoment.', 'Je schwerer die Fracht, desto langsamer das Boot und desto größer der Schub am Segel.', 'M/M_{K} = 2/(s/s_{K} + s_{K}/s)'],
      ['Leistungsfluss', 'Die Luftspaltleistung teilt sich in Läufer-Kupferverluste und mechanische Leistung.', 'Die Kraft des Windes teilt sich in Antrieb und Verlust am Segel.', 'P_{Cu2} = s·P_{δ}'],
      ['s < 0: Generatorbetrieb', 'Der Läufer wird schneller angetrieben als das Feld, das Drehmoment kehrt sich um, die Energie fließt ins Netz zurück.', 'Das Boot wird schneller gezogen als der Wind; das Segel wird zum Bremsschirm.', 'P_{mech} = (1 − s)·P_{δ}']
    ],
    ch10: [
      ['Permanentmagnet-Läufer', 'Der Läufer bringt sein Feld selbst mit, er braucht keinen Schlupf.', 'Der Hund läuft an der Leine genau so schnell wie der Mensch.', 'n = n_{s}'],
      ['Polradwinkel', 'Je größer die Last, desto weiter bleibt der Läufer zurück; über 90° fällt er außer Tritt.', 'Je schwerer die Fracht, desto schräger die Leine; bei 90° reißt sich der Hund los.', 'M = M_{max}·sin δ'],
      ['dq-Koordinaten: i_{q} liefert das Drehmoment', 'Der Strom liegt auf der q-Achse; jedes Ampere wird zu Drehmoment.', 'Seitlich am Hund ziehen: keine Kraft wird verschwendet.', 'M = 1.5·p·ψ_{PM}·i_{q}'],
      ['Feldschwächung', 'Ein negatives i_{d} hebt einen Teil des Permanentflusses auf und erlaubt weitere Drehzahlsteigerung.', 'Die Leine nach hinten ziehen, um den Zug des Hundes auszugleichen: schneller, aber keine schwere Fracht mehr.', 'ω_{b} = U_{max}/ψ_{PM}']
    ]
  };
  function flow(id, compact) {
    const a = S[id]; if (!a) return '';
    return `<div class="flow${compact ? ' mini' : ''}">${a.map((b, i) => `<div class="st"><i>${i + 1}</i><b>${sub(b[0])}</b>${compact ? '' : `<span class="hard">${sub(b[1])}</span><span class="soft">${sub(b[2])}</span>`}<code class="hard">${sub(b[3])}</code></div>`).join('')}</div>`;
  }
  function place() {
    for (const id in S) {
      const sec = document.querySelector(`[data-view="${id}"]`); if (!sec) continue;
      const box = document.createElement('div'); box.className = 'w sumfig';
      box.innerHTML = `<h3>Die Kapitelgrafik: Ursache und Wirkung</h3><p class="how">Von links nach rechts zeigt jedes Feld ein Schlüsselbild dieses Kapitels.</p>${flow(id)}`;
      const anchor = [...sec.querySelectorAll('.mis')].pop() || [...sec.querySelectorAll('.drill')].pop();
      if (anchor) anchor.after(box); else sec.appendChild(box);
    }
  }
  place();
  return { flow };
})();
