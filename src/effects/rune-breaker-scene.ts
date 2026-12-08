import { ink, seeded } from '../engine/painter.ts'
import type { Painter } from '../engine/painter.ts'
import type { AuthoredEffect } from './catalog.ts'
import { drawCaster, drawSentinel, handAt, poseAt, poly, stroke } from './combat-actor.ts'
import type { Pose, PoseKey } from './combat-actor.ts'

type XY=readonly [number,number]
const sat=(n:number)=>Math.max(0,Math.min(1,n))
const smooth=(n:number)=>{const a=sat(n);return a*a*(3-2*a)}
const fade=(t:number,a:number,b:number)=>1-smooth((t-a)/(b-a))
const TAU=Math.PI*2
const seed=683201
const rng=seeded(seed)
const ready:Pose={root:-84,hip:[0,-17],chest:[0,-30],elbow:[9,-23],hand:[13,-24],rear:[-7,-23],frontFoot:[8,-2],backFoot:[-8,-2]}
const wind:Pose={root:-86,hip:[-2,-15],chest:[-7,-27],elbow:[-9,-22],hand:[2,-20],rear:[-2,-20],frontFoot:[8,-2],backFoot:[-9,-2]}
const cast:Pose={root:-79,hip:[1,-16],chest:[5,-29],elbow:[12,-27],hand:[20,-28],rear:[-7,-22],frontFoot:[11,-2],backFoot:[-11,-2]}
const recoil:Pose={...cast,root:-81,chest:[2,-28],elbow:[10,-24],hand:[17,-29]}
const keys:readonly PoseKey[]=[[0,ready],[.22,ready],[.67,wind],[.83,wind],[.94,cast],[1.04,recoil],[1.2,cast],[1.3,recoil],[1.46,cast],[1.57,recoil],[1.72,cast],[2.28,cast],[2.85,ready],[4.2,ready]]
const launches=[.94,1.2,1.46]
const durations=[.64,.63,.66]
const hits=launches.map((t,i)=>t+durations[i])
const arcs=[-42,17,-24]
const fragments=Array.from({length:3},()=>Array.from({length:48},()=>({angle:rng()*TAU,speed:14+rng()*62,life:.27+rng()*.52,size:rng(),delay:rng()*.07,spin:rng()*TAU})))
const dust=Array.from({length:35},()=>({a:rng()*TAU,r:rng(),v:rng(),phase:rng()}))
const trailMotes=Array.from({length:3},()=>Array.from({length:34},()=>({u:rng(),offset:rng()*2-1,w:rng(),age:rng()})))
// Freeze the entire performed move for two source frames at each hit, not the wall clock.
function actionTime(real:number){let delay=0;for(const hit of hits){const at=hit+delay;if(real<at)break;if(real<at+2/30)return hit;delay+=2/30}return real-delay}
function path(i:number,u:number):XY{
  const [x,y]=handAt(poseAt(keys,launches[i]));const v=sat(u)
  const bend=Math.sin(Math.PI*v)
  return [x+(68-x)*v,y+(-24-y)*v+arcs[i]*bend+Math.sin(v*TAU*(i+1))*bend*3]
}
function plot(p:Painter,x:number,y:number,color:string,a=1){if(a>0)p.plot(Math.round(x),Math.round(y),ink(color),sat(a))}
function flare(p:Painter,x:number,y:number,r:number,c:readonly string[],a:number){
  if(a<=0||r<=0)return
  poly(p,[[x-r,y],[x-2,y-2],[x,y-r*.68],[x+2,y-2],[x+r,y],[x+2,y+2],[x,y+r*.68],[x-2,y+2]],c[3],a*.78)
  stroke(p,[x-r*.72,y],[x+r*.72,y],.65,c[5],a);stroke(p,[x,y-r*.5],[x,y+r*.5],.65,c[5],a)
  p.ellipse(x,y,2.8,2.8,(X,Y,d)=>plot(p,X,Y,c[d<.35?5:4],a))
}
function projectile(p:Painter,i:number,t:number,c:readonly string[],back:boolean){
  const u=(t-launches[i])/durations[i];if(u<0||u>1.17)return
  const end=Math.min(1,u), tail=.34, alpha=fade(u,1,1.17)
  const [hx,hy]=path(i,end)
  if(back){
    p.glow(hx,hy,20,16,[102,114,255],.49*alpha)
    for(const mote of trailMotes[i]){
      const v=end-mote.u*tail;if(v<0)continue
      const [x,y]=path(i,v),age=mote.u
      const a=alpha*Math.sin(Math.PI*age)*(.3+.45*mote.w)
      plot(p,x-age*4,y+mote.offset*(3+age*7),c[mote.w>.75?4:2],a)
      if(mote.w>.8)plot(p,x-age*4-1,y+mote.offset*(3+age*7)+1,c[3],a*.6)
    }
    return
  }
  // Curved luminous ribbon, tapered by its age; distinct solid core and blue shadow.
  for(let j=40;j>0;j--){
    const age=j/40,v=end-age*tail,prev=end-(j+1)/40*tail;if(v<0||prev<0)continue
    const A=path(i,prev),B=path(i,v),w=(1-age)**.65
    stroke(p,A,B,1+3*w,c[1],alpha*w*.65)
    stroke(p,A,B,.7+1.5*w,c[3],alpha*w*.88)
    stroke(p,A,B,.45,c[4],alpha*w)
    if(j%3===0){const k=Math.sin(j*1.65+t*30+i)*2.1*w;stroke(p,[A[0],A[1]+k],[B[0],B[1]+k],.65,c[3],alpha*w*.65)}
  }
  if(u>1)return
  const ahead=path(i,Math.min(1,end+.025)),behind=path(i,Math.max(0,end-.025))
  const theta=Math.atan2(ahead[1]-behind[1],ahead[0]-behind[0]),dx=Math.cos(theta),dy=Math.sin(theta)
  p.ellipse(hx,hy,7,7,(X,Y,d)=>{
    const v=(X-hx)*dx+(Y-hy)*dy,n=-(X-hx)*dy+(Y-hy)*dx
    const z=(v/7)**2+(n/4.5)**2
    if(z>1+.12*Math.sin(X*1.6+Y*2.7+t*36))return
    plot(p,X,Y,c[z<.12?5:z<.32?4:z<.64?3:2],alpha*(1-d*.18))
  })
  stroke(p,[hx-dx*5,hy-dy*5],[hx+dx*3,hy+dy*3],.65,c[5],alpha)
}
function impact(p:Painter,i:number,t:number,c:readonly string[],back:boolean){
  const age=t-hits[i];if(age<0||age>.95)return
  const x=68,y=-24, f=fade(age,0,.52),burst=1-sat(age/.16)
  if(back){
    p.glow(x,y,29+age*7,25+age*6,[112,128,255],f*.78)
    // Small clouds of fading purple dust rather than a solid expanding disk.
    for(let n=0;n<9;n++){
      const q=age/.95, a=n*TAU/9, X=x+Math.cos(a)*q*22,Y=y+Math.sin(a)*q*16-q*7
      const r=2+q*7
      p.ellipse(X,Y,r,r*.75,(px,py,d)=>{if(d<.8+.15*Math.sin(px*1.4+py*.8))plot(p,px,py,c[1],(1-d)*Math.sin(Math.PI*q)*.22)})
    }
    return
  }
  if(burst>0){
    flare(p,x,y,9+burst*14,c,burst)
    for(let k=0;k<8;k++){const a=k*TAU/8+i*.23,r=5+age*90;stroke(p,[x+Math.cos(a)*r*.35,y+Math.sin(a)*r*.35],[x+Math.cos(a)*r,y+Math.sin(a)*r],.85,c[k%3?4:5],burst*.8)}
  }
  for(let j=0;j<fragments[i].length;j++){
    const s=fragments[i][j],a=age-s.delay;if(a<0||a>=s.life)continue
    const q=a/s.life, vx=Math.cos(s.angle)*s.speed,vy=Math.sin(s.angle)*s.speed-17
    const X=x+vx*a*(1-q*.25),Y=y+vy*a+48*a*a
    const floorY=1, yy=Y>floorY?floorY-(Y-floorY)*.18:Y
    const opacity=(1-q)**1.5
    const color=c[q<.22?5:q<.55?4:q<.8?3:2]
    if(s.size>.78){
      const theta=s.spin+a*8,dx=Math.cos(theta),dy=Math.sin(theta)
      poly(p,[[X+dx*3,yy+dy*3],[X-dy*1.4,yy+dx*1.4],[X-dx*2,yy-dy*2],[X+dy*1.4,yy-dx*1.4]],color,opacity)
    }else{
      stroke(p,[X-vx*.023,yy-(vy+96*a)*.023],[X,yy],.6,color,opacity)
    }
  }
  // A segmented expanding arc, not a full circular overlay.
  if(age<.32){const radius=6+age*43;for(let j=0;j<52;j++){const a=j/52*TAU;if(Math.sin(j*2.7+i)<-.45)continue;plot(p,x+Math.cos(a)*radius,y+Math.sin(a)*radius*.85,c[j%4?3:4],f*.68)}}
}
export function makeRuneBreaker(combat:boolean):AuthoredEffect{
  return {
    id:combat?'rune-breaker-combat':'rune-breaker-volley',name:combat?'Rune Breaker Combat':'Rune Breaker Volley',category:'Arcane',tags:combat?['Character Effects','Projectiles','Impacts']:['Projectiles','Impacts'],
    description:combat?'An armored runecaster performs a three-bolt attack against a bronze training sentinel.':'Three individually curved arcane bolts charge, travel and break into luminous fragments. Transparent effect only.',
    size:[256,144],origin:[128,110],seed,span:2,frames:126,poster:43,loop:false,palette:['#1b183c','#3d347b','#6655c9','#9397f5','#9deaff','#f4ffff'],
    program:{draw(p,phase,layer,c){
      if(phase>=125/126)return
      const real=phase*4.2,t=actionTime(real),back=layer==='back'
      const pose=poseAt(keys,t), [hx,hy]=handAt(pose)
      const actorAlpha=smooth(real/.16)*fade(real,3.8,4.14)
      const charge=smooth((t-.18)/.5)*fade(t,.86,.98)
      const flash=Math.max(...hits.map(h=>t>=h?Math.exp(-(t-h)*17):0))
      const push=hits.reduce((sum,h)=>{const a=t-h;return sum+(a>=0&&a<.45?(Math.cos(a*18)*.65+.35)*Math.exp(-a*8)*7:0)},0)
      if(back){
        if(combat){
          for(const [x,r] of [[pose.root,15],[68,19]] as const)p.ellipse(x,2,r,3,(X,Y,d)=>plot(p,X,Y,'#10121c',actorAlpha*(1-d)*.6))
        }
        if(charge>0)p.glow(hx,hy,21,21,[104,151,255],charge*.45)
        for(let i=0;i<3;i++){projectile(p,i,t,c,true);impact(p,i,t,c,true)}
        return
      }
      if(combat){drawCaster(p,pose,t,actorAlpha);drawSentinel(p,68,push,flash,actorAlpha)}
      if(charge>0){
        for(const s of dust){const age=(t*.9+s.phase)%1, a=s.a+age*1.6,r=(5+22*(1-age))*s.r;plot(p,hx+Math.cos(a)*r,hy+Math.sin(a)*r,c[s.v>.65?4:2],charge*Math.sin(Math.PI*age))}
        p.ellipse(hx,hy,2+5*charge,2+5*charge,(X,Y,d)=>{const a=Math.atan2(Y-hy,X-hx),noise=Math.sin(a*5+t*18)*.12;if(d>.86+noise)return;plot(p,X,Y,c[d<.17?5:d<.42?4:d<.72?3:2],charge)})
        for(let n=0;n<3;n++){const a=t*3+n*TAU/3,r=8+charge*3;const x=hx+Math.cos(a)*r,y=hy+Math.sin(a)*r;stroke(p,[x-1,y],[x+1,y],.5,c[4],charge*.7)}
      }
      for(let i=0;i<3;i++){projectile(p,i,t,c,false);impact(p,i,t,c,false)}
    }},
  }
}
