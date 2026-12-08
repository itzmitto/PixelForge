import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 87219
const random = seeded(seed)
const tau = Math.PI * 2

const embers = Array.from({ length: 180 }, () => ({
  angle: random() * tau,
  speed: 0.2 + random() * 0.8,
  offset: random(),
  heat: random(),
  size: random(),
  drift: random() * 2 - 1,
}))

const clamp = (n: number) =>
  Math.max(0, Math.min(1, n))

const ease = (n: number) =>
  1 - (1 - clamp(n)) ** 3

export default {
  id: 'fire-phoenix',
  name: 'Fire Phoenix',
  category: 'Fire',
  tags: ['Projectiles', 'Character Effects'],

  description:
    'A legendary phoenix emerges from sacred flames, spreads its burning wings and ascends before dissolving into incandescent feathers.',

  size: [192, 192],
  origin: [96, 96],
  seed,
  span: 2,
  frames: 150,
  poster: 62,
  loop: false,

  palette: [
    '#42101a',
    '#a52619',
    '#ee4916',
    '#ff9526',
    '#ffda68',
    '#fff8d6',
  ],

  program: {
    draw(p, phase, layer, c) {
      if (phase >= 0.98) return

      const birth = ease(phase / 0.24)
      const spread = ease((phase - 0.15) / 0.26)
      const ascent = ease((phase - 0.36) / 0.40)
      const dissolve = clamp((phase - 0.72) / 0.26)

      const fade = (1 - dissolve) ** 2
      const strength = birth * fade

      const cy = 32 - ascent * 65

      const flap =
        Math.sin(phase * tau * 3.2)

      const wingOpen =
        spread * (0.84 + flap * 0.16)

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

      // Integer-raster flame brush.
      const brush = (
        x: number,
        y: number,
        radius: number,
        color: number,
        opacity: number,
      ) => {
        const r = Math.ceil(radius)

        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > radius * radius) {
              continue
            }

            plot(x + dx, y + dy, color, opacity)
          }
        }
      }

      // Summoning flames and atmospheric light.
      if (layer === 'back') {
        p.glow(
          0, Math.round(cy),
          35, 29,
          [255, 91, 18],
          strength * 0.4,
        )

        const ignition =
          birth * (1 - clamp(phase / 0.42))

        for (let i = 0; i < 80; i++) {
          const a = i / 80 * tau
          const radius = 8 + birth * 29

          const x = Math.cos(a) * radius
          const y = 52 + Math.sin(a) * radius * 0.22

          plot(x, y, i % 4 === 0 ? 4 : 2, ignition)

          if (i % 3 === 0) {
            plot(x, y - 2, 3, ignition * 0.7)
          }
        }
      }

      // Long individual tail feathers.
      if (layer === 'back') {
        for (let feather = -3; feather <= 3; feather++) {
          const length =
            (23 + (3 - Math.abs(feather)) * 7) *
            birth

          for (let j = 0; j < 42; j++) {
            const u = j / 41

            const x =
              feather * (2 + u * 4) +
              Math.sin(
                u * 7 - phase * 25 + feather
              ) * u * 6

            const y = cy + 10 + length * u

            const radius =
              (3.4 - u * 3) * birth

            const opacity =
              strength * (1 - u * 0.72)

            brush(x, y, radius + 1, 1, opacity)
            brush(x, y, radius, 2, opacity)
            brush(x, y, radius * 0.6, 3, opacity)
            plot(x, y, 4, opacity * (1 - u))
          }
        }
      }

      // Two articulated wings made of burning feathers.
      if (layer === 'front') {
        for (const side of [-1, 1]) {
          for (let feather = 10; feather >= 0; feather--) {
            const f = feather / 10

            const reach =
              (65 - f * 30) * wingOpen

            const rise =
              (-35 + f * 57 + flap * 11) *
              spread

            for (let j = 0; j < 48; j++) {
              const u = j / 47

              const curve =
                Math.sin(u * Math.PI) *
                (8 + f * 5)

              const flicker =
                Math.sin(
                  u * 14 - phase * 34 + feather * 2
                ) * u * 2

              const x =
                side * (4 + reach * u)

              const y =
                cy +
                f * 9 +
                rise * u -
                curve +
                flicker

              const radius =
                (2 + Math.sin(u * Math.PI) * 3) *
                (1 - u * 0.85) *
                birth

              const opacity =
                strength * (1 - u * 0.25)

              brush(x, y, radius + 1, 0, opacity)
              brush(x, y, radius, 1, opacity)
              brush(x, y, radius * 0.82, 2, opacity)
              brush(x, y - 1, radius * 0.48, 3, opacity)

              if (u < 0.8 && feather % 2 === 0) {
                plot(x, y - 1, 4, opacity)
              }

              if (feather < 3 && u < 0.55) {
                plot(x, y - 2, 5, opacity * 0.8)
              }
            }
          }
        }

        // Phoenix torso.
        for (let y = -14; y <= 17; y++) {
          const width =
            Math.sin(
              ((y + 14) / 31) * Math.PI
            ) * 7 * birth

          for (
            let x = -Math.floor(width);
            x <= Math.floor(width);
            x++
          ) {
            const d = Math.abs(x) / (width + 1)

            const color =
              d < 0.2 ? 5 :
              d < 0.45 ? 4 :
              d < 0.75 ? 3 : 2

            plot(x, cy + y, color, strength)
          }
        }

        // Curved neck and recognizable bird head.
        brush(1, cy - 14, 5 * birth, 2, strength)
        brush(2, cy - 19, 5 * birth, 3, strength)
        brush(4, cy - 24, 6 * birth, 3, strength)
        brush(5, cy - 25, 4 * birth, 4, strength)

        if (birth > 0.55) {
          // Bright eye.
          plot(7, cy - 26, 0, strength)
          plot(8, cy - 27, 5, strength)

          // Hooked beak.
          for (let x = 9; x <= 14; x++) {
            plot(x, cy - 23, 4, strength)

            if (x < 13) {
              plot(x, cy - 22, 3, strength)
            }
          }

          plot(14, cy - 22, 3, strength)
          plot(13, cy - 21, 2, strength)
        }

        // Three burning crown feathers.
        for (let crest = 0; crest < 3; crest++) {
          for (let j = 0; j < 14; j++) {
            const u = j / 13

            const x =
              3 - crest * 3 -
              u * (4 + crest * 2) +
              Math.sin(u * 5 - phase * 23) * u

            const y =
              cy - 27 -
              u * (7 + crest * 3) * birth

            brush(
              x, y,
              (1 - u) * 2,
              3 + crest % 2,
              strength * (1 - u * 0.55),
            )
          }
        }
      }

      // Detached embers and burning feather fragments.
      for (const particle of embers) {
        const age =
          (phase * 2.4 + particle.offset) % 1

        const distance =
          (12 + spread * 35 + dissolve * 18) *
          particle.speed * age

        const x =
          Math.cos(particle.angle) * distance +
          particle.drift * age * 8

        const y =
          cy +
          Math.sin(particle.angle) * distance +
          age * 17

        if (
          (particle.offset > 0.5) !==
          (layer === 'front')
        ) continue

        const opacity =
          strength *
          Math.sin(Math.PI * age)

        const heat =
          particle.heat * (1 - age)

        const color =
          heat > 0.65 ? 5 :
          heat > 0.35 ? 4 :
          heat > 0.15 ? 3 : 2

        plot(x, y, color, opacity)

        if (particle.size > 0.78) {
          plot(x - 1, y + 1, 2, opacity * 0.7)
          plot(x, y + 1, 3, opacity * 0.7)
        }
      }

      // Final burst of incandescent feathers.
      if (phase > 0.72 && layer === 'front') {
        const release =
          ease((phase - 0.72) / 0.26)

        for (let i = 0; i < 36; i++) {
          const a = i / 36 * tau

          const radius =
            14 + release *
            (34 + Math.sin(i * 7) * 11)

          const x = Math.cos(a) * radius
          const y = cy + Math.sin(a) * radius * 0.78

          for (let k = 0; k < 4; k++) {
            plot(
              x - Math.cos(a) * k,
              y - Math.sin(a) * k,
              k === 0 ? 5 : 3,
              fade * (1 - k / 4),
            )
          }
        }
      }
    },
  },
} satisfies AuthoredEffect
