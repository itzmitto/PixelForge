import { ink, seeded } from '../engine/painter.ts'
import type { Painter } from '../engine/painter.ts'
import type { Point } from '../engine/pixels.ts'
import type { Hitstop } from '../engine/combat.ts'
import { clamp } from '../engine/shapes.ts'
import { poly, stroke } from './combat-actor.ts'

const reactions = {
  poison: { recoil: 0.14, slide: 1, speed: 21, frequency: 19, damping: 9, straw: 5, wood: 1, tint: '#b4d678' },
  wind: { recoil: 0.31, slide: 14, speed: 39, frequency: 15, damping: 4, straw: 12, wood: 2, tint: '#d4e7d9' },
  earth: { recoil: 0.42, slide: 8, speed: 51, frequency: 12, damping: 5, straw: 15, wood: 6, tint: '#f0ce99' },
  arrow: { recoil: 0.13, slide: 1, speed: 25, frequency: 25, damping: 9, straw: 8, wood: 1, tint: '#fff2ce' },
  blade: { recoil: 0.26, slide: 2, speed: 46, frequency: 18, damping: 7, straw: 13, wood: 4, tint: '#fff2ce' },
  blunt: { recoil: 0.40, slide: 9, speed: 59, frequency: 13, damping: 5, straw: 17, wood: 7, tint: '#fff0d6' },
  frost: { recoil: 0.23, slide: 3, speed: 36, frequency: 12, damping: 9, straw: 9, wood: 3, tint: '#bdf4ff' },
  fire: { recoil: 0.33, slide: 5, speed: 49, frequency: 16, damping: 6, straw: 14, wood: 4, tint: '#ffac62' },
  shock: { recoil: 0.21, slide: 1, speed: 47, frequency: 39, damping: 8, straw: 10, wood: 2, tint: '#9deaff' },
  arcane: { recoil: 0.32, slide: 4, speed: 41, frequency: 19, damping: 6, straw: 13, wood: 3, tint: '#cab7ff' },
  shadow: { recoil: 0.28, slide: 2, speed: 32, frequency: 17, damping: 6, straw: 10, wood: 3, tint: '#cda3ef' },
  holy: { recoil: 0.30, slide: 4, speed: 42, frequency: 16, damping: 6, straw: 12, wood: 3, tint: '#fff2ad' },
} as const

export interface Contact extends Hitstop {
  at: Point
  direction: Point
  power: number
  kind: keyof typeof reactions
  ground?: boolean
  stiffness?: number
  recovery?: number
  damping?: number
}

export function sampleDummy(time: number, contacts: readonly Contact[]) {
  let lean = 0, slide = 0, squash = 0, twist = 0, loose = 0, flash = 0
  let tint: string = '#fff2ce'
  for (const hit of contacts) {
    const age = (time - hit.time)*(hit.recovery ?? 1)
    if (age < 0 || age > 1.65) continue
    const { recoil, frequency, damping, slide: travel } = reactions[hit.kind]
    const spring = Math.exp(-age * damping*(hit.damping ?? 1)) * Math.sin(age * frequency*(hit.stiffness ?? 1))
    const [dx, dy] = hit.direction
    const height = clamp(-hit.at[1] / 30)
    lean += dx * spring * recoil * hit.power * (0.50 + height * 0.72) * 2.2
    if (hit.power > 1.24 && (hit.kind === 'blunt' || hit.kind === 'earth') && age < 1.08) {
      lean += dx * Math.sin(age / 1.08 * Math.PI) ** 2 * Math.min(0.54, (hit.power-1.08)*0.4)
    }
    slide += dx * travel * hit.power * (1 - Math.exp(-age * 21)) * Math.exp(-age * 3.8)
    squash += (0.21 + Math.max(0, dy) * 0.64 + (hit.ground ? 0.56 : 0)) * hit.power * Math.exp(-age * 22)
    loose += Math.exp(-age * damping * 0.82) * Math.sin(age * frequency - 0.38) * hit.power
    twist += dx * Math.exp(-age * 7) * Math.sin(age * 19) * hit.power
    const pulse = Math.max(0, 1 - age / (hit.kind === 'shock' ? 0.15 : 0.09)) ** 2 * Math.min(1, hit.power)
    if (pulse > flash) {
      flash = pulse
      tint = reactions[hit.kind].tint
    }
  }
  return { lean: Math.max(-0.65, Math.min(0.65, lean)), slide, squash, twist, loose, flash, tint }
}

