const $=id=>document.getElementById(id);
const mobileLayout=matchMedia('(max-width:800px), (max-width:1000px) and (max-height:540px) and (pointer:coarse)');
const {people,places,events,relationships,sources,periods,themes=[]}=DATA;
const records=[...people,...places,...events,...periods,...themes], byId=Object.fromEntries(records.map(r=>[r.id,r]));
const pref=(key,defaultValue)=>{try{return localStorage.getItem('atlas-'+key)??defaultValue}catch{return defaultValue}};
function remember(key,value){try{localStorage.setItem('atlas-'+key,value)}catch{}}
let lang=pref('language','en')==='fa'?'fa':'en',year=-500,span=130,category='all',mode='gene',focusPlace=null,timer=null;
let layers={cities:true,borders:true,modern:false,relief:true,events:true,life:true,periods:true,figures:true,kin:true,archaeology:true,heritage:true,route:false,admin:false,regional:true,battle:true,hydrology:true,migration:false,campaign:false,evidence:false};
const FIRST=periods[0].start,LAST=periods.at(-1).end;
const ordinal=n=>n<0?n:n-1;
const historical=n=>n<0?n:n+1;
const advance=(n,d)=>historical(ordinal(n)+d);
let preferredPeriod=null,branchRoot=null,selectedRecord=null,comparisonYear=null;
const regionNames={zagros:['Zagros','زاگرس'],plateau:['Plateau & Azerbaijan','فلات و آذربایجان'],susiana:['Susiana','شوشان'],east:['Eastern Iran & Central Asia','شرق ایران و آسیای میانه'],mesop:['Mesopotamia','میان‌رودان'],nile:['Nile Valley','درهٔ نیل'],anatolia:['Anatolia','آناتولی']};
function familyMembers(id){
 const found=new Set([id]),pending=[id];
 while(pending.length){
  const next=pending.pop();
  for(const edge of relationships){
   if(edge.kind==='succession'||(edge.a!==next&&edge.b!==next))continue;
   const other=edge.a===next?edge.b:edge.a;
   if(!found.has(other)){found.add(other);pending.push(other)}
  }
 }
 return found;
}
const periodsAt=n=>periods.filter(p=>p.start<=n&&n<=p.end);
const currentPeriod=()=>periodsAt(year).find(p=>p.id===preferredPeriod)||periodsAt(year).at(-1);
const coords={x:n=>(n-19)*16,y:n=>(48-n)*19.5};
const tr=(en,fa)=>lang==='fa'?fa:en;
const local=pair=>pair[lang==='fa'?1:0];
const number=n=>Math.abs(n).toLocaleString(lang==='fa'?'fa-IR':'en-US',{useGrouping:false});
const date=n=>number(n)+' '+(n<0?tr('BCE','پ.م.'):tr('CE','م.'));
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const inside=(n,range)=>range[0]<=n&&n<=range[1];
const active=()=>people.filter(p=>p.reigns.some(r=>inside(year,r)));
const anchor=p=>p.year??p.reigns?.[0]?.[0]??p.life?.[0]??p.activity?.[0]??p.start;
const thematicNames={campaign:['Historical campaigns','لشکرکشی‌های تاریخی'],migration:['Historical migration','مهاجرت تاریخی'],evidence:['Object or inscription evidence','شواهد اشیا و کتیبه‌ها'],route:['Trade and communication routes','راه‌های تجارت و ارتباط'],admin:['Administrative reference','مرجع اداری'],regional:['Regional political presence','حضور سیاسی منطقه‌ای'],heritage:['Monument / heritage','یادمان / میراث'],archaeology:['Archaeological site','محوطهٔ باستان‌شناسی'],battle:['Battle region','منطقهٔ نبرد']};
const kind=r=>thematicNames[r.type]?local(thematicNames[r.type]):periods.includes(r)?tr('Historical period','دورهٔ تاریخی'):people.includes(r)?tr('Historical figure','شخصیت تاریخی'):places.includes(r)?tr('Historical place','مکان تاریخی'):tr('Historical event','رویداد تاریخی');
const button=(id,label)=>'<button data-record="'+id+'">'+label+'</button>';
function navigate(n,place=null){year=clamp(Math.round(n)||1,FIRST,LAST);focusPlace=place;render()}
function stop(){if(timer!==null)clearTimeout(timer);timer=null;updatePlaybackControls()}
function actionable(id,content){return '<g class="hit'+(selectedRecord===id?' is-selected':'')+'" role="button" tabindex="0" data-record="'+id+'" aria-label="'+local(byId[id].name)+'">'+content+'</g>'}

function linkedPlaces(id){const r=byId[id];if(!r)return [];const links=[...(r.places||[]),...(r.place?[r.place]:[]),...(r.links||[]),...events.filter(e=>e.people.includes(id)&&e.place).map(e=>e.place)];return [...new Set(links)].filter(k=>byId[k]?.coord)}
