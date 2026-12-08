import type { AuthoredEffect } from '../../catalog.ts'
import { brush, TAU, motes } from '../../cosmic-expansion-tools.ts'

const seed = 10418
const stars = motes(seed, 140)

export default {
  id: 'nebula-storm', name: 'Nebula Storm', category: 'Cosmic', tags: ["Character Effects"],
  description: 'A seamless moving nebula with rolling gas clouds, stellar sparks and branching electric veins.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 144, poster: 45, loop: true,
  palette: ["#141d38", "#3a285c", "#734f91", "#b77bb8", "#8ee8ee", "#f1fff5"],
  program: {
    draw(p, phase, layer, c) {
      const b = brush(p,c)
      const t = phase % 1
      const angle=t*TAU
      if(layer==='back') {
        b.glow(-15,0,62,39,2,.22); b.glow(28,-8,44,38,3,.18)
        for(let i=0;i<18;i++) {
          const u=i/17, x=-58+116*u, y=Math.sin(u*8+angle)*12+Math.sin(u*17-angle)*4
          b.cloud(x,y,12+Math.sin(u*Math.PI)*13,10+Math.sin(u*Math.PI)*10,angle+i*.7,.5,0,3)
        }
        return
      }
      for(let i=0;i<10;i++) {
        const u=i/9,x=-48+u*96,y=Math.sin(u*8+angle)*12
        b.cloud(x,y,10,7,angle+i,.25,1,4)
      }
      for(const m of stars) {
        const a=m.a+angle, x=Math.cos(a)*m.r*72, y=Math.sin(a)*m.r*32
        const pulse=.25+.75*Math.sin(angle*2+m.q*TAU)**2
        if(m.s>.91) b.spark(x,y,2+m.v*2,pulse*.8)
        else b.dot(x,y,m.s>.5?4:3,pulse*.7)
      }
      for(let i=0;i<5;i++) {
        const pulse=Math.max(0,Math.sin(angle*3+i*2.4))**7
        const x=-48+i*23, y=Math.sin((i/4)*8+angle)*12
        let px=x, py=y
        for(let j=1;j<=9;j++) {
          const nx=x+j*2, ny=y+Math.sin(j*2.7+i)*4+Math.sin(angle+j)*2
          b.line(px,py,nx,ny,4,pulse*.9); px=nx; py=ny
        }
        b.glow(x,y,10,9,4,pulse*.23)
      }
    },
  },
} satisfies AuthoredEffect
