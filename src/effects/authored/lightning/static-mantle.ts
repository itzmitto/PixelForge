import type { AuthoredEffect } from '../../catalog.ts'
import { TAU, jade, plot, channel, trace, light, channelLight, sparks } from '../../lightning-pack-tools.ts'
import type { Point } from '../../../engine/pixels.ts'

const motes = sparks(701, 44)
export default {
  id: 'static-mantle', name: 'Static Mantle', category: 'Lightning', tags: ['Character Effects'],
  description: 'A persistent upright electric aura wraps a character shaped empty center in crawling arcs.',
  size: [128, 176], origin: [64, 88], seed: 41354, span: 1,
  frames: 90, poster: 32, loop: true, palette: jade,
  program: {
    draw(p, phase, layer, c, seed) {

      const t=phase-Math.floor(phase), a=t*TAU, tick=Math.floor(t*30)
      if(layer==='back'){light(p,0,6,36,c,.12,59);light(p,0,51,30,c,.17,10)}
      for(let i=0;i<8;i++){
        const theta=i*TAU/8+a*2, side=Math.cos(theta), front=Math.sin(theta)>0
        if(front!==(layer==='front'))continue
        const pulse=.44+.56*Math.sin(a*3+i*1.3)**2
        const pts:Point[]=[]
        for(let j=0;j<=8;j++){const u=j/8;const ang=theta+u*1.2;const r=12+19*Math.sin(Math.PI*u)**.7;pts.push([Math.cos(ang)*r+Math.sin(u*19+i+a*3)*3,54-u*117])}
        const paths:Point[]=[pts[0]];for(let j=1;j<pts.length;j++)paths.push(...channel(pts[j-1],pts[j],seed+i*137+j*11+tick%30,.20,2).slice(1))
        trace(p,paths,c,pulse*(front?.94:.43),front?.75:.45,.9)
        if(front)channelLight(p,paths,c,pulse*.10,9)
        if(front&&i%2===0){const j=6+Math.floor((.5+.5*Math.sin(a+i))*17);const q=paths[j];const end:Point=[q[0]+Math.sign(side||1)*(8+6*pulse),q[1]-8];trace(p,channel(q,end,seed+i*23+tick,.20,3),c,pulse*.72,.25,.9)}
      }
      for(const s of motes){const u=(t+s.u)%1,theta=s.a+a*2,r=23+s.v*15;const front=Math.sin(theta)>0;if(front!==(layer==='front'))continue;const x=Math.cos(theta)*r,y=58-u*123;plot(p,x,y,c[s.heat>.7?5:3],Math.sin(Math.PI*u)**1.5*.85)}

    },
  },
} satisfies AuthoredEffect
