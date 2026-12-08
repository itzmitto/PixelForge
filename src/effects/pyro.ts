import { burst, cluster, line, noise, ring } from '../engine/pixels.ts'
import type { DrawEffect, Point } from '../engine/pixels.ts'
import { clamp, debris, gleam, mix, out, plume, polygon } from '../engine/shapes.ts'
import { flame } from './fire.ts'

export const breath: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w * 0.13
  const y = h * 0.55
  const pressure = out(t / 0.23) * clamp((0.95 - t) / 0.31)
  const length = w * 0.72 * pressure
  if (length < 2) { gleam(ctx, x, y, 4 * (1 - t), p); return }
  for (let i = 0; i < 29; i++) {
    const n = i * 349
    const age = (noise(n + 11) + t * (2 + i % 3 * 0.35)) % 1
    const px = x + w * 0.77 * age
    const py = y + (noise(n + 57) - 0.5) * h * (0.08 + age * 0.59) - age * 5
    if (i % 5 === 0) plume(ctx, px, py, 3 + age * 8, 3 + age * 6, age * 0.75, p, n)
    else if (age < pressure) line(ctx, [px - 4 - age * 7, py + 1], [px, py], 1, p[i % 4 + 2])
  }
  const tip = x + length
  for (let shade = 0; shade < 3; shade++) {
    const top: Point[] = [[x, y]]
    const bottom: Point[] = [[x, y + 2]]
    for (let j = 1; j <= 17; j++) {
      const f = j / 17
      const px = mix(x, tip, f * (1 - shade * 0.095))
      const spread = Math.sin(f * Math.PI) ** 0.57 * (4 + f * 23) * pressure * (1 - shade * 0.25)
      const curve = y - f * 6 + Math.sin(f * 9 - t * 26) * f * 6
      const jitter = 0.84 + noise(j * 71 + Math.floor(t * 27) * 317) * 0.34
      top.push([px, curve - spread * jitter])
      bottom.push([px, curve + spread * 0.64 / jitter])
    }
    polygon(ctx, [...top, ...bottom.reverse()], p[2 + shade])
  }
  for (let j = 11; j >= 0; j--) {
    const f = j / 11
    const px = x + length * (f * 0.86)
    const py = y - f * 5 + Math.sin(f * 10 - t * 23) * f * 9
    flame(ctx, px, py, (3 + f * 4) * pressure, (2 + 5 * f) * pressure, p, j * 51 + Math.floor(t * 27))
  }
  line(ctx, [x, y], [x + length * 0.28, y - 2], 2, p[5])
}

export const meteor: DrawEffect = (ctx, t, p, [w, h]) => {
  const hit = 0.43
  const x = w * 0.53
  const ground = h * 0.79
  if (t < hit) {
    const f = (t / hit) ** 1.5
    const px = mix(w * 0.85, x, f)
    const py = mix(-h * 0.13, ground - 10, f)
    for (let i = 23; i >= 0; i--) {
      const n = i * 119
      const j = i / 23
      const tx = px + j * 44
      const ty = py - j * 59 + Math.sin(j * 13 + t * 18) * j * 5
      if (i > 11) plume(ctx, tx, ty, 6 + j * 8, 3 + j * 7, j * 0.75, p, n)
      else flame(ctx, tx, ty, 14 - j * 12, 12 - j * 10, p, n)
      if (i % 3 === 0) line(ctx, [tx + 7, ty - 7], [tx + 1, ty + 2], 1, p[3 + i % 3])
    }
    cluster(ctx, px, py, 12, 10, '#512333', 325)
    cluster(ctx, px - 2, py - 1, 8, 5, '#a34734', 417)
    line(ctx, [px - 7, py - 3], [px + 4, py + 5], 2, p[4])
    line(ctx, [px - 3, py + 8], [px + 4, py + 5], 2, p[3])
    ring(ctx, x, ground, 23 * (1 - f) + 9, 4, p[2], f * 9, true)
    return
  }
  const age = (t - hit) / (1 - hit)
  const r = 9 + out(age) * w * 0.38
  if (age < 0.63) ring(ctx, x, ground, r, r * 0.16, p[age < 0.23 ? 4 : 2], age * 6, true)
  for (let i = 0; i < 19; i++) {
    const n = i * 983
    const angle = Math.PI * noise(n + 79)
    const offset = (14 + noise(n + 94) * 33) * out(age * 1.2)
    const cx = x + Math.cos(angle) * offset * 1.57
    const cy = ground - Math.sin(angle) * offset - age * 24
    plume(ctx, cx, cy, 6 + age * 14, 5 + age * 11, age * 0.91, p, n)
    const hot = clamp(1 - age * (1.45 + noise(n + 31))) * (7 + noise(n + 81) * 8)
    flame(ctx, cx, cy, hot, hot * 0.86, p, n + 34)
  }
  gleam(ctx, x, ground - 10, (1 - out(age * 3)) * 34, p)
  debris(ctx, x, ground, age, w * 0.95, h * 0.62, 65, p, 198)
}

