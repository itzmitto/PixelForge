import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 52823
const ps = particles(seed, 100)
export default {
  id: 'seraphim-descent', name: 'Seraphim Descent', category: 'Holy', tags: ['Impacts'],
  description: 'A golden winged sigil descends and unfolds into cascading light and feathers.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 300, poster: 120, loop: false, palette: palettes.holy,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      const y=-36+q*44;if(back){d.glow(0,y,49,48,g*.33);d.ring(0,37,18+q*31,.31,t*8,g*.6,3)}else{d.gem(0,y,26,6,-Math.PI/2,g);d.ring(0,y-22,19,.35,t*6,g*.95,4);for(const side of [-1,1])for(let i=0;i<8;i++){const u=i/7,x=side*(15+u*34)*q,Y=y-12+u*31;d.gem(x,Y,24-u*8,3.8,side>0?-.75+u*.85:-Math.PI+.75-u*.85,g);d.stroke(0,y+4,x,Y,1,3,g*.48)}for(const s of ps){const u=(t*3+s.u)%1,x=s.z*(13+u*49),Y=y-14+u*51;d.gem(x,Y,4+s.s*7,1.4,s.a+t*7,g*Math.sin(Math.PI*u)*.8)}d.spray(ps,0,29,(t-.62)/.35,g,63,.55,-22)}
    },
  },
} satisfies AuthoredEffect
