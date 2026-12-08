import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, particles } from '../../elemental-atlas-tools.ts'

const seed = 65342
const ps = particles(seed, 100)
export default {
  id: 'sanguine-seal', name: 'Sanguine Seal', category: 'Blood', tags: ['Character Effects'],
  description: 'A rotating crimson seal draws droplets inward around a hollow center.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 150, poster: 49, loop: true, palette: palettes.blood,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      if(back)d.glow(0,0,51,45,.21);else{d.ring(0,0,47,.87,a*2,.85,3);d.ring(0,0,28,.87,-a*2,.68,2);for(let i=0;i<6;i++){const b=i*TAU/6+a;const x=Math.cos(b)*40,y=Math.sin(b)*35;d.gem(x,y,14,4,b+Math.PI/2,.94);d.stroke(x,y,Math.cos(b+TAU/3)*40,Math.sin(b+TAU/3)*35,.65,2,.56)}for(const s of ps){const u=(t*2+s.u)%1,b=s.a-a*2,r=50-u*34;d.dot(Math.cos(b)*r,Math.sin(b)*r*.87,1+s.s,3,Math.sin(Math.PI*u)*.74)}}
    },
  },
} satisfies AuthoredEffect
