import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 40304
const ps = particles(seed, 100)
export default {
  id: 'tempest-wings', name: 'Tempest Wings', category: 'Wind', tags: ['Character Effects'],
  description: 'Two broad air currents unfold like wings and shear into gust trails.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 132, poster: 45, loop: false, palette: palettes.wind,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      if(back)d.glow(0,0,52,42,g*.18);else{for(const side of [-1,1])for(let i=0;i<9;i++){const v=i/8;for(let j=0;j<45;j++){const u=j/44,x=side*(4+u*(62-v*25)*q),y=-u*(36-v*60)-Math.sin(u*Math.PI)*11+Math.sin(t*15+i)*u*3;d.stroke(x,y,x+side*2,y,1+2*Math.sin(u*Math.PI),2,g*(1-u*.5));d.pixel(x,y-1,5,g*(1-u*.7));if(j%5===0)d.pixel(x+side*2,y+2,4,g*(1-u*.5))}}d.spray(ps,0,3,(t-.53)/.44,g,66,.65,0)}
    },
  },
} satisfies AuthoredEffect
