import {COLS as N, ROWS as M, motifNames} from './kilim.js?v=istar11'
import {fabric} from './wool.js?v=istar11'
import {dyes} from './designs.js?v=istar11'

const $=q=>document.querySelector(q)
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const levels={easy:'Kolay',medium:'Orta',hard:'Zor'}
const block=9
const paths={
 settings:'M4 6h16M4 12h16M4 18h16M9 4v4m7 2v4m-7 2v4',
 pass:'M1 12Q12-1 23 12Q12 25 1 12ZM8 9h8v6H8Z',
 stop:'M8 5v14m8-14v14',
 look:'M2 12Q12-2 22 12 12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 zoom:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6',
 reset:'M5 9A8 8 0 1 1 5 16M4 4v6h6',
 restart:'M4 10l5-5m-5 5 5 5m-5-5h10a5 5 0 0 1 0 10h-4',
 book:'M4 3h16v18H4zM12 6l5 6-5 6-5-6zM12 11v2',
 letters:'M2 19 8 4l6 15M4 14h8M16 10q6-3 6 3v6m0-5q-7-1-6 3 1 4 6 0',
 beat:'M3 8h18v5H3zM7 8V5q5-4 10 0v3M4 13v7m4-7v7m4-7v7m4-7v7m4-7v7',
 listen:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 back:'M21 12H3m7-7-7 7 7 7', play:'M6 4v16l13-8z',finish:'M4 11l6 6L21 5'
}
const svg=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[n]+'"/></svg>'
const button=(key,text,icon=key,cls='loom-action')=>'<button type="button" data-loom="'+key+'" class="'+cls+'">'+svg(icon)+'<span>'+text+'</span></button>'
const ctl=k=>$('[data-loom="'+k+'"]')
const blank=()=>Array(N).fill(-1)
const count=()=>s.rows.length, done=()=>count()===M, ready=()=>s.count===N
const direction=()=>count()%2?-1:1
const column=n=>direction()===1?n:N-1-n
const easy=()=>s.difficulty==='easy', medium=()=>s.difficulty==='medium'
const label=()=>loose?s.pair:motifNames[s.motif]
const touches=new Map()
let api,s,loose=false,engine,loader,gesture,enabled=false,serial=0,tween
let aimTime=0,signature='',streak=0,hitTimer

// A saved partial pick is deterministic. Only its length is needed to
// reconstruct both the active yarn and the next shuttle position.
function extend(end){
 const stop=Math.min(N,Math.round(end))
 while(s.count<stop){
   const x=column(s.count++)
   s.active[x]=s.custom[count()][x]
 }
 if(!done())s.selected=s.custom[count()][column(Math.min(N-1,s.count))]
}
function persist(){
 const {rows,active,count,selected,custom,difficulty,letter,pair,motif,name,staged}=s
 api.persist({rows,active,count,selected,custom,difficulty,letter,pair,motif,name,staged,scene:'weave'},loose)
}
let flatOnly=!window.WebGL2RenderingContext
async function buildEngine(){
 if(!flatOnly){
   try{
     const m=await import('./engine.js?v=istar11')
     const gl=await m.build()
     gl.canvas.addEventListener('webglcontextlost',()=>{
       flatOnly=true;loader=null
       if(enabled&&engine===gl)enter(api,s,loose)
     },{once:true})
     return gl
   }catch(error){
     // A browser may expose WebGL2 while the GPU driver rejects a context.
     console.warn('3B tezgâh başlatılamadı, iki boyutlu tezgâha geçiliyor.',error)
   }
 }
 const m=await import('./loom-flat.js?v=istar11')
 return m.build()
}
export function warm(){
 if(!loader)loader=buildEngine().catch(err=>{loader=null;throw err})
 return loader
}
function release(){
 gesture=null;touches.clear()
 $('#studio').dataset.drag='false'
}
export function pause(){
 if(!enabled)return
 cancelAnimationFrame(tween)
 engine.halt()
 release()
 s.locked=false
 persist();update()
}
export function refreshDifficulty(){
 if(!enabled)return
 const level=api.difficulty()
 if(s.difficulty===level)return
 pause()
 s.difficulty=level
 s.staged=0;streak=0;aimTime=0
 persist();update()
}
export function leave(){
 if(enabled&&gesture?.kind==='pass')persist()
 serial++;enabled=false
 release()
 cancelAnimationFrame(tween);clearTimeout(hitTimer)
 engine?.stop()
 $('#studio').hidden=true
 $('#studio').dataset.ready='false'
}
export function current(){return s?.rows}

