import { ink, seeded } from '../engine/painter.ts'
import type { Painter, RGB } from '../engine/painter.ts'
import type { Palette, Point } from '../engine/pixels.ts'

export const TAU = Math.PI * 2
export const clamp = (x: number) => Math.min(1, Math.max(0, x))
export const ease = (x: number) => 1 - (1 - clamp(x)) ** 3
export const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t) }
export const fade = (t: number, start = 0.72) => 1 - smooth((t - start) / (0.975 - start))
export const polar = (a: number, r: number, flatten = 1): Point => [Math.cos(a) * r, Math.sin(a) * r * flatten]
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export function motes(seed: number, count: number) {
  const rng = seeded(seed)
  return Array.from({ length: count }, () => ({ a: rng() * TAU, r: rng(), q: rng(), s: rng(), v: rng() }))
}
export function brush(p: Painter, colors: Palette) {
  const palette = colors.map(ink)
  const dot = (x: number, y: number, c: number, a = 1) => {
    if (a > 0) p.plot(Math.round(x), Math.round(y), palette[c], clamp(a))
  }
  const color = (c: number, a: number) => colors[c] + Math.round(clamp(a) * 255).toString(16).padStart(2, '0')
  const line = (x: number, y: number, ex: number, ey: number, c: number, a = 1, w = 1) => {
    if (a > 0) p.line([x,y], [ex,ey], color(c,a), w)
  }
  const poly = (points: readonly Point[], c: number, a = 1) => {
    if (a > 0) p.polygon(points, color(c,a))
  }
  const glow = (x: number, y: number, rx: number, ry: number, c: number, a: number) => {
    if (a > 0 && rx > 0 && ry > 0) {
      const [r,g,b] = palette[c]
      const rgb: RGB = [r,g,b]
      p.glow(x,y,rx,ry,rgb,clamp(a))
    }
  }
  const spark = (x: number, y: number, r: number, a: number, c = 4) => {
    if (a <= 0) return
    dot(x,y,5,a)
    for (let k=1; k<=Math.floor(r); k++) {
      const f = a * (1-k/(r+1))
      dot(x+k,y,c,f); dot(x-k,y,c,f); dot(x,y+k,c,f); dot(x,y-k,c,f)
    }
  }
  const arc = (x: number,y: number,rx: number,ry: number,start: number,end: number,c: number,a: number,w=1) => {
    if (a <= 0) return
    const count=Math.max(2,Math.ceil(Math.abs(end-start)*Math.max(rx,ry)/2))
    for(let i=0;i<count;i++) {
      const u=mix(start,end,i/count), v=mix(start,end,(i+1)/count)
      line(x+rx*Math.cos(u),y+ry*Math.sin(u),x+rx*Math.cos(v),y+ry*Math.sin(v),c,a,w)
    }
  }
  const cloud = (x: number,y: number,rx: number,ry: number,t: number,a: number,lo=1,hi=4) => {
    if(a<=0 || rx<=0 || ry<=0) return
    p.ellipse(x,y,rx,ry,(px,py,d)=>{
      const n = Math.sin(px*.31+py*.19+t)*.12 + Math.cos(py*.53-px*.17-t*2)*.09 + Math.sin(px*1.7+py*2.1)*.05
      const heat = 1-Math.sqrt(d)+n
      if(heat<.06) return
      const shade = Math.min(hi,lo+Math.floor(clamp(heat)* (hi-lo+1)))
      dot(px,py,shade,a*Math.min(1,heat*3))
    })
  }
  return {dot,line,poly,glow,spark,arc,cloud}
}
