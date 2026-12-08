import type { AuthoredEffect } from '../../catalog.ts'
import { seeded } from '../../../engine/painter.ts'
import { drawCaster, poseAt, poly, stroke } from '../../combat-actor.ts'
import type { Pose, PoseKey } from '../../combat-actor.ts'
import { pixel, smooth, fade, TAU } from '../../combat-weapons.ts'
import type { XY } from '../../combat-weapons.ts'

const seed=98123
const rng=seeded(seed)
const flecks=Array.from({length:110},()=>({x:rng()*2-1,y:rng(),a:rng()*TAU,r:rng(),v:rng()}))
const ready:Pose={root:0,hip:[0,-17],chest:[0,-30],elbow:[9,-23],hand:[13,-24],rear:[-7,-23],frontFoot:[8,-2],backFoot:[-8,-2]}
const trapped:Pose={...ready,hip:[0,-15],chest:[-2,-28],elbow:[9,-34],hand:[15,-38],rear:[-16,-32],frontFoot:[10,-2],backFoot:[-10,-2]}
const keys:readonly PoseKey[]=[[0,ready],[.28,ready],[.7,trapped],[3.1,trapped],[3.32,{...ready,hip:[0,-11],chest:[1,-23],hand:[16,-16],rear:[-16,-18]}],[4.3,ready],[5,ready]]
// Angular panes grow independently from the ground, then separate as rigid shards.
const panes:readonly (readonly XY[])[]=[
 [[-29,-3],[-25,-35],[-11,-52],[-5,-16],[-13,0]],
 [[-13,0],[-5,-16],[-11,-52],[3,-65],[9,-32],[8,0]],
 [[8,0],[9,-32],[3,-65],[22,-48],[29,-18],[25,-3]],
 [[-29,-3],[-34,-16],[-25,-35],[-17,-15],[-13,0]],
 [[25,-3],[29,-18],[22,-48],[34,-29],[35,-10]],
]
function make(show:boolean):AuthoredEffect{return {
 id:'cryostasis-lock',name:'Cryostasis Lock',category:'Ice',tags:['Character Effects','Impacts'],description:'Frost climbs the knight, locking him in a faceted crystal shell before a violent thaw.',size:[192,160],origin:[96,119],seed,span:2,frames:150,poster:66,loop:false,palette:['#101f40','#244c7e','#3689b5','#70c6e8','#c0f1ff','#f4ffff'],
 program:{draw(p,phase,layer,c){if(phase>=149/150)return
 const t=phase*5,a=smooth(t/.2)*fade(t,4.35,4.93),g=smooth((t-.25)/.8),burst=smooth((t-3.1)/.7),ice=g*fade(t,3.1,3.85)
 if(layer==='back'){
   p.glow(0,-29,49,49,[63,174,240],a*(ice*.26+Math.max(0,1-Math.abs(t-3.1)/.22)*.45))
   for(const f of flecks){const x=f.x*49,y=-2-Math.abs(f.x)*3-f.r*8;const q=smooth((t-Math.abs(f.x)*.5)/.35)*fade(t,3.3,4.8);pixel(p,x,y,c[f.v>.8?4:2],q*.7*a);if(f.r>.82)stroke(p,[x,y],[x+f.x*4,y-4-f.v*7],.5,c[3],q*.7*a)}
   for(let i=0;i<panes.length;i++){const q=smooth((t-.4-i*.11)/.55);if(q>0&&ice>0)poly(p,panes[i].map(([x,y])=>[x,y*q]),c[1],q*ice*.5*a)}
   return
 }
 if(show)drawCaster(p,poseAt(keys,t),t,a)
 for(let i=0;i<panes.length;i++){
   const q=smooth((t-.4-i*.11)/.55);if(q<=0||ice<=0)continue
   const pts=panes[i].map(([x,y])=>[x,y*q] as XY)
   poly(p,pts,c[i%2?2:3],ice*.35*a)
   for(let j=0;j<pts.length;j++)stroke(p,pts[j],pts[(j+1)%pts.length],.65,c[i===1?4:3],ice*.86*a)
   stroke(p,pts[1],pts[pts.length-1],.5,c[4],ice*.55*a)
 }
 // Local frost climbs the body as a jagged, partially transparent crystalline coating.
 for(const f of flecks){const y=-f.y*47,x=f.x*(9+6*Math.sin(f.y*Math.PI));const q=smooth((t-.25-f.y*.7)/.24)*ice*a; if(q>0){pixel(p,x,y,c[f.v>.7?5:3],q*.85);if(f.r>.8)pixel(p,x+1,y-1,c[4],q)}}
 if(t>1.3&&t<3.1){const scan=-66+((t-1.3)%1.3)/1.3*72;for(let x=-28;x<=28;x++){const y=scan+x*.45;if(y<-3&&y>-50)pixel(p,x,y,c[5],ice*.65*a*(1-Math.abs(x)/30))}}
 if(t>2.65&&t<3.25){const q=smooth((t-2.65)/.4)*fade(t,3.1,3.25);for(let i=0;i<6;i++){const b=i*TAU/6;let v:XY=[0,-29];for(let j=1;j<=6;j++){const w:XY=[Math.cos(b)*j*4+Math.sin(j*3+i)*3,-29+Math.sin(b)*j*5];stroke(p,v,w,.5,c[5],q*a);v=w}}}
 if(t>=3.1&&t<4.4){const u=(t-3.1)/1.3,opacity=fade(t,3.15,4.4)*a
   for(const f of flecks){const x=f.x*(16+burst*61)*(.4+f.v*.6),y=-10-f.y*48+Math.sin(f.a)*burst*18+u*u*23;const l=2+f.r*7,ang=f.a+u*5;const dx=Math.cos(ang)*l,dy=Math.sin(ang)*l;poly(p,[[x+dx,y+dy],[x-dy*.3,y+dx*.3],[x-dx,y-dy],[x+dy*.3,y-dx*.3]],c[f.v>.7?4:2],opacity);stroke(p,[x,y],[x+dx,y+dy],.5,c[5],opacity*.85)}
 }
 }} }}
export const cryostasisLockPreview=make(true)
export default make(false)
