import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, TAU, sat, smooth, pulse, facet, sprayIce, snow } from '../../frostfall-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 9102
const ps = particles(seed, 88)
export default {
  id: 'rime-hydra', name: "Rime Hydra", category: 'Ice', tags: ["Impacts"],
  description: "Three articulated ice serpents rise from a frozen base and spit separate volleys of crystalline teeth.",
  size: [256, 256], origin: [128, 128], seed, span: 2, frames: 240, poster: 132, loop: false,
  palette: ["#0b202e", "#1a5064", "#3b91a1", "#7ed8e0", "#bbfff1", "#f4ffff"],
  program: { draw(p,t,layer,c) {
    if(t>=.985)return
    const d=brush(p,c), back=layer==='back'

    const q=smooth(t/.24),fade=1-smooth((t-.79)/.195),a=q*fade
    if(back){d.glow(0,29,79,56,2,a*.26);snow(d,ps,t,a*.6,0,-10);d.arc(0,67,61,13,Math.PI,TAU,3,a,2)}
    for(let i=0;i<3;i++){if((i===1)!==!back)continue;const side=i-1,tilt=side*.45,fire=.42+i*.09,shot=sat((t-fire)/.3),recoil=pulse(shot)*7
      const path=(v:number):Point=>[side*14+side*v*36+Math.sin(v*5+t*18+i)*v*8,63-v*(89+(i===1?17:0))*q+recoil*v]
      for(let j=0;j<39;j++){const v=j/38,V=path(v),w=(9-4*v)*q;d.disk(...V,w+1,w+1,0,a);d.disk(V[0]-1,V[1]-1,w,w*.9,2,a);d.line(V[0]-w*.6,V[1]-1,V[0],V[1]-w*.7,1,4,a);if(j%4===0)d.arc(V[0],V[1],w*.8,w*.5,0,Math.PI,3,a*.8);if(j%5===0)facet(d,V[0]-side*w*.5,V[1]-4,12*q,2.5*q,-Math.PI/2+tilt,a)}
      const [x,y]=path(1),look=side===-1?-1:1,open=pulse(shot)*9;const T=(X:number,Y:number):Point=>[x+look*X*q,y+Y*q]
      d.poly([T(-8,8),T(-11,-9),T(1,-15),T(14,-7),T(24,-4),T(15,3),T(1,3)],1,a);d.poly([T(-9,-7),T(1,-15),T(14,-7),T(24,-4),T(4,-3)],3,a);d.poly([T(-2,5),T(15,5+open),T(21,3+open),T(15,10+open),T(-4,9)],2,a)
      d.pixel(...T(8,-7),5,a);d.pixel(...T(9,-7),0,a);facet(d,x-look*8,y-13,17*q,3*q,-Math.PI/2-look*.4,a);for(let k=0;k<3;k++)facet(d,x+look*(8+k*5)*q,y+4,6*q,1.3*q,Math.PI/2,a)
      if(t>fire&&shot<1){for(let j=0;j<5;j++){const v=sat(shot*1.4-j*.1);if(v<=0||v>=1)continue;facet(d,x+look*(21+v*26),y+5+v*(j-2)*13,18,3,look===1?0:Math.PI,a*pulse(v))}}
    }
    if(!back&&t>.68)sprayIce(d,ps,0,61,(t-.68)/.30,fade,83)

  } },
} satisfies AuthoredEffect
