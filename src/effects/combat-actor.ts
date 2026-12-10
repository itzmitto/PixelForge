import { renderKnight, solveKnight } from './combat-knight-rig.ts'
import { ink } from '../engine/painter.ts'
import type { Painter } from '../engine/painter.ts'
import { ease, pointMix } from '../engine/combat.ts'
import type { Curve } from '../engine/combat.ts'
import type { Body } from '../characters/armor.ts'
import type { CharacterView } from '../characters/knights.ts'
import { clamp, mix } from '../engine/shapes.ts'

type XY = readonly [number, number]
export type Pose = {
  root: number; hip: XY; chest: XY; elbow: XY; hand: XY; rear: XY; frontFoot: XY; backFoot: XY
  build?: Body; view?: CharacterView; cloth?: XY
  turn?: number; hipTurn?: number; look?: number; rearDepth?: number; roll?: number
}
export type PoseTiming = {
  curve?: Curve
  step?: readonly [front: number, back: number]
  cadence?: 0 | 12 | 15 | 24 | 30 | 60
}
export type PoseKey = readonly [number, Pose, PoseTiming?]

export function poseAt(keys: readonly PoseKey[], t: number): Pose {
  if (t <= keys[0][0]) return keys[0][1]
  const end = keys[keys.length - 1]
  if (t >= end[0]) return end[1]
  let i = 0
  while (t >= keys[i + 1][0]) i++
  const [a, A] = keys[i], [b, B, timing] = keys[i + 1]
  const cadence = timing?.cadence ?? 30
  const local = t - a
  const cel = cadence ? Math.floor(local * cadence + 1e-8) / cadence : local
  const u = ease(cel / (b - a), timing?.curve)
  const q = ease(local / (b - a), timing?.curve)
  const root = mix(A.root, B.root, q)
  const foot = (from: XY, to: XY, step = 0): XY => [
    mix(A.root + from[0], B.root + to[0], q) - root,
    mix(from[1], to[1], q) - Math.sin(Math.PI * q) * step,
  ]
  return {
    root, build:B.build ?? A.build, view:B.view ?? A.view,
    cloth:pointMix(A.cloth ?? [0,0],B.cloth ?? [0,0],u), hip: pointMix(A.hip, B.hip, u), chest: pointMix(A.chest, B.chest, u),
    elbow: pointMix(A.elbow, B.elbow, u), hand: pointMix(A.hand, B.hand, u), rear: pointMix(A.rear, B.rear, u),
    frontFoot: foot(A.frontFoot, B.frontFoot, timing?.step?.[0]),
    backFoot: foot(A.backFoot, B.backFoot, timing?.step?.[1]),
    turn: mix(A.turn ?? 0, B.turn ?? 0, u), hipTurn: mix(A.hipTurn ?? 0, B.hipTurn ?? 0, u),
    roll: mix(A.roll ?? 0, B.roll ?? 0, u), look: mix(A.look ?? 0, B.look ?? 0, u), rearDepth: mix(A.rearDepth ?? -4, B.rearDepth ?? -4, u),
  }
}
export function poly(p:Painter, pts:readonly XY[], color:string, alpha=1){
  if(alpha<=0)return
  const minY=Math.ceil(Math.min(...pts.map(v=>v[1]))),maxY=Math.floor(Math.max(...pts.map(v=>v[1])))
  const col=ink(color)
  for(let y=minY;y<=maxY;y++){
    const cuts:number[]=[]
    for(let i=0;i<pts.length;i++){
      const a=pts[i],b=pts[(i+1)%pts.length]
      if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))cuts.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))
    }
    cuts.sort((a,b)=>a-b)
    for(let i=0;i+1<cuts.length;i+=2)for(let x=Math.ceil(cuts[i]);x<cuts[i+1];x++)p.plot(x,y,col,alpha)
  }
}
export function stroke(p:Painter,a:XY,b:XY,r:number,color:string,alpha=1){
  if(alpha<=0||r<=0)return
  const dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy
  const c=ink(color)
  for(let y=Math.ceil(Math.min(a[1],b[1])-r);y<=Math.floor(Math.max(a[1],b[1])+r);y++)for(let x=Math.ceil(Math.min(a[0],b[0])-r);x<=Math.floor(Math.max(a[0],b[0])+r);x++){
    const t=d?clamp(((x-a[0])*dx+(y-a[1])*dy)/d):0
    if((x-a[0]-dx*t)**2+(y-a[1]-dy*t)**2<=r*r)p.plot(x,y,c,alpha)
  }
}
export function handAt(pose: Pose, side: 0 | 1 = 0): XY {
  const { root, arms } = solveKnight(pose)
  const arm = arms[side]
  return [root + arm.end[0], arm.end[1]]
}

export function drawCaster(p: Painter, pose: Pose, time: number, opacity: number, weapon?: (p: Painter) => void, offhand?: (p: Painter) => void) {
  renderKnight(p, pose, time, opacity, weapon, offhand)
}
