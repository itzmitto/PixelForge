import { poseAt, handAt } from '../../effects/combat-actor.ts'
import type { Pose, PoseKey } from '../../effects/combat-actor.ts'
import { getArmor } from '../../characters/armor.ts'
import type { CharacterArmor } from '../../characters/armor.ts'
import type { CharacterView } from '../../characters/knights.ts'
import { solveKnight, viewAngle } from '../../effects/combat-knight-rig.ts'
import { weaponPoint } from '../../effects/combat-weapons.ts'
import { crouch, lift, pose, ready, settle, smoothKey, step } from '../../characters/animations/poses.ts'
import { aim, chant, drawn, extended, gather } from '../../characters/animations/offense.ts'
import { prone } from '../../characters/animations/defense.ts'
import { animations } from '../../characters/animations/catalog.ts'
import { ease, pointMix } from '../combat.ts'
import { clamp, mix } from '../shapes.ts'
import type { Gear } from '../../weapons/geometry.ts'
import type { Point } from '../pixels.ts'
import type { Action, PoseRate, Strike } from './timeline.ts'

export interface StagedPose {
  body: Pose
  angle: number
  offAngle: number
  main: Point
  off: Point
  tip: Point
  offTip: Point
  draw: number
  shield: boolean
  projection: number
}

export function weaponMotion(gear: Gear, action: Action, target: Point) {
  const grip = gear.grip
  if ('melee' in action) {
    if (grip === 'bow') return action.melee.strikes.map(([hit,wind,,,,slide]): Strike => [hit,wind,0.07,-0.05,0.06,slide])
    if (grip === 'cast') return action.melee.strikes.map(([hit,wind,,,,slide]): Strike => [hit,wind,-2.14,-0.09,0.47,slide])
    return action.melee.strikes.map(([hit,wind,start,impact,end,slide,hand]): Strike => [
      hit,wind,grip === 'thrust' ? start*.43 : start,
      grip === 'thrust' ? impact*.35 : impact,end,slide,grip === 'dual' ? hand : 0,
    ])
  }
  if ('spell' in action && (action.spell.style === 'sweep' || action.spell.style === 'rush')) {
    return action.spell.hits.map((hit): Strike => [hit, .32, -2.6, Math.atan2(target[1]+24,38), .98, action.spell.style === 'rush' ? 23 : 8])
  }
  return []
}

