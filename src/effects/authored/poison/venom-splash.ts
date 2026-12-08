import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 77204
const random = seeded(seed)
const tau = Math.PI * 2

const droplets = Array.from({ length: 88 }, () => ({
  angle: -2.75 + random() * 2.35,
  speed: 0.45 + random() * 1.05,
  size: random(),
  drag: 0.75 + random() * 0.45,
}))

const fumes = Array.from({ length: 54 }, () => ({
  offset: random(),
  spread: random() * 2 - 1,
  rise: random(),
  size: random(),
}))

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const ease = (n: number) => 1 - (1 - clamp(n)) ** 3

export default {
  id: 'venom-splash',
  name: 'Venom Splash',
  category: 'Poison',
  tags: ['Impacts'],

  description:
    'A corrosive impact erupts into toxic liquid arcs, hissing droplets and rising venomous fumes.',

  size: [144, 112],
  origin: [72, 82],
  seed,
  span: 2,
  frames: 72,
  poster: 26,
  loop: false,

  palette: [
    '#122012',
    '#245724',
    '#4c9d2f',
    '#93e64f',
    '#dfff8f',
    '#f8ffe0',
  ],

  program: {
    draw(p, phase, layer, c) {
      if (phase >= 0.98) return

      const burst = ease(phase / 0.18)
      const expand = ease((phase - 0.08) / 0.36)
      const decay = clamp((phase - 0.58) / 0.28)
      const fade = (1 - decay) ** 2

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
          -2,
          26 + expand * 14,
          16 + expand * 8,
          [120, 226, 66],
          burst * fade * 0.3,
        )

        for (const smoke of fumes) {
          const age = (phase * 1.7 + smoke.offset) % 1
          const x =
            smoke.spread * (8 + age * 16) +
            Math.sin(age * 6 + smoke.spread * 4) * 2
          const y =
            -4 - age * (14 + smoke.rise * 16)

          const color =
            smoke.size > 0.8 ? 3 :
            smoke.size > 0.45 ? 2 : 1

          const opacity =
            burst * fade *
            Math.sin(Math.PI * age) *
            (0.25 + smoke.size * 0.45)

          plot(x, y, color, opacity)
        }
      }

      if (layer === 'front') {
        for (let i = 0; i < 34; i++) {
          const a = i / 34 * tau
          const radius = 4 + expand * 12 + Math.sin(i * 5) * 1.2

          plot(
            Math.cos(a) * radius,
            -2 + Math.sin(a) * radius * 0.46,
            i % 5 === 0 ? 4 : 3,
            burst * fade,
          )
        }

        p.ellipse(
          0,
          -1,
          8 + burst * 2,
          6 + burst,
          (x, y, d) => {
            const color =
              d < 0.14 ? 5 :
              d < 0.32 ? 4 :
              d < 0.58 ? 3 :
              d < 0.82 ? 2 : 1

            plot(x, y, color, burst * fade)
          },
        )

        for (const drop of droplets) {
          const distance = expand * 28 * drop.speed
          const x = Math.cos(drop.angle) * distance
          const y =
            Math.sin(drop.angle) * distance +
            expand * expand * 18 * drop.drag

          const color =
            drop.size > 0.8 ? 4 :
            drop.size > 0.45 ? 3 : 2

          plot(x, y, color, fade)
          if (drop.size > 0.72) {
            plot(x, y + 1, 1, fade * 0.45)
          }
        }

        for (let pool = -14; pool <= 14; pool++) {
          const d = Math.abs(pool) / 15
          const wobble = Math.sin(pool * 0.8 + phase * 14) * 1.5
          const y = 12 + d * 2 + wobble * (1 - d)

          const color =
            d < 0.22 ? 4 :
            d < 0.52 ? 3 : 2

          plot(pool, y, color, burst * fade * (1 - d * 0.65))
        }
      }
    },
  },
} satisfies AuthoredEffect
