import { ink, seeded } from '../engine/painter.ts'
import type { Painter, RGB } from '../engine/painter.ts'
import type { Point, Palette } from '../engine/pixels.ts'

export const TAU = Math.PI * 2
export const sat = (x: number) => Math.max(0, Math.min(1, x))
export const ease = (x: number) => 1 - (1 - sat(x)) ** 3
export const smooth = (x: number) => { const t = sat(x); return t*t*(3-2*t) }
export const mix = (a: number,b: number,t: number) => a+(b-a)*t
export const pt = (a: Point,b: Point,t: number): Point => [mix(a[0],b[0],t),mix(a[1],b[1],t)]
export const blue = ['#16224e','#29479e','#4379ec','#65baff','#b5efff','#f4ffff'] as const
export const gold = ['#3e2b23','#90612e','#d89a36','#ffd15d','#fff0a0','#fffde8'] as const
export const violet = ['#251c49','#543491','#8d5be9','#bd9aff','#e9c7ff','#fdf5ff'] as const
export const jade = ['#133e40','#206e79','#29a8ad','#59e2df','#b6ffed','#f3ffff'] as const

export function plot(p: Painter, x: number,y: number,color: string, a=1) {
  if(a<=0) return
  p.plot(Math.round(x),Math.round(y),ink(color),sat(a))
}
function dot(p: Painter,x:number,y:number,r:number,c:string,a:number) {
  const px=Math.round(x),py=Math.round(y),n=Math.ceil(r)
  for(let j=-n;j<=n;j++) for(let i=-n;i<=n;i++) if(i*i+j*j<=r*r+.1) plot(p,px+i,py+j,c,a)
}
export function segment(p:Painter,a:Point,b:Point,c:string,alpha:number,r=0) {
  if(alpha<=0) return
  let x=Math.round(a[0]),y=Math.round(a[1]); const ex=Math.round(b[0]),ey=Math.round(b[1]);
  const dx=Math.abs(ex-x),dy=-Math.abs(ey-y);const sx=x<ex?1:-1,sy=y<ey?1:-1;let err=dx+dy
  for(;;){dot(p,x,y,r,c,alpha);if(x===ex&&y===ey)break;const e=2*err;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}}
}
// Coherent fractured paths: coarse bends, then smaller deviations. Endpoints never move.
export function channel(a:Point,b:Point,seed:number,rough=0.15,depth=4):Point[] {
  const rnd=seeded(seed); const points:Point[]=[a,b]
  for(let k=0;k<depth;k++){
    const next:Point[]=[points[0]]
    for(let i=1;i<points.length;i++){
      const A=points[i-1],B=points[i],dx=B[0]-A[0],dy=B[1]-A[1]
      const t=.42+rnd()*.16,off=(rnd()*2-1)*rough*(k===0?1.5:1)
      next.push([A[0]+dx*t-dy*off,A[1]+dy*t+dx*off],B)
    }
    points.splice(0,points.length,...next)
  }
  return points
}
export function trace(p:Painter,points:readonly Point[],c:Palette,a:number,width=1,hot=1) {
  if(a<=.005 || points.length<2)return
  for(let pass=0;pass<3;pass++){
    const r=pass===0?width+1:pass===1?Math.max(.5,width-.25):Math.max(0,width-1.2)
    const color=c[pass===0?2:pass===1?3:hot>.65?5:4]
    const strength=a*(pass===0?.34:pass===1?.79:hot)
    for(let i=1;i<points.length;i++)segment(p,points[i-1],points[i],color,strength,r)
  }
}
export function light(p:Painter,x:number,y:number,r:number,c:Palette,a:number,ry=r) {
  if(a<=.001)return
  const v=ink(c[3]); const rgb:RGB=[v[0],v[1],v[2]]
  p.glow(x,y,r,ry,rgb,a)
}
export function channelLight(p:Painter,points:readonly Point[],c:Palette,a:number,r=12) {
  if(a<=.005)return
  // Uniform spacing avoids a row of bright dots around short segments.
  let remaining=0
  for(let i=1;i<points.length;i++){
    const A=points[i-1],B=points[i],len=Math.hypot(B[0]-A[0],B[1]-A[1]); if(len===0)continue
    for(let d=remaining;d<len;d+=7) {const q=pt(A,B,d/len);light(p,q[0],q[1],r,c,a)}
    remaining=(remaining-len)%7; if(remaining<0)remaining+=7
  }
}
export function flash(p:Painter,x:number,y:number,r:number,c:Palette,a:number) {
  if(a<=.005)return
  dot(p,x,y,r,c[3],a*.9);dot(p,x,y,r*.62,c[4],a);dot(p,x,y,r*.28,c[5],a)
  segment(p,[x-r*1.7,y],[x+r*1.7,y],c[4],a*.8)
  segment(p,[x,y-r*1.4],[x,y+r*1.4],c[5],a*.8)
}
export function sparks(seed:number,count:number) {
 const rnd=seeded(seed);return Array.from({length:count},()=>({a:rnd()*TAU,v:.25+rnd()*.75,u:rnd(),heat:rnd(),len:1+rnd()*3}))
}
export function spray(p:Painter,c:Palette,particles:ReturnType<typeof sparks>,x:number,y:number,u:number,strength:number,reach:number,flatten=1,gravity=0) {
  if(u<0||u>=1||strength<=0)return
  for(const s of particles){const age=(u-s.u*.19)/.81;if(age<=0||age>=1)continue;const d=reach*s.v*ease(age);const vx=Math.cos(s.a),vy=Math.sin(s.a)*flatten;const X=x+vx*d,Y=y+vy*d+gravity*age*age; const a=strength*(1-age)**1.5; const color=c[age<.2?5:age<.6?4:2];segment(p,[X-vx*s.len*(1-age),Y-vy*s.len*(1-age)],[X,Y],color,a);}
}
export function haze(p:Painter,x:number,y:number,rx:number,ry:number,c:Palette,alpha:number,seed:number) {
 if(alpha<=.005)return
 const dark=ink(c[0]); const col = [dark[0]*.45+39,dark[1]*.45+37,dark[2]*.45+44,1] as const; p.ellipse(x,y,rx,ry,(X,Y,d)=>{const h=Math.imul(X+seed,374761393)^Math.imul(Y,668265263);const n=((h^(h>>>13))>>>0)/4294967296;if(d<.72+n*.25)p.plot(X,Y,col,alpha*(1-d)*(.6+n*.4))})
}
