import { poly, stroke } from '../combat-actor.ts'
import { ink } from '../../engine/painter.ts'
import type { Painter } from '../../engine/painter.ts'
import { noise, TAU } from '../../engine/pixels.ts'
import type { Palette, Point, Resolution } from '../../engine/pixels.ts'
import type { AuthoredEffect, Element, Category } from '../taxonomy.ts'
import type { Motif } from '../repertoire/types.ts'
import { transformPainter } from '../../engine/combat/transform.ts'
import { statusPalette } from '../../engine/combat/palettes.ts'

export const palettes = {
  ...statusPalette,
  neon: ['#171c3a','#2e4371','#3d8eae','#65d7d0','#a4ffde','#effff3'],
  red: ['#30162b','#66364c','#ab4166','#e66b7d','#ffa98d','#fff3c8'],
  sun: ['#2f2238','#645065','#b57b69','#eaad67','#ffe393','#fff9de'],
  cloud: ['#20223d','#3c4264','#536d8f','#87a6ba','#bddad9','#f3ffff'],
  leaf: ['#262638','#3b6253','#569175','#8bc57c','#d7ec9b','#ffffda'],
} as const satisfies Record<string,Palette>

export type Art = ReturnType<typeof drawing>
export type Drawing = (art: Art, phase: number) => void
export const mix = (a:number,b:number,t:number)=>a+(b-a)*t
export const clamp = (x:number)=>Math.max(0,Math.min(1,x))
export const cycle = (x:number)=>x-Math.floor(x)
export const wave = (x:number)=>Math.sin(TAU*x)
export const swell = (x:number)=>Math.sin(Math.PI*clamp(x))
export const out = (x:number)=>1-(1-clamp(x))**3

function drawing(p:Painter,palette:Palette,seed:number,characters:boolean,fade:number) {
  const shape=(points:readonly Point[],shade=3,a=1)=>poly(p,points,palette[shade],fade*a)
  const line=(start:Point,end:Point,shade=4,width=.63,a=1)=>stroke(p,start,end,width,palette[shade],fade*a)
  const pixel=(x:number,y:number,shade=4,a=1)=>p.plot(Math.round(x),Math.round(y),ink(palette[shade]),fade*a)
  const fill=(x:number,y:number,w:number,h:number,shade=3,a=1)=>{
    if (w<=0||h<=0) return
    const c=ink(palette[shade])
    const x0=Math.round(x),y0=Math.round(y),x1=Math.round(x+w),y1=Math.round(y+h)
    for (let py=y0;py<y1;py++)for(let px=x0;px<x1;px++)p.plot(px,py,c,fade*a)
  }
  const disc=(x:number,y:number,w:number,h:number,shade=3,a=1,stipple=false)=>{
    if(w<=0||h<=0)return
    p.ellipse(x,y,w,h,(px,py,d)=>{if(!stipple || d<.54 || (px+py)%2===0)pixel(px,py,shade,a)})
  }
  const ring=(x:number,y:number,w:number,h:number,shade=4,a=1)=>{
    if(w<=0||h<=0)return
    const radius=Math.max(w,h)
    const n=Math.max(12,Math.ceil(radius*2))
    for(let i=0;i<n;i++){const t=i*TAU/n;pixel(x+Math.cos(t)*w,y+Math.sin(t)*h,shade,a)}
  }
  const shine=(x:number,y:number,r:number,shade=5,a=1)=>{
    line([x-r,y],[x+r,y],shade,.55,a);line([x,y-r],[x,y+r],shade,.55,a)
  }
  const light=(x:number,y:number,w:number,h:number,shade=3,a=.24)=>{if(w>0&&h>0)p.glow(x,y,w,h,ink(palette[shade]),a*fade)}
  const rnd=(i:number)=>noise(seed+Math.imul(i+1,1640531527))
  const motif=(draw:Motif,t:number,at:Point,s:number,n=7,a=1,from=at,to=at)=>{
    if(t<0||t>=1)return
    for(const layer of ['back','front'] as const)draw({p,c:palette,t,s,n,f:fade*a,from,to,at,seed,layer})
  }
  return {p,palette,fade,characters,shape,line,pixel,fill,disc,ring,shine,light,rnd,motif}
}

export interface ReferenceSpec {
  id:string
  name:string
  category:Element
  description:string
  seconds:number
  loop:boolean
  palette:keyof typeof palettes
  draw:Drawing
  actor?:boolean
  poster?:number
  size?:Resolution
  tags?:readonly Category[]
}

export function referenceEffect(spec: ReferenceSpec): AuthoredEffect {
  const size=spec.size??[128,112]
  const frames=Math.max(2,Math.round(spec.seconds*30))
  const seed=[...spec.id].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),121)>>>0
  return {
    ...spec,size,frames,seed,tags:spec.tags??(spec.actor?['Character Effects']:[]),span:size[0]>=144?2:1,characters:spec.actor,
    origin:[Math.floor(size[0]/2),Math.floor(size[1]/2)],poster:Math.round((frames-1)*(spec.poster??.49)),palette:palettes[spec.palette],
    program:{draw(p,phase,layer,palette,salt,view) {
      if(layer!=='front'||!spec.loop&&phase>=(frames-1)/frames)return
      const t=spec.loop?cycle(phase):phase
      const f=spec.loop?1:Math.min(1,t*18,(1-t)*12)
      spec.draw(drawing(transformPainter(p,[0,0],false,1,true),palette,salt,!!view.characters,f),t)
    }},
  }
}
