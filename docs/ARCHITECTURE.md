# Architecture

The card is a standalone, read-only Home Assistant custom element. The published asset contains the entire implementation and needs no additional scripts, services or integration. The source files are ordered fragments sharing one private IIFE scope, rather than individually importable modules; `tools/build.py` assembles them in dependency order. This preserves the single-file HACS installation and the existing Node test interface.

## Source map

| File | Responsibility |
| --- | --- |
| `src/constants.js` | Version, element identifiers, configuration defaults and theme palettes. |
| `src/core.js` | Shared numerical, escaping and data utilities. |
| `src/i18n.js` | Language selection and translation lookup. |
| `src/config.js` | Normalize existing configuration and default values. |
| `src/heating-curve.js` | Temperature conversion, entity resolution, curve models, interpolation and inverse calculations. |
| `src/chart-layout.js` | Curve clipping, label placement and plotting geometry helpers. |
| `src/node-exports.js` | Existing pure-engine exports for Node tests and browser guard. |
| `src/chart-format.js` | Display formatting, styling and chart presentation helpers. |
| `src/chart.js` | SVG geometry and static chart rendering. |
| `src/live-markers.js` | Live operating points, guide lines, marker animation and readouts. |
| `src/card.js` | Home Assistant card lifecycle and state-driven updates. |
| `src/editor-fields.js` | Reusable visual editor field generation. |
| `src/editor-events.js` | Editor input handling and configuration changes. |
| `src/editor-view.js` | Visual editor layout and configuration sections. |
| `src/editor.js` | Editor element lifecycle and configuration events. |
| `src/register.js` | Custom element and card registration. |
| `src/translations.json` | Five languages, common translation keys. |
| `tools/translation_keys.py` | Source-level literal translation key extraction and coverage validation. |
| `src/styles/` | Card and editor CSS. |
| `src/templates/card.html` | Static card markup. |

Home Assistant supplies configuration and state snapshots. The configuration layer applies defaults; the engine resolves parameters and produces an active reference curve. The chart turns the reference curve into SVG geometry. Live updates move the two operating points independently and update readouts. Static geometry is reused when possible. The editor emits card configuration changes, not heating-system commands.

## Heating curve models

For the calculated models, let `D = room_target - outdoor_temperature`, with temperatures in degrees Celsius, level in kelvin and slope dimensionless. The raw reference model is:

```
linear:    room_target + level + slope * D
Viessmann: room_target + level + slope * (1.4347*D - 0.021*D^2 + 0.0002479*D^3)
```

The polynomial is an empirical approximation. It is not a manufacturer-published internal control equation. The displayed Viessmann reference uses rounded whole-degree flow values at fixed 10 °C outdoor-temperature anchors and linear interpolation between them. The interpolation itself is not rounded. The linear model remains exact. Manual and sensor-point models interpolate configured points without applying the polynomial.

The target marker evaluates the curve at the real outdoor temperature. The actual marker independently projects the measured flow temperature onto the active curve, using the inverse of the displayed model. Ambiguous or out-of-domain inverse results are not invented. The horizontal coordinate of the blue marker is an equivalent outdoor temperature, not the outdoor sensor reading. The summary difference is actual flow minus theoretical target. Temperature values and temperature differences are converted separately for Fahrenheit display.

## Compatibility and regression tests

The v1.4.2 refactor preserves the public card type, configuration keys, defaults, Home Assistant lifecycle methods and events, and existing mathematical test API. Descriptive private properties replace earlier abbreviated internal fields. They are implementation details, not a public API.

The original engine tests retain the known ViCare anchor checks. `tests/fixtures/v1.4.1-reference.json` records results from the original distributed v1.4.1 asset (SHA-256 `a1b2c1bb6f870cbaaae44cdd5073964760681c4f1be23f681b53a47134f82ff7`). The 179 additional cases compare raw and displayed curves, model points, inverse evaluation and configuration/entity resolution. This checks equivalence to the prior implementation, not independent manufacturer validation. Browser tests exercise the standalone card with mocked Home Assistant state and editor events.

See [development and tests](../tests/README.md), [coding style](CODING_STYLE.md) and [configuration reference](configuration.md).

## Translation coverage

Translate user-facing messages explicitly at their concrete call sites with `translate(sLanguage, 'German source key')` or the bound editor helper `fnTranslate('German source key')`. Field renderers receive already localized labels; translate option labels and finite lookup maps before forwarding them. Language autonyms, units, entity IDs, user-provided titles and the product name are not localized. Avoid dynamically concatenated message keys.

`tools/build.py` validates the five dictionaries and scans JavaScript source for both translation call forms, including expressions embedded in templates. The small lexical checker is designed for this repository's coding convention, not a general JavaScript parser; unsupported dynamic translation calls fail validation. A missing message is reported with its language and source location even if it is absent from every dictionary. The regression suite checks that the dictionaries match the referenced keys, that deliberate omissions fail the real build and that the corrected UI labels render in each locale.
