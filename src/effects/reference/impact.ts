import { body, tint } from './actor.ts'
import { pose } from '../../characters/animations/poses.ts'
import { ink } from '../../engine/painter.ts'
import { clamp, cycle, out, swell, wave } from './art.ts'
import type { Art, Drawing } from './art.ts'
import type { Point } from '../../engine/pixels.ts'
import { corona, mist, shockwave, singularity, ward } from '../repertoire/fields.ts'
import { bolt, crescent } from '../repertoire/forms.ts'
import { fault, pillar } from '../repertoire/terrain.ts'
import { text } from './interface.ts'

interface Scatter { count:number; spread:number; velocity:number; gravity:number; reverse?: boolean; size?:number; smoke?:boolean }
function scatter(a:Art,t:number,x:number,y:number,settings:Scatter) {
  const {count,spread,velocity,gravity,reverse,size=1,smoke}=settings
  for(let i=0;i<count;i++){
    const u=t-a.rnd(i+19)*.13,life=.37+a.rnd(i+13)*.63
    if(u<0||u>=life)continue
    const f=1-u/life,s=(a.rnd(i+173)-.5)*spread*(.7+u*.44)
    const vx=(a.rnd(i)*velocity+.19*velocity)*(reverse?-1:1)
    const px=x+s*u+(reverse?vx*u*.57:0),py=Math.min(35,y-vx*u*(reverse?-.25:1)+u*u*gravity)
    if(smoke){a.disc(px,py,2+u*size*4,2+u*size*3,i%2?1:2,.4*swell(u/life),true);continue}
    const dx=Math.cos(u*11+i)*size*(1-u*.58),dy=Math.sin(u*11+i)*size*(1-u*.58)
    a.line([px-dx,py-dy],[px+dx,py+dy],i%4+2,.55+size*.22,f)
  }
}
function fuse(a:Art,t:number,x:number,y:number){
  a.line([x,y],[x+5,y-8],2,1.3);a.shine(x+5,y-8,2+Math.abs(wave(t*21))*3,5)
  a.light(x+5,y-8,10,9,3,.32)
}
function burst(a:Art,t:number,x:number,y:number,r:number,n=12){
  a.motif(corona,clamp(t),[x,y],r,n,Math.max(0,1-t*.91))
}
function mushroom(a:Art,t:number,w:number,h:number){
  const y=24-out(t*2.7)*h
  for(let i=0;i<13;i++){
    const r=(.2+a.rnd(i)*.27)*w
    const x=(a.rnd(i+41)-.5)*w*2*out(t*2)
    a.disc(x,y+wave(i*.31+t*3)*r,r,r*(.5+a.rnd(i+18)*.33),t>.61?1+i%2:2+i%3,.88-t*.5,true)
  }
  a.shape([[-10,28],[-w*.23,y],[-2,y-4],[w*.16,y],[9,28]],t>.56?1:3,.84)
  a.light(0,y,w,w*.52,3,.38*(1-t))
}

