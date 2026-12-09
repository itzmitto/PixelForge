import { body, tint } from './actor.ts'
import { ink } from '../../engine/painter.ts'
import { clamp, cycle, out, swell, wave } from './art.ts'
import type { Art, Drawing } from './art.ts'
import type { Point } from '../../engine/pixels.ts'
import { bolt, rift } from '../repertoire/forms.ts'
import { beam, lance, sphere, arrow } from '../repertoire/projectiles.ts'
import { corona, shockwave, ward, mist } from '../repertoire/fields.ts'

function platform(a:Art,y:number,r=26){
  a.disc(0,y+3,r,6,0);a.disc(0,y,r,6,2);a.ring(0,y,r-2,4,4)
  a.line([-r*.72,y+4],[r*.71,y+4],1)
}
function column(a:Art,t:number,w:number,y=29){
  a.shape([[-w,y],[-w*.38,-42],[w*.38,-42],[w,y]],2,.39)
  for(let i=0;i<8;i++){
    const u=cycle(t+i/8),r=w*(1-u*.59)
    a.ring(0,y-u*(y+39),r,r*.19,3,swell(u)*.9)
  }
  a.light(0,0,w*1.2,37,3,.22)
}
function wire(a:Art,t:number,y:number,r:number){
  const n=6
  const pts=Array.from({length:n},(_,i):Point=>{
    const b=t*Math.PI*2+i*Math.PI/3
    return [Math.cos(b)*r,y+Math.sin(b)*r*.33]
  })
  for(let i=0;i<n;i++){
    a.line(pts[i],pts[(i+1)%n],3);a.line(pts[i],[0,y-r],4)
    a.line(pts[i],[0,y+r],2)
  }
}
function exhaust(a:Art,t:number,x:number,y:number,size:number){
  for(let i=0;i<16;i++){
    const u=cycle(t*(2+i%3)+a.rnd(i)),xx=x+(a.rnd(i+19)-.5)*u*size*2
    a.disc(xx,y+u*size*2.7,2+u*size*.48,2+u*size*.29,i%2?2:1,1-u,true)
  }
  a.shape([[x-size*.46,y],[x+size*.46,y],[x+size*.6,y+size],[x,y+size*2],[x-size*.69,y+size]],3)
  for(let i=0;i<3;i++){const yy=y+3+i*size*.47+wave(t*5)*2;a.shape([[x,yy-3],[x+size*.37,yy],[x,yy+4],[x-size*.37,yy]],i<1?5:4)}
}
function chassis(a:Art,t:number,x:number,y:number,angle=0){
  const fromLocal=(u:number,v:number):Point=>[x+Math.cos(angle)*u-Math.sin(angle)*v,y+Math.sin(angle)*u+Math.cos(angle)*v]
  const points=([[-15,-5],[9,-5],[20,0],[9,5],[-15,5],[-19,9],[-21,9],[-19,0],[-21,-9],[-19,-9]] as const).map(([u,v])=>fromLocal(u,v))
  a.shape(points,1)
  a.shape([fromLocal(-13,-3),fromLocal(9,-3),fromLocal(17,0),fromLocal(-13,0)],4)
  a.line(fromLocal(-15,0),fromLocal(13,0),2)
  const back=fromLocal(-17,0)
  for(let i=0;i<17;i++){
    const u=cycle(t*4+a.rnd(i)),p=fromLocal(-18-u*38,(a.rnd(i+66)-.5)*u*15)
    a.disc(...p,1.2+u*3,1.4+u*2,i%5?2:4,.81-u*.63,true)
  }
  a.light(...back,12,8,3,.42)
}
function muzzle(a:Art,t:number,spread:number,repeat:number){
  const tick=cycle(t*repeat),f=1-out(tick*5)
  a.shape([[-59,7],[-54,-7],[-35,-7],[-30,-1],[-35,6]],1,.94)
  a.line([-55,-5],[-34,-5],3)
  const star=Array.from({length:14},(_,i):Point=>{
    const b=i*Math.PI/7,r=(i%2?5:12+a.rnd(i+Math.floor(t*repeat)*43)*22)*f
    return [-31+Math.cos(b)*r*(i%3?1:1.75),Math.sin(b)*r*spread]
  })
  if(f>0){a.shape(star,3);a.disc(-24,0,7*f,4*f,5);a.light(-22,0,24*f,18*f,3,.5)}
  for(let i=0;i<15;i++){
    const u=tick+a.rnd(i)*.1
    const x=-30+u*(74+a.rnd(i+31)*26),y=(a.rnd(i+11)-.5)*spread*u*52
    a.line([x-7*(1-u),y],[x,y],i%3+2,.65,1-u)
  }
  a.motif(mist,tick,[-26,-3],18,7,.55)
  const brass:-1|1=repeat>1?1:-1
  const x=-42+brass*tick*31,y=-7-18*tick+42*tick*tick
  a.line([x-2,y-1],[x+2,y+1],4,1.15,1-tick*.55)
}

