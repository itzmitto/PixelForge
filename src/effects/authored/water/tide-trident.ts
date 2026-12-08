import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 29176
const ps = particles(seed, 100)
export default {
  id: 'tide-trident', name: 'Tide Trident', category: 'Water', tags: ['Projectiles'],
  description: 'Three luminous water prongs surge forward from a foaming shaft.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 108, poster: 44, loop: false, palette: palettes.water,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      const x=-32+q*62;if(back){d.glow(x,0,45,24,g*.23);for(const s of ps){const u=(t*2+s.u)%1;d.dot(x-22-u*25,s.z*(4+u*13),1+s.s,3,g*Math.sin(Math.PI*u)*.6)}}else{d.stroke(x-48,0,x+12,0,5,2,g);d.stroke(x-48,0,x+12,0,2,4,g);for(const side of [-1,0,1]){const y=side*17;d.stroke(x-6,0,x+7,y,3,3,g);d.gem(x+20,y,28,5,0,g)}d.spray(ps,46,0,(t-.64)/.33,g,40,.75,12)}
    },
  },
} satisfies AuthoredEffect
