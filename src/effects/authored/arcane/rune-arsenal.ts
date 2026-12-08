import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 41695
const ps = particles(seed, 100)
export default {
  id: 'rune-arsenal', name: 'Rune Arsenal', category: 'Arcane', tags: ['Projectiles'],
  description: 'Six summoned rune blades fan outward and launch in a staggered sequence.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 150, poster: 62, loop: false, palette: palettes.arcane,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      if(back){d.glow(0,0,49,49,g*.22);d.ring(0,0,32*q,.9,t*8,g*.55,3)}else{for(let i=0;i<6;i++){const b=i*TAU/6+t*2,launch=ease((t-.42-i*.045)/.28),r=18+q*18+launch*31,alpha=g*(1-launch*.8);const x=Math.cos(b)*r,y=Math.sin(b)*r*.85;d.gem(x,y,24,4,b,alpha);d.stroke(x-Math.cos(b)*15,y-Math.sin(b)*15,x-Math.cos(b)*9,y-Math.sin(b)*9,1,5,alpha)}d.spray(ps,0,0,(t-.52)/.45,g,68,1,0)}
    },
  },
} satisfies AuthoredEffect
