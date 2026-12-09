import { bevel, bronze, cinder, face, gem, haft, obsidian, steel } from './geometry.ts'
import type { Gear } from './geometry.ts'

export const axes = {
  battleaxe: { name: 'Battle Axe', grip: 'heavy', rear: -7, length: 30, weight: 1.28, contact: [28,-7], shapes: [
    ...haft(-14,28), ...bevel(steel,[17,1],[17,-7],[13,-12],[24,-15],[29,-12],[32,-7],[30,-1],[25,2]),
    ...gem(24,0,3,bronze),
  ] },
  doubleaxe: { name: 'Double Axe', grip: 'heavy', rear: -9, length: 32, weight: 1.48, contact: [30,-10], shapes: [
    ...haft(-16,29), ...bevel(steel,[20,-3],[15,-13],[24,-17],[29,-15],[32,-11],[29,-6],[27,0],[32,11],[29,15],[24,17],[15,13],[20,3]),
    ...gem(24,0,4,bronze),
  ] },
  executioner: { name: 'Executioner Axe', grip: 'heavy', rear: -13, length: 39, weight: 1.78, contact: [38,-8], shapes: [
    ...haft(-20,34,obsidian), ...bevel(obsidian,[21,2],[20,-9],[13,-18],[28,-17],[36,-15],[40,-8],[39,-2],[32,3],[34,8],[27,6]),
    face(steel[3],[28,-16],[36,-14],[39,-8],[37,-3],[37,-8],[34,-12]),
  ] },
  infernal: { name: 'Infernal Axe', grip: 'heavy', rear: -10, length: 34, weight: 1.42, contact: [34,-8], element: 'fire', glint: [27,-7], shapes: [
    ...haft(-16,31,obsidian), ...bevel(cinder,[20,2],[18,-7],[12,-15],[22,-12],[25,-18],[30,-13],[36,-14],[37,-7],[31,2],[34,11],[25,8]),
    ...gem(26,-2,4,cinder),
  ] },
} satisfies Record<string, Gear>
