/* ---------- plan: depolama ---------- */
var IDB=null;
function idb(){
  if(IDB)return Promise.resolve(IDB);
  return new Promise(function(res,rej){
    try{var r=indexedDB.open('gunluk-medya',1);
      r.onupgradeneeded=function(){r.result.createObjectStore('m')};
      r.onsuccess=function(){IDB=r.result;res(IDB)};
      r.onerror=function(){rej(r.error)};
    }catch(e){rej(e)}
  });
}
function medyaYaz(id,blob){return idb().then(function(db){return new Promise(function(res,rej){
  var tx=db.transaction('m','readwrite');tx.objectStore('m').put(blob,id);
  tx.oncomplete=function(){res(1)};tx.onerror=function(){rej(tx.error)};})})}
function medyaOku(id){return idb().then(function(db){return new Promise(function(res,rej){
  var q=db.transaction('m','readonly').objectStore('m').get(id);
  q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)};})})}
function medyaSilDb(id){return idb().then(function(db){db.transaction('m','readwrite').objectStore('m').delete(id)}).catch(function(){})}
function yeniId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}

var PGUN=null;
function pgun(){return PGUN||ymd(new Date())}
function plan(k){k=k||pgun();
  if(!S.plan[k])S.plan[k]={items:[],not:'',medya:[]};
  var p=S.plan[k];
  if(!p.items)p.items=[];if(!p.medya)p.medya=[];if(typeof p.not!=='string')p.not='';
  return p;
}
function ertesi(k){var d=fromYmd(k);d.setDate(d.getDate()+1);return ymd(d)}
function kalanlar(k){return plan(k).items.filter(function(x){return !x.ok})}

/* ---------- plan: maddeler ---------- */
function maddeEkle(){
  var el=document.getElementById('p_yeni'),v=(el.value||'').trim();
  if(!v)return;
  plan().items.push({id:yeniId(),t:v,ok:false,yildiz:false,alarm:null,devir:0});
  el.value='';save();render();
  var y=document.getElementById('p_yeni');if(y)y.focus();
}
function maddeTik(id){var it=plan().items.filter(function(x){return x.id===id})[0];
  if(!it)return;it.ok=!it.ok;save();if(navigator.vibrate)navigator.vibrate(8);render()}
function maddeYildiz(id){var it=plan().items.filter(function(x){return x.id===id})[0];
  if(!it)return;it.yildiz=!it.yildiz;save();render()}
function maddeSil(id){var p=plan();p.items=p.items.filter(function(x){return x.id!==id});save();render()}
function maddeAktar(id,k){k=k||pgun();
  var p=plan(k),it=p.items.filter(function(x){return x.id===id})[0];
  if(!it)return;
  p.items=p.items.filter(function(x){return x.id!==id});
  it.devir=(it.devir||0)+1;it.alarm=null;
  plan(ertesi(k)).items.push(it);save();render();toast('Yarına aktarıldı');
}
function hepsiniAktar(k){k=k||pgun();
  var kal=kalanlar(k);if(!kal.length)return;
  for(var i=0;i<kal.length;i++)maddeAktarSessiz(kal[i].id,k);
  save();render();toast(kal.length+' madde yarına aktarıldı');
}
function maddeAktarSessiz(id,k){
  var p=plan(k),it=p.items.filter(function(x){return x.id===id})[0];
  if(!it)return;
  p.items=p.items.filter(function(x){return x.id!==id});
  it.devir=(it.devir||0)+1;it.alarm=null;
  plan(ertesi(k)).items.push(it);
}

