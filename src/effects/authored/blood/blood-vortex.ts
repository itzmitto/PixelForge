import type { AuthoredEffect } from '../../catalog.ts'
import { ink, periodic, seeded } from '../../../engine/painter.ts'
import { TAU } from '../../../engine/pixels.ts'
import type { Point } from '../../../engine/pixels.ts'

const seed = 375
const rand = seeded(seed)
const fragments = Array.from({ length: 34 }, () => [rand(), rand(), rand(), rand()] as const)

export default {
  id: 'blood-vortex', name: 'Blood Vortex', category: 'Blood', tags: ['Character Effects'],
  description: 'Dark crimson tendrils spiral around a suspended pulse of blood magic.',
  size: [128, 128], origin: [64, 64], seed, span: 1, frames: 102, poster: 24, loop: true,
  palette: ['#201024', '#401534', '#801e47', '#d72853', '#f65467', '#ffc0ac'],
  program: {
    draw(p, phase, layer, c) {
      const t = (phase % 1) * TAU
      const pulse = 0.6 + 0.4 * periodic(phase, 5, seed)
      if (layer === 'back') {
        p.glow(0, 0, 21, 33, [179, 17, 40], 0.25 * pulse)
        p.glow(-4, 38, 35, 7, [180, 22, 38], 0.13)
      }
      for (let i = 0; i < 5; i++) {
        const height = 65 + (i % 3) * 8 + Math.sin(t + i * 1.5) * 6
        const flare = i % 2 === 0 ? 42 : 33
        let outer: Point[] = []
        let inner: Point[] = []
        let coverage: number[] = []
        const paint = () => {
          if (outer.length >= 2) {
            p.polygon([...outer, ...inner.slice().reverse()], c[layer === 'front' && i !== 4 ? 2 : 1])
            for (let j = 1; j < outer.length; j++) {
              const alpha = Math.round(coverage[j] * 255).toString(16).padStart(2, '0')
              p.line(outer[j - 1], outer[j], c[layer === 'front' ? 3 : 2] + alpha)
              if ((j + i) % 4 === 1 && layer === 'front') p.pixel(...outer[j], c[4] + alpha)
            }
          }
          outer = []
          inner = []
          coverage = []
        }
        for (let j = 0; j <= 32; j++) {
          const u = j / 32
          const a = i * TAU / 5 + t * (i === 4 ? 1 : 2) - u * (8.3 + i * 0.24)
          if ((Math.cos(a) >= 0) !== (layer === 'front')) {
            paint()
            continue
          }
          const radius = 11 + flare * Math.abs(2 * u - 1) ** 1.65
          const bend = Math.sin(t + u * 4) * 5 + (u - 0.5) * 8
          const x = Math.sin(a) * radius + bend
          const y = (u - 0.5) * height + Math.cos(a) * radius * 0.19
          const taper = Math.sin(u * Math.PI) ** 0.58
          const thick = (3 + 3.3 * Math.sin(u * 13 + i) ** 2) * taper
          coverage.push(Math.min(1, taper * 1.48))
          outer.push([x, y])
          inner.push([x + Math.sin(a + 0.9) * thick, y + thick])
        }
        paint()
      }
      if (layer === 'front') {
        const x = Math.sin(t) * 3
        const scale = 0.64 + pulse * 0.55
        p.polygon([[x, -13 * scale], [x + 7 * scale, -3], [x + 4, 7], [x - 3, 12 * scale], [x - 7, 1]], c[3])
        p.polygon([[x, -8 * scale], [x + 4, -2], [x, 7 * scale], [x - 3, 0]], c[4])
        p.line([x + 1, -6 * scale], [x - 1, -1], c[5])
        p.line([x - 1, -1], [x + 1, 4], c[5])
        p.pixel(x - 3, 5, c[2])
        p.glow(x, 0, 10, 14, [255, 38, 72], pulse * 0.48)
      }
      for (const [i, [offset, drift, size, orbit]] of fragments.entries()) {
        const q = ((phase % 1) + offset) % 1
        const a = t * (1 + i % 2) + orbit * TAU - q * 5
        if ((Math.cos(a) >= 0) !== (layer === 'front')) continue
        const radius = 12 + (1 - q) * (26 + drift * 17)
        const x = Math.round(Math.sin(a) * radius)
        const y = Math.round(34 - q * 70 + Math.cos(a) * radius * 0.15)
        const alpha = Math.sin(Math.PI * q) ** 1.8
        p.plot(x, y, ink(c[layer === 'front' ? 4 : 2]), alpha)
        if (size > 0.64) p.plot(x + 1, y + 1, ink(c[3]), alpha * 0.66)
        if (layer === 'front' && size > 0.82) {
          p.plot(x - 1, y + 1, ink(c[2]), alpha * 0.88)
          p.plot(x, y - 1, ink(c[5]), alpha * 0.68)
          p.glow(x, y, 4, 4, [240, 26, 62], alpha * 0.16)
        }
      }
    },
  },
} satisfies AuthoredEffect
