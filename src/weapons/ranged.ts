import { bevel, bronze, cinder, face, gem, haft, oak, quartz, steel, storm } from './geometry.ts'
import type { Gear } from './geometry.ts'

export const ranged = {
  pulse: { name: 'Pulse Sidearm', grip: 'cast', rear: 0, length: 19, weight: .63, element: 'lightning', glint:[17,-3], shapes: [
    ...bevel(steel,[-6,1],[4,1],[1,8],[-4,8]), ...bevel(storm,[-6,-7],[6,-8],[9,-5],[19,-5],[20,0],[4,2],[-7,1]),
    face(storm[3],[5,-5],[17,-4],[17,-3],[7,-3]), ...gem(9,-1,2,storm),
  ] },
  launcher: { name: 'Comet Launcher', grip: 'cast', rear: -11, length: 29, weight: 1.77, element: 'fire', glint:[25,-4], shapes: [
    ...haft(-17,25,steel), ...bevel(steel,[-18,-9],[-8,-11],[13,-11],[18,-8],[29,-8],[31,-4],[29,2],[13,3],[-17,2]),
    face(cinder[0],[25,-7],[29,-6],[29,-2],[25,-1]), face(cinder[3],[18,-6],[24,-6],[24,-4],[18,-4]), ...gem(5,-4,4,cinder),
  ] },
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
