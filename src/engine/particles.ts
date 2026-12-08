import { ink, ramp } from './painter.ts'
import type { Painter } from './painter.ts'
import type { Palette } from './pixels.ts'
import type { Layer } from './program.ts'
import { clamp } from './shapes.ts'

export interface Particle {
  kind: 'fire' | 'smoke' | 'debris'
  x: number
  y: number
  vx: number
  vy: number
  life: number
  size: number
  gravity?: number
  drag?: number
  bounce?: number
}

export class Particles {
  private items: (Particle & { age: number })[] = []

  private readonly ground: number

  constructor(ground = Infinity) {
    this.ground = ground
  }

  spawn(particle: Particle) {
    this.items.push({ ...particle, age: 0 })
  }

  step(dt: number) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i]
      p.age += dt
      if (p.age >= p.life) {
        this.items.splice(i, 1)
        if (p.kind === 'fire') this.spawn({ ...p, kind: 'smoke', life: 0.6, gravity: -18, drag: 2 })
        continue
      }
      const damping = Math.exp(-(p.drag ?? 1) * dt)
      p.vx *= damping
      p.vy = (p.vy + (p.gravity ?? (p.kind === 'debris' ? 360 : -25)) * dt) * damping
      p.x += p.vx * dt
      p.y += p.vy * dt
      if (p.y > this.ground && p.vy > 0) {
        p.y = this.ground
        p.vy *= -(p.bounce ?? 0.35)
        p.vx *= 0.72
        if (Math.abs(p.vy) < 3) p.vy = 0
      }
    }
  }

  draw(painter: Painter, layer: Layer, palette: Palette) {
    const colors = palette.map(ink)
    for (const p of this.items) {
      if ((p.kind === 'smoke' ? 'back' : 'front') !== layer) continue
      const t = p.age / p.life
      const r = p.size * (p.kind === 'smoke' ? 1 + t : 1 - 0.5 * t)
      const c = ramp(colors, p.kind === 'smoke' ? 0.22 : 1 - t, p.kind === 'debris')
      const alpha = (1 - t) * (p.kind === 'smoke' ? 0.25 * clamp(t * 10) : 1)
      painter.ellipse(p.x, p.y, r, r, (x, y, d) => painter.plot(x, y, [c[0], c[1], c[2], alpha], p.kind === 'smoke' ? 1 - d : 1))
    }
  }
}
