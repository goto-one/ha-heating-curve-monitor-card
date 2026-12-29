# Local development and tests

The published JavaScript has no runtime dependencies. Python 3 builds it from source; Node.js runs the engine tests.

```sh
python tools/build.py
python tools/build.py --check
python -m unittest discover -s tests -p test_translations.py
node --check ha-heating-curve-monitor-card.js
node --test tests/engine.test.cjs tests/reference.test.cjs
```

The original suite covers 65 engine checks. The additional 179 regression cases use reference data captured from v1.4.1 before the refactor. Do not replace historical fixtures merely to make a failing test pass.

For browser regression tests (Python and Playwright required):

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser_test.py
```

A system Chromium executable is detected automatically. Set `CHROMIUM_PATH` to use a specific executable. Screenshots are saved to the ignored `tests/artifacts/` directory, or set `SCREENSHOT_DIR` to another path. The browser test uses simulated HA states and entity-picker events, not a live Home Assistant instance. It also checks for unexpected HTTP(S) requests.

Open `tests/demo.html` locally in a browser to explore simulated state changes. It does not connect to a real heating system.

The 1.4.0 runtime was tested separately in a real Home Assistant dashboard. The ViCare reference tests cover rounded anchors at room target 20 °C, level +4 K and slopes 0.5, 0.7, 0.8 and 1.0; the author additionally confirmed the anchors at level +3 K in the running dashboard. That is not verification of the full internal control algorithm. The new refactored build should also be checked in real HA before considering it fully field-tested.

The translation regression suite runs the actual build with deliberately missing messages (including a key removed from every language), missing languages, blank translations and new source calls. It also checks template interpolation, escaped strings, ignored comments and rejection of dynamic keys. Browser coverage exercises the corrected labels in all five languages and automatic locale selection.
