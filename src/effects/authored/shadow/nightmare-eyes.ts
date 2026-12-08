import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU } from '../../elemental-atlas-tools.ts'

const seed = 48650

export default {
  id: 'nightmare-eyes', name: 'Nightmare Eyes', category: 'Shadow', tags: ['Character Effects'],
  description: 'Three spectral eyes blink in drifting shadow smoke and cast violet glints.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 144, poster: 48, loop: true, palette: palettes.shadow,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      for(let i=0;i<3;i++){const x=(i-1)*35,y=(i===1?-15:8)+5*Math.sin(a*2+i),blink=.2+.8*(.5+.5*Math.sin(a*3+i*2))**.35;if(back){d.glow(x,y,23,18,.2);for(let j=0;j<4;j++)d.cloud(x+Math.sin(j*2+a)*10,y+Math.cos(j+a)*9,14,10,1,.37,j)}else{d.poly([[x-15,y],[x-8,y-7*blink],[x+5,y-8*blink],[x+15,y],[x+5,y+7*blink],[x-8,y+6*blink]],3,.9);d.dot(x+3*Math.sin(a),y,3*blink,0,1);d.pixel(x+2*Math.sin(a),y-1,5,.9);d.stroke(x-12,y,x-5,y-5*blink,.5,4,.9)}}
    },
  },
} satisfies AuthoredEffect
