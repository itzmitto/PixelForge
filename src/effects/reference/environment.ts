import { clamp, cycle, out, swell, wave } from './art.ts'
import type { Art, Drawing } from './art.ts'
import { breaker } from '../repertoire/forms.ts'
import { sphere } from '../repertoire/projectiles.ts'

export function flame(a:Art,t:number,x:number,y:number,r:number,n=5,ghost=false){
  a.light(x,y-r*.63,r*1.6,r*2.2,3,.36)
  for(let i=0;i<n;i++){
    const u=cycle(t*(2+i%2)+i/n)
    const w=r*(.43+.64*swell(u))*(.5+a.rnd(i)*.45)
    const h=r*(.86+swell(u)*1.58)*(.67+a.rnd(i+61)*.52)
    const dx=(i-(n-1)/2)*r*.25
    const sway=wave(t*3+i*.16)*w
    a.shape([[x+dx-w,y],[x+dx-w*.53,y-h*.41],[x+dx+sway,y-h],[x+dx+w*.76,y-h*.42],[x+dx+w,y]],i%2?1:2,.91)
    a.shape([[x+dx-w*.67,y],[x+dx-w*.35,y-h*.32],[x+dx+sway*.7,y-h*.78],[x+dx+w*.5,y-h*.29],[x+dx+w*.72,y]],3,.89)
    if(i%2===0)a.shape([[x+dx-w*.29,y],[x+dx+sway*.31,y-h*.55],[x+dx+w*.35,y]],ghost?1:5,.83)
  }
  for(let i=0;i<n*3;i++){
    const u=cycle(t*(1+i%3)*.65+a.rnd(i+31)),xx=x+(a.rnd(i+81)-.5)*r*(.72+u*2.2)
    a.pixel(xx,y-u*(r*2.9+6),i%4?3:5,swell(u))
  }
}

function basin(a:Art,x:number,y:number,w:number){
  a.shape([[x-w,y-5],[x-w*.72,y+7],[x+w*.74,y+7],[x+w,y-5]],1)
  a.disc(x,y-5,w,5,0);a.disc(x,y-5,w*.89,3.8,2);a.line([x-w*.85,y-3],[x+w*.85,y-3],3)
}

function droplets(a:Art,t:number,x:number,y:number,spread:number,height:number,count:number){
  for(let i=0;i<count;i++){
    const u=cycle(t*(1+i%3*.25)+a.rnd(i)),dx=(a.rnd(i+55)-.5)*spread
    const p:[number,number]=[x+dx*u,y-height*swell(u)*(.4+a.rnd(i+37)*.6)]
    a.line([p[0]-dx*.038,p[1]+4*Math.cos(u*Math.PI)],p,i%4?3:5,.62,swell(u))
    if(u>.84)a.ring(p[0],y,1+(u-.84)*17,1,3,(1-u)*5)
  }
}
function jet(a:Art,t:number,from:[number,number],len:number,spread:number,cold=false){
  let last=from
  for(let i=1;i<=27;i++){
    const u=i/27, x=from[0]+u*len, y=from[1]+u*u*(cold?0:3)+wave(t*4+u*3)*u*spread*.25
    const current:[number,number]=[x,y]
    a.line(last,current,1,Math.max(1,spread*u),1-u*.6)
    a.line(last,current,3,Math.max(.7,spread*u*.59),1-u*.52)
    if(i%3===0)a.line([x-4,y-u*spread*.58],[x+1,y+u*spread*.3],4,.59,1-u*.54)
    a.pixel(x,y,5,1-u)
    last=current
  }
  for(let i=0;i<38;i++){
    const u=cycle(t*(2+i%3)+a.rnd(i)), x=from[0]+len*u
    const y=from[1]+u*(a.rnd(i+50)-.5)*spread*2.3+u*u*5
    a.pixel(x,y,i%3+2,swell(u))
  }
}

