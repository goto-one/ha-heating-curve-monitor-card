# Coding style

Favor code that another developer can read and modify without knowing the project's history. These conventions apply to maintained source files; the root JavaScript asset is generated.

- Use tabs with a four-column display width for JavaScript, CSS and HTML. Use Allman braces for function and control-flow blocks and explicit braces for conditionals and loops.
- Prefer `const` unless a binding changes, in which case use `let`.
- Use meaningful type-oriented prefixes: `s` for strings, `i` for integral values and indexes, `d` for numeric measurements, `b` for booleans, `a` for arrays, `o` for objects, `fn` for callbacks, and `v` for values whose type varies. These are readability conventions, not a static type system.
- Use descriptive private properties, e.g. `_oConfig` and `_oHass`; use uppercase for shared constants. Keep public Home Assistant names, configuration keys and established engine return shapes unchanged.
- Keep one logical operation per statement where practical. Prefer named intermediate values to dense nested expressions. Long literal SVG/HTML attributes may remain together when splitting them would obscure markup or change output.
- Document named functions and methods with English headers. Explain intent, units, exceptional cases and non-obvious design decisions; do not narrate every line. Use the date of the current function implementation or documented revision, not an invented original creation date.
- Use a local-variable header for substantial local setup, not for every short callback. Keep declarations close to their use where helpful.

```js
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     exampleDifference
// Date:         2026-12-22
// Return Value: number
// Comments:     Calculate the difference between two Celsius temperatures in K.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function exampleDifference(dActual, dTarget)
{
	return dActual - dTarget;
}
```

Keep calculations independent of the DOM. Preserve behavior with tests before changing implementation. Use UTF-8 and LF line endings (`.editorconfig` and `.gitattributes`). JSON/YAML use two spaces, Python uses four spaces.

Use literal German source keys at translation call sites (`translate(sLanguage, '…')` or `fnTranslate('…')`). Localize finite option lists and map values before passing them to helpers; do not construct message keys dynamically. Add each new key to all five language dictionaries and run the translation tests.
