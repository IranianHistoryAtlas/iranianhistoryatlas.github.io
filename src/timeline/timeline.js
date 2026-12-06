let drag=null,momentum=0,suppressClick=false,showWideFigures=false;
let timelineHeight=Math.max(95,Number(pref('timeline-height','180'))||180),timelineResizeDrag=null;
let playSpeed=pref('play-speed','1');
if(!['1','2','3','4','5','adaptive'].includes(playSpeed))playSpeed='1';
const playbackMilestones=[...new Set([
 ...events.map(e=>ordinal(e.year)),
 ...periods.flatMap(p=>[ordinal(p.start),ordinal(p.end),ordinal(p.end)+1]),
 ...people.flatMap(p=>p.reigns.flatMap(r=>[ordinal(r[0]),ordinal(r[1]),ordinal(r[1])+1])),
 ...DATA.snapshots.filter(s=>!s.excluded).flatMap(s=>[ordinal(s.year),ordinal(s.valid[0]),ordinal(s.valid[1])+1]),
 ...neighbors.flatMap(p=>[ordinal(p.start),ordinal(p.end),ordinal(p.end)+1]),
 ...neighborrelations.flatMap(r=>[ordinal(r.validFrom),ordinal(r.validUntil),ordinal(r.validUntil)+1]),
 ...(DATA.maptransitions||[]).flatMap(t=>[ordinal(t.year),ordinal(t.year)+1])
].filter(n=>n>=ordinal(FIRST)&&n<=ordinal(LAST)))].sort((a,b)=>a-b);
function playbackStride(n=year){
 if(playSpeed!=='adaptive')return 1;
 const candidates=periodsAt(n),p=candidates.find(p=>p.id===preferredPeriod)||candidates.at(-1);
 return Math.max(1,Math.ceil((p?ordinal(p.end)-ordinal(p.start)+1:1)/110));
}
function nextPlaybackYear(n=year){
 const o=ordinal(n),target=Math.min(ordinal(LAST),o+playbackStride(n));
 if(playSpeed!=='adaptive')return historical(target);
 const next=playbackMilestones.find(v=>v>o);
 return historical(next!==undefined?Math.min(next,target):target);
}
function playbackDelay(){
 return playSpeed==='adaptive'?(playbackMilestones.includes(ordinal(year))?600:340):Math.round(520/Number(playSpeed));
}
function updatePlaybackControls(){
 const play=$('play'),rate=$('playRate'),speed=$('playSpeed');
 play.textContent=timer!==null?tr('Ⅱ Pause','Ⅱ مکث'):tr('▷ Play','▷ پخش');
 play.setAttribute('aria-pressed',String(timer!==null));
 speed.value=playSpeed;
 $('mobilePlay').textContent=timer!==null?tr('Ⅱ Pause','Ⅱ مکث'):tr('▷ Play','▷ پخش');
 $('mobilePlay').setAttribute('aria-pressed',String(timer!==null));$('mobileSpeed').value=playSpeed;
 rate.textContent=playSpeed==='adaptive'?tr('Up to ','تا ')+number(playbackStride())+tr(' yr/step',' سال/گام'):'';
 rate.hidden=playSpeed!=='adaptive';
}
function renderPlaybackControls(){
 const speed=$('playSpeed'),options=[...['1','2','3','4','5'].map(n=>[n,number(+n)+'×']),['adaptive',tr('Adaptive','تطبیقی')]];
 if(speed.dataset.language!==lang){
  speed.innerHTML=options.map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('');
  speed.dataset.language=lang;
  $('mobileSpeed').innerHTML=speed.innerHTML;
 }
 speed.title=tr('Fixed speeds advance every year. Adaptive accelerates long periods and pauses on recorded milestones.','سرعت‌های ثابت سال‌به‌سال هستند؛ حالت تطبیقی در دوره‌های طولانی سریع‌تر است و بر نقاط عطف ثبت‌شده مکث می‌کند.');
 speed.setAttribute('aria-label',tr('Playback speed','سرعت پخش'));
 $('mobileSpeed').setAttribute('aria-label',speed.getAttribute('aria-label'));$('mobileSpeed').title=speed.title;$('mobilePlayback').setAttribute('aria-label',tr('Timeline playback and sound','پخش گاه‌شمار و صدا'));
 updatePlaybackControls();
}
function schedulePlayback(){
 timer=setTimeout(()=>{
   if(year>=LAST){stop();return}
   navigate(nextPlaybackYear());
   if(year>=LAST){stop();return}
   schedulePlayback();
 },playbackDelay());
}
function togglePlayback(){
 if(timer!==null){stop();return}
 cancelAnimationFrame(momentum);drag=null;
 if(year>=LAST)navigate(FIRST);
 schedulePlayback();updatePlaybackControls();
}
function changePlaybackSpeed(value){
 if(!['1','2','3','4','5','adaptive'].includes(value))return;
 playSpeed=value;remember('play-speed',value);
 if(timer!==null){clearTimeout(timer);schedulePlayback()}
 updatePlaybackControls();scheduleWorkspace();
}
function timelineMinHeight(){return mobileLayout.matches&&innerHeight<=450&&innerWidth>innerHeight?72:95}
function timelineMaxHeight(){
 const atlas=$('atlas').getBoundingClientRect(),hud=$('hud').getBoundingClientRect(),pane=$('timePane');
 const mobile=mobileLayout.matches,controls=pane.querySelector('.toolshelf').offsetHeight,footer=pane.querySelector('.timelinefoot').offsetHeight;
 // On a phone the date/playback strip is part of the panel, not a floating control.
 // Budget its actual height and reserve a usable map strip rather than letting
 // Fit rows cover the workspace on small or landscape devices.
 const dateHeight=mobile?pane.querySelector('.mapDate').offsetHeight:0;
 const reserve=mobile?(innerHeight<=450?68:innerHeight<=680?105:140):205;
 return Math.max(timelineMinHeight(),Math.floor(atlas.bottom-hud.bottom-controls-footer-$('timelineResize').parentElement.offsetHeight-dateHeight-reserve-(mobile?14:0)));
}
function syncTimelineHeight(){
 const min=timelineMinHeight(),max=timelineMaxHeight(),actual=Math.round(clamp(timelineHeight,min,max)),style=document.documentElement.style;
 if(style.getPropertyValue('--timeline-limit')!==actual+'px')style.setProperty('--timeline-limit',actual+'px');
 const handle=$('timelineResize'),compact=$('timePane').classList.contains('compact-time');
 handle.setAttribute('aria-valuemin',String(compact?39:min));handle.setAttribute('aria-valuemax',String(max));
 handle.setAttribute('aria-valuenow',String(compact?39:actual));
 handle.setAttribute('aria-valuetext',number(compact?39:actual)+tr(' pixels',' پیکسل'));
 if($('size')){$('size').min=String(min);$('size').max=String(max);$('size').value=String(actual)}
}
function refreshTimelinePanel(){
 syncTimelineHeight();
 $('toggleTimeline').textContent=$('timePane').classList.contains('compact-time')?tr('Expand chronology','گسترش گاه‌شمار'):tr('Minimize chronology','کوچک‌کردن گاه‌شمار');
 $('toggleTimeline').setAttribute('aria-expanded',String(!$('timePane').classList.contains('compact-time')));
 scheduleWorkspace();
}
function setTimelineHeight(value,persist=true){
 $('timePane').classList.remove('compact-time');
 timelineHeight=Math.round(clamp(value,timelineMinHeight(),timelineMaxHeight()));
 if(persist)remember('timeline-height',timelineHeight);
 refreshTimelinePanel();
}
function fitTimelineRows(){
 const content=$('chart').querySelector('svg');
 setTimelineHeight(content?Math.ceil(content.getBoundingClientRect().height):180);
 $('chart').scrollTop=0;
}
function renderTimelinePanel(){
 $('resizeLabel').textContent=tr('Drag to resize','برای تغییر اندازه بکشید');
 $('timelineResize').title=tr('Drag up/down to resize. Arrow keys resize; Home/End set minimum/maximum. Double-click fits rows.','برای تغییر ارتفاع بالا یا پایین بکشید. کلیدهای جهت‌دار، Home/End و دوبار کلیک نیز قابل استفاده‌اند.');
 $('timelineResize').setAttribute('aria-label',tr('Resize timeline height','تغییر ارتفاع گاه‌شمار'));
 $('fitRows').textContent=tr('↕ Fit rows','↕ نمایش ردیف‌ها');
 $('fitRows').title=tr('Fit network rows vertically without changing the year range','تنظیم ارتفاع ردیف‌های شبکه بدون تغییر بازهٔ زمانی');
 $('wideFigures').hidden=span<=1200||!layers.figures;
 $('wideFigures').textContent=showWideFigures?tr('Hide figures','پنهان‌کردن چهره‌ها'):tr('Show figures','نمایش چهره‌ها');
 $('wideFigures').setAttribute('aria-pressed',String(showWideFigures));
 syncTimelineHeight();
}
const resizeHandle=$('timelineResize');
resizeHandle.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;e.preventDefault();
 timelineResizeDrag={id:e.pointerId,y:e.clientY,h:$('chart').clientHeight};
 resizeHandle.setPointerCapture(e.pointerId);document.documentElement.classList.add('resizing-timeline');
});
resizeHandle.addEventListener('pointermove',e=>{
 if(!timelineResizeDrag||timelineResizeDrag.id!==e.pointerId)return;
 setTimelineHeight(timelineResizeDrag.h+timelineResizeDrag.y-e.clientY,false);
});
function endTimelineResize(e){
 if(!timelineResizeDrag||timelineResizeDrag.id!==e.pointerId)return;
 timelineResizeDrag=null;document.documentElement.classList.remove('resizing-timeline');
 remember('timeline-height',timelineHeight);
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])resizeHandle.addEventListener(type,endTimelineResize);
resizeHandle.addEventListener('dblclick',fitTimelineRows);
resizeHandle.addEventListener('keydown',e=>{
 if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();e.stopPropagation();
 const h=$('chart').clientHeight;
 setTimelineHeight(e.key==='Home'?timelineMinHeight():e.key==='End'?timelineMaxHeight():h+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?80:24));
});
$('fitRows').onclick=fitTimelineRows;
$('wideFigures').onclick=()=>{showWideFigures=!showWideFigures;renderTimeline();if(showWideFigures)fitTimelineRows()};
$('playSpeed').onchange=e=>changePlaybackSpeed(e.target.value);
$('mobilePlay').onclick=togglePlayback;$('mobileSpeed').onchange=e=>changePlaybackSpeed(e.target.value);

