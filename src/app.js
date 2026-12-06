let panel=null,mobilePanel=null;
const names={culture:['Culture & science','فرهنگ و دانش'],society:['Society & politics','جامعه و سیاست'],conquest:['Conquest','فتوحات'],building:['Architecture','معماری'],succession:['Succession','جانشینی'],all:['All events','همهٔ رویدادها'],parent:['Parent → child','والد ← فرزند'],marriage:['Marriage','ازدواج']};
function render(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr';
 const labels={brand:['Iranian History Atlas','اطلس تاریخ ایران'],brandSub:['اطلس تاریخ ایران','Iranian History Atlas'],search:['⌕  Search','⌕  جستجو'],language:['فارسی','English'],sources:['Sources & notes','منابع و یادداشت‌ها'],period:['Ancient Iran  /  550–330 BCE','ایران باستان  /  ۵۵۰–۳۳۰ پ.م.'],title:['The Achaemenid Empire','شاهنشاهی هخامنشی'],legendTitle:['Map key','راهنمای نقشه'],layers:['Layers','لایه‌ها'],contextLabel:['On the throne','بر تخت شاهی'],gene:['Family ties','پیوندهای خانوادگی'],succession:['Political succession','جانشینی سیاسی'],eventLabel:['Nearest recorded event','نزدیک‌ترین رویداد ثبت‌شده'],dragHint:['Drag to travel · ← → one year','برای حرکت بکشید · ← → یک سال'],openProfile:['Explore profile ›','مشاهدهٔ زندگی‌نامه ‹'],relatedLabel:['Connected records at this date','رکوردهای مرتبط در این تاریخ']};
 for(const [id,pair] of Object.entries(labels))$(id).textContent=local(pair);
 for(const [id,en,fa] of [['theme','Appearance','روشنایی'],['mplus','Zoom map in','بزرگ‌نمایی نقشه'],['mminus','Zoom map out','کوچک‌نمایی نقشه'],['reset','Reset map','بازنشانی نقشه'],['expandMap','Full-screen atlas','اطلس تمام‌صفحه'],['tplus','Zoom timeline in','بزرگ‌نمایی زمان'],['tminus','Zoom timeline out','کوچک‌نمایی زمان'],['earlier','Previous year','سال قبل'],['later','Next year','سال بعد'],['editYear','Go to year','رفتن به سال'],['category','Filter events','فیلتر رویدادها'],['close','Close','بستن'],['chart','Interactive timeline','گاه‌شمار تعاملی']]){$(id).title=tr(en,fa);$(id).setAttribute('aria-label',tr(en,fa))}
 const state=historicalStateAt(year,preferredPeriod),period=state.primaryPeriod;
 $('title').textContent=local(period.name);
 $('homeAtlas').textContent=tr('⌂  Atlas home','⌂  خانهٔ اطلس');$('installAtlas').textContent=tr('Install / add to home screen','نصب / افزودن به صفحهٔ اصلی');$('authorSite').textContent=tr('Pouya Hosseini · personal website','پویا حسینی · وب‌سایت شخصی');$('atlasCopyright').textContent=tr('© 2026 Pouya Hosseini · original project contributions','© ۲۰۲۶ پویا حسینی · مشارکت‌های اصیل پروژه');
 $('travelLabel').textContent=tr('Travel through history','سفر در تاریخ');$('theme').textContent=document.documentElement.hasAttribute('data-dark')?tr('☀ Light appearance','☀ نمای روشن'):tr('◐ Dark appearance','◐ نمای تیره');$('menuToggle').setAttribute('aria-label',tr('Iranian History Atlas · menu','اطلس تاریخ ایران · منو'));
 $('period').textContent=date(period.start)+' – '+date(period.end);
 $('browseLabel').textContent=tr('Explore a period','انتخاب دوره');
 $('mobileRail').setAttribute('aria-label',tr('Map shortcuts','میان‌برهای نقشه'));
 for(const [id,en,fa,labelEn,labelFa] of [['mobileContext','Rulers and historical context','فرمانروایان و زمینهٔ تاریخی','Rulers','فرمانروایان'],['mobileLegend','Map key','راهنمای نقشه','Key','راهنما'],['mobileTools','Map controls and layers','کنترل‌ها و لایه‌های نقشه','Tools','ابزار']]){$(id).setAttribute('aria-label',tr(en,fa));$(id).title=tr(en,fa);$(id+'Label').textContent=tr(labelEn,labelFa)}
 $('mobileMoreContext').textContent=tr('Events & context','رویدادها و زمینهٔ تاریخی');
 $('mobileContextClose').setAttribute('aria-label',tr('Close panel','بستن پنل'));updateMobileTimelineLabel();
 $('browse').innerHTML=periods.map(p=>'<option value="'+p.id+'" '+(p===period?'selected':'')+'>'+local(p.name)+' · '+date(p.start)+'</option>').join('');
 $('whole').textContent=tr('Whole timeline','تمام گاه‌شمار');
 $('beginDate').textContent=date(FIRST);$('endDate').textContent=date(LAST);
 $('travel').min=ordinal(FIRST);$('travel').max=ordinal(LAST);$('travel').value=ordinal(year);$('travel').setAttribute('aria-label',tr('Travel through all years','حرکت در تمام سال‌ها'));$('travel').setAttribute('aria-valuetext',date(year));
 $('compare').textContent=comparisonYear===null?tr('Compare','مقایسه'):tr('Compare · on','مقایسه · فعال');
 $('compare').setAttribute('aria-pressed',String(comparisonYear!==null));
 $('toggleTimeline').textContent=$('timePane').classList.contains('compact-time')?tr('Expand chronology','گسترش گاه‌شمار'):tr('Minimize chronology','کوچک‌کردن گاه‌شمار');
 $('toggleTimeline').setAttribute('aria-expanded',String(!$('timePane').classList.contains('compact-time')));
 $('year').textContent=number(year);$('era').textContent=year<0?tr('BCE','پ.م.'):tr('CE','م.');
 $('earlier').disabled=year===FIRST;
 $('later').disabled=year===LAST;
 const rulers=state.activeRulers.filter(r=>!preferredPeriod||period.id!==preferredPeriod||r.period===preferredPeriod);$('who').textContent=rulers.map(p=>local(p.name)).join(' / ');
 $('desc').textContent=rulers.length===1?local(rulers[0].bio):tr('Several reigns meet in this calendar year. Explore the succession for individual accounts.','در این سال چند پادشاهی به هم می‌رسند. برای جزئیات، جانشینی‌ها را بررسی کنید.');
 if(!rulers.length){
  $('contextLabel').textContent=tr('Historical context','زمینهٔ تاریخی');
  $('who').textContent=local(period.name);$('desc').textContent=local(period.bio);
  $('openProfile').textContent=tr('Explore period ›','بررسی دوره ‹');
 }else{
  $('contextLabel').textContent=tr('Rulers & political leaders','فرمانروایان و رهبران سیاسی');
  if(rulers.length>1)$('desc').textContent=tr('These recorded terms include the selected year. Open a profile to explore succession and regional rule.','دورهٔ فرمانروایی این افراد سال انتخابی را در بر می‌گیرد. برای بررسی جانشینی و قلمرو، زندگی‌نامه را باز کنید.');
 }
 const rulerRecords=rulers.length?rulers:[period];
 const chip=$('mobileRulerName');chip.textContent=local(rulerRecords[0].name)+(rulerRecords.length>1?' +'+number(rulerRecords.length-1):'');
 chip.title=rulerRecords.map(p=>local(p.name)).join(' / ');chip.setAttribute('aria-label',tr('Explore: ','بررسی: ')+chip.title);
 const list=$('mobileRulerList');const signature=lang+'|'+rulerRecords.map(p=>p.id).join('|');
 if(list.dataset.records!==signature){list.replaceChildren(...rulerRecords.map(p=>{const b=document.createElement('button');b.type='button';b.textContent=local(p.name)+' ›';b.onclick=()=>openRecord(p.id,false);return b}));list.dataset.records=signature}
 const ev=[...events].filter(e=>category==='all'||category===e.category).sort((a,b)=>Math.abs(a.year-year)-Math.abs(b.year-year))[0];
 $('nearEvent').textContent=ev?date(ev.year)+' · '+local(ev.name):tr('No matching event','رویداد مرتبطی نیست');$('nearEvent').onclick=ev?()=>openRecord(ev.id):null;
 const connected=[...state.events.filter(e=>category==='all'||category===e.category),...themes.filter(t=>inside(year,[t.start,t.end])&&layers[t.type])];
 const related=selectedRecord?linkedPlaces(selectedRecord).map(id=>byId[id]).filter(p=>inside(year,[p.start,p.end??LAST])):[];
 $('relatedMap').innerHTML=[...new Map([...related,...connected].map(r=>[r.id,r])).values()].map(r=>button(r.id,local(r.name))).join('')||'<p>'+tr('No additional linked record at this year.','رکورد مرتبط دیگری برای این سال ثبت نشده است.')+'</p>';
 renderPlaybackControls();
 $('category').innerHTML=['all','conquest','succession','building','culture','society'].map(k=>'<option value="'+k+'" '+(category===k?'selected':'')+'>'+local(names[k])+'</option>').join('');
 $('clearBranch').hidden=!branchRoot;
 $('clearBranch').textContent=tr('Show all families','نمایش همهٔ خاندان‌ها');
 $('gene').setAttribute('aria-pressed',mode==='gene');$('succession').setAttribute('aria-pressed',mode!=='gene');
 $('lineLegend').textContent=(mode==='gene'?tr('━ Parent–child   ··· Marriage','━ والد و فرزند   ··· ازدواج'):tr('⇢ Political successor','⇢ جانشین سیاسی'))+tr('   |   Thick bar: reign   ·   Thin: lifespan   ·   ◆ Event','   |   ضخیم: پادشاهی   ·   نازک: طول عمر   ·   ◆ رویداد');
 renderMap(state);renderTimeline(state);
}
function show(heading,html,dock=false){stop();if(mobileLayout.matches)setMobilePanel(null);panel=heading;const dialog=$('modal');if(dialog.open&&dialog.classList.contains('record-dock')!==dock)dialog.close();dialog.classList.toggle('record-dock',dock);$('dialogKind').textContent=heading;$('body').innerHTML=html;if(!dialog.open){if(dock)dialog.show();else dialog.showModal()}updatePlaybackControls();if(dock){if(mobileLayout.matches)setMobileTimeline(false);scheduleWorkspace()}}
function refs(ids){return '<ul>'+ids.map(k=>'<li><a target="_blank" rel="noopener" href="'+sources[k][1]+'">'+sources[k][0]+'</a></li>').join('')+'</ul>'}
function openNeighbor(r){
 stop();cancelAnimationFrame(momentum);selectedRecord=r.id;layers.neighbors=true;remember('layers',JSON.stringify(layers));
 const state=historicalStateAt(year,preferredPeriod),related=state.neighborRelationships.filter(v=>v.neighboringPolityId===r.id),reference=layers.borders?state.mapReference:null;
 const mapped=reference&&mapNeighborIds.get(reference.id).includes(r.id);
 const typeNames={'frontier-zone':['Changing frontier zone','منطقهٔ مرزی متغیر'],'disputed-frontier':['Contested frontier','مرز مورد منازعه'],'territorial-border':['Documented territorial border','مرز سرزمینی مستند']};
 let html='<h2>'+local(r.name)+'</h2><p>'+local(r.bio)+'</p><p>'+tr(r.coverageEnd||r.coverageStart?'Catalogue coverage':'Conventional existence interval',r.coverageEnd||r.coverageStart?'پوشش فهرست':'بازهٔ قراردادی وجود')+' · '+date(r.start)+' – '+date(r.end)+'</p><p class="evidence-note">'+local(r.uncertainty)+'</p><h3>'+tr('Relationship at selected year','رابطه در سال انتخابی')+' · '+date(year)+'</h3>';
 if(!related.length)html+='<p>'+tr('No relationship has been catalogued for this year. This is a coverage gap, not evidence of absence.','برای این سال رابطه‌ای فهرست نشده است؛ این کمبود پوشش است، نه دلیل نبود رابطه.')+'</p>';
 for(const v of related)html+='<h4>'+local(byId[v.iranianPolityId].name)+' · '+local(typeNames[v.relationshipType])+'</h4><p>'+date(v.validFrom)+' – '+date(v.validUntil)+' · '+tr(v.confidenceLevel==='high'?'High confidence':'Moderate confidence',v.confidenceLevel==='high'?'اطمینان بالا':'اطمینان متوسط')+'</p><p>'+local(v.notes)+'</p>'+refs(v.sources);
 html+='<h3>'+tr('Territorial reconstruction','بازسازی قلمرو')+'</h3><p>'+ (mapped?tr('Existing approximate map reference: ','مرجع تقریبی موجود: ')+date(reference.year):tr('No matching territorial reconstruction is displayed for this year.','برای این سال بازسازی قلمرو متناظری نمایش داده نشده است.'))+'</p>';
 if(mapped)html+=refs(reference.sources);
 html+='<details><summary>'+tr('Polity sources','منابع حکومت')+'</summary>'+refs(r.sources)+'</details>';
 render();show(kind(r),html,true);
}
function openRecord(id,jump=true){
 const r=byId[id];if(!r)return;
 if(neighbors.includes(r)){openNeighbor(r);return}
 selectedRecord=id;
 if(r.type&&r.type in layers)layers[r.type]=true;
 if(r.type==='city')layers.cities=true;
 if(r.place&&byId[r.place]?.type in layers)layers[byId[r.place].type]=true;
 if(events.includes(r))layers.events=true;
 stop();cancelAnimationFrame(momentum);
 if(jump){if(periods.includes(r)){selectPeriod(r)}else if(events.includes(r)){preferredPeriod=null;if(r.place)placeFocus(r.place);navigate(r.year,r.place)}else if(people.includes(r)){preferredPeriod=r.period??null;const n=anchor(r),site=linkedPlaces(id).find(k=>inside(n,[byId[k].start,byId[k].end??LAST]));if(site){placeFocus(site);const p=byId[site];if(p.type in layers)layers[p.type]=true;if(p.type==='city')layers.cities=true}navigate(n,site||null)}else{placeFocus(id);navigate(clamp(year,r.start,r.end??LAST),id)}}
 let html='<h2>'+local(r.name)+'</h2><small>'+r.name[lang==='fa'?0:1]+'</small><p>'+local(r.bio)+'</p>';
 if(periods.includes(r)){
  html+='<p>'+date(r.start)+' – '+date(r.end)+'</p>';
  const members=people.filter(p=>p.period===r.id);
  if(members.length)html+='<h3>'+tr('People','چهره‌ها')+'</h3>'+members.map(p=>button(p.id,local(p.name))).join('');
  const peers=periods.filter(p=>p!==r&&p.start<r.end&&p.end>r.start);
  if(peers.length)html+='<h3>'+tr('Overlapping periods','دوره‌های هم‌زمان')+'</h3>'+peers.map(p=>button(p.id,local(p.name))).join('');
  const associated=events.filter(e=>inside(e.year,[r.start,r.end]));
  if(associated.length)html+='<h3>'+tr('Events in this interval','رویدادهای این بازه')+'</h3>'+associated.map(e=>button(e.id,local(e.name))).join('');
 }
 if(people.includes(r)&&familyMembers(id).size>1)html+='<button id="focusFamily">'+tr('Show this family on the timeline','نمایش این خاندان در گاه‌شمار')+'</button>';
 if(r.period)html+=button(r.period,local(byId[r.period].name));
 for(const art of DATA.artifacts.filter(a=>a.records.includes(id))){
  html+='<figure class="artifact"><img loading="lazy" src="'+art.image+'" alt=""><figcaption>'+local(art.name)+' · '+art.date+'<br><a href="'+art.source+'" target="_blank" rel="noopener">'+art.credit+' · '+art.license+'</a></figcaption></figure>';
 }
 if(r.activity)html+='<p>'+tr('Documented activity','فعالیت ثبت‌شده')+' · '+date(r.activity[0])+'</p>';
 if(r.life)html+='<p>'+tr('Lifespan','طول عمر')+' · '+(r.id==='atossa'||r.approx?'≈ ':'')+r.life.map(date).join(' – ')+'</p>';
 if(r.reigns?.length)html+='<p>'+tr('Rule / tenure','دورهٔ فرمانروایی')+' · '+r.reigns.map(a=>a.map(date).join(' – ')).join(', ')+'</p>';
 if(r.year)html+='<p>'+date(r.year)+'</p>';
 if(r.control){const c=r.control.find(([a,b])=>inside(year,[a,b]));html+='<p>'+date(year)+' · '+(c?local(DATA.polities[c[2]].name):tr('Local control uncharted','فرمانروایی محلی ثبت نشده'))+'</p>'}
 if(r.coord)html+='<p dir="ltr">'+r.coord[1]+'° N · '+r.coord[0]+'° E</p>';
 if(r.precision)html+='<p class="evidence-note">'+tr('Geographic precision: ','دقت جغرافیایی: ')+local(({schematic:['schematic connector, not surveyed','پیوند نموداری، نه مسیر نقشه‌برداری‌شده'],regional:['regional locator, no territorial claim','نشانگر منطقه‌ای، بدون ادعای مرزی']})[r.precision]||[r.precision,r.precision])+'</p>';
 if(r.start!==undefined&&!periods.includes(r))html+='<p>'+tr('Display interval','بازهٔ نمایش')+' · '+date(r.start)+' – '+date(r.end??LAST)+'</p>';
 for(const k of [...new Set([...(r.links||[]),...(r.places||[]),...themes.filter(t=>t.links?.includes(id)).map(t=>t.id),...people.filter(p=>p.places?.includes(id)).map(p=>p.id)])])html+=button(k,local(byId[k].name));
 for(const e of relationships.filter(e=>e.a===id||e.b===id)){const first=e.a===id,other=byId[first?e.b:e.a],label=e.kind==='parent'?(first?tr('Child','فرزند'):tr('Parent','والد')):e.kind==='succession'?(first?tr('Successor','جانشین'):tr('Predecessor','پیشین')):local(names.marriage);
 html+=button(other.id,label+' · '+local(other.name))}
 for(const linked of [...(r.people||[]),...(r.place?[r.place]:[]),...events.filter(e=>e.place===id||e.people.includes(id)).map(e=>e.id)])html+=button(linked,local(byId[linked].name));
 if(!jump)render();
 show(kind(r),html+'<details><summary>'+tr('Historical sources','منابع تاریخی')+'</summary>'+refs(r.sources)+'</details>',true);
 if($('focusFamily'))$('focusFamily').onclick=()=>{
  branchRoot=id;mode='gene';layers.figures=true;layers.kin=true;layers.life=true;
  const ranges=[...familyMembers(id)].map(k=>byId[k].life||byId[k].reigns[0]||byId[k].activity);
  const a=Math.min(...ranges.map(r=>ordinal(r[0]))),b=Math.max(...ranges.map(r=>ordinal(r[1])));
  span=Math.max(24,(b-a)*1.25);$('modal').close();navigate(historical(Math.round((a+b)/2)));
 };
}
function normalize(s){return s.normalize('NFKD').replace(/\p{M}/gu,'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).toLowerCase().trim()}
function searchPanel(){
 show(tr('Search the atlas','جستجو در اطلس'),'<input id="query" type="search" aria-label="'+tr('Search','جستجو')+'" placeholder="'+tr('Name, place, event or year…','نام، مکان، رویداد یا سال…')+'"><div id="results"></div>');
 $('query').insertAdjacentHTML('afterend','<select id="searchType" aria-label="'+tr('Record type','نوع رکورد')+'">'+[['all',tr('All records','همهٔ رکوردها')],['period',tr('Periods & dynasties','دوره‌ها و دودمان‌ها')],['neighbor',tr('Neighboring polities','حکومت‌های همسایه')],['person',tr('People','چهره‌ها')],['place',tr('Places','مکان‌ها')],['event',tr('Events','رویدادها')],['theme',tr('Routes, regions & administration','راه‌ها، مناطق و اداره')],['family',tr('Family relationships','پیوندهای خانوادگی')]].map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select>');
 $('searchType').insertAdjacentHTML('afterend','<select id="searchPeriod" aria-label="'+tr('Filter by period','فیلتر دوره')+'"><option value="">'+tr('All periods','همهٔ دوره‌ها')+'</option>'+periods.map(p=>'<option value="'+p.id+'">'+local(p.name)+'</option>').join('')+'</select><select id="searchRegion" aria-label="'+tr('Filter by region','فیلتر منطقه')+'"><option value="">'+tr('All regions','همهٔ مناطق')+'</option>'+Object.entries(regionNames).map(([id,n])=>'<option value="'+id+'">'+local(n)+'</option>').join('')+'</select>');
 const update=()=>{const q=normalize($('query').value),yr=q.match(/^(-?\d+)\s*(bce?|ce|ad|پ\.م\.|م\.)?$/);
 let output='';
 if(yr){
  const n=Number(yr[1]),values=yr[2]?[(/^(bc|پ)/.test(yr[2])?-1:1)*Math.abs(n)]:(n<0?[n]:[n,-n]);
  for(const candidate of values.filter(n=>n&&inside(n,[FIRST,LAST])))output+='<button class="result" data-year="'+candidate+'">'+date(candidate)+'</button>';
 }
 const type=$('searchType').value;
 const scope=byId[$('searchPeriod').value],region=$('searchRegion').value;
 const subset={period:periods,neighbor:neighbors,person:people,place:places,event:events,theme:themes,family:[],all:records}[type].filter(r=>{
  if(region&&r.region!==region&&byId[r.place]?.region!==region)return false;
  const a=anchor(r),b=r.end??r.reigns?.at(-1)?.[1]??r.life?.[1]??r.activity?.[1]??a;
  return !scope||(a<=scope.end&&b>=scope.start);
 });
 if(type==='family')output+=relationships.filter(e=>e.kind!=='succession'&&normalize([...byId[e.a].name,...byId[e.b].name,...names[e.kind]].join(' ')).includes(q)).map(e=>'<button class="result" data-edge="'+e.id+'">'+local(byId[e.a].name)+' · '+local(byId[e.b].name)+'<small>'+local(names[e.kind])+'</small></button>').join('');
 output+=subset.filter(r=>normalize(r.name.join(' ')+' '+(r.alias||'')).includes(q)).map(r=>'<button class="result" data-record="'+r.id+'">'+local(r.name)+'<small>'+kind(r)+' · '+date(Math.max(FIRST,anchor(r)))+'</small></button>').join('');
 $('results').innerHTML=output||tr('No matching records.','موردی پیدا نشد.')};
 $('query').oninput=update;for(const id of ['searchType','searchPeriod','searchRegion'])$(id).onchange=update;update();$('query').focus();
}
function layerPanel(){
 const labels={periods:['Period and dynasty bands','نوار دوره‌ها و دودمان‌ها'],neighbors:['Neighboring polities · documented relationships','حکومت‌های همسایه · روابط مستند'],figures:['People and reigns','چهره‌ها و فرمانروایان'],kin:['Relationship lines','خطوط پیوند'],cities:['Cities and royal centers','شهرها و مراکز شاهی'],borders:['Dated political territories','قلمروهای سیاسی تاریخ‌دار'],modern:['Modern reference borders','مرزهای امروزی'],relief:['Shaded relief','ناهمواری‌ها'],events:['Event markers','نشان‌های رویداد'],life:['Lifespans','طول عمر'],archaeology:['Archaeological sites','محوطه‌های باستان‌شناسی'],heritage:['Monuments & heritage','یادمان‌ها و میراث'],route:['Schematic trade / communication routes','راه‌های نموداری تجارت و ارتباط'],admin:['Administrative reference points','نقاط مرجع اداری'],regional:['Regional political presence (not borders)','حضور سیاسی منطقه‌ای (نه مرز)'],battle:['Approximate battle regions','مناطق تقریبی نبرد'],hydrology:['Rivers and lakes','رودها و دریاچه‌ها'],migration:['Schematic historical migrations','مهاجرت‌های تاریخی نموداری'],campaign:['Schematic historical campaigns','لشکرکشی‌های تاریخی نموداری'],evidence:['Objects, inscriptions and archives','اشیا، کتیبه‌ها و بایگانی‌ها']};
 show(tr('Atlas layers','لایه‌های اطلس'),Object.entries(labels).map(([k,v])=>'<label><input type="checkbox" data-layer="'+k+'" '+(layers[k]?'checked':'')+'> '+local(v)+'</label>').join('')+'<hr><label>'+tr('Timeline height','ارتفاع گاه‌شمار')+' <input id="size" type="range" min="'+timelineMinHeight()+'" max="'+timelineMaxHeight()+'" value="'+clamp(timelineHeight,timelineMinHeight(),timelineMaxHeight())+'"></label>');
 $('size').oninput=e=>setTimelineHeight(Number(e.target.value));
}
function notes(){show(tr('Sources & editorial notes','منابع و یادداشت‌ها'),'<h2>'+tr('Reading the atlas','راهنمای اطلس')+'</h2><p>'+tr('Years run from Paleolithic Zagros sites to contemporary Iran. Colored timeline bands can overlap. Map shading uses a dated reconstruction in the applicable historical interval. In archaeological periods, site markers convey settlement evidence. City display intervals indicate coverage in this edition.','گاه‌شمار از محوطه‌های پارینه‌سنگی زاگرس تا ایران معاصر را در بر می‌گیرد. نوارهای رنگی دوره‌های هم‌زمان را نشان می‌دهند. مرزها از بازسازی تاریخ‌دار در بازهٔ مربوط گرفته شده‌اند. برای دوره‌های باستان‌شناختی، محوطه‌های مستند نمایش داده می‌شوند.')+'</p><button data-year="-500">'+date(-500)+'</button><button data-year="-400">'+date(-400)+'</button><p>'+tr('A reign may touch another in the same year. The brief succession in 424–423 BCE follows Greek accounts; Babylonian records differ. Darius II is shown in 423–404 BCE following the general Iranica chronology, with a different end date in the specialist entry. Genealogical lines connect people at available dates and do not date a birth or wedding.','دو دورهٔ پادشاهی ممکن است در یک سال به هم برسند. توالی کوتاه ۴۲۴–۴۲۳ پ.م. بر پایهٔ روایت یونانی است و اسناد بابلی تفاوت دارند. دورهٔ داریوش دوم بر اساس گاه‌شماری عمومی ایرانیکا ۴۲۳–۴۰۴ پ.م. نمایش داده شده؛ مدخل تخصصی تاریخ پایان متفاوتی دارد. خطوط خویشاوندی تاریخ تولد یا ازدواج را تعیین نمی‌کنند.')+'</p><h3>'+tr('Authorship & rights','پدیدآورنده و حقوق')+'</h3><p>'+tr('Independent project by Pouya Hosseini. Original code is GPL-3.0; original editorial prose is CC BY 4.0. Third-party rights and attributions remain in force.','پروژهٔ مستقل پویا حسینی. کد اصلی تحت GPL-3.0 و متن‌های تألیفی تحت CC BY 4.0 هستند. حقوق و انتساب منابع دیگر محفوظ است.')+'</p><p><a href="./NOTICE.txt" target="_blank" rel="noopener">'+tr('Rights and credits','حقوق و اعتبارها')+'</a> · <a href="https://drpouyahosseini.github.io/projects.html" target="_blank" rel="noopener noreferrer">'+tr('Personal website','وب‌سایت شخصی')+'</a></p>'+refs(Object.keys(sources)))}
document.addEventListener('click',e=>{if(suppressClick)return;const target=e.target.closest('[data-record],[data-year],[data-edge]');if(!target)return;
 if(target.dataset.record)openRecord(target.dataset.record);else if(target.dataset.year){$('modal').close();navigate(+target.dataset.year)}else{const edge=relationships.find(r=>r.id===target.dataset.edge);show(local(names[edge.kind]),button(edge.a,local(byId[edge.a].name))+' → '+button(edge.b,local(byId[edge.b].name))+refs(edge.sources))}});
document.addEventListener('change',e=>{if(e.target.dataset.layer){layers[e.target.dataset.layer]=e.target.checked;remember('layers',JSON.stringify(layers));render()}});
$('openProfile').onclick=()=>{const a=active().filter(r=>!preferredPeriod||currentPeriod().id!==preferredPeriod||r.period===preferredPeriod);if(!a.length)openRecord(currentPeriod().id,false);else if(a.length===1)openRecord(a[0].id,false);else show(date(year),a.map(r=>button(r.id,local(r.name))).join(''))};
function selectPeriod(p){
 stop();cancelAnimationFrame(momentum);preferredPeriod=p.id;branchRoot=null;
 span=clamp((ordinal(p.end)-ordinal(p.start))*1.4,25,ordinal(LAST)-ordinal(FIRST));enableAutoFit();
 navigate(historical(Math.round((ordinal(p.start)+ordinal(p.end))/2)));
}
$('browse').onchange=e=>{if(mobileLayout.matches)setMobilePanel(null);selectPeriod(byId[e.target.value])};
$('travel').oninput=e=>{stop();cancelAnimationFrame(momentum);preferredPeriod=null;navigate(historical(+e.target.value))};
$('clearBranch').onclick=()=>{branchRoot=null;render()};
$('whole').onclick=()=>{toggleMenu(false);if(mobileLayout.matches)setMobileTimeline(true);branchRoot=null;stop();cancelAnimationFrame(momentum);preferredPeriod=null;span=(ordinal(LAST)-ordinal(FIRST))*1.04;navigate(historical(Math.round((ordinal(FIRST)+ordinal(LAST))/2)))};
$('editYear').onclick=()=>{
 show(tr('Go to year','رفتن به سال'),'<form id="yearForm"><label>'+tr('Year','سال')+'<input id="yearInput" type="number" min="1" required value="'+Math.abs(year)+'"></label><select aria-label="'+tr('Era','مبدأ')+'" id="yearEra"><option value="-1">'+tr('BCE','پیش از میلاد')+'</option><option value="1">'+tr('CE','میلادی')+'</option></select><button>'+tr('Go','برو')+'</button></form>');
 $('yearEra').value=year<0?-1:1;
 const bounds=()=>$('yearInput').max=$('yearEra').value==='-1'?-FIRST:LAST;
 bounds();$('yearEra').onchange=bounds;
 $('yearForm').onsubmit=e=>{e.preventDefault();navigate(Number($('yearEra').value)*Number($('yearInput').value));$('modal').close()};
};
function comparisonPanel(){
 show(tr('Compare dated territories','مقایسهٔ قلمروهای تاریخ‌دار'),'<p>'+tr('The selected date remains on the map. A dashed blue outline shows a second dated reconstruction. Outlines do not imply exact contemporary borders.','تاریخ انتخابی روی نقشه باقی می‌ماند. خط آبی نقطه‌چین بازسازی تاریخ‌دار دوم را نشان می‌دهد. خطوط بیانگر مرزهای دقیق نیستند.')+'</p><label>'+tr('Reference reconstruction','بازسازی مرجع')+'<select id="compareSelect">'+territorialMaps.map(s=>'<option value="'+s.year+'" '+(comparisonYear===s.year?'selected':'')+'>'+date(s.year)+' · '+local(entityLabel(s.primary))+'</option>').join('')+'</select></label><button id="applyCompare">'+tr('Show comparison','نمایش مقایسه')+'</button><button id="clearCompare">'+tr('Clear comparison','پاک‌کردن مقایسه')+'</button>');
 if(comparisonYear===null)$('compareSelect').value=String(nearestTerritorialMap(year)?.year??territorialMaps[0].year);
 $('applyCompare').onclick=()=>{comparisonYear=Number($('compareSelect').value);layers.borders=true;$('modal').close();render()};
 $('clearCompare').onclick=()=>{comparisonYear=null;$('modal').close();render()};
}
$('compare').onclick=comparisonPanel;
$('toggleTimeline').onclick=()=>{$('timePane').classList.toggle('compact-time');render();scheduleWorkspace()};
function toggleMenu(open){
 if(open&&mobileLayout.matches)setMobilePanel(null);
 $('atlasMenu').hidden=!open;$('menuToggle').setAttribute('aria-expanded',String(open));
}
$('menuToggle').onclick=()=>toggleMenu($('atlasMenu').hidden);
document.addEventListener('pointerdown',e=>{if(!$('atlasMenu').hidden&&!e.target.closest('.atlas-brand'))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('atlasMenu').hidden){toggleMenu(false);$('menuToggle').focus()}});
$('search').onclick=()=>{toggleMenu(false);searchPanel()};$('sources').onclick=()=>{toggleMenu(false);notes()};$('layers').onclick=layerPanel;
$('close').onclick=()=>$('modal').close();
$('modal').addEventListener('close',()=>{if(!$('modal').open&&$('modal').classList.contains('record-dock')){$('modal').classList.remove('record-dock');render();scheduleWorkspace()}});
$('language').onclick=()=>{toggleMenu(false);lang=lang==='fa'?'en':'fa';remember('language',lang);const r=byId[selectedRecord];if($('modal').open&&$('modal').classList.contains('record-dock')&&neighbors.includes(r))openNeighbor(r);else render()};
$('theme').onclick=()=>{remember('dark',document.documentElement.toggleAttribute('data-dark'));render();toggleMenu(false)};
$('gene').onclick=()=>{mode='gene';render()};$('succession').onclick=()=>{mode='succession';render()};
$('category').onchange=e=>{category=e.target.value;render()};
$('autoFit').onclick=()=>toggleAutoFit();$('mplus').onclick=()=>mapZoom(1.25);$('mminus').onclick=()=>mapZoom(.8);$('reset').onclick=resetMap;
for(const [id,delta] of [['earlier',-1],['later',1]])$(id).onclick=()=>{stop();cancelAnimationFrame(momentum);navigate(advance(year,delta))};
 $('tplus').onclick=()=>timelineZoom(.65);$('tminus').onclick=()=>timelineZoom(1/.65);
$('expandMap').onclick=()=>{
 const atlas=$('atlas');
 if(document.fullscreenElement)document.exitFullscreen();
 else if(atlas.requestFullscreen)atlas.requestFullscreen();
 else atlas.classList.toggle('expanded');
};
$('play').onclick=togglePlayback;
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('g[tabindex]')){e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}if($('modal').open||/input|select|button/i.test(e.target.tagName))return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();stop();navigate(advance(year,(e.key==='ArrowRight'?1:-1)*(e.shiftKey?10:1)))}if(e.key==='/'){e.preventDefault();searchPanel()}});
try{Object.assign(layers,JSON.parse(pref('layers','{}')))}catch{}
document.documentElement.toggleAttribute('data-dark',pref('dark','false')==='true');
syncTimelineHeight();
function setMobilePanel(next){
 mobilePanel=mobileLayout.matches?next:null;
 const atlas=$('atlas');
 if(mobilePanel)atlas.dataset.mobilePanel=mobilePanel;else delete atlas.dataset.mobilePanel;
 delete atlas.dataset.moreContext;$('mobileMoreContext').setAttribute('aria-expanded','false');
 for(const [name,id] of [['context','mobileContext'],['legend','mobileLegend'],['tools','mobileTools']])$(id).setAttribute('aria-expanded',String(mobilePanel===name));
 $('mobileRulerName').setAttribute('aria-expanded',String(mobilePanel==='context'));
 if(mobileLayout.matches)$('contextDetails').open=mobilePanel==='context'||mobilePanel==='legend';
}
function updateMobileTimelineLabel(){
 const open=mobileLayout.matches&&!$('timePane').classList.contains('mobile-timeline-closed');
 $('mobileTimeline').setAttribute('aria-expanded',String(open));
 $('mobileTimeline').setAttribute('aria-label',open?tr('Close timeline','بستن گاه‌شمار'):tr('Open timeline','بازکردن گاه‌شمار'));
 $('mobileTimeline').title=$('mobileTimeline').getAttribute('aria-label');
 $('mobileTimelineLabel').textContent=open?tr('Close','بستن'):tr('Timeline','گاه‌شمار');
}
function setMobileTimeline(open){
 const time=$('timePane');
 time.classList.toggle('mobile-timeline-closed',mobileLayout.matches&&!open);
 if(open&&mobileLayout.matches)time.classList.remove('compact-time');
 updateMobileTimelineLabel();syncTimelineHeight();
 // A full rerender keeps chronology, accessible labels and camera in sync.
 render();scheduleWorkspace();
}
for(const [name,id] of [['context','mobileContext'],['legend','mobileLegend'],['tools','mobileTools']]){
 $(id).onclick=()=>{toggleMenu(false);if($('modal').open&&$('modal').classList.contains('record-dock'))$('modal').close();const next=mobilePanel===name?null:name;if(next&&next!=='tools'&&!$('timePane').classList.contains('mobile-timeline-closed'))setMobileTimeline(false);setMobilePanel(next)};
}
$('mobileRulerName').onclick=()=>$('mobileContext').click();
$('mobileMoreContext').onclick=()=>{const a=$('atlas'),open=a.dataset.moreContext!=='true';if(open)a.dataset.moreContext='true';else delete a.dataset.moreContext;$('mobileMoreContext').setAttribute('aria-expanded',String(open))};
$('mobileContextClose').onclick=()=>{const id=mobilePanel==='legend'?'mobileLegend':'mobileContext';setMobilePanel(null);$(id).focus()};
$('mobileTimeline').onclick=()=>{setMobilePanel(null);setMobileTimeline($('timePane').classList.contains('mobile-timeline-closed'))};
$('contextDetails').addEventListener('toggle',()=>{if(mobileLayout.matches&&mobilePanel==='context'&&!$('contextDetails').open)setMobilePanel(null)});
document.addEventListener('pointerdown',e=>{
 if(!mobileLayout.matches||!mobilePanel)return;
 if(e.target.closest('#mobileRail'))return;
 const insidePanel=mobilePanel==='tools'?e.target.closest('#mapControls'):e.target.closest('#contextPane');
 if(!insidePanel)setMobilePanel(null);
});
document.addEventListener('click',e=>{
 if(!mobileLayout.matches||!$('modal').open||!$('modal').classList.contains('record-dock'))return;
 if(e.target.closest('#modal,[data-record],[data-territory],[data-map-entity],[data-edge],#mobileRail'))return;
 if(e.target.closest('#map'))$('modal').close();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&mobilePanel){const id={context:'mobileContext',legend:'mobileLegend',tools:'mobileTools'}[mobilePanel];setMobilePanel(null);$(id).focus()}
});
function applyMobileLayout(){
 setMobilePanel(null);$('contextDetails').open=!mobileLayout.matches;
 $('timePane').classList.toggle('mobile-timeline-closed',mobileLayout.matches);
 if(!mobileLayout.matches)$('timePane').classList.remove('compact-time');
 updateMobileTimelineLabel();render();scheduleWorkspace();
}
mobileLayout.addEventListener('change',applyMobileLayout);
$('contextDetails').open=!mobileLayout.matches;
$('timePane').classList.toggle('mobile-timeline-closed',mobileLayout.matches);
function updateWorkspace(){
 syncTimelineHeight();
 const style=document.documentElement.style;
 for(const [id,key,pad] of [['hud','--hud-height',12],['timePane','--timeline-height',12],['contextPane','--context-height',0]]){
   const value=Math.ceil($(id).getBoundingClientRect().height+pad)+'px';
   if(style.getPropertyValue(key)!==value)style.setProperty(key,value);
 }
}
let resizeFrame=0;
function scheduleWorkspace(){
 cancelAnimationFrame(resizeFrame);
 resizeFrame=requestAnimationFrame(()=>{updateWorkspace();renderMap()});
}
const workspaceObserver=new ResizeObserver(scheduleWorkspace);
for(const id of ['hud','timePane','contextPane'])workspaceObserver.observe($(id));
new ResizeObserver(()=>{updateWorkspace();renderMap();renderTimeline()}).observe($('map'));
render();updateWorkspace();renderMap();

