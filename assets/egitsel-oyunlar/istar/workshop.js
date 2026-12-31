// Three.js workshop. All props are batched once by surface, without shadow
// maps or render targets. The loom occupies the clear volume in front of z=0.
export function workshop(T, scene) {
  const root = new T.Group()
  root.name = 'Dokuma atölyesi'
  scene.add(root)
  let seed = 57
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const {min,max,cos,sin,PI} = Math
  const tau = 2*PI
  function surface(w,h) {
    const el = document.createElement('canvas')
    el.width=w; el.height=h
    return el.getContext('2d')
  }
  function ramp(g,colors) {
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
    return g
  }
  function glow(c,x,y,w,h,tint) {
    c.save()
    c.translate(x,y); c.scale(w,h)
    c.fillStyle=ramp(c.createRadialGradient(0,0,0,0,0,1),[tint,tint.slice(0,7)+'00'])
    c.fillRect(-1,-1,2,2)
    c.restore()
  }
  function patina(c,roughness=1) {
    c.save()
    c.globalCompositeOperation='soft-light'
    c.imageSmoothingEnabled=true
    for(const scale of [76,29,9,2]) {
      const n=surface(Math.ceil(c.canvas.width/scale),Math.ceil(c.canvas.height/scale))
      const noise=n.createImageData(n.canvas.width,n.canvas.height)
      for(let i=0;i<noise.data.length;i+=4) {
        noise.data[i]=noise.data[i+1]=noise.data[i+2]=rand()*255
        noise.data[i+3]=255
      }
      n.putImageData(noise,0,0)
      c.globalAlpha=(scale>9 ? .22 : .15)*roughness
      c.drawImage(n.canvas,0,0,c.canvas.width,c.canvas.height)
    }
    c.restore()
  }
  // UVs start in the bottom left. RGB vertex multipliers encode the same
  // window-light direction across all surfaces, including the lathed vessels.
  function batch(name,c=null,transparent=false,side=T.DoubleSide) {
    const position=[],uv=[],color=[],index=[]
    function vertex(p,u,v,tint=0xffffff,value=1) {
      const r=tint>>16, g=tint>>8&255, b=tint&255
      position.push(...p); uv.push(u,v)
      color.push((r*value/255)**2.16,(g*value/255)**2.16,(b*value/255)**2.16)
    }
    function quad(a,b,d,e,tint,values=[1,1,1,1],u0=0,v0=0,u1=1,v1=1) {
      const i=position.length/3
      vertex(a,u0,v0,tint,values[0]);vertex(b,u1,v0,tint,values[1])
      vertex(d,u1,v1,tint,values[2]);vertex(e,u0,v1,tint,values[3])
      index.push(i,i+1,i+2,i,i+2,i+3)
    }
    function mount() {
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.BufferAttribute(new Float32Array(position),3))
      geo.setAttribute('color',new T.BufferAttribute(new Float32Array(color),3))
      geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2))
      geo.setIndex(index)
      let map=null
      if(c){
        map=new T.CanvasTexture(c.canvas)
        map.colorSpace=T.SRGBColorSpace
      }
      const mat=new T.MeshBasicMaterial({map,vertexColors:true,side,toneMapped:false,transparent,depthWrite:!transparent,forceSinglePass:true})
      const mesh=new T.Mesh(geo,mat)
      mesh.name=name
      root.add(mesh)
    }
    return {quad,mount}
  }
  const plain=batch('Toprak ve bakır')
  // Soft local contact under objects is projected only on the horizontal
  // surface that supports each object, so no per-light shadow pass is needed.
  const ao=surface(128,128)
  glow(ao,64,64,64,64,'#160705b4')
  glow(ao,64,64,34,34,'#0b0403d0')
  const shade=batch('Temas gölgeleri',ao,true)
  function shadow(x,y,z,w,d) {
    const h=y+.003
    shade.quad([x-w,h,z+d],[x+w,h,z+d],[x+w,h,z-d],[x-w,h,z-d])
  }
  // Keep the field behind the cotton warps very quiet. A broad transition
  // toward the sunlit plaster on the right is visible as the camera turns.
  const wall=surface(1536,512)
  wall.fillStyle=ramp(wall.createLinearGradient(0,0,0,512),['#462214','#32170e','#4d2818','#2f150d','#1b0d09'])
  wall.fillRect(0,0,1536,512)
  glow(wall,688,203,450,303,'#1d0d0ad9')
  glow(wall,1232,164,351,320,'#e9914e99')
  glow(wall,1080,378,230,128,'#ff9f5032')
  glow(wall,444,245,186,210,'#110704d1')
  glow(wall,252,160,210,234,'#a4633330')
  wall.fillStyle='#200e0a75';wall.fillRect(0,424,1536,88)
  patina(wall)
  const clay=batch('Kireç sıva',wall,false,T.FrontSide)
  // At oblique mobile angles the eye can sit above the ceiling or below
  // the boards. One-sided walls are visible only from inside the workshop.
  const shell=batch('Atölye içi',null,false,T.FrontSide)
  shell.quad([-28,-20,-4.08],[28,-20,-4.08],[28,20,-4.08],[-28,20,-4.08],0x2b130c)
  clay.quad([-12,-3.5,-4],[12,-3.5,-4],[12,4.5,-4],[-12,4.5,-4])
  clay.quad([-12,-3.5,6],[-12,-3.5,-4],[-12,4.5,-4],[-12,4.5,6],0x664a42)
  clay.quad([12,-3.5,-4],[12,-3.5,6],[12,4.5,6],[12,4.5,-4],0x865948)
  shell.quad([-12,4.47,-4],[12,4.47,-4],[12,4.47,20],[-12,4.47,20],0x24100b,[1,.9,.7,.8])
  for(let j=0;j<18;j++){
    const z=-3.98+1.38*j
    shell.quad([-12,4.461,z],[12,4.461,z],[12,4.461,z+.25],[-12,4.461,z+.25],0x502210,[.78,.97,.42,.36])
  }
  // Planked floor. The perspective of the cast bars is baked onto a plane.
  const floor=surface(1280,512)
  floor.fillStyle='#4f2714';floor.fillRect(0,0,1280,512)
  for(let i=0;i<19;i++){
    floor.fillStyle=i%3?'#39180e85':'#8a512744'
    floor.fillRect(i*72,0,71,512)
    floor.fillStyle='#1a0b08';floor.fillRect(i*72,0,3,512)
    floor.fillStyle='#a067394d';floor.fillRect(i*72+3,0,1,512)
  }
  floor.save()
  floor.transform(1,0,-.86,1,0,0)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    floor.fillStyle='#ffb45642';floor.fillRect(932+i*87,73+j*109,81,98)
  }
  floor.restore()
  glow(floor,1002,158,350,300,'#ef954745')
  glow(floor,640,256,394,109,'#160907e0')
  for(const x of [408,872])glow(floor,x,256,53,23,'#0c0504e7')
  for(const x of [245,952])glow(floor,x,109,195,93,'#0f0605df')
  patina(floor)
  const boards=batch('Döşeme',floor,false,T.FrontSide)
  boards.quad([-12,-3.47,4],[12,-3.47,4],[12,-3.47,-4],[-12,-3.47,-4])
  boards.quad([-12,-3.47,12],[12,-3.47,12],[12,-3.47,4],[-12,-3.47,4],0xffffff,[.26,.29,1,1],0,1,1,0)
  shell.quad([-12,-3.48,20],[12,-3.48,20],[12,-3.48,-4],[-12,-3.48,-4],0x301209)
  for(const dx of [-1,1])for(const dz of [-1,1])shadow(5.85+dx*.755,-3.47,-.6+dz*.41,.39,.24)
  shadow(-7.39,-3.47,-1.63,2.18,1.24)
  shadow(5.76,-3.47,-.61,1.63,.77)
  // Wood grain shared across shelf boards, window joinery and low tables.
  const grain=surface(512,128)
  grain.fillStyle='#f6e6cc';grain.fillRect(0,0,512,128)
  for(let n=0;n<270;n++){
    const y=rand()*128, x=rand()*512-180
    grain.lineWidth=.3+rand()*1.7
    grain.strokeStyle=rand()<.45?'#fffdea65':'#71321a26'
    grain.beginPath();grain.moveTo(x,y)
    grain.bezierCurveTo(x+80,y+rand()*10-5,x+144,y-5*rand(),x+170+rand()*320,y+rand()*4-2)
    grain.stroke()
  }
  patina(grain,.6)
  const wood=batch('Ceviz işçiliği',grain)
  function board(x,y,z,w,h,d,tint=0x86512e,turn=0) {
    const co=cos(turn),si=sin(turn)
    const p=(i,j,k)=>[x+(co*w*i-si*d*k)/2,y+h*j/2,z+(si*w*i+co*d*k)/2]
    const a=p(-1,-1,1), b=p(1,-1,1), c=p(1,1,1), e=p(-1,1,1)
    const f=p(-1,-1,-1), g=p(1,-1,-1), l=p(1,1,-1), m=p(-1,1,-1)
    if(w>h)wood.quad(a,b,c,e,tint,[.64,.84,1.12,.77])
    else wood.quad(e,a,b,c,tint,[.72,.53,.69,1.02])
    wood.quad(e,c,l,m,tint,[1.13,1.5,1.1,.84])
    wood.quad(a,b,g,f,tint,[.51,.56,.32,.35])
    wood.quad(f,a,e,m,tint,[.45,.6,.72,.5])
    wood.quad(b,g,l,c,tint,[1.12,.79,.86,1.25])
    wood.quad(g,f,m,l,tint,[.72,.63,.74,.76])
  }
  board(0,3.76,-3.85,24,.32,.25,0x592b1b)
  for(const x of [-10,-5.35,5.5,10])board(x,.14,-3.79,.28,7.31,.28,0x602f1d)
  // One gently undulating tapestry on a rail behind the wool rack.
  const rug=surface(384,640)
  rug.fillStyle='#651611';rug.fillRect(0,0,384,640)
  for(const [w,t] of [[12,'#271713'],[22,'#c88d53'],[26,'#2c2a21'],[44,'#a76a34'],[50,'#51170e']]){
    rug.strokeStyle=t; rug.lineWidth=6; rug.strokeRect(w,w,384-2*w,640-2*w)
  }
  function lozenge(x,y,r,color){
    rug.fillStyle=color
    for(let i=-r;i<=r;i++){
      const d=r-Math.abs(i)
      rug.fillRect(x-6*d-3,y+i*6-3,6+d*12,6)
    }
  }
  for(let j=0;j<3;j++){
    let y=143+176*j
    lozenge(192,y,15,'#cb9760');lozenge(192,y,13,'#1f312d')
    lozenge(192,y,9,'#d69c62');lozenge(192,y,7,'#821f16');lozenge(192,y,3,'#e6b577')
    for(let i of [-1,1])for(let a of [-1,1]){
      lozenge(192+92*i,y+47*a,6,'#c88b4f');lozenge(192+92*i,y+47*a,4,'#26221a')
      lozenge(192+92*i,y+47*a,1,'#c88b4f')
    }
  }
  rug.fillStyle='#170a0635'
  for(let y=0;y<640;y+=3)rug.fillRect(0,y,384,1)
  patina(rug)
  const tapestry=batch('Asılı kilim',rug)
  const fold=t=>[-8.73+t*3.13, -3.48+.066*cos(41*t)+.043*sin(27*t)]
  for(let i=0;i<70;i++){
    const a=i/70,b=(i+1)/70,[x,z]=fold(a),[xx,zz]=fold(b), va=.61-.083*sin(a*41),vb=.61-.083*sin(b*41)
    tapestry.quad([x,-1.21,z],[xx,-1.21,zz],[xx,3.58,zz],[x,3.58,z],0xffffff,[va*.55,vb*.55,vb,va],a,0,b,1)
  }
  board(-7.17,3.6,-3.46,3.74,.094,.13,0x91532a)

  // Wound skeins. Curved thread lines share one grayscale texture while the
  // vertex colors on each ellipsoid hold warm rim light and contact shadow.
  const fiber=surface(384,192)
  fiber.fillStyle='#f5ebda';fiber.fillRect(0,0,384,192)
  for(let j=-72;j<260;j+=6){
    fiber.strokeStyle='#30171078';fiber.lineWidth=2.2
    fiber.beginPath();fiber.moveTo(0,j-48);fiber.bezierCurveTo(135,j+39,245,j+46,384,j-44);fiber.stroke()
  }
  function winding(x,y,angle,w) {
    fiber.save();fiber.translate(x,y);fiber.rotate(angle)
    for(let j=-w;j<w;j+=5){
      fiber.strokeStyle='#48322be0';fiber.lineWidth=6;fiber.beginPath()
      fiber.moveTo(-150,j+33);fiber.quadraticCurveTo(0,j-33,150,j+34);fiber.stroke()
      fiber.strokeStyle='#fffcec';fiber.lineWidth=3.8;fiber.stroke()
    }
    fiber.restore()
  }
  winding(122,124,.6,23);winding(228,114,-.86,35);winding(295,83,.45,24)
  patina(fiber,1.5)
  const threads=batch('Yün yumakları',fiber)
  function skein(x,y,z,r,dyed) {
    if(y<1.8)shadow(x-.055,y,z,r*1.52,r*.95)
    const bend=.3+rand()*.85,offset=rand()*.2
    function p(i,j) {
      const a=i*tau, b=j*PI-PI*.5
      const s=sin(a)*cos(b), t=sin(b), q=cos(a)*cos(b)
      const u=s*cos(bend)+t*sin(bend),v=-s*sin(bend)+t*cos(bend)
      const light=.39+.46*max(0,u*.71+v*.50+q*.52)+.142*v+.11*u+.063*q
      return [[x+r*u*1.16,y+r+r*v,z+r*q],light]
    }
    for(let i=0;i<18;i++)for(let j=0;j<12;j++){
      const l=i/18-.5,k=l+1/18,b=j/12,t=b+1/12
      const [p0,a]=p(l,b),[p1,h]=p(k,b),[p2,c]=p(k,t),[p3,d]=p(l,t)
      threads.quad(p0,p1,p2,p3,dyed,[a,h,c,d],l+.4+offset,b,k+.4+offset,t)
    }
  }
  const rackX=-7.39,rackZ=-1.63
  for(const s of [-1,1])board(rackX+1.68*s,-.85,rackZ,.18,5.29,1.21,0x90552b)
  board(rackX,-.92,rackZ-.57,3.33,5.14,.12,0x35150f)
  const reds=[0x991a12,0xc63423,0xf23b24]
  const rows=[
    [0x591929,0x8f4d32,0x9f1b1e,0x6a1422],
    [0x5c6843,0x1e5861,0x256973,0x325f61],
    [0xc1842c,0xea9e2e,0xcf9045,0xf4d1a2],
    [0xe9b06c,0xe9c8a2,0xebd0ad,0xe59127],
    [reds[0],reds[1],reds[2],reds[1]]
  ]
  for(let j=0;j<6;j++){
    const h=-3.18+j*.944
    board(rackX,h,rackZ,3.61,.11,1.28,0xa76637)
    board(rackX,h+.053,rackZ+.65,3.67,.041,.06,0xb5763e)
    board(rackX,h-.071,rackZ+.6,3.46,.061,.07,0x552516)
    if(j<5)for(let i=0;i<4;i++){
      skein(rackX-1.166+i*.774+rand()*.051,h+.055,rackZ+.14+rand()*.12,.326+rand()*.045,rows[j][i])
    }
  }
  for(let i=0;i<3;i++)skein(rackX-.81+i*.79,1.6,rackZ+.02,.372,reds[i])
  skein(rackX-.42,2.18,rackZ-.043,.31,0xb84729)
  // A deep casement cut into an angled side wall. Muntins, reveal, trim and
  // sill have real thickness for the two side views of the loom.
  const glass=surface(512,640)
  glass.fillStyle=ramp(glass.createLinearGradient(0,0,0,640),['#ebc38f','#fffbea','#ffe8ad','#edaa53'])
  glass.fillRect(0,0,512,640)
  for(let i=0;i<220;i++){
    const x=rand()*512,y=rand()*640
    if(y<426&&y>129)continue
    const r=6+rand()*36
    glow(glass,x,y,r,r,rand()>.48?'#87854264':'#fffbd895')
  }
  const panes=batch('İkindi güneşi',glass)
  const turn=.794, left=5.63, back=-2.03
  const at=(u,y,d=0)=>[left+u*cos(turn)-d*sin(turn),y,back+u*sin(turn)+d*cos(turn)]
  const trim=(u,y,d,w,h,th,col)=>board(...at(u,y,d),w,h,th,col,turn)
  const point=(u,y)=>at(u,y,-.25)
  panes.quad(point(0,-1.92),point(4.24,-1.92),point(4.24,3.68),point(0,3.68))
  // Surrounding wall, beyond the glazing.
  clay.quad(at(-3,-3.5,-.36),at(7,-3.5,-.36),at(7,5.1,-.36),at(-3,5.1,-.36),0xffe4bb,[.67,.83,1.01,1.06],.58,0,.92,1)
  trim(-1.34,3.71,-.18,2.75,.29,.35,0x694326)
  trim(-1.34,-3.25,-.18,2.75,.32,.35,0x502717)
  for(let i=0;i<=4;i++){
    const main=i===0||i===4
    trim(i*1.06,.88,-.06,main ? .22 : .067,5.7,main ? .51 : .18,main?0xdb9047:0xaa6127)
    if(main)trim(i*1.06,.88,.2,.31,5.77,.08,0xae6632)
    else trim(i*1.06-.034,.88,.032,.022,5.64,.037,0xffbd68)
  }
  for(let i=0;i<=4;i++){
    trim(2.12,i*1.4-1.92,-.051,4.32,i===0||i===4 ? .23 : .09,.19,0xbc7536)
    trim(2.12,i*1.4-1.867,.035,4.3,.016,.032,0xf8b567)
  }
  trim(2.12,-1.92,.123,4.53,.15,.88,0xd29452)
  trim(2.12,-2.08,.083,4.57,.18,.62,0xb56e36)
  trim(2.12,-2.78,-.1,4.67,1.47,.4,0x784023)
  for(const dx of [-1,1])for(const dz of [-1,1])board(5.85+dx*.755,-2.99,-.6+dz*.41,.15,.96,.16,0x814826)
  board(5.85,-2.5,-.6,1.98,.15,1.2,0xb5703a)
  board(5.85,-2.652,-.6,1.78,.166,1.04,0x764122)
  function pitcher(x,y,z,f,col) {
    const rings=[[0,.19],[.03,.22],[.08,.214],[.29,.297],[.44,.295],[.54,.24],[.64,.142],[.79,.104],[.84,.112],[.85,.14],[.89,.142],[.9,.127],[.893,.082],[.74,.082]]
    shadow(x-.038*f,y,z,.43*f,.38*f)
    for(let i=0;i<32;i++)for(let j=0;j<rings.length-1;j++){
      const a=i*tau/32,b=(i+1)*tau/32
      const p=(t,k)=>[x+sin(t)*rings[k][1]*f,y+rings[k][0]*f,z+cos(t)*rings[k][1]*f]
      const light=(t,k)=>{
        const h=rings[k][0]
        return k>=12 ? .23 : (.56+.44*max(0,.98*sin(t)+.39*cos(t))+.24*h+.13*max(0,cos(t)))*(.55+min(1,h*5)*.44)
      }
      plain.quad(p(a,j),p(b,j),p(b,j+1),p(a,j+1),j===5||j===1||j===9?0xffcd85:col,[light(a,j),light(b,j),light(b,j+1),light(a,j+1)])
    }
  }
  pitcher(5.63,-2.425,-.39,1.52,0xcf6231)
  pitcher(6.24,-2.425,-.27,.95,0x4e8273)
  pitcher(rackX-1.15,1.6,rackZ,1.46,0xb16436)
  // The broad warm scatter on the plaster fades before the center of the warp.
  const haze=surface(192,192)
  glow(haze,96,96,96,96,'#ffb95c56')
  glow(haze,96,96,54,54,'#ffdc832d')
  const scatter=batch('Işık halesi',haze,true)
  scatter.quad(at(-2.35,-2.7,.62),at(5.28,-2.7,.62),at(5.28,5.85,.62),at(-2.35,5.85,.62))
  // A vine outside the window filters the bright area into smaller shapes.
  const foliage=[0x737328,0xb6a643,0x78913f,0xa29631,0x6e772d,0xcb9e31]
  for(let k=0;k<7;k++){
    const u0=.25+k*.48,len=5+Math.floor(rand()*9),y0=3.87
    let last=at(u0, y0, .24)
    for(let j=1;j<=len;j++){
      const u=u0+.1*sin(j*.84+k),v=y0-.15*j
      const loc=at(u,v,.24),delta=p=>[p[0]+.024,p[1],p[2]+.023]
      plain.quad(last,delta(last),delta(loc),loc,0x806224)
      last=loc
      const a=-PI*.5+(rand()-.5)*3.84,r=.16+rand()*.25,h=.24
      const o=at(u,v,h)
      const leaf=(a1,b1,d)=>at(u+r*(a1*cos(a)-b1*sin(a)),v+r*(a1*sin(a)+b1*cos(a)),h+d)
      const tone=foliage[Math.floor(rand()*foliage.length)]
      // Slight V about the midrib. Adjacent leaf pairs catch different light.
      const end=leaf(1,0,.066)
      for(const side of [-1,1]){
        const t=leaf(.28,side*.32,-.047),q=leaf(.65,side*.29,.019)
        plain.quad(o,t,q,end,tone,[.72,.97+.07*side,1.06+.19*side,1.12])
      }

    }
  }
  for(const b of [shell,plain,clay,boards,wood,tapestry,threads,panes,shade,scatter])b.mount()
  return root
}
