import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 31841
const random = seeded(seed)
const tau = Math.PI * 2

const tailBits = Array.from({ length: 90 }, () => ({
  offset: random(),
  spread: random() * 2 - 1,
  size: random(),
  drift: random() * 2 - 1,
  lift: random(),
}))

const splashBits = Array.from({ length: 42 }, () => ({
  angle: -2.5 + random() * 1.5,
  speed: 0.35 + random() * 0.85,
  size: random(),
}))

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const ease = (n: number) => 1 - (1 - clamp(n)) ** 3

export default {
  id: 'poison-ball',
  name: 'Poison Ball',
  category: 'Poison',
  tags: ['Projectiles', 'Impacts'],

  description:
    'A venomous orb flies forward with toxic fumes, dripping sludge and a corrosive burst on impact.',

  size: [160, 96],
  origin: [80, 48],
  seed,
  span: 2,
  frames: 54,
  poster: 24,
  loop: false,

  palette: [
    '#102011',
    '#1f4d1d',
    '#4c9729',
    '#8fe043',
    '#d8ff86',
    '#f7ffd9',
  ],

  program: {
    draw(p, phase, layer, c) {
      if (phase >= 0.98) return

      const appear = ease(phase / 0.14)
      const travel = ease((phase - 0.08) / 0.56)
      const impact = ease((phase - 0.60) / 0.28)
      const fade = 1 - clamp((phase - 0.82) / 0.16)

      const headX = -46 + travel * 80
      const headY = -6 + Math.sin(phase * tau * 1.2) * 2
      const strength = appear * Math.max(0, fade)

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
          Math.round(headX),
          Math.round(headY),
          16,
          14,
          [109, 219, 62],
          strength * 0.26,
        )

        for (const bit of tailBits) {
          const age = (phase * 2.2 + bit.offset) % 1
          const tx =
            headX - age * 34 - bit.size * 10
          const ty =
            headY +
            bit.spread * (4 + age * 6) -
            age * bit.lift * 7 +
            Math.sin(age * 9 + bit.drift * 5) * 2

          const opacity =
            strength *
            Math.sin(Math.PI * age) *
            (0.35 + bit.size * 0.65)

          const color =
            bit.size > 0.82 ? 4 :
            bit.size > 0.55 ? 3 :
            bit.size > 0.28 ? 2 : 1

          plot(tx, ty, color, opacity)

          if (bit.size > 0.76) {
            plot(tx - 1, ty, 2, opacity * 0.6)
            plot(tx, ty + 1, 1, opacity * 0.5)
          }
        }
      }

      if (layer === 'front') {
        for (let i = 0; i < 20; i++) {
          const u = i / 19
          const tx = headX - u * 25
          const ty =
            headY +
            Math.sin(u * 6 - phase * 14) * 2 +
            (u - 0.5) * 2

          const width = (1 - u) * 4.5 + 0.6

          for (
            let k = -Math.ceil(width);
            k <= Math.ceil(width);
            k++
          ) {
            const d = Math.abs(k) / (width + 1)
            const color =
              d < 0.18 ? 4 :
              d < 0.4 ? 3 :
              d < 0.75 ? 2 : 1

            plot(
              tx,
              ty + k,
              color,
              strength * (1 - u * 0.85) * (1 - d * 0.7),
            )
          }
        }

        p.ellipse(
          headX,
          headY,
          9,
          7,
          (x, y, d) => {
            const wobble =
              Math.sin(x * 0.8 + phase * 18) * 0.1 +
              Math.cos(y * 0.7 - phase * 13) * 0.08

            if (d > 0.92 + wobble) return

            const color =
              d < 0.18 ? 5 :
              d < 0.35 ? 4 :
              d < 0.6 ? 3 :
              d < 0.82 ? 2 : 1

            plot(x, y, color, strength)
          },
        )

        for (let drip = 0; drip < 7; drip++) {
          const offset = drip / 7
          const t = clamp((phase - offset * 0.03) / 0.8)
          const dx = headX - 8 - offset * 16
          const dy = headY + 6 + t * (4 + drip * 0.8)

          plot(dx, dy, 3, strength * 0.55)
          if (drip % 2 === 0) {
            plot(dx, dy + 1, 2, strength * 0.35)
          }
        }

        if (phase > 0.60) {
          const burst = impact * fade
          const ix = 38
          const iy = -4

          p.glow(
            ix,
            iy,
            18 + impact * 8,
            14 + impact * 6,
            [130, 255, 90],
            burst * 0.25,
          )

          for (const bit of splashBits) {
            const dist = impact * 24 * bit.speed
            const x = ix + Math.cos(bit.angle) * dist
            const y = iy + Math.sin(bit.angle) * dist + impact * 14

            const color =
              bit.size > 0.75 ? 4 :
              bit.size > 0.45 ? 3 : 2

            plot(x, y, color, burst)
            if (bit.size > 0.7) {
              plot(x, y + 1, 1, burst * 0.5)
            }
          }

          for (let i = 0; i < 40; i++) {
            const a = i / 40 * tau
            const r = 4 + impact * 18 + Math.sin(i * 4) * 1.5

            plot(
              ix + Math.cos(a) * r,
              iy + Math.sin(a) * r * 0.55,
              i % 4 === 0 ? 4 : 3,
              burst * 0.7,
            )
          }
        }
      }
    },
  },
} satisfies AuthoredEffect
