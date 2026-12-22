/* Regression vectors recorded from the released v1.4.1 engine, not from the refactor. */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const oEngine = require('../ha-heating-curve-monitor-card.js');
const oReference = require('./fixtures/v1.4.1-reference.json');
const normalize = vValue => JSON.parse(JSON.stringify(vValue));

for (const [iIndex, oCase] of oReference.calculated.entries())
{
	const { model, slope, level, room_target } = oCase.config.curve;
	test(`v1.4.1 calculated model ${iIndex + 1}: ${model}, ${slope}, ${level}, ${room_target}`, () =>
	{
		const oModel = oEngine.buildModel(oEngine.config(oCase.config), {});
		assert.deepEqual(normalize(oReference.outdoor.map(dOutdoor =>
			oEngine.calculate(dOutdoor, slope, level, room_target, model))), oCase.raw);
		assert.deepEqual(normalize(oReference.outdoor.map(dOutdoor =>
			oEngine.displayCurveValue(dOutdoor, slope, level, room_target, model))), oCase.display);
		assert.deepEqual(normalize(oModel.points), oCase.points);
		assert.deepEqual(normalize(oReference.outdoor.map(dOutdoor => oModel.fn(dOutdoor))), oCase.values);
		assert.deepEqual(normalize(oReference.flow.map(dFlow => oModel.inverse(dFlow))), oCase.inverse);
	});
}

for (const [iIndex, oCase] of oReference.other.entries())
{
	test(`v1.4.1 configuration and entity scenario ${iIndex + 1}`, () =>
	{
		const oNormalized = oEngine.config(oCase.config);
		const oModel = oEngine.buildModel(oNormalized, oCase.hass);
		const oSnapshot = normalize({
			normalized: oNormalized,
			model: oModel ? {
				slope: oModel.slope, level: oModel.level, room: oModel.room,
				lo: oModel.lo, hi: oModel.hi, points: oModel.points, fallbacks: oModel.fallbacks,
				values: oReference.outdoor.map(dOutdoor => oModel.fn(dOutdoor)),
				inverse: oReference.flow.map(dFlow => oModel.inverse(dFlow))
			} : null
		});
		assert.deepEqual(oSnapshot, oCase.expected);
	});
}
