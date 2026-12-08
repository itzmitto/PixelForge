import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 68124
const ps = particles(seed, 100)
export default {
  id: 'briar-lash', name: 'Briar Lash', category: 'Nature', tags: ['Melee'],
  description: 'A living thorn whip unfurls with leaves and sharp hooked spines.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 108, poster: 43, loop: false, palette: palettes.nature,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      const reach=ease(t/.39);if(back){d.glow(0,0,52,36,g*.13)}else{let prevX=-45,prevY=24;for(let j=1;j<=65;j++){const u=j/65;if(u>reach)break;const x=-45+u*108,y=24-Math.sin(u*Math.PI)*51+Math.sin(u*13-t*13)*u*9;d.stroke(prevX,prevY,x,y,2.4*(1-u)+.7,1,g);d.stroke(prevX,prevY-1,x,y-1,.8,3,g);if(j%7===0){const side=j%2?1:-1;d.gem(x,y,12,2.8,-Math.PI/2+side*.55,g);d.stroke(x,y,x-5,y+side*7,.7,4,g)}prevX=x;prevY=y}d.spray(ps,45,5,(t-.56)/.41,g,40,.8,8)}
    },
  },
} satisfies AuthoredEffect
