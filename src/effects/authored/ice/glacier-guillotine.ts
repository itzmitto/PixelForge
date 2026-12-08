import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, sat, smooth, ease, pulse, facet, sprayIce, snow, crack } from '../../frostfall-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 9101
const ps = particles(seed, 88)
export default {
  id: 'glacier-guillotine', name: "Glacier Guillotine", category: 'Ice', tags: ["Impacts"],
  description: "A suspended slab of ancient ice descends like a guillotine, splitting the floor into freezing fissures.",
  size: [256, 256], origin: [128, 128], seed, span: 2, frames: 180, poster: 91, loop: false,
  palette: ["#111e35", "#244868", "#4080aa", "#7bc6e0", "#c1efff", "#f4ffff"],
  program: { draw(p,t,layer,c) {
    if(t>=.985)return
    const d=brush(p,c), back=layer==='back'

    const q=smooth(t/.19),fall=smooth((t-.34)/.15),u=sat((t-.49)/.49),fade=1-smooth((t-.76)/.225),a=q*fade
    const y=-50+fall*78,blade=a*(1-smooth((t-.55)/.2)),ground=70
    if(back){d.glow(0,y,64,43,3,blade*.24);d.glow(0,ground,63,22,4,pulse(u)*fade*.5);snow(d,ps,t,a*.58,0,-12);if(t>.49)crack(d,0,ground,83,ease(u),fade)}
    else{
      const tr=(x:number,Y:number):Point=>[x*q,y+Y*q]
      d.poly([tr(-42,-33),tr(34,-33),tr(46,-17),tr(35,34),tr(-43,40),tr(-50,3)],0,blade)
      d.poly([tr(-39,-30),tr(24,-30),tr(34,-10),tr(24,22),tr(-40,33)],2,blade)
      d.poly([tr(-40,33),tr(24,22),tr(35,34),tr(-43,40)],5,blade)
      d.poly([tr(24,-30),tr(34,-33),tr(46,-17),tr(35,34),tr(24,22),tr(34,-10)],3,blade)
      for(let i=0;i<6;i++){d.line(...tr(-32+i*10,-24),...tr(-15+i*7,15),1,4,blade*.7);d.line(...tr(-31+i*10,-22),...tr(-18+i*8,0),1,1,blade)}
      for(const side of [-1,1]){d.line(side*52*q,-94,side*46*q,y-25,3,1,blade*(1-fall*.7));d.line(side*52*q,-94,side*46*q,y-25,1,4,blade*(1-fall*.7))}
      if(t>.49){const f=(1-smooth(u/.15))*fade;d.star(0,ground-3,24*f,f);sprayIce(d,ps,0,ground-4,u,fade,79);for(let i=0;i<9;i++){const v=smooth((u-i*.035)/.24);facet(d,(i-4)*15,ground-v*12,32*v,4+v*3,-Math.PI/2+(i-4)*.12,fade*pulse(v*.85))}}
    }

  } },
} satisfies AuthoredEffect
