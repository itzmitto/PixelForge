import { burst, cluster, line, noise, pixel, ring, TAU } from '../engine/pixels.ts'
import type { DrawEffect } from '../engine/pixels.ts'
import { arc, clamp, debris, gleam, mix, orbitSpecks, out, plume, polygon, rune, sweep, trail } from '../engine/shapes.ts'

export const magicMissile: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w * (0.17 + t * 0.67)
  const y = h * (0.58 - Math.sin(t * Math.PI) * 0.25 + t * 0.12)
  const exit = clamp((1 - t) / 0.17)
  for (let shot = -1; shot <= 1; shot++) {
    let last: readonly [number, number] | undefined
    for (let j = 19; j >= 0; j--) {
      const lag = j / 19
      const twirl = t * TAU * 2 - lag * 4.7 + shot * 2.094
      const px = x - lag * w * 0.39 + shot * 3
      const py = y + Math.sin(twirl) * (7 + lag * h * 0.12) + shot * 8
      if (last && exit > 0.19) line(ctx, last, [px, py], (2.5 - lag * 1.8) * exit, p[j > 6 ? 2 : 4])
      if (j % 4 === 0) pixel(ctx, px - 7, py + Math.cos(twirl) * 7, 1, p[2 + j % 3])
      if (j < 4) cluster(ctx, px, py, (4 - j * 0.65) * exit, (2.4 - j * 0.39) * exit, p[3 + j % 2], j * 501 + shot * 37)
      if (j === 0) gleam(ctx, px + 2, py, 5 * exit, p)
      last = [px, py]
    }
  }
  if (t > 0.75) burst(ctx, x + 3, y, (t - 0.75) * 4, 31, p, 29, 711)
}

export const manaExplosion: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const y = h * 0.51
  const start = 0.32
  const age = clamp((t - start) / (1 - start))
  if (t < start) {
    const charge = 1 - t / start
    orbitSpecks(ctx, x, y, 7 + charge * w * 0.41, 5 + charge * h * 0.39, t * 1.94, 57, p, 873)
    ring(ctx, x, y, 8 + charge * 26, 6 + charge * 26, p[3], 0, true)
    gleam(ctx, x, y, 14 - charge * 10, p)
    return
  }
  for (let i = 0; i < 13; i++) {
    const n = i * 319
    const a = i * TAU / 13 + age * 0.67
    const reach = 20 + noise(n + 51) * w * 0.31
    const r = out(age * 1.18) * reach
    const pt = arc(x, y, r, r * 0.77, a)
    if (age < 0.76) {
      const tail = arc(x, y, r * 0.38, r * 0.31, a - 0.37)
      const mid = arc(x, y, r * 0.78, r * 0.5, a - 0.09)
      polygon(ctx, [tail, mid, pt, [pt[0] - 4, pt[1] + 8], [mid[0] - 5, mid[1] + 5]], p[1 + i % 3])
      trail(ctx, mid, pt, (1 - age) * 8, p)
      gleam(ctx, ...pt, (1 - age) * 8, p)
    }
  }
  ring(ctx, x, y, 8 + out(age) * w * 0.42, 4 + out(age) * h * 0.33, p[age < 0.29 ? 4 : 2], age * 2, true)
  burst(ctx, x, y, age, w * 0.49, p, 88, 123)
  cluster(ctx, x, y, 25 * (1 - out(age * 1.7)), 20 * (1 - out(age * 1.7)), p[5], 191)
}

