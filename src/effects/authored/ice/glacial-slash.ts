import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'
import type { Point } from '../../../engine/pixels.ts'
import { clamp } from '../../../engine/shapes.ts'

const seed = 824
const rand = seeded(seed)
const fragments = Array.from({ length: 42 }, () => [rand(), rand(), rand(), rand()] as const)
const arcPoint = (a: number, radius: number): Point => {
  const x = Math.cos(a) * radius
  const y = Math.sin(a) * radius * 0.62
  return [x * 0.84 + y * 0.54, y * 0.84 - x * 0.54]
}

export default {
  id: 'glacial-slash', name: 'Glacial Slash', category: 'Ice', tags: ['Melee', 'Impacts'],
  description: 'A crescent of faceted ice cuts across the frame and leaves frost shards in its wake.',
  size: [128, 128], origin: [60, 67], seed, span: 1, frames: 61, poster: 15, loop: false,
  palette: ['#142335', '#254a72', '#386eaa', '#56b9e3', '#a8eef8', '#effdff'],
  program: {
    draw(p, phase, layer, c) {
      const t = phase * (61 / 30)
      if (t >= 1.77) return
      const attack = clamp((t - 0.20) / 0.29)
      const breakUp = clamp((t - 0.60) / 0.55)
      const tip = -2.8 + attack * 3.8
      const tail = Math.max(-2.8, tip - 2.85 + breakUp * 1.6)
      const point = arcPoint(tip, 46)
      if (layer === 'back') {
        if (attack > 0) p.glow(...point, 13, 9, [43, 175, 255], 0.42 * (1 - breakUp))
        if (t > 0.05 && t < 0.30) p.glow(-39, 20, 10, 7, [79, 159, 245], Math.sin((t - 0.05) / 0.25 * Math.PI) * 0.32)
        return
      }
      if (t > 0.06 && t < 0.29) {
        const a = Math.sin((t - 0.06) / 0.23 * Math.PI)
        const alpha = Math.round(a * 255).toString(16).padStart(2, '0')
        p.line([-44, 23], [-35, 18], c[3] + alpha)
        p.line([-41, 18], [-38, 23], c[4] + alpha)
        p.plot(-40, 20, ink(c[5]), a)
      }
      if (tip > tail && breakUp < 1) {
        const fade = Math.round((1 - breakUp) ** 1.2 * 255).toString(16).padStart(2, '0')
        for (let shade = 0; shade < 5; shade++) {
          const outer: Point[] = []
          const inner: Point[] = []
          for (let j = 0; j <= 26; j++) {
            const u = j / 26
            const a = tail + (tip - tail) * u
            const width = Math.sin(u * Math.PI) ** 0.64 * (17 + 10 * u) * (1 - breakUp * 0.8)
            const chips = j % 5 === 1 ? 3.8 : j % 8 === 2 ? -1.7 : 0
            outer.push(arcPoint(a, 47 - shade * 0.68 + chips * (1 - shade * 0.2)))
            inner.push(arcPoint(a, 47 - width * (1 - shade * 0.18)))
          }
          p.polygon([...outer, ...inner.reverse()], c[shade + 1] + fade)
        }
        for (let j = 1; j <= 5; j++) {
          const u = j / 6
          const a = tail + (tip - tail) * u
          const inner = 45 - Math.sin(Math.PI * u) * (18 - 12 * breakUp)
          p.line(arcPoint(a - 0.044, inner), arcPoint(a + 0.076, inner - j % 3), c[3] + fade)
        }
      }
      for (const [i, [at, flight, mass, tilt]] of fragments.entries()) {
        const a = -2.5 + at * 3.35
        const elapsed = t - (0.25 + at * 0.44)
        const age = elapsed / (0.46 + flight * 0.71)
        if (age <= 0 || age >= 1) continue
        const [sx, sy] = arcPoint(a, 43)
        const [dx, dy] = arcPoint(a + (tilt - 0.5) * 1.5, (7 + 11 * flight) * (1 - (1 - age) ** 2))
        const x = sx + dx
        const y = sy + dy + 17 * elapsed ** 2
        const fade = (1 - age) ** 1.2
        if (i % 2 !== 0) {
          p.plot(Math.round(x), Math.round(y), ink(c[flight > 0.6 ? 4 : 3]), fade)
          continue
        }
        const spin = a + age * (tilt - 0.5) * 6
        const length = (2 + mass * 7.5) * (1 - 0.6 * age)
        const vx = Math.cos(spin) * length
        const vy = Math.sin(spin) * length
        const head: Point = [x + vx, y + vy]
        const foot: Point = [x - vx * 0.6, y - vy * 0.6]
        const alpha = Math.round(fade * 255).toString(16).padStart(2, '0')
        p.polygon([head, [x + vy * 0.66, y - vx * 0.66], foot, [x - vy * 0.34, y + vx * 0.34]], c[2] + alpha)
        p.line(head, foot, c[4] + alpha)
      }
    },
  },
} satisfies AuthoredEffect
