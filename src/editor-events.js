/*
 * editor-events.js
 * Editor event bindings and configuration-only changes.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     bindEditorEvents
// Date:         2026-12-22
// Return Value: void
// Comments:     Bind controls to config-changed events; never issue heating-system commands.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function bindEditorEvents(oEditor, oRoot, oConfig, fnReadPath, aPoints)
{
	for (const oDetails of oRoot.querySelectorAll('details'))
	{
		oDetails.addEventListener('toggle', () =>
		{
			if (oDetails.open)
			{
				oEditor._oOpenSections.add(oDetails.dataset.section);
			}
			else
			{
				oEditor._oOpenSections.delete(oDetails.dataset.section);
			}
		});
	}
	for (const oElement of oRoot.querySelectorAll('[data-path]'))
	{
		oElement.addEventListener('change', () =>
		{
			let vValue = oElement.type === 'checkbox' ? oElement.checked : oElement.value;
			if (oElement.type === 'number')
			{
				const dNumber = parseFiniteNumber(vValue);
				if (dNumber === null)
				{
					if (oElement.dataset.optional)
					{
						oEditor._change(oElement.dataset.path, '');
						return;
					}
					oEditor._render();
					return;
				}
				vValue = clampNumber(dNumber, +oElement.min, +oElement.max) / +(oElement.dataset.mult || 1);
			}
			else if (oElement.dataset.ref)
			{
				vValue = oElement.dataset.path.endsWith('_entity') ? vValue.trim() : parseFiniteNumber(vValue) ?? vValue.trim();
			}
			oEditor._change(oElement.dataset.path, vValue);
		});
	}
	for (const oElement of oRoot.querySelectorAll('[data-reset]'))
	{
		oElement.addEventListener('click', () => oEditor._change(oElement.dataset.reset, '', true));
	}
	oRoot.querySelector('[data-all-colors]').addEventListener('click', () =>
	{
		const oNextConfig = cloneValue(oEditor._oRawConfig);
		for (const sKey of ['background_color', 'border_color', 'shadow_color'])
		{
			delete oNextConfig[sKey];
		}
		for (const sKey of [
			'curve', 'target', 'actual', 'grid', 'limits', 'background_curves'
		])
		{
			if (isObject(oNextConfig[sKey]))
			{
				delete oNextConfig[sKey].color;
			}
		}
		if (isObject(oNextConfig.axes))
		{
			delete oNextConfig.axes.text_color;
		}
		oEditor._emit(oNextConfig);
	});
	oRoot.querySelector('[data-reset-style]').addEventListener('click', () =>
	{
		const oNextConfig = cloneValue(oEditor._oRawConfig);
		for (const sKey of [
			'background_color', 'background_opacity', 'border_color', 'border_opacity', 'border_width', 'border_radius', 'show_shadow', 'shadow_color', 'shadow_opacity', 'shadow_blur', 'shadow_spread', 'shadow_x', 'shadow_y', 'title_font_size', 'title_font_weight'
		])
		{
			delete oNextConfig[sKey];
		}
		oEditor._emit(oNextConfig);
	});
	for (const oElement of oRoot.querySelectorAll('[data-entity]'))
	{
		oElement.hass = oEditor._oHass;
		oElement.value = String(fnReadPath(oElement.dataset.entity) || '');
		oElement.includeDomains = ['sensor', 'number', 'input_number'];
		oElement.allowCustomEntity = true;
		oElement.addEventListener('value-changed', oEvent =>
		{
			oEvent.stopPropagation();
			const sEntityId = oEvent.detail?.value || '';
			if (sEntityId !== fnReadPath(oElement.dataset.entity))
			{
				oEditor._change(oElement.dataset.entity, sEntityId);
			}
		});
	}
	oRoot.querySelector('[data-model]').addEventListener('change', oEvent =>
	{
		const oNextConfig = cloneValue(oEditor._oRawConfig);
		const sModelValue = oEvent.target.value;
		oNextConfig.curve = { ...oConfig.curve, mode: sModelValue === 'manual' || sModelValue === 'sensor' ? sModelValue : 'calculated' };
		if (oNextConfig.curve.mode === 'calculated')
		{
			oNextConfig.curve.model = sModelValue;
		}
		oEditor._emit(oNextConfig);
	});
	for (const oElement of oRoot.querySelectorAll('[data-point-x],[data-point-y]'))
	{
		oElement.addEventListener('change', () =>
		{
			const iIndex = Number(oElement.dataset.pointX ?? oElement.dataset.pointY);
			const oPoint = aPoints[iIndex];
			const dNumber = parseFiniteNumber(oElement.value);
			if (oElement.dataset.pointX !== undefined)
			{
				if (dNumber === null || aPoints.some((oOtherPoint, iOtherIndex) => iOtherIndex !== iIndex && parseFiniteNumber(oOtherPoint.outdoor) === dNumber))
				{
					oEditor._render();
					return;
				}
				oPoint.outdoor = dNumber;
			}
			else
			{
				oPoint.flow = dNumber ?? oElement.value.trim();
			}
			oEditor._setPoints(aPoints);
		});
	}
	for (const oElement of oRoot.querySelectorAll('[data-remove]'))
	{
		oElement.addEventListener('click', () =>
		{
			aPoints.splice(Number(oElement.dataset.remove), 1);
			oEditor._setPoints(aPoints);
		});
	}
	oRoot.querySelector('[data-add]')?.addEventListener('click', () =>
	{
		let dOutdoor = 20;
		while (aPoints.some(oPoint => parseFiniteNumber(oPoint.outdoor) === dOutdoor))
		{
			dOutdoor -= 10;
		}
		aPoints.push({ outdoor: dOutdoor, flow: oConfig.curve.mode === 'sensor' ? '' : 30 });
		oEditor._setPoints(aPoints);
	});
	oEditor._bRendered = true;
}
