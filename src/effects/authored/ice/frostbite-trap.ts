import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, TAU, smooth, sprayIce, snow } from '../../frostfall-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 9109
const ps = particles(seed, 88)
export default {
  id: 'frostbite-trap', name: "Frostbite Trap", category: 'Ice', tags: ["Impacts"],
  description: "Two giant serrated jaws made of frost rise from the ground, snap closed and scatter broken ice teeth.",
  size: [256, 256], origin: [128, 128], seed, span: 2, frames: 180, poster: 97, loop: false,
  palette: ["#18213b", "#31476d", "#567fa5", "#8fc6e0", "#c8f4ff", "#faffff"],
  program: { draw(p,t,layer,c) {
    if(t>=.985)return
    const d=brush(p,c), back=layer==='back'

    const q=smooth(t/.23),snap=smooth((t-.38)/.16),breakup=smooth((t-.64)/.27),fade=1-smooth((t-.79)/.195),a=q*fade
    if(back){d.glow(0,37,77,51,2,a*.25);d.arc(0,65,58,14,0,TAU,3,a*.65,2);snow(d,ps,t,a*.5)}
    else{for(const side of [-1,1]){const angle=side*(.06+.95*snap),C=Math.cos(angle),S=Math.sin(angle),shift=side*breakup*22;const tr=(u:number,v:number):Point=>[side*(u*C-v*S)*q+shift,56-(u*S+v*C)*q*side];
      d.poly([tr(0,0),tr(48,-6*side),tr(67,3*side),tr(52,13*side),tr(0,11*side)],1,a);d.poly([tr(0,0),tr(48,-6*side),tr(67,3*side),tr(0,5*side)],3,a);d.line(...tr(0,0),...tr(48,-6*side),2,4,a)
      for(let j=0;j<7;j++){const v=9+j*7.5,h=15+Math.sin(j*.55)*9;const A=tr(v-4,9*side),B=tr(v+4,9*side),D=tr(v+2,(9+h)*side);d.poly([A,B,D],2,a);d.poly([A,tr(v,9*side),D],4,a);d.line(...A,...D,1,5,a)}
      d.disk(...tr(0,4*side),10*q,10*q,0,a);d.disk(...tr(0,4*side),6*q,6*q,3,a);d.star(...tr(0,4*side),4*q,a)
    }
    if(t>.54){const u=(t-.54)/.44;const f=(1-smooth(u/.17))*fade;d.star(0,27,25*f,f);d.glow(0,27,42,38,4,f*.4);sprayIce(d,ps,0,35,u,fade,79)} }

  } },
} satisfies AuthoredEffect
