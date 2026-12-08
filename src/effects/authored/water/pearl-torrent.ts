import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, ease, particles } from '../../elemental-atlas-tools.ts'

const seed = 23612
const ps = particles(seed, 100)
export default {
  id: 'pearl-torrent', name: 'Pearl Torrent', category: 'Water', tags: ['Projectiles'],
  description: 'A turbulent horizontal water jet carries foamy pearls and bursts at the far end.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 105, poster: 42, loop: false, palette: palettes.water,
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const q = ease(t/.46)
      const d = canvas(p, c)
      const reach=115*q; if(back){d.glow(-45+reach*.5,0,48,17,g*.19);for(let i=0;i<6;i++)d.cloud(-43+i*16,9,13,7,2,g*.22,i+t*10)}else{for(let i=0;i<85;i++){const u=i/84;if(u*115>reach)continue;const x=-57+u*115,y=Math.sin(u*17-t*27)*5,w=3+5*Math.sin(Math.PI*u);d.mass(x,y,w*1.6,w,g*(.6+.4*Math.sin(u*25-t*25)**2),t*30+u*18,.6);if(i%9===0)d.dot(x,y-3,2,5,g*.8)}d.spray(ps,57,0,(t-.55)/.42,g,29,1,16)}
    },
  },
} satisfies AuthoredEffect
