const assert = require('node:assert/strict');
const {config,calculate,displayCurveValue,calculatedPoints,resolve,normalizePoints,interpolate,inversePoints,inverseCalculated,familySlopes,curveExit,spaceLabels,buildModel,toC,fromC}=require('../ha-heating-curve-monitor-card.js');
let tests=0;
function test(name, fn){fn(); tests++;console.log('PASS '+name);}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const xs=[20,10,0,-10,-20,-30];
for(const [s,expected] of [[.5,[24,30,35,39,44,49]],[.7,[24,33,40,46,52,59]],[.8,[24,34,42,49,56,64]],[1,[24,36,46,55,64,74]]]){
  xs.forEach((x,i)=>test(`ViCare s=${s}, outside=${x}`,()=>assert.equal(Math.round(calculate(x,s,4,20)),expected[i])));
}
// Additional rounded anchors confirmed by the author in the live ViCare comparison.
xs.forEach((x,i)=>test(`ViCare s=0.7, level=3, outside=${x}`,()=>assert.equal(displayCurveValue(x,.7,3,20,'viessmann'),[23,32,39,45,51,58][i])));
test('Linear formula',()=>assert.deepEqual(xs.map(x=>Math.round(calculate(x,.7,4,20,'linear'))),[24,31,38,45,52,59]));
test('Level shifts whole curve by same delta',()=>xs.forEach(x=>close(calculate(x,.7,7,20)-calculate(x,.7,4,20),3)));
test('Round-trip inverse: both models',()=>{for(const model of ['linear','viessmann'])for(let x=-30;x<=20;x+=.5){const fn=z=>calculate(z,.7,4,20,model);close(inverseCalculated(fn,fn(x),-30,20),x);}});
test('Inverse rejects unavailable intersections',()=>{const fn=x=>calculate(x,.7,4,20);assert.equal(inverseCalculated(fn,10,-30,20),null);assert.equal(inverseCalculated(fn,90,-30,20),null);assert.equal(inverseCalculated(()=>30,30,-30,20),null);});
test('Family settings',()=>{assert.deepEqual(familySlopes(.7,{above:3,below:3,step:.2}),[.1,.3,.5,.9,1.1,1.3]);assert.deepEqual(familySlopes(.2,{above:1,below:5,step:.2}),[.4]);});
test('Unknown is not a fallback or zero',()=>{assert.equal(resolve({states:{'sensor.bad':{state:'unavailable'}}},'sensor.bad'),null);assert.equal(resolve({},''),null);assert.equal(resolve({},0),0);assert.equal(resolve({},'0'),0);});
test('Fahrenheit and temperature differences',()=>{close(toC(68,'°F'),20);close(toC(7.2,'°F',true),4);close(fromC(20,'F'),68);close(fromC(4,'F',true),7.2);const h={states:{'sensor.f':{state:'68',attributes:{unit_of_measurement:'°F'}},'number.level':{state:'7.2',attributes:{unit_of_measurement:'°F'}}}};close(resolve(h,'sensor.f'),20);close(resolve(h,'number.level','delta'),4);});
test('Manual curve and reverse interpolation',()=>{const p=normalizePoints({20:24,10:33,0:40},{});close(interpolate(p,5),36.5);close(inversePoints(p,36.5),5);assert.equal(interpolate(p,-1),null);assert.equal(inversePoints(p,100),null);});
test('Ambiguous plateaus and non-monotone curves',()=>{assert.equal(inversePoints(normalizePoints({20:30,10:30,0:40},{}),30),null);assert.equal(inversePoints(normalizePoints({20:20,10:40,0:20},{}),30),null);close(inversePoints(normalizePoints({20:20,10:30,0:40},{}),30),10);});
test('Sensor points are rejected if unavailable',()=>{assert.equal(normalizePoints({0:'sensor.missing',10:30},{}),null);assert.equal(normalizePoints([{outdoor:0,flow:30},{outdoor:0,flow:35}],{}),null);});
test('Calculated model refuses invalid sensor value',()=>{assert.equal(buildModel(config({curve:{slope:'number.missing'}}),{}),null);});
test('Live point logic independent',()=>{const c=config({curve:{slope:.7,level:4,room_target:20}});const m=buildModel(c,{});const y=m.fn(3);assert.ok(y>37&&y<39);const x=m.inverse(30);assert.ok(x>10);close(m.fn(x),30);});
test('Sanitized ranges and defaults',()=>{const c=config({axes:{outdoor_min:20,outdoor_max:-30},background_curves:{above:99,below:-3}});assert.equal(c.axes.outdoor_min,-30);assert.equal(c.axes.outdoor_max,20);assert.equal(c.background_curves.above,5);assert.equal(c.background_curves.below,0);assert.equal(c.actual.horizontal,false);assert.equal(c.target.horizontal,true);});
test('Old combined entity syntax is not migrated',()=>{const c=config({curve:{slope:'number.s',level:'number.l',room_target:'number.r'}});assert.equal(c.curve.slope_entity,'');assert.equal(c.curve.slope,'number.s');const h={states:{'number.s':{state:'0.7'},'number.l':{state:'4'},'number.r':{state:'20'}}};assert.equal(buildModel(c,h),null);});
test('Only the new configuration type is accepted',()=>{assert.equal(config().type,'custom:ha-heating-curve-monitor-card');assert.equal(config({type:'custom:ha-heating-curve-monitor-card'}).type,'custom:ha-heating-curve-monitor-card');assert.throws(()=>config({type:'custom:ha-heating-curve-card'}),/Unsupported card type/);});
test('Explicit entity plus fallback, live values take priority',()=>{const c=config({curve:{slope_entity:'number.s',slope:.7,level_entity:'number.l',level:4,room_target_entity:'number.r',room_target:20}});const h={states:{'number.s':{state:'0.8'},'number.l':{state:'5'},'number.r':{state:'21'}}};const m=buildModel(c,h);close(m.slope,.8);close(m.level,5);close(m.room,21);assert.deepEqual(m.fallbacks,[]);});
test('Explicit fallbacks with missing, invalid, and unavailable entities',()=>{const c=config({curve:{slope_entity:'number.s',slope:.7,level_entity:'number.l',level:0,room_target_entity:'number.r',room_target:20}});const h={states:{'number.s':{state:'-2'},'number.l':{state:'unavailable'}}};const m=buildModel(c,h);close(m.slope,.7);close(m.level,0);close(m.room,20);assert.deepEqual(m.fallbacks,['slope','level','room_target']);});
test('Entity without explicit fallback does not invent defaults',()=>{const c=config({curve:{slope_entity:'number.s'}});assert.equal(c.curve.slope,'');assert.equal(buildModel(c,{}),null);});
test('Mixed fixed and live values, with Fahrenheit entity units',()=>{const c=config({curve:{slope:.7,level_entity:'number.l',room_target_entity:'number.r'}});const h={states:{'number.l':{state:'7.2',attributes:{unit_of_measurement:'°F'}},'number.r':{state:'68',attributes:{unit_of_measurement:'°F'}}}};const m=buildModel(c,h);close(m.slope,.7);close(m.level,4);close(m.room,20);});
test('Default Apex-style frame and live values',()=>{const c=config();assert.equal(c.border_width,1);assert.equal(c.border_radius,14);assert.equal(c.background_opacity,0);assert.equal(c.shadow_blur,6);assert.equal(c.shadow_opacity,'');assert.equal(c.show_flow_values,true);assert.equal(c.show_summary,false);});
test('ViCare display anchors are exact whole temperatures, at fixed outdoor values',()=>{for(const [s,expected] of [[.5,[24,30,35,39,44,49]],[.7,[24,33,40,46,52,59]],[.8,[24,34,42,49,56,64]],[1,[24,36,46,55,64,74]]]){const m=buildModel(config({curve:{slope:s,level:4,room_target:20}}),{});xs.forEach((x,i)=>assert.equal(m.fn(x),expected[i]));}});
test('39.9 actual is left of the 40 degree anchor at outdoor zero',()=>{const m=buildModel(config({curve:{slope:.7,level:4,room_target:20}}),{});close(m.fn(0),40);close(m.inverse(39.9),1/7);close(m.fn(m.inverse(39.9)),39.9);close(m.fn(3.7),37.41);});
test('Displayed models round-trip with no rounding between anchors',()=>{for(const model of ['linear','viessmann']){const m=buildModel(config({curve:{model,slope:.7,level:4,room_target:20}}),{});for(let x=-30;x<=20;x+=.137){close(m.inverse(m.fn(x)),x);}}});
test('Linear stays exactly linear even with fractional anchors',()=>{close(displayCurveValue(0,.71,4.2,20,'linear'),38.4);close(displayCurveValue(3.7,.71,4.2,20,'linear'),35.773);});
test('Nonstandard axis boundaries preserve fixed anchor positions',()=>{const m=buildModel(config({axes:{outdoor_min:-25,outdoor_max:17},curve:{slope:.7,level:4,room_target:20}}),{});assert.deepEqual(m.points.map(p=>p.x),[-25,-20,-10,0,10,17]);close(m.fn(0),40);close(m.fn(17),26.7);close(m.inverse(26.7),17);});
test('Rounded plateaus reject ambiguous inverse',()=>{const m=buildModel(config({curve:{slope:0,level:4,room_target:20}}),{});assert.equal(m.inverse(24),null);});
test('Zero to ten neighbors, plus active curve',()=>{const c=config({background_curves:{above:5,below:5,step:.2}});assert.equal(familySlopes(1.3,c.background_curves).length,10);assert.equal(familySlopes(1.3,{above:0,below:0,step:.2}).length,0);});
test('Curve exit at cold side when end is visible',()=>assert.deepEqual(curveExit([[-30,59],[0,40],[20,24]],-30,20,0,80),{x:-30,y:59,edge:'cold'}));
test('Curve exit at top is an exact segment intersection',()=>assert.deepEqual(curveExit([[-30,100],[-20,60],[20,24]],-30,20,0,80),{x:-25,y:80,edge:'top'}));
test('Curve exit at bottom uses actual intersection',()=>assert.deepEqual(curveExit([[-30,-20],[-10,20],[20,30]],-30,20,0,80),{x:-20,y:0,edge:'bottom'}));
test('Entirely invisible curves and isolated touches have no label',()=>{assert.equal(curveExit([[-30,100],[20,90]],-30,20,0,80),null);assert.equal(curveExit([[-30,100],[20,80]],-30,20,0,80),null);});
test('Curve crossing both bounds chooses cold-facing exit',()=>assert.deepEqual(curveExit([[-30,100],[20,-100]],-30,20,0,80),{x:-25,y:80,edge:'top'}));
test('Flat curve on plot edge uses cold endpoint',()=>assert.deepEqual(curveExit([[-30,80],[20,80]],-30,20,0,80),{x:-30,y:80,edge:'cold'}));
test('Crowded edge labels fit within bounds',()=>{const p=spaceLabels([{pos:95},{pos:96},{pos:98}],0,100,14);assert.deepEqual(p.map(x=>x.labelPos),[72,86,100]);});
test('Label spacing shrinks only when available room is exhausted',()=>assert.deepEqual(spaceLabels([{pos:9},{pos:9},{pos:9}],0,10,14).map(x=>x.labelPos),[0,5,10]));
console.log(`\n${tests}/${tests} tests passed`);
