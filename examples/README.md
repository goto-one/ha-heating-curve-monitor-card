# Copyable dashboard YAML examples

[Visual configuration guide (EN)](../docs/visual-configuration.md) · [Anleitung (DE)](../docs/visual-configuration.de.md) · [All YAML options](../docs/configuration.md)

These are complete single-card configurations for v1.4.3, not `configuration.yaml` snippets. Open the card's code editor, paste one example and replace the example entity IDs with your own. Choose reference settings that match your heating system. The files are illustrative and do not write to the heating controller.

| File | Scenario | Required inputs |
| --- | --- | --- |
| [viessmann-fixed.yaml](viessmann-fixed.yaml) | Simplest Viessmann reference | Outdoor and actual flow entities, fixed slope/level/room target |
| [viessmann-entities.yaml](viessmann-entities.yaml) | Live Viessmann parameters | Both temperatures and three parameter entities; optional commented fallback values |
| [viessmann-styled.yaml](viessmann-styled.yaml) | Detailed live setup and chart design | Both temperatures and three parameter entities with explicit example fallbacks |
| [linear-fixed.yaml](linear-fixed.yaml) | Universal linear reference | Both temperatures and fixed model parameters |
| [manual-points.yaml](manual-points.yaml) | Known curve anchors | Both temperatures and fixed outdoor/flow pairs |
| [sensor-points.yaml](sensor-points.yaml) | Entity-based reference anchors | Both temperatures and valid flow-reference entities at each anchor |

For YAML, use Celsius for fixed temperatures/axes/anchors, kelvin for level, 0–1 for chart line and label opacity, 0–100 for card background/border/shadow opacity. Quote custom hexadecimal colors. All examples can be edited through the visual editor as well.
