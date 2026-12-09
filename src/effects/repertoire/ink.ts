import { poly, stroke } from '../combat-actor.ts'
import { ink } from '../../engine/painter.ts'
import { TAU, noise } from '../../engine/pixels.ts'
import type { Point } from '../../engine/pixels.ts'
import type { Art } from './types.ts'

export const mark = ({ p, c, f }: Art, pos: Point, value = 5, strength = 1) =>
  p.plot(Math.round(pos[0]), Math.round(pos[1]), ink(c[value]), f * strength)
export const edge = ({ p,c,f }: Art, a: Point, b: Point, width = 0.62, value = 4, strength = 1) =>
  stroke(p,a,b,width,c[value],f*strength)
export const facet = ({ p,c,f }: Art, shape: readonly Point[], value = 3, strength = 1) =>
  poly(p,shape,c[value],f*strength)
export const at = ([x,y]: Point, dx: number, dy: number): Point => [x+dx,y+dy]
export const orbit = (center: Point, a: number, r: number, tilt = 1): Point =>
  at(center,Math.cos(a)*r,Math.sin(a)*r*tilt)
export const rand = (art: Art, i: number) => noise(art.seed + Math.imul(i+1, 0x45d9f3b))
export const glow = ({p,c,f}: Art, point: Point, r: number, height = r, strength = 0.25) =>
  p.glow(...point, Math.max(1,r),Math.max(1,height),ink(c[3]),f*strength)

export function ellipse(art: Art, center: Point, radius: number, height: number, thickness = 0.61, color = 4, cut = 0) {
  const segments = Math.max(12, Math.ceil(radius * 1.1))
  let a = at(center,radius,0)
  for (let i=1;i<=segments;i++) {
    const angle = i/segments*TAU
    const b = at(center,Math.cos(angle)*radius,Math.sin(angle)*height)
    if (!cut || i % cut > 1) edge(art,a,b,thickness,color)
    a=b
  }
}

export function shard(art: Art, point: Point, height: number, width: number, lean: number, sharpness = 1) {
  const a = at(point,-width,0), b = at(point,-width*0.68,-height*0.64)
  const c = at(point,lean,-height), d = at(point,width*0.56+lean*0.45,-height*0.58), e = at(point,width,0)
  facet(art,[a,b,c,d,e],1)
  facet(art,[at(a,1,-1),at(b,1,1),at(c,0,1.3),at(point,lean*0.39,-height*0.28)],4)
  facet(art,[at(c,0,1.3),at(d,-1,0),at(e,-1,-1),at(point,lean*0.39,-height*0.28)],2)
  edge(art,at(c,0,1.3),at(point,lean*0.39,-height*0.28),0.52,5,sharpness)
}

export function diamond(art: Art, point: Point, w: number, h: number, a: number, value: number) {
  const u = Math.cos(a), v = Math.sin(a)
  facet(art,[at(point,-u*w,-v*w),at(point,v*h,-u*h),at(point,u*w,v*w),at(point,-v*h,u*h)],value)
}
