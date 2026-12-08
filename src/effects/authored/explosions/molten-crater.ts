import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 75079
const ps = particles(seed, 100)
export default {
  id: 'molten-crater', name: 'Molten Crater', category: 'Explosions', tags: ['Impacts'],
  description: 'A falling hot mass leaves a fractured glowing crater and billowing smoke.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 180, poster: 99, loop: false, palette: palettes.explosions,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      const u=ease((t-.09)/.34),y=-56+u*85;if(back){d.glow(0,29,53,25,g*u*.31);for(let i=0;i<8;i++)d.cloud(Math.sin(i*3)*25,28-i*6,7+u*9,8+u*8,0,g*u*.36,i+t*7)}else{if(t<.44){d.mass(0,y,10,13,g,t*25);d.stroke(0,y-23,0,y-6,4,2,g*.8)}else{d.mass(0,29,41,12,g,t*15,.6);for(let i=0;i<9;i++){const b=i*TAU/9,r=18+Math.sin(i*3)**2*22;d.stroke(0,29,Math.cos(b)*r,29+Math.sin(b)*r*.3,1,4,g*.84)}d.spray(ps,0,27,(t-.44)/.53,g,61,.64,-21)}}
    },
  },
} satisfies AuthoredEffect
