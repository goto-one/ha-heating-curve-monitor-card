/*
 * editor-fields.js
 * Reusable localized editor field renderers.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     createEditorFields
// Date:         2026-12-22
// Return Value: object
// Comments:     Create localized field renderers bound to the normalized card configuration.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function createEditorFields(oEditor, oConfig, fnTranslate)
{
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnReadPath
	// Date:         2026-12-22
	// Return Value: value
	// Comments:     Read a nested configuration property without altering it.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	//+++++++++++++++++++++++
	// Local variables
	//+++++++++++++++++++++++
	const fnReadPath = sPath => sPath.split('.').reduce((oObject, sKey) => oObject?.[sKey], oConfig);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnAttribute
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Escape a value before inserting it into a markup attribute.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnAttribute = (vValue) => escapeHtml(vValue);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnField
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Wrap a form field with its already localized label.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnField = (sLabel, sContent) => `<label class="field"><span>${escapeHtml(sLabel)}</span>${sContent}</label>`;
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnText
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Create a text field with optional entity suggestions.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnText = (sPath, sLabel, oOptions = {}) => fnField(sLabel, `<input data-path="${sPath}" ${oOptions.ref ? 'data-ref="true" list="entity-list"' : ''} type="text" autocomplete="off" value="${fnAttribute(fnReadPath(sPath))}" placeholder="${fnAttribute(oOptions.ref ? fnTranslate('Entität oder Festwert') : '')}"/>`);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnNumber
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Create a bounded numeric control, with optional display multiplier.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnNumber = (sPath, sLabel, dMin, dMax, dStep = 1, dMultiplier = 1) => fnField(sLabel, `<input data-path="${sPath}" data-mult="${dMultiplier}" type="number" min="${dMin}" max="${dMax}" step="${dStep}" value="${fnAttribute(roundToPrecision(Number(fnReadPath(sPath)) * dMultiplier, 4))}"/>`);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnOptionalNumber
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Create a numeric field whose empty state remains an explicit missing fallback.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnOptionalNumber = (sPath, sLabel, dMin, dMax, dStep = 1, sPlaceholder = fnTranslate('Leer = kein Ersatzwert')) => fnField(sLabel, `<input data-path="${sPath}" data-optional="true" type="number" min="${dMin}" max="${dMax}" step="${dStep}" value="${fnAttribute(parseFiniteNumber(fnReadPath(sPath)) ?? '')}" placeholder="${fnAttribute(sPlaceholder)}"/>`);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnCheckbox
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Create a checkbox bound to a configuration property.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnCheckbox = (sPath, sLabel) => `<label class="check"><input type="checkbox" data-path="${sPath}" ${fnReadPath(sPath) ? 'checked' : ''}/><span>${escapeHtml(sLabel)}</span></label>`;
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnSelect
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Create a localized select control with the current option selected.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnSelect = (sPath, sLabel, aOptions) => fnField(sLabel, `<select data-path="${sPath}">${aOptions.map(([sOptionValue, sOptionLabel]) => `<option value="${fnAttribute(sOptionValue)}" ${String(fnReadPath(sPath)) === sOptionValue ? 'selected' : ''}>${escapeHtml(sOptionLabel)}</option>`).join('')}</select>`);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnColor
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Create a color picker with a theme-color reset control.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnColor = (sPath, sLabel, sFallback) =>
	{
		const vColor = fnReadPath(sPath);
		const sTheme = oConfig.theme === 'dark' || oConfig.theme === 'light' ? oConfig.theme : oEditor._oHass?.themes?.darkMode ? 'dark' : 'light';
		const oPalette = THEME_PALETTES[sTheme];
		return `<div class="color"><span>${escapeHtml(sLabel)}</span><div><input aria-label="${fnAttribute(sLabel)}" type="color" data-path="${sPath}" value="${validColor(vColor, oPalette[sFallback])}"/><button type="button" class="small" data-reset="${sPath}">${escapeHtml(fnTranslate('Theme-Farbe'))}${vColor ? '' : ' ✓'}</button></div></div>`;
	};

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnLineStyle
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Create the configured solid, dashed or dotted style selector.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnLineStyle = sPath => fnSelect(sPath, fnTranslate('Linienart'), [['solid', fnTranslate('Durchgezogen')], ['dashed', fnTranslate('Gestrichelt')], ['dotted', fnTranslate('Gepunktet')]]);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnLineFields
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Render the shared controls for line color, width and style.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnLineFields = (sPath, sKey) => fnColor(`${sPath}.color`, fnTranslate('Farbe'), sKey) + fnNumber(`${sPath}.stroke_width`, fnTranslate('Linienstärke'), .2, 8, .1) + fnLineStyle(`${sPath}.line_style`);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnSection
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Create a collapsible configuration section and preserve its open state.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnSection = (sId, sTitle, sBody) => `<details data-section="${sId}" ${oEditor._oOpenSections.has(sId) ? 'open' : ''}><summary>${escapeHtml(sTitle)}</summary><div class="fields">${sBody}</div></details>`;
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnEntity
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Use the native HA entity picker when available, otherwise a text input.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnEntity = (sPath, sLabel) =>
	{
		if (customElements.get('ha-entity-picker') && oEditor._oHass)
		{
			return `<div class="field"><span>${escapeHtml(sLabel)}</span><ha-entity-picker data-entity="${sPath}"></ha-entity-picker></div>`;
		}
		return fnText(sPath, sLabel, { ref: true });
	};

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnParameter
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Create entity and optional fixed fallback controls for a heating parameter.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnParameter = (sKey, sLabel, dMin, dMax, dStep) => `<div class="param-editor"><strong>${escapeHtml(sLabel)}</strong>${fnEntity(`curve.${sKey}_entity`, fnTranslate('Entität (optional)'))}${fnOptionalNumber(`curve.${sKey}`, fnTranslate('Festwert / Ersatzwert'), dMin, dMax, dStep)}</div>`;
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnPointSection
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Render controls for a target or actual operating point and its guides.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnPointSection = (sId, sLabel) => fnSection(sId, sLabel, fnCheckbox(`${sId}.enabled`, fnTranslate('Anzeigen')) + fnColor(`${sId}.color`, fnTranslate('Farbe'), sId) + fnNumber(`${sId}.point_size`, fnTranslate('Punktgröße'), 1, 16, .5) + fnCheckbox(`${sId}.horizontal`, fnTranslate('Horizontale Hilfslinie')) + fnCheckbox(`${sId}.vertical`, fnTranslate('Vertikale Hilfslinie')) + fnNumber(`${sId}.stroke_width`, fnTranslate('Linienstärke'), .2, 8, .1) + fnLineStyle(`${sId}.line_style`));
	return {
		fnReadPath, fnAttribute, fnField, fnText, fnNumber, fnOptionalNumber, fnCheckbox, fnSelect, fnColor, fnLineFields, fnSection, fnEntity, fnParameter, fnPointSection
	};
}
