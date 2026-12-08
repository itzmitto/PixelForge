import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, particles } from '../../elemental-atlas-tools.ts'

const seed = 66733
const ps = particles(seed, 100)
export default {
  id: 'scarlet-rain', name: 'Scarlet Rain', category: 'Blood', tags: ['Impacts'],
  description: 'Magic droplets fall like crimson needles and erupt into small ground splashes.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 144, poster: 61, loop: false, palette: palettes.blood,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const d = canvas(p, c)
      for(let i=0;i<16;i++){const u=(t-i*.027)/.48;if(u<=0||u>=1)continue;const x=Math.sin(i*9.2)*58,y=-59+Math.min(1,u/.76)*101,alpha=Math.sin(Math.PI*u)**.55;if(back){d.glow(x,y,12,17,alpha*.21)}else if(u<.76){d.gem(x,y,15,2,Math.PI/2,alpha);d.stroke(x,y-19,x,y-6,.7,3,alpha*.75)}else{const v=(u-.76)/.24;d.ring(x,42,3+v*15,.31,t*20,alpha,3);d.spray(ps.slice(i*5,i*5+5),x,42,v,alpha,15,.5,-12)}}
    },
  },
} satisfies AuthoredEffect
