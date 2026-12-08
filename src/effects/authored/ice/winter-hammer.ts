import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, sat, smooth, ease, pulse, facet, sprayIce, snow, crack } from '../../frostfall-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 9107
const ps = particles(seed, 88)
export default {
  id: 'winter-hammer', name: "Winter Hammer", category: 'Ice', tags: ["Impacts"],
  description: "A carved glacial warhammer swings overhead, strikes the floor and releases a staggered row of frozen pillars.",
  size: [256, 256], origin: [128, 128], seed, span: 2, frames: 180, poster: 87, loop: false,
  palette: ["#111e35", "#244868", "#4080aa", "#7bc6e0", "#c1efff", "#f4ffff"],
  program: { draw(p,t,layer,c) {
    if(t>=.985)return
    const d=brush(p,c), back=layer==='back'

    const q=smooth(t/.2),strike=smooth((t-.3)/.19),fade=1-smooth((t-.74)/.245),a=q*fade,u=sat((t-.49)/.49),angle=-1.52+strike*2.85
    const pivot:Point=[-13,-8],tr=(x:number,y:number):Point=>[pivot[0]+(x*Math.cos(angle)-y*Math.sin(angle))*q,pivot[1]+(x*Math.sin(angle)+y*Math.cos(angle))*q]
    const head=tr(58,0)
    if(back){d.glow(...head,45,43,3,a*.2);snow(d,ps,t,a*.4);if(t>.49){d.glow(0,63,61,24,4,pulse(u)*fade*.5);crack(d,0,63,90,ease(u),fade)}for(let i=0;i<18;i++){const b=angle-i*.075,x=pivot[0]+Math.cos(b)*58*q,y=pivot[1]+Math.sin(b)*58*q;d.disk(x,y,3,3,3,a*pulse(strike)*(1-i/18)*.65)}}
    else{d.line(...tr(-28,0),...tr(45,0),8*q,1,a);d.line(...tr(-28,-2),...tr(45,-2),3*q,3,a);for(let k=0;k<8;k++)d.line(...tr(-25+k*6,-4),...tr(-22+k*6,4),1,4,a*.85)
      d.poly([tr(41,-27),tr(67,-32),tr(78,-22),tr(78,22),tr(65,31),tr(41,25)],0,a);d.poly([tr(43,-25),tr(65,-30),tr(65,28),tr(43,23)],2,a);d.poly([tr(65,-30),tr(78,-22),tr(78,22),tr(65,28)],4,a);d.poly([tr(41,-27),tr(67,-32),tr(78,-22),tr(53,-18)],3,a);facet(d,...tr(55,0),20*q,5*q,angle+Math.PI/2,a);d.line(...tr(78,-22),...tr(78,22),2,5,a)
      if(t>.49){for(let i=0;i<11;i++){const v=smooth((u-i*.035)/.23),x=(i-5)*16;facet(d,x,65-v*19,42*v,5,-Math.PI/2+(i-5)*.11,fade*pulse(v*.85))}sprayIce(d,ps,4,61,u,fade,81);d.star(0,62,24*(1-smooth(u/.15)),fade*(1-smooth(u/.15)))}
    }

  } },
} satisfies AuthoredEffect
