/* ---------- veri ---------- */
var KEY='sigara-regl-v1';
var VAR={goal:12,perPack:20,packPrice:95,cur:'₺',cycle:28,plen:5,period:true,motive:'data',intent:'takip',gunSonu:'21:30',modSigara:true,modSpor:true,modMuzik:true};
var S={cigs:[],sleeps:[],periods:[],tags:{},spor:[],sporEk:[],plan:{},set:Object.assign({},VAR)};
try{var raw=localStorage.getItem(KEY);if(raw){var p=JSON.parse(raw);S=Object.assign(S,p);S.set=Object.assign({},VAR,p.set||{})}}catch(e){}
if(!S.spor)S.spor=[];
if(!S.sporEk)S.sporEk=[];
if(!S.plan)S.plan={};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){KAYIT=false}}
var KAYIT=true;
try{localStorage.setItem('__test__','1');localStorage.removeItem('__test__')}catch(e){KAYIT=false}
function uyariHtml(){
  return '<div class="card" style="border-color:#f0a24b66;background:#241a12">'+
    '<b style="display:block;margin-bottom:6px">Veriler kaydedilmiyor</b>'+
    '<div class="muted" style="color:#e4d6c6">Uygulama indirilmiş dosya olarak açıldığı için tarayıcı kayıt izni vermiyor; '+
    'sayfayı kapatınca girdiklerin silinir. Uygulamayı indirmek yerine adresinden aç, '+
    'sonra Chrome menüsünden <b>Ana ekrana ekle</b> de.</div></div>';
}

/* ---------- yardımcılar ---------- */
var MS=86400000, AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
var GUN=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
function p2(n){return n<10?'0'+n:''+n}
function ymd(d){d=new Date(d);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function fromYmd(s){var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])}
function hm(ts){var d=new Date(ts);return p2(d.getHours())+':'+p2(d.getMinutes())}
function dfark(a,b){return Math.round((fromYmd(b)-fromYmd(a))/MS)}
function sure(ms){var m=Math.floor(ms/60000),h=Math.floor(m/60);m=m%60;
  if(h>=24){var g=Math.floor(h/24);return g+' gün '+(h%24)+' sa'}
  return h>0?(h+' sa '+m+' dk'):(m+' dk')}
function toast(t){var el=document.getElementById('toast');el.textContent=t;el.classList.add('on');
  clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},1600)}

/* ---------- uykudan uykuya gün ---------- */
function gunler(){
  var sl=S.sleeps.slice().sort(function(a,b){return a-b});
  var ilk=S.cigs.length?Math.min.apply(null,S.cigs):Date.now();
  if(sl.length)ilk=Math.min(ilk,sl[0]-1);
  var out=[],cur=ilk;
  for(var i=0;i<sl.length;i++){out.push({bas:cur,bit:sl[i]});cur=sl[i]}
  out.push({bas:cur,bit:null});
  for(var j=0;j<out.length;j++){
    var d=new Date(out[j].bas);
    if(d.getHours()>=17)d=new Date(out[j].bas+MS);  // akşam başlayan gün ertesi güne yazılır
    out[j].key=ymd(d);
    out[j].n=S.cigs.filter(function(t){return t>=out[j].bas&&(out[j].bit===null||t<out[j].bit)}).length;
  }
  return out;
}
function bugun(){var g=gunler();return g[g.length-1]}
function gunMap(){var m={},g=gunler();for(var i=0;i<g.length;i++){m[g[i].key]=(m[g[i].key]||0)+g[i].n}return m}
function kapali(){var g=gunler();return g.slice(0,-1)}

/* ---------- regl ---------- */
function reglSirali(){return S.periods.slice().sort(function(a,b){return fromYmd(a.start)-fromYmd(b.start)})}
function ortDongu(){var p=reglSirali(),d=[];
  for(var i=1;i<p.length;i++){var f=dfark(p[i-1].start,p[i].start);if(f>15&&f<60)d.push(f)}
  if(!d.length)return S.set.cycle;
  d=d.slice(-6);return Math.round(d.reduce(function(a,b){return a+b},0)/d.length)}
function ortSure(){var p=reglSirali(),d=[];
  for(var i=0;i<p.length;i++){if(p[i].end){var f=dfark(p[i].start,p[i].end)+1;if(f>0&&f<15)d.push(f)}}
  if(!d.length)return S.set.plen;
  return Math.round(d.reduce(function(a,b){return a+b},0)/d.length)}
function acikRegl(){var p=reglSirali();if(!p.length)return null;var s=p[p.length-1];return s.end?null:s}
function sonRegl(){var p=reglSirali();return p.length?p[p.length-1]:null}
function sonrakiRegl(){var s=sonRegl();if(!s)return null;
  var d=fromYmd(s.start);d.setDate(d.getDate()+ortDongu());return ymd(d)}
function reglGunMu(tarih){var p=reglSirali();
  for(var i=0;i<p.length;i++){
    var a=dfark(p[i].start,tarih);
    if(a<0)continue;
    if(p[i].end){if(dfark(tarih,p[i].end)>=0)return true}
    else if(a<ortSure())return true;
  }return false}
function tahminGunMu(tarih){var n=sonrakiRegl();if(!n)return false;
  var f=dfark(n,tarih);return f>=0&&f<ortSure()}
function dongüGunu(tarih){var p=reglSirali();var son=null;
  for(var i=0;i<p.length;i++){if(dfark(p[i].start,tarih)>=0)son=p[i]}
  if(!son)return null;return dfark(son.start,tarih)+1}
function dogurganMi(tarih){var c=dongüGunu(tarih);if(c===null)return false;
  var ov=ortDongu()-14;return c>=ov-4&&c<=ov+1&&!reglGunMu(tarih)}
function faz(tarih){
  if(reglGunMu(tarih))return 'Regl';
  var c=dongüGunu(tarih);if(c===null)return null;
  var cyc=ortDongu(),ov=cyc-14;
  if(c>cyc)return 'Gecikme';
  if(c>=cyc-5)return 'PMS';
  if(c>=ov-4&&c<=ov+1)return 'Yumurtlama';
  if(c<ov)return 'Foliküler';
  return 'Luteal';
}

/* ---------- hesaplar ---------- */
function adetFiyat(){return S.set.packPrice/Math.max(1,S.set.perPack)}
function son7(){var m=gunMap(),out=[],t=new Date();
  for(var i=13;i>=0;i--){var d=new Date(t.getFullYear(),t.getMonth(),t.getDate()-i);
    out.push({key:ymd(d),d:d,n:m[ymd(d)]||0})}
  return out}
function ortGunluk(n){var g=kapali().slice(-n);if(!g.length)return null;
  return g.reduce(function(a,b){return a+b.n},0)/g.length}
function ortUyanik(){var g=kapali().slice(-10);if(!g.length)return 16*3600000;
  var t=0,c=0;for(var i=0;i<g.length;i++){var u=g[i].bit-g[i].bas;if(u>6*3600000&&u<24*3600000){t+=u;c++}}
  return c?t/c:16*3600000}
function sonSigara(){return S.cigs.length?Math.max.apply(null,S.cigs):null}
function hedefSeri(){var g=kapali().slice().reverse(),s=0;
  for(var i=0;i<g.length;i++){if(g[i].n<=S.set.goal)s++;else break}return s}
function fazOrt(){ // faz başına günlük ortalama sigara
  var m=gunMap(),acc={};
  for(var k in m){var f=faz(k);if(!f)continue;if(!acc[f])acc[f]={t:0,c:0};acc[f].t+=m[k];acc[f].c++}
  return acc}

/* ---------- sigara mesajları ---------- */
var SONMESAJ='';
function ortBuSaate(){
  var b=bugun(),ofs=Date.now()-b.bas,g=kapali().slice(-7);
  if(g.length<3)return null;
  var t=0;
  for(var i=0;i<g.length;i++){var lim=Math.min(g[i].bas+ofs,g[i].bit);
    t+=S.cigs.filter(function(x){return x>=g[i].bas&&x<lim}).length}
  return t/g.length;
}
function haftaMaliyet(){return son7().slice(-7).reduce(function(a,b){return a+b.n},0)*adetFiyat()}
function mesajUret(){
  if(S.set.motive==='off')return '';
  var b=bugun(),n=b.n,g=S.set.goal,now=Date.now();
  var c=S.cigs.slice().sort(function(a,x){return a-x});
  var ara=c.length>1?now-c[c.length-2]:null;
  var oh=ortBuSaate(),L=[];
  if(ara!==null)L.push('Öncekinden '+sure(ara)+' sonra.');
  if(oh!==null)L.push('Bu saate kadar 7 günlük ortalaman '+oh.toFixed(1)+' idi, şu an '+n+'.');
  L.push(n<=g?('Günün '+n+'. sigarası · hedefin '+(g-n)+' altındasın.')
             :('Günün '+n+'. sigarası · hedef '+g+' idi. Yoğun bir gün olabilir, sayaç uykuda sıfırlanır.'));
  if(n%5===0)L.push('Bu haftaki tutar yaklaşık '+Math.round(haftaMaliyet())+' '+S.set.cur+'.');
  if(S.set.motive==='soft'){
    if(S.set.intent==='azalt'){
      L.push('Aralığı 10 dakika uzatmak günde yaklaşık bir adet eder.');
      L.push('Yarısında söndürmek de bir seçenek; sayı değişmez, miktar düşer.');
      if(ara!==null&&ara>90*60000)L.push(sure(ara)+' beklemişsin, bu senin ortalamandan uzun.');
    }else if(S.set.intent==='birak'){
      L.push('İsteğin tepe noktası çoğunlukla birkaç dakika sürer, sonra geçer.');
      L.push('Ertelenen her sigara, bırakma günü için yapılmış bir prova.');
    }else{
      L.push('Kaydı tutmak tek başına, ne zaman ve neden içtiğini görünür kılıyor.');
    }
  }
  return L[Math.floor(Math.random()*L.length)];
}

