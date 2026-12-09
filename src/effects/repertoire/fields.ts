import { TAU } from '../../engine/pixels.ts'
import { at, diamond, edge, ellipse, facet, glow, mark, orbit, rand, shard } from './ink.ts'
import type { Art } from './types.ts'

export function sigil(art: Art) {
  const {s,t,at:center,n,layer}=art
  const radius=s*(.44+Math.min(1,t*4)*.56)
  if(layer==='back') {
    ellipse(art,center,radius,radius*.32,.8,2)
    ellipse(art,center,radius*.82,radius*.26,.58,4)
    glow(art,center,radius,radius*.34)
    return
  }
  for(let i=0;i<n;i++) {
    const a=TAU*(i/n+t*.19), b=a+TAU*2/n
    const p=orbit(center,a,radius*.76,.29)
    edge(art,p,orbit(center,b,radius*.76,.29),.56,3,.75)
    const r=orbit(center,a,radius,.31)
    mark(art,r,5)
    edge(art,at(r,-2,-1),at(r,0,-3),.52,4)
    if(i%2===0) edge(art,at(r,0,-3),at(r,2,-1),.52,4)
  }
}

export function shockwave(art: Art) {
  const {s,t,at:center,n,layer}=art
  const radius=s*(.12+.88*Math.sqrt(t))
  if(layer==='back') { glow(art,center,radius,radius*.31,.33);return }
  for(let i=0;i<n;i++) {
    const r=radius-i*4
    if(r>1) ellipse(art,center,r,Math.max(1,r*.26),1.04-i*.1,Math.max(1,5-i),i===0?0:8)
  }
  for(let i=0;i<17;i++) {
    const a=rand(art,i)*TAU
    const q=orbit(center,a,radius*(.62+rand(art,i+58)*.44),.36)
    mark(art,q,i%2?3:4)
  }
}

export function vortex(art: Art) {
  const {s,t,at:center,n,layer}=art
  const arms=Math.max(2,Math.round(n))
  for(let i=0;i<arms;i++) {
    const arm=i*TAU/arms
    let a=center
    for(let j=0;j<=32;j++) {
      const u=j/32,b=u*11+t*TAU*1.75+arm
      const q=at(orbit(center,b,s*(.24+u*.58),.31),Math.sin(u*3)*s*.27,-u*s*1.32)
      if(j>0&&(Math.sin(b)>0)===(layer==='front')) {
        edge(art,a,q,1.35+u*1.25,1)
        edge(art,at(a,0,-1),at(q,0,-1),.62, j%5===0?5:3)
        if(j%4===0) mark(art,at(q,rand(art,j)*5,2),4)
      }
      a=q
    }
  }
}

export function singularity(art: Art) {
  const {s,t,at:center,n,layer}=art
  const r=s*(.32+Math.sin(t*Math.PI)*.61)
  if(layer==='back') {
    glow(art,center,r*2,r*1.7,.44)
    ellipse(art,center,r*1.59,r*.7,1.2,2,7)
    return
  }
  const rim=Array.from({length:16},(_,i)=>orbit(center,i*TAU/16,r*(.91+.08*Math.sin(i*3+t*18)),.82))
  facet(art,rim,1)
  facet(art,Array.from({length:12},(_,i)=>orbit(center,i*TAU/12,r*.79,.79)),0)
  for(let i=0;i<n;i++) {
    const a=t*TAU*1.6+i*TAU/n
    const p=orbit(center,a,r*(1.48+rand(art,i)*.23),.57),q=orbit(center,a+.48,r*1.14,.67)
    edge(art,p,q,1.25,i%3+2)
    mark(art,orbit(center,a+.58,r*.94,.73),5)
  }
}

export function ward(art: Art) {
  const {s,t,at:center,n,layer}=art
  const r=s*(.6+.4*Math.min(1,t*4))
  const sides=Array.from({length:n},(_,i)=>orbit(center,t*.52+i*TAU/n,r,1.09))
  if(layer==='back') {
    glow(art,center,r*1.3,r*1.4)
    for(let i=0;i<n;i++)facet(art,[center,sides[i],sides[(i+1)%n]],i%2?1:2,.27)
    return
  }
  for(let i=0;i<n;i++) {
    const a=sides[i],b=sides[(i+1)%n]
    edge(art,a,b,1.16,2)
    edge(art,at(a,-.7,-.9),at(b,-.7,-.9),.61,4)
    diamond(art,a,2.4,1.3,t+i,5)
  }
  diamond(art,center,5.5,2.7,t*4,5)
}

export function weather(art: Art) {
  const {s,t,at:center,n,layer}=art
  for(let i=0;i<n;i++) {
    if((i%3!==0)!==(layer==='front'))continue
    const fall=(t*(.82+rand(art,i)*1.15)+rand(art,i+37))%1
    const p=at(center,(rand(art,i+98)-.49)*s*2+fall*s*.45,-s*(1.53-fall*1.69))
    const tail=at(p,-1.3-rand(art,i+341)*6,-(i%4+1)*1.8)
    edge(art,tail,p,.54,layer==='front'?i%3+2:1,Math.sin(fall*Math.PI))
    if(i%8===0) mark(art,p,5,.9)
  }
}

export function mist(art: Art) {
  const {s,t,at:center,n,layer}=art
  if(layer==='front') {
    for(let i=0;i<n;i++) {
      const phase=(t*1.4+rand(art,i))%1
      const p=at(center,(rand(art,i+14)-.5)*s*1.6+phase*6,-phase*s*.87)
      ellipse(art,p,1+phase*3,1+phase*2,.52,3)
      mark(art,at(p,-1,-2),4,.72)
    }
    return
  }
  for(let i=0;i<n;i++) {
    const phase=(t+rand(art,i+18))%1,r=s*(.15+.22*phase)
    const p=at(center,(rand(art,i)-.5)*s*1.44+phase*s*.31,-phase*s*.67)
    art.p.ellipse(...p,r,r*.62,(x,y,d)=>{
      if((d<.54||((x^y)&1)===0)&&d<.88)mark(art,[x,y],d<.54?2:1,.3*Math.sin(phase*Math.PI))
    })
  }
}

export function corona(art: Art) {
  const {t,s,n,at:center,layer}=art
  const radius=s*(.1+.9*Math.sin(Math.PI*t))
  if(layer==='back') { glow(art,center,radius*1.55,radius*1.5,.4);return }
  for(let i=0;i<n;i++){
    const a=t*2+i*TAU/n
    const p=orbit(center,a,radius)
    const b=orbit(center,a+.13,radius*(.32+rand(art,i)*.32))
    const c=orbit(center,a-.16,radius*.54)
    facet(art,[p,b,center,c],i%3+2,.84)
    edge(art,b,p,.55,5,.85)
  }
  diamond(art,center,radius*.52,radius*.25,0,5)
}
