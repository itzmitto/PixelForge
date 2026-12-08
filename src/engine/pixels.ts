export const FPS = 30
export const TAU = Math.PI * 2

export type Palette = readonly [shadow: string, deep: string, body: string, edge: string, light: string, core: string]
export type Point = readonly [number, number]
export type Resolution = readonly [width: number, height: number]
export type PixelContext = Pick<CanvasRenderingContext2D, 'fillRect' | 'fillStyle'>
export type DrawEffect = (ctx: PixelContext, phase: number, palette: Palette, size: Resolution) => void

export function noise(seed: number) {
  const hash = Math.imul((seed ^ (seed >>> 16)), 0x45d9f3b)
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296
}

export function pixel(ctx: PixelContext, x: number, y: number, size: number, color: string) {
  const side = Math.max(1, Math.round(size))
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x - (side - 1) / 2), Math.round(y - (side - 1) / 2), side, side)
}

export function cluster(ctx: PixelContext, x: number, y: number, rx: number, ry: number, color: string, seed: number) {
  if (rx < 0.6 || ry < 0.6) return
  ctx.fillStyle = color
  const height = Math.round(ry)
  for (let row = -height; row <= height; row++) {
    const arch = Math.sqrt(Math.max(0, 1 - (row / (height + 0.55)) ** 2))
    const offset = noise(seed + row * 127)
    const span = Math.max(1, Math.round(rx * arch * (0.82 + offset * 0.34)))
    ctx.fillRect(Math.round(x - span + (offset - 0.5) * rx * 0.2), Math.round(y) + row, span * 2, 1)
  }
}

export function line(ctx: PixelContext, from: Point, to: Point, size: number, color: string) {
  let x = Math.round(from[0])
  let y = Math.round(from[1])
  const endX = Math.round(to[0])
  const endY = Math.round(to[1])
  const dx = Math.abs(endX - x)
  const dy = -Math.abs(endY - y)
  let error = dx + dy
  const side = Math.max(1, Math.round(size))
  const offset = Math.floor((side - 1) / 2)
  ctx.fillStyle = color
  for (;;) {
    ctx.fillRect(x - offset, y - offset, side, side)
    if (x === endX && y === endY) break
    const next = error * 2
    if (next >= dy) { error += dy; x += x < endX ? 1 : -1 }
    if (next <= dx) { error += dx; y += y < endY ? 1 : -1 }
  }
}

const ringSamples: readonly Point[] = Array.from({ length: 128 }, (_, i) => {
  const offset = i * TAU / 128
  return [Math.cos(offset), Math.sin(offset)]
})

export function ring(ctx: PixelContext, x: number, y: number, rx: number, ry: number, color: string, angle = 0, gaps = false) {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  ctx.fillStyle = color
  for (let i = 0; i < ringSamples.length; i++) {
    if (gaps && (i + 2) % 17 < 5) continue
    const [dx, dy] = ringSamples[i]
    ctx.fillRect(Math.round(x + (dx * cos - dy * sin) * rx), Math.round(y + (dy * cos + dx * sin) * ry), 1, 1)
  }
}

export function burst(ctx: PixelContext, x: number, y: number, age: number, reach: number, colors: Palette, count = 34, seed = 0) {
  if (age < 0 || age > 1) return
  for (let i = 0; i < count; i++) {
    const n = seed + i * 31
    if (age > 0.36 + noise(n + 51) * 0.64) continue
    const a = noise(n + 11) * TAU
    const distance = (0.18 + noise(n + 77) * 0.82) * reach
    const travel = 1 - (1 - age) ** 2
    const dx = Math.cos(a) * distance
    const dy = Math.sin(a) * distance * 0.77
    const end: Point = [x + dx * travel, y + dy * travel + age * age * 10]
    const trail = Math.max(0, travel - 0.10 * (1 - age))
    line(ctx, [x + dx * trail, y + dy * trail + age * age * 10], end, 1, colors[age < 0.35 ? 3 : 1])
    pixel(ctx, ...end, age < 0.38 && i % 4 === 0 ? 2 : 1, colors[age < 0.32 ? 5 : 2 + i % 3])
  }
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  draw: DrawEffect,
  index: number,
  frames: number,
  colors: Palette,
  size: Resolution,
) {
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, ...size)
  draw(ctx, Math.max(0, Math.min(frames - 1, index)) / frames, colors, size)
}

// Preserve the compositions authored on the original artboard while snapping every span to the native raster.
export function fitArt(draw: DrawEffect, source: Resolution): DrawEffect {
  return (ctx, phase, colors, size) => {
    const scale = Math.min(size[0] / source[0], size[1] / source[1])
    const offsetX = (size[0] - source[0] * scale) / 2
    const offsetY = (size[1] - source[1] * scale) / 2
    const snapped: PixelContext = {
      get fillStyle() { return ctx.fillStyle },
      set fillStyle(color) { ctx.fillStyle = color },
      fillRect(x, y, width, height) {
        const left = Math.round(offsetX + x * scale)
        const top = Math.round(offsetY + y * scale)
        ctx.fillRect(left, top, Math.round(offsetX + (x + width) * scale) - left, Math.round(offsetY + (y + height) * scale) - top)
      },
    }
    draw(snapped, phase, colors, source)
  }
}
