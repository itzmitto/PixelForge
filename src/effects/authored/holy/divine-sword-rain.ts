import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'
import type { Point } from '../../../engine/pixels.ts'
import { clamp } from '../../../engine/shapes.ts'

const seed = 629
const random = seeded(seed)
const impacts = [
  [-46, -8, 0.55, 39], [31, -15, 0.74, 35], [-23, 12, 0.87, 41],
  [52, 4, 1.04, 36], [8, 0, 1.17, 51],
] as const
const fragments = Array.from({ length: 19 }, () => [random(), random(), random()] as const)

export default {
  id: 'divine-sword-rain', name: 'Divine Sword Rain', category: 'Holy', tags: ['Impacts'],
  description: 'A volley of celestial blades pierces the ground in a staggered sequence of radiant impacts.',
  size: [192, 192], origin: [96, 142], seed, span: 2, frames: 85, poster: 36, loop: false,
  palette: ['#382831', '#725039', '#ae793d', '#edaa53', '#ffe290', '#fff8dc'],
  program: {
    draw(p, phase, layer, c) {
      const t = phase * (85 / 30)
      if (t >= 2.69) return
      for (const [i, [x, y, hit, length]] of impacts.entries()) {
        const age = t - hit
        if (age < -0.49 || age > 1.17) continue
        if (layer === 'back') {
          if (age >= 0) p.glow(x, y, 27 + age * 10, 9 + age * 6, [255, 142, 41], (1 - clamp(age / 0.62)) ** 2 * 0.68)
          else p.glow(x, y, 13, 5, [255, 178, 52], clamp((age + 0.49) * 3) * 0.18)
          continue
        }
        if (age < 0.32) {
          const travel = clamp((age + 0.36) / 0.36)
          const light = clamp((age + 0.35) * 14) * (1 - clamp(age / 0.32))
          if (light > 0) {
            const tipX = x + (1 - travel) * (i % 2 ? 17 : -17)
            const tipY = y - 68 * (1 - travel ** 2) + clamp(age * 19) * 1.4
            const px = (across: number, along: number): Point => [tipX + across + along * (i % 2 ? 0.20 : -0.20), tipY - along]
            const color = (index: number) => c[index] + Math.round(light * 255).toString(16).padStart(2, '0')
            if (age < 0) {
              const trail = Math.sin(travel * Math.PI) * 17
              p.line(px(0, length + 4), px(0, length + 4 + trail), color(3))
              p.line(px(4, length + 7), px(4, length + 7 + trail * 0.47), color(2))
            }
            p.polygon([px(0, 0), px(-5.4, 12), px(-4.5, length - 10), px(-2, length - 7), px(2, length - 7), px(4.5, length - 10), px(5.4, 12)], color(2))
            p.polygon([px(0, 1), px(-2.2, 13), px(-2, length - 10), px(0, length - 6), px(3.2, length - 10), px(3.6, 12)], color(4))
            p.line(px(0, 2), px(0, length - 8), color(5))
            p.polygon([px(-11, length - 10), px(-7, length - 15), px(0, length - 13), px(7, length - 15), px(11, length - 10), px(3, length - 8), px(-3, length - 8)], color(3))
            p.line(px(-9, length - 10), px(9, length - 10), color(5))
            p.line(px(0, length - 9), px(0, length - 1), color(1), 3)
            p.pixel(...px(0, length), color(4), 3)
            p.glow(...px(0, length * 0.46), 11, 24, [255, 171, 53], light * 0.24)
          }
        }
        if (age < 0) continue
        const flash = clamp(1 - age / (i === 4 ? 0.30 : 0.18))
        if (flash > 0) {
          const alpha = Math.round(flash * 255).toString(16).padStart(2, '0')
          for (const [dir, force, lift] of fragments.slice(0, i === 4 ? 11 : 6)) {
            const dx = (dir - 0.5) * (12 + 45 * age)
            const rise = (7 + lift * (i === 4 ? 34 : 18)) * (0.3 + force * 0.7)
            p.polygon([[x + dx, y], [x + dx + 2.8, y - 3], [x + dx * 2.8, y - rise], [x + dx - 2, y - 3]], c[3] + alpha)
            p.line([x + dx, y - 1], [x + dx * 2, y - rise * 0.63], c[5] + alpha)
          }
        }
        if (flash > 0) p.glow(x, y - 2, i === 4 ? 25 : 17, 7, [255, 202, 95], flash * 0.60)
        const surge = 1 - (1 - clamp(age / 0.63)) ** 2
        for (let j = 0; j < 42; j++) {
          const a = j * Math.PI / 21
          const a2 = (j + 1) * Math.PI / 21
          const radius = 4 + surge * (i === 4 ? 35 : 25)
          const alpha = clamp(1 - age / 0.60) * (0.25 + 0.75 * Math.abs(Math.sin(j * 2.7 + i)))
          if (alpha < 0.15 || (j + i) % 7 > 4) continue
          p.line([x + Math.cos(a) * radius, y + Math.sin(a) * radius * 0.30],
            [x + Math.cos(a2) * radius, y + Math.sin(a2) * radius * 0.30],
            c[j % 5 === 0 ? 5 : 3] + Math.round(alpha * 255).toString(16).padStart(2, '0'))
        }
        for (const [j, [dir, force, lift]] of fragments.entries()) {
          const q = age / (0.29 + force * 0.68)
          if (q >= 1) continue
          const dx = (dir - 0.5) * q * (42 + force * 18)
          const dy = -lift * Math.sin(Math.PI * q) * (23 + force * 27)
          const px = Math.round(x + dx)
          const py = Math.round(y + dy)
          p.plot(px, py, ink(c[j % 4 === 0 ? 5 : 3]), (1 - q) ** 1.5)
          if (j % 4 === 0) p.plot(px, py + 1, ink(c[3]), (1 - q) ** 1.5)
        }
      }
    },
  },
} satisfies AuthoredEffect
