import { drawTrainingDummy } from '../../training-dummy.ts'
import type { Contact } from '../../training-dummy.ts'
import type { AuthoredEffect } from '../../catalog.ts'
import { seeded } from '../../../engine/painter.ts'
import { drawCaster, handAt, poseAt, poly, stroke } from '../../combat-actor.ts'
import type { Pose, PoseKey } from '../../combat-actor.ts'
import { pixel, smooth, fade, TAU } from '../../combat-weapons.ts'
import type { XY } from '../../combat-weapons.ts'
const seed=751032,rng=seeded(seed)
const ash=Array.from({length:85},()=>({u:rng(),a:rng()*TAU,r:rng(),k:rng()}))
const ready:Pose={root:-65,hip:[0,-17],chest:[0,-30],elbow:[9,-23],hand:[13,-24],rear:[-7,-23],frontFoot:[8,-2],backFoot:[-8,-2]}
const reach:Pose={...ready,hip:[-2,-15],chest:[4,-28],elbow:[15,-30],hand:[25,-34],rear:[-8,-25],frontFoot:[11,-2],backFoot:[-12,-2]}
const pull:Pose={...reach,chest:[-5,-31],elbow:[-1,-31],hand:[9,-39],rear:[-12,-22]}
const keys:readonly PoseKey[]=[[0,ready],[.35,ready],[.9,reach],[1.45,reach],[2.5,pull],[3.2,pull],[4.0,ready],[5,ready]]
const contacts:readonly Contact[]=[1.12,1.61,2.10].map(time=>({time,stop:0,at:[61,-24],kind:'shadow',direction:[-1,-.25],power:.52}))
function make():AuthoredEffect{return {id:'soul-tether',name:'Soul Tether',category:'Shadow',tags:['Character Effects','Impacts'],description:'A dark tether extracts spectral echoes from the target and feeds them into the caster’s palm.',size:[256,160],origin:[128,119],seed,span:2,frames:150,poster:64,loop:false,palette:['#17132b','#352557','#594398','#9973e3','#aee7ed','#efffff'],characters:true,program:{draw(p,phase,layer,c,_seed,presentation){if(phase>=149/150)return
 const t=phase*5,a=smooth(t/.22)*fade(t,4.3,4.94),pose=poseAt(keys,t),hand=handAt(pose),target:XY=[61,-24],charge=smooth((t-.4)/.55),link=charge*fade(t,3.45,3.95)*a
 const curve=(u:number,k:number):XY=>[target[0]+(hand[0]-target[0])*u,-24+(hand[1]+24)*u+Math.sin(u*Math.PI)*(k+Math.sin(t*5+u*8+k*.08)*5+Math.sin(u*19-t*7+k*.17)*1.8)]
 if(layer==='back'){
   p.glow(...hand,25,25,[145,84,236],link*.42);p.glow(...target,30,36,[108,71,197],link*.3)
   for(let k=0;k<5;k++){let v=curve(0,(k-2)*9);for(let j=1;j<=48;j++){const u=j/48,w=curve(u,(k-2)*9);stroke(p,v,w,1.8,c[1],link*.5);v=w}}
 }else{
   if(presentation.characters){drawCaster(p,pose,t,a);drawTrainingDummy(p,61,t,contacts,a)}
   for(let k=0;k<5;k++){let v=curve(0,(k-2)*9);for(let j=1;j<=56;j++){const u=j/56,w=curve(u,(k-2)*9),pulse=.5+.5*Math.sin(u*19+t*12+k);stroke(p,v,w,.55,c[pulse>.75?4:2],link*(.3+pulse*.7));v=w}}
   // Three distinctly shaped spectral echoes stretch, then fold into the hand.
   for(let i=0;i<3;i++){const u=(t-1.12-i*.49)/1.13;if(u<=0||u>=1)continue;const q=smooth(u),[x,y]=curve(q,-17+i*14),f=Math.sin(Math.PI*u)**.6*a,sz=1.35-q*.8
     const P=(dx:number,dy:number):XY=>[x+dx*sz,y+dy*sz];poly(p,[P(-6,-9),P(4,-11),P(8,-5),P(5,3),P(1,7),P(-2,17),P(-9,6),P(-8,-3)],c[2],f*.78);poly(p,[P(-4,-8),P(3,-9),P(6,-4),P(3,3),P(-2,6),P(-5,1)],c[4],f*.95);stroke(p,P(-3,-3),P(-1,-3),.65,c[0],f);stroke(p,P(2,-4),P(4,-4),.65,c[0],f);for(let j=0;j<8;j++){const v=Math.max(0,q-j*.018),[X,Y]=curve(v,-17+i*14);pixel(p,X+3,Y+Math.sin(j)*4,c[3],f*(1-j/9))}p.glow(x,y,14,14,[107,188,232],f*.27)
   }
   for(const s of ash){const u=(t*.9+s.u)%1,[x,y]=curve(u,Math.sin(s.a)*20);pixel(p,x,y,c[s.k>.8?5:3],link*Math.sin(Math.PI*u)*(.4+s.r*.5))}
   for(let j=0;j<30;j++){const b=j/30*TAU+t*5,r=6+2*Math.sin(b*3+t*4);pixel(p,hand[0]+Math.cos(b)*r,hand[1]+Math.sin(b)*r,c[j%3===0?5:3],link*.85)}
 }
 }}}}
export default make()