const woodDark = '#3e2630', wood = '#865137', edge = '#c18b53', endgrain = '#e0aa63'
const dark = '#211b26', linen = '#caa065', flax = '#efcc83', shadow = '#94633e'
const hide = '#6e382e', leather = '#9b5736', rim = '#554a46', iron = '#838884', gleam = '#c7b9a2'
const red = '#a53636', redLight = '#dc6250', redDark = '#742833'

const texture = seeded(17411)
const grain = Array.from({ length: 28 }, () => [texture(), texture(), texture()] as const)
const seeds = seeded(197413)
const chips = Array.from({ length: 35 }, () => ({
  x: seeds(), y: seeds(), speed: seeds(), life: seeds(), spin: seeds(), delay: seeds(),
}))

export function drawTargetShadow(p: Painter, x: number, opacity: number) {
  p.ellipse(x, 2, 19, 3.4, (px, py, d) => p.plot(px, py, ink('#171522'), (1 - d) * opacity * 0.64))
}

export function drawTrainingDummy(p: Painter, x: number, time: number, contacts: readonly Contact[], opacity: number) {
  if (opacity <= 0) return
  const { lean, slide, squash, twist, loose, flash, tint } = sampleDummy(time, contacts)
  const base = x + slide
  const fixed = (u: number, v: number): Point => [base + u, v]
  const top = (u: number, v: number): Point => {
    const a = lean * clamp((-v - 3) / 22), c = Math.cos(a), s = Math.sin(a)
    const rise = (v + 3) * Math.max(0.83, 1 - squash * 0.11)
    const w = u * (1 - Math.abs(twist) * 0.15) + Math.max(0, -v - 18) * twist * 0.09
    return [base + w * c - rise * s, -3 + w * s + rise * c]
  }
  let at = fixed
  const face = (points: readonly Point[], color: string, a = 1) => poly(p, points.map(([u, v]) => at(u, v)), color, opacity * a)
  const line = (a: Point, b: Point, width: number, color: string, alpha = 1) =>
    stroke(p, at(...a), at(...b), width, color, opacity * alpha)

  face([[-18,-2],[-13,-6],[-4,-7],[3,-7],[11,-6],[17,-3],[17,0],[12,2],[-17,2]], dark)
  face([[-17,-2],[-12,-5],[2,-5],[10,-4],[15,-2],[11,0],[-13,0]], edge)
  face([[-17,-2],[-12,-1],[11,-1],[15,-2],[15,0],[11,1],[-16,1]], wood)
  face([[-13,-4],[-8,-5],[-3,-5],[-7,-1],[-13,0]], endgrain)
  face([[4,-6],[8,-6],[13,-3],[9,-1],[5,-2]], woodDark)
  line([-14,-2],[-5,-2],0.5,wood)
  line([3,-1],[10,-2],0.5,endgrain)
  line([-7,-1],[-3,-5],1,rim)
  line([8,-3],[9,-2],0.7,iron)

  at = top
  line([0,-3],[0,-36],3.7,dark)
  line([-0.5,-4],[-0.5,-34],2.65,wood)
  line([-1.85,-6],[-1.85,-34],0.62,edge)
  line([0.9,-7],[0.9,-18],0.54,woodDark)
  for (const h of [-6,-10,-15]) {
    line([-3,h],[3,h],1,rim)
    line([-2,h-0.7],[1,h-0.7],0.55,iron)
  }

  const arm = (side: number) => {
    const n = loose * side * 4
    line([side*8,-29],[side*17,-28+n],3.1,dark)
    line([side*8,-29],[side*16,-28+n],2.2,wood)
    line([side*10,-30],[side*16,-29+n],0.55,edge)
    line([side*15,-28+n],[side*15.3,-22+n*1.35],2.4,woodDark)
    line([side*15,-26+n],[side*15.4,-21+n*1.35],1.3,wood)
    line([side*15,-28+n],[side*17,-26+n],0.8,iron)
    line([side*15,-22+n*1.35],[side*18,-21+n*1.35],0.6,flax)
  }
  arm(1)
  arm(-1)

  face([[-10,-33],[-5,-36],[5,-35],[11,-32],[13,-27],[10,-19],[6,-14],[-7,-14],[-11,-18],[-13,-25]], dark)
  face([[-10,-32],[-4,-35],[5,-34],[10,-31],[11,-26],[9,-19],[6,-15],[-7,-15],[-10,-19],[-12,-25]], linen)
  face([[-10,-32],[-4,-34],[0,-34],[-5,-29],[-8,-23],[-7,-17],[-10,-20],[-11,-26]], flax)
  face([[6,-33],[10,-31],[11,-26],[9,-19],[6,-15],[-3,-15],[3,-19],[7,-24]], shadow)
  for (const [u, v, size] of grain) {
    const tx = -8.5 + u * 17, ty = -32 + v * 16
    if (Math.hypot((tx + 0.4) / 10.1, (ty + 25) / 9.2) > 0.96) continue
    line([tx,ty],[tx + 1 + size,ty + (u - 0.57)*2],0.52, u > 0.45 ? flax : shadow,0.8)
  }
  for (const side of [-1,1]) {
    face([[side*7,-34],[side*11,-32],[side*13,-27],[side*11,-23],[side*8,-26],[side*6,-30]], woodDark)
    face([[side*7,-33],[side*10,-31],[side*12,-27],[side*11,-25],[side*8,-27],[side*7,-30]], side < 0 ? leather : hide)
    line([side*8,-32],[side*11,-27],0.55,side < 0 ? edge : leather)
    line([side*11,-26],[side*11,-26],0.75,gleam)
  }
  face([[-9,-19],[-3,-17],[5,-17],[9,-20],[8,-16],[5,-14],[-7,-14]], hide)
  line([-7,-16],[6,-16],0.55,leather)
  for (let i = 0; i < 10; i++) {
    const h = grain[i][1]
    line([-8+i*1.6,-16],[-8.8+i*1.85,-13-h*2],0.52,i % 3 ? flax : shadow)
  }

  for (const hit of contacts) {
    const age = (time - hit.time)*(hit.recovery ?? 1)
    if (age < 0 || age > 0.62) continue
    const stain = (1 - age / 0.62) * Math.min(1, hit.power)
    if (hit.kind === 'fire') {
      face([[-9,-29],[-4,-30],[-5,-25],[-2,-21],[-7,-18],[-10,-23]], '#37222d', stain * 0.65)
      line([-8,-23],[-5,-20],0.57,'#ea8443',stain * 0.8)
    } else if (hit.kind === 'frost') {
      face([[-11,-26],[-8,-31],[-6,-27],[-3,-29],[-4,-22],[-7,-18],[-9,-21]], '#94c9ce', stain * 0.70)
      line([-9,-26],[-7,-21],0.48,'#d7f0e2',stain)
    } else if (hit.kind === 'shock') {
      const spark = stain * Math.max(0, Math.cos(age * 56))
      line([-7,-32],[-3,-27],0.6,'#a5e3ff',spark)
      line([-3,-27],[-7,-24],0.58,'#b9d1ff',spark)
      line([-7,-24],[-4,-19],0.56,'#a5e3ff',spark)
    }
  }

  const center = top(0, -25)
  const radius = 7.6 * (1 - Math.abs(twist) * 0.20)
  p.ellipse(...center, radius, 6.55, (px, py, d) => {
    const color = d < 0.105 ? redDark : d > 0.54 ? (px < center[0] - 1 ? redLight : red) : flax
    p.plot(px, py, ink(color), opacity * (d < 0.9 ? 0.96 : 0.76))
    if (flash > 0) p.plot(px, py, ink(tint), opacity * flash * (1 - d) * 0.84)
  })

  face([[-5,-43],[-1,-46],[4,-45],[7,-41],[7,-36],[3,-32],[-4,-33],[-7,-37],[-7,-40]], dark)
  face([[-5,-42],[-1,-45],[3,-44],[6,-41],[6,-36],[2,-33],[-4,-34],[-6,-38]], wood)
  face([[-5,-42],[-2,-44],[1,-44],[0,-37],[-3,-35],[-5,-37]], edge)
  face([[3,-43],[5,-41],[5,-36],[2,-34],[0,-35],[2,-38]], woodDark)
  line([-5,-40],[-2,-39],0.6,woodDark)
  line([-1,-41],[1,-42],0.6,endgrain)
  line([-5,-36],[5,-36.8],1.3,rim)
  line([-5,-37],[3,-37.4],0.55,iron)
  line([-3,-36.5],[-3,-36.5],0.65,gleam)
  for (let i = 0; i < 5; i++) {
    const u = -4 + i * 1.6
    line([u,-34],[u + (i - 2) * 0.55,-31 - i % 2],0.56,i % 3 ? flax : shadow)
  }

  for (const hit of contacts) drawShedMaterial(p, hit, time - hit.time, opacity)
}

