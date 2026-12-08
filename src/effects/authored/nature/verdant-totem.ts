import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, particles } from '../../elemental-atlas-tools.ts'

const seed = 69515
const ps = particles(seed, 100)
export default {
  id: 'verdant-totem', name: 'Verdant Totem', category: 'Nature', tags: ['Character Effects'],
  description: 'A living wooden totem grows luminous leaves that sway around a central seed.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 180, poster: 68, loop: true, palette: palettes.nature,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      if(back){d.glow(0,-2,40,58,.21);d.ring(0,42,27,.28,a*2,.48,3)}else{d.poly([[-12,42],[-16,18],[-10,-25],[0,-39],[12,-24],[15,18],[10,42]],1,1);d.stroke(-6,35,-4,-24,1,3,.8);d.gem(0,-17,19,7,-Math.PI/2,.95);for(const side of [-1,1])for(let i=0;i<5;i++){const y=21-i*13,x=side*(18+4*Math.sin(a*2+i)),b=side>0?-.55:-Math.PI+.55;d.stroke(side*8,y,x,y-8,1,2,.9);d.gem(x,y-8,17,4,b,.94)}for(const s of ps){const u=(t+s.u)%1;d.pixel(s.z*(13+u*29),36-u*84,4,Math.sin(Math.PI*u)*.65)}}
    },
  },
} satisfies AuthoredEffect
