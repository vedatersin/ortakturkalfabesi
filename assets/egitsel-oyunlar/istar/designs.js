// A smaller grid is used only in the optional pattern sketchbook.
export const dyes=['#ab2924','#f8dfb0','#174553','#ce812c','#0e817c','#612339','#638c6b','#dd693d'];
export const colors=['Kök kırmızısı','Krem','Gece mavisi','Safran','Turkuaz','Bordo','Adaçayı','Kiremit'];
export const W=45,H=35
export const mark={
 water:['..###.....###..','.##.##...##.##.','##...##.##...##','#.....###.....#'],
 horn:['.###.....###.','##.##...##.##','##..#...#..##','.####...####.','...##...##...','....##.##....','.....###.....','....##.##....','...##...##...'],
 star:['.....#.....','.#..###..#.','.#########.','..#######..','.####.####.','####...####','.####.####.','..#######..','.#########.','.#..###..#.','.....#.....']
};
export function blank(n=0){
  return Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>{
    const edge=Math.min(x,y,W-1-x,H-1-y)
    if(edge<3)return [2,1,5][edge]
    if(n===1){
      const a=Math.abs(x-22),b=Math.abs(y-17)
      const d=Math.min(a+b,1.45*Math.max(a,b))
      if(d<=13)return [3,3,0,1,1,2,4,4,2,2,1,1,3,5][Math.floor(d)]
      const eye=Math.abs(a-15)+Math.abs(b-8)
      if(eye<4)return [3,2,1,5][eye]
    }
    if(n===2){
      const r=Math.abs((x-2)%10-5)+Math.abs((y-2)%10-5)
      return [1,3,2,4,1,5,0,0,3,0,2][r]
    }
    return edge===3&&(x+y)%2===0?3:0
  }))
}
