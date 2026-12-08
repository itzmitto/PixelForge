import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 16657
const ps = particles(seed, 100)
export default {
  id: 'rime-cathedral', name: 'Rime Cathedral', category: 'Ice', tags: ['Impacts'],
  description: 'An asymmetric cathedral of faceted frost crystals grows from the ground and fractures.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 150, poster: 69, loop: false, palette: palettes.ice,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      if(back){d.glow(0,17,57,38,g*.26);d.ring(0,36,18+q*40,.27,t*5,g*.5,3);for(let i=0;i<7;i++)d.cloud((i-3)*14,35,13,6,2,g*.22,i)}else{for(let i=0;i<11;i++){const u=ease((t-i*.023)/.35),x=(i-5)*10,angle=-Math.PI/2+(i-5)*.11,h=(18+37*(1-Math.abs(i-5)/6)+10*Math.sin(i*3)**2)*u;d.gem(x,36-h*.40,h,3+u*5,angle,g*(1-.35*ease((t-.72)/.25)))}d.spray(ps,0,25,(t-.63)/.34,g,61,.65,-17)}
    },
  },
} satisfies AuthoredEffect
