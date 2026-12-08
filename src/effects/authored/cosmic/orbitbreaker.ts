import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 79252
const ps = particles(seed, 100)
export default {
  id: 'orbitbreaker', name: 'Orbitbreaker', category: 'Cosmic', tags: ['Impacts'],
  description: 'Three small celestial bodies collide and scatter a tilted belt of stellar fragments.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 180, poster: 38, loop: false, palette: palettes.cosmic,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      const collapse=ease((t-.27)/.32);if(back){d.glow(0,0,53,48,g*.27);d.ring(0,0,46*(1-collapse*.7),.48,t*14,g*.55,2)}else{for(let i=0;i<3;i++){const b=i*TAU/3+t*8,r=42*(1-collapse),x=Math.cos(b)*r,y=Math.sin(b)*r*.68;d.mass(x,y,10,9,g*(1-collapse),t*18+i);d.glow(x,y,17,17,g*(1-collapse)*.22);d.stroke(x,y,x-Math.cos(b-.9)*18,y-Math.sin(b-.9)*12,1,3,g*(1-collapse)*.7)}if(t>.45){d.flare(0,0,17,g*(1-ease((t-.48)/.42)));d.ring(0,0,8+ease((t-.48)/.49)*57,.61,t*10,g*.9,4);d.spray(ps,0,0,(t-.48)/.49,g,69,.83,-4)}}
    },
  },
} satisfies AuthoredEffect
