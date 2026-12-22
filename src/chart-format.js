/*
 * chart-format.js
 * Formatting and SVG primitives shared by the card and editor.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     validColor
// Date:         2026-12-22
// Return Value: string
// Comments:     Accept six-digit hexadecimal colors or use the supplied fallback.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function validColor(vColor, sDefault)
{
	return typeof vColor === 'string' && /^#[0-9a-f]{6}$/i.test(vColor) ? vColor : sDefault;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     lineDashPattern
// Date:         2026-12-22
// Return Value: string
// Comments:     Map the configured line style to an SVG dash pattern.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function lineDashPattern(sStyle)
{
	return sStyle === 'dashed' ? '5 4' : sStyle === 'dotted' ? '1 4' : 'none';
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     getDisplayUnit
// Date:         2026-12-22
// Return Value: string
// Comments:     Select Celsius or Fahrenheit according to configuration and HA units.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function getDisplayUnit(oHass, oConfig)
{
	return oConfig.unit === 'F' || oConfig.unit === 'C' ? oConfig.unit : /F/i.test(oHass?.config?.unit_system?.temperature || '') ? 'F' : 'C';
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     axisTicks
// Date:         2026-12-22
// Return Value: Array
// Comments:     Generate bounded axis ticks with a minimum spacing.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const axisTicks = (dMin, dMax, dStep) =>
{
	const dSpacing = Math.max(dStep, (dMax - dMin) / 80);
	const aTicks = [];
	for (let iTick = Math.ceil((dMin - 1e-8) / dSpacing); iTick * dSpacing <= dMax + 1e-8 && aTicks.length < 85; iTick++)
	{
		aTicks.push(roundToPrecision(iTick * dSpacing));
	}
	return aTicks;
};

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     formatNumber
// Date:         2026-12-22
// Return Value: string
// Comments:     Format a finite localized number or an unavailable-value dash.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function formatNumber(dValue, sLanguage, iDecimals = 1)
{
	return dValue === null || !Number.isFinite(dValue) ? '—' : new Intl.NumberFormat(sLanguage, { maximumFractionDigits: iDecimals, minimumFractionDigits: iDecimals }).format(Math.abs(dValue) < 1e-8 ? 0 : dValue);
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     formatTick
// Date:         2026-12-22
// Return Value: string
// Comments:     Format localized axis and slope labels without unnecessary decimals.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function formatTick(dValue, sLanguage)
{
	return dValue === null || !Number.isFinite(dValue) ? '—' : new Intl.NumberFormat(sLanguage, { maximumFractionDigits: 2 }).format(Math.abs(dValue) < 1e-8 ? 0 : dValue);
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     displayTemperature
// Date:         2026-12-22
// Return Value: string
// Comments:     Format an absolute temperature using the selected display unit.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function displayTemperature(dTemperature, sUnit, sLanguage, iDecimals = 1)
{
	return dTemperature === null ? '—' : `${formatNumber(fromC(dTemperature, sUnit), sLanguage, iDecimals)} °${sUnit}`;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     displayDelta
// Date:         2026-12-22
// Return Value: string
// Comments:     Format a signed temperature difference in K or degrees Fahrenheit.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function displayDelta(dDifference, sUnit, sLanguage)
{
	return dDifference === null ? '—' : `${dDifference > 0 ? '+' : ''}${formatNumber(fromC(dDifference, sUnit, true), sLanguage, 1)} ${sUnit === 'F' ? '°F' : 'K'}`;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     rgb
// Date:         2026-12-22
// Return Value: Array | null
// Comments:     Parse CSS RGB / RGBA or hexadecimal colors into four channels.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function rgb(sColor)
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const aMatch = String(sColor || '').match(/rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i);
	if (aMatch)
	{
		return [+aMatch[1], +aMatch[2], +aMatch[3], aMatch[4] === undefined ? 1 : +aMatch[4]];
	}
	if (/^#[0-9a-f]{6}$/i.test(sColor))
	{
		return [parseInt(sColor.slice(1, 3), 16), parseInt(sColor.slice(3, 5), 16), parseInt(sColor.slice(5, 7), 16), 1];
	}
	return null;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     alphaColor
// Date:         2026-12-22
// Return Value: string
// Comments:     Convert a hexadecimal color and opacity percentage to CSS RGBA.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function alphaColor(sHex, dPercent)
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const aChannels = rgb(sHex);
	return `rgba(${aChannels[0]}, ${aChannels[1]}, ${aChannels[2]}, ${clampNumber(dPercent, 0, 100) / 100})`;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     luminance
// Date:         2026-12-22
// Return Value: number
// Comments:     Calculate relative luminance from RGB channels.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function luminance(aChannels)
{
	return aChannels.slice(0, 3).map(dChannel =>
	{
		const dNormalized = dChannel / 255;
		return dNormalized <= .04045 ? dNormalized / 12.92 : ((dNormalized + .055) / 1.055) ** 2.4;
	}).reduce((dSum, dChannel, iChannel) => dSum + dChannel * [.2126, .7152, .0722][iChannel], 0);
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     themeFor
// Date:         2026-12-22
// Return Value: string
// Comments:     Resolve the explicit or automatic light/dark palette from HA and CSS.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function themeFor(oElement, oConfig, oHass)
{
	if (oConfig.theme === 'dark' || oConfig.theme === 'light')
	{
		return oConfig.theme;
	}
	const aExplicitColor = oConfig.background_color && oConfig.background_opacity >= 80 ? rgb(oConfig.background_color) : null;
	if (aExplicitColor)
	{
		return luminance(aExplicitColor) < .35 ? 'dark' : 'light';
	}
	if (typeof oHass?.themes?.darkMode === 'boolean')
	{
		return oHass.themes.darkMode ? 'dark' : 'light';
	}
	const oCard = oElement.shadowRoot?.querySelector('ha-card');
	const oStyle = getComputedStyle(oCard || oElement);
	const aTextColor = rgb(oStyle.color);
	const aBackgroundColor = rgb(oStyle.getPropertyValue('--ha-card-background').trim()) || rgb(oStyle.getPropertyValue('--card-background-color').trim());
	if (aBackgroundColor && aBackgroundColor[3] > .8)
	{
		return luminance(aBackgroundColor) < .35 ? 'dark' : 'light';
	}
	if (aTextColor)
	{
		return luminance(aTextColor) > .55 ? 'dark' : 'light';
	}
	return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     svgLine
// Date:         2026-12-22
// Return Value: string
// Comments:     Create an SVG line with configured stroke, opacity and style.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function svgLine(dX1, dY1, dX2, dY2, sColor, dWidth = 1, dOpacity = 1, sLineStyle = 'solid')
{
	return `<line x1="${dX1}" y1="${dY1}" x2="${dX2}" y2="${dY2}" stroke="${sColor}" stroke-width="${dWidth}" opacity="${dOpacity}" stroke-dasharray="${lineDashPattern(sLineStyle)}" stroke-linecap="round"/>`;
}
