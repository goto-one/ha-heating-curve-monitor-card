/*
 * card.js
 * Home Assistant custom card lifecycle and state coordination.
 * Built into ha-heating-curve-monitor-card.js; see docs/ARCHITECTURE.md.
 */

class HeatingCurveMonitorCard extends HTMLElement
{
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard.constructor
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Initialize the shadow DOM, cached chart state, and lifecycle handles.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	constructor()
	{
		super();
		this.attachShadow({ mode: 'open' });
		this._oConfig = config();
		this._iWidth = 420;
		this._sChartSignature = '';
		this._iRefreshTimer = null;
		this._oHass = null;
		this._oLayout = null;
		this._iRenderFrame = 0;
		this.shadowRoot.innerHTML = '<style>' + CARD_CSS + '</style>' + CARD_HTML;
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard.getConfigElement
	// Date:         2026-12-22
	// Return Value: HTMLElement
	// Comments:     Provide the visual editor to Home Assistant.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	static getConfigElement()
	{
		return document.createElement(EDITOR);
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard.getStubConfig
	// Date:         2026-12-22
	// Return Value: object
	// Comments:     Provide a valid initial configuration for the card picker.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	static getStubConfig()
	{
		return { type: `custom:${TYPE}`, curve: {
				mode: 'calculated', model: 'viessmann', slope: .7, level: 4, room_target: 20
			} };
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard.getCardSize
	// Date:         2026-12-22
	// Return Value: number
	// Comments:     Estimate the Lovelace card height from the configured content.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	getCardSize()
	{
		return Math.ceil((this._oConfig.height + 55 + ((this._oConfig.show_flow_values || this._oConfig.show_summary) ? 46 : 0) + (this._oConfig.show_parameters ? 46 : 0)) / 50);
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard.getGridOptions
	// Date:         2026-12-22
	// Return Value: object
	// Comments:     Expose supported Home Assistant Sections grid dimensions.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	getGridOptions()
	{
		return { columns: 12, min_columns: 6, min_rows: 3 };
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard.setConfig
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Validate and apply a configuration, invalidate geometry, and schedule rendering.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	setConfig(oInput)
	{
		if (!isObject(oInput))
		{
			throw new Error('Invalid card configuration');
		}
		this._oConfig = config(oInput);
		this._sChartSignature = '';
		this._setupTimer();
		this._schedule();
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard.hass
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Receive current Home Assistant state without writing to entities.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	set hass(oHass)
	{
		this._oHass = oHass;
		this._schedule();
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard.connectedCallback
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Observe card width, start local refresh, and schedule an initial render.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	connectedCallback()
	{
		this._oResizeObserver = new ResizeObserver(aEntries =>
		{
			const iWidth = Math.round(aEntries[0].contentRect.width);
			if (iWidth > 0 && iWidth !== this._iWidth)
			{
				this._iWidth = iWidth;
				this._sChartSignature = '';
				this._schedule();
			}
		});
		this._oResizeObserver.observe(this.shadowRoot.querySelector('.chart'));
		this._setupTimer();
		this._schedule();
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard.disconnectedCallback
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Dispose of observers, animation frames and refresh timers.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	disconnectedCallback()
	{
		this._oResizeObserver?.disconnect();
		for (const oMarker of this.shadowRoot.querySelectorAll('.marker'))
		{
			cancelAnimationFrame(oMarker._iFrame || 0);
		}
		this._sChartSignature = '';
		clearInterval(this._iRefreshTimer);
		this._iRefreshTimer = null;
		cancelAnimationFrame(this._iRenderFrame);
		this._iRenderFrame = 0;
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard._setupTimer
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Restart the optional local refresh timer when connected.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_setupTimer()
	{
		clearInterval(this._iRefreshTimer);
		this._iRefreshTimer = null;
		if (this.isConnected && this._oConfig.refresh_interval > 0)
		{
			this._iRefreshTimer = setInterval(() => this._schedule(), Math.max(1, this._oConfig.refresh_interval) * 1000);
		}
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard._schedule
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Coalesce state updates into one animation-frame render.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_schedule()
	{
		if (!this.isConnected || this._iRenderFrame)
		{
			return;
		}
		this._iRenderFrame = requestAnimationFrame(() =>
		{
			this._iRenderFrame = 0;
			this._render();
		});
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard._render
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Resolve inputs and styles, rebuild geometry only when needed, then update live points.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_render()
	{
		//+++++++++++++++++++++++
		// Local variables
		//+++++++++++++++++++++++
		const oConfig = this._oConfig;
		const oHass = this._oHass;
		const sLanguage = getLanguage(oHass, oConfig);
		const sUnit = getDisplayUnit(oHass, oConfig);
		const sTheme = themeFor(this, oConfig, oHass);
		const oPalette = THEME_PALETTES[sTheme];
		const oColors = {
			curve: validColor(oConfig.curve.color, oPalette.curve),
			target: validColor(oConfig.target.color, oPalette.target),
			actual: validColor(oConfig.actual.color, oPalette.actual),
			family: validColor(oConfig.background_curves.color, oPalette.family),
			grid: validColor(oConfig.grid.color, oPalette.grid),
			axis: validColor(oConfig.axes.text_color, oPalette.axis),
			limit: validColor(oConfig.limits.color, oPalette.limit)
		};
		const oCard = this.shadowRoot.querySelector('ha-card');
		const sBackgroundColor = validColor(oConfig.background_color, '');
		const sBorderColor = validColor(oConfig.border_color, oPalette.border);
		const sThemeBackground = 'var(--ha-card-background,var(--card-background-color,' + oPalette.background + '))';
		const sResolvedBackground = sBackgroundColor || sThemeBackground;
		const sBackground = oConfig.background_opacity === 0
			? 'transparent'
			: oConfig.background_opacity === 100
				? sResolvedBackground
				: `color-mix(in srgb, ${sResolvedBackground} ${oConfig.background_opacity}%, transparent)`;
		oCard.style.setProperty('background', sBackground, 'important');
		const sShadowColor = validColor(oConfig.shadow_color, oPalette.shadow);
		const dShadowOpacity = oConfig.shadow_opacity === '' ? oPalette.shadowOpacity : oConfig.shadow_opacity;
		const sFrameColor = alphaColor(sBorderColor, oConfig.border_opacity);
		const sFrame = oConfig.border_width ? `${oConfig.border_width}px solid ${sFrameColor}` : 'none';
		const sShadowStyle = oConfig.show_shadow ? `${oConfig.shadow_x}px ${oConfig.shadow_y}px ${oConfig.shadow_blur}px ${oConfig.shadow_spread}px ${alphaColor(sShadowColor, dShadowOpacity)}` : 'none';
		oCard.style.setProperty('--ha-card-border-color', sFrameColor);
		oCard.style.setProperty('--ha-card-border-width', `${oConfig.border_width}px`);
		oCard.style.setProperty('--ha-card-border-radius', `${oConfig.border_radius}px`);
		oCard.style.setProperty('--ha-card-box-shadow', sShadowStyle);
		oCard.style.setProperty('border', sFrame, 'important');
		oCard.style.setProperty('border-radius', `${oConfig.border_radius}px`, 'important');
		oCard.style.setProperty('box-shadow', sShadowStyle, 'important');
		oCard.style.setProperty('--hc-title-size', `${oConfig.title_font_size}px`);
		oCard.style.setProperty('--hc-title-weight', String(oConfig.title_font_weight));
		const oTitle = this.shadowRoot.querySelector('.title');
		oTitle.hidden = !oConfig.show_title;
		const sTitle = oConfig.title || translate(sLanguage, 'Heizkennlinie');
		if (oTitle.textContent !== sTitle)
		{
			oTitle.textContent = sTitle;
		}
		const oModel = buildModel(oConfig, oHass);
		const dOutdoor = resolve(oHass, oConfig.outdoor_temperature);
		const dActualFlow = resolve(oHass, oConfig.flow_temperature);
		const dTargetFlow = oModel && dOutdoor !== null ? oModel.fn(dOutdoor) : null;
		const aLimits = [resolve(oHass, oConfig.limits.min), resolve(oHass, oConfig.limits.max)];
		const sStaticSignature = JSON.stringify([
			this._iWidth, oConfig, sLanguage, sUnit, sTheme, oColors, oModel?.slope, oModel?.level, oModel?.room, oModel?.points, aLimits
		]);
		if (sStaticSignature !== this._sChartSignature)
		{
			this._sChartSignature = sStaticSignature;
			this._static(oModel, oConfig, sLanguage, sUnit, oColors, aLimits);
		}
		this._live(oModel, oConfig, sLanguage, sUnit, oColors, dOutdoor, dActualFlow, dTargetFlow);
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard._static
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Delegate static SVG rendering to the chart module.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_static(oModel, oConfig, sLanguage, sUnit, oColors, aLimits)
	{
		renderStaticChart(this, oModel, oConfig, sLanguage, sUnit, oColors, aLimits);
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     HeatingCurveMonitorCard._live
	// Date:         2026-12-22
	// Return Value: void
	// Comments:     Delegate live projection and readouts to the marker module.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_live(oModel, oConfig, sLanguage, sUnit, oColors, dOutdoor, dActualFlow, dTargetFlow)
	{
		updateLiveChart(this, oModel, oConfig, sLanguage, sUnit, oColors, dOutdoor, dActualFlow, dTargetFlow);
	}
}
