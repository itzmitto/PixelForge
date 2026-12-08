import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, particles } from '../../elemental-atlas-tools.ts'

const seed = 27785
const ps = particles(seed, 100)
export default {
  id: 'rain-sanctuary', name: 'Rain Sanctuary', category: 'Water', tags: ['Character Effects'],
  description: 'Layered rain curtains feed rippling pools in a shimmering sanctuary.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 180, poster: 66, loop: true, palette: palettes.water,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      if(back){d.glow(0,8,51,58,.15);for(let i=0;i<6;i++){const u=(t*2+i/6)%1;d.ring(0,44,7+u*49,.28,a*2,Math.sin(Math.PI*u)*.57,3)}}for(const s of ps){const u=(t*3+s.u)%1,x=s.z*49,y=-59+u*106,front=s.k>.5;if(front===back)continue;const alpha=Math.sin(Math.PI*u)*.8;d.stroke(x-2,y-7,x,y,.55,s.s>.7?5:3,alpha);if(u>.86)d.ring(x,44,2+(u-.86)*32,.37,a,Math.sin((u-.86)/.14*Math.PI)*.65,4)}
    },
  },
} satisfies AuthoredEffect
