import * as loom from './weave.js?v=istar12'
import {makeAlphabet} from './alphabet.js?v=istar12'
import {alphabet} from './letters.js?v=istar11'
import {fabric} from './wool.js?v=istar12'
import {ROWS,COLS} from './kilim.js?v=istar11'
import {dyes} from './designs.js?v=istar11'
import {makeSound} from './ses.js?v=istar11'

const $=q=>document.querySelector(q)
const app=$('#app'), content=$('#content'), ui=$('#system'), overlay=$('#overlay')
const route=new URLSearchParams(location.search)
const embedded=window.self!==window.top
const platform='../../../uygulamalar/index.html#istar'
const pict={
  settings:'M3 6h4m4 0h10M7 4v4h4V4ZM3 12h10m4 0h4M13 10v4h4v-4ZM3 18h4m4 0h10M7 16v4h4v-4Z',
  back:'M21 12H3m7-7-7 7 7 7',
  play:'M6 3 21 12 6 21Z',
  next:'M5 3 18 12 5 21Z M20 3v18',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  loom:'M3 4h18v16H3zM6 2v20m12-20v20M9 4v8m3-8v8m3-8v8M6 16l3-3 3 3 3-3 3 3',
  undo:'M3 10l6-6m-6 6 6 6m-6-6h12q7 0 6 6t-6 5h-3',
  pattern:'M2 2h8v8H2zM14 2h8v8h-8zM2 14h8v8H2zM14 14h8v8h-8z',
  save:'M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5',
  star:'M12 1 15.3 4.4H19.6V8.7L23 12 19.6 15.3V19.6H15.3L12 23 8.7 19.6H4.4V15.3L1 12 4.4 8.7V4.4H8.7ZM12 6 18 12 12 18 6 12ZM12 10 14 12 12 14 10 12Z',
  turn:'M20 10a8 8 0 1 0-2 8M20 3v7h-7',
  help:'M8 8a4 4 0 1 1 6 3.5Q12 13 12 15m0 4h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0'
}
const icon=n=>n?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+pict[n]+'"/></svg>':''
function btn(id,label,p='',css='leather',other=''){return '<button class="'+css+'" data-act="'+id+'" '+other+'>'+icon(p)+label+'</button>'}
const disc=(id,title,p)=>btn(id,'',p,'disc','aria-label="'+title+'" title="'+title+'"')
function read(k,fallback){try{return JSON.parse(localStorage.getItem('istar3.'+k))??fallback}catch{return fallback}}
function store(k,v){try{localStorage.setItem('istar3.'+k,JSON.stringify(v))}catch{toast('Tarayıcı bu oturumu kaydedemedi.')}}

const levels=[
  ['easy','Kolay','Dokumayı başlat. Mekik her sırada yön değiştirir, kirkit ipi kendisi sıkıştırır. İstediğin an duraklatabilirsin.'],
  ['medium','Orta','Mekiği geçirince dokuz sıra peş peşe dokunur. Her bloktan sonra kirkiti aşağı çek ya da Sıkıştır’a dokun.'],
  ['hard','Zor','Her sırada mekiği sen geçir, sonra kirkiti indir. Altın aralığı yakalayarak seri yap. Kaçırsan da ilmeğin yerinde kalır.']
]
let level=levels.find(([key])=>key===read('difficulty','easy'))||levels[0]
const difficulty=()=>level[0]
let muted=read('muted',false),screen='',toastId,modalClose,focusBefore
const audio=makeSound({muted:()=>muted,screen:()=>screen})
const link={
  effect,quiet,toast,sheet,close:closeSheet,settings,difficulty,pronounce,saveCard,
  persist:state=>abc.persist(state),book:()=>abc.motifs(),letters:()=>abc.gallery(),
  reward:i=>abc.reward(i),finish:()=>abc.motifReward()
}
const abc=makeAlphabet({read,store,display,sheet,btn,icon,saveCard,pronounce,narrate,quiet,difficulty,
  speaking:()=>audio.speaking(),
  enter:state=>loom.enter(link,state,Number.isInteger(state.letter))
})

