import { pointMix } from '../../engine/combat.ts'
import { TAU } from '../../engine/pixels.ts'
import { at, diamond, edge, ellipse, facet, glow, mark, orbit, rand } from './ink.ts'
import type { Point } from '../../engine/pixels.ts'
import type { Art } from './types.ts'

export function bolt(art: Art) {
  const {from,to,t,s,n,layer}=art
  const frame=Math.floor(t*22)
  const head=pointMix(from,to,Math.min(1,t*5+.09))
  const a=Math.atan2(to[1]-from[1],to[0]-from[0])
  let p=from
  for(let i=1;i<=n;i++){
    const u=i/n,wiggle=(rand(art,i+frame*83)-.5)*s*Math.sin(u*Math.PI)
    const q=at(pointMix(from,head,u),-Math.sin(a)*wiggle,Math.cos(a)*wiggle)
    if(layer==='back') { if(i%2===0)glow(art,q,s*.85,s*.85,.35) }
    else {
      edge(art,p,q,1.78,1);edge(art,p,q,.87,3);edge(art,p,q,.52,5)
      if(i%3===0&&i!==n){
        const branch=at(q,wiggle*1.7,-s*.75)
        edge(art,q,branch,.55,4);edge(art,branch,at(branch,s*.34,-s*.42),.52,3)
      }
    }
    p=q
  }
}

export function cascade(art: Art) {
  const {t,s,n,at:center}=art
  for(let i=0;i<n;i++){
    const progress=(t-i*.09)*2.1
    if(progress<0||progress>=1)continue
    const from=at(center,(rand(art,i)-.5)*s*1.5,-50-rand(art,i+17)*18)
    const to=at(center,(rand(art,i+39)-.5)*s*1.3,1)
    bolt({...art,from,to,t:progress,s:s*.31,n:9,f:art.f*Math.sin(progress*Math.PI)})
  }
}

export function crescent(art: Art) {
  const {s,t,n,at:center,layer}=art
  const angle=(t-.5)*2.5+n*.25
  const radius=s*(.62+t*.54)
  if(layer==='back'){glow(art,orbit(center,angle,radius*.65),radius*.91,radius*.83,.2);return}
  const exterior: Point[]=[]
  const interior: Point[]=[]
  for(let i=0;i<=16;i++){
    const u=i/16,a=angle+(u-.5)*2.59
    const thick=Math.sin(u*Math.PI)*radius*.32
    exterior.push(orbit(center,a,radius,.81))
    interior.unshift(orbit(center,a,radius-thick,.81))
  }
  facet(art,[...exterior,...interior],1)
  facet(art,[...exterior,...interior.map((q,i)=>pointMix(q,exterior[16-i],.27))],3)
  for(let i=1;i<exterior.length;i++) {
    edge(art,exterior[i-1],exterior[i],.58,i%3?5:4)
    if(i%3===0)mark(art,orbit(exterior[i],i*2,2+t*8),3)
  }
}

export function breaker(art: Art) {
  const {s,t,n,from,to,layer}=art
  const p=pointMix([from[0]+12,0],[to[0]+11,0],t)
  const lead=s*(.78+.22*Math.sin(Math.PI*t))
  const face: Point[]=[at(p,-s,0),at(p,-s*.64,-lead*.51),at(p,-s*.2,-lead*.92),at(p,s*.28,-lead),
    at(p,s*.65,-lead*.67),at(p,s*.39,-lead*.51),at(p,s*.22,-lead*.72),at(p,s*.34,-lead*.26),at(p,s*.55,0)]
  if(layer==='back'){glow(art,at(p,-2,-lead*.43),s,s*.79,.28);return}
  facet(art,face,1)
  facet(art,face.map(q=>pointMix(q,at(p,-1,-lead*.36),.13)),2)
  for(let i=1;i<7;i++)edge(art,face[i-1],face[i],i>2?1.06:.6,i>2?5:4)
  for(let i=0;i<n;i++) {
    const u=(t*3+rand(art,i))%1
    const q=at(p,(rand(art,i+21)-.39)*s*2,-lead*(.12+u))
    diamond(art,q,1+u*3,1,i,4)
  }
}

