import type { AuthoredEffect } from '../../catalog.ts'
import { brush, TAU, ease, smooth, fade, polar, mix } from '../../cosmic-expansion-tools.ts'

const seed = 10555


export default {
  id: 'starfall-rain', name: 'Starfall Rain', category: 'Cosmic', tags: ["Projectiles", "Impacts"],
  description: 'A staggered barrage of descending stars marks the ground and leaves individual glittering craters.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 132, poster: 60, loop: false,
  palette: ["#22213d", "#4c477d", "#797cba", "#b1caff", "#ffe3a2", "#fffff3"],
  program: {
    draw(p, phase, layer, c) {
      const b = brush(p,c)
      if (phase >= 0.975) return
      const t = phase
      for(let i=0;i<7;i++) {
        const x=-60+i*20, y=29+Math.sin(i*2.7)*15, u=(t-.06-i*.065)/.43
        if(u<0 || u>1) continue
        const a=smooth(u/.08)*fade(t,.86)
        if(u<.55) {
          const f=ease(u/.55), hx=x-13*(1-f), hy=mix(-55,y,f)
          if(layer==='back') {
            b.arc(x,y,11,4,0,TAU,2,a*(1-f)*.7)
            b.glow(hx,hy,8,13,3,a*.28)
            for(let k=0;k<16;k++) b.line(hx-k*.55,hy-k*1.25,hx-k*.55,hy-k*1.25-2,2+k%3,a*(1-k/16)*.8,k<7?2:1)
          } else {
            b.poly([[hx,hy-8],[hx+3,hy-2],[hx+7,hy],[hx+2,hy+2],[hx,hy+6],[hx-2,hy+2],[hx-5,hy],[hx-2,hy-2]],4,a)
            b.spark(hx,hy,5,a)
          }
        } else {
          const q=(u-.55)/.45, f=1-q
          if(layer==='back') { b.glow(x,y,19,15,4,a*f*.55); b.arc(x,y,3+q*16,2+q*6,0,TAU,3,a*f*.85,2) }
          else { b.spark(x,y,9*f,a*f); for(let j=0;j<20;j++) {
            const angle=j*2.399+i, r=ease(q)*(4+j%9*1.3)
            const [dx,dy]=polar(angle,r,.7)
            b.dot(x+dx,y+dy-q*(1-q)*12,3+j%3,a*f)
          } }
        }
      }
    },
  },
} satisfies AuthoredEffect