function toast(t){let n=$('#notice');n.textContent=t;n.classList.toggle('on',!!t);clearTimeout(toastId);toastId=setTimeout(()=>n.classList.remove('on'),2600)}
function effect(kind){audio.effect(kind)}
function quiet(){audio.quiet()}
function narrate(names,step){audio.narrate(names,step)}
function pronounce(i,requested=false){
  quiet()
  if(muted){
    if(requested)toast('Dinlemek için önce sesi aç.')
    return
  }
  if(document.hidden||!alphabet[i])return
  const prompt='Harf sesini dinlemek için hoparlöre dokun.'
  audio.play('ses/harf/'+String(i+1).padStart(2,'0')+'.mp3?v=istar11').then(current=>{
    if(current&&$('#notice').textContent===prompt)toast('')
  }).catch(error=>{
    // Doğrudan alfabe bağlantısında tarayıcı ilk dokunuşu bekleyebilir.
    if(error.name==='NotAllowedError'&&!requested)return
    toast(prompt)
  })
}
function nav(){
  const isHome=screen==='home'
  const back=isHome?(embedded?'':'<a class="platform" href="'+platform+'">'+icon('back')+'Keşfet ve Oyna</a>'):
    btn('home','ISTAR','back','platform','aria-label="ISTAR ana menüsü"')
  ui.innerHTML=back+'<span class="push"></span>'+
    (isHome?disc('welcome','Nasıl oynanır?','help'):disc('settings','Ayarlar','settings'))+
    disc('sound',muted?'Sesi aç':'Sesi kapat',muted?'mute':'sound')+
    (!embedded&&document.fullscreenEnabled?disc('full','Tam ekran','full'):'')
}
function closeSheet(){
  quiet()
  overlay.hidden=true
  overlay.replaceChildren()
  modalClose=null
  $('#studio').inert=$('#stage').inert=ui.inert=false
  focusBefore?.focus({preventScroll:true})
  focusBefore=null
}
function sheet(html,onClose=closeSheet){
  if(overlay.hidden)focusBefore=document.activeElement
  quiet()
  if(screen==='loom')loom.pause()
  overlay.innerHTML='<section class="sheet" role="dialog" aria-modal="true">'+html+'</section>'
  const title=overlay.querySelector('h2')
  if(title){
    title.id='sheetTitle'
    $('.sheet').setAttribute('aria-labelledby',title.id)
  }
  modalClose=onClose
  overlay.hidden=false
  overlay.scrollTop=0
  $('#studio').inert=$('#stage').inert=ui.inert=true
  overlay.querySelector('button:not([hidden]),input')?.focus({preventScroll:true})
}
function display(s,html=''){
  abc.leave()
  closeSheet()
  toast('')
  loom.leave()
  $('#loomHud').replaceChildren()
  screen=app.dataset.screen=s
  audio.level()
  content.innerHTML=html
  nav()
}
function home(){
  display('home',`
    <div class="coverScene">
      <picture>
        <source media="(max-aspect-ratio: 3/5)" srcset="assets/istar-telefon.webp?v=istar11">
        <source media="(max-aspect-ratio: 11/10)" srcset="assets/istar-dikey.webp?v=istar11">
        <img src="assets/istar-tezgah.webp?v=istar11" alt="Bilge elinde yün yumağı, Hakan ise kirkitle ahşap tezgâhın iki yanında." fetchpriority="high" draggable="false">
      </picture>
      <h1 class="inscription"><button data-act="istar" title="Istar ne demek?"><span>ISTAR</span></button></h1>
      <div class="coverMenu">
        ${btn('letters','<span aria-hidden="true" class="sampleLetter">Əə</span><span>Ortak Türk<br class="wrap"> Alfabesi’ni Doku</span>'+icon('play'),'','woven letterPlay')}
        ${btn('motifs','<span class="sampleMotif">'+icon('star')+'</span><span>Motif Doku</span>'+icon('play'),'','woven motifPlay')}
        ${btn('settings','Ayarlar <b>'+level[1]+'</b>','settings','levelPlay')}
      </div>
    </div>`)
}

const steps=[
  'Bir harf ya da motif seç. Tanıtımı izle ya da geç, sonra dokumaya başla.',
  'Mekiği kaydır. Mekik, renkli ipi dikey ipliklerin arasından geçirir.',
  'Kirkiti aşağı çek. Kirkit, tarak gibi dişleriyle ipi sıkıştırır.',
  'Bütün sıraları doku, kilimini tamamla ve kartını indir!'
]
const stepNames=steps.map((_,i)=>'nasil_istar_'+(i+1))
function help(){
  sheet(`<h2>Nasıl oynanır?</h2>
    <ol class="steps">${steps.map(text=>'<li>'+text+'</li>').join('')}</ol>
    <p class="steps-note">Sürükleyebilir, düğmeye dokunabilir ya da boşluk tuşunu kullanabilirsin. Hangi adımları kendin yapacağını Ayarlar’dan seç.</p>
    <div class="actions">${btn('hear','Dinle','sound','leather alt','hidden')}${btn('close','Anladım','next','leather primary')}</div>`)
  $('.sheet').classList.add('help')
  // Dört kayıt da eklenince Dinle düğmesi kendiliğinden görünür.
  audio.hasAll(stepNames).then(all=>{const b=$('.help [data-act=hear]');if(b)b.hidden=!all})
}
function readHelp(){
  if(muted)return toast('Dinlemek için önce sesi aç.')
  const mark=i=>overlay.querySelectorAll('.steps li').forEach((li,n)=>li.classList.toggle('on',n===i))
  narrate(stepNames,mark)
}

