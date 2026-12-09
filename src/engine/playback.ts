import { FPS } from './pixels.ts'

export function frameAt(elapsedMs: number, frames: number, loop: boolean, fps = FPS) {
  const index = Math.floor(elapsedMs * fps / 1000)
  return loop ? index % frames : Math.min(index, frames - 1)
}

type Tick = (delta: number) => void
const visible = new Set<Tick>()
let request = 0
let previous = 0

function schedule() {
  if (visible.size && !document.hidden && !request) request = requestAnimationFrame(tick)
}

function tick(now: number) {
  request = 0
  const delta = previous ? Math.min(100, now - previous) : 0
  previous = now
  for (const draw of visible) draw(delta)
  schedule()
}

function pauseIfIdle() {
  if (visible.size && !document.hidden) return
  cancelAnimationFrame(request)
  request = 0
  previous = 0
}

const callbacks = new Map<Element, Tick>()
let observer: IntersectionObserver | undefined

function visibilityChanged() {
  pauseIfIdle()
  schedule()
}

export function animateWhileVisible(canvas: HTMLCanvasElement, draw: Tick) {
  if (!observer) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const callback = callbacks.get(entry.target)
        if (!callback) continue
        if (entry.isIntersecting) visible.add(callback)
        else visible.delete(callback)
      }
      visibilityChanged()
    })
    document.addEventListener('visibilitychange', visibilityChanged)
  }
  callbacks.set(canvas, draw)
  observer.observe(canvas)
  return () => {
    observer?.unobserve(canvas)
    callbacks.delete(canvas)
    visible.delete(draw)
    pauseIfIdle()
    if (!callbacks.size) {
      observer?.disconnect()
      observer = undefined
      document.removeEventListener('visibilitychange', visibilityChanged)
    }
  }
}
