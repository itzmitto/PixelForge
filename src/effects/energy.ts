import { gleam, orbitSpecks, plume, rune } from '../engine/shapes.ts'
import { burst, cluster, line, noise, pixel, ring, TAU } from '../engine/pixels.ts'
import type { DrawEffect, Palette, PixelContext, Point } from '../engine/pixels.ts'

export function bolt(ctx: PixelContext, start: Point, end: Point, segments: number, sway: number, seed: number, p: Palette, main = false) {
  const points: Point[] = [start]
  for (let i = 1; i < segments; i++) {
    const f = i / segments
    const n = (noise(seed + i * 631) - 0.5) * sway
    points.push([start[0] + (end[0] - start[0]) * f + n, start[1] + (end[1] - start[1]) * f + n * 0.36])
  }
  points.push(end)
  for (const [size, color] of main ? [[6, p[0]], [4, p[2]], [2, p[4]], [1, p[5]]] as const : [[2, p[2]], [1, p[4]]] as const) {
    for (let i = 1; i < points.length; i++) line(ctx, points[i - 1], points[i], size, color)
  }
  return points
}

export const strike: DrawEffect = (ctx, t, p) => {
  const flicker = t < 0.43 && (t < 0.22 || Math.floor(t * 40) % 4 !== 0)
  const tick = Math.floor(t * 17)
  if (flicker) {
    const trunk = bolt(ctx, [53, 5], [56, 68], 10, 22, 716 + tick * 134, p, true)
    bolt(ctx, trunk[2], [81, 26], 5, 14, tick * 59, p)
    bolt(ctx, trunk[5], [28, 54], 5, 12, tick * 17, p)
    bolt(ctx, trunk[7], [74, 61], 3, 10, tick * 111, p)
    cluster(ctx, 56, 67, 8, 3, p[3], 988)
    cluster(ctx, 56, 66, 4, 3, p[5], 78)
    gleam(ctx, 56, 66, 9 * (1 - t), p)
  }
  if (t < 0.68) ring(ctx, 56, 68, 9 + t * 38, 2 + t * 10, p[t < 0.33 ? 4 : 1], t * 9, true)
  burst(ctx, 56, 67, t, 49, p, 51, 15)
}

export const chain: DrawEffect = (ctx, t, p) => {
  const targets: Point[] = [[13, 51], [35, 29], [61, 58], [80, 31], [101, 46]]
  const wave = t * 5.2
  for (let i = 0; i < targets.length; i++) {
    const [x, y] = targets[i]
    const age = wave - i * 0.79
    pixel(ctx, x, y, 2, p[1])
    ring(ctx, x, y, 6, 2, p[0])
    if (age < 0 || age > 2.2) continue
    cluster(ctx, x, y, 5 * Math.min(1, 2.3 - age), 3 * Math.min(1, 2.3 - age), p[2], i)
    gleam(ctx, x, y, Math.max(2, 6 - age * 2), p)
    if (i > 0 && age < 1.12) {
      const ghost: Palette = [p[0], p[0], p[1], p[1], p[2], p[3]]
      bolt(ctx, targets[i - 1], [x, y], 4, 8, i * 307, ghost)
    }
    burst(ctx, x, y, age / 2.3, 19, p, 13, i * 49)
    if (i < targets.length - 1 && age < 1.65) {
      const end = targets[i + 1]
      const reach = Math.min(1, age * 2.4)
      bolt(ctx, [x, y], [x + (end[0] - x) * reach, y + (end[1] - y) * reach], 5, 12, Math.floor(t * 30) * 317 + i * 91, p, i % 2 === 0)
    }
  }
}

