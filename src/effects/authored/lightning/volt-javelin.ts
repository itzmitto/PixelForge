import type { AuthoredEffect } from '../../catalog.ts'
import { ease, smooth, gold, plot, channel, trace, light, flash, sparks, spray } from '../../lightning-pack-tools.ts'
import type { Point } from '../../../engine/pixels.ts'

const burst = sparks(715, 48)
export default {
  id: 'volt-javelin', name: 'Volt Javelin', category: 'Lightning', tags: ['Projectiles','Impacts'],
  description: 'A narrow spear of compressed lightning accelerates forward with a shredded electric wake.',
  size: [240, 112], origin: [120, 56], seed: 38533, span: 2,
  frames: 72, poster: 30, loop: false, palette: gold,
  program: {
    draw(p, phase, layer, c, seed) {

      if(phase>=.97)return
      const t=phase, charge=smooth(t/.19), travel=ease((t-.18)/.42), hit=(t-.60)/.37
      const x=-54+travel*121,y=-4+Math.sin(travel*Math.PI)*-8
      const strength=charge*(1-smooth((t-.52)/.13))
      const tip:Point=[x+16,y], tail:Point=[x-20,y]
      if(layer==='back'){
        light(p,x,y,18,c,strength*.34,14)
        for(let i=0;i<5;i++){const a=i/5, start:Point=[x-13-a*(6+travel*7),y+Math.sin(i*3+t*31)*7],end:Point=[x-25-a*(6+travel*7),y+Math.cos(i*5+t*25)*9];const path=channel(start,end,seed+i*51+Math.floor(t*40),.24,2);trace(p,path,c,strength*(1-a)*.52,.35,.8)}
        if(hit>=0)light(p,83,0,23,c,Math.max(0,1-hit)**3*.65)
      }else{
        if(strength>.005){for(let row=-8;row<=8;row++){const a=Math.abs(row)/9;const start=x-18+(a*a)*16;const end=x+16-a*21;for(let k=Math.ceil(start);k<=end;k++){const u=(k-start)/Math.max(1,end-start);const color=Math.abs(row)<2?5:Math.abs(row)<4?4:u>.7?3:2;plot(p,k,y+row,c[color],strength*(.65+.35*u))}}
          trace(p,channel(tail,tip,seed+Math.floor(t*45),.10,4),c,strength,1.2,1)
          for(let k=0;k<7;k++){const q:Point=[x-8-k*5,y+Math.sin(k*7+t*36)*5];const b:Point=[q[0]-7,q[1]+(k%2?1:-1)*(3+k*.8)];trace(p,channel(q,b,seed+k*31,.18,2),c,strength*(1-k/9),.3,.8)}
        }
        if(hit>=0){flash(p,83,0,7,c,Math.max(0,1-hit*5));spray(p,c,burst,83,0,hit,1,23,1,0)}
      }

    },
  },
} satisfies AuthoredEffect
