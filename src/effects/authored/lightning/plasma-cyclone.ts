import type { AuthoredEffect } from '../../catalog.ts'
import { TAU, violet, plot, segment, channel, trace, light, flash, sparks } from '../../lightning-pack-tools.ts'
import type { Point } from '../../../engine/pixels.ts'

const motes = sparks(666, 68)
export default {
  id: 'plasma-cyclone', name: 'Plasma Cyclone', category: 'Lightning', tags: ['Character Effects'],
  description: 'A rotating funnel of ionized air with rising arcs, orbiting sparks and a luminous base.',
  size: [160, 192], origin: [80, 96], seed: 44392, span: 1,
  frames: 120, poster: 44, loop: true, palette: violet,
  program: {
    draw(p, phase, layer, c, seed) {

      const t=phase-Math.floor(phase),angle=t*TAU,tick=Math.floor(t*40)
      if(layer==='back'){light(p,0,61,29,c,.32,13);light(p,0,-1,35,c,.12,65)}
      for(let ribbon=0;ribbon<4;ribbon++){
        const points:Point[]=[];for(let j=0;j<=86;j++){const u=j/86;const a=angle*3+ribbon*TAU/4+u*TAU*2.7;const r=9+u*37;const center=Math.sin(u*5+angle)*u*9;points.push([center+Math.cos(a)*r,63-u*132+Math.sin(a)*r*.19])}
        for(let j=1;j<points.length;j++){
          const u=j/86,a=angle*3+ribbon*TAU/4+u*TAU*2.7,front=Math.sin(a)>0;if(front!==(layer==='front'))continue
          const strength=(.16+.84*Math.sin(a*2+angle*2+ribbon)**2)*(1-u*.48)*(front?.9:.43)
          const turbulence=.7+.6*Math.sin(u*39+angle*4+ribbon*2)**2
          segment(p,points[j-1],points[j],c[1],strength*.34,3*turbulence)
          segment(p,points[j-1],points[j],c[2],strength*.70,1.9*turbulence)
          segment(p,points[j-1],points[j],c[4],strength,0)
          if(j%5===0 && strength>.48) {const q=points[j];plot(p,q[0],q[1]-1,c[5],strength*.75)}
          if(j%13===0&&front){const q=points[j],b:Point=[q[0]+Math.cos(a)*8,q[1]-9];trace(p,channel(q,b,seed+tick+j*17+ribbon*113,.22,3),c,strength,.45,.9);light(p,q[0],q[1],8,c,strength*.20)}
        }
      }
      for(const s of motes){const u=(t+s.u)%1,a=s.a+angle*3+u*12,r=11+u*42;const front=Math.sin(a)>0;if(front!==(layer==='front'))continue;const x=Math.cos(a)*r+Math.sin(u*5+angle)*u*9,y=66-u*139;plot(p,x,y,c[s.heat>.8?5:3],Math.sin(Math.PI*u)*.8)}
      if(layer==='front')flash(p,0,61,3,c,.75+.2*Math.sin(angle*5))

    },
  },
} satisfies AuthoredEffect
