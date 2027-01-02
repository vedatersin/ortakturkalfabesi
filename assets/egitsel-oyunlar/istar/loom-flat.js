// Same loom coordinates and controls as the WebGL renderer. No extra
// resources on capable devices. Cache the wool texture once per design.
import {COLS as N,ROWS as M} from './kilim.js?v=istar11'
import {fabric} from './wool.js?v=istar11'
import {dyes} from './designs.js?v=istar11'

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const pitch=5.03/M,bottom=-2.79
export function build(){
 // A canvas previously used by WebGL cannot acquire a 2D context.
 const old=document.getElementById('world'),canvas=old.cloneNode(false)
 old.replaceWith(canvas)
 const c=canvas.getContext('2d')
 const scene=new Image(),rug=document.createElement('canvas')
 rug.width=N*8;rug.height=M*8
 scene.onload=draw
 scene.src=new URL('assets/loom.jpg',import.meta.url)
 let state,pattern,frame,scale=1,panX=0,panY=0,unit=1,cx=0,cy=0,packed=0,travel=0,down=0,tilt=0
 const pin=(id,x,y,show)=>{
   const node=document.getElementById(id)
   node.style.left=(cx+x*unit)+'px'
   node.style.top=(cy-y*unit)+'px'
   node.style.visibility=show?'visible':'hidden'
   return node
 }
 function draw(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!state||!w||!h)return
   const dpr=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2000000/(w*h)))
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
     canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
   }
   const n=state.rows.length,sign=n%2?-1:1,edge=bottom+n*pitch
   const track=edge+.335,done=n===M,ready=state.count===N
   const guide=!state.look&&!state.locked&&!done
   const tool=sign*clamp(8*state.count/N-4,-3.46,3.46),end=4*sign
   const strike=sign*(3-2*travel),height=track+.6-.43*down
   unit=Math.min(w/(w>h*1.1?12.25:10.4),h/8.7)*scale
   cx=w/2+unit*panX;cy=h/2+unit*(panY+(done?0:track*clamp(scale-1,0,1)))
   c.setTransform(dpr,0,0,dpr,0,0)
   c.clearRect(0,0,w,h)
   c.translate(cx,cy);c.scale(unit,unit)
   if(scene.naturalWidth)c.drawImage(scene,-6.1,-3.51,12.29,6.92)
   c.fillStyle='#2c160e';c.fillRect(-4.02,-3.13,8.04,6.17)
   for(let x=0;x<N;x++){
     c.fillStyle=x%2?'#c29872':'#efcf98'
     c.fillRect(-4+(x+.5)*8/N-.011,-3.13,.022,6.17)
   }
   const rows=n-state.staged
   if(rows)c.drawImage(rug,0,(M-rows)*8,rug.width,rows*8,-4,-bottom-rows*pitch,8,rows*pitch)
   for(let row=rows;row<=n&&!done;row++){
     const gap=row===n?.304:(row-rows+1)*.032
     const colors=row===n?state.active:state.rows[row]
     for(let i=0;i<N;i++)if(colors[i]>=0){
       const x=(i+.5)*8/N-4
       const zone=Math.min(3,Math.floor(2-sign*x/2))
       const y=bottom+(row+1)*pitch+gap*(1+.165*Math.cos(x*Math.PI/8))*clamp(1+zone-packed,0,1)
       c.fillStyle=dyes[colors[i]];c.fillRect(x-4/N,-y,8.2/N,pitch)
     }
   }
   if(!done){
     c.save()
     c.translate(ready?strike:tool,ready?-height:-track)
     c.lineWidth=.016;c.strokeStyle='#ffd09a';c.fillStyle='#7a391c'
     if(ready){
       c.fillRect(-.105,-.61,.21,.6);c.strokeRect(-.105,-.61,.21,.6)
       c.fillStyle='#d9c4b2'
       for(let i=0;i<20;i++)c.fillRect(-.97+i*.1,0,.047,.45)
       c.fillStyle='#843e1f';c.fillRect(-1,-.125,2,.24);c.strokeRect(-1,-.125,2,.24)
       c.fillStyle='#edb765'
       for(let i=-4;i<=4;i++)c.fillRect(.21*i-.032,-.04,.064,.064)
     }else{
       c.rotate(tilt)
       c.beginPath();c.ellipse(0,0,.59,.157,0,0,Math.PI*2);c.fill();c.stroke()
       c.fillStyle=dyes[state.selected];c.fillRect(-.25,-.085,.5,.17);c.strokeRect(-.25,-.085,.5,.17)
     }
     c.restore()
   }
   pin('pinStart',tool,track,guide&&!ready)
   pin('pinEnd',end,track,guide&&!ready)
   pin('pinBeat',strike,height,guide&&ready).dataset.side=strike>0?'right':'left'
   const line=pin('passLine',tool,track,guide&&!ready&&Math.abs(end-tool)*unit>65)
   line.style.width=Math.abs(end-tool)*unit+'px';line.style.transform=sign>0?'':'rotate(180deg)'
 }
 function halt(){cancelAnimationFrame(frame);down=packed=travel=tilt=0}
 function press(impact,after,quick){
   const start=performance.now(),duration=reduced?70:quick?265:640
   let previous=0
   function tick(t){
     const u=4*clamp((t-start)/duration,0,1),i=Math.min(3,Math.floor(u))
     const drop=clamp((u-i)*1.85,0,1),lift=i===3?0:clamp((u-i-.6)*2.5,0,1)
     travel=i+lift;packed=i+drop;down=drop*(1-lift)
     if(Math.floor(packed)>previous)impact(previous=Math.floor(packed))
     draw()
     if(u<4)frame=requestAnimationFrame(tick)
     else{halt();after()}
   }
   frame=requestAnimationFrame(tick)
 }
 const observer=new ResizeObserver(draw)
 observer.observe(canvas)
 return {canvas,flat:true,halt,press,get scale(){return scale},
   change(s){
     state=s
     if(pattern!==s.custom){pattern=s.custom;fabric(rug,pattern.slice().reverse(),dyes)}
     draw()
   },
   world(x,y){
     const box=canvas.getBoundingClientRect()
     return {x:(x-box.left-cx)/unit,y:(cy+box.top-y)/unit}
   },
   zoom(value){scale=clamp(value,1,3.4);if(scale===1)panX=panY=0;draw()},
   orbit(x,y){panX=clamp(panX+x/unit,-3.5,3.5);panY=clamp(panY+y/unit,-2.5,2.5);draw()},
   drag(fraction){down=packed=fraction;draw()},
   shift(v){tilt=clamp(v,-.13,.13)},
   stop(){halt();state=null},
   reset(){scale=1;panX=panY=0;draw()}
 }
}
