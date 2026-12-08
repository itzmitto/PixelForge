import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 26394
const ps = particles(seed, 100)
export default {
  id: 'crestbreaker', name: 'Crestbreaker', category: 'Water', tags: ['Melee'],
  description: 'A breaking wave curls over itself and collapses into sea foam.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 102, poster: 43, loop: false, palette: palettes.water,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      const x=-40+q*75; if(back){d.glow(x,15,37,29,g*.18);d.cloud(x-13,29,29,9,2,g*.42,3)}else{for(let i=0;i<70;i++){const u=i/69,b=-2.6+u*4.4,r=22+u*15;const X=x+Math.cos(b)*r,Y=10+Math.sin(b)*r*.9;d.mass(X,Y,6+u*6,6+u*5,g*(.85-u*.2),t*24+u*15,.6);if(i%3===0)d.dot(X+2,Y-4,2+u,5,g*.8)}d.spray(ps,x,12,(t-.44)/.53,g,39,.8,15)}
    },
  },
} satisfies AuthoredEffect
