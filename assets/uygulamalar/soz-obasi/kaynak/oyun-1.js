
let phoneGame=false,layoutLockPending=false,portraitTurn=0
function gamePoint(x,y){
 if(portraitTurn===-90)return {x:innerHeight-y,y:x}
 if(portraitTurn===90)return {x:y,y:innerWidth-x}
 return {x,y}
}
function gameRect(el){
 const r=el.getBoundingClientRect()
 if(!portraitTurn)return r
 const centre=gamePoint(r.left+r.width/2,r.top+r.height/2),width=r.height,height=r.width
 return {x:centre.x-width/2,y:centre.y-height/2,left:centre.x-width/2,top:centre.y-height/2,right:centre.x+width/2,bottom:centre.y+height/2,width,height}
}
function menuTransform(offset){return portraitTurn?'translate(-50%,-50%) rotate('+portraitTurn+'deg) translateX('+offset+')':'translateX('+offset+')'}
function updateGameLayout(){
 const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
 const shortScreen=Math.min(screen.width||innerWidth,screen.height||innerHeight)
 phoneGame=touch&&shortScreen<600
 const landscape=typeof window.orientation==='number'?Math.abs(window.orientation)%180===90:screen.orientation?.type?screen.orientation.type.startsWith('landscape'):innerWidth>innerHeight
 document.documentElement.classList.toggle('wideGame',!phoneGame&&innerWidth>=600)
 const root=document.documentElement,oldTurn=portraitTurn
 const angle=screen.orientation?.angle??window.orientation??90
 portraitTurn=phoneGame&&landscape?(angle===270||angle===-90?90:-90):0
 root.style.setProperty('--portrait-w',innerHeight+'px');root.style.setProperty('--portrait-h',innerWidth+'px');root.style.setProperty('--portrait-angle',portraitTurn+'deg')
 root.dataset.portraitTurn=String(portraitTurn)
 root.classList.toggle('phoneLandscape',!!portraitTurn)
 if(oldTurn!==portraitTurn){
 document.querySelector('#drawer')?.getAnimations().forEach(a=>a.cancel())
 if(typeof clearDrag==='function')clearDrag()
 if(typeof endShuffle==='function')endShuffle()
 }
 const manifest=document.querySelector('#appManifest');if(manifest)manifest.href='/manifest.webmanifest'+(phoneGame?'?phone=1':'')
 if(phoneGame&&screen.orientation?.lock&&(document.fullscreenElement||matchMedia('(display-mode:standalone)').matches)&&!layoutLockPending){
 layoutLockPending=true
 screen.orientation.lock('portrait').catch(()=>{}).finally(()=>{layoutLockPending=false})
 }
}
updateGameLayout()
window.addEventListener('resize',updateGameLayout)
window.addEventListener('orientationchange',updateGameLayout)
screen.orientation?.addEventListener('change',updateGameLayout)
document.addEventListener('fullscreenchange',updateGameLayout)
