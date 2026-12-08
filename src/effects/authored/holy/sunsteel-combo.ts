import type { AuthoredEffect } from '../../catalog.ts'
import { seeded } from '../../../engine/painter.ts'
import { drawCaster, drawSentinel, handAt, poseAt, poly, stroke } from '../../combat-actor.ts'
import type { Pose, PoseKey } from '../../combat-actor.ts'
import { sword, slashRibbon, pixel, smooth, fade, TAU } from '../../combat-weapons.ts'
import type { XY } from '../../combat-weapons.ts'
const seed=561098,rng=seeded(seed)
const sparks=Array.from({length:85},()=>({a:rng()*TAU,r:rng(),v:rng(),u:rng()}))
const ready:Pose={root:-64,hip:[0,-17],chest:[0,-30],elbow:[9,-23],hand:[13,-24],rear:[-7,-23],frontFoot:[8,-2],backFoot:[-8,-2]}
const wind:Pose={...ready,root:-37,hip:[-3,-15],chest:[-6,-30],elbow:[-9,-34],hand:[-14,-39],rear:[6,-24],frontFoot:[12,-2],backFoot:[-12,-2]}
const cut:Pose={...ready,root:12,hip:[3,-14],chest:[8,-26],elbow:[16,-22],hand:[24,-22],rear:[-7,-18],frontFoot:[15,-2],backFoot:[-13,-2]}
const up:Pose={...cut,root:8,chest:[-3,-30],elbow:[-2,-39],hand:[5,-49],rear:[-9,-22]}
const keys:readonly PoseKey[]=[[0,ready],[.45,ready],[.9,wind],[1.16,cut],[1.32,cut],[1.64,up],[1.92,cut],[2.1,cut],[2.55,up],[2.92,cut],[3.15,cut],[4.2,{...ready,root:10}],[5,{...ready,root:10}]]
const hits=[1.16,1.92,2.92]
function make(show:boolean):AuthoredEffect{return {id:'sunsteel-combo',name:'Sunsteel Combo',category:'Holy',tags:['Melee','Impacts','Character Effects'],description:'A sacred three-hit sword sequence ends in a descending golden crescent and radiant impact.',size:[256,160],origin:[128,119],seed,span:2,frames:150,poster:88,loop:false,palette:['#352116','#805027','#c58636','#f6c45f','#ffe49a','#fffdf0'],program:{draw(p,phase,layer,c){if(phase>=149/150)return
 const t=phase*5,a=smooth(t/.22)*fade(t,4.25,4.94)
 // Hold the pose briefly at each hit, with a continuous independent VFX clock.
 let pt=t;for(const h of hits)if(t>=h&&t<h+.07)pt=h
 const pose=poseAt(keys,pt),hand=handAt(pose)
 let angle=-.5;if(t<1.32)angle=-.5-2.05*smooth((t-.45)/.45)+2.85*smooth((t-.9)/.26);else if(t<2.1)angle=.3-2*smooth((t-1.32)/.32)+1.9*smooth((t-1.64)/.28);else angle=.2-1.9*smooth((t-2.1)/.45)+2.35*smooth((t-2.55)/.37)-.9*smooth((t-3.2)/.7)
 let flash=0;for(const h of hits)if(t>=h)flash+=Math.exp(-(t-h)*12)
 if(layer==='back'){
   p.glow(64,-24,36,32,[255,175,63],Math.min(1,flash)*a*.6)
   if(t>.45&&t<3.2)p.glow(hand[0],hand[1],22,22,[255,187,78],a*.25)
 }else{
   if(show){drawCaster(p,pose,pt,a);sword(p,hand,angle,a,c,.85);drawSentinel(p,64,Math.min(1,flash)*12,Math.min(1,flash),a)}
   for(let i=0;i<hits.length;i++){const h=hits[i],u=(t-h+.25)/.58;if(u<=0||u>=1)continue;const f=Math.sin(Math.PI*u)**.8*a;const center:XY=i===1?[38,-18]:[i===0?24:33,-25];const ang=i===1?1.5-u*3.0:-1.85+u*3.1;if(i===1){slashRibbon(p,center,36,ang+Math.min(1.7,u*4),Math.min(1.7,u*4),7,c,f)}else{slashRibbon(p,center,i===2?49:38,ang,Math.min(2.1,u*5),i===2?13:8,c,f)}
     for(const s of sparks){const v=(t-h-s.u*.06)/.7;if(v<=0||v>=1)continue;const dist=smooth(v)*(10+s.r*(i===2?40:27)),x=64+Math.cos(s.a)*dist,y=-23+Math.sin(s.a)*dist*.8+v*v*10;stroke(p,[x-Math.cos(s.a)*4*s.v,y-Math.sin(s.a)*4*s.v],[x,y],s.r>.8?.9:.48,c[s.v>.65?5:3],a*(1-v)**1.4)}
   }
   const u=(t-hits[2])/.68;if(u>=0&&u<1){const f=(1-u)**1.7*a,r=5+smooth(u)*34;poly(p,[[64-r,-24],[60,-28],[64,-24-r],[68,-28],[64+r,-24],[68,-20],[64,-24+r],[60,-20]],c[4],f);for(let j=0;j<90;j++){const b=j/90*TAU;pixel(p,64+Math.cos(b)*r,2+Math.sin(b)*r*.23,c[j%4?3:5],f)}}
 }
 }}}}
export const sunsteelComboPreview=make(true)
export default make(false)
