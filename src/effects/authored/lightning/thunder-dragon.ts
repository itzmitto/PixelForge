import type { AuthoredEffect } from '../../catalog.ts'
import { ink, periodic, seeded } from '../../../engine/painter.ts'
import type { Point } from '../../../engine/pixels.ts'
import { clamp, out } from '../../../engine/shapes.ts'

const seed = 752
const rand = seeded(seed)
const sparks = Array.from({ length: 56 }, () => [rand(), rand(), rand()] as const)
const ground: Point = [77, 24]

export default {
  id: 'thunder-dragon', name: 'Thunder Dragon', category: 'Lightning', tags: ['Projectiles', 'Impacts'],
  description: 'A serpentine dragon of lightning races across the frame and discharges into the ground.',
  size: [256, 128], origin: [128, 69], seed, span: 3, frames: 81, poster: 24, loop: false,
  palette: ['#14264d', '#254a9a', '#416de3', '#5cbaff', '#a8efff', '#f4ffff'],
  program: {
    draw(p, phase, layer, c) {
      const t = phase * 2.7
      if (t >= 2.45) return
      const attack = clamp((t - 0.22) / 0.96)
      const release = clamp((t - 0.17) * 8) * clamp((1.28 - t) * 13)
      const headX = -83 + attack * 153
      const headY = -12 + Math.sin(attack * 6.4) * 13 + attack ** 5 * 28
      if (layer === 'back') {
        if (release > 0) p.glow(headX, headY, 37, 26, [42, 127, 255], 0.22 * release)
        if (t < 0.34) p.glow(-91, -15, 25, 16, [70, 120, 255], Math.sin(t / 0.34 * Math.PI) ** 2 * 0.29)
        if (t >= 1.17) p.glow(...ground, 38, 19, [62, 157, 255], (1 - clamp((t - 1.17) * 1.9)) ** 2 * 0.74)
        return
      }
      if (release > 0) {
        const reach = 33 + Math.min(87, 160 * attack)
        const alpha = Math.round(release * 255).toString(16).padStart(2, '0')
        const body = (u: number): Point => [
          headX - u * reach,
          headY + Math.sin(u * 9.4 - attack * 8) * (10 + 13 * u) * Math.sin(u * Math.PI * 0.87) - 7 * u,
        ]
        for (let shade = 0; shade < 4; shade++) {
          const top: Point[] = []
          const bottom: Point[] = []
          for (let j = 0; j <= 38; j++) {
            const u = j / 38
            const [x, y] = body(u)
            const width = (9 - shade * 1.9) * (1 - u) ** 0.72
            const fork = j % 4 === 1 ? 6 * (1 - u) * (1 - shade * 0.28) : 0
            top.push([x, y - width - fork])
            bottom.push([x, y + width + (j % 5 === 2 ? fork : 0)])
          }
          p.polygon([...top, ...bottom.reverse()], c[shade + 1] + alpha)
        }
        for (let j = 1; j <= 12; j++) {
          const u = j / 13
          const [x, y] = body(u)
          const kink = periodic(phase - u * 0.11, 12, seed + j * 41)
          const dir = j % 2 ? 1 : -1
          const gap = (8 + 14 * kink) * (1 - u * 0.7)
          p.line([x, y], [x - 3, y + dir * gap], c[2] + alpha)
          p.line([x - 3, y + dir * gap], [x - 9, y + dir * gap * 1.28], c[3] + alpha)
          if (j % 2 === 0) p.line([x - 3, y + dir * gap], [x + 3, y + dir * gap * 1.12], c[4] + alpha)
        }
        for (const [j, [offset, drift, brightness]] of sparks.slice(0, 25).entries()) {
          const u = (offset + attack * 1.4) % 1
          const [x, y] = body(u)
          const strength = release * Math.sin(Math.PI * u) ** 2 * brightness
          const px = Math.round(x - 3 - drift * 5)
          const py = Math.round(y + (drift - 0.5) * (26 + 9 * brightness))
          p.plot(px, py, ink(c[j % 5 === 0 ? 5 : 3]), strength)
          if (j % 5 === 0) p.glow(px, py, 3, 3, [67, 152, 255], strength * 0.20)
        }
        const at = (x: number, y: number): Point => [headX + x, headY + y]
        p.polygon([at(-18, 8), at(-16, -13), at(-24, -23), at(-8, -17), at(-3, -11), at(4, -15), at(9, -10),
          at(16, -7), at(25, -5), at(26, 0), at(20, 3), at(8, 1), at(16, 8), at(24, 6), at(19, 12), at(9, 15), at(-6, 12)], c[1] + alpha)
        p.polygon([at(-14, 5), at(-10, -11), at(-18, -20), at(-5, -12), at(1, -8), at(7, -11), at(12, -6),
          at(24, -4), at(23, 0), at(15, 2), at(6, -1), at(0, 7), at(-7, 11)], c[3] + alpha)
        p.polygon([at(2, 5), at(9, 6), at(16, 9), at(22, 7), at(17, 11), at(9, 12)], c[3] + alpha)
        p.polygon([at(-3, -7), at(4, -8), at(8, -5), at(1, -3)], c[2] + alpha)
        p.line(at(0, -6), at(6, -6), c[5] + alpha)
        p.line(at(13, -5), at(23, -3), c[4] + alpha)
        p.polygon([at(-14, -8), at(-26, -28), at(-11, -21), at(-6, -12)], c[2] + alpha)
        p.line(at(-24, -26), at(-10, -16), c[4] + alpha)
        p.line(at(9, 2), at(12, 6), c[4] + alpha)
        p.pixel(...at(19, -4), c[1] + alpha, 2)
        p.line(at(-8, -12), at(-19, -20), c[4] + alpha)
        p.line(at(19, -1), at(30, -10), c[3] + alpha)
      }
      const elapsed = t - 1.17
      if (elapsed < 0 || elapsed > 1.04) return
      const flash = clamp(1 - elapsed * 3.9)
      if (flash > 0) {
        const alpha = Math.round(flash * 255).toString(16).padStart(2, '0')
        for (const [dir, force, height] of sparks.slice(0, 13)) {
          const x = ground[0] + (dir - 0.5) * 93
          const y = ground[1] - (8 + height * 53)
          const mid: Point = [x + (force - 0.5) * 18, y + 9]
          const knee: Point = [ground[0] + (x - ground[0]) * 0.32 - 7 * force, ground[1] - height * 21 - 4]
          p.line(ground, knee, c[2] + alpha, 2)
          p.line(knee, mid, c[2] + alpha, 2)
          p.line(mid, [x, y], c[3] + alpha)
          if (height > 0.56) p.line(knee, mid, c[5] + alpha)
        }
      }
      for (const [i, [dir, force, height]] of sparks.entries()) {
        const age = elapsed / (0.28 + force * 0.75)
        if (age >= 1) continue
        const x = Math.round(ground[0] + (dir - 0.56) * 90 * out(age))
        const y = Math.round(ground[1] - Math.sin(Math.PI * age) * (21 + height * 42))
        const alpha = (1 - age) ** 1.45
        p.plot(x, y, ink(c[i % 5 === 0 ? 5 : 3]), alpha)
        if (i % 5 === 0) p.plot(x, y + 1, ink(c[2]), alpha)
      }
    },
  },
} satisfies AuthoredEffect
