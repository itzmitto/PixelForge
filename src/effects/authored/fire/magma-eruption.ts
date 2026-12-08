import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'
import { Particles } from '../../../engine/particles.ts'
import type { Point } from '../../../engine/pixels.ts'
import { clamp } from '../../../engine/shapes.ts'

const vents = [
  [-25, 57, -30], [-14, 81, -20], [-6, 105, -13], [7, 91, 13], [16, 68, 24], [24, 56, 32],
] as const

export default {
  id: 'magma-eruption', name: 'Magma Eruption', category: 'Fire', tags: ['Impacts'],
  description: 'A fractured vent spits molten sheets and bouncing volcanic ejecta.',
  size: [192, 192], origin: [96, 145], seed: 291, span: 2, frames: 87, poster: 23, loop: false,
  palette: ['#30212d', '#633043', '#a53828', '#f15124', '#ffa045', '#fff0aa'],
  program: {
    create(seed) {
      const debris = new Particles(0)
      const random = seeded(seed)
      const cracks = Array.from({ length: 10 }, (_, i) => [i * 4 + 8, random(), random()] as const)
      let tick = 0
      return {
        step(dt) {
          tick++
          if (tick >= 53 && tick < 114 && tick % 3 === 0) {
            for (let i = 0; i < 5; i++) {
              const fire = i < 2
              debris.spawn({
                kind: fire ? 'fire' : 'debris',
                x: (random() - 0.5) * 28, y: -3 - random() * 9,
                vx: (random() - 0.5) * 230, vy: -65 - random() * 200,
                life: 0.29 + random() * (fire ? 0.55 : 1.15), size: 0.8 + random() * 3.2,
                gravity: fire ? 210 : 480, drag: fire ? 2 : 1.4, bounce: 0.4,
              })
            }
          }
          if (tick === 139) {
            for (let i = 0; i < 21; i++) {
              const dir = i % 2 === 0 ? 1 : -1
              debris.spawn({
                kind: 'fire', x: dir * (16 + random() * 18), y: -3,
                vx: dir * (18 + random() * 75), vy: -24 - random() * 79,
                life: 0.16 + random() * 0.36, size: 0.9 + random() * 1.6,
                gravity: 380, drag: 1.7, bounce: 0.29,
              })
            }
          }
          if (tick > 64 && tick < 186 && tick % 6 === 0) {
            debris.spawn({
              kind: 'smoke', x: (random() - 0.5) * 49, y: -28 - random() * 34,
              vx: (random() - 0.5) * 39, vy: -9 - random() * 23,
              life: 0.72 + random() * 0.43, size: 7 + random() * 8, drag: 1.3,
            })
          }
          debris.step(dt)
        },
        draw(p, phase, layer, c) {
          if (phase > 0.97) return
          const t = phase * 2.9
          const hot = clamp((t - 0.39) * 8) * clamp((1.89 - t) * 1.8)
          const dissipate = clamp((2.72 - t) * 1.8)
          if (layer === 'back') {
            p.glow(0, 3, 73, 12, [247, 63, 17], hot * 0.49)
            debris.draw(p, layer, ['#251c2a', '#604050', '#895c50', c[3], c[4], c[5]])
            return
          }
          const crust = clamp((t - 0.12) * 4) * dissipate
          if (crust > 0) {
            const alpha = Math.round(crust * 255).toString(16).padStart(2, '0')
            for (const [extent, tilt, side] of cracks.slice(2)) {
              const x = (side < 0.5 ? -1 : 1) * extent
              const lift = (2 + 5 * tilt) * (1 + hot)
              const y = 2 + tilt * 3
              p.polygon([[x - 8, y], [x - 4, y - lift], [x + 3, y - lift - 2], [x + 8, y + 2], [x + 1, y + 5]], c[0] + alpha)
              p.line([x - 4, y - lift], [x + 3, y - lift - 2], c[hot > tilt ? 3 : 1] + alpha)
            }
          }
          for (const [extent, crooked, side] of cracks) {
            const dir = side < 0.5 ? -1 : 1
            const travel = Math.min(extent, Math.max(0, (t - 0.13) * 95))
            const x = dir * travel
            const y = Math.round((crooked - 0.5) * travel * 0.25)
            if (travel < 3 || dissipate === 0) continue
            const rgb = ink(hot > 0.42 ? c[4] : c[2])
            for (let j = 0; j < travel; j++) {
              const py = Math.round(y * j / travel + Math.sin(j * 0.32 + side * 11) * j * 0.06)
              p.plot(dir * j, py, rgb, dissipate * (0.65 + 0.35 * Math.cos(j * 0.41 + t * 9)))
            }
            p.plot(Math.round(x), y, ink(c[3]), dissipate)
          }
          for (const [i, [x, reach, fan]] of vents.entries()) {
            const age = (t - 0.37 - (i % 3) * 0.044) / (0.69 + i * 0.045)
            if (age <= 0 || age >= 1) continue
            const energy = Math.sin(Math.PI * age) ** 1.4
            const height = reach * energy
            for (let shade = 0; shade < 5; shade++) {
              const left: Point[] = []
              const right: Point[] = []
              for (let row = 0; row <= 13; row++) {
                const u = row / 13
                const y = -1 - u * height * (1 - 0.17 * shade)
                const center = x * (1 - energy * 0.38) + fan * u ** 1.7 * energy + Math.sin(row * 1.25 - t * 29 + i) * u * (1.8 + i * 0.27)
                const width = (13 - shade * 2.45) * (1 - u) ** 0.58 * (0.7 + 0.3 * energy)
                left.push([center - width, y])
                right.push([center + width, y])
              }
              p.polygon([...left, ...right.reverse()], c[shade + 1])
            }
          }
          if (hot > 0) p.glow(0, -6, 42, 24, [255, 91, 24], hot * 0.40)
          debris.draw(p, layer, c)
        },
      }
    },
  },
} satisfies AuthoredEffect
