import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, particles } from '../../elemental-atlas-tools.ts'

const seed = 51432
const ps = particles(seed, 100)
export default {
  id: 'ebon-gate', name: 'Ebon Gate', category: 'Shadow', tags: ['Portals'],
  description: 'An upright dark portal framed by two spiraling smoky ribbons.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 180, poster: 70, loop: true, palette: palettes.shadow,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      if(back){d.glow(0,0,44,64,.25);d.cloud(0,0,28,49,0,.92,6)}else{for(let i=0;i<2;i++)for(let j=0;j<155;j++){const u=j/155*TAU,b=u+a*(i?2:-2),r=1+Math.sin(b*5+a*3)*.10,x=Math.cos(u)*32*r,y=Math.sin(u)*51*r;d.mass(x,y,3+2*Math.sin(b*4)**2,3+3*Math.sin(b*3)**2,.66+.3*Math.sin(b)**2,b*5,.7);if(j%4===0)d.pixel(x,y,4,.65)}for(const s of ps){const u=(t*2+s.u)%1,b=s.a+a*2;d.pixel(Math.cos(b)*(30+u*24),Math.sin(b)*(49+u*22),s.k>.8?4:2,Math.sin(Math.PI*u)*.8)}}
    },
  },
} satisfies AuthoredEffect
