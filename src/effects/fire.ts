import { clamp, debris, gleam, out, plume } from '../engine/shapes.ts'
import { burst, cluster, line, noise, pixel, ring, TAU } from '../engine/pixels.ts'
import type { DrawEffect, Palette, PixelContext } from '../engine/pixels.ts'

export function flame(ctx: PixelContext, x: number, y: number, rx: number, ry: number, p: Palette, seed: number) {
  cluster(ctx, x - 1, y + 1, rx, ry, p[1], seed)
  cluster(ctx, x + 0.5, y, rx * 0.86, ry * 0.88, p[2], seed + 17)
  cluster(ctx, x + rx * 0.13, y, rx * 0.63, ry * 0.7, p[3], seed + 49)
  cluster(ctx, x + rx * 0.25, y - 1, rx * 0.46, ry * 0.51, p[4], seed + 27)
  cluster(ctx, x + rx * 0.32, y - 1, rx * 0.25, ry * 0.32, p[5], seed + 97)
}

export const fireball: DrawEffect = (ctx, t, p) => {
  const x = 26 + Math.min(t / 0.82, 1) * 54
  const y = 44 - Math.sin(t * Math.PI) * 6
  const strength = Math.min(1, 0.32 + t * 9, (1 - t) * 7)
  const tick = Math.floor(t * 45)
  for (let i = 0; i < 27; i++) {
    const shift = (noise(i * 19) + t * (1 + i % 3 * 0.4)) % 1
    const px = x - shift * 55 * strength
    const py = y + (noise(i * 61) - 0.5) * (8 + 23 * shift) + Math.sin(i + t * 15) * 3
    if (i % 3 === 0) plume(ctx, px, py, 1 + shift * 4, 1 + shift * 3, shift * 0.75, p, i)
    line(ctx, [px - 2 - shift * 4, py + 1], [px, py], 1, p[i % 3 + 1])
    pixel(ctx, px + 1, py, 1, p[i % 3 + 3])
  }
  for (let i = 9; i >= 0; i--) {
    const lift = Math.sin(i * 0.72 + t * 15) * i * 0.47
    flame(ctx, x - i * 3.2 * strength, y + lift, (12 - i * 0.89) * strength, (9 - i * 0.72) * strength, p, tick + i * 129)
  }
  if (strength > 0.35) gleam(ctx, x + 7, y - 2, strength * 5, p)
  burst(ctx, x - 7, y, (t * 2) % 1, 26, p, 16, 163)
}

export const tornado: DrawEffect = (ctx, t, p) => {
  const time = t * TAU
  const cx = 55
  const ground = 69
  ring(ctx, cx, ground, 24 + Math.sin(time) * 3, 5, p[1], time, true)
  ring(ctx, cx, ground, 13, 3, p[2], -time, true)
  for (let i = 0; i < 42; i++) {
    const n = i * 319
    const h = (noise(n + 8) + t * (1 + i % 2)) % 1
    const a = h * 15 - time * 2 + noise(n + 66) * TAU
    const x = cx + h * 8 + Math.cos(a) * (8 + h * 27)
    const y = ground - h * 59 + Math.sin(a) * (2 + h * 4)
    if (i < 9) plume(ctx, x, y, 2 + h * 4, 2 + h * 3, h * 0.65, p, n)
    else {
      line(ctx, [x - Math.sin(a) * 3, y + 3], [x, y], 1, p[2 + i % 3])
      pixel(ctx, x, y, i % 5 === 0 ? 2 : 1, p[i % 3 + 3])
    }
  }
  const ribbon = Array.from({ length: 49 }, (_, i) => {
    const h = i / 48
    const a = h * 15 - time * 3
    const wave = Math.sin(a)
    const spine = cx - h * 5 + Math.sin(h * 6 + time) * h * 8
    return {
      x: spine + wave * (3 + h * 22),
      y: ground - h * 56 + Math.cos(a) * (1 + h * 4),
      back: spine - wave * (5 + h * 19),
      width: (4.2 + Math.sin(h * Math.PI) * 5) * (1 - h * 0.63),
      hot: 0.58 + 0.42 * Math.cos(a + 0.65),
    }
  })
  for (let i = 0; i < ribbon.length; i += 2) {
    const { back, y, width } = ribbon[i]
    cluster(ctx, back, y, width * 0.9, 2.4, p[1], i * 49)
    cluster(ctx, back + 1, y + 1, width * 0.52, 1.4, p[2], i * 125)
  }
  for (let shade = 1; shade <= 5; shade++) {
    for (let i = 0; i < ribbon.length; i++) {
      const { x, y, width, hot } = ribbon[i]
      if (shade === 5 && hot < 0.33) continue
      const taper = 1.14 - shade * 0.16
      const seed = i * 71 + Math.floor(t * 23) * 509 + shade * 17
      cluster(ctx, x + shade * 0.32, y - shade * 0.19, width * taper * (0.65 + hot * 0.42), taper * 3.2, p[shade], seed)
    }
  }
  burst(ctx, cx, ground - 3, (t * 2) % 1, 28, p, 22, 511)
}

