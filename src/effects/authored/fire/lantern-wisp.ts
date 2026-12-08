import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, particles } from '../../elemental-atlas-tools.ts'

const seed = 15266
const ps = particles(seed, 100)
export default {
  id: 'lantern-wisp', name: 'Lantern Wisp', category: 'Fire', tags: ['Character Effects'],
  description: 'A compact wandering flame sheds glowing sparks and twisting gray smoke.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 120, poster: 33, loop: true, palette: palettes.fire,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      const x=17*Math.sin(a),y=-8+9*Math.cos(a*2);if(back){d.glow(x,y,31,31,.32);for(const s of ps.slice(0,20)){const u=(t*2+s.u)%1;d.cloud(x+s.z*(4+u*16),y-u*42,3+u*6,4+u*8,0,Math.sin(Math.PI*u)*.27,s.k*20)}}else{for(let i=0;i<4;i++)for(let j=0;j<22;j++){const v=j/21;d.mass(x+(i-1.5)*5*(1-v)+Math.sin(a*3+v*8+i)*v*7,y+9-v*(23+i%2*10),1+5*(1-v),2+4*(1-v),1-v*.55,a*3+i+v*9)}for(const s of ps){const u=(t*3+s.u)%1;d.pixel(x+s.z*(8+u*17),y-u*35,s.k>.7?4:2,Math.sin(Math.PI*u)*.8)}}
    },
  },
} satisfies AuthoredEffect
