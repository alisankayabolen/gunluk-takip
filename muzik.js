/* ---------- müzik: veri ---------- */
if(!S.muzik)S.muzik={ens:['Keman'],parcalar:[],seanslar:[],haftaHedef:210};
(function(){var m=S.muzik;
  if(!m.ens||!m.ens.length)m.ens=['Keman'];
  if(!m.parcalar)m.parcalar=[];
  if(!m.seanslar)m.seanslar=[];
  if(!m.haftaHedef)m.haftaHedef=210;
})();
var ORKESTRA=[
 ['Yaylılar',['Keman','Viyola','Viyolonsel','Kontrbas','Arp']],
 ['Tahta üflemeliler',['Flüt','Pikolo','Obua','İngiliz kornosu','Klarnet','Bas klarnet','Fagot','Kontrfagot']],
 ['Bakır üflemeliler',['Korno','Trompet','Trombon','Bas trombon','Tuba']],
 ['Vurmalılar',['Timpani','Trampet','Zil','Marimba','Ksilofon','Perküsyon']],
 ['Klavye ve diğer',['Piyano','Çelesta','Org','Klavsen','Gitar','Şan']]
];
var DURUM=[['yeni','Yeni'],['calisiyorum','Çalışıyorum'],['akici','Akıcı'],['hazir','Konser hazır']];
var ALAN=[['isinma','Isınma'],['teknik','Teknik'],['repertuar','Repertuar']];

function mz(){return S.muzik}
function parca(id){return mz().parcalar.filter(function(x){return x.id===id})[0]}
function seansSirali(){return mz().seanslar.slice().sort(function(a,b){return b.t-a.t})}
function mzHaftaDk(ts){var hb=haftaBasi(ts||Date.now()),bit=hb+7*MS;
  return mz().seanslar.filter(function(x){return x.t>=hb&&x.t<bit}).reduce(function(a,b){return a+(b.dk||0)},0)}
function mzSeri(){
  var gun={},i;
  for(i=0;i<mz().seanslar.length;i++)gun[ymd(mz().seanslar[i].t)]=1;
  var s=0,d=new Date();
  if(!gun[ymd(d)])d=new Date(d.getTime()-MS);
  while(gun[ymd(d)]){s++;d=new Date(d.getTime()-MS)}
  return s;
}
function parcaDk(pid){
  var t=0,i,j;
  for(i=0;i<mz().seanslar.length;i++){var s=mz().seanslar[i],pl=s.parcalar||[];
    if(!pl.length)continue;
    for(j=0;j<pl.length;j++)if(pl[j].pid===pid)t+=Math.round((s.dk||0)/pl.length);
  }
  return t;
}
function parcaSon(pid){
  var en=null,i,j;
  for(i=0;i<mz().seanslar.length;i++){var s=mz().seanslar[i],pl=s.parcalar||[];
    for(j=0;j<pl.length;j++)if(pl[j].pid===pid&&(en===null||s.t>en))en=s.t;
  }
  return en;
}
function parcaTempolar(pid){
  var out=[],i,j;
  for(i=0;i<mz().seanslar.length;i++){var s=mz().seanslar[i],pl=s.parcalar||[];
    for(j=0;j<pl.length;j++)if(pl[j].pid===pid&&pl[j].tempo)out.push({t:s.t,bpm:pl[j].tempo});
  }
  return out.sort(function(a,b){return a.t-b.t});
}

