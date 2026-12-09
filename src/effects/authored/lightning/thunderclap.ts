import { renderKnight } from '../../combat-knight-rig.ts'
import { pose, ready } from '../../../characters/animations/poses.ts'
import { poseAt } from '../../combat-actor.ts'
import { transformPainter } from '../../../engine/combat/transform.ts'
import type { PoseKey } from '../../combat-actor.ts'
import type { AuthoredEffect } from '../../catalog.ts'
import { TAU, ease, smooth, gold, channel, trace, light, flash, sparks, spray, haze } from '../../lightning-pack-tools.ts'
import type { Point } from '../../../engine/pixels.ts'

const stance: readonly PoseKey[] = [
  [0,ready],[.15,pose({hand:[3,-44],elbow:[0,-34],rear:[-5,-35],look:-.22})],
  [.22,pose({hip:[0,-12],chest:[4,-23],hand:[13,-17],rear:[-8,-21]})],[.52,ready],[1,ready],
]
const burst = sparks(907, 45)
export default {
  id: 'thunderclap', name: 'Thunderclap', category: 'Lightning', tags: ['Impacts','Character Effects'], characters: true,
  description: 'A low shock front races along the ground in two directions and kicks up electrical debris.',
  size: [256, 144], origin: [128, 72], seed: 36518, span: 2,
  frames: 84, poster: 33, loop: false, palette: gold,
  program: {
    draw(p, phase, layer, c, seed, view) {

      if(phase>=.97)return
      const t=phase, charge=smooth(t/.21), u=(t-.21)/.76, grow=ease(u*1.45), fade=1-smooth((t-.44)/.53),tick=Math.floor(t*48)
      if(layer==='back'){
        light(p,0,36,25,c,charge*fade*(1-grow)*.35,14)
        for(const side of [-1,1]){const head=side*grow*91;light(p,head,36,18,c,fade*grow*.38,10);if(u>0)for(let j=0;j<6;j++){const x=head-side*j*8;haze(p,x,38-4-u*12,6+u*5,4+u*4,c,fade*.33,seed+j*71)}}
      }else{
        if(view.characters)renderKnight(transformPainter(p,[0,36]),poseAt(stance,t),t*3,fade)
        if(t<.21){flash(p,0,36,3+charge*5,c,charge);for(let i=0;i<6;i++){const a=i*TAU/6;trace(p,channel([Math.cos(a)*16,36-Math.abs(Math.sin(a))*15],[0,36],seed+i*81,.18,3),c,charge*.7,.4,.9)}}
        if(u>=0){for(const side of [-1,1]){const head=side*grow*91;
          // Cooling ground traces remain behind each leading shock front.
          for(let k=1;k<=8;k++){const x=head-side*k*9;if(side*x<0)continue;const a=fade*(1-k/10)*.46;const y=36+Math.sin(k*11)*4;trace(p,channel([x,y],[x-side*9,36+Math.cos(k*9)*5],seed+k*31+side*7,.16,3),c,a,.25,.6)}const base:Point=[head,36];const tail:Point=[side*Math.max(0,Math.abs(head)-38),36];trace(p,channel(tail,base,seed+tick+side*41,.16,4),c,fade,1.2,1)
          for(let i=0;i<7;i++){const x=head-side*i*5;const height=(6+((i*17)%15))*fade;trace(p,channel([x,36],[x+side*3,36-height],seed+tick+i*73+side*119,.2,3),c,fade*(1-i/9),.6,.9)}
          flash(p,head,36,4,c,fade);spray(p,c,burst,head,35,u,fade,15,.8,-12)
        }}
      }

    },
  },
} satisfies AuthoredEffect
