import type { AuthoredEffect } from './catalog.ts'
import type { Painter } from '../engine/painter.ts'
import { seeded } from '../engine/painter.ts'
import { drawCaster, handAt, poseAt, poly, stroke } from './combat-actor.ts'
import type { Pose, PoseKey } from './combat-actor.ts'
import { drawWeapon, weaponPoint, weaponTrace, pixel, sat, smooth, fade, TAU } from './combat-weapons.ts'
import type { XY } from './combat-weapons.ts'

import { actionTime, impactShake } from '../engine/combat.ts'
import { drawTrainingDummy, drawTargetShadow } from './training-dummy.ts'
import type { Contact } from './training-dummy.ts'

const ready:Pose={root:-82,hip:[0,-17],chest:[0,-30],elbow:[9,-23],hand:[13,-24],rear:[-7,-23],frontFoot:[8,-2],backFoot:[-8,-2]}
const crouch:Pose={root:-84,hip:[-2,-13],chest:[-5,-24],elbow:[-8,-19],hand:[-1,-16],rear:[5,-18],frontFoot:[11,-2],backFoot:[-12,-2]}
const raised:Pose={...ready,chest:[-2,-31],elbow:[3,-40],hand:[7,-49],rear:[-5,-24]}
const swing:Pose={...ready,root:12,hip:[2,-15],chest:[8,-27],elbow:[15,-24],hand:[25,-23],frontFoot:[15,-2],backFoot:[-13,-2]}
const guard:Pose={...ready,root:-62,hip:[-2,-15],chest:[-1,-28],elbow:[10,-24],hand:[19,-24],rear:[11,-20],frontFoot:[11,-2],backFoot:[-13,-2]}
const thrust:Pose={...guard,chest:[4,-28],elbow:[16,-25],hand:[27,-24],root:-57}
const rng=seeded(916726)
const bits=Array.from({length:100},()=>({a:rng()*TAU,r:rng(),v:rng(),d:rng(),s:rng()}))

