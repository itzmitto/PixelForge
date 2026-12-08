import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, smooth, particles } from '../../elemental-atlas-tools.ts'

const seed = 54214
const ps = particles(seed, 100)
export default {
  id: 'sanctified-spear', name: 'Sanctified Spear', category: 'Holy', tags: ['Projectiles'],
  description: 'A long gold spear of light falls diagonally and leaves a luminous impact crown.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 132, poster: 54, loop: false, palette: palettes.holy,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      const u=smooth((t-.12)/.5),x=-37+u*53,y=-48+u*76;if(back){d.glow(x,y,28,33,g*.31);d.stroke(x-30,y-42,x,y,5,2,g*.26)}else{d.gem(x,y,47,7,.96,g);d.stroke(x-21,y-30,x-8,y-12,2,4,g);if(t>.61){const v=ease((t-.61)/.36);d.ring(16,28,8+v*45,.38,t*20,g*.83,4);d.flare(16,24,14*(1-v)+1,g);d.spray(ps,16,24,(t-.61)/.36,g,47,.65,-22)}}
    },
  },
} satisfies AuthoredEffect
