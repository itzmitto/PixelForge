import type { AuthoredEffect } from '../../catalog.ts'
import { brush, TAU, smooth, fade, polar, motes } from '../../cosmic-expansion-tools.ts'

const seed = 10966
const flecks = motes(seed, 90)

export default {
  id: 'pulsar-cross', name: 'Pulsar Cross', category: 'Cosmic', tags: ["Impacts"],
  description: 'A spinning stellar beacon charges and releases four sweeping jets of ionized light.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 120, poster: 50, loop: false,
  palette: ["#162338", "#284772", "#4167ac", "#6aa9ee", "#b8eaff", "#f8ffff"],
  program: {
    draw(p, phase, layer, c) {
      const b = brush(p,c)
      if (phase >= 0.975) return
      const t = phase
      const charge=smooth(t/.24), fire=smooth((t-.23)/.12), a=charge*fade(t,.73), angle=t*TAU*.68
      if(layer==='back') {
        b.glow(0,0,38,38,2,a*.38)
        for(let k=0;k<2;k++) b.arc(0,0,18+k*10,8+k*5,angle+k*2,angle+k*2+TAU*.8,2+k,a*.65,2)
      }
      for(let i=0;i<4;i++) {
        const ang=angle+i*Math.PI/2
        if((Math.sin(ang)>0)!==(layer==='front')) continue
        for(let j=0;j<=65;j++) {
          const u=j/65,r=8+u*fire*67, w=(1-u)*5*fire
          const wobble=Math.sin(u*16-t*44+i)*u*2
          for(let k=-Math.ceil(w);k<=Math.ceil(w);k++) {
            const d=Math.abs(k)/(w+.5)
            if(d>1) continue
            b.dot(Math.cos(ang)*r+Math.cos(ang+Math.PI/2)*(k+wobble),Math.sin(ang)*r+Math.sin(ang+Math.PI/2)*(k+wobble),d<.3?5:d<.6?4:2,a*fire*(1-u*.75))
          }
        }
      }
      if(layer==='front') {
        b.cloud(0,0,9,9,t*22,a,1,5); b.spark(0,0,10,a)
        for(const m of flecks) {
          const r=12+fire*m.r*62, ang=m.a+angle
          const [x,y]=polar(ang,r)
          b.dot(x,y,3+(m.s>.8?1:0),a*fire*m.q)
        }
      }
    },
  },
} satisfies AuthoredEffect
