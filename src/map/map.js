let view={x:494,y:249,zoom:1};
const coastColor='#f2e8cc',water='#bdd9d9';
const entityNames={'Achaemenid Empire':['Achaemenid Empire','شاهنشاهی هخامنشی'],'Meroe':['Meroë','مروئه'],'Greek city-states':['Greek city-states','دولت‌شهرهای یونان'],'Saba':['Saba','سبا'],'Magadha':['Magadha','مگده']};
for(const [en,fa] of Object.entries(DATA.mapnames))entityNames[en]=[en,fa];
const siteVisible=p=>year>=p.start&&year<=(p.end??LAST);
const geoPath=geometry=>{
 const lines={Polygon:()=>geometry.coordinates,MultiPolygon:()=>geometry.coordinates.flat(),LineString:()=>[geometry.coordinates],MultiLineString:()=>geometry.coordinates}[geometry.type]();
 return lines.map(line=>line.map(([x,y],i)=>(i?'L':'M')+coords.x(x).toFixed(1)+' '+coords.y(y).toFixed(1)).join('')+(geometry.type.includes('Polygon')?'Z':'')).join('')
};
const mapPaths=Object.fromEntries(Object.entries(GEO).map(([k,fc])=>[k,fc.features.map(f=>({name:f.properties.NAME,path:geoPath(f.geometry),geometry:f.geometry}))]));
const paths=(layer,attrs)=>mapPaths[layer].map(f=>'<path d="'+f.path+'" '+attrs+'/>').join('');
const mapLabel=(x,y,label,cls)=>'<text class="'+cls+'" x="'+coords.x(x)+'" y="'+coords.y(y)+'" text-anchor="middle">'+label+'</text>';
function placeFocus(id){if(!id)return;focusPlace=id;const [x,y]=byId[id].coord;view.x=coords.x(x);view.y=coords.y(y)}
const territorialMaps=DATA.snapshots.filter(snapshot=>mapPaths[snapshot.geometry]?.length)
 .sort((a,b)=>a.year-b.year);
