import type { AuthoredEffect } from '../../catalog.ts'
import { smooth, violet, channel, trace, light, channelLight, flash, sparks, spray } from '../../lightning-pack-tools.ts'
import type { Point } from '../../../engine/pixels.ts'

const burst = sparks(931, 70)
export default {
  id: 'thunder-cage', name: 'Thunder Cage', category: 'Lightning', tags: ['Character Effects','Impacts'],
  description: 'Four charged pylons erect an electrified prison with unstable crossing walls and a final release.',
  size: [192, 192], origin: [96, 96], seed: 37417, span: 2,
  frames: 120, poster: 62, loop: false, palette: violet,
  program: {
    draw(p, phase, layer, c, seed) {

      if(phase>=.97)return
      const t=phase,build=smooth(t/.27),fade=1-smooth((t-.71)/.26),tick=Math.floor(t*58)
      const corners:Point[]=[[-53,38],[-30,54],[53,38],[30,22]]
      const height=91*build
      for(let i=0;i<4;i++){
        const [x,y]=corners[i];const front=i<3;if(front!==(layer==='front'))continue
        const top:Point=[x+Math.sin(i*5+t*17)*3,y-height]; const base:Point=[x,y]
        if(layer==='front')flash(p,x,y,3,c,build*fade*.85)
        light(p,x,y,15,c,build*fade*.25,8)
        const path=channel(base,top,seed+i*72+tick,.16,4)
        trace(p,path,c,build*fade*(.7+.3*Math.sin(t*42+i)**2),1.1,1)
        channelLight(p,path,c,build*fade*.12,9)
      }
      if(t>.20){
        for(let i=0;i<4;i++){
          const j=(i+1)%4;const A=corners[i],B=corners[j];if((i<2)!==(layer==='front'))continue
          for(let level=0;level<4;level++){
            const y=height*(level+.4)/4;const p1:Point=[A[0],A[1]-y],p2:Point=[B[0],B[1]-y]
            const a=build*fade*(.45+.55*Math.sin(t*61+i*2+level*3)**2)
            trace(p,channel(p1,p2,seed+i*391+level*67+tick,.13,4),c,a,level===3?.8:.45,.87)
          }
        }
      }
      if(layer==='front'&&t>.71) spray(p,c,burst,0,30,(t-.71)/.26,fade,66,.65,-22)

    },
  },
} satisfies AuthoredEffect
