import type { AuthoredEffect } from './catalog.ts'
import { ink, seeded } from '../engine/painter.ts'
import { drawCaster, handAt, poly, stroke, poseAt } from './combat-actor.ts'
import type { Pose, PoseKey, PoseTiming } from './combat-actor.ts'
import { smooth, sat, pixel, fade, TAU, drawWeapon, weaponPoint, weaponTrace, weapons } from './combat-weapons.ts'
import type { XY } from './combat-weapons.ts'

import { actionTime, impactShake } from '../engine/combat.ts'
import { drawTrainingDummy, drawTargetShadow, sampleDummy } from './training-dummy.ts'
import type { Contact } from './training-dummy.ts'

type Key = readonly [number, Pose, number, PoseTiming?]
type Cut = {start:number;hit:number;end:number;stop:number;power:number}
type Style = 'riposte'|'cleaver'|'crosscut'|'combo'
type Spec = Pick<AuthoredEffect,'id'|'name'|'category'|'description'|'seed'|'frames'|'poster'|'palette'> & {style:Style;keys:readonly Key[];cuts:readonly Cut[];length:number}
export const guard:Pose={root:-58,hip:[0,-17],chest:[0,-30],elbow:[8,-23],hand:[13,-24],rear:[-7,-23],frontFoot:[9,-2],backFoot:[-8,-2]}
const mix=(a:number,b:number,q:number)=>a+(b-a)*q
function rgb(c: string): readonly [number, number, number] {
 const [r,g,b] = ink(c)
 return [r,g,b]
}