export function preparePose(action: Action, gear: Gear | undefined, target: Point, stageX = 0, stageY = 0, armor: CharacterArmor = getArmor(), view?: CharacterView, wind = 0) {
  let keys: PoseKey[]
  let rotation: readonly (readonly [number, number])[]
  const swings = gear ? weaponMotion(gear, action, target) : []
  const isBow = gear?.grip === 'bow'
  let bowRelease = -1
  let shield = false
  let base = -58
  const build = armor.body
  const projection = Math.max(.29,Math.cos(viewAngle(view)))
  const ceremonial = armor.garment==='robe' && ('spell' in action ? ['staff','twohand','onehand','ward'].includes(action.spell.style ?? 'onehand') :
    'clip' in action && ['staff','onehand','twohand'].includes(action.clip))
  const strikePoint: Point = gear?.contact ?? [gear?.length ?? 0,0]
  if ('clip' in action) {
    const clip = animations[action.clip]
    const guards = ['blocking','parrying'].includes(action.clip)
    shield = guards
    base = -38
    keys = clip.keys.map(([t,q,timing])=>[t/clip.duration,q,timing])
    const holdMotion = (() => {
      switch (action.clip) {
        case 'sword': return [[0,-.55],[.38,-2.47],[.52,.04],[.7,1.39],[1,-.55]] as const
        case 'heavy': return [[0,-.76],[.42,-2.31],[.59,.77],[.77,1.03],[1,-.76]] as const
        case 'thrust': return [[0,-.38],[.37,-.3],[.54,-.05],[.7,.1],[1,-.38]] as const
        case 'dual': return [[0,-.6],[.24,-2.39],[.39,.11],[.55,1.14],[.64,.45],[1,-.6]] as const
        case 'bow': return [[0,.31],[.36,-.03],[.64,-.03],[1,.31]] as const
        case 'staff': case 'onehand': case 'twohand':
          return [[0,-1.03],[.49,-1.76],[.63,-.19],[1,-1.03]] as const
        case 'parrying': return [[0,-.72],[.23,-1.57],[.36,-2.53],[.64,-1.59],[1,-.72]] as const
        case 'victory': return [[0,-.62],[.43,-1.66],[.82,-1.55],[1,-.62]] as const
        default: return [[0,-.62],[.5,-.74],[1,-.62]] as const
      }
    })()
    rotation = holdMotion
    if (action.clip === 'bow') bowRelease = .59
  } else if (swings.length && gear) {
    keys = [[0,ready]]
    const turns: [number,number][] = [[0,-.68]]
    const gravity = 'melee' in action ? action.melee.airborne ?? 0 : 0
    const ranged = gear.grip === 'bow' || gear.grip === 'cast'
    if ('melee' in action && !ranged) base = Math.max(-65, Math.min(20, target[0] - gear.length - 40))
    base += stageX
    if (isBow) bowRelease = swings[0][0] - swings[0][1]*.32
    for (const [i,[hit,wind,start,contact,end,slide,hand]] of swings.entries()) {
      const opening = Math.max(i ? swings[i-1][0]+.048 : .055, hit-wind*Math.min(1.52,.83+gear.weight*.17+(build.mass-1)*.19))
      const release = Math.max(opening+.013,hit-wind*.32)
      const offhand = hand === 1
      const startPose = gravity ? lift(drawn, gravity*.54) : drawn
      const impact = gravity ? lift(extended,gravity*.53) : extended
      const next = swings[i+1]
      const nextOpening = next ? Math.max(hit+.048,next[0]-next[1]) : .963
      const slashEnd = hit + Math.min(.069,(nextOpening-hit)*.57)
      const finish = hit + Math.min(.117,(nextOpening-hit)*.89)
      const offset = Math.min(20,slide)
      const windPose = ranged ? (isBow ? aim : chant) : startPose
      const point = weaponPoint([0,0],contact,...strikePoint)
      const ground = gear.grip === 'heavy' && contact > .59
      const yy = Math.max(-41,Math.min(-14,(ground ? -1 : target[1])-point[1]))
      const hitBody = ranged ? aim : offhand ? pose({ ...impact,rear: [18,yy],rearDepth: 6,hand: [6,-19] })
        : pose({ ...impact,hand: [21,yy],elbow: [12,yy+4] })
      const handLocal = handAt({...hitBody,build,turn:.24+gear.weight*.09,hipTurn:.24,look:-.12},offhand ? 1 : 0)
      const tip = weaponPoint(handLocal,contact,...strikePoint)
      const root = ranged ? offset*.46 : Math.max(0,Math.min(96,target[0]-base-tip[0]-1))
      keys.push([opening,{ ...windPose,turn:-.23-gear.weight*.1,hipTurn:-.12,look:.13,root: i ? Math.max(0,root-9) : offset*.18 },smoothKey],
        [release,{ ...windPose,root: i ? Math.max(0,root-6) : offset*.38 },smoothKey],
        [hit,{ ...hitBody,root,turn:.24+gear.weight*.09,hipTurn:.24,look:-.12 },step(3,0)],
        [slashEnd,{ ...impact,turn:.36,hipTurn:.24,look:-.08,root: root + (ranged ? 3 : 5),hand: [17,-17],rear: [12,-19],rearDepth: offhand ? 6 : -4 },settle],
        [finish,{ ...crouch,root: root+6 },smoothKey])
      turns.push([opening,start],[release,start+.05],[hit,contact],[slashEnd,end],[finish,end-.23])
    }
    keys.push([.975,ready,step(2,2)],[1,ready])
    turns.push([.975,-.68],[1,-.68])
    rotation = turns
  } else {
    const { spell } = action as { spell: import('../../effects/repertoire/types.ts').Spell }
    const release = spell.release
    const style = spell.style ?? 'onehand'
    const first = style === 'ward' ? crouch : gather
    const wind = style === 'staff' || style === 'twohand' ? chant : drawn
    const active = style === 'ward' ? pose({ ...aim,hand: [16,-26],rear: [15,-27],rearDepth: 6 }) : style === 'twohand'
      ? pose({ ...aim,rear: [16,-27],rearDepth: 6 }) : aim
    const recovery = Math.min(.88,Math.max(release+.13,(spell.hits.at(-1) ?? release)+.06))
    if (style === 'blink') {
      keys = [[0,ready],[release*.73,crouch],[release,crouch,{ cadence:0,curve:'hold' }],
        [release+.035,{ ...crouch,root:58 },{ cadence:0,curve:'hold' }],
        [.69,{ ...aim, root:58 },settle],[1,{ ...ready,root:58 }]]
    } else if (style === 'revive') {
      keys = [[0,prone],[release*.8,prone],[release+.07,{ ...crouch,roll:-.72,hand:[11,-9] },settle],
        [release+.19,crouch],[.75,chant],[.97,ready,settle],[1,ready]]
    } else if (style === 'stomp'||style === 'pound') {
      const leap = style === 'pound'
      const loaded = pose({ ...crouch,root:-3,chest:[-3,-23],frontFoot:[5,-7] })
      const strike = pose({ ...crouch,root:leap?13:6,chest:[4,-23],hand:[15,-8],rear:[10,-9],frontFoot:[12,-2] })
      const raised = leap ? lift(chant,32) : pose({ ...aim,hip:[-2,-14],frontFoot:[9,-15],chest:[-3,-25] })
      keys = [[0,ready],[release*.57,loaded],[release-.06,raised,smoothKey],
        [release,strike,settle],[recovery,{ ...crouch,root:6 },smoothKey],[1,ready]]
    } else if (style === 'recoil') {
      const shots = spell.hits.map((hit,i)=>i===0?release:hit-.043)
      keys = [[0,ready],[release*.6,{ ...aim,root:-1 },smoothKey]]
      for(const [i,fire] of shots.entries()){
        const next=shots[i+1]??.92
        const large=gear?.weight && gear.weight>1.3
        const q=large ? pose({ ...crouch,chest:[0,-23],hand:[17,-29],rear:[5,-26],rearDepth:6 }) : aim
        keys.push([fire,q,settle],[fire+Math.min(.035,(next-fire)*.21),{...q,root:large?-10:-4,hand:[12,q.hand[1]-7],look:-.22},settle],
          [fire+(next-fire)*.75,{...q,root:large?-7:-1 },smoothKey])
      }
      keys.push([1,ready,settle])
    } else {
      keys = [[0,ready],[release*.48,first,smoothKey],[release*.82,wind,smoothKey],[release,active,settle],
        [recovery,{ ...crouch, root: style === 'rush' ? 29 : 3 },smoothKey],[.97,ready,step(2,0)],[1,ready]]
    }
    rotation = [[0,-.72],[release*.78,-1.76],[release,gear?.grip === 'cast' ? -.64 : -.08],[recovery,-.93],[1,-.72]]
    if (style === 'recoil') {
      const shots = spell.hits.map((hit,i)=>i===0?release:hit-.043)
      rotation = [[0,-.55],...shots.flatMap((fire,i): [number,number][]=>[
        [fire,0],[fire+Math.min(.036,((shots[i+1]??.92)-fire)*.24),gear?.weight && gear.weight>1.3?-.33:-.71],
        [fire+((shots[i+1]??.92)-fire)*.79,.02],
      ]),[1,-.55]]
    }
    if (isBow) bowRelease = release
  }
  return (progress: number, actionSeconds: number, cadence: PoseRate, smooth: boolean): StagedPose => {
    const u = clamp(smooth ? progress : Math.floor(progress*actionSeconds*cadence+1e-8)/(actionSeconds*cadence))
    const body = poseAt(keys,u)
    const next = rotation.findIndex(([time]) => time > u)
    const angleAt = (i: number) => rotation[i][1]
    const angle = next <= 0 ? angleAt(rotation.length-1)
      : mix(angleAt(next-1),angleAt(next),ease((u-rotation[next-1][0])/(rotation[next][0]-rotation[next-1][0]),'smooth'))
    const moving = !!swings.length && gear?.grip!=='bow' && gear?.grip!=='cast'
    const plant = moving && body.backFoot[1]>-3 ? Math.min(7,Math.max(0,body.root*.44)) : 0
    const loop = 'clip' in action && animations[action.clip].loop
    const inPast = (age: number) => poseAt(keys,loop ? (u-age+1)%1 : Math.max(0,u-age))
    const recent = inPast(Math.min(.13,.065/actionSeconds))
    const earlier = inPast(Math.min(.19,.132/actionSeconds))
    const sway = (q: Pose) => q.root+q.chest[0]*.78+(q.turn ?? 0)*8+(q.roll ?? 0)*3
    // Delayed samples give deterministic inertia under playback, scrubbing, and export.
    const velocity = sway(body)-sway(recent)
    const acceleration = velocity-(sway(recent)-sway(earlier))
    const wake = Math.max(-13,Math.min(11,-velocity*.61-acceleration*.46+wind*.036))
    const lift = Math.max(-4,Math.min(8,(body.hip[1]-recent.hip[1])*.85+(recent.hip[1]-earlier.hip[1])*.34))
    let q: Pose = { ...body,build,cloth:[wake,lift],root:body.root+base+(swings.length ? 0 : stageX),
      backFoot:[body.backFoot[0]-plant,body.backFoot[1]] as Point }
    if (ceremonial) {
      const flourish=Math.sin(u*Math.PI)**2
      q={ ...q,hand:[q.hand[0]+flourish*.9,q.hand[1]-flourish*1.6],rear:[q.rear[0]+flourish*2.7,q.rear[1]-flourish*2.2],
        look:(q.look ?? 0)-flourish*.11,cloth:[wake+flourish*2,lift+flourish] }
    }
    if (stageY) q = { ...q, hip:[q.hip[0],q.hip[1]+stageY],chest:[q.chest[0],q.chest[1]+stageY],hand:[q.hand[0],q.hand[1]+stageY],
      elbow:[q.elbow[0],q.elbow[1]+stageY],rear:[q.rear[0],q.rear[1]+stageY],frontFoot:[q.frontFoot[0],q.frontFoot[1]+stageY],backFoot:[q.backFoot[0],q.backFoot[1]+stageY] }
    const rawMain = handAt(q)
    const bowDraw = bowRelease >= 0 ? ease((u-(bowRelease-.24))/.24) * (1-ease((u-bowRelease)/.055)) : 0
    const grip = gear?.rear ?? 0
    if (grip) {
      const off = weaponPoint(rawMain,angle,isBow ? -2 - bowDraw*15 : grip)
      const reach = build.height*build.arms, chest = solveKnight(q).chest
      const rear = [q.chest[0]+(off[0]-Math.round(q.root)-q.chest[0])/Math.sqrt(reach),
        q.chest[1]+(off[1]-chest[1])/reach] as Point
      q = { ...q, rear:pointMix(q.rear,rear,isBow ? .72+bowDraw*.28 : 1),rearDepth:4.8 }
    }
    q = { ...q,view }
    const main = handAt(q),off = handAt(q,1)
    const offStrike = gear?.grip === 'dual' && swings.some(([hit,wind,,,,,hand]) => hand === 1 && u >= hit-wind*.32 && u <= hit+.1)
    const offAngle = offStrike ? angle : gear?.grip === 'dual' ? -1.02 - angle*.86 : angle
    const mainAngle = offStrike ? -1.02-angle*.86 : angle
    return { body:q, angle: mainAngle, offAngle, main, off, tip:weaponPoint(main,mainAngle,...strikePoint,projection),offTip:weaponPoint(off,offAngle,...strikePoint,projection),draw:bowDraw,shield,projection }
  }
}