export const orb: DrawEffect = (ctx, t, p) => {
  const time = t * TAU
  const y = 40 + Math.sin(time) * 6
  const r = 13 + Math.cos(time * 3) * 2
  cluster(ctx, 56, y, r + 4, r + 4, p[0], 91)
  cluster(ctx, 56, y, r, r, p[2], 245)
  cluster(ctx, 53, y - 2, r * 0.74, r * 0.73, p[3], 700)
  cluster(ctx, 52, y - 3, r * 0.45, r * 0.46, p[4], 934)
  cluster(ctx, 51, y - 3, r * 0.24, r * 0.24, p[5], 519)
  ring(ctx, 56, y, r + 7, r + 8, p[3], time * 2, true)
  ring(ctx, 56, y, r + 17, 7, p[2], -time * 2, true)
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + time
    const reach = r + 8 + noise(i * 35 + Math.floor(t * 19)) * 14
    const end: Point = [56 + Math.cos(a) * reach, y + Math.sin(a) * reach * 0.86]
    bolt(ctx, [56 + Math.cos(a) * r * 0.67, y + Math.sin(a) * r * 0.67], end, 4, 9, Math.floor(t * 30) * 181 + i * 917, p)
    pixel(ctx, end[0] + 2, end[1] + 1, i % 3 === 0 ? 2 : 1, p[5])
  }
  orbitSpecks(ctx, 56, y, r + 12, 9, t, 24, p, 701)
  burst(ctx, 56, y, (t * 2) % 1, 48, p, 27, 119)
}

export const arcane: DrawEffect = (ctx, t, p) => {
  const release = 0.46
  const age = Math.max(0, (t - release) / (1 - release))
  const charge = Math.min(1, 0.28 + t * 1.95)
  const spin = t * 8
  const radius = 10 + charge * 14 + age * 20
  if (age < 0.83) {
    ring(ctx, 56, 41, radius, radius, p[age < 0.42 ? 3 : 1], spin, true)
    ring(ctx, 56, 41, radius + 5, radius + 5, p[2], -spin, true)
    const points: Point[] = Array.from({ length: 6 }, (_, i) => [56 + Math.cos(i * TAU / 6 + spin) * radius, 41 + Math.sin(i * TAU / 6 + spin) * radius])
    for (let i = 0; i < points.length; i++) {
      line(ctx, points[i], points[(i + 2) % points.length], 1, p[age < 0.42 ? 2 : 0])
      rune(ctx, ...points[i], i * 101, p[age < 0.42 ? 4 : 2])
    }
  }
  const flare = age ? Math.max(0, 1 - age * 2.2) * 22 : charge * 10
  cluster(ctx, 56, 41, flare, flare * 0.83, p[2], 271)
  cluster(ctx, 56, 41, flare * 0.65, flare * 0.65, p[4], 312)
  cluster(ctx, 56, 41, flare * 0.33, flare * 0.4, p[5], 87)
  if (flare > 3) {
    line(ctx, [56 - flare * 1.5, 41], [56 + flare * 1.5, 41], 1, p[5])
    line(ctx, [56, 41 - flare * 1.2], [56, 41 + flare * 1.2], 1, p[5])
  }
  burst(ctx, 56, 41, age || (0.8 - t), age ? 61 : 34, p, 62, 341)
}

export const portal: DrawEffect = (ctx, t, p) => {
  const time = t * TAU
  const rx = 20 + Math.sin(time) * 2
  const ry = 27 + Math.cos(time) * 2
  ring(ctx, 56, 70, 32, 5, p[1], time, true)
  cluster(ctx, 56, 40, rx, ry, p[0], 135)
  cluster(ctx, 56, 40, rx * 0.67, ry * 0.78, '#090812', 491)
  ring(ctx, 56, 40, rx * 0.51, ry * 0.65, p[1], time, true)
  orbitSpecks(ctx, 56, 40, rx * 0.46, ry * 0.54, t, 12, p, 215)
  for (let i = 0; i < 67; i++) {
    const a = i * TAU / 67
    const wave = Math.sin(a * 5 + time * 2) * 2.2 + Math.sin(a * 11 - time * 3) * 1.9
    const x = 56 + Math.cos(a) * (rx + wave)
    const y = 40 + Math.sin(a) * (ry + wave)
    const hot = 0.5 + Math.sin(a * 3 - time * 2) * 0.5
    cluster(ctx, x, y, 2 + hot * 3, 2 + hot * 3, p[1], i * 91)
    pixel(ctx, x, y, 2 + hot * 2, p[hot > 0.65 ? 4 : 2])
    if (i % 3 === 0 && hot > 0.3) pixel(ctx, x - Math.cos(a) * 2, y - Math.sin(a) * 2, 1, p[5])
  }
  for (let i = 0; i < 33; i++) {
    const age = (noise(i * 91) + t * 2) % 1
    const a = noise(i * 233) * TAU + time
    const x = 56 + Math.cos(a) * (rx + age * 19)
    const y = 40 + Math.sin(a) * (ry + age * 10)
    pixel(ctx, x, y, age < 0.3 ? 2 : 1, p[age < 0.55 ? 3 + i % 3 : 1])
  }
}

