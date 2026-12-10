import { Intent, preloadEffect } from '../engine/preload.ts'
import { memo, useEffect, useRef } from 'react'
import { animateWhileVisible, PlaybackPriority } from '../engine/playback.ts'
import { acquirePreview, spriteFrameAt } from '../engine/preview-sprites.ts'
import { watchDocument, watchViewport } from '../engine/visibility.ts'
import type { LibraryEntry } from '../effects/library.ts'
import type { GalleryPreferences } from '../state.ts'

type Sprite = Awaited<ReturnType<typeof acquirePreview>['ready']>

export const SpritePreview = memo(function SpritePreview({ effect, path = effect?.preview, clip, animate, settings, featured = false }:
  { effect?: LibraryEntry; path?: string; clip?: string; animate: boolean; settings: GalleryPreferences; featured?: boolean }) {
  const anchor=useRef<HTMLSpanElement>(null)
  const elapsed=useRef(0)
  const controls=useRef({animate,settings,clip})
  const policy=useRef<()=>void>(()=>{})
  useEffect(()=>{
    if (controls.current.clip!==clip) elapsed.current=0
    controls.current={animate,settings,clip}
    policy.current()
  },[animate,settings,clip])
  useEffect(()=>{
    const host=anchor.current
    if (!host || !path) return
    const parent=host.parentElement!
    const trigger=parent.closest(effect ? 'button' : 'article') ?? parent
    let asset: ReturnType<typeof acquirePreview> | undefined
    let clock: ReturnType<typeof animateWhileVisible> | undefined
    let canvas: HTMLCanvasElement | undefined
    let ctx: CanvasRenderingContext2D | null = null
    let sprite: Sprite | undefined
    let near=false, visible=false, hover=false, previous=-1
    let lastFailure=0
    let previousClip: Sprite | undefined
    const currentClip = () => sprite && (sprite.clips?.get(controls.current.clip ?? '') ?? sprite)

    function draw(delta: number) {
      const active=currentClip()
      if (!active || !visible || document.hidden) return
      if (!canvas) {
        canvas=document.createElement('canvas')
        canvas.setAttribute('aria-hidden','true')
        canvas.width=active.frames[0].w;canvas.height=active.frames[0].h
        ctx=canvas.getContext('2d')
        if (!ctx) return
        ctx.imageSmoothingEnabled=false
        host!.append(canvas)
      }
      elapsed.current+=delta
      const frame=elapsed.current ? spriteFrameAt(elapsed.current,active) : active.poster
      if (previousClip!==active) { previous=-1;previousClip=active }
      if (!ctx||previous===frame) return
      const {x,y,w,h}=active.frames[frame]
      ctx.clearRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(active.image,x,y,w,h,0,0,canvas.width,canvas.height)
      previous=frame
    }

    function syncClock() {
      const {animate,settings}=controls.current
      draw(0)
      if (!visible||!sprite||currentClip()?.frames.length===1||!animate||settings.hoverOnly&&!hover) {
        clock?.stop();clock=undefined
        return
      }
      const focus=hover||featured
      const fps=effect ? (focus?Math.max(settings.fps,20):settings.fps) : Math.min(settings.fps,12)
      const priority=focus?PlaybackPriority.Focus:PlaybackPriority.Gallery
      if (clock) clock.priority(priority,fps)
      else clock=animateWhileVisible(parent,draw,{fps,priority})
    }

    function preload(priority = 0) {
      if (!near||asset||document.hidden||Date.now()-lastFailure<15000) return
      const current=asset=acquirePreview(path!,priority)
      void current.ready.then(loaded=>{
        if (asset!==current) return
        delete host!.dataset.unavailable
        sprite=loaded
        draw(0)
        syncClock()
      },()=>{
        if (asset!==current) return
        host!.dataset.unavailable='true'
        lastFailure=Date.now()
        asset.release();asset=undefined
      })
    }

    function release() {
      clock?.stop();clock=undefined
      asset?.release();asset=undefined
      sprite=undefined
      canvas?.remove();canvas=undefined;ctx=null;previous=-1
      delete host!.dataset.unavailable
    }

    policy.current=syncClock
    const stopPreload=watchViewport(parent,inRange=>{
      near=inRange
      if (near) preload()
      else release()
    },null,effect ? 240 : 96)
    const stopVisible=watchViewport(parent,inRange=>{
      visible=inRange
      if (visible) {
        preload()
        if (effect && (controls.current.animate || featured)) preloadEffect(effect,Intent.visible)
      }
      syncClock()
    })
    const enter=()=>{hover=true;preload(Intent.focus);syncClock()}
    const leave=()=>queueMicrotask(()=>{hover=trigger.matches(':hover,:focus-within');if(near)syncClock()})
    const restore=()=>{if(!document.hidden){preload();draw(0)}}
    trigger.addEventListener('pointerenter',enter)
    trigger.addEventListener('pointerleave',leave)
    trigger.addEventListener('focusin',enter)
    trigger.addEventListener('focusout',leave)
    const stopPage=watchDocument(restore)
    return ()=>{
      policy.current=()=>{}
      stopPreload();stopVisible();release()
      trigger.removeEventListener('pointerenter',enter)
      trigger.removeEventListener('pointerleave',leave)
      trigger.removeEventListener('focusin',enter)
      trigger.removeEventListener('focusout',leave)
      stopPage()
    }
  },[effect,featured,path])
  return <span className="sprite-preview" aria-hidden="true" ref={anchor} />
})
