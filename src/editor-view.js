/*
 * editor-view.js
 * Assembly of configuration sections and editor markup.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     renderEditor
// Date:         2026-12-22
// Return Value: void
// Comments:     Render configuration sections and bind the local editor events.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function renderEditor(oEditor)
{
	if (!oEditor.isConnected)
	{
		return;
	}
	const oConfig = config(oEditor._oRawConfig);
	const sLanguage = getLanguage(oEditor._oHass, oConfig);
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     fnTranslate
	// Date:         2026-12-22
	// Return Value: string
	// Comments:     Translate messages in the current editor language.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	const fnTranslate = sMessage => translate(sLanguage, sMessage);
	oEditor._sLanguage = sLanguage;
	const oRoot = oEditor.shadowRoot;
	const { fnReadPath, fnAttribute, fnField, fnText, fnNumber, fnOptionalNumber, fnCheckbox, fnSelect, fnColor, fnLineFields, fnSection, fnEntity, fnParameter, fnPointSection } = createEditorFields(oEditor, oConfig, fnTranslate);
	const sModelValue = oConfig.curve.mode === 'calculated' ? oConfig.curve.model : oConfig.curve.mode;
	const sModelPicker = fnField('Berechnungsmodell', `<select data-model>${[
		['viessmann', 'Viessmann (Näherung)'], ['linear', 'Linear (Universal)'], ['manual', 'Manuelle Stützpunkte'], ['sensor', 'Sensorbasierte Stützpunkte']
	].map(([sOptionValue, sOptionLabel]) => `<option value="${sOptionValue}" ${sOptionValue === sModelValue ? 'selected' : ''}>${escapeHtml(fnTranslate(sOptionLabel))}</option>`).join('')}</select>`);
	const aPoints = Array.isArray(oConfig.curve.points) ? oConfig.curve.points.map(oPoint => ({ outdoor: oPoint?.outdoor, flow: oPoint?.flow })) : Object.entries(oConfig.curve.points || {}).map(([vOutdoor, vFlow]) => ({ outdoor: vOutdoor, flow: vFlow }));
	aPoints.sort((oFirstPoint, oSecondPoint) => Number(oSecondPoint.outdoor) - Number(oFirstPoint.outdoor));
	// Each row edits an outdoor anchor and a fixed flow value or entity reference.
	const sPointRows = aPoints.map((oPoint, iIndex) => [
		'<div class="point-row">',
		`<input aria-label="${fnAttribute(fnTranslate('Außentemperatur'))}" data-point-x="${iIndex}" ` +
			`type="number" step="0.1" value="${fnAttribute(oPoint.outdoor)}"/>`,
		`<input aria-label="${fnAttribute(fnTranslate('Vorlauftemperatur'))}" data-point-y="${iIndex}" ` +
			`type="text" autocomplete="off" list="entity-list" value="${fnAttribute(oPoint.flow)}"/>`,
		`<button type="button" data-remove="${iIndex}" aria-label="${fnAttribute(fnTranslate('Entfernen'))}">×</button>`,
		'</div>'
	].join('')).join('');
	const sPointsMarkup = [
		'<div class="point-editor">',
		`<small>${escapeHtml(fnTranslate('Stützpunkte (Außen °C → Vorlauf °C oder Entität)'))}</small>`,
		sPointRows,
		`<button type="button" data-add>＋ ${escapeHtml(fnTranslate('Stützpunkt hinzufügen'))}</button>`,
		`<small>${escapeHtml(fnTranslate('Neue Stützpunkte müssen unterschiedliche Außentemperaturen besitzen.'))}</small>`,
		'</div>'
	].join('');
	const sGeneralSection = fnSection('general', 'Allgemein', [
		fnText('title', 'Titel'),
		fnSelect('language', 'Sprache', [
			['auto', 'Automatisch'], ['de', 'Deutsch'], ['en', 'English'], ['fr', 'Français'], ['es', 'Español'], ['it', 'Italiano']
		]),
		fnSelect('theme', 'Theme', [['auto', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']]),
		fnSelect('unit', 'Einheit', [['auto', 'Automatisch'], ['C', '°C'], ['F', '°F']]),
		fnNumber('height', 'Diagrammhöhe (px)', 180, 800, 10),
		fnCheckbox('show_title', 'Titel anzeigen'),
		fnNumber('title_font_size', 'Schriftgröße Titel (px)', 12, 30, 1),
		fnSelect('title_font_weight', 'Schriftgewicht Titel', [['400', 'Normal'], ['500', 'Mittel'], ['700', 'Fett']]),
		fnCheckbox('show_flow_values', 'Soll- und Ist-Vorlauf anzeigen'),
		fnCheckbox('show_summary', 'Außen und Abweichung anzeigen'),
		fnCheckbox('show_parameters', 'Heizparameter anzeigen')
	].join(''));
	const sEntitiesSection = fnSection('entities', 'Entitäten und Berechnung', [
		fnEntity('outdoor_temperature', 'Außentemperatur'),
		fnEntity('flow_temperature', 'Vorlauf Ist'),
		sModelPicker,
		oConfig.curve.mode === 'calculated' ? [
			`<small class="full">${escapeHtml(fnTranslate('Entität hat Vorrang. Ein eingetragener Festwert wird bei fehlender oder ungültiger Entität als Ersatz verwendet. Ohne Ersatzwert wird keine falsche Kennlinie angezeigt.'))}</small>`,
			fnParameter('slope', 'Neigung', 0, 10, .01),
			fnParameter('level', 'Niveau', -100, 100, .1),
			fnParameter('room_target', 'Raum-Soll', -50, 100, .1)
		].join('') : sPointsMarkup
	].join(''));
	const sAxesSection = fnSection('axes', 'Achsen', [
		fnNumber('axes.outdoor_min', 'Außen Minimum (°C)', -150, 149, 1),
		fnNumber('axes.outdoor_max', 'Außen Maximum (°C)', -149, 150, 1),
		fnCheckbox('axes.reverse', 'Kalt rechts'),
		fnNumber('axes.x_step', 'X-Rasterabstand', .1, 100, .5),
		fnNumber('axes.y_step', 'Y-Rasterabstand', .1, 100, .5),
		fnCheckbox('axes.flow_auto', 'Automatische Y-Skalierung'),
		fnNumber('axes.flow_min', 'Vorlauf Minimum (°C)', -100, 299, 1),
		fnNumber('axes.flow_max', 'Vorlauf Maximum (°C)', -99, 300, 1),
		fnCheckbox('axes.show_titles', 'Achsentitel anzeigen'),
		fnColor('axes.text_color', 'Achsenfarbe', 'axis')
	].join(''));
	const sCurveSection = fnSection('curve', 'Aktive Kennlinie', [
		fnLineFields('curve', 'curve'),
		fnNumber('curve.point_size', 'Punktgröße', 1, 16, .5),
		fnCheckbox('show_curve_points', 'Stützpunkte anzeigen'),
		fnCheckbox('show_curve_values', 'Temperaturbeschriftungen anzeigen')
	].join(''));
	const sFamilySection = fnSection('family', 'Kennlinienfeld', [
		(oConfig.curve.mode === 'calculated' ? '' : `<small class="full">${escapeHtml(fnTranslate('Kennlinienfeld nur für berechnete Modelle.'))}</small>`),
		fnCheckbox('background_curves.enabled', 'Anzeigen'),
		fnNumber('background_curves.above', 'Kurven oberhalb', 0, 5),
		fnNumber('background_curves.below', 'Kurven unterhalb', 0, 5),
		fnNumber('background_curves.step', 'Schrittweite der Neigung', .01, 2, .05),
		fnLineFields('background_curves', 'family'),
		fnNumber('background_curves.opacity', 'Deckkraft (%)', 0, 100, 1, 100),
		fnCheckbox('background_curves.show_labels', 'Neigung am Diagrammrand beschriften'),
		fnNumber('background_curves.label_opacity', 'Beschriftungsdeckkraft (%)', 0, 100, 1, 100)
	].join(''));
	const sGridSection = fnSection('grid', 'Gitter', [
		fnCheckbox('grid.enabled', 'Anzeigen'),
		fnCheckbox('grid.horizontal', 'Horizontal'),
		fnCheckbox('grid.vertical', 'Vertikal'),
		fnLineFields('grid', 'grid'),
		fnNumber('grid.opacity', 'Deckkraft (%)', 0, 100, 1, 100)
	].join(''));
	const sTargetSection = fnPointSection('target', 'Sollpunkt');
	const sActualSection = fnPointSection('actual', 'Istpunkt');
	const sLimitsSection = fnSection('limits', 'Vorlaufgrenzen', [
		fnCheckbox('limits.enabled', 'Anzeigen'),
		fnText('limits.min', 'Minimum', { ref: true }),
		fnText('limits.max', 'Maximum', { ref: true }),
		fnLineFields('limits', 'limit')
	].join(''));
	const sAppearanceSection = fnSection('appearance', 'Hintergrund und Rahmen', [
		fnColor('background_color', 'Hintergrundfarbe', 'background'),
		fnNumber('background_opacity', 'Hintergrunddeckkraft (%)', 0, 100),
		fnColor('border_color', 'Rahmenfarbe', 'border'),
		fnNumber('border_opacity', 'Rahmendeckkraft (%)', 0, 100),
		fnNumber('border_width', 'Rahmenstärke', 0, 8, .5),
		fnNumber('border_radius', 'Eckenradius', 0, 50),
		fnCheckbox('show_shadow', 'Schatten anzeigen'),
		fnColor('shadow_color', 'Schattenfarbe', 'shadow'),
		fnOptionalNumber('shadow_opacity', 'Schattendeckkraft (%)', 0, 100, 1, 'Leer = automatisch'),
		fnNumber('shadow_blur', 'Schattenunschärfe (px)', 0, 40, 1),
		fnNumber('shadow_spread', 'Schattenausdehnung (px)', -10, 20, 1),
		fnNumber('shadow_x', 'Schatten X (px)', -20, 20, 1),
		fnNumber('shadow_y', 'Schatten Y (px)', -20, 20, 1),
		`<button type="button" data-all-colors>${escapeHtml(fnTranslate('Standardfarben'))}</button><button type="button" data-reset-style>${escapeHtml(fnTranslate('Standard-Kartenstil'))}</button>`
	].join(''));
	const sLiveSection = fnSection('live', 'Live-Verhalten', [
		fnCheckbox('animation', 'Punktanimation'),
		fnNumber('animation_ms', 'Animationsdauer (ms)', 0, 2000, 50),
		fnNumber('refresh_interval', 'Zusätzliche Aktualisierung (s, 0 = aus)', 0, 3600, 1)
	].join(''));
	oRoot.innerHTML = `<style>${EDITOR_CSS}</style>
      <div class="editor-title">
        <h3>Heating Curve Monitor Card</h3>
        <span class="version">v${VERSION}</span>
      </div>
      <datalist id="entity-list">${Object.keys(oEditor._oHass?.states || {}).filter(sEntityId => /^(sensor|number|input_number|climate)\./.test(sEntityId)).map(sEntityId => `<option value="${fnAttribute(sEntityId)}"></option>`).join('')}</datalist>
      ${sGeneralSection}
      ${sEntitiesSection}
      ${sAxesSection}
      ${sCurveSection}
      ${sFamilySection}
      ${sGridSection}
      ${sTargetSection}${sActualSection}
      ${sLimitsSection}
      ${sAppearanceSection}
      ${sLiveSection}`;
	bindEditorEvents(oEditor, oRoot, oConfig, fnReadPath, aPoints);
}
