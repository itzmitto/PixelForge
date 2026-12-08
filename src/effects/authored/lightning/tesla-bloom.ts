import type { AuthoredEffect } from '../../catalog.ts'
import { TAU, ease, smooth, jade, plot, channel, trace, light, channelLight, flash, sparks, spray } from '../../lightning-pack-tools.ts'
import type { Point } from '../../../engine/pixels.ts'

const burst = sparks(2221, 84)
export default {
  id: 'tesla-bloom', name: 'Tesla Bloom', category: 'Lightning', tags: ['Impacts'],
  description: 'A grounded electric seed opens into a sprawling Lichtenberg discharge across the floor.',
  size: [224, 144], origin: [112, 72], seed: 34689, span: 2,
  frames: 84, poster: 30, loop: false, palette: jade,
  program: {
    draw(p, phase, layer, c, seed) {

      if(phase>=.97)return
      const t=phase, charge=smooth(t/.23), u=(t-.23)/.74, grow=ease(u*2.7),fade=1-smooth((t-.48)/.49),tick=Math.floor(t*37)
      const center:Point=[0,22]
      if(layer==='back'){
        light(p,0,22,32,c,charge*fade*.32,13)
        for(let i=0;i<11;i++){const a=i*TAU/11+.13;const r=62+((i*37)%24);const tip:Point=[Math.cos(a)*r*grow,22+Math.sin(a)*r*.42*grow];const path=channel(center,tip,seed+i*193,.15,4);const strength=fade*grow*(.56+.44*Math.sin(t*44+i)**2);trace(p,path,c,strength,1,1);channelLight(p,path,c,strength*.09,9)
          for(let j=4;j<path.length-2;j+=5){const q=path[j];const angle=a+(j%2?1:-1)*.84;const len=(11+(i+j)%7)*grow;trace(p,channel(q,[q[0]+Math.cos(angle)*len,q[1]+Math.sin(angle)*len*.55],seed+i*89+j,.24,3),c,strength*.7,.35,.9)}
        }
      }else{
        flash(p,0,22,3+charge*3,c,charge*fade)
        if(t<.23)for(let i=0;i<12;i++){const a=i*TAU/12+t*8;plot(p,Math.cos(a)*(20-charge*11),22+Math.sin(a)*5,c[4],charge*.8)}
        if(u>=0){spray(p,c,burst,0,22,u,1,75,.38,-28);for(let i=0;i<7;i++){const a=i*TAU/7;const q:Point=[Math.cos(a)*45*grow,22+Math.sin(a)*17*grow];const b:Point=[q[0]+Math.cos(a)*7,q[1]-12-(i%3)*4];trace(p,channel(q,b,seed+tick+i*67,.2,3),c,fade*grow*.68,.5,.9)}}
      }

    },
  },
} satisfies AuthoredEffect
