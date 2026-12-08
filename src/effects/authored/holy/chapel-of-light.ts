import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, particles } from '../../elemental-atlas-tools.ts'

const seed = 55605
const ps = particles(seed, 100)
export default {
  id: 'chapel-of-light', name: 'Chapel of Light', category: 'Holy', tags: ['Character Effects'],
  description: 'An ornate arch of radiant gold and a suspended star form a protective sanctuary.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 180, poster: 70, loop: true, palette: palettes.holy,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      if(back){d.glow(0,-5,50,62,.24);d.ring(0,44,39,.32,a*2,.55,3)}else{for(const side of [-1,1]){d.stroke(side*35,40,side*35,-15,2,3,.9);for(let j=0;j<50;j++){const u=j/49,b=u*Math.PI/2;d.dot(side*Math.cos(b)*35,-15-Math.sin(b)*35,1.5,4,.8)}for(let i=0;i<4;i++)d.gem(side*35,30-i*15,8,3,-Math.PI/2,.83)}d.flare(0,-27,11,.8+.2*Math.sin(a*2));for(const s of ps){const u=(t*2+s.u)%1,x=s.z*31,y=39-u*86;d.pixel(x,y,s.k>.7?5:3,Math.sin(Math.PI*u)*.8)}}
    },
  },
} satisfies AuthoredEffect