/* ---------- spor ---------- */
var TURLER=[['Yürüyüş','🚶'],['Koşu','🏃'],['Bisiklet','🚴'],['Yüzme','🏊'],['Fitness','🏋️'],['Pilates','🤸'],
            ['Yoga','🧘'],['Futbol','⚽'],['Tenis','🎾'],['Dans','💃'],['Diğer','➕']];
var HIS=[[1,'😣','Zor'],[2,'😮‍💨','Yorgun'],[3,'😐','İdare'],[4,'🙂','İyi'],[5,'😄','Harika']];
var KUVVET=['Fitness','Pilates'];
var HAREKETLER=['Squat','Şınav','Mekik','Plank','Lunge','Barfiks','Dips','Burpee','Kalça köprüsü','Kol biceps','Omuz press','Dambıl row'];
function sporSure(x){return (x.dk||0)+(x.sn||0)/60}
function harMetin(x){
  if(!x.hareketler||!x.hareketler.length)return '';
  return x.hareketler.map(function(h){
    if(h.sn)return h.ad+' '+(h.set>1?h.set+'×':'')+h.sn+' sn';
    return h.ad+' '+(h.set||1)+'×'+(h.tekrar||0)+(h.kg?' · '+h.kg+' kg':'');
  }).join(', ');
}
function harToplam(x,ad){
  var t=0,i;if(!x.hareketler)return 0;
  for(i=0;i<x.hareketler.length;i++){var h=x.hareketler[i];
    if(h.ad===ad&&h.tekrar)t+=(h.set||1)*h.tekrar}
  return t;
}
function haftaBasi(ts){var d=new Date(ts);var g=(d.getDay()+6)%7;d.setHours(0,0,0,0);d.setDate(d.getDate()-g);return d.getTime()}
function sporSirali(){return S.spor.slice().sort(function(a,b){return b.t-a.t})}
function sporHaftaDk(ts){var hb=haftaBasi(ts||Date.now()),bit=hb+7*MS;
  return Math.round(S.spor.filter(function(x){return x.t>=hb&&x.t<bit}).reduce(function(a,b){return a+sporSure(b)},0))}
function sporGunDk(){var m={};for(var i=0;i<S.spor.length;i++){var k=ymd(S.spor[i].t);m[k]=Math.round((m[k]||0)+sporSure(S.spor[i]))}return m}
function ortHis(list){if(!list.length)return null;
  return list.reduce(function(a,b){return a+(b.his||3)},0)/list.length}
function harIlerleme(){
  var kayit={},i,j;
  for(i=0;i<S.spor.length;i++){
    var sp=S.spor[i],hl=sp.hareketler||[];
    for(j=0;j<hl.length;j++){
      var h=hl[j],deger=h.tekrar?(h.set||1)*h.tekrar:(h.set||1)*(h.sn||0);
      if(!deger)continue;
      if(!kayit[h.ad])kayit[h.ad]=[];
      kayit[h.ad].push({t:sp.t,deger:deger,birim:h.tekrar?'tekrar':'sn',
        metin:(h.set>1?h.set+'×':'')+(h.tekrar?h.tekrar:(h.sn+' sn'))});
    }
  }
  var out=[];
  for(var ad in kayit){
    var k=kayit[ad].sort(function(a,b){return a.t-b.t}),son=k[k.length-1],
        onc=k.length>1?k[k.length-2]:null;
    out.push({ad:ad,kezSayi:k.length,sonMetin:son.metin+' ('+son.deger+' '+son.birim+')',
      fark:onc?son.deger-onc.deger:0,sonT:son.t});
  }
  return out.sort(function(a,b){return b.sonT-a.sonT}).slice(0,6);
}
function sporOneriler(){
  var o=[],l=sporSirali(),hafta=sporHaftaDk(),son=l[0];
  if(!l.length){o.push(['Henüz kayıt yok','İlk birkaç kaydından sonra burada sana özel öneriler çıkmaya başlar. Dünya Sağlık Örgütü haftada 150 dakika öneriyor ama her hareket sayılıyor, 10 dakikalık yürüyüş de.']);return o}
  var gecen=Math.floor((Date.now()-son.t)/MS);
  if(gecen>=10)o.push(['Araya '+gecen+' gün girmiş','Dönüşü hafif tut: 20 dakikalık bir yürüyüş ya da normalde yaptığının yarısı. Zorlamadan başlamak devam etmeyi kolaylaştırır.']);
  if(son.his<=2)o.push(['Son seans zorlu geçmiş','Bir sonrakinde süreyi 10 dakika kıs ya da tempoyu düşür. Üst üste zorlu geçen seanslar bırakmanın en sık sebebi.']);
  var ayniTur=l.slice(0,3).filter(function(x){return x.tur===son.tur});
  if(ayniTur.length===3&&ortHis(ayniTur)>=4)
    o.push([son.tur+' iyi gidiyor','Son üç seansın da iyi geçmiş. İstersen süreyi biraz artır: '+Math.round(son.dk*1.1)+' dakika. Tek seferde büyük sıçrama yerine küçük artışlar daha iyi oturuyor.']);
  if(hafta>0&&hafta<150)o.push(['Bu hafta '+hafta+' dakika','150 dakikaya '+(150-hafta)+' dakika kaldı; iki kısa yürüyüş yeter. Yetişmezse de sorun değil, sıfırdan iyisi her zaman var.']);
  if(hafta>=150)o.push(['Bu hafta '+hafta+' dakika','Haftalık öneriyi geçtin. Bu tempoyu korumak, artırmaktan daha değerli.']);
  var hi=harIlerleme();
  for(var hx=0;hx<hi.length;hx++){
    if(hi[hx].kezSayi>=3&&hi[hx].fark>0){
      o.push([hi[hx].ad+' artıyor','Son seansta bir öncekine göre '+hi[hx].fark+' fazla. Bu tempoda artırmak, haftada bir sıçrama yapmaktan daha kalıcı oluyor.']);
      break;
    }
    if(hi[hx].kezSayi>=3&&hi[hx].fark<0){
      o.push([hi[hx].ad+' bu sefer düşmüş','Uyku, yorgunluk ya da önceki günün yüklenmesi olabilir. Bir sonraki seansta aynı sayıyı tekrarlamak yeterli.']);
      break;
    }
  }
  var sonBes=l.slice(0,5);
  if(sonBes.length===5&&sonBes.every(function(x){return x.tur===son.tur}))
    o.push(['Hep '+son.tur.toLowerCase(),'Beş seanstır aynı tür. Haftada bir farklı şey denemek hem sıkılmayı hem aynı bölgeyi yormayı azaltır.']);
  var ikiHafta=l.filter(function(x){return Date.now()-x.t<14*MS});
  if(ikiHafta.length>=3&&!ikiHafta.some(function(x){return KUVVET.indexOf(x.tur)>=0}))
    o.push(['Kuvvet çalışması görünmüyor','Son iki haftada fitness ya da pilates kaydın yok. Haftada iki gün, 15 dakikalık kısa setler bile sayılıyor.']);
  var sabah=l.filter(function(x){return new Date(x.t).getHours()<12}),
      aksam=l.filter(function(x){return new Date(x.t).getHours()>=17});
  if(sabah.length>=3&&aksam.length>=3){
    var fs=ortHis(sabah),fa=ortHis(aksam);
    if(fs-fa>=0.7)o.push(['Sabah seansların daha iyi geçiyor','Sabah ortalaman '+fs.toFixed(1)+', akşam '+fa.toFixed(1)+' (5 üzerinden). Sıkışırsan sabahı tercih etmek işine yarayabilir.']);
    if(fa-fs>=0.7)o.push(['Akşam seansların daha iyi geçiyor','Akşam ortalaman '+fa.toFixed(1)+', sabah '+fs.toFixed(1)+' (5 üzerinden). Programı buna göre kurmak daha kolay gelebilir.']);
  }
  var gm=gunMap(),sg=sporGunDk(),ile=[],siz=[];
  for(var k in gm){ (sg[k]?ile:siz).push(gm[k]) }
  if(ile.length>=3&&siz.length>=3){
    var a=ile.reduce(function(x,y){return x+y},0)/ile.length, b=siz.reduce(function(x,y){return x+y},0)/siz.length;
    if(Math.abs(a-b)>=1)o.push(['Spor ve sigara','Spor yaptığın günlerde günde ortalama '+a.toFixed(1)+', yapmadığın günlerde '+b.toFixed(1)+' sigara. '+(a<b?'Fark sana çalışıyor.':'Kayıtların şimdilik böyle, birkaç hafta sonra daha net olur.')]);
  }
  if(S.set.period){
    var reglS=l.filter(function(x){return reglGunMu(ymd(x.t))}),digerS=l.filter(function(x){return !reglGunMu(ymd(x.t))});
    if(reglS.length>=3&&digerS.length>=3&&ortHis(digerS)-ortHis(reglS)>=0.7&&reglGunMu(ymd(new Date())))
      o.push(['Bugün regl günü','Kayıtlarına göre bu dönemde seanslar biraz daha zor geçiyor. Hafif tempo ya da kısa bir yürüyüş bugün daha iyi oturabilir.']);
  }
  return o.slice(0,3);
}

