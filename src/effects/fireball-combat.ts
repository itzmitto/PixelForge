import type { AuthoredEffect } from './catalog.ts'
import { actionTime, impactShake, pointMix } from '../engine/combat.ts'
import { ink, seeded } from '../engine/painter.ts'
import type { Painter, RGB } from '../engine/painter.ts'
import type { Point } from '../engine/pixels.ts'
import { drawCaster, handAt, poly, poseAt, stroke } from './combat-actor.ts'
import type { Pose, PoseKey } from './combat-actor.ts'
import { fade, smooth } from './combat-weapons.ts'
import { drawTargetShadow, drawTrainingDummy, sampleDummy } from './training-dummy.ts'
import type { Contact } from './training-dummy.ts'

const guard: Pose = {
  root: -70, hip: [0,-17], chest: [0,-30], elbow: [8,-23], hand: [12,-26], rear: [-7,-22],
  frontFoot: [9,-2], backFoot: [-9,-2],
}
const load: Pose = {
  ...guard, hip: [-4,-14], chest: [-6,-26], elbow: [-10,-27], hand: [-14,-32],
  rear: [7,-25], turn: 0.39, hipTurn: 0.23,
}
const release: Pose = {
  ...guard, root: -55, hip: [2,-15], chest: [9,-26], elbow: [17,-28], hand: [25,-24],
  rear: [-8,-23], frontFoot: [13,-2], backFoot: [-24,-2], turn: -0.37,
}
const recoil: Pose = { ...release, chest: [5,-29], hand: [22,-28], look: -0.11 }
const rest: Pose = { ...guard, root: -57 }
const keys: readonly PoseKey[] = [[0,guard],[0.2,guard],[0.68,load,{cadence:15}],
  [0.89,release,{curve:'accelerate',step:[5,0]}],[1.04,recoil],[1.5,rest,{step:[1,6]}],[2.5,rest]]
const hit: Contact = { time: 1.28, stop: 0.095, at: [52,-25], power: 1.16, kind: 'fire', direction: [1,0.28] }
const contacts = [hit]
const muzzle = handAt(release)
const throwTime = 0.89
const targetX = 64
const seed = 719755
const rng = seeded(seed)
const embers = Array.from({length: 44}, () => ({ a:rng()*Math.PI*2, r:rng(), speed:rng(), life:rng(), delay:rng() }))
const path = (u: number): Point => {
  const [x,y] = pointMix(muzzle,hit.at,u)
  return [x, y - 9 * Math.sin(Math.PI * u)]
}
const frames = 84
const duration = frames / 30

function flameMass(p: Painter, [x,y]: Point, radius: number, time: number, colors: readonly string[], opacity: number) {
  if (radius < 0.5 || opacity < 0.01) return
  const ramp = colors.map(ink)
  p.ellipse(x,y,radius*1.25,radius,(px,py,d) => {
    const wave = Math.sin((px-x)*0.86 + time*22) * Math.cos((py-y)*0.73 - time*11)
    const heat = 1 - d + wave * 0.18 - (x-px)/radius*0.13
    if (heat < 0.16) return
    const tone = heat > 0.82 ? 5 : heat > 0.67 ? 4 : heat > 0.49 ? 3 : heat > 0.31 ? 2 : 1
    p.plot(px,py,ramp[tone],opacity*(tone === 1 ? 0.72 : 1))
  })
}

