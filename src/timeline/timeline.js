let drag=null,momentum=0,suppressClick=false;
function renderTimeline(){
 const w=$('chart').clientWidth,origin=ordinal(year)-span/2,left=historical(Math.floor(origin)),right=historical(Math.ceil(origin+span)),x=n=>(ordinal(n)-origin)*w/span;
 const filtered=events.filter(e=>(category==='all'||category===e.category)&&inside(e.year,[left,right]));
 const rows=[],entry=new Map(),family=branchRoot?familyMembers(branchRoot):null;
 for(const p of (span>1200||!layers.figures?[]:people)){
 if(family&&!family.has(p.id))continue;
 const life=layers.life&&p.life,range=life||p.reigns[0]||p.activity;if(!range||range[1]<left||range[0]>right)continue;
 const a=Math.max(2,x(range[0])),b=Math.min(w-2,x(range[1])),label=local(p.name);
 const end=Math.max(b,a+label.length*8+9);let i=rows.findIndex(v=>v<a-12);if(i<0)i=rows.length;
 rows[i]=end;entry.set(p.id,{p,a,b,i,label,range,life});
 }
 const bands=[],bandEnds=[];
 for(const p of (layers.periods?periods:[])){
  if(p.end<left||p.start>right)continue;
  const a=clamp(x(p.start),0,w),b=clamp(x(p.end),0,w);
  let lane=bandEnds.findIndex(end=>end<=a);if(lane<0)lane=bandEnds.length;
  bandEnds[lane]=b+1;bands.push({p,a,b,lane});
 }
 const bandHeight=19*bandEnds.length;
 const height=77+bandHeight+rows.length*32;let s='<svg height="'+height+'" viewBox="0 0 '+w+' '+height+'" aria-label="'+tr('Chronological network','شبکهٔ زمانی')+'"><defs><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4 0 8" fill="#946d34"/></marker></defs>';
 const step=[1,2,5,10,20,25,50,100,200,500,1000,2000,5000,10000,20000,50000].find(v=>v*w/span>53)||50000;
 for(let n=Math.ceil(left/step)*step;n<=right;n+=step){if(!n||n<FIRST||n>LAST)continue;s+='<path class="grid" d="M'+x(n)+' 22V'+height+'"/><text class="tick" x="'+x(n)+'" y="19" text-anchor="middle">'+(left<0&&right>0?date(n):number(n))+'</text>'}
 for(const {p,a,b,lane} of bands){
  const y=26+lane*19,label=local(p.name),selected=p.id===currentPeriod()?.id;
  s+=actionable(p.id,'<rect x="'+a+'" y="'+y+'" width="'+Math.max(1,b-a)+'" height="16" rx="3" fill="'+p.color+'" '+(selected?'stroke="var(--ink)" stroke-width="1.6"':'')+'><title>'+label+'</title></rect>'+(b-a>label.length*7+9?'<text x="'+(a+5)+'" y="'+(y+12)+'" style="font:11px sans-serif;fill:'+('white')+'">'+label+'</text>':''));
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
