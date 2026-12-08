import { burst, cluster, line, noise, pixel, ring, TAU } from '../engine/pixels.ts'
import type { DrawEffect, Point } from '../engine/pixels.ts'
import { arc, clamp, mix, orbitSpecks, out, plume, sweep } from '../engine/shapes.ts'

export const windSlash: DrawEffect = (ctx, t, p, [w, h]) => {
  const age = out(t)
  const x = w * (0.49 + age * 0.08)
  const y = h * (0.65 - age * 0.1)
  const start = -2.96 + age * 1.1
  const end = start + (0.73 + age * 1.77)
  const width = 16 * clamp((1 - t) / 0.38)
  if (width > 0.8) {
    sweep(ctx, x - 5, y + 3, w * 0.37, h * 0.39, start - 0.37, end - 0.16, width * 0.54, p)
    sweep(ctx, x, y, w * 0.39, h * 0.41, start, end, width, p)
  }
  const impact = arc(x, y, w * 0.39, h * 0.41, end)
  burst(ctx, ...impact, t, w * 0.49, p, 37, 151)
}

export const airTornado: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const ground = h * 0.84
  const time = t * TAU
  for (let i = 0; i < 14; i++) {
    const n = i * 313
    const y = ground - h * 0.72 * i / 13
    const cx = x + Math.sin(i / 13 * 4 + time) * i * 0.95
    const rx = (0.072 + i / 13 * 0.25) * w
    const ry = 2.7 + i * 0.58
    const a = i * 0.61 - time * 3
    if (i % 3 === 0) plume(ctx, cx, y, rx * 0.82, ry * 1.12, 0.47, p, n)
    sweep(ctx, cx, y, rx, ry, a, a + 3.45, 2.7 + i * 0.18, p)
    ring(ctx, cx, y, rx * 1.18, ry * 1.19, p[1 + i % 2], a, true)
  }
  for (let i = 0; i < 49; i++) {
    const n = i * 313
    const a = (noise(n + 72) + t * (1 + i % 2)) % 1
    const theta = a * 9 - time * 2 + noise(n + 571) * TAU
    const c = x + Math.sin(a * 4 + time) * a * 12
    const rad = w * (0.085 + a * 0.27)
    const y = ground - h * 0.71 * a + Math.sin(theta) * 8
    const from = arc(c, y, rad, 4 + a * 3, theta)
    const to = arc(c, y, rad, 4 + a * 3, theta + 0.11 + a * 0.17)
    line(ctx, from, to, i % 8 === 0 ? 2 : 1, p[2 + i % 4])
  }
}

export const airBurst: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w * 0.47
  const y = h * 0.58
  const age = out(t)
  const start = t < 0.16
  if (start) orbitSpecks(ctx, x, y, w * (0.22 - t), h * (0.25 - t), t, 39, p, 581)
  for (let i = 0; i < 5; i++) {
    const f = clamp(t * 1.6 - i * 0.12)
    const radius = (4 + (w * 0.43 - i * 6) * out(f))
    if (f > 0 && f < 0.94) {
      const turn = i * 0.78 + age * 2
      sweep(ctx, x + mix(-4, 10, f), y, radius, radius * 0.61, turn, turn + 3.8, (1 - f) * 10 + 1, p)
    }
  }
  for (let i = 0; i < 49; i++) {
    const n = i * 351
    const a = noise(n + 53) * TAU
    const scale = 0.62 + noise(n + 77) * 0.38
    const radius = age * w * 0.49 * scale
    if (t > 0.4 + noise(n + 66) * 0.58) continue
    const head = arc(x, y, radius, radius * 0.69, a)
    const tail: Point = [mix(x, head[0], 0.81), mix(y, head[1], 0.81)]
    line(ctx, tail, head, 1, p[2 + i % 3])
    pixel(ctx, ...head, i % 13 === 0 ? 2 : 1, p[5])
  }
  cluster(ctx, x, y, (1 - age) * 13, (1 - age) * 7, p[5], 191)
}
