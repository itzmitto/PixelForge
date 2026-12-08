import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 76470
const ps = particles(seed, 100)
export default {
  id: 'shrapnel-blossom', name: 'Shrapnel Blossom', category: 'Explosions', tags: ['Impacts'],
  description: 'A compressed charge blooms into jagged metal fragments and hot flashes.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 120, poster: 40, loop: false, palette: palettes.explosions,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      if(back){d.glow(0,0,55,55,g*.24);for(let i=0;i<8;i++){const b=i*TAU/8,r=q*36;d.cloud(Math.cos(b)*r,Math.sin(b)*r,13,12,0,g*.48,i+t*9)}}else{d.flare(0,0,12+q*8,g*(1-ease((t-.38)/.3)));for(const s of ps.slice(0,38)){const u=ease((t-.2-s.u*.1)/.55),r=(8+u*55)*(.45+s.v*.55),x=Math.cos(s.a)*r,y=Math.sin(s.a)*r;d.gem(x,y,5+s.s*11,2+s.k*2,s.a+t*8,g*(1-u*.55))}d.spray(ps,0,0,(t-.23)/.74,g,71,1,0)}
    },
  },
} satisfies AuthoredEffect
