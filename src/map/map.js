let view={x:494,y:249,zoom:1};
const coastColor='#dedbc5',water='#b9cfcd';
const entityNames={'Achaemenid Empire':['Achaemenid Empire','شاهنشاهی هخامنشی'],'Meroe':['Meroë','مروئه'],'Greek city-states':['Greek city-states','دولت‌شهرهای یونان'],'Saba':['Saba','سبا'],'Magadha':['Magadha','مگده']};
const geoPath=geometry=>{
 const lines={Polygon:()=>geometry.coordinates,MultiPolygon:()=>geometry.coordinates.flat(),LineString:()=>[geometry.coordinates],MultiLineString:()=>geometry.coordinates}[geometry.type]();
 return lines.map(line=>line.map(([x,y],i)=>(i?'L':'M')+coords.x(x).toFixed(1)+' '+coords.y(y).toFixed(1)).join('')+(geometry.type.includes('Polygon')?'Z':'')).join('')
};
const mapPaths=Object.fromEntries(Object.entries(GEO).map(([k,fc])=>[k,fc.features.map(f=>({name:f.properties.NAME,path:geoPath(f.geometry)}))]));
const paths=(layer,attrs)=>mapPaths[layer].map(f=>'<path d="'+f.path+'" '+attrs+'/>').join('');
const mapLabel=(x,y,label,cls)=>'<text class="'+cls+'" x="'+coords.x(x)+'" y="'+coords.y(y)+'" text-anchor="middle">'+label+'</text>';
function placeFocus(id){if(!id)return;focusPlace=id;const [x,y]=byId[id].coord;view.x=coords.x(x);view.y=coords.y(y)}
function renderMap(){
 const map=$('map'),w=map.clientWidth,h=map.clientHeight,unit=Math.min(1168/w,838/h,Math.max(850/w,456/h))/view.zoom;
 const vw=w*unit,vh=h*unit;
 map.setAttribute('viewBox',[view.x-vw/2,view.y-vh/2,vw,vh].join(' '));
 map.setAttribute('aria-label',tr('Historical map, ','نقشهٔ تاریخی، ')+date(year));
 const snap=DATA.snapshots.find(s=>s.year===year)?.geometry,known=layers.borders&&!!mapPaths[snap];
 let s='<rect x="-2000" y="-2000" width="5000" height="5000" fill="'+water+'"/>'+paths('land','fill="'+coastColor+'" stroke="#8faaa0" stroke-width=".8"');
 if(layers.relief)s+='<image x="'+coords.x(13)+'" y="'+coords.y(55)+'" width="1168" height="838.5" preserveAspectRatio="none" href="'+RELIEF+'" style="mix-blend-mode:multiply" opacity=".58"/>';
 if(known)s+=mapPaths[snap].map(f=>'<path d="'+f.path+'" fill="'+(f.name==='Achaemenid Empire'?'#699977':'#c6a363')+'" fill-opacity=".41" stroke="#647d61" stroke-width="1.1" stroke-dasharray="4 3"><title>'+local(entityNames[f.name])+'</title></path>').join('');
 if(layers.modern)s+=paths('earth','fill="none" stroke="#706771" stroke-width=".85" stroke-dasharray="2 2"');
 s+=paths('rivers','fill="none" stroke="#789d9b" stroke-width=".95"')+paths('lakes','fill="'+water+'" stroke="#91aaa1"');
 s+=mapLabel(35,43,tr('Black Sea','دریای سیاه'),'region')+mapLabel(51,41,tr('Caspian Sea','دریای خزر'),'region')+mapLabel(55,26,tr('Persian Gulf','خلیج فارس'),'region')+mapLabel(25,33,tr('Mediterranean','مدیترانه'),'region');
 if(known)s+=mapLabel(56,36,tr('ACHAEMENID EMPIRE','شاهنشاهی هخامنشی'),'realm');
 for(const p of places.filter(p=>year>=p.start)){
 const ev=layers.events&&events.find(e=>e.place===p.id&&e.year===year&&(category==='all'||category===e.category));
 if(!layers.cities&&!ev)continue;
 const x=coords.x(p.coord[0]),y=coords.y(p.coord[1]),royal=p.royal!=null&&year>=p.royal;
 const control=p.control.find(([a,b])=>inside(year,[a,b])),polity=control&&DATA.polities[control[2]];
 const ring=polity?'<circle cx="'+x+'" cy="'+y+'" r="7" stroke="'+polity.color+'" stroke-width="2" fill="none"><title>'+local(polity.name)+'</title></circle>':'';
 const left=p.id==='babylon'||p.id==='susa';
 s+=actionable(ev?.id??p.id,ring+'<circle cx="'+x+'" cy="'+y+'" r="13" fill="transparent"/>'+(focusPlace===p.id||ev?'<circle cx="'+x+'" cy="'+y+'" r="10" fill="none" stroke="#a64830" stroke-width="2"/>':'')+(royal?'<path d="M'+x+' '+(y-5)+'l5 5 -5 5 -5 -5Z" fill="#946e32" stroke="#fffbdf"/>':'<circle cx="'+x+'" cy="'+y+'" r="3.7" fill="#273f37" stroke="#fff9df"/>')+'<text class="mapname" x="'+(x+(left?-8:8))+'" y="'+(y+(p.id==='susa'?13:-5))+'" text-anchor="'+(left?'end':'start')+'">'+local(p.name)+'</text>');
 }
 map.innerHTML=s;
 const keys=[...new Set(places.filter(p=>layers.cities&&year>=p.start).flatMap(p=>p.control.filter(([a,b])=>inside(year,[a,b])).map(v=>v[2])))];
 $('legend').textContent=(known?tr('▧ Approx. realm · ochre = neighboring polities','▧ قلمرو تقریبی · اُخرایی = همسایگان'):tr('Frontiers uncharted for this year','مرزهای این سال بازسازی نشده‌اند'))+(layers.cities?tr('   ◆ Royal center   ● City','   ◆ مرکز شاهی   ● شهر'):'')+(layers.modern?tr(' · Modern borders',' · مرزهای امروز'):'');
 if(keys.length)$('legend').insertAdjacentHTML('beforeend','<br>'+keys.map(k=>'<span style="color:'+DATA.polities[k].color+'">◉</span> '+local(DATA.polities[k].name)).join(' · '));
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
