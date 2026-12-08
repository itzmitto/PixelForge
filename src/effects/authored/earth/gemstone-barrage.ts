import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, particles } from '../../elemental-atlas-tools.ts'

const seed = 33349
const ps = particles(seed, 100)
export default {
  id: 'gemstone-barrage', name: 'Gemstone Barrage', category: 'Earth', tags: ['Projectiles'],
  description: 'A volley of tumbling faceted boulders crosses the screen in staggered waves.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 144, poster: 59, loop: false, palette: palettes.earth,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const d = canvas(p, c)
      for(let i=0;i<7;i++){const u=(t-i*.075)/.48;if(u<=0||u>=1)continue;const x=-62+u*124,y=-13+Math.sin(u*Math.PI)*-22+(i%3-1)*18,opacity=Math.sin(Math.PI*u)**.35;if(back){d.cloud(x-12,y+4,15,9,1,opacity*.4,i+u*8)}else{d.gem(x,y,18+i%3*5,8,u*5+i,opacity);d.spray(ps.slice(i*10,i*10+10),x,y,u,opacity,15,.8,6)}}
    },
  },
} satisfies AuthoredEffect
