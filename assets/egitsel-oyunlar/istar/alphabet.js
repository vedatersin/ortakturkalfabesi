import {alphabet,letterPattern} from './letters.js?v=istar11'
import {COLS,ROWS,motifNames,motifPattern} from './kilim.js?v=istar11'
import {fabric} from './wool.js?v=istar11'
import {dyes} from './designs.js?v=istar11'

// Özel harflerde yolculuktaki örnekler, diğerlerinde ses kayıtlarındaki sözcükler.
const examples={
  Ə:['Açık e','Azerbaycan Türkçesinde “vətən” vatan demek. İki ə harfini bulabilir misin?'],
  X:['Çapraz x · Hırıltılı h','Özbek Türkçesinde “xalq” halk demek. Sözcüğün başındaki x’e bak.'],
  Q:['Kuyruklu q · Kalın k','Özbek Türkçesinde “qalam” kalem demek. Baştaki q’nun kuyruğunu bul.'],
  Ñ:['Geniz n’si','Kırgız Türkçesinde “deñiz” (деңиз) deniz demek. Ortadaki ñ sesini dinle.'],
  Ū:['Kısa u','Kazak Türkçesinde “jūldız” (жұлдыз) yıldız demek. Kısa u sesini duyuyor musun?']
}
const words={
  A:'ata',B:'baba',C:'can',Ç:'çocuk',D:'dede',E:'emek',F:'fikir',G:'göz',Ğ:'dağ',
  H:'hava',I:'ışık',İ:'iyi',J:'müjde',K:'kitap',L:'lale',M:'masal',N:'nar',O:'ocak',
  Ö:'öğüt',P:'pınar',R:'rüzgâr',S:'su',Ş:'şafak',T:'toprak',U:'umut',Ü:'ülke',V:'vatan',Y:'yurt',Z:'zaman'
}
const notes=[
  'Ortadaki açık renkli çizgiyi izle. Su gibi akarak bir yükselip bir alçalıyor.',
  'Ortadan iki yana açılan kıvrımları bul. Bir koçun boynuzlarına benziyorlar.',
  'Küçük baklavadan dışarıya doğru uzanan yıldızın sekiz ucunu sayabilir misin?'
]
const letter={key:'letter',items:alphabet,pattern:letterPattern,title:'Ortak Türk Alfabesi',noun:'harf',
  tour:alphabet.flatMap(([upper],i)=>examples[upper]?[i]:[])}
const motif={key:'motif',items:motifNames,pattern:motifPattern,title:'Kilim motifleri',noun:'motif',tour:[0,1,2]}
const valid=(set,i)=>Number.isInteger(i)&&i>=0&&i<set.items.length
const bounded=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0
const key=(set,i)=>set.key+'.'+(set===letter?alphabet[i][0]:i)
const paint=(canvas,set,i)=>fabric(canvas,set.pattern(i).reverse(),dyes,{fringe:true})

