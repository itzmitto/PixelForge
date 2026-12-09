import { pointMix } from '../../engine/combat.ts'
import { TAU } from '../../engine/pixels.ts'
import { at, diamond, edge, ellipse, facet, glow, mark, orbit, rand, shard } from './ink.ts'
import type { Art, Motif } from './types.ts'

function flight(art: Art, t: number, rise: number, weave = 0) {
  return at(pointMix(art.from,art.to,Math.max(0,t)),0,-Math.sin(Math.PI * Math.max(0,t))*rise+Math.sin(t*TAU)*weave)
}

export function comet(art: Art) {
  const {t,s,n,layer} = art
  const head = flight(art,t,n)
  if (layer === 'back') {
    glow(art,head,s*2.8,s*2.1,0.42)
    for (let i=1;i<=6;i++) diamond(art,flight(art,t-i*0.022,n),s*(1-i*0.12),s*0.62,i,1)
    return
  }
  for (let i=7;i>=0;i--) {
    const point = flight(art,t-i*0.024,n)
    const r = Math.max(1,s*(1-i*0.105))
    const flicker = 0.8 + rand(art,i + Math.floor(t*23)*17)*0.45
    facet(art,[at(point,-r*1.6,0),at(point,-r*0.8,-r*.7),at(point,r*.2,-r*flicker),at(point,r,0),at(point,r*.15,r*.83)],i>4?1:i>1?2:3)
    if (i<3) diamond(art,point,r*.75,r*.46,i*.22,4)
  }
  diamond(art,at(head,s*.25,-s*.13),s*.44,s*.28,0,5)
}

export function lance(art: Art) {
  const {t,s,n,layer} = art
  const head = flight(art,t,n)
  const previous = flight(art,t-0.017,n)
  const a = Math.atan2(head[1]-previous[1],head[0]-previous[0])
  if (layer === 'back') { glow(art,head,s*1.7,s*1.3); return }
  const glyph = (u: number,v: number) => at(head,u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a))
  facet(art,[glyph(-s*2.8,0),glyph(-s*1.11,-s*.42),glyph(s*.7,0),glyph(-s*1.18,s*.45)],1)
  facet(art,[glyph(-s*2.3,0),glyph(-s,-s*.33),glyph(s*.55,0)],4)
  facet(art,[glyph(-s*1.5,0),glyph(s*.55,0),glyph(-s*.91,s*.32)],2)
  edge(art,glyph(-s*2.7,0),glyph(s*.56,0),0.53,5)
  for (let i=0;i<5;i++) {
    const q=flight(art,t-i*0.045,n)
    mark(art,at(q,-rand(art,i)*s,Math.sin(t*42+i*2)*s*.38),i%2+2)
  }
}

export function volley(art: Art) {
  const {t,s,n,layer} = art
  for (let i=0;i<n;i++) {
    const delay = i * 0.068
    const u = (t-delay)/(1-delay)
    if (u<=0 || u>=1) continue
    const offset = (i-(n-1)/2)*5
    const path = (v: number) => at(flight(art,v,4+i*6,7-i*2),0,Math.sin(Math.PI*v)*offset)
    const head = path(u)
    if (layer === 'back') { glow(art,head,s*1.8,s*1.8,0.2); continue }
    for (let j=4;j>0;j--) edge(art,path(Math.max(0,u-j*.028)),path(Math.max(0,u-(j-1)*.028)), Math.max(.56,s*.26-j*.12),j<2?4:2)
    diamond(art,head,s*.65,s*.29,0,5)
    mark(art,at(head,-s*.5,2),3)
  }
}

export function meteor(art: Art) {
  const { t,s,n,layer,to } = art
  const head = at(to,(1-t)*n,-((1-t)**2)*79)
  if (layer === 'back') {
    glow(art,head,s*2.8,s*2.6,.41)
    for (let i=1;i<9;i++) {
      const q = Math.max(0,t-i*0.046)
      const c = at(to,(1-q)*n,-((1-q)**2)*79)
      diamond(art,at(c,(rand(art,i)-.5)*s*1.8,0),s*(1.9-i*.13),s*(1.1-i*.1),1.1,1)
    }
    return
  }
  const corners = Array.from({length:8},(_,i) => orbit(head,i*TAU/8+t*4,s*(.75+rand(art,i)*.32),.86))
  facet(art,corners,1)
  facet(art,[...corners.slice(2,7),at(head,-s*.28,s*.44)],3)
  const a=at(head,-s*.42,-s*.34),b=at(head,s*.16,s*.03)
  edge(art,corners[3],a,.74,4);edge(art,a,b,.56,5);edge(art,b,corners[7],.52,3)
  for (let i=0;i<15;i++) {
    const q=Math.max(0,t-(i+1)*.015)
    mark(art,at(to,(1-q)*n+(rand(art,i)-.5)*s*3,-((1-q)**2)*79),i%3+3)
  }
}

