import { cycle, swell, wave } from './art.ts'
import type { Drawing } from './art.ts'
import type { Point } from '../../engine/pixels.ts'

export const critters = {
  bat(a,t) {
    const x=wave(t)*22,y=wave(t*2)*7
    for(const sign of [-1,1]){
      const f=wave(t*4+(sign+1)*.025)
      const wing:Point[]=[[x+sign*3,y],[x+sign*12,y-10+f*7],[x+sign*24,y-6+f*17],[x+sign*29,y+2+f*18],[x+sign*19,y+1+f*13],[x+sign*15,y+9+f*11],[x+sign*10,y+5+f*7],[x+sign*5,y+9]]
      a.shape(wing,0);a.shape(wing.slice(1,7),2)
      a.line(wing[1],wing[4],3);a.line(wing[1],wing[6],1)
    }
    a.disc(x,y,6,9,1);a.disc(x,y-2,4,7,3)
    a.shape([[x-5,y-7],[x-3,y-15],[x+1,y-7],[x+5,y-14],[x+6,y-4]],1)
    a.pixel(x-1,y-4,5);a.pixel(x+3,y-4,4)
  },
  bird(a,t) {
    const x=wave(t)*27,y=wave(t*2)*8,f=wave(t*5)
    a.shape([[x-2,y+1],[x-26,y+1],[x-21,y+6],[x-25,y+9],[x-5,y+6]],1)
    a.shape([[x-9,y],[x-4,y-8],[x+5,y-12],[x+15,y-4],[x+21,y-2],[x+15,y+1],[x+6,y+8],[x-5,y+7]],0)
    a.shape([[x-7,y+1],[x+5,y-10],[x+13,y-5],[x+14,y+1],[x+5,y+6]],3)
    const feathers:Point[]=[[x-5,y+4],[x-14,y-7+f*22],[x-25,y-13+f*19],[x-27,y-7+f*16],[x-22,y+2+f*11],[x-11,y+9+f*5]]
    a.shape(feathers,1);a.line(feathers[1],feathers[2],4);a.line(feathers[1],feathers[4],3)
    a.shape([[x+14,y-3],[x+22,y-2],[x+15,y+1]],4);a.pixel(x+11,y-5,0)
  },
  butterfly(a,t) {
    const x=wave(t)*23,y=wave(t*2)*12,flap=.18+.82*Math.abs(wave(t*6))
    for(const s of [-1,1]){
      const w=s*flap
      a.shape([[x,y],[x+12*w,y-16],[x+25*w,y-14],[x+28*w,y-6],[x+18*w,y+4],[x+23*w,y+12],[x+16*w,y+17],[x+8*w,y+15]],0)
      a.shape([[x+2*w,y],[x+13*w,y-14],[x+23*w,y-12],[x+25*w,y-6],[x+12*w,y+5]],3)
      a.shape([[x+2*w,y+4],[x+14*w,y+4],[x+20*w,y+12],[x+13*w,y+15]],2)
      a.disc(x+15*w,y-7,Math.max(1,4*flap),3,5);a.pixel(x+17*w,y+10,4)
    }
    a.line([x,y-7],[x,y+11],1,1.3);a.line([x,y-6],[x-5,y-13],4);a.line([x,y-6],[x+5,y-13],4)
  },
  eyeball(a,t) {
    const x=wave(t)*21,y=wave(t*2)*12,r=14
    for(let i=0;i<5;i++){
      const bend=y+(i-2)*3
      a.line([x-9,bend],[x-22,bend+wave(t*3+i*.16)*7],1,.9)
      a.pixel(x-24,bend+wave(t*3+i*.16)*9,3)
    }
    a.disc(x,y,r,12,0);a.disc(x+1,y-1,r-2,10,3);a.disc(x+3,y-3,10,8,4)
    const iris=x+wave(t+.1)*7
    a.disc(iris,y,6,8,2);a.disc(iris+1,y,2,7,0);a.shine(iris-2,y-4,2,5)
    a.light(x,y,r+5,16)
  },
  'fish-school'(a,t) {
    for(let i=0;i<6;i++) {
      const q=cycle(t+i*.165),x=52*wave(q),y=(i-2.5)*9+wave(q*2)*5,d=Math.cos(q*Math.PI*2)<0?-1:1
      const v=wave(t*5+i*.15)*3,k=1+i%3*.17
      a.shape([[x+9*d*k,y],[x+2*d,y-4*k],[x-8*d,y-2],[x-14*d,y-6+v],[x-13*d,y+4+v],[x-7*d,y+2],[x+2*d,y+4*k]],1)
      a.shape([[x+8*d*k,y],[x+2*d,y-3*k],[x-7*d,y-1],[x-5*d,y+2],[x+3*d,y+3*k]],i%2?3:2)
      a.pixel(x+5*d,y-1,5);a.pixel(x-18*d,y-2,4,.5)
    }
  },
  'flying-skull'(a,t) {
    const x=wave(t)*22,y=wave(t*2)*11
    a.shape([[x-13,y-7],[x-7,y-14],[x+5,y-14],[x+12,y-8],[x+13,y+1],[x+8,y+7],[x+7,y+12],[x-6,y+12],[x-8,y+6],[x-13,y+2]],0)
    a.shape([[x-12,y-6],[x-6,y-13],[x+5,y-13],[x+11,y-7],[x+11,y+1],[x+5,y+7],[x-6,y+6],[x-11,y+1]],4)
    a.disc(x-5,y-2,4,4,1);a.disc(x+5,y-2,4,4,1)
    a.pixel(x-5,y-3,5);a.pixel(x+5,y-3,5)
    a.shape([[x,y],[x-2,y+3],[x+2,y+3]],0)
    for(let i=-2;i<=2;i++)a.fill(x+i*2.7-1,y+7+wave(t*5)*1.5,2,4,3)
    for(let i=0;i<10;i++){const v=cycle(t+i/10);a.pixel(x-12-v*19,y+v*v*15+i%3,2,1-v)}
  },
  frog(a,t) {
    const q=cycle(t*2),y=8-swell(q)*18,x=wave(t)*14
    for(const s of [-1,1]){
      a.line([x+s*7,y+4],[x+s*(17-swell(q)*6),y+9],1,3)
      a.disc(x+s*14,y+11,6,2.4,2)
      a.disc(x+s*7,y-7,5,5,1);a.disc(x+s*7,y-8,3,3,4);a.pixel(x+s*7,y-9,0)
    }
    a.disc(x,y,13,9,1);a.disc(x,y-1,11,7,3);a.line([x-7,y+3],[x+8,y+3],1)
    const tongue=swell(clampFrog(q))*15
    if(tongue>1)a.line([x+8,y+3],[x+8+tongue,y+2],4,1.1)
  },
  ghost(a,t) {
    const x=wave(t)*17,y=wave(t*2)*7
    const hem=Array.from({length:11},(_,i):Point=>[x+14-i*2.8,y+15+wave(t*4+i*.13)*5])
    a.shape([[x-17,y+14],[x-13,y-9],[x-6,y-17],[x+7,y-17],[x+14,y-10],...hem],1,.7)
    a.shape([[x-12,y+10],[x-10,y-9],[x-4,y-15],[x+6,y-15],[x+12,y-9],[x+11,y+11],[x,y+6]],4,.84)
    a.disc(x-5,y-4,2.4,3,0);a.disc(x+4,y-4,2.2,3,0);a.disc(x,y+3,2,1.7,1)
    a.light(x,y,19,25,3,.22)
  },
  jellyfish(a,t) {
    const x=wave(t)*24,y=wave(t*2)*8,pulse=wave(t*4)
    for(let i=0;i<8;i++){
      const dx=(i-3.5)*3.3
      let p:Point=[x+dx,y+4]
      for(let j=1;j<=9;j++){
        const q:Point=[x+dx+wave(t*3+j*.08+i*.1)*j*.62,y+4+j*(2.2+pulse*.29)]
        a.line(p,q,j%3?2:4,.64,.85-j*.052);p=q
      }
    }
    a.disc(x,y-3,16+pulse*2,9-pulse,1,.85);a.disc(x,y-4,14+pulse*2,6,3,.86)
    a.ring(x,y+1,15+pulse*2,3,4);a.disc(x-5,y-7,4,2,5,.75)
    a.light(x,y,23,17,3,.24)
  },
  slime(a,t) {
    const q=cycle(t*2), x=wave(t)*18,y=13-swell(q)*15,w=15-swell(q)*4,h=8+swell(q)*9
    a.shape([[x-w-2,y+h*.6],[x-w,y-h*.33],[x-5,y-h],[x+5,y-h],[x+w,y-h*.25],[x+w+2,y+h*.6]],0)
    a.shape([[x-w,y+h*.55],[x-w+2,y-h*.29],[x-5,y-h+1],[x+5,y-h+1],[x+w-1,y-h*.24],[x+w,y+h*.55]],3)
    a.line([x-8,y-h*.45],[x-4,y-h*.78],5,1)
    for(const d of [-1,1])a.fill(x+d*5,y-1,2,Math.abs(wave(t*8))>.94?1:3,1)
    a.disc(x,22,w,2.3,1,.6)
  },
  snake(a,t) {
    let tail:Point=[-45,13]
    for(let i=1;i<=27;i++){
      const u=i/27, x=-45+u*84, y=12+wave(t*2+u*1.52)*(2+u*10)
      const next:Point=[x,y]
      a.line(tail,next,0,1.4+u*3)
      a.line([tail[0],tail[1]-1],[x,y-1],i%4?2:4,.68+u*1.8)
      tail=next
    }
    a.disc(tail[0]+3,tail[1]-1,7,4,3);a.pixel(tail[0]+5,tail[1]-3,5)
    if(wave(t*2)>.4) a.line([tail[0]+7,tail[1]],[tail[0]+14,tail[1]+1],4)
  },
  wisp(a,t) {
    const x=wave(t)*24,y=wave(t*2)*13
    for(let i=16;i>=0;i--){
      const v=i/17,r=7*(1-v)+1
      a.disc(x-v*21+wave(t*3+v)*v*7,y+v*14,r,r*.75,i<4?3:i<9?2:1,.82-v*.56)
    }
    a.disc(x,y,7,5,1);a.disc(x+1,y-1,3,2,5)
    a.ring(x,y,10,7,3,.68);a.light(x,y,18,14,4)
    for(let i=0;i<8;i++){const u=cycle(t+i/8);a.pixel(x+wave(u)*u*24,y-u*20,4,1-u)}
  },
} satisfies Record<string,Drawing>

function clampFrog(q:number){return Math.max(0,Math.min(1,(q-.63)*4))}
