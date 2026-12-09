import { axes } from './axes.ts'
import { daggers } from './daggers.ts'
import { hammers } from './hammers.ts'
import { magic } from './magic.ts'
import { polearms } from './polearms.ts'
import { ranged } from './ranged.ts'
import { swords } from './swords.ts'
import { bevel, bronze, gem, steel } from './geometry.ts'
import type { Gear } from './geometry.ts'

export const shield: Gear = {
  name: 'Kite Shield', grip: 'shield', rear: 0, length: 9, weight: 1.42,
  shapes: [...bevel(steel, [-3,-13],[5,-11],[10,-5],[9,5],[4,13],[-5,9],[-8,-5]), ...gem(2,-1,5,bronze)],
}
const definitions = { ...swords, ...axes, ...hammers, ...daggers, ...polearms, ...ranged, ...magic, shield }
export type WeaponId = keyof typeof definitions
export const arsenal: Readonly<Record<WeaponId, Gear>> = definitions
