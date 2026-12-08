import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 8917
const random = seeded(seed)

const particles = Array.from({ length: 85 }, () => ({
  angle: random() * Math.PI * 2,
  speed: 0.25 + random() * 0.75,
  offset: random(),
  size: random(),
}))

const clamp = (n: number) => Math.max(0, Math.min(1, n))

export default {
  id: 'astral-comet',
  name: 'Astral Comet',
  category: 'Cosmic',
  tags: ['Projectiles', 'Impacts'],

  description:
    'A crystalline celestial projectile tears through space and releases a burst of stellar fragments.',

  size: [192, 192],
  origin: [96, 96],
  seed,
  span: 2,
  frames: 90,
  poster: 34,
  loop: false,

  palette: [
    '#141735',
    '#34358f',
    '#7655db',
    '#b18bff',
    '#83deff',
    '#f1fbff',
  ],

  program: {
    draw(p, phase, layer, c) {
      const plot = (
        x: number,
        y: number,
        color: Parameters<typeof p.plot>[2],
        opacity = 1,
      ) => {
        p.plot(Math.round(x), Math.round(y), color, opacity)
      }

      if (phase >= 0.98) return

      const travel = clamp((phase - 0.12) / 0.43)
      const x = -44 + travel * 74
      const y = -48 + travel * 72

      // Anticipation and projectile flight.
      if (phase < 0.55) {
        const charge = clamp(phase / 0.12)
        const tailLength = 12 + travel * 31

        if (layer === 'back') {
          p.glow(
            x, y, 16, 16,
            [107, 89, 255],
            charge * 0.35,
          )

          for (let i = 0; i < 38; i++) {
            const u = i / 37
            const width =
              (1 - u) * 7 * charge

            const tx = x - u * tailLength
            const ty = y - u * tailLength * 0.9

            const wave =
              Math.sin(u * 18 - phase * 42) *
              u * 5

            for (
              let k = -Math.floor(width);
              k <= Math.floor(width);
              k++
            ) {
              const color =
                Math.abs(k) < width * 0.25
                  ? 4
                  : Math.abs(k) < width * 0.65
                    ? 2 : 1

              plot(
                tx + k,
                ty - k + wave,
                ink(c[color]),
                charge * (1 - u),
              )
            }
          }
        }

        if (layer === 'front') {
          // Irregular crystalline nucleus.
          p.ellipse(
            x, y,
            9 * charge + 0.1,
            7 * charge + 0.1,
            (px, py, d) => {
              const edge =
                Math.sin(px * 2 + py * 3) * 0.12

              if (d > 0.88 + edge) return

              const color =
                d < 0.28 ? 5 :
                d < 0.48 ? 4 :
                d < 0.72 ? 3 : 2

              plot(
                px, py,
                ink(c[color]),
                charge,
              )
            },
          )

          // Detached stardust.
          for (const particle of particles) {
            const u =
              (particle.offset + phase * 3) % 1

            const tx =
              x - u * tailLength +
              Math.cos(particle.angle) * u * 9

            const ty =
              y - u * tailLength +
              Math.sin(particle.angle) * u * 9

            plot(
              tx, ty,
              ink(c[particle.size > 0.7 ? 4 : 3]),
              charge * Math.sin(Math.PI * u),
            )
          }
        }

        return
      }

      // Stellar impact and dissipation.
      const impact = clamp((phase - 0.55) / 0.43)
      const fade = (1 - impact) ** 2

      const ix = 30
      const iy = 24

      if (layer === 'back') {
        p.glow(
          ix, iy,
          18 + impact * 20,
          15 + impact * 15,
          [129, 91, 255],
          fade * 0.7,
        )

        // Broken expanding shockwave.
        const radius = 5 + impact * 37

        for (let i = 0; i < 72; i++) {
          const a = i / 72 * Math.PI * 2

          if (Math.sin(i * 3.7 + impact * 9) < -0.5) {
            continue
          }

          plot(
            ix + Math.cos(a) * radius,
            iy + Math.sin(a) * radius * 0.65,
            ink(c[3]),
            fade,
          )
        }
      }

      if (layer === 'front') {
        const flash = clamp(1 - impact * 5)

        if (flash > 0) {
          p.ellipse(
            ix, iy,
            10 * flash,
            10 * flash,
            (px, py, d) => {
              plot(
                px, py,
                ink(c[d < 0.5 ? 5 : 4]),
                flash,
              )
            },
          )
        }

        // Expanding celestial fragments.
        for (const particle of particles) {
          const distance =
            (1 - (1 - impact) ** 2) *
            particle.speed * 45

          const dx =
            Math.cos(particle.angle) * distance

          const dy =
            Math.sin(particle.angle) * distance

          const color =
            particle.size > 0.8 ? 5 :
            particle.size > 0.4 ? 4 : 2

          plot(
            ix + dx,
            iy + dy,
            ink(c[color]),
            fade,
          )

          if (particle.size > 0.65) {
            plot(
              ix + dx * 0.94,
              iy + dy * 0.94,
              ink(c[3]),
              fade * 0.65,
            )

            plot(
              ix + dx + 1,
              iy + dy,
              ink(c[color]),
              fade * 0.8,
            )
          }
        }
      }
    },
  },
} satisfies AuthoredEffect
