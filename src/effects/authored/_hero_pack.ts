import type { AuthoredEffect } from '../catalog.ts'
import { ink, seeded } from '../../engine/painter.ts'

type Category = AuthoredEffect['category']
type Tag = AuthoredEffect['tags'][number]
type Palette = readonly [string, string, string, string, string, string]
type Style =
  | 'projectile'
  | 'burst'
  | 'beam'
  | 'aura'
  | 'rain'
  | 'portal'
  | 'summon'
  | 'slash'

export type HeroSpec = {
  id: string
  name: string
  category: Category
  tags: readonly Tag[]
  description: string
  style: Style
  seed: number
  palette: Palette
  frames: number
  poster: number
  loop: boolean
  size?: readonly [number, number]
  origin?: readonly [number, number]
  span?: 1 | 2
  groundY?: number
  xTravel?: number
  radius?: number
  tilt?: number
  glow?: readonly [number, number, number]
}

const TAU = Math.PI * 2
const clamp = (n: number) => Math.max(0, Math.min(1, n))
const ease = (n: number) => 1 - (1 - clamp(n)) ** 3

export const makeHeroSpell = (spec: HeroSpec): AuthoredEffect => {
  const size = spec.size ?? [192, 192] as const
  const origin = spec.origin ?? [96, 96] as const
  const span = spec.span ?? 2
  const groundY = spec.groundY ?? 18
  const travel = spec.xTravel ?? 84
  const radiusBase = spec.radius ?? 24
  const tilt = spec.tilt ?? 0.62
  const glow = spec.glow ?? [255, 255, 255]

  const random = seeded(spec.seed)

  const motes = Array.from({ length: 96 }, () => ({
    angle: random() * TAU,
    offset: random(),
    speed: 0.25 + random() * 0.95,
    radius: 8 + random() * 54,
    size: random(),
    sway: random() * 2 - 1,
  }))

  const shards = Array.from({ length: 84 }, () => ({
    angle: random() * TAU,
    offset: random(),
    speed: 0.35 + random() * 0.95,
    size: random(),
  }))

  const drips = Array.from({ length: 56 }, () => ({
    offset: random(),
    side: random() * 2 - 1,
    rise: random(),
    size: random(),
  }))

  const plotParticle = (
    p: Parameters<NonNullable<AuthoredEffect['program']>['draw']>[0],
    c: readonly string[],
    x: number,
    y: number,
    color: number,
    opacity: number,
    fat = False as unknown as boolean
  ) => {
    p.plot(Math.round(x), Math.round(y), ink(c[color]), clamp(opacity))
    if (fat) {
      p.plot(Math.round(x + 1), Math.round(y), ink(c[Math.max(1, color - 1)]), clamp(opacity * 0.4))
    }
  }

  return {
    id: spec.id,
    name: spec.name,
    category: spec.category,
    tags: spec.tags,
    description: spec.description,
    size,
    origin,
    seed: spec.seed,
    span,
    frames: spec.frames,
    poster: spec.poster,
    loop: spec.loop,
    palette: spec.palette,
    program: {
      draw(p, phase, layer, c) {
        if (!spec.loop && phase >= 0.985) return

        const t = (phase % 1) * TAU
        const appear = ease(phase / 0.18)
        const mid = ease((phase - 0.15) / 0.28)
        const late = ease((phase - 0.42) / 0.24)
        const decay = spec.loop ? 0 : clamp((phase - 0.78) / 0.18)
        const fade = spec.loop ? 1 : (1 - decay) ** 2
        const strength = Math.max(0, appear * fade)

        const plot = (x: number, y: number, color: number, opacity = 1) => {
          p.plot(Math.round(x), Math.round(y), ink(c[color]), clamp(opacity))
        }

        if (layer === 'back') {
          p.glow(
            0,
            groundY - 8,
            18 + mid * 24,
            14 + mid * 18,
            glow,
            0.08 + strength * 0.18,
          )
        }

        if (spec.style === 'projectile') {
          const headX = -56 + mid * travel
          const headY = -8 + Math.sin(t * 1.3) * 2

          if (layer === 'back') {
            for (const mote of motes) {
              const age = (phase * 1.8 + mote.offset) % 1
              const x = headX - age * 34 - mote.size * 9
              const y =
                headY +
                mote.sway * (3 + age * 7) +
                Math.sin(age * 8 + mote.offset * 7) * 2

              const color =
                mote.size > 0.82 ? 4 :
                mote.size > 0.55 ? 3 :
                mote.size > 0.25 ? 2 : 1

              plot(x, y, color, strength * Math.sin(Math.PI * age) * (0.2 + mote.size * 0.5))
            }
          }

          if (layer === 'front') {
            for (let i = 0; i < 26; i++) {
              const u = i / 25
              const x = headX - u * 28
              const y = headY + Math.sin(u * 6 - t * 2) * 2
              const w = 4.5 * (1 - u) + 0.6

              for (let k = -Math.ceil(w); k <= Math.ceil(w); k++) {
                const d = Math.abs(k) / (w + 1)
                const color =
                  d < 0.14 ? 5 :
                  d < 0.30 ? 4 :
                  d < 0.55 ? 3 :
                  d < 0.82 ? 2 : 1

                plot(x, y + k, color, strength * (1 - u * 0.75) * (1 - d * 0.72))
              }
            }

            p.ellipse(headX, headY, 8, 6, (x, y, d) => {
              const color =
                d < 0.12 ? 5 :
                d < 0.28 ? 4 :
                d < 0.5 ? 3 :
                d < 0.76 ? 2 : 1

              plot(x, y, color, strength)
            })

            if (!spec.loop && phase > 0.56) {
              const impact = ease((phase - 0.56) / 0.20)
              const ix = 28
              const iy = -4

              for (let i = 0; i < 48; i++) {
                const a = i / 48 * TAU
                const r = 4 + impact * (10 + Math.sin(i * 3) * 2)
                plot(ix + Math.cos(a) * r, iy + Math.sin(a) * r * 0.55, i % 4 === 0 ? 4 : 3, fade)
              }

              for (const shard of shards) {
                const dist = impact * 24 * shard.speed
                plot(
                  ix + Math.cos(shard.angle) * dist,
                  iy + Math.sin(shard.angle) * dist + impact * 8,
                  shard.size > 0.68 ? 4 : 3,
                  fade,
                )
              }
            }
          }
        }

        if (spec.style === 'burst') {
          const burst = ease((phase - 0.10) / 0.22)
          const ring = ease((phase - 0.24) / 0.32)

          if (layer === 'front') {
            p.ellipse(0, groundY - 10, 8 + burst * 18, 6 + burst * 14, (x, y, d) => {
              const color =
                d < 0.16 ? 5 :
                d < 0.34 ? 4 :
                d < 0.58 ? 3 :
                d < 0.82 ? 2 : 1
              plot(x, y, color, fade)
            })

            for (let i = 0; i < 72; i++) {
              const a = i / 72 * TAU
              const r = 4 + ring * (radiusBase + Math.sin(i * 5) * 2)
              plot(Math.cos(a) * r, groundY - 10 + Math.sin(a) * r * tilt, i % 5 === 0 ? 4 : 3, fade)
            }

            for (const shard of shards) {
              const dist = burst * (radiusBase + 10) * shard.speed
              const x = Math.cos(shard.angle) * dist
              const y = groundY - 10 + Math.sin(shard.angle) * dist * 0.8 + burst * 8
              plot(x, y, shard.size > 0.72 ? 5 : shard.size > 0.42 ? 4 : 3, fade)
            }
          }
        }

        if (spec.style === 'beam') {
          const beam = ease((phase - 0.16) / 0.18)
          const flash = ease((phase - 0.34) / 0.16)

          if (layer === 'back') {
            const topY = -84
            const bottomY = groundY + 4
            const width = 4 + beam * 10

            for (let y = topY; y <= bottomY; y++) {
              const u = (y - topY) / (bottomY - topY + 1)
              const half = Math.max(2, width * (1 - Math.abs(u - 0.65) * 0.75))
              for (let x = -Math.ceil(half); x <= Math.ceil(half); x++) {
                const d = Math.abs(x) / (half + 1)
                const color =
                  d < 0.12 ? 5 :
                  d < 0.28 ? 4 :
                  d < 0.55 ? 3 : 2
                plot(x, y, color, beam * fade * (1 - d * 0.75) * 0.7)
              }
            }
          }

          if (layer === 'front') {
            p.ellipse(0, groundY, 10 + flash * 16, 8 + flash * 12, (x, y, d) => {
              const color =
                d < 0.18 ? 5 :
                d < 0.36 ? 4 :
                d < 0.60 ? 3 : 2
              plot(x, y, color, fade)
            })
          }
        }

        if (spec.style === 'aura') {
          if (layer === 'front') {
            p.ellipse(0, 0, 10 + Math.sin(t * 2) * 2, 8 + Math.sin(t * 2) * 1.5, (x, y, d) => {
              const color =
                d < 0.16 ? 5 :
                d < 0.36 ? 4 :
                d < 0.60 ? 3 :
                d < 0.84 ? 2 : 1
              plot(x, y, color, 0.22 + Math.sin(t * 2) ** 2 * 0.24)
            })

            for (let i = 0; i < 64; i++) {
              const a = i / 64 * TAU + t
              const r = radiusBase + Math.sin(i * 0.7 + t * 2) * 2
              plot(Math.cos(a) * r, Math.sin(a) * r * tilt, i % 6 === 0 ? 4 : 3, 0.25 + Math.sin(t * 2) ** 2 * 0.18)
            }

            for (const mote of motes) {
              const a = mote.angle + t * mote.speed
              const r = mote.radius + Math.sin(t * 2 + mote.offset * 7) * 2
              plot(
                Math.cos(a) * r,
                Math.sin(a) * r * tilt + mote.sway * 4,
                mote.size > 0.8 ? 5 : mote.size > 0.5 ? 4 : 3,
                0.18 + Math.sin(t * 3 + mote.offset * 8) ** 2 * 0.22,
              )
            }
          }
        }

        if (spec.style === 'rain') {
          const tempo = spec.loop ? 1 : fade
          if (layer === 'front') {
            for (const shard of shards) {
              const age = (phase * 2.4 + shard.offset) % 1
              const x = Math.cos(shard.angle) * (18 + shard.size * 46)
              const y = -70 + age * 128
              const len = 3 + shard.size * 6

              for (let k = 0; k < len; k++) {
                plot(
                  x,
                  y + k,
                  k < 2 ? 5 : k < 4 ? 4 : 3,
                  tempo * Math.sin(Math.PI * age) * (1 - k / (len + 1)),
                )
              }
            }
          }
        }

        if (spec.style === 'portal') {
          if (layer === 'front') {
            for (let ring = 0; ring < 3; ring++) {
              for (let i = 0; i < 72; i++) {
                const spin = ring % 2 === 0 ? 1 : -1
                const a = i / 72 * TAU + t * spin
                const r = radiusBase - 8 + ring * 10 + Math.sin(i * 0.8 + t * 3) * 1.5
                plot(Math.cos(a) * r, Math.sin(a) * r * tilt, ring === 0 ? 5 : ring === 1 ? 4 : 3, 0.26 + strength * 0.15)
              }
            }

            for (const mote of motes) {
              const age = (phase + mote.offset) % 1
              const r = 8 + age * radiusBase
              const a = mote.angle + t * (mote.speed > 0.75 ? -1 : 1)
              plot(Math.cos(a) * r, Math.sin(a) * r * tilt, mote.size > 0.75 ? 5 : 4, 0.12 + Math.sin(Math.PI * age) * 0.24)
            }
          }
        }

        if (spec.style === 'summon') {
          const rise = ease((phase - 0.12) / 0.34)
          if (layer === 'front') {
            for (let y = -14; y <= 24; y++) {
              const w = Math.sin(((y + 14) / 38) * Math.PI) * (8 + rise * 18)
              for (let x = -Math.floor(w); x <= Math.floor(w); x++) {
                const d = Math.abs(x) / (w + 1)
                const color =
                  d < 0.16 ? 5 :
                  d < 0.36 ? 4 :
                  d < 0.60 ? 3 :
                  d < 0.82 ? 2 : 1
                plot(x, groundY - y - rise * 18, color, fade * (1 - d * 0.45))
              }
            }

            for (let i = 0; i < 56; i++) {
              const a = i / 56 * TAU
              const r = 10 + rise * 18
              plot(Math.cos(a) * r, groundY + Math.sin(a) * r * 0.42, i % 5 === 0 ? 4 : 3, fade)
            }
          }
        }

        if (spec.style === 'slash') {
          const slash = ease((phase - 0.16) / 0.22)
          const base = -radiusBase * 0.6 + slash * radiusBase * 1.25
          if (layer === 'front') {
            for (let i = 0; i < 44; i++) {
              const u = i / 43
              const x = -36 + u * 72
              const y = groundY - 14 - Math.sin(u * Math.PI) * radiusBase + base * 0.12
              const thick = 3 + Math.sin(u * Math.PI) * 4

              for (let k = -Math.ceil(thick); k <= Math.ceil(thick); k++) {
                const d = Math.abs(k) / (thick + 1)
                const color =
                  d < 0.15 ? 5 :
                  d < 0.32 ? 4 :
                  d < 0.58 ? 3 : 2
                plot(x + k * 0.45, y + k, color, fade * (1 - d * 0.8))
              }
            }

            for (const mote of motes) {
              const age = (phase * 2 + mote.offset) % 1
              const x = -20 + age * 40 + mote.sway * 6
              const y = groundY - 10 - age * 18
              plot(x, y, mote.size > 0.7 ? 4 : 3, fade * Math.sin(Math.PI * age) * 0.5)
            }
          }
        }
      },
    },
  }
}