export const fireball: AuthoredEffect = {
  id:'fireball', name:'Fireball', category:'Fire', tags:['Projectiles','Impacts','Character Effects'],
  description:'A coal ignites in the caster’s palm, then bursts into rising flames, embers and soot at impact.',
  size:[240,144], origin:[120,107], seed, span:2, frames, poster:40, loop:false, characters:true,
  palette:['#34222c','#73302b','#c84b27','#ff872d','#ffcc65','#fff6cb'],
  cameraShake: phase => impactShake(phase*duration,contacts),
  program: { draw(p, phase, layer, c, _seed, presentation) {
    if (phase >= (frames - 1) / frames) return
    const elapsed = phase * duration, t = actionTime(elapsed, contacts)
    const opacity = smooth(elapsed/0.15) * fade(elapsed, duration-0.42,duration-0.04)
    const pose = poseAt(keys,t), hand = handAt(pose)
    const u = (t-throwTime)/(hit.time-throwTime), age = t-hit.time
    const charge = smooth((t-0.26)/0.38) * Number(t<throwTime)
    const head = u < 0 ? hand : path(Math.min(1,u))
    const [r,g,b] = ink(c[3]), light: RGB = [r,g,b]
    const br = age>=0 && age<1.02 ? opacity * fade(age,0,1.02) : 0
    const flight = u >= 0 && u < 1

    if (layer === 'back') {
      if (presentation.characters) {
        drawTargetShadow(p,pose.root,opacity)
        drawTargetShadow(p,targetX+sampleDummy(t,contacts).slide,opacity)
      }
      if (charge > 0 || flight) p.glow(...head,20,19,light,opacity*(0.2+charge*0.26))
      if (br > 0) {
        p.glow(...hit.at,22+age*14,19+age*9,light,br*(1.06-age))
        for (let i=0;i<8;i++) {
          const s=embers[i], z=(age-s.delay*1.7)/0.86
          if (z<=0||z>=1) continue
          const x=hit.at[0]+(s.r-0.5)*(12+z*38), y=hit.at[1]+4-z*(12+24*s.speed)
          p.ellipse(x,y,4+10*z,5+9*z,(px,py,d)=>{
            if (d<0.76+Math.sin(px*0.83+py*1.37)*0.2) p.plot(px,py,ink(c[z<0.25?1:0]),br*Math.sin(z*Math.PI)*(1-d)*0.7)
          })
        }
      }
      return
    }

    if (presentation.characters) {
      drawTrainingDummy(p,targetX,t,contacts,opacity)
      drawCaster(p,pose,t,opacity)
    }
    if (charge > 0) {
      flameMass(p,hand,4.2 + charge*3,t,c,opacity*charge)
      for (let i=0;i<9;i++) {
        const s=embers[i], q=(t*2.7+s.r)%1
        const x=hand[0]+Math.cos(s.a)*q*12, y=hand[1]-q*14
        stroke(p,[x,y],[x-1,y+2],0.54,c[q>.65?2:4],opacity*charge*(1-q))
      }
    }
    if (flight) {
      const [x,y] = head, [tailX,tailY] = path(Math.max(0,u-0.42))
      const trail = x-tailX
      if (trail > 1) {
        const lift = Math.sin(t*23)*4
        poly(p,[[x+2,y-6],[x-trail*.29,y-9],[tailX,tailY+lift-3],[x-trail*.67,y-1],
          [tailX+4,tailY+9],[x-trail*.38,y+7],[x+3,y+6]],c[2],opacity*.76)
        poly(p,[[x+2,y-5],[x-trail*.32,y-5],[tailX+trail*.22,tailY+lift],[x-trail*.47,y+4],[x+4,y+3]],c[3],opacity*.86)
      }
      for (let i=7;i>=0;i--) {
        const q=u-i*0.039
        if(q<0) continue
        const [x,y]=path(q)
        flameMass(p,[x,y+Math.sin(i*1.7+t*16)*i*0.53],8.8-i*0.86,t+i*0.01,c,opacity*(1-i*0.098))
      }
    }
    if (br <= 0) return
    const [ix,iy]=hit.at
    for(let i=0;i<8;i++){
      const s=embers[i], z=(age-i*0.014)/(0.43+s.life*0.16)
      if(z<0||z>=1) continue
      const x=ix+Math.cos(s.a)*z*(8+s.speed*33),y=iy+Math.sin(s.a)*z*18-z*z*(9+s.speed*16)
      flameMass(p,[x,y],(7+s.r*8)*fade(z,0.28,1),t+s.a,c,br*(1-z)*0.91)
    }
    for(const s of embers){
      const z=age-s.delay*0.14, life=0.28+s.life*0.65
      if(z<=0||z>=life)continue
      const vx=Math.cos(s.a)*(17+s.speed*58), vy=-14+Math.sin(s.a)*36
      const x=ix+vx*z, y=Math.min(1,iy+vy*z+42*z*z)
      const tail: Point = [x-vx*0.044,y-(vy+84*z)*0.032]
      stroke(p,tail,[x,y],s.r>0.79?0.86:0.54,c[z/life<0.27?5:z/life<0.67?3:2],br*(1-z/life))
    }
  } },
}