export function makeAlphabet({read,store,display,enter,sheet,btn,icon,saveCard,pronounce,narrate,speaking,quiet,difficulty}) {
  // Depolama kapalı olsa bile bu oturumun çalışmaları korunur.
  const saved=new Map()
  const record=(set,i)=>saved.get(key(set,i))??read(key(set,i),{})
  const medals=set=>set.items.filter((_,i)=>record(set,i).done===true).length
  const last=new Map([letter,motif].map(set=>[set,bounded(read(set.key,0),set.items.length-1)]))
  const selected=set=>last.get(set)
  function remember(set,i){
    last.set(set,i)
    store(set.key,i)
  }
  const button=(action,text,p='',css='leather')=>
    '<button type="button" data-gallery="'+action+'" class="'+css+'">'+(p?icon(p):'')+text+'</button>'
  let timer
  function leave(){
    clearTimeout(timer)
    quiet()
  }

  // Sıra ve ilmek konumu yeterli. 121 × 81 hücrelik desen kayıt açılırken üretilir.
  function persist(state){
    const set=Number.isInteger(state.letter)?letter:motif
    const i=state[set.key]
    if(!valid(set,i))return
    const data={row:state.rows.length,count:state.count,difficulty:state.difficulty,staged:state.staged,
      done:state.rows.length===ROWS||record(set,i).done===true}
    saved.set(key(set,i),data)
    store(key(set,i),data)
  }
  function start(set,i=selected(set),restart=false){
    if(!valid(set,i))return
    const isLetter=set===letter
    remember(set,i)
    const data=restart?{}:record(set,i)
    const custom=set.pattern(i)
    const row=bounded(data.row,ROWS)
    const count=row<ROWS?bounded(data.count,COLS):0
    // Atkı yönü her sırada değişir.
    const active=Array.from({length:COLS},(_,x)=>(row%2?COLS-1-x:x)<count?custom[row][x]:-1)
    const level=difficulty()
    const state={custom,rows:custom.slice(0,row),count,active,selected:-1,difficulty:level,
      staged:level===data.difficulty?bounded(data.staged,row):0,
      ...(isLetter?{letter:i,pair:alphabet[i]}:{motif:i,name:motifNames[i]})}
    leave()
    display('loom')
    enter(state)
    if(isLetter)pronounce(i)
  }

  function tiles(set){
    return set.items.map((name,i)=>{
      const data=record(set,i)
      const status=data.done?'done':data.row||data.count?'started':''
      const mark=status==='done'?', tamamlandı':status?', başlanmış':''
      const label=set===letter?name[0]+' '+name[1]:name
      const face=set===letter?name[0]+'<small>'+name[1]+'</small>':
        '<canvas width="363" height="270" aria-hidden="true"></canvas>'+name
      return '<button type="button" class="abc-tile '+status+(set.tour.includes(i)?' special':'')+
        '" data-'+set.key+'="'+i+'" aria-label="'+label+mark+'">'+face+
        (status==='done'?'<i aria-hidden="true">✓</i>':'')+'</button>'
    }).join('')
  }
  function show(set,intro=false){
    leave()
    const isLetter=set===letter
    const size=set.items.length
    const tourTitle=isLetter?'Beş harfi tanı':'Motifleri tanı'
    const gridName=isLetter?'Harfler':'Motifler'
    display('letters',`
      <section class="abc" aria-labelledby="abcTitle">
        <header class="abc-title">
          <div class="tiny">ISTAR</div>
          <h1 id="abcTitle">${isLetter?'Ortak Türk Alfabesini Doku':'Motif Doku'}</h1>
        </header>
        <figure class="abc-example">
          <canvas width="1210" height="900" role="img"></canvas>
          <figcaption aria-live="polite" aria-atomic="true">
            <div class="abc-name"><strong></strong>${isLetter?button('listen','Dinle','sound','abc-listen'):''}</div>
            <p></p>
          </figcaption>
        </figure>
        <section class="abc-picker">
          <div class="abc-meter"><strong>Bir ${set.noun} seç</strong><span>${medals(set)} / ${size} tamamlandı</span></div>
          <div class="abc-tiles abc-${set.key}" role="group" aria-label="${gridName}">${tiles(set)}</div>
          <div class="abc-tour">
            <span class="abc-step"></span>
            ${button('skip','Geç','next','')}
            ${button('replay','Tekrar izle','turn','')}
          </div>
        </section>
        <div class="abc-actions">
          ${button('begin','<span></span>','loom','leather primary')}
          ${button('card','Kartı indir','save','leather alt')}
        </div>
      </section>`)
    const wrap=document.querySelector('.abc')
    const grid=wrap.querySelector('.abc-tiles')
    const sample=wrap.querySelector('.abc-example canvas')
    const step=wrap.querySelector('.abc-step')
    const skip=wrap.querySelector('[data-gallery=skip]')
    const replay=wrap.querySelector('[data-gallery=replay]')
    const begin=wrap.querySelector('[data-gallery=begin] span')
    const download=wrap.querySelector('[data-gallery=card]')
    const motion=matchMedia('(prefers-reduced-motion: no-preference)')
    let current=selected(set)
    if(!isLetter)grid.querySelectorAll('canvas').forEach((canvas,i)=>paint(canvas,set,i))

    function select(i,voice=true){
      if(!valid(set,i))return
      current=i
      const name=set.items[i]
      const data=record(set,i)
      const rows=bounded(data.row,ROWS)
      const progress=Math.floor((rows+bounded(data.count,COLS)/COLS)*100/ROWS)
      const started=rows||data.count
      for(const [j,tile] of Array.from(grid.children).entries())tile.setAttribute('aria-pressed',j===i)
      const example=isLetter?examples[name[0]]:null
      const title=isLetter?name[0]+' harfi':name+' motifi'
      sample.setAttribute('aria-label',title+' ile dokunmuş kilim')
      paint(sample,set,i)
      if(motion.matches)sample.animate([{opacity:.72,transform:'translateY(5px)'},{opacity:1,transform:'none'}],220)
      wrap.querySelector('.abc-name strong').textContent=isLetter?
        name+' · '+(example?.[0]||((i+1)+'. harf')):name
      wrap.querySelector('figcaption p').textContent=isLetter?
        (example?.[1]||'“'+words[name[0]]+'” sözcüğünde '+name[1]+' harfini bulabilir misin?'):notes[i]
      begin.textContent=rows===ROWS?'Yeniden doku':started?'Devam et · %'+progress:title+'ni doku'
      download.hidden=!data.done
      if(voice){
        if(isLetter)pronounce(i)
        else narrate(['motif_'+(i+1)])
      }
    }
    function stop(){
      clearTimeout(timer)
      step.textContent=tourTitle
      replay.hidden=false
      if(document.activeElement===skip)replay.focus({preventScroll:true})
      skip.hidden=true
    }
    function tour(n=0){
      clearTimeout(timer)
      if(!wrap.isConnected)return
      if(!document.querySelector('#overlay').hidden||document.hidden||(n>0&&speaking())){
        timer=setTimeout(()=>tour(n),500)
        return
      }
      if(n===set.tour.length){
        stop()
        return
      }
      skip.hidden=false
      replay.hidden=true
      step.textContent=tourTitle+' · '+(n+1)+' / '+set.tour.length
      const line=document.createElement('i')
      line.setAttribute('aria-hidden','true')
      step.append(line)
      select(set.tour[n])
      timer=setTimeout(()=>tour(n+1),4600)
    }
    function choose(i){
      stop()
      remember(set,i)
      select(i)
    }
    wrap.onclick=e=>{
      const tile=e.target.closest('.abc-tile')
      if(tile)return choose(Number(tile.dataset[set.key]))
      switch(e.target.closest('[data-gallery]')?.dataset.gallery){
        case 'begin': return start(set,current,record(set,current).row===ROWS)
        case 'card': stop();return card(set,current)
        case 'listen': stop();remember(set,current);pronounce(current,true);break
        case 'replay': tour();skip.focus({preventScroll:true});break
        case 'skip': stop();quiet();select(selected(set),false);break
      }
    }
    grid.onkeydown=e=>{
      const cols=isLetter?7:3
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key]
      if(!delta)return
      e.preventDefault()
      const next=Number(e.target.dataset[set.key])+delta
      if(valid(set,next)){choose(next);grid.children[next].focus()}
    }
    if(intro)tour()
    else {stop();select(current,false)}
  }

  function card(set,i=selected(set)){
    saveCard(set.pattern(i),set.items[i])
  }
  function reward(set,i=selected(set)){
    if(!valid(set,i))return
    leave()
    const isLetter=set===letter
    const total=medals(set),size=set.items.length
    const next=Array.from({length:size},(_,j)=>(i+j+1)%size).find(j=>!record(set,j).done)
    const item=isLetter?alphabet[i][0]+' harfi':motifNames[i]+' motifi'
    const title=total===size?(isLetter?'34 harfi de dokudun!':'Üç motifi de dokudun!'):item+'ni dokudun!'
    sheet(`
      <div class="tiny">${set.title} · ${total} / ${size}</div>
      <h2>${title}</h2>
      <canvas id="finishedLetter" width="1452" height="1080" role="img" aria-label="${item} ile dokunmuş kilim"></canvas>
      <div class="actions">
        ${total===size?'':button('next','Sıradaki · '+set.items[next],'next','leather primary')}
        ${button('card','Kartı indir','save','leather alt')}
        ${button('list',isLetter?'Harfler':'Motifler','pattern')}
      </div>
      <div class="abc-links">
        ${btn('close','Tezgâha bak','loom','')}
        ${isLetter?button('listen','Dinle','sound',''):''}
        ${button('again','Yeniden doku','undo','')}
      </div>`)
    const canvas=document.querySelector('#finishedLetter')
    const panel=canvas.closest('.sheet')
    panel.classList.add('abc-prize')
    paint(canvas,set,i)
    if(isLetter)pronounce(i)
    else narrate(['kilim_bitti'])
    panel.onclick=e=>{
      switch(e.target.closest('[data-gallery]')?.dataset.gallery){
        case 'again': return start(set,i,true)
        case 'next': return start(set,next)
        case 'card': return card(set,i)
        case 'list': return show(set)
        case 'listen': return pronounce(i,true)
      }
    }
  }
  return {persist,leave,
    gallery:(intro=false)=>show(letter,intro),motifs:(intro=false)=>show(motif,intro),
    begin:(i,restart=false)=>start(letter,i,restart),beginMotif:(i,restart=false)=>start(motif,i,restart),
    reward:i=>reward(letter,i),motifReward:i=>reward(motif,i),
    card:()=>card(letter),motifCard:()=>card(motif)}
}
