# Heating Curve Monitor Card – Schritt für Schritt einrichten

[English](visual-configuration.md) · [Deutsch: Startseite](README.de.md) · [YAML-Referenz (EN)](configuration.md) · [Beispieldateien](../examples/)

Diese Anleitung beschreibt den visuellen Editor der Version 1.4.3. Du brauchst keine YAML-Kenntnisse, um die Karte einzurichten. Die meisten Bilder zeigen die ältere Version 1.4.0 aus einem echten Home-Assistant-Dashboard; die Einstellungsbereiche sind weiterhin gültig. Seit v1.4.3 steht die installierte Version oben rechts neben dem Kartennamen. Die gezeigten Messwerte und Farben sind Beispiele und keine empfohlenen Heizungsparameter.

## 1. Voraussetzungen und Karte hinzufügen

Du benötigst zwei vorhandene Home-Assistant-Entitäten mit numerischem Temperaturwert:

| Messwert | Beispiel-Entität | Aufgabe |
| --- | --- | --- |
| Außentemperatur | `sensor.outdoor_temperature` | Bestimmt den theoretischen Soll-Vorlauf. |
| Gemessene Vorlauftemperatur | `sensor.heating_flow_temperature` | Zeigt den tatsächlichen Vorlauf der Heizung. |

Die Entitätsnamen sind Platzhalter. Unter **Entwicklerwerkzeuge → Zustände** findest du die tatsächlichen IDs und kannst prüfen, ob sie Zahlen liefern. Verwende für den Ist-Vorlauf keinen Vorlauf-Sollwert oder Rücklaufsensor. Die Karte arbeitet auch ohne digitale Heizungsintegration, z. B. mit zwei ESPHome-Temperatursensoren. Zusätzliche Entitäten für Neigung, Niveau und Raum-Soll sind optional.