/* ---------- sigara ve regl önerileri ---------- */
function sigaraOneriler(){
  var o=[];
  if(S.set.motive==='off'||S.cigs.length<20)return o;
  var saat={},i;
  for(i=0;i<S.cigs.length;i++){var h=new Date(S.cigs[i]).getHours();saat[h]=(saat[h]||0)+1}
  var enH=null,enN=0;
  for(var h2 in saat){if(saat[h2]>enN){enN=saat[h2];enH=+h2}}
  if(enH!==null)o.push(['En yoğun saatin '+p2(enH)+':00','Tüm kayıtlarının yaklaşık %'+Math.round(enN/S.cigs.length*100)+' kadarı bu saat diliminde. '+
    (S.set.intent==='takip'?'Bilgi olarak dursun.':'O saate kısa bir yürüyüş ya da başka bir iş koymak, aralığı kendiliğinden açıyor.')]);
  var g=kapali().slice(-14),farklar=[];
  for(i=0;i<g.length;i++){var ilk=S.cigs.filter(function(x){return x>=g[i].bas&&x<g[i].bit}).sort(function(a,b){return a-b})[0];
    if(ilk)farklar.push(ilk-g[i].bas)}
  if(farklar.length>=5){var ort=farklar.reduce(function(a,b){return a+b},0)/farklar.length;
    o.push(['Günün ilk sigarası','Gün başladıktan ortalama '+sure(ort)+' sonra. '+
      (S.set.intent==='takip'?'':'İlk sigarayı geciktirmek, gün içindeki toplamı en çok düşüren tek değişiklik olarak biliniyor.')]);}
  return o.slice(0,2);
}
function reglOneriler(){
  var o=[],bgn=ymd(new Date()),f=faz(bgn);
  if(!f)return o;
  var say={},k,t,i;
  for(k in S.tags){ if(!reglGunMu(k))continue; t=S.tags[k]||[];
    for(i=0;i<t.length;i++)say[t[i]]=(say[t[i]]||0)+1 }
  var enT=null,enN=0;
  for(k in say){if(say[k]>enN){enN=say[k];enT=k}}
  if(f==='Regl'&&enT&&enN>=3)o.push(['Regl günlerinde en sık işaretlediğin: '+enT.toLowerCase(),
    enN+' gün kaydetmişsin. Bugünü planlarken bunu hesaba katmak işini kolaylaştırabilir.']);
  if(f==='PMS')o.push(['PMS aralığındasın','Tahmini regl '+(sonrakiRegl()?Math.max(0,dfark(bgn,sonrakiRegl())):'birkaç')+' gün sonra. Takvimde bu günlere ağır bir şey koymamak çoğu kişiye iyi geliyor.']);
  if(f==='Gecikme')o.push(['Beklenen tarih geçti','Tek seferlik gecikme sık görülür; stres, uykusuzluk, hastalık ve yoğun egzersiz döngüyü kaydırabilir.']);
  return o.slice(0,2);
}
function onerHtml(baslik,list){
  if(!list.length)return '';
  return '<div class="card"><h2>'+baslik+'</h2>'+list.map(function(x){
    return '<div class="oner"><b>'+x[0]+'</b>'+x[1]+'</div>'}).join('')+'</div>';
}

/* ---------- regl: veri notları ---------- */
function dongüler(){var p=reglSirali(),d=[];
  for(var i=1;i<p.length;i++){var f=dfark(p[i-1].start,p[i].start);if(f>10&&f<90)d.push(f)}return d}
function sureler(){var p=reglSirali(),d=[];
  for(var i=0;i<p.length;i++){if(p[i].end){var f=dfark(p[i].start,p[i].end)+1;if(f>0&&f<30)d.push(f)}}return d}
function reglNotlar(){
  var out=[],d=dongüler().slice(-6),s=sureler().slice(-6),bgn=ymd(new Date());
  if(d.length>=3){
    var mn=Math.min.apply(null,d),mx=Math.max.apply(null,d),ort=Math.round(d.reduce(function(a,b){return a+b},0)/d.length);
    if(mx-mn>=10)out.push(['Döngü uzunlukları arasında '+(mx-mn)+' gün fark var',
      'Son kayıtlarda en kısa '+mn+', en uzun '+mx+' gün. Kılavuzlar 7-9 günü aşan oynamayı düzensiz kabul ediyor. Tek seferlik oynamalar sık görülür; birkaç döngü daha izle, sürerse hekime danış.']);
    if(ort<24)out.push(['Ortalama döngü 24 günün altında ('+ort+' gün)',
      'Sık aralıklı kanama olarak değerlendiriliyor. Sürüyorsa hekime danışmakta fayda var.']);
    if(ort>38)out.push(['Ortalama döngü 38 günün üstünde ('+ort+' gün)',
      'Seyrek kanama olarak değerlendiriliyor. Tiroid, PKOS, kilo değişimi ve yoğun egzersiz sık nedenler arasında.']);
  }
  var uz=s.filter(function(x){return x>8}).length;
  if(uz)out.push(['Kanama 8 günü aştı ('+uz+' kayıtta)',
    '8 günü geçen kanama uzamış sayılıyor. İlaçlar (kan sulandırıcı, hormonal yöntemler, spiral) ve tiroid, miyom, polip gibi durumlar neden olabilir. Tekrarlıyorsa hekime danış.']);
  var son=sonRegl(),nx=sonrakiRegl();
  if(son){
    var gecen=dfark(son.start,bgn);
    if(nx&&dfark(nx,bgn)>=10&&gecen<90)out.push(['Tahmini tarihten '+dfark(nx,bgn)+' gün geçti',
      'Gecikme tek başına sorun anlamına gelmez; stres, hastalık, uyku ve kilo değişimi döngüyü kaydırabilir. Gebelik ihtimali varsa test, üç aya yaklaşırsa hekim.']);
    if(gecen>=90)out.push(['90 gündür yeni regl kaydı yok',
      'Gebelik dışında üç ay ve üzeri adet görmemek değerlendirilmeyi gerektirir.']);
  }
  return out;
}
function bilgiHtml(){
  return '<div class="card"><h2>Bilgi</h2>'+
  '<details class="ac"><summary>Normal kabul edilen aralıklar</summary><div class="bd"><ul>'+
    '<li>Döngü sıklığı: 24-38 gün</li>'+
    '<li>Düzenlilik: en kısa ve en uzun döngü arasındaki fark 7-9 günü geçmiyorsa düzenli sayılıyor</li>'+
    '<li>Kanama süresi: 8 güne kadar normal, üstü uzamış kabul ediliyor</li>'+
    '<li>Miktar: ped ya da tampon 2 saatten kısa sürede doluyorsa veya iri pıhtılar geliyorsa yoğun sayılıyor</li>'+
  '</ul></div></details>'+
  '<details class="ac"><summary>Kanamayı uzatabilen ya da artırabilen ilaçlar</summary><div class="bd"><ul>'+
    '<li>Kan sulandırıcılar (varfarin, enoksaparin gibi) ve aspirin türü ilaçlar</li>'+
    '<li>Hormonal yöntemler: progesteron içeren haplar, aylık/üç aylık iğneler, kol implantı, hormonlu spiral. Özellikle ilk aylarda düzensiz lekelenme ve uzamış kanama yapabilir</li>'+
    '<li>Hormonsuz (bakır) spiral: kanamayı yoğunlaştırabilir ve uzatabilir</li>'+
    '<li>Hormon tedavileri</li>'+
    '<li>Tiroid ilaçları, doz değişiklikleri dahil</li>'+
    '<li>Kemoterapi ilaçları</li>'+
    '</ul><p>Bir ilacı kendi başına kesme. Zamanlama yeni bir ilaçla örtüşüyorsa, ilacı yazan hekime sormak çoğu zaman randevu bile gerektirmez.</p></div></details>'+
  '<details class="ac"><summary>Döngüyü etkileyebilen durumlar</summary><div class="bd"><ul>'+
    '<li>Tiroid bezinin az ya da fazla çalışması</li>'+
    '<li>Polikistik over sendromu (PKOS), insülin direnci</li>'+
    '<li>Miyom, polip, adenomyozis</li>'+
    '<li>Kanama ve pıhtılaşma bozuklukları (örneğin von Willebrand). Ergenlikten beri yoğun kanama, kolay morarma, diş eti kanaması birlikteyse akla gelir</li>'+
    '<li>Belirgin kilo kaybı ya da artışı, yoğun egzersiz, uzun süreli stres, uyku düzeninin bozulması</li>'+
    '<li>Gebelik, emzirme dönemi, perimenopoz</li>'+
  '</ul></div></details>'+
  '<details class="ac"><summary>Hekime danışmayı gerektiren işaretler</summary><div class="bd"><ul>'+
    '<li>Kanamanın 8 günden uzun sürmesi</li>'+
    '<li>Ped ya da tamponun 2 saatten kısa sürede dolması, iri pıhtılar, bayılacak gibi olma</li>'+
    '<li>Döngünün 24 günden kısa ya da 38 günden uzun olması</li>'+
    '<li>Döngüler arasındaki farkın 10 günü aşması</li>'+
    '<li>Regl dışı günlerde kanama ya da cinsel ilişki sonrası kanama</li>'+
    '<li>Gebelik yokken üç ay ve üzeri adet görmeme</li>'+
    '<li>Gebelikte herhangi bir kanama: beklemeden hekime</li>'+
    '<li>Yorgunluk, nefes darlığı, çarpıntı: uzun süren yoğun kanamada kansızlık gelişebilir</li>'+
  '</ul></div></details>'+
  '<div class="tiny" style="margin-top:4px">Genel bilgi; tanı ya da kişiye özel tıbbi tavsiye değil. Aralıklar FIGO/ACOG ve CDC\u2019nin yayımladığı tanımlara dayanıyor.</div></div>';
}

/* ---------- görünüm ---------- */
var TAB='plan';
var calRef=new Date();
var TAGS=['Kramp','Baş ağrısı','Şişkinlik','Yorgunluk','Sinirli','Keyifli','Uykusuz','İştah'];

