import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 18048
const ps = particles(seed, 100)
export default {
  id: 'avalanche-spear', name: 'Avalanche Spear', category: 'Ice', tags: ['Projectiles'],
  description: 'A broad crystalline spear punches through a curtain of snow.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 96, poster: 39, loop: false, palette: palettes.ice,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      const x=-48+q*98,y=3*Math.sin(t*7);if(back){d.glow(x-10,y,28,18,g*.24);for(const s of ps){const u=(t*2+s.u)%1;d.cloud(x-u*28,y+s.z*(3+u*9),2+u*4,2+u*3,2,g*Math.sin(Math.PI*u)*.19,s.k*15)}}else{d.gem(x,y,39,10,.04,g);for(let i=0;i<3;i++)d.gem(x-16-i*9,y+(i-1)*9,16,3,(i-1)*.34,g*.8);d.spray(ps,50,0,(t-.65)/.32,g,32,.8,7)}
    },
  },
} satisfies AuthoredEffect
