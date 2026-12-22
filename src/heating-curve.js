/*
 * heating-curve.js
 * Read-only heating curve engine, temperature conversion and entity resolution.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     calculate
// Date:         2026-12-22
// Return Value: number
// Comments:     Calculate the raw linear or fitted Viessmann reference curve in degrees Celsius.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function calculate(dOutdoor, dSlope, dLevel, dRoomTarget, sModel = 'viessmann')
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const dTemperatureDifference = dRoomTarget - dOutdoor;
	// Viessmann is an empirical reference fit, not a manufacturer control formula.
	// Keep the arithmetic order identical to the validated v1.4.1 calculation.
	const dCurveFactor = sModel === 'linear'
		? dTemperatureDifference
		: 1.4347 * dTemperatureDifference
			- .021 * dTemperatureDifference * dTemperatureDifference
			+ .0002479 * dTemperatureDifference * dTemperatureDifference * dTemperatureDifference;

	return dRoomTarget + dLevel + dSlope * dCurveFactor;
}
// ViCare display convention: whole-degree flow values at fixed 10°C outdoor anchors.
// Interpolation is never rounded; the raw polynomial remains available for reference.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     displayCurveValue
// Date:         2026-12-22
// Return Value: number
// Comments:     Interpolate rounded 10-degree ViCare anchors; keep the linear model exact.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function displayCurveValue(dOutdoor, dSlope, dLevel, dRoomTarget, sModel = 'viessmann')
{
	if (sModel === 'linear')
	{
		return calculate(dOutdoor, dSlope, dLevel, dRoomTarget, sModel);
	}
	const dLowerAnchor = Math.floor(dOutdoor / 10) * 10;
	const dUpperAnchor = dLowerAnchor + 10;
	const dLowerFlow = Math.round(calculate(dLowerAnchor, dSlope, dLevel, dRoomTarget, sModel));
	const dUpperFlow = Math.round(calculate(dUpperAnchor, dSlope, dLevel, dRoomTarget, sModel));
	return dLowerFlow + (dUpperFlow - dLowerFlow) * (dOutdoor - dLowerAnchor) / 10;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     calculatedPoints
// Date:         2026-12-22
// Return Value: Array
// Comments:     Generate fixed outdoor anchors and include the actual configured axis boundaries.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function calculatedPoints(dOutdoorMin, dOutdoorMax, dSlope, dLevel, dRoomTarget, sModel = 'viessmann')
{
	if (dOutdoorMax <= dOutdoorMin)
	{
		return [];
	}
	const aOutdoorValues = [dOutdoorMin];
	for (let dOutdoor = Math.floor(dOutdoorMin / 10) * 10 + 10; dOutdoor < dOutdoorMax; dOutdoor += 10)
	{
		aOutdoorValues.push(dOutdoor);
	}
	aOutdoorValues.push(dOutdoorMax);
	return aOutdoorValues.map(dOutdoor => ({ x: dOutdoor, y: displayCurveValue(dOutdoor, dSlope, dLevel, dRoomTarget, sModel) }));
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     toC
// Date:         2026-12-22
// Return Value: number
// Comments:     Convert Fahrenheit readings or temperature differences into Celsius / kelvin.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function toC(dTemperature, sUnit, bDelta = false)
{
	return /^(°?F|fahrenheit)$/i.test(String(sUnit || '').trim()) ? (dTemperature - (bDelta ? 0 : 32)) * 5 / 9 : dTemperature;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     fromC
// Date:         2026-12-22
// Return Value: number
// Comments:     Convert the internal Celsius value to the selected display unit.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function fromC(dTemperature, sUnit, bDelta = false)
{
	return sUnit === 'F' ? dTemperature * 9 / 5 + (bDelta ? 0 : 32) : dTemperature;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     resolve
// Date:         2026-12-22
// Return Value: number | null
// Comments:     Read a fixed value or an existing HA entity; unavailable inputs stay missing.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function resolve(oHass, vReference, sKind = 'temp')
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const dFixed = parseFiniteNumber(vReference);
	if (dFixed !== null)
	{
		return dFixed;
	}
	if (typeof vReference !== 'string' || !vReference.trim())
	{
		return null;
	}
	const oState = oHass?.states?.[vReference.trim()];
	const dValue = parseFiniteNumber(oState?.state);
	return dValue === null ? null : sKind === 'slope' ? dValue : toC(dValue, oState?.attributes?.unit_of_measurement, sKind === 'delta');
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     normalizePoints
// Date:         2026-12-22
// Return Value: Array | null
// Comments:     Resolve, sort and validate manual or entity-based reference points.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function normalizePoints(vRaw, oHass)
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const aEntries = Array.isArray(vRaw) ? vRaw.map(oPoint => [oPoint?.outdoor, oPoint?.flow]) : Object.entries(isObject(vRaw) ? vRaw : {});
	const aPoints = aEntries.map(([vOutdoor, vFlow]) => ({ x: parseFiniteNumber(vOutdoor), y: resolve(oHass, vFlow) })).sort((oFirstPoint, oSecondPoint) => (oFirstPoint.x ?? 0) - (oSecondPoint.x ?? 0));
	if (aPoints.length < 2 || aPoints.some(oPoint => oPoint.x === null || oPoint.y === null) || aPoints.some((oPoint, iIndex) => iIndex && oPoint.x === aPoints[iIndex - 1].x))
	{
		return null;
	}
	return aPoints;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     interpolate
// Date:         2026-12-22
// Return Value: number | null
// Comments:     Interpolate within the supplied points; never extrapolate past their endpoints.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function interpolate(aPoints, dOutdoor)
{
	if (!aPoints || dOutdoor < aPoints[0].x || dOutdoor > aPoints.at(-1).x)
	{
		return null;
	}
	for (let iIndex = 1; iIndex < aPoints.length; iIndex++)
	{
		const oPrevious = aPoints[iIndex - 1];
		const oNext = aPoints[iIndex];
		if (dOutdoor <= oNext.x)
		{
			return oPrevious.y + (oNext.y - oPrevious.y) * (dOutdoor - oPrevious.x) / (oNext.x - oPrevious.x);
		}
	}
	return null;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     inversePoints
// Date:         2026-12-22
// Return Value: number | null
// Comments:     Find the unique outdoor coordinate for a flow value; reject ambiguous intersections.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function inversePoints(aPoints, dFlow)
{
	if (!aPoints)
	{
		return null;
	}
	const aIntersections = [];
	const dEpsilon = 1e-8;
	for (let iIndex = 1; iIndex < aPoints.length; iIndex++)
	{
		const oPrevious = aPoints[iIndex - 1];
		const oNext = aPoints[iIndex];
		if (Math.abs(oPrevious.y - oNext.y) < dEpsilon)
		{
			if (Math.abs(dFlow - oPrevious.y) < dEpsilon)
			{
				return null;
			}
			continue;
		}
		if (dFlow >= Math.min(oPrevious.y, oNext.y) - dEpsilon && dFlow <= Math.max(oPrevious.y, oNext.y) + dEpsilon)
		{
			const dOutdoor = oPrevious.x + (oNext.x - oPrevious.x) * (dFlow - oPrevious.y) / (oNext.y - oPrevious.y);
			if (!aIntersections.some(dIntersection => Math.abs(dIntersection - dOutdoor) < dEpsilon))
			{
				aIntersections.push(dOutdoor);
			}
		}
	}
	return aIntersections.length === 1 ? aIntersections[0] : null;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     inverseCalculated
// Date:         2026-12-22
// Return Value: number | null
// Comments:     Invert a monotonic calculated function by bisection; reject flat or out-of-range values.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function inverseCalculated(fnCurve, dFlow, dMinimum, dMaximum)
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const dLowValue = fnCurve(dMinimum);
	const dHighValue = fnCurve(dMaximum);
	if (!Number.isFinite(dLowValue) || !Number.isFinite(dHighValue) || Math.abs(dLowValue - dHighValue) < 1e-9 || dFlow < Math.min(dLowValue, dHighValue) - 1e-8 || dFlow > Math.max(dLowValue, dHighValue) + 1e-8)
	{
		return null;
	}
	const bIncreasing = dHighValue > dLowValue;
	for (let iIndex = 0; iIndex < 55; iIndex++)
	{
		const dMiddle = (dMinimum + dMaximum) / 2;
		if ((fnCurve(dMiddle) < dFlow) === bIncreasing)
		{
			dMinimum = dMiddle;
		}
		else
		{
			dMaximum = dMiddle;
		}
	}
	return (dMinimum + dMaximum) / 2;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     familySlopes
// Date:         2026-12-22
// Return Value: Array
// Comments:     Calculate neighboring valid slope values around the active curve.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function familySlopes(dActiveSlope, oSettings)
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const aResult = [];
	for (let iOffset = -oSettings.below; iOffset <= oSettings.above; iOffset++)
	{
		if (!iOffset)
		{
			continue;
		}
		const dSlope = roundToPrecision(dActiveSlope + iOffset * oSettings.step);
		if (dSlope >= .1 && dSlope <= 10)
		{
			aResult.push(dSlope);
		}
	}
	return aResult;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     resolveParameter
// Date:         2026-12-22
// Return Value: object
// Comments:     Prefer a valid entity reading, then an explicitly configured fixed fallback.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function resolveParameter(oConfig, oHass, sKey, sKind)
{
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnIsValid
	// Date:         2026-12-22
	// Return Value: boolean
	// Comments:     Check the resolved parameter, including the permitted slope range.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const fnIsValid = dValue => dValue !== null && (sKind !== 'slope' || (dValue >= 0 && dValue <= 10));
	const vEntity = oConfig.curve[`${sKey}_entity`];
	const dFixed = parseFiniteNumber(oConfig.curve[sKey]);
	if (vEntity)
	{
		const oState = typeof vEntity === 'string' ? oHass?.states?.[vEntity.trim()] : null;
		const dValue = parseFiniteNumber(oState?.state);
		const dLive = dValue === null ? null : sKind === 'slope' ? dValue : toC(dValue, oState?.attributes?.unit_of_measurement, sKind === 'delta');
		if (fnIsValid(dLive))
		{
			return { value: dLive, fallback: false };
		}
		return { value: fnIsValid(dFixed) ? dFixed : null, fallback: fnIsValid(dFixed) };
	}
	return { value: fnIsValid(dFixed) ? dFixed : null, fallback: false };
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     buildModel
// Date:         2026-12-22
// Return Value: object | null
// Comments:     Build the active curve and its inverse from calculated, manual or sensor inputs.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function buildModel(oConfig, oHass)
{
	if (oConfig.curve.mode === 'calculated')
	{
		const aParameters = [
			resolveParameter(oConfig, oHass, 'slope', 'slope'), resolveParameter(oConfig, oHass, 'level', 'delta'), resolveParameter(oConfig, oHass, 'room_target', 'temp')
		];
		const [dSlope, dLevel, dRoomTarget] = aParameters.map(oParameter => oParameter.value);
		if (dSlope === null || dLevel === null || dRoomTarget === null)
		{
			return null;
		}
		const aFallbacks = PARAMETER_KEYS.filter((_unused, iIndex) => aParameters[iIndex].fallback);
		const dOutdoorMin = oConfig.axes.outdoor_min;
		const dOutdoorMax = oConfig.axes.outdoor_max;
		const aPoints = calculatedPoints(dOutdoorMin, dOutdoorMax, dSlope, dLevel, dRoomTarget, oConfig.curve.model);
		//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
		// Function:     fnCurve
		// Date:         2026-12-22
		// Return Value: number | null
		// Comments:     Evaluate the current curve at an outdoor coordinate.
		//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
		const fnCurve = dOutdoor => displayCurveValue(dOutdoor, dSlope, dLevel, dRoomTarget, oConfig.curve.model);
		return {
			slope: dSlope, level: dLevel, room: dRoomTarget, fallbacks: aFallbacks, fn: fnCurve, lo: dOutdoorMin, hi: dOutdoorMax, points: aPoints, inverse: dFlow => inversePoints(aPoints, dFlow)
		};
	}
	const aPoints = normalizePoints(oConfig.curve.points, oHass);
	if (!aPoints)
	{
		return null;
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnCurve
	// Date:         2026-12-22
	// Return Value: number | null
	// Comments:     Evaluate the current curve at an outdoor coordinate.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnCurve = dOutdoor => interpolate(aPoints, dOutdoor);
	return {
		points: aPoints, fn: fnCurve, lo: Math.max(oConfig.axes.outdoor_min, aPoints[0].x), hi: Math.min(oConfig.axes.outdoor_max, aPoints.at(-1).x), inverse: dFlow => inversePoints(aPoints, dFlow)
	};
}
