import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 22221
const ps = particles(seed, 100)
export default {
  id: 'permafrost-prison', name: 'Permafrost Prison', category: 'Ice', tags: ['Impacts'],
  description: 'A crystalline cage closes inward, then releases frozen fragments.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 144, poster: 62, loop: false, palette: palettes.ice,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      if(back){d.glow(0,0,44,55,g*.24);d.ring(0,39,36*q,.4,t*8,g*.7,3)}for(let i=0;i<8;i++){const b=i*TAU/8+t*.9,front=Math.sin(b)>0;if(front===back)continue;const x=Math.cos(b)*(45-16*q),y=Math.sin(b)*13+23;const h=(36+Math.sin(i*2)**2*23)*q;d.gem(x,y-h*.45,h,5+q*3,-Math.PI/2-Math.cos(b)*.20,g);if(!back)d.stroke(x,y-h*.75,x*.5,-35,1,4,g*.5)}if(!back)d.spray(ps,0,-8,(t-.65)/.32,g,60,1,10)
    },
  },
} satisfies AuthoredEffect
