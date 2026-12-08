import type { AuthoredEffect } from '../../catalog.ts'
import { TAU, ease, smooth, violet, plot, channel, trace, light, flash, sparks, spray, haze } from '../../lightning-pack-tools.ts'
import type { Point } from '../../../engine/pixels.ts'

const burst = sparks(721, 45)
export default {
  id: 'ion-mines', name: 'Ion Mines', category: 'Lightning', tags: ['Impacts'],
  description: 'Three charged ground nodes ignite in sequence, link briefly and erupt into upward discharges.',
  size: [240, 160], origin: [120, 80], seed: 28241, span: 2,
  frames: 114, poster: 54, loop: false, palette: violet,
  program: {
    draw(p, phase, layer, c, seed) {

      if(phase>=.97)return
      const t=phase,tick=Math.floor(t*57), nodes:Point[]=[[-67,43],[0,30],[67,43]]
      for(let i=0;i<3;i++){
        const [x,y]=nodes[i],v=(t-.07-i*.11)/.66,charge=smooth(v/.34),blast=(v-.55)/.45,fade=1-smooth((v-.67)/.33)
        if(v<0||v>=1)continue
        if(layer==='back'){
          light(p,x,y,22,c,charge*fade*.39,11)
          if(blast>0){light(p,x,y-18,16,c,(1-blast)**2*.42,23);for(let k=0;k<5;k++)haze(p,x+(k-2)*5,y-7-blast*18,5+blast*4,5+blast*5,c,Math.sin(Math.PI*blast)*.25,seed+i*17+k)}
          if(i>0&&v<.6&&v>.25){trace(p,channel(nodes[i-1],nodes[i],seed+i*81+tick,.17,4),c,charge*fade*.76,.75,.9)}
        }else{
          const r=5+charge*7;for(let j=0;j<40;j++){const a=j*TAU/40;plot(p,x+Math.cos(a)*r,y+Math.sin(a)*r*.35,c[j%3?3:4],charge*fade*.7)}
          flash(p,x,y-2,2+charge*3,c,charge*fade)
          if(blast>0){const b=1-blast;for(let k=0;k<5;k++){const a:Point=[x,y-2],tip:Point=[x+(k-2)*9*ease(blast*3),y-(16+((k*17)%19))*ease(blast*4)];const path=channel(a,tip,seed+i*241+k*31+tick,.19,4);trace(p,path,c,b*b,k===2?1.3:.5,1)}spray(p,c,burst,x,y,blast,1,27,.56,-20)}
        }
      }

    },
  },
} satisfies AuthoredEffect
