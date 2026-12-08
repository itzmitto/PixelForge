import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, TAU, smooth, ease, pulse, facet, sprayIce, crack } from '../../frostfall-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 9103
const ps = particles(seed, 88)
export default {
  id: 'avalanche-breaker', name: "Avalanche Breaker", category: 'Ice', tags: ["Impacts"],
  description: "A moving wall of faceted glacial boulders tumbles across the arena and collapses into powdered snow.",
  size: [256, 256], origin: [128, 128], seed, span: 2, frames: 210, poster: 100, loop: false,
  palette: ["#111e35", "#244868", "#4080aa", "#7bc6e0", "#c1efff", "#f4ffff"],
  program: { draw(p,t,layer,c) {
    if(t>=.985)return
    const d=brush(p,c), back=layer==='back'

    const q=smooth(t/.18),advance=smooth((t-.14)/.55),fade=1-smooth((t-.78)/.205),a=q*fade,x=-49+advance*96
    if(back){d.glow(x,36,49,39,2,a*.22);for(const s of ps){const v=(t*3+s.u)%1;const X=x-3-v*38+s.k*8,Y=55-v*34+s.s*12;if(X< -113)continue;d.disk(X,Y,3+v*9,3+v*7,2,a*pulse(v)*.28);d.pixel(X-2,Y-3,4,a*pulse(v)*.45)}}
    else{for(let i=0;i<19;i++){const s=ps[i],X=x+(s.u-.5)*74,Y=58-s.v*65-7*Math.abs(Math.sin(t*23+s.a)),r=(11+s.s*16)*q;const b=t*11+s.a;const tr=(a:number,v:number):Point=>[X+Math.cos(a+b)*r*v,Y+Math.sin(a+b)*r*v];const P=Array.from({length:7},(_,k)=>tr(k*TAU/7,.78+.22*Math.sin(k*9+i)**2));d.poly(P,1,a);for(let k=0;k<7;k++){d.poly([tr(0,.15),P[k],P[(k+1)%7]],2+k%3,a);d.line(...P[k],...P[(k+1)%7],1,k%2?3:4,a*.85)}d.line(...P[1],...tr(3,.3),1,5,a*.8)}
      for(let j=0;j<7;j++){const v=j/6;facet(d,x-22+v*32,55-35*Math.sin(v*Math.PI),22*q,4,-1.7-v*.3,a)}
      if(t>.66){const u=(t-.66)/.32;crack(d,49,70,55,ease(u),fade);sprayIce(d,ps,49,55,u,fade,58)}
    }

  } },
} satisfies AuthoredEffect