/* ---------- müzik: öneriler ---------- */
function muzikOneriler(){
  var o=[],l=seansSirali(),hafta=mzHaftaDk(),hedef=mz().haftaHedef;
  if(!l.length){o.push(['İlk seansını kaydet','Birkaç kayıttan sonra burada ihmal edilen parçalar, tempo ilerlemesi ve haftalık dağılım çıkar.']);return o}
  var ihmal=mz().parcalar.filter(function(p){
    if(p.durum==='hazir')return false;
    var s=parcaSon(p.id);return s&&(Date.now()-s)>14*MS;
  });
  if(ihmal.length)o.push([ihmal[0].ad+' uzun süredir çalışılmadı',
    Math.floor((Date.now()-parcaSon(ihmal[0].id))/MS)+' gün oldu'+(ihmal.length>1?', listede böyle '+ihmal.length+' parça var':'')+'. Kısa bir hatırlama turu yeterli olabilir.']);
  var tempoluk=mz().parcalar.filter(function(p){return parcaTempolar(p.id).length>=2});
  if(tempoluk.length){
    var p=tempoluk[0],tp=parcaTempolar(p.id),ilk=tp[0],son=tp[tp.length-1];
    if(son.bpm>ilk.bpm)o.push([p.ad+': tempo '+ilk.bpm+'\u2192'+son.bpm,
      (son.bpm-ilk.bpm)+' BPM ilerleme. Seans başına dört beş tık normal kabul edilir; takılırsan tempoyu birkaç tık geri alıp yeniden çıkmak işe yarıyor.']);
    else if(son.bpm<ilk.bpm)o.push([p.ad+': tempo geri çekilmiş',
      'Bu kötü değil; zor bölümü yavaşta oturtmak çoğu zaman kalıcı hız kazandırıyor.']);
  }
  var son14=l.filter(function(x){return Date.now()-x.t<14*MS}),alan={isinma:0,teknik:0,repertuar:0},var_=false,i;
  for(i=0;i<son14.length;i++){var a=son14[i].alan||{};
    if(a.isinma||a.teknik||a.repertuar){var_=true;
      alan.isinma+=a.isinma||0;alan.teknik+=a.teknik||0;alan.repertuar+=a.repertuar||0}}
  if(var_){
    var top=alan.isinma+alan.teknik+alan.repertuar;
    if(top>30&&alan.teknik/top<0.15)o.push(['Teknik çalışma az kalmış',
      'Son iki haftada dakikaların yalnızca %'+Math.round(alan.teknik/top*100)+' kadarı teknikte. Gam ve etüt payını biraz artırmak repertuarı da kolaylaştırıyor.']);
    if(top>30&&alan.repertuar/top<0.25)o.push(['Repertuara az vakit kalmış',
      'Son iki haftanın %'+Math.round(alan.repertuar/top*100)+' kadarı repertuarda. Çalışılan parçayı baştan sona geçmek de bir çalışma biçimi.']);
  }
  if(hafta<hedef)o.push(['Bu hafta '+hafta+' dakika','Hedefin '+hedef+'. Kalan '+(hedef-hafta)+' dakika, '+Math.ceil((hedef-hafta)/30)+' kısa seans eder.']);
  else o.push(['Bu hafta '+hafta+' dakika','Haftalık hedefini geçtin. Seri: '+mzSeri()+' gün.']);
  var zor=l[0];
  if(zor&&zor.his<=2)o.push(['Son seans zorlu geçmiş',
    'Bir sonrakine sevdiğin bir parçayla başlamak ya da süreyi kısa tutmak, çalışmayı bırakmamanın en kolay yolu.']);
  return o.slice(0,3);
}

