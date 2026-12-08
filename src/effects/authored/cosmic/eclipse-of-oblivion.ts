import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, TAU, sat, smooth, pulse } from '../../cataclysm-primitives.ts'
const seed = 802
const ps = particles(seed, 120)
export default {
 id: 'eclipse-of-oblivion', name: "Eclipse of Oblivion", category: 'Cosmic', tags: ["Impacts"],
 description: "A dark solar disk builds an asymmetric corona and ejects a rolling sheet of solar plasma.", size: [256, 256], origin: [128, 128],
 seed, span: 2, frames: 270, poster: 182, loop: false,
 palette: ["#100e20", "#54203c", "#a13e4e", "#f17e43", "#ffca78", "#fff6ce"],
 program: { draw(p,t,layer,c) {
 if(t>=.985)return
 const d=brush(p,c), back=layer==='back'
 
 const q=smooth(t/.2),u=sat((t-.48)/.49),fade=1-smooth((t-.78)/.205),r=12+32*q,x=-23,y=-6
 const a=q*fade
 if(back){for(let i=0;i<12;i++){const b=i*TAU/12;d.glow(x+Math.cos(b)*r,y+Math.sin(b)*r,24,24,3,a*.12)}for(let j=0;j<105;j++){const b=j*TAU/105,heat=.5+.5*Math.sin(b*7-t*24),len=(5+heat*17)*q;for(let i=0;i<9;i++){const v=i/8,A=b+v*.19*Math.sin(b*11+t*16),R=r+v*len;d.disk(x+Math.cos(A)*R,y+Math.sin(A)*R,2.1*(1-v)+.5,2.1*(1-v)+.5,i<2?4:i<5?3:2,a*(1-v)*.8)}}
 if(t>.48){d.glow(-8+u*66,y,36,45,3,fade*.36)}}else{
  p.ellipse(x,y,r,r,(X,Y,z)=>{d.pixel(X,Y,z>.94?4:z>.87?2:0,a);if(z>.82&&Math.sin(X*.3+Y*.6-t*30)>.8)d.pixel(X,Y,3,a*.85)})
  for(let j=0;j<80;j++){const b=j*TAU/80;const R=r+1+Math.sin(b*19+t*37)*1.5;d.pixel(x+Math.cos(b)*R,y+Math.sin(b)*R,j%4?4:5,a)}
  if(t>.48){const X=-5+u*69,w=8+u*11;for(let j=0;j<74;j++){const v=j/73,Y=-55+v*110,shape=Math.sin(v*Math.PI),xx=X+shape*17+Math.sin(v*18-t*30)*4;for(let k=0;k<5;k++)d.disk(xx-k*w*.58,Y,Math.max(.5,w*shape*(1-k*.13)),2.5,k===0?5:k===1?4:k===2?3:2,fade*pulse(v)*(1-k*.15))}for(const s of ps){const v=(u*2+s.u)%1;d.disk(X-v*49+s.k*8,-48+s.s*96+Math.sin(v*8+s.a)*9,1+s.k*2,1+s.k*2,s.k>.78?4:2,fade*pulse(v)*.75)}}
 }

 } },
} satisfies AuthoredEffect
