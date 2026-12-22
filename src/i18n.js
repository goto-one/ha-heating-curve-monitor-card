/*
 * i18n.js
 * Locale selection and translation lookup.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     getLanguage
// Date:         2026-12-22
// Return Value: string
// Comments:     Resolve the configured or Home Assistant language; fall back to English.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function getLanguage(oHass, oConfig)
{
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const sLanguage = String(oConfig?.language === 'auto' ? (oHass?.locale?.language || oHass?.language || 'en') : (oConfig?.language || 'en')).toLowerCase().split(/[-_]/)[0];
	return LANGUAGES.includes(sLanguage) ? sLanguage : 'en';
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     translate
// Date:         2026-12-22
// Return Value: string
// Comments:     Return a localized message, using the original German key as fallback.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function translate(sLanguage, sMessage)
{
	return TRANSLATIONS[sLanguage]?.[sMessage] || sMessage;
}
