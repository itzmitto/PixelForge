import { burst, cluster, line, noise, pixel, ring, TAU } from '../engine/pixels.ts'
import type { DrawEffect, Point } from '../engine/pixels.ts'
import { arc, clamp, debris, gleam, mix, orbitSpecks, out, polygon, sweep } from '../engine/shapes.ts'

export const waterBlast: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w * 0.47
  const y = h * 0.74
  const reach = out(t * 3)
  const life = clamp((1 - t) / 0.47)
  const spread = w * 0.42
  ring(ctx, x, y, 5 + reach * spread, 3 + reach * 9, p[t < 0.45 ? 3 : 1], t * 7, true)
  for (let i = 0; i < 13; i++) {
    const n = i * 292
    const f = i / 12 - 0.5
    const height = life * reach * h * (0.38 + noise(n + 61) * 0.28)
    const lean = f * (13 + reach * 34)
    if (height < 1) continue
    const tip: Point = [x + lean + 8, y - height]
    const shoulder: Point = [x + lean * 0.82, y - height * 0.62]
    polygon(ctx, [[x + f * 13 - 3, y], [shoulder[0] - 4, shoulder[1]], tip, [shoulder[0] + 4, shoulder[1] + 4], [x + f * 13 + 5, y + 3]], p[1 + i % 3])
    line(ctx, [x + f * 13, y - 2], shoulder, 2, p[4])
    pixel(ctx, ...tip, i % 3 === 0 ? 2 : 1, p[5])
  }
  debris(ctx, x, y, t, w * 0.89, h * 0.59, 49, p, 813)
  burst(ctx, x, y - 4, t * 1.31, 37, p, 29, 531)
}

export const waterVortex: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const y = h * 0.56
  const time = t * TAU
  const rx = w * 0.37
  const ry = h * 0.23
  cluster(ctx, x, y, rx, ry, p[0], 992)
  cluster(ctx, x, y, rx * 0.27, ry * 0.26, '#0b1528', 183)
  for (let i = 0; i < 5; i++) {
    const size = 1 - i * 0.145
    const start = time * 2 + i * 1.18
    sweep(ctx, x, y, rx * size, ry * size, start, start + TAU * 0.61, 8 - i * 0.84, p)
    ring(ctx, x, y, rx * size + 3, ry * size + 4, p[2], -start, true)
  }
  orbitSpecks(ctx, x, y, rx * 1.07, ry * 1.1, t, 52, p, 251)
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + time * 2
    const [px, py] = arc(x, y, rx * 0.98, ry * 0.95, a)
    line(ctx, [px, py], [px - Math.sin(a) * 5, py - 4], 1, p[5])
  }
}

export const tidalWave: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w * (0.14 + out(t) * 0.71)
  const y = h * 0.77
  const force = out(t * 3.9) * clamp((1 - t) / 0.25)
  const rise = h * 0.51 * force
  const swell = w * 0.43 * clamp(t * 5 + 0.28)
  const body: Point[] = [[x - swell, y], [x - swell * 0.76, y - 5], [x - swell * 0.55, y - rise * 0.28], [x - swell * 0.36, y - rise * 0.71], [x - swell * 0.1, y - rise * 0.94], [x + 6, y - rise], [x + 20, y - rise * 0.79], [x + 25, y - rise * 0.62], [x + 12, y - rise * 0.78], [x + 1, y - rise * 0.69], [x - 5, y - rise * 0.36], [x + 19, y - 2], [x + 12, y + 7]]
  polygon(ctx, body, p[1])
  polygon(ctx, [[x - swell * 0.82, y - 2], ...body.slice(2, 9), [x + 4, y - rise * 0.54], [x - swell * 0.35, y - rise * 0.29]], p[2])
  for (let i = 2; i < 9; i++) {
    line(ctx, body[i - 1], body[i], 4 * force, p[3])
    line(ctx, [body[i - 1][0], body[i - 1][1] - 1], [body[i][0], body[i][1] - 1], 1.6 * force, p[5])
  }
  for (let i = 0; i < 32; i++) {
    const n = i * 269
    const a = (noise(n + 26) + t * 2.4) % 1
    const px = x - swell * noise(n + 61) + a * 16
    const py = y - noise(n + 29) * rise * clamp((px - (x - swell)) / (swell * 0.7)) - a * 6
    cluster(ctx, px, py, (1 + noise(n + 89) * 6) * force, (1 + a * 2) * force, p[2 + i % 3], n)
  }
  debris(ctx, x + 3, y, t, w * 0.42, h * 0.42, 42, p, 164)
}

export const aquaBeam: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w * 0.13
  const y = h * 0.52
  const age = clamp((t - 0.19) / 0.81)
  const reach = out(age * 5)
  const power = clamp(0.31 + age * 10) * clamp((1 - age) / 0.3)
  const end = x + w * 0.75 * reach
  if (t < 0.19) {
    gleam(ctx, x, y, 3 + t * 48, p)
    ring(ctx, x, y, 18 - t * 48, 24 - t * 65, p[3], 0, true)
    return
  }
  let previous: Point = [x, y]
  for (let i = 1; i <= 25; i++) {
    const f = i / 25
    const wave = Math.sin(f * 25 - t * 31)
    const next: Point = [mix(x, end, f), y + wave * power * (2 + 6 * f)]
    line(ctx, previous, next, (8 + 4 * f) * power, p[2])
    line(ctx, [previous[0], previous[1] - 2], [next[0], next[1] - 2], Math.max(1, (4 - f) * power), p[4])
    if (i % 3 === 0 && age < 0.91) ring(ctx, next[0], y, 3 + f * 5, (5 + f * 11) * power, p[3], t * 5 + i, true)
    previous = next
  }
  if (age < 0.82) gleam(ctx, end, y, power * 12, p)
  burst(ctx, end, y, age, 43, p, 39, 501)
}
