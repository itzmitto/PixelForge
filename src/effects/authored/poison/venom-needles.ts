import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, particles } from '../../elemental-atlas-tools.ts'

const seed = 62560
const ps = particles(seed, 100)
export default {
  id: 'venom-needles', name: 'Venom Needles', category: 'Poison', tags: ['Projectiles'],
  description: 'A fan of five coated needles launches with bright corrosive droplets.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 108, poster: 39, loop: false, palette: palettes.poison,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const d = canvas(p, c)
      for(let i=0;i<5;i++){const u=(t-i*.045)/.67;if(u<=0||u>=1)continue;const x=-49+u*100,y=(i-2)*(8+u*10),alpha=Math.sin(Math.PI*u)**.45;if(back){d.glow(x,y,20,11,alpha*.19);for(let j=0;j<6;j++)d.dot(x-j*4,y+Math.sin(j*4+u*12)*3,1.4,2,alpha*(1-j/7))}else{d.gem(x,y,24,3,(i-2)*.08,alpha);d.dot(x-5,y+5,2,3,alpha);d.spray(ps.slice(i*12,i*12+12),x,y,u,alpha,16,.8,11)}}
    },
  },
} satisfies AuthoredEffect
