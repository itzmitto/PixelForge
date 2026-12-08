import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, sat, smooth, pulse } from '../../cataclysm-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 808
const ps = particles(seed, 120)
export default {
 id: 'end-of-eternity', name: "End of Eternity", category: 'Cosmic', tags: ["Impacts"],
 description: "A rotating celestial hourglass reverses its sand flow, locks time and discharges a horizontal stream of stellar glass.", size: [256, 256], origin: [128, 128],
 seed, span: 2, frames: 360, poster: 279, loop: false,
 palette: ["#1c2639", "#534462", "#a17b72", "#e9b65e", "#ffebac", "#e9ffff"],
 program: { draw(p,t,layer,c) {
 if(t>=.985)return
 const d=brush(p,c), back=layer==='back'
 
 const q=smooth(t/.19),turn=smooth((t-.28)/.22),release=smooth((t-.65)/.24),fade=1-smooth((t-.80)/.185),a=q*fade,angle=Math.PI*turn,scale=.65+q*.35
 const tr=(x:number,y:number):Point=>[(x*Math.cos(angle)-y*Math.sin(angle))*scale-17,(x*Math.sin(angle)+y*Math.cos(angle))*scale]
 if(back){d.glow(-17,0,59,76,3,a*.23);for(const s of ps){const v=(t*2+s.u)%1;d.pixel(-95+s.v*155,-92+s.k*184,2+Math.floor(s.s*3),a*pulse(v)*.5)}}else{
 const obj=a*(1-release);const upper:Point[]=[tr(-32,-58),tr(32,-58),tr(24,-29),tr(5,-5),tr(0,0),tr(-5,-5),tr(-24,-29)];const lower=upper.map((_,i)=>{const pts=[[-32,58],[32,58],[24,29],[5,5],[0,0],[-5,5],[-24,29]] as const;return tr(pts[i][0],pts[i][1])})
 for(const pts of [upper,lower]){d.poly(pts,1,obj*.64);for(let j=0;j<pts.length;j++)d.line(...pts[j],...pts[(j+1)%pts.length],2,j%2?4:2,obj)}
 for(const side of [-1,1]){d.poly([tr(-38,side*65),tr(38,side*65),tr(35,side*56),tr(-35,side*56)],2,obj);d.line(...tr(-36,side*62),...tr(36,side*62),3,3,obj);d.line(...tr(-35,side*64),...tr(35,side*64),1,4,obj);for(const X of [-27,0,27])d.gem(...tr(X,side*61),8,3,angle,obj)}
 for(const side of [-1,1]){d.line(...tr(side*35,-56),...tr(side*35,56),3,2,obj);d.line(...tr(side*36,-52),...tr(side*36,52),1,4,obj)}
 const fill=sat(.75-.6*smooth((t-.12)/.42)+.45*smooth((t-.5)/.14));d.poly([tr(-28,56),tr(28,56),tr(22,56-19*(1-fill)),tr(0,56-31*(1-fill)),tr(-22,56-19*(1-fill))],3,obj);d.poly([tr(-27,-56),tr(27,-56),tr(19,-56+17*fill),tr(0,-56+29*fill),tr(-19,-56+17*fill)],3,obj)
 for(const s of ps){const v=(t*3+s.u)%1,y=-42+84*(turn>.5?1-v:v),w=2+Math.abs(y)*.19;const P=tr((s.v-.5)*w*2,y);d.pixel(...P,s.k>.68?5:4,obj*pulse(v)*.95)}
 if(t>.65){const f=pulse(release)*fade;for(let j=0;j<94;j++){const v=j/93,x=-17+v*110*release,y=Math.sin(v*13-t*34)*5;d.disk(x,y,2+6*pulse(v),3+8*pulse(v),2,f*.65);if(j%8===0)d.glow(x,y,12,16,3,f*.10);d.disk(x,y,1+3*pulse(v),1+3*pulse(v),4,f);if(j%3===0)d.pixel(x,y,5,f)}for(const s of ps){const x=-17+release*s.v*111,y=Math.sin(s.a)*s.s*45*release;d.gem(x,y,4+s.k*7,1.5,s.a*.2,f)}d.star(-17,0,25*f,f)}
 }

 } },
} satisfies AuthoredEffect
