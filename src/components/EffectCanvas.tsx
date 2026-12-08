import { useEffect, useRef } from 'react'
import { animateWhileVisible, frameAt } from '../engine/playback.ts'
import { FPS, renderFrame } from '../engine/pixels.ts'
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
  onEnd?: () => void
}

export function EffectCanvas({ effect, playing, loop = true, speed = 1, restart = 0, zoom = 1, gallery = false, onEnd }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playback = useRef({ effect, restart: 0, elapsed: effect.poster * 1000 / FPS + 0.001, frame: -1 })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const renderer = 'program' in effect ? createRasterRenderer(effect) : undefined
    const image = renderer && ctx.createImageData(...effect.size)
    ctx.imageSmoothingEnabled = false
    const state = playback.current
    // Unified combat previews v1: keep the timeline when changing only the preview.
    if (state.effect.id !== effect.id || state.restart !== restart) {
      state.elapsed = 0
      state.restart = restart
      state.frame = -1
    }
    if (state.effect !== effect) {
      state.effect = effect
      state.frame = -1
    }

    function draw(delta: number) {
      state.elapsed += delta * speed
      const nativeFrame = frameAt(state.elapsed, effect.frames, loop)
      const frame = gallery && delta > 0 ? nativeFrame - nativeFrame % 2 : nativeFrame
      if (loop) state.elapsed %= effect.frames * 1000 / FPS
      if (frame !== state.frame) {
        state.frame = frame
        if (renderer && image) {
          renderer.render(frame).composite(image.data)
          ctx!.putImageData(image, 0, 0)
        } else if ('draw' in effect) {
          renderFrame(ctx!, effect.draw, frame, effect.frames, effect.palette, effect.size)
        }
      }
      if (!loop && playing && state.elapsed >= effect.frames * 1000 / FPS) onEnd?.()
    }

    draw(0)
    if (playing) return animateWhileVisible(canvas, draw)
  }, [effect, playing, loop, speed, restart, onEnd, gallery])

  return <canvas aria-hidden="true" ref={canvasRef} width={effect.size[0]} height={effect.size[1]} style={{ scale: zoom }} />
}
