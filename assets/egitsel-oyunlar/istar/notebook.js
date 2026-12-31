import { films } from './defter/films.js?v=7'
import { lines } from './lines.js'
import { fabric } from './wool.js'

const sections = ['Tezgâhın başında', 'Motifler', 'Anadolu’dan örnekler', 'Dokuma incelikleri']
const notes = [
  ['pattern', 'Motif', 0, 'Baklavaların arasına yerleşen küçük yıldızlar'],
  ['loomnote', 'Istar', 0, 'Ahşap ıstarda dik çözgülerin arasından geçen atkı'],
  ['beatnote', 'Kirkit', 0, 'Tarak dişlerinin atkı sırasını sıkıştırması'],
  ['waternote', 'Su yolu', 1, 'Kırmızı zemin üzerinde zikzak çizen açık renk su yolu'],
  ['hornnote', 'Koçboynuzu', 1, 'İki yana açılıp içe kıvrılan basamaklı boynuzlar'],
  ['starnote', 'Yıldız', 1, 'Lacivert bir göbekten uzanan sekiz ışın'],
  ['esme', 'Eşme', 2, 'Geniş ve ince kuşakların dönüşümlü tekrarı'],
  ['kars', 'Kars', 2, 'İç içe motiflerin yer aldığı üç büyük göbek'],
  ['iskilip', 'İskilip', 2, 'Birbirine bitişik, sıralı baklavalar'],
  ['color', 'Renk', 3, 'Açık ve koyu iki iplikle dokunan aynı şekil'],
  ['mirror', 'Ayna', 3, 'Orta çizginin iki yanındaki simetrik kıvrımlar'],
  ['fringenote', 'Saçak', 3, 'Kilimden uzanan demet demet çözgü ipleri'],
  ['edge', 'Kenar', 3, 'Dokumanın çevresini saran çerçeve ve ortadaki göbek']
]
const scenes = [
  ['tale', 'Derenin sesi', null, 'Hakan köye doğru yürürken kırmızı iplik deredeki taşların arasından kıvrılıyor.'],
  ['tale2', 'Koçun sırrı', null, 'Koç başını eğiyor, boynuzuna takılan kırmızı iplik çiçeklerin arasına sarkıyor.'],
  ['tale3', 'İlk yıldız', null, 'Bir yıldız, açık kapıdan ahşap tezgâha uzanan ipliği aydınlatıyor.'],
  ['tale4', 'Bir avlu dolusu', null, 'Bilge ile Hakan avluya serilen kilime bakıyor. Gökten üç elma düşerken yavru kedi yumağı yakalıyor.']
]
const names = { hakan:'Hakan', bilge:'Bilge' }
const number = n => String(n).padStart(2, '0')
const icons = {
  mark:'M12 1 21 12 12 23 3 12Z M1 3l4 5m14 0 4-5M1 21l4-5m14 0 4 5M8 12l4-5 4 5-4 5Z',
  prev:'M21 12H3m7-7-7 7 7 7', next:'M3 12h18m-7-7 7 7-7 7',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  silent:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  play:'M6 3v18l14-9z', pause:'M7 5v14M17 5v14',
  close:'M5 5l14 14M19 5 5 19',
  list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
  repeat:'M4 10a8 8 0 1 1 1 7M3 4v7h7'
}
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[name] + '"/></svg>'
}

