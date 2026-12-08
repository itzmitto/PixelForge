import type { AuthoredEffect } from '../../catalog.ts'
import { brush, ease, smooth, fade, polar, motes } from '../../cosmic-expansion-tools.ts'

const seed = 11240
const chips = motes(seed, 75)

export default {
  id: 'lunar-crescent', name: 'Lunar Crescent', category: 'Cosmic', tags: ["Melee"],
  description: 'A curved silver-blue blade sweeps across the field and peels into falling lunar splinters.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 90, poster: 35, loop: false,
  palette: ["#142337", "#345371", "#6a9dc1", "#a8cfeb", "#e3f2ff", "#ffffff"],
  program: {
    draw(p, phase, layer, c) {
      const b = brush(p,c)
      if (phase >= 0.975) return
      const t = phase
      const slash=ease((t-.12)/.35), a=smooth(t/.09)*fade(t,.60), rotation=-1.05+slash*1.85
      const cx=-19+slash*27, cy=2
      if(layer==='back') {
        b.glow(cx,cy,57,51,2,a*.23)
        for(let trail=0;trail<3;trail++) {
          const angle=rotation-trail*.19
          b.arc(cx-trail*4,cy,42-trail*3,36-trail*2,angle-1.25,angle+1.25,2,a*(.35-trail*.085),2)
        }
        return
      }
      for(let i=0;i<=98;i++) {
        const u=i/98, angle=rotation+(u-.5)*2.65, radius=48, width=13*Math.sin(u*Math.PI)**.8*slash
        for(let k=0;k<=Math.ceil(width);k++) {
          const f=k/(width+.1), r=radius-k
          const x=cx+Math.cos(angle)*r,y=cy+Math.sin(angle)*r*.86
          const shade=f<.15?5:f<.36?4:f<.72?3:2
          b.dot(x,y,shade,a*slash*(1-f*.45))
        }
      }
      for(const m of chips) {
        const q=smooth((t-.32)/.5), angle=rotation+(m.r-.5)*2.5
        const [x,y]=polar(angle,48+q*(7+m.s*15),.86)
        b.line(cx+x,cy+y,cx+x-2,cy+y+3*m.q,3+(m.v>.7?1:0),a*q*m.s)
      }
    },
  },
} satisfies AuthoredEffect