function drawShedMaterial(p: Painter, hit: Contact, age: number, opacity: number) {
  if (age <= 0 || age >= 1.14) return
  const { straw, wood: splinters, speed } = reactions[hit.kind]
  const [x, y] = hit.at
  const [dx, dy] = hit.direction
  const dust = hit.ground ? 10 : hit.kind === 'blunt' ? 5 : 0
  for (let i = 0; i < straw + splinters + dust; i++) {
    const s = chips[i], t = age - s.delay * 0.075
    const lifetime = 0.38 + s.life * 0.73
    if (t <= 0 || t >= lifetime) continue
    const isDust = i >= straw + splinters, isWood = i >= straw && !isDust
    const alpha = opacity * (1 - t / lifetime) ** 1.35
    const vx = (dx * (s.speed * 0.64 + 0.15) + (s.x - 0.5) * 1.38) * speed
    const vy = (dy * 9 - 18 - s.y * 42) * (hit.ground ? 0.65 : 1)
    const drag = (1 - Math.exp(-t * 2)) * 0.5
    const px = x + (s.x - 0.5) * 5 + vx * drag
    const py = Math.min(0, (isDust ? 0 : y) + vy * t + (isDust ? 86 : 105) * t * t)
    if (isDust) {
      p.ellipse(px, py - t * 5, 2 + t * 5, 1.5 + t * 3, (X, Y, d) =>
        p.plot(X, Y, ink(s.spin > 0.6 ? '#b79073' : '#775e59'), alpha * (1 - d) * 0.58))
    } else {
      const angle = s.spin * 6.28 + t * (isWood ? 12 : 7)
      const length = (isWood ? 2.9 : 1.55) + s.x * 1.6
      const end: Point = [px + Math.cos(angle) * length, py + Math.sin(angle) * length]
      stroke(p, [px,py], end, isWood ? 0.9 : 0.52, isWood ? woodDark : s.spin > 0.45 ? flax : shadow, alpha)
      if (isWood) stroke(p, [px,py-0.7], end, 0.51, edge, alpha)
    }
  }
}
