# Changelog

## 1.4.4

Translation coverage fix and HACS catalog documentation.

- Add 23 missing message keys to all five supported languages (German, English, French, Spanish and Italian); remove one obsolete summary label.
- Translate labels at their concrete call sites, including option lists and fallback parameter names.
- Validate literal source keys against every language during the build; reject unresolved dynamic keys and missing or blank entries.
- Run translation regression tests on normal CI and tagged releases; verify the reviewer examples in the browser in all five languages.
- Update English and German installation instructions for the official HACS catalog.

Thanks to Frenck (@frenck) for identifying the missing translations and the validation gap during the HACS review in [#17011](https://github.com/hacs/default/pull/17011).

Heating curve calculations, configuration keys and defaults are unchanged. No migration or additional dependencies required.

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
