import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, particles } from '../../elemental-atlas-tools.ts'

const seed = 19439
const ps = particles(seed, 100)
export default {
  id: 'snowflake-ward', name: 'Snowflake Ward', category: 'Ice', tags: ['Character Effects'],
  description: 'A rotating six-point frost sigil suspends tiny crystals around a protected center.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 150, poster: 41, loop: true, palette: palettes.ice,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      if(back){d.glow(0,0,48,48,.22);d.ring(0,0,54,.96,a*3,.2,2)}else{for(let i=0;i<6;i++){const b=i*TAU/6+a;const x=Math.cos(b),y=Math.sin(b);d.stroke(x*9,y*9,x*41,y*41,2,2,.8);d.stroke(x*9,y*9,x*41,y*41,.5,5,.9);for(const r of [22,33])for(const side of [-1,1]){const k=b+side*.65;d.stroke(x*r,y*r,x*r+Math.cos(k)*11,y*r+Math.sin(k)*11,1,4,.9)}d.gem(x*47,y*47,13,4,b,.94)}for(const s of ps){const u=(t+s.u)%1,b=s.a+a*2;d.pixel(Math.cos(b)*(30+u*31),Math.sin(b)*(30+u*31),4,Math.sin(Math.PI*u)*.8)}}
    },
  },
} satisfies AuthoredEffect
