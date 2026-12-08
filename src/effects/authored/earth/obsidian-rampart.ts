import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 30567
const ps = particles(seed, 100)
export default {
  id: 'obsidian-rampart', name: 'Obsidian Rampart', category: 'Earth', tags: ['Impacts'],
  description: 'Jagged dark stone slabs rise into a defensive rampart and crumble.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 126, poster: 52, loop: false, palette: palettes.earth,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      if(back){d.glow(0,34,59,15,g*.13);for(let i=0;i<9;i++)d.cloud((i-4)*12,35,14,9,1,g*.43,i+t*6)}else{for(let i=0;i<7;i++){const x=(i-3)*17,h=(28+Math.sin(i*2)**2*30)*ease((t-i*.028)/.35),y=37;d.poly([[x-8,y],[x-11,y-h*.63],[x-4,y-h],[x+5,y-h*.83],[x+9,y-h*.31],[x+7,y]],1,g);d.poly([[x-4,y-h],[x+5,y-h*.83],[x+2,y-5],[x-5,y-11]],3,g);d.stroke(x-4,y-h,x+2,y-5,.6,4,g*.6)}d.spray(ps,0,31,(t-.61)/.36,g,68,.4,-20)}
    },
  },
} satisfies AuthoredEffect
