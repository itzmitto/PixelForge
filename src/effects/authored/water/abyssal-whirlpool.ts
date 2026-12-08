import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, particles } from '../../elemental-atlas-tools.ts'

const seed = 25003
const ps = particles(seed, 100)
export default {
  id: 'abyssal-whirlpool', name: 'Abyssal Whirlpool', category: 'Water', tags: ['Character Effects'],
  description: 'A deep pool with a dark eye, foam ridges and orbiting droplets.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 150, poster: 44, loop: true, palette: palettes.water,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      if(back){d.glow(0,8,57,34,.21);d.cloud(0,4,50,27,0,.8,2)}for(let j=0;j<4;j++)for(let i=0;i<90;i++){const u=i/89,b=j*TAU/4+a*2+u*5.7,r=7+u*53;if((Math.sin(b)<0)!==back)continue;const x=Math.cos(b)*r,y=Math.sin(b)*r*.48+4;d.stroke(x,y,x+1,y+1,1.3+u*1.4,2,.6);d.pixel(x,y-1,4,.5+.4*Math.sin(u*18-a*3)**2)}if(!back){for(const s of ps){const u=(t+s.u)%1,b=s.a+a*2,r=14+u*43;d.dot(Math.cos(b)*r,Math.sin(b)*r*.45-8*Math.sin(Math.PI*u),s.s>.8?1.5:.6,5,Math.sin(Math.PI*u)*.65)}}
    },
  },
} satisfies AuthoredEffect
