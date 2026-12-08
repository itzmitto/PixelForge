import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 56996
const ps = particles(seed, 100)
export default {
  id: 'solar-benediction', name: 'Solar Benediction', category: 'Holy', tags: ['Impacts'],
  description: 'A many-rayed sun opens into a golden downward shower of luminous petals.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 180, poster: 75, loop: false, palette: palettes.holy,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      const y=-20; if(back){d.glow(0,y,58,51,g*.32);d.ring(0,y,22+q*18,.97,t*8,g*.5,3)}else{d.mass(0,y,14*q+1,14*q+1,g,t*16);for(let i=0;i<14;i++){const b=i*TAU/14+t*1.7,r=16+q*23;d.gem(Math.cos(b)*r,y+Math.sin(b)*r,23,3,b,g*.92)}for(const s of ps){const u=(t*2+s.u)%1,x=s.z*(12+u*43),Y=y+u*66;d.gem(x,Y,3+s.s*7,1.4,Math.PI/2+s.z*.35,g*Math.sin(Math.PI*u)*.75)}d.spray(ps,0,y,(t-.57)/.4,g,58,1,12)}
    },
  },
} satisfies AuthoredEffect
