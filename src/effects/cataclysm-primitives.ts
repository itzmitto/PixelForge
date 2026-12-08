import { ink, seeded } from '../engine/painter.ts'
import type { Painter } from '../engine/painter.ts'
import type { Point, Palette } from '../engine/pixels.ts'
export const TAU = Math.PI * 2
export const sat = (x: number) => Math.max(0, Math.min(1, x))
export const smooth = (x: number) => {const t=sat(x);return t*t*(3-2*t)}
export const ease = (x: number) => 1-(1-sat(x))**3
export const pulse = (x: number) => Math.sin(Math.PI*sat(x))
export const polar = (a: number,r: number): Point => [Math.cos(a)*r,Math.sin(a)*r]
export function particles(seed: number,n: number) {const r=seeded(seed);return Array.from({length:n},()=>({a:r()*TAU,u:r(),v:r(),s:r(),k:r()}))}
export function brush(p: Painter, colors: Palette){
 const rgba=colors.map(ink)
 const pixel=(x:number,y:number,k:number,a=1)=>{if(a>0)p.plot(Math.round(x),Math.round(y),rgba[k],sat(a))}
 const disk=(x:number,y:number,rx:number,ry:number,k:number,a=1)=>{if(rx>0&&ry>0&&a>0)p.ellipse(x,y,rx,ry,(X,Y)=>pixel(X,Y,k,a))}
 const line=(x:number,y:number,X:number,Y:number,w:number,k:number,a=1)=>{if(a<=0)return;const n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)));for(let i=0;i<=n;i++){const u=i/n,px=x+(X-x)*u,py=y+(Y-y)*u;if(w<1.1)pixel(px,py,k,a);else disk(px,py,w/2,w/2,k,a)}}
 const poly=(pts:readonly Point[],k:number,a=1)=>{if(a<=0)return;const min=Math.ceil(Math.min(...pts.map(v=>v[1]))),max=Math.floor(Math.max(...pts.map(v=>v[1])));for(let y=min;y<=max;y++){const hits:number[]=[];for(let i=0;i<pts.length;i++){const A=pts[i],B=pts[(i+1)%pts.length];if((A[1]<=y&&B[1]>y)||(B[1]<=y&&A[1]>y))hits.push(A[0]+(B[0]-A[0])*(y-A[1])/(B[1]-A[1]))}hits.sort((a,b)=>a-b);for(let i=0;i+1<hits.length;i+=2)for(let x=Math.ceil(hits[i]);x<=Math.floor(hits[i+1]);x++)pixel(x,y,k,a)}}
 const glow=(x:number,y:number,rx:number,ry:number,k:number,a:number)=>{if(a<=0||rx<=0||ry<=0)return;const [r,g,b]=rgba[k];p.glow(x,y,rx,ry,[r,g,b],a)}
 const gem=(x:number,y:number,len:number,w:number,angle:number,a=1)=>{const C=Math.cos(angle),S=Math.sin(angle);const tr=(u:number,v:number):Point=>[x+u*C-v*S,y+u*S+v*C];poly([tr(-len*.48,0),tr(-len*.2,-w),tr(len*.5,0),tr(-len*.2,w)],1,a);poly([tr(-len*.48,0),tr(-len*.2,-w),tr(len*.5,0)],3,a);poly([tr(-len*.48,0),tr(len*.5,0),tr(-len*.2,w*.36)],4,a);line(...tr(-len*.12,0),...tr(len*.38,0),1,5,a)}
 const star=(x:number,y:number,r:number,a=1)=>{line(x-r,y,x+r,y,1,3,a);line(x,y-r,x,y+r,1,4,a);pixel(x,y,5,a)}
 const arc=(x:number,y:number,rx:number,ry:number,start:number,end:number,k:number,a:number,w=1)=>{const n=Math.max(2,Math.ceil(Math.abs(end-start)*Math.max(rx,ry)/2));let X=x+Math.cos(start)*rx,Y=y+Math.sin(start)*ry;for(let i=1;i<=n;i++){const b=start+(end-start)*i/n,xx=x+Math.cos(b)*rx,yy=y+Math.sin(b)*ry;line(X,Y,xx,yy,w,k,a);X=xx;Y=yy}}
 return {pixel,disk,line,poly,glow,gem,star,arc}
}
