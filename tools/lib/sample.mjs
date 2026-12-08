import { FPS } from '../../src/engine/pixels.ts'
import { Painter, Raster } from '../../src/engine/painter.ts'
import { createRasterRenderer } from '../../src/engine/program.ts'

export function sampler(effect, presentation = {}) {
  if ('program' in effect) return createRasterRenderer(effect, presentation)
  const raster = new Raster(effect.size)
  const painter = new Painter(raster)
  return {
    render(index) {
      raster.clear()
      effect.draw(painter.context, index / effect.frames, effect.palette, effect.size)
      return raster
    },
  }
}

export function check(effect, presentation = {}) {
  const { frames, size: [w, h], poster } = effect
  if (!Number.isInteger(frames) || frames < 2 || frames > FPS * 12 ||
      ![w, h].every(v => Number.isInteger(v) && v >= 8 && v <= 512) ||
      !Number.isInteger(poster) || poster < 0 || poster >= frames ||
      (effect.origin && (effect.origin.length !== 2 || !effect.origin.every(Number.isInteger)))) {
    throw new Error('Invalid duration, resolution, origin or poster')
  }
  const sequential = sampler(effect, presentation)
  const seeking = sampler(effect, presentation)
  const timings = []
  const differences = []
  let previous
  let first
  let edge = 0
  let spill = 0
  let invalid = 0
  let visible = false
  let end
  for (let i = 0; i <= frames; i++) {
    const start = performance.now()
    const raster = sequential.render(i)
    const frame = raster.composite()
    timings.push(performance.now() - start)
    invalid += raster.invalid
    spill += raster.outside
    if (i === frames) {
      end = frame
      break
    }
    visible ||= frame.some((value, j) => j % 4 === 3 && value > 0)
    if (previous) differences.push(distance(previous, frame))
    first ??= frame
    previous = frame
    for (let x = 0; x < w; x++) edge += Number(frame[x * 4 + 3] > 4) + Number(frame[((h - 1) * w + x) * 4 + 3] > 4)
    for (let y = 1; y < h - 1; y++) edge += Number(frame[y * w * 4 + 3] > 4) + Number(frame[(y * w + w - 1) * 4 + 3] > 4)
    const other = seeking.render(frames - 1 - i).composite()
    if (distance(other, sampler(effect, presentation).render(frames - 1 - i).composite())) throw new Error('Non-deterministic seek')
    if (distance(frame, sampler(effect, presentation).render(i).composite())) throw new Error('Non-deterministic playback')
  }
  if (!visible || !differences.some(Boolean)) throw new Error('Effect must draw and animate')
  if (invalid) throw new Error(`${invalid} invalid raster coordinates`)
  if (spill || edge) throw new Error(`Possible clipping: ${spill} out-of-bounds writes, ${edge} occupied border pixels`)
  if (!effect.loop && (end.some(Boolean) || previous.some(Boolean))) throw new Error('One-shot must end transparent in the last frame and at duration')
  if (effect.loop) {
    if ('program' in effect && 'draw' in effect.program) {
      const raster = new Raster(effect.size)
      const painter = new Painter(raster, effect.origin)
      for (const layer of ['back', 'front']) effect.program.draw(painter, 1, layer, effect.palette, effect.seed, presentation)
      if (raster.invalid || raster.outside || distance(raster.composite(), first) > 1 / (w * h)) {
        throw new Error('Pure loop does not return to its starting pose at duration')
      }
    }
    const seam = distance(previous, first)
    const typical = percentile(differences, 0.9)
    if (seam > Math.max(typical * 2, 12 / (w * h)) || distance(end, first)) throw new Error(`Loop seam: ${seam.toFixed(4)} vs typical ${typical.toFixed(4)}`)
  }
  const p95 = percentile(timings, 0.95)
  if (p95 > 1000 / FPS) throw new Error(`Frame budget exceeded: p95 ${p95.toFixed(2)} ms`)
  return `${frames} frames · ${(frames / FPS).toFixed(2)} s · p95 ${p95.toFixed(2)} ms`
}

function percentile(values, fraction) {
  return values.sort((a, b) => a - b)[Math.floor((values.length - 1) * fraction)]
}

function distance(a, b) {
  let total = 0
  for (let i = 0; i < a.length; i += 4) {
    total += Math.abs(a[i + 3] - b[i + 3])
    for (let c = 0; c < 3; c++) total += Math.abs(a[i + c] * a[i + 3] - b[i + c] * b[i + 3]) / 255
  }
  return total / (a.length * 255)
}