export function beam(art: Art) {
  const {from,to,t,s,n,layer} = art
  const end=pointMix(from,to,Math.min(1,t*5))
  const width=s*(.21+Math.sin(t*Math.PI)*.79)
  const a=Math.atan2(end[1]-from[1],end[0]-from[0])
  const nx=-Math.sin(a),ny=Math.cos(a)
  const sections=Math.max(3,Math.round(n))
  for(let i=0;i<sections;i++) {
    const q=pointMix(from,end,i/sections),r=pointMix(from,end,(i+1)/sections)
    const w=width*(.72+rand(art,i+Math.floor(t*30)*31)*.39)
    if(layer==='back') { if(i%2===0)glow(art,q,w*1.8,w*1.8,.23);continue }
    const quad=(outer:number) => [at(q,nx*w*outer,ny*w*outer),at(r,nx*w*outer,ny*w*outer),
      at(r,-nx*w*outer,-ny*w*outer),at(q,-nx*w*outer,-ny*w*outer)]
    facet(art,quad(1),1);facet(art,quad(.57),3);facet(art,quad(.21),5)
    if (i%2===0) edge(art,at(q,nx*w,ny*w),at(r,nx*w*.76,ny*w*.76),.56,4)
  }
}

export function sphere(art: Art) {
  const {t,s,n,layer} = art
  const point=flight(art,t,n)
  if(layer==='back') { glow(art,point,s*2.3,s*2.3,.27);return }
  const sides=Array.from({length:8},(_,i)=>orbit(point,i*TAU/8,s,0.86))
  facet(art,sides,1)
  const core=at(point,-s*.21,-s*.25)
  diamond(art,core,s*.57,s*.47,t*4,3)
  diamond(art,core,s*.26,s*.24,-t*3,5)
  ellipse(art,point,s*1.24,s*.45,.55,4,5)
  for(let i=0;i<4;i++) shard(art,orbit(point,t*TAU+i*TAU/4,s*1.05,.72),s*.32,s*.18,s*.08,.42)
}

export function arrow(art: Art) {
  const {t,s,n,layer} = art
  if (layer === 'back') return
  const head=flight(art,t,n)
  const tail=flight(art,t-.13,n)
  const a=Math.atan2(head[1]-tail[1],head[0]-tail[0])
  const q=(x:number,y:number)=>at(head,x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a))
  edge(art,q(-s,0),q(0,0),.74,2)
  facet(art,[q(1,0),q(-s*.3,-2.8),q(-s*.21,0),q(-s*.3,2.8)],5)
  facet(art,[q(-s*.8,0),q(-s,-2.5),q(-s*.9,0),q(-s,2.5)],4)
}

export function drain(art: Art) {
  volley({ ...art, from: art.to, to: art.from })
}

export function stoneShot(art: Art) {
  const { t,s,n,layer } = art
  const head=flight(art,t,n)
  if(layer==='back'){
    for(let i=1;i<=5;i++){
      const trace=flight(art,t-i*.046,n)
      diamond(art,trace,s*(.63-i*.076),s*.31,i+t,1)
    }
    return
  }
  const b=t*11
  const outline=Array.from({length:7},(_,i)=>orbit(head,i*TAU/7+b,s*(.73+rand(art,i)*.28),.87))
  facet(art,outline,1)
  facet(art,[...outline.slice(1,5),at(head,-s*.13,s*.07)],3)
  edge(art,outline[2],outline[3],.66,4)
  edge(art,outline[4],at(head,0,-1),.57,0)
  edge(art,at(head,0,-1),outline[6],.55,0)
}

export const projectileCues = new Set<Motif>([arrow,comet,lance,volley,meteor,beam,sphere,drain,stoneShot])

export const directProjectiles = new Set<Motif>([arrow,comet,lance,meteor,sphere,stoneShot])
