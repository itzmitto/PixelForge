import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { FPS } from '../../src/engine/pixels.ts'
import { spriteSheetLayout } from '../../src/engine/sprite-export.ts'
import { encodePNG } from './png.mjs'

const filename = index => `frame-${String(index).padStart(4, '0')}.png`

function sheet(frames, w, h, columns, scale = 1, background) {
  const width = w * columns * scale
  const height = h * Math.ceil(frames.length / columns) * scale
  const rgba = new Uint8ClampedArray(width * height * 4)
  for (const [i, frame] of frames.entries()) {
    for (let y = 0; y < h * scale; y++) {
      for (let x = 0; x < w * scale; x++) {
        const src = (Math.floor(y / scale) * w + Math.floor(x / scale)) * 4
        const dst = ((Math.floor(i / columns) * h * scale + y) * width + (i % columns) * w * scale + x) * 4
        if (!background) rgba.set(frame.subarray(src, src + 4), dst)
        else {
          const a = frame[src + 3] / 255
          for (let c = 0; c < 3; c++) rgba[dst + c] = frame[src + c] * a + background[c] * (1 - a)
          rgba[dst + 3] = 255
        }
      }
    }
  }
  return encodePNG(width, height, rgba)
}

export function record(effect, render, output, flags) {
  const [w, h] = effect.size
  const layout = spriteSheetLayout(effect.frames, w, h)
  const { columns } = layout
  const frameDir = join(output, 'frames')
  mkdirSync(frameDir, { recursive: true })
  const frames = Array.from({ length: effect.frames }, (_, i) => {
    const frame = render(i)
    writeFileSync(join(frameDir, filename(i)), encodePNG(w, h, frame))
    return frame
  })
  const count = Math.min(frames.length, flags.includes('--all') ? frames.length : 12)
  const contacts = Array.from({ length: count }, (_, i) => frames[Math.round(i * (frames.length - 1) / Math.max(1, count - 1))])
  writeFileSync(join(output, 'contact.png'), sheet(contacts, w, h, 4, 2, [13, 16, 29]))
  writeFileSync(join(output, 'sprites.png'), sheet(frames, w, h, columns))
  const metadata = {
    frames: Object.fromEntries(frames.map((_, i) => [filename(i), {
      frame: { x: i % columns * w, y: Math.floor(i / columns) * h, w, h },
      duration: 1000 / FPS,
    }])),
    meta: {
      id: effect.id, image: 'sprites.png', fps: FPS, duration: effect.frames / FPS, loop: effect.loop,
      origin: effect.origin ?? [0, 0], size: { w: layout.width, h: layout.height },
      characters: flags.includes('--characters'),
    },
  }
  writeFileSync(join(output, 'sprites.json'), JSON.stringify(metadata, null, 2) + '\n')
  for (const format of ['gif', 'mp4']) {
    if (!flags.includes(`--${format}`)) continue
    const scale = 'scale=iw*3:ih*3:flags=neighbor'
    const graph = format === 'gif'
      ? `${scale},split[a][b];[a]palettegen=reserve_transparent=1[p];[b][p]paletteuse=dither=none`
      : `${scale},pad=ceil(iw/2)*2:ceil(ih/2)*2`
    const options = format === 'gif' ? ['-loop', effect.loop ? '0' : '-1'] : ['-pix_fmt', 'yuv420p', '-movflags', '+faststart']
    const result = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-filter_complex_threads', '1',
      '-framerate', String(FPS), '-i', join(frameDir, 'frame-%04d.png'), '-frames:v', String(effect.frames),
      '-filter_complex', graph, ...options, join(output, `preview.${format}`)], { encoding: 'utf8' })
    if (result.error?.code === 'ENOENT') console.warn(`FFmpeg missing; skipped ${format.toUpperCase()} preview.`)
    else if (result.status !== 0) throw new Error(result.stderr || String(result.error))
  }
}
