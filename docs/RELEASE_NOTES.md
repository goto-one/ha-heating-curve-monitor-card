# HA Heating Curve Monitor Card v1.4.2

## Source code and repository cleanup

This maintenance release improves readability and long-term maintainability without intended changes to the heating curve calculations, visual editor or card appearance.

- Dedicated source files for configuration, calculations, chart layout, live markers and editor behavior.
- Consistent indentation, descriptive variable names and structured English function comments.
- Central translation file and separate CSS and HTML sources.
- Reproducible, dependency-free build of the single HACS JavaScript asset.
- 65 existing engine tests, 179 additional v1.4.1 regression scenarios and browser regression coverage.
- Automatic tagged releases with the JavaScript asset attached.

All five languages and existing settings are retained. No migration or additional integration is required.

See the [repository](https://github.com/goto-one/ha-heating-curve-monitor-card) for configuration and development documentation. Default HACS catalog inclusion is still pending.
