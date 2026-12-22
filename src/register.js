/*
 * register.js
 * Home Assistant element registration and card-picker metadata.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

if (!customElements.get(EDITOR))
{
	customElements.define(EDITOR, HeatingCurveMonitorEditor);
}
if (!customElements.get(TYPE))
{
	customElements.define(TYPE, HeatingCurveMonitorCard);
}
window.customCards = window.customCards || [];
if (!window.customCards.some(oCardDefinition => oCardDefinition.type === TYPE))
{
	window.customCards.push({
		type: TYPE, name: 'HA Heating Curve Monitor Card', description: 'Live heating curve, independent target and actual points, configurable curve family.', preview: true
	});
}
console.info(`%c HA HEATING CURVE MONITOR CARD %c ${VERSION} `, 'background:#d93616;color:white;font-weight:bold;', 'background:#444;color:white;');
