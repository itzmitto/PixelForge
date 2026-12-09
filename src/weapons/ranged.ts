import { bevel, bronze, face, gem, haft, oak, quartz, steel } from './geometry.ts'
import type { Gear } from './geometry.ts'

export const ranged = {
  longbow: { name: 'Longbow', grip: 'bow', rear: -11, length: 9, weight: 0.92, string: [[-6,-23],[-6,23]], shapes: [
    ...bevel(oak,[-7,-24],[-1,-23],[5,-17],[8,-9],[8,9],[5,17],[-1,23],[-7,24],[-1,16],[3,7],[3,-7],[-1,-16]),
    ...bevel(bronze,[2,-4],[9,-4],[9,4],[2,4]),
  ] },
  crossbow: { name: 'Crossbow', grip: 'bow', rear: -4, length: 19, weight: 1.2, string: [[6,-14],[6,14]], shapes: [
    ...haft(-13,19), ...bevel(steel,[5,-15],[12,-13],[16,-4],[17,1],[16,4],[12,13],[5,15],[9,9],[11,0],[9,-9]),
    face(bronze[3],[-4,-1],[14,-1],[14,0],[-4,0]),
  ] },
  arcanebow: { name: 'Arcane Bow', grip: 'bow', rear: -12, length: 11, weight: 0.83, element: 'arcane', string: [[-7,-23],[-7,23]], glint: [8,0], shapes: [
    ...bevel(quartz,[-10,-25],[-3,-24],[4,-17],[4,-13],[11,-5],[11,5],[4,13],[4,17],[-3,24],[-10,25],[-3,16],[-1,11],[5,3],[5,-3],[-1,-11],[-3,-16]),
    ...gem(7,0,4,quartz),
  ] },
} satisfies Record<string, Gear>
