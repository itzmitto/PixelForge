import { Painter, ink } from '../../engine/painter.ts'
import type { RGBA } from '../../engine/painter.ts'
import { renderKnight } from '../combat-knight-rig.ts'
import { knights } from '../../characters/knights.ts'
import { pose } from '../../characters/animations/poses.ts'
import { flame } from './environment.ts'
import { clamp, cycle, out, swell, wave } from './art.ts'
import type { Art, Drawing } from './art.ts'
import type { Point } from '../../engine/pixels.ts'
import { corona, mist, shockwave, sigil, ward } from '../repertoire/fields.ts'
import { rift, wings } from '../repertoire/forms.ts'
import { ridgeline } from '../repertoire/terrain.ts'
import { coin, heart, star, text } from './interface.ts'

type Skin=(x:number,y:number,color:RGBA)=>RGBA | undefined
function body(a:Art,t:number,skin?:Skin,x=0,y=0,alpha=1){
  if (!a.characters||alpha<=0)return
  const p = new class extends Painter {
    override plot(px:number,py:number,color:RGBA,opacity=1){
      const tone=skin?skin(px,py+27,color):color
      if(tone)a.p.plot(px+x,py+y+25,tone,opacity*a.fade*alpha)
    }
  }(a.p.raster,a.p.origin)
  const sway=wave(t)*1.5
  renderKnight(p,pose({hip:[0,-16+sway],chest:[sway,-29],look:sway*.13,hand:[8,-22],rear:[-5,-22]}),t*Math.PI*2,1,undefined,undefined,knights.iron)
}
function tint(color:RGBA,shade:RGBA,f:number):RGBA {
  return [color[0]+(shade[0]-color[0])*f,color[1]+(shade[1]-color[1])*f,color[2]+(shade[2]-color[2])*f,color[3]]
}
function motes(a:Art,t:number,x:number,y:number,n:number,r=19) {
  for(let i=0;i<n;i++){
    const u=cycle(t*(1+i%3)+a.rnd(i)),dx=wave(u*2+i*.54)*r,y0=y-u*41
    a.pixel(x+dx,y0,2+i%4,swell(u))
    if(i%5===0)a.shine(x+dx,y0,2,5,swell(u)*.77)
  }
}
function shocked(a:Art,t:number,n=4) {
  for(let i=0;i<n;i++){
    const k=Math.floor(t*28)+i*13
    let p:Point=[(i-(n-1)/2)*5,-22+a.rnd(k)*4]
    for(let j=1;j<=6;j++){
      const q:Point=[(a.rnd(k+j*17)-.5)*39, -22+j*8]
      a.line(p,q,2,1.14,.66);a.line(p,q,5,.54,.73)
      p=q
    }
  }
}

