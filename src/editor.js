/*
 * editor.js
 * Home Assistant visual configuration editor lifecycle.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

class HeatingCurveMonitorEditor extends HTMLElement
{
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorEditor.constructor
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Initialize editor state and the shadow DOM.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	constructor()
	{
		super();
		this.attachShadow({ mode: 'open' });
		this._oRawConfig = { type: `custom:${TYPE}` };
		this._oHass = null;
		this._oOpenSections = new Set(['general', 'entities']);
		this._bRendered = false;
		this._sLanguage = '';
		this._sEntitySignature = '';
		this._sThemeSignature = '';
		this._bInternal = false;
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorEditor.connectedCallback
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Render the visual editor after attachment.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	connectedCallback()
	{
		this._render();
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorEditor.setConfig
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Apply incoming configuration unless the rendered data is already identical.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	setConfig(oInput)
	{
		//+++++++++++++++++++++++
		// Local variables
		//+++++++++++++++++++++++
		const oNextConfig = normalizeParameterInputs(cloneValue(oInput || {}));
		if (JSON.stringify(oNextConfig) === JSON.stringify(this._oRawConfig) && this._bRendered)
		{
			return;
		}
		this._oRawConfig = oNextConfig;
		this._render();
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorEditor.hass
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Refresh entity choices and locale when needed; update native entity pickers.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	set hass(oHass)
	{
		this._oHass = oHass;
		const oConfig = config(this._oRawConfig);
		const sLanguage = getLanguage(oHass, oConfig);
		const sEntitySignature = Object.keys(oHass?.states || {}).filter(sEntityId => /^(sensor|number|input_number|climate)\./.test(sEntityId)).join('|');
		const sThemeSignature = String(oHass?.themes?.darkMode);
		if (sLanguage !== this._sLanguage || sEntitySignature !== this._sEntitySignature || sThemeSignature !== this._sThemeSignature)
		{
			this._sEntitySignature = sEntitySignature;
			this._sThemeSignature = sThemeSignature;
			if (this.isConnected && !this.shadowRoot.activeElement)
			{
				this._render();
			}
		}
		for (const oElement of this.shadowRoot.querySelectorAll('ha-entity-picker'))
		{
			oElement.hass = oHass;
		}
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorEditor._change
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Update or remove a nested YAML field without mutating the original config.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_change(sPath, vValue, bRemove = false)
	{
		//+++++++++++++++++++++++
		// Local variables
		//+++++++++++++++++++++++
		const oNextConfig = normalizeParameterInputs(cloneValue(this._oRawConfig));
		const aKeys = sPath.split('.');
		let oTarget = oNextConfig;
		for (const sKey of aKeys.slice(0, -1))
		{
			if (!isObject(oTarget[sKey]))
			{
				oTarget[sKey] = {};
			}
			oTarget = oTarget[sKey];
		}
		if (bRemove)
		{
			delete oTarget[aKeys.at(-1)];
		}
		else
		{
			oTarget[aKeys.at(-1)] = vValue;
		}
		this._emit(oNextConfig);
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorEditor._emit
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Store the edited configuration and emit the native HA config-changed event.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_emit(oNextConfig)
	{
		oNextConfig.type = `custom:${TYPE}`;
		this._oRawConfig = oNextConfig;
		this._render();
		this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: cloneValue(oNextConfig) }, bubbles: true, composed: true }));
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorEditor._setPoints
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Apply the edited point list while retaining the current curve mode.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_setPoints(aPoints)
	{
		//+++++++++++++++++++++++
		// Local variables
		//+++++++++++++++++++++++
		const oNextConfig = cloneValue(this._oRawConfig);
		if (!isObject(oNextConfig.curve))
		{
			oNextConfig.curve = {};
		}
		oNextConfig.curve = { ...oNextConfig.curve, mode: config(oNextConfig).curve.mode, points: aPoints };
		this._emit(oNextConfig);
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorEditor._render
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Delegate rendering and event binding to the editor view module.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_render()
	{
		renderEditor(this);
	}
}
