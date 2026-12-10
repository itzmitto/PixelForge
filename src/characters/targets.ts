import { targetTuning } from '../engine/combat/settings.ts'
import type { TargetTuning } from '../engine/combat/settings.ts'
import { poly, stroke } from '../effects/combat-actor.ts'
import { drawTrainingDummy, sampleDummy } from '../effects/training-dummy.ts'
import type { Contact } from '../effects/training-dummy.ts'
import { ink } from '../engine/painter.ts'
import { Painter } from '../engine/painter.ts'
import type { RGBA } from '../engine/painter.ts'
import type { Point } from '../engine/pixels.ts'
import { clamp } from '../engine/shapes.ts'

export const targets = {
  wood: { name: 'Wooden Training Dummy', mass: 1, guard: 0, height: 44, material: 'splinter', color: '#b48052' },
  armor: { name: 'Armored Mannequin', mass: 1.55, guard: 0.62, height: 45, material: 'spark', color: '#8195a8' },
  skeleton: { name: 'Skeleton Warrior', mass: 0.73, guard: 0.18, height: 43, material: 'debris', color: '#d9cdb2' },
  golem: { name: 'Stone Golem', mass: 2.26, guard: 0.28, height: 53, material: 'debris', color: '#88928b' },
  shade: { name: 'Shadow Creature', mass: 0.63, guard: 0, height: 47, material: 'ash', color: '#785694' },
  slime: { name: 'Slime', mass: 0.55, guard: 0, height: 25, material: 'droplet', color: '#55aa81' },
  construct: { name: 'Arcane Practice Construct', mass: 1.26, guard: 0.46, height: 48, material: 'crystal', color: '#a285d8' },
} as const

export type TargetId = keyof typeof targets
export type Status = 'fire' | 'ice' | 'lightning' | 'poison' | 'wind' | 'earth' | 'shadow' | 'water' | 'arcane' | 'holy' | 'physical' | 'nature'
export interface TargetHit extends Contact { status: Status; damage: number }

const tint: Partial<Record<Status, string>> = {
  fire: '#391d27', ice: '#8ad4eb', lightning: '#a0a9ff', poison: '#77a940',
  shadow: '#755491', water: '#407cb6', arcane: '#a86be6', holy: '#e9c790', nature: '#5e9d54',
}

const digitRows = ['75557','26227','71747','71717','55711','74717','74757','71122','75757','75717']

