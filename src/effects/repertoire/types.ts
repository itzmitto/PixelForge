import type { Painter } from '../../engine/painter.ts'
import type { Point, Palette } from '../../engine/pixels.ts'
import type { Layer } from '../../engine/program.ts'
import type { ParticleKind } from '../../engine/combat/particles.ts'
import type { Status } from '../../characters/targets.ts'
import type { WeaponId } from '../../weapons/catalog.ts'
import type { Element } from '../catalog.ts'

export interface Art {
  p: Painter
  c: Palette
  from: Point
  to: Point
  at: Point
  t: number
  s: number
  n: number
  f: number
  seed: number
  layer: Layer
}
export type Motif = (art: Art) => void
export type Anchor = 'caster' | 'source' | 'target' | 'ground' | 'sky' | 'path' | 'self'
export type Cue = readonly [motif: Motif, start: number, end: number, at: Anchor, size: number, count?: number]

export interface Spell {
  id: string
  name: string
  category: Element
  status: Status
  description: string
  duration: number
  release: number
  hits: readonly number[]
  power: number
  weapon: WeaponId | 'none'
  particle: ParticleKind
  poster?: number
  style?: 'onehand' | 'twohand' | 'staff' | 'rush' | 'sweep' | 'ward' | 'blink' | 'revive' | 'stomp' | 'pound' | 'recoil'
  cues: readonly Cue[]
  harmless?: boolean
}
