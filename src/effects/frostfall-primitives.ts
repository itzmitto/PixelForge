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

export type FrostBrush = ReturnType<typeof brush>
export function facet(d:FrostBrush,x:number,y:number,len:number,w:number,angle:number,a=1){
 if(len<.2||w<.2||a<=0)return
 const C=Math.cos(angle),S=Math.sin(angle)
 const tr=(u:number,v:number):Point=>[x+u*C-v*S,y+u*S+v*C]
 const A=tr(-len*.48,-w*.58),B=tr(-len*.18,-w),D=tr(len*.5,0),E=tr(-len*.16,w),F=tr(-len*.48,w*.55),M=tr(-len*.25,-w*.08)
 d.poly([A,B,D,E,F],0,a);d.poly([A,B,D,M],3,a);d.poly([M,D,E,F],2,a);d.poly([B,D,tr(len*.08,-w*.16)],4,a);d.line(...A,...B,1,4,a);d.line(...B,...D,1,5,a);d.line(...M,...D,1,4,a);d.line(...F,...E,1,1,a)
 for(let k=0;k<3;k++){const v=-len*.32+k*len*.16;d.line(...tr(v,-w*.35),...tr(v+len*.12,-w*.05),1,4,a*.54)}
}
export function sprayIce(d:FrostBrush,ps:ReturnType<typeof particles>,x:number,y:number,t:number,a:number,reach=54){
 if(t<=0||t>=1||a<=0)return
 const q=ease(t),fade=(1-t)**1.5*a
 for(const s of ps){const xx=x+Math.cos(s.a)*q*reach*s.v,yy=y+Math.sin(s.a)*q*reach*s.v*.48-24*Math.sin(Math.PI*t)*s.s
 if(s.k>.75)facet(d,xx,yy,3+9*s.s,1+s.v*1.5,s.a+t*7,fade);else{d.pixel(xx,yy,s.k>.5?4:2,fade);if(s.s>.7)d.pixel(xx-1,yy+1,3,fade*.7)}}
}
export function snow(d:FrostBrush,ps:ReturnType<typeof particles>,t:number,a:number,x=0,y=0,rx=73,ry=70){
 for(const s of ps){const u=(t*2+s.u)%1;const xx=x+Math.cos(s.a)*rx*s.v+Math.sin(u*6+s.a)*5,yy=y+Math.sin(s.a)*ry*s.v+u*12;const f=pulse(u)*a;d.pixel(xx,yy,s.k>.8?5:3,f*.75);if(s.k>.95)d.star(xx,yy,2,f*.6)}
}
export function crack(d:FrostBrush,x:number,y:number,reach:number,t:number,a:number){
 for(let i=0;i<9;i++){const angle=i*TAU/9;let X=x,Y=y;for(let j=1;j<=6;j++){const v=j/6,ang=angle+Math.sin(i*9+j*4)*.23,xx=x+Math.cos(ang)*reach*v*t,yy=y+Math.sin(ang)*reach*v*t*.27;d.line(X,Y,xx,yy,2,1,a);d.line(X,Y-1,xx,yy-1,1,4,a*.75);X=xx;Y=yy}}
}
