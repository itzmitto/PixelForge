import { bevel, bronze, emerald, gem, gloom, haft, quartz, steel } from './geometry.ts'
import type { Gear } from './geometry.ts'

export const daggers = {
  twins: { name: 'Twin Daggers', grip: 'dual', rear: 0, length: 18, weight: 0.56, contact: [17,-2], shapes: [
    ...haft(-6,5), ...bevel(bronze,[1,-4],[5,-5],[5,5],[1,4]), ...bevel(steel,[4,-3],[12,-4],[18,-2],[14,2],[5,3]),
  ] },
  poison: { name: 'Poison Dagger', grip: 'thrust', rear: 0, length: 19, weight: 0.53, contact: [18,1], element: 'poison', glint: [16,1], shapes: [
    ...haft(-7,6), ...bevel(emerald,[6,-3],[10,-4],[12,-2],[15,-3],[13,0],[19,1],[15,4],[11,2],[8,4],[6,2]), ...gem(4,0,3,emerald),
  ] },
  shadowdagger: { name: 'Shadow Dagger', grip: 'dual', rear: 0, length: 20, weight: 0.6, contact: [18,-7], element: 'shadow', glint: [13,-4], shapes: [
    ...haft(-7,5,gloom), ...bevel(gloom,[4,-3],[11,-6],[20,-8],[17,-3],[13,2],[8,5],[9,1],[4,2]),
  ] },
  arcanedagger: { name: 'Arcane Dagger', grip: 'thrust', rear: 0, length: 19, weight: 0.67, contact: [18,0], element: 'arcane', glint: [13,0], shapes: [
    ...haft(-8,5,quartz), ...gem(4,0,5,gloom), ...bevel(quartz,[7,-3],[12,-5],[19,0],[12,5],[7,3]), ...gem(12,0,2,quartz),
  ] },
} satisfies Record<string, Gear>
