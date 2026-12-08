import type { AuthoredEffect } from '../../catalog.ts'
import { smooth, gold, channel, trace, light, channelLight, flash, sparks, spray } from '../../lightning-pack-tools.ts'
import type { Point } from '../../../engine/pixels.ts'

const burst = sparks(610, 42)
export default {
  id: 'arc-lash', name: 'Arc Lash', category: 'Lightning', tags: ['Melee','Impacts'],
  description: 'A charged whip sweeps through a curved strike and snaps into a spray of electrical fragments.',
  size: [224, 208], origin: [112, 104], seed: 24149, span: 2,
  frames: 72, poster: 30, loop: false, palette: gold,
  program: {
    draw(p, phase, layer, c, seed) {

      if(phase>=.97)return
      const t=phase, wind=smooth(t/.22), lash=smooth((t-.22)/.30), retract=smooth((t-.56)/.41), strength=wind*(1-retract),tick=Math.floor(t*65)
      const root:Point=[-47,32]
      const reach=(22+lash*112)*(1-retract*.6)
      const angle=-2.2+lash*2.55
      const spine:Point[]=[root];for(let j=1;j<=24;j++){const u=j/24;const a=angle-.9*(1-u)+Math.sin(u*4-t*10)*.22;spine.push([root[0]+Math.cos(a)*reach*u,root[1]+Math.sin(a)*reach*u*.70])}
      const tip=spine[spine.length-1]
      if(layer==='back'){
        light(p,root[0],root[1],17,c,strength*.33)
        for(let i=1;i<4;i++){const ghost:Point[]=spine.map(([x,y],j)=>[x-i*j*.22,y+i*j*.40]);trace(p,ghost,c,strength*(.18/i),.65,.5)}
        channelLight(p,spine,c,strength*.16,11)
      }else{
        const path:Point[]=[spine[0]];for(let j=1;j<spine.length;j++)path.push(...channel(spine[j-1],spine[j],seed+tick+j*31,.24,2).slice(1))
        trace(p,path,c,strength,1.65,1)
        for(let j=4;j<spine.length;j+=4){const q=spine[j],b:Point=[q[0]+Math.cos(angle+1.1)*(6+j*.4),q[1]+Math.sin(angle+1.1)*(6+j*.4)];trace(p,channel(q,b,seed+j*68+tick,.2,3),c,strength*.7,.4,.9)}
        flash(p,root[0],root[1],3,c,strength)
        if(t>.45){const hit=(t-.45)/.52;flash(p,tip[0],tip[1],5,c,strength*Math.max(0,1-hit*3));spray(p,c,burst,tip[0],tip[1],hit,strength,13,.8,0)}
      }

    },
  },
} satisfies AuthoredEffect
