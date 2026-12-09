import { clamp, cycle, out, swell, wave } from './art.ts'
import type { Drawing, Art } from './art.ts'
import type { Point } from '../../engine/pixels.ts'
import { corona, mist, shockwave, sigil, singularity, vortex, weather } from '../repertoire/fields.ts'
import { bolt, rift, vinesOfShade, wings } from '../repertoire/forms.ts'
import { beam, lance, sphere, volley } from '../repertoire/projectiles.ts'
import { blooms, fault, ridgeline, vines } from '../repertoire/terrain.ts'
import { body } from './actor.ts'
import { flame } from './environment.ts'

function flake(a:Art,x:number,y:number,r:number,b:number){
  for(let i=0;i<6;i++){
    const u=b+i*Math.PI/3
    const tx=x+Math.cos(u)*r,ty=y+Math.sin(u)*r
    a.line([x,y],[tx,ty],4,.63)
    for(const s of [-1,1]){
      const v=u+s*.55
      a.line([x+Math.cos(u)*r*.58,y+Math.sin(u)*r*.58],[x+Math.cos(v)*r*.92,y+Math.sin(v)*r*.92],3)
    }
  }
  a.pixel(x,y,5)
}
function gem(a:Art,x:number,y:number,r:number,b:number){
  const w=r*(.27+.26*Math.abs(wave(b)))
  a.shape([[x-w,y-5],[x,y-r],[x+w,y-4],[x+w,y+8],[x,y+r],[x-w,y+7]],1)
  a.shape([[x-w+1,y-4],[x,y-r+2],[x+1,y+4],[x,y+r-2],[x-w+1,y+7]],4)
  a.shape([[x,y-r+2],[x+w-1,y-4],[x+w-1,y+7],[x,y+r-2],[x+1,y+4]],2)
  a.line([x,y-r+3],[x+1,y+5],5)
}
function arc(a:Art,t:number,from:Point,to:Point,width=10){
  a.motif(bolt,cycle(.28+t*.61),from,width,11,.88,from,to)
}
function floor(a:Art,t:number,r=33){
  a.motif(sigil,t,[0,20],r,9,.86)
}

export const iceArt = {
  'blizzard-vortex'(a,t){a.motif(vortex,t,[0,28],35,5,.88);a.motif(weather,t,[0,7],31,35,.93);for(let i=0;i<5;i++){const u=cycle(t+i*.2);flake(a,wave(t*2+i*.2)*24,24-u*54,2+u*5,t*6.28+i)}},
  'ice-crystal'(a,t){const y=wave(t)*6;gem(a,0,y,22,t);a.ring(0,y+4,26,10,3);a.shine(wave(t)*13,y-13,5,5);a.light(0,y,23,32,3,.34)},
  'ice-lance-flight'(a,t){a.motif(lance,t,[0,0],24,8,.95,[-4,0],[44,1]);for(let i=0;i<9;i++){const u=cycle(t+i/9);flake(a,24-u*67,wave(u*2+i*.08)*10,1.7+u*3,t*6.28+i)}},
  'ice-shatter'(a,t){
    if(t<.34){gem(a,0,9,23,0);a.motif(fault,t,[0,27],28,6,.94)}
    for(let i=0;i<23;i++){
      const u=clamp((t-.31)*1.44)
      if(!u)continue
      const x=(a.rnd(i)-.5)*u*112,y=Math.min(24,7-(a.rnd(i+43)*53+9)*u+u*u*61)
      gem(a,x,y,1.4+(1-u)*a.rnd(i+52)*4,t*2+i)
    }
    a.motif(corona,(t-.32)*1.47,[0,7],31,11,.98)
  },
  'icicle-fall'(a,t){
    const u=clamp((t-.31)*2.6),y=-27+u*u*47
    if(u<1)gem(a,wave(t*7)*2,y,17,.22)
    a.line([-31,-39],[31,-39],3,1.3,1-t*.54)
    a.motif(ridgeline,(t-.57)*2.32,[0,27],22,5,.96)
    a.motif(mist,(t-.54)*2.2,[0,27],30,10,.79)
  },
  'snowflake-burst'(a,t){
    for(let i=0;i<15;i++){
      const b=i*.517,u=out(t),x=Math.cos(b)*u*(20+a.rnd(i)*24),y=Math.sin(b)*u*28+t*t*16
      flake(a,x,y,Math.max(1.7,7-t*3+a.rnd(i+97)*3),t*4+i)
    }
    a.motif(shockwave,t,[0,19],43,3,.8)
  },
} satisfies Record<string,Drawing>