export const firestorm: DrawEffect = (ctx, t, p, [w, h]) => {
  for (let i = 0; i < 12; i++) {
    const n = i * 117
    const age = (t + i * 0.137 + noise(n + 29) * 0.17) % 1
    const groundX = w * (0.09 + i / 11 * 0.8) + noise(n + 13) * 7
    const groundY = h * (0.59 + noise(n + 23) * 0.22)
    if (age < 0.56) {
      const travel = age / 0.56
      const x = groundX + (1 - travel) * w * 0.26
      const y = groundY - (1 - travel) * h * 0.88
      for (let j = 10; j >= 0; j--) flame(ctx, x + j * 2.2, y - j * 2.6, 6 - j * 0.48, 6 - j * 0.44, p, n + j)
      for (let j = 0; j < 5; j++) pixel(ctx, x + noise(n + j * 51) * 9, y - j * 5, 1, p[3 + j % 3])
    } else {
      const impact = (age - 0.56) / 0.44
      plume(ctx, groundX, groundY - impact * 14, 3 + impact * 7, 2 + impact * 4, impact, p, n)
      ring(ctx, groundX, groundY, 3 + impact * 13, 1 + impact * 4, p[impact < 0.42 ? 3 : 1], impact * 5, true)
      if (impact < 0.45) flame(ctx, groundX, groundY - 2, 8 * (1 - impact), 4, p, n)
      burst(ctx, groundX, groundY, impact, 23, p, 14, n)
    }
  }
}

export const pillar: DrawEffect = (ctx, t, p) => {
  const growth = Math.min(1, t * 9, (1 - t) * 3.9)
  const time = t * TAU
  ring(ctx, 56, 70, 9 + growth * 17, 4, p[2], time, true)
  ring(ctx, 56, 69, 7 + growth * 10, 2, p[3], -time, true)
  if (t < 0.25) gleam(ctx, 56, 68, 3 + t * 43, p)
  for (let i = 0; i < 16; i++) {
    const age = (noise(i * 57) + t) % 1
    plume(ctx, 56 + Math.sin(i * 12 + t * 7) * (7 + 12 * age), 66 - 57 * age, 2 + age * 6, 2 + age * 4, age, p, i * 77)
  }
  for (let i = 0; i < 30; i++) {
    const h = i / 29
    const y = 69 - h * 62 * growth
    const x = 56 + Math.sin(h * 13 + time * 3) * h * 7
    const width = growth * (12 * (1 - h) + 2)
    if (i % 3 === 0) {
      const side = i % 2 === 0 ? 1 : -1
      flame(ctx, x + width * side, y - growth * 3, width * 0.74, 3.6 * growth, p, i * 318)
    }
    flame(ctx, x, y, width, 3.3 * growth, p, i * 119 + Math.floor(t * 35))
  }
  burst(ctx, 56, 67, (t * 2) % 1, 42, p, 35, 18)
}

export const explosion: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const ground = h * 0.81
  const ignite = out(t * 9)
  const expansion = out(t * 1.7)
  const radius = 3 + t * w * 0.72
  if (t < 0.61) {
    ring(ctx, x, ground + 1, radius, radius * 0.19, p[t < 0.28 ? 4 : 1], t * 11, true)
    ring(ctx, x, ground + 1, radius * 0.85, radius * 0.13, p[t < 0.24 ? 3 : 1], t * 6, true)
  }
  for (let i = 0; i < 29; i++) {
    const n = i * 337
    const angle = Math.PI * (0.035 + noise(n + 41) * 0.93)
    const reach = 0.22 + noise(n + 125) * 0.78
    const head = Math.sin(angle) * h * (0.15 + reach * 0.42) * expansion
    const px = x + Math.cos(angle) * w * 0.36 * reach * expansion + Math.sin(t * 5 + i) * 4
    const py = ground - head - t * h * 0.18
    const radius = 5 + noise(n + 614) * 15
    plume(ctx, px, py - 4, radius * (0.65 + t), radius * (0.54 + t * 0.47), t * 0.87, p, n)
    const hot = ignite * clamp(1 - t * (1.22 + noise(n + 19) * 0.85))
    flame(ctx, px, py, radius * hot, radius * hot * 0.95, p, n)
    if (hot > 0.32) cluster(ctx, px + radius * hot * 0.44, py - radius * hot * 0.36, radius * hot * 0.30, radius * hot * 0.28, p[4], n + 134)
  }
  const cap = w * 0.16 * ignite * clamp(1 - t * 1.9)
  if (cap > 1) flame(ctx, x - 5, ground - h * 0.43 * expansion, cap, cap * 0.64, p, 615)
  if (t < 0.23) gleam(ctx, x, ground - h * 0.24 * expansion, w * (0.16 - t * 0.52), p)
  burst(ctx, x, ground - h * 0.23, t, w * 0.56, p, 77, 27)
  debris(ctx, x, ground + 1, t * 1.1 + 0.04, w * 0.98, h * 0.68, 51, p, 117)
}
