import { TAU } from '../../engine/pixels.ts'
import { at, diamond, edge, ellipse, facet, glow, mark, orbit, rand, shard } from './ink.ts'
import type { Art } from './types.ts'

export function ridgeline(art: Art) {
  const {s,t,at:center,n,layer}=art
  for(let i=0;i<n;i++) {
    const u=(t-i*.045)*5
    if(u<=0)continue
    const h=Math.min(1,u)*s*(.35+rand(art,i)*.65)
    const x=(i-(n-1)/2)*s*.31
    const q=at(center,x,Math.abs(x)*.016)
    if(layer==='back')glow(art,at(q,0,-h*.29),h*.43,h*.64,.22)
    else shard(art,q,h,s*(.14+rand(art,i+90)*.14),(rand(art,i+13)-.5)*s*.42)
  }
}

export function rampart(art: Art) {
  const {s,t,at:center,n,layer}=art
  const height=Math.min(1,t*3.4)*s
  if(layer==='back') { glow(art,at(center,0,-height*.42),s,s*.72,.19);return }
  for(let i=0;i<n;i++){
    const u=i-(n-1)/2,x=u*s*.34,w=s*.21,h=height*(.84+rand(art,i)*.18)
    const q=at(center,x,Math.abs(u)*1.3)
    const a=at(q,-w,0),b=at(q,-w,-h*.8),c=at(q,-w*.46,-h),d=at(q,w,-h*.88),e=at(q,w,0)
    facet(art,[a,b,c,d,e],1)
    facet(art,[at(a,1,-1),at(b,1,1),at(c,1,1),at(d,-1,1),at(e,-1,-1)],2)
    facet(art,[at(b,1,1),at(c,1,1),at(d,-1,1),at(q,-w*.4,-h*.69)],4)
    for(let j=1;j<4;j++)edge(art,at(q,-w+1,-h*j/4),at(q,w-1,-h*j/4+(j%2?2:-2)),.54,j%2?1:3)
  }
}

export function fault(art: Art) {
  const {s,t,at:center,n,layer}=art
  for(let i=0;i<n;i++){
    const a=i*TAU/n+rand(art,i)*.3
    let p=center
    for(let j=1;j<=6;j++){
      const d=j/6*s*Math.min(1,t*3.4)
      const q=orbit(center,a+(rand(art,i*6+j+41)-.5)*.49,d,.31)
      if(layer==='back')edge(art,p,q,2.1,0)
      else {
        edge(art,at(p,0,-.8),at(q,0,-.8),.64,4)
        if(j%2===0) diamond(art,at(q,4,-Math.sin(Math.PI*t)*j*4),1+j*.35,2.3,t*11+i,2+i%3)
      }
      p=q
    }
  }
}

export function vines(art: Art) {
  const {s,t,at:center,n,layer}=art
  for(let i=0;i<n;i++){
    if((i%2===0)!==(layer==='back'))continue
    let p=at(center,(i-(n-1)/2)*s*.13,0)
    const base=p
    const length=Math.ceil(12*Math.min(1,t*3.7))
    for(let j=1;j<=length;j++){
      const u=j/12,dir=i%2?1:-1
      const q=at(base,Math.sin(u*6+t*3+i)*s*.32+dir*u*s*.32,-u*s*(.73+rand(art,i)*.47))
      edge(art,p,q,2.25-u,1)
      edge(art,at(p,-.6,0),at(q,-.6,0),.6,3)
      if(j%3===0) {
        facet(art,[q,at(q,dir*(4+j*.38),-5),at(q,dir*2.7,-.7)],4)
        mark(art,at(q,dir*2,-2),5)
      }
      p=q
    }
  }
}

export function blooms(art: Art) {
  const {s,t,at:center,n,layer}=art
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*s*.37
    const height=s*(.22+rand(art,i)*.49)*Math.min(1,t*4)
    const w=height*(.37+rand(art,i+41)*.32)
    const base=at(center,x,Math.abs(x)*.057)
    const head=at(base,Math.sin(t*7+i)*2,-height)
    if(layer==='back') {
      glow(art,head,width(w*2),width(height*.76),.22)
      edge(art,base,head,1.9,1)
      edge(art,at(base,-.75,0),at(head,-.75,0),.57,3)
      continue
    }
    const a=at(head,-w,0),b=at(head,-w*.42,-height*.44),c=at(head,w*.52,-height*.38),d=at(head,w,0)
    facet(art,[a,b,c,d,at(head,0,2.5)],1)
    facet(art,[at(a,1,0),at(b,1,0),at(c,-1,0),at(d,-1,0)],3)
    mark(art,at(head,-w*.19,-height*.25),5)
    const air=(t*1.6+i*.08)%1
    ellipse(art,at(head,Math.sin(i+t*8)*air*w,-air*height),1+air*2,1.1,.52,4)
  }
}
const width=(n:number)=>Math.max(1,n)

export function pillar(art: Art) {
  const {s,t,at:center,n,layer}=art
  const h=s*(.28+Math.sin(Math.PI*Math.min(1,t*1.75))*.72)
  for(let i=0;i<n;i++){
    const r=s*(.14+rand(art,i+31)*.17),x=(i-(n-1)/2)*s*.2
    const tip=h*(.53+rand(art,i)*.56)
    const sway=Math.sin(t*15+i*2)*r*.76
    const q=at(center,x,0)
    if(layer==='back'){ glow(art,at(q,0,-tip*.39),r*2.1,Math.max(1,tip*.62),.2);continue }
    facet(art,[at(q,-r,0),at(q,-r*.62,-tip*.42),at(q,sway,-tip),at(q,r*.57,-tip*.38),at(q,r,0)],1)
    facet(art,[at(q,-r*.72,0),at(q,-r*.23,-tip*.46),at(q,sway*.7,-tip*.8),at(q,r*.53,-tip*.27),at(q,r*.6,0)],3)
    facet(art,[at(q,-r*.28,0),at(q,0,-tip*.56),at(q,r*.24,0)],5,.84)
  }
}