function render(){
  var v=document.getElementById('view'),u=KAYIT?'':uyariHtml();
  if(TAB==='plan')v.innerHTML=u+viewPlan();
  else if(TAB==='muzik')v.innerHTML=u+viewMuzik();
  else if(TAB==='sigara')v.innerHTML=u+viewSigara();
  else if(TAB==='spor')v.innerHTML=u+viewSpor();
  else if(TAB==='regl')v.innerHTML=u+viewRegl();
  else if(TAB==='ozet')v.innerHTML=u+viewOzet();
  else v.innerHTML=u+viewAyar();
  document.getElementById('hd').textContent=
    TAB==='plan'?'Plan':TAB==='muzik'?'Müzik':TAB==='sigara'?'Sigara':TAB==='spor'?'Spor':TAB==='regl'?'Regl':TAB==='ozet'?'Özet':'Ayarlar';
  var b=bugun();
  document.getElementById('hdsub').textContent=
    TAB==='sigara'?('Gün '+hm(b.bas)+'\u2019de başladı · uykuya kadar sürer'):'';
  tabs();
  if(TAB==='plan'){medyaGoster();alarmKur()}
  if(TAB==='ayar')izinDurumlari();
}
function tabs(){
  var t=[['plan','📝','Plan']];
  if(S.set.modMuzik)t.push(['muzik','🎻','Müzik']);
  if(S.set.modSigara)t.push(['sigara','🚬','Sigara']);
  if(S.set.modSpor)t.push(['spor','🏃','Spor']);
  if(S.set.period)t.push(['regl','🌸','Regl']);
  t.push(['ozet','📊','Özet']);
  if(TAB!=='ayar'&&!t.some(function(x){return x[0]===TAB}))TAB='plan';
  document.getElementById('tabs').innerHTML=t.map(function(x){
    return '<button class="t'+(TAB===x[0]?' on':'')+'" onclick="go(\''+x[0]+'\')"><span class="ic">'+x[1]+'</span>'+x[2]+'</button>'
  }).join('');
}
function go(t){TAB=t;window.scrollTo(0,0);render()}

/* --- sigara --- */
function viewSigara(){
  var b=bugun(),ss=sonSigara(),h=S.set.goal;
  var kalan=h-b.n, bitis=b.bas+ortUyanik(), simdi=Date.now();
  var oneri=null;
  if(kalan>0&&bitis>simdi)oneri=simdi+(bitis-simdi)/kalan;
  var ort=ortGunluk(7);
  var uyanik=Math.max(1,(simdi-b.bas)/3600000);
  var html='';
  html+='<div class="card"><div class="row"><div><div class="big">'+b.n+'</div>'+
    '<div class="unit">bugün · hedef '+h+'</div></div>'+
    '<div style="text-align:right">'+
      (ss?'<div class="muted">son sigara</div><div style="font-size:17px;font-weight:600">'+sure(simdi-ss)+' önce</div>':'<div class="muted">bugün hiç içilmedi</div>')+
    '</div></div>';
  html+='<div style="margin-top:14px"><div style="height:7px;background:var(--card2);border-radius:99px;overflow:hidden">'+
    '<div style="height:100%;width:'+Math.min(100,b.n/Math.max(1,h)*100)+'%;background:'+(b.n>h?'#e8637f':'var(--smoke)')+'"></div></div>'+
    '<div class="tiny" style="margin-top:6px">'+(kalan>0?('hedefe '+kalan+' adet var'):('hedefi '+Math.abs(kalan)+' adet aştın'))+
    ' · saatte '+(b.n/uyanik).toFixed(1)+'</div></div>';
  if(SONMESAJ)html+='<div class="msg">'+SONMESAJ+'</div>';
  html+='</div>';

  html+='<button class="smoke-btn" onclick="ekle()">+ 1 sigara</button>';
  html+='<div class="row" style="margin:10px 0 14px;gap:10px">'+
    '<button class="btn sm ghost" style="flex:1" onclick="geri()">↶ geri al</button>'+
    '<button class="btn sm ghost" style="flex:1" onclick="sheetSaat()">🕐 saat gir</button>'+
    '<button class="btn sm ghost" style="flex:1" onclick="sheetGun()">📋 bugünün listesi</button>'+
    '</div>';

  if(oneri)html+='<div class="card"><h2>Aralık önerisi</h2><div class="row"><div>Hedefe uymak için sıradaki sigara</div>'+
    '<div style="font-size:19px;font-weight:650;color:var(--smoke)">'+hm(oneri)+'</div></div>'+
    '<div class="tiny" style="margin-top:4px">tahmini uyku saati '+hm(bitis)+' kabul edildi</div></div>';

  html+='<button class="btn" onclick="sheetUyku()">🌙 Uyuyorum — günü kapat</button>';
  html+='<div class="tiny" style="margin:8px 2px 16px">Uyku saatini girdiğinde bugünün sayacı kapanır, yeni gün başlar. Gece 3\u2019te içtiğin sigara dünkü güne yazılır.</div>';

  var d=son7(),mx=Math.max(3,Math.max.apply(null,d.map(function(x){return x.n})));
  html+='<div class="card"><h2>Son 14 gün</h2><div class="bars">'+
    d.map(function(x,i){return '<div class="bar'+(i===d.length-1?' today':'')+'"><em>'+(x.n||'')+'</em>'+
      '<i style="height:'+(x.n/mx*100)+'%"></i><b>'+x.d.getDate()+'</b></div>'}).join('')+'</div>';
  if(ort!==null)html+='<div class="muted" style="margin-top:10px">7 günlük ortalama <b style="color:var(--txt)">'+ort.toFixed(1)+'</b> adet/gün · seri: hedefin altında '+hedefSeri()+' gün</div>';
  html+='</div>';
  html+=onerHtml('Öneriler',sigaraOneriler());
  return html;
}