export const fireEnvironment = {
  brazier(a,t){
    basin(a,0,20,20)
    a.line([-12,24],[-19,38],1,2.1);a.line([11,24],[18,38],1,2.1);a.line([0,24],[0,38],2,2)
    a.ring(0,37,21,3,1,.6);flame(a,t,0,16,16,7)
  },
  campfire(a,t){
    a.disc(0,29,25,7,0);a.disc(0,27,19,4,1)
    a.line([-22,25],[18,17],1,4.2);a.line([20,28],[-15,18],1,3.8)
    a.line([-21,23],[16,17],2,1.3);a.line([18,27],[-15,18],3,.68)
    a.ring(-21,24,3,2.4,3);a.ring(20,27,3,2.3,2)
    flame(a,t,0,22,17,7)
  },
  candle(a,t){
    basin(a,0,24,19)
    a.shape([[-7,19],[-7,-1],[-3,-4],[6,-4],[8,20]],1)
    a.fill(-5,-1,11,20,4);a.line([-4,-1],[-4,18],5,1)
    const drip=cycle(t+.12)
    a.line([3,1],[3,3+drip*15],5,.76);a.pixel(3,5+drip*15,5)
    a.line([0,-3],[0,-8],1,.68)
    flame(a,t,0,-7,7,3)
  },
  'fire-breath'(a,t){jet(a,t,[-49,2],96,18);a.light(-21,3,33,12,3,.31)},
  flamethrower(a,t){
    a.shape([[-61,7],[-59,-5],[-45,-7],[-37,-2],[-38,6]],1);a.line([-56,-3],[-44,-4],4)
    jet(a,t,[-38,0],91,15);a.disc(-36,0,4,2,5)
  },
  'spirit-flame'(a,t){const y=wave(t)*8;flame(a,t,0,y,15,6,true);a.disc(-1,y-9,6,9,0);a.ring(0,y-9,7,9,4,.8)},
  torch(a,t){
    a.shape([[-12,36],[-5,9],[-8,-5],[8,-7],[6,9],[3,37]],1)
    for(let i=0;i<5;i++)a.line([-7+i*.89,1+i*3],[7-i*.41,-2+i*3],2,.94)
    a.line([-10,31],[-27,34],1,2);a.line([-28,28],[-28,39],2,1.5)
    flame(a,t,0,-2,13,6)
  },
  'fireball-flight'(a,t){
    const x=wave(t)*9+24
    for(let i=10;i>=0;i--){
      const u=i/10, r=(1-u)*10+3
      a.disc(x-u*83,2+wave(t*4+u*2)*u*9,r*(1+u),r,1+i%3,.88-u*.65)
      a.pixel(x-u*71,2+wave(t*5+i)*u*9,4,.9-u*.42)
    }
    flame(a,t,x,9,11,5)
    a.disc(x+5,3,9,8,4);a.disc(x+7,2,5,4,5)
  },
  'frost-breath'(a,t){jet(a,t,[-50,0],100,15,true);a.shine(-42,0,6,5,.8)},
} satisfies Record<string,Drawing>

