import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 31958
const ps = particles(seed, 100)
export default {
  id: 'seismic-fault', name: 'Seismic Fault', category: 'Earth', tags: ['Impacts'],
  description: 'A jagged moving fault splits the ground and lifts chunks of stone.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 102, poster: 38, loop: false, palette: palettes.earth,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      const head=-55+q*110; if(back){for(let i=0;i<8;i++){const x=head-i*10;if(x<-70)continue;d.cloud(x,28,12,8,1,g*.42,i+t*9)}d.glow(head,30,24,13,g*.18)}else{for(let j=0;j<72;j++){const u=j/71,x=-59+u*118;if(x>head)continue;const y=28+Math.sin(u*37)*5;d.stroke(x,y,x+2,y+2,2.4,0,g);d.pixel(x,y-2,4,g*.72)}for(let i=0;i<8;i++){const v=(t*2+i/8)%1,x=head-i*10;if(x<-70)continue;d.gem(x,28-Math.sin(v*Math.PI)*22,9+4*Math.sin(i)**2,5,v*3+i,g*Math.sin(Math.PI*v))}d.spray(ps,head,27,(t-.2)/.77,g,17,.6,-18)}
    },
  },
} satisfies AuthoredEffect
