/*
 * node-exports.js
 * Node test interface and browser-environment guard.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

if (typeof module !== 'undefined' && module.exports)
{
	module.exports = {
		config, calculate, displayCurveValue, calculatedPoints, resolve, resolveParameter, normalizePoints, interpolate, inversePoints, inverseCalculated, familySlopes, curveExit, spaceLabels, buildModel, toC, fromC
	};
}
if (typeof customElements === 'undefined' || typeof HTMLElement === 'undefined')
{
	return;
}
