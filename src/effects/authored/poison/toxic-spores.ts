import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 61053
const random = seeded(seed)
const tau = Math.PI * 2

const spores = Array.from({ length: 72 }, () => ({
  orbit: random() * tau,
  radius: 10 + random() * 25,
  drift: random(),
  size: random(),
  height: random() * 2 - 1,
}))

const motes = Array.from({ length: 120 }, () => ({
  offset: random(),
  side: random() * 2 - 1,
  lift: random(),
  size: random(),
}))

const clamp = (n: number) => Math.max(0, Math.min(1, n))

export default {
  id: 'toxic-spores',
  name: 'Toxic Spores',
  category: 'Poison',
  tags: ['Character Effects'],

  description:
    'A looping halo of toxic spores circles a target while luminous poison motes drift and pulse outward.',

  size: [128, 128],
  origin: [64, 64],
  seed,
  span: 2,
  frames: 90,
  poster: 22,
  loop: true,

  palette: [
    '#0f1a0f',
    '#234423',
    '#4f8830',
    '#8fd84b',
    '#d8ff8a',
    '#f7ffe0',
  ],

  program: {
    draw(p, phase, layer, c) {
      const t = phase * tau
      const pulse = 0.78 + Math.sin(t * 2) * 0.22

      const plot = (
        x: number,
        y: number,
        color: number,
        opacity = 1,
      ) => {
        p.plot(
          Math.round(x),
          Math.round(y),
          ink(c[color]),
          clamp(opacity),
        )
      }

      if (layer === 'back') {
        p.glow(
          0,
          0,
          20,
          18,
          [112, 218, 72],
          0.18 + pulse * 0.08,
        )

        for (const mote of motes) {
          const age = (phase + mote.offset) % 1
          const x =
            mote.side * (6 + age * 26) +
            Math.sin(age * 11 + mote.side * 4) * 2
          const y =
            18 - age * (26 + mote.lift * 18)

          const color =
            mote.size > 0.82 ? 4 :
            mote.size > 0.45 ? 3 : 2

          const opacity =
            Math.sin(Math.PI * age) *
            (0.18 + mote.size * 0.35)

          plot(x, y, color, opacity)

          if (mote.size > 0.86) {
            plot(x, y + 1, 1, opacity * 0.5)
          }
        }
      }

      if (layer === 'front') {
        p.ellipse(
          0,
          0,
          10 + pulse,
          8 + pulse * 0.6,
          (x, y, d) => {
            const color =
              d < 0.18 ? 5 :
              d < 0.38 ? 4 :
              d < 0.62 ? 3 :
              d < 0.84 ? 2 : 1

            plot(x, y, color, 0.26 + pulse * 0.22)
          },
        )

        for (const spore of spores) {
          const a = spore.orbit + t * (0.6 + spore.drift * 0.8)
          const r = spore.radius + Math.sin(t * 2 + spore.drift * 8) * 2
          const x = Math.cos(a) * r
          const y =
            Math.sin(a) * r * 0.62 +
            spore.height * 6

          const color =
            spore.size > 0.84 ? 5 :
            spore.size > 0.56 ? 4 :
            spore.size > 0.28 ? 3 : 2

          const alpha =
            0.28 + Math.sin(t * 3 + spore.drift * 9) ** 2 * 0.5

          plot(x, y, color, alpha)

          if (spore.size > 0.72) {
            plot(x + 1, y, 3, alpha * 0.55)
            plot(x, y + 1, 2, alpha * 0.45)
          }
        }

        for (let i = 0; i < 18; i++) {
          const a = i / 18 * tau + t * 0.7
          const r = 18 + Math.sin(t * 2 + i) * 2
          plot(
            Math.cos(a) * r,
            Math.sin(a) * r * 0.58,
            i % 4 === 0 ? 4 : 3,
            0.25 + pulse * 0.18,
          )
        }
      }
    },
  },
} satisfies AuthoredEffect
