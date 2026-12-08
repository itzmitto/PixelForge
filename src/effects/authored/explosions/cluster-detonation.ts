import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 73688
const ps = particles(seed, 100)
export default {
  id: 'cluster-detonation', name: 'Cluster Detonation', category: 'Explosions', tags: ['Impacts'],
  description: 'Five offset blasts ignite one another in a chain of smoke and incandescent cores.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 144, poster: 63, loop: false, palette: palettes.explosions,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const d = canvas(p, c)
      for(let i=0;i<5;i++){const u=(t-.07-i*.105)/.43;if(u<=0||u>=1)continue;const x=(i-2)*22,y=15-Math.sin(i*2.1)*12,alpha=Math.sin(Math.PI*u),r=5+ease(u)*18;if(back){d.glow(x,y,r+8,r+8,alpha*.28);d.cloud(x,y-u*15,r+5,r+2,0,alpha*.62,i+u*9)}else{d.mass(x,y,r,r*.87,alpha,u*19+i);d.spray(ps.slice(i*15,i*15+15),x,y,u,alpha,26,1,-7)}}
    },
  },
} satisfies AuthoredEffect
