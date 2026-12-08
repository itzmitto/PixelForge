import { FPS } from './pixels.ts'
import type { Palette, Point, Resolution } from './pixels.ts'
import { Painter, Raster } from './painter.ts'

export const SIM_HZ = 120
export type Layer = 'back' | 'front'
export interface Presentation {
  characters?: boolean
  palette?: Palette
}
type Draw = (p: Painter, phase: number, layer: Layer, palette: Palette, seed: number, presentation: Presentation) => void

export interface Simulation {
  step(dt: number): void
  draw: Draw
}

export type Program = { draw: Draw } | { create(seed: number): Simulation }

export interface RasterEffect {
  size: Resolution
  palette: Palette
  frames: number
  loop: boolean
  origin: Point
  seed: number
  program: Program
  characters?: boolean
  cameraShake?(phase: number): Point
}

export function createRasterRenderer(effect: RasterEffect, presentation: Presentation = {}, sharedRaster?: () => Raster) {
  const { origin, program, seed } = effect
  const palette = presentation.palette ?? effect.palette
  const localRaster = sharedRaster ? undefined : new Raster(effect.size)
  const localPainter = localRaster && new Painter(localRaster, origin)
  let sim: Simulation | undefined
  let step = 0

  return {
    render(index: number, layers: readonly Layer[] = ['back', 'front']) {
      if (!Number.isSafeInteger(index) || index < 0) throw new RangeError('Expected a nonnegative frame index')
      const frame = effect.loop ? index % effect.frames : Math.min(index, effect.frames)
      const ticks = frame * (SIM_HZ / FPS)
      if ('create' in program) {
        if (!sim || ticks < step) {
          sim = program.create(seed)
          step = 0
        }
        while (step < ticks) {
          sim.step(1 / SIM_HZ)
          step++
        }
      }
      const raster = sharedRaster?.() ?? localRaster!
      const painter = localPainter ?? new Painter(raster, origin)
      raster.clear()
      for (const layer of layers) {
        const phase = frame / effect.frames
        if ('draw' in program) program.draw(painter, phase, layer, palette, seed, presentation)
        else sim?.draw(painter, phase, layer, palette, seed, presentation)
      }
      return raster
    },
  }
}