function impact(p:Painter,x:number,y:number,t:number,c:readonly string[],back:boolean,r=32){
  if(t<0||t>=.8)return
  const flash=fade(t,0,.18),f=fade(t,0,.8)
  if(back){const color=c[3];const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)) as [number,number,number];p.glow(x,y,r+5,r*.68,rgb,flash*.75);return}
  if(flash>0){
    poly(p,[[x-r*.65*flash,y],[x-3,y-3],[x,y-r*.6*flash],[x+3,y-3],[x+r*.65*flash,y],[x+3,y+3],[x,y+r*.4*flash],[x-3,y+3]],c[4],flash)
    stroke(p,[x-9*flash,y],[x+9*flash,y],1,c[5],flash)
  }
  for(const s of bits){const age=t-s.d*.1;if(age<=0||age>.65)continue;const u=age/.65,D=(.3+s.v*.7)*r*smooth(u),X=x+Math.cos(s.a)*D,Y=Math.min(5,y+Math.sin(s.a)*D*.8+age*age*15);const alpha=f*(1-u)**1.3
    stroke(p,[X-Math.cos(s.a)*(1+s.s*4),Y-Math.sin(s.a)*(1+s.s*4)],[X,Y],s.s>.8?1:.55,c[s.r>.8?5:s.r>.4?3:2],alpha)
  }
}
function bolt(p:Painter,A:XY,B:XY,t:number,c:readonly string[],a:number,salt:number,back:boolean){
  if(a<=0)return
  let prev=A
  const n=19
  for(let j=1;j<=n;j++){
    const u=j/n,w=Math.sin(Math.PI*u),k=Math.floor(t*22),dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1
    const off=(Math.sin(j*13.7+k*2.9+salt)*6+Math.sin(j*2.3+k*1.7)*3)*w
    const next:XY=[A[0]+dx*u-dy/len*off,A[1]+dy*u+dx/len*off]
    if(back){if(j%3===0)p.glow(...next,12,12,[76,151,255],a*.25)}else{
      stroke(p,prev,next,2.1,c[1],a*.8);stroke(p,prev,next,1.15,c[3],a);stroke(p,prev,next,.48,c[5],a)
      if(j%5===0){const branch:XY=[next[0]+Math.sin(j*2.2+salt)*15,next[1]+Math.cos(j*2.2+salt)*10];stroke(p,next,branch,.65,c[3],a*.7);stroke(p,branch,[branch[0]+4*Math.sin(j),branch[1]+6],.45,c[4],a*.5)}
    }prev=next
  }
}
const shadowKeys:readonly PoseKey[]=[[0,ready],[.27,ready],[.75,crouch],[1.05,crouch],[1.36,{...crouch,root:10}],[1.58,swing],[1.94,{...swing,root:18,hand:[18,-18],elbow:[12,-19]}],[2.5,{...ready,root:18}],[3.6,{...ready,root:18}]]
const thunderKeys:readonly PoseKey[]=[[0,ready],[.3,ready],[.88,raised],[1.52,raised],[1.72,{...ready,chest:[4,-28],hand:[22,-17],elbow:[12,-21]}],[2.4,ready],[4.4,ready]]
const holyKeys:readonly PoseKey[]=[[0,ready],[.35,guard],[1.0,guard],[1.8,{...guard,chest:[-5,-26],hand:[16,-23]}],[2.2,guard],[2.63,thrust],[2.86,thrust],[3.3,guard],[4.8,ready]]
const shadowSwing = (t: number) => ({
  hand: handAt(poseAt(shadowKeys, t)), angle: -2.3 + smooth((t - 1.39) / 0.19) * 2.45,
})
const shadowGrip = shadowSwing(1.58)
const shadowHit: Contact = {time:1.58,stop:0.085,at:weaponPoint(shadowGrip.hand,shadowGrip.angle,31),kind:'shadow',power:1.03,direction:[1,0.62]}
const thunderHit: Contact = {time:1.68,stop:0.09,at:[68,-24],kind:'shock',power:1.2,direction:[0.24,1]}
const returned: readonly Contact[] = [2.78,2.835,2.89].map((time, i) => ({
  time,stop:i === 0 ? 0.07 : 0,at:[68,-24],kind:'holy',power:0.56+i*0.15,direction:[1,0.12],
}))
function shadow(p:Painter,t:number,c:readonly string[],back:boolean,combat:boolean,a:number){
  const pose=poseAt(shadowKeys,t),hide=1-smooth((t-.85)/.18)+smooth((t-1.29)/.17),aa=a*sat(hide)
  const age=t-shadowHit.time,swingFade=fade(t,1.58,2.03)
  const {hand,angle}=shadowSwing(t)
  if(back){if(combat){drawTargetShadow(p,pose.root,aa);drawTargetShadow(p,68,a)}
    for(const [x,at] of [[-84,.86],[12,1.29]] as const){const u=(t-at)/.48;if(u<0||u>=1)continue;const f=Math.sin(Math.PI*u);p.glow(x,-24,24,40,[118,59,201],f*.37);for(const s of bits.slice(0,55)){const Y=-4-s.r*51-u*8,X=x+Math.sin(s.a+u*5)*(4+u*15)*s.v;pixel(p,X,Y,c[s.s>.8?4:1],f*(1-u)*.7)}}
    if(t>1.39&&t<2.03)p.glow(47,-24,40,29,[149,68,227],swingFade*.38)
  }else{
    if(combat){drawTrainingDummy(p,68,t,[shadowHit],a);drawCaster(p,pose,t,aa,w=>drawWeapon(w,'longsword',hand,angle,aa,31))}
    weaponTrace(p,shadowSwing,t,1.39,1.62,31,c,a,0.28)
    for(const s of bits.slice(0,38)){const u=(t-1.4-s.d*.2)/.48;if(u<=0||u>=1)continue;pixel(p,18+s.r*66, -22+Math.sin(s.a)*17-u*12,c[s.s>.7?4:2],Math.sin(Math.PI*u)*.8)}
  }
  impact(p,...shadowHit.at,age,c,back,28)
}
function thunder(p:Painter,t:number,c:readonly string[],back:boolean,combat:boolean,a:number){
  const pose=poseAt(thunderKeys,t),hand=handAt(pose),q=smooth((t-.42)/.55)*fade(t,1.48,1.78),age=t-1.68
  const angle=-1.30+smooth((t-1.48)/.25)*1.8, tip=weaponPoint(hand,angle,34)
  if(back){if(combat){drawTargetShadow(p,pose.root,a);drawTargetShadow(p,68,a)}if(q>0)p.glow(...tip,20,22,[74,151,255],q*.42)}
  else if(combat){drawTrainingDummy(p,68,t,[thunderHit],a);drawCaster(p,pose,t,a,w=>drawWeapon(w,'longsword',hand,angle,a))}
  if(q>0){for(let j=0;j<3;j++){const b=t*4+j*TAU/3;bolt(p,tip,[tip[0]+Math.cos(b)*19,tip[1]+Math.sin(b)*16],t,c,q*.72,j,back)}}
  if(age>=0&&age<.85){
    const charge=fade(age,0,.24)
    if(charge>0)bolt(p,tip,[52,-94],t,c,charge*.72,9,back)
    const f=fade(age,0,.85)*(.55+.45*Math.sin(age*56)**2)
    bolt(p,[52,-94],[68,-24],t,c,f,3,back)
    if(!back){for(let j=0;j<6;j++){const x=68+(j-2.5)*7;stroke(p,[68,-23],[x,1],.6,c[3],f*.5);stroke(p,[x,1],[x+(j<3?-12:12),4+Math.sin(j)*3],.65,c[4],f*.7)}}
    if(back)p.glow(68,-12,32,28,[82,175,255],f*.55)
  }
  impact(p,68,-22,age,c,back,34)
  if(!back&&age>.12&&age<1.6){for(const s of bits.slice(0,48)){const u=(age-.12-s.d*.36)/.75;if(u<0||u>1)continue;pixel(p,68+s.r*35*Math.cos(s.a),-3-u*(12+s.v*34),c[s.s>.8?4:2],Math.sin(Math.PI*u)*fade(age,.8,1.6))}}
}
function holy(p:Painter,t:number,c:readonly string[],back:boolean,combat:boolean,a:number){
  const pose=poseAt(holyKeys,t),hand=handAt(pose),x=-32,y=-27,form=smooth((t-.38)/.35)*fade(t,2.55,2.88)
  const hits=[1.05,1.46,1.87],returns=returned.map(hit=>hit.time),pulse=Math.max(...hits.map(h=>t>=h?Math.exp(-(t-h)*18):0))
  if(back){if(combat){drawTargetShadow(p,pose.root,a);drawTargetShadow(p,68,a)}if(form>0)p.glow(x,y,36,43,[255,190,69],form*(.23+pulse*.45))}
  else if(combat){drawCaster(p,pose,t,a);drawTrainingDummy(p,68,t,returned,a)}
  if(form>0){
    const r=28,ry=25
    // Semi-transparent hexagonal shield facets and a convex gold edge.
    if(!back){for(let j=0;j<6;j++){const b=j*TAU/6,bb=(j+1)*TAU/6;const A:XY=[x+Math.cos(b)*r*.48,y+Math.sin(b)*ry],B:XY=[x+Math.cos(bb)*r*.48,y+Math.sin(bb)*ry];poly(p,[[x-3,y],A,B],c[j%2?1:2],form*(.12+pulse*.32));stroke(p,A,B,1.3,c[2],form);stroke(p,A,B,.55,c[4],form);stroke(p,[x-3,y],A,.5,c[3],form*.62)}
      stroke(p,[x-5,y-9],[x-5,y+9],1,c[4],form*.85);stroke(p,[x-11,y-2],[x+1,y-2],1,c[4],form*.85)
      stroke(p,hand,[x-11,y],.65,c[4],form*.7)
    }
    for(const h of hits){const u=(t-(h-.36))/.36;if(u<0||u>1)continue;const X=68-(68-(x+12))*u,Y=-24+Math.sin(u*Math.PI)*(-7);if(back)p.glow(X,Y,12,10,[239,96,60],.45);else{stroke(p,[X+14,Y],[X,Y],1.7,'#a95035',1);stroke(p,[X+7,Y],[X,Y],.65,'#ffc397',1)}}
    for(const h of hits)impact(p,x+12,y,t-h,c,back,21)
  }
  // Stored charge is released as three rotating, tapered shield fragments.
  for(let i=0;i<3;i++){const u=(t-2.5-i*.055)/.28;if(u<0||u>1)continue;const X=x+100*u,Y=y+(i-1)*Math.sin(Math.PI*u)*23,b=u*4+i*TAU/3
    if(back)p.glow(X,Y,18,18,[255,199,75],.5)
    else{const R=9;poly(p,Array.from({length:6},(_,j)=>[X+Math.cos(b+j*TAU/6)*R,Y+Math.sin(b+j*TAU/6)*R] as XY),c[3],1);stroke(p,[X-18,Y],[X,Y],.9,c[4],.85);stroke(p,[X-3,Y-3],[X+4,Y+3],1,c[5],1)}
  }
  for(const h of returns)impact(p,68,-24,t-h,c,back,30)
}
export function makeArsenal(kind:'shadow'|'thunder'|'holy'):AuthoredEffect{
  const spec={shadow:{id:'shadow-assassination',name:'Shadow Assassination',category:'Shadow',frames:120,poster:48,palette:['#161022','#392052','#75469b','#bf78e7','#f1b9ff','#fff3ff'],draw:shadow},thunder:{id:'thunder-execution',name:'Thunder Execution',category:'Lightning',frames:144,poster:54,palette:['#0d1b3d','#294aa4','#437cdd','#72c7ff','#bdefff','#f6ffff'],draw:thunder},holy:{id:'divine-protection',name:'Divine Protection',category:'Holy',frames:150,poster:44,palette:['#332219','#765027','#bd863b','#f4be5c','#ffe6a0','#fffbed'],draw:holy}} as const
  const s=spec[kind],duration=s.frames/30
  const hits=kind==='shadow'?[shadowHit]:kind==='thunder'?[thunderHit]:returned
  return {id:s.id+'-vfx',name:s.name,category:s.category,tags:['Character Effects','Impacts'],
    description:({shadow:'A shadow dash vanishes into violet dust before a close-range sword strike.',thunder:'A raised sword channels electricity into a branching lightning execution.',holy:'A faceted holy barrier absorbs three incoming bolts before returning the stored energy.'}[kind]),
    size:[256,144],origin:[128,110],seed:916726,span:2,frames:s.frames,poster:s.poster,loop:false,palette:s.palette,
    characters:true,cameraShake:phase=>impactShake(phase*duration,hits),
    program:{draw(p,phase,layer,c,_seed,presentation){
      if(phase>=(s.frames-1)/s.frames)return
      const real=phase*duration,t=actionTime(real,hits)
      const a=smooth(real/.14)*fade(real,duration-.55,duration-.07)
      s.draw(p,t,c,layer==='back',presentation.characters===true,a)
    }},
  }
}
