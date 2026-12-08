import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, smooth, particles } from '../../elemental-atlas-tools.ts'

const seed = 20830
const ps = particles(seed, 100)
export default {
  id: 'frostbite-claws', name: 'Frostbite Claws', category: 'Ice', tags: ['Melee'],
  description: 'Three diagonal crystalline claw marks carve through the air.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 84, poster: 34, loop: false, palette: palettes.ice,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      if(back){d.glow(0,0,50,40,g*.23)}else{for(let j=0;j<3;j++){const v=smooth((t-j*.055)/.37),o=(j-1)*16;for(let i=0;i<52;i++){const u=i/51;if(u>v)continue;const x=-48+u*91,y=34-u*68+o+Math.sin(u*Math.PI)*9;const w=Math.sin(u*Math.PI)*6;d.stroke(x,y,x+2,y-2,w+.4,2,g*.5);d.stroke(x,y,x+2,y-2,w*.43+.4,4,g);if(i%7===0)d.gem(x-4,y+3,8,2,-.8,g*.7)}}d.spray(ps,18,-6,(t-.42)/.55,g,52,.85,5)}
    },
  },
} satisfies AuthoredEffect
