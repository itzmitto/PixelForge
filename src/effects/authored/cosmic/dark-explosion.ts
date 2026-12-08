import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 7521
const random = seeded(seed)
const tau = Math.PI * 2

const shards = Array.from({ length: 96 }, () => ({
  angle: random() * tau,
  speed: 0.3 + random() * 0.7,
  size: 1 + Math.floor(random() * 3),
  spin: random() * 2 - 1,
}))

const clamp = (n: number) => Math.max(0, Math.min(1, n))

const alpha = (color: string, opacity: number) =>
  color + Math.round(clamp(opacity) * 255)
    .toString(16).padStart(2, '0')

export default {
  id: 'dark-explosion',
  name: 'Dark Explosion',
  category: 'Cosmic',
  tags: ['Impacts'],
  description:
    'A collapsing astral core fractures into violent streams of cosmic energy.',

  size: [192, 192],
  origin: [96, 96],
  seed,
  span: 2,
  frames: 114,
  poster: 38,
  loop: false,

  palette: [
    '#100a20',
    '#322052',
    '#6534a8',
    '#ad54e8',
    '#ed9cff',
    '#fff0ff',
  ],

  program: {
    draw(p, phase, layer, c) {
      if (phase >= 0.97) return

      const plot = (
        x: number,
        y: number,
        color: string,
        opacity = 1,
      ) => {
        p.plot(
          Math.round(x),
          Math.round(y),
          ink(color),
          opacity,
        )
      }

      // Phase 1: collapsing astral energy.
      if (phase < 0.28) {
        const charge = clamp(phase / 0.28)
        const radius = 23 - charge * 16

        if (layer === 'back') {
          p.glow(
            0, 0, 30, 30,
            [150, 45, 245],
            charge * 0.4,
          )

          for (let i = 0; i < 16; i++) {
            const a = i * tau / 16 + charge * 2

            p.line(
              [
                Math.cos(a) * (radius + 18),
                Math.sin(a) * (radius + 18),
              ],
              [
                Math.cos(a + 0.2) * radius,
                Math.sin(a + 0.2) * radius,
              ],
              alpha(c[3], charge * 0.8),
            )
          }
        }

        if (layer === 'front') {
          p.ellipse(0, 0, radius, radius, (x, y, d) => {
            const color =
              d < 0.32 ? 0 :
              d < 0.65 ? 2 : 4

            plot(x, y, c[color], charge)
          })
        }

        return
      }

      // Phase 2: cosmic fracture.
      const u = clamp((phase - 0.28) / 0.69)
      const fade = (1 - u) ** 2
      const expansion = 1 - (1 - u) ** 3

      if (layer === 'back') {
        p.glow(
          0, 0,
          24 + expansion * 34,
          24 + expansion * 34,
          [173, 64, 255],
          fade * 0.85,
        )

        for (let i = 0; i < 20; i++) {
          const a = i * tau / 20
          const length =
            (12 + expansion * 54) *
            (0.65 + Math.sin(i * 5.3) ** 2 * 0.35)

          const bend = Math.sin(i * 4.1) * 0.24

          const middle = [
            Math.cos(a + bend) * length * 0.52,
            Math.sin(a + bend) * length * 0.52,
          ] as const

          p.line(
            [0, 0],
            middle,
            alpha(c[2], fade),
            3,
          )

          p.line(
            middle,
            [
              Math.cos(a) * length,
              Math.sin(a) * length,
            ],
            alpha(c[4], fade * 0.85),
          )
        }
      }

      if (layer === 'front') {
        const flash = clamp(1 - u * 5)

        if (flash > 0) {
          p.ellipse(
            0, 0,
            17 * flash + 0.1,
            17 * flash + 0.1,
            (x, y, d) => {
              plot(
                x, y,
                c[d < 0.35 ? 5 : 4],
                flash,
              )
            },
          )
        }

        for (const shard of shards) {
          const a = shard.angle + u * shard.spin
          const distance =
            (8 + expansion * 61) * shard.speed

          const x = Math.cos(a) * distance
          const y = Math.sin(a) * distance

          for (let i = 0; i < shard.size; i++) {
            plot(
              x + Math.cos(a) * i,
              y + Math.sin(a) * i,
              c[i === 0 ? 4 : 2],
              fade,
            )
          }

          if (shard.size === 3) {
            plot(x + 1, y, c[5], fade * 0.7)
          }
        }
      }
    },
  },
} satisfies AuthoredEffect