/* ---------- plan: not düzenleyici ---------- */
var NOTZ=null;
function notDegisti(el){
  clearTimeout(NOTZ);
  var k=pgun(),h=el.innerHTML;
  NOTZ=setTimeout(function(){plan(k).not=h;save()},400);
}
function bicim(cmd,deger){
  document.execCommand('styleWithCSS',false,false);
  document.execCommand(cmd,false,deger||null);
  var ed=document.getElementById('p_not');if(ed){ed.focus();notDegisti(ed)}
}
function vurgu(){
  var s=window.getSelection();
  if(!s||s.isCollapsed){toast('Önce yazıyı seç');return}
  document.execCommand('hiliteColor',false,'#f0a24b');
  var ed=document.getElementById('p_not');if(ed)notDegisti(ed);
}
function notaEkle(metin){
  var ed=document.getElementById('p_not');if(!ed)return;
  var k=pgun(),mevcut=plan(k).not||'';
  plan(k).not=mevcut+(mevcut?'<div></div>':'')+metin.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  save();render();
}

/* ---------- plan: ses ---------- */
var SR=null,MR=null,MRC=[],SRMETIN='';
function sesSheet(){
  var destek=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
  sheet('<h3>Sesli not</h3>'+
    (destek?'<button class="btn" style="margin-bottom:8px" onclick="sesBasla(\'yazi\')">🎤 Konuş, yazıya çevir</button>':
      '<div class="tiny" style="margin-bottom:10px">Bu tarayıcı konuşmayı yazıya çevirmiyor; ses kaydı yine de alınabilir.</div>')+
    '<button class="btn" style="margin-bottom:8px" onclick="sesBasla(\'ses\')">⏺ Ses kaydı olarak sakla</button>'+
    (destek?'<button class="btn ghost" onclick="sesBasla(\'ikisi\')">İkisi birden</button>':'')+
    '<div class="tiny" style="margin-top:10px">Yazıya çevirme internet ister ve konuşmayı tarayıcının servisine gönderir. Ses kaydı telefonundan çıkmaz.</div>');
}
function sesBasla(mod){
  mikKontrol().then(function(tamam){if(tamam)sesBasla2(mod)});
}
function sesBasla2(mod){
  kapatSheet();SRMETIN='';
  sesKanali('play-and-record');
  var h='<h3>Kayıtta</h3><div class="rec"><i></i> dinleniyor…</div>'+
    '<div id="s_canli" class="ed" style="min-height:80px;margin-bottom:12px" data-ph="konuştukça buraya yazılır"></div>'+
    '<button class="btn" onclick="sesBitir(\''+mod+'\')">Bitir ve ekle</button>'+
    '<button class="btn ghost" style="margin-top:8px" onclick="sesIptal()">Vazgeç</button>';
  sheet(h);
  if(mod==='yazi'||mod==='ikisi'){
    var C=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(C){try{
      SR=new C();SR.lang='tr-TR';SR.continuous=true;SR.interimResults=true;
      SR.onresult=function(e){
        var son='',gecici='';
        for(var i=0;i<e.results.length;i++){
          if(e.results[i].isFinal)son+=e.results[i][0].transcript+' ';
          else gecici+=e.results[i][0].transcript;
        }
        SRMETIN=son;
        var el=document.getElementById('s_canli');
        if(el)el.textContent=son+gecici;
      };
      SR.onerror=function(){};
      SR.start();
    }catch(e){toast('Konuşma tanıma başlatılamadı')}}
  }
  if(mod==='ses'||mod==='ikisi'){
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
      MRC=[];MR=new MediaRecorder(st);
      MR.ondataavailable=function(e){if(e.data&&e.data.size)MRC.push(e.data)};
      MR.onstop=function(){
        var blob=new Blob(MRC,{type:MR.mimeType||'audio/webm'});
        st.getTracks().forEach(function(t){t.stop()});
        var id=yeniId();
        medyaYaz(id,blob).then(function(){
          plan().medya.push({id:id,tip:'ses',ad:hm(Date.now()),boyut:blob.size});
          save();render();toast('Ses kaydı eklendi');
        }).catch(function(){toast('Ses kaydedilemedi')});
      };
      MR.start();
    }).catch(function(){toast('Mikrofon açılamadı')});
  }
}
function sesBitir(mod){
  if(SR){try{SR.stop()}catch(e){}SR=null}
  if(MR&&MR.state!=='inactive'){try{MR.stop()}catch(e){}MR=null}
  sesKanali('playback');
  var el=document.getElementById('s_canli'),metin=el?el.textContent.trim():SRMETIN.trim();
  kapatSheet();
  if(metin&&(mod==='yazi'||mod==='ikisi'))notaEkle(metin);
  else render();
}
function sesIptal(){
  if(SR){try{SR.stop()}catch(e){}SR=null}
  if(MR&&MR.state!=='inactive'){MR.onstop=null;try{MR.stop()}catch(e){}MR=null}
  kapatSheet();
}

