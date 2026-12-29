from pathlib import Path
import os
import json
import re
import shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
artifacts=Path(os.environ.get("SCREENSHOT_DIR", str(root/"tests"/"artifacts")))
artifacts.mkdir(parents=True, exist_ok=True)
checks=0
expected_version = 'v' + re.search(r"^const VERSION = '([0-9.]+)';$", (root/'src'/'constants.js').read_text(encoding='utf-8'), re.MULTILINE).group(1)
def check(condition,label):
    global checks
    assert condition,label
    checks+=1
    print('PASS',label)
with sync_playwright() as p:
    executable=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium') or shutil.which('chromium-browser')
    options={'headless':True,'args':['--no-sandbox']}
    if executable: options['executable_path']=executable
    browser=p.chromium.launch(**options)
    page=browser.new_page(viewport={'width':1150,'height':1000},device_scale_factor=1)
    errors=[]
    network_requests=[]
    page.on('request', lambda request: network_requests.append(request.url) if request.url.startswith(('http://', 'https://')) else None)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_content((root/'tests'/'demo.html').read_text().replace('<script src="../ha-heating-curve-monitor-card.js"></script>', '<script>'+ (root/'ha-heating-curve-monitor-card.js').read_text() +'</script>'))
    page.wait_for_timeout(500)
    check(page.evaluate("!!customElements.get('ha-heating-curve-monitor-card') && !!customElements.get('ha-heating-curve-monitor-card-editor') && !customElements.get('ha-heating-curve-card') && !customElements.get('ha-heating-curve-card-editor') && window.customCards.length===1 && window.customCards[0].type==='ha-heating-curve-monitor-card' && window.customCards[0].name==='HA Heating Curve Monitor Card'"),'New card and editor registered, no legacy aliases')
    # The editor displays the actual loaded version, independently of locale and title settings.
    def editor_header_fits():
        return page.evaluate("""() => {
            const header = testEditor.shadowRoot.querySelector('.editor-title');
            const title = header.querySelector('h3').getBoundingClientRect();
            const version = header.querySelector('.version').getBoundingClientRect();
            const bounds = header.getBoundingClientRect();
            return title.right <= version.left && version.right <= bounds.right + 1
                && Math.abs((title.top + title.bottom) - (version.top + version.bottom)) < 2
                && version.width > 0 && version.height > 0;
        }""")
    check(page.evaluate("""version => {
        const root = testEditor.shadowRoot;
        const header = root.querySelector('.editor-title');
        return header.querySelector('h3').textContent === 'Heating Curve Monitor Card'
            && header.querySelector('.version').textContent === version
            && root.querySelector('.editor-title + #entity-list') !== null;
    }""", expected_version), 'Editor name and loaded version displayed at top')
    check(page.evaluate("""version => {
        const config = structuredClone(testEditor._oRawConfig);
        try {
            return ['de', 'en', 'fr', 'es', 'it'].every(language => {
                testEditor.setConfig({...config, language});
                const root = testEditor.shadowRoot;
                return root.querySelector('.editor-title .version').textContent === version
                    && !root.querySelector('p.hint');
            });
        } finally {
            testEditor.setConfig(config);
        }
    }""", expected_version), 'Editor header and removed introductory hint in all five languages')
    check(editor_header_fits(), 'Editor header fits desktop layout')
    check(page.evaluate("""() => {
        const version = testEditor.shadowRoot.querySelector('.version');
        return getComputedStyle(version).color === getComputedStyle(document.body).getPropertyValue('--secondary-text-color').trim()
            || getComputedStyle(version).color === 'rgb(169, 188, 188)';
    }"""), 'Editor version uses secondary dark theme text color')
    page.locator('ha-heating-curve-monitor-card-editor').locator('.editor-title').screenshot(path=str(artifacts/'editor_header_dark.png'))
    def data():
        return page.evaluate('''() => {const r=testCard.shadowRoot,s=r.querySelector('svg'),m=id=>s.querySelector('#'+id+'-marker'),a=m('actual'),t=m('target');return {svg:s.innerHTML,curve:s.querySelector('path[stroke="#ff5438"],path[stroke="#d93616"]')?.getAttribute('d'),a:a?.style.transform,t:t?.style.transform,actual:a?.getAttribute('visibility'),target:t?.getAttribute('visibility'),actualColor:a?.querySelector('circle')?.getAttribute('fill'),targetColor:t?.querySelector('circle')?.getAttribute('fill'),note:r.querySelector('.note').textContent,summary:r.querySelector('.summary').textContent,grid:s.querySelectorAll('line[opacity="0.08"]').length,labels:[...s.querySelectorAll('text')].map(e=>e.textContent),actualH:s.querySelector('#actual-guides [data-h]')?.getAttribute('visibility'),targetH:s.querySelector('#target-guides [data-h]')?.getAttribute('visibility'),bg:r.querySelector('ha-card').style.background,border:r.querySelector('ha-card').style.border};}''')
    a=data()
    check(a['actual']=='visible' and a['target']=='visible','Both independent points visible')
    check(a['actualH']=='hidden' and a['targetH']=='visible','Default guide lines')
    check(a['grid']>0,'Subtle grid')
    check(all(x in a['labels'] for x in ['0,1','0,3','0,5','0,7','0,9','1,1','1,3']),'Seven labeled curves')
    check(page.evaluate('''() => {
        const style = getComputedStyle(testCard.shadowRoot.querySelector('ha-card'));
        return ['transparent', 'rgba(0, 0, 0, 0)'].includes(style.backgroundColor)
            && style.backgroundImage === 'none';
    }'''), 'Transparent card default')
    check(a['actualColor']=='#4da3ff','Dark palette')
    check('Vorlauf Soll' in a['summary'] and 'Vorlauf Ist' in a['summary'],'Default flow values visible')
    page.evaluate("""() => {const y=40+(33-40)*3/10;testCard.hass={...testHass,states:{...testHass.states,'sensor.demo_flow':{state:String(y),attributes:{unit_of_measurement:'°C'}}}};}""");page.wait_for_timeout(450);check(page.evaluate("testCard.shadowRoot.querySelector('#target-marker circle').getAttribute('stroke')")=='#f4d35e' and page.evaluate("testCard.shadowRoot.querySelector('#target-marker circle').getAttribute('fill')")=='none','Both colors visible at matching Soll and Ist')
    page.evaluate("testCard.hass=testHass");page.wait_for_timeout(450);check(data()['targetColor']=='#f4d35e','Target restores solid fill when points separate')
    page.evaluate("""() => {testCard.hass={...testHass,states:{...testHass.states,'sensor.demo_flow':{state:'39.9',attributes:{unit_of_measurement:'°C'}}}};}""")
    page.wait_for_timeout(450)
    check(page.evaluate("""() => {const svg=testCard.shadowRoot.querySelector('svg'),m=svg.querySelector('#actual-marker'),p=testCard._oLayout;const xy=new DOMMatrix(getComputedStyle(m).transform);return xy.e<p.px(0)&&Math.abs(xy.e-p.px(1/7))<.01&&Math.abs(xy.f-p.py(39.9))<.01&&xy.f>p.py(40);}"""),'39.9 marker left and below exact 40 degree anchor')
    page.evaluate("testCard.hass=testHass");page.wait_for_timeout(450)
    a=data()

    page.evaluate("document.querySelector('#flow').value=45;document.querySelector('#flow').dispatchEvent(new Event('input'))")
    page.wait_for_timeout(450);b=data();check(a['a']!=b['a'] and a['t']==b['t'] and a['curve']==b['curve'],'Actual update does not move target or curve')
    page.evaluate("document.querySelector('#out').value=-5;document.querySelector('#out').dispatchEvent(new Event('input'))")
    page.wait_for_timeout(450);c=data();check(b['a']==c['a'] and b['t']!=c['t'],'Outdoor update does not move actual point')
    page.evaluate("document.querySelector('#flow').value=90;document.querySelector('#flow').dispatchEvent(new Event('input'))")
    page.wait_for_timeout(100);d=data();check(d['actual']=='hidden' and 'nicht eindeutig' in d['note'],'No invented point outside curve')
    page.evaluate("document.querySelector('#flow').value=31;document.querySelector('#flow').dispatchEvent(new Event('input'));document.querySelector('#out').value=3;document.querySelector('#out').dispatchEvent(new Event('input'))")
    page.wait_for_timeout(450)
    page.screenshot(path=str(artifacts/'heating_curve_monitor_140_dark.png'))
    page.click('#theme');page.wait_for_timeout(250);e=data();check(e['actualColor']=='#1268c4' and e['targetColor']=='#906000','Light palette switches dynamically')
    page.screenshot(path=str(artifacts/'heating_curve_monitor_140_light.png'))
    check(page.evaluate("getComputedStyle(testEditor.shadowRoot.querySelector('.version')).color === 'rgb(91, 91, 91)'"), 'Editor version follows light theme text color')
    page.locator('ha-heating-curve-monitor-card-editor').locator('.editor-title').screenshot(path=str(artifacts/'editor_header_light.png'))
    page.evaluate("""() => {const c={...testCard._oConfig,curve:{...testCard._oConfig.curve,slope_entity:'',slope:1.3},background_curves:{...testCard._oConfig.background_curves,above:5,below:5,step:.2}};testCard.setConfig(c);}""");page.wait_for_timeout(150)
    check(page.evaluate("testCard.shadowRoot.querySelectorAll('path[stroke-width=\"1\"][opacity=\"0.48\"]').length")==10,'Ten gray curves rendered')
    # Reproduce the fixed 0..80 C scale, slope 0.7 and five curves above/four below.
    page.evaluate("""() => {testCard.setConfig({...testCard._oConfig,theme:'dark',height:240,curve:{...testCard._oConfig.curve,slope_entity:'',slope:.7},axes:{...testCard._oConfig.axes,flow_auto:false,flow_min:0,flow_max:80},background_curves:{...testCard._oConfig.background_curves,above:5,below:4,step:.2}});}""");page.wait_for_timeout(200)
    def edge_labels():
        return page.evaluate("""() => [...testCard.shadowRoot.querySelectorAll('g[data-curve-slope]')].map(g=>({s:Number(g.dataset.curveSlope),edge:g.dataset.edge,x:Number(g.dataset.exitX),y:Number(g.dataset.exitY),color:g.querySelector('text').getAttribute('fill'),box:(()=>{const b=g.querySelector('text').getBBox();return {x:b.x,y:b.y,width:b.width,height:b.height};})()}))""")
    edges=edge_labels();check(len(edges)==9,'All nine visible curves have slope labels with fixed 80 C scale')
    top=[x for x in edges if x['edge']=='top'];check([x['s'] for x in top]==[1.7,1.5,1.3] and all(x['y']==80 and -30<x['x']<20 for x in top),'Three high curves labeled at true upper intersections')
    check(any(x['s']==.7 and x['edge']=='right' and x['color']=='#ff5438' for x in edges),'Active curve label remains red at cold side')
    check(all(x['color']=='#a0a5a5' for x in edges if x['s']!=.7),'All other labels use family color')
    check(all(a['box']['x']+a['box']['width']<=b['box']['x']+.5 for a,b in zip(top,top[1:])),'Upper edge labels do not overlap')
    page.evaluate("""() => {testCard.setConfig({...testCard._oConfig,show_summary:true,show_parameters:false});document.getElementById('layout').style.display='block';document.getElementById('editor').style.display='none';document.querySelector('.controls').style.display='none';document.body.classList.remove('light');}""");page.wait_for_timeout(300)
    page.locator('#card').screenshot(path=str(artifacts/'heating_curve_monitor_140_fixed80.png'))
    page.evaluate("""() => {testCard.setConfig({...testCard._oConfig,axes:{...testCard._oConfig.axes,reverse:false}});}""");page.wait_for_timeout(200)
    edges=edge_labels();check(any(x['s']==.7 and x['edge']=='left' for x in edges) and sum(x['edge']=='top' for x in edges)==3,'Reversed axis uses cold left edge and upper intersections')
    page.evaluate("""() => {testCard.setConfig({...testCard._oConfig,curve:{...testCard._oConfig.curve,model:'linear',slope:1,level:-20,level_entity:''},axes:{...testCard._oConfig.axes,reverse:true,flow_min:30,flow_max:80},background_curves:{...testCard._oConfig.background_curves,above:0,below:5,step:.1}});}""");page.wait_for_timeout(200)
    # A separate unusual linear case: with an outdoor domain warmer than room target,
    # the cold-side endpoint is below the visible range for steep negative offsets only if the curve decreases coldwards.
    # For normal positive slopes the lower clipping is on the warm side, so the label remains at the cold end.
    check(len(edge_labels())>0 and all(x['edge']=='right' or x['edge']=='top' for x in edge_labels()),'Warm-side lower clipping does not move cold-facing label')
    page.evaluate("""() => {testCard.setConfig({...testCard._oConfig,background_curves:{...testCard._oConfig.background_curves,show_labels:false}});}""");page.wait_for_timeout(150);check(len(edge_labels())==0,'Existing label toggle hides all edge labels')
    page.evaluate("""() => {testCard.setConfig({...testEditor._oRawConfig,curve:{...testEditor._oRawConfig.curve,slope_entity:'',slope:1.3},background_curves:{above:5,below:5,step:.2}});document.getElementById('layout').style.display='';document.getElementById('editor').style.display='';document.querySelector('.controls').style.display='';document.body.classList.add('light');}""");page.wait_for_timeout(200)
    page.evaluate("""() => {testCard.setConfig({...testCard._oConfig,background_curves:{...testCard._oConfig.background_curves,above:0,below:0}})}""");page.wait_for_timeout(150)
    check(page.evaluate("testCard.shadowRoot.querySelectorAll('path[stroke-width=\"1\"][opacity=\"0.48\"]').length")==0,'Zero gray curves rendered')
    page.evaluate("""() => {testCard.setConfig(testEditor._oRawConfig);const s=document.createElement('style');s.textContent='ha-card{border:3px solid red!important;box-shadow:none!important}';testCard.shadowRoot.append(s);}""");page.wait_for_timeout(150)
    check(page.evaluate("getComputedStyle(testCard.shadowRoot.querySelector('ha-card')).borderTopWidth")=='1px','Configured frame wins over theme CSS')
    page.evaluate("""() => {const r=testEditor.shadowRoot,select=r.querySelector('[data-model]');select.value='linear';select.dispatchEvent(new Event('change'));}""");page.wait_for_timeout(200);f=data();check(e['curve']!=f['curve'],'Editor changes calculation model')
    page.evaluate("""() => {const r=testEditor.shadowRoot,el=r.querySelector('[data-path="grid.enabled"]');el.checked=false;el.dispatchEvent(new Event('change'));}""");page.wait_for_timeout(200);check(data()['grid']==0,'Editor grid toggle works')
    page.evaluate("""() => {const r=testEditor.shadowRoot,el=r.querySelector('[data-path="border_width"]');el.value='2';el.dispatchEvent(new Event('change'));}""");page.wait_for_timeout(200);check('2px solid' in data()['border'],'Editor frame width works')
    page.evaluate("""() => {const r=testEditor.shadowRoot,el=r.querySelector('[data-path="actual.horizontal"]');el.checked=true;el.dispatchEvent(new Event('change'));}""");page.wait_for_timeout(200);check(data()['actualH']=='visible','Independent actual guide control')
    page.evaluate("""() => {const r=testEditor.shadowRoot,el=r.querySelector('[data-path="curve.slope"]');el.value='0.7';el.dispatchEvent(new Event('change'));}""")
    page.wait_for_timeout(150)
    page.evaluate("""() => {testCard.hass={...testHass,states:{...testHass.states,'number.demo_slope':{state:'unavailable'}}}}""");page.wait_for_timeout(150);check('Ersatzwert aktiv' in data()['note'] and 'Neigung' in data()['note'],'Explicit fallback marked in card')
    page.evaluate("testCard.hass=testHass");page.wait_for_timeout(150);check('Ersatzwert aktiv' not in data()['note'],'Recovered entity clears fallback note')
    page.evaluate("""() => {const r=testEditor.shadowRoot,el=r.querySelector('[data-path="curve.slope"]');el.value='';el.dispatchEvent(new Event('change'));}""");page.wait_for_timeout(150)
    page.evaluate("""() => {testCard.hass={...testHass,states:{...testHass.states,'number.demo_slope':{state:'unavailable'}}}}""");page.wait_for_timeout(150);check('Keine gültige Heizkennlinie' in data()['note'],'Empty fallback disables invalid curve')
    page.evaluate("testCard.hass=testHass");page.wait_for_timeout(150)
    page.evaluate("""() => {const r=testEditor.shadowRoot,el=r.querySelector('[data-path="curve.slope_entity"]');el.value='';el.dispatchEvent(new Event('change'));const next=r.querySelector('[data-path="curve.slope"]');next.value='0.9';next.dispatchEvent(new Event('change'));}""");page.wait_for_timeout(150);check('0,9' in data()['labels'] and 'Keine gültige' not in data()['note'],'Editor fixed value works without entity')
    page.evaluate("""() => {const r=testEditor.shadowRoot,el=r.querySelector('[data-path="shadow_blur"]');el.value='12';el.dispatchEvent(new Event('change'));}""");page.wait_for_timeout(150);check('12px' in page.evaluate("testCard.shadowRoot.querySelector('ha-card').style.boxShadow"),'Shadow blur editor')
    page.evaluate("""() => {testEditor.shadowRoot.querySelector('[data-reset-style]').click()}""");page.wait_for_timeout(150);check('6px' in page.evaluate("testCard.shadowRoot.querySelector('ha-card').style.boxShadow") and '1px solid' in data()['border'],'Apex-style reset')
    page.evaluate("""() => {const el=testEditor.shadowRoot.querySelector('[data-path="show_flow_values"]');el.checked=false;el.dispatchEvent(new Event('change'));}""");page.wait_for_timeout(150);check(page.evaluate("testCard.shadowRoot.querySelector('.summary').hidden"),'Flow values independently hideable')
    page.evaluate("""() => {const el=testEditor.shadowRoot.querySelector('[data-path="show_flow_values"]');el.checked=true;el.dispatchEvent(new Event('change'));}""");page.wait_for_timeout(150)
    # Simulate the interface of the HA native entity picker, not actual HA implementation.
    page.evaluate("""() => {customElements.define('ha-entity-picker',class extends HTMLElement{});testEditor.setConfig({curve:{model:'viessmann',slope:0.7,level:4,room_target:20}});const el=testEditor.shadowRoot.querySelector('[data-entity="curve.slope_entity"]');el.dispatchEvent(new CustomEvent('value-changed',{detail:{value:'number.demo_slope'},bubbles:true,composed:true}));}""");page.wait_for_timeout(150);check(page.evaluate('''testEditor.shadowRoot.querySelector('[data-entity="curve.slope_entity"]').value''')=='number.demo_slope','Native entity-picker event contract (mock)')
    page.evaluate("""() => {testCard.setConfig({title:'Manual',curve:{mode:'manual',points:{20:24,10:33,0:40,'-10':46,'-20':52,'-30':59}},outdoor_temperature:'sensor.demo_outdoor',flow_temperature:'sensor.demo_flow',language:'en',unit:'F',show_summary:true});}""");page.wait_for_timeout(200);g=data();check(g['actual']=='visible' and '°F' in g['summary'] and '0,7' not in g['labels'],'Manual mode and Fahrenheit display')
    page.evaluate("""() => {testCard.hass={...testHass,states:{...testHass.states,'sensor.demo_flow':{state:'unavailable'}}}}""");page.wait_for_timeout(200);check(data()['actual']=='hidden' and 'unavailable' in data()['note'],'Unavailable sensor handling')
    page.set_viewport_size({'width':390,'height':900});page.wait_for_timeout(350);check(page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),'Responsive mobile width');page.screenshot(path=str(artifacts/'heating_curve_monitor_140_mobile.png'))
    check(editor_header_fits(), 'Editor header fits mobile layout')
    # Exercise every key added by the HACS review in the actual rendered DOM.
    translations = json.loads((root/'src'/'translations.json').read_text(encoding='utf-8'))
    page.set_viewport_size({'width':1150,'height':1000})
    for language, messages in translations.items():
        page.evaluate("""language => {
            const config = {language, title:'', show_summary:true, show_flow_values:true,
                show_parameters:true, outdoor_temperature:'sensor.demo_outdoor',
                flow_temperature:'sensor.demo_flow', curve:{mode:'calculated',model:'viessmann',
                slope:.7,level:4,room_target:20,slope_entity:'number.demo_slope',
                level_entity:'number.demo_level',room_target_entity:'number.demo_room'}};
            const hass = {...testHass, states:{...testHass.states}};
            for (const id of ['number.demo_slope','number.demo_level','number.demo_room'])
                hass.states[id] = {state:'unavailable'};
            testCard.setConfig(config); testEditor.setConfig(config);
            testCard.hass=hass; testEditor.hass=hass;
        }""", language)
        page.wait_for_timeout(200)
        rendered = page.evaluate("""() => {
            const card=testCard.shadowRoot, editor=testEditor.shadowRoot;
            return {labels:[...card.querySelectorAll('.summary small,.parameters small')].map(e=>e.textContent),
                note:card.querySelector('.note').textContent,
                editor:[...editor.querySelectorAll('span,option,small,summary,strong,button')].map(e=>e.textContent.trim()),
                placeholders:[...editor.querySelectorAll('input[placeholder]')].map(e=>e.placeholder)};
        }""")
        check(messages['Vorlauf Soll'] in rendered['labels'] and messages['Vorlauf Ist'] in rendered['labels'],
              f'{language}: target and actual flow labels')
        check(all(messages[key] in rendered['note'] for key in ['Ersatzwert aktiv','Entität fehlt oder ist ungültig','Neigung','Niveau','Raum-Soll']),
              f'{language}: fallback notice and all parameter names')
        new_editor_keys = ['Schriftgröße Titel (px)', 'Schriftgewicht Titel', 'Normal', 'Mittel', 'Fett',
            'Soll- und Ist-Vorlauf anzeigen', 'Außen und Abweichung anzeigen',
            'Entität hat Vorrang. Ein eingetragener Festwert wird bei fehlender oder ungültiger Entität als Ersatz verwendet. Ohne Ersatzwert wird keine falsche Kennlinie angezeigt.',
            'Entität (optional)', 'Festwert / Ersatzwert', 'Beschriftungsdeckkraft (%)',
            'Schattenfarbe', 'Schattendeckkraft (%)', 'Schattenunschärfe (px)',
            'Schattenausdehnung (px)', 'Schatten X (px)', 'Schatten Y (px)', 'Standard-Kartenstil', 'Berechnungsmodell']
        missing = [key for key in new_editor_keys if messages[key] not in rendered['editor']]
        check(not missing, f'{language}: editor labels, options and help text (missing: {missing})')
        check(all(messages[key] in rendered['placeholders'] for key in ['Leer = kein Ersatzwert','Leer = automatisch']),
              f'{language}: optional-field placeholders')
        if language == 'en':
            check('Target flow' in rendered['labels'] and 'Fallback value active' in rendered['note']
                and 'Fixed / fallback value' in rendered['editor'] and 'Title font size (px)' in rendered['editor'],
                'All four reviewer examples explicitly rendered in English')
            page.locator('#card').screenshot(path=str(artifacts/'translation_fix_en_card.png'))
            page.locator('ha-heating-curve-monitor-card-editor').screenshot(path=str(artifacts/'translation_fix_en_editor.png'))
    # HA locale auto-selection and English fallback for unsupported languages.
    for locale, expected in [('fr-FR','fr'),('es_ES','es'),('nl-NL','en')]:
        page.evaluate("""locale => {
            const config={...testEditor._oRawConfig,language:'auto'};
            const hass={...testHass,language:locale,locale:{language:locale}};
            testCard.setConfig(config); testEditor.setConfig(config);
            testCard.hass=hass; testEditor.hass=hass;
        }""", locale)
        page.wait_for_timeout(200)
        check(page.evaluate("""expected => [...testCard.shadowRoot.querySelectorAll('.summary small')]
            .some(e=>e.textContent===expected) && [...testEditor.shadowRoot.querySelectorAll('span')]
            .some(e=>e.textContent===expected)""", translations[expected]['Vorlauf Ist']),
            f'Auto locale {locale} resolves to {expected}')
    check(not errors,'No browser runtime errors: '+str(errors))
    check(not network_requests, 'No HTTP(S) requests in the simulated dashboard: '+str(network_requests))
    print(f'{checks}/{checks} browser checks passed');browser.close()
