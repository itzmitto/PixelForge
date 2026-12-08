import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, particles } from '../../elemental-atlas-tools.ts'

const seed = 12484
const ps = particles(seed, 100)
export default {
  id: 'scorching-fang', name: 'Scorching Fang', category: 'Fire', tags: ['Melee'],
  description: 'A serrated crescent of flame sweeps across a target and leaves cooling embers.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 78, poster: 30, loop: false, palette: palettes.fire,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      const a=-2.6+t*5.2; if(back){d.glow(8,0,63,54,g*.23);for(let i=0;i<6;i++)d.cloud(-24+i*10,8+i*2,11,8,0,g*.18,i)}else{for(let j=0;j<92;j++){const u=j/91,b=a-u*2.3,r=48+9*Math.sin(u*Math.PI);const x=Math.cos(b)*r,y=Math.sin(b)*r*.78;d.mass(x,y,2+9*Math.sin(Math.PI*u),1+5*Math.sin(Math.PI*u),g*(1-u*.78),t*30+u*12)}d.spray(ps,40,4,(t-.48)/.49,g,35,.8,8)}
    },
  },
} satisfies AuthoredEffect
