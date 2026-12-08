import type { AuthoredEffect } from '../../catalog.ts'
import { brush, TAU, clamp, smooth, fade, polar, mix, motes } from '../../cosmic-expansion-tools.ts'

const seed = 10144
const dust = motes(seed, 86)

export default {
  id: 'cosmic-dragon', name: 'Cosmic Dragon', category: 'Cosmic', tags: ["Projectiles", "Impacts"],
  description: 'A luminous serpentine constellation dives across the battlefield with a horned head, wings and a trailing stellar mane.',
  size: [256, 128], origin: [128, 64], seed, span: 2,
  frames: 132, poster: 61, loop: false,
  palette: ["#10152f", "#284678", "#3b84b1", "#80b8e4", "#a7fff1", "#fffdf0"],
  program: {
    draw(p, phase, layer, c) {
      const b = brush(p,c)
      if (phase >= 0.975) return
      const t = phase
      const travel=smooth((t-.12)/.60), impact=smooth((t-.72)/.25), a=smooth(t/.10)*fade(t,.78)*(1-impact), headX=mix(-64,67,travel), headY=-4+Math.sin(travel*TAU)*14
      const body=(u:number): readonly [number,number] => [headX-u*76,headY+Math.sin(u*7-t*9)*17*u+u*5]
      // Shorten the tail on entry rather than clip the raster.
      const length=clamp((headX+113)/76)
      const burst= Math.sin(Math.PI*impact)*fade(t,.88)
      if(t>.72) {
        if(layer==='back') { b.glow(67,-4,34,32,3,burst*.45); b.arc(67,-4,6+impact*32,5+impact*23,0,TAU,4,burst*.8,2) }
        else for(const m of dust) { const r=impact*(10+m.r*34); const [x,y]=polar(m.a,r,.75); b.line(67+x,-4+y,67+x-3*Math.cos(m.a),-4+y-3*Math.sin(m.a),m.s>.7?5:3,burst*m.q) }
      }
      if(layer==='back') {
        for(let i=0;i<38;i++) {
          const u=i/38*length, [x,y]=body(u)
          b.glow(x,y,7,7,2,a*(1-u)*.13)
        }
        for(const m of dust) {
          const u=m.r*length, [x,y]=body(u)
          b.dot(x+(m.q-.5)*8,y+Math.sin(m.a+t*7)*12*m.s,3,a*Math.sin(u*Math.PI)*.65)
        }
        return
      }
      // Tapered vertebrae with a continuous overlapping belly.
      for(let i=54;i>=0;i--) {
        const u=i/54*length, [x,y]=body(u), r=1+9*(1-u)**.75
        b.cloud(x,y,r,r*.75,t*13+u*4,a,1,4)
        b.dot(x,y+r*.48,4,a*.85)
      }
      const x=headX,y=headY
      // Distinct head silhouette: jaw, snout, horns and mane.
      b.poly([[x-12,y-5],[x-8,y-10],[x+1,y-9],[x+7,y-4],[x+17,y-2],[x+15,y+4],[x+4,y+6],[x-5,y+4]],2,a)
      b.poly([[x-7,y-7],[x+1,y-7],[x+8,y-2],[x+15,y-1],[x+7,y+1],[x-5,y]],3,a)
      b.poly([[x-8,y-7],[x-15,y-20],[x-3,y-11],[x-1,y-6]],4,a)
      b.poly([[x-2,y-8],[x+2,y-17],[x+5,y-7]],3,a)
      b.line(x+3,y+3,x+14,y+3,0,a)
      b.spark(x+4,y-4,2,a,4)
      for(let i=0;i<3;i++) {
        const [wx,wy]=body(.12+i*.09)
        const flap=13+Math.sin(t*23+i*.4)*5
        b.poly([[wx,wy],[wx-17,wy-flap-12],[wx-8,wy-6],[wx-23,wy-4]],2,a*.8)
        b.line(wx,wy,wx-17,wy-flap-12,4,a*.75)
      }
    },
  },
} satisfies AuthoredEffect
