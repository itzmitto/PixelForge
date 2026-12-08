import type { AuthoredEffect } from '../../catalog.ts'
import { brush, TAU, ease, smooth, fade, polar, motes } from '../../cosmic-expansion-tools.ts'

const seed = 10829
const fragments = motes(seed, 90)

export default {
  id: 'gravity-chains', name: 'Gravity Chains', category: 'Cosmic', tags: ["Impacts"],
  description: 'Spectral chains lash out from a dense gravity anchor, bind it and snap into floating links.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 126, poster: 61, loop: false,
  palette: ["#211629", "#50315b", "#96518f", "#d18aca", "#b3dcff", "#fff5ff"],
  program: {
    draw(p, phase, layer, c) {
      const b = brush(p,c)
      if (phase >= 0.975) return
      const t = phase
      const extend=ease(t/.36), release=smooth((t-.65)/.30), a=smooth(t/.12)*fade(t,.70)
      if(layer==='back') {
        b.glow(0,0,35,35,2,a*.34)
        b.cloud(0,0,19,19,t*8,a*.8,0,3)
      }
      for(let arm=0;arm<4;arm++) {
        const angle=arm*TAU/4+Math.PI/4+t*.6
        for(let j=0;j<9;j++) {
          const u=j/8, r=10+u*extend*62+release*u*6
          const ang=angle+Math.sin(u*4-t*5)*.16+release*u*.22
          if((Math.sin(ang)>0)!==(layer==='front')) continue
          const [x,y]=polar(ang,r)
          const turn=ang+Math.PI/2+(j%2)*.7, l=3.9,w=1.8
          const pt=(s:number,v:number): readonly [number,number]=>[x+Math.cos(turn)*s-Math.sin(turn)*v,y+Math.sin(turn)*s+Math.cos(turn)*v]
          const corners=[pt(-l,-w),pt(l,-w),pt(l,w),pt(-l,w)]
          for(let k=0;k<4;k++) {
            const p0=corners[k],p1=corners[(k+1)%4]
            b.line(p0[0],p0[1],p1[0],p1[1],k===0?4:2,a*(1-release*u*.5),2)
          }
          b.dot(x,y,5,a*.65)
        }
      }
      if(layer==='front') {
        b.arc(0,0,14,14,t*5,t*5+TAU*.8,3,a,2)
        b.spark(0,0,6,a)
        for(const m of fragments) {
          const [x,y]=polar(m.a,14+release*(18+m.r*48))
          b.dot(x,y,4,a*release*m.s)
        }
      }
    },
  },
} satisfies AuthoredEffect