/* ---------- müzik: ekran ---------- */
function viewMuzik(){
  var hafta=mzHaftaDk(),hedef=mz().haftaHedef,l=seansSirali(),seri=mzSeri();
  var html='<div class="card"><div class="row"><div><div class="big">'+hafta+'</div>'+
    '<div class="unit">dakika · bu hafta</div></div><div style="text-align:right">'+
    '<div class="muted">seri</div><div style="font-size:17px;font-weight:600">'+seri+' gün</div></div></div>'+
    '<div style="margin-top:14px"><div style="height:7px;background:var(--card2);border-radius:99px;overflow:hidden">'+
    '<div style="height:100%;width:'+Math.min(100,hafta/Math.max(1,hedef)*100)+'%;background:#9b7bd4"></div></div>'+
    '<div class="tiny" style="margin-top:6px">haftalık hedef '+hedef+' dakika</div></div></div>';

  html+='<div class="row" style="gap:8px;margin-bottom:12px">'+
    '<button class="btn" style="flex:2" onclick="seansSheet()">+ Seans</button>'+
    '<button class="btn ghost" style="flex:1;flex-direction:column;gap:2px;line-height:1.1" onclick="metronomSheet()">'+
      '<span style="font-size:18px">🎵</span><span style="font-size:11px">Metronom</span></button>'+
    '<button class="btn ghost" style="flex:1;flex-direction:column;gap:2px;line-height:1.1" onclick="akortSheet()">'+
      '<span style="font-size:18px">🎻</span><span style="font-size:11px">Akort</span></button></div>';

  html+=onerHtml('Öneriler',muzikOneriler());

  html+='<div class="card"><h2>Repertuar</h2>';
  if(mz().parcalar.length){
    var sira={calisiyorum:0,yeni:1,akici:2,hazir:3};
    html+=mz().parcalar.slice().sort(function(a,b){return (sira[a.durum]||0)-(sira[b.durum]||0)}).map(function(p){
      var son=parcaSon(p.id),dk=parcaDk(p.id),tp=parcaTempolar(p.id),
          d=DURUM.filter(function(x){return x[0]===p.durum})[0];
      var mt=[];
      mt.push('<span>'+(d?d[1]:'')+'</span>');
      if(dk)mt.push('<span>'+dk+' dk</span>');
      if(tp.length)mt.push('<span>♩='+tp[tp.length-1].bpm+'</span>');
      mt.push('<span>'+(son?(Math.floor((Date.now()-son)/MS)===0?'bugün':Math.floor((Date.now()-son)/MS)+' gün önce'):'hiç')+'</span>');
      if(p.hedefTarih)mt.push('<b>'+dfark(ymd(new Date()),p.hedefTarih)+' gün kaldı</b>');
      return '<div class="it"><div class="tx" onclick="parcaSheet(\''+p.id+'\')">'+esc(p.ad)+
        '<div class="mt">'+mt.join('')+'</div></div>'+
        '<div class="ops"><button onclick="parcaSheet(\''+p.id+'\')">›</button></div></div>';
    }).join('');
  }else html+='<div class="muted" style="font-size:14px">Henüz parça yok. Çalıştığın eserleri ekle, çalışma süreleri ve tempolar buraya işlensin.</div>';
  html+='<div class="yeni"><input id="m_yeni" placeholder="Yeni parça ya da etüt" onkeydown="if(event.key===\'Enter\')parcaEkle()">'+
    '<button onclick="parcaEkle()">+</button></div></div>';

  if(l.length)html+='<div class="card"><h2>Son seanslar</h2>'+l.slice(0,6).map(function(s){
    var d=new Date(s.t),h=HIS.filter(function(y){return y[0]===s.his})[0],
        pl=(s.parcalar||[]).map(function(x){var p=parca(x.pid);return p?p.ad+(x.tempo?' ♩='+x.tempo:''):''}).filter(Boolean);
    return '<div class="hist"><span>'+(h?h[1]+' ':'')+s.enstruman+' · '+s.dk+' dk'+
      '<span class="tiny"> '+d.getDate()+' '+AY[d.getMonth()]+' '+hm(s.t)+'</span>'+
      (pl.length?'<div class="tiny" style="margin-top:2px">'+esc(pl.join(' · '))+'</div>':'')+
      (s.not?'<div class="tiny" style="margin-top:2px">'+esc(s.not)+'</div>':'')+'</span>'+
      '<button class="tiny" style="color:#e8637f" onclick="seansSil('+s.t+')">sil</button></div>';
  }).join('')+'</div>';
  return html;
}