/* --- spor --- */
function viewSpor(){
  var l=sporSirali(),hafta=sporHaftaDk(),gecen=l.length?Math.floor((Date.now()-l[0].t)/MS):null;
  var html='<div class="card"><div class="row"><div><div class="big">'+hafta+'</div>'+
    '<div class="unit">dakika · bu hafta</div></div><div style="text-align:right">'+
    (l.length?('<div class="muted">son hareket</div><div style="font-size:17px;font-weight:600">'+
      (gecen===0?'bugün':gecen===1?'dün':gecen+' gün önce')+'</div>'):'<div class="muted">ilk kaydını gir</div>')+
    '</div></div>'+
    '<div style="margin-top:14px"><div style="height:7px;background:var(--card2);border-radius:99px;overflow:hidden">'+
    '<div style="height:100%;width:'+Math.min(100,hafta/150*100)+'%;background:var(--ok)"></div></div>'+
    '<div class="tiny" style="margin-top:6px">haftalık 150 dakika önerisi · her hareket sayılır</div></div></div>';

  html+='<div class="card"><h2>Ne yaptın</h2><div class="turler">'+
    TURLER.map(function(t){return '<button class="tur" onclick="sporSheet(\''+t[0]+'\')"><span>'+t[1]+'</span>'+t[0]+'</button>'}).join('')+
    '</div></div>';

  html+=onerHtml('Öneriler',sporOneriler());

  var sg=sporGunDk(),d=[],t0=new Date();
  for(var i=13;i>=0;i--){var dd=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()-i);d.push({d:dd,n:sg[ymd(dd)]||0})}
  var mx=Math.max(30,Math.max.apply(null,d.map(function(x){return x.n})));
  html+='<div class="card"><h2>Son 14 gün (dakika)</h2><div class="bars">'+
    d.map(function(x,j){return '<div class="bar'+(j===d.length-1?' today':'')+'"><em>'+(x.n||'')+'</em>'+
      '<i class="sp" style="height:'+(x.n/mx*100)+'%"></i><b>'+x.d.getDate()+'</b></div>'}).join('')+'</div></div>';

  var har=harIlerleme();
  if(har.length)html+='<div class="card"><h2>Hareket ilerlemesi</h2>'+har.map(function(x){
    return '<div class="hist"><span>'+esc(x.ad)+
      '<div class="tiny">'+x.sonMetin+' · '+x.kezSayi+' seansta</div></span>'+
      '<span style="font-weight:650;color:'+(x.fark>0?'var(--ok)':x.fark<0?'var(--dim2)':'var(--dim)')+'">'+
      (x.fark>0?'+':'')+(x.fark||0)+'</span></div>';
  }).join('')+'<div class="tiny" style="margin-top:6px">Sağdaki sayı, bir önceki seansa göre toplam tekrar (ya da saniye) farkı.</div></div>';

  if(l.length)html+='<div class="card"><h2>Son kayıtlar</h2>'+l.slice(0,8).map(function(x){
    var dd=new Date(x.t),h=HIS.filter(function(y){return y[0]===x.his})[0];
    var sureMetin=(x.dk?x.dk+' dk':'')+(x.sn?(x.dk?' ':'')+x.sn+' sn':'')||'—';
    return '<div class="hist"><span>'+(h?h[1]+' ':'')+x.tur+' · '+sureMetin+
      '<span class="tiny"> '+dd.getDate()+' '+AY[dd.getMonth()]+' '+hm(x.t)+'</span>'+
      (harMetin(x)?'<div class="tiny" style="margin-top:2px;color:var(--ok)">'+esc(harMetin(x))+'</div>':'')+
      (x.not?'<div class="tiny" style="margin-top:2px">'+esc(x.not)+'</div>':'')+'</span>'+
      '<button class="tiny" style="color:#e8637f" onclick="sporSil('+x.t+')">sil</button></div>'}).join('')+'</div>';
  return html;
}
var SEC_HIS=4;
function sporSheet(tur){
  SEC_HIS=4;HARNO=0;
  var ozel=tur==='Diğer';
  var h='<h3>'+(ozel?'Başka bir aktivite':tur)+'</h3>';
  if(ozel){
    var ek=S.sporEk.length?'<div class="chips" style="margin-bottom:12px">'+S.sporEk.map(function(x){
      return '<button class="chip" onclick="document.getElementById(\'s_tur\').value=\''+x+'\'">'+x+'</button>'}).join('')+'</div>':'';
    h+=ek+'<label class="f"><span>Aktivite adı</span><input id="s_tur" placeholder="örn. kürek, tırmanış"></label>';
  }
  h+='<div class="grid2" style="grid-template-columns:1fr 1fr 1.2fr">'+
     '<label class="f"><span>Dakika</span><input type="number" id="s_dk" value="30"></label>'+
     '<label class="f"><span>Saniye</span><input type="number" id="s_sn" placeholder="0"></label>'+
     '<label class="f"><span>Saat</span><input type="time" id="s_saat" value="'+hm(Date.now())+'"></label></div>'+
     '<div class="tiny" style="margin-bottom:5px">Hareketler (isteğe bağlı): set, tekrar ya da saniye</div>'+
     '<div class="chips" style="margin-bottom:8px">'+
       HAREKETLER.map(function(x){return '<button class="chip" onclick="harEkle(\''+x+'\')">'+x+'</button>'}).join('')+
     '</div>'+
     '<div id="s_har"></div>'+
     '<button class="btn ghost sm" style="width:100%;margin-bottom:14px" onclick="harEkle(\'\')">+ hareket satırı</button>'+
     '<label class="f"><span>Nasıl hissettin</span></label><div class="hisler">'+
     HIS.map(function(x){return '<button class="his'+(x[0]===4?' on':'')+'" onclick="hisSec('+x[0]+',this)">'+x[1]+'<small>'+x[2]+'</small></button>'}).join('')+
     '</div><label class="f" style="margin-top:14px"><span>Not (isteğe bağlı)</span><input id="s_not" placeholder="dizim ağrıdı, tempo iyiydi…"></label>'+
     '<button class="btn" onclick="sporKaydet(\''+tur+'\')">Kaydet</button>';
  sheet(h);
}
var HARNO=0;
function harEkle(ad){
  var kutu=document.getElementById('s_har');if(!kutu)return;
  var i=HARNO++;
  var d=document.createElement('div');
  d.className='it';d.style.padding='6px 0';
  d.innerHTML='<div class="tx" style="display:grid;grid-template-columns:1fr 46px 52px 52px;gap:5px;align-items:center">'+
    '<input id="h_ad'+i+'" placeholder="hareket" value="'+esc(ad||'')+'" style="padding:8px;font-size:14px">'+
    '<input id="h_set'+i+'" type="number" placeholder="set" style="padding:8px;font-size:14px">'+
    '<input id="h_tek'+i+'" type="number" placeholder="tekrar" style="padding:8px;font-size:14px">'+
    '<input id="h_sn'+i+'" type="number" placeholder="sn" style="padding:8px;font-size:14px">'+
    '</div><div class="ops"><button onclick="this.parentNode.parentNode.remove()">✕</button></div>';
  kutu.appendChild(d);
  if(!ad){var el=document.getElementById('h_ad'+i);if(el)el.focus()}
}
function harOku(){
  var out=[],i,ad,set,tek,sn;
  for(i=0;i<HARNO;i++){
    var e=document.getElementById('h_ad'+i);if(!e)continue;
    ad=(e.value||'').trim();if(!ad)continue;
    set=+(document.getElementById('h_set'+i)||{}).value||0;
    tek=+(document.getElementById('h_tek'+i)||{}).value||0;
    sn=+(document.getElementById('h_sn'+i)||{}).value||0;
    if(!tek&&!sn)continue;
    out.push({ad:ad.charAt(0).toUpperCase()+ad.slice(1),set:set||1,tekrar:tek||null,sn:sn||null});
  }
  return out;
}
function hisSec(v,el){SEC_HIS=v;
  var b=el.parentNode.getElementsByTagName('button');
  for(var i=0;i<b.length;i++)b[i].className='his';
  el.className='his on';
}
function sporKaydet(tur){
  if(tur==='Diğer'){var v=(document.getElementById('s_tur').value||'').trim();
    if(!v){toast('Aktivite adı gerek');return}
    tur=v.charAt(0).toUpperCase()+v.slice(1);
    if(S.sporEk.indexOf(tur)<0){S.sporEk.unshift(tur);S.sporEk=S.sporEk.slice(0,6)}}
  var dk=+document.getElementById('s_dk').value||0,
      sn=+((document.getElementById('s_sn')||{}).value)||0,
      har=harOku();
  if(dk<=0&&sn<=0&&!har.length){toast('Süre ya da hareket gerek');return}
  var sa=document.getElementById('s_saat').value,d=new Date();
  if(sa){var a=sa.split(':');d.setHours(+a[0],+a[1],0,0);
    if(d.getTime()>Date.now()+3600000)d=new Date(d.getTime()-MS)}
  S.spor.push({t:d.getTime(),tur:tur,dk:dk,sn:sn,his:SEC_HIS,hareketler:har,
    not:(document.getElementById('s_not').value||'').trim()});
  save();kapatSheet();render();
  toast(SEC_HIS>=4?'Kaydedildi, iyi gitmiş':'Kaydedildi');
}
function sporSil(t){S.spor=S.spor.filter(function(x){return x.t!==t});save();render();toast('Silindi')}

/* --- regl --- */
function viewRegl(){
  var ac=acikRegl(),son=sonRegl(),nx=sonrakiRegl(),bgn=ymd(new Date());
  var html='';
  var f=faz(bgn),cg=dongüGunu(bgn);
  html+='<div class="card"><div class="row"><div>'+
    '<div style="font-size:26px;font-weight:650;letter-spacing:-.02em">'+(f||'Henüz veri yok')+'</div>'+
    (cg!==null?'<div class="muted">döngünün '+cg+'. günü</div>':'<div class="muted">ilk regl gününü işaretle</div>')+
    '</div><div style="text-align:right">'+
    (nx?('<div class="muted">tahmini sonraki</div><div style="font-size:17px;font-weight:600">'+
      (dfark(bgn,nx)>0?(dfark(bgn,nx)+' gün sonra'):(dfark(bgn,nx)===0?'bugün':Math.abs(dfark(bgn,nx))+' gün gecikme'))+'</div>'):'')+
    '</div></div></div>';

  html+=ac?'<button class="period-btn" onclick="reglBitti()">Regl bitti olarak işaretle</button>'
         :'<button class="period-btn" onclick="reglBasladi()">Regl başladı (bugün)</button>';
  html+='<div class="tiny" style="margin:8px 2px 14px">Geçmiş bir günü işaretlemek için takvimde o güne dokun.</div>';

  html+='<div class="grid2" style="margin-bottom:12px">'+
    '<div class="stat"><div class="k">Ort. döngü</div><div class="v">'+ortDongu()+' gün</div></div>'+
    '<div class="stat"><div class="k">Ort. süre</div><div class="v">'+ortSure()+' gün</div></div></div>';

  // takvim
  var y=calRef.getFullYear(),m=calRef.getMonth();
  var ilk=new Date(y,m,1),bas=(ilk.getDay()+6)%7,son_=new Date(y,m+1,0).getDate();
  var cm=gunMap();
  html+='<div class="card"><div class="row" style="margin-bottom:12px">'+
    '<button class="btn sm ghost" onclick="ay(-1)">‹</button>'+
    '<b>'+AY[m]+' '+y+'</b>'+
    '<button class="btn sm ghost" onclick="ay(1)">›</button></div>';
  html+='<div class="cal">'+GUN.map(function(g){return '<div class="hd">'+g+'</div>'}).join('');
  for(var i=0;i<bas;i++)html+='<div class="cd out"></div>';
  for(var d=1;d<=son_;d++){
    var k=ymd(new Date(y,m,d)),cls='cd';
    if(reglGunMu(k))cls+=' per';else if(tahminGunMu(k))cls+=' pred';
    if(dogurganMi(k))cls+=' fert';
    if(k===bgn)cls+=' today';
    html+='<button class="'+cls+'" onclick="gunTik(\''+k+'\')">'+d+(cm[k]?'<s>'+cm[k]+'</s>':'')+'</button>';
  }
  html+='</div><div class="legend">'+
    '<span><i class="dot" style="background:var(--period)"></i>regl</span>'+
    '<span><i class="dot" style="border:1px dashed var(--period)"></i>tahmin</span>'+
    '<span><i class="dot" style="box-shadow:inset 0 0 0 1px #5bc08c"></i>doğurgan (tahmini)</span>'+
    '<span><i class="dot" style="background:var(--smoke)"></i>sigara sayısı</span></div></div>';

  html+=onerHtml('Öneriler',reglOneriler());

  var nt=reglNotlar();
  if(nt.length)html+='<div class="card"><h2>Verine göre dikkat çekenler</h2>'+
    nt.map(function(x){return '<div class="note"><b>'+x[0]+'</b>'+x[1]+'</div>'}).join('')+
    '<div class="tiny">Yalnızca girdiğin tarihlerden hesaplanır, tanı değildir. Tek bir döngüdeki sapma çoğu zaman önemsizdir.</div></div>';

  var t=S.tags[bgn]||[];
  html+='<div class="card"><h2>Bugün nasılsın</h2><div class="chips">'+
    TAGS.map(function(x){return '<button class="chip'+(t.indexOf(x)>=0?' on':'')+'" onclick="tag(\''+x+'\')">'+x+'</button>'}).join('')+
    '</div></div>';
  html+=bilgiHtml();
  html+='<div class="tiny" style="margin:0 2px">Doğurgan dönem ve tahminler geçmiş döngülerden hesaplanır; korunma yöntemi olarak kullanılamaz.</div>';
  return html;
}