export const arcaneCircle: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const y = h * 0.62
  const rx = w * 0.37
  const ry = h * 0.24
  const time = t * TAU
  cluster(ctx, x, y, rx * 0.86, ry * 0.86, p[0] + '8e', 193)
  ring(ctx, x, y, rx, ry, p[4])
  ring(ctx, x, y, rx - 2, ry - 2, p[3], time, true)
  ring(ctx, x, y, rx * 0.77, ry * 0.77, p[3])
  ring(ctx, x, y, rx * 0.62, ry * 0.62, p[4], -time, true)
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12 + time
    const pt = arc(x, y, rx * 0.89, ry * 0.88, a)
    rune(ctx, ...pt, i * 53, p[3 + i % 3], i % 3 === 0 ? 2 : 1)
    if (i % 2 === 0) {
      const from = arc(x, y, rx * 0.57, ry * 0.57, a)
      const to = arc(x, y, rx * 0.57, ry * 0.57, a + 2 * TAU / 6)
      line(ctx, from, to, 1, p[2])
      pixel(ctx, ...from, 2, p[5])
    }
  }
  const focus = y - h * (0.15 + Math.sin(time) * 0.04)
  polygon(ctx, [[x, focus - 10], [x + 5, focus - 1], [x, focus + 10], [x - 5, focus + 1]], p[3])
  gleam(ctx, x, focus, 4 + Math.sin(time) * 2, p)
  for (let i = 0; i < 32; i++) {
    const age = (noise(i * 281 + 72) + t * (1 + i % 2)) % 1
    const a = noise(i * 181) * TAU + time
    const height = age * h * 0.45
    const [px, py] = arc(x, y - height, rx * (0.65 - age * 0.35), ry * 0.5, a)
    if (i % 5 === 0 && age < 0.85) rune(ctx, px, py, i * 71, p[2 + i % 3])
    else pixel(ctx, px, py, age < 0.47 ? 2 : 1, p[2 + i % 4])
  }
}

export const darkSlash: DrawEffect = (ctx, t, p, [w, h]) => {
  const age = out(t)
  const x = w * 0.52
  const y = h * 0.52
  const life = clamp((1 - t) / 0.38)
  const rx = w * (0.16 + age * 0.28)
  const ry = h * (0.12 + age * 0.31)
  const a = -2.57 + age * 1.94
  for (let i = 0; i < 3; i++) {
    const from = a + i * 0.13
    const centerY = y + (i - 1) * 8
    if (life > 0.055) sweep(ctx, x - i * 5, centerY, rx - i * 8, ry - i * 4, from, from + 2.65, (17 - i * 3) * life, p)
  }
  for (let i = 0; i < 37; i++) {
    const n = i * 813
    const theta = a + noise(n + 85) * 2.73
    const pt = arc(x, y, rx * (0.9 + noise(n + 57) * 0.31), ry * (0.82 + noise(n + 61) * 0.33), theta)
    if (i % 5 === 0) plume(ctx, ...pt, 3 + t * 4, 3 + t * 4, t, p, n)
    else if (t < 0.65 + noise(n + 108) * 0.27) pixel(ctx, ...pt, i % 7 === 0 ? 2 : 1, p[2 + i % 4])
  }
  if (life > 0.4) gleam(ctx, ...arc(x, y, rx, ry, a + 1.64), 8 * life, p)
}

export const voidExplosion: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const y = h * 0.48
  const release = 0.44
  const age = clamp((t - release) / (1 - release))
  const pull = t < release ? 1 - t / release : age
  const radius = 8 + w * 0.39 * out(pull)
  const hole = w * 0.13 * (1 - out(age * 1.35)) * (0.63 + (1 - pull) * 0.38)
  for (let i = 0; i < 12; i++) {
    const angle = i * TAU / 12 + t * 8
    const point = arc(x, y, radius, radius * 0.81, angle)
    const bend = arc(x, y, radius * 0.59, radius * 0.44, angle - 0.47)
    const tip = arc(x, y, hole, hole * 0.91, angle - 0.57)
    if (age < 0.76) {
      trail(ctx, point, bend, 3 + (1 - pull) * 4, p)
      trail(ctx, bend, tip, 2 + (1 - pull) * 5, p)
    }
    if (age > 0) plume(ctx, ...point, 3 + age * 12, 3 + age * 7, age, p, i * 391)
  }
  cluster(ctx, x, y, hole + 3, hole * 0.87 + 3, p[3], 112)
  cluster(ctx, x, y, hole, hole * 0.87, '#090710', 701)
  if (age > 0) {
    ring(ctx, x, y, radius, radius * 0.81, p[age < 0.35 ? 4 : 1], t * 7, true)
    burst(ctx, x, y, age, w * 0.57, p, 69, 187)
  } else orbitSpecks(ctx, x, y, radius, radius * 0.81, -t, 57, p, 591)
}

