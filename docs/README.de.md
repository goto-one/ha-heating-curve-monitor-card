# HA Heating Curve Monitor Card – Kurzstart

Eigenständige, lesende Dashboard-Karte für Home Assistant. Sie zeigt die Heizkennlinie, den theoretischen Vorlauf-Sollwert, den gemessenen Vorlauf und ein optionales Kennlinienfeld an. Keine zusätzlichen Template-Helfer, kein ApexCharts, kein Card-Mod und keine zusätzliche Integration erforderlich.

![Live-Ansicht](screenshots/01-heating-curve-live-dark.webp)

## Installation

Das Repository in HACS als benutzerdefiniertes Dashboard-Repository hinzufügen, die Karte installieren und das Dashboard neu laden. Alternativ die JavaScript-Datei nach `/config/www/` kopieren und `/local/ha-heating-curve-monitor-card.js?v=1.4.2` als JavaScript-Modul unter Einstellungen → Dashboards → Ressourcen registrieren.

Im Dashboard eine neue Karte hinzufügen, nach **HA Heating Curve Monitor Card** suchen und im visuellen Editor die Entitäten wählen. Der YAML-Typ lautet `custom:ha-heating-curve-monitor-card`.

## Funktionsweise

Der gelbe Punkt verwendet die echte Außentemperatur und berechnet daraus den theoretischen Vorlauf. Der blaue Punkt verwendet ausschließlich den gemessenen Vorlauf; seine horizontale Position entspricht der theoretisch zugehörigen Außentemperatur auf der aktiven Kennlinie. Beide Punkte sind voneinander unabhängig. Die Abweichung ist Ist minus theoretischem Soll.

Für ältere Heizungen reichen zwei vorhandene Temperatursensoren (z. B. ESPHome/ESP32) und eine manuell konfigurierte Referenzkennlinie. Festwerte und Entitäten sind kombinierbar. Die Viessmann-Näherung stimmt bei den getesteten Einstellungen mit den gerundeten ViCare-Stützpunkten überein; sie ist keine offiziell bestätigte Herstellerformel.

Die Karte ist rein lesend. Sie erstellt keine permanenten HA-Sensoren. Eine optionale serverseitige Integration ist ein separates späteres Projekt.

- [Ausführliche Konfiguration (EN)](configuration.md)
- [Screenshot-Galerie](screenshots/README.md)
- [YAML-Beispiele](../examples/)

Version 1.4.2 strukturiert die Quellen neu und automatisiert den Build sowie die Veröffentlichung. Die vorhandenen Einstellungen und die fünf Sprachen bleiben erhalten.
