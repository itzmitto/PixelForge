import { FPS } from './pixels.ts'
import { watchViewport } from './visibility.ts'

export function frameAt(elapsedMs: number, frames: number, loop: boolean, fps = FPS) {
  const index = Math.floor(elapsedMs * fps / 1000)
  return loop ? index % frames : Math.min(index, frames - 1)
}

export const PlaybackPriority = { Editor:0, Focus:1, Gallery:2 } as const
type PlaybackPriority = typeof PlaybackPriority[keyof typeof PlaybackPriority]
type Tick = (delta: number) => void
interface PreviewOptions {
  fps?: number
  priority?: PlaybackPriority
  root?: Element | Document | null
  enabled?: boolean
  onVisibility?: (visible: boolean) => void
}
interface Playback {
  draw: Tick
  fps: number
  priority: PlaybackPriority
  time: number
  due: number
  visible: boolean
  enabled: boolean
}

const active = [new Set<Playback>(),new Set<Playback>(),new Set<Playback>()]
let subscriptions = 0
let request = 0
let budget = 8
let galleryLimit = 12

export function playbackStats() {
  return { active: active.reduce((sum,queue) => sum+queue.size,0), subscriptions }
}

export function configurePreviewBudget(limit: number, milliseconds: number) {
  galleryLimit = limit
  budget = milliseconds
}

function sync() {
  const running = !document.hidden && active.some(queue=>queue.size)
  if (running && !request) request = requestAnimationFrame(tick)
  if (!running && request) {
    cancelAnimationFrame(request)
    request = 0
  }
  if (document.hidden) for (const queue of active) for (const job of queue) job.time = job.due = 0
}

function tick(now: number) {
  request = 0
  if (document.hidden) return
  const started = performance.now()
  let previews = 0
  for (const [priority,queue] of active.entries()) {
    for (const job of queue) {
      if (priority >= PlaybackPriority.Focus && previews++ >= galleryLimit) break
      const delta = job.time ? now-job.time : 0
      if (job.due && now+1 < job.due) continue
      if (priority === PlaybackPriority.Gallery && performance.now()-started > budget) break
      const interval = 1000/job.fps
      job.due = job.due ? job.due + interval * Math.max(1,Math.floor((now-job.due)/interval)+1) : now+interval
      job.time = now
      try { job.draw(Math.min(delta,Math.max(80,1000/job.fps*1.35))) }
      catch (error) {
        queue.delete(job)
        job.visible=false
        reportError(error)
      }
    }
  }
  sync()
}

export function animateWhileVisible(element: HTMLElement, draw: Tick, options: PreviewOptions = {}) {
  const job: Playback = { draw,time:0,due:0,visible:false,enabled:options.enabled ?? true,fps:options.fps ?? 60,priority:options.priority ?? PlaybackPriority.Editor }
  function update() {
    if (job.visible && job.enabled) active[job.priority].add(job)
    else active[job.priority].delete(job)
    sync()
  }
  const stop = watchViewport(element, visible=>{
    job.visible = visible
    job.time = job.due = 0
    update()
    options.onVisibility?.(visible)
  },options.root)
  if (!subscriptions++) document.addEventListener('visibilitychange',sync)
  return {
    enable(value: boolean) {
      if (job.enabled === value) return
      job.enabled = value
      job.time = job.due = 0
      update()
    },
    priority(next: PlaybackPriority, fps: number) {
      if (job.priority !== next) {
        active[job.priority].delete(job)
        job.priority = next
        update()
      }
      if (job.fps!==fps) job.due=0
      job.fps = fps
    },
    stop() {
      stop()
      active[job.priority].delete(job)
      if (!--subscriptions) document.removeEventListener('visibilitychange',sync)
      sync()
    },
  }
}