export function serpent(art: Art) {
  const {s,t,n,from,to,layer}=art
  const path=(u:number)=>at(pointMix(from,to,Math.max(0,u)),0,-Math.sin(Math.PI*u)*(16+Math.sin(u*13+t*3)*11))
  const head=path(t)
  for(let i=0;i<n;i++) {
    const u=i/(n-1),q=path(t-(1-u)*.41)
    const chunk=s*(.17+.54*u)
    const x=(q[0]-head[0])*.03
    if(layer==='back') { if(i%2===0)glow(art,q,chunk*2.1,chunk*1.46,.24);continue }
    diamond(art,q,chunk*1.55,chunk*.81,x,1)
    diamond(art,at(q,-1,-1),chunk,chunk*.5,x,2+i%3)
  }
  if(layer==='front') {
    facet(art,[at(head,-s*.74,0),at(head,-s*.35,-s*.69),at(head,s*.16,-s*.49),at(head,s*.74,-s*.24),at(head,s*.44,s*.23),at(head,-s*.33,s*.3)],4)
    edge(art,at(head,s*.12,-s*.15),at(head,s*.36,-s*.16),.6,0)
    mark(art,at(head,s*.39,-s*.18),5)
    edge(art,at(head,-s*.4,-s*.35),at(head,-s*.66,-s*.86),.92,4)
  }
}

export function wings(art: Art) {
  const {s,t,at:center,n,layer}=art
  const span=s*Math.sin(t*Math.PI)*.82+s*.19
  for(const sign of [-1,1]){
    for(let i=n-1;i>=0;i--){
      const u=(i+1)/n
      const a=at(center,sign*(3+u*span*.42),-span*(.21+u*.36))
      const q=at(center,sign*span*(.21+u*.8),-span*(.1+u*.64)+Math.sin(t*12+i*.39)*4)
      if(layer==='back'){facet(art,[center,a,q,at(q,sign*3,7)],i%2+1,.78);continue}
      facet(art,[a,q,at(q,-sign*3,6+u*3),at(a,-sign*3,2)],i%3+2)
      edge(art,a,q,.57,5,.79)
    }
  }
  if(layer==='front')diamond(art,center,s*.26,s*.13,Math.PI/2,5)
  else glow(art,center,s*.89,s*.82,.36)
}

export function vinesOfShade(art: Art) {
  const {s,t,at:center,n,layer}=art
  for(let i=0;i<n;i++){
    if((i%2===0)!==(layer==='front'))continue
    let q=at(center,(i-(n-1)/2)*s*.22,0)
    const root=q
    for(let j=1;j<=18;j++){
      const u=j/18* Math.min(1,t*4.5)
      const x=Math.sin(i*3+u*7-t*9)*s*u*.64
      const next=at(root,x,-s*u*(1+rand(art,i)*.46))
      edge(art,q,next,3*(1-u)+.51,0)
      edge(art,at(q,-.6,0),at(next,-.6,0),.58,2+Number(j%4===0))
      if(j>15 && j%2===0)mark(art,at(next,2,-1),5,.85)
      q=next
    }
  }
}

export function rift(art: Art) {
  const {s,t,at:center,n,layer}=art
  const radius=s*(.28+Math.sin(t*Math.PI)*.68)
  if(layer==='back'){glow(art,center,radius*.83,radius*1.38,.42);return}
  const path=Array.from({length:n},(_,i)=>at(center,(rand(art,i)-.5)*radius*.64,(i/(n-1)-.5)*radius*2.3))
  const left=path.map((q,i)=>at(q,-Math.sin(i/(n-1)*Math.PI)*radius*.37,0))
  const right=path.map((q,i)=>at(q,Math.sin(i/(n-1)*Math.PI)*radius*.32,0))
  facet(art,[...left,...right.slice().reverse()],0)
  for(let i=1;i<n;i++){
    edge(art,left[i-1],left[i],1.2,2);edge(art,right[i-1],right[i],.64,4)
    if(i%2===0)edge(art,path[i],at(path[i],Math.sin(i)*radius*.7,radius*.21),.55,3)
  }
  ellipse(art,center,radius*.76,radius*.28,.56,3,7)
}