export const stormArt = {
  'ball-lightning'(a,t){const x=wave(t)*34,y=wave(t*2)*16;a.motif(sphere,t,[x,y],14,0,.91);for(let i=0;i<4;i++){const u=t*2+i*.25;arc(a,t,[x,y],[x+wave(u)*24,y+wave(u+.25)*21],6)}},
  'charge-up'(a,t){body(a,t,undefined,-28);const r=4+out(t*1.6)*17;a.motif(sphere,t,[-10,1],r,0,.91);for(let i=0;i<7;i++){const u=t*.7+i/7;arc(a,t,[wave(u)*45,wave(u+.25)*29],[-10,1],7)}a.motif(corona,(t-.58)*2.38,[-10,1],36,12,.87)},
  'plasma-ball'(a,t){
    a.disc(0,29,25,5,1);a.fill(-12,23,24,7,2);a.ring(0,-2,28,29,3,.88)
    a.disc(0,-2,27,28,1,.28)
    for(let i=0;i<8;i++){const u=t+i/8;arc(a,t,[0,-2],[wave(u)*26,-2+wave(u+.25)*27],6)}
    a.disc(0,-2,4,4,5);a.light(0,-2,23,24,3,.29)
  },
  'spark-arc'(a,t){
    const h=cycle(t*2)
    a.line([-22,27],[-31,-29],1,2.1);a.line([22,27],[31,-29],1,2.1)
    a.line([-21,24],[-30,-29],3,.57);a.line([21,24],[30,-29],3,.57)
    arc(a,t,[-22-h*9,26-h*55],[22+h*9,26-h*55],7+h*6)
  },
  'storm-cloud'(a,t){
    for(let i=0;i<12;i++){
      const x=(a.rnd(i)-.5)*92,y=-21+wave(t+i*.271)*5
      a.disc(x,y,13+i%6,8+i%7,i%3+1,.78,true)
    }
    a.motif(weather,t,[0,6],34,41,.79)
    if(cycle(t*2)<.19)arc(a,t,[11,-19],[-6,28],14)
    a.light(3,-23,34,11,3,Math.max(0,wave(t*9))*.37)
  },
  'tesla-coil'(a,t){
    a.disc(0,31,24,5,1);a.fill(-9,-25,18,57,1)
    for(let i=0;i<12;i++)a.ring(0,25-i*4,11,2,i%3+2)
    a.disc(0,-26,20,6,2);a.ring(0,-27,18,4,4)
    for(let i=0;i<4;i++)arc(a,t,[0,-27],[wave(t*2+i*.21)*54,-2+i*8],9)
  },
  'zap-hit'(a,t){
    arc(a,t,[-52,-10],[3,4],10);a.motif(corona,t,[3,4],24,12,1)
    for(let i=0;i<7;i++)a.line([3,5],[(i-3)*7,9+i*2],2,.56,1-t)
    a.motif(mist,t,[4,13],22,8,.68)
  },
} satisfies Record<string,Drawing>

