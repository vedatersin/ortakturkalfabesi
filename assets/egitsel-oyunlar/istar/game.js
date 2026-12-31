import * as loom from './weave.js?v=8'
import {makeAlphabet} from './alphabet.js'
import {fabric,yarn} from './wool.js'
import {lines} from './lines.js'
import {W,H,colors,dyes,mark,blank} from './designs.js'

const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const app=$('#app'), content=$('#content'), ui=$('#system'), overlay=$('#overlay'), guide=$('#guide'), cloth=$('#cloth'), movie=$('#film'), ctx=guide.getContext('2d')
const names={bilge:'Bilge',hakan:'Hakan'}
const route=new URLSearchParams(location.search)
const embedded=window.self!==window.top
const platform='../../../uygulamalar/index.html#istar'
const pict={
  back:'M21 12H3m7-7-7 7 7 7',play:'M6 3 21 12 6 21Z',next:'M5 3 18 12 5 21Z M20 3v18',pause:'M8 4v16M16 4v16',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',close:'M4 4l16 16M4 20 20 4',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M5 9h4m6 0h4M5 13h4m6 0h4',
  loom:'M3 4h18v16H3zM6 2v20m12-20v20M9 4v8m3-8v8m3-8v8M6 16l3-3 3 3 3-3 3 3',
  beats:'M3 9h18v5H3zM6 9V6q6-4 12 0v3M4 14v6m4-6v6m4-6v6m4-6v6m4-6v6',
  undo:'M3 10l6-6m-6 6 6 6m-6-6h12q7 0 6 6t-6 5h-3', mirror:'M12 2v20M8 5 2 17h6Zm8 0 6 12h-6Z',
  erase:'M3 12l10-10 8 8-10 10H8l-5-5zM8 7l9 9m-7 4h12',pattern:'M2 2h8v8H2zM14 2h8v8h-8zM2 14h8v8H2zM14 14h8v8h-8z',
  brush:'M5 17 18 2l4 4L8 20l-6 2zM5 17l3 3',save:'M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5',star:'M12 2l3 5 6-1-2 6 3 5-6 1-4 4-4-4-6-1 3-5-2-6 6 1Z',
  horn:'M4 6h4v4H3V4h6l3 5 3-5h6v6h-5V6h4M12 9v6l-5 5m5-5 5 5',water:'M1 12 7 5l10 12 6-7M1 17l6-7 10 12 6-7',
  turn:'M20 10a8 8 0 1 0-2 8M20 3v7h-7',help:'M8 8a4 4 0 1 1 6 3.5Q12 13 12 15m0 4h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0'
}
const icon=n=>n?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+pict[n]+'"/></svg>':''
function btn(id,label,p='',css='leather',other=''){return '<button class="'+css+'" data-act="'+id+'" '+other+'>'+icon(p)+label+'</button>'}
const disc=(id,title,p)=>btn(id,'',p,'disc','aria-label="'+title+'" title="'+title+'"')
function read(k,fallback){try{return JSON.parse(localStorage.getItem('istar3.'+k))??fallback}catch{return fallback}}
function store(k,v){try{localStorage.setItem('istar3.'+k,JSON.stringify(v))}catch{toast('Tarayıcı bu oturumu kaydedemedi.')}}
let muted=read('muted',false), save=read('loom',null), freeRows=read('rug',blank()), undo=[],mirror=false,tool='brush'
let screen='',color=1,drag=null,point=null,activeFilm=null
let voice=null,audioCtx,toastId,modalClose=null,turns=0,braids=0,book=null
const motifs=['water','horn','star'],titles=['Su yolu','Koçboynuzu','Yıldız']
const link={
  sound,speak,quiet,toast,sheet,close:closeSheet,book:listen,editor:free,
  letters:()=>abc.gallery(),reward:i=>abc.reward(i),
  persist(value,loose){if(Number.isInteger(value.letter))return abc.persist(value)
    if(loose)store('loose',value);else{save=value;store('loom',save)}},
  ram,star:starPuzzle,finish:braid,saveCard(rows){preview(rows)}
}
const abc=makeAlphabet({read,store,display,sheet,btn,icon,
  enter:state=>loom.enter(link,state,true),
  saveCard:(rows,pair)=>preview(rows,pair)
})
function work(loose=false,voice='',custom=null){
  display('loom')
  loom.enter(link,loose?read('loose',null):save,loose,voice,custom)
}
function toast(t){let n=$('#notice');n.textContent=t;n.classList.toggle('on',!!t);clearTimeout(toastId);toastId=setTimeout(()=>n.classList.remove('on'),2600)}
function sound(beat=false){
  if(muted||!window.AudioContext)return
  try{
    const a=audioCtx??=new AudioContext()
    if(a.state==='suspended')a.resume()
    const b=a.createBuffer(1,Math.floor(a.sampleRate*(beat ? .26 : .11)),a.sampleRate),s=b.getChannelData(0)
    let prev=0
    for(let i=0;i<s.length;i++){
      let t=i/a.sampleRate
      prev=.71*prev+.29*(Math.random()*2-1)
      s[i]=beat?(.36*Math.sin(913*t)+.12*Math.cos(2230*t)+prev*.36)*Math.exp(-29*t)+prev*.3*Math.exp(-Math.abs(t-.097)*70):prev*.13*Math.sin(Math.PI*i/s.length)
    }
    let src=a.createBufferSource();src.buffer=b;src.connect(a.destination);src.start()
  }catch{}
}
function quiet(){if(voice){voice.pause();voice.ontimeupdate=voice.onended=null;voice=null}all('#sub').forEach(el=>el.replaceChildren())}
// Natural pauses in the recorded lines. A fast first pass should not
// cut Bilge off halfway through a word or leave stale instructions.
const pauses={first:[1.57,3.9,7.17,9.49],firstbeat:[1.4,3.2],waterdone:[1.9,4.91]}
function speak(key){
  if(key==='firstbeat'&&voice?.line==='first'&&!voice.paused){
    voice.handoff=pauses.first.find(t=>t>=voice.currentTime)
    if(voice.handoff)return
  }
  quiet()
  const [who,words]=lines[key],a=voice=new Audio('ses/'+key+'.mp3')
  a.line=key;a.muted=muted
  const parts=words.match(/[^.!?]+[.!?]+[”]?/g)||[words]
  let last=''
  a.ontimeupdate=()=>{
    if(!$('#sub')||a!==voice||!a.duration)return
    const now=a.currentTime,phase=$('#studio').dataset.phase
    if(a.handoff&&now>=a.handoff){
      quiet()
      if(phase==='beat'&&$('#studio').dataset.busy==='false')speak('firstbeat')
      return
    }
    if(key==='first'&&(now>=9.49||(now>=7.17&&now<7.58&&phase!=='pick')))return quiet()
    let t=words.length*now/a.duration
    const item=pauses[key]?parts[pauses[key].filter(time=>time<=now).length]:parts.find(p=>(t-=p.length)<0)||parts.at(-1)
    if(last!==item){last=item;$('#sub').innerHTML=btn('quiet','<b>'+names[who]+'</b> · '+item.trim(),'','','title="Anlatımı kapat"')}
  }
  a.onended=()=>{if(a===voice)quiet()}
  a.play().catch(()=>{if(a===voice&&$('#sub'))$('#sub').textContent=parts[0]})
}
function nav(){
  let home=screen==='home', film=screen==='film'
  ui.innerHTML=(home?(embedded?'':'<a class="platform" href="'+platform+'">'+icon('back')+'Keşfet ve Oyna</a>'):btn('home','ISTAR','back','platform'))+
    '<span class="push"></span>'+(home?disc('welcome','Nasıl oynanır?','help'):'')+(film?disc('pause','Duraklat veya oynat',movie.paused?'play':'pause'):'')+
    disc('sound',muted?'Sesi aç':'Sesi kapat',muted?'mute':'sound')+(!embedded&&document.fullscreenEnabled?disc('full','Tam ekran','full'):'')+(film?btn('skip','Geç','next','platform'):'')
}
function closeSheet(){
  overlay.hidden=true;overlay.replaceChildren();modalClose=null
  $('#studio').inert=$('#stage').inert=ui.inert=false
}
function sheet(html,onClose=closeSheet){
  overlay.innerHTML='<section class="sheet" role="dialog" aria-modal="true">'+html+'</section>'
  modalClose=onClose;overlay.hidden=false;overlay.scrollTop=0;$('#studio').inert=$('#stage').inert=ui.inert=true
  overlay.querySelector('button')?.focus({preventScroll:true})
}
function display(s,html=''){
  quiet();closeSheet();toast('');drag=point=null;loom.leave();$('#loomHud').replaceChildren()
  $('#surface').inert=s!=='free'
  activeFilm=null;movie.onended=movie.ontimeupdate=movie.onerror=null;movie.pause();$('#player').hidden=s!=='film'
  screen=app.dataset.screen=s;content.innerHTML=html;nav()
}
function home(){
  const resumeLabel=save?.scene==='end'?'Kilimini gör':'Dokumaya devam et'
  const title=save?resumeLabel:'Dokumaya başla'
  const extras='<div class="replay">'+btn('book','Motif defteri','book','')+
    (save?btn('replay','Baştan oyna','undo',''):'')+'</div>'
  display('home',`
    <div class="coverScene">
      <picture>
        <source media="(max-aspect-ratio: 4/5)" srcset="assets/istar-dikey.webp?v=7">
        <img src="assets/istar-tezgah.webp?v=7" alt="Bilge ıstarın sol dikmesini tutuyor. Hakan elinde kirkit, sağ dikmeye yaslanmış. Yavru kedi kırmızı ipe uzanıyor." fetchpriority="high" draggable="false">
      </picture>
      <h1 class="inscription"><button type="button" data-act="istar" aria-describedby="loomWord" title="Istar ne demek?"><span>ISTAR</span></button></h1>
      <span id="loomWord" hidden>Bu ahşap kilim tezgâhına ıstar denir.</span>
    </div>
    <div class="coverMenu">
      ${btn(save?'continue':'start','<canvas width="240" height="240" aria-hidden="true"></canvas><span>'+title+'</span>'+icon('play'),'','start')}
      <div class="hmenu">${btn('free','Serbest dokuma','loom','')}${btn('tale','Masalı izle','play','')}</div>
      ${extras}
    </div>
    <div id="sub" aria-live="polite"></div>`)
  yarn($('.start canvas'),'#b92428')
}
function opening(){
  display('film')
  loom.warm().catch(()=>{})
  activeFilm='giris'
  $('#filmLine').style.width='0'
  movie.src='video/giris.mp4?v=8'
  movie.poster='assets/giris.jpg?v=8'
  movie.muted=muted
  $('#playMovie').hidden=true
  movie.ontimeupdate=()=>{$('#filmLine').style.width=(100*movie.currentTime/(movie.duration||1))+'%'}
  movie.onended=advanceFilm
  movie.onerror=advanceFilm
  movie.play().catch(()=>{if(activeFilm)$('#playMovie').hidden=false})
}
function advanceFilm(){
  if(!activeFilm)return
  save=null
  work(false,'first')
}
movie.onplay=movie.onpause=()=>{if(screen==='film'){$('#playMovie').hidden=!movie.paused;nav()}}
movie.onclick=()=>act('pause')
$('#playMovie').className='disc';$('#playMovie').innerHTML=icon('play');$('#playMovie').onclick=()=>act('pause')
function checkpoint(scene){if(save){save.scene=scene;store('loom',save)}}
function resume(){
  if(save.scene==='ram')ram()
  else if(save.scene==='star'){work();starPuzzle()}
  else if(save.scene==='braid'){work();braid()}
  else if(save.scene==='end')end()
  else work(false,'continue')
}
async function listen(k){
  quiet()
  try{
    const {openNotebook}=await import('./notebook.js?v=8')
    $('#studio').inert=$('#stage').inert=ui.inert=true
    book=openNotebook(k,()=>{book=null;$('#studio').inert=$('#stage').inert=ui.inert=false},muted)
  }catch{toast('Defter açılamadı. Bağlantını kontrol et.');$('#studio').inert=$('#stage').inert=ui.inert=false}
}