function hud(){
 $('#loomHud').innerHTML=
   '<div class="loomTitle"><button data-loom="plan" aria-label="Deseni büyüt"><canvas width="484" height="360"></canvas></button>'+
   '<div><strong id="loomChapter"></strong><span id="loomRows"></span><i><em></em></i></div>'+
   (loose?'<button data-loom="listen" aria-label="Harfi dinle" title="Harfi dinle">'+svg('listen')+'</button>':'')+'</div>'+
   '<div class="loomTools">'+(loose?button('letters','Harfler'):button('book','Motifler'))+button('restart','Baştan')+'</div>'+
   '<div class="cameraTools">'+button('look','İncele')+button('zoom','Yaklaş')+button('reset','Ortala')+'</div>'+
   '<div id="loomHit" role="status" hidden></div>'+
   '<div class="cue">'+button('settings','Kolay')+
     '<div class="nextMove"><span id="cueText" role="status"></span>'+
     '<div id="loomRhythm" aria-hidden="true" hidden><i></i></div></div>'+
     '<button type="button" class="loomMove" data-loom="pass"></button></div>'
 $('#loomChapter').textContent=label()
 fabric(ctl('plan').querySelector('canvas'),s.custom.slice().reverse(),dyes,{fringe:true})
}
export async function enter(callbacks,saved,free=false,voice='',custom=null){
 leave()
 api=callbacks;loose=free;signature='';streak=aimTime=0
 const difficulty=api.difficulty()
 s={...saved,rows:saved?.rows||[],count:0,active:blank(),locked:false,look:false,
    custom:custom||saved.custom,difficulty,staged:0}
 if(medium()&&difficulty===saved?.difficulty)s.staged=saved.staged??count()%block
 if(!done())extend(saved?.count||0)
 const ticket=serial,host=$('#studio')
 host.hidden=false;host.dataset.view='play'
 hud()
 $('#loomLoad').textContent='Tezgâh kuruluyor…'
 try{
   engine=await warm()
   if(ticket!==serial)return
   engine.reset();enabled=true;host.dataset.ready='true'
   host.setAttribute('aria-label',engine.flat?'Dokuma tezgâhı':'Üç boyutlu dokuma tezgâhı')
   const canvas=engine.canvas
   canvas.oncontextmenu=e=>e.preventDefault()
   canvas.onpointerdown=down;canvas.onpointermove=move
   canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=up
   canvas.onwheel=e=>{e.preventDefault();engine.zoom(engine.scale*Math.exp(-e.deltaY*.0012));update()}
   persist();update()
   canvas.focus({preventScroll:true})
 }catch(error){
   if(ticket!==serial)return
   console.error(error)
   $('#loomLoad').innerHTML='Tezgâh yüklenemedi. Bağlantını kontrol edip yeniden dene.'+button('retry','Yeniden dene','reset','leather')
 }
}

function cue(){
 if(s.look)return ['look','Geri dön',engine.flat?'Tezgâhı sürükleyerek kaydır.':'Tezgâhı sürükleyerek çevir.','back']
 if(done())return ['finish','Kilimi gör','Tüm sıraları dokudun!']
 if(s.locked){
   if(easy())return ['stop','Duraklat','Mekik ve kirkit otomatik çalışıyor.']
   if(medium())return ['stop','Duraklat','Dokunan blok · '+(Math.floor(count()/block)+1)+' / '+(M/block)]
   return ready()?['beat','Sıkıştır','Sıra yerine oturuyor.']:['pass','Mekiği geçir','Mekik geçiyor.']
 }
 if(easy())return ['pass',count()||s.count?'Devam et':'Dokumayı başlat','Mekik ve kirkit otomatik çalışır.','play']
 if(ready())return ['beat','Sıkıştır',medium()||reduced?'Kirkiti aşağı çek veya dokun.':'Altın aralıkta kirkiti indir.']
 const move=(direction()>0?'Sağa':'Sola')+' sürükle veya dokun.'
 return ['pass',medium()?(block-count()%block)+' sıra doku':'Mekiği geçir',move]
}
function update(){
 const host=$('#studio')
 host.dataset.phase=done()?'done':ready()?'beat':'shuttle'
 host.dataset.busy=String(s.locked)
 host.dataset.view=s.look?'look':done()?'done':'play'
 host.dataset.level=s.difficulty
 const key=[s.difficulty,s.locked,s.look,count(),ready(),engine.scale>1.03,!!s.count].join()
 if(signature!==key){
   signature=key
   const [action,text,hint,icon=action]=cue()
   const button=$('.loomMove')
   button.dataset.loom=action
   button.innerHTML=svg(icon)+'<span>'+text+'</span>'
   button.disabled=s.locked&&action!=='stop'
   $('#loomRows').textContent=(done()?M:count()+1)+' / '+M+' sıra'
   ctl('settings').querySelector('span').textContent=levels[s.difficulty]
   ctl('settings').setAttribute('aria-label','Zorluk ayarları, '+levels[s.difficulty])
   ctl('zoom').querySelector('span').textContent=engine.scale>1.03?'Uzaklaş':'Yaklaş'
   ctl('zoom').setAttribute('aria-pressed',engine.scale>1.03)
   ctl('look').setAttribute('aria-pressed',s.look)
   ctl('look').querySelector('span').textContent=s.look?'Geri dön':'İncele'
   $('#pinStart').dataset.dir=direction()>0?'right':'left'
   if($('#cueText').textContent!==hint)$('#cueText').textContent=hint
   if(!reduced&&s.difficulty==='hard'&&ready()&&!s.locked&&!s.look){
     if(!aimTime)aimTime=performance.now()
     $('#loomRhythm').hidden=false
   }else{
     aimTime=0;$('#loomRhythm').hidden=true
   }
   engine.canvas.setAttribute('aria-label',label()+'. '+hint+' Boşluk ile '+text.toLocaleLowerCase('tr')+'.')
 }
 $('.loomTitle em').style.width=((count()+s.count/N)/M*100)+'%'
 engine.change(s)
}

