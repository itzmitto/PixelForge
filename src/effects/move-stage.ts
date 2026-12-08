import type { AuthoredEffect } from './catalog.ts'
import type { Painter } from '../engine/painter.ts'
import { ink, seeded } from '../engine/painter.ts'
import { actionTime, impactShake, pointMix } from '../engine/combat.ts'
import { mix } from '../engine/shapes.ts'
import { drawCaster, handAt, poly, stroke, poseAt } from './combat-actor.ts'
import type { Pose, PoseKey } from './combat-actor.ts'
import { solveKnight } from './combat-knight-rig.ts'
import { drawWeapon, smooth, sat, fade, pixel, weaponPoint, weaponTrace, weapons } from './combat-weapons.ts'
import type { XY } from './combat-weapons.ts'
import { drawTargetShadow, drawTrainingDummy, sampleDummy } from './training-dummy.ts'
import type { Contact } from './training-dummy.ts'

export const stance: Pose = {
  root: -67, hip: [0,-17], chest: [0,-30], elbow: [8,-23], hand: [13,-24], rear: [-7,-23],
  frontFoot: [9,-2], backFoot: [-8,-2],
}

export function lifted(pose: Pose, height: number): Pose {
  const up = ([x, y]: XY): XY => [x, y - height]
  return { ...pose, hip: up(pose.hip), chest: up(pose.chest), elbow: up(pose.elbow), hand: up(pose.hand),
    rear: up(pose.rear), frontFoot: up(pose.frontFoot), backFoot: up(pose.backFoot) }
}

type MoveKind = 'bow' | 'hammer' | 'spear' | 'shield'
type MoveSpec = Pick<AuthoredEffect,'id'|'name'|'description'|'frames'|'poster'|'palette'|'seed'> & {
  keys: readonly PoseKey[]
  hits: readonly number[]
  stop: number
  kind: MoveKind
}

const targetX = 61
const targetEdge: XY = [53, -25]
const rgb = (color: string): readonly [number, number, number] => {
  const [r, g, b] = ink(color)
  return [r, g, b]
}

function ice(p: Painter, at: XY, angle: number, length: number, width: number, colors: readonly string[], opacity: number) {
  const on = (x: number, y: number) => weaponPoint(at, angle, x, y)
  poly(p, [on(-length*0.52,0),on(-length*0.17,-width),on(length*0.48,0),on(-length*0.13,width)], colors[1], opacity)
  poly(p, [on(-length*0.47,0),on(-length*0.16,-width*0.79),on(length*0.44,0),on(-length*0.09,width*0.3)], colors[3], opacity)
  stroke(p, on(-length*0.21,0), on(length*0.42,0), 0.6, colors[5], opacity)
}

function drawArrow(p: Painter, tip: XY, angle: number, colors: readonly string[], alpha: number, length = 25) {
  const on = (x: number, y: number) => weaponPoint(tip, angle, x * length / 25, y)
  stroke(p, on(-22,0), on(-3,0), 0.85, '#946c48', alpha)
  stroke(p, on(-20,-0.5), on(-3,-0.5), 0.55, colors[4], alpha)
  poly(p, [on(0,0),on(-6,-2.5),on(-5,0),on(-6,2)], colors[5], alpha)
  poly(p, [on(-18,0),on(-22,-3),on(-25,-2),on(-23,0),on(-25,2),on(-21,2)], colors[2], alpha)
}

function bowPose(pose: Pose, amount: number): Pose {
  const [x, y] = handAt(pose)
  const nock: XY = [x - Math.round(pose.root) - 6 - 15 * amount, y]
  return { ...pose, rear: pointMix(pose.rear, nock, smooth(amount * 4)), rearDepth: mix(-4, 3.8, amount) }
}

function hammerPose(pose: Pose, angle: number): Pose {
  const hand = handAt(pose)
  const off = weaponPoint(hand, angle, weapons.hammer.grip)
  return { ...pose, rear: [off[0] - Math.round(pose.root), off[1]], rearDepth: 3.5 }
}

