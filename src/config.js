/*
 * config.js
 * Saved configuration normalization and range validation.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     normalizeParameterInputs
// Date:         2026-12-22
// Return Value: object
// Comments:     Normalize entity IDs and distinguish an explicit fallback from an absent fallback.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function normalizeParameterInputs(oInput = {})
{
	if (!isObject(oInput.curve))
	{
		return oInput;
	}
	const oCurve = { ...oInput.curve };
	for (const sKey of PARAMETER_KEYS)
	{
		const sEntityKey = `${sKey}_entity`;
		if (typeof oCurve[sEntityKey] === 'string' && oCurve[sEntityKey].trim())
		{
			oCurve[sEntityKey] = oCurve[sEntityKey].trim();
			if (!Object.prototype.hasOwnProperty.call(oCurve, sKey))
			{
				oCurve[sKey] = '';
			}
		}
	}
	return { ...oInput, curve: oCurve };
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     config
// Date:         2026-12-22
// Return Value: object
// Comments:     Merge saved settings with defaults and sanitize display bounds without changing schema.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function config(oInput = {})
{
	if (oInput.type !== undefined && oInput.type !== `custom:${TYPE}`)
	{
		throw new Error(`Unsupported card type: ${oInput.type}`);
	}
	oInput = normalizeParameterInputs(oInput);
	const oConfig = { ...cloneValue(DEFAULT_CONFIG), ...oInput, type: `custom:${TYPE}` };
	for (const sSection of [
		'curve', 'axes', 'background_curves', 'grid', 'target', 'actual', 'limits'
	])
	{
		oConfig[sSection] = { ...cloneValue(DEFAULT_CONFIG[sSection]), ...(isObject(oInput[sSection]) ? oInput[sSection] : {}) };
	}
	if (!['calculated', 'manual', 'sensor'].includes(oConfig.curve.mode))
	{
		oConfig.curve.mode = 'calculated';
	}
	if (!['linear', 'viessmann'].includes(oConfig.curve.model))
	{
		oConfig.curve.model = 'viessmann';
	}
	oConfig.axes.outdoor_min = boundedNumber(oConfig.axes.outdoor_min, -30, -150, 149);
	oConfig.axes.outdoor_max = boundedNumber(oConfig.axes.outdoor_max, 20, -149, 150);
	if (oConfig.axes.outdoor_min >= oConfig.axes.outdoor_max)
	{
		oConfig.axes.outdoor_min = -30;
		oConfig.axes.outdoor_max = 20;
	}
	oConfig.axes.flow_min = boundedNumber(oConfig.axes.flow_min, 0, -100, 299);
	oConfig.axes.flow_max = boundedNumber(oConfig.axes.flow_max, 80, -99, 300);
	if (oConfig.axes.flow_min >= oConfig.axes.flow_max)
	{
		oConfig.axes.flow_min = 0;
		oConfig.axes.flow_max = 80;
	}
	oConfig.axes.x_step = boundedNumber(oConfig.axes.x_step, 5, .1, 100);
	oConfig.axes.y_step = boundedNumber(oConfig.axes.y_step, 10, .1, 100);
	oConfig.height = boundedNumber(oConfig.height, 290, 180, 800);
	oConfig.refresh_interval = boundedNumber(oConfig.refresh_interval, 60, 0, 3600);
	oConfig.animation_ms = boundedNumber(oConfig.animation_ms, 350, 0, 2000);
	oConfig.background_curves.above = Math.round(boundedNumber(oConfig.background_curves.above, 3, 0, 5));
	oConfig.background_curves.below = Math.round(boundedNumber(oConfig.background_curves.below, 3, 0, 5));
	oConfig.background_curves.step = boundedNumber(oConfig.background_curves.step, .2, .01, 2);
	for (const sSection of ['background_curves', 'grid'])
	{
		oConfig[sSection].opacity = boundedNumber(oConfig[sSection].opacity, DEFAULT_CONFIG[sSection].opacity, 0, 1);
	}
	oConfig.background_curves.label_opacity = boundedNumber(oConfig.background_curves.label_opacity, .85, 0, 1);
	for (const sSection of [
		'curve', 'target', 'actual', 'limits', 'grid', 'background_curves'
	])
	{
		oConfig[sSection].stroke_width = boundedNumber(oConfig[sSection].stroke_width, DEFAULT_CONFIG[sSection].stroke_width, .2, 8);
		if ('point_size' in oConfig[sSection])
		{
			oConfig[sSection].point_size = boundedNumber(oConfig[sSection].point_size, DEFAULT_CONFIG[sSection].point_size, 1, 16);
		}
		if (!['solid', 'dashed', 'dotted'].includes(oConfig[sSection].line_style))
		{
			oConfig[sSection].line_style = 'solid';
		}
	}
	for (const sSection of ['background_opacity', 'border_opacity'])
	{
		oConfig[sSection] = boundedNumber(oConfig[sSection], DEFAULT_CONFIG[sSection], 0, 100);
	}
	oConfig.border_width = boundedNumber(oConfig.border_width, DEFAULT_CONFIG.border_width, 0, 8);
	oConfig.border_radius = boundedNumber(oConfig.border_radius, DEFAULT_CONFIG.border_radius, 0, 50);
	oConfig.shadow_opacity = parseFiniteNumber(oConfig.shadow_opacity) === null ? '' : boundedNumber(oConfig.shadow_opacity, 100, 0, 100);
	oConfig.shadow_blur = boundedNumber(oConfig.shadow_blur, 6, 0, 40);
	oConfig.shadow_spread = boundedNumber(oConfig.shadow_spread, 0, -10, 20);
	oConfig.shadow_x = boundedNumber(oConfig.shadow_x, 0, -20, 20);
	oConfig.shadow_y = boundedNumber(oConfig.shadow_y, 0, -20, 20);
	oConfig.title_font_size = boundedNumber(oConfig.title_font_size, 16, 12, 30);
	oConfig.title_font_weight = [400, 500, 600, 700].includes(Number(oConfig.title_font_weight)) ? Number(oConfig.title_font_weight) : 400;
	return oConfig;
}
