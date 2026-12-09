import { body } from './actor.ts'
import { clamp, cycle, out, swell, wave } from './art.ts'
import type { Art, Drawing } from './art.ts'
import { corona, shockwave, sigil } from '../repertoire/fields.ts'

const glyphs: Record<string,string> = {
  '0':'75557','1':'26227','2':'71747','3':'71717','4':'55711','5':'74717','6':'74757','7':'71122','8':'75757','9':'75717',
  A:'25755',B:'65656',C:'74447',D:'65556',E:'74647',G:'74557',H:'55755',I:'72227',K:'55655',L:'44447',M:'77555',
  N:'57775',O:'75557',P:'75744',R:'75655',S:'74717',T:'72222',U:'55557',V:'55552',W:'55577',X:'55255',Y:'55222',Z:'71147',
  '+':'02720','!':'22202','-':'00700',' ':'00000',
}

export function text(a:Art,value:string,x:number,y:number,k:number,shade=5,alpha=1) {
  const size=Math.max(1,Math.round(k))
  const left=Math.round(x-(value.length*4-1)*size/2)
  for(const [i,c] of [...value].entries())for(let row=0;row<5;row++)for(let col=0;col<3;col++){
    if((Number(glyphs[c]?.[row]??0)&(4>>col))===0)continue
    a.fill(left+(i*4+col)*size-1,y+row*size-1,size+2,size+2,0,alpha)
  }
  for(const [i,c] of [...value].entries())for(let row=0;row<5;row++)for(let col=0;col<3;col++){
    if(Number(glyphs[c]?.[row]??0)&(4>>col))a.fill(left+(i*4+col)*size,y+row*size,size,size,row===0?5:shade,alpha)
  }
}

function panel(a:Art,x:number,y:number,w:number,h:number,shade=2){
  a.shape([[x-w,y-h+5],[x-w+5,y-h],[x+w-5,y-h],[x+w,y-h+5],[x+w,y+h-5],[x+w-5,y+h],[x-w+5,y+h],[x-w,y+h-5]],0)
  a.fill(x-w+3,y-h+3,w*2-6,h*2-6,shade)
  a.line([x-w+5,y-h+1],[x+w-5,y-h+1],4)
  a.line([x-w+5,y+h-1],[x+w-5,y+h-1],1)
}

export function star(a:Art,x:number,y:number,r:number,angle=0,shade=4){
  const points=Array.from({length:10},(_,i)=>{
    const u=i*Math.PI/5+angle-Math.PI/2,w=r*(i%2?.43:1)
    return [x+Math.cos(u)*w,y+Math.sin(u)*w] as const
  })
  a.shape(points,shade)
  a.line(points[0],[x,y],5)
}
export function heart(a:Art,x:number,y:number,w:number,shade=4){
  const pts=([[-1,-.28],[-.7,-.63],[-.27,-.63],[0,-.42],[.27,-.63],[.7,-.63],[1,-.28],[.82,.14],[0,.8],[-.82,.14]] as const).map(([dx,dy])=>[x+dx*w,y+dy*w] as const)
  a.shape(pts,1);a.shape(pts.map(([px,py])=>[x+(px-x)*.86,y+(py-y)*.83]),shade)
  a.line([x-w*.72,y-w*.28],[x-w*.44,y-w*.45],5,.76)
}
export function gem(a:Art,x:number,y:number,w:number,h:number){
  const pts=[[-1,-.28],[-.54,-1],[.55,-1],[1,-.28],[0,1]].map(([u,v])=>[x+u*w,y+v*h] as const)
  a.shape(pts,0);a.shape(pts.map(([px,py])=>[x+(px-x)*.89,y+(py-y)*.86]),3)
  a.shape([[x-w*.8,y-h*.28],[x-w*.39,y-h*.84],[x+w*.48,y-h*.84],[x+w*.79,y-h*.28]],4)
  a.shape([[x-w*.15,y+h*.76],[x+w*.34,y-h*.26],[x+w*.8,y-h*.25]],2)
  a.line([x-w*.39,y-h*.82],[x-w*.12,y-h*.28],5)
}
export function coin(a:Art,x:number,y:number,r:number,t:number) {
  const w=Math.max(1.1,r*Math.abs(wave(t+.25)))
  a.disc(x+1.5,y,w+1,r,1);a.disc(x,y,w,r,4);a.disc(x-.5,y-.4,Math.max(1,w*.65),r*.76,2)
  a.ring(x-.5,y-.5,Math.max(1,w*.77),r*.86,5)
  a.line([x,y-r*.51],[x,y+r*.48],4,1)
  if(w>r*.38)a.line([x-w*.3,y],[x+w*.31,y],4,.9)
}
function confetti(a:Art,t:number,count:number){
  for(let i=0;i<count;i++){
    const u=t-a.rnd(i+300)*.3
    if(u<0||u>1)continue
    const x=(a.rnd(i)-.5)*(12+141*u), y=14-(61+a.rnd(i+30)*38)*u+114*u*u
    const q=wave(u*5+i)*2.8
    a.shape([[x-q,y-1],[x+q,y],[x+q+1,y+3],[x-q,y+2]],2+i%4,1-u)
  }
}

