import {COLS, ROWS} from './kilim.js?v=istar11'

// Platformdaki karşılaştırma tablosunun sırası. Iı ve İi ayrı harflerdir.
export const alphabet = [
  'Aa','Bb','Cc','Çç','Dd','Ee','Əə','Ff','Gg','Ğğ','Hh','Xx',
  'Iı','İi','Jj','Kk','Qq','Ll','Mm','Nn','Ññ','Oo','Öö','Pp',
  'Rr','Ss','Şş','Tt','Uu','Ūū','Üü','Vv','Yy','Zz'
]

// Her çizgi, kareli desen kâğıdında mekiğin dolduracağı basamakları tarif eder.
// Üç kare eninde yolların başlangıcı sol üsttedir. Yazı tipi kullanılmaz.
const A = [[0,12, 0,8, 2,3, 5,0], [10,12, 10,8, 8,3, 5,0], [0,8, 10,8]]
const B = [[0,0, 8,0, 10,2, 10,4, 8,6, 10,8, 10,10, 8,12, 0,12, 0,0], [0,6, 8,6]]
const C = [[10,2, 8,0, 3,0, 0,3, 0,9, 3,12, 8,12, 10,10]]
const D = [[0,0, 7,0, 10,3, 10,9, 7,12, 0,12, 0,0]]
const E = [[9,0, 0,0, 0,12, 9,12], [0,6, 7,6]]
const schwa = [[1,2, 3,0, 7,0, 10,3, 10,9, 7,12, 3,12, 0,9, 0,6, 10,6]]
const F = [[9,0, 0,0, 0,12], [0,6, 7,6]]
const G = [[10,2, 8,0, 3,0, 0,3, 0,9, 3,12, 8,12, 10,10, 10,7, 6,7]]
const H = [[0,0, 0,12], [10,0, 10,12], [0,6, 10,6]]
const X = [[0,0, 5,6, 10,12], [10,0, 5,6, 0,12]]
const I = [[0,0, 8,0], [4,0, 4,12], [0,12, 8,12]]
const J = [[4,0, 10,0], [8,0, 8,9, 5,12, 2,12, 0,10, 0,9]]
const K = [[0,0, 0,12], [10,0, 3,6, 10,12], [0,6, 3,6]]
const L = [[0,0, 0,12, 9,12]]
const M = [[0,12, 0,0, 6,7, 12,0, 12,12]]
const N = [[0,12, 0,0, 11,12, 11,0]]
const O = [[3,0, 7,0, 10,3, 10,9, 7,12, 3,12, 0,9, 0,3, 3,0]]
const P = [[0,12, 0,0, 8,0, 10,2, 10,5, 8,7, 0,7]]
const Q = [...O, [6,9, 11,14, 12,14]]
const R = [...P, [5,7, 10,12]]
const S = [[10,2, 8,0, 2,0, 0,2, 0,4, 2,6, 8,6, 10,8, 10,10, 8,12, 2,12, 0,10]]
const T = [[0,0, 10,0], [5,0, 5,12]]
const U = [[0,0, 0,9, 3,12, 7,12, 10,9, 10,0]]
const V = [[0,0, 0,2, 5,12], [10,0, 10,2, 5,12]]
const Y = [[0,0, 0,1, 5,7], [10,0, 10,1, 5,7], [5,7, 5,12]]
const Z = [[0,0, 10,0, 0,12, 10,12]]
const letters = {A,B,C,Ç:C,D,E,Ə:schwa,F,G,Ğ:G,H,X,I,İ:I,J,K,Q,L,M,N,Ñ:N,O,Ö:O,P,R,S,Ş:S,T,U,Ū:U,Ü:U,V,Y,Z}

