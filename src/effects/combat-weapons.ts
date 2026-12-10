import type { Painter } from '../engine/painter.ts'
import { ink } from '../engine/painter.ts'
import { poly, stroke } from './combat-actor.ts'
export type XY=readonly [number,number]
export const sat=(n:number)=>Math.max(0,Math.min(1,n))
export const smooth=(n:number)=>{const u=sat(n);return u*u*(3-2*u)}
export const fade=(t:number,a:number,b:number)=>1-smooth((t-a)/(b-a))
export const TAU=Math.PI*2
export function pixel(p:Painter,x:number,y:number,c:string,a=1){if(a>0)p.plot(Math.round(x),Math.round(y),ink(c),sat(a))}
export function weaponPoint(hand: XY, angle: number, x: number, y = 0, projection = 1): XY {
  const c = Math.cos(angle), s = Math.sin(angle)
  return [hand[0] + (x * c - y * s)*projection, hand[1] + x * s + y * c]
}

type Shape = { points: readonly XY[]; color: string }
type Weapon = {
  length: number; grip: number; width: number; weight: number; release: number; impact: number
  trajectory: 'edge' | 'thrust' | 'crush' | 'shot' | 'cast'
  reach?: XY
  shapes: readonly Shape[]
}

const black = '#20212d', grip = '#563b35', gilt = '#d7ab68', oak = '#ba8656', silver = '#dce4df', steel = '#8198a6', low = '#425a6c'
const shape = (color: string, ...points: XY[]): Shape => ({ points, color })
const bevel = (outline: readonly XY[], light: readonly XY[], dark: readonly XY[]) => [
  shape(black, ...outline), shape(silver, ...light), shape(steel, ...dark),
]
const shaft = (left: number, right: number) => [
  shape(black, [left,-2],[right,-2],[right,2],[left,2]),
  shape(oak, [left+1,-1],[right-1,-1],[right-1,0],[left+1,1]),
  shape(grip, [-5,-1],[4,-1],[4,2],[-5,2]),
]
const swordShapes = (length: number, width: number) => [
  ...shaft(-8, 8),
  shape(grip, [1,-width-2],[4,-width-2],[8,-1],[8,1],[4,width+2],[1,width+2]),
  shape(gilt, [2,-width-1],[4,-width-1],[5,1],[3,width+1],[2,width+1]),
  ...bevel([[5,-width],[length-8,-width+0.7],[length,0],[length-8,width-0.7],[5,width]],
    [[7,-width+1],[length-8,-width+1.6],[length-2,0],[7,0]],
    [[7,0],[length-2,0],[length-8,width-1.6],[7,width-1]]),
]