// Only the player can finish a block or a hard pick. Loose block rows
// stay raised in the 3D weave until the player beats them together.
function commit(loosePick){
 s.rows.push(s.active);s.active=blank();s.count=0
 s.staged=loosePick?s.staged+1:0
 s.locked=false
 extend(0)
 persist()
 if(done()){
   update()
   return loose?api.reward(s.letter):api.finish()
 }
 if(easy()||loosePick)glide()
 else update()
}
function glide(){
 if(ready()){
   if(easy())beat()
   else if(medium()&&(count()+1)%block)commit(true)
   else {s.locked=false;persist();update()}
   return
 }
 const from=s.count
 const duration=reduced?65:Math.max(85,(easy()?195:medium()?222:315)*(N-from)/N)
 s.locked=true
 api.effect('mekik')
 update()
 const begin=performance.now()
 function tick(t){
   if(!enabled)return
   const u=clamp((t-begin)/duration,0,1)
   extend(from+(N-from)*(u*u*(3-2*u)))
   if(u<1){update();tween=requestAnimationFrame(tick)}
   else glide()
 }
 tween=requestAnimationFrame(tick)
}
function feedback(text){
 const badge=$('#loomHit')
 badge.textContent=text;badge.hidden=false
 clearTimeout(hitTimer);hitTimer=setTimeout(()=>{badge.hidden=true},1160)
}
function beat(){
 // The amber portion of the meter is a bonus, never a gate. It spans
 // the middle third of a 1.2-second sweep in both directions.
 const phase=(performance.now()-aimTime)%1200
 const perfect=aimTime&&phase>=400&&phase<=800
 s.locked=true
 update()
 engine.press(strike=>{
   if(!easy()||strike===4)api.effect('kirkit')
   if(strike!==4)return
   if(!easy()&&!medium()){
     streak=perfect?streak+1:0
     if(streak)feedback(streak===1?'Tam zamanında!':streak+' vuruş üst üste!')
     else if((count()+1)%block===0)feedback((count()+1)+' sıra tamam!')
   }
 },()=>commit(false),easy())
}
function advance(){
 if(!enabled||done()||s.look||s.locked)return
 release()
 if(ready())beat()
 else glide()
}
function down(e){
 if(!enabled||e.button===1)return
 const canvas=engine.canvas
 canvas.setPointerCapture(e.pointerId)
 const at={x:e.clientX,y:e.clientY}
 touches.set(e.pointerId,at)
 if(touches.size>=2){
   const [p,q]=[...touches.values()]
   if(gesture?.kind==='beat')engine.drag(0)
   if(gesture?.kind==='pass')persist()
   $('#studio').dataset.drag='false'
   gesture={kind:'pinch',span:Math.hypot(p.x-q.x,p.y-q.y),initial:engine.scale}
   return
 }
 const p=engine.world(at.x,at.y)
 if(!p)return
 let kind='camera'
 if(!s.look&&!done()&&!s.locked&&!e.shiftKey&&e.button===0&&Math.abs(p.x)<5.3&&Math.abs(p.y)<3.9)
   kind=ready()?'beat':'pass'
 $('#studio').dataset.drag=String(kind!=='camera')
 gesture={kind,...at,sx:at.x,sy:at.y,from:s.count,startX:p.x,startY:p.y,pan:engine.scale>1.04&&e.button!==2&&!e.shiftKey}
 canvas.focus({preventScroll:true})
}
function move(e){
 if(!enabled||!gesture||!touches.has(e.pointerId))return
 const g=gesture,x=e.clientX,y=e.clientY
 touches.set(e.pointerId,{x,y})
 if(g.kind==='pinch'){
   const [a,b]=[...touches.values()]
   if(a&&b){engine.zoom(g.initial*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,g.span));update()}
   return
 }
 if(g.kind==='camera')engine.orbit(x-g.x,y-g.y,g.pan)
 else {
   const p=engine.world(x,y)
   if(!p)return
   if(g.kind==='beat'){
     const fraction=clamp((g.startY-p.y)/.56,0,1)
     engine.drag(fraction*.78)
     if(fraction>.9||y-g.sy>Math.min(56,engine.canvas.clientHeight*.079))advance()
   }else if(g.kind==='pass'){
     const sign=direction(),distance=(p.x-g.startX)*sign
     if(distance>.015){
       const fraction=clamp(distance/Math.max(.5,4-sign*g.startX),0,1)
       extend(Math.min(N-1,g.from+(N-g.from)*fraction))
       engine.shift((x-g.x)*.001);update()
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
 const tap=Math.hypot(g.sx-e.clientX,g.sy-e.clientY)<14
 if(g.kind==='beat'){
   if(e.type==='pointerup'&&(tap||e.clientY-g.sy>10))advance()
   else engine.drag(0)
 }
 if(g.kind==='pass'){
   if(e.type==='pointerup'&&(tap||s.count>g.from||(e.clientX-g.sx)*direction()>10))advance()
   else persist()
 }
 if(g.kind==='pinch')touches.clear()
}

function showChart(){
 api.sheet('<div class="tiny">'+(loose?'Ortak Türk Alfabesi':'Kilim motifi')+'</div><h2>'+label()+'</h2>'+
  '<canvas id="sampleRug" width="1210" height="900"></canvas><div class="actions">'+
  button('dismiss','Tezgâha dön','back','leather primary')+'</div>')
 fabric($('#sampleRug'),s.custom.slice().reverse(),dyes,{fringe:true})
}
function restart(){
 api.sheet('<h2>Baştan dokuyalım mı?</h2><p>Bu kilimdeki sıralar sökülecek.</p><div class="actions">'+
   button('dismiss','Geri dön','back','leather')+button('again','Baştan doku','restart','leather primary')+'</div>')
}
function action(k){
 if(k==='retry')return enter(api,s,loose)
 if(!enabled)return
 if(k==='dismiss')return api.close()
 if(k==='again'){
   api.close()
   return enter(api,{...s,rows:[],staged:0,count:0},loose)
 }
 if(k==='stop')return pause()
 if(k==='pass'||k==='beat')return advance()
 if(k==='finish'&&done())return loose?api.reward(s.letter):api.finish()
 if(k==='listen')return api.pronounce(s.letter,true)
 if(k==='settings')return api.settings()
 if(k==='letters')return api.letters()
 if(k==='book')return api.book()
 if(k==='plan')return showChart()
 if(k==='restart')return restart()
 if(k==='look'){
   pause();s.look=!s.look
   if(!s.look)engine.reset()
 }
 if(k==='zoom')engine.zoom(engine.scale>1.03?1:1.65)
 if(k==='reset'){engine.reset();s.look=false}
 update()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-loom]')
 if(b&&!b.disabled&&!$('#studio').hidden)action(b.dataset.loom)
})
document.addEventListener('keydown',e=>{
 if(!enabled||$('#studio').inert||!$('#overlay').hidden||e.altKey||e.ctrlKey||e.metaKey)return
 const key=e.key
 if(key===' '||key==='Enter'){
   if(e.target.closest('button')&&!e.target.closest('.loomMove'))return
   e.preventDefault()
   if(!e.repeat&&!$('.loomMove').disabled)action($('.loomMove').dataset.loom)
   return
 }
 if(key==='+'||key==='-'){engine.zoom(engine.scale+(key==='+'?.23:-.23));update();return}
 if(key.toLowerCase()==='v'){action('look');return}
 if(!key.startsWith('Arrow'))return
 e.preventDefault()
 if(s.look){
   engine.orbit(12*((key==='ArrowLeft')-(key==='ArrowRight')),12*((key==='ArrowDown')-(key==='ArrowUp')),false)
   return
 }
 const wanted=ready()?'ArrowDown':direction()>0?'ArrowRight':'ArrowLeft'
 if(!e.repeat&&key===wanted)advance()
})
window.addEventListener('pagehide',pause)
