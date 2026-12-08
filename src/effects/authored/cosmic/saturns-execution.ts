import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, TAU, sat, smooth, pulse } from '../../cataclysm-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 805
const ps = particles(seed, 120)
export default {
 id: 'saturns-execution', name: "Saturn's Execution", category: 'Cosmic', tags: ["Impacts"],
 description: "A banded planet sheds its tilted rings, which unfold into sweeping orbital blades.", size: [256, 256], origin: [128, 128],
 seed, span: 2, frames: 300, poster: 167, loop: false,
 palette: ["#221a3d", "#523b72", "#9675bd", "#d5a5db", "#b6eced", "#fff2da"],
 program: { draw(p,t,layer,c) {
 if(t>=.985)return
 const d=brush(p,c), back=layer==='back'
 
 const q=smooth(t/.2),release=smooth((t-.37)/.28),fade=1-smooth((t-.78)/.205),a=q*fade,r=32*q
 const tilt=(X:number,Y:number):Point=>[X*.93-Y*.36,X*.36+Y*.93]
 if(back){d.glow(0,0,68,60,2,a*.22);for(let i=0;i<4;i++){const R=43+i*7+release*12;let prev=tilt(-R,0);for(let j=1;j<=90;j++){const b=Math.PI+j*Math.PI/90,V=tilt(Math.cos(b)*R,Math.sin(b)*R*.31);d.line(...prev,...V,2,i%2?3:2,a*(1-release*.8));prev=V}}}
 else{
 if(r>0)p.ellipse(0,0,r,r,(x,y,z)=>{const stripe=Math.sin(y*.22+x*.075+Math.sin(x*.15)*.6);const light=sat(.7-x/(r*2)-y/(r*3));d.pixel(x,y,Math.min(4,Math.max(0,Math.floor(light*3+stripe*.9+1))),a*(1-release*.65));if(z>.89)d.pixel(x,y,3,a*.7)})
 for(let k=0;k<4;k++){const R=43+k*7+release*12;let prev=tilt(R,0);for(let j=1;j<=90;j++){const b=j*Math.PI/90,V=tilt(Math.cos(b)*R,Math.sin(b)*R*.31);d.line(...prev,...V,2,k%2?4:3,a*(1-release*.9));prev=V}}
 if(t>.37){for(let k=0;k<5;k++){const b=k*TAU/5+t*8,R=32+release*47,x=Math.cos(b)*R,y=Math.sin(b)*R*.65;const tr=(u:number,v:number):Point=>[x+u*Math.cos(b+1.57)-v*Math.sin(b+1.57),y+u*Math.sin(b+1.57)+v*Math.cos(b+1.57)];d.poly([tr(-26,0),tr(-12,-7),tr(26,0),tr(9,8),tr(-12,5)],1,a);d.poly([tr(-26,0),tr(-12,-7),tr(26,0),tr(0,1)],4,a);d.line(...tr(-24,0),...tr(25,0),1,5,a);for(let j=0;j<13;j++){const v=j/13,A=b-v*.65;d.pixel(Math.cos(A)*R,Math.sin(A)*R*.65,3,a*(1-v))}}}
 for(const s of ps){const b=s.a+t*7,R=38+s.v*54;d.pixel(Math.cos(b)*R,Math.sin(b)*R*.65,s.k>.8?4:2,a*pulse((s.u+t*2)%1)*.65)}
 }

 } },
} satisfies AuthoredEffect
