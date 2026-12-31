import {pattern,COLS as N,ROWS as M} from './kilim.js'
import {yarn,fabric} from './wool.js'
import {colors,dyes} from './designs.js'

const plan=pattern()
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const paths={
 tools:'M4 6h16M4 12h16M4 18h16M9 4v4m7 2v4m-7 2v4',
 pass:'M1 12Q12-1 23 12Q12 25 1 12ZM8 9h8v6H8Z',
 pause:'M8 5v14m8-14v14',
 look:'M2 12Q12-2 22 12 12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 zoom:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6',
 reset:'M5 9A8 8 0 1 1 5 16M4 4v6h6',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M5 9h4m6 0h4',
 undo:'M4 10l5-5m-5 5 5 5m-5-5h10a5 5 0 0 1 0 10h-4',
 plan:'M4 3h16v18H4zM12 6l5 6-5 6-5-6zM12 11v2',
 beat:'M3 8h18v5H3zM7 8V5q5-4 10 0v3M4 13v7m4-7v7m4-7v7m4-7v7m4-7v7',
 help:'M8 8a4 4 0 1 1 6 3.5Q12 13 12 15m0 4h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 listen:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 back:'M21 12H3m7-7-7 7 7 7', next:'M3 12H21m-7-7 7 7-7 7',
 paint:'M5 17 18 2l4 4L8 20l-6 2zM5 17l3 3',done:'M4 11l6 6L21 5'
}
const svg=n=>paths[n]?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[n]+'"/></svg>':''
const button=(k,text,i=k,c='loom-action')=>'<button type="button" data-loom="'+k+'" class="'+c+'" title="'+text+'" aria-label="'+text+'">'+svg(i)+'<span>'+text+'</span></button>'
const makeActive=()=>Array(N).fill(-1)
const template=()=>({rows:[],count:0,selected:-1,active:makeActive(),scene:'weave',mode:'guided',sections:false,struck:0})
const target=()=>s.custom||plan
let api,s,loose=false,engine,load3d,gesture,enabled=false,serial=0,touches=new Map(),swipes=[],lastSound=0,signature=''
const index=()=>s.rows.length,done=()=>index()===M,ready=()=>s.count===N
const direction=()=>index()%2?-1:1
const col=(i=s.count)=>direction()===1?i:N-1-i
const chapter=()=>index()<12?0:index()<30?1:2
const manual=()=>s.mode==='hand'
const plain=()=>loose&&!s.custom
const lettering=()=>Number.isInteger(s.letter)
const assisted=()=>(!loose||lettering())&&!manual()&&!s.sections
const together=()=>assisted()&&!s.single
const chapterEnd=()=>[12,30,M][chapter()]
const nextStop=()=>lettering()? Math.min(M,(Math.floor(index()/9)+1)*9):Math.min(chapterEnd(),index()+6)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let tween,groupEnd=0
function cancelPass(){
 cancelAnimationFrame(tween)
 groupEnd=0
}
const dye=()=>plain()?s.selected:target()[index()]?.[col()]??-1
function span(){
  if(ready()||done()||plain()||!manual())return N
  let n=s.count+1
  while(n<N&&target()[index()][col(n)]===dye())n++
  return n
}
function persist(scene='weave'){
 s.scene=scene
 const {rows,active,count,selected,mode,custom,sections,struck,single}=s
 api.persist({rows,active,count,selected,mode,scene,custom,sections,struck,single,letter:s.letter},loose)
}
export function warm(){
  if(!load3d)load3d=import('./engine.js').then(m=>m.build()).catch(err=>{load3d=null;throw err})
  return load3d
}
export function leave(){
  serial++;enabled=false;gesture=null;touches.clear();cancelPass()
  engine?.stop()
  $('#studio').hidden=true
  $('#studio').dataset.ready='false'
}
export function current(){return s?.rows}
export function guidedDesign(){return plan}
export async function enter(callbacks,saved,free=false,voice='',custom=null){
 api=callbacks;loose=free;signature='';swipes=[]
 s={...template(),...saved,look:false,locked:false,tools:false}
 if(custom){s=template();s.custom=custom}
 const ticket=++serial
 const host=$('#studio')
 host.dataset.free=String(loose)
 host.dataset.letter=String(lettering())
 host.hidden=false;host.dataset.tools='false';host.dataset.drag='false';host.dataset.ready='false';host.dataset.view='play'
 $('#loomHud').innerHTML='<div class="loomTitle"><span id="loomChapter"></span><strong id="loomRows"></strong><canvas id="rowPattern" width="968" height="26" hidden aria-label="Sıradaki ipliklerin renkleri"></canvas><i><em></em></i></div>'+
  (loose&&!lettering()?button('letters','Ortak Türk Alfabesi’ni doku','pass','abc-invite'):'')+
  '<div class="skeins"><h3>Yün sepeti</h3><div class="skeinGrid">'+colors.map((label,i)=>'<button class="thread-ball" data-loom="dye'+i+'" aria-label="'+label+'" title="'+label+' · '+(i+1)+'"><canvas width="136" height="136"></canvas><b>'+(i+1)+'</b></button>').join('')+'</div><small id="hue"></small></div>'+
  '<div class="quickTools">'+button('tools','Araçlar')+button('help','Yardım')+'</div>'+
  '<div class="cameraTools">'+button('look','Bakış')+button('zoom','Yaklaş')+button('reset','Ortala')+'</div>'+
  '<div class="loomTools">'+button('plan',loose&&!lettering()?'Desen':'Örnek')+button('undo','Sök')+(loose?button('letters','Harfler','book'):button('book','Defter'))+button('help','Yardım','help','loom-action moreHelp')+button('tools','Kapat','back')+'</div>'+
  '<div class="cue"><button data-loom="listen" title="Anlatımı dinle" aria-label="Anlatımı dinle">'+svg('listen')+'</button><div class="nextMove"><div id="steps" aria-hidden="true"><span>1 · Yün</span><span>2 · Mekik</span><span>3 · Kirkit</span></div><span id="cueText" role="status"></span></div>'+
  button('choose','Yün seç','','press')+button('pass','Mekiği geçir','pass','press')+button('beat','Sıkıştır','beat','press')+button('stop','Durdur','pause','press')+button('finish',lettering()?'Kilimi gör':loose?'Kartı indir':'Saçağı ör','done','press')+'</div>'+
  '<div id="sub"></div>'
 if(lettering()){
   const sample=$('[data-loom="plan"]')
   sample.querySelector('svg').remove()
   sample.insertAdjacentHTML('afterbegin','<canvas class="abc-thumb" width="484" height="360" aria-hidden="true"></canvas>')
   fabric(sample.querySelector('canvas'),target().slice().reverse(),dyes,{fringe:true})
   $('[data-loom="listen"]').hidden=true
 }
 all('.thread-ball canvas').forEach((c,i)=>yarn(c,dyes[i]))
 $('#loomLoad').textContent='Tezgâh kuruluyor…'
 try{
   engine=await warm()
   if(ticket!==serial)return
   engine.reset();enabled=true;host.dataset.ready='true';host.dataset.free=String(loose)
   engine.canvas.oncontextmenu=e=>e.preventDefault()
   engine.canvas.onpointerdown=down;engine.canvas.onpointermove=move;engine.canvas.onpointerup=up;engine.canvas.onpointercancel=up;engine.canvas.onlostpointercapture=up
   engine.canvas.onwheel=e=>{e.preventDefault();if(!s.locked){engine.zoom(engine.scale*Math.exp(-e.deltaY*.0012));update()}}
   persist(['end','braid','star'].includes(saved?.scene)?saved.scene:'weave');update()
   if(voice==='first'&&!done())engine.arrive()
   if(voice&&!done())api.speak(voice)
 }catch(error){
   if(ticket!==serial)return
   console.error(error)
   $('#loomLoad').innerHTML='3D tezgâh açılamadı. WebGL 2 destekli bir tarayıcıda donanım hızlandırmayı kontrol et.'+button('retry','Yeniden dene','reset')
 }
}
function update(){
 s.limit=span()
 $('#studio').dataset.zone=index()<31?'lower':'upper'
 const required=dye(),distance=direction(),yes=ready(),complete=done()
 const label=lettering()?s.pair+' · Harf dokuma':plain()?'Serbest dokuma':loose?'Kendi desenim':['Su yolu','Koçboynuzu','Yıldız'][chapter()]

 const pick=!complete&&!yes&&(plain()?s.selected<0:required!==s.selected)
 const can=s.count||index()
 const key=[s.tools,s.single,groupEnd,s.sections,s.struck,manual()?(s.limit-s.count):0,s.look,complete,yes,s.selected,required,pick,s.mode,s.locked,index(),!!can,engine.scale>1.03].join('/')
 if(key!==signature){
   signature=key
   $('#studio').dataset.view=s.look?'look':complete?'done':'play'
   const host=$('#studio')
   host.dataset.phase=complete?'done':yes?'beat':pick?'pick':'shuttle'
   host.dataset.tools=String(!!s.tools||s.look||loose||manual()||s.sections)
   const invite=$('.abc-invite')
   if(invite)invite.hidden=s.look||s.locked||!plain()||!!can||s.selected>=0
   host.dataset.busy=String(!!s.locked)
   host.dataset.assist=String(assisted())
   $('#steps').hidden=s.look||complete||!!groupEnd
   all('#steps span').forEach((el,i)=>el.classList.toggle('now',i===(yes?2:pick?0:1)))
   $('#loomChapter').textContent=label
   $('#loomRows').textContent=complete?'81 sıra tamamlandı':(index()+1)+' / '+M+' sıra'
   $('#hue').textContent=colors[s.selected]||'Yün seç'
   const rail=$('#rowPattern')
   rail.hidden=!manual()||complete||plain()||s.look
   if(!rail.hidden){
     let pen=rail.getContext('2d')
     const row=target()[index()]
     pen.clearRect(0,0,968,26)
     for(let j=0;j<N;j++){
       const x=col(j)
       pen.fillStyle=dyes[row[x]]
       pen.globalAlpha=j<s.count ? .33 : 1
       pen.fillRect(x*8,3,8,20)
     }
     pen.globalAlpha=1
     if(!yes){
       pen.strokeStyle='#fff9ea';pen.lineWidth=3
       pen.strokeRect(Math.min(col(),col(s.limit-1))*8+1,2,8*(s.limit-s.count)-2,22)
     }
   }
   all('.thread-ball').forEach((b,i)=>{
     b.classList.toggle('want',pick&&required===i)
     b.setAttribute('aria-pressed',i===s.selected)
     b.disabled=complete||yes||s.locked
   })
   $('[data-loom="finish"]').hidden=!complete
   const choose=$('[data-loom="choose"]'),pass=$('[data-loom="pass"]'),strike=$('[data-loom="beat"]')
   choose.hidden=s.look||complete||!pick||plain()||!!groupEnd
   if(!choose.hidden){
     const name=colors[required]+' yünü seç'
     choose.querySelector('span').textContent=name
     choose.setAttribute('aria-label',name);choose.title=name
     if(!choose.querySelector('canvas'))choose.insertAdjacentHTML('afterbegin','<canvas width="96" height="96"></canvas>')
     yarn(choose.querySelector('canvas'),dyes[required])
   }
   pass.hidden=s.look||complete||yes||pick||!!groupEnd
   pass.disabled=!!s.locked
   strike.hidden=!yes||complete||s.look||!!groupEnd
   strike.disabled=!!s.locked
   $('[data-loom="stop"]').hidden=!groupEnd
   all('.loom-action').forEach(b=>b.disabled=!!s.locked)
   $('[data-loom="listen"]').disabled=!!s.locked
   $('[data-loom="undo"]').disabled=!can||s.locked
   $('[data-loom="zoom"]').setAttribute('aria-pressed',engine.scale>1.03)
   $('[data-loom="zoom"] span').textContent=engine.scale>1.03?'Uzaklaş':'Yaklaş'
   $('[data-loom="zoom"]').setAttribute('aria-label',engine.scale>1.03?'Uzaklaş':'Yaklaş')
   $('[data-loom="look"]').setAttribute('aria-pressed',!!s.look)
   $('[data-loom="look"] span').textContent=s.look?'Geri dön':'Bakış'
   $('#pinStart').dataset.dir=distance>0?'right':'left'
   $('#pinStart').textContent=distance>0?'›':'‹'
   $('#cueText').textContent=s.look?'Sürükleyerek tezgâhı çevir. Yakın planda kilimi kaydır.':
     complete?(lettering()?s.pair[0]+' harfi tamamlandı.':'Kilimin tamamını dokudun.'):
     groupEnd?(lettering()?'Dokunuyor · ':'Birlikte dokuyoruz · ')+(groupEnd-index())+' sıra kaldı':
     pick?(plain()?'Sepetten bir renk seç.':'İşaretli yumağa dokun.'):
     yes?(s.sections?'Kirkiti indir · '+(s.struck+1)+' / 5':together()?'Kirkiti indir. '+(nextStop()-index())+' sıra dokuyalım.':'Kirkiti aşağı çek veya dokun.'):
     manual()&&!plain()?(distance>0?'Sağa':'Sola')+' doğru '+(s.limit-s.count)+' çözgü ilerle.':
     (distance>0?'Sağa':'Sola')+' sürükle veya dokun.'
   $('#world').setAttribute('aria-label',$('#cueText').textContent+' Yün için 1–8, mekik için yön tuşları, kirkit için boşluk.')
 }
 $('.loomTitle em').style.width=((index()+s.count/N)/M*100)+'%'
 engine.change(s)
}
function color(n){
 if(s.locked||done()||ready())return
 if(!plain()&&n!==dye()){
   api.speak('yumak');api.toast(colors[dye()]+' yünü seç. Kesik çizgili yumağa dokun.');return
 }
 s.selected=n;api.sound();persist();update()
}
function canPass(){
 return s.selected>=0&&(plain()||s.selected===dye())
}
function extend(end){
 if(ready()||done())return
 if(!canPass())return
 let to=Math.min(span(),Math.round(end))
 if(to<=s.count)return
 const i=index()
 for(;s.count<to;s.count++){
   const x=col()
   s.active[x]=plain()?s.selected:target()[i][x]
 }
 // Guided mode follows the colour chart but never adds length to a pass.
 if(!plain()&&!manual())s.selected=ready()?s.active[col(N-1)]:dye()
 if(performance.now()-lastSound>94){api.sound();lastSound=performance.now()}
 if(ready()&&i===0&&!loose)api.speak('firstbeat')
 update()
}
// The same 121-thread pass is used by dragging, a tap and the helper.
// Advance on animation frames, so even the last fractional pass is drawn.
function glide(automatic=false){
 if(!enabled||s.locked||s.look||ready()||done()||!canPass())return
 const from=s.count,to=span(),ticket=serial
 const duration=reduced?90:automatic?(lettering()?155:355):Math.max(300,(lettering()?640:940)*(to-from)/N)
 if(!automatic)swipes.push(from)
 s.locked=true;gesture=null;update()
 const begin=performance.now()
 function tick(t){
   if(!enabled||ticket!==serial)return
   const u=clamp((t-begin)/duration,0,1)
   extend(from+(to-from)*(u*u*(3-2*u)))
   if(u<1){tween=requestAnimationFrame(tick);return}
   s.locked=false;persist();update()
   if(automatic&&groupEnd&&ready())beat(true)
 }
 tween=requestAnimationFrame(tick)
}
function beat(automatic=false){
 if(!enabled||s.look||s.locked||!ready()||done())return
 if(!automatic&&together()&&nextStop()>index()+1)groupEnd=nextStop()
 s.locked=true;gesture=null;update()
 engine.press(()=>api.sound(true),()=>{
   if(!enabled)return
   if(s.sections&&s.struck<4){
     s.struck++;s.locked=false;persist();update();return
   }
   s.struck=0
   s.rows.push(s.active);s.count=0;s.active=makeActive();s.locked=false;swipes=[]
   const j=index()
   if(j>=groupEnd||done())groupEnd=0
   if(!plain()&&!manual()&&!done())s.selected=dye()
   if(!loose&&(j===12||j===30))s.selected=-1
   persist();update()
   if(lettering()&&done()){
     api.reward(s.letter)
     return
   }
   if(!loose){
     if(j===12){persist('ram');api.ram();return}
     if(j===30){persist('star');api.star();return}
     if(j===1&&!together())api.speak('progress')
     if(j===6)api.speak('waterdone')
   }
   if(groupEnd)glide(true)
 },automatic)
}
function retract(){
 if(!enabled||s.locked)return
 if(s.struck){s.struck--;engine.drag(0,0);persist();update();return}
 if(s.count){
   const was=s.count
   const back=swipes.pop()??0
   for(let i=back;i<was;i++)s.active[col(i)]=-1
   s.count=back
 }else if(index()>0){s.rows.pop();s.active=makeActive();s.count=0}
 else return
 if(!plain())s.selected=dye()
 engine.drag(0,0);persist();update();api.sound()
}
function down(e){
 if(!enabled||s.locked||e.button===1)return
 const canvas=engine.canvas
 canvas.setPointerCapture(e.pointerId)
 const at={x:e.clientX,y:e.clientY}
 touches.set(e.pointerId,at)
 if(touches.size>=2){
   const [p,q]=[...touches.values()]
   if(gesture?.kind==='press')engine.drag(0,0)
   if(gesture?.kind==='pass')persist()
   $('#studio').dataset.drag='false'
   gesture={kind:'pinch',span:Math.hypot(p.x-q.x,p.y-q.y),initial:engine.scale};return
 }
 const p=engine.world(at.x,at.y)
 if(!p)return
 const inBand=Math.abs(p.y-engine.track)<.66
 const box=$('#pinStart').getBoundingClientRect()
 const nearPin=Math.abs(at.x-box.left-box.width/2)<36&&Math.abs(at.y-box.top-box.height/2)<74
 const comb=$('#pinBeat').getBoundingClientRect()
 const nearComb=Math.abs(at.x-comb.left-comb.width/2)<Math.min(150,canvas.clientWidth*.09+35)&&Math.abs(at.y-comb.top-comb.height/2)<53
 let kind='camera'
 if(!s.look&&!done()&&!e.shiftKey&&e.button===0){
   if(assisted()&&Math.abs(p.x)<5.35&&Math.abs(p.y)<3.6){
     if(!ready()&&!canPass()){api.toast('Önce işaretli yumağa dokun.');return}
     kind=ready()?'press':'pass'
   }
   else if(ready()&&(nearComb||p.y>engine.track-.45&&p.y<engine.track+1.6))kind='press'
   else if(!ready()&&(inBand||nearPin)){
     if(!canPass()){api.toast(plain()?'Önce yününü seç.':colors[dye()]+' yünü seç.');return}
     const x=direction()*(s.count*8/N-4)
     if(Math.abs(p.x-x)>1.05&&!nearPin){api.toast('Mekiği tut ve karşı kenara doğru çek.');return}
     kind='pass'
   }
 }
 $('#studio').dataset.drag=String(kind==='pass'||kind==='press')
 gesture={kind,...at,sx:at.x,sy:at.y,from:s.count,startX:p.x,startY:p.y,stop:s.limit,pan:engine.scale>1.04&&e.button!==2&&!e.shiftKey}
 canvas.focus({preventScroll:true})
}
function move(e){
 if(!enabled||!gesture||s.locked||!touches.has(e.pointerId))return
 const g=gesture,x=e.clientX,y=e.clientY
 touches.set(e.pointerId,{x,y})
 if(g.kind==='pinch'){
   const [a,b]=[...touches.values()]
   if(a&&b){engine.zoom(g.initial*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,g.span));update()}
   return
 }
 if(g.kind==='camera'){engine.orbit(x-g.x,y-g.y,g.pan)}
 else {
   const p=engine.world(x,y);if(!p)return
   if(g.kind==='press'){
     const d=clamp((g.startY-p.y)/.56,0,1)
     engine.drag(d*.87,s.sections?(s.struck-2)*1.6:p.x)
     if(d>.85||y-g.sy>Math.min(56,engine.canvas.clientHeight*.079)){beat();$('#studio').dataset.drag='false'}
   }else if(g.kind==='pass'){
     const sign=direction()
     const dist=(p.x-g.startX)*sign
     const remaining=4-sign*g.startX
     let t=clamp((g.from+dist/Math.max(.04,remaining)*(N-g.from))/N,0,1)
     if(t>.978||p.x*sign>=3.93)t=1
     if(manual()&&g.stop-g.from<=4&&dist>.09)t=g.stop/N
     if((p.x-g.startX)*sign>.015||s.count>g.from){
       extend(Math.min(g.stop,t*N))
       engine.shift((x-g.x)*.001)
     }
   }
 }
 g.x=x;g.y=y
}
function up(e){
 if(!touches.has(e.pointerId))return
 touches.delete(e.pointerId)
 const g=gesture
 gesture=null;$('#studio').dataset.drag='false'
 if(!g)return
 const tap=e.type==='pointerup'&&Math.hypot(g.sx-e.clientX,g.sy-e.clientY)<14
 if(g.kind==='press'&&!s.locked){
   if(tap||assisted()&&e.type==='pointerup'&&e.clientY-g.sy>10)beat()
   else engine.drag(0,0)
 }
 if(g.kind==='pass'){
   if(g.from<s.count){swipes.push(g.from);persist()}
   if(tap||assisted()&&e.type==='pointerup'&&(s.count>g.from||(e.clientX-g.sx)*direction()>10))glide()
 }
 if(g.kind==='pinch')touches.clear()
}

