import { useEffect, useImperativeHandle, useRef } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { watchDocument, watchViewport } from '../engine/visibility.ts'
import { animateWhileVisible, frameAt } from '../engine/playback.ts'
import { FPS, renderFrame } from '../engine/pixels.ts'
import type { Palette } from '../engine/pixels.ts'
import { createRasterRenderer } from '../engine/program.ts'
import type { StagedPose } from '../engine/combat/choreography.ts'
import type { Presentation } from '../engine/program.ts'
import type { Effect } from '../effects/catalog.ts'

interface Props {
  effect: Effect
  blend?: { from: StagedPose; duration: number }
  playing: boolean
  loop?: boolean
  speed?: number
  restart?: number
  zoom?: number
  characters?: boolean
  palette?: Palette
  shake?: boolean
  ref?: RefObject<((frame: number) => void) | null>
  onFrame?: (frame: number) => void
  onEnd?: () => void
}

export function combatStageStyle(effect: Effect, zoom = 1): CSSProperties | undefined {
  if (!('program' in effect) || !effect.characters) return
  const [width, height] = effect.size
  return {
    '--canvas-height-ratio': height / width,
    '--ground-offset': (effect.origin[1] / height - 0.5) * zoom,
  } as CSSProperties
}

export function EffectCanvas({ effect, playing, loop = true, speed = 1, restart = 0, zoom = 1,
  blend, characters = false, palette = effect.palette, shake = false, ref, onFrame, onEnd }: Props) {
  const fps = 'program' in effect ? effect.fps ?? FPS : FPS
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playback = useRef({ effect, restart: 0, elapsed: (effect.poster + 0.00001) * 1000 / fps, blend, blendTime:0 })

  const resident = useRef<{
    effect: Effect
    presentation: Presentation
    renderer: ReturnType<typeof createRasterRenderer>
    image: ImageData
  }>(undefined)

  const seek = useRef<(frame: number) => void>(() => {})
  useImperativeHandle(ref, () => frame => seek.current(frame), [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let ctx: CanvasRenderingContext2D | null = null
    let buffer: typeof resident.current
    let visible = false
    const state = playback.current
    if (state.effect.id !== effect.id || state.restart !== restart) {
      state.elapsed = 0
      state.restart = restart
    }
    if (state.blend !== blend) {
      state.blend = blend
      state.blendTime = 0
    }
    state.effect = effect
    let previous = -1
    let offset = ''
    const total = effect.frames * 1000 / fps

    function draw(delta: number) {
      if (!visible || document.hidden) return
      if (!ctx) {
        ctx = canvas!.getContext('2d')
        if (!ctx) return
        ctx.imageSmoothingEnabled = false
        if ('program' in effect) {
          const cached=resident.current
          if(cached?.effect===effect && cached.presentation.characters===characters && cached.presentation.palette===palette) buffer=cached
          else {
            const presentation: Presentation={characters,palette}
            buffer=resident.current={ effect,presentation,renderer:createRasterRenderer(effect,presentation),
              image:cached && cached.image.width===effect.size[0] && cached.image.height===effect.size[1]
                ? cached.image : ctx.createImageData(...effect.size) }
          }
        }
      }
      const phaseBlend = blend && state.blendTime < blend.duration
      if (phaseBlend) {
        state.blendTime = Math.min(blend.duration,state.blendTime + delta/1000)
        if(buffer) buffer.presentation.poseBlend = { from:blend.from,progress:state.blendTime/blend.duration }
      } else {
        if(buffer) buffer.presentation.poseBlend = undefined
        state.elapsed = Math.min(loop ? Infinity : total,state.elapsed + (playing ? delta*speed : 0))
      }
      const frame = frameAt(state.elapsed, effect.frames, loop, fps)
      if (loop) state.elapsed %= total
      if (frame !== previous || phaseBlend) {
        previous = frame
        if (buffer) {
          buffer.renderer.render(frame).composite(buffer.image.data)
          ctx!.putImageData(buffer.image, 0, 0)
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
      previous = -1
      if (blend) state.blendTime = blend.duration
      if (visible) draw(0)
    }

    let subscription = playing || blend&&state.blendTime<blend.duration ? animateWhileVisible(canvas,delta=>{
      visible = true
      draw(delta)
      if (!playing && blend && state.blendTime>=blend.duration) {
        subscription?.stop()
        subscription=undefined
      }
    },{ fps,onVisibility:inView=>{visible=inView} }) : undefined
    const stop = playing ? undefined : watchViewport(canvas,inView=>{
      visible = inView
      if (inView) draw(0)
    })
    const refresh = () => { if (!playing && visible) draw(0) }
    const stopPage = playing ? undefined : watchDocument(refresh)
    return () => {
      subscription?.stop()
      stop?.()
      stopPage?.()
      seek.current = () => {}
      canvas.style.translate = ''
    }
  }, [effect, playing, loop, speed, restart, onEnd, characters, palette, onFrame, shake, fps, blend])

  return <canvas aria-hidden="true" ref={canvasRef} width={effect.size[0]} height={effect.size[1]} style={{ scale: zoom }} />
}
