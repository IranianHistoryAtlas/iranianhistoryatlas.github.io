let panel=null;
const names={conquest:['Conquest','فتوحات'],building:['Architecture','معماری'],succession:['Succession','جانشینی'],all:['All events','همهٔ رویدادها'],parent:['Parent → child','والد ← فرزند'],marriage:['Marriage','ازدواج']};
function render(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr';
 const labels={brand:['Iranian History Atlas','اطلس تاریخ ایران'],brandSub:['اطلس تاریخ ایران','Iranian History Atlas'],search:['⌕  Search','⌕  جستجو'],language:['فارسی','English'],sources:['Sources & notes','منابع و یادداشت‌ها'],period:['Ancient Iran  /  550–330 BCE','ایران باستان  /  ۵۵۰–۳۳۰ پ.م.'],title:['The Achaemenid Empire','شاهنشاهی هخامنشی'],legendTitle:['Map key','راهنمای نقشه'],layers:['Layers','لایه‌ها'],contextLabel:['On the throne','بر تخت شاهی'],gene:['Family ties','پیوندهای خانوادگی'],succession:['Political succession','جانشینی سیاسی'],eventLabel:['Nearest recorded event','نزدیک‌ترین رویداد ثبت‌شده'],dragHint:['Drag to travel · ← → one year','برای حرکت بکشید · ← → یک سال'],openProfile:['Explore profile ›','مشاهدهٔ زندگی‌نامه ‹']};
 for(const [id,pair] of Object.entries(labels))$(id).textContent=local(pair);
 for(const [id,en,fa] of [['theme','Appearance','روشنایی'],['mplus','Zoom map in','بزرگ‌نمایی نقشه'],['mminus','Zoom map out','کوچک‌نمایی نقشه'],['reset','Reset map','بازنشانی نقشه'],['expandMap','Full-screen atlas','اطلس تمام‌صفحه'],['tplus','Zoom timeline in','بزرگ‌نمایی زمان'],['tminus','Zoom timeline out','کوچک‌نمایی زمان'],['earlier','Previous year','سال قبل'],['later','Next year','سال بعد'],['editYear','Go to year','رفتن به سال'],['category','Filter events','فیلتر رویدادها'],['close','Close','بستن'],['chart','Interactive timeline','گاه‌شمار تعاملی']]){$(id).title=tr(en,fa);$(id).setAttribute('aria-label',tr(en,fa))}
 $('year').textContent=number(year);$('era').textContent=tr('BCE','پ.م.');
 $('earlier').disabled=year===-550;
 $('later').disabled=year===-330;
 const rulers=active();$('who').textContent=rulers.map(p=>local(p.name)).join(' / ');
 $('desc').textContent=rulers.length===1?local(rulers[0].bio):tr('Several reigns meet in this calendar year. Explore the succession for individual accounts.','در این سال چند پادشاهی به هم می‌رسند. برای جزئیات، جانشینی‌ها را بررسی کنید.');
 const ev=[...events].filter(e=>category==='all'||category===e.category).sort((a,b)=>Math.abs(a.year-year)-Math.abs(b.year-year))[0];
 $('nearEvent').textContent=date(ev.year)+' · '+local(ev.name);$('nearEvent').onclick=()=>openRecord(ev.id);
 $('play').textContent=timer?tr('Ⅱ Pause','Ⅱ مکث'):tr('▷ Play','▷ پخش');
 $('category').innerHTML=['all','conquest','succession','building'].map(k=>'<option value="'+k+'" '+(category===k?'selected':'')+'>'+local(names[k])+'</option>').join('');
 $('gene').setAttribute('aria-pressed',mode==='gene');$('succession').setAttribute('aria-pressed',mode!=='gene');
 $('lineLegend').textContent=(mode==='gene'?tr('━ Parent–child   ··· Marriage','━ والد و فرزند   ··· ازدواج'):tr('⇢ Political successor','⇢ جانشین سیاسی'))+tr('   |   Thick bar: reign   ·   Thin: lifespan   ·   ◆ Event','   |   ضخیم: پادشاهی   ·   نازک: طول عمر   ·   ◆ رویداد');
 renderMap();renderTimeline();
}
function show(heading,html){stop();panel=heading;$('dialogKind').textContent=heading;$('body').innerHTML=html;if(!$('modal').open)$('modal').showModal();$('play').textContent=tr('▷ Play','▷ پخش')}
function refs(ids){return '<ul>'+ids.map(k=>'<li><a target="_blank" rel="noopener" href="'+sources[k][1]+'">'+sources[k][0]+'</a></li>').join('')+'</ul>'}
function openRecord(id,jump=true){
 const r=byId[id];if(!r)return;
 stop();cancelAnimationFrame(momentum);
 if(jump){if(events.includes(r)){if(r.place)placeFocus(r.place);navigate(r.year,r.place)}else if(people.includes(r)){navigate(anchor(r))}else{placeFocus(id);navigate(Math.max(year,r.start),id)}}
 let html='<h2>'+local(r.name)+'</h2><small>'+r.name[lang==='fa'?0:1]+'</small><p>'+local(r.bio)+'</p>';
 if(r.life)html+='<p>'+tr('Lifespan','طول عمر')+' · '+(r.id==='atossa'?'≈ ':'')+r.life.map(date).join(' – ')+'</p>';
 if(r.reigns?.length)html+='<p>'+tr('Reign','پادشاهی')+' · '+r.reigns.map(a=>a.map(date).join(' – ')).join(', ')+'</p>';
 if(r.year)html+='<p>'+date(r.year)+'</p>';
 if(r.control){const c=r.control.find(([a,b])=>inside(year,[a,b]));html+='<p>'+date(year)+' · '+(c?local(DATA.polities[c[2]].name):tr('Local control uncharted','فرمانروایی محلی ثبت نشده'))+'</p>'}
 if(r.coord)html+='<p dir="ltr">'+r.coord[1]+'° N · '+r.coord[0]+'° E</p>';
 for(const e of relationships.filter(e=>e.a===id||e.b===id)){const first=e.a===id,other=byId[first?e.b:e.a],label=e.kind==='parent'?(first?tr('Child','فرزند'):tr('Parent','والد')):e.kind==='succession'?(first?tr('Successor','جانشین'):tr('Predecessor','پیشین')):local(names.marriage);
 html+=button(other.id,label+' · '+local(other.name))}
 for(const linked of [...(r.people||[]),...(r.place?[r.place]:[]),...events.filter(e=>e.place===id||e.people.includes(id)).map(e=>e.id)])html+=button(linked,local(byId[linked].name));
 show(kind(r),html+'<details><summary>'+tr('Historical sources','منابع تاریخی')+'</summary>'+refs(r.sources)+'</details>');
}
function normalize(s){return s.normalize('NFKD').replace(/\p{M}/gu,'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).toLowerCase().trim()}
function searchPanel(){
 show(tr('Search the atlas','جستجو در اطلس'),'<input id="query" type="search" aria-label="'+tr('Search','جستجو')+'" placeholder="'+tr('Name, place, event or BCE year…','نام، مکان، رویداد یا سال پیش از میلاد…')+'"><div id="results"></div>');
 const update=()=>{const q=normalize($('query').value),yr=q.match(/^(-?\d+)\s*(bce?|پ\.م\.)?$/);
 let output='';
 if(yr&&inside(-Math.abs(+yr[1]),[-550,-330]))output='<button class="result" data-year="'+(-Math.abs(+yr[1]))+'">'+date(-Math.abs(+yr[1]))+'</button>';
 if(q&&normalize('Achaemenid Empire هخامنشیان شاهنشاهی هخامنشی Ancient Iran ایران باستان').includes(q))output+='<button class="result" data-year="-550">'+local(entityNames['Achaemenid Empire'])+'</button>';
 output+=records.filter(r=>normalize(r.name.join(' ')+' '+(r.alias||'')).includes(q)).map(r=>'<button class="result" data-record="'+r.id+'">'+local(r.name)+'<small>'+kind(r)+' · '+date(Math.max(-550,anchor(r)))+'</small></button>').join('');
 $('results').innerHTML=output||tr('No matching records.','موردی پیدا نشد.')};
 $('query').oninput=update;update();$('query').focus();
}
function layerPanel(){
 const labels={cities:['Cities and royal centers','شهرها و مراکز شاهی'],borders:['Dated political territories','قلمروهای سیاسی تاریخ‌دار'],modern:['Modern reference borders','مرزهای امروزی'],relief:['Shaded relief','ناهمواری‌ها'],events:['Event markers','نشان‌های رویداد'],life:['Lifespans','طول عمر']};
 show(tr('Atlas layers','لایه‌های اطلس'),Object.entries(labels).map(([k,v])=>'<label><input type="checkbox" data-layer="'+k+'" '+(layers[k]?'checked':'')+'> '+local(v)+'</label>').join('')+'<hr><label>'+tr('Map height','ارتفاع نقشه')+' <input id="size" type="range" min="260" max="630" value="'+$('map').clientHeight+'"></label>');
 $('size').oninput=e=>{document.documentElement.style.setProperty('--map-height',e.target.value+'px');remember('height',e.target.value)};
}
function notes(){show(tr('Sources & editorial notes','منابع و یادداشت‌ها'),'<h2>'+tr('Reading the atlas','راهنمای اطلس')+'</h2><p>'+tr('The two territorial reconstructions represent approximately 500 and 400 BCE. At other years, the shading uses the nearest dated reconstruction as a reference. Cities, events and rulers follow the selected year.','دو بازسازی قلمرو به حدود ۵۰۰ و ۴۰۰ پ.م. مربوط‌اند. در سال‌های دیگر، رنگ قلمروها نزدیک‌ترین بازسازی تاریخ‌دار را نشان می‌دهد. شهرها، رویدادها و شاهان بر اساس سال انتخابی نمایش داده می‌شوند.')+'</p><button data-year="-500">'+date(-500)+'</button><button data-year="-400">'+date(-400)+'</button><p>'+tr('A reign may touch another in the same year. The sequence in 424 BCE follows Greek accounts; Babylonian records differ. Genealogical lines connect people at available dates and do not date a birth or wedding.','دو دورهٔ پادشاهی ممکن است در یک سال به هم برسند. توالی ۴۲۴ پ.م. بر پایهٔ روایت یونانی است و اسناد بابلی تفاوت دارند. خطوط خویشاوندی تاریخ تولد یا ازدواج را تعیین نمی‌کنند.')+'</p>'+refs(Object.keys(sources)))}
document.addEventListener('click',e=>{if(suppressClick)return;const target=e.target.closest('[data-record],[data-year],[data-edge]');if(!target)return;
 if(target.dataset.record)openRecord(target.dataset.record);else if(target.dataset.year){$('modal').close();navigate(+target.dataset.year)}else{const edge=relationships.find(r=>r.id===target.dataset.edge);show(local(names[edge.kind]),button(edge.a,local(byId[edge.a].name))+' → '+button(edge.b,local(byId[edge.b].name))+refs(edge.sources))}});
document.addEventListener('change',e=>{if(e.target.dataset.layer){layers[e.target.dataset.layer]=e.target.checked;remember('layers',JSON.stringify(layers));render()}});
$('openProfile').onclick=()=>{const a=active();if(a.length===1)openRecord(a[0].id,false);else show(date(year),a.map(r=>button(r.id,local(r.name))).join(''))};
$('editYear').onclick=()=>{show(tr('Go to year','رفتن به سال'),'<form id="yearForm"><label>'+tr('Year BCE (330–550)','سال پیش از میلاد (۳۳۰–۵۵۰)')+'<input id="yearInput" type="number" min="330" max="550" required value="'+(-year)+'"></label><button>'+tr('Go','برو')+'</button></form>');$('yearForm').onsubmit=e=>{e.preventDefault();navigate(-Number($('yearInput').value));$('modal').close()}};
$('search').onclick=searchPanel;$('sources').onclick=notes;$('layers').onclick=layerPanel;
$('close').onclick=()=>$('modal').close();
$('language').onclick=()=>{lang=lang==='fa'?'en':'fa';remember('language',lang);render()};
$('theme').onclick=()=>{remember('dark',document.documentElement.toggleAttribute('data-dark'))};
$('gene').onclick=()=>{mode='gene';render()};$('succession').onclick=()=>{mode='succession';render()};
$('category').onchange=e=>{category=e.target.value;render()};
$('mplus').onclick=()=>mapZoom(1.25);$('mminus').onclick=()=>mapZoom(.8);$('reset').onclick=resetMap;
for(const [id,delta] of [['earlier',-1],['later',1]])$(id).onclick=()=>{stop();cancelAnimationFrame(momentum);navigate(year+delta)};
 $('tplus').onclick=()=>timelineZoom(.65);$('tminus').onclick=()=>timelineZoom(1/.65);
$('expandMap').onclick=()=>{
 const atlas=$('atlas');
 if(document.fullscreenElement)document.exitFullscreen();
 else if(atlas.requestFullscreen)atlas.requestFullscreen();
 else atlas.classList.toggle('expanded');
};
$('play').onclick=()=>{if(timer)stop();else{if(year===-330)navigate(-550);timer=setInterval(()=>{if(year>=-330){stop();render()}else navigate(year+1)},520)}render()};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('g[tabindex]')){e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}if($('modal').open||/input|select|button/i.test(e.target.tagName))return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();stop();navigate(year+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?10:1))}if(e.key==='/'){e.preventDefault();searchPanel()}});
try{Object.assign(layers,JSON.parse(pref('layers','{}')))}catch{}
document.documentElement.toggleAttribute('data-dark',pref('dark','false')==='true');
document.documentElement.style.setProperty('--map-height',pref('height','365')+'px');
new ResizeObserver(()=>{renderMap();renderTimeline()}).observe($('map'));
render();
