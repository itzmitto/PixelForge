import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 34740
const ps = particles(seed, 100)
export default {
  id: 'dust-colossus', name: 'Dust Colossus', category: 'Earth', tags: ['Impacts'],
  description: 'A towering dust plume briefly takes the shape of a stone fist.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 144, poster: 63, loop: false, palette: palettes.earth,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      if(back){d.glow(0,24,45,28,g*.12);for(let i=0;i<14;i++){const u=(t+i/14)%1;d.cloud(Math.sin(i*5)*u*44,42-u*76,10+u*14,9+u*9,1,g*Math.sin(Math.PI*u)*.44,i)}}else{const y=35-q*65;d.poly([[-19,38],[-24,y+17],[-31,y+4],[-28,y-13],[-12,y-19],[5,y-20],[22,y-15],[28,y+4],[18,y+20],[15,38]],1,g);for(let i=0;i<4;i++){const x=-22+i*13;d.poly([[x-5,y-13],[x+4,y-18],[x+9,y-7],[x+6,y+9],[x-4,y+7]],3,g);d.stroke(x-3,y-12,x+3,y-15,1,4,g*.8)}for(let i=0;i<18;i++){const X=Math.sin(i*8)*14,Y=y+7+i%5*5;d.stroke(X,Y,X+Math.cos(i*3)*6,Y+4,.5,i%3===0?4:0,g*.7)}d.spray(ps,0,y,(t-.55)/.42,g,51,1,30)}
    },
  },
} satisfies AuthoredEffect
