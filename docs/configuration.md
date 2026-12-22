# Configuration reference — 1.4.3

The visual editor is the recommended configuration method. YAML is optional and is documented here for advanced use. Start with the [illustrated visual guide (EN)](visual-configuration.md), [deutsche Anleitung](visual-configuration.de.md) or one of the [complete YAML examples](../examples/README.md). The only registered card type is `custom:ha-heating-curve-monitor-card`.

## General options

| Key | Default | Description |
| --- | --- | --- |
| `title` | Empty | Custom title; an empty title uses the localized card title. |
| `language` | `auto` | `auto`, `en`, `de`, `fr`, `es`, `it`. |
| `theme` | `auto` | `auto`, `light`, `dark`. Choose the palette matching the actual card background. |
| `unit` | `auto` | `auto`, `C`, `F`. |
| `height` | `290` | Chart height in pixels (180–800). |
| `show_title` | `true` | Show the title. |
| `title_font_size` | `16` | Title font size, 12–30 px. |
| `title_font_weight` | `400` | 400, 500, 600 or 700 (the visual editor offers 400, 500 and 700). |
| `outdoor_temperature` | Empty | Outdoor temperature entity. |
| `flow_temperature` | Empty | Measured heating flow temperature entity. |
| `show_flow_values` | `true` | Show target and actual flow temperatures. |
| `show_summary` | `false` | Also show outdoor temperature and deviation. |
| `show_parameters` | `false` | Show slope, level and room target when available. |
| `show_curve_points` | `true` | Show active curve anchors. |
| `show_curve_values` | `true` | Show anchor temperature labels. |

All temperature constants, axis limits, curve anchors and fixed temperatures in configuration are in °C; temperature differences such as level use K. The card converts displayed values when °F is selected. Fahrenheit temperature entities are converted internally; level is treated as a difference rather than an absolute temperature.

## Curve model and inputs (`curve`)

| Key | Default | Description |
| --- | --- | --- |
| `mode` | `calculated` | `calculated`, `manual`, `sensor`. |
| `model` | `viessmann` | `viessmann` or `linear` (calculated mode). |
| `slope` | `0.7` | Fixed slope or explicit fallback. Valid range 0–10. |
| `level` | `0` | Fixed offset or explicit fallback, K. |
| `room_target` | `20` | Fixed room target or explicit fallback, °C. |
| `slope_entity` | Empty | Optional entity for slope. |
| `level_entity` | Empty | Optional entity for level. |
| `room_target_entity` | Empty | Optional entity for room target. |
| `points` | `{}` | Manual or sensor-based curve anchors. |
| `color` | Automatic | Active curve color. |
| `stroke_width` | `2.8` | Line width in px. |
| `point_size` | `3.2` | Anchor marker radius in px. |
| `line_style` | `solid` | `solid`, `dashed`, `dotted`. |

A live parameter entity has priority. When an entity is configured, an explicitly entered fixed value is used only if the entity is unavailable or invalid. Leaving the fixed/fallback field empty means no fallback. Without a valid parameter, no misleading curve is drawn. If a fallback is active, the card displays a notice.

### Calculated models

Let `d = room_target - outdoor_temperature`.

- Universal linear: `room_target + level + slope * d`.
- Viessmann approximation: `room_target + level + slope * (1.4347*d - 0.021*d^2 + 0.0002479*d^3)`.

The Viessmann model evaluates the polynomial at fixed 10 °C outdoor-temperature anchors, rounds the flow anchors to whole degrees, and interpolates linearly between them without further rounding. The line, markers and curve family use this same interpolation. The linear model is not rounded internally. Anchor labels are displayed as whole degrees.

The approximation reproduces the tested ViCare anchors. It is not a verified manufacturer control algorithm. The calculated target is a reference, not necessarily the actual target reported by the heating controller.

### Manual and sensor-based points

At least two points with distinct outdoor temperatures are needed. For example:

```yaml
curve:
  mode: manual
  points:
    20: 24
    10: 33
    0: 40
    -10: 46
    -20: 52
    -30: 59
```

In `sensor` mode, replace the flow values with existing entity IDs. `points` also accepts a list of objects with `outdoor` and `flow` fields. Missing or invalid points prevent a supposedly complete curve being drawn. Interpolation is linear; there is no extrapolation beyond the supplied points. The theoretical slope family is available only in calculated mode.

## Axes (`axes`)

| Key | Default | Description |
| --- | --- | --- |
| `outdoor_min` | `-30` | Minimum outdoor temperature, °C. |
| `outdoor_max` | `20` | Maximum outdoor temperature, °C. |
| `reverse` | `true` | Place colder outdoor temperatures on the right. |
| `x_step` | `5` | Outdoor tick interval, °C. |
| `flow_auto` | `true` | Automatic Y-axis range based on displayed curves and enabled reference limits. |
| `flow_min` | `0` | Minimum/floor for flow axis, °C. |
| `flow_max` | `80` | Maximum flow axis when automatic range is disabled, °C. |
| `y_step` | `10` | Flow tick interval, °C. |
| `text_color` | Automatic | Axis label color. |
| `show_titles` | `true` | Show axis titles. |