function haloDust(p: Painter, x: number, y: number, t: number, size: number, colors: readonly string[], alpha: number) {
  if (alpha <= 0) return
  p.ellipse(x,y,size,size*0.39,(px,py,d) => {
    const limit = 0.72 + Math.sin(px*1.41 + py*0.92 + t*8)*0.18
    if (d < limit) p.plot(px,py,ink(colors[d < 0.34 ? 2 : 1]),alpha*(1-d))
  })
}

export function makeMove(spec: MoveSpec): AuthoredEffect {
  const { kind } = spec, gear = weapons[kind]
  const rng = seeded(spec.seed)
  const fragments = Array.from({ length: 41 }, () => ({
    side: rng() * 2 - 1, speed: 15 + rng() * 59, life: 0.28 + rng() * 0.53, size: rng(), delay: rng() * 0.075,
  }))
  const duration = spec.frames / 30
  const pose = (t: number) => poseAt(spec.keys, t)
  const hand = (t: number) => handAt(pose(t))
  const last = spec.hits[spec.hits.length - 1]
  const swingStart = last - gear.release
  const angle = (t: number) => -0.93 - 1.59 * smooth((t-0.31)/0.48)
    + 2.54 * smooth((t-swingStart)/gear.release) - 0.88 * smooth((t-1.58)/(0.28+gear.weight*0.095))
  const hammerAt = (t: number) => ({ hand: hand(t), angle: angle(t) })
  const hitHammer = weaponPoint(hand(last), angle(last), ...weapons.hammer.reach)
  const contacts: Contact[] = spec.hits.map(time => {
    const at = kind === 'hammer' ? hitHammer : kind === 'shield' ? weaponPoint(hand(time), pose(time).look ?? 0, gear.length - 2) : targetEdge
    return {
      time, at, stop: spec.stop, power: gear.impact,
      direction: kind === 'hammer' ? [0.76, 1] : kind === 'bow' ? [1, 0.36] : [1, 0.08],
      kind: kind === 'bow' ? 'arrow' : kind === 'spear' ? 'frost' : 'blunt',
      ground: kind === 'hammer',
    }
  })
  const spear = (t: number, grip: XY) => {
    const form = smooth((t - 0.25) / 0.63)
    const pitch = -2.52 + 2.6 * smooth((t - 1.18) / 0.29)
    const mid = weaponPoint(grip, pitch, 3 + 10 * form)
    const length = gear.length * form
    return { mid, pitch, length, tip: weaponPoint(mid, pitch, length * 0.48) }
  }
  const shots = contacts.map(hit => {
    const release = hit.time - gear.release
    const grip = hand(release)
    const held = spear(release, grip)
    const origin = kind === 'spear' ? held.tip : weaponPoint(grip, 0, weapons.bow.length)
    const rise = (hit.at[0] - origin[0]) * Math.tan(held.pitch) - (hit.at[1] - origin[1])
    const path = (u: number): XY => {
      const [x, y] = pointMix(origin, hit.at, u)
      const curve = kind === 'bow' ? -7 * Math.sin(Math.PI * u) : u * (1 - u) * (rise * (1 - u) - 42 * u)
      return [x, y + curve]
    }
    return { hit, release, path, pitch: held.pitch }
  })

  return {
    id: spec.id, name: spec.name, description: spec.description, category: 'Moves',
    tags: ['Character Effects','Impacts',gear.trajectory === 'shot' || gear.trajectory === 'thrust' ? 'Projectiles' : 'Melee'],
    size: [256,160], origin: [128,119], span: 2, frames: spec.frames, poster: spec.poster, seed: spec.seed,
    palette: spec.palette, loop: false, characters: true,
    cameraShake: phase => impactShake(phase * duration, contacts),
    program: { draw(p, phase, layer, c, _seed, presentation) {
      if (phase >= (spec.frames - 1) / spec.frames) return
      const elapsed = phase * duration, t = actionTime(elapsed, contacts)
      const opacity = smooth(elapsed / 0.15) * fade(elapsed, duration - 0.56, duration - 0.04)
      const current = pose(t), held = handAt(current)
      const charge = kind === 'shield' ? smooth((t - 0.55) / 0.25) * fade(t, last, last + 0.18) : 0
      const show = presentation.characters === true
      if (layer === 'back') {
        if (show) {
          drawTargetShadow(p, targetX + sampleDummy(t, contacts).slide, opacity)
          const feet = (current.frontFoot[1] + current.backFoot[1]) / 2
          drawTargetShadow(p, current.root, opacity * (1 - sat(-feet / 44)))
        }
        if (charge > 0) p.glow(...held, gear.width + 3, gear.width + 4, rgb(c[3]), charge * opacity * 0.22)
        for (const { time, at, power, ground } of contacts) {
          const age = t - time
          if (age < 0 || age > 0.62) continue
          p.glow(...at, 18 + power * 5, ground ? 12 : 21, rgb(c[3]), opacity * (1 - age / 0.62) ** 3 * power * 0.54)
          if (ground) for (let i = 0; i < 7; i++) {
            const u = (age - i*0.027) / 0.5
            if (u > 0 && u < 1) haloDust(p, at[0] - 25 + i*9 + u*6, -2 - u*12, t, 4+u*9, c, opacity * Math.sin(Math.PI*u) * 0.6)
          }
        }
        return
      }

      if (show) {
        drawTrainingDummy(p, targetX, t, contacts, opacity)
        if (kind === 'bow') {
          const pull = shots.reduce((v, { release }) => Math.max(v,
            smooth((t - release + 0.37) / 0.31) * fade(t, release, release + 0.055)), 0)
          const nocked = shots.some(({ release }) => t >= release - 0.37 && t < release)
          const draw = bowPose(current, pull)
          const off = solveKnight(draw).arms[1].end
          const nock: XY = pull > 0.06 ? [Math.round(draw.root) + off[0], off[1]] : [held[0] - 6, held[1]]
          drawCaster(p, draw, t, opacity, weapon => {
            stroke(weapon, [held[0]-7,held[1]-16], nock, 0.56, '#c9c4a4', opacity)
            stroke(weapon, nock, [held[0]-7,held[1]+16], 0.56, '#c9c4a4', opacity)
            drawWeapon(weapon, 'bow', held, 0, opacity)
            if (pull > 0.07 && nocked) {
              const x = held[0] + weapons.bow.length, y = held[1]
              drawArrow(weapon, [x, y], Math.atan2(y - nock[1], x - nock[0]), c, opacity, Math.hypot(x - nock[0], y - nock[1]))
            }
          })
        } else if (kind === 'hammer') {
          const pitch = angle(t)
          drawCaster(p, hammerPose(current, pitch), t, opacity, weapon => drawWeapon(weapon, 'hammer', held, pitch, opacity))
        } else if (kind === 'shield') {
          drawCaster(p, current, t, opacity, weapon => drawWeapon(weapon, 'shield', held, current.look ?? 0, opacity))
        } else drawCaster(p, current, t, opacity)
      }

      if (kind === 'bow' || kind === 'spear') {
        for (const { release, path, pitch } of shots) {
          const u = (t - release) / gear.release
          if (u >= 0 && u <= 1) {
            const tip = path(u), from = path(Math.max(0, u - 0.054)), to = path(Math.min(1, u + 0.045))
            const tangent = Math.atan2(to[1] - from[1], to[0] - from[0])
            const heading = kind === 'spear' ? mix(pitch, tangent, smooth(u / 0.12)) : tangent
            if (kind === 'bow') {
              stroke(p, path(Math.max(0,u-0.22)), tip, 0.65, c[3], opacity * 0.67)
              drawArrow(p, tip, heading, c, opacity)
            } else {
              for (let i = 7; i > 0; i--) {
                const v = u - i * 0.041
                if (v >= 0) ice(p, path(v), heading, 15-i*1.2, 2.5-i*0.2, c, opacity*(1-i/8)*0.74)
              }
              const mid = weaponPoint(tip, heading, -gear.length * 0.48)
              ice(p, mid, heading, gear.length, 5, c, opacity)
              p.glow(...mid, 20, 10, rgb(c[3]), opacity * 0.32)
            }
          }
        }
        if (kind === 'spear' && t < shots[0].release && t > 0.25) {
          const { mid, pitch, length } = spear(t, held)
          const form = length / gear.length
          ice(p, mid, pitch, length, 4.7*form, c, opacity)
          p.glow(...mid, 16, 13, rgb(c[3]), opacity*form*0.36)
        }
      } else if (kind === 'hammer') {
        weaponTrace(p, hammerAt, t, swingStart, last, weapons.hammer.reach, c, opacity, 0.23)
        for (let j = 0; j < 8; j++) {
          const u = (t-last-j*0.026)/0.59
          if (u <= 0 || u >= 1) continue
          const x = hitHammer[0] - 33 + j*9, h = (6 + j%3*5) * Math.sin(Math.PI*u) * (1-j*0.048)
          const f = opacity * (1-u), y = hitHammer[1]
          stroke(p,[x-9,y+1],[x-3,y-1],0.64,c[0],f)
          poly(p, [[x-7,y],[x-6,y-h*0.52],[x-1,y-h],[x+5,y-h*0.63],[x+8,y]], c[1], f)
          poly(p, [[x-6,y-h*0.52],[x-1,y-h],[x+5,y-h*0.63],[x-2,y-h*0.3]], c[3], f)
          stroke(p,[x-7,y+1],[x+8,y+1.5],0.55,c[4],f*0.75)
        }
      } else if (charge > 0) {
        for (let j = 0; j < 9; j++) {
          const y = held[1] - 16 + j*4, x = held[0] + 14 - Math.abs(j - 4)*1.8
          const length = (8 + j%3*8) * (0.25 + 0.75 * smooth((t-0.74)/0.53))
          stroke(p, [x-length,y+1], [x,y], 0.62, c[j%3+2], opacity * charge * (0.42+j%3*0.15))
        }
      }

      for (const hit of contacts) {
        const age = t-hit.time
        if (age < 0 || age >= 0.92) continue
        const [x,y] = hit.at
        const flash = opacity * (1-sat(age/(kind === 'bow' ? 0.10 : 0.16))) ** 2
        if (flash > 0) {
          const reach = 6 + hit.power * 9
          p.glow(x,y,reach+5,reach-2,rgb(c[4]),flash*0.74)
          poly(p, [[x-reach,y+1],[x-3,y-2],[x+2,y-reach*0.48],[x+4,y-2],[x+reach,y-1],[x+5,y+2],[x-1,y+5]], c[4], flash)
          stroke(p,[x-5,y],[x+7,y-1],0.73,c[5],flash)
        }
        if (kind === 'hammer' || kind === 'shield') {
          const q = age/0.43
          if (q < 1) for (let i = 0; i < 7; i++) {
            const d = (i-3)*4, x0 = x + (5+q*23)*(kind === 'hammer' ? Math.sign(d) : 1)
            const y0 = y + d*(0.14+q*0.66)
            stroke(p,[x0-4-q*6,y0+1],[x0,y0],0.61,c[3],opacity*(1-q)**2*0.72)
          }
        }
        const count = kind === 'bow' ? 19 : kind === 'shield' ? 32 : fragments.length
        for (let i = 0; i < count; i++) {
          const f = fragments[i], z = age-f.delay
          if (z <= 0 || z >= f.life) continue
          const vx = (f.side + (kind === 'shield' ? 0.5 : 0.24)) * f.speed * 0.69, vy = -f.speed
          const px = x + vx*z, py = Math.min(1, y + vy*z + 67*z*z), a = opacity*(1-z/f.life)**1.37
          if (kind === 'spear' && f.size > 0.55) ice(p, [px,py], f.side*5+z*6, 8-z*5, 1.8-z, c, a)
          else stroke(p,[px-vx*0.025,py-1],[px,py],f.size > 0.84 ? 1 : 0.55,c[f.size > 0.62 ? 4 : 2],a)
          if (f.size > 0.91) pixel(p,px,py,c[5],a)
        }
      }
    } },
  }
}
