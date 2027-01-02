import * as T from './actors/three-gltf.js?v=istar11'
import {threads,dx} from './threads.js?v=istar11'
import {COLS as N,ROWS as M} from './kilim.js?v=istar11'
import {dyes} from './designs.js?v=istar11'
import {workshop} from './workshop.js?v=istar11'

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const {cos,sin,PI}=Math
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const q=k=>document.getElementById(k)
export async function build(){
 const canvas=q('world')
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'})
 renderer.outputColorSpace=T.SRGBColorSpace
 const scene=new T.Scene()
 scene.background=new T.Color('#2c180f')
 const camera=new T.PerspectiveCamera(28.6,1,.08,65)
 scene.add(new T.HemisphereLight(0xffedd8,0xffbea0,1.5))
 const sun=new T.DirectionalLight(0xffe0b0,2.27)
 sun.position.set(6,5,3.8);scene.add(sun)
 const bounce=new T.DirectionalLight(0xffe6d8,.78)
 bounce.position.set(-3,2,4);scene.add(bounce)
 const loader=new T.GLTFLoader()
 const [frame,shuttle,kirkit]=await Promise.all(['frame','shuttle','kirkit'].map(async n=>{
   const g=await loader.loadAsync(new URL('loom/'+n+'.glb',import.meta.url).href)
   scene.add(g.scene);return g.scene
 }))
 const yarn=[]
 shuttle.traverse(m=>{if(m.material?.name.startsWith('Bobbin'))yarn.push(m.material)})
 workshop(T,scene)
 const updateThreads=threads(scene)
 // Soft local contact shadows follow the movable tools in world space.
 const tex=document.createElement('canvas');tex.width=tex.height=128
 const pen=tex.getContext('2d'),gradient=pen.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'#160907ba');gradient.addColorStop(.5,'#1c090977');gradient.addColorStop(1,'#190a0900')
 pen.fillStyle=gradient;pen.fillRect(0,0,128,128)
 const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,depthWrite:false,opacity:.74}))
 scene.add(shadow)
 const edgeMat=new T.MeshStandardMaterial({color:0xe8c797,roughness:.93})
 const bridges=new T.InstancedMesh(new T.CylinderGeometry(.016,.016,1,7),edgeMat,N*2)
 const transform=new T.Object3D()
 for(let i=0;i<N;i++)for(let at of [0,1]){
   transform.position.set(-4+(i+.5)*dx,at?2.97:-2.96,.126)
   transform.rotation.x=at?.75:-.75;transform.scale.set(1,.43,1);transform.updateMatrix()
   bridges.setMatrixAt(2*i+at,transform.matrix)
 }
 scene.add(bridges)
 let w,h,worldH,state,track=-2.45,beat=0,angle=.17,tilt=.086,scale=1,sway=0,open=1
 let entrance=0,entryFrame
 let queued=false,active=false,orbitX=0,orbitY=0
 let travel=0,packed=0,moveFrame=null,lastSize='',timer
 const pins={a:q('pinStart'),b:q('pinEnd'),k:q('pinBeat')}
 function resize(){
   if(!active||!canvas.clientWidth||!canvas.clientHeight)return
   w=canvas.clientWidth;h=canvas.clientHeight
   let ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(3100000/(w*h)))
   if(lastSize!==[w,h,ratio].join()){
     lastSize=[w,h,ratio].join()
     renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
   }
   camera.aspect=w/h
   worldH=Math.max(7.63,(matchMedia('(max-aspect-ratio: 11/10)').matches?10.35:12.3)/camera.aspect)
   camera.updateProjectionMatrix();request()
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas)
 function cameraPose(){
   const az=angle+.29*entrance,el=tilt+.115*entrance
   const d=(worldH+1.1*Math.abs(sin(angle))+.9*Math.abs(sin(tilt)))/(2*Math.tan(28.6*PI/360)*scale*(1+.82*entrance))
   const y=clamp(orbitY-1.53*entrance+(state.rows.length===M?0:clamp(track,-2,2))*clamp((scale-1)*1.15,0,1),-2.6,2.6)
   const x=clamp(orbitX-1.38*entrance,-3.75,3.75)
   camera.position.set(x+d*sin(az)*cos(el),Math.max(-3.24,y+d*sin(el)),d*cos(az)*cos(el))
   camera.lookAt(x,y,0);camera.updateMatrixWorld()
 }
 const vec=new T.Vector3()
 function project(x,y,z=.2){
   vec.set(x,y,z).project(camera)
   return {x:w*(vec.x+1)/2,y:h*(1-vec.y)/2}
 }
 function pin(el,x,y,z,show){
   const p=project(x,y,z)
   el.style.left=p.x+'px';el.style.top=(canvas.offsetTop+p.y)+'px'
   el.style.visibility=show?'visible':'hidden'
 }
 function paint(){
   queued=false
   if(!active||!state||!w||!h)return
   const {rows,count,selected,locked,look}=state
   const i=rows.length,done=i===M,ready=count===N
   const pos=updateThreads(state,packed,open)
   track=pos.track
   cameraPose()
   const x=pos.sign*(count*dx-4)
   let fit=clamp(x,-3.51,3.51)
   const passY=pos.track+.046*sin(PI*(x+4)/8)
   shuttle.visible=!done&&!ready
   shuttle.position.set(fit,passY,0)
   shuttle.rotation.set(.12,-.035*pos.sign,clamp(sway,-.11,.11))
   for(const mat of yarn)mat.color.set(dyes[selected]||'#ede0c6')
   kirkit.visible=!done&&ready
   const strikeX=pos.sign*(3-2*travel)
   kirkit.scale.x=1.21
   kirkit.position.set(strikeX,pos.track+.46+.18*(1-beat)-.304*beat,.205)
   kirkit.rotation.set(.02+.18*(1-beat),-.07,-pos.sign*.07*(1-beat))
   // The teeth stay in front of the warp while the shuttle passes between sets.
   shadow.visible=!done;shadow.position.set((ready?strikeX:fit)-.055,ready?kirkit.position.y-.48:passY-.12,ready?.194:-.106)
   shadow.scale.set(ready?2.2:1.55,ready?.45:.27,1)
   pin(pins.a,fit,passY,.04,!ready&&!done&&!look&&!locked)
   const targetX=pos.sign*4
   pin(pins.b,targetX,passY,.02,!ready&&!done&&!look&&!locked)
   pin(pins.k,strikeX,kirkit.position.y,.32,ready&&!done&&!look&&!locked)
   pins.k.dataset.side=strikeX>0?"right":"left"
   if(!ready&&!done){
     const pos=project(fit,passY,.04)
     pins.a.classList.toggle('low',pos.y<h*.18)
     const end=project(targetX,passY,.02)
     const line=q('passLine'),length=Math.hypot(end.x-pos.x,end.y-pos.y)
     line.style.left=pos.x+'px';line.style.top=(canvas.offsetTop+pos.y)+'px'
     line.style.width=length+'px'
     line.style.transform='rotate('+Math.atan2(end.y-pos.y,end.x-pos.x)+'rad)'
     line.style.visibility=length>65&&!look&&!locked?'visible':'hidden'

   }
   if(ready||done)q('passLine').style.visibility='hidden'
   renderer.render(scene,camera)
 }
 function request(){if(!queued&&active){queued=true;requestAnimationFrame(paint)}}
 function change(s){
   if(!active){active=true;resize()}
   state=s;request()
 }
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,0,1),0)
 function world(clientX,clientY){
   const r=canvas.getBoundingClientRect()
   ray.setFromCamera({x:2*(clientX-r.left)/r.width-1,y:1-2*(clientY-r.top)/r.height},camera)
   return ray.ray.intersectPlane(plane,new T.Vector3())
 }
 function animate(duration,fn,done){
   cancelAnimationFrame(moveFrame)
   const start=performance.now()
   function frameAt(t){
     if(!active)return
     const u=clamp((t-start)/(reduced?70:duration),0,1)
     fn(u);request()
     if(u<1)moveFrame=requestAnimationFrame(frameAt)
     else done?.()
   }
   moveFrame=requestAnimationFrame(frameAt)
 }
 function press(impact,after,quick=false){
   // One hand gesture plays a row of four short, overlapping blows.
   // Between them the teeth lift clear before the handle slides across.
   const initial=beat
   let last=-1
   animate(quick?265:640,u=>{
     const n=Math.min(3,Math.floor(u*4)),phase=u*4-n
     const drop=Math.min(1,phase/.54)
     const lift=n===3?0:clamp((phase-.6)/.4,0,1)
     const depth=drop*drop*(3-2*drop)
     beat=(n===0?initial+(1-initial)*depth:depth)*(1-Math.sin(PI*lift/2))
     travel=n+lift*lift*(3-2*lift)
     packed=n+depth
     if(packed>=1&&Math.floor(packed)>last){
       last=Math.floor(packed)
       if(last===4)open=0
       impact(last)
     }
   },()=>{
     beat=travel=packed=0;after()
     if(active)animate(quick?82:125,u=>{open=1-(1-u)**2})
   })
 }
 function orbit(x,y,pan){
   if(pan){orbitX-=x*worldH/(scale*h);orbitY+=y*worldH/(scale*h)}
   else {angle=clamp(angle-x*.006,-.69,.69);tilt=clamp(tilt+y*.005,-.27,.39)}
   request()
 }
 function zoom(n){scale=clamp(n,1,3.4);if(scale===1){orbitX=0;orbitY=0}request()}
 function arrive(){
   if(reduced)return
   const t=performance.now()
   function approach(now){
     entrance=Math.pow(clamp(1-(now-t)/1350,0,1),3)
     request()
     if(entrance>0&&active)entryFrame=requestAnimationFrame(approach)
   }
   approach(t)
 }
 function reset(){
   cancelAnimationFrame(entryFrame);entrance=0
   angle=.17;tilt=.086;orbitX=orbitY=0;scale=1;request()
 }
 function halt(){
   cancelAnimationFrame(entryFrame);cancelAnimationFrame(moveFrame);clearTimeout(timer)
   entrance=beat=packed=travel=sway=0;open=1
   request()
 }
 function stop(){active=false;halt()}
 return {change,world,orbit,zoom,reset,arrive,press,halt,stop,canvas,
   get scale(){return scale},get track(){return track},
   animate,
   drag(p){beat=packed=p;request()},
   shift(v){sway=v;clearTimeout(timer);timer=setTimeout(()=>{sway=0;request()},130);request()}
 }
}