function settings(){
  sheet(`<h2>Ayarlar</h2>
    <fieldset class="modes">
      <legend>Dokuma zorluğu</legend>
      ${levels.map(([id,name,hint])=>`<label>
        <input type="radio" name="level" value="${id}" ${difficulty()===id?'checked':''}>
        <span><strong>${name}</strong>${hint}</span></label>`).join('')}
    </fieldset>
    <div class="actions">${btn('close','Vazgeç')}${btn('apply','Uygula','next','leather primary')}</div>`)
  $('.sheet').classList.add('prefs')
  $('.modes input:checked').focus({preventScroll:true})
  // Seçilen zorluğun açıklaması okunur.
  $('.modes').onchange=e=>narrate(['zorluk_'+e.target.value])
}

function saveCard(rows,pair=''){
  const title=pair?pair+' · Kilimim':'Benim kilimim'
  sheet(`<canvas id="preview" width="2160" height="1328"></canvas>
    <div><h2>Kiliminin adı</h2>
    <input placeholder="${title}" aria-label="Kiliminin adı" maxlength="32" autocomplete="off">
    <div class="actions">${btn('download','Kartı indir','save','leather primary')}${btn('close',screen==='loom'?'Tezgâha dön':'Seçime dön','back')}</div></div>`)
  $('.sheet').classList.add('result')
  $('#preview').dataset.legend=(alphabet.includes(pair)?'ORTAK TÜRK ALFABESİ':'KİLİM MOTİFLERİ')+'    ·    '+pair
  fabric($('#preview'),Array.from({length:ROWS},(_,j)=>rows[ROWS-1-j]||Array(COLS).fill(-1)),dyes,{fringe:true})
}
function download(){
  let a=document.createElement('a'), c=document.createElement('canvas'),r=$('#preview'), name=$('.sheet input').value.trim()||$('.sheet input').placeholder
  c.width=r.width+180;c.height=r.height+400
  let p=c.getContext('2d');p.fillStyle='#f4e6ca';p.fillRect(0,0,c.width,c.height)
  p.strokeStyle='#7a5544';p.lineWidth=3;p.strokeRect(35,35,c.width-70,c.height-70)
  p.fillStyle='#802121';p.textAlign='center';p.font='600 54px Fraunces, serif';p.fillText('I S T A R',c.width/2,125)
  p.shadowColor='#190a0866';p.shadowBlur=15;p.shadowOffsetY=6;p.drawImage(r,90,170);p.shadowColor='transparent'
  p.font='600 76px Fraunces, serif';p.fillStyle='#281a13';p.fillText(name,c.width/2,c.height-125,c.width-170)
  p.font='650 26px Manrope, sans-serif';p.fillText(r.dataset.legend,c.width/2,c.height-68)
  c.toBlob(b=>{if(!b)return toast('Kart hazırlanamadı.');const url=URL.createObjectURL(b);a.href=url;a.download='ISTAR - '+name+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)})
}
function act(k){
  if(k==='home')return home()
  if(k==='full')return (document.fullscreenElement?document.exitFullscreen():app.requestFullscreen()).catch(()=>toast('Tam ekran bu tarayıcıda açılamadı.'))
  if(k==='sound'){
    muted=!muted
    store('muted',muted)
    audio.refresh()
    if(!muted){toast('');effect()}
    nav()
    ui.querySelector('[data-act=sound]').focus({preventScroll:true})
    return
  }
  if(k==='close')return modalClose?modalClose():home()
  if(k==='settings')return settings()
  if(k==='apply'){
    level=levels.find(([key])=>key===$('.modes input:checked').value)
    store('difficulty',difficulty())
    closeSheet()
    if(screen==='loom')loom.refreshDifficulty()
    if(screen==='home')$('.levelPlay b').textContent=level[1]
    return
  }
  if(k==='istar'){
    toast('Kilim dokunan bu ahşap tezgâha ıstar denir.')
    return narrate(['istar_nedir'])
  }
  if(k==='welcome')return help()
  if(k==='hear')return readHelp()
  if(k==='letters')return abc.gallery(true)
  if(k==='motifs')return abc.motifs(true)
  if(k==='download')return download()
}
app.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]')
  if(!b||b.disabled)return
  if(b.dataset.act!=='sound')effect()
  act(b.dataset.act)
})
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented)return
  if(modalClose)act('close')
  else if(screen!=='home')home()
})
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(let i=0;i<32;i++){
    let d=document.createElement('i'),r=Math.random()*2+1
    d.style.cssText='width:'+r+'px;height:'+r+'px;left:'+Math.random()*100+'%;top:'+Math.random()*120+'%;animation-delay:-'+Math.random()*12+'s;animation-duration:'+(6+Math.random()*10)+'s'
    $('#dust').append(d)
  }
}
home()
if(route.has('alfabe'))abc.gallery(true)
else if(route.has('motif'))abc.motifs(true)
