import type { AuthoredEffect } from '../../catalog.ts'
import { brush, TAU, polar, motes } from '../../cosmic-expansion-tools.ts'

const seed = 10692
const stars = motes(seed, 72)

export default {
  id: 'astral-shield', name: 'Astral Shield', category: 'Cosmic', tags: ["Character Effects"],
  description: 'A persistent faceted celestial barrier with rotating segmented plates and orbiting sparks.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 120, poster: 30, loop: true,
  palette: ["#112c3b", "#20536b", "#3296ab", "#6bd6d6", "#b6ffee", "#f8fff8"],
  program: {
    draw(p, phase, layer, c) {
      const b = brush(p,c)
      const t = phase % 1
      const a=t*TAU, breath=1+.035*Math.sin(a*2), r=47*breath
      if(layer==='back') {
        b.glow(0,0,64,64,2,.19)
        b.arc(0,39,40,9,0,TAU,2,.65)
        for(let i=0;i<6;i++) {
          const ang=i*TAU/6+a, [x,y]=polar(ang,r,.93), [nx,ny]=polar(ang+.51,r,.93)
          b.poly([[0,0],[x,y],[nx,ny]],1,.16)
        }
        return
      }
      for(let i=0;i<6;i++) {
        const ang=i*TAU/6+a, [x,y]=polar(ang,r,.93), [nx,ny]=polar(ang+TAU/6,r,.93)
        const [ix,iy]=polar(ang,r-8,.93), [jx,jy]=polar(ang+TAU/6,r-8,.93)
        const pulse=.46+.54*Math.sin(a*2+i)**2
        b.poly([[x,y],[nx,ny],[jx,jy],[ix,iy]],2,pulse*.5)
        b.line(x,y,nx,ny,4,pulse*.85,2); b.line(ix,iy,jx,jy,3,.7)
        b.spark(x,y,3,pulse)
      }
      for(const m of stars) {
        const ang=m.a+a, [x,y]=polar(ang,53+m.r*9,.94)
        b.dot(x,y,m.s>.75?5:3,.25+.65*Math.sin(a*2+m.q*TAU)**2)
      }
    },
  },
} satisfies AuthoredEffect
