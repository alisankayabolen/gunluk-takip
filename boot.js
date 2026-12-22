/* ilk dokunuşta ses motorunu aç: hatırlatma sesi için gerekli */
['touchend','click'].forEach(function(e){document.addEventListener(e,sesAc,{passive:true})});
setInterval(function(){if(TAB==='sigara')render()},60000);
render();

/* çevrimdışı çalışma (yalnızca kendi sunucusunda) */
try{
  if('serviceWorker' in navigator && location.protocol==='https:' && window.top===window.self){
    window.addEventListener('load',function(){
      navigator.serviceWorker.register('sw.js').catch(function(){});
    });
  }
}catch(e){}