/* ---------- plan: foto ve OCR ---------- */
function fotoEkle(){
  var i=document.createElement('input');i.type='file';i.accept='image/*';
  i.onchange=function(){
    var f=i.files[0];if(!f)return;
    var img=new Image(),url=URL.createObjectURL(f);
    img.onload=function(){
      var mx=1280,o=Math.min(1,mx/Math.max(img.width,img.height));
      var c=document.createElement('canvas');c.width=Math.round(img.width*o);c.height=Math.round(img.height*o);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url);
      c.toBlob(function(blob){
        var id=yeniId();
        medyaYaz(id,blob).then(function(){
          plan().medya.push({id:id,tip:'foto',ad:hm(Date.now()),boyut:blob.size});
          save();render();toast('Fotoğraf eklendi');
        }).catch(function(){toast('Fotoğraf kaydedilemedi')});
      },'image/jpeg',0.82);
    };
    img.onerror=function(){toast('Görsel okunamadı')};
    img.src=url;
  };
  i.click();
}
function medyaSil(id){
  var p=plan();p.medya=p.medya.filter(function(x){return x.id!==id});
  save();medyaSilDb(id);render();
}
function scriptYukle(src){return new Promise(function(res,rej){
  var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function ocr(id){
  if(!navigator.onLine&&!window.Tesseract){toast('Bunun için internet gerekiyor');return}
  toast('Yazı okunuyor, ilk seferde biraz sürer');
  var p=window.Tesseract?Promise.resolve():scriptYukle('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
  p.then(function(){return medyaOku(id)}).then(function(blob){
    if(!blob)throw 0;
    return Tesseract.createWorker('tur').then(function(w){
      return w.recognize(blob).then(function(r){
        w.terminate();
        var t=(r&&r.data&&r.data.text||'').trim();
        if(t)notaEkle(t);else toast('Yazı bulunamadı');
      });
    });
  }).catch(function(){toast('Yazıya çevrilemedi')});
}

/* ---------- plan: hatırlatıcı ---------- */
var TIMERS={};
function bildirimIste(){
  try{if('Notification' in window&&Notification.permission==='default')Notification.requestPermission()}catch(e){}
}
/* Android Chrome new Notification() kabul etmiyor, service worker üzerinden gösteriyoruz */
function bildirimGoster(baslik,govde,etiket){
  var ops={body:govde,tag:etiket,icon:'icon.svg',badge:'icon.svg'};
  try{
    if(!('Notification' in window)||Notification.permission!=='granted'){toast('Hatırlatma: '+govde);return}
    if(navigator.serviceWorker&&navigator.serviceWorker.ready){
      navigator.serviceWorker.ready.then(function(r){return r.showNotification(baslik,ops)})
        .catch(function(){
          try{new Notification(baslik,ops)}catch(e){toast('Hatırlatma: '+govde)}
        });
      return;
    }
    new Notification(baslik,ops);
  }catch(e){toast('Hatırlatma: '+govde)}
}
function alarmKur(){
  var k=pgun(),it=plan(k).items,simdi=Date.now();
  for(var i=0;i<it.length;i++){
    var x=it[i];
    if(!x.alarm||x.ok||x.alarm<=simdi||TIMERS[x.id])continue;
    (function(x){
      TIMERS[x.id]=setTimeout(function(){
        delete TIMERS[x.id];
        alarmCal(x);
      },Math.min(x.alarm-simdi,2147483000));
    })(x);
  }
}
function alarmSesi(){
  var c=actx&&actx();if(!c)return false;
  try{
    sesKanali('playback');
    if(c.state==='suspended')c.resume();
    var t=c.currentTime;
    for(var i=0;i<4;i++){
      var o=c.createOscillator(),g=c.createGain(),b=t+i*0.42;
      o.type='sine';
      o.frequency.setValueAtTime(880,b);
      o.frequency.setValueAtTime(1320,b+0.13);
      g.gain.setValueAtTime(0.0001,b);
      g.gain.exponentialRampToValueAtTime(0.8,b+0.012);
      g.gain.exponentialRampToValueAtTime(0.0001,b+0.33);
      o.connect(g);g.connect(c.destination);o.start(b);o.stop(b+0.35);
    }
    return true;
  }catch(e){return false}
}
function alarmCal(x){
  alarmSesi();
  bildirimGoster('Günlük Takip',x.t,x.id);
  if(navigator.vibrate)try{navigator.vibrate([250,120,250])}catch(e){}
  sheet('<h3>⏰ Hatırlatma</h3><div style="font-size:18px;margin-bottom:16px">'+esc(x.t)+'</div>'+
    '<button class="btn" onclick="kapatSheet()">Tamam</button>'+
    '<button class="btn ghost" style="margin-top:8px" onclick="ertele(\''+x.id+'\',10)">10 dakika sonra tekrar</button>');
}
function ertele(id,dk){
  var it=plan().items.filter(function(y){return y.id===id})[0];
  if(it){it.alarm=Date.now()+dk*60000;save()}
  kapatSheet();render();alarmKur();toast(dk+' dakika sonra tekrar');
}
function alarmSheet(id){
  var it=plan().items.filter(function(x){return x.id===id})[0];if(!it)return;
  var va=it.alarm?hm(it.alarm):hm(Date.now()+3600000);
  sheet('<h3>Hatırlatıcı</h3><div class="muted" style="margin:-8px 0 12px">'+it.t+'</div>'+
    '<label class="f"><span>Saat</span><input type="time" id="a_saat" value="'+va+'"></label>'+
    '<button class="btn" style="margin-bottom:8px" onclick="alarmKaydet(\''+id+'\')">Uygulama içi hatırlat</button>'+
    '<button class="btn ghost" style="margin-bottom:8px" onclick="alarmGoogle(\''+id+'\')">📅 Takvimde aç ve kaydet</button>'+
    '<button class="btn ghost" style="margin-bottom:8px" onclick="alarmTakvim(\''+id+'\')">⬇︎ Takvim dosyası indir (.ics)</button>'+
    (it.alarm?'<button class="btn ghost" style="color:#e8637f" onclick="alarmKaldir(\''+id+'\')">Hatırlatıcıyı kaldır</button>':'')+
    '<div class="tiny" style="margin-top:10px">Uygulama içi hatırlatma yalnızca uygulama açıkken çalışır; o sırada ses çıkarır ve ekranda kalıcı uyarı gösterir. '+
    'Uygulama kapalıyken de çalması için takvim gerekir. Web sayfası telefonun takvimine doğrudan yazamaz: '+
    '\u201cTakvimde aç\u201d düğmesi Google Takvim\u2019i önceden doldurulmuş olarak açar, tek dokunuşla kaydedersin. '+
    'Apple Takvim kullanıyorsan .ics dosyasını indir, sonra Dosyalar uygulamasından dosyaya dokunup \u201cTakvime Ekle\u201d de.</div>');
}
function alarmSaati(id){
  var v=document.getElementById('a_saat').value;if(!v)return null;
  var a=v.split(':'),d=fromYmd(pgun());d.setHours(+a[0],+a[1],0,0);return d.getTime();
}
function alarmKaydet(id){
  var ts=alarmSaati(id);if(!ts)return;
  var it=plan().items.filter(function(x){return x.id===id})[0];if(!it)return;
  it.alarm=ts;save();kapatSheet();render();alarmKur();
  toast(ts>Date.now()?'Hatırlatıcı kuruldu':'Saat geçmiş, yine de kaydedildi');
  bildirimIste();
}
function alarmKaldir(id){
  var it=plan().items.filter(function(x){return x.id===id})[0];if(!it)return;
  it.alarm=null;if(TIMERS[id]){clearTimeout(TIMERS[id]);delete TIMERS[id]}
  save();kapatSheet();render();
}
function icsMetni(baslik,ts,gunluk){
  function z(n){return n<10?'0'+n:''+n}
  function f(d){d=new Date(d);return d.getUTCFullYear()+z(d.getUTCMonth()+1)+z(d.getUTCDate())+'T'+
    z(d.getUTCHours())+z(d.getUTCMinutes())+'00Z'}
  var s=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//gunluk-takip//TR','CALSCALE:GREGORIAN','BEGIN:VEVENT',
    'UID:'+yeniId()+'@gunluk-takip','DTSTAMP:'+f(Date.now()),'DTSTART:'+f(ts),'DTEND:'+f(ts+15*60000),
    'SUMMARY:'+baslik.replace(/[\n,;]/g,' ')];
  if(gunluk)s.push('RRULE:FREQ=DAILY');
  s=s.concat(['BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:'+baslik.replace(/[\n,;]/g,' '),
    'END:VALARM','END:VEVENT','END:VCALENDAR']);
  return s.join('\r\n');
}
async function icsIndir(ad,metin){
  try{if(window.claude&&claude.use){var dl=await claude.use('downloads');
    if(dl){await dl.save({filename:ad,data:metin});toast('Takvim dosyası kaydedildi');return}}}catch(e){}
  try{var b=new Blob([metin],{type:'text/calendar'});var a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download=ad;a.click();
    toast('İndirilen dosyaya dokunup takvime ekle');}catch(e){toast('Dosya oluşturulamadı')}
}
function alarmTakvim(id){
  var ts=alarmSaati(id),it=plan().items.filter(function(x){return x.id===id})[0];
  if(!ts||!it)return;
  it.alarm=ts;save();kapatSheet();render();alarmKur();
  icsIndir('hatirlatici.ics',icsMetni(it.t,ts,false));
}
function gTakvimAc(baslik,ts,gunluk){
  function z(n){return n<10?'0'+n:''+n}
  function f(d){d=new Date(d);return d.getUTCFullYear()+z(d.getUTCMonth()+1)+z(d.getUTCDate())+'T'+
    z(d.getUTCHours())+z(d.getUTCMinutes())+'00Z'}
  var u='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(baslik)+
    '&dates='+f(ts)+'/'+f(ts+15*60000)+'&details='+encodeURIComponent('Günlük Takip hatırlatması');
  if(gunluk)u+='&recur='+encodeURIComponent('RRULE:FREQ=DAILY');
  try{window.open(u,'_blank')}catch(e){location.href=u}
}
function alarmGoogle(id){
  var ts=alarmSaati(id),it=plan().items.filter(function(x){return x.id===id})[0];
  if(!ts||!it)return;
  it.alarm=ts;save();kapatSheet();render();alarmKur();
  gTakvimAc(it.t,ts,false);
}
function gunSonuTakvim(){
  var v=S.set.gunSonu||'21:30',a=v.split(':'),d=new Date();
  d.setHours(+a[0],+a[1],0,0);if(d.getTime()<Date.now())d=new Date(d.getTime()+MS);
  sheet('<h3>Gün sonu hatırlatması</h3><div class="muted" style="margin:-8px 0 14px">Her gün '+v+' için telefonun takvimine tekrarlayan bir kayıt.</div>'+
    '<button class="btn" style="margin-bottom:8px" onclick="kapatSheet();gTakvimAc(\'Günlük plan: kalanları gözden geçir\','+d.getTime()+',true)">📅 Takvimde aç ve kaydet</button>'+
    '<button class="btn ghost" onclick="kapatSheet();icsIndir(\'gun-sonu-hatirlatma.ics\',icsMetni(\'Günlük plan: kalanları gözden geçir\','+d.getTime()+',true))">⬇︎ .ics dosyası indir</button>');
}
function gunSonuMu(){
  var v=(S.set.gunSonu||'21:30').split(':'),d=new Date();
  return (d.getHours()*60+d.getMinutes())>=(+v[0]*60+ +v[1]);
}


/* --- plan --- */
var PGORUNUM='liste',PARAMA='',PARAMA_ACIK=false;
function viewPlan(){
  var k=pgun(),p=plan(k),bgn=ymd(new Date()),d=fromYmd(k);
  var etiket=k===bgn?'Bugün':k===ertesi(bgn)?'Yarın':k===ymd(new Date(Date.now()-MS))?'Dün':
    d.getDate()+' '+AY[d.getMonth()];
  var kal=kalanlar(k),bitti=p.items.length-kal.length;
  var html='<div class="card"><div class="row" style="margin-bottom:10px">'+
    '<button class="btn sm ghost" onclick="gunKaydir(-1)">‹</button>'+
    '<div style="text-align:center"><b style="font-size:17px">'+etiket+'</b>'+
      '<div class="tiny">'+GUN[(d.getDay()+6)%7]+' · '+d.getDate()+' '+AY[d.getMonth()]+'</div></div>'+
    '<button class="btn sm ghost" onclick="gunKaydir(1)">›</button></div>'+
    '<div class="row" style="gap:6px;margin-bottom:12px">'+
      '<button class="btn sm ghost" style="flex:1" onclick="gorunumDegis()">'+(PGORUNUM==='liste'?'📅 Takvim':'📝 Liste')+'</button>'+
      '<button class="btn sm ghost" style="flex:1" onclick="aramaAc()">🔍 Ara</button>'+
      (k!==bgn?'<button class="btn sm ghost" style="flex:1" onclick="PGUN=null;render()">Bugüne dön</button>':'')+
    '</div>';
  if(PARAMA_ACIK){
    html+='<input id="p_ara" placeholder="Maddelerde ve notlarda ara" value="'+esc(PARAMA)+'" '+
      'oninput="PARAMA=this.value;aramaCiz()" style="margin-bottom:10px">'+
      '<div id="p_sonuc"></div>';
  }
  html+='</div>';

  if(PGORUNUM==='takvim')return html+takvimHtml();

  html+='<div class="card">';
  if(p.items.length)html+='<div class="tiny" style="margin-bottom:8px">'+bitti+'/'+p.items.length+' tamam'+
    (kal.length?' · '+kal.length+' kaldı':' · hepsi bitti 🎉')+'</div>'+
    '<div style="height:6px;background:var(--card2);border-radius:99px;overflow:hidden;margin-bottom:6px">'+
    '<div style="height:100%;width:'+(bitti/p.items.length*100)+'%;background:var(--ok)"></div></div>';
  html+=p.items.map(function(x){
    var mt=[];
    if(x.alarm)mt.push('<span>⏰ '+hm(x.alarm)+'</span>');
    if(x.devir)mt.push('<b>'+x.devir+'. kez erteleniyor</b>');
    return '<div class="it'+(x.ok?' bitti':'')+'">'+
      '<button class="ck'+(x.ok?' on':'')+'" onclick="maddeTik(\''+x.id+'\')">✓</button>'+
      '<div class="tx">'+(x.yildiz?'<span class="star">★ </span>':'')+esc(x.t)+
        (mt.length?'<div class="mt">'+mt.join('')+'</div>':'')+'</div>'+
      '<div class="ops">'+
        '<button onclick="maddeYildiz(\''+x.id+'\')">'+(x.yildiz?'★':'☆')+'</button>'+
        '<button onclick="alarmSheet(\''+x.id+'\')">⏰</button>'+
        '<button onclick="maddeAktar(\''+x.id+'\')" title="yarına aktar">↗</button>'+
        '<button onclick="maddeSil(\''+x.id+'\')">✕</button>'+
      '</div></div>';
  }).join('');
  html+='<div class="yeni"><input id="p_yeni" placeholder="Yeni madde" onkeydown="if(event.key===\'Enter\')maddeEkle()">'+
    '<button onclick="maddeEkle()">+</button></div>';
  if(kal.length>1)html+='<button class="btn ghost sm" style="width:100%;margin-top:10px" onclick="hepsiniAktar()">Kalan '+kal.length+' maddeyi yarına aktar ↗</button>';
  html+='</div>';

  html+='<div class="card"><h2>Günün notu</h2>'+
    '<div class="tb">'+
      '<button onclick="bicim(\'bold\')"><b>B</b></button>'+
      '<button onclick="bicim(\'italic\')"><i>I</i></button>'+
      '<button onclick="bicim(\'underline\')"><u>A</u></button>'+
      '<button onclick="vurgu()">🖍</button>'+
      '<button onclick="bicim(\'insertUnorderedList\')">• —</button>'+
      '<button onclick="bicim(\'removeFormat\')">✕ biçim</button>'+
    '</div>'+
    '<div class="ed" id="p_not" contenteditable="true" data-ph="Bugüne dair notlar…" oninput="notDegisti(this)">'+(p.not||'')+'</div>'+
    '<div class="row" style="margin-top:10px;gap:8px">'+
      '<button class="btn sm ghost" style="flex:1" onclick="sesSheet()">🎤 Sesli not</button>'+
      '<button class="btn sm ghost" style="flex:1" onclick="fotoEkle()">📷 Fotoğraf</button>'+
      '<button class="btn sm ghost" style="flex:1" onclick="gunKopyala()">📋 Kopyala</button>'+
    '</div>';
  if(p.medya.length){
    html+='<div class="med">'+p.medya.filter(function(m){return m.tip==='foto'}).map(function(m){
      return '<div class="mi"><img data-mid="'+m.id+'" alt="">'+
        '<button class="x" onclick="medyaSil(\''+m.id+'\')">✕</button>'+
        '<button class="tiny" style="width:100%;padding:5px 0;color:var(--smoke)" onclick="ocr(\''+m.id+'\')">yazıya çevir</button></div>';
    }).join('')+'</div>';
    html+=p.medya.filter(function(m){return m.tip==='ses'}).map(function(m){
      return '<div class="med"><div class="ses"><audio controls data-mid="'+m.id+'"></audio>'+
        '<button onclick="medyaSil(\''+m.id+'\')" style="color:#e8637f;font-size:13px">sil</button></div></div>';
    }).join('');
  }
  html+='</div>';
  html+='<div class="tiny" style="margin:0 2px 4px">Uygulama kapalıyken bildirim gönderilemiyor. '+
    '<button class="tiny" style="color:var(--smoke);text-decoration:underline" onclick="gunSonuTakvim()">Gün sonu hatırlatmasını telefonun takvimine kur</button> ('+(S.set.gunSonu||'21:30')+')</div>';
  return html;
}
function gorunumDegis(){PGORUNUM=PGORUNUM==='liste'?'takvim':'liste';render()}
function takvimHtml(){
  var k=pgun(),d=fromYmd(k),y=d.getFullYear(),m=d.getMonth(),bgn=ymd(new Date());
  var ilk=new Date(y,m,1),bas=(ilk.getDay()+6)%7,sonG=new Date(y,m+1,0).getDate();
  var html='<div class="card"><div class="row" style="margin-bottom:12px">'+
    '<button class="btn sm ghost" onclick="takvimAy(-1)">‹</button><b>'+AY[m]+' '+y+'</b>'+
    '<button class="btn sm ghost" onclick="takvimAy(1)">›</button></div><div class="cal">'+
    GUN.map(function(g){return '<div class="hd">'+g+'</div>'}).join('');
  for(var i=0;i<bas;i++)html+='<div class="cd out"></div>';
  for(var g2=1;g2<=sonG;g2++){
    var kk=ymd(new Date(y,m,g2)),pp=S.plan[kk],
        it=pp&&pp.items?pp.items:[],kalan=it.filter(function(x){return !x.ok}).length,
        notVar=pp&&((pp.not&&pp.not.replace(/<[^>]*>/g,'').trim())||(pp.medya&&pp.medya.length));
    var cls='cd'+(kk===bgn?' today':'')+(kk===k?' per':''),isaret=[];
    if(it.length)isaret.push(kalan?String(kalan):'✓');
    if(notVar)isaret.push('✳');
    html+='<button class="'+cls+'" onclick="takvimGun(\''+kk+'\')">'+g2+
      (isaret.length?'<s>'+isaret.join(', ')+'</s>':'')+'</button>';
  }
  html+='</div><div class="legend">'+
    '<span><i class="dot" style="background:var(--period)"></i>seçili gün</span>'+
    '<span><i class="dot" style="background:var(--smoke)"></i>kalan madde sayısı</span>'+
    '<span>✳ o günde not ya da fotoğraf var</span>'+
    '<span>✓ maddeleri bitmiş</span></div>'+
    '<div class="tiny" style="margin-top:8px">İleri bir güne dokunup oraya madde ya da not bırakabilirsin.</div></div>';
  return html;
}
function takvimAy(n){var d=fromYmd(pgun());d.setDate(1);d.setMonth(d.getMonth()+n);PGUN=ymd(d);render()}
function takvimGun(k){PGUN=k;PGORUNUM='liste';render()}
function aramaAc(){PARAMA_ACIK=!PARAMA_ACIK;if(!PARAMA_ACIK)PARAMA='';render();
  if(PARAMA_ACIK){var el=document.getElementById('p_ara');if(el)el.focus();aramaCiz()}}
function aramaCiz(){
  var kutu=document.getElementById('p_sonuc');if(!kutu)return;
  var q=(PARAMA||'').toLocaleLowerCase('tr');
  if(q.length<2){kutu.innerHTML='<div class="tiny">En az iki harf yaz.</div>';return}
  var bulgu=[],k,i;
  for(k in S.plan){
    var p=S.plan[k],it=(p.items||[]);
    for(i=0;i<it.length;i++)if((it[i].t||'').toLocaleLowerCase('tr').indexOf(q)>=0)
      bulgu.push([k,(it[i].ok?'✓ ':'• ')+it[i].t]);
    var dz=(p.not||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
    if(dz.toLocaleLowerCase('tr').indexOf(q)>=0){
      var yer=dz.toLocaleLowerCase('tr').indexOf(q);
      bulgu.push([k,'📝 …'+dz.slice(Math.max(0,yer-30),yer+60)+'…']);
    }
  }
  bulgu.sort(function(a,b){return a[0]<b[0]?1:-1});
  if(!bulgu.length){kutu.innerHTML='<div class="tiny">Sonuç yok.</div>';return}
  kutu.innerHTML=bulgu.slice(0,25).map(function(b){
    var d=fromYmd(b[0]);
    return '<div class="hist" onclick="takvimGun(\''+b[0]+'\')"><span>'+esc(b[1])+
      '<div class="tiny">'+d.getDate()+' '+AY[d.getMonth()]+' '+d.getFullYear()+'</div></span><span class="tiny">›</span></div>';
  }).join('')+(bulgu.length>25?'<div class="tiny">'+(bulgu.length-25)+' sonuç daha var, aramayı daralt.</div>':'');
}
function esc(s){return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function gunKaydir(n){var d=fromYmd(pgun());d.setDate(d.getDate()+n);PGUN=ymd(d);render()}
function gunKopyala(){
  var k=pgun(),p=plan(k),d=fromYmd(k),t=d.getDate()+' '+AY[d.getMonth()]+'\n';
  t+=p.items.map(function(x){return (x.ok?'[x] ':'[ ] ')+x.t}).join('\n');
  var tmp=document.createElement('div');tmp.innerHTML=p.not||'';
  if(tmp.textContent.trim())t+='\n\n'+tmp.textContent.trim();
  try{navigator.clipboard.writeText(t);toast('Panoya kopyalandı')}catch(e){toast('Kopyalanamadı')}
}
function medyaGoster(){
  var els=document.querySelectorAll('[data-mid]');
  for(var i=0;i<els.length;i++)(function(el){
    if(el.src)return;
    medyaOku(el.getAttribute('data-mid')).then(function(b){if(b)el.src=URL.createObjectURL(b)}).catch(function(){});
  })(els[i]);
}
