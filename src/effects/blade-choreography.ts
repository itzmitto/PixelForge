import type { AuthoredEffect } from './catalog.ts'
import type { Painter } from '../engine/painter.ts'
import { ink, seeded } from '../engine/painter.ts'
import { drawCaster, drawSentinel, handAt, poly, stroke } from './combat-actor.ts'
import type { Pose } from './combat-actor.ts'
import { smooth, sat, pixel, fade, TAU } from './combat-weapons.ts'
import type { XY } from './combat-weapons.ts'

type Key = readonly [number, Pose, number]
type Cut = {start:number;hit:number;end:number;stop:number;power:number}
type Style = 'riposte'|'cleaver'|'crosscut'
type Spec = Pick<AuthoredEffect,'id'|'name'|'category'|'description'|'seed'|'frames'|'poster'|'palette'> & {style:Style;keys:readonly Key[];cuts:readonly Cut[];length:number}
export const guard:Pose={root:-58,hip:[0,-17],chest:[0,-30],elbow:[8,-23],hand:[13,-24],rear:[-7,-23],frontFoot:[9,-2],backFoot:[-8,-2]}
const mix=(a:number,b:number,q:number)=>a+(b-a)*q
const mixPt=(a:XY,b:XY,q:number):XY=>[mix(a[0],b[0],q),mix(a[1],b[1],q)]
function sample(keys:readonly Key[],t:number){
 let k=0;while(k<keys.length-2&&t>=keys[k+1][0])k++
 const [ta,a,aa]=keys[k],[tb,b,ab]=keys[k+1],q=smooth((t-ta)/(tb-ta))
 const pose:Pose={root:mix(a.root,b.root,q),hip:mixPt(a.hip,b.hip,q),chest:mixPt(a.chest,b.chest,q),elbow:mixPt(a.elbow,b.elbow,q),hand:mixPt(a.hand,b.hand,q),rear:mixPt(a.rear,b.rear,q),frontFoot:mixPt(a.frontFoot,b.frontFoot,q),backFoot:mixPt(a.backFoot,b.backFoot,q)}
 return {pose,hand:handAt(pose),angle:mix(aa,ab,q)}
}
function clock(t:number,cuts:readonly Cut[]){let offset=0;for(const cut of cuts){const start=cut.hit+offset;if(t<start)break;if(t<start+cut.stop)return cut.hit;offset+=cut.stop}return t-offset}
function bladePoint(hand:XY,a:number,u:number,v=0):XY{return [hand[0]+Math.cos(a)*u-Math.sin(a)*v,hand[1]+Math.sin(a)*u+Math.cos(a)*v]}
function weapon(p:Painter,hand:XY,a:number,len:number,wide:number,c:readonly string[],opacity:number,charge:number){
 const P=(u:number,v:number)=>bladePoint(hand,a,u,v)
 const face=(pts:readonly XY[],col:string)=>poly(p,pts.map(v=>P(...v)),col,opacity)
 face([[-9,-2],[3,-2],[3,2],[-9,2]],'#211a24');stroke(p,P(-8,0),P(0,0),.9,'#b69067',opacity)
 face([[1,-7],[4,-7],[7,-2],[7,2],[4,7],[1,7],[2,0]],'#614239');stroke(p,P(3,-6),P(4,6),.85,'#d7bd85',opacity)
 face([[5,-wide],[len-10,-wide*.7],[len,0],[len-10,wide*.7],[5,wide]],'#162330')
 face([[7,-wide+1],[len-10,-wide*.7+1],[len-2,0],[7,0]],'#e4f0ef')
 face([[7,0],[len-2,0],[len-10,wide*.7-1],[7,wide-1]],'#7e9cad')
 stroke(p,P(7,0),P(len-3,0),.65,c[5],opacity*charge)
 if(charge>0)p.glow(...P(len*.6,0),18,16,rgb(c[3]),opacity*charge*.32)
}
function rgb(c:string):readonly [number,number,number]{const [r,g,b]=ink(c);return [r,g,b]}
// Sweep the actual sampled weapon, not a circle floating apart from its tip.
function trail(p:Painter,s:Spec,t:number,cut:Cut,c:readonly string[],alpha:number){
 const latest=Math.min(t,cut.end),earliest=Math.max(cut.start,t-.30)
 if(latest<=earliest)return
 const n=28
 for(let i=0;i<n;i++){
  const a=sample(s.keys,mix(earliest,latest,i/n)),b=sample(s.keys,mix(earliest,latest,(i+1)/n))
  const age=t-mix(earliest,latest,i/n),f=(1-sat(age/.30))**1.5*alpha
  const tipA=bladePoint(a.hand,a.angle,s.length),tipB=bladePoint(b.hand,b.angle,s.length)
  const r=s.length*(.68+.21*sat(age/.3)),innerA=bladePoint(a.hand,a.angle,r),innerB=bladePoint(b.hand,b.angle,r)
  poly(p,[innerA,tipA,tipB,innerB],c[2],f*.75)
  poly(p,[bladePoint(a.hand,a.angle,s.length-4),tipA,tipB,bladePoint(b.hand,b.angle,s.length-4)],c[4],f)
  stroke(p,tipA,tipB,.75,c[5],f)
  if(i%5===0)p.glow(...tipB,11,11,rgb(c[3]),f*.30)
 }
}
export function makeBlade(s:Spec,show:boolean):AuthoredEffect{
 const random=seeded(s.seed)
 const motes=Array.from({length:46},()=>({a:random()*TAU,r:random(),v:random(),delay:random()*.08}))
 const duration=s.frames/30
 return {id:s.id,name:s.name,category:s.category,description:s.description,seed:s.seed,frames:s.frames,poster:s.poster,palette:s.palette,size:[256,160],origin:[128,119],span:2,tags:['Melee','Impacts','Character Effects'],loop:false,program:{draw(p,phase,layer,c){
  if(phase>=(s.frames-1)/s.frames)return
  const raw=phase*duration,t=clock(raw,s.cuts),a=smooth(raw/.18)*fade(raw,duration-.5,duration-.04),{pose,hand,angle}=sample(s.keys,t)
  const last=s.cuts[s.cuts.length-1],hit=s.cuts.reduce((m,h,i)=>t>=h.hit&&!(s.style==='riposte'&&i===0)?Math.max(m,Math.exp(-(t-h.hit)*11)*h.power):m,0)
  const charge=(.3+.7*smooth((t-.18)/.5))*fade(t,last.hit,last.hit+.5)
  if(layer==='back'){
   if(hit>0)p.glow(59,-23,34,32,rgb(c[3]),a*hit*.43)
   if(s.style==='cleaver'&&t>=last.hit){const u=(t-last.hit)/.72;if(u<1){const r=8+u*42;p.glow(50,-1,r,10,rgb(c[2]),a*(1-u)*.5)}}
   if(s.style==='riposte'&&t>.2&&t<.84){const u=smooth((t-.2)/.64),x=59-47*u;p.glow(x,-27,13,13,rgb(c[3]),a*.45)}
   return
  }
  if(show){drawCaster(p,pose,t,a);weapon(p,hand,angle,s.length,s.style==='cleaver'?6:4,c,a,charge);drawSentinel(p,59,Math.min(1,hit)*10,Math.min(1,hit),a)}
  if(s.style==='riposte'&&t>.2&&t<.84){const u=smooth((t-.2)/.64),x=59-47*u;stroke(p,[x+17,-27],[x,-27],2.2,c[2],a);stroke(p,[x+8,-27],[x,-27],.95,c[5],a);poly(p,[[x-5,-27],[x+2,-30],[x+5,-27],[x+2,-24]],c[4],a)}
  for(const cut of s.cuts){
   trail(p,s,t,cut,c,a)
   const dt=t-cut.hit;if(dt<0||dt>1.0)continue
   const k=sample(s.keys,cut.hit),tip=bladePoint(k.hand,k.angle,s.length),x=tip[0],y=tip[1],flash=(1-sat(dt/.16))**2*a*cut.power
   if(flash>0){p.glow(x,y,21,21,rgb(c[4]),flash*.49);stroke(p,[x-9,y],[x+9,y],.8,c[5],flash);stroke(p,[x,y-8],[x,y+8],.8,c[5],flash);poly(p,[[x-4,y],[x,y-4],[x+4,y],[x,y+4]],c[5],flash)}
   for(const m of motes){const z=dt-m.delay,life=.35+m.r*.46;if(z<=0||z>=life)continue
    const vx=Math.cos(m.a)*(22+m.v*43)*cut.power,vy=-15-Math.abs(Math.sin(m.a))*42
    const xx=x+vx*z,yy=y+vy*z+85*z*z,op=a*(1-z/life)**1.4
    const Y=Math.min(2,yy);stroke(p,[xx-vx*.036,Y-Math.max(-2,Math.min(2,(vy+170*z)*.025))],[xx,Y],m.r>.83?1:.55,c[m.v>.55?4:2],op)
    if(m.r>.89)pixel(p,xx,Y,c[5],op)
   }
  }
  if(s.style==='cleaver'&&t>=last.hit){
   const d=t-last.hit
   for(let j=0;j<6;j++){const u=(d-j*.045)/.62;if(u<=0||u>=1)continue;const x=28+j*12,h=(15+14*Math.sin(j*1.9)**2)*Math.sin(Math.PI*u),f=a*(1-u)*.95
    poly(p,[[x-8,1],[x-4,-h*.65],[x+3,-h],[x+2,-h*.46],[x+8,1]],c[1],f)
    poly(p,[[x-4,1],[x,-h*.7],[x+2,-h*.35],[x+5,1]],c[3],f);stroke(p,[x-1,0],[x+1,-h*.55],.65,c[5],f);p.glow(x,-h*.45,14,16,rgb(c[3]),f*.25)
   }
  }
  if(s.style==='crosscut'&&t>=last.hit){const u=(t-last.hit)/.5;if(u<1){const x=55+u*36,op=a*(1-u)**1.5;stroke(p,[x-9,-34],[x+9,-17],1.2,c[3],op);stroke(p,[x-9,-17],[x+9,-34],1.2,c[3],op);stroke(p,[x-5,-30],[x+5,-20],.6,c[5],op);stroke(p,[x-5,-20],[x+5,-30],.6,c[5],op)}}
 }}}
}
