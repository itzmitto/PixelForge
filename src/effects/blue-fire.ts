import {
  cluster,
  line,
  noise,
  pixel,
  ring,
  TAU,
} from '../engine/pixels.ts'

import { plume } from '../engine/shapes.ts'
import type { DrawEffect } from '../engine/pixels.ts'

export const blueFire: DrawEffect = (ctx, t, p, [w, h]) => {
  const time = t * TAU
  const cx = w / 2
  const ground = h * 0.84
  const height = h * 0.65
  const breath = 1 + Math.sin(time * 2) * 0.08

  // Ground energy.
  ring(ctx, cx, ground, 23, 5, p[1])
  ring(ctx, cx, ground, 16, 3, p[3], 0, true)

  // Rising magical smoke.
  for (let i = 0; i < 16; i++) {
    const seed = i * 173
    const age = (noise(seed) + t) % 1

    const x =
      cx +
      Math.sin(age * 8 + time + i) *
        (4 + age * 15)

    const y = ground - age * height

    plume(
      ctx,
      x,
      y,
      3 + age * 6,
      2 + age * 5,
      age,
      p,
      seed,
    )
  }

  // Three independent flame tongues.
  for (let tongue = 0; tongue < 3; tongue++) {
    const offset = tongue - 1
    const reach = tongue === 1 ? 1 : 0.72

    for (let shade = 1; shade <= 5; shade++) {
      for (let i = 0; i < 38; i++) {
        const u = i / 37

        const wave =
          Math.sin(u * 8 - time * 3 + tongue * 2) *
          u * 13

        const x =
          cx +
          offset * (7 + u * 9) +
          wave

        const y =
          ground -
          u * height * reach * breath

        const taper =
          Math.pow(1 - u, 0.85)

        const width =
          (tongue === 1 ? 12 : 7) *
          taper *
          (1 - (shade - 1) * 0.18)

        const flicker =
          0.85 + noise(i * 71 + tongue * 193) * 0.3

        cluster(
          ctx,
          x + shade * 0.2,
          y,
          width * flicker,
          Math.max(0.7, 3.4 - shade * 0.4),
          p[shade],
          i * 71 + tongue * 193,
        )
      }
    }
  }

  // Floating embers and glowing sparks.
  for (let i = 0; i < 42; i++) {
    const seed = i * 317
    const age = (noise(seed) + t * (1 + i % 2)) % 1

    const x =
      cx +
      (noise(seed + 11) - 0.5) *
        (18 + age * 50) +
      Math.sin(age * 10 + time + i) * 5

    const y = ground - age * (height + 12)

    const color = age < 0.4 ? p[5] : p[3]

    if (i % 5 === 0) {
      line(ctx, [x, y + 3], [x, y], 1, p[2])
    }

    pixel(ctx, x, y, i % 7 === 0 ? 2 : 1, color)
  }

  // Bright energy at the base.
  cluster(ctx, cx, ground - 3, 10, 4, p[2], 123)
  cluster(ctx, cx, ground - 4, 6, 3, p[4], 456)
  cluster(ctx, cx, ground - 5, 3, 2, p[5], 789)
}