export const magicArt = {
  'arcane-beam-loop'(a,t){body(a,t,undefined,-47);
    a.motif(beam,cycle(.32+t*.33),[0,0],7+wave(t*2)*3,15,.93,[-51,0],[50,3])
    a.ring(-49,0,6,15,4);a.shine(50,3,7,5)
    for(let i=0;i<8;i++){const u=cycle(t*2+i/8);a.pixel(-50+u*99,wave(u*2+t*3)*6,5,.73)}
  },
  'arcane-orb'(a,t){
    const y=wave(t)*7
    a.motif(sphere,t,[0,y],19,0,.89)
    a.ring(0,y,29,13,3,.73);a.ring(0,y,23,19,4,.65)
    a.shine(wave(t)*17,y+wave(t+.25)*12,3,5)
  },
  portal(a,t){floor(a,t,31);a.motif(singularity,t,[0,-2],29,14,.91);a.motif(rift,t,[0,-3],32,12,.72)},
  'rune-circle'(a,t){
    floor(a,t,41)
    const b=t*Math.PI*2
    const pts=Array.from({length:4},(_,i):Point=>[Math.cos(b+i*Math.PI/2)*30,20+Math.sin(b+i*Math.PI/2)*10])
    for(let i=0;i<4;i++)a.line(pts[i],pts[(i+1)%4],4)
    for(let i=0;i<13;i++){const u=cycle(t+i*.11);a.pixel(wave(i)*33,20-u*24,3,swell(u))}
  },
  'spell-charge'(a,t){body(a,t,undefined,-26);
    const x=-13,y=-5,r=12+wave(t*3)*3
    a.motif(sphere,t,[x,y],r,0,.95)
    for(let i=0;i<20;i++){const u=cycle(t*3+i*.073),b=i*.59+t*5,r=5+(1-u)*36;a.pixel(x+Math.cos(b)*r,y+Math.sin(b)*r*.86,3+i%3,swell(u))}
    a.ring(x,y,r+3,r+2,4,.69)
  },
  'star-fall'(a,t){
    for(let i=0;i<9;i++){
      const u=(t-i*.068)*2.1
      if(u<0)continue
      const x=(a.rnd(i)-.5)*112
      const p:Point=[x,26-a.rnd(i+34)*13]
      if(u<1)a.motif(lance,u,p,11,7,.98,[x+19,-42],p)
      else a.motif(corona,(u-1)*1.5,p,13,7,.79)
    }
  },
  'time-stop'(a,t){
    const r=31*out(t*3)
    a.ring(0,1,r,r,3,.95);a.ring(0,1,r*.91,r*.91,4,.75)
    for(let i=0;i<12;i++){
      const b=i*Math.PI/6,x=Math.cos(b)*r,y=1+Math.sin(b)*r
      a.line([x*.86,1+(y-1)*.86],[x,y],4)
    }
    const turn=(1-(1-clamp(t*1.74))**2)*13
    a.line([0,1],[Math.cos(turn)*r*.83,Math.sin(turn)*r*.83+1],5,1)
    a.line([0,1],[Math.cos(turn*.42)*r*.61,Math.sin(turn*.42)*r*.61+1],3,1.2)
    a.motif(corona,(t-.67)*3.02,[0,1],41,13)
  },
  'divine-shield'(a,t){body(a,t,undefined,0);
    a.disc(0,1,25,29,2,.19)
    a.ring(0,1,26,29,4,.93)
    a.ring(0,1,11+Math.abs(wave(t))*14,28,3,.82)
    a.ring(0,1,25,11+Math.abs(wave(t+.2))*14,4,.59)
    for(let i=0;i<7;i++){const u=t+i/7;a.shine(wave(u)*25,1+wave(u+.25)*29,2.1,5,Math.abs(wave(u*2)))}
  },
  'feather-burst'(a,t){
    for(let i=0;i<19;i++){
      const b=i*.447,r=out(t)*(20+a.rnd(i)*33),x=Math.cos(b)*r,y=Math.sin(b)*r*.68+t*t*16
      const lean=wave(t*2+i*.18)*5
      a.shape([[x-lean,y-6],[x+2-lean,y-4],[x+lean+2,y+5],[x+lean,y+7],[x+lean-2,y+3]],2+i%4,.89-t*.55)
      a.line([x-lean,y-5],[x+lean,y+7],5,.53,1-t)
    }
    a.motif(wings,t,[0,0],28,8,.64);a.motif(corona,t,[0,0],26,9,.72)
  },
  'heal-aoe'(a,t){
    floor(a,t,40)
    a.motif(shockwave,t,[0,22],53,3,.85)
    for(let i=0;i<17;i++){const u=cycle(t+i*.097);a.shine(wave(i*.51)*45,24-u*32,2+i%2,4,swell(u))}
  },
  sunburst(a,t){
    for(let i=0;i<21;i++){
      const b=t*.3+i/21,r=(i%2?34:24)+wave(t*2+i*.2)*4
      const x=wave(b)*r,y=wave(b+.25)*r
      a.shape([[0,0],[x,y],[wave(b+.028)*13,wave(b+.278)*13]],i%3+2,.85)
      if(i%3===0)a.pixel(x*.86,y*.86,5)
    }
    a.disc(0,0,12,12,4);a.disc(-1,-1,8,7,5);a.light(0,0,32,32,3,.43)
  },
  'eclipse-loop'(a,t){
    const r=20+wave(t)*.5
    for(let i=0;i<43;i++){const b=i/43,k=24+a.rnd(i)*14+wave(t*2+b*4)*4
      a.line([wave(b)*r,wave(b+.25)*r],[wave(b)*k,wave(b+.25)*k],i%4?2:4,.64,.65)}
    a.disc(0,0,r,r,0);a.ring(0,0,r,r,4,.93)
    a.shine(wave(t)*r,wave(t+.25)*r,5,5)
  },
  'hex-sigil'(a,t){
    const u=out(t*2.7),r=30
    for(let i=0;i<24;i++)if(i<24*u){
      const b=i/24,p:Point=[wave(b)*r,wave(b+.25)*r*.84]
      a.line(p,[wave(b+.142)*r,wave(b+.392)*r*.84],i%3+2,.68)
      a.pixel(...p,5)
    }
    a.motif(corona,(t-.53)*2.1,[0,0],35,10,.85)
  },
  'necro-skulls'(a,t){
    flame(a,t,0,22,10,5,true)
    for(let i=0;i<4;i++){
      const u=t+i*.25,x=wave(u)*31,y=wave(u+.25)*9-6
      a.disc(x,y,6,7,2);a.fill(x-4,y+2,8,6,3)
      a.pixel(x-2,y-1,5);a.pixel(x+2,y-1,5);a.line([x-3,y+3],[x+3,y+3],1)
    }
  },
  'shadow-flames'(a,t){for(let i=0;i<3;i++)flame(a,cycle(t+i*.21),-14+i*14,22,10+i%2*4,4,true)},
  'shadow-tendrils'(a,t){a.disc(0,25,43,9,0);a.motif(vinesOfShade,t,[0,23],35,8,.91);a.motif(mist,t,[0,24],35,10,.71)},
  'soul-drain-loop'(a,t){
    gem(a,-29,12,11,t)
    a.motif(volley,cycle(.18+t*.66),[0,0],8,5,.85,[49,-9],[-29,11])
    a.motif(singularity,t,[-28,8],14,10,.74)
  },
  'void-orb'(a,t){
    const y=wave(t)*6
    a.motif(singularity,t,[0,y],25,17,.93)
    a.motif(bolt,t,[0,y],9,10,.51,[-33,12],[0,y])
    a.ring(0,y,18,17,3,.55)
  },
  'leaf-storm'(a,t){body(a,t,undefined,0);
    a.motif(vortex,t,[0,27],36,4,.83)
    for(let i=0;i<27;i++){
      const u=cycle(t+i/27),b=t*2+i*.097,x=wave(b)*(17+u*25),y=27-u*62
      a.shape([[x-3,y],[x-1,y-3],[x+4,y-2],[x+2,y+2]],i%3+2,swell(u))
    }
  },
  'poison-cloud-loop'(a,t){a.motif(mist,t,[0,26],51,18,.96);a.motif(mist,cycle(t+.5),[9,22],38,12,.75)},
  'healing-bloom'(a,t){a.motif(vines,t,[0,28],24,6,.89);a.motif(blooms,t,[0,24],37,4,.95);a.motif(corona,(t-.3)*1.42,[0,-8],24,11,.79)},
  'spore-burst'(a,t){a.motif(blooms,t,[0,25],42,4,1);a.motif(mist,(t-.39)*1.64,[0,8],43,17,.88);a.motif(weather,(t-.51)*2,[0,11],25,37,.67)},
  'toxic-puddle'(a,t){
    a.disc(0,22,47,10,0);a.ring(0,22,45,9,3,.87)
    for(let i=0;i<19;i++){const u=cycle(t+i*.097),x=(a.rnd(i)-.5)*83,y=23+(a.rnd(i+211)-.5)*11-u*11;a.ring(x,y,1+u*4,1+u*2,3,swell(u));a.pixel(x-1,y-1,5,swell(u))}
    a.motif(mist,t,[0,22],34,11,.73)
  },
  'vine-whip'(a,t){
    let p:Point=[-26,25]
    for(let i=1;i<=27;i++){
      const u=i/27,x=-26+u*(8+out(t*2)*78),y=25-wave(u*.7)*26+swell(u)*wave(u*2-t*3)*17
      const q:Point=[x,y]
      a.line(p,q,1,2.1-u);a.line(p,q,4,.66)
      if(i%4===0)a.shape([q,[x+7,y-8],[x+3,y+1]],3)
      p=q
    }
    a.motif(corona,(t-.43)*1.74,p,25,9,.87)
  },
  'thunder-funnel'(a,t){
    a.motif(vortex,t,[0,29],39,4,1)
    a.motif(mist,cycle(t+.23),[0,28],34,13,.83)
    for(let i=0;i<26;i++){
      const u=cycle(t+i*.11),b=t*2.7+i*.15,x=wave(b)*(17+u*26),y=25-u*63
      a.shape([[x-2,y],[x,y-3],[x+5,y-2],[x+1,y+1]],2+i%3,swell(u))
    }
    if(cycle(t*3)<.24) arc(a,t,[17,-38],[2,-10],9)
    a.ring(0,29,25+wave(t*3)*3,5,4,.72)
  },
} satisfies Record<string,Drawing>