export const thunderstorm: DrawEffect = (ctx, t, p, [w, h]) => {
  const ground = h * 0.82
  const strikes = [0.19, 0.38, 0.58, 0.67]
  const flash = strikes.find(moment => t >= moment && t < moment + 0.105)
  for (let i = 0; i < 12; i++) {
    const n = i * 827
    const x = w * (0.19 + i / 11 * 0.62)
    const y = h * 0.22 + Math.sin(i * 0.74 - t * TAU) * 8
    plume(ctx, x, y, 16 + noise(n + 55) * 5, 6 + noise(n + 31) * 6, 0.18, p, n)
  }
  for (let i = 0; i < 23; i++) {
    const n = i * 501
    const x = w * (0.17 + i / 22 * 0.66) + Math.sin(t * TAU + i) * 7
    const y = h * (0.18 + noise(n + 58) * 0.15)
    cluster(ctx, x, y, 7 + noise(n + 20) * 13, 3 + noise(n + 93) * 9, p[0], n)
    cluster(ctx, x - 3, y + 1, 4 + noise(n + 20) * 8, 3 + noise(n + 93) * 4, p[flash === undefined ? 1 : 2] + '8a', n + 17)
  }
  for (let i = 0; i < 79; i++) {
    const n = i * 271
    const a = (noise(n + 27) + t * (2.1 + (i % 4) * 0.35)) % 1
    const x = w * (0.13 + noise(n + 245) * 0.76) - a * 26
    const y = h * (0.28 + a * 0.52)
    line(ctx, [x + 2, y - 4 - i % 4], [x, y], 1, p[i % 8 === 0 ? 3 : 1])
  }
  strikes.forEach((start, i) => {
    const age = (t - start) / 0.26
    const x = w * [0.32, 0.68, 0.48, 0.76][i]
    if (age < 0 || age > 1) return
    if (age < 0.43) {
      const seed = i * 581 + Math.floor(t * 17) * 231
      const points = bolt(ctx, [x + (i % 2 ? 11 : -14), h * 0.28], [x, ground], 9, w * 0.15, seed, p, true)
      bolt(ctx, points[3], [x + w * 0.16, ground - 16], 5, 18, seed + 283, p)
      bolt(ctx, points[5], [x - w * 0.12, ground - 23], 4, 15, seed + 759, p)
    }
    ring(ctx, x, ground, 6 + age * 31, 2 + age * 4, p[age < 0.42 ? 4 : 2], age * 4, true)
    burst(ctx, x, ground, age, 44, p, 42, i * 631 + 7)
  })
}

export const lightningBeam: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w * 0.12
  const y = h * 0.49
  const charge = 0.24
  if (t < charge) {
    const a = t / charge
    cluster(ctx, x, y, 2 + a * 8, 2 + a * 7, p[3], 48)
    ring(ctx, x, y, 31 - a * 24, 21 - a * 14, p[4], t * 14, true)
    burst(ctx, x, y, 1 - a, 34, p, 36, 100)
    return
  }
  const age = (t - charge) / (1 - charge)
  const end = x + w * 0.74 * Math.min(1, age * 13)
  if (age < 0.71) {
    const tick = Math.floor(t * 31) * 217
    const points = bolt(ctx, [x, y], [end, y + 5], 15, 22 * (1.1 - age), tick, p, true)
    for (let j = 2; j < 13; j += 3) {
      const [px, py] = points[j]
      bolt(ctx, points[j], [Math.min(end + 10, px + 31), py + (j % 2 ? -1 : 1) * (15 + j)], 5, 19, tick + j * 61, p)
    }
    line(ctx, [x - 4, y], [x + 12, y], 2, p[5])
    cluster(ctx, end, y + 5, 7, 8 * (1 - age), p[4], tick)
  }
  ring(ctx, end, y + 5, 3 + age * 18, 8 + age * 21, p[age < 0.43 ? 4 : 1], age * 3, true)
  burst(ctx, end, y + 5, age, 49, p, 48, 751)
}
