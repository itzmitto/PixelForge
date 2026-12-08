import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 50041
const ps = particles(seed, 100)
export default {
  id: 'grasp-of-dusk', name: 'Grasp of Dusk', category: 'Shadow', tags: ['Impacts'],
  description: 'A dark hand rises with five curling spectral fingers before collapsing into smoke.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 144, poster: 57, loop: false, palette: palettes.shadow,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      const lift=ease(t/.32),y=44-lift*42;if(back){d.glow(0,y,44,43,g*.23);for(let i=0;i<10;i++)d.cloud(Math.sin(i*3)*34,36-i*4,12,9,0,g*.45,i+t*6)}else{d.poly([[-18,40],[-19,y+8],[-14,y-10],[14,y-12],[23,y+4],[18,40]],1,g);for(let i=0;i<5;i++){const x=(i-2)*10,h=(23+15*Math.sin(i/4*Math.PI))*lift;const tipX=x+(i-2)*4+Math.sin(t*7+i)*4;d.stroke(x,y-5,x,y-h*.6,4,2,g);d.stroke(x,y-h*.6,tipX,y-h,3,2,g);d.stroke(x-1,y-h*.6,tipX,y-h,1,4,g*.8)}d.spray(ps,0,y,(t-.64)/.33,g,49,1,10)}
    },
  },
} satisfies AuthoredEffect
