let view={x:494,y:249,unit:1.3,zoom:1},autoFit=true,manualSignature='',lastFrame=null;
const coastColor='#eee5cf',water='#c9dce1';
const entityNames={'Achaemenid Empire':['Achaemenid Empire','شاهنشاهی هخامنشی'],'Meroe':['Meroë','مروئه'],'Greek city-states':['Greek city-states','دولت‌شهرهای یونان'],'Saba':['Saba','سبا'],'Magadha':['Magadha','مگده']};
for(const [en,fa] of Object.entries(DATA.mapnames))entityNames[en]=[en,fa];
const siteVisible=p=>year>=p.start&&year<=(p.end??LAST);
const geoPath=geometry=>{
 const lines={Polygon:()=>geometry.coordinates,MultiPolygon:()=>geometry.coordinates.flat(),LineString:()=>[geometry.coordinates],MultiLineString:()=>geometry.coordinates}[geometry.type]();
 return lines.map(line=>line.map(([x,y],i)=>(i?'L':'M')+coords.x(x).toFixed(1)+' '+coords.y(y).toFixed(1)).join('')+(geometry.type.includes('Polygon')?'Z':'')).join('')
};
function geometryBounds(geometry){
 let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
 function visit(a){if(typeof a[0]==='number'){const x=coords.x(a[0]),y=coords.y(a[1]);minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}else for(const v of a)visit(v)}
 visit(geometry.coordinates);return [minX,minY,maxX,maxY];
}
const mapPaths=Object.fromEntries(Object.entries(GEO).map(([k,fc])=>[k,fc.features.map(f=>({name:f.properties.NAME,path:geoPath(f.geometry),geometry:f.geometry,bounds:geometryBounds(f.geometry)}))]));
const paths=(layer,attrs)=>mapPaths[layer].map(f=>'<path d="'+f.path+'" '+attrs+'/>').join('');
const mapLabel=(x,y,label,cls)=>'<text class="'+cls+'" x="'+coords.x(x)+'" y="'+coords.y(y)+'" text-anchor="middle">'+label+'</text>';
function placeFocus(id){if(!id)return;focusPlace=id;if(!autoFit){const [x,y]=byId[id].coord;view.x=coords.x(x);view.y=coords.y(y)}}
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
// Fit the Iranian historical region, not the entire world or distant contemporary empires.
// The selected polity is always included when its geometry is present.
const contextOnly=new Set(['Ottoman Empire','Mughal Empire','Russian Empire','Egypt','Assyria','Babylonia','Hittites','Greek city-states','Saba','Meroe','Magadha','Afghanistan','Kush','Scythians']);
function boundsForFit(ref,compareRef){
 const b=[Infinity,Infinity,-Infinity,-Infinity],include=(a)=>{if(!a||!a.every(Number.isFinite))return;b[0]=Math.min(b[0],a[0]);b[1]=Math.min(b[1],a[1]);b[2]=Math.max(b[2],a[2]);b[3]=Math.max(b[3],a[3])};
 const point=(p)=>{const x=coords.x(p[0]),y=coords.y(p[1]);include([x,y,x,y])};
 for(const snap of [ref,compareRef].filter(Boolean)){
  for(const f of mapPaths[snap.geometry]){
   const id='period-'+(f.name===snap.primary?snap.period:realmPeriods[f.name]);
   if(f.name===snap.primary||(snap.entities.includes(f.name)&&!contextOnly.has(f.name))||id===preferredPeriod||id===selectedRecord)include(f.bounds);
  }
 }
 const linked=new Set(linkedPlaces(selectedRecord));
 for(const p of places.filter(siteVisible)){
   const event=layers.events&&events.some(e=>e.place===p.id&&e.year===year&&(category==='all'||category===e.category));
   // Long-lived heritage markers should not anchor the camera far away from a small polity.
   if(event||focusPlace===p.id||linked.has(p.id)||(!ref&&((p.type==='city'||!p.type)?layers.cities:layers[p.type])))point(p.coord);
 }
 for(const t of themes.filter(t=>layers[t.type]&&inside(year,[t.start,t.end]))){
   if(t.type==='regional'||t.id===selectedRecord||!ref||t.line){point(t.coord);for(const p of t.line||[])point(p)}
 }
 if(focusPlace&&byId[focusPlace]?.coord)point(byId[focusPlace].coord);
 if(!b.every(Number.isFinite)){point([43,24]);point([66,42])}
 // Minimum regional context prevents excessive zoom into a single archaeological point.
 const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,hw=Math.max((b[2]-b[0])/2,115),hh=Math.max((b[3]-b[1])/2,90);
 return [cx-hw,cy-hh,cx+hw,cy+hh];
}
function enableAutoFit(){autoFit=true;view.zoom=1}
function toggleAutoFit(){if(autoFit){autoFit=false;manualSignature=currentFitSignature();}else enableAutoFit();renderMap()}
function currentFitSignature(){return [nearestTerritorialMap(year)?.id||currentPeriod()?.id,preferredPeriod||'',comparisonYear??''].join('|')}
function fitUnit(bounds,width,height){
 const padX=mobileLayout.matches?Math.min(18,width*.055):Math.min(45,width*.12);
 const padY=mobileLayout.matches?Math.min(24,height*.09):Math.min(32,height*.14);
 return Math.max((bounds[2]-bounds[0])/Math.max(45,width-2*padX),(bounds[3]-bounds[1])/Math.max(40,height-2*padY));
}
function mapFrame(bounds){
 const map=$('map'),w=Math.max(1,map.clientWidth),h=Math.max(1,map.clientHeight);
 const box=map.getBoundingClientRect(),hud=$('hud').getBoundingClientRect(),timeline=$('timePane').getBoundingClientRect(),context=$('contextPane').getBoundingClientRect();
 const compact=mobileLayout.matches,inspector=$('modal'),dockOpen=inspector.open&&inspector.classList.contains('record-dock'),dock=dockOpen?inspector.getBoundingClientRect():context;
 const rightDock=lang!=='fa',margin=18;
 if(compact){
  // Temporary panels overlay the map; only the permanent header, shortcut rail and chronology reserve camera space.
  const rail=$('mobileRail').getBoundingClientRect();
  const bottom=clamp(timeline.top-box.top-10,Math.min(70,h-8),h-8);
  let left=12,right=w-12,top=clamp(hud.bottom-box.top+42,0,Math.max(0,bottom-55));
  const railBottom=rail.bottom-box.top+8;
  // Retain a centred, full-width fit when the actual territory already clears the shortcut rail.
  // Otherwise compare two unobstructed rectangles and use the one giving the larger map.
  const railEdge=rightDock?rail.left-box.left-5:rail.right-box.left+5;
  const fullW=right-left,fullH=bottom-top,fullUnit=fitUnit(bounds,fullW,fullH);
  const halfW=(bounds[2]-bounds[0])/2/fullUnit,halfH=(bounds[3]-bounds[1])/2/fullUnit;
  const centreX=(left+right)/2,centreY=(top+bottom)/2;
  const clearsRail=centreY-halfH>=railBottom||(rightDock?centreX+halfW<=railEdge:centreX-halfW>=railEdge);
  if(!clearsRail){
   const belowTop=Math.max(top,railBottom),sideLeft=rightDock?left:Math.max(left,railEdge),sideRight=rightDock?Math.min(right,railEdge):right;
   const belowUnit=bottom-belowTop>=55?fitUnit(bounds,fullW,bottom-belowTop):Infinity;
   const sideUnit=sideRight-sideLeft>=120?fitUnit(bounds,sideRight-sideLeft,fullH):Infinity;
   if(belowUnit<=sideUnit&&Number.isFinite(belowUnit))top=belowTop;
   else if(Number.isFinite(sideUnit)){left=sideLeft;right=sideRight}
  }
  return {w,h,left,right,top,bottom,cx:(left+right)/2,cy:(top+bottom)/2,safeW:Math.max(100,right-left),safeH:Math.max(55,bottom-top)};
 }
 let left=margin,right=w-margin;
 if(!compact){if(rightDock)right=Math.min(right,dock.left-box.left-15);else left=Math.max(left,dock.right-box.left+15)}
 if(right-left<120){left=margin;right=w-margin}
 const top=clamp(hud.bottom-box.top+54,0,h-100);
 const bottom=clamp((compact?Math.min(timeline.top-38,context.top,dockOpen?dock.top:Infinity):timeline.top-38)-box.top,top+55,h-margin);
 return {w,h,left,right,top,bottom,cx:(left+right)/2,cy:(top+bottom)/2,safeW:Math.max(100,right-left),safeH:Math.max(55,bottom-top)};
}
function declutterLabels(map,unit,frame){
 const placed=[],vb=map.viewBox.baseVal;
 const labels=[...map.querySelectorAll('text.mapname,text.thematic-label,text.realm,text.region')];
 // Keep selected labels and the primary realm ahead of ordinary site labels.
 const rank=el=>el.closest('.is-selected')?0:el.classList.contains('realm')?1:el.classList.contains('mapname')?2:el.classList.contains('thematic-label')?3:4;
 labels.sort((a,b)=>rank(a)-rank(b));
 for(const el of labels){
  if(el.classList.contains('realm'))continue; // political names must remain visible
  let box;try{box=el.getBBox()}catch{continue}
  const a=[(box.x-vb.x)/unit,(box.y-vb.y)/unit,(box.x+box.width-vb.x)/unit,(box.y+box.height-vb.y)/unit];
  if(a[2]<0||a[0]>frame.w||a[3]<0||a[1]>frame.h)continue;
  const collides=placed.some(b=>a[0]<b[2]+3&&a[2]+3>b[0]&&a[1]<b[3]+2&&a[3]+2>b[1]);
  if(collides&&!el.closest('.is-selected'))el.setAttribute('visibility','hidden');
  else placed.push(a);
 }
 // City names are already decluttered. On phones, move realm labels a short distance
 // rather than printing them over a city; preserve the political name if no clear
 // position is available.
 if(mobileLayout.matches){
  const offsets=[[0,0],[0,-16],[0,16],[0,-28],[0,28],[-12,-16],[12,-16],[-12,16],[12,16]];
  for(const el of labels.filter(el=>el.classList.contains('realm'))){
   let box;try{box=el.getBBox()}catch{continue}
   const a=[(box.x-vb.x)/unit,(box.y-vb.y)/unit,(box.x+box.width-vb.x)/unit,(box.y+box.height-vb.y)/unit];
   if(a[2]<0||a[0]>frame.w||a[3]<0||a[1]>frame.h)continue;
   const candidates=offsets.map(([dx,dy])=>({dx,dy,b:[a[0]+dx,a[1]+dy,a[2]+dx,a[3]+dy]}));
   const score=b=>placed.reduce((sum,p)=>sum+Math.max(0,Math.min(b[2]+2,p[2]+2)-Math.max(b[0]-2,p[0]-2))*Math.max(0,Math.min(b[3]+2,p[3]+2)-Math.max(b[1]-2,p[1]-2)),0);
   const usable=candidates.filter(({b})=>b[0]>=2&&b[2]<=frame.w-2&&b[1]>=frame.top&&b[3]<=frame.bottom);
   const best=(usable.length?usable:candidates.slice(0,1)).map(v=>({...v,score:score(v.b)})).sort((a,b)=>a.score-b.score)[0];
   if(best.dx)el.setAttribute('x',String(+el.getAttribute('x')+best.dx*unit));
   if(best.dy)el.setAttribute('y',String(+el.getAttribute('y')+best.dy*unit));
   placed.push(best.b);
  }
 }
}
function renderMap(){
 const map=$('map');
 const reference=layers.borders?nearestTerritorialMap(year):null;
 const compareRef=comparisonYear!==null&&layers.borders?territorialMaps.find(s=>s.year===comparisonYear):null;
 const sig=currentFitSignature();
 // Manual exploration remains fixed within the current reconstruction; crossing a
 // reconstruction or explicitly selecting a period resumes automatic fitting.
 if(!autoFit&&manualSignature!==sig)enableAutoFit();
 const b=boundsForFit(reference,compareRef),frame=mapFrame(b),{w,h,cx,cy,safeW,safeH}=frame;
 if(autoFit){
   view.x=(b[0]+b[2])/2;view.y=(b[1]+b[3])/2;
   view.unit=fitUnit(b,safeW,safeH);
   view.zoom=1;
 }
 const unit=Math.max(.12,view.unit/view.zoom),vw=w*unit,vh=h*unit;
 lastFrame={...frame,unit,bounds:b};
 map.style.setProperty('--city-label',Math.max(8,unit*11.5)+'px');
 map.style.setProperty('--water-label',Math.max(8,unit*11)+'px');
 map.style.setProperty('--realm-label',Math.max(10,unit*(mobileLayout.matches?12:13))+'px');
 map.style.setProperty('--thematic-label',Math.max(8,unit*10.5)+'px');
 map.setAttribute('viewBox',[view.x-cx*unit,view.y-cy*unit,vw,vh].join(' '));
 map.setAttribute('aria-label',tr('Historical map, ','نقشهٔ تاریخی، ')+date(year));
 map.dataset.autoFit=String(autoFit);map.dataset.fitBounds=b.join(',');map.dataset.safeFrame=[frame.left,frame.top,frame.right,frame.bottom].join(',');
 $('autoFit').setAttribute('aria-pressed',String(autoFit));$('autoFitLabel').textContent=autoFit?tr('Auto','خودکار'):tr('Manual','دستی');
 $('autoFit').title=autoFit?tr('Automatic territory fitting enabled; click for manual view','تنظیم خودکار قلمرو فعال است؛ برای نمای دستی کلیک کنید'):tr('Resume automatic territory fitting','فعال‌کردن تنظیم خودکار قلمرو');
 $('autoFit').setAttribute('aria-label',$('autoFit').title);
 const realmColor=reference?byId['period-'+reference.period].color:null;
 $('comparisonDate').hidden=comparisonYear===null;
 $('comparisonDate').textContent=compareRef?tr('Blue outline · c. ','خط آبی · حدود ')+date(compareRef.year):tr('Comparison unavailable','مقایسه در دسترس نیست');
 const caption=$('borderDate');
 caption.hidden=!reference;
 caption.textContent=reference?tr('Border reference · c. ','مرجع مرزها · حدود ')+date(reference.year):'';
 const land=paths('land','');
 let s='<defs><clipPath id="continental">'+land+'</clipPath><linearGradient id="reliefX"><stop offset="0" stop-color="black"/><stop offset=".12" stop-color="white"/><stop offset=".88" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><linearGradient id="reliefY" x2="0" y2="1"><stop offset="0" stop-color="black"/><stop offset=".12" stop-color="white"/><stop offset=".88" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="fadeX" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#reliefX)"/></mask><mask id="fadeY" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#reliefY)"/></mask></defs>';
 s+='<rect x="'+(view.x-cx*unit)+'" y="'+(view.y-cy*unit)+'" width="'+vw+'" height="'+vh+'" fill="'+water+'"/>'+paths('land','fill="'+coastColor+'" stroke="#8baaa0" stroke-width=".9"');
 if(layers.relief)s+='<g clip-path="url(#continental)"><g mask="url(#fadeX)"><image mask="url(#fadeY)" x="'+coords.x(13)+'" y="'+coords.y(55)+'" width="1168" height="838.5" preserveAspectRatio="none" href="'+RELIEF+'" style="mix-blend-mode:multiply" opacity=".34"/></g></g>';
 for(let lon=-180;lon<=180;lon+=10)s+='<path class="graticule" d="M'+coords.x(lon)+' '+coords.y(90)+'V'+coords.y(-90)+'"/>';
 for(let lat=-80;lat<=80;lat+=10)s+='<path class="graticule" d="M'+coords.x(-180)+' '+coords.y(lat)+'H'+coords.x(180)+'"/>';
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
 declutterLabels(map,unit,frame);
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
function manualView(){if(autoFit){autoFit=false;manualSignature=currentFitSignature();view.unit=lastFrame?.unit||view.unit;view.zoom=1}}
function mapZoom(f){manualView();view.zoom=clamp(view.zoom*f,.35,12);renderMap()}
function resetMap(){enableAutoFit();renderMap()}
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
 manualView();view.x=clamp(view.x-(e.clientX-last[0])*k,coords.x(-100),coords.x(150));view.y=clamp(view.y-(e.clientY-last[1])*k,coords.y(80),coords.y(-30));renderMap();
};
$('map').addEventListener('click',e=>{if(mapDragged){e.stopImmediatePropagation();mapDragged=false}},true);
window.addEventListener('pointerup',e=>{pointers.delete(e.pointerId);lastPinch=0});
for(const end of ['pointerup','pointercancel','lostpointercapture'])$('map').addEventListener(end,e=>{pointers.delete(e.pointerId);lastPinch=0});

$('map').addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();mapZoom(Math.exp(-clamp(e.deltaY,-150,150)*.002))},{passive:false});
