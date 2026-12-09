import { Painter, ink } from '../engine/painter.ts'
import type { RGB, RGBA } from '../engine/painter.ts'
import { add3, link, solveLimb, sub3, yaw } from '../engine/combat.ts'
import type { Vec3 } from '../engine/combat.ts'
import { clamp, mix } from '../engine/shapes.ts'
import type { Armor } from '../characters/knights.ts'
import type { Pose } from './combat-actor.ts'

const palettes = {
  steel: ['#263144', '#3d5365', '#648394', '#a8c0c6', '#e6ebe1'],
  soot: ['#202332', '#343749', '#4c4e60', '#667182', '#a1afb1'],
  leather: ['#2b2026', '#513236', '#764838', '#a3654b', '#ce9570'],
  cloth: ['#142e3d', '#184953', '#23636a', '#3b8280', '#6eb19b'],
  brass: ['#422c29', '#704636', '#ac7546', '#e3b46c', '#ffe4a0'],
  helm: ['#263144', '#405467', '#6c8797', '#abc0c5', '#f4eee0'],
  plate: ['#263144', '#405467', '#648394', '#a5bcbc', '#e8ecdf'],
  boot: ['#202737', '#3b475a', '#576c7b', '#869fa9', '#bed2cf'],
} as const
type Material = keyof typeof palettes
const tones = new Map(Object.entries(palettes).map(([m, colors]) => [m, colors.map(ink)]))
const armorTones = new WeakMap<Armor, { metal: RGBA[]; cloth: RGBA[] }>()
const outline = ink('#131822'), seam = ink('#273447'), visor = ink('#172532')
const eye = ink('#9befe0'), rivet = ink('#d9ad62'), vent = ink('#263644')
const torsoLength = 13
const thigh = 9.5, shin = 9.5, upper = 10.1, forearm = 10.3
const local = (v: readonly [number, number], z = 0): Vec3 => [v[0], v[1], z]

function skeleton(pose: Pose) {
  const lean = pose.chest[0] - pose.hip[0]
  const turn = 0.47 + (pose.turn ?? 0) - Math.max(-0.3, Math.min(0.35, (pose.hand[0] - 12) * 0.026))
  const hipTurn = 0.36 + (pose.hipTurn ?? 0) - lean * 0.016
  const pelvis: [number, number, number] = [pose.hip[0], pose.hip[1], 0]
  const sides = [1, -1] as const
  const ankles = [local(pose.frontFoot, 3.8), local(pose.backFoot, -3.8)]
  const sockets = sides.map(side => yaw([0, 0.35, side * 3.9], hipTurn))
  ankles.forEach((ankle, i) => {
    const offset = sockets[i]
    const horizontal = Math.hypot(pelvis[0] + offset[0] - ankle[0], offset[2] - ankle[2])
    if (horizontal < thigh + shin - 0.35) {
      const rise = Math.sqrt((thigh + shin - 0.35) ** 2 - horizontal ** 2)
      pelvis[1] = Math.max(pelvis[1], ankle[1] - rise - offset[1])
    }
  })
  const chest = link(pelvis, [pelvis[0] + lean, pelvis[1] + pose.chest[1] - pose.hip[1], 0], torsoLength)
  const spine = link(pelvis, chest, 5)
  const tilt = Math.atan2(chest[0] - pelvis[0], pelvis[1] - chest[1])
  const neck = add3(chest, [Math.sin(tilt) * 4, -4.5, 0])
  const nod = tilt * 0.3 + (pose.look ?? 0)
  const head = add3(neck, [Math.sin(nod) * 4, -4.9, 0.25])
  const shoulders = sides.map(side => add3(chest, yaw([-0.65, -0.8, side * 5.7], turn)))
  const hands = [local(pose.hand, 4.8), local(pose.rear, pose.rearDepth ?? -4)]
  const arms = sides.map((side, i) => {
    const shoulder = shoulders[i]
    const pole = i === 0 ? sub3(local(pose.elbow, 7.4), shoulder) : yaw([-2.4, 5, side * 3.7], turn)
    return solveLimb(shoulder, hands[i], pole, upper, forearm)
  })
  const legs = sockets.map((socket, i) => solveLimb(add3(pelvis, socket), ankles[i], yaw([6, 1, sides[i] * 2], hipTurn), thigh, shin))
  const feet = legs.map(leg => add3(leg.end, yaw([1.5, 0.15, 0], hipTurn)))
  const cape = add3(chest, [-4.3, -3.6, -6.9])
  const roll = pose.roll ?? 0
  const rotate = (joint: Vec3): Vec3 => {
    const x = joint[0] - pelvis[0], y = joint[1] - pelvis[1]
    return [pelvis[0] + x * Math.cos(roll) - y * Math.sin(roll), pelvis[1] + x * Math.sin(roll) + y * Math.cos(roll), joint[2]]
  }
  const limbs = (limbs: typeof arms) => limbs.map(limb => ({
    start: rotate(limb.start), joint: rotate(limb.joint), end: rotate(limb.end),
  }))
  const finalArms = roll ? limbs(arms) : arms
  return {
    root: Math.round(pose.root), pelvis, spine: rotate(spine), chest: rotate(chest), neck: rotate(neck), head: rotate(head),
    arms: finalArms, legs: roll ? limbs(legs) : legs, feet: feet.map(rotate), turn, hipTurn, tilt: tilt + roll, nod: nod + roll, roll,
    sockets: { weapon: finalArms[0].end, shield: finalArms[1].end, cape: rotate(cape) },
  }
}