1. Installiere die Karte wie in der [Installationsanleitung](README.de.md#installation) beschrieben.
2. Öffne dein Dashboard, aktiviere **Dashboard bearbeiten** und wähle **Karte hinzufügen**.
3. Suche nach **HA Heating Curve Monitor Card** und öffne sie. Im Editor kannst du die einzelnen Abschnitte auf- und zuklappen; die Vorschau zeigt die Änderungen.
4. Wähle im Abschnitt **Entitäten und Berechnung** zuerst die beiden Temperaturentitäten und dann das passende Kennlinienmodell. Die nächsten Abschnitte erklären alle Optionen.
5. Speichere die Karte. Öffne später über **Bearbeiten** erneut die Konfiguration.

![Allgemeine Einstellungen und Vorschau im Dashboard](screenshots/02-editor-general.webp)

*Abb. 1 – Allgemeine Einstellungen und Entitätsauswahl. Die Versionsanzeige wurde nach dieser Aufnahme ergänzt.*

## 2. Allgemein

| Einstellung | Bedeutung und Einstieg |
| --- | --- |
| Titel / Titel anzeigen | Benenne den Heizkreis, z. B. „Heizkreis 1“. Ohne eigenen Titel wird der übersetzte Standardtitel verwendet. |
| Sprache | Automatisch aus Home Assistant oder Deutsch, Englisch, Französisch, Spanisch, Italienisch. |
| Theme | Automatisch empfohlen; Hell oder Dunkel erzwingt die jeweilige Farbpalette. |
| Einheit | Automatisch, °C oder °F für die Anzeige. |
| Diagrammhöhe | Standard 290 px; für kompakte Karten z. B. 240 px, für mehr Platz entsprechend höher. |
| Schriftgröße / Schriftgewicht Titel | Titel zwischen 12 und 30 px; normal, mittel oder fett. |
| Soll- und Ist-Vorlauf anzeigen | Zeigt die beiden Vorlauftemperaturen unter dem Diagramm (standardmäßig aktiv). |
| Außen und Abweichung anzeigen | Ergänzt Außentemperatur und Ist-minus-Soll. Für die Vier-Werte-Ansicht im Screenshot aktivieren. |
| Heizparameter anzeigen | Zeigt bei berechneten Modellen zusätzlich Neigung, Niveau und Raum-Soll. |

## 3. Entitäten und Berechnung

Wähle **Außentemperatur** und **Vorlauf Ist** über die Entitätsauswahl. Wähle anschließend das Berechnungsmodell.

| Modell | Wann eignet es sich? | Eingaben |
| --- | --- | --- |
| Viessmann (Näherung) | Vergleich mit der ViCare-Kennlinie, sofern die Näherung zum eigenen Gerät passt. | Neigung, Niveau, Raum-Soll |
| Linear (Universal) | Einfache lineare Referenz, auch ohne spezifische Heizungsintegration. | Neigung, Niveau, Raum-Soll |
| Manuelle Stützpunkte | Bekannte Kennlinie aus Handbuch, Regleranzeige oder Messdaten. | Mindestens zwei Außen-/Vorlauf-Wertepaare |
| Sensorbasierte Stützpunkte | Vorhandene HA-Entitäten liefern die Vorlaufwerte einzelner Kennlinienpunkte. | Mindestens zwei Außenwerte mit jeweils einer Entität |

### Berechnete Modelle: Neigung, Niveau und Raum-Soll

![Entitäten, Festwerte und Ersatzwerte für die berechnete Kennlinie](screenshots/03-editor-entities.webp)

*Abb. 2 – Für jeden Heizparameter lassen sich eine Entität und ein Fest-/Ersatzwert unabhängig angeben.*

- **Neigung** beeinflusst, wie stark der Referenzvorlauf bei sinkender Außentemperatur steigt. Die Viessmann-Näherung ist gekrümmt, das Universalmodell linear.
- **Niveau** verschiebt die Referenzkennlinie um einen Temperaturunterschied in K nach oben oder unten.
- **Raum-Soll** ist der Bezugswert der Berechnung in °C, nicht die gemessene Raumtemperatur.

Übernimm zunächst die tatsächlich am Heizungsregler eingestellten Werte. Beispiel: Neigung `0.7`, Niveau `3`, Raum-Soll `20`. Das sind Beispielwerte, keine Empfehlung zur Änderung deiner Heizung.

| Entität (optional) | Festwert / Ersatzwert | Verhalten |
| --- | --- | --- |
| Leer | `0.7` | Neigung fest 0,7. |
| `number.heating_curve_slope` | Leer | Nur der gültige Entitätswert wird verwendet. Ohne ihn keine berechnete Kennlinie. |
| `number.heating_curve_slope` | `0.7` | Entität hat Vorrang; 0,7 nur bei fehlendem oder ungültigem Entitätswert. Ein Hinweis zeigt den aktiven Ersatzwert an. |

Die drei Parameter dürfen unterschiedlich konfiguriert sein, z. B. live Neigung, festes Niveau und festes Raum-Soll. Ein expliziter Ersatzwert von `0` ist gültig; leer bedeutet kein Ersatzwert. Wenn du eine Entität auswählst, prüfe, ob das daneben angezeigte Zahlenfeld wirklich als Ersatzwert dienen soll.

![Universalmodell mit Live-Vorschau](screenshots/07-editor-linear-model.webp)

*Abb. 3 – Wechsel zum linearen Universalmodell. Vergleiche die Referenzkurve, ohne deine Heizung zu verändern.*

Die Viessmann-Näherung bildet die in den getesteten ViCare-Konfigurationen beobachteten gerundeten 10-°C-Stützpunkte nach und interpoliert dazwischen. Sie ist keine offiziell bestätigte Hersteller-Regelungsformel. Der theoretische Soll-Vorlauf muss nicht mit dem aktuellen internen Regler-Soll übereinstimmen.

### Manuelle und sensorbasierte Stützpunkte

1. Wähle **Manuelle Stützpunkte** oder **Sensorbasierte Stützpunkte**.
2. Klicke **Stützpunkt hinzufügen** und gib links die Außentemperatur in °C ein. Rechts steht der zugehörige Vorlaufwert in °C oder die vorhandene Entitäts-ID.
3. Wiederhole dies für mindestens zwei verschiedene Außentemperaturen. Ein Beispiel mit sechs Punkten: 20 → 24, 10 → 33, 0 → 40, −10 → 46, −20 → 52, −30 → 59 (jeweils °C).
4. Entferne nicht benötigte Zeilen über ×. Doppelte Außenwerte, ungültige oder nicht verfügbare Stützpunkte ergeben keine gültige vollständige Kennlinie.

Die Karte verbindet die Punkte linear und extrapoliert nicht außerhalb ihres Bereichs. Das Kennlinienfeld mit alternativen Neigungen ist nur für berechnete Modelle verfügbar. Bei sensorbasierten Punkten müssen die Entitäten die **Referenzvorläufe an den jeweiligen Außenwerten** liefern, nicht sechsmal denselben aktuellen Ist-Vorlauf. Siehe [manuelle YAML-Beispieldatei](../examples/manual-points.yaml) und [sensorbasierte YAML-Beispieldatei](../examples/sensor-points.yaml).

## 4. Achsen

| Einstellung | Bedeutung |
| --- | --- |
| Außen Minimum / Maximum | Sichtbarer Außenbereich, standardmäßig −30 bis +20 °C. |
| Kalt rechts | Standardmäßig aktiv, wie bei vielen Heizkennlinien. Ausschalten für aufsteigende Außentemperaturen von links nach rechts. |
| X-/Y-Rasterabstand | Abstand der Achsenmarken, standardmäßig 5 bzw. 10 °C. |
| Automatische Y-Skalierung | Passt die Vorlaufachse an die dargestellten Kurven und aktivierten Referenzgrenzen an. |
| Vorlauf Minimum / Maximum | Fester Bereich, wenn die Automatik aus ist. Bei Automatik dient das Minimum als unterer Ausgangswert. |
| Achsentitel / Achsenfarbe | Beschriftung ein-/ausblenden bzw. Kontrast anpassen. |

Für einen stabilen optischen Vergleich kannst du z. B. die Automatik deaktivieren und 0–80 °C als sichtbaren Bereich wählen. Das begrenzt nur die Grafik, nicht die tatsächliche Heizung. Werte außerhalb des sichtbaren Bereichs oder des Kennlinienbereichs können zu ausgeblendeten Markern führen. Wähle die Achsen passend zu deiner Anlage.

## 5. Aktive Kennlinie

Die aktive Linie ist deine ausgewählte Referenz. In diesem Abschnitt bestimmst du Farbe, Linienstärke, Linienart (durchgezogen, gestrichelt, gepunktet), Punktgröße und die Anzeige der Stützpunkte und Temperaturbeschriftungen. Für eine reduzierte Ansicht lassen sich Punkte und Werte abschalten, ohne die Berechnung zu verändern. Temperaturbeschriftungen sind auf ganze Grad gerundet; zwischen den Stützpunkten wird mit den ungerundeten Zwischenwerten gearbeitet.

## 6. Kennlinienfeld

![Aktive Kennlinie und konfigurierbares Kennlinienfeld](screenshots/06-editor-curve-family.webp)

*Abb. 4 – Gestaltung der aktiven Linie und alternativer Neigungen.*

- **Anzeigen:** graue Vergleichslinien ein-/ausblenden.
- **Kurven oberhalb / unterhalb:** jeweils 0–5, somit höchstens zehn Zusatzkurven.
- **Schrittweite der Neigung:** standardmäßig 0,2. Bei aktiver Neigung 0,7 und je drei Zusatzkurven erhältst du 0,1 / 0,3 / 0,5 sowie 0,9 / 1,1 / 1,3. Außerhalb 0,1–10 liegende Alternativen entfallen.
- **Farbe, Linienstärke, Linienart, Deckkraft:** Vergleichslinien dezent halten, damit die aktive Kurve im Vordergrund bleibt.
- **Neigung am Diagrammrand beschriften / Beschriftungsdeckkraft:** Neigungswerte am sichtbaren kalten Ende bzw. an abgeschnittenen Achsgrenzen anzeigen und separat abdunkeln.

Alle Vergleichskurven behalten das aktive Niveau und Raum-Soll bei. Dadurch wird ausschließlich die Auswirkung der Neigung visualisiert. Sie verstellen keinen Heizungsparameter.

## 7. Gitter

Das Gitter kann vollständig, nur horizontal oder nur vertikal angezeigt werden. Farbe, Linienstärke, Linienart und Deckkraft sind konfigurierbar. Standard sind beide Richtungen mit 8 % Deckkraft. Der Abstand ergibt sich aus den X- und Y-Rasterabständen unter **Achsen**. Für eine minimalistische Darstellung das Gitter abschalten.

## 8. Sollpunkt und Istpunkt

![Zwei getrennte Abschnitte für Sollpunkt und Istpunkt](screenshots/04-editor-operating-points.webp)

*Abb. 5 – Farbe, Größe und Hilfslinien beider Betriebspunkte lassen sich unabhängig gestalten.*

| Punkt | Was wird tatsächlich angezeigt? |
| --- | --- |
| Sollpunkt (gelb/gold) | Echte Außentemperatur auf der X-Achse; dazu der theoretische Vorlauf aus der aktiven Kennlinie auf der Y-Achse. |
| Istpunkt (blau) | Gemessener Vorlauf auf der Y-Achse; dazu die rechnerisch passende Außentemperatur auf derselben Kennlinie. Die X-Position ist **nicht** die gemessene Außentemperatur. |

Für beide Punkte kannst du Anzeige, Farbe, Punktgröße, horizontale und vertikale Hilfslinie, Linienstärke sowie Linienart einstellen. Standardmäßig sind beim Sollpunkt beide Hilfslinien aktiv, beim Istpunkt keine. Ein gut unterscheidbarer Vorschlag ist Soll gestrichelt, Ist gepunktet.

Wenn der Ist-Vorlauf außerhalb der Kennlinie liegt oder mehrere passende Außenwerte existieren, wird keine falsche Punktposition erfunden. Der Messwert kann trotzdem unter dem Diagramm stehen. Bei überlappenden Punkten kann der Sollpunkt als Ring dargestellt werden. Warmwasserbereitung oder dynamisches Regelverhalten können eine Abweichung verursachen; daraus allein lässt sich keine Störung ableiten.

![Live-Heizkennlinie mit beiden Betriebspunkten und vier Messwerten](screenshots/13-heating-curve-live-dark.webp)

*Abb. 6 – Außentemperatur 5,9 °C, Soll 34,9 °C, Ist 28,8 °C. Abweichung: 28,8 − 34,9 = −6,1 K.*

## 9. Vorlaufgrenzen

Aktiviere **Anzeigen**, wenn du horizontale Referenzlinien für Minimum und/oder Maximum sehen möchtest. Trage feste Temperaturen in °C oder vorhandene Entitäts-IDs mit numerischem Temperaturzustand ein; leere Felder lassen die jeweilige Linie weg. Farbe, Linienstärke und Linienart sind frei einstellbar. Bei automatischer Y-Skalierung werden gültige aktivierte Grenzen berücksichtigt.

Wichtig: Das sind optische Referenzlinien, keine Regelgrenzen, Sollwertbegrenzungen oder Sicherheitsfunktionen der Heizung. Sie verändern weder die Kennlinie noch die Heizungssteuerung.

## 10. Hintergrund und Rahmen

![Hintergrund, Rahmen, Schatten und Live-Vorschau](screenshots/05-editor-background-border.webp)

*Abb. 7 – Die Darstellung ist unabhängig von der Berechnung konfigurierbar.*

| Einstellung | Wirkung |
| --- | --- |
| Hintergrundfarbe / -deckkraft | 0 % = transparent, 100 % = deckend. Transparent übernimmt optisch den Untergrund des Dashboards. |
| Rahmenfarbe / -deckkraft / -stärke | Kontur der Karte; 0 px Rahmenstärke blendet sie aus. |
| Eckenradius | Form der Kartenecken, standardmäßig 14 px. |
| Schatten anzeigen / Farbe / Deckkraft | Schatten ein- oder ausschalten. Leere Deckkraft verwendet den Theme-Standard. |
| Schattenunschärfe / -ausdehnung / X / Y | Weichheit, Größe und horizontale/vertikale Versetzung des Schattens. |
| Theme-Farbe | Setzt den einzelnen Farbwert auf die automatische Palette zurück. |
| Standardfarben | Entfernt die individuellen Farbvorgaben aller Diagramm- und Kartenbereiche. |
| Standard-Kartenstil | Setzt Hintergrund, Rahmen, Schatten sowie Titelgröße und -gewicht zurück; keine Heizparameter. |

![Visueller Editor mit heller Vorschau](screenshots/08-editor-light-theme.webp)

*Abb. 8 – Helle Vorschau. Die Palette sollte zum tatsächlich sichtbaren Hintergrund passen.*

Verwende möglichst **Theme: Automatisch** und die Theme-Farben. Bei eigenen Farben darauf achten, dass Sollpunkt, Istpunkt, Zahlen und Achsenbeschriftungen auch auf einem hellen Hintergrund lesbar sind. Wenn du ein transparentes Dashboard mit manuell gewählter dunkler Palette auf einen hellen Hintergrund setzt, kann der Kontrast zu gering werden.

## 11. Live-Verhalten

- **Punktanimation:** Animiert Änderungen der sichtbaren Betriebspunkte entlang der aktiven Kennlinie.
- **Animationsdauer:** Standard 350 ms, einstellbar 0–2000 ms. 0 oder deaktivierte Animation zeigt Änderungen sofort. Die Einstellung für reduzierte Bewegung des Betriebssystems wird berücksichtigt.
- **Zusätzliche Aktualisierung:** Standard 60 Sekunden, 0 deaktiviert die zusätzliche lokale Aktualisierung. Änderungen der Home-Assistant-Zustände werden weiterhin verarbeitet. Dieser Timer fragt weder die Heizung noch einen externen Dienst ab.

## 12. YAML verwenden (optional)

Öffne die Karte im Bearbeitungsmodus und wähle **Code-Editor anzeigen**. Ersetze den Karteninhalt durch das Beispiel und passe die beiden Entitäts-IDs an. YAML verwendet Punkte für Dezimalzahlen, Leerzeichen für Einrückung und `true`/`false` für Schalter. In der YAML-Ansicht eines einzelnen Karteneditors beginnt der Inhalt mit `type:`, nicht mit `- type:`. Die Beispiele gehören nicht in `configuration.yaml`.

### Einfaches Beispiel: Viessmann mit Festwerten

```yaml
type: custom:ha-heating-curve-monitor-card
title: Heizkreis 1 · Heizkennlinie
outdoor_temperature: sensor.outdoor_temperature
flow_temperature: sensor.heating_flow_temperature
curve:
  mode: calculated
  model: viessmann
  slope: 0.7
  level: 3
  room_target: 20
show_flow_values: true
show_summary: true
```

Dieser Einstieg benötigt nur zwei Temperaturentitäten. Die Referenzparameter müssen mit deiner Heizung übereinstimmen. Andere Einstellungen behalten die Standardwerte. [Datei herunterladen/anzeigen](../examples/viessmann-fixed.yaml).

### Erweitertes Beispiel: Live-Parameter und Darstellung

```yaml
type: custom:ha-heating-curve-monitor-card
title: Heizkreis 1 · Heizkennlinie
language: auto
theme: auto
unit: C
height: 290
outdoor_temperature: sensor.outdoor_temperature
flow_temperature: sensor.heating_flow_temperature
curve:
  mode: calculated
  model: viessmann
  slope_entity: number.heating_curve_slope
  level_entity: number.heating_curve_level
  room_target_entity: number.heating_room_target
  slope: 0.7
  level: 3
  room_target: 20
  stroke_width: 2.8
show_flow_values: true
show_summary: true
show_parameters: true
axes:
  outdoor_min: -30
  outdoor_max: 20
  reverse: true
  flow_auto: false
  flow_min: 0
  flow_max: 80
  x_step: 5
  y_step: 10
background_curves:
  enabled: true
  above: 3
  below: 3
  step: 0.2
  opacity: 0.48
  show_labels: true
grid:
  enabled: true
  horizontal: true
  vertical: true
  opacity: 0.08
  line_style: dotted
target:
  enabled: true
  horizontal: true
  vertical: true
  line_style: dashed
actual:
  enabled: true
  horizontal: true
  vertical: true
  line_style: dotted
background_opacity: 0
border_opacity: 14
border_width: 1
border_radius: 14
show_shadow: true
animation: true
animation_ms: 350
refresh_interval: 60
```

Passe auch die drei Parameter-Entitäten an. Die eingetragenen Werte werden als Ersatz benutzt, wenn die Entität keinen gültigen Wert liefert. Entferne die jeweilige `*_entity`-Zeile, falls du ausschließlich einen Festwert verwenden möchtest. Die Farben werden automatisch aus dem Theme gewählt. [Vollständig kommentierte Beispiel-Datei](../examples/viessmann-styled.yaml).

**Weitere Beispiele:** [Live-Parameter ohne erzwungenen Ersatzwert](../examples/viessmann-entities.yaml) · [Lineares Universalmodell](../examples/linear-fixed.yaml) · [Manuelle Stützpunkte](../examples/manual-points.yaml) · [Sensorbasierte Stützpunkte](../examples/sensor-points.yaml).

### Wichtige Einheiten und Standardwerte

| Feldgruppe | YAML-Einheit |
| --- | --- |
| Temperaturen, Achsgrenzen, Stützpunkte | °C (auch bei °F-Anzeige) |
| Niveau | K |
| `grid.opacity`, `background_curves.opacity`, `background_curves.label_opacity` | 0–1 (0.48 = 48 %) |
| `background_opacity`, `border_opacity`, `shadow_opacity` | 0–100 (14 = 14 %) |
| Farben | `'#RRGGBB'` mit Anführungszeichen; leer = Theme-Farbe |

Die Karte konvertiert Temperaturentitäten mit °F-Einheit intern. Fehlt bei einem numerischen Sensor die Einheit, wird ein Temperaturwert als °C bzw. ein Niveau als Temperaturdifferenz in K interpretiert. Alle Optionen und Standardwerte: [vollständige YAML-Referenz](configuration.md).

## 13. Wenn etwas nicht wie erwartet aussieht

| Beobachtung | Prüfen |
| --- | --- |
| Karte erscheint nicht in der Auswahl | Installierten Release, Dashboard-Ressource und Browser-Neuladen prüfen. Kartentyp: `custom:ha-heating-curve-monitor-card`. |
| Keine Kennlinie | Berechnungsmodell, numerische Parameter, Entitätszustände und Ersatzwerte prüfen. Bei Stützpunkten mindestens zwei gültige, unterschiedliche Außenwerte. |
| Gelber Punkt fehlt | Außentemperatur gültig? Im Kennlinien- und sichtbaren Achsenbereich? Sollpunkt aktiviert? |
| Blauer Punkt fehlt, Ist-Wert vorhanden | Eindeutige inverse Lösung innerhalb der Kennlinie und sichtbaren Achsen? Istpunkt aktiviert? |
| Keine grauen Kennlinien | Berechnetes Modell aktiv? Kennlinienfeld eingeschaltet? Anzahl, Schrittweite und sichtbare Grenzen prüfen. |
| Schwacher Kontrast | Theme zur tatsächlichen Hintergrundfarbe passend wählen, Theme-Farben wiederherstellen. |
| Keine vier Werte unten | Beide Optionen „Soll- und Ist-Vorlauf anzeigen“ sowie „Außen und Abweichung anzeigen“ aktivieren. |
| Alte Editor-Version nach Update | HACS-Version, Ressource und Browser-Cache prüfen; die Version steht oben rechts im Editor. |

Die Karte ist rein lesend und erzeugt keine dauerhaften Sensoren in Home Assistant. Die Differenz zwischen Ist und theoretischem Soll ist ein Beobachtungswert, keine automatische Fehlerdiagnose.

[Alle echten Screenshots, inklusive Mobilansicht](screenshots/README.md) · [Support und Fehler melden](../README.md#development-and-support)
