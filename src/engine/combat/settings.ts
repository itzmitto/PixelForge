import type { Armor } from '../../characters/armor.ts'
import type { CharacterView } from '../../characters/knights.ts'
import type { WeaponTuning } from '../../weapons/geometry.ts'
import type { ClipId } from '../../characters/animations/catalog.ts'
import type { KnightId } from '../../characters/knights.ts'
import type { TargetId, Status } from '../../characters/targets.ts'
import type { WeaponId } from '../../weapons/catalog.ts'
import type { PoseRate, SceneLayer } from './timeline.ts'

export const targetTuning = { mass:1,resistance:0,recovery:1,stiffness:1,damping:1,armor:1,elemental:0,health:160,burn:1,freeze:1 }
export type TargetTuning = Partial<typeof targetTuning> & { stance?: 'idle' | 'blocking'; facing?: 'left' | 'right' }
export const overlays = ['bones','joints','sockets','launch','impact','hitbox','ground','bounds','pivot','particles'] as const
export type Overlay = typeof overlays[number]

export interface CombatSettings {
  armor?: Armor
  gear?: WeaponTuning
  shield?: boolean
  targetTuning?: TargetTuning
  actorX?: number
  actorY?: number
  targetY?: number
  groundY?: number
  stageWidth?: number
  stageHeight?: number
  cameraX?: number
  cameraY?: number
  cameraZoom?: number
  gravity?: number
  drag?: number
  wind?: number
  turbulence?: number
  particleSize?: number
  spread?: number
  velocity?: number
  cueCount?: number
  projectileSpeed?: number
  shake?: number
  power?: number
  shockwave?: number
  radius?: number
  knight: KnightId
  weapon: WeaponId | 'auto' | 'none'
  animation: ClipId | 'action'
  target: TargetId
  targetCharacter?: KnightId
  facing: 'right' | 'left'
  view?: CharacterView
  showActor: boolean
  showTarget: boolean
  ground: boolean
  distance: number
  knockback: number
  hitStop: number
  poseRate: PoseRate
  smooth: boolean
  attackRate: number
  intensity: number
  lifetime: number
  scale: number
  lighting: number
  seed: number | undefined
  element: Status | 'original'
  health: boolean
  damage: boolean
  layers: readonly SceneLayer[]
}

export const standardCombat: CombatSettings = {
  knight: 'iron',weapon: 'auto',animation: 'action',target: 'wood',facing: 'right',
  showActor: true,showTarget: true,ground: true,distance: 57,knockback: 1,hitStop: 1,
  poseRate: 24,smooth: false,attackRate: 1,intensity: 1,lifetime: 1,scale: 1,lighting: 1,seed: undefined,
  element: 'original',health: false,damage: false,layers: ['ground','back','character','weapon','target','front','light','trail'],
}