export function drawTarget(p: Painter, id: TargetId, x: number, t: number, wall: number, hits: readonly TargetHit[], opacity: number, health: boolean, damage: boolean, tuning?: TargetTuning, damageBefore = 0) {
  const definition = targets[id]
  let last: TargetHit | undefined
  for (let i=hits.length-1;i>=0;i--) {
    if (hits[i].time <= t + 1e-8) { last=hits[i];break }
  }
  const age = last ? Math.max(0, t - last.time) : Infinity
  const status = last?.status
  const spring = sampleDummy(t, hits)
  const flash = spring.flash
  const weight = last?.power ?? 0
  const xBase = x + spring.slide
  const lift = status === 'earth' || (last?.direction[1] ?? 0)<-.28
  const airtime = lift && age < .63 ? Math.sin(Math.PI*age/.63)*Math.min(19,7*weight) : 0
  const lean = spring.lean + (weight > 1.2 && age < 0.87 ? Math.sin(age / 0.87 * Math.PI) ** 2 * 0.47 * (last?.direction[0] ?? 1) : 0)
  const skin = status && tint[status] ? ink(tint[status]) : undefined
  let residual: TargetHit | undefined
  for (let i=hits.length-1;i>=0;i--) {
    const hit = hits[i]
    if (t-hit.time>=.9) break
    if (hit.time<=t && hit.status!==status && tint[hit.status]) { residual=hit;break }
  }
  const prior = residual && ink(tint[residual.status]!)
  const flicker = status === 'lightning' && age < 0.57 ? (Math.floor(wall * 55) % 3 - 1) * 1.6 : 0
  const pos = (u: number, v: number): Point => {
    const squashed = v * (1 - Math.min(0.28,clamp(spring.squash / 5)))
    const offset = status === 'shadow' && age < 0.62 ? Math.sin(Math.round(v) * 2 + wall * 38) * 3 * (1 - age / 0.62) : 0
    return [xBase + u + lean * -v + flicker + offset, squashed - airtime]
  }
  const tone = ([r,g,b,a]: RGBA) => {
    const wash = Math.max(0, 1 - age / 1.1) * 0.65
    const retained = residual ? Math.max(0,.35*(1-(t-residual.time)/.9)) : 0
    return [r + ((skin?.[0] ?? r) - r) * wash + ((prior?.[0] ?? r)-r)*retained + flash * 90,
      g + ((skin?.[1] ?? g) - g) * wash + ((prior?.[1] ?? g)-g)*retained + flash * 90,
      b + ((skin?.[2] ?? b) - b) * wash + ((prior?.[2] ?? b)-b)*retained + flash * 80,a] as const
  }
  const dark = '#1b1b2b', base = definition.color
  const line = (a: Point, b: Point, width: number, color: string) => stroke(p,pos(...a),pos(...b),width,color,opacity)
  const face = (color: string, ...points: Point[]) => poly(p,points.map(point => pos(...point)),color,opacity)
  const stone = (u: number, v: number, rx: number, ry: number, color: string, light: string) => {
    face(dark,[u-rx,v+ry*0.45],[u-rx*0.8,v-ry*0.72],[u+rx*0.22,v-ry],[u+rx,v-ry*0.34],[u+rx*0.9,v+ry*0.67],[u-rx*0.32,v+ry])
    face(color,[u-rx+1,v+ry*0.4],[u-rx*0.7,v-ry*0.66],[u+rx*0.21,v-ry+1],[u+rx-1,v-ry*0.31],[u+rx*0.74,v+ry*0.56],[u-rx*0.31,v+ry-1])
    face(light,[u-rx+1,v+ry*0.2],[u-rx*0.7,v-ry*0.66],[u+rx*0.16,v-ry+1],[u+rx*0.39,v-ry*0.47],[u-rx*0.42,v-ry*0.24])
  }
  switch (id) {
    case 'wood': {
      const wrapped = new class extends Painter {
        override plot(x: number,y: number,color: RGBA,alpha = 1) {
          const above = y < -7
          const disturbance = above && status === 'shadow' && age < .62 ? Math.sin(y*2+wall*38)*3*(1-age/.62) : 0
          const coated = above && skin ? tone(color) : color
          p.plot(x+Math.round(disturbance+(above ? flicker : 0)),y-Math.round(above ? airtime : 0),
            [coated[0],coated[1],coated[2],color[3]],alpha)
        }
      }(p.raster,p.origin)
      drawTrainingDummy(wrapped, x, t, hits, opacity)
      break
    }
    case 'armor': {
      line([0,-3],[0,-39],3,dark)
      stone(0,-3,15,3, '#54404b','#92716c')
      stone(0,-25,12,12,base,'#c7c8c0')
      stone(0,-40,6,6, '#667e96','#bbcbd1')
      line([-4,-40],[4,-40],0.9,'#292236')
      line([2,-40],[4,-40],0.54,'#ecad81')
      for (const n of [-1,1]) {
        stone(n*12,-28,6,4, '#616c88','#c5c6c8')
        stone(n*15,-21+spring.loose*n*2,4,6,base,'#a8b7ba')
      }
      const shielding = tuning?.stance==='blocking' || age < .44 && weight < 1.2
      stone(-12,-19 - (shielding ? (tuning?.stance==='blocking' ? 8 : (1-age/.44)*8) : 0),8,10,'#4e586e','#c5aa7d')
      if (weight > 1.2 && age < 1) {
        line([-6,-32],[-3,-27],0.55,dark); line([-3,-27],[-7,-23],0.55,dark)
      }
      break
    }
    case 'skeleton': {
      for (const n of [-1,1]) {
        line([5*n,-19],[8*n,-10],1.7,dark)
        line([8*n,-10],[9*n,-2],1.6,dark)
        line([5*n,-19],[8*n,-10],0.78,base)
        line([8*n,-10],[9*n,-2],0.68,base)
        line([5*n,-3],[11*n,-2],1.1,base)
        line([7*n,-31],[12*n,-24],1.6,dark)
        line([12*n,-24],[13*n,-16+spring.loose*2],0.9,base)
        line([7*n,-31],[12*n,-24],0.7,base)
      }
      line([0,-17],[0,-37],2.2,dark)
      line([0,-18],[0,-36],0.82,base)
      for (let i=0;i<4;i++) {
        line([-7+i*0.7,-32+i*3],[7-i*0.7,-30+i*3],1,dark)
        line([-7+i*0.7,-33+i*3],[7-i*0.7,-31+i*3],0.62,base)
      }
      stone(0,-39,6,5,base,'#fbedd0')
      line([-3,-39],[-2,-39],1.04,dark); line([2,-39],[3,-39],1.04,dark)
      line([-1,-36],[1,-36],0.51,dark)
      break
    }
    case 'golem': {
      for (const n of [-1,1]) {
        stone(n*9,-11,7,10,'#657c77','#9eac90')
        stone(n*11,-3,9,4,base,'#a7ad96')
        stone(n*16,-31,10,9,'#627a74','#9ca892')
        stone(n*19,-19+spring.loose,8,7,base,'#a8b3a5')
      }
      stone(0,-31,13,16,base,'#b3bea4')
      stone(-1,-45,10,8,'#71867b','#bdc8ab')
      line([-7,-45],[5,-46],1.3,dark); line([-3,-45],[3,-45],0.7,'#e6b968')
      line([4,-35],[0,-29],0.77,dark); line([0,-29],[4,-23],0.68,dark)
      break
    }
    case 'shade': {
      const f = Math.sin(wall*6) * 3
      face(dark,[-14,0],[-10,-13],[-12,-22],[-7,-38],[-3,-47],[5,-46],[9,-37],[13,-29],[10,-10],[15,1],[5,-3],[1,1],[-5+f,-4])
      face(base,[-11,-10],[-5,-31],[-3,-44],[2,-46],[-1,-37],[7,-31],[4,-20],[7,-5],[1,-12],[-3,-5],[-5,-17])
      for (const n of [-1,1]) {
        line([n*7,-31],[n*(17+f),-22],2.25,dark)
        line([n*14,-25],[n*(20+f),-18],0.63,base)
        line([n*2,-36],[n*4,-36],0.57,'#ffb3d5')
      }
      break
    }
    case 'slime': {
      const f = Math.sin(wall*7)*2 + spring.squash*3
      face(dark,[-20,0],[-23,-6],[-15,-17+f],[-9,-23+f],[7,-25+f],[16,-18+f],[23,-7],[20,0])
      face(base,[-20,-1],[-21,-6],[-13,-17+f],[-7,-21+f],[7,-23+f],[15,-17+f],[21,-7],[18,-2])
      face('#8acc97',[-15,-10],[-12,-16+f],[-5,-20+f],[7,-21+f],[10,-18+f],[-4,-15+f])
      face('#35726c',[-17,-3],[-9,-7],[7,-6],[15,-9],[19,-5],[14,-3])
      for (const n of [-1,1]) line([n*5,-13+f],[n*5+1,-11+f],1.05,dark)
      break
    }
    case 'construct': {
      const hover = Math.sin(wall*4)*2
      stone(0,-5,9,3,'#635a8d','#b6a5d9')
      stone(0,-29+hover,13,17,base,'#ead0ff')
      stone(0,-31+hover,6,9,'#5c408c','#fedaff')
      for (const n of [-1,1]) {
        stone(n*(15+hover),-29,5,7,'#63558a','#bcb7ec')
        stone(n*9,-44-hover,4,6,'#ad83ce','#e8caff')
      }
      const [px,py] = pos(0,-28+hover)
      p.glow(px,py,13,15,[117,95,220],opacity*.26)
      break
    }
  }
  const statusDuration = 1.22*(status==='fire' ? tuning?.burn ?? 1 : status==='ice' ? tuning?.freeze ?? 1 : 1)
  if (last && age < statusDuration) {
    const f = opacity * (1-age/statusDuration), b = last.at[1]
    if (skin || flash > 0) {
      const [px,py] = pos(0,b)
      p.ellipse(px,py,id === 'slime' ? 12 : 7,7,(px,py,d) => {
        if (d < 0.36 || ((px+py)&1) === 0) p.plot(px,py,tone(skin ?? ink('#ffe7b5')),f * (flash*0.38 + (skin ? 0.18 : 0)))
      })
    }
    for (let i=0;i<7;i++) {
      const a = i*2.399 + wall*4, up = (wall*21 + i*7)%27
      const u = Math.sin(a)*(6+up*0.27)
      if (status === 'fire') {
        line([u,b-up],[u+Math.sin(a),b-up-3],0.64,i%2 ? '#f19455':'#f9d782')
      } else if (status === 'poison') {
        const [px,py]=pos(u,b-up)
        p.ellipse(px,py,2.1,2.6,(x,y,d) => { if (d > 0.32) p.plot(x,y,ink('#a3bf62'),f) })
      } else if (status === 'ice') {
        const v = b + Math.cos(i*4)*12
        face(i%2 ? '#a7e6ea' : '#5aadd0',[u-3,v],[u,v-7*f],[u+2,v],[u,v+2])
      } else if (status === 'lightning' && (i+Math.floor(wall*25))%4 === 0) {
        line([u,b-9],[u+6,b-4],0.6,'#9badeb'); line([u+6,b-4],[u+2,b],0.6,'#dfeaff')
      }
    }
  }
  drawTargetReadout(p,x,xBase,definition.height,t,hits,last,age,opacity,health,damage,tuning,damageBefore)
}

export function drawTargetReadout(p: Painter, x: number, xBase: number, height: number, t: number, hits: readonly TargetHit[],
  last: TargetHit | undefined, age: number, opacity: number, health: boolean, damage: boolean, tuning?: TargetTuning, damageBefore=0) {
  if (health) {
    const hp = clamp(1 - hits.filter(hit => hit.time<=t).reduce((sum, hit) => sum+hit.damage,damageBefore) / (tuning?.health ?? targetTuning.health))
    const y = -height-9
    stroke(p,[x-15,y],[x+15,y],2.2,'#242036',opacity)
    if (hp > 0) stroke(p,[x-14,y],[x-14+28*hp,y],0.7,hp < 0.35 ? '#dd7863' : '#9acf8d',opacity)
  }
  if (damage && last && age < 0.58) {
    const value = String(last.damage)
    for (const [i,c] of [...value].entries()) for (let y=0;y<5;y++) for (let u=0;u<3;u++) {
      if (Number(digitRows[Number(c)][y]) & (4>>u)) p.plot(Math.round(xBase+i*4+u-2), Math.round(-height-15-age*22+y), ink('#fff1bd'), opacity * (1-age/0.58))
    }
  }
}
