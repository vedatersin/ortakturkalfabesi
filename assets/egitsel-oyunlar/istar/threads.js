// One geometric warp per column and one continuous, interlaced weft per pass.
// Coordinates are in the same world as the Blender rollers. Y increases up the loom.
import * as T from './actors/three-gltf.js?v=istar10'
import {COLS as N,ROWS as M} from './kilim.js?v=istar10'
import {dyes} from './designs.js?v=istar10'
export const W=8, left=-4, bottom=-2.79, pitch=5.03/M, dx=W/N
const {sin,cos,PI}=Math, clamp=(t,a,b)=>Math.min(b,Math.max(a,t))
const palette=dyes.map(d=>new T.Color(d))
const sector=6, seg=4, unit=seg*sector*6
const shadeVert=`
  attribute vec3 tint;
  varying vec3 linearTint;
  varying vec2 tex;
  varying vec3 norm;
  void main(){
    linearTint=tint; tex=uv; norm=normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
const shadeFrag=`
  varying vec2 tex;
  varying vec3 norm;
  varying vec3 linearTint;
  uniform sampler2D ply;
  void main(){
    vec3 n=normalize(norm);
    vec3 light=normalize(vec3(.57,.73,.83));
    float diffuse=dot(n,light);
    float fiber=texture2D(ply, tex).r;
    float sheen=pow(1.-abs(n.z),3.)*.105;
    vec3 lit=linearTint*(.51+.72*diffuse+.17*abs(n.z))*(.42+fiber*1.15);
    vec3 edge=vec3(.025,.019,.014)*max(0.,diffuse)+linearTint*sheen;
    gl_FragColor=vec4(max(vec3(.001),lit+edge),1.);
    #include <colorspace_fragment>
  }`
function plyTexture(){
  let seed=43
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const a=new Uint8Array(1024*128)
  for(let y=0;y<128;y++)for(let x=0;x<1024;x++){
    let w=x/1024,v=y/128,p=2*PI*(w*26-v*3)+.16*sin(2*PI*(w*4+v*3)),m=Math.pow(.5+.5*cos(p),.33)
    a[1024*y+x]=clamp(58+120*m+38*(random()-.5)+22*sin(6*p+v*38)*(.35+.6*random())+11*sin(12*p+w*60),0,255)
  }
  const t=new T.DataTexture(a,1024,128,T.RedFormat)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
  return t
}
function mesh(scene,mat,count,spans,wide=false){
  const g=new T.BufferGeometry(),points=count*(spans+1)*(sector+1)
  let v=new Float32Array(points*3),n=new Float32Array(points*3),c=new Float32Array(points*3),uv=new Float32Array(points*2)
  for(const [key,array,size] of [['position',v,3],['normal',n,3],['tint',c,3],['uv',uv,2]])g.setAttribute(key,new T.BufferAttribute(array,size))
  const idx=new (points>65535?Uint32Array:Uint16Array)(count*spans*sector*6)
  let j=0
  for(let t=0;t<count;t++)for(let i=0;i<spans;i++)for(let h=0;h<sector;h++){
    const p=(t*(spans+1)+i)*(sector+1)+h,b=p+sector+1
    if(wide){idx[j++]=p;idx[j++]=b;idx[j++]=p+1;idx[j++]=p+1;idx[j++]=b;idx[j++]=b+1}
    else{idx[j++]=p;idx[j++]=p+1;idx[j++]=b;idx[j++]=p+1;idx[j++]=b+1;idx[j++]=b}
  }
  g.setIndex(new T.BufferAttribute(idx,1))
  const obj=new T.Mesh(g,mat)
  obj.frustumCulled=false;scene.add(obj)
  return {g,v,n,c,uv,obj}
}
function dirty(part,from=0,to=null){
  for(let a of Object.values(part.g.attributes)){
    if(to!=null){a.clearUpdateRanges();a.addUpdateRange(from*a.itemSize,(to-from)*a.itemSize)}
    a.needsUpdate=true
  }
}
function circ(q,k,i,x,y,z,r,angle,warp,col,f,tilt,u){
  const a=k*3, b=k*2,l=sin(angle),d=cos(angle)
  q.v[a]=x+(warp?r*l:0);q.v[a+1]=y+(warp?0:r*l);q.v[a+2]=z+r*d
  q.n[a]=warp?l:-tilt*d;q.n[a+1]=warp?-tilt*d:l;q.n[a+2]=d
  q.c[a]=col.r*f;q.c[a+1]=col.g*f;q.c[a+2]=col.b*f
  q.uv[b]=u;q.uv[b+1]=i/sector
}
export function threads(scene){
  const mat=new T.ShaderMaterial({vertexShader:shadeVert,fragmentShader:shadeFrag,uniforms:{ply:{value:plyTexture()}}})
  const cloth=mesh(scene,mat,M,N*seg,true), moving=mesh(scene,mat,1,N*seg,true)
  const warp=mesh(scene,mat,N,13),flax=new T.Color('#e6c99c')
  const stride=(N*seg+1)*(sector+1)
  let known=[],gaps=[],prevDown=0,prevRows,prevWarp=''
  function fillRow(target,offset,row,data,base,loose=0,packed=0,side=1){
    let k=offset,sign=row%2?-1:1
    for(let j=0;j<=N*seg;j++){
      const s=j/seg,cell=Math.min(N-1,Math.floor(s)),x=left+s*dx, phase=(s-.5)*PI
      let d=data[cell]
      if(d==null||d<0)d=data[cell-1]??1
      const col=palette[d]||flax, v=s/N
      // Keep the weft continuous across the four bands. Only the strip
      // under the teeth is lowered on this stroke.
      let gap=loose
      if(packed>0){
        const part=Math.floor(packed),pos=2-x*side*.5
        const here=part===0?1:clamp((pos-part)*5+.5,0,1)
        const next=part>=3?0:clamp((pos-part-1)*5+.5,0,1)
        gap*=here*(1-(packed-part)*(1-next))
      }
      const y=base+gap*(1+.165*sin(v*PI)+.017*sin(v*PI*5))+.0015*sin(s*.76+row*9)
      const z=.016-sign*cos(phase)*(.011+gap*.041), r=pitch*(.578+.013*sin(s*1.73+row))
      const f=(.94+.072*sin(s*5.91+row*43)+.026*cos(row*3.41))*(.83+.21*v+.072*cos(phase)*-sign)
      for(let h=0;h<=sector;h++)circ(target,k++,h,x,y,z,r,h*2*PI/sector,false,col,f,sign*.43*sin(phase),s*.086+row*.318)
    }
  }
  // Nine loose picks form one block on the middle setting. Give each
  // enough space to settle visibly as the player pulls down the beater.
  function setFabric(rows,staged,down,side){
    if(rows!==prevRows){known=[];gaps=[];prevRows=rows}
    let first=rows.length
    const packed=rows.length-staged
    for(let i=0;i<rows.length;i++){
      const gap=i<packed?0:(i-packed+1)*.032
      if(known[i]===rows[i]&&gaps[i]===gap&&(!gap||!down&&!prevDown))continue
      first=Math.min(i,first)
      fillRow(cloth,stride*i,i,rows[i],bottom+pitch*(i+.5),gap,down,side)
      known[i]=rows[i];gaps[i]=gap
    }
    prevDown=down;known.length=gaps.length=rows.length
    if(first<rows.length)dirty(cloth,first*stride,rows.length*stride)
    cloth.g.setDrawRange(0,rows.length*N*unit)
  }
  // Open the shed around the moving shuttle. The two warp sets exchange depth after beating.
  function shed(edge,track,parity,amount){
    let id=[edge,track,parity,amount.toFixed(3)].join('|')
    if(id===prevWarp)return
    prevWarp=id
    let k=0
    for(let i=0;i<N;i++){
      const x=left+(i+.5)*dx,side=parity*(i%2?-1:1),height=2.92
      let w=Math.max(.065,Math.min(track-edge,(height-edge)*.65))
      for(let j=0;j<=13;j++){
        let v=j<=5?j/5:1+(j-5)/8
        let y=j<=5?edge+w*v:edge+w+(height-edge-w)*(v-1)
        let t=j<=5?v:2-v,z=side*(.007+amount*.165*t)+.004*sin(i*41)
        let r=(.0117+.00075*sin(i*39.1))*(1+.07*cos(y*35+i))
        let f=(.63+.26*(x+4)/8+.11*sin(i*29))*(1+side*amount*.24)*(.65+.35*Math.min(1,t*4))
        for(let h=0;h<=sector;h++)circ(warp,k++,h,x,y,z,r,h*2*PI/sector,true,flax,f,side*(j<=5?.26:-.05),y*.66+i*.23)
      }
    }
    dirty(warp)
  }
  function sync(state,down=0,reopen=1){
    const {rows,active,count}=state, index=rows.length,edge=bottom+pitch*index,sign=index%2?-1:1
    const track=edge+.335, base=edge+pitch*.5, gap=track-base
    setFabric(rows,state.staged,down,sign)
    shed(edge-.01,track,sign,index===M?0:Math.min(1-down/4,reopen))
    moving.obj.visible=count>0&&index<M
    if(moving.obj.visible){
      fillRow(moving,0,index,active,base,gap,down,sign)
      dirty(moving)
      moving.g.setDrawRange((sign>0?0:N-count)*unit,count*unit)
    }
    return {track,sign}
  }
  return sync
}
