import { useImperativeHandle, useLayoutEffect, useRef } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { watchDocument } from '../engine/visibility.ts'
import { animateWhileVisible, frameAt, PlaybackPriority } from '../engine/playback.ts'
import { FPS, renderFrame } from '../engine/pixels.ts'
import type { Palette, Point, Resolution } from '../engine/pixels.ts'
import { applyAppearance } from '../engine/appearance.ts'
import { Painter, Raster } from '../engine/painter.ts'
import { createRasterRenderer } from '../engine/program.ts'
import type { Presentation } from '../engine/program.ts'
import type { StagedPose } from '../engine/combat/choreography.ts'
import type { Effect } from '../effects/catalog.ts'
import { acquirePreview, getPreview } from '../engine/preview-sprites.ts'
import { diagnosticTime, recordRender, selectionMilestone } from '../engine/diagnostics.ts'

interface Props {
  effect?: Effect
  fallback?: { id: string; preview: string; size: Resolution }
  blend?: { from: StagedPose; duration: number }
  parameters?: Pick<Presentation,'seed'|'appearance'|'debug'>
  playing: boolean
  loop?: boolean
  range?: readonly [number, number]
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

export function combatStageStyle(effect: { size: Resolution; origin?: Point; characters?: boolean }, zoom = 1): CSSProperties | undefined {
  if (!effect.characters || !effect.origin) return
  const [width, height] = effect.size
  return {
    '--canvas-height-ratio': height / width,
    '--ground-offset': (effect.origin[1] / height - 0.5) * zoom,
  } as CSSProperties
}

function mount(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  let view: Props = { playing: false }
  let visible = false, previous = -1, elapsed = 0, blendTime = 0
  let presentation: Presentation = {}
  let raster: Raster | undefined, image: ImageData | undefined
  let renderer: ReturnType<typeof createRasterRenderer> | undefined
  let asset: ReturnType<typeof acquirePreview> | undefined, posterDrawn = false
  let offset = ''
  let ended = false

  function draw(delta: number) {
    if (!ctx || document.hidden) return
    const { effect, fallback, blend, playing, loop = true, speed = 1, shake, onFrame, onEnd, range, characters } = view
    if (!effect) {
      const poster = fallback && getPreview(fallback.preview)
      if (!poster || posterDrawn) return
      const {x,y,w,h} = poster.frames[poster.poster]
      ctx.drawImage(poster.image,x,y,w,h,0,0,canvas.width,canvas.height)
      posterDrawn = true
      return
    }
    if (!visible) return
    const palette = view.palette ?? effect.palette
    const fps = 'program' in effect ? effect.fps ?? FPS : FPS
    const total = effect.frames * 1000 / fps
    const blending = blend && blendTime < blend.duration
    if (blending) {
      blendTime = Math.min(blend.duration,blendTime+delta/1000)
      presentation.poseBlend = { from:blend.from,progress:blendTime/blend.duration }
    } else {
      presentation.poseBlend = undefined
      if (playing && !ended) {
        const start = range ? range[0]*1000/fps : 0
        const end = range ? (range[1]+1)*1000/fps : total
        elapsed = Math.max(start,elapsed+delta*speed)
        if (elapsed>=end) {
          if (loop) elapsed = start+(elapsed-start)%(end-start)
          else { elapsed = end-.001; ended=true;onEnd?.();clock.enable(false) }
        }
      }
    }
    const frame = frameAt(elapsed,effect.frames,loop,fps)
    if (frame !== previous || blending) {
      const start = diagnosticTime()
      previous = frame
      if ('program' in effect || view.parameters?.appearance) {
        if (!raster || raster.size[0]!==canvas.width || raster.size[1]!==canvas.height) {
          raster = new Raster(effect.size)
          image = ctx.createImageData(...effect.size)
        }
        presentation.characters = characters
        presentation.palette = palette
        presentation.appearance = view.parameters?.appearance
        presentation.seed = view.parameters?.seed
        presentation.debug = view.parameters?.debug
        if ('program' in effect) {
          renderer ??= createRasterRenderer(effect,presentation,() => raster!)
          renderer.render(frame)
        } else {
          raster.clear()
          const styled = applyAppearance(new Painter(raster),presentation.appearance!,[Math.floor(effect.size[0]/2),Math.floor(effect.size[1]/2)])
          effect.draw(styled.context,frame/effect.frames,palette,effect.size)
        }
        raster.composite(image!.data)
        ctx.putImageData(image!,0,0)
      } else renderFrame(ctx,effect.draw,frame,effect.frames,palette,effect.size)
      selectionMilestone(effect.id,'live')
      if (start !== undefined) recordRender(start,delta)
      onFrame?.(frame)
    }
    const [x,y] = shake && playing && 'program' in effect && effect.cameraShake ? effect.cameraShake(frame/effect.frames) : [0,0]
    const next = x || y ? `${100*x/effect.size[0]}% ${100*y/effect.size[1]}%` : ''
    if (offset!==next) canvas.style.translate = offset = next
    if (!playing && (!blend || blendTime>=blend.duration)) clock.enable(false)
  }

  const clock = animateWhileVisible(canvas,draw,{ enabled:false, onVisibility(value) { visible = value; if (visible) draw(0) } })
  const stopPage = watchDocument(() => draw(0))
  return {
    update(next: Props) {
      const { effect, fallback } = next
      const id = effect?.id ?? fallback?.id
      const newSelection = id !== (view.effect?.id ?? view.fallback?.id)
      const fps = effect && 'program' in effect ? effect.fps ?? FPS : FPS
      const size = effect?.size ?? fallback?.size
      const changed = effect !== view.effect
      if (newSelection || !view.effect && effect || next.restart !== view.restart) {
        const poster = effect && 'program' in effect && effect.combat && next.playing ? 0 : effect?.poster ?? 0
        elapsed = (next.restart === view.restart || newSelection ? poster+.0001 : 0)*1000/fps
        ended = false
      }
      if (changed || next.parameters?.seed!==view.parameters?.seed) { renderer = undefined; presentation = {} }
      if (changed || next.palette !== view.palette || next.characters !== view.characters || next.parameters?.debug!==view.parameters?.debug || next.parameters?.appearance!==view.parameters?.appearance || next.parameters?.seed!==view.parameters?.seed) previous = -1
      if (next.blend !== view.blend || newSelection) blendTime = 0
      if (ended && next.playing && !view.playing) { ended=false;elapsed=(next.range?.[0] ?? 0)*1000/fps;previous=-1 }
      view = next
      if (newSelection || changed && !effect) {
        asset?.release(); asset = undefined; posterDrawn = false
        ctx.clearRect(0,0,canvas.width,canvas.height)
        if (!effect && fallback) {
          const poster = asset = acquirePreview(fallback.preview,4)
          void poster.ready.then(() => { if (asset===poster) draw(0) },() => {})
        }
      }
      if (size && (canvas.width!==size[0] || canvas.height!==size[1])) {
        canvas.width=size[0];canvas.height=size[1];ctx.imageSmoothingEnabled=false
        previous = -1
      }
      if (id) selectionMilestone(id,'feedback')
      clock.priority(PlaybackPriority.Editor,fps)
      clock.enable(!!effect && (next.playing || !!next.blend && blendTime<next.blend.duration))
      draw(0)
      if (effect && asset) { asset.release(); asset = undefined }
    },
    seek(frame: number) {
      const effect = view.effect
      if (!effect) return
      const fps = 'program' in effect ? effect.fps ?? FPS : FPS
      ended = false
      elapsed = (Math.max(0,Math.min(effect.frames-1,frame))+.0001)*1000/fps
      previous = -1
      blendTime = view.blend?.duration ?? 0
      draw(0)
    },
    stop() { clock.stop(); stopPage(); asset?.release() },
  }
}

export function EffectCanvas({ref,...props}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const runtime = useRef<ReturnType<typeof mount>>(undefined)
  useImperativeHandle(ref, () => frame => runtime.current?.seek(frame), [])
  useLayoutEffect(() => {
    if (canvas.current) runtime.current = mount(canvas.current)
    return () => { runtime.current?.stop(); runtime.current = undefined }
  }, [])
  useLayoutEffect(() => runtime.current?.update(props))
  return <canvas aria-hidden="true" ref={canvas} style={{ scale: props.zoom ?? 1 }} />
}