export const divineBeam: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const ground = h * 0.79
  const release = 0.29
  const age = clamp((t - release) / (1 - release))
  const lit = t >= release
  const radius = (lit ? 15 + age * w * 0.27 : 8 + t * 79)
  ring(ctx, x, ground, radius, radius * 0.24, p[lit && age > 0.5 ? 2 : 4], t * 3, true)
  ring(ctx, x, ground, radius * 0.78, radius * 0.18, p[3])
  for (let i = 0; i < 8; i++) {
    const pt = arc(x, ground, radius * 0.89, radius * 0.22, i * TAU / 8 + t * 3)
    rune(ctx, ...pt, i * 21, p[3])
  }
  if (lit && age < 0.82) {
    const top = h * 0.09
    const width = w * 0.17 * clamp((0.82 - age) / 0.51)
    for (let i = 0; i < 4; i++) {
      const a = 1 - i * 0.22
      polygon(ctx, [[x - width * a * 0.8, top], [x + width * a * 0.8, top], [x + width * a * 0.48, ground - 1], [x, ground + 6], [x - width * a * 0.51, ground]], p[2 + i])
    }
    for (let i = 0; i < 12; i++) {
      const n = i * 511
      const f = (noise(n + 39) + t * (2 + i % 2)) % 1
      const px = x + (noise(n + 97) - 0.5) * w * 0.56
      const py = mix(ground, top, f)
      line(ctx, [px, py - i % 5 - 4], [px, py], 1, p[2 + i % 3])
      if (i % 3 === 0) gleam(ctx, px, py, 4, p)
    }
  }
  gleam(ctx, x, ground - 4, lit ? (1 - age) * 22 : 2 + t * 21, p)
  debris(ctx, x, ground, age, w * 0.86, h * 0.58, 52, p, 811)
}

export const holyExplosion: DrawEffect = (ctx, t, p, [w, h]) => {
  const x = w / 2
  const y = h * 0.56
  const a = out(t)
  const radius = w * (0.09 + a * 0.34)
  const life = clamp((1 - t) / 0.4)
  for (let i = 0; i < 10; i++) {
    const turn = i * TAU / 10 + a * 0.46
    const length = radius * (i % 2 === 0 ? 0.94 : 0.69)
    const root = arc(x, y, radius * 0.14, radius * 0.14, turn)
    const tip = arc(x, y, length, length * 0.72, turn)
    const left = arc(x, y, length * 0.48, length * 0.39, turn - life * 0.48)
    const right = arc(x, y, length * 0.55, length * 0.41, turn + life * 0.36)
    if (life > 0.06) {
      polygon(ctx, [root, left, tip, right], p[2])
      polygon(ctx, [root, left, tip], p[4])
      line(ctx, root, tip, life * 1.8, p[5])
      gleam(ctx, ...tip, life * 6, p)
    }
  }
  if (t < 0.89) {
    ring(ctx, x, y, radius * 1.07, radius * 0.78, p[t < 0.38 ? 4 : 2], a * 3, true)
    ring(ctx, x, y, radius * 0.76, radius * 0.59, p[3], -a * 4, true)
  }
  gleam(ctx, x, y, (1 - a) * 30 + 2, p)
  cluster(ctx, x, y, 21 * (1 - a), 17 * (1 - a), p[5], 771)
  burst(ctx, x, y, t, w * 0.55, p, 71, 195)
}
