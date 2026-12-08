import type { AuthoredEffect } from '../../catalog.ts'
import { ink, periodic, seeded } from '../../../engine/painter.ts'
import { TAU, noise } from '../../../engine/pixels.ts'

const seed = 539
const random = seeded(seed)
const drops = Array.from({ length: 19 }, () => [random(), random(), random()] as const)
const lobes = [
  [-34, -14, 14, 10], [-23, -25, 16, 13], [-11, -32, 21, 16], [10, -26, 17, 15],
  [25, -19, 17, 12], [35, -13, 12, 9], [-15, -13, 21, 12], [8, -12, 22, 12],
] as const

export default {
  id: 'toxic-cloud', name: 'Toxic Cloud', category: 'Poison', tags: ['Character Effects'],
  description: 'Rolling, sulfur-green vapor precipitates droplets that hiss into sparks.',
  size: [128, 128], origin: [64, 87], seed, span: 1, frames: 96, poster: 34, loop: true,
  palette: ['#142531', '#244136', '#365c42', '#659e3c', '#a5dd51', '#d2fb85'],
  program: {
    draw(p, phase, layer, colors) {
      const t = (phase % 1) * TAU
      if (layer === 'back') {
        p.glow(0, 10, 38, 6, [90, 177, 24], 0.13)
        for (let i = 0; i < 9; i++) {
          const u = ((phase % 1) + i / 9) % 1
          const x = Math.sin(i * 16.3 + u * 4) * (23 + u * 22)
          const y = -13 - u * (31 + noise(i * 754) * 24)
          const a = Math.sin(u * Math.PI) ** 2 * 0.19
          p.ellipse(x, y, 5 + u * 9, 3 + u * 4, (col, row, d) => {
            if (d < 0.78 + 0.11 * Math.sin(row * 0.8 + i)) p.plot(col, row, ink(colors[2]), a * (1 - 0.6 * d))
          })
        }
        for (const [i, [cx, cy, rx, ry]] of lobes.entries()) {
          const a = t + i * 0.8
          const x = cx + Math.sin(a) * 5
          const y = cy + Math.cos(a) * 4
          const swell = 1 + 0.16 * Math.sin(a * 2)
          p.ellipse(x, y, rx * swell, ry * swell, (col, row, d) => {
            const angle = Math.atan2((row - y) / ry, (col - x) / rx)
            const rim = 0.87 + 0.1 * Math.sin(angle * 5 + a) + 0.025 * Math.sin(angle * 11 - t)
            if (d >= rim) return
            const curl = Math.sin(angle * 2 - a) * 0.17
            const sheen = (y - row) / ry * 0.68 + (1 - d) * 0.39 + curl
            const shade = sheen > 0.91 ? 4 : sheen > 0.58 ? 3 : sheen > 0.24 ? 2 : 1
            p.plot(col, row, ink(colors[shade]), (d > rim - 0.09 ? 0.22 : 0.61) * (0.85 + 0.15 * Math.cos(a)))
          })
        }
        return
      }
      for (const [i, [offset, drift, size]] of drops.entries()) {
        const age = ((phase % 1) + offset) % 1
        const base = (drift - 0.5) * 80
        const x = Math.round(base + Math.sin(t + i) * 3)
        if (i < 9) {
          if (age < 0.78) {
            const fall = age / 0.78
            const y = Math.round(-19 + 27 * fall ** 2)
            const a = Math.min(1, fall * 8, (1 - fall) * 7)
            if (size > 0.63) {
              p.plot(x + 1, y - 1, ink(colors[4]), a * 0.74)
              p.glow(x, y, 3, 5, [124, 219, 21], a * 0.16)
            }
            p.plot(x, y, ink(colors[5]), a)
            p.plot(x, y - 1, ink(colors[3]), a)
            if (size > 0.5) p.plot(x, y - 2, ink(colors[2]), a)
          } else {
            const k = (age - 0.78) / 0.22
            for (const side of [-1, 1]) {
              p.plot(Math.round(x + side * (1 + k * 5)), Math.round(8 - 7 * Math.sin(k * Math.PI)), ink(colors[4]), (1 - k) ** 2)
            }
          }
        } else {
          const slack = periodic(phase, 5, seed + i * 19)
          const px = Math.round(x + (slack - 0.5) * 10)
          const y = Math.round(1 - age * (32 + 28 * noise(i * 873)))
          const alpha = Math.sin(age * Math.PI) ** 2 * (0.4 + size * 0.5)
          p.plot(px, y, ink(colors[5]), alpha)
          if (size > 0.35) p.glow(px, y, 4, 4, [115, 224, 28], alpha * 0.25)
        }
      }
    },
  },
} satisfies AuthoredEffect
