/* Optional original ambient recording. Audio is mastered quietly in the file
   itself, including on platforms that ignore HTMLMediaElement.volume. */
(()=>{
 if(!/*AVAILABLE*/)return;
 const control=$('ambientToggle'),label=$('ambientLabel'),status=$('ambientStatus');
 let audio=null,desired=false,request=0,failed=false;
 const update=()=>{
  const playing=!!audio&&!audio.paused&&!audio.ended;
  control.setAttribute('aria-pressed',String(desired));
  label.textContent=desired?tr('Background sound · on','صدای پس‌زمینه · روشن'):tr('Background sound · off','صدای پس‌زمینه · خاموش');
  control.title=desired?tr('Turn background sound off','خاموش‌کردن صدای پس‌زمینه'):tr('Turn quiet background sound on','روشن‌کردن صدای آرام پس‌زمینه');
  control.setAttribute('aria-label',control.title);
  control.classList.toggle('is-playing',playing);
  status.textContent=failed?tr('Sound unavailable. Tap to retry online.','صدا در دسترس نیست. در حالت آنلاین دوباره تلاش کنید.'):'';
 };
 function pause(){request++;if(audio)audio.pause();update()}
 function unavailable(token){if(token!==request||!desired)return;desired=false;failed=true;pause()}
 function play(){
  if(!desired||document.hidden)return;
  const token=++request;
  if(!audio){
   audio=new Audio();audio.preload='none';audio.loop=true;audio.volume=1;
   audio.src=new URL('audio/ambient.mp3',document.baseURI).href;
   audio.addEventListener('play',()=>{if(!desired||document.hidden)audio.pause();update()});
   audio.addEventListener('pause',update);
   audio.addEventListener('error',()=>{if(desired)unavailable(request)});
  }
  failed=false;
  if(audio.error)audio.load();
  const result=audio.play();
  if(result&&typeof result.catch==='function')result.catch(()=>unavailable(token));
  update();
 }
 control.hidden=false;
 control.addEventListener('click',()=>{desired=!desired;failed=false;if(desired)play();else pause();update()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(desired)play()});
 window.addEventListener('pagehide',()=>{desired=false;pause()});
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 update();
})();
