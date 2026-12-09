import { Painter } from '../painter.ts'
import type { RGB, RGBA } from '../painter.ts'
import type { Point } from '../pixels.ts'

export function transformPainter(parent: Painter, origin: Point, flip = false, lighting = 1, clip = false) {
  function visible(x: number, y: number) {
    return !clip || (x + parent.origin[0] >= 0 && y + parent.origin[1] >= 0 &&
      x + parent.origin[0] < parent.raster.size[0] && y + parent.origin[1] < parent.raster.size[1])
  }
  return new class extends Painter {
    override plot(x: number, y: number, color: RGBA, opacity?: number) {
      const px = origin[0] + (flip ? -x : x), py = origin[1] + y
      if (visible(px, py)) parent.plot(px, py, color, opacity)
    }

    override add(x: number, y: number, color: RGB | RGBA, strength: number) {
      const px = origin[0] + (flip ? -x : x), py = origin[1] + y
      if (visible(px, py)) parent.add(px, py, color, strength * lighting)
    }
  }(parent.raster, parent.origin)
}
