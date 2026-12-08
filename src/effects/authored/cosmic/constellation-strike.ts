import type { AuthoredEffect } from '../../catalog.ts'
import { brush, smooth, fade, mix, motes } from '../../cosmic-expansion-tools.ts'

const seed = 11103
const sparks = motes(seed, 58)

export default {
  id: 'constellation-strike', name: 'Constellation Strike', category: 'Cosmic', tags: ["Projectiles", "Impacts"],
  description: 'Seven stars assemble into a celestial bow, connect into a sigil and fire a bright arrow through its center.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 126, poster: 62, loop: false,
  palette: ["#282139", "#514369", "#8d80be", "#b1a7ef", "#ffe9b0", "#fffaf0"],
  program: {
    draw(p, phase, layer, c) {
      const b = brush(p,c)
      if (phase >= 0.975) return
      const t = phase
      const a=smooth(t/.09)*fade(t,.78), build=smooth(t/.37), fire=smooth((t-.50)/.25)
      const points: readonly (readonly [number,number])[]=[[-45,-47],[-23,-33],[-15,-12],[-15,12],[-23,33],[-45,47],[-58,0]]
      const pos=(i:number): readonly [number,number]=>{const [x,y]=points[i]; return [x*build+(1-build)*(-37),y*build]}
      if(layer==='back') {
        b.glow(-35,0,39,60,2,a*.18)
        for(let i=0;i<5;i++) {
          const [x,y]=pos(i),[nx,ny]=pos(i+1)
          b.line(x,y,nx,ny,2,a*build,3)
        }
        const [x,y]=pos(0),[nx,ny]=pos(5),[mx,my]=pos(6)
        b.line(x,y,mx,my,3,a*build); b.line(mx,my,nx,ny,3,a*build)
        return
      }
      for(let i=0;i<7;i++) {
        const [x,y]=pos(i), pulse=.7+.3*Math.sin(t*34+i)**2
        b.spark(x,y,4,a*pulse)
        if(i<5) {const [nx,ny]=pos(i+1);b.line(x,y,nx,ny,4,a*build*.8)}
      }
      const x=mix(-50,61,fire)
      const opacity=a*build*(1-smooth((t-.83)/.10))
      b.line(x-25,0,x,0,3,opacity,3); b.line(x-20,0,x,0,5,opacity)
      b.poly([[x+7,0],[x-7,-6],[x-3,0],[x-7,6]],4,opacity)
      if(fire>0) for(const m of sparks) {
        const y=Math.sin(m.a)*m.r*12, dx=m.q*30
        b.dot(x-dx,y,4,opacity*m.s)
      }
    },
  },
} satisfies AuthoredEffect
