import { actionTime } from '../combat.ts'
import type { Hitstop } from '../combat.ts'
import type { Point } from '../pixels.ts'
import type { Status } from '../../characters/targets.ts'
import type { Spell } from '../../effects/repertoire/types.ts'
import { projectileCues } from '../../effects/repertoire/projectiles.ts'
import type { ClipId } from '../../characters/animations/catalog.ts'
import type { WeaponId } from '../../weapons/catalog.ts'
import type { Gear } from '../../weapons/geometry.ts'

export const poseRates = [12,15,24,30,60] as const
export type PoseRate = typeof poseRates[number]
export const sceneLayers = ['ground','back','character','weapon','target','front','light','trail'] as const
export type SceneLayer = typeof sceneLayers[number]

export interface Melee {
  id: string
  name: string
  description: string
  duration: number
  gear: WeaponId
  strikes: readonly Strike[]
  power: number
  airborne?: number
}

export type Strike = readonly [hit: number, wind: number, startAngle: number, contactAngle: number, endAngle: number, slide: number, hand?: 0 | 1]
export type Action = { spell: Spell } | { melee: Melee } | { clip: ClipId }

export interface Marker {
  type: 'preparation' | 'anticipation' | 'wind-up' | 'release' | 'active' | 'contact' | 'impact freeze' |
    'follow-through' | 'recovery' | 'idle' | 'footstep' | 'cast'
  time: number
  stop?: number
  power?: number
  at?: Point
  direction?: Point
  velocity?: number
}

export interface Hit extends Hitstop { power: number; velocity: number; status: Status; at: Point; direction: Point; ground: boolean }

export function wallTime(time: number, hits: readonly Hitstop[]) {
  return time + hits.filter(hit => hit.time < time - 1e-8).reduce((total,hit) => total + hit.stop,0)
}

export function timeline(action: Exclude<Action, { clip: ClipId }>, gear: Gear | undefined, at: Point, hitStop: number, rate: number) {
  const magic = 'spell' in action ? action.spell : undefined
  const melee = 'melee' in action ? action.melee : undefined
  const native = magic?.duration ?? melee!.duration * (0.77 + (gear?.weight ?? 1)*0.23)
  const span = native / rate
  const hitsAt = magic ? magic.hits : melee!.strikes.map(strike => strike[0])
  const triggers = magic ? [...new Set([magic.release,...magic.cues
    .filter(([draw,start, ,anchor])=>start>=magic.release && (anchor==='path'||anchor==='sky') && projectileCues.has(draw))
    .map(([,start])=>start)])] : melee!.strikes.map(([hit,wind]) => hit-wind*.32)
  const status: Status = magic?.status ?? gear?.element ?? 'physical'
  const ground = status === 'earth' || (gear?.grip === 'heavy' && !!melee?.strikes.some(strike => strike[3] > 0.59))
  const power = (magic?.power ?? melee!.power) * (magic ? 1 : (gear?.weight ?? 1))
  const travel = magic?.cues.filter(([draw, , , anchor])=>projectileCues.has(draw)&&(anchor==='path'||anchor==='sky'))
  const hits: Hit[] = hitsAt.map((hit,i) => {
    const cue = travel?.filter(([,start])=>start<hit).at(-1)
    const wind = melee?.strikes[i]
    const velocity = cue ? (cue[3]==='sky' ? 63 : Math.max(16,at[0]+34))/Math.max(.06,(cue[2]-cue[1])*span)
      : wind ? (gear?.length ?? 23) * Math.max(.25,Math.abs(wind[3]-wind[2])) / Math.max(.08,wind[1]*span)
      : 0
    const direction:Point = cue?.[3]==='sky' ? [.26,1] : ground ? [.8,.68]
      : wind ? [1,Math.max(-.55,Math.min(.6,Math.sin(wind[3]-wind[2])*.81))] : [1,status==='wind' ? -.29 : .14]
    return {
      time:hit*span,stop:Math.min(.25,(i ? .037 : .069)*power*hitStop)/rate,power,status,velocity,direction,
      at:ground?[at[0],-2]:at,ground,
    }
  })
  const duration = span + hits.reduce((sum,hit) => sum + hit.stop,0)
  const timed = (type: Marker['type'], progress: number): Marker => ({ type, time: wallTime(progress*span,hits) })
  const wind = magic ? magic.release*.59 : Math.max(.07, melee!.strikes[0][0] - melee!.strikes[0][1])
  const last = hitsAt.at(-1) ?? triggers.at(-1)!
  const markers: Marker[] = [
    timed('preparation',0), timed('anticipation',wind*.55), timed('wind-up',wind),
    ...magic ? [timed('cast',magic.release*.48)] : [],
    ...triggers.flatMap(f => [timed('release',f),timed('active',f+.021)]),
    ...hits.flatMap(hit => {
      const time = wallTime(hit.time,hits)
      return [{ type: 'contact' as const, time, power: hit.power, stop: hit.stop, at: hit.at, direction:hit.direction, velocity:hit.velocity },
        ...hit.stop ? [{ type: 'impact freeze' as const, time, stop: hit.stop }] : []]
    }),
    ...melee ? hitsAt.map(hit=>timed('footstep',Math.max(0,hit-.022))) : [],
    timed('follow-through',last+.055), timed('recovery',last+(1-last)*.4), timed('idle',.965),
  ].sort((a,b) => a.time-b.time)
  return { span, duration, markers, hits, progress: (wall: number) => actionTime(wall,hits)/span }
}