export const weapons = {
  longsword: { length: 34, width: 3.8, grip: -4, weight: 1.2, release: 0.22, impact: 0.9, trajectory: 'edge', shapes: swordShapes(34, 3.8) },
  greatsword: { length: 49, width: 5.7, grip: -9, weight: 2.4, release: 0.30, impact: 1.28, trajectory: 'edge', shapes: swordShapes(49, 5.7) },
  dualSwords: { length: 26, width: 3, grip: 0, weight: 0.89, release: 0.16, impact: 0.76, trajectory: 'edge', shapes: swordShapes(26, 3) },
  dagger: { length: 17, width: 2.8, grip: 0, weight: 0.47, release: 0.11, impact: 0.55, trajectory: 'thrust', shapes: swordShapes(17, 2.8) },
  spear: { length: 42, width: 4, grip: -12, weight: 1.5, release: 0.42, impact: 0.92, trajectory: 'thrust', shapes: [
    ...shaft(-18,34), ...bevel([[30,0],[33,-4],[42,0],[33,4]], [[31,0],[33,-3],[40,0]], [[31,0],[40,0],[33,3]]),
  ] },
  halberd: { length: 39, width: 10, grip: -11, weight: 2, release: 0.31, impact: 1.15, trajectory: 'edge', shapes: [
    ...shaft(-16,37), shape(gilt,[25,-2],[32,-2],[32,2],[25,2]),
    ...bevel([[23,-1],[29,-10],[34,-10],[33,-5],[39,0],[32,4],[33,9],[27,6]],
      [[24,-2],[29,-9],[33,-9],[32,-5],[37,0],[28,0]], [[25,0],[36,0],[31,4],[32,7],[28,5]]),
  ] },
  scythe: { length: 33, width: 23, grip: -11, weight: 1.8, release: 0.34, impact: 1.06, trajectory: 'edge', reach: [15,-23], shapes: [
    ...shaft(-17,32), ...bevel([[25,1],[23,-7],[19,-13],[11,-19],[15,-23],[24,-18],[31,-11],[33,-3],[31,1]],
      [[15,-22],[23,-17],[29,-11],[31,-4],[27,-5],[24,-10],[18,-16]],
      [[13,-19],[18,-17],[24,-10],[29,-6],[29,0],[26,-2],[23,-8],[18,-13]]),
  ] },
  hammer: { length: 37, width: 11, grip: -9, weight: 3.1, release: 0.28, impact: 1.36, trajectory: 'crush', reach: [32,11], shapes: [
    ...shaft(-12,33), shape(gilt,[14,-2],[19,-2],[19,2],[14,2]),
    shape(black,[20,-11],[33,-11],[37,-7],[37,7],[33,11],[20,11],[17,6],[17,-6]),
    shape(silver,[20,-10],[32,-10],[35,-7],[23,-6],[19,-3],[18,-5]),
    shape(steel,[23,-6],[35,-7],[35,6],[31,9],[22,9],[19,5],[19,-3]),
    shape(low,[20,2],[35,0],[35,6],[31,9],[22,9],[19,5]),
    shape(gilt,[29,-7],[31,-7],[31,7],[29,8]),
  ] },
  axe: { length: 31, width: 13, grip: -8, weight: 2.2, release: 0.28, impact: 1.22, trajectory: 'crush', reach: [25,-13], shapes: [
    ...shaft(-14,28), ...bevel([[18,5],[19,-5],[16,-10],[25,-13],[31,-9],[31,0],[26,5]],
      [[17,-9],[25,-12],[30,-9],[30,0],[26,4],[27,-4],[25,-8]], [[22,-7],[25,-8],[28,-4],[25,4],[19,4]]),
  ] },
  shield: { length: 16, width: 19, grip: 0, weight: 2, release: 0.20, impact: 1.16, trajectory: 'crush', shapes: [
    shape(black,[-5,-19],[9,-19],[16,-11],[14,8],[4,20],[-7,12],[-12,-5],[-10,-14]),
    shape(gilt,[-5,-17],[8,-17],[14,-11],[12,7],[4,17],[-5,10],[-10,-5],[-8,-13]),
    shape(low,[-4,-14],[7,-14],[11,-9],[9,6],[4,14],[-3,8],[-7,-5],[-5,-11]),
    shape(steel,[-4,-14],[3,-14],[1,8],[-3,8],[-7,-5],[-5,-11]),
    shape(gilt,[-6,-1],[-1,-2],[0,-12],[2,-12],[3,-2],[10,-3],[10,-1],[4,2],[4,10],[2,11],[1,3],[-5,2]),
  ] },
  bow: { length: 10, width: 17, grip: 0, weight: 0.72, release: 0.28, impact: 0.66, trajectory: 'shot', shapes: [
    shape(black,[-8,-18],[-2,-16],[2,-12],[3,-6],[2,0],[3,6],[2,12],[-2,16],[-8,18],[-7,15],[-1,11],[0,6],[-1,0],[0,-6],[-1,-11],[-7,-15]),
    shape(oak,[-7,-17],[-2,-15],[1,-11],[2,-6],[1,-2],[0,-4],[-1,-11],[-7,-16]),
    shape(gilt,[1,3],[2,7],[1,11],[-2,15],[-7,17],[-6,15],[-1,11],[0,6]),
  ] },
  crossbow: { length: 21, width: 12, grip: -6, weight: 1.8, release: 0.26, impact: 0.88, trajectory: 'shot', shapes: [
    ...shaft(-12,21), shape(black,[7,-12],[14,-10],[18,-5],[18,5],[14,10],[7,12],[13,7],[15,0],[13,-7]),
    shape(gilt,[9,-11],[14,-9],[17,-5],[17,5],[14,9],[9,11],[14,6],[15,0],[14,-6]),
  ] },
  staff: { length: 33, width: 5, grip: -11, weight: 1.2, release: 0.38, impact: 1.01, trajectory: 'cast', shapes: [
    ...shaft(-18,31), shape(gilt,[21,-2],[25,-4],[28,-2],[28,2],[25,4],[21,2]),
    ...bevel([[24,0],[28,-5],[33,-3],[34,0],[33,3],[28,5]], [[25,0],[28,-4],[32,-2],[30,0]], [[25,0],[30,0],[33,1],[28,4]]),
  ] },
} satisfies Record<string, Weapon>
export type WeaponKind = keyof typeof weapons

export function drawWeapon(p: Painter, kind: WeaponKind, hand: XY, angle: number, alpha: number, length?: number) {
  const weapon = weapons[kind]
  const scale = length === undefined ? 1 : length / weapon.length
  for (const { points, color } of weapon.shapes) {
    poly(p, points.map(([u, v]) => weaponPoint(hand, angle, u > 5 ? 5 + (u - 5) * (weapon.length * scale - 5) / (weapon.length - 5) : u, v)), color, alpha)
  }
}

export function weaponTrace(p: Painter, sample: (time: number) => { hand: XY; angle: number }, time: number,
  start: number, end: number, reach: number | XY, colors: readonly string[], opacity: number, life = 0.25) {
  const latest = Math.min(time, end), earliest = Math.max(start, time - life)
  if (latest <= earliest) return
  const [length, offset] = typeof reach === 'number' ? [reach, 0] : reach
  const count = Math.ceil((latest - earliest) * 92)
  let a = sample(earliest)
  let tip = weaponPoint(a.hand, a.angle, length, offset)
  for (let i = 1; i <= count; i++) {
    const t = earliest + (latest - earliest) * i / count, b = sample(t)
    const next = weaponPoint(b.hand, b.angle, length, offset)
    const f = (1 - sat((time - t) / life)) ** 1.65 * opacity
    const radius = 0.74 + 0.19 * sat((time - t) / life)
    poly(p, [weaponPoint(a.hand, a.angle, length * radius, offset * radius), tip, next,
      weaponPoint(b.hand, b.angle, length * radius, offset * radius)], colors[2], f * 0.72)
    poly(p, [weaponPoint(a.hand, a.angle, length * 0.94, offset * 0.94), tip, next,
      weaponPoint(b.hand, b.angle, length * 0.94, offset * 0.94)], colors[4], f * 0.82)
    stroke(p, tip, next, 0.68, colors[5], f * 0.86)
    a = b
    tip = next
  }
}