// İşaretler, küçük önizlemede de gövdeden ayırt edilsin diye ayrı dokunur.
const dots = [[0,0], [7,0]]
const cedilla = [[2,0, 3,1, 3,2, 2,3, 0,3]]
const accents = {
  Ç:cedilla, Ş:cedilla, İ:[[0,0]], Ö:dots, Ü:dots, Ū:[[0,0, 8,0]],
  Ğ:[[0,0, 2,2, 6,2, 8,0]], Ñ:[[0,2, 2,0, 4,0, 6,2, 8,2, 10,0]]
}
const { min, max, abs, round, floor } = Math
function strokes(lines, scale, thickness=3) {
  const points = [], inlay = []
  const size=scale*thickness
  let width=0, height=0
  function dab(x,y) {
    points.push([x*scale,y*scale])
    // Birbirini kesen çizgilerde küçük baklavaları üst üste bindirme.
    if(scale===3 && !inlay.some(([u,v])=>max(abs(u-x),abs(v-y))<2)) inlay.push([x,y])
    width=max(width,(x+thickness)*scale)
    height=max(height,(y+thickness)*scale)
  }
  for (const line of lines) {
    dab(line[0],line[1])
    for(let i=2;i<line.length;i+=2) {
      const x=line[i-2], y=line[i-1], dx=line[i]-x, dy=line[i+1]-y
      const steps=max(abs(dx),abs(dy))
      for(let n=1;n<=steps;n++) dab(x+round(dx*n/steps),y+round(dy*n/steps))
    }
  }
  return {points,size,width,height,inlay}
}

// Kök kırmızısı, gece mavisi ve bordo zeminler. Krem iplik harflerde,
// safran iplik çevre çizgilerinde ve küçük gözlerin içinde kullanılır.
const palettes = [[0,2,5,4], [2,5,0,4], [5,2,0,3], [0,5,2,4], [2,0,5,3], [5,4,2,0]]
const cream=1, gold=3
function field(x,y,[ground,band,ink,accent]) {
  const edge=min(x,y)
  if(edge===0 || edge===9) return ink
  if(edge===1 || edge===8) return gold
  if(edge<9) {
    const turn=max(x,y)
    const v=abs(turn%10-5)
    const d=v+min(abs(edge-4),abs(edge-5))
    if(turn<9)return abs(x-4.5)+abs(y-4.5)<=2 ? cream : band
    if(d===2) return cream
    return d===0 || v===4 && d===4 ? gold : band
  }
  const dx=abs(x-24), dy=40-y
  const eye=dx+abs(y-18)
  if(eye<=6)return [cream,gold,ink,ink,cream,cream,band][eye]
  const u=max(dx,dy),v=min(dx,dy),d=dx+dy
  if(d<=5) return [ink,gold,gold,cream,accent,accent][d]
  if(d<=8 || u<=6&&v>=4) return band
  if(d<=11 || u<=8&&v>=4) return cream
  return ground
}

export function letterPattern(i) {
  if(!Number.isInteger(i)||i<0||i>=alphabet.length)throw new RangeError('Geçersiz harf sırası')
  const letter=alphabet[i][0]
  const palette=palettes[i%palettes.length]
  const grid=Array.from({length:ROWS},(_,y)=>Array.from({length:COLS},(_,x)=>
    field(min(x,COLS-1-x),min(y,ROWS-1-y),palette)))
  const body=strokes(letters[letter],3)
  const mark=accents[letter] && strokes(accents[letter],2,letter==='Ñ'||letter==='Ğ'?2:3)
  const below=letter==='Ç'||letter==='Ş'
  const gap=mark?(below?-2:3):0
  const top=floor((ROWS-body.height-(mark?.height||0)-gap)/2)
  const bodyTop=mark&&!below ? top+mark.height+gap : top
  const parts=[[body,bodyTop]]
  if(mark) parts.push([mark,below ? top+body.height+gap : top])

  // Önce bütün koyu kenarları yerleştir, böylece çengelin gövdeyle
  // birleştiği yerde farklı renkte tek bir ilmek kalmaz.
  for(const offset of [1,0]) {
    for(const [part,y] of parts) {
      const x=floor((COLS-part.width)/2)
      for(const [dx,dy] of part.points) {
        const left=x+dx+offset, start=y+dy+offset
        for(let j=start;j<start+part.size;j++) grid[j].fill(offset?palette[2]:cream,left,left+part.size)
      }
    }
  }
  const bodyLeft=floor((COLS-body.width)/2)
  for(const [u,v] of body.inlay) {
    for(let y=-2;y<=2;y++) for(let x=-2;x<=2;x++) {
      if(abs(x)+abs(y)<=2) grid[bodyTop+3*v+4+y][bodyLeft+3*u+4+x]=gold
    }
  }
  // İlk atkı tezgâhın altından başlar.
  return grid.reverse()
}
