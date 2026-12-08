import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, particles } from '../../elemental-atlas-tools.ts'

const seed = 38913
const ps = particles(seed, 100)
export default {
  id: 'sonic-corridor', name: 'Sonic Corridor', category: 'Wind', tags: ['Impacts'],
  description: 'A line of pressure fronts travels through the air with sharp compressed edges.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 90, poster: 35, loop: false, palette: palettes.wind,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      if(back)d.glow(0,0,58,25,g*.12);else{for(let i=0;i<5;i++){const u=(t-i*.105)/.52;if(u<=0||u>=1)continue;const x=-58+u*116,r=8+u*22,alpha=Math.sin(Math.PI*u);for(let j=0;j<70;j++){const b=-Math.PI*.62+j/69*Math.PI*1.24;d.dot(x+Math.cos(b)*r*.42,Math.sin(b)*r,1.4,3,alpha*.8);d.pixel(x+Math.cos(b)*r*.42+1,Math.sin(b)*r,5,alpha)}}d.spray(ps,50,0,(t-.60)/.37,g,35,.95,0)}
    },
  },
} satisfies AuthoredEffect
