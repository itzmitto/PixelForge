import { burst, line, noise, pixel, ring, TAU } from '../engine/pixels.ts'
import type { DrawEffect, Palette, PixelContext, Point } from '../engine/pixels.ts'
import { clamp, debris, mix, out, plume, polygon } from '../engine/shapes.ts'

function rock(ctx: PixelContext, x: number, y: number, r: number, angle: number, p: Palette, seed: number) {
  if (r < 0.7) return
  const points: Point[] = []
  for (let i = 0; i < 7; i++) {
    const a = i * TAU / 7 + angle
    const distance = r * (0.77 + noise(seed + i * 117) * 0.33)
    points.push([x + Math.cos(a) * distance, y + Math.sin(a) * distance * 0.77])
  }
  polygon(ctx, points, p[1])
  polygon(ctx, [points[3], points[4], points[5], points[6], [x + r * 0.39, y + r * 0.12], [x - r * 0.27, y + r * 0.08]], p[3])
  polygon(ctx, [points[3], points[4], points[5], [x, y - r * 0.23]], p[4])
  line(ctx, points[6], [x - r * 0.16, y + r * 0.13], 1, p[2])
}

export const earthquake: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const y = h * 0.64
  const release = out(t * 1.8)
  const strength = clamp(1 - t * 0.82)
  for (let i = 0; i < 3; i++) {
    const time = clamp(t * 1.4 - i * 0.21)
    if (time > 0) ring(ctx, x, y, 8 + out(time) * w * 0.37, 3 + out(time) * h * 0.26, p[1 + i % 3], 0.7 * i, true)
  }
  for (let i = 0; i < 23; i++) {
    const n = i * 211
    const spread = (i / 22 - 0.5) * w * 0.83
    const row = y + (noise(n + 61) - 0.5) * h * 0.26
    const bounce = Math.abs(Math.sin(t * (14 + i % 5) - Math.abs(spread) * 0.052)) * strength
    const px = x + spread * release
    line(ctx, [x + spread * release * 0.65, row + 2], [px, row + bounce * 8 - 3], 1, p[i % 3 + 1])
    rock(ctx, px, row - bounce * h * 0.19, 3 + noise(n + 74) * 8, noise(n + 90), p, n)
    if (i % 3 === 0) plume(ctx, px, row - bounce * h * 0.26, 6 + t * 5, 3 + t * 2, t, p, n + 38)
  }
  debris(ctx, x, y, t, w * 0.92, h * 0.47, 42, p, 173)
}

export const rockSpike: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const y = h * 0.78
  const growth = out((t - 0.1) / 0.31) * clamp((1 - t) / 0.21)
  const faces = [[-0.18, 0.4, -0.22], [0.2, 0.3, 0.31], [-0.08, 0.67, -0.12], [0.09, 0.47, 0.19]]
  ring(ctx, x, y, 8 + out(t) * w * 0.4, 3 + out(t) * 7, p[2], t * 5, true)
  faces.forEach(([offset, height, tilt], i) => {
    const px = x + w * offset
    const top: Point = [px + w * tilt * growth, y - h * height * growth]
    const end: Point = [px + w * 0.14, y + i * 1.5]
    const foot: Point = [px - w * 0.14, y + 3]
    const ridge: Point = [px + w * tilt * 0.26, y - h * height * 0.35 * growth]
    polygon(ctx, [foot, top, end], p[1])
    polygon(ctx, [foot, top, ridge, [px, y + 4]], p[3])
    line(ctx, top, ridge, 1, p[4])
  })
  for (let i = 0; i < 11; i++) {
    const n = i * 349
    const f = i / 10 - 0.5
    plume(ctx, x + f * w * 0.76 * out(t * 2), y + 2 - t * (4 + noise(n) * 10), 4 + t * 9, 2 + t * 4, t, p, n)
  }
  debris(ctx, x, y, t, w * 0.92, h * 0.52, 45, p, 511)
}

export const rockBarrage: DrawEffect = (ctx, t, p, [w, h]) => {
  for (let i = 0; i < 6; i++) {
    const n = i * 711
    const age = (t + i * 0.174) % 1
    const y = h * (0.24 + i / 6 * 0.58)
    const travel = Math.min(1, age / 0.78)
    const x = mix(w * 0.12, w * 0.86, travel)
    const lift = Math.sin(travel * Math.PI) * (8 + noise(n + 51) * 12)
    if (age < 0.78) {
      for (let j = 4; j > 0; j--) plume(ctx, x - j * 6, y - lift + j * 1.1, 4 + j, 2 + j * 0.6, j * 0.16, p, n + j)
      rock(ctx, x, y - lift, 6 + noise(n + 63) * 6, travel * 9 + i, p, n)
    } else {
      burst(ctx, x, y, (age - 0.78) / 0.22, 24, p, 27, n)
    }
  }
}

export const sandstorm: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const y = h * 0.64
  const strength = 0.78 + Math.sin(t * TAU) * 0.22
  for (let i = 0; i < 21; i++) {
    const n = i * 309
    const a = (i / 21 + t) % 1
    const px = x + Math.cos(a * TAU) * w * 0.29
    const py = y + Math.sin(a * TAU) * h * 0.17 - Math.sin(a * 13 + t * 7) * 8
    plume(ctx, px, py, (8 + noise(n + 51) * 12) * strength, 4 + noise(n + 90) * 7, 0.32 + a * 0.32, p, n)
    if (i % 3 === 0) ring(ctx, px, py, w * 0.11, 3, p[2], a * 8, true)
  }
  for (let i = 0; i < 143; i++) {
    const n = i * 389
    const a = (noise(n + 62) + t * (2 + i % 3)) % 1
    const px = w * (0.08 + a * 0.84)
    const py = y + (noise(n + 99) - 0.55) * h * 0.54 + Math.sin(a * 10 + i) * 7
    if (i % 4 === 0) line(ctx, [px - 7 - i % 5, py + 1], [px, py], 1, p[2 + i % 3])
    else pixel(ctx, px, py, i % 12 === 0 ? 2 : 1, p[1 + i % 4])
  }
}