/* --- özet --- */
var DONEM='gun';
function donemAralik(tip){
  var n=new Date();
  if(tip==='gun'){
    var b=bugun(),g=kapali(),onc=g.length?g[g.length-1]:null;
    return {bas:b.bas,bit:Date.now()+60000,onBas:onc?onc.bas:null,onBit:onc?onc.bit:null,ad:'Bugün',onAd:'düne'};
  }
  if(tip==='hafta'){var b=haftaBasi(Date.now());
    return {bas:b,bit:b+7*MS,onBas:b-7*MS,onBit:b,ad:'Bu hafta',onAd:'geçen haftaya'}}
  if(tip==='ay'){
    var b=new Date(n.getFullYear(),n.getMonth(),1).getTime(),
        bit=new Date(n.getFullYear(),n.getMonth()+1,1).getTime(),
        ob=new Date(n.getFullYear(),n.getMonth()-1,1).getTime();
    return {bas:b,bit:bit,onBas:ob,onBit:b,ad:AY[n.getMonth()],onAd:'geçen aya'}}
  return {bas:0,bit:Date.now()+MS,onBas:null,onBit:null,ad:'Tüm zamanlar',onAd:null};
}
function donemOzet(bas,bit){
  var o={},i,k;
  var cig=S.cigs.filter(function(t){return t>=bas&&t<bit});
  var gunSayi=Math.max(1,Math.min(Math.ceil((Math.min(bit,Date.now())-bas)/MS),9999));
  if(bas===0)gunSayi=Math.max(1,Object.keys(gunMap()).length);
  o.cig=cig.length; o.cigGun=cig.length/gunSayi; o.maliyet=cig.length*adetFiyat();
  var mu=(S.muzik&&S.muzik.seanslar?S.muzik.seanslar:[]).filter(function(x){return x.t>=bas&&x.t<bit});
  o.muzDk=mu.reduce(function(a,b){return a+(b.dk||0)},0); o.muzN=mu.length;
  o.muzHis=mu.length?ortHis(mu):null;
  var msay={},mi,mj;
  for(mi=0;mi<mu.length;mi++){var mpl=mu[mi].parcalar||[];
    for(mj=0;mj<mpl.length;mj++){var pp=parca&&parca(mpl[mj].pid);
      if(pp)msay[pp.ad]=(msay[pp.ad]||0)+1}}
  o.muzParca=null;var men=0;for(var mk in msay){if(msay[mk]>men){men=msay[mk];o.muzParca=mk}}
  var sp=S.spor.filter(function(x){return x.t>=bas&&x.t<bit});
  o.sporDk=Math.round(sp.reduce(function(a,b){return a+sporSure(b)},0)); o.sporN=sp.length;
  o.sporTekrar=sp.reduce(function(a,b){return a+((b.hareketler||[]).reduce(function(c,h){
    return c+((h.tekrar||0)*(h.set||1))},0))},0);
  o.sporHis=sp.length?ortHis(sp):null;
  var say={};for(i=0;i<sp.length;i++)say[sp[i].tur]=(say[sp[i].tur]||0)+sporSure(sp[i]);
  o.sporTur=null;var en=0;for(k in say){if(say[k]>en){en=say[k];o.sporTur=k}}
  o.planTop=0;o.planBitti=0;o.enErtelenen=null;
  var enD=0;
  var kBas=ymd(new Date(bas||Date.now())),kBit=ymd(new Date(Math.min(bit,Date.now())));
  for(k in S.plan){
    if(bas!==0&&(k<kBas||k>kBit))continue;
    var it=S.plan[k].items||[];
    o.planTop+=it.length;
    for(i=0;i<it.length;i++){
      if(it[i].ok)o.planBitti++;
      if((it[i].devir||0)>enD){enD=it[i].devir;o.enErtelenen=it[i].t}
    }
  }
  o.planDevir=enD;
  o.reglGun=0;
  if(S.set.period&&bas>0){
    for(var d=new Date(bas);d.getTime()<Math.min(bit,Date.now()+MS);d.setDate(d.getDate()+1))
      if(reglGunMu(ymd(d)))o.reglGun++;
  }
  o.gunSayi=gunSayi;
  return o;
}
function fark(a,b,ters){
  if(b===null||b===undefined||(!a&&!b))return '';
  var d=a-b,yuzde=b?Math.round(d/b*100):null;
  if(Math.abs(d)<0.01)return '<span class="tiny">değişmedi</span>';
  var iyi=ters?d<0:d>0;
  return '<span class="tiny" style="color:'+(iyi?'var(--ok)':'#e8637f')+'">'+(d>0?'▲':'▼')+' '+
    (yuzde!==null?Math.abs(yuzde)+'%':Math.abs(d).toFixed(1))+'</span>';
}
function viewOzet(){
  var m=gunMap(),keys=Object.keys(m);
  var toplam=S.cigs.length, o7=ortGunluk(7), o30=ortGunluk(30);
  var gunlukMaliyet=(o7||0)*adetFiyat();
  var D=donemAralik(DONEM),bu=donemOzet(D.bas,D.bit),
      on=D.onBas!==null?donemOzet(D.onBas,D.onBit):null;
  var html='<div class="tb" style="margin-bottom:12px">'+
    [['gun','Bugün'],['hafta','Hafta'],['ay','Ay'],['tum','Tümü']].map(function(x){
      return '<button onclick="DONEM=\''+x[0]+'\';render()" style="flex:1'+
        (DONEM===x[0]?';background:var(--card);border-color:var(--dim2);color:var(--txt)':'')+'">'+x[1]+'</button>'
    }).join('')+'</div>';

  html+='<div class="card"><h2>'+D.ad+'</h2><div class="grid2">'+
    '<div class="stat"><div class="k">Sigara / gün</div><div class="v">'+bu.cigGun.toFixed(1)+' '+
      (on?fark(bu.cigGun,on.cigGun,true):'')+'</div></div>'+
    '<div class="stat"><div class="k">Spor</div><div class="v">'+bu.sporDk+' dk '+
      (on?fark(bu.sporDk,on.sporDk):'')+'</div></div>'+
    '<div class="stat"><div class="k">Plan</div><div class="v">'+
      (bu.planTop?Math.round(bu.planBitti/bu.planTop*100)+'%':'—')+
      '<span class="tiny"> '+bu.planBitti+'/'+bu.planTop+'</span></div></div>'+
    (S.set.modMuzik
      ?'<div class="stat"><div class="k">Müzik</div><div class="v">'+bu.muzDk+' dk '+(on?fark(bu.muzDk,on.muzDk):'')+'</div></div>'
      :'<div class="stat"><div class="k">Sigara tutarı</div><div class="v">'+Math.round(bu.maliyet)+' '+S.set.cur+'</div></div>')+
    '</div>';
  var sat=[];
  sat.push('Toplam '+bu.cig+' sigara, günde ortalama '+bu.cigGun.toFixed(1)+'.');
  if(bu.sporN)sat.push(bu.sporN+' spor seansı, '+bu.sporDk+' dakika'+
    (bu.sporTekrar?', toplam '+bu.sporTekrar+' tekrar':'')+
    (bu.sporTur?', en çok '+bu.sporTur.toLowerCase():'')+
    (bu.sporHis?'; ortalama keyif '+bu.sporHis.toFixed(1)+'/5':'')+'.');
  else sat.push('Bu dönemde spor kaydı yok.');
  if(S.set.modMuzik){
    if(bu.muzN)sat.push(bu.muzN+' müzik seansı, '+bu.muzDk+' dakika'+
      (bu.muzParca?', en çok '+bu.muzParca:'')+
      (bu.muzHis?'; ortalama keyif '+bu.muzHis.toFixed(1)+'/5':'')+'.');
    else sat.push('Bu dönemde müzik kaydı yok.');
  }
  if(S.set.modMuzik)sat.push('Sigara tutarı '+Math.round(bu.maliyet)+' '+S.set.cur+'.');
  if(bu.planTop)sat.push(bu.planTop+' maddenin '+bu.planBitti+' tanesi bitti'+
    (bu.enErtelenen?'; en çok ertelenen madde "'+esc(bu.enErtelenen)+'" ('+bu.planDevir+' kez)':'')+'.');
  if(S.set.period&&bu.reglGun)sat.push(bu.reglGun+' gün regl kaydı var.');
  if(on&&bu.sporDk&&on.sporDk&&bu.cigGun&&on.cigGun){
    var ds=bu.sporDk-on.sporDk,dc=bu.cigGun-on.cigGun;
    if(ds>0&&dc<0)sat.push('Spor '+D.onAd+' göre artmış, sigara düşmüş.');
    else if(ds<0&&dc>0)sat.push('Spor '+D.onAd+' göre azalmış, sigara artmış.');
  }
  html+='<div class="ins" style="margin-top:12px">'+sat.join(' ')+'</div></div>';

  html+='<div class="grid2">'+
    '<div class="stat"><div class="k">7 gün ort.</div><div class="v">'+(o7!==null?o7.toFixed(1):'—')+'</div></div>'+
    '<div class="stat"><div class="k">30 gün ort.</div><div class="v">'+(o30!==null?o30.toFixed(1):'—')+'</div></div>'+
    '<div class="stat"><div class="k">Aylık maliyet</div><div class="v">'+Math.round(gunlukMaliyet*30)+' '+S.set.cur+'</div></div>'+
    '<div class="stat"><div class="k">Yıllık</div><div class="v">'+Math.round(gunlukMaliyet*365)+' '+S.set.cur+'</div></div>'+
    '</div>';
  if(o7!==null&&o30!==null){
    var f2=o7-o30;
    html+='<div class="ins">Son 7 gün, 30 günlük ortalamana göre <b>'+(f2>0?'+':'')+f2.toFixed(1)+'</b> adet/gün. '+
      (f2<-0.3?'Düşüşte.':f2>0.3?'Artışta.':'Sabit gidiyor.')+'</div>';
  }
  if(S.set.period){
    var fo=fazOrt(),sira=['Regl','Foliküler','Yumurtlama','Luteal','PMS'],var_=[];
    for(var i=0;i<sira.length;i++){if(fo[sira[i]]&&fo[sira[i]].c>=2)var_.push([sira[i],fo[sira[i]].t/fo[sira[i]].c,fo[sira[i]].c])}
    if(var_.length>=2){
      var mx=Math.max.apply(null,var_.map(function(x){return x[1]}));
      html+='<div class="card" style="margin-top:12px"><h2>Döngü fazına göre sigara</h2>'+
        var_.map(function(x){return '<div style="margin-bottom:9px"><div class="row" style="font-size:14px"><span>'+x[0]+' <span class="tiny">('+x[2]+" gün)</span></span><b>"+x[1].toFixed(1)+'</b></div>'+
          '<div style="height:6px;background:var(--card2);border-radius:99px;margin-top:4px"><div style="height:100%;width:'+(x[1]/mx*100)+'%;background:var(--period);border-radius:99px"></div></div></div>'}).join('')+
        '<div class="tiny">Hangi dönemde daha çok içtiğini görmek için. Veri biriktikçe netleşir.</div></div>';
    }
  }
  var g=kapali().slice(-10).reverse();
  if(g.length)html+='<div class="card"><h2>Kapanan günler</h2>'+g.map(function(x){
    var d=fromYmd(x.key);
    return '<div class="hist"><span>'+d.getDate()+' '+AY[d.getMonth()]+' <span class="tiny">'+hm(x.bas)+' → '+hm(x.bit)+'</span></span>'+
      '<b style="color:'+(x.n>S.set.goal?'#e8637f':'var(--ok)')+'">'+x.n+'</b></div>'}).join('')+'</div>';
  html+='<div class="card"><h2>Toplam</h2><div class="muted">Kayıtlı '+toplam+' sigara · '+keys.length+' gün · '+S.periods.length+' regl kaydı</div></div>';
  return html;
}