export function makeBlade(s: Spec): AuthoredEffect {
 const random = seeded(s.seed)
 const motes = Array.from({length: 46}, () => ({ a: random()*TAU, r: random(), v: random(), delay: random()*.08 }))
 const duration = s.frames/30
 const kind = s.style === 'cleaver' ? 'greatsword' : s.style === 'crosscut' ? 'dualSwords' : 'longsword'
 const target = 64
 const track: PoseKey[] = s.keys.map(([t, pose, , timing]) => [t, pose, timing])
 function sample(t: number) {
  let k = 0
  while (k < s.keys.length - 2 && t >= s.keys[k + 1][0]) k++
  const [ta,,aa] = s.keys[k], [tb,,ab] = s.keys[k+1]
  const angle = mix(aa, ab, smooth((t-ta)/(tb-ta)))
  const pose = poseAt(track, t), hand = handAt(pose)
  const grip = weaponPoint(hand, angle, weapons[kind].grip)
  return { pose: s.style === 'cleaver' ? { ...pose, rear: [grip[0] - Math.round(pose.root), grip[1]] as XY, rearDepth: 3.8 } : pose, hand, angle }
 }
 const offhand = s.style === 'crosscut' ? (t: number) => ({
  hand: handAt(poseAt(track, t), 1),
  angle: 1.91 - 2.21 * smooth((t - 1.19) / 0.39) - 0.26 * smooth((t - 1.64) / 0.31),
 }) : undefined
 const contacts: Contact[] = s.cuts.map(cut => {
  const { hand, angle } = sample(cut.hit)
  const p = weaponPoint(hand, angle, s.length), before = sample(cut.hit - .04)
  const q = weaponPoint(before.hand, before.angle, s.length)
  return { time: cut.hit, at: p, stop: cut.stop, power: cut.power, direction: [1, Math.max(-1, Math.min(1, (p[1]-q[1])/8))],
   kind: s.style === 'cleaver' ? 'fire' : s.style === 'combo' || s.style === 'riposte' ? 'holy' : 'blade',
   ground: s.style === 'cleaver' }
 })
 const targetHits = s.style === 'riposte' ? contacts.slice(1) : contacts
 return {id:s.id,name:s.name,category:s.category,description:s.description,seed:s.seed,frames:s.frames,poster:s.poster,
  palette:s.palette,size:[256,160],origin:[128,119],span:2,tags:['Melee','Impacts','Character Effects'],loop:false,
  characters:true,cameraShake:phase=>impactShake(phase*duration,contacts),
  program:{draw(p,phase,layer,c,_seed,presentation){
  if(phase>=(s.frames-1)/s.frames)return
  const raw=phase*duration,t=actionTime(raw,contacts),a=smooth(raw/.18)*fade(raw,duration-.5,duration-.04),{pose,hand,angle}=sample(t)
  const last=s.cuts[s.cuts.length-1],hit=targetHits.reduce((m,h)=>t>=h.time?Math.max(m,Math.exp(-(t-h.time)*11)*h.power):m,0)
  const charge=smooth((t-.18)/.5)*fade(t,last.hit,last.hit+.5),show=presentation.characters === true
  if(layer==='back'){
   if(show){drawTargetShadow(p,pose.root,a*.86);drawTargetShadow(p,target+sampleDummy(t,targetHits).slide,a)}
   if(hit>0)p.glow(target,-23,34,32,rgb(c[3]),a*hit*.43)
   if(s.style==='cleaver'&&t>=last.hit){const u=(t-last.hit)/.72;if(u<1){const r=8+u*42;p.glow(50,-1,r,10,rgb(c[2]),a*(1-u)*.5)}}
   if(s.style==='riposte'&&t>.2&&t<.84){const u=smooth((t-.2)/.64),tip=contacts[0].at,x=mix(59,tip[0],u);p.glow(x,tip[1],13,13,rgb(c[3]),a*.45)}
   return
  }
  if(show){
   drawTrainingDummy(p,target,t,targetHits,a)
   const off=offhand?.(t)
   drawCaster(p,pose,t,a,weapon=>drawWeapon(weapon,kind,hand,angle,a,s.length),
    off && (weapon=>drawWeapon(weapon,'dualSwords',off.hand,off.angle,a)))
  }
  if(charge>0){const midpoint=weaponPoint(hand,angle,s.length*.55);p.glow(...midpoint,16,15,rgb(c[3]),a*charge*.26)}
  if(s.style==='riposte'&&t>.2&&t<.84){const u=smooth((t-.2)/.64),[hx,y]=contacts[0].at,x=mix(59,hx,u);stroke(p,[x+17,y],[x,y],2.2,c[2],a);stroke(p,[x+8,y],[x,y],.95,c[5],a);poly(p,[[x-5,y],[x+2,y-3],[x+5,y],[x+2,y+3]],c[4],a)}
  for(const [i,cut] of s.cuts.entries()){
   weaponTrace(p,sample,t,cut.start,cut.end,s.length,c,a,s.style==='cleaver'?.33:.27)
   const dt=t-cut.hit;if(dt<0||dt>1.0)continue
   const [x,y]=contacts[i].at,flash=(1-sat(dt/.16))**2*a*cut.power
   if(flash>0){p.glow(x,y,21,21,rgb(c[4]),flash*.49);stroke(p,[x-9,y],[x+9,y],.8,c[5],flash);stroke(p,[x,y-8],[x,y+8],.8,c[5],flash);poly(p,[[x-4,y],[x,y-4],[x+4,y],[x,y+4]],c[5],flash)}
   for(const m of motes){const z=dt-m.delay,life=.35+m.r*.46;if(z<=0||z>=life)continue
    const vx=Math.cos(m.a)*(22+m.v*43)*cut.power,vy=-15-Math.abs(Math.sin(m.a))*42
    const xx=x+vx*z,yy=y+vy*z+85*z*z,op=a*(1-z/life)**1.4
    const Y=Math.min(2,yy);stroke(p,[xx-vx*.036,Y-Math.max(-2,Math.min(2,(vy+170*z)*.025))],[xx,Y],m.r>.83?1:.55,c[m.v>.55?4:2],op)
    if(m.r>.89)pixel(p,xx,Y,c[5],op)
   }
  }
  if(s.style==='cleaver'&&t>=last.hit){
   const d=t-last.hit
   for(let j=0;j<6;j++){const u=(d-j*.045)/.62;if(u<=0||u>=1)continue;const x=29+j*12,h=(15+14*Math.sin(j*1.9)**2)*Math.sin(Math.PI*u),f=a*(1-u)*.95
    poly(p,[[x-8,1],[x-4,-h*.65],[x+3,-h],[x+2,-h*.46],[x+8,1]],c[1],f)
    poly(p,[[x-4,1],[x,-h*.7],[x+2,-h*.35],[x+5,1]],c[3],f);stroke(p,[x-1,0],[x+1,-h*.55],.65,c[5],f);p.glow(x,-h*.45,14,16,rgb(c[3]),f*.25)
    const sootY=-h-u*17, drift=x+u*9
    p.ellipse(drift,sootY,4+u*7,3+u*9,(px,py,q)=>{
     if(q<.69+Math.sin(px*1.6+py*.9)*.22)p.plot(px,py,ink(c[0]),Math.sin(Math.PI*u)*(1-q)*.40*a)
    })
   }
  }
  if(s.style==='combo'&&t>=last.hit){
   const u=(t-last.hit)/.48
   if(u<1)for(let j=0;j<12;j++){
    const [x,y]=contacts[contacts.length-1].at
    const d=(j-5.5)*2.8, h=4+(j%4)*2+u*(8+j%3*3), f=a*(1-u)**1.8
    stroke(p,[x+d*.4,y+h],[x+d*(1+u),y-h],.58,c[j%3?3:5],f)
   }
  }
  if(offhand)weaponTrace(p,offhand,t,1.19,1.62,weapons.dualSwords.length,c,a*.63,.21)
 }}}
}
