import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, TAU, smooth, pulse } from '../../cataclysm-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 807
const ps = particles(seed, 120)
export default {
 id: 'reality-fracture', name: "Reality Fracture", category: 'Cosmic', tags: ["Impacts"],
 description: "An irregular window into space fractures into independently rotating mirror plates before collapsing inward.", size: [256, 256], origin: [128, 128],
 seed, span: 2, frames: 240, poster: 138, loop: false,
 palette: ["#10192d", "#344472", "#586dab", "#b482dc", "#8fe6ed", "#fff4ff"],
 program: { draw(p,t,layer,c) {
 if(t>=.985)return
 const d=brush(p,c), back=layer==='back'
 
 const q=smooth(t/.2),breakup=smooth((t-.34)/.32),collapse=smooth((t-.67)/.23),fade=1-smooth((t-.86)/.125),a=q*fade
 const verts:Point[]=[[-45,-52],[-5,-64],[43,-47],[58,-10],[49,38],[10,56],[-35,49],[-58,12],[-59,-23]]
 if(back){d.glow(0,0,86,80,2,a*.22);for(const s of ps){const b=s.a,r=(22+s.v*72)*(1-collapse*.8);d.pixel(Math.cos(b)*r,Math.sin(b)*r,2+Math.floor(s.k*3),a*pulse((t*2+s.u)%1)*.68)}}
 else{for(let k=0;k<verts.length;k++){const A=verts[k],B=verts[(k+1)%verts.length],cx=(A[0]+B[0])/3,cy=(A[1]+B[1])/3,angle=k*TAU/9,drift=breakup*(1-collapse),rot=drift*Math.sin(k*4)*.85;const tr=(x:number,y:number):Point=>[(cx+(x-cx)*Math.cos(rot)-(y-cy)*Math.sin(rot)+Math.cos(angle)*drift*35)*q*(1-collapse*.87),(cy+(x-cx)*Math.sin(rot)+(y-cy)*Math.cos(rot)+Math.sin(angle)*drift*35)*q*(1-collapse*.87)];const O=tr(0,0),V=tr(...A),W=tr(...B),M=tr((A[0]+B[0])*.28,(A[1]+B[1])*.28);d.poly([O,V,W],1+k%2,a*.92);d.poly([O,V,M],2+k%2,a*.75);d.line(...V,...W,2,4,a);d.line(...O,...V,1,5,a*.8);d.line(...O,...W,1,3,a);for(let j=0;j<12;j++){const s=ps[k*12+j],u=s.u,v=s.v*(1-u),P=tr(A[0]*u+B[0]*v,A[1]*u+B[1]*v);d.pixel(...P,s.k>.8?5:3,a*.83)}if(k%2===0)d.star(...M,3,a*.85)}
 if(t>.67){const flash=pulse(collapse)*fade;d.glow(0,0,45,45,4,flash*.65);d.star(0,0,38*flash,flash);for(const s of ps){const r=(1-collapse)*s.v*98;d.line(Math.cos(s.a)*r,Math.sin(s.a)*r,Math.cos(s.a)*(r+5),Math.sin(s.a)*(r+5),1,4,fade*pulse(collapse))}}
 }

 } },
} satisfies AuthoredEffect
