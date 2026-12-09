import { useEffect, useImperativeHandle, useRef } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { animateWhileVisible, frameAt } from '../engine/playback.ts'
import { FPS, renderFrame } from '../engine/pixels.ts'
import type { Palette, Resolution } from '../engine/pixels.ts'
import { Raster } from '../engine/painter.ts'
import { createRasterRenderer } from '../engine/program.ts'
import type { Effect } from '../effects/catalog.ts'

interface Props {
  effect: Effect
  playing: boolean
  loop?: boolean
  speed?: number
  restart?: number
  zoom?: number
  gallery?: boolean
  characters?: boolean
  palette?: Palette
  shake?: boolean
  ref?: RefObject<((frame: number) => void) | null>
  onFrame?: (frame: number) => void
  onEnd?: () => void
}

const galleryBuffers = new Map<string, { raster: Raster; image: ImageData }>()
function galleryBuffer(size: Resolution) {
  const key = size.join('x')
  let buffer = galleryBuffers.get(key)
  if (buffer) galleryBuffers.delete(key)
  else {
    buffer = { raster: new Raster(size), image: new ImageData(...size) }
    if (galleryBuffers.size >= 4) galleryBuffers.delete(galleryBuffers.keys().next().value!)
  }
  galleryBuffers.set(key, buffer)
  return buffer
}

export function combatStageStyle(effect: Effect, zoom = 1): CSSProperties | undefined {
  if (!('program' in effect) || !effect.characters) return
  const [width, height] = effect.size
  return {
    '--canvas-height-ratio': height / width,
    '--ground-offset': (effect.origin[1] / height - 0.5) * zoom,
  } as CSSProperties
}

export function EffectCanvas({ effect, playing, loop = true, speed = 1, restart = 0, zoom = 1, gallery = false,
  characters = false, palette = effect.palette, shake = false, ref, onFrame, onEnd }: Props) {
  const fps = 'program' in effect ? effect.fps ?? FPS : FPS
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playback = useRef({ effect, restart: 0, elapsed: (effect.poster + 0.00001) * 1000 / fps })

  const seek = useRef<(frame: number) => void>(() => {})
  useImperativeHandle(ref, () => frame => seek.current(frame), [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const renderer = 'program' in effect ? createRasterRenderer(effect, { characters, palette }, gallery ? () => galleryBuffer(effect.size).raster : undefined) : undefined
    const image = renderer && !gallery ? ctx.createImageData(...effect.size) : undefined
    ctx.imageSmoothingEnabled = false
    const state = playback.current
    if (state.effect.id !== effect.id || state.restart !== restart) {
      state.elapsed = 0
      state.restart = restart
    }
    state.effect = effect
    let previous = -1
    let offset = ''
    const total = effect.frames * 1000 / fps

    function draw(delta: number) {
      state.elapsed = Math.min(loop ? Infinity : total, state.elapsed + delta * speed)
      const nativeFrame = frameAt(state.elapsed, effect.frames, loop, fps)
      const frame = gallery && delta > 0 ? nativeFrame - nativeFrame % 2 : nativeFrame
      if (loop) state.elapsed %= total
      if (frame !== previous) {
        previous = frame
        if (renderer) {
          const output = image ?? galleryBuffer(effect.size).image
          renderer.render(frame).composite(output.data)
          ctx!.putImageData(output, 0, 0)
        } else if ('draw' in effect) {
          renderFrame(ctx!, effect.draw, frame, effect.frames, palette, effect.size)
        }
        onFrame?.(frame)
      }
      if (shake && playing && 'program' in effect && effect.cameraShake) {
        const [x,y] = effect.cameraShake(frame / effect.frames)
        const next = x || y ? `${100*x/effect.size[0]}% ${100*y/effect.size[1]}%` : ''
        if (offset !== next) canvas!.style.translate = offset = next
      }
      if (!loop && playing && state.elapsed >= total) onEnd?.()
    }

    seek.current = frame => {
      state.elapsed = (Math.max(0, Math.min(effect.frames - 1, frame)) + 0.00001) * 1000 / fps
      draw(0)
    }

    draw(0)
    const stop = playing ? animateWhileVisible(canvas, draw) : undefined
    return () => {
      stop?.()
      seek.current = () => {}
      canvas.style.translate = ''
    }
  }, [effect, playing, loop, speed, restart, onEnd, gallery, characters, palette, onFrame, shake, fps])

  return <canvas aria-hidden="true" ref={canvasRef} width={effect.size[0]} height={effect.size[1]} style={{ scale: zoom }} />
}
