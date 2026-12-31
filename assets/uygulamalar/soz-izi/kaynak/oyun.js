const $=s=>document.querySelector(s), dialog=$('dialog');
const izSes=window.OyunSes;
const rows=['QWERTYUIOPĞÜ','ASDFGHJKLŞİ','ZXCVBNMÖÇ','ÄÑŪ'];
const basic=`KİTAP KALEM KILIÇ KANAT DENİZ GÜNEŞ BULUT YAĞIZ YİĞİT MASAL BAHAR ÇİÇEK KAVAK ÇINAR KİRAZ SÖĞÜT AYRAN KAVUN ARMUT EKMEK BALIK ŞAHİN CEVİZ KÖPRÜ ÇADIR ORMAN SEVGİ SAYGI VATAN BARIŞ DÜNYA NEHİR IRMAK GÖNÜL TÜRKÜ DAVUL KOPUZ KEMAN ŞARKI YÜREK GÜMÜŞ ALTIN BAKIR PAMUK KİLİM NAKIŞ DESEN YÜZÜK ÇELİK ÇOBAN KONUK GÖLGE YAMAÇ YAYLA OTLUK KAYIK MERAK BİLGİ NOKTA CÜMLE ÇİZGİ KANUN TAHTA RADYO ÇANTA SABAH AKŞAM GÜZEL BEYAZ SİYAH YEŞİL KIZIL TURNA SERÇE GEYİK ASLAN TİLKİ İNCİR BİBER ŞEKER KAHVE SOFRA TABAK KAŞIK HAVUÇ ADRES VAGON JETON ÖRDEK KİTLE BİLEK KULAK BURUN HUZUR ŞEHİR SARAY İKLİM GÜNEY KUZEY TARİH ZAMAN İNSAN BİTKİ ÇEVRE YOLCU YAZAR RESİM ROMAN SANAT ÇALIŞ SESLİ TAŞIT KÜREK KAZAN KARIN BUĞRA OĞLAK`.split(' ').filter(w=>w.length===5 && words.has(w));
targets.forEach(word=>words.add(word));
'XÜSUS XEYİR GÄLDİ ÇIXDI QULAQ QŪLAQ QŪLAN'.split(' ').forEach(word=>words.add(word));
const storageKey='sozizi-daily-v1';
function readData(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function localDay(){
 const now=new Date();
 return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)
}
let data=readData(storageKey)??{stats:[0,0,0,0],theme:readData('sozizi-v1')?.theme||'auto'};
function openingWords(answer){
 return [...basic,'QIZIL','QOYUN','QONŞU','OXUCU','XÜSUS','XEYİR','EVREN','VİŞNE','VERİM','VÜCUT','MARTI','MANTI','MISIR','HÜZÜN','HEDEF','HÜNER'].filter(word=>{
   if(!words.has(word))return false;
   const shared=[...word].filter(c=>answer.includes(c));
   return shared.length===1 && answer.indexOf(shared[0])===answer.lastIndexOf(shared[0])
     && word.indexOf(shared[0])!==answer.indexOf(shared[0]);
 });
}
function addOpening(state){
 if(state.opening||state.tries.length||state.done)return state;
 const pool=openingWords(state.answer);
 state.opening=pool[Math.floor(Math.random()*pool.length)];
 return state
}
function game(answer){return addOpening({answer,tries:[],input:''})}
let g,timer,locked=false;
function save(){try{localStorage.setItem(storageKey,JSON.stringify(data))}catch{}}
function refreshDay(){
 const day=localDay();
 const answer=targets[day%targets.length];
 if(g&&data.day===day)return;
 if(g){if(demo)stopDemo();dialog.close();$('#notice').hidden=true}
 if(data.day!==day||data.daily?.answer!==answer){
   data.day=day;
   data.daily=game(answer)
 }
 g=data.daily;
 $('#today').textContent='Günün sözü · '+new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long'});
}
refreshDay();
function checkDay(){
 if(localDay()!==data.day){refreshDay();draw()}
}
setInterval(checkDay,1000);
document.addEventListener('visibilitychange',checkDay);
window.addEventListener('storage',e=>{
 if(e.key!==storageKey||!e.newValue)return;
 const other=readData(storageKey);
 if(other?.day!==localDay()||other.daily.tries.length<g.tries.length)return;
 data=other;g=data.daily;
 if(!demo)draw()
});
function grade(word,target){
 const rest=[...target],score=rest.map((c,i)=>{if(word[i]===c){rest[i]=null;return 3}return 1});
 [...word].forEach((c,i)=>{if(score[i]===3)return;const at=rest.indexOf(c);if(at>=0){rest[at]=null;score[i]=2}});
 return score
}
function toast(message){
 clearTimeout(timer);$('#notice').textContent=message;$('#notice').hidden=false;
 timer=setTimeout(()=>$('#notice').hidden=true,1700)
}
const keys={};
rows.forEach((s,i)=>{
 const line=document.createElement('div');line.className='row';
 for(const k of i===3?['Enter',...s,'Backspace']:s){
 const b=document.createElement('button');b.onclick=()=>type(k);
 if(k.length>1)b.className='action';
 if(k==='Backspace'){b.innerHTML='<svg viewBox="0 0 24 24"><path d="M2 12l6-8h14v16H8zM11 9l6 6m0-6-6 6"/></svg>';b.ariaLabel='Sil'}
 else b.textContent=k==='Enter'?'DENE':k;
 keys[k]=b;
 if(k.length===1)b.dataset.letter=k;
 line.append(b)
 }
 $('#keys').append(line)
});
function draw(reveal=false,g=data.daily){
 if(!demo&&JSON.stringify(data)!==JSON.stringify(readData(storageKey)))save();
 const displayed=g.opening?[g.opening,...g.tries]:g.tries;

 const colors={},board=$('#board');board.replaceChildren();
 for(let r=0;r<6;r++){
 const word=displayed[r],current=r===displayed.length,score=word?grade(word,g.answer):[];
 for(let i=0;i<5;i++){
 const t=document.createElement('div'),letter=(word||(current?g.input:''))[i]||'';
 t.textContent=letter;t.className='tile';
 if(word){
 t.classList.add('c'+score[i]);colors[letter]=Math.max(colors[letter]||0,score[i]);
 t.setAttribute('aria-label',letter+' '+['','yok','yanlış yerde','doğru yerde'][score[i]]);
 if(reveal&&r===displayed.length-1){
   const delay=i*65;
   t.classList.add('reveal');t.style.animationDelay=delay+'ms';
   if(!demo){
     const acilis=()=>{if(t.isConnected&&!demo&&!document.hidden)izSes?.efekt('tas_koy')};
     if(matchMedia('(prefers-reduced-motion: reduce)').matches)setTimeout(acilis,delay);
     else t.addEventListener('animationstart',acilis,{once:true});
   }
 }
 }else if(current)t.classList.add(letter?'filled':'active');
 board.append(t)
 }}
 for(const key of document.querySelectorAll('#keys [data-letter]')){
   const color=colors[key.dataset.letter];
   key.className=color?'c'+color:''
 }
 $('#showResult').hidden=!g.done;
}
function type(k){
 checkDay();
 if(demo||locked||dialog.open)return;
 if(g.done)return result();
 $('#notice').hidden=true;
 if(k==='Backspace'){
   if(!g.input)return;
   g.input=g.input.slice(0,-1);izSes?.efekt('harf_sil')
 }
 else if(k==='Enter'){
 if(g.input.length!==5||!words.has(g.input)){
   izSes?.efekt('yanlis');
   return toast(g.input.length!==5?'5 harf girin.':'Bu kelime sözlükte yok.')
 }
 const win=g.input===g.answer;g.tries.push(g.input);g.input='';
 g.done=win||g.tries.length===5;
 if(g.done){
 const s=data.stats;s[0]++;if(win)s[1]++;s[2]=win?s[2]+1:0;s[3]=Math.max(s[2],s[3]);
 locked=true;setTimeout(()=>{
   locked=false;
   if(g.done){izSes?.efekt(win?'bitis':'yanlis');result()}
 },720)
 }
 return draw(true)
 }else if(g.input.length<5){document.activeElement.blur();g.input+=k;izSes?.harf(g.input.length)}
 draw()
}
document.addEventListener('keydown',e=>{
 if(demo){if(e.key==='Escape')stopDemo();return}
 if(dialog.open||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
 if(e.key==='Enter'&&!g.input&&document.activeElement.matches('button:focus-visible'))return;
 const k=e.key.length===1?e.key.toLocaleUpperCase('tr-TR').replace('Ə','Ä'):e.key;
 if(Object.hasOwn(keys,k)){e.preventDefault();type(k)}
});
function show(title,html){
 $('#notice').hidden=true;$('article').innerHTML='<h2>'+title+'</h2>'+html;dialog.showModal();dialog.scrollTop=0
}
$('#close').onclick=()=>dialog.close();
const prefersDark=matchMedia('(prefers-color-scheme: dark)');
function setTheme(mode){
 data.theme=mode;
 document.documentElement.classList.toggle('dark',mode==='dark'||(mode==='auto'&&prefersDark.matches));
 save()
}
setTheme(data.theme||'auto');
prefersDark.addEventListener('change',()=>setTheme(data.theme));
$('#theme').onclick=()=>{
 show('Tema seçimi',['Açık','Koyu','Otomatik · Cihaz ayarı'].map((name,i)=>{
 const value=['light','dark','auto'][i];
 return '<button data-theme="'+value+'" aria-pressed="'+(value===data.theme)+'">'+name+(value===data.theme?' ✓':'')+'</button>'
 }).join(''));
 document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{setTheme(b.dataset.theme);dialog.close()})
};
$('#legend').onclick=()=>rules();
function exampleRow(word){
 const scores=grade(word,example[3]);
 return '<div class="example">'+[...word].map((c,i)=>'<b class="c'+scores[i]+'">'+c+'</b>').join('')+'</div>'
}
const rules=()=>show('Nasıl oynanır?',`Beş harfli gizli kelimeyi bulun.
<p>Günün sözünde <em>Ä, Ñ, Q, Ū, X</em> harflerinden yalnızca biri yer alır. Tahminlerinizde bu harfleri kullanmak zorunda değilsiniz.</p>
<h3>1. satır · Hazır ipucu</h3>
Oyun ilk satıra rastgele bir kelime yazar. Bu satır tahmin hakkınızı kullanmaz.
${exampleRow(example[0])}
<p><em>Sarı</em> harf kelimede var ama yeri yanlış. QAZAN’daki Z sarı. Üçüncü sıradaki Z’yi son sırada deneyin.</p>
<p><em>Gri</em> olan Q, A ve N gizli kelimede yok.</p>
<h3>2. satır · İlk tahmininiz</h3>
Beş tahmin hakkınız var. Kelimenizi yazıp <em>DENE</em> veya Enter tuşuna basın.
${exampleRow(example[1])}
<p><em>Yeşil</em> harfler doğru yerde. E, İ ve Z’yi yerlerinde tutun.</p>
${exampleRow(example[2])}
<p>T de doğru yerde. Yalnızca üçüncü harf kaldı. M yerine klavyenin alt sırasındaki <em>Ñ</em> harfini deneyin.</p>
${exampleRow(example[3])}
<p>Üçüncü tahminde beş harf de yeşil! Kazak Türkçesinde <em>TEÑİZ</em>, “deniz” demektir.</p>
<button id="replay">Örnek oyunu izle · 14 sn</button>
<p>Bir harfi kelimede geçtiğinden fazla yazarsanız fazladan yazdığınız harfler gri olur.</p>
<p>Örnekler farklı Türk lehçelerinden ve ortak alfabe çalışmalarından seçildi. Ä, Ñ ve Ū en alt sırada. Q ve X Türkçe Q klavyedeki yerlerinde. W tuşu da kullanılabilir. Tahminler oyun sözlüğünde aranır. Ə tuşu Ä olarak kabul edilir.</p>
Her gün bir kelime oynayabilirsiniz. Yeni kelime yerel saatle gece yarısında açılır.`);
$('#stats').onclick=()=>{
 const [n,w,s,m]=data.stats;
 show('İstatistikler',`Günlük oyunlarınız<p>Oynanan oyun <strong>${n}</strong></p><p>Kazanılan oyun <strong>${w}</strong></p><p>Galibiyet serisi <strong>${s}</strong></p>En uzun seri <strong>${m}</strong>`)
};
$('#showResult').onclick=()=>{if(g.done)result()};
function result(){
 const win=g.tries.includes(g.answer);
 show(win?'Tebrikler!':'Denemeler bitti',`<strong>${g.answer}</strong><p>Türkiye Türkçesinde “${meanings[g.answer]}”.</p>${win?g.tries.length+'. denemede buldunuz.':'Tüm tahmin haklarınızı kullandınız.'}
 <p>Yeni kelime gece yarısında açılacak.</p><button id="share">Sonucu kopyala</button>`);
 $('#share').onclick=async()=>{
 const msg='Söz İzi · '+new Date().toLocaleDateString('tr-TR')+' '+(win?g.tries.length:'X')+'/5'+'\n'+g.tries.map(w=>grade(w,g.answer).map(i=>['','⬜','🟨','🟩'][i]).join('')).join('\n');
 try{await navigator.clipboard.writeText(msg);$('#share').textContent='Kopyalandı'}catch{window.prompt('Sonucu kopyalayın',msg)}
 }
}