const rigs = new WeakMap<Pose, ReturnType<typeof skeleton>>()
export function solveKnight(pose: Pose) {
  let rig = rigs.get(pose)
  if (!rig) {
    rig = skeleton(pose)
    rigs.set(pose, rig)
  }
  return rig
}

type Part = {
  center: Vec3; rx: number; ry: number; radiusZ: number; c: number; s: number
  depthSlope: number; material: Material; squared: boolean; turn: number
}
let depths = new Float32Array(0)
let colors: (RGBA | undefined)[] = []

class KnightRaster {
  parts: Part[] = []

  volume(center: Vec3, rx: number, ry: number, radiusZ: number, a: number, material: Material, squared = false, turn = 0, depthSlope = 0) {
    this.parts.push({ center, rx, ry, radiusZ, c: Math.cos(a), s: Math.sin(a), material, squared, turn, depthSlope })
  }

  bone(a: Vec3, b: Vec3, width: number, material: Material, extend = 0.7) {
    const dx = b[0] - a[0], dy = b[1] - a[1]
    this.volume([mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5), mix(a[2], b[2], 0.5)],
      Math.max(1, Math.hypot(dx, dy) / 2 + extend), width, width * 0.88,
      Math.atan2(dy, dx), material, true, 0, (b[2] - a[2]) / 2)
  }

  render(p: Painter, root: number, opacity: number, attachments: readonly { grip: Vec3; draw?: (p: Painter) => void }[], armor?: Armor, body = true) {
    let profile = armor && armorTones.get(armor)
    if (armor && !profile) {
      profile = { metal: armor.metal.map(ink), cloth: armor.cloth.map(ink) }
      armorTones.set(armor, profile)
    }
    const bounds = this.parts.map(({ center: [x, y], c, s, rx, ry }) => {
      const w = Math.abs(c) * rx + Math.abs(s) * ry, h = Math.abs(s) * rx + Math.abs(c) * ry
      return [Math.ceil(x - w), Math.ceil(y - h), Math.floor(x + w), Math.floor(y + h)]
    })
    const left = Math.min(...bounds.map(b => b[0])) - 1, top = Math.min(...bounds.map(b => b[1])) - 1
    const w = Math.max(...bounds.map(b => b[2])) - left + 2, h = Math.max(...bounds.map(b => b[3])) - top + 2
    const length = w * h
    if (depths.length < length) {
      depths = new Float32Array(length)
      colors = new Array(length)
    }
    depths.fill(-Infinity, 0, length)
    colors.fill(undefined, 0, length)
    for (const [i, part] of this.parts.entries()) {
      const { center: [cx, cy, cz], c, s, rx, ry, radiusZ, depthSlope, material, squared, turn } = part
      const customMetal = material === 'plate' || material === 'helm' || material === 'steel' || material === 'boot'
      const palette = (customMetal ? profile?.metal : material === 'cloth' ? profile?.cloth : undefined) ?? tones.get(material)!
      const [x0, y0, x1, y1] = bounds[i]
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry
        const d = squared ? u ** 4 + v ** 4 : u * u + v * v
        if (d > 1) continue
        const nz = Math.sqrt(1 - d), z = cz + nz * radiusZ + u * depthSlope + turn * u * 1.9
        const index = (y - top) * w + x - left
        if (z < depths[index]) continue
        const nx = u * c - v * s, ny = u * s + v * c
        let tone = Math.min(4, Math.floor(clamp(0.23 + (-nx * 0.46 - ny * 0.51 + nz * 0.53) * 0.94) * 5))
        let color: RGBA | undefined
        if (material === 'helm') {
          const face = u + turn * 0.36
          if (v > -0.22 && v < 0.12 && face > -0.24 && d < 0.95) color = visor
          if (v > -0.17 && v < 0.03 && face > 0.32 && face < 0.63) color = armor ? ink(armor.visorLight===0 ? '#172532' : armor.visor) : eye
          if (v > 0.29 && face > 0.36 && d < 0.82 && (y & 1) === 0) color = vent
          if (v < -0.51 && Math.abs(face + 0.22) < 0.43 && d < 0.86) tone = 4
        } else if (material === 'plate') {
          const ridge = u - turn * 0.44
          if (v > 0.39 + Math.abs(ridge) * 0.25) tone = Math.max(0, tone - 1)
          if (Math.abs(ridge + 0.27) < 0.13 && v < 0.48) tone = Math.max(3, tone)
          if (Math.abs(u + 0.60) < 0.12 && Math.abs(v + 0.32) < 0.16) color = rivet
        } else if (material === 'steel' && squared && v < -0.45 && v > -0.68 && Math.abs(u) < 0.76) {
          tone = Math.min(4, tone + 1)
        } else if (material === 'cloth' && Math.sin(u * 7 + v * 8) > 0.63) {
          tone = Math.max(0, tone - 1)
        } else if (material === 'boot' && u > 0.25 && v < 0) {
          tone = Math.min(4, tone + 1)
        }
        if (armor && material === 'cloth' && tone > 0 && ((x + y) & 3) === 0) tone--
        depths[index] = z
        colors[index] = color ?? palette[tone]
      }
    }
    if (body) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, color = colors[i]
      const overlap = depths[i - 1] > depths[i] + 4.1 || depths[i - w] > depths[i] + 4.1
      if (color) p.plot(left + root + x, top + y, overlap ? seam : color, opacity)
      else if ((x > 0 && colors[i - 1]) || (x + 1 < w && colors[i + 1]) || colors[i - w] || (y + 1 < h && colors[i + w])) {
        p.plot(left + root + x, top + y, outline, opacity)
      }
    }
    for (const { grip, draw } of attachments) draw?.(new class extends Painter {
      override add(x: number, y: number, color: RGB | RGBA, strength: number) {
        p.add(x, y, color, strength)
      }

      override plot(x: number, y: number, color: RGBA, alpha?: number) {
        const i = x - root - left, j = y - top
        if (i < 0 || j < 0 || i >= w || j >= h || depths[j * w + i] <= grip[2] + 0.9) p.plot(x, y, color, alpha)
      }
    }(p.raster, p.origin))
  }
}

