import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'
import { drawCaster } from '../../combat-actor.ts'
import type { Pose } from '../../combat-actor.ts'

const seed = 19827
const random = seeded(seed)
const tau = Math.PI * 2
const sparks = Array.from({length: 34}, () => ({ a: random()*tau, u: random(), s: random(), d: random() }))
const clamp = (v:number) => Math.max(0, Math.min(1,v))
const radius = 36
const cy = -25

function makeAegis(character:boolean): AuthoredEffect {
  return {
    id: 'aureate-aegis', name: 'Aureate Aegis', category: 'Holy',
    tags: ['Character Effects'],
    description: 'A luminous golden ward surrounds its caster, with flowing inscriptions, a sweeping reflection and orbiting sparks.',
    size: [128,112], origin: [64,90], span: 2, frames: 120, poster: 34, loop: true, seed,
    palette: ['#30211b','#805124','#bb832f','#e9b64d','#ffe49a','#fffce4'],
    program: { draw(p, phase, layer, c) {
      const u = phase % 1, t = u*tau
      const front = layer === 'front'
      const r = radius + .65*Math.sin(2*t)
      const ry = r*1.04
      const px = (x:number,y:number,k:number,a:number) => p.plot(Math.round(x),Math.round(y),ink(c[k]),clamp(a))
      const rgb = ink(c[3]); const light = [rgb[0],rgb[1],rgb[2]] as const
      if (!front) {
        p.glow(0,cy,45,47,light,.10)
        // A ground seal, with its back half beneath the actor.
        for (let j=0;j<130;j++) {
          const a=j/130*tau
          if(Math.sin(a)>0)continue
          px(Math.cos(a)*25,Math.sin(a)*6,3,.52)
          if(j%8<3)px(Math.cos(a)*21,Math.sin(a)*5,4,.65)
        }
      } else if (character) {
        const cel = Math.floor(u*48+1e-8)/48*tau
        const crouch = 1+.8*Math.cos(cel*2)
        const pose:Pose={root:0,hip:[-1,-17+crouch],chest:[-2,-30+crouch],elbow:[6,-24+crouch],hand:[13,-27+crouch],rear:[7,-19+crouch],frontFoot:[10,-2],backFoot:[-10,-2]}
        drawCaster(p,pose,t*4/7,1)
      }
      // Project a translucent spherical surface, in separate back and front passes.
      // Curved luminous filaments are sampled on its surface, rather than drawn as flat rings.
      p.ellipse(0,cy,r,ry,(x,y,d)=>{
        const nx=x/r, ny=(y-cy)/ry
        const z=Math.sqrt(Math.max(0,1-d))*(front?1:-1)
        const az=Math.atan2(nx,z)
        const tilt=ny*.38
        const filament=Math.abs(Math.sin(5*(az+t*.4)+ny*2.7+tilt))
        const band=Math.abs(ny-.14*Math.cos(az*2+t))
        const rim=Math.max(0,(d-.78)/.22)
        const sheenCenter=-1.6+3.2*(.5-.5*Math.cos(t))
        const sheen=Math.max(0,1-Math.abs(nx+ny*.65-sheenCenter)/.22)
        const base=(front?.025:.045)+rim*rim*(front?.22:.12)
        px(x,y,3,base)
        if(filament<.12 || band<.028)px(x,y,4,(front?.28:.12)+rim*.24)
        if(front && sheen>0)px(x,y,4,sheen*.17)
        if(front && d>.93)px(x,y,4,.45+Math.max(0,-nx-ny)*.16)
        if(front && d>.975)px(x,y,sheen>.45?5:3,.65)
      })
      if(!front)return
      // Short bright arcs and an asymmetric reflection keep the dome dimensional.
      for(let j=0;j<128;j++){
        const a=j/128*tau, x=Math.cos(a)*r,y=cy+Math.sin(a)*ry
        const bright=Math.max(0,Math.cos(a+2.25))**4
        const pulse=.5+.5*Math.cos(a*2-t*3)
        px(x,y,bright>.42?5:4,.64+bright*.3)
        if(j%5!==0)px(Math.cos(a)*(r-1),cy+Math.sin(a)*(ry-1),3,.25+pulse*.36)
      }
      for(let j=0;j<27;j++){
        const a=3.63+j*.022
        px(Math.cos(a)*r*.77,cy+Math.sin(a)*ry*.77,5,.88*Math.sin(j/27*Math.PI))
      }
      for(let j=0;j<100;j++){
        const a=j/100*tau
        if(Math.sin(a)<0)continue
        px(Math.cos(a)*25,Math.sin(a)*6,4,.78)
      }
      for(const s of sparks){
        const age=(u+s.u)%1,a=s.a+t*(s.d>.55?2:1)
        const d=r+2+age*7*s.s,x=Math.cos(a)*d,y=cy+Math.sin(a)*d
        const alpha=Math.sin(Math.PI*age)**2*(.3+.7*s.s)
        px(x,y,s.s>.6?5:3,alpha)
        if(s.s>.87){px(x-1,y,4,alpha*.65);px(x+1,y,4,alpha*.65);px(x,y-1,4,alpha*.6);px(x,y+1,4,alpha*.6)}
      }
      for(const off of [0,Math.PI]){
        const a=t+off,x=Math.cos(a)*r,y=cy+Math.sin(a)*ry
        p.glow(x,y,6,6,light,.28)
        px(x,y,5,1);px(x-1,y,4,.9);px(x+1,y,4,.9);px(x,y-1,4,.8);px(x,y+1,4,.8)
      }
    }},
  }
}
export const aureateAegisPreview = makeAegis(true)
export default makeAegis(false)
