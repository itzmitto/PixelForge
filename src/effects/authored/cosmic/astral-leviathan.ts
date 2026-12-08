import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, TAU, sat, smooth, ease, pulse } from '../../cataclysm-primitives.ts'
const seed = 806
const ps = particles(seed, 120)
export default {
 id: 'astral-leviathan', name: "Astral Leviathan", category: 'Cosmic', tags: ["Impacts"],
 description: "An alien star-jelly descends, unfurls ten tentacles and fires luminous pearls in staggered waves.", size: [256, 256], origin: [128, 128],
 seed, span: 2, frames: 330, poster: 186, loop: false,
 palette: ["#102139", "#27486d", "#427eb1", "#9d77c7", "#70e7dc", "#efffff"],
 program: { draw(p,t,layer,c) {
 if(t>=.985)return
 const d=brush(p,c), back=layer==='back'
 
 const q=smooth(t/.23),fade=1-smooth((t-.78)/.205),a=q*fade,cy=-27+Math.sin(t*TAU*2)*8,sw=1+.09*Math.sin(t*TAU*4)
 if(back){d.glow(0,cy,68,60,2,a*.24);for(const s of ps){const v=(t*2+s.u)%1;d.disk(s.a/TAU*150-75,cy+v*103-33,1+s.s*1.5,1+s.s*1.5,s.k>.8?4:2,pulse(v)*a*.45)}}
 for(let k=0;k<10;k++){if((k%2===0)!==back)continue;const bx=(k-4.5)*7.5;let X=bx,Y=cy+12;for(let j=1;j<=58;j++){const v=j/58,x=bx+Math.sin(v*8-t*TAU*3+k*.8)*v*(8+k%3*3)+bx*v*.52,y=cy+12+v*(63+9*Math.sin(k*2))*q;d.line(X,Y,x,y,Math.max(1,5*(1-v)),1,a*(1-v*.5));d.line(X-1,Y,x-1,y,Math.max(1,2.2*(1-v)),k%3?4:3,a*(1-v*.5));if(j%13===0)d.star(x,y,2,a*.6);X=x;Y=y}}
 if(!back){p.ellipse(0,cy,40*sw,31*q+.1,(x,y,z)=>{if(y>cy+11+Math.sin(x*.24+t*15)*3)return;const rib=Math.cos(x*.26/(sw)+Math.sin(y*.1)*.65);const light=sat(1-z*.6-(y-cy)/70);d.pixel(x,y,z>.86?3:rib>.77?4:light>.65?2:1,a*(z>.8?.94:.78));if(Math.sin(x*.77+y*.21+t*15)>.88&&z<.7)d.pixel(x,y,3,a*.35);if(y<cy-10&&rib>.8)d.pixel(x,y,5,a*.32);if(rib>.92&&y<cy)d.pixel(x,y,4,a*.55)})
 for(let i=0;i<7;i++){const x=(i-3)*9,y=cy+8+Math.sin(i*1.3)*2;d.gem(x,y,8,2.4,Math.PI/2,a);d.disk(x,y-12,2,2,5,a)}
 for(let j=0;j<7;j++){const u=(t-.36-j*.045)/.34;if(u<=0||u>=1)continue;const b=.35+j*.34,r=10+ease(u)*63,x=Math.cos(b)*r,y=cy+15+Math.sin(b)*r;d.glow(x,y,10,10,4,pulse(u)*a*.28);d.disk(x,y,4.2,4.2,3,pulse(u)*a);d.disk(x-1,y-1,2.3,2.3,5,pulse(u)*a);d.line(x-6*Math.cos(b),y-6*Math.sin(b),x,y,1,4,pulse(u)*a)} }

 } },
} satisfies AuthoredEffect
