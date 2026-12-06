/* Quiet original soundtrack. Start when permitted, or after the first gesture.
   The recording itself is mastered at 6% amplitude, including on iOS. */
(()=>{
 if(!/*AVAILABLE*/)return;
 const control=$('ambientToggle'),mobile=$('mobileSound'),label=$('ambientLabel'),status=$('ambientStatus');
 let audio=null,desired=pref('ambient-enabled','true')!=='false',request=0,failed=false,pending=false,blocked=false;
 const update=()=>{
  const playing=!!audio&&!audio.paused&&!audio.ended;
  const title=blocked&&desired?tr('Start quiet background sound','پخش صدای آرام پس‌زمینه'):desired?tr('Turn background sound off','خاموش‌کردن صدای پس‌زمینه'):tr('Turn quiet background sound on','روشن‌کردن صدای آرام پس‌زمینه');
  for(const b of [control,mobile]){b.setAttribute('aria-pressed',String(desired&&!blocked));b.title=title;b.setAttribute('aria-label',title);b.classList.toggle('is-playing',playing)}
  label.textContent=desired?(blocked?tr('Background sound · tap to start','صدای پس‌زمینه · برای پخش لمس کنید'):tr('Background sound · on','صدای پس‌زمینه · روشن')):tr('Background sound · off','صدای پس‌زمینه · خاموش');
  status.textContent=failed?tr('Sound unavailable. Turn on again to retry online.','صدا در دسترس نیست. در حالت آنلاین دوباره روشن کنید.'):'';
 };
 function pause(){request++;pending=false;if(audio)audio.pause();update()}
 function unavailable(token,error){if(token!==request||!desired)return;pending=false;if(error&&error.name==='NotAllowedError'){blocked=true;update();return}failed=true;desired=false;pause()}
 function play(userGesture=false){
  if(!desired||document.hidden||pending||(blocked&&!userGesture)||(audio&&!audio.paused))return;
  const token=++request;
  if(!audio){
   audio=new Audio();audio.preload='none';audio.loop=true;audio.volume=1;
   audio.src=new URL('audio/ambient.mp3',document.baseURI).href;
   audio.addEventListener('play',()=>{if(!desired||document.hidden)audio.pause();update()});
   audio.addEventListener('pause',update);
   audio.addEventListener('error',()=>{if(desired)unavailable(request,audio.error)});
  }
  failed=false;blocked=false;pending=true;
  if(audio.error)audio.load();
  try{Promise.resolve(audio.play()).then(()=>{if(token===request){pending=false;update()}}).catch(e=>unavailable(token,e))}catch(e){unavailable(token,e)}
  update();
 }
 const toggle=()=>{if(desired&&blocked){play(true);return}desired=!desired;failed=false;blocked=false;remember('ambient-enabled',String(desired));if(desired)play(true);else pause();update()};
 control.hidden=false;mobile.hidden=false;
 control.addEventListener('click',toggle);mobile.addEventListener('click',toggle);
 // Keep the first meaningful user activation available for iOS/other autoplay restrictions.
 document.addEventListener('click',e=>{if(!e.target.closest('#ambientToggle,#mobileSound')&&desired&&(blocked||!audio||audio.paused))play(true)},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(desired)play()});
 window.addEventListener('pagehide',pause);
 window.addEventListener('pageshow',()=>{if(desired)play()});
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 update();if(desired)play();
})();
