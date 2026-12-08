import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 61169
const ps = particles(seed, 100)
export default {
  id: 'plague-bloom', name: 'Plague Bloom', category: 'Poison', tags: ['Impacts'],
  description: 'A poisonous flower opens and releases a layered spore cloud.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 150, poster: 62, loop: false, palette: palettes.poison,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      if(back){d.glow(0,10,46,43,g*.23);for(let i=0;i<12;i++){const b=i*TAU/12,r=10+q*38;d.cloud(Math.cos(b)*r,Math.sin(b)*r*.8,13,12,1,g*q*.36,i+t*8)}}else{for(let i=0;i<7;i++){const b=i*TAU/7+t*.7,r=q*23;d.gem(Math.cos(b)*r,Math.sin(b)*r,33*q,8*q,b,g*.94)}d.mass(0,0,10*q+1,10*q+1,g,t*25,.6);d.spray(ps,0,0,(t-.43)/.54,g,69,.9,-8)}
    },
  },
} satisfies AuthoredEffect