export const explosions = {
  'barrel-explosion'(a,t){
    const u=(t-.32)*1.47
    if(t<.36){
      const x=wave(t*16)*t*5
      a.shape([[x-12,31],[x-17,20],[x-15,2],[x-10,-2],[x+10,-2],[x+15,2],[x+17,21],[x+12,31]],2)
      a.disc(x,0,13,4,4);for(const y of [6,23])a.line([x-15,y],[x+15,y],1,1.9)
      fuse(a,t,x+9,-1)
    }
    burst(a,u,0,9,37)
    a.motif(pillar,u,[0,30],51,5,1)
    scatter(a,u,0,18,{count:27,spread:97,velocity:86,gravity:133,size:2.4})
  },
  'big-explosion'(a,t) {
    burst(a,t*3,0,18,53,17);mushroom(a,t,51,60)
    a.motif(shockwave,t,[0,33],62,4,1)
    scatter(a,t,0,27,{count:46,spread:122,velocity:94,gravity:155,size:2.7})
  },
  'cartoon-pow'(a,t){
    burst(a,t,0,0,50,13)
    text(a,'POW!',0,-10,3,t>.64?3:5,1-t*.45)
    a.ring(0,3,29+t*17,15+t*11,2,1-t)
    scatter(a,t,0,0,{count:19,spread:82,velocity:48,gravity:70})
  },
  'dirt-explosion'(a,t){
    a.motif(fault,t,[0,31],41,8,.95)
    a.motif(mist,t,[0,31],39,12,.91)
    scatter(a,t,0,30,{count:52,spread:116,velocity:107,gravity:142,size:2.8})
    a.ring(0,32,15+out(t)*38,5+out(t)*3,1,.76)
  },
  'firework-burst'(a,t){
    const u=(t-.28)*1.39,x=-12+out(t*3)*14,y=33-out(t*3)*58
    if(u<0)a.line([x,y],[x-4,y+11],4,1.01)
    burst(a,u,x,y,43,22)
    scatter(a,u,x,y,{count:58,spread:134,velocity:55,gravity:77,size:1.16})
  },
  'firework-rocket'(a,t){
    const u=out(t*2.8),x=11-u*16,y=35-u*62
    if(t<.36){
      a.shape([[x-3,y],[x,y-8],[x+3,y],[x+2,y+7],[x-2,y+7]],4)
      scatter(a,cycle(t*2),x,y+8,{count:12,spread:22,velocity:6,gravity:63})
    }
    burst(a,(t-.36)*1.51,x,y,35,10)
    for(let i=0;i<12;i++){
      const q=clamp((t-.36)*1.5),b=i*Math.PI/6
      for(let j=0;j<7;j++){
        const d=q-j*.027
        if(d>0)a.pixel(x+Math.cos(b)*d*49,y+Math.sin(b)*d*34+d*d*45,3+i%3,1-q)
      }
    }
  },
  grenade(a,t){
    const u=clamp(t*2.8),x=-43+u*61,y=32-Math.abs(wave(u*1.35))*23*(1-u)
    if(t<.4){a.disc(x,y-4,6,6,1);a.ring(x,y-4,5,5,3);fuse(a,t,x,y-9)}
    burst(a,(t-.40)*1.67,18,22,32)
    a.motif(mist,(t-.35)*1.53,[18,33],30,10,.89)
    scatter(a,(t-.39)*1.65,18,25,{count:39,spread:90,velocity:64,gravity:115})
  },
  implosion(a,t){
    if(t<.64){
      const r=46*(1-out(t/.64))+2
      a.disc(0,0,r*.78,r*.78,0)
      for(let i=0;i<23;i++){
        const b=i*Math.PI*2/23
        a.line([Math.cos(b)*(r+14),Math.sin(b)*(r+14)],[Math.cos(b)*r,Math.sin(b)*r],i%3+2,.65,.82)
      }
      a.ring(0,0,r,r,4)
    }
    burst(a,(t-.64)*2.77,0,0,35)
  },
  nuke(a,t){
    a.disc(0,18,64,32,5,Math.max(0,1-t*6))
    mushroom(a,t,58,68);a.motif(shockwave,t,[0,32],65,4,1)
    a.motif(mist,cycle(t*.82),[0,32],52,15,.88)
  },
  'plasma-explosion'(a,t){
    a.motif(ward,t,[0,0],41,11,1)
    a.motif(bolt,t,[0,0],12,14,.9,[-39,18],[36,-22])
    a.motif(shockwave,t,[0,22],49,3,.89);burst(a,t,0,0,31,16)
  },
  'small-explosion'(a,t){
    burst(a,t*2.7,0,15,36,13)
    mushroom(a,t,32,43)
    scatter(a,t,0,27,{count:29,spread:82,velocity:79,gravity:123,size:2})
    a.motif(shockwave,t,[0,27],47,2,.81)
  },
  'smoke-bomb'(a,t){
    a.disc(0,23,9,9,1,1-t);fuse(a,t,0,16)
    a.motif(mist,t,[0,27],56,17,1)
    scatter(a,t,0,24,{count:34,spread:122,velocity:45,gravity:35,smoke:true,size:2.8})
  },
} satisfies Record<string,Drawing>

