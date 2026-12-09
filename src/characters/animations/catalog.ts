import { defense } from './defense.ts'
import { locomotion } from './locomotion.ts'
import { offense } from './offense.ts'
import type { Clip } from './poses.ts'

const clips = { ...locomotion, ...defense, ...offense }
export type ClipId = keyof typeof clips
export const animations: Readonly<Record<ClipId, Clip>> = clips
