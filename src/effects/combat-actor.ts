import { renderKnight } from './combat-knight-rig.ts'
import { ink } from '../engine/painter.ts'
import type { Painter } from '../engine/painter.ts'

type XY = readonly [number, number]
export type Pose = { root: number; hip: XY; chest: XY; elbow: XY; hand: XY; rear: XY; frontFoot: XY; backFoot: XY }
export type PoseKey = readonly [number, Pose]
const sat=(x:number)=>Math.max(0,Math.min(1,x))
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const point=(a:XY,b:XY,t:number):XY=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
// Articulated 2D poses. Root motion stays continuous; drawn limbs have held cels.
export function poseAt(keys:readonly PoseKey[], t:number):Pose {
  const end=keys[keys.length-1]
  if(t>=end[0])return end[1]
  let i=0
  while(i+1<keys.length-1&&t>=keys[i+1][0])i++
  const [a,A]=keys[i], [b,B]=keys[i+1]
  const q=sat((t-a)/(b-a)), u=sat(Math.floor(Math.max(0,t-a)*12+1e-8)/12/(b-a))
  const s=u*u*(3-2*u)
  return {root:mix(A.root,B.root,q),hip:point(A.hip,B.hip,s),chest:point(A.chest,B.chest,s),elbow:point(A.elbow,B.elbow,s),hand:point(A.hand,B.hand,s),rear:point(A.rear,B.rear,s),frontFoot:point(A.frontFoot,B.frontFoot,s),backFoot:point(A.backFoot,B.backFoot,s)}
}
export function poly(p:Painter, pts:readonly XY[], color:string, alpha=1){
  if(alpha<=0)return
  const minY=Math.ceil(Math.min(...pts.map(v=>v[1]))),maxY=Math.floor(Math.max(...pts.map(v=>v[1])))
  const col=ink(color)
  for(let y=minY;y<=maxY;y++){
    const cuts:number[]=[]
    for(let i=0;i<pts.length;i++){
      const a=pts[i],b=pts[(i+1)%pts.length]
      if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))cuts.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))
    }
    cuts.sort((a,b)=>a-b)
    for(let i=0;i+1<cuts.length;i+=2)for(let x=Math.ceil(cuts[i]);x<cuts[i+1];x++)p.plot(x,y,col,alpha)
  }
}
export function stroke(p:Painter,a:XY,b:XY,r:number,color:string,alpha=1){
  if(alpha<=0||r<=0)return
  const dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy
  const c=ink(color)
  for(let y=Math.ceil(Math.min(a[1],b[1])-r);y<=Math.floor(Math.max(a[1],b[1])+r);y++)for(let x=Math.ceil(Math.min(a[0],b[0])-r);x<=Math.floor(Math.max(a[0],b[0])+r);x++){
    const t=d?sat(((x-a[0])*dx+(y-a[1])*dy)/d):0
    if((x-a[0]-dx*t)**2+(y-a[1]-dy*t)**2<=r*r)p.plot(x,y,c,alpha)
  }
}
export function handAt(s:Pose):XY{return [s.root+s.hand[0],s.hand[1]]}
export function drawCaster(p:Painter,s:Pose,t:number,a:number){
  renderKnight(p,s,t,a)
}
// Original practice automaton: hinged bronze/stone plates and a luminous target inset.
export function drawSentinel(p:Painter,x:number,lean:number,flash:number,a:number){
  const W=(v:XY):XY=>[x+v[0]+lean*(-v[1]/38),v[1]]
  const P=(pts:readonly XY[],c:string)=>poly(p,pts.map(W),c,a)
  const L=(v:XY,w:XY,r:number,c:string)=>stroke(p,W(v),W(w),r,c,a)
  const dark='#151822',base='#54483e',mid='#826c54',hi='#c4a47b'
  L([-7,-16],[-10,-2],4,dark);L([7,-16],[11,-2],4,dark)
  L([-7,-15],[-9,-3],3,mid);L([7,-15],[10,-3],3,base)
  L([-12,-2],[-5,-2],2,dark);L([7,-2],[14,-2],2,dark)
  L([-13,-29],[-16,-19],3.8,dark);L([13,-29],[16,-19],3.8,dark)
  L([-13,-29],[-16,-19],2.7,mid);L([13,-29],[16,-19],2.7,base)
  P([[-11,-32],[11,-32],[14,-25],[9,-13],[-9,-13],[-14,-25]],dark)
  P([[-10,-30],[10,-30],[12,-25],[8,-15],[-8,-15],[-12,-25]],mid)
  P([[-10,-30],[0,-30],[-2,-16],[-8,-15],[-12,-25]],hi)
  P([[0,-30],[10,-30],[12,-25],[8,-15],[0,-16]],base)
  P([[-4,-35],[4,-35],[4,-29],[-4,-29]],base)
  P([[-7,-43],[5,-43],[9,-39],[8,-32],[-7,-32],[-9,-36]],dark)
  P([[-6,-42],[4,-42],[7,-38],[6,-34],[-6,-34],[-7,-37]],mid)
  P([[-6,-42],[3,-42],[5,-40],[-6,-39]],hi)
  L([-5,-36],[4,-36],1,'#27262b')
  L([-4,-35],[3,-35],.5,'#cfb48a')
  L([-8,-28],[-10,-25],.6,'#e1bd88');L([8,-27],[10,-25],.6,mid)
  L([-7,-15],[-5,-15],.5,hi);L([5,-15],[8,-15],.5,mid)
  P([[0,-29],[7,-23],[0,-17],[-7,-23]],dark)
  P([[0,-27],[5,-23],[0,-19],[-5,-23]],flash>.25?'#efffff':'#9b5539')
  P([[0,-25],[2,-23],[0,-21],[-2,-23]],flash>.25?'#ffffff':'#e5b46a')
  if(flash>0){L([-8,-30],[-11,-25],.8,'#d4f4ff');p.glow(x+lean*.6,-23,18,20,[108,194,255],flash*.3*a)}
}