let demo=false, frame, lastStep;
const example=['QAZAN','CEVİZ','TEMİZ','TEÑİZ'];
const narration=[
 [0,'İlk satırı oyun doldurur. 5 hakkın var.'],
 [2.2,'Sarı Z’yi son sıraya taşı.'],
 [4.3,'2. satırdan başla. Gri harfleri ele.'],
 [6.1,'E, İ ve Z doğru yerde.'],
 [8.9,'M yerine alt sıradaki Ñ’yi dene.'],
 [12,'TEÑİZ, “deniz” demek. Bildin!']
];
function demoAt(t){
 const state={answer:example[3],opening:example[0],tries:[],input:''};
 let pressed='',turn=false;
 for(const [i,start] of [4.3,7.2,10.2].entries()){
   const elapsed=t-start;
   if(elapsed<0)break;
   if(elapsed>=1.4){
     state.tries.push(example[i+1]);
     turn=elapsed<1.56;
   }else{
     const count=Math.min(5,1+Math.floor(elapsed/.24));
     state.input=example[i+1].slice(0,count);
     if(elapsed>=1.24)pressed='Enter';
     else if(elapsed%0.24<0.17 && elapsed<1.2)pressed=state.input.at(-1);
   }
 }
 const attempt=Math.min(3,state.tries.length+(state.input?1:0));
 const title=attempt?attempt+'. TAHMİN / 5':'HAZIR İPUCU';
 if($('#tour span').textContent!==title)$('#tour span').textContent=title;
 const step=state.tries.length+':'+state.input;
 if(lastStep!==step){
   draw(turn,state);
   lastStep=step;
 }
 keys['Ñ'].classList.toggle('guide',t>=8.9&&t<10.68);
 const prev=$('.pressed');
 if(prev&&prev!==keys[pressed])prev.classList.remove('pressed');
 if(pressed)keys[pressed].classList.add('pressed');
 const label=narration.filter(([time])=>time<=t).at(-1)[1];
 if($('#caption').textContent!==label)$('#caption').textContent=label;
 $('#track').style.transform='scaleX('+Math.min(t/14,1)+')';
}
function stopDemo(){
 cancelAnimationFrame(frame);
 demo=false;
 izSes?.ornek(false);
 keys['Ñ'].classList.remove('guide');
 document.body.classList.remove('demo');
 for(const el of document.querySelectorAll('header,#keys'))el.inert=false;
 $('.pressed')?.classList.remove('pressed');
 $('#caption').textContent='';
 $('#watch').focus({preventScroll:true});

 draw()
}
function startDemo(){
 if(locked||demo)return;
 dialog.close();
 $('#notice').hidden=true;
 document.body.classList.add('demo');
 for(const el of document.querySelectorAll('header,#keys'))el.inert=true;
 demo=true;lastStep=null;
 izSes?.ornek(true);
 $('#skip').focus({preventScroll:true});
 const start=performance.now();
 function play(now){
   const t=(now-start)/1000;
   if(t>=14)return stopDemo();
   demoAt(Math.max(0,t));
   frame=requestAnimationFrame(play);
 }
 play(start)
}
izSes?.yardimBagla({ornek:startDemo,kurallar:rules});
$('#help').onclick=()=>izSes?izSes.yardimAc():rules();
$('#watch').onclick=startDemo;
$('#skip').onclick=stopDemo;
$('article').addEventListener('click',e=>{if(e.target.id==='replay')startDemo()});
draw();