/* ---------- müzik: parça ---------- */
function parcaEkle(){
  var el=document.getElementById('m_yeni'),v=(el.value||'').trim();
  if(!v)return;
  mz().parcalar.push({id:yeniId(),ad:v,ens:mz().ens[0],durum:'calisiyorum',hedefTarih:null,hedefTempo:null,bolumler:[]});
  el.value='';save();render();
}
function parcaSheet(id){
  var p=parca(id);if(!p)return;
  var tp=parcaTempolar(id);
  var h='<h3>'+esc(p.ad)+'</h3>'+
   '<label class="f"><span>Durum</span><select id="pz_d">'+
     DURUM.map(function(x){return '<option value="'+x[0]+'"'+(p.durum===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')+
   '</select></label>'+
   '<div class="grid2"><label class="f"><span>Hedef tarih</span><input type="date" id="pz_t" value="'+(p.hedefTarih||'')+'"></label>'+
   '<label class="f"><span>Hedef tempo</span><input type="number" id="pz_bpm" value="'+(p.hedefTempo||'')+'" placeholder="BPM"></label></div>';
  if(tp.length){
    var mx=Math.max.apply(null,tp.map(function(x){return x.bpm})),mn=Math.min.apply(null,tp.map(function(x){return x.bpm}));
    h+='<div class="tiny" style="margin-bottom:5px">Tempo geçmişi ('+mn+'\u2192'+mx+')</div><div class="bars" style="height:60px;margin-bottom:12px">'+
      tp.slice(-12).map(function(x){var d=new Date(x.t);
        return '<div class="bar"><em>'+x.bpm+'</em><i style="height:'+(x.bpm/mx*100)+'%;background:#9b7bd4"></i><b>'+d.getDate()+'</b></div>'}).join('')+'</div>';
  }
  h+='<div class="tiny" style="margin-bottom:5px">Zor bölümler</div>';
  h+=(p.bolumler||[]).map(function(b){
    return '<div class="hist"><span>'+esc(b.ad)+(b.tempo?' <span class="tiny">♩='+b.tempo+'</span>':'')+
      (b.not?'<div class="tiny">'+esc(b.not)+'</div>':'')+'</span>'+
      '<button class="tiny" style="color:#e8637f" onclick="bolumSil(\''+id+'\',\''+b.id+'\')">sil</button></div>';
  }).join('');
  h+='<div class="grid2" style="margin-top:8px"><input id="pb_ad" placeholder="ölçü 32-48">'+
     '<input id="pb_bpm" type="number" placeholder="BPM"></div>'+
     '<input id="pb_not" placeholder="not: yay dağılımı" style="margin-top:8px">'+
     '<button class="btn ghost sm" style="width:100%;margin:8px 0 14px" onclick="bolumEkle(\''+id+'\')">Bölüm ekle</button>';
  h+='<button class="btn" onclick="parcaKaydet(\''+id+'\')">Kaydet</button>'+
     '<button class="btn ghost" style="margin-top:8px;color:#e8637f" onclick="parcaSil(\''+id+'\')">Parçayı sil</button>';
  sheet(h);
}
function parcaKaydet(id){
  var p=parca(id);if(!p)return;
  p.durum=document.getElementById('pz_d').value;
  p.hedefTarih=document.getElementById('pz_t').value||null;
  p.hedefTempo=+document.getElementById('pz_bpm').value||null;
  save();kapatSheet();render();toast('Kaydedildi');
}
function parcaSil(id){
  mz().parcalar=mz().parcalar.filter(function(x){return x.id!==id});
  save();kapatSheet();render();toast('Silindi');
}
function bolumEkle(id){
  var p=parca(id);if(!p)return;
  var ad=(document.getElementById('pb_ad').value||'').trim();
  if(!ad){toast('Bölüm adı gerek');return}
  if(!p.bolumler)p.bolumler=[];
  p.bolumler.push({id:yeniId(),ad:ad,tempo:+document.getElementById('pb_bpm').value||null,
    not:(document.getElementById('pb_not').value||'').trim()});
  save();parcaSheet(id);
}
function bolumSil(id,bid){
  var p=parca(id);if(!p)return;
  p.bolumler=(p.bolumler||[]).filter(function(x){return x.id!==bid});
  save();parcaSheet(id);
}

/* ---------- müzik: seans ---------- */
function ensSecenek(){
  var ilk=mz().ens[0]||'Keman',h='',kullanilan=mz().ens.slice(),i,j;
  if(kullanilan.length)h+='<optgroup label="Kullandıkların">'+kullanilan.map(function(e){
    return '<option'+(e===ilk?' selected':'')+'>'+esc(e)+'</option>'}).join('')+'</optgroup>';
  for(i=0;i<ORKESTRA.length;i++){
    h+='<optgroup label="'+ORKESTRA[i][0]+'">';
    for(j=0;j<ORKESTRA[i][1].length;j++){
      var e=ORKESTRA[i][1][j];
      if(kullanilan.indexOf(e)>=0)continue;
      h+='<option>'+esc(e)+'</option>';
    }
    h+='</optgroup>';
  }
  return h+'<option value="__yeni">Başka…</option>';
}
var SEC_PARCA={},SEC_MHIS=4,SEANS_SES=[];
function seansSheet(){
  SEC_PARCA={};SEC_MHIS=4;SEANS_SES=[];
  var h='<h3>Çalışma seansı</h3>'+
    '<div class="grid2"><label class="f"><span>Enstrüman</span><select id="ms_ens">'+
      ensSecenek()+'</select></label>'+
    '<label class="f"><span>Süre (dk)</span><input type="number" id="ms_dk" value="45"></label></div>'+
    '<label class="f"><span>Saat</span><input type="time" id="ms_saat" value="'+hm(Date.now())+'"></label>'+
    '<div class="tiny" style="margin-bottom:5px">Dakikalar nereye gitti (isteğe bağlı)</div>'+
    '<div class="grid2" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">'+
      ALAN.map(function(a){return '<label class="f" style="margin:0"><span>'+a[1]+'</span>'+
        '<input type="number" id="ma_'+a[0]+'" placeholder="dk"></label>'}).join('')+'</div>';
  if(mz().parcalar.length){
    h+='<div class="tiny" style="margin-bottom:5px">Çalışılan parçalar ve tempo</div><div id="ms_parcalar">'+
      mz().parcalar.map(function(p){
        return '<div class="it" style="padding:7px 0"><button class="ck" onclick="parcaSec(\''+p.id+'\',this)">✓</button>'+
          '<div class="tx">'+esc(p.ad)+'</div>'+
          '<input type="number" id="mt_'+p.id+'" placeholder="BPM" style="width:78px;padding:7px 8px;font-size:14px"></div>';
      }).join('')+'</div>';
  }
  h+='<label class="f" style="margin-top:12px"><span>Nasıl geçti</span></label><div class="hisler">'+
    HIS.map(function(x){return '<button class="his'+(x[0]===4?' on':'')+'" onclick="mhisSec('+x[0]+',this)">'+x[1]+'<small>'+x[2]+'</small></button>'}).join('')+
    '</div>'+
    '<label class="f" style="margin-top:14px"><span>Not</span><input id="ms_not" placeholder="üçüncü pozisyon oturdu, sol el gergin"></label>'+
    '<button class="btn ghost" style="margin-bottom:8px" onclick="seansSesKayit()">⏺ Çalışmandan kayıt al</button>'+
    '<div class="tiny" id="ms_sesdurum" style="margin-bottom:12px"></div>'+
    '<button class="btn" onclick="seansKaydet()">Kaydet</button>';
  sheet(h);
}
function parcaSec(pid,el){
  SEC_PARCA[pid]=!SEC_PARCA[pid];
  el.className=SEC_PARCA[pid]?'ck on':'ck';
}
function mhisSec(v,el){SEC_MHIS=v;
  var b=el.parentNode.getElementsByTagName('button');
  for(var i=0;i<b.length;i++)b[i].className='his';
  el.className='his on';
}
var MSREC=null;
function seansSesKayit(){
  var d=document.getElementById('ms_sesdurum');
  if(MSREC&&MSREC.state==='recording'){
    MSREC.stop();if(d)d.textContent='kayıt işleniyor…';return;
  }
  mikKontrol().then(function(tamam){
  if(!tamam){if(d)d.textContent='mikrofon izni gerekiyor';return}
  sesKanali('play-and-record');
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
    var parts=[];MSREC=new MediaRecorder(st);
    MSREC.ondataavailable=function(e){if(e.data&&e.data.size)parts.push(e.data)};
    MSREC.onstop=function(){
      st.getTracks().forEach(function(t){t.stop()});
      var id=yeniId();
      medyaYaz(id,new Blob(parts,{type:MSREC.mimeType||'audio/webm'})).then(function(){
        SEANS_SES.push(id);
        var dd=document.getElementById('ms_sesdurum');
        if(dd)dd.textContent=SEANS_SES.length+' kayıt eklendi';
      }).catch(function(){toast('Kayıt saklanamadı')});
      MSREC=null;
    };
    MSREC.start();
    if(d)d.textContent='kayıtta… bitirmek için aynı düğmeye bas';
  }).catch(function(){toast('Mikrofon açılamadı')});
  });
}
function seansKaydet(){
  var ens=document.getElementById('ms_ens').value;
  if(ens==='__yeni'){
    var y=prompt('Enstrüman adı');
    if(!y)return;
    ens=y.trim();
  }
  if(ens&&mz().ens.indexOf(ens)<0)mz().ens.unshift(ens);
  mz().ens=mz().ens.slice(0,8);
  var dk=+document.getElementById('ms_dk').value||0;
  if(dk<=0){toast('Süre gerek');return}
  var sa=document.getElementById('ms_saat').value,d=new Date();
  if(sa){var a=sa.split(':');d.setHours(+a[0],+a[1],0,0);
    if(d.getTime()>Date.now()+3600000)d=new Date(d.getTime()-MS)}
  var alan={},i;
  for(i=0;i<ALAN.length;i++){var el=document.getElementById('ma_'+ALAN[i][0]);alan[ALAN[i][0]]=el?(+el.value||0):0}
  var pl=[];
  for(var pid in SEC_PARCA){if(!SEC_PARCA[pid])continue;
    var te=document.getElementById('mt_'+pid);
    pl.push({pid:pid,tempo:te?(+te.value||null):null});
  }
  mz().seanslar.push({t:d.getTime(),enstruman:ens,dk:dk,his:SEC_MHIS,alan:alan,parcalar:pl,
    not:(document.getElementById('ms_not').value||'').trim(),ses:SEANS_SES.slice()});
  save();kapatSheet();render();
  toast(pl.length?'Seans kaydedildi':'Kaydedildi');
}
function seansSil(t){
  mz().seanslar=mz().seanslar.filter(function(x){return x.t!==t});
  save();render();toast('Silindi');
}

/* ---------- müzik: metronom ---------- */
var ACTX=null,MET=null,MBPM=80,MVUR=4,MVOL=0.9,MVARSAY=80;
function actx(){if(!ACTX){try{sesKanali('playback');ACTX=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}return ACTX}
function metronomSheet(){
  sheet('<h3>Metronom</h3>'+
   '<div style="text-align:center;margin-bottom:10px"><span id="mt_bpm" style="font-size:48px;font-weight:700;letter-spacing:-.03em">'+MBPM+'</span>'+
   '<span class="unit"> BPM</span><div class="tiny" id="mt_vurus">&nbsp;</div></div>'+
   '<input type="range" min="40" max="240" value="'+MBPM+'" id="mt_slider" oninput="metBpm(this.value)" style="width:100%;margin-bottom:12px">'+
   '<div class="row" style="gap:8px;margin-bottom:10px">'+
     '<button class="btn sm ghost" style="flex:1" onclick="metAdim(-5)">−5</button>'+
     '<button class="btn sm ghost" style="flex:1" onclick="metAdim(-1)">−1</button>'+
     '<button class="btn sm ghost" style="flex:1" onclick="metAdim(1)">+1</button>'+
     '<button class="btn sm ghost" style="flex:1" onclick="metAdim(5)">+5</button></div>'+
   '<button class="btn ghost sm" style="width:100%;margin-bottom:12px" onclick="metSifirla()">Sıfırla ('+MVARSAY+' BPM)</button>'+
   '<label class="f"><span>Ses seviyesi</span><input type="range" min="10" max="100" value="'+Math.round(MVOL*100)+'" oninput="MVOL=this.value/100" style="width:100%"></label>'+
   '<label class="f"><span>Ölçü (vuruş sayısı)</span><select id="mt_olcu" onchange="MVUR=+this.value">'+
     [2,3,4,5,6].map(function(n){return '<option value="'+n+'"'+(MVUR===n?' selected':'')+'>'+n+'/4</option>'}).join('')+
   '</select></label>'+
   '<button class="btn" id="mt_btn" onclick="metToggle()">Başlat</button>'+
   '<button class="btn ghost" style="margin-top:8px" onclick="metTap()">Elle vurarak tempo bul</button>'+
   '<div class="tiny" style="margin-top:6px">Aklındaki ya da çalan parçanın ritmine göre bu düğmeye üst üste birkaç kez bas; aradaki süreden temposunu hesaplayıp BPM\u2019yi ona ayarlar. Kulaktan bildiğin bir tempoyu sayıya çevirmek için.</div>'+
   '<div class="tiny" style="margin-top:8px">Seans kaydederken parçanın yanındaki BPM kutusuna bu tempoyu yazarsan ilerlemeyi takip eder.</div>',metDur);
}
function metAdim(d){metBpm(MBPM+d,1)}
function metSifirla(){metBpm(MVARSAY,1);TAPS=[];toast(MVARSAY+' BPM')}
function metBpm(v,guncelle){
  MBPM=Math.max(40,Math.min(240,Math.round(+v||80)));
  var e=document.getElementById('mt_bpm');if(e)e.textContent=MBPM;
  var sl=document.getElementById('mt_slider');if(sl&&guncelle)sl.value=MBPM;
}
var TAPS=[];
function metTap(){
  var n=Date.now();TAPS=TAPS.filter(function(t){return n-t<3000});TAPS.push(n);
  if(TAPS.length>=2){
    var ara=(TAPS[TAPS.length-1]-TAPS[0])/(TAPS.length-1);
    if(ara>200)metBpm(Math.round(60000/ara),1);
  }
}
function metToggle(){
  var b=document.getElementById('mt_btn');
  if(MET){metDur();if(b)b.textContent='Başlat';return}
  var c=actx();if(!c){toast('Ses motoru açılamadı');return}
  sesKanali('playback');
  if(c.state==='suspended')c.resume();
  setTimeout(function(){
    if(c.state!=='running')toast('Ses açılamadı; telefonun sesini ve sessize alma düğmesini kontrol et');
  },400);
  var sira=0,sonraki=c.currentTime+0.1;
  MET=setInterval(function(){
    while(sonraki<c.currentTime+0.15){
      var o=c.createOscillator(),g=c.createGain(),vur=sira%MVUR===0;
      o.type='square';
      o.frequency.value=vur?1500:1000;
      var tepe=Math.max(0.05,Math.min(1,MVOL))*(vur?1:0.65);
      g.gain.setValueAtTime(0.0001,sonraki);
      g.gain.exponentialRampToValueAtTime(tepe,sonraki+0.002);
      g.gain.exponentialRampToValueAtTime(0.0001,sonraki+0.075);
      o.connect(g);g.connect(c.destination);o.start(sonraki);o.stop(sonraki+0.08);
      var v=sira%MVUR+1;
      setTimeout(function(v){return function(){var e=document.getElementById('mt_vurus');
        if(e)e.textContent='● '.repeat(v)+'○ '.repeat(Math.max(0,MVUR-v))}}(v),Math.max(0,(sonraki-c.currentTime)*1000));
      sonraki+=60/MBPM;sira++;
    }
  },25);
  if(b)b.textContent='Durdur';
}
function metDur(){if(MET){clearInterval(MET);MET=null}}

/* ---------- müzik: akort ---------- */
var AK=null,AKSTREAM=null,AKREF=null,AKHZ=440,AKVOL=0.55;
var NOTA=['Do','Do#','Re','Re#','Mi','Fa','Fa#','Sol','Sol#','La','La#','Si'];
function akortSheet(){
  sheet('<h3>Akort</h3>'+
   '<div style="text-align:center;margin:6px 0 14px">'+
     '<div id="ak_nota" style="font-size:46px;font-weight:700;letter-spacing:-.03em">—</div>'+
     '<div id="ak_hz" class="tiny">mikrofonu aç ve çal</div>'+
     '<div style="height:10px;background:var(--card2);border-radius:99px;margin:12px 0 4px;position:relative">'+
       '<div style="position:absolute;left:50%;top:-3px;width:2px;height:16px;background:var(--dim2)"></div>'+
       '<div id="ak_ibre" style="position:absolute;left:50%;top:0;width:10px;height:10px;border-radius:50%;background:var(--ok);transform:translateX(-5px)"></div>'+
     '</div><div class="tiny" id="ak_cent">&nbsp;</div></div>'+
   '<button class="btn" id="ak_btn" onclick="akortToggle()">Mikrofonu aç</button>'+
   '<div class="sep"></div>'+
   '<div class="tiny" style="margin-bottom:6px">Referans ses (telleri buna göre akort et)</div>'+
   '<div class="turler" style="grid-template-columns:repeat(4,1fr)">'+
     [['Sol',196.00],['Re',293.66],['La',440.00],['Mi',659.25]].map(function(x){
       return '<button class="tur" onclick="refSes('+x[1]+',this)"><span>🎻</span>'+x[0]+'</button>'}).join('')+
   '</div>'+
   '<label class="f" style="margin-top:10px"><span>Referans ses seviyesi</span>'+
   '<input type="range" min="10" max="100" value="'+Math.round(AKVOL*100)+'" oninput="akVol(this.value)" style="width:100%"></label>'+
   '<button class="btn ghost" onclick="refSes(0)">Sesi kes</button>'+
   '<div class="tiny" style="margin-top:10px">Keman telleri sol-re-la-mi. Yayla uzun ve tek tel çal; ibre ortada ve yeşilse tel yerinde.</div>',
   function(){akortDur();refSes(0)});
}
function refSes(hz,el){
  var c=actx();if(!c)return;
  if(AKREF){try{AKREF.o.stop()}catch(e){}try{if(AKREF.o2)AKREF.o2.stop()}catch(e){}AKREF=null}
  if(!hz)return;
  sesKanali('playback');
  if(c.state==='suspended')c.resume();
  var o=c.createOscillator(),g=c.createGain();
  o.type='triangle';o.frequency.value=hz;
  var o2=c.createOscillator(),g2=c.createGain();
  o2.type='sine';o2.frequency.value=hz*2;
  g2.gain.value=0.3;
  g.gain.setValueAtTime(0.0001,c.currentTime);
  g.gain.exponentialRampToValueAtTime(Math.max(0.05,Math.min(1,AKVOL)),c.currentTime+0.05);
  o.connect(g);o2.connect(g2);g2.connect(g);g.connect(c.destination);
  o.start();o2.start();
  AKREF={o:o,o2:o2,g:g,hz:hz};
}
function akVol(v){
  AKVOL=Math.max(0.05,Math.min(1,v/100));
  if(AKREF){try{AKREF.g.gain.setTargetAtTime(AKVOL,actx().currentTime,0.02)}catch(e){}}
}
function akortToggle(){
  var b=document.getElementById('ak_btn');
  if(AK){akortDur();if(b)b.textContent='Mikrofonu aç';return}
  var c=actx();if(!c)return;
  mikKontrol().then(function(tamam){
  if(!tamam)return;
  sesKanali('play-and-record');
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}).then(function(st){
    AKSTREAM=st;
    if(c.state==='suspended')c.resume();
    var src=c.createMediaStreamSource(st),an=c.createAnalyser();
    an.fftSize=2048;src.connect(an);
    var buf=new Float32Array(1024);
    AK=setInterval(function(){
      an.getFloatTimeDomainData(buf);
      var f=perdeBul(buf,c.sampleRate);
      var n=document.getElementById('ak_nota'),h=document.getElementById('ak_hz'),
          i=document.getElementById('ak_ibre'),ct=document.getElementById('ak_cent');
      if(!n)return;
      if(f<0){n.textContent='—';if(h)h.textContent='ses bekleniyor';if(ct)ct.innerHTML='&nbsp;';return}
      var midi=69+12*Math.log(f/AKHZ)/Math.log(2),yakin=Math.round(midi),
          cent=Math.round((midi-yakin)*100);
      n.textContent=NOTA[((yakin%12)+12)%12]+(Math.floor(yakin/12)-1);
      if(h)h.textContent=f.toFixed(1)+' Hz';
      if(ct)ct.textContent=(cent>0?'+':'')+cent+' cent';
      if(i){i.style.left=(50+Math.max(-50,Math.min(50,cent))) +'%';
        i.style.background=Math.abs(cent)<6?'var(--ok)':Math.abs(cent)<20?'var(--smoke)':'var(--period)'}
    },110);
    if(b)b.textContent='Mikrofonu kapat';
  }).catch(function(){toast('Mikrofon açılamadı')});
  });
}
function akortDur(){
  if(AK){clearInterval(AK);AK=null}
  if(AKSTREAM){AKSTREAM.getTracks().forEach(function(t){t.stop()});AKSTREAM=null}
  sesKanali('playback');
}
function perdeBul(buf,sr){
  var SIZE=buf.length,rms=0,i,j;
  for(i=0;i<SIZE;i++)rms+=buf[i]*buf[i];
  rms=Math.sqrt(rms/SIZE);
  if(rms<0.012)return -1;
  var r1=0,r2=SIZE-1,esik=0.2;
  for(i=0;i<SIZE/2;i++)if(Math.abs(buf[i])<esik){r1=i;break}
  for(i=1;i<SIZE/2;i++)if(Math.abs(buf[SIZE-i])<esik){r2=SIZE-i;break}
  var b=buf.slice(r1,r2);SIZE=b.length;
  if(SIZE<256)return -1;
  var c=new Array(SIZE).fill(0);
  for(i=0;i<SIZE;i++)for(j=0;j<SIZE-i;j++)c[i]+=b[j]*b[j+i];
  var d=0;while(d<SIZE-1&&c[d]>c[d+1])d++;
  var enb=-1,enp=-1;
  for(i=d;i<SIZE;i++)if(c[i]>enb){enb=c[i];enp=i}
  if(enp<=0)return -1;
  var T=enp,x1=c[T-1],x2=c[T],x3=c[T+1],a=(x1+x3-2*x2)/2,bb=(x3-x1)/2;
  if(a)T=T-bb/(2*a);
  var f=sr/T;
  return (f>70&&f<3000)?f:-1;
}
