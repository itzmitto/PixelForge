import { cycle, swell, wave } from './art.ts'
import type { Drawing } from './art.ts'
import type { Point } from '../../engine/pixels.ts'

type Fall = (x:number,y:number,u:number,i:number,a: Parameters<Drawing>[0])=>void
function falling(count:number,wind:number,draw:Fall):Drawing {
  return (a,t)=>{
    for(let i=0;i<count;i++){
      const u=cycle(t*(1+Math.floor(a.rnd(i+71)*2))+a.rnd(i+272))
      const x=cycle(a.rnd(i)+wind*u)*130-65
      draw(x,-42+u*84,u,i,a)
    }
  }
}

const rain=falling(87,.32,(x,y,u,i,a)=>{
  const length=3+a.rnd(i+18)*10
  a.line([x-length*.44,y-length],[x,y],i%4?2:4,.55,swell(u))
  if(u>.84)a.ring(x,34,2+(u-.84)*17,1.2,3,(1-u)*3)
})
const snow=falling(58,.052,(x,y,u,i,a)=>{
  const px=x+wave(u*2+i*.13)*(3+i%4)
  a.pixel(px,y,i%3+2,swell(u))
  if(i%9===0)a.shine(px,y,1.8,4,swell(u)*.7)
})
const leaves=falling(35,.19,(x,y,u,i,a)=>{
  const px=x+wave(u*2+i*.13)*8,d=wave(u*6+i*.5)*3
  a.shape([[px-3,y],[px-1,y-2-d],[px+3,y+1],[px+1,y+2+d]],2+i%3,swell(u))
  a.pixel(px-1,y,5,swell(u)*.67)
})
function clouds(a:Parameters<Drawing>[0],t:number,fog=false){
  for(let i=0;i<11;i++){
    const u=cycle(t+a.rnd(i)),x=-94+u*188,y=(fog?19:-12)+a.rnd(i+67)*28
    const r=15+a.rnd(i+11)*26
    a.disc(x,y,r,r*(fog?.19:.4),i%3?1:2,.27+swell(u)*.33,true)
    a.disc(x-8,y-3,r*.51,r*(fog?.15:.27),3,.25*swell(u),true)
  }
}

const gustSnow = falling(89,.63,(x,y,u,i,a)=>a.line([x-15-i%5,y-3],[x,y],i%5?2:4,.57,swell(u)*.78))

export const weather = {
  aurora(a,t){
    for(let strand=0;strand<3;strand++){
      for(let x=-70;x<=70;x+=2){
        const y=-16+strand*8+wave(t+strand*.2+x*.011)*10+wave(t*2+x*.017)*5
        const height=7+wave(t-x*.018+strand*.1)*5
        a.line([x,y],[x,y+height],2+strand,.6,.51)
        a.pixel(x,y,5,.53);if(x%6===0)a.light(x,y+3,6,8,3,.19)
      }
    }
    for(let i=0;i<27;i++)a.pixel(a.rnd(i)*138-69,a.rnd(i+31)*62-39,4,.3+.5*Math.abs(wave(t+i*.27)))
  },
  blizzard(a,t){clouds(a,t,true);gustSnow(a,t)},
  'cherry-blossoms':falling(48,.17,(x,y,u,i,a)=>{
    const xx=x+wave(u*2+i*.08)*10,k=1.5+Math.abs(wave(u*4+i*.23))*2.2
    a.shape([[xx-k,y],[xx,y-2],[xx+k,y-1],[xx+1,y+2],[xx-k*.5,y+2]],i%2?3:4,swell(u))
    a.pixel(xx,y-1,5,swell(u)*.72)
  }),
  clouds(a,t){clouds(a,t)},
  'falling-leaves':leaves,
  fireflies(a,t){
    for(let i=0;i<37;i++){
      const x=a.rnd(i)*115-58+wave(t+i*.21)*9,y=37-a.rnd(i+51)*67+wave(t*2+i*.33)*7
      const f=Math.max(.08,wave(t*3+i*.21))**2
      a.pixel(x,y,4+i%2,f+.12);if(f>.2)a.light(x,y,6,6,4,.59*f)
    }
  },
  fog(a,t){clouds(a,t,true);clouds(a,cycle(-t+.13),true)},
  'god-rays'(a,t){
    for(let i=0;i<8;i++){
      const x=-55+i*16+wave(t+i*.16)*10,w=3+a.rnd(i)*9
      a.shape([[x,-41],[x+w,-41],[x+35+w*2,38],[x+23,38]],3,.13+.14*Math.abs(wave(t+i*.2)))
      a.line([x+w,-39],[x+34+w*2,34],4,.54,.35)
    }
    for(let i=0;i<23;i++){const u=cycle(t+i*.142);a.pixel(a.rnd(i)*120-60+u*12,a.rnd(i+31)*80-40,5,swell(u)*.67)}
  },
  rain,
  'shooting-stars'(a,t){
    for(let i=0;i<29;i++)a.pixel(a.rnd(i)*128-64,a.rnd(i+69)*76-38,3,.3+.53*Math.abs(wave(t*2+i*.09)))
    for(let i=0;i<4;i++){
      const u=cycle(t+i*.271)
      if(u>.34)continue
      const x=-49+u*319,y=a.rnd(i+84)*45-36+u*62
      a.line([x-18,y-5],[x,y],4,.62,swell(u/.34))
      a.shine(x,y,2,5,swell(u/.34))
    }
  },
  snow(a,t){snow(a,t)},
  storm(a,t){
    clouds(a,t)
    rain(a,t)
    const u=cycle(t*3)
    if(u>.13)return
    let pos:Point=[-13,-28]
    for(let i=1;i<=8;i++){
      const next:Point=[-13+a.rnd(100+i)*22,i*8-28]
      a.line(pos,next,2,2.1,1-u*5);a.line(pos,next,5,.75,1-u*5)
      if(i%2===0)a.line(next,[next[0]+12,next[1]+6],4)
      pos=next
    }
    a.light(-5,-19,42,28,4,.32)
  },
} satisfies Record<string,Drawing>
