# Changelog

## 1.4.3

Visual editor polish.

- Display the card name and the installed version in a compact, theme-aware header, matching the Fuel Price Monitor Card layout.
- Remove the introductory read-only/units hint; the configuration reference retains the units explanation.
- Add browser regression coverage for the header, all five languages and narrow layouts.
- Preserve the browser-independent transparency assertion from v1.4.2.
- Refresh the English and German installation documentation and add matching real light/dark dashboard screenshots; label earlier editor examples in the gallery.

No changes to the heating curve calculations, dashboard visualization, configuration or dependencies.

## 1.4.2

Source-code and repository cleanup, without intended functional changes.

- Split the runtime into 16 readable JavaScript source fragments, separate styles, HTML and translations.
- Document functions and variable naming; preserve existing YAML keys and Home Assistant interfaces.
- Generate the standalone HACS asset reproducibly with Python, without npm or runtime dependencies.
- Retain all five languages and existing configuration defaults.
- Add 179 exact regression scenarios captured from v1.4.1 alongside the original 65 engine tests.
- Retain browser regression coverage and add automated tag-based release publishing.
- Add architecture, coding style, contribution and release documentation.

Existing installations require no migration.

## 1.4.1

Maintenance release for the HACS default-catalog submission.

- Bump the runtime version and refresh the installation documentation.
- No functional changes to the card, editor, calculation models or configuration.
- No backend integration or additional dependencies.

## 1.4.0

First public-release candidate, based on the locally tested fourth prototype.

- Standalone card and visual editor, registered as `custom:ha-heating-curve-monitor-card`.
- Viessmann approximation, universal linear model and manual/sensor-based curve points.
- Fixed outdoor-temperature anchors with rounded ViCare-style flow values and accurate interpolation in the Viessmann model.
- Independent live target and actual operating points, configurable guides, curve family and automatic edge labels.
- Optional entity inputs and explicit fixed/fallback values for heating parameters.
- Responsive charts, light/dark palettes, five languages, °C/°F, configurable frame and transparent background.
- Native SVG, state-driven updates, no additional custom card dependencies.
- Real Home Assistant testing on a Vitodens 300; rounded ViCare anchor agreement confirmed at multiple slopes and two levels.
- Public repository documentation, HACS metadata and portable tests. Runtime JavaScript unchanged from the locally tested 1.4.0 build.

No backend integration or persistent calculated sensor entities are included.
