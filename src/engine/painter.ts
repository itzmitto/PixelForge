import { line, noise, pixel } from './pixels.ts'
import type { PixelContext, Point, Resolution } from './pixels.ts'
import { clamp, mix, polygon } from './shapes.ts'

export type RGB = readonly [number, number, number]
export type RGBA = readonly [number, number, number, number]

const inkCache = new Map<string, RGBA>()

export function ink(hex: string): RGBA {
  const cached = inkCache.get(hex)
  if (cached) return cached
  if (!/^#(?:[\da-f]{6}|[\da-f]{8})$/i.test(hex)) throw new Error(`Invalid color: ${hex}`)
  const n = Number.parseInt(hex.slice(1).padEnd(8, 'f'), 16)
  const color: RGBA = [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, (n & 255) / 255]
  if (inkCache.size>=2048) inkCache.delete(inkCache.keys().next().value!)
  inkCache.set(hex, color)
  return color
}

export function ramp(colors: readonly (RGB | RGBA)[], position: number, quantized = false): RGB {
  const t = clamp(position) * (colors.length - 1)
  if (quantized) {
    const [r, g, b] = colors[Math.round(t)]
    return [r, g, b]
  }
  const lo = colors[Math.floor(t)]
  const hi = colors[Math.ceil(t)]
  return [mix(lo[0], hi[0], t % 1), mix(lo[1], hi[1], t % 1), mix(lo[2], hi[2], t % 1)]
}

export function seeded(seed: number) {
  let index = 0
  return () => noise(seed + Math.imul(++index, 0x9e3779b9))
}

export function periodic(phase: number, cells: number, seed: number) {
  const x = (phase - Math.floor(phase)) * cells
  const i = Math.floor(x)
  const u = x - i
  return mix(noise(seed + i * 619), noise(seed + ((i + 1) % cells) * 619), u * u * (3 - 2 * u))
}

export class Raster {
  readonly color: Float32Array
  readonly light: Float32Array
  invalid = 0
  outside = 0

  readonly size: Resolution

  constructor(size: Resolution) {
    this.size = size
    this.color = new Float32Array(size[0] * size[1] * 4)
    this.light = new Float32Array(size[0] * size[1] * 3)
  }

  clear() {
    this.color.fill(0)
    this.light.fill(0)
    this.invalid = this.outside = 0
  }

  composite(out = new Uint8ClampedArray(this.color.length), background?: RGB | RGBA) {
    for (let j = 0, l = 0; j < this.color.length; j += 4, l += 3) {
      const covered = this.color[j + 3]
      if (!background && covered === 0 && this.light[l] === 0 && this.light[l+1] === 0 && this.light[l+2] === 0) {
        out[j] = out[j+1] = out[j+2] = out[j+3] = 0
        continue
      }
      const r = this.color[j] + this.light[l]
      const g = this.color[j + 1] + this.light[l + 1]
      const b = this.color[j + 2] + this.light[l + 2]
      const alpha = background ? 1 : Math.min(1, Math.max(covered, r / 255, g / 255, b / 255))
      if (alpha > 0) {
        const uncovered = 1 - covered
        out[j] = (r + (background?.[0] ?? 0) * uncovered) / alpha
        out[j + 1] = (g + (background?.[1] ?? 0) * uncovered) / alpha
        out[j + 2] = (b + (background?.[2] ?? 0) * uncovered) / alpha
      } else {
        out[j] = out[j + 1] = out[j + 2] = 0
      }
      out[j + 3] = alpha * 255
    }
    return out
  }
}

export class Painter {
  readonly raster: Raster
  readonly origin: Point

  constructor(raster: Raster, origin: Point = [0, 0]) {
    this.raster = raster
    this.origin = origin
  }

  private index(x: number, y: number) {
    x += this.origin[0]
    y += this.origin[1]
    if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y)) {
      this.raster.invalid++
      return -1
    }
    const [w, h] = this.raster.size
    if (x < 0 || y < 0 || x >= w || y >= h) {
      this.raster.outside++
      return -1
    }
    return y * w + x
  }

  plot(x: number, y: number, [r, g, b, a]: RGBA, opacity = 1) {
    const alpha = clamp(a * opacity)
    if (!alpha) return
    const index = this.index(x, y)
    if (index < 0) return
    const i = index * 4
    const dst = this.raster.color
    const rest = 1 - alpha
    dst[i] = r * alpha + dst[i] * rest
    dst[i + 1] = g * alpha + dst[i + 1] * rest
    dst[i + 2] = b * alpha + dst[i + 2] * rest
    dst[i + 3] = alpha + dst[i + 3] * rest
  }

  add(x: number, y: number, color: RGB | RGBA, strength: number) {
    if (strength <= 0) return
    const index = this.index(x, y)
    if (index < 0) return
    for (let c = 0; c < 3; c++) this.raster.light[index * 3 + c] += color[c] * strength
  }

  readonly context: PixelContext = {
    fillStyle: '#000000',
    fillRect: (x, y, w, h) => {
      if (![x, y, w, h].every(Number.isSafeInteger) || w < 0 || h < 0) {
        this.raster.invalid++
        return
      }
      const color = this.context.fillStyle
      if (typeof color !== 'string') throw new Error('Painter requires a hex fill style')
      const rgba = ink(color)
      for (let row = y; row < y + h; row++) {
        for (let col = x; col < x + w; col++) this.plot(col, row, rgba)
      }
    },
  }

  pixel(x: number, y: number, color: string, size = 1) {
    pixel(this.context, x, y, size, color)
  }

  line(from: Point, to: Point, color: string, size = 1) {
    if (![...from, ...to, size].every(Number.isFinite)) {
      this.raster.invalid++
      return
    }
    line(this.context, from, to, size, color)
  }

  polygon(points: readonly Point[], color: string) {
    if (points.length < 3 || !points.every(point => point.every(Number.isFinite))) {
      this.raster.invalid++
      return
    }
    polygon(this.context, points, color)
  }

  ellipse(x: number, y: number, rx: number, ry: number, plot: (x: number, y: number, distance: number) => void) {
    if (![x, y, rx, ry].every(Number.isFinite) || rx <= 0 || ry <= 0) {
      this.raster.invalid++
      return
    }
    for (let row = Math.ceil(y - ry); row <= Math.floor(y + ry); row++) {
      for (let col = Math.ceil(x - rx); col <= Math.floor(x + rx); col++) {
        const d = ((col - x) / rx) ** 2 + ((row - y) / ry) ** 2
        if (d < 1) plot(col, row, d)
      }
    }
  }

  glow(x: number, y: number, rx: number, ry: number, color: RGB | RGBA, strength: number) {
    this.ellipse(x, y, rx, ry, (col, row, d) => this.add(col, row, color, strength * (1 - d) ** 2))
  }
}
