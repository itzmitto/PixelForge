import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, particles } from '../../elemental-atlas-tools.ts'

const seed = 36131
const ps = particles(seed, 100)
export default {
  id: 'gale-cutter', name: 'Gale Cutter', category: 'Wind', tags: ['Melee'],
  description: 'A long curved wind blade compresses the air into a sharp white edge.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 78, poster: 29, loop: false, palette: palettes.wind,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      const b=-2.2+t*5.1;if(back)d.glow(0,0,58,43,g*.13);else{for(let j=0;j<110;j++){const u=j/109,a=b-u*2.8,r=38+17*Math.sin(u*Math.PI);const x=Math.cos(a)*r,y=Math.sin(a)*r*.72,w=1+Math.sin(Math.PI*u)*6;d.stroke(x,y,x+1,y,w,2,g*(1-u)*.55);d.stroke(x,y-2,x+1,y-2,.6,5,g*(1-u))}for(const s of ps){const u=(t*2+s.u)%1,ang=b-u*2.5;d.stroke(Math.cos(ang)*(34+s.v*26),Math.sin(ang)*38,Math.cos(ang-.12)*(34+s.v*26),Math.sin(ang-.12)*38,.5,4,g*Math.sin(Math.PI*u)*.6)}}
    },
  },
} satisfies AuthoredEffect
