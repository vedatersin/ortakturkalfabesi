// ISTAR'ın bütün sesleri tek yerden ayarlanır: fon müziği, dokuma sesleri ve konuşma.
export const DUZEY={
  muzik:.40,       // Açılış ve seçim ekranları
  tezgah:.32,      // Dokuma sırasında
  konusma:.10,     // Harf sesi ya da anlatım çalarken
  dugme:.25,       // Düğme dokunuşu
  mekik:.25,       // Mekik geçişi (eskiden 1)
  kirkit:.22       // Kirkit vuruşu (eskiden 1)
}
const MUZIK='ses/muzik/istar_muzik_dongu.mp3?v=istar11'
const DONGU=[13.883,49.423]
const ANLATIM='ses/anlatim/'

export function makeSound({muted,screen}){
  const Context=window.AudioContext||window.webkitAudioContext
  const voice=new Audio()
  const effects=new Set()
  let ctx,music,gain,loading=false,talking=false,request=0,backTimer,lastBeat=-1,mark
  // Yalnız kaydı bulunan anlatımlar listede yer alır. Liste boşken oyun yazıyla sürer.
  let recorded=new Set()
  const ready=fetch(ANLATIM+'index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[])
    .then(list=>{recorded=new Set(Array.isArray(list)?list:[])}).catch(()=>{})

  function level(seconds=.8){
    if(!gain)return
    const t=ctx.currentTime,g=gain.gain
    const target=muted()?0:talking?DUZEY.konusma:screen()==='loom'?DUZEY.tezgah:DUZEY.muzik
    // Geçiş, önceki ayarın zamanından değil, şu andaki düzeyden başlasın.
    const current=g.value
    if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t)
    else g.cancelScheduledValues(t)
    g.setValueAtTime(current,t)
    g.linearRampToValueAtTime(target,t+seconds)
  }
  async function playMusic(){
    if(music||loading||muted())return
    loading=true
    try{
      const response=await fetch(MUZIK)
      if(!response.ok)return
      const buffer=await ctx.decodeAudioData(await response.arrayBuffer())
      music=ctx.createBufferSource()
      music.buffer=buffer
      music.loop=true
      ;[music.loopStart,music.loopEnd]=DONGU
      gain=ctx.createGain()
      gain.gain.value=0
      music.connect(gain).connect(ctx.destination)
      music.start()
      level(1.2)
    }catch{/* Müzik açılamasa da oyun sürer. */}
    finally{loading=false}
  }
  // Tarayıcı sese ancak ilk dokunuştan sonra izin verir.
  function wake(){
    if(!Context||document.hidden||muted())return
    try{ctx??=new Context()}catch{return}
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
    playMusic()
  }
  for(const type of ['pointerdown','touchend','keydown','click'])
    addEventListener(type,wake,{capture:true,passive:true})
  // Tanıtım sayfasında “Oyuna başla”ya basıldıysa açılış müziği menüde başlayabilir.
  if(window.frameElement&&parent.navigator.userActivation?.hasBeenActive)wake()

  function effect(kind='dugme'){
    if(muted()||!ctx||document.hidden)return
    // Tarak kısa aralıklarla vurduğunda sesler üst üste binmesin.
    if(kind==='kirkit'){
      if(ctx.currentTime-lastBeat<.12)return
      lastBeat=ctx.currentTime
    }
    const beat=kind==='kirkit',rate=ctx.sampleRate
    const buffer=ctx.createBuffer(1,Math.floor(rate*(beat?.26:.11)),rate),s=buffer.getChannelData(0)
    let prev=0
    for(let i=0;i<s.length;i++){
      const t=i/rate
      prev=.71*prev+.29*(Math.random()*2-1)
      s[i]=beat?(.36*Math.sin(913*t)+.12*Math.cos(2230*t)+prev*.36)*Math.exp(-29*t)+prev*.3*Math.exp(-Math.abs(t-.097)*70):prev*.13*Math.sin(Math.PI*i/s.length)
    }
    const source=ctx.createBufferSource(),volume=ctx.createGain()
    source.buffer=buffer
    volume.gain.value=DUZEY[kind]
    source.connect(volume).connect(ctx.destination)
    effects.add(source)
    source.onended=()=>effects.delete(source)
    source.start()
  }

  function speak(on){
    clearTimeout(backTimer)
    if(on){talking=true;level(.15)}
    // Art arda gelen kayıtların arasında müzik yükselip alçalmasın.
    else backTimer=setTimeout(()=>{talking=false;level(.8)},400)
  }
  voice.addEventListener('playing',()=>speak(true))
  for(const type of ['pause','ended','error'])voice.addEventListener(type,()=>speak(false))

  function quiet(){
    request++
    voice.onended=null
    voice.pause()
    mark?.(-1)
    mark=null
  }
  function silence(){
    quiet()
    for(const source of effects)source.stop()
    effects.clear()
  }
  function play(src){
    quiet()
    const id=request
    voice.src=src
    return voice.play().then(()=>id===request)
      .catch(error=>{if(id===request)throw error;return false})
  }
  // Adları verilen kayıtları sırayla okur. step(i) okunan satırı, step(-1) bitişi bildirir.
  async function narrate(names,step=()=>{}){
    quiet()
    const id=request
    await ready
    if(id!==request||muted()||document.hidden)return
    const list=names.map((name,i)=>[name,i]).filter(([name])=>recorded.has(name))
    mark=step
    const next=()=>{
      if(id!==request)return
      const item=list.shift()
      if(!item)return quiet()
      step(item[1])
      voice.src=ANLATIM+item[0]+'.mp3?v=istar11'
      voice.onended=next
      voice.play().catch(()=>{if(id===request)quiet()})
    }
    next()
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){silence();ctx?.suspend().catch(()=>{})}
    else if(ctx)wake()
  })
  return {effect,quiet,play,narrate,level,
    refresh(){if(muted())silence();else wake();level(muted()?.05:.5)},
    hasAll:async names=>{await ready;return names.every(name=>recorded.has(name))},
    speaking:()=>!voice.paused&&!voice.ended&&voice.readyState>=2}
}
