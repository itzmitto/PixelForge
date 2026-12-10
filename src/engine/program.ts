import { applyAppearance } from './appearance.ts'
import type { Appearance } from './appearance.ts'
import { FPS } from './pixels.ts'
import type { Palette, Point, Resolution } from './pixels.ts'
import { Painter, Raster } from './painter.ts'
import type { PoseBlend } from './combat/choreography.ts'
import type { CombatSettings, Overlay } from './combat/settings.ts'
import type { Marker, Action, SceneLayer } from './combat/timeline.ts'

export const SIM_HZ = 120
export type Layer = 'back' | 'front'
export interface Presentation {
  characters?: boolean
  palette?: Palette
  combat?: CombatSettings
  debug?: readonly Overlay[]
  appearance?: Appearance
  seed?: number
  poseBlend?: PoseBlend
  sceneLayers?: readonly SceneLayer[]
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
  fps?: number
  loop: boolean
  origin: Point
  seed: number
  program: Program
  characters?: boolean
  combat?: Action
  timelineCombat?: { settings: CombatSettings; sockets(time:number):
    { weapon:readonly number[]; shield:readonly number[]; cape:readonly number[] } | undefined }
  markers?: readonly (Marker | { type: 'marker'; time: number; label: string })[]
  cameraShake?(phase: number): Point
}

export function createRasterRenderer(effect: RasterEffect, presentation: Presentation = {}, sharedRaster?: () => Raster) {
  const { origin, program } = effect
  const seed = presentation.seed ?? effect.seed
  const fps = effect.fps ?? FPS
  const localRaster = sharedRaster ? undefined : new Raster(effect.size)
  let painterForRaster = localRaster && new Painter(localRaster, origin)
  let sim: Simulation | undefined
  let step = 0

  const drawAt = (index: number, layers: readonly Layer[]) => {
    const frame = effect.loop ? index % effect.frames : Math.min(index, effect.frames)
    const ticks = Math.floor(frame * (SIM_HZ / fps) + 1e-8)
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
    const palette = presentation.palette ?? effect.palette
    const raster = sharedRaster?.() ?? localRaster!
    if (painterForRaster?.raster!==raster) painterForRaster = new Painter(raster,origin)
    const base = painterForRaster
    const painter = presentation.appearance ? applyAppearance(base,presentation.appearance) : base
    raster.clear()
    for (const layer of layers) {
      const phase = frame / effect.frames
      if ('draw' in program) program.draw(painter, phase, layer, palette, seed, presentation)
      else sim?.draw(painter, phase, layer, palette, seed, presentation)
    }
    return raster
  }
  return {
    render(index: number, layers: readonly Layer[] = ['back', 'front']) {
      if (!Number.isSafeInteger(index) || index < 0) throw new RangeError('Expected a nonnegative frame index')
      return drawAt(index, layers)
    },
    renderTime(seconds: number, layers: readonly Layer[] = ['back', 'front']) {
      if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Expected a nonnegative time')
      return drawAt(seconds * fps, layers)
    },
  }
}
