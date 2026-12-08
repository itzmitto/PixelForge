import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 44127
const random = seeded(seed)
const tau = Math.PI * 2

const motes = Array.from({ length: 140 }, () => ({
  angle: random() * tau,
  radius: 10 + random() * 56,
  offset: random(),
  speed: 0.35 + random() * 0.85,
  size: random(),
  wobble: random() * 2 - 1,
}))

const feathers = Array.from({ length: 42 }, () => ({
  offset: random(),
  side: random() * 2 - 1,
  sway: random() * 2 - 1,
  size: random(),
  drift: 0.35 + random() * 0.75,
}))

const sparks = Array.from({ length: 88 }, () => ({
  offset: random(),
  angle: random() * tau,
  speed: 0.2 + random() * 0.8,
  size: random(),
}))

const clamp = (n: number) => Math.max(0, Math.min(1, n))

export default {
  id: 'seraphic-halo',
  name: 'Seraphic Halo',
  category: 'Holy',
  tags: ['Character Effects'],

  description:
    'A vast holy aura of rotating halos, descending feathers and radiant celestial light.',

  size: [192, 192],
  origin: [96, 96],
  seed,
  span: 2,
  frames: 600,
  poster: 180,
  loop: true,

  palette: [
    '#2a1a0c',
    '#8a5a18',
    '#d89a2f',
    '#f3d86a',
    '#fff1b3',
    '#fffdf0',
  ],

  program: {
    draw(p, phase, layer, c) {
      const t = (phase % 1) * tau
      const pulse = 0.78 + Math.sin(t * 2) * 0.22
      const pulse2 = 0.72 + Math.sin(t * 3 + 1.1) * 0.28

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
          28,
          22,
          [255, 225, 120],
          0.18 + pulse * 0.08,
        )

        p.glow(
          0,
          -6,
          48,
          34,
          [255, 214, 96],
          0.08 + pulse2 * 0.06,
        )

        // Soft outer radiance
        for (let i = 0; i < 96; i++) {
          const a = i / 96 * tau
          const r = 42 + Math.sin(t + i * 0.6) * 3
          plot(
            Math.cos(a) * r,
            Math.sin(a) * r * 0.72,
            i % 4 === 0 ? 4 : 3,
            0.10 + pulse * 0.06,
          )
        }

        // Floating ambient sparks
        for (const spark of sparks) {
          const age = (phase + spark.offset) % 1
          const r = 12 + age * 44 * spark.speed
          const a = spark.angle + age * 1.2
          const x = Math.cos(a) * r
          const y = Math.sin(a) * r * 0.7 - age * 10

          const opacity =
            Math.sin(Math.PI * age) *
            (0.14 + spark.size * 0.18)

          const color =
            spark.size > 0.78 ? 5 :
            spark.size > 0.42 ? 4 : 3

          plot(x, y, color, opacity)
        }
      }

      if (layer === 'front') {
        // Core light
        p.ellipse(0, 0, 12 + pulse * 2, 9 + pulse * 1.5, (x, y, d) => {
          const color =
            d < 0.16 ? 5 :
            d < 0.34 ? 4 :
            d < 0.58 ? 3 :
            d < 0.82 ? 2 : 1

          plot(x, y, color, 0.24 + pulse * 0.18)
        })

        // Main rotating halo
        for (let i = 0; i < 88; i++) {
          const a = i / 88 * tau + t
          const r = 26 + Math.sin(t * 2 + i * 0.4) * 1.5
          const x = Math.cos(a) * r
          const y = Math.sin(a) * r * 0.52 - 4

          plot(x, y, i % 6 === 0 ? 5 : 4, 0.42 + pulse * 0.18)

          if (i % 8 === 0) {
            plot(x, y - 1, 3, 0.22 + pulse * 0.12)
          }
        }

        // Secondary halo
        for (let i = 0; i < 64; i++) {
          const a = i / 64 * tau - t
          const r = 39 + Math.sin(t * 3 + i * 0.3) * 2
          const x = Math.cos(a) * r
          const y = Math.sin(a) * r * 0.62 + 10

          plot(x, y, i % 5 === 0 ? 4 : 3, 0.20 + pulse2 * 0.12)
        }

        // Vertical radiant rays
        for (let ray = 0; ray < 14; ray++) {
          const a = ray / 14 * tau + t
          const length = 24 + Math.sin(ray * 2 + t * 2) * 5 + pulse * 10

          for (let j = 0; j < 24; j++) {
            const u = j / 23
            const r = 10 + u * length
            const x = Math.cos(a) * r
            const y = Math.sin(a) * r * 0.72

            const color =
              u < 0.25 ? 5 :
              u < 0.55 ? 4 : 3

            plot(x, y, color, (1 - u) * (0.20 + pulse * 0.16))
          }
        }

        // Orbiting holy motes
        for (const mote of motes) {
          const a =
            mote.angle +
            t * (mote.speed > 0.8 ? 2 : 1) +
            Math.sin(t * 2 + mote.wobble * 4) * 0.08

          const r =
            mote.radius +
            Math.sin(t * 3 + mote.offset * tau) * (2 + mote.size * 2)

          const x = Math.cos(a) * r
          const y = Math.sin(a) * r * 0.68 + Math.sin(t * 2 + mote.offset * 8) * 2

          const opacity =
            0.16 +
            Math.sin(t * 4 + mote.offset * tau) ** 2 * (0.10 + mote.size * 0.20)

          const color =
            mote.size > 0.82 ? 5 :
            mote.size > 0.52 ? 4 :
            mote.size > 0.24 ? 3 : 2

          plot(x, y, color, opacity)

          if (mote.size > 0.88) {
            plot(x + 1, y, 4, opacity * 0.45)
            plot(x, y + 1, 3, opacity * 0.35)
          }
        }

        // Falling feathers
        for (const feather of feathers) {
          const age = (phase + feather.offset) % 1
          const x =
            feather.side * (10 + age * 34) +
            Math.sin(age * 8 + feather.sway * 5) * 6

          const y = -46 + age * (88 * feather.drift)

          const opacity = Math.sin(Math.PI * age) * (0.22 + feather.size * 0.34)

          const color =
            feather.size > 0.82 ? 5 :
            feather.size > 0.46 ? 4 : 3

          for (let k = 0; k < 4; k++) {
            plot(
              x - feather.side * k,
              y + k,
              color,
              opacity * (1 - k * 0.18),
            )
          }

          plot(x, y + 4, 2, opacity * 0.35)
        }

        // Small cross flares
        for (let flare = 0; flare < 10; flare++) {
          const a = flare / 10 * tau + t
          const r = 18 + flare * 4.2 + Math.sin(t * 2 + flare) * 2
          const x = Math.cos(a) * r
          const y = Math.sin(a) * r * 0.66

          const opacity = 0.12 + Math.max(0, Math.sin(t * 3 + flare)) ** 5 * 0.42
          if (opacity < 0.14) continue

          plot(x, y, 5, opacity)
          plot(x + 1, y, 4, opacity * 0.7)
          plot(x - 1, y, 4, opacity * 0.7)
          plot(x, y + 1, 3, opacity * 0.55)
          plot(x, y - 1, 3, opacity * 0.55)
        }
      }
    },
  },
} satisfies AuthoredEffect