function basket(){
  return '<section class="shelf left"><h3>Yün sepeti</h3><div class="wools">'+colors.map((v,i)=>btn('pick'+i,'<canvas width="144" height="144"></canvas><b>'+(i+1)+'</b>','','swatch','aria-label="'+v+'" title="'+v+'"')).join('')+'</div><div class="swatchname"></div></section>'
}
function balls(){all('.swatch canvas').forEach((c,i)=>yarn(c,dyes[i]));wools()}
function wools(){
  all('.swatch').forEach((b,i)=>{b.setAttribute('aria-pressed',color===i)})
  $('.swatchname').textContent=colors[color]||'Yün seç'
}
function thumb(canvas,k,fringe=false){
  const mask=mark[k], width=19,height=13
  fabric(canvas,Array.from({length:height},(_,j)=>Array.from({length:width},(_,i)=>{
    let x=i-Math.floor((width-mask[0].length)/2),y=j-Math.floor((height-mask.length)/2)
    return mask[y]?.[x]==='#'?1:fringe&&(j===0||j===height-1)?3:k==='water'?2:k==='star'?5:0
  })),dyes,{fringe})
}
const cell=38,clamp=(n,l,h)=>Math.min(h,Math.max(l,n))
function draw(){
  fabric(cloth,freeRows,dyes);drawGuide()
}
function drawGuide(){
  ctx.clearRect(0,0,guide.width,guide.height)
  ctx.save()
  if(screen==='free'){
    if(mirror){ctx.strokeStyle='#fff8dfbb';ctx.lineWidth=3;ctx.setLineDash([16,18]);ctx.beginPath();ctx.moveTo(855,0);ctx.lineTo(855,1330);ctx.stroke();ctx.setLineDash([])}
    if(point){
      ctx.strokeStyle='#fff3cf';ctx.shadowBlur=8;ctx.shadowColor='black';ctx.lineWidth=3
      cells(point,(x,y)=>{ctx.fillStyle=(tool==='erase'?dyes[0]:dyes[color])+'bc';ctx.fillRect(x*cell,y*cell,cell,cell);ctx.strokeRect(x*cell,y*cell,cell,cell)})
    }
  }
  ctx.restore()
}
function ram(){
  display('ram','<div class="question"><img class="hornScene" src="defter/tale2.webp" alt="Kıvrık boynuzlu koç"><h2 aria-live="polite">Koçun boynuzlarına benzeyen motife dokun.</h2><div class="patches">'+motifs.map((k,i)=>btn(k,'<canvas width="450" height="295"></canvas><b>'+(i+1)+'</b>','','patch','aria-label="'+(i+1)+'. '+titles[i]+'"')).join('')+'</div></div>')
  all('.patch canvas').forEach((c,i)=>thumb(c,motifs[i]))
}
function starPuzzle(){
  checkpoint('star');turns=0
  const shard='<path d="M0 -86 -21 -50 0 -16 21 -50Z" stroke="#ead5ad" stroke-width="2"/>'
  const rays=Array.from({length:8},(_,i)=>'<g transform="rotate('+i*45+')" fill="'+(i===6?'none':i%2?'#356668':'#e4cba5')+'" stroke-dasharray="'+(i===6?'4 4':'none')+'">'+shard+'</g>').join('')
  const star='<svg viewBox="-102 -94 204 188" class="puzzle" aria-hidden="true">'+rays+
    '<g id="turn"><g transform="rotate(225)" fill="#cf3d2d">'+shard+'<path d="M0 -71 -12 -50 0 -29 12 -50Z" stroke="#fff1d3" stroke-dasharray="2 4" stroke-width="1.5" fill="none"/></g></g>'+
    '<path id="turnHint" d="M-74 46Q-85 36 -85 16M-93 24l8-9 9 8" stroke="#fff3d7" stroke-width="3.5"/><path d="M-14 0 0-14 14 0 0 14Z" fill="#f0d9b3" stroke="none"/></svg>'
  sheet('<div class="tiny">Üçüncü motif</div><h2>Yıldızı tamamla</h2><p id="puzzleHint" role="status">Yıldıza dokun. Kırmızı uç yerine otursun.</p>'+
    btn('rotate',star+'<span class="leather primary">'+icon('turn')+'Kırmızı ucu çevir</span>','','puzzleAction','aria-describedby="puzzleHint"'),home)
  speak('star')
}
function braid(){
  checkpoint('braid');braids=0
  sheet('<div class="tiny" id="braidCount"></div><h2>Saçağını ör</h2><p id="puzzleHint">İşaretli ipe dokun, ortaya gelsin.</p>'+
    btn('left','','','puzzleAction','aria-live="polite" aria-describedby="braidCount puzzleHint"'),home)
  braidStep();speak('finish')
}
function braidStep(){
  const control=$('.puzzleAction'),left=braids%2===0,done=braids===3
  const order=[[0,1,2],[1,0,2],[1,2,0],[2,1,0]],colors=['#dc6a4c','#fff2cb','#59a9a1']
  const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches
  let strands=''
  // Draw the centre strand first so each outside strand crosses over it.
  for(let i=0;i<=Math.max(0,braids-1);i++)for(const col of [1,0,2]){
    const j=order[i][col],x=66+col*34,y=12+i*31
    const tail=30+col*70,loose='M'+x+' '+y+' Q'+x+' '+(y+30)+' '+tail+' 130 Q'+tail+' 130 '+tail+' 130'
    let path=loose,motion=''
    if(braids){
      const next=order[i+1].indexOf(j),nx=66+next*34,ny=y+31,last=i===braids-1
      path='M'+x+' '+y+' Q'+x+' '+(y+14)+' '+nx+' '+ny
      if(last){
        path+=' Q'+nx+' '+(ny+12)+' '+(done?nx:30+next*70)+' 130'
        if(animate)motion='<animate attributeName="d" from="'+loose+'" to="'+path+'" dur=".38s" fill="freeze"/>'
      }
    }
    strands+='<path d="'+path+'" stroke="'+colors[j]+'" stroke-width="15">'+motion+'</path>'+
      '<path d="'+path+'" stroke="#fff" stroke-width="4" opacity=".31" stroke-dasharray="1 4">'+motion+'</path>'
  }
  if(!done)strands+='<g class="braidHint" transform="'+(left?'translate(0 0)':'translate(200 0) scale(-1 1)')+'" stroke-width="3" stroke="#fff0d5"><circle cx="30" cy="130" r="16"/><path d="M53 130H80m-9-8 9 8-9 8"/></g>'
  $('#braidCount').textContent='Son dokunuş · '+Math.min(3,braids+1)+' / 3'
  control.dataset.act=left?'left':'right'
  control.innerHTML='<svg class="puzzle fringe" viewBox="0 0 200 150" aria-hidden="true">'+strands+'</svg>'+
    '<span class="leather primary">'+(done?'Saçağın hazır!':(left?'Sol':'Sağ')+' ipi ortaya al')+'</span>'
  if(done){
    control.disabled=true
    $('#puzzleHint').textContent='Üç ipi birbirine ördün.'
    checkpoint('end')
    setTimeout(()=>{if(control.isConnected)end()},animate?740:200)
  }
}
function end(){
  display('end','<div class="question"><h2>Kilimin hazır!</h2><canvas id="finishedRug" width="1452" height="1080" role="img" aria-label="Dokuduğun su yolu, koçboynuzu ve yıldız motifli kilim"></canvas><div class="actions">'+btn('preview','Kilim kartı','save','leather primary')+btn('inspect','Tezgâha bak','loom')+btn('tale','Masalı izle','play')+btn('free','Serbest dokuma','brush','leather alt')+'</div></div>')
  fabric($('#finishedRug'),(save?.rows||loom.guidedDesign()).slice().reverse(),dyes,{fringe:true})
  checkpoint('end')
}

