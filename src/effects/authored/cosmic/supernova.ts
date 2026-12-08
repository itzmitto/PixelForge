import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 93751
const random = seeded(seed)
const tau = Math.PI * 2

const fragments = Array.from({ length: 180 }, () => ({
  angle: random() * tau,
  speed: 0.25 + random() * 0.75,
  heat: random(),
  size: 1 + Math.floor(random() * 3),
  drift: random() - 0.5,
}))

const clamp = (n: number) =>
  Math.max(0, Math.min(1, n))

export default {
  id: 'supernova',
  name: 'Supernova',
  category: 'Cosmic',
  tags: ['Impacts'],

  description:
    'A dying star collapses before erupting into incandescent plasma, stellar fragments and expanding shockwaves.',

  size: [192, 192],
  origin: [96, 96],
  seed,
  span: 2,
  frames: 120,
  poster: 40,
  loop: false,

  palette: [
    '#351128',
    '#92263e',
    '#e34b32',
    '#ff963e',
    '#ffdb78',
    '#fffce5',
  ],

  program: {
    draw(p, phase, layer, c) {
      if (phase >= 0.98) return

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

      // Phase 1: the star becomes unstable.
      if (phase < 0.28) {
        const charge = clamp(phase / 0.28)
        const appear = clamp(phase / 0.05)
        const radius =
          25 - charge * 19 +
          Math.sin(phase * 85) * 2

        if (layer === 'back') {
          p.glow(
            0, 0,
            38, 38,
            [255, 91, 39],
            appear * (0.25 + charge * 0.3),
          )

          for (const fragment of fragments) {
            const a =
              fragment.angle + charge * 3

            const r =
              radius +
              (1 - charge) *
              fragment.speed * 37

            plot(
              Math.cos(a) * r,
              Math.sin(a) * r,
              fragment.heat > 0.6 ? 4 : 2,
              appear * 0.7,
            )
          }
        }

        if (layer === 'front') {
          p.ellipse(
            0, 0,
            radius,
            radius,
            (x, y, d) => {
              const turbulence =
                Math.sin(x * 0.8 + phase * 70) *
                Math.cos(y * 0.7 - phase * 50)

              const heat = 1 - d + turbulence * 0.2

              const color =
                heat > 0.8 ? 5 :
                heat > 0.6 ? 4 :
                heat > 0.4 ? 3 :
                heat > 0.2 ? 2 : 1

              plot(x, y, color, appear)
            },
          )
        }

        return
      }

      // Phase 2: violent stellar expansion.
      const u = clamp((phase - 0.28) / 0.70)
      const expansion = 1 - (1 - u) ** 3
      const fade = (1 - u) ** 1.8
      const flash = clamp(1 - u * 6)

      if (layer === 'back') {
        p.glow(
          0, 0,
          24 + expansion * 51,
          24 + expansion * 51,
          [255, 90, 30],
          fade * 0.65,
        )

        // Multiple broken shockwaves.
        for (let wave = 0; wave < 3; wave++) {
          const age =
            clamp(u * 1.5 - wave * 0.17)

          if (age <= 0) continue

          const radius =
            7 + age * (68 - wave * 9)

          for (let i = 0; i < 160; i++) {
            const angle = i / 160 * tau

            const distortion =
              Math.sin(angle * 13 + wave * 5) * 2

            if (
              Math.sin(i * 3.17 + wave * 2) <
              -0.75
            ) continue

            const r = radius + distortion

            plot(
              Math.cos(angle) * r,
              Math.sin(angle) * r,
              wave === 0 ? 3 : 2,
              fade * (1 - age) * 0.8,
            )

            if (i % 3 === 0) {
              plot(
                Math.cos(angle) * (r - 1),
                Math.sin(angle) * (r - 1),
                4,
                fade * (1 - age) * 0.5,
              )
            }
          }
        }

        // Expanding plasma tendrils.
        for (let ray = 0; ray < 17; ray++) {
          const angle = ray / 17 * tau

          const length =
            (12 + expansion * 53) *
            (0.65 + Math.sin(ray * 7.3) ** 2 * 0.35)

          for (let j = 0; j < 42; j++) {
            const v = j / 41
            const r = v * length

            const bend =
              Math.sin(v * 7 + ray * 2) *
              u * 0.25

            const a = angle + bend

            const width =
              Math.sin(v * Math.PI) *
              (3 + flash * 3) *
              fade

            for (
              let k = -Math.ceil(width);
              k <= Math.ceil(width);
              k++
            ) {
              plot(
                Math.cos(a) * r +
                  Math.cos(a + Math.PI / 2) * k,
                Math.sin(a) * r +
                  Math.sin(a + Math.PI / 2) * k,
                Math.abs(k) < 1 ? 4 : 2,
                fade * (1 - v * 0.65),
              )
            }
          }
        }
      }

      if (layer !== 'front') return

      // Incandescent explosion core.
      if (flash > 0) {
        const radius =
          5 + Math.sin(Math.PI * clamp(u * 3)) * 27

        p.ellipse(
          0, 0,
          radius,
          radius,
          (x, y, d) => {
            const edge =
              Math.sin(x * 1.7 + y * 0.9) * 0.12

            if (d > 0.88 + edge) return

            const color =
              d < 0.35 ? 5 :
              d < 0.60 ? 4 :
              d < 0.78 ? 3 : 2

            plot(x, y, color, flash)
          },
        )
      }

      // Hot stellar debris.
      for (const fragment of fragments) {
        const angle =
          fragment.angle + fragment.drift * u

        const distance =
          (7 + expansion * 68) *
          fragment.speed

        const x = Math.cos(angle) * distance
        const y = Math.sin(angle) * distance

        const heat =
          fragment.heat * (1 - u)

        const color =
          heat > 0.75 ? 5 :
          heat > 0.5 ? 4 :
          heat > 0.25 ? 3 : 2

        for (let k = 0; k < fragment.size + 2; k++) {
          plot(
            x - Math.cos(angle) * k,
            y - Math.sin(angle) * k,
            color,
            fade * (1 - k / (fragment.size + 3)),
          )
        }

        if (fragment.heat > 0.92) {
          p.glow(
            Math.round(x),
            Math.round(y),
            4, 4,
            [255, 155, 55],
            fade * 0.22,
          )
        }
      }
    },
  },
} satisfies AuthoredEffect
