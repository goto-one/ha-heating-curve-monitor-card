# Live Home Assistant screenshots

Real screenshots from the author's Vitodens dashboard. Images are preserved in their original WebP format. For explanations of the controls shown in these images, see the [illustrated setup guide (EN)](../visual-configuration.md) or [bebilderte Einrichtungsanleitung (DE)](../visual-configuration.de.md).

## Light and dark dashboard comparison — 22 December 2026

Both views show the same heating circuit, with outdoor temperature 5.9 °C, target flow 34.9 °C, actual flow 28.8 °C and deviation −6.1 K.

| Light dashboard | Dark dashboard |
| --- | --- |
| ![Live heating curve on a light dashboard](12-heating-curve-live-light.webp) | ![Same live heating curve on a dark dashboard](13-heating-curve-live-dark.webp) |

The appearance depends on the dashboard theme and individual card settings. With a light background, use a darker target color and axis text where necessary for readability. Automatic theme selection is recommended for typical configurations.

## Earlier dashboard and editor examples — v1.4.0

The following eleven screenshots document the original dashboard and configuration workflow. The editor layout remains broadly applicable, but these images predate the compact version header added in v1.4.3.

| Screenshot | Description |
| --- | --- |
| [01 – Live dark theme](01-heating-curve-live-dark.webp) | Active curve, alternative slopes and live target/actual points. |
| [02 – General settings](02-editor-general.webp) | Visual editor and live preview. |
| [03 – Entities and calculation](03-editor-entities.webp) | Entity selectors and optional fixed/fallback values. |
| [04 – Operating points](04-editor-operating-points.webp) | Independent point and guide styling. |
| [05 – Background and frame](05-editor-background-border.webp) | Transparency, border and shadow. |
| [06 – Curve family](06-editor-curve-family.webp) | Adjustable number, step, color and edge labels. |
| [07 – Universal linear model](07-editor-linear-model.webp) | Linear reference curve using live heating data. |
| [08 – Light theme editor](08-editor-light-theme.webp) | Configuration and preview on a light background. |
| [09 – Live light theme](09-heating-curve-live-light.webp) | Chart in the light palette. |
| [10 – English editor](10-editor-english.webp) | English card controls in a German HA shell. |
| [11 – Android dashboard](11-heating-curve-mobile.webp) | Real phone-width layout. |

## Configuration examples

![Curve family configuration](06-editor-curve-family.webp)

![Entity and fallback configuration](03-editor-entities.webp)

![Universal linear model](07-editor-linear-model.webp)

The English and Android screenshots use the manually selected light palette against a dark, transparent dashboard. This explains their low contrast; automatic or dark palette is recommended for that dashboard. Unrelated dashboard controls overlap above the card in the Android screenshot. The original custom title and entity names may remain German regardless of the card's selected language.
