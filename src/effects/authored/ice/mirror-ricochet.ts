import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, sat, smooth, pulse, sprayIce, snow } from '../../frostfall-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 9104
const ps = particles(seed, 88)
export default {
  id: 'mirror-ricochet', name: "Mirror Ricochet", category: 'Ice', tags: ["Impacts"],
  description: "Five floating ice mirrors align in a zigzag, then refract a piercing beam across the arena before shattering.",
  size: [256, 256], origin: [128, 128], seed, span: 2, frames: 210, poster: 104, loop: false,
  palette: ["#12243e", "#24496b", "#467dba", "#78bdf1", "#b2f6ff", "#faffff"],
  program: { draw(p,t,layer,c) {
    if(t>=.985)return
    const d=brush(p,c), back=layer==='back'

    const q=smooth(t/.22),fade=1-smooth((t-.79)/.195),a=q*fade,fire=smooth((t-.32)/.23),shatter=smooth((t-.67)/.25)
    const nodes:Point[]=[[-86,34],[-53,-48],[-4,27],[47,-45],[86,30]]
    if(back){snow(d,ps,t,a*.43);for(const [x,y] of nodes)d.glow(x,y,24,24,3,a*.18);if(t>.32)for(let i=0;i<4;i++){const [x,y]=nodes[i],[X,Y]=nodes[i+1];const u=sat(fire*4-i);d.line(x,y,x+(X-x)*u,y+(Y-y)*u,9,2,fade*pulse(sat((t-.28)/.56))*.38)}}
    else{for(let i=0;i<5;i++){const [x,y]=nodes[i],r=24*q,angle=(i%2?.46:-.46)+Math.sin(t*8+i)*.12,C=Math.cos(angle),S=Math.sin(angle);const tr=(u:number,v:number):Point=>[x+u*C-v*S,y+u*S+v*C]
      for(let j=0;j<3;j++){const off=shatter*(j-1)*15,alpha=a*(1-shatter);const A=tr(-8+off,-r+j*r*2/3),B=tr(8+off,-r+j*r*2/3+3),D=tr(8+off,-r+(j+1)*r*2/3),E=tr(-8+off,-r+(j+1)*r*2/3-2);d.poly([A,B,D,E],1,alpha);d.poly([A,B,E],3,alpha);d.poly([B,D,E],2,alpha);d.line(...A,...B,1,5,alpha);d.line(...A,...E,2,4,alpha)}
      if(t>.32&&i<=fire*4){const f=pulse(sat((t-.28)/.56));d.star(x,y,10*f,fade*f)}if(t>.68)sprayIce(d,ps.slice(i*14,i*14+14),x,y,(t-.68)/.30,fade,22)
    }
    if(t>.32)for(let i=0;i<4;i++){const [x,y]=nodes[i],[X,Y]=nodes[i+1];const u=sat(fire*4-i),f=fade*pulse(sat((t-.28)/.56));if(u<=0)continue;const xx=x+(X-x)*u,yy=y+(Y-y)*u;d.line(x,y,xx,yy,4,3,f);d.line(x,y,xx,yy,1,5,f);for(let j=1;j<10;j++){const v=j/10;if(v<u)d.pixel(x+(X-x)*v+Math.sin(t*80+j)*2,y+(Y-y)*v,4,f)}}}

  } },
} satisfies AuthoredEffect
