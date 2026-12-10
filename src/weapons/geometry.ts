import { poly, stroke } from '../effects/combat-actor.ts'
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
  tuning?: WeaponTuning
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

export function drawGear(p: Painter, gear: Gear, hand: Point, angle: number, opacity: number, draw = 0, time = 0, projection = 1, drawnNock?: Point) {
  const c=Math.cos(angle),s=Math.sin(angle)
  const at = ([x,y]: Point): Point => [hand[0]+(x*c-y*s)*projection,hand[1]+x*s+y*c]
  if (gear.string) {
    const nock = drawnNock ?? at([-2 - 15 * draw, 0])
    for (const point of gear.string) stroke(p,at(point),nock,.54,'#e1c8b2',opacity)
    if (drawnNock) {
      const head=at([gear.grip==='bow' && gear.length>12 ? 22 : 14,0])
      stroke(p,nock,head,.51,'#a58566',opacity)
      p.plot(Math.round(head[0]),Math.round(head[1]),ink('#ccc9bb'),opacity)
    }
  }
  for (const shape of gear.shapes) poly(p, shape.points.map(at), shape.color, opacity)
  if (gear.element && gear.tuning?.enchant && gear.tuning.emissive!==0) {
    const colors = { fire:'#ff8536',ice:'#a1f4ff',lightning:'#b2c4ff',shadow:'#d177ff',arcane:'#cc9bf5',holy:'#ffe7a0',poison:'#aff05f',earth:'#dfaa77' }
    const color = ink(colors[gear.element])
    const amount = (gear.tuning.emissive ?? 1)*opacity
    const shape = gear.shapes.filter(shape=>shape.points.length>=3).slice(0,22)
    for (const [i,face] of shape.entries()) {
      const point = face.points[Math.floor(time*15+i)%face.points.length]
      if (Math.abs(point[0])<2) continue
      const [x,y] = at(point)
      p.plot(Math.round(x),Math.round(y),color,amount*.62)
      p.glow(x,y,3,3,color,amount*.28)
    }
  }
  if (gear.element && gear.glint) {
    const [x,y] = at(gear.glint)
    const color = ink(gear.shapes.at(-1)!.color)
    const pulse = 0.48 + 0.22 * Math.sin(time * 13)
    p.plot(Math.round(x), Math.round(y), color, opacity)
    p.glow(x, y, 4, 4, color, pulse * opacity * (gear.tuning?.emissive ?? 1))
  }
}

export const weaponTuning = { length:1,width:1,handle:1,guard:1,curvature:0,weight:1,emissive:1,trailWidth:1,trailLife:1 }
export interface WeaponTuning extends Partial<typeof weaponTuning> {
  metal?: string
  gripColor?: string
  gem?: string
  outline?: string
  highlight?: string
  trailColor?: string
  enchant?: Affinity | 'none'
  profile?: 'original' | 'pointed' | 'broad'
  guardStyle?: 'original' | 'swept' | 'straight'
  pommel?: 'original' | 'knob' | 'spike'
}
const tuned = new WeakMap<Gear,WeakMap<WeaponTuning,Gear>>()

export function customizeGear(gear: Gear,tuning: WeaponTuning): Gear {
  let variants = tuned.get(gear)
  if (!variants) { variants = new WeakMap();tuned.set(gear,variants) }
  const cached = variants.get(tuning)
  if (cached) return cached
  const { length,width,handle,guard,curvature,weight } = { ...weaponTuning,...tuning }
  const cutting = ['blade','dual','thrust','heavy'].includes(gear.grip)
  const point = ([x,y]: Point): Point => {
    const u = Math.max(0,x)/Math.max(1,gear.length)
    const profile = tuning.profile==='pointed' ? 1-u*.48 : tuning.profile==='broad' ? 1+u*.36 : 1
    const cross = cutting && Math.abs(x)<4 && Math.abs(y)>2
    return [x*(x<0 ? handle : length),y*width*(cross ? guard : 1)*profile+(cross && tuning.guardStyle==='swept' ? Math.abs(y)*.29 : 0)+(cutting ? curvature*u*u : 0)]
  }
  const shapes: Shape[] = gear.shapes.map(shape => {
    const grip = shape.points.every(([x,y]) => x<5 && Math.abs(y)<3)
    const [r,g,b] = ink(shape.color)
    const brightness = (r+g+b)/3
    const isGem = gear.glint && shape.points.every(([x,y]) => Math.hypot(x-gear.glint![0],y-gear.glint![1])<8)
    const color = isGem && tuning.gem || grip && tuning.gripColor || brightness<58 && tuning.outline || brightness>170 && tuning.highlight || (!grip && tuning.metal)
    const strength = .42+brightness/255*.63
    const shade = color && !grip && color!==tuning.highlight && color!==tuning.outline
      ? '#'+ink(color).slice(0,3).map(channel => Math.round(channel*strength).toString(16).padStart(2,'0')).join('') : color
    return { points:shape.points.map(p => point(tuning.guardStyle==='straight' && cutting && Math.abs(p[0])<4 && Math.abs(p[1])>2 ? [0,p[1]] : p)), color:shade || shape.color }
  })
  const rear = gear.rear*handle
  if (tuning.pommel && tuning.pommel!=='original' && gear.grip!=='bow' && gear.grip!=='shield') {
    const x = Math.min(-4,...shapes.flatMap(shape => shape.points.map(([x]) => x)))
    const material = tuning.metal ? [tuning.outline ?? steel[0],steel[1],tuning.metal,tuning.highlight ?? steel[3]] as const : steel
    shapes.push(...(tuning.pommel==='knob' ? gem(x,0,2.4,material) : bevel(material,[x-4,0],[x+1,-2],[x+1,2])))
  }
  const result = { ...gear, length:gear.length*length, rear, weight:gear.weight*weight, shapes,
    contact:point(gear.contact ?? [gear.length,0]), string:gear.string && ([point(gear.string[0]),point(gear.string[1])] as const),
    glint:gear.glint && point(gear.glint), element:tuning.enchant==='none' ? undefined : tuning.enchant ?? gear.element,
    tuning }
  variants.set(tuning,result)
  return result
}
