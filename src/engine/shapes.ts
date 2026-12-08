import { cluster, line, noise, pixel, TAU } from './pixels.ts'
import type { Palette, PixelContext, Point } from './pixels.ts'

export const clamp = (n: number) => Math.min(1, Math.max(0, n))
export const out = (n: number) => 1 - (1 - clamp(n)) ** 3
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const arc = (x: number, y: number, rx: number, ry: number, angle: number): Point =>
  [x + Math.cos(angle) * rx, y + Math.sin(angle) * ry]

export function polygon(ctx: PixelContext, points: readonly Point[], color: string) {
  ctx.fillStyle = color
  const top = Math.ceil(Math.min(...points.map(point => point[1])))
  const bottom = Math.floor(Math.max(...points.map(point => point[1])))
  const edges: number[] = []
  for (let y = top; y <= bottom; y++) {
    edges.length = 0
    for (let i = 0; i < points.length; i++) {
      const [x0, y0] = points[i]
      const [x1, y1] = points[(i + 1) % points.length]
      if ((y0 > y) !== (y1 > y)) edges.push(mix(x0, x1, (y - y0) / (y1 - y0)))
    }
    edges.sort((a, b) => a - b)
    for (let i = 0; i + 1 < edges.length; i += 2) {
      const left = Math.round(edges[i])
      ctx.fillRect(left, y, Math.max(1, Math.round(edges[i + 1]) - left), 1)
    }
  }
}

export function plume(ctx: PixelContext, x: number, y: number, width: number, height: number, age: number, p: Palette, seed: number) {
  const life = clamp(1 - age)
  if (life < 0.035) return
  const alpha = (n: number) => Math.round(n * life).toString(16).padStart(2, '0')
  cluster(ctx, x, y, width, height, p[0] + alpha(178), seed)
  cluster(ctx, x - width * 0.15, y - height * 0.27, width * 0.72, height * 0.65, p[1] + alpha(112), seed + 301)
  cluster(ctx, x - width * 0.31, y - height * 0.39, width * 0.43, height * 0.31, p[2] + alpha(60), seed + 193)
}

export function gleam(ctx: PixelContext, x: number, y: number, r: number, p: Palette) {
  if (r < 1) return
  line(ctx, [x - r, y], [x + r, y], 1, p[3])
  line(ctx, [x, y - r], [x, y + r], 1, p[3])
  pixel(ctx, x, y, r > 6 ? 3 : 1, p[5])
}

export function trail(ctx: PixelContext, from: Point, to: Point, width: number, p: Palette) {
  line(ctx, from, to, width, p[1])
  line(ctx, from, to, Math.max(1, width * 0.52), p[3])
  line(ctx, [mix(from[0], to[0], 0.34), mix(from[1], to[1], 0.34)], to, 1, p[5])
}

export function sweep(ctx: PixelContext, x: number, y: number, rx: number, ry: number, start: number, end: number, thick: number, p: Palette) {
  const rim: Point[] = []
  const edge: Point[] = []
  const inner: Point[] = []
  let previous: Point | undefined
  for (let i = 0; i <= 30; i++) {
    const f = i / 30
    const a = mix(start, end, f)
    const w = Math.sin(f * Math.PI) * thick * (0.76 + noise(i * 217) * 0.45)
    const outer = arc(x, y, rx, ry, a)
    rim.push(outer)
    edge.push(arc(x, y, rx - w * 0.4, ry - w * 0.3, a))
    inner.push(arc(x, y, rx - w, ry - w * 0.76, a))
  }
  polygon(ctx, [...rim, ...inner.reverse()], p[2])
  polygon(ctx, [...rim, ...edge.reverse()], p[3])
  for (let i = 4; i < 29; i++) {
    if (previous) line(ctx, previous, rim[i], i > 14 ? 2 : 1, p[4])
    previous = rim[i]
  }
}

export function debris(ctx: PixelContext, x: number, y: number, age: number, width: number, height: number, count: number, p: Palette, seed: number) {
  if (age <= 0 || age >= 1) return
  for (let i = 0; i < count; i++) {
    const n = seed + i * 227
    const dx = (noise(n + 61) - 0.5) * width
    const launch = 0.28 + noise(n + 117) * 0.72
    const py = y - Math.max(0, Math.sin(Math.PI * age / (0.6 + launch * 0.4))) * height * launch
    if (age > 0.6 + launch * 0.4) continue
    const px = x + dx * out(age)
    const size = i % 9 === 0 ? 3 : i % 4 === 0 ? 2 : 1
    if (i % 3 === 0) line(ctx, [px - dx * 0.05, py + (age < 0.45 ? 3 : -3)], [px, py], 1, p[2])
    pixel(ctx, px, py, size, p[age < 0.31 ? 4 + i % 2 : 1 + i % 3])
  }
}

export function rune(ctx: PixelContext, x: number, y: number, seed: number, color: string, scale = 1) {
  const size = Math.max(1, Math.round(scale))
  for (let i = 0; i < 5; i++) {
    const off = (i - 2) * size
    pixel(ctx, x, y + off, size, color)
    if (noise(seed + 47 * i) > 0.45) pixel(ctx, x + size, y + off, size, color)
    if (noise(seed + 91 * i) > 0.55) pixel(ctx, x - size, y + off, size, color)
  }
}

export function orbitSpecks(ctx: PixelContext, x: number, y: number, rx: number, ry: number, phase: number, count: number, p: Palette, seed: number) {
  for (let i = 0; i < count; i++) {
    const n = seed + i * 431
    const a = noise(n + 117) * TAU + phase * TAU * (i % 3 ? 1 : -2)
    const spread = 0.75 + noise(n + 813) * 0.53
    const pt = arc(x, y, rx * spread, ry * spread, a)
    pixel(ctx, ...pt, i % 7 === 0 ? 2 : 1, p[2 + i % 4])
  }
}