// Each integer is a weft colour. The same fibres and relief appear at the loom.
const dye = ['#9a2627','#f3dfb9','#18404b','#ce7340','#6d1924','#142334','#c8a37b']
const {abs, min, max} = Math
function sampler(key) {
  const grid = Array.from({length:25}, () => Array(85).fill(0))
  function dot(x,y,c) { if (x >= 0 && x < 85 && y >= 0 && y < 25) grid[y][x] = c }
  function field(fn) {
    grid.forEach((row,y) => row.forEach((_,x) => dot(x,y,fn(x,y))))
  }
  function rhombus(cx,cy,r,col) {
    for(let v=-r;v<=r;v++) for(let u=-r+abs(v);u<=r-abs(v);u++) dot(cx+u,cy+v,col)
  }
  function star(cx,r,a,b,c) {
    // Outline the union of a square and its 45° rotation.
    for(let y=-r;y<=r;y++) for(let x=-r;x<=r;x++) {
      const d = min(abs(x)+abs(y),1.44*max(abs(x),abs(y)))/r
      if (d <= 1.02) dot(cx+x,12+y,d>.77 ? a : d>.47 ? b : d>.24 ? c : a)
    }
  }
  function horn(cx,ink) {
    for(const sign of [-1,1]) {
      const points = [[0,20],[0,13],[6,7],[11,7],[13,9],[13,12],[11,14],[8,14],[8,11]]
      let [x,y] = points[0]
      for(const [u,v] of points) while(x!==u || y!==v) {
        x += Math.sign(u-x)
        y += Math.sign(v-y)
        rhombus(cx+sign*x,y,1,ink)
      }
    }
    rhombus(cx,19,3,ink)
    rhombus(cx,19,1,3)
  }
  function stream(cy,depth,col,weight=1) {
    for(let x=0;x<85;x++) {
      const y = cy + abs((x+depth)%(4*depth)-2*depth)-depth
      for(let d=-weight;d<=weight;d++) dot(x,y+d,col)
    }
  }
  function rules() {
    for(const row of [0,24]) grid[row].fill(2)
    for(const row of [2,22]) grid[row].fill(3)
  }
  switch(key) {
    case 'waternote':
      rules()
      for(let x=-6;x<96;x+=24) {
        rhombus(x,7,2,3)
        rhombus(x+12,17,2,3)
      }
      stream(12,6,4,2)
      stream(12,6,1,1)
      break
    case 'hornnote': case 'mirror':
      if(key==='mirror') field((x) => x===42 ? 3 : 2)
      rules()
      for(const x of [21,63]) horn(x,1)
      if(key!=='mirror') {
        for(const x of [0,42,84]) {
          rhombus(x,12,7,2)
          rhombus(x,12,4,1)
          rhombus(x,12,2,3)
        }
      }
      break
    case 'starnote':
      rules()
      star(42,12,1,2,3)
      for(const x of [12,72]) star(x,8,3,1,2)
      for(const x of [26,58]) for(const y of [7,17]) rhombus(x,y,2,1)
      break
    case 'esme':
      field((x,y) => [2,1,0,0,0,0,0,0,0,1,2,3,2,3,2,1,0,0,0,0,0,0,0,1,2][y])
      for(const y of [5,19]) for(let x=2; x<85;x+=10) {
        rhombus(x,y,3,6)
        rhombus(x,y,1,4)
      }
      break
    case 'kars':
      field(() => 4)
      for(const x of [13,42,71]) {
        for(let y=0;y<25;y++) for(let dx=-13;dx<14;dx++) {
          const d=max(abs(dx)-2,abs(y-12),abs(dx)+abs(y-12)-6)
          if(d<=11) dot(x+dx,y,d>9?1:d>8?0:2)
        }
        star(x,8,6,4,1)
      }
      break
    case 'iskilip':
      field((x,y) => {
        const u=abs((x+6)%12-6), v=abs((y+6)%12-6), d = u+v
        return d===6 ? 1 : d<6 ? d<2?3:2 : d>10?6:0
      })
      break
    case 'color':
      field((x,y) => x===42 ? 6 : 5)
      for(const x of [21,63]) {
        rhombus(x,12,11,x===21 ? 1 : 2)
        rhombus(x,12,7,5)
        rhombus(x,12,4,x===21 ? 1 : 2)
      }
      break
    case 'fringenote':
      field((x,y) => [1,2,3,0,4,0,4,0,3,2,1,2,1,2,1,2,3,0,4,0,4,0,3,2,1][y])
      stream(5,2,1,0)
      stream(19,2,1,0)
      break
    case 'edge':
      field((x,y) => {
        const d=min(x,y,84-x,24-y)
        return d>4 ? 0 : d===4 ? 1 : d===2 && (x+y)%3===0 ? 3 : 2
      })
      for(const x of [17,67]) rhombus(x,12,4,3)
      star(42,8,1,2,3)
      break
    default:
      rules()
      for(const x of [2,22,42,62,82]) {
        rhombus(x,12,10,1)
        rhombus(x,12,8,2)
        star(x,5,3,4,1)
      }
  }
  return grid
}

