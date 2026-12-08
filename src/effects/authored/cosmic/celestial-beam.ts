import type { AuthoredEffect } from '../../catalog.ts'
import { brush, TAU, smooth, fade, polar, motes } from '../../cosmic-expansion-tools.ts'

const seed = 10281
const motesBeam = motes(seed, 86)

export default {
  id: 'celestial-beam', name: 'Celestial Beam', category: 'Cosmic', tags: ["Impacts"],
  description: 'A descending column of starlight drills into a luminous ground seal and sheds upward streaks.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 108, poster: 47, loop: false,
  palette: ["#15283d", "#2b5485", "#5598d0", "#92daed", "#e0f9ff", "#fffef2"],
  program: {
    draw(p, phase, layer, c) {
      const b = brush(p,c)
      if (phase >= 0.975) return
      const t = phase
      const charge=smooth(t/.20), blast=smooth((t-.22)/.10), a=fade(t,.68), width=(4+blast*19)*a
      if(layer==='back') {
        b.glow(0,-12,32,63,2,blast*a*.30)
        b.glow(0,46,54,24,3,charge*a*.35)
        for(let i=0;i<3;i++) {
          const r=12+i*13+blast*7
          b.arc(0,46,r,r*.25,t*3+i,t*3+i+TAU*.76,2+i%2,charge*a*.7,1)
        }
        for(const m of motesBeam) {
          const u=(t*2+m.r)%1, x=Math.sin(m.a)*(18+u*32), y=46-u*103
          b.line(x,y,x,y+3+m.s*8,3,a*blast*Math.sin(u*Math.PI)*.55)
        }
        return
      }
      if(blast>0) for(let y=-72;y<=46;y++) {
        const taper=smooth((y+73)/12), wobble=Math.sin(y*.19-t*43)*2.1
        const r=width*taper*(.78+.22*Math.sin(y*.37+t*32)**2)
        for(let x=-Math.ceil(r);x<=Math.ceil(r);x++) {
          const d=Math.abs(x-wobble)/(r+.1)
          if(d>1) continue
          const shade=d<.22?5:d<.47?4:d<.75?3:2
          b.dot(x,y,shade,a*blast*taper*(1-d*.4))
        }
      }
      b.spark(0,46,5+blast*13,charge*a)
      for(let i=0;i<8;i++) {
        const angle=i*TAU/8+t*4, [x,y]=polar(angle,25+blast*17,.24)
        b.poly([[x,y+46-3],[x+3,y+46],[x,y+46+3],[x-3,y+46]],4,charge*a*.85)
      }
    },
  },
} satisfies AuthoredEffect
