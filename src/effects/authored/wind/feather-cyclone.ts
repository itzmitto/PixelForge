import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, particles } from '../../elemental-atlas-tools.ts'

const seed = 37522
const ps = particles(seed, 100)
export default {
  id: 'feather-cyclone', name: 'Feather Cyclone', category: 'Wind', tags: ['Character Effects'],
  description: 'Thin wind ribbons lift pale feathers through a hollow twisting funnel.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 150, poster: 54, loop: true, palette: palettes.wind,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      if(back)d.glow(0,0,39,62,.13);for(let i=0;i<5;i++)for(let j=0;j<100;j++){const u=j/99,b=a*2+i*TAU/5+u*16,r=11+u*37;if((Math.sin(b)<0)!==back)continue;const x=Math.cos(b)*r+Math.sin(u*5+a)*8*u,y=58-u*116+Math.sin(b)*r*.14;d.dot(x,y,1+Math.sin(u*Math.PI)*1.3,2,.48*(1-u*.35));if(j%3===0)d.pixel(x,y-1,5,.72)}for(const s of ps){const u=(t*2+s.u)%1,b=s.a+a*2+u*8;if((Math.sin(b)<0)!==back)continue;const x=Math.cos(b)*(14+u*41),y=59-u*119;d.gem(x,y,5+s.s*7,1.5,b,Math.sin(Math.PI*u)*.75)}
    },
  },
} satisfies AuthoredEffect
