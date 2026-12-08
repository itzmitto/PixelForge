import type { Effect } from '../effects/catalog.ts'
import { renderFrame } from './pixels.ts'
import { createRasterRenderer } from './program.ts'
import type { Presentation } from './program.ts'

export function spriteSheetLayout(frames: number, width: number, height: number) {
  const columns = Math.min(10, frames)
  return { columns, width: width * columns, height: height * Math.ceil(frames / columns) }
}

export async function renderSpriteSheet(effect: Effect, presentation: Presentation) {
  const [width,height] = effect.size
  const layout = spriteSheetLayout(effect.frames, width, height)
  const sheet = document.createElement('canvas')
  sheet.width = layout.width
  sheet.height = layout.height
  const target = sheet.getContext('2d')
  if (!target) throw new Error('Canvas is unavailable')

  const renderer = 'program' in effect ? createRasterRenderer(effect, presentation) : undefined
  const cell = document.createElement('canvas')
  cell.width = width
  cell.height = height
  const source = cell.getContext('2d')
  if (!source) throw new Error('Canvas is unavailable')
  const rgba = source.createImageData(width, height)
  const palette = presentation.palette ?? effect.palette
  for (let frame = 0; frame < effect.frames; frame++) {
    const x = frame % layout.columns * width, y = Math.floor(frame / layout.columns) * height
    if (renderer) {
      renderer.render(frame).composite(rgba.data)
      target.putImageData(rgba, x, y)
    } else if ('draw' in effect) {
      renderFrame(source, effect.draw, frame, effect.frames, palette, effect.size)
      target.drawImage(cell, x, y)
    }
    if (frame % 8 === 7) await new Promise<void>(resolve => setTimeout(resolve, 0))
  }
  return new Promise<Blob>((resolve, reject) => {
    sheet.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed')), 'image/png')
  })
}