/* --- ayarlar --- */
function viewAyar(){
  return '<div class="card">'+
   '<label class="f"><span>Günlük sigara hedefi</span><input type="number" id="a_goal" value="'+S.set.goal+'" oninput="ayar()"></label>'+
   '<label class="f"><span>Paket fiyatı ('+S.set.cur+')</span><input type="number" id="a_price" value="'+S.set.packPrice+'" oninput="ayar()"></label>'+
   '<label class="f"><span>Pakette adet</span><input type="number" id="a_pack" value="'+S.set.perPack+'" oninput="ayar()"></label>'+
   '<div class="sep"></div>'+
   '<label class="f"><span>Gün sonu hatırlatma saati</span><input type="time" id="a_gs" value="'+(S.set.gunSonu||'21:30')+'" onchange="ayar()"></label>'+
   '<div class="sep"></div>'+
   '<label class="f"><span>Sigara girişinde mesaj</span><select id="a_mot" onchange="ayar()">'+
     '<option value="data"'+(S.set.motive==='data'?' selected':'')+'>Sadece veri (yorum yok)</option>'+
     '<option value="soft"'+(S.set.motive==='soft'?' selected':'')+'>Veri + ara sıra öneri</option>'+
     '<option value="off"'+(S.set.motive==='off'?' selected':'')+'>Kapalı</option></select></label>'+
   '<label class="f"><span>Amacım</span><select id="a_int" onchange="ayar()">'+
     '<option value="takip"'+(S.set.intent==='takip'?' selected':'')+'>Sadece takip etmek</option>'+
     '<option value="azalt"'+(S.set.intent==='azalt'?' selected':'')+'>Azaltmak / kontrolde tutmak</option>'+
     '<option value="birak"'+(S.set.intent==='birak'?' selected':'')+'>Bırakmayı düşünüyorum</option></select></label>'+
   '<div class="tiny" style="margin:-6px 0 12px">Mesajlar amacına göre değişir. \u201cSadece takip\u201d seçiliyken uygulama seni azaltmaya ya da bırakmaya yönlendirmez, sadece sayıları gösterir.</div>'+
   '<div class="sep"></div>'+
   '<label class="f"><span>Varsayılan döngü (gün) — kayıt yoksa kullanılır</span><input type="number" id="a_cyc" value="'+S.set.cycle+'" oninput="ayar()"></label>'+
   '<label class="f"><span>Varsayılan regl süresi (gün)</span><input type="number" id="a_plen" value="'+S.set.plen+'" oninput="ayar()"></label>'+
   '<label class="f"><span>Görünecek sekmeler</span></label>'+
   '<div class="grid2" style="margin-bottom:12px">'+
     '<label class="f" style="margin:0"><span>Müzik</span><select id="a_mz" onchange="ayar()">'+
       '<option value="1"'+(S.set.modMuzik?' selected':'')+'>Açık</option><option value="0"'+(!S.set.modMuzik?' selected':'')+'>Kapalı</option></select></label>'+
     '<label class="f" style="margin:0"><span>Sigara</span><select id="a_sg" onchange="ayar()">'+
       '<option value="1"'+(S.set.modSigara?' selected':'')+'>Açık</option><option value="0"'+(!S.set.modSigara?' selected':'')+'>Kapalı</option></select></label>'+
     '<label class="f" style="margin:0"><span>Spor</span><select id="a_sp" onchange="ayar()">'+
       '<option value="1"'+(S.set.modSpor?' selected':'')+'>Açık</option><option value="0"'+(!S.set.modSpor?' selected':'')+'>Kapalı</option></select></label>'+
     '<label class="f" style="margin:0"><span>Haftalık müzik hedefi (dk)</span><input type="number" id="a_mh" value="'+(S.muzik?S.muzik.haftaHedef:210)+'" oninput="ayar()"></label>'+
   '</div>'+
   '<label class="f"><span>Regl takibi</span><select id="a_per" onchange="ayar()">'+
     '<option value="1"'+(S.set.period?' selected':'')+'>Açık</option>'+
     '<option value="0"'+(!S.set.period?' selected':'')+'>Kapalı</option></select></label>'+
   '</div>'+
   '<div class="card"><h2>Veri</h2>'+
   '<button class="btn" onclick="disaAktar()" style="margin-bottom:8px">⬇︎ Yedek al (JSON)</button>'+
   '<button class="btn" onclick="iceAktar()" style="margin-bottom:8px">⬆︎ Yedekten yükle</button>'+
   '<button class="btn ghost" onclick="sifirla()" style="color:#e8637f">Tüm verileri sil</button>'+
   '<div class="tiny" style="margin-top:10px">Veriler yalnızca bu tarayıcıda saklanır, hiçbir yere gönderilmez. Telefon değiştirirken yedek al. Yedek metinleri, maddeleri ve sayıları kapsar; fotoğraf ve ses kayıtları cihazda ayrı bir alanda durur, yedeğe girmez.</div></div>'+
   izinKart();
}
function iosMu(){
  try{return /iPad|iPhone|iPod/.test(navigator.userAgent)||
    (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}catch(e){return false}
}
function anaEkrandaMi(){
  try{return window.navigator.standalone===true||
    (window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)}catch(e){return false}
}
function izinKart(){
  var uyari='';
  if(iosMu()&&!anaEkrandaMi())uyari='<div class="note" style="margin-bottom:10px"><b>iPhone\u2019da önce ana ekrana ekle</b>'+
    'Safari sekmesinde bildirim izni istenemiyor ve kayıtlar yedi gün kullanılmazsa silinebiliyor. '+
    'Safari\u2019de paylaş düğmesi → Ana Ekrana Ekle dedikten sonra uygulamayı o simgeden aç; bildirim orada sorulur, veriler de kalıcı olur.</div>';
  return '<div class="card"><h2>İzinler</h2>'+uyari+
   '<div class="it"><div class="tx">Bildirim<div class="mt" id="iz_b">kontrol ediliyor…</div></div>'+
     '<div class="ops"><button class="btn sm ghost" onclick="izinIste(\'bildirim\')">Aç</button></div></div>'+
   '<div class="it"><div class="tx">Mikrofon<div class="mt" id="iz_m">kontrol ediliyor…</div></div>'+
     '<div class="ops"><button class="btn sm ghost" onclick="izinIste(\'mik\')">Aç</button></div></div>'+
   '<div class="it"><div class="tx">Verilerin korunması<div class="mt" id="iz_k">kontrol ediliyor…</div></div>'+
     '<div class="ops"><button class="btn sm ghost" onclick="izinIste(\'kalici\')">Koru</button></div></div>'+
   '<div class="tiny" style="margin-top:10px">Bildirim yalnızca uygulama içi hatırlatıcılar için, mikrofon yalnızca sesli not için kullanılır. '+
   'Fotoğraf için ayrı izin gerekmez; telefonun kendi kamera uygulaması açılır. '+
   'Verilerin korunması, yer sıkıştığında tarayıcının bu uygulamanın kayıtlarını silmemesini ister. '+
   'Daha önce reddettiysen buradan açılmaz: Chrome\u2019da adres çubuğundaki kilit simgesi → İzinler yolundan düzeltmen gerekir.</div></div>';
}
function izinYaz(id,metin){var el=document.getElementById(id);if(el)el.textContent=metin}
function izinDurumlari(){
  var ad={granted:'verildi',denied:'reddedildi',prompt:'henüz sorulmadı',default:'henüz sorulmadı'};
  var yok=iosMu()?'iPhone\u2019da yalnızca ana ekrana eklenmiş uygulamada çalışır':'bu tarayıcıda yok';
  try{izinYaz('iz_b',('Notification' in window)?(ad[Notification.permission]||Notification.permission):yok)}
  catch(e){izinYaz('iz_b',yok)}
  try{navigator.permissions.query({name:'microphone'}).then(function(p){izinYaz('iz_m',ad[p.state]||p.state)})
    .catch(function(){izinYaz('iz_m','sesli not denendiğinde sorulur')})}
  catch(e){izinYaz('iz_m','sesli not denendiğinde sorulur')}
  try{navigator.storage.persisted().then(function(v){
    navigator.storage.estimate().then(function(es){
      var kb=es&&es.usage?(es.usage>1048576?(es.usage/1048576).toFixed(1)+' MB':Math.round(es.usage/1024)+' KB'):'0 KB';
      izinYaz('iz_k',(v?'korunuyor':'korunmuyor')+' · kullanılan '+kb);
    }).catch(function(){izinYaz('iz_k',v?'korunuyor':'korunmuyor')});
  }).catch(function(){izinYaz('iz_k',iosMu()?'iPhone\u2019da ana ekrana eklenerek korunur':'bu tarayıcıda yok')})}
  catch(e){izinYaz('iz_k',iosMu()?'iPhone\u2019da ana ekrana eklenerek korunur':'bu tarayıcıda yok')}
}
function izinIste(ne){
  if(ne==='bildirim'){
    if(!('Notification' in window)){
      toast(iosMu()?'Önce ana ekrana ekle, sonra o simgeden aç':'Bu tarayıcı bildirim vermiyor');return}
    try{Notification.requestPermission().then(function(){izinDurumlari();toast('Bildirim izni güncellendi')})}
    catch(e){toast('Bildirim izni alınamadı')}
  }
  if(ne==='mik'){
    if(!navigator.mediaDevices){toast('Mikrofona erişilemiyor');return}
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
      st.getTracks().forEach(function(t){t.stop()});izinDurumlari();toast('Mikrofon izni verildi');
    }).catch(function(){izinDurumlari();toast('Mikrofon izni verilmedi')});
  }
  if(ne==='kalici'){
    try{navigator.storage.persist().then(function(v){izinDurumlari();
      toast(v?'Veriler korumaya alındı':(iosMu()?'iPhone bunu vermiyor; ana ekrana eklemek aynı işi görür':'Tarayıcı korumayı vermedi'))})}
    catch(e){toast('Bu tarayıcıda yok')}
  }
}