export function renderKnight(p: Painter, pose: Pose, time: number, opacity: number, weapon?: (p: Painter) => void, offhand?: (p: Painter) => void, armor?: Armor, body = true) {
  if (opacity <= 0) return
  const { root, pelvis, chest: spine, neck, head, arms, legs, feet, sockets, turn, hipTurn, tilt, nod, roll } = solveKnight(pose)
  const r = new KnightRaster()
  const sail = Math.sin(time * 8) * 1.8 + Math.sin(time * 15) * 0.65
  const momentum = Math.max(-6, Math.min(9, spine[0] - pelvis[0]))
  const capeTop = sockets.cape
  const cape = armor?.cape ?? 1
  const capeMid = add3(pelvis, [-7 - momentum * 0.32, -2, -7.5])
  const hem = add3(pelvis, [-11 - momentum * 0.76, 11 * cape - Math.abs(momentum) * 0.53 + sail, -8.7])
  if (cape) {
    r.bone(capeTop, capeMid, 4.6 * cape, 'cloth', 2)
    r.bone(capeMid, hem, 4.5 * cape, 'cloth', 0.4)
    r.bone(add3(capeTop, [1.6, 0, 0.6]), add3(hem, [2.4, -1, 0.9]), 2.8 * cape, 'cloth')
  }

  for (const [i, leg] of legs.entries()) {
    const material = i === 0 ? 'steel' : 'soot'
    r.bone(leg.start, leg.joint, 2.85, material)
    r.volume(leg.joint, 2.55, 2.4, 2.45, tilt, material, true)
    r.bone(leg.joint, leg.end, 2.05, material)
    r.volume(feet[i], 3.7*(armor?.boots ?? 1), 1.25, 1.95, roll, 'boot', true)
  }
  r.bone(pelvis, spine, 4.2, 'soot')
  r.volume(add3(pelvis, [0, -0.6, 0]), 5.65, 3.65, 4, tilt * 0.38, 'soot', true, hipTurn)
  r.volume(add3(pelvis, [0.2, -1.35, 3]), 5.9, 1.25, 1.75, tilt * 0.4, 'leather', true, hipTurn)
  r.volume(add3(pelvis, [1.1, -1.2, 4.9]), 1.65, 1.15, 0.85, tilt * 0.4, 'brass', true)
  r.volume(add3(spine, [0, 1.55, 0.5]), (5.55 + Math.abs(Math.sin(turn)) * 1.5)*(armor?.chest ?? 1), 6.7, 4.25, tilt, 'plate', true, turn)
  r.bone(spine, neck, 2.8, 'soot')
  r.volume(add3(neck, [-0.25, 1, 1.6]), 4.15, 1.55, 3.5, tilt, 'cloth', true)
  r.volume(add3(head, [0.8, 2.15, 0.55]), 4.9, 3.35, 3.6, nod, 'helm', true, turn * 0.42)
  r.volume(add3(head, [-0.55, -0.7, 0.33]), 5.05, 4.25, 4, nod, 'helm', false, turn * 0.42)
  r.volume(add3(head, [-3.6, -1.2, 3.45]), 1.05, 2.85, 0.75, nod, 'steel', true)
  r.volume(add3(head, [-3.6, 1.25, 3.9]), 0.85, 0.75, 0.68, nod, 'brass')

  const ornament = (a: Vec3, b: Vec3, width: number, material: Material = 'steel') =>
    r.bone(add3(head, a), add3(head, b), width, material, 0)
  switch (armor?.helmet) {
    case 'crest': ornament([-2,-2,-1], [-7,-9,-2], 2.6, 'cloth'); ornament([-6,-8,-2], [-12,-6,-2], 1.8, 'cloth'); break
    case 'crown': for (const x of [-4, 0, 4]) ornament([x,-3,1], [x*1.3,-8,1], 0.9); break
    case 'horns': ornament([-4,-1,2], [-8,-7,2], 1.5); ornament([3,-2,-1], [7,-8,-1], 1.4); break
    case 'halo': ornament([-6,-1,-3], [-5,-6,-3], 1.2, 'brass'); ornament([-5,-6,-3], [4,-7,-3], 1.1, 'brass'); ornament([4,-7,-3], [7,-2,-3], 1.2, 'brass'); break
    case 'spire': ornament([-2,-2,0], [1,-11,0], 1.7); ornament([1,-7,0], [4,-5,0], 1, 'brass'); break
    case 'antlers': for (const side of [-1, 1]) {
      ornament([3*side,-2,-1], [7*side,-8,-1], 0.9, 'leather')
      ornament([6*side,-7,-1], [5*side,-11,-1], 0.75, 'brass')
      ornament([6*side,-7,-1], [9*side,-10,-1], 0.68, 'brass')
    } break
    case 'hood': ornament([-6,2,1], [-5,-3,1], 2, 'cloth'); ornament([-5,-3,0], [1,-8,0], 2.1, 'cloth'); break
  }

  for (const [i, arm] of arms.entries()) {
    const material = i === 0 ? 'steel' : 'soot'
    r.bone(arm.start, arm.joint, 2.5, material)
    r.volume(add3(arm.start, [-0.15, -0.65, 0]), 3.75 * (armor?.shoulder ?? 1), 2.8, 3.35, tilt - 0.31, material, true)
    r.volume(add3(arm.start, [-0.65, 1.25, 1.5]), 2.7, 1.05, 2.2, tilt - 0.32, 'brass', true)
    r.volume(arm.joint, 2.1, 2.05, 1.9, 0, 'soot')
    r.bone(arm.joint, arm.end, 1.98, material)
    r.volume(arm.end, 1.95*(armor?.gauntlets ?? 1), 1.8, 1.95, 0, material, true)
  }
  if (armor?.belt) {
    const [x,y] = pelvis
    p.line([root+x-4,y],[root+x+4,y],armor.belt,1)
  }
  if (armor?.visorLight) p.glow(root+head[0]+2,head[1]+2,4,2,ink(armor.visor),armor.visorLight*.25*opacity)
  r.render(p, root, opacity, [{ grip: arms[1].end, draw: offhand }, { grip: arms[0].end, draw: weapon }], armor, body)
}