export interface PoseBlend { from: StagedPose; progress: number }

export function blendStaged(from: StagedPose, to: StagedPose, progress: number): StagedPose {
  const u=clamp(progress)
  if (u===0)return from
  if (u===1)return to
  const rotate=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
  const target={...to.body,roll:(from.body.roll??0)+rotate(from.body.roll??0,to.body.roll??0)}
  const body=poseAt([[0,from.body],[1,target,smoothKey]],u)
  const amount=ease(u)
  const angle=from.angle+rotate(from.angle,to.angle)*amount
  const offAngle=from.offAngle+rotate(from.offAngle,to.offAngle)*amount
  const main=handAt(body),off=handAt(body,1)
  const tip=(a:Point,b:Point,grip:Point,next:Point,oldAngle:number,newAngle:number,output:number)=>{
    const ax=a[0]-grip[0],ay=a[1]-grip[1],bx=b[0]-next[0],by=b[1]-next[1]
    const x=mix(ax*Math.cos(oldAngle)+ay*Math.sin(oldAngle),bx*Math.cos(newAngle)+by*Math.sin(newAngle),amount)
    const y=mix(ay*Math.cos(oldAngle)-ax*Math.sin(oldAngle),by*Math.cos(newAngle)-bx*Math.sin(newAngle),amount)
    return [x*Math.cos(output)-y*Math.sin(output),x*Math.sin(output)+y*Math.cos(output)] as Point
  }
  const mainTip=tip(from.tip,to.tip,from.main,to.main,from.angle,to.angle,angle)
  const offTip=tip(from.offTip,to.offTip,from.off,to.off,from.offAngle,to.offAngle,offAngle)
  return { body,main,off,angle,offAngle,projection:mix(from.projection,to.projection,amount),draw:mix(from.draw,to.draw,amount),shield:amount<.5?from.shield:to.shield,
    tip:[main[0]+mainTip[0],main[1]+mainTip[1]],offTip:[off[0]+offTip[0],off[1]+offTip[1]] }
}
