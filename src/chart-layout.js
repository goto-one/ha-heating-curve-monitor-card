/*
 * chart-layout.js
 * Pure geometry: clipping, label placement and coordinate transforms.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

// Find the cold-facing end of the actually visible polyline, not a projected endpoint.
// Calculated points are ordered by increasing outdoor temperature (cold to warm).
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     curveExit
// Date:         2026-12-22
// Return Value: object | null
// Comments:     Find the cold-facing visible intersection of a polyline with the plot boundary.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function curveExit(aPoints, dOutdoorMin, dOutdoorMax, dFlowMin, dFlowMax)
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const dEpsilon = 1e-8;
	for (let iIndex = 1; iIndex < aPoints.length; iIndex++)
	{
		const aStart = aPoints[iIndex - 1];
		const aEnd = aPoints[iIndex];
		if (![...aStart, ...aEnd].every(Number.isFinite))
		{
			continue;
		}
		let dEnter = 0;
		let dExit = 1;
		for (const [dStart, dDirection, dMin, dMax] of [[aStart[0], aEnd[0] - aStart[0], dOutdoorMin, dOutdoorMax], [aStart[1], aEnd[1] - aStart[1], dFlowMin, dFlowMax]])
		{
			if (Math.abs(dDirection) < dEpsilon)
			{
				if (dStart < dMin - dEpsilon || dStart > dMax + dEpsilon)
				{
					dEnter = 1;
					dExit = 0;
					break;
				}
				continue;
			}
			const dFirstIntersection = (dMin - dStart) / dDirection;
			const dSecondIntersection = (dMax - dStart) / dDirection;
			dEnter = Math.max(dEnter, Math.min(dFirstIntersection, dSecondIntersection));
			dExit = Math.min(dExit, Math.max(dFirstIntersection, dSecondIntersection));
		}
		// Ignore an isolated touch of the plot boundary.
		if (dExit - dEnter < dEpsilon)
		{
			continue;
		}
		const dX = Math.max(dOutdoorMin, Math.min(dOutdoorMax, aStart[0] + dEnter * (aEnd[0] - aStart[0])));
		const dY = Math.max(dFlowMin, Math.min(dFlowMax, aStart[1] + dEnter * (aEnd[1] - aStart[1])));
		const sEdge = Math.abs(dX - dOutdoorMin) < dEpsilon ? 'cold' : Math.abs(dY - dFlowMax) < dEpsilon ? 'top' : Math.abs(dY - dFlowMin) < dEpsilon ? 'bottom' : Math.abs(dX - dOutdoorMax) < dEpsilon ? 'warm' : null;
		if (sEdge)
		{
			return { x: dX, y: dY, edge: sEdge };
		}
	}
	return null;
}
// Distribute crowded labels along an edge. Their leader lines stay attached to the exact intersections.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     spaceLabels
// Date:         2026-12-22
// Return Value: Array
// Comments:     Space adjacent edge labels while keeping their leader-line positions anchored.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function spaceLabels(aLabels, dMin, dMax, dGap)
{
	if (!aLabels.length)
	{
		return [];
	}
	const aSortedLabels = aLabels.slice().sort((oFirstLabel, oSecondLabel) => oFirstLabel.pos - oSecondLabel.pos);
	if (dMax < dMin)
	{
		dMin = dMax = (dMin + dMax) / 2;
	}
	const dSeparation = aSortedLabels.length > 1 ? Math.min(dGap, (dMax - dMin) / (aSortedLabels.length - 1)) : 0;
	let dLastPosition = dMin - dSeparation;
	for (const oLabel of aSortedLabels)
	{
		oLabel.labelPos = Math.max(dMin, Math.min(dMax, oLabel.pos), dLastPosition + dSeparation);
		dLastPosition = oLabel.labelPos;
	}
	if (dLastPosition > dMax)
	{
		aSortedLabels.at(-1).labelPos = dMax;
		for (let iIndex = aSortedLabels.length - 2; iIndex >= 0; iIndex--)
		{
			aSortedLabels[iIndex].labelPos = Math.min(aSortedLabels[iIndex].labelPos, aSortedLabels[iIndex + 1].labelPos - dSeparation);
		}
	}
	return aSortedLabels;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     sampleCurve
// Date:         2026-12-22
// Return Value: Array
// Comments:     Sample a function over the visible interval with a bounded point count.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function sampleCurve(fnCurve, dMinimum, dMaximum)
{
	if (dMaximum < dMinimum)
	{
		return [];
	}
	const iSampleCount = Math.max(2, Math.min(500, Math.ceil((dMaximum - dMinimum) * 4) + 1));
	return Array.from({ length: iSampleCount }, (_unused, iIndex) =>
	{
		const dOutdoor = dMinimum + (dMaximum - dMinimum) * iIndex / (iSampleCount - 1);
		return [dOutdoor, fnCurve(dOutdoor)];
	});
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     buildChartGeometry
// Date:         2026-12-22
// Return Value: object
// Comments:     Calculate visible curves, axis bounds, edge labels and coordinate transforms.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function buildChartGeometry(iCardWidth, oModel, oConfig, aLimits)
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const dWidth = Math.max(260, iCardWidth);
	const dHeight = oConfig.height;
	const bSmall = dWidth < 365;
	const dOutdoorMin = oConfig.axes.outdoor_min;
	const dOutdoorMax = oConfig.axes.outdoor_max;
	const aSlopes = oModel?.slope !== undefined && oConfig.background_curves.enabled ? familySlopes(oModel.slope, oConfig.background_curves) : [];
	// Preserve the model's exact anchors and include the visible boundaries.
	let aActivePoints = [];
	if (oModel)
	{
		if (oModel.points)
		{
			const aOutdoorValues = [
				oModel.lo,
				...oModel.points.map(oPoint => oPoint.x)
					.filter(dOutdoor => dOutdoor > oModel.lo && dOutdoor < oModel.hi),
				oModel.hi
			];
			aActivePoints = aOutdoorValues.filter(() => oModel.lo <= oModel.hi)
				.map(dOutdoor => [dOutdoor, oModel.fn(dOutdoor)]);
		}
		else
		{
			aActivePoints = sampleCurve(oModel.fn, oModel.lo, oModel.hi);
		}
	}
	const aFamilyCurves = aSlopes.map(dSlope => ({
		s: dSlope,
		points: calculatedPoints(dOutdoorMin, dOutdoorMax, dSlope,
			oModel.level, oModel.room, oConfig.curve.model).map(oPoint => [oPoint.x, oPoint.y])
	}));
	let dFlowMin = oConfig.axes.flow_min;
	let dFlowMax = oConfig.axes.flow_max;
	const aFlowValues = [...aActivePoints, ...aFamilyCurves.flatMap(oFamily => oFamily.points)].map(aPoint => aPoint[1]).filter(Number.isFinite);
	if (oConfig.limits.enabled)
	{
		aFlowValues.push(...aLimits.filter(dLimit => dLimit !== null));
	}
	if (oConfig.axes.flow_auto && aFlowValues.length)
	{
		dFlowMin = Math.min(oConfig.axes.flow_min, Math.floor(Math.min(...aFlowValues) / oConfig.axes.y_step) * oConfig.axes.y_step);
		dFlowMax = Math.max(oConfig.axes.flow_min + oConfig.axes.y_step * 2, Math.ceil((Math.max(...aFlowValues) + 2) / oConfig.axes.y_step) * oConfig.axes.y_step);
	}
	if (dFlowMax <= dFlowMin)
	{
		dFlowMax = dFlowMin + 10;
	}
	const bShowFamilyLabels = oConfig.background_curves.enabled && oConfig.background_curves.show_labels && oModel?.slope !== undefined;
	const aCurveEnds = bShowFamilyLabels ? [...aFamilyCurves.map(oFamily => ({ ...oFamily, active: false })), { s: oModel.slope, points: aActivePoints, active: true }].flatMap(oCurve =>
	{
		const oExit = curveExit(oCurve.points, dOutdoorMin, dOutdoorMax, dFlowMin, dFlowMax);
		if (!oExit)
		{
			return [];
		}
		const sEdge = oExit.edge === 'cold' ? (oConfig.axes.reverse ? 'right' : 'left') : oExit.edge === 'warm' ? (oConfig.axes.reverse ? 'left' : 'right') : oExit.edge;
		return [{
				s: oCurve.s, active: oCurve.active, ...oExit, edge: sEdge
			}];
	}) : [];
	const bHasLeft = aCurveEnds.some(oCurveEnd => oCurveEnd.edge === 'left');
	const bHasBottom = aCurveEnds.some(oCurveEnd => oCurveEnd.edge === 'bottom');
	const dLeft = (bSmall ? 42 : 51) + (bHasLeft ? 31 : 0);
	const dRight = dWidth - (bShowFamilyLabels ? 39 : 19);
	const dTop = 17;
	const dBottom = dHeight - (oConfig.axes.show_titles ? 45 : 24) - (bHasBottom ? 15 : 0);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnPixelX
	// Date:         2026-12-22
	// Return Value: number
	// Comments:     Convert outdoor temperature to a horizontal SVG coordinate.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnPixelX = dOutdoor => dLeft + (oConfig.axes.reverse ? (dOutdoorMax - dOutdoor) : (dOutdoor - dOutdoorMin)) * (dRight - dLeft) / (dOutdoorMax - dOutdoorMin);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnPixelY
	// Date:         2026-12-22
	// Return Value: number
	// Comments:     Convert flow temperature to a vertical SVG coordinate.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnPixelY = dFlow => dBottom - (dFlow - dFlowMin) * (dBottom - dTop) / (dFlowMax - dFlowMin);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnInside
	// Date:         2026-12-22
	// Return Value: boolean
	// Comments:     Check that a finite operating point is within the visible plot.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnInside = (dOutdoor, dFlow) => Number.isFinite(dOutdoor) && Number.isFinite(dFlow) && dOutdoor >= dOutdoorMin - 1e-7 && dOutdoor <= dOutdoorMax + 1e-7 && dFlow >= dFlowMin - 1e-7 && dFlow <= dFlowMax + 1e-7;
	return {
		dWidth, dHeight, bSmall, dOutdoorMin, dOutdoorMax, aActivePoints, aFamilyCurves, dFlowMin, dFlowMax, bShowFamilyLabels, aCurveEnds, bHasLeft, bHasBottom, dLeft, dRight, dTop, dBottom, fnPixelX, fnPixelY, fnInside
	};
}