function renderTimeline(state=historicalStateAt(year,preferredPeriod)){
 $('chart').dataset.selectedYear=String(state.selectedYear);
 const w=Math.max(1,$('chart').clientWidth),origin=ordinal(year)-span/2,left=historical(Math.floor(origin)),right=historical(Math.ceil(origin+span)),x=n=>(ordinal(n)-origin)*w/span;
 const filtered=events.filter(e=>(category==='all'||category===e.category)&&inside(e.year,[left,right]));
 const rows=[],entry=new Map(),family=branchRoot?familyMembers(branchRoot):null;
 const candidates=[];
 for(const p of ((span>1200&&!showWideFigures)||!layers.figures?[]:people)){
 if(family&&!family.has(p.id))continue;
 const life=layers.life&&p.life,range=life||(p.reigns.length?[Math.min(...p.reigns.map(r=>r[0])),Math.max(...p.reigns.map(r=>r[1]))]:p.activity);if(!range||range[1]<left||range[0]>right)continue;
 const a=Math.max(2,x(range[0])),b=Math.min(w-2,x(range[1])),label=local(p.name);
 candidates.push({p,a,b,label,range,life});
 }
 for(const r of candidates.sort((a,b)=>a.a-b.a||a.b-b.b||a.label.localeCompare(b.label))){
 const {p,a,b,label}=r,end=Math.max(b,a+label.length*8+9);let i=rows.findIndex(v=>v<a-12);if(i<0)i=rows.length;
 rows[i]=end;entry.set(p.id,{...r,i});
 }
 const bands=[],bandEnds=[];
 for(const p of (layers.periods?periods:[])){
  if(p.end<left||p.start>right)continue;
  const a=clamp(x(p.start),0,w),b=clamp(x(p.end),0,w);
  let lane=bandEnds.findIndex(end=>end<=a);if(lane<0)lane=bandEnds.length;
  bandEnds[lane]=b+1;bands.push({p,a,b,lane});
 }
 const contextRelations=layers.neighbors?neighborrelations.filter(r=>r.validUntil>=left&&r.validFrom<=right):[];
 const contextPolities=neighbors.filter(p=>contextRelations.some(r=>r.neighboringPolityId===p.id));
 const mainBandHeight=19*bandEnds.length,contextHeight=contextPolities.length?26+33*contextPolities.length:0;
 const bandHeight=mainBandHeight+contextHeight;
 const height=77+bandHeight+rows.length*32;let s='<svg height="'+height+'" viewBox="0 0 '+w+' '+height+'" aria-label="'+tr('Chronological network','شبکهٔ زمانی')+'"><defs><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4 0 8" fill="#946d34"/></marker></defs>';
 const step=[1,2,5,10,20,25,50,100,200,500,1000,2000,5000,10000,20000,50000].find(v=>v*w/span>53)||50000;
 for(let n=Math.ceil(left/step)*step;n<=right;n+=step){if(!n||n<FIRST||n>LAST)continue;s+='<path class="grid" d="M'+x(n)+' 22V'+height+'"/><text class="tick" x="'+x(n)+'" y="19" text-anchor="middle">'+(left<0&&right>0?date(n):number(n))+'</text>'}
 for(const {p,a,b,lane} of bands){
  const y=26+lane*19,label=local(p.name),selected=p.id===state.primaryPeriod?.id;
  s+=actionable(p.id,'<rect x="'+a+'" y="'+y+'" width="'+Math.max(1,b-a)+'" height="16" rx="3" fill="'+p.color+'" '+(selected?'stroke="var(--ink)" stroke-width="1.6"':'')+'><title>'+label+'</title></rect>'+(b-a>label.length*7+9?'<text x="'+(a+5)+'" y="'+(y+12)+'" style="font:11px sans-serif;fill:'+('white')+'">'+label+'</text>':''));
 }
 if(contextPolities.length){
  const top=26+mainBandHeight;
  s+='<text data-neighbor-heading="true" x="'+(lang==='fa'?w-5:5)+'" y="'+(top+13)+'" text-anchor="'+(lang==='fa'?'end':'start')+'" direction="ltr" unicode-bidi="plaintext" class="tick" font-weight="bold">'+tr('Neighboring polities · documented relationships','حکومت‌های همسایه · روابط مستند')+'</text>';
  for(const [i,p] of contextPolities.entries()){
   const intervals=contextRelations.filter(v=>v.neighboringPolityId===p.id);
   const y=top+20+i*33,label=local(p.name),selected=selectedRecord===p.id;
   const active=intervals.some(r=>state.neighborRelationships.includes(r));
   // Labels have their own row: narrow or one-year intervals remain identifiable
   // on phones and at wide zoom without changing the historical x scale.
   const swatchX=lang==='fa'?w-11:11,labelX=lang==='fa'?w-22:22;
   s+=actionable(p.id,'<rect x="3" y="'+y+'" width="'+Math.max(1,w-6)+'" height="17" rx="3" fill="transparent"/><circle cx="'+swatchX+'" cy="'+(y+8)+'" r="4" fill="'+p.color+'" stroke="var(--ink)" stroke-width=".6"/><text data-neighbor-label="'+p.id+'" x="'+labelX+'" y="'+(y+12)+'" text-anchor="'+(lang==='fa'?'end':'start')+'" direction="ltr" unicode-bidi="plaintext" class="neighborLaneLabel" font-weight="'+(selected||active?'650':'400')+'">'+label+'</text>');
   for(const r of intervals){
    const a=clamp(x(r.validFrom),0,w),b=clamp(x(r.validUntil),0,w),atYear=state.neighborRelationships.includes(r);
    s+=actionable(p.id,'<rect data-neighbor-relation="'+r.id+'" x="'+a+'" y="'+(y+18)+'" width="'+Math.max(2,b-a)+'" height="11" rx="2" fill="'+p.color+'" fill-opacity="'+(atYear?1:.58)+'" stroke="'+(selected?'var(--ink)':p.color)+'" stroke-width="'+(selected?2:1)+'" stroke-dasharray="3 2"><title>'+label+' · '+date(r.validFrom)+' – '+date(r.validUntil)+' · '+local(byId[r.iranianPolityId].name)+'</title></rect>');
   }
  }
 }
 const yy=r=>52+bandHeight+r.i*32;
 for(const e of relationships.filter(e=>!layers.kin?false:mode==='gene'?e.kind!=='succession':e.kind==='succession')){
 const a=entry.get(e.a),b=entry.get(e.b);if(!a||!b)continue;
 const sx=clamp(x(Math.min(a.range[1],b.range[0])),a.a,a.b),ex=b.a,sy=yy(a),ey=yy(b),succ=e.kind==='succession';
 const path='M'+sx+' '+sy+' C'+(sx+18)+' '+sy+' '+(ex-18)+' '+ey+' '+ex+' '+ey;
 s+='<g data-edge="'+e.id+'" role="button" tabindex="0" class="hit" aria-label="'+a.label+' · '+b.label+'"><title>'+a.label+' · '+b.label+'</title><path d="'+path+'" stroke="transparent" stroke-width="9" fill="none"/><path d="'+path+'" fill="none" stroke="'+(succ?'#946d34':'#758981')+'" stroke-width="1.7" '+(succ?'marker-end="url(#arrow)" stroke-dasharray="4 2"':e.kind==='marriage'?'stroke-dasharray="2 2"':'')+'/></g>';
 }
 for(const r of entry.values()){
 const {p,a,b,i,label,life}=r,y=yy(r);
 let bar='<rect x="'+a+'" y="'+(y-14)+'" width="'+Math.max(14,b-a)+'" height="27" fill="transparent"/>';
 if(life)bar+='<line x1="'+a+'" x2="'+b+'" y1="'+y+'" y2="'+y+'" stroke="#8d9f91" stroke-width="3" '+((p.id==='atossa'||p.approx)?'stroke-dasharray="4 3"':'')+'/>';
 for(const reign of p.reigns){if(reign[0]>right||reign[1]<left)continue;const start=clamp(x(reign[0]),0,w),end=clamp(x(reign[1]),0,w);
 bar+='<rect x="'+start+'" y="'+(y-3)+'" width="'+Math.max(4,end-start)+'" height="6" rx="3" fill="'+(inside(year,reign)?'#197365':'#94ad98')+'"/>'}
 if(p.activity)bar+='<circle cx="'+a+'" cy="'+y+'" r="4" fill="#946d34"/>';
 bar+='<text x="'+(a+3)+'" y="'+(y-7)+'" class="laneText">'+label+'</text>';
 s+=actionable(p.id,bar);
 }
 if(layers.events)for(const e of filtered){const px=x(e.year),y=height-13;s+=actionable(e.id,'<circle cx="'+px+'" cy="'+y+'" r="11" fill="transparent"/><path d="M'+px+' '+(y-5)+'l5 5 -5 5 -5 -5Z" fill="#af7639"><title>'+local(e.name)+'</title></path>')}
 s+='<path class="cursor" d="M'+w/2+' 0V'+height+'"/><path d="M'+(w/2-5)+' 0h10l-5 7z" fill="#b04735"/></svg>';
 $('chart').innerHTML=s;
 $('chart').setAttribute('aria-label',tr('Chronology at ','گاه‌شمار در ')+date(year));
 renderTimelinePanel();
}
function timelineZoom(f){span=clamp(span*f,8,2*(ordinal(LAST)-ordinal(FIRST)));renderTimeline()}
$('chart').onpointerdown=e=>{if(e.button!==0)return;cancelAnimationFrame(momentum);stop();suppressClick=false;drag={start:e.clientX,year:ordinal(year),last:e.clientX,time:performance.now(),velocity:0,moved:false};};
$('chart').onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.start;
 if(!drag.moved&&Math.abs(dx)<4)return;
 drag.moved=true;$('chart').setPointerCapture(e.pointerId);
 const now=performance.now();drag.velocity=(e.clientX-drag.last)/Math.max(8,now-drag.time);drag.last=e.clientX;drag.time=now;navigate(historical(Math.round(drag.year-dx*span/$('chart').clientWidth)))};
$('chart').onpointerup=e=>{if(!drag)return;const d=drag;drag=null;suppressClick=d.moved;if(!d.moved)return;
 let v=performance.now()-d.time<90?-d.velocity*span/$('chart').clientWidth:0,position=ordinal(year),last=performance.now();function coast(now){const dt=Math.min(now-last,40);last=now;position+=v*dt;v*=Math.exp(-dt/105);navigate(historical(Math.round(position)));if(Math.abs(v)>.001&&position>ordinal(FIRST)&&position<ordinal(LAST))momentum=requestAnimationFrame(coast)}
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)momentum=requestAnimationFrame(coast);
 setTimeout(()=>suppressClick=false,0)};
$('chart').onpointercancel=()=>drag=null;
window.addEventListener('pointerup',()=>{drag=null});