export const flameWave: DrawEffect = (ctx, t, p, [w, h]) => {
  const ground = h * 0.74
  const front = mix(w * 0.14, w * 0.84, out(t))
  const power = clamp(0.38 + t * 7) * clamp((1 - t) / 0.28)
  for (let i = 21; i >= 0; i--) {
    const f = i / 21
    const x = front - f * w * 0.61 * clamp(0.6 + t * 2)
    const height = power * (h * 0.37 * Math.exp(-f * 5) + Math.sin(f * 31 - t * 17) ** 2 * h * 0.11)
    const y = ground - height * 0.42
    if (i % 3 === 0) plume(ctx, x - 5, y - 5 - f * 8, 4 + f * 7, 3 + f * 6, t, p, i * 29)
    flame(ctx, x, y, 6 + height * 0.1, height * 0.58, p, i * 97 + Math.floor(t * 23))
    if (i % 2 === 0) line(ctx, [x - 3, y - height * 0.55], [x + 4, y - height * 0.7 - 3], 1, p[3 + i % 3])
  }
  debris(ctx, front, ground, t, w * 0.45, h * 0.38, 28, p, 55)
}

export const inferno: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const ground = h * 0.76
  const release = out(t * 4.1) * clamp((1 - t) / 0.27)
  for (let i = 0; i < 3; i++) {
    ring(ctx, x, ground + i * 2, (w * 0.15 + i * 12) * release, 4 + i * 3, p[1 + i], t * (5 + i), i !== 1)
  }
  for (let i = 0; i < 20; i++) {
    const n = i * 313
    const age = (noise(n + 77) + t * 1.59) % 1
    const px = x + (noise(n + 19) - 0.5) * w * (0.29 + age * 0.43)
    plume(ctx, px, ground - age * h * 0.6, 6 + age * 15, 5 + age * 8, age * 0.94, p, n)
  }
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 13; i++) {
      const f = i / 12 - 0.5
      const n = i * 1181 + layer * 31
      const px = x + f * w * (0.67 - layer * 0.12)
      const base = ground + layer * 4 - Math.cos(f * 7) * 3
      const height = (h * 0.24 + h * 0.28 * noise(n + 87) + Math.sin(t * 24 + n) * 8) * release * (1 - layer * 0.18)
      for (let j = 0; j < 5; j++) {
        const a = j / 4
        const tx = px + Math.sin(a * 6 - t * 17 + i) * a * (7 + layer * 2)
        const y = base - height * (1 - a * 0.9)
        const width = (3 + a * (7 + noise(n + 23) * 5)) * release
        const reach = height * (0.12 + a * 0.085)
        if (layer === 0 || (i + j) % 4 === 0) flame(ctx, tx, y, width, reach, p, n + j)
        else {
          cluster(ctx, tx, y, width, reach, p[1 + (i % 3)], n + j)
          cluster(ctx, tx + 1, y - 2, width * 0.66, reach * 0.55, p[3 + i % 2], n + j + 613)
        }
      }
    }
  }
  debris(ctx, x, ground, (t * 2) % 1, w * 0.9, h * 0.61, 58, p, 595)
}

export const groundExplosion: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const y = h * 0.67
  const charge = 0.12
  const age = clamp((t - charge) / (1 - charge))
  for (let i = 0; i < 10; i++) {
    const dir = i % 2 ? 1 : -1
    const n = i * 387
    const end = x + dir * (6 + w * 0.37 * out(age) * (0.55 + noise(n + 47) * 0.45))
    const row = y + (noise(n + 16) - 0.5) * 19
    line(ctx, [x + dir * 4, y], [mix(x, end, 0.55), row], 2, p[1])
    line(ctx, [mix(x, end, 0.55), row], [end, row - dir * 5], age < 0.32 ? 2 : 1, p[age < 0.32 ? 4 : 2])
  }
  if (t < charge) { gleam(ctx, x, y, 5 + t * 84, p); return }
  for (let i = 0; i < 31; i++) {
    const f = i / 30 - 0.5
    const n = i * 757
    const px = x + f * (w * 0.29 + out(age * 1.4) * w * 0.51)
    const py = y - noise(n + 37) * (12 + 38 * out(age)) - age * 17 * (1 - Math.abs(f))
    const radius = 4 + noise(n + 104) * 8
    plume(ctx, px, py, radius + age * 8, radius * 0.67 + age * 5, age, p, n)
    const hot = radius * (1.1 + noise(n + 73) * 0.64) * clamp(1 - age * (1.7 + noise(n + 15))) * (1 - Math.abs(f) * 0.78)
    flame(ctx, px, py + 3, hot, hot * 0.68, p, n)
  }
  if (age < 0.62) {
    const width = 8 + w * 0.46 * out(age)
    ring(ctx, x, y + 9, width, width * 0.13, p[age < 0.27 ? 4 : 2], 0, true)
    ring(ctx, x, y + 9, width * 0.89, width * 0.11, p[1], 0.7, true)
  }
  if (age < 0.4) gleam(ctx, x + 3, y - 1, (0.4 - age) * 52, p)
  debris(ctx, x, y + 8, age, w * 0.96, h * 0.48, 77, p, 741)
  burst(ctx, x, y, age * 1.5, 58, p, 32, 127)
}
