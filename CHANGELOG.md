# Changelog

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
