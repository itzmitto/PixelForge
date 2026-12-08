import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 44477
const ps = particles(seed, 100)
export default {
  id: 'prismatic-array', name: 'Prismatic Array', category: 'Arcane', tags: ['Impacts'],
  description: 'A rotating crystal array converges on a brilliant central prism.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 132, poster: 54, loop: false, palette: palettes.arcane,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      if(back){d.glow(0,0,53,53,g*.23);d.ring(0,0,52*q,.94,t*12,g*.38,2)}else{for(let i=0;i<5;i++){const a=i*TAU/5+t*4,r=52-30*ease((t-.32)/.44),x=Math.cos(a)*r,y=Math.sin(a)*r;d.gem(x,y,23,7,a+Math.PI/2,g);d.stroke(x,y,0,0,1.1,3,g*q*.48);d.pixel(x,y,5,g)}d.gem(0,0,30*q,9*q,t*5,g);d.spray(ps,0,0,(t-.62)/.35,g,65,1,0)}
    },
  },
} satisfies AuthoredEffect
