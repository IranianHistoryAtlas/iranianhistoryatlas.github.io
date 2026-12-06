let view={x:494,y:249,zoom:1};
const coastColor='#f2e8cc',water='#bdd9d9';
const entityNames={'Achaemenid Empire':['Achaemenid Empire','شاهنشاهی هخامنشی'],'Meroe':['Meroë','مروئه'],'Greek city-states':['Greek city-states','دولت‌شهرهای یونان'],'Saba':['Saba','سبا'],'Magadha':['Magadha','مگده']};
for(const [en,fa] of Object.entries(DATA.mapnames))entityNames[en]=[en,fa];
const siteVisible=p=>year>=p.start&&year<=(p.end??LAST);
const geoPath=geometry=>{
 const lines={Polygon:()=>geometry.coordinates,MultiPolygon:()=>geometry.coordinates.flat(),LineString:()=>[geometry.coordinates],MultiLineString:()=>geometry.coordinates}[geometry.type]();
 return lines.map(line=>line.map(([x,y],i)=>(i?'L':'M')+coords.x(x).toFixed(1)+' '+coords.y(y).toFixed(1)).join('')+(geometry.type.includes('Polygon')?'Z':'')).join('')
};
const mapPaths=Object.fromEntries(Object.entries(GEO).map(([k,fc])=>[k,fc.features.map(f=>({name:f.properties.NAME,path:geoPath(f.geometry)}))]));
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
function renderMap(){
 const map=$('map'),w=Math.max(1,map.clientWidth),h=Math.max(1,map.clientHeight);
 const box=map.getBoundingClientRect(),hud=$('hud').getBoundingClientRect(),timeline=$('timePane').getBoundingClientRect(),context=$('contextPane').getBoundingClientRect();
 const compact=matchMedia('(max-width:800px)').matches;
 const rightDock=lang!=='fa';
 const left=compact?10:(rightDock?15:Math.max(15,context.right-box.left+10));
 const right=compact?w-10:(rightDock?Math.min(w-15,context.left-box.left-10):w-15);
 const top=clamp(hud.bottom-box.top+35,0,h-80);
 const bottom=clamp((compact?Math.min(timeline.top-38,context.top):timeline.top-38)-box.top,top+45,h);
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
 const caption=$('borderDate');
 caption.hidden=!reference;
 caption.textContent=reference?tr('Border reference · c. ','مرجع مرزها · حدود ')+date(reference.year):'';
 const land=paths('land','');
 let s='<defs><clipPath id="continental">'+land+'</clipPath></defs>';
 s+='<rect x="-2000" y="-2000" width="5000" height="5000" fill="'+water+'"/>'+paths('land','fill="'+coastColor+'" stroke="#8baaa0" stroke-width=".9"');
 if(layers.relief)s+='<image x="'+coords.x(13)+'" y="'+coords.y(55)+'" width="1168" height="838.5" preserveAspectRatio="none" href="'+RELIEF+'" clip-path="url(#continental)" style="mix-blend-mode:multiply" opacity=".39"/>';
 for(let lon=20;lon<=80;lon+=10)s+='<path class="graticule" d="M'+coords.x(lon)+' -300v1500"/>';
 for(let lat=20;lat<=50;lat+=10)s+='<path class="graticule" d="M-400 '+coords.y(lat)+'h2200"/>';
 if(reference)s+=mapPaths[reference.geometry].map(f=>'<path d="'+f.path+'" fill="'+(f.name===reference.primary?realmColor:'#c6a363')+'" fill-opacity=".38" stroke="#507660" stroke-width="1.1" stroke-dasharray="4 3"><title>'+local(entityNames[f.name])+'</title></path>').join('');
 if(layers.modern)s+=paths('earth','fill="none" stroke="#706771" stroke-width=".85" stroke-dasharray="2 2"');
 s+=paths('rivers','fill="none" stroke="#789d9b" stroke-width=".95"')+paths('lakes','fill="'+water+'" stroke="#91aaa1"');
 s+=mapLabel(35,43,tr('Black Sea','دریای سیاه'),'region')+mapLabel(51,41,tr('Caspian Sea','دریای خزر'),'region')+mapLabel(55,26,tr('Persian Gulf','خلیج فارس'),'region')+mapLabel(25,33,tr('Mediterranean','مدیترانه'),'region');
 if(reference?.period==='acha')s+=mapLabel(62,37,local(entityNames[reference.primary]),'realm');
 for(const p of places.filter(siteVisible)){
 const ev=layers.events&&events.find(e=>e.place===p.id&&e.year===year&&(category==='all'||category===e.category));
 if(!layers.cities&&!ev)continue;
 const x=coords.x(p.coord[0]),y=coords.y(p.coord[1]),royal=(p.royal!=null&&year>=p.royal)||p.seats?.some(r=>inside(year,r));
 const control=p.control.find(([a,b])=>inside(year,[a,b])),polity=control&&DATA.polities[control[2]];
 const ring=polity?'<circle cx="'+x+'" cy="'+y+'" r="7" stroke="'+polity.color+'" stroke-width="2" fill="none"><title>'+local(polity.name)+'</title></circle>':'';
 const left=p.id==='babylon'||p.id==='susa';
 s+=actionable(ev?.id??p.id,ring+'<circle cx="'+x+'" cy="'+y+'" r="13" fill="transparent"/>'+(focusPlace===p.id||ev?'<circle cx="'+x+'" cy="'+y+'" r="10" fill="none" stroke="#a64830" stroke-width="2"/>':'')+(royal?'<path d="M'+x+' '+(y-5)+'l5 5 -5 5 -5 -5Z" fill="#946e32" stroke="#fffbdf"/>':'<circle cx="'+x+'" cy="'+y+'" r="3.7" fill="#273f37" stroke="#fff9df"/>')+'<text class="mapname" x="'+(x+(left?-8:8))+'" y="'+(y+(p.id==='susa'?13:-5))+'" text-anchor="'+(left?'end':'start')+'">'+local(p.name)+'</text>');
 }
 map.innerHTML=s;
 const keys=[...new Set(places.filter(p=>layers.cities&&siteVisible(p)).flatMap(p=>p.control.filter(([a,b])=>inside(year,[a,b])).map(v=>v[2])))];
 const key=(symbol,label,color='')=>'<div class="keyitem"><i class="swatch '+symbol+'" style="--symbol:'+color+'"></i><span>'+label+'</span></div>';
 const items=[];
 if(reference)items.push(key('territory',tr('Approx. extent','گسترهٔ تقریبی')+' · '+local(entityNames[reference.primary])+' · '+date(reference.year),realmColor),...((reference.entities.length>1||reference.period==='acha')?[key('neighbor',tr('Other mapped polities','دیگر قلمروهای روی نقشه'))]:[]));
 else if(layers.borders)items.push('<p class="mapnote">'+tr('Sites shown; no dated political boundary in this interval.','مکان‌ها نمایش داده شده‌اند؛ برای این بازه مرز سیاسی تاریخ‌دار در دست نیست.')+'</p>');
 if(layers.cities)items.push(key('capital',tr('Capital / royal center','پایتخت / مرکز شاهی')),key('city',tr('City / site','شهر / محوطه')));
 for(const k of keys)items.push(key('affiliation',local(DATA.polities[k].name),DATA.polities[k].color));
 if(layers.modern)items.push(key('modern',tr('Modern border','مرز امروزی')));
 $('legend').innerHTML=items.join('');

}
function mapZoom(f){view.zoom=clamp(view.zoom*f,.8,4);renderMap()}
function resetMap(){view={x:494,y:249,zoom:1};renderMap()}
const pointers=new Map();
let lastPinch=0;
$('map').onpointerdown=e=>{pointers.set(e.pointerId,[e.clientX,e.clientY]);if(!e.target.closest('[data-record]'))$('map').setPointerCapture(e.pointerId)};
$('map').onpointermove=e=>{
 const last=pointers.get(e.pointerId);if(!last)return;
 pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size===2){const [a,b]=[...pointers.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(lastPinch)mapZoom(d/lastPinch);lastPinch=d;return}
 const vb=$('map').viewBox.baseVal,k=vb.width/$('map').clientWidth;
 view.x=clamp(view.x-(e.clientX-last[0])*k,30,960);view.y=clamp(view.y-(e.clientY-last[1])*k,50,550);renderMap();
};
for(const end of ['pointerup','pointercancel','lostpointercapture'])$('map').addEventListener(end,e=>{pointers.delete(e.pointerId);lastPinch=0});
