import { periodic, ink, seeded } from '../engine/painter.ts'
import type { Painter } from '../engine/painter.ts'
import { clamp } from '../engine/shapes.ts'
import { TAU } from '../engine/pixels.ts'
import type { Palette, Point } from '../engine/pixels.ts'
import type { Program } from '../engine/program.ts'

export interface FlameShape {
  x: number
  y: number
  height: number
  width: number
  curl: number
}

export function spiritFlame(
  tongues: readonly FlameShape[], seed: number, smoke: number, sparks: number,
): Program {
  const rand = seeded(seed)
  const motes = Array.from({ length: Math.max(smoke, sparks) }, () =>
    [rand(), rand(), rand(), rand(), rand()] as const)
  return {
    draw(p, phase, layer, colors) {
      const flow = (offset: number, cells: number, key: number) => 2 * periodic(phase + offset, cells, seed + key) - 1
      const bob = 1.8 * flow(0, 5, 151)
      if (layer === 'back') {
        p.glow(0, 0, 29, 6, [29, 72, 222], 0.21 + 0.045 * flow(0, 5, 170))
        for (const [offset, drift, speed, size, key] of motes.slice(0, smoke)) {
          const t = (phase + offset) % 1
          const x = (drift - 0.48) * (15 + t * 70) + Math.sin(t * 7 + key * TAU) * (3 + 6 * t)
          const y = -16 - (44 + speed * 38) * t
          const width = 4 + t * (7 + size * 4)
          const alpha = Math.sin(t * Math.PI) ** 2 * (0.12 + size * 0.16)
          mist(p, x, y, width, alpha)
        }
        return
      }

      // Each ramp step traces a shorter contour, leaving the tall tips deep blue.
      const heights = [1, 0.96, 0.80, 0.59, 0.37, 0.19]
      const widths = [1, 0.84, 0.65, 0.47, 0.27, 0.14]
      for (let shade = 0; shade < colors.length; shade++) {
        for (const [i, tongue] of tongues.entries()) {
          if (shade === 5 && i !== 0) continue
          const left: Point[] = []
          const right: Point[] = []
          const h = tongue.height * heights[shade] * (1 + 0.15 * flow(i * 0.09, 6, i * 143))
          const w = tongue.width * widths[shade]
          const y0 = tongue.y + bob - shade * 0.65
          const rows = Math.ceil(h)
          for (let row = 0; row <= rows; row++) {
            const u = row / rows
            const s = row / tongue.height
            const bend = Math.sin(s * 5.3 - 1.4) * s * tongue.curl
            const sway = flow(-s * 0.39, 5, i * 227 + 62) * s * 12
            const x = tongue.x + bend + sway + shade * s * 0.44
            const taper = Math.sin(Math.PI * (0.19 + u * 0.81)) ** 1.12
            const rag = flow(-s * 0.72, 9, i * 163 + 97)
            const radius = w * taper * (1 + s * rag * 0.75)
            const y = y0 - row
            left.push([x - radius * (1 + rag * 0.19), y])
            right.push([x + radius * (1 - rag * 0.19), y])
          }
          p.polygon([...left, ...right.reverse()], colors[shade])
        }
      }

      p.glow(tongues[0].x, tongues[0].y - 10 + bob, 13, 16, [35, 155, 255], 0.13)
      for (const [offset, side, speed, size, key] of motes.slice(0, sparks)) {
        const t = (phase * (key > 0.78 ? 2 : 1) + offset) % 1
        const x = (side - 0.5) * (24 + t * 55) + Math.sin(t * 5 + key * TAU) * t * 9
        const y = -13 - t * (43 + speed * 34) - key * 17
        const alpha = clamp(t * 12) * (1 - t) ** 1.12
        const c = ink(colors[t < 0.21 ? 5 : t < 0.58 ? 3 : 2])
        const px = Math.round(x)
        const py = Math.round(y)
        p.plot(px, py, c, alpha)
        if (size > 0.64) p.plot(px, py + 1, ink(colors[2]), alpha * 0.75)
        if (size > 0.88) p.glow(px, py, 3, 3, [44, 129, 255], alpha * 0.24)
      }
    },
  }
}

function mist(p: Painter, x: number, y: number, width: number, alpha: number) {
  const layers = [
    [0, 0, 1, 0.62, '#142553'],
    [-0.23, -0.22, 0.72, 0.47, '#253b76'],
    [-0.38, -0.34, 0.38, 0.25, '#365699'],
  ] as const
  for (const [dx, dy, rx, ry, c] of layers) {
    p.ellipse(x + dx * width, y + dy * width, width * rx, width * ry, (col, row, d) => {
      p.plot(col, row, ink(c), alpha * (1 - d * 0.7))
    })
  }
}

export const spiritPalette: Palette = ['#100f38', '#202485', '#2348d8', '#139fea', '#63edff', '#e8ffff']
