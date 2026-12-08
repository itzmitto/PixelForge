import type { AuthoredEffect } from '../../catalog.ts'
import { brush, TAU, clamp, ease, smooth, fade, polar, motes } from '../../cosmic-expansion-tools.ts'

const seed = 10007
const debris = motes(seed, 100)

export default {
  id: 'planetary-destruction', name: 'Planetary Destruction', category: 'Cosmic', tags: ["Impacts"],
  description: 'A fractured miniature planet sheds continents, molten fissures and tumbling rocky debris.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 150, poster: 64, loop: false,
  palette: ["#172033", "#365675", "#8294a8", "#e9714d", "#ffc66c", "#fff4cf"],
  program: {
    draw(p, phase, layer, c) {
      const b = brush(p,c)
      if (phase >= 0.975) return
      const t = phase
      const charge=smooth(t/.25), rupture=ease((t-.30)/.44), a=fade(t,.76)*smooth(t/.08)
      if(layer==='back') {
        b.glow(0,0,55+rupture*18,55+rupture*18,3,a*.28)
        for(const m of debris) {
          const r=28+rupture*(15+m.r*43), angle=m.a+rupture*(m.q-.5)*.8
          const [x,y]=polar(angle,r,.83)
          if(m.s<.6) b.line(x,y,x-5*Math.cos(angle),y-5*Math.sin(angle),m.v>.5?4:2,a*rupture*(.3+m.s*.6))
        }
        if(t>.3) b.arc(0,0,30+rupture*48,20+rupture*27,0,TAU,3,a*(1-rupture)*.65)
        return
      }
      // Seven independently separating chunks of the planetary crust.
      for(let y=-29;y<=29;y++) for(let x=-29;x<=29;x++) {
        const d=Math.hypot(x,y)/29
        if(d>1) continue
        const angle=Math.atan2(y,x)+Math.PI
        const sector=Math.floor((angle+.15*Math.sin(x*.31+y*.15))/TAU*7)
        const local=(angle/TAU*7)%1
        const crack=charge>.25 && (Math.abs(local-.5)<.018+charge*.038 || (charge>.68 && Math.abs(Math.sin(x*.19+y*.27))<.065))
        const move=rupture*(14+(sector%3)*7)
        const sx=x+Math.cos(sector*TAU/7)*move, sy=y+Math.sin(sector*TAU/7)*move
        if(crack && rupture>.38) continue
        const terrain=Math.sin(x*.23+y*.16)+Math.cos(y*.28-x*.13)+Math.sin((x+y)*.7)*.23
        const lit=clamp(1-d*.48-(x+y)*.011)
        const shade=crack?(charge>.55?4:3):terrain>.3?(lit>.45?2:1):(lit>.7?1:0)
        b.dot(sx,sy,shade,a*(1-rupture*.4))
      }
      for(const m of debris) {
        if(m.s<.6) continue
        const angle=m.a+rupture*(m.q-.5)*1.3, r=28+rupture*(20+m.r*43)
        const [x,y]=polar(angle,r,.87)
        const z=1+m.s*3, op=a*rupture
        b.poly([[x-z,y],[x,y-z],[x+z,y+1],[x+1,y+z]],2,op)
        b.line(x-z,y,x,y-z,4,op*.8)
      }
      b.glow(0,0,12+rupture*13,12+rupture*13,4,a*charge*(1-rupture)*.55)
    },
  },
} satisfies AuthoredEffect
