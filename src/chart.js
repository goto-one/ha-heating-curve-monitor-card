/*
 * chart.js
 * Static SVG chart rendering.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     renderStaticChart
// Date:         2026-12-22
// Return Value: void
// Comments:     Render static axes, curves, labels and empty operating-point groups; cache the geometry.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function renderStaticChart(oCard, oModel, oConfig, sLanguage, sUnit, oColors, aLimits)
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const oSvg = oCard.shadowRoot.querySelector('svg');
	const { dWidth, dHeight, bSmall, dOutdoorMin, dOutdoorMax, aActivePoints, aFamilyCurves, dFlowMin, dFlowMax, bShowFamilyLabels, aCurveEnds, bHasLeft, bHasBottom, dLeft, dRight, dTop, dBottom, fnPixelX, fnPixelY, fnInside } = buildChartGeometry(oCard._iWidth, oModel, oConfig, aLimits);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnLinePath
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Convert finite data points to SVG path commands.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnLinePath = aPoints => aPoints.filter(aPoint => Number.isFinite(aPoint[1])).map((aPoint, iIndex) => `${iIndex ? 'L' : 'M'}${roundToPrecision(fnPixelX(aPoint[0]), 3)} ${roundToPrecision(fnPixelY(aPoint[1]), 3)}`).join(' ');
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnLine
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Render a curve path using the supplied line style.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnLine = (aPoints, sColor, dWidth, sLineStyle, dOpacity = 1) => `<path d="${fnLinePath(aPoints)}" fill="none" stroke="${sColor}" stroke-width="${dWidth}" stroke-dasharray="${lineDashPattern(sLineStyle)}" stroke-linecap="round" stroke-linejoin="round" opacity="${dOpacity}"/>`;
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnLabel
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Render an escaped SVG text label.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnLabel = (dX, dY, vLabel, sColor = oColors.axis, sAnchor = 'middle', dFontSize = bSmall ? 10 : 11, dOpacity = 1, iFontWeight = 400) => `<text x="${dX}" y="${dY}" fill="${sColor}" text-anchor="${sAnchor}" font-size="${dFontSize}" opacity="${dOpacity}" font-weight="${iFontWeight}">${escapeHtml(vLabel)}</text>`;
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnCircle
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Render a filled SVG circle at a plot coordinate.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnCircle = (dX, dY, dRadius, sColor) => `<circle cx="${dX}" cy="${dY}" r="${dRadius}" fill="${sColor}"/>`;
	let sSvg = `<title>${escapeHtml(translate(sLanguage, 'Heizkennlinie'))}</title><defs><clipPath id="plot"><rect x="${dLeft}" y="${dTop}" width="${dRight - dLeft}" height="${dBottom - dTop}"/></clipPath></defs>`;
	// Use requested spacing whenever labels fit; otherwise skip integer multiples of the requested tick step.
	const aOutdoorTicks = axisTicks(dOutdoorMin, dOutdoorMax, oConfig.axes.x_step * Math.max(1, Math.ceil((dOutdoorMax - dOutdoorMin) / oConfig.axes.x_step / Math.max(2, Math.floor((dRight - dLeft) / 27)))));
	const aFlowTicks = axisTicks(dFlowMin, dFlowMax, oConfig.axes.y_step * Math.max(1, Math.ceil((dFlowMax - dFlowMin) / oConfig.axes.y_step / Math.max(2, Math.floor((dBottom - dTop) / 17)))));
	const oGrid = oConfig.grid;
	for (const dFlow of aFlowTicks)
	{
		if (oGrid.enabled && oGrid.horizontal)
		{
			sSvg += svgLine(dLeft, fnPixelY(dFlow), dRight, fnPixelY(dFlow), oColors.grid, oGrid.stroke_width, oGrid.opacity, oGrid.line_style);
		}
		sSvg += fnLabel(dLeft - 8 - (bHasLeft ? 31 : 0), fnPixelY(dFlow) + 3.5, formatTick(fromC(dFlow, sUnit), sLanguage), oColors.axis, 'end');
	}
	for (const dOutdoor of aOutdoorTicks)
	{
		if (oGrid.enabled && oGrid.vertical)
		{
			sSvg += svgLine(fnPixelX(dOutdoor), dTop, fnPixelX(dOutdoor), dBottom, oColors.grid, oGrid.stroke_width, oGrid.opacity * .75, oGrid.line_style);
		}
		sSvg += fnLabel(fnPixelX(dOutdoor), dBottom + 16 + (bHasBottom ? 15 : 0), formatTick(fromC(dOutdoor, sUnit), sLanguage));
	}
	sSvg += svgLine(dLeft, dBottom, dRight, dBottom, oColors.axis, 1, .28) + svgLine(dLeft, dTop, dLeft, dBottom, oColors.axis, 1, .20);
	if (oConfig.axes.show_titles)
	{
		sSvg += fnLabel((dLeft + dRight) / 2, dHeight - 6, `${translate(sLanguage, 'Außentemperatur')} · °${sUnit}`, oColors.axis, 'middle', bSmall ? 10 : 12);
		sSvg += `<text transform="translate(10 ${(dTop + dBottom) / 2}) rotate(-90)" text-anchor="middle" fill="${oColors.axis}" font-size="${bSmall ? 10 : 11}">${escapeHtml(translate(sLanguage, 'Vorlauftemperatur'))} · °${sUnit}</text>`;
	}
	sSvg += '<g clip-path="url(#plot)">';
	for (const oFamily of aFamilyCurves)
	{
		sSvg += fnLine(oFamily.points, oColors.family, oConfig.background_curves.stroke_width, oConfig.background_curves.line_style, oConfig.background_curves.opacity);
	}
	if (oConfig.limits.enabled)
	{
		for (const dLimit of aLimits)
		{
			if (dLimit !== null && dLimit >= dFlowMin && dLimit <= dFlowMax)
			{
				sSvg += svgLine(dLeft, fnPixelY(dLimit), dRight, fnPixelY(dLimit), oColors.limit, oConfig.limits.stroke_width, .85, oConfig.limits.line_style);
			}
		}
	}
	if (aActivePoints.length)
	{
		sSvg += fnLine(aActivePoints, oColors.curve, oConfig.curve.stroke_width, oConfig.curve.line_style);
	}
	sSvg += '</g>';
	if (oModel && aActivePoints.length)
	{
		const aPositions = oModel.slope !== undefined ? axisTicks(dOutdoorMin, dOutdoorMax, 10) : oModel.points.map(oPoint => oPoint.x);
		const aPointPositions = aPositions.filter((dOutdoor, iIndex, aPositions) => iIndex === 0 || Math.abs(fnPixelX(dOutdoor) - fnPixelX(aPositions[iIndex - 1])) >= 18);
		for (const dOutdoor of aPointPositions)
		{
			const dFlow = oModel.fn(dOutdoor);
			if (!fnInside(dOutdoor, dFlow))
			{
				continue;
			}
			if (oConfig.show_curve_points)
			{
				sSvg += fnCircle(fnPixelX(dOutdoor), fnPixelY(dFlow), oConfig.curve.point_size, oColors.curve);
			}
			if (oConfig.show_curve_values)
			{
				const dPixelX = fnPixelX(dOutdoor);
				const bAtLeft = dPixelX - dLeft < 10;
				const bAtRight = dRight - dPixelX < 10;
				sSvg += fnLabel(dPixelX + (bAtLeft ? 4 : bAtRight ? -4 : 0), fnPixelY(dFlow) + 15 > dBottom - 2 ? fnPixelY(dFlow) - 8 : fnPixelY(dFlow) + 15, `${formatTick(Math.round(fromC(dFlow, sUnit)), sLanguage)}°`, oColors.curve, bAtLeft ? 'start' : bAtRight ? 'end' : 'middle', bSmall ? 10 : 11);
			}
		}
	}
	if (bShowFamilyLabels)
	{
		const iFont = bSmall ? 10 : 11;
		for (const sEdge of ['right', 'left', 'top', 'bottom'])
		{
			const bHorizontal = sEdge === 'top' || sEdge === 'bottom';
			const aEdgeLabels = aCurveEnds.filter(oCurveEnd => oCurveEnd.edge === sEdge).map(oCurveEnd => ({ ...oCurveEnd, pos: bHorizontal ? fnPixelX(oCurveEnd.x) : fnPixelY(oCurveEnd.y) }));
			if (!aEdgeLabels.length)
			{
				continue;
			}
			const dHalfWidth = Math.max(9, ...aEdgeLabels.map(oLabel => formatTick(oLabel.s, sLanguage).length * iFont * .31));
			const aPackedLabels = spaceLabels(aEdgeLabels, bHorizontal ? dLeft + dHalfWidth : dTop, bHorizontal ? dRight - dHalfWidth : dBottom, bHorizontal ? 2 * dHalfWidth + 5 : iFont + 2);
			for (const oLabel of aPackedLabels)
			{
				const sColor = oLabel.active ? oColors.curve : oColors.family;
				const dOpacity = oLabel.active ? 1 : oConfig.background_curves.label_opacity;
				const dPixelX = fnPixelX(oLabel.x);
				const dPixelY = fnPixelY(oLabel.y);
				const dLabelPosition = oLabel.labelPos;
				const bShift = Math.abs(dLabelPosition - oLabel.pos) > 2;
				// Top/bottom labels get their own row; side labels preserve the original look.
				const dLabelX = bHorizontal ? dLabelPosition : sEdge === 'right' ? dRight + 7 : dLeft - 7;
				const dLabelY = sEdge === 'top' ? dTop - 5 : sEdge === 'bottom' ? dBottom + 12 : dLabelPosition + 3.5;
				const sAnchor = bHorizontal ? 'middle' : sEdge === 'right' ? 'start' : 'end';
				sSvg += `<g data-curve-slope="${oLabel.s}" data-edge="${sEdge}" data-exit-x="${oLabel.x}" data-exit-y="${oLabel.y}">`;
				if (bShift)
				{
					sSvg += svgLine(dPixelX, dPixelY, bHorizontal ? dLabelPosition : sEdge === 'right' ? dRight + 5 : dLeft - 5, bHorizontal ? (sEdge === 'top' ? dTop - 3 : dBottom + 3) : dLabelPosition, sColor, .7, dOpacity);
				}
				sSvg += fnLabel(dLabelX, dLabelY, formatTick(oLabel.s, sLanguage), sColor, sAnchor, iFont, dOpacity, oLabel.active ? 700 : 400) + '</g>';
			}
		}
	}
	// Marker group positions change without recreating the static curve or grid.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnMarker
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Create empty marker and guide groups for later live updates.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnMarker = (sId, oSettings, sColor) => `<g id="${sId}-guides" visibility="hidden"><line data-h stroke="${sColor}" stroke-width="${oSettings.stroke_width}" stroke-dasharray="${lineDashPattern(oSettings.line_style)}" stroke-linecap="round"/><line data-v stroke="${sColor}" stroke-width="${oSettings.stroke_width}" stroke-dasharray="${lineDashPattern(oSettings.line_style)}" stroke-linecap="round"/></g><g class="marker" id="${sId}-marker" visibility="hidden"><title></title><circle r="${oSettings.point_size}" fill="${sColor}"/></g>`;
	sSvg += fnMarker('target', oConfig.target, oColors.target) + fnMarker('actual', oConfig.actual, oColors.actual);
	oSvg.setAttribute('viewBox', `0 0 ${dWidth} ${dHeight}`);
	oSvg.setAttribute('height', String(dHeight));
	oSvg.setAttribute('aria-label', translate(sLanguage, 'Heizkennlinie'));
	for (const oMarker of oSvg.querySelectorAll('.marker'))
	{
		cancelAnimationFrame(oMarker._iFrame || 0);
	}
	oSvg.innerHTML = sSvg;
	oCard._oLayout = {
		px: fnPixelX, py: fnPixelY, inside: fnInside, left: dLeft, right: dRight, bottom: dBottom, xmin: dOutdoorMin, xmax: dOutdoorMax
	};
}