export const ui = {
  achievement(a,t) {
    const y=13-out(t*2.7)*16+11*out((t-.75)*4)
    panel(a,0,y,52,16)
    star(a,-36,y,11,t*.4,4)
    text(a,'AWARD',12,y-5,2,4)
    a.shine(44,y-9,3,5,swell(t))
    confetti(a,t*.85,20)
  },
  'coin-collect'(a,t){
    const u=out(t*1.6)
    for(let i=0;i<5;i++)coin(a,12*(i-2)*(1-u),15-u*39+wave(t*3+i*.2)*4,8-i*.66,t*4+i*.16)
    if(t>.3)text(a,'+25',4,-27-(t-.3)*7,2,4)
    a.motif(shockwave,t,[0,20],30,2,.75)
  },
  'combo-counter'(a,t){
    const v=Math.floor(2+t*9)
    text(a,`${v}X`,0,-17-wave(t*8)*3,5,4)
    text(a,'COMBO',0,13,2,3)
    const f=cycle(t*9)
    a.ring(0,0,30+f*10,20+f*6,2,1-f)
  },
  confetti(a,t){confetti(a,t,58);a.motif(corona,t,[0,15],26,10,.61)},
  countdown(a,t){
    const section=Math.min(2,Math.floor(t*3))
    const local=cycle(t*3)
    a.ring(0,0,26+local*8,26+local*8,3,1-local*.63)
    text(a,String(3-section),0,-14,5,4)
    for(let i=0;i<24;i++)if(i<24*(1-local)){
      const b=i*Math.PI/12
      a.line([Math.cos(b)*26,Math.sin(b)*26],[Math.cos(b)*29,Math.sin(b)*29],4)
    }
  },
  'crit-number'(a,t){
    a.motif(corona,t,[0,0],34,11,.86)
    text(a,'CRIT',0,-27*t-8,3,4)
    text(a,'176',5,9-24*t,t<.25?4:3,5)
  },
  'damage-number'(a,t){
    const y=16-40*out(t)
    text(a,'-32',8+wave(t)*4,y,3,4)
    for(let i=0;i<5;i++)a.line([-12-i*4,y+11],[i*5-19,y+13+8*t],3,.57,1-t)
  },
  exclamation(a,t){
    body(a,t,undefined,0,9)
    const y=3-32*out(t*2.3)+wave(t*3)*4
    a.shape([[0,y-18],[22,y+12],[-22,y+12]],1)
    a.shape([[0,y-15],[18,y+10],[-18,y+10]],3)
    text(a,'!',0,y-7,3,5)
    a.shine(0,y-15,4,5,swell(t))
  },
  'health-bar-hit'(a,t){
    panel(a,0,3,52,12)
    a.fill(-46,-3,92,12,1)
    a.fill(-45,-2,89*(1-.62*out((t-.16)*1.6)),9,2)
    a.fill(-45,-2,89*(1-.62*out((t-.08)*5)),8,4)
    for(let i=0;i<9;i++)a.fill(-45+i*10,-2,1,9,0,.4)
    a.shine(43-47*out(t*2),3,6,5,swell(t))
  },
  'heart-lost'(a,t){
    for(let i=0;i<3;i++)heart(a,-28+28*i,i===2?-14*out(t*2):0,11,i===2&&t>.25?1:4)
    if(t>.22)confetti(a,(t-.22)*1.2,21)
    a.shine(28,-9,4,5,swell(t))
  },
  'level-up'(a,t){
    body(a,t,undefined,0,8,.95)
    a.motif(sigil,t,[0,26],39,8,.95)
    a.motif(corona,t,[0,3],38,13,.64)
    text(a,'LEVEL',0,-24-9*out(t),3,4)
    text(a,'UP',0,-2-8*out(t),3,5)
  },
  'quest-complete'(a,t){
    const x=(1-out(t*2.8))*42,y=3+wave(t)*4
    panel(a,x,y,54,17,2)
    a.line([x-43,y+1],[x-36,y+7],4,1.9);a.line([x-36,y+7],[x-26,y-7],5,1.9)
    text(a,'QUEST',x+10,y-11,2,5);text(a,'DONE',x+8,y+3,2,4)
    a.shine(x+49,y-14,4,5,swell(t))
  },
} satisfies Record<string,Drawing>