// Small front elevations of the loom and beater, drawn around the actual warp.
function diagram(key) {
  const loom = key === 'loomnote'
  const wood = (x,y,w,h) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="#915338" stroke="#532e22" stroke-width="1.5"/><path d="M'+(x+3)+' '+(y+3)+'h'+(w-6)+'" stroke="#d2986a"/>'
  const warp = Array.from({length:33}, (_,i) => '<path d="M'+(78+i*8)+' 9v111" stroke="#aa8a62" stroke-width="2"/>').join('')
  const rows = Array.from({length:5},(_,i) => '<path d="M73 '+(101+i*4)+'h266" stroke="'+dye[[0,0,3,2,2][i]]+'" stroke-width="4"/>').join('')
  const frame = wood(58,1,13,123)+wood(341,1,13,123)+wood(44,4,324,11)+wood(44,114,324,9)
  const weft = '<path d="M73 101q-15-10 2-13h265q20-10 38-29" stroke="#9a2627" stroke-width="4" fill="none"/><path d="M78 82v14" stroke="#aa8a62" stroke-width="2.5" transform="translate(0)"/>'
  const over = Array.from({length:16}, (_,i) => '<path d="M'+(94+i*16)+' 81v14" stroke="#aa8a62" stroke-width="2.5"/>').join('')
  const comb = Array.from({length:15}, (_,i) => wood(148+i*8,56,4,39)).join('')+wood(191,1,26,47)+wood(137,35,134,29)+[158,204,250].map(x=>'<path d="M'+x+' 41l9 8-9 8-9-8Z" fill="#41241e"/>').join('')
  return '<svg viewBox="0 0 412 126" aria-hidden="true">'+warp+rows+(loom ? frame+weft+over : comb)+'</svg>'
}
function illustrate(container,key,alt,story) {
  container.setAttribute('aria-label',alt)
  if(story) {
    const scene = new Image()
    scene.alt=''
    scene.src=new URL('defter/'+key+'.webp',import.meta.url).href
    container.replaceChildren(scene)
    return
  }
  if(key==='loomnote' || key==='beatnote') {
    container.innerHTML=diagram(key)
    return
  }
  const canvas = document.createElement('canvas')
  canvas.width = 1530
  canvas.height = 450
  fabric(canvas,sampler(key),dye,{fringe:key==='fringenote'})
  container.replaceChildren(canvas)
}

// Keep page numbers, controls and playback local to the selected book.
function contentsList() {
  return sections.map((name,group) => {
    const buttons=notes.map(([,title,section],i)=>section===group ?
      '<button type="button" data-page="'+i+'"><span>'+number(i+1)+'</span>'+title+'</button>' : '').join('')
    return '<section><h4>'+name+'</h4>'+buttons+'</section>'
  }).join('')
}
function layout(story) {
  const heading=story?'Bir İpliğin Masalı':'Motif Defteri'
  const closeText=story?'Masalı kapat':'Defteri kapat'
  const count='<span data-nb="count"></span>'
  return `
    <div class="nb-wrap" role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="nb-label">
      <header class="nb-header">
        <h2 id="nb-label">${icon('mark')}<span>ISTAR</span>${heading}</h2>
        ${story?'<button type="button" data-nb="sound"></button>':''}
        <button type="button" data-nb="close" aria-label="${closeText}">${icon('close')}</button>
      </header>
      <div class="nb-spread">
        ${story?`<section class="nb-stage" data-nb="stage" aria-label="Anlatıcı">
          <div class="nb-frame" data-nb="shot"></div>
        </section>`:''}
        <article class="nb-book">
          <div class="nb-paper">
            ${story?'':`<div class="nb-top">
              <button type="button" data-nb="contents" aria-expanded="false" aria-controls="nb-toc">${icon('list')} İçindekiler</button>
              ${count}
            </div>`}
            <section data-nb="leaf" aria-live="polite" aria-atomic="true">
              ${story?count:'<p data-nb="kicker"></p>'}
              <h3 data-nb="title"></h3>
              <div data-nb="art" role="img"></div>
              <p data-nb="text" id="nb-story-text"></p>
            </section>
            ${story?'':`<nav id="nb-toc" data-nb="index" aria-label="İçindekiler" hidden>${contentsList()}</nav>`}
            <div class="nb-listen" data-nb="player">
              <button type="button" data-nb="play"></button>
              <div class="nb-reader">
                <div><strong data-nb="speaker"></strong><span data-nb="status"></span></div>
                <div class="nb-clock">
                  <input data-nb="track" type="range" min="0" max="1" step="0.01" value="0" aria-label="Anlatımda ilerle">
                  <span data-nb="time"></span>
                </div>
              </div>
            </div>
          </div>
          <div class="nb-tabs" data-nb="nav">
            <button type="button" data-nb="prev" aria-label="Önceki ${story?'sahne':'sayfa'}">${icon('prev')} Önceki</button>
            <button type="button" data-nb="next"></button>
          </div>
        </article>
      </div>
    </div>`
}

