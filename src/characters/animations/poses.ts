import type { Pose, PoseKey } from '../../effects/combat-actor.ts'

export const ready: Pose = {
  root: 0, hip: [0,-17], chest: [0,-30], elbow: [7,-21], hand: [12,-25],
  rear: [-7,-23], frontFoot: [7,-2], backFoot: [-7,-2],
}

export const pose = (changes: Partial<Pose> = {}): Pose => ({ ...ready, ...changes })
export const smoothKey = { cadence: 0, curve: 'smooth' } as const
export const settle = { cadence: 0, curve: 'decelerate' } as const
export const step = (front: number, back: number) => ({ cadence: 0, step: [front, back] } as const)
export const crouch = pose({ hip: [-2,-10], chest: [5,-23], hand: [15,-21], elbow: [9,-15], rear: [-8,-18], turn: -0.22, frontFoot: [10,-2], backFoot: [-9,-2] })
export const lift = (q: Pose, distance: number): Pose => {
  const up = ([x,y]: Pose['hand']): Pose['hand'] => [x,y-distance]
  return { ...q, hip: up(q.hip), chest: up(q.chest), hand: up(q.hand), elbow: up(q.elbow), rear: up(q.rear), frontFoot: up(q.frontFoot), backFoot: up(q.backFoot) }
}

export interface Clip {
  name: string
  duration: number
  loop: boolean
  keys: readonly PoseKey[]
  events: readonly { time: number; type: 'footstep' | 'cast' | 'release' | 'hit' | 'recovery' }[]
}

export function clip(name: string, duration: number, keys: Clip['keys'], events: Clip['events'] = [], loop = false): Clip {
  return { name, duration, keys: keys.map(([time, q, timing]) => [time * duration, q, timing ?? smoothKey]), loop, events: events.map(event => ({ ...event, time: event.time * duration })) }
}
