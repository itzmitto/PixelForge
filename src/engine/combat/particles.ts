import type { CombatSettings } from './settings.ts'
import { ink, seeded } from '../painter.ts'
import type { Painter } from '../painter.ts'
import type { Palette, Point } from '../pixels.ts'
import type { Layer } from '../program.ts'
import { poly, stroke } from '../../effects/combat-actor.ts'

const styles = {
  spark: [170, 2, 0.41, 1],
  ember: [-56, 1.8, 0, 0],
  smoke: [-28, 2.8, 0, 0],
  dust: [-12, 4, 0, 0],
  debris: [255, 0.8, 0.31, 1],
  ash: [-20, 2, 0, 0],
  magic: [-20, 1.15, 0, 1],
  arc: [-8, 0.76, 0, 1],
  ice: [137, 1.1, 0.4, 1],
  droplet: [190, 0.82, 0.3, 1],
  leaf: [37, 2.5, 0, 1],
  rune: [-27, 1.8, 0, 0],
  crystal: [8, 1.7, 0, 1],
  ring: [0, 3.8, 0, 0],
  trail: [3, 1.2, 0, 1],
  flame: [-65, 2.6, 0, 1],
  cloud: [-15, 3.45, 0, 0],
  splinter: [220, 1.2, 0.24, 1],
} as const

export type ParticleKind = keyof typeof styles
const kinds = Object.keys(styles) as ParticleKind[]
const STRIDE = 9

export class CombatParticles {
  private readonly data = new Float32Array(400 * STRIDE)
  private readonly kinds = new Uint8Array(400)
  private count = 0

  get size() { return this.count }

  clear() { this.count = 0 }

  burst(kind: ParticleKind, at: Point, amount: number, power: number, life: number, seed: number, direction = 0, settings?: CombatSettings) {
    const random = seeded(seed)
    const type = kinds.indexOf(kind)
    for (let i = 0; i < amount && this.count < this.kinds.length; i++) {
      const row = this.count * STRIDE
      this.kinds[this.count++] = type
      const a = random() * Math.PI * 2
      const velocity = (9 + random() * 37) * Math.min(1.7, Math.sqrt(power)) * (settings?.velocity ?? 1)
      this.data[row] = at[0] + (random() - 0.5) * 5 * (settings?.spread ?? 1)
      this.data[row + 1] = at[1] + (random() - 0.5) * 4 * (settings?.spread ?? 1)
      this.data[row + 2] = Math.cos(a) * velocity + direction * 19
      this.data[row + 3] = Math.sin(a) * velocity * 0.7 - 11 * power
      this.data[row + 4] = 0
      this.data[row + 5] = (0.25 + random() * 0.6) * life
      this.data[row + 6] = (1 + random() * (kind === 'smoke' || kind === 'cloud' ? 5 : 2))*(settings?.particleSize ?? 1)
      this.data[row + 7] = random() * Math.PI * 2
      this.data[row + 8] = (random() - 0.5) * 24
    }
  }

  step(dt: number,settings?: CombatSettings) {
    const a = this.data
    for (let i = this.count - 1; i >= 0; i--) {
      const row = i * STRIDE
      const [gravity, drag, bounce] = styles[kinds[this.kinds[i]]]
      a[row + 4] += dt
      if (a[row + 4] >= a[row + 5]) {
        const last = --this.count
        a.copyWithin(row, last * STRIDE, last * STRIDE + STRIDE)
        this.kinds[i] = this.kinds[last]
        continue
      }
      const decay = Math.exp(-drag * dt*(settings?.drag ?? 1))
      a[row + 2] = (a[row + 2] + (a[row + 8]*(settings?.turbulence ?? 1)+(settings?.wind ?? 0))*dt) * decay
      a[row + 3] = (a[row + 3] + gravity * dt*(settings?.gravity ?? 1)) * decay
      a[row] += a[row + 2] * dt
      a[row + 1] += a[row + 3] * dt
      if (a[row + 1] >= 0 && a[row + 3] > 0) {
        a[row + 1] = 0
        a[row + 2] *= 0.72
        a[row + 3] *= -bounce
      }
    }
  }

  draw(p: Painter, layer: Layer, palette: Palette) {
    const a = this.data
    for (let i = 0; i < this.count; i++) {
      const kind = kinds[this.kinds[i]]
      if ((styles[kind][3] ? 'front' : 'back') !== layer) continue
      const row = i * STRIDE
      const x = a[row], y = a[row + 1], age = a[row + 4], u = age / a[row + 5]
      const f = 1 - u, r = a[row + 6], c = palette[Math.round(1 + 4 * f)]
      const b = a[row + 7] + age * 10
      const tip: Point = [x + Math.cos(b) * r,y + Math.sin(b) * r]
      switch (kind) {
        case 'debris': case 'ice': case 'crystal': case 'leaf':
          poly(p, [[x-r,y],[x,y-r],[x+r,y+1],tip], c, f)
          stroke(p,[x-r,y],[x,y-r],0.51,palette[4],f)
          break
        case 'smoke': case 'dust': case 'cloud': {
          const radius = r * (0.5 + u)
          p.ellipse(x,y,radius,Math.max(1,radius * 0.64),(px,py,d) => {
            if (d < 0.63 || ((px + py) & 1) === 0) p.plot(px,py,ink(palette[d > 0.63 ? 0 : 1]), f * 0.48)
          })
          break
        }
        case 'spark': case 'trail': case 'droplet':
          stroke(p,[x-a[row+2]*0.045,y-a[row+3]*0.045],[x,y],0.67,c,f)
          break
        case 'splinter':
          stroke(p,[x,y],tip,0.6,c,f)
          break
        case 'arc': case 'rune':
          stroke(p,[x-r,y+1],[x,y-r],0.54,c,f)
          stroke(p,[x,y-r],[x+r,y+1],0.54,c,f)
          break
        case 'ring': {
          const w = 2 + r * age * 17
          p.ellipse(x,y,w,w*0.36,(px,py,d) => { if (d > 0.66) p.plot(px,py,ink(c),f * 0.64) })
          break
        }
        case 'flame':
          poly(p, [[x-r,y],[x-r*0.5,y-r*1.6],[x+r*0.5,y-r*3],[x+r,y]], c, f)
          break
        default:
          p.plot(Math.round(x),Math.round(y),ink(c),f)
          if (kind === 'magic' && u < 0.4) p.add(Math.round(x),Math.round(y),ink(c),f * 0.35)
      }
    }
  }
}