let dismiss
export function openNotebook(key='waternote',onClose=()=>{},muted=false) {
  dismiss?.()
  const root = document.getElementById('defter')
  const previous = document.activeElement
  const story = scenes.some(([id])=>id===key)
  const pages = story?scenes:notes
  const $ = id => root.querySelector('[data-nb="'+id+'"]')
  let media, done=false, showingIndex=false, page, playing=false
  root.classList.toggle('nb-tale',story)
  root.innerHTML=layout(story)
  root.hidden=false
  root.scrollTop=0

  function soundButton() {
    $('sound').innerHTML=icon(muted?'silent':'sound')
    $('sound').setAttribute('aria-label',muted?'Sesi aç':'Sesi kapat')
  }
  function player(state) {
    playing=state==='playing' || state==='waiting'
    const button=$('play')
    const movie=media instanceof HTMLVideoElement
    const label=playing?'Duraklat':state==='ended'?(movie?'Yeniden izle':'Yeniden dinle'):
      state==='paused'?'Sürdür':state==='error'?'Yeniden dene':movie?'Oynat':'Dinle'
    button.innerHTML=icon(playing?'pause':state==='ended'?'repeat':'play')+(movie?'':'<span>'+label+'</span>')
    button.setAttribute('aria-label',label)
    $('status').textContent=state==='error'?'Ses yüklenemedi':state==='waiting'?'Yükleniyor…':movie?label:''
  }
  function clock(seconds) {
    const t=Math.floor(seconds)
    return Math.floor(t/60)+':'+number(t%60)
  }
  function progress() {
    const track=$('track')
    const duration=Number.isFinite(media?.duration) ? media.duration : 0
    const time=media?.currentTime || 0
    track.disabled=!duration
    track.max=duration || 1
    track.value=time
    track.style.setProperty('--played',(duration?time/duration*100:0)+'%')
    track.setAttribute('aria-valuetext',clock(time)+' / '+clock(duration))
    $('time').textContent=clock(time)+' / '+clock(duration)
  }
  function release() {
    if(!media) return
    const old=media
    media=null
    old.onplaying=old.onwaiting=old.onpause=old.onended=old.onerror=null
    old.onloadedmetadata=old.ontimeupdate=old.onseeked=null
    old.pause()
    old.removeAttribute('src')
    old.load()
  }
  // One native media clock drives picture, speech and seeking. If a film
  // cannot decode, continue the same sentence with the illustrated page alone.
  function mount(film,offset=0) {
    const [id]=pages[page]
    const who=lines[id][0]
    const current=media=film ? document.createElement('video') : new Audio()
    current.muted=story&&muted
    root.classList.toggle('nb-audio',!film)
    if(story) {
      $('stage').hidden=!film
      $('shot').replaceChildren()
      if(film) {
        current.playsInline=true
        current.disablePictureInPicture=true
        current.poster=new URL('defter/'+who+'.webp',import.meta.url).href
        current.setAttribute('aria-label',who==='bilge'?'Bilge resimli kitabı açmış.':'Hakan elinde ahşap bir kirkit tutuyor.')
        current.setAttribute('aria-describedby','nb-story-text')
        $('shot').append(current)
      }
      const target=film?$('stage'):root.querySelector('.nb-paper')
      if($('player').parentNode!==target) target.append($('player'))
    }
    current.preload='metadata'
    current.onloadedmetadata=()=>{
      if(offset) current.currentTime=Math.min(offset,current.duration)
      progress()
    }
    current.onplaying=()=>player('playing')
    current.onwaiting=()=>{ if(!current.paused) player('waiting') }
    current.onpause=()=>player(current.ended?'ended':'paused')
    current.ontimeupdate=current.onseeked=progress
    current.onended=()=>{
      player('ended')
      if(story && page+1<pages.length && !document.hidden) turn(page+1)
    }
    current.onerror=()=>{
      if(current!==media || done) return
      if(!film) { player('error'); return }
      const time=current.currentTime, resume=playing || !current.paused
      release()
      mount(false,time)
      if(resume && !document.hidden) play()
    }
    current.src=new URL(film?'defter/'+id+'.mp4':'ses/'+id+'.mp3',import.meta.url).href
    player('idle')
    progress()
  }
  function play() {
    if(done || !media) return
    if(media.error) { release(); mount(films.has(pages[page][0])) }
    const current=media
    player('waiting')
    current.play().catch(err=>{
      if(done || current!==media || err.name==='AbortError') return
      if(!current.error) player('idle')
    })
  }
  function contents(open) {
    showingIndex=open
    $('index').hidden=!open
    $('leaf').hidden=$('nav').hidden=$('player').hidden=open
    $('contents').setAttribute('aria-expanded',String(open))
    $('contents').innerHTML=open ? icon('prev')+' Sayfaya dön' : icon('list')+' İçindekiler'
    if(open) {
      media?.pause()
      const active=$('index').querySelector('[aria-current]')
      active?.focus({preventScroll:true})
      active?.scrollIntoView({block:'nearest'})
    } else {
      $('contents').focus({preventScroll:true})
    }
  }
  function turn(next) {
    if(done || next<0 || next>=pages.length) return
    if(showingIndex) contents(false)
    release()
    page=next
    const [id,title,group,alt] = pages[page]
    const [who,text] = lines[id]
    $('speaker').textContent=names[who]
    if(!story) {
      $('kicker').textContent=sections[group]
      $('index').querySelector('[aria-current]')?.removeAttribute('aria-current')
      $('index').querySelector('[data-page="'+page+'"]').setAttribute('aria-current','page')
    }
    $('title').textContent=title
    $('count').textContent=story?'Sahne '+(page+1)+' / '+pages.length:number(page+1)+' / '+number(pages.length)
    $('text').textContent=text
    illustrate($('art'),id,alt,story)
    $('leaf').scrollTop=0
    $('prev').disabled=page===0
    $('next').innerHTML=page===pages.length-1 ? (story?'Masalı kapat ':'Defteri kapat ')+icon('close') : 'Sonraki '+icon('next')
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('leaf').animate([{opacity:.25,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:330,easing:'ease-out'})
    }
    mount(films.has(id))
    if(story) play()
  }
  function keys(ev) {
    if(ev.altKey || ev.metaKey || ev.ctrlKey) return
    ev.stopPropagation()
    if(ev.target===$('track') && ev.key.startsWith('Arrow')) return
    if(ev.key===' ' && !showingIndex && !ev.target.closest('button,input')) {
      ev.preventDefault()
      if(!ev.repeat) $('play').click()
      return
    }
    if(ev.key==='Escape') showingIndex ? contents(false) : close()
    else if(ev.key==='ArrowLeft' && !showingIndex) turn(page-1)
    else if(ev.key==='ArrowRight' && !showingIndex) turn(page+1)
    else if(ev.key==='Tab') {
      const controls=[...root.querySelectorAll('button:enabled,input:enabled')].filter(b=>b.getClientRects().length)
      const i=controls.indexOf(document.activeElement)
      const target = i<0 ? (ev.shiftKey ? controls.length-1 : 0) : (i+(ev.shiftKey?-1:1)+controls.length)%controls.length
      controls[target]?.focus()
    } else return
    ev.preventDefault()
  }
  function pauseHidden() {
    if(document.hidden) media?.pause()
  }
  function close() {
    if(done) return
    done=true
    dismiss=null
    document.removeEventListener('keydown',keys,true)
    document.removeEventListener('visibilitychange',pauseHidden)
    release()
    root.hidden=true
    root.replaceChildren()
    onClose()
    previous?.focus({preventScroll:true})
  }
  dismiss=close
  document.addEventListener('keydown',keys,true)
  document.addEventListener('visibilitychange',pauseHidden)
  $('close').onclick=close
  $('prev').onclick=()=>turn(page-1)
  $('next').onclick=()=>page===pages.length-1 ? close() : turn(page+1)
  if(story) {
    $('shot').onclick=()=>$('play').click()
    $('sound').onclick=()=>{
      muted=!muted
      media.muted=muted
      soundButton()
    }
    soundButton()
  } else {
    $('contents').onclick=()=>contents(!showingIndex)
    $('index').onclick=ev=>{
      const button=ev.target.closest('[data-page]')
      if(button) turn(Number(button.dataset.page))
    }
  }
  $('track').oninput=()=>{
    if(!media || !Number.isFinite(media.duration)) return
    media.currentTime=$('track').valueAsNumber
    progress()
  }
  $('play').onclick=()=>{
    if(playing || (media && !media.paused)) media.pause()
    else play()
  }
  const start=pages.findIndex(([id])=>id===key)
  turn(start>=0 ? start : 0)
  root.querySelector('.nb-wrap').focus({preventScroll:true})
  return close
}
