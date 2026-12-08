import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, particles } from '../../elemental-atlas-tools.ts'

const seed = 59778
const ps = particles(seed, 100)
export default {
  id: 'corrosive-puddle', name: 'Corrosive Puddle', category: 'Poison', tags: ['Character Effects'],
  description: 'A broad acidic puddle bubbles, spits droplets and emits low corrosive fog.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 150, poster: 48, loop: true, palette: palettes.poison,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      if(back){d.glow(0,25,55,22,.24);for(const s of ps.slice(0,22)){const u=(t*2+s.u)%1;d.cloud(s.z*38,23-u*39,5+u*7,4+u*7,1,Math.sin(Math.PI*u)*.26,s.k*20)}}else{d.mass(0,30,51,13,.83,a*2,.6);for(let i=0;i<13;i++){const u=(t*2+i/13)%1,x=Math.sin(i*3.9)*42,y=28+Math.cos(i*4.6)*7,r=2+u*5;d.ring(x,y,r,.8,a*2,Math.sin(Math.PI*u)*.82,4,.6);if(u>.65)d.dot(x,y-(u-.65)*32,1,5,Math.sin(Math.PI*u))}}
    },
  },
} satisfies AuthoredEffect
