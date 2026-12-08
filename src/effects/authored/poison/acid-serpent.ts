import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 58387
const ps = particles(seed, 100)
export default {
  id: 'acid-serpent', name: 'Acid Serpent', category: 'Poison', tags: ['Projectiles'],
  description: 'A slithering venom projectile with a pointed jaw and dripping acid trail.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 126, poster: 48, loop: false, palette: palettes.poison,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      const x=-37+q*73,y=9*Math.sin(t*8);if(back){d.glow(x-12,y,36,22,g*.23);for(const s of ps.slice(0,24)){const u=(t*2+s.u)%1;d.cloud(x-15-u*32,y+s.z*9+u*11,3+u*5,3+u*4,1,g*Math.sin(Math.PI*u)*.32,s.k*20)}}else{for(let j=0;j<66;j++){const u=j/65,X=x-u*55,Y=y+Math.sin(u*12-t*18)*10*u;d.mass(X,Y,2+6*(1-u),2+5*(1-u),g*(1-u*.7),t*20+u*14,.6)}d.poly([[x-5,y-7],[x+14,y-4],[x+19,y],[x+5,y+2],[x+16,y+7],[x-7,y+6]],3,g);d.pixel(x+4,y-4,5,g);d.spray(ps,x,y,(t-.64)/.33,g,35,.7,16)}
    },
  },
} satisfies AuthoredEffect