function free(){
  color=1;tool='brush'
  display('free',basket()+'<section class="shelf right"><h3>Desenler</h3><div class="motifpick">'+['brush',...motifs].map((k,i)=>btn(k,'',k,'','aria-label="'+(['İplik',...titles][i])+'" title="'+(['İplik',...titles][i])+'"')).join('')+'</div>'+
    btn('mirror','Ayna','mirror','tool')+btn('undo','Geri al','undo','tool')+btn('erase','Sök','erase','tool')+btn('template','Zemin','pattern','tool')+btn('weaveOwn','3D doku','loom','tool strong')+btn('preview','Kartı gör','save','tool')+'</section>')
  balls();refreshTools();draw();speak('free')
}
function refreshTools(){
  all('.motifpick button, [data-act=erase]').forEach(b=>{const use=b.dataset.act===tool;b.classList.toggle('on',use);b.setAttribute('aria-pressed',use)})
  $('[data-act=mirror]').setAttribute('aria-pressed',mirror)
  $('[data-act=undo]').disabled=!undo.length
}
function remember(){undo.push(freeRows.map(r=>r.slice()));if(undo.length>60)undo.shift();refreshTools()}
function cells(p,op){
  const mask=mark[tool]||['#']
  mask.forEach((r,j)=>{
    for(let i=0;i<r.length;i++){
      const x=p.x+i-(r.length>>1),y=p.y+j-(mask.length>>1)
      if(r[i]==='#'&&x>=0&&y>=0&&x<W&&y<H){op(x,y);if(mirror)op(W-1-x,y)}
    }
  })
}
function paint(p){cells(p,(x,y)=>freeRows[y][x]=tool==='erase'?0:color)}
function template(){
  sheet('<div class="tiny">Serbest dokuma</div><h2>Zemini seç</h2><p>Yeni zemin mevcut desenin yerini alır. Geri al ile önceki desenine dönebilirsin.</p><div class="actions">'+['Kırmızı','Göbekli','Baklavalı'].map((v,i)=>btn('base'+i,'<canvas width="315" height="245"></canvas><span>'+v+'</span>','','sample')).join('')+'</div>'+btn('close','Vazgeç','back'))
  all('.sample canvas').forEach((c,i)=>fabric(c,blank(i),dyes))
}
function preview(rows=null,pair=''){
  const storyMode=screen==='end', title=pair?pair+' · Harf kilimim':storyMode?'Masal kilimi':'Benim kilimim'
  sheet('<canvas id="preview" width="1936" height="'+(storyMode||rows?1440:1690)+'"></canvas><div><span class="tiny">ISTAR · Dokuma defteri</span><h2>Kiliminin adı</h2><input placeholder="'+title+'" aria-label="Kiliminin adı" maxlength="32" autocomplete="off"><div class="actions">'+btn('download','Kartı indir','save','leather primary')+btn('close',storyMode?'Kilime dön':'Tezgâha dön','back')+'</div></div>')
  $('.sheet').classList.add('result')
  if(pair)$('#preview').dataset.pair=pair
  fabric($('#preview'),storyMode?(save?.rows||loom.guidedDesign()).slice().reverse():rows?Array.from({length:81},(_,j)=>rows[80-j]||Array(121).fill(-1)):freeRows,dyes,{fringe:true});if(storyMode)speak('name')
}
function download(){
  let a=document.createElement('a'), c=document.createElement('canvas'),r=$('#preview'), name=$('.sheet input').value.trim()||$('.sheet input').placeholder
  c.width=r.width+180;c.height=r.height+400
  let p=c.getContext('2d');p.fillStyle='#f4e6ca';p.fillRect(0,0,c.width,c.height)
  p.strokeStyle='#7a5544';p.lineWidth=3;p.strokeRect(35,35,c.width-70,c.height-70)
  p.fillStyle='#802121';p.textAlign='center';p.font='600 54px Fraunces, serif';p.fillText('I S T A R',c.width/2,125)
  p.shadowColor='#190a0866';p.shadowBlur=15;p.shadowOffsetY=6;p.drawImage(r,90,170);p.shadowColor='transparent'
  p.font='600 76px Fraunces, serif';p.fillStyle='#281a13';p.fillText(name,c.width/2,c.height-125,c.width-170)
  p.font='650 26px Manrope, sans-serif';p.fillText(r.dataset.pair?'ORTAK TÜRK ALFABESİ    ·    '+r.dataset.pair:screen==='end'?'SU YOLU    ·    KOÇBOYNUZU    ·    YILDIZ':'SERBEST DOKUMA',c.width/2,c.height-68)
  c.toBlob(b=>{if(!b)return toast('Kart hazırlanamadı.');const url=URL.createObjectURL(b);a.href=url;a.download='ISTAR - '+name+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)})
}
function pick(n){
  color=n
  if(screen==='free'&&tool==='erase'){tool='brush';refreshTools()}
  wools();drawGuide()
}
function pos(e){const b=guide.getBoundingClientRect();return {x:Math.floor((e.clientX-b.left)*W/b.width),y:Math.floor((e.clientY-b.top)*H/b.height)}}
guide.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  guide.setPointerCapture(e.pointerId);point=pos(e);drag={...point,sy:e.clientY,moved:false}
  if(screen==='free'){remember();paint(point);draw();sound()}

}
guide.onpointermove=e=>{
  if(!e.isPrimary)return
  const p=pos(e)
  if(p.x===point?.x&&p.y===point.y)return
  point=p
  if(!drag){if(screen==='free')drawGuide();return}
  drag.moved=true
  let n=Math.min(120,Math.max(Math.abs(p.x-drag.x),Math.abs(p.y-drag.y)))
  for(let i=1;i<=n;i++){
    let x=Math.round(drag.x+(p.x-drag.x)*i/n),y=Math.round(drag.y+(p.y-drag.y)*i/n)
    if(screen==='free'&&!mark[tool])paint({x,y})

  }
  if(screen==='free')draw()
  drag.x=p.x;drag.y=p.y
}
guide.onpointerup=guide.onpointercancel=guide.onlostpointercapture=()=>{
  if(!drag)return
  if(screen==='free')store('rug',freeRows)
  drag=null;point=null;drawGuide()
}
guide.onpointerleave=()=>{if(!drag&&screen==='free'){point=null;drawGuide()}}
function act(k){
  if(k==='home')return home()
  if(k==='full')return (document.fullscreenElement?document.exitFullscreen():app.requestFullscreen()).catch(()=>toast('Tam ekran bu tarayıcıda açılamadı.'))
  if(k==='sound'){
    muted=!muted;store('muted',muted);movie.muted=muted;if(voice)voice.muted=muted
    nav();if(!muted)sound();return
  }
  if(k==='pause')return movie.paused?movie.play().catch(()=>toast('Oynatmak için tekrar dokun.')):movie.pause()
  if(k==='skip')return advanceFilm()
  if(k==='quiet')return quiet()
  if(k==='close'){quiet();return closeSheet()}
  if(k==='istar')return toast($('#loomWord').textContent)
  if(k==='welcome')return sheet('<h2>Nasıl oynanır?</h2><ol class="tips"><li>Dokumaya başla ile işaretli yünü seç, mekiği geçir ve kirkitle sıkıştır.</li><li>Serbest dokumada kendi desenini oluşturabilir veya Harfler ile alfabe kilimlerini dokuyabilirsin.</li><li>Masalı izle ile Hakan ve Bilge’yi dinle. Motif defterinde desenleri incele.</li></ol>'+btn('close','Anladım','next','leather primary'))
  if(k==='start')return opening()
  if(k==='letters')return abc.gallery()
  if(k==='weaveLetter')return abc.begin()
  if(k==='againLetter')return abc.begin(undefined,true)
  if(k==='letterCard')return abc.card()
  if(k==='continue')return resume()
  if(k==='replay')return sheet('<h2>Yeni kilime başla</h2><p>Önceki kilimin yerine yeni bir kilime başlarsın. Serbest dokuman ve harflerin saklanır.</p><div class="actions">'+btn('close','Vazgeç')+btn('start','Baştan oyna','play','leather primary')+'</div>')
  if(k==='book'||k==='tale')return listen(k==='book'?'pattern':'tale')
  if(k==='free')return work(true)
  if(k==='inspect')return work()
  if(k==='weaveOwn'){
    const plan=Array.from({length:81},(_,j)=>Array.from({length:121},(_,i)=>freeRows[H-1-Math.floor(j*H/81)][Math.floor(i*W/121)]))
    return work(true,'',plan)
  }
  if(k==='preview')return preview()
  if(k==='download')return download()
  if(k.startsWith('pick'))return pick(Number(k.slice(-1)))
  if(k==='rotate'){
    turns=1
    $('#turn').style.transform='rotate(45deg)'
    $('#turnHint').remove()
    $('#puzzleHint').textContent='Sekiz uç da yerinde. Sıra dokumada!'
    $('.puzzleAction').dataset.act='fit'
    $('.puzzleAction span').innerHTML=icon('loom')+'Yıldızı doku'
    return
  }
  if(k==='fit'){
    if(!turns)return
    checkpoint('weave');return work(false,'weavestar')
  }
  if(k==='left'||k==='right'){
    if(k!==(braids%2?'right':'left')||braids>=3)return
    ++braids
    return braidStep()
  }
  if(screen==='ram'){
    if(k==='horn')return work(false,'horn')
    const horn=$('.patch[data-act=horn]')
    if(!horn.classList.contains('hint'))speak('choice')
    $('.question h2').textContent='İki kıvrım ortadaki desende. Ona dokun.'
    horn.classList.add('hint');horn.focus({preventScroll:true})
    return
  }
  if(screen!=='free')return
  if(['brush','erase',...motifs].includes(k))tool=k
  if(k==='mirror'){mirror=!mirror;if(mirror)speak('mirror');else quiet()}
  if(k==='undo'&&undo.length){freeRows=undo.pop();store('rug',freeRows)}
  if(k==='template')return template()
  if(k.startsWith('base')){remember();freeRows=blank(Number(k.at(-1)));store('rug',freeRows);closeSheet()}
  refreshTools();draw()
}
app.addEventListener('click',e=>{
  let b=e.target.closest('[data-act]')
  if(!b||b.disabled||b.closest('#defter'))return
  if(!['sound','skip','pause','quiet'].includes(b.dataset.act))sound()
  act(b.dataset.act)
})
document.addEventListener('keydown',e=>{
  if(book||e.ctrlKey||e.altKey||e.metaKey)return
  let k=e.key
  if(e.key==='Escape'){if(modalClose){quiet();modalClose()}else if(screen!=='home')home();return}
  if(modalClose||e.target.tagName==='INPUT')return
  if(k===' '&&(e.target.tagName==='BUTTON'||e.target.tagName==='A'))return
  if(screen==='film'&&k===' '){e.preventDefault();act('pause');return}
  if(screen==='ram'&&/^[123]$/.test(k))return act(motifs[+k-1])
  if(screen!=='free')return
  if(/^[1-8]$/.test(k)){pick(+k-1);guide.focus();return}
  if(screen==='free'&&(k.startsWith('Arrow')||k===' ')){
    e.preventDefault();guide.focus();point??={x:22,y:17}
    point.x=clamp(point.x+(k==='ArrowRight')-(k==='ArrowLeft'),0,W-1)
    point.y=clamp(point.y+(k==='ArrowDown')-(k==='ArrowUp'),0,H-1)
    if(k===' '){remember();paint(point);store('rug',freeRows);sound()}
    draw()
  }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){movie.pause();quiet()}})
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(let i=0;i<32;i++){
    let d=document.createElement('i'),r=Math.random()*2+1
    d.style.cssText='width:'+r+'px;height:'+r+'px;left:'+Math.random()*100+'%;top:'+Math.random()*120+'%;animation-delay:-'+Math.random()*12+'s;animation-duration:'+(6+Math.random()*10)+'s'
    $('#dust').append(d)
  }
}
home()
if(route.has('masal'))listen('tale')
else if(route.has('alfabe'))abc.gallery()
