# HA Heating Curve Monitor Card – Kurzstart

Eigenständige, lesende Dashboard-Karte für Home Assistant. Sie zeigt die Heizkennlinie, den theoretischen Vorlauf-Sollwert, den gemessenen Vorlauf und ein optionales Kennlinienfeld an. Keine zusätzlichen Template-Helfer, kein ApexCharts, kein Card-Mod und keine zusätzliche Integration erforderlich.

| Helles Dashboard | Dunkles Dashboard |
| --- | --- |
| ![Heizkennlinie im hellen Home-Assistant-Dashboard](screenshots/12-heating-curve-live-light.webp) | ![Dieselbe Heizkennlinie im dunklen Home-Assistant-Dashboard](screenshots/13-heating-curve-live-dark.webp) |

Echte Aufnahmen desselben Heizkreises mit identischen Live-Werten. Darstellung und Kontrast hängen vom Dashboard-Theme und den gewählten Kartenfarben ab.

## Installation

1. In HACS die **Benutzerdefinierten Repositorys** öffnen.
2. `https://github.com/goto-one/ha-heating-curve-monitor-card` mit der Kategorie **Dashboard** hinzufügen.
3. Die Karte installieren und das Dashboard neu laden.

Die Aufnahme in den offiziellen HACS-Katalog wurde [beantragt](https://github.com/hacs/default/pull/17011). Bis zur Freigabe ist die Installation als benutzerdefiniertes Repository möglich.

Alternativ die Datei `ha-heating-curve-monitor-card.js` aus den Assets des [aktuellen Releases](https://github.com/goto-one/ha-heating-curve-monitor-card/releases/latest) nach `/config/www/` kopieren und `/local/ha-heating-curve-monitor-card.js?v=1.4.3` als JavaScript-Modul unter Einstellungen → Dashboards → Ressourcen registrieren.

Im Dashboard eine neue Karte hinzufügen, nach **HA Heating Curve Monitor Card** suchen und im visuellen Editor die Entitäten wählen. Der YAML-Typ lautet `custom:ha-heating-curve-monitor-card`.

## Funktionsweise

Der gelbe Punkt verwendet die echte Außentemperatur und berechnet daraus den theoretischen Vorlauf. Der blaue Punkt verwendet ausschließlich den gemessenen Vorlauf; seine horizontale Position entspricht der theoretisch zugehörigen Außentemperatur auf der aktiven Kennlinie. Beide Punkte sind voneinander unabhängig. Die Abweichung ist gemessener Vorlauf minus theoretischem Soll. Sie ist für sich genommen keine Störungsmeldung. In beiden Bildern ergeben 28,8 °C Ist und 34,9 °C Soll eine Abweichung von −6,1 K.

Für ältere Heizungen reichen zwei vorhandene Temperatursensoren (z. B. ESPHome/ESP32) und eine manuell konfigurierte Referenzkennlinie. Festwerte und Entitäten sind kombinierbar. Die Viessmann-Näherung stimmt bei den getesteten Einstellungen mit den gerundeten ViCare-Stützpunkten überein; sie ist keine offiziell bestätigte Herstellerformel.

Die Karte ist rein lesend. Sie erstellt keine permanenten HA-Sensoren. Eine optionale serverseitige Integration ist ein separates späteres Projekt.

Für normale Nutzung empfiehlt sich das automatische Theme. Bei transparentem Hintergrund oder eigenen Farben auf ausreichenden Kontrast der Beschriftungen achten.

- [Ausführliche Konfiguration (EN)](configuration.md)
- [Screenshot-Galerie](screenshots/README.md)
- [YAML-Beispiele](../examples/)

Version 1.4.3 zeigt den Kartennamen und die installierte Versionsnummer oben im visuellen Editor an. Der bisherige Hinweis entfällt. Festwerte und Achsgrenzen werden weiterhin in °C bzw. K konfiguriert. Berechnung, Darstellung der Dashboard-Karte, Einstellungen und fünf Sprachen bleiben unverändert.
