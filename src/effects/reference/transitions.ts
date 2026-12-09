import { clamp, out, swell, wave } from './art.ts'
import type { Drawing } from './art.ts'

type Cut=(x:number,y:number,t:number,noise:number)=>number
function wipe(cut:Cut, cell=3):Drawing {
  return (a,t)=>{
    for(let y=-42;y<42;y+=cell)for(let x=-72;x<72;x+=cell){
      const d=cut(x,y,t,a.rnd((x+72)*63+y+42))
      if(d<0)continue
      a.fill(x,y,cell,cell,d<.05?5:d<.13?2:0)
    }
  }
}

export const transitions = {
  blinds:wipe((x,y,t)=>(out(t)-.05)*1.26-((y+42)%14)/14-.2*(x+72)/144,2),
  'burn-away':wipe((x,y,t)=>1.4*t-(y+42)/84-.17*wave(x*.032+t*2)-.24,2),
  'crt-off'(a,t) {
    const x=72*clamp(1.7-t*1.63), h=Math.max(1,42*(1-clamp(t*2.6))**2)
    a.fill(-x,-h,x*2,h*2,1)
    for(let y=Math.ceil(-h);y<h;y+=2) a.fill(-x,y,x*2,1,3,.68)
    a.fill(-x,-1,x*2,2,5,Math.min(1,t*4))
    a.light(0,0,x*.57,6,3,.55)
  },
  'diamond-wipe':wipe((x,y,t)=>t*1.36-(Math.abs(x)/93+Math.abs(y)/68)*.78,3),
  'glitch-wipe':wipe((x,y,t)=>t*1.6-.42-(x+72)/144+.3*wave(Math.floor(y/5)*.417+Math.floor(t*27)*.231),2),
  iris:wipe((x,y,t)=>Math.hypot(x/76,y/47)-(1-out(t))*1.48,2),
  'pixel-dissolve':wipe((_x,_y,t,n)=>t*1.14-n,4),
  'shatter-wipe'(a,t) {
    for(let row=0;row<7;row++)for(let col=0;col<10;col++){
      const id=row*10+col,x=-70+14*col,y=-38+11*row
      const u=clamp((t-a.rnd(id)*.6)*2.5),kick=(a.rnd(id+300)-.5)*39*u
      const yy=y-u*19+u*u*58
      a.shape([[x+kick,yy],[x+13+kick,yy-u*4],[x+9+kick,yy+11],[x+kick,yy+8]],u>.13?2:1,1-u*.84)
      if(u>0&&u<.6)a.line([x+kick,yy],[x+13+kick,yy-u*4],5,.65,1-u)
    }
  },
  'slash-wipe':wipe((x,y,t)=>t*1.56-.25-(x+72)/144+(y/85)*.45,2),
  'star-iris':wipe((x,y,t)=>{
    const angle=Math.atan2(y,x)
    const r=.62+.29*Math.cos(angle*5)
    return Math.hypot(x/77,y/48)-r*(2.1-2.24*swell(t*.5))
  },2),
} satisfies Record<string,Drawing>
