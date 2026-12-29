# HA Heating Curve Monitor Card v1.4.4

## Translation coverage fix

- Add 23 missing message keys across all five supported languages, including the target flow tile, fallback notices, editor labels, option labels and placeholders.
- Check the translation keys actually used in the JavaScript source during every build, including template interpolations, instead of only comparing language dictionaries.
- Reject nonliteral translation calls, missing languages, and missing or blank messages. Add regression tests to CI and release validation.
- Verify the corrected labels in the browser in German, English, French, Spanish and Italian.
- Update installation documentation following acceptance into the official HACS catalog.

Special thanks to Frenck (@frenck) for the constructive [HACS review](https://github.com/hacs/default/pull/17011) and for pointing out the gap in the previous translation check.

This is a maintenance release. Heating curve calculations, configuration keys, defaults and runtime dependencies remain unchanged. Existing installations can update through HACS without recreating their cards.
