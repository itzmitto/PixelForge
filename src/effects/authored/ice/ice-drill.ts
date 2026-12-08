import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, smooth, pulse, facet, sprayIce } from '../../frostfall-primitives.ts'
const seed = 9108
const ps = particles(seed, 88)
export default {
  id: 'ice-drill', name: "Ice Drill", category: 'Ice', tags: ["Projectiles", "Impacts"],
  description: "A rotating conical crystal drill forms in midair, accelerates sideways, and pulverizes into a cone of shards.",
  size: [256, 256], origin: [128, 128], seed, span: 2, frames: 150, poster: 73, loop: false,
  palette: ["#14203a", "#304e80", "#578dcb", "#92cafa", "#d0f0ff", "#ffffff"],
  program: { draw(p,t,layer,c) {
    if(t>=.985)return
    const d=brush(p,c), back=layer==='back'

    const q=smooth(t/.21),travel=smooth((t-.27)/.42),fade=1-smooth((t-.77)/.215),a=q*fade,x=-47+travel*90,y=-4
    if(back){d.glow(x,y,48,33,3,a*.25);for(const s of ps){const u=(t*4+s.u)%1,X=x-12-u*38,Y=y+s.v*30-15+Math.sin(u*8+s.a)*6;if(X<-114)continue;d.disk(X,Y,1+u*5,1+u*3,2,a*pulse(u)*.36)}}
    else{const len=80*q,r=24*q,alpha=a*(1-smooth((t-.69)/.16));d.poly([[x-len*.48,y-r],[x-len*.48,y+r],[x+len*.52,y]],1,alpha);d.poly([[x-len*.48,y-r],[x+len*.52,y],[x-len*.48,y+3]],3,alpha);for(let turn=0;turn<5;turn++){const v=(turn+t*14)%5/5,xx=x-len*.48+v*len,rr=r*(1-v);d.poly([[xx-8*q,y-rr],[xx+4*q,y-rr*.82],[xx+9*q,y+rr*.45],[xx-4*q,y+rr]],2,alpha);d.line(xx-8*q,y-rr,xx+9*q,y+rr*.45,3,4,alpha);d.line(xx-7*q,y-rr,xx+9*q,y+rr*.45,1,5,alpha)}d.line(x-len*.48,y-r,x+len*.52,y,1,5,alpha);facet(d,x+len*.43,y,16*q,3*q,0,alpha)
      if(t>.69){const u=(t-.69)/.29;d.glow(78,0,38,33,4,pulse(u)*fade*.5);d.star(78,0,15*(1-u),fade*pulse(u));sprayIce(d,ps,62,0,u,fade,49)}
    }

  } },
} satisfies AuthoredEffect
