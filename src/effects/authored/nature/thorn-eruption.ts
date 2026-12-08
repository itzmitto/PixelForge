import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'
import type { Point } from '../../../engine/pixels.ts'
import { clamp, out } from '../../../engine/shapes.ts'

const stems = [
  [-37, 32, -25, 0.24], [-25, 55, -34, 0.19], [-13, 72, -21, 0.10], [0, 79, 10, 0.05],
  [16, 62, 33, 0.16], [27, 43, 40, 0.29], [40, 28, 28, 0.38],
] as const
const seed = 149
const random = seeded(seed)
const dirt = Array.from({ length: 44 }, () => [random(), random(), random()] as const)

export default {
  id: 'thorn-eruption', name: 'Thorn Eruption', category: 'Nature', tags: ['Impacts'],
  description: 'Hooked briars split the ground and fling soil before retracting into the fissures.',
  size: [192, 128], origin: [96, 95], seed, span: 2, frames: 76, poster: 24, loop: false,
  palette: ['#202b29', '#384234', '#526b41', '#7b9942', '#b6ce64', '#e4eea1'],
  program: {
    draw(p, phase, layer, c) {
      const t = phase * (76 / 30)
      if (t >= 2.4) return
      const fade = clamp((2.32 - t) * 2.5)
      const burst = clamp((t - 0.10) * 7) * clamp((0.93 - t) * 1.8)
      if (layer === 'back') {
        p.glow(0, -1, 73, 12, [119, 171, 43], burst * 0.2)
        return
      }
      if (t > 0.07 && fade > 0) {
        const a = Math.round(fade * 255).toString(16).padStart(2, '0')
        p.line([-78, 3], [-38, 0], '#504334' + a)
        p.line([-38, 0], [-4, 5], '#78613c' + a, 2)
        p.line([-4, 5], [28, 1], '#655133' + a, 2)
        p.line([28, 1], [70, 5], '#504334' + a)
        for (const [i, [offset, scale, jag]] of dirt.slice(0, 15).entries()) {
          const x = (offset - 0.5) * 142
          const y = 2 + jag * 5
          const w = 3 + scale * 5
          p.polygon([[x - w, y], [x - w * 0.4, y - 4], [x + w * 0.5, y - (1 + scale * 4)], [x + w, y + 1], [x + 1, y + 2]], (i % 3 ? '#493d32' : '#695435') + a)
        }
      }
      for (const [i, [base, height, lean, delay]] of stems.entries()) {
        const grow = out((t - delay) / 0.72) * clamp((2.09 - t + delay * 0.5) * 1.6)
        if (grow <= 0.025 || fade === 0) continue
        const tip = (u: number): Point => {
          const sway = Math.sin(u * 7.5 + i) * u * (8 + 4 * Math.sin(t * 3 + i))
          return [base + sway + lean * u ** 1.75, -height * u + Math.sin(u * 6 + i) * u ** 2 * 4]
        }
        const alpha = Math.round(fade * 255).toString(16).padStart(2, '0')
        for (let shade = 0; shade < 3; shade++) {
          const left: Point[] = []
          const right: Point[] = []
          for (let j = 0; j <= 13; j++) {
            const u = j / 13
            const [x, y] = tip(u * grow)
            const width = (8 - shade * 2.45) * (1 - u) ** 0.67 * (0.72 + 0.28 * grow)
            left.push([x - width - shade * 0.8, y])
            right.push([x + width - shade * 0.8, y])
          }
          p.polygon([...left, ...right.reverse()], c[shade + 1] + alpha)
        }
        for (let j = 1; j <= 6; j++) {
          const u = j / 7
          if (u + 0.035 >= grow) continue
          const [x, y] = tip(u)
          const dir = (j + i) % 2 === 0 ? -1 : 1
          const scale = (0.67 + 0.33 * Math.sin(u * Math.PI)) * (1 + (i % 3) * 0.11)
          const hook: Point = [x + dir * (17 - 7 * u) * scale, y - (9 + j) * scale]
          p.polygon([[x - dir * 2, y + 3], [x + dir * 7, y + 1], [x + dir * 11, y - 6], hook, [x + dir * 4, y - 7]], c[1] + alpha)
          p.line([x + dir * 3, y - 6], hook, c[4] + alpha)
          if ((j + i) % 3 !== 2) continue
          const end: Point = [x - dir * (20 - j), y - 9 - Math.sin(t * 3 + i) * 3]
          p.polygon([[x, y], [x - dir * 7, y - 9], [x - dir * 14, y - 10], end, [x - dir * 14, y - 1], [x - dir * 7, y + 3]], c[2] + alpha)
          p.polygon([[x, y], [x - dir * 7, y - 9], [x - dir * 14, y - 10], end], c[3] + alpha)
          p.line([x, y], end, c[4] + alpha)
        }
      }
      for (const [i, [drift, spin, lift]] of dirt.slice(9, 21).entries()) {
        const age = (t - 1.44 - spin * 0.21) / 0.68
        if (age <= 0 || age >= 1) continue
        const x = (drift - 0.5) * (92 + age * 45) + Math.sin(age * 8 + i) * 4
        const y = -17 - lift * 49 + age * (17 + lift * 30)
        const edge = Math.sin(age * 11 + i) * 3.8
        const a = Math.round((1 - age) ** 1.3 * 255).toString(16).padStart(2, '0')
        p.polygon([[x - 3, y], [x, y - edge], [x + 4, y - 2], [x + 1, y + edge]], c[3] + a)
        p.line([x - 2, y], [x + 2, y - 1], c[4] + a)
      }
      for (const [i, [spread, force, jump]] of dirt.entries()) {
        const age = (t - 0.14 - jump * 0.32) / (0.39 + force * 0.61)
        if (age <= 0 || age >= 1) continue
        const x = Math.round((spread - 0.5) * (105 + 56 * out(age)))
        const y = Math.round(3 - Math.sin(Math.PI * age) * (9 + jump * 25))
        const alpha = clamp((1 - age) * 1.7)
        p.plot(x, y, ink(i % 5 === 0 ? c[4] : '#957349'), alpha)
        if (force > 0.55) p.plot(x - 1, y + 1, ink('#51432f'), alpha)
      }
    },
  },
} satisfies AuthoredEffect