export const technology = {
  'emp-blast'(a,t){
    platform(a,25,21)
    a.disc(0,18,10,5,2)
    a.shine(0,15,4,5,Math.abs(wave(t*9)))
    const u=clamp((t-.24)*1.45)
    if(u>0){
      const r=59*out(u)
      for(let y=-r*.7;y<r*.7;y+=3){
        const w=Math.sqrt(Math.max(0,1-(y/(r*.71))**2))*r
        a.line([-w,y+7],[w,y+7],y%2?2:4,.51,swell(u))
      }
      a.motif(shockwave,u,[0,23],59,3);a.motif(ward,u,[0,4],43,9,.71)
    }
  },
  'energy-core'(a,t){
    platform(a,26)
    wire(a,t,0,25)
    a.motif(sphere,t,[0,0],14,0,.92)
    a.ring(0,0,23+wave(t*3)*5,10,3,.8)
    a.light(0,0,22,26,3,.42)
  },
  'force-field'(a,t){
    body(a,t)
    const hit=cycle(t*3)
    a.motif(ward,t,[0,0],28+wave(t*3)*3,8,.93)
    for(let i=0;i<3;i++){
      const z=cycle(hit+i*.16),x=54-z*26,y=-13+i*11
      if(z<.83)a.line([x+9,y-2],[x,y],4,.65,1-z*.64)
      else a.shine(30,y,6,5,swell((z-.83)*5.88))
    }
    a.ring(0,23,33,5,3,.73)
  },
  glitch(a,t){
    const u=cycle(t*4)
    for(let y=-28;y<31;y+=3){
      const z=(y+28)/59,w=(1-Math.abs(2*z-1)*.52)*24
      const x=u<.37?(a.rnd(y+Math.floor(t*28)*371)-.5)*28:0
      a.fill(x-w-3,y,w*1.9,2,1,.9)
      a.fill(x-w,y,w*1.65,2,y%4?3:4,.86)
      if(u<.32)a.fill(x+w+7,y,3+a.rnd(y)*8,1,5,.73)
    }
    body(a,t,(x,y,c)=>u<.37 && (x+y+Math.floor(t*22))%8<3 ? undefined : tint(c,ink(a.palette[4]),u<.36?.66:.23))
    a.fill(-7,-8,14,4,0)
    a.line([-3,-6],[5,-6],5)
  },
  hologram(a,t){platform(a,33);column(a,t,24,31);wire(a,t,-3,26);a.line([-23,-34+68*t],[23,-34+68*t],5,.63,.77)},
  jetpack(a,t){
    a.shape([[-16,-25],[-7,-33],[7,-33],[16,-25],[17,-5],[9,3],[-10,3],[-17,-5]],1)
    for(const sign of [-1,1]){
      a.fill(sign*13-5,-17,10,20,2);a.line([sign*13-3,-13],[sign*13-3,1],4)
      exhaust(a,t+sign*.09,sign*13,1,12)
    }
    a.ring(0,-15,6,7,4);a.pixel(0,-16,5)
  },
  'laser-grid'(a,t){
    for(const x of [-47,47]) {a.fill(x-4,-28,8,56,1);a.fill(x-2,-25,4,48,2)}
    for(let i=0;i<5;i++){
      const y=wave(t+i*.19)*23,z=wave(t+i*.24+.21)*23
      a.line([-46,y],[46,z],2,1.7);a.line([-46,y],[46,z],5,.57)
      a.shine(46,z,3,4)
    }
  },
  scanner(a,t){
    if(a.characters)body(a,t,(_x,y,c)=>tint(c,ink(a.palette[4]),Math.max(0,1-Math.abs(y+29-57*cycle(t*2))/8)*.72))
    else wire(a,t*.28,0,19)
    const y=-29+57*cycle(t*2)
    a.fill(-25,y-3,51,6,2,.49);a.line([-27,y],[27,y],5)
    for(const x of [-29,29])for(const v of [-26,26]){
      a.line([x,v],[x*.74,v],4);a.line([x,v],[x,v*.72],4)
    }
    for(let i=0;i<8;i++)a.fill(-18+i*5,31,3,2,i<cycle(t*2)*8?4:1)
  },
  'teleporter-pad'(a,t){platform(a,28,27);column(a,t,23,25);a.motif(shockwave,cycle(t*2),[0,27],32,3,.66)},
  'tractor-beam'(a,t){
    a.disc(0,-35,19,7,1);a.disc(0,-36,15,5,3);a.line([-8,-31],[9,-31],5)
    column(a,cycle(1-t),29,31)
    for(let i=0;i<9;i++){
      const u=cycle(t+i/9),x=wave(u*3+i)*31*(1-u),y=29-u*59
      a.shape([[x-4,y],[x-1,y-3],[x+4,y-1],[x+3,y+3]],2+i%3,swell(u))
    }
  },
  'warp-in'(a,t){platform(a,30);column(a,t,23*swell(t)+.1,29);if(a.characters)body(a,t,(_x,y,c)=>y<26-out(t*1.3)*53?undefined:c);else wire(a,t,-3,26*clamp((t-.25)*2));a.motif(corona,t,[0,20],23,8,.54)},
  'warp-out'(a,t){if(a.characters)body(a,t,(x,_y,c)=>Math.abs(x)>23*(1-out(t))?undefined:c);else wire(a,t,0,25*(1-out(t)));column(a,t,27*swell(t)+.1,28);a.motif(rift,t,[0,0],26,10,.88)},
} satisfies Record<string,Drawing>