function nearestTerritorialMap(selectedYear){
 let nearest=null;
 for(const snapshot of territorialMaps){
  if(!inside(selectedYear,snapshot.valid))continue;
  if(!nearest||Math.abs(snapshot.year-selectedYear)<Math.abs(nearest.year-selectedYear))nearest=snapshot;
 }
 return nearest;
}
const politicalPalette=['#b08c54','#926da4','#b98169','#6d8baf','#6c9c96','#aa9a57'];
function territoryColor(name,ref){
 if(name===ref.primary)return byId['period-'+ref.period].color;
 let hash=0;for(const c of name)hash=(hash*31+c.charCodeAt(0))>>>0;
 return politicalPalette[hash%politicalPalette.length];
}
const realmPeriods={'Achaemenid Empire':'acha','Elam':'elam','Empire of Alexander':'mac','Seleucid Kingdom':'seleucid','Parthia':'arsacid','Parthian Empire':'arsacid','Sasanian Empire':'sasanian','Umayyad Caliphate':'umayyad','Abbasid Caliphate':'abbasid','Samanid Empire':'saman','Saffarids':'saffar','Buyid Emirate':'buyid','Buwayhid Emirates':'buyid','Ghaznavid Emirate':'ghaz','Seljuk Empire':'seljuk','Khwarazmian dynasty':'khwar','Ilkhanate':'ilkhan','Timurid Empire':'timur','Timurid Emirates':'timur','Emirate of the White Sheep Turks':'aq','Safavid Empire':'safavid'};
const entityLabel=name=>entityNames[name]||[name,name];
function labelPosition(geometry){
 const rings=geometry.type==='Polygon'?[geometry.coordinates[0]]:geometry.type==='MultiPolygon'?geometry.coordinates.map(p=>p[0]):[];
 let best=null,area=0;
 for(const ring of rings){let twice=0,x=0,y=0;for(let i=0;i<ring.length-1;i++){const a=ring[i],b=ring[i+1],d=a[0]*b[1]-b[0]*a[1];twice+=d;x+=(a[0]+b[0])*d;y+=(a[1]+b[1])*d}if(Math.abs(twice)>area){area=Math.abs(twice);best=[x/(3*twice),y/(3*twice)]}}
 return best;
}
function renderMap(){
 const map=$('map'),w=Math.max(1,map.clientWidth),h=Math.max(1,map.clientHeight);
 const box=map.getBoundingClientRect(),hud=$('hud').getBoundingClientRect(),timeline=$('timePane').getBoundingClientRect(),context=$('contextPane').getBoundingClientRect();
 const compact=matchMedia('(max-width:800px)').matches;
 const inspector=$('modal');const dockOpen=inspector.open&&inspector.classList.contains('record-dock');
 const dock=dockOpen?inspector.getBoundingClientRect():context;
 const rightDock=lang!=='fa';
 const left=compact?10:(rightDock?15:Math.max(15,dock.right-box.left+10));
 const right=compact?w-10:(rightDock?Math.min(w-15,dock.left-box.left-10):w-15);
 const top=clamp(hud.bottom-box.top+35,0,h-80);
 const bottom=clamp((compact?Math.min(timeline.top-38,context.top,dockOpen?dock.top:Infinity):timeline.top-38)-box.top,top+45,h);
 const safeW=Math.max(120,right-left),safeH=Math.max(100,bottom-top);
 const unit=Math.min(1168/safeW,838/safeH,Math.max((safeW<540?605:850)/safeW,456/safeH))/view.zoom;
 const vw=w*unit,vh=h*unit;
 const cx=clamp((left+right)/2,0,w),cy=clamp((top+bottom)/2,0,h);
 map.style.setProperty('--city-label',Math.max(12,unit*11.5)+'px');
 map.style.setProperty('--water-label',Math.max(12,unit*10.5)+'px');
 map.setAttribute('viewBox',[view.x-cx*unit,view.y-cy*unit,vw,vh].join(' '));
 map.setAttribute('aria-label',tr('Historical map, ','نقشهٔ تاریخی، ')+date(year));
 const reference=layers.borders?nearestTerritorialMap(year):null;
 const realmColor=reference?byId['period-'+reference.period].color:null;
 const compareRef=comparisonYear!==null&&layers.borders?territorialMaps.find(s=>s.year===comparisonYear):null;
 $('comparisonDate').hidden=comparisonYear===null;
 $('comparisonDate').textContent=compareRef?tr('Blue outline · c. ','خط آبی · حدود ')+date(compareRef.year):tr('Comparison unavailable','مقایسه در دسترس نیست');
 const caption=$('borderDate');
 caption.hidden=!reference;
 caption.textContent=reference?tr('Border reference · c. ','مرجع مرزها · حدود ')+date(reference.year):'';
 const land=paths('land','');
 let s='<defs><clipPath id="continental">'+land+'</clipPath></defs>';
 s+='<rect x="-2000" y="-2000" width="5000" height="5000" fill="'+water+'"/>'+paths('land','fill="'+coastColor+'" stroke="#8baaa0" stroke-width=".9"');
 if(layers.relief)s+='<image x="'+coords.x(13)+'" y="'+coords.y(55)+'" width="1168" height="838.5" preserveAspectRatio="none" href="'+RELIEF+'" clip-path="url(#continental)" style="mix-blend-mode:multiply" opacity=".39"/>';
 for(let lon=20;lon<=80;lon+=10)s+='<path class="graticule" d="M'+coords.x(lon)+' -300v1500"/>';
 for(let lat=20;lat<=50;lat+=10)s+='<path class="graticule" d="M-400 '+coords.y(lat)+'h2200"/>';
 if(reference){
  for(const f of mapPaths[reference.geometry]){
   const id='period-'+(f.name===reference.primary?reference.period:realmPeriods[f.name]);
   const selected=id===selectedRecord||id===preferredPeriod;
   const path='<path class="territorial-path" d="'+f.path+'" fill="'+territoryColor(f.name,reference)+'" fill-opacity="'+(selected ? .55 : .36)+'" stroke="'+(selected?'#254e43':'#507660')+'" stroke-width="'+(selected?2:1.1)+'" stroke-dasharray="4 3"><title>'+local(entityLabel(f.name))+' · '+date(reference.year)+'</title></path>';
   s+='<g class="territory-hit" '+(byId[id]?'data-territory="'+id+'"':'data-map-entity="'+encodeURIComponent(f.name)+'"')+' role="button" tabindex="0" aria-label="'+local(entityLabel(f.name))+'">'+path+'</g>';
  }
 }
 if(compareRef)for(const f of mapPaths[compareRef.geometry])if(f.name===compareRef.primary||compareRef.entities.includes(f.name))s+='<path class="comparison-outline" d="'+f.path+'" fill="none" stroke="#2559a4" stroke-width="2.4" stroke-dasharray="7 4" vector-effect="non-scaling-stroke" pointer-events="none"><title>'+local(entityLabel(f.name))+' · '+date(compareRef.year)+'</title></path>';
 if(layers.modern)s+=paths('earth','fill="none" stroke="#706771" stroke-width=".85" stroke-dasharray="2 2"');
 if(layers.hydrology)s+=paths('rivers','fill="none" stroke="#789d9b" stroke-width=".95"')+paths('lakes','fill="'+water+'" stroke="#91aaa1"');
 s+=mapLabel(35,43,tr('Black Sea','دریای سیاه'),'region')+mapLabel(51,41,tr('Caspian Sea','دریای خزر'),'region')+mapLabel(55,26,tr('Persian Gulf','خلیج فارس'),'region')+mapLabel(25,33,tr('Mediterranean','مدیترانه'),'region');
 if(reference){
  const labeled=new Set();
  for(const f of mapPaths[reference.geometry].filter(f=>reference.entities.includes(f.name)||f.name===reference.primary).sort((a,b)=>(b.name===reference.primary)-(a.name===reference.primary))){
   if(labeled.has(f.name))continue;const p=labelPosition(f.geometry);if(!p)continue;labeled.add(f.name);
   s+=mapLabel(p[0],p[1],local(entityLabel(f.name)),'realm');
  }
 }
 const linked=new Set(linkedPlaces(selectedRecord));
 for(const t of themes.filter(t=>layers[t.type]&&inside(year,[t.start,t.end]))){
  const x=coords.x(t.coord[0]),y=coords.y(t.coord[1]);
  if(['route','campaign','migration'].includes(t.type)){
   const d=t.line.map(([a,b],i)=>(i?'L':'M')+coords.x(a)+' '+coords.y(b)).join(' ');
   const color={route:'#925126',campaign:'#a34f42',migration:'#226d91'}[t.type];
   s+=actionable(t.id,'<path d="'+d+'" stroke="transparent" stroke-width="12" fill="none"/><path class="route-line '+t.type+'-line" d="'+d+'" stroke="'+color+'" stroke-width="2.4" stroke-dasharray="'+(t.type==='migration'?'3 5':'6 4')+'" fill="none" vector-effect="non-scaling-stroke"><title>'+local(t.name)+'</title></path>');
  }else if(t.type==='evidence'){
   s+=actionable(t.id,'<rect x="'+(x+10)+'" y="'+(y-20)+'" width="13" height="16" rx="2" fill="#775083" stroke="#fff6dc"/><path d="M'+(x+13)+' '+(y-15)+'h7m-7 4h7" stroke="#fff6dc" stroke-width="1.3"/><title>'+local(t.name)+'</title>');
  }else{
   const regional=t.type==='regional',color=regional?(byId[t.period]?.color||'#775a8b'):'#846126';
   s+=actionable(t.id,'<circle cx="'+x+'" cy="'+y+'" r="'+(regional?13:10)+'" fill="'+color+'" fill-opacity=".12" stroke="'+color+'" stroke-width="2" stroke-dasharray="3 2"/><text class="thematic-label" x="'+x+'" y="'+(y-14)+'" text-anchor="middle" fill="'+color+'">'+local(t.name)+'</text>');
  }
 }

 for(const p of places.filter(siteVisible)){
 const ev=layers.events&&events.find(e=>e.place===p.id&&e.year===year&&(category==='all'||category===e.category));
 const enabled=p.type==='city'||!p.type?layers.cities:layers[p.type];
 if(!enabled&&!ev&&!linked.has(p.id))continue;
 const x=coords.x(p.coord[0]),y=coords.y(p.coord[1]),royal=(p.royal!=null&&year>=p.royal)||p.seats?.some(r=>inside(year,r));
 const control=p.control.find(([a,b])=>inside(year,[a,b])),polity=control&&DATA.polities[control[2]];
 const ring=polity?'<circle cx="'+x+'" cy="'+y+'" r="7" stroke="'+polity.color+'" stroke-width="2" fill="none"><title>'+local(polity.name)+'</title></circle>':'';
 const left=p.id==='babylon'||p.id==='susa';
 const symbol=p.type==='archaeology'?'<rect x="'+(x-4)+'" y="'+(y-4)+'" width="8" height="8" fill="#845e42" stroke="#fff9df"/>':p.type==='heritage'?'<path d="M'+x+' '+(y-6)+'l5 8h-10Z" fill="#865e91" stroke="#fff9df"/>':p.type==='battle'?'<path d="M'+(x-5)+' '+(y-5)+'l10 10m0 -10l-10 10" stroke="#a34f42" stroke-width="2.5"/>':'';
 s+=actionable(p.id,ring+'<circle cx="'+x+'" cy="'+y+'" r="13" fill="transparent"/>'+(focusPlace===p.id||linked.has(p.id)||ev?'<circle cx="'+x+'" cy="'+y+'" r="10" fill="none" stroke="#a64830" stroke-width="2"/>':'')+(symbol|| (royal?'<path d="M'+x+' '+(y-5)+'l5 5 -5 5 -5 -5Z" fill="#946e32" stroke="#fffbdf"/>':'<circle cx="'+x+'" cy="'+y+'" r="3.7" fill="#273f37" stroke="#fff9df"/>'))+'<text class="mapname" x="'+(x+(left?-8:8))+'" y="'+(y+(p.id==='susa'?13:-5))+'" text-anchor="'+(left?'end':'start')+'">'+local(p.name)+'</text>');
 if(ev){const same=events.filter(e=>e.place===p.id&&e.year===year&&(category==='all'||category===e.category));same.forEach((e,i)=>{const ex=x+10+i*11,ey=y+11;s+=actionable(e.id,'<circle cx="'+ex+'" cy="'+ey+'" r="10" fill="transparent"/><path class="event-pin" d="M'+ex+' '+(ey-5)+'l5 5 -5 5 -5 -5Z" fill="#b35737" stroke="#fff9df"><title>'+local(e.name)+'</title></path>')})}
 }
 map.innerHTML=s;
 const keys=[...new Set(places.filter(p=>layers.cities&&siteVisible(p)).flatMap(p=>p.control.filter(([a,b])=>inside(year,[a,b])).map(v=>v[2])))];
 const key=(symbol,label,color='')=>'<div class="keyitem"><i class="swatch '+symbol+'" style="--symbol:'+color+'"></i><span>'+label+'</span></div>';
 const items=[];
 if(reference){items.push('<p class="mapnote">'+tr('Approx. extent','گسترهٔ تقریبی')+' · '+date(reference.year)+'</p>');for(const name of new Set(mapPaths[reference.geometry].map(f=>f.name)))items.push(key('territory',local(entityLabel(name)),territoryColor(name,reference)))}
 if(compareRef)items.push(key('compare-line',tr('Comparison outline','خط مقایسه')+' · '+date(compareRef.year)));
 if(!reference&&layers.borders)items.push('<p class="mapnote">'+tr('Sites shown; no dated political boundary in this interval.','مکان‌ها نمایش داده شده‌اند؛ برای این بازه مرز سیاسی تاریخ‌دار در دست نیست.')+'</p>');
 if(layers.cities)items.push(key('capital',tr('Capital / royal center','پایتخت / مرکز شاهی')),key('city',tr('City / site','شهر / محوطه')));
 for(const k of keys)items.push(key('affiliation',local(DATA.polities[k].name),DATA.polities[k].color));
 if(layers.archaeology)items.push(key('archaeo-key',tr('Archaeological site','محوطهٔ باستان‌شناسی')));
 if(layers.heritage)items.push(key('heritage-key',tr('Heritage monument','یادمان میراثی')));
 if(layers.battle)items.push(key('battle-key',tr('Approximate battle region','منطقهٔ تقریبی نبرد')));
 if(layers.events)items.push(key('event-key',tr('Dated event','رویداد تاریخ‌دار')));
 if(layers.route)items.push(key('route-key',tr('Schematic road endpoints','پایانه‌های نموداری راه')));
 if(layers.campaign)items.push(key('campaign-key',tr('Schematic campaign connections','پیوندهای نموداری لشکرکشی')));
 if(layers.migration)items.push(key('migration-key',tr('Broad migration connector','پیوند کلی مهاجرت')));
 if(layers.evidence)items.push(key('evidence-key',tr('Object / archival find site','محل کشف اشیا یا بایگانی')));
 if(layers.admin||layers.regional)items.push(key('region-key',tr('Regional reference, not borders','مرجع منطقه‌ای، نه مرز')));
 if(layers.modern)items.push(key('modern',tr('Modern border','مرز امروزی')));
 $('legend').innerHTML=items.join('');

}
$('map').addEventListener('click',e=>{const t=e.target.closest('[data-territory],[data-map-entity]');if(!t||mapDragged)return;const r=byId[t.dataset.territory];if(r){preferredPeriod=inside(year,[r.start,r.end])?r.id:null;openRecord(r.id,false)}else if(t.dataset.mapEntity){const name=decodeURIComponent(t.dataset.mapEntity),ref=nearestTerritorialMap(year);if(ref)show(tr('Mapped political entity','قلمرو روی نقشه'),'<h2>'+local(entityLabel(name))+'</h2><p>'+tr('Approximate reference geometry dated ','هندسهٔ مرجع تقریبی به تاریخ ')+date(ref.year)+'</p><p>'+tr('This shape comes from a dated source reconstruction. No independent political chronology is inferred.','این شکل از بازسازی تاریخ‌دار منبع آمده است؛ گاه‌شمار سیاسی مستقل از آن استنباط نمی‌شود.')+'</p>'+refs(ref.sources),true)}});
$('map').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-territory],[data-map-entity]')){e.preventDefault();e.stopPropagation();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
let mapDragged=false;
function mapZoom(f){view.zoom=clamp(view.zoom*f,.8,4);renderMap()}
function resetMap(){view={x:494,y:249,zoom:1};renderMap()}
const pointers=new Map();
let lastPinch=0;
$('map').onpointerdown=e=>{if(!pointers.size)mapDragged=false;pointers.set(e.pointerId,[e.clientX,e.clientY]);if(!e.target.closest('[data-record],[data-territory],[data-map-entity]'))$('map').setPointerCapture(e.pointerId)};
$('map').onpointermove=e=>{
 const last=pointers.get(e.pointerId);if(!last)return;
 if(Math.hypot(e.clientX-last[0],e.clientY-last[1])<2&&!mapDragged&&pointers.size===1)return;
 mapDragged=true;
 pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size===2){const [a,b]=[...pointers.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(lastPinch)mapZoom(d/lastPinch);lastPinch=d;return}
 const vb=$('map').viewBox.baseVal,k=vb.width/$('map').clientWidth;
 view.x=clamp(view.x-(e.clientX-last[0])*k,30,960);view.y=clamp(view.y-(e.clientY-last[1])*k,50,550);renderMap();
};
$('map').addEventListener('click',e=>{if(mapDragged){e.stopImmediatePropagation();mapDragged=false}},true);
window.addEventListener('pointerup',e=>{pointers.delete(e.pointerId);lastPinch=0});
for(const end of ['pointerup','pointercancel','lostpointercapture'])$('map').addEventListener(end,e=>{pointers.delete(e.pointerId);lastPinch=0});
