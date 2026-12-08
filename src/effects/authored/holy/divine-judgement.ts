import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 58241
const random = seeded(seed)
const tau = Math.PI * 2

const feathers = Array.from({ length: 64 }, () => ({
  side: random() > 0.5 ? 1 : -1,
  offset: random(),
  drift: random() * 2 - 1,
  size: random(),
  rise: random(),
}))

const motes = Array.from({ length: 120 }, () => ({
  angle: random() * tau,
  radius: 8 + random() * 42,
  offset: random(),
  speed: 0.2 + random() * 0.8,
  size: random(),
}))

const shards = Array.from({ length: 90 }, () => ({
  angle: random() * tau,
  speed: 0.35 + random() * 0.95,
  size: random(),
}))

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const ease = (n: number) => 1 - (1 - clamp(n)) ** 3

export default {
  id: 'divine-judgement',
  name: 'Divine Judgement',
  category: 'Holy',
  tags: ['Impacts', 'Character Effects'],

  description:
    'A holy sigil charges before a radiant beam descends from the heavens and erupts into a divine blast with feathers and celestial motes.',

  size: [192, 192],
  origin: [96, 120],
  seed,
  span: 2,
  frames: 300,
  poster: 150,
  loop: false,

  palette: [
    '#2a180a',
    '#8b5a18',
    '#d69a2d',
    '#f1d86d',
    '#fff1b0',
    '#fffdf1',
  ],

  program: {
    draw(p, phase, layer, c) {
      if (phase >= 0.985) return

      const charge = ease(phase / 0.22)
      const descent = ease((phase - 0.20) / 0.20)
      const impact = ease((phase - 0.40) / 0.18)
      const bloom = ease((phase - 0.48) / 0.20)
      const decay = clamp((phase - 0.72) / 0.24)
      const fade = (1 - decay) ** 2

      const strength = Math.max(0, fade)
      const impactY = 26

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
        // ambient glow
        p.glow(
          0,
          impactY - 6,
          24 + bloom * 26,
          18 + bloom * 18,
          [255, 224, 124],
          (0.08 + bloom * 0.22) * strength,
        )

        // charging floor halo
        if (phase < 0.48) {
          for (let i = 0; i < 72; i++) {
            const a = i / 72 * tau + phase * tau * 0.5
            const r = 18 + charge * 18 + Math.sin(i * 0.9 + phase * 12) * 1.5
            const x = Math.cos(a) * r
            const y = impactY + Math.sin(a) * r * 0.35

            plot(
              x,
              y,
              i % 6 === 0 ? 4 : 3,
              charge * strength * 0.55,
            )
          }
        }

        // descending beam body
        if (phase > 0.18) {
          const topY = -90
          const bottomY = impactY - 8 + descent * 12
          const width = 6 + descent * 8 + Math.sin(phase * 22) * 1.5

          for (let y = topY; y <= bottomY; y++) {
            const u = (y - topY) / (bottomY - topY + 1)
            const flare = 1 - Math.abs(u - 0.72) * 1.2
            const half = Math.max(2, width * flare)

            for (let x = -Math.ceil(half); x <= Math.ceil(half); x++) {
              const d = Math.abs(x) / (half + 1)

              const color =
                d < 0.12 ? 5 :
                d < 0.30 ? 4 :
                d < 0.62 ? 3 : 2

              plot(
                x,
                y,
                color,
                descent * strength * (1 - d * 0.72) * 0.7,
              )
            }
          }
        }
      }

      if (layer === 'front') {
        // central sigil
        if (phase < 0.42) {
          for (let i = 0; i < 2; i++) {
            const spin = i === 0 ? 1 : -1
            for (let j = 0; j < 56; j++) {
              const a = j / 56 * tau + phase * tau * 0.8 * spin
              const r = (10 + i * 8) * (0.45 + charge * 0.55)

              plot(
                Math.cos(a) * r,
                impactY + Math.sin(a) * r * 0.44,
                i === 0 ? 4 : 3,
                charge * strength * 0.7,
              )
            }
          }

          for (let spoke = 0; spoke < 8; spoke++) {
            const a = spoke / 8 * tau + phase * 0.7
            for (let j = 0; j < 12; j++) {
              const u = j / 11
              const r = 4 + u * 18 * charge

              plot(
                Math.cos(a) * r,
                impactY + Math.sin(a) * r * 0.44,
                u < 0.4 ? 5 : 4,
                charge * strength * (1 - u * 0.55),
              )
            }
          }
        }

        // impact flash
        if (phase > 0.36) {
          const flash = clamp(1 - Math.abs(phase - 0.46) / 0.13)

          if (flash > 0) {
            p.ellipse(
              0,
              impactY,
              10 + flash * 22,
              8 + flash * 18,
              (x, y, d) => {
                const color =
                  d < 0.18 ? 5 :
                  d < 0.38 ? 4 :
                  d < 0.66 ? 3 : 2

                plot(x, y, color, flash * strength)
              },
            )
          }
        }

        // holy shockwave ring
        if (phase > 0.42) {
          const ring = bloom
          const radius = 8 + ring * 46

          for (let i = 0; i < 104; i++) {
            const a = i / 104 * tau
            const x = Math.cos(a) * radius
            const y = impactY + Math.sin(a) * radius * 0.42

            plot(
              x,
              y,
              i % 5 === 0 ? 5 : 4,
              strength * (1 - ring * 0.55),
            )

            if (i % 3 === 0) {
              plot(
                x,
                y - 1,
                3,
                strength * (1 - ring * 0.65) * 0.5,
              )
            }
          }
        }

        // upward holy burst
        if (phase > 0.40) {
          for (const shard of shards) {
            const dist = bloom * 52 * shard.speed
            const x = Math.cos(shard.angle) * dist
            const y =
              impactY +
              Math.sin(shard.angle) * dist * 0.78 -
              bloom * 10

            const color =
              shard.size > 0.75 ? 5 :
              shard.size > 0.42 ? 4 : 3

            plot(x, y, color, strength * (1 - bloom * 0.32))

            if (shard.size > 0.78) {
              plot(x + 1, y, 4, strength * 0.35)
            }
          }
        }

        // orbiting celestial motes
        for (const mote of motes) {
          const age = (phase + mote.offset) % 1
          const a = mote.angle + age * tau * mote.speed
          const r = mote.radius + Math.sin(age * tau * 2 + mote.offset * 8) * 2
          const x = Math.cos(a) * r
          const y = impactY - 10 + Math.sin(a) * r * 0.65

          const opacity =
            Math.sin(Math.PI * age) *
            (0.08 + mote.size * 0.18) *
            strength

          const color =
            mote.size > 0.82 ? 5 :
            mote.size > 0.45 ? 4 : 3

          plot(x, y, color, opacity)
        }

        // falling feathers in the ending
        if (phase > 0.54) {
          for (const feather of feathers) {
            const age = ((phase - 0.54) / 0.44 + feather.offset) % 1
            const x =
              feather.side * (8 + age * 34) +
              Math.sin(age * 8 + feather.drift * 5) * 4

            const y =
              impactY - 36 + age * (68 + feather.rise * 26)

            const opacity =
              Math.sin(Math.PI * age) *
              (0.15 + feather.size * 0.26) *
              strength

            const color =
              feather.size > 0.8 ? 5 :
              feather.size > 0.42 ? 4 : 3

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
        }
      }
    },
  },
} satisfies AuthoredEffect
