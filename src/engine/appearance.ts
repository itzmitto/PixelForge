import type { Painter, RGB, RGBA } from './painter.ts'
import type { Point } from './pixels.ts'
import { Painter as RasterPainter } from './painter.ts'

export const appearanceParameters = {
  x: ['Horizontal position',-128,128,1],
  y: ['Vertical position',-96,96,1],
  scaleX: ['Horizontal scale',.1,3,.05],
  scaleY: ['Vertical scale',.1,3,.05],
  rotation: ['Rotation',-180,180,1],
  opacity: ['Opacity',0,1,.05],
  light: ['Emissive intensity',0,2,.05],
} as const
export type AppearanceKey = keyof typeof appearanceParameters
export type Appearance = Record<AppearanceKey,number>
export const identityAppearance: Appearance = { x:0,y:0,scaleX:1,scaleY:1,rotation:0,opacity:1,light:1 }

export function appearancePosition(value: Appearance, pivot: Point = [0,0]) {
  const { x,y,scaleX,scaleY,rotation } = value
  const angle=rotation*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
  return (a: number,b: number): Point => {
    a-=pivot[0];b-=pivot[1]
    return [Math.round(a*scaleX*c-b*scaleY*s+x+pivot[0]),Math.round(a*scaleX*s+b*scaleY*c+y+pivot[1])]
  }
}

export function applyAppearance(p: Painter, value: Appearance, pivot: Point = [0,0]) {
  const { x,y,scaleX,scaleY,rotation,opacity,light }=value
  if (x===0 && y===0 && scaleX===1 && scaleY===1 && rotation===0 && opacity===1 && light===1) return p
  const position=appearancePosition(value,pivot)
  // Fill enlarged source pixels at native resolution so upscaling cannot leave gaps.
  const nx = Math.ceil(scaleX), ny = Math.ceil(scaleY)
  return new class extends RasterPainter {
    override plot(a: number,b: number,color: RGBA,strength = 1) {
      if (opacity===0) return
      for (let j=0;j<ny;j++) for (let i=0;i<nx;i++) p.plot(...position(a+(i-(nx-1)/2)/scaleX,b+(j-(ny-1)/2)/scaleY),color,strength*opacity)
    }
    override add(a: number,b: number,color: RGB|RGBA,strength: number) {
      p.add(...position(a,b),color,strength*opacity*light)
    }
  }(p.raster,p.origin)
}
