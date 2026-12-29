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
	const fnTranslate = translate.bind(null, sLanguage);
	oEditor._sLanguage = sLanguage;
	const oRoot = oEditor.shadowRoot;
	const { fnReadPath, fnAttribute, fnField, fnText, fnNumber, fnOptionalNumber, fnCheckbox, fnSelect, fnColor, fnLineFields, fnSection, fnEntity, fnParameter, fnPointSection } = createEditorFields(oEditor, oConfig, fnTranslate);
	const sModelValue = oConfig.curve.mode === 'calculated' ? oConfig.curve.model : oConfig.curve.mode;
	const sModelPicker = fnField(fnTranslate('Berechnungsmodell'), `<select data-model>${[
		['viessmann', fnTranslate('Viessmann (Näherung)')], ['linear', fnTranslate('Linear (Universal)')], ['manual', fnTranslate('Manuelle Stützpunkte')], ['sensor', fnTranslate('Sensorbasierte Stützpunkte')]
	].map(([sOptionValue, sOptionLabel]) => `<option value="${sOptionValue}" ${sOptionValue === sModelValue ? 'selected' : ''}>${escapeHtml(sOptionLabel)}</option>`).join('')}</select>`);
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
	const sGeneralSection = fnSection('general', fnTranslate('Allgemein'), [
		fnText('title', fnTranslate('Titel')),
		fnSelect('language', fnTranslate('Sprache'), [
			['auto', fnTranslate('Automatisch')], ['de', 'Deutsch'], ['en', 'English'], ['fr', 'Français'], ['es', 'Español'], ['it', 'Italiano']
		]),
		fnSelect('theme', fnTranslate('Theme'), [['auto', fnTranslate('Automatisch')], ['light', fnTranslate('Hell')], ['dark', fnTranslate('Dunkel')]]),
		fnSelect('unit', fnTranslate('Einheit'), [['auto', fnTranslate('Automatisch')], ['C', '°C'], ['F', '°F']]),
		fnNumber('height', fnTranslate('Diagrammhöhe (px)'), 180, 800, 10),
		fnCheckbox('show_title', fnTranslate('Titel anzeigen')),
		fnNumber('title_font_size', fnTranslate('Schriftgröße Titel (px)'), 12, 30, 1),
		fnSelect('title_font_weight', fnTranslate('Schriftgewicht Titel'), [['400', fnTranslate('Normal')], ['500', fnTranslate('Mittel')], ['700', fnTranslate('Fett')]]),
		fnCheckbox('show_flow_values', fnTranslate('Soll- und Ist-Vorlauf anzeigen')),
		fnCheckbox('show_summary', fnTranslate('Außen und Abweichung anzeigen')),
		fnCheckbox('show_parameters', fnTranslate('Heizparameter anzeigen'))
	].join(''));
	const sEntitiesSection = fnSection('entities', fnTranslate('Entitäten und Berechnung'), [
		fnEntity('outdoor_temperature', fnTranslate('Außentemperatur')),
		fnEntity('flow_temperature', fnTranslate('Vorlauf Ist')),
		sModelPicker,
		oConfig.curve.mode === 'calculated' ? [
			`<small class="full">${escapeHtml(fnTranslate('Entität hat Vorrang. Ein eingetragener Festwert wird bei fehlender oder ungültiger Entität als Ersatz verwendet. Ohne Ersatzwert wird keine falsche Kennlinie angezeigt.'))}</small>`,
			fnParameter('slope', fnTranslate('Neigung'), 0, 10, .01),
			fnParameter('level', fnTranslate('Niveau'), -100, 100, .1),
			fnParameter('room_target', fnTranslate('Raum-Soll'), -50, 100, .1)
		].join('') : sPointsMarkup
	].join(''));
	const sAxesSection = fnSection('axes', fnTranslate('Achsen'), [
		fnNumber('axes.outdoor_min', fnTranslate('Außen Minimum (°C)'), -150, 149, 1),
		fnNumber('axes.outdoor_max', fnTranslate('Außen Maximum (°C)'), -149, 150, 1),
		fnCheckbox('axes.reverse', fnTranslate('Kalt rechts')),
		fnNumber('axes.x_step', fnTranslate('X-Rasterabstand'), .1, 100, .5),
		fnNumber('axes.y_step', fnTranslate('Y-Rasterabstand'), .1, 100, .5),
		fnCheckbox('axes.flow_auto', fnTranslate('Automatische Y-Skalierung')),
		fnNumber('axes.flow_min', fnTranslate('Vorlauf Minimum (°C)'), -100, 299, 1),
		fnNumber('axes.flow_max', fnTranslate('Vorlauf Maximum (°C)'), -99, 300, 1),
		fnCheckbox('axes.show_titles', fnTranslate('Achsentitel anzeigen')),
		fnColor('axes.text_color', fnTranslate('Achsenfarbe'), 'axis')
	].join(''));
	const sCurveSection = fnSection('curve', fnTranslate('Aktive Kennlinie'), [
		fnLineFields('curve', 'curve'),
		fnNumber('curve.point_size', fnTranslate('Punktgröße'), 1, 16, .5),
		fnCheckbox('show_curve_points', fnTranslate('Stützpunkte anzeigen')),
		fnCheckbox('show_curve_values', fnTranslate('Temperaturbeschriftungen anzeigen'))
	].join(''));
	const sFamilySection = fnSection('family', fnTranslate('Kennlinienfeld'), [
		(oConfig.curve.mode === 'calculated' ? '' : `<small class="full">${escapeHtml(fnTranslate('Kennlinienfeld nur für berechnete Modelle.'))}</small>`),
		fnCheckbox('background_curves.enabled', fnTranslate('Anzeigen')),
		fnNumber('background_curves.above', fnTranslate('Kurven oberhalb'), 0, 5),
		fnNumber('background_curves.below', fnTranslate('Kurven unterhalb'), 0, 5),
		fnNumber('background_curves.step', fnTranslate('Schrittweite der Neigung'), .01, 2, .05),
		fnLineFields('background_curves', 'family'),
		fnNumber('background_curves.opacity', fnTranslate('Deckkraft (%)'), 0, 100, 1, 100),
		fnCheckbox('background_curves.show_labels', fnTranslate('Neigung am Diagrammrand beschriften')),
		fnNumber('background_curves.label_opacity', fnTranslate('Beschriftungsdeckkraft (%)'), 0, 100, 1, 100)
	].join(''));
	const sGridSection = fnSection('grid', fnTranslate('Gitter'), [
		fnCheckbox('grid.enabled', fnTranslate('Anzeigen')),
		fnCheckbox('grid.horizontal', fnTranslate('Horizontal')),
		fnCheckbox('grid.vertical', fnTranslate('Vertikal')),
		fnLineFields('grid', 'grid'),
		fnNumber('grid.opacity', fnTranslate('Deckkraft (%)'), 0, 100, 1, 100)
	].join(''));
	const sTargetSection = fnPointSection('target', fnTranslate('Sollpunkt'));
	const sActualSection = fnPointSection('actual', fnTranslate('Istpunkt'));
	const sLimitsSection = fnSection('limits', fnTranslate('Vorlaufgrenzen'), [
		fnCheckbox('limits.enabled', fnTranslate('Anzeigen')),
		fnText('limits.min', fnTranslate('Minimum'), { ref: true }),
		fnText('limits.max', fnTranslate('Maximum'), { ref: true }),
		fnLineFields('limits', 'limit')
	].join(''));
	const sAppearanceSection = fnSection('appearance', fnTranslate('Hintergrund und Rahmen'), [
		fnColor('background_color', fnTranslate('Hintergrundfarbe'), 'background'),
		fnNumber('background_opacity', fnTranslate('Hintergrunddeckkraft (%)'), 0, 100),
		fnColor('border_color', fnTranslate('Rahmenfarbe'), 'border'),
		fnNumber('border_opacity', fnTranslate('Rahmendeckkraft (%)'), 0, 100),
		fnNumber('border_width', fnTranslate('Rahmenstärke'), 0, 8, .5),
		fnNumber('border_radius', fnTranslate('Eckenradius'), 0, 50),
		fnCheckbox('show_shadow', fnTranslate('Schatten anzeigen')),
		fnColor('shadow_color', fnTranslate('Schattenfarbe'), 'shadow'),
		fnOptionalNumber('shadow_opacity', fnTranslate('Schattendeckkraft (%)'), 0, 100, 1, fnTranslate('Leer = automatisch')),
		fnNumber('shadow_blur', fnTranslate('Schattenunschärfe (px)'), 0, 40, 1),
		fnNumber('shadow_spread', fnTranslate('Schattenausdehnung (px)'), -10, 20, 1),
		fnNumber('shadow_x', fnTranslate('Schatten X (px)'), -20, 20, 1),
		fnNumber('shadow_y', fnTranslate('Schatten Y (px)'), -20, 20, 1),
		`<button type="button" data-all-colors>${escapeHtml(fnTranslate('Standardfarben'))}</button><button type="button" data-reset-style>${escapeHtml(fnTranslate('Standard-Kartenstil'))}</button>`
	].join(''));
	const sLiveSection = fnSection('live', fnTranslate('Live-Verhalten'), [
		fnCheckbox('animation', fnTranslate('Punktanimation')),
		fnNumber('animation_ms', fnTranslate('Animationsdauer (ms)'), 0, 2000, 50),
		fnNumber('refresh_interval', fnTranslate('Zusätzliche Aktualisierung (s, 0 = aus)'), 0, 3600, 1)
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
