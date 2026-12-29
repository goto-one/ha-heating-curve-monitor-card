# Contributing

Contributions and clear bug reports are welcome. This is an independent, read-only Home Assistant dashboard card.

- Read the [architecture](docs/ARCHITECTURE.md) and [coding style](docs/CODING_STYLE.md).
- Edit the files in `src/`, not the generated JavaScript at the repository root.
- Preserve existing configurations, calculations and public Home Assistant interfaces unless a change is intentionally documented.
- Localize user-facing text with explicit literal translation keys and add every new key to all five dictionaries. See [translation coverage](docs/ARCHITECTURE.md#translation-coverage).
- Rebuild and run the [tests](tests/README.md); include the updated generated asset with source changes.
- Explain what changed, why it is necessary, and how it was tested. Do not silently regenerate historical regression fixtures to make failures disappear.

For bug reports, include the card and Home Assistant versions, selected model, anonymized configuration, expected behavior, actual behavior and relevant console errors. Remove private entity names, personal data and credentials. Screenshots are helpful for visual issues.
