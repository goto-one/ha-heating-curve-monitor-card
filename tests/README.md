# Local development

The runtime has no build step or external runtime dependencies. The root JavaScript file is the distributable asset.

```sh
node --check ha-heating-curve-monitor-card.js
node tests/engine.test.cjs
```

For the browser smoke tests (Python and Playwright required):

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser_test.py
```

A system Chromium executable is detected automatically. Set `CHROMIUM_PATH` to use a specific executable. Screenshots are saved to the ignored `tests/artifacts/` directory, or set `SCREENSHOT_DIR` to another path. The browser test uses simulated HA states and entity-picker events, not a live Home Assistant instance.

Open `tests/demo.html` locally in a browser to explore simulated state changes. It does not connect to a real heating system.

The 1.4.0 runtime was also tested separately in a real Home Assistant dashboard. The ViCare reference tests cover rounded anchors at room target 20 °C, level +4 K and slopes 0.5, 0.7, 0.8 and 1.0; the author additionally confirmed the anchors at level +3 K in the running dashboard. That is not verification of the full internal control algorithm.
