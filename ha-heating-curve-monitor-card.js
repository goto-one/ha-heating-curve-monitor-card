/* HA Heating Curve Monitor Card 1.4.1 | Standalone, read-only Home Assistant card. */
(() => {
  'use strict';
  const VERSION = '1.4.1';
  const TYPE = 'ha-heating-curve-monitor-card';
  const EDITOR = `${TYPE}-editor`;
  const defaults = {
    type: `custom:${TYPE}`, title: '', language: 'auto', theme: 'auto', unit: 'auto',
    outdoor_temperature: '', flow_temperature: '', height: 290, show_title: true,
    show_summary: false, show_flow_values: true, show_parameters: false, title_font_size: 16, title_font_weight: 400, show_curve_points: true, show_curve_values: true,
    curve: { mode: 'calculated', model: 'viessmann', slope: .7, level: 0, room_target: 20, slope_entity: '', level_entity: '', room_target_entity: '', points: {}, color: '', stroke_width: 2.8, point_size: 3.2, line_style: 'solid' },
    axes: { outdoor_min: -30, outdoor_max: 20, reverse: true, x_step: 5, flow_auto: true, flow_min: 0, flow_max: 80, y_step: 10, text_color: '', show_titles: true },
    background_curves: { enabled: true, above: 3, below: 3, step: .2, color: '', opacity: .48, stroke_width: 1, line_style: 'solid', show_labels: true, label_opacity: .85 },
    grid: { enabled: true, horizontal: true, vertical: true, color: '', opacity: .08, stroke_width: 1, line_style: 'solid' },
    target: { enabled: true, color: '', point_size: 5.5, horizontal: true, vertical: true, line_style: 'solid', stroke_width: 1.3 },
    actual: { enabled: true, color: '', point_size: 5.5, horizontal: false, vertical: false, line_style: 'solid', stroke_width: 1.3 },
    limits: { enabled: false, min: '', max: '', color: '', stroke_width: 1, line_style: 'dashed' },
    animation: true, animation_ms: 350, refresh_interval: 60,
    background_color: '', background_opacity: 0, border_color: '', border_opacity: 14, border_width: 1, border_radius: 14, show_shadow: true, shadow_color: '', shadow_opacity: '', shadow_blur: 6, shadow_spread: 0, shadow_x: 0, shadow_y: 0,
  };
  const palettes = {
    light: { curve:'#d93616', target:'#906000', actual:'#1268c4', family:'#696969', grid:'#000000', axis:'#525252', limit:'#777777', background:'#ffffff', border:'#000000', shadow:'#000000', shadowOpacity:20 },
    dark: { curve:'#ff5438', target:'#f4d35e', actual:'#4da3ff', family:'#a0a5a5', grid:'#ffffff', axis:'#b8b8b8', limit:'#a0a5a5', background:'#202529', border:'#ffffff', shadow:'#000000', shadowOpacity:100 },
  };
  const words = {
    'Heizkennlinie':['Heating curve','Courbe de chauffe','Curva de calefacción','Curva di riscaldamento'],
    'Außentemperatur':['Outdoor temperature','Température extérieure','Temperatura exterior','Temperatura esterna'],
    'Vorlauftemperatur':['Flow temperature','Température de départ','Temperatura de impulsión','Temperatura di mandata'],
    'Vorlauf Soll (Kennlinie)':['Curve flow target','Consigne de départ (courbe)','Consigna de impulsión (curva)','Mandata obiettivo (curva)'],
    'Vorlauf Ist':['Actual flow','Départ réel','Impulsión real','Mandata reale'],
    'Abweichung':['Deviation','Écart','Desviación','Scostamento'],
    'Neigung':['Slope','Pente','Pendiente','Pendenza'], 'Niveau':['Level','Décalage','Desplazamiento','Livello'],
    'Raum-Soll':['Room target','Consigne ambiante','Consigna ambiente','Obiettivo ambiente'],
    'Sollpunkt':['Target point','Point de consigne','Punto objetivo','Punto obiettivo'], 'Istpunkt':['Actual point','Point réel','Punto real','Punto reale'],
    'Keine gültige Heizkennlinie. Bitte Konfiguration und Entitäten prüfen.':['No valid curve. Check configuration and entities.','Courbe non valide. Vérifiez la configuration et les entités.','Curva no válida. Comprueba la configuración y las entidades.','Curva non valida. Controlla configurazione ed entità.'],
    'Außentemperatur nicht verfügbar.':['Outdoor temperature unavailable.','Température extérieure indisponible.','Temperatura exterior no disponible.','Temperatura esterna non disponibile.'],
    'Vorlauf Ist nicht verfügbar.':['Actual flow unavailable.','Départ réel indisponible.','Impulsión real no disponible.','Mandata reale non disponibile.'],
    'Sollpunkt außerhalb des Diagramms.':['Target point outside chart.','Point de consigne hors graphique.','Punto objetivo fuera del gráfico.','Punto obiettivo fuori dal grafico.'],
    'Istpunkt außerhalb der Kennlinie oder nicht eindeutig.':['Actual point outside curve or ambiguous.','Point réel hors courbe ou ambigu.','Punto real fuera de la curva o ambiguo.','Punto reale fuori curva o ambiguo.'],
    'Istpunkt außerhalb des Diagramms.':['Actual point outside chart.','Point réel hors graphique.','Punto real fuera del gráfico.','Punto reale fuori dal grafico.'],
    'Allgemein':['General','Général','General','Generale'], 'Titel':['Title','Titre','Título','Titolo'], 'Sprache':['Language','Langue','Idioma','Lingua'],
    'Automatisch':['Automatic','Automatique','Automático','Automatico'], 'Hell':['Light','Clair','Claro','Chiaro'], 'Dunkel':['Dark','Sombre','Oscuro','Scuro'], 'Theme':['Theme','Thème','Tema','Tema'], 'Einheit':['Unit','Unité','Unidad','Unità'],
    'Diagrammhöhe (px)':['Chart height (px)','Hauteur du graphique (px)','Altura del gráfico (px)','Altezza del grafico (px)'],
    'Titel anzeigen':['Show title','Afficher le titre','Mostrar título','Mostra titolo'], 'Temperaturübersicht anzeigen':['Show temperature summary','Afficher le résumé des températures','Mostrar resumen de temperaturas','Mostra riepilogo temperature'], 'Heizparameter anzeigen':['Show heating parameters','Afficher les paramètres','Mostrar parámetros','Mostra parametri'],
    'Entitäten und Berechnung':['Entities and calculation','Entités et calcul','Entidades y cálculo','Entità e calcolo'], 'Berechnungsmodell':['Calculation model','Modèle de calcul','Modelo de cálculo','Modello di calcolo'],
    'Viessmann (Näherung)':['Viessmann (approximation)','Viessmann (approximation)','Viessmann (aproximación)','Viessmann (approssimazione)'], 'Linear (Universal)':['Linear (universal)','Linéaire (universel)','Lineal (universal)','Lineare (universale)'],
    'Manuelle Stützpunkte':['Manual curve points','Points manuels','Puntos manuales','Punti manuali'], 'Sensorbasierte Stützpunkte':['Sensor-based curve points','Points issus de capteurs','Puntos de sensores','Punti da sensori'],
    'Entität oder Festwert':['Entity or fixed value','Entité ou valeur fixe','Entidad o valor fijo','Entità o valore fisso'], 'Stützpunkte (Außen °C → Vorlauf °C oder Entität)':['Points (outdoor °C → flow °C or entity)','Points (extérieur °C → départ °C ou entité)','Puntos (exterior °C → impulsión °C o entidad)','Punti (esterna °C → mandata °C o entità)'], 'Stützpunkt hinzufügen':['Add point','Ajouter un point','Añadir punto','Aggiungi punto'], 'Entfernen':['Remove','Supprimer','Eliminar','Rimuovi'],
    'Achsen':['Axes','Axes','Ejes','Assi'], 'Außen Minimum (°C)':['Outdoor minimum (°C)','Extérieur minimum (°C)','Exterior mínima (°C)','Esterna minima (°C)'], 'Außen Maximum (°C)':['Outdoor maximum (°C)','Extérieur maximum (°C)','Exterior máxima (°C)','Esterna massima (°C)'], 'Kalt rechts':['Cold on right','Froid à droite','Frío a la derecha','Freddo a destra'], 'X-Rasterabstand':['X tick spacing','Intervalle X','Intervalo X','Intervallo X'], 'Y-Rasterabstand':['Y tick spacing','Intervalle Y','Intervalo Y','Intervallo Y'], 'Automatische Y-Skalierung':['Automatic Y scale','Échelle Y automatique','Escala Y automática','Scala Y automatica'], 'Vorlauf Minimum (°C)':['Flow minimum (°C)','Départ minimum (°C)','Impulsión mínima (°C)','Mandata minima (°C)'], 'Vorlauf Maximum (°C)':['Flow maximum (°C)','Départ maximum (°C)','Impulsión máxima (°C)','Mandata massima (°C)'], 'Achsentitel anzeigen':['Show axis titles','Afficher titres des axes','Mostrar títulos de ejes','Mostra titoli assi'], 'Achsenfarbe':['Axis color','Couleur des axes','Color de ejes','Colore assi'],
    'Aktive Kennlinie':['Active curve','Courbe active','Curva activa','Curva attiva'], 'Farbe':['Color','Couleur','Color','Colore'], 'Linienstärke':['Line width','Épaisseur','Grosor','Spessore'], 'Punktgröße':['Point size','Taille du point','Tamaño de punto','Dimensione punto'], 'Linienart':['Line style','Style de ligne','Estilo de línea','Stile linea'], 'Durchgezogen':['Solid','Continu','Continua','Continua'], 'Gestrichelt':['Dashed','Tirets','Discontinua','Tratteggiata'], 'Gepunktet':['Dotted','Pointillé','Punteada','Punteggiata'], 'Stützpunkte anzeigen':['Show curve points','Afficher les points','Mostrar puntos','Mostra punti'], 'Temperaturbeschriftungen anzeigen':['Show temperature labels','Afficher les températures','Mostrar temperaturas','Mostra temperature'],
    'Kennlinienfeld':['Curve family','Famille de courbes','Familia de curvas','Famiglia di curve'], 'Anzeigen':['Show','Afficher','Mostrar','Mostra'], 'Kurven oberhalb':['Curves above','Courbes au-dessus','Curvas superiores','Curve sopra'], 'Kurven unterhalb':['Curves below','Courbes au-dessous','Curvas inferiores','Curve sotto'], 'Schrittweite der Neigung':['Slope step','Pas de pente','Paso de pendiente','Passo pendenza'], 'Deckkraft (%)':['Opacity (%)','Opacité (%)','Opacidad (%)','Opacità (%)'], 'Neigung am Diagrammrand beschriften':['Label slope at chart edge','Afficher la pente au bord du graphique','Mostrar pendiente en el borde del gráfico','Mostra pendenza sul bordo del grafico'],
    'Gitter':['Grid','Grille','Cuadrícula','Griglia'], 'Horizontal':['Horizontal','Horizontal','Horizontal','Orizzontale'], 'Vertikal':['Vertical','Vertical','Vertical','Verticale'], 'Horizontale Hilfslinie':['Horizontal guide','Guide horizontal','Guía horizontal','Guida orizzontale'], 'Vertikale Hilfslinie':['Vertical guide','Guide vertical','Guía vertical','Guida verticale'],
    'Vorlaufgrenzen':['Flow limits','Limites de départ','Límites de impulsión','Limiti mandata'], 'Minimum':['Minimum','Minimum','Mínimo','Minimo'], 'Maximum':['Maximum','Maximum','Máximo','Massimo'], 'Hintergrund und Rahmen':['Background and border','Fond et bordure','Fondo y borde','Sfondo e bordo'], 'Hintergrundfarbe':['Background color','Couleur de fond','Color de fondo','Colore sfondo'], 'Hintergrunddeckkraft (%)':['Background opacity (%)','Opacité du fond (%)','Opacidad de fondo (%)','Opacità sfondo (%)'], 'Rahmenfarbe':['Border color','Couleur de bordure','Color de borde','Colore bordo'], 'Rahmendeckkraft (%)':['Border opacity (%)','Opacité de bordure (%)','Opacidad de borde (%)','Opacità bordo (%)'], 'Rahmenstärke':['Border width','Épaisseur de bordure','Grosor de borde','Spessore bordo'], 'Eckenradius':['Corner radius','Rayon des coins','Radio de esquinas','Raggio angoli'], 'Schatten anzeigen':['Show shadow','Afficher ombre','Mostrar sombra','Mostra ombra'], 'Live-Verhalten':['Live behavior','Comportement en direct','Comportamiento en directo','Comportamento live'], 'Punktanimation':['Point animation','Animation du point','Animación del punto','Animazione del punto'], 'Animationsdauer (ms)':['Animation duration (ms)','Durée animation (ms)','Duración animación (ms)','Durata animazione (ms)'], 'Zusätzliche Aktualisierung (s, 0 = aus)':['Extra refresh (s, 0 = off)','Actualisation supplémentaire (s, 0 = arrêt)','Actualización adicional (s, 0 = no)','Aggiornamento aggiuntivo (s, 0 = no)'], 'Standardfarben':['Default colors','Couleurs par défaut','Colores predeterminados','Colori predefiniti'], 'Theme-Farbe':['Theme color','Couleur du thème','Color del tema','Colore tema'],
    'Aktuelle Werte werden nur gelesen. Festwerte und Achsgrenzen sind in °C bzw. K.':['Live values are read only. Fixed values and axis limits use °C or K.','Les valeurs sont en lecture seule. Les constantes et limites sont en °C ou K.','Los valores son de solo lectura. Constantes y límites en °C o K.','Valori in sola lettura. Costanti e limiti in °C o K.'],
    'Kennlinienfeld nur für berechnete Modelle.':['Curve family only for calculated models.','Famille de courbes uniquement pour les modèles calculés.','Familia de curvas solo para modelos calculados.','Famiglia di curve solo per modelli calcolati.'],
    'Neue Stützpunkte müssen unterschiedliche Außentemperaturen besitzen.':['Curve points need distinct outdoor temperatures.','Les points doivent avoir des températures extérieures distinctes.','Los puntos deben tener temperaturas exteriores distintas.','I punti devono avere temperature esterne distinte.'],
  };
  Object.assign(words, {
    'Vorlauf Soll':['Target flow','Consigne départ','Impulsión objetivo','Mandata obiettivo'],
    'Soll- und Ist-Vorlauf anzeigen':['Show target and actual flow','Afficher départ cible et réel','Mostrar impulsión objetivo y real','Mostra mandata obiettivo e reale'],
    'Außen und Abweichung anzeigen':['Show outdoor and deviation','Afficher extérieur et écart','Mostrar exterior y desviación','Mostra esterna e scostamento'],
    'Entität (optional)':['Entity (optional)','Entité (facultative)','Entidad (opcional)','Entità (facoltativa)'],
    'Festwert / Ersatzwert':['Fixed / fallback value','Valeur fixe / de secours','Valor fijo / de respaldo','Valore fisso / di riserva'],
    'Entität hat Vorrang. Ein eingetragener Festwert wird bei fehlender oder ungültiger Entität als Ersatz verwendet. Ohne Ersatzwert wird keine falsche Kennlinie angezeigt.':['Entity takes precedence. An explicitly entered fixed value is used if the entity is missing or invalid. Without a fallback, no misleading curve is drawn.','L’entité est prioritaire. Une valeur fixe saisie est utilisée si l’entité manque ou est invalide. Sans valeur de secours, aucune courbe trompeuse n’est affichée.','La entidad tiene prioridad. Se usa el valor fijo introducido si falta la entidad o es inválida. Sin valor de respaldo no se muestra una curva incorrecta.','L’entità ha priorità. Il valore fisso inserito viene utilizzato se l’entità manca o non è valida. Senza riserva non si mostra una curva errata.'],
    'Ersatzwert aktiv':['Fallback value active','Valeur de secours active','Valor de respaldo activo','Valore di riserva attivo'],
    'Entität fehlt oder ist ungültig':['Entity missing or invalid','Entité manquante ou invalide','Entidad ausente o inválida','Entità mancante o non valida'],
    'Leer = kein Ersatzwert':['Empty = no fallback','Vide = aucun secours','Vacío = sin respaldo','Vuoto = nessuna riserva'],
    'Schriftgröße Titel (px)':['Title font size (px)','Taille du titre (px)','Tamaño del título (px)','Dimensione del titolo (px)'],
    'Schriftgewicht Titel':['Title font weight','Graisse du titre','Peso del título','Peso del titolo'],
    'Normal':['Normal','Normal','Normal','Normale'], 'Mittel':['Medium','Moyen','Medio','Medio'], 'Fett':['Bold','Gras','Negrita','Grassetto'],
    'Schattenfarbe':['Shadow color','Couleur de l’ombre','Color de sombra','Colore ombra'],
    'Schattendeckkraft (%)':['Shadow opacity (%)','Opacité de l’ombre (%)','Opacidad de sombra (%)','Opacità ombra (%)'],
    'Schattenunschärfe (px)':['Shadow blur (px)','Flou de l’ombre (px)','Desenfoque (px)','Sfocatura ombra (px)'],
    'Schattenausdehnung (px)':['Shadow spread (px)','Étendue de l’ombre (px)','Extensión de sombra (px)','Estensione ombra (px)'],
    'Schatten X (px)':['Shadow X (px)','Ombre X (px)','Sombra X (px)','Ombra X (px)'],
    'Schatten Y (px)':['Shadow Y (px)','Ombre Y (px)','Sombra Y (px)','Ombra Y (px)'],
    'Leer = automatisch':['Empty = automatic','Vide = automatique','Vacío = automático','Vuoto = automatico'],
    'Beschriftungsdeckkraft (%)':['Label opacity (%)','Opacité des libellés (%)','Opacidad de etiquetas (%)','Opacità etichette (%)'],
    'Standard-Kartenstil':['Default card style','Style de carte par défaut','Estilo de tarjeta predeterminado','Stile scheda predefinito'],
  });
  const langs = ['de','en','fr','es','it'];
  const lang = (h,c) => {const l=String(c?.language==='auto'?(h?.locale?.language||h?.language||'en'):(c?.language||'en')).toLowerCase().split(/[-_]/)[0]; return langs.includes(l)?l:'en';};
  const t = (l,k) => l==='de'?k:(words[k]?.[langs.indexOf(l)-1]||k);
  const esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const finite = v => {if(typeof v==='number')return Number.isFinite(v)?v:null;if(typeof v!=='string'||!v.trim())return null;const n=Number(v.trim().replace(',','.'));return Number.isFinite(n)?n:null;};
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const num=(v,d,lo,hi)=>clamp(finite(v)??d,lo,hi);
  const round=(n,p=6)=>Math.round(n*10**p)/10**p;
  const copy=v=>JSON.parse(JSON.stringify(v));
  const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const paramKeys=['slope','level','room_target'];
  function normalizeParameterInputs(input={}) {
    if(!isObj(input.curve))return input;
    const curve={...input.curve};
    for(const key of paramKeys){
      const entityKey=`${key}_entity`;
      if(typeof curve[entityKey]==='string'&&curve[entityKey].trim()){
        curve[entityKey]=curve[entityKey].trim();
        if(!Object.prototype.hasOwnProperty.call(curve,key))curve[key]='';
      }
    }
    return {...input,curve};
  }
  function config(input={}) {
    if(input.type!==undefined&&input.type!==`custom:${TYPE}`)throw new Error(`Unsupported card type: ${input.type}`);
    input=normalizeParameterInputs(input);
    const c={...copy(defaults),...input,type:`custom:${TYPE}`};
    for (const k of ['curve','axes','background_curves','grid','target','actual','limits']) c[k]={...copy(defaults[k]),...(isObj(input[k])?input[k]:{})};
    if(!['calculated','manual','sensor'].includes(c.curve.mode)) c.curve.mode='calculated';
    if(!['linear','viessmann'].includes(c.curve.model)) c.curve.model='viessmann';
    c.axes.outdoor_min=num(c.axes.outdoor_min,-30,-150,149);c.axes.outdoor_max=num(c.axes.outdoor_max,20,-149,150);
    if(c.axes.outdoor_min>=c.axes.outdoor_max){c.axes.outdoor_min=-30;c.axes.outdoor_max=20;}
    c.axes.flow_min=num(c.axes.flow_min,0,-100,299);c.axes.flow_max=num(c.axes.flow_max,80,-99,300);
    if(c.axes.flow_min>=c.axes.flow_max){c.axes.flow_min=0;c.axes.flow_max=80;}
    c.axes.x_step=num(c.axes.x_step,5,.1,100);c.axes.y_step=num(c.axes.y_step,10,.1,100);
    c.height=num(c.height,290,180,800);c.refresh_interval=num(c.refresh_interval,60,0,3600);c.animation_ms=num(c.animation_ms,350,0,2000);
    c.background_curves.above=Math.round(num(c.background_curves.above,3,0,5));c.background_curves.below=Math.round(num(c.background_curves.below,3,0,5));c.background_curves.step=num(c.background_curves.step,.2,.01,2);
    for(const k of ['background_curves','grid'])c[k].opacity=num(c[k].opacity,defaults[k].opacity,0,1);
    c.background_curves.label_opacity=num(c.background_curves.label_opacity,.85,0,1);
    for(const k of ['curve','target','actual','limits','grid','background_curves']){c[k].stroke_width=num(c[k].stroke_width,defaults[k].stroke_width,.2,8);if('point_size'in c[k])c[k].point_size=num(c[k].point_size,defaults[k].point_size,1,16);if(!['solid','dashed','dotted'].includes(c[k].line_style))c[k].line_style='solid';}
    for(const k of ['background_opacity','border_opacity'])c[k]=num(c[k],defaults[k],0,100);
    c.border_width=num(c.border_width,defaults.border_width,0,8);c.border_radius=num(c.border_radius,defaults.border_radius,0,50);
    c.shadow_opacity=finite(c.shadow_opacity)===null?'':num(c.shadow_opacity,100,0,100);
    c.shadow_blur=num(c.shadow_blur,6,0,40);c.shadow_spread=num(c.shadow_spread,0,-10,20);c.shadow_x=num(c.shadow_x,0,-20,20);c.shadow_y=num(c.shadow_y,0,-20,20);
    c.title_font_size=num(c.title_font_size,16,12,30);c.title_font_weight=[400,500,600,700].includes(Number(c.title_font_weight))?Number(c.title_font_weight):400;
    return c;
  }
  function calculate(outdoor,slope,level,room,model='viessmann') {
    const d=room-outdoor;
    return room+level+slope*(model==='linear'?d:1.4347*d-.021*d*d+.0002479*d*d*d);
  }
  // ViCare display convention: whole-degree flow values at fixed 10°C outdoor anchors.
  // Interpolation is never rounded; the raw polynomial remains available for reference.
  function displayCurveValue(x,slope,level,room,model='viessmann') {
    if(model==='linear')return calculate(x,slope,level,room,model);
    const a=Math.floor(x/10)*10,b=a+10;
    const ya=Math.round(calculate(a,slope,level,room,model)),yb=Math.round(calculate(b,slope,level,room,model));
    return ya+(yb-ya)*(x-a)/10;
  }
  function calculatedPoints(lo,hi,slope,level,room,model='viessmann') {
    if(hi<=lo)return [];
    const xs=[lo];
    for(let x=Math.floor(lo/10)*10+10;x<hi;x+=10)xs.push(x);
    xs.push(hi);
    return xs.map(x=>({x,y:displayCurveValue(x,slope,level,room,model)}));
  }
  const toC=(n,unit,delta=false)=>/^(°?F|fahrenheit)$/i.test(String(unit||'').trim())?(n-(delta?0:32))*5/9:n;
  const fromC=(n,unit,delta=false)=>unit==='F'?n*9/5+(delta?0:32):n;
  function resolve(h,ref,kind='temp') {
    const fixed=finite(ref);if(fixed!==null)return fixed;
    if(typeof ref!=='string'||!ref.trim())return null;
    const state=h?.states?.[ref.trim()];const n=finite(state?.state);
    return n===null?null:kind==='slope'?n:toC(n,state?.attributes?.unit_of_measurement,kind==='delta');
  }
  function normalizePoints(raw,h) {
    const entries=Array.isArray(raw)?raw.map(p=>[p?.outdoor,p?.flow]):Object.entries(isObj(raw)?raw:{});
    const arr=entries.map(([x,y])=>({x:finite(x),y:resolve(h,y)})).sort((a,b)=>(a.x??0)-(b.x??0));
    if(arr.length<2||arr.some(p=>p.x===null||p.y===null)||arr.some((p,i)=>i&&p.x===arr[i-1].x))return null;
    return arr;
  }
  function interpolate(points,x) {
    if(!points||x<points[0].x||x>points.at(-1).x)return null;
    for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if(x<=b.x)return a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);}
    return null;
  }
  function inversePoints(points,y) {
    if(!points)return null;const hits=[];const eps=1e-8;
    for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if(Math.abs(a.y-b.y)<eps){if(Math.abs(y-a.y)<eps)return null;continue;}if(y>=Math.min(a.y,b.y)-eps&&y<=Math.max(a.y,b.y)+eps){const x=a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y);if(!hits.some(v=>Math.abs(v-x)<eps))hits.push(x);}}
    return hits.length===1?hits[0]:null;
  }
  function inverseCalculated(fn,y,lo,hi) {
    const a=fn(lo),b=fn(hi);if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a-b)<1e-9||y<Math.min(a,b)-1e-8||y>Math.max(a,b)+1e-8)return null;
    const increasing=b>a;
    for(let i=0;i<55;i++){const m=(lo+hi)/2;if((fn(m)<y)===increasing)lo=m;else hi=m;}
    return (lo+hi)/2;
  }
  function familySlopes(active,settings) {
    const result=[];for(let i=-settings.below;i<=settings.above;i++){if(!i)continue;const s=round(active+i*settings.step);if(s>=.1&&s<=10)result.push(s);}return result;
  }
  // Find the cold-facing end of the actually visible polyline, not a projected endpoint.
  // Calculated points are ordered by increasing outdoor temperature (cold to warm).
  function curveExit(points,xmin,xmax,ymin,ymax) {
    const eps=1e-8;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      if(![...a,...b].every(Number.isFinite))continue;
      let lo=0,hi=1;
      for(const [v,d,min,max] of [[a[0],b[0]-a[0],xmin,xmax],[a[1],b[1]-a[1],ymin,ymax]]){
        if(Math.abs(d)<eps){if(v<min-eps||v>max+eps){lo=1;hi=0;break;}continue;}
        const t1=(min-v)/d,t2=(max-v)/d;
        lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));
      }
      if(hi-lo<eps)continue; // Ignore an isolated touch of the plot boundary.
      const x=Math.max(xmin,Math.min(xmax,a[0]+lo*(b[0]-a[0]))),y=Math.max(ymin,Math.min(ymax,a[1]+lo*(b[1]-a[1])));
      const edge=Math.abs(x-xmin)<eps?'cold':Math.abs(y-ymax)<eps?'top':Math.abs(y-ymin)<eps?'bottom':Math.abs(x-xmax)<eps?'warm':null;
      if(edge)return {x,y,edge};
    }
    return null;
  }
  // Distribute crowded labels along an edge. Their leader lines stay attached to the exact intersections.
  function spaceLabels(items,min,max,gap) {
    if(!items.length)return [];
    const sorted=items.slice().sort((a,b)=>a.pos-b.pos);
    if(max<min)min=max=(min+max)/2;
    const sep=sorted.length>1?Math.min(gap,(max-min)/(sorted.length-1)):0;
    let last=min-sep;
    for(const p of sorted){p.labelPos=Math.max(min,Math.min(max,p.pos),last+sep);last=p.labelPos;}
    if(last>max){sorted.at(-1).labelPos=max;for(let i=sorted.length-2;i>=0;i--)sorted[i].labelPos=Math.min(sorted[i].labelPos,sorted[i+1].labelPos-sep);}
    return sorted;
  }
  function resolveParameter(c,h,key,kind){
    const valid=v=>v!==null&&(kind!=='slope'||(v>=0&&v<=10));
    const entity=c.curve[`${key}_entity`];
    const fixed=finite(c.curve[key]);
    if(entity){const state=typeof entity==='string'?h?.states?.[entity.trim()]:null;const n=finite(state?.state);const live=n===null?null:kind==='slope'?n:toC(n,state?.attributes?.unit_of_measurement,kind==='delta');if(valid(live))return {value:live,fallback:false};return {value:valid(fixed)?fixed:null,fallback:valid(fixed)};}
    return {value:valid(fixed)?fixed:null,fallback:false};
  }
  function buildModel(c,h) {
    if(c.curve.mode==='calculated'){
      const ps=[resolveParameter(c,h,'slope','slope'),resolveParameter(c,h,'level','delta'),resolveParameter(c,h,'room_target','temp')];
      const [slope,level,room]=ps.map(p=>p.value);
      if(slope===null||level===null||room===null)return null;
      const fallbacks=paramKeys.filter((_,i)=>ps[i].fallback);
      const lo=c.axes.outdoor_min,hi=c.axes.outdoor_max;
      const points=calculatedPoints(lo,hi,slope,level,room,c.curve.model);
      const fn=x=>displayCurveValue(x,slope,level,room,c.curve.model);
      return {slope,level,room,fallbacks,fn,lo,hi,points,inverse:y=>inversePoints(points,y)};
    }
    const points=normalizePoints(c.curve.points,h);if(!points)return null;
    const fn=x=>interpolate(points,x);
    return {points,fn,lo:Math.max(c.axes.outdoor_min,points[0].x),hi:Math.min(c.axes.outdoor_max,points.at(-1).x),inverse:y=>inversePoints(points,y)};
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={config,calculate,displayCurveValue,calculatedPoints,resolve,resolveParameter,normalizePoints,interpolate,inversePoints,inverseCalculated,familySlopes,curveExit,spaceLabels,buildModel,toC,fromC};
  if(typeof customElements==='undefined'||typeof HTMLElement==='undefined')return;
  const validColor=(v,d)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:d;
  const dash=s=>s==='dashed'?'5 4':s==='dotted'?'1 4':'none';
  const unit=(h,c)=>c.unit==='F'||c.unit==='C'?c.unit:/F/i.test(h?.config?.unit_system?.temperature||'')?'F':'C';
  const ticks=(min,max,step)=>{const s=Math.max(step,(max-min)/80);const r=[];for(let i=Math.ceil((min-1e-8)/s);i*s<=max+1e-8&&r.length<85;i++)r.push(round(i*s));return r;};
  const format=(n,l,dec=1)=>n===null||!Number.isFinite(n)?'—':new Intl.NumberFormat(l,{maximumFractionDigits:dec,minimumFractionDigits:dec}).format(Math.abs(n)<1e-8?0:n);
  const fmtTick=(n,l)=>n===null||!Number.isFinite(n)?'—':new Intl.NumberFormat(l,{maximumFractionDigits:2}).format(Math.abs(n)<1e-8?0:n);
  const displayTemp=(n,u,l,dec=1)=>n===null?'—':`${format(fromC(n,u),l,dec)} °${u}`;
  const displayDelta=(n,u,l)=>n===null?'—':`${n>0?'+':''}${format(fromC(n,u,true),l,1)} ${u==='F'?'°F':'K'}`;
  function rgb(v) {const m=String(v||'').match(/rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i);if(m)return [+m[1],+m[2],+m[3],m[4]===undefined?1:+m[4]];if(/^#[0-9a-f]{6}$/i.test(v))return [parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16),1];return null;}
  const alphaColor=(hex,percent)=>{const c=rgb(hex);return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${clamp(percent,0,100)/100})`;};
  const luminance=r=>r.slice(0,3).map(v=>{const c=v/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  function themeFor(el,c,h){if(c.theme==='dark'||c.theme==='light')return c.theme;const explicit=c.background_color&&c.background_opacity>=80?rgb(c.background_color):null;if(explicit)return luminance(explicit)<.35?'dark':'light';if(typeof h?.themes?.darkMode==='boolean')return h.themes.darkMode?'dark':'light';const card=el.shadowRoot?.querySelector('ha-card');const style=getComputedStyle(card||el);const text=rgb(style.color);const bg=rgb(style.getPropertyValue('--ha-card-background').trim())||rgb(style.getPropertyValue('--card-background-color').trim());if(bg&&bg[3]>.8)return luminance(bg)<.35?'dark':'light';if(text)return luminance(text)>.55?'dark':'light';return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}
  const svgLine=(x1,y1,x2,y2,color,width=1,opacity=1,style='solid')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" opacity="${opacity}" stroke-dasharray="${dash(style)}" stroke-linecap="round"/>`;
  class HeatingCurveMonitorCard extends HTMLElement {
    constructor(){super();this.attachShadow({mode:'open'});this._c=config();this._w=420;this._sig='';this._timer=null;this._h=null;this._layout=null;this._renderFrame=0;
      this.shadowRoot.innerHTML=`<style>:host{display:block;min-width:0}ha-card{display:block;overflow:hidden;padding:0;box-sizing:border-box} .wrap{padding:12px 12px 7px;min-width:0}.title{font-size:var(--hc-title-size,16px);font-weight:var(--hc-title-weight,400);line-height:1.35;margin:0 3px 4px;overflow-wrap:anywhere}.chart{width:100%;display:block;overflow:hidden}svg{display:block;width:100%;overflow:hidden;font-family:inherit}.readouts{display:flex;flex-wrap:wrap;gap:0 12px}.values{display:flex;flex:1 1 220px;min-width:0;flex-wrap:wrap;gap:6px 12px;justify-content:space-around;text-align:center;padding:5px 2px 6px}.summary.expanded{flex-basis:300px}.values[hidden],.title[hidden],.note[hidden]{display:none}.value{min-width:64px;flex:1}.value small{display:block;font-size:11px;opacity:.88;line-height:1.3}.value.live small{opacity:1;font-weight:500}.value.live strong{font-variant-numeric:tabular-nums}.value strong{display:block;font-size:16px;font-weight:600;white-space:nowrap;line-height:1.4}.note{font-size:11px;opacity:.85;line-height:1.4;padding:3px 3px 6px}.marker{will-change:transform}.marker[visibility=hidden]{transition:none!important}@media(prefers-reduced-motion:reduce){.marker{transition:none!important}}</style><ha-card><div class="wrap"><div class="title"></div><div class="chart"><svg role="img" xmlns="http://www.w3.org/2000/svg"></svg></div><div class="readouts"><div class="values summary" hidden></div><div class="values parameters" hidden></div></div><div class="note" hidden aria-live="polite"></div></div></ha-card>`;
    }
    static getConfigElement(){return document.createElement(EDITOR);}
    static getStubConfig(){return {type:`custom:${TYPE}`,curve:{mode:'calculated',model:'viessmann',slope:.7,level:4,room_target:20}};}
    getCardSize(){return Math.ceil((this._c.height+55+((this._c.show_flow_values||this._c.show_summary)?46:0)+(this._c.show_parameters?46:0))/50);}
    getGridOptions(){return {columns:12,min_columns:6,min_rows:3};}
    setConfig(input){if(!isObj(input))throw new Error('Invalid card configuration');this._c=config(input);this._sig='';this._setupTimer();this._schedule();}
    set hass(h){this._h=h;this._schedule();}
    connectedCallback(){this._ro=new ResizeObserver(entries=>{const w=Math.round(entries[0].contentRect.width);if(w>0&&w!==this._w){this._w=w;this._sig='';this._schedule();}});this._ro.observe(this.shadowRoot.querySelector('.chart'));this._setupTimer();this._schedule();}
    disconnectedCallback(){this._ro?.disconnect();for(const marker of this.shadowRoot.querySelectorAll('.marker'))cancelAnimationFrame(marker._frame||0);this._sig='';clearInterval(this._timer);this._timer=null;cancelAnimationFrame(this._renderFrame);this._renderFrame=0;}
    _setupTimer(){clearInterval(this._timer);this._timer=null;if(this.isConnected&&this._c.refresh_interval>0)this._timer=setInterval(()=>this._schedule(),Math.max(1,this._c.refresh_interval)*1000);}
    _schedule(){if(!this.isConnected||this._renderFrame)return;this._renderFrame=requestAnimationFrame(()=>{this._renderFrame=0;this._render();});}
    _render(){const c=this._c,h=this._h,l=lang(h,c),u=unit(h,c),th=themeFor(this,c,h),pal=palettes[th],col={curve:validColor(c.curve.color,pal.curve),target:validColor(c.target.color,pal.target),actual:validColor(c.actual.color,pal.actual),family:validColor(c.background_curves.color,pal.family),grid:validColor(c.grid.color,pal.grid),axis:validColor(c.axes.text_color,pal.axis),limit:validColor(c.limits.color,pal.limit)};
      const card=this.shadowRoot.querySelector('ha-card');const bg=validColor(c.background_color,'');const border=validColor(c.border_color,pal.border);
      const background=c.background_opacity===0?'transparent':c.background_opacity===100?(bg||'var(--ha-card-background,var(--card-background-color,'+pal.background+'))'):`color-mix(in srgb, ${bg||'var(--ha-card-background,var(--card-background-color,'+pal.background+'))'} ${c.background_opacity}%, transparent)`;card.style.setProperty('background',background,'important');
      const shadow=validColor(c.shadow_color,pal.shadow),opacity=c.shadow_opacity===''?pal.shadowOpacity:c.shadow_opacity;
      // Set HA's native card variables as well as direct styles to avoid theme defaults winning.
      // Explicit RGBA also avoids color-mix differences in older WebViews.
      const frameColor=alphaColor(border,c.border_opacity),frame=c.border_width?`${c.border_width}px solid ${frameColor}`:'none';
      const shadowStyle=c.show_shadow?`${c.shadow_x}px ${c.shadow_y}px ${c.shadow_blur}px ${c.shadow_spread}px ${alphaColor(shadow,opacity)}`:'none';
      card.style.setProperty('--ha-card-border-color',frameColor);card.style.setProperty('--ha-card-border-width',`${c.border_width}px`);card.style.setProperty('--ha-card-border-radius',`${c.border_radius}px`);card.style.setProperty('--ha-card-box-shadow',shadowStyle);
      card.style.setProperty('border',frame,'important');card.style.setProperty('border-radius',`${c.border_radius}px`,'important');card.style.setProperty('box-shadow',shadowStyle,'important');
      card.style.setProperty('--hc-title-size',`${c.title_font_size}px`);card.style.setProperty('--hc-title-weight',String(c.title_font_weight));
      const title=this.shadowRoot.querySelector('.title');title.hidden=!c.show_title;const label=c.title||t(l,'Heizkennlinie');if(title.textContent!==label)title.textContent=label;
      const m=buildModel(c,h),out=resolve(h,c.outdoor_temperature),act=resolve(h,c.flow_temperature),target=m&&out!==null?m.fn(out):null;
      const lim=[resolve(h,c.limits.min),resolve(h,c.limits.max)];const sig=JSON.stringify([this._w,c,l,u,th,col,m?.slope,m?.level,m?.room,m?.points,lim]);
      if(sig!==this._sig){this._sig=sig;this._static(m,c,l,u,col,lim);}
      this._live(m,c,l,u,col,out,act,target);
    }
    _static(m,c,l,u,col,lim){const svg=this.shadowRoot.querySelector('svg'),w=Math.max(260,this._w),height=c.height,small=w<365,xmin=c.axes.outdoor_min,xmax=c.axes.outdoor_max;
      const family=m?.slope!==undefined&&c.background_curves.enabled?familySlopes(m.slope,c.background_curves):[];
      // Array.from map callback has no array argument; use explicit sample count.
      const sampleFn=(fn,lo,hi)=>{if(hi<lo)return [];const count=Math.max(2,Math.min(500,Math.ceil((hi-lo)*4)+1));return Array.from({length:count},(_,i)=>{const x=lo+(hi-lo)*i/(count-1);return [x,fn(x)];});};
      const active=m?(m.points?[...[m.lo],...m.points.map(p=>p.x).filter(x=>x>m.lo&&x<m.hi),m.hi].filter(x=>m.lo<=m.hi).map(x=>[x,m.fn(x)]):sampleFn(m.fn,m.lo,m.hi)):[];
      const families=family.map(s=>({s,points:calculatedPoints(xmin,xmax,s,m.level,m.room,c.curve.model).map(p=>[p.x,p.y])}));
      let ymin=c.axes.flow_min,ymax=c.axes.flow_max;const ys=[...active,...families.flatMap(f=>f.points)].map(p=>p[1]).filter(Number.isFinite);
      if(c.limits.enabled)ys.push(...lim.filter(v=>v!==null));
      if(c.axes.flow_auto&&ys.length){ymin=Math.min(c.axes.flow_min,Math.floor(Math.min(...ys)/c.axes.y_step)*c.axes.y_step);ymax=Math.max(c.axes.flow_min+c.axes.y_step*2,Math.ceil((Math.max(...ys)+2)/c.axes.y_step)*c.axes.y_step);}
      if(ymax<=ymin)ymax=ymin+10;
      const showFamilyLabels=c.background_curves.enabled&&c.background_curves.show_labels&&m?.slope!==undefined;
      const ends=showFamilyLabels?[...families.map(f=>({...f,active:false})),{s:m.slope,points:active,active:true}].flatMap(p=>{
        const exit=curveExit(p.points,xmin,xmax,ymin,ymax);if(!exit)return [];
        const edge=exit.edge==='cold'?(c.axes.reverse?'right':'left'):exit.edge==='warm'?(c.axes.reverse?'left':'right'):exit.edge;
        return [{s:p.s,active:p.active,...exit,edge}];
      }):[];
      const hasLeft=ends.some(p=>p.edge==='left'),hasBottom=ends.some(p=>p.edge==='bottom');
      const left=(small?42:51)+(hasLeft?31:0),right=w-(showFamilyLabels?39:19),top=17,bottom=height-(c.axes.show_titles?45:24)-(hasBottom?15:0);
      const px=x=>left+(c.axes.reverse?(xmax-x):(x-xmin))*(right-left)/(xmax-xmin);const py=y=>bottom-(y-ymin)*(bottom-top)/(ymax-ymin);
      const inside=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=xmin-1e-7&&x<=xmax+1e-7&&y>=ymin-1e-7&&y<=ymax+1e-7;
      const linePath=arr=>arr.filter(p=>Number.isFinite(p[1])).map((p,i)=>`${i?'L':'M'}${round(px(p[0]),3)} ${round(py(p[1]),3)}`).join(' ');
      const line=(arr,color,width,style,opacity=1)=>`<path d="${linePath(arr)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash(style)}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
      const label=(x,y,value,color=col.axis,anchor='middle',size=small?10:11,opacity=1,weight=400)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-size="${size}" opacity="${opacity}" font-weight="${weight}">${esc(value)}</text>`;
      const circle=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
      let s=`<title>${esc(t(l,'Heizkennlinie'))}</title><defs><clipPath id="plot"><rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}"/></clipPath></defs>`;
      // Use requested spacing whenever labels fit; otherwise skip integer multiples of the requested tick step.
      const xs=ticks(xmin,xmax,c.axes.x_step*Math.max(1,Math.ceil((xmax-xmin)/c.axes.x_step/Math.max(2,Math.floor((right-left)/27)))));
      const ysTicks=ticks(ymin,ymax,c.axes.y_step*Math.max(1,Math.ceil((ymax-ymin)/c.axes.y_step/Math.max(2,Math.floor((bottom-top)/17)))));
      const grid=c.grid;
      for(const y of ysTicks){if(grid.enabled&&grid.horizontal)s+=svgLine(left,py(y),right,py(y),col.grid,grid.stroke_width,grid.opacity,grid.line_style);s+=label(left-8-(hasLeft?31:0),py(y)+3.5,fmtTick(fromC(y,u),l),col.axis,'end');}
      for(const x of xs){if(grid.enabled&&grid.vertical)s+=svgLine(px(x),top,px(x),bottom,col.grid,grid.stroke_width,grid.opacity*.75,grid.line_style);s+=label(px(x),bottom+16+(hasBottom?15:0),fmtTick(fromC(x,u),l));}
      s+=svgLine(left,bottom,right,bottom,col.axis,1,.28)+svgLine(left,top,left,bottom,col.axis,1,.20);
      if(c.axes.show_titles){s+=label((left+right)/2,height-6,`${t(l,'Außentemperatur')} · °${u}`,col.axis,'middle',small?10:12);s+=`<text transform="translate(10 ${(top+bottom)/2}) rotate(-90)" text-anchor="middle" fill="${col.axis}" font-size="${small?10:11}">${esc(t(l,'Vorlauftemperatur'))} · °${u}</text>`;}
      s+='<g clip-path="url(#plot)">';
      for(const f of families)s+=line(f.points,col.family,c.background_curves.stroke_width,c.background_curves.line_style,c.background_curves.opacity);
      if(c.limits.enabled)for(const v of lim)if(v!==null&&v>=ymin&&v<=ymax)s+=svgLine(left,py(v),right,py(v),col.limit,c.limits.stroke_width,.85,c.limits.line_style);
      if(active.length)s+=line(active,col.curve,c.curve.stroke_width,c.curve.line_style);s+='</g>';
      if(m&&active.length){const positions=m.slope!==undefined?ticks(xmin,xmax,10):m.points.map(p=>p.x);const pointXs=positions.filter((x,i,a)=>i===0||Math.abs(px(x)-px(a[i-1]))>=18);
        for(const x of pointXs){const y=m.fn(x);if(!inside(x,y))continue;if(c.show_curve_points)s+=circle(px(x),py(y),c.curve.point_size,col.curve);if(c.show_curve_values){const xx=px(x),atLeft=xx-left<10,atRight=right-xx<10;s+=label(xx+(atLeft?4:atRight?-4:0),py(y)+15>bottom-2?py(y)-8:py(y)+15,`${fmtTick(Math.round(fromC(y,u)),l)}°`,col.curve,atLeft?'start':atRight?'end':'middle',small?10:11);}}}
      if(showFamilyLabels){
        const font=small?10:11;
        for(const edge of ['right','left','top','bottom']){
          const horizontal=edge==='top'||edge==='bottom';
          const list=ends.filter(p=>p.edge===edge).map(p=>({...p,pos:horizontal?px(p.x):py(p.y)}));
          if(!list.length)continue;
          const half=Math.max(9,...list.map(p=>fmtTick(p.s,l).length*font*.31));
          const packed=spaceLabels(list,horizontal?left+half:top,horizontal?right-half:bottom,horizontal?2*half+5:font+2);
          for(const p of packed){
            const color=p.active?col.curve:col.family,opacity=p.active?1:c.background_curves.label_opacity;
            const x=px(p.x),y=py(p.y),pos=p.labelPos,shift=Math.abs(pos-p.pos)>2;
            // Top/bottom labels get their own row; side labels preserve the original look.
            const lx=horizontal?pos:edge==='right'?right+7:left-7;
            const ly=edge==='top'?top-5:edge==='bottom'?bottom+12:pos+3.5;
            const anchor=horizontal?'middle':edge==='right'?'start':'end';
            s+=`<g data-curve-slope="${p.s}" data-edge="${edge}" data-exit-x="${p.x}" data-exit-y="${p.y}">`;
            if(shift)s+=svgLine(x,y,horizontal?pos:edge==='right'?right+5:left-5,horizontal?(edge==='top'?top-3:bottom+3):pos,color,.7,opacity);
            s+=label(lx,ly,fmtTick(p.s,l),color,anchor,font,opacity,p.active?700:400)+'</g>';
          }
        }
      }
      // Marker group positions change without recreating the static curve or grid.
      const marker=(id,o,color)=>`<g id="${id}-guides" visibility="hidden"><line data-h stroke="${color}" stroke-width="${o.stroke_width}" stroke-dasharray="${dash(o.line_style)}" stroke-linecap="round"/><line data-v stroke="${color}" stroke-width="${o.stroke_width}" stroke-dasharray="${dash(o.line_style)}" stroke-linecap="round"/></g><g class="marker" id="${id}-marker" visibility="hidden"><title></title><circle r="${o.point_size}" fill="${color}"/></g>`;
      s+=marker('target',c.target,col.target)+marker('actual',c.actual,col.actual);
      svg.setAttribute('viewBox',`0 0 ${w} ${height}`);svg.setAttribute('height',String(height));svg.setAttribute('aria-label',t(l,'Heizkennlinie'));for(const marker of svg.querySelectorAll('.marker'))cancelAnimationFrame(marker._frame||0);svg.innerHTML=s;
      this._layout={px,py,inside,left,right,bottom,xmin,xmax};
    }
    _live(m,c,l,u,col,out,act,target){const svg=this.shadowRoot.querySelector('svg'),g=this._layout;if(!g)return;const notes=[];const ax=m&&act!==null?m.inverse(act):null;
      const update=(id,o,x,y,text)=>{
        const marker=svg.querySelector(`#${id}-marker`),guides=svg.querySelector(`#${id}-guides`);if(!marker||!guides)return;
        const show=o.enabled&&g.inside(x,y),old=marker.getAttribute('visibility')==='visible';marker.setAttribute('visibility',show?'visible':'hidden');guides.setAttribute('visibility',show?'visible':'hidden');guides.style.display=show?'':'none';
        if(!show){cancelAnimationFrame(marker._frame||0);marker._frame=0;marker._goal=null;marker._x=null;return;}
        marker.querySelector('title').textContent=text;const h=guides.querySelector('[data-h]'),v=guides.querySelector('[data-v]');h.setAttribute('visibility',o.horizontal?'visible':'hidden');v.setAttribute('visibility',o.vertical?'visible':'hidden');
        const paint=(xx,yy)=>{const px=g.px(xx),py=g.py(yy);marker._x=xx;marker.style.transform=`translate(${px}px, ${py}px)`;for(const [attr,val]of Object.entries({x1:g.left,y1:py,x2:px,y2:py}))h.setAttribute(attr,String(val));for(const [attr,val]of Object.entries({x1:px,y1:py,x2:px,y2:g.bottom}))v.setAttribute(attr,String(val));};
        if(marker._goal===x&&old)return;
        cancelAnimationFrame(marker._frame||0);marker._frame=0;marker._goal=x;
        const startX=marker._x;
        if(c.animation&&c.animation_ms>0&&old&&Number.isFinite(startX)&&Math.abs(startX-x)>1e-8&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
          const start=performance.now();const tick=now=>{if(!marker.isConnected||marker._goal!==x)return;const q=Math.min(1,(now-start)/c.animation_ms);const xx=startX+(x-startX)*(1-(1-q)**3);if(q>=1){paint(x,y);marker._frame=0;}else{const yy=m.fn(xx);if(!g.inside(xx,yy)){paint(x,y);marker._frame=0;return;}paint(xx,yy);marker._frame=requestAnimationFrame(tick);}};marker._frame=requestAnimationFrame(tick);
        }else paint(x,y);
      };
      update('target',c.target,out,target,`${t(l,'Sollpunkt')}: ${displayTemp(target,u,l)} / ${displayTemp(out,u,l)}`);update('actual',c.actual,ax,act,`${t(l,'Istpunkt')}: ${displayTemp(act,u,l)}`);
      if(!m)notes.push(t(l,'Keine gültige Heizkennlinie. Bitte Konfiguration und Entitäten prüfen.'));
      else{if(c.target.enabled){if(out===null&&c.outdoor_temperature)notes.push(t(l,'Außentemperatur nicht verfügbar.'));else if(out!==null&&!g.inside(out,target))notes.push(t(l,'Sollpunkt außerhalb des Diagramms.'));}if(c.actual.enabled){if(act===null&&c.flow_temperature)notes.push(t(l,'Vorlauf Ist nicht verfügbar.'));else if(act!==null&&ax===null)notes.push(t(l,'Istpunkt außerhalb der Kennlinie oder nicht eindeutig.'));else if(ax!==null&&!g.inside(ax,act))notes.push(t(l,'Istpunkt außerhalb des Diagramms.'));}}
      if(m?.fallbacks?.length){const names={slope:'Neigung',level:'Niveau',room_target:'Raum-Soll'};notes.push(`${t(l,'Ersatzwert aktiv')} (${t(l,'Entität fehlt oder ist ungültig')}): ${m.fallbacks.map(k=>t(l,names[k])).join(', ')}`);}
      // If the live markers coincide, show the target as a surrounding ring rather than hiding it behind the actual marker.
      const tc=svg.querySelector('#target-marker circle'),ac=svg.querySelector('#actual-marker circle');
      if(tc&&ac){const same=c.target.enabled&&c.actual.enabled&&g.inside(out,target)&&g.inside(ax,act)&&Math.hypot(g.px(out)-g.px(ax),g.py(target)-g.py(act))<Math.min(c.target.point_size,c.actual.point_size)*.8;
        tc.setAttribute('r',String(same?Math.max(c.target.point_size,c.actual.point_size)+2:c.target.point_size));tc.setAttribute('fill',same?'none':col.target);tc.setAttribute('stroke',same?col.target:'none');tc.setAttribute('stroke-width',same?'1.8':'0');}
      const value=(k,v,color='',live=false,tooltip='')=>`<div class="value${live?' live':''}" ${tooltip?`title="${esc(tooltip)}"`:''}><small ${live&&color?`style="color:${color}"`:''}>${esc(t(l,k))}</small><strong ${color?`style="color:${color}"`:''}>${esc(v)}</strong></div>`;
      const setBlock=(selector,show,html)=>{const el=this.shadowRoot.querySelector(selector);el.hidden=!show;if(el.innerHTML!==html)el.innerHTML=html;};
      const summary=this.shadowRoot.querySelector('.summary');summary.classList.toggle('expanded',c.show_summary&&c.show_flow_values);
      setBlock('.summary',c.show_summary||c.show_flow_values,(c.show_summary?value('Außentemperatur',displayTemp(out,u,l)):'')+(c.show_flow_values?value('Vorlauf Soll',displayTemp(target,u,l),col.target,true,t(l,'Vorlauf Soll (Kennlinie)'))+value('Vorlauf Ist',displayTemp(act,u,l),col.actual,true):'')+(c.show_summary?value('Abweichung',displayDelta(act===null||target===null?null:act-target,u,l)):''));
      setBlock('.parameters',c.show_parameters&&m?.slope!==undefined,m?.slope!==undefined?value('Neigung',fmtTick(m.slope,l),col.curve)+value('Niveau',displayDelta(m.level,u,l))+value('Raum-Soll',displayTemp(m.room,u,l)):'');
      const note=this.shadowRoot.querySelector('.note');note.hidden=!notes.length;const text=notes.join(' · ');if(note.textContent!==text)note.textContent=text;
    }
  }
  class HeatingCurveMonitorEditor extends HTMLElement {
    constructor(){super();this.attachShadow({mode:'open'});this._raw={type:`custom:${TYPE}`};this._h=null;this._opened=new Set(['general','entities']);this._rendered=false;this._lang='';this._entitySig='';this._themeSig='';this._internal=false;}
    connectedCallback(){this._render();}
    setConfig(input){const next=normalizeParameterInputs(copy(input||{}));if(JSON.stringify(next)===JSON.stringify(this._raw)&&this._rendered)return;this._raw=next;this._render();}
    set hass(h){this._h=h;const c=config(this._raw),l=lang(h,c),sig=Object.keys(h?.states||{}).filter(x=>/^(sensor|number|input_number|climate)\./.test(x)).join('|');const themeSig=String(h?.themes?.darkMode);if(l!==this._lang||sig!==this._entitySig||themeSig!==this._themeSig){this._entitySig=sig;this._themeSig=themeSig;if(this.isConnected&&!this.shadowRoot.activeElement)this._render();}for(const el of this.shadowRoot.querySelectorAll('ha-entity-picker'))el.hass=h;}
    _change(path,value,remove=false){const n=normalizeParameterInputs(copy(this._raw)),keys=path.split('.');let obj=n;for(const k of keys.slice(0,-1)){if(!isObj(obj[k]))obj[k]={};obj=obj[k];}if(remove)delete obj[keys.at(-1)];else obj[keys.at(-1)]=value;this._emit(n);}
    _emit(n){n.type=`custom:${TYPE}`;this._raw=n;this._render();this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:copy(n)},bubbles:true,composed:true}));}
    _setPoints(points){const n=copy(this._raw);if(!isObj(n.curve))n.curve={};n.curve={...n.curve,mode:config(n).curve.mode,points};this._emit(n);}
    _render(){if(!this.isConnected)return;const c=config(this._raw),l=lang(this._h,c),tr=k=>t(l,k);this._lang=l;const r=this.shadowRoot;
      const val=path=>path.split('.').reduce((o,k)=>o?.[k],c);const attr=(s)=>esc(s);const wrap=(label,content)=>`<label class="field"><span>${esc(tr(label))}</span>${content}</label>`;
      const text=(path,label,options={})=>wrap(label,`<input data-path="${path}" ${options.ref?'data-ref="true" list="entity-list"':''} type="text" autocomplete="off" value="${attr(val(path))}" placeholder="${attr(options.ref?tr('Entität oder Festwert'):'')}"/>`);
      const number=(path,label,min,max,step=1,mult=1)=>wrap(label,`<input data-path="${path}" data-mult="${mult}" type="number" min="${min}" max="${max}" step="${step}" value="${attr(round(Number(val(path))*mult,4))}"/>`);
      const optionalNumber=(path,label,min,max,step=1,placeholder='Leer = kein Ersatzwert')=>wrap(label,`<input data-path="${path}" data-optional="true" type="number" min="${min}" max="${max}" step="${step}" value="${attr(finite(val(path))??'')}" placeholder="${attr(tr(placeholder))}"/>`);
      const check=(path,label)=>`<label class="check"><input type="checkbox" data-path="${path}" ${val(path)?'checked':''}/><span>${esc(tr(label))}</span></label>`;
      const select=(path,label,opts)=>wrap(label,`<select data-path="${path}">${opts.map(([v,k])=>`<option value="${attr(v)}" ${String(val(path))===v?'selected':''}>${esc(tr(k))}</option>`).join('')}</select>`);
      const color=(path,label,fallback)=>{const v=val(path),th=c.theme==='dark'||c.theme==='light'?c.theme:this._h?.themes?.darkMode?'dark':'light',p=palettes[th];return `<div class="color"><span>${esc(tr(label))}</span><div><input aria-label="${attr(tr(label))}" type="color" data-path="${path}" value="${validColor(v,p[fallback])}"/><button type="button" class="small" data-reset="${path}">${esc(tr('Theme-Farbe'))}${v?'':' ✓'}</button></div></div>`;};
      const lineStyle=path=>select(path,'Linienart',[['solid','Durchgezogen'],['dashed','Gestrichelt'],['dotted','Gepunktet']]);
      const lineFields=(path,key)=>color(`${path}.color`,'Farbe',key)+number(`${path}.stroke_width`,'Linienstärke',.2,8,.1)+lineStyle(`${path}.line_style`);
      const section=(id,title,body)=>`<details data-section="${id}" ${this._opened.has(id)?'open':''}><summary>${esc(tr(title))}</summary><div class="fields">${body}</div></details>`;
      const entity=(path,label)=>{if(customElements.get('ha-entity-picker')&&this._h)return `<div class="field"><span>${esc(tr(label))}</span><ha-entity-picker data-entity="${path}"></ha-entity-picker></div>`;return text(path,label,{ref:true});};
      const param=(key,label,min,max,step)=>`<div class="param-editor"><strong>${esc(tr(label))}</strong>${entity(`curve.${key}_entity`,'Entität (optional)')}${optionalNumber(`curve.${key}`,'Festwert / Ersatzwert',min,max,step)}</div>`;
      const modelValue=c.curve.mode==='calculated'?c.curve.model:c.curve.mode;
      const modelPicker=wrap('Berechnungsmodell',`<select data-model>${[['viessmann','Viessmann (Näherung)'],['linear','Linear (Universal)'],['manual','Manuelle Stützpunkte'],['sensor','Sensorbasierte Stützpunkte']].map(([v,k])=>`<option value="${v}" ${v===modelValue?'selected':''}>${esc(tr(k))}</option>`).join('')}</select>`);
      const pointArr=Array.isArray(c.curve.points)?c.curve.points.map(p=>({outdoor:p?.outdoor,flow:p?.flow})):Object.entries(c.curve.points||{}).map(([outdoor,flow])=>({outdoor,flow}));pointArr.sort((a,b)=>Number(b.outdoor)-Number(a.outdoor));
      const pointsUI=`<div class="point-editor"><small>${esc(tr('Stützpunkte (Außen °C → Vorlauf °C oder Entität)'))}</small>${pointArr.map((p,i)=>`<div class="point-row"><input aria-label="${attr(tr('Außentemperatur'))}" data-point-x="${i}" type="number" step="0.1" value="${attr(p.outdoor)}"/><input aria-label="${attr(tr('Vorlauftemperatur'))}" data-point-y="${i}" type="text" autocomplete="off" list="entity-list" value="${attr(p.flow)}"/><button type="button" data-remove="${i}" aria-label="${attr(tr('Entfernen'))}">×</button></div>`).join('')}<button type="button" data-add>＋ ${esc(tr('Stützpunkt hinzufügen'))}</button><small>${esc(tr('Neue Stützpunkte müssen unterschiedliche Außentemperaturen besitzen.'))}</small></div>`;
      const pointSection=(id,label)=>section(id,label,check(`${id}.enabled`,'Anzeigen')+color(`${id}.color`,'Farbe',id)+number(`${id}.point_size`,'Punktgröße',1,16,.5)+check(`${id}.horizontal`,'Horizontale Hilfslinie')+check(`${id}.vertical`,'Vertikale Hilfslinie')+number(`${id}.stroke_width`,'Linienstärke',.2,8,.1)+lineStyle(`${id}.line_style`));
      r.innerHTML=`<style>:host{display:block;color:var(--primary-text-color,#333);font-family:inherit;font-size:14px;min-width:0}*{box-sizing:border-box}details{border:1px solid var(--divider-color,#8885);border-radius:8px;margin:0 0 9px;background:var(--card-background-color,transparent);overflow:hidden}summary{cursor:pointer;padding:12px;font-weight:600;user-select:none;list-style-position:inside}details[open] summary{border-bottom:1px solid var(--divider-color,#8885)}.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:12px;padding:12px}.field,.color{display:flex;flex-direction:column;gap:4px;min-width:0}.field span,.color span{font-size:12px;color:var(--secondary-text-color,#888)}input:not([type=checkbox]),select,button{font:inherit;color:var(--primary-text-color,#333);min-width:0;background:var(--input-fill-color,var(--secondary-background-color,transparent));border:1px solid var(--divider-color,#8886);border-radius:6px;padding:8px;width:100%;outline-offset:2px;min-height:36px}input[type=color]{padding:3px;flex:0 0 42px;cursor:pointer}select option{background:var(--card-background-color,#fff);color:var(--primary-text-color,#333)}button{cursor:pointer;background:transparent;color:var(--primary-color,inherit)}button:hover{background:var(--secondary-background-color,#8881)}.check{display:flex;align-items:center;gap:8px;min-height:36px;cursor:pointer;font-size:13px}.check input{accent-color:var(--primary-color,#039be5);width:18px;height:18px;flex-shrink:0}.color div{display:flex;align-items:center;gap:6px}.small{font-size:11px;padding:4px}.point-editor{grid-column:1/-1;display:grid;gap:6px}.point-row{display:grid;grid-template-columns:minmax(65px,1fr) minmax(100px,3fr) 36px;gap:5px}.point-row button{padding:0;font-size:22px}.param-editor{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));gap:7px 12px;border-top:1px solid var(--divider-color,#8883);padding-top:10px}.param-editor strong{grid-column:1/-1;font-size:13px;font-weight:600}.hint,small{font-size:12px;line-height:1.45;color:var(--secondary-text-color,#888)}.hint{margin:8px 0 12px}.full{grid-column:1/-1}ha-entity-picker{width:100%;min-width:0}</style>
      <p class="hint">${esc(tr('Aktuelle Werte werden nur gelesen. Festwerte und Achsgrenzen sind in °C bzw. K.'))}</p>
      <datalist id="entity-list">${Object.keys(this._h?.states||{}).filter(x=>/^(sensor|number|input_number|climate)\./.test(x)).map(e=>`<option value="${attr(e)}"></option>`).join('')}</datalist>
      ${section('general','Allgemein',text('title','Titel')+select('language','Sprache',[['auto','Automatisch'],['de','Deutsch'],['en','English'],['fr','Français'],['es','Español'],['it','Italiano']])+select('theme','Theme',[['auto','Automatisch'],['light','Hell'],['dark','Dunkel']])+select('unit','Einheit',[['auto','Automatisch'],['C','°C'],['F','°F']])+number('height','Diagrammhöhe (px)',180,800,10)+check('show_title','Titel anzeigen')+number('title_font_size','Schriftgröße Titel (px)',12,30,1)+select('title_font_weight','Schriftgewicht Titel',[['400','Normal'],['500','Mittel'],['700','Fett']])+check('show_flow_values','Soll- und Ist-Vorlauf anzeigen')+check('show_summary','Außen und Abweichung anzeigen')+check('show_parameters','Heizparameter anzeigen'))}
      ${section('entities','Entitäten und Berechnung',entity('outdoor_temperature','Außentemperatur')+entity('flow_temperature','Vorlauf Ist')+modelPicker+(c.curve.mode==='calculated'?`<small class="full">${esc(tr('Entität hat Vorrang. Ein eingetragener Festwert wird bei fehlender oder ungültiger Entität als Ersatz verwendet. Ohne Ersatzwert wird keine falsche Kennlinie angezeigt.'))}</small>`+param('slope','Neigung',0,10,.01)+param('level','Niveau',-100,100,.1)+param('room_target','Raum-Soll',-50,100,.1):pointsUI))}
      ${section('axes','Achsen',number('axes.outdoor_min','Außen Minimum (°C)',-150,149,1)+number('axes.outdoor_max','Außen Maximum (°C)',-149,150,1)+check('axes.reverse','Kalt rechts')+number('axes.x_step','X-Rasterabstand',.1,100,.5)+number('axes.y_step','Y-Rasterabstand',.1,100,.5)+check('axes.flow_auto','Automatische Y-Skalierung')+number('axes.flow_min','Vorlauf Minimum (°C)',-100,299,1)+number('axes.flow_max','Vorlauf Maximum (°C)',-99,300,1)+check('axes.show_titles','Achsentitel anzeigen')+color('axes.text_color','Achsenfarbe','axis'))}
      ${section('curve','Aktive Kennlinie',lineFields('curve','curve')+number('curve.point_size','Punktgröße',1,16,.5)+check('show_curve_points','Stützpunkte anzeigen')+check('show_curve_values','Temperaturbeschriftungen anzeigen'))}
      ${section('family','Kennlinienfeld',(c.curve.mode==='calculated'?'':`<small class="full">${esc(tr('Kennlinienfeld nur für berechnete Modelle.'))}</small>`)+check('background_curves.enabled','Anzeigen')+number('background_curves.above','Kurven oberhalb',0,5)+number('background_curves.below','Kurven unterhalb',0,5)+number('background_curves.step','Schrittweite der Neigung',.01,2,.05)+lineFields('background_curves','family')+number('background_curves.opacity','Deckkraft (%)',0,100,1,100)+check('background_curves.show_labels','Neigung am Diagrammrand beschriften')+number('background_curves.label_opacity','Beschriftungsdeckkraft (%)',0,100,1,100))}
      ${section('grid','Gitter',check('grid.enabled','Anzeigen')+check('grid.horizontal','Horizontal')+check('grid.vertical','Vertikal')+lineFields('grid','grid')+number('grid.opacity','Deckkraft (%)',0,100,1,100))}
      ${pointSection('target','Sollpunkt')}${pointSection('actual','Istpunkt')}
      ${section('limits','Vorlaufgrenzen',check('limits.enabled','Anzeigen')+text('limits.min','Minimum',{ref:true})+text('limits.max','Maximum',{ref:true})+lineFields('limits','limit'))}
      ${section('appearance','Hintergrund und Rahmen',color('background_color','Hintergrundfarbe','background')+number('background_opacity','Hintergrunddeckkraft (%)',0,100)+color('border_color','Rahmenfarbe','border')+number('border_opacity','Rahmendeckkraft (%)',0,100)+number('border_width','Rahmenstärke',0,8,.5)+number('border_radius','Eckenradius',0,50)+check('show_shadow','Schatten anzeigen')+color('shadow_color','Schattenfarbe','shadow')+optionalNumber('shadow_opacity','Schattendeckkraft (%)',0,100,1,'Leer = automatisch')+number('shadow_blur','Schattenunschärfe (px)',0,40,1)+number('shadow_spread','Schattenausdehnung (px)',-10,20,1)+number('shadow_x','Schatten X (px)',-20,20,1)+number('shadow_y','Schatten Y (px)',-20,20,1)+`<button type="button" data-all-colors>${esc(tr('Standardfarben'))}</button><button type="button" data-reset-style>${esc(tr('Standard-Kartenstil'))}</button>`)}
      ${section('live','Live-Verhalten',check('animation','Punktanimation')+number('animation_ms','Animationsdauer (ms)',0,2000,50)+number('refresh_interval','Zusätzliche Aktualisierung (s, 0 = aus)',0,3600,1))}`;
      for(const d of r.querySelectorAll('details'))d.addEventListener('toggle',()=>{if(d.open)this._opened.add(d.dataset.section);else this._opened.delete(d.dataset.section);});
      for(const el of r.querySelectorAll('[data-path]'))el.addEventListener('change',()=>{let value=el.type==='checkbox'?el.checked:el.value;if(el.type==='number'){const n=finite(value);if(n===null){if(el.dataset.optional){this._change(el.dataset.path,'');return;}this._render();return;}value=clamp(n,+el.min,+el.max)/+(el.dataset.mult||1);}else if(el.dataset.ref)value=el.dataset.path.endsWith('_entity')?value.trim():finite(value)??value.trim();this._change(el.dataset.path,value);});
      for(const el of r.querySelectorAll('[data-reset]'))el.addEventListener('click',()=>this._change(el.dataset.reset,'',true));
      r.querySelector('[data-all-colors]').addEventListener('click',()=>{const n=copy(this._raw);for(const k of ['background_color','border_color','shadow_color'])delete n[k];for(const k of ['curve','target','actual','grid','limits','background_curves'])if(isObj(n[k]))delete n[k].color;if(isObj(n.axes))delete n.axes.text_color;this._emit(n);});
      r.querySelector('[data-reset-style]').addEventListener('click',()=>{const n=copy(this._raw);for(const k of ['background_color','background_opacity','border_color','border_opacity','border_width','border_radius','show_shadow','shadow_color','shadow_opacity','shadow_blur','shadow_spread','shadow_x','shadow_y','title_font_size','title_font_weight'])delete n[k];this._emit(n);});
      for(const el of r.querySelectorAll('[data-entity]')){el.hass=this._h;el.value=String(val(el.dataset.entity)||'');el.includeDomains=['sensor','number','input_number'];el.allowCustomEntity=true;el.addEventListener('value-changed',ev=>{ev.stopPropagation();const v=ev.detail?.value||'';if(v!==val(el.dataset.entity))this._change(el.dataset.entity,v);});}
      r.querySelector('[data-model]').addEventListener('change',ev=>{const n=copy(this._raw),v=ev.target.value;n.curve={...c.curve,mode:v==='manual'||v==='sensor'?v:'calculated'};if(n.curve.mode==='calculated')n.curve.model=v;this._emit(n);});
      for(const el of r.querySelectorAll('[data-point-x],[data-point-y]'))el.addEventListener('change',()=>{const i=Number(el.dataset.pointX??el.dataset.pointY),p=pointArr[i],v=finite(el.value);if(el.dataset.pointX!==undefined){if(v===null||pointArr.some((x,j)=>j!==i&&finite(x.outdoor)===v)){this._render();return;}p.outdoor=v;}else p.flow=v??el.value.trim();this._setPoints(pointArr);});
      for(const el of r.querySelectorAll('[data-remove]'))el.addEventListener('click',()=>{pointArr.splice(Number(el.dataset.remove),1);this._setPoints(pointArr);});
      r.querySelector('[data-add]')?.addEventListener('click',()=>{let x=20;while(pointArr.some(p=>finite(p.outdoor)===x))x-=10;pointArr.push({outdoor:x,flow:c.curve.mode==='sensor'?'':30});this._setPoints(pointArr);});
      this._rendered=true;
    }
  }
  if(!customElements.get(EDITOR))customElements.define(EDITOR,HeatingCurveMonitorEditor);
  if(!customElements.get(TYPE))customElements.define(TYPE,HeatingCurveMonitorCard);
  window.customCards=window.customCards||[];
  if(!window.customCards.some(card=>card.type===TYPE))window.customCards.push({type:TYPE,name:'HA Heating Curve Monitor Card',description:'Live heating curve, independent target and actual points, configurable curve family.',preview:true});
  console.info(`%c HA HEATING CURVE MONITOR CARD %c ${VERSION} `,'background:#d93616;color:white;font-weight:bold;','background:#444;color:white;');
})();