export const condition = {
  bleeding(a,t){
    body(a,t)
    for(let i=0;i<20;i++){
      const u=cycle(t*2+a.rnd(i)),x=5+(a.rnd(i+18)-.44)*u*55,y=2-22*u+55*u*u
      a.disc(x,Math.min(27,y),1.2,1.4+u,2+i%3,swell(u))
    }
    a.disc(1,27,17,3,1,.8)
  },
  burning(a,t){body(a,t,(_x,_y,c)=>tint(c,ink(a.palette[1]),.34));flame(a,t,-3,26,13,6);flame(a,cycle(t+.5),9,15,8,4)},
  charmed(a,t){
    body(a,t)
    for(let i=0;i<5;i++){const u=cycle(t+i*.2);heart(a,wave(u*2+i*.16)*23,-16-u*26,2+u*5,3+i%2)}
    motes(a,t,0,13,14,16)
  },
  confused(a,t){
    body(a,t)
    for(let i=0;i<4;i++){const u=cycle(t+i*.25);text(a,i%2?'!':'X',wave(u)*24,-20+wave(u*2)*4,1,3+i%2,.87)}
    a.ring(0,-14,23,5,3,.6)
  },
  cursed(a,t){body(a,t,(_x,y,c)=>tint(c,ink(a.palette[2]),.25+.22*wave(t*3+y*.015)));a.motif(sigil,t,[0,24],31,10);a.motif(rift,t,[0,0],21,9,.64);motes(a,t,0,11,18)},
  frozen(a,t){body(a,t,(_x,y,c)=>tint(c,ink(a.palette[3]),.53+.13*wave(t*3+y*.06)));a.motif(ward,t,[0,0],23,6,.68);a.motif(ridgeline,t,[0,26],21,5,.82);a.shine(wave(t)*18,-9+wave(t*2)*7,4,5)},
  haste(a,t){
    for(let i=4;i>0;i--)body(a,cycle(t-i*.08),(_x,_y,c)=>tint(c,ink(a.palette[3]),.43),-i*7,0,.13*(5-i))
    body(a,t)
    for(let i=0;i<27;i++){const u=cycle(t*3+a.rnd(i)),x=27-u*69,y=(a.rnd(i+43)-.5)*49
      a.line([x-9,y],[x,y],3+i%2,.54,swell(u))}
  },
  petrified(a,t){
    const u=out(t*3)
    body(a,t,(_x,y,c)=>tint(c,ink(a.palette[(y>>1)&1?2:3]),.75*clamp(u*2.7-y*.03)))
    a.motif(ridgeline,t,[0,26],34,5)
    for(let i=0;i<8;i++){const x=a.rnd(i)*45-22;a.line([x,21],[x-3,27],2,.91,swell(t))}
  },
  poisoned(a,t){body(a,t,(_x,_y,c)=>tint(c,ink(a.palette[3]),.38));a.motif(mist,t,[0,26],31,12,.87);motes(a,t,2,19,23,23)},
  rage(a,t){
    body(a,t,(_x,_y,c)=>tint(c,ink(a.palette[4]),.22+.25*Math.abs(wave(t*4))))
    for(const x of [-11,12])flame(a,cycle(t+x*.019),x,26,10,5)
    a.motif(corona,cycle(t*2),[0,2],29,11,.48)
  },
  sleep(a,t){
    body(a,t,(_x,_y,c)=>tint(c,ink(a.palette[2]),.22),-2,3)
    for(let i=0;i<4;i++){const u=cycle(t+i*.27);text(a,'Z',5+u*23,-6-u*31,1+u,4,swell(u))}
  },
  slowed(a,t){
    body(a,t)
    a.ring(0,6,26,28,2,.81)
    for(let i=0;i<12;i++){
      const u=t*.5+i/12,x=wave(u)*24,y=6+wave(u+.25)*29
      a.line([x*.86,6+(y-6)*.86],[x,y],i%3?3:5)
    }
    a.line([0,5],[wave(t)*17,-12+wave(t+.25)*9],4,1.31)
    a.ring(0,24,30,6,3,.63)
  },
  stunned(a,t){
    body(a,t)
    a.ring(0,-20,22,6,3,.64)
    for(let i=0;i<5;i++){const u=cycle(t+i*.2);star(a,wave(u)*25,-21+wave(u+.25)*6,3+i%3,u*6.28,4)}
    shocked(a,t,1)
  },
  electrified(a,t){
    body(a,t,(_x,_y,c)=>tint(c,ink(a.palette[4]),Math.abs(wave(t*8))*.52))
    shocked(a,t,5);a.motif(shockwave,cycle(t*2),[0,24],28,2,.74)
  },
  freeze(a,t) {
    body(a,t,(_x,y,c)=>tint(c,ink(a.palette[4]),.65*clamp(t*5-y*.022)*(1-out((t-.68)*3.2))))
    a.motif(ward,clamp(t*1.04),[0,1],29,6)
    a.motif(ridgeline,t,[0,26],36,7,.91)
    a.motif(corona,(t-.73)*3.7,[0,2],35,11)
  },
  blessing(a,t) {
    body(a,t)
    a.motif(wings,cycle(t+.3),[0,-2],28,8,.81)
    a.motif(sigil,t,[0,25],31,9,.73)
    motes(a,t,0,15,13,17)
  },
  halo(a,t) {
    body(a,t)
    a.ring(0,-26+wave(t)*2,20,5,4,.93)
    a.ring(0,-26+wave(t)*2,15,3.8,3,.74)
    a.shine(wave(t)*15,-27+wave(t)*2,3,5)
    motes(a,t,0,-13,13,14)
  },
  heal(a,t) {
    body(a,t)
    a.motif(sigil,t,[0,25],29,9,.93)
    for(let i=0;i<11;i++){const u=cycle(t+i*.083);const x=wave(i*.22+u)*25,y=26-u*64;a.shine(x,y,3+i%3,4,swell(u))}
  },
} satisfies Record<string,Drawing>

