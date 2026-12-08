import type { AuthoredEffect } from '../../catalog.ts'
import { ink, periodic, seeded } from '../../../engine/painter.ts'
import type { Point } from '../../../engine/pixels.ts'
import { TAU } from '../../../engine/pixels.ts'

const seed = 1269
const random = seeded(seed)
const matter = Array.from({ length: 49 }, () => [random(), random(), random()] as const)
const project = (x: number, y: number): Point => [x * 0.94 + y * 0.34, y * 0.94 - x * 0.34]

export default {
  id: 'black-hole', name: 'Black Hole', category: 'Cosmic', tags: ['Character Effects'],
  description: 'Orbiting matter spirals into a dark event horizon beneath an incandescent, tilted disk.',
  size: [128, 128], origin: [64, 64], seed, span: 1, frames: 108, poster: 29, loop: true,
  palette: ['#070915', '#271634', '#543060', '#ab527c', '#f89783', '#ffedb9'],
  program: {
    draw(p, phase, layer, c) {
      const t = (phase % 1) * TAU
      if (layer === 'back') {
        p.ellipse(0, -2, 48, 34, (x, y, d) => {
          if (x * x + y * y > 390) p.add(x, y, [139, 43, 144], (1 - d) ** 2 * 0.26)
        })
        for (let j = 0; j < 52; j++) {
          const a = -Math.PI * j / 52
          const a2 = -Math.PI * (j + 1) / 52
          const r = 21.5 + Math.sin(a * 2 + t) * 1.2
          const bright = 0.27 + 0.54 * Math.sin(-a) + periodic(phase - j / 38, 6, seed) * 0.18
          const alpha = Math.round(bright * 255).toString(16).padStart(2, '0')
          p.line(project(Math.cos(a) * r, Math.sin(a) * r * 1.16), project(Math.cos(a2) * r, Math.sin(a2) * r * 1.16), c[j % 5 === 0 ? 4 : 3] + alpha, j % 4 === 0 ? 2 : 1)
        }
        for (let j = 0; j < 31; j++) {
          const a = -Math.PI * (0.18 + j / 48)
          const b = a - Math.PI / 48
          const bright = Math.sin(Math.PI * j / 31) ** 2 * (0.46 + 0.18 * Math.sin(t * 2 - j * 0.48))
          const hex = Math.round(bright * 255).toString(16).padStart(2, '0')
          const lens = (angle: number): Point => project(Math.cos(angle) * 29, Math.sin(angle) * (27 + Math.cos(angle + t) * 2))
          p.line(lens(a), lens(b), c[j % 5 === 0 ? 4 : 3] + hex)
        }
      } else {
        p.ellipse(0, 0, 19.5, 19.5, (x, y) => p.plot(x, y, ink(c[0])))
      }
      if (layer === 'front') {
        for (const base of [0.46, 2.64]) {
          const a = base + 0.19 * Math.sin(t * 2 + base)
          const [x, y] = project(Math.cos(a) * 29, Math.sin(a) * 12)
          p.glow(x, y, 10, 7, [255, 104, 93], 0.19 + periodic(phase + base, 5, seed) * 0.19)
        }
      }
      for (let j = 0; j < 7; j++) {
        const radius = 23 + j * 4
        const start = layer === 'front' ? 0 : Math.PI
        for (let k = 0; k < 37; k++) {
          const a = start + Math.PI * k / 37
          const b = start + Math.PI * (k + 1) / 37
          const ripple = Math.sin(a * 4 - t * 2 + j * 2)
          const light = 0.24 + 0.42 * Math.sin(a + 0.71) ** 2 + 0.28 * ripple
          if (light < 0.23 + j * 0.018) continue
          const r = radius + ripple * (1 + j * 0.23)
          const flat = 0.25 + j * 0.023
          const color = j > 3 ? 2 : light > 0.65 ? 5 : j > 1 ? 3 : 4
          const alpha = Math.round(light * (1 - j * 0.061) * 255).toString(16).padStart(2, '0')
          p.line(project(Math.cos(a) * r, Math.sin(a) * r * flat), project(Math.cos(b) * r, Math.sin(b) * r * flat), c[color] + alpha, j < 3 && light > 0.46 ? 2 : 1)
        }
      }
      for (const [i, [offset, drift, size]] of matter.entries()) {
        const u = ((phase % 1) + offset) % 1
        const a = TAU * drift + t + u * u * 13
        if ((Math.sin(a) > 0) !== (layer === 'front')) continue
        const r = 20 + (1 - u) * (31 + drift * 10)
        const [x, y] = project(Math.cos(a) * r, Math.sin(a) * r * (0.25 + 0.30 * (1 - u)))
        const px = Math.round(x)
        const py = Math.round(y)
        const alpha = Math.sin(Math.PI * u) ** 1.1
        if (px * px + py * py < 393) continue
        p.plot(px, py, ink(c[size > 0.61 ? 4 : 2]), alpha)
        if (i % 5 === 0 && size > 0.4) {
          p.plot(px - 1, py + 1, ink(c[3]), alpha * 0.75)
          p.glow(px, py, 3, 3, [249, 114, 132], alpha * 0.17)
        }
      }
    },
  },
} satisfies AuthoredEffect
