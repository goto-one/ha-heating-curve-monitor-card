/*
 * core.js
 * Generic parsing, escaping and numeric utilities.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     escapeHtml
// Date:         2026-12-22
// Return Value: string
// Comments:     Escape text for safe insertion into HTML or SVG.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function escapeHtml(vValue)
{
	return String(vValue ?? '').replace(/[&<>"']/g, sCharacter => ({
		'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
	}[sCharacter]));
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     parseFiniteNumber
// Date:         2026-12-22
// Return Value: number | null
// Comments:     Parse finite numbers and decimal-comma input; reject empty or invalid states.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const parseFiniteNumber = vRaw =>
{
	if (typeof vRaw === 'number')
	{
		return Number.isFinite(vRaw) ? vRaw : null;
	}
	if (typeof vRaw !== 'string' || !vRaw.trim())
	{
		return null;
	}
	const dParsed = Number(vRaw.trim().replace(',', '.'));
	return Number.isFinite(dParsed) ? dParsed : null;
};

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     clampNumber
// Date:         2026-12-22
// Return Value: number
// Comments:     Restrict a numeric value to the inclusive bounds.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function clampNumber(dValue, dMinimum, dMaximum)
{
	return Math.min(dMaximum, Math.max(dMinimum, dValue));
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     boundedNumber
// Date:         2026-12-22
// Return Value: number
// Comments:     Parse a value, apply its explicit default, and clamp to the permitted range.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function boundedNumber(vRaw, dDefault, dMinimum, dMaximum)
{
	return clampNumber(parseFiniteNumber(vRaw) ?? dDefault, dMinimum, dMaximum);
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     roundToPrecision
// Date:         2026-12-22
// Return Value: number
// Comments:     Round a number to the requested decimal precision.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function roundToPrecision(dValue, iPrecision = 6)
{
	return Math.round(dValue * 10 ** iPrecision) / 10 ** iPrecision;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     cloneValue
// Date:         2026-12-22
// Return Value: object | value
// Comments:     Deep-copy JSON-compatible configuration without mutating the source.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function cloneValue(vValue)
{
	return JSON.parse(JSON.stringify(vValue));
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     isObject
// Date:         2026-12-22
// Return Value: boolean | value
// Comments:     Check for a non-array object; preserve the original truthiness contract.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function isObject(vValue)
{
	return vValue && typeof vValue === 'object' && !Array.isArray(vValue);
}