function showChart(){
 api.quiet()
 if(lettering()){
   api.sheet('<div class="tiny">Ortak Türk Alfabesi</div><h2>'+s.pair[0]+' harfi</h2>'+
     '<canvas id="sampleRug" width="1210" height="900"></canvas><p>İşaretli yünü seç. Mekiği geçir, sonra sıkıştır. Renkler desene göre değişir.</p><div class="actions">'+
     (done()?'':button('speed',s.single?'Dokuzar sıra doku':'Tek tek doku','pass','leather alt'))+
     button('letters','Harfler','book','leather')+button('dismiss','Tezgâha dön','back','leather primary')+'</div>')
   fabric($('#sampleRug'),target().slice().reverse(),dyes,{fringe:true})
   return
 }
 const extras=loose?button('letters','Ortak Türk Alfabesi’ni doku','book','leather alt')+button('editor','Desen çiz','paint','leather')+button('clear','Boş tezgâh','reset','leather'):''
 api.sheet('<div class="tiny">121 çözgü · 81 atkı</div><h2>'+(plain()?'Kendi kilimim':'Desen kılavuzu')+'</h2>'+
  '<canvas id="sampleRug" width="1452" height="990"></canvas><p>'+(plain()?'Mekiği istediğin yerde bırakıp başka bir yün seç. İstersen önce bir desen çiz, sonra onu tezgâhta doku.':manual()?'Her renk değişiminde mekiği durdurup yeni yünü sen takarsın.':'Mekiğe dokun veya onu sürükle. Kılavuz renkleri desene göre değiştirir. Birlikte dokurken her vuruşta en çok altı sıra ilerlersin.')+'</p><div class="actions">'+(done()?'':(assisted()?button('speed',s.single?'Birlikte doku':'Tek tek doku','pass','leather alt'):'')+button('pressure',s.sections?'Tek vuruşa geç':'Beş bölgede sıkıştır','beat','leather alt'))+(!plain()?button('mode',manual()?'Kılavuzu kullan':'Her rengi elle tak','paint','leather'):'')+extras+button('dismiss','Tezgâha dön','back','leather primary')+'</div>')
 let rows=plain()?Array.from({length:M},(_,j)=>s.rows[j]||Array(N).fill(0)):target()
 fabric($('#sampleRug'),rows.slice().reverse(),dyes,{fringe:true})
}
function help(){
 api.quiet()
 api.sheet('<div class="tiny">ISTAR</div><h2>Tezgâhın başında</h2><ol class="tips"><li>Yün sepetinden '+(plain()?'bir renk':'işaretli rengi')+' seç.</li><li>Mekiğe dokun veya onu ok yönünde sürükle. Renkli ip, dik iplerin arasından geçer.</li><li>Sıkıştır düğmesine dokun veya ahşap tarağı aşağı çek. Atkı yerine oturur. '+(loose?'Desen':'Örnek')+' menüsünden beş bölgede sıkıştırmayı açabilirsin.</li><li>'+ (plain()?'Mekiği bir noktada bırakıp yeni renk seçerek aynı sırada desen yapabilirsin.':'Araçlar içindeki Örnek bölümünden tek tek dokumayı veya renkleri elle takmayı seçebilirsin.')+'</li></ol><p>Bakış ile tezgâhı çevir. İki parmakla ya da fare tekeriyle yaklaş. Klavyede 1–8 yün seçer, ok tuşları mekiği taşır, boşluk kirkiti indirir.</p><div class="actions">'+button('dismiss','Tezgâha dön','back','leather primary')+'</div>')
}
function action(k){
 if(k==='retry'){enter(api,s,loose);return}
 if(k==='stop'&&enabled&&groupEnd){
   groupEnd=0;update();api.toast('Bu hareketten sonra sıra sende.');return
 }
 if(!enabled||s.locked)return
 if(k==='tools'){s.tools=!s.tools;update();return}
 if(k==='speed'){s.single=!s.single;persist();api.close();update();return}
 if(k==='pass')return glide()
 if(k==='choose'&&!plain())return color(dye())
 if(k.startsWith('dye'))return color(Number(k.at(-1)))
 if(k==='beat')return beat()
 if(k==='undo')return retract()
 if(k==='letters')return api.letters()
 if(k==='plan')return showChart()
 if(k==='help')return lettering()?showChart():help()
 if(k==='editor'||k==='clear'){
   if(index()||s.count)return api.sheet('<h2>Yeni dokuma</h2><p>Serbest dokumadaki mevcut sıraların yerini yeni kilim alacak. Önce bir kart indirebilirsin.</p><div class="actions">'+(index()?button('keep','Kartı gör','plan','leather'):'')+button('dismiss','Geri dön','back','leather')+button('ok'+k,'Devam et','next','leather primary')+'</div>')
   return action('ok'+k)
 }
 if(k==='okeditor'){api.close();return api.editor()}
 if(k==='okclear'){api.close();return enter(api,null,true)}
 if(k==='keep'){api.close();return api.saveCard(s.rows)}
 if(k==='pressure'){
   s.sections=!s.sections;s.struck=0;persist();api.close();update()
   api.toast(s.sections?'Her sırada kirkiti beş kez aşağı çek.':'Her sıra tek vuruşla sıkışır.');return
 }
 if(k==='mode'){
   s.mode=manual()?'guided':'hand'
   if(s.count&&!ready()&&!manual())s.selected=dye()
   persist();api.close();update();api.toast(manual()?'Renk geçişleri artık sende.':'Desen kılavuzu açık.');return
 }
 if(k==='finish'){if(!done())return;if(lettering())return api.reward(s.letter);return loose?api.saveCard(s.rows):api.finish()}
 if(k==='dismiss')return api.close()
 if(k==='listen')return api.speak(done()?'name':ready()?'firstbeat':loose?'free':['first','horn','weavestar'][chapter()])
 if(k==='book')return api.book(loose?'loomnote':['waternote','hornnote','starnote'][chapter()])
 if(k==='look'){s.look=!s.look;if(!s.look)engine.reset()}
 if(k==='zoom')engine.zoom(engine.scale>1.03?1:1.65)
 if(k==='reset'){engine.reset();s.look=false}
 update()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-loom]')
 if(b&&!b.disabled&&!$('#studio').hidden)action(b.dataset.loom)
})
document.addEventListener('keydown',e=>{
 if(!enabled||s.locked||!$('#defter').hidden||!$('#overlay').hidden||e.altKey||e.ctrlKey||e.metaKey)return
 const key=e.key
 if(/^[1-8]$/.test(key)){color(+key-1);engine.canvas.focus();return}
 if((key===' '||key==='Enter')&&e.target.closest('button'))return
 if(assisted()&&!done()&&!s.look&&!e.repeat&&(key===' '||key==='Enter')){
   e.preventDefault()
   if(ready())beat()
   else if(canPass())glide()
   else color(dye())
   return
 }
 if(key==='+'||key==='-'){engine.zoom(engine.scale+(key==='+' ? .23 : -.23));update();return}
 if(key.toLowerCase()==='v'){action('look');return}
 if(key==='Backspace'){e.preventDefault();retract();return}
 if(s.look){
   if(key.startsWith('Arrow')){e.preventDefault();engine.orbit(12*((key==='ArrowLeft')-(key==='ArrowRight')),12*((key==='ArrowDown')-(key==='ArrowUp')),false)}
   return
 }
 if(ready()&&(key===' '||key==='ArrowDown')){e.preventDefault();beat();return}
 if(key!=='ArrowRight'&&key!=='ArrowLeft')return
 e.preventDefault()
 if(done()||ready())return
 if((key==='ArrowRight')!==(direction()===1))return
 if(!canPass()){api.toast('Önce yünü seç.');return}
 if(assisted()){if(!e.repeat)glide();return}
 if(!e.repeat)swipes.push(s.count)
 extend(s.count+6);persist()
})
window.addEventListener('pagehide',()=>{if(enabled&&gesture?.kind==='pass')persist()})