## Theoretical curve family (`background_curves`)

| Key | Default | Description |
| --- | --- | --- |
| `enabled` | `true` | Show alternative slopes. |
| `above` | `3` | 0–5 curves above the active slope. |
| `below` | `3` | 0–5 curves below the active slope. |
| `step` | `0.2` | Slope increment, 0.01–2. |
| `color` | Automatic | Alternative curve color. |
| `opacity` | `0.48` | Line opacity, 0–1. |
| `stroke_width` | `1` | Line width in px. |
| `line_style` | `solid` | Line style. |
| `show_labels` | `true` | Label slopes at visible chart edges. |
| `label_opacity` | `0.85` | Label opacity, 0–1. |

All alternatives retain the active level and room target. Alternative slopes outside 0.1–10 are omitted. Up to ten alternative curves plus the active curve can be displayed. Labels follow the visible cold-facing endpoint, including intersections with the top/bottom axis bounds. Crowded labels are spaced with leader lines.

## Grid (`grid`)

| Key | Default | Description |
| --- | --- | --- |
| `enabled` | `true` | Show grid. |
| `horizontal` | `true` | Horizontal lines. |
| `vertical` | `true` | Vertical lines. |
| `color` | Automatic | Grid color. |
| `opacity` | `0.08` | Opacity, 0–1. |
| `stroke_width` | `1` | Line width in px. |
| `line_style` | `solid` | Line style. |

## Operating points (`target` and `actual`)

| Key | Target default | Actual default |
| --- | --- | --- |
| `enabled` | `true` | `true` |
| `color` | Automatic (yellow/gold) | Automatic (blue) |
| `point_size` | `5.5` | `5.5` |
| `horizontal` | `true` | `false` |
| `vertical` | `true` | `false` |
| `line_style` | `solid` | `solid` |
| `stroke_width` | `1.3` | `1.3` |

The target marker evaluates the curve at the real outdoor temperature. The actual marker inverts the curve using measured flow temperature only. It displays the equivalent outdoor temperature, not the actual outdoor reading. Missing, out-of-range or ambiguous inverse solutions are not invented. If both markers overlap, the target can be shown as a ring around the actual marker. The summary uses the marker colors.

## Reference flow limits (`limits`)

| Key | Default | Description |
| --- | --- | --- |
| `enabled` | `false` | Show optional reference limits. |
| `min` | Empty | Lower reference temperature in °C or a numeric temperature entity ID. |
| `max` | Empty | Upper reference temperature in °C or a numeric temperature entity ID. |
| `color` | Automatic | Reference line color. |
| `stroke_width` | `1` | Line width in px. |
| `line_style` | `dashed` | Line style. |

These are visual reference lines, not constraints on the calculated model or instructions to the heating controller.

## Appearance and live behavior

| Key | Default | Description |
| --- | --- | --- |
| `background_color` | Automatic | Background color. |
| `background_opacity` | `0` | 0–100%; 0 = transparent. |
| `border_color` | Automatic | Frame color. |
| `border_opacity` | `14` | 0–100%. |
| `border_width` | `1` | Frame width in px; 0 = no border. |
| `border_radius` | `14` | Corner radius in px. |
| `show_shadow` | `true` | Enable shadow. |
| `shadow_color` | Automatic | Shadow color. |
| `shadow_opacity` | Automatic | 0–100%; automatic is 100% in dark and 20% in light mode. |
| `shadow_blur` | `6` | Shadow blur in px. |
| `shadow_spread` | `0` | Shadow spread in px. |
| `shadow_x` | `0` | Horizontal shadow offset in px. |
| `shadow_y` | `0` | Vertical shadow offset in px. |
| `animation` | `true` | Animate point movement along the curve. |
| `animation_ms` | `350` | Animation duration in ms. |
| `refresh_interval` | `60` | Additional local display refresh in seconds, 0 = off. |

Color values use `#RRGGBB`; empty values use the automatic palette. Line styles are `solid`, `dashed` and `dotted`. Grid and family opacities use 0–1; background, frame and shadow opacity use 0–100. The visual editor displays opacity as percentages.

Temperature changes are processed from existing Home Assistant state updates; the additional display refresh does not request new measurements from the heating appliance. Motion is reduced when the operating system requests it. With a transparent background, match the chosen theme palette to the underlying dashboard; use `theme: auto` for normal operation. If custom colors override the palette, make sure the target/actual values, axis labels and curve-family labels remain legible on both light and dark backgrounds.
