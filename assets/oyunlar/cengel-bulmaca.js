(() => {
'use strict';
const DATA={"1": {"R": 11, "C": 14, "clues": [{"w": "KAZAN", "r": 3, "c": 8, "d": "a", "cr": 3, "cc": 7, "t": "R", "s": "Salur beyi", "m": "Salur boyundan Oğuz beyi, Uruz'un babası."}, {"w": "OTAĞ", "r": 1, "c": 11, "d": "d", "cr": 0, "cc": 11, "t": "D", "s": "Bey çadırı", "m": "Büyük ve süslü bey çadırı."}, {"w": "KURT", "r": 3, "c": 8, "d": "d", "cr": 2, "cc": 8, "t": "D", "s": "Kutsal hayvan", "m": "Kazan Bey'in oğlunu sorduğu kutsal hayvan."}, {"w": "YURT", "r": 6, "c": 5, "d": "a", "cr": 6, "cc": 4, "t": "R", "s": "Vatan", "m": "Oğuzların yaşadığı toprak, vatan."}, {"w": "BEY", "r": 4, "c": 5, "d": "d", "cr": 3, "cc": 5, "t": "D", "s": "Boy önderi", "m": "Oğuz boylarının yöneticisi (Salur Kazan, Uruz vb.)."}, {"w": "KALE", "r": 5, "c": 2, "d": "a", "cr": 5, "cc": 1, "t": "R", "s": "Surlu yapı", "m": "Düşmanın sığındığı surlu yapı (Akhisar)."}, {"w": "KILIÇ", "r": 5, "c": 2, "d": "d", "cr": 4, "cc": 2, "t": "D", "s": "Kesici silah", "m": "Uruz'un kuşanmayı beklediği kesici silah."}, {"w": "ALP", "r": 7, "c": 1, "d": "a", "cr": 7, "cc": 0, "t": "R", "s": "Yiğit savaşçı", "m": "Kahraman, yiğit, cesur savaşçı."}, {"w": "URUZ", "r": 6, "c": 6, "d": "d", "cr": 5, "cc": 6, "t": "D", "s": "Esir oğul", "m": "Kazan Bey'in esir düşen oğlu."}, {"w": "KUŞ", "r": 8, "c": 5, "d": "a", "cr": 8, "cc": 4, "t": "R", "s": "Kanatlı av", "m": "Avda kullanılan yırtıcı kanatlı (şahin, doğan)."}]}, "2": {"R": 14, "C": 18, "clues": [{"w": "YAY", "r": 1, "c": 7, "d": "d", "cr": 0, "cc": 7, "t": "D", "s": "Ok atan alet", "m": "Ok atmaya yarayan savaş aleti."}, {"w": "BEYREK", "r": 3, "c": 5, "d": "a", "cr": 3, "cc": 4, "t": "R", "s": "Boz aygırlı Bamsı …", "m": "Boz aygırlı Bamsı … (Oğuz beyi)."}, {"w": "BURLA", "r": 3, "c": 5, "d": "d", "cr": 2, "cc": 5, "t": "D", "s": "Uruz'un annesi", "m": "Uruz'un annesi olan hatun."}, {"w": "ÇERİ", "r": 5, "c": 3, "d": "a", "cr": 5, "cc": 2, "t": "R", "s": "Asker, ordu", "m": "Asker, ordu."}, {"w": "KALKAN", "r": 7, "c": 1, "d": "a", "cr": 7, "cc": 0, "t": "R", "s": "Korunma aracı", "m": "Savaşta korunma aracı."}, {"w": "KEMENT", "r": 3, "c": 10, "d": "d", "cr": 2, "cc": 10, "t": "D", "s": "İlmekli ip", "m": "Uruz'u yakalamak için atılan ilmekli ip."}, {"w": "CENK", "r": 6, "c": 9, "d": "a", "cr": 6, "cc": 8, "t": "R", "s": "Savaş", "m": "Savaş, vuruşma."}, {"w": "TUTSAK", "r": 8, "c": 10, "d": "a", "cr": 8, "cc": 9, "t": "R", "s": "Esir", "m": "Savaşta ele geçirilen kişi (Uruz'un durumu)."}, {"w": "KOPUZ", "r": 8, "c": 15, "d": "d", "cr": 7, "cc": 15, "t": "D", "s": "Telli çalgı", "m": "Dede Korkut'un çaldığı telli çalgı."}, {"w": "DUA", "r": 11, "c": 14, "d": "a", "cr": 11, "cc": 13, "t": "R", "s": "Hayır dilek", "m": "Dede Korkut'un hikâye sonunda ettiği dilek."}]}, "3": {"R": 13, "C": 16, "clues": [{"w": "ALADAĞ", "r": 2, "c": 3, "d": "a", "cr": 2, "cc": 2, "t": "R", "s": "Otağın dağı", "m": "Kazan Bey'in otağını kurduğu dağ."}, {"w": "BAYINDIR", "r": 1, "c": 5, "d": "d", "cr": 0, "cc": 5, "t": "D", "s": "Hanlar Hanı", "m": "Oğuzların en büyük hanı (Hanlar Hanı)."}, {"w": "ŞAHİN", "r": 5, "c": 1, "d": "a", "cr": 5, "cc": 0, "t": "R", "s": "Yırtıcı kuş", "m": "Avda kullanılan yırtıcı kuş."}, {"w": "DERBENT", "r": 6, "c": 5, "d": "a", "cr": 6, "cc": 4, "t": "R", "s": "Dağ geçidi", "m": "Dağ geçidi, sınır kapısı."}, {"w": "KORKUT", "r": 4, "c": 7, "d": "d", "cr": 3, "cc": 7, "t": "D", "s": "Bilge ozan", "m": "Hikâye sonunda gelip boy boylayan bilge."}, {"w": "HAN", "r": 4, "c": 10, "d": "d", "cr": 3, "cc": 10, "t": "D", "s": "Hükümdar", "m": "Oğuzların en büyük hükümdarı (Bayındır)."}, {"w": "TOY", "r": 6, "c": 11, "d": "d", "cr": 5, "cc": 11, "t": "D", "s": "Şölen", "m": "Oğuzlarda verilen büyük şölen, ziyafet."}, {"w": "OĞUZ", "r": 7, "c": 11, "d": "a", "cr": 7, "cc": 10, "t": "R", "s": "Türk boyları", "m": "Hikâyedeki Türk boylarının genel adı."}, {"w": "AYGIR", "r": 8, "c": 1, "d": "a", "cr": 8, "cc": 0, "t": "R", "s": "Erkek at", "m": "Hikâyede adı geçen, damızlık erkek at."}, {"w": "AKIN", "r": 8, "c": 1, "d": "d", "cr": 7, "cc": 1, "t": "D", "s": "Baskın", "m": "Düşman topraklarına yapılan baskın."}]}};
const KOPUZ='<path d="M30 4c3 0 4 3 4 6v38c10 6 18 20 18 36 0 20-10 32-22 32S8 104 8 84c0-16 8-30 18-36V10c0-3 1-6 4-6z" fill="#F5CB98" stroke="#7D4D00" stroke-width="2.5"/><path d="M14 84c0-11 7-22 16-22s16 11 16 22v8H14z" fill="#9B6100" opacity=".85"/><circle cx="30" cy="84" r="6" fill="#442700"/><rect x="18" y="98" width="24" height="5" rx="2" fill="#613A00"/><path d="M27 6v94M30 6v94M33 6v94" stroke="#FFFAF3" stroke-width="1"/><path d="M22 10h-6M22 18h-6M38 10h6M38 18h6" stroke="#7D4D00" stroke-width="3" stroke-linecap="round"/>';
const RESIM={
sahin:'<path d="M8 82h84" stroke="#7D4D00" stroke-width="7" stroke-linecap="round"/><path d="M70 82l10 6M24 82l-6 7" stroke="#7D4D00" stroke-width="4" stroke-linecap="round"/><path d="M38 74l-12 14h22z" fill="#613A00"/><ellipse cx="50" cy="54" rx="20" ry="26" fill="#9B6100"/><ellipse cx="54" cy="58" rx="12" ry="18" fill="#FFF2E0"/><path d="M50 48c2 2 4 2 6 0M48 58c2 2 4 2 6 0M52 66c2 2 4 2 6 0M58 54c2 2 4 2 6 0" stroke="#9B6100" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M33 40c-10 14-8 30 4 40 2-14 6-26 10-34z" fill="#613A00"/><circle cx="56" cy="26" r="15" fill="#9B6100"/><path d="M50 24c0 8 6 12 12 12 6 0 9-4 9-8" fill="#FFF2E0"/><path d="M62 30c-2 6-6 8-10 8" stroke="#442700" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="60" cy="22" r="5" fill="#FFC94A"/><circle cx="61" cy="22" r="2.4" fill="#121315"/><path d="M69 20c8 0 10 6 7 11-2-2-4-3-7-3z" fill="#FFC94A" stroke="#7D4D00" stroke-width="1.6"/><path d="M44 80l-2 4M50 80v4M56 80l2 4" stroke="#FFC94A" stroke-width="3" stroke-linecap="round"/>',
kilic:'<g transform="rotate(-38 50 50)"><path d="M47 6c8 4 10 14 8 26l-3 34h-8l-2-34c-1-10 0-20 5-26z" fill="#E5E3DD" stroke="#5F5D57" stroke-width="2.2"/><path d="M50 12v52" stroke="#fff" stroke-width="2"/><rect x="34" y="64" width="32" height="7" rx="3.5" fill="#FFC94A" stroke="#9B6100" stroke-width="2"/><rect x="45" y="71" width="10" height="18" rx="4" fill="#8D0008"/><circle cx="50" cy="93" r="5.5" fill="#FFC94A" stroke="#9B6100" stroke-width="2"/></g>',
kurt:'<path d="M22 14l16 22-22 6zM78 14L62 36l22 6z" fill="#5F5D57"/><path d="M26 22l9 13-11 3zM74 22l-9 13 11 3z" fill="#FFCFCA"/><path d="M50 26c22 0 34 16 34 32 0 8-6 14-14 18l-20 14-20-14C22 72 16 66 16 58c0-16 12-32 34-32z" fill="#77746D"/><path d="M50 50c10 0 16 10 16 18 0 6-6 14-16 20-10-6-16-14-16-20 0-8 6-18 16-18z" fill="#F1EFEA"/><path d="M24 60c6-4 12-4 16-2M76 60c-6-4-12-4-16-2" stroke="#F1EFEA" stroke-width="5" stroke-linecap="round"/><circle cx="38" cy="48" r="5.5" fill="#FFC94A"/><circle cx="62" cy="48" r="5.5" fill="#FFC94A"/><circle cx="38.5" cy="48.5" r="2.6" fill="#121315"/><circle cx="61.5" cy="48.5" r="2.6" fill="#121315"/><path d="M43 66c2-3 12-3 14 0-2 4-5 6-7 6s-5-2-7-6z" fill="#121315"/><path d="M50 72v6M44 80c4 3 8 3 12 0" stroke="#121315" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
kopuz:'<g transform="translate(26 0) scale(.82)">'+KOPUZ+'</g>',
kalkan:'<circle cx="50" cy="50" r="40" fill="#FFC94A" stroke="#7D4D00" stroke-width="3"/><circle cx="50" cy="50" r="32" fill="#E5232B"/><path d="M50 18v64M18 50h64M27 27l46 46M73 27L27 73" stroke="#B0000F" stroke-width="3"/><circle cx="50" cy="50" r="14" fill="#FFC94A" stroke="#7D4D00" stroke-width="3"/><circle cx="46" cy="46" r="4" fill="#FFF2C2"/><g fill="#FFF2C2" stroke="#7D4D00" stroke-width="1.5"><circle cx="50" cy="14" r="3"/><circle cx="50" cy="86" r="3"/><circle cx="14" cy="50" r="3"/><circle cx="86" cy="50" r="3"/></g>',
tac:'<path d="M16 72L10 30l22 18 18-30 18 30 22-18-6 42z" fill="#FFC94A" stroke="#9B6100" stroke-width="3" stroke-linejoin="round"/><rect x="14" y="70" width="72" height="14" rx="5" fill="#E0A21F" stroke="#9B6100" stroke-width="3"/><circle cx="50" cy="77" r="5" fill="#E5232B"/><circle cx="30" cy="77" r="4" fill="#0A8F9A"/><circle cx="70" cy="77" r="4" fill="#0A8F9A"/><circle cx="10" cy="30" r="5" fill="#E5232B"/><circle cx="50" cy="16" r="6" fill="#E5232B"/><circle cx="90" cy="30" r="5" fill="#E5232B"/><path d="M50 40l5 10-5 8-5-8z" fill="#fff" opacity=".8"/>'};
const PICS={1:[{w:'KILIÇ',r:2,c:1,img:'kilic',ad:'Kılıç resmi'},{w:'KURT',r:0,c:8,img:'kurt',ad:'Kurt resmi'}],
 2:[{w:'KALKAN',r:5,c:0,img:'kalkan',ad:'Kalkan resmi'},{w:'KOPUZ',r:5,c:14,img:'kopuz',ad:'Kopuz resmi'}],
 3:[{w:'ŞAHİN',r:3,c:0,img:'sahin',ad:'Şahin resmi'},{w:'HAN',r:1,c:10,img:'tac',ad:'Taç resmi'}]};
const YILDIZ=on=>`<svg viewBox="0 0 24 24" class="${on?'on':''}"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="${on?'#FFC94A':'#e1edef'}" stroke="${on?'#9B6100':'#abc6c8'}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const OK={R:'M5 12h12M12 6l6 6-6 6',D:'M12 5v12M6 12l6 6 6-6',DR:'M8 4v9h10M14 9l4 4-4 4',RD:'M4 8h9v10M9 14l4 4 4-4',UR:'M8 20v-9h10M14 7l4 4-4 4',LD:'M20 8h-9v10M7 14l4 4 4-4'};
const svgOk=t=>`<svg viewBox="0 0 24 24" fill="none" stroke="#442700" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="${OK[t]}"/></svg>`;
const $=id=>document.getElementById(id);
const tahta=$('tahta'),gizli=$('gizli');
let KEY='dk-cengel-v1',kayit={lv:1,v:{}};
try{const k=JSON.parse(localStorage.getItem(KEY));if(k?.v && DATA[k.lv])kayit=k}catch(e){}
const sakla=()=>{try{localStorage.setItem(KEY,JSON.stringify(kayit))}catch(e){}};
const HAK=10;
const hak=()=>Math.max(0,HAK-((kayit.h||{})[lv]||0));
let L,lv,hucre,kel,pics,secK=-1,secH=null,silOnay=0;
const esc=s=>s.replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

function kur(n){
 clearTimeout(mesajZ);
 silOnay=0;
 $('bSil').textContent='Sıfırla';
 zoom=false;ozelS=null;lv=n;kayit.lv=n;sakla();
 const d=DATA[n];
 kel=d.clues.map((c,i)=>({...c,i,hs:[...c.w].map((_,j)=>c.d==='a'?[c.r,c.c+j]:[c.r+j,c.c])}));
 pics=PICS[n].map(p=>({...p,k:kel.findIndex(k=>k.w===p.w)}));
 let r0=99,c0=99,r1=0,c1=0;
 const say=(r,c)=>{r0=Math.min(r0,r);c0=Math.min(c0,c);r1=Math.max(r1,r);c1=Math.max(c1,c)};
 kel.forEach(k=>[[k.cr,k.cc],...k.hs].forEach(([r,c])=>say(r,c)));
 pics.forEach(p=>{say(p.r,p.c);say(p.r+1,p.c+1)});
 r1=Math.max(r1,r0+7);
 const R=r1-r0+1,C=c1-c0+1;
 kel.forEach(k=>{k.r-=r0;k.c-=c0;k.cr-=r0;k.cc-=c0;k.hs=k.hs.map(([r,c])=>[r-r0,c-c0])});
 pics.forEach(p=>{p.r-=r0;p.c-=c0});
 [...kel].sort((a,b)=>a.cr-b.cr||a.cc-b.cc).forEach((k,i)=>k.no=i+1);
 hucre={};
 const kv=kayit.v[n]||{};
 kel.forEach(k=>k.hs.forEach(([r,c],j)=>{const key=r+','+c;(hucre[key]??={r,c,ch:k.w[j],ks:[],v:kv[key]||''}).ks.push(k.i)}));
 const ipH={};kel.forEach(k=>(ipH[k.cr+','+k.cc]??=[]).push(k.i));
 const resH={};pics.forEach((p,i)=>{for(let a=0;a<2;a++)for(let b=0;b<2;b++)resH[(p.r+a)+','+(p.c+b)]=i});
 L={R,C};
 $('sorular').innerHTML=[...kel].sort((a,b)=>a.no-b.no).map(k=>
  `<button type="button" data-soru="${k.i}" aria-label="${k.no}. ipucu">${k.no}</button>`
 ).join('');
 let html='';
 for(let r=0;r<R;r++)for(let c=0;c<C;c++){
  const key=r+','+c,st=`grid-row:${r+1};grid-column:${c+1}`;
  if(resH[key]!==undefined){const p=pics[resH[key]];if(p.r===r&&p.c===c){const k=kel[p.k],x=((k.cc-p.c)+.5)/2*100;html+=`<button type="button" class="resim" data-pic="${p.k}" style="grid-row:${r+1}/span 2;grid-column:${c+1}/span 2" aria-label="${p.ad}, ${k.no}. ipucu"><svg class="r" viewBox="0 0 100 100" aria-hidden="true">${RESIM[p.img]}</svg><span class="ok-i D" style="left:${x}%">${svgOk('D')}</span></button>`}continue}
  if(hucre[key])html+=`<button type="button" class="h harf" data-k="${key}" style="${st}"></button>`;
  else if(ipH[key]){const k=kel[ipH[key][0]];html+=`<button type="button" class="h ip t${k.t}" data-ip="${k.i}" style="${st}" aria-label="${k.no}. soru: ${esc(k.m)}"><span class="m"></span>${ipH[key].map(i=>`<span class="ok-i ${kel[i].t}">${svgOk(kel[i].t)}</span>`).join('')}</button>`}
  else html+=`<div class="h bos-kare" style="${st}" aria-hidden="true"></div>`;
 }
 tahta.innerHTML=html;
 tahta.style.gridTemplateColumns=`repeat(${C},var(--s))`;
 tahta.style.gridTemplateRows=`repeat(${R},var(--s))`;
 document.querySelectorAll('#seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n==n));
 olc();
 kel.forEach(k=>k.ok=k.hs.every(([r,c])=>{const h=hucre[r+','+c];return h.v===h.ch}));
 secK=-1;secH=null;
 ciz();
 const ilk=kel.find(k=>!k.ok);if(ilk)sec(ilk.i,ilk.hs[0],true);else kutuYaz();
}

let zoom=false,ozelS=null,tabanS=30;
const ZMIN=46,ZMAX=76;
function olc(){
 const t=$('tepsi'),w=t.clientWidth-parseFloat(getComputedStyle(t).paddingLeft)*2-4;
 const maxCell = innerWidth > 900 ? Math.max(39, Math.floor((innerHeight-295)/(L.R*1.09))) : 54;
 const aralik=s=>Math.max(2,Math.round(s*.09));
 let s=Math.min(maxCell,60,Math.floor(w/L.C));
 while(s>14 && s*L.C+aralik(s)*(L.C-1)>w)s--;
 tabanS=s;
 const kucuk=s<ZMIN;
 if(!kucuk)ozelS=null;
 s=Math.max(tabanS,Math.min(ZMAX,ozelS??24));
 zoom=s>tabanS+1;
 $('boyut').hidden=!kucuk;
 $('boyut').textContent=zoom?'Bulmacayı sığdır':'Bulmacayı büyüt';
 document.body.classList.toggle('kucuk-tahta',kucuk);
 tahta.style.setProperty('--s',s+'px');
 tahta.style.setProperty('--g',aralik(s)+'px');
 tahta.querySelectorAll('.ip').forEach(b=>b.querySelector('.m').textContent=kel[b.dataset.ip].no);
}

function ciz(){
 $('sorular').querySelectorAll('button').forEach(b=>{
   const k=kel[b.dataset.soru];
   b.setAttribute('aria-pressed',k.i===secK);
   b.textContent=k.ok?'✓':k.no;
   b.setAttribute('aria-label',k.no+'. ipucu'+(k.ok?', çözüldü':''));
 });
 const kh=secK>=0?new Set(kel[secK].hs.map(h=>h.join(','))):new Set();
 tahta.querySelectorAll('.harf').forEach(b=>{
  const h=hucre[b.dataset.k],coz=h.ks.some(i=>kel[i].ok);
  b.textContent=h.v;
  b.classList.toggle('cozuldu',coz);
  b.classList.toggle('kelime',kh.has(b.dataset.k)&&!coz);
  b.classList.toggle('aktif',secH===b.dataset.k);
  b.classList.toggle('yanlis',!!h.yanlis);
  b.setAttribute('aria-label',`${h.r+1}. satır, ${h.c+1}. sütun, ${h.v||'boş'}${coz?', çözüldü':''}`);
 });
 tahta.querySelectorAll('.ip').forEach(b=>{const k=kel[b.dataset.ip];b.classList.toggle('secili',+b.dataset.ip===secK);b.classList.toggle('cozuldu',k.ok)});
 tahta.querySelectorAll('.resim').forEach(b=>b.classList.toggle('cozuldu',kel[b.dataset.pic].ok));
 const n=kel.filter(k=>k.ok).length,hk=hak();
 $('kelSay').innerHTML=`${n}/${kel.length} kelime`;
 $('sayac').innerHTML=`<span class="metin">Harf hakkı: </span>${hk}`;
 $('yildizlar').innerHTML=Array.from({length:HAK},(_,i)=>YILDIZ(i<hk).replace('class="','class="'+(i<hk?'':'sondu ')).replace('class="on','class="')).join('');
 $('bHarf').setAttribute('aria-disabled',hk?'false':'true');
}

$('sorular').addEventListener('click',e=>{
 const i=e.target.closest('button')?.dataset.soru;
 if(i!==undefined)sec(+i,bosIlk(kel[i]));
});
function kutuYaz(mesaj){
 const kt=$('kutu');kt.classList.remove('uyari');
 if(mesaj){kt.classList.add('ok');$('kno').textContent='★';$('ktx').innerHTML=mesaj;return}
 kt.classList.remove('ok');
 if(secK<0){$('kno').textContent='★';$('ktx').textContent='Bütün kelimeler çözüldü!';return}
 const k=kel[secK];
 $('kno').textContent=k.no;
 $('ktx').innerHTML=k.ok?`<b>${esc(k.w)}</b> — ${esc(k.m)}`:`${esc(k.m)}<small>${[...k.w].length} harf · ${k.d==='a'?'soldan sağa':'yukarıdan aşağıya'}</small>`;
 if(k.ok)kt.classList.add('ok');
}
let mesajZ;
function sec(i,h,sessiz){secK=i;secH=h?(h.join?h.join(','):h):kel[i].hs[0].join(',');ciz();clearTimeout(mesajZ);kutuYaz();gor();if(!sessiz)odak()}
function odak(){try{const b=tahta.querySelector(`[data-k="${secH}"]`);if(b){const r=b.getBoundingClientRect();gizli.style.top=(r.top+scrollY)+'px';gizli.style.left=(r.left+scrollX)+'px'}gizli.value=' ';gizli.focus({preventScroll:true})}catch(e){}[150,350,600,900].forEach(t=>setTimeout(ortala,t))}
const vv=window.visualViewport;let enH=vv?vv.height:innerHeight;
function klavyeAcik(){if(!vv)return false;enH=Math.max(enH,vv.height);return document.activeElement===gizli&&vv.height<enH*.78}
function serit(){const sr=document.querySelector('.cengel-ipucu');const a=klavyeAcik();document.body.classList.toggle('kacik',a);sr.style.transform=a?`translateY(${vv.offsetTop}px)`:''}
function kelimeyiGor(){
 const k=kel[secK],t=$('tepsi');if(t.scrollWidth<=t.clientWidth)return;
 const a=tahta.querySelector(`[data-ip="${k.i}"]`),z=tahta.querySelector(`[data-k="${k.hs[k.hs.length-1].join(',')}"]`),c=tahta.querySelector(`[data-k="${secH}"]`);
 const sol=Math.min(a.offsetLeft,z.offsetLeft),sag=Math.max(a.offsetLeft+a.offsetWidth,z.offsetLeft+z.offsetWidth);
 let x=(sol+sag)/2+tahta.offsetLeft-t.clientWidth/2;
 if(sag-sol>t.clientWidth-20)x=c.offsetLeft+tahta.offsetLeft-t.clientWidth/2;
 t.scrollTo({left:x,behavior:'instant'});
}
function kucult(){ozelS=tabanS;olc();gor()}
$('boyut').onclick=()=>{
 if(zoom){kucult();return}
 ozelS=ZMIN;olc();
 if(secK>=0)kelimeyiGor();
};
function ortala(zorla){
 serit();if(!klavyeAcik()&&!zorla)return;
 const b=tahta.querySelector(`[data-k="${secH}"]`);if(!b)return;
 const r=b.getBoundingClientRect(),ust=document.querySelector('.cengel-ipucu').offsetHeight+8;
 const vh=vv?vv.height:innerHeight,ot=vv?vv.offsetTop:0;const y=r.top-ot+r.height/2,hedef=ust+(vh-ust)/2;
 if(Math.abs(y-hedef)>12)window.scrollBy({top:y-hedef,behavior:'instant'});
}
if(vv){vv.addEventListener('resize',()=>{serit();ortala()});vv.addEventListener('scroll',serit)}
gizli.addEventListener('blur',()=>setTimeout(serit,50));
function gor(){const b=tahta.querySelector(`[data-k="${secH}"]`),t=$('tepsi');if(!b||t.scrollWidth<=t.clientWidth)return;const x=b.offsetLeft+tahta.offsetLeft-t.clientWidth/2;t.scrollTo({left:x,behavior:'smooth'})}
const bosIlk=k=>k.hs.find(([r,c])=>!hucre[r+','+c].v)||k.hs[0];

tahta.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const ipi=b.dataset.ip??b.dataset.pic;
 if(ipi!==undefined){const k=kel[ipi];sec(k.i,bosIlk(k));return}
 const h=hucre[b.dataset.k];
 if(secH===b.dataset.k&&h.ks.length>1)sec(h.ks.find(i=>i!==secK),b.dataset.k);
 else sec(h.ks.includes(secK)?secK:(h.ks.find(i=>!kel[i].ok)??h.ks[0]),b.dataset.k);

});

function yaz(ch,ipucu=false){
 if(secK<0||!secH)return;
 const h=hucre[secH];
 if(h.ks.some(i=>kel[i].ok)&&h.v===h.ch){ileri();return}
 h.v=ch;h.yanlis=false;
 kayitla();
 const k=kel[secK];
 const sira=k.hs.findIndex(x=>x.join(',')===secH)+1;
 const yeni=denetle();
 if(yeni){
   if(!kel.every(x=>x.ok))window.OyunSes?.efekt('dogru');
   ciz();
 }else{
   if(k.hs.every(x=>hucre[x.join(',')].v))window.OyunSes?.efekt('yanlis');
   else if(ipucu)window.OyunSes?.efekt('ipucu');
   else window.OyunSes?.harf(sira);
   ileri();
 }
}
function ileriSar(){ciz();if(zoom){olc();kelimeyiGor()}else gor();if(klavyeAcik())ortala()}
function ileri(){
 const k=kel[secK],j=k.hs.findIndex(x=>x.join(',')===secH);
 for(let t=j+1;t<k.hs.length;t++){const key=k.hs[t].join(',');if(!hucre[key].ks.some(i=>kel[i].ok)){secH=key;break}}
 ileriSar();
}
function geri(){
 if(secK<0)return;
 const k=kel[secK],j=k.hs.findIndex(x=>x.join(',')===secH),h=hucre[secH];
 const coz=x=>x.ks.some(i=>kel[i].ok);
 if(h.v&&!coz(h)){h.v='';h.yanlis=false;window.OyunSes?.efekt('harf_sil')}
 else if(j>0){secH=k.hs[j-1].join(',');const p=hucre[secH];if(!coz(p)){if(p.v)window.OyunSes?.efekt('harf_sil');p.v='';p.yanlis=false}}
 kayitla();ciz();
}
function kayitla(){const o={};for(const k in hucre)if(hucre[k].v)o[k]=hucre[k].v;kayit.v[lv]=o;sakla()}
function denetle(){
 let yeni=null;
 kel.forEach(k=>{if(k.ok)return;if(k.hs.every(([r,c])=>{const h=hucre[r+','+c];return h.v===h.ch})){k.ok=true;yeni=k}});
 if(!yeni){
   const k=kel[secK];
   if(!k.ok && k.hs.every(pos=>hucre[pos.join(',')].v)){
     k.hs.forEach(pos=>{const h=hucre[pos.join(',')]; h.yanlis=h.v!==h.ch;});
   }
   return null;
 }
 ciz();
 yeni.hs.forEach(([r,c],j)=>{const b=tahta.querySelector(`[data-k="${r},${c}"]`);if(b){b.style.animationDelay=j*60+'ms';b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}});
 kutuYaz(`<b>${esc(yeni.w)}</b> — ${esc(yeni.m)}`);
 clearTimeout(mesajZ);
 if(kel.every(k=>k.ok)){mesajZ=setTimeout(bitti,650);return yeni}
 mesajZ=setTimeout(()=>{const s=kel.find(k=>!k.ok&&k.i>yeni.i)||kel.find(k=>!k.ok);if(s){sec(s.i,bosIlk(s),true);if(zoom){olc();kelimeyiGor();ortala(true)}}},2600);
 return yeni;
}
function hareket(dr,dc){
 if(!secH)return;let [r,c]=secH.split(',').map(Number);
 for(let n=0;n<20;n++){r+=dr;c+=dc;if(r<0||c<0||r>=L.R||c>=L.C)return;const h=hucre[r+','+c];if(h){const yon=dr?'d':'a';sec(h.ks.find(i=>kel[i].d===yon)??h.ks[0],r+','+c);return}}
}
function yonDegis(){if(!secH)return;const h=hucre[secH];if(h.ks.length>1)sec(h.ks.find(i=>i!==secK),secH)}
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return;
 if(e.target!==document.body&&e.target.id!=='icerik'&&!e.target.closest('.cengel-duzen'))return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key.length===1&&/\p{L}/u.test(e.key)){e.preventDefault();yaz(e.key.toLocaleUpperCase('tr-TR'));return}
 if(e.target!==gizli && e.target.closest('.seg,.eylem,#sorular,#boyut'))return;
 const m={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
 if(m){e.preventDefault();hareket(...m);return}
 if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();geri()}
 else if(e.key===' '){e.preventDefault();yonDegis()}
});
// telefon klavyesi: gizli alana gelen harfler
gizli.addEventListener('input',()=>{
 const v=gizli.value;
 if(v===''){geri()}
 else{const harf=[...v.replace(/\s/g,'')].pop();if(harf&&/\p{L}/u.test(harf))yaz(harf.toLocaleUpperCase('tr-TR'))}
 gizli.value=' ';
});
{
 const t=$('tepsi');let p0=0,s0=0,son=0;
 const uz=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
 const sNow=()=>parseFloat(tahta.style.getPropertyValue('--s'))||tabanS;
 t.addEventListener('touchstart',e=>{if(e.touches.length===2){p0=uz(e);s0=sNow();son=s0;}},{passive:true});
 t.addEventListener('touchmove',e=>{
  if(e.touches.length!==2||!p0)return;
  e.preventDefault();
  if(!document.body.classList.contains('kucuk-tahta'))return;
  const yeni=Math.max(tabanS,Math.min(ZMAX,s0*uz(e)/p0));
  if(Math.abs(yeni-son)<.5)return;
  const cx=(e.touches[0].clientX+e.touches[1].clientX)/2,cy=(e.touches[0].clientY+e.touches[1].clientY)/2;
  const tr=t.getBoundingClientRect(),hr=tahta.getBoundingClientRect(),oran=yeni/son;
  const rx=cx-tr.left,dy=(cy-hr.top)*(oran-1);
  ozelS=yeni;olc();
  t.scrollLeft=(t.scrollLeft+rx)*oran-rx;
  window.scrollBy(0,dy);
  son=yeni;
 },{passive:false});
 const bit=e=>{if(p0&&e.touches.length<2){p0=0;if(ozelS!==null&&ozelS<=tabanS+2)kucult();}};
 t.addEventListener('touchend',bit);t.addEventListener('touchcancel',bit);
}
$('bHarf').onclick=()=>{
 if(secK<0)return;
 if(!hak()){clearTimeout(mesajZ);const kt=$('kutu');kt.classList.remove('ok');kt.classList.add('uyari');$('kno').textContent='!';$('ktx').textContent='Bu seviyede harf hakkın bitti. Kendin bulabilirsin!';mesajZ=setTimeout(kutuYaz,3000);return}
 if(kel[secK].ok){const s=kel.find(k=>!k.ok);if(!s)return;sec(s.i,bosIlk(s),true)}
 const k=kel[secK];
 const hedef=[secH,...k.hs.map(x=>x.join(','))].find(key=>key&&k.hs.some(x=>x.join(',')===key)&&hucre[key].v!==hucre[key].ch);
 if(!hedef)return;
 (kayit.h??={})[lv]=((kayit.h[lv])||0)+1;sakla();
 secH=hedef;yaz(hucre[hedef].ch,true);
};

$('bSil').onclick=e=>{
 const bt=$('bSil');if(Date.now()-silOnay>3000){silOnay=Date.now();bt.textContent='Emin misin?';setTimeout(()=>bt.textContent='Sıfırla',3000);return}
 silOnay=0;kayit.v[lv]={};(kayit.h??={})[lv]=0;sakla();bt.textContent='Sıfırla';kur(lv);
};
$('seg').innerHTML=[1,2,3].map(n=>`<button type="button" data-n="${n}" aria-pressed="false" aria-label="${n}. Seviye">${n}<span class="uz">. Seviye</span></button>`).join('');
$('seg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)kur(+b.dataset.n)});
$('pYildiz').innerHTML=YILDIZ(1)+YILDIZ(1)+YILDIZ(1);
function konfeti(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const r=['#E5232B','#FFC94A','#0A8F9A','#2A9C5F','#1D5FBF','#9C1C8C'];
 for(let i=0;i<70;i++){const d=document.createElement('div');d.className='konfeti';d.style.left=Math.random()*100+'vw';d.style.background=r[i%r.length];d.style.animationDuration=(2+Math.random()*1.8)+'s';d.style.animationDelay=Math.random()*.6+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),4500)}
}
function bitti(){
 window.OyunSes?.efekt('bitis');
 $('pTx').textContent=lv<3?`${lv}. seviyedeki ${kel.length} kelimenin hepsini buldun${hak()?`, üstelik ${hak()} harf hakkın hâlâ duruyor`:''}. Sırada daha uzun kelimeler var!`:'Son seviyenin bütün kelimelerini buldun!';
 $('pSonraki').style.display=lv<3?'':'none';
 $('perde').showModal();konfeti();$(lv<3?'pSonraki':'pKapat').focus();
}
function kapat(){$('perde').close();}
$('pKapat').onclick=kapat;
$('pSonraki').onclick=()=>{kapat();kur(lv+1);window.scrollTo({top:0,behavior:'smooth'})};
const ro=new ResizeObserver(olc);
ro.observe($('tepsi'));
window.addEventListener('resize',olc);
kur(kayit.lv||1);
})();
