import {alphabet,letterPattern} from './letters.js'
import {COLS,ROWS} from './kilim.js'
import {fabric} from './wool.js'
import {dyes} from './designs.js'

// Only the position along the pattern needs to be saved. No copy of the
// child's own free loom or of the 34 full colour grids goes into this record.
const size=alphabet.length
const valid=i=>Number.isInteger(i) && i>=0 && i<size
const bounded=(n,high)=>Number.isInteger(n) && n>=0 && n<=high ? n : 0
const key=i=>'letter.'+alphabet[i][0]
export function makeAlphabet({read,store,display,enter,sheet,btn,icon,saveCard}) {
  const record=i=>read(key(i),{})
  const hasMedal=i=>record(i).done===true
  const total=()=>alphabet.filter((_,i)=>hasMedal(i)).length
  const text=i=>alphabet[i][0]+' harfi'
  let current=bounded(read('letter',0),size-1)

  function persist(s){
    if(!valid(s.letter))return
    const i=s.letter
    store(key(i),{row:s.rows.length,count:s.count,selected:s.selected,single:s.single,
      done:s.rows.length===ROWS||hasMedal(i)})
  }
  function begin(i=current,restart=false){
    if(!valid(i))return
    current=i
    store('letter',i)
    const data=restart?{}:record(i)
    const custom=letterPattern(i)
    const row=bounded(data.row,ROWS)
    const count=row<ROWS?bounded(data.count,COLS):0
    // Warp positions are fixed. Successive weft passes start at opposite ends.
    const active=Array.from({length:COLS},(_,x)=>(row%2?COLS-1-x:x)<count?custom[row][x]:-1)
    const selected=count?active[row%2?COLS-count:count-1]:
      row<ROWS && data.selected===custom[row][row%2?COLS-1:0]?data.selected:-1
    display('loom')
    enter({letter:i,pair:alphabet[i],custom,rows:custom.slice(0,row),count,active,selected,single:data.single===true})
  }
  function select(i) {
    if(!valid(i))return
    current=i
    store('letter',i)
    const wrap=document.querySelector('.abc')
    const data=record(i)
    const rows=bounded(data.row,ROWS)
    const started=rows || data.count
    wrap.querySelectorAll('[data-letter]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    const sample=wrap.querySelector('canvas')
    sample.setAttribute('aria-label',text(i)+' için kilim deseni')
    fabric(sample,letterPattern(i).reverse(),dyes,{fringe:true})
    const action=wrap.querySelector('[data-act=weaveLetter]')
    action.querySelector('span').textContent=rows===ROWS?'Kilimi gör':started?'Dokumaya devam et':text(i)+'ni doku'
    wrap.querySelector('.abc-status').textContent=rows===ROWS?alphabet[i]+' tamamlandı':
      started?alphabet[i]+'  ·  '+rows+' / '+ROWS+' sıra':alphabet[i]+'  ·  '+(i+1)+'. harf'
  }
  function gallery(){
    const completed=total()
    const choices=alphabet.map(([upper,lower],i)=>{
      const mark=hasMedal(i)?'done':record(i).row||record(i).count?'started':''
      const status=mark==='done'?', tamamlandı':mark?', başlanmış':''
      return '<button type="button" class="abc-tile '+mark+'" data-letter="'+i+'" aria-label="'+upper+' '+lower+status+'">'+
        upper+'<small>'+lower+'</small>'+(mark==='done'?' <i>✓</i>':'')+'</button>'
    }).join('')
    display('letters','<section class="abc" aria-labelledby="abcTitle">'+
      '<div class="abc-title"><div class="tiny">Serbest dokuma</div><h1 id="abcTitle">Ortak Türk Alfabesi’ni doku</h1></div>'+
      '<figure class="abc-example"><canvas width="1452" height="1080" role="img"></canvas>'+
      '<figcaption class="abc-status" aria-live="polite"></figcaption></figure>'+
      '<section class="abc-picker"><div class="abc-meter"><strong>Bir harf seç</strong><span>'+completed+' / '+size+' tamamlandı</span></div>'+
      '<div class="abc-letters" role="group" aria-label="Harf desenleri">'+choices+'</div></section>'+
      '<div class="abc-actions">'+btn('weaveLetter','<span></span>'+icon('next'),'loom','leather primary')+
      btn('free','Serbest tezgâh','back','leather abc-back')+'</div></section>')
    const grid=document.querySelector('.abc-letters')
    grid.onclick=e=>{
      const b=e.target.closest('[data-letter]')
      if(b)select(Number(b.dataset.letter))
    }
    grid.onkeydown=e=>{
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
      if(!delta)return
      e.preventDefault()
      const next=Number(e.target.dataset.letter)+delta
      if(valid(next)){select(next);grid.children[next].focus()}
    }
    select(current)
  }
  function reward(i){
    const n=total()
    const all=n===size
    const next=Array.from({length:size},(_,j)=>(i+j+1)%size).find(j=>!hasMedal(j))
    sheet('<div class="tiny">Ortak Türk Alfabesi · '+n+' / '+size+'</div>'+
      '<h2>'+(all?'34 harfi de dokudun!':text(i)+'ni dokudun!')+'</h2>'+
      '<canvas id="finishedLetter" width="1452" height="1080" role="img" aria-label="'+text(i)+' kilimi"></canvas>'+
      '<div class="actions">'+(all?'':btn('nextLetter','Sıradaki harf · '+alphabet[next],'next','leather primary'))+
        btn('letterCard','Kartı indir','save','leather alt')+btn('letters','Harfler','pattern')+'</div>'+
      '<div class="abc-links">'+btn('close','Tezgâha bak','loom','')+btn('againLetter','Yeniden doku','undo','')+'</div>')
    document.querySelector('.sheet').classList.add('abc-prize')
    fabric(document.querySelector('#finishedLetter'),letterPattern(i).reverse(),dyes,{fringe:true})
    if(!all)document.querySelector('[data-act=nextLetter]').onclick=()=>begin(next)
  }
  return {gallery,begin,persist,reward,card:()=>saveCard(letterPattern(current),alphabet[current])}
}