/* ---------- eylemler ---------- */
function ekle(){S.cigs.push(Date.now());save();if(navigator.vibrate)navigator.vibrate(12);
  SONMESAJ=mesajUret();render()}
function geri(){if(!S.cigs.length)return;var mx=Math.max.apply(null,S.cigs);S.cigs.splice(S.cigs.indexOf(mx),1);save();render();toast('Geri alındı')}
var SHEET_KAPAT=null;
function sheet(h,onKapat){
  kapatSheet();
  SHEET_KAPAT=onKapat||null;
  var d=document.createElement('div');d.className='sheet';
  d.onclick=function(e){if(e.target===d)kapatSheet()};
  d.innerHTML='<div class="inner"><button class="sheet-x" onclick="kapatSheet()" aria-label="Kapat">✕</button>'+h+'</div>';
  document.body.appendChild(d);return d;
}
function kapatSheet(){
  var f=SHEET_KAPAT;SHEET_KAPAT=null;
  if(f){try{f()}catch(e){}}
  var s=document.querySelector('.sheet');if(s)s.remove();
}
function sesKanali(tip){try{if(navigator.audioSession)navigator.audioSession.type=tip||'playback'}catch(e){}}
function sesAc(){try{sesKanali('playback');var c=actx();if(c&&c.state==='suspended')c.resume()}catch(e){}}
/* mikrofon gereken her yerde önce izni sor, verilmişse sorma */
function mikKontrol(){
  return new Promise(function(res){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
      toast('Bu tarayıcıda mikrofon kullanılamıyor');res(false);return;
    }
    var sor=function(){
      sesKanali('play-and-record');
      navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
        st.getTracks().forEach(function(t){t.stop()});res(true);
      }).catch(function(){
        toast('Mikrofon izni yok. Adres çubuğundaki kilit simgesinden açabilirsin.');res(false);
      });
    };
    try{
      navigator.permissions.query({name:'microphone'}).then(function(p){
        if(p.state==='granted'){res(true);return}
        if(p.state==='denied'){toast('Mikrofon engellenmiş. Adres çubuğundaki kilit simgesinden açman gerekiyor.');res(false);return}
        sor();
      }).catch(sor);
    }catch(e){sor()}
  });
}
function sheetSaat(){
  sheet('<h3>Geçmiş saat için sigara ekle</h3><label class="f"><span>Saat</span><input type="time" id="s_t" value="'+hm(Date.now())+'"></label>'+
    '<button class="btn" onclick="saatEkle()">Ekle</button>');
}
function saatEkle(){var v=document.getElementById('s_t').value;if(!v)return;
  var a=v.split(':'),d=new Date();d.setHours(+a[0],+a[1],0,0);
  if(d.getTime()>Date.now()+60000)d=new Date(d.getTime()-MS);
  S.cigs.push(d.getTime());save();kapatSheet();render();toast('Eklendi')}
function sheetUyku(){
  sheet('<h3>Uyku saati</h3><div class="muted" style="margin:-8px 0 12px">Bu saatten sonrası yeni güne yazılır.</div>'+
    '<label class="f"><span>Saat</span><input type="time" id="s_u" value="'+hm(Date.now())+'"></label>'+
    '<button class="btn" onclick="uykuKaydet()">Günü kapat</button>');
}
function uykuKaydet(){var v=document.getElementById('s_u').value;if(!v)return;
  var a=v.split(':'),d=new Date();d.setHours(+a[0],+a[1],0,0);
  if(d.getTime()>Date.now()+3600000)d=new Date(d.getTime()-MS);
  var b=bugun();if(d.getTime()<=b.bas){toast('Saat gün başlangıcından önce olamaz');return}
  S.sleeps.push(d.getTime());save();kapatSheet();render();toast('İyi geceler · gün kapandı')}
function sheetGun(){
  var b=bugun(),l=S.cigs.filter(function(t){return t>=b.bas}).sort(function(a,c){return c-a});
  sheet('<h3>Bugün ('+l.length+')</h3>'+(l.length?l.map(function(t){
    return '<div class="hist"><span>'+hm(t)+'</span><button class="tiny" style="color:#e8637f" onclick="sil('+t+')">sil</button></div>'}).join(''):'<div class="muted">kayıt yok</div>'));
}
function sil(t){var i=S.cigs.indexOf(t);if(i>=0)S.cigs.splice(i,1);save();kapatSheet();render()}

function reglBasladi(){var k=ymd(new Date());if(reglGunMu(k)){toast('Zaten işaretli');return}
  S.periods.push({start:k,end:null});save();render();toast('Regl başlangıcı kaydedildi')}
function reglBitti(){var a=acikRegl();if(!a)return;a.end=ymd(new Date());save();render();toast('Kaydedildi')}
function gunTik(k){
  var p=reglSirali(),mevcut=null;
  for(var i=0;i<p.length;i++){var a=dfark(p[i].start,k);
    if(a===0)mevcut=p[i];}
  var h='<h3>'+fromYmd(k).getDate()+' '+AY[fromYmd(k).getMonth()]+'</h3>';
  if(mevcut)h+='<button class="btn" style="margin-bottom:8px" onclick="reglSil(\''+k+'\')">Regl başlangıcını kaldır</button>';
  else h+='<button class="btn" style="margin-bottom:8px" onclick="reglBas(\''+k+'\')">Regl başlangıcı olarak işaretle</button>';
  h+='<button class="btn ghost" onclick="reglBit(\''+k+'\')">Regl bitişi olarak işaretle</button>';
  sheet(h);
}
function reglBas(k){S.periods.push({start:k,end:null});save();kapatSheet();render();toast('İşaretlendi')}
function reglBit(k){var p=reglSirali(),hedef=null;
  for(var i=0;i<p.length;i++){if(dfark(p[i].start,k)>=0)hedef=p[i]}
  if(!hedef){toast('Önce başlangıç işaretle');return}
  hedef.end=k;save();kapatSheet();render();toast('İşaretlendi')}
function reglSil(k){S.periods=S.periods.filter(function(x){return x.start!==k});save();kapatSheet();render();toast('Kaldırıldı')}
function tag(x){var k=ymd(new Date());var l=S.tags[k]||[];var i=l.indexOf(x);
  if(i>=0)l.splice(i,1);else l.push(x);S.tags[k]=l;save();render()}
function ay(n){calRef=new Date(calRef.getFullYear(),calRef.getMonth()+n,1);render()}

function ayar(){
  S.set.goal=+document.getElementById('a_goal').value||1;
  S.set.packPrice=+document.getElementById('a_price').value||0;
  S.set.perPack=+document.getElementById('a_pack').value||20;
  S.set.cycle=+document.getElementById('a_cyc').value||28;
  S.set.plen=+document.getElementById('a_plen').value||5;
  S.set.period=document.getElementById('a_per').value==='1';
  S.set.motive=document.getElementById('a_mot').value;
  S.set.intent=document.getElementById('a_int').value;
  S.set.gunSonu=document.getElementById('a_gs').value||'21:30';
  S.set.modMuzik=document.getElementById('a_mz').value==='1';
  S.set.modSigara=document.getElementById('a_sg').value==='1';
  S.set.modSpor=document.getElementById('a_sp').value==='1';
  if(S.muzik)S.muzik.haftaHedef=+document.getElementById('a_mh').value||210;
  save();tabs();
}
async function disaAktar(){
  var json=JSON.stringify(S), fn='takip-yedek-'+ymd(new Date())+'.json';
  try{if(window.claude&&claude.use){var dl=await claude.use('downloads');
    if(dl){await dl.save({filename:fn,data:json});toast('Yedek kaydedildi');return}}}catch(e){}
  try{var b=new Blob([json],{type:'application/json'});var a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download=fn;a.click();toast('Yedek indirildi');return}catch(e){}
  try{prompt('Yedeği kopyala ve sakla:',json)}catch(e){}
}
function iceAktar(){
  var i=document.createElement('input');i.type='file';i.accept='.json';
  i.onchange=function(){var f=i.files[0];if(!f)return;var r=new FileReader();
    r.onload=function(){try{var d=JSON.parse(r.result);S=Object.assign(S,d);save();render();toast('Yüklendi')}catch(e){toast('Dosya okunamadı')}};
    r.readAsText(f)};
  i.click();
}
function sifirla(){if(!confirm('Tüm kayıtlar silinecek. Emin misin?'))return;
  S={cigs:[],sleeps:[],periods:[],tags:{},set:S.set};save();render();toast('Silindi')}
