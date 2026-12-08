import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, smooth, pulse } from '../../cataclysm-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 804
const ps = particles(seed, 120)
export default {
 id: 'orions-wrath', name: "Orion's Wrath", category: 'Cosmic', tags: ["Projectiles"],
 description: "A constellation forms a carved celestial bow, draws a luminous string and releases a splitting arrow.", size: [256, 192], origin: [128, 96],
 seed, span: 2, frames: 180, poster: 114, loop: false,
 palette: ["#142638", "#23516c", "#478cae", "#81c9db", "#ffdf91", "#fffcec"],
 program: { draw(p,t,layer,c) {
 if(t>=.985)return
 const d=brush(p,c), back=layer==='back'
 
 const q=smooth(t/.2),draw=smooth((t-.2)/.26),shot=smooth((t-.49)/.29),fade=1-smooth((t-.79)/.195),a=q*fade
 const bowX=-36, bowAlpha=a*(1-smooth((t-.63)/.24))
 const curve=(u:number):Point=>[bowX+Math.sin(u*Math.PI)*31,-66+132*u]
 if(back){d.glow(-20,0,61,72,2,bowAlpha*.18);for(const s of ps){const v=(t*2+s.u)%1;d.pixel(-82+s.v*114,-73+s.k*146,2+Math.floor(s.s*3),a*pulse(v)*.46)}
 }else{
 let last=curve(0);for(let j=1;j<=64;j++){const u=j/64,V=curve(u),w=2+5*Math.sin(u*Math.PI);d.line(...last,...V,w+2,1,bowAlpha);d.line(...last,...V,w,3,bowAlpha);d.line(...last,...V,1,2,bowAlpha);d.line(last[0]-1,last[1],V[0]-1,V[1],1,4,bowAlpha);if(j%8===0){d.gem(V[0],V[1],10,3,j<32?-.5:.5,bowAlpha)}last=V}
 const stringX=bowX-34*draw*(1-smooth((t-.49)/.035));d.line(bowX,-66,stringX,0,1,5,bowAlpha);d.line(stringX,0,bowX,66,1,5,bowAlpha)
 const x=-22+shot*112,head=t<.49?stringX+48:x
 if(t<.68){d.line(head-42,0,head,0,3,2,a);d.line(head-41,0,head,0,1,5,a);d.gem(head,0,26,6,0,a);for(const sign of [-1,1])d.poly([[head-37,0],[head-49,sign*7],[head-46,0]],4,a)}
 if(t>.55){const split=smooth((t-.55)/.27);for(let j=-2;j<=2;j++){const X=12+split*(73-Math.abs(j)*8),Y=j*split*24;d.gem(X,Y,23,3.8,j*.2,fade);d.line(X-28,Y-j*5,X-8,Y,2,3,fade*.8);d.star(X,Y,5,fade)}}
 }

 } },
} satisfies AuthoredEffect
