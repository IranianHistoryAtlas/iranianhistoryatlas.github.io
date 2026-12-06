/* Installation and launch controls. The portable file remains usable without a server. */
(()=>{
 let installEvent=null;
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installEvent=event});
 window.addEventListener('appinstalled',()=>{installEvent=null});
 $('homeAtlas').onclick=()=>{toggleMenu(false);stop();cancelAnimationFrame(momentum);location.reload()};
 $('installAtlas').onclick=async()=>{
  toggleMenu(false);
  if(standalone()){
   show(tr('Installed atlas','اطلس نصب‌شده'),'<p>'+tr('The atlas is already running as an installed application. Use Atlas home to return to its starting view.','اطلس به‌صورت برنامهٔ نصب‌شده اجرا می‌شود. برای بازگشت به نمای آغازین، خانهٔ اطلس را انتخاب کنید.')+'</p>');return;
  }
  if(installEvent){
   const event=installEvent;installEvent=null;
   try{await event.prompt();await event.userChoice;return}catch{/* show manual instructions */}
  }
  show(tr('Install the atlas','نصب اطلس'),'<p>'+tr('On iPhone or iPad, open the atlas in Safari, tap Share, then Add to Home Screen. On Android Chrome or desktop Chrome/Edge, use the browser menu and choose Install app or Add to Home screen when offered.','در آیفون یا آیپد، اطلس را در سافاری باز کنید، اشتراک‌گذاری و سپس افزودن به صفحهٔ اصلی را انتخاب کنید. در کروم اندروید یا کروم/اج رایانه، از منوی مرورگر گزینهٔ نصب یا افزودن به صفحهٔ اصلی را انتخاب کنید.')+'</p><p>'+tr('A new launch opens the initial atlas view (500 BCE). An already running app may resume its current view; Atlas home returns to the beginning. Offline use becomes available after a successful online visit.','اجرای تازه، نمای آغازین اطلس (۵۰۰ پ.م.) را باز می‌کند. برنامهٔ در حال اجرا ممکن است نمای فعلی را ادامه دهد؛ خانهٔ اطلس به آغاز بازمی‌گردد. استفادهٔ آفلاین پس از یک بازدید آنلاین موفق ممکن می‌شود.')+'</p>');
 };
 if('serviceWorker' in navigator&&['http:','https:'].includes(location.protocol)){
  navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(error=>console.warn('Offline registration unavailable:',error));
 }
})();
