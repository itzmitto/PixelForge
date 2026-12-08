import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, particles } from '../../elemental-atlas-tools.ts'

const seed = 77861
const ps = particles(seed, 100)
export default {
  id: 'thunder-harp', name: 'Thunder Harp', category: 'Lightning', tags: ['Impacts'],
  description: 'Seven suspended electrical strings discharge in a cascading fan.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 144, poster: 60, loop: false, palette: palettes.lightning,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      if(back){d.glow(0,-3,58,53,g*.23);d.stroke(-50,-37,50,-37,2,2,g*.6)}else{for(let i=0;i<7;i++){const x=(i-3)*15,u=(t-i*.055)/.61;if(u<=0||u>=1)continue;const alpha=Math.sin(Math.PI*u)**.5;let px=x,py=-38;for(let j=1;j<=19;j++){const v=j/19,X=x+Math.sin(j*2.7+i*5+Math.floor(t*45))*5*v,Y=-38+v*77;d.stroke(px,py,X,Y,1.8,2,alpha*.85);d.stroke(px,py,X,Y,.5,5,alpha);if(j%5===0)d.stroke(X,Y,X+Math.sin(j*4)*10,Y+6,.6,3,alpha*.6);px=X;py=Y}d.flare(x,39,5,alpha);d.spray(ps.slice(i*10,i*10+10),x,39,u,alpha,18,.45,-8)}}
    },
  },
} satisfies AuthoredEffect