export const projectiles = {
  arrow(a,t){a.motif(arrow,t,[0,0],34,2,1,[-10,0],[24,0]);for(let i=0;i<12;i++){const u=cycle(t+i*.083);a.line([-60+u*97,(i%4-2)*4],[-49+u*97,(i%4-2)*4],3,.55,swell(u)*.71)}},
  'bullet-tracer'(a,t){a.motif(lance,t,[0,0],32,4,1,[4,0],[52,0]);a.line([-55,1],[-6+t*27,-1],2,1.1,.85)},
  cannonball(a,t){
    platform(a,25,24);a.line([-47,13],[-12,1],1,5);a.line([-44,11],[-16,2],3,1)
    const u=clamp(t*1.28),x=-14+u*71,y=2-swell(u)*45
    a.disc(x,y,7,7,1);a.disc(x-1,y-2,3,3,4);a.motif(mist,t,[-26,3],27,11,.86)
    a.motif(corona,t,[-14,0],20,8,.74)
  },
  'energy-disc'(a,t){
    const x=10+wave(t)*8
    for(let i=0;i<12;i++){
      const b=t*Math.PI*2+i*Math.PI/6
      const p=[x+Math.cos(b)*23,Math.sin(b)*10] as Point
      const q=[x+Math.cos(b+.34)*18,Math.sin(b+.34)*7] as Point
      a.shape([[x,0],p,q],i%3+2);a.pixel(...p,5)
    }
    a.disc(x,0,5,3,5);a.light(x,0,29,13,3,.41)
  },
  flare(a,t){const u=out(t*2.8),x=-12+u*20,y=36-u*64;a.shine(x,y,5+wave(t*8)*2,5);a.light(x,y,26,24,3,.52);a.motif(mist,t,[x,y+8],22,13,.83)},
  'homing-missile'(a,t){
    const v=clamp(t*1.52),x=-39+v*75,y=-swell(v)*49+v*21
    if(t<.67)chassis(a,t,x,y,Math.atan2(-49*Math.cos(v*Math.PI)+9,34))
    a.motif(corona,(t-.65)*2.9,[36,21],29,12);a.motif(mist,(t-.6)*2.2,[36,22],27,11,.77)
  },
  'laser-bolt'(a,t){a.motif(beam,cycle(.25+t*.5),[0,0],5,17,.9,[-56,-2],[31,2]);a.shine(31,2,5,5,.87);a.line([-16,-1],[28,2],5,.66)},
  'muzzle-pistol'(a,t){muzzle(a,t,.61,1)},
  'muzzle-shotgun'(a,t){muzzle(a,t,1.25,1);if(t>.24)a.line([-41+36*t,-17+64*t*t],[-35+36*t,-17+64*t*t],4,1.6)},
  'muzzle-smg'(a,t){muzzle(a,t,.77,12)},
  'plasma-shot'(a,t){a.motif(sphere,t,[16,0],16,0,.92);a.motif(bolt,t,[0,0],9,10,.83,[-42,2],[13,-1]);a.light(15,0,22,21,3,.29)},
  rocket(a,t){chassis(a,t,16+wave(t)*4,wave(t*2)*4);for(let i=0;i<13;i++){const x=-57+i*5+wave(t*2+i)*3;a.pixel(x,a.rnd(i)*15-7,4,.58)}},
} satisfies Record<string,Drawing>
