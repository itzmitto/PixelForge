import type { AuthoredEffect } from '../../catalog.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 90741
const random = seeded(seed)
const tau = Math.PI * 2
const clamp = (n: number) => Math.max(0, Math.min(1, n))
const packets = Array.from({ length: 19 }, (_, i) => ({
  offset: (i + random() * 0.6) / 19,
  spread: random() * 2 - 1,
  wave: random() * tau,
  size: 0.65 + random() * 0.65,
}))
const embers = Array.from({ length: 34 }, (_, i) => ({
  offset: (i + random()) / 34,
  speed: 0.75 + random() * 0.25,
  drift: random() * 2 - 1,
  wave: random() * tau,
  bright: random(),
}))

// A stable, coarse texture sampled at native pixel resolution.
function grain(x: number, y: number) {
  const n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263)
  const h = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

export default {
  id: 'ember-bolt', name: 'Ember Bolt', category: 'Fire',
  tags: ['Projectiles'],
  description: 'A white-hot ember projectile with a torn, turbulent flame wake that cools into drifting smoke.',
  size: [160, 80], origin: [80, 40], seed, span: 2,
  frames: 48, poster: 15, loop: true,
  palette: ['#41202b', '#a12b21', '#e84a18', '#ff9126', '#ffdc71', '#fffce1'],
  program: {
    draw(p, phase, layer, c) {
      const t = (phase - Math.floor(phase)) * tau
      const hx = 39 + Math.sin(t * 2) * 1.5
      const hy = Math.sin(t) * 2
      const colors = c.map(ink)
      const position = (age: number, spread: number, wave: number) => ({
        x: hx - 7 - age * 79,
        y: hy + spread * (2 + age * 7) + Math.sin(age * 11 + wave + t) * (1 + age * 3),
      })
      if (layer === 'back') {
        // Broad illumination is separate from the sharp, opaque flame pixels.
        p.glow(hx, hy, 30, 29, [255, 138, 43], 0.30)
        p.glow(hx - 10, hy, 24, 17, [255, 86, 20], 0.12)
        for (const packet of packets) {
          const age = (phase - Math.floor(phase) + packet.offset) % 1
          if (age < 0.34) continue
          const life = (age - 0.34) / 0.66
          const {x, y} = position(age, packet.spread, packet.wave)
          const radius = (2.8 + life * 4.1) * packet.size
          const opacity = Math.sin(Math.PI * life) ** 1.4 * 0.49
          const smoky = ink(life > 0.55 ? '#49404d' : '#754747')
          p.ellipse(x, y - life * 5, radius * 1.25, radius, (px, py, d) => {
            const rough = grain(Math.floor((px - x) / 2), Math.floor((py - y) / 2))
            if (d > 0.83 + (rough - 0.5) * 0.48) return
            const a = opacity * (d < 0.48 ? 1 : 0.53) * (0.72 + rough * 0.28)
            p.plot(px, py, smoky, a)
          })
        }
        return
      }
      // A scalar field combines flame parcels into connected, irregular tongues.
      // The core and plume share a heat ramp, instead of drawing colored rings.
      const blobs = packets.map(packet => {
        const age = (phase - Math.floor(phase) + packet.offset) % 1
        const {x, y} = position(age, packet.spread, packet.wave)
        const pulse = Math.sin(Math.PI * clamp(age / 0.76))
        return { x, y, age, rx: (3.7 + 4.7 * pulse) * packet.size,
          ry: (2.2 + 3.7 * pulse) * packet.size,
          weight: Math.min(1, age * 25) * (1 - clamp((age - 0.42) / 0.34)) }
      }).filter(blob => blob.weight > 0)
      for (let y = -23; y <= 23; y++) {
        for (let x = -61; x <= 54; x++) {
          const dx = x - hx, dy = y - hy
          const angle = Math.atan2(dy, dx)
          const shape = 1 + Math.sin(angle * 5 + t * 3) * 0.075 + Math.sin(angle * 9 - t * 2) * 0.045
          const r = Math.sqrt((dx / 10.2) ** 2 + (dy / 8.8) ** 2) / shape
          const head = Math.max(0, 1.42 - r * 0.94)
          let field = 0, hot = 0
          for (const blob of blobs) {
            const d = ((x - blob.x) / blob.rx) ** 2 + ((y - blob.y) / blob.ry) ** 2
            if (d >= 1.5) continue
            const contribution = Math.max(0, 1 - d / 1.5) ** 1.3 * blob.weight
            field += contribution
            hot += contribution * (1 - blob.age * 1.2)
          }
          const texture = grain(Math.floor(x / 2), Math.floor(y / 2)) - 0.5
          const curl = Math.sin(x * 0.52 + y * 0.45 - t * 3) * Math.cos(y * 0.73 + t * 2)
          const density = Math.max(head, field * 0.93) + texture * 0.22 + curl * 0.15
          if (density < 0.29) continue
          const heat = Math.max(head, Math.min(0.94, hot * 0.54) * (0.50 + 0.50 * clamp((x - hx + 58) / 47))) + texture * 0.12 + curl * 0.10
          const color = heat > 0.99 ? 5 : heat > 0.72 ? 4 : heat > 0.47 ? 3 : heat > 0.26 ? 2 : heat > 0.13 ? 1 : 0
          p.plot(x, y, colors[color], color === 0 ? 0.74 : 1)
          if (heat > 0.82) p.add(x, y, [255, 159, 65], (heat - 0.82) * 0.24)
        }
      }
      // Small, separately moving fragments and short ember streaks.
      for (const particle of embers) {
        const age = (phase - Math.floor(phase) + particle.offset) % 1
        const x = hx - 4 - age * 85 * particle.speed
        const y = hy + particle.drift * (5 + age * 12) + Math.sin(particle.wave + age * 6 + t) * 2
        const opacity = Math.sin(Math.PI * age) ** 1.2 * (1 - age * 0.7)
        const color = age < 0.32 ? 4 : age < 0.62 ? 3 : 1
        const px = Math.round(x), py = Math.round(y)
        p.plot(px, py, colors[color], opacity)
        if (particle.bright > 0.72 && age < 0.6) {
          p.plot(px - 1, py, colors[2], opacity * 0.65)
          if (age < 0.32) p.plot(px, py, colors[4], opacity * 0.75)
        }
      }
    },
  },
} satisfies AuthoredEffect
