# Heating Curve Monitor Card – step-by-step configuration

[Deutsch](visual-configuration.de.md) · [Project README](../README.md) · [YAML reference](configuration.md) · [Example files](../examples/)

This guide describes the v1.4.3 visual editor. YAML is optional. Most editor screenshots were captured in a real Home Assistant dashboard using v1.4.0; the configuration sections remain applicable. Since v1.4.3, the card name and installed version appear at the top of the editor. The shown temperatures and styles are examples, not recommendations for changing your heating system.

## 1. Requirements and adding the card

You need two existing Home Assistant entities with numerical temperature states:

| Measurement | Example entity ID | Purpose |
| --- | --- | --- |
| Outdoor temperature | `sensor.outdoor_temperature` | Determines the theoretical target flow. |
| Measured flow temperature | `sensor.heating_flow_temperature` | Shows the actual measured heating flow. |

These IDs are placeholders. Find your own IDs and verify their numeric states in **Developer tools → States**. Do not select a target-flow or return-temperature sensor for actual flow. Older boilers can also be monitored with two existing temperature sensors, such as ESPHome sensors. Live slope, level and room-target entities are optional.

1. Install the card as described in the [installation instructions](../README.md#installation).
2. Open your dashboard, enter edit mode and select **Add card**.
3. Search for **HA Heating Curve Monitor Card**. Open the visual editor. Its sections can be expanded or collapsed; the preview reflects your changes.
4. Under **Entities and calculation**, select the two temperature entities, then choose a suitable curve model. The following sections explain every configuration area.
5. Save the card. Reopen its configuration later using the dashboard's edit controls.

![General configuration and live card preview](screenshots/02-editor-general.webp)

*Fig. 1 – General settings and entity selection. The version header was added after this screenshot.*

## 2. General

| Setting | Meaning and suggested starting point |
| --- | --- |
| Title / show title | Name the heating circuit, e.g. “Heating circuit 1”. An empty title uses the localized default. |
| Language | Automatic from Home Assistant, or English, German, French, Spanish or Italian. |
| Theme | Automatic is recommended; Light or Dark forces the corresponding palette. |
| Unit | Automatic, °C or °F for displayed values. |
| Chart height | Default 290 px; e.g. 240 px for a compact card or a larger value for more space. |
| Title font size / weight | 12–30 px; normal, medium or bold. |
| Show target and actual flow | Shows both flow values beneath the plot (enabled by default). |
| Show outdoor and deviation | Adds outdoor temperature and actual-minus-target deviation. Enable both options for the four-value summary. |
| Show heating parameters | Adds slope, level and room target for calculated models. |

## 3. Entities and calculation

Select **Outdoor temperature** and **Actual flow** using the entity selectors. Then choose a calculation model.

| Model | When to use it | Inputs |
| --- | --- | --- |
| Viessmann (approximation) | Compare with ViCare's reference curve where the approximation fits your equipment. | Slope, level, room target |
| Linear (universal) | Simple linear reference, independent of a manufacturer-specific integration. | Slope, level, room target |
| Manual points | Known reference curve from a manual, controller display or measured reference data. | At least two outdoor/flow pairs |
| Sensor-based points | Existing HA entities supply reference flow values for individual curve anchors. | At least two outdoor values with corresponding entity IDs |

### Calculated models: slope, level and room target

![Entity selectors, fixed values and optional fallbacks](screenshots/03-editor-entities.webp)

*Fig. 2 – Each heating parameter can independently use an entity and a fixed or fallback value.*

- **Slope** controls how strongly reference flow rises as outdoor temperature falls. The Viessmann approximation is curved; the universal model is linear.
- **Level** shifts the entire reference curve up or down by a temperature difference in K.
- **Room target** is the reference temperature in °C used by the calculation, not measured room temperature.

Start with the actual settings on your controller. Example values are slope `0.7`, level `3`, room target `20`. They are illustrative, not heating-system adjustment advice.

| Optional entity | Fixed / fallback value | Behavior |
| --- | --- | --- |
| Empty | `0.7` | Fixed slope of 0.7. |
| `number.heating_curve_slope` | Empty | Only a valid entity value is used. Without it, no calculated curve is produced. |
| `number.heating_curve_slope` | `0.7` | The entity takes precedence; 0.7 is used only when missing or invalid. A notice identifies active fallbacks. |

The three parameters can be configured differently: for instance live slope with fixed level and room target. An explicit zero is a valid fallback; an empty field means no fallback. When selecting an entity, check whether any number already in its neighboring fixed/fallback field is intended as a fallback.

![Universal linear model with live preview](screenshots/07-editor-linear-model.webp)

*Fig. 3 – Switching the reference model to Linear (universal) does not modify the heating controller.*

The Viessmann approximation reproduces the rounded 10 °C anchors observed in tested ViCare configurations and interpolates between them. It is not a verified manufacturer control algorithm. The theoretical target may differ from the controller's current internal target.

### Manual and sensor-based points

1. Select **Manual points** or **Sensor-based points**.
2. Choose **Add point**. Enter outdoor temperature in °C on the left and its corresponding flow value in °C or existing entity ID on the right.
3. Repeat for at least two distinct outdoor temperatures. A six-point example is 20 → 24, 10 → 33, 0 → 40, −10 → 46, −20 → 52, −30 → 59 (all °C).
4. Remove unneeded rows with ×. Duplicate outdoor values, invalid points or unavailable point entities prevent a valid complete curve.

The card interpolates linearly between points and does not extrapolate beyond them. Alternative-slope families are only available for calculated models. For sensor-based curves, each entity must provide the **reference flow at its specific outdoor anchor**, not the same current measured flow for every point. See the [manual YAML example](../examples/manual-points.yaml) and [sensor-point YAML example](../examples/sensor-points.yaml).

## 4. Axes

| Setting | Meaning |
| --- | --- |
| Outdoor minimum / maximum | Visible outdoor range, default −30 to +20 °C. |
| Cold on right | Enabled by default, as in many heating-curve diagrams. Disable to increase outdoor temperature from left to right. |
| X / Y tick step | Axis tick spacing, default 5 and 10 °C respectively. |
| Automatic Y scaling | Fits the flow axis to the displayed curves and enabled reference limits. |
| Flow minimum / maximum | Fixed range when automatic scaling is off. When automatic scaling is on, the minimum is a lower starting bound. |
| Axis titles / axis color | Toggle titles and adjust label contrast. |

For a stable visual comparison, disable automatic Y scaling and select a suitable visible range, such as 0–80 °C. This is only a display range, not a limit on the heating system. Markers can be hidden when their positions fall outside the visible axes or curve domain.

## 5. Active curve

The active line represents the chosen reference. Configure its color, width, solid/dashed/dotted line style, anchor marker size, anchor visibility and temperature labels. Hide anchors and labels for a simpler chart without changing the model. Anchor labels are rounded to whole degrees; intermediate values are not rounded again for the calculation.

## 6. Curve family

![Active curve and curve-family settings](screenshots/06-editor-curve-family.webp)

*Fig. 4 – The active line and alternative slopes can be styled separately.*

- **Show:** toggle the alternative slope curves.
- **Curves above / below:** 0–5 on each side, up to ten additional curves.
- **Slope step:** default 0.2. At active slope 0.7 with three curves each side, the alternatives are 0.1 / 0.3 / 0.5 and 0.9 / 1.1 / 1.3. Alternative slopes outside 0.1–10 are omitted.
- **Color, width, style and opacity:** keep reference lines subtle so the active curve remains prominent.
- **Edge labels and label opacity:** label the slope at the visible cold-facing endpoint, including where the curve meets a clipped axis boundary; adjust the label opacity separately.

All alternatives retain the active level and room target. The family illustrates the effect of slope alone; it never adjusts heating-system settings.

## 7. Grid

Toggle the entire grid or its horizontal and vertical lines independently. Color, width, line style and opacity are configurable. Both directions are enabled by default with 8% opacity. Tick spacing is controlled under **Axes**. Disable the grid for a minimal design.

## 8. Target point and actual point

![Independent target and actual marker controls](screenshots/04-editor-operating-points.webp)

*Fig. 5 – Both operating points have independent marker and guide-line styles.*

| Marker | What it actually means |
| --- | --- |
| Target (yellow/gold) | The real outdoor temperature on the X axis and the theoretical target flow from the active curve on the Y axis. |
| Actual (blue) | The measured flow on the Y axis and its equivalent outdoor temperature on the active curve. Its X coordinate is **not** measured outdoor temperature. |

For each marker, configure visibility, color, size, horizontal and vertical guides, line width and line style. Both target guides are enabled by default; both actual guides are disabled. Dashed target guides and dotted actual guides are an example of a visually distinct style.

If measured flow is outside the curve or has multiple possible inverse solutions, the card does not invent a point. The numerical reading can still be displayed. Overlapping markers may use a ring around the actual point. Domestic hot water operation or dynamic regulation can cause deviations; a deviation alone does not establish a fault.

![Live reference curve, operating points and four numerical readings](screenshots/13-heating-curve-live-dark.webp)

*Fig. 6 – Outdoor 5.9 °C, target 34.9 °C, actual 28.8 °C. Deviation: 28.8 − 34.9 = −6.1 K.*

## 9. Flow limits

Enable the section to display horizontal minimum and/or maximum reference lines. Enter fixed temperatures in °C or existing entity IDs with numeric temperature states. Empty fields omit the respective line. Color, line width and style are configurable. Valid enabled reference limits are included in automatic Y scaling.

These are visual reference lines, not constraints on the model, heating controller settings or safety functions. They do not change the curve or the heating system.

## 10. Background and border

![Background, border, shadow and live preview](screenshots/05-editor-background-border.webp)

*Fig. 7 – Card appearance is independent of its calculation.*

| Setting | Effect |
| --- | --- |
| Background color / opacity | 0% is transparent; 100% is opaque. Transparent cards reveal the dashboard background. |
| Border color / opacity / width | Adjust the frame; width 0 px hides it. |
| Corner radius | Shape of the card corners, default 14 px. |
| Show shadow / color / opacity | Toggle and style the shadow. Empty opacity uses the theme default. |
| Shadow blur / spread / X / Y | Softness, spread, horizontal and vertical offset. |
| Theme color | Reset an individual color to its automatic palette value. |
| Default colors | Remove custom color overrides across all card and chart sections. |
| Default card style | Reset background, border, shadow, title font size and weight without changing heating parameters. |

![Light theme preview in the visual editor](screenshots/08-editor-light-theme.webp)

*Fig. 8 – Light preview. Choose a palette that matches the actual background.*

Prefer **Theme: Automatic** and theme colors. If you choose custom colors, check that markers, readings and axis labels remain legible on both light and dark backgrounds. Forcing a dark palette on a transparent card over a light background can produce poor contrast.

## 11. Live behavior

- **Point animation:** animates visible operating points along the active curve when values change.
- **Animation duration:** default 350 ms; 0–2000 ms. Disable animation or set 0 for immediate updates. The operating system's reduced-motion preference is respected.
- **Additional refresh:** default 60 seconds; 0 disables the optional local refresh. Incoming HA state updates still work. This timer does not poll the boiler or an external service.

## 12. YAML configuration (optional)

Open the card configuration and select **Show code editor**. Replace the single card's content with an example and substitute your own entity IDs. Use decimal points, spaces for YAML indentation and `true`/`false` for switches. A single-card editor expects `type:`, not `- type:`. These examples do not belong in `configuration.yaml`.

### Quick example: Viessmann with fixed values

```yaml
type: custom:ha-heating-curve-monitor-card
title: Heating circuit 1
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

Only two temperature entities are needed. Match the fixed reference parameters to your own system; all other options use defaults. [Example file](../examples/viessmann-fixed.yaml).

### Extended example: live parameters and chart styling

```yaml
type: custom:ha-heating-curve-monitor-card
title: Heating circuit 1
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

Replace the three parameter entity IDs as well. The explicit numeric values are fallbacks if their corresponding entities are missing or invalid. Remove the relevant `*_entity` line if only a fixed value is desired. Colors follow the theme. [Fully commented example file](../examples/viessmann-styled.yaml).

**More examples:** [Live parameters without explicit fallback](../examples/viessmann-entities.yaml) · [Universal linear model](../examples/linear-fixed.yaml) · [Manual points](../examples/manual-points.yaml) · [Sensor-based points](../examples/sensor-points.yaml).

### Units and conventions

| Field group | YAML unit |
| --- | --- |
| Temperatures, axis boundaries, curve anchors | °C, even when displaying °F |
| Level | K |
| `grid.opacity`, `background_curves.opacity`, `background_curves.label_opacity` | 0–1 (0.48 = 48%) |
| `background_opacity`, `border_opacity`, `shadow_opacity` | 0–100 (14 = 14%) |
| Colors | Quoted `'#RRGGBB'`; empty = theme color |

Temperature entities declaring °F are converted internally. A numerical temperature entity without a unit is interpreted as Celsius (or a temperature difference in K for level). See the [complete configuration reference](configuration.md) for all keys and defaults.

## 13. Troubleshooting

| Observation | What to check |
| --- | --- |
| Card not offered in the picker | Installed release, dashboard resource and browser reload. Card type: `custom:ha-heating-curve-monitor-card`. |
| No curve | Model, numeric parameters, entity availability and fallbacks. Manual/sensor points need at least two valid distinct outdoor values. |
| No yellow marker | Valid outdoor value? Within model and visible axes? Target enabled? |
| No blue marker, actual value visible | Is the inverse solution unique and within the model and visible axes? Actual enabled? |
| No gray curves | Calculated model? Family enabled? Curve counts, slope step and visible bounds? |
| Poor contrast | Match the palette to the actual card background; reset custom colors. |
| Fewer than four summary values | Enable both flow-value and outdoor/deviation display options. |
| Old editor version after update | Check installed HACS version, resource and browser cache; version is shown at the top right of the editor. |

The card is read-only and creates no permanent Home Assistant sensor entities. Actual-minus-theoretical-target deviation is an observation, not an automatic fault diagnosis.

[All real screenshots, including mobile](screenshots/README.md) · [Support and issue reporting](../README.md#development-and-support)
