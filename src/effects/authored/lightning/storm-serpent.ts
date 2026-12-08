import type { AuthoredEffect } from '../../catalog.ts'
import { TAU, smooth, blue, plot, segment, channel, trace, light, sparks } from '../../lightning-pack-tools.ts'
import type { Point } from '../../../engine/pixels.ts'

const motes = sparks(408, 48)
export default {
  id: 'storm-serpent', name: 'Storm Serpent', category: 'Lightning', tags: ['Projectiles'],
  description: 'A serpentine ribbon of charged plasma darts across the field and sheds branching scales of lightning.',
  size: [256, 144], origin: [128, 72], seed: 42749, span: 2,
  frames: 105, poster: 44, loop: false, palette: blue,
  program: {
    draw(p, phase, layer, c, seed) {

      if(phase>=.97)return
      const t=phase, birth=smooth(t/.22), travel=smooth((t-.14)/.58), fade=1-smooth((t-.72)/.25),power=birth*fade
      const hx=-43+travel*118, hy=-7+Math.sin(travel*TAU)*11, tick=Math.floor(t*42)
      const pos=(u:number):Point=>[hx-u*(53+travel*32),hy+Math.sin(u*TAU*1.65-t*13)*u*27]
      const path:Point[]=[];for(let j=0;j<=38;j++)path.push(pos(j/38))
      if(layer==='back'){
        light(p,hx,hy,18,c,power*.48)
        for(let j=1;j<path.length;j+=3){const q=path[j];light(p,q[0],q[1],9,c,power*(1-j/45)*.15)}
        for(let j=4;j<38;j+=5){const q=path[j],side=j%2?1:-1;trace(p,channel(q,[q[0]-12,q[1]+side*(9+j%8)],seed+j*77+tick,.22,3),c,power*(1-j/45)*.7,.45,.85)}
      }else{
        for(let j=path.length-1;j>0;j--){const u=j/38, a=power*(1-u*.78);segment(p,path[j],path[j-1],c[2],a*.68,3.6*(1-u)+.85);segment(p,path[j],path[j-1],c[3],a,2.3*(1-u)+.3);segment(p,path[j],path[j-1],c[5],a,0)}
        for(let j=3;j<35;j+=4){const q=path[j];const side=j%2?1:-1;segment(p,[q[0]-4,q[1]+side*5],q,c[4],power*(1-j/40),.6)}
        // Tapered, angular head with a dark jaw notch and swept-back horns.
        for(let y=-9;y<=9;y++){const r=Math.abs(y)/10;for(let x=-13;x<=13-r*12;x++){const d=Math.abs(y)/10+Math.max(0,-x-5)/13;if(d>1.1 || (x>4 && y===2))continue;plot(p,hx+x,hy+y,c[d<.30?5:d<.68?4:2],power)}}
        segment(p,[hx-6,hy-6],[hx-15,hy-13],c[3],power,1.4)
        segment(p,[hx-6,hy+6],[hx-15,hy+13],c[3],power,1.2)
        segment(p,[hx+4,hy+2],[hx+10,hy+2],c[0],power)
        plot(p,hx+7,hy-2,c[0],power)
        plot(p,hx+3,hy-3,c[0],power);plot(p,hx+4,hy-3,c[5],power)
        for(let i=0;i<2;i++){const side=i?1:-1;trace(p,channel([hx-3,hy+side*4],[hx-15,hy+side*12],seed+tick+i*45,.2,3),c,power,.6,.95)}
        for(const s of motes){const age=(t*3+s.u)%1;const q=pos(age);plot(p,q[0]-age*10,q[1]+Math.sin(s.a)*age*13,c[s.heat>.7?5:3],power*Math.sin(Math.PI*age))}
      }

    },
  },
} satisfies AuthoredEffect
