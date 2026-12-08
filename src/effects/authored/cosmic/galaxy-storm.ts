import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 52819
const random = seeded(seed)
const tau = Math.PI * 2

const dust = Array.from({ length: 240 }, () => ({
  arm: Math.floor(random() * 3),
  radius: random(),
  offset: (random() - 0.5) * 0.65,
  drift: random(),
  brightness: random(),
  size: random(),
}))

const stars = Array.from({ length: 32 }, () => ({
  angle: random() * tau,
  radius: 15 + random() * 56,
  pulse: random(),
}))

const clamp = (n: number) =>
  Math.max(0, Math.min(1, n))

const ease = (n: number) =>
  1 - (1 - clamp(n)) ** 3

export default {
  id: 'galaxy-storm',
  name: 'Galaxy Storm',
  category: 'Cosmic',
  tags: ['Impacts'],

  description:
    'Three stellar spiral arms unfold into a violent storm of cosmic dust, electric arcs and radiant stars.',

  size: [192, 192],
  origin: [96, 96],
  seed,
  span: 2,
  frames: 120,
  poster: 45,
  loop: false,

  palette: [
    '#10152f',
    '#293b85',
    '#6354ce',
    '#aa78ef',
    '#72dcff',
    '#f0faff',
  ],

  program: {
    draw(p, phase, layer, c) {
      if (phase >= 0.98) return

      const charge = ease(phase / 0.22)
      const release = ease((phase - 0.12) / 0.36)
      const decay = clamp((phase - 0.70) / 0.28)
      const fade = (1 - decay) ** 2

      const strength = charge * fade
      const scale = 0.12 + release * 0.88
      const rotation = phase * tau * 1.7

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

      // Diffuse cosmic illumination.
      if (layer === 'back') {
        p.glow(
          0, 0,
          30 + release * 44,
          22 + release * 26,
          [92, 63, 225],
          strength * 0.24,
        )

        p.glow(
          0, 0, 19, 16,
          [89, 190, 255],
          strength * 0.38,
        )
      }

      // Three flowing spiral arms.
      for (let arm = 0; arm < 3; arm++) {
        const baseAngle = arm * tau / 3

        for (let i = 0; i < 90; i++) {
          const u = i / 89

          const radius =
            (5 + u * 68) * scale

          const angle =
            baseAngle +
            rotation +
            u * 4.8

          const ripple =
            Math.sin(u * 24 - phase * 25 + arm)

          const width =
            (2 + u * 5) *
            Math.sin(Math.PI * u) *
            scale

          const x = Math.cos(angle) * radius
          const y = Math.sin(angle) * radius * 0.74

          const isFront = Math.sin(angle) >= 0

          if (isFront !== (layer === 'front')) {
            continue
          }

          for (
            let k = -Math.ceil(width);
            k <= Math.ceil(width);
            k++
          ) {
            const distance =
              Math.abs(k) / (width + 1)

            const density =
              Math.sin(i * 7.13 + k * 3.2 + arm)

            if (distance > 0.5 && density < -0.3) {
              continue
            }

            const color =
              distance < 0.18 ? 4 :
              distance < 0.40 ? 3 :
              distance < 0.75 ? 2 : 1

            const opacity =
              strength *
              (1 - u * 0.6) *
              (1 - distance * 0.65)

            plot(
              x + Math.cos(angle + 1.2) * k,
              y + Math.sin(angle + 1.2) * k +
                ripple * u * 2,
              color,
              opacity,
            )
          }
        }
      }

      // Independent stellar dust.
      for (const particle of dust) {
        const u = particle.radius

        const angle =
          particle.arm * tau / 3 +
          rotation +
          u * 4.8 +
          particle.offset

        const radius =
          (8 + u * 67 + decay * 7) * scale

        const x =
          Math.cos(angle) * radius +
          Math.sin(phase * 18 + particle.drift * 12) * 3

        const y =
          Math.sin(angle) * radius * 0.78

        if (
          (Math.sin(angle) >= 0) !==
          (layer === 'front')
        ) continue

        const pulse =
          0.4 + 0.6 *
          Math.sin(
            phase * tau * 3 +
            particle.drift * tau,
          ) ** 2

        const color =
          particle.brightness > 0.88 ? 5 :
          particle.brightness > 0.55 ? 4 :
          particle.brightness > 0.3 ? 3 : 2

        const opacity = strength * pulse

        plot(x, y, color, opacity)

        if (particle.size > 0.94) {
          plot(x + 1, y, color, opacity * 0.6)
          plot(x, y + 1, color, opacity * 0.6)
        }
      }

      if (layer !== 'front') return

      // Bright stellar nucleus.
      const coreRadius =
        3 + charge * 6 +
        Math.sin(phase * 38) * 1.2

      p.ellipse(
        0, 0,
        coreRadius,
        coreRadius * 0.75,
        (x, y, d) => {
          const color =
            d < 0.25 ? 5 :
            d < 0.48 ? 4 :
            d < 0.75 ? 3 : 2

          plot(x, y, color, strength)
        },
      )

      // Cross-shaped flashes throughout the storm.
      for (const star of stars) {
        const angle = star.angle + rotation * 0.65

        const radius =
          star.radius * scale

        const x = Math.cos(angle) * radius
        const y = Math.sin(angle) * radius * 0.78

        const pulse = Math.max(
          0,
          Math.sin(
            phase * tau * 4 + star.pulse * tau,
          ),
        ) ** 6

        const opacity =
          strength * pulse * release

        if (opacity < 0.12) continue

        plot(x, y, 5, opacity)

        const reach = 1 + Math.floor(pulse * 3)

        for (let k = 1; k <= reach; k++) {
          const a = opacity * (1 - k / (reach + 1))

          plot(x + k, y, 4, a)
          plot(x - k, y, 4, a)
          plot(x, y + k, 3, a)
          plot(x, y - k, 3, a)
        }

        p.glow(
          Math.round(x),
          Math.round(y),
          5, 5,
          [130, 170, 255],
          opacity * 0.2,
        )
      }

      // Short-lived energy discharges.
      for (let arc = 0; arc < 9; arc++) {
        const pulse = Math.max(
          0,
          Math.sin(phase * 37 + arc * 2.7),
        ) ** 8

        if (pulse < 0.15) continue

        const angle =
          arc * tau / 9 + rotation

        for (let j = 0; j < 20; j++) {
          const u = j / 19

          const radius =
            (9 + u * 51) * scale

          const bend =
            Math.sin(j * 2.8 + arc) *
            u * 0.12

          plot(
            Math.cos(angle + bend) * radius,
            Math.sin(angle + bend) * radius * 0.74,
            j % 3 === 0 ? 5 : 4,
            pulse * strength *
              release * (1 - u * 0.5),
          )
        }
      }
    },
  },
} satisfies AuthoredEffect
