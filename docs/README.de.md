# HA Heating Curve Monitor Card – Installation und Einrichtung

Eigenständige, lesende Dashboard-Karte für Home Assistant. Sie zeigt die Heizkennlinie, den theoretischen Vorlauf-Sollwert, den gemessenen Vorlauf und ein optionales Kennlinienfeld an. Keine zusätzlichen Template-Helfer, kein ApexCharts, kein Card-Mod und keine zusätzliche Integration erforderlich.

| Helles Dashboard | Dunkles Dashboard |
| --- | --- |
| ![Heizkennlinie im hellen Home-Assistant-Dashboard](screenshots/12-heating-curve-live-light.webp) | ![Dieselbe Heizkennlinie im dunklen Home-Assistant-Dashboard](screenshots/13-heating-curve-live-dark.webp) |

Echte Aufnahmen desselben Heizkreises mit identischen Live-Werten. Darstellung und Kontrast hängen vom Dashboard-Theme und den gewählten Kartenfarben ab.

[Ausführliche bebilderte Einrichtungsanleitung](visual-configuration.de.md) · [YAML-Beispiele](../examples/README.md) · [English](../README.md)

## Installation

Die Karte wurde in den [offiziellen HACS-Katalog](https://github.com/hacs/default/pull/17011) aufgenommen. Sobald der aktualisierte Katalog in deiner HACS-Installation verfügbar ist, wird kein benutzerdefiniertes Repository mehr benötigt.

1. In HACS nach **HA Heating Curve Monitor Card** suchen.
2. Die Dashboard-Karte öffnen und die aktuelle Version herunterladen.
3. Das Dashboard neu laden.

Falls die Karte noch nicht in der Suche auftaucht, kann `https://github.com/goto-one/ha-heating-curve-monitor-card` vorübergehend unter **Benutzerdefinierte Repositorys** mit der Kategorie **Dashboard** hinzugefügt werden. Bestehende HACS-Installationen können wie gewohnt aktualisiert werden. Nur eine Ressourcenregistrierung pro Karte verwenden.

Alternativ die Datei `ha-heating-curve-monitor-card.js` aus den Assets des [aktuellen Releases](https://github.com/goto-one/ha-heating-curve-monitor-card/releases/latest) nach `/config/www/` kopieren und `/local/ha-heating-curve-monitor-card.js?v=1.4.4` als JavaScript-Modul unter Einstellungen → Dashboards → Ressourcen registrieren.

Im Dashboard eine neue Karte hinzufügen, nach **HA Heating Curve Monitor Card** suchen und im visuellen Editor die Entitäten wählen. Der YAML-Typ lautet `custom:ha-heating-curve-monitor-card`.

## Karte einrichten

1. Unter **Entitäten und Berechnung** die Außentemperatur und den gemessenen Vorlauf auswählen. Verwende die tatsächlichen Entitäts-IDs deiner Anlage.
2. Viessmann (Näherung), Linear (Universal), manuelle oder sensorbasierte Stützpunkte auswählen. Bei berechneten Modellen Neigung, Niveau und Raum-Soll als Festwerte oder Entitäten eintragen.
3. Unter **Allgemein** die Anzeige von Soll-/Ist-Vorlauf sowie Außen/Abweichung aktivieren, wenn du alle vier Messwerte sehen willst.
4. Achsen, Kennlinienfeld, Soll-/Istpunkt, Gitter, Hintergrund und Rahmen nach Wunsch einstellen und die Vorschau prüfen. Speichern.

![Allgemeine Einstellungen und Vorschau](screenshots/02-editor-general.webp)

| Entitäten und Berechnung | Kennlinienfeld |
| --- | --- |
| ![Entitätsauswahl und Heizparameter](screenshots/03-editor-entities.webp) | ![Einstellungen der aktiven Linie und der alternativen Neigungen](screenshots/06-editor-curve-family.webp) |

**[Vollständige bebilderte Schritt-für-Schritt-Anleitung auf Deutsch](visual-configuration.de.md)** – alle elf Editorbereiche, Erläuterungen zu den vier Modellen, Einheiten, Hilfslinien, Farben und Fehlerbehebung. Die Editorbilder stammen aus v1.4.0; ab v1.4.3 steht zusätzlich die installierte Versionsnummer oben rechts.

### Beispiel-YAML zum Kopieren

Im Karteneditor **Code-Editor anzeigen** wählen. Die beiden Beispiel-Entitäts-IDs ersetzen und die Referenzparameter an den eigenen Regler anpassen. Die angegebenen Werte sind illustrative Beispiele, keine Einstellempfehlung.

```yaml
type: custom:ha-heating-curve-monitor-card
title: Heizkreis 1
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

[Sechs vollständige YAML-Beispiele](../examples/README.md), darunter eine [ausführliche Konfiguration mit Live-Parametern und Gestaltung](../examples/viessmann-styled.yaml). YAML ist optional und gehört in den Code-Editor der Karte, nicht in `configuration.yaml`.

## Funktionsweise

Der gelbe Punkt verwendet die echte Außentemperatur und berechnet daraus den theoretischen Vorlauf. Der blaue Punkt verwendet ausschließlich den gemessenen Vorlauf; seine horizontale Position entspricht der theoretisch zugehörigen Außentemperatur auf der aktiven Kennlinie. Beide Punkte sind voneinander unabhängig. Die Abweichung ist gemessener Vorlauf minus theoretischem Soll. Sie ist für sich genommen keine Störungsmeldung. In beiden Bildern ergeben 28,8 °C Ist und 34,9 °C Soll eine Abweichung von −6,1 K.

Für ältere Heizungen reichen zwei vorhandene Temperatursensoren (z. B. ESPHome/ESP32) und eine manuell konfigurierte Referenzkennlinie. Festwerte und Entitäten sind kombinierbar. Die Viessmann-Näherung stimmt bei den getesteten Einstellungen mit den gerundeten ViCare-Stützpunkten überein; sie ist keine offiziell bestätigte Herstellerformel.

Die Karte ist rein lesend. Sie erstellt keine permanenten HA-Sensoren. Eine optionale serverseitige Integration ist ein separates späteres Projekt.

Für normale Nutzung empfiehlt sich das automatische Theme. Bei transparentem Hintergrund oder eigenen Farben auf ausreichenden Kontrast der Beschriftungen achten.

- [Bebilderte Konfiguration (DE)](visual-configuration.de.md)
- [Alle YAML-Schlüssel und Standardwerte (EN)](configuration.md)
- [Screenshot-Galerie](screenshots/README.md)
- [YAML-Beispiele](../examples/)

Version 1.4.4 ergänzt 23 fehlende Übersetzungsschlüssel in allen fünf Sprachen und prüft beim Build auch die im Quellcode verwendeten Schlüssel. Seit v1.4.3 stehen Kartenname und installierte Versionsnummer oben im visuellen Editor. Heizkennlinienberechnung, Konfiguration und Einheiten bleiben unverändert.
