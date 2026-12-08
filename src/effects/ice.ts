import { gleam, sweep } from '../engine/shapes.ts'
import { burst, cluster, line, noise, pixel, ring, TAU } from '../engine/pixels.ts'
import type { DrawEffect, Palette, PixelContext, Point } from '../engine/pixels.ts'

export function crystal(ctx: PixelContext, x: number, y: number, length: number, width: number, angle: number, p: Palette) {
  const head: Point = [x + Math.cos(angle) * length, y + Math.sin(angle) * length]
  const shoulder: Point = [x + Math.cos(angle) * length * 0.46, y + Math.sin(angle) * length * 0.46]
  for (let offset = -Math.ceil(width); offset <= Math.ceil(width); offset++) {
    const side: Point = [shoulder[0] - Math.sin(angle) * offset, shoulder[1] + Math.cos(angle) * offset]
    const color = offset === 0 ? p[5] : offset < 0 ? p[4] : p[2]
    line(ctx, [x, y], side, 1, color)
    line(ctx, side, head, 1, color)
  }
  pixel(ctx, ...head, 1, p[5])
}

export const nova: DrawEffect = (ctx, t, p) => {
  const radius = 6 + (1 - (1 - t) ** 2) * 49
  if (t < 0.83) {
    ring(ctx, 56, 46, radius, radius * 0.49, p[t < 0.44 ? 4 : 2], t * 2, true)
    ring(ctx, 56, 46, radius * 0.93, radius * 0.4, p[2])
    for (let i = 0; i < 19; i++) {
      const angle = i * TAU / 19
      const length = (5 + noise(i * 781) * 14) * Math.sin(t / 0.85 * Math.PI)
      const x = 56 + Math.cos(angle) * radius * 0.81
      const y = 46 + Math.sin(angle) * radius * 0.46
      cluster(ctx, x, y, 3.5, 2, p[1], i)
      crystal(ctx, x, y, length, length * 0.24, -Math.PI / 2 + Math.cos(angle) * 0.83, p)
      if (i % 4 === 0 && length > 7) gleam(ctx, x, y - length * 0.61, 2.5, p)
    }
  }
  if (t < 0.35) {
    cluster(ctx, 56, 45, 16 * (1 - t * 2), 8 * (1 - t * 2), p[2], 158)
    cluster(ctx, 56, 45, 10 * (1 - t * 2), 4, p[5], 258)
  }
  burst(ctx, 56, 45, t, 63, p, 68, 161)
}

export const shards: DrawEffect = (ctx, t, p) => {
  for (let i = 0; i < 10; i++) {
    const delay = i * 0.048
    const age = (t - delay) / 0.57
    if (age < 0 || age > 1) continue
    const x = 19 + i * 8 + noise(i * 37) * 5
    const y = 69 - i * 1.4
    const life = Math.min(1, age * 6) * Math.max(0, 1 - (age - 0.5) * 2)
    const height = (16 + noise(i * 803 + 18) * 28) * life
    cluster(ctx, x, y, 6 * (1 - age), 2, p[1], i)
    for (let j = 0; j < 3; j++) crystal(ctx, x + j * 2, y, height * (1 - j * 0.21), height * 0.15, -1.08 - j * 0.43, p)
    if (i % 2 === 0 && height > 9) gleam(ctx, x + 2, y - height * 0.61, 3, p)
    burst(ctx, x, y - height * 0.38, age, 23, p, 17, i * 34)
  }
}

export const blizzard: DrawEffect = (ctx, t, p, [w, h]) => {
  const wind = Math.sin(t * TAU) * 5
  const cx = w / 2
  const cy = h * 0.63
  for (let i = 0; i < 17; i++) {
    const n = i * 313
    const a = (i / 17 + t) % 1
    const x = cx + Math.cos(a * TAU) * w * 0.29
    const y = cy + Math.sin(a * TAU * 2) * h * 0.19
    cluster(ctx, x, y, 6 + noise(n + 37) * 12, 2 + noise(n + 81) * 6, p[i % 3 === 0 ? 1 : 0] + '76', n)
  }
  for (let i = 0; i < 3; i++) {
    const f = (i / 3 + t) % 1
    const y = cy - 15 + i * 11
    sweep(ctx, w * (0.32 + f * 0.32), y, w * 0.24, 9 + i * 3, -2.91 + f * 0.23, -0.5 + f * 0.25, 2.8 + i, [p[0], p[0], p[1], p[1], p[2], p[3]])
  }
  for (let i = 0; i < 118; i++) {
    const n = i * 419
    const a = (noise(n + 128) + t * (1 + i % 3)) % 1
    const x = w * (0.075 + a * 0.85)
    const y = h * (0.18 + noise(n + 45) * 0.61) + Math.sin(a * 6 + i) * 7 + wind * a
    const edge = Math.sin(a * Math.PI)
    if (edge < 0.14) continue
    line(ctx, [x - (3 + i % 9) * edge, y - 2], [x, y], 1, p[2 + i % 4])
    if (i % 17 === 0) {
      line(ctx, [x - 2, y - 2], [x + 2, y + 2], 1, p[5])
      line(ctx, [x - 2, y + 2], [x + 2, y - 2], 1, p[4])
    }
  }
}

export const iceSpike: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const y = h * 0.78
  const rise = Math.min(1, t * 6) * Math.max(0, 1 - (t - 0.62) * 2.85)
  ring(ctx, x, y, (10 + t * 34) * rise, 3 + 5 * t, p[2], t * 6, true)
  for (let i = 0; i < 7; i++) {
    const f = i / 6 - 0.5
    const size = (h * 0.58 - Math.abs(f) * h * 0.73) * rise
    const px = x + f * w * 0.42
    crystal(ctx, px, y + 4 - Math.abs(f) * 9, size, size * 0.21, -Math.PI / 2 + f * 1.55, p)
    if (i % 2 === 1 && t < 0.72 && size > 9) {
      const py = y - size * 0.55
      line(ctx, [px - 3, py + 1], [px + 3, py + 1], 1, p[5])
      line(ctx, [px, py - 3], [px, py + 3], 1, p[5])
    }
  }
  burst(ctx, x, y, t, w * 0.46, p, 48, 891)
}

export const frozenOrb: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const y = h * 0.49 + Math.sin(t * TAU) * 5
  const size = w * 0.19
  cluster(ctx, x, y, size + 8, size + 8, p[0] + '90', 821)
  ring(ctx, x, y, size * 1.78, size * 0.49, p[2], -t * TAU, true)
  for (let side = 0; side < 6; side++) {
    const a = side * TAU / 6 + t * TAU
    crystal(ctx, x, y, size * (1.01 + 0.23 * Math.cos(a * 2)), size * 0.34, a, p)
    const sx = x + Math.cos(a) * size * 1.65
    const sy = y + Math.sin(a) * size * 1.65
    line(ctx, [sx - 3, sy], [sx + 3, sy], 1, p[4])
    line(ctx, [sx, sy - 3], [sx, sy + 3], 1, p[5])
  }
  cluster(ctx, x, y, 6, 6, p[4], 133)
  pixel(ctx, x, y, 4, p[5])
  burst(ctx, x, y, (t * 2) % 1, w * 0.44, p, 33, 99)
}
