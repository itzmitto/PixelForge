import type { Point } from './pixels.ts'
import { clamp, mix } from './shapes.ts'

export type Vec3 = readonly [number, number, number]
export const add3 = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub3 = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const scale3 = (a: Vec3, n: number): Vec3 => [a[0] * n, a[1] * n, a[2] * n]
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const yaw = (a: Vec3, angle: number): Vec3 => {
  const c = Math.cos(angle), s = Math.sin(angle)
  return [a[0] * c + a[2] * s, a[1], a[2] * c - a[0] * s]
}

export function link(start: Vec3, toward: Vec3, length: number): Vec3 {
  const d = sub3(toward, start), magnitude = Math.hypot(...d)
  return add3(start, magnitude ? scale3(d, length / magnitude) : [0, -length, 0])
}

export function solveLimb(start: Vec3, target: Vec3, pole: Vec3, upper: number, lower: number) {
  const delta = sub3(target, start), reach = Math.hypot(...delta)
  const axis: Vec3 = reach ? scale3(delta, 1 / reach) : [0, 1, 0]
  const distance = Math.min(upper + lower - 0.06, Math.max(Math.abs(upper - lower) + 1.2, reach))
  let perpendicular = sub3(pole, scale3(axis, dot(pole, axis)))
  if (Math.hypot(...perpendicular) < 0.001) {
    const fallback: Vec3 = Math.abs(axis[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]
    perpendicular = sub3(fallback, scale3(axis, dot(fallback, axis)))
  }
  const along = (upper * upper - lower * lower + distance * distance) / (2 * distance)
  const bend = Math.sqrt(Math.max(0, upper * upper - along * along))
  return {
    start,
    joint: add3(add3(start, scale3(axis, along)), scale3(perpendicular, bend / Math.hypot(...perpendicular))),
    end: distance === reach ? target : add3(start, scale3(axis, distance)),
  }
}

export type Curve = 'smooth' | 'linear' | 'accelerate' | 'decelerate' | 'hold'
export function ease(t: number, curve: Curve = 'smooth') {
  const u = clamp(t)
  switch (curve) {
    case 'linear': return u
    case 'accelerate': return u * u
    case 'decelerate': return 1 - (1 - u) ** 3
    case 'hold': return Number(u === 1)
    default: return u * u * (3 - 2 * u)
  }
}

export function pointMix(a: Point, b: Point, t: number): Point {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t)]
}

export interface Hitstop { time: number; stop: number }

export function actionTime(elapsed: number, contacts: readonly Hitstop[]) {
  let delay = 0
  for (const { time, stop } of contacts) {
    const start = time + delay
    if (elapsed < start) break
    if (elapsed < start + stop) return time
    delay += stop
  }
  return elapsed - delay
}

export function impactShake(elapsed: number, contacts: readonly (Hitstop & { power: number })[]): Point {
  let delay = 0
  let x = 0, y = 0
  for (const { time, stop, power } of contacts) {
    const age = elapsed - time - delay
    if (age >= 0 && age < 0.22) {
      const amount = power * (1 - age / 0.22) ** 2
      x += Math.cos(age * 56) * amount * 3
      y += Math.sin(age * 71) * amount * 2
    }
    delay += stop
  }
  return [Math.round(x), Math.round(y)]
}
