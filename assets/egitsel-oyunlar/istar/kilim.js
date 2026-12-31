// ISTAR • Çözgüler soldan sağa, atkılar alt leventten yukarıya doğru sayılır.
export const COLS=121, ROWS=81
const red=0, ivory=1, indigo=2, gold=3, teal=4, wine=5
const {abs,min,max}=Math

// A stepped watercourse runs around the field. A lozenge joins the two
// courses at each corner, so the pattern has no unfinished repeats.
function water(x,y) {
  const edge=min(x,y)
  if(edge===0||edge===11)return wine
  if(edge===1||edge===10)return gold
  if(max(x,y)<=10) {
    const d=abs(x-5)+abs(y-5)
    return d===0?ivory:d===1?gold:d===2?red:d===3?ivory:indigo
  }
  const run=max(x,y)
  const phase=abs(run%10-5)
  if((phase===0&&edge===8)||(phase===5&&edge===3))return gold
  const d=edge-max(1,phase)
  return d===2||d===3?ivory:d===4&&edge<9?gold:indigo
}

// Each motif is a color lookup. Reflections never repaint the other
// half of the field or alter a motif to match the next suggested yarn.
const curl=[
  'RRRiig......',
  'RRiig.......',
  'Riigii......',
  'iigiii......',
  'ig.ii.......',
  'g.iii.iiiii.',
  '.iii.iiiiiii',
  '.iii.ii...ii',
  '.iii.ii.g.ii',
  '.iii....g.ii',
  '..iii..g.iii',
  '...iiiiiiii.',
  '....iiiiii..'
]
const thread={i:ivory,g:gold,R:indigo,'.':red}

function star(x,y){
  const a=max(x,y),b=min(x,y)
  const inside=(r,c)=>a<=max(r-Math.ceil(1.5*b), c-Math.floor((c-b)/3)) && b<=c
  if(!inside(24,17))return red
  if(!inside(22,16))return wine
  if(!inside(17,12))return ivory
  if(!inside(13,9))return indigo
  if(!inside(10,7))return teal
  if(x+y>7)return indigo
  if(x+y>5)return ivory
  if(x+y>2)return gold
  return wine
}
function field(x,y){
  const u=abs(x-35)
  if(u<=11&&y<=12)return thread[curl[y][u]]
  const eye=u+abs(y-21)
  if(eye<=5)return [ivory,indigo,indigo,ivory,ivory,wine][eye]
  const seed=abs(x-17)+abs(y-23)
  if(seed<=3)return [red,red,gold,gold][seed]
  return star(x,y)
}
export function pattern(){
  return Array.from({length:ROWS},(_,j)=>Array.from({length:COLS},(_,i)=>{
    const x=min(i,COLS-1-i), y=min(j,ROWS-1-j)
    return min(x,y)<=11?water(x,y):field(60-x,40-y)
  }))
}