export const pickups = {
  'coin-spin'(a,t){const y=wave(t*2)*4;coin(a,0,y,16,t);a.shine(wave(t)*9-6,y-9,3,5,.3+.5*Math.abs(wave(t)))},
  'gem-spin'(a,t){const x=10+Math.abs(wave(t*2))*7,y=wave(t)*6;gem(a,0,y,x,16);a.shine(-x*.53,y-9,4,5,.34+.64*Math.abs(wave(t*2)))},
  'heart-pickup'(a,t){const y=wave(t)*6,r=14+wave(t*2)*2;heart(a,0,y,r);a.ring(0,22,17+wave(t)*2,4,3,.52)},
  'crystal-shard'(a,t){
    const q=wave(t)*6
    a.shape([[-10,9+q],[-11,-6+q],[-1,-25+q],[9,-14+q],[12,7+q],[1,19+q]],1)
    a.shape([[-9,-5+q],[-1,-23+q],[3,-7+q],[-1,16+q],[-9,9+q]],4)
    a.shape([[3,-7+q],[9,-13+q],[11,7+q],[-1,17+q]],2)
    a.line([-1,-21+q],[3,-7+q],5)
    a.shine(8,-16+q,4,5,Math.abs(wave(t*2)))
  },
  'key-glint'(a,t){
    const y=wave(t)*5, turn=8+Math.abs(wave(t))*4
    a.disc(-10,y,turn,9,1);a.ring(-10,y,turn-1,8,4);a.disc(-10,y,turn*.42,3.8,0)
    a.shape([[-3,y-2],[23,y-2],[23,y+8],[19,y+8],[17,y+2],[11,y+2],[11,y+6],[7,y+6],[7,y+2],[-3,y+2]],4)
    a.shine(11+wave(t)*10,y-2,4,5,.71)
  },
  'loot-beam'(a,t){
    a.motif(sigil,t,[0,22],27,9,.78)
    const w=12+wave(t*2)*2
    a.shape([[-w,22],[-w*.54,-44],[w*.54,-44],[w,22]],2,.67)
    a.shape([[-w*.25,22],[-1,-41],[2,-41],[w*.28,22]],4,.54)
    for(let i=0;i<14;i++){const u=cycle(t+i/14);a.pixel(wave(u*3+i)*w,22-u*70,5,swell(u))}
    gem(a,0,15,7,9)
  },
  potion(a,t){
    const y=wave(t)*4
    a.shape([[-8,y-11],[-6,y-22],[6,y-22],[8,y-11],[15,y+1],[12,y+14],[-10,y+15],[-15,y+5]],1)
    a.shape([[-12,y+2+wave(t*2)],[-4,y-2],[12,y-1],[13,y+7],[9,y+13],[-9,y+13]],3)
    a.fill(-6,y-22,12,6,4)
    a.line([-8,y-9],[-11,y+2],5)
    for(let i=0;i<5;i++){const u=cycle(t+i*.21);a.ring(-8+i*4,y+12-u*15,1.7,1.5,5,1-u)}
  },
  'power-star'(a,t){const y=wave(t)*7;a.light(0,y,24,24,3,.55);star(a,0,y,16+wave(t*2)*2,t*.5,4);a.ring(0,22,18,3,3,.38)},
  'xp-orb'(a,t){
    const y=wave(t)*6,r=12+wave(t*3)
    a.disc(0,y,r,r,1);a.disc(-2,y-2,r*.76,r*.7,3);a.disc(-3,y-3,r*.48,r*.44,4)
    for(let i=0;i<5;i++){const b=t*6.28+i*1.25;a.shine(Math.cos(b)*19,y+Math.sin(b)*8,1.5,5,.76)}
    a.light(0,y,24,24,3,.31)
  },
  'collect-burst'(a,t){a.motif(corona,t,[0,0],32,12);a.motif(shockwave,t,[0,1],39,3);confetti(a,t,18)},
  'chest-open'(a,t){
    const h=13*out(t*2)
    a.shape([[-24,-4],[-16,-12],[17,-12],[24,-5],[24,17],[-24,17]],0)
    a.fill(-22,-1,44,16,2);a.fill(-20,2,40,4,3);a.fill(-3,4,6,8,4)
    a.shape([[-24,-5],[-19,-10-h],[17,-10-h],[24,-5],[-18,-2]],3)
    a.line([-19,-10-h],[17,-10-h],4)
    for(let i=0;i<5;i++){
      const u=clamp((t-.29-i*.05)*2)
      if(u>0)coin(a,(i-2)*(6+u*10),-5-swell(u)*39,5,u*4)
    }
    a.light(0,-9,28,21,4,swell(t)*.43)
  },
} satisfies Record<string,Drawing>
