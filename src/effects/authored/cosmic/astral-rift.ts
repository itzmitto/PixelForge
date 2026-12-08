import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 68142
const random = seeded(seed)

const debris = Array.from({ length: 130 }, () => ({
  side: random() > 0.5 ? 1 : -1,
  height: random() * 2 - 1,
  speed: 0.2 + random() * 0.8,
  offset: random(),
  size: 1 + Math.floor(random() * 3),
}))

const clamp = (n: number) =>
  Math.max(0, Math.min(1, n))

const ease = (n: number) =>
  1 - (1 - clamp(n)) ** 3

export default {
  id: 'astral-rift',
  name: 'Astral Rift',
  category: 'Cosmic',
  tags: ['Portals', 'Impacts'],

  description:
    'A jagged tear in space opens into an unstable astral dimension and releases violent streams of cosmic energy.',

  size: [192, 192],
  origin: [96, 96],
  seed,
  span: 2,
  frames: 108,
  poster: 42,
  loop: false,

  palette: [
    '#090b20',
    '#30245f',
    '#6545b5',
    '#b277ef',
    '#8edfff',
    '#f5ffff',
  ],

  program: {
    draw(p, phase, layer, c) {
      if (phase >= 0.98) return

      const opening = ease(phase / 0.32)

      const closing =
        clamp((phase - 0.68) / 0.30)

      const fade = (1 - closing) ** 1.6

      const height =
        (3 + opening * 61) *
        (1 - closing * 0.85)

      const width =
        (1 + opening * 16) *
        (1 - closing)

      const pulse =
        0.8 + Math.sin(phase * 48) * 0.2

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

      const center = (y: number) =>
        Math.sin(y * 0.095 + phase * 12) *
          5 * opening +
        Math.sin(y * 0.24 - phase * 17) *
          3 * opening

      // Light leaking from the broken dimension.
      if (layer === 'back') {
        p.glow(
          0, 0,
          23 + opening * 20,
          height + 12,
          [112, 62, 255],
          opening * fade * 0.5,
        )

        for (
          let y = -Math.floor(height);
          y <= Math.floor(height);
          y++
        ) {
          const taper =
            Math.max(
              0,
              1 - Math.abs(y) / height,
            ) ** 0.7

          const spread =
            width * taper * 2.1

          for (
            let x = -Math.floor(spread);
            x <= Math.floor(spread);
            x++
          ) {
            const distance =
              Math.abs(x) / (spread + 1)

            const turbulence =
              Math.sin(x * 2.1 + y * 0.8 + phase * 30)

            if (distance > 0.45 && turbulence < 0) {
              continue
            }

            plot(
              center(y) + x,
              y,
              distance < 0.4 ? 2 : 1,
              opening * fade *
                (1 - distance) * 0.5,
            )
          }
        }
      }

      // The jagged central rupture.
      if (layer === 'front') {
        for (
          let y = -Math.floor(height);
          y <= Math.floor(height);
          y++
        ) {
          const taper =
            Math.max(
              0,
              1 - Math.abs(y) / height,
            ) ** 0.65

          const jagged =
            0.72 +
            Math.sin(y * 0.79 + phase * 18) * 0.16 +
            Math.sin(y * 1.73 - phase * 24) * 0.12

          const half =
            Math.max(
              1,
              width * taper * jagged * pulse,
            )

          const cx = center(y)

          for (
            let x = -Math.ceil(half + 5);
            x <= Math.ceil(half + 5);
            x++
          ) {
            const d = Math.abs(x) - half

            let color: number
            let opacity = opening * fade

            if (d < -3) {
              color = 0
            } else if (d < -1) {
              color = 2
            } else if (d < 1) {
              color = 5
            } else if (d < 2) {
              color = 4
            } else if (d < 4) {
              color = 3
              opacity *= 0.75
            } else {
              color = 2
              opacity *= 0.35
            }

            plot(cx + x, y, color, opacity)
          }
        }

        // Branching space fractures.
        for (let crack = 0; crack < 12; crack++) {
          const flicker =
            Math.max(
              0,
              Math.sin(phase * 61 + crack * 2.9),
            ) ** 3

          if (flicker < 0.1) continue

          const side = crack % 2 === 0 ? 1 : -1
          const baseY = (crack / 11 * 2 - 1) * height

          for (let j = 0; j < 32; j++) {
            const u = j / 31

            const x =
              center(baseY) +
              side * (width + u * 33) * opening

            const y =
              baseY +
              Math.sin(u * 12 + crack) * u * 9

            plot(
              x, y,
              j % 4 === 0 ? 5 : 4,
              flicker * fade * opening * (1 - u),
            )
          }
        }
      }

      // Matter expelled from the astral dimension.
      for (const fragment of debris) {
        const age =
          (phase * 2.6 + fragment.offset) % 1

        const distance =
          width +
          age * fragment.speed * 51

        const y =
          fragment.height * height * 0.8 +
          Math.sin(age * 5 + fragment.offset * 8) * 9

        const x =
          center(y) +
          fragment.side * distance

        const opacity =
          opening * fade *
          Math.sin(Math.PI * age)

        const front = fragment.offset > 0.5

        if (front !== (layer === 'front')) {
          continue
        }

        const color =
          fragment.size === 3 ? 5 :
          fragment.size === 2 ? 4 : 3

        for (let j = 0; j < fragment.size; j++) {
          plot(
            x - fragment.side * j,
            y + j * 0.5,
            color,
            opacity * (1 - j * 0.2),
          )
        }

        if (fragment.size === 3) {
          p.glow(
            Math.round(x),
            Math.round(y),
            3, 3,
            [136, 124, 255],
            opacity * 0.15,
          )
        }
      }
    },
  },
} satisfies AuthoredEffect
