import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 11093
const ps = particles(seed, 100)
export default {
  id: 'cinder-maelstrom', name: 'Cinder Maelstrom', category: 'Fire', tags: ['Impacts'],
  description: 'A rotating furnace gathers cinders before ejecting a crown of fire.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 126, poster: 43, loop: false, palette: palettes.fire,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      if(back){d.glow(0,12,56,37,g*.26);for(let i=0;i<8;i++){const a=i*TAU/8+t*9;d.cloud(Math.cos(a)*39,Math.sin(a)*19-13,17,12,0,g*.44,i)}}
for(let i=0;i<6;i++)for(let j=0;j<35;j++){const v=j/34,a=i*TAU/6+t*12+v*2.7,r=(8+v*52)*q;const x=Math.cos(a)*r,y=Math.sin(a)*r*.58-12*v;if((Math.sin(a)<0)!==back)continue;d.mass(x,y,5*(1-v)+1.4,3*(1-v)+1,g*(1-v*.7),t*35+i+v*7)}
if(!back){d.mass(0,8,11*q+1,8*q+1,g,t*25);d.spray(ps,0,8,(t-.52)/.45,g,68,.65,-12)}
    },
  },
} satisfies AuthoredEffect
