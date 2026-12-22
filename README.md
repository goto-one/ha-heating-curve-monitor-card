# HA Heating Curve Monitor Card

A lightweight, customizable heating curve and operating-point monitor for Home Assistant.

**Visual configuration · No template helpers · No additional custom card dependencies · Read-only**

[Installation](#installation) · [Configuration](#how-to-configure) · [Screenshot gallery](docs/screenshots/README.md) · [Deutsch](docs/README.de.md) · [Releases](https://github.com/goto-one/ha-heating-curve-monitor-card/releases)

| Light dashboard | Dark dashboard |
| --- | --- |
| ![Heating curve in a light Home Assistant dashboard, with outdoor temperature 5.9 °C and both live operating points](docs/screenshots/12-heating-curve-live-light.webp) | ![The same heating curve and operating points in a dark Home Assistant dashboard](docs/screenshots/13-heating-curve-live-dark.webp) |

*Real Home Assistant screenshots from the same heating circuit, using the same live values in both views. The appearance depends on the dashboard theme and individual card settings.*

**Version 1.4.3:** compact editor header with the installed version, unchanged calculation and dashboard behavior. No configuration migration required. See the [changelog](CHANGELOG.md) for details.

Understand how your heating system behaves, compare its actual flow temperature with a theoretical heating curve, and explore alternative curve slopes without changing the heating system itself.

The card works with modern connected heating systems **and older boilers without a digital integration**. An outdoor-temperature sensor and a flow-temperature sensor are enough for live monitoring when the reference curve is configured with fixed values or manual points. For example, an ESP32 with ESPHome and suitable external temperature probes can supply these readings. No direct connection to the boiler's control electronics is required.

## Features

- **Four curve modes:** Viessmann approximation, universal linear model, manual points and sensor-based points.
- **Two independent live operating points:** yellow for the theoretical target derived from the outdoor temperature; blue for the measured flow temperature projected back onto the active curve.
- **Dynamic curve family:** up to five alternative slopes above and five below the active slope, with a configurable step. The labels follow the curves to the visible chart edge, even when clipped by the axis range.
- **Live numerical values:** outdoor temperature, calculated target, measured flow temperature, deviation and optional heating parameters.
- **Flexible inputs:** use existing Home Assistant entities or fixed values for slope, level and room target. Explicit fixed values can act as fallbacks.
- **Full visual editor:** choose entities, models, axes, marker colors, guides, grid, line styles, limits, transparency, frame and shadow. No YAML editing is required for normal card configuration.
- **Native theme support:** automatic light/dark palettes, custom colors, responsive layout and °C/°F display.
- **Five languages:** English, German, French, Spanish and Italian.
- **Lightweight rendering:** standalone JavaScript and SVG, with state-driven updates. No ApexCharts, card-mod, backend integration or external service required.

## Installation

### HACS (custom repository)

The card can be installed as a HACS Dashboard custom repository. Inclusion in the default catalog has been [requested](https://github.com/hacs/default/pull/17011) and is pending maintainer review.

1. In HACS, open the menu for **Custom repositories**.
2. Enter `https://github.com/goto-one/ha-heating-curve-monitor-card` and select the **Dashboard** category (called Lovelace in some versions).
3. Find **HA Heating Curve Monitor Card**, download the release and reload the dashboard. HACS normally manages the JavaScript resource; check Dashboard Resources if it is not loaded.
4. Edit your dashboard, select **Add card**, and search for **HA Heating Curve Monitor Card**. Configure it using the visual editor.

### Manual installation

1. Download `ha-heating-curve-monitor-card.js` from the Assets section of the [latest published release](https://github.com/goto-one/ha-heating-curve-monitor-card/releases/latest).
2. Copy it to the `www` directory of your Home Assistant configuration (usually `/config/www/`). If the directory is newly created, a one-time Home Assistant restart may be needed.
3. In **Settings → Dashboards → Resources**, add `/local/ha-heating-curve-monitor-card.js?v=1.4.3` as a **JavaScript module**. The Resources menu may require advanced mode.
4. Reload the browser and add the card. For YAML-based dashboards, use `type: custom:ha-heating-curve-monitor-card`.

No edits to `configuration.yaml`, manually created template helpers, or separate custom integration are required for normal operation. Existing temperature entities must already be available in Home Assistant.

## How to configure

Select your outdoor and actual flow temperature entities. Choose a curve model and enter the heating parameters as fixed values or select their entities. All changes in the editor affect the card configuration only; the card never changes heating settings.

![Visual editor with live preview, captured before the compact version header was introduced](docs/screenshots/02-editor-general.webp)

*The editor screenshot illustrates the configuration workflow. Since v1.4.3, the card name and installed version appear at the top of the editor.*

| Model | Input |
| --- | --- |
| Viessmann (approximation) | Slope, level and room target; reproduces the displayed ViCare anchors for tested settings. |
| Linear (universal) | Slope, level and room target; simple linear reference, not a manufacturer-specific algorithm. |
| Manual points | User-defined outdoor/flow temperature pairs. |
| Sensor points | Existing flow-temperature entities associated with outdoor-temperature anchors. |

The theoretical curve family is available for the two calculated models. See the [configuration reference](docs/configuration.md) for all options and [examples](examples/) for optional YAML configurations.

<details>
<summary>Optional YAML example — fixed-value linear model</summary>

```yaml
type: custom:ha-heating-curve-monitor-card
title: Heating circuit 1
outdoor_temperature: sensor.outdoor_temperature
flow_temperature: sensor.heating_flow_temperature
curve:
  mode: calculated
  model: linear
  slope: 0.7
  level: 3
  room_target: 20
show_summary: true
```

</details>

## Reading the diagram

| Element | Meaning |
| --- | --- |
| Active curve (red by default) | Your configured reference heating curve. |
| Target point (yellow/gold) | Actual outdoor temperature determines the theoretical target flow temperature. |
| Actual point (blue) | Actual measured flow temperature determines an equivalent outdoor temperature on the same curve. It is not the measured outdoor temperature. |
| Gray curves | Alternative slopes with the same level and room target. |
| Deviation | Actual flow minus theoretical target, in K (or °F difference). |

Both live markers are independent and move along the active curve. A missing, ambiguous or out-of-range operating point is not fabricated. During domestic hot water production, the actual boiler flow may be outside the space-heating curve; this does not by itself indicate a fault or prove the operating mode.

The card is useful for observing temperature stability and comparing reference settings. It is **not** a heating controller, an energy-efficiency calculator or a replacement for the manufacturer's own control logic. The Viessmann approximation matches the rounded anchors in the tested ViCare configurations, not necessarily every internal regulation target or every device.

## Screenshots and practical testing

The card has been tested in a real Home Assistant dashboard with a Viessmann Vitodens 300, including the visual editor and smartphone view. The light and dark screenshots at the top show the same live readings: outdoor 5.9 °C, theoretical target flow 34.9 °C, measured flow 28.8 °C and deviation −6.1 K. The difference is an observation, not an automatic fault diagnosis.

The [full screenshot gallery](docs/screenshots/README.md) includes additional editor, model and mobile examples. Older screenshots are labeled separately because their editor predates the new version header. For normal use, keep `theme: auto`; when using custom colors or a manually selected palette, check label contrast against the actual dashboard background.

## Performance and privacy

The card renders its own SVG and uses existing Home Assistant state updates. Static chart geometry is reused when only live temperatures change. It does not poll the boiler or send data to third-party services. The optional local refresh updates the display using available states. In the author's real dashboard, loading felt noticeably faster than the previous ApexCharts/template solution; no controlled performance benchmark is claimed.

## Scope and future development

The current release is a standalone frontend card. Calculated values exist in the browser only; the card does not create permanent Home Assistant sensor entities or historical records. A separate, optional backend integration for persistent target/deviation sensors and analysis may be developed later. It is not included in, or required by, this release.

## Development and support

Maintained source files are in [`src/`](src/). The standalone root JavaScript file is generated from these sources and is the asset installed by HACS. See the architecture and build documentation before editing it.

- [Configuration reference](docs/configuration.md)
- [Deutsch: Kurzstart](docs/README.de.md)
- [Changelog](CHANGELOG.md)
- [Development and tests](tests/README.md)
- [Architecture and heating curve mathematics](docs/ARCHITECTURE.md)
- [Coding style](docs/CODING_STYLE.md)
- [Contribution guide](CONTRIBUTING.md)
- [Release procedure](docs/RELEASING.md)

Please include your Home Assistant version, card version, selected model, anonymized configuration and relevant browser console errors when reporting an issue. Remove personal identifiers from logs and screenshots.

This independent project is not affiliated with Home Assistant or Viessmann. Product names are used only to describe compatibility.

## License

[MIT](LICENSE)
