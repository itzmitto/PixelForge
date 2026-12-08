import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, TAU, smooth, pulse, facet, sprayIce, snow, crack } from '../../frostfall-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 9106
const ps = particles(seed, 88)
export default {
  id: 'cryo-anchor', name: "Cryo Anchor", category: 'Ice', tags: ["Impacts"],
  description: "A colossal ice anchor drops on a segmented chain, digs into the ground and tears a ridge of frozen rock toward itself.",
  size: [256, 256], origin: [128, 128], seed, span: 2, frames: 240, poster: 138, loop: false,
  palette: ["#132b38", "#285063", "#4a889b", "#81bfce", "#c1eff1", "#f5ffff"],
  program: { draw(p,t,layer,c) {
    if(t>=.985)return
    const d=brush(p,c), back=layer==='back'

    const q=smooth(t/.2),fall=smooth((t-.24)/.16),drag=smooth((t-.50)/.29),fade=1-smooth((t-.8)/.185),a=q*fade
    const x=42-drag*85,y=-43+fall*75,angle=drag*.65,C=Math.cos(angle),S=Math.sin(angle)
    const tr=(u:number,v:number):Point=>[x+(u*C-v*S)*q,y+(u*S+v*C)*q]
    if(back){d.glow(x,y,48,48,3,a*.22);snow(d,ps,t,a*.35);if(t>.4){crack(d,x,69,55,fall,fade);for(let i=0;i<9;i++){const v=smooth((t-.48-i*.025)/.19);facet(d,42-i*10,66-v*10,22*v,3,-1.7,a*pulse(v*.85))}}}
    else{for(let i=0;i<11;i++){const v=i/10,X=x+(72-x)*v+Math.sin(v*Math.PI)*drag*18,Y=y-27-v*(y+64);d.arc(X,Y,5,7,0,TAU,1,a,3);d.arc(X,Y,4,6,0,TAU,4,a,1)}
      d.arc(...tr(0,-29),8*q,8*q,0,TAU,3,a,4);d.line(...tr(0,-22),...tr(0,22),11*q,1,a);d.line(...tr(-2,-22),...tr(-2,22),5*q,4,a);d.line(...tr(-17,-14),...tr(17,-14),7*q,2,a);d.line(...tr(-17,-16),...tr(17,-16),2,5,a)
      for(const s of [-1,1]){d.poly([tr(0,25),tr(s*17,20),tr(s*33,3),tr(s*37,16),tr(s*21,34),tr(0,36)],1,a);d.poly([tr(0,25),tr(s*17,20),tr(s*33,3),tr(s*21,29),tr(0,32)],3,a);d.poly([tr(s*33,3),tr(s*39,19),tr(s*26,13)],4,a);d.line(...tr(0,25),...tr(s*17,20),1,5,a)}
      if(t>.4)sprayIce(d,ps,x,61,(t-.4)/.58,fade,53)
    }

  } },
} satisfies AuthoredEffect
