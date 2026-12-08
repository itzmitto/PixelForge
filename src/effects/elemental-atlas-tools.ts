import { ink, seeded } from '../engine/painter.ts'
import type { Painter, RGB } from '../engine/painter.ts'
import type { Palette, Point } from '../engine/pixels.ts'

export const TAU = Math.PI * 2
export const sat = (x:number) => Math.max(0,Math.min(1,x))
export const ease = (x:number) => 1-(1-sat(x))**3
export const smooth = (x:number) => {const t=sat(x);return t*t*(3-2*t)}
export const mix = (a:number,b:number,t:number) => a+(b-a)*t
export const palettes = {
 fire:['#341823','#87262c','#df4c25','#ff963c','#ffd779','#fff5d0'],
 ice:['#152c49','#28547e','#4c94bc','#8bd7ef','#c9f5ff','#faffff'],
 water:['#112d4d','#185e8c','#249ab8','#64cbd5','#b0f3e8','#f4ffff'],
 earth:['#31292f','#685040','#9d7958','#d0a570','#efd29a','#fff2c2'],
 wind:['#223d41','#3b6b70','#64a4a2','#9ed8c8','#d6f1dc','#f7fff0'],
 arcane:['#291e4c','#513980','#9260d6','#bc91f9','#e4c4ff','#fff3ff'],
 shadow:['#160d24','#35204e','#693675','#a64f9d','#df8cca','#ffe0fa'],
 holy:['#3b261e','#916026','#d8a64a','#f7cf71','#fff0ad','#fffdf1'],
 poison:['#182b27','#38653b','#66a73d','#a4d952','#e0fa92','#f7ffce'],
 blood:['#2f1024','#6e1839','#bd3054','#f45c70','#ff9b9d','#ffe0cc'],
 nature:['#1b372d','#356c43','#68a34b','#a1d267','#e5eb9a','#fbffdf'],
 explosions:['#2f2028','#81413a','#c76a3f','#ffad54','#ffe091','#fff8dc'],
 lightning:['#20284c','#3e509b','#6c93f5','#98d5ff','#c8f4ff','#ffffff'],
 cosmic:['#1d224d','#46438e','#8564d5','#b18df3','#9ce9ff','#f6f7ff'],
} as const

export function particles(seed:number,n=80){const r=seeded(seed);return Array.from({length:n},()=>({a:r()*TAU,u:r(),v:r(),s:r(),k:r(),z:r()*2-1}))}
export function canvas(p:Painter,c:Palette){
 const colors=c.map(ink)
 const pixel=(x:number,y:number,k:number,a=1)=>{if(a>.001)p.plot(Math.round(x),Math.round(y),colors[Math.max(0,Math.min(5,k))],sat(a))}
 const glow=(x:number,y:number,rx:number,ry:number,a:number,k=3)=>{if(a>.001&&rx>0&&ry>0){const v=colors[k];const rgb:RGB=[v[0],v[1],v[2]];p.glow(x,y,rx,ry,rgb,sat(a))}}
 const dot=(x:number,y:number,r:number,k:number,a=1)=>{if(a<=.001||r<=0)return;const X=Math.round(x),Y=Math.round(y),n=Math.ceil(r);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)if(i*i+j*j<=r*r+.2)pixel(X+i,Y+j,k,a)}
 const stroke=(x:number,y:number,X:number,Y:number,r:number,k:number,a=1)=>{if(a<=.001)return;const n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/Math.max(1,r*.55)));for(let i=0;i<=n;i++){const t=i/n;dot(mix(x,X,t),mix(y,Y,t),Math.max(.5,r),k,a)}}
 const path=(pts:readonly Point[],r:number,k:number,a=1)=>{for(let i=1;i<pts.length;i++)stroke(...pts[i-1],...pts[i],r,k,a)}
 const poly=(pts:readonly Point[],k:number,a=1)=>{if(a<=.001||pts.length<3)return;const color=c[k]+Math.round(sat(a)*255).toString(16).padStart(2,'0');p.polygon(pts,color)}
 const cloud=(x:number,y:number,rx:number,ry:number,k:number,a:number,s:number)=>{if(a<=.001||rx<=0||ry<=0)return;p.ellipse(x,y,rx,ry,(X,Y,d)=>{const n=Math.sin(X*.73+Y*.51+s)*Math.cos(Y*.83-X*.43+s*.7);if(d<.77+n*.22)pixel(X,Y,k,a*(1-d)*(.68+.32*n))})}
 const mass=(x:number,y:number,rx:number,ry:number,a:number,phase:number,heat=1)=>{if(a<=.001||rx<=0||ry<=0)return;p.ellipse(x,y,rx,ry,(X,Y,d)=>{const q=(X-x)/rx,v=(Y-y)/ry,n=Math.sin(q*7+phase)*Math.cos(v*9-phase*2)+.4*Math.sin(q*18+v*15+phase*3);const f=1-d+n*.13;if(f<.08)return;const k=f>.8?5:f>.60?4:f>.38?3:f>.18?2:1;pixel(X,Y,Math.max(0,Math.min(5,k-(heat<.5?1:0))),a)})}
 const ring=(x:number,y:number,r:number,flat:number,phase:number,a:number,k=4,width=1)=>{if(a<=.001)return;const n=Math.max(24,Math.ceil(r*6));for(let i=0;i<n;i++){const ang=i/n*TAU,rr=r+Math.sin(ang*9+phase)*1.1;const opacity=a*(.38+.62*Math.sin(ang*5-phase)**2);dot(x+Math.cos(ang)*rr,y+Math.sin(ang)*rr*flat,width,k,opacity)}}
 const flare=(x:number,y:number,r:number,a:number)=>{if(a<=.001)return;dot(x,y,r*.4,4,a);dot(x,y,r*.2,5,a);for(let j=1;j<=r;j++){const v=a*(1-j/(r+1));pixel(x+j,y,4,v);pixel(x-j,y,4,v);pixel(x,y+j,5,v);pixel(x,y-j,5,v)}}
 const gem=(x:number,y:number,length:number,width:number,ang:number,a:number)=>{if(a<=.001||length<1)return;const q=(u:number,v:number):Point=>[x+Math.cos(ang)*u-Math.sin(ang)*v,y+Math.sin(ang)*u+Math.cos(ang)*v];const A=q(length*.66,0),B=q(length*.02,width),C=q(-length*.34,width*.48),D=q(-length*.48,0),E=q(-length*.34,-width*.48),F=q(length*.02,-width),M=q(length*.04,0);poly([A,B,C,D,E,F],1,a);poly([A,F,E,M],3,a);poly([A,M,B],5,a);poly([B,C,D,M],2,a);poly([D,E,M],4,a);stroke(...A,...M,.5,5,a*.8)}
 const spray=(ps:ReturnType<typeof particles>,x:number,y:number,u:number,a:number,reach:number,flatten=1,gravity=0)=>{if(u<=0||u>=1||a<=.001)return;for(const s of ps){const age=(u-s.u*.23)/.77;if(age<=0||age>=1)continue;const r=reach*(.22+.78*s.v)*ease(age),dx=Math.cos(s.a),dy=Math.sin(s.a)*flatten,X=x+dx*r,Y=y+dy*r+gravity*age*age;const fade=a*(1-age)**1.4;stroke(X-dx*(1+s.s*4)*(1-age),Y-dy*(1+s.s*4)*(1-age),X,Y,s.k>.88?1:.5,age<.2?5:age<.55?4:2,fade)}}
 return {pixel,glow,dot,stroke,path,poly,cloud,mass,ring,flare,gem,spray}
}
