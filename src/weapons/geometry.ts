import { poly, stroke } from '../effects/combat-actor.ts'
import { weaponPoint } from '../effects/combat-weapons.ts'
import { ink } from '../engine/painter.ts'
import type { Painter } from '../engine/painter.ts'
import type { Point } from '../engine/pixels.ts'

export type Affinity = 'fire' | 'ice' | 'lightning' | 'shadow' | 'arcane' | 'holy' | 'poison' | 'earth'
export type Grip = 'blade' | 'heavy' | 'thrust' | 'dual' | 'bow' | 'cast' | 'shield'
type Material = readonly [string, string, string, string]
type Shape = { points: readonly Point[]; color: string }

export interface Gear {
  name: string
  grip: Grip
  rear: number
  length: number
  weight: number
  contact?: Point
  element?: Affinity
  shapes: readonly Shape[]
  string?: readonly [Point, Point]
  glint?: Point
}

export const steel: Material = ['#222439', '#455873', '#859ca8', '#edf3e6']
export const oak: Material = ['#291f30', '#644050', '#a57266', '#dfb388']
export const bronze: Material = ['#38233a', '#7b484a', '#c18851', '#ffe4a3']
export const cinder: Material = ['#36172b','#8b2f3c','#e56539','#fff094']
export const rime: Material = ['#1b2f58','#397796','#7ad2dd','#efffff']
export const storm: Material = ['#202342','#4658ac','#83a9e3','#edffff']
export const gloom: Material = ['#221936','#493162','#9060a9','#f3beec']
export const emerald: Material = ['#23353b','#385d47','#7baf54','#e4fda2']
export const quartz: Material = ['#33214c','#6a4c88','#c691c3','#ffe8d9']
export const obsidian: Material = ['#29232d','#454153','#696879','#b2b1b8']

export const face = (color: string, ...points: Point[]): Shape => ({ points, color })

export function bevel(material: Material, ...points: Point[]): Shape[] {
  const x = points.reduce((sum, point) => sum + point[0], 0) / points.length
  const y = points.reduce((sum, point) => sum + point[1], 0) / points.length
  const inner = points.map(([u, v]): Point => [x + (u - x) * 0.88, y + (v - y) * 0.73])
  return [
    face(material[0], ...points),
    face(material[2], ...inner),
    ...inner.map((a, i) => {
      const b = inner[(i + 1) % inner.length]
      return face(b[0] > a[0] ? material[3] : material[1], a, b, [x, y])
    }),
    face(material[2], [x-2,y-0.8], [x+3,y-0.6], [x+1,y+0.8]),
  ]
}

export function haft(back: number, front: number, material = oak): Shape[] {
  return [
    face(material[0], [back,-2.5],[front,-2.1],[front,2.1],[back,2.5]),
    face(material[2], [back+1,-1.35],[front-1,-1.2],[front-1,0],[back+1,0.6]),
    face(material[1], [back+1,0],[front-1,0],[front-1,1.1],[back+1,1.3]),
    ...[-6,-3,0,3].filter(x => x > back && x + 1 < front).map(x =>
      face(material[3], [x,-1.3],[x+0.8,-1.3],[x+0.2,0.8],[x-0.5,0.8])),
  ]
}

export function gem(x: number, y: number, r: number, material: Material): Shape[] {
  return bevel(material, [x-r,y], [x-1,y-r*0.8], [x+r*0.54,y-r*0.56], [x+r,y], [x+1,y+r*0.8], [x-r*0.66,y+r*0.48])
}

export function drawGear(p: Painter, gear: Gear, hand: Point, angle: number, opacity: number, draw = 0, time = 0) {
  const at = (point: Point) => weaponPoint(hand, angle, ...point)
  if (gear.string) {
    const nock = at([-2 - 15 * draw, 0])
    for (const point of gear.string) stroke(p, at(point), nock, 0.54, '#e1c8b2', opacity)
  }
  for (const shape of gear.shapes) poly(p, shape.points.map(at), shape.color, opacity)
  if (gear.element && gear.glint) {
    const [x,y] = at(gear.glint)
    const color = ink(gear.shapes.at(-1)!.color)
    const pulse = 0.48 + 0.22 * Math.sin(time * 13)
    p.plot(Math.round(x), Math.round(y), color, opacity)
    p.glow(x, y, 4, 4, color, pulse * opacity)
  }
}