export const waterEnvironment = {
  bubbles(a,t){
    a.disc(0,33,25,6,1)
    for(let i=0;i<25;i++){
      const u=cycle(t*(1+i%2)+a.rnd(i)),x=(a.rnd(i+31)-.5)*26+wave(t+u*4+i*.12)*7
      const y=30-u*70,r=1.5+u*2.7+a.rnd(i+74)*2
      a.ring(x,y,r,r*.94,2+i%3,swell(u));a.pixel(x-r*.39,y-r*.51,5,swell(u))
      if(u>.9)a.ring(x,-39,r+7*(u-.9),1,4,1-u)
    }
  },
  drip(a,t){
    a.shape([[-20,-30],[-15,-39],[20,-40],[17,-29],[-1,-23],[-9,-25]],1)
    a.line([-16,-30],[-1,-25],3)
    const u=clamp((t-.24)*2)
    if(u<1) a.disc(-1,-23+u*u*54,2.3+Math.min(t,.24)*4,2+u*5,4)
    a.disc(0,30,28,5,1)
    if(u>.83){a.ring(0,30,2+(u-.83)*43,2.5,4,1-(u-.83))
      droplets(a,cycle(t*.86),0,29,26,10,9)}
    a.light(-1,-14+27*u,9,17,3,.27)
  },
  fountain(a,t){
    basin(a,0,28,32);a.fill(-3,6,6,18,2);a.ring(0,4,7,2.5,4)
    droplets(a,t,0,24,72,48,34)
    for(let i=0;i<5;i++)a.line([i-2,7],[i-2+wave(t*2+i*.2)*2,-12-i*4],i%2?4:3,.66)
  },
  'rain-splash'(a,t){
    a.disc(0,18,61,15,1);a.disc(0,17,51,9,2,.61)
    for(let i=0;i<9;i++){
      const u=cycle(t*2+a.rnd(i)),x=a.rnd(i+31)*105-52,y=9+a.rnd(i+137)*19
      if(u<.35)a.line([x-8,y-22*(1-u*2)],[x,y-18*(1-u*2)],4,.63,1-u)
      else {a.ring(x,y,2+(u-.35)*17,1+(u-.35)*4,4,1-u)
        for(let j=0;j<3;j++)a.pixel(x+(j-1)*u*7,y-swell((u-.35)*1.6)*8,5,1-u)}
    }
  },
  ripples(a,t){
    a.disc(0,12,54,18,1)
    for(let i=0;i<6;i++) {
      const u=cycle(t+i/6)
      a.ring(0,11,2+u*42,1+u*14,i%3+2,(1-u)*.92)
      a.ring(-1,11,2+u*39,1+u*12,2,(1-u)*.53)
    }
    a.pixel(0,10-wave(t)*6,5,.7)
  },
  splash(a,t){
    const k=out(t*3),h=swell(t)*37
    for(let i=0;i<10;i++){
      const x=(i-4.5)*(3+k*4),w=2+a.rnd(i)*3
      a.shape([[x-w,24],[x-w*1.3,23-h*(.42+a.rnd(i+41)*.54)],[x+w,20-h*(.47+a.rnd(i+41)*.54)],[x+w*.62,23]],i%3+2)
    }
    droplets(a,t*.93,0,22,79,51,29)
    a.ring(0,23,4+k*41,2+k*9,3,1-t)
  },
  'water-jet'(a,t){jet(a,t,[-61,-6],110,13);a.ring(50,14,10+wave(t)*3,2,4)},
  'water-orb'(a,t) {
    const y=wave(t)*7
    a.motif(sphere,t,[0,y],19,0,.98)
    for(let i=0;i<8;i++){const u=cycle(t+i*.14);a.pixel(wave(u*3)*13,y+15+u*14,4,1-u)}
    a.ring(0,32,14+wave(t)*3,3,3)
  },
  waterfall(a,t){
    a.shape([[-54,-32],[-30,-39],[35,-41],[53,-29],[46,27],[-53,27]],1)
    a.line([-48,-26],[-23,-33],3)
    a.disc(0,28,58,8,1)
    for(let i=0;i<18;i++){
      const x=-29+i*3.35
      const y=-36+wave(t*2+i*.21)*3
      a.line([x,y],[x+wave(t+i*.18)*5,27],i%4?2:4,1.3)
      a.pixel(x+wave(t+i*.18)*5,27,5)
    }
    droplets(a,t,0,28,87,20,25)
  },
  'wave-crash'(a,t){a.motif(breaker,t,[0,0],39,20,1,[-63,0],[44,0]);droplets(a,t*.9,21,9,74,27,24)},
  whirlpool(a,t){
    a.disc(0,17,48,17,1);a.disc(0,17,13,5,0)
    for(let i=0;i<4;i++){
      let p:[number,number]=[0,17]
      for(let j=1;j<=33;j++){
        const u=j/33,b=u*11+t*Math.PI*2+i*Math.PI*.5,r=u*46
        const n:[number,number]=[Math.cos(b)*r,17+Math.sin(b)*r*.34]
        a.line(p,n,j%7?3:5,.56,.45+u*.36);p=n
      }
    }
  },
} satisfies Record<string,Drawing>
