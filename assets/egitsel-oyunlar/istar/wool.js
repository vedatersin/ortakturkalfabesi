// ISTAR • Dokuma yüzeyi ve yumaklar. Bütün lifler yerel olarak hesaplanır.
const TAU = Math.PI * 2
const { min, max, floor, sin, cos, sqrt, abs } = Math
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v
function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
}
function rgb(value) {
  let hex = String(value).trim().replace(/^#/, '')
  if (hex.length === 3) hex = hex.replace(/./g, x => x + x)
  const n = parseInt(hex.slice(0, 6), 16)
  return [n >> 16 & 255, n >> 8 & 255, n & 255]
}
// Leave the saturated dye visible in the valleys. Pale fibers on the raised
// ridges catch more of the workshop's warm light than the darker ground.
function woolDyes(palette) {
  const data = new Uint8ClampedArray(4 * 256 * palette.length)
  palette.forEach((color, i) => {
    const [r, g, b] = rgb(color)
    for (let j = 0; j < 256; ++j) {
      const k = 4 * (i * 256 + j), v = j / 163
      const shine = max(0, v - 1.02) ** 2 * 190 + v * 2.0
      data[k] = r*v + shine
      data[k+1] = g*v + shine*.85
      data[k+2] = b*v + shine*.77 + (1 - v) * 3
      data[k+3] = 255
    }
  })
  return new Uint32Array(data.buffer)
}

// The relief tile contains no dye. Its horizontal and vertical coordinates
// wrap at integer warp/weft cycles. A placement map lets loose strands cross
// the edge between two adjacent colors without having a grid painted on top.
const tileCache = new Map(), loomCache = new WeakMap()
function nap(dx, dy) {
  const key = dx*256+dy
  if (tileCache.has(key)) return tileCache.get(key)
  const w = 12*dx, h = 10*dy
  const shade = new Uint8ClampedArray(w*h), mx = new Int8Array(w*h), my = new Int8Array(w*h)
  const rnd = random(419)
  const noise = () => rnd() + rnd() + rnd() - 1.5
  const crimps = Float32Array.from({length:24*30}, noise)
  const sine = new Float32Array(8192)
  for (let i = 0; i < sine.length; ++i) sine[i] = sin(i * TAU / sine.length)
  const wave = v => sine[(v*8192|0)&8191]
  for (let y = 0, k = 0; y < h; ++y) {
    const row = (y+.5)/dy, v = row/10
    for (let x = 0; x < w; ++x, ++k) {
      const col = (x+.5)/dx, u = col/12
      const a = noise(), b = noise()
      // Subtle irregularity in the warp spacing and each reed strike.
      const wx = .029*wave(3*v + wave(5*u)*.13) + .011*wave(8*v + 4*u) + a*.016
      const wy = .049*wave(2*u + .1*wave(3*v)) + .022*wave(8*u + v) + .010*wave(18*u + v) + b*.016
      const Y = (row + wy)*3
      const j = floor(Y), py = Y - j - .5
      const X = (col + wx)*2 + .17*((j&1)-.5) + .04*wave(12*u+2*v)
      const i = floor(X), px = X - i - .5
      const lump = crimps[((j+30)%30)*24 + (i+24)%24]
      const hY = sqrt(max(0, 1 - 4*py*py)), hX = sqrt(max(0,1 - 4*px*px))
      const rib = wave(54*u + 15*v + py*.22 + .12*wave(v*30+u*9) + .055*a)
      const curl = wave(97*u + 35*v + .21*wave(24*u-30*v) + .13*b)
      const wool = .91 + .038*lump + .044*a + .028*b + .054*rib + .037*curl
      const round = .54 + .30*hY + .16*hX - .30*py + .11*px
      const spec = max(0,1 - 6*(py+.21)**2 - 1.5*(px-.14)**2)
      shade[k] = 171*(wool*round + .19*spec*spec + (rnd() < .014 ? rnd()*.24 : 0))
      // Rounded weft turns at the limits of a motif.
      const turn = .038*wave(v*30+.29) + .016*wave(v*9+u*2)
      const fly = rnd() < .065 ? .063 : 0
      mx[k] = floor(col + wx + turn + fly*a) - floor(col)
      my[k] = floor(row + wy + fly*b) - floor(row)
    }
  }
  // Loose hairs drift across the tight weft, each with a lit edge and
  // a small cast shadow. Wrap their ends onto the far edge of this tile.
  if (min(dx,dy) >= 13) {
    for (let i=0; i<1380; ++i) {
      const x0=rnd()*w, y0=rnd()*h, turns=noise()*.15
      const len=(.13+rnd()*.42)*dx, steps=Math.ceil(len)
      const arch=noise()*.166*dy
      const energy=(.24+rnd()*.76)*min(41,dx*1.1)
      for(let j=1;j<steps;j++) {
        const t=j/steps
        const x=floor(x0+len*t)%w
        const y=y0+turns*dy*t+arch*4*t*(1-t)
        const low=floor(y), f=y-low, k=(low+h)%h
        const glow=energy*4*t*(1-t)
        shade[k*w+x]+=glow*(1-f)
        shade[((k+1)%h)*w+x]+=glow*(f-.36*(1-f))
        shade[((k+2)%h)*w+x]-=.36*f*glow
      }
    }
  }
  const tex = {w,h,shade,mx,my}
  if (tileCache.size >= 5) tileCache.delete(tileCache.keys().next().value)
  tileCache.set(key, tex)
  return tex
}

function buildLoom(ctx, width, height, cols, rows, fringe) {
  // Kısa kenarlarda saçak, uzun kenarlarda ince bir boşluk bırak.
  const long = max(width,height), short = min(width,height)
  const ends = fringe ? Math.round(min(long*.052,short*.085)) : 0
  const trim = fringe ? Math.round(short*.012) : 0
  const side = width>height ? ends : trim
  const margin = width>height ? trim : ends
  const w = width - side*2, h = height - 2*margin
  const dx = min(64, max(8,Math.round(w/cols))), dy = min(64,max(9,Math.round(h/rows)))
  const tex = nap(dx,dy)
  const shade = new Uint8ClampedArray(w*h)
  const pick = new (cols*rows < 65536 ? Uint16Array : Uint32Array)(w*h)
  const pixels = ctx.createImageData(w,h)
  const warp = new Uint32Array(w), xs = new Uint32Array(w)
  const light = new Float32Array(w)
  const contrast = .22+.78*clamp((min(w/cols,h/rows)-2)/10)
  for (let x = 0; x < w; ++x) {
    const u = (x+.5)*cols/w
    warp[x] = floor(u)
    xs[x] = floor(u * dx) % tex.w
    light[x] = sin(.54*u)*3 + sin(2.14*u)*2 + (x/w-.5)*8
  }
  const rnd = random(3797)
  for (let y = 0, p = 0; y < h; ++y) {
    const v = (y+.5)*rows/h, j = floor(v), ty = (floor(v*dy)%tex.h)*tex.w
    const bank = 3.5*sin(.72*v) + 1.7*sin(v*5) + sin(v*10)*2
    for (let x = 0; x < w; ++x, ++p) {
      const k = ty+xs[x]
      const yi = max(0,min(rows-1,j+tex.my[k]))
      const xi = max(0,min(cols-1,warp[x]+tex.mx[k]))
      pick[p] = yi*cols+xi
      const selvage = min((w-1-x)*cols/w,x*cols/w,(h-1-y)*rows/h,v)
      const edge = selvage < .18 ? 1 - .23*(1-selvage/.18)**2 : 1
      shade[p] = (158 + (tex.shade[k]-158)*contrast + light[x] + bank + 8*(rnd()-.5)) * edge
    }
  }
  return {width,height,cols,rows,fringe,w,h,side,margin,pick,shade,pixels,words:new Uint32Array(pixels.data.buffer),prev:new Int32Array(cols*rows).fill(-2)}
}
function tassels(ctx, loom, rows) {
  const sideways = loom.width>loom.height
  const height = sideways ? loom.width : loom.height
  const margin = sideways ? loom.side : loom.margin
  const side = sideways ? loom.margin : loom.side
  const cells = sideways ? loom.rows : loom.cols
  if (margin<=2) return
  ctx.save()
  // Yatay kilimde yalnızca saçakların eksenlerini değiştir. Harfler dik kalır.
  if (sideways) ctx.setTransform(0,1,1,0,0,0)
  else ctx.setTransform(1,0,0,1,0,0)
  ctx.lineCap = 'round'
  const rnd = random(347)
  const knots = min(92,max(20,Math.round(cells*1.4)))
  const span = (sideways ? loom.h : loom.w)/knots
  const stroke = (x,y,b,c,tail,sign,offset,tone,size) => {
    ctx.beginPath();ctx.moveTo(x+offset,y-sign)
    ctx.quadraticCurveTo(x+.32*b+offset,y+.3*tail, x+.16*b+offset*.32,y+.32*tail)
    ctx.quadraticCurveTo(x+c+offset*.65,y+.63*tail,x+b+offset,y+tail)
    ctx.strokeStyle=tone;ctx.lineWidth=size;ctx.stroke()
  }
  for (const sign of [-1,1]) {
    const y = sign<0 ? margin : height-margin
    const edge = sign<0 ? 0 : (sideways ? loom.cols : loom.rows)-1
    for (let n=0;n<knots;++n) {
      const cell = floor((n+.5)*cells/knots)
      if (!((sideways ? rows[cell][edge] : rows[edge][cell]) >= 0)) continue
      const x=side+span*(n+.5), a=margin*(.78+rnd()*.105)*sign
      const lean=(.22*sin(n*.65)+.43*(rnd()-.5))*span
      for (let i=0;i<7;i++) {
        const end=lean+(rnd()-.5)*span*.26, bend=span*(rnd()-.5)*.32
        const drift=(i-3)*span*.117, l=a*(.84+.27*rnd())
        stroke(x,y,end,bend,l,sign,drift,'#52331f',max(.4,span*.164))
        stroke(x,y,end,bend,l,sign,drift,rnd()>.5?'#c99d6d':'#dfbc88',max(.3,span*.123))
        stroke(x,y,end,bend,l,sign,drift+span*.024,'#f6dfa5',max(.28,span*.038))
      }
      for (let i=0;i<3;i++) {
        const cy=y+.28*a+sign*(i-1)*span*.09
        ctx.beginPath();ctx.moveTo(x-span*.22,cy)
        ctx.quadraticCurveTo(x,cy+sign*span*.12,x+span*.22,cy+sign*.05*span)
        ctx.lineWidth=span*.11;ctx.strokeStyle=i===1?'#fee1a4':'#a87a50';ctx.stroke()
      }
    }
  }
  ctx.restore()
}

/**
 * Draw a rectangular, top to bottom palette-index map. Negative indices
 * leave empty warp; fringe reserves a narrow hem inside the canvas.
 * Set the backing dimensions once. Only dirty strips are dyed on updates.
 */
export function fabric(canvas, rows, palette, opts={}) {
  const width=canvas.width,height=canvas.height,n=rows?.length,cols=rows?.[0]?.length
  const ctx=canvas.getContext('2d')
  if(!cols || !n || !width || !height || !palette.length) {
    ctx.clearRect(0,0,width,height); loomCache.delete(canvas);return canvas
  }
  const fringe=!!opts.fringe
  let loom=loomCache.get(canvas)
  if(!loom || width!==loom.width || height!==loom.height || n!==loom.rows || cols!==loom.cols || fringe!==loom.fringe) {
    loom=buildLoom(ctx,width,height,cols,n,fringe)
    loomCache.set(canvas,loom)
  }
  const {w,h,side,margin,prev,words,pick,shade,pixels}=loom
  const key=palette.join('|')
  let y0=n,y1=0
  if (loom.key!==key) {
    loom.key=key;loom.dyes=woolDyes(palette)
    y0=0;y1=n
  }
  const dyes=loom.dyes
  for(let y=0,k=0;y<n;y++) {
    for(let x=0;x<cols;x++,k++) {
      const idx=rows[y][x]
      if(idx!==prev[k]) {prev[k]=idx;y0=min(y0,y);y1=max(y1,y+1)}
    }
  }
  if(y0<y1) {
    const lo=max(0,floor((y0-.3)*h/n))*w,hi=min(h,Math.ceil((y1+.3)*h/n))*w
    for(let k=lo;k<hi;k++) {
      const index=prev[pick[k]]
      words[k]=index<0 ? 0 : dyes[(index<<8)+shade[k]]
    }
  }
  if(fringe) {
    ctx.clearRect(0,0,width,height)
    tassels(ctx,loom,rows)
  }
  ctx.putImageData(pixels,side,margin)
  return canvas
}

// Yarn is wound in overlapping great-circle bands. Each band has its own
// axis, turn spacing and shadow on the layer below. No bitmap dependency.
const windings = [
  [-.85,.18,0,1.3], [.8,-.23,-.1,.62], [-.93,-.45,.045,.38],
  [.55,.47,.22,.29], [-.68,.48,-.36,.18]
].map(([angle,tilt,bias,span]) => {
  const c=cos(angle), s=sin(angle), t=cos(tilt), u=sin(tilt)
  return {a:c*t,b:s*t,z:u,bias,span,c,s,t,u}
})
const ballCache=new Map()
function ballRelief(s) {
  if(ballCache.has(s))return ballCache.get(s)
  const tones=new Uint8ClampedArray(s*s), alpha=new Uint8ClampedArray(s*s)
  const rnd=random(803), r=.474*s
  for(let j=0,k=0;j<s;j++)for(let i=0;i<s;i++,k++){
    const x=(i+.5-s/2)/r, y=(j+.5-s/2)/r, d=x*x+y*y
    if(d>1.07)continue
    const z=sqrt(max(0,1-d))
    let f=0, occlusion=1,angle=0,band=0
    for(let t=windings.length-1;t>=0;t--){
      const m=windings[t], along=x*m.a+y*m.b+z*m.z
      const distance=abs(along-m.bias)-m.span
      if(distance>0){
        if(distance<.11)occlusion*=.54+distance*4.18
        continue
      }
      angle=Math.atan2(-m.s*x+m.c*y,m.t*z-(m.c*x+m.s*y)*m.u)
      f=along*11.9+.035*sin(9*angle+t)+.019*cos(20*angle-t)
      band=t
      break
    }
    const q=f-floor(f)-.5
    const bulge=sqrt(max(0,1-4*q*q)),twist=sin(TAU*(f*2.6+angle*4.4))
    const shade=.53+.51*bulge+.28*q
    const light=.51+.61*clamp(.22-.42*x-.73*y+.73*z)+.04*z
    const scatter=(rnd()+rnd()+rnd()-1.5)
    const fiber=.055*twist+.038*sin(TAU*(f*6.1+angle*6.7))+.09*scatter
    const edge=1-d+.04*(bulge-.53)+.021*scatter+.006*cos(x*51+y*13)
    alpha[k]=clamp(.52+r*edge*.5)*255
    const v=shade * (.96+band*.026) + fiber
    tones[k]=170*(v*light*occlusion) + 6*z
  }
  if(ballCache.size>4)ballCache.delete(ballCache.keys().next().value)
  const out={alpha,tones}
  ballCache.set(s,out)
  return out
}
function sheet(canvas,w){
  if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,w)
  if(canvas.ownerDocument) {
    const el=canvas.ownerDocument.createElement('canvas')
    el.width=el.height=w
    return el
  }
  return new canvas.constructor(w,w)
}
/** Transparent, softly wound ball of dyed yarn. Call after sizing the canvas. */
export function yarn(canvas,color) {
  const w=canvas.width, h=canvas.height, d=min(w,h)
  if(!d)return canvas
  const s=min(768,max(176,d))
  const {tones,alpha}=ballRelief(s), table=woolDyes([color])
  const src=sheet(canvas,s), srcCtx=src.getContext('2d')
  const image=srcCtx.createImageData(s,s), bytes=image.data, words=new Uint32Array(bytes.buffer)
  for(let p=0;p<tones.length;p++) {
    words[p]=table[tones[p]];bytes[4*p+3]=alpha[p]
  }
  srcCtx.putImageData(image,0,0)
  const ctx=canvas.getContext('2d')
  ctx.save();ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,w,h)
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(src,(w-d)/2,(h-d)/2,d,d);ctx.restore()
  return canvas
}
