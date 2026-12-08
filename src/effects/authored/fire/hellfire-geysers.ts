import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, particles } from '../../elemental-atlas-tools.ts'

const seed = 13875
const ps = particles(seed, 100)
export default {
  id: 'hellfire-geysers', name: 'Hellfire Geysers', category: 'Fire', tags: ['Impacts'],
  description: 'Five staggered flame vents erupt from a line of scorched ground.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 150, poster: 62, loop: false, palette: palettes.fire,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const d = canvas(p, c)
      for(let i=0;i<5;i++){const x=(i-2)*28,u=(t-.07-i*.085)/.56;if(u<=0||u>=1)continue;const a=Math.sin(Math.PI*u)**.8,height=58*a;if(back){d.glow(x,36,19,21,a*.3);d.cloud(x,30-height,12,13,0,a*.33,i+u*6)}else{for(let j=0;j<25;j++){const v=j/24;d.mass(x+Math.sin(v*8-u*11+i)*v*8,36-v*height,1+(1-v)*9*a,2+(1-v)*5*a,a*(1-v*.7),u*20+i+j*.2)}d.spray(ps.slice(i*12,i*12+12),x,36,u,a,23,.9,-48)}}
    },
  },
} satisfies AuthoredEffect
