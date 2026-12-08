import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, TAU, smooth, ease, pulse, facet, sprayIce, snow } from '../../frostfall-primitives.ts'
const seed = 9105
const ps = particles(seed, 88)
export default {
  id: 'frost-lotus', name: "Frost Lotus", category: 'Ice', tags: ["Impacts"],
  description: "A layered crystalline flower opens petal by petal and launches its jagged petals in a radial ice barrage.",
  size: [256, 256], origin: [128, 128], seed, span: 2, frames: 210, poster: 122, loop: false,
  palette: ["#19243f", "#404d8b", "#737cca", "#a3c6f4", "#c9edff", "#fffaff"],
  program: { draw(p,t,layer,c) {
    if(t>=.985)return
    const d=brush(p,c), back=layer==='back'

    const q=smooth(t/.2),open=smooth((t-.17)/.32),release=smooth((t-.58)/.32),fade=1-smooth((t-.8)/.185),a=q*fade
    if(back){d.glow(0,18,83,60,2,a*.25);d.arc(0,57,65,17,0,TAU,3,a*.55,2);snow(d,ps,t,a*.5)}
    for(let ring=0;ring<3;ring++)for(let k=0;k<8;k++){const b=k*TAU/8+ring*.24,front=Math.sin(b)>0;if(front===back)continue;const v=smooth((t-.11-ring*.06-k*.008)/.3),r=8+open*(19+ring*13)+release*(31-ring*4),x=Math.cos(b)*r,y=19+Math.sin(b)*r*.58-ring*10-release*13;const angle=b+Math.sin(b)*.18-release*.4,len=(30+ring*11)*v;facet(d,x,y,len,5+ring*3,angle,a*(1-release*.35));if(v>.4)d.line(x,y,x-Math.cos(b)*len*.28,y-Math.sin(b)*len*.22,1,5,a)}
    if(!back){facet(d,0,10-open*14,28*q,8*q,-Math.PI/2,a*(1-release));d.star(0,0,11*pulse(open),a*pulse(open));if(t>.58){const u=(t-.58)/.4;d.arc(0,18,12+ease(u)*65,6+ease(u)*24,0,TAU,4,fade*(1-u),2);sprayIce(d,ps,0,21,u,fade,85)}}

  } },
} satisfies AuthoredEffect
