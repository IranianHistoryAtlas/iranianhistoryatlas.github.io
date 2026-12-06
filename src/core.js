const $=id=>document.getElementById(id);
const {people,places,events,relationships,sources}=DATA;
const records=[...people,...places,...events], byId=Object.fromEntries(records.map(r=>[r.id,r]));
const pref=(key,defaultValue)=>{try{return localStorage.getItem('atlas-'+key)??defaultValue}catch{return defaultValue}};
function remember(key,value){try{localStorage.setItem('atlas-'+key,value)}catch{}}
let lang=pref('language','en'),year=-500,span=130,category='all',mode='gene',focusPlace=null,timer=null;
let layers={cities:true,borders:true,modern:false,relief:true,events:true,life:true};
const coords={x:n=>(n-19)*16,y:n=>(48-n)*19.5};
const tr=(en,fa)=>lang==='fa'?fa:en;
const local=pair=>pair[lang==='fa'?1:0];
const number=n=>Math.abs(n).toLocaleString(lang==='fa'?'fa-IR':'en-US',{useGrouping:false});
const date=n=>number(n)+' '+(n<0?tr('BCE','پ.م.'):tr('CE','م.'));
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const inside=(n,range)=>range[0]<=n&&n<=range[1];
const active=()=>people.filter(p=>p.reigns.some(r=>inside(year,r)));
const anchor=p=>p.year??p.reigns?.[0]?.[0]??p.life?.[0]??p.start;
const kind=r=>people.includes(r)?tr('Historical figure','شخصیت تاریخی'):places.includes(r)?tr('Historical place','مکان تاریخی'):tr('Historical event','رویداد تاریخی');
const button=(id,label)=>'<button data-record="'+id+'">'+label+'</button>';
function navigate(n,place=null){year=clamp(Math.round(n),-550,-330);focusPlace=place;render()}
function stop(){if(timer)clearInterval(timer);timer=null}
function actionable(id,content){return '<g class="hit" role="button" tabindex="0" data-record="'+id+'" aria-label="'+local(byId[id].name)+'">'+content+'</g>'}
