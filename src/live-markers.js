/*
 * live-markers.js
 * Live marker projection, animation, and numerical readouts.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     updateMarker
// Date:         2026-12-22
// Return Value: void
// Comments:     Update a single marker and its guides; animate only along the active curve.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function updateMarker(oSvg, oLayout, oConfig, oModel, sId, oSettings, dX, dY, sNote)
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const oMarker = oSvg.querySelector(`#${sId}-marker`);
	const oGuides = oSvg.querySelector(`#${sId}-guides`);
	if (!oMarker || !oGuides)
	{
		return;
	}
	const bShow = oSettings.enabled && oLayout.inside(dX, dY);
	const bWasVisible = oMarker.getAttribute('visibility') === 'visible';
	oMarker.setAttribute('visibility', bShow ? 'visible' : 'hidden');
	oGuides.setAttribute('visibility', bShow ? 'visible' : 'hidden');
	oGuides.style.display = bShow ? '' : 'none';
	if (!bShow)
	{
		cancelAnimationFrame(oMarker._iFrame || 0);
		oMarker._iFrame = 0;
		oMarker._dGoalOutdoor = null;
		oMarker._dOutdoor = null;
		return;
	}
	oMarker.querySelector('title').textContent = sNote;
	const oHorizontalGuide = oGuides.querySelector('[data-h]');
	const oVerticalGuide = oGuides.querySelector('[data-v]');
	oHorizontalGuide.setAttribute('visibility', oSettings.horizontal ? 'visible' : 'hidden');
	oVerticalGuide.setAttribute('visibility', oSettings.vertical ? 'visible' : 'hidden');
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnPaint
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Apply one animation position to the marker and both guides.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnPaint = (dOutdoor, dFlow) =>
	{
		const dPixelX = oLayout.px(dOutdoor);
		const dPixelY = oLayout.py(dFlow);
		oMarker._dOutdoor = dOutdoor;
		oMarker.style.transform = `translate(${dPixelX}px, ${dPixelY}px)`;
		for (const [sAttribute, dCoordinate] of Object.entries({
			x1: oLayout.left, y1: dPixelY, x2: dPixelX, y2: dPixelY
		}))
		{
			oHorizontalGuide.setAttribute(sAttribute, String(dCoordinate));
		}
		for (const [sAttribute, dCoordinate] of Object.entries({
			x1: dPixelX, y1: dPixelY, x2: dPixelX, y2: oLayout.bottom
		}))
		{
			oVerticalGuide.setAttribute(sAttribute, String(dCoordinate));
		}
	};
	if (oMarker._dGoalOutdoor === dX && bWasVisible)
	{
		return;
	}
	cancelAnimationFrame(oMarker._iFrame || 0);
	oMarker._iFrame = 0;
	oMarker._dGoalOutdoor = dX;
	const dStartX = oMarker._dOutdoor;
	if (oConfig.animation && oConfig.animation_ms > 0 && bWasVisible && Number.isFinite(dStartX) && Math.abs(dStartX - dX) > 1e-8 && !matchMedia('(prefers-reduced-motion: reduce)').matches)
	{
		const dStartTime = performance.now();
		//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
		// Function:     fnTick
		// Date:         2026-12-22
		// Return Value: void
		// Comments:     Advance the marker animation and stop at its destination.
		//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
		const fnTick = dNow =>
		{
			if (!oMarker.isConnected || oMarker._dGoalOutdoor !== dX)
			{
				return;
			}
			const dProgress = Math.min(1, (dNow - dStartTime) / oConfig.animation_ms);
			const dOutdoor = dStartX + (dX - dStartX) * (1 - (1 - dProgress) ** 3);
			if (dProgress >= 1)
			{
				fnPaint(dX, dY);
				oMarker._iFrame = 0;
			}
			else
			{
				const dFlow = oModel.fn(dOutdoor);
				if (!oLayout.inside(dOutdoor, dFlow))
				{
					fnPaint(dX, dY);
					oMarker._iFrame = 0;
					return;
				}
				fnPaint(dOutdoor, dFlow);
				oMarker._iFrame = requestAnimationFrame(fnTick);
			}
		};
		oMarker._iFrame = requestAnimationFrame(fnTick);
	}
	else
	{
		fnPaint(dX, dY);
	}
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     updateReadouts
// Date:         2026-12-22
// Return Value: void
// Comments:     Refresh displayed temperatures, parameters and warnings without unnecessary DOM replacement.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function updateReadouts(oCard, oModel, oConfig, sLanguage, sUnit, oColors, dOutdoor, dActualFlow, dTargetFlow, aNotes)
{
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnValueBlock
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Create a localized readout tile with optional color and tooltip.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const fnValueBlock = (sMessage, sDisplayValue, sColor = '', bLive = false, sTooltip = '') => `<div class="value${bLive ? ' live' : ''}" ${sTooltip ? `title="${escapeHtml(sTooltip)}"` : ''}><small ${bLive && sColor ? `style="color:${sColor}"` : ''}>${escapeHtml(sMessage)}</small><strong ${sColor ? `style="color:${sColor}"` : ''}>${escapeHtml(sDisplayValue)}</strong></div>`;
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnSetBlock
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Toggle a readout block and replace its HTML only if changed.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnSetBlock = (sSelector, bShow, sHtml) =>
	{
		const oElement = oCard.shadowRoot.querySelector(sSelector);
		oElement.hidden = !bShow;
		if (oElement.innerHTML !== sHtml)
		{
			oElement.innerHTML = sHtml;
		}
	};
	const oSummary = oCard.shadowRoot.querySelector('.summary');
	oSummary.classList.toggle('expanded', oConfig.show_summary && oConfig.show_flow_values);
	// Build each readout independently; their order matches the original card.
	const aSummary = [];
	if (oConfig.show_summary)
	{
		aSummary.push(fnValueBlock(translate(sLanguage, 'Außentemperatur'), displayTemperature(dOutdoor, sUnit, sLanguage)));
	}
	if (oConfig.show_flow_values)
	{
		aSummary.push(fnValueBlock(translate(sLanguage, 'Vorlauf Soll'), displayTemperature(dTargetFlow, sUnit, sLanguage),
			oColors.target, true, translate(sLanguage, 'Vorlauf Soll (Kennlinie)')));
		aSummary.push(fnValueBlock(translate(sLanguage, 'Vorlauf Ist'), displayTemperature(dActualFlow, sUnit, sLanguage),
			oColors.actual, true));
	}
	if (oConfig.show_summary)
	{
		const dDeviation = dActualFlow === null || dTargetFlow === null ? null : dActualFlow - dTargetFlow;
		aSummary.push(fnValueBlock(translate(sLanguage, 'Abweichung'), displayDelta(dDeviation, sUnit, sLanguage)));
	}
	fnSetBlock('.summary', oConfig.show_summary || oConfig.show_flow_values, aSummary.join(''));
	const bHasParameters = oModel?.slope !== undefined;
	const sParameters = bHasParameters ? [
		fnValueBlock(translate(sLanguage, 'Neigung'), formatTick(oModel.slope, sLanguage), oColors.curve),
		fnValueBlock(translate(sLanguage, 'Niveau'), displayDelta(oModel.level, sUnit, sLanguage)),
		fnValueBlock(translate(sLanguage, 'Raum-Soll'), displayTemperature(oModel.room, sUnit, sLanguage))
	].join('') : '';
	fnSetBlock('.parameters', oConfig.show_parameters && bHasParameters, sParameters);
	const oNote = oCard.shadowRoot.querySelector('.note');
	oNote.hidden = !aNotes.length;
	const sNote = aNotes.join(' · ');
	if (oNote.textContent !== sNote)
	{
		oNote.textContent = sNote;
	}
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     updateLiveChart
// Date:         2026-12-22
// Return Value: void
// Comments:     Project actual and target operating points independently and update the live readouts.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function updateLiveChart(oCard, oModel, oConfig, sLanguage, sUnit, oColors, dOutdoor, dActualFlow, dTargetFlow)
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const oSvg = oCard.shadowRoot.querySelector('svg');
	const oLayout = oCard._oLayout;
	if (!oLayout)
	{
		return;
	}
	const aNotes = [];
	const dActualOutdoor = oModel && dActualFlow !== null ? oModel.inverse(dActualFlow) : null;
	updateMarker(oSvg, oLayout, oConfig, oModel, 'target', oConfig.target, dOutdoor, dTargetFlow, `${translate(sLanguage, 'Sollpunkt')}: ${displayTemperature(dTargetFlow, sUnit, sLanguage)} / ${displayTemperature(dOutdoor, sUnit, sLanguage)}`);
	updateMarker(oSvg, oLayout, oConfig, oModel, 'actual', oConfig.actual, dActualOutdoor, dActualFlow, `${translate(sLanguage, 'Istpunkt')}: ${displayTemperature(dActualFlow, sUnit, sLanguage)}`);
	if (!oModel)
	{
		aNotes.push(translate(sLanguage, 'Keine gültige Heizkennlinie. Bitte Konfiguration und Entitäten prüfen.'));
	}
	else
	{
		if (oConfig.target.enabled)
		{
			if (dOutdoor === null && oConfig.outdoor_temperature)
			{
				aNotes.push(translate(sLanguage, 'Außentemperatur nicht verfügbar.'));
			}
			else if (dOutdoor !== null && !oLayout.inside(dOutdoor, dTargetFlow))
			{
				aNotes.push(translate(sLanguage, 'Sollpunkt außerhalb des Diagramms.'));
			}
		}
		if (oConfig.actual.enabled)
		{
			if (dActualFlow === null && oConfig.flow_temperature)
			{
				aNotes.push(translate(sLanguage, 'Vorlauf Ist nicht verfügbar.'));
			}
			else if (dActualFlow !== null && dActualOutdoor === null)
			{
				aNotes.push(translate(sLanguage, 'Istpunkt außerhalb der Kennlinie oder nicht eindeutig.'));
			}
			else if (dActualOutdoor !== null && !oLayout.inside(dActualOutdoor, dActualFlow))
			{
				aNotes.push(translate(sLanguage, 'Istpunkt außerhalb des Diagramms.'));
			}
		}
	}
	if (oModel?.fallbacks?.length)
	{
		const oParameterNames = { slope: translate(sLanguage, 'Neigung'), level: translate(sLanguage, 'Niveau'), room_target: translate(sLanguage, 'Raum-Soll') };
		aNotes.push(`${translate(sLanguage, 'Ersatzwert aktiv')} (${translate(sLanguage, 'Entität fehlt oder ist ungültig')}): ${oModel.fallbacks.map(sKey => oParameterNames[sKey]).join(', ')}`);
	}
	const oTargetCircle = oSvg.querySelector('#target-marker circle');
	const oActualCircle = oSvg.querySelector('#actual-marker circle');
	if (oTargetCircle && oActualCircle)
	{
		// Preserve both colors when target and actual markers overlap.
		const bCoincident = oConfig.target.enabled && oConfig.actual.enabled
			&& oLayout.inside(dOutdoor, dTargetFlow) && oLayout.inside(dActualOutdoor, dActualFlow)
			&& Math.hypot(oLayout.px(dOutdoor) - oLayout.px(dActualOutdoor),
				oLayout.py(dTargetFlow) - oLayout.py(dActualFlow))
				< Math.min(oConfig.target.point_size, oConfig.actual.point_size) * .8;
		oTargetCircle.setAttribute('r', String(bCoincident ? Math.max(oConfig.target.point_size, oConfig.actual.point_size) + 2 : oConfig.target.point_size));
		oTargetCircle.setAttribute('fill', bCoincident ? 'none' : oColors.target);
		oTargetCircle.setAttribute('stroke', bCoincident ? oColors.target : 'none');
		oTargetCircle.setAttribute('stroke-width', bCoincident ? '1.8' : '0');
	}
	updateReadouts(oCard, oModel, oConfig, sLanguage, sUnit, oColors, dOutdoor, dActualFlow, dTargetFlow, aNotes);
}