export const spawn = {
  'coin-drop'(a,t){
    a.motif(mist,t,[0,21],28,9,.91)
    for(let i=0;i<9;i++){
      const u=clamp((t-i*.027)*1.2),x=(i-4)*u*11
      const y=25-Math.abs(wave(u*(1+i*.11)))*(1-u)*40
      coin(a,x,y,4+i%3,t*3+i*.14)
    }
  },
  disintegrate(a,t){
    const u=out(t*1.2),edge=-24+u*52
    body(a,t,(x,y,c)=>y<edge+a.rnd(Math.floor(x+y*19))*7?undefined:tint(c,ink(a.palette[4]),Math.max(0,1-Math.abs(y-edge)/8)*.81))
    motes(a,t,10,edge,43,33);a.shine(0,edge,9,5,swell(t))
  },
  'dissolve-burn'(a,t){
    const edge=27-out(t*1.05)*52
    body(a,t,(x,y,c)=>y>edge+a.rnd(y+x*5)*4?undefined:tint(c,ink(a.palette[1]),.41))
    flame(a,t,0,edge,10,7);motes(a,t,0,edge+14,21,23)
  },
  'egg-hatch'(a,t){
    const u=out((t-.46)*2),x=wave(t*8)*4*(1-u)
    for(const s of [-1,1]){
      const dx=x+s*u*23,y=13-u*13+u*u*22
      a.shape([[dx,y-14],[dx+s*7,y-14],[dx+s*13,y-5],[dx+s*14,y+8],[dx+s*7,y+13],[dx,y+12]],1)
      a.shape([[dx+s,y-13],[dx+s*7,y-12],[dx+s*11,y-4],[dx+s*12,y+7],[dx+s*6,y+11],[dx+s,y+10]],4)
      a.line([dx+s*3,y-9],[dx+s*5,y-2],2)
    }
    if(t>.37){a.motif(corona,(t-.37)*1.58,[0,7],29,9,.83);a.light(0,5,23,19,4,swell(t))}
  },
  poof(a,t){
    for(let i=0;i<13;i++){
      const b=i*.483,r=8+34*out(t),x=Math.cos(b)*r,y=Math.sin(b)*r*.57-t*12
      a.disc(x,y,4+swell(t)*7,3+swell(t)*6,i%2?1:3,1-t*.75,true)
    }
    a.motif(corona,t,[0,0],23,8,.83)
  },
  'respawn-beam'(a,t){
    const edge=28-out(t*1.42)*53
    body(a,t,(_x,y,c)=>y<edge?undefined:tint(c,ink(a.palette[4]),Math.max(0,1-(y-edge)/9)*.81))
    a.motif(sigil,t,[0,25],29,9,.82);a.fill(-18,edge,36,2,4,swell(t));a.light(0,edge,24,14,3,.5)
    motes(a,t,0,17,26,19)
  },
  'shatter-death'(a,t){
    if(t<.54)body(a,t,(_x,_y,c)=>tint(c,ink(a.palette[3]),out(t*3)*.86))
    a.motif(ward,t,[0,1],24,6,Math.max(0,1-out((t-.48)*2.1)))
    a.motif(corona,(t-.47)*1.89,[0,0],32,12,.9)
    a.motif(ridgeline,(t-.43)*1.75,[0,26],22,5,.84)
  },
  'soul-rise'(a,t){
    body(a,t,undefined,0,0,1-out(t*1.78))
    const y=-out(t*1.32)*30
    body(a,t,(_x,_y,c)=>tint(c,ink(a.palette[4]),.75),0,Math.round(y),swell(t)*.67)
    a.motif(rift,t,[1,y+13],15,9,.58);motes(a,t,2,y+7,16,14)
  },
  'spawn-portal'(a,t){a.motif(sigil,t,[0,23],35,10);a.motif(rift,t,[0,-2],31,11);a.motif(mist,t,[0,25],33,12,.84);motes(a,t,0,21,27,21)},
  'summon-rise'(a,t){
    const edge=26-out(t*1.65)*46
    body(a,t,(_x,y,c)=>y<edge?undefined:tint(c,ink(a.palette[3]),Math.max(0,1-(y-edge)/11)*.69))
    a.motif(sigil,t,[0,25],34,11)
    a.motif(ridgeline,t,[0,25],23,6,.8);a.motif(mist,t,[0,29],34,10,.63)
    if(t>.44){a.pixel(-1,-18,5);a.pixel(4,-18,5);a.light(0,-16,11,7,3,swell(t)*.46)}
  },
  'blink-in'(a,t){
    const volume=out(t*2)
    body(a,t,(x,_y,c)=>Math.abs(x)>2+volume*23?undefined:tint(c,ink(a.palette[5]),1-volume))
    a.motif(rift,t,[0,1],25,9,.86);motes(a,t,0,13,22,17)
  },
  'blink-out'(a,t){
    const volume=1-out(t*1.26)
    body(a,t,(x,_y,c)=>Math.abs(x)>3+volume*24?undefined:tint(c,ink(a.palette[5]),1-volume),0,0,volume)
    a.motif(rift,t,[0,1],25,9,.86);motes(a,t,0,13,20,18)
  },
} satisfies Record<string,Drawing>