export const impacts = {
  'blunt-hit'(a,t){
    const r=swell(t)*20
    a.disc(0,4,r,r*.75,2,.78);a.disc(-r*.21,2,r*.46,r*.38,5,1-t)
    a.motif(shockwave,t,[0,17],38,3)
    scatter(a,t,0,14,{count:19,spread:82,velocity:52,gravity:95,size:2})
  },
  'bullet-impact'(a,t){
    a.fill(25,-29,7,59,1);a.line([24,-29],[24,29],3,.67)
    burst(a,t,22,3,29,9)
    scatter(a,t,24,3,{count:29,spread:81,velocity:85,gravity:91,reverse:true})
    a.disc(24,3,2+t*3,2+t*2,0)
  },
  'crit-hit'(a,t){burst(a,t,0,0,43,13);a.motif(shockwave,t,[0,11],40,3);scatter(a,t,0,0,{count:38,spread:114,velocity:58,gravity:85,size:1.73})},
  'ground-slam'(a,t){a.motif(fault,t,[0,29],54,8);a.motif(shockwave,t,[0,27],58,4);a.motif(mist,t,[0,23],35,11);scatter(a,t,0,29,{count:37,spread:113,velocity:93,gravity:139,size:2.5})},
  'heavy-landing'(a,t){
    const landing=out(t*3)
    body(a,t,undefined,0,Math.round(-22*(1-landing)),1,
      pose({hip:[0,-16+swell(landing)*6],chest:[swell(landing)*8,-29+swell(landing)*9],frontFoot:[8,-2]}))
    a.motif(shockwave,t,[0,25],54,2)
    a.motif(shockwave,(t-.20)*1.25,[6,24],41,2)
    a.motif(fault,t,[0,27],36,6,.94)
    scatter(a,t,2,23,{count:26,spread:95,velocity:51,gravity:103,size:1.8})
  },
  'hit-flash'(a,t){
    body(a,t,(_x,_y,c)=>tint(c,ink(a.palette[5]),1-out(t*1.8)),-3,0,1,
      pose({hip:[-2,-14],chest:[-swell(t)*10,-28],hand:[10,-19],rear:[-5,-31]}))
    a.shape([[-20,-9],[-8,-19],[-5,1],[9,-14],[12,-2],[26,1],[9,7],[6,22],[-4,13],[-23,20],[-14,2]],2,.48+.4*swell(t*2))
    for(let i=0;i<9;i++){
      const u=i*.68
      a.line([Math.cos(u)*38,Math.sin(u)*30],[Math.cos(u)*18,Math.sin(u)*15],i%3+3,.8,1-t)
    }
  },
  'hit-spark'(a,t){burst(a,t,4,0,25,6);a.shine(4,0,18*(1-t),5);scatter(a,t,4,0,{count:17,spread:97,velocity:45,gravity:88,size:1.4})},
  'impact-frame'(a,t) {
    const invert=t>.4
    a.fill(-71,-43,142,86,invert?0:5,.9)
    for(let i=0;i<28;i++){
      const b=i*Math.PI*2/28,r=25+a.rnd(i)*29+t*20
      a.shape([[Math.cos(b)*r,Math.sin(b)*r*.58],[Math.cos(b-.1)*91,Math.sin(b-.1)*55],[Math.cos(b+.07)*91,Math.sin(b+.07)*55]],invert?5:0,.90)
    }
  },
  parry(a,t){
    const f=1-out(t)
    a.line([-37*f,-22*f],[37*f,22*f],4,1.6);a.line([-37*f,22*f],[37*f,-22*f],5,1.6)
    a.motif(crescent,t,[0,3],34,5,.82);a.shine(0,0,14*f,5)
    scatter(a,t,0,0,{count:28,spread:88,velocity:84,gravity:101})
  },
  ricochet(a,t){
    const [x,y]=t<.35?[-49+131*t,-28+127*t]:[-3+(t-.35)*91,16-(t-.35)*59]
    a.line([x-11,y+(t>.35?8:-10)],[x,y],4,.89)
    if(t>.31){burst(a,(t-.31)*1.44,-3,16,24,7);scatter(a,(t-.31)*1.4,-3,16,{count:22,spread:93,velocity:44,gravity:91})}
    a.line([-17,18],[18,18],1,.81)
  },
  'shield-block'(a,t){
    body(a,t,undefined,-8,0,1,pose({hip:[-1,-14],chest:[-3,-26],hand:[11,-29],rear:[9,-19],rearDepth:6}))
    a.motif(ward,t,[7,0],30,7)
    a.motif(bolt,t,[7,0],6,9,.88,[57,-9],[28,-2])
    a.shine(29,-2,11*swell(t),5);scatter(a,t,25,-2,{count:23,spread:74,velocity:51,gravity:95,reverse:true})
  },
} satisfies Record<string,Drawing>

export const closeCombat = {
  'claw-swipe'(a,t){
    const u=swell(t)
    body(a,t,undefined,-37,0,1,pose({hip:[0,-17+u*2],chest:[u*9,-30],hand:[9+u*12,-38+u*16],rear:[-6,-23]}))
    for(let i=0;i<3;i++)a.motif(crescent,(t-i*.11)*1.35,[-17+i*11,3-i*4],26,5+i, .92)
    scatter(a,t,3,5,{count:24,spread:79,velocity:51,gravity:77})
  },
  'whip-crack'(a,t){
    body(a,t,undefined,-49,0,1,pose({chest:[swell(t)*6,-29],hand:[8+swell(t)*9,-26+wave(t)*6],rear:[-7,-23]}))
    let previous:Point=[-54,9]
    const reach=out(t*2.35)
    for(let i=1;i<=38;i++){
      const u=i/38,x=-54+u*101*reach,y=9+wave(u*2.8-t*3)*26*Math.sin(Math.PI*u)*(1-reach*.45)-u*17
      const next:Point=[x,y]
      a.line(previous,next,1,1.2);a.line(previous,next,4,.58);previous=next
    }
    if(t>.42){a.motif(corona,(t-.42)*1.73,previous,22,7);a.motif(shockwave,(t-.40)*1.72,previous,21,2)}
  },
  'vacuum-collapse'(a,t){a.motif(singularity,t,[0,0],32,12,.97);burst(a,(t-.7)*3,0,0,35)},
} satisfies Record<string,Drawing>
