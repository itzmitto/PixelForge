import type { ClipId } from '../../characters/animations/catalog.ts'
import type { KnightId } from '../../characters/knights.ts'
import type { TargetId, Status } from '../../characters/targets.ts'
import type { WeaponId } from '../../weapons/catalog.ts'
import type { PoseRate, SceneLayer } from './timeline.ts'

export interface CombatSettings {
  knight: KnightId
  weapon: WeaponId | 'auto' | 'none'
  animation: ClipId | 'action'
  target: TargetId
  facing: 'right' | 'left'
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
  element: 'original',health: false,damage: false,layers: ['ground','back','character','weapon','target','front','light'],
}
