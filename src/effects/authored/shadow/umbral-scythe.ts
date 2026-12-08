import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, particles } from '../../elemental-atlas-tools.ts'

const seed = 47259
const ps = particles(seed, 100)
export default {
  id: 'umbral-scythe', name: 'Umbral Scythe', category: 'Shadow', tags: ['Melee'],
  description: 'A shadow scythe carves an asymmetric crescent with a long ragged afterimage.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 102, poster: 39, loop: false, palette: palettes.shadow,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      const b=-2.3+t*4.8;if(back){d.glow(0,0,61,49,g*.2);for(let i=0;i<7;i++)d.cloud(-30+i*10,8,14,12,0,g*.36,i+t*9)}else{for(let i=0;i<112;i++){const u=i/111,a=b-u*2.7,r=51+12*Math.sin(Math.PI*u);const x=Math.cos(a)*r,y=Math.sin(a)*r*.82,w=1+Math.sin(Math.PI*u)**.7*9;d.dot(x,y,w,0,g*.95);d.dot(x,y,w*.55,2,g*.9);d.dot(x+Math.cos(a)*w*.72,y+Math.sin(a)*w*.72,1.2,3,g*(1-u*.6));d.pixel(x+Math.cos(a)*w*.9,y+Math.sin(a)*w*.9,5,g*(1-u*.7));if(i%5===0)d.dot(x+Math.cos(a)*(w+3),y+Math.sin(a)*(w+3),.8,4,g*(1-u))}d.spray(ps,38,7,(t-.5)/.47,g,43,.9,5)}
    },
  },
} satisfies AuthoredEffect
