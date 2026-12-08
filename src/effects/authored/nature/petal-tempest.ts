import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, particles } from '../../elemental-atlas-tools.ts'

const seed = 70906
const ps = particles(seed, 100)
export default {
  id: 'petal-tempest', name: 'Petal Tempest', category: 'Nature', tags: ['Melee'],
  description: 'A crescent storm of individually tumbling luminous petals.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 132, poster: 53, loop: false, palette: palettes.nature,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      const b=-1.9+t*4.4;if(back){d.glow(0,0,54,43,g*.18)}else{for(const s of ps){const u=(t*2+s.u)%1,ang=b-u*2.4+s.z*.38,r=27+s.v*35;const x=Math.cos(ang)*r,y=Math.sin(ang)*r*.8;d.gem(x,y,5+s.s*9,2.5,ang+u*5,g*Math.sin(Math.PI*u)*.9);if(s.k>.92)d.flare(x,y,3,g*.7)}}
    },
  },
} satisfies AuthoredEffect
