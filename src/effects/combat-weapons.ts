import type { Painter } from '../engine/painter.ts'
import { ink } from '../engine/painter.ts'
import { poly, stroke } from './combat-actor.ts'
export type XY=readonly [number,number]
export const sat=(n:number)=>Math.max(0,Math.min(1,n))
export const smooth=(n:number)=>{const u=sat(n);return u*u*(3-2*u)}
export const fade=(t:number,a:number,b:number)=>1-smooth((t-a)/(b-a))
export const TAU=Math.PI*2
export function pixel(p:Painter,x:number,y:number,c:string,a=1){if(a>0)p.plot(Math.round(x),Math.round(y),ink(c),sat(a))}
export function sword(p:Painter,hand:XY,angle:number,a:number,energy:readonly string[],charge:number){
  const [x,y]=hand,dx=Math.cos(angle),dy=Math.sin(angle)
  const P=(u:number,v:number):XY=>[x+dx*u-dy*v,y+dy*u+dx*v]
  const face=(pts:readonly XY[],c:string,alpha=a)=>poly(p,pts.map(v=>P(v[0],v[1])),c,alpha)
  face([[-8,-2],[3,-2],[3,2],[-8,2]],'#251e25')
  stroke(p,P(-7,0),P(0,0),.7,'#94735c',a)
  face([[2,-6],[5,-5],[7,-2],[7,2],[5,5],[2,6],[1,2],[1,-2]],'#503d31')
  stroke(p,P(3,-5),P(3,5),.8,'#d7ad6c',a)
  face([[5,-4],[28,-3],[38,0],[28,3],[5,4]],'#15202c')
  face([[7,-3],[28,-2],[36,0],[28,2],[7,3]],'#7f98a9')
  face([[7,-3],[28,-2],[36,0],[7,0]],'#e3efef')
  stroke(p,P(8,1),P(29,1),.6,'#a8b6c6',a)
  if(charge>0){stroke(p,P(7,0),P(35,0),.75,energy[5],a*charge);p.glow(...P(22,0),22,20,[parseInt(energy[3].slice(1,3),16),parseInt(energy[3].slice(3,5),16),parseInt(energy[3].slice(5,7),16)],a*charge*.22)}
}
export function slashRibbon(p:Painter,center:XY,r:number,angle:number,sweep:number,width:number,c:readonly string[],a:number){
  if(a<=0||sweep<=0)return
  const P=(b:number,R:number):XY=>[center[0]+Math.cos(b)*R,center[1]+Math.sin(b)*R*.82]
  for(let i=0;i<42;i++){
    const u=i/42,v=(i+1)/42,b=angle-u*sweep,e=angle-v*sweep
    const w=width*Math.sin(Math.PI*(u*.88+.06))*(1-u*.55),z=width*Math.sin(Math.PI*(v*.88+.06))*(1-v*.55)
    poly(p,[P(b,r-w),P(b,r+w*.5),P(e,r+z*.5),P(e,r-z)],c[1],a*(1-u*.65))
    poly(p,[P(b,r-w*.45),P(b,r+w*.3),P(e,r+z*.3),P(e,r-z*.45)],c[3],a*(1-u*.55))
    stroke(p,P(b,r+w*.3),P(e,r+z*.3),.65,c[5],a*(1-u*.65))
  }
}
