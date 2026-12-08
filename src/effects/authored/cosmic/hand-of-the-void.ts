import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, TAU, smooth, pulse } from '../../cataclysm-primitives.ts'
const seed = 803
const ps = particles(seed, 120)
export default {
 id: 'hand-of-the-void', name: "Hand of the Void", category: 'Cosmic', tags: ["Impacts"],
 description: "An articulated astral hand emerges from a rift, closes its fingers into a fist, and crushes a star.", size: [256, 256], origin: [128, 128],
 seed, span: 2, frames: 240, poster: 115, loop: false,
 palette: ["#10132a", "#322d63", "#6257a7", "#aa85df", "#89e1ed", "#fff0ff"],
 program: { draw(p,t,layer,c) {
 if(t>=.985)return
 const d=brush(p,c), back=layer==='back'
 
 const emerge=smooth(t/.25),close=smooth((t-.38)/.25),crush=smooth((t-.65)/.18),fade=1-smooth((t-.78)/.205),a=emerge*fade,cy=39-emerge*44
 if(back){d.glow(0,40,67,48,2,a*.27);for(let j=0;j<3;j++)d.arc(0,50,45+j*10,12+j*4,0,TAU,2+j,a*.45,2);for(const s of ps){const v=(t*2+s.u)%1;d.pixel(Math.cos(s.a)*(20+v*69),50-v*75+Math.sin(s.a)*12,s.k>.8?4:2,a*pulse(v)*.65)}}
 else{
 const palm=[[-22,cy+26],[-31,cy-5],[-19,cy-26],[17,cy-26],[32,cy-6],[22,cy+26],[11,cy+49],[-12,cy+49]] as const
 d.poly(palm,1,a);d.poly([[-22,cy+26],[-19,cy-22],[0,cy-29],[14,cy+9],[0,cy+31]],2,a);d.poly([[0,cy-29],[17,cy-26],[32,cy-6],[14,cy+9]],3,a);d.gem(0,cy+4,30,11,-Math.PI/2,a);for(let j=0;j<5;j++){const x=(j-2)*9;d.line(x*.6,cy+29,x,cy+7,1,3,a*.8);d.line(x,cy+7,x*1.25,cy-17,1,4,a*.54)}
 for(let f=0;f<5;f++){const thumb=f===0;const bx=thumb?-25:-20+(f-1)*14,by=cy+(thumb?1:-21),length=thumb?38:49+(f===2?10:f===4?-10:0);const angle=thumb?-2.65+close*1.35:-Math.PI/2+(f-2.5)*.19+close*(f<3?.74:-.74);let X=bx,Y=by;for(let j=0;j<3;j++){const b=angle+(thumb?1:f<3?1:-1)*close*j*.86,L=length*(j===0?.42:j===1?.34:.24),x=X+Math.cos(b)*L*emerge,y=Y+Math.sin(b)*L*emerge,w=11-j*2;d.line(X,Y,x,y,w,1,a);d.line(X-1,Y-1,x-1,y-1,w*.62,2,a);d.line(X-2,Y-2,x-2,y-2,1,4,a*.85);d.disk(x,y,w*.35,w*.35,3,a);X=x;Y=y}}
 const orb=12*(1-close*.72)*(1-crush);if(orb>0){d.glow(0,cy-35,25,25,4,a*.33);d.disk(0,cy-35,orb,orb,4,a);d.disk(-2,cy-37,orb*.54,orb*.54,5,a)}
 if(t>.65){for(const s of ps){const r=(1-(1-crush)**2)*s.v*80;const x=Math.cos(s.a)*r,y=cy-20+Math.sin(s.a)*r*.75;d.gem(x,y,4+s.s*9,1.8,s.a+crush*4,a*(1-crush*.6))}d.star(0,cy-24,28*(1-crush),fade)}
 }

 } },
} satisfies AuthoredEffect
