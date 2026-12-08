import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, TAU, sat, smooth, ease, pulse } from '../../cataclysm-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 801
const ps = particles(seed, 120)
export default {
 id: 'heaven-splitter', name: "Heaven Splitter", category: 'Cosmic', tags: ["Impacts"],
 description: "A celestial greatsword descends through a slit in the sky and fractures the ground into luminous plates.", size: [256, 256], origin: [128, 128],
 seed, span: 2, frames: 300, poster: 170, loop: false,
 palette: ["#131831", "#34336b", "#5556b2", "#8c9feb", "#c6efff", "#fff8d5"],
 program: { draw(p,t,layer,c) {
 if(t>=.985)return
 const d=brush(p,c), back=layer==='back'
 
 const open=smooth(t/.19),fall=smooth((t-.25)/.28),hit=.53,u=sat((t-hit)/.43),fade=1-smooth((t-.76)/.215)
 const cy=-49+fall*48, a=open*fade
 if(back){
  const slit=18*open*(1-smooth((t-.45)/.2));d.glow(0,-69,55,43,2,slit*.021)
  for(let y=-104;y<-35;y++){const w=slit*Math.sin((y+104)/69*Math.PI);const x=Math.sin(y*.19+t*20)*4;d.line(x-w,y,x+w,y,1,0,a);d.pixel(x-w,y,3,a);d.pixel(x+w,y,4,a)}
  if(t>hit){d.glow(0,51,74,37,3,fade*(1-u)*.55);for(let k=0;k<8;k++){const a0=k*TAU/8+.15;let x=0,y=51;for(let j=1;j<=7;j++){const v=j/7,r=90*ease(u*2)*v;const X=Math.cos(a0)*r+Math.sin(j*3+k)*5*v,Y=51+Math.sin(a0)*r*.35;d.line(x,y,X,Y,3,0,fade);d.line(x,y,X,Y,1,4,fade*(1-u*.6));x=X;y=Y}}}
  for(const s of ps){const v=(t*2+s.u)%1;d.pixel(s.a/TAU*150-75,-95+v*153,s.k>.7?4:2,pulse(v)*a*.65)}
 }else{
  const sword= a*(1-smooth((t-.62)/.2)), scale=.55+open*.45;const tr=(x:number,y:number):Point=>[x*scale,cy+y*scale]
  if(sword>0){
   d.poly([tr(-15,-27),tr(-11,21),tr(0,53),tr(11,21),tr(15,-27),tr(0,-36)],1,sword)
   d.poly([tr(-15,-27),tr(0,-36),tr(0,53),tr(-11,21)],3,sword)
   d.poly([tr(0,-36),tr(15,-27),tr(11,21),tr(0,53)],2,sword)
   d.line(...tr(0,-30),...tr(0,44),2,5,sword)
   for(const side of [-1,1]){d.poly([tr(0,-27),tr(side*30,-41),tr(side*23,-21),tr(side*8,-18)],3,sword);d.line(...tr(side*5,-27),...tr(side*28,-40),1,4,sword)}
   d.line(...tr(0,-30),...tr(0,-48),7,1,sword);for(let j=0;j<5;j++)d.line(...tr(-3,-34-j*3),...tr(3,-36-j*3),1,4,sword)
   d.gem(0,cy-51*scale,13*scale,5*scale,-Math.PI/2,sword)
   for(let j=0;j<4;j++)d.gem(0,cy+(-14+j*12)*scale,7*scale,2.5*scale,Math.PI/2,sword)
  }
  if(t>hit){const flash=(1-smooth(u/.15))*fade;d.star(0,54,30*flash,flash);d.glow(0,54,49,26,4,flash*.65); for(let j=0;j<12;j++){const v=j/12,b=j*TAU/12;d.line(Math.cos(b)*9,54+Math.sin(b)*3,Math.cos(b)*(24+ease(u)*40),54+Math.sin(b)*(12+ease(u)*14),1+2*flash,3,fade*(1-u)*(.5+v*.5))}for(const s of ps){const r=ease(u)*s.v*92,x=Math.cos(s.a)*r,y=52+Math.sin(s.a)*r*.35-45*Math.sin(Math.PI*u)*s.s;d.gem(x,y,3+9*s.k,1+s.s*2,s.a+u*5,fade*(1-u)*s.v)}}
 }

 } },
} satisfies AuthoredEffect
