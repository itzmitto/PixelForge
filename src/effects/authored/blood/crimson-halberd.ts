import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, particles } from '../../elemental-atlas-tools.ts'

const seed = 63951
const ps = particles(seed, 100)
export default {
  id: 'crimson-halberd', name: 'Crimson Halberd', category: 'Blood', tags: ['Melee'],
  description: 'A crimson energy halberd sweeps down, scattering red magical droplets.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 114, poster: 44, loop: false, palette: palettes.blood,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      const b=-2.5+t*4.9,x=Math.cos(b)*30,y=Math.sin(b)*30;if(back){d.glow(x,y,42,38,g*.25);for(let j=0;j<38;j++){const u=j/37,a=b-u*1.6;d.mass(Math.cos(a)*52,Math.sin(a)*52,4,3,g*(1-u)*.7,t*20+u*9,.65)}}else{d.stroke(-Math.cos(b)*35,-Math.sin(b)*35,x,y,2,2,g);d.gem(x,y,35,10,b+.5,g);d.gem(x+Math.cos(b)*12,y+Math.sin(b)*12,24,4,b,g);d.spray(ps,x,y,(t-.48)/.49,g,44,.85,9)}
    },
  },
} satisfies AuthoredEffect
