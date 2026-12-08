import type { AuthoredEffect } from '../../catalog.ts'
import { brush, particles, TAU, sat, smooth, ease, pulse, facet, sprayIce, crack } from '../../frostfall-primitives.ts'
import type { Point } from '../../../engine/pixels.ts'
const seed = 9110
const ps = particles(seed, 88)
export default {
  id: 'cryo-minefield', name: "Cryo Minefield", category: 'Ice', tags: ["Impacts"],
  description: "Seven buried frost charges unfold into angular snow-crystals, then erupt one by one into vertical frozen pillars.",
  size: [256, 256], origin: [128, 128], seed, span: 2, frames: 240, poster: 128, loop: false,
  palette: ["#102733", "#1f526b", "#3e9ab4", "#67d7e3", "#b7ffff", "#faffff"],
  program: { draw(p,t,layer,c) {
    if(t>=.985)return
    const d=brush(p,c), back=layer==='back'

    const fade=1-smooth((t-.82)/.165),nodes:Point[]=[[-79,36],[-48,65],[-24,22],[4,53],[34,21],[59,64],[81,36]]
    for(let i=0;i<nodes.length;i++){const [x,y]=nodes[i],q=smooth((t-i*.023)/.17),u=sat((t-.30-i*.057)/.31),a=q*fade,blast=pulse(u),idle=a*(1-smooth(u/.3));if(back){d.glow(x,y,19,14,2,idle*.22);d.glow(x,y-17,21,34,4,blast*.35);if(u>0)crack(d,x,y,23,ease(u),a*(1-u))}
    else{for(let k=0;k<6;k++){const b=k*TAU/6+t*2;facet(d,x+Math.cos(b)*6*q,y+Math.sin(b)*5*q,13*q,2.4*q,b,idle)}d.disk(x,y,5*q,4*q,1,idle);d.star(x,y,3*q,idle);if(u>0&&u<1){const h=50*ease(u),f=blast*fade;for(let k=0;k<5;k++){const z=(k-2)*5;facet(d,x+z,y-h*.32, h*(.76+.24*Math.cos(k*2)),4+blast*3,-Math.PI/2+z*.035,f)}d.arc(x,y,5+u*18,3+u*6,0,TAU,4,f*(1-u));sprayIce(d,ps.slice(i*12,i*12+12),x,y,u,fade,23)}}}

  } },
} satisfies AuthoredEffect
